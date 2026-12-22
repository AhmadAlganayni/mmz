// MMZ offline: cache the app shell; data lives in localStorage.
const CACHE = "mmz-v7-2026-12-22";
const POSTER_CACHE = "mmz-posters-v1";
const ASSETS = ["./", "index.html", "app.js", "icon.svg", "icon-192.png", "icon-512.png", "manifest.webmanifest"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE && k !== POSTER_CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.pathname.endsWith("version.json")) return; // always fresh for update check
  if (url.hostname === "upload.wikimedia.org") { // posters: cache-first, offline-ready
    e.respondWith(caches.open(POSTER_CACHE).then(c => c.match(e.request).then(hit =>
      hit || fetch(e.request).then(res => { if (res.ok || res.type === "opaque") c.put(e.request, res.clone()); return res; })
    )));
    return;
  }
  e.respondWith(
    fetch(e.request).then(res => {
      if (url.origin === location.origin && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match("index.html")))
  );
});
