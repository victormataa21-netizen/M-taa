// M@TAA ONE service worker: offline-first app shell.
//  - App shell + all JS modules are pre-cached, so the app opens offline.
//  - Same-origin files: stale-while-revalidate (fast, and updates in the background).
//  - The Supabase JS library from jsDelivr is cached after the first load.
//  - Supabase API, Edge Functions, Storage and any other cross-origin request are NEVER cached by this worker
//    (user data is cached by the app in IndexedDB, scoped per user).
// Bump VERSION whenever shipped files change so clients pick up the new shell.
const VERSION = 'mataa-one-v1.8.0';
const SHELL = `${VERSION}-shell`;
const LIB = `${VERSION}-lib`;

const SHELL_FILES = [
  './', 'index.html', 'manifest.json',
  'css/main.css', 'css/components.css', 'css/dashboard.css', 'css/responsive.css',
  'assets/fonts/mataa-glyphs.woff',
  'assets/icons/logo.svg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/favicon-32.png', 'assets/icons/apple-touch-icon.png',
  'js/app.js', 'js/config.js', 'js/supabase.js', 'js/auth.js', 'js/router.js', 'js/database.js', 'js/util.js', 'js/ui.js', 'js/charts.js',
  'js/lib/logic.js', 'js/dashboard.js', 'js/analytics.js', 'js/simulator.js', 'js/knowledge.js', 'js/resources.js',
  'js/assistant.js', 'js/image-studio.js', 'js/settings.js', 'js/ai-service.js', 'js/image-service.js', 'js/planner.js', 'js/notifier.js', 'js/telegram.js', 'js/audio.js', 'js/wellness.js', 'js/sounds.js', 'js/life.js', 'js/media.js', 'js/vault.js', 'js/vault-session.js', 'js/voice.js', 'js/messages.js', 'js/memes.js', 'js/avatar.js', 'js/adventures.js', 'js/compat.js', 'js/connect.js', 'js/tour.js', 'js/lib/fun.js', 'js/lib/e2ee.js', 'js/lib/mind.js', 'js/lib/life.js', 'js/lib/crypto.js', 'js/lib/media.js',
];
const SUPABASE_LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL);
    // addAll is atomic: if any file is missing the install fails loudly instead of caching a broken shell.
    await shell.addAll(SHELL_FILES.map((f) => new Request(f, { cache: 'reload' })));
    try { await (await caches.open(LIB)).add(new Request(SUPABASE_LIB, { mode: 'cors' })); } catch { /* cached on first real use instead */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (!key.startsWith(VERSION)) await caches.delete(key);
    await self.clients.claim();
  })());
});

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch: false });
  const network = fetch(request).then((res) => {
    if (res && res.ok && (res.type === 'basic' || res.type === 'cors')) cache.put(request, res.clone());
    return res;
  }).catch(() => null);
  return cached || (await network) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    // Navigation requests: serve the cached shell when offline.
    if (req.mode === 'navigate') {
      event.respondWith((async () => {
        try { return await fetch(req); } catch { return (await caches.match('index.html')) || (await caches.match('./')) || Response.error(); }
      })());
      return;
    }
    event.respondWith(staleWhileRevalidate(req, SHELL));
    return;
  }

  if (url.href === SUPABASE_LIB || (url.origin === 'https://cdn.jsdelivr.net' && url.pathname.startsWith('/npm/@supabase/'))) {
    event.respondWith(staleWhileRevalidate(req, LIB));
  }
  // everything else (Supabase API, functions, storage, image providers) goes straight to the network
});
