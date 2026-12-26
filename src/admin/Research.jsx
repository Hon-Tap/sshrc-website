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
  programme: 'Governance & Peace',
  summary: '',
  methodology: '',
  cover_image_url: '',
  status: 'draft',
  is_featured: false,
  published_at: '',
}

const PROGRAMME_CANDIDATES = [
  'programme',
  'track',
  'pillar',
  'lens',
  'category',
  'theme',
]
const METHODOLOGY_CANDIDATES = [
  'methodology',
  'methodology_notes',
  'ethics_notes',
]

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
  const pgMatch = msg.match(
    /column\s+(?:research_items\.)?["']?([a-z0-9_]+)["']?\s+does not exist/i
  )
  if (pgMatch?.[1]) return pgMatch[1]
  const pgrstMatch = msg.match(/['"]([a-z0-9_]+)['"]\s+column/i)
  if (pgrstMatch?.[1]) return pgrstMatch[1]
  return null
}

function normalizeRow(row) {
  return {
    ...row,
    programme:
      row.programme ??
      row.track ??
      row.pillar ??
      row.lens ??
      row.category ??
      row.theme ??
      'Governance & Peace',
    methodology:
      row.methodology ?? row.methodology_notes ?? row.ethics_notes ?? '',
  }
}

function ResearchAdmin() {
  const [items, setItems] = useState([])
  const [availableCols, setAvailableCols] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [originalCoverUrl, setOriginalCoverUrl] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [feedback, setFeedback] = useState(null)

  async function loadResearch() {
    setLoading(true)
    const { data, error } = await supabase
      .from('research_items')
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
    loadResearch()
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

  async function handleFileUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setFeedback(null)

    try {
      const { publicUrl } = await uploadMediaFile({
        moduleKey: 'research_items',
        file,
        folder: 'covers',
      })

      setForm((prev) => ({ ...prev, cover_image_url: publicUrl }))
      setFeedback({
        type: 'success',
        message: `Uploaded to ${MEDIA_BUCKETS.research_items}. Save or update to persist.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Could not upload research image.',
      })
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function startCreate() {
    setEditingId(null)
    setOriginalCoverUrl('')
    setSlugTouched(false)
    setForm(EMPTY_FORM)
    setFeedback(null)
  }

  function startEdit(item) {
    setEditingId(item.id)
    setOriginalCoverUrl(item.cover_image_url || '')
    setSlugTouched(true)
    setForm({
      title: item.title || '',
      slug: item.slug || '',
      programme: item.programme || 'Governance & Peace',
      summary: item.summary || '',
      methodology: item.methodology || '',
      cover_image_url: item.cover_image_url || '',
      status: item.status || 'draft',
      is_featured: Boolean(item.is_featured),
      published_at: formatDateInput(item.published_at),
    })
    setFeedback(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function buildPayload(raw) {
    const prog = raw.programme.trim() || 'Governance & Peace'
    const meth = raw.methodology.trim() || null
    const publishedIso =
      raw.status === 'published'
        ? raw.published_at
          ? new Date(raw.published_at).toISOString()
          : new Date().toISOString()
        : raw.published_at
          ? new Date(raw.published_at).toISOString()
          : null

    const candidate = {
      title: raw.title.trim(),
      slug: toSlug(raw.slug || raw.title),
      summary: raw.summary.trim(),
      cover_image_url: raw.cover_image_url.trim() || null,
      status: raw.status,
      is_featured: raw.is_featured,
      published_at: publishedIso,
      programme: prog,
      track: prog,
      pillar: prog,
      lens: prog,
      category: prog,
      theme: prog,
      methodology: meth,
      methodology_notes: meth,
      ethics_notes: meth,
    }

    if (!availableCols) return candidate

    const filtered = {}
    for (const [key, val] of Object.entries(candidate)) {
      if (availableCols.has(key)) filtered[key] = val
    }
    return filtered
  }

  async function saveWithSchemaRetry(payload, targetId = null) {
    const working = { ...payload }
    const removed = new Set()

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const query = targetId
        ? supabase.from('research_items').update(working).eq('id', targetId)
        : supabase.from('research_items').insert(working)

      const { error } = await query
      if (!error) return { error: null, usedPayload: working }
      if (!isMissingColumnError(error)) return { error, usedPayload: working }

      const missingCol = extractMissingColumnName(error)
      if (missingCol && missingCol in working && !removed.has(missingCol)) {
        removed.add(missingCol)
        delete working[missingCol]
        continue
      }

      const fallbackCol = [
        ...PROGRAMME_CANDIDATES,
        ...METHODOLOGY_CANDIDATES,
      ].find((col) => col in working && !removed.has(col))
      if (fallbackCol) {
        removed.add(fallbackCol)
        delete working[fallbackCol]
        continue
      }

      return { error, usedPayload: working }
    }

    return {
      error: { message: 'Could not reconcile research_items table columns.' },
      usedPayload: working,
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)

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

      if (editingId && originalCoverUrl && originalCoverUrl !== nextCoverUrl) {
        try {
          await removeMediaByUrl(originalCoverUrl, 'research_items')
        } catch {
          // Ignore storage cleanup errors so the DB save remains authoritative
        }
      }

      setFeedback({
        type: 'success',
        message: editingId ? 'Research item updated.' : 'Research item saved.',
      })
      startCreate()
      await loadResearch()
    }
    setSaving(false)
  }

  async function handleToggleStatus(item) {
    const nextStatus = item.status === 'published' ? 'draft' : 'published'
    const payload = {
      status: nextStatus,
      ...(availableCols?.has('published_at') || !availableCols
        ? {
            published_at:
              nextStatus === 'published'
                ? item.published_at || new Date().toISOString()
                : item.published_at,
          }
        : {}),
    }

    const { error } = await supabase
      .from('research_items')
      .update(payload)
      .eq('id', item.id)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setFeedback({ type: 'success', message: `Marked as ${nextStatus}.` })
      await loadResearch()
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(`Delete "${item.title}"?`)
    if (!confirmed) return

    const { error } = await supabase
      .from('research_items')
      .delete()
      .eq('id', item.id)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      if (item.cover_image_url) {
        try {
          await removeMediaByUrl(item.cover_image_url, 'research_items')
        } catch {
          // Ignore storage cleanup errors
        }
      }
      if (editingId === item.id) startCreate()
      setFeedback({ type: 'success', message: 'Research item deleted.' })
      await loadResearch()
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return items
    return items.filter((r) =>
      [r.title, r.slug, r.programme, r.status]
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
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#073858]">
            research_items · {MEDIA_BUCKETS.research_items}
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-bold text-[#073858]">
            Research Programmes &amp; Items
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
            {editingId ? 'Edit research item' : 'Add research item'}
          </h2>
          <span className="font-mono text-[11px] text-slate-400">
            /research#{form.slug || 'track'}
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
              placeholder="Subnational Peace & Local Authority Study"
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
              placeholder="subnational-peace-local-authority"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Programme / Lens
            </label>
            <input
              name="programme"
              type="text"
              value={form.programme}
              onChange={handleFieldChange}
              placeholder="Governance & Peace"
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

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <label className="block text-xs font-bold text-[#073858]">
                Cover image
              </label>
              <p className="font-mono text-[11px] text-slate-500">
                Bucket: {MEDIA_BUCKETS.research_items} (or paste a public URL below)
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#07558B]/30 bg-white px-4 py-2 text-xs font-bold text-[#07558B] transition hover:bg-[#F4F8FB]">
              {uploading ? 'Uploading…' : 'Upload from device'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={uploading}
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <input
            name="cover_image_url"
            type="text"
            value={form.cover_image_url}
            onChange={handleFieldChange}
            placeholder="https://...supabase.co/storage/v1/object/public/research-media/..."
            className={inputClass}
          />

          {form.cover_image_url && (
            <div className="flex items-center gap-3 pt-1">
              <img
                src={form.cover_image_url}
                alt="Cover preview"
                className="h-16 w-28 rounded-lg border border-slate-200 object-cover"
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

        <div>
          <label className="block text-xs font-bold text-[#073858]">
            Summary *
          </label>
          <textarea
            name="summary"
            rows={3}
            required
            value={form.summary}
            onChange={handleFieldChange}
            placeholder="Scope, core questions, and expected policy relevance."
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#073858]">
            Methodology &amp; ethics notes
          </label>
          <textarea
            name="methodology"
            rows={3}
            value={form.methodology}
            onChange={handleFieldChange}
            placeholder="Sampling approach, consent safeguards, and partner institutions."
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
            Feature on research highlights
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-xl bg-[#073858] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#07558B] disabled:opacity-60"
          >
            {saving
              ? 'Saving…'
              : editingId
                ? 'Update research item'
                : 'Save research item'}
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-editorial text-xl font-bold text-[#073858]">
            All Research Items ({filtered.length})
          </h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title, programme, or status…"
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
          <p className="mt-4 text-sm text-slate-500">No matching research items.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.cover_image_url && (
                    <img
                      src={item.cover_image_url}
                      alt=""
                      className="h-11 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#073858]">
                        {item.title}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          item.status === 'published'
                            ? 'bg-[#16804A]/15 text-[#16804A]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.status}
                      </span>
                      {item.is_featured && (
                        <span className="rounded-full bg-[#E5A323]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#8A5A00]">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {item.programme || 'Programme'} ·{' '}
                      {formatDisplayDate(item.published_at || item.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Link
                    to="/research"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Page
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item)}
                    className="rounded-lg border border-[#07558B]/25 px-3 py-1.5 text-xs font-semibold text-[#07558B] hover:bg-[#F4F8FB]"
                  >
                    {item.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="rounded-lg bg-[#073858] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#07558B]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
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

export default ResearchAdmin