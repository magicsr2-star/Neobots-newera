// NEOBOTS NEW ERA v125 — retira la caché vieja; el juego ya purga
// copias guardadas y no debe quedar un service worker sirviendo v1.
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.indexOf('neobots-') === 0 && k !== 'neobots-vault').map((k) => caches.delete(k)));
    await self.clients.claim();
    await self.registration.unregister();
  })());
});
self.addEventListener('fetch', () => {});
