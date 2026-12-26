import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion } from 'motion/react'

import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

function formatDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function estimateReadingMinutes(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  if (words === 0) return null
  return Math.max(1, Math.round(words / 220))
}

function sanitizeImageSrc(url) {
  if (!url || typeof url !== 'string') return null
  const trimmed = url.trim()
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed
  }
  return null
}

function ArticleCover({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false)
  const cleanSrc = sanitizeImageSrc(src)

  if (!cleanSrc || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#073858] via-[#07558B] to-[#0F5A34] p-6 text-white/80 ${className}`}
      >
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em]">
          SSHRC Newsroom
        </span>
      </div>
    )
  }

  return (
    <img
      src={cleanSrc}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  )
}

function News() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [search, setSearch] = useState('')

  async function loadNews(signalRef) {
    setLoading(true)
    setError('')

    try {
      let rows = null

      if (typeof contentService.getPublishedNews === 'function') {
        rows = await contentService.getPublishedNews()
      } else if (typeof contentService.listNews === 'function') {
        const all = await contentService.listNews()
        rows = Array.isArray(all)
          ? all.filter((item) => item?.status === 'published')
          : []
      } else {
        const { data, error: queryError } = await supabase
          .from('news_articles')
          .select(
            'id, title, slug, category, excerpt, content, cover_image_url, is_featured, published_at, created_at'
          )
          .eq('status', 'published')
          .order('published_at', { ascending: false, nullsFirst: false })
          .order('created_at', { ascending: false })

        if (queryError) throw queryError
        rows = data ?? []
      }

      if (signalRef?.cancelled) return

      const normalized = (Array.isArray(rows) ? rows : []).filter(
        (item) => !item.status || item.status === 'published'
      )
      setArticles(normalized)
    } catch (err) {
      if (signalRef?.cancelled) return
      setError(err?.message || 'News updates could not be loaded right now.')
      setArticles([])
    } finally {
      if (!signalRef?.cancelled) setLoading(false)
    }
  }

  useEffect(() => {
    const signalRef = { cancelled: false }
    loadNews(signalRef)
    return () => {
      signalRef.cancelled = true
    }
  }, [])

  const categories = useMemo(() => {
    const set = new Set(['All'])
    for (const item of articles) {
      if (item.category?.trim()) set.add(item.category.trim())
    }
    return Array.from(set)
  }, [articles])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return articles.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        (item.category || 'Dispatch').toLowerCase() ===
          selectedCategory.toLowerCase()
      if (!matchesCategory) return false
      if (!q) return true
      return [item.title, item.category, item.excerpt, item.slug]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [articles, selectedCategory, search])

  const leadArticle = useMemo(() => {
    if (selectedCategory !== 'All' || search.trim()) return null
    return filtered.find((a) => a.is_featured) || filtered[0] || null
  }, [filtered, selectedCategory, search])

  const gridArticles = useMemo(() => {
    if (!leadArticle) return filtered
    return filtered.filter((a) => a.id !== leadArticle.id)
  }, [filtered, leadArticle])

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#073858]">
        {/* Editorial Header */}
        <section className="border-b border-slate-200 bg-[#F4F7F9]">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
            <nav
              aria-label="Breadcrumb"
              className="mb-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500"
            >
              <Link to="/" className="transition hover:text-[#073858]">
                Home
              </Link>
              <span>/</span>
              <span className="font-bold text-[#16804A]">News &amp; Insights</span>
            </nav>

            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#16804A]">
                  Dispatches &amp; Field Notes
                </p>
                <h1 className="mt-2 font-editorial text-4xl font-bold tracking-tight text-[#073858] sm:text-5xl">
                  News &amp; Insights
                </h1>
                <p className="mt-3 text-base leading-7 text-slate-600">
                  Updates, consultations, and evidence dispatches from the South
                  Sudan Humanitarian &amp; Resilience Centre.
                </p>
              </div>

              <div className="w-full sm:w-72">
                <label htmlFor="news-search" className="sr-only">
                  Search dispatches
                </label>
                <input
                  id="news-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search dispatches or topics…"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#073858] outline-none transition focus:border-[#07558B]"
                />
              </div>
            </div>

            {/* Category Pills */}
            {categories.length > 1 && (
              <div className="mt-7 flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active =
                    selectedCategory.toLowerCase() === cat.toLowerCase()
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition ${
                        active
                          ? 'bg-[#073858] text-white'
                          : 'border border-slate-300 bg-white text-slate-700 hover:border-[#07558B] hover:text-[#07558B]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
          {error && (
            <div
              role="alert"
              className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-bold">News updates could not be loaded right now.</p>
                <p className="mt-0.5 font-mono text-xs text-red-700">{error}</p>
              </div>
              <button
                type="button"
                onClick={() => loadNews({ cancelled: false })}
                className="shrink-0 rounded-xl border border-red-300 bg-white px-4 py-2 text-xs font-bold text-red-800 hover:bg-red-100"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-8">
              <div className="h-80 animate-pulse rounded-2xl bg-slate-100" />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-72 animate-pulse rounded-2xl bg-slate-100"
                  />
                ))}
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-[#F4F7F9] p-12 text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#07558B]">
                Newsroom Archive
              </p>
              <h2 className="mt-2 font-editorial text-2xl font-bold text-[#073858]">
                {articles.length === 0
                  ? 'No published dispatches yet'
                  : 'No matching dispatches'}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                {articles.length === 0
                  ? 'Draft entries remain hidden until published from the SSHRC Content Desk.'
                  : 'Try clearing your search term or switching back to All categories.'}
              </p>
              {(selectedCategory !== 'All' || search.trim()) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All')
                    setSearch('')
                  }}
                  className="mt-5 rounded-xl bg-[#073858] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#07558B]"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-12">
              {/* Featured Lead Dispatch */}
              {leadArticle && (
                <motion.article
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="group grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:grid-cols-12"
                >
                  <Link
                    to={`/news/${leadArticle.slug}`}
                    className="block overflow-hidden lg:col-span-7"
                  >
                    <ArticleCover
                      src={leadArticle.cover_image_url}
                      alt={leadArticle.title}
                      className="h-64 w-full transition duration-500 group-hover:scale-[1.02] lg:h-full lg:min-h-[360px]"
                    />
                  </Link>

                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
                        <span className="rounded-full bg-[#16804A]/10 px-3 py-1 text-[#16804A]">
                          {leadArticle.category || 'Dispatch'}
                        </span>
                        {leadArticle.is_featured && (
                          <span className="rounded-full bg-[#E5A323]/20 px-2.5 py-1 text-[#8A5A00]">
                            Featured
                          </span>
                        )}
                      </div>

                      <h2 className="mt-4 font-editorial text-2xl font-bold leading-snug text-[#073858] sm:text-3xl">
                        <Link
                          to={`/news/${leadArticle.slug}`}
                          className="transition-colors group-hover:text-[#07558B]"
                        >
                          {leadArticle.title}
                        </Link>
                      </h2>

                      {leadArticle.excerpt && (
                        <p className="mt-3 text-sm leading-7 text-slate-600">
                          {leadArticle.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 font-mono text-[11px] text-slate-500">
                      <span>
                        {formatDate(
                          leadArticle.published_at || leadArticle.created_at
                        ) || 'Published'}
                        {estimateReadingMinutes(
                          leadArticle.content || leadArticle.excerpt
                        )
                          ? ` · ${estimateReadingMinutes(leadArticle.content || leadArticle.excerpt)} min read`
                          : ''}
                      </span>
                      <Link
                        to={`/news/${leadArticle.slug}`}
                        className="font-bold uppercase tracking-wider text-[#07558B] transition hover:text-[#16804A]"
                      >
                        Read →
                      </Link>
                    </div>
                  </div>
                </motion.article>
              )}

              {/* Remaining Dispatches Grid */}
              {gridArticles.length > 0 && (
                <section aria-label="More dispatches">
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {gridArticles.map((article) => {
                      const dateLabel = formatDate(
                        article.published_at || article.created_at
                      )
                      const mins = estimateReadingMinutes(
                        article.content || article.excerpt
                      )

                      return (
                        <article
                          key={article.id}
                          className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-[#07558B]/40 hover:shadow-sm"
                        >
                          <Link
                            to={`/news/${article.slug}`}
                            className="block overflow-hidden"
                          >
                            <ArticleCover
                              src={article.cover_image_url}
                              alt={article.title}
                              className="h-48 w-full transition duration-500 group-hover:scale-[1.03]"
                            />
                          </Link>

                          <div className="flex flex-1 flex-col justify-between p-5">
                            <div>
                              <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                                <span className="text-[#16804A]">
                                  {article.category || 'Dispatch'}
                                </span>
                                {dateLabel && (
                                  <span className="text-slate-400">
                                    {dateLabel}
                                  </span>
                                )}
                              </div>

                              <h3 className="mt-2.5 font-editorial text-xl font-bold leading-snug text-[#073858]">
                                <Link
                                  to={`/news/${article.slug}`}
                                  className="transition-colors group-hover:text-[#07558B]"
                                >
                                  {article.title}
                                </Link>
                              </h3>

                              {article.excerpt && (
                                <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                                  {article.excerpt}
                                </p>
                              )}
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 font-mono text-[11px] text-slate-500">
                              <span>{mins ? `${mins} min read` : 'Dispatch'}</span>
                              <Link
                                to={`/news/${article.slug}`}
                                className="font-bold uppercase tracking-wider text-[#07558B] hover:text-[#16804A]"
                              >
                                Read →
                              </Link>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>
    </MotionConfig>
  )
}

export default News