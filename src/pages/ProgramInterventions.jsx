import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'
import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

// ======================================================
// PROGRAM INTERVENTIONS DATA (SSHRC 2027–2031 FRAMEWORK)
// ======================================================

const INTERVENTION_AREAS = [
  {
    id: 'fsl',
    number: '01',
    title: 'Food Security & Livelihoods',
    abbreviation: 'FSL',
    accent: '#16804A',
    image: '/images/hero/slide-1-field.jpg',
    description:
      'Food security, agricultural systems, and household resilience across counties.',
    focus: [
      'Household livelihoods',
      'Markets & agriculture',
      'Community recovery',
    ],
  },
  {
    id: 'peace',
    number: '02',
    title: 'Peacebuilding & Social Cohesion',
    abbreviation: 'PEACE',
    accent: '#07558B',
    image: '/images/hero/slide-2-peace.jpg',
    description:
      'Conflict drivers, local peace processes, and social cohesion mechanisms.',
    focus: [
      'Conflict dynamics',
      'Community dialogue',
      'Reconciliation',
    ],
  },
  {
    id: 'climate',
    number: '03',
    title: 'Climate & Resilience',
    abbreviation: 'CLIMATE',
    accent: '#B87D0B',
    image: '/images/hero/slide-3-climate.jpg',
    description:
      'Flooding, environmental change, and adaptation pathways for communities.',
    focus: [
      'Climate vulnerability',
      'Flooding & ecology',
      'Natural resources',
    ],
  },
  {
    id: 'economy',
    number: '04',
    title: 'Economic Empowerment',
    abbreviation: 'ECONOMY',
    accent: '#073858',
    image: '/images/hero/slide-4-observatory.jpg',
    description:
      'Inclusive economic pathways, enterprise, and local market participation.',
    focus: [
      'Local opportunities',
      'Small enterprise',
      'Inclusive growth',
    ],
  },
]

const APPROACH_STEPS = [
  {
    number: '01',
    title: 'Understand',
    description: 'Listen to community perspectives and examine local context.',
  },
  {
    number: '02',
    title: 'Generate evidence',
    description: 'Combine rigorous inquiry with local knowledge.',
  },
  {
    number: '03',
    title: 'Connect',
    description: 'Link researchers, universities, civil society, and practitioners.',
  },
  {
    number: '04',
    title: 'Inform action',
    description: 'Translate findings into accessible briefs and learning.',
  },
]

// ======================================================
// HELPERS & LIVE CMS NORMALIZATION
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

function extractCounty(row) {
  const direct =
    row.county ||
    row.county_name ||
    row.admin2 ||
    row.admin2_name ||
    row.district ||
    row.locality
  if (direct && String(direct).trim()) return String(direct).trim()

  const coverage = String(
    row.geographic_coverage || row.coverage || row.location || ''
  ).trim()
  if (coverage) {
    const countyMatch = coverage.match(/([A-Za-z\s'-]+\s+County)/i)
    if (countyMatch?.[1]) return countyMatch[1].trim()
  }

  const label = String(row.title || row.name || '').trim()
  if (label) {
    const match = label.match(
      /\b(Rubkona|Fangak|Ayod|Bor South|Twic East|Leer|Mayendit|Panyijiar|Koch|Pariang|Uror|Akobo|Nyirol|Duk)\b/i
    )
    if (match?.[1]) return `${match[1]} County`
  }

  return ''
}

function normalizeIntervention(row) {
  const href =
    row.file_url ||
    row.dataset_url ||
    row.external_url ||
    row.source_url ||
    ''

  return {
    id: row.id || row.slug || row.title,
    slug: row.slug || '',
    title: row.title || 'Untitled Intervention Record',
    theme: row.theme || 'General Framework',
    themeSlug: row.theme_slug || '',
    resourceType: row.resource_type || row.type || 'Dataset',
    format: row.format || '',
    coverage: row.geographic_coverage || row.coverage || row.state || '',
    county: extractCounty(row),
    summary: row.summary || row.description || '',
    featured: Boolean(row.is_featured ?? row.featured),
    href,
    publishedAt: row.published_at || row.created_at || null,
  }
}

async function queryPublishedInterventions() {
  if (typeof contentService.getObservatoryDatasets === 'function') {
    const rows = await contentService.getObservatoryDatasets()
    if (Array.isArray(rows)) return rows
  }

  for (const table of ['observatory_datasets', 'interventions']) {
    for (const col of ['published_at', 'created_at']) {
      const res = await supabase
        .from(table)
        .select('*')
        .eq('status', 'published')
        .order(col, { ascending: false, nullsFirst: false })
      if (!res.error && Array.isArray(res.data)) return res.data
    }

    const fallback = await supabase
      .from(table)
      .select('*')
      .eq('status', 'published')
    if (!fallback.error && Array.isArray(fallback.data)) return fallback.data
  }

  return []
}

function matchesArea(record, area) {
  const haystack = [
    record.themeSlug,
    record.theme,
    record.title,
    record.summary,
    record.coverage,
    record.county,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  if (area.id === 'fsl') {
    return /food|livelihood|agric|fsl|market|nutrition/.test(haystack)
  }
  if (area.id === 'peace') {
    return /peace|cohesion|conflict|governance|authority/.test(haystack)
  }
  if (area.id === 'climate') {
    return /flood|climate|watch|inundation|wetland|resilience|access/.test(
      haystack
    )
  }
  if (area.id === 'economy') {
    return /econom|enterprise|trade|livelihood|observatory/.test(haystack)
  }
  return false
}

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
      className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]"
    />
  )
}

// ======================================================
// SECTIONS
// ======================================================

function InterventionHero({ liveCount }) {
  const [heroFailed, setHeroFailed] = useState(false)

  return (
    <section className="relative overflow-hidden bg-[#05243A] text-white">
      {!heroFailed && (
        <img
          src="/images/hero/slide-1-field.jpg"
          alt="Field landscape and community context in South Sudan"
          onError={() => setHeroFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#041D30]/95 via-[#073858]/80 to-[#041D30]/70"
      />

      <div className="relative z-10 mx-auto flex min-h-[390px] max-w-[1280px] flex-col justify-between px-5 py-10 sm:px-8 lg:min-h-[430px] lg:px-10 lg:py-12">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] !text-white/75"
        >
          <Link to="/" className="transition hover:text-white">
            Home
          </Link>
          <span>/</span>
          <span>Our Work</span>
          <span>/</span>
          <span className="!text-[#F8D37D]">Program Interventions</span>
        </nav>

        <div className="max-w-3xl py-3">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] !text-[#6EE7B7]">
            Thematic Framework · Founding Stage
          </p>

          <h1 className="mt-2.5 font-editorial text-4xl font-bold leading-[1.08] tracking-tight !text-white sm:text-5xl">
            Understanding challenges.{' '}
            <span className="!text-[#F8D37D]">Informing meaningful action.</span>
          </h1>

          <BrushUnderline color="#E5A323" className="mt-2.5 h-2.5 w-36" />

          <p className="mt-3.5 max-w-2xl text-base leading-7 !text-slate-100">
            Four interconnected thematic priorities guiding how SSHRC links
            local evidence, community realities, and policy dialogue across South
            Sudan.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#intervention-areas"
              className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#136E3F]"
            >
              Explore themes <span aria-hidden="true">↓</span>
            </a>
            <Link
              to="/observatory"
              className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-[#041D30]/70 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#041D30]"
            >
              Open Observatory
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 font-mono text-[11px] !text-white/80">
          <span>Proposed thematic priorities · Pending formal operationalisation</span>
          <span>
            {liveCount > 0
              ? `${liveCount} published record${liveCount === 1 ? '' : 's'} synced`
              : 'Framework sync ready'}
          </span>
        </div>
      </div>
    </section>
  )
}

function InterventionIntroduction() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-12">
        <Reveal>
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
              Thematic Priorities
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-bold leading-tight tracking-tight text-[#073858]">
              Connecting research with the realities communities face
            </h2>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="space-y-3 text-sm leading-7 text-slate-600 sm:text-base">
            <p>
              South Sudan faces interconnected humanitarian, social,
              environmental, and economic challenges that require
              context-sensitive evidence and collaboration.
            </p>
            <p>
              SSHRC is developing its programmatic framework around four
              thematic priorities to link local knowledge, research, and
              policy-relevant dialogue.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function InterventionCard({ area, isActive, recordCount, onSelect }) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isActive
          ? 'border-[#07558B] ring-2 ring-[#07558B]/15'
          : 'border-slate-200'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(area.id)}
        className="flex h-full flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07558B] focus-visible:ring-inset"
      >
        <div className="relative h-40 w-full overflow-hidden bg-[#05243A]">
          {!imgFailed ? (
            <img
              src={area.image}
              alt={area.title}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-end bg-gradient-to-br from-[#05243A] to-[#07558B] p-4 text-white">
              <span className="font-editorial text-2xl italic text-white/85">
                {area.abbreviation}
              </span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#05243A]/80 via-transparent to-transparent"
          />

          <span className="absolute bottom-2.5 left-4 font-editorial text-2xl font-bold text-white/95">
            {area.number}
          </span>

          <span className="absolute right-3 top-3 rounded-full bg-[#073858]/90 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white">
            {area.abbreviation}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <h3 className="font-editorial text-xl font-bold leading-snug text-[#073858] group-hover:text-[#07558B]">
              {area.title}
            </h3>

            <p className="mt-2 text-xs leading-6 text-slate-600">
              {area.description}
            </p>

            <ul className="mt-3.5 space-y-1.5 border-t border-slate-100 pt-3">
              {area.focus.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-xs text-slate-600"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#07558B]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 font-mono text-[10px] font-bold uppercase tracking-wider text-[#07558B]">
            <span>
              {recordCount > 0 ? `${recordCount} live record(s)` : 'Founding scope'}
            </span>
            <span className="group-hover:text-[#16804A]">
              {isActive ? 'Selected' : 'Focus →'}
            </span>
          </div>
        </div>
      </button>
    </article>
  )
}

function InterventionAreas({ records, loading }) {
  const [selectedId, setSelectedId] = useState('all')

  const visibleAreas = useMemo(() => {
    if (selectedId === 'all') return INTERVENTION_AREAS
    return INTERVENTION_AREAS.filter((a) => a.id === selectedId)
  }, [selectedId])

  const activeArea =
    INTERVENTION_AREAS.find((a) => a.id === selectedId) || INTERVENTION_AREAS[0]

  const matchingRecords = useMemo(() => {
    if (selectedId === 'all') return records
    return records.filter((rec) => matchesArea(rec, activeArea))
  }, [records, selectedId, activeArea])

  return (
    <section
      id="intervention-areas"
      className="scroll-mt-24 border-y border-slate-200 bg-[#F4F7F9]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10">
        <Reveal>
          <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
                Four Thematic Areas
              </p>
              <h2 className="mt-1 font-editorial text-3xl font-bold text-[#073858]">
                Focus Areas
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter intervention themes"
              className="flex flex-wrap gap-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedId === 'all'}
                onClick={() => setSelectedId('all')}
                className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                  selectedId === 'all'
                    ? 'bg-[#073858] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-[#07558B]/40'
                }`}
              >
                All (4)
              </button>
              {INTERVENTION_AREAS.map((area) => (
                <button
                  key={area.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedId === area.id}
                  onClick={() => setSelectedId(area.id)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    selectedId === area.id
                      ? 'bg-[#073858] text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-[#07558B]/40'
                  }`}
                >
                  {area.abbreviation}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <StaggerContainer
          className={`grid gap-5 sm:grid-cols-2 ${
            selectedId === 'all' ? 'xl:grid-cols-4' : 'max-w-md'
          }`}
        >
          {visibleAreas.map((area) => {
            const count = records.filter((rec) => matchesArea(rec, area)).length
            return (
              <StaggerItem key={area.id}>
                <InterventionCard
                  area={area}
                  isActive={selectedId === area.id}
                  recordCount={count}
                  onSelect={setSelectedId}
                />
              </StaggerItem>
            )
          })}
        </StaggerContainer>

        <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs leading-6 text-slate-600">
            <strong className="font-bold text-[#073858]">
              {selectedId === 'all' ? 'Scope note:' : `${activeArea.title}:`}
            </strong>{' '}
            Proposed thematic priorities within SSHRC’s developing framework,
            paired below with published datasets and intervention records from
            the CMS.
          </p>
          {selectedId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedId('all')}
              className="shrink-0 font-mono text-xs font-bold text-[#07558B] hover:text-[#16804A]"
            >
              Show all 4 →
            </button>
          )}
        </div>

        {/* Live Published Datasets & Interventions */}
        <div className="mt-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#07558B]">
                Published CMS Records
              </p>
              <h3 className="mt-0.5 font-editorial text-2xl font-bold text-[#073858]">
                Active datasets &amp; field layers
              </h3>
            </div>
            <Link
              to="/observatory"
              className="text-xs font-bold text-[#07558B] hover:text-[#16804A]"
            >
              Explore in Observatory →
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[0, 1].map((n) => (
                <div
                  key={n}
                  className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                />
              ))}
            </div>
          ) : matchingRecords.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-sm text-slate-600">
              No published intervention records match this filter yet.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {matchingRecords.map((rec) => {
                const dateLabel = formatDate(rec.publishedAt)
                const regionLabel = [rec.county, rec.coverage]
                  .filter(Boolean)
                  .filter((v, i, arr) => arr.indexOf(v) === i)
                  .join(' · ')

                return (
                  <article
                    key={rec.id}
                    id={rec.slug || undefined}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                        <span className="text-[#07558B]">
                          {rec.theme} · {rec.resourceType}
                        </span>
                        {dateLabel && (
                          <span className="text-slate-400">{dateLabel}</span>
                        )}
                      </div>

                      <h4 className="mt-2 font-editorial text-lg font-bold text-[#073858]">
                        {rec.title}
                      </h4>

                      {regionLabel && (
                        <p className="mt-1 font-mono text-[11px] font-semibold text-[#16804A]">
                          {regionLabel}
                        </p>
                      )}

                      {rec.summary && (
                        <p className="mt-2 text-xs leading-6 text-slate-600">
                          {rec.summary}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                      {rec.href ? (
                        <a
                          href={rec.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-[#07558B] hover:text-[#16804A]"
                        >
                          Open dataset / file ↗
                        </a>
                      ) : (
                        <Link
                          to="/observatory"
                          className="font-bold text-[#07558B] hover:text-[#16804A]"
                        >
                          View in Observatory →
                        </Link>
                      )}
                      {rec.format && (
                        <span className="font-mono text-[10px] text-slate-400">
                          {rec.format}
                        </span>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function InstitutionalApproach() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-12">
        <Reveal>
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
              Our Approach
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#073858]">
              Evidence, context, and collaboration
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Grounding inquiry in local realities and sharing findings where
              decisions are made.
            </p>
            <Link
              to="/research"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#07558B] hover:text-[#16804A]"
            >
              Explore our research <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>

        <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {APPROACH_STEPS.map((item) => (
            <StaggerItem key={item.number}>
              <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#07558B]/40">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#073858]/[0.07] font-mono text-xs font-bold text-[#073858]">
                  {item.number}
                </span>
                <h3 className="mt-3 font-editorial text-lg font-bold text-[#073858]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-6 text-slate-600">
                  {item.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  )
}

function CollaborationSection() {
  return (
    <section className="border-t border-slate-200 bg-[#05243A] text-white">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] !text-[#F8D37D]">
            Collaboration
          </p>
          <h2 className="mt-1 font-editorial text-2xl font-bold !text-white">
            Interested in working with SSHRC?
          </h2>
          <p className="mt-1 text-sm !text-slate-200">
            Connect with us on research exchange, consultations, and thematic
            partnerships.
          </p>
        </div>

        <Link
          to="/contact#enquiry-form"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E5A323] px-5 py-3 text-sm font-bold text-[#05243A] transition-colors hover:bg-[#F8D37D]"
        >
          Get in touch <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

function ProgramInterventions() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadRecords() {
      setLoading(true)
      try {
        const rows = await queryPublishedInterventions()
        if (!active) return
        setRecords(rows.map(normalizeIntervention))
      } catch {
        if (active) setRecords([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadRecords()
    return () => {
      active = false
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <main className="overflow-hidden bg-white text-[#073858]">
        <ReadingProgressRule />
        <InterventionHero liveCount={records.length} />
        <InterventionIntroduction />
        <InterventionAreas records={records} loading={loading} />
        <InstitutionalApproach />
        <CollaborationSection />
      </main>
    </MotionConfig>
  )
}

export default ProgramInterventions