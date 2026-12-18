import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'
import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

// ======================================================
// STATIC CHROME (THEME FILTERS & STATUS CHIPS ONLY)
// ======================================================

const THEME_TABS = [
  { id: 'all', label: 'All Themes' },
  { id: 'humanitarian', label: 'Humanitarian & Protection' },
  { id: 'peace', label: 'Peace & Cohesion' },
  { id: 'governance', label: 'Governance & Rights' },
  { id: 'climate', label: 'Climate & Resilience' },
  { id: 'livelihoods', label: 'Livelihoods & Economy' },
  { id: 'digital', label: 'Digital Society & AI' },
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

function StatusPill({ children = 'Progressive Rollout · 2027+' }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[#E5A323]/35 bg-[#E5A323]/12 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#9A650B]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#E5A323]" />
      {children}
    </span>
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

function accentFor(index) {
  return ['#07558B', '#16804A', '#E5A323'][index % 3]
}

// ======================================================
// DYNAMIC OBSERVATORY CARDS
// ======================================================

function ThemeExplorerCard({ theme, index, selected, onSelect }) {
  const accent = accentFor(index)
  const code = theme.code || String(index + 1).padStart(2, '0')
  const questions = Array.isArray(theme.questions)
    ? theme.questions
    : Array.isArray(theme.topics)
      ? theme.topics
      : []

  return (
    <article
      onClick={() => onSelect(theme)}
      className={`group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(7,56,88,0.28)] ${
        selected ? 'border-[#07558B] ring-2 ring-[#07558B]/15' : 'border-slate-200/90'
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 transition-all group-hover:w-1.5"
        style={{ backgroundColor: accent }}
      />

      <div className="pl-2">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
          <span style={{ color: accent }}>Theme {code}</span>
          <span className="text-slate-400">{theme.status || 'Agenda'}</span>
        </div>

        <h3 className="mt-3 font-editorial text-xl font-semibold text-[#073858]">
          {theme.title}
        </h3>

        {(theme.summary || theme.description) && (
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {theme.summary || theme.description}
          </p>
        )}

        {questions.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
            {questions.slice(0, 4).map((q) => (
              <li key={q} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span>{q}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 pl-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#07558B]">
        <span>{theme.short_title || 'Framework'}</span>
        <span className="group-hover:text-[#16804A]">Inspect theme →</span>
      </div>
    </article>
  )
}

function DatasetCard({ entry, index }) {
  const accent = accentFor(index)
  const href = entry.file_url || entry.dataset_url || entry.external_url
  const dateLabel = formatDate(entry.published_at || entry.updated_at || entry.created_at)

  return (
    <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#07558B]/35">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: accent }}
      />

      <div className="pl-2">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
          <span style={{ color: accent }}>
            {entry.resource_type || entry.format || 'Evidence Record'}
          </span>
          {dateLabel && <span className="text-slate-400">{dateLabel}</span>}
        </div>

        <h3 className="mt-2 font-editorial text-lg font-semibold text-[#073858]">
          {entry.title}
        </h3>

        {(entry.summary || entry.description) && (
          <p className="mt-1.5 line-clamp-3 text-xs leading-6 text-slate-600">
            {entry.summary || entry.description}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 pl-2 text-xs">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#07558B] hover:text-[#16804A]"
          >
            Open record ↗
          </a>
        ) : (
          <Link
            to="/publications"
            className="font-semibold text-[#07558B] hover:text-[#16804A]"
          >
            View in catalogue →
          </Link>
        )}
        {entry.coverage && (
          <span className="font-mono text-[10px] text-slate-400">
            {entry.coverage}
          </span>
        )}
      </div>
    </article>
  )
}

function GridSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
        />
      ))}
    </div>
  )
}

// ======================================================
// OBSERVATORY PAGE
// ======================================================

function Observatory() {
  const [heroFailed, setHeroFailed] = useState(false)
  const [themes, setThemes] = useState([])
  const [datasets, setDatasets] = useState([])
  const [selectedTab, setSelectedTab] = useState('all')
  const [selectedTheme, setSelectedTheme] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true

    async function loadObservatory() {
      setLoading(true)
      setError(false)

      try {
        const themesPromise =
          typeof contentService.getResearchProgrammes === 'function'
            ? contentService.getResearchProgrammes()
            : supabase
                .from('research_programmes')
                .select('*')
                .order('sort_order', { ascending: true })
                .then(({ data, error: err }) => {
                  if (err) throw err
                  return data || []
                })

        const datasetsPromise =
          typeof contentService.getObservatoryDatasets === 'function'
            ? contentService.getObservatoryDatasets()
            : supabase
                .from('observatory_datasets')
                .select('*')
                .eq('status', 'published')
                .order('published_at', { ascending: false })
                .then(({ data, error: err }) => {
                  if (err) throw err
                  return data || []
                })

        const [themesRes, datasetsRes] = await Promise.allSettled([
          themesPromise,
          datasetsPromise,
        ])

        if (!active) return

        const loadedThemes =
          themesRes.status === 'fulfilled' && Array.isArray(themesRes.value)
            ? themesRes.value
            : []
        const loadedDatasets =
          datasetsRes.status === 'fulfilled' && Array.isArray(datasetsRes.value)
            ? datasetsRes.value
            : []

        setThemes(loadedThemes)
        setDatasets(loadedDatasets)
        if (loadedThemes.length > 0) setSelectedTheme(loadedThemes[0])

        if (
          themesRes.status === 'rejected' &&
          datasetsRes.status === 'rejected'
        ) {
          setError(true)
        }
      } catch {
        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadObservatory()
    return () => {
      active = false
    }
  }, [])

  const visibleThemes = useMemo(() => {
    if (selectedTab === 'all') return themes
    return themes.filter((t) => {
      const key = `${t.slug || ''} ${t.id || ''} ${t.title || ''}`.toLowerCase()
      return key.includes(selectedTab)
    })
  }, [themes, selectedTab])

  const visibleDatasets = useMemo(() => {
    if (selectedTab === 'all') return datasets
    return datasets.filter((d) => {
      const key = `${d.theme_slug || ''} ${d.theme || ''} ${d.title || ''}`.toLowerCase()
      return key.includes(selectedTab)
    })
  }, [datasets, selectedTab])

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#263746]">
        <ReadingProgressRule />

        {/* 01. Observatory Hero */}
        <section className="relative overflow-hidden bg-[#062B45] text-white">
          {!heroFailed && (
            <img
              src="/images/hero/slide-4-observatory.jpg"
              alt="SSHRC Humanitarian Research Observatory evidence workspace"
              onError={() => setHeroFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#05243A]/92 via-[#073858]/72 to-[#05243A]/55"
          />

          <div className="relative z-10 mx-auto flex min-h-[410px] max-w-[1280px] flex-col justify-between px-5 py-10 sm:px-8 lg:min-h-[460px] lg:px-10 lg:py-12">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70"
            >
              <Link to="/" className="transition hover:text-white">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#F8D37D]">Observatory</span>
            </nav>

            <div className="max-w-3xl py-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#75E3BE]">
                Digital Evidence Platform · 2027–2031
              </p>
              <h1 className="mt-3 font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[56px]">
                Humanitarian Research{' '}
                <span className="text-[#F8D37D]">Observatory.</span>
              </h1>
              <BrushUnderline color="#E5A323" className="mt-2.5 h-2.5 w-40" />
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100">
                Connecting thematic research agendas, verified datasets, briefs
                and spatial context as SSHRC’s evidence infrastructure comes
                online.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#explorer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#136E3F]"
                >
                  Open explorer <span aria-hidden="true">↓</span>
                </a>
                <Link
                  to="/research"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-[#05243A]/55 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs hover:bg-[#05243A]/80"
                >
                  Research mandate
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-3 font-mono text-[11px] text-white/75">
              <span>Live tables: research_programmes · observatory_datasets</span>
              <StatusPill>Progressive rollout</StatusPill>
            </div>
          </div>
        </section>

        {/* 02. Dynamic Thematic Explorer */}
        <section
          id="explorer"
          className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-16 sm:px-8 lg:px-10"
        >
          <Reveal>
            <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
                    Thematic Framework
                  </p>
                  <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#073858] sm:text-4xl">
                    Evidence architecture by theme.
                  </h2>
                </div>
                <StatusPill>
                  {loading
                    ? 'Syncing…'
                    : `${visibleThemes.length} themes · ${visibleDatasets.length} records`}
                </StatusPill>
              </div>

              <div
                role="tablist"
                aria-label="Filter Observatory by theme"
                className="flex flex-wrap gap-2"
              >
                {THEME_TABS.map((tab) => {
                  const active = selectedTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedTab(tab.id)}
                      className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                        active
                          ? 'bg-[#073858] text-white'
                          : 'border border-slate-200 bg-[#F7FAFC] text-slate-600 hover:border-[#07558B]/40'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </Reveal>

          {loading ? (
            <GridSkeleton count={6} />
          ) : error && visibleThemes.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-[#F7FAFC] px-6 py-8 text-center">
              <p className="font-editorial text-lg italic text-[#073858]">
                Observatory metadata is currently syncing with Supabase.
              </p>
              <Link
                to="/research"
                className="mt-3 inline-flex text-sm font-semibold text-[#07558B] hover:text-[#16804A]"
              >
                View research agenda →
              </Link>
            </div>
          ) : visibleThemes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-[#FAFBFD] px-6 py-12 text-center">
              <h3 className="font-editorial text-2xl font-semibold text-[#073858]">
                No themes published yet.
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                Populate{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                  research_programmes
                </code>{' '}
                from the dashboard to activate thematic filtering.
              </p>
            </div>
          ) : (
            <>
              <StaggerContainer className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {visibleThemes.map((theme, idx) => (
                  <StaggerItem key={theme.id || theme.slug || theme.title}>
                    <ThemeExplorerCard
                      theme={theme}
                      index={idx}
                      selected={selectedTheme?.id === theme.id}
                      onSelect={setSelectedTheme}
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>

              {selectedTheme && (
                <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-[#07558B]/20 bg-[#F4F8FB] px-6 py-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#16804A]">
                      Active Theme Brief
                    </p>
                    <h3 className="mt-0.5 font-editorial text-xl font-semibold text-[#073858]">
                      {selectedTheme.title}
                    </h3>
                    {(selectedTheme.summary || selectedTheme.description) && (
                      <p className="mt-1 max-w-2xl text-xs leading-6 text-slate-600">
                        {selectedTheme.summary || selectedTheme.description}
                      </p>
                    )}
                  </div>
                  <Link
                    to="/publications"
                    className="shrink-0 rounded-xl bg-[#073858] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#07558B]"
                  >
                    Browse publications →
                  </Link>
                </div>
              )}
            </>
          )}
        </section>

        {/* 03. Dynamic Datasets & Evidence Library */}
        <section className="border-y border-slate-200/80 bg-[#F4F7F9]">
          <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#07558B]">
                  Datasets & Records
                </p>
                <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#073858] sm:text-3xl">
                  Published evidence library.
                </h2>
              </div>
              <Link
                to="/publications"
                className="text-sm font-semibold text-[#07558B] hover:text-[#16804A]"
              >
                Full repository →
              </Link>
            </div>

            {loading ? (
              <GridSkeleton count={3} />
            ) : visibleDatasets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
                  Library Standby
                </p>
                <h3 className="mt-2 font-editorial text-xl font-semibold text-[#073858]">
                  No published datasets or indicators connected yet.
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-xs leading-6 text-slate-600">
                  Verified datasets, metadata and briefs published to{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5">
                    observatory_datasets
                  </code>{' '}
                  will appear here with zero placeholder values.
                </p>
              </div>
            ) : (
              <StaggerContainer className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {visibleDatasets.map((entry, idx) => (
                  <StaggerItem key={entry.id || entry.slug || entry.title}>
                    <DatasetCard entry={entry} index={idx} />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}
          </div>
        </section>

        {/* 04. Conceptual Geospatial Context (Explicitly Non-Data) */}
        <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
          <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-[#FAFBFD] lg:grid-cols-[1.05fr_0.95fr]">
            <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-[#E7EFF1] p-6">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-35"
                style={{
                  backgroundImage:
                    'linear-gradient(#9CB5BC 1px, transparent 1px), linear-gradient(90deg, #9CB5BC 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />
              <svg
                viewBox="0 0 520 360"
                className="relative z-10 w-full max-w-[440px]"
                role="img"
                aria-label="Conceptual spatial evidence frame"
              >
                <path
                  d="M122 24 L198 42 L233 80 L291 72 L330 112 L388 128 L404 180 L376 218 L394 260 L347 298 L306 334 L245 318 L209 280 L158 286 L128 242 L92 208 L103 154 L76 106 Z"
                  fill="#C4D7D3"
                  stroke="#07558B"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                {[
                  [170, 112],
                  [278, 138],
                  [217, 204],
                  [322, 236],
                  [189, 260],
                ].map(([x, y], i) => (
                  <g key={i}>
                    <circle cx={x} cy={y} r="11" fill="#16804A" opacity="0.2" />
                    <circle
                      cx={x}
                      cy={y}
                      r="4.5"
                      fill="#073858"
                      stroke="#FFFFFF"
                      strokeWidth="1.8"
                    />
                  </g>
                ))}
              </svg>
              <span className="absolute bottom-4 left-4 rounded-lg border border-white/80 bg-white/90 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#073858]">
                Conceptual frame · Not a live GIS layer
              </span>
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-10">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
                Spatial Layer Roadmap
              </p>
              <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#073858] sm:text-3xl">
                Geographic context without fabricated maps.
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                County-level boundaries, flood-exposure layers and survey
                coverage will attach here once verified shapefiles and ethics
                clearances are published in the dashboard.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#073858] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#07558B]"
                >
                  Data & ethics enquiries →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default Observatory