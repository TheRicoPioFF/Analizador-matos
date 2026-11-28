const CACHE_NAME = 'matos-tasador-v1';
const APP_FILES = ['./','./index.html','./manifest.webmanifest'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(APP_FILES))); self.skipWaiting(); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', event => {
  const req = event.request; const url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === self.location.origin) {
    event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => { const copy=res.clone(); caches.open(CACHE_NAME).then(c=>c.put(req,copy)); return res; }).catch(()=>caches.match('./index.html'))));
  } else if (url.hostname.includes('huggingface.co') || url.hostname.includes('cdn.jsdelivr.net') || url.hostname.includes('cdn-lfs')) {
    event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => { if(res.ok && res.type !== 'opaque'){ const copy=res.clone(); caches.open(CACHE_NAME).then(c=>c.put(req,copy)); } return res; })));
  }
});
