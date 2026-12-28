/* TARA-LETS! service worker: instant cache-first shell & hashed TSV banks.
   Raise VERSION whenever you change index.html so devices pull the latest copy. */
const VERSION = 'tara-1.4.0';
const DATA = 'tara-data';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== DATA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  const isBank = url.pathname.endsWith('.tsv');
  const isJson = url.pathname.endsWith('.json');

  // Manifest & syllabus JSON: network-first with instant offline cache fallback
  if (isJson) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            e.waitUntil(caches.open(VERSION).then((c) => c.put(req, copy)));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // Version-hashed TSV question banks: strict cache-first (instant return, zero background refetch)
  if (isBank) {
    e.respondWith((async () => {
      const cache = await caches.open(DATA);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) {
        const copy = res.clone();
        e.waitUntil(cache.delete(req, { ignoreSearch: true }).then(() => cache.put(req, copy)));
      }
      return res;
    })());
    return;
  }

  // App shell (index.html, icons, manifest): cache-first with silent non-blocking background update
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (hit) {
      e.waitUntil(fetch(req).then((res) => { if (res.ok) return cache.put(req, res); }).catch(() => {}));
      return hit;
    }
    const res = await fetch(req);
    if (res.ok) {
      const copy = res.clone();
      e.waitUntil(cache.put(req, copy));
    }
    return res;
  })());
});
