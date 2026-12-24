/* Guarda o app para uso offline quando hospedado em site próprio. */
const C = 'escores-uro-v10';
const F = ['./', './index.html', './scores.js', './app.js', './atlas.js', './manifest.json', './apple-touch-icon.png', './icon-512.png', './favicon.png', './img/u-hidronefrose.jpg', './img/u-cisto.jpg', './img/u-aml.jpg', './img/u-massa.jpg', './img/u-calculo.jpg', './img/u-juv.jpg', './img/u-prostata.jpg', './img/u-torcao.jpg', './img/u-varicocele.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request))); });
