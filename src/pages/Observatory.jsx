import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'
import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

// ======================================================
// STATIC CHROME (FILTERS & DASHBOARD-READY FALLBACKS)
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

// Clearly marked as reference coordinates until live records are published
// from the SSHRC dashboard (`flood_hotspots` / `observatory_datasets`).
const REFERENCE_FLOOD_ZONES = [
  {
    id: 'rubkona-bentiu',
    name: 'Rubkona & Bentiu Corridor',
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

function StatusPill({ children = 'Progressive Rollout · 2027+' }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[#E5A323]/40 bg-[#FFFBEB] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#925E00]">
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

function formatCoords(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return 'Pending'
  const latDir = lat >= 0 ? 'N' : 'S'
  const lngDir = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`
}

function normalizeZones(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return REFERENCE_FLOOD_ZONES
  return rows.map((row, idx) => {
    const lat = Number(row.latitude ?? row.lat)
    const lng = Number(row.longitude ?? row.lng)
    const fallback = REFERENCE_FLOOD_ZONES[idx % REFERENCE_FLOOD_ZONES.length]
    return {
      id: row.id || row.slug || `zone-${idx}`,
      name: row.name || row.title || fallback.name,
      state: row.state || row.region || 'South Sudan',
      severity: row.severity || row.status || 'Watch',
      lat: Number.isFinite(lat) ? lat : fallback.lat,
      lng: Number.isFinite(lng) ? lng : fallback.lng,
      gridX: Number.isFinite(Number(row.grid_x)) ? Number(row.grid_x) : fallback.gridX,
      gridY: Number.isFinite(Number(row.grid_y)) ? Number(row.grid_y) : fallback.gridY,
      summary: row.summary || row.description || fallback.summary,
      sourceNote: row.source_note || 'Published via SSHRC Dashboard',
    }
  })
}

// ======================================================
// DYNAMIC OBSERVATORY CARDS
// ======================================================

function ThemeExplorerCard({ theme, index, selected, onSelect }) {
  const code = theme.code || String(index + 1).padStart(2, '0')
  const questions = Array.isArray(theme.questions)
    ? theme.questions
    : Array.isArray(theme.topics)
      ? theme.topics
      : []

  return (
    <article
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        selected
          ? 'border-[#07558B] ring-2 ring-[#07558B]/15'
          : 'border-slate-200'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(theme)}
        className="flex h-full flex-col justify-between p-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07558B] focus-visible:ring-inset"
      >
        <div>
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
            <span className="text-[#07558B]">Theme {code}</span>
            <span className="text-slate-400">{theme.status || 'Agenda'}</span>
          </div>

          <h3 className="mt-3 font-editorial text-xl font-bold text-[#073858] group-hover:text-[#07558B]">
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
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#07558B]"
                  />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-5 flex w-full items-center justify-between border-t border-slate-100 pt-3 font-mono text-[10px] font-bold uppercase tracking-wider text-[#07558B]">
          <span>{theme.short_title || 'Framework'}</span>
          <span className="group-hover:text-[#16804A]">
            {selected ? 'Active brief' : 'Inspect theme →'}
          </span>
        </div>
      </button>
    </article>
  )
}

function DatasetCard({ entry }) {
  const href = entry.file_url || entry.dataset_url || entry.external_url
  const dateLabel = formatDate(
    entry.published_at || entry.updated_at || entry.created_at
  )

  return (
    <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#07558B]/40 hover:shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
          <span className="text-[#07558B]">
            {entry.resource_type || entry.format || 'Evidence Record'}
          </span>
          {dateLabel && <span className="text-slate-400">{dateLabel}</span>}
        </div>

        <h3 className="mt-2 font-editorial text-lg font-bold text-[#073858]">
          {entry.title}
        </h3>

        {(entry.summary || entry.description) && (
          <p className="mt-1.5 line-clamp-3 text-xs leading-6 text-slate-600">
            {entry.summary || entry.description}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#07558B] hover:text-[#16804A]"
          >
            Open record ↗
          </a>
        ) : (
          <Link
            to="/publications"
            className="font-bold text-[#07558B] hover:text-[#16804A]"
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
          className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-50 p-6"
        />
      ))}
    </div>
  )
}

// ======================================================
// FLOOD & COORDINATE SPOTLIGHT (DASHBOARD-READY)
// ======================================================

function FloodSpatialSection({ zones, isLive }) {
  const [selectedZoneId, setSelectedZoneId] = useState(zones[0]?.id)
  const [copied, setCopied] = useState(false)

  const activeZone =
    zones.find((z) => z.id === selectedZoneId) || zones[0]

  const coordText = formatCoords(activeZone?.lat, activeZone?.lng)

  const handleCopyCoords = async () => {
    if (!activeZone) return
    const raw = `${activeZone.lat.toFixed(4)}, ${activeZone.lng.toFixed(4)}`
    try {
      await navigator.clipboard?.writeText(raw)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
            Spatial &amp; Flood Watch
          </p>
          <h2 className="mt-1 font-editorial text-3xl font-bold text-[#073858]">
            Priority flood-affected corridors &amp; coordinates
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Engineered for the SSHRC dashboard to publish verified county
            boundaries, flood-exposure layers, and field coordinates.
          </p>
        </div>

        <span className="rounded-full border border-slate-200 bg-[#F4F7F9] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#073858]">
          {isLive ? 'Live dashboard feed' : 'Reference coordinates'}
        </span>
      </div>

      <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:grid-cols-[1.1fr_0.9fr]">
        {/* Left: Coordinate Locator Frame */}
        <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#05243A] p-6 text-white sm:p-8">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#F8D37D]">
              {activeZone?.severity || 'Watch'}
            </span>
            <span className="font-mono text-[11px] text-slate-300">
              {activeZone?.state}
            </span>
          </div>

          {/* Interactive Locator Canvas */}
          <div className="relative z-10 my-6 flex flex-1 items-center justify-center">
            <div className="relative h-56 w-full max-w-[440px] rounded-2xl border border-white/15 bg-[#073858]/70 backdrop-blur-xs">
              <svg
                viewBox="0 0 100 100"
                className="h-full w-full"
                role="img"
                aria-label={`Coordinate locator for ${activeZone?.name}`}
              >
                {/* Stylized South Sudan reference contour */}
                <path
                  d="M24 12 L42 18 L52 30 L68 28 L78 40 L86 48 L88 64 L78 76 L76 88 L60 92 L46 82 L30 82 L20 68 L14 54 L18 36 Z"
                  fill="rgba(117, 227, 190, 0.14)"
                  stroke="rgba(255, 255, 255, 0.45)"
                  strokeWidth="1.2"
                />
                {zones.map((zone) => {
                  const isSelected = zone.id === activeZone?.id
                  return (
                    <g key={zone.id}>
                      {isSelected && (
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
                        r={isSelected ? '3.4' : '2.2'}
                        fill={isSelected ? '#E5A323' : '#6EE7B7'}
                        stroke="#05243A"
                        strokeWidth="1"
                      />
                    </g>
                  )
                })}
              </svg>

              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#041D30]/85 px-3.5 py-2 text-[11px]">
                <span className="font-mono text-[#6EE7B7]">{coordText}</span>
                <button
                  type="button"
                  onClick={handleCopyCoords}
                  className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white hover:bg-white/20"
                >
                  {copied ? 'Copied' : 'Copy coords'}
                </button>
              </div>
            </div>
          </div>

          <p className="relative z-10 font-mono text-[10px] text-slate-300">
            {activeZone?.sourceNote} · Ready for GeoJSON / shapefile binding
          </p>
        </div>

        {/* Right: Zone Selector & Brief */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#07558B]">
              Select Affected Corridor
            </p>

            <div className="mt-3 space-y-2.5">
              {zones.map((zone) => {
                const active = zone.id === activeZone?.id
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      active
                        ? 'border-[#07558B] bg-[#F4F8FB] ring-1 ring-[#07558B]/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-editorial text-lg font-bold text-[#073858]">
                        {zone.name}
                      </span>
                      <span className="rounded-full bg-[#073858]/[0.07] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#073858]">
                        {zone.severity}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[#07558B]">
                      {formatCoords(zone.lat, zone.lng)} · {zone.state}
                    </p>
                  </button>
                )
              })}
            </div>

            {activeZone && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-[#F4F7F9] p-4">
                <p className="text-xs leading-6 text-slate-600">
                  {activeZone.summary}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Table: flood_hotspots
            </span>
            <Link
              to="/contact#enquiry-form"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#073858] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#07558B]"
            >
              Data &amp; ethics enquiries →
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

// ======================================================
// OBSERVATORY PAGE
// ======================================================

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

        const zonesPromise =
          typeof contentService.getFloodHotspots === 'function'
            ? contentService.getFloodHotspots()
            : supabase
                .from('flood_hotspots')
                .select('*')
                .eq('status', 'published')
                .then(({ data, error: err }) => {
                  if (err) throw err
                  return data || []
                })

        const [themesRes, datasetsRes, zonesRes] = await Promise.allSettled([
          themesPromise,
          datasetsPromise,
          zonesPromise,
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
          zonesRes.status === 'fulfilled' &&
          Array.isArray(zonesRes.value) &&
          zonesRes.value.length > 0
        ) {
          setFloodZones(normalizeZones(zonesRes.value))
          setIsLiveZones(true)
        }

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
      <main className="bg-white text-[#073858]">
        <ReadingProgressRule />

        {/* 01. Observatory Hero */}
        <section className="relative overflow-hidden bg-[#05243A] text-white">
          {!heroFailed && (
            <img
              src="/images/hero/slide-4-observatory.jpg"
              alt="SSHRC Humanitarian Research Observatory evidence workspace"
              onError={() => setHeroFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#041D30]/95 via-[#073858]/80 to-[#041D30]/70"
          />

          <div className="relative z-10 mx-auto flex min-h-[410px] max-w-[1280px] flex-col justify-between px-5 py-10 sm:px-8 lg:min-h-[460px] lg:px-10 lg:py-12">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] !text-white/75"
            >
              <Link to="/" className="transition hover:text-white">
                Home
              </Link>
              <span>/</span>
              <span className="!text-[#F8D37D]">Observatory</span>
            </nav>

            <div className="max-w-3xl py-4">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] !text-[#6EE7B7]">
                Digital Evidence Platform · 2027–2031
              </p>
              <h1 className="mt-3 font-editorial text-4xl font-bold leading-[1.08] tracking-tight !text-white sm:text-5xl lg:text-[54px]">
                Humanitarian Research{' '}
                <span className="!text-[#F8D37D]">Observatory</span>
              </h1>
              <BrushUnderline color="#E5A323" className="mt-2.5 h-2.5 w-40" />
              <p className="mt-4 max-w-2xl text-base leading-7 !text-slate-100 sm:text-lg">
                Linking thematic research agendas, verified datasets, policy
                briefs, and spatial risk coordinates as SSHRC’s evidence
                infrastructure rolls out.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#explorer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#136E3F]"
                >
                  Open explorer <span aria-hidden="true">↓</span>
                </a>
                <Link
                  to="/research"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-[#041D30]/70 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#041D30]"
                >
                  Research mandate
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-3.5 font-mono text-[11px] !text-white/80">
              <span>
                Dashboard feeds: research_programmes · observatory_datasets ·
                flood_hotspots
              </span>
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
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
                    Thematic Framework
                  </p>
                  <h2 className="mt-1 font-editorial text-3xl font-bold text-[#073858] sm:text-4xl">
                    Evidence architecture by theme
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
                      className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                        active
                          ? 'bg-[#073858] text-white'
                          : 'border border-slate-200 bg-[#F4F7F9] text-slate-600 hover:border-[#07558B]/40'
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
            <div className="rounded-2xl border border-slate-200 bg-[#F4F7F9] px-6 py-8 text-center">
              <p className="font-editorial text-lg italic text-[#073858]">
                Observatory metadata is currently syncing with the database.
              </p>
              <Link
                to="/research"
                className="mt-3 inline-flex text-sm font-bold text-[#07558B] hover:text-[#16804A]"
              >
                View research agenda →
              </Link>
            </div>
          ) : visibleThemes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F7FAFC] px-6 py-12 text-center">
              <h3 className="font-editorial text-2xl font-bold text-[#073858]">
                No themes published yet.
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                Publish rows to{' '}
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
                <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F4F7F9] px-6 py-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#07558B]">
                      Active Theme Brief
                    </p>
                    <h3 className="mt-0.5 font-editorial text-xl font-bold text-[#073858]">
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
                    className="shrink-0 rounded-xl bg-[#073858] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#07558B]"
                  >
                    Browse publications →
                  </Link>
                </div>
              )}
            </>
          )}
        </section>

        {/* 03. Dynamic Datasets & Evidence Library */}
        <section className="border-y border-slate-200 bg-[#F4F7F9]">
          <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
                  Datasets &amp; Records
                </p>
                <h2 className="mt-1 font-editorial text-3xl font-bold text-[#073858]">
                  Published evidence library
                </h2>
              </div>
              <Link
                to="/publications"
                className="text-sm font-bold text-[#07558B] hover:text-[#16804A]"
              >
                Full repository →
              </Link>
            </div>

            {loading ? (
              <GridSkeleton count={3} />
            ) : visibleDatasets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#07558B]">
                  Library Standby
                </p>
                <h3 className="mt-2 font-editorial text-xl font-bold text-[#073858]">
                  No published datasets or indicators connected yet.
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-xs leading-6 text-slate-600">
                  Verified datasets, metadata, and briefs published to{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5">
                    observatory_datasets
                  </code>{' '}
                  will appear here automatically with zero fabricated metrics.
                </p>
              </div>
            ) : (
              <StaggerContainer className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {visibleDatasets.map((entry) => (
                  <StaggerItem key={entry.id || entry.slug || entry.title}>
                    <DatasetCard entry={entry} />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}
          </div>
        </section>

        {/* 04. Flood & Coordinate Spotlight */}
        <FloodSpatialSection zones={floodZones} isLive={isLiveZones} />
      </main>
    </MotionConfig>
  )
}

export default Observatory