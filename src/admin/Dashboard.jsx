import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { MEDIA_BUCKETS } from '../services/mediaStorage'
import { supabase } from '../services/supabase'

const CONTENT_MODULES = [
  {
    key: 'news_articles',
    label: 'News & Insights',
    to: '/admin/news',
    accent: '#16804A',
    description: 'Dispatches, announcements, and field notes.',
    hasStatus: true,
  },
  {
    key: 'publications',
    label: 'Publications',
    to: '/admin/publications',
    accent: '#07558B',
    description: 'Reports, policy briefs, working papers, and links.',
    hasStatus: true,
  },
  {
    key: 'research_items',
    label: 'Research Items',
    to: '/admin/research',
    accent: '#073858',
    description: 'Programmes, themes, and featured evidence entries.',
    hasStatus: true,
  },
  {
    key: 'observatory_datasets',
    label: 'Interventions & Data',
    to: '/admin/interventions',
    accent: '#E5A323',
    description: 'Observatory datasets, toolkits, and coverage records.',
    hasStatus: false,
  },
  {
    key: 'flood_hotspots',
    label: 'Flood Hotspots',
    to: '/admin/flood-hotspots',
    accent: '#07558B',
    description: 'Interactive map markers, severity levels, and notes.',
    hasStatus: false,
  },
]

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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadSummary() {
      setLoading(true)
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
          .limit(5)

        if (!active) return

        setCounts(Object.fromEntries(results.map((r) => [r.key, r.total])))
        setPublishedCounts(
          Object.fromEntries(results.map((r) => [r.key, r.published]))
        )

        const failedTables = results.filter((r) => r.err).map((r) => r.key)
        if (failedTables.length > 0) {
          setError(`Some tables could not be queried: ${failedTables.join(', ')}.`)
        }

        if (!newsError && Array.isArray(newsRows)) {
          setRecentNews(newsRows)
        }
      } catch (err) {
        if (active) {
          setError(err?.message || 'Could not load dashboard metrics.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadSummary()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#16804A]">
            Editorial Overview
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-bold text-[#073858] sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Publish and review records across SSHRC&apos;s Supabase tables and media buckets.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/news"
            className="rounded-xl bg-[#073858] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#07558B]"
          >
            + New dispatch
          </Link>
          <Link
            to="/admin/publications"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-[#073858] transition hover:bg-slate-50"
          >
            + Publication
          </Link>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {error}
        </div>
      )}

      <section aria-label="Content counts" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CONTENT_MODULES.map((mod) => {
          const total = counts[mod.key]
          const pub = publishedCounts[mod.key]
          const bucket = MEDIA_BUCKETS[mod.key]

          return (
            <Link
              key={mod.key}
              to={mod.to}
              className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#07558B]/40 hover:shadow-sm"
              style={{ borderLeftWidth: 4, borderLeftColor: mod.accent }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                  {mod.key}
                </span>
                <span className="font-mono text-2xl font-bold text-[#073858]">
                  {loading ? '—' : total === null ? 'N/A' : total}
                </span>
              </div>
              <h2 className="mt-2 font-editorial text-xl font-bold text-[#073858] group-hover:text-[#07558B]">
                {mod.label}
              </h2>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {mod.description}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 font-mono text-[10px] text-slate-500">
                <span>bucket: {bucket}</span>
                {mod.hasStatus && !loading && pub !== null && (
                  <span className="text-[#16804A]">{pub} published</span>
                )}
              </div>
            </Link>
          )
        })}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#07558B]">
              Activity
            </p>
            <h2 className="mt-0.5 font-editorial text-2xl font-bold text-[#073858]">
              Recent News Records
            </h2>
          </div>
          <Link
            to="/admin/news"
            className="text-xs font-bold uppercase tracking-wider text-[#07558B] hover:text-[#16804A]"
          >
            Manage all →
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 space-y-3">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : recentNews.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No news records yet. Create your first dispatch in{' '}
            <Link to="/admin/news" className="font-semibold text-[#07558B] underline">
              News &amp; Insights
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {recentNews.map((row) => (
              <li
                key={row.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-[#073858]">{row.title}</p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {row.category || 'Dispatch'} · {formatDate(row.published_at || row.created_at)}
                  </p>
                </div>
                <span
                  className={`w-fit rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    row.status === 'published'
                      ? 'bg-[#16804A]/15 text-[#16804A]'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {row.status || 'draft'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default Dashboard