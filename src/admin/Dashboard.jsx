import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { MEDIA_BUCKETS } from '../services/mediaStorage'
import { supabase } from '../services/supabase'

const LOGO_CANDIDATES = [
  '/logo/sshrc-logo.png',
  '/logo/sshrc-logo.jpg',
  '/favicon.svg',
]

const CONTENT_MODULES = [
  {
    key: 'news_articles',
    label: 'News & Insights',
    to: '/admin/news',
    accent: '#16804A',
    badgeBg: 'bg-[#16804A]/10 text-[#16804A]',
    description: 'Dispatches, announcements, and field notes.',
    hasStatus: true,
  },
  {
    key: 'publications',
    label: 'Publications',
    to: '/admin/publications',
    accent: '#07558B',
    badgeBg: 'bg-[#07558B]/10 text-[#07558B]',
    description: 'Reports, policy briefs, working papers, and links.',
    hasStatus: true,
  },
  {
    key: 'research_items',
    label: 'Research Items',
    to: '/admin/research',
    accent: '#073858',
    badgeBg: 'bg-[#073858]/10 text-[#073858]',
    description: 'Programmes, themes, and featured evidence entries.',
    hasStatus: true,
  },
  {
    key: 'observatory_datasets',
    label: 'Interventions & Data',
    to: '/admin/interventions',
    accent: '#E5A323',
    badgeBg: 'bg-[#E5A323]/15 text-[#925E00]',
    description: 'Observatory datasets, toolkits, and coverage records.',
    hasStatus: false,
  },
  {
    key: 'flood_hotspots',
    label: 'Flood Hotspots',
    to: '/admin/flood-hotspots',
    accent: '#0EA5E9',
    badgeBg: 'bg-sky-500/10 text-sky-700',
    description: 'Interactive map markers, severity levels, and notes.',
    hasStatus: false,
  },
]

function BrandLogo({ className = 'h-11 w-11' }) {
  const [candidateIdx, setCandidateIdx] = useState(0)
  const exhausted = candidateIdx >= LOGO_CANDIDATES.length

  if (exhausted) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center rounded-xl bg-[#073858] font-editorial text-lg font-bold text-[#F8D37D] ${className}`}
      >
        S
      </div>
    )
  }

  return (
    <img
      src={LOGO_CANDIDATES[candidateIdx]}
      alt="SSHRC emblem"
      onError={() => setCandidateIdx((i) => i + 1)}
      className={`rounded-xl object-contain ${className}`}
    />
  )
}

function formatDate(value) {
  if (!value) return 'Draft / undated'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Draft / undated'
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function Dashboard() {
  const [counts, setCounts] = useState({})
  const [publishedCounts, setPublishedCounts] = useState({})
  const [recentNews, setRecentNews] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [lastSyncedAt, setLastSyncedAt] = useState(null)

  const loadSummary = useCallback(async ({ isManualRefresh = false } = {}) => {
    if (isManualRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }
    setError('')

    try {
      const results = await Promise.all(
        CONTENT_MODULES.map(async (mod) => {
          const totalReq = supabase
            .from(mod.key)
            .select('*', { count: 'exact', head: true })

          const pubReq = mod.hasStatus
            ? supabase
                .from(mod.key)
                .select('*', { count: 'exact', head: true })
                .eq('status', 'published')
            : Promise.resolve({ count: null, error: null })

          const [totalRes, pubRes] = await Promise.all([totalReq, pubReq])

          return {
            key: mod.key,
            total: totalRes.error ? null : (totalRes.count ?? 0),
            published: pubRes.error ? null : pubRes.count,
            err: totalRes.error?.message,
          }
        })
      )

      const { data: newsRows, error: newsError } = await supabase
        .from('news_articles')
        .select('id, title, slug, category, status, published_at, created_at')
        .order('created_at', { ascending: false })
        .limit(12)

      setCounts(Object.fromEntries(results.map((r) => [r.key, r.total])))
      setPublishedCounts(
        Object.fromEntries(results.map((r) => [r.key, r.published]))
      )

      const failedTables = results.filter((r) => r.err).map((r) => r.key)
      if (failedTables.length > 0) {
        setError(
          `Some tables could not be queried: ${failedTables.join(', ')}.`
        )
      }

      if (!newsError && Array.isArray(newsRows)) {
        setRecentNews(newsRows)
      }

      setLastSyncedAt(new Date())
    } catch (err) {
      setError(err?.message || 'Could not load dashboard metrics.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    loadSummary().catch(() => {
      if (active) setLoading(false)
    })
    return () => {
      active = false
    }
  }, [loadSummary])

  const kpis = useMemo(() => {
    const totalRecords = CONTENT_MODULES.reduce(
      (sum, mod) => sum + (typeof counts[mod.key] === 'number' ? counts[mod.key] : 0),
      0
    )
    const totalPublished = CONTENT_MODULES.reduce(
      (sum, mod) =>
        sum + (typeof publishedCounts[mod.key] === 'number' ? publishedCounts[mod.key] : 0),
      0
    )
    const activeBuckets = new Set(
      CONTENT_MODULES.map((mod) => MEDIA_BUCKETS[mod.key]).filter(Boolean)
    ).size

    return { totalRecords, totalPublished, activeBuckets }
  }, [counts, publishedCounts])

  const filteredNews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return recentNews
      .filter((row) => {
        const st = (row.status || 'draft').toLowerCase()
        if (statusFilter === 'published') return st === 'published'
        if (statusFilter === 'draft') return st !== 'published'
        return true
      })
      .filter((row) => {
        if (!q) return true
        return (
          (row.title || '').toLowerCase().includes(q) ||
          (row.category || '').toLowerCase().includes(q)
        )
      })
      .slice(0, 6)
  }, [recentNews, statusFilter, searchQuery])

  return (
    <div className="space-y-8">
      {/* Editorial Header with Brand Emblem */}
      <header className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-[#05243A] via-[#073858] to-[#07558B] p-6 text-white shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#E5A323]/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="shrink-0 rounded-2xl border border-white/15 bg-white p-1.5 shadow-sm">
              <BrandLogo className="h-12 w-12 sm:h-14 sm:w-14" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#6EE7B7]">
                  SSHRC Content Desk
                </span>
                {lastSyncedAt && (
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-white/80">
                    Synced{' '}
                    {lastSyncedAt.toLocaleTimeString('en-GB', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                )}
              </div>
              <h1 className="mt-1 font-editorial text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Editorial Dashboard
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-200">
                Publish, audit, and monitor records across Supabase tables and
                storage buckets for the Humanitarian Research Observatory.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadSummary({ isManualRefresh: true })}
              disabled={refreshing || loading}
              className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 disabled:opacity-50"
            >
              {refreshing ? 'Refreshing…' : '↻ Refresh'}
            </button>
            <Link
              to="/admin/news"
              className="rounded-xl bg-[#16804A] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#136E3F]"
            >
              + New dispatch
            </Link>
            <Link
              to="/admin/publications"
              className="rounded-xl bg-[#E5A323] px-4 py-2.5 text-sm font-bold text-[#05243A] shadow-xs transition hover:bg-[#F8D37D]"
            >
              + Publication
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="relative z-10 mt-6 grid gap-3 border-t border-white/15 pt-5 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-xs">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-200">
              Total Records
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-white">
              {loading ? '—' : kpis.totalRecords}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-xs">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-200">
              Published Items
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#6EE7B7]">
              {loading ? '—' : kpis.totalPublished}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-xs">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-200">
              Storage Buckets
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#F8D37D]">
              {kpis.activeBuckets}
            </p>
          </div>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => loadSummary({ isManualRefresh: true })}
            className="font-mono text-xs font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Module Cards */}
      <section
        aria-label="Content counts"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {CONTENT_MODULES.map((mod) => {
          const total = counts[mod.key]
          const pub = publishedCounts[mod.key]
          const bucket = MEDIA_BUCKETS[mod.key]

          return (
            <Link
              key={mod.key}
              to={mod.to}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#07558B]/40 hover:shadow-md"
              style={{ borderLeftWidth: 4, borderLeftColor: mod.accent }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${mod.badgeBg}`}
                  >
                    {mod.key}
                  </span>
                  <span className="font-mono text-2xl font-bold text-[#073858]">
                    {loading ? '—' : total === null ? 'N/A' : total}
                  </span>
                </div>

                <h2 className="mt-3 font-editorial text-xl font-bold text-[#073858] transition-colors group-hover:text-[#07558B]">
                  {mod.label}
                </h2>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  {mod.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 font-mono text-[10px] text-slate-500">
                <span className="truncate">bucket: {bucket || 'default'}</span>
                <span className="font-bold text-[#07558B] transition-transform group-hover:translate-x-0.5">
                  {mod.hasStatus && !loading && pub !== null
                    ? `${pub} live →`
                    : 'Manage →'}
                </span>
              </div>
            </Link>
          )
        })}
      </section>

      {/* Recent News Activity */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#07558B]">
              Activity
            </p>
            <h2 className="mt-0.5 font-editorial text-2xl font-bold text-[#073858]">
              Recent News Records
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by title or category…"
              aria-label="Filter recent news records"
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#073858] placeholder:text-slate-400 focus:border-[#07558B] focus:bg-white focus:outline-none"
            />

            <div
              role="tablist"
              aria-label="Filter news status"
              className="flex rounded-xl border border-slate-200 bg-[#F4F7F9] p-0.5"
            >
              {[
                { id: 'all', label: 'All' },
                { id: 'published', label: 'Published' },
                { id: 'draft', label: 'Drafts' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition ${
                    statusFilter === tab.id
                      ? 'bg-[#073858] text-white'
                      : 'text-slate-600 hover:text-[#073858]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <Link
              to="/admin/news"
              className="ml-1 text-xs font-bold uppercase tracking-wider text-[#07558B] hover:text-[#16804A]"
            >
              Manage all →
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="mt-4 space-y-3">
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="h-14 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] px-5 py-8 text-center">
            <p className="text-sm font-medium text-slate-600">
              No news records match the current filter.
            </p>
            <Link
              to="/admin/news"
              className="mt-2 inline-block text-xs font-bold text-[#07558B] underline"
            >
              Create or review dispatches in News &amp; Insights
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {filteredNews.map((row) => {
              const isPublished = row.status === 'published'
              return (
                <li
                  key={row.id}
                  className="flex flex-col gap-2 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-2 sm:rounded-xl"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#073858]">
                      {row.title}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {row.category || 'Dispatch'} ·{' '}
                      {formatDate(row.published_at || row.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`w-fit rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        isPublished
                          ? 'bg-[#16804A]/15 text-[#16804A]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {row.status || 'draft'}
                    </span>
                    <Link
                      to="/admin/news"
                      className="font-mono text-[11px] font-semibold text-[#07558B] hover:text-[#16804A]"
                    >
                      Edit →
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

export default Dashboard