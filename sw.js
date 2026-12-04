// Malik Cloth House service worker: makes the site installable and shows the last page if the connection drops.
// Pages are always loaded from the network first, so new updates appear straight away.
const V = 'mch-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => c.addAll(['/icon-192.png', '/icon-512.png', '/manifest.json']).catch(() => {})));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/sb/')) return;
  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r).then(res => { const copy = res.clone(); caches.open(V).then(c => c.put('/shell', copy)); return res; })
        .catch(() => caches.match('/shell').then(x => x || new Response('You are offline. Please check your internet connection and try again.', { status: 503, headers: { 'Content-Type': 'text/plain' } })))
    );
    return;
  }
  e.respondWith(caches.match(r).then(h => h || fetch(r)));
});
