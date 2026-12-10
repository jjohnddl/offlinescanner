// Offline Service Worker for OmniScan Offline PWA
// Strategy: precache the app shell + local OCR engine assets on install,
// then cache-first with runtime caching so every asset fetched while online
// is available offline afterwards.
const CACHE_NAME = 'omniscan-offline-v2'

const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  // Local Tesseract OCR engine (no CDN dependencies)
  '/vendor/tesseract/worker.min.js',
  '/vendor/tesseract/tesseract-core-lstm.wasm.js',
  '/vendor/tesseract/tesseract-core-lstm.wasm',
  '/vendor/tessdata/eng.traineddata.gz'
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // Cache each asset individually so one missing file cannot fail the
      // whole install (e.g. vendor assets before `npm run build`).
      Promise.all(
        PRECACHE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)
        )
      )
    ).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key)
          }
        })
      )
    }).then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse
      }
      return fetch(request)
        .then((response) => {
          // Runtime-cache successful same-origin responses so they survive
          // the next offline session (hashed JS/CSS, OCR assets, pdf worker).
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          }
          return response
        })
        .catch(() => {
          // Offline and not cached: navigations fall back to the app shell.
          if (request.mode === 'navigate') {
            return caches.match('/index.html').then((page) => page || Response.error())
          }
          return Response.error()
        })
    })
  )
})
