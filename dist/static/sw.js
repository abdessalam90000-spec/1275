/* ==========================================================
   Service Worker — العمل دون اتصال + تخزين مؤقت
   ========================================================== */

const VERSION = 'v3.0.0'
const SHELL_CACHE = `shell-${VERSION}`
const DATA_CACHE = `data-${VERSION}`
const MEDIA_CACHE = `media-${VERSION}`

const SHELL_ASSETS = [
  '/',
  '/static/css/app.css',
  '/static/js/app.js',
  '/static/js/core.js',
  '/static/js/ui.js',
  '/static/js/pages/auth.js',
  '/static/js/pages/citizen.js',
  '/static/js/pages/chat.js',
  '/static/js/pages/content.js',
  '/static/js/pages/admin.js',
  '/static/manifest.webmanifest',
  '/static/icons/icon-192.png',
  '/static/icons/icon-512.png',
  '/static/offline.html',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(req, DATA_CACHE, 8000))
    return
  }
  if (url.pathname.startsWith('/static/')) {
    event.respondWith(cacheFirst(req, SHELL_CACHE))
    return
  }
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(SHELL_CACHE).then((c) => c.put(req, copy)).catch(() => {})
          return res
        })
        .catch(async () => (await caches.match(req)) || (await caches.match('/')) || caches.match('/static/offline.html'))
    )
  }
})

async function cacheFirst(req, cacheName) {
  const cached = await caches.match(req)
  if (cached) return cached
  try {
    const res = await fetch(req)
    if (res && res.status === 200) {
      const copy = res.clone()
      caches.open(cacheName).then((c) => c.put(req, copy)).catch(() => {})
    }
    return res
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'دون اتصال' }), {
      status: 503, headers: { 'content-type': 'application/json' },
    })
  }
}

async function networkFirst(req, cacheName, timeoutMs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(req, { signal: controller.signal })
    clearTimeout(timer)
    if (res && res.status === 200) {
      const copy = res.clone()
      caches.open(cacheName).then((c) => c.put(req, copy)).catch(() => {})
    }
    return res
  } catch {
    clearTimeout(timer)
    const cached = await caches.match(req)
    if (cached) return cached
    return new Response(JSON.stringify({ ok: false, error: 'لا يوجد اتصال ولا نسخة مخزنة', offline: true }), {
      status: 503, headers: { 'content-type': 'application/json' },
    })
  }
}

/* ------------------------------ الإشعارات ------------------------------ */

self.addEventListener('push', (event) => {
  let data = { title: 'استشارة الجزائر', body: 'لديك تحديث جديد' }
  try { data = { ...data, ...event.data.json() } } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/static/icons/icon-192.png',
      badge: '/static/icons/icon-96.png',
      dir: 'rtl',
      lang: 'ar',
      vibrate: [90, 40, 90],
      data: { url: data.url || '/#/' },
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/#/'
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) { client.navigate(url); return client.focus() }
      }
      return clients.openWindow(url)
    })
  )
})
