
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from 'motion/react'

import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

const COLORS = {
  navy: '#092C42',
  blue: '#07558B',
  green: '#16804A',
  red: '#C81920',
  gold: '#E5A323',
  light: '#F4F7F9',
}

const THEME_TABS = [
  { id: 'all', label: 'All themes' },
  { id: 'humanitarian', label: 'Humanitarian & Protection' },
  { id: 'peace', label: 'Peace & Cohesion' },
  { id: 'governance', label: 'Governance & Rights' },
  { id: 'climate', label: 'Climate & Resilience' },
  { id: 'livelihoods', label: 'Livelihoods & Economy' },
  { id: 'digital', label: 'Digital Society & AI' },
]

// These are illustrative reference locations, not verified live
// flood observations. Live dashboard records replace them when available.
const REFERENCE_FLOOD_ZONES = [
  {
    id: 'rubkona-bentiu',
    name: 'Rubkona & Bentiu Corridor',
    county: 'Rubkona County',
    state: 'Unity State',
    severity: 'Critical Watch',
    lat: 9.2333,
    lng: 29.8333,
    gridX: 54,
    gridY: 36,
    summary:
      'Recurring seasonal inundation affecting displacement sites, embankments, and road access.',
    sourceNote: 'Reference coordinate · Confirm via dashboard release',
  },
  {
    id: 'fangak-ayod',
    name: 'Fangak & Ayod Wetlands',
    county: 'Fangak County',
    state: 'Jonglei State',
    severity: 'High Exposure',
    lat: 9.0667,
    lng: 30.8833,
    gridX: 68,
    gridY: 46,
    summary:
      'Low-lying Nile basin settlements requiring verified county boundary and shelter layers.',
    sourceNote: 'Reference coordinate · Confirm via dashboard release',
  },
  {
    id: 'bor-twic',
    name: 'Bor South & Twic East',
    county: 'Bor South County',
    state: 'Jonglei State',
    severity: 'Elevated',
    lat: 6.2059,
    lng: 31.5564,
    gridX: 73,
    gridY: 68,
    summary:
      'Riverine and overland corridor tracked for livelihood recovery and market access.',
    sourceNote: 'Reference coordinate · Confirm via dashboard release',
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

function formatCoords(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return 'Coordinates pending'
  }

  const latDir = lat >= 0 ? 'N' : 'S'
  const lngDir = lng >= 0 ? 'E' : 'W'

  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`
}

function extractCounty(row, fallbackCounty = '') {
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
    row.geographic_coverage || row.coverage || row.location || ''
  ).trim()

  if (coverage) {
    const countyMatch = coverage.match(/([A-Za-z\s'-]+\s+County)/i)

    if (countyMatch?.[1]) {
      return countyMatch[1].trim()
    }
  }

  const label = String(row.name || row.title || '').trim()

  if (label) {
    const match = label.match(
      /\b(Rubkona|Fangak|Ayod|Bor South|Twic East|Leer|Mayendit|Panyijiar|Koch|Pariang|Uror|Akobo|Nyirol|Duk)\b/i
    )

    if (match?.[1]) {
      return `${match[1].trim()} County`
    }
  }

  return fallbackCounty || ''
}

function projectToGrid(lat, lng, fallbackX, fallbackY) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return {
      gridX: fallbackX,
      gridY: fallbackY,
    }
  }

  // Approximate bounding box for South Sudan.
  // This is a visual locator, not a geographic boundary map.
  const x = ((lng - 23.5) / (36.0 - 23.5)) * 74 + 14
  const y = 92 - ((lat - 3.4) / (12.3 - 3.4)) * 80

  return {
    gridX: Math.max(12, Math.min(88, Number(x.toFixed(1)))),
    gridY: Math.max(14, Math.min(90, Number(y.toFixed(1)))),
  }
}

function normalizeZones(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return REFERENCE_FLOOD_ZONES
  }

  return rows.map((row, index) => {
    const fallback =
      REFERENCE_FLOOD_ZONES[index % REFERENCE_FLOOD_ZONES.length]

    const rawLat = row.latitude ?? row.lat
    const rawLng = row.longitude ?? row.lng

    const lat =
      rawLat !== null && rawLat !== undefined && rawLat !== ''
        ? Number(rawLat)
        : NaN

    const lng =
      rawLng !== null && rawLng !== undefined && rawLng !== ''
        ? Number(rawLng)
        : NaN

    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng)

    const hasGrid =
      row.grid_x !== null &&
      row.grid_x !== undefined &&
      row.grid_y !== null &&
      row.grid_y !== undefined &&
      Number.isFinite(Number(row.grid_x)) &&
      Number.isFinite(Number(row.grid_y))

    const projected = hasGrid
      ? {
          gridX: Number(row.grid_x),
          gridY: Number(row.grid_y),
        }
      : hasCoords
        ? projectToGrid(lat, lng, fallback.gridX, fallback.gridY)
        : {
            gridX: fallback.gridX,
            gridY: fallback.gridY,
          }

    return {
      id: row.id || row.slug || `zone-${index}`,
      name: row.name || row.title || fallback.name,
      county: extractCounty(row, fallback.county),
      state:
        row.state ||
        row.state_name ||
        row.region ||
        row.admin1 ||
        row.geographic_coverage ||
        row.coverage ||
        'South Sudan',
      severity: row.severity || row.status || 'Watch',
      lat: hasCoords ? lat : null,
      lng: hasCoords ? lng : null,
      gridX: projected.gridX,
      gridY: projected.gridY,
      summary:
        row.summary ||
        row.description ||
        fallback.summary,
      sourceNote:
        row.source_note ||
        row.source ||
        row.external_url ||
        'Published via SSHRC Dashboard',
    }
  })
}

function normalizeDataset(row) {
  const coverage =
    row.geographic_coverage ||
    row.coverage ||
    row.state ||
    row.region ||
    ''

  return {
    ...row,
    coverage,
    county: extractCounty(row, ''),
    resource_type:
      row.resource_type ||
      row.type ||
      row.format ||
      'Evidence Record',
  }
}

async function queryPublishedTable(
  table,
  orderCandidates = ['published_at', 'created_at']
) {
  for (const column of orderCandidates) {
    const result = await supabase
      .from(table)
      .select('*')
      .eq('status', 'published')
      .order(column, {
        ascending: false,
        nullsFirst: false,
      })

    if (!result.error) {
      return result.data || []
    }
  }

  const fallback = await supabase
    .from(table)
    .select('*')
    .eq('status', 'published')

  if (fallback.error) {
    throw fallback.error
  }

  return fallback.data || []
}

function matchesTheme(item, selectedTab) {
  if (selectedTab === 'all') return true

  const key = [
    item.slug,
    item.id,
    item.title,
    item.theme_slug,
    item.theme,
    item.category,
    item.short_title,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return key.includes(selectedTab)
}

function SectionEyebrow({ children, light = false }) {
  return (
    <p
      className={`text-[11px] font-bold uppercase tracking-[0.2em] ${
        light ? 'text-[#E5A323]' : 'text-[#C81920]'
      }`}
    >
      {children}
    </p>
  )
}

function StatusLabel({ children = 'Progressive rollout' }) {
  return (
    <span className="inline-flex items-center gap-2 border border-[#E5A323]/40 bg-[#FFFBEB] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#825600]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#E5A323]" />
      {children}
    </span>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
      <div className="max-w-3xl">
        <SectionEyebrow>{eyebrow}</SectionEyebrow>

        <h2 className="mt-2 font-serif text-3xl font-bold leading-tight tracking-tight text-[#092C42] sm:text-4xl">
          {title}
        </h2>

        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  )
}

function StatItem({ value, label }) {
  return (
    <div className="border-l border-white/20 pl-4 first:border-l-0 first:pl-0 sm:pl-6">
      <p className="font-serif text-3xl font-bold text-white sm:text-4xl">
        {value}
      </p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">
        {label}
      </p>
    </div>
  )
}

function ThemeExplorerCard({
  theme,
  index,
  selected,
  onSelect,
}) {
  const code =
    theme.code || String(index + 1).padStart(2, '0')

  const questions = Array.isArray(theme.questions)
    ? theme.questions
    : Array.isArray(theme.topics)
      ? theme.topics
      : []

  return (
    <article
      className={`group flex h-full flex-col border bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
        selected
          ? 'border-[#07558B] ring-1 ring-[#07558B]/30'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(theme)}
        aria-pressed={selected}
        className="flex h-full flex-col p-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07558B] focus-visible:ring-inset"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C81920]">
            Theme {code}
          </span>

          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {theme.status || 'Research agenda'}
          </span>
        </div>

        <h3 className="mt-5 font-serif text-xl font-bold leading-snug text-[#092C42] transition-colors group-hover:text-[#07558B]">
          {theme.title}
        </h3>

        {(theme.summary || theme.description) && (
          <p className="mt-3 text-sm leading-7 text-slate-600">
            {theme.summary || theme.description}
          </p>
        )}

        {questions.length > 0 && (
          <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4">
            {questions.slice(0, 4).map((question, questionIndex) => (
              <li
                key={`${questionIndex}-${question}`}
                className="flex items-start gap-2 text-xs leading-5 text-slate-600"
              >
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#07558B]" />
                {question}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#07558B]">
          <span>{theme.short_title || 'Research framework'}</span>

          <span className="transition-colors group-hover:text-[#C81920]">
            {selected ? 'Selected' : 'Explore →'}
          </span>
        </div>
      </button>
    </article>
  )
}

function DatasetCard({ entry }) {
  const href =
    entry.file_url ||
    entry.dataset_url ||
    entry.external_url

  const dateLabel = formatDate(
    entry.published_at ||
    entry.updated_at ||
    entry.created_at
  )

  const regionLabel = [
    entry.county,
    entry.coverage,
  ]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(' · ')

  return (
    <article className="flex h-full flex-col border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg">
      <div className="h-1 bg-[#07558B]" />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C81920]">
            {entry.resource_type || entry.format || 'Evidence record'}
          </span>

          {dateLabel && (
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              {dateLabel}
            </span>
          )}
        </div>

        <h3 className="mt-5 font-serif text-xl font-bold leading-snug text-[#092C42]">
          {entry.title}
        </h3>

        {regionLabel && (
          <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[#16804A]">
            {regionLabel}
          </p>
        )}

        {(entry.summary || entry.description) && (
          <p className="mt-4 line-clamp-4 text-sm leading-7 text-slate-600">
            {entry.summary || entry.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#C81920]"
            >
              Open record ↗
            </a>
          ) : (
            <Link
              to="/publications"
              className="text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#C81920]"
            >
              View catalogue →
            </Link>
          )}

          {entry.format && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {entry.format}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

function GridSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="h-64 animate-pulse border border-slate-200 bg-slate-50 p-6"
        >
          <div className="h-3 w-24 bg-slate-200" />
          <div className="mt-8 h-6 w-4/5 bg-slate-200" />
          <div className="mt-4 h-3 w-full bg-slate-100" />
          <div className="mt-2 h-3 w-3/4 bg-slate-100" />
        </div>
      ))}
    </div>
  )
}

function EmptyState({
  title,
  description,
  link,
  linkLabel,
}) {
  return (
    <div className="border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <p className="font-serif text-xl font-bold text-[#092C42]">
        {title}
      </p>

      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
        {description}
      </p>

      {link && (
        <Link
          to={link}
          className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#C81920]"
        >
          {linkLabel || 'Explore more'} →
        </Link>
      )}
    </div>
  )
}

function FloodSpatialSection({ zones, isLive }) {
  const [selectedZoneId, setSelectedZoneId] = useState(
    zones[0]?.id
  )
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!zones.some((zone) => zone.id === selectedZoneId) && zones[0]) {
      setSelectedZoneId(zones[0].id)
    }
  }, [zones, selectedZoneId])

  const activeZone =
    zones.find((zone) => zone.id === selectedZoneId) || zones[0]

  const coordText = activeZone
    ? formatCoords(activeZone.lat, activeZone.lng)
    : 'Coordinates pending'

  const activeRegion = [
    activeZone?.county,
    activeZone?.state,
  ]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(' · ')

  async function handleCopyCoordinates() {
    if (
      !activeZone ||
      !Number.isFinite(activeZone.lat) ||
      !Number.isFinite(activeZone.lng)
    ) {
      return
    }

    const raw = `${activeZone.lat.toFixed(4)}, ${activeZone.lng.toFixed(4)}`

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable')
      }

      await navigator.clipboard.writeText(raw)
      setCopied(true)

      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  if (!activeZone) return null

  return (
    <section
      id="spatial-monitoring"
      className="border-t border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <SectionHeading
          eyebrow="Spatial intelligence"
          title="Flood exposure and geographic monitoring"
          description="Explore the geographic reference points and monitoring corridors represented in the SSHRC observatory. Published dashboard records are distinguished from illustrative reference locations."
          action={
            <span
              className={`inline-flex items-center gap-2 border px-3 py-2 text-[10px] font-bold uppercase tracking-wider ${
                isLive
                  ? 'border-[#16804A]/30 bg-[#16804A]/5 text-[#16804A]'
                  : 'border-[#E5A323]/40 bg-[#FFFBEB] text-[#825600]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isLive ? 'bg-[#16804A]' : 'bg-[#E5A323]'
                }`}
              />
              {isLive ? 'Dashboard records' : 'Reference locations'}
            </span>
          }
        />

        <div className="grid overflow-hidden border border-slate-200 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Visual locator */}
          <div className="relative flex min-h-[390px] flex-col justify-between overflow-hidden bg-[#092C42] p-6 text-white sm:p-9">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.25) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />

            <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E5A323]">
                  Geographic locator
                </p>

                <h3 className="mt-2 font-serif text-2xl font-bold">
                  South Sudan
                </h3>
              </div>

              <span className="border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white/80">
                {activeZone.severity}
              </span>
            </div>

            <div className="relative z-10 my-8 flex flex-1 items-center justify-center">
              <div className="relative h-64 w-full max-w-[460px] border border-white/15 bg-[#073858]/70">
                <svg
                  viewBox="0 0 100 100"
                  className="h-full w-full"
                  role="img"
                  aria-label={`Illustrative locator showing ${activeZone.name} among selected monitoring locations`}
                >
                  <path
                    d="M24 12 L42 18 L52 30 L68 28 L78 40 L86 48 L88 64 L78 76 L76 88 L60 92 L46 82 L30 82 L20 68 L14 54 L18 36 Z"
                    fill="rgba(117, 227, 190, 0.14)"
                    stroke="rgba(255, 255, 255, 0.55)"
                    strokeWidth="1.2"
                  />

                  {zones.map((zone) => {
                    const selected = zone.id === activeZone.id

                    return (
                      <g key={zone.id}>
                        {selected && (
                          <circle
                            cx={zone.gridX}
                            cy={zone.gridY}
                            r="9"
                            fill="rgba(229, 163, 35, 0.25)"
                          />
                        )}

                        <circle
                          cx={zone.gridX}
                          cy={zone.gridY}
                          r={selected ? '3.4' : '2.2'}
                          fill={selected ? '#E5A323' : '#6EE7B7'}
                          stroke="#092C42"
                          strokeWidth="1"
                        />
                      </g>
                    )
                  })}
                </svg>

                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 border border-white/15 bg-[#041D30]/90 px-3 py-3">
                  <span className="text-[10px] font-semibold text-[#6EE7B7]">
                    {coordText}
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyCoordinates}
                    disabled={
                      !Number.isFinite(activeZone.lat) ||
                      !Number.isFinite(activeZone.lng)
                    }
                    className="text-[10px] font-bold uppercase tracking-wider text-white transition-colors hover:text-[#E5A323] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {copied ? 'Copied' : 'Copy coordinates'}
                  </button>
                </div>
              </div>
            </div>

            <div className="relative z-10 border-t border-white/15 pt-4">
              <p className="text-xs leading-6 text-white/60">
                {isLive
                  ? 'Locations are sourced from published SSHRC dashboard records.'
                  : 'Illustrative reference locations only. These are not verified live flood observations.'}
              </p>
            </div>
          </div>

          {/* Location selector */}
          <div className="flex flex-col p-6 sm:p-9">
            <div>
              <SectionEyebrow>Monitoring locations</SectionEyebrow>

              <h3 className="mt-2 font-serif text-2xl font-bold text-[#092C42]">
                Select a corridor
              </h3>

              <div className="mt-6 space-y-3">
                {zones.map((zone) => {
                  const selected = zone.id === activeZone.id

                  const region = [
                    zone.county,
                    zone.state,
                  ]
                    .filter(Boolean)
                    .filter(
                      (value, index, array) =>
                        array.indexOf(value) === index
                    )
                    .join(' · ')

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => {
                        setSelectedZoneId(zone.id)
                        setCopied(false)
                      }}
                      aria-pressed={selected}
                      className={`w-full border p-4 text-left transition-all ${
                        selected
                          ? 'border-[#07558B] bg-[#F4F8FB] ring-1 ring-[#07558B]/20'
                          : 'border-slate-200 bg-white hover:border-slate-400'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <span className="font-serif text-lg font-bold text-[#092C42]">
                          {zone.name}
                        </span>

                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#C81920]">
                          {zone.severity}
                        </span>
                      </div>

                      <p className="mt-2 text-[11px] leading-5 text-slate-500">
                        {region || 'Geographic coverage pending'}
                      </p>

                      <p className="mt-1 text-[10px] font-semibold text-[#07558B]">
                        {formatCoords(zone.lat, zone.lng)}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-6 border-l-[3px] border-[#E5A323] bg-[#F4F7F9] p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#07558B]">
                Location brief
              </p>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {activeZone.summary}
              </p>

              <p className="mt-3 text-[10px] leading-5 text-slate-400">
                {activeZone.sourceNote}
              </p>
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                flood_hotspots
              </span>

              <Link
                to="/contact#enquiry-form"
                className="text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#C81920]"
              >
                Data enquiries →
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-4 text-[11px] leading-5 text-slate-400">
          Geographic locator is a visual reference, not a surveyed boundary
          map or a substitute for verified GIS data.
        </p>
      </div>
    </section>
  )
}

function Observatory() {
  const [heroFailed, setHeroFailed] = useState(false)

  const [themes, setThemes] = useState([])
  const [datasets, setDatasets] = useState([])
  const [floodZones, setFloodZones] = useState(REFERENCE_FLOOD_ZONES)

  const [isLiveZones, setIsLiveZones] = useState(false)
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
                .then(({ data, error: queryError }) => {
                  if (queryError) throw queryError
                  return data || []
                })

        const datasetsPromise =
          typeof contentService.getObservatoryDatasets === 'function'
            ? contentService.getObservatoryDatasets()
            : queryPublishedTable('observatory_datasets', [
                'published_at',
                'created_at',
              ])

        const zonesPromise =
          typeof contentService.getFloodHotspots === 'function'
            ? contentService.getFloodHotspots()
            : queryPublishedTable('flood_hotspots', [
                'sort_order',
                'created_at',
              ])

        const [
          themesResult,
          datasetsResult,
          zonesResult,
        ] = await Promise.allSettled([
          themesPromise,
          datasetsPromise,
          zonesPromise,
        ])

        if (!active) return

        const loadedThemes =
          themesResult.status === 'fulfilled' &&
          Array.isArray(themesResult.value)
            ? themesResult.value
            : []

        const loadedDatasets =
          datasetsResult.status === 'fulfilled' &&
          Array.isArray(datasetsResult.value)
            ? datasetsResult.value.map(normalizeDataset)
            : []

        setThemes(loadedThemes)
        setDatasets(loadedDatasets)

        if (loadedThemes.length > 0) {
          setSelectedTheme(loadedThemes[0])
        }

        if (
          zonesResult.status === 'fulfilled' &&
          Array.isArray(zonesResult.value) &&
          zonesResult.value.length > 0
        ) {
          setFloodZones(normalizeZones(zonesResult.value))
          setIsLiveZones(true)
        } else {
          setFloodZones(REFERENCE_FLOOD_ZONES)
          setIsLiveZones(false)
        }

        if (
          themesResult.status === 'rejected' &&
          datasetsResult.status === 'rejected'
        ) {
          setError(true)
        }
      } catch (err) {
        console.error('Observatory loading error:', err)

        if (active) {
          setError(true)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadObservatory()

    return () => {
      active = false
    }
  }, [])

  const visibleThemes = useMemo(
    () =>
      themes.filter((theme) =>
        matchesTheme(theme, selectedTab)
      ),
    [themes, selectedTab]
  )

  const visibleDatasets = useMemo(
    () =>
      datasets.filter((dataset) =>
        matchesTheme(dataset, selectedTab)
      ),
    [datasets, selectedTab]
  )

  const publishedDate = useMemo(() => {
    if (!datasets.length) return null

    const dates = datasets
      .map((item) => new Date(item.published_at || item.created_at))
      .filter((date) => !Number.isNaN(date.getTime()))

    if (!dates.length) return null

    dates.sort((a, b) => b.getTime() - a.getTime())

    return formatDate(dates[0])
  }, [datasets])

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-white text-[#092C42]">
        <ReadingProgressRule />

        {/* Institutional masthead */}
        <div className="border-b border-slate-200 bg-[#F4F7F9]">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-12">
            <div className="flex items-center gap-3">
              <span className="h-5 w-1 bg-[#C81920]" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.18em]">
                SSHRC Observatory
              </span>
            </div>

            <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:inline">
              Research · Data · Evidence
            </span>
          </div>
        </div>

        {/* 01. Hero */}
        <section className="relative isolate overflow-hidden bg-[#092C42] text-white">
          {!heroFailed && (
            <img
              src="/images/hero/slide-4-observatory.jpg"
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
              className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70"
            >
              <Link to="/" className="transition-colors hover:text-white">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#E5A323]">Observatory</span>
            </nav>

            <div className="max-w-4xl py-12">
              <SectionEyebrow light>
                Evidence and knowledge infrastructure
              </SectionEyebrow>

              <h1 className="mt-5 max-w-4xl font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-[68px]">
                Humanitarian Research
                <span className="block text-[#E5A323]">
                  Observatory
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-white/80 sm:text-lg">
                Connecting research programmes, datasets and spatial
                evidence to strengthen understanding of humanitarian
                challenges and inform evidence-based action in South Sudan.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#explorer"
                  className="inline-flex items-center gap-3 bg-[#C81920] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#A9151B]"
                >
                  Explore evidence
                  <span aria-hidden="true">↓</span>
                </a>

                <Link
                  to="/research"
                  className="inline-flex items-center gap-3 border border-white/40 bg-white/5 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/15"
                >
                  Research mandate
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5">
              <div className="flex flex-wrap gap-6 sm:gap-10">
                <StatItem
                  value={loading ? '—' : themes.length}
                  label="Research themes"
                />

                <StatItem
                  value={loading ? '—' : datasets.length}
                  label="Evidence records"
                />

                <StatItem
                  value={loading ? '—' : floodZones.length}
                  label="Spatial locations"
                />
              </div>

              <StatusLabel>
                {loading
                  ? 'Connecting to dashboard'
                  : 'Dashboard overview'}
              </StatusLabel>
            </div>
          </div>
        </section>

        {/* 02. Observatory introduction */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1fr_1fr] lg:px-12 lg:py-16">
            <div>
              <SectionEyebrow>Our evidence platform</SectionEyebrow>

              <h2 className="mt-3 max-w-xl font-serif text-3xl font-bold leading-tight text-[#092C42] sm:text-4xl">
                Turning information into meaningful evidence.
              </h2>
            </div>

            <div className="flex flex-col justify-end">
              <p className="text-sm leading-8 text-slate-600 sm:text-base">
                The SSHRC Humanitarian Research Observatory brings
                together thematic research priorities, knowledge
                resources and geographic information in one institutional
                evidence environment.
              </p>

              <p className="mt-4 text-sm leading-8 text-slate-600 sm:text-base">
                As the platform develops, published records and
                verified datasets will support research, analysis and
                informed engagement with humanitarian issues.
              </p>
            </div>
          </div>
        </section>

        {/* 03. Research theme explorer */}
        <section
          id="explorer"
          className="scroll-mt-20 bg-[#F4F7F9]"
        >
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
            <SectionHeading
              eyebrow="Research framework"
              title="Explore the thematic agenda"
              description="Browse the research themes that organise the observatory's knowledge and evidence architecture."
              action={
                <StatusLabel>
                  {loading
                    ? 'Loading themes'
                    : `${visibleThemes.length} themes`}
                </StatusLabel>
              }
            />

            <div
              role="tablist"
              aria-label="Filter observatory by research theme"
              className="mb-8 flex flex-wrap gap-2"
            >
              {THEME_TABS.map((tab) => {
                const selected = selectedTab === tab.id

                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setSelectedTab(tab.id)}
                    className={`border px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors ${
                      selected
                        ? 'border-[#092C42] bg-[#092C42] text-white'
                        : 'border-slate-300 bg-white text-slate-600 hover:border-[#07558B] hover:text-[#07558B]'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {loading ? (
              <GridSkeleton count={6} />
            ) : error && themes.length === 0 ? (
              <EmptyState
                title="Research themes are temporarily unavailable."
                description="The observatory could not retrieve its research framework. Please try again later or explore the main research section."
                link="/research"
                linkLabel="View research agenda"
              />
            ) : visibleThemes.length === 0 ? (
              <EmptyState
                title={
                  themes.length
                    ? 'No themes match this selection.'
                    : 'No research themes published yet.'
                }
                description={
                  themes.length
                    ? 'Try another thematic filter to explore the available research programmes.'
                    : 'Research programmes published through the SSHRC dashboard will appear here.'
                }
                link="/research"
                linkLabel="Explore research"
              />
            ) : (
              <>
                <motion.div
                  layout
                  className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
                >
                  {visibleThemes.map((theme, index) => (
                    <motion.div
                      layout
                      key={theme.id || theme.slug || theme.title}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.3,
                        delay: Math.min(index * 0.04, 0.2),
                      }}
                    >
                      <ThemeExplorerCard
                        theme={theme}
                        index={index}
                        selected={
                          selectedTheme?.id === theme.id &&
                          selectedTheme?.title === theme.title
                        }
                        onSelect={setSelectedTheme}
                      />
                    </motion.div>
                  ))}
                </motion.div>

                {selectedTheme && (
                  <div className="mt-8 grid gap-6 border-l-4 border-[#C81920] bg-white p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
                    <div>
                      <SectionEyebrow>
                        Selected research theme
                      </SectionEyebrow>

                      <h3 className="mt-2 font-serif text-2xl font-bold text-[#092C42]">
                        {selectedTheme.title}
                      </h3>

                      {(selectedTheme.summary ||
                        selectedTheme.description) && (
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                          {selectedTheme.summary ||
                            selectedTheme.description}
                        </p>
                      )}
                    </div>

                    <Link
                      to="/publications"
                      className="inline-flex items-center justify-center gap-2 bg-[#092C42] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#07558B]"
                    >
                      Explore publications →
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* 04. Evidence library */}
        <section
          id="evidence-library"
          className="border-t border-slate-200 bg-white"
        >
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
            <SectionHeading
              eyebrow="Knowledge repository"
              title="Published datasets and evidence"
              description="Access the available research records, datasets and evidence resources published through the observatory."
              action={
                <Link
                  to="/publications"
                  className="text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#C81920]"
                >
                  Full publications catalogue →
                </Link>
              }
            />

            {publishedDate && (
              <p className="mb-6 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Latest available record: {publishedDate}
              </p>
            )}

            {loading ? (
              <GridSkeleton count={3} />
            ) : visibleDatasets.length === 0 ? (
              <EmptyState
                title="No published records available."
                description={
                  datasets.length
                    ? 'No evidence records match the selected research theme. Choose another filter to view available records.'
                    : 'Published datasets and evidence records will appear here when they are added through the SSHRC dashboard.'
                }
                link="/publications"
                linkLabel="Visit publications"
              />
            ) : (
              <motion.div
                layout
                className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
              >
                {visibleDatasets.map((entry, index) => (
                  <motion.div
                    layout
                    key={entry.id || entry.slug || entry.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: Math.min(index * 0.04, 0.2),
                    }}
                  >
                    <DatasetCard entry={entry} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </section>

        {/* 05. Spatial monitoring */}
        <FloodSpatialSection
          zones={floodZones}
          isLive={isLiveZones}
        />

        {/* 06. Institutional call to action */}
        <section className="bg-[#092C42] text-white">
          <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-14 sm:px-8 md:grid-cols-[1fr_auto] md:items-center lg:px-12 lg:py-16">
            <div className="max-w-2xl">
              <SectionEyebrow light>
                Research collaboration
              </SectionEyebrow>

              <h2 className="mt-3 font-serif text-3xl font-bold leading-tight sm:text-4xl">
                Contribute to a stronger evidence base.
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/70">
                Engage with SSHRC on research, data, knowledge resources
                and opportunities for institutional collaboration.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="bg-[#C81920] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#A9151B]"
              >
                Contact SSHRC →
              </Link>

              <Link
                to="/research"
                className="border border-white/30 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/10"
              >
                Our research
              </Link>
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default Observatory
