const CACHE = "global-icon-kit-v19";
const SHELL = ["./", "./index.html", "./styles.css", "./app.js", "./data/icons.json", "./manifest.webmanifest", "./icon.svg", "./fonts/Vazirmatn-Variable.woff2"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // icons and fonts: stale-while-revalidate, so once viewed they work offline
  if (url.pathname.includes("/icons/") || url.pathname.includes("/fonts/")) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(e.request);
      const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // the ZIP is large: never cache it
  if (url.pathname.endsWith(".zip")) return;
  // pages, styles, scripts, data: network first, fall back to cache
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(async () => (await caches.match(e.request)) || (await caches.match("./index.html")) || Response.error()));
});
