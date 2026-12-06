// MMH Social Pulse — service worker: mở được khi mạng yếu (giao diện lưu sẵn, luôn thử mạng trước).
// Không đụng Apps Script / Facebook / ảnh Meta. Đổi quy tắc ⇒ tăng V. Gỡ khẩn cấp: thay cả file bằng
// self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()));
const V = 'sp-v23';
const SHELL = ['./', './app.css?v=2.3', './app.js?v=2.3', './manifest.webmanifest', './icons/icon-192.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('sp-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url), scope = new URL(self.registration.scope).pathname;
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(scope) || u.pathname.indexOf('/tools/') >= 0) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(V).then((ca) => ca.put(r, c)); } return res; })
    .catch(() => caches.match(r).then((m) => m || (r.mode === 'navigate' ? caches.match('./') : undefined))));
});
