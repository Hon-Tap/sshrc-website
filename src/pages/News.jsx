import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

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
      className="fixed left-0 right-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]"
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

function NewsDetail() {
  const { slug } = useParams()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true

    async function loadArticle() {
      setLoading(true)
      setNotFound(false)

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
      setLoading(false)
    }

    loadArticle()
    return () => {
      active = false
    }
  }, [slug])

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const paragraphs = (article?.content || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#263746]">
        <ReadingProgressRule />

        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 lg:py-16">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500"
          >
            <Link to="/" className="hover:text-[#073858]">
              Home
            </Link>
            <span>/</span>
            <Link to="/news" className="hover:text-[#073858]">
              News & Insights
            </Link>
            {article?.category && (
              <>
                <span>/</span>
                <span className="text-[#16804A]">{article.category}</span>
              </>
            )}
          </nav>

          {loading ? (
            <div className="space-y-4">
              <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
              <div className="h-12 w-4/5 animate-pulse rounded bg-slate-200" />
              <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
            </div>
          ) : notFound || !article ? (
            <div className="rounded-2xl border border-slate-200 bg-[#FAFBFD] p-10 text-center">
              <h1 className="font-editorial text-3xl font-semibold text-[#073858]">
                Dispatch not found
              </h1>
              <p className="mt-3 text-sm text-slate-600">
                This article may be unpublished or moved in the archive.
              </p>
              <Link
                to="/news"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#073858] px-5 py-3 text-sm font-semibold text-white hover:bg-[#07558B]"
              >
                Back to Newsroom →
              </Link>
            </div>
          ) : (
            <article>
              <header>
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.18em]">
                  {article.category && (
                    <span className="text-[#16804A]">{article.category}</span>
                  )}
                  {formatDate(article.published_at) && (
                    <span className="text-slate-400">
                      {formatDate(article.published_at)}
                    </span>
                  )}
                </div>

                <h1 className="mt-3 font-editorial text-3xl font-semibold leading-tight text-[#073858] sm:text-5xl">
                  {article.title}
                </h1>

                {article.excerpt && (
                  <p className="mt-5 border-l-2 border-[#E5A323] pl-4 font-editorial text-xl leading-relaxed text-slate-600">
                    {article.excerpt}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-3.5">
                  <Link
                    to="/news"
                    className="text-xs font-semibold text-[#07558B] hover:text-[#16804A]"
                  >
                    ← All dispatches
                  </Link>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="rounded-lg border border-slate-200 bg-[#F7FAFC] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#073858] hover:border-[#07558B]/40"
                  >
                    {copied ? 'Link copied' : 'Copy link'}
                  </button>
                </div>
              </header>

              {article.cover_image_url && (
                <figure className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <img
                    src={article.cover_image_url}
                    alt={article.title}
                    className="max-h-[480px] w-full object-cover"
                  />
                </figure>
              )}

              <div className="mt-8 space-y-5 text-base leading-8 text-[#1E2E3B]">
                {paragraphs.length > 0 ? (
                  paragraphs.map((para, i) => <p key={i}>{para}</p>)
                ) : (
                  <p>{article.excerpt}</p>
                )}
              </div>
            </article>
          )}
        </div>
      </main>
    </MotionConfig>
  )
}

export default NewsDetail