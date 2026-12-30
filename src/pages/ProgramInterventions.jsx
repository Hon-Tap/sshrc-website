
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

const INTERVENTION_AREAS = [
  {
    id: 'fsl',
    number: '01',
    title: 'Food Security & Livelihoods',
    abbreviation: 'FSL',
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
    description:
      'Listen to community perspectives and examine local context.',
  },
  {
    number: '02',
    title: 'Generate evidence',
    description:
      'Combine rigorous inquiry with local knowledge.',
  },
  {
    number: '03',
    title: 'Connect',
    description:
      'Link researchers, universities, civil society, and practitioners.',
  },
  {
    number: '04',
    title: 'Inform action',
    description:
      'Translate findings into accessible briefs and learning.',
  },
]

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
      className="fixed left-0 right-0 top-0 z-[100] h-[3px] origin-left bg-[#C81920]"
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

function extractCounty(row) {
  const direct =
    row.county ||
    row.county_name ||
    row.admin2 ||
    row.admin2_name ||
    row.district ||
    row.locality

  if (direct && String(direct).trim()) {
    return String(direct).trim()
  }

  const coverage = String(
    row.geographic_coverage ||
      row.coverage ||
      row.location ||
      ''
  ).trim()

  if (coverage) {
    const countyMatch = coverage.match(
      /([A-Za-z\s'-]+\s+County)/i
    )

    if (countyMatch?.[1]) {
      return countyMatch[1].trim()
    }
  }

  const label = String(row.title || row.name || '').trim()

  if (label) {
    const match = label.match(
      /\b(Rubkona|Fangak|Ayod|Bor South|Twic East|Leer|Mayendit|Panyijiar|Koch|Pariang|Uror|Akobo|Nyirol|Duk)\b/i
    )

    if (match?.[1]) {
      return `${match[1]} County`
    }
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
    resourceType:
      row.resource_type || row.type || 'Dataset',
    format: row.format || '',
    coverage:
      row.geographic_coverage ||
      row.coverage ||
      row.state ||
      '',
    county: extractCounty(row),
    summary: row.summary || row.description || '',
    featured: Boolean(row.is_featured ?? row.featured),
    href,
    publishedAt: row.published_at || row.created_at || null,
  }
}

async function queryPublishedInterventions() {
  if (
    typeof contentService.getObservatoryDatasets === 'function'
  ) {
    const rows = await contentService.getObservatoryDatasets()

    if (Array.isArray(rows)) return rows
  }

  for (const table of ['observatory_datasets', 'interventions']) {
    for (const column of ['published_at', 'created_at']) {
      const result = await supabase
        .from(table)
        .select('*')
        .eq('status', 'published')
        .order(column, {
          ascending: false,
          nullsFirst: false,
        })

      if (!result.error && Array.isArray(result.data)) {
        return result.data
      }
    }

    const fallback = await supabase
      .from(table)
      .select('*')
      .eq('status', 'published')

    if (!fallback.error && Array.isArray(fallback.data)) {
      return fallback.data
    }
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

function SectionEyebrow({ children, light = false }) {
  return (
    <p
      className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
        light ? 'text-[#E5A323]' : 'text-[#C81920]'
      }`}
    >
      {children}
    </p>
  )
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-9 max-w-3xl border-b border-slate-200 pb-6">
      <SectionEyebrow>{eyebrow}</SectionEyebrow>

      <h2 className="mt-3 font-serif text-3xl font-bold leading-tight tracking-tight text-[#092C42] sm:text-4xl">
        {title}
      </h2>

      {description && (
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
          {description}
        </p>
      )}
    </div>
  )
}

function StatusLabel({ children }) {
  return (
    <span className="inline-flex items-center gap-2 border border-[#E5A323]/40 bg-[#FFFBEB] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#825600]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#E5A323]" />
      {children}
    </span>
  )
}

/* ======================================================
   HERO
====================================================== */

function InterventionHero({ liveCount }) {
  const [heroFailed, setHeroFailed] = useState(false)

  return (
    <section className="relative isolate overflow-hidden bg-[#092C42] text-white">
      {!heroFailed && (
        <img
          src="/images/hero/slide-1-field.jpg"
          alt=""
          aria-hidden="true"
          onError={() => setHeroFailed(true)}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-40"
        />
      )}

      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#041D30]/95 via-[#073858]/85 to-[#041D30]/75" />

      <div className="mx-auto flex min-h-[470px] max-w-[1320px] flex-col justify-between px-5 py-9 sm:px-8 lg:min-h-[520px] lg:px-12 lg:py-12">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70"
        >
          <Link to="/" className="transition-colors hover:text-white">
            Home
          </Link>

          <span aria-hidden="true">/</span>
          <span>Our Work</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#E5A323]">
            Programme Interventions
          </span>
        </nav>

        <div className="max-w-4xl py-12">
          <SectionEyebrow light>
            Thematic framework · Founding stage
          </SectionEyebrow>

          <h1 className="mt-5 max-w-4xl font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl">
            Understanding challenges.
            <span className="block text-[#E5A323]">
              Informing meaningful action.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-white/80 sm:text-lg">
            Four interconnected thematic priorities guiding how SSHRC
            links local evidence, community realities, and policy
            dialogue across South Sudan.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#intervention-areas"
              className="inline-flex items-center gap-3 bg-[#C81920] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#A9151B]"
            >
              Explore focus areas
              <span aria-hidden="true">↓</span>
            </a>

            <Link
              to="/observatory"
              className="inline-flex items-center gap-3 border border-white/40 bg-white/5 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/15"
            >
              Open observatory
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.13em] text-white/65">
            Proposed thematic priorities · Pending formal operationalisation
          </span>

          <span className="text-[10px] font-semibold uppercase tracking-[0.13em] text-white/80">
            {liveCount > 0
              ? `${liveCount} published record${liveCount === 1 ? '' : 's'}`
              : 'CMS integration'}
          </span>
        </div>
      </div>
    </section>
  )
}

/* ======================================================
   INTRODUCTION
====================================================== */

function InterventionIntroduction() {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-14 sm:px-8 md:grid-cols-[0.9fr_1.1fr] lg:px-12 lg:py-16">
        <div>
          <SectionEyebrow>
            Thematic priorities
          </SectionEyebrow>

          <h2 className="mt-3 max-w-xl font-serif text-3xl font-bold leading-tight text-[#092C42] sm:text-4xl">
            Connecting research with the realities communities face.
          </h2>
        </div>

        <div className="flex flex-col justify-end">
          <p className="text-sm leading-8 text-slate-600 sm:text-base">
            South Sudan faces interconnected humanitarian, social,
            environmental, and economic challenges that require
            context-sensitive evidence and collaboration.
          </p>

          <p className="mt-4 text-sm leading-8 text-slate-600 sm:text-base">
            SSHRC is developing its programmatic framework around four
            thematic priorities to link local knowledge, research, and
            policy-relevant dialogue.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ======================================================
   INTERVENTION CARD
====================================================== */

function InterventionCard({
  area,
  isActive,
  recordCount,
  onSelect,
}) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <article
      className={`group flex h-full flex-col border bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
        isActive
          ? 'border-[#07558B] ring-1 ring-[#07558B]/25'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(area.id)}
        aria-pressed={isActive}
        className="flex h-full flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07558B] focus-visible:ring-inset"
      >
        <div className="relative h-48 overflow-hidden bg-[#092C42]">
          {!imageFailed ? (
            <img
              src={area.image}
              alt={area.title}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-end bg-gradient-to-br from-[#092C42] to-[#07558B] p-5">
              <span className="font-serif text-3xl font-bold text-white/85">
                {area.abbreviation}
              </span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#041D30]/90 via-transparent to-transparent" />

          <span className="absolute bottom-4 left-5 font-serif text-3xl font-bold text-white">
            {area.number}
          </span>

          <span className="absolute right-4 top-4 border border-white/25 bg-[#092C42]/80 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white">
            {area.abbreviation}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="font-serif text-xl font-bold leading-snug text-[#092C42] transition-colors group-hover:text-[#07558B]">
            {area.title}
          </h3>

          <p className="mt-3 text-sm leading-7 text-slate-600">
            {area.description}
          </p>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
              Areas of focus
            </p>

            <ul className="mt-3 space-y-2">
              {area.focus.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs leading-5 text-slate-600"
                >
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#C81920]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-5 mt-5">
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
              {recordCount > 0
                ? `${recordCount} published record${recordCount === 1 ? '' : 's'}`
                : 'Proposed focus area'}
            </span>

            <span className="text-[10px] font-bold uppercase tracking-wider text-[#07558B] transition-colors group-hover:text-[#C81920]">
              {isActive ? 'Selected' : 'Explore →'}
            </span>
          </div>
        </div>
      </button>
    </article>
  )
}

/* ======================================================
   PUBLISHED RECORDS
====================================================== */

function InterventionRecordCard({ record }) {
  const dateLabel = formatDate(record.publishedAt)

  const regionLabel = [
    record.county,
    record.coverage,
  ]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(' · ')

  return (
    <article className="flex h-full flex-col border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg">
      <div className="h-1 bg-[#07558B]" />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#C81920]">
            {record.theme} · {record.resourceType}
          </span>

          {dateLabel && (
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              {dateLabel}
            </span>
          )}
        </div>

        <h4 className="mt-5 font-serif text-xl font-bold leading-snug text-[#092C42]">
          {record.title}
        </h4>

        {regionLabel && (
          <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#16804A]">
            {regionLabel}
          </p>
        )}

        {record.summary && (
          <p className="mt-4 line-clamp-4 text-sm leading-7 text-slate-600">
            {record.summary}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          {record.href ? (
            <a
              href={record.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#C81920]"
            >
              Open dataset / file ↗
            </a>
          ) : (
            <Link
              to="/observatory"
              className="text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#C81920]"
            >
              View in observatory →
            </Link>
          )}

          {record.format && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {record.format}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

function RecordSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {[1, 2].map((item) => (
        <div
          key={item}
          className="h-52 animate-pulse border border-slate-200 bg-white p-6"
        >
          <div className="h-3 w-28 bg-slate-200" />
          <div className="mt-8 h-5 w-3/4 bg-slate-200" />
          <div className="mt-5 h-3 w-full bg-slate-100" />
          <div className="mt-2 h-3 w-4/5 bg-slate-100" />
        </div>
      ))}
    </div>
  )
}

function InterventionAreas({ records, loading }) {
  const [selectedId, setSelectedId] = useState('all')

  const visibleAreas = useMemo(() => {
    if (selectedId === 'all') return INTERVENTION_AREAS

    return INTERVENTION_AREAS.filter(
      (area) => area.id === selectedId
    )
  }, [selectedId])

  const activeArea =
    INTERVENTION_AREAS.find((area) => area.id === selectedId) ||
    INTERVENTION_AREAS[0]

  const matchingRecords = useMemo(() => {
    if (selectedId === 'all') return records

    return records.filter((record) =>
      matchesArea(record, activeArea)
    )
  }, [records, selectedId, activeArea])

  return (
    <section
      id="intervention-areas"
      className="scroll-mt-20 bg-[#F4F7F9]"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <SectionHeading
          eyebrow="Four thematic priorities"
          title="Our programme focus areas"
          description="Four interconnected areas provide the framework for SSHRC's developing programme of research, evidence generation and institutional engagement."
        />

        <div
          role="tablist"
          aria-label="Filter programme intervention areas"
          className="mb-8 flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedId === 'all'}
            onClick={() => setSelectedId('all')}
            className={`border px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${
              selectedId === 'all'
                ? 'border-[#092C42] bg-[#092C42] text-white'
                : 'border-slate-300 bg-white text-slate-600 hover:border-[#07558B]'
            }`}
          >
            All areas (4)
          </button>

          {INTERVENTION_AREAS.map((area) => {
            const selected = selectedId === area.id

            return (
              <button
                key={area.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setSelectedId(area.id)}
                className={`border px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                  selected
                    ? 'border-[#092C42] bg-[#092C42] text-white'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-[#07558B]'
                }`}
              >
                {area.abbreviation}
              </button>
            )
          })}
        </div>

        <motion.div
          layout
          className={`grid gap-5 sm:grid-cols-2 ${
            selectedId === 'all' ? 'xl:grid-cols-4' : 'max-w-[640px]'
          }`}
        >
          {visibleAreas.map((area, index) => {
            const count = records.filter((record) =>
              matchesArea(record, area)
            ).length

            return (
              <motion.div
                layout
                key={area.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.04,
                }}
              >
                <InterventionCard
                  area={area}
                  isActive={selectedId === area.id}
                  recordCount={count}
                  onSelect={setSelectedId}
                />
              </motion.div>
            )
          })}
        </motion.div>

        <div className="mt-8 border-l-4 border-[#E5A323] bg-white p-5 sm:p-6">
          <p className="text-sm leading-7 text-slate-600">
            <strong className="font-bold text-[#092C42]">
              {selectedId === 'all'
                ? 'Framework note:'
                : `${activeArea.title}:`}
            </strong>{' '}
            These are proposed thematic priorities within SSHRC's
            developing framework. Their presentation does not imply that
            every intervention is already operational or formally
            implemented.
          </p>

          {selectedId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedId('all')}
              className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#07558B] hover:text-[#C81920]"
            >
              Show all four areas →
            </button>
          )}
        </div>

        {/* Published CMS records */}
        <div className="mt-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <SectionEyebrow>
                Published CMS records
              </SectionEyebrow>

              <h3 className="mt-2 font-serif text-2xl font-bold text-[#092C42] sm:text-3xl">
                Datasets and field evidence
              </h3>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                Available evidence resources associated with the
                programme framework.
              </p>
            </div>

            <Link
              to="/observatory"
              className="text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#C81920]"
            >
              Explore observatory →
            </Link>
          </div>

          {loading ? (
            <RecordSkeleton />
          ) : matchingRecords.length === 0 ? (
            <div className="border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <h4 className="font-serif text-xl font-bold text-[#092C42]">
                No published records available.
              </h4>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
                {records.length > 0
                  ? 'No published records currently match this thematic area. Explore the other programme areas or visit the observatory.'
                  : 'Published intervention records and evidence resources will appear here when they are made available through the SSHRC dashboard.'}
              </p>

              <Link
                to="/observatory"
                className="mt-5 inline-flex text-xs font-bold uppercase tracking-wider text-[#07558B] hover:text-[#C81920]"
              >
                Visit observatory →
              </Link>
            </div>
          ) : (
            <motion.div
              layout
              className="grid gap-5 md:grid-cols-2"
            >
              {matchingRecords.map((record, index) => (
                <motion.div
                  layout
                  key={record.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(index * 0.04, 0.2),
                  }}
                >
                  <InterventionRecordCard record={record} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ======================================================
   INSTITUTIONAL APPROACH
====================================================== */

function InstitutionalApproach() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionEyebrow>
              Our approach
            </SectionEyebrow>

            <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#092C42] sm:text-4xl">
              Evidence, context and collaboration.
            </h2>

            <p className="mt-5 text-sm leading-8 text-slate-600">
              SSHRC's approach places local realities, rigorous
              research and knowledge exchange at the centre of its
              developing programme framework.
            </p>

            <Link
              to="/research"
              className="mt-6 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#C81920]"
            >
              Explore our research
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid gap-px border border-slate-200 bg-slate-200 sm:grid-cols-2">
            {APPROACH_STEPS.map((step) => (
              <div
                key={step.number}
                className="bg-white p-6 transition-colors hover:bg-[#F4F7F9] sm:p-7"
              >
                <span className="font-serif text-3xl font-bold text-[#C81920]">
                  {step.number}
                </span>

                <h3 className="mt-5 font-serif text-xl font-bold text-[#092C42]">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ======================================================
   COLLABORATION
====================================================== */

function CollaborationSection() {
  return (
    <section className="bg-[#092C42] text-white">
      <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-14 sm:px-8 md:grid-cols-[1fr_auto] md:items-center lg:px-12 lg:py-16">
        <div className="max-w-2xl">
          <SectionEyebrow light>
            Collaboration and engagement
          </SectionEyebrow>

          <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
            Interested in working with SSHRC?
          </h2>

          <p className="mt-4 text-sm leading-7 text-white/70">
            Connect with us on research exchange, consultations,
            institutional partnerships and thematic collaboration.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/contact#enquiry-form"
            className="bg-[#C81920] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#A9151B]"
          >
            Get in touch →
          </Link>

          <Link
            to="/research"
            className="border border-white/30 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/10"
          >
            Research agenda
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ======================================================
   MAIN PAGE
====================================================== */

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

        setRecords(
          Array.isArray(rows)
            ? rows.map(normalizeIntervention)
            : []
        )
      } catch (error) {
        console.error(
          'Could not load programme intervention records:',
          error
        )

        if (active) {
          setRecords([])
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadRecords()

    return () => {
      active = false
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen overflow-hidden bg-white text-[#092C42]">
        <ReadingProgressRule />

        <InterventionHero liveCount={records.length} />

        <InterventionIntroduction />

        <InterventionAreas
          records={records}
          loading={loading}
        />

        <InstitutionalApproach />

        <CollaborationSection />
      </main>
    </MotionConfig>
  )
}

export default ProgramInterventions
