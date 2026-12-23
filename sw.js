// MMZ offline + instant update. v130 (Ahmad 02:56 stuck on splash):
// navigation and app.js are CACHE-FIRST (stale-while-revalidate) so
// opening never waits on the network; the fresh copy lands in cache
// and the in-page version check reloads once when it differs.
// Never serve index.html for a script request (the old race could,
// on a slow network, killing boot), and one failed precache asset
// must not block install/activation.
const CACHE = "mmz-v132-2026-12-23";
const POSTER_CACHE = "mmz-posters-v2";
const ASSETS = ["./", "index.html", "app.js?v=132", "icon.svg", "icon-192.png", "icon-512.png", "manifest.webmanifest"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.allSettled(ASSETS.map(a => c.add(a))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE && k !== POSTER_CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.pathname.endsWith("version.json")) return;
  if ((url.hostname==="www.google.com"&&url.pathname==="/s2/favicons")||["upload.wikimedia.org","thumb.wikimedia.org","media.themoviedb.org","image.tmdb.org","is1-ssl.mzstatic.com","is2-ssl.mzstatic.com","is3-ssl.mzstatic.com","is4-ssl.mzstatic.com","is5-ssl.mzstatic.com","static.tvmaze.com","s4.anilist.co","m.media-amazon.com","images-na.ssl-images-amazon.com","ia.media-imdb.com"].includes(url.hostname)) {
    e.respondWith(caches.open(POSTER_CACHE).then(c => c.match(e.request).then(hit =>
      hit || fetch(e.request).then(res => { if (res.ok || res.type === "opaque") c.put(e.request, res.clone()); return res; })
    )));
    return;
  }
  if (url.origin !== location.origin) return;
  const isNav = e.request.mode === "navigate";
  const isApp = /\/app\.js$/.test(url.pathname);
  const network = fetch(e.request, { cache: "no-store" }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  });
  if (isNav || isApp) {
    e.respondWith((async () => {
      const hit = await caches.match(e.request, { ignoreSearch: isNav })
        || (isNav ? await caches.match("index.html") : await caches.match("app.js?v=132"));
      if (isNav) {
        /* v132: a corrupt/stale cached index = black screen forever.
           Network first with short timeout, cache only as fallback. */
        try { return await Promise.race([network,
          new Promise((_,rej)=>setTimeout(()=>rej(new Error("t")),2500))]); }
        catch { if (hit) return hit; }
      } else if (hit) { e.waitUntil(network.catch(() => {})); return hit; }
      try { return await network; }
      catch {
        const fb = isNav ? await caches.match("index.html") : null;
        return fb || new Response(isNav ? "<!doctype html><meta charset=utf-8><p>MMZ: لا اتصال الآن. أعد المحاولة.</p>" : "/* offline */",
          { status: 503, headers: { "Content-Type": isNav ? "text/html; charset=utf-8" : "text/javascript" } });
      }
    })());
    return;
  }
  e.respondWith(network.catch(() => caches.match(e.request, { ignoreSearch: true })
    .then(hit => hit || new Response("", { status: 504 }))));
});
