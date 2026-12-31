
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion } from 'motion/react'

import SEO from '../components/seo/SEO'
import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

// ======================================================
// NEWSROOM CONFIGURATION
// ======================================================

const SITE_NAME = 'South Sudan Humanitarian Research Centre'
const PAGE_SIZE = 9
const MAX_FETCH = 100

const PAGE_TITLE = 'News & Insights | SSHRC'

const PAGE_DESCRIPTION =
  'Latest news, humanitarian reporting, research updates, climate perspectives, policy insights and institutional developments from the South Sudan Humanitarian Research Centre.'

const CATEGORIES = [
  'All',
  'Dispatch',
  'Research',
  'Humanitarian',
  'Climate',
  'Peace & Security',
  'Development',
  'Institutional',
]

// ======================================================
// UTILITIES
// ======================================================

function formatDate(value) {
  if (!value) return null

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return null

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function estimateReadingMinutes(text = '') {
  if (typeof text !== 'string' || !text.trim()) return 1

  const words = text.trim().split(/\s+/).filter(Boolean).length

  return Math.max(1, Math.ceil(words / 220))
}

function getArticleDate(article) {
  return article.published_at || article.created_at
}

function getArticleReadingTime(article) {
  return estimateReadingMinutes(
    article.content || article.excerpt || article.title || ''
  )
}

function sanitizeImageSrc(url) {
  if (!url || typeof url !== 'string') return null

  const value = url.trim()

  if (/^https?:\/\//i.test(value) || value.startsWith('/')) {
    return value
  }

  return null
}

function normalizeArticles(rows) {
  return (Array.isArray(rows) ? rows : [])
    .filter(
      (article) =>
        article?.id &&
        article?.slug &&
        article?.title &&
        article.status === 'published'
    )
    .sort((a, b) => {
      const featuredDifference =
        Number(Boolean(b.is_featured)) -
        Number(Boolean(a.is_featured))

      if (featuredDifference !== 0) return featuredDifference

      return (
        new Date(getArticleDate(b) || 0).getTime() -
        new Date(getArticleDate(a) || 0).getTime()
      )
    })
}

// ======================================================
// ARTICLE IMAGE
// ======================================================

function ArticleImage({
  src,
  alt,
  className = '',
  priority = false,
}) {
  const [failed, setFailed] = useState(false)

  const imageSrc = sanitizeImageSrc(src)

  if (!imageSrc || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#092C42] via-[#07558B] to-[#126B4A] ${className}`}
        role="img"
        aria-label={alt || 'SSHRC newsroom'}
      >
        <div className="text-center">
          <span className="font-editorial text-2xl font-bold text-white">
            SSHRC
          </span>
          <div className="mx-auto mt-2 h-0.5 w-10 bg-[#E5A323]" />
          <p className="mt-2 font-mono text-[9px] uppercase tracking-widest text-white/70">
            Research · Evidence · Action
          </p>
        </div>
      </div>
    )
  }

  return (
    <img
      src={imageSrc}
      alt={alt || 'SSHRC news and research'}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  )
}

// ======================================================
// ARTICLE METADATA
// ======================================================

function ArticleMetadata({ article }) {
  const date = formatDate(getArticleDate(article))
  const readingTime = getArticleReadingTime(article)

  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
      {date && <span>{date}</span>}
      {date && <span aria-hidden="true">·</span>}
      <span>{readingTime} min read</span>
    </div>
  )
}

// ======================================================
// SECTION HEADING
// ======================================================

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-7 border-b border-slate-200 pb-4">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
        {eyebrow}
      </p>

      <h2 className="mt-2 font-editorial text-2xl font-bold text-[#092C42] sm:text-3xl">
        {title}
      </h2>

      {description && (
        <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
          {description}
        </p>
      )}
    </div>
  )
}

// ======================================================
// LEAD STORY
// ======================================================

function LeadStory({ article }) {
  if (!article) return null

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="group grid overflow-hidden border border-slate-200 bg-white lg:grid-cols-12"
    >
      <Link
        to={`/news/${article.slug}`}
        aria-label={`Read ${article.title}`}
        className="relative block overflow-hidden lg:col-span-7"
      >
        <ArticleImage
          src={article.cover_image_url}
          alt={article.title}
          priority
          className="aspect-[16/10] w-full transition-transform duration-700 group-hover:scale-[1.025] lg:aspect-auto lg:h-full lg:min-h-[420px]"
        />

        <span className="absolute left-4 top-4 bg-[#C81920] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white">
          {article.is_featured ? 'Top story' : 'Latest story'}
        </span>
      </Link>

      <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="h-1 w-7 bg-[#C81920]" />

            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#16804A]">
              {article.category || 'News'}
            </span>

            {article.is_featured && (
              <span className="border border-[#E5A323]/60 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[#986A12]">
                Featured
              </span>
            )}
          </div>

          <h2 className="mt-5 font-editorial text-2xl font-bold leading-tight text-[#092C42] transition-colors group-hover:text-[#07558B] sm:text-3xl">
            <Link to={`/news/${article.slug}`}>
              {article.title}
            </Link>
          </h2>

          {article.excerpt && (
            <p className="mt-5 text-sm leading-7 text-slate-600">
              {article.excerpt}
            </p>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
          <ArticleMetadata article={article} />

          <Link
            to={`/news/${article.slug}`}
            className="text-xs font-bold uppercase tracking-wider text-[#07558B] hover:text-[#16804A]"
          >
            Read story →
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

// ======================================================
// MORE HEADLINES
// ======================================================

function SecondaryStory({ article }) {
  return (
    <article className="group grid grid-cols-[110px_1fr] gap-4 border-b border-slate-200 py-5 first:pt-0 sm:grid-cols-[140px_1fr]">
      <Link
        to={`/news/${article.slug}`}
        className="block overflow-hidden"
        aria-label={`Read ${article.title}`}
      >
        <ArticleImage
          src={article.cover_image_url}
          alt={article.title}
          className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="min-w-0">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#16804A]">
          {article.category || 'News'}
        </p>

        <h3 className="mt-2 font-editorial text-base font-bold leading-snug text-[#092C42] transition-colors group-hover:text-[#07558B] sm:text-lg">
          <Link to={`/news/${article.slug}`}>
            {article.title}
          </Link>
        </h3>

        <div className="mt-3">
          <ArticleMetadata article={article} />
        </div>
      </div>
    </article>
  )
}

// ======================================================
// NEWS CARD
// ======================================================

function NewsCard({ article, index }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.035, 0.2) }}
      className="group flex h-full flex-col border border-slate-200 bg-white transition-colors hover:border-[#07558B]/50"
    >
      <Link
        to={`/news/${article.slug}`}
        className="block overflow-hidden"
        aria-label={`Read ${article.title}`}
      >
        <ArticleImage
          src={article.cover_image_url}
          alt={article.title}
          className="aspect-[16/10] w-full transition-transform duration-700 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2">
          <span className="h-1 w-5 bg-[#C81920]" />

          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#16804A]">
            {article.category || 'News'}
          </span>
        </div>

        <h3 className="mt-3 font-editorial text-xl font-bold leading-snug text-[#092C42] transition-colors group-hover:text-[#07558B]">
          <Link to={`/news/${article.slug}`}>
            {article.title}
          </Link>
        </h3>

        {article.excerpt && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
            {article.excerpt}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-5">
          <ArticleMetadata article={article} />

          <Link
            to={`/news/${article.slug}`}
            className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#07558B] hover:text-[#16804A]"
          >
            Read →
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

// ======================================================
// PAGINATION
// ======================================================

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)

  const pages = Array.from(
    { length: end - start + 1 },
    (_, index) => start + index
  )

  return (
    <nav
      aria-label="News archive pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2 border-t border-slate-200 pt-7"
    >
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="border border-slate-300 px-4 py-2.5 text-xs font-bold text-[#092C42] transition hover:bg-[#092C42] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        ← Previous
      </button>

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          aria-current={page === currentPage ? 'page' : undefined}
          onClick={() => onPageChange(page)}
          className={`min-w-10 px-3 py-2.5 text-xs font-bold transition ${
            page === currentPage
              ? 'bg-[#092C42] text-white'
              : 'border border-slate-300 text-[#092C42] hover:bg-slate-100'
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="border border-slate-300 px-4 py-2.5 text-xs font-bold text-[#092C42] transition hover:bg-[#092C42] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next →
      </button>
    </nav>
  )
}

// ======================================================
// NEWSROOM HEADER
// ======================================================

function NewsroomHeader({
  search,
  setSearch,
  selectedCategory,
  setSelectedCategory,
  total,
}) {
  return (
    <header className="border-b border-slate-200 bg-[#F2F4F5]">
      <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500"
        >
          <Link to="/" className="hover:text-[#07558B]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#16804A]">News & Insights</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1fr_370px] lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-1 w-9 bg-[#C81920]" />
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
                SSHRC Newsroom
              </p>
            </div>

            <h1 className="mt-4 font-editorial text-4xl font-bold tracking-tight text-[#092C42] sm:text-5xl lg:text-6xl">
              News & Insights
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
              Reporting, research updates and perspectives on humanitarian
              action, climate, peace and development in South Sudan.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="border-l-4 border-[#C81920] pl-3 text-xs font-semibold text-[#092C42]">
                Independent research. Local perspectives.
              </span>

              <span className="text-xs text-slate-500">
                {total} published {total === 1 ? 'story' : 'stories'}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="news-search"
              className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest text-[#092C42]"
            >
              Search the newsroom
            </label>

            <div className="flex border border-slate-300 bg-white focus-within:border-[#07558B]">
              <input
                id="news-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search stories and topics..."
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-[#092C42] outline-none placeholder:text-slate-400"
              />

              <span
                aria-hidden="true"
                className="flex items-center bg-[#092C42] px-4 text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
              </span>
            </div>
          </div>
        </div>

        <nav
          aria-label="News categories"
          className="mt-9 border-y border-slate-300 py-3"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
            <span className="mr-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Explore:
            </span>

            {CATEGORIES.map((category) => {
              const active =
                selectedCategory.toLowerCase() === category.toLowerCase()

              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#092C42] text-white'
                      : 'text-slate-600 hover:bg-white hover:text-[#07558B]'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </nav>
      </div>
    </header>
  )
}

// ======================================================
// LOADING STATE
// ======================================================

function NewsLoading() {
  return (
    <div role="status" aria-label="Loading news" className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-[360px] animate-pulse bg-slate-100 lg:col-span-8" />

        <div className="space-y-5 lg:col-span-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex gap-4 border-b border-slate-200 pb-5"
            >
              <div className="h-24 w-28 shrink-0 animate-pulse bg-slate-100" />
              <div className="flex-1 space-y-3">
                <div className="h-3 w-1/3 animate-pulse bg-slate-100" />
                <div className="h-4 w-full animate-pulse bg-slate-100" />
                <div className="h-4 w-4/5 animate-pulse bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ======================================================
// EMPTY STATE
// ======================================================

function EmptyState({ hasArticles, onReset }) {
  return (
    <section className="border border-slate-200 bg-[#F3F5F6] px-6 py-16 text-center sm:px-12">
      <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#16804A]">
        SSHRC Newsroom
      </span>

      <div className="mx-auto mt-4 h-1 w-12 bg-[#C81920]" />

      <h2 className="mt-6 font-editorial text-2xl font-bold text-[#092C42]">
        {hasArticles
          ? 'No matching stories found'
          : 'The newsroom is preparing for publication'}
      </h2>

      <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-600">
        {hasArticles
          ? 'Try another search term or select a different category.'
          : 'Published news and insights will appear here as content is released through the SSHRC Content Management System.'}
      </p>

      {hasArticles && (
        <button
          type="button"
          onClick={onReset}
          className="mt-7 bg-[#092C42] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#07558B]"
        >
          Clear filters
        </button>
      )}
    </section>
  )
}

// ======================================================
// MAIN NEWS PAGE
// ======================================================

function News() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedCategory, setSelectedCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // ----------------------------------------------------
  // FETCH PUBLISHED ARTICLES
  // ----------------------------------------------------

  const loadNews = useCallback(async (signalRef) => {
    setLoading(true)
    setError('')

    try {
      let rows = null

      if (typeof contentService.getLatestNews === 'function') {
        rows = await contentService.getLatestNews(MAX_FETCH)
      } else if (typeof contentService.getPublishedNews === 'function') {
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
            'id, title, slug, category, excerpt, content, cover_image_url, is_featured, published_at, created_at, status'
          )
          .eq('status', 'published')
          .order('published_at', {
            ascending: false,
            nullsFirst: false,
          })
          .order('created_at', {
            ascending: false,
          })
          .limit(MAX_FETCH)

        if (queryError) throw queryError

        rows = data ?? []
      }

      if (signalRef?.cancelled) return

      setArticles(normalizeArticles(rows))
    } catch (err) {
      if (signalRef?.cancelled) return

      console.error('SSHRC newsroom error:', err)

      setError(
        err?.message || 'News updates could not be loaded right now.'
      )
      setArticles([])
    } finally {
      if (!signalRef?.cancelled) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const signalRef = { cancelled: false }

    loadNews(signalRef)

    return () => {
      signalRef.cancelled = true
    }
  }, [loadNews])

  // ----------------------------------------------------
  // RESET PAGE WHEN FILTERS CHANGE
  // ----------------------------------------------------

  useEffect(() => {
    setCurrentPage(1)
  }, [search, selectedCategory])

  // ----------------------------------------------------
  // FILTER ARTICLES
  // ----------------------------------------------------

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase()

    return articles.filter((article) => {
      const category = article.category || 'News'

      const matchesCategory =
        selectedCategory === 'All' ||
        category.toLowerCase() === selectedCategory.toLowerCase()

      if (!matchesCategory) return false

      if (!query) return true

      const searchableContent = [
        article.title,
        article.category,
        article.excerpt,
        article.content,
        article.slug,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchableContent.includes(query)
    })
  }, [articles, selectedCategory, search])

  // ----------------------------------------------------
  // EDITORIAL LEAD STORY
  // ----------------------------------------------------

  const showLead = !search.trim() && selectedCategory === 'All'

  const leadArticle = useMemo(() => {
    if (!showLead) return null

    return (
      filteredArticles.find((article) => article.is_featured) ||
      filteredArticles[0] ||
      null
    )
  }, [filteredArticles, showLead])

  // ----------------------------------------------------
  // MORE HEADLINES
  // ----------------------------------------------------

  const secondaryArticles = useMemo(() => {
    if (!leadArticle) return []

    return filteredArticles
      .filter((article) => article.id !== leadArticle.id)
      .slice(0, 4)
  }, [filteredArticles, leadArticle])

  // ----------------------------------------------------
  // NEWSROOM ARCHIVE
  // ----------------------------------------------------

  const archiveArticles = useMemo(() => {
    if (!leadArticle) return filteredArticles

    const excludedIds = new Set([
      leadArticle.id,
      ...secondaryArticles.map((article) => article.id),
    ])

    return filteredArticles.filter(
      (article) => !excludedIds.has(article.id)
    )
  }, [filteredArticles, leadArticle, secondaryArticles])

  // ----------------------------------------------------
  // PAGINATION
  // ----------------------------------------------------

  const totalPages = Math.ceil(archiveArticles.length / PAGE_SIZE)

  const paginatedArticles = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE

    return archiveArticles.slice(start, start + PAGE_SIZE)
  }, [archiveArticles, currentPage])

  const handlePageChange = (page) => {
    setCurrentPage(page)

    document
      .getElementById('news-archive')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // ----------------------------------------------------
  // RESET FILTERS
  // ----------------------------------------------------

  const resetFilters = () => {
    setSearch('')
    setSelectedCategory('All')
    setCurrentPage(1)
  }

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-white text-[#092C42]">
        <SEO
          title={PAGE_TITLE}
          description={PAGE_DESCRIPTION}
          canonical="https://www.sshrc-ss.org/news"
        />

        <NewsroomHeader
          search={search}
          setSearch={setSearch}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          total={articles.length}
        />

        <div className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
          {/* ERROR STATE */}

          {error && (
            <div
              role="alert"
              className="mb-10 flex flex-col justify-between gap-4 border-l-4 border-[#C81920] bg-[#FFF3F3] px-5 py-5 sm:flex-row sm:items-center"
            >
              <div>
                <h2 className="text-sm font-bold text-[#8E171C]">
                  Newsroom updates unavailable
                </h2>

                <p className="mt-1 text-sm text-[#8E171C]/80">
                  We could not retrieve the latest published stories.
                  Please try again.
                </p>
              </div>

              <button
                type="button"
                onClick={() => loadNews({ cancelled: false })}
                className="shrink-0 bg-[#092C42] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#07558B]"
              >
                Try again
              </button>
            </div>
          )}

          {/* LOADING */}

          {loading ? (
            <NewsLoading />
          ) : filteredArticles.length === 0 ? (
            <EmptyState
              hasArticles={articles.length > 0}
              onReset={resetFilters}
            />
          ) : (
            <div className="space-y-14">
              {/* TOP STORIES */}

              {leadArticle && (
                <section aria-labelledby="top-stories-heading">
                  <SectionHeading
                    eyebrow="Latest coverage"
                    title="Top stories"
                    description="The latest featured reporting and developments from SSHRC."
                  />

                  <div className="grid gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                      <LeadStory article={leadArticle} />
                    </div>

                    <aside
                      className="lg:col-span-4"
                      aria-label="More top stories"
                    >
                      <div className="mb-5 flex items-center justify-between border-b-2 border-[#092C42] pb-3">
                        <h2
                          id="top-stories-heading"
                          className="font-editorial text-lg font-bold text-[#092C42]"
                        >
                          More headlines
                        </h2>

                        <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                          News desk
                        </span>
                      </div>

                      {secondaryArticles.length > 0 ? (
                        secondaryArticles.map((article) => (
                          <SecondaryStory
                            key={article.id}
                            article={article}
                          />
                        ))
                      ) : (
                        <p className="py-6 text-sm text-slate-500">
                          More stories will appear here as they are published.
                        </p>
                      )}
                    </aside>
                  </div>
                </section>
              )}

              {/* NEWS ARCHIVE */}

              <section
                id="news-archive"
                aria-label="Newsroom archive"
                className="scroll-mt-8"
              >
                <SectionHeading
                  eyebrow={
                    search.trim() || selectedCategory !== 'All'
                      ? 'Filtered coverage'
                      : 'From the newsroom'
                  }
                  title={
                    search.trim()
                      ? 'Search results'
                      : selectedCategory === 'All'
                        ? 'Latest stories'
                        : selectedCategory
                  }
                  description={
                    `${archiveArticles.length} ${
                      archiveArticles.length === 1 ? 'story' : 'stories'
                    } available in this section.`
                  }
                />

                {paginatedArticles.length > 0 ? (
                  <>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {paginatedArticles.map((article, index) => (
                        <NewsCard
                          key={article.id}
                          article={article}
                          index={index}
                        />
                      ))}
                    </div>

                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />

                    <div className="mt-5 text-center text-xs text-slate-500">
                      Showing{' '}
                      {(currentPage - 1) * PAGE_SIZE + 1}
                      {' – '}
                      {Math.min(
                        currentPage * PAGE_SIZE,
                        archiveArticles.length
                      )}
                      {' of '}
                      {archiveArticles.length} stories
                    </div>
                  </>
                ) : (
                  <p className="border border-slate-200 bg-[#F3F5F6] p-8 text-center text-sm text-slate-600">
                    No additional stories are available in this section.
                  </p>
                )}

                {(search || selectedCategory !== 'All') && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-8 text-xs font-bold uppercase tracking-wider text-[#07558B] hover:text-[#16804A]"
                  >
                    Clear search and filters →
                  </button>
                )}
              </section>

              {/* NEWSROOM INFORMATION */}

              <div className="border-t border-slate-200 pt-7">
                <p className="text-xs leading-6 text-slate-500">
                  SSHRC publishes research updates, field perspectives,
                  institutional announcements and evidence-informed
                  reporting to strengthen understanding of humanitarian
                  and development issues in South Sudan.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* RESEARCH CTA */}

        <section className="border-t border-slate-200 bg-[#092C42] text-white">
          <div className="mx-auto flex max-w-[1320px] flex-col gap-7 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#E5A323]">
                Research and knowledge
              </p>

              <h2 className="mt-3 font-editorial text-2xl font-bold sm:text-3xl">
                Go beyond the headlines.
              </h2>

              <p className="mt-3 text-sm leading-7 text-white/75">
                Discover the research, evidence and programmes informing
                humanitarian and development conversations in South Sudan.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/research"
                className="bg-[#16804A] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#11683C]"
              >
                Explore research →
              </Link>

              <Link
                to="/publications"
                className="border border-white/40 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white/10"
              >
                Publications
              </Link>
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default News
