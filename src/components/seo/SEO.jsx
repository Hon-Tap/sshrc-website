
import { useEffect } from 'react'

const SITE_NAME = 'South Sudan Humanitarian Research Centre'
const SITE_URL = 'https://www.sshrc-ss.org'
const DEFAULT_IMAGE = `${SITE_URL}/logo/sshrc-logo.png`

const DEFAULT_DESCRIPTION =
  'The South Sudan Humanitarian Research Centre (SSHRC) advances locally grounded research and accessible evidence for humanitarian action, peacebuilding, governance, climate resilience and sustainable development in South Sudan.'

/**
 * Create or update a metadata element.
 */
function setMeta(attribute, key, content) {
  const selector = `meta[${attribute}="${key}"]`

  let element = document.head.querySelector(selector)

  if (!content) {
    element?.remove()
    return
  }

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', String(content))
}

/**
 * Update the canonical URL.
 *
 * All canonical URLs use the official www domain.
 * Query parameters and hash fragments are excluded.
 */
function getCanonicalUrl(canonical) {
  try {
    const url = canonical
      ? new URL(canonical, SITE_URL)
      : new URL(window.location.pathname, SITE_URL)

    // Prevent accidental canonical URLs pointing to another domain.
    url.protocol = 'https:'
    url.hostname = 'www.sshrc-ss.org'
    url.port = ''

    // Remove tracking parameters and fragments.
    url.search = ''
    url.hash = ''

    // Normalise trailing slashes while preserving the homepage.
    if (url.pathname !== '/') {
      url.pathname = url.pathname.replace(/\/+$/, '') || '/'
    }

    return url.href
  } catch {
    return `${SITE_URL}/`
  }
}

/**
 * Update canonical link.
 */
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

/**
 * SEO component for individual website routes.
 *
 * Usage:
 * <SEO
 *   title="About SSHRC"
 *   description="Learn about SSHRC..."
 *   canonical="/about"
 * />
 */
export default function SEO({
  title,
  description,
  canonical,
  image = DEFAULT_IMAGE,
  imageAlt = `${SITE_NAME} official logo`,
  type = 'website',
  noIndex = false,
}) {
  useEffect(() => {
    const pageTitle = title
      ? `${title} | SSHRC`
      : `${SITE_NAME} | SSHRC`

    const pageDescription =
      description || DEFAULT_DESCRIPTION

    const canonicalUrl = getCanonicalUrl(canonical)

    const imageUrl = image
      ? new URL(image, SITE_URL).href
      : null

    const robotsContent = noIndex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large'

    // Browser title
    document.title = pageTitle

    // Primary SEO metadata
    setMeta('name', 'description', pageDescription)
    setMeta('name', 'robots', robotsContent)
    setMeta('name', 'googlebot', robotsContent)
    setMeta('name', 'author', SITE_NAME)

    // Open Graph
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('property', 'og:title', pageTitle)
    setMeta('property', 'og:description', pageDescription)
    setMeta('property', 'og:url', canonicalUrl)
    setMeta('property', 'og:locale', 'en_US')
    setMeta('property', 'og:image', imageUrl)
    setMeta('property', 'og:image:alt', imageUrl ? imageAlt : null)

    // Twitter / X
    setMeta(
      'name',
      'twitter:card',
      imageUrl ? 'summary' : 'summary'
    )

    setMeta('name', 'twitter:title', pageTitle)
    setMeta('name', 'twitter:description', pageDescription)
    setMeta('name', 'twitter:image', imageUrl)
    setMeta('name', 'twitter:image:alt', imageUrl ? imageAlt : null)

    // Canonical URL
    setCanonical(canonicalUrl)

  }, [
    title,
    description,
    canonical,
    image,
    imageAlt,
    type,
    noIndex,
  ])

  return null
}
