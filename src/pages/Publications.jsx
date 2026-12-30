
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, MotionConfig } from 'motion/react'
import { supabase } from '../services/supabase'

const CATEGORIES = [
  'All',
  'Flagship Report',
  'Policy Brief',
  'Working Paper',
  'Research Digest',
  'Dataset & Toolkit',
]

const PAGE_SIZE = 12

function normalizePublication(row) {
  const rawCategory =
    row.category ?? row.pub_type ?? row.type ?? 'Policy Brief'

  return {
    id: row.id,
    title: row.title || 'Untitled Publication',
    slug: row.slug || '',
    category: String(rawCategory).trim(),
    summary: row.summary || row.abstract || '',
    author: row.author || row.authors || row.author_name || '',
    fileUrl: row.file_url || row.pdf_url || '',
    externalUrl: row.external_url || row.doi_url || '',
    coverImageUrl: row.cover_image_url || row.cover_url || '',
    isFeatured: Boolean(row.is_featured),
    publishedAt: row.published_at || row.created_at || null,
  }
}

function formatDate(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function getPublicationLink(publication) {
  return publication.fileUrl || publication.externalUrl || ''
}

function getPublicationLinkLabel(publication) {
  if (publication.fileUrl) return 'Read publication'
  if (publication.externalUrl) return 'View source'
  return 'Coming soon'
}

function PublicationCategory({ children }) {
  return (
    <span className="inline-flex items-center border-l-2 border-[#E5A323] pl-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#07558B]">
      {children}
    </span>
  )
}

function PublicationCard({ publication, index = 0 }) {
  const href = getPublicationLink(publication)

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.2) }}
      className="group flex h-full flex-col overflow-hidden border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg"
    >
      {publication.coverImageUrl ? (
        <div className="relative aspect-[16/9] overflow-hidden bg-[#EAF0F3]">
          <img
            src={publication.coverImageUrl}
            alt={`Cover of ${publication.title}`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
          />

          {publication.isFeatured && (
            <span className="absolute left-4 top-4 bg-[#E5A323] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#092C42]">
              Featured
            </span>
          )}
        </div>
      ) : (
        <div className="relative flex aspect-[16/9] items-end overflow-hidden bg-[#092C42] p-6">
          <div className="absolute -right-8 -top-12 h-48 w-48 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-6 h-36 w-36 rounded-full border border-white/10" />
          <div className="absolute bottom-0 left-0 h-1 w-20 bg-[#E5A323]" />

          <div className="relative z-10 max-w-[85%]">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
              SSHRC Publications
            </p>
            <p className="mt-2 line-clamp-2 font-editorial text-lg font-semibold leading-snug text-white">
              {publication.title}
            </p>
          </div>

          {publication.isFeatured && (
            <span className="absolute right-4 top-4 bg-[#E5A323] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#092C42]">
              Featured
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <PublicationCategory>{publication.category}</PublicationCategory>

          {publication.publishedAt && (
            <span className="text-xs text-slate-400">
              {formatDate(publication.publishedAt)}
            </span>
          )}
        </div>

        <h3 className="mt-4 font-editorial text-xl font-bold leading-snug text-[#092C42] transition group-hover:text-[#07558B]">
          {publication.title}
        </h3>

        {publication.author && (
          <p className="mt-2 text-xs font-medium text-slate-500">
            By {publication.author}
          </p>
        )}

        {publication.summary && (
          <p className="mt-3 line-clamp-4 flex-1 text-sm leading-7 text-slate-600">
            {publication.summary}
          </p>
        )}

        {!publication.summary && <div className="flex-1" />}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#07558B] transition hover:text-[#092C42]"
            >
              {getPublicationLinkLabel(publication)}
              <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="text-xs font-medium text-slate-400">
              Publication details unavailable
            </span>
          )}

          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            SSHRC
          </span>
        </div>
      </div>
    </motion.article>
  )
}

function FeaturedPublication({ publication }) {
  const href = getPublicationLink(publication)

  return (
    <section className="grid overflow-hidden border border-slate-200 bg-white lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative min-h-[280px] overflow-hidden bg-[#092C42] lg:min-h-[430px]">
        {publication.coverImageUrl ? (
          <img
            src={publication.coverImageUrl}
            alt={`Cover of ${publication.title}`}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <>
            <div className="absolute -right-12 -top-12 h-80 w-80 rounded-full border border-white/10" />
            <div className="absolute -right-4 top-4 h-56 w-56 rounded-full border border-white/10" />
            <div className="absolute bottom-0 left-0 h-1.5 w-28 bg-[#E5A323]" />

            <div className="absolute inset-0 flex items-center justify-center p-10">
              <div className="max-w-sm text-center">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/50">
                  South Sudan Humanitarian Research Centre
                </p>
                <p className="mt-5 font-editorial text-3xl font-bold leading-tight text-white">
                  Research. Evidence. Action.
                </p>
              </div>
            </div>
          </>
        )}

        {publication.coverImageUrl && (
          <div className="absolute inset-0 bg-gradient-to-t from-[#092C42]/65 via-transparent to-transparent" />
        )}

        <span className="absolute left-6 top-6 bg-[#E5A323] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#092C42]">
          Featured publication
        </span>
      </div>

      <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
        <div className="flex flex-wrap items-center gap-3">
          <PublicationCategory>{publication.category}</PublicationCategory>
          {publication.publishedAt && (
            <span className="text-xs text-slate-400">
              {formatDate(publication.publishedAt)}
            </span>
          )}
        </div>

        <h2 className="mt-5 font-editorial text-3xl font-bold leading-tight text-[#092C42] sm:text-4xl">
          {publication.title}
        </h2>

        {publication.author && (
          <p className="mt-4 text-sm font-medium text-slate-500">
            By {publication.author}
          </p>
        )}

        {publication.summary && (
          <p className="mt-5 text-sm leading-8 text-slate-600">
            {publication.summary}
          </p>
        )}

        <div className="mt-8">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-[#07558B] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.13em] text-white transition hover:bg-[#092C42]"
            >
              {getPublicationLinkLabel(publication)}
              <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="text-sm text-slate-400">
              Publication details will be made available here.
            </span>
          )}
        </div>
      </div>
    </section>
  )
}

export default function Publications() {
  const [items, setItems] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  async function loadPublications() {
    setLoading(true)
    setErrorMsg('')

    let result = await supabase
      .from('publications')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false, nullsFirst: false })

    if (result.error) {
      result = await supabase
        .from('publications')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
    }

    if (result.error) {
      setErrorMsg(result.error.message)
      setItems([])
    } else {
      setItems((result.data ?? []).map(normalizePublication))
    }

    setLoading(false)
  }

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setErrorMsg('')

      let result = await supabase
        .from('publications')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false, nullsFirst: false })

      if (result.error) {
        result = await supabase
          .from('publications')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false })
      }

      if (!active) return

      if (result.error) {
        setErrorMsg(result.error.message)
        setItems([])
      } else {
        setItems((result.data ?? []).map(normalizePublication))
      }

      setLoading(false)
    }

    load()

    return () => {
      active = false
    }
  }, [])

  const featuredPublication = useMemo(
    () => items.find((item) => item.isFeatured),
    [items],
  )

  const filtered = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase()

      if (!matchesCategory) return false
      if (!searchTerm) return true

      return [
        item.title,
        item.category,
        item.summary,
        item.slug,
        item.author,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(searchTerm)
    })
  }, [items, selectedCategory, query])

  const catalogueItems = filtered.filter(
    (item) => item.id !== featuredPublication?.id,
  )

  const visibleItems = catalogueItems.slice(0, visibleCount)

  const categoryCounts = useMemo(() => {
    const counts = { All: items.length }

    CATEGORIES.slice(1).forEach((category) => {
      counts[category] = items.filter(
        (item) => item.category.toLowerCase() === category.toLowerCase(),
      ).length
    })

    return counts
  }, [items])

  function handleCategoryChange(category) {
    setSelectedCategory(category)
    setVisibleCount(PAGE_SIZE)
  }

  function handleSearchChange(value) {
    setQuery(value)
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-[#F4F7F9]">
        {/* Editorial progress line */}
        <div className="h-1 w-full bg-slate-200">
          <div className="h-full w-1/3 bg-[#E5A323]" />
        </div>

        {/* Page hero */}
        <section className="relative overflow-hidden bg-[#092C42]">
          <div className="absolute -right-20 -top-24 h-96 w-96 rounded-full border border-white/[0.07]" />
          <div className="absolute -right-5 top-10 h-64 w-64 rounded-full border border-white/[0.07]" />
          <div className="absolute bottom-0 left-0 h-1.5 w-28 bg-[#E5A323]" />

          <div className="relative mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl"
            >
              <div className="mb-6 flex items-center gap-3">
                <span className="h-px w-10 bg-[#E5A323]" />
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E5A323]">
                  Knowledge and resources
                </p>
              </div>

              <h1 className="font-editorial text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-6xl">
                Publications &amp;
                <span className="block text-[#E5A323]">Resources</span>
              </h1>

              <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
                Explore research publications, policy insights, working papers
                and evidence resources that contribute to informed humanitarian
                action and sustainable development in South Sudan.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
                <span>Research and analysis</span>
                <span className="h-1 w-1 rounded-full bg-[#E5A323]" />
                <span>Policy and practice</span>
                <span className="h-1 w-1 rounded-full bg-[#E5A323]" />
                <span>Evidence resources</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Introduction */}
        <section className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
                The SSHRC knowledge library
              </p>
              <h2 className="mt-3 font-editorial text-3xl font-bold leading-tight text-[#092C42] sm:text-4xl">
                Evidence made accessible.
              </h2>
            </div>

            <p className="max-w-2xl text-sm leading-8 text-slate-600 lg:justify-self-end">
              The publications catalogue brings together research outputs and
              practical resources for researchers, policymakers, humanitarian
              practitioners, development partners and communities. Browse the
              available materials or use the search and category filters to
              find relevant publications.
            </p>
          </div>
        </section>

        {/* Main catalogue */}
        <section className="mx-auto max-w-[1320px] px-5 pb-20 sm:px-8 lg:px-12">
          {loading ? (
            <div className="space-y-8" aria-label="Loading publications">
              <div className="h-72 animate-pulse bg-slate-200 sm:h-96" />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2, 3, 4, 5].map((number) => (
                  <div
                    key={number}
                    className="h-80 animate-pulse border border-slate-200 bg-white"
                  />
                ))}
              </div>
            </div>
          ) : errorMsg ? (
            <div className="border border-slate-200 bg-white px-6 py-10 text-center sm:px-10">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl text-red-700">
                !
              </div>

              <h2 className="mt-5 font-editorial text-2xl font-bold text-[#092C42]">
                We couldn't load the publications.
              </h2>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
                The publications catalogue is temporarily unavailable. Please
                try again. If the issue continues, contact the SSHRC team.
              </p>

              <p className="mt-4 break-words font-mono text-xs text-slate-400">
                {errorMsg}
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={loadPublications}
                  className="bg-[#07558B] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#092C42]"
                >
                  Try again
                </button>

                <Link
                  to="/contact"
                  className="border border-slate-300 px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#07558B] transition hover:bg-slate-50"
                >
                  Contact SSHRC
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Featured publication */}
              {featuredPublication && selectedCategory === 'All' && !query && (
                <div className="mb-16">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="h-px w-8 bg-[#E5A323]" />
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#07558B]">
                      Editor's selection
                    </p>
                  </div>

                  <FeaturedPublication publication={featuredPublication} />
                </div>
              )}

              {/* Catalogue controls */}
              <div className="border-y border-slate-200 py-7">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
                      Browse the library
                    </p>
                    <h2 className="mt-2 font-editorial text-2xl font-bold text-[#092C42] sm:text-3xl">
                      Research publications
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                      {filtered.length} {filtered.length === 1 ? 'result' : 'results'} found
                    </p>
                  </div>

                  <div className="relative w-full lg:max-w-sm">
                    <label
                      htmlFor="publication-search"
                      className="mb-2 block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500"
                    >
                      Search publications
                    </label>

                    <div className="flex items-center border border-slate-300 bg-white transition focus-within:border-[#07558B]">
                      <span className="pl-4 text-lg text-slate-400" aria-hidden="true">
                        ⌕
                      </span>

                      <input
                        id="publication-search"
                        type="search"
                        value={query}
                        onChange={(event) =>
                          handleSearchChange(event.target.value)
                        }
                        placeholder="Title, author, topic or keyword..."
                        className="w-full bg-transparent px-3 py-3.5 text-sm text-[#092C42] outline-none placeholder:text-slate-400"
                      />

                      {query && (
                        <button
                          type="button"
                          onClick={() => handleSearchChange('')}
                          aria-label="Clear search"
                          className="px-4 text-xs font-bold text-[#07558B] hover:text-[#092C42]"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Category filters */}
                <div className="mt-7 flex flex-wrap gap-2">
                  {CATEGORIES.map((category) => {
                    const active = selectedCategory === category

                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => handleCategoryChange(category)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-2 border px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.1em] transition ${
                          active
                            ? 'border-[#092C42] bg-[#092C42] text-white'
                            : 'border-slate-300 bg-white text-slate-600 hover:border-[#07558B] hover:text-[#07558B]'
                        }`}
                      >
                        {category}
                        <span
                          className={`text-[10px] ${
                            active ? 'text-white/60' : 'text-slate-400'
                          }`}
                        >
                          {categoryCounts[category] ?? 0}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Publication results */}
              {catalogueItems.length === 0 ? (
                <div className="border-b border-slate-200 bg-white px-6 py-16 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
                    No matching resources
                  </p>

                  <h3 className="mt-3 font-editorial text-2xl font-bold text-[#092C42]">
                    No publications found.
                  </h3>

                  <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
                    Try another search term or select a different publication
                    category.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setQuery('')
                      setSelectedCategory('All')
                    }}
                    className="mt-6 border border-[#07558B] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#07558B] transition hover:bg-[#07558B] hover:text-white"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <>
                  <motion.div
                    layout
                    className="grid gap-6 pt-8 md:grid-cols-2 lg:grid-cols-3"
                  >
                    {visibleItems.map((publication, index) => (
                      <PublicationCard
                        key={publication.id}
                        publication={publication}
                        index={index}
                      />
                    ))}
                  </motion.div>

                  {catalogueItems.length > visibleCount && (
                    <div className="mt-12 flex justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleCount((count) => count + PAGE_SIZE)
                        }
                        className="border border-[#07558B] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-[#07558B] transition hover:bg-[#07558B] hover:text-white"
                      >
                        Load more publications
                        <span className="ml-3" aria-hidden="true">↓</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>

        {/* Collaboration CTA */}
        <section className="relative overflow-hidden bg-[#073858]">
          <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border border-white/[0.07]" />
          <div className="absolute -right-4 top-8 h-48 w-48 rounded-full border border-white/[0.07]" />

          <div className="relative mx-auto flex max-w-[1320px] flex-col gap-8 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-16">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5A323]">
                Engage with our work
              </p>

              <h2 className="mt-3 font-editorial text-3xl font-bold leading-tight text-white sm:text-4xl">
                Looking for a specific publication?
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/70">
                Contact the SSHRC team for information about available research
                materials, publications and potential knowledge-sharing
                opportunities.
              </p>
            </div>

            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center justify-center gap-3 self-start bg-[#E5A323] px-7 py-4 text-xs font-bold uppercase tracking-[0.13em] text-[#092C42] transition hover:bg-white lg:self-center"
            >
              Contact the team
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}
