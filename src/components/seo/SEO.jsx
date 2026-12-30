
import { useEffect } from 'react'

const SITE_NAME = 'South Sudan Humanitarian Research Centre'
const SITE_URL = 'https://www.sshrc-ss.org'
const DEFAULT_IMAGE = `${SITE_URL}/logo/sshrc-logo.jpg`

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(
    `meta[${attribute}="${key}"]`
  )

  if (!content) {
    element?.remove()
    return
  }

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

function setCanonical(href) {
  let element = document.head.querySelector(
    'link[rel="canonical"]'
  )

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

function getCanonicalUrl(canonical) {
  if (canonical) {
    return new URL(canonical, SITE_URL).href
  }

  const url = new URL(window.location.href)

  url.search = ''
  url.hash = ''

  return url.href
}

export default function SEO({
  title,
  description,
  canonical,
  keywords,
  image = DEFAULT_IMAGE,
  type = 'website',
  noIndex = false,
}) {
  useEffect(() => {
    const pageTitle = title || SITE_NAME

    const pageDescription =
      description ||
      'Research, evidence and action for communities across South Sudan.'

    const canonicalUrl = getCanonicalUrl(canonical)

    const robotsContent = noIndex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large'

    document.title = pageTitle

    setMeta('name', 'description', pageDescription)
    setMeta('name', 'keywords', keywords)
    setMeta('name', 'robots', robotsContent)
    setMeta('name', 'googlebot', robotsContent)
    setMeta('name', 'author', SITE_NAME)

    // Open Graph metadata
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('property', 'og:title', pageTitle)
    setMeta('property', 'og:description', pageDescription)
    setMeta('property', 'og:url', canonicalUrl)
    setMeta('property', 'og:image', image)
    setMeta(
      'property',
      'og:image:alt',
      `${SITE_NAME} institutional identity`
    )

    // Twitter / X metadata
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', pageTitle)
    setMeta('name', 'twitter:description', pageDescription)
    setMeta('name', 'twitter:image', image)

    setCanonical(canonicalUrl)
  }, [
    title,
    description,
    canonical,
    keywords,
    image,
    type,
    noIndex,
  ])

  return null
}
