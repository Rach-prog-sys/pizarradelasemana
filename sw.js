// Service worker: prioriza siempre traer la versión más nueva de internet.
// El caché queda solo como respaldo para cuando no hay señal — así no hace
// falta acordarse de "subir la versión del caché" cada vez que se actualiza
// la app (eso fue justo lo que causó que index.html se quedara viejo antes).
// Los datos (menú, recetas) siempre se piden en vivo al Google Sheet, nunca
// se guardan acá.

const CACHE_NAME = 'pizarra-semana-v3';
const SHELL_FILES = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;
  // nunca cachear los pedidos al Google Apps Script: siempre deben ir a buscar datos frescos
  if (url.includes('script.google.com')) return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // si hay internet, usamos siempre lo que venga de la red (fresco),
        // y de paso guardamos una copia por si en algún momento no hay señal
        const copy = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return networkResponse;
      })
      .catch(() => caches.match(event.request)) // sin señal: usamos lo último que quedó guardado
  );
});
