// 雲端寄杯：把畫面存在手機，打開更快。不會存任何客人資料。
const V = 'cup-2026-12-22-1';
const SHELL = ['./', 'staff/', 'qrcode.min.js', 'manifest.webmanifest', 'staff/manifest.webmanifest', 'apple-touch-icon.png', 'favicon-32.png', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cup-2') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname === 'cdn.jsdelivr.net') { e.respondWith(caches.open('cup-font').then(async c => { const h = await c.match(r.url); if (h) return h; const n = await fetch(r); if (n.ok) c.put(r.url, n.clone()); return n; })); return; }
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    const key = new URL(u.pathname.endsWith('/staff/') ? 'staff/' : './', self.registration.scope);
    if (u.pathname !== key.pathname) return;
    const fresh = fetch(key, { cache: 'no-cache' }).then(n => n.ok ? caches.open(V).then(c => c.put(key, n.clone())).then(() => n) : n);
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(caches.match(key).then(h => h || fresh));
    return;
  }
  e.respondWith(caches.match(r).then(h => h || fetch(r)));
});
