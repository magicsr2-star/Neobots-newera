// NEOBOTS NEW ERA — service worker para jugar sin internet.
// v1: guarda el juego en caché en la primera visita con internet.
// Cuando se sube una versión nueva, el navegador la descarga en segundo
// plano y la aplica al abrir el juego la próxima vez (nunca a mitad de partida).
const CACHE = 'neobots-v1';
const FILES = ['index.html', 'manifest.json', 'icon.svg', 'assets/assets-1.js', 'assets/assets-2.js', 'assets/assets-3.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match('index.html'));
    })
  );
});
