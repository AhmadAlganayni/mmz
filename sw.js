// MMZ offline + instant update: network-first for the app shell so a new
// version is picked up on open within seconds; cache is offline fallback.
const CACHE = "mmz-v104-2026-12-22";
const POSTER_CACHE = "mmz-posters-v2";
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
  if ((url.hostname==="www.google.com"&&url.pathname==="/s2/favicons")||["upload.wikimedia.org","thumb.wikimedia.org","media.themoviedb.org","image.tmdb.org","is1-ssl.mzstatic.com","is2-ssl.mzstatic.com","is3-ssl.mzstatic.com","is4-ssl.mzstatic.com","is5-ssl.mzstatic.com","static.tvmaze.com","s4.anilist.co","m.media-amazon.com","images-na.ssl-images-amazon.com","ia.media-imdb.com"].includes(url.hostname)) {
    // posters: cache-first, only real ok responses cached
    e.respondWith(caches.open(POSTER_CACHE).then(c => c.match(e.request).then(hit =>
      hit || fetch(e.request).then(res => { if (res.ok || res.type === "opaque") c.put(e.request, res.clone()); return res; })
    )));
    return;
  }
  if (url.origin === location.origin) {
    // network-first: index/app.js/icons always fresh online, cache offline
    /* v102: network-first must never HANG on a slow connection
       (friend's black screen): if the network has not answered in
       3s and a cached copy exists, serve the cache; the fresh copy
       still lands in cache for next open. No cache -> keep waiting
       for the network (first ever visit). */
    const network = fetch(e.request, { cache: "no-store" }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    });
    const fallback = () => caches.match(e.request).then(hit => hit || caches.match("index.html"));
    e.respondWith(Promise.race([
      network.catch(fallback),
      new Promise(res => setTimeout(res, 3000)).then(() => fallback().then(hit => hit || network.catch(fallback)))
    ]));
    return;
  }
});
