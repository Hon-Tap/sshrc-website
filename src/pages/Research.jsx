
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, MotionConfig } from 'motion/react'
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
  const category =
    row.category ?? row.pub_type ?? row.type ?? 'Policy Brief'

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

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

async function fetchPublishedRows(table) {
  let result = await supabase
    .from(table)
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false })

  if (result.error) {
    result = await supabase
      .from(table)
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
  }

  return result
}

function SectionEyebrow({ children, light = false }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-8 bg-[#E5A323]" />
      <p
        className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
          light ? 'text-[#E5A323]' : 'text-[#07558B]'
        }`}
      >
        {children}
      </p>
    </div>
  )
}

function ResearchCard({ item, index }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.2) }}
      id={item.slug || undefined}
      className="group flex h-full flex-col overflow-hidden border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg"
    >
      {item.coverImageUrl ? (
        <div className="relative aspect-[16/9] overflow-hidden bg-[#EAF0F3]">
          <img
            src={item.coverImageUrl}
            alt={`Research programme: ${item.title}`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
          />
          {item.isFeatured && (
            <span className="absolute left-4 top-4 bg-[#E5A323] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#092C42]">
              Featured
            </span>
          )}
        </div>
      ) : (
        <div className="relative flex aspect-[16/9] items-end overflow-hidden bg-[#092C42] p-6">
          <div className="absolute -right-10 -top-14 h-48 w-48 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-6 h-32 w-32 rounded-full border border-white/10" />
          <div className="absolute bottom-0 left-0 h-1 w-20 bg-[#E5A323]" />

          <div className="relative z-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
              SSHRC Research
            </p>
            <p className="mt-2 max-w-xs font-editorial text-xl font-bold leading-snug text-white">
              {item.programme}
            </p>
          </div>

          {item.isFeatured && (
            <span className="absolute right-4 top-4 bg-[#E5A323] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#092C42]">
              Featured
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="border-l-2 border-[#E5A323] pl-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#07558B]">
            {item.programme}
          </span>

          {item.publishedAt && (
            <span className="text-xs text-slate-400">
              {formatDate(item.publishedAt)}
            </span>
          )}
        </div>

        <h3 className="mt-4 font-editorial text-xl font-bold leading-snug text-[#092C42] transition group-hover:text-[#07558B]">
          {item.title}
        </h3>

        {item.summary && (
          <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
            {item.summary}
          </p>
        )}

        {item.methodology && (
          <details className="mt-5 border-t border-slate-100 pt-4">
            <summary className="cursor-pointer text-xs font-bold uppercase tracking-wider text-[#07558B] marker:text-[#E5A323]">
              Methodology &amp; ethics notes
            </summary>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              {item.methodology}
            </p>
          </details>
        )}
      </div>
    </motion.article>
  )
}

function PublicationItem({ publication }) {
  const href = publication.fileUrl || publication.externalUrl

  return (
    <article className="border-b border-slate-200 py-5 first:pt-0 last:border-b-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#07558B]">
          {publication.category}
        </span>

        {publication.publishedAt && (
          <span className="text-xs text-slate-400">
            {formatDate(publication.publishedAt)}
          </span>
        )}
      </div>

      <h3 className="mt-2 font-editorial text-lg font-bold leading-snug text-[#092C42]">
        {publication.title}
      </h3>

      {publication.summary && (
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
          {publication.summary}
        </p>
      )}

      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#07558B] transition hover:text-[#092C42]"
        >
          {publication.fileUrl ? 'Open PDF' : 'View source'}
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </article>
  )
}

export default function Research() {
  const [researchItems, setResearchItems] = useState([])
  const [publications, setPublications] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [publicationsError, setPublicationsError] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setErrorMsg('')
      setPublicationsError('')

      const [researchResult, publicationResult] = await Promise.all([
        fetchPublishedRows('research_items'),
        fetchPublishedRows('publications'),
      ])

      if (!active) return

      if (researchResult.error) {
        setErrorMsg(researchResult.error.message)
        setResearchItems([])
      } else {
        setResearchItems(
          (researchResult.data ?? []).map(normalizeResearchItem),
        )
      }

      if (publicationResult.error) {
        setPublicationsError(publicationResult.error.message)
        setPublications([])
      } else {
        setPublications(
          (publicationResult.data ?? []).map(normalizePublication),
        )
      }

      setLoading(false)
    }

    load()

    return () => {
      active = false
    }
  }, [])

  const filteredItems = useMemo(() => {
    const searchTerm = filter.trim().toLowerCase()

    if (!searchTerm) return researchItems

    return researchItems.filter((item) =>
      [
        item.title,
        item.programme,
        item.summary,
        item.methodology,
        item.slug,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(searchTerm),
    )
  }, [researchItems, filter])

  const featuredItems = useMemo(
    () => filteredItems.filter((item) => item.isFeatured),
    [filteredItems],
  )

  const regularItems = useMemo(
    () => filteredItems.filter((item) => !item.isFeatured),
    [filteredItems],
  )

  const featuredPublication = publications[0]

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-[#F4F7F9]">
        {/* Editorial progress line */}
        <div className="h-1 w-full bg-slate-200">
          <div className="h-full w-1/3 bg-[#E5A323]" />
        </div>

        {/* Hero */}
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
              <SectionEyebrow light>
                Research and knowledge
              </SectionEyebrow>

              <h1 className="mt-6 font-editorial text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-6xl">
                Research that informs.
                <span className="block text-[#E5A323]">
                  Evidence that matters.
                </span>
              </h1>

              <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
                Explore SSHRC research programmes, analytical work and
                publications contributing to a deeper understanding of
                humanitarian challenges, development priorities and
                opportunities across South Sudan.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <a
                  href="#research-programmes"
                  className="inline-flex items-center gap-3 bg-[#E5A323] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.13em] text-[#092C42] transition hover:bg-white"
                >
                  Explore research
                  <span aria-hidden="true">↓</span>
                </a>

                <Link
                  to="/publications"
                  className="inline-flex items-center gap-3 border border-white/30 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.13em] text-white transition hover:border-white hover:bg-white/10"
                >
                  View publications
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Research introduction */}
        <section className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <SectionEyebrow>Our research focus</SectionEyebrow>

              <h2 className="mt-4 font-editorial text-3xl font-bold leading-tight text-[#092C42] sm:text-4xl">
                Understanding challenges.
                <span className="block text-[#07558B]">
                  Generating knowledge.
                </span>
              </h2>
            </div>

            <p className="max-w-2xl text-sm leading-8 text-slate-600 lg:justify-self-end">
              Research is central to understanding the conditions shaping
              communities and institutions. SSHRC's research platform brings
              together programme information, research outputs and
              methodological notes to make relevant knowledge more accessible
              to those working across humanitarian, development and policy
              environments.
            </p>
          </div>
        </section>

        {/* Research programmes */}
        <section
          id="research-programmes"
          className="mx-auto max-w-[1320px] scroll-mt-24 px-5 pb-16 sm:px-8 lg:px-12"
        >
          <div className="border-y border-slate-200 py-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <SectionEyebrow>Research portfolio</SectionEyebrow>

                <h2 className="mt-3 font-editorial text-3xl font-bold text-[#092C42]">
                  Research programmes
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Explore published research programmes and their thematic
                  priorities.
                </p>
              </div>

              <div className="w-full lg:max-w-sm">
                <label
                  htmlFor="research-filter"
                  className="mb-2 block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500"
                >
                  Search research programmes
                </label>

                <div className="flex items-center border border-slate-300 bg-white focus-within:border-[#07558B]">
                  <span className="pl-4 text-lg text-slate-400" aria-hidden="true">
                    ⌕
                  </span>

                  <input
                    id="research-filter"
                    type="search"
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    placeholder="Search programmes or topics..."
                    className="w-full bg-transparent px-3 py-3.5 text-sm text-[#092C42] outline-none placeholder:text-slate-400"
                  />

                  {filter && (
                    <button
                      type="button"
                      onClick={() => setFilter('')}
                      aria-label="Clear research search"
                      className="px-4 text-xs font-bold text-[#07558B] hover:text-[#092C42]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 pt-8 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((number) => (
                <div
                  key={number}
                  className="h-80 animate-pulse border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : errorMsg ? (
            <div className="mt-8 border border-slate-200 bg-white px-6 py-10 text-center">
              <h3 className="font-editorial text-2xl font-bold text-[#092C42]">
                Research programmes are currently unavailable.
              </h3>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
                We could not retrieve the research programme records. Please
                try again later or contact the SSHRC team.
              </p>

              <p className="mt-4 break-words font-mono text-xs text-slate-400">
                {errorMsg}
              </p>

              <Link
                to="/contact"
                className="mt-6 inline-flex bg-[#07558B] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#092C42]"
              >
                Contact SSHRC
              </Link>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="mt-8 border border-slate-200 bg-white px-6 py-14 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
                Research catalogue
              </p>

              <h3 className="mt-3 font-editorial text-2xl font-bold text-[#092C42]">
                No matching research programmes.
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                Try another keyword or clear your search to see all available
                programme records.
              </p>

              <button
                type="button"
                onClick={() => setFilter('')}
                className="mt-6 border border-[#07558B] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#07558B] transition hover:bg-[#07558B] hover:text-white"
              >
                Clear search
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-7">
                <p className="text-xs text-slate-500">
                  Showing{' '}
                  <span className="font-bold text-[#092C42]">
                    {filteredItems.length}
                  </span>{' '}
                  {filteredItems.length === 1 ? 'programme' : 'programmes'}
                </p>

                {featuredItems.length > 0 && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#07558B]">
                    Featured research
                  </span>
                )}
              </div>

              {featuredItems.length > 0 && (
                <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {featuredItems.map((item, index) => (
                    <ResearchCard
                      key={item.id}
                      item={item}
                      index={index}
                    />
                  ))}
                </div>
              )}

              {regularItems.length > 0 && (
                <div className="mt-10">
                  {featuredItems.length > 0 && (
                    <div className="mb-5 flex items-center gap-3">
                      <h3 className="font-editorial text-xl font-bold text-[#092C42]">
                        More research programmes
                      </h3>
                      <span className="h-px flex-1 bg-slate-200" />
                    </div>
                  )}

                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {regularItems.map((item, index) => (
                      <ResearchCard
                        key={item.id}
                        item={item}
                        index={index}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* Publications and Observatory */}
        <section className="border-t border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.35fr_0.65fr] lg:px-12 lg:py-20">
            {/* Recent publications */}
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <SectionEyebrow>Published outputs</SectionEyebrow>

                  <h2 className="mt-3 font-editorial text-2xl font-bold text-[#092C42] sm:text-3xl">
                    Recent briefs, studies &amp; digests
                  </h2>
                </div>

                <Link
                  to="/publications"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#07558B] transition hover:text-[#092C42]"
                >
                  Full repository
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>

              {loading ? (
                <div className="space-y-5 pt-6">
                  {[0, 1, 2].map((number) => (
                    <div
                      key={number}
                      className="h-24 animate-pulse border-b border-slate-100 bg-slate-50"
                    />
                  ))}
                </div>
              ) : publications.length === 0 ? (
                <div className="mt-6 border border-dashed border-slate-300 bg-[#F4F7F9] p-6">
                  <h3 className="font-editorial text-lg font-bold text-[#092C42]">
                    No published outputs are available yet.
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    Published reports, studies and policy briefs will appear
                    here when records are available in the publications
                    catalogue.
                  </p>

                  {publicationsError && (
                    <p className="mt-3 break-words font-mono text-xs text-slate-400">
                      {publicationsError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="pt-6">
                  {publications.slice(0, 4).map((publication) => (
                    <PublicationItem
                      key={publication.id}
                      publication={publication}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Observatory panel */}
            <aside className="relative flex flex-col justify-between overflow-hidden bg-[#092C42] p-7 text-white sm:p-9">
              <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full border border-white/[0.08]" />
              <div className="absolute -right-2 top-10 h-32 w-32 rounded-full border border-white/[0.08]" />

              <div className="relative">
                <SectionEyebrow light>
                  Evidence platform
                </SectionEyebrow>

                <h2 className="mt-5 font-editorial text-2xl font-bold leading-tight sm:text-3xl">
                  Humanitarian Research Observatory
                </h2>

                <p className="mt-5 text-sm leading-8 text-white/70">
                  Explore the Observatory's developing digital evidence
                  platform, bringing together research resources, datasets and
                  thematic information relevant to humanitarian and development
                  analysis.
                </p>

                <div className="mt-7 border-t border-white/15 pt-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-white/45">
                    Explore the platform
                  </p>

                  <Link
                    to="/observatory"
                    className="mt-4 inline-flex items-center gap-3 bg-[#E5A323] px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#092C42] transition hover:bg-white"
                  >
                    Open Observatory
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              <div className="relative mt-12 border-t border-white/15 pt-5">
                <p className="text-xs leading-6 text-white/50">
                  Research, data and knowledge resources in support of
                  evidence-informed decision-making.
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Research collaboration CTA */}
        <section className="relative overflow-hidden bg-[#073858]">
          <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border border-white/[0.07]" />

          <div className="relative mx-auto flex max-w-[1320px] flex-col gap-8 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-16">
            <div className="max-w-2xl">
              <SectionEyebrow light>
                Research collaboration
              </SectionEyebrow>

              <h2 className="mt-4 font-editorial text-3xl font-bold leading-tight text-white sm:text-4xl">
                Knowledge grows through collaboration.
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/70">
                Connect with SSHRC to explore research engagement, knowledge
                exchange and opportunities for collaboration.
              </p>
            </div>

            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center justify-center gap-3 self-start bg-[#E5A323] px-7 py-4 text-xs font-bold uppercase tracking-[0.13em] text-[#092C42] transition hover:bg-white lg:self-center"
            >
              Connect with SSHRC
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}
