const CACHE = 'kotoba-offline-20270101-v2';
const ROOT = new URL('./', self.location.href);
const PATHS = [
  './','./index.html','./style.css?v=12','./collections.js?v=3',
  './notebook.js?v=4','./app.js?v=13','./pwa.js','./manifest.webmanifest',
  './icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png',
  './mondai/','./mondai/index.html','./mondai/app.js','./mondai/data.js'
];
const urls = new Set(PATHS.map(path => new URL(path, ROOT).href));
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !urls.has(req.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') {
      try { return await fetch(req); } catch { return await cache.match(req.url) || Response.error(); }
    }
    return await cache.match(req.url) || fetch(req);
  })());
});
