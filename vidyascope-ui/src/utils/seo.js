import { useEffect } from 'react'

const SITE_URL = 'https://vidyascope.com'
const DEFAULT_IMAGE = `${SITE_URL}/logo.png`

function upsertMeta(attrName, attrValue, content) {
  if (typeof document === 'undefined' || !content) return
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href) {
  if (typeof document === 'undefined' || !href) return
  const existing = document.head.querySelectorAll('link[rel="canonical"]')
  let link = existing[0] || null
  // Remove any duplicate canonical tags so Google always sees strictly one
  for (let i = 1; i < existing.length; i++) {
    existing[i].remove()
  }
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

function upsertJsonLd(schema) {
  if (typeof document === 'undefined') return
  const id = 'vidyascope-jsonld'
  let script = document.getElementById(id)
  if (!schema) {
    if (script) script.remove()
    return
  }
  if (!script) {
    script = document.createElement('script')
    script.id = id
    script.type = 'application/ld+json'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(schema)
}

/**
 * Dynamic per-route SEO manager: updates title, meta description, canonical URL,
 * Open Graph / WhatsApp / Twitter cards, and Schema.org JSON-LD.
 */
export function usePageSEO({
  title,
  description,
  canonicalPath = '/',
  image = DEFAULT_IMAGE,
  type = 'website',
  jsonLd = null,
  skip = false,
} = {}) {
  const jsonLdStr = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    if (skip) return

    let cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`
    if (cleanPath.length > 1 && cleanPath.endsWith('/')) {
      cleanPath = cleanPath.slice(0, -1)
    }
    const fullUrl = `${SITE_URL}${cleanPath}`
    const fullTitle = title || 'VidyaScope — Compare Colleges, Fees, Cutoffs & Placements in India'
    const fullDesc =
      description ||
      'Compare verified colleges and universities across India with real course fees, official NIRF ranks, entrance exams, and placement records.'
    const ogImage = image || DEFAULT_IMAGE

    document.title = fullTitle
    upsertMeta('name', 'description', fullDesc)
    upsertCanonical(fullUrl)

    upsertMeta('property', 'og:type', type)
    upsertMeta('property', 'og:url', fullUrl)
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', fullDesc)
    upsertMeta('property', 'og:image', ogImage)

    upsertMeta('name', 'twitter:title', fullTitle)
    upsertMeta('name', 'twitter:description', fullDesc)
    upsertMeta('name', 'twitter:image', ogImage)

    upsertJsonLd(jsonLd)
  }, [skip, title, description, canonicalPath, image, type, jsonLdStr])
}

export const SITE_BASE_URL = SITE_URL
