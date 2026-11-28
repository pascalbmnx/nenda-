const CACHE_NAME = 'nenda-tz-v1';

const APP_SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/css/main.css',
  '/css/design-system.css',
  '/css/themes.css',
  '/css/components.css',
  '/css/animations.css',
  '/css/responsive.css',
  '/js/app.js',
  '/js/router.js',
  '/js/data/i18n.js',
  '/js/data/destinations.js',
  '/js/data/operators.js',
  '/js/data/buses.js',
  '/js/data/routes.js',
  '/js/services/storage.js',
  '/js/services/search.js',
  '/js/services/booking.js',
  '/js/services/tracking.js',
  '/js/components/icons.js',
  '/js/components/navbar.js',
  '/js/components/bus-animation.js',
  '/js/components/destination-picker.js',
  '/js/components/seat-selector.js',
  '/js/components/ticket.js',
  '/js/components/notifications.js',
  '/js/components/footer.js',
  '/js/pages/home.js',
  '/js/pages/search.js',
  '/js/pages/booking.js',
  '/js/pages/tickets.js',
  '/js/pages/tracking.js',
  '/js/pages/routes.js',
  '/js/pages/help.js',
  '/js/pages/profile.js',
  '/assets/icons/icon.svg',
  '/assets/icons/pwa-192x192.png',
  '/assets/icons/pwa-512x512.png',
  '/assets/icons/apple-touch-icon.png',
  '/src/assets/images/hero_tanzania_coach_1795850006430.jpg',
  '/src/assets/images/dest_dar_es_salaam_1795850007795.jpg',
  '/src/assets/images/dest_arusha_1795850007041.jpg',
  '/src/assets/images/dest_mwanza_1795850007843.jpg',
  '/src/assets/images/dest_mbeya_1795850008594.jpg',
  '/src/assets/images/bus_vip_interior_1795850008429.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        APP_SHELL_ASSETS.map((url) =>
          cache.add(url).catch(() => null)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Navigation requests fall back to cached index.html when offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Same-origin static assets: Cache first, update in background
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
    return;
  }

  // External CDN assets (fonts, Leaflet tiles/scripts, QR/PDF): Network first, fallback to cache
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && (response.status === 200 || response.type === 'opaque')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
