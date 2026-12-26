import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { MEDIA_BUCKETS, removeMediaByUrl, uploadMediaFile } from '../services/mediaStorage'
import { supabase } from '../services/supabase'

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: 'Dispatch',
  excerpt: '',
  content: '',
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

function NewsAdmin() {
  const [articles, setArticles] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [originalCoverUrl, setOriginalCoverUrl] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [feedback, setFeedback] = useState(null)

  async function loadArticles() {
    setLoading(true)
    const { data, error } = await supabase
      .from('news_articles')
      .select(
        'id, title, slug, category, excerpt, content, cover_image_url, status, is_featured, published_at, created_at'
      )
      .order('created_at', { ascending: false })

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setArticles(data ?? [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadArticles()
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
        moduleKey: 'news_articles',
        file,
        folder: 'covers',
      })

      setForm((prev) => ({ ...prev, cover_image_url: publicUrl }))
      setFeedback({
        type: 'success',
        message: `Uploaded to ${MEDIA_BUCKETS.news_articles}. Save or update the dispatch to persist.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Could not upload cover image.',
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

  function startEdit(article) {
    setEditingId(article.id)
    setOriginalCoverUrl(article.cover_image_url || '')
    setSlugTouched(true)
    setForm({
      title: article.title || '',
      slug: article.slug || '',
      category: article.category || 'Dispatch',
      excerpt: article.excerpt || '',
      content: article.content || '',
      cover_image_url: article.cover_image_url || '',
      status: article.status || 'draft',
      is_featured: Boolean(article.is_featured),
      published_at: formatDateInput(article.published_at),
    })
    setFeedback(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)

    const cleanSlug = toSlug(form.slug || form.title)
    const nextCoverUrl = form.cover_image_url.trim() || null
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
      category: form.category.trim() || 'Dispatch',
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      cover_image_url: nextCoverUrl,
      status: form.status,
      is_featured: form.is_featured,
      published_at: publishedIso,
    }

    const query = editingId
      ? supabase.from('news_articles').update(payload).eq('id', editingId)
      : supabase.from('news_articles').insert(payload)

    const { error } = await query

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      if (
        editingId &&
        originalCoverUrl &&
        originalCoverUrl !== nextCoverUrl
      ) {
        try {
          await removeMediaByUrl(originalCoverUrl, 'news_articles')
        } catch {
          // Ignore storage cleanup errors so the DB save remains authoritative
        }
      }

      setFeedback({
        type: 'success',
        message: editingId ? 'Dispatch updated.' : 'Dispatch saved.',
      })
      startCreate()
      await loadArticles()
    }
    setSaving(false)
  }

  async function handleToggleStatus(article) {
    const nextStatus = article.status === 'published' ? 'draft' : 'published'
    const payload = {
      status: nextStatus,
      published_at:
        nextStatus === 'published'
          ? article.published_at || new Date().toISOString()
          : article.published_at,
    }

    const { error } = await supabase
      .from('news_articles')
      .update(payload)
      .eq('id', article.id)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setFeedback({
        type: 'success',
        message: `Marked as ${nextStatus}.`,
      })
      await loadArticles()
    }
  }

  async function handleDelete(article) {
    const confirmed = window.confirm(`Delete "${article.title}"?`)
    if (!confirmed) return

    const { error } = await supabase
      .from('news_articles')
      .delete()
      .eq('id', article.id)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      if (article.cover_image_url) {
        try {
          await removeMediaByUrl(article.cover_image_url, 'news_articles')
        } catch {
          // Ignore storage cleanup errors
        }
      }
      if (editingId === article.id) startCreate()
      setFeedback({ type: 'success', message: 'Dispatch deleted.' })
      await loadArticles()
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return articles
    return articles.filter((a) =>
      [a.title, a.slug, a.category, a.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
  }, [articles, search])

  const inputClass =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#073858] outline-none transition focus:border-[#07558B]'

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#16804A]">
            news_articles · {MEDIA_BUCKETS.news_articles}
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-bold text-[#073858]">
            News &amp; Insights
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

      {/* Editor */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-bold text-[#073858]">
            {editingId ? 'Edit dispatch' : 'Create dispatch'}
          </h2>
          <span className="font-mono text-[11px] text-slate-400">
            /news/{form.slug || 'slug'}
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
              placeholder="SSHRC launches 2027–2031 consultation"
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
              placeholder="sshrc-launches-2027-2031-consultation"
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
              placeholder="Dispatch"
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
                Bucket: {MEDIA_BUCKETS.news_articles} (or paste a public URL below)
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
            placeholder="https://...supabase.co/storage/v1/object/public/news-media/..."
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
            Excerpt *
          </label>
          <textarea
            name="excerpt"
            rows={2}
            required
            value={form.excerpt}
            onChange={handleFieldChange}
            placeholder="Short summary shown on cards and lead blocks."
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#073858]">
            Body content *
          </label>
          <textarea
            name="content"
            rows={7}
            required
            value={form.content}
            onChange={handleFieldChange}
            placeholder="Separate paragraphs with a blank line."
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
              className="h-4 w-4 accent-[#16804A]"
            />
            Feature on landing / newsroom highlights
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-xl bg-[#073858] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#07558B] disabled:opacity-60"
          >
            {saving
              ? 'Saving…'
              : editingId
                ? 'Update dispatch'
                : 'Save dispatch'}
          </button>
        </div>
      </form>

      {/* List */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-editorial text-xl font-bold text-[#073858]">
            All Dispatches ({filtered.length})
          </h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title, slug, or status…"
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
          <p className="mt-4 text-sm text-slate-500">No matching dispatches.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {filtered.map((article) => (
              <div
                key={article.id}
                className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {article.cover_image_url && (
                    <img
                      src={article.cover_image_url}
                      alt=""
                      className="h-11 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#073858]">
                        {article.title}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          article.status === 'published'
                            ? 'bg-[#16804A]/15 text-[#16804A]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {article.status}
                      </span>
                      {article.is_featured && (
                        <span className="rounded-full bg-[#E5A323]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#8A5A00]">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {article.category || 'Dispatch'} · /news/{article.slug} ·{' '}
                      {formatDisplayDate(article.published_at || article.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {article.status === 'published' && article.slug && (
                    <Link
                      to={`/news/${article.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      View ↗
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(article)}
                    className="rounded-lg border border-[#07558B]/25 px-3 py-1.5 text-xs font-semibold text-[#07558B] hover:bg-[#F4F8FB]"
                  >
                    {article.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(article)}
                    className="rounded-lg bg-[#073858] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#07558B]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(article)}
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

export default NewsAdmin