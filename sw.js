/* TARA-LETS! service worker: offline app + cached question files.
   Raise VERSION whenever you change index.html so phones load the new version. */
const VERSION = 'tara-1.3.0';
const DATA = 'tara-data';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== DATA).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const save = async (name, req) => { const res = await fetch(req); if (res.ok) { const c = await caches.open(name); if (name === DATA) await c.delete(req, { ignoreSearch: true }); await c.put(req, res.clone()); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const isBank = url.pathname.endsWith('.tsv');
  const net = save(isBank ? DATA : VERSION, req);
  if (url.pathname.endsWith('.json')) return e.respondWith(net.catch(async () => (await caches.match(req, { ignoreSearch: true })) || Response.error())); // app keeps its own instant copy
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const hit = await (await caches.open(isBank ? DATA : VERSION)).match(req, { ignoreSearch: req.mode === 'navigate' });
    if (!hit) return net.catch(async err => (await (await caches.open(DATA)).match(req, { ignoreSearch: true })) || Promise.reject(err));
        return hit; // open instantly from cache, update in the background
  })());
});
