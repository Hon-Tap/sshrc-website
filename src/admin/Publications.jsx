import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  MEDIA_BUCKETS,
  removeMediaByUrl,
  uploadMediaFile,
} from '../services/mediaStorage'
import { supabase } from '../services/supabase'

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: 'Policy Brief',
  summary: '',
  file_url: '',
  external_url: '',
  cover_image_url: '',
  status: 'draft',
  is_featured: false,
  published_at: '',
}

const KIND_CANDIDATES = ['category', 'pub_type', 'type']

function toSlug(value = '') {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function formatDateInput(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 16)
}

function formatDisplayDate(value) {
  if (!value) return 'Unscheduled'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return 'Unscheduled'
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function isMissingColumnError(error) {
  const msg = (error?.message || '').toLowerCase()
  return (
    error?.code === '42703' ||
    error?.code === 'PGRST204' ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  )
}

function extractMissingColumnName(error) {
  const msg = error?.message || ''
  const pgMatch = msg.match(/column\s+(?:publications\.)?["']?([a-z0-9_]+)["']?\s+does not exist/i)
  if (pgMatch?.[1]) return pgMatch[1]
  const pgrstMatch = msg.match(/['"]([a-z0-9_]+)['"]\s+column/i)
  if (pgrstMatch?.[1]) return pgrstMatch[1]
  return null
}

function normalizeRow(row) {
  return {
    ...row,
    category: row.category ?? row.pub_type ?? row.type ?? 'Policy Brief',
  }
}

function PublicationsAdmin() {
  const [items, setItems] = useState([])
  const [availableCols, setAvailableCols] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [originalUrls, setOriginalUrls] = useState({
    file_url: '',
    cover_image_url: '',
  })
  const [slugTouched, setSlugTouched] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingField, setUploadingField] = useState('')
  const [feedback, setFeedback] = useState(null)

  async function loadPublications() {
    setLoading(true)

    const { data, error } = await supabase
      .from('publications')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setFeedback({ type: 'error', message: error.message })
      setItems([])
    } else {
      const rows = data ?? []
      if (rows.length > 0) {
        setAvailableCols(new Set(Object.keys(rows[0])))
      }
      setItems(rows.map(normalizeRow))
    }
    setLoading(false)
  }

  useEffect(() => {
    loadPublications()
  }, [])

  function handleFieldChange(e) {
    const { name, value, type, checked } = e.target
    setForm((prev) => {
      const nextValue = type === 'checkbox' ? checked : value
      const next = { ...prev, [name]: nextValue }
      if (name === 'title' && !slugTouched) {
        next.slug = toSlug(value)
      }
      return next
    })
    if (name === 'slug') setSlugTouched(true)
  }

  async function handleFileUpload(e, field, folder) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingField(field)
    setFeedback(null)

    try {
      const { publicUrl } = await uploadMediaFile({
        moduleKey: 'publications',
        file,
        folder,
      })

      setForm((prev) => ({ ...prev, [field]: publicUrl }))
      setFeedback({
        type: 'success',
        message: `Uploaded ${folder === 'documents' ? 'PDF' : 'cover'} to ${MEDIA_BUCKETS.publications}. Save or update to persist.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Could not upload publication media.',
      })
    } finally {
      setUploadingField('')
      e.target.value = ''
    }
  }

  function startCreate() {
    setEditingId(null)
    setOriginalUrls({ file_url: '', cover_image_url: '' })
    setSlugTouched(false)
    setForm(EMPTY_FORM)
    setFeedback(null)
  }

  function startEdit(pub) {
    setEditingId(pub.id)
    setOriginalUrls({
      file_url: pub.file_url || '',
      cover_image_url: pub.cover_image_url || '',
    })
    setSlugTouched(true)
    setForm({
      title: pub.title || '',
      slug: pub.slug || '',
      category: pub.category || pub.pub_type || pub.type || 'Policy Brief',
      summary: pub.summary || '',
      file_url: pub.file_url || '',
      external_url: pub.external_url || '',
      cover_image_url: pub.cover_image_url || '',
      status: pub.status || 'draft',
      is_featured: Boolean(pub.is_featured),
      published_at: formatDateInput(pub.published_at),
    })
    setFeedback(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function buildPayload(raw) {
    const kindValue = raw.category.trim() || 'Policy Brief'
    const candidate = {
      title: raw.title.trim(),
      slug: toSlug(raw.slug || raw.title),
      summary: raw.summary.trim(),
      file_url: raw.file_url.trim() || null,
      external_url: raw.external_url.trim() || null,
      cover_image_url: raw.cover_image_url.trim() || null,
      status: raw.status,
      is_featured: raw.is_featured,
      published_at:
        raw.status === 'published'
          ? raw.published_at
            ? new Date(raw.published_at).toISOString()
            : new Date().toISOString()
          : raw.published_at
            ? new Date(raw.published_at).toISOString()
            : null,
      category: kindValue,
      pub_type: kindValue,
      type: kindValue,
    }

    if (!availableCols) return candidate

    const filtered = {}
    for (const [key, val] of Object.entries(candidate)) {
      if (availableCols.has(key)) {
        filtered[key] = val
      }
    }
    return filtered
  }

  async function saveWithSchemaRetry(payload, targetId = null) {
    const working = { ...payload }
    const removed = new Set()

    for (let attempt = 0; attempt < 8; attempt += 1) {
      const query = targetId
        ? supabase.from('publications').update(working).eq('id', targetId)
        : supabase.from('publications').insert(working)

      const { error } = await query
      if (!error) return { error: null, usedPayload: working }

      if (!isMissingColumnError(error)) {
        return { error, usedPayload: working }
      }

      const missingCol = extractMissingColumnName(error)
      if (missingCol && missingCol in working && !removed.has(missingCol)) {
        removed.add(missingCol)
        delete working[missingCol]
        continue
      }

      const fallbackCol = KIND_CANDIDATES.find(
        (col) => col in working && !removed.has(col)
      )
      if (fallbackCol) {
        removed.add(fallbackCol)
        delete working[fallbackCol]
        continue
      }

      return { error, usedPayload: working }
    }

    return {
      error: { message: 'Could not reconcile publications table columns.' },
      usedPayload: working,
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)

    const nextFileUrl = form.file_url.trim() || null
    const nextCoverUrl = form.cover_image_url.trim() || null
    const payload = buildPayload(form)

    const { error, usedPayload } = await saveWithSchemaRetry(payload, editingId)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setAvailableCols((prev) => {
        const next = new Set(prev || [])
        Object.keys(usedPayload).forEach((k) => next.add(k))
        return next
      })

      if (editingId) {
        const cleanupTargets = [
          originalUrls.file_url && originalUrls.file_url !== nextFileUrl
            ? originalUrls.file_url
            : null,
          originalUrls.cover_image_url &&
          originalUrls.cover_image_url !== nextCoverUrl
            ? originalUrls.cover_image_url
            : null,
        ].filter(Boolean)

        await Promise.allSettled(
          cleanupTargets.map((url) => removeMediaByUrl(url, 'publications'))
        )
      }

      setFeedback({
        type: 'success',
        message: editingId ? 'Publication updated.' : 'Publication saved.',
      })
      startCreate()
      await loadPublications()
    }
    setSaving(false)
  }

  async function handleToggleStatus(pub) {
    const nextStatus = pub.status === 'published' ? 'draft' : 'published'
    const payload = {
      status: nextStatus,
      ...(availableCols?.has('published_at') || !availableCols
        ? {
            published_at:
              nextStatus === 'published'
                ? pub.published_at || new Date().toISOString()
                : pub.published_at,
          }
        : {}),
    }

    const { error } = await supabase
      .from('publications')
      .update(payload)
      .eq('id', pub.id)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setFeedback({ type: 'success', message: `Marked as ${nextStatus}.` })
      await loadPublications()
    }
  }

  async function handleDelete(pub) {
    const confirmed = window.confirm(`Delete "${pub.title}"?`)
    if (!confirmed) return

    const { error } = await supabase.from('publications').delete().eq('id', pub.id)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      const cleanupTargets = [pub.file_url, pub.cover_image_url].filter(Boolean)
      await Promise.allSettled(
        cleanupTargets.map((url) => removeMediaByUrl(url, 'publications'))
      )
      if (editingId === pub.id) startCreate()
      setFeedback({ type: 'success', message: 'Publication deleted.' })
      await loadPublications()
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return items
    return items.filter((p) =>
      [p.title, p.slug, p.category, p.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
  }, [items, search])

  const inputClass =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#073858] outline-none transition focus:border-[#07558B]'

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#07558B]">
            publications · {MEDIA_BUCKETS.publications}
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-bold text-[#073858]">
            Publications
          </h1>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={startCreate}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#073858] hover:bg-slate-50"
          >
            + Cancel edit &amp; create new
          </button>
        )}
      </header>

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-[#16804A]/30 bg-[#16804A]/10 text-[#0F5A34]'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-bold text-[#073858]">
            {editingId ? 'Edit publication' : 'Add publication'}
          </h2>
          <span className="font-mono text-[11px] text-slate-400">
            /publications/{form.slug || 'slug'}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Title *
            </label>
            <input
              name="title"
              type="text"
              required
              value={form.title}
              onChange={handleFieldChange}
              placeholder="Civic Space & Local Governance Brief"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Slug *
            </label>
            <input
              name="slug"
              type="text"
              required
              value={form.slug}
              onChange={handleFieldChange}
              placeholder="civic-space-local-governance-brief"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Category
            </label>
            <input
              name="category"
              type="text"
              value={form.category}
              onChange={handleFieldChange}
              placeholder="Policy Brief"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Status
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleFieldChange}
              className={inputClass}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Publish date
            </label>
            <input
              name="published_at"
              type="datetime-local"
              value={form.published_at}
              onChange={handleFieldChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#073858]">
                PDF / File
              </label>
              <label className="inline-flex cursor-pointer items-center rounded-lg border border-[#07558B]/30 bg-white px-3 py-1.5 text-[11px] font-bold text-[#07558B] hover:bg-[#F4F8FB]">
                {uploadingField === 'file_url' ? 'Uploading…' : 'Upload PDF'}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  disabled={Boolean(uploadingField)}
                  onChange={(e) => handleFileUpload(e, 'file_url', 'documents')}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              name="file_url"
              type="text"
              value={form.file_url}
              onChange={handleFieldChange}
              placeholder="https://...supabase.co/storage/v1/object/public/publications-media/..."
              className={inputClass}
            />
            {form.file_url && (
              <div className="flex items-center justify-between pt-1 text-xs">
                <a
                  href={form.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#07558B] hover:underline"
                >
                  Preview uploaded PDF ↗
                </a>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, file_url: '' }))
                  }
                  className="font-semibold text-red-700 hover:underline"
                >
                  Remove PDF
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#073858]">
                Cover image
              </label>
              <label className="inline-flex cursor-pointer items-center rounded-lg border border-[#07558B]/30 bg-white px-3 py-1.5 text-[11px] font-bold text-[#07558B] hover:bg-[#F4F8FB]">
                {uploadingField === 'cover_image_url'
                  ? 'Uploading…'
                  : 'Upload image'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={Boolean(uploadingField)}
                  onChange={(e) =>
                    handleFileUpload(e, 'cover_image_url', 'covers')
                  }
                  className="sr-only"
                />
              </label>
            </div>
            <input
              name="cover_image_url"
              type="text"
              value={form.cover_image_url}
              onChange={handleFieldChange}
              placeholder="https://...supabase.co/storage/v1/object/public/publications-media/..."
              className={inputClass}
            />
            {form.cover_image_url && (
              <div className="flex items-center gap-3 pt-1">
                <img
                  src={form.cover_image_url}
                  alt="Cover preview"
                  className="h-12 w-20 rounded-lg border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, cover_image_url: '' }))
                  }
                  className="text-xs font-semibold text-red-700 hover:underline"
                >
                  Remove image
                </button>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#073858]">
            External / DOI URL
          </label>
          <input
            name="external_url"
            type="url"
            value={form.external_url}
            onChange={handleFieldChange}
            placeholder="https://..."
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#073858]">
            Abstract / Summary *
          </label>
          <textarea
            name="summary"
            rows={4}
            required
            value={form.summary}
            onChange={handleFieldChange}
            placeholder="Key findings, methodology notes, and policy takeaways."
            className={inputClass}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#073858]">
            <input
              type="checkbox"
              name="is_featured"
              checked={form.is_featured}
              onChange={handleFieldChange}
              className="h-4 w-4 accent-[#07558B]"
            />
            Feature on publications showcase
          </label>

          <button
            type="submit"
            disabled={saving || Boolean(uploadingField)}
            className="rounded-xl bg-[#073858] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#07558B] disabled:opacity-60"
          >
            {saving
              ? 'Saving…'
              : editingId
                ? 'Update publication'
                : 'Save publication'}
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-editorial text-xl font-bold text-[#073858]">
            All Publications ({filtered.length})
          </h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title, category, or status…"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-[#073858] outline-none focus:border-[#07558B] sm:w-64"
          />
        </div>

        {loading ? (
          <div className="mt-4 space-y-2.5">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-14 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No matching publications.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {filtered.map((pub) => (
              <div
                key={pub.id}
                className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {pub.cover_image_url && (
                    <img
                      src={pub.cover_image_url}
                      alt=""
                      className="h-11 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#073858]">
                        {pub.title}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          pub.status === 'published'
                            ? 'bg-[#16804A]/15 text-[#16804A]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {pub.status}
                      </span>
                      {pub.is_featured && (
                        <span className="rounded-full bg-[#E5A323]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#8A5A00]">
                          Featured
                        </span>
                      )}
                      {pub.file_url && (
                        <span className="rounded-full bg-[#07558B]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#07558B]">
                          PDF
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {pub.category || 'Publication'} ·{' '}
                      {formatDisplayDate(pub.published_at || pub.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {(pub.file_url || pub.external_url) && (
                    <a
                      href={pub.file_url || pub.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Open ↗
                    </a>
                  )}
                  <Link
                    to="/publications"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Page
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(pub)}
                    className="rounded-lg border border-[#07558B]/25 px-3 py-1.5 text-xs font-semibold text-[#07558B] hover:bg-[#F4F8FB]"
                  >
                    {pub.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(pub)}
                    className="rounded-lg bg-[#073858] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#07558B]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(pub)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default PublicationsAdmin