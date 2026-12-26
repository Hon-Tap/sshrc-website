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
  theme: 'Flood & Climate Watch',
  theme_slug: 'flood-climate-watch',
  resource_type: 'Dataset',
  format: 'CSV / GeoJSON',
  coverage: 'Unity & Jonglei States',
  summary: '',
  file_url: '',
  external_url: '',
  status: 'draft',
  is_featured: false,
  published_at: '',
}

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

function InterventionsAdmin() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [originalFileUrl, setOriginalFileUrl] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [themeSlugTouched, setThemeSlugTouched] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [feedback, setFeedback] = useState(null)

  async function loadDatasets() {
    setLoading(true)
    const { data, error } = await supabase
      .from('observatory_datasets')
      .select(
        'id, title, slug, theme_slug, theme, resource_type, format, coverage, summary, file_url, external_url, status, is_featured, published_at, created_at'
      )
      .order('created_at', { ascending: false })

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setItems(data ?? [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadDatasets()
  }, [])

  function handleFieldChange(e) {
    const { name, value, type, checked } = e.target
    setForm((prev) => {
      const nextValue = type === 'checkbox' ? checked : value
      const next = { ...prev, [name]: nextValue }
      if (name === 'title' && !slugTouched) {
        next.slug = toSlug(value)
      }
      if (name === 'theme' && !themeSlugTouched) {
        next.theme_slug = toSlug(value)
      }
      return next
    })
    if (name === 'slug') setSlugTouched(true)
    if (name === 'theme_slug') setThemeSlugTouched(true)
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setFeedback(null)

    try {
      const { publicUrl } = await uploadMediaFile({
        moduleKey: 'observatory_datasets',
        file,
        folder: 'datasets',
      })

      setForm((prev) => ({ ...prev, file_url: publicUrl }))
      setFeedback({
        type: 'success',
        message: `Uploaded to ${MEDIA_BUCKETS.observatory_datasets}. Save or update to persist.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Could not upload dataset file.',
      })
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function startCreate() {
    setEditingId(null)
    setOriginalFileUrl('')
    setSlugTouched(false)
    setThemeSlugTouched(false)
    setForm(EMPTY_FORM)
    setFeedback(null)
  }

  function startEdit(row) {
    setEditingId(row.id)
    setOriginalFileUrl(row.file_url || '')
    setSlugTouched(true)
    setThemeSlugTouched(true)
    setForm({
      title: row.title || '',
      slug: row.slug || '',
      theme: row.theme || 'Flood & Climate Watch',
      theme_slug: row.theme_slug || toSlug(row.theme || 'flood-climate-watch'),
      resource_type: row.resource_type || 'Dataset',
      format: row.format || 'CSV / GeoJSON',
      coverage: row.coverage || '',
      summary: row.summary || '',
      file_url: row.file_url || '',
      external_url: row.external_url || '',
      status: row.status || 'draft',
      is_featured: Boolean(row.is_featured),
      published_at: formatDateInput(row.published_at),
    })
    setFeedback(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)

    const cleanSlug = toSlug(form.slug || form.title)
    const cleanThemeSlug = toSlug(form.theme_slug || form.theme)
    const nextFileUrl = form.file_url.trim() || null
    const publishedIso =
      form.status === 'published'
        ? form.published_at
          ? new Date(form.published_at).toISOString()
          : new Date().toISOString()
        : form.published_at
          ? new Date(form.published_at).toISOString()
          : null

    const payload = {
      title: form.title.trim(),
      slug: cleanSlug,
      theme: form.theme.trim() || 'Flood & Climate Watch',
      theme_slug: cleanThemeSlug || 'flood-climate-watch',
      resource_type: form.resource_type.trim() || 'Dataset',
      format: form.format.trim() || null,
      coverage: form.coverage.trim() || null,
      summary: form.summary.trim(),
      file_url: nextFileUrl,
      external_url: form.external_url.trim() || null,
      status: form.status,
      is_featured: form.is_featured,
      published_at: publishedIso,
    }

    const query = editingId
      ? supabase
          .from('observatory_datasets')
          .update(payload)
          .eq('id', editingId)
      : supabase.from('observatory_datasets').insert(payload)

    const { error } = await query

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      if (editingId && originalFileUrl && originalFileUrl !== nextFileUrl) {
        try {
          await removeMediaByUrl(originalFileUrl, 'observatory_datasets')
        } catch {
          // Ignore storage cleanup errors so the DB save remains authoritative
        }
      }

      setFeedback({
        type: 'success',
        message: editingId ? 'Dataset updated.' : 'Dataset saved.',
      })
      startCreate()
      await loadDatasets()
    }
    setSaving(false)
  }

  async function handleToggleStatus(row) {
    const nextStatus = row.status === 'published' ? 'draft' : 'published'
    const payload = {
      status: nextStatus,
      published_at:
        nextStatus === 'published'
          ? row.published_at || new Date().toISOString()
          : row.published_at,
    }

    const { error } = await supabase
      .from('observatory_datasets')
      .update(payload)
      .eq('id', row.id)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setFeedback({ type: 'success', message: `Marked as ${nextStatus}.` })
      await loadDatasets()
    }
  }

  async function handleDelete(row) {
    const confirmed = window.confirm(`Delete "${row.title}"?`)
    if (!confirmed) return

    const { error } = await supabase
      .from('observatory_datasets')
      .delete()
      .eq('id', row.id)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      if (row.file_url) {
        try {
          await removeMediaByUrl(row.file_url, 'observatory_datasets')
        } catch {
          // Ignore storage cleanup errors
        }
      }
      if (editingId === row.id) startCreate()
      setFeedback({ type: 'success', message: 'Dataset deleted.' })
      await loadDatasets()
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return items
    return items.filter((r) =>
      [r.title, r.slug, r.theme, r.coverage, r.resource_type, r.status]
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
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#E5A323]">
            observatory_datasets · {MEDIA_BUCKETS.observatory_datasets}
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-bold text-[#073858]">
            Interventions &amp; Observatory Data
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
            {editingId ? 'Edit dataset / intervention' : 'Add dataset / intervention'}
          </h2>
          <span className="font-mono text-[11px] text-slate-400">
            /observatory#{form.theme_slug || 'theme'}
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
              placeholder="Bentiu Corridor Displacement & Access Layer"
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
              placeholder="bentiu-corridor-displacement-layer"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Theme
            </label>
            <input
              name="theme"
              type="text"
              value={form.theme}
              onChange={handleFieldChange}
              placeholder="Flood & Climate Watch"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Theme slug
            </label>
            <input
              name="theme_slug"
              type="text"
              value={form.theme_slug}
              onChange={handleFieldChange}
              placeholder="flood-climate-watch"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Resource type
            </label>
            <input
              name="resource_type"
              type="text"
              value={form.resource_type}
              onChange={handleFieldChange}
              placeholder="Dataset"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Format
            </label>
            <input
              name="format"
              type="text"
              value={form.format}
              onChange={handleFieldChange}
              placeholder="CSV / GeoJSON"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Geographic coverage
            </label>
            <input
              name="coverage"
              type="text"
              value={form.coverage}
              onChange={handleFieldChange}
              placeholder="Unity & Jonglei States"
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
                Dataset / Field file
              </label>
              <label className="inline-flex cursor-pointer items-center rounded-lg border border-[#07558B]/30 bg-white px-3 py-1.5 text-[11px] font-bold text-[#07558B] hover:bg-[#F4F8FB]">
                {uploading ? 'Uploading…' : 'Upload file'}
                <input
                  type="file"
                  accept=".csv,.json,.geojson,.pdf,.xlsx,.zip,image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              name="file_url"
              type="text"
              value={form.file_url}
              onChange={handleFieldChange}
              placeholder="https://...supabase.co/storage/v1/object/public/interventions-media/..."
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
                  Preview uploaded file ↗
                </a>
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, file_url: '' }))}
                  className="font-semibold text-red-700 hover:underline"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              External portal / Source URL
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
        </div>

        <div>
          <label className="block text-xs font-bold text-[#073858]">
            Summary *
          </label>
          <textarea
            name="summary"
            rows={4}
            required
            value={form.summary}
            onChange={handleFieldChange}
            placeholder="Describe coverage, variables, collection window, and caveats."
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
              className="h-4 w-4 accent-[#E5A323]"
            />
            Feature on Observatory &amp; Interventions
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-xl bg-[#073858] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#07558B] disabled:opacity-60"
          >
            {saving
              ? 'Saving…'
              : editingId
                ? 'Update record'
                : 'Save record'}
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-editorial text-xl font-bold text-[#073858]">
            All Observatory &amp; Intervention Records ({filtered.length})
          </h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title, theme, or coverage…"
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
          <p className="mt-4 text-sm text-slate-500">No matching records.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {filtered.map((row) => (
              <div
                key={row.id}
                className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#073858]">
                      {row.title}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        row.status === 'published'
                          ? 'bg-[#16804A]/15 text-[#16804A]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {row.status}
                    </span>
                    {row.is_featured && (
                      <span className="rounded-full bg-[#E5A323]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#8A5A00]">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {row.theme || 'Theme'} · {row.resource_type || 'Dataset'}
                    {row.coverage ? ` · ${row.coverage}` : ''} ·{' '}
                    {formatDisplayDate(row.published_at || row.created_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    to="/observatory"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Observatory
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(row)}
                    className="rounded-lg border border-[#07558B]/25 px-3 py-1.5 text-xs font-semibold text-[#07558B] hover:bg-[#F4F8FB]"
                  >
                    {row.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(row)}
                    className="rounded-lg bg-[#073858] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#07558B]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(row)}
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

export default InterventionsAdmin