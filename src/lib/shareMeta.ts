import sharePages from '../data/share-pages.json'

export type SharePage = (typeof sharePages.pages)[number]

export const SHARE_SITE_URL = sharePages.siteUrl
export const SHARE_PAGES = sharePages.pages
export const HOME_SHARE_PAGE = SHARE_PAGES[0]

function normalizePath(pathname: string): string {
  if (!pathname) return '/'
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

function normalizeHash(hash: string): string {
  return hash.replace(/^#/, '').split('?')[0]
}

/** Homepage is the default preview when a URL has no page-specific match. */
export function resolveSharePage(pathname: string, hash = ''): SharePage {
  const hashKey = normalizeHash(hash)
  if (hashKey) {
    const byHash = SHARE_PAGES.find((page) => page.hashes.includes(hashKey))
    if (byHash) return byHash
  }

  const path = normalizePath(pathname)
  const byPath = SHARE_PAGES.find((page) => page.paths.includes(path))
  return byPath ?? HOME_SHARE_PAGE
}

export function absoluteShareUrl(path: string, siteUrl = SHARE_SITE_URL): string {
  if (path === '/') return `${siteUrl}/`
  return `${siteUrl}${path}`
}

export function absoluteShareImage(
  page: SharePage,
  siteUrl = SHARE_SITE_URL,
): string {
  return `${siteUrl}${page.image}`
}

export function homeSectionFromLocation(
  pathname: string,
  hash: string,
): string {
  const hashKey = normalizeHash(hash)
  if (hashKey) return hashKey

  const path = normalizePath(pathname)
  if (path === '/' || path === '/home') return path === '/home' ? 'home' : ''

  const page = SHARE_PAGES.find((entry) => entry.paths.includes(path))
  if (!page || page.id === 'bridal') return ''
  return page.hashes[0] ?? page.id
}

function upsertMeta(
  attr: 'name' | 'property',
  key: string,
  content: string,
): void {
  const selector = `meta[${attr}="${key}"]`
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function upsertCanonical(href: string): void {
  let element = document.head.querySelector('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
}

/** Keep the in-app document head aligned with the current page. */
export function applyShareMetaToDocument(
  pathname: string,
  hash: string,
  origin = window.location.origin,
): void {
  const page = resolveSharePage(pathname, hash)
  const pagePath = page.paths[0] ?? '/'
  const pageUrl = absoluteShareUrl(pagePath, origin)
  const imageUrl = absoluteShareImage(page, origin)

  const ogDescription =
    'ogDescription' in page && page.ogDescription
      ? page.ogDescription
      : page.description

  document.title = page.title
  upsertMeta('name', 'description', page.description)
  upsertCanonical(pageUrl)
  upsertMeta('property', 'og:title', page.title)
  upsertMeta('property', 'og:description', ogDescription)
  upsertMeta('property', 'og:type', 'website')
  upsertMeta('property', 'og:url', pageUrl)
  upsertMeta('property', 'og:image', imageUrl)
  upsertMeta('property', 'og:image:secure_url', imageUrl)
  upsertMeta('property', 'og:image:type', 'image/jpeg')
  upsertMeta('property', 'og:image:width', String(page.imageWidth))
  upsertMeta('property', 'og:image:height', String(page.imageHeight))
  upsertMeta('property', 'og:image:alt', page.imageAlt)
  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', page.title)
  upsertMeta('name', 'twitter:description', ogDescription)
  upsertMeta('name', 'twitter:image', imageUrl)
  upsertMeta('name', 'twitter:image:alt', page.imageAlt)
}
