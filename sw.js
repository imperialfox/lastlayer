/* Lastlayer offline support (Suki 2.42's service worker, the same approach as Vocal Sessions).

   The app is index.html plus its files in css/ and js/, each with ?v=<version> in its address.
   - Opening the app: the saved copy of the page answers at once when there is one, and the newest version is fetched
     in the background and saved for next time. So a weak signal never holds up the launch, and an update shows on the
     next launch. With no saved copy yet, the page comes from the network.
   - An update check (a fetch of the page, not a navigation; pull to refresh from Q04) goes to the network first, and
     answers only once the new version is saved, so the reload that follows opens it.
   - A new version is only saved for offline use once the page AND every file it lists have downloaded, so the saved
     copy is never half old, half new.
   - Versioned files never change, so they're served from the saved copy when there is one.
   - Other files (manifest.json) are fetched fresh, falling back to the saved copy.
   - Images rarely change, so they come from the saved copy.
   With no signal, or a network too slow to answer within 4 seconds, the saved copy is used. */
const CACHE = 'lastlayer-v1'; // older lastlayer- caches are removed when a new one takes over; other apps on the same site keep theirs (Q12)
const EXTRA = ['./manifest.json', './icon.svg', './icon-512.png', './apple-touch-icon.png'];
const NET_TIMEOUT = 4000;
const IMAGE = /\.(png|jpe?g|webp|gif|svg|ico)$/i;
const APP_FILE = /\/(js|css|vendor\/[^/]+)\/[^/]+$/; // vendor/: the cubejs copy the scramble worker loads (Q02)

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try { const res = await fetch('./', { cache: 'reload' }); if (res.ok) await savePage(res); } catch (err) {}
    await Promise.all(EXTRA.map(u => cache.add(u).catch(() => {})));
  })());
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('lastlayer-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (isPage(url)) e.respondWith(page(e));
  else if (req.mode === 'navigate') return; // another file opened on its own, such as the changelog: the browser's business (Q12)
  else if ((APP_FILE.test(url.pathname) && url.search) || IMAGE.test(url.pathname)) e.respondWith(cacheFirst(req));
  else e.respondWith(networkFirst(req, url));
});

// the app's own page, and nothing else in its folder
const HOME = new URL('./', self.location).pathname;
const isPage = (url) => url.pathname === HOME || url.pathname === HOME + 'index.html';
const withTimeout = p => Promise.race([p, new Promise((_, reject) => setTimeout(() => reject(new Error('slow network')), NET_TIMEOUT))]);

async function page(e) {
  const cache = await caches.open(CACHE),
    saved = (await cache.match('./')) || (await cache.match('./index.html'));
  // opening the app: the saved copy at once, the newest saved in the background for next time
  if (saved && e.request.mode === 'navigate') {
    e.waitUntil(
      fetch('./', { cache: 'no-cache', credentials: 'same-origin' })
        .then((res) => (res && res.ok ? savePage(res) : null))
        .catch(() => {})
    );
    return saved;
  }
  try {
    const res = await (saved ? withTimeout(fetch(e.request)) : fetch(e.request));
    // the update check waits for the new version to be saved, so the reload after it opens the new one
    if (res && res.ok) await savePage(res.clone()).catch(() => {});
    return res;
  } catch (err) {
    return saved || Response.error();
  }
}

// Save a version of the app for offline use, but only once every file it needs has downloaded.
async function savePage(res) {
  const html = await res.text();
  const files = [...html.matchAll(/(?:src|href)="((?:js|css|vendor\/[^/"]+)\/[^"?]+\?v=[^"]+)"/g)].map(m => m[1]);
  // only ever Lastlayer itself: a Wi-Fi sign-in page also answers "OK" (Q12)
  if (!/APP_VERSION='[\d.]+'/.test(html) || !files.length) throw new Error('not Lastlayer');
  const cache = await caches.open(CACHE);
  const fresh = await Promise.all(files.map(async f => {
    if (await cache.match(f)) return null;
    const r = await fetch(f, { cache: 'reload' });
    if (!r.ok) throw new Error('missing ' + f);
    // read it now: an unread response keeps its connection busy, and browsers only allow 6 per site
    return [f, new Response(await r.blob(), { headers: r.headers })];
  }));
  await Promise.all(fresh.filter(Boolean).map(([f, r]) => cache.put(f, r)));
  await cache.put('./', new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  // remove files that no saved version uses any more
  const keep = new Set(files.map(f => new URL(f, self.registration.scope).href));
  for (const k of await cache.keys()) {
    const u = new URL(k.url);
    if (APP_FILE.test(u.pathname) && u.search && !keep.has(u.href)) await cache.delete(k);
  }
}

async function networkFirst(req, url) {
  const cache = await caches.open(CACHE);
  try {
    const res = await withTimeout(fetch(req));
    if (res && res.ok) cache.put(url.pathname, res.clone());
    return res;
  } catch (err) {
    return (await cache.match(url.pathname)) || (await cache.match(req, { ignoreSearch: true })) || Response.error();
  }
}

async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  } catch (err) {
    return Response.error();
  }
}
