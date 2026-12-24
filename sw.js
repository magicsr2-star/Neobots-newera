// NEOBOTS NEW ERA v130 — instalable y autoactualizable.
// Cada versión nueva sube el número de CACHE y los assets llevan el
// número en el nombre: al abrir con internet entra la versión nueva
// sola, sin borrar la app ni limpiar caché a mano. Nunca recarga a
// mitad de partida.
const CACHE = 'nb-shell-v130';
const FILES = ["index.html", "manifest.json", "icon.svg", "icon-192.svg", "icon-512.svg", "assets/v130-1.js", "assets/v130-2.js", "assets/v130-3.js", "assets/v130-4.js", "assets/v130-5.js", "assets/v130-6.js", "assets/v130-7.js", "assets/v130-8.js", "assets/v130-9.js"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => {
    const fresh = (f === 'index.html' || f === 'manifest.json');
    return c.add(new Request(f, {cache: fresh ? 'reload' : 'default'})).catch(() => {});
  }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.indexOf('nb-shell-') === 0 && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  const isShell = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/sw.js') || url.pathname.endsWith('/manifest.json');
  if (isShell) {
    e.respondWith(fetch(e.request).then((res) => {
      if (e.request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/')) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then((c) => c.put('index.html', copy)));
      }
      return res;
    }).catch(() => caches.match('index.html', {ignoreSearch:true})));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then((cached) => cached || fetch(e.request).then((res) => {
    const copy = res.clone();
    e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)));
    return res;
  })));
});
