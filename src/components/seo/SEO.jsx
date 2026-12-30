import { useEffect } from 'react'

const SITE_NAME = 'South Sudan Humanitarian Research Centre'
const DEFAULT_IMAGE = 'https://www.sshrc-ss.org/logo/sshrc-logo.jpg'

function setMeta(attribute, key, content) {
  if (!content) return
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function setCanonical(href) {
  if (!href) return
  let element = document.head.querySelector('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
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
    const pageDescription = description || 'Research, evidence and action for communities across South Sudan.'

    document.title = pageTitle
    setMeta('name', 'description', pageDescription)
    setMeta('name', 'keywords', keywords)
    setMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large')
    setMeta('name', 'author', SITE_NAME)

    setMeta('property', 'og:type', type)
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('property', 'og:title', pageTitle)
    setMeta('property', 'og:description', pageDescription)
    setMeta('property', 'og:url', canonical || window.location.href)
    setMeta('property', 'og:image', image)
    setMeta('property', 'og:image:alt', `${SITE_NAME} institutional identity`)

    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', pageTitle)
    setMeta('name', 'twitter:description', pageDescription)
    setMeta('name', 'twitter:image', image)

    setCanonical(canonical || window.location.href)
  }, [title, description, canonical, keywords, image, type, noIndex])

  return null
}
