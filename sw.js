const CACHE = 'roshvex-bg-v6';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png',
  './rifle.glb',
  './rifle_416_carbine_realistic.glb',
  './rifle_ak_wood_realistic.glb',
  './drone.glb'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* Network-first for HTML/JSON so updates appear immediately; cache fallback for offline */
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  const isModel = /\.(glb|png|jpg)$/i.test(url.pathname);
  if (isModel) {
    event.respondWith(caches.match(event.request).then(c => c || fetch(event.request)));
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
