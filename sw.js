/* Keeps the site's own files on the phone so it opens offline. Wishes are never stored here.
   The site opens from these files at once, whatever the signal. A new version is fetched quietly while it is open and shows on
   the visit after. That only happens when the number below changes, so raise it with every change to the site. */
const CACHE = 'puletkhonehsonlepah-16';
const FILES = ['./', 'css/site.css', 'js/now.js', 'js/theme.js', 'js/config.js', 'js/store.js', 'js/names.js', 'js/paper.js', 'js/scene.js', 'js/app.js', 'js/touch.js', 'js/wishes.js', 'js/ink.js', 'js/home.js', 'js/card.js', 'js/lanterns.js', 'js/install.js', 'js/tour.js',
  'vendor/gsap.min.js', 'vendor/three.min.js', 'fonts/hind-400.woff2', 'fonts/hind-500.woff2', 'fonts/hind-600.woff2', 'fonts/marcellus-400.woff2',
  'manifest.webmanifest', 'icons/icon-192.png'];
/* Occasions, the one that is on and the past ones. Each has its own folder.
   Only the newest one's files are listed here. A past one is kept on the phone when someone opens it. */
const OWN = ['new-year-2027/', 'christmas-2026/'];
FILES.push('new-year-2027/', 'new-year-2027/css/site.css', 'new-year-2027/js/app.js', 'new-year-2027/js/card.js', 'new-year-2027/js/config.js', 'new-year-2027/js/goals.js', 'new-year-2027/js/ink.js', 'new-year-2027/js/install.js', 'new-year-2027/js/lanterns.js', 'new-year-2027/js/names.js', 'new-year-2027/js/opening.js', 'new-year-2027/js/paper.js', 'new-year-2027/js/scene.js', 'new-year-2027/js/store.js', 'new-year-2027/js/theme.js', 'new-year-2027/js/touch.js', 'new-year-2027/js/tour.js', 'new-year-2027/js/wishes.js');
/* 'no-cache' asks whether a file has changed, so one that has not is not downloaded again.
   Files that arrived stay, so if the signal goes, the next visit carries on from there. */
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(FILES.map(async f => {
    if (await c.match(f)) return;
    const r = await fetch(f, { cache: 'no-cache' });
    if (!r.ok) throw new Error(f + ' answered ' + r.status);
    await c.put(f, r);
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('puletkhonehsonlepah-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), home = self.registration.scope;
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(home)) return;
  let key = e.request;
  if (e.request.mode === 'navigate') {
    const at = (u.origin + u.pathname).slice(home.length).replace(/index\.html$/, '');
    if (at && !OWN.includes(at)) return;                 // not one of the site's pages
    key = at || './';
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE), kept = await c.match(key, { ignoreSearch: true });
    if (kept) return kept;
    const r = await fetch(u.href, { cache: 'no-cache' });
    if (r.ok) e.waitUntil(c.put(key, r.clone()).catch(() => {}));
    return r;
  })());
});
