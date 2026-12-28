/* TARA-LETS! service worker. Raise VERSION whenever you change index.html. */
const VERSION = 'tara-1.4.2';
const DATA = 'tara-data';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter((k) => k !== VERSION && k !== DATA).map((k) => caches.delete(k)));
  await self.registration.navigationPreload?.enable();
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const bank = url.pathname.endsWith('.tsv');
  const open = caches.open(bank ? DATA : VERSION);
  const save = async (res) => {
    if (res && res.ok) {
      const c = await open, copy = res.clone();
      if (bank) await c.delete(req, { ignoreSearch: true }); // drop the older version of this topic
      await c.put(req, copy);
    }
    return res;
  };
  if (bank) {
    return e.respondWith((async () => {
      const c = await open, hit = await c.match(req);
      if (hit) return hit;
      // an older copy is used only when offline, so edited questions still update
      return fetch(req).then(save).catch(async () => (await c.match(req, { ignoreSearch: true })) || Response.error());
    })());
  }
  const net = (async () => save((await e.preloadResponse) || (await fetch(req))))();
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const c = await open;
    const hit = await c.match(req, { ignoreSearch: req.mode === 'navigate' });
    return hit || net.catch(async () => (req.mode === 'navigate' && (await c.match('index.html'))) || Response.error());
  })());
});
