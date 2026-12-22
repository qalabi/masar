/* service worker عام: صفحات الشبكة أولًا، والملفات الثابتة كاش ثم تحديث بالخلفية. بيانات JSON دايمًا من الشبكة أولًا. */
const VER = 'v10';
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(['./']).catch(() => null)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\.(mp4|webm)$/i.test(u.pathname)) return;
  const fresh = r.mode === 'navigate' || /\.json$/i.test(u.pathname);
  const put = res => { if (res && res.ok) { const cp = res.clone(); caches.open(VER).then(c => c.put(r, cp)); } return res; };
  if (fresh) { e.respondWith(fetch(r).then(put).catch(() => caches.match(r).then(m => m || caches.match('./')))); return; }
  e.respondWith(caches.match(r).then(m => { const n = fetch(r).then(put).catch(() => m); return m || n; }));
});
