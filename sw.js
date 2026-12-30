const CACHE_NAME = 'alifplus-web-audit1';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/alifbo.html',
  '/konverter.html',
  '/hujjatlar.html',
  '/mashq.html',
  '/ilovalar.html',
  '/ishonch.html',
  '/icon.png',
  '/manifest.webmanifest',
  '/core/alif-core.js?v=audit1',
  '/web/converter.css?v=20261122j',
  '/web/scroll-fx.css?v=20261220c',
  '/web/scroll-fx.js?v=20261220c',
  '/web/theme-variants.css?v=20261220c',
  '/web/theme-variants.js?v=audit1',
  '/web/docs-generator.js?v=9',
  '/web/clipboard.js?v=1',
  '/web/converter.js?v=20261220',
  '/web/smart-engine.js?v=audit1',
  '/web/data/language-profile.json?v=3',
  '/web/data/foreign-places.json?v=1',
  '/web/data/reviewed-roots.json?v=1',
  '/web/data/uzbek_lexicon.txt',
  '/web/data/english_reject.txt',
  '/web/data/suffixes.json',
  '/web/vendor/jszip.min.js',
  '/web/vendor/pdf.min.mjs',
  '/web/vendor/pdf.worker.min.mjs',
  '/web/converter-ui.js?v=audit1',
  '/web/konverter-pro.js?v=audit1',
  '/web/trainer.js?v=20261220c',
  '/web/share-card.js?v=20261220c',
  '/web/nav-drawer.js?v=20261122j',
  '/web/telegram-compat.js?v=20261122j'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // HTML sahifalar uchun Network-First (har doim yangi versiya, oflaynda kesh)
  if (event.request.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(event.request)
        .then((resp) => {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          return resp;
        })
        .catch(() => caches.match(event.request).then((r) => r || caches.match('/index.html')))
    );
    return;
  }

  // Statik resurslar uchun Stale-While-Revalidate
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const netFetch = fetch(event.request)
        .then((resp) => {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return resp;
        })
        .catch(() => cached);
      return cached || netFetch;
    })
  );
});
