// MMZ service worker v137 (Ahmad 11:57: fast smooth open, beauty unchanged). v136 (Ahmad 11:52 stuck splash: takeover must never strand the shell). v133 (Ahmad 11:42: no random stop ever).
// Rules that keep boot alive in every state:
// - install/activate NEVER fail because one asset/cache failed.
// - navigation: network-first (2.5s), only a real OK HTML response
//   is served/cached; a 404/error page falls back to cached shell.
// - app.js: cache-first ONLY if the cached copy is really JS (an
//   HTML error page cached as app.js = permanent black screen);
//   stale-while-revalidate keeps it fresh, version check reloads.
// - posters: cache-first, uncapped (no app-imposed storage limits).
// - version.json / non-GET / range / other cross-origin: untouched.
const CACHE = "mmz-v372-2026-12-31";
const POSTER_CACHE = "mmz-posters-v8"; /* 2026-12-28: invalidate device poster cache with app purge */ /* audit 2026-12-28: blurry/wrong variants cached cache-first forever */ /* v139: v2 could hold poisoned opaque errors; 2026-12-24 v5: cached blurry/localized variants served cache-first forever — poster URLs also carry ?mmzv=4, variant re-proven once per epoch */
const ASSET_CACHE = "mmz-assets-v2"; /* v140: icons live here; v267 equal-padding icons use a fresh asset cache */
/* v137: precache the SHELL ONLY. icon-192+512 = 198KB used to
   compete with index+app on Ahmad's weak 4G during every update
   install, delaying takeover (stuck splash). Icons are runtime
   stale-while-revalidate below + fetched by Chrome for install. */
const ASSETS = ["index.html", "app.js?v=372", "manifest.webmanifest"]; /* 2026-12-28 audit: shell only — no duplicate ./+index.html bodies, no icon precache competing with the shell; icons runtime-cache below */
const LOGO_DATA = "data:image/webp;base64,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"; /* v191: exact modern logo; legacy icon.svg requests answer with this, never the old drawing */
const POSTER_HOSTS = ["upload.wikimedia.org","thumb.wikimedia.org","media.themoviedb.org","image.tmdb.org","is1-ssl.mzstatic.com","is2-ssl.mzstatic.com","is3-ssl.mzstatic.com","is4-ssl.mzstatic.com","is5-ssl.mzstatic.com","static.tvmaze.com","s4.anilist.co","a.ltrbxd.com","cdn.myanimelist.net","i.ytimg.com","m.media-amazon.com","images-na.ssl-images-amazon.com","ia.media-imdb.com"];
const settled = p => Promise.resolve(p).catch(() => null);
/* 2026-12-28 audit: current CACHE always matches FIRST, older
   shell caches are fallback only (caches.match searched in
   creation order, so a superseded shell could answer first and
   strand the app on the old version). Every fetch is timed out;
   once revalidation proves the current cache holds index+app,
   superseded shells are deleted (never before proof, so an
   offline open is never stranded). */
const fetchTimeout=(input,opts,ms)=>{ const ctl=new AbortController();
  const t=setTimeout(()=>ctl.abort(),ms||10000);
  return fetch(input,{...(opts||{}),signal:ctl.signal}).finally(()=>clearTimeout(t)); };
async function matchCurrentFirst(req,opts){
  try{ const c=await caches.open(CACHE);
    const hit=await c.match(req,opts); if(hit) return hit; }catch{}
  return settled(caches.match(req,opts));
}
async function pruneSupersededShells(){
  try{ const c=await caches.open(CACHE);
    const core=await settled(c.match("index.html",{ignoreSearch:true}))
      &&await settled(c.match("app.js",{ignoreSearch:true}));
    if(!core) return;
    const keys=await settled(caches.keys())||[];
    await Promise.allSettled(keys.filter(k=>k!==CACHE&&/^mmz-v\d/.test(k))
      .map(k=>caches.delete(k)));
  }catch{}
}
const _posterInflight=new Map();

/* v355: one completeness proof for install AND SKIP_WAITING.
   A waiting worker whose precache failed on a weak network must
   never be activated by message into a half shell (v342). */
async function shellCore(c){
  return !!(c && await settled(c.match("index.html", { ignoreSearch: true }))
    && await settled(c.match("app.js", { ignoreSearch: true })));
}
async function precacheShell(rounds){
  const c = await settled(caches.open(CACHE));
  if (!c) return false;
  for (let round = 0; round < (rounds || 3); round++) {
    const missing = [];
    for (const a of ASSETS) if (!(await settled(c.match(a, { ignoreSearch: true })))) missing.push(a);
    if (!missing.length) break;
    const rs = await Promise.allSettled(missing.map(async a => {
      /* v342: never abort a progressing shell download at 12s on a
         weak network; restarting from zero each round meant the
         new shell could never precache for Ahmad. */
      const res = await fetch(a, { cache: "no-store" });
      if (!res.ok) throw new Error(a + " HTTP " + res.status);
      if (a.startsWith("index") && !isHtml(res)) throw new Error("index not html");
      if (a.startsWith("app.js") && !isJs(res)) throw new Error("app not js");
      await c.put(a, res);
    }));
    if (rs.every(r => r.status === "fulfilled")) break;
    await new Promise(r => setTimeout(r, 800 * (round + 1)));
  }
  return shellCore(c);
}
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    /* v342: take over only when the new shell is provably whole.
       An incomplete precache leaves the previous worker in control
       (its cached shell still boots); first install activates
       normally after install even without skipWaiting. */
    if (await precacheShell(3)) await settled(self.skipWaiting());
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
      /* Quran lesson: an update NEVER deletes data/offline caches.
         Only superseded versioned shell caches (mmz-vNNN-...) go;
         posters, assets, the offline shell and any future data
         cache survive every update untouched. */
      await Promise.allSettled(keys.filter(k => (k !== CACHE && /^mmz-v\d/.test(k))
          || (k !== POSTER_CACHE && /^mmz-posters-v\d+$/.test(k))
          || (k !== ASSET_CACHE && /^mmz-assets-v\d+$/.test(k))) /* posters/assets are rebuildable; old versions only hold stale sizes/icons */
        .map(k => caches.delete(k)));
    }
    /* v191 old-logo flash: the persistent asset cache could still
       hold the pre-v92 icon (or old icon.svg); with ignoreSearch
       matching it answered the modern versioned request first and
       revalidated behind it — old logo, then modern. Purge every
       legacy icon entry; only clean-named PNGs may survive an update. */
    try { const ac = await settled(caches.open(ASSET_CACHE));
      if (ac) { const ks = await settled(ac.keys()) || [];
        await Promise.allSettled(ks.filter(r => { try { const u = new URL(r.url);
          return /\/icon\.svg$/.test(u.pathname) || (/\/icon-(192|512|maskable-512)(?:-v\d+)?\.png$/.test(u.pathname) && u.search !== "");
        } catch { return false; } }).map(r => ac.delete(r))); }
    } catch {}
    await settled(self.clients.claim());
  })());
});
self.addEventListener("message", e => {
  const type = typeof e.data === "string" ? e.data : e.data?.type;
  if (type !== "SKIP_WAITING") return;
  e.waitUntil((async () => {
    /* Retry the precache, then activate ONLY a complete shell;
       report readiness back so the page can retry preparation
       instead of reloading into an incomplete shell. */
    const ready = await precacheShell(2);
    if (ready) await settled(self.skipWaiting());
    try { e.ports?.[0]?.postMessage({ ready }); } catch {}
  })());
});
const isHtml = res => /text\/html/.test(res.headers.get("content-type") || "");
const isJs = res => /(java|ecma)script/.test(res.headers.get("content-type") || "") && !isHtml(res);
function putCache(req, res) {
  const copy = res.clone();
  return settled(caches.open(CACHE).then(c => c.put(req, copy)));
}
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || e.request.headers.has("range")) return;
  let url; try { url = new URL(e.request.url); } catch { return; }
  if (url.pathname.endsWith("version.json")) return;
  if ((url.hostname === "www.google.com" && url.pathname === "/s2/favicons")
      || POSTER_HOSTS.includes(url.hostname)
      || url.pathname === "/poster-img") { /* AniList covers via MMZ proxy */
    e.respondWith((async () => {
      const c = await settled(caches.open(POSTER_CACHE));
      const _dedupeKey = e.request.url.replace(/([?&])r=\d+&?/, "$1").replace(/[?&]$/, "");
      if (_posterInflight.has(_dedupeKey)) {
        const shared = await settled(_posterInflight.get(_dedupeKey));
        if (shared) return shared.clone();
      }
      const _work = (async () => {
      /* retry busts (&r=1) must not fork the cache: verified art is
         stored/served under the clean URL, so a transient-failure
         retry that succeeds also heals every later normal request */
      const cleanUrl = e.request.url.replace(/([?&])r=\d+&?/, "$1").replace(/[?&]$/, "");
      /* A retry bust (&r=1) must bypass a poisoned-but-200 cached
         response, not be served it again under the clean URL. */
      const isRetry = /[?&]r=\d+/.test(e.request.url);
      const hit = !isRetry && c && await settled(c.match(cleanUrl));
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
        /* 2026-12-27 cache audit: only CORS-mode img requests were
           cached, and the client sets crossorigin only for
           TMDB/Amazon/Wikimedia — iTunes/TVMaze/Letterboxd/AniList
           posters re-downloaded on every cache eviction/weak-network
           pass (flicker + lag). Probe CORS in the SW for every
           poster host: a verified OK image response is cached under
           the clean URL whatever the img mode; a host that refuses
           CORS is remembered 10min and passed through opaque once,
           never cached (v139 poison rule intact). */
        const hostKey = url.hostname + url.pathname.split("/")[1];
        const noCorsKey = location.origin + "/__mmz_nocors/" + encodeURIComponent(hostKey);
        let noCorsUntil = (self.__mmzNoCors && self.__mmzNoCors[hostKey]) || 0;
        if (!noCorsUntil && c) { try { const m = await settled(c.match(noCorsKey));
          if (m) noCorsUntil = +(await m.text()) || 0; } catch {} }
        if (!(noCorsUntil > Date.now())) {
          try {
            const res = await fetchTimeout(cleanUrl, { mode: "cors", credentials: "omit", referrerPolicy: "no-referrer" }, 12000);
            const ct = res.headers.get("content-type") || "";
            if (res.ok && (/^image\//.test(ct) || ct === "application/octet-stream")) {
              if (c) e.waitUntil(settled(c.put(cleanUrl, res.clone())));
              return res;
            }
            if (res.ok) return res; /* non-image 200: serve, never cache */
            /* verified missing (404/410): return it, cache nothing,
               no second opaque fetch. 403/429/5xx may be CORS-probe
               specific (hotlink rules), so those still fall through
               to one opaque attempt below. */
            if (res.status === 404 || res.status === 410) return res;
            if (e.request.mode === "cors") return res;
          } catch {
            const until = Date.now() + 600000;
            (self.__mmzNoCors = self.__mmzNoCors || {})[hostKey] = until;
            if (c) e.waitUntil(settled(c.put(noCorsKey, new Response(String(until)))));
          }
        }
        return await fetchTimeout(e.request, {}, 15000);
      } catch { return new Response("", { status: 504 }); }
      })();
      _posterInflight.set(_dedupeKey, _work);
      try { const res = await _work; return res.clone ? res.clone() : res; }
      finally { _posterInflight.delete(_dedupeKey); }
    })());
    return;
  }
  if (url.origin !== location.origin) return; // proxy/fonts/APIs: direct, their own timeouts
  const isNav = e.request.mode === "navigate";
  const isApp = /\/app\.js$/.test(url.pathname);
  /* v342: navigation/app downloads are not aborted at 10s. A slow
     progressing download is the boot path itself; aborting it
     returned a 503/comment script and stage=storage-preload.
     Cached shell/app still answer instantly above; only a cache
     miss waits on the real network. */
  const network = () => fetch(e.request, { cache: "no-store" });
  const assetNetwork = () => fetchTimeout(e.request, { cache: "no-store" }, 10000);
  if (isNav) {
    // v134: instant open — cached shell served immediately (no 2.5s
    // network wait = app "غياب" on open / pull-refresh hang), fresh
    // shell fetched behind it; version check reloads if newer.
    e.respondWith((async () => {
      const hit = await matchCurrentFirst("index.html", { ignoreSearch: true });
      /* v137: revalidating the 185KB shell on EVERY open competed
         with posters/ratings on weak networks. At most once/10min;
         the in-app version.json check still finds updates at once
         and applyPendingUpdate waits for the new worker to activate
         before reloading, so no update is ever missed or looped. */
      let fresh = false;
      try { const ts = await matchCurrentFirst("__mmz_nav_ts");
        if (ts) fresh = Date.now() - (+(await ts.text()) || 0) < 600000; } catch {}
      if (hit && fresh) return hit;
      const net = (async () => {
        try { const res = await network();
          if (res.ok && isHtml(res)) { await putCache("index.html", res.clone());
            await putCache("__mmz_nav_ts", new Response(String(Date.now())));
            e.waitUntil(pruneSupersededShells());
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
      const hit = await matchCurrentFirst(e.request, { ignoreSearch: true });
      /* v137: app.js?v=NNN is versioned/immutable — when the cached
         copy IS the requested version, serve it with NO network at
         all. Revalidating downloaded 641KB (205KB gzip) behind
         every open, starving posters on weak 4G = freezing feel. */
      if (hit && isJs(hit)) {
        try { if (new URL(hit.url).search === url.search) return hit; } catch {}
      }
      const revalidate = network().then(async res => {
        if (res.ok && isJs(res)) { await putCache(e.request, res.clone());
          e.waitUntil(pruneSupersededShells()); return res; }
        return res;
      }).catch(() => null);
      if (hit && isJs(hit)) { e.waitUntil(revalidate); return hit; }
      const res = await revalidate;
      if (res && res.ok && isJs(res)) return res;
      if (hit && isJs(hit)) return hit;
      return new Response("MMZ app.js unavailable", { status: 504,
        headers: { "Content-Type": "text/plain; charset=utf-8" } });
    })());
    return;
  }
  // other same-origin assets (icons/manifest): stale-while-revalidate
  // v140: stored in ASSET_CACHE (survives shell updates).
  // v191 old-logo flash, root fix: (1) a legacy icon.svg request from
  // an old cached page answers with the MODERN logo embedded above,
  // never the old drawing; (2) icon PNGs match the cache EXACTLY
  // (query included) — ignoreSearch let an unversioned pre-v92 icon
  // answer the clean request first while revalidating behind it.
  const isIcon = /\/icon-(192|512|maskable-512)(?:-v\d+)?\.png$/.test(url.pathname);
  e.respondWith((async () => {
    if (/\/icon\.svg$/.test(url.pathname))
      return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#04122e"/><image href="' + LOGO_DATA + '" width="512" height="512"/></svg>',
        { status: 200, headers: { "Content-Type": "image/svg+xml" } });
    const ac = await settled(caches.open(ASSET_CACHE));
    const hit = isIcon
      ? ((ac && await settled(ac.match(e.request))) || await matchCurrentFirst(e.request))
      : ((ac && await settled(ac.match(e.request, { ignoreSearch: true })))
        || await matchCurrentFirst(e.request, { ignoreSearch: true }));
    /* versioned assets are immutable: cache-first, no revalidation.
       v358 manifest icons carry the version in the filename, so a
       new home-screen bitmap is a new URL while internal icon
       references stay on the old stable names. */
    if (hit && (/[?&]v=/.test(url.search)
      || /\/icon-(?:192|512|maskable-512)-v\d+\.png$/.test(url.pathname))) return hit;
    const net = assetNetwork().then(res => {
      if (res.ok && ac) e.waitUntil(settled(ac.put(e.request, res.clone())));
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    if (res && res.ok) return res;
    if (isIcon)
      return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#04122e"/><image href="' + LOGO_DATA + '" width="512" height="512"/></svg>',
        { status: 200, headers: { "Content-Type": "image/svg+xml" } });
    return res || new Response("", { status: 504 });
  })());
});
