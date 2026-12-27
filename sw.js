const CACHE = 'mks-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'].map(f => new URL(f, self.location).href);
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mks-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Network first, so updates show at once. The cache is only for when you are offline.
self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !FILES.includes(url)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(url, copy))); }
    return res;
  }).catch(() => caches.match(url)));
});
