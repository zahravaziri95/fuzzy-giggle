const CACHE_NAME = 'archikids-v1';
const ASSETS = [
  '.',
  'index.html',
  'styles.css',
  'app.js',
  'manifest.json'
];

// Install - cache files
self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

// Activate - cleanup
self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

// Fetch - serve cache first, then network fallback
self.addEventListener('fetch', (ev) => {
  ev.respondWith(
    caches.match(ev.request).then(r => r || fetch(ev.request).catch(() => {
      // fallback to root page for navigation requests
      if (ev.request.mode === 'navigate') return caches.match('index.html');
    }))
  );
});