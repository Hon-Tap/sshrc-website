import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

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

function PublicationsAdmin() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [slugTouched, setSlugTouched] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  async function loadPublications() {
    setLoading(true)
    const { data, error } = await supabase
      .from('publications')
      .select(
        'id, title, slug, summary, file_url, external_url, cover_image_url, status, is_featured, published_at, created_at'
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

  function startCreate() {
    setEditingId(null)
    setSlugTouched(false)
    setForm(EMPTY_FORM)
    setFeedback(null)
  }

  function startEdit(pub) {
    setEditingId(pub.id)
    setSlugTouched(true)
    setForm({
      title: pub.title || '',
      slug: pub.slug || '',
      category: pub.category || 'Policy Brief',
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

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)

    const cleanSlug = toSlug(form.slug || form.title)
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
      category: form.category.trim() || 'Policy Brief',
      summary: form.summary.trim(),
      file_url: form.file_url.trim() || null,
      external_url: form.external_url.trim() || null,
      cover_image_url: form.cover_image_url.trim() || null,
      status: form.status,
      is_featured: form.is_featured,
      published_at: publishedIso,
    }

    const query = editingId
      ? supabase.from('publications').update(payload).eq('id', editingId)
      : supabase.from('publications').insert(payload)

    const { error } = await query

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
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
      published_at:
        nextStatus === 'published'
          ? pub.published_at || new Date().toISOString()
          : pub.published_at,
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
            publications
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

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-[#073858]">
              PDF / File URL
            </label>
            <input
              name="file_url"
              type="url"
              value={form.file_url}
              onChange={handleFieldChange}
              placeholder="https://..."
              className={inputClass}
            />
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
              Cover image URL
            </label>
            <input
              name="cover_image_url"
              type="url"
              value={form.cover_image_url}
              onChange={handleFieldChange}
              placeholder="https://..."
              className={inputClass}
            />
          </div>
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
            disabled={saving}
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
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {pub.category || 'Publication'} ·{' '}
                    {formatDisplayDate(pub.published_at || pub.created_at)}
                  </p>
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