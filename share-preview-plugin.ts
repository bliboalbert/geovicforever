import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import type { Plugin, PreviewServer, ViteDevServer } from 'vite'

type SharePage = {
  id: string
  paths: string[]
  hashes: string[]
  title: string
  description: string
  ogDescription?: string
  image: string
  imageAlt: string
  imageWidth: number
  imageHeight: number
}

type SharePagesFile = {
  siteUrl: string
  pages: SharePage[]
}

function loadSharePages(root: string): SharePagesFile {
  return JSON.parse(
    readFileSync(resolve(root, 'src/data/share-pages.json'), 'utf8'),
  ) as SharePagesFile
}

function normalizePath(url: string): string {
  const path = url.split('?')[0]?.split('#')[0] ?? '/'
  if (!path || path === '/index.html') return '/'
  const trimmed = path.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

function pageForPath(sharePages: SharePagesFile, url: string): SharePage {
  const path = normalizePath(url)
  return (
    sharePages.pages.find((page) => page.paths.includes(path)) ??
    sharePages.pages[0]
  )
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
}

function replaceTag(
  html: string,
  pattern: RegExp,
  replacement: string,
): string {
  if (pattern.test(html)) return html.replace(pattern, replacement)
  return html.replace('</head>', `    ${replacement}\n  </head>`)
}

export function applyShareMeta(
  html: string,
  page: SharePage,
  siteUrl: string,
): string {
  const pagePath = page.paths[0] ?? '/'
  const pageUrl = pagePath === '/' ? `${siteUrl}/` : `${siteUrl}${pagePath}`
  const imageUrl = `${siteUrl}${page.image}`
  const title = escapeHtml(page.title)
  const description = escapeHtml(page.description)
  const ogDescription = escapeHtml(page.ogDescription ?? page.description)
  const imageAlt = escapeHtml(page.imageAlt)

  let next = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)

  next = replaceTag(
    next,
    /<meta\s+name="description"[\s\S]*?>/,
    `<meta name="description" content="${description}" />`,
  )
  next = replaceTag(
    next,
    /<link\s+rel="canonical"[\s\S]*?>/,
    `<link rel="canonical" href="${pageUrl}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+property="og:title"[\s\S]*?>/,
    `<meta property="og:title" content="${title}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+property="og:description"[\s\S]*?>/,
    `<meta property="og:description" content="${ogDescription}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+property="og:type"[\s\S]*?>/,
    `<meta property="og:type" content="website" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+property="og:url"[\s\S]*?>/,
    `<meta property="og:url" content="${pageUrl}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+property="og:image"[\s\S]*?>/,
    `<meta property="og:image" content="${imageUrl}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+property="og:image:secure_url"[\s\S]*?>/,
    `<meta property="og:image:secure_url" content="${imageUrl}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+property="og:image:type"[\s\S]*?>/,
    `<meta property="og:image:type" content="image/jpeg" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+property="og:image:width"[\s\S]*?>/,
    `<meta property="og:image:width" content="${page.imageWidth}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+property="og:image:height"[\s\S]*?>/,
    `<meta property="og:image:height" content="${page.imageHeight}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+property="og:image:alt"[\s\S]*?>/,
    `<meta property="og:image:alt" content="${imageAlt}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+name="twitter:card"[\s\S]*?>/,
    `<meta name="twitter:card" content="summary_large_image" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+name="twitter:title"[\s\S]*?>/,
    `<meta name="twitter:title" content="${title}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+name="twitter:description"[\s\S]*?>/,
    `<meta name="twitter:description" content="${ogDescription}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+name="twitter:image"[\s\S]*?>/,
    `<meta name="twitter:image" content="${imageUrl}" />`,
  )
  next = replaceTag(
    next,
    /<meta\s+name="twitter:image:alt"[\s\S]*?>/,
    `<meta name="twitter:image:alt" content="${imageAlt}" />`,
  )

  return next
}

function wantsHtml(url: string, accept: string | undefined): boolean {
  const path = normalizePath(url)
  if (path.includes('.')) return false
  if (!accept) return true
  return accept.includes('text/html') || accept.includes('*/*')
}

function attachHtmlMiddleware(
  server: ViteDevServer | PreviewServer,
  sharePages: SharePagesFile,
  readIndexHtml: () => string,
  transform?: (url: string, html: string) => Promise<string>,
) {
  server.middlewares.use(async (req, res, next) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next()
      if (!wantsHtml(req.url ?? '/', req.headers.accept)) return next()

      const url = req.url ?? '/'
      const page = pageForPath(sharePages, url)
      if (page.id === 'home') return next()

      let html = applyShareMeta(readIndexHtml(), page, sharePages.siteUrl)
      if (transform) html = await transform(url, html)

      res.statusCode = 200
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(html)
    } catch (error) {
      next(error)
    }
  })
}

export function sharePreviewPlugin(): Plugin {
  const root = process.cwd()
  const sharePages = loadSharePages(root)

  return {
    name: 'share-preview',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const page = pageForPath(
          sharePages,
          ctx.originalUrl ?? ctx.path ?? '/',
        )
        return applyShareMeta(html, page, sharePages.siteUrl)
      },
    },
    configureServer(server) {
      attachHtmlMiddleware(
        server,
        sharePages,
        () => readFileSync(resolve(root, 'index.html'), 'utf8'),
        (url, html) => server.transformIndexHtml(url, html),
      )
    },
    configurePreviewServer(server) {
      attachHtmlMiddleware(server, sharePages, () =>
        readFileSync(resolve(root, 'dist/index.html'), 'utf8'),
      )
    },
    closeBundle() {
      const builtHtml = readFileSync(resolve(root, 'dist/index.html'), 'utf8')

      for (const page of sharePages.pages) {
        if (page.id === 'home') continue
        for (const path of page.paths) {
          const slug = path.replace(/^\//, '')
          const file = resolve(root, 'dist', slug, 'index.html')
          mkdirSync(dirname(file), { recursive: true })
          writeFileSync(
            file,
            applyShareMeta(builtHtml, page, sharePages.siteUrl),
          )
        }
      }
    },
  }
}
