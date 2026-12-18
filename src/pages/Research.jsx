import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'
import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

// ======================================================
// STATIC INSTITUTIONAL CHROME (THEORY OF CHANGE & STANDARDS)
// ======================================================

const THEORY_CHAIN = [
  { code: '01', title: 'Community realities', note: 'Local experiences & priorities.' },
  { code: '02', title: 'Rigorous research', note: 'Credible, ethical inquiry.' },
  { code: '03', title: 'Accessible evidence', note: 'Briefs, datasets & digests.' },
  { code: '04', title: 'Policy dialogue', note: 'Decision-maker roundtables.' },
  { code: '05', title: 'Adaptation', note: 'Programmes & policy shifts.' },
  { code: '06', title: 'Learning', note: 'Published lessons & feedback.' },
]

const RESEARCH_STANDARDS = [
  { code: '01', title: 'Integrity', note: 'Honest collection and reporting.', accent: '#07558B' },
  { code: '02', title: 'Independence', note: 'Protected from political/donor bias.', accent: '#16804A' },
  { code: '03', title: 'Local ownership', note: 'South Sudanese-led framing.', accent: '#E5A323' },
  { code: '04', title: 'Do no harm', note: 'Participant safety above all.', accent: '#073858' },
  { code: '05', title: 'Inclusion', note: 'Gender, age, disability & displacement.', accent: '#16804A' },
  { code: '06', title: 'Accountability', note: 'Transparent methods & funding.', accent: '#07558B' },
]

// ======================================================
// SHARED ACCENTS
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

function normalizeTopics(raw) {
  if (Array.isArray(raw)) return raw.filter(Boolean)
  if (typeof raw === 'string') {
    return raw
      .split(/\n|;|•/)
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

function accentFor(idx) {
  return ['#07558B', '#16804A', '#E5A323'][idx % 3]
}

// ======================================================
// DYNAMIC CARDS
// ======================================================

function ProgrammeCard({ programme, index, isSelected, onSelect }) {
  const accent = accentFor(index)
  const topics = normalizeTopics(programme.topics || programme.scope)
  const code = programme.code || String(index + 1).padStart(2, '0')

  return (
    <article
      onClick={() => onSelect(programme)}
      className={`group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_-24px_rgba(7,56,88,0.32)] ${
        isSelected
          ? 'border-[#07558B] ring-2 ring-[#07558B]/15'
          : 'border-slate-200/90'
      }`}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#073858]">
        {programme.cover_image_url || programme.image_url ? (
          <img
            src={programme.cover_image_url || programme.image_url}
            alt={programme.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-end bg-gradient-to-br from-[#073858] via-[#07558B] to-[#16804A] p-5 text-white">
            <span className="font-editorial text-2xl italic text-white/80">
              Programme {code}
            </span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#05243A]/75 via-transparent to-transparent"
        />

        <span
          className="absolute bottom-3 left-4 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white"
          style={{ backgroundColor: accent }}
        >
          {programme.tag || programme.pillar || 'Research Track'}
        </span>

        <span className="absolute right-4 top-3 font-editorial text-3xl font-semibold text-white/90">
          {code}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <h3 className="font-editorial text-xl font-semibold leading-snug text-[#073858] group-hover:text-[#07558B]">
            {programme.title}
          </h3>
          {(programme.summary || programme.description) && (
            <p className="mt-2.5 text-sm leading-6 text-slate-600">
              {programme.summary || programme.description}
            </p>
          )}

          {topics.length > 0 && (
            <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5">
              {topics.slice(0, 4).map((topic) => (
                <li
                  key={topic}
                  className="flex items-start gap-2 text-xs text-slate-600"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#07558B]">
          <span>{programme.status || '2027–2031 Agenda'}</span>
          <span className="group-hover:text-[#16804A]">Inspect brief →</span>
        </div>
      </div>
    </article>
  )
}

function StudyRowCard({ study, index }) {
  const accent = accentFor(index)
  const dateLabel = formatDate(study.published_at || study.created_at)
  const href = study.file_url || study.pdf_url || study.external_url

  return (
    <article className="group relative flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 transition-all hover:border-[#07558B]/35 sm:flex-row sm:items-center">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 rounded-l-2xl"
        style={{ backgroundColor: accent }}
      />

      <div className="pl-2">
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
          <span style={{ color: accent }}>
            {study.publication_type || study.category || 'Output'}
          </span>
          {dateLabel && <span className="text-slate-400">{dateLabel}</span>}
        </div>
        <h3 className="mt-1.5 font-editorial text-lg font-semibold text-[#073858]">
          {study.title}
        </h3>
        {(study.summary || study.excerpt) && (
          <p className="mt-1 line-clamp-2 text-xs leading-6 text-slate-600">
            {study.summary || study.excerpt}
          </p>
        )}
      </div>

      <div className="shrink-0 pl-2 sm:pl-0">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#073858]/20 bg-[#F7FAFC] px-4 py-2 text-xs font-semibold text-[#073858] hover:border-[#16804A] hover:text-[#16804A]"
          >
            Open ↗
          </a>
        ) : (
          <Link
            to="/publications"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#073858]"
          >
            Repository →
          </Link>
        )}
      </div>
    </article>
  )
}

function GridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
        />
      ))}
    </div>
  )
}

// ======================================================
// RESEARCH PAGE
// ======================================================

function Research() {
  const [heroFailed, setHeroFailed] = useState(false)
  const [programmes, setProgrammes] = useState([])
  const [outputs, setOutputs] = useState([])
  const [selectedProgramme, setSelectedProgramme] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true

    async function loadResearchData() {
      setLoading(true)
      setError(false)

      try {
        const progPromise =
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

        const outPromise =
          typeof contentService.getPublications === 'function'
            ? contentService.getPublications(6)
            : supabase
                .from('publications')
                .select('*')
                .eq('status', 'published')
                .order('published_at', { ascending: false })
                .limit(6)
                .then(({ data, error: err }) => {
                  if (err) throw err
                  return data || []
                })

        const [progRows, outRows] = await Promise.allSettled([
          progPromise,
          outPromise,
        ])

        if (!active) return

        const loadedProgrammes =
          progRows.status === 'fulfilled' && Array.isArray(progRows.value)
            ? progRows.value
            : []
        const loadedOutputs =
          outRows.status === 'fulfilled' && Array.isArray(outRows.value)
            ? outRows.value
            : []

        setProgrammes(loadedProgrammes)
        setOutputs(loadedOutputs)
        if (loadedProgrammes.length > 0) {
          setSelectedProgramme(loadedProgrammes[0])
        }

        if (
          progRows.status === 'rejected' &&
          outRows.status === 'rejected'
        ) {
          setError(true)
        }
      } catch {
        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadResearchData()
    return () => {
      active = false
    }
  }, [])

  const filteredProgrammes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return programmes
    return programmes.filter((p) => {
      const topicsText = normalizeTopics(p.topics || p.scope).join(' ')
      const haystack = [p.title, p.tag, p.pillar, p.summary, p.description, topicsText]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [programmes, searchTerm])

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#263746]">
        <ReadingProgressRule />

        {/* 01. Core Research Hero */}
        <section className="relative overflow-hidden bg-[#062B45] text-white">
          {!heroFailed && (
            <img
              src="/images/hero/slide-1-field.jpg"
              alt="Research and community dialogue across South Sudan"
              onError={() => setHeroFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#05243A]/92 via-[#073858]/72 to-[#05243A]/55"
          />

          <div className="relative z-10 mx-auto flex min-h-[430px] max-w-[1280px] flex-col justify-between px-5 py-10 sm:px-8 lg:min-h-[480px] lg:px-10 lg:py-12">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70"
            >
              <Link to="/" className="transition hover:text-white">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#F8D37D]">Research</span>
            </nav>

            <div className="max-w-3xl py-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#75E3BE]">
                Core Mandate · 2027–2031 Agenda
              </p>
              <h1 className="mt-3 font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[56px]">
                Research that connects{' '}
                <span className="text-[#F8D37D]">evidence to action.</span>
              </h1>
              <BrushUnderline color="#E5A323" className="mt-2.5 h-2.5 w-40" />
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100">
                Locally grounded inquiry linking community realities, rigorous
                methods, policy dialogue and humanitarian practice across South
                Sudan.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#programmes"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#136E3F]"
                >
                  Explore programmes <span aria-hidden="true">↓</span>
                </a>
                <Link
                  to="/publications"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-[#05243A]/55 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-[#05243A]/80"
                >
                  Publications repository
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-10 gap-y-2 border-t border-white/15 pt-3 font-mono text-[11px] text-white/75">
              <span>
                <strong className="text-white">
                  {String(programmes.length || 6).padStart(2, '0')}
                </strong>{' '}
                Programmes
              </span>
              <span>
                <strong className="text-white">2027–2031</strong> Strategic Plan
              </span>
              <span>
                <strong className="text-white">Juba</strong> · South Sudan
              </span>
            </div>
          </div>
        </section>

        {/* 02. Dynamic Research Programmes + Inspector */}
        <section
          id="programmes"
          className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-16 sm:px-8 lg:px-10"
        >
          <Reveal>
            <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
                  Research Architecture
                </p>
                <h2 className="mt-1.5 font-editorial text-3xl font-semibold text-[#073858] sm:text-4xl">
                  Active & planned research programmes.
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter programmes or topics..."
                  aria-label="Filter research programmes"
                  className="w-full rounded-xl border border-slate-200 bg-[#FCFDFE] px-3.5 py-2 text-xs text-[#073858] outline-none transition focus:border-[#07558B] focus:bg-white sm:w-64"
                />
              </div>
            </div>
          </Reveal>

          {loading ? (
            <GridSkeleton count={6} />
          ) : error && programmes.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-[#F7FAFC] px-6 py-8 text-center">
              <p className="font-editorial text-lg italic text-[#073858]">
                Research programmes are syncing with the Supabase database.
              </p>
              <Link
                to="/contact"
                className="mt-3 inline-flex text-sm font-semibold text-[#07558B] hover:text-[#16804A]"
              >
                Contact SSHRC research desk →
              </Link>
            </div>
          ) : filteredProgrammes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-[#FAFBFD] px-6 py-12 text-center">
              <h3 className="font-editorial text-2xl font-semibold text-[#073858]">
                No programmes published yet.
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                Add records to{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                  research_programmes
                </code>{' '}
                from the dashboard to populate this agenda.
              </p>
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="mt-4 rounded-xl bg-[#073858] px-4 py-2 text-xs font-semibold text-white"
                >
                  Clear filter
                </button>
              )}
            </div>
          ) : (
            <>
              <StaggerContainer className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredProgrammes.map((prog, idx) => (
                  <StaggerItem key={prog.id || prog.slug || prog.title}>
                    <ProgrammeCard
                      programme={prog}
                      index={idx}
                      isSelected={selectedProgramme?.id === prog.id}
                      onSelect={setSelectedProgramme}
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>

              {selectedProgramme && (
                <div className="mt-8 rounded-2xl border border-[#07558B]/20 bg-[#F4F8FB] p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
                        Programme Brief · {selectedProgramme.tag || 'Agenda'}
                      </p>
                      <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#073858]">
                        {selectedProgramme.title}
                      </h3>
                    </div>
                    <Link
                      to="/contact"
                      className="rounded-xl bg-[#073858] px-4 py-2 text-xs font-semibold text-white hover:bg-[#07558B]"
                    >
                      Propose inquiry →
                    </Link>
                  </div>

                  {(selectedProgramme.summary || selectedProgramme.description) && (
                    <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                      {selectedProgramme.summary || selectedProgramme.description}
                    </p>
                  )}

                  {normalizeTopics(
                    selectedProgramme.topics || selectedProgramme.scope
                  ).length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {normalizeTopics(
                        selectedProgramme.topics || selectedProgramme.scope
                      ).map((topic) => (
                        <span
                          key={topic}
                          className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-[#073858]"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>

        {/* 03. Dynamic Outputs & Observatory Link */}
        <section className="border-y border-slate-200/80 bg-[#F4F7F9]">
          <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#07558B]">
                      Published Outputs
                    </p>
                    <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#073858] sm:text-3xl">
                      Recent briefs, studies & digests.
                    </h2>
                  </div>
                  <Link
                    to="/publications"
                    className="text-sm font-semibold text-[#07558B] hover:text-[#16804A]"
                  >
                    Full repository →
                  </Link>
                </div>

                {outputs.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
                    Published reports and policy briefs from{' '}
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                      publications
                    </code>{' '}
                    will surface here automatically.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {outputs.slice(0, 4).map((item, idx) => (
                      <StudyRowCard
                        key={item.id || item.slug || item.title}
                        study={item}
                        index={idx}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5">
                <div className="flex h-full flex-col justify-between rounded-2xl bg-[#073858] p-7 text-white">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#75E3BE]">
                      Evidence Platform
                    </p>
                    <h2 className="mt-2 font-editorial text-3xl font-semibold leading-tight">
                      Humanitarian Research Observatory.
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-slate-200">
                      Progressive digital evidence infrastructure linking SSHRC
                      datasets, synthesis reports and knowledge-gap tracking.
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      to="/observatory"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#E5A323] px-5 py-2.5 text-sm font-semibold text-[#073858] hover:bg-[#F1B43B]"
                    >
                      Open Observatory →
                    </Link>
                    <Link
                      to="/capacity-building"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                    >
                      Fellowships
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 04. Theory of Change & Standards */}
        <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
          <div className="rounded-2xl bg-[#073858] p-6 text-white sm:p-8">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#F8D37D]">
              Theory of Change Chain
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              {THEORY_CHAIN.map((step) => (
                <div
                  key={step.code}
                  className="rounded-xl border border-white/15 bg-white/[0.06] p-4"
                >
                  <span className="font-mono text-[10px] font-bold text-[#75E3BE]">
                    {step.code}
                  </span>
                  <h3 className="mt-1 font-editorial text-base font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-300">{step.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RESEARCH_STANDARDS.map((std) => (
              <div
                key={std.code}
                className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-[#FCFDFE] p-5"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1"
                  style={{ backgroundColor: std.accent }}
                />
                <div className="pl-2">
                  <span
                    className="font-mono text-[10px] font-bold"
                    style={{ color: std.accent }}
                  >
                    {std.code}
                  </span>
                  <h3 className="mt-1 font-editorial text-lg font-semibold text-[#073858]">
                    {std.title}
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-slate-600">
                    {std.note}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default Research