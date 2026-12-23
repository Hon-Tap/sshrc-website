import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'
import * as contentService from '../services/content'

// ======================================================
// CAPACITY BUILDING DATA (SSHRC 2027–2031)
// ======================================================

const FOCUS_TRACKS = [
  {
    id: 'methods',
    number: '01',
    title: 'Research Methods & Data',
    format: 'Clinics & Toolkits',
    accent: '#07558B',
    summary:
      'Practical training in survey design, qualitative ethics, mixed-methods analysis, MEL, and transparent reporting.',
    outcomes: [
      'County-level sampling & ethical consent protocols',
      'Disaggregated protection & conflict-sensitive coding',
      'Reproducible briefs & policy translation notes',
    ],
  },
  {
    id: 'fellowships',
    number: '02',
    title: 'Emerging Researchers Fellowship',
    format: 'Mentored Cohort',
    accent: '#16804A',
    summary:
      'Structured mentorship pairing early-career South Sudanese analysts with senior editors and field leads.',
    outcomes: [
      'Co-authored policy briefs & working papers',
      'Peer review clinics & public seminar defense',
      'Portfolio tracks across SSHRC’s six programmes',
    ],
  },
  {
    id: 'institutions',
    number: '03',
    title: 'Institutional Strengthening',
    format: 'Advisory Sprints',
    accent: '#E5A323',
    summary:
      'Supporting national NGOs, universities, and civic bodies to manage evidence, archives, and learning loops.',
    outcomes: [
      'Knowledge-management & documentation workflows',
      'Conflict-of-interest & research-integrity checklists',
      'Evidence-use reviews for programme adaptation',
    ],
  },
  {
    id: 'partnerships',
    number: '04',
    title: 'Academic & Civic Exchange',
    format: 'Roundtables',
    accent: '#073858',
    summary:
      'Shared methods exchanges linking Juba and state universities, practitioners, and regional research networks.',
    outcomes: [
      'Joint curriculum & dataset seminars',
      'Cross-sector synthesis roundtables',
      'Open-access methodological explainers',
    ],
  },
]

const LEARNING_PRINCIPLES = [
  {
    code: '01',
    title: 'Locally grounded',
    note: 'Anchored in South Sudanese priorities, languages, and county realities.',
    accent: '#16804A',
  },
  {
    code: '02',
    title: 'Evidence driven',
    note: 'Focused on credible methods that improve real decisions.',
    accent: '#07558B',
  },
  {
    code: '03',
    title: 'Collaborative',
    note: 'Built through two-way exchange across researchers and institutions.',
    accent: '#E5A323',
  },
]

// ======================================================
// SHARED ACCENTS & HELPERS
// ======================================================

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

function getDispatchTarget(item) {
  if (!item?.slug || typeof item.slug !== 'string') return '/contact#enquiry-form'
  const clean = item.slug.trim().replace(/^\/+/, '')
  return clean ? `/news/${encodeURIComponent(clean)}` : '/contact#enquiry-form'
}

// ======================================================
// PAGE COMPONENT
// ======================================================

function CapacityBuilding() {
  const [heroFailed, setHeroFailed] = useState(false)
  const [activeTrackId, setActiveTrackId] = useState('all')
  const [dynamicModules, setDynamicModules] = useState([])
  const [loadingModules, setLoadingModules] = useState(true)

  useEffect(() => {
    let active = true

    async function loadModules() {
      setLoadingModules(true)
      try {
        const fetcher =
          contentService.getCapacityBuildingPrograms ||
          contentService.getLatestNews
        if (typeof fetcher !== 'function') {
          if (active) setDynamicModules([])
          return
        }
        const rows = await fetcher(6)
        if (active && Array.isArray(rows)) {
          setDynamicModules(rows)
        }
      } catch {
        if (active) setDynamicModules([])
      } finally {
        if (active) setLoadingModules(false)
      }
    }

    loadModules()
    return () => {
      active = false
    }
  }, [])

  const visibleTracks = useMemo(() => {
    if (activeTrackId === 'all') return FOCUS_TRACKS
    return FOCUS_TRACKS.filter((t) => t.id === activeTrackId)
  }, [activeTrackId])

  const selectedTrack =
    FOCUS_TRACKS.find((t) => t.id === activeTrackId) || FOCUS_TRACKS[0]

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#073858]">
        <ReadingProgressRule />

        {/* 01. Compact Hero */}
        <section className="relative overflow-hidden bg-[#05243A] text-white">
          {!heroFailed && (
            <img
              src="/images/hero/slide-4-observatory.jpg"
              alt="Collaborative research synthesis and capacity building"
              onError={() => setHeroFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#041D30]/95 via-[#073858]/80 to-[#041D30]/70"
          />

          <div className="relative z-10 mx-auto flex min-h-[400px] max-w-[1280px] flex-col justify-between px-5 py-10 sm:px-8 lg:min-h-[450px] lg:px-10 lg:py-12">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/75"
            >
              <Link to="/" className="transition hover:text-white">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#F8D37D]">Capacity Building</span>
            </nav>

            <div className="max-w-3xl py-4">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#6EE7B7]">
                Fellowships · Methods · Institutional Craft
              </p>

              <h1 className="mt-3 font-editorial text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                Strengthening knowledge.{' '}
                <span className="text-[#F8D37D]">Building local capacity.</span>
              </h1>

              <BrushUnderline color="#E5A323" className="mt-2.5 h-2.5 w-36" />

              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100">
                Supporting South Sudanese researchers, universities, and national
                organisations to lead ethical inquiry, synthesis, and policy
                engagement.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#tracks"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#136E3F]"
                >
                  Explore tracks <span aria-hidden="true">↓</span>
                </a>
                <Link
                  to="/contact#enquiry-form"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-[#05243A]/60 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#05243A]/85"
                >
                  Propose a partnership
                </Link>
              </div>
            </div>

            <div className="border-t border-white/15 pt-3.5 font-mono text-[11px] text-white/80">
              SSHRC 2027–2031 · Progressive rollout alongside the Observatory
            </div>
          </div>
        </section>

        {/* 02. Interactive Focus Tracks */}
        <section
          id="tracks"
          className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-16 sm:px-8 lg:px-10"
        >
          <Reveal>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#16804A]">
                  Capability Tracks
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-bold text-[#073858] sm:text-4xl">
                  Four pillars of research development
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Filter capacity tracks"
                className="flex flex-wrap gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTrackId === 'all'}
                  onClick={() => setActiveTrackId('all')}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    activeTrackId === 'all'
                      ? 'bg-[#073858] text-white'
                      : 'border border-slate-200 bg-[#F4F7F9] text-slate-600 hover:border-[#07558B]/40'
                  }`}
                >
                  All (4)
                </button>
                {FOCUS_TRACKS.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTrackId === track.id}
                    onClick={() => setActiveTrackId(track.id)}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                      activeTrackId === track.id
                        ? 'bg-[#073858] text-white'
                        : 'border border-slate-200 bg-[#F4F7F9] text-slate-600 hover:border-[#07558B]/40'
                    }`}
                  >
                    {track.number} · {track.title.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          <StaggerContainer className="mt-9 grid gap-5 md:grid-cols-2">
            {visibleTracks.map((track) => {
              const isSelected = activeTrackId === track.id
              return (
                <StaggerItem key={track.id}>
                  <article
                    className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-white p-6 transition-all duration-200 ${
                      isSelected
                        ? 'border-[#07558B] ring-1 ring-[#07558B]/20'
                        : 'border-slate-200 hover:border-[#07558B]/35 hover:shadow-sm'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-1"
                      style={{ backgroundColor: track.accent }}
                    />

                    <div className="pl-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-mono text-xs font-bold"
                          style={{ color: track.accent }}
                        >
                          {track.number}
                        </span>
                        <span className="rounded-full bg-[#F4F7F9] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#073858]">
                          {track.format}
                        </span>
                      </div>

                      <h3 className="mt-3 font-editorial text-2xl font-bold text-[#073858]">
                        {track.title}
                      </h3>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        {track.summary}
                      </p>

                      <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
                        {track.outcomes.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: track.accent }}
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 pl-2">
                      <button
                        type="button"
                        onClick={() => setActiveTrackId(track.id)}
                        className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#07558B] transition hover:text-[#16804A]"
                      >
                        {isSelected ? 'Selected track' : 'Focus this track →'}
                      </button>
                      <Link
                        to="/contact#enquiry-form"
                        className="text-xs font-semibold text-slate-500 hover:text-[#073858]"
                      >
                        Enquire
                      </Link>
                    </div>
                  </article>
                </StaggerItem>
              )
            })}
          </StaggerContainer>

          {/* Spotlight Strip */}
          <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-[#07558B]/15 bg-[#F4F8FB] px-6 py-4 sm:flex-row sm:items-center">
            <div className="text-sm text-[#073858]">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#16804A]">
                Selected Focus ·{' '}
              </span>
              <strong className="font-editorial text-base">
                {selectedTrack.title}
              </strong>
              <span className="ml-2 text-slate-600">
                — {selectedTrack.format}
              </span>
            </div>
            {activeTrackId !== 'all' && (
              <button
                type="button"
                onClick={() => setActiveTrackId('all')}
                className="shrink-0 font-mono text-xs font-bold text-[#07558B] underline-offset-4 hover:underline"
              >
                Show all tracks
              </button>
            )}
          </div>
        </section>

        {/* 03. Dynamic Cohorts / Open Calls */}
        <section className="border-y border-slate-200 bg-[#F4F7F9]">
          <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
                  Active &amp; Upcoming
                </p>
                <h2 className="mt-1 font-editorial text-2xl font-bold text-[#073858] sm:text-3xl">
                  Fellowship &amp; training dispatches
                </h2>
              </div>
              <Link
                to="/news"
                className="text-sm font-bold text-[#07558B] hover:text-[#16804A]"
              >
                All updates →
              </Link>
            </div>

            {loadingModules ? (
              <div className="grid gap-4 md:grid-cols-3">
                {[0, 1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                  />
                ))}
              </div>
            ) : dynamicModules.length === 0 ? (
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 sm:flex-row sm:items-center">
                <p className="font-editorial text-base italic text-[#073858]">
                  Cohort calls, methods workshops, and fellowship dates will
                  publish here dynamically as schedules open.
                </p>
                <Link
                  to="/contact#enquiry-form"
                  className="shrink-0 text-sm font-bold text-[#07558B] hover:text-[#16804A]"
                >
                  Register interest →
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                {dynamicModules.slice(0, 3).map((item) => {
                  const summary = item.summary || item.excerpt
                  return (
                    <Link
                      key={item.id || item.slug || item.title}
                      to={getDispatchTarget(item)}
                      className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#07558B]/40 hover:shadow-sm"
                    >
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#16804A]">
                        {formatDate(item.published_at) || 'Cohort Notice'}
                      </p>
                      <h3 className="mt-2 font-editorial text-lg font-bold text-[#073858] group-hover:text-[#07558B]">
                        {item.title}
                      </h3>
                      {summary && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-slate-600">
                          {summary}
                        </p>
                      )}
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </section>

        {/* 04. Learning Principles */}
        <section className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10">
          <div className="grid gap-5 md:grid-cols-3">
            {LEARNING_PRINCIPLES.map((p) => (
              <div
                key={p.code}
                className="rounded-2xl border border-slate-200 bg-white p-6"
                style={{ borderTopWidth: 3, borderTopColor: p.accent }}
              >
                <span
                  className="font-mono text-xs font-bold"
                  style={{ color: p.accent }}
                >
                  {p.code}
                </span>
                <h3 className="mt-2 font-editorial text-xl font-bold text-[#073858]">
                  {p.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                  {p.note}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 05. Compact CTA */}
        <section className="border-t border-slate-200 bg-[#05243A] text-white">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-5 py-11 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#F8D37D]">
                Collaboration
              </p>
              <h2 className="mt-1 font-editorial text-2xl font-bold sm:text-3xl">
                Build local research capacity with SSHRC
              </h2>
            </div>
            <Link
              to="/contact#enquiry-form"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E5A323] px-5 py-3 text-sm font-bold text-[#05243A] transition-colors hover:bg-[#F8D37D]"
            >
              Start a conversation <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default CapacityBuilding