import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../services/supabase'

function normalizeResearchItem(row) {
  const programme =
    row.programme ??
    row.track ??
    row.pillar ??
    row.lens ??
    row.category ??
    row.theme ??
    'Governance & Peace'

  return {
    id: row.id,
    title: row.title || 'Untitled Research Programme',
    slug: row.slug || '',
    programme: String(programme).trim(),
    summary: row.summary || '',
    methodology: row.methodology ?? row.methodology_notes ?? '',
    coverImageUrl: row.cover_image_url || row.cover_url || '',
    isFeatured: Boolean(row.is_featured),
    publishedAt: row.published_at || row.created_at || null,
  }
}

function normalizePublication(row) {
  const category = row.category ?? row.pub_type ?? row.type ?? 'Policy Brief'
  return {
    id: row.id,
    title: row.title || 'Untitled Publication',
    slug: row.slug || '',
    category: String(category).trim(),
    summary: row.summary || row.abstract || '',
    fileUrl: row.file_url || row.pdf_url || '',
    externalUrl: row.external_url || row.doi_url || '',
    publishedAt: row.published_at || row.created_at || null,
  }
}

function formatDate(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

async function fetchPublishedRows(table) {
  let res = await supabase
    .from(table)
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false })

  if (res.error) {
    res = await supabase
      .from(table)
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
  }

  return res
}

export default function Research() {
  const [researchItems, setResearchItems] = useState([])
  const [publications, setPublications] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setErrorMsg('')

      const [researchRes, pubsRes] = await Promise.all([
        fetchPublishedRows('research_items'),
        fetchPublishedRows('publications'),
      ])

      if (!active) return

      if (researchRes.error) {
        setErrorMsg(researchRes.error.message)
        setResearchItems([])
      } else {
        setResearchItems((researchRes.data ?? []).map(normalizeResearchItem))
      }

      if (!pubsRes.error) {
        setPublications((pubsRes.data ?? []).map(normalizePublication))
      } else {
        setPublications([])
      }

      setLoading(false)
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const filteredItems = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return researchItems
    return researchItems.filter((item) =>
      [item.title, item.programme, item.summary, item.methodology, item.slug]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
  }, [researchItems, filter])

  return (
    <main className="mx-auto max-w-6xl space-y-14 px-4 py-10">
      <section>
        <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="font-editorial text-3xl font-bold text-[#073858]">
            Active &amp; planned research programmes
          </h1>
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter programmes or topics..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-[#073858] outline-none focus:border-[#07558B] sm:w-72"
          />
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[0, 1].map((n) => (
              <div
                key={n}
                className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        ) : errorMsg ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-8 text-center">
            <p className="font-editorial text-lg font-semibold text-[#073858]">
              Research programmes are syncing with the database.
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500">{errorMsg}</p>
            <Link
              to="/contact"
              className="mt-3 inline-block text-sm font-semibold text-[#07558B] hover:underline"
            >
              Contact SSHRC research desk →
            </Link>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-8 text-center">
            <p className="font-editorial text-lg font-semibold text-[#073858]">
              No published research programmes match your filter.
            </p>
            <Link
              to="/contact"
              className="mt-3 inline-block text-sm font-semibold text-[#07558B] hover:underline"
            >
              Contact SSHRC research desk →
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                id={item.slug || undefined}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <div>
                  {item.coverImageUrl && (
                    <img
                      src={item.coverImageUrl}
                      alt={item.title}
                      className="mb-4 h-44 w-full rounded-xl border border-slate-100 object-cover"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#07558B]">
                    <span>{item.programme}</span>
                    {item.publishedAt && (
                      <span className="text-slate-400">
                        · {formatDate(item.publishedAt)}
                      </span>
                    )}
                    {item.isFeatured && (
                      <span className="rounded-full bg-[#E5A323]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#8A5A00]">
                        Featured
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-editorial text-xl font-bold text-[#073858]">
                    {item.title}
                  </h2>
                  {item.summary && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.summary}
                    </p>
                  )}
                  {item.methodology && (
                    <details className="mt-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                      <summary className="cursor-pointer font-semibold text-[#073858]">
                        Methodology &amp; ethics notes
                      </summary>
                      <p className="mt-2 leading-relaxed">{item.methodology}</p>
                    </details>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-4 flex items-baseline justify-between">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#07558B]">
                Published outputs
              </p>
              <h2 className="mt-1 font-editorial text-2xl font-bold text-[#073858]">
                Recent briefs, studies &amp; digests
              </h2>
            </div>
            <Link
              to="/publications"
              className="text-sm font-semibold text-[#07558B] hover:underline"
            >
              Full repository →
            </Link>
          </div>

          {publications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-sm text-slate-600">
              Published reports and policy briefs from{' '}
              <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-xs">
                publications
              </code>{' '}
              will surface here automatically.
            </div>
          ) : (
            <div className="space-y-4">
              {publications.slice(0, 4).map((pub) => {
                const href = pub.fileUrl || pub.externalUrl
                return (
                  <article
                    key={pub.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#07558B]">
                      <span>{pub.category}</span>
                      {pub.publishedAt && (
                        <span className="text-slate-400">
                          · {formatDate(pub.publishedAt)}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-editorial text-lg font-bold text-[#073858]">
                      {pub.title}
                    </h3>
                    {pub.summary && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                        {pub.summary}
                      </p>
                    )}
                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block text-xs font-bold text-[#07558B] hover:underline"
                      >
                        {pub.fileUrl ? 'Open PDF ↗' : 'View source ↗'}
                      </a>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </div>

        <aside className="rounded-2xl bg-[#073858] p-7 text-white">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5A323]">
            Evidence platform
          </p>
          <h2 className="mt-2 font-editorial text-2xl font-bold leading-snug">
            Humanitarian Research Observatory
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-200">
            Progressive digital evidence infrastructure linking SSHRC datasets,
            synthesis reports, and knowledge-gap tracking.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/observatory"
              className="rounded-xl bg-[#E5A323] px-4 py-2.5 text-sm font-bold text-[#073858] hover:opacity-95"
            >
              Open Observatory →
            </Link>
            <Link
              to="/fellowships"
              className="rounded-xl border border-white/30 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Fellowships
            </Link>
          </div>
        </aside>
      </section>
    </main>
  )
}