import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../services/supabase'

const CATEGORIES = [
  'All',
  'Flagship Report',
  'Policy Brief',
  'Working Paper',
  'Research Digest',
  'Dataset & Toolkit',
]

function normalizePublication(row) {
  const rawCategory =
    row.category ?? row.pub_type ?? row.type ?? 'Policy Brief'

  return {
    id: row.id,
    title: row.title || 'Untitled Publication',
    slug: row.slug || '',
    category: String(rawCategory).trim(),
    summary: row.summary || row.abstract || '',
    fileUrl: row.file_url || row.pdf_url || '',
    externalUrl: row.external_url || row.doi_url || '',
    coverImageUrl: row.cover_image_url || row.cover_url || '',
    isFeatured: Boolean(row.is_featured),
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

export default function Publications() {
  const [items, setItems] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setErrorMsg('')

      // Prefer published rows ordered by published_at; fall back to created_at if needed
      let res = await supabase
        .from('publications')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false, nullsFirst: false })

      if (res.error) {
        res = await supabase
          .from('publications')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false })
      }

      if (!active) return

      if (res.error) {
        setErrorMsg(res.error.message)
        setItems([])
      } else {
        setItems((res.data ?? []).map(normalizePublication))
      }
      setLoading(false)
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase()
      if (!matchesCat) return false
      if (!q) return true
      return [item.title, item.category, item.summary, item.slug]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [items, selectedCategory, query])

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                  active
                    ? 'bg-[#073858] text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search title, author, or code..."
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-[#073858] outline-none focus:border-[#07558B] md:w-72"
        />
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[0, 1, 2].map((n) => (
            <div
              key={n}
              className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : errorMsg ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-[#073858]">
              Unable to load the publications catalogue right now. Please try again shortly.
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500">{errorMsg}</p>
          </div>
          <a
            href="/contact"
            className="text-sm font-semibold text-[#07558B] hover:underline"
          >
            Request a publication →
          </a>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
          No published publications match your filter.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((pub) => {
            const href = pub.fileUrl || pub.externalUrl
            return (
              <article
                key={pub.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <div>
                  {pub.coverImageUrl && (
                    <img
                      src={pub.coverImageUrl}
                      alt={pub.title}
                      className="mb-4 h-44 w-full rounded-xl border border-slate-100 object-cover"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#07558B]">
                    <span>{pub.category}</span>
                    {pub.publishedAt && (
                      <span className="text-slate-400">
                        · {formatDate(pub.publishedAt)}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-editorial text-xl font-bold text-[#073858]">
                    {pub.title}
                  </h2>
                  {pub.summary && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {pub.summary}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-bold text-[#07558B] hover:underline"
                    >
                      {pub.fileUrl ? 'Open PDF ↗' : 'View source ↗'}
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">No file attached</span>
                  )}
                  {pub.isFeatured && (
                    <span className="rounded-full bg-[#E5A323]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#8A5A00]">
                      Featured
                    </span>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}