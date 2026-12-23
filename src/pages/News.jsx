import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import * as contentService from '../services/content'
import { supabase } from '../services/supabase'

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

function estimateReadingMinutes(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  if (words === 0) return null
  return Math.max(1, Math.round(words / 220))
}

function sanitizeImageSrc(url) {
  if (!url || typeof url !== 'string') return null
  const trimmed = url.trim()
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed
  }
  return null
}

function NewsDetail() {
  const { slug } = useParams()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    setImageFailed(false)

    async function loadArticle() {
      setLoading(true)
      setNotFound(false)

      try {
        if (typeof contentService.getNewsBySlug === 'function') {
          const data = await contentService.getNewsBySlug(slug)
          if (!active) return
          if (!data) {
            setNotFound(true)
            setArticle(null)
          } else {
            setArticle(data)
          }
          setLoading(false)
          return
        }

        const { data, error } = await supabase
          .from('news_articles')
          .select(
            'id, title, slug, category, excerpt, content, cover_image_url, published_at'
          )
          .eq('slug', slug)
          .eq('status', 'published')
          .maybeSingle()

        if (!active) return
        if (error || !data) {
          setNotFound(true)
          setArticle(null)
        } else {
          setArticle(data)
        }
      } catch {
        if (active) {
          setNotFound(true)
          setArticle(null)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadArticle()
    return () => {
      active = false
    }
  }, [slug])

  async function handleCopyLink() {
    try {
      await navigator.clipboard?.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const paragraphs = useMemo(
    () =>
      (article?.content || '')
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    [article?.content]
  )

  const readMinutes = useMemo(
    () => estimateReadingMinutes(article?.content || article?.excerpt || ''),
    [article?.content, article?.excerpt]
  )

  const coverSrc = sanitizeImageSrc(article?.cover_image_url)
  const publishedLabel = formatDate(article?.published_at)

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#073858]">
        <ReadingProgressRule />

        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 lg:py-16">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500"
          >
            <Link to="/" className="transition hover:text-[#073858]">
              Home
            </Link>
            <span>/</span>
            <Link to="/news" className="transition hover:text-[#073858]">
              News &amp; Insights
            </Link>
            {article?.category && (
              <>
                <span>/</span>
                <span className="font-bold text-[#16804A]">
                  {article.category}
                </span>
              </>
            )}
          </nav>

          {loading ? (
            <div className="space-y-4">
              <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
              <div className="h-12 w-4/5 animate-pulse rounded bg-slate-200" />
              <div className="h-6 w-2/3 animate-pulse rounded bg-slate-100" />
              <div className="mt-6 h-80 animate-pulse rounded-2xl bg-slate-100" />
            </div>
          ) : notFound || !article ? (
            <div className="rounded-2xl border border-slate-200 bg-[#F4F7F9] p-10 text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#07558B]">
                Archive Notice
              </p>
              <h1 className="mt-2 font-editorial text-3xl font-bold text-[#073858]">
                Dispatch not found
              </h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
                This article may still be in draft, unpublished, or moved in the
                newsroom archive.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/news"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#073858] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#07558B]"
                >
                  Back to Newsroom →
                </Link>
                <Link
                  to="/contact#enquiry-form"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#073858] hover:bg-slate-50"
                >
                  Contact secretariat
                </Link>
              </div>
            </div>
          ) : (
            <article>
              <header>
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
                  {article.category && (
                    <span className="rounded-full bg-[#16804A]/10 px-3 py-1 text-[#16804A]">
                      {article.category}
                    </span>
                  )}
                  {publishedLabel && (
                    <span className="text-slate-500">{publishedLabel}</span>
                  )}
                  {readMinutes && (
                    <span className="text-slate-400">
                      · {readMinutes} min read
                    </span>
                  )}
                </div>

                <h1 className="mt-4 font-editorial text-3xl font-bold leading-tight tracking-tight text-[#073858] sm:text-5xl">
                  {article.title}
                </h1>

                {article.excerpt && (
                  <p className="mt-5 rounded-r-xl border-l-4 border-[#E5A323] bg-[#FAFBFD] py-2 pl-5 pr-4 font-editorial text-xl leading-relaxed text-slate-700">
                    {article.excerpt}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-3.5">
                  <Link
                    to="/news"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#07558B] transition-colors hover:text-[#16804A]"
                  >
                    <span aria-hidden="true">←</span> All dispatches
                  </Link>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="rounded-xl border border-slate-200 bg-[#F4F7F9] px-3.5 py-1.5 font-mono text-[11px] font-bold text-[#073858] transition hover:border-[#07558B]/40 hover:bg-white"
                  >
                    {copied ? 'Link copied' : 'Copy link'}
                  </button>
                </div>
              </header>

              {coverSrc && !imageFailed && (
                <figure className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-[#05243A]">
                  <img
                    src={coverSrc}
                    alt={article.title}
                    onError={() => setImageFailed(true)}
                    className="max-h-[480px] w-full object-cover"
                  />
                </figure>
              )}

              <div className="mt-8 space-y-5 text-base leading-8 text-slate-700 sm:text-[17px]">
                {paragraphs.length > 0 ? (
                  paragraphs.map((para, i) => <p key={i}>{para}</p>)
                ) : (
                  <p>{article.excerpt}</p>
                )}
              </div>

              <footer className="mt-12 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F4F7F9] p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#07558B]">
                    SSHRC Newsroom
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Explore related research outputs or submit an institutional
                    enquiry.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/publications"
                    className="rounded-xl bg-[#073858] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#07558B]"
                  >
                    Publications →
                  </Link>
                  <Link
                    to="/contact#enquiry-form"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#073858] hover:bg-slate-50"
                  >
                    Get in touch
                  </Link>
                </div>
              </footer>
            </article>
          )}
        </div>
      </main>
    </MotionConfig>
  )
}

export default NewsDetail