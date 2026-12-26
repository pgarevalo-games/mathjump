'use strict';

const CACHE_NAME = 'mathjump-v2';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css?v=2',
  './assets/favicon.png',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/mathjump-icon.png',
  './assets/icon-maskable-512.png',
  './js/i18n.js',
  './js/audio.js',
  './js/math-core.js',
  './js/math-primaria.js',
  './js/math-eso.js',
  './js/math.js',
  './js/sprites.js',
  './js/levels.js',
  './js/game.js?v=2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.all(PRECACHE_ASSETS.map((url) => cache.add(url).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('mathjump-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  const scopePath = new URL(self.registration.scope).pathname;
  if (!requestUrl.pathname.startsWith(scopePath)) return;
  if (requestUrl.pathname === '/assets/analytics.js') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(event.request, copy))
            .catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html').then((fallback) => fallback || caches.match('./'));
          }
          return Response.error();
        })
      )
  );
});
