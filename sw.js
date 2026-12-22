// Keeps the Family Hub kids' page opening offline after the first visit. Network first, so an update
// shows up the next time the tablet is online. The hub link (/exec, the Sheet) is NEVER cached: coins
// and chores must come fresh or not at all (the page keeps its own last-seen copy). Bump CACHE on change.
var CACHE = 'family-hub-v10';
var FILES = ['./', './index.html', './me.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('family-hub-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\/exec$/.test(u.pathname) || /[?&]fh=/.test(u.search)) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r;
  }).catch(function () { return caches.match(e.request, {ignoreSearch: true}).then(function (m) { return m || caches.match('./index.html'); }); }));
});
