const CACHE = 'nasei-auditoria-v1';
const ARCHIVOS = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Instalación: cachear todos los archivos necesarios
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ARCHIVOS))
      .then(() => self.skipWaiting())
  );
});

// Activación: limpiar cachés antiguas si las hubiera
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch: responder siempre desde caché (offline first)
// Si no está en caché, intenta la red; si tampoco hay red, devuelve la app
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(response => {
        // Guardar en caché respuestas nuevas válidas
        if (response && response.status === 200) {
          const copia = response.clone();
          caches.open(CACHE).then(cache => cache.put(e.request, copia));
        }
        return response;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
