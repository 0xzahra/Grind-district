// Grind District service worker: Web Push plus a public offline recovery screen and bounded static cache.
// A notification carries the Grind District shrimp icon and the white shrimp badge, and for reminders
// and updates a big picture (Zahra beside the message, drawn by /api/og?kind=note) with Open / Later keys.
const CACHE_PREFIX = 'gd-pwa-'
const CACHE_VERSION = CACHE_PREFIX + 'v1'
const RECOVERY = CACHE_VERSION + '-recovery'
const ASSETS = CACHE_VERSION + '-assets'
const OFFLINE_PATH = '/offline.html'
const MAX_ASSETS = 24
const MAX_BYTES = 2_500_000
// Only Vite fingerprinted files directly inside assets/. Not live prices, audio, avatars, user files,
// HTML, release.json, service-worker scripts or API responses. Never cache authenticated requests.
const fingerprinted = /^\/assets\/[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{8,}\.(?:js|css|woff2|woff|wasm)$/
const publicPages = new Set(['/', '/index.html', '/discover', '/discover.html', '/demo', '/demo.html',
  '/how-it-works', '/how-it-works.html', '/guide', '/resources', '/resources/index.html'])
async function primeRecovery() {
  try {
    const response = await fetch(OFFLINE_PATH, { cache: 'reload', credentials: 'omit' })
    if (response.ok && !response.redirected && response.headers.get('content-type')?.includes('text/html')) {
      await (await caches.open(RECOVERY)).put(OFFLINE_PATH, response)
    }
  } catch { /* Push must not fail merely because the optional offline cache is unavailable. */ }
}
self.addEventListener('install', (event) => event.waitUntil(primeRecovery().then(() => self.skipWaiting())))
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      for (const key of await caches.keys()) {
        if (key.startsWith(CACHE_PREFIX) && key !== RECOVERY && key !== ASSETS) await caches.delete(key)
      }
    } catch { /* Private browsing/storage restrictions should not break notifications. */ }
    await self.clients.claim()
  })())
})
async function recovery() {
  try {
    const cached = await (await caches.open(RECOVERY)).match(OFFLINE_PATH)
    if (cached) return cached
  } catch { /* A tiny built-in response still works if the cache was evicted. */ }
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Grind District · Reconnect</title><main><h1>Connection unavailable</h1><p>Reconnect to open the city. No online action is recorded here.</p><a href="/">Try again</a></main></html>', {
    status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}
async function navigate(request) {
  // Always fetch current public navigation HTML from the network. No stale app-shell boot,
  // no hidden session rehydration, and no release checker loops when a deploy changes.
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)
  try {
    const response = await fetch(request, { signal: controller.signal, cache: 'no-cache' })
    if ([502, 503, 504].includes(response.status)) return recovery()
    return response
  } catch { return recovery() } finally { clearTimeout(timeout) }
}
async function storeAsset(cache, request, response) {
  try {
    const length = Number(response.headers.get('content-length') || 0)
    if (response.status !== 200 || response.redirected || length <= 0 || length > MAX_BYTES ||
      !/\bimmutable\b/i.test(response.headers.get('cache-control') || '') ||
      /private|no-store/i.test(response.headers.get('cache-control') || '')) return
    await cache.put(request, response)
    const keys = await cache.keys()
    for (const oldest of keys.slice(0, Math.max(0, keys.length - MAX_ASSETS))) await cache.delete(oldest)
  } catch { /* Low storage, quota, or cache errors fall back to normal networking. */ }
}
async function staticAsset(event) {
  const request = event.request
  let cache
  try {
    cache = await caches.open(ASSETS)
    const hit = await cache.match(request)
    if (hit) return hit
  } catch { /* Caching is optional. */ }
  const response = await fetch(request)
  if (cache) event.waitUntil(storeAsset(cache, request, response.clone()))
  return response
}
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
    request.headers.has('authorization') || request.headers.has('range')) return
  // Unknown, authenticated, certificate, API and wallet routes retain their original network behaviour.
  if (request.mode === 'navigate' && publicPages.has(url.pathname) && !url.search) {
    event.respondWith(navigate(request))
  } else if (!url.search && fingerprinted.test(url.pathname) &&
    ['script', 'style', 'font', ''].includes(request.destination) && request.cache !== 'no-store') {
    event.respondWith(staticAsset(event))
  }
})
self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data ? e.data.json() : {} } catch { d = { body: e.data ? e.data.text() : '' } }
  const options = {
    body: d.body || '',
    // Resolve locally so both www and alternate/preview origins load the real logo.
    // Ignore obsolete portrait or cross-origin payload icons; Android otherwise falls back to the site initial.
    icon: new URL('/icons/notification-shrimp-v3.png', self.location.origin).href,
    badge: new URL('/icons/badge-96.png', self.location.origin).href,
    tag: d.tag || 'gd',
    renotify: d.tag !== 'reminder',
    timestamp: Date.now(),
    vibrate: [80, 40, 80],
    data: { url: d.url || '/' },
    actions: [{ action: 'open', title: d.cta || 'Open' }, { action: 'later', title: 'Later' }],
  }
  if (typeof d.image === 'string') {
    // Old queued reminders may still contain the cached capped portrait.
    // Version only our own note artwork; leave other image URLs untouched.
    try {
      const image = new URL(d.image, self.location.origin)
      if ((image.origin === self.location.origin || image.origin === 'https://www.grinddistrict.app') &&
          image.pathname === '/api/og' && image.searchParams.get('kind') === 'note') {
        image.searchParams.set('v', 'mentor3')
        options.image = image.href
      } else options.image = d.image
    } catch { /* Ignore malformed artwork URLs; the text notification still works. */ }
  }
  e.waitUntil(self.registration.showNotification(d.title || 'Grind District', options))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  if (e.action === 'later') return
  const url = (e.notification.data && e.notification.data.url) || '/'
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) if ('focus' in c) { c.postMessage({ type: 'gd-open', url }); return c.focus() }
    return self.clients.openWindow(url)
  }))
})
