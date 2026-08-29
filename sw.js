// Service worker mínimo: cachea el shell de la app para que abra rápido
// y no falle si por un instante no hay señal. Los datos (menú, recetas)
// siempre se piden en vivo al Google Sheet, nunca se guardan acá.

const CACHE_NAME = 'pizarra-semana-v2';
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
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request);
    })
  );
});
