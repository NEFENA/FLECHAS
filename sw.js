'use strict';

// Caché exclusiva de Arrow Stace.
const ROOT = self.registration.scope;
const PREFIX = 'arrow-stace-offline:' + ROOT + ':';
const CACHE = PREFIX + '1';

const INDEX = new URL('index.html', ROOT).href;
const ICON = new URL('icono.png?v=3', ROOT).href;

// Instalación del Service Worker.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);

    await cache.add(
      new Request(INDEX, {cache: 'reload'})
    );

    // Si falta el icono, el juego seguirá funcionando.
    try {
      await cache.add(
        new Request(ICON, {cache: 'reload'})
      );
    } catch (error) {
      console.warn('Icono aún no disponible:', error);
    }

    await self.skipWaiting();
  })());
});

// Activación y limpieza de cachés anteriores.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) {
        await caches.delete(key);
      }
    }

    await self.clients.claim();
  })());
});

// Funcionamiento con y sin conexión a internet.
self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (
    url.origin !== self.location.origin ||
    !url.href.startsWith(ROOT)
  ) return;

  const isPage = request.mode === 'navigate' &&
    (
      url.pathname === new URL(ROOT).pathname ||
      url.pathname === new URL(INDEX).pathname
    );

  const isIcon = url.pathname === new URL(ICON).pathname;

  if (!isPage && !isIcon) return;

  const key = isPage ? INDEX : ICON;

  // Priorizar la versión más reciente cuando hay internet.
  // Utilizar la copia almacenada cuando no hay conexión.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);

    try {
      const response = await fetch(request, {
        cache: 'no-cache'
      });

      if (response.ok) {
        try {
          await cache.put(key, response.clone());
        } catch (_) {}

        return response;
      }

      if (response.status < 500) return response;

      return (await cache.match(key)) || response;

    } catch (error) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
