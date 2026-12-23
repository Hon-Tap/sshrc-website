import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'
import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

// ======================================================
// STATIC CHROME (FILTERS & METADATA HELPERS)
// ======================================================

const PUBLICATION_TYPES = [
  'All',
  'Flagship Report',
  'Policy Brief',
  'Working Paper',
  'Research Digest',
  'Dataset & Toolkit',
]

function BrushUnderline({ color = '#E5A323', className = 'w-28 h-2.5' }) {
  return (
    <svg
      viewBox="0 0 180 18"
      fill="none"
      aria-hidden="true"
      className={className}
      preserveAspectRatio="none"
    >
      <motion.path
        d="M3 12.5C42 5.2 94 3.4 177 8.8"
        stroke={color}
        strokeWidth="4.2"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.4 }}
        whileInView={{ pathLength: 1, opacity: 0.92 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  )
}

function ReadingProgressRule() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]"
    />
  )
}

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

function getFileHref(item) {
  const raw = item?.file_url || item?.pdf_url || item?.external_url
  if (!raw || typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed
  }
  return null
}

function getTypeLabel(item) {
  return item?.publication_type || item?.pub_type || item?.category || 'Resource'
}

// ======================================================
// PUBLICATION DETAIL DRAWER / MODAL
// ======================================================

function PublicationModal({ item, onClose }) {
  const fileHref = getFileHref(item)
  const dateLabel = formatDate(item?.published_at || item?.created_at)

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041D30]/75 p-4 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#F4F7F9] p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#07558B]">
                  <span>{getTypeLabel(item)}</span>
                  {item.year && <span>· {item.year}</span>}
                  {dateLabel && <span>· {dateLabel}</span>}
                </div>
                <h2 className="mt-2 font-editorial text-2xl font-bold text-[#073858] sm:text-3xl">
                  {item.title}
                </h2>
                {item.authors && (
                  <p className="mt-1.5 text-xs font-medium text-slate-600">
                    {item.authors}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close publication details"
                className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm leading-7 text-slate-700">
              <p>
                {item.abstract ||
                  item.summary ||
                  item.excerpt ||
                  'Full abstract and citation metadata will be published alongside the document.'}
              </p>

              {item.reference_code && (
                <div className="rounded-xl border border-slate-200 bg-[#F8FBFE] px-4 py-2.5 font-mono text-xs text-[#073858]">
                  Reference code: <strong>{item.reference_code}</strong>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                {fileHref ? (
                  <a
                    href={fileHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#073858] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#07558B]"
                  >
                    Open full document <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <Link
                    to="/contact#enquiry-form"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#136E3F]"
                  >
                    Request copy <span aria-hidden="true">→</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ======================================================
// DYNAMIC PUBLICATION CARDS
// ======================================================

function FeaturedPublicationBanner({ item, onInspect }) {
  const dateLabel = formatDate(item.published_at || item.created_at)
  const fileHref = getFileHref(item)

  return (
    <article className="relative grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[0.82fr_1.18fr]">
      <div className="relative flex min-h-[230px] flex-col justify-between bg-[#05243A] p-7 text-white">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] !text-[#6EE7B7]">
          <span>Featured Output</span>
          {item.year && <span className="!text-white/80">{item.year}</span>}
        </div>

        <div className="py-6">
          <p className="font-editorial text-3xl italic leading-tight !text-white">
            {getTypeLabel(item)}
          </p>
          {item.reference_code && (
            <p className="mt-2 font-mono text-[11px] uppercase tracking-widest !text-slate-300">
              Ref · {item.reference_code}
            </p>
          )}
        </div>

        <div className="h-[3px] w-16 rounded-full bg-[#E5A323]" />
      </div>

      <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
        <div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
            <span className="text-[#16804A]">{getTypeLabel(item)}</span>
            {dateLabel && <span className="text-slate-400">{dateLabel}</span>}
          </div>

          <h2 className="mt-3 font-editorial text-2xl font-bold leading-snug text-[#073858] sm:text-3xl">
            {item.title}
          </h2>

          {(item.summary || item.abstract || item.excerpt) && (
            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
              {item.summary || item.abstract || item.excerpt}
            </p>
          )}

          {item.authors && (
            <p className="mt-4 font-mono text-[11px] text-slate-500">
              Contributors: {item.authors}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
          {fileHref ? (
            <a
              href={fileHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#073858] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#07558B]"
            >
              Open resource <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <Link
              to="/contact#enquiry-form"
              className="inline-flex items-center gap-2 rounded-xl bg-[#073858] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#07558B]"
            >
              Request copy →
            </Link>
          )}

          <button
            type="button"
            onClick={() => onInspect(item)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F4F7F9] px-4 py-2.5 text-xs font-bold text-[#073858] transition-colors hover:border-[#07558B]/40"
          >
            Details &amp; abstract
          </button>
        </div>
      </div>
    </article>
  )
}

function PublicationCard({ item, onInspect }) {
  const dateLabel = formatDate(item.published_at || item.created_at)
  const fileHref = getFileHref(item)

  return (
    <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#07558B]/40 hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
          <span className="text-[#07558B]">{getTypeLabel(item)}</span>
          {dateLabel && <span className="text-slate-400">{dateLabel}</span>}
        </div>

        <button
          type="button"
          onClick={() => onInspect(item)}
          className="mt-3 block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07558B]"
        >
          <h3 className="font-editorial text-xl font-bold leading-snug text-[#073858] transition-colors group-hover:text-[#07558B]">
            {item.title}
          </h3>
        </button>

        {(item.summary || item.abstract || item.excerpt) && (
          <p className="mt-2.5 line-clamp-3 text-sm leading-6 text-slate-600">
            {item.summary || item.abstract || item.excerpt}
          </p>
        )}

        {item.authors && (
          <p className="mt-3 font-mono text-[10px] text-slate-500">
            {item.authors}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
        {fileHref ? (
          <a
            href={fileHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#16804A]"
          >
            Open / Download <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onInspect(item)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#073858] hover:text-[#16804A]"
          >
            View summary →
          </button>
        )}

        {item.format && (
          <span className="rounded-md bg-[#F4F7F9] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-600">
            {item.format}
          </span>
        )}
      </div>
    </article>
  )
}

function PublicationsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-50" />
      <div className="grid gap-5 md:grid-cols-3">
        {[0, 1, 2].map((n) => (
          <div
            key={n}
            className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
          />
        ))}
      </div>
    </div>
  )
}

// ======================================================
// PUBLICATIONS PAGE
// ======================================================

function Publications() {
  const [heroFailed, setHeroFailed] = useState(false)
  const [items, setItems] = useState([])
  const [activeType, setActiveType] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true

    async function loadPublications() {
      setLoading(true)
      setError(false)

      try {
        if (typeof contentService.getPublications === 'function') {
          const rows = await contentService.getPublications()
          if (active) setItems(Array.isArray(rows) ? rows : [])
          return
        }

        const { data, error: dbError } = await supabase
          .from('publications')
          .select('*')
          .eq('status', 'published')
          .order('published_at', { ascending: false })

        if (!active) return
        if (dbError) {
          setError(true)
          setItems([])
        } else {
          setItems(Array.isArray(data) ? data : [])
        }
      } catch {
        if (active) {
          setError(true)
          setItems([])
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadPublications()
    return () => {
      active = false
    }
  }, [])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      const typeValue = getTypeLabel(item).toLowerCase()
      const matchesType =
        activeType === 'All' || typeValue === activeType.toLowerCase()

      if (!matchesType) return false
      if (!q) return true

      const haystack = [
        item.title,
        item.summary,
        item.abstract,
        item.excerpt,
        item.authors,
        item.reference_code,
        getTypeLabel(item),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(q)
    })
  }, [items, activeType, searchQuery])

  const featuredItem =
    filteredItems.find((item) => item.is_featured) || filteredItems[0]
  const gridItems = featuredItem
    ? filteredItems.filter((item) => item.id !== featuredItem.id)
    : []

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#073858]">
        <ReadingProgressRule />

        {/* 01. Compact Editorial Hero */}
        <section className="relative overflow-hidden bg-[#05243A] text-white">
          {!heroFailed && (
            <img
              src="/images/hero/slide-4-observatory.jpg"
              alt="Research publications and evidence archive"
              onError={() => setHeroFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#041D30]/95 via-[#073858]/80 to-[#041D30]/70"
          />

          <div className="relative z-10 mx-auto flex min-h-[380px] max-w-[1280px] flex-col justify-between px-5 py-10 sm:px-8 lg:min-h-[430px] lg:px-10 lg:py-12">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] !text-white/75"
            >
              <Link to="/" className="transition hover:text-white">
                Home
              </Link>
              <span>/</span>
              <span className="!text-[#F8D37D]">Publications &amp; Resources</span>
            </nav>

            <div className="max-w-3xl py-4">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] !text-[#6EE7B7]">
                Repository · Live Catalogue
              </p>
              <h1 className="mt-3 font-editorial text-4xl font-bold leading-[1.08] tracking-tight !text-white sm:text-5xl">
                Publications &amp;{' '}
                <span className="!text-[#F8D37D]">Resources</span>
              </h1>
              <BrushUnderline color="#E5A323" className="mt-2.5 h-2.5 w-36" />
              <p className="mt-4 max-w-2xl text-base leading-7 !text-slate-100">
                Reports, policy briefs, working papers, digests, and datasets
                published directly from the SSHRC repository.
              </p>
            </div>

            <div className="border-t border-white/15 pt-3.5 font-mono text-[11px] !text-white/80">
              Live feed: <code className="!text-[#F8D37D]">publications</code>{' '}
              table
            </div>
          </div>
        </section>

        {/* 02. Filter Controls + Dynamic Repository */}
        <section className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
          <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filter publications by type"
              className="flex flex-wrap gap-2"
            >
              {PUBLICATION_TYPES.map((type) => {
                const isActive = activeType === type
                return (
                  <button
                    key={type}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveType(type)}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                      isActive
                        ? 'bg-[#073858] text-white'
                        : 'border border-slate-200 bg-[#F4F7F9] text-slate-600 hover:border-[#07558B]/40'
                    }`}
                  >
                    {type}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author, or code..."
                aria-label="Search publications"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-[#073858] outline-none transition focus:border-[#07558B] sm:w-64"
              />
              {!loading && !error && (
                <span className="shrink-0 rounded-full bg-[#F4F7F9] px-3 py-1 font-mono text-xs font-bold text-[#073858]">
                  {filteredItems.length}
                </span>
              )}
            </div>
          </div>

          {loading ? (
            <PublicationsSkeleton />
          ) : error ? (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F4F7F9] px-6 py-6 sm:flex-row sm:items-center">
              <p className="font-editorial text-base italic text-[#073858]">
                Unable to load the publications catalogue right now. Please try
                again shortly.
              </p>
              <Link
                to="/contact#enquiry-form"
                className="shrink-0 text-sm font-bold text-[#07558B] hover:text-[#16804A]"
              >
                Request a publication →
              </Link>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F7FAFC] px-6 py-14 text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#07558B]">
                Archive Ready
              </p>
              <h2 className="mt-2 font-editorial text-2xl font-bold text-[#073858]">
                No published resources match this view yet.
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                Records added to{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                  publications
                </code>{' '}
                with <code className="text-xs">status = &apos;published&apos;</code>{' '}
                will appear here automatically.
              </p>
              {(activeType !== 'All' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveType('All')
                    setSearchQuery('')
                  }}
                  className="mt-5 rounded-xl bg-[#073858] px-4 py-2 text-xs font-bold text-white hover:bg-[#07558B]"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-10">
              {featuredItem && (
                <Reveal>
                  <FeaturedPublicationBanner
                    item={featuredItem}
                    onInspect={setSelectedItem}
                  />
                </Reveal>
              )}

              {gridItems.length > 0 && (
                <StaggerContainer className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {gridItems.map((item) => (
                    <StaggerItem key={item.id || item.slug || item.title}>
                      <PublicationCard
                        item={item}
                        onInspect={setSelectedItem}
                      />
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              )}
            </div>
          )}
        </section>

        {/* 03. Footer Strip */}
        <section className="border-t border-slate-200 bg-[#05243A] text-white">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 py-11 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <p className="text-sm !text-slate-200">
              Looking for institutional dispatches or upcoming cohorts?
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/news"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E5A323] px-5 py-2.5 text-sm font-bold text-[#05243A] transition-colors hover:bg-[#F8D37D]"
              >
                News &amp; Insights
              </Link>
              <Link
                to="/capacity-building"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                Capacity Building
              </Link>
            </div>
          </div>
        </section>

        <PublicationModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      </main>
    </MotionConfig>
  )
}

export default Publications