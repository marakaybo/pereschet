// Сайт общий с «Журналом» (marakaybo.github.io): чужие кэши не трогать, только свои pereschet-v*.
// Офлайн: приложение и список товаров лежат в кэше телефона.
// Приложение — из кэша, обновляется в фоне; catalog.json — сначала из сети, без сети — из кэша.
const CACHE = 'pereschet-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'catalog.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pereschet-v') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isCat = new URL(req.url).pathname.endsWith('catalog.json');
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = isCat ? 'catalog.json' : req;
    const hit = await c.match(key, {ignoreSearch: true});
    const net = fetch(req).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    if (isCat) return net.catch(() => hit || Response.error());
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
