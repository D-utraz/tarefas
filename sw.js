// Cache do app, SDK do Firebase e fontes.
// Tráfego do Firestore/Auth não é interceptado.
const CACHE = 'tarefas-v4';
const ok = u =>
  u.origin === location.origin ||
  u.href.startsWith('https://www.gstatic.com/firebasejs/') ||
  /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c =>
    c.addAll(['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'])
  ));
});

self.addEventListener('activate', e =>
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
);

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !ok(u)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request)
      .then(r => {
        if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
        return r;
      })
      .catch(() => hit);
    return hit || net;
  }));
});
