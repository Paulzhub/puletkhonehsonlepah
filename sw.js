/* Keeps the site's own files on the phone so it opens offline. Wishes are never stored here.
   Pages and scripts come from the network first, so an update shows on the next visit. */
const CACHE = 'puletkhonehsonlepah-3';
const FILES = ['./', 'css/site.css', 'js/theme.js', 'js/config.js', 'js/store.js', 'js/paper.js', 'js/opening.js', 'js/scene.js', 'js/app.js', 'js/touch.js', 'js/wishes.js', 'js/ink.js', 'js/goals.js', 'js/card.js', 'js/candle.js', 'js/lanterns.js', 'js/install.js', 'js/tour.js',
  'vendor/gsap.min.js', 'vendor/three.min.js', 'fonts/hind-400.woff2', 'fonts/hind-500.woff2', 'fonts/hind-600.woff2', 'fonts/marcellus-400.woff2',
  'manifest.webmanifest', 'icons/icon-192.png'];
/* Past occasions. Each one is kept whole in its own folder. */
const PAST = ['christmas-2026/'];
FILES.push('christmas-2026/', 'christmas-2026/css/site.css', 'christmas-2026/js/app.js', 'christmas-2026/js/candle.js', 'christmas-2026/js/card.js', 'christmas-2026/js/config.js', 'christmas-2026/js/goals.js', 'christmas-2026/js/ink.js', 'christmas-2026/js/lanterns.js', 'christmas-2026/js/memory.js', 'christmas-2026/js/nativity.js', 'christmas-2026/js/scene.js', 'christmas-2026/js/store.js', 'christmas-2026/js/theme.js', 'christmas-2026/js/tree-touch.js', 'christmas-2026/js/wishes.js', 'christmas-2026/art/nativity.webp', 'christmas-2026/art/nativity-order.png', 'christmas-2026/cover.jpg');
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('puletkhonehsonlepah-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const page = e.request.mode === 'navigate', past = PAST.find(p => u.href.startsWith(self.registration.scope + p)), key = page ? past || './' : e.request;
  const kept = () => caches.match(key, { ignoreSearch: true });
  if (/\/(vendor|fonts|icons|art)\//.test(u.pathname)) { e.respondWith(kept().then(r => r || fetch(e.request))); return; }
  e.respondWith((async () => {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 4000);   // a weak signal should not hold the page up
    try {
      const r = await fetch(u.href, { signal: stop.signal, cache: 'no-cache' });
      if (r.ok) { const c = await caches.open(CACHE); await c.put(key, r.clone()); }
      return r;
    } catch (err) { return (await kept()) || Response.error(); }
    finally { clearTimeout(t); }
  })());
});
