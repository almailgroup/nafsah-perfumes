/*
 * After `vite build`: write every page's words into its HTML.
 *
 * 1. Builds src/entry-server.jsx for Node (into .ssr/, removed at the end).
 * 2. For each page (src/seo/seo.js): takes its built HTML (a route's own, or
 *    the shop's for a collection or product), renders the page into
 *    <div id="root">, and sets its <head>: title, description, canonical,
 *    Open Graph, Twitter and JSON-LD.
 * 3. Writes /sitemap.xml, /robots.txt and a picture for each product that
 *    has no photograph yet (/images/products/<id>.svg).
 *
 * The browser renders the app over this markup (src/main.jsx), so what a
 * visitor uses is unchanged; search engines and link previews read the page
 * without running JavaScript.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
const ssrDir = resolve(root, '.ssr')

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
// JSON inside <script>: no "</script>" or "<!--" can close or confuse it.
const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c')

async function loadRenderer() {
  await build({
    root,
    logLevel: 'warn',
    build: {
      ssr: 'src/entry-server.jsx',
      outDir: ssrDir,
      emptyOutDir: true,
      copyPublicDir: false,
      rollupOptions: { input: resolve(root, 'src/entry-server.jsx'), output: { entryFileNames: 'entry-server.mjs' } },
    },
  })
  return import(pathToFileURL(resolve(ssrDir, 'entry-server.mjs')).href)
}

/**
 * The Latin text face (Open Sans), fetched with the page rather than once the
 * stylesheet asks for it: the page is painted from its HTML before the app
 * runs, and text set first in a fallback face and then in Open Sans reflows.
 */
function fontPreloads() {
  return readdirSync(resolve(dist, 'assets'))
    .filter((file) => /^open-sans-latin-wght-normal-.*\.woff2$/.test(file))
    .map((file) => `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />`)
}

/** The app's tags (manifest, home-screen name and colours), on every page. */
const APP_TAGS = [
  '<link rel="manifest" href="/manifest.webmanifest" />',
  '<meta name="mobile-web-app-capable" content="yes" />',
  '<meta name="apple-mobile-web-app-capable" content="yes" />',
  '<meta name="apple-mobile-web-app-title" content="NAFSAH" />',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default" />',
]

function headTags(page, preloads = []) {
  const tags = [
    ...preloads,
    ...APP_TAGS,
    `<link rel="canonical" href="${escapeHtml(page.canonical)}" />`,
    `<meta property="og:site_name" content="Nafsah Perfumes" />`,
    `<meta property="og:type" content="${page.type === 'product' ? 'product' : 'website'}" />`,
    `<meta property="og:title" content="${escapeHtml(page.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(page.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(page.canonical)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:locale:alternate" content="ar_KW" />`,
    `<meta property="og:image" content="${escapeHtml(page.image.url)}" />`,
  ]
  if (page.image.width) {
    tags.push(
      `<meta property="og:image:width" content="${page.image.width}" />`,
      `<meta property="og:image:height" content="${page.image.height}" />`,
    )
  }
  tags.push(`<meta property="og:image:alt" content="${escapeHtml(page.image.alt)}" />`)
  if (page.price) {
    tags.push(
      `<meta property="product:price:amount" content="${page.price.amount}" />`,
      `<meta property="product:price:currency" content="${page.price.currency}" />`,
    )
  }
  tags.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(page.image.url)}" />`,
  )
  if (page.jsonLd.length) {
    const graph = { '@context': 'https://schema.org', '@graph': page.jsonLd }
    tags.push(`<script type="application/ld+json">${safeJson(graph)}</script>`)
  }
  return tags.map((tag) => `    ${tag}`).join('\n')
}

function fillPage(template, page, markup, preloads) {
  let html = template
  const title = `<title>${escapeHtml(page.title)}</title>`
  if (!/<title>[\s\S]*?<\/title>/.test(html)) throw new Error(`${page.path}: template has no <title>`)
  html = html.replace(/<title>[\s\S]*?<\/title>/, title)
  const description = `<meta name="description" content="${escapeHtml(page.description)}" />`
  if (/<meta\s+name="description"[\s\S]*?\/>/.test(html)) {
    html = html.replace(/<meta\s+name="description"[\s\S]*?\/>/, description)
  } else {
    html = html.replace('</head>', `    ${description}\n  </head>`)
  }
  html = html.replace('</head>', `${headTags(page, preloads)}\n  </head>`)
  if (!html.includes('<div id="root"></div>')) throw new Error(`${page.path}: template has no empty #root`)
  return html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`)
}

function sitemap(pages) {
  const today = new Date().toISOString().slice(0, 10)
  // The pages worth finding: not the account or order-tracking forms, nor
  // /shop, which Shop All supersedes.
  const skip = new Set(['/account', '/track-order', '/shop', '/wishlist'])
  const priority = (page) =>
    page.path === '/' ? '1.0' : page.path.startsWith('/collections/') ? '0.8' : page.type === 'product' ? '0.7' : '0.5'
  const urls = pages
    .filter((page) => !skip.has(page.path))
    .map(
      (page) =>
        `  <url>\n    <loc>${escapeHtml(page.canonical)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority(page)}</priority>\n  </url>`,
    )
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

const robots = (origin) =>
  ['User-agent: *', 'Allow: /', 'Disallow: /admin/', '', `Sitemap: ${origin}/sitemap.xml`, ''].join('\n')

async function main() {
  if (!existsSync(resolve(dist, 'index.html'))) throw new Error('Run vite build first: dist/index.html is missing.')
  const { render, seoPages, productImageSvg, PRODUCT_IMAGES, ORIGIN } = await loadRenderer()
  const pages = seoPages()
  const templates = new Map()
  const template = (entry) => {
    if (!templates.has(entry)) templates.set(entry, readFileSync(resolve(dist, entry), 'utf8'))
    return templates.get(entry)
  }

  const preloads = fontPreloads()
  if (!preloads.length) throw new Error('The Open Sans font file is missing from dist/assets.')
  for (const page of pages) {
    const html = fillPage(template(page.template), page, render(page.path), preloads)
    const file = page.path === '/' ? resolve(dist, 'index.html') : resolve(dist, `.${page.path}`, 'index.html')
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, html)
  }

  // Pictures for products with no photograph, named in their structured data.
  mkdirSync(resolve(dist, 'images/products'), { recursive: true })
  for (const product of PRODUCT_IMAGES) {
    writeFileSync(resolve(dist, `images/products/${product.id}.svg`), productImageSvg(product))
  }

  // The service worker, stamped with this build, and the app's tags on the
  // not-found page too (it is not prerendered).
  const build = Date.now().toString(36)
  writeFileSync(resolve(dist, 'sw.js'), readFileSync(resolve(root, 'src/pwa/sw.js'), 'utf8').replace('__BUILD_ID__', build))
  const notFound = resolve(dist, '404.html')
  if (existsSync(notFound)) {
    writeFileSync(notFound, readFileSync(notFound, 'utf8').replace('</head>', `${APP_TAGS.map((tag) => `    ${tag}`).join('\n')}\n  </head>`))
  }

  writeFileSync(resolve(dist, 'sitemap.xml'), sitemap(pages))
  writeFileSync(resolve(dist, 'robots.txt'), robots(ORIGIN))
  rmSync(ssrDir, { recursive: true, force: true })
  console.log(`prerendered ${pages.length} pages, sitemap.xml and robots.txt`)
}

main().catch((error) => {
  rmSync(ssrDir, { recursive: true, force: true })
  console.error(error)
  process.exit(1)
})
