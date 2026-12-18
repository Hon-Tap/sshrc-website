import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getNewsBySlug } from '../services/content'

function NewsDetail() {
  const { slug } = useParams()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    getNewsBySlug(slug)
      .then((data) => {
        if (!active) return
        setArticle(data)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Could not load article.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug])

  if (loading) {
    return (
      <main className="mx-auto max-w-[900px] px-5 py-20 sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-slate-500">
          Loading dispatch...
        </p>
      </main>
    )
  }

  if (error || !article) {
    return (
      <main className="mx-auto max-w-[900px] px-5 py-20 sm:px-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#16804A]">
          News &amp; Insights
        </p>
        <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#073858]">
          Article not found
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          {error || 'This dispatch may have been moved or is not published yet.'}
        </p>
        <Link
          to="/news"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#07558B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#073858]"
        >
          ← Back to News
        </Link>
      </main>
    )
  }

  return (
    <main className="bg-white text-[#263746]">
      <article className="mx-auto max-w-[900px] px-5 py-14 sm:px-8 lg:py-16">
        <Link
          to="/news"
          className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#07558B] hover:text-[#16804A]"
        >
          ← Back to News
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">
          <span className="text-[#16804A]">{article.category}</span>
          {article.published_at && (
            <span>
              ·{' '}
              {new Date(article.published_at).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
          )}
        </div>

        <h1 className="mt-3 font-editorial text-3xl font-semibold leading-tight text-[#073858] sm:text-4xl lg:text-5xl">
          {article.title}
        </h1>

        {article.excerpt && (
          <p className="mt-4 text-base leading-8 text-slate-600 sm:text-lg">
            {article.excerpt}
          </p>
        )}

        {article.cover_image_url && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <img
              src={article.cover_image_url}
              alt={article.title}
              className="max-h-[460px] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-8 whitespace-pre-line text-base leading-8 text-slate-700">
          {article.content}
        </div>
      </article>
    </main>
  )
}

export default NewsDetail