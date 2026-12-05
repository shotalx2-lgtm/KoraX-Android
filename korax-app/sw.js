const C = 'kx6';
const A = [
  'index.html', 'config.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png',
  'sounds/card.mp3', 'sounds/cheer.mp3', 'sounds/ft.mp3', 'sounds/goal.mp3',
  'sounds/ht.mp3', 'sounds/kickoff.mp3', 'sounds/news.mp3', 'sounds/notif.mp3',
  'sounds/penalty.mp3', 'sounds/second.mp3', 'sounds/sub.mp3', 'sounds/var.mp3'
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(C);
    await cache.addAll(A);
    try { await cache.add('./'); } catch (_) {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('kx') && key !== C).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(C).then(cache => cache.put(event.request, copy));
    }
    return response;
  })));
});
