/* TARA-LETS! service worker: offline app + cached question files.
   Raise VERSION whenever you change index.html so phones load the new version. */
const VERSION = 'tara-1.1.2';
const DATA = 'tara-data';
const SHELL = ['./', 'index.html', 'promo.html', 'src/css/styles.css', 'src/js/app.js', 'tools/mnemonic-maker.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== DATA).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const save = async (name, req) => { const res = await fetch(req); if (res.ok) { const c = await caches.open(name); if (name === DATA) await c.delete(req, { ignoreSearch: true }); await c.put(req, res.clone()); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const isBank = url.pathname.endsWith('.tsv');
  const net = save(isBank ? DATA : VERSION, req);
  e.waitUntil(net.catch(() => undefined)); // offline fallback handled in respondWith
  e.respondWith((async () => {
    const hit = await (await caches.open(isBank ? DATA : VERSION)).match(req, { ignoreSearch: req.mode === 'navigate' });
    if (!hit) return net.catch(async err => (await (await caches.open(DATA)).match(req, { ignoreSearch: true })) || Promise.reject(err));
    if (isBank) return hit; // show saved questions now, refresh in the background
    const slow = new Promise(r => setTimeout(() => r(hit), 2000));
    return Promise.race([net.catch(() => hit), slow]);
  })());
});
