// MMZ service worker v137 (Ahmad 11:57: fast smooth open, beauty unchanged). v136 (Ahmad 11:52 stuck splash: takeover must never strand the shell). v133 (Ahmad 11:42: no random stop ever).
// Rules that keep boot alive in every state:
// - install/activate NEVER fail because one asset/cache failed.
// - navigation: network-first (2.5s), only a real OK HTML response
//   is served/cached; a 404/error page falls back to cached shell.
// - app.js: cache-first ONLY if the cached copy is really JS (an
//   HTML error page cached as app.js = permanent black screen);
//   stale-while-revalidate keeps it fresh, version check reloads.
// - posters: cache-first, capped so they cannot eat the quota.
// - version.json / non-GET / range / other cross-origin: untouched.
const CACHE = "mmz-v168-2026-12-23";
const POSTER_CACHE = "mmz-posters-v3"; /* v139: v2 could hold poisoned opaque errors */
const ASSET_CACHE = "mmz-assets-v1"; /* v140: icons live here, updates NEVER delete it */
/* v137: precache the SHELL ONLY. icon-192+512 = 198KB used to
   compete with index+app on Ahmad's weak 4G during every update
   install, delaying takeover (stuck splash). Icons are runtime
   stale-while-revalidate below + fetched by Chrome for install. */
const ASSETS = ["./", "index.html", "app.js?v=168", "icon.svg", "icon-192.png?v=92", "manifest.webmanifest"];
const POSTER_HOSTS = ["upload.wikimedia.org","thumb.wikimedia.org","media.themoviedb.org","image.tmdb.org","is1-ssl.mzstatic.com","is2-ssl.mzstatic.com","is3-ssl.mzstatic.com","is4-ssl.mzstatic.com","is5-ssl.mzstatic.com","static.tvmaze.com","s4.anilist.co","m.media-amazon.com","images-na.ssl-images-amazon.com","ia.media-imdb.com"];
const settled = p => Promise.resolve(p).catch(() => null);
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await settled(caches.open(CACHE));
    if (c) for (let round = 0; round < 3; round++) {
      const missing = [];
      for (const a of ASSETS) if (!(await settled(c.match(a, { ignoreSearch: true })))) missing.push(a);
      if (!missing.length) break;
      const rs = await Promise.allSettled(missing.map(a => c.add(a)));
      if (rs.every(r => r.status === "fulfilled")) break;
      await new Promise(r => setTimeout(r, 800 * (round + 1)));
    }
    await settled(self.skipWaiting());
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    /* v135 root fix: NEVER delete the previous shell cache until the
       new cache provably holds index+app. On Ahmad's weak 4G the
       precache failed, activate deleted the only working shell, and
       the next open hung on the Android splash (network-only). */
    const c = await settled(caches.open(CACHE));
    const core = c && await settled(c.match("index.html", { ignoreSearch: true }))
      && await settled(c.match("app.js", { ignoreSearch: true }));
    if (core) {
      const keys = await settled(caches.keys()) || [];
      await Promise.allSettled(keys.filter(k => k !== CACHE && k !== POSTER_CACHE && k !== ASSET_CACHE)
        .map(k => caches.delete(k)));
    }
    await settled(self.clients.claim());
  })());
});
self.addEventListener("message", e => {
  if (e.data === "SKIP_WAITING") settled(self.skipWaiting());
  if (e.data === "CLEAR_CACHES") e.waitUntil(settled(caches.keys()
    .then(ks => Promise.allSettled(ks.map(k => caches.delete(k))))));
});
const isHtml = res => /text\/html/.test(res.headers.get("content-type") || "");
const isJs = res => /(java|ecma)script/.test(res.headers.get("content-type") || "") && !isHtml(res);
function putCache(req, res) {
  const copy = res.clone();
  return settled(caches.open(CACHE).then(c => c.put(req, copy)));
}
async function trimPosters(c) {
  try { const ks = await c.keys();
    if (ks.length > 350) await Promise.allSettled(ks.slice(0, ks.length - 350).map(k => c.delete(k)));
  } catch {}
}
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || e.request.headers.has("range")) return;
  let url; try { url = new URL(e.request.url); } catch { return; }
  if (url.pathname.endsWith("version.json")) return;
  if ((url.hostname === "www.google.com" && url.pathname === "/s2/favicons")
      || POSTER_HOSTS.includes(url.hostname)) {
    e.respondWith((async () => {
      const c = await settled(caches.open(POSTER_CACHE));
      const hit = c && await settled(c.match(e.request));
      if (hit) return hit;
      try {
        /* v139 ROOT CAUSE of permanently-missing posters: an opaque
           (no-cors) response hides its status, so a 404/504 poster
           was cached as if good and served forever — retry could
           never succeed. Only cache a response whose OK status we
           can SEE (CORS read); opaque fallbacks are served once,
           never stored. */
        /* v164 poster-speed audit: the old path ALWAYS probed with
           a CORS fetch first; on hosts without CORS that probe
           failed after a full round-trip and the poster was then
           fetched a SECOND time opaque — double latency on weak
           4G, exactly Ahmad's lagging posters. Now ONE fetch:
           CORS-mode requests (known-CORS hosts, client sets
           crossorigin) are verified + cached; no-cors requests go
           straight through once, uncached (opaque status is still
           never trusted into the cache, v139). */
        if (e.request.mode === "cors") {
          const res = await fetch(e.request.url, { mode: "cors", credentials: "omit" });
          if (res.ok && c) e.waitUntil(settled(c.put(e.request, res.clone())).then(() => trimPosters(c)));
          return res;
        }
        return await fetch(e.request);
      } catch { return new Response("", { status: 504 }); }
    })());
    return;
  }
  if (url.origin !== location.origin) return; // proxy/fonts/APIs: direct, their own timeouts
  const isNav = e.request.mode === "navigate";
  const isApp = /\/app\.js$/.test(url.pathname);
  const network = () => fetch(e.request, { cache: "no-store" });
  if (isNav) {
    // v134: instant open — cached shell served immediately (no 2.5s
    // network wait = app "غياب" on open / pull-refresh hang), fresh
    // shell fetched behind it; version check reloads if newer.
    e.respondWith((async () => {
      const hit = await settled(caches.match("index.html", { ignoreSearch: true }));
      /* v137: revalidating the 185KB shell on EVERY open competed
         with posters/ratings on weak networks. At most once/10min;
         the in-app version.json check still finds updates at once
         and applyPendingUpdate waits for the new worker to activate
         before reloading, so no update is ever missed or looped. */
      let fresh = false;
      try { const ts = await settled(caches.match("__mmz_nav_ts"));
        if (ts) fresh = Date.now() - (+(await ts.text()) || 0) < 600000; } catch {}
      if (hit && fresh) return hit;
      const net = (async () => {
        try { const res = await network();
          if (res.ok && isHtml(res)) { await putCache("index.html", res.clone());
            await putCache("__mmz_nav_ts", new Response(String(Date.now())));
            return res; }
        } catch {}
        return null;
      })();
      if (hit) { e.waitUntil(net); return hit; }
      const res = await net;
      if (res) return res;
      return new Response("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><body style='background:#0b0a12;color:#f5efe0;font-family:sans-serif;text-align:center;padding:40px 20px'><h2>MMZ</h2><p>لا اتصال الآن ولا نسخة محفوظة بعد. تحقق من الاتصال ثم أعد المحاولة — بياناتك على جهازك كما هي.</p><button onclick='location.reload()' style='padding:12px 22px;border:0;border-radius:999px;background:#e8b34b;font-weight:800'>إعادة المحاولة</button>",
        { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
    })());
    return;
  }
  if (isApp) {
    e.respondWith((async () => {
      const hit = await settled(caches.match(e.request, { ignoreSearch: true }));
      /* v137: app.js?v=NNN is versioned/immutable — when the cached
         copy IS the requested version, serve it with NO network at
         all. Revalidating downloaded 641KB (205KB gzip) behind
         every open, starving posters on weak 4G = freezing feel. */
      if (hit && isJs(hit)) {
        try { if (new URL(hit.url).search === url.search) return hit; } catch {}
      }
      const revalidate = network().then(res => {
        if (res.ok && isJs(res)) return putCache(e.request, res).then(() => res);
        return res;
      }).catch(() => null);
      if (hit && isJs(hit)) { e.waitUntil(revalidate); return hit; }
      const res = await revalidate;
      if (res && res.ok && isJs(res)) return res;
      if (hit && isJs(hit)) return hit;
      return new Response("/* MMZ offline: app.js unavailable */",
        { status: 503, headers: { "Content-Type": "text/javascript" } });
    })());
    return;
  }
  // other same-origin assets (icons/manifest): stale-while-revalidate
  // v140: stored in ASSET_CACHE (survives shell updates); an icon that
  // cannot load answers with the inline SVG logo, never a broken glyph.
  e.respondWith((async () => {
    const ac = await settled(caches.open(ASSET_CACHE));
    const hit = (ac && await settled(ac.match(e.request, { ignoreSearch: true })))
      || await settled(caches.match(e.request, { ignoreSearch: true }));
    const net = network().then(res => {
      if (res.ok && ac) e.waitUntil(settled(ac.put(e.request, res.clone())));
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    if (res && res.ok) return res;
    if (/icon.*\.(png|svg)$/.test(url.pathname))
      return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#0b1e3d"/><path d="M84 428 L84 96 L150 96 L256 300 L256 392 L196 268 L196 428 Z" fill="#f5b93f"/><path d="M428 428 L428 96 L362 96 L256 300 L256 392 L316 268 L316 428 Z" fill="#e0232e"/><path d="M240 330 L282 352 L240 374 Z" fill="#ffd76a"/></svg>',
        { status: 200, headers: { "Content-Type": "image/svg+xml" } });
    return res || new Response("", { status: 504 });
  })());
});
