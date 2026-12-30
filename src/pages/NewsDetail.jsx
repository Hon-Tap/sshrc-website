
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from 'motion/react'

import { getNewsBySlug } from '../services/content'

const COLORS = {
  navy: '#092C42',
  blue: '#07558B',
  green: '#16804A',
  red: '#C81920',
  gold: '#E5A323',
  muted: '#64748B',
  light: '#F4F7F9',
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
    month: 'long',
    year: 'numeric',
  })
}

function estimateReadingMinutes(content = '') {
  const words = content.trim().split(/\s+/).filter(Boolean).length

  if (!words) return null

  return Math.max(1, Math.ceil(words / 220))
}

function sanitizeImageSrc(url) {
  if (!url || typeof url !== 'string') return null

  const trimmed = url.trim()

  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('/')
  ) {
    return trimmed
  }

  return null
}

function splitArticleContent(content = '') {
  if (typeof content !== 'string' || !content.trim()) return []

  return content
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

function ArticleImage({ src, title }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="flex aspect-[16/9] w-full items-center justify-center bg-[#092C42] px-6 text-center">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-white/50">
            SSHRC
          </span>
          <p className="mt-3 font-serif text-2xl font-semibold text-white sm:text-3xl">
            Research that listens.
            <br />
            Evidence that matters.
          </p>
        </div>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={title || 'SSHRC news article'}
      onError={() => setFailed(true)}
      className="aspect-[16/9] w-full object-cover"
    />
  )
}

function ArticleMetadata({ category, date, readingTime }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 sm:text-xs">
      {category && (
        <span className="font-bold text-[#C81920]">
          {category}
        </span>
      )}

      {category && date && (
        <span aria-hidden="true" className="text-slate-300">
          /
        </span>
      )}

      {date && <span>{date}</span>}

      {readingTime && (
        <>
          <span aria-hidden="true" className="text-slate-300">
            /
          </span>
          <span>{readingTime} min read</span>
        </>
      )}
    </div>
  )
}

function Breadcrumbs({ category }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-8 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 sm:mb-10"
    >
      <Link
        to="/"
        className="transition-colors hover:text-[#C81920]"
      >
        Home
      </Link>

      <span aria-hidden="true">/</span>

      <Link
        to="/news"
        className="transition-colors hover:text-[#C81920]"
      >
        News & Insights
      </Link>

      {category && (
        <>
          <span aria-hidden="true">/</span>
          <span className="font-bold text-[#092C42]">
            {category}
          </span>
        </>
      )}
    </nav>
  )
}

function ArticleLoading() {
  return (
    <div className="animate-pulse">
      <div className="mb-8 h-3 w-48 rounded bg-slate-200" />
      <div className="mb-4 h-4 w-32 rounded bg-slate-200" />
      <div className="h-12 w-full max-w-3xl rounded bg-slate-200 sm:h-16" />
      <div className="mt-3 h-12 w-4/5 max-w-2xl rounded bg-slate-100" />
      <div className="mt-6 h-5 w-full max-w-2xl rounded bg-slate-100" />
      <div className="mt-2 h-5 w-3/4 rounded bg-slate-100" />
      <div className="mt-10 aspect-[16/9] w-full rounded bg-slate-200" />

      <div className="mx-auto mt-10 max-w-3xl space-y-4">
        {Array.from({ length: 7 }).map((_, index) => (
          <div
            key={index}
            className={`h-4 rounded bg-slate-100 ${
              index % 3 === 2 ? 'w-4/5' : 'w-full'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

function ArticleNotFound({ message }) {
  return (
    <section className="border-y border-slate-200 py-16 text-center sm:py-24">
      <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#C81920]">
        SSHRC Newsroom
      </span>

      <h1 className="mt-4 font-serif text-3xl font-bold text-[#092C42] sm:text-4xl">
        Article not found
      </h1>

      <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-600">
        {message ||
          'This article may have been moved, removed or is not currently available.'}
      </p>

      <Link
        to="/news"
        className="mt-8 inline-flex items-center gap-2 bg-[#092C42] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#07558B]"
      >
        <span aria-hidden="true">←</span>
        Return to News & Insights
      </Link>
    </section>
  )
}

function ArticleParagraphs({ paragraphs }) {
  if (!paragraphs.length) {
    return (
      <p className="text-lg leading-8 text-slate-600">
        No article content is currently available.
      </p>
    )
  }

  return (
    <div className="article-body space-y-7">
      {paragraphs.map((paragraph, index) => (
        <p
          key={`${index}-${paragraph.slice(0, 24)}`}
          className={`whitespace-pre-line text-[16px] leading-[1.9] text-[#334155] sm:text-[17px] ${
            index === 0
              ? 'first-paragraph text-[18px] leading-[1.85] text-[#1E293B] sm:text-[20px]'
              : ''
          }`}
        >
          {paragraph}
        </p>
      ))}
    </div>
  )
}

function ArticleFooter() {
  return (
    <section className="mt-16 border-t-4 border-[#092C42] pt-8">
      <div className="grid gap-8 sm:grid-cols-2 sm:items-center">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#C81920]">
            About SSHRC
          </span>

          <h2 className="mt-3 font-serif text-2xl font-bold leading-tight text-[#092C42]">
            Research that informs action.
          </h2>

          <p className="mt-3 max-w-md text-sm leading-7 text-slate-600">
            Explore the work, research and perspectives contributing to
            humanitarian understanding and evidence-informed action in
            South Sudan.
          </p>

          <Link
            to="/about"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#07558B] transition-colors hover:text-[#C81920]"
          >
            Discover SSHRC
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="border-l-2 border-[#C81920] bg-[#F4F7F9] p-6 sm:p-7">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Continue exploring
          </span>

          <div className="mt-4 space-y-4">
            <Link
              to="/news"
              className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3 text-sm font-bold text-[#092C42] transition-colors hover:text-[#C81920]"
            >
              <span>More news and insights</span>
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              to="/publications"
              className="flex items-center justify-between gap-4 text-sm font-bold text-[#092C42] transition-colors hover:text-[#C81920]"
            >
              <span>Research and publications</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function NewsDetail() {
  const { slug } = useParams()

  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true

    async function loadArticle() {
      setLoading(true)
      setError(null)
      setArticle(null)
      setCopied(false)

      try {
        if (!slug) {
          throw new Error('The requested article could not be identified.')
        }

        const data = await getNewsBySlug(slug)

        if (!active) return

        if (!data) {
          setArticle(null)
          return
        }

        setArticle(data)
      } catch (err) {
        if (!active) return

        setError(err?.message || 'Could not load this article.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadArticle()

    return () => {
      active = false
    }
  }, [slug])

  useEffect(() => {
    if (article?.title) {
      document.title = `${article.title} | SSHRC News & Insights`
    } else {
      document.title = 'News & Insights | SSHRC'
    }

    return () => {
      document.title = 'South Sudan Humanitarian Research Centre'
    }
  }, [article?.title])

  const paragraphs = useMemo(
    () => splitArticleContent(article?.content || ''),
    [article?.content]
  )

  const readingTime = useMemo(
    () =>
      estimateReadingMinutes(
        article?.content || article?.excerpt || ''
      ),
    [article?.content, article?.excerpt]
  )

  const coverSrc = sanitizeImageSrc(article?.cover_image_url)
  const publishedDate = formatDate(article?.published_at)

  async function handleCopyLink() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable.')
      }

      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)

      window.setTimeout(() => {
        setCopied(false)
      }, 2500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-white text-[#092C42]">
        <ReadingProgressRule />

        {/* Newsroom masthead */}
        <div className="border-b border-slate-200 bg-[#F4F7F9]">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-12">
            <div className="flex items-center gap-3">
              <span className="h-5 w-1 bg-[#C81920]" />

              <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#092C42]">
                SSHRC Newsroom
              </span>
            </div>

            <Link
              to="/news"
              className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#07558B] transition-colors hover:text-[#C81920]"
            >
              All news <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="mx-auto max-w-[1320px] px-5 pb-20 pt-8 sm:px-8 sm:pt-10 lg:px-12 lg:pt-12">
          <Breadcrumbs category={article?.category} />

          {loading ? (
            <ArticleLoading />
          ) : error || !article ? (
            <ArticleNotFound message={error} />
          ) : (
            <motion.article
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              {/* Article heading */}
              <header className="mx-auto max-w-[1040px]">
                <div className="mb-5">
                  <ArticleMetadata
                    category={article.category}
                    date={publishedDate}
                    readingTime={readingTime}
                  />
                </div>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_180px] lg:items-end lg:gap-12">
                  <div>
                    <h1 className="max-w-[900px] font-serif text-[34px] font-bold leading-[1.12] tracking-[-0.035em] text-[#092C42] sm:text-[44px] md:text-[52px] lg:text-[60px]">
                      {article.title}
                    </h1>

                    {article.excerpt && (
                      <p className="mt-6 max-w-[820px] border-l-[3px] border-[#C81920] pl-5 font-serif text-lg leading-relaxed text-slate-600 sm:text-xl">
                        {article.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-row items-center gap-3 lg:flex-col lg:items-stretch lg:gap-2">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center justify-center gap-2 border border-slate-300 px-4 py-3 text-xs font-bold text-[#092C42] transition-colors hover:border-[#C81920] hover:text-[#C81920]"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-4 w-4"
                      >
                        <rect
                          x="8"
                          y="8"
                          width="12"
                          height="12"
                          rx="2"
                        />
                        <path
                          d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"
                        />
                      </svg>

                      {copied ? 'Link copied' : 'Copy article link'}
                    </button>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4">
                  <Link
                    to="/news"
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[#07558B] transition-colors hover:text-[#C81920]"
                  >
                    <span aria-hidden="true">←</span>
                    Back to News & Insights
                  </Link>

                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">
                    South Sudan Humanitarian Research Centre
                  </span>
                </div>
              </header>

              {/* Main cover image */}
              <figure className="mx-auto mt-8 max-w-[1120px]">
                <div className="overflow-hidden bg-[#092C42]">
                  <ArticleImage
                    src={coverSrc}
                    title={article.title}
                  />
                </div>

                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 text-[10px] uppercase tracking-[0.12em] text-slate-400">
                  <span>News & Insights</span>
                  <span>South Sudan Humanitarian Research Centre</span>
                </figcaption>
              </figure>

              {/* Article body and sidebar */}
              <div className="mx-auto mt-10 grid max-w-[1120px] gap-12 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-16">
                <div className="min-w-0">
                  <ArticleParagraphs paragraphs={paragraphs} />

                  <div className="mt-12 border-t border-slate-200 pt-6">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                      End of article
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      Thank you for reading SSHRC News & Insights.
                    </p>
                  </div>
                </div>

                <aside className="space-y-8">
                  <div className="border-t-4 border-[#C81920] pt-4">
                    <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#092C42]">
                      About this article
                    </h2>

                    <dl className="mt-5 space-y-4">
                      {article.category && (
                        <div>
                          <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                            Category
                          </dt>
                          <dd className="mt-1 text-sm font-semibold text-[#092C42]">
                            {article.category}
                          </dd>
                        </div>
                      )}

                      {publishedDate && (
                        <div>
                          <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                            Published
                          </dt>
                          <dd className="mt-1 text-sm font-semibold text-[#092C42]">
                            {publishedDate}
                          </dd>
                        </div>
                      )}

                      {readingTime && (
                        <div>
                          <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                            Reading time
                          </dt>
                          <dd className="mt-1 text-sm font-semibold text-[#092C42]">
                            {readingTime} minutes
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  <div className="border-t border-slate-200 pt-5">
                    <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#092C42]">
                      Explore SSHRC
                    </h2>

                    <div className="mt-4 space-y-4">
                      <Link
                        to="/research"
                        className="group flex items-center justify-between gap-3 text-sm font-semibold text-slate-600 transition-colors hover:text-[#C81920]"
                      >
                        Research
                        <span className="text-[#C81920] transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </Link>

                      <Link
                        to="/observatory"
                        className="group flex items-center justify-between gap-3 text-sm font-semibold text-slate-600 transition-colors hover:text-[#C81920]"
                      >
                        Observatory
                        <span className="text-[#C81920] transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </Link>

                      <Link
                        to="/publications"
                        className="group flex items-center justify-between gap-3 text-sm font-semibold text-slate-600 transition-colors hover:text-[#C81920]"
                      >
                        Publications
                        <span className="text-[#C81920] transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>

                  <div className="bg-[#092C42] p-5 text-white">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/50">
                      SSHRC
                    </span>

                    <p className="mt-3 font-serif text-xl font-bold leading-tight">
                      Research that listens. Evidence that matters.
                    </p>

                    <Link
                      to="/about"
                      className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:text-[#E5A323]"
                    >
                      Learn more
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </aside>
              </div>

              {/* Closing institutional section */}
              <div className="mx-auto max-w-[1120px]">
                <ArticleFooter />
              </div>
            </motion.article>
          )}
        </div>
      </main>
    </MotionConfig>
  )
}

export default NewsDetail
