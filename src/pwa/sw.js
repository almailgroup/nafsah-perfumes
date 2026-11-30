/*
 * The site's service worker, written to /sw.js by scripts/prerender.mjs with
 * this build's id in VERSION. It makes Nafsah an installable app that opens
 * without a connection:
 *
 * - Pages: the network first, so a deploy shows at once; offline, the copy
 *   kept when the page was last opened, else /offline.html.
 * - /assets/ (hashed by the build, never changed in place): kept on first use.
 * - Images, fonts, icons: served from the copy and refreshed behind it.
 *
 * Never: another site (WhatsApp, fonts elsewhere), the admin, or anything
 * but a GET.
 */
const VERSION = '__BUILD_ID__'
const PAGES = `nafsah-pages-${VERSION}`
const ASSETS = 'nafsah-assets'
const MEDIA = 'nafsah-media'
const OFFLINE = '/offline.html'
const PRECACHE = [OFFLINE, '/', '/manifest.webmanifest', '/icons/icon-192.png']
const MAX_ASSETS = 150

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('nafsah-pages-') && key !== PAGES).map((key) => caches.delete(key))))
      .then(() => trim(ASSETS, MAX_ASSETS))
      .then(() => self.clients.claim()),
  )
})

/** A copy of a response without its redirect history, which a page navigation may not be served with. */
async function clean(response) {
  if (!response || !response.redirected) return response
  const body = await response.blob()
  return new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers })
}

async function trim(name, max) {
  const cache = await caches.open(name)
  const keys = await cache.keys()
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)))
}

async function page(request) {
  const cache = await caches.open(PAGES)
  try {
    const fresh = await clean(await fetch(request))
    if (fresh.ok) cache.put(request, fresh.clone())
    return fresh
  } catch {
    const kept = (await cache.match(request, { ignoreSearch: true })) ?? (await caches.match(request, { ignoreSearch: true }))
    return (await clean(kept)) ?? (await cache.match(OFFLINE)) ?? Response.error()
  }
}

async function keptFirst(request) {
  const cache = await caches.open(ASSETS)
  const kept = await cache.match(request)
  if (kept) return kept
  const fresh = await fetch(request)
  if (fresh.ok) cache.put(request, fresh.clone())
  return fresh
}

async function refreshedBehind(request, event) {
  const cache = await caches.open(MEDIA)
  const kept = await cache.match(request)
  const fresh = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone())
      return response
    })
    .catch(() => null)
  if (kept) {
    event.waitUntil(fresh)
    return kept
  }
  return (await fresh) ?? Response.error()
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || url.pathname.startsWith('/admin')) return

  if (request.mode === 'navigate') {
    event.respondWith(page(request))
  } else if (url.pathname.startsWith('/assets/')) {
    event.respondWith(keptFirst(request))
  } else if (/\.(png|jpe?g|webp|avif|svg|woff2?|ico|webmanifest)$/.test(url.pathname)) {
    event.respondWith(refreshedBehind(request, event))
  }
})
