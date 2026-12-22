// Annmi 記帳本：把畫面存在手機，沒網路也打得開。不會碰到帳務資料。
const V = 'ledger-2026-12-22-2';
const SHELL = ['./', 'chart.umd.min.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ledger-2') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname === 'cdn.jsdelivr.net') { // 字型
    e.respondWith(caches.open('ledger-font').then(async c => { const h = await c.match(r.url); if (h) return h; const n = await fetch(r); if (n.ok) c.put(r.url, n.clone()); return n; }));
    return;
  }
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') { // 先開手機裡的，背後更新給下次用
    const fresh = fetch(r.url.split('#')[0], { cache: 'no-cache' }).then(n => { if (n.ok) return caches.open(V).then(c => c.put('./', n.clone())).then(() => n); return n; });
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(caches.match('./').then(h => h || fresh));
    return;
  }
  e.respondWith(caches.match(r).then(h => h || fetch(r)));
});
