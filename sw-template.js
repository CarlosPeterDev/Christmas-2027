/* Merry Christmas 2027 service worker (generated into dist/sw.js at build time). */
const VERSION = '__VERSION__';
const CORE = `xmas27-core-${VERSION}`;
const RUNTIME = 'xmas27-runtime';
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CORE && k !== RUNTIME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(async () => (await caches.match('/index.html')) || (await caches.match('/offline.html')) || Response.error())
    );
    return;
  }

  // Files whose names do not change between versions (pages, skyshot, manifest) are fetched fresh first.
  const hashed = /\/assets\//.test(url.pathname) || /\/mediapipe\//.test(url.pathname) || /\.(woff2?|png|jpg|svg|wasm|binarypb|tflite|data)$/.test(url.pathname);
  if (!hashed) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(RUNTIME).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req, { ignoreVary: true }).then((hit) => hit || Response.error()))
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreVary: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(RUNTIME).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => (req.destination === 'document' ? caches.match('/offline.html') : Response.error()));
    })
  );
});
