/* TARA-LETS! service worker: cache-first shell, SWR JSON & instant TSV banks.
   Raise VERSION whenever you change index.html so devices pull the latest copy. */
const VERSION = 'tara-1.4.5';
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
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION && k !== DATA).map((k) => caches.delete(k)));
    await self.registration.navigationPreload?.enable().catch(() => {});
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  const isBank = url.pathname.endsWith('.tsv');
  const open = caches.open(isBank ? DATA : VERSION);

  const save = async (res) => {
    if (res && res.ok) {
      const c = await open;
      const copy = res.clone();
      if (isBank) await c.delete(req, { ignoreSearch: true });
      await c.put(req, copy);
    }
    return res;
  };

  // Version-hashed TSV question banks: strict cache-first, offline fallback to older copy
  if (isBank) {
    e.respondWith((async () => {
      const c = await open;
      const hit = await c.match(req);
      if (hit) return hit;
      return fetch(req)
        .then(save)
        .catch(async () => (await c.match(req, { ignoreSearch: true })) || Response.error());
    })());
    return;
  }

  // App shell & JSON: stale-while-revalidate with navigationPreload
  const net = (async () => save((await e.preloadResponse) || (await fetch(req))))();
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const c = await open;
    const hit = await c.match(req, { ignoreSearch: req.mode === 'navigate' });
    return hit || net.catch(async () => (req.mode === 'navigate' && (await c.match('index.html'))) || Response.error());
  })());
});
```[cite: 7]

Bump `VERSION` to `'tara-1.4.4'` so returning devices drop the old shell cache and load your updated `index.html` immediately[cite: 7]. After deploying, hard-refresh once (`Ctrl+Shift+R`) or tap **My Journey → Tools → Clear cache**[cite: 13].
