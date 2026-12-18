import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'
import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

// ======================================================
// STATIC CHROME (FILTERS & METADATA HELPERS ONLY)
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
      className="fixed left-0 right-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]"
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

function getAccent(index) {
  const accents = ['#07558B', '#16804A', '#E5A323']
  return accents[index % accents.length]
}

// ======================================================
// DYNAMIC PUBLICATION CARDS
// ======================================================

function FeaturedPublicationBanner({ item }) {
  const dateLabel = formatDate(item.published_at || item.created_at)
  const fileHref = item.file_url || item.pdf_url || item.external_url

  return (
    <article className="relative grid overflow-hidden rounded-2xl border border-slate-200/90 bg-[#FCFDFE] shadow-[0_20px_48px_-26px_rgba(7,56,88,0.3)] lg:grid-cols-[0.8fr_1.2fr]">
      <div className="relative flex min-h-[220px] flex-col justify-between bg-[#073858] p-7 text-white">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#75E3BE]">
          <span>Featured Output</span>
          {item.year && <span>{item.year}</span>}
        </div>

        <div className="py-6">
          <p className="font-editorial text-3xl italic leading-tight text-white/95">
            {item.publication_type || item.category || 'SSHRC Monograph'}
          </p>
          {item.reference_code && (
            <p className="mt-2 font-mono text-[11px] uppercase tracking-widest text-white/60">
              Ref · {item.reference_code}
            </p>
          )}
        </div>

        <div className="h-[3px] w-16 rounded-full bg-[#E5A323]" />
      </div>

      <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
        <div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
            <span className="text-[#16804A]">
              {item.publication_type || item.category || 'Publication'}
            </span>
            {dateLabel && <span className="text-slate-400">{dateLabel}</span>}
          </div>

          <h2 className="mt-3 font-editorial text-2xl font-semibold leading-snug text-[#073858] sm:text-3xl">
            {item.title}
          </h2>

          {(item.summary || item.abstract || item.excerpt) && (
            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
              {item.summary || item.abstract || item.excerpt}
            </p>
          )}

          {item.authors && (
            <p className="mt-4 font-mono text-[11px] text-slate-500">
              Authors / Contributors: {item.authors}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
          {fileHref ? (
            <a
              href={fileHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#073858] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#07558B]"
            >
              Open resource <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-[#073858]/20 bg-white px-4 py-2 text-xs font-semibold text-[#073858] hover:border-[#16804A] hover:text-[#16804A]"
            >
              Request copy
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

function PublicationCard({ item, index }) {
  const accent = getAccent(index)
  const dateLabel = formatDate(item.published_at || item.created_at)
  const fileHref = item.file_url || item.pdf_url || item.external_url

  return (
    <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#07558B]/35 hover:shadow-[0_18px_40px_-24px_rgba(7,56,88,0.28)]">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 transition-all group-hover:w-1.5"
        style={{ backgroundColor: accent }}
      />

      <div className="pl-2">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
          <span style={{ color: accent }}>
            {item.publication_type || item.category || 'Resource'}
          </span>
          {dateLabel && <span className="text-slate-400">{dateLabel}</span>}
        </div>

        <h3 className="mt-3 font-editorial text-xl font-semibold leading-snug text-[#073858]">
          {item.title}
        </h3>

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

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 pl-2">
        {fileHref ? (
          <a
            href={fileHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors group-hover:text-[#16804A]"
          >
            Download / View <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#07558B]"
          >
            Inquire for access →
          </Link>
        )}
        {item.format && (
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-600">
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
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-[#F7F9FB]" />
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
      const typeValue = (item.publication_type || item.category || '').toLowerCase()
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
        item.publication_type,
        item.category,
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
      <main className="bg-white text-[#263746]">
        <ReadingProgressRule />

        {/* 01. Compact Editorial Hero */}
        <section className="relative overflow-hidden bg-[#062B45] text-white">
          {!heroFailed && (
            <img
              src="/images/hero/slide-4-observatory.jpg"
              alt="Research publications and evidence archive"
              onError={() => setHeroFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#05243A]/92 via-[#073858]/72 to-[#05243A]/55"
          />

          <div className="relative z-10 mx-auto flex min-h-[380px] max-w-[1280px] flex-col justify-between px-5 py-10 sm:px-8 lg:min-h-[430px] lg:px-10 lg:py-12">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70"
            >
              <Link to="/" className="transition hover:text-white">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#F8D37D]">Publications & Resources</span>
            </nav>

            <div className="max-w-3xl py-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#75E3BE]">
                Repository · Live Catalogue
              </p>
              <h1 className="mt-3 font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl">
                Publications & <span className="text-[#F8D37D]">Resources.</span>
              </h1>
              <BrushUnderline color="#E5A323" className="mt-2 h-2.5 w-36" />
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100">
                Reports, policy briefs, working papers, digests and datasets
                published directly from the SSHRC repository.
              </p>
            </div>

            <div className="border-t border-white/15 pt-3 font-mono text-[11px] text-white/75">
              Backed by Supabase <code className="text-[#F8D37D]">publications</code> table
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
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                      isActive
                        ? 'bg-[#073858] text-white'
                        : 'border border-slate-200 bg-[#F7FAFC] text-slate-600 hover:border-[#07558B]/40'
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
                placeholder="Search title, author or topic..."
                aria-label="Search publications"
                className="w-full rounded-xl border border-slate-200 bg-[#FCFDFE] px-3.5 py-2 text-xs text-[#073858] outline-none transition focus:border-[#07558B] focus:bg-white sm:w-64"
              />
              {!loading && !error && (
                <span className="shrink-0 font-mono text-[11px] text-slate-500">
                  {filteredItems.length}
                </span>
              )}
            </div>
          </div>

          {loading ? (
            <PublicationsSkeleton />
          ) : error ? (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F7FAFC] px-6 py-6 sm:flex-row sm:items-center">
              <p className="font-editorial text-base italic text-[#073858]">
                Unable to load the publications catalogue right now. Please try
                again shortly.
              </p>
              <Link
                to="/contact"
                className="shrink-0 text-sm font-semibold text-[#07558B] hover:text-[#16804A]"
              >
                Request a publication →
              </Link>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-[#FAFBFD] px-6 py-14 text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
                Archive Ready
              </p>
              <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#073858]">
                No published resources match this view yet.
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                Records added to the{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                  publications
                </code>{' '}
                table with{' '}
                <code className="text-xs">status = &apos;published&apos;</code>{' '}
                will appear here automatically.
              </p>
              {(activeType !== 'All' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveType('All')
                    setSearchQuery('')
                  }}
                  className="mt-5 rounded-xl bg-[#073858] px-4 py-2 text-xs font-semibold text-white hover:bg-[#07558B]"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-10">
              {featuredItem && (
                <Reveal>
                  <FeaturedPublicationBanner item={featuredItem} />
                </Reveal>
              )}

              {gridItems.length > 0 && (
                <StaggerContainer className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {gridItems.map((item, idx) => (
                    <StaggerItem key={item.id}>
                      <PublicationCard item={item} index={idx} />
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              )}
            </div>
          )}
        </section>

        {/* 03. Footer Strip */}
        <section className="border-t border-slate-200 bg-[#073858] text-white">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <p className="text-sm text-slate-200">
              Looking for institutional dispatches or upcoming cohorts?
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/news"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E5A323] px-5 py-2.5 text-sm font-semibold text-[#073858] hover:bg-[#F1B43B]"
              >
                News & Insights
              </Link>
              <Link
                to="/capacity-building"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Capacity Building
              </Link>
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default Publications