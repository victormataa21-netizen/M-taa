const CACHE_NAME = 'mataa-cache-v5';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './logo.png'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  // Never cache Supabase or AI endpoints
  if (url.hostname.includes('supabase.co') || url.hostname.includes('groq.com')) return;

  e.respondWith(
    fetch(e.request).then((res) => {
      // Update cache with new network response
      if (res.ok && url.origin === location.origin) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
      }
      return res;
    }).catch(() => {
      // If network fails, serve from cache
      return caches.match(e.request);
    })
  );
});
