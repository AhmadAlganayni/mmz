"use strict";
/* MMZ — My Movie Zone (standalone website, GitHub Pages ready)
   Data lives in localStorage on this device. v70 (Ahmad): watched /
   remove / rate / add execute LOCALLY and instantly, and NEVER open
   IMDb or any external site by themselves. Changes enter a silent
   sync queue visible only in the drawer, where applying one to a
   linked service is a manual press there — no auto-apply, no banner.
   Services with no public write API (IMDb, Letterboxd, Rotten Tomatoes, …) can never
   be silently written to from a static site, so an opened entry is
   labelled «فُتح» — never claimed «تمت مزامنته» there.
   Passwords are never asked for or stored. */
const VERSION = "v184-2026-12-23";
/* v165: MMZ restores every place itself; browser auto-restoration
   on history.back() (rating popup) jumped home to the top. */
try{ if("scrollRestoration" in history) history.scrollRestoration="manual"; }catch{}
/* v133 (Ahmad 11:42 «مش عايز توقف عشوائي إطلاقًا — دور على أي سبب
   ممكن وحله جذريًا»): exhaustive boot-failure hardening. Stage
   markers feed the index.html watchdog diagnostics; every boot
   step is isolated so one failure can never black-screen the app. */
try{ window.__mmzStage="app-parse"; }catch{}
const mmzDiag=(where,e)=>{ try{ (window.__mmzErrors=window.__mmzErrors||[]).push(where+": "+(e&&e.message||e)); if(window.__mmzErrors.length>8)window.__mmzErrors.shift(); }catch{} try{console.error(where,e);}catch{} };
const mmzGuard=(where,fn,fb)=>{ try{ return fn(); }catch(e){ mmzDiag(where,e); return fb; } };
const $ = (s, r=document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* v171 full audit: external URLs come from feeds/proxy/user paste —
   esc() stops quote-breakout but not a javascript:/data: scheme.
   Only http(s) (and bare #) may ever reach an href, everywhere. */
const safeHref=u=>{const s=String(u??"").trim();return /^(https?:\/\/|#)/i.test(s)?s:"#";};
/* v164 title wrap (Ahmad 14:36): a title must break elegantly —
   «DAN DA DAN Season / 3» left the number orphaned alone. Keep
   Season/Part/Chapter/Episode/Vol. glued to its number (NBSP) so
   «Season 3» moves to the next line together, glue a short final
   word to the word before it, and let a colon subtitle break
   after the colon. Display only — data attributes keep esc(). */
const titleHtml=t=>{let h=esc(t);
  h=h.replace(/\b(Season|Part|Chapter|Episode|Volume|Vol\.|Book|Act)\s+(\d+|[IVX]+|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)\b/gi,"$1\u00A0$2");
  h=h.replace(/:\s+/g,": <wbr>");
  const w=h.split(" "); if(w.length>=3&&w[w.length-1].replace(/<[^>]+>/g,"").length<=3) h=w.slice(0,-1).join(" ")+"\u00A0"+w[w.length-1];
  return h;};
const whyHtml=t=>esc(t||"").replace(/IMDb\s+([0-9]+(?:\.[0-9]+)?)/g,'<bdi dir="ltr">IMDb $1</bdi>');
const enc = encodeURIComponent;
/* v103 all-devices: <dialog>.showModal is missing on older Safari /
   in-app WebViews — detail must still open there, never throw. */
const detailIsOpen=d=>!!d&&(d.open||d.hasAttribute("open"));
function openDetailDialog(d){
  if(detailIsOpen(d)) return;
  try{ if(typeof d.showModal==="function"){ d.showModal(); return; } }catch{}
  d.classList.add("dialog-fallback"); d.setAttribute("open","");
}
function closeDetailDialog(d){
  if(!detailIsOpen(d)) return;
  try{ if(typeof d.close==="function"&&d.open){ d.close(); return; } }catch{}
  d.removeAttribute("open"); d.classList.remove("dialog-fallback");
  try{ d.dispatchEvent(new Event("close")); }catch{}
}
/* v97 critical layout, injected by app.js itself so it always matches
   the markup even if a cached index.html is one version behind. */
try{ const _cs=document.createElement("style"); _cs.id="mmz-critical";
_cs.textContent=`[hidden]{display:none!important}.stat-bar-btn{width:100%;background:none;border:0;color:inherit;font:inherit;text-align:start;cursor:pointer}.sync-apply{text-decoration:none}.watchlist-import{margin-top:10px}.film-rate-empty{min-height:16px}
html,body{touch-action:pan-x pan-y}
.topbar{display:grid!important;grid-template-columns:44px minmax(0,1fr) 44px!important;align-items:center;gap:8px;flex-wrap:nowrap!important;overflow:visible}
.top-greet{display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;height:44px;padding:0 10px;border-radius:999px;background:var(--surface2,#1d1a2e);font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden}
.top-greet-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.logo-wrap{position:relative;display:inline-block;flex:0 0 auto;border-radius:13px;overflow:hidden;background:#0b1e3d;line-height:0}
.logo-wrap svg,.logo-wrap .logo-img{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover}
.top-gear{position:relative;width:44px!important;height:44px;min-height:44px;flex:0 0 44px;padding:0;border-radius:50%;font-size:21px;display:inline-flex;align-items:center;justify-content:center;overflow:visible}
.top-gear .pill-badge{position:absolute;top:-4px;inset-inline-end:-4px;margin:0;min-width:20px;height:20px;padding:0 5px;font-size:11px;line-height:20px}
header .stats-4{grid-template-columns:repeat(4,minmax(0,1fr))!important;margin-top:12px}
header .stats-4 .stat{min-height:64px;min-width:0}
header .stats-4 .stat span{white-space:nowrap;font-size:11.5px}
@media(max-width:340px){.topbar{grid-template-columns:40px minmax(0,1fr) 40px!important;gap:6px}.top-gear{width:40px!important;height:40px;min-height:40px;flex-basis:40px}.top-greet{font-size:13.5px;height:40px}header .stats-4 .stat span{font-size:10.5px}}
.my-rating-box{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;margin-top:8px;padding:5px 10px;border:1px solid rgba(232,179,75,.65);border-radius:10px;background:rgba(232,179,75,.14);color:#ffd76a;font-size:12.5px;font-weight:800;line-height:1.2}
.my-rating-box b{font-size:14px}
html{scroll-behavior:auto!important}body{overflow-anchor:none}
body.drawer-open{overscroll-behavior:none}
.drawer,.where-sheet,.show-sheet,.sideview-body,dialog{overscroll-behavior:contain!important;touch-action:pan-y}
/* v183 (Ahmad 21:44 «اضغط أي مكان برا الصندوق يطلعني منه مش يضغط
   على الحاجة اللي وراها»): one modal stacking scale — the backdrop
   sat at z60 BELOW side pages (65/75), so a where/show sheet opened
   from any side page let the outside tap land on the cards behind
   it. Backdrop 900 > sideview/topbar/to-top/toast, drawer 905,
   sheet 910; rate/avatar popups (1200/1400) stay topmost. Critical
   rules travel in app.js so a cache mismatch can never un-cover
   the screen behind a sheet. */
.backdrop{position:fixed!important;inset:0!important;z-index:900!important;pointer-events:auto!important}
.drawer{z-index:905!important}
.where-sheet{z-index:910!important}
.hrow,.list2{touch-action:pan-x pan-y}
.mini,.pcard{content-visibility:visible}
.lib-card,.watched-card{content-visibility:auto;contain-intrinsic-size:auto 540px}
.card-leaving{overflow:hidden!important}
.card-collapse{transition:width .24s ease,min-width .24s ease,max-width .24s ease,height .24s ease,padding .24s ease,margin .24s ease,opacity .2s ease!important}
@media(prefers-reduced-motion:reduce){.card-collapse{transition:none!important}}
/* v155 (Ahmad 13:19 giant black circle): search icons must never
   depend on index.html CSS alone — a one-version cache mismatch
   left the bare SVG unsized with default black fill. Critical
   rules travel with the markup in app.js. */
.search-head{display:flex;align-items:center;gap:12px}
.search-head-icon{flex:0 0 46px;width:46px;height:46px;border-radius:15px;display:grid;place-items:center;background:linear-gradient(145deg,#e8b34b,#b97f22);color:#241a05;overflow:hidden}
.search-head-icon svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}
.suggest-wrap{position:relative}
.search-icon{position:absolute;inset-inline-start:18px;top:50%;transform:translateY(-50%);z-index:3;display:grid;place-items:center;color:var(--accent,#e8b34b);pointer-events:none}
.search-icon svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}
/* v161 (Ahmad 14:22): placeholder read «نب اسم…» — its first
   letters hid under the magnifier because #titleInput padding
   lived only in index.html and a cache mismatch shrank it.
   Critical padding travels in app.js: 58px inline-start clears
   the icon (18+21) with room, 58px inline-end clears the ×. */
#titleInput{box-sizing:border-box;padding-inline-start:58px!important;padding-inline-end:58px!important;text-align:start}
#titleInput::placeholder{opacity:.8}
@media(max-width:380px){#titleInput{padding-inline-start:54px!important;padding-inline-end:54px!important}}
/* v156 (Ahmad 13:25): rating popup — nice card in the middle of
   the screen, big stars in two rows of five with the number under
   each, so 7 or 8 is an easy, sure tap. Critical CSS travels in
   app.js so a cache mismatch can never leave it unstyled. */
.rate-pop-wrap{position:fixed;inset:0;z-index:1200;display:grid;place-items:center;padding:18px;background:rgba(5,4,10,.72);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);animation:mmzRateFade .16s ease;will-change:opacity}
.rate-pop-wrap.closing{animation:mmzRateFadeOut .15s ease forwards;pointer-events:none}
@keyframes mmzRateFadeOut{from{opacity:1}to{opacity:0}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.rate-pop-wrap{background:rgba(5,4,10,.88)}}
@keyframes mmzRateFade{from{opacity:0}to{opacity:1}}
.rate-pop{width:min(392px,100%);max-height:calc(100vh - 36px);max-height:calc(100dvh - 36px);will-change:transform,opacity;overflow:auto;border-radius:26px;padding:20px 18px 18px;text-align:center;color:var(--text,#f5efe0);background:linear-gradient(165deg,#2a2138,#171221 70%);border:1px solid rgba(232,179,75,.38);box-shadow:0 30px 80px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.07);animation:mmzRatePop .18s ease}
@keyframes mmzRatePop{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
.rate-pop-wrap.closing .rate-pop{animation:mmzRatePopOut .15s ease forwards}
@keyframes mmzRatePopOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(8px) scale(.98)}}
@media(prefers-reduced-motion:reduce){.rate-pop-wrap,.rate-pop,.rate-pop-wrap.closing,.rate-pop-wrap.closing .rate-pop{animation:none}}
.rate-pop-head{display:flex;align-items:flex-start;gap:10px;text-align:start}
.rate-pop-head>div{flex:1 1 auto;min-width:0}
.rate-pop-kicker{font-size:12px;font-weight:800;color:var(--accent,#e8b34b);letter-spacing:.02em}
.rate-pop-title{margin:3px 0 0;font-size:19px;line-height:1.35;font-weight:900;overflow-wrap:anywhere}
.rate-pop-close{flex:0 0 40px;width:40px;height:40px;min-height:40px;padding:0;border-radius:50%;border:1px solid rgba(232,179,75,.30);background:rgba(232,179,75,.10);color:var(--text,#f5efe0);font-size:16px;display:grid;place-items:center;cursor:pointer}
.rate-pop-sub{margin:8px 0 0;color:var(--dim,#a79fb5);font-size:13.5px;line-height:1.6}
.rate-pop-stars{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:16px}
.rate-pop-star{min-height:64px;padding:7px 0 5px;border-radius:16px;border:1px solid rgba(232,179,75,.16);background:rgba(255,255,255,.035);color:#6f6484;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:inherit;transition:transform .12s,background .12s,border-color .12s,color .12s}
.rate-pop-star .rp-glyph{font-size:31px;line-height:1}
.rate-pop-star .rp-num{font-size:12px;font-weight:800;line-height:1.2;color:var(--dim,#a79fb5)}
.rate-pop-star.on{color:#ffd76a;border-color:rgba(232,179,75,.55);background:rgba(232,179,75,.14)}
.rate-pop-star.on .rp-num{color:#ffd76a}
.rate-pop-star:active{transform:scale(.94)}
.rate-pop-star:focus-visible,.rate-pop-close:focus-visible{outline:2px solid var(--accent,#e8b34b);outline-offset:2px}
.rate-pop-value{min-height:28px;margin-top:13px;font-size:16px;font-weight:900;color:#ffd76a}
.rate-pop-hint{margin:2px 0 0;color:var(--dim,#a79fb5);font-size:12.5px}
@media(max-width:360px){.rate-pop{padding:17px 13px 15px}.rate-pop-stars{gap:6px}.rate-pop-star{min-height:58px;border-radius:14px}.rate-pop-star .rp-glyph{font-size:27px}}
/* v157 (Ahmad 13:29–13:30): discovery filters were confusing.
   Types get their own row of four; the rating toggle gets its own
   full-width row; a summary line states what is shown now. The
   arbitrary year filter was removed entirely at Ahmad's request.
   Critical rules travel in app.js (cache-mismatch proof). */
.disc-types{grid-template-columns:repeat(4,minmax(0,1fr))!important}
.disc-types>*:last-child{grid-column:auto!important}
.disc-toggles{grid-template-columns:minmax(0,1fr)!important;margin-top:8px}
.disc-toggles>*:last-child{grid-column:auto!important}
.disc-active{margin:10px 2px 0;color:var(--dim,#a79fb5);font-size:13px;line-height:1.7}
.disc-active b{color:var(--accent,#e8b34b)}
.disc-reset{background:none;border:0;padding:2px 4px;font:inherit;font-weight:800;color:var(--accent,#e8b34b);text-decoration:underline;cursor:pointer}
@media(max-width:360px){.disc-types .chip{font-size:12px;padding:0 2px}.disc-toggles .chip{font-size:12.5px;padding:0 4px}}
/* v178 (Ahmad 20:16-20:18): the home category bar — الكل / أفلام /
   مسلسلات / أنمي — lives at the top of EVERY «عرض الكل» page too,
   four equal chips, same shape as home. Critical rules travel in
   app.js, mirrored in index.html (cache-mismatch proof). */
.view-all-categories{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px;margin-top:12px}
.view-all-categories .chip{width:100%;min-width:0;height:44px;min-height:44px;padding:0 2px;white-space:nowrap;font-size:13px}
.view-all-categories>*:last-child{grid-column:auto!important}
@media(max-width:360px){.view-all-categories .chip{font-size:12px;padding:0 1px}}
/* v158 (Ahmad 13:32-13:34): «حدّث الآن» wrapped alone under the
   release filters; card action buttons still carried emoji while
   stats/nav went drawn. One row of four equal chips, drawn action
   icons everywhere, and a clear «أتابع حاليًا» entry. Critical
   rules travel in app.js (cache-mismatch proof). */
.upd-filters{grid-template-columns:repeat(4,minmax(0,1fr))!important}
.upd-filters>*:last-child{grid-column:auto!important}
.upd-filters .chip{padding:0 2px;font-size:12.5px;white-space:nowrap}
@media(max-width:360px){.upd-filters .chip{font-size:11.5px;padding:0 1px}}
.card-act-ic,.lib-act-ic{display:grid;place-items:center;color:var(--accent,#e8b34b);line-height:0}
.card-act-ic svg,.lib-act-ic svg{width:19px;height:19px;display:block}
.btn-accent .card-act-ic{color:inherit}
.watch-now-entry{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:46px;min-height:46px;margin-top:8px;border-radius:999px;border:1px solid rgba(232,179,75,.35);background:linear-gradient(165deg,rgba(232,179,75,.16),rgba(232,179,75,.05));color:var(--accent,#e8b34b);font:inherit;font-size:14.5px;font-weight:900;cursor:pointer}
.watch-now-entry .nav-ic{color:inherit}
.watch-now-entry:active{transform:scale(.985)}
/* v163: «عرض الكل» on every home section/row — same elegant pill,
   title and button on one baseline, never wrapping the title away.
   Critical rules travel in app.js (cache-mismatch proof). */
.row-head,.sec-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.row-head{margin:22px 0 0}
.row-head .row-title{margin:0;min-width:0}
.sec-head h2{margin:0;min-width:0}
.view-all-btn{flex:0 0 auto;min-height:36px;padding:6px 14px;border-radius:999px;border:1px solid rgba(232,179,75,.45);background:rgba(232,179,75,.10);color:var(--accent,#e8b34b);font:inherit;font-size:13px;font-weight:900;cursor:pointer;white-space:nowrap}
.view-all-btn:active{transform:scale(.97)}
.view-all-btn:focus-visible{outline:2px solid var(--accent,#e8b34b);outline-offset:2px}
.sec-head-side{display:flex;align-items:center;gap:10px;flex:0 0 auto}
/* v164: news/trailers today + paired top entries, symmetric. */
.entry-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.entry-pair .watch-now-entry{margin-top:0;font-size:13.5px;padding:0 6px;text-align:center;text-decoration:none}
.news-card{display:flex;flex-direction:column;gap:7px;min-width:0} /* v166 trending */ .entry-trio{grid-template-columns:1fr 1fr 1fr}.entry-trio .watch-now-entry{font-size:12.5px;white-space:nowrap;overflow:hidden} .trend-card{position:relative} .trend-rank{position:absolute;top:8px;inset-inline-start:8px;z-index:2;min-width:34px;height:34px;padding:0 8px;display:flex;align-items:center;justify-content:center;border-radius:999px;background:linear-gradient(165deg,#f5c86b,#e8b34b);color:#1a1206;font-weight:900;font-size:14px;box-shadow:0 4px 14px rgba(0,0,0,.45);direction:ltr} 
.news-img{position:relative;display:block;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:linear-gradient(160deg,#2a2140,#120e1a 135%);color:#fff;text-decoration:none}
.news-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.news-img .news-fall{position:absolute;inset:0;display:grid;place-items:center;font-size:34px}
.news-badge{align-self:flex-start}
.news-title{font-weight:900;line-height:1.45;font-size:15px}
.news-orig{font-size:11.5px;color:var(--dim,#a79fb5);line-height:1.35}
.news-meta{font-size:12px;color:var(--dim,#a79fb5)}
.news-card .mini-actions{margin-top:auto}
.news-card .mini-actions a{display:flex;align-items:center;justify-content:center;text-decoration:none}
@media(max-width:360px){.entry-pair .watch-now-entry{font-size:12px}}
/* v164: ratings progress pill sat bottom inline-start (right in RTL)
   over right-aligned headings («التالي» screenshot) — move it to the
   opposite corner under the to-top button, smaller and quieter. */
.rtlb-progress{position:fixed!important;top:auto!important;bottom:calc(12px + env(safe-area-inset-bottom))!important;inset-inline-start:auto!important;inset-inline-end:12px!important;margin:0!important;max-width:36vw;font-size:10px;padding:3px 10px;opacity:.78;z-index:55;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#upnext .sec-head{scroll-margin-bottom:64px}
/* v164 title wrap: balanced lines, no orphan word/number */
.mini-title,.lib-title,.ptitle .font-display,.detail-title,.film-title,.diary-title,.top-rated-title,.rate-pop-title,.mini-fall,.lib-fall,.pfall .font-display,.news-title{text-wrap:balance;hyphens:none;overflow-wrap:break-word;word-break:normal}
/* v165 compatibility fallback where :has() is unsupported */
@supports not selector(:has(*)){
.pactions.act-count-3,.mini-actions.act-count-3,.lib-actions.act-count-3{grid-template-columns:repeat(3,minmax(0,1fr))!important}
.pactions.act-count-1,.mini-actions.act-count-1,.lib-actions.act-count-1{grid-template-columns:minmax(0,1fr)!important}
.pactions.act-count-5>button:last-child,.mini-actions.act-count-5>button:last-child,.lib-actions.act-count-5>button:last-child{grid-column:1/-1!important}
.filters.act-count-2{grid-template-columns:repeat(2,minmax(0,1fr))!important}
.filters.act-count-4,.filters.act-count-8{grid-template-columns:repeat(4,minmax(0,1fr))!important}
.filters.act-count-6{grid-template-columns:repeat(3,minmax(0,1fr))!important}
.mini-poster .mini-noposter-cover~.mini-fall{display:none!important}
}

/* v167 (Ahmad 15:36-15:59): general constants, not one-offs —
   floating ↑ never sits on «عرض الكل»/card actions (shows only on
   upward scroll, hides fast); section headings never orphan their
   emoji/star; reminder banner never sticks to the heading row;
   entry doors are a symmetric 2x2; awards cards share mini shape.
   Critical rules travel in app.js (cache-mismatch proof). */
.to-top{width:40px!important;height:40px!important;min-height:40px!important;font-size:18px!important;inset-inline-end:12px!important;bottom:calc(54px + env(safe-area-inset-bottom))!important;z-index:60!important}
.row-head .row-title,.sec-head h2{flex:1 1 auto;text-wrap:balance;line-height:1.4}
.view-all-btn{padding:6px 12px}
#coming .rem-banner{margin:14px 0 2px!important}
section.plain>.filters{margin-top:14px}
.entry-quad{grid-template-columns:1fr 1fr}
.entry-quad .watch-now-entry{font-size:13.5px;white-space:nowrap;overflow:hidden}
.award-badge{align-self:flex-start}
.award-person{font-weight:900;color:var(--accent,#e8b34b);font-size:13.5px;line-height:1.5}
.award-cat{font-size:12.5px;color:var(--dim,#a79fb5);line-height:1.6}

/* v168 (Ahmad 16:18-16:43): constants audit — no dead space inside
   equal-height cards (actions follow content, card height is the
   row's tallest CONTENT, never a stretched void); news buttons one
   full-width equal shape; watched badge is a drawn eye in a fixed
   corner, never an emoji sitting on poster art text. */
.mini,.news-card,.award-card{display:flex;flex-direction:column}
.sec-grid .mini-actions{margin-top:10px!important;padding-top:0!important}
.sec-grid{align-items:start!important}
.sec-grid>li{align-self:start}
.news-card .mini-actions{display:block!important;width:100%}
.news-card .mini-actions a{width:100%!important;min-height:48px!important;height:48px!important;display:flex!important;align-items:center;justify-content:center;border-radius:14px;font-weight:900;text-decoration:none}
.news-title{min-height:0}
.watched-badge{display:inline-flex!important;align-items:center;gap:4px;top:6px!important;bottom:auto!important;inset-inline-start:6px!important;inset-inline-end:auto!important;background:rgba(10,8,20,.78)!important;border:1px solid rgba(255,215,106,.5)!important;color:#ffe08a!important;font-size:10px!important;font-weight:800;line-height:1;padding:4px 8px!important;border-radius:999px;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
.watched-badge svg{width:13px;height:13px;flex:0 0 auto}
.lib-poster-badges .watched-badge{position:static!important}
.award-cats{display:flex;flex-direction:column;gap:5px;margin-top:2px}
.award-cat-line{display:flex;flex-direction:column;gap:1px;padding:6px 9px;border:1px solid rgba(232,179,75,.22);background:rgba(232,179,75,.06);border-radius:10px}
.award-cat-line b{font-size:12.5px;line-height:1.55;color:var(--text,#f5efe2)}
.award-cat-line span{font-size:11.5px;line-height:1.5;color:var(--dim,#a79fb5)}
.award-cat-line .award-person{font-size:12.5px}

/* v169 (Ahmad 16:44-16:46 «وبوستر sentimental value… هو ده البوستر
   الرسمي مش عارف»): yes — official Norwegian theatrical poster,
   but its ratio (~0.70) is wider than the 2/3 frame, so cover
   cropped the title bleeding to both edges. GENERAL rule: any
   poster whose natural ratio differs from its frame shows WHOLE
   (contain) over a blurred fill of itself — never cropped art,
   never plain bars. Exact 2/3 posters keep filling edge to edge. */
.pwrap:has(img.loaded) .pfall,.mini-poster:has(img.loaded) .mini-fall{opacity:0!important}
.pimg,.libimg,.mini-poster .pimg{object-position:center!important}
.poster-full-wrap{position:relative;overflow:hidden;background:#14101f}
.poster-full-wrap::before{content:"";position:absolute;inset:-12%;z-index:0;background-image:var(--poster-bg);background-size:cover;background-position:center;filter:blur(10px) brightness(.55) saturate(1.15);transform:scale(1.08)}
img.poster-full{object-fit:contain!important;object-position:center!important;z-index:1;background:transparent!important;padding:0!important}
.detail-hero img.pimg-detail.poster-full{background:linear-gradient(160deg,#241d33,#120e1a)!important}
/* v169 (Ahmad 16:49-16:50 «رجوع… طالعة من مكانها… المفروض رجوع
   ما بتبقاش على يمين اللوجو»): root cause — a blanket rule made
   .sideview-back a 44px circle (meant for ✕/× icon buttons), so
   the text «رجوع →» was clipped inside it, squeezed at the edge
   right of the logo. GENERAL header constant: side-page header
   mirrors the home topbar — logo at the start (right in RTL),
   title beside it, back as a full pill at the end (left), never
   a circle, never clipped; every header title shrinks/wraps
   before its action button ever does. */
.sideview-head{display:grid!important;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:10px;padding-inline-start:max(12px,env(safe-area-inset-right));padding-inline-end:max(12px,env(safe-area-inset-left))}
.sideview-brand{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;flex:0 0 40px}
.sideview-brand .top-logo{width:40px;height:40px;flex:0 0 40px;border-radius:12px}
.sideview-head>b{min-width:0;text-wrap:balance;line-height:1.35;overflow-wrap:anywhere}
.sideview-back{width:auto!important;min-width:78px;height:44px;min-height:44px;flex:0 0 auto;padding:0 16px!important;border-radius:999px!important;white-space:nowrap;overflow:visible;display:inline-flex;align-items:center;justify-content:center}
.drawer-head>b,.signin-head>b{flex:1 1 auto;min-width:0;overflow-wrap:anywhere;line-height:1.4}
.drawer-head .drawer-close,.signin-head .signin-close{flex:0 0 44px}
.sec-head,.row-head{min-width:0}
.sec-head h2,.row-head .row-title{min-width:0;overflow-wrap:anywhere}
.sec-head .view-all-btn,.row-head .view-all-btn{flex:0 0 auto}
@media(max-width:340px){.sideview-head{grid-template-columns:36px minmax(0,1fr) auto;gap:8px}.sideview-brand,.sideview-brand .top-logo{width:36px;height:36px;flex-basis:36px}.sideview-back{min-width:68px;padding:0 12px!important}.sideview-head>b{font-size:16px}}

/* v170 (Ahmad 16:56 «نفذ الباقي», no A-vs-B): box-office race,
   episode heatmap, on-this-day. Six symmetric entry doors (2x3),
   money/anniversary cards share the mini shape, heatmap cells are
   one fixed size with a rating colour scale + watched ring.
   Critical rules travel in app.js (cache-mismatch proof). */
.entry-six{grid-template-columns:1fr 1fr}
.entry-six .watch-now-entry{font-size:13.5px;white-space:nowrap;overflow:hidden}
.box-card,.onday-card{display:flex;flex-direction:column}
.money-lines{display:flex;flex-direction:column;gap:5px;margin-top:2px}
.money-line{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;border:1px solid rgba(232,179,75,.22);background:rgba(232,179,75,.06);border-radius:10px;font-size:12.5px;line-height:1.5}
.money-line span{color:var(--dim,#a79fb5)}
.money-line b{color:var(--text,#f5efe2);white-space:nowrap}
.race-bar{height:8px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:2px}
.race-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#b97f22,#ffd76a)}
.onday-badge{align-self:flex-start}
.ep-heat{margin:10px 0 14px;padding:12px;border:1px solid rgba(232,179,75,.25);border-radius:16px;background:linear-gradient(165deg,rgba(232,179,75,.08),rgba(255,255,255,.02))}
.ep-heat-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ep-heat-head b{font-size:15px}
.ep-heat-best{font-size:12.5px;color:var(--dim,#a79fb5);line-height:1.6}
.ep-heat-best b{color:#ffd76a}
.ep-heat-row{display:flex;align-items:flex-start;gap:8px;margin-top:8px}
.ep-heat-label{flex:0 0 52px;padding-top:6px;font-size:12px;font-weight:800;color:var(--dim,#a79fb5);line-height:1.4}
.ep-heat-label small{display:block;font-weight:700;color:#ffd76a}
.ep-heat-cells{display:flex;flex-wrap:wrap;gap:4px;min-width:0}
.ep-cell{width:36px;height:32px;min-height:32px;padding:0;border-radius:9px;border:1px solid rgba(255,255,255,.14);font:inherit;font-size:11.5px;font-weight:900;cursor:pointer;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.55)}
.ep-cell.h-none{background:#2a2438;color:#8f86a3;text-shadow:none}
.ep-cell.h-low{background:#7a2e35}
.ep-cell.h-mid{background:#9a6a1f}
.ep-cell.h-good{background:#2e7d5b}
.ep-cell.h-great{background:#1f9d74}
.ep-cell.h-iconic{background:linear-gradient(165deg,#ffd76a,#e8a33d);color:#241a05;text-shadow:none;box-shadow:0 0 0 2px rgba(255,215,106,.55)}
.ep-cell.on{box-shadow:inset 0 0 0 2px #fff}
.ep-cell.h-iconic.on{box-shadow:0 0 0 2px rgba(255,215,106,.55),inset 0 0 0 2px #241a05}
.ep-cell:active{transform:scale(.94)}
.ep-cell:focus-visible{outline:2px solid var(--accent,#e8b34b);outline-offset:2px}
.ep-heat-legend{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:10px;font-size:11.5px;color:var(--dim,#a79fb5)}
.ep-heat-legend i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-inline-end:4px;vertical-align:-2px}
.ep-row.flash{animation:mmzEpFlash 1.2s ease}
@keyframes mmzEpFlash{0%,60%{background:rgba(232,179,75,.28)}100%{background:transparent}}
@media(prefers-reduced-motion:reduce){.ep-row.flash{animation:none}.ep-cell:active{transform:none}}
@media(max-width:360px){.entry-six .watch-now-entry{font-size:12.5px}.ep-cell{width:33px}.ep-heat-label{flex-basis:46px}}

/* v170 notes (Ahmad 16:58-17:36): symmetry constants — equal boxes,
   centred texts, poster/image absorbs the spare height (never a
   void under the buttons), header areas fixed regardless of DOM
   order/cache mismatch, idle ↑ truly invisible, drawn dice/flame
   with breathing room, scope sub-filters equal thirds. */
.sideview-head{grid-template-areas:"brand title back"!important}
.sideview-brand{grid-area:brand}.sideview-head>b{grid-area:title;text-align:start}
.sideview-back{grid-area:back}
.sec-grid,.hrow{align-items:stretch!important}
.sec-grid{grid-auto-rows:auto!important}
.sec-grid>li,.hrow>li{align-self:stretch!important;min-width:0}
.sec-grid .mini,.hrow .mini{height:100%!important}
.mini{display:flex;flex-direction:column}
.mini-poster,.news-img{flex:1 1 auto!important;min-height:0}
.mini-title,.mini-meta,.mini-why,.news-title,.news-orig,.news-meta,.award-person,.award-cat-line{text-align:center}
.mini-title,.mini-meta{display:block;width:100%}
.genre-chips{min-height:30px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px}
.ratings-row{display:flex;justify-content:center}
.mini .badge,.news-badge,.award-badge,.onday-badge{align-self:center!important;text-align:center}
.sec-grid .mini-actions,.hrow .mini-actions{margin-top:10px!important;padding-top:0!important}
.news-card .mini-actions{margin-top:10px!important}
.to-top{opacity:0!important;pointer-events:none!important}
.to-top.show{opacity:.94!important;pointer-events:auto!important}
.greeting-row{padding-top:12px;margin-top:6px;align-items:center}
.random-pick{margin-top:4px}
.rp-dice{display:grid;place-items:center;line-height:0}
.rp-dice svg{width:30px;height:30px;display:block}
.flame-ic,.nav-ic{display:inline-grid;place-items:center;line-height:0;flex:0 0 auto}
.flame-ic svg{width:19px;height:19px;display:block}
.scope-filters{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px;margin-top:8px}
.scope-filters .chip{width:100%;min-width:0;padding:0 4px;white-space:nowrap}
@media(max-width:360px){.scope-filters .chip{font-size:11.5px}.rp-dice svg{width:26px;height:26px}}

/* v170 (Ahmad 17:40-17:41): every personal list gets the same
   sort (name/year/my rating/IMDb/added) + reverse + cards/condensed
   rows choice. Condensed = one slim bar per title: small poster,
   title/meta/genres, ratings, two-line synopsis, compact actions.
   Critical rules travel in app.js (cache-mismatch proof). */
.list-controls{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:stretch;margin-top:12px}
.list-controls select{min-width:0;height:44px;background:var(--surface,#17141f);color:inherit}
.list-reverse{min-height:44px;padding:0 14px;white-space:nowrap;font-weight:900}
.list-view-toggle{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border:1px solid rgba(232,179,75,.35);border-radius:999px;background:rgba(232,179,75,.07)}
.list-view-toggle button{min-height:36px;padding:0 12px;border:0;border-radius:999px;background:transparent;color:var(--dim,#a79fb5);font:inherit;font-size:12.5px;font-weight:900;cursor:pointer;white-space:nowrap}
.list-view-toggle button.on{background:linear-gradient(165deg,#f5c86b,#e8b34b);color:#241a05}
.list-sort-note{margin:7px 2px 0;font-size:12px;color:var(--dim,#a79fb5)}
.condensed-list{list-style:none;margin:14px 0 0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
.condensed-row{display:grid;grid-template-columns:56px minmax(0,1fr) 74px;gap:10px;align-items:stretch;min-width:0;padding:8px;border:1px solid var(--border,rgba(232,179,75,.22));border-radius:16px;background:var(--surface,#17141f);content-visibility:auto;contain-intrinsic-size:auto 112px}
.condensed-poster{position:relative;width:56px;aspect-ratio:2/3;min-height:84px;border:0;padding:0;border-radius:10px;overflow:hidden;cursor:pointer;color:#fff}
.condensed-poster .mini-fall{position:absolute;inset:0;display:grid;place-items:center;padding:4px;font-size:10px!important;line-height:1.25;text-align:center}
.condensed-poster img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.condensed-main{min-width:0;display:flex;flex-direction:column;gap:3px;text-align:start}
.condensed-title{background:none;border:0;color:inherit;font:inherit;font-size:15.5px;font-weight:900;line-height:1.3;padding:0;cursor:pointer;text-align:start;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:break-word}
.condensed-meta{font-size:12px;color:var(--dim,#a79fb5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.condensed-row .ratings-row{margin-top:2px!important}
.condensed-row .rate-cell{height:24px;min-height:24px;font-size:10px}
.condensed-syn{font-size:12px;line-height:1.55;color:var(--dim,#a79fb5);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.condensed-row .my-rating-box{align-self:flex-start;margin-top:2px;padding:3px 8px;font-size:11px}
.condensed-actions{display:grid;grid-auto-rows:1fr;gap:6px;min-width:0}
.condensed-actions .btn{width:100%;min-height:34px;height:100%;padding:4px 2px;border-radius:11px;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:4px}
.condensed-actions .card-act-ic svg{width:15px;height:15px}
@media(max-width:430px){.list-controls{grid-template-columns:minmax(0,1fr) auto}.list-view-toggle{grid-column:1/-1}.list-view-toggle button{min-height:38px}}
@media(max-width:360px){.condensed-row{grid-template-columns:48px minmax(0,1fr) 64px;gap:8px;padding:7px}.condensed-poster{width:48px;min-height:72px}.condensed-title{font-size:14.5px}.condensed-actions .btn{font-size:10.5px}}
/* v171 (Ahmad 18:22 settings screenshots «الحاجات دي تتعدل وتترسم»):
   settings symmetry + drawn icons everywhere in the drawer — one
   17px line set (gear/sync/user/heart/ban/pin/camera/share/film/tv/
   flower/popcorn/star), no emoji glyphs mixing sizes/colours.
   Bars get a visible track + one fixed label|track|count grid so
   every row starts/ends on the same lines; chips are equal boxes
   with the last row centred (never a lonely «غربي»); decades are
   stacked decade-over-count, never a wrapped dot. Critical rules
   travel in app.js, mirrored in index.html (cache-mismatch proof). */
.set-ic{display:inline-grid;place-items:center;line-height:0;flex:0 0 auto;vertical-align:-3px}
.set-ic svg{width:17px;height:17px;display:block}
h2 .set-ic svg,h3 .set-ic svg,.drawer-head .set-ic svg{width:19px;height:19px}
.drawer-head>b{display:inline-flex;align-items:center;gap:8px}
.drawer section.card h2,.drawer section.card h3{display:flex;align-items:center;gap:7px}
.drawer-nav{padding-top:14px!important}
.drawer-tab{position:relative;overflow:visible!important}
.drawer-tab .tab-badge{top:-8px!important;inset-inline-end:4px!important}
.top-gear .set-ic svg{width:21px;height:21px}
.taste-chips{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.taste-chips .chip{width:100%;height:56px;min-height:56px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;white-space:nowrap;line-height:1.25}
.taste-chips .chip b{font-size:15px;font-variant-numeric:tabular-nums;display:inline-flex;align-items:center;gap:5px}
.taste-chips .chip small{font-size:11px;color:var(--dim,#a79fb5);font-weight:700}
.stat-bar-row{display:grid!important;grid-template-columns:72px minmax(0,1fr) 72px!important;align-items:center;gap:10px;min-height:44px;padding:6px 8px!important;margin-top:4px;border-radius:12px}
.stat-bar-label{font-weight:800;text-align:start;white-space:nowrap}
.stat-bar-count{text-align:end;white-space:nowrap;font-variant-numeric:tabular-nums}
.stat-bar-count small{color:var(--dim,#a79fb5);font-weight:700;font-size:11px}
.stat-bar-row .bar{height:14px;min-width:0;background:rgba(255,255,255,.07);border:1px solid rgba(232,179,75,.20);border-radius:999px;overflow:hidden}
.stat-bar-row .bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#b97f22,#ffd76a)}
.stat-bar-row .bar-rate i{background:linear-gradient(90deg,#8e2434,#e5484d)}
.top-rated-grid{grid-auto-rows:1fr;align-items:stretch}
.top-rated-chip{min-height:64px;height:100%}
.top-rated-title{text-wrap:balance}
.top-rated-score{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border:1px solid rgba(232,179,75,.4);background:rgba(232,179,75,.10);border-radius:999px;font-variant-numeric:tabular-nums}
.top-rated-score .set-ic svg{width:14px;height:14px}
/* v172 (Ahmad 19:09): 9+ chip was title|score grid — the pill starved
   the title column so words broke mid-word (Memorie/s, Godfath/er).
   General: title takes the full chip width, score pill centred under
   it, equal heights kept; no title anywhere breaks mid-word for a
   badge. Greeting hand gold + slightly larger, gear is a real gear. */
.top-rated-chip{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:10px 8px;text-align:center;min-height:56px;height:100%;box-sizing:border-box}
.top-rated-title{width:100%;text-align:center;font-size:15px;line-height:1.35;overflow-wrap:normal;word-break:normal}
.top-rated-score{align-self:center}
.top-greet{height:auto;min-height:44px;white-space:normal}
.top-greet-text{white-space:normal;text-align:center;line-height:1.3;overflow:visible}
.top-greet-text .mmz-ic{color:var(--accent,#e8b34b);width:1.22em;height:1.22em;vertical-align:-.24em}
.qchain .mmz-ic{width:11px;height:11px}
.genre-prefs{display:flex!important;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px}
.genre-prefs .chip{flex:0 0 calc((100% - 16px)/3);width:auto;height:48px;min-height:48px;padding:0 4px;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;font-size:13.5px}
.genre-prefs .chip .set-ic svg{width:15px;height:15px}
.genre-prefs .chip:not(.on):not(.disliked) .set-ic{color:var(--dim,#a79fb5);opacity:.75}
.genre-prefs .chip.disliked{background:var(--crimson,#c81e2b);color:#fff;border-color:transparent}
.decade-chips{display:flex!important;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px}
.decade-chips .chip{flex:0 0 calc((100% - 24px)/4);width:auto;height:58px;min-height:58px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;white-space:nowrap;line-height:1.25}
.decade-chips .chip b{font-size:14.5px;font-variant-numeric:tabular-nums}
.decade-chips .chip small{font-size:11px;color:var(--dim,#a79fb5);font-weight:700;font-variant-numeric:tabular-nums}
.loc-head{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:stretch}
.loc-head .loc-label{display:flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:6px 8px;border:1px solid var(--border,rgba(232,179,75,.22));background:var(--surface2,rgba(255,255,255,.05));border-radius:14px;text-align:center;line-height:1.35}
.loc-head .btn{min-height:48px;height:100%;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
.loc-row{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px;margin-top:8px}
.loc-row select,.loc-row input{min-width:0;height:48px;min-height:48px;box-sizing:border-box}
.loc-row [data-loc-save]{grid-column:1/-1;min-height:48px}
.profile-type-chips .chip .set-ic svg,.share-top4 .set-ic svg{width:16px;height:16px}
@media(max-width:360px){.stat-bar-row{grid-template-columns:60px minmax(0,1fr) 62px!important;gap:8px}.genre-prefs .chip{font-size:12.5px}.decade-chips .chip{flex-basis:calc((100% - 16px)/3)}.taste-chips .chip b{font-size:14px}}

@media(min-width:900px){.condensed-list{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* v171 (Ahmad 18:23 «راجع على اي حاجه عايزه تترسم»): every UI
   emoji/glyph sitewide becomes one drawn SVG set — same 1.12em box,
   same baseline, currentColor — headings, cards, buttons, toasts,
   detail, drawer, avatar presets. Critical CSS travels in app.js,
   mirrored in index.html. */
.mmz-ic{display:inline-grid;place-items:center;width:1.12em;height:1.12em;flex:0 0 auto;line-height:0;vertical-align:-.18em;color:inherit}
.mmz-ic svg{width:100%;height:100%;display:block}
.mmz-ic-gold{color:#f5b93f}.mmz-ic-warn{color:#fbbf24}.mmz-ic-ok{color:#4ade80}
.avatar-preset .mmz-ic,.avatar-preset-btn .mmz-ic{width:.95em;height:.95em;color:#fff;vertical-align:0}
.qchain .mmz-ic{width:1em;height:1em}
.rate-pop-star .rp-glyph .mmz-ic{width:.92em;height:.92em;vertical-align:0}
.ptr-spin .mmz-ic{vertical-align:0}
/* v172 (Ahmad 19:12-19:15): NO rewatch list. Watched = one eye
   toggle everywhere: normal eye marks watched; YELLOW pressed eye
   (aria-pressed=true) = already watched, press again to unwatch
   and it leaves «شاهدته». Grid/row cards: poster fixed 2/3 (never
   flex-shrinks to absorb a taller neighbour — Odyssey vs Possible
   Love), equal row heights, actions pinned to one baseline, the
   synopsis area absorbs spare height, never the poster. */
.btn-watched-on,.lib-act.btn-watched-on,.detail-state.on{background:linear-gradient(165deg,#f5c86b,#e8b34b)!important;color:#241a05!important;border-color:transparent!important}
.btn-watched-on .card-act-ic,.btn-watched-on .lib-act-ic{color:#241a05}
.sec-grid>li,.hrow>li{align-self:stretch!important}
.sec-grid .mini,.hrow .mini{height:100%!important}
.mini-poster{flex:0 0 auto!important;aspect-ratio:2/3!important;width:100%}
.news-img{flex:0 0 auto!important}
.mini .card-syn,.mini .mini-why{flex:1 1 auto}
.sec-grid .mini-actions,.hrow .mini-actions{margin-top:auto!important;padding-top:10px!important}
.award-card .award-cats{flex:0 0 auto}
/* v173 (Ahmad 19:52): a banner that names a destination is itself
   the button — «قريبًا في تقويمك» opens the calendar. General:
   notify(msg,{label,run}) renders one full-width tappable toast
   with a clear open cue; plain confirmations stay plain. */
button.toast{width:100%;font:inherit;cursor:pointer;display:flex;align-items:center;gap:10px;text-align:start}
button.toast:active{transform:scale(.99)}
button.toast:focus-visible{outline:2px solid var(--accent,#e8b34b);outline-offset:2px}
.toast-msg{flex:1 1 auto;min-width:0;line-height:1.55}
.toast-open{flex:0 0 auto;color:var(--accent,#e8b34b);font-weight:900;white-space:nowrap}
.notice-action{width:100%;font:inherit;color:inherit;cursor:pointer;text-align:center}
.notice-action:active{transform:scale(.99)}
.notice-action:focus-visible{outline:2px solid var(--accent,#e8b34b);outline-offset:2px}

/* v174 (Ahmad 19:55-19:56): decades must be distinguished, genre
   hearts are DRAWN GOLD — filled when liked, outline when neutral
   (never a black heart on a gold slab) — and no surface stays plain:
   one MMZ theme layer (deep navy/purple, gold, crimson accent from
   the logo) over drawer cards, stats, chips, notices, rows, forms,
   empty states and the 9+ cards. Critical CSS in app.js, mirrored
   in index.html so a cache mismatch cannot bring plain back. */
body{background-image:radial-gradient(720px 420px at 88% -80px,rgba(232,179,75,.13),transparent 62%),radial-gradient(640px 460px at -12% 34%,rgba(11,30,61,.55),transparent 65%),radial-gradient(520px 380px at 108% 78%,rgba(200,30,43,.07),transparent 62%)}
section.card,.drawer section.card,.signin-card,.onb-card,.where-sheet,.rate-panel,.lib-empty{background-image:linear-gradient(160deg,rgba(232,179,75,.07),rgba(11,30,61,.20) 46%,rgba(255,255,255,.015));border:1px solid rgba(232,179,75,.20);box-shadow:0 14px 34px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.05)}
section.card>h2,section.plain>h2{color:#fff7e0;text-shadow:0 1px 14px rgba(232,179,75,.16)}
section.card>h2 .set-ic,section.plain>h2 .set-ic,section.card>h2 .mmz-ic,section.plain>h2 .mmz-ic,.drawer section.card h3 .set-ic{color:var(--accent,#e8b34b)}
section.card h3:not(.row-title),.drawer section.card h3{border-inline-start:3px solid var(--accent,#e8b34b);padding-inline-start:9px;color:#ffe1a0}
.notice,.lib-empty,.sug-empty{background-image:linear-gradient(150deg,rgba(232,179,75,.10),rgba(11,30,61,.28));border:1px solid rgba(232,179,75,.26);border-inline-start:3px solid var(--accent,#e8b34b);box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.stat,.taste-chips .chip,.profile-type-chips .chip{background-image:linear-gradient(160deg,rgba(232,179,75,.10),rgba(11,30,61,.30));border:1px solid rgba(232,179,75,.26);box-shadow:inset 0 2px 0 rgba(232,179,75,.55),0 8px 20px rgba(0,0,0,.20)}
.stat b,.taste-chips .chip b{color:var(--accent,#e8b34b)}
.taste-chips .chip .set-ic,.profile-type-chips .chip .set-ic{color:var(--accent,#e8b34b)}
.stat-bar-row{background-image:linear-gradient(150deg,rgba(255,255,255,.035),rgba(11,30,61,.22));border:1px solid rgba(232,179,75,.14)}
.follow-row,.diary-row,.cal-row,.sync-row,.sync-entry,.acct,.acct-tile,.person-card,.ep-row,.condensed-row,.season-box,.how-sync,.proxy-box{background-image:linear-gradient(155deg,rgba(232,179,75,.055),rgba(11,30,61,.24));border:1px solid rgba(232,179,75,.18)}
.mini,.lib-card,.watched-card,.pcard,.news-card,.award-card,.trend-card,.box-card,.onday-card{border:1px solid rgba(232,179,75,.20);box-shadow:0 12px 28px rgba(0,0,0,.26),inset 0 1px 0 rgba(255,255,255,.045)}
input,select,textarea{background-image:linear-gradient(160deg,rgba(255,255,255,.035),rgba(11,30,61,.25));border:1px solid rgba(232,179,75,.28)}
input:focus,select:focus,textarea:focus{border-color:var(--accent,#e8b34b);outline:2px solid rgba(232,179,75,.35);outline-offset:1px}
.badge{border:1px solid rgba(232,179,75,.30)}
details.how-sync,details.season-box,details.proxy-box{border-radius:14px;padding:10px 12px}
details>summary{color:#ffe1a0}
/* genre hearts: gold drawn heart, filled=liked, outline=neutral */
.genre-prefs .chip,.onb-genres .chip{background-image:linear-gradient(160deg,rgba(255,255,255,.04),rgba(11,30,61,.34));border:1px solid rgba(232,179,75,.30);color:var(--text,#f3efe6);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
.genre-prefs .chip .set-ic,.onb-genres .chip .set-ic{color:var(--accent,#e8b34b);opacity:1}
.genre-prefs .chip.on,.onb-genres .chip.on{background-image:linear-gradient(160deg,rgba(232,179,75,.30),rgba(146,96,20,.34));border-color:var(--accent,#e8b34b);color:#ffe9b8;box-shadow:0 6px 18px rgba(232,179,75,.18),inset 0 1px 0 rgba(255,255,255,.14)}
.genre-prefs .chip.on .set-ic,.onb-genres .chip.on .set-ic{color:#ffd76a;filter:drop-shadow(0 1px 4px rgba(232,179,75,.65))}
.genre-prefs .chip.disliked{background-image:linear-gradient(160deg,rgba(200,30,43,.42),rgba(90,10,24,.55));border-color:rgba(229,72,77,.65);color:#ffe3e3}
.genre-prefs .chip.disliked .set-ic{color:#ff9a9e}
#settings .dim .set-ic{color:var(--accent,#e8b34b);vertical-align:-3px}
.onb-fav .mmz-ic,.condensed-meta .mmz-ic,.lib-fav{color:var(--accent,#e8b34b)}
.lib-fav{background:rgba(11,30,61,.72);border:1px solid rgba(232,179,75,.45);border-radius:999px;padding:2px 7px}
#dFav .set-ic{color:var(--accent,#e8b34b)}
#dFav.fav-on{background-image:linear-gradient(160deg,rgba(232,179,75,.30),rgba(146,96,20,.34));border:1px solid var(--accent,#e8b34b);color:#ffe9b8}
#dFav.fav-on .set-ic{color:#ffd76a;filter:drop-shadow(0 1px 4px rgba(232,179,75,.65))}
/* decades: distinguished tiles — gold decade, presence meter,
   the strongest decade crowned in full gold; equal boxes always */
.decade-chips .chip{height:86px;min-height:86px;border-radius:18px;padding:7px 5px;gap:2px;position:relative;overflow:hidden;background-image:radial-gradient(120px 70px at 50% -18px,rgba(232,179,75,.20),transparent 70%),linear-gradient(165deg,rgba(33,27,46,.96),rgba(11,30,61,.72));border:1px solid rgba(232,179,75,.38);box-shadow:inset 0 2px 0 rgba(232,179,75,.65),0 9px 22px rgba(0,0,0,.26);color:var(--text,#f3efe6)}
.decade-chips .chip b{color:#ffd76a;font-size:16.5px;letter-spacing:.02em;text-shadow:0 1px 10px rgba(232,179,75,.35)}
.decade-chips .chip small{color:#d8cfb8}
.decade-crown{min-height:15px;display:inline-flex;align-items:center;gap:3px;font-size:10px;font-weight:900;color:#241a05;line-height:1}
.decade-crown .stat-ic svg{width:12px;height:12px}
.decade-meter{display:block;width:80%;height:5px;margin-top:4px;border-radius:999px;background:rgba(255,255,255,.13);overflow:hidden}
.decade-meter i{display:block;height:100%;width:var(--decade-share,20%);border-radius:999px;background:linear-gradient(90deg,#b97f22,#ffd76a)}
.decade-chips .chip.is-top{background-image:linear-gradient(165deg,#f5c86b,#e8b34b 58%,#c98f2b);border-color:#ffe1a0;color:#241a05;box-shadow:0 10px 26px rgba(232,179,75,.30),inset 0 1px 0 rgba(255,255,255,.55)}
.decade-chips .chip.is-top b{color:#241a05;text-shadow:none}
.decade-chips .chip.is-top small{color:#4a3508}
.decade-chips .chip.is-top .decade-meter{background:rgba(36,26,5,.22)}
.decade-chips .chip.is-top .decade-meter i{background:linear-gradient(90deg,#8e2434,#c81e2b)}
/* 9+ cards: poster + meta, never plain text slabs */
.top-rated-chip{display:grid!important;grid-template-columns:54px minmax(0,1fr);align-items:stretch;gap:10px;padding:9px;text-align:start;border-radius:18px;background-image:radial-gradient(180px 110px at 92% -30px,rgba(232,179,75,.16),transparent 70%),linear-gradient(160deg,rgba(33,27,46,.97),rgba(11,30,61,.66));border:1px solid rgba(232,179,75,.34);box-shadow:inset 0 2px 0 rgba(232,179,75,.55),0 10px 24px rgba(0,0,0,.26);color:var(--text,#f3efe6)}
.top-rated-poster{position:relative;display:block;width:54px;aspect-ratio:2/3;align-self:center;border-radius:11px;overflow:hidden;border:1px solid rgba(232,179,75,.35)}
.top-rated-poster img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.top-rated-fall{position:absolute;inset:0;display:grid;place-items:center;color:#ffd76a;font-size:21px;font-weight:900}
.top-rated-main{min-width:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:5px}
.top-rated-title{width:auto;text-align:start;font-size:15px;font-weight:900;color:#fff7e0}
.top-rated-meta{font-size:11.5px;font-weight:700;color:#cfc4a8;line-height:1.45}
.top-rated-score{color:#ffd76a;background:rgba(232,179,75,.14)}
.top-rated-score .stat-ic{color:#ffd76a}
.btn:not(.btn-accent):not(.btn-watched-on),.chip:not(.on):not(.disliked){background-image:linear-gradient(160deg,rgba(255,255,255,.04),rgba(11,30,61,.30));border:1px solid rgba(232,179,75,.24)}
.loc-picker{display:grid;gap:8px}
@media(max-width:360px){.decade-chips .chip{height:82px;min-height:82px}.top-rated-chip{grid-template-columns:46px minmax(0,1fr);gap:8px;padding:8px}.top-rated-poster{width:46px}.top-rated-title{font-size:13.5px}}
/* v174 awards symmetry (Ahmad 19:58, Possible Love/Odyssey +
   Rocky/Debut length comparison): CAUSE — card totals were equal
   but internal rows were not: variable award-category lines
   (1 vs 2), an empty genre row display:none vs 22px of chips,
   and an optional my-rating row shrinking the synopsis, so
   ratings/synopsis/buttons sat at different heights and the
   shorter card showed a dead void above its buttons. GENERAL
   FIX for every awards card: the award-categories area is the
   ONE flexible zone — it stretches/shrinks so every fixed row
   below it (genres 22, ratings, synopsis 54, actions) shares
   the same baseline across neighbours; a single category panel
   stretches with centred text instead of leaving a void; the
   genre slot is reserved even when empty; synopsis height no
   longer changes when my-rating appears (the flexible zone
   absorbs that row too). */
.award-card .award-badge{flex:0 0 26px;height:26px;min-height:26px;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}
.award-card .award-cats{flex:1 1 auto;display:flex;flex-direction:column;gap:5px}
.award-card .award-cat-line{flex:1 1 0;justify-content:center}
.award-card .genre-chips.genre-empty{display:flex!important;flex:0 0 22px!important;height:22px!important;min-height:22px!important}
.award-card .card-syn,.award-card:has(>.my-rating-box)>.card-syn{flex:0 0 54px!important;height:54px!important;min-height:54px!important;max-height:54px!important;-webkit-line-clamp:3!important;line-clamp:3!important}
.award-card .mini-actions,.sec-grid .award-card .mini-actions,.hrow .award-card .mini-actions{margin-top:0!important}
/* v175 (Ahmad 20:00-20:02, Sentimental Value + Widow's Bay):
   ROOT CAUSE of the still-cropped official poster — v169 added
   img.poster-full{object-fit:contain!important}, but the older
   blanket rule .mini-poster .pimg{object-fit:cover!important}
   has HIGHER specificity (two classes beat class+element), so
   cover kept winning and the title bleeding to both edges stayed
   cropped. GENERAL FIX: poster-full selectors outrank every
   blanket cover rule in every poster context, and fitPoster also
   sets inline !important object-fit, so no cache mismatch or
   future blanket rule can crop non-frame-ratio art again.
   Widow's Bay detail: the 92dvh dialog let the underlying awards
   action bars show through/under its bottom edge, overlapping
   the score boxes visually. Detail is now a full-height opaque
   sheet (like person mode) — nothing underneath peeks or
   overlaps; score labels get auto rows, never clipped/overlapped.
   Critical CSS in app.js, mirrored in index.html. */
.mini-poster img.pimg.poster-full,.pwrap img.pimg.poster-full,.lib-poster img.libimg.poster-full,.cal-poster img.pimg.poster-full,.film-card img.poster-full,.diary-poster img.poster-full,.follow-poster img.poster-full,.condensed-poster img.poster-full,.top-rated-poster img.top-rated-img.poster-full,.suggest img.sug-poster.poster-full,.detail-hero img.pimg-detail.poster-full,img.poster-full{object-fit:contain!important;object-position:center!important}
.detail-hero img.pimg-detail.poster-full{background-image:linear-gradient(rgba(10,8,20,.62),rgba(10,8,20,.62)),var(--poster-bg)!important;background-size:cover!important;background-position:center!important}
dialog#detail[open],dialog#detail.dialog-fallback{width:min(100vw,560px)!important;max-width:100vw!important;height:100vh!important;height:100dvh!important;max-height:100vh!important;max-height:100dvh!important;margin:0 auto!important;border-radius:0!important;background:var(--surface,#17141f)!important;padding-top:calc(12px + env(safe-area-inset-top))!important;padding-bottom:calc(28px + env(safe-area-inset-bottom))!important}
dialog#detail::backdrop{background:#05040a!important}
#detail .scoregrid{position:relative;z-index:1}
#detail .scoregrid>div{grid-template-rows:22px minmax(46px,auto)!important;min-height:82px!important}
#detail .scoregrid .svc-badge{grid-template-rows:18px minmax(26px,auto)!important;height:auto!important;min-height:46px!important}

/* v177 (Ahmad 20:07-20:09): avatar adjust/crop editor; landscape
   backdrop art in detail; search blur root fix.
   ROOT CAUSE search: fitPoster added .poster-full-wrap to the
   suggestion <button> itself (the img parent), so its blurred
   ::before covered the WHOLE suggestion row — the huge blur
   rectangle with a tiny poster. Blur fill now only ever lives
   inside a dedicated poster frame, never a button/row. */
.suggest .sug-poster{flex:0 0 44px!important;width:44px!important;height:66px!important;max-width:44px!important;max-height:66px!important;border-radius:10px!important}
.suggest button.poster-full-wrap::before,.suggest li.poster-full-wrap::before{content:none!important;background:none!important}
.detail-hero img.pimg-detail.poster-backdrop{width:min(100%,520px)!important;aspect-ratio:16/9!important;height:auto!important;object-fit:cover!important;object-position:center!important;background:none!important}
.profile-avatar-btns:has(#avatarAdjust){grid-template-columns:repeat(3,minmax(0,1fr))!important;justify-items:stretch}
.avatar-crop-wrap{position:fixed;inset:0;z-index:1400;display:grid;place-items:center;padding:18px;background:rgba(5,4,10,.78);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.avatar-crop-wrap{background:rgba(5,4,10,.92)}}
.avatar-crop{width:min(392px,100%);max-height:calc(100vh - 36px);max-height:calc(100dvh - 36px);overflow:auto;border-radius:26px;padding:20px 18px 18px;text-align:center;color:var(--text,#f5efe0);background:linear-gradient(165deg,#2a2138,#171221 70%);border:1px solid rgba(232,179,75,.38);box-shadow:0 30px 80px rgba(0,0,0,.62)}
.avatar-crop h3{margin:0 0 4px;font-size:19px}
.avatar-crop .dim{color:var(--dim,#a79fb5);font-size:13px;line-height:1.6;margin:0 0 14px}
.avatar-crop-stage{position:relative;width:min(280px,78vw);aspect-ratio:1;margin:0 auto;border-radius:50%;overflow:hidden;border:3px solid rgba(232,179,75,.75);box-shadow:0 16px 40px rgba(0,0,0,.5);touch-action:none;cursor:grab;background:#120e1a}
.avatar-crop-stage:active{cursor:grabbing}
.avatar-crop-stage:focus-visible{outline:3px solid var(--accent,#e8b34b);outline-offset:3px}
.avatar-crop-stage img{position:absolute;left:50%;top:50%;max-width:none;user-select:none;-webkit-user-drag:none;pointer-events:none}
.avatar-crop-zoom{display:flex;align-items:center;gap:12px;margin:16px 2px 4px;font-size:13px;font-weight:800}
.avatar-crop-zoom input{flex:1;accent-color:var(--accent,#e8b34b);min-height:44px}
.avatar-crop-btns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.avatar-crop-btns .btn{min-height:46px;display:inline-flex;align-items:center;justify-content:center}
@media(prefers-reduced-motion:reduce){.avatar-crop-wrap{backdrop-filter:none;-webkit-backdrop-filter:none}}
/* v177 (Ahmad 20:09, eye beside «شاهدته» invisible): ROOT CAUSE —
   .card-act-ic/.lib-act-ic are gold by default; only .btn-accent
   inherited the dark on-gold colour, while .detail-state.on (the
   detail watched button) turned gold-filled but left its eye gold
   on gold. GENERAL contrast rule: on EVERY solid-gold control the
   text AND every drawn icon inherit the dark on-gold colour at
   full opacity — eye, bell, plus, check, chain, star, gear. */
.btn-accent,.btn-watched-on,.detail-state.on,.btn[aria-pressed="true"],.chip.on,.drawer-nav .chip.on,.acct-pill.on,.qchip.linked,.chip.svc.linked,.list-view-toggle button.on,.decade-chips .chip.is-top,.ep-cell.h-iconic,.trend-rank,.search-head-icon,.to-top,.ep-row.on .ep-check,.suggest .sug-add:disabled{color:#241a05!important}
.btn[aria-pressed="true"] .card-act-ic,.btn[aria-pressed="true"] .lib-act-ic,.btn[aria-pressed="true"] .set-ic,.btn[aria-pressed="true"] .stat-ic,.btn[aria-pressed="true"] .mmz-ic,.chip.on .card-act-ic,.chip.on .lib-act-ic,.chip.on .set-ic,.chip.on .stat-ic,.chip.on .mmz-ic,.btn-accent .card-act-ic,.btn-accent .lib-act-ic,.btn-accent .set-ic,.btn-accent .stat-ic,.btn-accent .mmz-ic,.btn-watched-on .card-act-ic,.btn-watched-on .lib-act-ic,.btn-watched-on .set-ic,.btn-watched-on .stat-ic,.btn-watched-on .mmz-ic,.detail-state.on .card-act-ic,.detail-state.on .lib-act-ic,.detail-state.on .set-ic,.detail-state.on .stat-ic,.detail-state.on .mmz-ic,.drawer-nav .chip.on .set-ic,.drawer-nav .chip.on .mmz-ic,.acct-pill.on .set-ic,.acct-pill.on .mmz-ic,.qchip.linked .set-ic,.qchip.linked .mmz-ic,.chip.svc.linked .set-ic,.chip.svc.linked .mmz-ic,.list-view-toggle button.on .set-ic,.list-view-toggle button.on .mmz-ic,.decade-chips .chip.is-top .set-ic,.decade-chips .chip.is-top .stat-ic,.decade-chips .chip.is-top .mmz-ic,.ep-cell.h-iconic .mmz-ic,.trend-rank .mmz-ic,.search-head-icon .set-ic,.search-head-icon .mmz-ic,.to-top .mmz-ic,.ep-row.on .ep-check .mmz-ic,.suggest .sug-add:disabled .mmz-ic{color:inherit!important;opacity:1!important;filter:none!important}
.genre-prefs .chip.on,.onb-genres .chip.on{color:#ffe9b8!important}
.genre-prefs .chip.on .set-ic,.onb-genres .chip.on .set-ic{color:#ffd76a!important}
#dFav.fav-on{color:#ffe9b8!important}
#dFav.fav-on .set-ic{color:#ffd76a!important}
/* v178 (Ahmad 20:10-20:13): detail actions are the same three
   doors as the cards — «أضفه لقائمتي» / «شاهدته» / «أين أشاهده؟»,
   never «أريد مشاهدته». Watched removes the add door (two equal
   doors remain); unreleased swaps watched for «ذكّرني»; where is
   fixed in every state. Icon-over-label keeps three equal columns
   symmetric on narrow phones. */
.detail-states{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;margin-top:12px!important}
.detail-states.detail-states-2{grid-template-columns:repeat(2,minmax(0,1fr))!important}
.detail-states .detail-state{height:58px!important;min-height:58px!important;padding:7px 4px!important;flex-direction:column!important;gap:3px!important;font-size:14px!important;line-height:1.25!important;white-space:normal!important}
.detail-states .detail-state .card-act-ic svg{width:19px!important;height:19px!important}
#dWhereHead{scroll-margin-top:14px}
@media(max-width:360px){.detail-states .detail-state{font-size:13px!important;padding-inline:2px!important}}




/* v181 (Ahmad 21:03-21:05): Avengers card sat lower than Dune and
   «أين أشاهده؟» spilled out of its button. ROOT CAUSES, general:
   (1) optional evidence badges were direct card children, so one
   extra badge pushed ratings/actions down and lengthened only that
   card; (2) action labels were nowrap+visible-overflow in a third-
   of-a-card column. FIX everywhere: one flexible evidence/copy zone
   absorbs optional-row differences, neighbours stretch to one row
   height with actions on one baseline, poster frame never grows,
   and every action label wraps INSIDE its equal button. Destination
   badges («في أخبار اليوم»…) are real doors to that news/section. */
.hrow,.sec-grid,.list2,.lib-grid{align-items:stretch!important}
.hrow>li,.sec-grid>li,.list2>li,.lib-grid>li{align-self:stretch!important;min-width:0!important}
.hrow .mini,.sec-grid .mini,.list2 .pcard,.lib-grid .lib-card{height:100%!important;min-width:0!important}
.mini-poster,.news-img{flex:0 0 auto!important}
.card-flex-zone,.trend-evidence,.box-evidence,.news-copy{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:4px!important;width:100%!important;min-width:0!important}
.trend-evidence{min-height:57px!important}
.news-copy{gap:3px!important}
.news-orig{display:block!important;min-height:16px!important;width:100%!important;text-align:center!important}
.box-evidence .money-lines{width:100%!important}
.mini .card-syn,.mini .mini-why,.pcard .pwhy,.award-card .award-cats{flex:1 1 auto!important}
.mini-actions,.pactions,.lib-actions{margin-top:auto!important;min-width:0!important}
.badge-link{font:inherit!important;cursor:pointer!important;text-decoration:none!important;min-height:26px!important;padding:3px 10px!important;line-height:1.25!important;max-width:100%!important;white-space:normal!important;text-align:center!important}
.badge-link:focus-visible{outline:2px solid var(--accent,#e8b34b)!important;outline-offset:2px!important}
.pactions .btn,.mini-actions .btn,.lib-actions .btn,.condensed-actions .btn,.cal-actions .btn,.detail-states .detail-state{overflow:hidden!important;min-width:0!important;max-width:100%!important}
.card-act-lb,.lib-act-lb,.detail-states .detail-state>span:last-child{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;white-space:normal!important;overflow:hidden!important;text-overflow:clip!important;overflow-wrap:normal!important;word-break:keep-all!important;hyphens:none!important;line-height:1.08!important;text-align:center!important}
.pactions.act-count-3 .card-act-lb,.mini-actions.act-count-3 .card-act-lb,.lib-actions.act-count-3 .lib-act-lb,.pactions:has(>button:nth-child(3):last-child) .card-act-lb,.mini-actions:has(>button:nth-child(3):last-child) .card-act-lb,.lib-actions:has(>button:nth-child(3):last-child) .lib-act-lb{font-size:10px!important}
.pactions.act-count-2 .card-act-lb,.mini-actions.act-count-2 .card-act-lb,.lib-actions.act-count-2 .lib-act-lb,.pactions:has(>button:nth-child(2):last-child) .card-act-lb,.mini-actions:has(>button:nth-child(2):last-child) .card-act-lb,.lib-actions:has(>button:nth-child(2):last-child) .lib-act-lb{font-size:11.5px!important}
.condensed-actions .btn{flex-direction:column!important;gap:1px!important;padding:3px 1px!important}
.detail-stars{display:grid!important;grid-template-columns:repeat(10,minmax(0,1fr))!important;gap:0!important;width:100%!important;max-width:100%!important}
.detail-stars button{width:100%!important;min-width:0!important;height:44px!important;min-height:44px!important;padding:0!important;font-size:clamp(22px,7vw,30px)!important}
.detail-stars .dim{grid-column:1/-1!important;margin:2px 0 0!important;text-align:center!important}
.mini-poster:has(img.loaded) .mini-fall,.pwrap:has(img.loaded) .pfall,.lib-poster:has(img.loaded) .lib-fall{opacity:0!important;visibility:hidden!important}
@media(max-width:360px){.pactions.act-count-3 .card-act-lb,.mini-actions.act-count-3 .card-act-lb,.lib-actions.act-count-3 .lib-act-lb{font-size:9.5px!important}.detail-states .detail-state{font-size:12.5px!important}}

/* v181 (Ahmad 21:06-21:08): logo never cropped, dice a touch
   smaller with less dead gap, search rows one clean line beside
   the poster, lens and × pinned to OPPOSITE physical ends.
   ROOT CAUSES: logo art touched the frame edges inside a 42px
   button carrying a 44px wrap (corners/edges clipped); the type
   badge was its own column starving the title column, so
   «Avengers: / Doomsday» split over two lines with genres/sub
   stacked under it; lens/clear used logical insets that a cache
   mismatch could collapse onto the same end. GENERAL FIX: logo
   art contained with breathing room in an exact-size frame;
   every suggestion is one fixed-height row — poster | one-line
   title over one meta line (type+genres+note) | + — all rows
   equal; lens physically right, × physically left, always. */
.logo-wrap{box-sizing:border-box!important;overflow:hidden!important;background:#04122e!important}
.logo-wrap svg,.logo-wrap .logo-img{inset:3%!important;width:94%!important;height:94%!important;object-fit:contain!important}
.top-home{width:44px!important;height:44px!important;min-height:44px!important;flex:0 0 44px!important;overflow:hidden!important;border-radius:13px!important;padding:0!important}
.top-home .top-logo{width:44px!important;height:44px!important;flex:0 0 44px!important;border-radius:13px!important}
@media(max-width:340px){.top-home,.top-home .top-logo{width:40px!important;height:40px!important;min-height:40px!important;flex-basis:40px!important}}
.greeting-row{gap:10px!important;padding-top:8px!important;margin-top:2px!important}
.random-pick{flex:0 0 56px!important;width:56px!important;height:56px!important;min-height:56px!important;border-radius:16px!important;padding:3px 2px!important;margin-top:0!important}
.rp-dice svg{width:26px!important;height:26px!important}
.random-pick .rp-label{font-size:10.5px!important;line-height:1.1!important}
@media(max-width:430px){.random-pick{flex-basis:54px!important;width:54px!important;height:54px!important;min-height:54px!important}.rp-dice svg{width:25px!important;height:25px!important}}
@media(max-width:340px){.greeting-row{gap:8px!important}.random-pick{flex-basis:50px!important;width:50px!important;height:50px!important;min-height:50px!important}.rp-dice svg{width:23px!important;height:23px!important}}
.suggest-wrap{position:relative!important}
.search-icon{right:18px!important;left:auto!important;inset-inline-start:auto!important;inset-inline-end:auto!important;top:50%!important;transform:translateY(-50%)!important}
.search-clear{position:absolute!important;left:9px!important;right:auto!important;inset-inline-start:auto!important;inset-inline-end:auto!important;top:50%!important;transform:translateY(-50%)!important;width:42px!important;height:42px!important;min-height:42px!important;margin:0!important;padding:0!important;border-radius:50%!important;display:grid!important;place-items:center!important;z-index:4!important}
.search-clear[hidden]{display:none!important}
#titleInput{padding-left:58px!important;padding-right:58px!important}
@media(max-width:380px){.search-icon{right:15px!important}.search-clear{left:7px!important;width:40px!important;height:40px!important;min-height:40px!important}#titleInput{padding-left:54px!important;padding-right:54px!important}}
.suggest li{display:flex!important;align-items:center!important;gap:6px!important;min-width:0!important;max-width:100%!important;height:82px!important;min-height:82px!important}
.suggest li>button:first-child{flex:1 1 auto!important;min-width:0!important;height:82px!important;min-height:82px!important;display:grid!important;grid-template-columns:44px minmax(0,1fr)!important;align-items:center!important;gap:11px!important;padding:7px 10px!important;overflow:hidden!important;text-align:start!important}
.suggest .sug-poster,.suggest .tile-letter{flex:0 0 44px!important;width:44px!important;height:66px!important;max-width:44px!important;max-height:66px!important;border-radius:10px!important}
.suggest .sug-text{display:flex!important;flex-direction:column!important;justify-content:center!important;gap:6px!important;min-width:0!important;overflow:hidden!important}
.suggest .sug-title{display:block!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;font-size:16px!important;line-height:1.3!important;font-weight:900!important;text-align:start!important;unicode-bidi:plaintext!important}
.suggest .sug-year{color:var(--dim,#a79fb5);font-weight:600;font-size:13.5px}
.suggest .sug-meta{display:flex!important;align-items:center!important;gap:5px!important;flex-wrap:nowrap!important;overflow:hidden!important;min-height:22px!important;min-width:0!important}
.suggest .sug-type{flex:0 0 auto!important;white-space:nowrap!important}
.suggest .genre-chips{display:inline-flex!important;flex-wrap:nowrap!important;gap:4px!important;overflow:hidden!important;min-height:0!important;min-width:0!important;margin:0!important}
.suggest .genre-chip{flex:0 0 auto!important;white-space:nowrap!important;min-height:20px!important;font-size:10.5px!important;padding:0 7px!important}
.suggest .sug-sub{flex:0 1 auto!important;min-width:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;font-size:11.5px!important;color:var(--dim,#a79fb5)!important}
.suggest .sug-add{flex:0 0 42px!important;width:42px!important;height:42px!important;min-height:42px!important}
@media(max-width:360px){.suggest .sug-title{font-size:15px!important}.suggest li>button:first-child{gap:9px!important;padding-inline:8px!important}}

/* v182 (Ahmad 21:12): card buttons felt oversized beside the
   poster/title. One proportional control scale everywhere, not a
   one-card shrink: card actions 46->42px with 17px icons and a
   5px grid, detail doors 58->52px, primary controls 48->46px,
   ordinary controls/nav/filters 44->42px. Equal columns, labels,
   baselines and comfortable touch targets are preserved. */
:root{--ctl-h:42px;--ctl-h-lg:46px;--ctl-gap:7px;--ctl-radius:13px}
.pactions,.mini-actions,.lib-actions{gap:5px!important;padding-top:5px!important}
.pactions .btn,.mini-actions .btn,.lib-actions .btn{height:42px!important;min-height:42px!important;padding:2px 1px!important;gap:0!important;border-radius:12px!important}
.card-act-ic svg,.lib-act-ic svg{width:17px!important;height:17px!important}
.detail-states{gap:7px!important}
.detail-states .detail-state{height:52px!important;min-height:52px!important;padding:5px 3px!important;gap:2px!important;font-size:13.5px!important;border-radius:13px!important}
.detail-states .detail-state .card-act-ic svg{width:18px!important;height:18px!important}
.news-card .mini-actions a{height:44px!important;min-height:44px!important;border-radius:13px!important}
.nav a,.nav .navchip,.filters .chip,.lib-filters .chip,.sec-filters .chip,.view-all-categories .chip{height:42px!important;min-height:42px!important}
.cal-actions .btn,.sync-entry-actions .btn,.sync-entry-actions .chip,.sync-entry-actions a,.sync-next,.load-more,.onb-nav>*{height:46px!important;min-height:46px!important}
@media(max-width:360px){.pactions .btn,.mini-actions .btn,.lib-actions .btn{height:40px!important;min-height:40px!important}.detail-states .detail-state{height:50px!important;min-height:50px!important}.nav a,.nav .navchip,.filters .chip,.lib-filters .chip,.sec-filters .chip,.view-all-categories .chip{height:40px!important;min-height:40px!important}}
/* v182 (Ahmad 21:13): four card actions join ONE slim row when
   they can do so cleanly — equal quarters, short «أين؟» label in
   the crowded card only (full «أين أشاهده؟» stays in aria-label
   and on the detail page), icon over one-line label, no wrap, no
   spill. Three/two/one-action rows and detail doors are untouched;
   five actions keep their balanced two-row shape. */
.pactions.act-count-4,.mini-actions.act-count-4,.lib-actions.act-count-4,.pactions:has(>button:nth-child(4):last-child),.mini-actions:has(>button:nth-child(4):last-child),.lib-actions:has(>button:nth-child(4):last-child){display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;grid-auto-flow:row!important;gap:4px!important;width:100%!important}
.pactions.act-count-4>.btn,.mini-actions.act-count-4>.btn,.lib-actions.act-count-4>.btn,.pactions:has(>button:nth-child(4):last-child)>.btn,.mini-actions:has(>button:nth-child(4):last-child)>.btn,.lib-actions:has(>button:nth-child(4):last-child)>.btn{grid-column:auto!important;width:100%!important;min-width:0!important;height:44px!important;min-height:44px!important;padding:3px 0!important;gap:1px!important;border-radius:11px!important}
.pactions.act-count-4 .card-act-ic svg,.mini-actions.act-count-4 .card-act-ic svg,.lib-actions.act-count-4 .lib-act-ic svg,.pactions:has(>button:nth-child(4):last-child) .card-act-ic svg,.mini-actions:has(>button:nth-child(4):last-child) .card-act-ic svg,.lib-actions:has(>button:nth-child(4):last-child) .lib-act-ic svg{width:16px!important;height:16px!important}
.pactions.act-count-4 .card-act-lb,.mini-actions.act-count-4 .card-act-lb,.lib-actions.act-count-4 .lib-act-lb,.pactions:has(>button:nth-child(4):last-child) .card-act-lb,.mini-actions:has(>button:nth-child(4):last-child) .card-act-lb,.lib-actions:has(>button:nth-child(4):last-child) .lib-act-lb{font-size:9px!important;line-height:1.05!important;white-space:nowrap!important}
@media(max-width:360px){.pactions.act-count-4,.mini-actions.act-count-4,.lib-actions.act-count-4,.pactions:has(>button:nth-child(4):last-child),.mini-actions:has(>button:nth-child(4):last-child),.lib-actions:has(>button:nth-child(4):last-child){gap:3px!important}.pactions.act-count-4>.btn,.mini-actions.act-count-4>.btn,.lib-actions.act-count-4>.btn,.pactions:has(>button:nth-child(4):last-child)>.btn,.mini-actions:has(>button:nth-child(4):last-child)>.btn,.lib-actions:has(>button:nth-child(4):last-child)>.btn{height:42px!important;min-height:42px!important}.pactions.act-count-4 .card-act-lb,.mini-actions.act-count-4 .card-act-lb,.lib-actions.act-count-4 .lib-act-lb,.pactions:has(>button:nth-child(4):last-child) .card-act-lb,.mini-actions:has(>button:nth-child(4):last-child) .card-act-lb,.lib-actions:has(>button:nth-child(4):last-child) .card-act-lb{font-size:8.5px!important}}
@media(max-width:340px){.pactions.act-count-4 .card-act-lb,.mini-actions.act-count-4 .card-act-lb,.lib-actions.act-count-4 .lib-act-lb,.pactions:has(>button:nth-child(4):last-child) .card-act-lb,.mini-actions:has(>button:nth-child(4):last-child) .card-act-lb,.lib-actions:has(>button:nth-child(4):last-child) .card-act-lb{font-size:8px!important}.pactions.act-count-4 .card-act-ic svg,.mini-actions.act-count-4 .card-act-ic svg,.lib-actions.act-count-4 .lib-act-ic svg,.pactions:has(>button:nth-child(4):last-child) .card-act-ic svg,.mini-actions:has(>button:nth-child(4):last-child) .card-act-ic svg,.lib-actions:has(>button:nth-child(4):last-child) .lib-act-ic svg{width:15px!important;height:15px!important}}
@media(max-width:320px){.pactions.act-count-4,.mini-actions.act-count-4,.lib-actions.act-count-4,.pactions:has(>button:nth-child(4):last-child),.mini-actions:has(>button:nth-child(4):last-child),.lib-actions:has(>button:nth-child(4):last-child){gap:2px!important}.pactions.act-count-4 .card-act-lb,.mini-actions.act-count-4 .card-act-lb,.lib-actions.act-count-4 .lib-act-lb,.pactions:has(>button:nth-child(4):last-child) .card-act-lb,.mini-actions:has(>button:nth-child(4):last-child) .card-act-lb,.lib-actions:has(>button:nth-child(4):last-child) .lib-act-lb{font-size:7.5px!important}.pactions.act-count-4 .card-act-ic svg,.mini-actions.act-count-4 .card-act-ic svg,.lib-actions.act-count-4 .lib-act-ic svg,.pactions:has(>button:nth-child(4):last-child) .card-act-ic svg,.mini-actions:has(>button:nth-child(4):last-child) .card-act-ic svg,.lib-actions:has(>button:nth-child(4):last-child) .lib-act-ic svg{width:14px!important;height:14px!important}}
/* v184 (Ahmad 21:54): the one-line because-capsule truncated the
   anchor («Once Upon a Ti…») — a heading must never hide the very
   title it names. The capsule is now a small two-row plaque beside
   «عرض الكل»: gold lead + rating chip on the first row, the FULL
   anchor title on its own row beneath (balanced wrap only for a
   genuinely long title, never ellipsis), themed gradient with a
   gold start bar so it is never plain. */
.row-head:has(.because-head){flex-wrap:nowrap!important;align-items:center!important}
.row-head .row-title:has(.because-head){flex:1 1 auto!important;min-width:0!important}
.row-head:has(.because-head) .view-all-btn{align-self:center!important}
.because-head{display:grid!important;grid-template-areas:"lead rate" "anchor anchor"!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;column-gap:8px!important;row-gap:1px!important;min-width:0!important;max-width:100%!important;padding:7px 11px 8px!important;border:1px solid rgba(232,179,75,.34)!important;border-inline-start:3px solid var(--accent,#e8b34b)!important;border-radius:15px!important;background:linear-gradient(165deg,rgba(232,179,75,.16),rgba(232,179,75,.04) 58%,rgba(224,35,46,.07))!important;box-shadow:inset 0 1px 0 rgba(255,225,160,.13),0 4px 14px rgba(0,0,0,.22)}
.because-lead{grid-area:lead!important;color:var(--accent,#e8b34b)!important;font-size:12.5px!important;font-weight:900!important;line-height:1.35!important;white-space:nowrap!important}
.because-anchor{grid-area:anchor!important;min-width:0!important;overflow:visible!important;text-overflow:clip!important;white-space:normal!important;text-wrap:balance!important;overflow-wrap:anywhere!important;color:#ffe9bb!important;font-size:clamp(13.5px,4vw,16px)!important;font-weight:900!important;line-height:1.3!important;letter-spacing:.1px}
.because-rate{grid-area:rate!important;display:inline-flex!important;align-items:center!important;gap:3px!important;padding:1px 8px!important;border-radius:999px!important;background:linear-gradient(165deg,#f5c86b,#e8b34b)!important;color:#241a05!important;font-size:12px!important;font-weight:900!important;line-height:1.5!important;white-space:nowrap!important}
.because-rate svg{width:12px!important;height:12px!important;color:#241a05!important}
@media(max-width:360px){.because-head{padding:6px 9px 7px!important;column-gap:6px!important}.because-lead{font-size:12px!important}.because-anchor{font-size:13px!important}.because-rate{padding:1px 7px!important;font-size:11.5px!important}}

/* v184 (Ahmad 21:49-21:51): «ايه القرف ده» — evidence badges
   («في أخبار اليوم»/«في شباك التذاكر #1»/«صدر حديثًا») ballooned
   into huge red slabs and neighbour cards ended at different
   heights. ROOT CAUSES, general: (1) .badge-link{font:inherit}
   silently overrode the 11px badge size with the card's ~17px,
   so every badge wrapped to two fat lines; (2) direct-child
   cards in a horizontal row carried height:100%, which defeats
   align-self:stretch (percentage of an indefinite row height =
   auto), so a card with one more badge grew taller than its
   neighbour instead of the flex zone absorbing it. FIX: badges
   back to small one-line pills everywhere (11px, 22px tall,
   nowrap), direct row cards stretch with height:auto, nested
   grid cards keep height:100%. */
.badge,.badge-link{font-size:11px!important;font-weight:800!important;line-height:1.3!important;min-height:22px!important;padding:2px 9px!important;white-space:nowrap!important;max-width:100%!important}
.badge-link{font-family:inherit!important}
.badge svg,.badge-link svg,.badge .mmz-ic svg,.badge-link .mmz-ic svg{width:12px!important;height:12px!important}
.trend-evidence{min-height:0!important;gap:3px!important}
.hrow>.mini,.hrow>.pcard{align-self:stretch!important;height:auto!important}
.sec-grid>li>.mini,.list2>li>.pcard,.lib-grid>li>.lib-card{height:100%!important}
/* v184 compact seasons (Ahmad 21:51, inspired by Letterboxd/
   IMDb/RT season pickers): season count beside the heading,
   season badges as a compact picker row — tap a badge and only
   that season's episodes drop open (accordion); episode rows
   are slim one-glance rows, heatmap cells a touch smaller. */
.ep-head{display:flex!important;align-items:center!important;gap:8px!important;flex-wrap:wrap!important}
.ep-season-count{display:inline-flex!important;align-items:center!important;padding:2px 10px!important;border-radius:999px!important;background:linear-gradient(165deg,rgba(232,179,75,.22),rgba(232,179,75,.08))!important;border:1px solid rgba(232,179,75,.4)!important;color:#ffe9bb!important;font-size:12px!important;font-weight:900!important}
.season-chips{display:flex!important;gap:6px!important;flex-wrap:wrap!important;margin:8px 0 2px!important}
.season-chip{display:inline-flex!important;align-items:center!important;gap:5px!important;min-height:34px!important;padding:4px 12px!important;border-radius:999px!important;border:1px solid rgba(232,179,75,.35)!important;background:rgba(232,179,75,.07)!important;color:#f3efe6!important;font:inherit!important;font-size:13px!important;font-weight:800!important;cursor:pointer!important}
.season-chip small{color:var(--dim,#a79fb5)!important;font-size:11px!important;font-weight:700!important}
.season-chip.on{background:linear-gradient(165deg,#f5c86b,#e8b34b)!important;color:#241a05!important;border-color:transparent!important}
.season-chip.on small{color:#5a430f!important}
.season-box{margin-top:6px!important}
.season-box summary{height:44px!important;min-height:44px!important;padding:0 12px!important}
.ep-list{gap:5px!important;padding:6px!important}
.ep-row{min-height:48px!important;padding:5px 8px!important;gap:8px!important;border-radius:11px!important}
.ep-check{width:36px!important;height:36px!important;min-height:36px!important;flex:0 0 36px!important;font-size:15px!important}
.ep-main{gap:1px!important;min-width:0!important}
.ep-title{font-size:14.5px!important;line-height:1.25!important}
.ep-meta{font-size:12px!important;line-height:1.3!important}
.ep-syn-btn{font-size:12px!important;padding:1px 0!important}
.ep-row{cursor:pointer!important}
.ep-open{display:flex!important;flex-direction:column!important;gap:1px!important;width:100%!important;background:none!important;border:0!important;color:inherit!important;font:inherit!important;text-align:start!important;padding:2px 0!important;cursor:pointer!important;min-height:40px!important;justify-content:center!important}
.ep-num{color:#ffd76a!important;font-weight:800!important}
.ep-panel{display:block!important;margin-top:4px!important;padding-top:6px!important;border-top:1px solid rgba(232,179,75,.22)!important}
.ep-panel[hidden]{display:none!important}
.ep-row.open{border-color:rgba(232,179,75,.55)!important}
.ep-heat{padding:10px!important}
.ep-cell{min-height:30px!important;font-size:11.5px!important}
@media(max-width:360px){.season-chip{min-height:32px!important;padding:3px 10px!important;font-size:12.5px!important}.ep-title{font-size:13.5px!important}}
/* v184 (Ahmad 21:54): search face felt dumb — duplicate solid
   lenses, a tall empty card, and the input lens parked on the
   pill's edge. One focal point now: the lens sits in a gold
   medallion INSIDE the pill (7px inset, mirrored by the clear
   x at the opposite end), the head icon steps back to a quiet
   outline, the card is tighter, and the placeholder starts
   beside the lens instead of floating mid-pill. */
.search-card{padding:16px!important;border-radius:22px!important}
.search-head{gap:10px!important;margin-bottom:12px!important}
.search-head-icon{flex:0 0 40px!important;width:40px!important;height:40px!important;border-radius:13px!important;background:rgba(232,179,75,.10)!important;border:1px solid rgba(232,179,75,.35)!important;color:var(--accent,#e8b34b)!important;box-shadow:none!important}
.search-head-icon svg{width:19px!important;height:19px!important}
.search-head h2{font-size:19px!important;line-height:1.3!important;margin:0!important}
.search-head p{font-size:12.5px!important;line-height:1.55!important;margin-top:1px!important}
.suggest-wrap{position:relative!important;width:100%!important;max-width:100%!important;min-width:0!important}
#titleInput{box-sizing:border-box!important;width:100%!important;max-width:100%!important;height:54px!important;min-height:54px!important;border-radius:999px!important;padding-right:56px!important;padding-left:52px!important;text-align:start!important}
#titleInput::placeholder{text-align:right!important}
.search-icon{position:absolute!important;right:7px!important;left:auto!important;top:50%!important;transform:translateY(-50%)!important;width:40px!important;height:40px!important;border-radius:50%!important;display:grid!important;place-items:center!important;background:linear-gradient(145deg,#f5c86b,#d99a2b)!important;color:#241a05!important;box-shadow:0 6px 16px rgba(232,179,75,.30),inset 0 1px 0 rgba(255,255,255,.35)!important;z-index:3!important;pointer-events:none!important}
.search-icon svg{width:19px!important;height:19px!important;fill:none!important;stroke:currentColor!important;stroke-width:2.4!important;stroke-linecap:round!important}
.search-clear{left:7px!important;right:auto!important;width:40px!important;height:40px!important;min-height:40px!important}
.search-hint{margin-top:8px!important;font-size:12px!important}
@media(max-width:380px){.search-card{padding:14px!important}.search-head-icon{flex-basis:36px!important;width:36px!important;height:36px!important;border-radius:12px!important}.search-head h2{font-size:17.5px!important}#titleInput{height:52px!important;min-height:52px!important;padding-right:52px!important;padding-left:48px!important}.search-icon{right:6px!important;width:36px!important;height:36px!important}.search-clear{left:6px!important;width:36px!important;height:36px!important;min-height:36px!important}}


`;
document.head.appendChild(_cs); }catch{}
/* v169 general poster fit (see CSS above): measure every poster
   image as it loads; non-frame-ratio art gets poster-full. */
try{
 const POSTER_SEL="img.pimg,img.libimg,.mini-poster img,.pwrap img,.lib-poster img,.cal-poster img,.film-card img,img.pimg-detail,.diary-poster img,.follow-poster img,.condensed-poster img,img.top-rated-img,img.sug-poster";
 const fitPoster=img=>{
  try{
   if(!img||!img.naturalWidth||!img.naturalHeight) return;
   img.classList.add("loaded"); /* v181: complete/cached posters never leave fallback title peeking under contained art */
   if(img.dataset.posterTitle==="Baywatch") return; /* baked bars: zoom-crop stays */
   const _src0=img.currentSrc||img.src;
   if(img.dataset.fitSrc===_src0) return; /* v180 perf: refitting every poster on every DOM mutation forced layout reads (clientWidth) mid-scroll — freeze/lag */
   img.dataset.fitSrc=_src0;
   /* card frames are 2/3 by design; only detail measures */
   const frame=img.classList.contains("pimg-detail")&&img.clientWidth&&img.clientHeight?img.clientWidth/img.clientHeight:2/3;
   const ratio=img.naturalWidth/img.naturalHeight;
   /* v180 (Ertugrul): landscape art in a portrait card is a backdrop/
      title-card, never a poster — replace it via the bypass chain
      once instead of showing huge blur bars. Detail keeps its banner. */
   if(ratio>1.05&&!img.classList.contains("pimg-detail")&&img.dataset.posterTitle&&!img.dataset.landscapeRetry){
     img.dataset.landscapeRetry="1";
     setTimeout(()=>{ try{ window.__mmzPosterRetry&&window.__mmzPosterRetry(img); }catch{} },60);
   }
   const wrap=img.parentElement;
   /* v177: blur fill belongs ONLY to a dedicated poster frame.
      A suggestion img's parent is the row <button> — wrapping it
      painted the blurred ::before over the whole row (huge blur
      rectangle, tiny poster, title buried). */
   const frameWrap=wrap&&wrap.matches&&wrap.matches(".mini-poster,.pwrap,.lib-poster,.cal-poster,.diary-poster,.follow-poster,.condensed-poster,.top-rated-poster")?wrap:null;
   if(wrap&&!frameWrap) wrap.classList.remove("poster-full-wrap");
   /* v177: landscape/backdrop art (ratio>1.05) in detail is a
      16/9 banner, not a portrait poster with giant blur bars. */
   if(img.classList.contains("pimg-detail")&&ratio>1.05){
     img.classList.remove("poster-full"); img.classList.add("poster-backdrop");
     img.style.removeProperty("object-fit"); img.style.removeProperty("object-position");
     img.style.removeProperty("--poster-bg"); return;
   }
   img.classList.remove("poster-backdrop");
   if(Math.abs(ratio-frame)/frame<=0.003){ /* v181: even ~1% crop can cut title letters at poster edges */
     img.classList.remove("poster-full");
     img.style.removeProperty("object-fit"); img.style.removeProperty("object-position");
     img.style.removeProperty("--poster-bg");
     if(frameWrap) frameWrap.classList.remove("poster-full-wrap");
     return;
   }
   img.classList.add("poster-full");
   /* v175: inline !important — blanket cover rules can never win */
   img.style.setProperty("object-fit","contain","important");
   img.style.setProperty("object-position","center","important");
   const src=img.currentSrc||img.src;
   if(src) img.style.setProperty("--poster-bg",`url("${src.replace(/"/g,"%22")}")`);
   if(frameWrap){
     frameWrap.classList.add("poster-full-wrap");
     if(src) frameWrap.style.setProperty("--poster-bg",`url("${src.replace(/"/g,"%22")}")`);
   }
  }catch{}
 };
 document.addEventListener("load",e=>{ const t=e.target;
   if(t&&t.tagName==="IMG"&&t.matches&&t.matches(POSTER_SEL)) fitPoster(t); },true);
 const scanPosters=()=>{ try{ document.querySelectorAll(POSTER_SEL).forEach(img=>{
   if(img.complete&&img.naturalWidth) fitPoster(img); }); }catch{} };
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",scanPosters);
 else scanPosters();
 let _fitT=0; const _fitQueue=new Set();
 new MutationObserver(muts=>{ /* v180 perf: fit ONLY newly added posters; rescanning+measuring every poster on each mutation batch was a scroll-freeze source */
   for(const mu of muts) for(const n of mu.addedNodes){ if(n.nodeType!==1) continue;
     if(n.tagName==="IMG"&&n.matches?.(POSTER_SEL)) _fitQueue.add(n);
     else n.querySelectorAll?.(POSTER_SEL).forEach(i=>_fitQueue.add(i)); }
   if(!_fitQueue.size) return; clearTimeout(_fitT);
   _fitT=setTimeout(()=>{ const q=[..._fitQueue]; _fitQueue.clear();
     q.forEach(img=>{ if(img.complete&&img.naturalWidth) fitPoster(img); }); },120); })
   .observe(document.documentElement,{childList:true,subtree:true});
}catch{}


/* v47 export/import arrows (Ahmad): one symmetric icon set everywhere —
   export = arrow DOWN into tray (download/out), import = arrow UP out of
   tray (upload/in). Inline SVG in a fixed flex slot so RTL bidi can never
   flip icon position between the two buttons again. */
const ioIcon=dir=>`<span class="io-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${dir==="down"?'<path d="M12 3v11"/><path d="m7 10 5 5 5-5"/>':'<path d="M12 14V3"/><path d="m7 7 5-5 5 5"/>'}<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg></span>`;
const ICON_EXPORT=ioIcon("down"), ICON_IMPORT=ioIcon("up");
/* v140 (Ahmad 12:14 broken top logo): ROOT CAUSE — v137 dropped the
   icons from precache to speed takeover, and activate deletes the old
   shell cache (where the runtime-cached icon lived), so after EVERY
   update the 34KB icon-192 had to refetch; on weak 4G the SW answered
   504 and Chrome showed its broken-image glyph. Fix, three layers:
   (1) inline SVG logo painted instantly underneath, (2) PNG on top
   removes itself on error revealing the SVG, (3) SW keeps icons in a
   persistent asset cache that updates never delete + precaches 192. */
const LOGO_SVG=`<svg viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" fill="#04122e"/><path d="M84 428 L84 96 L150 96 L256 300 L256 392 L196 268 L196 428 Z" fill="#f5b93f"/><path d="M428 428 L428 96 L362 96 L256 300 L256 392 L316 268 L316 428 Z" fill="#e0232e"/><path d="M240 330 L282 352 L240 374 Z" fill="#ffd76a"/></svg>`;
const logoHtml=(cls,size,alt)=>`<span class="logo-wrap ${cls}" style="width:${size}px;height:${size}px" role="img" aria-label="${alt||"شعار MMZ"}">${LOGO_SVG}<img class="logo-img" src="icon-192.png?v=92" alt="" width="${size}" height="${size}" decoding="async" onerror="this.remove()"></span>`;
/* v154 (Ahmad 13:14): the four quick stats were plain numbers and
   only «قيّمتها» carried an emoji star. One drawn SVG set instead —
   eye / list / star / star — same 18px glyph in the same 30px
   medallion in the same place on all four tiles. No emoji. */
const STAT_ICONS={
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2.2M3.5 12l1 1 2-2.2M3.5 18l1 1 2-2.2"/>',
 star:'<path d="m12 3.6 2.55 5.17 5.7.83-4.12 4.02.97 5.68L12 16.62l-5.1 2.68.97-5.68L3.75 9.6l5.7-.83Z"/>',
 starFill:'<path d="m12 3.6 2.55 5.17 5.7.83-4.12 4.02.97 5.68L12 16.62l-5.1 2.68.97-5.68L3.75 9.6l5.7-.83Z" fill="currentColor" stroke="none"/>'
};
const statIcon=k=>`<span class="stat-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${STAT_ICONS[k]}</svg></span>`;
/* v155 (Ahmad 13:15): drawn icons are worthwhile on the main nav
   too — same 17px line set, gold, no emoji cheapness. Only here
   and the stats; deeper surfaces keep their text labels. */
const NAV_ICONS={
 tonight:'<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5A6.8 6.8 0 0 1 12 3.5Z"/><path d="m17.5 3.5.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6Z"/>',
 discover:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
 releases:'<rect x="3" y="5" width="18" height="15" rx="2.5"/><path d="M3 9.5h18M7.5 5l2.5 4.5M13 5l2.5 4.5"/>',
 calendar:'<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 diary:'<path d="M6 3.5h13v17H6.5A2.5 2.5 0 0 1 4 18V6A2.5 2.5 0 0 1 6 3.5Z"/><path d="M4 18a2.5 2.5 0 0 1 2.5-2.5H19"/>',
 lists:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5Z"/><path d="M5 19.5V4.5M19 18v3H6.5"/>',
 follow:'<circle cx="9" cy="8.5" r="3.5"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0"/><path d="M16 5.6a3.5 3.5 0 0 1 0 5.8M17.5 14.9A5.5 5.5 0 0 1 20.5 20"/>',
 globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5Z"/>',
 palette:'<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-.8-.6-1.3-.6-2.1 0-1 .8-1.7 1.9-1.7H17a4 4 0 0 0 4-4c0-4.2-4-7.5-9-7.5Z"/><circle cx="7.5" cy="10.5" r="1" fill="currentColor"/><circle cx="11" cy="7" r="1" fill="currentColor"/><circle cx="15.5" cy="9" r="1" fill="currentColor"/>',
 play:'<circle cx="12" cy="12" r="8.5"/><path d="m10 8.2 6 3.8-6 3.8Z" fill="currentColor" stroke="none"/>',
 news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2Z"/><path d="M17 8h2a1 1 0 0 1 1 1v8a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7M7 17h4"/>',
 trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4M12 14v3M8.5 20h7M10 17h4l.7 3H9.3Z"/>',
 ticket:'<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v1a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1a2.5 2.5 0 0 0 0-5Z"/><path d="M13 6v2M13 11v2M13 16v2"/>'
};
const flameIcon=()=>`<span class="flame-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.5c.8 3.2-.6 5-2 6.6C8.7 10.6 7.5 12 7.5 14a4.6 4.6 0 0 0 9.2 0c0-1.5-.7-2.7-1.5-3.9-.4 1-1 1.7-1.9 2.2.5-3.4-.1-6.8-1.3-9.8Z" fill="#f97316"/><path d="M12 21.5a6.8 6.8 0 0 1-6.8-6.8c0-2.9 1.8-5 3.4-6.9C10.3 5.8 11.8 4 12 1.8c2.9 2.4 4 5.2 3.7 8 .8-.6 1.4-1.4 1.8-2.4 1.6 2 3.3 4.1 3.3 7.3A6.8 6.8 0 0 1 12 21.5Z" fill="none" stroke="#fb923c" stroke-width="1.4" stroke-linejoin="round"/></svg></span>`;
const diceIcon=()=>`<span class="rp-dice" aria-hidden="true"><svg viewBox="0 0 48 48"><defs><linearGradient id="mmzDice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7e0"/><stop offset="1" stop-color="#e8d9b0"/></linearGradient></defs><rect x="5" y="5" width="38" height="38" rx="10" fill="url(#mmzDice)" stroke="#b97f22" stroke-width="2"/><circle cx="15" cy="15" r="3.6" fill="#241a05"/><circle cx="33" cy="15" r="3.6" fill="#c81e2b"/><circle cx="24" cy="24" r="3.8" fill="#241a05"/><circle cx="15" cy="33" r="3.6" fill="#241a05"/><circle cx="33" cy="33" r="3.6" fill="#241a05"/></svg></span>`;
const navIcon=k=>`<span class="nav-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${NAV_ICONS[k]}</svg></span>`;
/* v171: one drawn icon set for the whole settings drawer (Ahmad
   18:22 «تتعدل وتترسم») — same 17px line weight as nav/stats,
   currentColor so gold-on-dark and black-on-gold both read. */
const SET_ICONS={
 gear:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94L14.4 2.81c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>',
 sync:'<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20.5 3.5v4h-4"/>',
 user:'<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
 heart:'<path d="M12 20.3 4.6 13a4.9 4.9 0 0 1 0-6.9 5 5 0 0 1 7.4.7 5 5 0 0 1 7.4-.7 4.9 4.9 0 0 1 0 6.9Z"/>',
 heartFill:'<path d="M12 20.3 4.6 13a4.9 4.9 0 0 1 0-6.9 5 5 0 0 1 7.4.7 5 5 0 0 1 7.4-.7 4.9 4.9 0 0 1 0 6.9Z" fill="currentColor" stroke="none"/>',
 ban:'<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
 pin:'<path d="M12 21s-6.5-5.4-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.6 12 21 12 21Z"/><circle cx="12" cy="10.6" r="2.3"/>',
 camera:'<path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.4"/>',
 share:'<path d="M12 15V4"/><path d="m7.5 8 4.5-4.5L16.5 8"/><path d="M5 13v6a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6"/>',
 film:'<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4"/>',
 tv:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="m8 3.5 4 3.5 4-3.5"/>',
 flower:'<circle cx="12" cy="7.5" r="2.8"/><circle cx="16.3" cy="10.6" r="2.8"/><circle cx="14.6" cy="15.7" r="2.8"/><circle cx="9.4" cy="15.7" r="2.8"/><circle cx="7.7" cy="10.6" r="2.8"/><circle cx="12" cy="11.8" r="1.4" fill="currentColor" stroke="none"/>',
 popcorn:'<path d="M6 9.5 7.4 20a1.5 1.5 0 0 0 1.5 1.3h6.2A1.5 1.5 0 0 0 16.6 20L18 9.5"/><path d="M5 9.5h14M9.5 9.5 10.3 21M14.5 9.5 13.7 21"/><path d="M7 9.5a2.6 2.6 0 0 1 .6-5.1A3 3 0 0 1 12 3a3 3 0 0 1 4.4 1.4A2.6 2.6 0 0 1 17 9.5"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const setIcon=k=>`<span class="set-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${SET_ICONS[k]||""}</svg></span>`;

/* v171 sitewide drawn icons (Ahmad 18:23): templates/toasts written
   over 170 versions carry emoji glyphs (🎬⭐🔔🎟️📺…) that render in
   mixed sizes/colours per phone. One general layer instead of 500
   spot edits: every emoji text node in the live DOM is swapped for
   the same drawn SVG set (nav/stats/settings line weight), including
   dynamically rendered surfaces and toasts. Plain-text contexts are
   untouched: share/clipboard text, attributes, inputs/options, and
   work/person titles + user names (a title's own glyph is data). */
const MMZ_ICON_PATHS={
"🎬":'<path d="M3.5 9.5h17V19a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 19Z"/><path d="m4 4.5 16-1.2.4 4.2-16 1.2Z"/><path d="m8 4.2 2.6 3.9M13 3.8l2.6 3.9M18 3.4l2.4 3.6"/>',
"🎞":SET_ICONS.film,"⭐":STAT_ICONS.starFill,"★":STAT_ICONS.starFill,"☆":STAT_ICONS.star,
"🔔":'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
"🎟":NAV_ICONS.ticket,"📺":SET_ICONS.tv,"📅":NAV_ICONS.calendar,"🗓":NAV_ICONS.calendar,
"♥":SET_ICONS.heartFill,"👁":STAT_ICONS.eye,
"📚":'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5Z"/><path d="M5 19.5V4.5M19 18v3H6.5"/><path d="M9 7.5h6"/>',
"🔗":'<path d="M10 14a5 5 0 0 0 7.1 0l2.4-2.4a5 5 0 0 0-7.1-7.1L11 5.9"/><path d="M14 10a5 5 0 0 0-7.1 0L4.5 12.4a5 5 0 0 0 7.1 7.1L13 18.1"/>',
"🏆":NAV_ICONS.trophy,"🍿":SET_ICONS.popcorn,
"⏳":'<path d="M6 3h12M6 21h12M7.5 3c0 5 4.5 5.5 4.5 9S7.5 16 7.5 21M16.5 3c0 5-4.5 5.5-4.5 9s4.5 4 4.5 9"/>',
"🎭":'<path d="M4 5c2.7-1 5.3-1 8 0v6c0 4-1.8 7-4 8.5C5.8 18 4 15 4 11Z"/><path d="M12 5c2.7-1 5.3-1 8 0v6c0 4-1.8 7-4 8.5C13.8 18 12 15 12 11"/><circle cx="7" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="17" cy="10" r=".9" fill="currentColor" stroke="none"/>',
"🗞":NAV_ICONS.news,"🚫":SET_ICONS.ban,
"🗑":'<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
"🎉":'<path d="m5 19 3.5-9.5L18 6l-3.5 9.5Z"/><path d="M8.5 9.5 18 6M5 19l4.5-3.5"/><path d="M17 3v2M20.5 6.5h-2M19.5 3.5l-1.4 1.4"/>',
"🌍":NAV_ICONS.globe,"🌏":NAV_ICONS.globe,
"👋":'<path fill="currentColor" fill-opacity=".26" d="M18 11V6a2 2 0 0 0-4 0v4V4a2 2 0 0 0-4 0v6.5V6a2 2 0 0 0-4 0v8c0-.9-.7-1.6-1.6-1.6-.5 0-1 .3-1.3.7-.4.6-.4 1.4.1 2l3.4 4.1C7.9 20.8 9.8 22 12 22h2a8 8 0 0 0 8-8V8a2 2 0 1 0-4 0v3Z"/><path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
"🌙":NAV_ICONS.tonight,
"⚡":'<path d="M13 2.5 4.5 13.5H11L9.5 21.5 19 10h-6.5Z"/>',
"▶":'<path d="m7 4.5 12 7.5-12 7.5Z" fill="currentColor" stroke="none"/>',
"🔥":'<path d="M12 21.5a6.8 6.8 0 0 1-6.8-6.8c0-2.9 1.8-5 3.4-6.9C10.3 5.8 11.8 4 12 1.8c2.9 2.4 4 5.2 3.7 8 .8-.6 1.4-1.4 1.8-2.4 1.6 2 3.3 4.1 3.3 7.3A6.8 6.8 0 0 1 12 21.5Z" fill="#f97316" stroke="#fb923c"/>',
"🆕":'<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M7 15V9.5L11 15V9.5M14.5 15V9.5l3.5 5.5V9.5"/>',
"🗺":'<path d="m3.5 6 5-2 7 2 5-2v14l-5 2-7-2-5 2Z"/><path d="M8.5 4v14M15.5 6v14"/>',
"📲":'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
"⚙":SET_ICONS.gear,"📔":NAV_ICONS.diary,"🎨":NAV_ICONS.palette,
"💬":'<path d="M4 5h16v11H9l-5 4Z"/><path d="M8 9.5h8M8 12.5h5"/>',
"🎂":'<path d="M4 21h16M5 21v-6h14v6M5 15c2 1.6 4-1.6 7 0s5-1.6 7 0"/><path d="M12 11V8"/><path d="M12 5.2c.9-1 .9-2.2 0-3.2-.9 1-.9 2.2 0 3.2Z"/>',
"🧭":'<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
"📤":'<path d="M12 15V4"/><path d="m7.5 8 4.5-4.5L16.5 8"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
"📥":'<path d="M12 4v11"/><path d="m7 10.5 5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
"🎲":'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none"/>',
"🔄":SET_ICONS.sync,"🔁":SET_ICONS.sync,"↻":SET_ICONS.sync,
"🔎":NAV_ICONS.discover,
"🆓":'<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M7 15V9.5h4M7 12h3.5M14.5 15V9.5h3.5M14.5 12h3"/>',
"🛒":'<path d="M3 4h2.5l2.2 11h10.6l2-8H7"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="17.5" cy="20" r="1.4"/>',
"🦉":'<path d="M6 4.5C4.8 6 4.2 8 4.2 10.4c0 5.4 3.4 9.6 7.8 9.6s7.8-4.2 7.8-9.6c0-2.4-.6-4.4-1.8-5.9-1.6 1-3.6 1.5-6 1.5s-4.4-.5-6-1.5Z"/><circle cx="8.8" cy="11" r="2.1"/><circle cx="15.2" cy="11" r="2.1"/><circle cx="8.8" cy="11" r=".7" fill="currentColor" stroke="none"/><circle cx="15.2" cy="11" r=".7" fill="currentColor" stroke="none"/><path d="m10.8 14.5 1.2 1.4 1.2-1.4"/>',
"🐺":'<path d="m5 4 3.5 3h7L19 4l-1 7c-.6 4.4-2.9 7.6-6 9-3.1-1.4-5.4-4.6-6-9Z"/><circle cx="9" cy="11" r=".8" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r=".8" fill="currentColor" stroke="none"/><path d="M10.5 16.5h3l-1.5 1.8Z"/>',
"🚀":'<path d="M12 2.8c3 2 4.8 5.6 4.8 10l-4.8 4.8L7.2 12.8c0-4.4 1.8-8 4.8-10Z"/><circle cx="12" cy="9.5" r="2"/><path d="M7.2 13 4 16.5l3.8.5M16.8 13 20 16.5l-3.8.5M10 19c.6 1 .6 1.8 2 2.8 1.4-1 1.4-1.8 2-2.8"/>',
"👥":NAV_ICONS.follow,
"👨‍👩‍👧":'<circle cx="8.5" cy="7.5" r="3"/><circle cx="16.5" cy="8.5" r="2.5"/><path d="M3.5 20a5 5 0 0 1 10 0M14.5 15.5a4.5 4.5 0 0 1 6 4.5"/>',
"📋":'<rect x="5.5" y="4.5" width="13" height="17" rx="2"/><path d="M9.5 4.5V3h5v1.5M9 11h6M9 15h6"/>',
"🔒":'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.5" r="1.6"/>',
"🔞":'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 15.5v-7l4 7v-7M15.5 8.5a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0 4.6"/>',
"✅":'<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.5 2.5 2.5 4.5-5.5"/>',
"✓":'<path d="m4.5 12.5 5 5 10-11"/>',
"🎙":'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
"🌸":SET_ICONS.flower,
"✨":'<path d="m12 3 1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7Z"/><path d="m18.5 15 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',
"📈":'<path d="M4 4v16h16"/><path d="m6.5 15.5 4-4.5 3 2.5 4.5-5.5"/><path d="M14.5 8h3.5v3.5"/>',
"🎌":'<path d="M5 21V4"/><path d="M5 5c4-2 7 2 11 0v7c-4 2-7-2-11 0"/><circle cx="10.5" cy="8.5" r="1.6"/>',
"🏁":'<path d="M5 21V4"/><path d="M5 5h13l-2.5 3.5L18 12H5"/><path d="M9.5 5v3.5M14 5v3.5M7.2 8.5h2.3M11.8 8.5H14M9.5 8.5V12M14 8.5V12"/>',
"🏛":'<path d="m3.5 9 8.5-5 8.5 5Z"/><path d="M5.5 9v9M10 9v9M14 9v9M18.5 9v9M3.5 20.5h17"/>',
"✏":'<path d="m14.5 5.5 4 4L8 20H4v-4Z"/><path d="m12.5 7.5 4 4"/>',
"⚠":'<path d="M12 4 2.8 20h18.4Z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r=".9" fill="currentColor" stroke="none"/>',
"➕":'<path d="M12 5v14M5 12h14"/>',"✕":SET_ICONS.x,"×":SET_ICONS.x,
"↩":'<path d="M8 5 4 9l4 4"/><path d="M4 9h9a7 7 0 0 1 0 14h-3"/>',
"↑":'<path d="M12 20V5"/><path d="m6 10.5 6-6 6 6"/>',
"→":'<path d="M4 12h15"/><path d="m13.5 6 6 6-6 6"/>',
"←":'<path d="M20 12H5"/><path d="m10.5 6-6 6 6 6"/>',
"↗":'<path d="M6 18 18 6"/><path d="M9 6h9v9"/>',
"⇅":'<path d="M8 4v13"/><path d="m4.5 13.5 3.5 3.5 3.5-3.5"/><path d="M16 20V7"/><path d="m12.5 10.5 3.5-3.5 3.5 3.5"/>',
"▲":'<path d="M12 6.5 19 17.5H5Z" fill="currentColor" stroke="none"/>',
"▼":'<path d="M12 17.5 5 6.5h14Z" fill="currentColor" stroke="none"/>',
"▾":'<path d="m6 9.5 6 6 6-6"/>',"▴":'<path d="m6 14.5 6-6 6 6"/>',
"○":'<circle cx="12" cy="12" r="7.5"/>'
};
const MMZ_ICON_RE=/(👨‍👩‍👧|👥|🎬|🎞|⭐|🔔|🎟|📺|📅|🗓|♥|👁|📚|🔗|🏆|🍿|⏳|🎭|🗞|🚫|🗑|🎉|🌍|🌏|👋|🌙|⚡|▶|🔥|🆕|🗺|📲|⚙|📔|🎨|💬|🎂|🧭|📤|📥|🎲|🔄|🔁|↻|🔎|🆓|🛒|🦉|🐺|🚀|📋|🔒|🔞|✅|🎙|🌸|✨|📈|🎌|🏁|🏛|✏|⚠|➕|✕|×|↩|↑|→|←|↗|⇅|▲|▼|▾|▴|✓|★|☆|○)️?/g;
const MMZ_ICON_SKIP="script,style,textarea,input,select,option,[contenteditable],.mmz-ic,svg,[data-no-iconify],.mini-title,.ptitle,.top-rated-title,.person-title,.person-name,.lib-title,.diary-title,.detail-title,.film-title,.ep-title,.condensed-title,.cal-title,.news-title,.sync-entry-title,.profile-head-name,.acct-name,.qname";
function mmzIconSpan(glyph){
  const cls=glyph==="⭐"?" mmz-ic-gold":glyph==="⚠"?" mmz-ic-warn":glyph==="✅"?" mmz-ic-ok":"";
  const span=document.createElement("span");
  span.className="mmz-ic"+cls; span.setAttribute("aria-hidden","true");
  span.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" focusable="false">${MMZ_ICON_PATHS[glyph]||""}</svg>`;
  return span;
}
function iconifyTextNode(node){
  const text=node.nodeValue||"";
  MMZ_ICON_RE.lastIndex=0;
  if(!MMZ_ICON_RE.test(text)) return;
  const parent=node.parentElement;
  /* v172 audit: the account chain sits inside .qname (a skipped
     name container) and stayed a raw 🔗 — UI glyphs in .qchain
     always draw; only the service NAME is data. */
  if(!parent||(parent.closest(MMZ_ICON_SKIP)&&!parent.closest(".qchain"))) return;
  const frag=document.createDocumentFragment();
  let last=0,m; MMZ_ICON_RE.lastIndex=0;
  while((m=MMZ_ICON_RE.exec(text))){
    const glyph=m[1];
    /* × is multiplication in «×2.5» — only a lone close glyph draws */
    if(glyph==="×"&&/[\d.]/.test(text[m.index+1]||"")) continue;
    if(m.index>last) frag.appendChild(document.createTextNode(text.slice(last,m.index)));
    frag.appendChild(mmzIconSpan(glyph));
    last=m.index+m[0].length;
  }
  if(!last) return;
  if(last<text.length) frag.appendChild(document.createTextNode(text.slice(last)));
  node.replaceWith(frag);
}
function iconifyIcons(root){
  try{
    if(!root) return;
    if(root.nodeType===3){ iconifyTextNode(root); return; }
    if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11) return;
    if(root.nodeType===1&&root.closest&&root.closest(MMZ_ICON_SKIP)) return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[]; let n;
    while((n=walker.nextNode())){ MMZ_ICON_RE.lastIndex=0; if(MMZ_ICON_RE.test(n.nodeValue||"")) nodes.push(n); }
    nodes.forEach(iconifyTextNode);
  }catch{}
}
try{
  const _iconQueue=new Set(); let _iconQueued=false;
  const _flushIcons=()=>{ _iconQueued=false; const roots=[..._iconQueue]; _iconQueue.clear();
    /* drop roots already covered by a queued ancestor — one walk */
    roots.filter(r=>!roots.some(o=>o!==r&&o.nodeType===1&&o.contains(r.nodeType===3?r.parentNode:r)))
      .forEach(iconifyIcons); };
  const _queueIcons=root=>{ if(!root) return; _iconQueue.add(root);
    if(!_iconQueued){ _iconQueued=true;
      /* microtask: icons land before paint, no emoji flash */
      if(typeof queueMicrotask==="function") queueMicrotask(_flushIcons);
      else setTimeout(_flushIcons,0); } };
  new MutationObserver(muts=>{
    for(const mu of muts){
      if(mu.type==="characterData") _queueIcons(mu.target);
      else mu.addedNodes.forEach(n=>{ if(n.nodeType===1||n.nodeType===3) _queueIcons(n); });
    }
  }).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>iconifyIcons(document.body));
  else iconifyIcons(document.body);
}catch{}




/* v172 ROOT CAUSE (Ahmad 19:47 toast): the toast blamed the PHONE
   storage (124/128GB, 3.9GB free in his screenshot) — the real wall
   is the browser's per-site localStorage quota (~5MB for this
   origin). Rebuildable caches (posters/titleInfo/ratings/translations/
   people/episodes/feed caches) grew unbounded, prune deleted only a
   short key list from storage while the in-memory objects rewrote
   themselves full-size on the next save, and feed caches were never
   pruned at all — so quota refilled instantly, real saves failed,
   and posters/synopses stopped persisting (blurred covers +
   «النبذة غير متاحة»). General fix: every write is quota-aware
   (prune rebuildables, retry once), caches are byte/count capped
   in memory AND storage, user data is never pruned. */
const MMZ_REBUILDABLE=/^(posters|avail-cache|ratings-cache|titleInfo|releases-cache|news-cache|trending-cache|awards-cache|boxoffice-cache|onthisday-cache|tr-cache|personPages\d*|titlePeople\d*|episodes\d*|proxy-health)$/;
/* v172 (Ahmad 19:50): «مش عايزين limit… عايزين نعيش حياتنا».
   localStorage (~5MB/origin) now holds USER data only. Every
   rebuildable cache lives in IndexedDB — quota is a large share of
   free disk (his phone: 3.9GB free), not 5MB — with persistent
   storage requested so the browser won't evict it under pressure.
   Sync API preserved: in-memory mirror + legacy localStorage read
   on first touch, migrated to IDB and deleted from localStorage.
   IDB hydration merges into the live cache objects and repaints. */
const _idbMem=new Map(), _idbWritten=new Set();
let _idbDb=null, _idbReady=null;
const _idbOpen=()=>{ if(_idbReady) return _idbReady;
  _idbReady=new Promise(res=>{ try{
    const rq=indexedDB.open("mmz-cache",1);
    rq.onupgradeneeded=()=>{ try{rq.result.createObjectStore("kv");}catch{} };
    rq.onsuccess=()=>{ _idbDb=rq.result; res(_idbDb); };
    rq.onerror=()=>res(null); rq.onblocked=()=>res(null);
  }catch{ res(null); } });
  return _idbReady; };
const _idbPut=(k,raw)=>{ _idbOpen().then(db=>{ if(!db) return;
  try{ const tx=db.transaction("kv","readwrite");
    tx.objectStore("kv").put(raw,k);
    tx.oncomplete=()=>{ try{localStorage.removeItem("mmz-"+k);}catch{} };
  }catch{} }); };
const _idbDel=k=>{ _idbOpen().then(db=>{ if(!db) return;
  try{ db.transaction("kv","readwrite").objectStore("kv").delete(k); }catch{} }); };
try{ if(navigator.storage?.persist) navigator.storage.persist().catch(()=>{});
  if(navigator.storage?.estimate) navigator.storage.estimate()
    .then(e=>mmzDiag("storage-estimate",Math.round((e.quota||0)/1048576)+"MB quota"))
    .catch(()=>{}); }catch{}
let _mmzPruning=false;
const capCacheObj=(o,max)=>{ if(!o||typeof o!=="object") return o;
  const ks=Object.keys(o); if(ks.length>max) ks.slice(0,ks.length-max).forEach(k=>delete o[k]); return o; };
const store = {
  get(k, d){
    if(MMZ_REBUILDABLE.test(k)){
      if(_idbMem.has(k)){ try{ return JSON.parse(_idbMem.get(k)); }catch{ return d; } }
      let v=null; try{ v=localStorage.getItem("mmz-"+k); }catch{}
      if(v){ _idbMem.set(k,v); _idbPut(k,v); /* migrate + free local quota */
        try{ return JSON.parse(v); }catch{ return d; } }
      return d; }
    let v=null; try { v = localStorage.getItem("mmz-"+k); } catch { return d; }
    if(!v) return d;
    try { return JSON.parse(v); } catch {
      try{ const q="mmz-quarantine-"+k;
        if(!localStorage.getItem(q)&&v.length<150000) localStorage.setItem(q,v); }catch{}
      mmzDiag("corrupt-json:"+k,"quarantined");
      return d; } },
  set(k, v){ let raw; try { raw=JSON.stringify(v); } catch { return false; }
    return store.setRaw(k,raw); },
  setRaw(k, raw){
    if(MMZ_REBUILDABLE.test(k)){
      _idbMem.set(k,raw); _idbWritten.add(k); _idbPut(k,raw);
      return true; }
    try { localStorage.setItem("mmz-"+k, raw); return localStorage.getItem("mmz-"+k)===raw; }
    catch {
      try{ if(typeof pruneCachesForQuota==="function")
        pruneCachesForQuota(true); }catch{}
      try { localStorage.setItem("mmz-"+k, raw);
        return localStorage.getItem("mmz-"+k)===raw; } catch { return false; }
    } },
};
/* Hydrate caches from IndexedDB, merge into live objects (in-session
   writes win), migrate any legacy localStorage cache leftovers, repaint. */
_idbOpen().then(db=>{ if(!db) return;
  try{ const tx=db.transaction("kv","readonly"), os=tx.objectStore("kv");
    const kr=os.getAllKeys(), vr=os.getAll();
    tx.oncomplete=()=>{ try{
      const keys=kr.result||[], vals=vr.result||[];
      const objCaches={posters:typeof posterCache!=="undefined"?posterCache:null,
        "ratings-cache":typeof ratingsCache!=="undefined"?ratingsCache:null,
        titleInfo:typeof titleInfoCache!=="undefined"?titleInfoCache:null,
        "tr-cache":typeof trCache!=="undefined"?trCache:null,
        titlePeople170:typeof peopleCache!=="undefined"?peopleCache:null,
        personPages126:typeof personCache!=="undefined"?personCache:null,
        episodes127:typeof episodesCache!=="undefined"?episodesCache:null,
        "avail-cache":typeof availCache!=="undefined"?availCache:null};
      const feedMap={"releases-cache":"releasesCache","news-cache":"newsCache",
        "trending-cache":"trendingCache","awards-cache":"awardsCache",
        "boxoffice-cache":"boxOfficeCache","onthisday-cache":"onThisDayCache"};
      keys.forEach((k,i)=>{ const raw=vals[i];
        if(typeof raw!=="string"||_idbWritten.has(k)) return;
        _idbMem.set(k,raw);
        let data; try{ data=JSON.parse(raw); }catch{ return; }
        const oc=objCaches[k];
        if(oc&&data&&typeof data==="object")
          for(const [kk,vv] of Object.entries(data)) if(!(kk in oc)) oc[kk]=vv;
        const fk=feedMap[k];
        if(fk&&typeof state!=="undefined"&&data&&(!state[fk]||(data.at||0)>(state[fk].at||0)))
          state[fk]=data;
        try{ localStorage.removeItem("mmz-"+k); }catch{} });
      /* legacy leftovers never read this session: move them too */
      try{ for(let i=localStorage.length-1;i>=0;i--){ const lk=localStorage.key(i);
        if(lk&&lk.startsWith("mmz-")&&MMZ_REBUILDABLE.test(lk.slice(4))){
          const k=lk.slice(4), v=localStorage.getItem(lk);
          if(v&&!_idbMem.has(k)){ _idbMem.set(k,v); _idbPut(k,v); }
          else if(v) _idbPut(k,_idbMem.get(k)); } } }catch{}
      if(window.__mmzBooted){ try{ render(); }catch{}
        try{ loadPosters(); }catch{} try{ scheduleRtLb(200); }catch{} }
    }catch{} };
  }catch{} });

const SERVICES = [
  ["imdb","IMDb","rating","https://www.imdb.com/",q=>`https://www.imdb.com/find/?q=${enc(q)}`],
  ["letterboxd","Letterboxd","rating","https://letterboxd.com/",q=>`https://letterboxd.com/search/${enc(q)}/`,u=>`https://letterboxd.com/${enc(u)}/`],
  ["rottentomatoes","Rotten Tomatoes","rating","https://www.rottentomatoes.com/",q=>`https://www.rottentomatoes.com/search?search=${enc(q)}`],
  ["tmdb","TMDB","rating","https://www.themoviedb.org/",q=>`https://www.themoviedb.org/search?query=${enc(q)}`,u=>`https://www.themoviedb.org/u/${enc(u)}`],
  ["trakt","Trakt","rating","https://trakt.tv/",q=>`https://trakt.tv/search?query=${enc(q)}`,u=>`https://trakt.tv/users/${enc(u)}`],
  ["anilist","AniList","rating","https://anilist.co/",q=>`https://anilist.co/search/anime?search=${enc(q)}`,u=>`https://anilist.co/user/${enc(u)}/`],
  ["mal","MyAnimeList","rating","https://myanimelist.net/",q=>`https://myanimelist.net/anime.php?q=${enc(q)}`,u=>`https://myanimelist.net/profile/${enc(u)}`],
  ["netflix","Netflix","streaming","https://www.netflix.com/",q=>`https://www.netflix.com/search?q=${enc(q)}`],
  ["max","Max","streaming","https://www.max.com/",q=>`https://www.max.com/search?q=${enc(q)}`],
  ["disneyplus","Disney+","streaming","https://www.disneyplus.com/",q=>`https://www.disneyplus.com/search?q=${enc(q)}`],
  ["primevideo","Prime Video","streaming","https://www.primevideo.com/",q=>`https://www.primevideo.com/search?phrase=${enc(q)}`],
  ["appletv","Apple TV+","streaming","https://tv.apple.com/",q=>`https://tv.apple.com/search?term=${enc(q)}`],
  ["hulu","Hulu","streaming","https://www.hulu.com/",q=>`https://www.hulu.com/search?q=${enc(q)}`],
  ["paramountplus","Paramount+","streaming","https://www.paramountplus.com/",q=>`https://www.paramountplus.com/search/?q=${enc(q)}`],
  ["peacock","Peacock","streaming","https://www.peacocktv.com/",q=>`https://www.peacocktv.com/search?q=${enc(q)}`],
  ["youtube","YouTube","streaming","https://www.youtube.com/",q=>`https://www.youtube.com/results?search_query=${enc(q)}`],
  ["crunchyroll","Crunchyroll","streaming","https://www.crunchyroll.com/",q=>`https://www.crunchyroll.com/search?q=${enc(q)}`],
  ["shahid","Shahid","arabic","https://shahid.mbc.net/ar",q=>`https://shahid.mbc.net/ar/search?q=${enc(q)}`],
  ["watchit","Watch It","arabic","https://www.watchit.com/",q=>`https://www.watchit.com/search?q=${enc(q)}`],
  ["osnplus","OSN+","arabic","https://www.osnplus.com/",q=>`https://osnplus.com/search?q=${enc(q)}`],
  ["tod","TOD","arabic","https://www.tod.tv/",q=>`https://www.tod.tv/search?q=${enc(q)}`],
  ["starzplay","StarzPlay","arabic","https://starzplay.com/en",q=>`https://starzplay.com/search?q=${enc(q)}`],
  ["jawwytv","Jawwy TV","arabic","https://www.jawwy.sa/content/jawwy/en/shop/subscriptions/stctv.html",()=>"https://www.jawwy.sa/content/jawwy/en/shop/subscriptions/stctv.html"],
  ["viu","Viu","arabic","https://www.viu.com/",q=>`https://www.viu.com/ott/eg/en/search?q=${enc(q)}`],
].map(([key,name,kind,home,search,profile])=>({key,name,kind,home,search,profile}));
/* Official sign-in pages (checked 2026-12-22). Services whose sign-in
   is a modal/in-app flow with no stable deep link open their official
   home, where the sign-in button lives. Passwords are entered only
   there — never in MMZ. */
const SIGNIN={
 imdb:"https://www.imdb.com/registration/signin/?ref_=mmz_web",
 letterboxd:"https://letterboxd.com/sign-in/?ref=mmz-web",
 rottentomatoes:"https://www.rottentomatoes.com/",
 tmdb:"https://www.themoviedb.org/login",
 trakt:"https://trakt.tv/auth/signin",
 anilist:"https://anilist.co/login",
 mal:"https://myanimelist.net/login.php",
 netflix:"https://www.netflix.com/login",
 max:"https://www.max.com/login",
 disneyplus:"https://www.disneyplus.com/login",
 primevideo:"https://www.primevideo.com/",
 appletv:"https://tv.apple.com/",
 hulu:"https://auth.hulu.com/web/login",
 paramountplus:"https://www.paramountplus.com/account/signin/",
 peacock:"https://www.peacocktv.com/signin",
 youtube:"https://accounts.google.com/ServiceLogin?service=youtube",
 crunchyroll:"https://sso.crunchyroll.com/login",
 shahid:"https://shahid.mbc.net/ar",
 watchit:"https://www.watchit.com/",
 osnplus:"https://www.osnplus.com/",
 tod:"https://www.tod.tv/",
 starzplay:"https://starzplay.com/en",
 jawwytv:"https://www.jawwy.sa/content/jawwy/en/shop/subscriptions/stctv.html",
 viu:"https://www.viu.com/ott/eg/en/",
};
const signinUrl=s=>SIGNIN[s.key]||s.home;
/* v40/v41 pending-link flow: signing in (e.g. IMDb with Google) may leave
   MMZ or open the service APP. Save pending state BEFORE opening, open
   official web sign-in in a NEW TAB (MMZ stays), and on return/focus
   prompt to paste username/profile URL. Never claim linked until the
   username/profile is saved here. */
function setPendingLink(key){
  state.pendingLink={key,at:new Date().toISOString(),returned:false};
  store.set("pending-link",state.pendingLink); save();
}
function clearPendingLink(key){
  if(state.pendingLink&&(!key||state.pendingLink.key===key)){
    state.pendingLink=null; store.set("pending-link",null);
  }
}
function resumePendingLink(){
  const pl=state.pendingLink; if(!pl||!pl.key) return;
  const svc=SERVICES.find(x=>x.key===pl.key); if(!svc){ clearPendingLink(); return; }
  if(state.accounts[pl.key]&&(state.accounts[pl.key].username||state.accounts[pl.key].profileUrl)){ clearPendingLink(pl.key); return; }
  if(pl.returned) return;
  if(Date.now()-new Date(pl.at||0).getTime()<4000) return; // spurious focus right after tap
  pl.returned=true; store.set("pending-link",pl);
  if(!state.onboarded){ state.onboardStep=1; render();
    notify(`أهلًا بعودتك 👋 أكمل ربط ${svc.name}: الصق اسم المستخدم أو رابط ملفك هنا — لم يُربط بعد.`,{label:"افتح حساباتي",run:()=>openDrawer("accounts","accounts")}); return; }
  state.drawer=true; state.drawerTarget="accounts"; state.drawerTab="accounts"; state.editingAccount=pl.key;
  render(); scrollDrawerToCard(pl.key);
  const input=document.querySelector(`[data-acct-form="${pl.key}"] input[name="profileUrl"]`)
    ||document.querySelector(`[data-acct-form="${pl.key}"] input[name="username"]`);
  notify(`أهلًا بعودتك 👋 أكمل ربط ${svc.name}: الصق اسم المستخدم أو رابط ملفك هنا واحفظ — لم يُربط بعد.`,{label:"افتح حساباتي",run:()=>openDrawer("accounts","accounts")});
}

const TYPE_AR={movie:"فيلم",series:"مسلسل",anime:"أنمي"};
const MOODS=[["laugh","أريد أن أضحك"],["thrill","إثارة وتشويق"],["cry","دراما مؤثرة"],["think","يجعلني أفكر"],["chill","ليلة هادئة"],["horror","رعب"],["romance","رومانسي"],["epic","ملحمي ومغامرة"]];
// Neutral starter catalogue for instant suggestions + mood picks.
// It is not any user's library, ratings, or personal taste profile.
const CATALOG=[
 ["Interstellar",2014,"movie"],["Inception",2010,"movie"],["The Dark Knight",2008,"movie"],
 ["The Godfather",1972,"movie"],["The Godfather Part II",1974,"movie"],["GoodFellas",1990,"movie"],
 ["Parasite",2019,"movie"],["Memories of Murder",2003,"movie"],["Fight Club",1999,"movie"],
 ["The Departed",2006,"movie"],["Shawshank",1994,"movie"],["Lawrence of Arabia",1962,"movie"],
 ["Paris, Texas",1984,"movie"],["Ran",1985,"movie"],["Once Upon a Time in America",1984,"movie"],
 ["Breaking Bad",2008,"series"],["The Sopranos",1999,"series"],["Game of Thrones",2011,"series"],
 ["Dark",2017,"series"],["Chernobyl",2019,"series"],["Attack on Titan",2013,"anime"],
 ["Death Note",2006,"anime"],["Cowboy Bebop",1998,"anime"],["Your Name",2016,"anime"],
 ["Looking for Mr. Goodbar",1977,"movie"],["Kotch",1971,"movie"],["Love Story",1970,"movie"],
 ["Last Embrace",1979,"movie"],["Dune: Part Three",2026,"movie"],["Severance",2022,"series"],
 ["True Detective",2014,"series"],["Frieren: Beyond Journey's End",2023,"anime"],
 ["Vinland Saga",2019,"anime"],["Monster",2004,"anime"],["Spirited Away",2001,"anime"],
 ["The Shawshank Redemption",1994,"movie"],["Pulp Fiction",1994,"movie"],["Whiplash",2014,"movie"],
 ["La La Land",2016,"movie"],["Amélie",2001,"movie"],["Oldboy",2003,"movie"],["Zodiac",2007,"movie"],
 ["Prisoners",2013,"movie"],["Gone Girl",2014,"movie"],["The Silence of the Lambs",1991,"movie"],
 ["Coco",2017,"movie"],["Up",2009,"movie"],["Soul",2020,"movie"],["Mad Max: Fury Road",2015,"movie"],
 ["The Lord of the Rings: The Fellowship of the Ring",2001,"movie"],["Gladiator",2000,"movie"],
];
// [title, dateAr, kind, whyAr, year, wikipediaPageForPoster, venue, prodStatus]
// prodStatus (v77, verified 22 Dec 2026): "finished" = قادم قريبًا
// (premiered/certified/trailer+advance), "post" = ما بعد الإنتاج,
// "filming" = جارٍ التصوير, "pre" = لم يبدأ تصويره, absent = unknown (honest).
// Recent/upcoming titles have no verified IMDb rating yet -> honest badge.
const UPDATES=[
 ["Avengers: Doomsday","18 ديسمبر 2026","recent","يجتمع الأفنجرز وإكس-من والفانتاستك فور لمواجهة دكتور دوم.",2026,"Avengers: Doomsday","cinema"],
 ["Dune: Part Three","18 ديسمبر 2026","recent","تتواصل ملحمة فيلنوف في خيال علمي ملحمي ثقيل.",2026,"Dune: Part Three","cinema"],
 ["Ray Gunn","18 ديسمبر 2026 · Netflix","recent","رسوم متحركة نوار خيال علمي من براد بيرد، محقق خاص في مدينة بشر وفضائيين.",2026,"Ray Gunn","streaming"],
 ["The Debut","11 ديسمبر 2026","recent","كوميديا موسيقية من جيسي أيزنبرغ عن ربة منزل تنضم لمسرح مجتمعي.",2026,"The Debut (2026 film)","cinema"],
 ["Bad Day","11 ديسمبر 2026 · Netflix","recent","كوميديا حركة بكاميرون دياز، أم تحاول بلوغ مباراة ابنتها رغم كل العوائق.",2026,"Bad Day (2026 film)","streaming"],
 ["Violent Night 2","4 ديسمبر 2026","recent","يعود سانتا ديفيد هاربر للقتال، وهذه المرة مع السيدة كلوز.",2026,"Violent Night 2","cinema"],
 ["La Bola Negra","2 ديسمبر 2026 · Netflix","recent","ملحمة إسبانية من لوس خافيس تربط ثلاثة رجال عبر عصور مختلفة.",2026,"La Bola Negra","streaming"],
 ["The Man with the Bag","2 ديسمبر 2026 · Prime Video","recent","كوميديا حركة عائلية، سانتا يستعيد كيس هداياه المسروق.",2026,"The Man with the Bag","streaming"],
 ["Behemoth!","4 ديسمبر 2026","recent","دراما موسيقية من Tony Gilroy، وبيدرو باسكال عازف تشيلو عائد إلى لوس أنجلوس.",2026,"Behemoth!","cinema"],
 ["Tender Loving Care","4 ديسمبر 2026","recent","دراما إنسانية هادئة جديدة من Mike Leigh.",2026,"Tender Loving Care (2026 film)","cinema"],
 ["Ink","11 ديسمبر 2026","recent","دراما تاريخية وسيرة من Danny Boyle.",2026,"Ink (2026 film)","cinema"],
 ["In Waves","11 ديسمبر 2026 · Netflix","recent","رسوم متحركة رومانسية درامية دافئة.",2026,"In Waves (film)","streaming"],
 ["King","24 ديسمبر 2026","upcoming","فيلم حركة وإثارة هندي بشاروخان في دور قاتل من العالم السفلي.",2026,"King (2026 film)","cinema","finished"],
 ["Artificial","25 ديسمبر 2026 (محدود)","upcoming","دراما كوميدية من المخرج المؤلف Luca Guadagnino.",2026,"Artificial (2026 film)","cinema","finished"],
 ["Werwulf","25 ديسمبر 2026","upcoming","رعب أجواء تاريخي من Robert Eggers.",2026,"Werwulf","cinema","finished"],
 ["Look Back","30 ديسمبر 2026","upcoming","اقتباس حيّ (تمثيلي) من مانجا تاتسوكي فوجيموتو بإخراج هيروكازو كوريئيدا — ليس أنمي؛ دراما عن الصداقة والفن.",2026,"Look Back (2026 film)","cinema","finished"],
 ["Children of Blood and Bone","15 يناير 2027","upcoming","فانتازيا ملحمية واسعة العالم والشخصيات.",2027,"Children of Blood and Bone","cinema","finished"],
 ["Love & War","21 يناير 2027","upcoming","دراما ثقيلة من Sanjay Leela Bhansali برانبير وعاليا وفيكي.",2027,"Love & War (film)","cinema","post"],
 ["The Rescue","29 يناير 2027","upcoming","دراما وإثارة مشوقة.",2027,"The Rescue (2027 film)","cinema","post"],
 ["Ice Age: Boiling Point","5 فبراير 2027","upcoming","رسوم متحركة ومغامرة لليلة خفيفة.",2027,"Ice Age: Boiling Point","cinema","post"],
 ["Wife and Dog","فبراير 2027","upcoming","إثارة وجريمة درامية بأنطوني هوبكنز وروزاموند بايك.",2027,"Wife & Dog","cinema","finished"],
 ["Panic Carefully","9 أبريل 2027","upcoming","إثارة وجريمة من سام إسماعيل: محققة فيدرالية تطارد إرهابيًا سيبرانيًا مقنّعًا، بجوليا روبرتس وإليزابيث أولسن وإيدي ريدماين.",2027,"Panic Carefully","cinema","post"],
];

let backupTimer=null;
/* v102 ROOT CAUSE of the friend's black screen: a FRESH user has no
   stored movies, so boot calls save() at the state init below — but
   saveTimer was declared ~140 lines later (let = TDZ), so save()
   threw ReferenceError and the whole script died before render().
   Existing users (Ahmad) have stored movies, never hit that call,
   and saw a working app. Declared here, before any boot save(). */
let saveTimer=null;
const DEFAULT_PROXY_URL="https://mmz-proxy.vercel.app";
/* v55: the old workers.dev host returned HTTP 202 challenge bodies to
   Ahmad's phone, so the import proxy moved to Vercel. Any stored copy
   of that exact old default (localStorage or an imported backup) is
   migrated to the new default; a genuinely custom proxy is untouched. */
const LEGACY_PROXY_URL="https://mmz-imdb.midoooooboss.workers.dev";
/* v61 ROOT CAUSE of Ahmad's 17:08 screenshot: a profile URL
   (https://www.imdb.com/user/p.…) had been stored as the proxy URL,
   so proxyImportUrl built imdb.com/user/p.…/watchlist?user=p.… and
   the v58 host-swap kept that path on Vercel/Workers -> «مسار غير
   معروف» on both, HTTP 202 on imdb.com itself. A proxy value is
   ONLY an https origin: any path/query is dropped, and known
   service/profile hosts are rejected back to the default. */
const PROXY_REJECT_HOSTS=/(^|\.)(imdb\.com|letterboxd\.com|rottentomatoes\.com|themoviedb\.org|trakt\.tv|anilist\.co|myanimelist\.net|netflix\.com|primevideo\.com|disneyplus\.com|max\.com|hulu\.com|youtube\.com|crunchyroll\.com|shahid\.net|watchit\.com|osn\.com|tod\.tv|starzplay\.com|jawwy\.tv|viu\.com)$/i;
const normalizeProxyUrl=value=>{
  const raw=String(value||"").trim().replace(/\/+$/,"");
  if(!raw) return "";
  if(raw.toLowerCase()===LEGACY_PROXY_URL) return DEFAULT_PROXY_URL;
  let u; try{ u=new URL(raw); }catch{ return ""; }
  if(u.protocol!=="https:"&&u.hostname!=="localhost") return "";
  if(PROXY_REJECT_HOSTS.test(u.hostname)) return DEFAULT_PROXY_URL;
  return u.origin; // origin only — a pasted path can never leak in
};
/* v178 (Ahmad 20:14, avatar vanished from the greeting after an
   update): ROOT CAUSE — the v133 boot sanitize treated
   profileAvatar as a STRING and nulled every non-string, but an
   avatar has been an OBJECT {kind:"photo",src} / {kind:"preset",
   emoji} since v95 (same bug class as the v143 accounts wipe,
   missed here). It showed in the session it was chosen, then the
   next boot/update nulled it and the next save overwrote storage
   + backup with null. Normalize, never delete a real avatar;
   recover a wiped one from the snapshot; an explicit removal
   carries a tombstone so recovery can never resurrect it. */
const AVATAR_PRESET_EMOJIS=["🎬","🍿","⭐","🎭","🦉","🐺","🚀","👁"];
function normalizeAvatar(a){
  const photoSrc=v=>typeof v==="string"&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)&&v.length<=300000?v:null;
  if(typeof a==="string"){ const src=photoSrc(a.trim());
    if(src) return {kind:"photo",src};
    return AVATAR_PRESET_EMOJIS.includes(a.trim())?{kind:"preset",emoji:a.trim()}:null; }
  if(!a||typeof a!=="object"||Array.isArray(a)) return null;
  const at=Number(a.at)>0?Number(a.at):undefined;
  if(a.kind==="photo"){ const src=photoSrc(a.src); if(!src) return null;
    const shareSrc=typeof a.shareSrc==="string"&&/^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(a.shareSrc)&&a.shareSrc.length<=30000?a.shareSrc:undefined;
    return {kind:"photo",src,...(shareSrc?{shareSrc}:{}),...(at?{at}:{})}; }
  if(a.kind==="preset"&&AVATAR_PRESET_EMOJIS.includes(a.emoji))
    return {kind:"preset",emoji:a.emoji,...(at?{at}:{})};
  return null;
}
let state={
  movies: store.get("movies", null),
  sync: store.get("sync", []),
  accounts: store.get("accounts", {}),
  syncTargets: store.get("sync-targets", null),
  autoApply: false, /* v70: never auto-open external sites */
  recs: store.get("recs", []),
  mood:"chill", moodChosen:false, filter:"all", updFilter:"all", show:null, search:"", sort:"added", listPrefs:store.get("list-prefs",{sort:"added",dir:"desc",view:"cards"}),
  diary: store.get("diary", []), top4: store.get("top4", []),
  notForMe: store.get("not-for-me", []), genrePrefs: store.get("genre-prefs", {liked:[],disliked:[]}),
  location: store.get("location", {country:"EG",city:"",label:"مصر"}),
  profileName: store.get("profile-name", ""), profileAvatar: store.get("profile-avatar", null), profileAvatarRemovedAt: store.get("profile-avatar-removed-at", null), namePromptDismissed: store.get("name-prompt-dismissed", false),
  releasesCache: store.get("releases-cache", null), newsCache: store.get("news-cache", null), trendingCache: store.get("trending-cache", null), awardsCache: store.get("awards-cache", null), boxOfficeCache: store.get("boxoffice-cache", null), onThisDayCache: store.get("onthisday-cache", null), trendFilter:"all", boxFilter:"all", ondayFilter:"all", watchedSet: store.get("watched-set", []), removedTitles: store.get("removed-titles", []), knownTitles: store.get("known-titles", []), watchedRegistry: store.get("watched-registry", []), unwatchedTitles: store.get("unwatched-titles", []), watchedSort:"recent", reminders: store.get("reminders", []),
  libraryMigrationV21: store.get("library-migration-v21", false),
  watchlistImports: store.get("watchlist-imports", {}), pendingLink: store.get("pending-link", null), proxyUrl: normalizeProxyUrl(store.get("proxy-url", ""))||DEFAULT_PROXY_URL, proxyHealth: store.get("proxy-health", null),
  onboarded: store.get("onboarded", null), onboardStep:0, onboardFavs:[], installBannerDismissed: store.get("install-banner-dismissed", false),
  discFilter:{type:"all",minRating:0}, scopeFilters:{}, arabAsianFilter:"all", animationFilter:"all", csvPreview:null, genreBrowse:null, viewAll:null, viewAllCategory:"all",
  notice:"", noticeAction:null, undo:null, view:null, viewOpener:null, openedSync:store.get("opened-sync",null), editingAccount:null, kbPad:0, where:null, drawer:false, drawerTarget:null, drawerTab:"accounts", drawerOpener:null,
  dl: store.get("download", {status:"idle",done:0,total:0,at:null}),
  following: store.get("following", []), customLists: store.get("custom-lists", []), openListId:null, sharedList:null, sharePublic: store.get("share-public", true), showSyncBadge: store.get("show-sync-badge", true), shareList: store.get("share-list", "watchlist"), followView:null,
  pageLimits:{library:30,watched:30,diary:30,calendar:30,stats:30,viewAll:30}, statsList:null, /* v106: lighter first DOM, sentinel grows */
};
for(const k of ["sync","recs","diary","top4","notForMe","watchedSet","removedTitles","knownTitles","watchedRegistry","unwatchedTitles","reminders","following","customLists"]) if(!Array.isArray(state[k])) state[k]=[];
for(const k of ["accounts","watchlistImports"]) if(!state[k]||typeof state[k]!=="object"||Array.isArray(state[k])) state[k]={};
if(!state.genrePrefs||typeof state.genrePrefs!=="object") state.genrePrefs={liked:[],disliked:[]};
if(!Array.isArray(state.genrePrefs.liked)) state.genrePrefs.liked=[]; if(!Array.isArray(state.genrePrefs.disliked)) state.genrePrefs.disliked=[];
state.movies=Array.isArray(state.movies)?state.movies.filter(m=>m&&typeof m==="object"&&m.title):null;
/* v133: DEEP shape sanitization — a wrong-typed field (genres as a
   string, year as text, ext as array, diary rows as strings…) used
   to pass the shallow checks and explode inside render/migrations.
   Coerce or drop ONLY the broken field; user data is preserved. */
mmzGuard("sanitize",()=>{
  const num=v=>{ const n=Number(v); return Number.isFinite(n)&&n>0?n:null; };
  const strArr=v=>Array.isArray(v)?v.filter(x=>typeof x==="string"):[];
  const obj=v=>(v&&typeof v==="object"&&!Array.isArray(v))?v:{};
  for(const m of state.movies||[]){
    m.title=String(m.title); m.year=num(m.year);
    m.genres=strArr(m.genres); m.sources=strArr(m.sources);
    m.ext=obj(m.ext); if(m.ext.imdb&&!/^tt\d+$/.test(String(m.ext.imdb))) delete m.ext.imdb;
    if(m.imdbId&&!/^tt\d+$/.test(String(m.imdbId))) delete m.imdbId;
    m.rating=num(m.rating);
    if(m.poster&&typeof m.poster!=="string") m.poster=null;
    if(m.originalTitle&&typeof m.originalTitle!=="string") m.originalTitle=null;
    if(m.status!=="watched"&&m.status!=="want") m.status=m.rating?"watched":"want";
  }
  /* v149 (Ahmad 12:55): episode marks are local progress only — never
     a sync task. Purge every stored episode_watched entry (pending
     or history) so the badge/queue only carry whole-title actions:
     list add/remove, rate/unrate, watched (film or whole series). */
  state.sync=state.sync.filter(i=>i&&typeof i==="object"&&typeof i.action==="string"&&i.action!=="episode_watched");
  state.diary=state.diary.filter(i=>i&&typeof i==="object"&&i.title);
  state.reminders=state.reminders.filter(i=>i&&typeof i==="object"&&i.title);
  state.following=state.following.filter(i=>i&&typeof i==="object");
  state.customLists=state.customLists.filter(l=>l&&typeof l==="object")
    .map(l=>({...l,items:Array.isArray(l.items)?l.items.filter(i=>i&&typeof i==="object"&&i.title):[]}));
  state.top4=state.top4.filter(t=>typeof t==="string");
  state.notForMe=state.notForMe.filter(t=>typeof t==="string");
  state.watchedSet=state.watchedSet.filter(t=>t&&(typeof t==="string"||typeof t==="object"));
  state.removedTitles=state.removedTitles.filter(t=>t&&(typeof t==="string"||typeof t==="object"));
  state.knownTitles=state.knownTitles.filter(t=>t&&typeof t==="object"&&t.title);
  state.watchedRegistry=state.watchedRegistry.filter(t=>t&&typeof t==="object"&&t.title);
  state.unwatchedTitles=state.unwatchedTitles.filter(t=>t&&typeof t==="object"&&t.title);
  for(const list of [state.knownTitles,state.watchedRegistry,state.unwatchedTitles,state.diary])
    for(const t of list){ if(t.imdbId&&!/^tt\d+$/.test(String(t.imdbId))) delete t.imdbId;
      if(t.ext&&typeof t.ext==="object"&&t.ext.imdb&&!/^tt\d+$/.test(String(t.ext.imdb))) delete t.ext.imdb; }
  /* v143 ROOT CAUSE (Ahmad 12:23): accounts are OBJECTS
     {username,profileUrl,at}; v133 sanitize deleted every
     non-string value, so linked IMDb vanished after update and
     the next save overwrote storage + backup. Normalize, never
     delete a real link; recover missing links from snapshot. */
  const normAcct=v=>{
    if(typeof v==="string"&&v.trim()) return /^https?:\/\//i.test(v.trim())?{username:"",profileUrl:v.trim()}:{username:v.trim(),profileUrl:""};
    if(v&&typeof v==="object"&&!Array.isArray(v)){
      const username=typeof v.username==="string"?v.username.trim():"", profileUrl=typeof v.profileUrl==="string"?v.profileUrl.trim():"";
      if(username||profileUrl) return {...v,username,profileUrl};
      if(v.unlinkedAt) return {username:"",profileUrl:"",unlinkedAt:v.unlinkedAt,at:v.at||v.unlinkedAt};
    }
    return null; };
  for(const k of Object.keys(state.accounts)){ const n=normAcct(state.accounts[k]); if(n) state.accounts[k]=n; else delete state.accounts[k]; }
  try{ const snapAccts=store.get("backup",null)?.data?.accounts;
    if(snapAccts&&typeof snapAccts==="object") for(const k of Object.keys(snapAccts)){
      if(state.accounts[k]) continue; const n=normAcct(snapAccts[k]); if(n) state.accounts[k]=n; } }catch{}
  /* v147 (Ahmad 12:49, Pluto STILL recommended after v145): Pluto
     was not in the library at all — its only watched evidence lives
     on IMDb (check-in), and the v133 wipe took the account object
     from storage AND backup, so the auto watched/ratings refresh
     had no identity to fetch with and silently did nothing. Recover
     the identity from ANY surviving on-device evidence: quarantine
     bytes, backup raw, share-link params, profile URLs anywhere in
     mmz-* storage. Followed people's ids are excluded, an explicit
     unlink wins, and ambiguity (2+ distinct candidates) recovers
     NOTHING — never guess someone else's account. No user data is
     seeded in code; this only reads the device's own storage. */
  try{
    const followed=new Set((state.following||[]).map(f=>String(f.id||"").toLowerCase()));
    let blob="";
    const skipKey=/^mmz-(following|posters|titleInfo|ratings-cache|tr-cache|personPages|episodes|releases-cache|download)/;
    for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i);
      if(k&&k.startsWith("mmz-")&&!skipKey.test(k)) blob+=(localStorage.getItem(k)||"")+"\n"; }
    const uniq=(re,filter)=>{ const out=new Set(); let m;
      while((m=re.exec(blob))){ const v=m[1]; if(v&&(!filter||filter(v))) out.add(v); }
      return [...out]; };
    const recover=(key,username,profileUrl)=>{
      if(state.accounts[key]?.username||state.accounts[key]?.profileUrl) return;
      if(state.accounts[key]?.unlinkedAt) return; /* explicit unlink wins */
      state.accounts[key]={username,profileUrl,at:new Date().toISOString(),recovered:true}; };
    const imdbIds=uniq(/(?:imdb\.com\/user\/|"username"\s*:\s*"|[?&]u=)(ur\d+|p\.[\w.-]+)/gi,
      v=>!followed.has(v.toLowerCase()));
    if(imdbIds.length===1) recover("imdb",imdbIds[0],"https://www.imdb.com/user/"+imdbIds[0]+"/");
    const lbUsers=uniq(/letterboxd\.com\/([a-z0-9_-]+)\//gi,
      v=>!["film","films","list","lists","search","sign-in","settings","members","journal","actor","director"].includes(v.toLowerCase()));
    if(lbUsers.length===1) recover("letterboxd",lbUsers[0],"https://letterboxd.com/"+lbUsers[0]+"/");
    const aniUsers=uniq(/anilist\.co\/user\/([a-z0-9_-]+)/gi);
    if(aniUsers.length===1) recover("anilist",aniUsers[0],"https://anilist.co/user/"+aniUsers[0]+"/");
    const malUsers=uniq(/myanimelist\.net\/profile\/([a-z0-9_-]+)/gi);
    if(malUsers.length===1) recover("mal",malUsers[0],"https://myanimelist.net/profile/"+malUsers[0]);
  }catch{}
  if(typeof state.profileName!=="string") state.profileName="";
  state.profileAvatar=normalizeAvatar(state.profileAvatar);
  state.profileAvatarRemovedAt=Number(state.profileAvatarRemovedAt)>0?Number(state.profileAvatarRemovedAt):null;
  if(state.profileAvatar&&(state.profileAvatar.at||0)>=(state.profileAvatarRemovedAt||0))
    state.profileAvatarRemovedAt=null; /* a chosen avatar outranks an older removal */
  else if(state.profileAvatarRemovedAt) state.profileAvatar=null;
  if(!state.profileAvatar&&!state.profileAvatarRemovedAt){
    /* already wiped by the old sanitize: restore from the snapshot */
    try{ const snapAv=normalizeAvatar(store.get("backup",null)?.data?.profileAvatar);
      if(snapAv) state.profileAvatar=snapAv; }catch{} }
  state.location=obj(state.location); if(!state.location.country) state.location={country:"EG",city:"",label:"مصر"};
  state.dl=obj(state.dl); if(!state.dl.status) state.dl={status:"idle",done:0,total:0,at:null};
  if(state.releasesCache&&typeof state.releasesCache!=="object") state.releasesCache=null;
  if(state.syncTargets&&!Array.isArray(state.syncTargets)) state.syncTargets=null;
  window.__mmzStage="sanitized";
});
if(normalizeProxyUrl(store.get("proxy-url", ""))!==String(store.get("proxy-url", "")||"").trim().replace(/\/+$/,"")){
  state.proxyHealth=null;
  store.set("proxy-url",state.proxyUrl); store.set("proxy-health",null);
}
/* A new user's personal list starts at ZERO. Nothing is seeded or
   auto-added: titles enter only through the user's own add/import/
   watched actions. Libraries already stored on a device are preserved. */
if(!Array.isArray(state.movies)){
  state.movies=[];
  save();
}
/* v26 onboarding: shown ONLY to a truly fresh user. Anyone with existing
   data (library/accounts/name/diary/watched/top4/prefs) is marked done
   silently — their data is untouched and they never see it. */
if(state.onboarded===null){
  const hasData=state.movies.length>0||Object.keys(state.accounts||{}).length>0||!!state.profileName
    ||(state.diary||[]).length>0||(state.watchedSet||[]).length>0||(state.top4||[]).length>0
    ||(state.notForMe||[]).length>0||(state.genrePrefs?.liked||[]).length>0||(state.genrePrefs?.disliked||[]).length>0
    ||(state.sync||[]).length>0;
  state.onboarded=hasData;
  store.set("onboarded",state.onboarded); store.set("following",state.following); store.set("custom-lists",state.customLists); store.set("share-public",state.sharePublic); store.set("reminders",state.reminders);
}
/* v41: an import interrupted by closing the app left a persisted
   «loading» status with nothing running — the button stayed disabled
   on «جارٍ الاستيراد…» forever. Reset it so retry is always possible. */
for(const k of Object.keys(state.watchlistImports||{})){
  if(state.watchlistImports[k]?.status==="loading")
    state.watchlistImports[k]={status:"error",msg:"انقطع الاستيراد السابق قبل اكتماله — ما وصل قبل الانقطاع محفوظ في قائمتك. اضغط «استورد قائمة مشاهدتي» للمحاولة من جديد، أو استخدم CSV.",at:new Date().toISOString()};
}
function backupData(light){ return {app:"MMZ — My Movie Zone",version:VERSION,exportedAt:new Date().toISOString(),
  movies:light?state.movies.map(m=>{ const {poster,...rest}=m; return rest; }):state.movies,sync:state.sync,accounts:state.accounts,recs:state.recs,syncTargets:state.syncTargets,autoApply:state.autoApply,
  diary:state.diary,top4:state.top4,notForMe:state.notForMe,genrePrefs:state.genrePrefs,location:state.location,profileName:state.profileName,profileAvatar:state.profileAvatar,profileAvatarRemovedAt:state.profileAvatarRemovedAt,namePromptDismissed:state.namePromptDismissed,watchedSet:state.watchedSet,removedTitles:state.removedTitles,knownTitles:state.knownTitles,watchedRegistry:state.watchedRegistry,unwatchedTitles:state.unwatchedTitles,libraryMigrationV21:state.libraryMigrationV21,watchlistImports:state.watchlistImports,pendingLink:state.pendingLink,proxyUrl:normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL,onboarded:state.onboarded,reminders:state.reminders,following:state.following,customLists:state.customLists,sharePublic:state.sharePublic,showSyncBadge:state.showSyncBadge,shareList:state.shareList,openedSync:state.openedSync,installBannerDismissed:state.installBannerDismissed,dl:state.dl,titleInfo:light?{}:store.get("titleInfo",{}),posters:light?{}:store.get("posters",{}),ratingsCache:light?{}:store.get("ratings-cache",{})}; }
/* v100 (Ahmad 21:35): every press must REALLY persist — watched,
   add-to-watchlist, remove, rate — and the app must stay fast and
   smooth, no hang, no delay. Root causes fixed here:
   (1) save() waited 200ms and store.set swallowed quota errors, so
       an action could look done and be gone after reload/update.
   (2) every save scheduled a full backup (library + poster/title/
       ratings caches stringified) 1.5s later — main-thread jank and
       double quota use, which then made the REAL write fail.
   (3) a second open copy (browser tab vs installed PWA) held stale
       state and its next save overwrote newer actions.
   Now: saves coalesce only within the same tick, critical keys are
   written first and read-back verified, quota failure prunes only
   rebuildable caches and retries, the auto-backup is light and at
   most every 5 minutes in idle time, and a revision marker lets
   another open copy reload instead of overwriting. */
const TAB_ID=Math.random().toString(36).slice(2);
let dataRevN=+(store.get("rev",{})?.n||0);
let baseRevN=dataRevN; /* v141: revision this copy last merged from */
let lastBackupAt=0, saveWarnAt=0;
/* v104: every persisted mutation bumps this; title/watched/library
   indexes key on it, so a same-size swap (remove+add, want->watched
   with equal counts) can never serve a stale exclusion index and
   resurrect a watched title in recommendations. */
let dataVersion=0;
/* v136 (Ahmad 11:54): cache clearing/repair/update must NEVER delete
   user data or customizations. Two disjoint key families:
   USER keys (library, diary, ratings, lists, profile, prefs, sync,
   accounts, backup snapshot…) are never pruned; CACHE keys below are
   rebuildable fetched data only. The old prune list wrongly included
   "backup" — the user's own snapshot — now removed. Repair in
   index.html touches only Cache Storage + SW registration, a
   different storage area from localStorage user data. */
/* v141: ratings-cache + titleInfo are PROTECTED fetched data —
   pruning them wholesale made every rating «—» and synopses
   «غير متاحة» after an update/quota squeeze (Pluto/Brooklyn).
   Only truly rebuildable caches prune; protected ones only trim. */
const MMZ_CACHE_KEYS=["posters","releases-cache","news-cache","trending-cache","awards-cache","boxoffice-cache","onthisday-cache","tr-cache","personPages126","titlePeople170","episodes127","proxy-health"];
const MMZ_USER_KEYS=["movies","diary","sync","custom-lists","accounts","not-for-me","top4","reminders","following","profile-name","profile-avatar","profile-avatar-removed-at","genre-prefs","watched-set","removed-titles","known-titles","watched-registry","unwatched-titles","backup","recs","sync-targets","location","share-public","share-list","onboarded","proxy-url","ratings-cache","titleInfo"];
function mmzStorageBytes(){ let b=0;
  try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i);
    if(k&&k.startsWith("mmz-")) b+=(localStorage.getItem(k)||"").length+k.length; } }catch{}
  return b; }
/* v172: trim the IN-MEMORY caches too — deleting only the stored copy
   let the next debounced cache save rewrite it full-size and refill
   the quota in seconds (the toast loop). Caps keep the newest, so
   visible posters/synopses survive; nothing user-owned is touched. */
function trimInMemoryCaches(aggressive){
  const cap=(o,max)=>{ try{ capCacheObj(o,max); }catch{} };
  try{ cap(posterCache,aggressive?2000:4000); }catch{}
  try{ cap(trCache,aggressive?600:1200); }catch{}
  try{ cap(peopleCache,aggressive?200:400); }catch{}
  try{ cap(personCache,aggressive?150:300); }catch{}
  try{ cap(episodesCache,aggressive?150:300); }catch{}
  try{ const ks=Object.keys(ratingsCache)
      .sort((a,b)=>(ratingsCache[b]?.checked||0)-(ratingsCache[a]?.checked||0));
    ks.slice(aggressive?3000:6000).forEach(k=>delete ratingsCache[k]); }catch{}
  try{ const ks=Object.keys(titleInfoCache)
      .sort((a,b)=>((titleInfoCache[b]?.synopsis?1:0)-(titleInfoCache[a]?.synopsis?1:0))
        ||((titleInfoCache[b]?.synTriedAt||0)-(titleInfoCache[a]?.synTriedAt||0)));
    ks.slice(aggressive?1000:2000).forEach(k=>delete titleInfoCache[k]); }catch{}
}
function trimProtectedCaches(){
  /* Last resort only: keep the newest/complete entries, never wipe.
     Writes go through store.set, whose quota path is prune-guarded
     by _mmzPruning, so this can never recurse. */
  trimInMemoryCaches(true);
  try{ store.set("ratings-cache",ratingsCache); }catch{}
  try{ store.set("titleInfo",titleInfoCache); }catch{}
}
function pruneCachesForQuota(aggressive){
  if(_mmzPruning) return; _mmzPruning=true;
  try{
    trimInMemoryCaches(!!aggressive);
    const drop=new Set(MMZ_CACHE_KEYS);
    /* dynamic sweep: old versioned cache keys from earlier builds
       (personPagesNNN/episodesNNN/titlePeopleNNN…) are rebuildable
       too and used to accumulate forever, unpruned. */
    try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i);
      if(k&&k.startsWith("mmz-")&&MMZ_REBUILDABLE.test(k.slice(4))) drop.add(k.slice(4)); } }catch{}
    for(const k of drop){
      /* v172: caches live in IndexedDB now — pruning frees only any
         legacy localStorage copy; IDB data is never deleted here. */
      try{ const v=localStorage.getItem("mmz-"+k);
        if(v&&!_idbMem.has(k)){ _idbMem.set(k,v); _idbPut(k,v); }
        else localStorage.removeItem("mmz-"+k); }catch{}
    }
    if(aggressive) trimProtectedCaches();
  } finally { _mmzPruning=false; }
}
/* v172: proactive budget — free rebuildables BEFORE quota can
   strangle a real save, at boot and before the backup snapshot. */
function enforceStorageBudget(){
  const b=mmzStorageBytes(); window.__mmzStorageBytes=b;
  if(b>4200000) pruneCachesForQuota(true);
  else if(b>3000000) pruneCachesForQuota(false);
  return mmzStorageBytes();
}
function saveNow(){
  mergeStoredBeforeSave(); mergeCriticalBeforeSave();
  dataVersion++; titleIndex=null; watchedCache=null; libIndex=null;
  state.proxyUrl=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
  const entries=[
    ["movies",state.movies],["watched-set",state.watchedSet],["removed-titles",state.removedTitles],["known-titles",state.knownTitles],["watched-registry",state.watchedRegistry],["unwatched-titles",state.unwatchedTitles],["diary",state.diary],
    ["sync",state.sync],["custom-lists",state.customLists],["accounts",state.accounts],
    ["not-for-me",state.notForMe],["top4",state.top4],["reminders",state.reminders],
    ["following",state.following],["profile-name",state.profileName],
    ["profile-avatar",state.profileAvatar],["profile-avatar-removed-at",state.profileAvatarRemovedAt],["genre-prefs",state.genrePrefs],
    ["recs",state.recs],["sync-targets",state.syncTargets],["opened-sync",state.openedSync],
    ["auto-apply",state.autoApply],["location",state.location],
    ["name-prompt-dismissed",state.namePromptDismissed],
    ["library-migration-v21",state.libraryMigrationV21],
    ["watchlist-imports",state.watchlistImports],["pending-link",state.pendingLink],
    ["proxy-url",state.proxyUrl],["proxy-health",state.proxyHealth||null],
    ["onboarded",state.onboarded],["share-public",state.sharePublic],
    ["share-list",state.shareList],["download",state.dl],
    ["install-banner-dismissed",state.installBannerDismissed],
  ];
  let ok=true, pruneStage=0;
  for(const [k,v] of entries){
    let raw; try{ raw=JSON.stringify(v); }catch{ ok=false; continue; }
    if(lastRawCache.get(k)===raw&&localStorage.getItem("mmz-"+k)===raw) continue; /* v145: never trust cache over storage */
    if(store.setRaw(k,raw)){ lastRawCache.set(k,raw); continue; }
    /* v172: escalate per failure — the old one-shot flag meant every
       key after the first failure got no prune/retry at all. */
    while(pruneStage<2){ pruneStage++;
      pruneCachesForQuota(pruneStage>1);
      if(store.setRaw(k,raw)){ lastRawCache.set(k,raw); break; } }
    if(localStorage.getItem("mmz-"+k)===raw){ lastRawCache.set(k,raw); continue; }
    ok=false;
  }
  if(ok){ dataRevN=Math.max(dataRevN,+(store.get("rev",{})?.n||0))+1; baseRevN=dataRevN;
    store.set("rev",{tab:TAB_ID,n:dataRevN,at:Date.now()}); }
  else if(Date.now()-saveWarnAt>60000){ saveWarnAt=Date.now();
    try{ notify("⚠ تعذّر الحفظ في تخزين المتصفح الخاص بالموقع رغم تنظيف الذاكرة المؤقتة — صدّر نسخة احتياطية من الإعدادات ثم أعد المحاولة.",{label:"افتح دون اتصال",run:()=>openDrawer("offline","offline")}); }catch{} }
  if(ok) scheduleBackup(); /* light, idle, at most every 5 min */
  return ok;
}
function save(){ if(saveTimer) return;
  saveTimer=setTimeout(()=>{saveTimer=null;saveNow();},0); }
function flushSave(){ if(saveTimer){clearTimeout(saveTimer);saveTimer=null;} return saveNow(); }
function commitSave(){ if(saveTimer){clearTimeout(saveTimer);saveTimer=null;} return saveNow(); }
/* v106 (Ahmad 23:20-23:21): «حاسس البرنامج تقيل وانا بحدد» +
   «عايزه خفيف كده في عامة». ROOT CAUSES measured with an 1100-title
   library: one genre tap ran save() (serialising ALL ~28 keys incl.
   the whole library+diary) AND a full render() rebuilding #app
   (discovery+coming+mood+watched60+library60+drawer, ~11k DOM
   nodes, wire() rescanning everything) — ~1.4s/tap in simulation.
   Fixes: (1) saveKeys writes ONLY the changed keys; (2) hot
   controls update in place / refresh one section, never #app;
   (3) indexes no longer rescan the library per card. */
const lastRawCache=new Map();
/* v137 (Ahmad 11:57): data protection is MANDATORY and AUTOMATIC —
   no option to tap, ever. Every save schedules a verified snapshot
   (idle, coalesced to at most once/60s so it never janks), quota
   failure prunes rebuildable caches and retries, read-back proves
   the snapshot really landed, and pagehide/hidden flushes it. */
let backupDirty=false;
function writeBackupNow(){
  if(!backupDirty) return true;
  enforceStorageBudget(); /* v172: snapshot never competes with caches */
  const snap={at:new Date().toISOString(),data:backupData(true)};
  let ok=store.set("backup",snap);
  if(!ok){ pruneCachesForQuota(); ok=store.set("backup",snap); }
  if(ok){ const back=store.get("backup",null);
    ok=!!(back&&back.at===snap.at&&Array.isArray(back.data?.movies)
      &&back.data.movies.length===state.movies.length); }
  if(ok){ backupDirty=false; lastBackupAt=Date.now(); }
  return ok;
}
function scheduleBackup(){
  backupDirty=true;
  if(Date.now()-lastBackupAt<=60000) return;
  clearTimeout(backupTimer);
  backupTimer=setTimeout(()=>{ if(window.requestIdleCallback) requestIdleCallback(()=>writeBackupNow(),{timeout:4000}); else writeBackupNow(); },3000);
}
window.addEventListener("pagehide",()=>{ try{writeBackupNow();}catch{} });
document.addEventListener("visibilitychange",()=>{ if(document.hidden) try{writeBackupNow();}catch{} });
function saveKeys(obj){
  /* v141 ROOT CAUSE (Pluto watched -> recommended again): saveKeys
     wrote WITHOUT merging a newer copy first. The ratings batch in
     a stale tab/PWA saveKeys({movies}) overwrote the newer library
     (Pluto watched -> want), bumped rev past it, and the next full
     save then saw its OWN rev and skipped merging — watched
     identity was lost everywhere. Merge first, always, and persist
     the merged critical keys, never the stale snapshot. */
  mergeStoredBeforeSave(); mergeCriticalBeforeSave();
  obj={...obj};
  for(const [k,v] of [["movies",state.movies],["watched-set",state.watchedSet],
      ["known-titles",state.knownTitles],["watched-registry",state.watchedRegistry],
      ["unwatched-titles",state.unwatchedTitles],["diary",state.diary],
      ["removed-titles",state.removedTitles],["recs",state.recs],["accounts",state.accounts]])
    if(k in obj||["movies","watched-registry","accounts","watched-set","known-titles","unwatched-titles"].includes(k)) obj[k]=v;
  /* v138: saveKeys never bumped dataVersion, so title/personalize
     indexes could serve stale exclusion after a same-size change. */
  dataVersion++; titleIndex=null; watchedCache=null; libIndex=null;
  let ok=true, pruneStage=0;
  for(const [k,v] of Object.entries(obj)){
    let raw; try{ raw=JSON.stringify(v); }catch{ ok=false; continue; }
    if(lastRawCache.get(k)===raw&&localStorage.getItem("mmz-"+k)===raw) continue;
    if(store.setRaw(k,raw)){ lastRawCache.set(k,raw); continue; }
    /* v172: escalate per failure — the old one-shot flag meant every
       key after the first failure got no prune/retry at all. */
    while(pruneStage<2){ pruneStage++;
      pruneCachesForQuota(pruneStage>1);
      if(store.setRaw(k,raw)){ lastRawCache.set(k,raw); break; } }
    if(localStorage.getItem("mmz-"+k)===raw){ lastRawCache.set(k,raw); continue; }
    ok=false;
  }
  if(ok){ dataRevN=Math.max(dataRevN,+(store.get("rev",{})?.n||0))+1; baseRevN=dataRevN;
    store.set("rev",{tab:TAB_ID,n:dataRevN,at:Date.now()}); scheduleBackup(); }
  return ok;
}
/* Genre/mood taste changes: chips paint instantly; the heavy
   recommendation rows refresh once, in idle time, after the drawer
   closes — never blocking the tap. */
let recsDirty=false, recsRefreshTimer=null;
function markRecsDirty(){
  recsDirty=true;
  clearTimeout(recsRefreshTimer);
  recsRefreshTimer=setTimeout(()=>{
    if(!recsDirty) return;
    if(typeof modalOpen==="function"&&modalOpen()){ markRecsDirty(); return; }
    recsDirty=false;
    idleLater(()=>{ refreshSectionById("mood",moodSection);
      refreshSectionById("discover",discoverySection); },1500);
  },1200);
}
function refreshSectionById(id,htmlFn){
  const el=document.getElementById(id);
  if(!el||el.hasAttribute("data-defer-section")) return false;
  const tmp=document.createElement("div"); tmp.innerHTML=htmlFn();
  const fresh=tmp.firstElementChild; if(!fresh) return false;
  el.replaceWith(fresh); purgeExcludedCards(fresh); wire(fresh);
  idleLater(()=>loadPosters(),800);
  return true;
}
function paintGenreChip(b,k){
  const gp=state.genrePrefs;
  const st=gp.liked.includes(k)?"liked":gp.disliked.includes(k)?"disliked":"";
  const label=(typeof GENRES!=="undefined"&&(GENRES.find(([x])=>x===k)||[])[1])||b.textContent.replace(/[♥🚫]\s*/g,"").trim();
  b.classList.toggle("on",st==="liked");
  b.classList.toggle("disliked",st==="disliked");
  b.setAttribute("aria-pressed",st==="liked");
  b.style.background=""; b.style.color="";
  /* v171: drawn heart/ban, never back to emoji text on tap */
  b.innerHTML=setIcon(st==="liked"?"heartFill":st==="disliked"?"ban":"heart")+esc(label);
}
/* Read the persisted library back and prove the action is in it. */
function verifyPersisted(fn){
  try{ const ms=JSON.parse(localStorage.getItem("mmz-movies")||"[]");
    return Array.isArray(ms)&&!!fn(ms); }catch{ return false; }
}
/* v158: an add is only «حُفظ ✓» when EVERY layer read back from
   storage agrees — library row with the right status, known-title
   inLibrary flag, and (for watched) registry/watched-set evidence.
   Anything less is reported honestly, never a false ✓. */
function verifyAdded(title,year,status){
  try{
    const ms=JSON.parse(localStorage.getItem("mmz-movies")||"[]");
    const m=Array.isArray(ms)&&ms.find(x=>sameTitle(x.title,title)
      &&(!year||!x.year||Math.abs(x.year-Number(year))<=1));
    if(!m||m.status!==status) return false;
    const known=JSON.parse(localStorage.getItem("mmz-known-titles")||"[]");
    if(!known.some(k=>sameTitle(k.title,title)&&k.inLibrary)) return false;
    if(status==="watched"){
      const reg=JSON.parse(localStorage.getItem("mmz-watched-registry")||"[]");
      const set=JSON.parse(localStorage.getItem("mmz-watched-set")||"[]");
      if(!reg.some(e=>sameTitle(e.title,title))&&!set.some(x=>sameTitle(x.title,title))) return false;
    }
    return true;
  }catch{ return false; }
}
window.addEventListener("pagehide",flushSave);
document.addEventListener("visibilitychange",()=>{ if(document.hidden) flushSave(); });
let renderQueued=false;
function scheduleRender(){ if(renderQueued) return; renderQueued=true;
  requestAnimationFrame(()=>{renderQueued=false;
    /* v105: background/sentinel renders must never rebuild the page
       under an open settings drawer / sheet — that replaced the
       drawer node mid-scroll-gesture and the release click could
       land on the backdrop, closing settings to home. Defer. */
    if(typeof modalOpen==="function"&&modalOpen()){ pendingBackgroundRender=true; return; }
    mmzGuard("scheduleRender",()=>render());}); }
const PAGE_SIZE=30;
const loadMoreHtml=(key,shown,total)=>shown<total?
  `<div class="load-more" data-load-sentinel="${key}" style="text-align:center;padding:14px 0"><button type="button" class="btn" data-load-more="${key}">عرض المزيد (${shown} من ${total})</button></div>`:"";
/* v88 (Ahmad 19:40): «شاهدته» refreshed the page several times in a
   row. Root cause: markWatched render() + offerUndo render() +
   afterQueue->notify render(), then the toast (5s) and undo (9s)
   timers each render() again — five full-page rebuilds per tap,
   plus enrichExt render() when IDs landed. Toast and undo now
   paint/remove ONLY their own fixed element outside #app; they
   never call render(), so a tap rebuilds the page exactly once
   (the card itself changing) and expiry rebuilds nothing. */
/* v116 (Ahmad video 00:48): update toast overlapped the undo bar.
   Notices live in ONE fixed stack (toast above undo), never on top
   of each other; the stack itself takes no layout space. */
function noticeStack(){
  let box=document.getElementById("mmzNotices");
  if(!box){ box=document.createElement("div"); box.id="mmzNotices"; box.className="notice-stack";
    document.body.appendChild(box); }
  return box;
}
function paintNotice(){
  let el=document.getElementById("mmzToast");
  const act=state.noticeAction;
  if(!state.notice){ el?.remove(); return; }
  /* v173: destination banners are real buttons, never dead text.
     Rebuild only when tappable/plain shape changes. */
  if(el&&((el.tagName==="BUTTON")!==!!act)){ el.remove(); el=null; }
  if(!el){ el=document.createElement(act?"button":"div"); el.id="mmzToast"; el.className="toast";
    if(act){ el.type="button"; el.setAttribute("aria-haspopup","dialog"); }
    else el.setAttribute("role","status");
    noticeStack().prepend(el); }
  /* dataset, not textContent: iconified toast text has no emoji left
     to compare, and re-writing it would churn on every paint */
  const sig=state.notice+"\u0001"+(act?.label||"");
  if(el.dataset.notice!==sig){ el.dataset.notice=sig;
    if(act){ el.setAttribute("aria-label",state.notice+" — "+act.label);
      el.innerHTML=`<span class="toast-msg">${esc(state.notice)}</span><span class="toast-open">${esc(act.label)} ←</span>`;
      el.onclick=()=>{ const run=state.noticeAction?.run;
        state.notice=""; state.noticeAction=null; clearTimeout(notify._t); paintNotice();
        if(run) mmzGuard("notice-action",run); };
    }else{ el.removeAttribute("aria-label"); el.onclick=null; el.textContent=state.notice; } }
}
function notify(msg,action){ state.notice=msg;
  state.noticeAction=action&&typeof action.run==="function"
    ?{label:action.label||"افتح",run:action.run}:null;
  paintNotice(); clearTimeout(notify._t);
  notify._t=setTimeout(()=>{ state.notice=""; state.noticeAction=null; paintNotice(); },
    state.noticeAction?9000:5000); }
function paintUndo(){
  let el=document.getElementById("mmzUndo");
  if(!state.undo){ el?.remove(); return; }
  if(!el){ el=document.createElement("div"); el.id="mmzUndo"; el.className="notice undo-bar"; el.setAttribute("role","status"); noticeStack().appendChild(el); }
  el.innerHTML=`<span>${esc(state.undo.label)}</span><button type="button" class="btn btn-accent" id="undoBtn">تراجع ↩</button>`;
  el.querySelector("#undoBtn").onclick=()=>{ const r=state.undo?.run; state.undo=null; paintUndo(); clearTimeout(offerUndo._t); if(r) r(); };
}
function offerUndo(label,run){ state.undo={label,run}; paintUndo(); clearTimeout(offerUndo._t);
  offerUndo._t=setTimeout(()=>{ state.undo=null; paintUndo(); },9000); }
/* Watched exclusion: library status + explicit persisted set (titles
   marked watched from a card without entering the library, and titles
   later removed from the library, stay excluded from recommendations). */
const normTitle=t=>String(t||"").trim().toLowerCase();
/* v39 canonical titles: spelling variants are ONE title everywhere
   (search, add, library, watched, detail) — «الكتكات»/«الكيتكات»/
   "The Kit Kat" all resolve to «الكيت كات», never a duplicate card. */
const TITLE_ALIASES={"الكتكات":"الكيت كات","الكيتكات":"الكيت كات","كيت كات":"الكيت كات","the kit kat":"الكيت كات","kit kat":"الكيت كات","shawshank":"The Shawshank Redemption",
 /* v128: original/AKA names as imported from IMDb etc. — identity,
    never display. Farewell sat in his watchlist under its original
    name and still got recommended under the English one. */
 "ba wang bie ji":"Farewell My Concubine","霸王别姬":"Farewell My Concubine",
 "ying xiong":"Hero","英雄":"Hero",
 "master and commander":"Master and Commander: The Far Side of the World",
 "qian yu qian xun":"Spirited Away","sen to chihiro no kamikakushi":"Spirited Away",
 "kimi no na wa":"Your Name","shichinin no samurai":"Seven Samurai",
 "tokyo monogatari":"Tokyo Story","manbiki kazoku":"Shoplifters",
 "doraibu mai ka":"Drive My Car","gisaengchung":"Parasite",
 "oldeuboi":"Oldboy","salinui chueok":"Memories of Murder",
 "beoning":"Burning","agassi":"The Handmaiden",
 "angmareul boatda":"I Saw the Devil","busanhaeng":"Train to Busan",
 "heojil kyolshim":"Decision to Leave","fa yeung nin wah":"In the Mood for Love",
 "wo hu cang long":"Crouching Tiger, Hidden Dragon",
 "chung hing sam lam":"Chungking Express",
 "da hong deng long gao gao gua":"Raise the Red Lantern",
 "le fabuleux destin d'amelie poulain":"Amélie",
 "suzumiya haruhi no yuutsu":"The Melancholy of Haruhi Suzumiya",
 "shingeki no kyojin":"Attack on Titan","hagane no renkinjutsushi":"Fullmetal Alchemist: Brotherhood",
 "sousou no frieren":"Frieren: Beyond Journey's End",
 "kongen av bastoy":"King of Devil's Island","n.h.k ni youkoso":"Welcome to the N.H.K.",
 /* v178: original/AKA identity — a feed copy under the Japanese
    title (or a 2024 territory year) is the SAME work as the 2023
    English card, never a second card with another poster. */
 "kimitachi wa do ikiru ka":"The Boy and the Heron","kimitachi wa dō ikiru ka":"The Boy and the Heron",
 "君たちはどう生きるか":"The Boy and the Heron","how do you live":"The Boy and the Heron"};
const canonTitle=t=>TITLE_ALIASES[normTitle(t)]||String(t||"").trim();
const watchedKey=(title,year)=>normTitle(title)+"|"+(year||"");
/* v63: isWatchedTitle used to scan 1125 movies + watchedSet (with
   normTitle per row) on EVERY call — discovery alone calls it hundreds
   of times per render. One index per data size, rebuilt on change. */
/* v94 (Ahmad 20:43-20:47): titles he watched / watchlisted on IMDb
   still appeared in recommendations and without a watched mark.
   Causes: matching was exact lowercase only (The Thing vs Thing,
   Amélie vs Amelie, punctuation, Arabic ة/ه), a year off by one
   (festival vs release year) broke watched matching, diary/rated
   titles did not count as watched, and several rows never excluded
   the library at all. One fuzzy key everywhere now. */
const _titleKeyCache=new Map();
const titleKey=t=>{ const raw=String(t||""); const hit=_titleKeyCache.get(raw); if(hit!==undefined) return hit;
  const out=canonTitle(raw).normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/[\u064b-\u0652\u0640]/g,"").replace(/[إأآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي")
  .toLowerCase().replace(/&/g," and ").replace(/['’]/g,"")
  .replace(/[^a-z0-9\u0600-\u06ff]+/g," ").replace(/^(the|a|an)\s+/,"")
  .replace(/\s+/g," ").trim();
  if(_titleKeyCache.size>8000) _titleKeyCache.clear();
  _titleKeyCache.set(raw,out); return out; };
var titleIndex=null;
/* v128 (Ahmad 02:45, fourth time): watched/watchlist titles kept
   returning to recommendations. Root causes: (1) identity was the
   DISPLAY title only — originalTitle/AKA/short-title/IMDb-id copies
   in the library never matched the English pool title; (2) a stale
   open copy (tab vs installed PWA) wrote ALL its old keys over the
   newer save, deleting titles he had just added/watched, and its
   revision counter went BACKWARDS so no copy noticed. Fixes:
   identity = every name a title is known by + IMDb id; a persisted
   known-titles tombstone set harvested from library/watched/diary
   and consulted by EVERY recommendation surface; save merges the
   stored newer state instead of overwriting it. */
const _identityKeysCache=new Map();
const identityKeys=(title,originalTitle)=>{
  const ck=String(title||"")+"\u0001"+String(originalTitle||"");
  const hit=_identityKeysCache.get(ck); if(hit) return hit;
  const out=new Set();
  for(const t of [title,originalTitle]){ if(!t) continue;
    out.add(titleKey(t));
    const pre=String(t).split(/[:：–—-]/)[0];
    if(pre&&pre.trim().length>=4) out.add(titleKey(pre)); }
  const res=[...out].filter(Boolean);
  if(_identityKeysCache.size>6000) _identityKeysCache.clear();
  _identityKeysCache.set(ck,res); return res;
};
/* v172 audit: ext.imdb is an IMDb ID (tt…), never a rating. A
   corrupt/imported numeric value shared by many titles made dedupe
   merge the whole library into one — only tt-ids are identity. */
const validImdbId=v=>/^tt\d+$/.test(String(v||""))?String(v):null;
const imdbIdOf=x=>validImdbId(x?.ext?.imdb)||validImdbId(x?.imdbId)||null;
/* v178 general work identity for dedupe (Ahmad 20:15: The Boy and
   the Heron twice with two posters in «اكتشاف جديد لك»): exact
   title+year dedupe let a feed copy through when its year was a
   territory/festival year off by one or it arrived under its
   original title. One work = same IMDb id, OR same FULL title /
   original title (never a colon prefix — sequels stay separate)
   with years absent or within one year. Remakes/versions years
   apart (Look Back 2024 anime vs 2026 live-action) stay separate. */
const workIdentityKeys=x=>[x?.title,x?.originalTitle].filter(Boolean).map(titleKey).filter(Boolean);
const sameWork=(a,b)=>{ if(!a||!b) return false;
  const ia=imdbIdOf(a),ib=imdbIdOf(b); if(ia&&ib) return ia===ib;
  const ka=workIdentityKeys(a),kb=workIdentityKeys(b);
  if(!ka.some(k=>kb.includes(k))) return false;
  const ya=Number(a.year)||null,yb=Number(b.year)||null;
  return !ya||!yb||Math.abs(ya-yb)<=1; };
/* v138: knownEntryFor scanned every known title (with fresh
   identityKeys per row) on EVERY rememberKnown — harvest at boot
   and inside every save was O(n^2) over ~1140 titles and froze
   the whole browser. One map, rebuilt only when the set changes. */
let _knownIndex=null,_knownIndexSig="";
function knownIndex(){
  const sig=(state.knownTitles||[]).length+"|"+dataVersion;
  if(_knownIndex&&_knownIndexSig===sig) return _knownIndex;
  const byKey=new Map(),byId=new Map();
  for(const k of state.knownTitles||[]){
    if(k.imdbId&&!byId.has(k.imdbId)) byId.set(k.imdbId,k);
    for(const x of identityKeys(k.title,k.originalTitle)){
      if(!byKey.has(x)) byKey.set(x,[]); byKey.get(x).push(k); } }
  _knownIndex={byKey,byId}; _knownIndexSig=sig; return _knownIndex;
}
function knownEntryFor(title,year,originalTitle,ext){
  const id=validImdbId(ext?.imdb), idx=knownIndex();
  if(id&&idx.byId.has(id)) return idx.byId.get(id);
  for(const x of identityKeys(title,originalTitle))
    for(const k of idx.byKey.get(x)||[])
      if(!year||!k.year||Math.abs(k.year-Number(year))<=1) return k;
  return null;
}
function rememberKnown(title,year,type,opts={}){
  if(!title) return null;
  let k=knownEntryFor(title,year,opts.originalTitle,opts.ext);
  if(!k){ k={title,year:year||null,type:type||"movie",originalTitle:opts.originalTitle||null,
      imdbId:validImdbId(opts.ext?.imdb)||validImdbId(opts.imdbId),inLibrary:false,watched:false,at:new Date().toISOString()};
    state.knownTitles.unshift(k); _knownIndex=null; }
  if(year&&!k.year) k.year=Number(year);
  if(opts.originalTitle&&!k.originalTitle) k.originalTitle=opts.originalTitle;
  if((validImdbId(opts.ext?.imdb)||validImdbId(opts.imdbId))&&!k.imdbId) k.imdbId=validImdbId(opts.ext?.imdb)||validImdbId(opts.imdbId);
  /* v139: flag flips are same-length mutations — the title index
     signature (lengths+dataVersion) cannot see them, so a title
     just marked watched could stay recommendable from a stale
     index. Any real flag change invalidates exclusion at once. */
  if(opts.inLibrary!=null&&k.inLibrary!==!!opts.inLibrary){ k.inLibrary=!!opts.inLibrary; dataVersion++; titleIndex=null; }
  if(opts.watched!=null&&k.watched!==!!opts.watched){ k.watched=!!opts.watched; dataVersion++; titleIndex=null; }
  k.at=new Date().toISOString();
  return k;
}

/* v141 PERMANENT watched registry: watched identity lives in its
   own append-only union key, separate from movies/watched-set/
   known-titles. A stale copy overwriting those keys (the Pluto
   recurrence) cannot erase it: every write unions with the stored
   registry first. Explicit «لم أشاهده» writes a dated tombstone so
   old evidence (diary/import) cannot resurrect it either. */
const _regSame=(a,b)=>!!a&&!!b&&((imdbIdOf(a)&&imdbIdOf(a)===imdbIdOf(b))
  ||(identityKeys(a.title,a.originalTitle).some(k=>identityKeys(b.title,b.originalTitle).includes(k))
    &&(!a.year||!b.year||Math.abs(Number(a.year)-Number(b.year))<=1)));
const _regAt=e=>Date.parse(e?.at||e?.watchedAt||e?.date||"")||0;
function unionWatchedRegistry(extra){
  const stored=store.get("watched-registry",[])||[];
  const storedUn=store.get("unwatched-titles",[])||[];
  const un=[...(state.unwatchedTitles||[])].filter(u=>u?.src); /* v145: legacy tombstones were poisoned by addMovie(want) — purge */
  for(const u of storedUn) if(u?.title&&u.src&&!un.some(x=>_regSame(x,u)&&_regAt(x)>=_regAt(u))) un.push(u);
  /* v160: explicit re-watch evidence newer than a tombstone kills
     the tombstone itself, so harvest never treats it as live. */
  const _evidence=[...stored,...(state.watchedRegistry||[]),...(extra||[])];
  const unLive=un.filter(u=>!_evidence.some(e=>e?.title&&_regSame(u,e)&&_regAt(e)>_regAt(u)));
  state.unwatchedTitles=unLive;
  const out=[];
  for(const e of [...stored,...(state.watchedRegistry||[]),...(extra||[])]) {
    if(!e?.title) continue;
    if(unLive.some(u=>_regSame(u,e)&&_regAt(u)>=_regAt(e))) continue; /* explicit unwatch wins over old evidence */
    const hit=out.find(x=>_regSame(x,e));
    if(!hit){ out.push({title:e.title,year:e.year||null,type:e.type||"movie",
      originalTitle:e.originalTitle||null,imdbId:imdbIdOf(e),
      at:e.at||e.watchedAt||e.date||"1970-01-01T00:00:00.000Z"}); continue; }
    if(_regAt(e)>_regAt(hit)) hit.at=e.at||e.watchedAt||e.date||hit.at;
    hit.year=hit.year||e.year||null; hit.originalTitle=hit.originalTitle||e.originalTitle||null;
    hit.imdbId=validImdbId(hit.imdbId)||imdbIdOf(e);
  }
  state.watchedRegistry=out;
  /* persist the union at once: the registry must survive even if
     this copy closes before any other save */
  try{ if(JSON.stringify(stored)!==JSON.stringify(out)) store.set("watched-registry",out);
    if(JSON.stringify(storedUn)!==JSON.stringify(unLive)) store.set("unwatched-titles",unLive); }catch{}
  return out;
}
function registryAdd(title,year,type,opts={}){
  if(!title) return;
  const e={title,year:year||null,type:type||"movie",originalTitle:opts.originalTitle||null,
    imdbId:validImdbId(opts.imdbId)||validImdbId(opts.ext?.imdb),at:opts.at||"1970-01-01T00:00:00.000Z"}; /* undated evidence is old: explicit unwatch wins */
  if((state.unwatchedTitles||[]).some(u=>u.src&&_regSame(u,e)&&_regAt(u)>=_regAt(e))) return;
  const hit=(state.watchedRegistry||[]).find(x=>_regSame(x,e));
  if(hit){ if(_regAt(e)>_regAt(hit)) hit.at=e.at;
    hit.year=hit.year||e.year; hit.originalTitle=hit.originalTitle||e.originalTitle;
    hit.imdbId=hit.imdbId||e.imdbId; }
  else state.watchedRegistry.unshift(e);
  dataVersion++; titleIndex=null;
}
function applyWatchedRegistryToLibrary(){
  let changed=false;
  for(const m of state.movies||[]){
    if(m.status==="watched") continue;
    const e=(state.watchedRegistry||[]).find(x=>_regSame(x,m));
    if(e&&!(state.unwatchedTitles||[]).some(u=>u.src&&_regSame(u,m)&&_regAt(u)>=_regAt(e))){
      m.status="watched"; if(!m.watchedAt&&_regAt(e)>0) m.watchedAt=e.at; changed=true; }
  }
  if(changed){ dataVersion++; titleIndex=null; libIndex=null; }
  return changed;
}
function harvestKnown(){
  let changed=true;
  unionWatchedRegistry(); /* stored registry can never be lost here */
  /* v160: an explicit «لم أشاهده» tombstone outranks EVERY stale
     evidence copy. rememberKnown stamps k.at=now on each harvest,
     so a stale watched flag re-entered the registry dated NOW —
     newer than the tombstone — and resurrected the title forever.
     Tombstoned titles harvest nothing watched, ever; only his
     explicit re-mark (which clears the tombstone) revives them. */
  const _un=(state.unwatchedTitles||[]).filter(u=>u?.src);
  const _tombed=(t,y)=>_un.some(u=>_regSame(u,{title:t,year:y||null}));
  if(_un.length){
    state.watchedSet=(state.watchedSet||[]).filter(x=>!_tombed(x.title,x.year));
    for(const k of state.knownTitles||[]) if(k.watched&&_tombed(k.title,k.year)) k.watched=false;
  }
  for(const m of state.movies||[])
    rememberKnown(m.title,m.year,m.type,{originalTitle:m.originalTitle,ext:m.ext,
      inLibrary:true,watched:!_tombed(m.title,m.year)&&(m.status==="watched"||!!m.rating||m.aniStatus==="completed")||undefined});
  for(const x of state.watchedSet||[])
    rememberKnown(x.title,x.year,x.type,{originalTitle:x.originalTitle,ext:x.ext,watched:true});
  for(const d of state.diary||[]) if(!_tombed(d.title,d.year))
    rememberKnown(d.title,d.year,d.type,{originalTitle:d.originalTitle,watched:true});
  /* v141: harvest every watched evidence into the permanent
     registry, dated by the evidence itself (so an explicit later
     unwatch tombstone still wins), incl. the automatic backup
     snapshot — if a stale overwrite already lost Pluto from the
     library, the snapshot evidence restores his exclusion. */
  for(const m of state.movies||[])
    if((m.status==="watched"||m.rating||m.aniStatus==="completed")&&!_tombed(m.title,m.year))
      registryAdd(m.title,m.year,m.type,{originalTitle:m.originalTitle,ext:m.ext,at:m.watchedAt||undefined});
  for(const x of state.watchedSet||[])
    registryAdd(x.title,x.year,x.type,{originalTitle:x.originalTitle,ext:x.ext,at:x.at||undefined});
  for(const d of state.diary||[])
    registryAdd(d.title,d.year,d.type,{originalTitle:d.originalTitle,at:d.date||d.at||undefined});
  for(const k of state.knownTitles||[]) if(k.watched&&!_tombed(k.title,k.year))
    registryAdd(k.title,k.year,k.type,{originalTitle:k.originalTitle,imdbId:k.imdbId,at:k.at||undefined});
  for(const i of state.sync||[]) if(i.title&&/watched|rating/.test(i.action||"")&&!_tombed(i.title,i.year))
    registryAdd(i.title,i.year,i.type,{ext:i.ext,at:i.at||undefined});
  try{ const snap=store.get("backup",null)?.data;
    if(snap){ for(const m of snap.movies||[])
        if(m.status==="watched"||m.rating) registryAdd(m.title,m.year,m.type,{originalTitle:m.originalTitle,ext:m.ext,at:m.watchedAt||undefined});
      for(const x of snap.watchedSet||[]) registryAdd(x.title,x.year,x.type,{at:x.at||undefined});
      for(const k of snap.knownTitles||[]) if(k.watched&&!_tombed(k.title,k.year)) registryAdd(k.title,k.year,k.type,{imdbId:k.imdbId,at:k.at||undefined});
      for(const e of snap.watchedRegistry||[]) registryAdd(e.title,e.year,e.type,{originalTitle:e.originalTitle,imdbId:e.imdbId,at:e.at||undefined});
      for(const d of snap.diary||[]) registryAdd(d.title,d.year,d.type,{originalTitle:d.originalTitle,at:d.date||d.at||undefined});
      for(const i of snap.sync||[]) if(i.title&&/watched|rating/.test(i.action||"")) registryAdd(i.title,i.year,i.type,{ext:i.ext,at:i.at||undefined});
    } }catch{}
  unionWatchedRegistry();
  applyWatchedRegistryToLibrary();
  return changed;
}
/* A stale copy must never delete newer work: before writing, union
   the stored movies/watched/known/diary/removed into this state.
   Explicit removals carry removedTitles tombstones, so union cannot
   resurrect a title he deliberately removed in either copy. */
let mergingStored=false;
/* v155 ROOT CAUSE (Ahmad 13:17, Pluto STILL appearing): v145 added
   mergeCriticalBeforeSave() calls to saveNow/saveKeys/storage-event
   but the function was NEVER DEFINED. Every save threw
   ReferenceError before writing a single key — imported watched
   evidence lived only in memory (and the registry union), so on
   the next open Pluto was recommendable again until the async
   platform import re-landed minutes later. Defined now: every
   save first unions the permanent watched registry, linked
   accounts, known-title flags, watched set and removal tombstones
   from storage, so no copy can erase another copy's evidence. */
/* v158 (Ahmad 13:33-13:34, «موضوع الإضافة للقايمة»): audit of
   EVERY add path found the remaining hole — mergeCriticalBeforeSave
   unioned registry/known/watched-set/removed/accounts, but NOT
   movies/diary/sync. A stale open copy (installed PWA vs browser
   tab, or a copy restored from background) therefore overwrote
   mmz-movies with its older list on its next save of ANYTHING,
   silently deleting titles just added/watched in the other copy;
   known-titles still excluded them for a while, then a harvest
   from the shrunken library flipped inLibrary off and Pluto was
   recommendable again. Now every save first unions the stored
   library/diary/sync into this copy — watched/rating/progress
   never downgrade, explicit removal/unwatch tombstones always
   win, and a deliberate backup restore suppresses the union once
   so it can still replace. */
let suppressMergeOnce=false;
const _addedAt=m=>{ const n=Number(m?.id); return n>1e11?Math.floor(n):0; }; /* floor: imported ids are Date.now()+random */
const _tombFor=(list,m)=>(list||[]).find(x=>x?.title
  &&identityKeys(x.title,x.originalTitle).some(k=>identityKeys(m.title,m.originalTitle).includes(k))
  &&(!x.year||!m.year||Math.abs(Number(x.year)-Number(m.year))<=1));
function mergeMoviesFromStorage(){
  const stored=store.get("movies",null);
  if(!Array.isArray(stored)) return;
  const removed=state.removedTitles||[], unwatched=(state.unwatchedTitles||[]).filter(u=>u?.src);
  /* explicit removal in the other copy deletes here too, unless
     the title was deliberately re-added after the tombstone */
  state.movies=(state.movies||[]).filter(m=>{
    const r=_tombFor(removed,m);
    return !r||_addedAt(m)>_regAt(r); });
  const byId=new Map(), byKey=new Map();
  const index=m=>{ const id=imdbIdOf(m); if(id&&!byId.has(id)) byId.set(id,m);
    for(const k of identityKeys(m.title,m.originalTitle)){
      if(!byKey.has(k)) byKey.set(k,[]); byKey.get(k).push(m); } };
  (state.movies||[]).forEach(index);
  const near=(a,b)=>!a.year||!b.year||Math.abs(Number(a.year)-Number(b.year))<=1;
  for(const sm of stored){
    if(!sm?.title) continue;
    const r=_tombFor(removed,sm);
    if(r&&_addedAt(sm)<=_regAt(r)) continue; /* removed stays removed */
    /* person-name repair residue must never resurrect */
    if(typeof PERSON_TITLE_REPAIRS!=="undefined"&&PERSON_TITLE_REPAIRS[normTitle(sm.title)]
      &&state.movies.some(m=>normTitle(m.title)===normTitle(PERSON_TITLE_REPAIRS[normTitle(sm.title)].title))) continue;
    let mine=(imdbIdOf(sm)&&byId.get(imdbIdOf(sm)))||null;
    if(!mine) for(const k of identityKeys(sm.title,sm.originalTitle)){
      mine=(byKey.get(k)||[]).find(m=>near(m,sm)); if(mine) break; }
    if(!mine){
      const u=_tombFor(unwatched,sm);
      if(u&&sm.status==="watched"&&_regAt(u)>=Math.max(_addedAt(sm),Date.parse(sm.watchedAt||"")||0))
        continue; /* undo/unwatch of a just-created entry stays undone */
      const copy={...sm}; state.movies.push(copy); index(copy);
      rememberKnown(copy.title,copy.year,copy.type,{originalTitle:copy.originalTitle,ext:copy.ext,
        inLibrary:true,watched:copy.status==="watched"||!!copy.rating||copy.aniStatus==="completed"||undefined});
      continue;
    }
    const u=_tombFor(unwatched,mine);
    const unwatchWins=u&&_regAt(u)>=Math.max(Date.parse(sm.watchedAt||"")||0,_addedAt(sm));
    if((sm.status==="watched"||sm.rating||sm.aniStatus==="completed")&&mine.status!=="watched"&&!unwatchWins){
      mine.status="watched"; mine.watchedAt=mine.watchedAt||sm.watchedAt||null; }
    if(sm.rating&&!mine.rating&&!unwatchWins){
      const rr=(state.sync||[]).some(i=>i.action==="rating_remove"
        &&titleKey(i.title)===titleKey(mine.title)&&_regAt(i)>_addedAt(sm));
      if(!rr) mine.rating=sm.rating; }
    if(sm.fav) mine.fav=true;
    if(sm.note&&!mine.note) mine.note=sm.note;
    if(!mine.year&&sm.year) mine.year=sm.year;
    if(!mine.poster&&sm.poster) mine.poster=sm.poster;
    if(!(mine.genres||[]).length&&(sm.genres||[]).length) mine.genres=sm.genres;
    mine.originalTitle=mine.originalTitle||sm.originalTitle||null;
    if(imdbIdOf(sm)&&!imdbIdOf(mine)) mine.ext={...(mine.ext||{}),imdb:imdbIdOf(sm)};
    mine.releaseDate=mine.releaseDate||sm.releaseDate||null;
    const rank=a=>a==="completed"?3:a==="rewatching"?2:a==="watching"?1:0;
    if(rank(sm.aniStatus)>rank(mine.aniStatus)) mine.aniStatus=sm.aniStatus;
    /* v180: episode progress is timestamped — the NEWER mark/unmark
       wins. Length-wins resurrected unmarked episodes (marking
       "disappeared"/came back) whenever a stale copy saved. */
    if((Number(sm.progressAt)||0)>(Number(mine.progressAt)||0)
      ||(!(Number(sm.progressAt)||0)&&!(Number(mine.progressAt)||0)
        &&(sm.watchedEpisodes||[]).length>(mine.watchedEpisodes||[]).length)){
      mine.watchedEpisodes=sm.watchedEpisodes||[]; mine.progress=sm.progress||mine.progress;
      mine.progressAt=sm.progressAt||mine.progressAt;
      mine.seasons=sm.seasons||mine.seasons; mine.episodes=sm.episodes||mine.episodes; }
    mine.sources=[...new Set([...(mine.sources||[]),...(sm.sources||[])])];
    rememberKnown(mine.title,mine.year,mine.type,{originalTitle:mine.originalTitle,ext:mine.ext,
      inLibrary:true,watched:mine.status==="watched"||!!mine.rating||mine.aniStatus==="completed"||undefined});
  }
  /* diary + sync union: a stale copy must not erase either */
  const diaryKey=d=>String(d.id||titleKey(d.title)+"|"+String(d.date||d.at||"").slice(0,10)
    +"|"+(d.season||"")+"-"+(d.episode||""));
  const seenD=new Set((state.diary||[]).map(diaryKey));
  for(const d of store.get("diary",[])||[])
    if(d?.title&&!seenD.has(diaryKey(d))){ state.diary.push(d); seenD.add(diaryKey(d)); }
  const storedSync=store.get("sync",[])||[];
  const bySyncId=new Map((state.sync||[]).map(i=>[String(i.id),i]));
  for(const i of storedSync){
    if(!i||i.action==="episode_watched") continue;
    const mine=bySyncId.get(String(i.id));
    if(!mine){ state.sync.push(i); bySyncId.set(String(i.id),i); }
    else if(mine.status==="pending"&&i.status!=="pending") Object.assign(mine,i);
  }
  /* collapse superseded pending entries the union may have revived */
  const seenS=new Set();
  state.sync=[...(state.sync||[])].sort((a,b)=>_regAt(b)-_regAt(a)).filter(i=>{
    if(i.status!=="pending") return true;
    const k=(String(i.action||"").startsWith("account")?"acct|"+(i.target||"")
      :titleKey(i.title)+"|"+(i.year||"")+"|"+(i.target||""));
    if(seenS.has(k)) return false; seenS.add(k); return true; });
}
function mergeCriticalBeforeSave(){
  if(suppressMergeOnce){ suppressMergeOnce=false; return; }
  try{
    unionWatchedRegistry(store.get("watched-registry",[])||[]);
    const storedAccts=store.get("accounts",{})||{};
    for(const k of Object.keys(storedAccts)){
      const s=storedAccts[k], cur=state.accounts[k];
      if(s&&typeof s==="object"&&(s.username||s.profileUrl)&&!(cur&&(cur.username||cur.profileUrl||cur.unlinkedAt)))
        state.accounts[k]=s;
    }
    /* v178: avatar — a stale copy holding null must never erase a
       stored avatar, and an explicit removal (tombstone, either
       copy) must never be resurrected by a stale stored avatar. */
    { const storedAv=normalizeAvatar(store.get("profile-avatar",null));
      const storedRemoved=Number(store.get("profile-avatar-removed-at",null))>0?Number(store.get("profile-avatar-removed-at",null)):null;
      const myAv=normalizeAvatar(state.profileAvatar);
      const removedAt=Math.max(state.profileAvatarRemovedAt||0,storedRemoved||0)||null;
      if(myAv&&(myAv.at||0)>=(removedAt||0)){ state.profileAvatar=myAv; state.profileAvatarRemovedAt=null; }
      else if(storedAv&&(storedAv.at||0)>=(removedAt||0)&&(storedAv.at||removedAt)){ state.profileAvatar=storedAv; state.profileAvatarRemovedAt=null; }
      else if(!removedAt&&storedAv){ state.profileAvatar=storedAv; }
      else { state.profileAvatar=null; state.profileAvatarRemovedAt=removedAt; } }
    const removedAll=[...(state.removedTitles||[]),...(store.get("removed-titles",[])||[])];
    const unwatchedAll=(state.unwatchedTitles||[]).filter(u=>u?.src);
    for(const k of store.get("known-titles",[])||[]){
      if(!k||!k.title) continue;
      /* v158: stored flags must never flip an explicit removal /
         unwatch in this copy back on (that kept removed titles
         excluded and unmarked titles watched). */
      const inLib=k.inLibrary&&!_tombFor(removedAll,k)?true:undefined;
      const watched=k.watched&&!_tombFor(unwatchedAll,k)?true:undefined;
      rememberKnown(k.title,k.year,k.type,{originalTitle:k.originalTitle,
        imdbId:k.imdbId,inLibrary:inLib,watched:watched});
    }
    const seenW=new Set((state.watchedSet||[]).map(x=>titleKey(x.title)+"|"+(x.year||"")));
    for(const x of store.get("watched-set",[])||[])
      if(x&&x.title&&!seenW.has(titleKey(x.title)+"|"+(x.year||""))
        &&!_tombFor(unwatchedAll,x)){ state.watchedSet.push(x); seenW.add(titleKey(x.title)+"|"+(x.year||"")); }
    const seenR=new Set((state.removedTitles||[]).map(x=>titleKey(x.title)+"|"+(x.year||"")));
    for(const x of store.get("removed-titles",[])||[])
      if(x&&x.title&&!seenR.has(titleKey(x.title)+"|"+(x.year||""))
        &&!(state.movies||[]).some(m=>_regSame(x,m)&&_addedAt(m)>_regAt(x))){
        state.removedTitles.push(x); seenR.add(titleKey(x.title)+"|"+(x.year||"")); }
    mergeMoviesFromStorage();
  }catch(e){ mmzDiag("merge-critical",e); }
}
function mergeStoredBeforeSave(force){
  if(mergingStored) return;
  /* v138: merging (harvest+union over the whole library) ran inside
     EVERY save — ratings batches alone froze the page repeatedly.
     Only a NEWER stored revision (another copy saved) needs union. */
  try{ const rev=store.get("rev",null);
    /* v141: compare against the revision last MERGED, not our own
       bumped counter — a stale copy that already saveKeys-bumped
       rev past the newer copy must still merge it, never skip. */
    if(!force&&(!rev||rev.tab===TAB_ID||(+rev.n||0)<=baseRevN)) return;
    baseRevN=+rev.n||baseRevN; }catch{}
  mergingStored=true;
  try{
    harvestKnown();
    const storedMovies=store.get("movies",null);
    if(Array.isArray(storedMovies)){
      const removed=store.get("removed-titles",[])||[];
      const allRemoved=[...(state.removedTitles||[]),...removed];
      const isRem=(t,y)=>allRemoved.some(x=>identityKeys(x.title).some(k=>identityKeys(t).includes(k))
        &&(!y||!x.year||Math.abs(x.year-Number(y))<=1));
      for(const sm of storedMovies){
        if(!sm?.title) continue;
        const mine=(state.movies||[]).find(m=>
          (imdbIdOf(m)&&imdbIdOf(m)===imdbIdOf(sm))
          ||(identityKeys(m.title,m.originalTitle).some(k=>identityKeys(sm.title,sm.originalTitle).includes(k))
            &&(!m.year||!sm.year||Math.abs(m.year-sm.year)<=1)));
        if(!mine){ if(!isRem(sm.title,sm.year)) state.movies.push(sm); continue; }
        /* v160: explicit unwatch in either copy beats a stale
           watched/rated row here — this merge used to flip it back. */
        const _un=(state.unwatchedTitles||[]).filter(u=>u?.src);
        const _tombed=_un.some(u=>_regSame(u,sm));
        if(!_tombed&&sm.status==="watched"&&mine.status!=="watched"){ mine.status="watched"; mine.watchedAt=sm.watchedAt||mine.watchedAt; }
        if(!_tombed&&sm.rating&&!mine.rating) mine.rating=sm.rating;
        if(sm.fav) mine.fav=true;
        if(sm.note&&!mine.note) mine.note=sm.note;
        mine.originalTitle=mine.originalTitle||sm.originalTitle||null;
        if(imdbIdOf(sm)&&!imdbIdOf(mine)) mine.ext={...(mine.ext||{}),imdb:imdbIdOf(sm)};
      }
      state.removedTitles=allRemoved.filter((x,i,a)=>a.findIndex(y=>titleKey(y.title)===titleKey(x.title)&&(y.year||null)===(x.year||null))===i);
    }
    const unionBy=(cur,stored,keyFn)=>{
      const seen=new Set((cur||[]).map(keyFn));
      for(const x of stored||[]) if(x&&!seen.has(keyFn(x))){ cur.push(x); seen.add(keyFn(x)); }
      return cur; };
    const _unAll=(state.unwatchedTitles||[]).filter(u=>u?.src);
    state.watchedSet=unionBy(state.watchedSet||[],
      (store.get("watched-set",[])||[]).filter(x=>!_unAll.some(u=>_regSame(u,x))),
      x=>titleKey(x.title)+"|"+(x.year||""));
    state.diary=unionBy(state.diary||[],store.get("diary",[]),
      d=>String(d.id||titleKey(d.title)+"|"+String(d.date||d.at||"").slice(0,10)));
    for(const k of store.get("known-titles",[])||[])
      rememberKnown(k.title,k.year,k.type,{originalTitle:k.originalTitle,
        imdbId:k.imdbId,
        inLibrary:k.inLibrary&&!_tombFor(state.removedTitles||[],k)?true:undefined,
        watched:k.watched&&!_unAll.some(u=>_regSame(u,k))?true:undefined});
    unionWatchedRegistry(store.get("watched-registry",[])||[]);
    const storedAccts=store.get("accounts",{})||{};
    for(const k of Object.keys(storedAccts)) if(!state.accounts[k]&&storedAccts[k]&&typeof storedAccts[k]==="object") state.accounts[k]=storedAccts[k];
    harvestKnown();
    /* saved recommendations can never outlive exclusion */
    state.recs=(state.recs||[]).filter(r=>!isExcludedTitle(r.title,r.year,r.type,r));
  }catch{}finally{ mergingStored=false; }
}
function getTitleIndex(){
  const n=[dataVersion,state.movies.length,state.watchedSet.length,(state.diary||[]).length,(state.knownTitles||[]).length,(state.watchedRegistry||[]).length,(state.unwatchedTitles||[]).length,(state.sync||[]).length,(state.notForMe||[]).length].join("|");
  if(titleIndex&&titleIndex.n===n) return titleIndex;
  const watchedYears=new Map(), libraryYears=new Map(), libraryIds=new Set(), watchedIds=new Set();
  const addTo=(map,title,year,originalTitle)=>{ for(const t of identityKeys(title,originalTitle)){
    if(!map.has(t)) map.set(t,new Set());
    map.get(t).add(year?Number(year):null); } };
  const addWatched=(title,year,originalTitle)=>addTo(watchedYears,title,year,originalTitle);
  /* v158: an explicit «لم أشاهده» tombstone newer than the evidence
     cancels EVERY evidence source (watched-set/diary/library/known/
     sync/registry), not only the registry — otherwise unmarking
     never actually unmarked. */
  const unwatched=(state.unwatchedTitles||[]).filter(u=>u?.src);
  const tombWins=(title,year,at)=>unwatched.some(u=>_regSame(u,{title,year:year||null})
    &&_regAt(u)>=(Date.parse(at||"")||0));
  state.watchedSet.forEach(x=>{ if(!tombWins(x.title,x.year,x.at)) addWatched(x.title,x.year,x.originalTitle); });
  (state.diary||[]).forEach(d=>{ if(!tombWins(d.title,d.year,d.date||d.at)) addWatched(d.title,d.year,d.originalTitle); });
  state.movies.forEach(m=>{ addTo(libraryYears,m.title,m.year,m.originalTitle);
    if(imdbIdOf(m)) libraryIds.add(imdbIdOf(m));
    if((m.status==="watched"||m.rating||m.aniStatus==="completed")
      &&!tombWins(m.title,m.year,m.watchedAt)){ addWatched(m.title,m.year,m.originalTitle);
      if(imdbIdOf(m)) watchedIds.add(imdbIdOf(m)); } });
  (state.knownTitles||[]).forEach(k=>{
    if(k.inLibrary){ addTo(libraryYears,k.title,k.year,k.originalTitle);
      if(k.imdbId) libraryIds.add(k.imdbId); }
    if(k.watched&&!tombWins(k.title,k.year,k.at)){ addWatched(k.title,k.year,k.originalTitle);
      if(k.imdbId) watchedIds.add(k.imdbId); } });
  (state.watchedRegistry||[]).forEach(e=>{
    if(tombWins(e.title,e.year,e.at)) return;
    addWatched(e.title,e.year,e.originalTitle);
    if(e.imdbId) watchedIds.add(e.imdbId); });
  (state.sync||[]).forEach(i=>{ if(i.title&&/watched|rating/.test(i.action||"")
    &&!tombWins(i.title,i.year,i.at)) addWatched(i.title,i.year); });
  const notForMeKeys=new Set((state.notForMe||[]).map(t=>titleKey(t)));
  titleIndex={n,watchedYears,libraryYears,libraryIds,watchedIds,notForMeKeys};
  return titleIndex;
}
function isWatchedTitle(title,year,src){
  const idx=getTitleIndex();
  const id=imdbIdOf(src);
  if(id&&idx.watchedIds.has(id)) return true;
  for(const k of identityKeys(title,src?.originalTitle)){
    const ys=idx.watchedYears.get(k); if(!ys) continue;
    if(!year||ys.has(null)) return true;
    for(const y of ys) if(y&&Math.abs(y-Number(year))<=1) return true;
  }
  return false;
}
/* v158: library identity is year-aware like watched — adding
   Dune (2021) must not exclude Dune (1984) from recommendations. */
const inLibraryTitle=(title,src,year)=>{ const idx=getTitleIndex();
  const id=imdbIdOf(src);
  if(id&&idx.libraryIds.has(id)) return true;
  for(const k of identityKeys(title,src?.originalTitle)){
    const ys=idx.libraryYears.get(k); if(!ys) continue;
    if(!year||ys.has(null)) return true;
    for(const y of ys) if(y&&Math.abs(y-Number(year))<=1) return true;
  }
  return false; };
/* ONE exclusion gate for every recommendation surface. */
const isExcludedTitle=(title,year,type,src)=>
  isWatchedTitle(title,year,src)||inLibraryTitle(title,src,year)
  ||getTitleIndex().notForMeKeys.has(titleKey(title));
/* v150 (Ahmad 12:58-12:59, standing absolute rule): watched/rated
   NEVER appears in recommendations on ANY list/section. Render
   gates existed, but a side view (Animation/Arab-Asian/genre) is a
   preserved DOM node and backgroundRender() defers while any modal
   is open — so evidence arriving after the section painted (linked
   import, another copy, harvest) left Klaus/Song of the Sea on
   screen. Final DOM sweep: every recommendation card carries
   data-rec-context; anything excluded is removed in place, modal
   open or not, without rebuilding the page or losing scroll.
   Own want row + Top4 are his deliberate lists, exempt. Release
   cards keep in-library (reminder) but never watched/rated. */
function cleanupEmptyRows(root){
  /* v163 (Ahmad 14:30): marking the sole «اكتشاف جديد لك» card
     watched left its heading orphaned directly above «مزاج
     الليلة» — two headings stacked, ugly collapse. A row whose
     last card leaves takes its heading (and «عرض الكل») with it,
     everywhere, the same instant. */
  try{
    (root||document).querySelectorAll("ul.hrow").forEach(ul=>{
      if(ul.querySelector("[data-card-title]")) return;
      const head=ul.previousElementSibling;
      if(head&&head.classList&&head.classList.contains("row-head")) head.remove();
      ul.remove();
    });
  }catch{}
}
function purgeExcludedCards(root){
  try{
    let removed=0;
    (root||document).querySelectorAll("[data-rec-context]").forEach(c=>{
      const ctx=c.dataset.recContext;
      if(ctx==="own"||ctx==="top4") return;
      const t=c.dataset.cardTitle, y=c.dataset.cardYear?Number(c.dataset.cardYear):null;
      const bad=(ctx==="awards"||ctx==="boxoffice"||ctx==="onday")?false:ctx==="trending"?(isWatchedTitle(t,y)||state.movies.some(m=>m.rating&&normTitle(m.title)===normTitle(t))):ctx==="release"?isWatchedTitle(t,y):isExcludedTitle(t,y,c.dataset.cardType);
      if(bad){ c.remove(); removed++; }
    });
    cleanupEmptyRows(root);
    /* Evidence arriving late (linked import/harvest) must REFILL
       the row from the pool, not just delete — schedule the
       scroll-preserving background rebuild. */
    if(removed){ const rows=[...document.querySelectorAll("#discover ul.hrow")];
      if(!rows.length||rows.some(r=>r.querySelectorAll("[data-card-title]").length<6))
        pendingBackgroundRender=true; }
  }catch{}
}
function rememberWatched(title,year,type){
  /* v141: explicit watched clears any unwatch tombstone + enters
     the permanent registry (persisted by the caller's save). */
  state.unwatchedTitles=(state.unwatchedTitles||[]).filter(u=>!_regSame(u,{title,year}));
  try{ store.set("unwatched-titles",state.unwatchedTitles); }catch{} /* v160: clearing must survive merge union */
  registryAdd(title,year,type,{at:new Date().toISOString()});
  const k=watchedKey(title,year);
  if(state.watchedSet.some(x=>x.key===k)) return false;
  state.watchedSet.unshift({key:k,title,year:year||null,type:type||"movie",at:new Date().toISOString()});
  rememberKnown(title,year,type,{watched:true});
  return true;
}
function forgetWatched(title,year,opts={}){
  /* v141: explicit unwatch = dated tombstone; registry entry goes,
     and old diary/import evidence cannot resurrect it. */
  const tomb={title,year:year||null,at:new Date().toISOString(),src:opts.src||"explicit-unwatch"}; dataVersion++; titleIndex=null;
  state.unwatchedTitles=[tomb,...(state.unwatchedTitles||[]).filter(u=>!_regSame(u,tomb))];
  state.watchedRegistry=(state.watchedRegistry||[]).filter(e=>!_regSame(e,tomb));
  const kk=knownEntryFor(title,year); if(kk&&kk.watched){ kk.watched=false; dataVersion++; titleIndex=null; }
  const before=state.watchedSet.length;
  state.watchedSet=state.watchedSet.filter(x=>!(titleKey(x.title)===titleKey(title)&&(!year||!x.year||Math.abs(x.year-year)<=1)));
  return state.watchedSet.length!==before;
}
/* v100: one fuzzy identity for actions — a year off by one or a
   spelling variant must update the SAME library entry, never create
   a duplicate while the original stays «want». */
/* v105 (Ahmad 23:11): a title he explicitly removed must stay
   removed — watchlist/ratings/check-in import from a linked account
   (where the manual sync may not have been applied yet) must never
   resurrect it, and a locally-added title must never leave on its
   own. Only his explicit add clears the tombstone. */
const isRemovedTitle=(title,year)=>(state.removedTitles||[]).some(x=>titleKey(x.title)===titleKey(title)
  &&(!year||!x.year||Math.abs(x.year-Number(year))<=1));
function rememberRemoved(title,year){ if(!isRemovedTitle(title,year))
  state.removedTitles.unshift({title,year:year||null,at:new Date().toISOString()}); }
function forgetRemoved(title,year){ state.removedTitles=(state.removedTitles||[])
  .filter(x=>!(titleKey(x.title)===titleKey(title)&&(!year||!x.year||Math.abs(x.year-Number(year))<=1)));
  /* v160: persist the clearing NOW — mergeCritical unions stored
     tombstones back in, so a state-only clear resurrected the
     tombstone on the very save that re-added the title. */
  try{ store.set("removed-titles",state.removedTitles); }catch{} }
const sameTitle=(a,b)=>titleKey(a)===titleKey(b);
const findMovie=(title,year,src=null)=>(typeof libByTitle==="function"?libByTitle(title,year):null)
  ||state.movies.find(m=>(imdbIdOf(src)&&imdbIdOf(m)===imdbIdOf(src))
    ||(identityKeys(m.title,m.originalTitle).some(k=>identityKeys(title,src?.originalTitle).includes(k))
      &&(!year||!m.year||Math.abs(m.year-Number(year))<=1)));
/* v158 (Ahmad 13:32): أضفه/شاهدته/ليس لي/أين أشاهده still carried
   emoji while stats/nav went drawn — one drawn set for every card
   action, same 19px glyph in the same slot. */
const ACT_ICONS={
 plus:'<path d="M12 5v14M5 12h14"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/>',
 ban:'<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
 tv:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="m8 3.5 4 3.5 4-3.5"/>',
 check:'<path d="m4.5 12.5 5 5 10-11"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
 calendar:'<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
 undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h9a7 7 0 0 1 0 14h-3"/>',
 refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3.5v4h-4"/>',
 ticket:'<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v1a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1a2.5 2.5 0 0 0 0-5Z"/><path d="M13 6v2M13 11v2M13 16v2"/>'
};
const actIcon=k=>`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ACT_ICONS[k]||""}</svg>`;
const EMOJI_TO_ACT={"➕":"plus","+":"plus","👁":"eye","🚫":"ban","📺":"tv","✓":"check","🔔":"bell","🗓":"calendar","📅":"calendar","🗑":"trash","↩":"undo","🔄":"refresh","🎟️":"ticket","🎟":"ticket"};
/* v159: actBtn takes an icon NAME ("plus") or an emoji — name was
   printed as raw text «plus» on حلقة تالية. Resolve both, always. */
const actBtn=(attrs,icon,label,cls="",aria="")=>`<button type="button" class="btn card-act ${cls}" ${attrs}${aria?` aria-label="${aria}"`:""}><span class="card-act-ic" aria-hidden="true">${ACT_ICONS[icon]?actIcon(icon):EMOJI_TO_ACT[icon]?actIcon(EMOJI_TO_ACT[icon]):icon}</span><span class="card-act-lb">${label}</span></button>`;
/* v172 (Ahmad 19:15): the eye itself is the toggle, everywhere.
   Watched -> yellow pressed eye «شاهدته»; pressing it again
   unwatches (leaves «شاهدته», back to normal eye). No rewatch
   button/list, no disabled «✓ شاهدته», no separate «لم أشاهده». */
const watchedBtn=(title,year,type,src)=>{
  if(isWatchedTitle(title,year,src))
    return actBtn(`data-unmark-watched="${esc(title)}" data-watched-year="${year||""}" aria-pressed="true" title="شاهدته — اضغط للإلغاء"`,"eye","شاهدته","btn-watched-full btn-watched-on",`شاهدته — اضغط للإلغاء وإخراجه من خانة شاهدته: ${esc(title)}`);
  if(typeof releaseState==="function"&&!releaseState(title,year,src).released){
    const rs=releaseState(title,year,src);
    const rem=(state.reminders||[]).find(r=>normTitle(r.title)===normTitle(title)&&(!year||!r.year||Math.abs(r.year-Number(year))<=1));
    return actBtn(`data-rel-remind="1" data-rel-title="${esc(title)}" data-rel-year="${rs.year||year||""}" data-rel-type="${type||"movie"}" data-rel-iso="${rs.iso||""}" data-rel-stage="${rs.stage||""}" data-rel-label="${rs.iso?esc(dateLabelAr(rs.iso)):"موعد غير معلن بعد"}" aria-pressed="${!!rem}"`,"🔔",rem?"مفعّل ✓":"ذكّرني","",rem?"التذكير مفعّل — اضغط لإلغائه":"ذكّرني عند الصدور");
  }
  return actBtn(`data-mark-watched="${esc(title)}" data-watched-year="${year||""}" data-watched-type="${type||"movie"}" aria-pressed="false"`,"eye","شاهدته","btn-watched-full",`شاهدته: ${esc(title)}`);
};
const pendingDateBtn=()=>actBtn("disabled","calendar","غير معلن","","موعد الصدور غير معلن بعد");

/* v21 one-time library migration. Investigation: the current seed code
   never contained Dark, and discovery/recommendation rendering never
   writes to state.movies — only explicit add/watched/import/backup paths
   do. One stored list nevertheless held four approved titles plus an
   untouched Dark (2017) that its owner never added. Remove that entry only
   when the whole auto-entry signature matches exactly: the approved four
   are present, Dark is the sole extra title, and it carries no user
   rating, note, favourite, collection/tag, progress, watched date,
   diary/top4/watched-set trace, or opened/applied sync action. Pending
   sync rows generated for that same untouched entry are dropped with it.
   The persisted marker makes this strictly one-time, so a Dark title the
   user deliberately adds later is never removed. Existing libraries and
   restored backups are otherwise preserved untouched. */
function migrateLibraryV21(){
  if(state.libraryMigrationV21) return false;
  state.libraryMigrationV21=true;
  const approved=[["Looking for Mr. Goodbar",1977],["Kotch",1971],["Love Story",1970],["Last Embrace",1979]];
  const hasApproved=approved.every(([title,year])=>
    state.movies.some(m=>normTitle(m.title)===normTitle(title)&&m.year===year));
  const darks=state.movies.filter(m=>normTitle(m.title)==="dark"&&m.year===2017&&m.type==="series");
  let removed=false;
  if(hasApproved&&state.movies.length===5&&darks.length===1){
    const m=darks[0];
    const darkSync=state.sync.filter(i=>normTitle(i.title)==="dark"&&(!i.year||i.year===2017));
    const untouched=m.status==="want"&&!m.rating&&!m.fav&&!String(m.note||"").trim()
      &&!m.collection&&!m.tag&&!m.watchedAt&&!m.progress&&!m.aniStatus
      &&!m.seasons&&!m.episodes&&!(m.genres&&m.genres.length)
      &&!state.top4.some(t=>normTitle(t)==="dark")
      &&!state.diary.some(d=>normTitle(d.title)==="dark"&&(!d.year||d.year===2017))
      &&!state.watchedSet.some(x=>normTitle(x.title)==="dark"&&(!x.year||x.year===2017))
      &&darkSync.every(i=>i.status==="pending");
    if(untouched){
      state.movies=state.movies.filter(x=>x.id!==m.id);
      rememberRemoved(m.title,m.year); /* v158: union-merge must not resurrect it */
      state.sync=state.sync.filter(i=>!(normTitle(i.title)==="dark"&&(!i.year||i.year===2017)&&i.status==="pending"));
      removed=true;
    }
  }
  save();
  return removed;
}
mmzGuard("migrateV21",()=>migrateLibraryV21());
/* v39: merge spelling-variant duplicates already on device
   («الكتكات» + «الكيت كات» -> one «الكيت كات», richer record kept),
   canonicalise diary/top4/watched names, and purge any stale
   wrong poster cached for «الأرض» (embedded correct art wins). */
mmzGuard("migrateV39",function migrateV39(){
  let changed=false;
  const byKey=new Map();
  for(const m of state.movies){
    const canon=canonTitle(m.title);
    if(canon!==m.title){ m.title=canon; changed=true; }
    const k=normTitle(canon)+"|"+(m.year||"");
    const prev=byKey.get(k);
    if(!prev){ byKey.set(k,m); continue; }
    const score=x=>(x.rating?4:0)+(x.fav?2:0)+(x.note?1:0)+(x.genres?.length?1:0)+(x.poster?1:0);
    const keep=score(m)>score(prev)?m:prev, drop=keep===m?prev:m;
    keep.rating=keep.rating||drop.rating; keep.fav=keep.fav||drop.fav;
    keep.note=keep.note||drop.note; keep.genres=(keep.genres?.length?keep.genres:drop.genres)||[]; // chips fall back to embedded GENRE_OF
    keep.poster=keep.poster||drop.poster; // embedded POSTERS win at render
    if(drop.status==="watched"&&keep.status!=="watched"){ keep.status="watched"; keep.watchedAt=drop.watchedAt; }
    byKey.set(k,keep); changed=true;
  }
  const merged=[...byKey.values()];
  if(merged.length!==state.movies.length){ state.movies=merged; changed=true; }
  state.top4=[...new Set((state.top4||[]).map(canonTitle))];
  (state.diary||[]).forEach(d=>{ const c=canonTitle(d.title); if(c!==d.title){ d.title=c; changed=true; } });
  (state.watchedSet||[]).forEach(x=>{ const c=canonTitle(x.title); if(c!==x.title){ x.title=c; x.key=watchedKey(c,x.year); changed=true; } });
  const ardPoster="https://image.tmdb.org/t/p/w500/mup6eEbnJTCJLtU9hNjcKXJpKpD.jpg";
  state.movies.forEach(m=>{ if(m.title==="الأرض"&&m.poster!==ardPoster){ m.poster=ardPoster; changed=true; } });
  try{ const pc=store.get("posters",{}); if(pc["الأرض"]!==ardPoster){ pc["الأرض"]=ardPoster; store.set("posters",pc); } }catch{}
  if(changed) save();
});

/* v111 (Ahmad 23:55): the old Wikipedia search stored a PERSON page
   as a title — «Sam Esmail» with the Panic Carefully poster, no year,
   no genres — and because it had no year it counted as released and
   appeared in «من قائمة مشاهدتك — أتشاهده الليلة؟». Repair any such
   identifiable person-name entry into the real title, preserving
   status/rating/favourite/note/reminder, merging if the real title
   already exists. Only exact signatures match (name + Panic poster /
   IMDb id / no year), so a genuine entry is never renamed. */
const PERSON_TITLE_REPAIRS={
  "sam esmail":{title:"Panic Carefully",year:2027,type:"movie",
    releaseDate:"2027-04-09",stage:"post",genres:["crime","thriller"],
    posterFrag:"MV5BYTMzNmZiYmMtZTY4Zi00NjFiLWJkYzEtODZjY2Q2NGVlZTkxXkEyXkFqcGc",
    imdbId:"tt34900169",dateLabel:"9 أبريل 2027"},
};
function repairPersonTitleEntries(){
  let changed=false;
  for(const [person,fix] of Object.entries(PERSON_TITLE_REPAIRS)){
    const bad=state.movies.filter(m=>normTitle(m.title)===person
      &&(!m.year||m.year===fix.year)
      &&(!m.year||String(m.poster||"").includes(fix.posterFrag)||m.ext?.imdb===fix.imdbId));
    for(const m of bad){
      const existing=state.movies.find(x=>x!==m&&normTitle(x.title)===normTitle(fix.title)
        &&(!x.year||Math.abs(x.year-fix.year)<=1));
      const target=existing||m;
      target.title=fix.title; target.year=fix.year; target.type=fix.type;
      target.releaseDate=fix.releaseDate; target.stage=fix.stage;
      if(!target.genres?.length) target.genres=[...fix.genres];
      target.ext={...(target.ext||{}),imdb:fix.imdbId};
      if(existing){
        target.rating=target.rating||m.rating; target.fav=target.fav||m.fav;
        target.note=target.note||m.note; target.poster=target.poster||m.poster;
        if(m.status==="watched"&&target.status!=="watched"){target.status="watched";target.watchedAt=m.watchedAt;}
        state.movies=state.movies.filter(x=>x!==m);
      }
      changed=true;
    }
    /* reminders / diary / top4 / sync / custom lists carrying the
       person name for this same title follow the repair. */
    (state.reminders||[]).forEach(r=>{ if(normTitle(r.title)===person){
      r.title=fix.title; r.year=fix.year; r.type=fix.type;
      r.iso=r.iso||fix.releaseDate; r.dateLabel=r.dateLabel||fix.dateLabel; changed=true; }});
    if(bad.length&&(state.reminders||[]).length===0||bad.length&&!(state.reminders||[]).some(r=>normTitle(r.title)===normTitle(fix.title))){
      state.reminders.unshift({title:fix.title,year:fix.year,type:fix.type,iso:fix.releaseDate,
        dateLabel:fix.dateLabel,createdAt:new Date().toISOString(),notifiedAt:null}); changed=true;
    }
    (state.diary||[]).forEach(d=>{ if(normTitle(d.title)===person){d.title=fix.title;d.year=fix.year;changed=true;} });
    /* v113: queued sync entries rename too — Ahmad still saw
       «Sam Esmail» in the queue. Any status, exact IMDb id set so
       «طبّق» lands on Panic Carefully itself; duplicate pending
       entries for the same target+action collapse to the newest. */
    (state.sync||[]).forEach(s=>{ if(normTitle(s.title)===person){
      s.title=fix.title;s.year=fix.year;s.type=fix.type;
      s.ext={...(s.ext||{}),imdb:fix.imdbId};changed=true; } });
    const seenSync=new Set();
    state.sync=(state.sync||[]).filter(s=>{
      if(s.status!=="pending"||normTitle(s.title)!==normTitle(fix.title)) return true;
      const k=(s.target||"")+"|"+s.action;
      if(seenSync.has(k)){ changed=true; return false; }
      seenSync.add(k); return true; });
    (state.customLists||[]).forEach(l=>(l.items||[]).forEach(it=>{
      if(normTitle(it.title)===person){it.title=fix.title;it.year=fix.year;it.type=fix.type;changed=true;} }));
    state.top4=(state.top4||[]).map(t=>normTitle(t)===person?fix.title:t);
  }
  if(changed) save();
  return changed;
}
mmzGuard("repairPerson",()=>repairPersonTitleEntries());

/* v116 (Ahmad 00:48): «الفيلم عنوانه بالانجليزي لو متوفر» also for
   IMPORTED library titles — Kongen av Bastøy / Suzumiya Haruhi no
   yûutsu / N.H.K ni yôkoso! / جرينلاند sat in his library in the
   original language. Verified English display titles migrate in,
   original kept secondary + searchable, nothing else touched.
   General mechanism: any title that looks non-English (Latin
   diacritics / romanized particles) is looked up in the background
   via the proxy /search (IMDb akas English title, live-verified
   2026-12-23 for the three above) and migrated only on an exact
   original-title + year±1 + type match. Arabic film titles are
   never renamed (Arabic section stays Arabic). */
const ENGLISH_TITLE_FIXES={
  "kongen av bastøy":{title:"King of Devil's Island",year:2010},
  "suzumiya haruhi no yûutsu":{title:"The Melancholy of Haruhi Suzumiya",year:2006},
  "suzumiya haruhi no shôshitsu":{title:"The Disappearance of Haruhi Suzumiya",year:2010},
  "n.h.k ni yôkoso!":{title:"Welcome to the N.H.K.",year:2006},
  "جرينلاند":{title:"Greenland",year:2020},
};
function renameTitleEverywhere(oldTitle,newTitle,origTitle){
  const ok=titleKey(oldTitle);
  const move=(arr,fn)=> (arr||[]).forEach(x=>{ if(x&&titleKey(x.title)===ok) fn(x); });
  move(state.diary,d=>d.title=newTitle);
  move(state.watchedSet,x=>{x.title=newTitle;});
  move(state.reminders,r=>r.title=newTitle);
  move(state.sync,s=>s.title=newTitle);
  (state.customLists||[]).forEach(l=>move(l.items,it=>it.title=newTitle));
  state.top4=(state.top4||[]).map(t=>titleKey(t)===ok?newTitle:t);
  /* ratings/poster caches follow the title */
  try{ for(const y of ["",null]){ const a=ratingsKey(oldTitle,y),b=ratingsKey(newTitle,y);
    if(ratingsCache[a]&&!ratingsCache[b]) ratingsCache[b]=ratingsCache[a]; } }catch{}
  try{ if(posterCache[oldTitle]&&!posterCache[newTitle]) posterCache[newTitle]=posterCache[oldTitle]; }catch{}
}
function migrateEnglishTitles(){
  let changed=false;
  for(const m of state.movies){
    const fix=ENGLISH_TITLE_FIXES[normTitle(m.title)];
    if(!fix||m.title===fix.title) continue;
    if(m.year&&Math.abs(m.year-fix.year)>1) continue;
    const orig=m.title;
    const existing=state.movies.find(x=>x!==m&&titleKey(x.title)===titleKey(fix.title)
      &&(!x.year||!m.year||Math.abs(x.year-m.year)<=1));
    if(existing){ /* merge into the English copy, lose nothing */
      existing.originalTitle=existing.originalTitle||orig;
      existing.rating=existing.rating||m.rating; existing.fav=existing.fav||m.fav;
      existing.note=existing.note||m.note; existing.poster=existing.poster||m.poster;
      if(m.status==="watched"&&existing.status!=="watched"){
        existing.status="watched"; existing.watchedAt=m.watchedAt; }
      state.movies=state.movies.filter(x=>x!==m);
    }else{
      m.originalTitle=m.originalTitle||orig; m.title=fix.title;
      if(!m.year) m.year=fix.year;
    }
    renameTitleEverywhere(orig,fix.title,orig);
    changed=true;
  }
  if(changed){ watchedCache=null; titleIndex=null; libIndex=null; save(); }
  return changed;
}
mmzGuard("migrateEnglish",()=>migrateEnglishTitles());
const looksNonEnglish=t=>/[À-ÖØ-öø-ÿĀ-ž]/.test(t)
  ||/\b(no|ni|wo|wa|ga|to|de|av|und|les|des|del|della|y|e)\b/i.test(t)&&!/^(the|a|an)\b/i.test(t);
let englishLookupDone=false;
async function lookupEnglishTitles(){
  if(englishLookupDone||!navigator.onLine) return; englishLookupDone=true;
  const cands=state.movies.filter(m=>!m.originalTitle&&looksNonEnglish(m.title)
    &&!ENGLISH_TITLE_FIXES[normTitle(m.title)]).slice(0,12);
  let changed=false;
  for(const m of cands){
    try{
      const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
      const j=await fetchProxyJson(base+"/search?q="+enc(m.title),12000);
      const hit=(j.items||[]).find(x=>x.title&&x.title!==m.title
        &&x.originalTitle&&titleKey(x.originalTitle)===titleKey(m.title)
        &&(!m.year||!x.year||Math.abs(x.year-m.year)<=1)
        &&(x.type===m.type||x.type==="anime"||m.type==="anime"));
      if(!hit) continue;
      const orig=m.title;
      const existing=state.movies.find(x=>x!==m&&titleKey(x.title)===titleKey(hit.title)
        &&(!x.year||!m.year||Math.abs(x.year-m.year)<=1));
      if(existing){ existing.originalTitle=existing.originalTitle||orig;
        existing.rating=existing.rating||m.rating; existing.fav=existing.fav||m.fav;
        existing.note=existing.note||m.note; existing.poster=existing.poster||m.poster;
        if(m.status==="watched"&&existing.status!=="watched"){
          existing.status="watched"; existing.watchedAt=m.watchedAt; }
        state.movies=state.movies.filter(x=>x!==m);
      }else{ m.originalTitle=orig; m.title=hit.title;
        if(hit.imdbId) m.ext={...(m.ext||{}),imdb:hit.imdbId};
        if(!m.poster&&hit.poster) m.poster=hit.poster; }
      renameTitleEverywhere(orig,hit.title,orig);
      changed=true;
    }catch{}
  }
  if(changed){ watchedCache=null; titleIndex=null; libIndex=null;
    commitSave(); backgroundRender(); }
}

/* Instant per-account sync: targets = the user's linked rating accounts
   they enabled. No service offers a public write API to a static site, so
   each target gets its own instant entry + one-tap apply; «تمت مزامنته» for a
   target is only claimed after the user applies/confirms it there. */
const svcByKey=k=>SERVICES.find(x=>x.key===k);
const linkedRating=()=>SERVICES.filter(x=>x.kind==="rating"&&state.accounts[x.key]);
/* Every linked rating service is a sync target: one queue entry per
   linked IMDb/Letterboxd/Rotten Tomatoes (or other rating account), always. */
const syncTargetKeys=()=>{const linked=linkedRating().map(x=>x.key);
  return Array.isArray(state.syncTargets)?linked.filter(k=>state.syncTargets.includes(k)):linked;};
const isSyncTarget=k=>syncTargetKeys().includes(k);
const targetName=k=>k?(svcByKey(k)?.name||k):"حساب مرتبط";
const targetNames=keys=>keys.map(targetName).join(" و");
const isOnline=()=>typeof navigator==="undefined"||navigator.onLine!==false;
/* Official-API write adapters (architecture-ready). Direct write needs
   the user's one-time official authorization (OAuth) — never a password
   or token typed into the app, no embedded secrets, no fake success.
   Until authorized, these targets use the same instant open-at-title
   path as IMDb/Letterboxd/Rotten Tomatoes. */
const API_WRITE={
  tmdb:{authorized:false,note:"يحتاج إلى تفويض رسمي مرة واحدة"},
  trakt:{authorized:false,note:"يحتاج إلى تفويض رسمي مرة واحدة"},
  anilist:{authorized:false,note:"يحتاج إلى تفويض رسمي مرة واحدة"},
  mal:{authorized:false,note:"يحتاج إلى تفويض رسمي مرة واحدة"},
};
async function tryApiWrite(entry){
  const a=API_WRITE[entry.target];
  if(!a) return {ok:false,reason:"no-write-api"};
  if(!a.authorized) return {ok:false,reason:"needs-auth"};
  return {ok:false,reason:"not-implemented"}; // never fake a write
}
const pendingSync=()=>state.sync.filter(i=>i.status==="pending");
const readySync=()=>isOnline()?pendingSync().filter(i=>i.target&&!i.action.startsWith("account")):[];
function markOpened(i){
  i.status="opened"; i.phase="opened"; i.openedAt=new Date().toISOString();
  state.openedSync={id:i.id,at:Date.now()}; save();
}
/* MANUAL apply only (drawer «طبّق الآن» press): open the direct title
   page on the target service. Never called from watched/remove/rate/
   add, reconnect, or any automatic path. */
function openEntry(i){
  const svc=i.target?svcByKey(i.target):null;
  if(!svc) return false;
  const url=i.action.startsWith("account")?svc.home
    :directUrl(i.target,i.title,i.year,entryExt(i),i.type);
  const win=window.open(url,"_blank","noopener");
  if(win){ markOpened(i); return true; }
  i.phase="ready"; save(); return false;
}
/* v70: queue bookkeeping only — offline = «بانتظار الاتصال», online =
   «جاهز». This NEVER opens anything and shows no banner/popup; the
   queue waits silently in the drawer for a manual apply press there. */
function processSync(reason){
  let changed=false;
  for(const i of pendingSync()){
    const phase=isOnline()?"ready":"waiting-net";
    if(i.phase!==phase){ i.phase=phase; changed=true; }
  }
  if(changed) save();
  return {online:isOnline(),changed,ready:readySync()};
}
/* v70 (Ahmad): after watched/remove/rate/add the change is already
   done locally — confirm that and stop. No external page opens, no
   «طبّق الآن» banner; the queued entry waits silently in the drawer
   (المزامنة) until he applies it manually there. */
function afterQueue(queued,baseMsg){
  notify(baseMsg);
}
/* v41: one pending entry per title+target — the latest action wins, so
   «أضفه لقائمة المشاهدة» then «شاهدته» never sit contradictory in the
   queue. Account link/unlink collapse per service the same way. */
const syncKeyOf=i=>i.action.startsWith("account")
  ?`acct|${i.target||""}`
  :`${String(i.title||"").trim().toLowerCase()}|${i.year||""}|${i.target||""}`;
function collapseSyncQueue(){
  const seen=new Set(); let changed=false; const out=[];
  for(const i of state.sync){ // newest first: first pending per key wins
    if(i.status==="pending"){
      const k=syncKeyOf(i);
      if(seen.has(k)){ changed=true; continue; }
      seen.add(k);
    }
    out.push(i);
  }
  if(changed){ state.sync=out; save(); }
  return changed;
}
function queueSync(movie, action, rating=null, onlyTarget=null, extra=null, opts=null){
  if(action==="episode_watched") return null; /* v149: local only, never queued */
  /* v170: no watched/rate sync task for an unreleased title. */
  if((action==="watched"||action==="rate")&&typeof releaseState==="function"
    &&!releaseState(movie.title,movie.year,movie).released
    &&!isWatchedTitle(movie.title,movie.year,movie)) return null;
  const personFix=PERSON_TITLE_REPAIRS[normTitle(movie.title)];
  if(personFix){ movie.title=personFix.title; movie.year=personFix.year;
    movie.type=personFix.type; movie.releaseDate=personFix.releaseDate;
    movie.stage=personFix.stage; movie.ext={...(movie.ext||{}),imdb:personFix.imdbId}; }
  const isAccount=action.startsWith("account");
  const targets=isAccount?[onlyTarget]:(syncTargetKeys().length?syncTargetKeys():[null]);
  const groupId=Date.now()+Math.random();
  const created=[];
  for(const target of targets){
    const entry={id:Date.now()+Math.random(),groupId,movieId:movie.id,action,title:movie.title,year:movie.year,type:movie.type||null,ext:movie.ext||null,rating,status:"pending",phase:isOnline()?"ready":"waiting-net",at:new Date().toISOString(),target:target||null,serviceKey:target||null,...(extra||{})};
    /* supersede every older pending entry for this title+target */
    state.sync=state.sync.filter(x=>!(x.status==="pending"&&syncKeyOf(x)===syncKeyOf(entry)));
    created.push(entry);
  }
  if(!created.length) return null;
  state.sync.unshift(...created); if(!opts?.deferSave) save(); return created;
}
/* Old queue (pre-v9, no per-target entries) -> expand pending/failed
   rating/watchlist entries to current targets; applied history kept. */
function migrateSync(){
  let changed=false; const out=[];
  for(const i of state.sync){
    if("target" in i&&i.groupId){ out.push(i); continue; }
    changed=true;
    if(i.action.startsWith("account")||i.status==="applied"){
      out.push({...i,groupId:i.groupId||i.id,target:i.serviceKey||null}); continue;
    }
    const targets=syncTargetKeys().length?syncTargetKeys():[null];
    targets.forEach((t,idx)=>out.push({...i,id:idx===0?i.id:Date.now()+Math.random(),groupId:i.groupId||i.id,target:t,serviceKey:t}));
  }
  if(changed){ state.sync=out; save(); }
  return changed;
}
/* Placeholder entries (no linked account yet) adopt targets once linked. */
function expandPlaceholders(){
  if(!syncTargetKeys().length) return;
  let changed=false; const out=[];
  for(const i of state.sync){
    if(!i.target&&i.status==="pending"&&!i.action.startsWith("account")){
      changed=true;
      syncTargetKeys().forEach((t,idx)=>out.push({...i,id:idx===0?i.id:Date.now()+Math.random(),target:t,serviceKey:t}));
    }else out.push(i);
  }
  if(changed){ state.sync=out; save(); }
}
mmzGuard("migrateSync",()=>{migrateSync();collapseSyncQueue();});
const syncLabel=i=>i.action==="rate"?`تقييمك <span dir="ltr">${i.rating}/10</span>`:i.action==="rating_remove"?"إزالة تقييمك":i.action==="watchlist_add"?"إضافته إلى قائمة المشاهدة":i.action==="watchlist_remove"?"إزالته من قائمة المشاهدة":i.action==="library_remove"?"إزالته من قائمتك":i.action==="watched"?"تعليمه بأنني شاهدته":i.action==="account_link"?"ربط حساب":"فكّ ربط حساب";
const accountLinked=key=>{ const a=state.accounts[key]; return !!(a&&(a.username||a.profileUrl)); };
const isLinked=s=>accountLinked(s.key);
/* v145: link evidence survives even if the account object was wiped
   by the v133 sanitize bug (storage+backup both): import success,
   sync target, or imported titles prove it WAS linked — tile stays
   yellow with a filled chain; tapping re-opens the link form to
   re-paste the profile link once (never invented). */
/* v147: evidence check was broken — import success status is
   "done"/"partial", never "ok", so a wiped link showed unlinked.
   Queue targets, diary source and imported titles all prove it. */
const linkEvidence=key=>accountLinked(key)||(Array.isArray(state.syncTargets)&&state.syncTargets.includes(key))
  ||["done","partial","ok"].includes(state.watchlistImports?.[key]?.status)
  ||(state.sync||[]).some(i=>i.target===key||i.serviceKey===key)
  ||(state.diary||[]).some(d=>String(d.source||"").toLowerCase()===key)
  ||(state.movies||[]).some(m=>(m.sources||[]).includes(key)||String(m.source||"").toLowerCase()===key);
/* v42: the REAL brand icon/logo of every site (its own favicon via
   Google's favicon service, sz=64; all 24 domains verified 200 on
   2026-12-22), cached cache-first by the service worker. A letter
   tile sits behind the image and is revealed only if the icon fails
   to load (offline first visit / blocked) — never the default. */
const BRAND_DOMAIN={imdb:"imdb.com",letterboxd:"letterboxd.com",rottentomatoes:"rottentomatoes.com",
 tmdb:"themoviedb.org",trakt:"trakt.tv",anilist:"anilist.co",mal:"myanimelist.net",
 netflix:"netflix.com",max:"max.com",disneyplus:"disneyplus.com",primevideo:"primevideo.com",
 appletv:"tv.apple.com",hulu:"hulu.com",paramountplus:"paramountplus.com",peacock:"peacocktv.com",
 youtube:"youtube.com",crunchyroll:"crunchyroll.com",shahid:"shahid.mbc.net",watchit:"watchit.com",
 osnplus:"osnplus.com",tod:"tod.tv",starzplay:"starzplay.com",jawwytv:"jawwy.sa",viu:"viu.com"};
const brandIconUrl=key=>BRAND_DOMAIN[key]
  ?`https://www.google.com/s2/favicons?domain=${BRAND_DOMAIN[key]}&sz=64`:"";
/* v142 (Ahmad 12:21): IMDb/RT/Letterboxd logos were Google favicon
   <img>s — on his weak network they vanished leaving bare I/R/L
   letters, and ratings looked sourceless. The three rating logos
   are now inline SVG: zero network, always visible, same box. */
const PLATFORM_LOGO={
 imdb:`<svg viewBox="0 0 34 18" aria-hidden="true" focusable="false"><rect width="34" height="18" rx="4" fill="#f5c518"/><text x="17" y="13" text-anchor="middle" font-family="Arial,sans-serif" font-size="9.5" font-weight="900" fill="#111">IMDb</text></svg>`,
 /* v144 (Ahmad 12:28): the old green stem was a hairline sliver
    over a red stem silhouette, so at 16px it vanished and the
    tomato read all-red. Body first, then ONE thick green stem +
    calyx drawn over it — ~3px of green stem even at 16px. */
 rottentomatoes:`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><ellipse cx="12" cy="14.6" rx="9.6" ry="8.2" fill="#fa320a"/><path d="M2.8 6.2C5.6 4.7 8.3 5.1 10.1 6.7c.4-2.5 1.9-4.6 4.5-5.6l1.2 1.8c-1.6.9-2.4 2.1-2.6 3.8 2-1.6 5-1.9 8-.5-1.6 2.6-4.3 3.7-6.9 3.1L12 11.4 9.7 9.3C7.1 9.9 4.4 8.8 2.8 6.2z" fill="#27ae45" stroke="#0b6b2a" stroke-width=".65" stroke-linejoin="round"/></svg>`,
 letterboxd:`<svg viewBox="0 0 30 18" aria-hidden="true" focusable="false"><rect width="30" height="18" rx="4" fill="#14181c"/><circle cx="9" cy="9" r="4.6" fill="#ff8000"/><circle cx="15" cy="9" r="4.6" fill="#00e054" fill-opacity=".92"/><circle cx="21" cy="9" r="4.6" fill="#40bcf4" fill-opacity=".92"/></svg>`};
function brandIcon(key){
  if(PLATFORM_LOGO[key]) return `<span class="brand-ic brand-logo brand-${key}" aria-hidden="true">${PLATFORM_LOGO[key]}</span>`;
  const svc=SERVICES.find(x=>x.key===key);
  const letter=esc((svc?.name||key||"?").replace(/[^A-Za-z]/g,"")[0]||"?");
  const url=brandIconUrl(key);
  if(!url) return `<span class="brand-ic ic-gen" dir="ltr" aria-hidden="true">${letter}</span>`;
  return `<span class="brand-ic brand-img brand-${key}" aria-hidden="true"><i>${letter}</i><img src="${url}" alt="" width="64" height="64" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()"></span>`;
}
/* Icon + name once, name bidi-isolated so «Disney+»/«Apple TV+» keep
   the plus on the correct side inside RTL text. */
const svcRef=key=>`${brandIcon(key)}<bdi dir="ltr">${esc(SERVICES.find(x=>x.key===key)?.name||key)}</bdi>`;
const brandName=(key,name)=>`${brandIcon(key)}<bdi dir="ltr">${esc(name||SERVICES.find(x=>x.key===key)?.name||key)}</bdi>`;
/* Real linked username: stored username, else derived from profile URL
   (…/user/ur123, letterboxd.com/name, …/users/name) — never the
   generic service name. */
function accountDisplay(key){
  const a=state.accounts[key]; if(!a) return "";
  if(a.username&&a.username.trim()) return a.username.trim();
  try{
    const seg=new URL(a.profileUrl).pathname.split("/").map(s=>decodeURIComponent(s)).filter(Boolean);
    const generic=new Set(["user","users","u","profile","ratings","watchlist","list","lists","search","member","members"]);
    const hit=seg.find(s=>!generic.has(s.toLowerCase()));
    return hit||"";
  }catch{ return ""; }
}
/* Linked press -> straight to the user's own profile page. */
function profileUrl(key){
  const svc=SERVICES.find(x=>x.key===key), a=state.accounts[key];
  if(!a||(!a.username&&!a.profileUrl)) return null;
  if(a.profileUrl) return a.profileUrl;
  if(key==="imdb"&&a.username&&/^(ur\d+|p\.[\w.-]+)$/i.test(a.username.trim())) return `https://www.imdb.com/user/${enc(a.username.trim())}/ratings/`;
  if(a.username&&svc.profile) return svc.profile(a.username);
  if(key==="rottentomatoes"&&a.username) return `https://www.rottentomatoes.com/search?search=${enc(a.username)}`;
  return svc.home;
}
function openLinkForm(key){
  if(state.show) state.show=null;
  if(state.where) state.where=null;
  const d=$("#detail"); if(detailIsOpen(d)) closeDetailDialog(d);
  openAcctCard(key);
}
/* «أين أشاهده؟» — every service, linked accounts first/highlighted.
   No single default: IMDb is one option among all. */
function serviceGroups(title,year,type,streamOnly){
  const q=year?`${title} ${year}`:title;
  const order=list=>[...list].sort((a,b)=>Number(isLinked(b))-Number(isLinked(a)));
  const grp=(label,kinds)=>{const items=order(SERVICES.filter(x=>kinds.includes(x.kind)));
    return items.length?`<h3>${label}</h3><div class="svc-grid">${items.map(x=>
      `<a class="chip svc${isLinked(x)?" linked":""}" target="_blank" rel="noopener noreferrer" href="${esc(safeHref(x.search(q)))}" data-svc="${x.key}" aria-label="ابحث عن ${esc(title)} في ${esc(x.name)}">${brandIcon(x.key)}${isLinked(x)?"✓ ":""}<bdi dir="ltr">${esc(x.name)}</bdi> ↗</a>`).join("")}</div>`:"";};
  return (streamOnly?"":grp("⭐ تقييم ومراجعات",["rating"]))+grp("🍿 منصات مشاهدة (بثّ)",["streaming"])+grp("🌙 منصات عربية (بثّ)",["arabic"]);
}
const whereBtn=(title,year,type,short)=>actBtn(`data-where data-where-title="${esc(title)}" data-where-year="${year||""}" data-where-type="${type||"movie"}"`,"📺",short?"أين؟":"أين أشاهده؟","",`أين أشاهده؟ ${esc(title)}`);

/* مواعيد العرض 🎟️ — cinema in Egypt + streaming. URL patterns verified
   2026-12-22: elCinema search /en/search/?q=<title> (live-fetched),
   VOX Egypt movie page egy.voxcinemas.com/movies/<slug> (indexed pages),
   City Stars + VOX Almaza (IMAX) elCinema theater pages, Galaxy home.
   Showtimes themselves are NEVER invented here — links only. */
const slugify=t=>String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
/* Cinemas worldwide, by the user's chosen/detected country.
   Egypt default. Coordinates are never stored or sent anywhere except
   the reverse-geocode lookup the user taps for, and a maps link they tap. */
const COUNTRIES={
 EG:{label:"مصر",chains:[["elCinema — كل سينمات مصر",t=>`https://elcinema.com/en/search/?q=${enc(t)}`],["VOX Cinemas مصر",t=>`https://egy.voxcinemas.com/movies/${slugify(t)}`],["City Stars — على elCinema",()=>"https://elcinema.com/en/theater/3101050"],["IMAX ألماظة — على elCinema",()=>"https://elcinema.com/en/theater/3101353/"],["Galaxy Cinema",()=>"https://galaxy-cinema.com/"]]},
 AE:{label:"الإمارات",chains:[["VOX Cinemas UAE",t=>`https://uae.voxcinemas.org/movies/${slugify(t)}`],["Reel Cinemas",t=>`https://www.reelcinemas.com/en/search?query=${enc(t)}`],["Novo Cinemas",()=>"https://www.novocinemas.com/"]]},
 SA:{label:"السعودية",chains:[["VOX Cinemas KSA",t=>`https://ksa.voxcinemas.org/movies/${slugify(t)}`],["AMC Cinemas KSA",()=>"https://www.amccinemas.com.sa/"],["Muvi Cinemas",()=>"https://www.muvicinemas.com/"]]},
 US:{label:"أمريكا",chains:[["AMC Theatres",t=>`https://www.amctheatres.com/search?query=${enc(t)}`],["Regal",t=>`https://www.regmovies.com/search?query=${enc(t)}`],["Cinemark",t=>`https://www.cinemark.com/search?query=${enc(t)}`],["Fandango — مواعيد وتذاكر",t=>`https://www.fandango.com/search?q=${enc(t)}`]]},
 GB:{label:"بريطانيا",chains:[["Odeon",t=>`https://www.odeon.co.uk/search/?q=${enc(t)}`],["Cineworld",t=>`https://www.cineworld.co.uk/search?query=${enc(t)}`],["Vue",t=>`https://www.myvue.com/search?query=${enc(t)}`]]},
 FR:{label:"فرنسا",chains:[["Pathé",t=>`https://www.pathe.fr/recherche?q=${enc(t)}`],["UGC",t=>`https://www.ugc.fr/recherche.html?q=${enc(t)}`]]},
 DE:{label:"ألمانيا",chains:[["CineStar",t=>`https://www.cinestar.de/suche?q=${enc(t)}`],["CinemaxX",t=>`https://www.cinemaxx.de/suche?q=${enc(t)}`]]},
 IN:{label:"الهند",chains:[["BookMyShow",t=>`https://in.bookmyshow.com/explore/movies?q=${enc(t)}`],["PVR Cinemas",t=>`https://www.pvrcinemas.com/search?q=${enc(t)}`],["INOX",()=>"https://www.inoxmovies.com/"]]},
 KW:{label:"الكويت",chains:[["Cinescape",()=>"https://www.cinescape.com.kw/"],["VOX Cinemas Kuwait",t=>`https://kwt.voxcinemas.org/movies/${slugify(t)}`]]},
 QA:{label:"قطر",chains:[["VOX Cinemas Qatar",t=>`https://qat.voxcinemas.org/movies/${slugify(t)}`],["Novo Cinemas Qatar",()=>"https://www.novocinemas.com/"]]},
 MA:{label:"المغرب",chains:[["Pathé Maroc",()=>"https://www.pathe.ma/"],["Megarama",()=>"https://megarama.ma/"]]},
 TR:{label:"تركيا",chains:[["Paribu Cineverse",t=>`https://www.paribucineverse.com/arama?q=${enc(t)}`]]},
};
const locLabel=()=>{const l=state.location||{};return (l.city?l.city+"، ":"")+(COUNTRIES[l.country]?.label||l.label||l.country||"مصر");};
function cinemaLinks(title){
  const l=state.location||{country:"EG"};
  const chains=(COUNTRIES[l.country]?.chains||[]).map(([name,url])=>[name,url(title)]);
  const near=l.city?` near ${l.city}`:" near me";
  chains.push(["🗺️ سينمات قريبة على الخريطة",`https://www.google.com/maps/search/${enc(title+" showtimes"+near)}`]);
  chains.push(["🔎 مواعيد العرض على جوجل",`https://www.google.com/search?q=${enc(title+" showtimes"+near)}`]);
  return chains;
}
function setLocation(country,city,label){
  state.location={country:country||"EG",city:(city||"").trim(),label:label||COUNTRIES[country]?.label||country||"مصر"};
  save(); render();
  const d=$("#detail");
  if(detailIsOpen(d)&&state.detailMovie) openDetail(state.detailMovie);
  notify(`موقع السينمات: ${locLabel()} ✓`);
}
async function useMyLocation(){
  if(!navigator.geolocation){ notify("لا يدعم المتصفح تحديد الموقع — اختر بلدك ومدينتك يدويًا أدناه."); return; }
  notify("جارٍ تحديد موقعك… تبقى الإحداثيات على جهازك ولا تُحفظ.");
  navigator.geolocation.getCurrentPosition(async pos=>{
    try{
      const {latitude,longitude}=pos.coords;
      const r=await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=ar`);
      const j=await r.json();
      const code=(j.countryCode||"").toUpperCase();
      setLocation(COUNTRIES[code]?code:(code||"EG"),j.city||j.locality||"",j.countryName||code);
    }catch{ notify("تعذّر تحديد البلد من الموقع — اخترها يدويًا أدناه."); }
  },()=>{ notify("رفضت إذن الموقع، حسنًا — اختر بلدك ومدينتك يدويًا أدناه."); render(); },
  {timeout:10000,maximumAge:600000});
}
const todayAr=()=>{try{return new Date().toLocaleDateString("ar-EG-u-nu-latn",{weekday:"long",day:"numeric",month:"long",year:"numeric"});}catch{return new Date().toISOString().slice(0,10);}};
function locationPicker(){
  const l=state.location||{country:"EG",city:""};
  return `<div class="sync-row loc-picker" style="margin-top:10px">
    <div class="loc-head">
      <b class="loc-label">${setIcon("pin")}سينما في ${esc(locLabel())}</b>
      <button type="button" class="btn btn-accent" data-use-location>${setIcon("pin")}استخدم موقعي</button>
    </div>
    <div class="loc-row">
      <select data-loc-country aria-label="البلد">${Object.entries(COUNTRIES).map(([k,v])=>`<option value="${k}" ${l.country===k?"selected":""}>${v.label}</option>`).join("")}
      ${COUNTRIES[l.country]?"":`<option value="${esc(l.country)}" selected>${esc(l.label||l.country)}</option>`}</select>
      <input data-loc-city aria-label="المدينة" placeholder="المدينة (اختياري)" value="${esc(l.city||"")}">
      <button type="button" class="btn btn-accent" data-loc-save>احفظ</button>
    </div>
    <p class="dim" style="margin:6px 0 0;font-size:12px">يُحفظ اختيار البلد فورًا ويغيّر السينمات مباشرة. لا تُحفظ الإحداثيات ولا تُرسل إلا إلى خدمة تحديد البلد عندما تضغط «استخدم موقعي»، وما يُحفظ هو البلد والمدينة فقط.</p>
  </div>`;
}
function showtimesBody(title,year,type,dateLabel,venue){
  return `<p class="dim" style="margin:8px 0 0">${[type?TYPE_AR[type]||esc(type):"",year?`سنة الإنتاج: <span dir="ltr">${year}</span>`:"",venue?(venue==="streaming"?"📺 بثّ":"🎟️ سينما"):""].filter(Boolean).join(" · ")}
    ${dateLabel?`<br>تاريخ الإصدار: <b>${esc(dateLabel)}</b>`:""}</p>
  <h3>🎟️ سينما في ${esc(locLabel())} — مواعيد اليوم (${todayAr()})</h3>
  <p class="dim" style="margin:0">تتغير المواعيد حسب المدينة والسينما، فتأكد من صفحة السينما قبل الذهاب. هذه روابط بحث وصفحات رسمية وفق موقعك، وليست مواعيد محفوظة لدينا.</p>
  ${locationPicker()}
  <div class="svc-grid">${cinemaLinks(title).map(([name,url])=>
    `<a class="chip svc" target="_blank" rel="noopener noreferrer" href="${esc(safeHref(url))}" aria-label="مواعيد ${esc(title)} على ${esc(name)}">${esc(name)} ↗</a>`).join("")}</div>
  <h3>📺 البثّ — شاهده عبر الإنترنت</h3>
  <p class="dim" style="margin:0">حساباتك المرتبطة أولًا ومميزة بـ✓. يختلف التوفر حسب البلد والاشتراك، وتتغير مواعيد إصداره على المنصات.</p>
  ${serviceGroups(title,year,type,true)}`;
}
const showBtn=(title,year,type,dateLabel,venue)=>actBtn(`data-showtimes data-show-title="${esc(title)}" data-show-year="${year||""}" data-show-type="${type||"movie"}" data-show-date="${esc(dateLabel||"")}" data-show-venue="${venue||""}"`,"🗓","مواعيد","",`مواعيد العرض: ${esc(title)}`);
function showSheet(){
  const w=state.show; if(!w) return "";
  return `<div class="backdrop open" id="showBackdrop"></div>
  <div class="where-sheet show-sheet" role="dialog" aria-modal="true" aria-label="مواعيد العرض">
    <div class="drawer-head" style="position:static;padding-top:2px">
      <b>مواعيد العرض 🎟️ <span class="font-display" dir="ltr" style="font-size:20px">${esc(w.title)}</span>${w.year?` <span class="dim">(${w.year})</span>`:""}</b>
      <button type="button" class="btn drawer-close" id="showClose" aria-label="أغلق">✕</button>
    </div>
    ${showtimesBody(w.title,w.year,w.type,w.dateLabel,w.venue)}
  </div>`;
}
function openShow(title,year,type,dateLabel,venue){
  state.show={title,year:year||null,type:type||"movie",dateLabel:dateLabel||"",venue:venue||""};
  history.pushState({mmzShow:true},"");
  /* v183: same direct insert as openWhere — no full render, and the
     sheet lives inside the modal detail dialog when opened from it
     (outside it, the dialog's top layer makes it invisible/inert). */
  document.querySelectorAll(".show-sheet,#showBackdrop").forEach(el=>el.remove());
  const host=sheetHost();
  if(host){ host.insertAdjacentHTML("beforeend",showSheet());
    const sc=document.getElementById("showClose");
    if(sc) sc.onclick=()=>closeShow(false);
    backdropTap(document.getElementById("showBackdrop"),()=>closeShow(false));
    bindLocPickers(host);
  } else render();
}
function closeShow(fromPop){
  if(!state.show) return;
  state.show=null;
  document.querySelectorAll(".show-sheet,#showBackdrop").forEach(el=>el.remove());
  if(!fromPop){ drawerPopping=true; history.back(); }
}
/* Quick shortcuts: full service names, never abbreviated (Ahmad
   2026-12-22: «وليه كاتب اسمائهم مختصره خليهم زي IMDb كده»). */
const QUICK=[["imdb","IMDb"],["letterboxd","Letterboxd"],["rottentomatoes","Rotten Tomatoes"]];
function quickProfile(key){ return profileUrl(key)||SERVICES.find(x=>x.key===key).home; }
/* One press -> execution: direct title page when an external ID/slug is
   known (captured + persisted on the movie), else exact title+year search
   prefilled — never the service home, no MMZ screen in between. */
function directUrl(key,title,year,ext,type){
  const svc=svcByKey(key), e=ext||{};
  if(key==="imdb"&&/^tt\d+$/.test(e.imdb||"")) return `https://www.imdb.com/title/${e.imdb}/`;
  if(key==="letterboxd"&&e.letterboxd) return `https://letterboxd.com/film/${String(e.letterboxd).replace(/^\/|\/$/g,"")}/`;
  if(key==="rottentomatoes"&&e.rottentomatoes){
    const slug=String(e.rottentomatoes).replace(/^\/|\/$/g,"");
    return slug.includes("/")?`https://www.rottentomatoes.com/${slug}`:`https://www.rottentomatoes.com/${type==="series"?"tv":"m"}/${slug}`;
  }
  return svc.search(year?`${title} ${year}`:title);
}
const entryExt=i=>i.ext||state.movies.find(m=>m.id===i.movieId)?.ext||null;
/* Background capture of verified external IDs (Wikidata P345 IMDb,
   P6127 Letterboxd, P1258 Rotten Tomatoes) — persisted on the movie so
   the next press lands directly on the title page. Never guessed. */
const enriching=new Set();
async function enrichExt(m){
  if(!m||imdbIdOf(m)||enriching.has(m.id)) return;
  enriching.add(m.id);
  try{
    const q=enc(m.year?`${m.title} ${m.year}`:m.title);
    const r=await fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${q}&gsrlimit=1&prop=pageprops&ppprop=wikibase_item&format=json&origin=*`);
    const j=await r.json();
    const page=Object.values(j.query?.pages||{})[0];
    const qid=page?.pageprops?.wikibase_item;
    if(!qid) return;
    const r2=await fetch(`https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${qid}&format=json&origin=*`);
    const claims=(await r2.json()).claims||{};
    const val=p=>claims[p]?.[0]?.mainsnak?.datavalue?.value;
    const ext={...(m.ext||{})};
    if(/^tt\d+$/.test(val("P345")||"")) ext.imdb=val("P345");
    if(val("P6127")) ext.letterboxd=String(val("P6127"));
    if(val("P1258")) ext.rottentomatoes=String(val("P1258"));
    if(Object.keys(ext).length){ m.ext=ext; save(); } // v88: silent — IDs apply on next natural render, never refresh for them
  }catch{ /* search fallback still works */ }
  finally{ enriching.delete(m.id); }
}
/* v85: service row lives ONLY inside the title detail page
   (serviceGroups) — cards stay short (Ahmad 18:49). */
/* v143 (Ahmad 12:23-12:25): no «اربط» word — a chain 🔗 beside
   the service name; linked = yellow tile + filled chain, unlinked
   = dim chain. Whole tile compact/elegant (CSS below). */
const topShortcuts=()=>`<span class="qrow topshort" role="group" aria-label="اختصارات سريعة">${QUICK.map(([key,label])=>{
  const svc=SERVICES.find(x=>x.key===key), url=profileUrl(key);
  return url
    ?`<a class="qchip linked" target="_blank" rel="noopener noreferrer" href="${esc(safeHref(url))}" aria-label="صفحتك المرتبطة على ${esc(svc.name)}" title="مرتبط — صفحتك على ${esc(svc.name)}">${brandIcon(key)}<span class="qname"><span class="qchain on" aria-hidden="true">🔗</span><bdi dir="ltr">${label}</bdi></span></a>`
    :`<button type="button" class="qchip${linkEvidence(key)?" linked":""}" data-link-service="${key}" aria-label="${linkEvidence(key)?"كان مرتبطًا — الصق رابط ملفك مرة واحدة لاستعادة الربط على":"اربط حسابك على"} ${esc(svc.name)}" title="${linkEvidence(key)?"مرتبط سابقًا — الصق رابط ملفك لاستعادته":"اربط "+esc(svc.name)}">${brandIcon(key)}<span class="qname"><span class="qchain${linkEvidence(key)?" on":""}" aria-hidden="true">🔗</span><bdi dir="ltr">${label}</bdi></span></button>`;
}).join("")}</span>`;

/* v86 actual availability (Ahmad 18:57): «أين أشاهده؟» shows where it
   REALLY is — cinema offers / streaming platforms in the user's
   country (JustWatch via MMZ proxy /where, verified live EG 22 Dec
   2026: Doomsday=Dune 3=VOX cinema, Ray Gunn/Breaking Bad=Netflix).
   No offer = said honestly + nearby-cinema links, never a wall of
   every service pretending availability. */
const PROVIDER_KEY={"netflix":"netflix","disney plus":"disneyplus","disney+":"disneyplus",
 "amazon prime video":"primevideo","prime video":"primevideo","amazon prime video with ads":"primevideo","apple tv+":"appletv","apple tv plus":"appletv",
 "apple tv store":"appletv","max":"max","hbo max":"max","hulu":"hulu","paramount+":"paramountplus",
 "paramount plus":"paramountplus","peacock":"peacock","peacock premium":"peacock","youtube":"youtube",
 "crunchyroll":"crunchyroll","shahid":"shahid","shahid vip":"shahid","watch it":"watchit","osn+":"osnplus",
 "tod":"tod","starzplay":"starzplay","jawwy tv":"jawwytv","viu":"viu"};
const offerIcon=o=>{const k=PROVIDER_KEY[String(o.provider||"").toLowerCase()];
  if(k) return brandIcon(k);
  if(o.icon) return `<span class="brand-ic brand-img" aria-hidden="true"><i>${esc((o.provider||"?")[0])}</i><img src="${esc(o.icon)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()"></span>`;
  return `<span class="brand-ic ic-gen" dir="ltr" aria-hidden="true">${esc((o.provider||"?")[0])}</span>`;};
const OFFER_AR={CINEMA:"🎟️ في السينما الآن",FLATRATE:"📺 بثّ باشتراك",FREE:"🆓 بثّ مجاني",ADS:"📺 بثّ بإعلانات",RENT:"🎬 استئجار",BUY:"🛒 شراء"};
function availabilityHtml(j,title,year,type){
  const offers=(j?.offers||[]).slice().sort((a,b)=>{
    const ka=PROVIDER_KEY[String(a.provider||"").toLowerCase()],kb=PROVIDER_KEY[String(b.provider||"").toLowerCase()];
    return Number(!!(kb&&state.accounts[kb]))-Number(!!(ka&&state.accounts[ka]));});
  if(j?.error){
    return `<p class="notice" role="status">تعذّر التحقق من التوفر الآن — هذا لا يعني أنه غير متاح.</p>
      <button type="button" class="btn" data-avail-retry>أعد المحاولة</button>`;
  }
  if(!offers.length){
    const upd=(window.__mmzUpdMap||(window.__mmzUpdMap=new Map(UPDATES.map(u=>[normTitle(u[0]),u])))).get(normTitle(title));
    const knownPlat=upd&&String(upd[1]).match(/Prime Video|Netflix|Disney\+|Max|Shahid|Watch It|OSN\+|TOD|StarzPlay|Crunchyroll/i)?.[0];
    if(knownPlat&&upd[6]==="streaming"){
      const key=PROVIDER_KEY[knownPlat.toLowerCase()], svc=SERVICES.find(x=>x.key===key);
      return `<h3>📺 بثّ باشتراك</h3><div class="svc-grid"><a class="chip svc" target="_blank" rel="noopener noreferrer" href="${esc(safeHref(svc?svc[4](title):"#"))}">${key?brandIcon(key):""}<bdi dir="ltr">${esc(knownPlat)}</bdi> ↗</a></div>
        <p class="dim" style="margin:8px 0 0;font-size:12px">صدر على ${esc(knownPlat)} — لم نتأكد بعد أنه متاح في ${esc(locLabel())}.</p>`;
    }
    /* v162 (Ahmad 14:26): a 1979 film is not "not showing in
       cinemas" — cinema wording only for a current/upcoming cinema
       release or a verified special screening (a CINEMA offer).
       Old titles: honest streaming/rent/buy/disc wording, never
       implying a cinema run was expected. */
    const _nowY=new Date().getFullYear();
    const _oldTitle=!!year&&year<_nowY-2;
    const cinemaSoon=upd&&(upd[6]==="cinema")&&!_oldTitle;
    if(_oldTitle&&!cinemaSoon){
      /* v183 (Ahmad 21:43, The Witch): matched in JustWatch EG with
         ZERO offers — streaming, rent AND buy were all checked, so
         say exactly that instead of implying rent/buy went unchecked. */
      return `<p class="notice" role="status">${j?.matched
        ?`لا عروض مؤكدة في ${esc(locLabel())} الآن لهذا العنوان — لا بثّ ولا استئجار ولا شراء رقمي، بحسب بيانات التوفر (JustWatch) التي وجدت العنوان نفسه بلا أي عرض هنا. قد يوجد على أقراص أو على منصات خارج ${esc(locLabel())}.`
        :`لا منصة بثّ مؤكدة في ${esc(locLabel())} الآن لهذا العنوان، ولم نعثر عليه في بيانات التوفر هنا. قد يكون متاحًا للاستئجار أو الشراء رقميًا، أو على أقراص، أو على منصات خارج ${esc(locLabel())}.`}
        جرّب تغيير البلد، أو ابحث بنفسك في الخدمات أسفل الصفحة.${j?.justwatchUrl?` <a target="_blank" rel="noopener noreferrer" href="${esc(safeHref(j.justwatchUrl))}">تحقق بنفسك ↗</a>`:""}</p>`;
    }
    return `<p class="notice" role="status">لا عروض مؤكدة في ${esc(locLabel())} الآن${j?.matched?"":" — ولم نعثر على العنوان في بيانات التوفر"}.
      ${cinemaSoon?"إن كان يعرض في السينما قربك فهذه أقرب السينمات ومواعيدها:":"جرّب تغيير البلد، أو ابحث بنفسك في الخدمات أسفل الصفحة."}</p>
      ${cinemaSoon?locationPicker()+`<div class="svc-grid">${cinemaLinks(title).map(([name,url])=>
        `<a class="chip svc" target="_blank" rel="noopener noreferrer" href="${esc(safeHref(url))}">${esc(name)} ↗</a>`).join("")}</div>`:""}`;
  }
  const groups={}; offers.forEach(o=>{(groups[o.type]=groups[o.type]||[]).push(o);});
  return Object.keys(OFFER_AR).filter(k=>groups[k]?.length).map(k=>
    `<h3>${k==="CINEMA"&&year&&year<new Date().getFullYear()-2?"🎟️ عرض سينمائي خاص":OFFER_AR[k]} — في ${esc(locLabel())}</h3><div class="svc-grid">${groups[k].map(o=>{
      const key=PROVIDER_KEY[String(o.provider||"").toLowerCase()];
      const linked=key&&state.accounts[key];
      const price=o.price?` · <bdi dir="ltr">${esc(o.price)}${o.currency?" "+esc(o.currency):""}</bdi>`:"";
      return `<a class="chip svc${linked?" linked":""}" target="_blank" rel="noopener noreferrer" href="${esc(safeHref(o.url))}" aria-label="${esc(title)} على ${esc(o.provider)}">${offerIcon(o)}${linked?"✓ ":""}<bdi dir="ltr">${esc(o.provider)}</bdi>${price} ↗</a>`;}).join("")}</div>`).join("")
    +`<p class="dim" style="margin:8px 0 0;font-size:12px">متاح الآن في ${esc(locLabel())} — قد يتغير لاحقًا.${j.justwatchUrl?` <a target="_blank" rel="noopener noreferrer" href="${esc(safeHref(j.justwatchUrl))}">التفاصيل ↗</a>`:""}</p>`;
}
/* v183 (Ahmad 21:43 «غيبت على ما ظهرت القايمة»): availability was
   memory-only, so every reopen/reload paid the full proxy+JustWatch
   trip again, and nothing started until after the sheet rendered.
   Now: persisted in IndexedDB (6h fresh, stale painted instantly
   then refreshed), one shared in-flight promise per title, and
   prefetch on pointerdown so the fetch runs during the tap. */
const availCache=store.get("avail-cache",{})||{};
const availInflight=new Map();
const availKey=(title,year)=>normTitle(title)+"|"+(year||"")+"|"+(state.location?.country||"EG").toUpperCase();
function fetchAvailability(title,year,type){
  const ck=availKey(title,year);
  if(availInflight.has(ck)) return availInflight.get(ck);
  const country=(state.location?.country||"EG").toUpperCase();
  const pr=(async()=>{
    const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
    /* v159: race both hosts, one attempt, cacheable (see history). */
    const j=await fetchProxyJson(`${base}/where?title=${enc(title)}&year=${year||""}&type=${type||"movie"}&country=${country}`,10000,{attempts:1,race:true,cacheBust:false});
    availCache[ck]={j,at:Date.now()};
    capCacheObj(availCache,600); store.set("avail-cache",availCache);
    return j;
  })();
  availInflight.set(ck,pr);
  pr.catch(()=>{}).finally(()=>availInflight.delete(ck));
  return pr;
}
function prefetchAvailability(title,year,type){
  const hit=availCache[availKey(title,year)];
  if(hit&&Date.now()-(hit.at||0)<6*3600*1000) return;
  fetchAvailability(title,year,type).catch(()=>{});
}
async function loadAvailability(boxId,title,year,type){
  const box=document.getElementById(boxId); if(!box) return;
  const ck=availKey(title,year);
  const paint=j=>{ const b=document.getElementById(boxId); if(!b) return;
    b.innerHTML=availabilityHtml(j,title,year,type); bindLocPickers(b);
    const rb=b.querySelector("[data-avail-retry]"); if(rb) rb.onclick=()=>{ delete availCache[ck]; store.set("avail-cache",availCache); b.innerHTML=`<p class="dim" role="status" style="margin:8px 0 0">جارٍ التحقق من التوفر الفعلي في ${esc(locLabel())}…</p>`; loadAvailability(boxId,title,year,type); }; };
  const hit=availCache[ck];
  if(hit?.j){ paint(hit.j);
    if(Date.now()-(hit.at||0)<6*3600*1000) return;
    /* stale: already painted, refresh quietly behind it */
    fetchAvailability(title,year,type).then(paint).catch(()=>{});
    return; }
  try{ paint(await fetchAvailability(title,year,type)); }
  catch{ paint({error:true}); }
}
function bindLocPickers(root){
  (root||document).querySelectorAll("[data-use-location]").forEach(b=>b.onclick=useMyLocation);
  (root||document).querySelectorAll(".loc-picker").forEach(pk=>{
    const sel=pk.querySelector("[data-loc-country]"),cityIn=pk.querySelector("[data-loc-city]"),saveBtn=pk.querySelector("[data-loc-save]");
    const apply=()=>{ Object.keys(availCache).forEach(k=>delete availCache[k]); store.set("avail-cache",availCache); setLocation(sel.value,cityIn.value); if(state.where) loadAvailability("whereAvail",state.where.title,state.where.year,state.where.type); };
    if(sel) sel.onchange=apply; if(saveBtn) saveBtn.onclick=apply;
    if(cityIn) cityIn.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); apply(); } };
  });
}
/* مواعيد only for upcoming / ongoing (Ahmad 18:55): finished titles
   have no showtimes. */
function showtimesEligible(title,year,type,movie){
  const today=new Date().toISOString().slice(0,10);
  const iso=(typeof RELEASE_ISO!=="undefined"&&RELEASE_ISO[title])||movie?.releaseDate||null;
  if(iso&&iso>=today) return true;
  if(movie?.airStatus==="ongoing") return true;
  const lib=movie||state.movies.find(m=>normTitle(m.title)===normTitle(title)&&(!year||!m.year||m.year===year));
  return lib?.airStatus==="ongoing";
}
function whereSheet(){
  const w=state.where; if(!w) return "";
  return `<div class="backdrop open" id="whereBackdrop"></div>
  <div class="where-sheet" role="dialog" aria-modal="true" aria-label="أين أشاهده">
    <div class="drawer-head" style="position:static;padding-top:2px">
      <b>أين أشاهده؟ <span class="font-display" dir="ltr" style="font-size:20px">${esc(w.title)}</span>${w.year?` <span class="dim">(${w.year})</span>`:""}</b>
      <button type="button" class="btn drawer-close" id="whereClose" aria-label="أغلق">✕</button>
    </div>
    <div id="whereAvail"><p class="dim" role="status" style="margin:8px 0 0">جارٍ التحقق من التوفر الفعلي في ${esc(locLabel())}…</p></div>
    <details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700">ابحث بنفسك في كل الخدمات</summary>
    <p class="dim" style="margin:8px 0 0">ابحث عنه في أي خدمة — وجوده هنا لا يعني أنه متاح عليها.</p>
    ${serviceGroups(w.title,w.year,w.type)}</details>
  </div>`;
}
function openWhere(title,year,type,syncId){
  /* v183 ROOT CAUSE of the slow sheet: openWhere/closeWhere called
     render(), rebuilding the ENTIRE home (thousands of cards) just
     to show one small sheet — on Ahmad's phone the sheet itself
     arrived late. Insert/remove only the sheet nodes; the page
     behind never moves, scroll is untouched. */
  state.where={title,year:year||null,type:type||"movie",syncId:syncId||null};
  history.pushState({mmzWhere:true},"");
  document.querySelectorAll(".where-sheet:not(.show-sheet),#whereBackdrop").forEach(el=>el.remove());
  /* v183: inside the modal detail dialog when opened from it —
     outside it the dialog top layer leaves the sheet invisible. */
  const app=sheetHost();
  if(app){ app.insertAdjacentHTML("beforeend",whereSheet());
    const wc=document.getElementById("whereClose");
    if(wc) wc.onclick=()=>closeWhere(false);
    backdropTap(document.getElementById("whereBackdrop"),()=>closeWhere(false));
  } else render();
  loadAvailability("whereAvail",title,year,type);
}
function closeWhere(fromPop){
  if(!state.where) return;
  state.where=null;
  document.querySelectorAll(".where-sheet:not(.show-sheet),#whereBackdrop").forEach(el=>el.remove());
  if(!fromPop){ drawerPopping=true; history.back(); }
}

function addMovie(title,year,type,status,ext=null,poster=null,meta=null){
  title=canonTitle(title);
  forgetRemoved(title,year); /* explicit add is the only resurrection */
  /* v145 ROOT CAUSE of Pluto/Steins;Gate returning: addMovie("want")
     called forgetWatched, writing a fresh unwatch tombstone that
     outranked ALL prior watched evidence (diary/sync/registry/backup)
     forever. «أضفه» is NOT «لم أشاهده». Watched evidence is absolute:
     a want-add on a watched title keeps it watched, full stop. */
  const _wasWant=status==="want";
  if(_wasWant&&isWatchedTitle(title,year,ext?{ext}:null)) status="watched";
  /* v170 general rule: an unreleased/unknown title can enter the
     want list + reminder, never «شاهدته» — even via a stale button. */
  const _rs=typeof releaseState==="function"?releaseState(title,year,meta||(ext?{ext}:null)):null;
  if(status==="watched"&&_rs&&!_rs.released&&!isWatchedTitle(title,year,ext?{ext}:null)){
    status="want";
    setTimeout(()=>notify(`«${title}» لم يصدر بعد — أضفناه لقائمتك وفعّلنا التذكير بدل «شاهدته».`),0);
  }
  const dup=findMovie(title,year,meta);
  if(dup){
    if(meta){ let _changed=false;
      if(meta.year&&!dup.year){dup.year=meta.year;_changed=true;}
      if(meta.releaseDate&&dup.releaseDate!==meta.releaseDate){dup.releaseDate=meta.releaseDate;_changed=true;}
      if(meta.stage&&dup.stage!==meta.stage){dup.stage=meta.stage;_changed=true;}
      if(meta.originalTitle&&!dup.originalTitle){dup.originalTitle=meta.originalTitle;_changed=true;}
      if(meta.genres?.length&&!(dup.genres||[]).length){dup.genres=meta.genres;_changed=true;}
      if(meta.imdbId&&dup.ext?.imdb!==meta.imdbId){dup.ext={...(dup.ext||{}),imdb:meta.imdbId};_changed=true;}
      if(_changed) save();
    }
    /* v100: pressing «شاهدته» on a title already in the watchlist
       must actually mark it watched — it used to just say «موجود». */
    if(status==="watched"&&dup.status!=="watched") return markWatched(dup.title,dup.year,dup.type);
    if(status==="want"&&dup.status==="want"&&_rs&&!_rs.released&&typeof setReminder==="function")
      setReminder(dup.title,dup.year,dup.type,_rs.iso,
        _rs.iso?dateLabelAr(_rs.iso):"موعد غير معلن بعد",_rs.stage);
    rememberKnown(dup.title,dup.year,dup.type,{originalTitle:dup.originalTitle,ext:dup.ext,
      inLibrary:true,watched:dup.status==="watched"||!!dup.rating||undefined});
    const dupOk=commitSave()&&verifyAdded(dup.title,dup.year,dup.status);
    dup._persistOk=dupOk;
    notify(dupOk?(dup.status==="watched"?`«${dup.title}» في خانة «شاهدته» بالفعل ✓`:`«${dup.title}» في قائمتك بالفعل ✓`)
      :`⚠ «${dup.title}» لم يُحفظ على الجهاز — تخزين المتصفح الخاص بالموقع ممتلئ رغم تنظيف الذاكرة المؤقتة.`);
    removeTitleCardsInPlace(dup.title,null);
    if(!inPlaceAction()) refreshHomesInPlace(null); else updateStatsInPlace();
    purgeExcludedCards();
    return dup;
  }
  const m={id:Date.now(),title,year:year||meta?.year||null,type,status,rating:null,fav:false,note:"",ext:ext||(meta?.imdbId?{imdb:meta.imdbId}:null),poster:(()=>{ const cand=poster||meta?.poster||null, mm={year:year||meta?.year||null,type,genres:meta?.genres||[]}; return posterAllowed(title,cand,mm)?cand:posterFor(title,mm); })(),genres:meta?.genres?.length?meta.genres:(GENRE_OF[title]||[]),
    originalTitle:meta?.originalTitle||null,releaseDate:meta?.releaseDate||meta?.iso||null,stage:meta?.stage||null,imdb:meta?.imdb??meta?.imdbRating??null};
  rememberKnown(title,year,type,{ext,inLibrary:true,watched:status==="watched"});
  if(status==="watched"){ m.watchedAt=new Date().toISOString(); rememberWatched(title,year,type); }
  state.movies.unshift(m);
  if(status==="watched"&&!_wasWant) logDiary(m,null); /* want-add on watched evidence: no fake diary date */
  const q=queueSync(m,status==="watched"?"watched":"watchlist_add");
  const ok=commitSave()&&verifyAdded(title,year,status);
  m._persistOk=ok;
  enrichExt(m); enrichPoster(m); if(typeof fetchTitleInfo==="function") fetchTitleInfo(m).catch(()=>{});
  /* v105: add paths outside a card (search +, add form, detail) used
     to save silently with NO repaint — the title stayed in the
     recommendation rows and the library/count looked unchanged, so
     it seemed it never entered the list («بتظهر تاني… وهل بتتحط
     ولا لأ؟»). Now every add removes its rec copies and refreshes
     library + counters in place, scroll untouched. */
  if(status==="want"&&_rs&&!_rs.released&&typeof setReminder==="function")
    setReminder(title,m.year,type,_rs.iso,_rs.iso?dateLabelAr(_rs.iso):"موعد غير معلن بعد",_rs.stage);
  removeTitleCardsInPlace(title,null); purgeExcludedCards();
  if(!inPlaceAction()) refreshHomesInPlace(null); else updateStatsInPlace();
  afterQueue(q,ok?(status==="watched"?`«${title}» في خانة «شاهدته» وحُفظ ✓`:`أُضيف «${title}» إلى قائمة مشاهدتك وحُفظ ✓`)
    :`⚠ «${title}» لم يُحفظ على الجهاز — تخزين المتصفح الخاص بالموقع ممتلئ رغم تنظيف الذاكرة المؤقتة.`);
  return m;
}
function logDiary(m,rating,extra={}){
  /* v131: episode marks log ONE labelled entry (season/episode/title),
     never a pile of identical rewatch rows (Ahmad 02:59 Severance). */
  const today=new Date().toISOString().slice(0,10);
  if(extra.season&&extra.episode){
    const dup=state.diary.find(d=>d.title.toLowerCase()===m.title.toLowerCase()
      &&d.season===extra.season&&d.episode===extra.episode&&String(d.date||"").slice(0,10)===today);
    if(dup){ dup.episodesCount=Math.max(dup.episodesCount||1,extra.episodesCount||1); return; }
  }
  const rewatch=!extra.season&&state.diary.some(d=>d.title.toLowerCase()===m.title.toLowerCase()&&!d.season);
  state.diary.unshift({id:Date.now()+Math.random(),movieId:m.id,title:m.title,year:m.year||null,type:m.type,
    date:new Date().toISOString(),rating:rating??m.rating??null,rewatch,note:m.note||"",
    season:extra.season||null,episode:extra.episode||null,episodeTitle:extra.episodeTitle||null,
    episodesCount:extra.episodesCount||null});
}
function updateMovie(m,patch,opts={}){
  if(((patch.status==="watched"&&m.status!=="watched")||(patch.rating&&patch.rating!==m.rating))
     &&typeof releaseState==="function"&&!releaseState(m.title,m.year,m).released&&!isWatchedTitle(m.title,m.year,m)){
    notify(`«${m.title}» لم يصدر بعد — التذكير متاح الآن، و«شاهدته» والتقييم يفتحان بعد الصدور.`);
    return;
  }
  const before={...m}; Object.assign(m,patch);
  if(patch.status==="watched"&&before.status!=="watched"){ m.watchedAt=new Date().toISOString(); rememberWatched(m.title,m.year,m.type); }
  rememberKnown(m.title,m.year,m.type,{originalTitle:m.originalTitle,ext:m.ext,inLibrary:true,
    watched:m.status==="watched"||!!m.rating||undefined});
  if(patch.status&&patch.status!=="watched"&&before.status==="watched") forgetWatched(m.title,m.year);
  if((patch.status==="watched"&&before.status!=="watched")||("rating" in patch&&patch.rating&&patch.rating!==before.rating))
    logDiary(m,patch.rating??m.rating);
  save();
  let queued=null;
  if(patch.status&&patch.status!==before.status) queued=queueSync(m,patch.status==="want"?"watchlist_add":"watched");
  if("rating" in patch&&patch.rating!==before.rating) queued=queueSync(m,patch.rating===null?"rating_remove":"rate",patch.rating);
  const ok=commitSave()&&(!("rating" in patch)||verifyPersisted(ms=>{
    const x=ms.find(y=>String(y.id)===String(m.id)); return x&&(x.rating??null)===(patch.rating??null); }));
  /* v106: rating/fav/status from the detail page must not rebuild
     #app behind it; home sections refresh targetedly, detail repaints
     itself in openDetail(). */
  if(opts.inPlace){ updateStatsInPlace(); }
  else if(detailIsOpen(document.querySelector("#detail"))){
    refreshHomesInPlace(null); updateStatsInPlace();
  } else render();
  enrichExt(m); enrichPoster(m);
  if("rating" in patch&&patch.rating!==before.rating)
    notify(ok?(patch.rating?`حُفظ تقييمك لـ«${m.title}»: ${patch.rating}/10 ✓`:`أُزيل تقييمك لـ«${m.title}» وحُفظ ✓`)
      :"⚠ لم يُحفظ التقييم على الجهاز — تخزين المتصفح الخاص بالموقع ممتلئ رغم تنظيف الذاكرة المؤقتة.");
  else if(queued) afterQueue(queued,ok?"طُبّق وحُفظ لديك فورًا ✓":"⚠ لم يُحفظ على الجهاز.");
}

/* v104 (Ahmad 22:57, repeating 21:29): «لسا في حاجات بضيفها لقايمة
   شاهدته وبتظهر ولما بضيفها الصفحه بتتزل لتحت مش بتختفي بسلاسه
   ويدخل مكانها فيلم». ROOT CAUSES of the page sliding down, found
   in code: (1) html{scroll-behavior:smooth} turned render()'s
   scroll-restore window.scrollTo into an ANIMATED slide; (2) every
   card action rebuilt all of #app (innerHTML), so document height
   collapsed/re-grew (deferred boot placeholders, content-visibility
   340px guesses for ~560px cards, poster re-layout) and the browser
   clamped/anchored scroll before the restore ran; (3) horizontal
   row scrollLeft was restored by INDEX, wrong when rows changed.
   Fix at the root: card actions now run IN PLACE — the acted card
   collapses where it stands, the next title slides into its place,
   duplicates vanish from other rows, counters and the watched/
   library sections update targetedly, and #app is never rebuilt,
   so scrollY / side-view scroll / row scrollLeft cannot move.
   render() remains for navigation/settings, with instant restore. */
let inPlaceDepth=0;
const inPlaceAction=()=>inPlaceDepth>0;
function updateStatsInPlace(){
  const watched=state.movies.filter(m=>m.status==="watched");
  const rated=state.movies.filter(m=>m.rating);
  const avg=rated.length?(rated.reduce((a,m)=>a+m.rating,0)/rated.length).toFixed(1):"—";
  const set=(nav,val,label)=>{ const b=document.querySelector(`[data-stat-nav="${nav}"]`);
    if(!b) return; const v=b.querySelector("b"); if(v) v.textContent=val;
    if(label) b.setAttribute("aria-label",label); };
  set("watched",watchedCount(),`شاهدته: ${watchedCount()} — انتقل إلى خانة شاهدته`);
  set("want",state.movies.length-watched.length,`في القائمة: ${state.movies.length-watched.length} — انتقل إلى قائمة المشاهدة`);
  const prof=document.querySelector('[data-stat-nav="profile"] b');
  if(prof) prof.textContent=avg;
  set("rated",rated.length,`قيّمتها: ${rated.length} — افتح العناوين التي قيّمتها`);
  const pending=state.showSyncBadge?state.sync.filter(i=>i.status==="pending").length:0;
  const gear=document.querySelector(".top-gear");
  if(gear){ let badge=gear.querySelector(".pill-badge");
    if(pending&&!badge){ badge=document.createElement("span"); badge.className="pill-badge"; gear.appendChild(badge); }
    if(badge){ if(pending){ badge.textContent=pending;
      badge.setAttribute("aria-label",`${pending} مزامنة معلّقة`); } else badge.remove(); } }
  const tab=document.querySelector('[data-drawer-go="sync"]');
  if(tab){ let tb=tab.querySelector(".tab-badge");
    if(pending&&!tb){ tb=document.createElement("span"); tb.className="tab-badge"; tb.setAttribute("aria-hidden","true"); tab.appendChild(tb); }
    if(tb){ if(pending) tb.textContent=pending; else tb.remove(); }
    tab.setAttribute("aria-label",pending?`المزامنة — ${pending} في الانتظار`:"المزامنة"); }
  const wc=document.querySelector("#watched .card-head-count, #watched h2 + b");
  if(wc) wc.textContent=`${watchedCount()} عنوان`;
}
/* Refresh ONE home section (watched/library) in place. If it sits
   above the viewport, compensate scroll by its height delta in the
   same frame, so the user's visual position never moves. */
function refreshSectionInPlace(id,htmlFn,actedCard){
  const el=document.getElementById(id);
  if(!el||(actedCard&&el.contains(actedCard))) return false;
  if(el.hasAttribute("data-defer-section")) return false; // boot fill will paint fresh state
  const beforeH=el.offsetHeight, beforeTop=el.getBoundingClientRect().top;
  const tmp=document.createElement("div"); tmp.innerHTML=htmlFn();
  const fresh=tmp.firstElementChild; if(!fresh) return false;
  el.replaceWith(fresh);
  const delta=fresh.offsetHeight-beforeH;
  if(delta&&beforeTop<0) window.scrollBy({top:delta,behavior:"instant"});
  return true;
}
function refreshHomesInPlace(actedCard){
  let changed=false;
  changed=refreshSectionInPlace("watched",watchedSection,actedCard)||changed;
  changed=refreshSectionInPlace("library",librarySection,actedCard)||changed;
  if(changed){ const w=document.getElementById("watched"),l=document.getElementById("library");
    if(w) wire(w); if(l) wire(l); }
  updateStatsInPlace();
  loadPosters();
}
/* Remove every OTHER copy of an acted title from recommendation
   surfaces (discovery/mood/genre/sections/similar) in place — a
   watched/added/hidden title must not linger in another row. Its
   home sections (watched/library) and the open detail keep theirs. */
function removeTitleCardsInPlace(title,exceptCard){
  const k=titleKey(title);
  document.querySelectorAll("[data-card-title]").forEach(c=>{
    if(c===exceptCard) return;
    if(titleKey(c.dataset.cardTitle)!==k) return;
    if(c.closest("#watched,#library,#statsList")) return;
    c.remove();
  });
  cleanupEmptyRows(document);
}

/* One tap «شاهدته» on any card: library watched + diary today + sync
   queue entry + explicit exclusion set; card vanishes (recs filtered,
   discovery/updates exclude watched) and undo restores everything. */
function markWatched(title,year,type){
  title=canonTitle(title);
  year=year?Number(year):null; type=type||"movie";
  const _existing=findMovie(title,year);
  if(typeof releaseState==="function"&&!releaseState(title,year,_existing).released&&!isWatchedTitle(title,year,_existing)){
    const rs=releaseState(title,year,_existing);
    if(typeof setReminder==="function") setReminder(title,rs.year||year,type,rs.iso,rs.iso?dateLabelAr(rs.iso):"موعد غير معلن بعد",rs.stage);
    notify(`«${title}» لم يصدر بعد — فعّلنا التذكير بدل «شاهدته».`);
    return _existing||null;
  }
  const recsBefore=[...state.recs];
  let m=findMovie(title,year);
  const movieBefore=m?{...m}:null;
  const setAdded=rememberWatched(title,year,type);
  let diaryId=null, created=false;
  if(!m){
    m={id:Date.now()+Math.random(),title,year,type,status:"watched",rating:null,fav:false,note:"",ext:null,watchedAt:new Date().toISOString()};
    state.movies.unshift(m); created=true;
  }else{
    m.status="watched"; m.watchedAt=new Date().toISOString();
    if(year&&!m.year) m.year=year;
  }
  rememberKnown(title,year,type,{originalTitle:m.originalTitle,ext:m.ext,inLibrary:true,watched:true});
  logDiary(m,m.rating); diaryId=state.diary[0]?.id;
  const queued=queueSync(m,"watched")||[];
  const queuedIds=queued.map(i=>i.id);
  state.recs=state.recs.filter(r=>titleKey(r.title)!==titleKey(title));
  const ok=commitSave()&&verifyAdded(title,year,"watched");
  m._persistOk=ok; purgeExcludedCards();
  if(!inPlaceAction()) render(); enrichExt(m); enrichPoster(m);
  offerUndo(ok?`👁 «${title}» في خانة «شاهدته» وحُفظ ✓ ولن يُرشَّح لك مجددًا.`
    :`⚠ «${title}» لم يُحفظ على الجهاز — تخزين المتصفح الخاص بالموقع ممتلئ رغم تنظيف الذاكرة المؤقتة.`,()=>{
    state.diary=state.diary.filter(d=>d.id!==diaryId);
    state.sync=state.sync.filter(i=>!queuedIds.includes(i.id));
    if(setAdded) forgetWatched(title,year,{src:"undo"});
    if(created) state.movies=state.movies.filter(x=>x.id!==m.id);
    else { const cur=state.movies.find(x=>x.id===m.id); if(cur) Object.assign(cur,movieBefore); }
    state.recs=recsBefore;
    commitSave(); if(!inPlaceAction()) render(); notify(`عاد «${title}» كما كان ✓`);
  });
  return m; // v88: undo bar above is the confirmation — no second toast
}
/* v160 (Ahmad 13:51, Monster experiment): «لم أشاهده» means NOT
   watched — the title leaves BOTH lists (watchlist and watched)
   and returns to recommendations. It used to flip watched->want
   (still excluded as library) and do nothing at all on a want
   title, so it never came back. Explicit unwatch tombstone +
   removal tombstone stop import/stale copies resurrecting it;
   undo restores the exact prior entry. */
function unmarkWatched(title,year){
  const m=findMovie(title,year);
  const snap=m?{...m}:null, idx=m?state.movies.indexOf(m):-1;
  const top4Before=[...state.top4];
  const watchedSetBefore=[...(state.watchedSet||[])];
  const registryBefore=[...(state.watchedRegistry||[])];
  forgetWatched(title,year);
  if(m){ state.movies=state.movies.filter(x=>x.id!==m.id);
    rememberRemoved(title,year);
    state.top4=state.top4.filter(t=>normTitle(t)!==normTitle(title)); }
  rememberKnown(title,year,snap?.type||"movie",
    {originalTitle:snap?.originalTitle,ext:snap?.ext,inLibrary:false,watched:false});
  /* pending watched/rate/add tasks for it are superseded by the
     removal task below (one pending per title+target) */
  let queued=null;
  if(snap) queued=queueSync(snap,snap.status==="want"?"watchlist_remove":"library_remove");
  dataVersion++; titleIndex=null; watchedCache=null; libIndex=null;
  const ok=commitSave()
    &&verifyPersisted(ms=>!ms.some(x=>sameTitle(x.title,title)
      &&(!year||!x.year||Math.abs(x.year-Number(year))<=1)))
    &&!isExcludedTitle(title,year,snap?.type);
  if(!inPlaceAction()) render();
  else { updateStatsInPlace(); pendingBackgroundRender=true; }
  offerUndo(ok?`«${title}» لم يعد في قائمتك ولا في «شاهدته» — عاد إلى الترشيحات وحُفظ ✓`
    :`⚠ لم يُحفظ التغيير على الجهاز — تخزين المتصفح الخاص بالموقع ممتلئ رغم تنظيف الذاكرة المؤقتة.`,()=>{
    state.sync=state.sync.filter(i=>!(queued||[]).some(q=>q.id===i.id));
    state.unwatchedTitles=(state.unwatchedTitles||[]).filter(u=>!_regSame(u,{title,year}));
    forgetRemoved(title,year);
    state.watchedSet=watchedSetBefore; state.watchedRegistry=registryBefore;
    if(snap&&!state.movies.some(x=>x.id===snap.id))
      state.movies.splice(Math.min(Math.max(idx,0),state.movies.length),0,snap);
    state.top4=top4Before;
    rememberKnown(title,year,snap?.type||"movie",
      {originalTitle:snap?.originalTitle,ext:snap?.ext,
       inLibrary:!!snap,watched:!!snap&&(snap.status==="watched"||!!snap.rating)});
    dataVersion++; titleIndex=null; watchedCache=null; libIndex=null;
    commitSave(); if(!inPlaceAction()) render(); notify(`عاد «${title}» كما كان ✓`);
  });
  return ok;
}
/* Remove one library/list item: instant locally, queued for every linked
   rating account, and fully undoable (item, place, Top 4 and the queued
   entries all return). Diary/watched history is preserved. */
function removeFromLibrary(id){
  const idx=state.movies.findIndex(x=>String(x.id)===String(id));
  if(idx<0) return false;
  const snap={...state.movies[idx]};
  const top4Before=[...state.top4];
  state.movies.splice(idx,1);
  rememberRemoved(snap.title,snap.year); /* import must not resurrect it */
  rememberKnown(snap.title,snap.year,snap.type,{originalTitle:snap.originalTitle,ext:snap.ext,inLibrary:false});
  state.top4=state.top4.filter(t=>normTitle(t)!==normTitle(snap.title));
  const queued=queueSync(snap,snap.status==="want"?"watchlist_remove":"library_remove")||[];
  const queuedIds=queued.map(i=>i.id);
  const ok=commitSave()&&verifyPersisted(ms=>!ms.some(x=>String(x.id)===String(snap.id)));
  if(!inPlaceAction()) render();
  offerUndo(ok?`أُزيل «${snap.title}» من قائمتك وحُفظ ✓`
    :`⚠ إزالة «${snap.title}» لم تُحفظ على الجهاز — تخزين المتصفح الخاص بالموقع ممتلئ رغم تنظيف الذاكرة المؤقتة.`,()=>{
    state.sync=state.sync.filter(i=>!queuedIds.includes(i.id));
    forgetRemoved(snap.title,snap.year);
    rememberKnown(snap.title,snap.year,snap.type,{originalTitle:snap.originalTitle,ext:snap.ext,inLibrary:true});
    if(!state.movies.some(x=>x.id===snap.id))
      state.movies.splice(Math.min(idx,state.movies.length),0,snap);
    state.top4=top4Before;
    commitSave(); if(!inPlaceAction()) render(); notify(`عاد «${snap.title}» كما كان ✓`);
  });
  return true; // v88: undo bar is the confirmation
}
const HUES=["#3b2d5c","#5c1f2e","#173f4d","#4a3b28","#26303f","#6e2440"];
const hue=t=>HUES[[...t].reduce((a,c)=>a+c.charCodeAt(0),0)%HUES.length];

/* ===== v26 first-run onboarding (fresh users only, skippable) ===== */
const ONBOARD_FAVS=[["The Shawshank Redemption",1994,"movie"],["The Godfather",1972,"movie"],["The Dark Knight",2008,"movie"],["Pulp Fiction",1994,"movie"],["Parasite",2019,"movie"],["Spirited Away",2001,"anime"],["Breaking Bad",2008,"series"],["Dark",2017,"series"],["Attack on Titan",2013,"anime"],["Your Name",2016,"anime"],["Coco",2017,"movie"],["La La Land",2016,"movie"]];
function finishOnboarding(msg){
  state.onboarded=true; state.onboardStep=0; save(); render();
  notify(msg||"أهلًا بك في MMZ 🎬 قائمتك وترشيحاتك جاهزة.");
}
function onboardingHtml(){
  if(state.onboarded) return "";
  const step=state.onboardStep||0;
  const dots=`<div class="onb-dots" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i class="${i===step?"on":""}"></i>`).join("")}</div>`;
  const nav=(nextLabel="التالي")=>`<div class="row onb-nav">${step>0?`<button type="button" class="btn" data-onb-back>رجوع</button>`:""}
    <button type="button" class="btn" data-onb-skip-step>تخطَّ هذه الخطوة</button>
    <button type="button" class="btn-crimson" data-onb-next>${nextLabel}</button></div>
    <button type="button" class="onb-skipall" data-onb-skip-all>تخطَّ الإعداد كله وابدأ الآن</button>`;
  let body="";
  if(step===0) body=`${logoHtml("onb-logo",112)}
    <h2>أهلًا بك في MMZ&nbsp;🎬</h2>
    <p class="dim">منطقتك للأفلام والمسلسلات والأنمي: قائمة مشاهدة، تقييمات، ترشيحات على ذوقك، وأين تشاهد كل عنوان. إعداد سريع في دقيقة، ويمكنك تخطيه كله.</p>
    <label class="onb-label">ما اسمك؟<input id="onbName" maxlength="40" autocomplete="name" placeholder="اسمك (اختياري)" value="${esc(state.profileName||"")}"></label>
    ${nav("ابدأ")}`;
  else if(step===1) body=`<h2>اربط حساباتك&nbsp;🔗</h2>
    <p class="dim">اربط IMDb أو Letterboxd أو Rotten Tomatoes باسم المستخدم أو رابط الملف فقط — <b>دون كلمة مرور أبدًا</b> — وسنستورد قائمة مشاهدتك العامة ونزيل المكرر. بقية المنصات (Netflix وشاهد وغيرها) في «حساباتي» لاحقًا.</p>
    ${QUICK.map(([k,l])=>{const svc=SERVICES.find(x=>x.key===k);const a=state.accounts[k];
      return `<div class="onb-acct"><span class="onb-acct-head">${svcRef(k)}${a?`<span class="badge">مرتبط ✓</span>`:""}</span>
      <div class="row"><a class="btn" data-signin-go="${k}" target="_blank" rel="noopener noreferrer" href="${esc(safeHref(signinUrl(svc)))}">سجّل الدخول في ${esc(svc.name)} ↗</a></div>
      <p class="dim" style="font-size:12px;margin:4px 0">سيُفتح تسجيل الدخول في تبويب/تطبيق منفصل وMMZ باقٍ هنا. سجّل ثم ارجع هنا وألصق اسم المستخدم/رابط ملفك. إن فتح التطبيق بدل المتصفح، سجّل فيه ثم اضغط رجوع وارجع إلى MMZ.</p>
      <div class="row"><input data-onb-acct="${k}" dir="ltr" style="text-align:left" placeholder="${k==='imdb'?'الصق رابط ملف IMDb هنا (p. أو ur...)':'اسم المستخدم أو رابط الملف'}" value="${esc(a?.username||a?.profileUrl||"")}" aria-label="حساب ${esc(svc.name)}">
      <button type="button" class="btn btn-accent io-btn" data-onb-link="${k}">${ICON_IMPORT}<span>اربط واستورد</span></button></div></div>`;}).join("")}
    <p class="dim" style="font-size:12px">إن كانت قائمتك خاصة أو تعذّر جلبها، سنخبرك بصراحة ويمكنك استيراد CSV من الإعدادات.</p>
    ${nav()}`;
  else if(step===2) body=`<h2>ما الأنواع التي تحبها؟&nbsp;♥</h2>
    <p class="dim">اختر ما يعجبك، وستتشكل ترشيحاتك عليه من أول ليلة. يمكنك تغييره لاحقًا من الإعدادات.</p>
    <div class="filters onb-genres">${GENRES.map(([k,l])=>`<button type="button" class="chip${state.genrePrefs.liked.includes(k)?" on":""}" data-onb-genre="${k}" aria-pressed="${state.genrePrefs.liked.includes(k)}">${setIcon(state.genrePrefs.liked.includes(k)?"heartFill":"heart")}${l}</button>`).join("")}</div>
    ${nav()}`;
  else if(step===3) body=`<h2>اختر عناوين تحبها&nbsp;⭐</h2>
    <p class="dim">اضغط ما شاهدته وأحببته؛ ستدخل مفضلتك (دون تقييم مخترع منا) وتُبنى الترشيحات على ذوقك، ولن تُرشَّح لك مجددًا.</p>
    <div class="onb-favs">${ONBOARD_FAVS.map(([t,y,ty])=>{const on=state.onboardFavs.includes(t);
      return `<button type="button" class="onb-fav${on?" on":""}" data-onb-fav="${esc(t)}" data-onb-year="${y}" data-onb-type="${ty}" aria-pressed="${on}"><b dir="ltr">${esc(t)}</b><span>${TYPE_AR[ty]} · <span dir="ltr">${y}</span>${on?" · ♥":""}</span>${genreChips(t,{year:y,type:ty},true)}</button>`;}).join("")}</div>
    ${nav()}`;
  else body=`${logoHtml("onb-logo",96)}
    <h2>جاهز لليلة فيلم&nbsp;🎬</h2>
    <p class="dim">${state.profileName?`أهلًا يا ${esc(state.profileName)}. `:""}${state.movies.length?`في قائمتك الآن ${state.movies.length} عنوانًا. `:"قائمتك تبدأ فارغة، أضف أول عنوان أو خذ ترشيحًا قويًا. "}ثبّت MMZ تطبيقًا على شاشتك ليعمل دون اتصال ويحدّث نفسه.</p>
    <p class="dim">${installGuide()}</p>
    ${isInstalled()?"":`<button type="button" class="btn btn-accent" id="onbInstall" style="width:100%">📲 تثبيت التطبيق</button>`}
    <div class="row onb-nav">${step>0?`<button type="button" class="btn" data-onb-back>رجوع</button>`:""}
    <button type="button" class="btn-crimson" data-onb-done>ابدأ المشاهدة 🍿</button></div>`;
  return `<div class="onb" role="dialog" aria-modal="true" aria-label="إعداد MMZ لأول مرة">
    <div class="onb-card">${dots}${body}</div></div>`;
}

/* ===== v95 (Ahmad 20:54-20:56): top bar = logo + time greeting with
   username + ONE gear (sync/accounts/settings live inside it);
   profile avatar (photo or preset) that travels inside the share
   link so whoever opens my profile/list sees it. No server: a photo
   is shrunk on-device and carried in the link itself (capped). */
const AVATAR_PRESETS=[["🎬","#f5b921"],["🍿","#e63946"],["⭐","#7b5ea7"],["🎭","#2a9d8f"],["🦉","#4361ee"],["🐺","#555f7a"],["🚀","#0e7c86"],["👁","#b5651d"]];
const validAvatar=a=>!!normalizeAvatar(a);
function avatarHtml(a,name,size){
  a=normalizeAvatar(a);
  const px=size||44, ini=esc(String(name||"؟").trim().charAt(0).toUpperCase()||"؟");
  if(validAvatar(a)&&a.kind==="photo") return `<img class="avatar-img" src="${esc(a.src)}" alt="" width="${px}" height="${px}" style="width:${px}px;height:${px}px" draggable="false">`;
  if(validAvatar(a)&&a.kind==="preset"){ const bg=(AVATAR_PRESETS.find(([e])=>e===a.emoji)||[])[1]||"#333";
    return `<span class="avatar-img avatar-preset" style="width:${px}px;height:${px}px;background:${bg};font-size:${Math.round(px*.52)}px" aria-hidden="true">${a.emoji}</span>`; }
  return `<span class="avatar-img avatar-initial" style="width:${px}px;height:${px}px;font-size:${Math.round(px*.44)}px" aria-hidden="true">${ini}</span>`;
}
const b64url=txt=>btoa(unescape(encodeURIComponent(txt))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unb64url=t=>decodeURIComponent(escape(atob(String(t).replace(/-/g,"+").replace(/_/g,"/"))));
/* Share token: preset = tiny; photo = a 128px copy inside the link.
   Returns "" when there is no avatar or the photo copy is too big
   to travel safely in a link (the profile then shows initials). */
function avatarToken(a){
  a=normalizeAvatar(a);
  if(!a) return "";
  if(a.kind==="preset") return "e"+b64url(a.emoji);
  const src=a.shareSrc||a.src;
  if(!/^data:image\/(jpeg|webp);base64,/.test(src||"")||src.length>16000) return "";
  return "p"+src.split(",")[1].replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function avatarFromToken(t){
  try{
    t=String(t||""); if(!t||t.length>17000) return null;
    if(t[0]==="e"){ const e=unb64url(t.slice(1));
      return AVATAR_PRESETS.some(([x])=>x===e)?{kind:"preset",emoji:e}:null; }
    if(t[0]==="p"){ const b=t.slice(1).replace(/-/g,"+").replace(/_/g,"/");
      const a={kind:"photo",src:"data:image/jpeg;base64,"+b};
      return validAvatar(a)?a:null; }
  }catch{}
  return null;
}
function timeGreeting(d){
  const h=(d||new Date()).getHours(); /* the USER's own local time */
  if(h>=5&&h<12) return "صباح الخير";
  if(h>=12&&h<17) return "طاب نهارك";
  if(h>=17&&h<23) return "مساء الخير";
  return "ليلة سعيدة";
}

/* v99 (Ahmad 21:29): pressing «شاهدته»/«أضفه»/«ليس لي»/«إزالة»
   felt like a page refresh that threw him back to where he started.
   Root causes: every action rebuilt #app, horizontal rows lost
   their scrollLeft, and the side-view body lost its scrollTop.
   Now the card leaves smoothly in place, then render() restores
   window + side-view + every horizontal row exactly where they
   were, so he stays standing in his place. */
function smoothCardAction(btn,fn,opts={}){
  const card=btn?.closest?.("[data-card-title]");
  if(!card){ fn(); return; }
  if(card.classList.contains("card-leaving")) return;
  const title=card.dataset.cardTitle;
  const container=card.parentElement;
  const index=container?[...container.children].indexOf(card):-1;
  const containerSectionId=card.closest("section")?.id||"";
  const containerHead=container?.previousElementSibling;
  const containerHeadText=containerHead&&/^H[23]$/.test(containerHead.tagName)
    ?containerHead.textContent.trim():"";
  const containerClass=container?container.className:"";
  const cardHtml=card.outerHTML;
  const scrollY0=window.scrollY||0;
  const side0=document.querySelector("#sideViewBody");
  const sideScroll0=side0?side0.scrollTop:0;
  const row=card.closest(".hrow,.list2");
  const rowLeft0=row?row.scrollLeft:0;
  /* v116 (Ahmad 00:49): removal threw him up. Causes: the card
     collapsed its HEIGHT in a grid (document shrank, browser
     clamped/anchored scrollY up), FLIP only moved siblings in X,
     and a stray touchmove from the tap itself disabled the scroll
     restore. Now: fade/scale in place, FLIP both axes, exact
     scrollY restored unconditionally for 600ms. */
  const restoreScroll=()=>{
    if(Math.abs((window.scrollY||0)-scrollY0)>1)
      window.scrollTo({top:scrollY0,behavior:"instant"});
    const side=document.querySelector("#sideViewBody");
    if(side&&Math.abs(side.scrollTop-sideScroll0)>1) side.scrollTop=sideScroll0;
    if(row&&row.isConnected&&Math.abs(row.scrollLeft-rowLeft0)>1)
      row.scrollLeft=rowLeft0;
  };
  const finish=()=>{
    /* FLIP: siblings slide into the freed place, never jump. */
    const siblings=container&&container.isConnected
      ?[...container.children].filter(c=>c!==card&&c.hasAttribute&&c.hasAttribute("data-card-title")):[];
    const before=new Map(siblings.map(c=>{const r=c.getBoundingClientRect();return [c,{x:r.left,y:r.top}];}));
    card.remove();
    siblings.forEach(c=>{
      if(!c.isConnected) return;
      const b0=before.get(c)||{x:0,y:0}, r1=c.getBoundingClientRect();
      const dx=b0.x-r1.left, dy=b0.y-r1.top;
      if((Math.abs(dx)>2||Math.abs(dy)>2)&&!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){
        c.style.transition="none"; c.style.transform=`translate(${dx}px,${dy}px)`;
        requestAnimationFrame(()=>{ c.style.transition="transform .26s ease";
          c.style.transform=""; setTimeout(()=>{ c.style.transition=""; },300); });
      }
    });
    if(opts.removeDuplicates!==false) removeTitleCardsInPlace(title,card);
    cleanupEmptyRows(document);
    /* refill only a row left short/empty — background rebuild
       preserves scroll, and a healthy row is never refreshed */
    if(!container||!container.isConnected
      ||container.querySelectorAll("[data-card-title]").length<6)
      pendingBackgroundRender=true;
    refreshHomesInPlace(card);
    restoreScroll();
    requestAnimationFrame(restoreScroll);
    /* v116: restores must never fight the user's own next scroll —
       first wheel/touch/pointer after the action cancels them. */
    let restoreCancelled=false;
    const cancelRestore=()=>{ restoreCancelled=true; };
    ["wheel","touchmove","pointerdown"].forEach(ev=>
      window.addEventListener(ev,cancelRestore,{passive:true,once:true}));
    [120,320,600].forEach(ms=>setTimeout(()=>{
      if(!restoreCancelled) restoreScroll(); },ms));
    /* Undo restores the very card, in its very place, no jump. */
    if(state.undo&&typeof state.undo.run==="function"&&!state.undo._inPlaceWrapped){
      const origRun=state.undo.run;
      state.undo._inPlaceWrapped=true;
      state.undo.run=()=>{
        inPlaceDepth++;
        try{ origRun(); }finally{ inPlaceDepth--; }
        /* A background render may have rebuilt the row during the
           undo window: re-find the same row (section + heading)
           instead of dropping the restored card on the floor. */
        let home=(container&&container.isConnected)?container:null;
        if(!home&&containerClass){
          const scope=containerSectionId?document.getElementById(containerSectionId):document;
          home=[...(scope||document).querySelectorAll("."+containerClass.trim().split(/\s+/).join("."))]
            .find(el=>!containerHeadText||el.previousElementSibling?.textContent.trim()===containerHeadText)||null;
        }
        if(home&&index>=0){
          const tmp=document.createElement("div"); tmp.innerHTML=cardHtml;
          const back=tmp.firstElementChild;
          if(back){ back.classList.remove("card-leaving","card-collapse");
            back.removeAttribute("style");
            home.insertBefore(back,home.children[index]||null);
            wire(); loadPosters(); }
        }
        refreshHomesInPlace(null);
        restoreScroll();
      };
    }
    const next=container&&container.isConnected
      ?container.children[Math.min(index,container.children.length-1)]:null;
    next?.querySelector?.("button")?.focus?.({preventScroll:true});
  };
  const runAction=()=>{
    inPlaceDepth++;
    try{ fn(); }finally{ inPlaceDepth--; }
    finish();
  };
  if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){ runAction(); return; }
  card.classList.add("card-leaving");
  setTimeout(()=>{
    if(!card.isConnected){ runAction(); return; }
    if(!row){ setTimeout(runAction,140); return; } /* grid: fade only, FLIP does the slide */
    const r=card.getBoundingClientRect();
    card.style.width=r.width+"px"; card.style.minWidth=r.width+"px";
    card.style.maxWidth=r.width+"px"; card.style.flex="0 0 auto";
    card.style.height=r.height+"px";
    requestAnimationFrame(()=>{
      card.classList.add("card-collapse");
      card.style.width="0px"; card.style.minWidth="0px"; card.style.maxWidth="0px";
      card.style.paddingLeft="0px"; card.style.paddingRight="0px";
      card.style.marginLeft="0px"; card.style.marginRight="0px";
      setTimeout(runAction,250);
    });
  },150);
}
/* v99 (Ahmad 21:27): trailer sound kept playing in the background
   after back/exit. Closing a <dialog> only hides it — the YouTube
   iframe inside keeps playing. Kill the iframe on ANY close path:
   × button, Android back (popstate), Escape, opening another
   title, or leaving the page. */
/* v105: closing detail by ×/Escape/remove must consume its history
   entry too — otherwise the NEXT Android back closed the drawer/
   side page underneath (an extra, unexpected step home). */
/* v125 (Ahmad 02:30): proper detail stack — film -> person ->
   film -> back returns person at same scroll -> back returns
   original film exact place. x/Escape/Android-back all pop
   ONE frame; last frame closes. */
let detailStack=[], currentFrame=null;
/* v151 (Ahmad 13:02): leaving to screenshot/share and returning lost
   search + anime page + detail/episodes -> home. Cause: navigation
   lived ONLY in memory/history; Android kills the PWA process in
   background, fresh boot = home. saveOverlayForReload only covered
   drawer/view and only for update reloads. Now the whole stack
   (search query, side view + filters, drawer tab, detail/person
   frames, every scroll) is snapshotted to localStorage on change,
   on hide/pagehide, and restored on boot (24h expiry) with history
   entries rebuilt so Back still walks one step at a time. */
const NAV_KEY="mmz-nav-v151";
let _navLast="";
function _frameSnap(f,scroll){
  if(!f) return null;
  if(f.kind==="person") return {kind:"person",id:f.id,name:f.name,photo:f.photo||null,scroll:scroll??f.scroll??0};
  const m=f.movie||{}; return {kind:"movie",title:m.title,year:m.year||null,type:m.type||"movie",scroll:scroll??f.scroll??0};
}
function saveNavNow(){
  try{
    const d=$("#detail"), body=$("#sideViewBody"), dr=$("#drawer"), inp=$("#titleInput");
    const frames=[...detailStack.map(f=>_frameSnap(f)),...(currentFrame&&detailIsOpen(d)?[_frameSnap(currentFrame,d.scrollTop)]:[])].filter(Boolean);
    const snap={at:Date.now(),homeScroll:window.scrollY||0,
      search:inp?inp.value:"",view:state.view||null,viewScroll:body?body.scrollTop:0,
      genreBrowse:state.genreBrowse||null,statsList:state.statsList||null,viewAll:state.viewAll||null,viewAllCategory:state.viewAllCategory||"all",viewAllLimit:state.pageLimits.viewAll||30,
      animationFilter:state.animationFilter||"all",arabAsianFilter:state.arabAsianFilter||"all",
      drawer:!!state.drawer,drawerTab:state.drawerTab||null,drawerScroll:dr?dr.scrollTop:0,
      frames};
    const empty=!snap.view&&!snap.drawer&&!frames.length&&!snap.search&&snap.homeScroll<40;
    const key=JSON.stringify({...snap,at:0});
    if(key===_navLast) return; _navLast=key;
    if(empty) localStorage.removeItem(NAV_KEY);
    else localStorage.setItem(NAV_KEY,JSON.stringify(snap));
  }catch{}
}
let _navTimer=null;
function saveNavSoon(){ if(_navTimer) return; _navTimer=setTimeout(()=>{_navTimer=null;saveNavNow();},250); }
document.addEventListener("click",saveNavSoon,true);
document.addEventListener("input",saveNavSoon,true);
document.addEventListener("scroll",saveNavSoon,{capture:true,passive:true});
document.addEventListener("visibilitychange",()=>{ if(document.hidden) saveNavNow(); });
window.addEventListener("pagehide",saveNavNow);
setInterval(()=>{ if(document.visibilityState==="visible") saveNavNow(); },1500);
function restoreNav(){
  let snap=null; try{ snap=JSON.parse(localStorage.getItem(NAV_KEY)||"null"); }catch{}
  if(!snap||Date.now()-(snap.at||0)>864e5){ try{localStorage.removeItem(NAV_KEY);}catch{} return false; }
  if(/[?&](u|listdata)=/.test(location.search)) return false; /* shared link wins */
  try{
    if(snap.genreBrowse) state.genreBrowse=snap.genreBrowse;
    if(snap.statsList) state.statsList=snap.statsList;
    if(snap.viewAll){ state.viewAll=snap.viewAll;
      state.viewAllCategory=["all","movie","series","anime"].includes(snap.viewAllCategory)?snap.viewAllCategory:"all";
      if(snap.viewAllLimit) state.pageLimits.viewAll=snap.viewAllLimit; }
    if(snap.animationFilter) state.animationFilter=snap.animationFilter;
    if(snap.arabAsianFilter) state.arabAsianFilter=snap.arabAsianFilter;
    const inp=$("#titleInput");
    if(inp&&snap.search){ inp.value=snap.search; const sc=$("#searchClear"); if(sc) sc.hidden=false; }
    if(snap.homeScroll) window.scrollTo(0,snap.homeScroll);
    if(snap.view&&SIDE_VIEWS[snap.view]){ openView(snap.view,snap.view);
      const b=$("#sideViewBody"); if(b) b.scrollTop=snap.viewScroll||0; }
    if(snap.drawer&&typeof openDrawer==="function"){ openDrawer(snap.drawerTab||"settings",snap.drawerTab||"settings");
      const dr=$("#drawer"); if(dr) dr.scrollTop=snap.drawerScroll||0; }
    const frames=(snap.frames||[]).filter(f=>f&&(f.kind==="person"?f.id:f.title));
    if(frames.length){
      const toFrame=f=>f.kind==="person"?{kind:"person",id:f.id,name:f.name,photo:f.photo||null,scroll:f.scroll||0}
        :{kind:"movie",movie:findMovie(f.title,f.year)||{id:"temp-"+f.title,title:f.title,year:f.year||null,type:f.type||"movie",status:null,rating:null,fav:false,note:"",poster:posterFor(f.title,{year:f.year,type:f.type}),_temp:true},scroll:f.scroll||0};
      detailStack=frames.slice(0,-1).map(toFrame);
      const last=frames[frames.length-1], d=$("#detail");
      frames.forEach(()=>history.pushState({mmzDetail:"restore"},"")); detailPushed=true;
      if(last.kind==="person") openPerson(last.id,last.name,null,last.scroll||0,true,last.photo||null);
      else { const f=toFrame(last); openDetail(f.movie,true); }
      const fixScroll=()=>{ if(detailIsOpen(d)) d.scrollTop=last.scroll||0; };
      requestAnimationFrame(fixScroll); setTimeout(fixScroll,350); setTimeout(fixScroll,1100);
    }
    _navLast=""; saveNavSoon();
    return true;
  }catch(e){ console.error(e); return false; }
}
function closeDetailUser(d){
  if(!detailIsOpen(d)) return;
  if(detailPushed||detailStack.length){ history.back(); }
  else { currentFrame=null; closeDetailDialog(d); }
}
function detailBackInternal(){
  const d=$("#detail"); stopTrailer();
  const prev=detailStack.pop();
  if(!prev){ currentFrame=null; detailPushed=false; closeDetailDialog(d); saveNavSoon(); return; }
  if(prev.kind==="person"){ openPerson(prev.id,prev.name,null,prev.scroll,true); }
  else { openDetail(prev.movie,true); requestAnimationFrame(()=>{ d.scrollTop=prev.scroll||0; }); }
  saveNavSoon();
}
function stopTrailer(){
  const d=document.querySelector("#detail"); if(!d) return;
  d.querySelectorAll("#dTrailer iframe").forEach(f=>{
    try{ f.src="about:blank"; }catch{}
    f.remove();
  });
}
/* v101 (Ahmad 22:01-22:02): a friend's first open was slow, the page
   would not load. Causes: blank page until 453KB of JS parsed, a
   render-blocking Google Fonts stylesheet, then ONE synchronous
   build of every section (discovery rows + coming + mood + watched
   60 + library 60) plus poster/ratings/download background work all
   competing at once. Now: instant shell in index.html, fonts load
   without blocking, header+search paint first and the heavy
   sections fill in one per frame, background work waits for idle. */
let bootSectionsPending=true, bootFillScheduled=false;
const BOOT_SECTIONS=[["discovery",()=>discoverySection()],["trending",()=>trendingSection()],["boxoffice",()=>boxOfficeSection()],["coming",()=>comingSoonSection()],["news",()=>newsSection()],["awards",()=>awardsSection()],["onday",()=>onThisDaySection()],
  ["upnext",()=>upNextSection()],["mood",()=>moodSection()],
  ["watched",()=>watchedSection()],["library",()=>librarySection()]];
const bootPlaceholders=()=>BOOT_SECTIONS.map(([k])=>
  `<div data-defer-section="${k}"${{discovery:' id="discover"',trending:' id="trending"',boxoffice:' id="boxoffice"',coming:' id="coming"',news:' id="news"',awards:' id="awards"',onday:' id="onday"',mood:' id="mood"',watched:' id="watched"',library:' id="library"'}[k]||""} aria-hidden="true"></div>`).join("");
/* v140 freeze audit: background scans (posters 1162 titles, ratings
   universe, DOM rect walks) ran as ONE synchronous task each and
   competed with scroll/taps on a weak phone = visible freeze.
   yieldFrame + chunked loops + an interaction clock: background work
   pauses while the user is scrolling/touching, resumes when idle. */
const yieldFrame=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
let mmzLastInteractAt=0;
try{ ["pointerdown","touchmove","wheel","keydown"].forEach(ev=>
  document.addEventListener(ev,()=>{mmzLastInteractAt=Date.now();},{passive:true,capture:true}));
  document.addEventListener("scroll",()=>{mmzLastInteractAt=Date.now();},{passive:true,capture:true}); }catch{}
const userBusy=()=>Date.now()-mmzLastInteractAt<1200;
const idleLater=(fn,timeout)=>{ if(window.requestIdleCallback) requestIdleCallback(fn,{timeout:timeout||3000});
  else setTimeout(fn,Math.min(timeout||3000,1200)); };
function fillBootSections(){
  if(bootFillScheduled||!bootSectionsPending) return;
  bootFillScheduled=true;
  const queue=[...BOOT_SECTIONS];
  let sweeps=0;
  const step=()=>{
    const next=queue.shift();
    if(!next){
      /* v102: a render() during the fill recreates placeholders for
         sections already filled; the queue has passed them, so they
         stayed EMPTY forever (fresh-user test: 5 of 6 sections
         blank). Sweep: refill any placeholder still in the DOM. */
      const left=BOOT_SECTIONS.filter(([k])=>document.querySelector(`[data-defer-section="${k}"]`));
      if(left.length&&sweeps++<6){ queue.push(...left); requestAnimationFrame(()=>setTimeout(step,0)); return; }
      bootSectionsPending=false; bootFillScheduled=false;
      const appEl2=document.querySelector("#app"); if(appEl2) appEl2.style.minHeight="";
      idleLater(()=>loadPosters(),2500); return; }
    const [key,fn]=next, slot=document.querySelector(`[data-defer-section="${key}"]`);
    if(slot){ try{ slot.outerHTML=fn(); const fresh=document.getElementById({discovery:"discover",trending:"trending",boxoffice:"boxoffice",coming:"coming",news:"news",awards:"awards",onday:"onday",mood:"mood",watched:"watched",library:"library"}[key]||""); wire(fresh||document); }catch(e){ mmzDiag("boot-section:"+key,e); slot.remove(); } }
    requestAnimationFrame(()=>setTimeout(step,0)); // yield: paint + input between sections
  };
  requestAnimationFrame(()=>setTimeout(step,0));
}
/* v133: one broken section must never take the whole page down. */
function safeSection(name,fn){ try{ return fn()||""; }catch(e){ mmzDiag("section:"+name,e);
  return `<section class="card"><p class="dim">تعذّر عرض هذا القسم الآن، وبقية التطبيق يعمل. <button type="button" class="btn" onclick="location.reload()">أعد التحميل</button></p></section>`; } }
function render(){
  /* v104: a render during the v101 deferred boot fill used to throw
     away already-filled sections and recreate empty placeholders —
     height collapse + scroll jump + flicker. Any render after the
     first finishes the boot synchronously instead. */
  if(bootSectionsPending&&document.querySelector("#app .topbar"))
    bootSectionsPending=false;
  posterEagerBudget=4; /* v164: 4 high-priority posters, not 8 competing on weak 4G */ /* v106: indexes key on dataVersion — render must not throw them away */
  /* v79: background renders (RT/LB fill, posters, toast) must never
     steal focus / close the keyboard while typing. Capture the
     focused field and restore it synchronously after re-render. */
  const ae=document.activeElement;
  const focusSave=(ae&&ae.id&&/INPUT|TEXTAREA/.test(ae.tagName))
    ?{id:ae.id,value:ae.value,start:ae.selectionStart,end:ae.selectionEnd}:null;
  const prevScrollY=window.scrollY||0;
  const prevDrawer=$("#drawer"), prevDrawerScroll=prevDrawer?prevDrawer.scrollTop:0;
  /* v105 (Ahmad 23:11): «لما بدخل في الاعدادات وب scroll down
     الاعدادات بتتقفل وبيطلع الصفحة الرئيسية». Every render()
     rebuilt #app, so the open drawer node was destroyed and
     recreated (transform transition restart, scroll momentum and
     the in-flight touch gesture lost; a background render during
     the drag could leave the release click on the backdrop).
     Preserve the live overlay nodes across renders — update their
     content only when it actually changed — and preserve every
     typed field value, not only the focused one. */
  const prevDrawerNode=state.drawer?prevDrawer:null;
  const prevBackdropNode=state.drawer?$("#drawerBackdrop"):null;
  const prevSideNode=state.view?$("#sideView"):null;
  const prevWhereNode=state.where?document.querySelector(".where-sheet:not(.show-sheet)"):null;
  const prevShowNode=state.show?document.querySelector(".show-sheet"):null;
  const fieldSave=new Map();
  document.querySelectorAll("#app input,#app textarea,#app select").forEach(el=>{
    const k=el.id||((el.form?.dataset?.acctForm||"")+"|"+(el.name||""));
    if(k) fieldSave.set(k,el.type==="checkbox"?el.checked:el.value); });
  const prevSide=$("#sideViewBody"), prevSideScroll=prevSide?prevSide.scrollTop:0;
  const rowKey=r=>{ const sec=r.closest("section");
    const head=r.previousElementSibling;
    return (sec?.id||"")+"|"+(head?head.textContent.trim().slice(0,60):""); };
  const prevRows=new Map([...document.querySelectorAll(".hrow")].map(r=>[rowKey(r),r.scrollLeft]));
  const appEl=$("#app"), prevAppH=appEl?appEl.offsetHeight:0;
  const watched=state.movies.filter(m=>m.status==="watched");
  const rated=state.movies.filter(m=>m.rating);
  const avg=rated.length?(rated.reduce((a,m)=>a+m.rating,0)/rated.length).toFixed(1):"—";
  const pending=state.sync.filter(i=>i.status==="pending");
  document.body.classList.toggle("drawer-open",!!state.drawer||!!state.view);
  /* v104: hold document height across the rebuild so scroll can
     never clamp while deferred sections/posters settle. */
  if(appEl&&prevAppH) appEl.style.minHeight=prevAppH+"px";
  $("#app").innerHTML=`
  <div class="topbar">
    <button type="button" class="top-home" id="topHomeBtn" aria-label="MMZ — العودة إلى الأعلى" title="MMZ">${logoHtml("top-logo",44)}</button>
    <div class="top-greet">${validAvatar(state.profileAvatar)?avatarHtml(state.profileAvatar,state.profileName,34):""}<span class="top-greet-text">${timeGreeting()}${state.profileName?` يا <bdi>${esc(state.profileName)}</bdi>`:""} 👋</span></div>
    <button type="button" class="btn top-gear" data-open-drawer="settings" aria-haspopup="dialog" aria-label="الإعدادات والحسابات والمزامنة" title="الإعدادات والحسابات والمزامنة">${setIcon("gear")}${pending.length&&state.showSyncBadge?`<span class="pill-badge" aria-label="${pending.length} مزامنة معلّقة">${pending.length}</span>`:""}</button>
  </div>
  <header>
    <div class="greeting-row"><button type="button" class="random-pick" id="randomPickBtn" aria-label="اختر لي عنوانًا على ذوقي" title="اختر لي عنوانًا على ذوقي">${diceIcon()}<span class="rp-label">اختر لي</span></button><h1 dir="rtl">ما فيلم الليلة؟ 🎬</h1></div>
    <div class="quick-row">${topShortcuts()}</div>
    ${!state.profileName&&!state.namePromptDismissed?`<form class="notice name-prompt" id="namePromptForm"><label for="namePromptInput"><b>ما اسمك؟</b> <span class="dim">سيظهر في تحية الشريط العلوي، ويمكنك تغييره لاحقًا من الإعدادات ⚙.</span></label><div class="name-row"><input id="namePromptInput" maxlength="40" autocomplete="name" placeholder="اسمك"><button class="btn btn-accent" type="submit">حفظ الاسم</button><button class="btn" type="button" id="namePromptDismiss">لاحقًا</button></div></form>`:""}
    <div class="stats stats-4" role="group" aria-label="إحصائيات سريعة">
      <button type="button" class="stat" data-stat-nav="watched" aria-label="شاهدته: ${watchedCount()} — انتقل إلى خانة شاهدته">${statIcon("eye")}<b>${watchedCount()}</b><span>شاهدته</span></button>
      <button type="button" class="stat" data-stat-nav="want" aria-label="في القائمة: ${state.movies.length-watched.length} — انتقل إلى قائمة المشاهدة">${statIcon("list")}<b>${state.movies.length-watched.length}</b><span>في القائمة</span></button>
      <button type="button" class="stat" data-stat-nav="profile" aria-label="متوسط تقييمي: ${avg} — افتح إعدادات الملف الشخصي">${statIcon("star")}<b>${avg}</b><span>متوسط تقييمي</span></button>
      <button type="button" class="stat" data-stat-nav="rated" aria-label="قيّمتها: ${rated.length} — افتح العناوين التي قيّمتها">${statIcon("starFill")}<b>${rated.length}</b><span>قيّمتها</span></button>
    </div>
    <nav class="nav" aria-label="تنقل سريع">
      <a href="#mood">${navIcon("tonight")}ترشيحات الليلة</a><a href="#discover">${navIcon("discover")}اكتشف</a><a href="#coming">${navIcon("releases")}صدر حديثًا وقادم</a><button type="button" class="navchip" data-view="calendar" aria-haspopup="dialog">${navIcon("calendar")}تقويمي</button><button type="button" class="navchip" data-view="diary" aria-haspopup="dialog">${navIcon("diary")}يومياتي</button><button type="button" class="navchip" data-view="lists" aria-haspopup="dialog">${navIcon("lists")}قوائمي</button><button type="button" class="navchip" data-view="follow" aria-haspopup="dialog">${navIcon("follow")}المتابعة</button><button type="button" class="navchip" data-view="arabAsian" aria-haspopup="dialog">${navIcon("globe")}العربية والآسيوية</button><button type="button" class="navchip" data-view="animation" aria-haspopup="dialog">${navIcon("palette")}الأنيميشن</button>
    </nav>
    <div class="entry-pair entry-six"><button type="button" class="watch-now-entry" data-view="watching" aria-haspopup="dialog">${navIcon("play")}أتابع حاليًا${watchingItems().length?` (${watchingItems().length})`:""}</button><button type="button" class="watch-now-entry" data-view-all="trendingAll" data-view-all-title="الأكثر رواجًا الآن" aria-haspopup="dialog">${flameIcon()}الأكثر رواجًا</button><button type="button" class="watch-now-entry" data-view-all="newsAll" data-view-all-title="نبض الشاشة" aria-haspopup="dialog">${navIcon("news")}نبض الشاشة</button><button type="button" class="watch-now-entry" data-view-all="awardsAll" data-view-all-title="موسم الجوائز" aria-haspopup="dialog">${navIcon("trophy")}موسم الجوائز</button><button type="button" class="watch-now-entry" data-view-all="boxofficeAll" data-view-all-title="شباك التذاكر" aria-haspopup="dialog">${navIcon("ticket")}شباك التذاكر</button><button type="button" class="watch-now-entry" data-view-all="ondayAll" data-view-all-title="في مثل هذا اليوم" aria-haspopup="dialog">${navIcon("calendar")}في مثل هذا اليوم</button></div>
    ${!isInstalled()&&!state.installBannerDismissed?`<div class="notice install-banner" role="status">
      ${logoHtml("top-logo",36)}
      <span class="install-banner-text"><b>ثبّت <bdi dir="ltr">MMZ</bdi> تطبيقًا على هاتفك</b><small>${installGuide()}</small></span>
      <button type="button" class="btn btn-accent" id="installBannerBtn">تثبيت</button>
      <button type="button" class="btn drawer-close" id="installBannerDismiss" aria-label="أخفِ شريط التثبيت">✕</button>
    </div>`:""}

  </header>
  ${safeSection("add",addSection)}${bootSectionsPending?bootPlaceholders():safeSection("discovery",discoverySection)+safeSection("trending",trendingSection)+safeSection("boxoffice",boxOfficeSection)+safeSection("coming",comingSoonSection)+safeSection("news",newsSection)+safeSection("awards",awardsSection)+safeSection("onday",onThisDaySection)+safeSection("upnext",upNextSection)+safeSection("mood",moodSection)+safeSection("watched",watchedSection)+safeSection("library",librarySection)}${safeSection("side",sideView)}
  <div class="backdrop ${state.drawer?"open":""}" id="drawerBackdrop" ${state.drawer?"":"hidden"}></div>
  <aside class="drawer ${state.drawer?"open":""}" id="drawer" role="dialog" aria-modal="true" aria-label="الإعدادات والحسابات والمزامنة" style="padding-bottom:calc(20px + env(safe-area-inset-bottom) + ${state.kbPad||0}px)" ${state.drawer?"":"hidden"}>${state.drawer?safeSection("drawer",()=>drawerInnerHtml(pending)):""}</aside>${safeSection("where",whereSheet)}${safeSection("show",showSheet)}
  <button type="button" id="toTopBtn" class="to-top" aria-label="العودة إلى الأعلى">↑</button>${safeSection("onboarding",onboardingHtml)}`;
  const transplant=(oldEl,newEl)=>{ if(!oldEl||!newEl||oldEl===newEl) return;
    if(oldEl.innerHTML!==newEl.innerHTML) oldEl.innerHTML=newEl.innerHTML;
    oldEl.className=newEl.className;
    if(newEl.hidden) oldEl.hidden=true; else oldEl.removeAttribute("hidden");
    const st=newEl.getAttribute("style"); if(st) oldEl.setAttribute("style",st);
    newEl.replaceWith(oldEl); };
  transplant(prevDrawerNode,$("#drawer"));
  transplant(prevBackdropNode,$("#drawerBackdrop"));
  transplant(prevSideNode,$("#sideView"));
  transplant(prevWhereNode,document.querySelector(".where-sheet:not(.show-sheet)"));
  transplant(prevShowNode,document.querySelector(".show-sheet"));
  /* v183: a render while a sheet sits over the modal detail dialog
     (e.g. location change inside the sheet) transplants it back
     into #app, under the dialog top layer — move backdrop+sheet
     back inside the dialog, dropping any duplicate backdrop. */
  { const det=$("#detail");
    if(det&&detailIsOpen(det)&&(state.where||state.show)){
      const bdId=state.where?"#whereBackdrop":"#showBackdrop";
      const bd=document.querySelector(bdId);
      const sh=document.querySelector(state.where?".where-sheet:not(.show-sheet)":".show-sheet");
      if(bd&&bd.parentElement!==det) det.appendChild(bd);
      if(sh&&sh.parentElement!==det) det.appendChild(sh);
      document.querySelectorAll(bdId).forEach(el=>{ if(el!==bd) el.remove(); });
    } }
  purgeExcludedCards(); /* v150: preserved side-view node can never keep an excluded card */
  mmzGuard("wire",()=>wire());
  fieldSave.forEach((v,k)=>{ const el=document.getElementById(k)
    ||document.querySelector(`[data-acct-form="${k.split("|")[0]}"] [name="${k.split("|")[1]}"]`);
    if(!el) return;
    if(el.type==="checkbox"){ if(el.checked!==v) el.checked=v; }
    else if(el.value!==v&&document.activeElement!==el) el.value=v; });
  if(bootSectionsPending) fillBootSections(); else loadPosters();
  if(focusSave){ const n=document.getElementById(focusSave.id);
    if(n){ if(n.value!==focusSave.value) n.value=focusSave.value;
      n.focus({preventScroll:true});
      try{n.setSelectionRange(focusSave.start,focusSave.end);}catch{} } } if(!window.__mmzRemindersChecked){ window.__mmzRemindersChecked=true; setTimeout(()=>{ checkReleaseReminders(); checkNewInstallments(); },600); }
  /* Option/chip taps re-render in place: never jump to page bottom. */
  const restoreScrollNow=()=>{
    if(Math.abs((window.scrollY||0)-prevScrollY)>1)
      window.scrollTo({top:prevScrollY,behavior:"instant"});
    const sideBody=$("#sideViewBody");
    if(sideBody&&state.view&&prevSideScroll&&Math.abs(sideBody.scrollTop-prevSideScroll)>1)
      sideBody.scrollTop=prevSideScroll;
    document.querySelectorAll(".hrow").forEach(r=>{
      const v=prevRows.get(rowKey(r));
      if(v&&Math.abs(r.scrollLeft-v)>1) r.scrollLeft=v;
    });
  };
  restoreScrollNow();
  requestAnimationFrame(()=>{ restoreScrollNow();
    if(!bootSectionsPending&&appEl) appEl.style.minHeight=""; });
  setTimeout(()=>{ if(!bootSectionsPending&&appEl) appEl.style.minHeight=""; },900);
  const d=$("#drawer");
  if(d&&state.drawer){
    /* Preserve drawer scroll across re-renders (root cause of the
       «اربط حسابي» jump); scroll to a target only when the drawer was
       just opened to it. */
    d.scrollTop=prevDrawerScroll;
    if(drawerScrollPending){ d.scrollTop=0; drawerScrollPending=false; }
  }
}

let drawerPopping=false, drawerScrollPending=false, acctPopping=false, viewPopping=false, detailPopping=false, detailPushed=false;
/* v20 side pages: calendar/feed/diary/profile live off the main page,
   rendered on demand in a full-screen view. Back = one step to main. */
const SIDE_VIEWS={
  calendar:{title:"تقويم إصداراتي 📅",body:()=>calendarSection()},
  diary:{title:"يومياتي 📔",body:()=>diarySection()},
  follow:{title:"المتابعة 👥",body:()=>followSection()},
  lists:{title:"قوائمي 📚",body:()=>listsSection()},
  arabAsian:{title:"السينما العربية والآسيوية 🌏",body:()=>arabAsianSection()},
  animation:{title:"الأنيميشن 🎨",body:()=>animationSection()},
  watching:{title:"أتابع حاليًا",body:()=>watchingSection()},
  genre:{title:()=>state.genreBrowse?`عناوين ${state.genreBrowse.label}`:"التصنيف",body:()=>genreSection()},
  viewAll:{title:()=>state.viewAll?state.viewAll.title:"عرض الكل",body:()=>viewAllSection()},
  stats:{title:()=>state.statsList?state.statsList.title:"قائمتي",body:()=>statsListSection()},
};
/* v170 header bidi: «لأنك منحت Memories of Murder 9 ⭐» reordered
   and split across lines. Latin runs are isolated in <bdi>, the
   rating+star stay glued, Arabic order is never rearranged. */
const headTitleHtml=t=>esc(t)
  .replace(/([A-Za-z][A-Za-z0-9'’&.:-]*(?: [A-Za-z0-9'’&.:-]*[A-Za-z][A-Za-z0-9'’&.:-]*)*)/g,'<bdi dir="ltr">$1</bdi>')
  .replace(/(\d+)\s+(⭐|★)/g,'<span dir="ltr" style="white-space:nowrap">$1&nbsp;$2</span>');
function sideView(){
  const v=state.view&&SIDE_VIEWS[state.view];
  if(!v) return "";
  const vTitle=typeof v.title==="function"?v.title():v.title;
  return `<div class="sideview${state.view==="stats"?" statsview":""}" id="sideView" role="dialog" aria-modal="true" aria-label="${esc(vTitle)}">
    <div class="sideview-head">
      <span class="sideview-brand">${logoHtml("top-logo",40)}</span>
      <b>${headTitleHtml(vTitle)}</b>
      <button type="button" class="btn sideview-back" id="viewBack" aria-label="رجوع إلى الرئيسية">رجوع →</button>
    </div>
    <div class="sideview-body" id="sideViewBody">${v.body()}</div>
  </div>`;
}
/* v163: back from any side page («عرض الكل» included) returns to
   the EXACT home place — page scroll and every horizontal row's
   scroll — captured before the side page opens, restored on close. */
let homeReturn=null;
const hrowKey=r=>{ const sec=r.closest("section");
  const head=r.previousElementSibling;
  return (sec?.id||"")+"|"+(head?head.textContent.trim().slice(0,60):""); };
function captureHomeReturn(){
  homeReturn={y:window.scrollY||0,
    rows:new Map([...document.querySelectorAll(".hrow")].map(r=>[hrowKey(r),r.scrollLeft]))};
}
function restoreHomeReturn(){
  if(!homeReturn||state.drawer) return;
  const {y,rows}=homeReturn; homeReturn=null;
  const apply=()=>{
    if(Math.abs((window.scrollY||0)-y)>1) window.scrollTo({top:y,behavior:"instant"});
    document.querySelectorAll(".hrow").forEach(r=>{
      const v=rows.get(hrowKey(r));
      if(v&&Math.abs(r.scrollLeft-v)>1) r.scrollLeft=v; });
  };
  apply(); requestAnimationFrame(apply);
}
function openView(name,opener){
  if(!SIDE_VIEWS[name]) return;
  const wasOpen=!!state.view;
  /* v168 (Ahmad 16:19 «لما بعمل باك بيطلعني من الآب كله»): a side
     page restored after an update/process kill, or opened while a
     stale view flag lingered, could hold NO history entry of its
     own — Android back then left the app instead of closing the
     page. Constant: every overlay opening guarantees its own
     history entry; back always closes exactly one layer. */
  if(wasOpen&&state.view!==name) history.pushState({mmzView:name},"");
  if(!wasOpen) captureHomeReturn();
  state.view=name; state.viewOpener=opener||name;
  if(name==="diary") state.pageLimits.diary=PAGE_SIZE;
  if(name==="calendar") state.pageLimits.calendar=PAGE_SIZE;
  if(!wasOpen) history.pushState({mmzView:name},"");
  /* v106: side page node only — home is never rebuilt to open it. */
  const tmp=document.createElement("div"); tmp.innerHTML=sideView();
  const fresh=tmp.firstElementChild;
  const old=$("#sideView");
  if(old) old.replaceWith(fresh);
  else { const bd=$("#drawerBackdrop"); if(bd) bd.before(fresh); else $("#app").appendChild(fresh); }
  purgeExcludedCards(fresh);
  wire(fresh);
  document.body.classList.add("drawer-open");
  hideToTop();
  const body=$("#sideViewBody"); if(body) body.scrollTop=0;
  idleLater(()=>loadPosters(),600); scheduleRtLb(250); /* v168: ratings for what just opened */
}
function closeView(fromPop){
  if(!state.view) return;
  if(state.view==="stats") state.statsList=null;
  if(state.view==="viewAll") state.viewAll=null;
  state.view=null; state.viewOpener=null;
  const node=$("#sideView"); if(node) node.remove();
  if(!state.drawer) document.body.classList.remove("drawer-open");
  restoreHomeReturn(); /* v163: exact home scroll, one step back */
  if(recsDirty) markRecsDirty();
  if(!fromPop){ viewPopping=true; history.back(); }
}
const DRAWER_TABS=["sync","settings","offline","accounts"];
function drawerInnerHtml(pending){
  pending=pending||state.sync.filter(i=>i.status==="pending");
  return `<div class="drawer-head">
      <b>${setIcon("gear")}الإعدادات والحسابات</b>
      <button type="button" class="btn drawer-close" id="drawerClose" aria-label="أغلق">${setIcon("x")}</button>
    </div>
    <nav class="drawer-nav" role="tablist" aria-label="أقسام الإعدادات والحسابات">
      ${[["sync",setIcon("sync")+"<span>المزامنة</span>"],["settings",setIcon("gear")+"<span>الإعدادات</span>"],["offline",null],["accounts",setIcon("user")+"<span>حساباتي</span>"]].map(([key,label])=>{
        const on=(state.drawerTab||"accounts")===key;
        return `<button type="button" role="tab" id="drawer-tab-${key}" aria-selected="${on}" aria-controls="${key}" tabindex="${on?0:-1}" class="chip drawer-tab${key==="offline"?" io-btn":""}${on?" on":""}" data-drawer-go="${key}"${key==="sync"&&pending.length?` aria-label="المزامنة — ${pending.length} في الانتظار"`:""}>${key==="offline"?`${ICON_EXPORT}<span>دون اتصال</span>`:label}${key==="sync"&&pending.length&&state.showSyncBadge?`<span class="tab-badge" aria-hidden="true">${pending.length}</span>`:""}</button>`;
      }).join("")}
    </nav>
    ${{sync:()=>syncSection(pending),settings:settingsSection,offline:offlineSection,accounts:accountsSection}[state.drawerTab||"accounts"]()}`;
}
/* v106: opening/closing/switching the drawer touches ONLY the drawer
   node — home (11k nodes) is never rebuilt for it. */
let drawerBuiltFor="";
function populateDrawer(preserveScroll){
  const d=$("#drawer"); if(!d) return;
  if(repairPersonTitleEntries()) drawerBuiltFor="";
  const syncSig=state.sync.map(i=>i.status).join(",");
  const key=state.drawerTab+"|"+dataVersion+"|"+(state.editingAccount||"")+"|"+syncSig;
  if(drawerBuiltFor!==key||!d.firstElementChild){
    const st=preserveScroll?d.scrollTop:0;
    d.innerHTML=drawerInnerHtml();
    drawerBuiltFor=key;
    wire(d);
    if(preserveScroll) d.scrollTop=st;
  }
}
function refreshGreetingAvatar(){
  const g=document.querySelector(".top-greet"); if(!g) return;
  const old=g.querySelector(".avatar-img,img");
  const html=validAvatar(state.profileAvatar)?avatarHtml(state.profileAvatar,state.profileName,34):"";
  const tmp=document.createElement("div"); tmp.innerHTML=html;
  if(old) old.replaceWith(...tmp.childNodes);
  else if(tmp.firstChild) g.insertBefore(tmp.firstChild,g.firstChild);
}
function openDrawer(target,opener){
  const wasOpen=state.drawer;
  state.drawer=true; state.drawerTarget=target||null;
  if(DRAWER_TABS.includes(target)) state.drawerTab=target;
  state.drawerOpener=opener||null;
  if(!wasOpen) history.pushState({mmzDrawer:true},"");
  const d=$("#drawer"), bd=$("#drawerBackdrop");
  if(!d){ render(); return; }
  populateDrawer(wasOpen);
  d.hidden=false; d.classList.add("open");
  if(bd){ bd.hidden=false; bd.classList.add("open"); backdropTap(bd,()=>closeDrawer(false)); }
  document.body.classList.add("drawer-open");
  hideToTop();
  if(!wasOpen) d.scrollTop=0;
}
function closeDrawer(fromPop){
  if(!state.drawer) return;
  state.drawer=false; state.drawerTarget=null; state.editingAccount=null;
  const d=$("#drawer"), bd=$("#drawerBackdrop");
  if(d){ d.classList.remove("open"); d.hidden=true; }
  if(bd){ bd.classList.remove("open"); bd.hidden=true; }
  if(!state.view) document.body.classList.remove("drawer-open");
  if(recsDirty) markRecsDirty();
  if(!fromPop){ drawerPopping=true; history.back(); }
}
/* v105: a backdrop closes ONLY on a real tap that starts and ends
   on the backdrop itself — never on a scroll/drag that ends there,
   and never from background work. Same for where/show sheets. */
function backdropTap(el,fn){ if(!el) return; let downOn=false;
  el.onpointerdown=e=>{ downOn=e.target===el; };
  el.onclick=e=>{ const ok=e.detail===0||downOn; downOn=false; if(ok) fn(); }; }
/* v183 (Ahmad 21:44): a sheet opened from the modal detail dialog
   must live INSIDE that dialog — appended to #app it sits under the
   dialog's top layer, invisible and inert. Everywhere else #app. */
function sheetHost(){
  const d=document.querySelector("#detail");
  return (d&&detailIsOpen(d))?d:document.getElementById("app");
}
/* v183 (Ahmad 21:44) GENERAL CONSTANT: while a sheet/drawer is open,
   a tap ANYWHERE outside it closes the topmost layer and is
   swallowed — it must never press whatever sits behind (card,
   button, toast, to-top), on any surface (home, side page, detail,
   drawer). The z-scale above makes the backdrop the usual catcher;
   this capture guard is the guarantee even if some element ever
   stacks above the backdrop again. Drags (>12px) are not taps and
   stay with the drag guard; rate/avatar popups own their wrap. */
let _outsideDown=null;
document.addEventListener("pointerdown",e=>{ _outsideDown={x:e.clientX,y:e.clientY}; },{capture:true,passive:true});
document.addEventListener("click",e=>{
  const t=e.target; if(!t||!t.closest) return;
  if(e.detail>0&&_outsideDown&&Math.hypot(e.clientX-_outsideDown.x,e.clientY-_outsideDown.y)>12) return;
  if(document.querySelector(".avatar-crop-wrap,.rate-pop-wrap")) return;
  if(state.where||state.show){
    if(t.closest(".where-sheet")) return;
    e.preventDefault(); e.stopPropagation();
    if(state.where) closeWhere(false); else closeShow(false);
    return;
  }
  if(state.drawer){
    if(t.closest("#drawer")) return;
    e.preventDefault(); e.stopPropagation();
    closeDrawer(false);
  }
},{capture:true});
let overlayPointerDown=false,lastInteractAt=0,lastScrollAt=0,pendingBackgroundRender=false,pendingUpdateVersion=null;
function modalOpen(){ return !!(window.__mmzRatePop||state.drawer||state.view||state.where||state.show
  ||detailIsOpen(document.querySelector("#detail"))); }
function backgroundRender(){
  /* v150: exclusion purge is instant even when the rebuild must
     wait — a watched/rated card never lingers in an open section. */
  purgeExcludedCards();
  /* v116: never rebuild under a scrolling finger — that was the
     light bounce back up while scrolling down. Wait for stillness. */
  if(modalOpen()||overlayPointerDown||Date.now()-lastScrollAt<900){
    pendingBackgroundRender=true; return; }
  render();
}
document.addEventListener("pointerdown",()=>{ overlayPointerDown=true; lastInteractAt=Date.now(); mmzLastInteractAt=Date.now(); },{capture:true,passive:true});
["pointerup","pointercancel"].forEach(ev=>document.addEventListener(ev,()=>{
  overlayPointerDown=false; lastInteractAt=Date.now(); mmzLastInteractAt=Date.now(); },{capture:true,passive:true}));
document.addEventListener("scroll",()=>{ lastInteractAt=Date.now(); mmzLastInteractAt=Date.now(); lastScrollAt=Date.now(); },{capture:true,passive:true});
setInterval(()=>{
  if(pendingBackgroundRender&&!modalOpen()&&!overlayPointerDown
    &&Date.now()-lastScrollAt>900){
    pendingBackgroundRender=false; render(); }
  if(pendingUpdateVersion&&!modalOpen()&&!state.undo
    &&Date.now()-lastInteractAt>3000&&Date.now()-lastScrollAt>3000
    &&typeof applyPendingUpdate==="function") applyPendingUpdate();
},1000);
/* Direct sign-in card, inline under its account card. One open at a
   time; back closes the card first, then the drawer. Scrolling stays
   inside the drawer container — the page never jumps. */
function scrollDrawerToCard(key){
  const d=$("#drawer"), card=document.getElementById("signin-"+key);
  if(!d||!card) return;
  const top=d.scrollTop+card.getBoundingClientRect().top-d.getBoundingClientRect().top-72;
  if(d.scrollTo)d.scrollTo({top:Math.max(0,top),behavior:"smooth"});else d.scrollTop=Math.max(0,top);
}
function openAcctCard(key){
  if(state.editingAccount===key){ closeAcctCard(false); return; }
  const replacing=!!state.editingAccount;
  state.editingAccount=key; state.drawerTab="accounts";
  if(!state.drawer) openDrawer("accounts","accounts");
  if(!replacing) history.pushState({mmzAcctCard:key},"");
  populateDrawer(true);
  scrollDrawerToCard(key);
  const input=document.querySelector(`[data-acct-form="${key}"] input[name="username"]`);
}
function closeAcctCard(fromPop){
  if(!state.editingAccount) return;
  const key=state.editingAccount;
  state.editingAccount=null;
  populateDrawer(true);
  const btn=document.querySelector(`[data-acct-edit="${key}"]`);
  if(btn) btn.focus({preventScroll:true});
  if(!fromPop){ acctPopping=true; history.back(); }
}
/* Keyboard must not squeeze the drawer: pad its bottom by the keyboard
   height (visualViewport) and keep the sign-in card in view. */
if(window.visualViewport){
  const onVV=()=>{
    const vv=window.visualViewport;
    const kb=Math.max(0,Math.round(window.innerHeight-vv.height-vv.offsetTop));
    if(kb===(state.kbPad||0)) return;
    const kbWas=state.kbPad||0;
    state.kbPad=kb;
    /* v181: Android Back with the keyboard up only closes the
       keyboard — no popstate reaches the page. Ahmad: Back in
       search exits the box completely and clears the word, so a
       keyboard-close while the search box is still focused/armed
       is that Back: exit + clear (history layer consumed inside). */
    if(kb===0&&kbWas>0&&window.__mmzSearchArmed&&window.__mmzExitSearch
      &&document.activeElement&&document.activeElement.id==="titleInput"
      &&document.activeElement.value)
      setTimeout(()=>{ if(window.__mmzSearchArmed) window.__mmzExitSearch(false); },60);
    const d=$("#drawer");
    if(d) d.style.paddingBottom=`calc(20px + env(safe-area-inset-bottom) + ${kb}px)`;
    if(kb>0&&state.editingAccount) scrollDrawerToCard(state.editingAccount);
  };
  window.visualViewport.addEventListener("resize",onVV);
  window.visualViewport.addEventListener("scroll",onVV);
}
window.addEventListener("popstate",()=>{
  if(window.__mmzSearchPopping){ window.__mmzSearchPopping=false; return; }
  if(window.__mmzRatePopping){ window.__mmzRatePopping=false; return; }
  if(window.__mmzRatePop){ closeRatePopup(true); return; }
  if(detailPopping){ detailPopping=false; return; }
  if(viewPopping){ viewPopping=false; return; }
  if(acctPopping){ acctPopping=false; return; }
  if(drawerPopping){ drawerPopping=false; return; }
  /* v183: sheet above detail closes first, one layer per Back. */
  if(state.show){ closeShow(true); return; }
  if(state.where){ closeWhere(true); return; }
  const det=$("#detail"); if(detailIsOpen(det)){ detailBackInternal(); return; }
  if(state.editingAccount){ closeAcctCard(true); return; }
  if(state.view==="stats"){ closeView(true); return; } /* v107: stats list sits above settings */
  if(state.drawer){ closeDrawer(true); return; }
  if(state.view){ closeView(true); return; }
  /* v181 (Ahmad 21:08): Back inside search exits the box completely
     and clears the word — search owns one history layer while armed. */
  if(window.__mmzSearchArmed&&window.__mmzExitSearch){ window.__mmzExitSearch(true); return; }
});
/* v168 back-guard: if the app was restored (update reload / Android
   process kill) directly INTO a side page/drawer/detail, that layer
   may sit on the very first history entry — one Android back exits
   the whole app. Arm a guard entry whenever an overlay is open at
   boot/restore so back closes the layer, never the app. */
function armBackGuard(){
  try{
    if(state.view||state.drawer||detailIsOpen(document.querySelector("#detail")))
      history.pushState({mmzBackGuard:true},"");
  }catch{}
}
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&window.__mmzRatePop){ e.preventDefault(); closeRatePopup(false); }
  else if(e.key==="Escape"&&state.show) closeShow(false);
  else if(e.key==="Escape"&&state.where) closeWhere(false);
  else if(e.key==="Escape"&&detailIsOpen($("#detail"))){ e.preventDefault(); closeDetailUser($("#detail")); }
  else if(e.key==="Escape"&&state.editingAccount) closeAcctCard(false);
  else if(e.key==="Escape"&&state.view==="stats") closeView(false);
  else if(e.key==="Escape"&&state.drawer) closeDrawer(false);
  else if(e.key==="Escape"&&state.view) closeView(false);
  else if(e.key==="Escape"&&window.__mmzSearchArmed&&window.__mmzExitSearch){ e.preventDefault(); window.__mmzExitSearch(false); }
});

function addSection(){ return `
<section class="card search-card" id="add" aria-label="ابحث عن عنوان">
  <div class="search-head"><span class="search-head-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></span><div><h2>ما الذي تبحث عنه الليلة؟</h2><p class="dim">فيلم، مسلسل أو أنمي — اكتب الاسم واختر من الاقتراحات.</p></div></div>
  <form id="addForm">
    <div class="row">
      <div class="suggest-wrap">
        <span class="search-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></span>
        <input id="titleInput" enterkeyhint="search" aria-label="اسم العنوان" role="combobox" aria-expanded="false" aria-controls="suggestList" autocomplete="off" dir="auto" placeholder="ابحث عن فيلم أو مسلسل أو أنمي…">
        <button type="button" id="searchClear" class="search-clear" aria-label="مسح البحث" hidden>✕</button><ul class="suggest" id="suggestList" role="listbox" aria-label="اقتراحات" hidden></ul>
      </div>
    </div>
    <p class="dim search-hint">اضغط العنوان لفتح صفحته، أو <b>+</b> لإضافته إلى قائمتك مباشرة.</p>
    <p class="notice" id="addError" role="alert" hidden></p>
  </form>
</section>`;}

function syncSection(pending){
  /* v113 fastest honest manual apply. IMDb/Letterboxd/Rotten
     Tomatoes grant a static site no write permission/API, and MMZ
     never asks for a password or automates a signed-in session.
     So the queue is grouped, explained up front, and each press of
     «طبّق التالي» opens the exact title/action page; the user then
     marks applied or skips, with progress and undo. */
  const failed=state.sync.filter(i=>i.status==="failed");
  const done=state.sync.filter(i=>["opened","applied","skipped"].includes(i.status));
  const history=done.slice(0,12);
  const linked=linkedRating(), targets=syncTargetKeys();
  const actionGroup=i=>i.action.startsWith("account")?"حسابات"
    :i.action==="rate"||i.action==="rating_remove"?"تقييمات"
    :i.action==="watched"?"شاهدته"
    :"قائمة المشاهدة";
  const row=i=>{
    const svc=i.target?svcByKey(i.target):null;
    const applyUrl=svc?directUrl(i.target,i.title,i.year,entryExt(i),i.type):null;
    const badge=i.status==="applied"?"تم تطبيقه ✓"
      :i.status==="opened"?"فُتح — بانتظار تأكيدك"
      :i.status==="skipped"?"تخطّيته"
      :i.status==="failed"?"تعثّر"
      :!i.target?"بانتظار ربط حساب"
      :!isOnline()?"بانتظار الاتصال"
      :"بانتظار التطبيق";
    const isAcct=i.action.startsWith("account");
    const who=isAcct?(accountDisplay(i.target)||i.title):null;
    const actions=i.status==="pending"
      ?(isAcct
        ?`<a class="chip sync-apply" target="_blank" rel="noopener noreferrer" data-apply-entry="${i.id}" href="${esc(safeHref(svc?.home||"#"))}" aria-label="افتح ${esc(svc?.name||i.title)}">افتح ${svcRef(i.target)} ↗</a>`
        :svc?`<a class="chip sync-apply" target="_blank" rel="noopener noreferrer" data-apply-entry="${i.id}" href="${esc(safeHref(applyUrl))}" aria-label="طبّق على ${esc(svc.name)}: ${esc(i.title)}">طبّق الآن ⚡</a>`
        :`<button type="button" class="btn btn-accent" data-link-service="imdb">اربط حسابًا أولًا</button>`)
        +`<button type="button" class="btn" data-sync-done="${i.id}">تم تطبيقه ✓</button><button type="button" class="btn" data-sync-skip="${i.id}">تخطَّ</button>`
      :i.status==="opened"
        ?`<button type="button" class="btn btn-accent" data-sync-done="${i.id}">تم تطبيقه ✓</button><button type="button" class="btn" data-sync-skip="${i.id}">تخطَّ</button><button type="button" class="btn" data-requeue="${i.id}">تراجع ↩</button>`
        :`<button type="button" class="btn" data-requeue="${i.id}">تراجع ↩</button>`;
    return `<li class="sync-row sync-entry${i.status==="opened"?" opened":""}">
    <span class="badge svc-badge"${i.status==="applied"||i.status==="opened"?' style="background:var(--accent);color:var(--on-accent)"':i.status==="failed"?' style="background:var(--crimson);color:#fff"':""}>${i.target?brandIcon(i.target):""}${badge}</span>
    <span class="sync-entry-main"><b>${syncLabel(i)}</b>
    ${isAcct
      ?(who&&who.toLowerCase()!==(svc?.name||"").toLowerCase()?`<span dir="ltr">${esc(who)}</span>`:"")
      :`<span class="font-display sync-entry-title" dir="ltr"><bdi>${esc(i.title)}</bdi>${i.year?` (${i.year})`:""}</span>`}</span>
    <span class="sync-entry-actions">${actions}</span>
  </li>`;};
  const targetChips=linked.length?`<div class="sync-targets">
      <b>المزامنة على:</b>
      ${linked.map(x=>{const u=accountDisplay(x.key),on=targets.includes(x.key);return `<button type="button" class="chip${on?" on":""}" data-sync-target="${x.key}" aria-pressed="${on}" title="${esc(x.name)}">${brandIcon(x.key)}${on?"✓ ":""}${u?`<bdi dir="ltr">${esc(u)}</bdi>`:esc(x.name)}</button>`;}).join("")}
    </div>`
    :`<div class="notice" style="margin-top:10px"><p style="margin:0 0 10px">لم تربط حساب تقييم بعد — اربط واحدًا لتتم المزامنة عليه:</p>
      <div class="link-grid">${QUICK.map(([k,l])=>`<button type="button" class="chip link-chip" data-link-service="${k}" aria-label="اربط حسابك على ${esc(l)}">${brandIcon(k)}<span class="qname"><bdi dir="ltr">${l}</bdi></span><span class="qchain" aria-hidden="true">🔗</span></button>`).join("")}</div></div>`;
  const readyPending=pending.filter(i=>i.target);
  const heldPending=pending.filter(i=>!i.target);
  const status=!pending.length?"لا شيء في الانتظار ✓"
    :!targets.length?`${heldPending.length||pending.length} بانتظار ربط حساب`
    :isOnline()?`${readyPending.length} بانتظار التطبيق`:`${readyPending.length} بانتظار الاتصال`;
  const live=[...failed,...pending];
  const groups=new Map();
  for(const i of live){
    const svcName=i.target?(svcByKey(i.target)?.name||i.target):"دون حساب مرتبط";
    const key=svcName+"|"+actionGroup(i);
    if(!groups.has(key)) groups.set(key,{svcName,action:actionGroup(i),items:[]});
    groups.get(key).items.push(i);
  }
  const totalTracked=pending.length+done.length;
  const settled=done.filter(i=>i.status!=="opened").length;
  const progressPct=totalTracked?Math.round(settled/totalTracked*100):100;
  return `<section class="card" id="sync" role="tabpanel" aria-labelledby="drawer-tab-sync" aria-label="المزامنة">
    <div class="sync-head"><h2>المزامنة</h2><b>${status}</b></div>
    <p class="notice sync-explain">الرقم على الترس هو عدد تغييراتك هنا بانتظار تطبيقها على حسابك. لا يمنح IMDb وLetterboxd وRotten Tomatoes أي موقع صلاحية كتابة مباشرة، ولن نطلب كلمة مرورك أو نتصرّف داخل حسابك. أسرع طريق صادق: اضغط «طبّق التالي» فيفتح صفحة العنوان نفسه هناك، طبّق التغيير، ثم ارجع واضغط «تم تطبيقه» أو «طبّق التالي».</p>
    ${targetChips}
    <div class="sync-progress" role="status" aria-label="تقدّم المزامنة: أُنجز ${settled} من ${totalTracked}، وتبقّى ${pending.length}">
      <span>أُنجز <b dir="ltr">${settled}/${totalTracked}</b> · تبقّى <b>${pending.length}</b></span>
      <span class="bar" aria-hidden="true"><i style="width:${progressPct}%"></i></span>
    </div>
    ${targets.length&&readyPending.length?`<button type="button" class="btn-crimson sync-next" id="syncNow" ${isOnline()?"":"disabled"}>
      ${isOnline()?`طبّق التالي ⚡ (${readyPending.length} متبقٍّ)`:`محفوظ — بانتظار الاتصال (${readyPending.length})`}</button>`:""}
    ${live.length?[...groups.values()].map(g=>`<h3 class="sync-group-title">${brandIcon(g.items[0].target||"imdb")}<bdi dir="ltr">${esc(g.svcName)}</bdi> · ${esc(g.action)} (${g.items.length})</h3><ul class="list sync-list">${g.items.map(row).join("")}</ul>`).join("")
      :`<p class="notice">لا تغييرات في الانتظار. قيّم أو أضف عنوانًا وسيظهر هنا فورًا.</p>`}
    ${history.length?`<details class="how-sync"><summary>السابق (${history.length}) — والتراجع متاح</summary><ul class="list sync-list">${history.map(row).join("")}</ul></details>`:""}
    <details class="how-sync"><summary>خدمات التفويض الرسمي</summary>
      <p class="dim">لدى Trakt وTMDB وAniList وMyAnimeList تفويض رسمي قد يتيح مزامنة مباشرة بعد موافقتك على موقع الخدمة. هذه المزامنة المباشرة غير مفعّلة في MMZ بعد، لذلك لا ندّعي أنها تعمل الآن؛ حتى تُفعَّل تبقى تغييراتها في هذه القائمة كغيرها، ودون كلمة مرور أو رمز هنا أبدًا.</p>
    </details>
  </section>`;
}

let deferredInstall=window.__mmzDeferredInstall||null;
window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); deferredInstall=e; window.__mmzDeferredInstall=e; });
const isInstalled=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true||window.__mmzInstalled===true;
window.addEventListener("appinstalled",()=>{ deferredInstall=null; window.__mmzDeferredInstall=null; window.__mmzInstalled=true; state.installBannerDismissed=true; render(); notify("ثُبّت MMZ تطبيقًا على هاتفك ✓"); });
/* One tap installs: prompt() runs synchronously in the tap handler
   (event captured early in index.html head, before app.js loads).
   Guide only when the browser has not offered a prompt. */
async function promptInstall(){
  const ev=deferredInstall||window.__mmzDeferredInstall;
  if(ev){ deferredInstall=null; window.__mmzDeferredInstall=null;
    try{ ev.prompt(); const c=await ev.userChoice;
      if(c&&c.outcome==="accepted"){ state.installBannerDismissed=true; }
      render(); return; }catch{ /* fall through to guide */ } }
  notify(installGuide());
}
function installGuide(){
  const ua=navigator.userAgent;
  if(isInstalled()) return "MMZ مثبّت لديك تطبيقًا ✓";
  if(/iphone|ipad/i.test(ua)) return "على آيفون اضغط زر المشاركة، ثم اختر إضافة إلى الشاشة الرئيسية.";
  if(/android/i.test(ua)) return "على أندرويد اضغط زر القائمة في المتصفح، ثم اختر تثبيت التطبيق.";
  return "من المتصفح اضغط أيقونة التثبيت في شريط العنوان، ثم اختر تثبيت التطبيق.";
}
function backupInfo(){
  const b=store.get("backup",null);
  return b?.at?`آخر نسخة تلقائية: ${new Date(b.at).toLocaleString("ar-EG-u-nu-latn",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}.`:"تُنشأ أول نسخة تلقائية الآن على الجهاز.";
}
function backupRisk(){
  // Non-nagging: warn only on real risk — lots of data, never exported.
  const exported=store.get("last-export",null);
  if(state.movies.length>=10&&!exported)
    return `<p class="notice" role="status">حماية بياناتك تلقائية وإجبارية على هذا الجهاز (${state.movies.length} عنوانًا) — لا تحتاج الضغط على أي خيار. التصدير أدناه نسخة إضافية اختيارية فقط، تفيدك عند تغيير الجهاز نفسه.</p>`;
  return "";
}
function offlineSection(){
  const dl=state.dl, pct=dl.total?Math.round(dl.done/dl.total*100):0;
  return `<section class="card" id="offline" role="tabpanel" aria-labelledby="drawer-tab-offline" aria-label="التحديث والعمل دون اتصال">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><h2>التحديث والعمل دون اتصال</h2>
    <b style="color:var(--accent)">${navigator.onLine?"متصل":"دون اتصال"}</b></div>
    <p class="dim">بياناتك محفوظة على جهازك وتعمل دون اتصال بعد أول مرة تفتحه . التحديث لحظة بلحظة: يفحص عن نسخة أحدث بمجرد أن تفتحه، وكلما عدت إلى علامة التبويب، وكل دقيقة أثناء فتحه — وإذا توفر جديد حدّث نفسه فورًا دون أن يمسّ بياناتك.</p>
    <div class="sync-row">
      <div style="display:flex;justify-content:space-between;font-size:14px"><b id="dlLabel">${dl.status==="done"?"موارد التطبيق محفوظة للعمل دون اتصال ✓":dl.status==="downloading"?"يحفظ موارد التطبيق…":dl.status==="paused"?"الحفظ متوقف مؤقتًا":"احفظ بياناتك على الجهاز"}</b>
      <span dir="ltr"><b id="dlCount">${dl.done}/${dl.total} · ${pct}%</b></span></div>
      <progress id="dlBar" value="${pct}" max="100" aria-label="تقدم حفظ البيانات" style="margin-top:8px"></progress>
      <div class="row" style="margin-top:8px">
        ${dl.status==="downloading"?`<button type="button" class="btn" id="dlPause">إيقاف مؤقت</button>`
          :`<button type="button" class="btn btn-accent" id="dlStart">${dl.status==="paused"?"استكمل الحفظ":dl.status==="done"?"احفظ من جديد":"احفظ الآن"}</button>`}
        <button type="button" class="btn" id="checkUpdate">افحص التحديث الآن</button>
      </div>
      <p class="dim" id="updateMsg" role="status"></p>
    </div>
    <div class="sync-row" style="margin-top:12px">
      <b>ثبّت MMZ تطبيقًا</b>
      <p class="dim" style="margin:4px 0">${installGuide()}</p>
      ${isInstalled()?"":`<button type="button" class="btn btn-accent" id="installBtn" style="width:100%">📲 تثبيت التطبيق</button>`}
    </div>
    <div class="sync-row" style="margin-top:12px">
      <b>النسخة الاحتياطية</b>
      <p class="dim" style="margin:4px 0">نسخة تلقائية من كل بياناتك (المكتبة، التقييمات، قائمة المشاهدة، الملاحظات، الحسابات المرتبطة، طابور المزامنة) تُحفظ على الجهاز تلقائيًا وإجباريًا مع كل تغيير دون أي خيار تضغطه، ومسح ذاكرة التطبيق أو التحديث لا يمسّ بياناتك أو تخصيصاتك أبدًا، ولو تضررت البيانات استُعيدت منها تلقائيًا.
      ${backupInfo()}</p>
      <div class="row">
        <button type="button" class="btn btn-accent io-btn" id="exportBtn">${ICON_EXPORT}<span>صدّر نسخة احتياطية</span></button>
        <label class="btn io-btn" style="cursor:pointer">${ICON_IMPORT}<span>استيراد / استرجاع</span>
          <input type="file" id="importFile" accept="application/json,.json" hidden aria-label="استيراد نسخة احتياطية"></label>
      </div>
      ${backupRisk()}
    </div>
    ${csvImportHtml()}
  </section>`;
}


/* Verified IMDb ratings for recommendation titles (checked 22 Dec 2026
   against IMDb-listing aggregators) + Wikipedia page for the poster.
   Titles absent here show «غير مقيّم بعد» — never an invented number. */
const TITLE_META={
 /* v141 verified on Ahmad's cards 2026-12-23 — embedded so a wiped
    cache can never turn these «—» again */
 "Pluto":{imdb:8.1,rt:100,lb:4.4,wiki:"Pluto (manga)"},
 "Insomniacs After School":{imdb:7.9,lb:3.8,wiki:"Insomniacs After School"}, /* v153 verified 2026-12-23: IMDb 7.9, Letterboxd 3.8; no verified RT score */
 "Brooklyn Nine-Nine":{imdb:8.4,rt:95,wiki:"Brooklyn Nine-Nine"},
 "Catch-22":{imdb:7.7,rt:84,lb:3.8,wiki:"Catch-22 (miniseries)"},
 "Defending Jacob":{imdb:7.7,rt:70,lb:3.8,wiki:"Defending Jacob (miniseries)"},
 "The Secret of Kells":{imdb:7.5,rt:90,lb:3.9},"Little Women":{imdb:7.7,rt:95,lb:4.2},
 "The Grand Budapest Hotel":{rt:92,lb:4.2,imdb:8.1,wiki:"The Grand Budapest Hotel"},
 "Coco":{rt:97,lb:4.1,imdb:8.4,wiki:"Coco (2017 film)"},
 "Spy x Family":{rt:100,imdb:8.2,wiki:"Spy × Family"},
 "Severance":{rt:95,imdb:8.6,wiki:"Severance (TV series)"},
 "Prisoners":{rt:82,lb:4.3,imdb:8.2,wiki:"Prisoners (2013 film)"},
 "Monster":{lb:4.7,imdb:8.8,wiki:"Monster (manga)"},
 "Frieren: Beyond Journey's End":{rt:100,lb:4.6,imdb:8.9,wiki:"Frieren"},
 "Manchester by the Sea":{rt:96,lb:4.1,imdb:7.8,wiki:"Manchester by the Sea (film)"},
 "Kotch":{rt:75,lb:3.2,imdb:6.6,wiki:"Kotch"},
 "Looking for Mr. Goodbar":{rt:67,lb:3.6,imdb:6.7,wiki:"Looking for Mr. Goodbar (film)"},
 "Last Embrace":{rt:58,lb:3.2,imdb:6.0,wiki:"Last Embrace"},
 "Dark":{rt:95,imdb:8.7,wiki:"Dark (TV series)"},
 "Arrival":{rt:94,lb:4.1,imdb:7.9,wiki:"Arrival (film)"},
 "Steins;Gate":{rt:100,lb:4.4,imdb:8.8,wiki:"Steins;Gate"},
 "Amélie":{rt:90,lb:4.2,imdb:8.2,wiki:"Amélie"},
 "Soul":{rt:95,lb:3.9,imdb:8.0,wiki:"Soul (2020 film)"},
 "Laid-Back Camp":{imdb:8.0,wiki:"Laid-Back Camp"},
 "Cure": "يحقق المحقق الياباني تاكابي في سلسلة جرائم قتل غامضة يرتكبها أشخاص عاديون لا يتذكرون دوافعهم، ويقوده الخيط إلى رجل غامض يزرع الإيحاء في عقول ضحاياه.",
 "Ex Machina": "يُختار المبرمج الشاب كاليب لاختبار الروبوتة آفا ذات الذكاء الاصطناعي في منزل مخترعها المنعزل، فينجذب إليها ويشك في نوايا صانعها وحدود وعيها.",
 "Mindhunter": "في أواخر السبعينيات، يقابل عميلا مكتب التحقيقات الفيدرالي هولدن فورد وبيل تنش قتلة متسلسلين مسجونين لفهم عقولهم وبناء علم التنميط الجنائي الحديث.",
 "The Handmaiden": "تُزرع النشالة سوكي خادمةً لدى وريثة يابانية ثرية لخداعها وسرقة ثروتها، لكن انجذابها إليها يقلب خطة المحتال الذي وظّفها رأسًا على عقب.",
 "The Witch":{rt:91,lb:3.8,imdb:6.9,wiki:"The Witch (2015 film)"},
 "True Detective":{rt:78,imdb:8.8,wiki:"True Detective"},
 "Your Name":{rt:98,lb:4.2,imdb:8.4,wiki:"Your Name"},
 "La La Land":{rt:91,lb:4.1,imdb:8.0,wiki:"La La Land"},
 "Love Story":{rt:67,imdb:6.9,wiki:"Love Story (1970 film)"},
 "Vinland Saga":{lb:4.7,imdb:8.9,wiki:"Vinland Saga"},
 "Mad Max: Fury Road":{rt:97,lb:4.2,imdb:8.1,wiki:"Mad Max: Fury Road"},
 "Lawrence of Arabia":{rt:93,lb:4.4,imdb:8.2,wiki:"Lawrence of Arabia"},
 /* v16 strong pool: verified IMDb >= 8.0 (Top-250 class, checked 2026-12-22) */
 "The Shawshank Redemption":{rt:89,lb:4.6,imdb:9.3,wiki:"The Shawshank Redemption"},
 "The Godfather":{rt:97,lb:4.5,imdb:9.2,wiki:"The Godfather"},
 "The Dark Knight":{rt:94,lb:4.5,imdb:9.0,wiki:"The Dark Knight"},
 "12 Angry Men":{rt:100,lb:4.6,imdb:9.0,wiki:"12 Angry Men (1957 film)"},
 "Schindler's List":{rt:98,lb:4.6,imdb:8.9,wiki:"Schindler's List"},
 "The Lord of the Rings: The Return of the King":{rt:94,lb:4.6,imdb:8.9,wiki:"The Lord of the Rings: The Return of the King"},
 "Pulp Fiction":{rt:92,lb:4.2,imdb:8.9,wiki:"Pulp Fiction"},
 "Inception":{rt:86,lb:4.2,imdb:8.8,wiki:"Inception"},
 "Fight Club":{rt:81,lb:4.3,imdb:8.8,wiki:"Fight Club"},
 "Forrest Gump":{rt:75,lb:4.2,imdb:8.8,wiki:"Forrest Gump"},
 "The Matrix":{rt:83,lb:4.2,imdb:8.7,wiki:"The Matrix"},
 "GoodFellas":{rt:93,lb:4.5,imdb:8.7,wiki:"Goodfellas"},
 "Seven Samurai":{rt:100,lb:4.6,imdb:8.6,wiki:"Seven Samurai"},
 "Spirited Away":{rt:96,lb:4.4,imdb:8.6,wiki:"Spirited Away"},
 "Parasite":{rt:99,lb:4.5,imdb:8.5,wiki:"Parasite (2019 film)"},
 "Whiplash":{rt:94,lb:4.4,imdb:8.5,wiki:"Whiplash (2014 film)"},
 "The Prestige":{rt:77,lb:4.3,imdb:8.5,wiki:"The Prestige (film)"},
 "Casablanca":{rt:99,lb:4.3,imdb:8.5,wiki:"Casablanca (film)"},
 "Alien":{rt:93,lb:4.2,imdb:8.5,wiki:"Alien (film)"},
 "Oldboy":{rt:82,lb:4.4,imdb:8.4,wiki:"Oldboy (2003 film)"},
 "Amadeus":{rt:90,lb:4.4,imdb:8.4,wiki:"Amadeus (film)"},
 "Toy Story":{rt:100,lb:4.1,imdb:8.3,wiki:"Toy Story"},
 "Breaking Bad":{rt:96,imdb:9.5,wiki:"Breaking Bad"},
 "Chernobyl":{rt:95,lb:4.6,imdb:9.3,wiki:"Chernobyl (miniseries)"},
 "The Wire":{rt:94,imdb:9.3,wiki:"The Wire"},
 "The Sopranos":{rt:92,imdb:9.2,wiki:"The Sopranos"},
 "Better Call Saul":{rt:98,imdb:9.0,wiki:"Better Call Saul"},
 "Fargo":{rt:93,imdb:8.9,wiki:"Fargo (TV series)"},
 "Fullmetal Alchemist: Brotherhood":{rt:100,lb:4.7,imdb:9.1,wiki:"Fullmetal Alchemist: Brotherhood"},
 "Attack on Titan":{rt:96,imdb:9.1,wiki:"Attack on Titan"},
 "Hunter x Hunter":{imdb:9.0,wiki:"Hunter × Hunter (2011 TV series)"},
 "Death Note":{rt:100,lb:4.4,imdb:8.9,wiki:"Death Note"},
 "Cowboy Bebop":{rt:100,lb:4.6,imdb:8.9,wiki:"Cowboy Bebop"},
 "Code Geass":{imdb:8.7,wiki:"Code Geass"},
 "Mob Psycho 100":{rt:92,imdb:8.6,wiki:"Mob Psycho 100"},
 /* v20 missing posters: wiki page + embedded verified poster below */
 "Avengers: Doomsday":{rt:39,lb:2.9,imdb:6.7,wiki:"Avengers: Doomsday"},
 "Dune: Part Three":{rt:78,lb:4.1,imdb:7.8,wiki:"Dune: Part Three"},
 "Ink":{rt:74,lb:3.4,imdb:6.9,wiki:"Ink (2026 film)"},
 "In Waves":{rt:91,lb:3.8,imdb:7.1,wiki:"In Waves (film)"},
 "Ray Gunn":{rt:90,lb:3.8,imdb:7.5,wiki:"Ray Gunn"},
 "The Debut":{rt:91,lb:4.1,imdb:7.7,wiki:"The Debut (2026 film)"},
 "Bad Day":{rt:33,lb:2.4,imdb:5.7,wiki:"Bad Day (2026 film)"},
 /* v123 verified live 2026-12-23 via proxy /ratings-lookup + Letterboxd page (Bad Day 2.41/5) */
 "Frisco King":{rt:50,imdb:7.2,wiki:"Frisco King"},
 "Give Me Some Sugah":{rt:89,lb:3.2,imdb:6.9,wiki:"Give Me Some Sugah"},
 "Ted: The Animated Series":{rt:71,rtKind:"audience",imdb:6.5,wiki:"Ted: The Animated Series"},
 "Unaccustomed Earth":{rt:70,imdb:6.1,wiki:"Unaccustomed Earth"},
 "Violent Night 2":{rt:42,lb:2.7,imdb:6.4,wiki:"Violent Night 2"},
 "La Bola Negra":{rt:87,lb:4.4,imdb:8.0,wiki:"La Bola Negra"},
 "The Man with the Bag":{rt:24,lb:2.3,imdb:5.6,wiki:"The Man with the Bag"},
 "Artificial":{rt:94,lb:3.7,imdb:7.2,wiki:"Artificial (2026 film)"},
 "Behemoth!":{rt:79,lb:3.5,imdb:7.2,wiki:"Behemoth!"},
 "Tender Loving Care":{rt:100,lb:3.9,imdb:7.6,wiki:"Tender Loving Care (2026 film)"},
 "Yellow Letters":{rt:84,wiki:"Yellow Letters"}, /* RT 84% verified 2026-12-23 */
 "Love & War":{imdb:null,wiki:"Love & War (film)"},
 "Wife and Dog":{imdb:null,wiki:"Wife & Dog"},
 /* v38 Arabic/Asian + animation verified ratings (checked 2026-12-22) */
 "Memories of Murder":{rt:95,lb:4.4,imdb:8.1,wiki:"Memories of Murder"},
 "Ran":{imdb:8.2,wiki:"Ran (film)"},
 "المومياء":{rt:93,lb:4.0,imdb:7.8,wiki:"The Night of Counting the Years"},
 "باب الحديد":{rt:100,lb:3.8,imdb:7.5,wiki:"Cairo Station"},
 "الأرض":{lb:4.1,imdb:8.0,wiki:"The Land (1969 film)"},
 "الكيت كات":{lb:4.2,imdb:8.2,wiki:"The Kit Kat"},
 "عمارة يعقوبيان":{rt:100,lb:3.8,imdb:7.5,wiki:"The Yacoubian Building (film)"},
 "الفيل الأزرق":{lb:3.7,imdb:8.0,wiki:"The Blue Elephant"},
 "تراب الماس":{lb:3.9,imdb:7.9,wiki:"Diamond Dust (2018 film)"},
 "كفرناحوم":{rt:89,lb:4.3,imdb:8.4,wiki:"Capernaum (film)"},
 "ذيب":{rt:97,lb:3.7,imdb:7.2,wiki:"Theeb"},
 "عمر":{rt:90,lb:3.8,imdb:7.5,wiki:"Omar (2013 film)"},
 "الجنة الآن":{rt:89,lb:3.9,imdb:7.4,wiki:"Paradise Now"},
 "على كف عفريت":{rt:70,lb:3.8,imdb:7.1,wiki:"Beauty and the Dogs"},
 "يد إلهية":{rt:81,lb:3.7,imdb:6.6,wiki:"Divine Intervention (film)"},
 "بحب السيما":{lb:3.7,imdb:null,wiki:"I Love Cinema"},
 "سهر الليالي":{lb:3.5,imdb:7.1,wiki:"Sleepless Nights (2003 film)"},
 "أسماء":{rt:100,lb:3.9,imdb:8.1,wiki:"أسماء (فلم)"},
 "Tokyo Story":{rt:100,lb:4.4,imdb:8.1,wiki:"Tokyo Story"},
 "Ikiru":{rt:98,lb:4.5,imdb:8.3,wiki:"Ikiru"},
 "Rashomon":{rt:98,lb:4.2,imdb:8.1,wiki:"Rashomon"},
 "Ran":{imdb:8.2,wiki:"Ran (film)"},
 "Shoplifters":{rt:99,lb:4.3,imdb:7.9,wiki:"Shoplifters (film)"},
 "Drive My Car":{rt:97,lb:4.2,imdb:7.5,wiki:"Drive My Car (film)"},
 "Godzilla Minus One":{rt:99,lb:4.1,imdb:7.7,wiki:"Godzilla Minus One"},
 "Memories of Murder":{rt:95,lb:4.4,imdb:8.1,wiki:"Memories of Murder"},
 "Burning":{rt:95,lb:4.0,imdb:7.4,wiki:"Burning (2018 film)"},
 "The Handmaiden":{rt:96,lb:4.4,imdb:8.1,wiki:"The Handmaiden"},
 "I Saw the Devil":{rt:83,lb:4.0,imdb:7.8,wiki:"I Saw the Devil"},
 "Train to Busan":{rt:95,lb:4.0,imdb:7.6,wiki:"Train to Busan"},
 "Decision to Leave":{rt:94,lb:4.0,imdb:7.2,wiki:"Decision to Leave"},
 "In the Mood for Love":{rt:92,lb:4.4,imdb:8.0,wiki:"In the Mood for Love"},
 "Crouching Tiger, Hidden Dragon":{rt:96,lb:4.1,imdb:7.8,wiki:"Crouching Tiger, Hidden Dragon"},
 "Hero":{rt:94,lb:4.0,imdb:7.9,wiki:"Hero (2002 film)"},
 "Farewell My Concubine":{rt:90,lb:4.4,imdb:8.1,wiki:"Farewell My Concubine (film)"},
 "Chungking Express":{rt:89,lb:4.3,imdb:7.9,wiki:"Chungking Express"},
 "Raise the Red Lantern":{rt:98,lb:4.4,imdb:8.1,wiki:"Raise the Red Lantern"},
 "3 Idiots":{rt:94,lb:4.2,imdb:8.4,wiki:"3 Idiots"},
 "Dangal":{rt:89,lb:4.0,imdb:8.3,wiki:"Dangal (2016 film)"},
 "Lagaan":{rt:95,lb:3.9,imdb:8.1,wiki:"Lagaan"},
 "Sholay":{rt:95,imdb:8.1,wiki:"Sholay"},
 "Andhadhun":{rt:100,lb:3.9,imdb:8.2,wiki:"Andhadhun"},
 "Tumbbad":{rt:87,lb:3.7,imdb:8.2,wiki:"Tumbbad"},
 "RRR":{rt:96,lb:4.2,imdb:7.8,wiki:"RRR"},
 "Pather Panchali":{rt:98,lb:4.3,imdb:8.2,wiki:"Pather Panchali"},
 "Winter Sleep":{rt:87,lb:4.2,imdb:8.0,wiki:"Winter Sleep (film)"},
 "Once Upon a Time in Anatolia":{rt:92,lb:4.1,imdb:7.8,wiki:"Once Upon a Time in Anatolia"},
 "Uzak":{rt:87,lb:3.9,imdb:7.5,wiki:"Uzak"},
 "Head-On":{rt:90,lb:4.1,imdb:7.8,wiki:"Head-On (film)"},
 "Mustang":{rt:97,lb:4.2,imdb:7.6,wiki:"Mustang (film)"},
 "The Wild Pear Tree":{rt:94,lb:4.0,imdb:8.0,wiki:"The Wild Pear Tree"},
 "Ethos":{imdb:8.4,wiki:"Ethos (TV series)"},
 "Persona":{lb:4.3,imdb:8.9,wiki:"Şahsiyet"},
 "Magnificent Century":{imdb:7.1,wiki:"Muhteşem Yüzyıl"},
 "Resurrection Ertugrul":{imdb:7.9,wiki:"Diriliş: Ertuğrul"},
 "Up":{rt:98,imdb:8.3,wiki:"Up (2009 film)"},
 "Spider-Man: Into the Spider-Verse":{rt:97,lb:4.4,imdb:8.4,wiki:"Spider-Man: Into the Spider-Verse"},
 "Inside Out":{rt:98,lb:3.8,imdb:8.1,wiki:"Inside Out"},
 "WALL-E":{rt:95,lb:4.2,imdb:8.4,wiki:"WALL-E"},
 "Ratatouille":{rt:96,lb:4.2,imdb:8.1,wiki:"Ratatouille (film)"},
 "Finding Nemo":{rt:99,lb:4.0,imdb:8.2,wiki:"Finding Nemo"},
 "Shrek":{rt:89,lb:4.1,imdb:7.9,wiki:"Shrek"},
 "The Lion King":{rt:92,lb:4.2,imdb:8.5,wiki:"The Lion King"},
 "How to Train Your Dragon":{rt:99,lb:4.1,imdb:8.1,wiki:"How to Train Your Dragon (2010 film)"},
 "Princess Mononoke":{rt:94,lb:4.4,imdb:8.3,wiki:"Princess Mononoke"},
 "Grave of the Fireflies":{rt:100,lb:4.5,imdb:8.5,wiki:"Grave of the Fireflies"},
 "Akira":{rt:88,lb:4.3,imdb:8.0,wiki:"Akira (1988 film)"},
 "Perfect Blue":{rt:88,lb:4.4,imdb:8.0,wiki:"Perfect Blue"},
 "Klaus":{rt:95,lb:4.2,imdb:8.2,wiki:"Klaus"},
 "Song of the Sea":{rt:99,lb:4.3,imdb:8.0,wiki:"Song of the Sea"},
 "Coraline":{rt:91,lb:4.1,imdb:7.8,wiki:"Coraline"},
 "Spider-Man: Across the Spider-Verse":{rt:95,lb:4.4,imdb:8.5,wiki:"Spider-Man: Across the Spider-Verse"},
 "Avatar: The Last Airbender":{rt:100,imdb:9.3,wiki:"Avatar: The Last Airbender"},
 "Arcane":{rt:100,imdb:9.0,wiki:"Arcane"},
 "BoJack Horseman":{rt:93,imdb:8.8,wiki:"BoJack Horseman"},
 "Gravity Falls":{rt:100,imdb:8.9,wiki:"Gravity Falls"},
 "Batman: The Animated Series":{rt:100,imdb:9.0,wiki:"Batman: The Animated Series"},
 "Bluey":{imdb:9.2,wiki:"Bluey"},
 "Adventure Time":{imdb:8.7,wiki:"Adventure Time"},
 "Over the Garden Wall":{rt:94,imdb:8.7,wiki:"Over the Garden Wall"},
 "Howl's Moving Castle":{rt:87,lb:4.4,imdb:8.2,wiki:"Howl's Moving Castle"},
 "My Neighbor Totoro":{rt:94,lb:4.2,imdb:8.1,wiki:"My Neighbor Totoro"},
 "A Silent Voice":{rt:95,lb:4.2,imdb:8.2,wiki:"A Silent Voice"},
 "Weathering with You":{rt:92,lb:3.7,imdb:7.5,wiki:"Weathering with You"},
 "Suzume":{rt:96,lb:3.8,imdb:7.6,wiki:"Suzume"},
 "Ghost in the Shell":{rt:97,lb:4.1,imdb:7.9,wiki:"Ghost in the Shell"},
 "Paprika":{rt:88,lb:4.1,imdb:7.7,wiki:"Paprika"},
 "Millennium Actress":{rt:93,lb:4.2,imdb:7.8,wiki:"Millennium Actress"},
 "Tokyo Godfathers":{rt:92,lb:4.3,imdb:7.8,wiki:"Tokyo Godfathers"},
 "The Tale of the Princess Kaguya":{rt:100,lb:4.3,imdb:8.0,wiki:"The Tale of the Princess Kaguya"},
 "The Boy and the Heron":{rt:96,lb:3.9,imdb:7.3,wiki:"The Boy and the Heron"},
 "Look Back":{rt:100,lb:4.3,imdb:7.8,wiki:"Look Back"},
 "Neon Genesis Evangelion":{rt:100,imdb:8.5,wiki:"Neon Genesis Evangelion"},
 "Berserk":{imdb:8.8,wiki:"Berserk"},
 "Legend of the Galactic Heroes":{imdb:9.0,wiki:"Legend of the Galactic Heroes"},
 "Demon Slayer: Kimetsu no Yaiba":{rt:100,imdb:8.5,wiki:"Demon Slayer: Kimetsu no Yaiba"},
 "Jujutsu Kaisen":{rt:87,imdb:8.5,wiki:"Jujutsu Kaisen"},
 "Chainsaw Man":{rt:97,imdb:8.3,wiki:"Chainsaw Man"},
 "The Apothecary Diaries":{imdb:8.6,wiki:"The Apothecary Diaries"},
};
const POSTERS={
 "Panic Carefully": "https://m.media-amazon.com/images/M/MV5BYTMzNmZiYmMtZTY4Zi00NjFiLWJkYzEtODZjY2Q2NGVlZTkxXkEyXkFqcGc@._V1_.jpg",
 "The Grand Budapest Hotel": "https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
 "Coco": "https://image.tmdb.org/t/p/w500/6Ryitt95xrO8KXuqRGm1fUuNwqF.jpg",
 "Spy x Family": "https://image.tmdb.org/t/p/w500/7NAvPYPAu7MeHwP8E9sn81PqsRh.jpg",
 "Prisoners": "https://image.tmdb.org/t/p/w500/uhviyknTT5cEQXbn6vWIqfM4vGm.jpg",
 "Monster": "https://image.tmdb.org/t/p/w500/n5XNKXnoXpoXyfiCtXHOf8q8PFM.jpg",
 "Frieren: Beyond Journey's End": "https://image.tmdb.org/t/p/w500/dqZENchTd7lp5zht7BdlqM7RBhD.jpg",
 "Manchester by the Sea": "https://image.tmdb.org/t/p/w500/o9VXYOuaJxCEKOxbA86xqtwmqYn.jpg",
 "Kotch": "https://image.tmdb.org/t/p/w500/yPyMVlAD8F159i9uIyPgxwnmmLm.jpg",
 "Looking for Mr. Goodbar": "https://image.tmdb.org/t/p/w500/j1qKNKRvDEhnl0PQS26PirNF81v.jpg",
 "Arrival": "https://image.tmdb.org/t/p/w500/pEzNVQfdzYDzVK0XqxERIw2x2se.jpg",
 "Steins;Gate": "https://image.tmdb.org/t/p/w500/cBDp3fzX7HhoPxGvKjDrjIwYWJC.jpg",
 "Amélie": "https://image.tmdb.org/t/p/w500/nSxDa3M9aMvGVLoItzWTepQ5h5d.jpg",
 "Soul": "https://image.tmdb.org/t/p/w500/hm58Jw4Lw8OIeECIq5qyPYhAeRJ.jpg",
 "Laid-Back Camp": "https://image.tmdb.org/t/p/w500/fsTqmos9zikrNJfP0uwFsmuZOh.jpg",
 "The Witch": "https://image.tmdb.org/t/p/w500/zap5hpFCWSvdWSuPGAQyjUv2wAC.jpg",
 "True Detective": "https://image.tmdb.org/t/p/w500/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
 "Your Name": "https://upload.wikimedia.org/wikipedia/en/0/0b/Your_Name_poster.png",
 "La La Land": "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
 "Love Story": "https://upload.wikimedia.org/wikipedia/en/b/b7/Love_Story_%281970_film%29.jpg",
 "Mad Max: Fury Road": "https://image.tmdb.org/t/p/w500/hA2ple9q4qnwxp3hKVNhroipsir.jpg",
 "Lawrence of Arabia": "https://image.tmdb.org/t/p/w500/AiAm0EtDvyGqNpVoieRw4u65vD1.jpg",
 "Avengers: Doomsday": "https://m.media-amazon.com/images/M/MV5BZmE1ODE1ZTUtNzc4OS00NmFhLTlkMTYtOGE5OThhNTczOGIyXkEyXkFqcGc@._V1_.jpg",
 "Ray Gunn": "https://m.media-amazon.com/images/M/MV5BNzBiOThmMTMtNTM4Zi00MDE2LWEyNmQtZTU0M2Q0NTM1NTU4XkEyXkFqcGc@._V1_.jpg",
 "The Debut": "https://m.media-amazon.com/images/M/MV5BNDZmOTRkMTgtYzUwOC00NDlhLWJkNmUtOTk5ZjJhYWZlNmFjXkEyXkFqcGc@._V1_.jpg",
 "Bad Day": "https://m.media-amazon.com/images/M/MV5BOGJhZjdjYzUtNTk0NS00MDlhLTk5M2QtNjBmODYxMDQ4YWQxXkEyXkFqcGc@._V1_.jpg",
 "Violent Night 2": "https://m.media-amazon.com/images/M/MV5BNWY3ZmRhOTQtZDE4ZS00NmNlLWIwNjgtZTdkY2I4NjRmMjY5XkEyXkFqcGc@._V1_.jpg",
 "La Bola Negra": "https://m.media-amazon.com/images/M/MV5BYTY5NWVlOGYtYWIyYi00OGMwLTk2ZWItYTRlZWU5NDU0ZWYxXkEyXkFqcGc@._V1_.jpg",
 "The Man with the Bag": "https://m.media-amazon.com/images/M/MV5BMmEwZTE2MGMtZmFhZi00ZmJjLWI5YzYtYjg5ODk3M2RjYzhkXkEyXkFqcGc@._V1_.jpg",
 "Dune: Part Three": "https://image.tmdb.org/t/p/w500/d43fvHQsIMa4kpyhKXw0haEJIvI.jpg",
 "Ink": "https://image.tmdb.org/t/p/w500/aZECpoGsveEXtxogaz0GMiyVB6n.jpg",
 "In Waves": "https://image.tmdb.org/t/p/w500/ry9Kj3maM9WllIe9T6C7EnS5kxI.jpg",
 "King": "https://image.tmdb.org/t/p/w500/mCeqj456ZX9ylpdgOfUAdffF8xM.jpg",
 "Werwulf": "https://image.tmdb.org/t/p/w500/jRG1yzGvN0OC0Umon2mzLrFRVll.jpg",
 "Look Back": "https://image.tmdb.org/t/p/w500/sxiJhMNTBRvQgMnB9H4VIVdQfW9.jpg",
 "Children of Blood and Bone": "https://image.tmdb.org/t/p/w500/2Sh2uCJNwlaMxYqBO0Yu8Yd5DeE.jpg",
 "The Rescue": "https://image.tmdb.org/t/p/w500/nb7NUk2fOqeA8FLlRqG2LqKezPW.jpg",
 "Ice Age: Boiling Point": "https://image.tmdb.org/t/p/w500/h90ZGL00jrbCIwRoQJ86xN8Wdov.jpg",
 "Vinland Saga": "https://image.tmdb.org/t/p/w500/vUHlpA5c1NXkds59reY3HMb4Abs.jpg",
 "Severance": "https://image.tmdb.org/t/p/w500/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
 "Dark": "https://image.tmdb.org/t/p/w500/wiiyc3m6HKaQhFBYeuM7ySCNQsG.jpg",
 /* v20: verified HEAD 200 on 2026-12-22 (Wikimedia / official-poster press CDN) */
 "Artificial": "https://image.tmdb.org/t/p/w500/2bz0HPE8OFOqnyvl8sCdVDIg1KX.jpg",
 "Behemoth!": "https://image.tmdb.org/t/p/w500/bcyGYWfcXr0GnXewaE5gkvYy1iQ.jpg",
 "Tender Loving Care": "https://image.tmdb.org/t/p/w500/ritUkpIiQU1IofeQdG4RFMrSu9J.jpg",
 "Love & War": "https://image.tmdb.org/t/p/w500/eNNsYveQyZduWb37KG8WMOlaVgJ.jpg",
 "Wife and Dog": "https://image.tmdb.org/t/p/w500/aRgu6xEsq3T7LcX0t0NzV6O5eYZ.jpg",
 /* v32 embedded posters batch 1 (Wikipedia infobox, verified 2026-12-22) */
 "12 Angry Men": "https://image.tmdb.org/t/p/w500/zhG3vKWyDRaZYoaww1UVAi29T9h.jpg",
 "Alien": "https://image.tmdb.org/t/p/w500/vfrQk5IPloGg1v9Rzbh2Eg3VGyM.jpg",
 "Amadeus": "https://image.tmdb.org/t/p/w500/gQRfiyfGvr1az0quaYyMram3Aqt.jpg",
 "Attack on Titan": "https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg",
 "Better Call Saul": "https://image.tmdb.org/t/p/w500/fC2HDm5t0kHl7mTm7jxMR31b7by.jpg",
 "Breaking Bad": "https://image.tmdb.org/t/p/w500/anFx9aTOOYqgS3v7x3R84Kz67ly.jpg",
 "Casablanca": "https://image.tmdb.org/t/p/w500/lGCEKlJo2CnWydQj7aamY7s1S7Q.jpg",
 "Chernobyl": "https://image.tmdb.org/t/p/w500/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
 "Code Geass": "https://image.tmdb.org/t/p/w500/1cFqtyKUbdo1IurdpkK4tDthUJO.jpg",
 "Cowboy Bebop": "https://image.tmdb.org/t/p/w500/xDiXDfZwC6XYC6fxHI1jl3A3Ill.jpg",
 "Death Note": "https://image.tmdb.org/t/p/w500/tCZFfYTIwrR7n94J6G14Y4hAFU6.jpg",
 "Fargo": "https://image.tmdb.org/t/p/w500/a3VW6khsyUVKrG0GBCWFG3NzWPX.jpg",
 "Fight Club": "https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
 "Forrest Gump": "https://image.tmdb.org/t/p/w500/Cw4hIUIAmSYfK9QfaUW5igp9La.jpg",
 "Fullmetal Alchemist: Brotherhood": "https://image.tmdb.org/t/p/w500/5ZFUEOULaVml7pQuXxhpR2SmVUw.jpg",
 "Game of Thrones": "https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg",
 "Gladiator": "https://image.tmdb.org/t/p/w500/ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg",
 "Gone Girl": "https://image.tmdb.org/t/p/w500/ts996lKsxvjkO2yiYG0ht4qAicO.jpg",
 /* v32 embedded posters batches 2-3 (Wikipedia infobox / TMDB, verified 2026-12-22) */
 "GoodFellas": "https://image.tmdb.org/t/p/w500/9OkCLM73MIU2CrKZbqiT8Ln1wY2.jpg",
 "Hunter x Hunter": "https://image.tmdb.org/t/p/w500/i2EEr2uBvRlAwJ8d8zTG2Y19mIa.jpg",
 "Inception": "https://image.tmdb.org/t/p/w500/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg",
 "Interstellar": "https://image.tmdb.org/t/p/w500/yQvGrMoipbRoddT0ZR8tPoR7NfX.jpg",
 "Last Embrace": "https://image.tmdb.org/t/p/w500/hKhZnaSnQT591plckYcFrr0k5ib.jpg",
 "Memories of Murder": "https://image.tmdb.org/t/p/w500/jcgUjx1QcupGzjntTVlnQ15lHqy.jpg",
 "Mob Psycho 100": "https://image.tmdb.org/t/p/w500/vR7hwaGQ0ySRoq1WobiNRaPs4WO.jpg",
 "Oldboy": "https://image.tmdb.org/t/p/w500/pWDtjs568ZfOTMbURQBYuT4Qxka.jpg",
 "Once Upon a Time in America": "https://image.tmdb.org/t/p/w500/i0enkzsL5dPeneWnjl1fCWm6L7k.jpg",
 "Parasite": "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
 "Paris, Texas": "https://image.tmdb.org/t/p/w500/sP27Qm4THyRZyHjHYMfIDtJP6YE.jpg",
 "Pulp Fiction": "https://image.tmdb.org/t/p/w500/vQWk5YBFWF4bZaofAbv0tShwBvQ.jpg",
 "Ran": "https://image.tmdb.org/t/p/w500/dGgiXMWDcS5aJTBEFu7bmaQPNox.jpg",
 "Schindler's List": "https://image.tmdb.org/t/p/w500/sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg",
 "Seven Samurai": "https://image.tmdb.org/t/p/w500/lOMGc8bnSwQhS4XyE1S99uH8NXf.jpg",
 "Spirited Away": "https://image.tmdb.org/t/p/w500/jUo8cNmU400WtZiJss45HNXlQ2e.jpg",
 "The Dark Knight": "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
 "The Departed": "https://image.tmdb.org/t/p/w500/aqfeqtqnuCk2zCG7QxVkvm7kf1O.jpg",
 "The Godfather": "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
 "The Godfather Part II": "https://image.tmdb.org/t/p/w500/hek3koDUyRQk7FIhPXsa6mT2Zc3.jpg",
 "The Lord of the Rings: The Fellowship of the Ring": "https://upload.wikimedia.org/wikipedia/en/f/fb/Lord_Rings_Fellowship_Ring.jpg",
 "The Lord of the Rings: The Return of the King": "https://image.tmdb.org/t/p/w500/2u7zbn8EudG6kLlBzUYqP8RyFU4.jpg",
 "The Matrix": "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
 "The Prestige": "https://image.tmdb.org/t/p/w500/Ag2B2KHKQPukjH7WutmgnnSNurZ.jpg",
 "The Shawshank Redemption": "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
 "Shawshank": "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
 "The Silence of the Lambs": "https://image.tmdb.org/t/p/w500/uS9m8OBk1A8eM9I042bx8XXpqAq.jpg",
 "The Sopranos": "https://image.tmdb.org/t/p/w500/rTc7ZXdroqjkKivFPvCPX0Ru7uw.jpg",
 "The Wire": "https://image.tmdb.org/t/p/w500/4lbclFySvugI51fwsyxBTOm4DqK.jpg",
 "Toy Story": "https://image.tmdb.org/t/p/w500/uXDfjJbdP4ijW5hWSBrPrlKpxab.jpg",
 "Up": "https://image.tmdb.org/t/p/w500/mFvoEwSfLqbcWwFsDjQebn9bzFe.jpg",
 "Whiplash": "https://upload.wikimedia.org/wikipedia/en/0/01/Whiplash_poster.jpg",
 "Zodiac": "https://image.tmdb.org/t/p/w500/6YmeO4pB7XTh8P8F960O1uA14JO.jpg",
 /* v38 best posters Arabic/Asian + animation */
 "المومياء": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/The_Night_of_Counting_the_Years_%281969%29.jpg/250px-The_Night_of_Counting_the_Years_%281969%29.jpg",
 "الكيت كات": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Kit_Kat_film_poster.jpg/250px-Kit_Kat_film_poster.jpg",
 "الأرض": "https://image.tmdb.org/t/p/w500/mup6eEbnJTCJLtU9hNjcKXJpKpD.jpg", /* v39 correct Chahine poster (was runtime-fetched wrong art) */
 "الفيل الأزرق": "https://upload.wikimedia.org/wikipedia/en/e/e2/The_Blue_Elephant.jpg",
 "كفرناحوم": "https://upload.wikimedia.org/wikipedia/en/1/13/Capernaum_%28film%29.jpg",
 "ذيب": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/70/Theeb_Film_Poster.jpg/250px-Theeb_Film_Poster.jpg",
 "عمر": "https://upload.wikimedia.org/wikipedia/en/d/d2/Omar_film_poster.jpg",
 "الجنة الآن": "https://upload.wikimedia.org/wikipedia/en/thumb/f/fa/Paradisenowfilm.jpg/250px-Paradisenowfilm.jpg",
 "Tokyo Story": "https://image.tmdb.org/t/p/w500/g2YbTYKpY7N2yDSk7BfXZ18I5QV.jpg",
 "Ikiru": "https://image.tmdb.org/t/p/w500/dgNTS4EQDDVfkzJI5msKuHu2Ei3.jpg",
 "Rashomon": "https://image.tmdb.org/t/p/w500/vL7Xw04nFMHwnvXRFCmYYAzMUvY.jpg",
 "Shoplifters": "https://image.tmdb.org/t/p/w500/4nfRUOv3LX5zLn98WS1WqVBk9E9.jpg",
 "Drive My Car": "https://image.tmdb.org/t/p/w500/a2lxHS6Au35k5XtFQEQW44yWHeH.jpg",
 "Godzilla Minus One": "https://image.tmdb.org/t/p/w500/2E2WTX0TJEflAged6kzErwqX1kt.jpg",
 "Burning": "https://image.tmdb.org/t/p/w500/kXiF80o74fE9gf3Utf9moAI7ar0.jpg",
 "The Handmaiden": "https://image.tmdb.org/t/p/w500/dLlH4aNHdnmf62umnInL8xPlPzw.jpg",
 "I Saw the Devil": "https://image.tmdb.org/t/p/w500/zp5NrmYp80axIGiEiYPmm1CW6uH.jpg",
 "Train to Busan": "https://image.tmdb.org/t/p/w500/vNVFt6dtcqnI7hqa6LFBUibuFiw.jpg",
 "Decision to Leave": "https://image.tmdb.org/t/p/w500/zI8KZ4EdLUymWKX1YEkpZ0gtPUa.jpg",
 "In the Mood for Love": "https://image.tmdb.org/t/p/w500/iYypPT4bhqXfq1b6EnmxvRt6b2Y.jpg",
 "Crouching Tiger, Hidden Dragon": "https://image.tmdb.org/t/p/w500/iNDVBFNz4XyYzM9Lwip6atSTFqf.jpg",
 "Hero": "https://image.tmdb.org/t/p/w500/vxgZto2Cz7ILHAlmRXt50I2brB2.jpg",
 "Farewell My Concubine": "https://image.tmdb.org/t/p/w500/f54hNIiHNINw3JiUJB2XaQl5wCN.jpg",
 "Chungking Express": "https://image.tmdb.org/t/p/w500/43I9DcNoCzpyzK8JCkJYpHqHqGG.jpg",
 "Raise the Red Lantern": "https://image.tmdb.org/t/p/w500/j6MGZpg55cTqlHHwahBtzI2qQg1.jpg",
 "3 Idiots": "https://image.tmdb.org/t/p/w500/66A9MqXOyVFCssoloscw79z8Tew.jpg",
 "Dangal": "https://image.tmdb.org/t/p/w500/cJRPOLEexI7qp2DKtFfCh7YaaUG.jpg",
 "Lagaan": "https://image.tmdb.org/t/p/w500/yNX9lFRAFeNLNRIXdqZK9gYrYKa.jpg",
 "Sholay": "https://image.tmdb.org/t/p/w500/ya9bwgqA4eNl5bQ9QqS0jcmRoBS.jpg",
 "Andhadhun": "https://image.tmdb.org/t/p/w500/dy3K6hNvwE05siGgiLJcEiwgpdO.jpg",
 "Tumbbad": "https://image.tmdb.org/t/p/w500/vzjZAKozbDplHWcQXbXo0APKxst.jpg",
 "RRR": "https://image.tmdb.org/t/p/w500/u0XUBNQWlOvrh0Gd97ARGpIkL0.jpg",
 "Pather Panchali": "https://image.tmdb.org/t/p/w500/frZj5djlU9hFEjMcL21RJZVuG5O.jpg",
 "Winter Sleep": "https://image.tmdb.org/t/p/w500/95j83qOqH3Ivz4RYkaSjGT0VSNr.jpg",
 "Once Upon a Time in Anatolia": "https://image.tmdb.org/t/p/w500/o08n2xyXGTkzKy122TTNat57SHb.jpg",
 "Uzak": "https://image.tmdb.org/t/p/w500/7XKGrHh1BRnMiIRMRYRsWPQDJfh.jpg",
 "Head-On": "https://image.tmdb.org/t/p/w500/9L5BBJiXZss58EBcbw0l4holdzZ.jpg",
 "Mustang": "https://image.tmdb.org/t/p/w500/8lrsjdydRxhKlKiGuMbbzuFKrdN.jpg",
 "The Wild Pear Tree": "https://image.tmdb.org/t/p/w500/s7kGE1MChkHD5VX8sv7SOGabGMZ.jpg",
 "Ethos": "https://image.tmdb.org/t/p/w500/9MzukREEyaCqW197buBrJr2LcTI.jpg",
 "Persona": "https://image.tmdb.org/t/p/w500/OjvNOeB55tVymgybfWZOD7yXAF.jpg",
 "Magnificent Century": "https://image.tmdb.org/t/p/w500/UDvmQWnmIr9U6ZRB1k9ULXBow3.jpg",
 "Spider-Man: Into the Spider-Verse": "https://upload.wikimedia.org/wikipedia/en/f/fa/Spider-Man_Into_the_Spider-Verse_poster.png",
 "Inside Out": "https://upload.wikimedia.org/wikipedia/en/0/0a/Inside_Out_%282015_film%29_poster.jpg",
 "WALL-E": "https://upload.wikimedia.org/wikipedia/en/4/4c/WALL-E_poster.jpg",
 "Ratatouille": "https://upload.wikimedia.org/wikipedia/en/5/50/RatatouillePoster.jpg",
 "Finding Nemo": "https://upload.wikimedia.org/wikipedia/en/2/29/Finding_Nemo.jpg",
 "Shrek": "https://upload.wikimedia.org/wikipedia/en/7/7b/Shrek_%282001_animated_feature_film%29.jpg",
 "The Lion King": "https://upload.wikimedia.org/wikipedia/en/3/3d/The_Lion_King_poster.jpg",
 "How to Train Your Dragon": "https://upload.wikimedia.org/wikipedia/en/9/99/How_to_Train_Your_Dragon_Poster.jpg",
 "Princess Mononoke": "https://upload.wikimedia.org/wikipedia/en/8/8c/Princess_Mononoke_Japanese_poster.png",
 "Grave of the Fireflies": "https://upload.wikimedia.org/wikipedia/en/a/a5/Grave_of_the_Fireflies_Japanese_poster.jpg",
 "Akira": "https://upload.wikimedia.org/wikipedia/en/5/5d/AKIRA_%281988_poster%29.jpg",
 "Perfect Blue": "https://image.tmdb.org/t/p/w500/6WTiOCfDPP8XV4jqfloiVWf7KHq.jpg",
 /* v108 (Ahmad 23:32): every curated pool title now ships its
    verified official poster embedded — runtime fetching was the
    systemic cause of blank gradients (alias mismatch / no wiki
    image / anime-film type mismatch). HEAD-verified 2026-12-22. */
 "باب الحديد": "https://m.media-amazon.com/images/M/MV5BYzYzMGY1MzgtM2FjMy00OThiLWEzMDUtZDExOWRkM2FhYWMzXkEyXkFqcGc@._V1_.jpg",
 "عمارة يعقوبيان": "https://m.media-amazon.com/images/M/MV5BYjZkYTkwZTEtZjY2OS00YTQ2LTg3NjAtMmYxZjM4ZmVjNDQwXkEyXkFqcGc@._V1_.jpg",
 "تراب الماس": "https://m.media-amazon.com/images/M/MV5BMjRiNWRmNTEtOTI2NC00YjEzLWEyMWEtODI4YWVkYWNkMjg2XkEyXkFqcGc@._V1_.jpg",
 "على كف عفريت": "https://m.media-amazon.com/images/M/MV5BOGUwZTFkMTctZDYzYi00MmMxLWFlNDYtNDZlMWE2ZDQ4Mjk5XkEyXkFqcGc@._V1_.jpg",
 "بحب السيما": "https://m.media-amazon.com/images/M/MV5BYmQzMTQ4ZTItOTQ2NS00MDMzLWFjMTAtZTY1MmZiZWMzMzJjXkEyXkFqcGc@._V1_.jpg",
 "سهر الليالي": "https://m.media-amazon.com/images/M/MV5BMTZiOTE1YmMtYzNjOC00MmJmLThiYTUtYjI2YzY3ZjVjOTcwXkEyXkFqcGc@._V1_.jpg",
 "أسماء": "https://m.media-amazon.com/images/M/MV5BNzdlNTZkOTUtOGMxYS00NTcyLTk2ZDMtMzAyOWFiMjdmZGI1XkEyXkFqcGc@._V1_.jpg",
 "Paddington 2": "https://m.media-amazon.com/images/M/MV5BNTk1YzlhMTUtZmU5MC00NmRmLTlkZjItYzQ0NTY4Y2NiNzc4XkEyXkFqcGc@._V1_.jpg",
 "The Intouchables": "https://m.media-amazon.com/images/M/MV5BMTYxNDA3MDQwNl5BMl5BanBnXkFtZTcwNTU4Mzc1Nw@@._V1_.jpg",
 "Ted Lasso": "https://m.media-amazon.com/images/M/MV5BM2ZlYTU0YWUtMzY4OC00N2JkLTk1ZGQtN2UxNWJhMTBkMzM4XkEyXkFqcGc@._V1_.jpg",
 "Groundhog Day": "https://m.media-amazon.com/images/M/MV5BOWE3MjQ3ZDAtNDQ2MC00YjBjLTk0ZWYtNjQ0YzQ4YWE3YTEyXkEyXkFqcGc@._V1_.jpg",
 "Brooklyn Nine-Nine": "https://m.media-amazon.com/images/M/MV5BNzBiODQxZTUtNjc0MC00Yzc1LThmYTMtN2YwYTU3NjgxMmI4XkEyXkFqcGc@._V1_.jpg",
 "Mindhunter": "https://m.media-amazon.com/images/M/MV5BYTk4NDA4MGMtNjliOC00MjExLWI1YzctOTc4NWIxM2I1YjM5XkEyXkFqcGc@._V1_.jpg",
 "Nightcrawler": "https://m.media-amazon.com/images/M/MV5BYjMwMmI5MWQtOTU4OS00OTAyLTg0OTYtNmQ5YzExZTQ3ZWJhXkEyXkFqcGc@._V1_.jpg",
 "Shutter Island": "https://m.media-amazon.com/images/M/MV5BN2FjNWExYzEtY2YzOC00YjNlLTllMTQtNmIwM2Q1YzBhOWM1XkEyXkFqcGc@._V1_.jpg",
 "Pluto": "https://m.media-amazon.com/images/M/MV5BZTI1YTYxMzgtMzM5MS00YWQzLTk1YTAtNWE2NTJhODVhNTZlXkEyXkFqcGc@._V1_.jpg",
 "Aftersun": "https://m.media-amazon.com/images/M/MV5BZWU5Y2MyZjQtNGVjYi00ZDRkLTk1MGYtYmNlMzI0MTFmNDU2XkEyXkFqcGc@._V1_.jpg",
 "Past Lives": "https://m.media-amazon.com/images/M/MV5BYjQyMTNhNjUtN2VmYy00NWRhLTkwOTctMGVmNTBmNDIxYjZhXkEyXkFqcGc@._V1_.jpg",
 "Violet Evergarden": "https://m.media-amazon.com/images/M/MV5BMWUwNDFiNjQtYjQ0MC00MTcxLWE0MGQtNTdkYTlhZGU2NDFmXkEyXkFqcGc@._V1_.jpg",
 "2001: A Space Odyssey": "https://m.media-amazon.com/images/M/MV5BNjU0NDFkMTQtZWY5OS00MmZhLTg3Y2QtZmJhMzMzMWYyYjc2XkEyXkFqcGc@._V1_.jpg",
 "Blade Runner 2049": "https://m.media-amazon.com/images/M/MV5BNzA1Njg4NzYxOV5BMl5BanBnXkFtZTgwODk5NjU3MzI@._V1_.jpg",
 "Ex Machina": "https://m.media-amazon.com/images/M/MV5BMTUxNzc0OTIxMV5BMl5BanBnXkFtZTgwNDI3NzU2NDE@._V1_.jpg",
 "Her": "https://m.media-amazon.com/images/M/MV5BMjA1Nzk0OTM2OF5BMl5BanBnXkFtZTgwNjU2NjEwMDE@._V1_.jpg",
 "Mr. Robot": "https://m.media-amazon.com/images/M/MV5BOTg4NTBiZDAtZTc0YS00NzZlLTg4Y2ItNGQ3M2ZlMDM5MWQzXkEyXkFqcGc@._V1_.jpg",
 "Eternal Sunshine of the Spotless Mind": "https://m.media-amazon.com/images/M/MV5BMTY4NzcwODg3Nl5BMl5BanBnXkFtZTcwNTEwOTMyMw@@._V1_.jpg",
 "Children of Men": "https://m.media-amazon.com/images/M/MV5BMDNkNmNiYzYtYWY0YS00NWEwLTgwMWUtYjM0M2E4Nzk3MzhmXkEyXkFqcGc@._V1_.jpg",
 "Paterson": "https://m.media-amazon.com/images/M/MV5BMTUzODA4Nzk0OF5BMl5BanBnXkFtZTgwNzE1MDIwMDI@._V1_.jpg",
 "Before Sunrise": "https://m.media-amazon.com/images/M/MV5BZDZhZmI1ZTUtYWI3NC00NTMwLTk3NWMtNDc0OGNjM2I0ZjlmXkEyXkFqcGc@._V1_.jpg",
 "The Secret Life of Walter Mitty": "https://m.media-amazon.com/images/M/MV5BODYwNDYxNDk1Nl5BMl5BanBnXkFtZTgwOTAwMTk2MDE@._V1_.jpg",
 "Chef": "https://m.media-amazon.com/images/M/MV5BODkyNTI4YjUtNjEyNC00NWQ5LTk4M2YtM2Q3NjBiYmJmMGUyXkEyXkFqcGc@._V1_.jpg",
 "Hereditary": "https://m.media-amazon.com/images/M/MV5BNTEyZGQwODctYWJjZi00NjFmLTg3YmEtMzlhNjljOGZhMWMyXkEyXkFqcGc@._V1_.jpg",
 "The Thing": "https://m.media-amazon.com/images/M/MV5BYTA3NDU5MWEtNTk4Yy00ZDNkLThmZTQtMjU3ZGVhYzAyMzU4XkEyXkFqcGc@._V1_.jpg",
 "Get Out": "https://m.media-amazon.com/images/M/MV5BMjUxMDQwNjcyNl5BMl5BanBnXkFtZTgwNzcwMzc0MTI@._V1_.jpg",
 "Cure": "https://m.media-amazon.com/images/M/MV5BNDcyMTRiMWQtMjA4MS00OTk3LTkxYmMtMjI4ODAyNGVlZTU0XkEyXkFqcGc@._V1_.jpg",
 "The Haunting of Hill House": "https://m.media-amazon.com/images/M/MV5BMTU4NzA4MDEwNF5BMl5BanBnXkFtZTgwMTQxODYzNjM@._V1_.jpg",
 "Portrait of a Lady on Fire": "https://m.media-amazon.com/images/M/MV5BZjJlYWJlYmMtNjMyMS00ZDgxLTlmNjAtOTJhMzBiZWM5N2VmXkEyXkFqcGc@._V1_.jpg",
 "Pride & Prejudice": "https://m.media-amazon.com/images/M/MV5BMmZiNTU4N2UtNjAwOS00MmMwLTkwOTUtMWZhZTliZDg1ZjM2XkEyXkFqcGc@._V1_.jpg",
 "Fruits Basket": "https://m.media-amazon.com/images/M/MV5BZjZmNjg3ZjMtZjQ0MS00NDE0LWE0MDctZTBjMDZiMWZhZTk3XkEyXkFqcGc@._V1_.jpg",
 "Dune": "https://m.media-amazon.com/images/M/MV5BNWIyNmU5MGYtZDZmNi00ZjAwLWJlYjgtZTc0ZGIxMDE4ZGYwXkEyXkFqcGc@._V1_.jpg",
 "Master and Commander: The Far Side of the World": "https://m.media-amazon.com/images/M/MV5BZDEzYmZmOTYtMzdlYS00MWNjLWE2YjEtMzkyZTMyOWZjMjkyXkEyXkFqcGc@._V1_.jpg",
 "Kingdom of Heaven": "https://m.media-amazon.com/images/M/MV5BMzdhNGZhMjQtYjVmNy00OWMyLTk1MmQtZGNhZDYwMzZlZjI3XkEyXkFqcGc@._V1_.jpg",
 "يد إلهية": "https://m.media-amazon.com/images/M/MV5BMWFlODc0NGUtYjYwOS00Mzg2LTgzOGEtNmIzOWQ4ZmNhZTdlXkEyXkFqcGc@._V1_.jpg",
 "Dr. Strangelove": "https://m.media-amazon.com/images/M/MV5BMjFjYzBlOTktMTI2OS00ZWVhLTgxMDUtNzAwODY2NmI3YTAzXkEyXkFqcGc@._V1_.jpg",
 "Paprika": "https://m.media-amazon.com/images/M/MV5BZGJkYjkyMDUtM2U3ZC00NDM3LWI0MzItZjU5MmYwYjg2YmIwXkEyXkFqcGc@._V1_.jpg",
 "Kiki's Delivery Service": "https://m.media-amazon.com/images/M/MV5BOTFhYWI1NGUtZWFhZS00MTdkLWIzZTItMDBhNWNiZDNlMjYyXkEyXkFqcGc@._V1_.jpg",
 "My Neighbor Totoro": "https://m.media-amazon.com/images/M/MV5BYWM3MDE3YjEtMzIzZC00ODE5LTgxNTItNmUyMTBkM2M2NmNiXkEyXkFqcGc@._V1_.jpg",
 "Audition": "https://m.media-amazon.com/images/M/MV5BNmRiZjI3ZTctNjZiNC00ZWFhLTkwMTItZGZjYTJlZTBkMjZjXkEyXkFqcGc@._V1_.jpg",
 "Ghost in the Shell": "https://upload.wikimedia.org/wikipedia/en/c/ca/Ghostintheshellposter.jpg",
 "Klaus": "https://image.tmdb.org/t/p/w500/q125RHUDgR4gjwh1QkfYuJLYkL.jpg",
 "Song of the Sea": "https://image.tmdb.org/t/p/w500/16LQC6zpqB0l74mVWb93a2oMFnX.jpg",
 "Coraline": "https://image.tmdb.org/t/p/w500/4jeFXQYytChdZYE9JYO7Un87IlW.jpg",
 "Spider-Man: Across the Spider-Verse": "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
 "Avatar: The Last Airbender": "https://image.tmdb.org/t/p/w500/yaGt4GIutpbXHsv48tWceWg6s56.jpg",
 "Arcane": "https://image.tmdb.org/t/p/w500/87C0wecB8bHb1PsrKBI4kJiEkgV.jpg",
 "BoJack Horseman": "https://image.tmdb.org/t/p/w500/6JFWzlChcGgLiIUo2COgNlWGFKy.jpg",
 "Gravity Falls": "https://image.tmdb.org/t/p/w500/qwi3p6PzKfQZ4YXBzv3CP5pO2dE.jpg",
 "Batman: The Animated Series": "https://image.tmdb.org/t/p/w500/lBomQFW1vlm1yUYMNSbFZ45R4Ox.jpg",
 "Bluey": "https://image.tmdb.org/t/p/w500/9p4pNoGcuyCfHcGWKNrTopqMWtq.jpg",
 "Adventure Time": "https://image.tmdb.org/t/p/w500/qk3eQ8jW4opJ48gFWYUXWaMT4l.jpg",
 "Over the Garden Wall": "https://image.tmdb.org/t/p/w500/m3lU8n7WxzMecxKZcqhq5y5ESy.jpg",
 "Howl's Moving Castle": "https://image.tmdb.org/t/p/w500/13kOl2v0nD2OLbVSHnHk8GUFEhO.jpg",
 "A Silent Voice": "https://image.tmdb.org/t/p/w500/tuFaWiqX0TXoWu7DGNcmX3UW7sT.jpg",
 "Weathering with You": "https://image.tmdb.org/t/p/w500/qgrk7r1fV4IjuoeiGS5HOhXNdLJ.jpg",
 "Suzume": "https://image.tmdb.org/t/p/w500/yStW1TXF5s7Tbtu9KjIZEaWl6HL.jpg",
 "Millennium Actress": "https://image.tmdb.org/t/p/w500/p44UXOFBCY5xbpCKEsWpi4filCD.jpg",
 "Tokyo Godfathers": "https://image.tmdb.org/t/p/w500/sPC66btzQlzuRdPKiSDYZ5Hvxgc.jpg",
 "The Tale of the Princess Kaguya": "https://image.tmdb.org/t/p/w500/cQidJuA546OSSXKWXoiCeINDxuj.jpg",
 "The Boy and the Heron": "https://image.tmdb.org/t/p/w500/f4oZTcfGrVTXKTWg157AwikXqmP.jpg",
 "Neon Genesis Evangelion": "https://static.tvmaze.com/uploads/images/original_untouched/11/27792.jpg",
 "Berserk": "https://static.tvmaze.com/uploads/images/original_untouched/396/991619.jpg",
 "Legend of the Galactic Heroes": "https://static.tvmaze.com/uploads/images/original_untouched/181/452706.jpg",
 "Demon Slayer: Kimetsu no Yaiba": "https://image.tmdb.org/t/p/w500/xUfRZu2mi8jH6SzQEJGP6tjBuYj.jpg",
 "Jujutsu Kaisen": "https://image.tmdb.org/t/p/w500/6qQzMJG27XOJsyAEEIisoJB45j2.jpg",
 "Chainsaw Man": "https://image.tmdb.org/t/p/w500/npdB6eFzizki0WaZ1OvKcJrWe97.jpg",
 "The Apothecary Diaries": "https://static.tvmaze.com/uploads/images/original_untouched/557/1394574.jpg",
};
/* v37 instant Arabic synopses: professional Arabic, embedded for every pool title. */
const SYNOPSIS_AR={
 /* v172: every awards-record title carries an embedded Arabic
    synopsis (verified against sources 2026-12-23) so an awards
    card never sits on «النبذة غير متاحة» while its neighbour has
    one — Possible Love (Lee Chang-dong) was the visible case. */
 "Possible Love": "يتقاطع زوجان من عالمين مختلفين: عامل مفصول من عمله وزوجته، ومخرجة أفلام وثائقية وزوجها الثري، حين تصوّر المخرجة حياة العاملين المفصولين، فتنكشف رغبات خفية وحدود الحب الممكن بين الطبقات، من لي تشانغ دونغ.",
 "All of a Sudden": "تدير ماري لو دار رعاية للمسنين في ضواحي باريس بأسلوب إنساني، وتصادق كاتبة مسرح يابانية مريضة بمرض عضال، فتتحول صداقتهما إلى تأمل هادئ في الرعاية والموت وما ندين به لبعضنا، من ريوسوكي هاماغوتشي.",
 "Club Kid": "يكتشف منظم حفلات ليلي في نيويورك أن له ابنًا في العاشرة لم يعرف بوجوده، فيضطر لترك حياة السهر وتعلم الأبوة فجأة في كوميديا درامية دافئة.",
 "Fjord": "ينتقل زوجان متدينان مع أطفالهما الخمسة من رومانيا إلى قرية نرويجية نائية، وحين تظهر كدمات على ابنتهما في المدرسة تتدخل السلطات، فيتصادم الإيمان والتربية التقليدية مع قوانين حماية الطفل، من كريستيان مونجيو.",
 "The Odyssey": "بعد حرب طروادة، يواجه أوديسيوس رحلة عودة خطرة عبر البحر إلى إيثاكا، بين وحوش الأساطير وغضب الآلهة وشوقه لزوجته بينيلوبي وابنه، من كريستوفر نولان.",
 "I Play Rocky": "يرفض سيلفستر ستالون الشاب المفلس بيع سيناريو «روكي» بشرط وحيد: أن يلعب هو الدور الرئيسي، في قصة الكفاح الحقيقية خلف صناعة الفيلم الأسطوري.",
 "The Invite": "يدعو زوجان على حافة الانهيار جاريهما الغامضين في الطابق العلوي إلى العشاء، فيتحول اللقاء إلى ليلة كوميدية صاخبة تكشف شروخ زواجهما وربما تنقذه.",
 "Obsession": "يتمنى الشاب بير أمنية عابرة فتقع الفتاة التي يحبها في غرامه بلا إرادة منها، ويتحول الحب إلى هوس مرعب يطارده، في رعب عن ثمن تحقيق الأمنيات.",
 "Project Hail Mary": "يستيقظ رائد الفضاء رايلاند غريس وحيدًا في مركبة بعيدة بلا ذاكرة، ليكتشف أنه أمل البشرية الأخير في إنقاذ الشمس من كائن يلتهم طاقتها، بمساعدة صديق فضائي غير متوقع.",
 "Wild Horse Nine": "يُرسل عميلا استخبارات أمريكيان إلى جزيرة القيامة قبيل انقلاب تشيلي عام 1973، فتتشابك مهمتهما مع ماضيهما وعلاقة غير متوقعة بطالبتين متمردتين، في كوميديا سوداء لمارتن ماكدونا.",
 "Elsinore": "يجسد أندرو سكوت الممثل الاسكتلندي إيان تشارلسون وهو يؤدي دور هاملت على مسرح لندن الوطني عام 1989 بينما يموت بالإيدز، في قصة حقيقية عن الشجاعة والفن.",
 "You Can See Everything": "قبل دخولها السجن بأربعة وثلاثين يومًا، تدعو مؤسسة ثيرانوس إليزابيث هولمز طاقمًا وثائقيًا لتصوير كل تحركاتها، فيتحول الفيلم إلى رحلة مدهشة عن الحقيقة والأداء والتلاعب.",
 "One Battle After Another": "يعود ثوري سابق من عزلته حين يخطف عدوه القديم ابنته، فينطلق في مطاردة عبر أمريكا تتشابك فيها السياسة والعائلة والماضي العنيف، من بول توماس أندرسون.",
 "Sinners": "يعود توأمان إلى بلدتهما في مسيسيبي لافتتاح حانة للسود، فيكتشفان أن شرًا خارقًا بانتظارهما في ليلة موسيقية دموية لا تُنسى، من رايان كوغلر.",
 "Hamnet": "يفقد ويليام شكسبير وزوجته أغنيس ابنهما هامنت بالطاعون، فيتحول الحزن والغياب إلى مسرحية «هاملت» الخالدة، من كلوي تشاو.",
 "Weapons": "يختفي سبعة عشر طفلًا من فصل واحد في ليلة واحدة عند الساعة نفسها، ويحقق أهالي البلدة والمعلمة في سر يزداد رعبًا كلما اقتربوا منه.",
 "KPop Demon Hunters": "فرقة الفتيات الأشهر في الكيبوب صيادات شياطين سرًا، تحمي أغانيهن العالم بحاجز سحري، حتى تواجههن فرقة فتيان شيطانية تهدد معجبيهن وأرواحهم.",
 "Sentimental Value": "يعود مخرج سينمائي شهير إلى بيت العائلة في أوسلو ويعرض على ابنته الممثلة دورًا كتبه لها، فتفتح المواجهة جراح الطلاق والغياب وإمكان المصالحة بالفن.",
 "The Pitt": "يتابع قسم طوارئ في بيتسبرغ خلال مناوبة واحدة من خمس عشرة ساعة، حيث يواجه الأطباء والممرضون ضغط الحالات وندوبهم الخاصة بلا توقف.",
 "Widow's Bay": "يحاول عمدة بلدة جزيرة صغيرة في نيو إنجلاند إنعاش السياحة رغم إيمان الأهالي بأن الجزيرة ملعونة، وحين يأتي السياح تبدأ الحكايات القديمة المرعبة في التحقق، في كوميديا رعب.",
 "Pluribus": "يحوّل فيروس فضائي البشرية إلى عقل جماعي مسالم وسعيد، وتبقى الروائية كارول من قلة منيعة، فتصبح أكثر إنسانة بائسة على الأرض مطالبة بإنقاذ العالم من السعادة، من فينس غيليغان.",
 "Hacks": "تستعين الكوميدية المخضرمة ديبورا فانس بكاتبة شابة مفلسة لتجديد عروضها في لاس فيغاس، فيتحول صدام الأجيال إلى صداقة وصراع على المجد.",
 "Woman Unknown": "في كوبنهاغن عام 1945 تستعد الخادمة ماري لزفافها من أرمل محترم عملت في بيته سنوات، لكن سرًا من ماضيها في زمن الاحتلال يهدد حلمها ويدفعها لدفع ثمن متصاعد لإخفائه، من مي الطوخي.",
 "Yellow Letters": "زوجان فنّانان في أنقرة يفقدان عملهما ومنزلهما بعد ملاحقة سياسية، فينتقلان مع ابنتهما إلى إسطنبول، ويبدأ زواجهما في التصدّع بين المبادئ وضغط الحياة.",
 "Catch-22": "في الحرب العالمية الثانية، يحاول قاذف القنابل يوساريان النجاة من مهمات قتالية لا تنتهي فوق إيطاليا، لكن بيروقراطية الجيش تحبسه في منطق عبثي: من يطلب الإعفاء لجنونه عاقل بما يكفي للطيران.",
 "Defending Jacob": "يُتهم ابن مساعد مدعي عام مراهق بقتل زميله في المدرسة، فيتحول الأب من رجل قانون إلى مدافع يائس عن أسرته، بينما تتكشف أسرار تهدد براءة ابنه وزواجه معًا.",
 "Pluto": "في عالم يعيش فيه البشر والروبوتات معًا، يحقق المحقق الآلي غيزخت في سلسلة قتل تستهدف أقوى روبوتات العالم ومناصريهم، فيكتشف مؤامرة وحزنًا يهددان السلام كله.",
 "Brooklyn Nine-Nine": "يقود نقيب صارم مركز شرطة بروكلين 99 المليء بمحققين غريبي الأطوار، في مقدمتهم المحقق الموهوب المستهتر جايك بيرالتا، بين قضايا يومية وصداقات دافئة.",
 "Howl's Moving Castle": "تتحول صانعة قبعات شابة إلى عجوز بلعنة ساحرة، فتلجأ إلى قلعة متحركة يسكنها ساحر غامض، وتكتشف معه معنى الشجاعة والحب وسط حرب مدمرة.",
 "My Neighbor Totoro": "تنتقل أختان إلى بيت ريفي قرب مستشفى أمهما المريضة، فتكتشفان أرواح غابة لطيفة يقودها توتورو العملاق، وتمنحهما الطبيعة عزاءً ودهشة.",
 "A Silent Voice": "بعد سنوات من تنمره على زميلة صماء في طفولته، يبحث شاب مثقل بالذنب عنها ليطلب الصفح، في رحلة مؤلمة نحو الغفران وقبول الذات.",
 "Weathering with You": "يهرب مراهق إلى طوكيو الغارقة في مطر لا ينقطع، فيلتقي فتاة تستطيع إيقاف المطر بدعائها، لكن قدرتها تحمل ثمنًا قاسيًا.",
 "Suzume": "تفتح طالبة بابًا غامضًا يطلق كوارث على اليابان، فتجوب البلاد مع شاب تحول إلى كرسي لإغلاق الأبواب ومواجهة ماضيها المؤلم.",
 "Ghost in the Shell": "تطارد ضابطة ذات جسد آلي بالكامل مخترقًا غامضًا يتلاعب بعقول البشر، فتتساءل عن حدود هويتها وروحها في عالم تذوب فيه الحدود بين الإنسان والآلة.",
 "Paprika": "يسرق مجهول جهازًا يتيح دخول أحلام الآخرين، فتغوص معالجة نفسية بشخصيتها الحالمة بابريكا في أحلام متداخلة تهدد بابتلاع الواقع.",
 "Millennium Actress": "تروي نجمة سينمائية معتزلة حياتها لصحفي معجب بها، فتمتزج ذكرياتها بأدوارها عبر عصور اليابان في مطاردة عمرها كله خلف رجل غامض.",
 "Tokyo Godfathers": "يجد ثلاثة مشردين رضيعة مهجورة ليلة عيد الميلاد في طوكيو، فينطلقون للبحث عن أهلها وهم يواجهون ماضيهم ومصادفات لا تنتهي.",
 "The Tale of the Princess Kaguya": "يجد قاطع خيزران طفلة صغيرة داخل ساق خيزران متوهجة، فتكبر بسرعة لتصبح أميرة يتنافس عليها النبلاء، بينما تتوق هي لحياة بسيطة حرة.",
 "The Boy and the Heron": "بعد وفاة أمه في الحرب، ينتقل فتى إلى الريف فيقوده مالك حزين ناطق إلى عالم غريب موازٍ، حيث يواجه حزنه ويتعلم كيف يعيش.",
 "Neon Genesis Evangelion": "يُستدعى مراهق مضطرب لقيادة روبوت عملاق ضد كائنات غامضة تهدد البشرية، بينما تنهار نفسيات الطيارين ومن حولهم تدريجيًا.",
 "Berserk": "ينضم سيّاف مرتزق وحيد إلى فرقة صقور طموحة يقودها قائد كاريزمي، فتتحول صداقتهما وطموحهما إلى مأساة دموية في عالم قاسٍ.",
 "Legend of the Galactic Heroes": "يتصارع عبقريان عسكريان على طرفي حرب مجرّية طويلة بين إمبراطورية وتحالف ديمقراطي، في ملحمة سياسية عن السلطة والتاريخ والطموح.",
 "Demon Slayer: Kimetsu no Yaiba": "بعد قتل الشياطين عائلته وتحويل أخته إلى شيطانة، ينضم فتى طيب القلب إلى فيلق قاتلي الشياطين بحثًا عن علاج لها وانتقامًا لأسرته.",
 "Jujutsu Kaisen": "يبتلع طالب إصبعًا ملعونًا لإنقاذ أصدقائه فيسكنه أقوى لعنة في العالم، فيلتحق بمدرسة للسحرة ويُحكم عليه بالإعدام المؤجل.",
 "Chainsaw Man": "يندمج صياد شياطين فقير مع شيطانه الأليف ذي المنشار ليصبح هجينًا لا يموت، ويعمل لدى منظمة حكومية مقابل حياة عادية يحلم بها.",
 "The Apothecary Diaries": "تُختطف صيدلانية شابة مولعة بالسموم وتُباع خادمة في قصر إمبراطوري، فتلفت الأنظار بحلها ألغازًا طبية وجرائم غامضة داخل البلاط.",
 "Klaus": "ساعي بريد أناني يُنفى إلى بلدة قطبية منقسمة، فيتعاون مع صانع ألعاب منعزل لتوصيل الهدايا للأطفال، فيذوب العداء تدريجيًا وتولد أسطورة بابا نويل.",
 "Song of the Sea": "يكتشف بن أن أخته الصامتة ساويرس من السيلكي، مخلوقات البحر الأسطورية، فيرحلان معًا لإنقاذ عالم الجنيات المتحجّر ومداواة حزن عائلتهما.",
 "Coraline": "تنتقل كورالاين إلى بيت جديد فتجد بابًا إلى عالم موازٍ يبدو مثاليًا، لكن «الأم الأخرى» ذات العينين الزرّيتين تخفي نية مرعبة لاحتجازها فيه.",
 "Spider-Man: Across the Spider-Verse": "ينضم مايلز موراليس إلى جمعية أبطال العنكبوت عبر الأكوان المتوازية، ويصطدم بقائدها حول إنقاذ والده مقابل سلامة الأكوان كلها.",
 "Avatar: The Last Airbender": "يستيقظ آنغ، الأفاتار الصغير، بعد مئة عام ليقود كاتارا وسوكا في رحلة إتقان العناصر الأربعة وإنهاء حرب أمة النار.",
 "Arcane": "أختان من مدينة سفلية فقيرة تفرّقهما التكنولوجيا والسحر والصراع الطبقي بين بيلتوفر وزاون، فيتحول الحب الأخوي إلى مواجهة مدمّرة.",
 "BoJack Horseman": "نجم مسلسل كوميدي سابق على هيئة حصان يحاول استعادة شهرته في هوليوود، بينما يغرق في الإدمان والاكتئاب وتدمير علاقاته بمن حوله.",
 "Gravity Falls": "يقضي التوأمان ديبر ومايبل الصيف عند عمهما ستان في بلدة غرافيتي فولز، فيكتشفان مذكرات غامضة ووحوشًا وأسرارًا خارقة للطبيعة.",
 "Batman: The Animated Series": "يحمي باتمان مدينة غوثام من مجرمين كالجوكر وذو الوجهين، في قصص نوار ناضجة عن الجريمة والعدالة والظلام النفسي.",
 "Bluey": "تحوّل الجروة بلووي مع أختها بينغو ووالديهما مواقف الحياة اليومية في أستراليا إلى ألعاب خيالية مليئة بالدفء والدروس العائلية.",
 "Adventure Time": "يجوب فين وصديقه جايك، الكلب السحري، أرض أوو ما بعد الكارثة في مغامرات عبثية مرحة تخفي قصص نضج وحزن عميقة.",
 "Over the Garden Wall": "يضيع الأخوان ويرت وغريغ في غابة المجهول الخريفية، ويرافقهما طائر يتكلم بحثًا عن طريق العودة إلى البيت وسط مخلوقات غريبة وخطر الوحش.",
 "The Fifth Element": "في القرن الثالث والعشرين، يجد سائق الأجرة السابق كوربن دالاس نفسه مكلفًا بحماية ليلو، المرأة الغامضة التي تحمل مفتاح إنقاذ الأرض من شر كوني يقترب، فيطاردها عبر الكواكب جيش من المرتزقة.",
 "Fifth Element": "في القرن الثالث والعشرين، يجد سائق الأجرة السابق كوربن دالاس نفسه مكلفًا بحماية ليلو، المرأة الغامضة التي تحمل مفتاح إنقاذ الأرض من شر كوني يقترب، فيطاردها عبر الكواكب جيش من المرتزقة.",
 "The Agency": "يُستدعى العميل السري «مارشن» من حياته المتخفية ليعود إلى محطة وكالة الاستخبارات المركزية في لندن، فتعود حبيبته السابقة إلى حياته وتتشابك مهمته مع ماضيه وصراعات القوى داخل الوكالة.",
 "Panic Carefully": "تطارد محققة تعمل مع مكتب التحقيقات الفيدرالي إرهابيًا سيبرانيًا مقنّعًا شنّ سلسلة هجمات قاتلة على مسؤولي وول ستريت وقادة الاقتصاد العالمي.",
 "The Grand Budapest Hotel": "يدير غوستاف، البواب الأسطوري لفندق فاخر بين الحربين، علاقته بالنزيلات الثريات ويرث لوحة ثمينة، فيتورط في صراع على الميراث وجريمة قتل، ويخوض مغامرة هروبية مع صبي الردهة زيرو.",
 "Coco": "يسافر الفتى ميغيل، العاشق للموسيقى رغم حظر عائلته، إلى أرض الموتى في يوم الموتى المكسيكي ليكتشف سر جده الموسيقي ويعيد وصل عائلته بذكرياتها.",
 "Spy x Family": "يكوّن الجاسوس لويد عائلة مزيفة لإنجاز مهمة، فيتبنى آنيا القارئة للأفكار ويتزوج يور القاتلة المحترفة، وكل منهم يخفي سره عن الآخرين.",
 "Prisoners": "بعد اختفاء ابنته وصديقتها، يفقد الأب كيلر ثقته ببطء التحقيق فيخطف المشتبه الرئيس ويعذبه، بينما يتتبع المحقق لوكي خيوطًا أعمق وأخطر.",
 "Monster": "ينقذ الطبيب الياباني تينما حياة صبي بدل عمدة المدينة، فيكبر الصبي ليصبح قاتلًا متسلسلًا، وينطلق تينما في رحلة عبر أوروبا لوقف الوحش الذي أنقذه.",
 "Frieren: Beyond Journey's End": "بعد هزيمة ملك الشياطين، تعيش الساحرة الإلفة فريرين قرونًا أطول من رفاقها البشر، فتبدأ رحلة جديدة لتفهم مشاعرهم وقيمة الوقت القصير الذي قضته معهم.",
 "Manchester by the Sea": "يعود لي تشاندلر إلى بلدته بعد وفاة شقيقه ليصبح وصيًا على ابن أخيه المراهق، فيواجه ماضيه المؤلم وحزنه الذي لم يبرأ.",
 "Nomadland": "بعد إغلاق مصنع بلدتها في نيفادا ووفاة زوجها، تبيع فيرن معظم ممتلكاتها وتعيش في شاحنة صغيرة تجوب بها الغرب الأمريكي بحثًا عن عمل موسمي، وتلتقي رحّالة حقيقيين يعيشون مثلها على الطريق.",
 "The Rider": "يتعرض فارس الروديو الشاب برادي لإصابة خطيرة في الرأس تمنعه الأطباء بعدها من الركوب، فيحاول أن يجد معنى لحياته وهويته بعيدًا عن الخيول التي كانت كل عالمه في محمية باين ريدج.",
 "Kotch": "يرفض الأرمل المسن جوزيف كوتشر الانتقال لدار رعاية، ويغادر بيت ابنه ليعيش بحرية ويرافق جليسة أطفال شابة حامل في رحلة إنسانية دافئة.",
 "Looking for Mr. Goodbar": "تعيش المعلمة تيريزا حياة مزدوجة في نيويورك السبعينيات بين عملها نهارًا وبحثها المحفوف بالمخاطر عن الحب والحرية في الحانات ليلًا.",
 "Arrival": "تستعين الحكومة باللغوية لويز بانكس للتواصل مع كائنات فضائية هبطت في اثنتي عشرة سفينة، فتغير لغتهم إدراكها للزمن وحياتها كلها.",
 "Steins;Gate": "يكتشف الطالب أوكابي ورفاقه وسيلة لإرسال رسائل إلى الماضي، فيغيرون خطوط الزمن ويتورطون مع منظمة غامضة وسباق لإنقاذ من يحبون.",
 "Amélie": "تقرر النادلة الخجولة أميلي في باريس إسعاد من حولها بتدخلات سرية صغيرة، بينما تبحث هي نفسها عن الحب والجرأة على العيش.",
 "Soul": "يموت عازف الجاز جو غاردنر قبل تحقيق حلمه، فيصل إلى عالم الأرواح ويرافق روحًا رافضة للحياة ليتعلم معنى الشغف والعيش نفسه.",
 "Laid-Back Camp": "تكتشف الفتاة الخجولة ناديشيكو متعة التخييم في الطبيعة اليابانية مع صديقاتها، في أجواء هادئة دافئة حول النار والمناظر الجبلية.",
 "The Witch": "تُطرد عائلة متدينة من مستعمرتها في نيو إنجلاند القرن السابع عشر وتعيش قرب غابة مظلمة، حيث يتصاعد الخوف والشك وقوى شريرة غامضة.",
 "True Detective": "يحقق محققان مختلفان تمامًا في جرائم قتل طقسية غامضة عبر سنوات طويلة، وتتشابك القضية مع حياتهما وفلسفتهما عن الشر والزمن.",
 "Your Name": "يتبادل الفتى طوكيو تاكي والفتاة الريفية ميتسوها جسديهما في الأحلام، فيبحث كل منهما عن الآخر بينما يهدد مذنب بلدتها بكارثة.",
 "La La Land": "يلتقي عازف الجاز سيباستيان والممثلة الطموحة ميا في لوس أنجلوس ويقعان في الحب، لكن طموحاتهما الفنية تختبر علاقتهما بقسوة.",
 "Love Story": "يقع طالب الحقوق الثري أوليفر في حب جيني الفقيرة الذكية ويتزوجها رغم رفض والده، ثم يواجهان معًا مرضًا يغير حياتهما.",
 "Mad Max: Fury Road": "تهرب الإمبراطورة فيوريوسا بنساء الطاغية إمورتان جو عبر الصحراء، ويرافقها ماكس الأسير سابقًا في مطاردة عنيفة لا تهدأ بحثًا عن الحرية.",
 "Lawrence of Arabia": "يُرسل الضابط البريطاني تي. إي. لورانس إلى الجزيرة العربية إبان الحرب العالمية الأولى، فيقود القبائل العربية ضد العثمانيين ويتحول إلى أسطورة ممزقة الهوية.",
 "Avengers: Doomsday": "يجتمع الأفنجرز والإكس-من والفانتاستك فور لأول مرة لمواجهة فيكتور فون دوم، في معركة مصيرية عبر الأكوان المتوازية.",
 "Ray Gunn": "في مدينة مستقبلية يتشاركها البشر والفضائيون، يحقق المحقق الخاص راي غان في قضية غامضة على نهج أفلام النوار، من المخرج براد بيرد.",
 "The Debut": "تنضم ربة المنزل الخجولة مونا إلى إنتاج مسرحي مجتمعي، فتشتعل حرب فنية صغيرة تكشف طموحها المدفون، في كوميديا موسيقية من جيسي أيزنبرغ.",
 "Bad Day": "تعد الأم جوي ابنتها بحضور مباراتها، لكن سلسلة عوائق عبثية لا تنتهي تقف في طريقها طوال اليوم، في كوميديا حركة بكاميرون دياز.",
 "Violent Night 2": "يعود سانتا كلوز المحارب لمواجهة عصابة تهدد مركزًا تجاريًا ليلة عيد الميلاد، وتنضم إليه هذه المرة السيدة كلوز في القتال.",
 "La Bola Negra": "ملحمة إسبانية من لوس خافيس تتشابك فيها حيوات ثلاثة رجال عبر أعوام 1932 و1937 و2017، مستوحاة من عمل غير مكتمل للوركا.",
 "The Man with the Bag": "يُسرق كيس هدايا سانتا كلوز، فيستعين بمجرم تائب لاستعادته قبل عيد الميلاد، في كوميديا حركة عائلية بأرنولد شوارزنيغر.",
 "Dune: Part Three": "تتواصل ملحمة بول أتريديس في عالم أراكيس الصحراوي بعد صعوده إلى السلطة، حيث تتصاعد الحروب والصراعات على التوابل ومصير الإمبراطورية.",
 "Ink": "دراما تاريخية وسيرة من المخرج داني بويل تتناول عالم الصحافة وصناعة الأخبار وصراعات القوة داخلها.",
 "In Waves": "دراما رومانسية متحركة دافئة عن الحب والفقد وركوب الأمواج، مستوحاة من قصة حقيقية مؤثرة.",
 "King": "فيلم حركة وإثارة هندي يقوم فيه شاروخان بدور قاتل من العالم السفلي يواجه خصومًا خطرين في صراع دموي على النفوذ.",
 "Werwulf": "رعب تاريخي من روبرت إيغرز في إنجلترا القرون الوسطى، حيث يرعب مخلوق مستذئب قرية معزولة ويوقظ مخاوفها الدينية والبدائية.",
 "Look Back": "تتنافس طالبتان موهوبتان في رسم المانجا وتتقاربان عبر الفن، في قصة مؤثرة عن الصداقة والطموح والفقد.",
 "Children of Blood and Bone": "في مملكة أوريشا الخيالية، تنطلق الشابة زيلي لإعادة السحر الذي قضى عليه الملك الظالم، وترافقها أميرة هاربة في رحلة ملحمية خطرة.",
 "The Rescue": "دراما وإثارة عن مهمة إنقاذ محفوفة بالمخاطر تختبر شجاعة أبطالها وحدود تضحيتهم.",
 "Ice Age: Boiling Point": "تعود حيوانات العصر الجليدي في مغامرة متحركة جديدة تواجه فيها تغيرات مناخية وبركانية تهدد عالمها المتجمد.",
 "Vinland Saga": "يشهد الفتى ثورفين مقتل والده المحارب الأسطوري فيسعى للانتقام، ثم يكتشف عبر الحروب والمآسي معنى العنف والسلام الحقيقي.",
 "Severance": "يخضع موظفو شركة لومون لعملية تفصل ذكريات العمل عن الحياة الشخصية، فيبدأ مارك وزملاؤه اكتشاف أسرار الشركة وهوياتهم الأخرى.",
 "Dark": "يختفي طفل في بلدة فيندن الألمانية فينكشف سر كهوف تربط أربع عائلات عبر أجيال وسفر معقد عبر الزمن.",
 "Artificial": "دراما كوميدية من لوكا غوادانينو تدور في عالم الذكاء الاصطناعي وشركات التقنية وطموحات صانعيها.",
 "Behemoth!": "دراما موسيقية من توني غيلروي عن عازف تشيلو، يؤديه بيدرو باسكال، يعود إلى لوس أنجلوس لمواجهة ماضيه وعائلته.",
 "Tender Loving Care": "دراما إنسانية هادئة من مايك لي عن أشخاص عاديين وعلاقاتهم اليومية بما فيها من حنان وصراعات صامتة.",
 "Love & War": "دراما تاريخية فخمة من سانجاي ليلا بهنسالي عن مثلث حب وصراع في زمن الحرب، ببطولة رانبير كابور وعاليا بهات وفيكي كوشال.",
 "Wife and Dog": "إثارة جريمة درامية بأنطوني هوبكنز وروزاموند بايك عن الزواج والخيانة والأسرار التي تنقلب إلى خطر.",
 "12 Angry Men": "يتداول اثنا عشر محلفًا قضية شاب متهم بالقتل، ويقاوم أحدهم الإجماع المتسرع مطالبًا بفحص الأدلة والشك المعقول.",
 "Alien": "تستجيب سفينة الشحن نوسترومو لنداء استغاثة من كوكب مهجور، فيصعد على متنها مخلوق قاتل يطارد الطاقم واحدًا تلو الآخر.",
 "Amadeus": "يروي المؤلف سالييري، الغارق في الغيرة، قصة عبقرية موتسارت الصاخبة وصراعه مع موهبة لا يستطيع مجاراتها.",
 "Attack on Titan": "تحتمي البشرية خلف أسوار عملاقة من عمالقة يلتهمون البشر، وينضم إيرين إلى فيلق الاستطلاع بعد تدمير بلدته لكشف سر العمالقة.",
 "Better Call Saul": "يتحول المحامي الصغير جيمي ماكغيل تدريجيًا، عبر الخيبات والاختيارات الفاسدة، إلى المحامي الإجرامي سول غودمان.",
 "Breaking Bad": "يُصاب مدرس الكيمياء والتر وايت بالسرطان فيصنع الميثامفيتامين لتأمين عائلته، وينحدر إلى عالم الجريمة حتى يصبح وحشًا.",
 "Casablanca": "يدير ريك مقهى في الدار البيضاء إبان الحرب العالمية الثانية، وتعود حبيبته السابقة إلسا مع زوجها المقاوم طالبة مساعدته للهروب.",
 "Chernobyl": "يعيد المسلسل بناء كارثة تشيرنوبيل النووية عام 1986 وتضحيات العلماء والعمال والجنود الذين احتووا آثارها رغم إنكار النظام.",
 "Code Geass": "يحصل الأمير المنفي ليلوش على قوة الغياس التي تأمر أي شخص، فيقود تمردًا مقنعًا ضد إمبراطورية بريتانيا التي احتلت اليابان.",
 "Cowboy Bebop": "يجوب صائدو الجوائز سبايك وجيت وفاي وإد وإين الفضاء على متن بيبوب، مطاردين المجرمين وهاربين من ماضي كل منهم.",
 "Death Note": "يعثر الطالب لايت ياغامي على دفتر يقتل من يُكتب اسمه فيه، فيبدأ تطهير المجرمين ويطارده المحقق العبقري إل.",
 "Fargo": "تتشابك جرائم عادية لأشخاص عاديين في مينيسوتا الثلجية مع عصابات محترفة، في قصص جريمة سوداء ساخرة مستقلة كل موسم.",
 "Fight Club": "يؤسس موظف أرق وصديقه الغامض تايلر نادي قتال سريًا يتحول إلى حركة فوضوية تهدد النظام والمجتمع الاستهلاكي.",
 "Forrest Gump": "يعيش فورست، الطيب محدود الذكاء، عقودًا من التاريخ الأمريكي ويؤثر دون قصد في أحداث كبرى، مدفوعًا بحبه لجيني.",
 "Fullmetal Alchemist: Brotherhood": "يفقد الأخوان إدوارد وألفونس إلريك جسديهما في محاولة إحياء أمهما بالخيمياء، فيسافران بحثًا عن حجر الفلاسفة لاستعادة ما فقداه.",
 "Game of Thrones": "تتصارع عائلات ويستروس النبيلة على العرش الحديدي بينما يقترب شتاء طويل وتهديد الموتى من الشمال وتصحو التنانين في الشرق.",
 "Gladiator": "يُخان الجنرال الروماني ماكسيموس ويُستعبد ليصبح مصارعًا في الكولوسيوم، ساعيًا للانتقام من الإمبراطور كومودوس قاتل عائلته.",
 "Gone Girl": "تختفي إيمي دن في عيد زواجها الخامس فيصبح زوجها نيك المشتبه الأول، وتنكشف طبقات من الخداع والتلاعب الإعلامي والزواجي.",
 "GoodFellas": "ينضم هنري هيل منذ صغره إلى المافيا ويصعد في عالمها البراق العنيف، حتى ينهار كل شيء بالمخدرات والخيانة والمطاردة.",
 "Hunter x Hunter": "ينطلق غون فريكس ليصبح صيادًا محترفًا مثل والده الغائب، ويرافق كيلوا وكورابيكا وليوريو في اختبارات ومغامرات تزداد ظلمة.",
 "Inception": "يقود كوب فريقًا يسرق الأسرار من الأحلام، ويُكلف بمهمة أخيرة مستحيلة: زرع فكرة في عقل رجل أعمال دون أن يشعر.",
 "Interstellar": "تسافر بعثة عبر ثقب دودي بحثًا عن كوكب صالح للبشرية المهددة بالمجاعة، ويترك كوبر أطفاله في رحلة يعبث فيها الزمن بكل شيء.",
 "Last Embrace": "يخرج عميل الاستخبارات هاري هانان من مصحة نفسية بعد مقتل زوجته، فيتلقى تهديدات غامضة ويتورط مع امرأة غريبة ومؤامرة قاتلة.",
 "Memories of Murder": "يحقق محققان متناقضان في سلسلة قتل نساء في كوريا الريفية الثمانينيات، وسط أدلة شحيحة وضغط سياسي واجتماعي خانق.",
 "Mob Psycho 100": "يمتلك الفتى الخجول موب قوى نفسية هائلة يكبتها خوفًا من إيذاء الآخرين، ويعمل مع مدعٍ روحي بينما تنمو مشاعره وقوته.",
 "Oldboy": "يُحتجز أوه داي سو خمسة عشر عامًا دون تفسير، ثم يُطلق سراحه ليبحث عن سجانه وينتقم، فيكتشف حقيقة أفظع من السجن.",
 "Once Upon a Time in America": "يستعيد المجرم العجوز نودلز ذكريات صعوده مع أصدقائه في عصابات نيويورك منذ الطفولة حتى الخيانة والندم.",
 "Parasite": "تتسلل عائلة فقيرة للعمل لدى عائلة ثرية بوثائق مزورة، فيتصاعد صراع طبقي خفي ينفجر بعنف غير متوقع.",
 "Paris, Texas": "يظهر ترافيس صامتًا في صحراء تكساس بعد سنوات من الاختفاء، فيستعيد علاقته بابنه ويبحث عن زوجته السابقة جين.",
 "Pulp Fiction": "تتشابك قصص قاتلين مأجورين وملاكم وزوجة زعيم عصابة في لوس أنجلوس، بسرد غير خطي وحوارات أيقونية وعنف مفاجئ.",
 "Ran": "يقسم اللورد العجوز هيديتورا مملكته بين أبنائه الثلاثة فيتحولون إلى أعداء، في ملحمة كوروساوا عن السلطة والجنون والخراب.",
 "Schindler's List": "ينقذ رجل الأعمال الألماني أوسكار شندلر أكثر من ألف يهودي من المحرقة بتوظيفهم في مصانعه، متحولًا من انتهازي إلى منقذ.",
 "Seven Samurai": "يستأجر فلاحون فقراء سبعة ساموراي لحماية قريتهم من قطاع الطرق، في ملحمة كوروساوا عن الشرف والتضحية والطبقات.",
 "Spirited Away": "تضل تشيهيرو طريقها إلى عالم أرواح وتعمل في حمام الساحرة يوبابا لإنقاذ والديها المتحولين إلى خنازير والعودة لعالمها.",
 "The Dark Knight": "يواجه باتمان الجوكر، الفوضوي الذي يزرع الرعب في غوثام ويختبر حدود الأبطال والمدينة الأخلاقية، بينما يسقط المدعي هارفي دنت.",
 "The Departed": "يتسلل شرطي سري إلى عصابة بوسطن بينما يتسلل رجل العصابة إلى الشرطة، ويطارد كل منهما الآخر دون أن يعرف هويته.",
 "The Godfather": "يقود دون فيتو كورليوني عائلة مافيا قوية، ويتحول ابنه الأصغر مايكل من بطل حرب رافض للجريمة إلى وريثها البارد.",
 "The Godfather Part II": "يصعد مايكل كورليوني في إمبراطوريته الإجرامية بينما نستعيد صعود والده فيتو الشاب من مهاجر فقير إلى دون مهيب.",
 "The Lord of the Rings: The Fellowship of the Ring": "يحمل الهوبيت فرودو الخاتم الأوحد في رحلة لتدميره في موردور، برفقة رفقة من البشر والجان والأقزام والهوبيت.",
 "The Lord of the Rings: The Return of the King": "تخوض جيوش البشر معركتها الأخيرة ضد ساورون بينما يقترب فرودو وسام من جبل الهلاك لتدمير الخاتم.",
 "The Matrix": "يكتشف المبرمج نيو أن عالمه محاكاة حاسوبية تسيطر عليها الآلات، وينضم للمقاومة التي تراه المختار لتحرير البشرية.",
 "The Prestige": "يتنافس ساحران في لندن الفيكتورية على خدعة النقل الآني، فيتحول التنافس إلى هوس مدمر وأسرار قاتلة.",
 "The Shawshank Redemption": "يُسجن المصرفي آندي دوفرين ظلمًا لقتل زوجته، فيبني عبر عقود صداقة مع ريد وخطة صبورة للحرية والأمل.",
 "Shawshank": "يُسجن المصرفي آندي دوفرين ظلمًا لقتل زوجته، فيبني عبر عقود صداقة مع ريد وخطة صبورة للحرية والأمل.",
 "The Silence of the Lambs": "تستعين المتدربة كلاريس ستارلينغ بالقاتل العبقري هانيبال ليكتر المحبوس للقبض على قاتل متسلسل يسلخ ضحاياه.",
 "The Sopranos": "يوازن زعيم المافيا توني سوبرانو بين إمبراطوريته الإجرامية وعائلته ونوبات هلعه، في جلسات علاج نفسي تكشف تناقضاته.",
 "The Wire": "يرصد المسلسل مدينة بالتيمور من كل جوانبها: الشرطة وتجار المخدرات والميناء والمدارس والسياسة والصحافة، كنظام واحد متشابك.",
 "Toy Story": "يغار راعي البقر وودي، لعبة آندي المفضلة، من رائد الفضاء باز لايتيير الجديد، فيضيعان معًا ويتعلمان الصداقة.",
 "Up": "يربط الأرمل العجوز كارل آلاف البالونات ببيته ليطير إلى شلالات الجنة، فيرافقه الكشاف الصغير راسل في مغامرة مؤثرة.",
 "Whiplash": "يتدرب عازف الطبول الشاب أندرو تحت قيادة المعلم القاسي فليتشر الذي يدفعه بعنف نفسي نحو الكمال أو الانهيار.",
 "Zodiac": "يطارد رسام الكاريكاتير روبرت غرايسميث ومحققون وصحفيون قاتل زودياك الغامض في سان فرانسيسكو عبر سنوات من الأدلة المحبطة.",
 /* v38 Arabic synopses */
 "المومياء": "تكتشف قبيلة في صعيد مصر مقبرة فرعونية غنية وتتاجر بآثارها سرًا، فيتمزق الشاب ونيس بين ولائه لقبيلته وضميره تجاه تراث بلاده.",
 "باب الحديد": "يعمل قناوي الأعرج بائعًا للصحف في محطة مصر ويعشق هنومة بائعة المشروبات، فيتحول حبه المرفوض إلى هوس خطير وسط عالم المحطة الصاخب.",
 "الأرض": "يقاوم فلاحو قرية مصرية في الثلاثينيات مصادرة أراضيهم لصالح الإقطاعي والحكومة، ويقودهم محمد أبو سويلم في صراع مرير على الأرض والكرامة.",
 "الكيت كات": "يعيش الشيخ حسني الكفيف في حي الكيت كات مستمتعًا بالحشيش والموسيقى وكاشفًا أسرار الحي، بينما يحلم ابنه يوسف بالهجرة من ضيق الحال.",
 "عمارة يعقوبيان": "تتشابك حيوات سكان عمارة يعقوبيان بوسط القاهرة من الصحفي العجوز إلى الشاب المتطرف، في لوحة جريئة عن الفساد والطبقات والدين والسلطة.",
 "الفيل الأزرق": "يعود الطبيب النفسي يحيى للعمل في مستشفى العباسية فيعالج صديقه المتهم بقتل زوجته، وتقوده حبوب الفيل الأزرق إلى عوالم غامضة من الذاكرة والجن.",
 "تراب الماس": "يجد الصيدلي طه والده مقتولًا فيكتشف أنه كان يقتل المجرمين بتراب الماس، وينجذب إلى شبكة فساد وجرائم متسلسلة في القاهرة.",
 "كفرناحوم": "يعيش الطفل زين في فقر مدقع بأحياء بيروت المهمشة، وبعد سجنه لطعن رجل يقاضي والديه لأنهما أنجباه في عالم لا يرحم.",
 "ذيب": "يرافق الفتى البدوي ذيب شقيقه في رحلة عبر صحراء الحجاز إبان الحرب العالمية الأولى، فيضطر بعد مقتل رفاقه إلى النجاة وحده بذكائه.",
 "عمر": "يعبر الشاب الفلسطيني عمر جدار الفصل ليلتقي حبيبته، وبعد اعتقاله يجبره الاحتلال على العمل مخبرًا فيتمزق بين الحب والولاء والخيانة.",
 "الجنة الآن": "يُختار الصديقان الفلسطينيان سعيد وخالد لتنفيذ عملية انتحارية في تل أبيب، فيقضيان ليلتهما الأخيرة مترددين بين القناعة والشك والحياة.",
 "على كف عفريت": "تتعرض الطالبة مريم للاغتصاب على يد شرطيين في تونس، وتخوض ليلة طويلة بين المستشفيات وأقسام الشرطة بحثًا عن حقها في الإبلاغ.",
 "يد إلهية": "يعيش رجل فلسطيني في الناصرة حبًا محاصرًا بالحواجز، في سلسلة مشاهد ساخرة ومؤلمة عن الاحتلال والحياة اليومية تحت القهر.",
 "بحب السيما": "يعشق الطفل نعيم السينما بينما يحرمها والده المتدين بصرامة، فتتصادم براءة الطفولة والفن مع التزمت داخل أسرة قبطية في القاهرة.",
 "سهر الليالي": "تتشابك قصص أربعة أزواج من الأصدقاء في القاهرة بين الزواج والخيانة والحب القديم، في ليلة واحدة تغير علاقاتهم جميعًا.",
 "أسماء": "تكافح أسماء، المصابة بفيروس الإيدز، لإجراء عملية جراحية ترفضها المستشفيات خوفًا من العدوى، وتواجه وصمة المجتمع بشجاعة نادرة.",
 "Tokyo Story": "يسافر زوجان عجوزان من الريف لزيارة أبنائهما في طوكيو، فينشغل الأبناء بحياتهم ولا يجد الوالدان الدفء إلا عند زوجة ابنهما الأرملة.",
 "Ikiru": "يكتشف الموظف العجوز واتانابي إصابته بسرطان قاتل، فيبحث عن معنى لحياته الفارغة ويكرس أيامه الأخيرة لبناء حديقة لأطفال حي فقير.",
 "Rashomon": "يُروى مقتل ساموراي واغتصاب زوجته بأربع روايات متناقضة من الشهود والمتهم والضحية، فتضيع الحقيقة بين الأنانية والكذب.",
 "Shoplifters": "تعيش عائلة فقيرة على السرقة الصغيرة في طوكيو وتأوي طفلة مهملة، فينكشف سرها ويُختبر معنى العائلة الحقيقي.",
 "Drive My Car": "يمثل المخرج يوسوكي مسرحية تشيخوف في هيروشيما بعد وفاة زوجته، وترافقه سائقة شابة صامتة في رحلة لمواجهة الحزن والذنب.",
 "Godzilla Minus One": "بعد الحرب العالمية الثانية يهاجم غودزيلا اليابان المدمرة أصلًا، ويحاول طيار سابق جبان أن يكفر عن خوفه ويحمي من يحب.",
 "Burning": "يلتقي الكاتب الفقير جونغ سو بصديقة طفولته هيمي ثم بصديقها الغني الغامض بن، وبعد اختفائها يتصاعد شكه وغضبه حتى الانفجار.",
 "The Handmaiden": "تُزرع النشالة سوكي خادمة لدى وريثة يابانية ثرية لخداعها وسرقتها، فتنقلب الخطة إلى حب وخداع متبادل معقد.",
 "I Saw the Devil": "يقتل سفاح خطيبة عميل الاستخبارات سو هيون، فيطارده العميل ويعذبه مرارًا دون قتله، حتى يتحول هو نفسه إلى وحش.",
 "Train to Busan": "ينتشر فيروس الزومبي في كوريا ويحاصر ركاب قطار متجه إلى بوسان، فيقاتل أب أناني لحماية ابنته الصغيرة وسط الفوضى.",
 "Decision to Leave": "يحقق المحقق هاي جون في وفاة رجل سقط من جبل، ويقع في حب أرملته الصينية الغامضة رغم شكه في تورطها.",
 "In the Mood for Love": "يكتشف جاران في هونغ كونغ الستينيات أن زوجيهما على علاقة، فيتقاربان بحذر شديد دون أن يخونا بدورهما، في حب مكبوت مؤلم.",
 "Crouching Tiger, Hidden Dragon": "يسرق لص مقنع سيف المحارب الأسطوري لي مو باي، فتطارده المحاربة يو شو لين والفتاة النبيلة المتمردة جين في عالم فنون قتال طائر.",
 "Hero": "يروي محارب غامض لإمبراطور الصين كيف قتل ثلاثة قتلة كانوا يهددونه، فتتكشف روايات ملونة متداخلة عن الحقيقة والتضحية.",
 "Farewell My Concubine": "يرتبط ممثلا أوبرا بكين منذ الطفولة بصداقة وحب معقد عبر عقود من الحروب والثورة الثقافية التي تدمر حياتهما.",
 "Chungking Express": "تتشابك قصتا شرطيين وحيدين في هونغ كونغ يعشقان نساء غامضات، في فيلم نابض بالألوان والموسيقى والحنين.",
 "Raise the Red Lantern": "تصبح الطالبة سونغليان الزوجة الرابعة لثري، فتدخل صراعًا قاسيًا مع الزوجات على رضا الزوج الذي يعلنه بإضاءة فانوس أحمر.",
 "3 Idiots": "يدخل رانشو وصديقاه كلية هندسة صارمة فيتحدى نظام الحفظ والضغط، وبعد سنوات يبحث الصديقان عنه لكشف سره.",
 "Dangal": "يدرب المصارع السابق ماهافير ابنتيه غيتا وبابيتا على المصارعة رغم سخرية القرية، حتى تصلا إلى بطولات العالم والأولمبياد.",
 "Lagaan": "يتحدى فلاحو قرية هندية ضباط الاحتلال البريطاني في مباراة كريكيت، فإن فازوا أُعفيت قريتهم من الضريبة ثلاث سنوات.",
 "Sholay": "يستأجر شرطي سابق متقاعد مجرمين صديقين للقبض على قاطع الطريق غبار سينغ الذي قتل عائلته، في ملحمة حركة وصداقة خالدة.",
 "Andhadhun": "يتظاهر عازف البيانو أكاش بالعمى، فيشهد جريمة قتل نجم سينمائي سابق ويتورط في سلسلة خداع ومطاردات لا تنتهي.",
 "Tumbbad": "يبحث فيناياك عن كنز إله ملعون مخبأ في قرية تمطر دائمًا، فيقوده الطمع إلى لعنة تلتهم أجيال عائلته.",
 "RRR": "يلتقي الثائر بهيم والضابط راما في دلهي الاستعمارية ويتصادقان دون أن يعرف كل منهما مهمة الآخر، قبل انفجار المواجهة.",
 "Pather Panchali": "يعيش الطفل أبو وأخته دورغا في فقر ريفي ببنغال، فيرصد الفيلم فرحهما الصغير ومآسي الأسرة بعين شاعرية خالدة.",
 "Winter Sleep": "يدير الممثل المتقاعد آيدين فندقًا في كبادوكيا ويتصادم مع زوجته الشابة وأخته ومستأجريه الفقراء في شتاء يكشف غروره وعزلته.",
 "Once Upon a Time in Anatolia": "يبحث شرطيون وطبيب ومدعٍ مع قاتلين عن جثة دفناها في سهوب الأناضول، فتتحول الليلة الطويلة إلى تأمل في الحياة والموت والذنب.",
 "Uzak": "يستضيف المصور المطلق محمود قريبه الريفي يوسف الباحث عن عمل في إسطنبول، فيتصادم عالمهما ويزداد كل منهما وحدة.",
 "Head-On": "يتزوج التركيان الألمانيان جاهيت وسيبل زواجًا صوريًا لتهرب من أهلها، فيتحول إلى حب عنيف مدمر في هامبورغ وإسطنبول.",
 "Mustang": "تُحبس خمس أخوات يتيمات في قرية تركية محافظة بعد لعبهن مع صبيان، فيقاومن الزواج القسري بروح متمردة مؤلمة.",
 "The Wild Pear Tree": "يعود سنان إلى قريته بعد الجامعة حالمًا بنشر روايته، فيصطدم بديون والده المقامر وبضيق الحياة الريفية التركية.",
 "Ethos": "تتشابك حيوات عاملة نظافة متدينة وطبيبة نفسية علمانية وآخرين في إسطنبول، كاشفة انقسامات تركيا الدينية والطبقية والاجتماعية.",
 "Persona": "يكتشف الموظف المتقاعد آغا إصابته بألزهايمر فيقرر قتل من ظلموه قبل أن ينسى، وتطارده محققة شابة في إثارة تركية استثنائية.",
 "Magnificent Century": "يروي المسلسل صعود السلطان سليمان القانوني وحبه للجارية هرم التي تصبح زوجته، وصراعات القصر العثماني على السلطة.",
 "Resurrection Ertugrul": "يقود أرطغرل قبيلته التركية في القرن الثالث عشر بين المغول والصليبيين والبيزنطيين، ممهدًا لقيام الدولة العثمانية.",
 "Spider-Man: Into the Spider-Verse": "يكتسب المراهق مايلز موراليس قوى عنكبوتية ويلتقي نسخًا من سبايدرمان من أكوان متوازية لإنقاذ مدينته من الملك بين.",
 "Inside Out": "تتحكم مشاعر الفرح والحزن والخوف والغضب والاشمئزاز في عقل الطفلة رايلي، وتخوض الفرح والحزن رحلة لإنقاذ ذكرياتها بعد انتقال أسرتها.",
 "WALL-E": "ينظف الروبوت وال-إي الأرض المهجورة المليئة بالقمامة وحيدًا، حتى تهبط الروبوت إيف فيقع في حبها ويقود البشرية للعودة.",
 "Ratatouille": "يحلم الفأر ريمي بأن يصبح طاهيًا في باريس، فيتحالف مع عامل مطبخ أخرق ليطبخ سرًا تحت قبعته في مطعم فاخر.",
 "Finding Nemo": "يبحث سمك المهرج مارلين عن ابنه نيمو المفقود عبر المحيط برفقة دوري فاقدة الذاكرة، متعلمًا أن يثق ويترك ابنه يكبر.",
 "Shrek": "يضطر الغول شريك لإنقاذ الأميرة فيونا من تنين ليستعيد مستنقعه، فيقع في حبها رغم سرها الليلي، برفقة الحمار الثرثار.",
 "The Lion King": "يهرب الشبل سيمبا بعد مقتل والده الملك موفاسا على يد عمه سكار، ثم يعود كبيرًا ليستعيد عرشه ويواجه ماضيه.",
 "How to Train Your Dragon": "يصادق الفتى هيكاب، ابن زعيم صائدي التنانين، التنين الجريح توثليس سرًا، فيغير فهم قبيلته كلها للتنانين.",
 "Princess Mononoke": "يسافر الأمير أشيتاكا بحثًا عن علاج لعنة، فيتورط في حرب بين مدينة حديدية وآلهة الغابة والفتاة الذئبة سان.",
 "Grave of the Fireflies": "يحاول الفتى سيتا حماية أخته الصغيرة سيتسوكو من الجوع والقصف في اليابان نهاية الحرب العالمية الثانية.",
 "Akira": "يكتسب تيتسوو قوى نفسية مدمرة بعد تجربة عسكرية في نيو طوكيو، فيحاول صديقه كانيدا إيقافه قبل كارثة جديدة.",
 "Perfect Blue": "تترك المغنية ميما فرقتها لتصبح ممثلة، فيطاردها معجب مهووس وتبدأ هويتها بالانهيار بين الواقع والوهم.",
};
const LOGO_POSTERS=new Set([]); // v15: Dark/Severance now real key-art posters (TMDB, HEAD-verified)
/* v170 (Ahmad 17:39 «الفيلم ده animation ولا adaptation؟»):
   verified — Look Back (2026) is Hirokazu Koreeda's LIVE-ACTION
   adaptation of Tatsuki Fujimoto's manga (GKIDS, 30 Dec 2026);
   the anime is the separate 2024 film. Root cause was general:
   title-only maps (genres/ratings/poster/synopsis) let one
   version's data pose as another's. Same title + different year
   = different work, everywhere: VERSION_IDENTITY pins type,
   genres, form label and which embedded data may apply. */
const VERSION_IDENTITY={
 /* v178: each version carries ITS OWN verified poster. The
    title-only POSTERS["Look Back"] art is the 2026 live-action
    poster (knit caps in snow, 9.11 date) and it leaked onto the
    2024 anime card because the card passed no year/type to the
    poster layer. 2024 art = the anime theatrical poster. */
 "look back|2026":{type:"movie",genres:["drama"],formAr:"اقتباس حيّ (تمثيلي) من المانجا — ليس أنمي",wiki:"Look Back (2026 film)",suppressEmbedded:true,
   poster:"https://image.tmdb.org/t/p/w500/sxiJhMNTBRvQgMnB9H4VIVdQfW9.jpg"},
 "look back|2024":{type:"anime",genres:["animation","drama"],formAr:"فيلم أنمي مقتبس من المانجا",wiki:"Look Back (2024 film)",
   poster:"https://upload.wikimedia.org/wikipedia/en/e/eb/Look_Back_%28%E3%83%AB%E3%83%83%E3%82%AF%E3%83%90%E3%83%83%E3%82%AF%2C_2024%29_film_poster.jpg"},
};
const versionIdentity=(title,year)=>year?VERSION_IDENTITY[normTitle(canonTitle(title))+"|"+year]||null:null;
/* A title with pinned versions is AMBIGUOUS without its year:
   title-only embedded/cache/library art must never pose as a
   specific version. */
const hasVersionIdentity=title=>Object.keys(VERSION_IDENTITY)
  .some(k=>k.startsWith(normTitle(canonTitle(title))+"|"));
const metaFor=(title,wiki,year)=>{ const vi=versionIdentity(title,year);
  if(vi?.suppressEmbedded) return {imdb:null,rt:null,lb:null,wiki:wiki||vi.wiki||title};
  return {imdb:TITLE_META[title]?.imdb??null,rt:TITLE_META[title]?.rt??null,lb:TITLE_META[title]?.lb??null,wiki:wiki||vi?.wiki||TITLE_META[title]?.wiki||title}; };
/* v26 symmetric 3-service rating row: IMDb /10, Rotten Tomatoes %,
   Letterboxd /5. Cells are icon+value for space; the full service
   name is in title + aria-label (never an abbreviation).
   Verified values only (checked 2026-12-22); unknown = «—», never invented. */
/* v82: fetched ratings for ANY card (library, updates, recs, sections)
   persist in ratings-cache; ratingsRow merges embedded TITLE_META +
   library movie + fetched cache, so a fetched value can never be
   invisible. Scales are explicit: IMDb ★/10, Rotten Tomatoes %,
   Letterboxd ★/5. «—» only when truly no rating exists yet. */
const ratingsCache=store.get("ratings-cache",{});
/* v141: a stale copy must never overwrite newer fetched ratings
   with its older cache object — every persist unions with stored,
   non-null values win, newest check stamp kept. */
function persistRatingsCache(){
  try{ const stored=store.get("ratings-cache",{})||{};
    for(const [k,v] of Object.entries(stored)){ if(!v||typeof v!=="object") continue;
      const c=ratingsCache[k]||(ratingsCache[k]={});
      for(const f of ["imdb","rt","lb","rtKind","v"]) if(c[f]==null&&v[f]!=null) c[f]=v[f];
      if(v.ext) c.ext={...(v.ext||{}),...(c.ext||{})};
      c.checked=Math.max(c.checked||0,v.checked||0)||undefined; }
  }catch{}
  trimInMemoryCaches(false); /* v172: bounded before every write */
  return store.set("ratings-cache",ratingsCache);
}
async function fetchRatingsFor(title,year,type){
  const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
  const lib0=libByTitle(title,year);
  const primary=titleAliases(title)[1]||title;
  const altName=lib0?.originalTitle||(primary!==title?title:null); const altQ=altName&&altName!==primary?`&alt=${enc(altName)}`:"";
  const j=await fetchProxyJson(`${base}/ratings-lookup?title=${enc(primary)}&year=${year||""}&type=${type||"movie"}${altQ}&id=${enc(imdbIdOf(lib0)||"")}`,12000);
  const k=ratingsKey(title,year), c=ratingsCache[k]||{};
  if(j.imdb!=null)c.imdb=j.imdb; if(j.rt!=null){c.rt=j.rt;c.rtKind=j.rtKind||"critics";} if(j.lb!=null)c.lb=j.lb;
  if(j.ext)c.ext={...(c.ext||{}),...j.ext};
  c.checked=Date.now(); c.v=153; ratingsCache[k]=c;
  const lib=libByTitle(title,year);
  if(lib){ if(j.imdb!=null&&lib.imdb==null)lib.imdb=j.imdb;
    if(j.rt!=null){lib.rt=j.rt;lib.rtKind=j.rtKind||"critics";} if(j.lb!=null)lib.lb=j.lb;
    if(j.ext)lib.ext={...(lib.ext||{}),...j.ext}; lib.rtLbChecked=Date.now(); lib.rtLbV=153; }
  persistRatingsCache(); paintRatings(title,year);
  return mergedRatings(title,year);
}
/* v100: mergedRatings/fillRtLb scanned the whole library per title
   (1500 x 1125 normTitle every 10s = visible jank). One index. */
var libIndex=null;
function libByTitle(title,year){
  if(!libIndex||libIndex.n!==dataVersion+"|"+state.movies.length){
    const map=new Map();
    for(const m of state.movies) for(const k of identityKeys(m.title,m.originalTitle)){
      if(!map.has(k)) map.set(k,[]); if(!map.get(k).includes(m)) map.get(k).push(m); }
    libIndex={n:dataVersion+"|"+state.movies.length,map};
  }
  const arr=[...new Set(identityKeys(title).flatMap(k=>libIndex.map.get(k)||[]))];
  return arr.find(m=>!year||!m.year||Math.abs(m.year-Number(year))<=1)||null;
}
const ratingsKey=(title,year)=>normTitle(canonTitle(title))+"|"+(year||"");
function mergedRatings(title,year,src){
  const meta=metaFor(title,null,year);
  const lib=src||libByTitle(title,year);
  const c=ratingsCache[ratingsKey(title,year)]||(versionIdentity(title,year)?{}:ratingsCache[ratingsKey(title,null)]||{});
  return {imdb:lib?.imdb??c.imdb??meta.imdb??null, rt:lib?.rt??c.rt??meta.rt??null, rtKind:lib?.rtKind??c.rtKind??meta.rtKind??null, lb:lib?.lb??c.lb??meta.lb??null};
}
/* v101 (Ahmad 21:36-21:37): his own rating in a small box on the
   title PANEL (not on the poster itself), wherever the title shows
   outside its page — recommendations, discovery, library, watched,
   coming soon, up next. Brainstorm was his; placement is ours. */
function myRatingBox(title,year,src){
  const r=src?.rating??libByTitle(title,year)?.rating??null;
  /* v121 (Ahmad 01:17): the v120 reserved empty row aligned the
     baselines but left a visible dead gap between platform ratings
     and synopsis/reason. No slot now: synopsis sits directly under
     ratings, and a present rating chip overlays the synopsis first
     line (CSS), so neighbours never shift. */
  if(!r) return "";
  return `<span class="my-rating-box" role="note" aria-label="تقييمي ${r} من 10">⭐ تقييمي <b dir="ltr">${r}/10</b></span>`;
}
/* v108 (Ahmad 23:39): watched but unrated -> small tappable rating
   panel in the SAME slot the rated box occupies, so cards stay
   symmetric with no empty gap. Tap opens 10 stars in place. */
function ratePanelBox(title,year,type){
  if(typeof releaseState==="function"&&!releaseState(title,year).released&&!isWatchedTitle(title,year)) return "";
  return `<button type="button" class="my-rating-box rate-panel" data-rate-open="${esc(title)}" data-rate-year="${year||""}" data-rate-type="${type||"movie"}" aria-label="قيّم ${esc(title)} من 10 نجوم">⭐ قيّمه <span class="rate-panel-stars" aria-hidden="true">☆☆☆☆☆</span></button>`;
}
function rateStarsHtml(title,year,type){
  return `<span class="my-rating-box rate-stars" role="group" aria-label="اختر تقييمك لـ${esc(title)} من 10">${Array.from({length:10},(_,i)=>`<button type="button" class="rate-star" data-rate-set="${i+1}" data-rate-title="${esc(title)}" data-rate-year="${year||""}" data-rate-type="${type||"movie"}" aria-label="${i+1} من 10">★</button>`).join("")}</span>`;
}
/* v156 (Ahmad 13:25): the in-card 10 stars were too small to tap
   7 or 8 surely. «قيّمه» now opens a nice card in the middle of
   the screen: two rows of five BIG stars, number under each,
   fill preview as you touch/hover, one tap saves at once and the
   card panel becomes «⭐ تقييمي x/10». Back/Escape/backdrop/×
   close one step, scroll never moves. */
function applyRating(title,year,type,n,anchorBtn){
  let m=findMovie(title,year);
  if(n&&typeof releaseState==="function"&&!releaseState(title,year,m).released&&!isWatchedTitle(title,year,m)){
    notify(`«${title}» لم يصدر بعد — التقييم يفتح بعد الصدور.`);
    return;
  }
  if(!m){ m={id:Date.now()+Math.random(),title:canonTitle(title),year,type,status:"watched",
    rating:null,fav:false,note:"",ext:null,watchedAt:new Date().toISOString(),genres:GENRE_OF[canonTitle(title)]||[]};
    state.movies.unshift(m); rememberWatched(title,year,type); }
  if(m.status!=="watched"){ m.status="watched"; rememberWatched(title,year,type); }
  rememberKnown(m.title,m.year,m.type,{originalTitle:m.originalTitle,ext:m.ext,inLibrary:true,watched:true});
  updateMovie(m,{rating:n},{inPlace:true}); /* saves+verifies+queues sync+notifies */
  if(anchorBtn&&anchorBtn.isConnected){
    const tmp=document.createElement("span"); tmp.innerHTML=myRatingBox(title,year,{rating:n});
    if(tmp.firstElementChild) anchorBtn.replaceWith(tmp.firstElementChild);
  }
  pendingBackgroundRender=true;
}
/* v165 (Ahmad 14:39 Paprika): after rating, home jumped to the
   top. Causes: history.back() browser scroll-restoration, the
   background render queued by applyRating running while/just
   after the popup closed, and no exit animation (card vanished).
   Fix: capture the exact place on open (page + side view + every
   horizontal row), defer background renders while open
   (modalOpen), animate out, then restore the place across the
   history pop — cancelled instantly if the user scrolls. */
function captureRatePlace(){
  const side=document.querySelector("#sideViewBody");
  return {y:window.scrollY||0,sideY:side?side.scrollTop:0,
    rows:[...document.querySelectorAll(".hrow")].map(r=>r.scrollLeft)};
}
function restoreRatePlace(place){
  if(!place) return;
  let cancelled=false;
  const cancel=()=>{cancelled=true;};
  addEventListener("touchmove",cancel,{passive:true,once:true});
  addEventListener("wheel",cancel,{passive:true,once:true});
  const apply=()=>{ if(cancelled) return;
    if(Math.abs((window.scrollY||0)-place.y)>1) window.scrollTo({top:place.y,behavior:"instant"});
    const side=document.querySelector("#sideViewBody");
    if(side&&Math.abs(side.scrollTop-place.sideY)>1) side.scrollTop=place.sideY;
    document.querySelectorAll(".hrow").forEach((r,i)=>{
      if(place.rows[i]&&Math.abs(r.scrollLeft-place.rows[i])>1) r.scrollLeft=place.rows[i]; });
  };
  apply(); requestAnimationFrame(apply);
  setTimeout(apply,80); setTimeout(apply,220); setTimeout(apply,420);
}
function closeRatePopup(fromPop){
  const w=document.querySelector(".rate-pop-wrap"); if(!w||w._closing) return;
  w._closing=true;
  const anchor=w._anchor, place=w._place, saved=w._saved;
  const reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  w.classList.add("closing");
  setTimeout(()=>{
    w.remove(); window.__mmzRatePop=false;
    document.body.classList.remove("rate-pop-open");
    if(anchor&&anchor.isConnected&&!saved){ try{anchor.focus({preventScroll:true});}catch{} }
    if(!fromPop){ window.__mmzRatePopping=true; history.back(); }
    restoreRatePlace(place);
  },reduced?0:150);
}
function openRatePopup(title,year,type,anchorBtn){
  document.querySelector(".rate-pop-wrap")?.remove();
  const cur=libByTitle(title,year)?.rating||0;
  const wrap=document.createElement("div");
  wrap.className="rate-pop-wrap"; wrap._anchor=anchorBtn||null; wrap._saved=false; wrap._place=captureRatePlace();
  wrap.innerHTML=`<div class="rate-pop" role="dialog" aria-modal="true" aria-label="قيّم ${esc(title)} من 10 نجوم">
    <div class="rate-pop-head"><div>
      <div class="rate-pop-kicker">⭐ قيّمه</div>
      <div class="rate-pop-title" dir="auto">${titleHtml(title)}${year?` <span class="dim" dir="ltr">(${year})</span>`:""}</div>
    </div><button type="button" class="rate-pop-close" aria-label="أغلق">✕</button></div>
    <p class="rate-pop-sub">اختر تقييمك من 10 نجوم — اضغط النجمة ويُحفظ فورًا.</p>
    <div class="rate-pop-stars" dir="ltr" role="group" aria-label="اختر تقييمك من 10">
      ${Array.from({length:10},(_,i)=>`<button type="button" class="rate-pop-star${cur>=i+1?" on":""}" data-rp-star="${i+1}" aria-label="قيّمه ${i+1} من 10" aria-pressed="${cur===i+1}"><span class="rp-glyph" aria-hidden="true">★</span><span class="rp-num" aria-hidden="true">${i+1}</span></button>`).join("")}
    </div>
    <div class="rate-pop-value" role="status" aria-live="polite">${cur?`تقييمك الحالي: ${cur} من 10`:""}</div>
    <p class="rate-pop-hint">الصف الأول من 1 إلى 5، والثاني من 6 إلى 10.</p>
  </div>`;
  document.body.appendChild(wrap);
  document.body.classList.add("rate-pop-open");
  window.__mmzRatePop=true;
  history.pushState({mmzRatePop:true},"");
  const stars=[...wrap.querySelectorAll("[data-rp-star]")];
  const value=wrap.querySelector(".rate-pop-value");
  let chosen=cur, saving=false;
  const paint=n=>{ stars.forEach(b=>{ const v=Number(b.dataset.rpStar);
      b.classList.toggle("on",v<=n); b.setAttribute("aria-pressed",String(v===n)); });
    value.textContent=n?`${n} من 10`:""; };
  stars.forEach(b=>{
    const n=Number(b.dataset.rpStar);
    b.addEventListener("pointerenter",()=>{ if(!saving) paint(n); });
    b.addEventListener("focus",()=>{ if(!saving) paint(n); });
    b.addEventListener("click",ev=>{ ev.stopPropagation(); if(saving) return; saving=true; chosen=n; paint(n);
      value.textContent=`حُفظ تقييمك: ${n} من 10 ✓`;
      applyRating(title,year,type,n,anchorBtn); wrap._saved=true;
      setTimeout(()=>closeRatePopup(false),260); });
  });
  wrap.querySelector(".rate-pop-stars").addEventListener("pointerleave",()=>{ if(!saving) paint(chosen); });
  wrap.querySelector(".rate-pop-close").onclick=()=>closeRatePopup(false);
  wrap.addEventListener("click",ev=>{ if(ev.target===wrap) closeRatePopup(false); });
  wrap.querySelector(".rate-pop").addEventListener("click",ev=>ev.stopPropagation());
  try{ wrap.querySelector(".rate-pop-close").focus({preventScroll:true}); }catch{}
}
/* v121 (Ahmad 01:17): watchlist/library cards showed only the
   generic «من قائمتك — أتشاهده الليلة؟» — no synopsis. Actual Arabic
   synopsis on the card: embedded SYNOPSIS_AR / cached titleInfo
   instantly, otherwise fetched in background (same sources/cache as
   detail, no trailer) for visible cards first and painted in place. */
function cardSynopsisText(title,year,type){
  const t=canonTitle(title);
  const vi=versionIdentity(t,year);
  if(vi?.suppressEmbedded) return "اقتباس حيّ (تمثيلي) بإخراج هيروكازو كوريئيدا من مانجا تاتسوكي فوجيموتو — تتنافس طالبتان موهوبتان في رسم المانجا وتتقاربان عبر الفن، في قصة مؤثرة عن الصداقة والطموح والفقد.";
  if(SYNOPSIS_AR[t]) return SYNOPSIS_AR[t];
  const c=typeof titleInfoCache!=="undefined"?titleInfoCache[infoKey({title:t,year,type:type||"movie"})]:null;
  return c?.synopsis&&c.synopsisLang!=="en"?c.synopsis:"";
}
function cardSynopsisHtml(title,year,type,cls){
  const syn=cardSynopsisText(title,year,type);
  return `<span class="${cls||"mini-why"} card-syn" dir="rtl" data-syn-title="${esc(title)}" data-syn-year="${year||""}" data-syn-type="${type||"movie"}"${syn?"":' data-syn-pending="1"'}>${syn?esc(syn):"جارٍ جلب النبذة…"}</span>`;
}
let cardSynRequested=false;
const cardSynAttempted=new Map();
/* v122 (Ahmad 01:21): «جارٍ جلب النبذة…» stuck on Cure / Ex
   Machina / Mindhunter. Causes: only 8 cards per round with 3
   workers, a 300px viewport margin, 60s retry lock, and no bound
   on how long the placeholder could sit. Now: visible cards first
   (1000px lookahead), 16 per round, 6 parallel workers, titles
   deduped, 20s retry, and a 7s bound — after that the card shows
   the honest fallback while the fetch finishes in background and
   paints the real synopsis in place if it arrives. Embedded and
   cached synopses are instant and never enter this queue. */
function loadCardSynopses(){
  if(cardSynRequested||!navigator.onLine) return;
  const vh=window.innerHeight||800, vw=window.innerWidth||400;
  const now=Date.now(), seen=new Set();
  const pending=[...document.querySelectorAll(".card-syn[data-syn-pending]")]
    .map(el=>({el,r:el.getBoundingClientRect()}))
    .filter(({el,r})=>r.bottom>-1000&&r.top<vh+1000&&r.right>-300&&r.left<vw+300
      &&now-(cardSynAttempted.get(el.dataset.synTitle+"|"+el.dataset.synYear)||0)>20000)
    .sort((a,b)=>Math.abs(a.r.top-vh/2)-Math.abs(b.r.top-vh/2))
    .filter(({el})=>{ const k=el.dataset.synTitle+"|"+el.dataset.synYear;
      if(seen.has(k)) return false; seen.add(k); return true; })
    .slice(0,16);
  if(!pending.length) return;
  cardSynRequested=true;
  const paint=(title,year,syn,keepPending)=>{
    document.querySelectorAll(".card-syn[data-syn-pending]").forEach(x=>{
      if(x.dataset.synTitle===title&&String(x.dataset.synYear||"")===String(year||"")){
        x.textContent=syn;
        if(!keepPending) x.removeAttribute("data-syn-pending");
      }});
  };
  (async()=>{
    let i=0;
    const worker=async()=>{ while(i<pending.length){ const {el}=pending[i++];
      const title=el.dataset.synTitle, year=el.dataset.synYear?Number(el.dataset.synYear):null, type=el.dataset.synType||"movie";
      cardSynAttempted.set(title+"|"+(year||""),Date.now());
      const lib=typeof libByTitle==="function"?libByTitle(title,year):null;
      /* v170: card queue stripped identity (originalTitle/ext/genres)
         — proxy/AniList searched display title alone and missed. */
      const job=fetchTitleInfo({title,year,type,originalTitle:lib?.originalTitle||null,ext:lib?.ext||null,genres:lib?.genres||null},{noTrailer:true})
        .then(info=>cardSynopsisText(title,year,type)||(info?.synopsis&&info.synopsisLang!=="en"?info.synopsis:""))
        .catch(()=>cardSynopsisText(title,year,type));
      const syn=await Promise.race([job,new Promise(r=>setTimeout(()=>r(null),7000))]);
      if(syn){ paint(title,year,syn,false); }
      else if(syn!==null){ /* v170: one failure removed pending
           forever in-session. Keep pending + auto-retry. */
        paint(title,year,"النبذة غير متاحة بعد لهذا العنوان.",true);
        setTimeout(loadCardSynopses,45000); }
      else { paint(title,year,"جارٍ جلب النبذة…",true);
        job.then(late=>{ if(late) paint(title,year,late,false);
          else setTimeout(loadCardSynopses,45000); }); }
    } };
    await Promise.all([worker(),worker(),worker(),worker(),worker(),worker()]);
    cardSynRequested=false;
    if(document.querySelector(".card-syn[data-syn-pending]")) setTimeout(loadCardSynopses,300);
  })();
}
let _cardSynScrollAt=0;
document.addEventListener("scroll",()=>{ const n=Date.now();
  if(n-_cardSynScrollAt<250||!document.querySelector(".card-syn[data-syn-pending]")) return;
  _cardSynScrollAt=n; loadCardSynopses(); },{passive:true,capture:true});
function ratingText(key,r){
  if(key==="imdb") return r.imdb?"★"+Number(r.imdb).toFixed(1)+"/10":"—";
  if(key==="rottentomatoes") return r.rt!=null?r.rt+"%":"—";
  return r.lb!=null?"★"+Number(r.lb).toFixed(1)+"/5":"—";
}
function ratingsRow(title,imdb,year,src){
  const r=mergedRatings(title,year,src);
  if(imdb!=null) r.imdb=imdb;
  const cell=(key,label)=>`<span class="rate-cell" dir="ltr" data-rate-service="${key}" title="${label}" aria-label="${label}: ${ratingText(key,r)}">${brandIcon(key)}<b data-rate-value>${ratingText(key,r).replace(/^★/,"")}</b></span>`; /* v86: no ★ in narrow pills — 100%/7.9/10/3.9/5 fit without overlap */
  return `<span class="ratings-row" data-ratings-title="${esc(normTitle(canonTitle(title)))}" data-ratings-year="${year||""}" role="group" aria-label="تقييمات ${esc(title)} على IMDb من 10 وRotten Tomatoes بالنسبة المئوية وLetterboxd من 5">${cell("imdb","IMDb من 10")}${cell("rottentomatoes",r.rtKind==="audience"?"Rotten Tomatoes — تقييم الجمهور":"Rotten Tomatoes")}${cell("letterboxd","Letterboxd من 5")}</span>`;
}
/* v83 (Ahmad): fetched IMDb/Rotten Tomatoes/Letterboxd ratings paint
   IN PLACE — only the value text of matching cells changes. No
   render(), no innerHTML rebuild, no scroll jump, no keyboard loss,
   however many batches arrive. Detail score grid included. */
function paintRatings(title,year){
  const t=normTitle(canonTitle(title)), r=mergedRatings(title,year);
  document.querySelectorAll("[data-ratings-title]").forEach(row=>{
    if(row.dataset.ratingsTitle!==t) return;
    const y=row.dataset.ratingsYear;
    if(y&&year&&Number(y)!==Number(year)) return;
    row.querySelectorAll("[data-rate-service]").forEach(cell=>{
      const key=cell.dataset.rateService, val=ratingText(key,r), b=cell.querySelector("[data-rate-value]");
      const shown=val.replace(/^★/,""); if(b&&b.textContent!==shown) b.textContent=shown;
      const label=key==="imdb"?"IMDb من 10":key==="rottentomatoes"?"Rotten Tomatoes":"Letterboxd من 5";
      cell.setAttribute("aria-label",label+": "+val);
    });
  });
  document.querySelectorAll("[data-detail-ratings-title]").forEach(box=>{
    if(box.dataset.detailRatingsTitle!==t) return;
    const y=box.dataset.detailRatingsYear;
    if(y&&year&&Number(y)!==Number(year)) return;
    box.querySelectorAll("[data-rate-service]").forEach(cell=>{
      const val=ratingText(cell.dataset.rateService,r), b=cell.querySelector("[data-rate-value]");
      const shown=cell.dataset.rateService==="rottentomatoes"?val:"★ "+val.replace(/^★/,"");
      if(b&&b.dataset.shown!==shown&&val!=="—"){ b.dataset.shown=shown; b.textContent=shown; }
    });
  });
}

/* Posters: real poster art from Wikipedia pageimages (stable
   upload.wikimedia.org thumbnails), cached on-device for offline.
   Graceful gradient + title fallback when a poster is missing/offline. */
const posterCache=store.get("posters",{});
/* v94 one-time: cached Wikipedia/iTunes posters included wrong art
   (The Thing cartoon, letterboxed Victoria with white bars,
   missing Paddington 2). Purge them; embedded + IMDb/TMDB posters
   stay, the rest refetch official-first in batches. */
try{ if(!store.get("poster-v94",false)){ let changed=false;
  for(const k of Object.keys(posterCache)) if(/wikimedia|mzstatic/.test(posterCache[k]||"")){ delete posterCache[k]; changed=true; }
  state.movies.forEach(m=>{ if(m.poster&&/wikimedia|mzstatic/.test(m.poster)){ m.poster=null; changed=true; } });
  if(changed){ store.set("posters",posterCache); save(); }
  store.set("poster-v94",true);
} }catch{}
/* v165 (Ahmad 14:41): Insomniacs After School is BOTH a 2023 anime
   series and a 2023 live-action film. The IMDb poster lookup
   returned the live-action film first and the wrong art was then
   cached on-device, so a source-order fix alone would never show.
   Purge that one ambiguous cached poster once; the AniList-first
   anime chain below refetches the anime key art. A live-action
   movie entry is untouched. */
try{ if(!store.get("poster-v165-insomniacs",false)){ let changed=false;
  for(const k of Object.keys(posterCache))
    if(canonTitle(k)==="Insomniacs After School"&&!/s4\.anilist\.co/.test(posterCache[k]||"")){ delete posterCache[k]; changed=true; }
  state.movies.forEach(m=>{ if(canonTitle(m.title)==="Insomniacs After School"&&m.type==="anime"&&m.poster&&!/s4\.anilist\.co/.test(m.poster)){ m.poster=null; changed=true; } });
  if(changed){ store.set("posters",posterCache); save(); }
  store.set("poster-v165-insomniacs",true);
} }catch{}
/* v33 best-poster rule: embedded TMDB key art first; new/search titles fetch AniList extraLarge -> TVMaze original -> iTunes 600 -> Wikipedia 500, never logo-only. v32 posters everywhere, anytime: embedded POSTERS first, then the
   on-device cache, then a live chain (Wikipedia pageimages -> iTunes
   artwork -> TVMaze/AniList) that caches the result on the library
   item itself. Fallback art shows only while loading. */
/* v103 ROOT CAUSE of the missing LOTR poster (Ahmad screenshot
   22:16): posterSized synthesized a 342px Wikimedia thumbnail, but
   that poster's original is narrower than 342px, so Wikimedia
   answered 400 and the card fell back to gradient. Worse, the
   broken <img> was removed while posterFor() still returned the
   embedded URL, so loadPosters() considered the title "has poster"
   and never retried it. Fixes: never synthesize Wikimedia thumbs,
   remember broken URLs for the session, and treat a card with no
   <img> as missing even when a URL is known. */
const brokenPosterUrls=new Set();
/* v139: a sized variant failing (Amazon UX342 / TMDB w342) must
   condemn the SOURCE, not just that URL string — otherwise retry
   re-served the same embedded poster sized again and the card
   stayed gradient forever (Paprika / The Thing). Canonical form
   collapses every size of one poster to one identity. */
const posterCanon=u=>String(u||"")
  .replace(/@\._V1_[^/]*\.jpg$/,"@._V1_.jpg")
  .replace(/\/t\/p\/(w\d+|original)\//,"/t/p/original/");
/* v170 verified 2026-12-23: Heat 2 has NO official film poster yet;
   the image in circulation is the Michael Mann/Meg Gardiner NOVEL
   cover («A NOVEL» on it). Presenting a book cover as a film poster
   misleads — honest drawn cover while unreleased; once released,
   the real poster is allowed again automatically. */
const NO_OFFICIAL_POSTER_YET=new Set(["Heat 2"]);
const posterEnChecked=new Set(store.get("poster-en-checked",[]));
/* v178 ROOT RULE (Ahmad 20:18): a manga/light-novel/book cover is
   NEVER a screen poster — Frieren vol.1 and Spy x Family Jump Comics
   reached cards because a manga Wikipedia pageimage passed a loose
   /anime/ hint and opaque TMDB/cache art was trusted by title alone.
   General fix by PROVENANCE, not a title list: print-cover URLs are
   rejected for every work; an ANIME poster is trusted only from an
   anime authority (AniList type:ANIME cover, or a URL this device
   fetched through the guarded anime chain below and recorded).
   Embedded/cache/library/feed art of unknown provenance for anime
   is suppressed and refetched — honest gradient beats manga cover.
   Pinned version art (Look Back 2024 theatrical poster) is verified
   in VERSION_IDENTITY and stays. */
const PRINT_COVER_RE=/(?:manga|manhwa|manhua|light[-_ ]?novel|graphic[-_ ]?novel|comic[-_ ]?book|tankobon|tankōbon|book[-_ ]?cover|novel[-_ ]?cover|manga[-_ ]?cover|[-_/ ]vol(?:ume)?[-_. ]?\d+\b)/i;
const posterPrintCover=u=>{ try{ return PRINT_COVER_RE.test(decodeURIComponent(String(u||""))); }
  catch{ return PRINT_COVER_RE.test(String(u||"")); } };
const animePosterVerified=new Set((store.get("poster-anime-verified",[])||[]).map(posterCanon));
const markAnimePosterVerified=u=>{ if(!u||posterPrintCover(u)) return;
  animePosterVerified.add(posterCanon(u));
  try{ store.set("poster-anime-verified",[...animePosterVerified].slice(-4000)); }catch{} };
/* v179 ROOT RULE (Ahmad 20:24-20:27): identity is title+year+type
   +animation-ness, never title alone. Avatar: The Last Airbender is
   type "series" with Animation genre, so the old type==="anime"
   guard never fired and the 2009 live-action Avatar film poster
   posed as the 2005 animated series; Fullmetal Alchemist:
   Brotherhood got the live-action film art the same way. Any work
   whose genres/pool say Animation is an animation work whatever
   its type label, and its art must prove animation. */
const _animWorkCache=new Map(); let _animPoolKeys=null;
const isAnimePosterWork=(title,movie)=>{
  if(movie?.type==="anime") return true;
  const ck=normTitle(canonTitle(title))+"|"+(movie?.year||"")+"|"+(movie?.type||"");
  if(_animWorkCache.has(ck)) return _animWorkCache.get(ck);
  const gs=[...(movie?.genres||[]),...((typeof GENRE_OF!=="undefined"&&GENRE_OF[canonTitle(title)])||[])];
  let out=gs.some(g=>/^(anime|animation|أنمي|انمي|أنيميشن|انيميشن)$/i.test(String(g)));
  if(!out){ try{ if(typeof ANIMATION_POOL!=="undefined"){
      if(!_animPoolKeys) _animPoolKeys=new Set(ANIMATION_POOL.map(([t,y])=>normTitle(canonTitle(t))+"|"+(y||"")));
      const nt=normTitle(canonTitle(title));
      out=[movie?.year,movie?.year&&movie.year-1,movie?.year&&movie.year+1,""]
        .some(y=>_animPoolKeys.has(nt+"|"+(y||""))); } }catch{} }
  _animWorkCache.set(ck,out); return out; };
/* v179: art fetched through the guarded identity chain below is
   VERIFIED for one work identity; embedded/title-only-cache/library
   art is only provisional until that chain proves it (the batch-
   embedded TMDB art was gathered by title search: Ethos got the
   documentary DVD, Ertugrul the 1974 Dirilis film, The Wire a
   same-name film). Visible provisional art is re-proven in place. */
const posterIdentityKey=(title,year,type)=>normTitle(canonTitle(title))+"|"+(year||"")+"|"+(type||"");
const posterVerified=new Set(store.get("poster-verified-v179",[])||[]);
const markPosterVerified=(title,year,type)=>{ posterVerified.add(posterIdentityKey(title,year,type));
  try{ store.set("poster-verified-v179",[...posterVerified].slice(-4000)); }catch{} };
const animePosterTrusted=u=>!!u&&!posterPrintCover(u)
  &&(/s4\.anilist\.co/i.test(u)||animePosterVerified.has(posterCanon(u)));
/* v178 (Ahmad 20:23): «English poster» means the TITLE IS WRITTEN
   IN ENGLISH ON THE POSTER — not merely an English-titled work.
   The v176 recheck let en-Wikipedia pageimages outrank the official
   poster, and a pageimage proves nothing about the art: Gladiator
   got a Roman mosaic, Chef a painting, Evangelion a logo. General
   provenance rule: a Wikimedia image is a poster ONLY when its file
   name says poster/theatrical/key-art (embedded verified art and
   pinned version art excepted); painting/mosaic/logo/still files
   are never posters. Screen-poster authorities (IMDb/TMDB/Amazon/
   iTunes US/AniList/TVMaze) are trusted by source semantics. */
const WIKI_POSTER_FILE_RE=/(?:poster|theatrical|key[_ -]?art)/i;
const WRONG_ART_FILE_RE=/(?:painting|mosaic|logo|wordmark|title[_ -]?card|screenshot|film[_ -]?still)/i;
const posterWikiUnproven=u=>{ if(!/wikimedia\.org/i.test(String(u||""))) return false;
  let f=String(u); try{ f=decodeURIComponent(f); }catch{}
  return WRONG_ART_FILE_RE.test(f)||!WIKI_POSTER_FILE_RE.test(f); };
const posterAllowed=(title,u,movie)=>!!u&&!posterPrintCover(u)
  &&(!posterWikiUnproven(u)
    ||posterCanon(u)===posterCanon(POSTERS[title])
    ||posterCanon(u)===posterCanon(versionIdentity(title,movie?.year)?.poster))
  &&(!isAnimePosterWork(title,movie)||animePosterTrusted(u)
    ||posterCanon(u)===posterCanon(POSTERS[title])); /* v180: embedded art shows provisionally while identity verification swaps it in place — blank gradient was worse (Spy x Family/Gravity Falls hidden, Berserk/Evangelion have no embedded art at all) */
const posterCandidates=(title,movie)=>{
  if(NO_OFFICIAL_POSTER_YET.has(canonTitle(title))
    &&typeof releaseState==="function"&&!releaseState(title,movie?.year,movie).released) return [];
  const vi=versionIdentity(title,movie?.year);
  /* v178: pinned version -> only its own poster/cache; ambiguous
     title without a year -> NO title-only art at all (honest
     fallback beats the wrong version's poster). A library poster
     is trusted only when its year pins the same version. */
  if(vi){
    const cached=posterCache[normTitle(canonTitle(title))+"|"+movie.year];
    const own=movie?.poster&&posterCanon(movie.poster)!==posterCanon(vi.poster)
      &&Object.values(VERSION_IDENTITY).some(v=>v.poster&&posterCanon(v.poster)===posterCanon(movie.poster)&&v!==vi)
      ?null:movie?.poster;
    return [vi.poster,cached,own].filter(u=>u&&(posterCanon(u)===posterCanon(vi.poster)
      ?!posterPrintCover(u):posterAllowed(title,u,movie))); }
  if(hasVersionIdentity(title)) return [];
  const embedded=POSTERS[title];
  /* v179: verified art is cached under the full work identity and
     outranks everything; legacy title-only cache entries are
     provisional fallback only, never proof (a same-name work's art
     sat under the bare title and won after the old English recheck
     marked the title "checked" before fetching). */
  const idCached=posterVerified.has(posterIdentityKey(title,movie?.year,movie?.type))
    ?posterCache[posterIdentityKey(title,movie?.year,movie?.type)]:null;
  const legacy=posterCache[metaFor(title).wiki]||posterCache[title];
  return [idCached,embedded,movie?.poster,legacy]
    .filter(u=>posterAllowed(title,u,movie)); };
const posterFor=(title,movie)=>posterCandidates(title,movie).find(u=>!brokenPosterUrls.has(posterCanon(u)))||null;
/* v178 one-time heal: title-only cache entries for ambiguous
   titles and any version cache/library poster that is actually
   ANOTHER version's art are purged, so Ahmad's device drops the
   live-action Look Back poster from the anime without clearing
   site data. Correct version art above refills instantly. */
try{ if(!store.get("poster-v178-versions",false)){ let changed=false;
  for(const [key,vi] of Object.entries(VERSION_IDENTITY)){
    const [t,y]=key.split("|");
    for(const k of Object.keys(posterCache)){
      if(normTitle(canonTitle(k))===t){ delete posterCache[k]; changed=true; }
      if(k===key&&vi.poster&&posterCanon(posterCache[k])!==posterCanon(vi.poster)
        &&Object.values(VERSION_IDENTITY).some(v=>v!==vi&&v.poster&&posterCanon(v.poster)===posterCanon(posterCache[k]))){
        delete posterCache[k]; changed=true; } }
    state.movies.forEach(m=>{ if(normTitle(canonTitle(m.title))===t&&Number(m.year)===Number(y)&&m.poster
      &&Object.values(VERSION_IDENTITY).some(v=>v!==vi&&v.poster&&posterCanon(v.poster)===posterCanon(m.poster))){
      m.poster=vi.poster||null; changed=true; } }); }
  if(changed){ store.set("posters",posterCache); save(); }
  store.set("poster-v178-versions",true);
} }catch{}
/* v94: Arabic titles are documented under their English name —
   searching Wikipedia/iTunes in Arabic found nothing (باب الحديد,
   عمارة يعقوبيان… stayed gradient). Alias used for poster/trailer/
   availability lookups; display stays Arabic. */
/* v178 one-time heal: drop print covers from cache everywhere and
   unknown-provenance anime art from library/cache, so Ahmad's device
   refetches Frieren/Spy x Family from AniList without clearing site
   data. AniList/verified anime art and all non-anime art stay. */
try{ if(!store.get("poster-v178-no-print-covers",false)){ let changed=false;
  for(const k of Object.keys(posterCache)) if(posterPrintCover(posterCache[k])){
    delete posterCache[k]; changed=true; }
  state.movies.forEach(m=>{ if(m.poster&&(posterPrintCover(m.poster)
      ||(m.type==="anime"&&!animePosterTrusted(m.poster)
        &&posterCanon(m.poster)!==posterCanon(versionIdentity(m.title,m.year)?.poster)))){
    m.poster=null; changed=true; } });
  if(changed){ store.set("posters",posterCache); save(); }
  store.set("poster-v178-no-print-covers",true);
} }catch{}
/* v178 one-time heal: purge wrong art the English recheck cached
   (Wikipedia mosaic/painting/logo pageimages) from cache/library
   and reset the English-checked set, so visible titles re-run the
   iTunes-US-only English upgrade and embedded/official art shows
   meanwhile. Embedded verified + pinned art stay. */
try{ if(!store.get("poster-v178-wrong-art",false)){ let changed=false;
  for(const k of Object.keys(posterCache)) if(posterWikiUnproven(posterCache[k])
      &&posterCanon(posterCache[k])!==posterCanon(POSTERS[k])){ delete posterCache[k]; changed=true; }
  state.movies.forEach(m=>{ if(m.poster&&posterWikiUnproven(m.poster)
      &&posterCanon(m.poster)!==posterCanon(POSTERS[m.title])
      &&posterCanon(m.poster)!==posterCanon(versionIdentity(m.title,m.year)?.poster)){ m.poster=null; changed=true; } });
  posterEnChecked.clear(); store.set("poster-en-checked",[]);
  if(changed){ store.set("posters",posterCache); save(); }
  store.set("poster-v178-wrong-art",true);
} }catch{}
/* v179 one-time heal: the old English recheck marked titles
   "checked" BEFORE fetching and cached whatever same-name art came
   back under the bare title; that set is poisoned. Clear it — the
   identity verification queue below re-proves visible art through
   the guarded chain and only then marks it verified. */
try{ if(!store.get("poster-v179-identity",false)){
  posterEnChecked.clear(); store.set("poster-en-checked",[]);
  store.set("poster-v179-identity",true); } }catch{}
const TITLE_EN={"المومياء":"The Night of Counting the Years","باب الحديد":"Cairo Station","الأرض":"The Land","الكيت كات":"Kit Kat","عمارة يعقوبيان":"The Yacoubian Building","الفيل الأزرق":"The Blue Elephant","تراب الماس":"Diamond Dust","كفرناحوم":"Capernaum","ذيب":"Theeb","عمر":"Omar","الجنة الآن":"Paradise Now","على كف عفريت":"Beauty and the Dogs","يد إلهية":"Divine Intervention","بحب السيما":"I Love Cinema","سهر الليالي":"Sleepless Nights","أسماء":"Asmaa"};
const titleEn=t=>TITLE_EN[canonTitle(t)]||metaFor(t).wiki||t;
/* v184 (Ahmad 21:48): «مش المفروض يبقى اسمه قيامة أرطغرل» —
   works famous in Arabic under an Arabic name DISPLAY in Arabic
   (identity/data keys stay canonical, search/aliases unchanged).
   General map, display-only. */
const DISPLAY_AR={"Resurrection Ertugrul":"قيامة أرطغرل"};
const displayTitle=t=>DISPLAY_AR[canonTitle(t)]||t;
const displayDir=t=>/[\u0600-\u06FF]/.test(displayTitle(t))?"rtl":"ltr";
/* v108 ROOT CAUSE of still-missing posters: lookup used ONE name —
   the English release title — but IMDb indexes many films under
   their ORIGINAL/transliterated title (سهر الليالي = "Sahar El
   Layaly", not "Sleepless Nights"; عمارة يعقوبيان = "Omaret
   Yakobean"; يد إلهية = "Yadon ilaheyya"), Wikipedia has no
   pageimage for some, and anime FILMS failed the type check.
   Every lookup now tries all known names. */
const LOOKUP_ALIASES={"Insomniacs After School":["Kimi wa Houkago Insomnia","Kimi wa Hokago Insomnia","Kimi wa Hōkago Insomunia"],"باب الحديد":["Cairo Station","Bab el Hadid"],"عمارة يعقوبيان":["Omaret Yakobean","The Yacoubian Building"],"تراب الماس":["Diamond Dust"],"على كف عفريت":["Beauty and the Dogs"],"يد إلهية":["Yadon ilaheyya","Divine Intervention"],"بحب السيما":["I Love Cinema"],"سهر الليالي":["Sahar El Layaly","Sleepless Nights"],"أسماء":["Asmaa"],"Dr. Strangelove":["Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb"],"Ghost in the Shell":["Kôkaku kidôtai","Kokaku Kidotai","Koukaku Kidoutai"],
/* v165: IMDb writes Russiago/Season 2, AniList Russia-go/2nd Season */
"Tokidoki Bosotto Russiago de Dereru Tonari no Alya-san Season 2":["Tokidoki Bosotto Russia-go de Dereru Tonari no Alya-san 2nd Season","Alya Sometimes Hides Her Feelings in Russian Season 2"],
"Sousou no Frieren 3rd Season":["Frieren: Beyond Journey's End Season 3","Sousou no Frieren Season 3"],
"Yellow Letters":["Gelbe Briefe"],"Sentimental Value":["Affeksjonsverdi"]};
/* v170/v176/v178 (Ahmad 20:05, 20:23): GLOBAL titles — poster with
   the title WRITTEN IN ENGLISH first. Only US-storefront artwork
   (iTunes US) proves that; en-Wikipedia proves nothing (mosaic/
   painting/logo). No English-written poster -> official/original
   poster stays. Arabic-display titles keep Arabic/original art;
   anime keeps AniList identity authority. */
const NON_ENGLISH_ORIGINALS=new Set(["Yellow Letters","Sentimental Value"]);
/* v180 (Ahmad 20:54-20:55): the FAMOUS poster stays. English-written
   upgrade applies ONLY to works whose original language is not
   English (Sentimental Value Norwegian, Danish, Japanese global
   releases…) — an already-English/famous poster (The Witch, Tokyo
   Story's famous art) is never swapped for a storefront variant. */
const wantsEnglishPoster=(title,type)=>type!=="anime"&&!/[\u0600-\u06FF]/.test(String(title||""))
  &&(NON_ENGLISH_ORIGINALS.has(canonTitle(title))
    ||["arabic","japanese","korean","chinese","indian","turkish"].includes((()=>{try{return categoryOf(title)}catch{return null}})()));
/* v180 one-time heal (Adventure Time): verification already swapped
   famous embedded art for storefront/season art on-device and cached
   it as "verified". For unambiguous global titles (no colon, not
   short/generic, not anime, no English-upgrade case) the embedded
   famous poster is restored and the swapped cache/library art dropped.
   Suspect titles (Avatar/Ethos/The Wire/anime) keep verified art. */
try{ if(!store.get("poster-v180-famous",false)){ let changed=false;
  const unambiguous=(t,ty)=>ty!=="anime"&&!/:/.test(t)&&canonTitle(t).length>9
    &&typeof wantsEnglishPoster==="function"&&!wantsEnglishPoster(t,ty);
  for(const k of Object.keys(posterCache)){ const parts=k.split("|");
    if(parts.length<3) continue; const t=parts.slice(0,-2).join("|"),ty=parts[parts.length-1];
    const emb=Object.keys(POSTERS).find(x=>normTitle(canonTitle(x))===t);
    if(emb&&unambiguous(emb,ty)&&posterCanon(posterCache[k])!==posterCanon(POSTERS[emb])){
      delete posterCache[k]; posterVerified.delete(k); changed=true; } }
  state.movies.forEach(m=>{ if(m.poster&&POSTERS[m.title]&&unambiguous(m.title,m.type)
      &&posterCanon(m.poster)!==posterCanon(POSTERS[m.title])){
    m.poster=POSTERS[m.title]; changed=true; } });
  if(changed){ store.set("posters",posterCache);
    store.set("poster-verified-v179",[...posterVerified].slice(-4000)); save(); }
  store.set("poster-v180-famous",true); } }catch{}

/* v179: the documented original/wiki name is an identity alias
   (Diriliş: Ertuğrul for Resurrection Ertugrul; "Ethos (TV series)"
   stripped to Ethos) — without it TVMaze/IMDb exact-name checks
   could never prove the Turkish series and same-name art stayed. */
/* v184 one-time heal: the embedded Ertugrul art was a landscape
   backdrop (TRT banner), cached/library copies keep showing it.
   Drop that exact URL wherever stored; guarded chain refetches
   portrait key art (TVMaze first for non-English series). */
try{ if(!store.get("poster-v184-landscape",false)){ const bad="xTwCPMFshsjtA0firQMe3GapQz9"; let ch=false;
  for(const k of Object.keys(posterCache)) if(String(posterCache[k]).includes(bad)){ delete posterCache[k]; posterVerified.delete(k); ch=true; }
  state.movies.forEach(m=>{ if(m.poster&&String(m.poster).includes(bad)){ delete m.poster; ch=true; } });
  if(ch){ store.set("posters",posterCache); store.set("poster-verified-v179",[...posterVerified].slice(-4000)); save(); }
  store.set("poster-v184-landscape",true); } }catch{}
const titleAliases=t=>[...new Set([canonTitle(t),...(LOOKUP_ALIASES[canonTitle(t)]||[]),
  String(titleEn(t)||"").replace(/\s*\([^)]*\)\s*$/,"").trim()])].filter(Boolean);
/* v33 speed: cards load w342 (never original), detail w500; lazy below
   fold, first posters eager, async decode, fade-in over shimmer. */
/* v164 poster-speed audit (Ahmad 14:32: posters sometimes lag):
   (1) only TMDB/Amazon URLs were resized — AniList extraLarge,
   TVMaze original, iTunes 600 and YouTube hqdefault shipped full
   size to ~168px cards; every known host now downsizes.
   (2) 8 eager high-priority posters competed at once; now 4.
   (3) known-CORS hosts load crossorigin so the SW caches the ONE
   response it can verify instead of a failed CORS probe + a second
   opaque fetch (see sw.js). */
/* v176 ROOT CAUSE of blurry/pixelated posters (Ahmad 20:03): cards
   shipped w342 and detail w500 to ~180/360 CSS-px frames on DPR~3
   phones (need ~540/1080 device px), AniList was cut to "large"
   (~230px) and TVMaze to medium_portrait (~210px). Now every host
   serves at/above device pixels: TMDB valid sizes only
   (185/342/500/780), AniList extraLarge, TVMaze original, iTunes
   stored 1200, Wikipedia thumb 780. Speed kept via srcset: the
   browser picks by DPR, lazy/eager budgets unchanged. */
const posterSized=(u,w)=>{ if(!u) return u;
  if(/image\.tmdb\.org|media\.themoviedb\.org/.test(u)){ const tw=w<=185?185:w<=342?342:w<=500?500:780;
    return u.replace(/\/t\/p\/(w\d+|original)\//,`/t/p/w${tw}/`); }
  if(u.includes("m.media-amazon.com")) return u.replace(/@\._V1_.*\.jpg$/,`@._V1_UX${w}_.jpg`);
  if(/mzstatic\.com/.test(u)) return u.replace(/\/\d+x\d+bb\.(jpg|png)/,`/${w}x${Math.round(w*1.5)}bb.$1`);
  if(/s4\.anilist\.co/.test(u)) return u.replace(/\/cover\/(?:extraLarge|large|medium)\//,w<=185?"/cover/medium/":"/cover/extraLarge/");
  if(/i\.ytimg\.com/.test(u)) return u.replace(/\/(?:hqdefault|maxresdefault|sddefault|mqdefault)\.jpg/,w<=342?"/hqdefault.jpg":"/maxresdefault.jpg");
  /* v103: Wikimedia originals are already small; a synthesized thumb
     wider than the original returns 400 (LOTR). Use the original. */
  return u; };
const posterSrcset=u=>{
  if(!/image\.tmdb\.org|media\.themoviedb\.org|m\.media-amazon\.com/.test(u||"")) return "";
  return ` srcset="${esc(posterSized(u,342))} 342w, ${esc(posterSized(u,500))} 500w" sizes="(max-width:640px) 46vw, 180px"`; /* v180: 500w descriptor pointed at the w780 file — every card decoded 780px art */
};
const posterCors=u=>/image\.tmdb\.org|media\.themoviedb\.org|m\.media-amazon\.com|upload\.wikimedia\.org|thumb\.wikimedia\.org/.test(u||"")?' crossorigin="anonymous"':"";
let posterEagerBudget=4;
const posterImg=(title,cls,movie)=>{const u=posterFor(title,movie); if(!u) return "";
  const eager=posterEagerBudget-->0;
  return `<img class="${cls}" src="${esc(posterSized(u,500))}"${posterSrcset(u)} alt="ملصق ${esc(title)}" loading="${eager?"eager":"lazy"}" ${eager?'fetchpriority="high"':""} decoding="async" referrerpolicy="no-referrer"${posterCors(u)} data-poster-title="${esc(title)}" data-poster-year="${movie?.year||""}" data-poster-type="${movie?.type||""}" onload="this.classList.add('loaded')" onerror="window.__mmzPosterRetry&&window.__mmzPosterRetry(this)">`;};
try{ if(!store.get("poster-en-v170",false)){ let ch=false;
  NON_ENGLISH_ORIGINALS.forEach(t=>{ if(posterCache[t]){ delete posterCache[t]; ch=true; } });
  if(ch) store.set("posters",posterCache); store.set("poster-en-v170",true); } }catch{}
const posterFetching=new Map();
let posterCacheTimer=null;
function schedulePosterCacheSave(){ clearTimeout(posterCacheTimer);
  posterCacheTimer=setTimeout(()=>{ capCacheObj(posterCache,4000);
    store.set("posters",posterCache); },800); }
/* v100 (Ahmad 21:31): «لازم التطبيق يكون متأكد إن مفيش ولا بوستر
   مش ظاهر». Causes: AniList/TVMaze/iTunes/Wikipedia fetches had NO
   timeout — one hung request stalled a worker forever and
   postersRequested stayed true, so nothing after it ever loaded;
   strict exact-title matching dropped variants (Dr. Strangelove);
   a broken embedded poster was "retried" with itself. Now every
   source times out, title variants get a second pass, and a broken
   URL is bypassed, never returned again. */
const posterFetch=(url,opts={},ms=6000)=>{
  if(typeof AbortController==="undefined") return fetch(url,opts); /* very old WebView */
  const c=new AbortController(); const t=setTimeout(()=>c.abort(),ms);
  return fetch(url,{...opts,signal:c.signal}).finally(()=>clearTimeout(t));
};
const titleVariants=t=>{
  const out=[t];
  const noSub=t.split(":")[0].trim(); if(noSub&&noSub!==t) out.push(noSub);
  const dr=t.replace(/^Dr\.\s+/i,"Doctor "); if(dr!==t) out.push(dr);
  const amp=t.replace(/\s*&\s*/g," and "); if(amp!==t) out.push(amp);
  const noParen=t.replace(/\s*\([^)]*\)\s*$/,"").trim();
  if(noParen&&noParen!==t) out.push(noParen);
  return [...new Set(out)];
};
async function fetchPoster(title,year,type,opts={}){
  if(hasVersionIdentity(title)&&!year) return null; /* v178: which version? never guess */
  const bypass=new Set([opts.bypass].flat().filter(Boolean).map(posterCanon));
  const hit=posterFor(title,{year,type});
  /* v179: opts.verify re-proves provisional (embedded/title-cache/
     library) art through the guarded chain even when art is showing;
     a plain fetch returns the showing art. */
  if(hit&&!opts.recheck&&!opts.verify&&!bypass.has(posterCanon(hit))) return hit;
  const fetchKey=posterIdentityKey(title,year,type)+(opts.verify||opts.recheck?"|verify":"");
  if(posterFetching.has(fetchKey)) return posterFetching.get(fetchKey);
  const job=(async()=>{
    /* v179 identity: animation-ness from genres/pool, not the type
       label (Avatar series, FMA anime); acceptance names are FULL
       titles/aliases only — a colon-prefix variant ("Avatar") is a
       search term, never proof, or the Avatar film poses as the
       series. A missing year is NOT a match: same-name works of
       another decade (Ethos documentary, 1974 Dirilis) passed the
       old "!year || ±1" checks whenever a source omitted its date. */
    const anim=isAnimePosterWork(title,{year,type});
    const names=titleAliases(title);
    const alias=names[names.length-1]||title;
    const variants=[...new Set(names.flatMap(a=>titleVariants(a)))];
    const q=year?`${alias} ${year}`:alias;
    const yearOk=y=>!year||(!!y&&Math.abs(y-year)<=1);
    const tries=[
      async()=>{ // IMDb official poster via MMZ proxy, exact title+year+type(+Animation)
        const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
        const rs=await Promise.all(names.slice(0,2).map(v=>fetchProxyJson(`${base}/poster?title=${enc(v)}&year=${year||""}&type=${anim?"anime":(type||"movie")}`,7000).catch(()=>null)));
        for(const j of rs) if(j?.poster&&!bypass.has(posterCanon(j.poster))) return j.poster;
        return null; },
      async()=>{ // AniList cover (animation authority)
        if(!anim) return null;
        /* v165: single Media(search) returns season 1 for a season-3
           query (Frieren) and exact-check then rejects its poster.
           Scan the top matches and accept the exact season. */
        const r=await posterFetch("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({query:"query($s:String){Page(page:1,perPage:10){media(search:$s,type:ANIME,sort:SEARCH_MATCH){title{english romaji} synonyms seasonYear startDate{year} coverImage{extraLarge large}}}}",variables:{s:title}})});
        const j=await r.json(); const list=j.data?.Page?.media||[];
        const md=list.find(x=>names.some(n=>exactTitle(x.title?.english||"",n)||exactTitle(x.title?.romaji||"",n)||(x.synonyms||[]).some(sy=>exactTitle(sy,n)))
          &&yearOk(x.seasonYear||x.startDate?.year));
        if(!md) return null;
        const c=md.coverImage, cover=c?.extraLarge||c?.large;
        return cover&&!/\/default\.(?:jpg|png)/i.test(cover)&&!bypass.has(posterCanon(cover))?cover:null; },
      async()=>{ // TVMaze (series/animation key art), exact name+year+animation-ness
        if(type==="movie"&&!anim) return null;
        for(const n of names){
          const r=await posterFetch(`https://api.tvmaze.com/singlesearch/shows?q=${enc(n)}`);
          if(!r.ok) continue; const j=await r.json();
          if(!names.some(nn=>exactTitle(j.name||"",nn))) continue;
          const isAnim=(j.genres||[]).some(g=>/anime|animation/i.test(g));
          if(anim!==isAnim&&(anim||(typeof GENRE_OF!=="undefined"&&GENRE_OF[canonTitle(title)]))) continue;
          const y=Number(String(j.premiered||"").slice(0,4))||null;
          if(!yearOk(y)) continue;
          const _u=j.image?.original||j.image?.medium; if(_u&&!bypass.has(posterCanon(_u))) return _u;
        }
        return null; },
      async()=>{ // iTunes US artwork: title written in English, strict identity
        const media=type==="movie"?"movie":"tvShow";
        const variantResults=await Promise.all(variants.slice(0,3).map(async v=>{
          const r=await posterFetch(`https://itunes.apple.com/search?term=${enc(v)}&media=${media}&country=US&limit=10`);
          return (await r.json()).results||[]; }).map(p2=>p2.catch(()=>[])));
        for(const res of variantResults){
          /* v179: kind must match the work (a feature-movie result
             can never pose as a series — Ethos documentary DVD on
             the 2020 Turkish series), TV identity is the collection
             name, film identity the track name, full title only,
             release year present and within ±1 (a later season's
             date does not prove the premiere work). */
          const m=res.find(x=>x.artworkUrl100
            &&(media==="movie"
              ?x.kind==="feature-movie"&&names.some(n=>exactTitle(x.trackName||"",n))
              :/^tv-(episode|season)$/.test(x.kind||"")&&names.some(n=>exactTitle(x.collectionName||"",n)))
            &&(anim?/anime|animation/i.test(x.primaryGenreName||"")
                   :!(typeof GENRE_OF!=="undefined"&&GENRE_OF[canonTitle(title)]&&/anime|animation/i.test(x.primaryGenreName||"")))
            &&yearOk(Number(String(x.releaseDate||"").slice(0,4))||null));
          const u=m?.artworkUrl100?.replace("100x100","1200x1200");
          if(u&&!bypass.has(posterCanon(u))) return u;
        }
        return null; },
      async()=>{ // Wikipedia pageimages — strict file+page+year+type
        const r=await posterFetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${enc(q)}&gsrlimit=5&prop=pageimages|description&pilicense=any&pithumbsize=780&format=json&origin=*`);
        const pages=Object.values((await r.json()).query?.pages||{}).sort((a,b)=>(a.index||9)-(b.index||9));
        const ok=pg=>{const base=String(pg.title||"").replace(/\s*\([^)]*\)\s*$/,"");
          if(!pg.thumbnail?.source||posterWikiUnproven(pg.thumbnail.source)||posterPrintCover(pg.thumbnail.source)) return false;
          if(!names.some(n=>exactTitle(base,n))) return false;
          const hint=(String(pg.title)+" "+String(pg.description||"")).toLowerCase();
          if(/\b(manga|manhwa|manhua|light novel|novel|comic book|graphic novel)\b/.test(hint)) return false;
          if(anim&&!/anime (television series|tv series|film|feature film)|animated (film|television series|tv series|feature)|japanese animated/.test(hint)) return false;
          if(type==="movie"&&!/\b(film|movie)\b/.test(hint)) return false;
          if(type!=="movie"&&!/tv series|television/.test(hint)&&!/\(tv series\)/i.test(pg.title)) return false;
          const y=Number((hint.match(/\b(19|20)\d{2}\b/)||[])[0])||null;
          if(!yearOk(y)) return false;
          return true;};
        const _w=pages.find(ok)?.thumbnail.source; return _w&&!bypass.has(posterCanon(_w))?_w:null; },
    ];
    /* Priority: Japanese anime -> AniList authority first (live-
       action adaptation can never win). Global/animation-series ->
       iTunes US (title written in English) first, then IMDb
       official (original-language art is the honest fallback when
       no English-written poster exists), TVMaze, strict Wikipedia
       last. Arabic-display -> official IMDb first. */
    /* v180 ROOT CAUSE of missing/slow posters (Berserk/Evangelion/
       Spy x Family/Gravity Falls blank): Promise.all waited for the
       SLOWEST source (proxy names sequentially, 7s timeouts, iTunes
       variants sequentially) even when AniList answered in <1s, and
       the visible batch queued behind it. Now: priority race — a
       hit wins as soon as every higher-priority source has settled,
       or after a 1s grace; names/variants fetch in parallel.
       Order: animation -> AniList authority; non-English original
       -> English-written iTunes US; everything else -> IMDb famous
       official poster first, never swapped for storefront art. */
    /* v180: Japanese anime (type anime) -> AniList authority.
       Western animation (Adventure Time/Gravity Falls/Avatar) is NOT
       AniList/TVMaze season art — IMDb famous poster first (proxy
       still requires Animation genre), TVMaze fallback. Series with
       non-English original -> TVMaze portrait key art before iTunes
       (Apple TV artwork is landscape title-card art: Ertugrul). */
    const ordered=type==="anime"?[tries[1],tries[2],tries[0],tries[3],tries[4]]
      :wantsEnglishPoster(title,type)?(type==="movie"?[tries[3],tries[0],tries[4]]:[tries[2],tries[0],tries[3],tries[4]])
      :[tries[0],tries[2],tries[3],tries[4]];
    /* v180 perf: race only the top-2 priority sources; the rest run
       only if both miss. Racing every source (proxy+iTunes variants+
       TVMaze+Wikipedia) for every visible title saturated weak 4G
       and froze scrolling. */
    const raceStage=stage=>new Promise(resolve=>{
      const out=new Array(stage.length).fill(undefined); let settled=0,grace=null,done=false;
      const finish=()=>{ if(!done){ done=true; clearTimeout(grace); resolve(out.map(x=>x||null)); } };
      const check=()=>{ const hit=out.findIndex(x=>x);
        if(hit>=0&&out.slice(0,hit).every(x=>x!==undefined)) return finish();
        if(settled>=stage.length) return finish();
        if(hit>=0&&!grace) grace=setTimeout(finish,800); };
      stage.forEach((t,i)=>t().catch(()=>null).then(u=>{ out[i]=u||null; settled++; check(); }));
      setTimeout(finish,8000); });
    let results=await raceStage(ordered.slice(0,2));
    if(!results.some(Boolean)&&ordered.length>2)
      results=results.concat(await raceStage(ordered.slice(2)));
    for(const u of results){ if(u&&(posterAllowed(title,u,{year,type})
        ||(anim&&!posterPrintCover(u)&&!posterWikiUnproven(u)))
        &&!bypass.has(posterCanon(u))&&!brokenPosterUrls.has(posterCanon(u))){
      if(anim) markAnimePosterVerified(u);
      /* verified art lives under the full work identity only */
      posterCache[posterIdentityKey(title,year,type)]=u; schedulePosterCacheSave();
      markPosterVerified(title,year,type);
      return u; } }
    return (opts.recheck||opts.verify)?hit:null; /* unproven: showing art stays, retry later */
  })();
  posterFetching.set(fetchKey,job);
  try{ return await job; }finally{ posterFetching.delete(fetchKey); }
}
/* Broken image -> fetch a replacement and swap it in, never blank. */
window.__mmzPosterRetry=async img=>{
  const title=img.dataset.posterTitle; if(!title){ img.remove(); return; }
  const broken=img.currentSrc||img.src;
  if(broken) brokenPosterUrls.add(posterCanon(broken));
  const _py=Number(img.dataset.posterYear)||null;
  const _ck=posterIdentityKey(title,_py,img.dataset.posterType||null);
  if(posterCache[_ck]===broken){ delete posterCache[_ck]; posterVerified.delete(_ck); }
  const m=libByTitle(title,_py); /* v178: same version only */
  if(m&&m.poster===broken) delete m.poster;
  /* v103: a sized variant failed (e.g. old cached Wikimedia thumb) —
     try the next known candidate/original in place before any fetch. */
  const next=posterFor(title,m);
  if(next&&posterSized(next,500)!==broken&&img.isConnected&&!img.dataset.triedAlt){
    img.dataset.triedAlt="1"; img.classList.remove("loaded");
    img.src=img.classList.contains("pimg-detail")?posterSized(next,780):posterSized(next,500);
    return;
  }
  if(img.dataset.retried){ img.remove(); posterAttempted.set(title,Date.now()-45000); setTimeout(loadPosters,300); return; }
  img.dataset.retried="1";
  const u=await fetchPoster(title,m?.year||Number(img.dataset.posterYear)||null,m?.type||img.dataset.posterType||null,{bypass:[...brokenPosterUrls]});
  if(u&&img.isConnected){ img.classList.remove("loaded"); img.src=img.classList.contains("pimg-detail")?posterSized(u,780):posterSized(u,342); }
  else { img.remove(); posterAttempted.set(title,Date.now()-45000); setTimeout(loadPosters,300); }
  if(u){ paintPoster(title,u,m?.year||Number(img.dataset.posterYear)||null,m?.type||img.dataset.posterType||null); if(m){ m.poster=u; save(); } }
};
/* v153: suggestion poster broken -> letter tile instantly, then a
   replacement poster fetched bypassing the broken source. */
window.__mmzSugPosterRetry=async img=>{
  const title=img.dataset.sugPoster; if(!title||!img.isConnected) return;
  const broken=img.currentSrc||img.src;
  if(broken) brokenPosterUrls.add(posterCanon(broken));
  const letter=document.createElement("span");
  letter.className="tile-letter"; letter.dir="ltr"; letter.dataset.sugLetter=title;
  letter.style.background=`linear-gradient(160deg,${hue(title)},#120e1a 140%)`;
  letter.textContent=title[0]||"?"; img.replaceWith(letter);
  const u=await fetchPoster(title,Number(img.dataset.sugYear)||null,img.dataset.sugType||null,{bypass:broken}).catch(()=>null);
  if(u&&letter.isConnected){ const n=document.createElement("img");
    n.className="sug-poster"; n.src=posterSized(u,185); n.alt=""; n.loading="eager";
    n.decoding="async"; n.referrerPolicy="no-referrer"; n.dataset.sugPoster=title;
    n.onerror=()=>window.__mmzSugPosterRetry(n); letter.replaceWith(n); }
};
/* v83: a fetched poster swaps into its card in place — background
   enrichment never re-renders the page under the user's finger. */
function paintPoster(title,url,year,type){
  if(!url) return;
  /* v178: paint ONLY the same work/version — title alone painted
     the 2026 live-action Look Back art onto the 2024 anime card. */
  const idOk=(y,t)=>{ const yy=Number(y)||null;
    if(hasVersionIdentity(title)&&yy!==Number(year)) return false;
    if(year&&yy&&Math.abs(yy-year)>1) return false;
    if(type&&t&&((type==="anime")!==(t==="anime"))) return false;
    return true; };
  document.querySelectorAll("img[data-poster-title]").forEach(img=>{
    if(img.dataset.posterTitle===title&&idOk(img.dataset.posterYear,img.dataset.posterType)){ const want=posterSized(url,img.classList.contains("pimg-detail")?780:500);
      if(img.getAttribute("src")!==want){ img.removeAttribute("srcset"); img.src=want; } }
  });
  const addImg=(box,cls)=>{
    if(!box||box.querySelector("img")) return;
    const img=document.createElement("img");
    img.className=cls; img.alt="ملصق "+title; img.loading="lazy"; img.decoding="async";
    img.referrerPolicy="no-referrer"; img.dataset.posterTitle=title;
    img.dataset.posterYear=year||""; img.dataset.posterType=type||"";
    img.onload=()=>img.classList.add("loaded");
    img.onerror=()=>window.__mmzPosterRetry&&window.__mmzPosterRetry(img);
    img.src=posterSized(url,500); box.appendChild(img);
  };
  document.querySelectorAll("[data-open-title]").forEach(btn=>{
    if(btn.dataset.openTitle!==title||!idOk(btn.dataset.openYear,btn.dataset.openType)) return;
    if(/pwrap/.test(btn.className)) addImg(btn,"pimg");
    else if(/mini-poster/.test(btn.className)) addImg(btn,"pimg");
    else if(/follow-poster/.test(btn.className)) addImg(btn,"follow-img");
    else if(/top-rated-chip/.test(btn.className)) addImg(btn.querySelector(".top-rated-poster"),"top-rated-img");
  });
  /* library cards open by id, not title — paint via the card */
  document.querySelectorAll("[data-card-title]").forEach(card=>{
    if(card.dataset.cardTitle!==title||!idOk(card.dataset.cardYear,card.dataset.cardType)) return;
    addImg(card.querySelector(".lib-poster"),"libimg");
  });
  const d=document.querySelector("#detail");
  if(detailIsOpen(d)&&d.dataset.detailTitle===title&&idOk(d.dataset.detailYear,d.dataset.detailType)){
    const slot=d.querySelector(".detail-noposter");
    if(!slot&&!d.querySelector("img.pimg-detail")){
      const hero=d.querySelector(".detail-hero"); const titleEl=d.querySelector(".detail-title");
      if(hero){ const img=document.createElement("img");
        img.className="pimg-detail"; img.alt="ملصق "+title; img.decoding="async";
        img.dataset.posterTitle=title; img.onload=()=>img.classList.add("loaded");
        img.onerror=()=>window.__mmzPosterRetry&&window.__mmzPosterRetry(img);
        img.src=posterSized(url,500); hero.insertBefore(img,titleEl||null); }
    }
    if(slot){ const img=document.createElement("img");
      img.className="pimg-detail"; img.alt="ملصق "+title; img.decoding="async";
      img.dataset.posterTitle=title; img.onload=()=>img.classList.add("loaded");
      img.onerror=()=>window.__mmzPosterRetry&&window.__mmzPosterRetry(img);
      img.src=posterSized(url,500); slot.replaceWith(img); }
  }
}
async function enrichPoster(m){
  if(!m) return;
  /* v179: library art is provisional until identity-verified */
  if(m.poster&&posterAllowed(m.title,m.poster,m)
    &&posterVerified.has(posterIdentityKey(m.title,m.year,m.type))) return;
  const u=await fetchPoster(m.title,m.year,m.type,{verify:!!m.poster});
  if(u&&posterCanon(u)!==posterCanon(m.poster)){ m.poster=u; save(); paintPoster(m.title,u,m.year,m.type); }
}
let postersRequested=false;
const posterAttempted=new Map(); // title -> last fail time (retry after 60s)
/* v108: a card with NO genre chips (imported title outside the
   embedded genre map, e.g. The Secret of Kells) fetches its genres
   once (AniList/TVMaze/iTunes via fetchTitleInfo, exact title+year)
   and paints the chips in place — no render, no scroll move. */
const _genreTried=new Set();
function ensureGenres(){
  if(typeof fetchTitleInfo!=="function") return;
  document.querySelectorAll(".genre-empty").forEach(el=>{
    const card=el.closest("[data-card-title]"); if(!card) return;
    const title=card.dataset.cardTitle, year=Number(card.dataset.cardYear)||null,
      type=card.dataset.cardType||"movie", k=normTitle(title)+"|"+(year||"");
    if(_genreTried.has(k)) return; _genreTried.add(k);
    fetchTitleInfo({title,year,type}).then(()=>{
      const gs=genresFor(title,findMovie(title,year));
      if(!gs.length) return;
      document.querySelectorAll("[data-card-title]").forEach(c=>{
        if(normTitle(c.dataset.cardTitle)!==normTitle(title)) return;
        const empty=c.querySelector(".genre-empty");
        if(empty){ const tmp=document.createElement("span"); tmp.innerHTML=genreChips(title,findMovie(title,year));
          if(tmp.firstElementChild){ empty.replaceWith(tmp.firstElementChild); wire(c); } }
      });
    }).catch(()=>{});
  });
}
async function loadPosters(){
  try{ loadCardSynopses(); }catch{}
  /* v139 visible-first retry: a card WITH an <img> that never
     loaded (lazy starved on weak 4G / poisoned cache) was treated
     as "has poster" and stayed gradient. Promote visible unloaded
     posters to eager now, and if still unloaded in 5s, run the
     broken-poster path (bypass source, fetch a replacement). */
  try{
    const vh2=window.innerHeight||800;
    let promoted=0;
    document.querySelectorAll("img[data-poster-title]:not(.loaded)").forEach(img=>{
      const r=img.getBoundingClientRect();
      if(r.bottom<0||r.top>vh2+200) return;
      if(promoted>=6&&img.loading!=="eager") return; /* v164: never promote the whole page to high priority */
      promoted++;
      if(img.complete&&img.naturalWidth>0){ img.classList.add("loaded"); return; }
      if(img.complete&&img.naturalWidth===0){ window.__mmzPosterRetry&&window.__mmzPosterRetry(img); return; }
      img.loading="eager"; try{ img.fetchPriority="high"; }catch{}
      if(!img.dataset.watchdog){ img.dataset.watchdog="1";
        /* v164: 5s condemned slow-but-valid loads on weak 4G and
           duplicated the fetch. 12s, and only a BROKEN complete
           image retries; an incomplete one is still arriving. */
        setTimeout(()=>{ if(img.isConnected&&img.complete&&img.naturalWidth===0)
          window.__mmzPosterRetry&&window.__mmzPosterRetry(img); },12000); }
    });
  }catch{}
  if(postersRequested||!navigator.onLine) return;
  if(userBusy()){ setTimeout(loadPosters,1500); return; } /* v140: never vs scroll */
  postersRequested=true;
  try{ ensureGenres(); }catch{}
  /* v178: poster universe is keyed by WORK identity (title+year+
     type), never title alone — Look Back 2026 (live-action) used
     to claim the slot and its art painted the 2024 anime card. */
  state.movies.forEach(m=>{ if(!m.poster||!posterAllowed(m.title,m.poster,m)) return;
    const k=posterIdentityKey(m.title,m.year,m.type);
    if(posterVerified.has(k)&&!posterCache[k]) posterCache[k]=m.poster; });
  const universe=new Map();
  const pkey=(t,y,ty)=>normTitle(canonTitle(t))+"|"+(y||"")+"|"+(ty||"");
  const add=(t,y,ty)=>{ if(!t) return; const k=pkey(t,y,ty);
    if(!universe.has(k)) universe.set(k,[t,y||null,ty||null]); };
  /* v97: what is ON SCREEN first (mood/discovery cards Ahmad is
     looking at stayed gradient while 1000+ library posters queued
     ahead of them), then the curated pools, library last. */
  /* v100: posters the user can SEE (or is about to scroll to) first,
     sorted by distance from the viewport — not DOM order. */
  const vh=window.innerHeight||800;
  const onScreen=[...document.querySelectorAll("[data-open-title]")]
    .filter(b=>!b.querySelector("img")&&/pwrap|mini-poster|follow-poster|top-rated-chip/.test(b.className))
    .map(b=>({b,top:b.getBoundingClientRect().top}))
    .sort((a,b2)=>Math.abs(a.top-vh/2)-Math.abs(b2.top-vh/2));
  const domMissing=new Set();
  onScreen.forEach(({b})=>{ const y=b.dataset.openYear?Number(b.dataset.openYear):null,ty=b.dataset.openType||"movie";
    domMissing.add(pkey(b.dataset.openTitle,y,ty)); add(b.dataset.openTitle,y,ty); });
  document.querySelectorAll("[data-card-title]").forEach(card=>{
    if(card.querySelector("img")) return;
    const y=card.dataset.cardYear?Number(card.dataset.cardYear):null,ty=card.dataset.cardType||"movie";
    domMissing.add(pkey(card.dataset.cardTitle,y,ty));
    add(card.dataset.cardTitle,y,ty);
  });
  /* v180 perf: visible missing posters fetch FIRST — building the
     whole universe (pools+TITLE_META+1000 library titles, each
     posterFor-checked) before fetching what Ahmad is looking at
     delayed posters and froze scroll. Universe only when idle. */
  if(!domMissing.size){
  await yieldFrame();
  Object.values(REC_POOL).flat().forEach(([t,y,ty])=>add(t,y,ty));
  UPDATES.forEach(u=>add(u[0],u[4],"movie"));
  CATALOG.forEach(([t,y,ty])=>add(t,y,ty));
  ARAB_ASIAN_POOL.forEach(([t,y,ty])=>add(t,y,ty));
  ANIMATION_POOL.forEach(([t,y,ty])=>add(t,y,ty));
  ONBOARD_FAVS.forEach(([t,y,ty])=>add(t,y,ty));
  Object.keys(TITLE_META).forEach(t=>add(t,null,null));
  try{ releasesItems().forEach(x=>add(x.title,x.year,x.type)); }catch{}
  await yieldFrame();
  state.movies.forEach(m=>add(m.title,m.year,m.type));
  (state.watchedSet||[]).forEach(x=>add(x.title,x.year,x.type));
  }
  const now=Date.now();
  /* v179 identity verification: EVERY visible poster that is not
     yet proven for its work identity (embedded batch art, legacy
     title-only cache, library art) is re-proven through the guarded
     chain — English-written iTunes US art first for global titles,
     AniList for anime, IMDb official exact title+year+type — and
     swapped in place when the showing art was a same-name work
     (Ethos/Ertugrul/The Wire/FMA/Avatar) or original-language where
     an English-written poster exists (Crouching Tiger/Godzilla).
     Marked verified ONLY on an authoritative return; failure
     retries on a later pass, never poisoned as "checked". */
  /* v180 (Ahmad 20:55-20:59): verification must not swap the FAMOUS
     poster (Adventure Time pink season art replaced the famous one)
     nor freeze the site re-proving every visible card. Only SUSPECT
     art is re-proven: Japanese anime, non-English originals (English-
     written upgrade), same-name-risk titles (colon/short/generic:
     Avatar/Ethos/The Wire), non-embedded cache/library art, wiki/
     print/landscape art. Embedded authority art of an unambiguous
     global title is the famous poster — it stays, marked verified
     with zero network. Blank/unloaded visible art verifies first
     (Grave of the Fireflies: AniList cover swaps in fast). */
  try{ if(!window.__mmzPosterVerify){ const seen=new Set(),queue=[];
    document.querySelectorAll("img[data-poster-title]").forEach(img=>{ const t=img.dataset.posterTitle;
      const y=Number(img.dataset.posterYear)||null,ty=img.dataset.posterType||"movie";
      const k=posterIdentityKey(t,y,ty);
      if(!t||seen.has(k)||posterVerified.has(k)) return; seen.add(k);
      const r=img.getBoundingClientRect(); if(r.bottom<0||r.top>vh+200) return;
      const before=posterFor(t,{year:y,type:ty});
      const embedded=POSTERS[t]&&before&&posterCanon(before)===posterCanon(POSTERS[t]);
      const landscape=img.naturalWidth&&img.naturalHeight&&img.naturalWidth/img.naturalHeight>1.05
        &&!img.classList.contains("pimg-detail");
      const suspect=ty==="anime"||wantsEnglishPoster(t,ty)||!embedded||landscape
        ||posterWikiUnproven(before)||posterPrintCover(before)
        ||/:/.test(t)||canonTitle(t).length<=9;
      if(!suspect){ markPosterVerified(t,y,ty); return; }
      queue.push([t,y,ty,img.classList.contains("loaded")?1:0,landscape?before:null]); });
    queue.sort((a,b)=>a[3]-b[3]);
    if(queue.length){ window.__mmzPosterVerify=true;
      (async()=>{ let _vi=0; const _vw=async()=>{ while(_vi<Math.min(queue.length,6)){ const [t,y,ty,,landArt]=queue[_vi++];
          const before=posterFor(t,{year:y,type:ty});
          /* v184: landscape art in a portrait card must be REPLACED,
             not re-proven as itself — bypass the showing URL so the
             guarded chain returns different (portrait) art or fails
             honestly and retries later, never marks it verified. */
          const u=await fetchPoster(t,y,ty,{verify:true,bypass:landArt||undefined}).catch(()=>null);
          if(u&&posterCanon(u)!==posterCanon(before)){ paintPoster(t,u,y,ty);
            const m=libByTitle(t,y); if(m&&posterCanon(m.poster)!==posterCanon(u)){ m.poster=u; save(); } } } };
        await Promise.all([_vw(),_vw()]);
        window.__mmzPosterVerify=false;
        if(queue.length>6) setTimeout(loadPosters,900); })(); } } }catch{}
  const missing=[...universe].filter(([k,[t,y,ty]])=>(domMissing.has(k)||!posterFor(t,{year:y,type:ty}))&&now-(posterAttempted.get(k)||0)>(domMissing.has(k)?10000:30000));
  if(!missing.length){ postersRequested=false; return; }
  const batch=missing.slice(0,domMissing.size?18:8); /* v164: visible missing first, bigger visible batch */
  (async()=>{
    let i=0,failed=false;
    const worker=async()=>{ while(i<batch.length){ const [k,[t,y,ty]]=batch[i++];
      const u=await fetchPoster(t,y,ty);
      if(u){ posterAttempted.delete(k); paintPoster(t,u,y,ty); }
      else { posterAttempted.set(k,Date.now()); failed=true; } } };
    await Promise.all(domMissing.size?[worker(),worker(),worker(),worker()]:[worker(),worker()]); /* v164: 3 workers only for on-screen posters */
    postersRequested=false; // painted in place, never a re-render
    if(!navigator.onLine) return;
    if(missing.length>batch.length) setTimeout(loadPosters,700);
    else if(failed) setTimeout(loadPosters,domMissing.size?10000:30000); // retry round, sooner
  })();
}
document.addEventListener("visibilitychange",()=>{ if(!document.hidden){ checkReleaseReminders(); checkNewInstallments(); loadPosters(); autoRefreshFeeds(); } });
window.addEventListener("online",()=>{ postersRequested=false; loadPosters(); autoRefreshFeeds(true); });

/* Elegant poster card shared by recommendations + updates (RTL:
   poster at inline-start = right). */
function posterCard({title,year,type,dateLabel,imdb,score,why,wiki,actions,ext,strong}){
  if(isExcludedTitle(title,year,type)) return ""; /* v138 gate */
  return `<li class="pcard" data-rec-context="rec" data-card-title="${esc(title)}" data-card-year="${year||""}" data-card-type="${type||"movie"}">
    <button type="button" class="pwrap" data-open-title="${esc(title)}" data-open-year="${year||""}" data-open-type="${type||"movie"}" aria-label="صفحة ${esc(title)}" style="border:0;padding:0;cursor:pointer">
      <span class="pfall" style="background:linear-gradient(165deg,${hue(title)},#120e1a 135%)"><span class="font-display" dir="ltr" style="font-size:${title.length>22?12:title.length>15?14:title.length>10?16:19}px">${titleHtml(title)}</span></span>
      ${posterImg(title,"pimg",{year,type})}${isWatchedTitle(title,year)?`<span class="watched-badge">${actIcon("eye")}شاهدته</span>`:""}
    </button>
    <div class="pbody">
      <div class="ptitle"><button type="button" class="font-display" dir="${displayDir(title)}" data-open-title="${esc(title)}" data-open-year="${year||""}" data-open-type="${type||"movie"}" style="background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:0;text-align:left">${titleHtml(displayTitle(title))}</button></div>
      <p class="pbadges">${type||year?`<span class="pmeta">${type?TYPE_AR[type]||esc(type):""}${type&&year?" · ":""}${year?`<span dir="ltr">${year}</span>`:""}</span>`:""}${score?`<span class="badge match">توافق <span dir="ltr">${score}%</span></span>`:""}${strong?`<span class="badge match">⭐ ترشيحات قوية</span>`:""}</p>
      ${genreChips(title,{year,type})}
      ${dateLabel?`<p class="pdate-line">📅 ${esc(dateLabel)}</p>`:""}
      ${ratingsRow(title,imdb,year)}
      ${myRatingBox(title,year)}
      <p class="pwhy" dir="rtl"><b>${strong?"لماذا هو قوي؟ ":"لماذا يناسبك؟ "}</b>${whyHtml(why)}</p>
      <div class="row pactions">${actions}</div>
    </div>
  </li>`;
}

function moodSection(){
  const signal=tasteSignal();
  const ownRated=state.movies.filter(m=>m.rating).length;
  const hasOwnTaste=signal>=5&&ownRated>0;
  const intro=hasOwnTaste
    ?`ترشيحات وفق ذوق ${state.profileName?esc(state.profileName):"ذوقك"} (${ownRated} تقييمًا) — تُضبط من تقييماتك ومفضلتك وقائمتك، وكلما قيّمت أكثر أصبحت أدق.`
    :"ترشيحات قوية عالية التقييم، وتتشكل وفق ذوقك كلما قيّمت وأضفت.";
  return `<section class="plain" id="mood" aria-label="ترشيحات حسب المزاج">
    <div class="sec-head"><h2>ما مزاجك الليلة؟</h2>${viewAllBtn("moodAll","ترشيحات الليلة 🌙")}</div>
    <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px">
      ${MOODS.map(([k,l])=>`<button type="button" class="btn" data-mood="${k}" aria-pressed="${state.mood===k}" style="padding:12px 4px">${l}</button>`).join("")}
    </div>
    <button type="button" class="btn-crimson" id="recommend" style="width:100%;padding:12px;margin-top:12px">${hasOwnTaste?"رشّح لي وفق ذوقي":"رشّح لي ترشيحات قوية ⭐"}</button>
    <p class="dim">${intro}</p>
    ${state.recs.filter(r=>!isExcludedTitle(r.title,r.year,r.type,r)&&isReleasedTitle(r.title,r.year)).length?`<ul class="list list2">${state.recs.map((r,i)=>{
      if(isExcludedTitle(r.title,r.year,r.type,r)||!isReleasedTitle(r.title,r.year)) return "";
      const meta=metaFor(r.title,r.wiki);
      return posterCard({title:r.title,year:r.year,type:r.type,imdb:r.imdb??meta.imdb,score:r.strong?null:r.score,strong:r.strong,why:r.why,wiki:meta.wiki,
        actions:`${actBtn(`data-rec-add="${i}"`,"➕","أضفه","btn-accent",`أضفه لقائمتي: ${esc(r.title)}`)}${watchedBtn(r.title,r.year,r.type)}${whereBtn(r.title,r.year,r.type,true)}${actBtn(`data-not-for-me="${esc(r.title)}"`,"🚫","ليس لي","",`ليس لي: ${esc(r.title)}`)}`});
    }).join("")}</ul>`
    :`<p class="notice">لم تطلب ترشيحات بعد. اختر مزاجك واضغط زر الترشيح.</p>`}
  </section>`;
}

function accountsSection(){
  const groups=[["rating","حسابات التقييم"],["streaming","منصات عالمية"],["arabic","منصات عربية"]];
  const linked=Object.keys(state.accounts).length;
  /* v42: compact 2-column tiles, ONE action per tile — tapping the
     tile opens its link card below (sign-in, save, open profile,
     sync toggle, watchlist import all live inside that card). No
     duplicate «اربطه» chip + «اربط حسابي» button, no repeated icon
     in an open button. Linked state + real username on the tile. */
  return `<section class="card" id="accounts" role="tabpanel" aria-labelledby="drawer-tab-accounts" aria-label="حساباتي المرتبطة">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><h2>حساباتي المرتبطة</h2><b style="color:var(--accent)">${linked} مرتبطة</b></div>
    <p class="dim">اضغط أي حساب لربطه باسم المستخدم أو رابط الملف فقط — <b>دون كلمة مرور أبدًا</b> — ويُحفظ الربط على جهازك فورًا.</p>
    <details class="sync-row proxy-box">
      <summary style="cursor:pointer;font-weight:700">⚙️ إعدادات متقدمة — خادم الاستيراد</summary>
      <p class="dim" style="margin:8px 0 0;font-size:12.5px">مضبوط تلقائيًا، لا تحتاج تغييره. هو الذي يجلب قوائمك العامة عند الاستيراد.</p>
      <div class="row">
        <input id="proxyUrl" dir="ltr" placeholder="https://…" value="${esc(normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL)}" aria-label="رابط خادم الاستيراد" autocomplete="off" style="text-align:left">
        <button type="button" class="btn btn-accent" id="proxySave">اختبر</button>
      </div>
      <p class="proxy-status" role="status">${state.proxyHealth?esc(state.proxyHealth.msg):"مضبوط تلقائيًا — اضغط «اختبر» للتحقق منه الآن."}</p>
    </details>
    ${groups.map(([kind,label])=>`<h3>${label}</h3><ul class="acct-grid">${SERVICES.filter(s=>s.kind===kind).map(s=>{
      const a=state.accounts[s.key], isLinked=accountLinked(s.key);
      const open=profileUrl(s.key)||s.home;
      const editing=state.editingAccount===s.key;
      const pending=state.pendingLink?.key===s.key;
      const user=accountDisplay(s.key);
      const status=isLinked?(user?`<bdi dir="ltr">${esc(user)}</bdi>`:"مرتبط ✓")
        :pending?"بانتظار إكمال الربط":"غير مرتبط";
      const pill=isLinked?"مرتبط ✓":pending?"أكمل الربط":"اربط";
      return `<li class="acct${editing?" acct-open":""}">
        <button type="button" class="acct-tile${isLinked?" linked":""}" data-acct-edit="${s.key}" aria-expanded="${editing}" aria-controls="signin-${s.key}" aria-label="${isLinked?"حسابك المرتبط على":"اربط حسابك على"} ${esc(s.name)}">
          <span class="acct-ic">${brandIcon(s.key)}</span>
          <span class="acct-name"><bdi dir="ltr">${esc(s.name)}</bdi></span>
          <span class="acct-status">${status}</span>
          <span class="acct-pill${isLinked?" on":""}">${pill}</span>
        </button>
        ${editing?`<div class="signin-card" id="signin-${s.key}" role="group" aria-label="تسجيل الدخول في ${esc(s.name)}">
          <div class="signin-head"><b>تسجيل الدخول في ${svcRef(s.key)}</b>
            <button type="button" class="btn drawer-close signin-close" data-acct-close="${s.key}" aria-label="أغلق بطاقة تسجيل الدخول">✕</button></div>
          <p class="dim signin-steps">١) اضغط تسجيل الدخول — سيُفتح في تبويب جديد وMMZ باقٍ هنا. ٢) سجّل ثم ارجع هنا وألصق اسم المستخدم/رابط ملفك واحفظ. إن فتح تطبيق ${esc(s.name)} بدل المتصفح، سجّل فيه ثم اضغط رجوع وارجع إلى MMZ — الربط لا يكتمل إلا بعد الحفظ هنا.</p>
          ${pending?`<p class="notice" role="status">⏳ أكمل ربط ${esc(s.name)} — لم يُربط بعد. انسخ رابط ملفك من ${esc(s.name)} ثم اضغط «الصق من الحافظة واحفظ الربط»، وسنستورد قائمة مشاهدتك تلقائيًا إن كانت عامة.</p>`:""}
          <a class="btn btn-crimson signin-go" data-signin-go="${s.key}" target="_blank" rel="noopener noreferrer" href="${esc(safeHref(signinUrl(s)))}">سجّل الدخول في ${svcRef(s.key)} ↗</a>
          <form data-acct-form="${s.key}" class="signin-form">
            ${s.key==="imdb"?`<p class="notice" role="note" style="margin:0;font-size:13px;line-height:1.9"><b>هنا مكان رابط ur:</b> افتح تطبيق IMDb ← ملفك ← مشاركة ← نسخ الرابط، ثم الصقه في الخانة التالية واضغط «حفظ الربط» — وسيبدأ استيراد قائمة مشاهدتك تلقائيًا.</p>`:""}
            <label>${s.key==="imdb"?"اسم مستخدم IMDb (اختياري)":`اسم المستخدم على ${esc(s.name)}`}<input name="username" aria-label="اسم المستخدم على ${esc(s.name)}" dir="ltr" placeholder="${s.key==="imdb"?"اسم مستخدمك على IMDb":`اسم مستخدمك على ${esc(s.name)}`}" value="${esc(a?.username||"")}" maxlength="120" autocomplete="off"></label>
            <label>${s.key==="imdb"?"الصق رابط ملف IMDb هنا (ur...)":s.key==="rottentomatoes"?"الصق رابط ملف أو قائمة Rotten Tomatoes العامة هنا":`رابط ملفك على ${esc(s.name)} (اختياري)`}<input name="profileUrl" aria-label="${s.key==="imdb"?"الصق رابط ملف IMDb هنا ur":`رابط الملف الشخصي على ${esc(s.name)}`}" dir="ltr" placeholder="${s.key==="imdb"?"https://www.imdb.com/user/ur12345678/":s.key==="letterboxd"?"https://letterboxd.com/username/":s.key==="rottentomatoes"?"https://www.rottentomatoes.com/...":"https://…"}" value="${esc(a?.profileUrl||"")}" maxlength="500" autocomplete="off"></label>
            <button class="btn" type="button" data-paste-profile="${s.key}">📋 الصق من الحافظة واحفظ الربط</button>
            <div class="row"><button class="btn btn-accent" type="submit">حفظ الربط</button>
            ${a?`<button class="btn" type="button" data-acct-unlink="${s.key}" style="color:var(--crimson)">فك الربط</button>`:`<button class="btn" type="button" data-acct-close="${s.key}">إلغاء</button>`}</div>
          </form>
          <div class="row">
            <a class="chip" style="justify-content:center" target="_blank" rel="noopener noreferrer" href="${esc(safeHref(open))}" aria-label="${isLinked?"صفحتك على":"افتح"} ${esc(s.name)}">${isLinked?"صفحتك هناك ↗":"افتح الموقع ↗"}</a>
            ${s.kind==="rating"&&isLinked?`<button type="button" class="chip${isSyncTarget(s.key)?" on":""}" data-sync-target="${s.key}" aria-pressed="${isSyncTarget(s.key)}" style="justify-content:center">${isSyncTarget(s.key)?"✓ تُحفظ للمزامنة اليدوية":"المزامنة اليدوية"}</button>`:""}
          </div>
          ${s.kind==="rating"&&["tmdb","trakt","anilist","mal"].includes(s.key)?`<p class="dim" style="margin:0;font-size:12px">لدى ${esc(s.name)} تفويض رسمي قد يتيح مزامنة مباشرة بعد موافقتك هناك؛ هذه المزامنة المباشرة غير مفعّلة في MMZ بعد، فلا ندّعي أنها تعمل الآن، ولا نطلب كلمة مرور أو رمزًا هنا أبدًا.</p>`:""}
          ${WATCHLIST_SERVICES.includes(s.key)&&isLinked?(()=>{const st=state.watchlistImports?.[s.key];return `<div class="watchlist-import">
            <div class="row">
              <button type="button" class="btn btn-accent io-btn" data-import-watchlist="${s.key}" ${st?.status==="loading"?"disabled":""}>${st?.status==="loading"?"جارٍ الاستيراد…":ICON_IMPORT+"<span>استورد قائمة مشاهدتي</span>"}</button>
              <button type="button" class="btn io-btn" data-csv-fallback="${s.key}">${ICON_IMPORT}<span>استيراد CSV</span></button>
            </div>
            <p class="dim" style="margin:6px 0 0;font-size:12px">يُجلب من قائمتك العامة فقط عبر خادم MMZ الوسيط. تُحذف المكررات بالعنوان والسنة.</p>
            ${st?.msg?`<p class="notice" role="status" style="margin-top:8px">${esc(st.msg)}</p>`:""}
          </div>`;})():""}
          ${s.key==="imdb"?`<details class="notice" style="font-size:13px;line-height:1.9"><summary style="cursor:pointer;font-weight:700">استيراد قائمة IMDb بملف CSV (بديل عند الحاجة)</summary> الاستيراد المباشر يعمل عبر خادم MMZ الوسيط من قائمتك العامة. إن تعثّر يومًا، فملف CSV بديل مضمون:
            <br>١) افتح <a target="_blank" rel="noopener noreferrer" href="https://www.imdb.com/list/watchlist/">قائمة مشاهدتك على IMDb ↗</a> في المتصفح (لا التطبيق) وسجّل دخولك.
            <br>٢) اضغط أيقونة <b>Export</b> أعلى القائمة، ثم حمّل الملف من <a target="_blank" rel="noopener noreferrer" href="https://www.imdb.com/exports/">Your exports ↗</a> بعد لحظات.
            <br>٣) ارجع هنا واضغط «استيراد CSV» واختر الملف — تُدمج عناوينك كلها دون تكرار.
            <br><span class="dim">وللجلب العام الصق رابط ملفك أو قائمتك (فيه ur أو p. أو ls) — اسم المستخدم وحده لا يكفي عند IMDb.</span></details>`:""}
          ${s.key==="letterboxd"?`<p class="dim signin-note">قائمة Letterboxd العامة تُجلب من اسم المستخدم مباشرة. إن فشل الجلب: Letterboxd ← Settings ← Data ← Export your data، ثم استورد CSV هنا.</p>`:""}
          ${s.kind!=="rating"?`<p class="dim signin-note">${esc(s.name)} لا ينشر قائمة مشاهدة عامة ولا تصديرًا، فلا استيراد منه — الربط هنا لفتح حسابك و«أين أشاهده؟» فقط، بصراحة.</p>`:""}
          ${IMPORT_ADAPTERS[s.key]?`<p class="dim import-mode">الاستيراد: ${esc(IMPORT_ADAPTERS[s.key].note)} — يحتاج: ${esc(IMPORT_ADAPTERS[s.key].needs)}.${["proxy","proxy-direct","proxy-url","proxy-key"].includes(IMPORT_ADAPTERS[s.key].mode)&&!proxyBase()?" (الخادم الوسيط غير مضبوط بعد — الصق رابطه أعلى «حساباتي».)":""}</p>`:""}
          ${s.key==="rottentomatoes"?`<p class="dim signin-note">لاستيراد قائمة المشاهدة الصق رابط ملفك أو قائمتك العامة — اسم المستخدم وحده لا يكفي عند Rotten Tomatoes.</p>`:""}
          <p class="dim signin-note">🔒 لا نطلب كلمة مرور أبدًا — تسجيل الدخول يتم في موقع الخدمة الرسمي فقط، ويُحفظ الربط على جهازك.</p>
        </div>`:""}
      </li>`;}).join("")}</ul>`).join("")}
  </section>`;
}


/* v170 (Ahmad 17:40-17:41 «زرار تصنيف… أعكسهم… condensed»):
   ONE sort/view system for every personal list — watchlist,
   library, watched, stats lists, custom lists — inspired by
   IMDb/Letterboxd/RT list controls: name, release year, my
   rating, IMDb rating, date added (watched date in watched),
   a reverse toggle, and cards vs condensed rows. The choice is
   remembered on the device. Missing year/rating/date always
   sinks to the end, in BOTH directions — reverse never promotes
   blanks to the top. */
function listPrefs(){
  const p=(state.listPrefs&&typeof state.listPrefs==="object")?state.listPrefs:{};
  if(!["name","year","mine","imdb","added"].includes(p.sort)) p.sort="added";
  if(p.dir!=="asc"&&p.dir!=="desc") p.dir=p.sort==="name"?"asc":"desc";
  if(p.view!=="cards"&&p.view!=="rows") p.view="cards";
  state.listPrefs=p; return p;
}
const listIsRows=()=>listPrefs().view==="rows";
function listAddedValue(x){
  const lib=x&&x.id!=null?state.movies.find(m=>String(m.id)===String(x.id)):null;
  const raw=x?.addedAt||x?.watchedAt||x?.date||lib?.watchedAt||null;
  const t=raw?Date.parse(raw):NaN; if(Number.isFinite(t)&&t>0) return t;
  const id=Number(x?.id??lib?.id); return id>1e11?Math.floor(id):null;
}
function sortPersonalList(items){
  const {sort,dir}=listPrefs(), mul=dir==="asc"?1:-1;
  const libOf=x=>(x&&x.id!=null?state.movies.find(m=>String(m.id)===String(x.id)):null)||libByTitle(x?.title,x?.year);
  const val=x=>{
    if(sort==="name") return String(x?.title||"");
    if(sort==="year") return Number(x?.year)||null;
    if(sort==="mine") return Number(x?.rating??libOf(x)?.rating)||null;
    if(sort==="imdb") return Number(x?.imdb??x?.imdbRating??libOf(x)?.imdb??metaFor(x?.title).imdb)||null;
    return listAddedValue(x);
  };
  return [...(items||[])].map((x,i)=>({x,i,v:val(x)})).sort((A,B)=>{
    const a=A.v,b=B.v;
    if(sort!=="name"){
      if(a==null&&b==null) return A.i-B.i;
      if(a==null) return 1; if(b==null) return -1;
      if(a!==b) return (a-b)*mul;
    }else{
      const c=String(a).localeCompare(String(b),undefined,{sensitivity:"base",numeric:true});
      if(c) return c*mul;
    }
    return String(A.x?.title||"").localeCompare(String(B.x?.title||""),undefined,{sensitivity:"base",numeric:true})||A.i-B.i;
  }).map(o=>o.x);
}
function listControlsHtml(scope,addedLabel){
  const p=listPrefs();
  const dirNote=p.sort==="name"?(p.dir==="asc"?"من الألف إلى الياء":"من الياء إلى الألف")
    :p.sort==="year"?(p.dir==="desc"?"الأحدث سنة أولًا":"الأقدم سنة أولًا")
    :p.sort==="added"?(p.dir==="desc"?"الأحدث أولًا":"الأقدم أولًا")
    :(p.dir==="desc"?"الأعلى تقييمًا أولًا":"الأقل تقييمًا أولًا");
  return `<div class="list-controls" role="group" aria-label="ترتيب القائمة وطريقة عرضها">
    <select data-list-sort="${esc(scope)}" aria-label="رتّب القائمة حسب">
      <option value="added" ${p.sort==="added"?"selected":""}>${esc(addedLabel||"تاريخ الإضافة")}</option>
      <option value="name" ${p.sort==="name"?"selected":""}>الاسم</option>
      <option value="year" ${p.sort==="year"?"selected":""}>سنة الإصدار</option>
      <option value="mine" ${p.sort==="mine"?"selected":""}>تقييمي</option>
      <option value="imdb" ${p.sort==="imdb"?"selected":""}>تقييم IMDb</option>
    </select>
    <button type="button" class="btn list-reverse" data-list-reverse="${esc(scope)}" aria-label="اعكس ترتيب القائمة" aria-pressed="${p.dir==="asc"}">⇅ عكس</button>
    <span class="list-view-toggle" role="group" aria-label="طريقة العرض">
      <button type="button" data-list-view="cards" data-list-scope="${esc(scope)}" class="${p.view==="cards"?"on":""}" aria-pressed="${p.view==="cards"}">بطاقات</button>
      <button type="button" data-list-view="rows" data-list-scope="${esc(scope)}" class="${p.view==="rows"?"on":""}" aria-pressed="${p.view==="rows"}">صفوف مضغوطة</button>
    </span>
  </div><p class="list-sort-note">الترتيب الآن: ${dirNote} — واختيارك محفوظ لكل قوائمك.</p>`;
}
/* Condensed bar: small poster + title/meta/genres + the three
   verified ratings + two-line Arabic synopsis + compact actions.
   Same actions as the card in the same place, nothing invented. */
function condensedRow(item,context,extraAction){
  const title=item.title, year=item.year||null, type=item.type||"movie";
  const lib=(item.id!=null?state.movies.find(m=>String(m.id)===String(item.id)):null)||libByTitle(title,year);
  const rs=releaseState(title,year,lib||item);
  const released=rs.released;
  const rem=reminderFor(title,rs.year||year);
  const relData=`data-rel-title="${esc(title)}" data-rel-year="${rs.year||year||""}" data-rel-type="${type}" data-rel-iso="${rs.iso||""}" data-rel-stage="${rs.stage||""}" data-rel-label="${rs.iso?esc(dateLabelAr(rs.iso)):"موعد غير معلن بعد"}"`;
  const removeBtn=lib?actBtn(`data-lib-remove="${lib.id}"`,"trash","إزالة","lib-remove",`إزالة ${esc(title)} من القائمة`):"";
  let actions;
  if(extraAction) actions=(!released&&lib?.status!=="watched")
    ?`${actBtn(`data-rel-remind="1" ${relData} aria-pressed="${!!rem}"`,"bell",rem?"مفعّل ✓":"ذكّرني")}${rs.iso?showBtn(title,year,type,dateLabelAr(rs.iso),"cinema"):pendingDateBtn()}${extraAction}`
    :extraAction;
  else if(context==="watched"||lib?.status==="watched")
    actions=`${whereBtn(title,year,type,true)}${watchedBtn(title,year,type,lib)}${context==="watched"?"":removeBtn}`;
  else if(!released)
    actions=`${actBtn(`data-rel-remind="1" ${relData} aria-pressed="${!!rem}"`,"bell",rem?"مفعّل ✓":"ذكّرني")}${rs.iso?showBtn(title,year,type,dateLabelAr(rs.iso),"cinema"):pendingDateBtn()}${removeBtn}`;
  else actions=`${watchedBtn(title,year,type)}${whereBtn(title,year,type,true)}${removeBtn}`;
  const gs=genresFor(title,lib||item);
  const tdir=/[\u0600-\u06FF]/.test(title)?"rtl":"ltr";
  return `<li class="condensed-row" data-card-title="${esc(title)}" data-card-year="${year||""}" data-card-type="${type}">
    <button type="button" class="condensed-poster" data-open-title="${esc(title)}" data-open-year="${year||""}" data-open-type="${type}" aria-label="صفحة ${esc(title)}" style="background:linear-gradient(165deg,${hue(title)},#120e1a 135%)">
      <span class="mini-fall font-display" dir="${tdir}">${titleHtml(title)}</span>${posterImg(title,"pimg",{...(lib||{}),year,type,poster:lib?.poster||item.poster||null})}
      ${isWatchedTitle(title,year)?`<span class="watched-badge">${actIcon("eye")}شاهدته</span>`:""}
    </button>
    <div class="condensed-main">
      <button type="button" class="condensed-title" dir="${tdir}" data-open-title="${esc(title)}" data-open-year="${year||""}" data-open-type="${type}">${titleHtml(title)}</button>
      <span class="condensed-meta">${TYPE_AR[type]||""}${year?` · <span dir="ltr">${year}</span>`:""}${gs.length?` · ${esc(gs.join(" · "))}`:""}${lib?.fav?" · ♥":""}</span>
      ${ratingsRow(title,item.imdb??lib?.imdb??null,year,lib)}
      ${(item.rating??lib?.rating)?myRatingBox(title,year,{rating:item.rating??lib?.rating}):(context==="watched"||lib?.status==="watched"?ratePanelBox(title,year,type):"")}
      ${cardSynopsisHtml(title,year,type,"condensed-syn")}
    </div>
    <div class="condensed-actions">${actions}</div>
  </li>`;
}

/* «شاهدته» خانة: library watched + explicit set-only titles. */
var watchedCache=null, watchedCacheKey="";
function watchedItems(){
  const wk=dataVersion+"|"+state.movies.length+"|"+state.watchedSet.length+"|"+state.diary.length+"|"+JSON.stringify(listPrefs());
  if(watchedCache&&watchedCacheKey===wk) return watchedCache;
  watchedCacheKey=wk;
  const diaryByTitle=new Map(), setByTitle=new Map();
  state.diary.forEach(d=>{ const k=normTitle(d.title); if(!diaryByTitle.has(k)) diaryByTitle.set(k,d); });
  state.watchedSet.forEach(x=>{ const k=normTitle(x.title); if(!setByTitle.has(k)) setByTitle.set(k,x); });
  const items=state.movies.filter(m=>m.status==="watched").map(m=>{
    const d=diaryByTitle.get(normTitle(m.title));
    const setEntry=setByTitle.get(normTitle(m.title));
    return {title:m.title,year:m.year,type:m.type,rating:m.rating||null,imdb:m.imdb||metaFor(m.title).imdb,id:m.id,genres:m.genres,
      watchedAt:m.watchedAt||d?.date||setEntry?.at||null,movieId:m.id};
  });
  const seen=new Set(items.map(i=>normTitle(i.title)));
  state.watchedSet.forEach(x=>{
    if(!seen.has(normTitle(x.title)))
      items.push({title:x.title,year:x.year,type:x.type,rating:null,imdb:metaFor(x.title).imdb,watchedAt:x.at,movieId:null});
  });
  watchedCache=sortPersonalList(items);
  return items;
}
const watchedCount=()=>watchedItems().length;
/* v163: watched card shared by home + «عرض الكل». */
function watchedCardHtml(it){
  const lib=it.movieId?state.movies.find(m=>m.id===it.movieId):libByTitle(it.title,it.year);
  const fmtDate=iso=>{ if(!iso) return "تاريخ المشاهدة غير مسجل";
    try{ return "✓ شاهدته "+new Date(iso).toLocaleDateString("ar-EG-u-nu-latn",{day:"numeric",month:"long",year:"numeric"}); }
    catch{ return "✓ شاهدته "+String(iso).slice(0,10); } };
  return `<li class="pcard watched-card" data-card-title="${esc(it.title)}" data-card-year="${it.year||""}" data-card-type="${it.type||"movie"}">
        <button type="button" class="pwrap" data-open-title="${esc(it.title)}" data-open-year="${it.year||""}" data-open-type="${it.type||"movie"}" aria-label="صفحة ${esc(it.title)}" style="border:0;padding:0;cursor:pointer">
          <span class="pfall" style="background:linear-gradient(165deg,${hue(it.title)},#120e1a 135%)"><span class="font-display" dir="ltr" style="font-size:14px">${titleHtml(it.title)}</span></span>
          ${posterImg(it.title,"pimg",{...(lib||{}),year:it.year,type:it.type,poster:lib?.poster||null})}
        </button>
        <div class="pbody">
          <div class="ptitle"><span class="font-display" dir="ltr">${titleHtml(it.title)}</span></div>
          <p class="pbadges"><span class="pmeta">${TYPE_AR[it.type]||""}${it.year?" · "+it.year:""}</span>
</p>
          ${genreChips(it.title,lib)}
          ${ratingsRow(it.title,it.imdb,it.year)}
          ${it.rating?myRatingBox(it.title,it.year,{rating:it.rating}):ratePanelBox(it.title,it.year,it.type)}
          <p class="pwhy dim watched-date">${fmtDate(it.watchedAt)}</p>
          <div class="row pactions">
            ${whereBtn(it.title,it.year,it.type)}
            ${watchedBtn(it.title,it.year,it.type,lib)}
          </div>
        </div></li>`;
}
function watchedSection(){
  const items=watchedItems();
  return `<section class="card" id="watched" aria-label="شاهدته">
    <div class="sec-head">
      <h2>👁 شاهدته</h2><span class="sec-head-side"><b style="color:var(--accent)">${items.length} عنوان</b>${viewAllBtn("watchedAll","شاهدته 👁")}</span></div>
    <p class="dim">كل ما علّمته بأنك شاهدته، ولن يظهر في الترشيحات مجددًا.</p>
    ${listControlsHtml("watched","تاريخ المشاهدة")}
    ${items.length?`<ul class="${listIsRows()?"condensed-list":"list list2"}">${items.slice(0,state.pageLimits.watched).map(it=>listIsRows()?condensedRow(it,"watched"):watchedCardHtml(it)).join("")}</ul>${loadMoreHtml("watched",Math.min(state.pageLimits.watched,items.length),items.length)}`
    :`<p class="notice">لم تعلّم أي عنوان بأنك شاهدته بعد. اضغط «👁 شاهدته» على أي ترشيح شاهدته بالفعل، وسيظهر هنا ولن يُرشَّح لك مجددًا.</p>`}
  </section>`;
}

/* v107 (Ahmad 23:24): «الحاجات دي المفروض لما ادوس على اي حاجه
   بتفتح» — every profile/settings statistic is a door: type counts,
   genre bars, decades, rating buckets, rated/watched/diary tiles all
   open HIS titles behind that number, count matching the stat, in a
   light side page (30 cards at a time) above settings; back returns
   to settings at the same scroll/tab. One shared genre definition
   for counting AND listing, so the numbers can never disagree. */
function statsGenresOf(m){
  return [...new Set((m.genres||GENRE_OF[m.title]||[]).map(genreLabel).filter(Boolean))];
}
function libraryCard(m){
    const poster=posterFor(m.title,m);
    const imdb=m.imdb??metaFor(m.title).imdb;
    const rs=releaseState(m.title,m.year,m);
    const released=rs.released;
    const rem=reminderFor(m.title,rs.year||m.year);
    const relData=`data-rel-title="${esc(m.title)}" data-rel-year="${rs.year||m.year||""}" data-rel-type="${m.type||"movie"}" data-rel-iso="${rs.iso||""}" data-rel-stage="${rs.stage||""}" data-rel-label="${rs.iso?esc(dateLabelAr(rs.iso)):"موعد غير معلن بعد"}"`;
    /* v111: his own library — no «ليس لي», no «أضفه». Unreleased
       gets reminder/showtimes instead of a meaningless «شاهدته». */
    const first=m.status==="watched"
      ?`<button type="button" class="btn lib-act btn-watched-on" data-unmark-watched="${esc(m.title)}" data-watched-year="${m.year||""}" aria-pressed="true" title="شاهدته — اضغط للإلغاء" aria-label="شاهدته — اضغط للإلغاء وإخراجه من خانة شاهدته: ${esc(m.title)}"><span class="lib-act-ic" aria-hidden="true">${actIcon("eye")}</span><span class="lib-act-lb">شاهدته</span></button>`
      :!released
      ?`<button type="button" class="btn lib-act" data-rel-remind="1" ${relData} aria-pressed="${!!rem}" aria-label="${rem?"التذكير مفعّل — اضغط لإلغائه":"ذكّرني عند الصدور"}: ${esc(m.title)}"><span class="lib-act-ic" aria-hidden="true">${actIcon("bell")}</span><span class="lib-act-lb">${rem?"مفعّل ✓":"ذكّرني"}</span></button>`
      :`<button type="button" class="btn lib-act" data-mark-watched="${esc(m.title)}" data-watched-year="${m.year||""}" data-watched-type="${m.type||"movie"}" aria-pressed="false" aria-label="شاهدته: ${esc(m.title)}"><span class="lib-act-ic" aria-hidden="true">${actIcon("eye")}</span><span class="lib-act-lb">شاهدته</span></button>`;
    const third=!released
      ?(rs.iso?`<button type="button" class="btn lib-act" data-showtimes data-show-title="${esc(m.title)}" data-show-year="${m.year||""}" data-show-type="${m.type||"movie"}" data-show-date="${esc(dateLabelAr(rs.iso))}" aria-label="مواعيد العرض: ${esc(m.title)}"><span class="lib-act-ic" aria-hidden="true">${actIcon("calendar")}</span><span class="lib-act-lb">مواعيد</span></button>`
        :`<button type="button" class="btn lib-act" disabled aria-disabled="true" aria-label="موعد الصدور غير معلن بعد: ${esc(m.title)}"><span class="lib-act-ic" aria-hidden="true">${actIcon("calendar")}</span><span class="lib-act-lb">غير معلن</span></button>`)
      :`<button type="button" class="btn lib-act" data-where data-where-title="${esc(m.title)}" data-where-year="${m.year||""}" data-where-type="${m.type}" aria-label="أين أشاهده؟ ${esc(m.title)}"><span class="lib-act-ic" aria-hidden="true">${actIcon("tv")}</span><span class="lib-act-lb">أين؟</span></button>`;
    const fourth=released&&showtimesEligible(m.title,m.year,m.type,m)
      ?`<button type="button" class="btn lib-act" data-showtimes data-show-title="${esc(m.title)}" data-show-year="${m.year||""}" data-show-type="${m.type||"movie"}" aria-label="مواعيد العرض: ${esc(m.title)}"><span class="lib-act-ic" aria-hidden="true">${actIcon("calendar")}</span><span class="lib-act-lb">مواعيد</span></button>`:"";
    return `<li class="lib-card" data-card-title="${esc(m.title)}" data-card-year="${m.year||""}" data-card-type="${m.type||"movie"}">
      <button type="button" class="lib-poster" data-detail="${m.id}" aria-label="تفاصيل ${esc(m.title)}" style="background:linear-gradient(160deg,${hue(m.title)},#120e1a 130%)">
        <span class="lib-fall font-display" dir="ltr">${titleHtml(m.title)}</span>
        ${posterImg(m.title,"libimg",m)}
        <span class="lib-poster-badges">${m.fav?`<span class="lib-fav" aria-label="في المفضلة">♥</span>`:""}${m.status==="watched"?`<span class="watched-badge">${actIcon("eye")}شاهدته</span>`:""}${!released&&m.status!=="watched"?`<span class="badge">🎬 ${rs.known?"لم يصدر بعد":"لم يُؤكَّد صدوره"}</span>`:""}</span>
      </button>
      <div class="lib-body">
        <button type="button" class="lib-title font-display" data-detail="${m.id}" dir="ltr">${titleHtml(m.title)}</button>
        ${m.originalTitle&&m.originalTitle!==m.title?`<span class="lib-orig" dir="ltr">${esc(m.originalTitle)}</span>`:""}
        <p class="lib-meta">${m.year?`<span dir="ltr">${m.year}</span> · `:""}${TYPE_AR[m.type]||""}${m.seasons?` · ${m.seasons} موسم`:""}${m.episodes?` · ${m.episodes} حلقة`:""}${m.source?` · من ${esc(m.source)}`:""}</p>
        ${genreChips(m.title,m)}
        <p class="lib-ratings">
          ${ratingsRow(m.title,imdb,m.year,m)}
          ${myRatingBox(m.title,m.year,m)}
        </p>
        ${cardSynopsisHtml(m.title,m.year,m.type,"mini-why lib-syn")}
        <div class="lib-actions">
          ${first}
          <button type="button" class="btn lib-act lib-remove" data-lib-remove="${m.id}" aria-label="إزالة ${esc(m.title)} من القائمة"><span class="lib-act-ic" aria-hidden="true">${actIcon("trash")}</span><span class="lib-act-lb">إزالة</span></button>
          ${third}
        </div>
      </div>
    </li>`;
}
function statsListItems(kind,key){
  const ms=state.movies;
  let list;
  if(kind==="type") list=ms.filter(m=>categoryPass(m,key)); /* v178: anime = Japanese + world animation */
  else if(kind==="genre") list=ms.filter(m=>statsGenresOf(m).includes(key));
  else if(kind==="decade") list=ms.filter(m=>m.rating&&m.year&&Math.floor(m.year/10)*10===Number(key));
  else if(kind==="rating") list=ms.filter(m=>Number(m.rating)===Number(key));
  else if(kind==="rated") list=ms.filter(m=>m.rating);
  else if(kind==="watched") list=ms.filter(m=>m.status==="watched");
  else if(kind==="want") list=ms.filter(m=>m.status==="want");
  else if(kind==="fav") list=ms.filter(m=>m.fav);
  else if(kind==="top") list=ms.filter(m=>m.rating>=9);
  else list=[];
  return sortPersonalList(list);
}
function statsListTitle(kind,key,label){
  if(kind==="type") return {movie:"أفلامي",series:"مسلسلاتي",anime:"الأنمي في مكتبتي"}[key]||label;
  if(kind==="genre") return `عناويني في ${label}`;
  if(kind==="decade") return `عناويني من عقد ${key}–${Number(key)+9}`;
  if(kind==="rating") return `عناوين قيّمتها ${key}/10`;
  return {rated:"العناوين التي قيّمتها",watched:"العناوين التي شاهدتها",want:"قائمة مشاهدتي",fav:"مفضلتي ♥",top:"عناوينك ذات التسع درجات فأكثر"}[kind]||label||"قائمتي";
}
function openStatsList(kind,key,label){
  state.statsList={kind,key:String(key??""),label:label||"",
    title:statsListTitle(kind,String(key??""),label),query:""};
  state.pageLimits.stats=PAGE_SIZE;
  openView("stats","stats");
}
function statsListSection(){
  const sl=state.statsList||{kind:"rated",key:"",title:"العناوين التي قيّمتها",query:""};
  const all=statsListItems(sl.kind,sl.key);
  const q=(sl.query||"").trim().toLowerCase();
  const list=q?all.filter(m=>m.title.toLowerCase().includes(q)||String(m.originalTitle||"").toLowerCase().includes(q)):all;
  const shown=list.slice(0,state.pageLimits.stats);
  return `<section class="plain" id="statsList" aria-label="${esc(sl.title)}">
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap">
      <h2>${esc(sl.title)}</h2><b style="color:var(--accent)">${all.length} عنوان</b></div>
    <p class="dim">من مكتبتك أنت — اضغط أي عنوان لصفحته.</p>
    ${listControlsHtml("stats",sl.kind==="watched"?"تاريخ المشاهدة":"تاريخ الإضافة")}
    ${all.length>PAGE_SIZE||q?`<div class="row" style="margin:10px 0"><input id="statsSearch" aria-label="ابحث في هذه القائمة" placeholder="ابحث باسم العنوان…" value="${esc(sl.query||"")}"></div>`:""}
    ${list.length?`<ul class="${listIsRows()?"condensed-list lib-grid":"grid lib-grid"}">${shown.map(m=>listIsRows()?condensedRow(m,"library"):libraryCard(m)).join("")}</ul>${loadMoreHtml("stats",shown.length,list.length)}`
    :`<p class="notice">${q?"لا يوجد عنوان مطابق لبحثك في هذه القائمة.":"لا توجد عناوين هنا بعد — أضف وقيّم عناوين وستظهر هنا."}</p>`}
  </section>`;
}
/* v116: one filtered/sorted/deduped library list for render AND
   append-pagination, so scrolling can never show a title twice. */
function libraryList(ignoreTypeFilter=false){
  /* v178: in «عرض الكل» the category bar owns the type choice, so
     «الكل» there means the whole library (status/favourite/search
     from home still apply) — never silently only the home type. */
  const homeFilter=ignoreTypeFilter&&["movie","series","anime"].includes(state.filter)?"all":state.filter;
  let list=state.movies.filter(m=>homeFilter==="all"||(homeFilter==="fav"?m.fav:homeFilter==="want"||homeFilter==="watched"?m.status===homeFilter:categoryPass(m,homeFilter)));
  const q=state.search.trim().toLowerCase();
  if(q) list=list.filter(m=>m.title.toLowerCase().includes(q)||String(m.originalTitle||"").toLowerCase().includes(q));
  const seen=new Set();
  const deduped=list.filter(m=>{ const k=imdbIdOf(m)||titleKey(m.title)+"|"+(m.year||"");
    if(seen.has(k)) return false; seen.add(k); return true; });
  return sortPersonalList(deduped);
}
function librarySection(){
  const counts={all:state.movies.length,want:state.movies.filter(m=>m.status==="want").length,watched:state.movies.filter(m=>m.status==="watched").length,fav:state.movies.filter(m=>m.fav).length,movie:state.movies.filter(m=>categoryPass(m,"movie")).length,series:state.movies.filter(m=>categoryPass(m,"series")).length,anime:state.movies.filter(m=>categoryPass(m,"anime")).length};
  const list=libraryList();
  const q=state.search.trim().toLowerCase();
  /* v160: two explicit equal rows — status (3) then fav/types (4) —
     so «أنمي» is never alone on a third row. Layout is inline with
     the markup: a cached older index.html can no longer collapse
     the 7 chips back into a 3-column grid with a lonely last chip. */
  const filterRows=[
    [["all",`الكل (${counts.all})`],["want",`قائمتي (${counts.want})`],["watched",`شاهدته (${counts.watched})`]],
    [["fav",`المفضلة ♥ (${counts.fav})`],["movie",`أفلام (${counts.movie})`],["series",`مسلسلات (${counts.series})`],["anime",`أنمي (${counts.anime})`]]
  ];
  const card=libraryCard;
  return `<section class="plain" id="library" aria-label="مكتبتي">
    <div class="sec-head"><h2>مكتبتي</h2><span class="sec-head-side"><span class="dim">${Math.min(state.pageLimits.library,list.length)} من ${list.length} عنوان</span>${viewAllBtn("libraryAll","مكتبتي")}</span></div>
    ${filterRows.map((row,i)=>`<div class="filters lib-filters" style="display:grid;grid-template-columns:repeat(${row.length},minmax(0,1fr));gap:8px;margin-top:${i?8:12}px">${row.map(([k,l])=>`<button type="button" class="chip ${state.filter===k?"on":""}" data-filter="${k}" aria-pressed="${state.filter===k}" style="width:100%;min-width:0;height:44px;min-height:44px;padding:0 2px;font-size:12.5px;white-space:nowrap">${l}</button>`).join("")}</div>`).join("")}
    <div class="row" style="margin-top:12px">
      <input id="libSearch" aria-label="ابحث في مكتبتك" placeholder="ابحث باسم العنوان…" value="${esc(state.search)}">
    </div>
    ${listControlsHtml("library","تاريخ الإضافة")}
    ${list.length?`<ul class="${listIsRows()?"condensed-list lib-grid":"grid lib-grid"}">${list.slice(0,state.pageLimits.library).map(m=>listIsRows()?condensedRow(m,"library"):card(m)).join("")}</ul>${loadMoreHtml("library",Math.min(state.pageLimits.library,list.length),list.length)}`
    :state.movies.length===0&&!q?`<div class="card lib-empty"><b>قائمتك فارغة — أضف أول عنوان</b>
      <p class="dim">ابدأ بكتابة اسم في الأعلى وستظهر لك اقتراحات، أو خذ ترشيحًا قويًا من ترشيحات الليلة. لا يُضاف أي عنوان إلى قائمتك إلا بضغطتك.</p>
      <div class="row lib-empty-actions"><a class="chip" href="#add">+ أضف عنوانًا</a><a class="chip" href="#mood">ترشيحات الليلة</a></div></div>`
    :`<div class="card lib-empty"><b>${q?"لا يوجد عنوان مطابق لبحثك":"لا توجد عناوين هنا بعد"}</b>
      <p class="dim">ابدأ بكتابة اسم في الأعلى وستظهر لك اقتراحات، أو خذ ترشيحات الليلة.</p>
      <div class="row lib-empty-actions"><a class="chip" href="#add">+ أضف عنوانًا</a><a class="chip" href="#mood">ترشيحات الليلة</a></div></div>`}
  </section>`;
}

function tasteSection(){
  const rated=state.movies.filter(m=>m.rating);
  const want=state.movies.filter(m=>m.status==="want");
  if(state.movies.length===0||rated.length===0)
    return `<section class="card" aria-label="ذوقي في السينما"><h2>${setIcon("film")}ذوقي في السينما</h2>
    <p class="dim">${state.movies.length===0?"قائمتك فارغة بعد.":"لم تقيّم أي عنوان بعد."} أضف عناوين وقيّمها، وسيتشكل ذوقك هنا من تقييماتك ومفضلتك أنت فقط.</p></section>`;
  const avg=(rated.reduce((a,m)=>a+m.rating,0)/rated.length).toFixed(1);
  const dist={}; rated.forEach(m=>dist[m.rating]=(dist[m.rating]||0)+1);
  const maxDist=Math.max(...Object.values(dist));
  const top=[...rated].sort((a,b)=>b.rating-a.rating).filter(m=>m.rating>=9);
  const shownTop=top.length?top:[...rated].sort((a,b)=>b.rating-a.rating).slice(0,8);
  const genreCount={}; state.movies.forEach(m=>statsGenresOf(m).forEach(ar=>{
    genreCount[ar]=(genreCount[ar]||0)+1; })); /* v107: one genre definition for count + list */
  const genres=Object.entries(genreCount).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const maxGenre=genres.length?genres[0][1]:1;
  return `<section class="card" aria-label="ذوقي في السينما"><h2>${setIcon("film")}ذوقي في السينما</h2>
    <div class="taste-chips" role="group" aria-label="قوائمي">
      <button type="button" class="chip" data-stats-list="want" aria-label="افتح قائمة مشاهدتك: ${want.length} عنوانًا"><b>${setIcon("popcorn")}${want.length}</b><small>قائمة مشاهدتك</small></button>
      <button type="button" class="chip" data-stats-list="rated" aria-label="افتح العناوين التي قيّمتها: ${rated.length} عنوانًا"><b>${setIcon("heart")}${rated.length}</b><small>قيّمتها</small></button>
      <span class="chip" aria-label="متوسط تقييمي ${avg}"><b dir="ltr">${avg}</b><small>متوسط تقييمي</small></span>
    </div>
    <h3>توزيع تقييماتك</h3>
    ${Object.entries(dist).sort((a,b)=>b[0]-a[0]).map(([score,count])=>`<button type="button" class="stat-bar-row stat-bar-btn" data-stats-list="rating" data-stats-key="${score}" aria-label="افتح العناوين التي قيّمتها ${score} من 10: ${count} عنوانًا"><span class="stat-bar-label" dir="ltr"><b>${score} / 10</b></span><span class="bar bar-rate"><i style="width:${Math.max(2,count/maxDist*100)}%"></i></span><span class="stat-bar-count"><b>${count}</b> <small>عنوان</small></span></button>`).join("")}
    <h3>${top.length?`عناوينك ذات التسع درجات فأكثر (${top.length})`:"أعلى عناوينك تقييمًا"}</h3>
    <div class="top-rated-grid">${shownTop.map(m=>`<button type="button" class="top-rated-chip" data-card-title="${esc(m.title)}" data-card-year="${m.year||""}" data-card-type="${m.type||"movie"}" data-open-title="${esc(m.title)}" data-open-year="${m.year||""}" data-open-type="${m.type||"movie"}" aria-label="صفحة ${esc(m.title)} — تقييمك ${m.rating} من 10"><span class="top-rated-poster" style="background:linear-gradient(165deg,${hue(m.title)},#120e1a 135%)"><span class="top-rated-fall" dir="ltr">${esc((m.title||"?")[0])}</span>${posterImg(m.title,"top-rated-img",m)}</span><span class="top-rated-main"><span class="top-rated-title" dir="ltr"><bdi>${titleHtml(m.title)}</bdi></span><span class="top-rated-meta">${TYPE_AR[m.type]||"فيلم"}${m.year?` · <span dir="ltr">${m.year}</span>`:""}${genresFor(m.title,m).length?` · ${esc(genresFor(m.title,m).join(" · "))}`:""}</span><span class="top-rated-score" dir="ltr">${statIcon("starFill")}${m.rating}/10</span></span></button>`).join("")}</div>
    ${genres.length?`<h3>أنواعك الأكثر حضورًا في مكتبتك</h3>
    ${genres.map(([g,c])=>`<button type="button" class="stat-bar-row stat-bar-btn" data-stats-list="genre" data-stats-key="${esc(g)}" data-stats-label="${esc(g)}" aria-label="افتح عناوينك في ${esc(g)}: ${c} عنوانًا"><span class="stat-bar-label">${esc(g)}</span><span class="bar"><i style="width:${Math.max(4,c/maxGenre*100)}%"></i></span><span class="stat-bar-count"><b>${c}</b> <small>عنوان</small></span></button>`).join("")}`:""}
    <p class="dim" style="margin-top:16px;font-size:12px">كل الأرقام هنا من مكتبتك وتقييماتك في MMZ فقط، وتتحدث كلما أضفت أو قيّمت.</p>
  </section>`;
}


/* v33 title detail page: verified info fetched live + cached on-device.
   Arabic synopsis from Arabic Wikipedia when it exists, else English
   Wikipedia extract labelled as such; runtime/genres/cast/director from
   TVMaze (series), AniList (anime) or iTunes (movies) — only fields a
   source actually returns are shown, unknown fields stay hidden. */
const titleInfoCache=store.get("titleInfo",{});
/* v172: one bounded persist path for synopses — newest/synopsis-first
   240 entries, so titleInfo can never grow into the quota wall and
   take real saves (and the synopses themselves) down with it. */
function persistTitleInfo(){ trimInMemoryCaches(false);
  return store.set("titleInfo",titleInfoCache); }
/* v170 one-time: un-poison negative stamps (6h synopsis / 24h
   ratings locks) so missing values retry right after update. */
try{ if(!store.get("syn-ratings-v170",false)){
  for(const v of Object.values(titleInfoCache)) if(v&&!v.synopsis) delete v.synTriedAt;
  store.set("titleInfo",titleInfoCache);
  const rc=store.get("ratings-cache",{}); let ch=false;
  for(const v of Object.values(rc)) if(v&&(v.imdb==null||v.rt==null||v.lb==null)&&v.checked){ v.checked=0; ch=true; }
  if(ch) store.set("ratings-cache",rc);
  store.set("syn-ratings-v170",true); } }catch{}
/* v34 exact-match info: cache key and every source lookup are pinned to
   title+year+type, and a candidate is accepted only when its title AND
   year (and type, where the source states it) match. This kills the
   Dark (2017 series) -> The Dark Knight synopsis mismatch: a search hit
   that merely contains the title is never accepted. Stale title-only
   cache entries from earlier versions are ignored (key changed). */
const infoKey=m=>normTitle(m.title)+"|"+(m.year||"")+"|"+(m.type||"movie");
const exactTitle=(a,b)=>{const f=x=>normTitle(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/&/g," and ").replace(/['’]/g,"").replace(/[^a-z0-9\u0600-\u06FF]+/g," ").trim().replace(/\s+/g," ")
  /* v165: AniList says «2nd Season», IMDb «Season 2» — same title,
     Alya S2 poster was rejected on word order alone. */
  .replace(/\b(\d+)(?:st|nd|rd|th) (season|part|cour)\b/g,"$2 $1");return f(a)===f(b);};
const yearOfText=t=>{const mm=String(t||"").match(/\b(19|20)\d{2}\b/);return mm?Number(mm[0]):null;};
function wikiCandidateOk(m,pageTitle,extract,description){
  const base=String(pageTitle||"").replace(/\s*\([^)]*\)\s*$/,"");
  if(!exactTitle(base,m.title)) return false;
  const hint=(String(pageTitle)+" "+String(description||"")).toLowerCase();
  if(m.type==="series"&&!/tv series|television|مسلسل/.test(hint)&&!/\(tv series\)/i.test(pageTitle)) return false;
  if(m.type==="anime"&&!/anime|أنمي|انمي/.test(hint)) return false;
  if(m.type==="movie"&&/tv series|television series/.test(hint)) return false;
  const y=yearOfText(pageTitle+" "+(description||"")+" "+String(extract||"").slice(0,220));
  if(m.year&&y&&Math.abs(y-m.year)>1) return false;
  return true;
}
const trCache=store.get("tr-cache",{});
async function translateAr(text){
  const t=String(text||"").slice(0,900); if(!t) return null;
  if(trCache[t]) return trCache[t];
  /* v170 root (Ahmad 17:42): MyMemory rejects queries over ~500
     chars; synopses went as one 900-char query, translation failed,
     card painted «غير متاحة». Chunk by sentence <=420, join. */
  const chunks=[]; let cur="";
  for(const sent of t.split(/(?<=[.!؟])\s+/)){
    if((cur+" "+sent).trim().length>420&&cur){ chunks.push(cur.trim()); cur=sent; }
    else cur=(cur+" "+sent).trim();
    while(cur.length>420){ chunks.push(cur.slice(0,420)); cur=cur.slice(420); }
  }
  if(cur.trim()) chunks.push(cur.trim());
  const parts=[];
  for(const c of chunks){
    if(trCache[c]){ parts.push(trCache[c]); continue; }
    const r=await fetchT(`https://api.mymemory.translated.net/get?q=${enc(c)}&langpair=en|ar`,{},4000).catch(()=>null);
    if(!r||!r.ok) return null; const j=await r.json().catch(()=>null);
    const out=j?.responseData?.translatedText;
    if(!out||!/[\u0600-\u06FF]/.test(out)||/QUERY LENGTH|INVALID|QUOTA/i.test(out)) return null;
    trCache[c]=out; parts.push(out);
  }
  const joined=parts.join(" ").trim();
  /* v172: chunks already cached — storing the joined copy too doubled
     the largest cache in the app. Cap before write. */
  if(joined){ capCacheObj(trCache,1200); store.set("tr-cache",trCache); return joined; }
  return null;
}

/* v89 (Ahmad 19:43): «النبذة تعرّفني موضوعه» — a synopsis is the
   STORY, not production data. Wikipedia summaries are definitional
   ("X is a 2026 Chinese animated film directed by…, produced by…
   company…, released by…") — that is exactly what Ahmad saw for
   Niu Lai. So: embedded plot synopses win; plot sources (iTunes
   description / TVMaze summary / AniList description) next; then the
   Wikipedia Plot/الحبكة section; a Wikipedia summary is used only
   after stripping every production/definitional sentence, and if
   nothing story-like remains, no synopsis is shown rather than
   production trivia. Cached production synopses are purged+refetched. */
const PROD_SENTENCE=/(إخراج|تأليف|إنتاج|أنتجت|شركة|تم إصدار|صدر عام|صدر في|عُرض لأول|هو فيلم|هي فيلم|هو مسلسل|هو أنمي|directed by|produced by|written by|production compan|distributed by|is an? [^.]{0,60}\b(film|series|anime)\b|released (in|on) \d)/i;
function plotOnly(text){
  const t=String(text||"").replace(/\s+/g," ").trim(); if(!t) return null;
  const kept=t.split(/(?<=[.!؟])\s+/).filter(x=>x.trim()&&!PROD_SENTENCE.test(x));
  const out=kept.join(" ").trim();
  if(out.length<40) return null; const cut=out.slice(0,700), end=Math.max(cut.lastIndexOf(". "),cut.lastIndexOf("؟ ")); return out.length>700&&end>350?cut.slice(0,end+1):cut;
}
async function wikiPlotSection(lang,page,m){
  try{
    const r=await fetchT(`https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${enc(page.replace(/ /g,"_"))}&format=json&origin=*`);
    if(!r.ok) return null;
    const pages=Object.values((await r.json()).query?.pages||{});
    const ex=pages[0]?.extract||""; if(!ex) return null;
    const heads=lang==="ar"?["الحبكة","القصة","الملخص","أحداث"]:["Plot","Premise","Synopsis","Story"];
    for(const h of heads){
      const re=new RegExp("(?:^|\\n)==+\\s*"+h+"\\s*==+\\n([\\s\\S]*?)(?=\\n==+\\s*[^\\n]+\\s*==+\\n|$)","i");
      const mm=ex.match(re);
      if(mm){ const out=plotOnly(mm[1].replace(/\n+/g," ")); if(out) return out; }
    }
  }catch{}
  return null;
}
/* v90 (Ahmad 19:51): «سرّع النبذة، بتغيب على ما تظهر» — cause:
   sources ran one after another (primary -> Arabic wiki search/
   summary/plot -> English plot -> 3 trailer APIs -> translation),
   and the synopsis painted only after ALL of it, trailer included.
   Now: every request has a 4s timeout, plot candidates run in
   PARALLEL (priority order kept), trailer search runs in the
   background and never blocks the synopsis, and duplicate in-flight
   fetches (prefetch + tap) share one promise. */
const fetchT=(url,opts={},ms=4000)=>{
  if(typeof AbortController==="undefined") /* v133: very old WebView */
    return Promise.race([fetch(url,opts),new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),ms))]);
  const c=new AbortController(); const t=setTimeout(()=>c.abort(),ms);
  return fetch(url,{...opts,signal:c.signal}).finally(()=>clearTimeout(t)); };
const _infoInflight=new Map(), _trailerInflight=new Map();
function fetchTitleInfo(m,opts){ const k=infoKey({...m,title:canonTitle(m.title)});
  if(_infoInflight.has(k)) return _infoInflight.get(k);
  const pr=fetchTitleInfoInner(m,opts).finally(()=>_infoInflight.delete(k));
  _infoInflight.set(k,pr); return pr; }
function fetchTrailerId(m,info,key){
  if(info.trailerId) return Promise.resolve(info.trailerId);
  if(_trailerInflight.has(key)) return _trailerInflight.get(key);
  const pr=(async()=>{
    const saveId=id=>{ info.trailerId=id; info.trailerThumb=`https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      titleInfoCache[key]=info; persistTitleInfo(); return id; };
    /* v94: MMZ proxy first (server-side YouTube search, exact title+
       year+trailer), public Piped/Invidious instances as fallback —
       the old three instances were dead, so trailers never played. */
    try{ const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
      const j=await fetchProxyJson(`${base}/trailer?title=${enc(titleEn(m.title))}&year=${m.year||""}`,8000);
      if(j?.videoId) return saveId(j.videoId);
    }catch{}
    const q=enc(titleEn(m.title)+" "+(m.year||"")+" official trailer");
    const apis=[`https://pipedapi.adminforge.de/search?q=${q}&filter=videos`,
      `https://api.piped.yt/search?q=${q}&filter=videos`,
      `https://pipedapi-libre.kavin.rocks/search?q=${q}&filter=videos`,
      `https://inv.nadeko.net/api/v1/search?q=${q}&type=video`,
      `https://invidious.nerdvpn.de/api/v1/search?q=${q}&type=video`];
    for(const api of apis){ try{ const r=await fetchT(api,{},3500); if(!r.ok) continue; const j=await r.json();
      const items=Array.isArray(j)?j:(j.items||[]);
      const hit=items.find(x=>(x.url||x.videoId)&&/trailer/i.test(x.title||"")&&normTitle(x.title).includes(normTitle(titleEn(m.title))))||items.find(x=>(x.url||x.videoId)&&normTitle(x.title).includes(normTitle(titleEn(m.title))));
      const id=hit?.videoId||(hit?.url||"").match(/[?&]v=([\w-]{6,})/)?.[1];
      if(id) return saveId(id); }catch{} }
    return null; })().finally(()=>_trailerInflight.delete(key));
  _trailerInflight.set(key,pr); return pr; }
async function fetchTitleInfoInner(m,opts){
  m={...m,title:canonTitle(m.title)};
  const key=infoKey(m);
  const cached=titleInfoCache[key];
  /* v141: a cached EMPTY synopsis (weak-network failure) blocked
     retry for 6h — «غير متاحة» for Catch-22/Defending Jacob. The
     dice/detail force path bypasses the negative cache. */
  if(cached&&!opts?.forceSynopsis&&(SYNOPSIS_AR[m.title]||(cached.synopsis&&plotOnly(cached.synopsis)===cached.synopsis)||(!cached.synopsis&&!cached.synopsisEn&&Date.now()-(cached.synTriedAt||0)<30*60*1000))) return cached;
  const info=cached?{...cached}:{trailer:trailerUrl(m),poster:posterFor(m.title,m)};
  delete info.synopsis; delete info.synopsisLang; // v89: purge cached production synopsis, refetch story (synopsisEn kept for v127 translation retry)
  const _syn=cardSynopsisText(m.title,m.year,m.type); if(_syn){info.synopsis=_syn;info.synopsisLang="ar";}
  const wiki=metaFor(m.title).wiki;
  const wikiSummary=async(lang,page)=>{
    const r=await fetchT(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${enc(page.replace(/ /g,"_"))}`);
    if(!r.ok) return null; const j=await r.json();
    if(!j.extract||j.type==="disambiguation") return null;
    return wikiCandidateOk(m,j.title||page,j.extract,j.description)?j.extract:null; };
  /* v90: Arabic-wiki + English-plot candidates start NOW, in
     parallel with the primary source; priority order unchanged. */
  const arWikiP=(async()=>{ try{
      const q=enc(m.title+" "+(m.year||"")+" "+(m.type==="series"?"مسلسل":m.type==="anime"?"أنمي":"فيلم"));
      const r=await fetchT(`https://ar.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&srlimit=5&format=json&origin=*`);
      for(const hit of ((await r.json()).query?.search||[])){
        const ex=await wikiSummary("ar",hit.title);
        if(!ex||!/[\u0600-\u06FF]/.test(ex)) continue;
        const plot=await wikiPlotSection("ar",hit.title,m);
        const cand=plot||plotOnly(ex);
        if(cand) return cand;
      } }catch{} return null; })();
  const enPlotP=(async()=>{ try{ const plot=await wikiPlotSection("en",wiki,m);
      if(plot) return plot;
      const ex=await wikiSummary("en",wiki); const own=ex?plotOnly(ex):null; if(own) return own;
      /* v91: foreign titles live on English Wikipedia under their
         English name (Les chansons d'amour -> Love Songs (2007 film));
         searching only the original title left the synopsis missing.
         Accept a hit only when its snippet names the original title
         and the year matches. */
      const q=enc(m.title+" "+(m.year||"")+" "+(m.type==="series"?"tv series":m.type==="anime"?"anime":"film"));
      const r=await fetchT(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&srlimit=5&format=json&origin=*`);
      for(const hit of ((await r.json()).query?.search||[])){
        const snip=String(hit.snippet||"").replace(/<[^>]+>/g," ").replace(/&#0?39;|&apos;/g,"'");
        if(!normTitle(snip).includes(normTitle(m.title))) continue;
        const y=yearOfText(hit.title+" "+snip);
        if(m.year&&y&&Math.abs(y-m.year)>1) continue;
        const p2=await wikiPlotSection("en",hit.title,m); if(p2) return p2;
        const s2=await fetchT(`https://en.wikipedia.org/api/rest_v1/page/summary/${enc(hit.title.replace(/ /g,"_"))}`);
        if(s2.ok){ const j2=await s2.json(); const c2=j2.extract?plotOnly(j2.extract):null; if(c2) return c2; }
      }
    }catch{ return null; } })();
  const altNames=[...new Set([m.title,m.originalTitle,titleEn(m.title)].filter(Boolean))];
  const isAnimated=m.type==="anime"||(m.genres||[]).some(g=>/animation|anime|أنيميشن|انمي/i.test(String(g)));
  /* v170: IMDb plot via proxy in parallel from the start, not a
     starved last resort after wiki/iTunes caps expire. */
  const proxyPlotP=(async()=>{ try{
      const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
      const alt=m.originalTitle&&m.originalTitle!==m.title?m.originalTitle:"";
      const j=await fetchProxyJson(`${base}/title-info?title=${enc(titleEn(m.title))}&year=${m.year||""}&type=${m.type||"movie"}&id=${enc(imdbIdOf(m)||"")}&alt=${enc(alt)}`,8000);
      if(j?.imdbId&&!info.imdbId) info.imdbId=j.imdbId;
      if(j?.found){ if(j.year&&!info.year) info.year=j.year;
        if(j.releaseDate) info.releaseDate=j.releaseDate;
        if(j.stage) info.stage=j.stage;
        if(j.certificateReason) info.certificateReason=j.certificateReason;
        applyReleaseInfo(m.title,m.year||j.year||null,j); }
      return j?.found&&j.plot?(plotOnly(j.plot)||j.plot.slice(0,700)):null;
    }catch{ return null; } })();
  try{
    if(isAnimated){
      let md=null;
      for(const nm of altNames){ try{
        const r=await fetchT("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({query:"query($s:String){Media(search:$s,type:ANIME){title{english romaji} synonyms seasonYear duration genres description(asHtml:false) characters(perPage:6,sort:ROLE){nodes{name{full}}} staff(perPage:8){edges{role node{name{full}}}}}}",variables:{s:nm}})});
        const cand=(await r.json()).data?.Media;
        const names=[cand?.title?.english,cand?.title?.romaji,...(cand?.synonyms||[])].filter(Boolean);
        if(cand&&names.some(n=>altNames.some(a=>exactTitle(n,a)))){ md=cand; break; }
      }catch{} }
      const titleOk=!!md;
      const yearOk=!m.year||!md?.seasonYear||Math.abs(md.seasonYear-m.year)<=1;
      if(md&&titleOk&&yearOk){ if(md.duration) info.runtimeMin=md.duration;
        if(md.genres?.length) info.genres=md.genres;
        const cast=(md.characters?.nodes||[]).map(n=>n.name?.full).filter(Boolean);
        if(cast.length) info.cast=cast;
        const dir=(md.staff?.edges||[]).find(e=>/director/i.test(e.role||""))?.node?.name?.full;
        if(dir) info.director=dir;
        if(!info.synopsis&&md.description){ info.synopsisEn=plotOnly(md.description.replace(/<[^>]+>/g,""))||undefined; } }
    }
    if(!info.synopsisEn&&m.type==="series"){
      const r=await fetchT(`https://api.tvmaze.com/singlesearch/shows?q=${enc(titleEn(m.title))}&embed=cast`);
      if(r.ok){ const j=await r.json();
        const y=yearOfText(j.premiered);
        if(altNames.some(a=>exactTitle(j.name||"",a))&&(!m.year||!y||Math.abs(y-m.year)<=1)){
        if(j.runtime||j.averageRuntime) info.runtimeMin=j.runtime||j.averageRuntime;
        if(j.genres?.length) info.genres=j.genres;
        const cast=(j._embedded?.cast||[]).slice(0,6).map(c=>c.person?.name).filter(Boolean);
        if(cast.length) info.cast=cast;
        if(!info.synopsis&&j.summary){ info.synopsisEn=plotOnly(j.summary.replace(/<[^>]+>/g,""))||undefined; } } } }
    if(!info.synopsisEn&&m.type!=="series"){
      const r=await fetchT(`https://itunes.apple.com/search?term=${enc(titleEn(m.title)+" "+(m.year||""))}&media=movie&limit=10`);
      const res=(await r.json()).results||[];
      const hit=res.find(x=>altNames.some(a=>exactTitle(x.trackName||"",a))&&(!m.year||!yearOfText(x.releaseDate)||Math.abs(yearOfText(x.releaseDate)-m.year)<=1));
      if(hit){ if(hit.trackTimeMillis) info.runtimeMin=Math.round(hit.trackTimeMillis/60000);
        if(hit.primaryGenreName) info.genres=[hit.primaryGenreName];
        if(hit.artistName) info.director=hit.artistName;
        if(!info.synopsis&&(hit.longDescription||hit.shortDescription)){ info.synopsisEn=plotOnly(hit.longDescription||hit.shortDescription)||undefined; } }
    }
  }catch{}
  const capP=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
  if(!info.synopsis&&!info.synopsisEn){ const cand=await capP(arWikiP,3500);
    if(cand){ info.synopsis=cand; info.synopsisLang="ar"; } }
  if(!info.synopsis&&!info.synopsisEn){ const cand=await capP(enPlotP,3500);
    if(cand) info.synopsisEn=cand; }
  /* v127 (Ahmad 02:42 Fifth Element/The Agency «غير متاحة»): iTunes
     has no Fifth Element and a failed translation used to delete the
     English plot, leaving well-known titles unavailable. IMDb plot
     via the proxy (exact title/year/type match) is the last source,
     and the English text is KEPT so translation retries next open
     instead of caching an empty result for 6 hours. */
  if(!info.synopsis){ const pp=await capP(proxyPlotP,8000);
    if(pp&&!info.synopsisEn) info.synopsisEn=pp; }
  if(!info.trailerId&&!opts?.noTrailer) fetchTrailerId(m,info,key); // v90: background, never blocks synopsis; v121 card synopses skip it
  if(!info.synopsis&&info.synopsisEn){ try{ const tr=await Promise.race([translateAr(info.synopsisEn),new Promise(r=>setTimeout(()=>r(null),5000))]); if(tr){info.synopsis=tr;info.synopsisLang="ar"; delete info.synopsisEn;} }catch{} }
  if(info.genres?.length){ const lib=state.movies.find(x=>canonTitle(x.title)===m.title&&(!m.year||!x.year||x.year===m.year));
    if(lib&&!(lib.genres&&lib.genres.length)){ lib.genres=[...new Set(info.genres.map(g=>GENRE_KEYS[genreLabel(g)]||g))]; save(); } }
  info.synTriedAt=Date.now();
  if(Object.keys(info).length){ titleInfoCache[key]=info; persistTitleInfo(); }
  return info;
}
function similarTitles(m){
  /* v89 (Ahmad 19:43): «المشابه لتحت ده إيه علاقته بيه؟» — for Niu Lai
     (animation/comedy/adventure) it showed 12 Angry Men + The Wire.
     Cause: score rewarded IMDb rating even with ZERO shared genres,
     and diverseOrder interleaved types. Now similarity means shared
     genres first: at least one shared genre is required (two, or one
     plus same type / animation-anime kinship), Jaccard overlap and
     same type rank, era is a small penalty, rating only a tiebreak.
     Unknown genres for the title -> no section, never unrelated
     filler. Each card states the relation («يشبهه في: …»). */
  const keysOf=(title,src)=>genresFor(title,src).map(l=>GENRE_KEYS[l]||l);
  const mine=new Set(keysOf(m.title,m));
  if(!mine.size) return [];
  const pool=new Map();
  const add=(t,y,ty)=>{ t=canonTitle(t); if(t&&normTitle(t)!==normTitle(m.title)&&!pool.has(normTitle(t))) pool.set(normTitle(t),{title:t,year:y,type:ty}); };
  Object.values(REC_POOL).flat().forEach(([t,y,ty])=>add(t,y,ty));
  (typeof ARAB_ASIAN_POOL!=="undefined"?ARAB_ASIAN_POOL:[]).forEach(([t,y,ty])=>add(t,y,ty));
  (typeof ANIMATION_POOL!=="undefined"?ANIMATION_POOL:[]).forEach(([t,y,ty])=>add(t,y,ty));
  CATALOG.forEach(([t,y,ty])=>add(t,y,ty));
  const animKin=(a,b)=>(a==="animation"||a==="anime")&&(b==="animation"||b==="anime");
  return [...pool.values()]
    .filter(x=>!isExcludedTitle(x.title,x.year,x.type,x)&&!state.notForMe.includes(x.title.toLowerCase())&&isReleasedTitle(x.title,x.year))
    .map(x=>{
      const theirs=new Set(keysOf(x.title,x));
      const shared=[...mine].filter(g=>theirs.has(g));
      const sameType=x.type===m.type, kin=animKin(x.type,m.type)||shared.includes("animation");
      if(!shared.length||!(shared.length>=2||sameType||kin)) return null;
      const jaccard=shared.length/new Set([...mine,...theirs]).size;
      const era=(m.year&&x.year)?Math.min(3,Math.abs(m.year-x.year)/25):0;
      const score=shared.length*10+jaccard*6+(sameType?3:kin?2:0)-era+((metaFor(x.title).imdb||7)-7)*0.3;
      const labels=shared.map(g=>GENRES.find(([k])=>k===g)?.[1]||g);
      return {...x,score,why:`يشبهه في: ${labels.join(" · ")}`};
    })
    .filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,12);
}
const trailerUrl=m=>`https://www.youtube.com/results?search_query=${enc(m.title+" "+(m.year||"")+" official trailer")}`;
/* Any title (library or not) opens its page; back closes one step. */
function openTitleDetail(title,year,type,extra){
  title=canonTitle(title);
  const inLib=findMovie(title,year); /* v105: variant/year±1 is the SAME entry — detail must show «✓ في قائمتك», not «+ أضفه» */
  if(inLib){ openDetail(inLib); return; }
  const rel=releasesItems().find(x=>normTitle(x.title)===normTitle(title)&&(!year||!x.year||x.year===year));
  const effYear=year||extra?.year||rel?.year||null;
  const meta=metaFor(title,null,effYear);
  openDetail({id:"temp-"+title,title,year:effYear,
    type:versionIdentity(title,effYear)?.type||type||extra?.type||rel?.type||"movie",status:null,rating:null,fav:false,note:"",
    releaseDate:extra?.releaseDate||extra?.iso||rel?.iso||RELEASE_ISO[title]||null,
    stage:extra?.stage||rel?.stage||null,genres:extra?.genres||rel?.genres||null,
    originalTitle:extra?.originalTitle||rel?.originalTitle||null,
    ext:extra?.ext||(extra?.imdbId?{imdb:extra.imdbId}:rel?.imdbId?{imdb:rel.imdbId}:null),
    imdb:meta.imdb,rt:meta.rt,poster:posterAllowed(title,extra?.poster||rel?.poster,{year:effYear,type})?(extra?.poster||rel?.poster):posterFor(title,{year:effYear,type}),_temp:true});
}


/* v124 (Ahmad 01:48-01:49): cast horizontal row + director +
   tappable person pages + family suitability/age rating.
   Data: MMZ proxy /title-info + /person (IMDb GraphQL, verified
   live: Parasite R, Bad Day PG-13, Dune: Part Three 12+).
   Parents-guide severity LEVELS only, summarized in Arabic —
   no graphic detail. Verdict derived transparently from the
   certificate + severities, source labelled. Cached on device. */
/* v125: films+series+anime — cache key bumped so v124 entries
   with empty series/anime directors and EG certs refetch. */
const peopleCache=store.get("titlePeople170",{}), personCache=store.get("personPages126",{});
let personPushed=false; /* v125 stack replaces personReturn */
const SEV_AR={None:["لا شيء يُذكر",0,"#7bc47f"],Mild:["خفيف",1,"#a8c256"],Moderate:["متوسط",2,"#e8b34b"],Severe:["شديد",3,"#e05a4e"]};
const PG_CAT_AR={"Sex & Nudity":"المشاهد المخلة والعُري","Violence & Gore":"العنف والدموية","Profanity":"الألفاظ النابية","Alcohol, Drugs & Smoking":"الكحول والمخدرات والتدخين","Frightening & Intense Scenes":"المشاهد المخيفة والمكثفة"};
const CERT_AR={"G":"مناسب لجميع الأعمار","PG":"يُفضَّل إرشاد الوالدين","PG-13":"غير مناسب دون 13 عامًا دون إرشاد","R":"للبالغين — دون 17 عامًا بمرافقة بالغ","NC-17":"للبالغين فقط (17+)","TV-Y":"للأطفال الصغار","TV-Y7":"لأطفال 7 أعوام فأكثر","TV-G":"مناسب لجميع الأعمار","TV-PG":"يُفضَّل إرشاد الوالدين","TV-14":"غير مناسب دون 14 عامًا دون إرشاد","TV-MA":"للبالغين فقط","Not Rated":"غير مصنّف رسميًا","Unrated":"غير مصنّف رسميًا"};
/* v170 (Ahmad 17:49, The Mastermind): R does NOT by itself mean
   nudity — it can be for language alone. Show the OFFICIAL rating
   reason (IMDb certificate.ratingReason, translated) and judge
   from the severity bars, never a generic «محتوى للبالغين». */
function certificateReasonAr(reason){
  const r=String(reason||"").trim(); if(!r) return "";
  const low=r.toLowerCase(), parts=[];
  if(/language|profanity/.test(low)) parts.push("بعض الألفاظ النابية");
  if(/sexual|sex|nudity/.test(low)) parts.push("مشاهد جنسية أو عُري");
  if(/violence|gore|bloody/.test(low)) parts.push("عنف أو دموية");
  if(/drug|alcohol|smoking/.test(low)) parts.push("كحول أو مخدرات أو تدخين");
  if(/frightening|scary|terror|horror/.test(low)) parts.push("مشاهد مخيفة أو مكثفة");
  if(/thematic|theme/.test(low)) parts.push("موضوعات للبالغين");
  if(/crude|humor|humour/.test(low)) parts.push("فكاهة خشنة");
  return parts.length?parts.join(" و"):r;
}
function familyVerdict(info){
  const cert=String(info.certificate||"");
  const sev=Object.fromEntries((info.parentsGuide||[]).map(x=>[x.category,SEV_AR[x.severity]?.[1]??null]));
  const sex=sev["Sex & Nudity"], prof=sev["Profanity"], worst=Math.max(0,...Object.values(sev).filter(v=>v!=null));
  const reasonAr=certificateReasonAr(info.certificateReason);
  const reasonLine=reasonAr?`سبب التصنيف الرسمي: ${reasonAr}. `:"";
  const sexLine=sex===0?"شريط المشاهد المخلة والعُري «لا شيء يُذكر» — فالتصنيف وحده لا يعني وجود عُري. "
    :sex===1?"شريط المشاهد المخلة والعُري «خفيف». ":"";
  if(/^(NC-17|TV-MA)$/.test(cert)||sex>=3)
    return ["🔞 لا يصلح للمشاهدة العائلية",reasonLine+sexLine+"تصنيفه للبالغين، وانظر أشرطة الشدة بالأسفل."];
  if(cert==="R"||sex===2||worst>=3){
    const langOnly=cert==="R"&&sex===0&&/language|profanity/i.test(String(info.certificateReason||""))
      &&!/sexual|nudity|violence|gore/i.test(String(info.certificateReason||""));
    return [langOnly?"⚠️ لا يناسب الأطفال بسبب الألفاظ، وبحذر للعائلة":"⚠️ لا يناسب الأطفال، وبحذر للعائلة",
      reasonLine+sexLine+(prof!=null?`الألفاظ النابية: ${SEV_AR[Object.keys(SEV_AR).find(k=>SEV_AR[k][1]===prof)]?.[0]||""}. `:"")
      +"انظر أشرطة الشدة بالأسفل قبل المشاهدة مع العائلة."];
  }
  if(/^(PG-13|TV-14)$/.test(cert)||sex===1||worst===2)
    return ["👨‍👩‍👧 يصلح للعائلة مع إرشاد الوالدين",reasonLine+sexLine+"محتواه خفيف إلى متوسط، وقد لا يناسب الأطفال الصغار."];
  if(/^(G|PG|TV-Y|TV-Y7|TV-G|TV-PG)$/.test(cert)||(info.parentsGuide?.length&&worst<=1))
    return ["✅ يصلح للمشاهدة العائلية",reasonLine+(sex===0?sexLine:"لا توجد فيه مشاهد مخلة تُذكر.")];
  if(/^\d+\+$/.test(cert)){ const n=parseInt(cert); return n>=16?["⚠️ لا يناسب الأطفال دون "+n+" عامًا",reasonLine+"تصنيفه العمري "+cert+"."]:["👨‍👩‍👧 يصلح من عمر "+n+" عامًا فأكثر",reasonLine+"تصنيفه العمري "+cert+"."]; }
  return null;
}
/* v165 (Ahmad 14:41): IMDb has no primaryImage for many Japanese
   voice actors (Gen Satō / Konomi Tamura showed the 🎭 mask while
   the English dub actor had a photo), and AniList was only a
   fallback when the WHOLE cast was empty — so missing photos were
   never filled. Now AniList voice-actor/staff photos fill ONLY the
   missing ones, matched by exact person name (never by character:
   the Japanese and English actors of one character are different
   people). Runs on cached entries too, so a 7-day-old cached cast
   heals on next open instead of waiting out the cache. */
async function fillAnimePeoplePhotos(m,info){
  if(m.type!=="anime"||!info?.found) return info;
  const people=[...(info.cast||[]),...(info.directors||[])];
  if(!people.length||people.every(p=>p.photo)) return info;
  try{
    const names=[canonTitle(m.title),...titleAliases(m.title)];
    for(const s of names){
      const r=await fetchT("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({query:"query($s:String){Media(search:$s,type:ANIME){title{english romaji} synonyms seasonYear characters(sort:ROLE,perPage:18){edges{voiceActors(language:JAPANESE){name{full} image{large}} en:voiceActors(language:ENGLISH){name{full} image{large}}}} staff(sort:RELEVANCE,perPage:25){edges{node{name{full} image{large}}}}}}",variables:{s}})});
      const md=(await r.json()).data?.Media; if(!md) continue;
      const titleOk=names.some(n=>exactTitle(md.title?.english||"",n)||exactTitle(md.title?.romaji||"",n)||(md.synonyms||[]).some(sy=>exactTitle(sy,n)));
      if(!titleOk||(m.year&&md.seasonYear&&Math.abs(md.seasonYear-m.year)>1)) continue;
      const photos=new Map();
      const addPhoto=p=>{ const u=p?.image?.large;
        if(p?.name?.full&&u&&!/\/default\.(?:jpg|png)/i.test(u)) photos.set(normTitle(p.name.full).normalize("NFD").replace(/[\u0300-\u036f]/g,""),u); };
      for(const e of md.characters?.edges||[]){ (e.voiceActors||[]).forEach(addPhoto); (e.en||[]).forEach(addPhoto); }
      for(const e of md.staff?.edges||[]) addPhoto(e.node);
      let changed=false;
      for(const p of people){ if(p.photo||!p.name) continue;
        const u=photos.get(normTitle(p.name).normalize("NFD").replace(/[\u0300-\u036f]/g,""));
        if(u){ p.photo=u; changed=true; } }
      if(changed) info._photosFilled=true;
      return info;
    }
  }catch{}
  return info;
}
async function fetchTitlePeople(m){
  const key=infoKey({...m,title:canonTitle(m.title)});
  const hit=peopleCache[key];
  if(hit&&Date.now()-(hit.at||0)<7*864e5&&hit.data&&("certificateReason" in hit.data)&&("stage" in hit.data)){
    const healed=await fillAnimePeoplePhotos(m,hit.data);
    if(typeof applyReleaseInfo==="function") applyReleaseInfo(m.title,m.year,healed);
    if(healed?._photosFilled){ delete healed._photosFilled; peopleCache[key]={at:hit.at,data:healed}; capCacheObj(peopleCache,400); store.set("titlePeople170",peopleCache); }
    return healed;
  }
  const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
  const id=imdbIdOf(m)||validImdbId(releasesItems().find(x=>normTitle(x.title)===normTitle(m.title))?.imdbId)||"";
  const alt=m.originalTitle&&m.originalTitle!==m.title?m.originalTitle:(titleEn(m.title)!==m.title?titleEn(m.title):"");
  const j=await fetchProxyJson(`${base}/title-info?title=${enc(titleEn(m.title))}&year=${m.year||""}&type=${m.type||"movie"}&id=${enc(id)}&alt=${enc(alt)}`,15000);
  if(j?.ok){ await fillAnimePeoplePhotos(m,j); delete j._photosFilled;
    peopleCache[key]={at:Date.now(),data:j}; capCacheObj(peopleCache,400); store.set("titlePeople170",peopleCache);
    if(typeof applyReleaseInfo==="function") applyReleaseInfo(m.title,m.year,j); }
  return j;
}
function personBtn(p,cls,inner){ return `<button type="button" class="${cls}" data-person-id="${esc(p.id)}" data-person-name="${esc(p.name)}" data-person-photo="${esc(p.photo||"")}" aria-label="صفحة ${esc(p.name)}">${inner}</button>`; }
function peopleHtml(info){
  if(!info?.found) return "";
  const verdict=familyVerdict(info);
  const cert=info.certificate;
  const family=(cert||info.parentsGuide?.length)?`<h3>التصنيف العمري وملاءمته للعائلة 👨‍👩‍👧</h3><div class="family-card">
    <div class="family-head">${cert?`<span class="cert-chip">${esc(cert)}</span><span>${esc(CERT_AR[cert]||(/^\d+\+$/.test(cert)?"من عمر "+parseInt(cert)+" عامًا فأكثر":""))}</span>`:`<span>التصنيف العمري غير معلن بعد</span>`}</div>
    ${info.certificateReason?`<p class="dim" style="margin:6px 0 0">سبب التصنيف الرسمي: ${esc(certificateReasonAr(info.certificateReason))} <span dir="ltr">(${esc(info.certificateReason)})</span></p>`:""}
    ${verdict?`<p class="family-verdict" style="margin:10px 0 2px">${verdict[0]}</p><p class="dim" style="margin:0">${verdict[1]}</p>`:""}
    <div class="sev-list" aria-label="شدة المحتوى في خمسة أنواع">${Object.keys(PG_CAT_AR).map(cat=>{ const x=(info.parentsGuide||[]).find(y=>y.category===cat); const s=x?SEV_AR[x.severity]:null;
      return `<div class="sev-row"><span>${esc(PG_CAT_AR[cat])}</span><span class="sev-bar" role="img" aria-label="${esc(PG_CAT_AR[cat])}: ${s?s[0]:"غير مقيّم"}"><span class="sev-fill" style="display:block;width:${s?Math.max(12,s[1]/3*100):0}%;background:${s?s[2]:"transparent"}"></span></span><span class="sev-label" style="color:${s?s[2]:"var(--dim)"}">${s?s[0]:"غير مقيّم"}</span></div>`; }).join("")}</div>
    <p class="dim family-source">${info.source==="anilist-title-info"?"المصدر: AniList.":"المصدر: دليل الوالدين في IMDb. الأشرطة توضح شدة كل نوع فقط، دون وصف المشاهد."}</p></div>`:"";
  const dirs=info.directors?.length?`<h3>${info.directors[0].role==="creator"?"صنّاع العمل 🎬":"الإخراج 🎬"}</h3><div class="director-row">${info.directors.map(p=>personBtn(p,"director-chip",
    `${p.photo?`<img src="${esc(posterSized(p.photo,100))}" alt="" loading="lazy" decoding="async">`:`<span class="person-fall">🎬</span>`}<span dir="ltr">${esc(p.name)}</span>`)).join("")}</div>`:"";
  const cast=info.cast?.length?`<h3>${info.type==="anime"?"المؤدون الصوتيون 🎙️":"الممثلون المشاركون 🎭"}</h3><ul class="people-row">${info.cast.map(p=>`<li>${personBtn(p,"person-card",
    `${p.photo?`<img src="${esc(posterSized(p.photo,200))}" alt="صورة ${esc(p.name)}" loading="lazy" decoding="async">`:`<span class="person-fall">🎭</span>`}<span class="person-name" dir="ltr">${esc(p.name)}</span>${p.character?`<span class="person-char" dir="ltr">${esc(p.character)}</span>`:""}`)}</li>`).join("")}</ul>`:"";
  return family+dirs+cast;
}
function wirePersonButtons(root,fromMovie){
  root.querySelectorAll("[data-person-id]").forEach(b=>b.onclick=()=>openPerson(b.dataset.personId,b.dataset.personName,fromMovie,0,false,b.dataset.personPhoto));
}
const PROF_AR={Director:"مخرج",Actor:"ممثل",Actress:"ممثلة",Writer:"كاتب",Producer:"منتج",Composer:"ملحن",Cinematographer:"مدير تصوير",Editor:"مونتير","Voice Actor":"مؤدي صوتي",Creator:"صانع العمل",Mangaka:"مؤلف مانغا","Original Creator":"المؤلف الأصلي"};
const MONTHS_PERSON_AR=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function personDateAr(v){ const m=String(v||"").match(/^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/); if(!m) return v||"";
  return m[3]?`${Number(m[3])} ${MONTHS_PERSON_AR[Number(m[2])-1]} ${m[1]}`:m[2]?`${MONTHS_PERSON_AR[Number(m[2])-1]} ${m[1]}`:m[1]; }
function personGender(data){ const p=(data.professions||[]).join(" ");
  if(data.gender==="female"||/\bActress\b/i.test(p)) return "f";
  if(data.gender==="male"||/\bActor\b/i.test(p)) return "m"; return ""; }
async function openPerson(id,name,fromMovie,restoreScroll,restoring,photoHint){
  const d=$("#detail"); stopTrailer();
  if(!restoring&&detailIsOpen(d)&&currentFrame) detailStack.push({...currentFrame,scroll:d.scrollTop});
  currentFrame={kind:"person",id,name,photo:photoHint||null};
  d.classList.add("person-mode");
  const cached=personCache[id]?.data?.ok?personCache[id].data:null;
  const hero=(stateHtml)=>`<button type="button" class="btn detail-close" id="pClose" aria-label="رجوع" style="position:absolute;top:10px;inset-inline-end:10px;z-index:2">×</button>
    <div class="person-hero">${photoHint?`<img src="${esc(posterSized(photoHint,300))}" alt="صورة ${esc(name||"")}" decoding="async" style="border-radius:50%;object-fit:cover;object-position:top">`:`<span class="person-fall">🎭</span>`}
    <h2 dir="ltr">${esc(name||"")}</h2>${stateHtml}</div>`;
  /* v127: ONE state at a time — loading OR error+retry, never both
     (Ozu showed «جارٍ الجلب» above the error, empty and floating).
     Cached page paints instantly; stale cache refreshes behind it. */
  d.innerHTML=hero(cached?"":`<p class="dim" role="status">جارٍ جلب الصفحة…</p>`);
  if(!detailIsOpen(d)){ openDetailDialog(d); detailStack=[]; }
  if(!restoring){ history.pushState({mmzPerson:id}, ""); detailPushed=true; }
  d.scrollTop=restoreScroll||0;
  const closeBtn=$("#pClose",d); if(closeBtn) closeBtn.onclick=()=>closeDetailUser(d);
  let data=cached;
  if(!data||Date.now()-(personCache[id]?.at||0)>7*864e5){
    try{ const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
      const fresh=await fetchProxyJson(`${base}/person?id=${enc(id)}&name=${enc(name||"")}`,20000);
      if(fresh?.ok){ data=fresh; personCache[id]={at:Date.now(),data}; capCacheObj(personCache,300); store.set("personPages126",personCache); }
    }catch{ /* keep cached data if any; error state below only if none */ }
  }
  if(!detailIsOpen(d)||currentFrame?.kind!=="person"||currentFrame.id!==id) return;
  if(!data?.ok){
    d.innerHTML=hero(`<p class="dim" role="alert">تعذّر جلب صفحة هذا الشخص الآن.</p>
      <button type="button" class="btn btn-accent" id="pRetry" style="margin-top:8px">أعد المحاولة</button>`);
    d.scrollTop=0;
    $("#pClose",d).onclick=()=>closeDetailUser(d);
    $("#pRetry",d).onclick=()=>openPerson(id,name,fromMovie,0,true,photoHint);
    return;
  }
  const bioAr=data.bio?await translateAr(data.bio.split(/\n\n/)[0].slice(0,800)).catch(()=>null):null;
  if(!detailIsOpen(d)||currentFrame?.kind!=="person"||currentFrame.id!==id) return;
  /* v146 (Ahmad 12:38, Rajkumar Hirani): verified live IMDb
     nm0386246 really lists Untitled/no-year director credits
     (tt42341640, tt28290264, tt34442515, tt32728302,
     tt37443904) — they are unreleased projects, not famous
     released works. Move every untitled / no-year / future
     credit out of «أشهر الأعمال» into its own labelled section
     so nothing pretends to be a released titled film. */
  const isUntitledWork=t=>/^untitled\b/i.test(String(t.title||"").trim());
  const isUpcomingWork=t=>isUntitledWork(t)||!releaseState(t.title,t.year,t).released;
  const filmCard=t=>`<button type="button" class="film-card" data-film-title="${esc(t.title)}" data-film-year="${t.year||""}" data-film-type="${t.type||"movie"}" data-film-release="${t.releaseDate||""}" data-film-stage="${t.stage||""}" data-film-imdb="${t.imdbId||""}" aria-label="صفحة ${esc(t.title)}">
    ${t.poster?`<img src="${esc(posterSized(t.poster,342))}" alt="ملصق ${esc(t.title)}" loading="lazy" decoding="async">`:`<span class="film-fall">🎬</span>`}
    <span class="film-title" dir="ltr">${titleHtml(t.title)}</span>
    <span class="film-meta">${TYPE_AR[t.type]||""}${t.year?` · <span dir="ltr">${t.year}</span>`:""}</span>
    ${t.imdbRating?`<span class="film-rate" dir="ltr" title="تقييم IMDb" aria-label="تقييم IMDb ${Number(t.imdbRating).toFixed(1)} من 10">${brandIcon("imdb")}<b>★ ${Number(t.imdbRating).toFixed(1)}/10</b></span>`
      :isUpcomingWork(t)?`<span class="film-upcoming">${isUntitledWork(t)?"لم يصدر بعد · بلا عنوان رسمي بعد":"لم تُعلن سنة إصداره بعد"}</span>`
      :`<span class="film-rate film-rate-empty" aria-hidden="true"></span>`}</button>`;
  const knownReleased=(data.knownFor||[]).filter(t=>!isUpcomingWork(t));
  const knownIds=new Set(knownReleased.map(t=>t.imdbId));
  const rest=(data.filmography||[]).filter(t=>!knownIds.has(t.imdbId)&&!isUpcomingWork(t));
  const upcomingById=new Map();
  [...(data.knownFor||[]),...(data.filmography||[])].filter(isUpcomingWork)
    .forEach(t=>{ if(!upcomingById.has(t.imdbId||t.title)) upcomingById.set(t.imdbId||t.title,t); });
  const upcoming=[...upcomingById.values()];
  d.innerHTML=`<button type="button" class="btn detail-close" id="pClose" aria-label="رجوع" style="position:absolute;top:10px;inset-inline-end:10px;z-index:2">×</button>
    <div class="person-hero">${data.photo?`<img src="${esc(posterSized(data.photo,300))}" alt="صورة ${esc(data.name)}" decoding="async" style="border-radius:50%;object-fit:cover;object-position:top">`:`<span class="person-fall">🎭</span>`}
    <h2 dir="ltr">${esc(data.name)}</h2>
    <p class="dim" style="margin:0">${(data.professions||[]).map(p=>PROF_AR[p]||p).join(" · ")}</p>
    ${data.birthDate?`<p class="dim person-fact">${personGender(data)==="f"?"وُلدت":personGender(data)==="m"?"وُلد":"تاريخ الميلاد:"} ${esc(personDateAr(data.birthDate))}</p>`:""}
    ${data.birthLocation?`<p class="dim person-fact">مكان الميلاد: <bdi dir="ltr">${esc(data.birthLocation)}</bdi></p>`:""}
    ${data.deathDate?`<p class="dim person-fact">${personGender(data)==="f"?"توفيت":personGender(data)==="m"?"توفي":"تاريخ الوفاة:"} ${esc(personDateAr(data.deathDate))}</p>`:""}</div>
    ${bioAr?`<h3>${personGender(data)==="f"?"نبذة عنها":personGender(data)==="m"?"نبذة عنه":"نبذة"}</h3><p style="margin-top:6px">${esc(bioAr)}</p>`:""}
    ${knownReleased.length?`<h3>${personGender(data)==="f"?"أشهر أعمالها":personGender(data)==="m"?"أشهر أعماله":"أشهر الأعمال"} ⭐</h3><div class="filmography">${knownReleased.map(filmCard).join("")}</div>`:""}
    ${rest.length?`<h3>${personGender(data)==="f"?"أعمالها":personGender(data)==="m"?"أعماله":"الأعمال"} 🎬</h3><div class="filmography">${rest.map(filmCard).join("")}</div>`:""}
    ${upcoming.length?`<h3>قادم ولم يصدر بعد ⏳</h3><p class="dim" style="margin:2px 0 0">مشروعات مسجّلة في IMDb بلا عنوان رسمي أو بلا سنة إصدار معلنة بعد.</p><div class="filmography">${upcoming.map(filmCard).join("")}</div>`:""}
    <div class="detail-bottom-pad" aria-hidden="true"></div>`;
  d.scrollTop=restoreScroll||0;
  $("#pClose",d).onclick=()=>closeDetailUser(d);
  d.querySelectorAll("[data-film-title]").forEach(b=>b.onclick=()=>{
    const t=[...(data.knownFor||[]),...(data.filmography||[])].find(x=>x.title===b.dataset.filmTitle&&String(x.year||"")===String(b.dataset.filmYear||""));
    openTitleDetail(b.dataset.filmTitle,b.dataset.filmYear?Number(b.dataset.filmYear):null,b.dataset.filmType||"movie",
      t||{releaseDate:b.dataset.filmRelease||null,stage:b.dataset.filmStage||null,imdbId:b.dataset.filmImdb||null}); });
}
/* v125: backFromPerson replaced by detailBackInternal stack. */


/* v127: seasons/episodes in series+anime detail. Collapsible seasons,
   episode number/title/air date/runtime/verified IMDb rating (honest
   «—»), watched toggle per episode -> progress + diary + sync queue,
   status consistency, optional short synopsis translated on demand
   (no spoilers beyond the official plot line), device cache instant. */
const episodesCache=store.get("episodes127",{});
const epKey=(season,episode)=>season+"-"+episode;
function watchedEpSet(m,data){
  const set=new Set(m.watchedEpisodes||[]);
  if(!set.size&&m.progress?.episode&&data?.seasons){
    for(const sn of data.seasons) for(const e of sn.episodes)
      if(sn.season<m.progress.season||(sn.season===m.progress.season&&e.episode<=m.progress.episode))
        set.add(epKey(sn.season,e.episode));
  }
  return set;
}
/* v170 episode heatmap (Tv Series idea): every season a row of
   rating-coloured cells — iconic (9+) gold, great/good green,
   mid amber, low red, unrated honest grey — watched cells ringed.
   Tap a cell to jump to that episode in the list below. Season
   average + best episode + iconic count computed from the same
   verified IMDb episode ratings, never invented. */
const epHeatClass=r=>r==null?"h-none":r>=9?"h-iconic":r>=8.5?"h-great":r>=7.5?"h-good":r>=6.5?"h-mid":"h-low";
function episodeHeatmapHtml(data,set){
  const all=data.seasons.flatMap(sn=>sn.episodes.map(e=>({...e,season:sn.season})));
  const rated=all.filter(e=>e.imdbRating!=null);
  if(rated.length<3) return "";
  const best=[...rated].sort((a,b)=>b.imdbRating-a.imdbRating||(b.votes||0)-(a.votes||0))[0];
  const iconic=rated.filter(e=>e.imdbRating>=9).length;
  const rows=data.seasons.map(sn=>{
    const rs=sn.episodes.filter(e=>e.imdbRating!=null);
    const avg=rs.length?(rs.reduce((a,e)=>a+e.imdbRating,0)/rs.length):null;
    return `<div class="ep-heat-row"><span class="ep-heat-label">الموسم ${sn.season}${avg!=null?`<small dir="ltr">★ ${avg.toFixed(1)}</small>`:""}</span>
    <span class="ep-heat-cells">${sn.episodes.map(e=>{
      const on=set.has(epKey(sn.season,e.episode));
      const label=`الموسم ${sn.season} الحلقة ${e.episode}${e.title?": "+e.title:""} — ${e.imdbRating!=null?"تقييم IMDb "+Number(e.imdbRating).toFixed(1):"لا تقييم بعد"}${on?" — شاهدتها":""}`;
      return `<button type="button" class="ep-cell ${epHeatClass(e.imdbRating)}${on?" on":""}" data-ep-jump="${sn.season}-${e.episode}" title="${esc(label)}" aria-label="${esc(label)}">${e.imdbRating!=null?Number(e.imdbRating).toFixed(1):"—"}</button>`;
    }).join("")}</span></div>`;
  }).join("");
  return `<div class="ep-heat" aria-label="خريطة تقييم الحلقات">
    <div class="ep-heat-head"><b>🗺️ خريطة الحلقات</b>
    <span class="ep-heat-best">الأقوى: <b dir="ltr">S${best.season}E${best.episode}</b> ★ ${Number(best.imdbRating).toFixed(1)}${iconic?` · ${iconic} حلقة أيقونية (9+)`:""}</span></div>
    ${rows}
    <div class="ep-heat-legend" aria-hidden="true">
      <span><i class="ep-cell h-iconic" style="width:12px;height:12px;min-height:12px"></i>9+ أيقونية</span>
      <span><i class="ep-cell h-great" style="width:12px;height:12px;min-height:12px"></i>8.5+</span>
      <span><i class="ep-cell h-good" style="width:12px;height:12px;min-height:12px"></i>7.5+</span>
      <span><i class="ep-cell h-mid" style="width:12px;height:12px;min-height:12px"></i>6.5+</span>
      <span><i class="ep-cell h-low" style="width:12px;height:12px;min-height:12px"></i>أقل</span>
      <span><i class="ep-cell h-none" style="width:12px;height:12px;min-height:12px"></i>لا تقييم</span>
      <span>الإطار الأبيض = شاهدتها · اضغط خلية للوصول لحلقتها</span>
    </div></div>`;
}
function episodesHtml(m,data){
  if(!data?.found||!data.seasons?.length)
    return `<p class="dim">بيانات المواسم والحلقات غير متاحة بعد لهذا العنوان.</p>`;
  const set=watchedEpSet(m,data);
  const total=data.totalEpisodes||data.seasons.reduce((a,x)=>a+x.episodes.length,0);
  const openSeason=m.progress?.season||data.seasons[0].season;
  const chips=data.seasons.map(sn=>{
    const rs=sn.episodes.filter(e=>e.imdbRating!=null);
    const avg=rs.length?(rs.reduce((a,e)=>a+e.imdbRating,0)/rs.length):null;
    const done=sn.episodes.filter(e=>set.has(epKey(sn.season,e.episode))).length;
    return `<button type="button" class="season-chip${sn.season===openSeason?" on":""}" data-season-chip="${sn.season}" aria-expanded="${sn.season===openSeason}" aria-label="الموسم ${sn.season} — ${sn.episodes.length} حلقة، شاهدت ${done}">الموسم ${sn.season}<small>${sn.episodes.length} حلقة${avg!=null?` · ★ ${avg.toFixed(1)}`:""}${done?` · شاهدت ${done}`:""}</small></button>`;}).join("");
  return `<p class="dim ep-summary">شاهدت <b dir="ltr" data-ep-total>${set.size}/${total}</b> حلقة · التقييمات من IMDb لكل حلقة.</p>`
   +episodeHeatmapHtml(data,set)
   +`<div class="season-chips" role="group" aria-label="اختر الموسم">${chips}</div>`
   +data.seasons.map(sn=>{
    const done=sn.episodes.filter(e=>set.has(epKey(sn.season,e.episode))).length;
    return `<details class="season-box" data-season="${sn.season}"${sn.season===openSeason?" open":""}>
    <summary><span>الموسم ${sn.season}</span><span class="dim" data-season-count>${sn.episodes.length} حلقة · شاهدت ${done}</span></summary>
    <ul class="ep-list">${sn.episodes.map(e=>{
      const on=set.has(epKey(sn.season,e.episode));
      return `<li class="ep-row${on?" on":""}" data-ep-row="${sn.season}-${e.episode}">
      <button type="button" class="ep-check" data-ep-toggle="${sn.season}-${e.episode}" aria-pressed="${on}" aria-label="${on?"ألغِ مشاهدة":"علّم بأنني شاهدت"} الحلقة ${e.episode} من الموسم ${sn.season}">${on?"✓":"○"}</button>
      <span class="ep-main"><button type="button" class="ep-open" data-ep-open="${sn.season}-${e.episode}" aria-expanded="false" aria-label="افتح الحلقة ${e.episode} من الموسم ${sn.season}${e.title?": "+esc(e.title):""}">
      <span class="ep-title"><span class="ep-num">الحلقة ${e.episode}</span> · <bdi dir="ltr">${esc(e.title)}</bdi></span>
      <span class="ep-meta">${e.airDate?dateLabelAr(e.airDate):"موعد غير معلن"}${e.runtimeMin?` · ${e.runtimeMin} دقيقة`:""} · <span dir="ltr">★ ${e.imdbRating!=null?Number(e.imdbRating).toFixed(1)+"/10":"—"}</span> · نبذة الحلقة ▾</span>
      </button><span class="ep-panel" hidden><span class="ep-syn"></span></span>
      </span></li>`; }).join("")}</ul></details>`; }).join("");
}
async function fetchEpisodes(m){
  const key=infoKey({...m,title:canonTitle(m.title)});
  const hit=episodesCache[key];
  if(hit&&Date.now()-(hit.at||0)<864e5) return hit.data;
  const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
  const id=imdbIdOf(m)||validImdbId(peopleCache[key]?.data?.imdbId)||"";
  const alt=m.originalTitle&&m.originalTitle!==m.title?m.originalTitle:"";
  const j=await fetchProxyJson(`${base}/episodes?title=${enc(titleEn(m.title))}&year=${m.year||""}&type=${m.type||"series"}&id=${enc(id)}&alt=${enc(alt)}`,25000);
  if(j?.ok){ episodesCache[key]={at:Date.now(),data:j}; capCacheObj(episodesCache,300); store.set("episodes127",episodesCache);
    if(j.imdbId&&!m._temp&&m.ext?.imdb!==j.imdbId){ m.ext={...(m.ext||{}),imdb:j.imdbId}; save(); } }
  return j;
}
function wireEpisodes(d,m,ensureLib){
  const box=$("#dEpisodes",d); if(!box) return;
  const key=infoKey({...m,title:canonTitle(m.title)});
  box._epCtx={d,m,ensureLib,key};
  /* v151 (Ahmad 13:02, Demon Slayer): circle tap did NOTHING.
     Causes: (1) handlers were bound per-button inside paint(), and
     the background fetch repainted the list (innerHTML) replacing
     every button — a tap landing on the replaced node / during the
     repaint was lost, and on weak network that repaint arrived
     late and wiped the visual mark; (2) the global drag-click
     guard ate taps right after scrolling the episode list;
     (3) ensureLib/addMovie + save ran BEFORE any visual change,
     so heavy work looked like no action. Fix: ONE delegated
     handler on the box (survives every repaint), optimistic paint
     first frame, persist right after, drag guard exempts the
     circle, identical fetch data never repaints. */
  if(!box._epWired){ box._epWired=true;
    box.addEventListener("click",e=>{
      const ctx=box._epCtx, data=box._epData; if(!ctx||!data?.seasons) return;
      const chip=e.target.closest?.("[data-season-chip]");
      if(chip){ e.preventDefault(); e.stopPropagation();
        const sn=chip.dataset.seasonChip;
        box.querySelectorAll("details.season-box").forEach(x=>{ x.open=x.dataset.season===sn; });
        box.querySelectorAll("[data-season-chip]").forEach(c=>{ const on=c.dataset.seasonChip===sn;
          c.classList.toggle("on",on); c.setAttribute("aria-expanded",String(on)); });
        box.querySelector(`details.season-box[data-season="${sn}"]`)?.scrollIntoView({behavior:"smooth",block:"nearest"});
        return; }
      const jump=e.target.closest?.("[data-ep-jump]");
      if(jump){ e.preventDefault(); e.stopPropagation();
        const [sn,ep]=jump.dataset.epJump.split("-");
        const boxEl=box.querySelector(`details.season-box[data-season="${sn}"]`);
        if(boxEl) boxEl.open=true;
        box.querySelectorAll("[data-season-chip]").forEach(c=>{ const on=c.dataset.seasonChip===sn;
          c.classList.toggle("on",on); c.setAttribute("aria-expanded",String(on)); });
        const row=box.querySelector(`[data-ep-row="${sn}-${ep}"]`);
        if(row){ row.scrollIntoView({behavior:"smooth",block:"center"});
          row.classList.remove("flash"); void row.offsetWidth; row.classList.add("flash");
          const openBtn=row.querySelector("[data-ep-open]");
          if(openBtn&&openBtn.getAttribute("aria-expanded")!=="true") toggleEpOpen(box,ctx,data,openBtn); }
        return; }
      const b=e.target.closest?.("[data-ep-toggle]");
      if(b){ e.preventDefault(); e.stopPropagation();
        toggleEpisode(box,ctx,data,b); return; }
      /* v184 (Ahmad 21:52): tapping the episode itself opens it —
         its panel (synopsis) drops open in place, one at a time;
         only the circle marks watched. */
      const openBtn=e.target.closest?.("[data-ep-open]")||e.target.closest?.("[data-ep-row]")?.querySelector("[data-ep-open]");
      if(openBtn){ e.preventDefault(); e.stopPropagation();
        toggleEpOpen(box,ctx,data,openBtn); }
    });
  }
  const paint=data=>{
    const sc=$("#dSeasonCount",d);
    if(sc&&data?.seasons?.length){ sc.hidden=false;
      sc.textContent=data.seasons.length===1?"موسم واحد":data.seasons.length===2?"موسمان":data.seasons.length+" مواسم"; }
    if(!data?.seasons?.length){ box.innerHTML=episodesHtml(m,data); box._epData=data; return; }
    const sig=data.seasons.map(sn=>sn.season+":"+sn.episodes.length+":"+sn.episodes.reduce((a,e)=>a+(e.imdbRating||0),0).toFixed(1)).join(",")+"|"+(data.totalEpisodes||"");
    if(box._epData&&box._epSig===sig&&box.querySelector("[data-ep-toggle]")){ box._epData=data; return; }
    box._epData=data; box._epSig=sig;
    const open=new Set([...box.querySelectorAll("details.season-box[open]")].map(x=>x.dataset.season));
    box.innerHTML=episodesHtml(m,data);
    if(open.size) box.querySelectorAll("details.season-box").forEach(x=>{ x.open=open.has(x.dataset.season); });
  };
  const cached=episodesCache[key]?.data;
  if(cached) paint(cached);
  fetchEpisodes(m).then(data=>{
    if(!detailIsOpen(d)||d.dataset.detailTitle!==m.title) return;
    if(data?.seasons?.length) paint(data);
    else if(!cached) paint(data);
  }).catch(()=>{ if(!cached&&detailIsOpen(d)){
    box.innerHTML=`<p class="dim">تعذّر جلب الحلقات الآن. <button type="button" class="btn" id="dEpRetry">أعد المحاولة</button></p>`;
    const r=$("#dEpRetry",d); if(r) r.onclick=()=>wireEpisodes(d,m,ensureLib); } });
}
function paintEpState(box,data,set){
  /* v184: touch ONLY rows/cells whose state actually changed.
     Rewriting every check button (45+ rows) on each tap fired the
     icon MutationObserver per row and made the mark itself crawl. */
  box.querySelectorAll("[data-ep-row]").forEach(row=>{
    const on=set.has(row.dataset.epRow);
    if(row.classList.contains("on")===on) return;
    const btn=row.querySelector("[data-ep-toggle]");
    row.classList.toggle("on",on);
    if(btn){ btn.textContent=on?"✓":"○"; btn.setAttribute("aria-pressed",String(on));
      const [sn,ep]=row.dataset.epRow.split("-");
      btn.setAttribute("aria-label",`${on?"ألغِ مشاهدة":"علّم بأنني شاهدت"} الحلقة ${ep} من الموسم ${sn}`); } });
  box.querySelectorAll("details.season-box").forEach(x=>{
    const sn=data.seasons.find(y=>String(y.season)===x.dataset.season), el=x.querySelector("[data-season-count]");
    if(sn&&el){ const t=`${sn.episodes.length} حلقة · شاهدت ${sn.episodes.filter(e=>set.has(epKey(sn.season,e.episode))).length}`;
      if(el.textContent!==t) el.textContent=t; } });
  box.querySelectorAll("[data-season-chip]").forEach(c=>{
    const sn=data.seasons.find(y=>String(y.season)===c.dataset.seasonChip), sm=c.querySelector("small");
    if(!sn||!sm) return;
    const rs=sn.episodes.filter(e=>e.imdbRating!=null);
    const avg=rs.length?(rs.reduce((a,e)=>a+e.imdbRating,0)/rs.length):null;
    const done=sn.episodes.filter(e=>set.has(epKey(sn.season,e.episode))).length;
    const t=`${sn.episodes.length} حلقة${avg!=null?` · ★ ${avg.toFixed(1)}`:""}${done?` · شاهدت ${done}`:""}`;
    if(sm.textContent!==t) sm.textContent=t; });
  box.querySelectorAll("[data-ep-jump]").forEach(c=>{
    const on=set.has(c.dataset.epJump);
    if(c.classList.contains("on")!==on) c.classList.toggle("on",on); });
  const totalEl=box.querySelector("[data-ep-total]");
  if(totalEl){ const t=`${set.size}/${data.seasons.reduce((a,x)=>a+x.episodes.length,0)}`;
    if(totalEl.textContent!==t) totalEl.textContent=t; }
}
function toggleEpisode(box,ctx,data,b){
  const t0=performance.now(), {d,m}=ctx;
  const [season,episode]=b.dataset.epToggle.split("-").map(Number);
  const ordered=data.seasons.flatMap(sn=>sn.episodes.map(e=>[sn.season,e.episode]));
  const orderIdx=new Map(ordered.map(([sn,ep],i)=>[epKey(sn,ep),i]));
  const before=watchedEpSet(m,data), set=new Set(before), k=epKey(season,episode);
  const turningOn=!set.has(k), at=orderIdx.get(k)??0, changed=[];
  ordered.forEach(([sn,ep],i)=>{ const kk=epKey(sn,ep);
    if(turningOn&&i<=at&&!set.has(kk)){ set.add(kk); changed.push(kk); }
    else if(!turningOn&&i>=at&&set.has(kk)){ set.delete(kk); changed.push(kk); } });
  const lastIdx=set.size?Math.max(...[...set].map(x=>orderIdx.get(x)??-1)):-1;
  const last=lastIdx>=0?ordered[lastIdx]:null;
  /* v184 ROOT CAUSE of «التحديد بيغيب»: the optimistic paint was
     followed by requestAnimationFrame(heavy save) — but a rAF
     callback runs BEFORE the browser paints, so ensureLib +
     merge-before-save (parsing the whole 1000+ library/diary) +
     serialising it all blocked the very first frame showing the
     check. The mark only appeared after the save finished.
     Fix generally: (1) in-memory progress updates NOW so rapid
     taps compose correctly; (2) paint only changed rows;
     (3) persistence waits for two frames + a task turn, so the
     check is on screen first; (4) rapid taps coalesce into ONE
     save of the latest state instead of one full save per tap. */
  m.watchedEpisodes=[...set]; m.progressAt=Date.now();
  m.progress=last?{season:last[0],episode:last[1]}:{season:1,episode:0};
  paintEpState(box,data,set);
  const prog=$("#dProgressBadge",d);
  if(prog) prog.textContent=`موسم ${last?last[0]:1} · حلقة ${last?last[1]:0}`;
  window.__mmzEpPaintMs=Math.round(performance.now()-t0);
  box._epPending={ctx,data,set,before,season,episode,turningOn,changed,last,ordered,t0};
  if(box._epSaveScheduled) return;
  box._epSaveScheduled=true;
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{
    box._epSaveScheduled=false;
    const pend=box._epPending; box._epPending=null;
    if(pend) persistEpisodeMark(box,pend);
  },0)));
}
function persistEpisodeMark(box,pend){
  const {ctx,data,set,before,season,episode,turningOn,changed,last,ordered,t0}=pend;
  const {m,ensureLib}=ctx;
  try{
    const target=ensureLib("want"); if(!target) throw new Error("no target");
    const wasWatched=target.status==="watched";
    target.watchedEpisodes=[...set]; target.progressAt=m.progressAt||Date.now();
    target.progress=last?{season:last[0],episode:last[1]}:{season:1,episode:0};
    target.seasons=data.seasons.length; target.episodes=data.totalEpisodes||ordered.length;
    const all=ordered.length>0&&set.size>=ordered.length;
    if(all){ target.aniStatus="completed"; target.status="watched"; target.watchedAt=new Date().toISOString(); rememberWatched(target.title,target.year,target.type); }
    else if(set.size){ if(target.aniStatus!=="rewatching") target.aniStatus="watching";
      if(target.status==="watched"){ target.status="want"; delete target.watchedAt; forgetWatched(target.title,target.year); } }
    else { target.aniStatus="planning"; if(target.status==="watched"){ target.status="want"; delete target.watchedAt; forgetWatched(target.title,target.year); } }
    if(turningOn){ const epTitle=data.seasons.find(x=>x.season===season)?.episodes.find(e=>e.episode===episode)?.title||null;
      logDiary(target,target.rating,{season,episode,episodeTitle:epTitle,episodesCount:changed.length}); }
    const queued=all?queueSync(target,"watched",null,null,null,{deferSave:true}):null;
    if(saveTimer){clearTimeout(saveTimer);saveTimer=null;}
    dataVersion++; titleIndex=null; watchedCache=null; libIndex=null;
    const ok=saveKeys({movies:state.movies,diary:state.diary,sync:state.sync,
      "watched-set":state.watchedSet,"known-titles":state.knownTitles});
    Object.assign(m,target); delete m._temp;
    /* stats only move when the whole work flips watched/unwatched */
    if(wasWatched!==(target.status==="watched")||queued) updateStatsInPlace();
    saveNavSoon();
    window.__mmzEpMarkMs=Math.round(performance.now()-t0);
    notify(ok?(turningOn?`✓ شاهدت حتى الحلقة ${episode} من الموسم ${season} (${set.size}/${ordered.length}) — حُفظ تقدّمك${queued?" وينتظر في المزامنة":""}.`
      :`أُلغيت مشاهدة الحلقة ${episode} من الموسم ${season} وما بعدها وحُفظ ✓`)
      :"⚠ لم يُحفظ التقدّم على الجهاز — تخزين المتصفح الخاص بالموقع ممتلئ رغم تنظيف الذاكرة المؤقتة.");
  }catch(err){ console.error(err);
    m.watchedEpisodes=[...before];
    paintEpState(box,data,before);
    notify("⚠ تعذّر تعليم الحلقة الآن — أعد المحاولة."); }
}
async function toggleEpOpen(box,ctx,data,b){
  const [season,episode]=b.dataset.epOpen.split("-").map(Number);
  const ep=data.seasons.find(x=>x.season===season)?.episodes.find(x=>x.episode===episode);
  const row=b.closest("[data-ep-row]"), panel=row?.querySelector(".ep-panel");
  const span=panel?.querySelector(".ep-syn"); if(!ep||!panel||!span) return;
  const opening=panel.hidden;
  /* one episode open at a time — the list stays compact */
  box.querySelectorAll(".ep-panel:not([hidden])").forEach(x=>{ if(x!==panel) x.hidden=true; });
  box.querySelectorAll("[data-ep-open][aria-expanded='true']").forEach(x=>{ if(x!==b) x.setAttribute("aria-expanded","false"); });
  box.querySelectorAll(".ep-row.open").forEach(x=>{ if(x!==row) x.classList.remove("open"); });
  panel.hidden=!opening; b.setAttribute("aria-expanded",String(opening));
  row.classList.toggle("open",opening);
  if(!opening||span.textContent) return;
  if(!ep.synopsis){ span.textContent="نبذة هذه الحلقة غير متاحة بعد."; return; }
  span.textContent="جارٍ جلب النبذة…";
  const ar=ep.synopsisAr||await translateAr(ep.synopsis.slice(0,500)).catch(()=>null);
  if(ar){ ep.synopsisAr=ar; episodesCache[ctx.key]={at:Date.now(),data}; capCacheObj(episodesCache,300); store.set("episodes127",episodesCache); }
  span.textContent=ar||"النبذة غير متاحة بالعربية بعد لهذه الحلقة.";
}

/* Detail dialog */
function openDetail(m,restoring){
  const d=$("#detail"); d.classList.remove("person-mode");
  stopTrailer(); // v99: never carry a playing trailer into a new/refresh view
  const prevDetailScroll=(detailIsOpen(d)&&d.dataset.detailTitle===m.title)?d.scrollTop:0;
  const watchedMark=m._temp?isWatchedTitle(m.title,m.year):m.status==="watched"; /* v100: rated/diary history must not trap the toggle after unmark */
  const stars=m.rating||0; const _mr=mergedRatings(m.title,m.year,m);
  const _rs=releaseState(m.title,m.year,m);
  const _relIso=_rs.iso;
  const _relDays=daysUntil(_relIso);
  const _unreleased=!_rs.released;
  const _stage=_rs.stage;
  const _stageAr={post:"ما بعد الإنتاج",filming:"جارٍ التصوير",pre:"لم يبدأ تصويره",finished:"انتهى إنتاجه"}[_stage]||null;
  if(!m.year&&_rs.year) m.year=_rs.year;
  const _rem=reminderFor(m.title,m.year);
  d.innerHTML=`
  <div class="hero detail-hero" style="background:linear-gradient(150deg,${hue(m.title)},#120e1a 135%)">
    <button type="button" class="btn detail-close" id="dClose" aria-label="أغلق التفاصيل">×</button>
    ${posterFor(m.title,m)?`<img src="${esc(posterSized(posterFor(m.title,m),500))}"${posterSrcset(posterFor(m.title,m)).replace('46vw, 180px','92vw, 420px')} decoding="async" fetchpriority="high" onload="this.classList.add('loaded')" class="pimg-detail" alt="ملصق ${esc(m.title)}" data-poster-title="${esc(m.title)}" data-poster-year="${m.year||""}" data-poster-type="${m.type||""}" onerror="window.__mmzPosterRetry&&window.__mmzPosterRetry(this)">`:`<span class="pimg-detail detail-noposter" role="img" aria-label="جارٍ جلب ملصق ${esc(m.title)}"><span aria-hidden="true">🎬</span><small>جارٍ جلب الملصق…</small></span>`}
    <span class="font-display detail-title" dir="${displayDir(m.title)}">${titleHtml(displayTitle(m.title))}</span>
    ${displayTitle(m.title)!==m.title?`<span class="detail-orig" dir="ltr">${esc(m.title)}</span>`:m.originalTitle&&m.originalTitle!==m.title?`<span class="detail-orig" dir="ltr">${esc(m.originalTitle)}</span>`:""}
    ${genreChips(m.title,m)}
    ${versionIdentity(m.title,m.year)?.formAr?`<p class="detail-meta"><span class="badge match">${esc(versionIdentity(m.title,m.year).formAr)}</span></p>`:""}
    <p class="detail-meta"><span class="badge" style="background:rgba(0,0,0,.35);color:#f3efe6">${TYPE_AR[m.type]}</span>
    ${watchedMark?'<span class="badge watched-meta">👁 شاهدته</span> ':""}${_unreleased?`<span class="badge watched-meta">🎬 ${_rs.known?"لم يصدر بعد":"لم يُؤكَّد صدوره بعد"}${_stageAr?" — "+_stageAr:""}</span> `:""}${m.year?`سنة الإنتاج: <b dir="ltr">${m.year}</b>`:"سنة الإنتاج: غير معلنة بعد"}${_unreleased&&_relIso?` · يصدر ${dateLabelAr(_relIso)}`:_unreleased?" · موعد الصدور غير معلن بعد":""}${m.seasons?` · ${m.seasons} موسم`:""}${m.episodes?` · ${m.episodes} حلقة`:""}${m.airStatus?m.airStatus==="ongoing"?" · ما يزال يعمل":" · منتهي":""}</p>
  </div>
  ${_unreleased&&_relIso&&_relDays>0?`<p class="notice" style="margin-top:10px;text-align:center">📅 يصدر ${esc(dateLabelAr(_relIso))} · ${countdownAr(_relIso)}${_rem?" · التذكير مفعّل ✓":""}</p>`:""}
  <div class="detail-states${watchedMark?" detail-states-2":""}" role="group" aria-label="إجراءات العنوان">
    ${watchedMark?"":m._temp
      ?`<button type="button" class="btn btn-accent detail-state" id="dAddWant" aria-label="أضفه لقائمتي: ${esc(m.title)}"><span class="card-act-ic" aria-hidden="true">${actIcon("plus")}</span><span>أضفه لقائمتي</span></button>`
      :m.status==="want"
      ?`<button type="button" class="btn detail-state on" id="dInList" aria-pressed="true" title="في قائمة مشاهدتك" aria-label="في قائمتك: ${esc(m.title)}"><span class="card-act-ic" aria-hidden="true">${actIcon("check")}</span><span>في قائمتك</span></button>`
      :`<button type="button" class="btn btn-accent detail-state" id="dAddWant" aria-label="أضفه لقائمتي: ${esc(m.title)}"><span class="card-act-ic" aria-hidden="true">${actIcon("plus")}</span><span>أضفه لقائمتي</span></button>`}
    ${_unreleased
      ?`<button type="button" class="btn detail-state${_rem?" on":""}" id="dRemind" aria-pressed="${!!_rem}" title="${_relIso?"ذكّرني عند الصدور":"موعد الصدور غير معلن بعد — سننبّهك حين يُعلن ويقترب"}" aria-label="${_rem?"التذكير مفعّل — اضغط لإلغائه":"ذكّرني عند الصدور"}: ${esc(m.title)}"><span class="card-act-ic" aria-hidden="true">${actIcon("bell")}</span><span>${_rem?"مفعّل ✓":"ذكّرني"}</span></button>`
      :`<button type="button" class="btn detail-state${watchedMark?" on":""}" id="dStatus" aria-pressed="${watchedMark}" title="${watchedMark?"شاهدته — اضغط للإلغاء":"علّمه بأنك شاهدته"}" aria-label="${watchedMark?"شاهدته — اضغط للإلغاء":"شاهدته"}: ${esc(m.title)}"><span class="card-act-ic" aria-hidden="true">${actIcon("eye")}</span><span>شاهدته</span></button>`}
    <button type="button" class="btn detail-state" id="dWhere" aria-label="أين أشاهده؟ ${esc(m.title)}"><span class="card-act-ic" aria-hidden="true">${actIcon("tv")}</span><span>أين أشاهده؟</span></button>
  </div>
  <div class="scoregrid" data-detail-ratings-title="${esc(normTitle(canonTitle(m.title)))}" data-detail-ratings-year="${m.year||""}">
    <div data-rate-service="imdb"><b dir="ltr" data-rate-value>${_mr.imdb?"★ "+Number(_mr.imdb).toFixed(1)+"/10":_unreleased?"غير مقيّم بعد":"—"}</b><span class="svc-badge">${brandIcon("imdb")}IMDb</span></div>
    <div data-rate-service="rottentomatoes"><b dir="ltr" data-rate-value>${_mr.rt!=null?_mr.rt+"%":_unreleased?"غير مقيّم بعد":"—"}</b><span class="svc-badge">${brandIcon("rottentomatoes")}Rotten Tomatoes</span></div>
    <div data-rate-service="letterboxd"><b dir="ltr" data-rate-value>${_mr.lb!=null?"★ "+Number(_mr.lb).toFixed(1)+"/5":_unreleased?"غير مقيّم بعد":"—"}</b><span class="svc-badge">${brandIcon("letterboxd")}Letterboxd</span></div>
    <div><b dir="ltr">${m.rating?m.rating+"/10":_unreleased?"غير مقيّم بعد":"—"}</b><span>تقييمي</span></div>
  </div>
  <div id="dInfo">${cardSynopsisText(m.title,m.year,m.type)?`<h3>النبذة</h3><p>${esc(cardSynopsisText(m.title,m.year,m.type))}</p>`:`<p class="dim">جارٍ جلب النبذة والتفاصيل…</p>`}</div>
  <div id="dPeople"><p class="dim" role="status">جارٍ جلب الطاقم والتصنيف العمري…</p></div>
  ${m.type!=="movie"?`<h3 class="ep-head">المواسم والحلقات 📺<span class="ep-season-count" id="dSeasonCount" hidden></span></h3><div id="dEpisodes"><p class="dim" role="status">جارٍ جلب المواسم والحلقات…</p></div>`:""}
  <h3>الإعلان 🎬</h3>
  <div id="dTrailer" style="position:relative;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#000">
    <button type="button" id="dTrailerPlay" aria-label="تشغيل الإعلان داخل الصفحة" style="position:absolute;inset:0;width:100%;height:100%;border:0;padding:0;cursor:pointer;background:linear-gradient(160deg,${hue(m.title)},#000 140%)">
      ${titleInfoCache[infoKey(m)]?.trailerThumb?`<img src="${esc(titleInfoCache[infoKey(m)].trailerThumb)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.85">`:(posterFor(m.title,m)?`<img src="${esc(posterSized(posterFor(m.title,m),500))}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;opacity:.55">`:"")}
      <span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center"><span style="width:68px;height:68px;border-radius:50%;background:var(--crimson);color:#fff;display:flex;align-items:center;justify-content:center;font-size:28px;box-shadow:0 8px 24px rgba(0,0,0,.5)">▶</span></span>
    </button>
  </div>
  <p class="dim" id="dTrailerNote" style="margin:6px 0 0;font-size:12px">يشتغل هنا داخل الصفحة دون مغادرتها؛ الفيديو نفسه يُبث من YouTube ولا يُخزَّن على جهازك.</p>
  ${state.customLists.length?`<div class="row" style="margin-top:10px"><select id="dListSelect" aria-label="اختر قائمة" style="flex:1;min-width:0">${state.customLists.map(l=>`<option value="${l.id}">${esc(l.name)} (${l.items.length})</option>`).join("")}</select><button type="button" class="btn" id="dAddToList" style="flex:0 0 auto">📚 أضفه إلى قائمة</button></div>`:`<div class="row" style="margin-top:10px"><button type="button" class="btn" id="dMakeList">📚 أنشئ قائمة وأضفه إليها</button></div>`}
  ${(m.anilist||m.mal)?`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
    ${m.anilist?`<span class="badge" style="font-size:13px;padding:8px 12px">AniList <span dir="ltr">${m.anilist}%</span></span>`:""}
    ${m.mal?`<span class="badge" style="font-size:13px;padding:8px 12px">MyAnimeList <span dir="ltr">${m.mal}/10</span></span>`:""}</div>`:""}
  ${["movie","series","anime"].includes(m.type)?"":`<h3>النوع</h3>
  <div class="row type-edit" role="group" aria-label="عدّل النوع">
    ${[["movie","🎬 فيلم"],["series","📺 مسلسل"],["anime","🌸 أنمي"]].map(([v,l])=>`<button type="button" class="btn${m.type===v?" btn-accent":""}" data-edit-type="${v}" aria-pressed="${m.type===v}">${l}</button>`).join("")}
  </div>`}
  <h3 id="dWhereHead" tabindex="-1">أين أشاهده؟ 🎬</h3>
  ${_unreleased
    ?`<p class="notice" role="status" style="margin:0">لم يصدر بعد${_relIso?` — يصدر ${esc(dateLabelAr(_relIso))}`:" — وموعد صدوره غير معلن بعد"}. فعّل «ذكّرني» وسننبّهك عند الصدور، وحينها تظهر هنا منصات المشاهدة الفعلية.</p>`
    :`<div id="detailAvail"><p class="dim" role="status" style="margin:0">جارٍ التحقق من التوفر الفعلي في ${esc(locLabel())}…</p></div>`}
  ${showtimesEligible(m.title,m.year,m.type,m)?`<h3>مواعيد العرض 🎟️</h3>${showtimesBody(m.title,m.year,m.type,"","")}`:""}
  ${_unreleased?"":`<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700">كل الخدمات — بحث وتقييم</summary>
  <p class="dim" style="margin:8px 0 0">ابحث عنه في أي خدمة — وجوده هنا لا يعني أنه متاح عليها.</p>
  ${serviceGroups(m.title,m.year,m.type)}</details>`}
  ${_unreleased?`<p class="dim">التقييم يفتح بعد الصدور — أضفه لقائمتك وفعّل التذكير الآن.</p>`:`<h3>تقييمك <span class="dim" style="font-size:13px">من 10 نجوم</span></h3>`}
  ${_unreleased?"":`<div class="stars detail-stars" dir="ltr" role="group" aria-label="قيّمه من 10 نجوم">
    ${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button type="button" data-star="${n}" class="${stars>=n?"on":""}" aria-label="قيّمه ${n} من 10" aria-pressed="${stars>=n}">★</button>`).join("")}
    <span class="dim">${m.rating?`<span dir="ltr">${m.rating}/10</span>`:"اضغط نجمة لتقييمه"}</span>
  </div>
  <p class="dim detail-rate-note">يُحفظ تقييمك هنا فورًا.</p>`}
  <div class="row" style="margin-top:12px">
    <button type="button" class="btn${m.fav?" fav-on":""}" id="dFav" aria-pressed="${m.fav}">${setIcon(m.fav?"heartFill":"heart")}مفضل</button>
    ${m._temp?"":`<button type="button" class="btn" id="dRemoveList" style="color:var(--crimson)">🗑 إزالة من قائمتي</button>`}
  </div>
  ${m.type!=="movie"?`<h3>تقدّمي 📺</h3>
  <div class="row" style="align-items:center">
    <span class="badge progress-badge" id="dProgressBadge">موسم ${m.progress?.season||1} · حلقة ${m.progress?.episode||0}</span>
    <button type="button" class="btn btn-accent" id="dNextEp">+ حلقة ✓</button>
    <button type="button" class="btn" id="dNextSeason">موسم جديد</button>
  </div>
  <div class="filters">${ANI_STATUSES.map(([k,l])=>`<button type="button" class="chip${m.aniStatus===k?" on":""}" data-ani-status="${k}" aria-pressed="${m.aniStatus===k}">${l}</button>`).join("")}</div>`:""}
  ${similarTitles(m).length?`<h3>عناوين مشابهة له</h3><ul class="hrow">${similarTitles(m).map(x=>miniCard({title:x.title,year:x.year,type:x.type,imdb:metaFor(x.title).imdb,why:x.why||""})).join("")}</ul>`:""}
  ${m._temp?"":`  <label style="display:block;margin-top:16px;font-weight:700;font-size:14px">ملاحظاتك
    <textarea id="dNote" rows="3" placeholder="ما الذي أعجبك أو لم يعجبك؟" style="margin-top:6px">${esc(m.note||"")}</textarea></label>
  <button type="button" class="btn" id="dSaveNote" style="width:100%;margin-top:8px">احفظ الملاحظة</button>`}
  ${m._temp?"":`<div style="border-top:1px solid var(--border);margin-top:20px;padding-top:16px" id="dDeleteZone">
    <button type="button" class="btn" id="dDelete" style="color:var(--crimson);background:none">أزل العنوان من مكتبتي</button>
  </div>`}`;
  state.detailMovie=m._temp?null:m; enrichPoster(m);
  /* v153: a title opened from search may not be in the background
     ratings universe at all — fetch its ratings NOW and paint in
     place (Insomniacs After School sat at all «—»). */
  if(!_unreleased&&(_mr.imdb==null||_mr.rt==null||_mr.lb==null))
    fetchRatingsFor(m.title,m.year,m.type).catch(()=>{});
  /* v138: detail poster/trailer thumb paint when they land, not
     only if cached at open (Jeungin showed an empty box + bare
     gradient trailer). */
  if(!posterFor(m.title,m)) fetchPoster(m.title,m.year,m.type).then(u=>{
    if(!u||!detailIsOpen(d)||d.dataset.detailTitle!==m.title) return;
    const hero=d.querySelector(".detail-hero .detail-noposter");
    if(hero) hero.outerHTML=`<img src="${esc(posterSized(u,780))}" decoding="async" fetchpriority="high" class="pimg-detail" alt="ملصق ${esc(m.title)}" data-poster-title="${esc(m.title)}">`;
    const pb=$("#dTrailerPlay",d);
    if(pb&&!pb.querySelector("img")) pb.insertAdjacentHTML("afterbegin",`<img src="${esc(posterSized(u,780))}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;opacity:.55">`);
  }).catch(()=>{});
  { const _info0=titleInfoCache[infoKey(m)]||{};
    if(!_info0.trailerThumb) fetchTrailerId(m,_info0,infoKey(m)).then(id=>{
      if(!id||!detailIsOpen(d)||d.dataset.detailTitle!==m.title) return;
      const pb=$("#dTrailerPlay",d);
      if(pb&&!pb.querySelector("img[data-trailer-thumb]"))
        pb.insertAdjacentHTML("afterbegin",`<img data-trailer-thumb src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.85">`);
    }).catch(()=>{}); }
  d.dataset.detailTitle=m.title; d.dataset.detailYear=m.year||""; d.dataset.detailType=m.type||"";
  if(!detailIsOpen(d)){ openDetailDialog(d); detailStack=[]; history.pushState({mmzDetail:m.title},""); detailPushed=true; }
  else if(!restoring&&currentFrame&&!(currentFrame.kind==="movie"&&currentFrame.movie?.title===m.title)){
    detailStack.push({...currentFrame,scroll:d.scrollTop}); history.pushState({mmzDetail:m.title},""); detailPushed=true; }
  currentFrame={kind:"movie",movie:m};
  d.scrollTop=prevDetailScroll;
  const ensureLib=status=>{ if(!m._temp) return m;
    const created=addMovie(m.title,m.year,m.type,status||"want",m.ext||null,posterFor(m.title,m),m);
    return created; };
  const dRemind=$("#dRemind",d); if(dRemind) dRemind.onclick=async()=>{
    const existing=reminderFor(m.title,m.year);
    if(existing){ removeReminder(m.title,m.year); save(); openDetail(m);
      offerUndo(`أُلغي تذكير «${m.title}».`,()=>{ state.reminders.unshift(existing); save(); if(detailIsOpen(d)) openDetail(m); }); return; }
    const target=ensureLib("want")||m;
    setReminder(target.title,target.year,target.type,_relIso,_relIso?dateLabelAr(_relIso):"موعد غير معلن بعد",_stage);
    await requestNotifyPermission(); openDetail(target);
    notify(_relIso
      ?`🔔 سننبّهك عند صدور «${m.title}» (${dateLabelAr(_relIso)}) — داخل التطبيق عند الفتح${typeof Notification!=="undefined"&&Notification.permission==="granted"?" وبإشعار على جهازك":""}.`
      :`🔔 فُعِّل تذكير «${m.title}» — موعد صدوره غير معلن بعد، وسننبّهك حين يُعلن الموعد ويقترب، وداخل التطبيق عند الفتح${typeof Notification!=="undefined"&&Notification.permission==="granted"?" وبإشعار على جهازك":""}.`); };
  const addWant=$("#dAddWant",d); if(addWant) addWant.onclick=()=>{
    if(m._temp){ const c=ensureLib("want"); if(c) openDetail(c); return; }
    updateMovie(m,{status:"want",watchedAt:null,
      aniStatus:m.aniStatus==="completed"?"planning":m.aniStatus});
    openDetail(m); };
  const dWhere=$("#dWhere",d); if(dWhere) dWhere.onclick=()=>{
    const target=$("#dWhereHead",d); if(!target) return;
    const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});
    target.focus({preventScroll:true}); };
  const addToList=$("#dAddToList",d); if(addToList) addToList.onclick=()=>{
    const l=listById($("#dListSelect",d)?.value); if(!l) return;
    if(l.items.some(x=>normTitle(x.title)===normTitle(m.title))){ notify(`«${m.title}» في قائمة «${l.name}» بالفعل.`); return; }
    l.items.push({title:m.title,year:m.year||null,type:m.type||"movie",addedAt:new Date().toISOString(),
      releaseDate:m.releaseDate||null,stage:m.stage||null,originalTitle:m.originalTitle||null,genres:m.genres||[]}); save(); openDetail(m);
    notify(`أُضيف «${m.title}» إلى قائمة «${l.name}» 📚`); };
  const makeList=$("#dMakeList",d); if(makeList) makeList.onclick=()=>{
    const name=(prompt("اسم القائمة الجديدة:","قائمتي")||"").trim().slice(0,60); if(!name) return;
    const l={id:Date.now(),name,desc:"",items:[{title:m.title,year:m.year||null,type:m.type||"movie",addedAt:new Date().toISOString()}],at:new Date().toISOString()};
    state.customLists.unshift(l); save(); openDetail(m); notify(`أُنشئت قائمة «${name}» وأُضيف «${m.title}» إليها 📚`); };
  const playBtn=$("#dTrailerPlay",d);
  if(playBtn) playBtn.onclick=async()=>{
    playBtn.setAttribute("aria-busy","true");
    const note0=$("#dTrailerNote",d); if(note0) note0.textContent="جارٍ جلب الإعلان للتشغيل داخل الصفحة…";
    let info=titleInfoCache[infoKey(m)]||await fetchTitleInfo(m);
    if(!info?.trailerId) await fetchTrailerId(m,info,infoKey(m));
    const box=$("#dTrailer",d); if(!box) return;
    if(info?.trailerId){
      box.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${esc(info.trailerId)}?autoplay=1&rel=0" title="الإعلان — ${esc(m.title)}" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`;
      const note=$("#dTrailerNote",d); if(note) note.textContent="يشتغل الآن داخل الصفحة — الفيديو نفسه يُبث من YouTube ولا يُخزَّن على جهازك.";
    }else{
      const note=$("#dTrailerNote",d);
      if(note) note.innerHTML=`تعذّر جلب الإعلان للتشغيل الداخلي الآن. <a href="${esc(safeHref(trailerUrl(m)))}" target="_blank" rel="noopener">ابحث عنه على YouTube ↗</a> — وقد يمنع مالك الفيديو التضمين أحيانًا.`;
    }
  };
  setTimeout(()=>{ const b=$("#dInfo",d);
    if(b&&detailIsOpen(d)&&d.dataset.detailTitle===m.title&&/جارٍ جلب النبذة/.test(b.textContent))
      b.innerHTML=`<h3>النبذة</h3><p class="dim">النبذة غير متاحة بعد لهذا العنوان.</p>`; },9000);
  setTimeout(()=>{ const b=$("#dPeople",d);
    if(b&&detailIsOpen(d)&&d.dataset.detailTitle===m.title&&/جارٍ جلب الطاقم/.test(b.textContent))
      b.innerHTML=`<p class="dim">بيانات الطاقم والتصنيف العمري غير متاحة بعد لهذا العنوان.</p>`; },10000);
  fetchTitleInfo(m).then(info=>{
    const box=$("#dInfo",d); if(!box||!detailIsOpen(d)) return;
    const genres=[...new Set(((info.genres&&info.genres.length)?info.genres:((typeof GENRE_OF!=="undefined"&&GENRE_OF[canonTitle(m.title)])||m.genres||[])).map(genreLabel).filter(Boolean))];
    const bits=[];
    if(info.runtimeMin) bits.push(`المدة: <b dir="ltr">${info.runtimeMin}</b> دقيقة`);
    if(genres.length&&!genresFor(m.title,m).length) bits.push(`الأنواع: ${genres.map(esc).join(" · ")}`); // v90: no duplicate genres (chips already in head)
    if(genres.length&&!m._temp&&!(m.genres&&m.genres.length)){ m.genres=genres.map(g=>GENRE_KEYS[g]||g); save(); }
    if(info.director) bits.push(`المخرج: <b dir="ltr">${esc(info.director)}</b>`);
    if(info.trailerThumb){ const pb=$("#dTrailerPlay",d); if(pb&&!pb.querySelector("img[data-trailer-thumb]")) pb.insertAdjacentHTML("afterbegin",`<img data-trailer-thumb src="${esc(info.trailerThumb)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.85">`); }
    box.innerHTML=`${bits.length?`<p class="dim" style="margin:12px 0 0">${bits.join(" — ")}</p>`:""}
      ${info.synopsis&&info.synopsisLang!=="en"?`<h3>النبذة</h3><p>${esc(info.synopsis)}</p>`:(cardSynopsisText(m.title,m.year,m.type)?`<h3>النبذة</h3><p>${esc(cardSynopsisText(m.title,m.year,m.type))}</p>`:`<h3>النبذة</h3><p class="dim">النبذة غير متاحة بعد لهذا العنوان.</p>`)}
      `;
  }).catch(()=>{ const box=$("#dInfo",d); if(box) box.innerHTML=""; });
  if(!_unreleased) loadAvailability("detailAvail",m.title,m.year,m.type);
  fetchTitlePeople(m).then(info=>{ const box=$("#dPeople",d); if(!box||!detailIsOpen(d)||d.dataset.detailTitle!==m.title) return;
    const _changed=(info?.year&&!m.year)||(info?.releaseDate&&info.releaseDate!==m.releaseDate)||(info?.stage&&info.stage!==m.stage);
    if(info?.year&&!m.year) m.year=Number(info.year);
    if(info?.releaseDate) m.releaseDate=info.releaseDate;
    if(info?.stage) m.stage=info.stage;
    if(_changed){ openDetail(m); return; }
    box.innerHTML=peopleHtml(info)||`<p class="dim">بيانات الطاقم والتصنيف العمري غير متاحة بعد لهذا العنوان.</p>`;
    wirePersonButtons(box,m);
    if(info?.imdbId&&!m._temp&&m.ext?.imdb!==info.imdbId){ m.ext={...(m.ext||{}),imdb:info.imdbId}; save(); }
  }).catch(()=>{ const box=$("#dPeople",d); if(box) box.innerHTML=`<p class="dim">تعذّر جلب الطاقم والتصنيف العمري الآن.</p>`; });
  if(m.type!=="movie") wireEpisodes(d,m,ensureLib);
  d.querySelectorAll("[data-open-title]").forEach(b=>b.onclick=()=>openTitleDetail(b.dataset.openTitle,b.dataset.openYear?Number(b.dataset.openYear):null,b.dataset.openType||"movie"));
  d.querySelectorAll("[data-mini-add]").forEach(b=>b.onclick=()=>{ addMovie(b.dataset.miniAdd,b.dataset.miniYear?Number(b.dataset.miniYear):null,b.dataset.miniType,"want"); openDetail(m); });
  d.querySelectorAll("[data-where]").forEach(b=>{
    b.onpointerdown=()=>prefetchAvailability(b.dataset.whereTitle,b.dataset.whereYear?Number(b.dataset.whereYear):null,b.dataset.whereType);
    b.onclick=()=>openWhere(b.dataset.whereTitle,b.dataset.whereYear?Number(b.dataset.whereYear):null,b.dataset.whereType); });
  d.querySelectorAll("[data-not-for-me]").forEach(b=>b.onclick=()=>{ const t=b.dataset.notForMe.toLowerCase(); if(!state.notForMe.includes(t)) state.notForMe.push(t); commitSave(); removeTitleCardsInPlace(b.dataset.notForMe,null); openDetail(m); });
  d.querySelectorAll("[data-mark-watched]").forEach(b=>b.onclick=()=>{
    if(b.closest("[data-card-title]")) smoothCardAction(b,()=>markWatched(b.dataset.markWatched,b.dataset.watchedYear?Number(b.dataset.watchedYear):null,b.dataset.watchedType));
    else { markWatched(b.dataset.markWatched,b.dataset.watchedYear?Number(b.dataset.watchedYear):null,b.dataset.watchedType); openDetail(m); } });
  d.querySelectorAll("[data-rel-remind]").forEach(b=>b.onclick=async()=>{
    const title=b.dataset.relTitle, year=b.dataset.relYear?Number(b.dataset.relYear):null, existing=reminderFor(title,year);
    if(existing){ removeReminder(title,year); save(); openDetail(m);
      offerUndo(`أُلغي تذكير «${title}».`,()=>{ state.reminders.unshift(existing); save(); }); return; }
    const iso=b.dataset.relIso||null;
    setReminder(title,year,b.dataset.relType,iso,b.dataset.relLabel||(iso?dateLabelAr(iso):"موعد غير معلن بعد"),b.dataset.relStage||null);
    await requestNotifyPermission(); openDetail(m);
    notify(iso?`🔔 سننبّهك عند صدور «${title}» (${dateLabelAr(iso)}).`
      :`🔔 فُعِّل تذكير «${title}» — موعد صدوره غير معلن بعد، وسننبّهك حين يُعلن ويقترب.`); });
  d.querySelectorAll("[data-lib-remove]").forEach(b=>b.onclick=()=>smoothCardAction(b,()=>removeFromLibrary(b.dataset.libRemove)));
  d.querySelectorAll("[data-unmark-watched]").forEach(b=>b.onclick=()=>smoothCardAction(b,()=>unmarkWatched(b.dataset.unmarkWatched,b.dataset.watchedYear?Number(b.dataset.watchedYear):null)));
  d.querySelectorAll("[data-showtimes]").forEach(b=>b.onclick=()=>openShow(b.dataset.showTitle,b.dataset.showYear?Number(b.dataset.showYear):null,b.dataset.showType,b.dataset.showDate,b.dataset.showVenue));
  d.querySelectorAll("[data-use-location]").forEach(b=>b.onclick=useMyLocation);
  d.querySelectorAll(".loc-picker").forEach(pk=>{
    const sel=pk.querySelector("[data-loc-country]"), cityIn=pk.querySelector("[data-loc-city]"), saveBtn=pk.querySelector("[data-loc-save]");
    const apply=()=>setLocation(sel.value,cityIn.value);
    if(sel) sel.onchange=apply;
    if(saveBtn) saveBtn.onclick=apply;
    if(cityIn) cityIn.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); apply(); } };
  });
  $("#dClose",d).onclick=()=>closeDetailUser(d);
  d.querySelectorAll("[data-edit-type]").forEach(b=>b.onclick=()=>{ if(m.type!==b.dataset.editType){ if(m._temp){ m.type=b.dataset.editType; openDetail(m); } else { updateMovie(m,{type:b.dataset.editType}); openDetail(m); } } });
  d.querySelectorAll("[data-star]").forEach(b=>b.onclick=()=>{
    const n=+b.dataset.star, next=stars===n?null:n;
    const target=ensureLib("want");
    updateMovie(target,next?{rating:next,status:"watched"}:{rating:next}); openDetail(target);
  });
  const _ds=$("#dStatus",d); if(_ds) _ds.onclick=()=>{
    if(_unreleased&&!watchedMark) return;
    if(m.status==="watched"||isWatchedTitle(m.title,m.year)){ unmarkWatched(m.title,m.year); }
    else markWatched(m.title,m.year,m.type);
    const cur=state.movies.find(x=>titleKey(x.title)===titleKey(m.title)&&(!m.year||!x.year||Math.abs(x.year-m.year)<=1));
    /* v160: unmark removed it from the library — detail reopens
       as a fresh title with «أضفه لقائمتي», never a ghost entry. */
    openDetail(cur||{...m,_temp:true,status:"want",rating:null,fav:false});
  };
  const rmList=$("#dRemoveList",d); if(rmList) rmList.onclick=()=>{ closeDetailUser(d);
    const card=document.querySelector(`[data-card-title="${CSS.escape(m.title)}"]`);
    const btn=card?.querySelector("[data-lib-remove],[data-mark-watched]")||card;
    if(btn) smoothCardAction(btn,()=>removeFromLibrary(m.id)); else removeFromLibrary(m.id); };
  const inListBtn=$("#dInList",d); if(inListBtn) inListBtn.onclick=()=>notify(`«${m.title}» في قائمتك بالفعل ✓ — للإزالة اضغط «إزالة من قائمتي» بالأسفل.`);
  /* v178 (Ahmad 20:10-20:13): «شاهدته» and «في قائمتك» remain two
     different states, but detail never offers a want-labelled door.
     Watched hides add entirely; unwatching with the eye is the way
     back, then «أضفه لقائمتي» returns. */
  $("#dFav",d).onclick=()=>{ const target=ensureLib("want"); updateMovie(target,{fav:!target.fav}); openDetail(target); };
  const ne=$("#dNextEp",d); if(ne) ne.onclick=()=>{ bumpEpisode(m); openDetail(m); };
  const ns=$("#dNextSeason",d); if(ns) ns.onclick=()=>{ m.progress={season:(m.progress?.season||1)+1,episode:0}; m.aniStatus="watching"; save(); render(); openDetail(m); };
  d.querySelectorAll("[data-ani-status]").forEach(b=>b.onclick=()=>{ if(_unreleased&&b.dataset.aniStatus==="completed"){ notify(`«${m.title}» لم يصدر بعد — فعّل التذكير الآن.`); return; } m.aniStatus=b.dataset.aniStatus; if(b.dataset.aniStatus==="completed"){ m.status="watched"; m.watchedAt=new Date().toISOString(); rememberWatched(m.title,m.year,m.type); } save(); render(); openDetail(m); });
  const saveNote=$("#dSaveNote",d); if(saveNote) saveNote.onclick=()=>{ m.note=$("#dNote",d).value; save(); notify("حُفظت ملاحظتك ✓"); };
  const delBtn=$("#dDelete",d); if(delBtn) delBtn.onclick=()=>{
    $("#dDeleteZone",d).innerHTML=`<div class="row"><button type="button" class="btn-crimson" id="dDeleteYes">نعم، أزله نهائيًا</button><button type="button" class="btn" id="dDeleteNo">لا، اتركه</button></div>`;
    $("#dDeleteNo",d).onclick=()=>openDetail(m);
    $("#dDeleteYes",d).onclick=()=>{ closeDetailUser(d);
      const card=document.querySelector(`[data-card-title="${CSS.escape(m.title)}"]`);
      const btn=card?.querySelector("[data-lib-remove],[data-mark-watched]")||card;
      if(btn) smoothCardAction(btn,()=>removeFromLibrary(m.id)); else removeFromLibrary(m.id); };
  };
}

/* Recommendations: taste-anchored, includes series + anime */
const REC_POOL={
  laugh:[["The Grand Budapest Hotel",2014,"movie",88,"كوميديا Wes Anderson الأنيقة والمبهجة بصريًا."],["Coco",2017,"movie",86,"رسوم متحركة دافئة ومضحكة عن العائلة والذاكرة."],["Spy x Family",2022,"anime",84,"أنمي عائلي خفيف وممتع."],["Paddington 2",2017,"movie",87,"ألطف كوميديا عائلية في السنوات الأخيرة."],["The Intouchables",2011,"movie",86,"صداقة فرنسية تضحك وتبكي معًا."],["Ted Lasso",2020,"series",85,"مدرب متفائل يصلح فريقًا وقلوبًا."],["Groundhog Day",1993,"movie",85,"يوم واحد يتكرر حتى يتعلم بطله الحياة."],["Dr. Strangelove",1964,"movie",84,"سخرية كوبريك السوداء من الحرب الباردة."],["Brooklyn Nine-Nine",2013,"series",83,"كوميديا مركز شرطة خفيفة وسريعة."],["Mob Psycho 100",2016,"anime",84,"قوة خارقة وكوميديا وقلب بسيط."],["3 Idiots",2009,"movie",84,"كوميديا هندية عن التعليم والصداقة."],["الكيت كات",1991,"movie",85,"ضحك مصري أيقوني من قلب الحارة."]],
  thrill:[["Severance",2022,"series",92,"إثارة مؤسسية باردة وغامضة."],["Prisoners",2013,"movie",90,"إثارة وجريمة ثقيلة، من عائلة Memories of Murder وParasite."],["Monster",2004,"anime",89,"أنمي إثارة نفسية ومطاردة عقول مشوقة."],["Zodiac",2007,"movie",88,"مطاردة قاتل حقيقي بلا إجابات سهلة."],["Memories of Murder",2003,"movie",89,"تحقيق كوري يبقى في الذاكرة طويلًا."],["Mindhunter",2017,"series",88,"ميلاد علم تتبع القتلة المتسلسلين."],["Gone Girl",2014,"movie",87,"زواج ينقلب إلى لغز إعلامي قاتم."],["Nightcrawler",2014,"movie",86,"طموح ليلي بلا ضمير في لوس أنجلوس."],["Death Note",2006,"anime",88,"معركة عقول بين عبقريين."],["The Silence of the Lambs",1991,"movie",88,"مواجهة هانيبال ليكتر الشهيرة."],["Shutter Island",2010,"movie",86,"جزيرة وأسرار ونهاية تقلب كل شيء."],["Pluto",2023,"anime",87,"غموض روبوتي مؤثر من عالم أسترو بوي."]],
  cry:[["Frieren: Beyond Journey's End",2023,"anime",91,"دراما هادئة عن الزمن والفقد، قريبة من ألم Your Name."],["Manchester by the Sea",2016,"movie",88,"دراما حزن صريحة ومؤثرة."],["Kotch",1971,"movie",85,"دراما دافئة ومؤثرة من السبعينيات."],["Grave of the Fireflies",1988,"anime",90,"أبكى أفلام الأنمي على الإطلاق."],["Ikiru",1952,"movie",89,"كوروساوا ومعنى أن تعيش حقًا."],["Aftersun",2022,"movie",87,"ذكريات أب وابنته كما لم تُروَ من قبل."],["Past Lives",2023,"movie",87,"حب قديم ولقاء بعد عقود."],["Shoplifters",2018,"movie",87,"عائلة بالحب لا بالدم."],["Violet Evergarden",2018,"anime",86,"رسائل تعلّم بطلتها معنى المشاعر."],["Tokyo Story",1953,"movie",88,"أوزو وأعظم دراما عائلية."],["كفرناحوم",2018,"movie",86,"طفل يقاضي والديه في بيروت."],["Coco",2017,"movie",86,"الذاكرة والعائلة في أبهى صورها."]],
  think:[["Dark",2017,"series",94,"سفر عبر الزمن وغموض عائلي متشابك بإحكام."],["Arrival",2016,"movie",90,"خيال علمي فكري على نهج Interstellar وInception."],["Steins;Gate",2011,"anime",88,"سفر عبر الزمن في أنمي، لعشاق Dark وDeath Note."],["2001: A Space Odyssey",1968,"movie",89,"كوبريك يطرح أسئلة الإنسان والكون."],["Blade Runner 2049",2017,"movie",88,"ما الذي يجعلنا بشرًا؟ في أبهى صورة."],["Ex Machina",2014,"movie",87,"ذكاء اصطناعي واختبار لا يرحم."],["Her",2013,"movie",86,"حب في زمن أنظمة التشغيل."],["Mr. Robot",2015,"series",88,"اختراق وهوية وعالم ينهار من الداخل."],["Ghost in the Shell",1995,"anime",87,"روح وجسد في مستقبل سيبراني."],["Paprika",2006,"anime",86,"أحلام تتسرب إلى الواقع."],["Eternal Sunshine of the Spotless Mind",2004,"movie",87,"لو محوت ذكريات الحب، هل تنجو؟"],["Children of Men",2006,"movie",87,"مستقبل بلا أطفال وأمل واحد أخير."]],
  chill:[["Amélie",2001,"movie",87,"أمسية ملوّنة هادئة ورومانسية."],["Soul",2020,"movie",86,"رسوم متحركة مريحة تدعو إلى التأمل، بلا ثقل."],["Laid-Back Camp",2018,"anime",82,"أنمي بالغ الهدوء، مناسب لأمسية مسترخية."],["Kiki's Delivery Service",1989,"anime",86,"ميازاكي وساحرة صغيرة تتعلم الاستقلال."],["My Neighbor Totoro",1988,"anime",87,"طفولة وغابة وروح لطيفة."],["Paddington 2",2017,"movie",86,"دفء وضحك بلا أي قسوة."],["Paterson",2016,"movie",84,"شاعر سائق حافلة وأيام هادئة جميلة."],["Before Sunrise",1995,"movie",86,"ليلة واحدة في فيينا تغيّر كل شيء."],["The Secret Life of Walter Mitty",2013,"movie",84,"أحلام يقظة تتحول إلى مغامرة حقيقية."],["Chungking Express",1994,"movie",85,"ونغ كار واي وحب المدينة الهادئ."],["Chef",2014,"movie",83,"طعام وطريق وعلاقة أب بابنه."],["Spy x Family",2022,"anime",84,"عائلة مصطنعة تصبح حقيقية بالحب."]],
  horror:[["The Witch",2015,"movie",80,"رعب أجواء وقصة أولًا، بلا مبالغة."],["Monster",2004,"anime",86,"رعب نفسي بطيء، لا صدمات رخيصة."],["True Detective",2014,"series",89,"جريمة قاتمة على نهج Sopranos وBreaking Bad."],["Alien",1979,"movie",88,"رعب فضائي ما يزال يخيف."],["Hereditary",2018,"movie",85,"حزن عائلي يتحول إلى كابوس."],["The Thing",1982,"movie",87,"عزلة قطبية وشك في كل وجه."],["Get Out",2017,"movie",85,"رعب اجتماعي ذكي ومقلق."],["Audition",1999,"movie",84,"ميكي يقلب الرومانسية إلى رعب."],["Cure",1997,"movie",84,"قتل بلا ذاكرة في تحفة يابانية."],["Perfect Blue",1997,"anime",86,"هوية تنهار أمام المرآة."],["The Haunting of Hill House",2018,"series",87,"بيت مسكون وجراح عائلة."],["Tumbbad",2018,"movie",84,"رعب هندي بصري مذهل."]],
  romance:[["Your Name",2016,"anime",95,"رومانسية أنمي مؤثرة عن الزمن واللقاء."],["La La Land",2016,"movie",86,"رومانسية موسيقية حالمة."],["Love Story",1970,"movie",84,"رومانسية كلاسيكية بسيطة وما تزال مؤلمة."],["Before Sunrise",1995,"movie",87,"حديث ليلة واحدة لا يُنسى."],["In the Mood for Love",2000,"movie",88,"أجمل قصة حب لم تحدث."],["Past Lives",2023,"movie",87,"ماذا لو التقينا في حياة أخرى؟"],["Casablanca",1942,"movie",87,"رومانسية الحرب العالمية الثانية الخالدة."],["Amélie",2001,"movie",86,"حب خجول في باريس الملونة."],["Portrait of a Lady on Fire",2019,"movie",86,"نظرات ورسم وحب محكوم بالفراق."],["Pride & Prejudice",2005,"movie",85,"أوستن في أرقى اقتباساتها."],["Fruits Basket",2019,"anime",85,"حب وشفاء ولعنة عائلية."],["Chungking Express",1994,"movie",85,"حب على إيقاع مدينة لا تنام."]],
  epic:[["Vinland Saga",2019,"anime",90,"ملحمة فايكنج في أنمي، على نهج Attack on Titan."],["Mad Max: Fury Road",2015,"movie",88,"حركة ملحمية نقية، قريبة من طاقة Dark Knight."],["Lawrence of Arabia",1962,"movie",93,"ملحمة كلاسيكية تليق بالشاشة الكبيرة."],["The Lord of the Rings: The Fellowship of the Ring",2001,"movie",91,"بداية أعظم ملحمة فانتازيا سينمائية."],["Seven Samurai",1954,"movie",90,"كوروساوا يصنع قالب أفلام الفرق."],["Dune",2021,"movie",88,"فيلنوف يبني أراكيس على الشاشة."],["Gladiator",2000,"movie",87,"انتقام في حلبة روما."],["Ran",1985,"movie",88,"ملحمة كوروساوا الأخيرة العظيمة."],["Attack on Titan",2013,"anime",90,"ملحمة عمالقة قاتمة لا ترحم."],["Master and Commander: The Far Side of the World",2003,"movie",86,"بحر وحرب وصداقة في عصر الشراع."],["Kingdom of Heaven",2005,"movie",85,"القدس في ملحمة تاريخية واسعة."],["Fullmetal Alchemist: Brotherhood",2009,"anime",90,"أنمي شبه كامل من أوله لآخره."]],
  /* Strong fallback: never runs dry. IMDb >= 8.0 classics across
     genres/eras/anime, labelled honestly «ترشيحات قوية». */
  strong:[
   ["The Shawshank Redemption",1994,"movie",95,"الأعلى تقييمًا على IMDb، دراما أمل لا تشيخ."],
   ["The Godfather",1972,"movie",94,"ملحمة الجريمة التي عرّفت نوعها."],
   ["Breaking Bad",2008,"series",95,"من أعلى المسلسلات تقييمًا في التاريخ."],
   ["Fullmetal Alchemist: Brotherhood",2009,"anime",93,"أنمي شبه كامل، من أعلى عناوين IMDb تقييمًا."],
   ["The Dark Knight",2008,"movie",93,"أقوى أفلام الأبطال الخارقين وأكثرها جدية."],
   ["12 Angry Men",1957,"movie",92,"غرفة واحدة واثنا عشر رجلًا ودرس في العدالة."],
   ["Chernobyl",2019,"series",93,"مسلسل قصير مدمر عن الكذب وثمنه."],
   ["Attack on Titan",2013,"anime",92,"ملحمة أنمي قاتمة لا ترحم."],
   ["Schindler's List",1993,"movie",91,"دراما تاريخية عظيمة من سبيلبرغ."],
   ["Pulp Fiction",1994,"movie",91,"تارانتينو في ذروته، حوار وسرد لا يُنسى."],
   ["The Wire",2002,"series",92,"أعمق مسلسل جريمة ومجتمع صُنع."],
   ["Hunter x Hunter",2011,"anime",91,"مغامرة أنمي تنضج حتى تصبح مأساة."],
   ["Inception",2010,"movie",90,"نولان يطوي الأحلام داخل الأحلام."],
   ["Fight Club",1999,"movie",90,"فيلم جيل كامل، وما يزال يصدم."],
   ["The Sopranos",1999,"series",91,"بداية العصر الذهبي للمسلسلات."],
   ["Death Note",2006,"anime",90,"معركة عقول بين عبقريين."],
   ["Forrest Gump",1994,"movie",89,"حكاية أمريكا عبر قلب بسيط."],
   ["The Matrix",1999,"movie",89,"غيّر الخيال العلمي والأكشن معًا."],
   ["Better Call Saul",2015,"series",90,"تحول رجل طيب إلى مجرم، ببطء مؤلم."],
   ["Cowboy Bebop",1998,"anime",90,"جاز وفضاء وحنين، أنمي خالد."],
   ["GoodFellas",1990,"movie",89,"سكورسيزي يصور المافيا كحفلة تنتهي بالسقوط."],
   ["Seven Samurai",1954,"movie",89,"كوروساوا يصنع قالب أفلام الفرق كلها."],
   ["Spirited Away",2001,"anime",89,"ميازاكي وسحر لا يتكرر."],
   ["Fargo",2014,"series",88,"جريمة وكوميديا سوداء في الثلج."],
   ["Parasite",2019,"movie",88,"بونغ جون هو يقلب الطبقات رأسًا على عقب."],
   ["Whiplash",2014,"movie",88,"طموح وطبول ودم، إثارة بلا مطاردات."],
   ["The Prestige",2006,"movie",87,"خدعة نولان عن الهوس والتضحية."],
   ["Casablanca",1942,"movie",87,"رومانسية الحرب العالمية الثانية الخالدة."],
   ["Alien",1979,"movie",87,"رعب فضائي ما يزال يخيف."],
   ["Code Geass",2006,"anime",87,"استراتيجية وتمرد ونهاية أسطورية."],
   ["Oldboy",2003,"movie",86,"انتقام كوري بصدمة لا تُنسى."],
   ["Amadeus",1984,"movie",86,"غيرة وعبقرية وموسيقى موزارت."],
   ["Mob Psycho 100",2016,"anime",86,"قوة خارقة وقلب إنساني بسيط."],
   ["Toy Story",1995,"movie",85,"بداية بيكسار، وما يزال دافئًا ومضحكًا."],
  ],
};


/* Recommendations on each user's own taste: score/order/reason adapt
   from their library (ratings, favourites, watchlist, type + era
   affinity) and sharpen as they rate. Empty/small library -> strong
   highly-rated pool, labelled honestly in the section text. */
function tasteSignal(){
  return state.movies.filter(m=>m.rating||m.fav).length;
}

/* v90 (Ahmad 19:47): «إزاي تقترح عليّا فيلم لسا ما صدرش؟» — an
   unreleased title (The Take, 2027, from his want-list) was being
   recommended. Rule: recommendations/discovery/mood/pick-for-me/
   similar only ever offer titles already released today. Upcoming
   titles live ONLY in «صدر حديثًا وقادم» + calendar/reminders.
   v170: positive evidence only (see releaseState below). */
let _releaseIndexCache=null;
function releaseFeedItem(title,year){
  const c=state.releasesCache||{};
  const key=(c.fetchedAt||0)+"|"+(c.recent?.length||0)+"|"+(c.upcoming?.length||0);
  if(!_releaseIndexCache||_releaseIndexCache.key!==key){
    const map=new Map();
    for(const x of releasesItems()){
      const k=normTitle(x.title);
      if(!map.has(k)) map.set(k,[]);
      map.get(k).push(x);
    }
    _releaseIndexCache={key,map};
  }
  const arr=_releaseIndexCache.map.get(normTitle(canonTitle(title)))||[];
  return arr.find(x=>!year||!x.year||Math.abs(Number(x.year)-Number(year))<=1)||null;
}
/* v170 ROOT CAUSE (Heat 2, Ahmad 17:50): no year + no date + no
   stage defaulted to RELEASED, so an unannounced film offered
   «شاهدته». General rule now: «شاهدته» needs POSITIVE release
   evidence — past date, stage released, past year, or (current/
   unknown year) real ratings/gross/episodes/award/watched proof.
   Future date/stage/kind or future year is known-unreleased;
   current/unknown year with no proof is unknown-unreleased.
   Both offer «ذكّرني» (pending if no date), never «شاهدته».
   Same-name versions stay separate by year (Look Back 2024/2026). */
function releaseState(title,year,src){
  title=canonTitle(title);
  const today=new Date().toISOString().slice(0,10);
  const nowY=new Date().getFullYear();
  const own=(typeof libByTitle==="function")?libByTitle(title,year||src?.year||null):null;
  const rel=releaseFeedItem(title,year||src?.year||own?.year||null);
  const y=Number(year||src?.year||own?.year||rel?.year)||null;
  let iso=src?.releaseDate||src?.iso||own?.releaseDate||RELEASE_ISO[title]||rel?.iso||null;
  if(y&&iso&&Math.abs(Number(String(iso).slice(0,4))-y)>1) iso=null;
  const stage=src?.stage||own?.stage||rel?.stage||null;
  const kind=src?.kind||rel?.kind||null;
  const out=(released,known,reason)=>({released,known,iso,stage,year:y,kind,reason});
  if(iso&&iso>today) return out(false,true,"future-date");
  if(stage&&["pre","filming","post","finished"].includes(stage)&&!(iso&&iso<=today))
    return out(false,true,"stage-"+stage);
  if(kind==="upcoming"&&!(iso&&iso<=today)) return out(false,true,"upcoming");
  if(iso&&iso<=today) return out(true,true,"past-date");
  if(stage==="released"||kind==="recent") return out(true,true,"released-stage");
  if(y&&y>nowY) return out(false,true,"future-year");
  if(y&&y<nowY) return out(true,true,"past-year");
  const ratings=(typeof mergedRatings==="function")?mergedRatings(title,y,own):{};
  const positive=[src?.imdb,src?.imdbRating,src?.rt,src?.lb,own?.imdb,own?.rt,own?.lb,
    ratings.imdb,ratings.rt,ratings.lb,src?.worldwideGross,src?.weekendGross]
    .some(v=>v!=null&&Number(v)>0)
    ||!!(src?.seasons||src?.episodes||own?.seasons||own?.episodes||src?.airStatus||own?.airStatus
      ||own?.progress?.episode>0||(own?.watchedEpisodes||[]).length)
    ||!!(src?.row&&src?.status)
    ||own?.status==="watched"||!!own?.rating||src?.status==="watched"||!!src?.rating||!!src?.userRating
    ||(typeof isWatchedTitle==="function"&&isWatchedTitle(title,y,src));
  if(positive) return out(true,true,"positive-evidence");
  return out(false,false,y?"current-year-unproven":"unknown-year");
}
function isReleasedTitle(title,year,src){ return releaseState(title,year,src).released; }
/* Enrichment landing (title-info/people/search/import) heals the
   library entry + any pending reminder in place: a no-date
   reminder gains its announced date/year/stage automatically. */
function applyReleaseInfo(title,year,info){
  if(!info||typeof info!=="object") return false;
  let changed=false;
  const lib=findMovie(title,year||info.year||null,info);
  if(lib){
    if(info.year&&!lib.year){ lib.year=Number(info.year); changed=true; }
    if(info.releaseDate&&lib.releaseDate!==info.releaseDate){ lib.releaseDate=info.releaseDate; changed=true; }
    if(info.stage&&lib.stage!==info.stage){ lib.stage=info.stage; changed=true; }
    if(info.originalTitle&&!lib.originalTitle){ lib.originalTitle=info.originalTitle; changed=true; }
    if(info.imdbId&&lib.ext?.imdb!==info.imdbId){ lib.ext={...(lib.ext||{}),imdb:info.imdbId}; changed=true; }
  }
  const rem=(typeof reminderFor==="function")?reminderFor(title,year||info.year||null):null;
  if(rem){
    if(info.year&&!rem.year){ rem.year=Number(info.year); changed=true; }
    if(info.releaseDate&&rem.iso!==info.releaseDate){
      rem.iso=info.releaseDate; rem.dateLabel=dateLabelAr(info.releaseDate);
      if(info.releaseDate>new Date().toISOString().slice(0,10)) rem.notifiedAt=null;
      changed=true;
    }
    if(info.stage&&rem.stage!==info.stage){ rem.stage=info.stage; changed=true; }
  }
  if(changed){ save(); if(typeof checkReleaseReminders==="function") checkReleaseReminders(); }
  return changed;
}
let _catMap=null;
function categoryOf(title){
  if(!_catMap){ _catMap=new Map();
    try{ (typeof ARAB_ASIAN_POOL!=="undefined"?ARAB_ASIAN_POOL:[]).forEach(([t,y,ty,cat])=>_catMap.set(normTitle(t),cat));
         (typeof ANIMATION_POOL!=="undefined"?ANIMATION_POOL:[]).forEach(([t,y,ty,cat])=>_catMap.set(normTitle(t),cat==="japanese"?"anime-japanese":"animation-world")); }catch{}
  }
  return _catMap.get(normTitle(title))||null;
}
const CAT_TASTE_AR={"anime-japanese":"الأنمي الياباني","animation-world":"الأنيميشن العالمي",arabic:"السينما العربية",japanese:"السينما اليابانية",korean:"السينما الكورية",chinese:"السينما الصينية",indian:"السينما الهندية",turkish:"السينما التركية"};
let tasteProfileCache=null;
function tasteProfile(){
  const key=dataVersion+"|"+state.movies.length+"|"+state.genrePrefs.liked.join(",")+"|"+state.genrePrefs.disliked.join(",");
  if(tasteProfileCache&&tasteProfileCache.key===key) return tasteProfileCache;
  const rated=state.movies.filter(m=>m.rating);
  const favs=state.movies.filter(m=>m.fav);
  const want=state.movies.filter(m=>m.status==="want");
  const signal=rated.length+favs.length;
  const w=Math.min(1,signal/12); // user-taste weight grows with data
  const typeScore={}, typeHigh={};
  ["movie","series","anime"].forEach(t=>{
    const r=rated.filter(m=>m.type===t), f=favs.filter(m=>m.type===t), q=want.filter(m=>m.type===t);
    const avg=r.length?r.reduce((a,m)=>a+m.rating,0)/r.length:null;
    typeHigh[t]=r.filter(m=>m.rating>=8).length+f.length;
    typeScore[t]=(avg===null?0:(avg-7)*4)+Math.min(6,typeHigh[t]*1.5)+Math.min(3,q.length*0.5);
  });
  const decades={};
  rated.filter(m=>m.rating>=8&&m.year).forEach(m=>{
    const d=Math.floor(m.year/10)*10; decades[d]=(decades[d]||0)+1;
  });
  /* Learned genre affinity (works unlinked): genres of titles rated
     8+ or favourited pull recommendations up; rated 5 or below push
     them down. Manual genre prefs count from the very first visit,
     even with an empty library. */
  /* v136 taste algorithm (Ahmad 11:53-11:54): EVERY signal shapes
     every section — favourite, high/low rating, watchlist add,
     watched, «ليس لي» — across genre, type AND section category
     (Japanese anime, Korean, Arabic, world animation…). The more
     he loves a direction, the more near it he is offered, with a
     daily exploration rotation so rows always feel fresh. */
  const genreLearn={}, catLearn={};
  const sigW=m=>m.fav?3:(m.rating>=9?3:(m.rating>=8?2:(m.rating>=7?0.5:(m.rating&&m.rating<=5?-2:(m.status==="want"?1:(m.status==="watched"?0.4:0))))));
  state.movies.forEach(m=>{
    const gs=(m.genres&&m.genres.length?m.genres:GENRE_OF[m.title])||[];
    const wgt=sigW(m);
    if(wgt) gs.forEach(g=>genreLearn[g]=(genreLearn[g]||0)+wgt);
    const cat=categoryOf(m.title);
    if(cat&&wgt) catLearn[cat]=(catLearn[cat]||0)+wgt;
  });
  (state.notForMe||[]).forEach(t=>{
    const hit=Object.keys(GENRE_OF).find(k=>k.toLowerCase()===t);
    if(hit) GENRE_OF[hit].forEach(g=>genreLearn[g]=(genreLearn[g]||0)-0.7);
    const cat=hit?categoryOf(hit):null;
    if(cat) catLearn[cat]=(catLearn[cat]||0)-0.7;
  });
  tasteProfileCache={key,rated,favs,want,signal,w,typeScore,typeHigh,decades,genreLearn,catLearn};
  return tasteProfileCache;
}

/* v183 (Ahmad 21:39-21:40): yes, Andhadhun/Sholay/Lagaan/RRR are
   global and famous — but four Indian titles front-loaded one wide
   row while Korean/Japanese/world titles he already owns are
   excluded, so the leftover pool skewed Indian. Proportion is now
   a hard ordering rule, general for every national cinema
   (Indian/Korean/Japanese/Chinese/Turkish/Arabic/Japanese anime):
   without REAL taste evidence (catLearn>=6) a national cinema
   holds at most ~1 in 8 places in any personalized list — first
   at the front only if it earns it, the next after eight places,
   excess deferred to the tail («المزيد» still reaches it), never
   a wall. With evidence it competes freely. Explicit lanes
   (العربية والآسيوية section/filter) opt out: the user chose it. */
const NATIONAL_CATS=["arabic","japanese","korean","chinese","indian","turkish","anime-japanese"];
const nationalCatOf=x=>{ const cat=x?.cat||categoryOf(x?.title||"");
  return NATIONAL_CATS.includes(cat)?cat:null; };
function shareEligible(x,out){
  const cat=nationalCatOf(x); if(!cat) return true;
  if((tasteProfile().catLearn[cat]||0)>=6) return true;
  const have=out.filter(y=>nationalCatOf(y)===cat).length;
  return have<Math.ceil((out.length+1)/8);
}
function nationalShareOrder(items){
  const rest=[...(items||[])], out=[], counts={};
  const learn=tasteProfile().catLearn; /* once: no per-item profile/filter scans (v180 lag lesson) */
  const eligible=x=>{ const cat=nationalCatOf(x);
    return !cat||(learn[cat]||0)>=6||(counts[cat]||0)<Math.ceil((out.length+1)/8); };
  while(rest.length){
    const i=rest.findIndex(eligible);
    if(i<0){ out.push(...rest); break; } /* only deferred excess left: tail, in rank order */
    const x=rest.splice(i,1)[0], cat=nationalCatOf(x);
    if(cat) counts[cat]=(counts[cat]||0)+1;
    out.push(x);
  }
  return out;
}
const personalizeCache=new WeakMap();
function personalize(pool,opts){
  const ck=(opts?.proportion===false?"lane|":"") + dataVersion+"|"+state.movies.length+"|"+state.watchedSet.length+"|"+(state.diary||[]).length+"|"+(state.knownTitles||[]).length+"|"+(state.watchedRegistry||[]).length+"|"+(state.unwatchedTitles||[]).length+"|"+(state.sync||[]).length+"|"+state.genrePrefs.liked.join(",")+"|"+state.genrePrefs.disliked.join(",")+"|"+state.notForMe.join(",");
  const hit=personalizeCache.get(pool);
  if(hit&&hit.key===ck) return hit.result;
  const {signal,w,typeScore,typeHigh,decades,genreLearn,catLearn}=tasteProfile();
  const dedupedPool=[]; /* v178: same work via alias/year±1 enters once */
  for(const tup of pool||[]){ const cand={title:tup[0],year:tup[1]};
    if(!dedupedPool.some(([t,y])=>sameWork({title:t,year:y},cand))) dedupedPool.push(tup); }
  const result=dedupedPool
    .filter(([t])=>!state.notForMe.includes(t.toLowerCase()))
    .filter(([t,y])=>!isExcludedTitle(t,y))
    .filter(([t,y])=>isReleasedTitle(t,y))
    .map(([title,year,type,base,why])=>{
      const meta=metaFor(title);
      const gs=GENRE_OF[title]||[];
      const genreDelta=gs.filter(g=>state.genrePrefs.liked.includes(g)).length*4
        -gs.filter(g=>state.genrePrefs.disliked.includes(g)).length*6
        +Math.max(-6,Math.min(8,gs.reduce((a,g)=>a+(genreLearn[g]||0),0)));
      const cat=categoryOf(title);
      /* v180 (Ahmad 20:53: «مين قالك ان انا بحب الهندي؟»): a national
         cinema is not taste-neutral filler. Andhadhun/Sholay entered
         «لأنك منحت Once Upon a Time in America» on crime/thriller
         genre affinity alone — nobody proved he loves Indian cinema.
         National categories need REAL evidence (catLearn>=6: two+
         strong signals) to compete in personalized rows; without it
         they are demoted hard and live in their own lane
         («تنويعة الليلة»/العربية والآسيوية), where they are labeled
         as discovery, never claimed as his taste. */
      const national=NATIONAL_CATS.includes(cat);
      const catDelta=cat?Math.max(-5,Math.min(7,(catLearn[cat]||0)*0.9)):0;
      /* v183: without evidence only the globally famous compete —
         penalty graduated by verified rating, fame bonus on top, so
         among Indian titles the famous/highest/closest ranks first
         (Andhadhun 8.2/RT100 before RRR 7.8), and a merely-good
         national title sinks below world titles of the same mood. */
      const noEvidence=national&&(catLearn[cat]||0)<6;
      const nationalPenalty=!noEvidence?0:(meta.imdb>=8?18:(meta.imdb>=7.8?26:34));
      const fameBonus=!noEvidence?0:((meta.imdb?Math.max(-4,(meta.imdb-8)*6):-4)
        +(meta.rt>=90?2:0)+(meta.lb>=3.8?1:0));
      /* exploration: small deterministic daily rotation — fresh
         faces near his taste each day, never random chaos */
      const daySeed=new Date().toISOString().slice(0,10);
      let h=0; const hs=title+"|"+daySeed; for(let i=0;i<hs.length;i++) h=(h*31+hs.charCodeAt(i))>>>0;
      const explore=(h%100)/100*2.2;
      let delta=(typeScore[type]||0)+Math.min(4,(decades[Math.floor((year||0)/10)*10]||0)*1.5)
        +(meta.imdb?(meta.imdb-7.5)*2:0)+genreDelta+catDelta+explore;
      /* Genre taste applies immediately (onboarding picks count even
         before any rating); the rest scales with the user's data. */
      const score=Math.max(30,Math.min(99,Math.round(base+genreDelta*(w?1:0.8)+(delta-genreDelta)*w-nationalPenalty+fameBonus)));
      let reason=why;
      const lovedGenre=gs.map(g=>[g,genreLearn[g]||0]).sort((a,b)=>b[1]-a[1])[0];
      if(signal>=2&&cat&&catLearn[cat]>=6)
        reason+=` — ${CAT_TASTE_AR[cat]||cat} من ذوقك.`;
      else if(signal>=2&&lovedGenre&&lovedGenre[1]>=3)
        reason+=` قريب من أجواء ${(GENRES.find(([k])=>k===lovedGenre[0])||[])[1]||""} التي تحبها.`;
      else if(signal>=3&&typeHigh[type]>=2)
        reason+=` وذوقك يؤكدها: ${typeHigh[type]} ${TYPE_AR[type]==="فيلم"?"فيلمًا":TYPE_AR[type]==="مسلسل"?"مسلسلًا":"أنمي"} قيّمته عاليًا.`;
      else if(signal>=3&&meta.imdb>=8.5)
        reason+=` وتقييمه العالي يتوافق مع متوسط تقييماتك.`;
      return {title,year,type,score,why:reason,imdb:meta.imdb,wiki:meta.wiki,cat};
    })
    .sort((a,b)=>b.score-a.score);
  const ordered=opts?.proportion===false?result:nationalShareOrder(result);
  personalizeCache.set(pool,{key:ck,result:ordered});
  return ordered;
}

/* v83: horizontal rows are LONG and diverse (Ahmad: not 1-3 titles).
   Every mood pool holds 12; rows fill to 16-18 from related moods,
   the strong pool, Arab/Asian + Animation sections and the catalogue,
   all re-ranked by THIS user's taste (personalize), deduped within
   and across rows, and interleaved movie/series/anime + eras so a
   row never reads as one-note. */
const MOOD_RELATED={laugh:["chill","romance"],thrill:["think","horror"],cry:["romance","chill"],think:["thrill","epic"],chill:["laugh","romance"],horror:["thrill","think"],romance:["cry","chill"],epic:["think","thrill"]};
let allPoolCache=null;
function allPoolTuples(){
  if(allPoolCache) return allPoolCache;
  const map=new Map();
  const add=(t,y,ty,base,why)=>{ if(!t) return;
    if([...map.values()].some(([et,ey])=>sameWork({title:et,year:ey},{title:t,year:y}))) return;
    map.set(titleKey(t)+"|"+(y||""),[t,y,ty,base,why]); };
  Object.values(REC_POOL).flat().forEach(([t,y,ty,b,w])=>add(t,y,ty,b,w));
  (typeof ARAB_ASIAN_POOL!=="undefined"?ARAB_ASIAN_POOL:[]).forEach(([t,y,ty,cat,w])=>add(t,y,ty,86,`${CAT_AR[cat]} · ${w}`));
  (typeof ANIMATION_POOL!=="undefined"?ANIMATION_POOL:[]).forEach(([t,y,ty,cat,w])=>add(t,y,ty,86,`${CAT_AR[cat]} · ${w}`));
  CATALOG.forEach(([t,y,ty])=>add(t,y,ty,84,"اختيار قوي من كتالوج MMZ."));
  allPoolCache=[...map.values()];
  return allPoolCache;
}
function diverseOrder(items,limit){
  const buckets={movie:[],series:[],anime:[]};
  items.forEach(x=>(buckets[x.type]||buckets.movie).push(x));
  const out=[]; let guard=0, lastGenre=null;
  while(out.length<limit&&guard++<900){
    let progressed=false;
    for(const t of ["movie","series","anime"]){
      const b=buckets[t]; if(!b.length) continue;
      /* diversity: prefer a different primary genre than previous */
      let idx=b.findIndex(x=>((GENRE_OF[x.title]||[])[0]||null)!==lastGenre);
      if(idx<0) idx=0;
      const next=b.splice(idx,1)[0];
      lastGenre=(GENRE_OF[next.title]||[])[0]||lastGenre;
      out.push(next); progressed=true; if(out.length>=limit) break;
    }
    if(!progressed) break;
  }
  return out;
}
function fillRow(primaryTuples,limit,exclude){
  const seen=new Set(exclude||[]), out=[];
  const push=list=>{ for(const r of list){ const k=normTitle(r.title);
    if(seen.has(k)||out.some(x=>sameWork(x,r))||isExcludedTitle(r.title,r.year,r.type,r)) continue; seen.add(k); out.push(r); if(out.length>=limit*2) return; } };
  push(personalize(primaryTuples));
  if(out.length<limit) push(personalize(REC_POOL.strong||[]).map(r=>({...r,strong:true})));
  if(out.length<limit) push(personalize(allPoolTuples()));
  const head=out.slice(0,3), rest=diverseOrder(out.slice(3),Math.max(0,limit-head.length));
  return nationalShareOrder([...head,...rest]).slice(0,limit);
}
/* Taste first; when it runs dry, strong titles continue seamlessly. */
function recommendForMood(){
  if(state.movies.length===0&&!state.moodChosen){
    return fillRow(REC_POOL.strong||[],16)
      .map(r=>({...r,strong:true,why:r.imdb?`ترشيح قوي بتقييم IMDb ${Number(r.imdb).toFixed(1)} — ${r.why}`:r.why}));
  }
  const related=(MOOD_RELATED[state.mood]||[]).flatMap(k=>REC_POOL[k]||[]);
  return fillRow([...(REC_POOL[state.mood]||[]),...related],16)
    .map(r=>r.strong&&r.imdb?{...r,why:`ترشيح قوي بتقييم IMDb ${Number(r.imdb).toFixed(1)} — ${r.why}`}:r);
}
let dlTimer=null;
const RESOURCES=["./","index.html","app.js","icon.svg","icon-192.png","icon-512.png","manifest.webmanifest"];
function dlPaint(){
  const dl=state.dl, pct=dl.total?Math.round(dl.done/dl.total*100):0;
  const bar=$("#dlBar"), cnt=$("#dlCount"), lbl=$("#dlLabel");
  if(bar) bar.value=pct;
  if(cnt) cnt.textContent=`${dl.done}/${dl.total} · ${pct}%`;
  if(lbl) lbl.textContent=dl.status==="done"?"موارد التطبيق محفوظة للعمل دون اتصال ✓":dl.status==="downloading"?"يحفظ موارد التطبيق…":dl.status==="paused"?"الحفظ متوقف مؤقتًا":"احفظ بياناتك على الجهاز";
}
function runDownload(){
  state.dl={status:"downloading",done:0,total:RESOURCES.length,at:state.dl.at};
  store.set("download",state.dl); render();
  const finish=ok=>{ state.dl={status:ok?"done":"error",done:ok?RESOURCES.length:0,total:RESOURCES.length,at:ok?new Date().toISOString():state.dl.at}; store.set("download",state.dl); render(); };
  if(!("caches" in window)){ finish(false); return; }
  caches.open("mmz-shell-v94").then(c=>c.addAll(RESOURCES)).then(()=>finish(true)).catch(()=>finish(false));
}

/* ===== v12: discovery rows, diary, up next, calendar, CSV, profile ===== */
const ANI_STATUSES=[["watching","أتابع"],["planning","مخطط"],["completed","أنهيت"],["paused","متوقف مؤقتًا"],["dropped","تركته"],["rewatching","إعادة"]];
const GENRES=[["drama","دراما"],["thriller","إثارة"],["comedy","كوميديا"],["crime","جريمة"],["action","أكشن"],["romance","رومانسي"],["mystery","غموض"],["animation","أنيميشن"],["fantasy","فانتازيا"],["scifi","خيال علمي"],["horror","رعب"],["adventure","مغامرة"],["history","تاريخي"],["war","حربي"],["musical","موسيقي"],["biography","سيرة"],["family","عائلي"],["sport","رياضي"],["western","غربي"],["documentary","وثائقي"]];
/* v39 verified genres embedded for EVERY pool title (152/152):
   catalogue, recommendations, discovery, updates/coming soon,
   Arab/Asian, animation, onboarding. Arabic chips under the title
   on every card/search/detail; new titles get genres fetched +
   translated + cached (genreLabel below). */
const GENRE_OF={
 "Howl's Moving Castle":["animation", "fantasy", "romance"],
 "A Silent Voice":["animation", "drama", "romance"],
 "Weathering with You":["animation", "romance", "fantasy"],
 "Suzume":["animation", "adventure", "fantasy"],
 "Millennium Actress":["animation", "drama", "romance"],
 "Tokyo Godfathers":["animation", "comedy", "drama"],
 "The Tale of the Princess Kaguya":["animation", "fantasy", "drama"],
 "The Boy and the Heron":["animation", "fantasy", "adventure"],
 "Neon Genesis Evangelion":["animation", "scifi", "drama"],
 "Berserk":["animation", "action", "fantasy"],
 "Legend of the Galactic Heroes":["animation", "scifi", "war"],
 "Demon Slayer: Kimetsu no Yaiba":["animation", "action", "adventure"],
 "Jujutsu Kaisen":["animation", "action", "horror"],
 "Chainsaw Man":["animation", "action", "horror"],
 "The Apothecary Diaries":["animation", "mystery", "drama"],
 "Klaus":["animation", "comedy", "adventure"],
 "Song of the Sea":["animation", "fantasy", "adventure"],
 "Coraline":["animation", "fantasy", "horror"],
 "Spider-Man: Across the Spider-Verse":["animation", "action", "adventure"],
 "Avatar: The Last Airbender":["animation", "action", "adventure"],
 "Arcane":["animation", "action", "drama"],
 "BoJack Horseman":["animation", "comedy", "drama"],
 "Gravity Falls":["animation", "adventure", "comedy"],
 "Batman: The Animated Series":["animation", "action", "crime"],
 "Bluey":["animation", "comedy", "family"],
 "Adventure Time":["animation", "adventure", "comedy"],
 "Over the Garden Wall":["animation", "adventure", "fantasy"],
 "12 Angry Men":["drama","mystery","crime"],"3 Idiots":["comedy","drama"],"Akira":["animation","scifi","action"],
 "Alien":["horror","scifi","thriller"],"Amadeus":["drama","biography","history"],"Amélie":["romance","comedy"],
 "Andhadhun":["thriller","crime","mystery"],"Arrival":["scifi","drama","mystery"],"Artificial":["drama","comedy","biography"],
 "Attack on Titan":["animation","action","drama"],"Behemoth!":["drama","musical"],"Better Call Saul":["crime","drama"],
 "Breaking Bad":["crime","drama","thriller"],"Burning":["mystery","drama","thriller"],"Casablanca":["romance","drama","war"],
 "Chernobyl":["drama","history","thriller"],"Children of Blood and Bone":["fantasy","adventure","action"],
 "Chungking Express":["romance","drama","comedy"],"Coco":["animation","family","fantasy"],"Code Geass":["animation","action","scifi"],
 "Cowboy Bebop":["animation","scifi","action"],"Crouching Tiger, Hidden Dragon":["action","adventure","romance"],
 "Dangal":["biography","drama","sport"],"Dark":["scifi","mystery","thriller"],"Death Note":["animation","mystery","thriller"],
 "Decision to Leave":["romance","mystery","crime"],"Drive My Car":["drama","romance"],"Avengers: Doomsday":["action","adventure","scifi"],"Bad Day":["comedy","action"],"Dune: Part Three":["scifi","adventure","action"],
 "Ethos":["drama"],"Farewell My Concubine":["drama","romance","history"],"Fargo":["crime","thriller","comedy"],
 "Fight Club":["drama","thriller"],"Finding Nemo":["animation","adventure","family"],"Forrest Gump":["drama","romance","comedy"],
 "Frieren: Beyond Journey's End":["animation","fantasy","drama"],"Fullmetal Alchemist: Brotherhood":["animation","action","adventure"],
 "Game of Thrones":["drama","fantasy","action"],"Gladiator":["action","drama","history"],"Godzilla Minus One":["scifi","action","drama"],
 "Gone Girl":["thriller","mystery","crime"],"GoodFellas":["crime","drama","biography"],"Grave of the Fireflies":["animation","drama","war"],
 "Head-On":["romance","drama"],"Hero":["action","adventure","history"],"How to Train Your Dragon":["animation","adventure","family"],
 "Hunter x Hunter":["animation","action","adventure"],"I Saw the Devil":["thriller","crime","horror"],
 "Ice Age: Boiling Point":["animation","adventure","comedy"],"Ikiru":["drama"],"In Waves":["animation","romance","drama"],
 "In the Mood for Love":["romance","drama"],"Inception":["scifi","action","thriller"],"Ink":["drama","biography","history"],
 "Inside Out":["animation","family","comedy"],"Interstellar":["scifi","adventure","drama"],"King":["action","thriller","crime"],
 "Kotch":["drama","comedy","family"],"La La Land":["romance","drama","musical"],"Lagaan":["drama","sport","history"],
 "La Bola Negra":["drama","romance","history"],"Laid-Back Camp":["animation","comedy","adventure"],"Last Embrace":["thriller","mystery","romance"],
 "Lawrence of Arabia":["adventure","drama","history"],"Look Back":["animation","drama"],
 "Looking for Mr. Goodbar":["drama","thriller","crime"],"Love & War":["romance","drama","history"],"Love Story":["romance","drama"],
 "Mad Max: Fury Road":["action","adventure","scifi"],"Magnificent Century":["drama","history","romance"],
 "Manchester by the Sea":["drama"],"Memories of Murder":["crime","mystery","thriller"],"Mob Psycho 100":["animation","comedy","action"],
 "Monster":["animation","crime","thriller"],"Mustang":["drama","family"],"Nomadland":["drama","western"],"Oldboy":["thriller","mystery","drama"],
 "Once Upon a Time in America":["crime","drama","history"],"Once Upon a Time in Anatolia":["crime","drama","mystery"],
 "Parasite":["thriller","drama","comedy"],"Paris, Texas":["drama","romance"],"Pather Panchali":["drama","family"],
 "Perfect Blue":["animation","thriller","horror"],"Persona":["crime","mystery","drama"],
 "Princess Mononoke":["animation","fantasy","adventure"],"Prisoners":["crime","thriller","mystery"],
 "Pulp Fiction":["crime","drama"],"RRR":["action","drama","history"],"Raise the Red Lantern":["drama","history","romance"],
 "Ran":["drama","war","history"],"Ray Gunn":["animation","scifi","crime"],"Rashomon":["drama","mystery","crime"],"Ratatouille":["animation","comedy","family"],
 "Resurrection Ertugrul":["history","drama","action"],"Schindler's List":["drama","history","war"],
 "Seven Samurai":["action","drama","adventure"],"Severance":["thriller","scifi","mystery"],
 "Shawshank":["drama","crime"],"Sholay":["action","adventure","crime"],"Shoplifters":["drama","family","crime"],
 "Shrek":["animation","comedy","adventure"],"Soul":["animation","comedy","fantasy"],
 "Spider-Man: Into the Spider-Verse":["animation","action","adventure"],"Spirited Away":["animation","fantasy","adventure"],
 "Spy x Family":["animation","comedy","action"],"Steins;Gate":["animation","scifi","thriller"],
 "Tender Loving Care":["drama"],"Yellow Letters":["drama","thriller","family"],"Sinners":["horror","drama","thriller"],"Sentimental Value":["drama"],"KPop Demon Hunters":["animation","comedy","fantasy"],"One Battle After Another":["action","thriller","drama"],"Hamnet":["drama","history"],"Weapons":["horror","mystery"],"The Pitt":["drama"],"Pluribus":["scifi","drama"],"Hacks":["comedy","drama"],"The Dark Knight":["action","crime","drama"],"The Debut":["comedy","drama","musical"],"The Man with the Bag":["comedy","action","family"],"The Departed":["crime","thriller","drama"],
 "The Godfather":["crime","drama"],"The Godfather Part II":["crime","drama"],"The Grand Budapest Hotel":["comedy","drama"],
 "The Handmaiden":["thriller","romance","mystery"],"The Lion King":["animation","adventure","drama"],
 "The Lord of the Rings: The Fellowship of the Ring":["fantasy","adventure","action"],
 "The Lord of the Rings: The Return of the King":["fantasy","adventure","action"],"The Matrix":["scifi","action"],
 "The Prestige":["mystery","drama","thriller"],"The Rescue":["drama","thriller"],"The Rider":["drama","western"],
 "The Shawshank Redemption":["drama","crime"],"The Silence of the Lambs":["thriller","crime","horror"],
 "The Sopranos":["crime","drama"],"The Wild Pear Tree":["drama","family"],"The Wire":["crime","drama"],
 "The Witch":["horror","drama","mystery"],"Tokyo Story":["drama","family"],"Toy Story":["animation","comedy","adventure"],
 "Train to Busan":["horror","action","thriller"],"True Detective":["crime","mystery","drama"],
 "Tumbbad":["horror","fantasy","drama"],"Up":["animation","adventure","family"],"Uzak":["drama"],
 "Vinland Saga":["animation","action","drama"],"Violent Night 2":["action","comedy","fantasy"],"WALL-E":["animation","scifi","adventure"],
 "Werwulf":["horror","mystery","history"],"Whiplash":["drama","musical"],"Wife and Dog":["thriller","crime","drama"],
 "Winter Sleep":["drama"],"Your Name":["animation","romance","fantasy"],"Zodiac":["crime","mystery","thriller"],
 "The Secret of Kells":["animation","family","fantasy"],"Panic Carefully":["crime","thriller"],"Little Women":["drama","romance"],
 "Paddington 2":["comedy","family","adventure"],"The Intouchables":["comedy","drama","biography"],"Ted Lasso":["comedy","drama","sport"],"Groundhog Day":["comedy","romance","fantasy"],"Dr. Strangelove":["comedy","war"],"Brooklyn Nine-Nine":["comedy","crime"],"Mindhunter":["crime","drama","thriller"],"Nightcrawler":["crime","drama","thriller"],"Shutter Island":["mystery","thriller","drama"],"Pluto":["animation","mystery","scifi"],"Aftersun":["drama"],"Past Lives":["romance","drama"],"Violet Evergarden":["animation","drama","fantasy"],"2001: A Space Odyssey":["scifi","adventure"],"Blade Runner 2049":["scifi","drama","mystery"],"Ex Machina":["scifi","drama","thriller"],"Her":["romance","drama","scifi"],"Mr. Robot":["crime","drama","thriller"],"Ghost in the Shell":["animation","scifi","action"],"Paprika":["animation","fantasy","mystery"],"Eternal Sunshine of the Spotless Mind":["romance","drama","scifi"],"Children of Men":["scifi","thriller","drama"],"Kiki's Delivery Service":["animation","family","fantasy"],"My Neighbor Totoro":["animation","family","fantasy"],"Paterson":["drama","romance","comedy"],"Before Sunrise":["romance","drama"],"The Secret Life of Walter Mitty":["adventure","comedy","drama"],"Chef":["comedy","drama","family"],"Hereditary":["horror","drama","mystery"],"The Thing":["horror","mystery","scifi"],"Get Out":["horror","mystery","thriller"],"Audition":["horror","drama","mystery"],"Cure":["horror","mystery","thriller"],"The Haunting of Hill House":["horror","drama","mystery"],"Portrait of a Lady on Fire":["romance","drama","history"],"Pride & Prejudice":["romance","drama"],"Fruits Basket":["animation","romance","drama"],"Dune":["scifi","adventure","action"],"Master and Commander: The Far Side of the World":["action","adventure","history","war"],"Kingdom of Heaven":["action","adventure","history","war"],
 "أسماء":["drama"],"الأرض":["drama","history"],"الجنة الآن":["drama","thriller"],
 "الفيل الأزرق":["thriller","mystery","horror"],"الكيت كات":["comedy","drama"],"المومياء":["drama","history","mystery"],
 "باب الحديد":["drama","romance","thriller"],"بحب السيما":["drama","comedy","romance"],
 "تراب الماس":["crime","thriller","mystery"],"ذيب":["adventure","drama","war"],"سهر الليالي":["romance","drama","comedy"],
 "على كف عفريت":["drama","thriller","crime"],"عمارة يعقوبيان":["drama","romance"],"عمر":["thriller","drama","romance"],
 "كفرناحوم":["drama","family"],"يد إلهية":["drama","comedy","war"]};
/* English genre names (AniList/TVMaze/iTunes/CSV) -> Arabic label. */
const GENRE_AR_EN={"action":"أكشن","adventure":"مغامرة","animation":"أنيميشن","anime":"أنمي","biography":"سيرة","comedy":"كوميديا","crime":"جريمة","documentary":"وثائقي","drama":"دراما","family":"عائلي","fantasy":"فانتازيا","history":"تاريخي","historical":"تاريخي","horror":"رعب","kids":"عائلي","mecha":"ميكا","music":"موسيقي","musical":"موسيقي","mystery":"غموض","psychological":"نفسي","romance":"رومانسي","sci-fi":"خيال علمي","science fiction":"خيال علمي","scifi":"خيال علمي","slice of life":"حياة يومية","sport":"رياضي","sports":"رياضي","supernatural":"خارق للطبيعة","thriller":"إثارة","war":"حربي","western":"غربي"};
const GENRE_KEYS=Object.fromEntries([...GENRES.map(([k,l])=>[l,k]),...Object.entries(GENRE_AR_EN).map(([en,ar])=>[ar,en.replace(/[^a-z]/g,"")])]);
function genreLabel(g){
  const raw=String(g||"").trim(); if(!raw) return null;
  const byKey=GENRES.find(([k])=>k===raw.toLowerCase()); if(byKey) return byKey[1];
  if(/[\u0600-\u06FF]/.test(raw)) return raw;
  return GENRE_AR_EN[raw.toLowerCase()]||null; // unknown English never shown raw
}
function genresFor(title,src){
  const canon=canonTitle(title);
  const vi=versionIdentity(canon,src?.year);
  let list=vi?vi.genres:(src?.genres?.length?src.genres:GENRE_OF[canon]||null);
  if(!list||!list.length){
    const hit=Object.entries(typeof titleInfoCache!=="undefined"?titleInfoCache:{}).find(([k,v])=>k.startsWith(normTitle(canon)+"|")&&v.genres?.length);
    list=hit?.[1]?.genres||[];
  }
  return [...new Set((list||[]).map(genreLabel).filter(Boolean))].slice(0,3);
}
function genreChips(title,src,plain){
  const gs=genresFor(title,src); if(!gs.length) return `<span class="genre-chips genre-empty" aria-hidden="true"></span>`;
  /* v98 (Ahmad 21:21): a genre chip is a door — tapping «أكشن» /
     «أنيميشن» opens that genre's titles. plain=true only where the
     chip sits inside another button (onboarding favourites). */
  return `<span class="genre-chips" role="group" aria-label="أنواع ${esc(canonTitle(title))}: ${esc(gs.join("، "))}">${gs.map(g=>plain
    ?`<span class="genre-chip">${esc(g)}</span>`
    :`<button type="button" class="genre-chip genre-chip-btn" data-genre="${esc(GENRE_KEYS[g]||g)}" data-genre-label="${esc(g)}" aria-label="عناوين ${esc(g)}">${esc(g)}</button>`).join("")}</span>`;
}
function openGenre(key,label){
  state.genreBrowse={key,label:label||(GENRES.find(([k])=>k===key)||[])[1]||key};
  const d=$("#detail"); if(detailIsOpen(d)) closeDetailDialog(d);
  if(state.view==="genre"){ openView("genre","genre"); return; }
  openView("genre","genre");
}
function genreSection(){
  const g=state.genreBrowse||{key:"action",label:"أكشن"};
  /* Genre door = discovery: taste-ranked titles of this genre only,
     watched / rated / watchlisted / unreleased never shown (Ahmad
     21:16-21:22: anything watched or rated on any platform must not
     come back as a recommendation; similar titles may). */
  const items=nationalShareOrder(personalize(allPoolTuples())
    .filter(r=>genresFor(r.title,r).some(l=>(GENRE_KEYS[l]||l)===g.key)))
    .slice(0,36);
  return `<section class="plain" id="genreBrowse" aria-label="عناوين ${esc(g.label)}">
    <h2>${glueEmoji(esc(g.label)+" 🎬")}</h2>
    <p class="dim">عناوين ${esc(g.label)} مرتبة وفق ذوقك — ما شاهدته أو قيّمته أو في قائمتك لا يظهر هنا.</p>
    ${items.length?`<ul class="sec-grid">${items.map(r=>miniCard({title:r.title,year:r.year,type:r.type,imdb:r.imdb,why:r.why,trailer:true})).join("")}</ul>`
    :`<p class="notice">لا عناوين ${esc(g.label)} جديدة لك الآن — ربما شاهدتها كلها أو هي في قائمتك.</p>`}
  </section>`;
}
const RELEASE_ISO={"Avengers: Doomsday":"2026-12-18","Ray Gunn":"2026-12-18","The Debut":"2026-12-11","Bad Day":"2026-12-11","Violent Night 2":"2026-12-04","La Bola Negra":"2026-12-02","The Man with the Bag":"2026-12-02","Dune: Part Three":"2026-12-18","Behemoth!":"2026-12-04","Tender Loving Care":"2026-12-04","Ink":"2026-12-11","In Waves":"2026-12-11","King":"2026-12-24","Artificial":"2026-12-25","Werwulf":"2026-12-25","Look Back":"2026-12-30","Children of Blood and Bone":"2027-01-15","Love & War":"2027-01-21","The Rescue":"2027-01-29","Ice Age: Boiling Point":"2027-02-05","Wife and Dog":"2027-02-01","Panic Carefully":"2027-04-09"};
function miniCard({title,year,type,imdb,why,venue,hideWatched,trailer,context}){
  /* v138 permanent gate at render: no recommendation surface can
     paint a watched/library title, whatever cache built the row.
     His own want row (context own) and Top4 are intentional. */
  if(context!=="own"&&context!=="top4"&&isExcludedTitle(title,year,type)) return "";
  const tdir=displayDir(title);
  const lib=libByTitle(title,year);
  const inLib=!!lib||inLibraryTitle(title,null,year);
  const watched=isWatchedTitle(title,year);
  const rs=releaseState(title,year,lib||{imdb});
  const released=rs.released;
  const rem=reminderFor(title,rs.year||year);
  const relData=`data-rel-title="${esc(title)}" data-rel-year="${rs.year||year||""}" data-rel-type="${type||"movie"}" data-rel-iso="${rs.iso||""}" data-rel-stage="${rs.stage||""}" data-rel-label="${rs.iso?esc(dateLabelAr(rs.iso)):"موعد غير معلن بعد"}"`;
  const showOrPending=rs.iso?showBtn(title,year,type,dateLabelAr(rs.iso),venue||"cinema"):pendingDateBtn();
  const remindBtn=actBtn(`data-rel-remind="1" ${relData} aria-pressed="${!!rem}"`,"🔔",rem?"مفعّل ✓":"ذكّرني","",rem?"التذكير مفعّل — اضغط لإلغائه":"ذكّرني عند الصدور");
  const removeBtn=lib?actBtn(`data-lib-remove="${lib.id}"`,"🗑","إزالة","lib-remove",`إزالة ${esc(title)} من القائمة`):"";
  /* v111 button logic per place (Ahmad 23:57-23:58): a button must
     make sense WHERE it sits. «ليس لي» only on recommendations he
     did not choose; never on his own watchlist/library/watched.
     «في قائمتك» is a state, shown only outside his own list. */
  let actions;
  if(context==="own"){ /* من قائمة مشاهدتك — his own pick */
    actions=released
      ?`${watchedBtn(title,year,type)}${whereBtn(title,year,type,true)}${removeBtn}`
      :`${remindBtn}${showOrPending}${removeBtn}`;
  }else if(context==="top4"||(inLib&&watched)){
    actions=`${whereBtn(title,year,type)}${watchedBtn(title,year,type,lib)}`;
  }else if(inLib){ /* in his watchlist, shown elsewhere */
    actions=released
      ?`${actBtn("disabled","✓","في قائمتك")}${watchedBtn(title,year,type)}${whereBtn(title,year,type,true)}`
      :`${actBtn("disabled","✓","في قائمتك")}${remindBtn}${showOrPending}`;
  }else if(!released){ /* unreleased suggestion */
    actions=`${actBtn(`data-mini-add="${esc(title)}" data-mini-year="${year||""}" data-mini-type="${type}"`,"➕","أضفه","btn-accent")}${remindBtn}${showOrPending}`;
  }else{ /* recommendation / discovery / section — not his yet */
    actions=`${actBtn(`data-mini-add="${esc(title)}" data-mini-year="${year||""}" data-mini-type="${type}"`,"➕","أضفه","btn-accent")}${hideWatched?"":watchedBtn(title,year,type)}${whereBtn(title,year,type,true)}${actBtn(`data-not-for-me="${esc(title)}"`,"🚫","ليس لي","",`ليس لي: ${esc(title)}`)}`;
  }
  return `<li class="mini" data-rec-context="${context||"rec"}" data-card-title="${esc(title)}" data-card-year="${year||""}" data-card-type="${type||"movie"}">
    <button type="button" class="mini-poster" data-open-title="${esc(title)}" data-open-year="${year||""}" data-open-type="${type||"movie"}" aria-label="صفحة ${esc(title)}" style="border:0;padding:0;cursor:pointer;background:linear-gradient(165deg,${hue(title)},#120e1a 135%)">
      <span class="mini-fall font-display" dir="${tdir}" style="font-size:14px">${titleHtml(displayTitle(title))}</span>
      ${posterImg(title,"pimg",{...(lib||{}),year,type,poster:lib?.poster||null})}${isWatchedTitle(title,year)?`<span class="watched-badge">${actIcon("eye")}شاهدته</span>`:""}
    </button>
    <button type="button" class="mini-title" dir="${tdir}" data-open-title="${esc(title)}" data-open-year="${year||""}" data-open-type="${type||"movie"}" style="background:none;border:0;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:0">${titleHtml(displayTitle(title))}</button>
    <span class="mini-meta">${TYPE_AR[type]||""}${year?` · <span dir="ltr">${year}</span>`:""}${venue==="streaming"?" · 📺 بثّ":venue==="cinema"?" · 🎟️ سينما":""}</span>
    ${genreChips(title,{year,type})}
    ${ratingsRow(title,imdb,year)}
    ${myRatingBox(title,year)}
    ${(context==="own"||context==="top4")?cardSynopsisHtml(title,year,type):`<span class="mini-why" dir="rtl">${whyHtml(why||"")}</span>`}
    <span class="mini-actions">${actions}</span></li>`;
}
function discoveryPool(){
  const all=Object.values(REC_POOL).flat();
  const seen=new Map();
  all.forEach(([title,year,type,score,why])=>{ if(!seen.has(title)) seen.set(title,{title,year,type,score,why,imdb:metaFor(title).imdb}); });
  return [...seen.values()].filter(x=>!state.notForMe.includes(x.title.toLowerCase())&&!isExcludedTitle(x.title,x.year,x.type,x)&&isReleasedTitle(x.title,x.year));
}
/* v178 (Ahmad 20:16-20:18): one category language everywhere —
   الكل / أفلام / مسلسلات / أنمي. «أنمي» is not only type:"anime"
   (Japanese): it is every animated work, Japanese AND world,
   films AND series mixed by taste. An animated film still belongs
   in «أفلام» and an animated series in «مسلسلات» — the chips are
   filters, not sealed boxes. */
const CATEGORY_OPTIONS=[["all","الكل"],["movie","أفلام"],["series","مسلسلات"],["anime","أنمي"]];
let _animPoolMap=null;
function animationPoolEntry(x){
  try{
    if(!_animPoolMap){ _animPoolMap=new Map();
      (typeof ANIMATION_POOL!=="undefined"?ANIMATION_POOL:[]).forEach(([t,y,ty,cat,why,kind])=>{
        const e={title:t,year:y,type:ty,cat,kind:kind||(ty==="series"?"series":ty==="movie"?"movie":null)};
        _animPoolMap.set(normTitle(t)+"|"+y,e);
        if(!_animPoolMap.has(normTitle(t))) _animPoolMap.set(normTitle(t),e);
      }); }
    if(x?.year) return _animPoolMap.get(normTitle(x.title)+"|"+x.year)||null;
    return _animPoolMap.get(normTitle(x?.title))||null;
  }catch{ return null; }
}
function workGenreKeys(x){
  const vi=(typeof versionIdentity==="function")?versionIdentity(x?.title,x?.year):null;
  const raw=vi?vi.genres:[...(x?.genres||[]),...((typeof GENRE_OF!=="undefined"&&GENRE_OF[canonTitle(x?.title)])||[])];
  return raw.map(g=>String(g||"").trim().toLowerCase());
}
function isAnimatedWork(x){
  if(!x||!x.title) return false;
  const vi=(typeof versionIdentity==="function")?versionIdentity(x.title,x.year):null;
  if(vi) return (vi.genres||[]).some(g=>/animation|anime/i.test(g));
  if(x.type==="anime"||x.chart==="anime"||animationPoolEntry(x)) return true;
  const cat=(typeof categoryOf==="function")?categoryOf(x.title):null;
  if(cat==="anime-japanese"||cat==="animation-world") return true;
  if(workGenreKeys(x).some(g=>g==="animation"||g==="anime"||g==="أنيميشن"||g==="أنمي")) return true;
  /* news/headlines carry no work type: only an explicit animation
     word in the headline itself may classify them. */
  if(x.link||x._headline||x.source)
    return /\b(anime|animation|animated)\b|أنمي|أنيميشن/i.test(`${x.title||""} ${x.titleAr||""} ${x.summary||""}`);
  return false;
}
function workKind(x,contextKind){
  if(!x) return null;
  const explicit=String(x.kind||"").toLowerCase();
  if(explicit==="movie"||explicit==="film") return "movie";
  if(explicit==="series"||explicit==="tv"||explicit==="show") return "series";
  const format=String(x.format||"").toUpperCase();
  if(format==="MOVIE") return "movie";
  if(format==="TV"||format==="TV_SHORT") return "series";
  if(x.chart==="movie"||x.chart==="series") return x.chart;
  if(x.type==="movie"||x.type==="series") return x.type;
  const pool=animationPoolEntry(x); if(pool?.kind) return pool.kind;
  if(x.seasons||x.episodes||x.progress||(x.watchedEpisodes||[]).length) return "series";
  if(contextKind==="boxoffice"||contextKind==="onday") return "movie";
  if(x.link||x._headline||x.source){
    const text=`${x.title||""} ${x.titleAr||""} ${x.summary||""}`;
    if(/\b(film|movie) series\b/i.test(text)) return "movie";
    if(/\b(season|episode|series|tv show|television)\b|مسلسل|موسم|حلقة/i.test(text)) return "series";
    if(/\b(film|movie|cinema|theatrical)\b|فيلم|سينما/i.test(text)) return "movie";
  }
  return null;
}
function categoryPass(x,category,contextKind){
  const cat=category||"all";
  if(cat==="all") return true;
  if(cat==="anime") return isAnimatedWork(x);
  return workKind(x,contextKind)===cat;
}
function animationOrigin(x){
  const pool=animationPoolEntry(x);
  if(pool?.cat) return pool.cat;
  const cat=(typeof categoryOf==="function")?categoryOf(x?.title):null;
  if(cat==="anime-japanese") return "japanese";
  if(cat==="animation-world") return "world";
  return x?.type==="anime"||x?.chart==="anime"?"anime":"world";
}
/* Anime is a MIX, never a wall of films or of series: round-robin
   animated film / animated series × Japanese / world, taste order
   preserved inside every bucket. */
function mixAnimeOrder(items){
  const buckets=new Map();
  (items||[]).forEach((x,i)=>{
    const key=(workKind(x)||"unknown")+"|"+animationOrigin(x);
    if(!buckets.has(key)) buckets.set(key,{items:[],first:i,score:Number(x.score)||0});
    buckets.get(key).items.push(x);
  });
  const ordered=[...buckets.values()].sort((a,b)=>(b.score-a.score)||(a.first-b.first));
  const out=[]; let progressed=true;
  while(progressed){ progressed=false;
    for(const b of ordered){ if(b.items.length){ out.push(b.items.shift()); progressed=true; } } }
  return out;
}
/* v157: plain-language summary of the active discovery filters,
   shown under the chips so combining is visible, never guessed.
   «الكل» = all types only; the rating toggle ANDs with the type. */
const DISC_TYPE_AR={all:"كل الأنواع",movie:"أفلام فقط",series:"مسلسلات فقط",anime:"أنمي وأنيميشن فقط — ياباني وعالمي، أفلامًا ومسلسلات"};
function discSummaryText(f){
  const parts=[DISC_TYPE_AR[f.type]||DISC_TYPE_AR.all];
  if(f.minRating) parts.push(`تقييم IMDb ${f.minRating} فأكثر`);
  return parts.join(" · ");
}
function discPass(x,categoryOverride){
  const f=state.discFilter;
  const category=categoryOverride===undefined?f.type:categoryOverride;
  if(!categoryPass(x,category)) return false;
  if(f.minRating&&(!x.imdb||x.imdb<f.minRating)) return false;
  if(isWatchedTitle(x.title,x.year,x)) return false; // watched never recommended, filter or not
  if(inLibraryTitle(x.title,x,x.year)&&!x._ownWant) return false; // v94: watchlist titles are not "recommendations" either (own want row opts in)
  if(!isReleasedTitle(x.title,x.year,x)) return false; // v90: unreleased never recommended
  return true;
}

/* v34 قادم قريبًا «قادم قريبًا» + release reminders.
   Dates/posters are the verified UPDATES snapshot (best-poster rule,
   w342 fast cards). Adding a title (or tapping 🔔) persists a reminder:
   on/after release the app shows an in-app banner + badge on open and,
   only if the user granted Notification permission, a local
   Notification. Honest limit: true web push while the app is closed
   needs a push backend, which a static site does not have — so the
   check runs on open/visibility return, never claimed otherwise. */
const daysUntil=iso=>{ if(!iso) return null;
  const today=new Date(); today.setHours(0,0,0,0);
  const d=new Date(iso+"T00:00:00"); if(isNaN(d)) return null;
  return Math.round((d-today)/86400000); };
const countdownAr=iso=>{ const n=daysUntil(iso);
  if(n===null) return "";
  if(n<0) return "صدر بالفعل 🎉";
  if(n===0) return "يصدر اليوم 🎉";
  if(n===1) return "غدًا 🎬";
  if(n===2) return "بعد يومين";
  return `بعد ${n} يومًا`; };
const reminderFor=(title,year)=>{
  const arr=(state.reminders||[]).filter(r=>normTitle(r.title)===normTitle(title));
  if(!year) return arr[0]||null;
  return arr.find(r=>r.year&&Math.abs(Number(r.year)-Number(year))<=1)||arr.find(r=>!r.year)||null;
};
function removeReminder(title,year){
  const r=reminderFor(title,year); if(!r) return null;
  state.reminders=(state.reminders||[]).filter(x=>x!==r);
  return r;
}
/* v170: a reminder with NO announced date is a real saved
   reminder («pending»), not a dead-end toast. It upgrades itself
   when the releases feed / title-info announces a date, and fires
   when positive release evidence arrives. */
function upgradePendingReminders(){
  let changed=false;
  for(const r of state.reminders||[]){
    const rs=releaseState(r.title,r.year);
    if(rs.year&&!r.year){ r.year=rs.year; changed=true; }
    if(rs.stage&&r.stage!==rs.stage){ r.stage=rs.stage; changed=true; }
    if(rs.iso&&r.iso!==rs.iso){
      r.iso=rs.iso; r.dateLabel=dateLabelAr(rs.iso);
      if(rs.iso>new Date().toISOString().slice(0,10)) r.notifiedAt=null;
      changed=true;
    }
  }
  if(changed) save();
  return changed;
}
function dueReminders(){
  upgradePendingReminders();
  return (state.reminders||[]).filter(r=>!r.notifiedAt
    &&((daysUntil(r.iso)!==null&&daysUntil(r.iso)<=0)
      ||(!r.iso&&releaseState(r.title,r.year).released)));
}
async function requestNotifyPermission(){
  try{ if(typeof Notification!=="undefined"&&Notification.permission==="default") await Notification.requestPermission(); }catch{}
}
function checkReleaseReminders(){
  const due=dueReminders(); if(!due.length) return;
  due.forEach(r=>{
    r.notifiedAt=new Date().toISOString();
    if(typeof Notification!=="undefined"&&Notification.permission==="granted"){
      try{ new Notification("صدر الآن 🎬 — MMZ",{body:`«${r.title}» صدر${r.iso?` (${r.dateLabel||dateLabelAr(r.iso)})`:""}. افتح MMZ لمعرفة أين تشاهده.`,icon:"icon-192.png",tag:"mmz-release-"+normTitle(r.title)}); }catch{}
    }
  });
  save();
  notify(`🎉 صدر الآن: ${due.map(r=>"«"+r.title+"»").join(" و")} — اضغط لفتح ${due.length===1?"صفحته":"الإصدارات"} ومعرفة أين تشاهده.`,
    due.length===1
      ?{label:"افتح صفحته",run:()=>openDetail(state.movies.find(m=>normTitle(m.title)===normTitle(due[0].title)&&(m.year||null)===(due[0].year||null))||{id:"temp-"+due[0].title,title:due[0].title,year:due[0].year||null,type:due[0].type||"movie",status:null,rating:null,_temp:true})}
      :{label:"افتح الإصدارات",run:()=>openViewAll("comingAll","صدر حديثًا وقادم قريبًا 🎬")});
}
function setReminder(title,year,type,iso,dateLabel,stage){
  title=canonTitle(title);
  let r=reminderFor(title,year);
  if(!r){ r={title,year:year||null,type:type||"movie",iso:iso||null,
      dateLabel:dateLabel||(iso?dateLabelAr(iso):"موعد غير معلن بعد"),stage:stage||null,
      createdAt:new Date().toISOString(),notifiedAt:null};
    state.reminders.unshift(r); }
  else {
    if(year&&!r.year) r.year=year;
    if(type) r.type=type;
    if(iso){ if(r.iso!==iso&&iso>new Date().toISOString().slice(0,10)) r.notifiedAt=null;
      r.iso=iso; r.dateLabel=dateLabel||dateLabelAr(iso); }
    else if(!r.iso) r.dateLabel=dateLabel||"موعد غير معلن بعد";
    if(stage) r.stage=stage;
  }
  save(); return r;
}
/* v162 (Ahmad 14:24): notify when a watched/followed work gets a
   sequel, a new season, or a new episode. Sources are the site's
   own self-updating releases feed (sequel = franchise title in
   recent/upcoming; new season = same series/anime title there)
   plus aired episodes beyond the user's progress in episode data.
   Each alert fires once (persisted), future ones also become
   reminders. Honest limit as with release reminders: checked on
   open/return/refresh, local Notification only if granted — no
   push backend on a static site. */
let installmentCheckBusy=false;
async function checkNewInstallments(){
  if(installmentCheckBusy) return; installmentCheckBusy=true;
  try{
    const lib=(state.movies||[]).filter(m=>m&&(m.status==="watched"||m.aniStatus==="watching"||m.aniStatus==="rewatching"||(m.progress&&(m.progress.episode>0||m.progress.season>1))||(m.watchedEpisodes||[]).length>0));
    if(!lib.length) return;
    /* refresh episode data for a few followed series (24h cache
       inside fetchEpisodes keeps this cheap) */
    const followed=lib.filter(m=>m.type!=="movie").slice(0,5);
    if(followed.length&&typeof fetchEpisodes==="function")
      await Promise.allSettled(followed.map(m=>fetchEpisodes(m)));
    const seen=new Set(store.get("installment-alerts",[]));
    const alerts=[];
    const baseOf=t=>normTitle(t).replace(/\b(part|chapter|season|volume|vol)\b.*$/,"").trim();
    for(const x of releasesItems()){
      if(!x?.title) continue;
      for(const m of lib){
        const same=normTitle(x.title)===normTitle(m.title);
        const base=baseOf(m.title);
        const sequel=!same&&m.type==="movie"&&base.length>=4&&(normTitle(x.title).startsWith(base+" ")||normTitle(x.title).startsWith(base+":"));
        if(!same&&!sequel) continue;
        if(same&&m.type==="movie") continue;
        if(sequel&&isWatchedTitle(x.title,x.year,x)) continue;
        const kind=sequel?"جزء جديد":(x.type==="anime"?"موسم جديد من أنمي تتابعه":"موسم جديد");
        const key=normTitle(x.title)+"|"+(x.iso||x.year||"")+"|"+kind;
        if(seen.has(key)) break;
        seen.add(key);
        alerts.push({title:x.title,kind,iso:x.iso||null,dateLabel:x.dateLabel||(x.iso?dateLabelAr(x.iso):null),from:m.title});
        if(x.iso&&daysUntil(x.iso)>0) setReminder(x.title,x.year,x.type,x.iso,x.dateLabel);
        break;
      }
    }
    const today=new Date().toISOString().slice(0,10);
    for(const m of lib.filter(m=>m.type!=="movie")){
      const data=episodesCache[infoKey({...m,title:canonTitle(m.title)})]?.data;
      if(!data?.seasons) continue;
      const watched=watchedEpSet(m,data);
      for(const sn of data.seasons) for(const e of sn.episodes){
        if(!e.airDate||e.airDate>today||watched.has(epKey(sn.season,e.episode))) continue;
        if((Date.parse(today)-Date.parse(e.airDate))/864e5>45) continue; /* recent only, no backlog spam */
        const key="ep|"+normTitle(m.title)+"|"+sn.season+"-"+e.episode;
        if(seen.has(key)) continue;
        seen.add(key);
        alerts.push({title:m.title,kind:`حلقة جديدة — موسم ${sn.season} · حلقة ${e.episode}`,iso:e.airDate,dateLabel:dateLabelAr(e.airDate),from:m.title});
      }
    }
    store.set("installment-alerts",[...seen].slice(-300));
    if(alerts.length){
      const shown=alerts.slice(0,3);
      if(typeof Notification!=="undefined"&&Notification.permission==="granted")
        shown.forEach(a=>{ try{ new Notification("🔔 "+a.kind+" — MMZ",{body:`«${a.title}»${a.dateLabel?" · "+a.dateLabel:""}`,icon:"icon-192.png",tag:"mmz-inst-"+normTitle(a.title)}); }catch{} });
      notify(`🔔 ${shown.map(a=>`${a.kind}: «${a.title}»${a.iso?(daysUntil(a.iso)>0?" — يصدر "+(a.dateLabel||a.iso):" — صدر "+(a.dateLabel||a.iso)):""}`).join(" · ")}${alerts.length>3?` · و${alerts.length-3} غيرها`:""} في «صدر حديثًا وقادم».`,
        {label:"افتح الإصدارات",run:()=>openViewAll("comingAll","صدر حديثًا وقادم قريبًا 🎬")});
    }
  }catch(e){ mmzDiag("installments",e); }
  finally{ installmentCheckBusy=false; }
}
async function addComingSoon(u){
  const wasInPlace=inPlaceAction();
  const title=Array.isArray(u)?u[0]:u.title, dateLabel=Array.isArray(u)?u[1]:u.dateLabel,
        year=Array.isArray(u)?u[4]:u.year, type=Array.isArray(u)?"movie":(u.type||"movie");
  const iso=(Array.isArray(u)?RELEASE_ISO[title]:u.iso)||RELEASE_ISO[title]||releaseIsoFor(title);
  const meta=Array.isArray(u)?{releaseDate:iso,stage:u[7]||null}
    :{releaseDate:iso,stage:u.stage||null,originalTitle:u.originalTitle||null,genres:u.genres||null,imdbId:u.imdbId||null,poster:u.poster||null};
  const m=addMovie(title,year,type,"want",null,Array.isArray(u)?null:(u.poster||null),meta);
  if(m&&iso&&!m.releaseDate){ m.releaseDate=iso; }
  setReminder(title,m?.year||year,type,iso,iso?(dateLabel||dateLabelAr(iso)):"موعد غير معلن بعد",meta.stage);
  await requestNotifyPermission();
  commitSave(); if(!wasInPlace) render(); else updateStatsInPlace();
  notify(iso
    ?`🔔 أُضيف «${title}» لقائمتك، وسننبّهك عند صدوره (${dateLabel||dateLabelAr(iso)}) — تنبيه داخل التطبيق عند الفتح${typeof Notification!=="undefined"&&Notification.permission==="granted"?" وإشعار على جهازك":""}.`
    :`🔔 أُضيف «${title}» لقائمتك وفعّلنا تذكيره — موعد صدوره غير معلن بعد، وسننبّهك حين يُعلن الموعد ويقترب.`,
    {label:"افتح تقويمك",run:()=>openView("calendar","calendar")});
}
/* v110 (Ahmad 23:50-23:51): «الموقع لوحده دايما بيدور على آخر
   المستجدات والمنتظر والأخبار» — the SITE keeps this section
   current by itself. On open/return (background, idle, never
   blocking first paint) it asks the MMZ proxy /releases (IMDb
   comingSoon MOVIE+TV anticipated order + most-popular charts
   last-45-days + AniList anticipated anime; stage = IMDb
   productionStatus) and merges over the embedded verified seed.
   Client cache 6h with «آخر تحديث»; offline/failure = cached or
   embedded list, honestly labelled. Classification is by date vs
   today, so titles move صدر حديثًا/قادم/ما زال في الإنتاج alone. */
const MONTHS_AR=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const dateLabelAr=iso=>{ if(!iso) return "موعد غير معلن بعد";
  const [y,m,d]=iso.split("-").map(Number);
  return d&&m?`${d} ${MONTHS_AR[m-1]} ${y}`:`${MONTHS_AR[(m||1)-1]} ${y}`; };
function releasesItems(){
  const map=new Map();
  UPDATES.forEach((u,i)=>map.set(normTitle(u[0]),{
    title:u[0],dateLabel:u[1],kind:u[2],why:u[3],year:u[4],venue:u[6]||"cinema",
    stage:u[7]||null,iso:RELEASE_ISO[u[0]]||null,type:"movie",poster:null,genres:null,
    anticipation:60+i,embedded:true}));
  const auto=[...(state.releasesCache?.recent||[]),...(state.releasesCache?.upcoming||[])];
  for(const a of auto){ if(!a?.title) continue;
    const k=normTitle(a.title), prev=map.get(k);
    map.set(k,{...(prev||{}),title:a.title,originalTitle:a.originalTitle||prev?.originalTitle||null,
      year:(a.releaseDate?Number(a.releaseDate.slice(0,4)):null)||a.year||prev?.year||null,
      type:a.type||prev?.type||"movie",format:a.format||prev?.format||null,iso:a.releaseDate||prev?.iso||null,
      dateLabel:a.releaseDate?dateLabelAr(a.releaseDate):(prev?.dateLabel||"موعد غير معلن بعد"),
      venue:a.venue||prev?.venue||"cinema",
      stage:a.stage||prev?.stage||null,poster:a.poster||prev?.poster||null,
      genres:a.genres?.length?a.genres:(prev?.genres||null),
      plot:a.plot||prev?.plot||null,why:prev?.why||a.whyAr||null,
      imdbRating:a.imdbRating??prev?.imdbRating??null,
      anticipation:a.anticipation??prev?.anticipation??90,imdbId:a.imdbId||prev?.imdbId||null,embedded:!!prev?.embedded});
  }
  return [...map.values()];
}
function releaseIsoFor(title){
  const hit=releasesItems().find(x=>normTitle(x.title)===normTitle(title));
  return hit?.iso||null;
}
let releasesRefreshing=false;
async function refreshReleases(manual){
  if(releasesRefreshing) return;
  const cache=state.releasesCache;
  if(!manual&&cache?.fetchedAt&&Date.now()-cache.fetchedAt<30*60*1000) return;
  if(typeof navigator!=="undefined"&&navigator.onLine===false) return;
  releasesRefreshing=true;
  try{
    const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
    const j=await fetchProxyJson(base+"/releases",20000);
    if(!j?.ok||(!j.recent?.length&&!j.upcoming?.length)) throw new Error("empty");
    /* keep already-translated card lines across refreshes */
    const oldWhy={}; [...(cache?.recent||[]),...(cache?.upcoming||[])].forEach(x=>{ if(x.whyAr) oldWhy[normTitle(x.title)]=x.whyAr; });
    [...j.recent,...j.upcoming].forEach(x=>{ if(oldWhy[normTitle(x.title)]) x.whyAr=oldWhy[normTitle(x.title)]; });
    state.releasesCache={fetchedAt:Date.now(),updatedAt:j.updatedAt||new Date().toISOString(),
      recent:j.recent,upcoming:j.upcoming};
    store.set("releases-cache",state.releasesCache); repaintTrendingBuzz();
    _releaseIndexCache=null; upgradePendingReminders(); checkReleaseReminders();
    checkNewInstallments(); /* v162 sequel/season alerts on fresh feed */
    /* posters/genres from the source paint instantly on next build */
    [...j.recent,...j.upcoming].forEach(x=>{ if(x.poster&&posterAllowed(x.title,x.poster,x)&&!posterCache[x.title]) posterCache[x.title]=x.poster; });
    schedulePosterCacheSave();
    const ae=document.activeElement;
    if(!state.drawer&&!state.view&&!detailIsOpen(document.querySelector("#detail"))
       &&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)))
      refreshSectionById("coming",comingSoonSection);
    
    translateReleaseWhys(); scheduleRtLb(300); /* v123: new feed titles enter ratings queue at once */
  }catch{ scheduleAutoRetry("releases"); }
  finally{ releasesRefreshing=false; }
}
/* Arabic one-liners for auto titles: translate the verified plot in
   the background (idle, few at a time), cache on the item; until
   then the card shows an honest Arabic genre/stage line. */
let relWhyBusy=false;
async function translateReleaseWhys(){
  if(relWhyBusy||!state.releasesCache) return; relWhyBusy=true;
  try{
    const items=[...(state.releasesCache.recent||[]),...(state.releasesCache.upcoming||[])]
      .filter(x=>x.plot&&!x.whyAr&&!UPDATES.some(u=>normTitle(u[0])===normTitle(x.title))).slice(0,18);
    let changed=false;
    for(const x of items){ const tr=await translateAr(String(x.plot).slice(0,280)).catch(()=>null);
      if(tr){ x.whyAr=tr; changed=true; } }
    if(changed){ store.set("releases-cache",state.releasesCache);
      const ae=document.activeElement;
      if(!state.drawer&&!state.view&&!detailIsOpen(document.querySelector("#detail"))
         &&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)))
        refreshSectionById("coming",comingSoonSection); }
  }catch{} finally{ relWhyBusy=false; }
}
/* v163: release card shared by home groups + «عرض الكل» page. */
function releaseVenue(x){ return x.venue||"cinema"; }
function releaseStatusBadge(x){
  switch(x.stage){
    case "finished": case "released": return "⏳ قادم قريبًا";
    case "filming": return "🎬 لم يصدر بعد — جارٍ التصوير";
    case "post": return "🎬 لم يصدر بعد — ما بعد الإنتاج";
    case "pre": return "🎬 لم يصدر بعد — لم يبدأ تصويره";
    default: return "🎬 لم يصدر بعد";
  } }
function releaseWhy(x){
  if(x.why) return x.why;
  const gs=(x.genres||[]).map(genreLabel).filter(Boolean).slice(0,2);
  return `${gs.length?gs.join(" و")+" — ":""}${x.stage==="post"?"في ما بعد الإنتاج الآن.":x.stage==="filming"?"جارٍ تصويره الآن.":x.stage==="pre"?"لم يبدأ تصويره بعد.":"من أكثر العناوين انتظارًا الآن."}`;
}
function releaseCard(x,isNew){
  const inLib=inLibraryTitle(x.title,x,x.year);
  const rs=releaseState(x.title,x.year,x);
  isNew=!!isNew&&rs.released;
  const rem=reminderFor(x.title,rs.year||x.year);
  const relData=`data-rel-title="${esc(x.title)}" data-rel-year="${rs.year||x.year||""}" data-rel-type="${x.type||"movie"}" data-rel-iso="${rs.iso||x.iso||""}" data-rel-stage="${rs.stage||x.stage||""}" data-rel-label="${esc(x.dateLabel||(rs.iso?dateLabelAr(rs.iso):"موعد غير معلن بعد"))}"`;
  return `<li class="mini" data-rec-context="release" data-card-title="${esc(x.title)}" data-card-year="${x.year||""}" data-card-type="${x.type||"movie"}">
    <button type="button" class="mini-poster" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="${x.type||"movie"}" aria-label="صفحة ${esc(x.title)} والإعلان" style="border:0;padding:0;cursor:pointer;background:linear-gradient(165deg,${hue(x.title)},#120e1a 135%)">
      ${x.poster||posterFor(x.title)?`<span class="mini-fall font-display" dir="ltr" style="font-size:14px">${titleHtml(x.title)}</span>`:'<span class="mini-noposter-cover"><span aria-hidden="true">🎬</span><span>لم يُنشر ملصق رسمي بعد</span></span>'}
      ${posterImg(x.title,"pimg",{year:x.year,type:x.type,poster:x.poster||null})}
    </button>
    <button type="button" class="mini-title" dir="ltr" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="${x.type||"movie"}" style="background:none;border:0;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:0">${titleHtml(x.title)}</button>
    <span class="mini-meta">${TYPE_AR[x.type]||"فيلم"} · ${releaseVenue(x)==="streaming"?"📺 بثّ":"🎟️ سينما"}${x.year?` · <span dir="ltr">${x.year}</span>`:""}</span>
    ${x.originalTitle&&x.originalTitle!==x.title?`<span class="mini-meta mini-orig" dir="ltr">${esc(x.originalTitle)}</span>`:""}
    ${genreChips(x.title,x)}
    <button type="button" class="badge match badge-link" data-view-all="${isNew?"coming-released":"comingAll"}" data-view-all-title="صدر حديثًا وقادم قريبًا" aria-label="افتح الإصدارات">${isNew?"🆕 صدر حديثًا":releaseStatusBadge(x)}</button>
    <span class="badge date-badge">📅 ${esc(x.dateLabel||dateLabelAr(x.iso))}${isNew||!x.iso?"":" · "+countdownAr(x.iso)}</span>
    ${ratingsRow(x.title,x.imdbRating??null,x.year)}
    ${myRatingBox(x.title,x.year)}
    <span class="mini-why" dir="rtl">${whyHtml(releaseWhy(x))}</span>
    <span class="mini-actions">
      ${inLib?actBtn("disabled","✓","في قائمتك"):actBtn(`data-rel-add="1" ${relData}`,"➕","أضفه","btn-accent",`أضفه لقائمتي: ${esc(x.title)}`)}
      ${isNew?watchedBtn(x.title,x.year,x.type||"movie"):actBtn(`data-rel-remind="1" ${relData} aria-pressed="${!!rem}"`,"🔔",rem?"مفعّل ✓":"ذكّرني","",rem?"التذكير مفعّل — اضغط لإلغائه":"ذكّرني عند الصدور")}
      ${isNew?whereBtn(x.title,x.year,x.type||"movie"):(rs.iso||x.iso)?showBtn(x.title,x.year,x.type||"movie",x.dateLabel,releaseVenue(x)):pendingDateBtn()}
    </span></li>`;}
function comingSoonSection(){
  const venueOf=x=>x.venue||"cinema";
  const statusBadge=x=>{
    switch(x.stage){
      case "finished": case "released": return "⏳ قادم قريبًا";
      case "filming": return "🎬 لم يصدر بعد — جارٍ التصوير";
      case "post": return "🎬 لم يصدر بعد — ما بعد الإنتاج";
      case "pre": return "🎬 لم يصدر بعد — لم يبدأ تصويره";
      default: return "🎬 لم يصدر بعد";
    }};
  const all=releasesItems()
    .filter(x=>!isWatchedTitle(x.title,x.year,x))
    .filter(x=>state.updFilter==="all"||venueOf(x)===state.updFilter);
  const released=all.filter(x=>{const n=daysUntil(x.iso);return n!==null?n<=0:(x.kind==="recent"||x.stage==="released");})
    .sort((a,b)=>String(b.iso||"").localeCompare(String(a.iso||""))).slice(0,18);
  const notYet=all.filter(x=>!released.includes(x))
    .sort((a,b)=>(a.anticipation||90)-(b.anticipation||90)||String(a.iso||"9999").localeCompare(String(b.iso||"9999")));
  const finished=notYet.filter(x=>x.stage==="finished"||x.stage==="released").slice(0,24);
  const inProduction=notYet.filter(x=>x.stage!=="finished"&&x.stage!=="released").slice(0,24);
  if(!released.length&&!notYet.length) return "";
  const due=dueReminders();
  const rems=[...(state.reminders||[])].sort((a,b)=>String(a.iso||"9999").localeCompare(String(b.iso||"9999")));
  const remBanner=rems.length===1
    ?`<button type="button" class="badge match rem-banner" data-view="calendar" aria-label="تذكيرك: ${esc(rems[0].title)} — افتح تقويمك لإدارته">🔔 تذكير: <bdi dir="ltr">${esc(rems[0].title)}</bdi> · ${esc(rems[0].dateLabel||dateLabelAr(rems[0].iso))} · ${countdownAr(rems[0].iso)}</button>`
    :rems.length?`<button type="button" class="badge match rem-banner" data-view="calendar" aria-label="تذكيراتك (${rems.length}) — افتح تقويمك">🔔 ${rems.length} تذكير: ${rems.slice(0,3).map(r=>`<bdi dir="ltr">${esc(r.title)}</bdi>`).join(" · ")}${rems.length>3?" …":""} — افتح تقويمك</button>`:"";
  const grp=(key,items,isNew,title)=>items.length?`<div class="row-head"><h3 class="row-title">${glueEmoji(title)} (${items.length})</h3>${viewAllBtn(key,title)}</div><ul class="hrow">${items.map(x=>releaseCard(x,isNew)).join("")}</ul>`:"";
  const upd=state.releasesCache?.fetchedAt
    ?`آخر تحديث: ${new Date(state.releasesCache.fetchedAt).toLocaleString("ar-EG-u-nu-latn",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"})}`
    :"يُحدَّث تلقائيًا عند الفتح";
  return `<section class="plain" id="coming" aria-label="صدر حديثًا وقادم قريبًا">
    <div class="sec-head"><h2>صدر حديثًا وقادم قريبًا 🎬${due.length?` <button type="button" class="badge match badge-link" data-view-all="coming-released" data-view-all-title="صدر حديثًا" aria-label="افتح ما صدر حديثًا">🎉 ${due.length} صدر الآن</button>`:""}</h2>${viewAllBtn("comingAll","صدر حديثًا وقادم قريبًا 🎬")}</div>
    ${remBanner}
    <div class="filters" role="group" aria-label="فلتر الجديد والقادم" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[["all","الكل"],["cinema","سينما"],["streaming","بثّ"]].map(([k,l])=>`<button type="button" class="chip ${state.updFilter===k?"on":""}" data-upd-filter="${k}" aria-pressed="${state.updFilter===k}">${l}</button>`).join("")}</div>
    <p class="dim releases-note">يُحدَّث تلقائيًا من IMDb وAniList (${upd})، وقد تتغير التواريخ. «ذكّرني» أو «أضفه» يفعّل التذكير. 🆕 صدر · ⏳ قادم قريبًا · 🎬 ما زال في الإنتاج.</p>
    ${due.length?`<button type="button" class="notice notice-action" data-view="calendar" aria-label="صدر الآن من قائمتك — افتح تقويمك">🎉 صدر الآن من قائمتك: ${due.map(r=>`<b dir="ltr">${esc(r.title)}</b>`).join(" · ")} — افتح تقويمك ←</button>`:""}
    ${grp("coming-released",released,true,"🆕 صدر حديثًا")}
    ${grp("coming-finished",finished,false,"⏳ قادم قريبًا")}
    ${grp("coming-production",inProduction,false,"🎬 لم يصدر بعد — ما زال في الإنتاج")}
  </section>`;
}

/* ===== v164 (Ahmad 14:34): «الموقع أول ما يشم خبر فيلم جديد…
   بدأ تصوير أو post production… وsection trailers اللي نزلت
   النهاردة». The site sniffs by itself: /news (publisher RSS,
   strict categories, rumours excluded) refreshed on open/return
   every 30 min + manual, merged with IMDb-confirmed filming /
   post-production stages from /releases. Every card carries its
   source + real publication date; a stage card is labelled a
   confirmed status, never dressed up as today's event. */
const NEWS_CAT={trailer:"▶️ وصل للتو",filming:"🎬 خلف الكاميرا · تصوير",post:"🎞️ خلف الكاميرا · ما بعد الإنتاج",news:"🗞️ حديث السينما"};
function newsDateLabel(iso){
  const t=Date.parse(iso||""); if(!Number.isFinite(t)) return "";
  const d=new Date(t), now=new Date();
  const sameDay=d.toDateString()===now.toDateString();
  const yest=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1).toDateString()===d.toDateString();
  const time=d.toLocaleTimeString("ar-EG-u-nu-latn",{hour:"numeric",minute:"2-digit"});
  if(sameDay) return `اليوم ${time}`;
  if(yest) return `أمس ${time}`;
  return d.toLocaleDateString("ar-EG-u-nu-latn",{day:"numeric",month:"long"})+" "+time;
}
function newsItems(){
  const rss=(state.newsCache?.items||[]).filter(x=>x&&x.title&&x.link);
  const stage=releasesItems()
    .filter(x=>x.stage==="filming"||x.stage==="post")
    .sort((a,b)=>(a.anticipation||90)-(b.anticipation||90))
    .slice(0,18)
    .map(x=>({title:x.title,titleAr:`«${x.title}» ${x.stage==="post"?"في ما بعد الإنتاج الآن":"جارٍ تصويره الآن"}`,
      year:x.year||null,type:x.type||"movie",format:x.format||null,genres:x.genres||null,
      link:x.imdbId?`https://www.imdb.com/title/${x.imdbId}/`:`https://www.imdb.com/find/?q=${enc(x.title)}`,
      source:"IMDb",category:x.stage,publishedAt:null,stageStatus:true,
      summary:releaseWhy(x),image:x.poster||posterFor(x.title)}));
  const seen=new Set(), out=[];
  for(const x of [...rss,...stage]){
    const k=normTitle(x.title)+"|"+x.category;
    if(seen.has(k)) continue; seen.add(k); out.push(x);
  }
  return out;
}
function newsCard(x){
  const cat=x._headline?"🏆 حديث الجوائز":(NEWS_CAT[x.category]||NEWS_CAT.news);
  const headline=x.titleAr||x.title;
  return `<li class="mini news-card">
    <a class="news-img" href="${esc(safeHref(x.link))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(headline)} — ${esc(x.source||"")}">
      ${x.image?`<img src="${esc(posterSized(x.image,500))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">`:`<span class="news-fall" aria-hidden="true">${x.category==="trailer"?"▶️":"🎬"}</span>`}
    </a>
    <a class="badge match news-badge badge-link" href="${esc(safeHref(x.link))}" target="_blank" rel="noopener noreferrer" aria-label="افتح الخبر: ${esc(headline)}">${cat} ↗</a>
    <span class="news-copy card-flex-zone"><span class="news-title" dir="auto">${esc(headline)}</span>
    <span class="news-orig" dir="ltr">${x.titleAr&&x.titleAr!==x.title?esc(x.title):""}</span></span>
    <span class="news-meta">${esc(x.source||"")} · ${x.stageStatus?"حالة إنتاج مؤكدة":esc(newsDateLabel(x.publishedAt))}</span>
    <span class="mini-actions"><a class="btn btn-accent" href="${esc(safeHref(x.link))}" target="_blank" rel="noopener noreferrer">${x.category==="trailer"?"شاهد التريلر":"اقرأ الخبر"}</a></span>
  </li>`;
}
function newsSection(){
  const all=newsItems();
  const trailers=all.filter(x=>x.category==="trailer"&&scopePass("news",x)).slice(0,12);
  const production=all.filter(x=>(x.category==="filming"||x.category==="post")&&scopePass("news",x)).slice(0,12);
  const headlines=all.filter(x=>x.category==="news"&&scopePass("news",x)).slice(0,12);
  const upd=state.newsCache?.fetchedAt
    ?`آخر تحديث: ${new Date(state.newsCache.fetchedAt).toLocaleString("ar-EG-u-nu-latn",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"})}`
    :"يُحدَّث تلقائيًا عند الفتح";
  const grp=(key,items,title)=>items.length?`<div class="row-head"><h3 class="row-title">${glueEmoji(title)} (${items.length})</h3>${viewAllBtn(key,title)}</div><ul class="hrow">${items.map(newsCard).join("")}</ul>`:"";
  return `<section class="plain" id="news" aria-label="نبض الشاشة — تريلرات وخلف الكاميرا وحديث السينما">
    <div class="sec-head"><h2>نبض الشاشة&nbsp;🗞️</h2>${viewAllBtn("newsAll","نبض الشاشة 🗞️")}</div>
    ${scopeChips("news")}<p class="dim releases-note">مجلة MMZ الحية (${upd}): «وصل للتو» لأحدث التريلرات، «خلف الكاميرا» لبدء التصوير وما بعد الإنتاج، و«حديث السينما» للأخبار المؤكدة — من Collider و/Film وScreen Rant وحالات إنتاج IMDb. الشائعات مستبعدة، وكل بطاقة بمصدرها وتاريخها.</p>
    ${(trailers.length||production.length||headlines.length)?grp("news-trailer",trailers,"▶️ وصل للتو — أحدث التريلرات")+grp("news-production",production,"🎬 خلف الكاميرا — تصوير وما بعد الإنتاج")+grp("news-headlines",headlines,"🗞️ حديث السينما — أخبار مؤكدة")
      :scopeEmpty("news")||`<p class="notice">جارٍ رصد نبض الشاشة تلقائيًا… ستظهر هنا فور وصولها.</p>`}
  </section>`;
}
let newsRefreshing=false;
async function refreshNews(manual){
  if(newsRefreshing) return;
  const cache=state.newsCache;
  if(!manual&&cache?.fetchedAt&&Date.now()-cache.fetchedAt<15*60*1000) return;
  if(typeof navigator!=="undefined"&&navigator.onLine===false) return;
  newsRefreshing=true;
  try{
    const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
    const j=await fetchProxyJson(base+"/news"+(manual?"?refresh=1":""),15000,
      {attempts:1,race:true,cacheBust:manual?undefined:false});
    if(!j?.ok||!Array.isArray(j.items)) throw new Error("empty");
    const oldAr={}; (cache?.items||[]).forEach(x=>{ if(x.titleAr) oldAr[x.link]=x.titleAr; });
    j.items.forEach(x=>{ if(oldAr[x.link]) x.titleAr=oldAr[x.link]; });
    state.newsCache={fetchedAt:Date.now(),updatedAt:j.updatedAt||new Date().toISOString(),items:j.items};
    store.set("news-cache",state.newsCache);
    repaintNewsSurfaces(); repaintTrendingBuzz();
    
    translateNewsTitles();
  }catch{ scheduleAutoRetry("news"); }
  finally{ newsRefreshing=false; }
}
let newsTrBusy=false;
/* v168 (Ahmad 16:18): headlines stayed English — translation ran
   one-by-one, only refreshed the HOME section (invisible while the
   «نبض الشاشة» side page was open), and never re-ran on open.
   Now: parallel batches, paint into whichever surface is showing
   (home section AND open view-all), and openViewAll kicks it. */
function repaintNewsSurfaces(){
  const ae=document.activeElement;
  if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)) return;
  if(state.view==="viewAll"&&String(state.viewAll?.key||"").startsWith("news")){
    const body=$("#sideViewBody"); if(!body) return;
    const st=body.scrollTop; body.innerHTML=viewAllSection(); wire(body); body.scrollTop=st;
    idleLater(()=>loadPosters(),400); return;
  }
  if(!state.drawer&&!state.view&&!detailIsOpen(document.querySelector("#detail")))
    refreshSectionById("news",newsSection);
}
async function translateNewsTitles(){
  if(newsTrBusy||!state.newsCache) return; newsTrBusy=true;
  try{
    const items=(state.newsCache.items||[]).filter(x=>x.title&&!x.titleAr).slice(0,24);
    let changed=false;
    await Promise.all(items.map(async x=>{
      const tr=await translateAr(x.title).catch(()=>null);
      if(tr&&tr!==x.title){ x.titleAr=tr; changed=true; }
    }));
    if(changed){ store.set("news-cache",state.newsCache); repaintNewsSurfaces(); }
    if((state.newsCache.items||[]).some(x=>x.title&&!x.titleAr))
      setTimeout(()=>translateNewsTitles(),20000);
  }catch{} finally{ newsTrBusy=false; }
}
/* ===== v166 (Ahmad 14:48): «عايزين trending… غش من IMDb
   وLetterboxd وRotten Tomatoes، خليك creative، ابهرني».
   «الأكثر رواجًا الآن 🔥» — structure inspired by IMDb Most
   Popular / Letterboxd Popular This Week / RT Trending; data
   honestly from IMDb most-popular charts (real rank) + AniList
   trending, self-updating on open/return (3h) + manual + pull.
   Movement ▲▼ is vs the ranks this device last saw — labelled
   «منذ آخر تحديث», never invented. Watched/rated never appear
   (standing rule, any section); watchlist titles stay with
   «في قائمتك» because a chart is not a recommendation. Rank
   badges keep the TRUE chart rank even where watched titles
   are hidden. «الكل يتحدث عنه» = trending titles also in
   today's verified news headlines (cross-signal, computed). */
/* v180 (Ahmad 21:00): «الكل يتحدث عنه» held ONE film. Cause: buzz
   required the FULL title verbatim inside a news HEADLINE only —
   headlines use the short/franchise name, summaries carry the
   mention, and box-office/awards/release buzz counted for nothing.
   Honest broadening, no invented talk: a chart title qualifies
   when a REAL second signal backs it — mentioned in today's
   verified news (headline or summary, full/original/short name,
   word-boundary matched), in awards headlines, on the weekend
   box-office chart, released within 3 weeks or releasing within
   3 weeks, or climbing hard (new entry top-15 / up 5+ since this
   device last saw the chart). Every card badges its own evidence. */
const BUZZ_GENERIC=new Set(["avatar","batman","superman","spider man","star wars","harry potter","avengers","x men","james bond","mission impossible","the movie","season","part","chapter"]);
function buzzVariants(x){
  const out=new Set();
  for(const t of [x.title,x.originalTitle]){ if(!t) continue;
    const full=titleKey(t); if(full) out.add(full);
    const pre=titleKey(String(t).split(/[:：–—]/)[0]);
    /* short/franchise name only when distinctive: 2+ words, or one
       long non-generic word («Frieren» yes, «Avatar» no — it would
       credit the wrong Avatar) */
    if(pre&&pre!==full&&!BUZZ_GENERIC.has(pre)
       &&(pre.includes(" ")||pre.length>=7)) out.add(pre);
  }
  return [...out];
}
function buzzMatches(items,x){
  const vars=buzzVariants(x); if(!vars.length) return [];
  return items.filter(it=>vars.some(v=>it.text.includes(" "+v+" ")));
}
function buzzMentions(items,x){
  const hits=buzzMatches(items,x);
  return Math.max(hits.length,new Set(hits.map(it=>it.source).filter(Boolean)).size);
}
let _buzzSig=null;
function trendingBuzz(list){
  const sorted=[...list].filter(x=>x.buzz)
    .sort((a,b)=>(b.buzzScore||0)-(a.buzzScore||0)||a.rank-b.rank);
  const out=[];
  for(const x of sorted){ if(out.some(y=>sameWork(x,y))) continue; out.push(x); }
  return out;
}
function repaintTrendingBuzz(){
  try{
    if(state.drawer||state.view||detailIsOpen(document.querySelector("#detail"))) return;
    const ae=document.activeElement;
    if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)) return;
    const t=trendingItems();
    const sig=trendingBuzz([...t.movies,...t.series,...t.anime])
      .map(x=>titleKey(x.title)+"|"+(x.buzzScore||0)).join(",");
    if(sig===_buzzSig) return;
    refreshSectionById("trending",trendingSection);
  }catch{}
}
function trendingItems(){
  const c=state.trendingCache||{};
  const prev=c.prevRanks||{};
  const liked=new Set(state.genrePrefs?.liked||[]);
  const textOf=items=>(items||[]).filter(x=>x&&x.title)
    .map(x=>({source:x.source||"",link:x.link||"",headline:x.titleAr||x.title||"",text:" "+titleKey(x.title+" "+(x.summary||""))+" "}));
  const newsTexts=textOf(state.newsCache?.items);
  let awardsTexts=[]; try{ awardsTexts=textOf(awardsHeadlines()); }catch{}
  let box=[]; try{ box=boxOfficeItems(); }catch{}
  const now=Date.now();
  let rel=[]; try{ rel=releasesItems().filter(x=>{ if(!x.iso) return false;
    const d=(Date.parse(x.iso+"T00:00:00")-now)/86400000;
    return Number.isFinite(d)&&d>=-21&&d<=21; }); }catch{}
  const tag=(list,chart)=>(list||[]).filter(x=>x&&x.title).map(x=>{
    const key=chart+"|"+normTitle(x.title);
    const before=prev[key];
    const move=before==null?null:before-x.rank;
    const isNew=before==null&&Object.keys(prev).length>0;
    const newsHits=buzzMatches(newsTexts,x), awardHits=buzzMatches(awardsTexts,x);
    const buzzNews=buzzMentions(newsTexts,x);
    const buzzAwards=buzzMentions(awardsTexts,x);
    const boxHit=box.find(b=>sameWork(x,b));
    const relHit=rel.find(r=>sameWork(x,r));
    const buzzRelease=relHit?(Date.parse(relHit.iso+"T00:00:00")<=now?"recent":"soon"):null;
    const climb=(move!=null&&move>=5)||(isNew&&x.rank<=15);
    const buzzScore=buzzNews*3+buzzAwards*3+(boxHit?Math.max(1,11-(boxHit.rank||10)):0)
      +(buzzRelease?2:0)+(climb?2:0)+Math.max(0,11-Math.min(x.rank||99,11))*0.1;
    return {...x,chart,move,isNew,buzzNews,buzzAwards,buzzNewsLink:newsHits[0]?.link||"",buzzNewsHeadline:newsHits[0]?.headline||"",buzzAwardsLink:awardHits[0]?.link||"",buzzAwardsHeadline:awardHits[0]?.headline||"",
      buzzBox:boxHit?(boxHit.rank||null):null,buzzRelease,buzzScore,
      buzz:!!(buzzNews||buzzAwards||boxHit||buzzRelease||climb),
      taste:(x.genres||[]).some(g=>liked.has(g))};
  }).filter(x=>!isWatchedTitle(x.title,x.year,x)
    &&!state.movies.some(m=>m.rating&&normTitle(m.title)===normTitle(x.title)));
  return {movies:tag(c.movies,"movie"),series:tag(c.series,"series"),anime:tag(c.anime,"anime")};
}
function trendMoveBadge(x){
  if(x.isNew) return `<span class="badge match">✨ دخل القائمة</span>`;
  if(x.move>0) return `<span class="badge match">▲ صعد ${x.move} منذ آخر تحديث</span>`;
  if(x.move<0) return `<span class="badge">▼ نزل ${-x.move} منذ آخر تحديث</span>`;
  if(x.move===0) return `<span class="badge">— ثابت منذ آخر تحديث</span>`;
  return "";
}
function trendingCard(x){
  const inLib=inLibraryTitle(x.title,x,x.year);
  const rs=releaseState(x.title,x.year,x);
  const released=rs.released;
  const rem=reminderFor(x.title,rs.year||x.year);
  const relData=`data-rel-title="${esc(x.title)}" data-rel-year="${rs.year||x.year||""}" data-rel-type="${x.type||"movie"}" data-rel-iso="${rs.iso||""}" data-rel-stage="${rs.stage||""}" data-rel-label="${rs.iso?esc(dateLabelAr(rs.iso)):"موعد غير معلن بعد"}"`;
  return `<li class="mini trend-card" data-rec-context="trending" data-card-title="${esc(x.title)}" data-card-year="${x.year||""}" data-card-type="${x.type||"movie"}">
    <button type="button" class="mini-poster" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="${x.type||"movie"}" aria-label="صفحة ${esc(x.title)}" style="border:0;padding:0;cursor:pointer;background:linear-gradient(165deg,${hue(x.title)},#120e1a 135%)">
      <span class="mini-fall font-display" dir="ltr" style="font-size:14px">${titleHtml(x.title)}</span>
      ${posterImg(x.title,"pimg",{year:x.year,type:x.type,poster:x.poster||null})}
      <span class="trend-rank" aria-label="المركز ${x.rank}">#${x.rank}</span>
    </button>
    <button type="button" class="mini-title" dir="ltr" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="${x.type||"movie"}" style="background:none;border:0;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:0">${titleHtml(x.title)}</button>
    <span class="mini-meta">${TYPE_AR[x.type]||"فيلم"}${x.year?` · <span dir="ltr">${x.year}</span>`:""} · ${x.chart==="anime"?"AniList":"IMDb"}</span>
    ${genreChips(x.title,x)}
    <span class="trend-evidence card-flex-zone">${trendMoveBadge(x)}
    ${x.buzzNews?(x.buzzNewsLink?`<a class="badge match badge-link" href="${esc(safeHref(x.buzzNewsLink))}" target="_blank" rel="noopener noreferrer" aria-label="افتح الخبر عن ${esc(x.title)}${x.buzzNewsHeadline?`: ${esc(x.buzzNewsHeadline)}`:""}">💬 في أخبار اليوم${x.buzzNews>1?` (${x.buzzNews})`:""} ↗</a>`:`<button type="button" class="badge match badge-link" data-view-all="newsAll" data-view-all-title="نبض الشاشة" aria-label="افتح أخبار اليوم عن ${esc(x.title)}">💬 في أخبار اليوم${x.buzzNews>1?` (${x.buzzNews})`:""}</button>`):""}
    ${x.buzzAwards?(x.buzzAwardsLink?`<a class="badge match badge-link" href="${esc(safeHref(x.buzzAwardsLink))}" target="_blank" rel="noopener noreferrer" aria-label="افتح خبر الجوائز عن ${esc(x.title)}">🏆 في حديث الجوائز ↗</a>`:`<button type="button" class="badge match badge-link" data-view-all="awards-headlines" data-view-all-title="حديث الجوائز" aria-label="افتح حديث الجوائز">🏆 في حديث الجوائز</button>`):""}
    ${x.buzzBox?`<button type="button" class="badge match badge-link" data-view-all="boxoffice-race" data-view-all-title="سباق نهاية الأسبوع" aria-label="افتح شباك التذاكر — ${esc(x.title)} في المركز ${x.buzzBox}">🎟️ في شباك التذاكر #${x.buzzBox}</button>`:""}
    ${x.buzzRelease?`<button type="button" class="badge match badge-link" data-view-all="${x.buzzRelease==="recent"?"coming-released":"comingAll"}" data-view-all-title="صدر حديثًا وقادم قريبًا" aria-label="افتح الإصدارات — ${esc(x.title)}">${x.buzzRelease==="recent"?"🆕 صدر حديثًا":"📅 يصدر قريبًا"}</button>`:""}
    ${x.taste?`<span class="badge match">⭐ من أنواعك المفضلة</span>`:""}</span>
    ${ratingsRow(x.title,x.imdbRating??null,x.year)}
    ${myRatingBox(x.title,x.year)}
    <span class="mini-actions">
      ${inLib?actBtn("disabled","✓","في قائمتك"):actBtn(`data-mini-add="${esc(x.title)}" data-mini-year="${x.year||""}" data-mini-type="${x.type||"movie"}"`,"➕","أضفه","btn-accent",`أضفه لقائمتي: ${esc(x.title)}`)}
      ${released?watchedBtn(x.title,x.year,x.type||"movie",x):actBtn(`data-rel-remind="1" ${relData} aria-pressed="${!!rem}"`,"🔔",rem?"مفعّل ✓":"ذكّرني","",rem?"التذكير مفعّل — اضغط لإلغائه":"ذكّرني عند الصدور")}
      ${released?whereBtn(x.title,x.year,x.type||"movie"):rs.iso?showBtn(x.title,x.year,x.type||"movie",dateLabelAr(rs.iso),x.venue||"cinema"):pendingDateBtn()}
    </span></li>`;
}
function trendingSection(){
  const {movies,series,anime}=trendingItems();
  const buzzAll=trendingBuzz([...movies,...series,...anime]);
  _buzzSig=buzzAll.map(x=>titleKey(x.title)+"|"+(x.buzzScore||0)).join(",");
  const buzz=buzzAll.filter(x=>scopePass("trending",x)).slice(0,12);
  const sMovies=movies.filter(x=>scopePass("trending",x)),sSeries=series.filter(x=>scopePass("trending",x)),sAnime=anime.filter(x=>scopePass("trending",x));
  const f=state.trendFilter||"all";
  const upd=state.trendingCache?.fetchedAt
    ?`آخر تحديث: ${new Date(state.trendingCache.fetchedAt).toLocaleString("ar-EG-u-nu-latn",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"})}`
    :"يُحدَّث تلقائيًا عند الفتح";
  const grp=(key,items,title)=>items.length?`<div class="row-head"><h3 class="row-title">${glueEmoji(title)} (${items.length})</h3>${viewAllBtn(key,title)}</div><ul class="hrow">${items.slice(0,18).map(trendingCard).join("")}</ul>`:"";
  const rows=(f==="all"||f==="buzz"?grp("trending-buzz",buzz,"💬 الكل يتحدث عنه"):"")
    +(f==="all"||f==="movie"?grp("trending-movie",sMovies,"📈 صاعد الآن — أفلام"):"")
    +(f==="all"||f==="series"?grp("trending-series",sSeries,"📺 حديث المشاهدين — مسلسلات"):"")
    +(f==="all"||f==="anime"?grp("trending-anime",sAnime,"🎌 أنمي يتصدّر"):"");
  return `<section class="plain" id="trending" aria-label="الأكثر رواجًا الآن">
    <div class="sec-head"><h2>الأكثر رواجًا الآن&nbsp;${flameIcon()}</h2>${viewAllBtn("trendingAll","الأكثر رواجًا الآن 🔥")}</div>
    <div class="filters upd-filters" role="group" aria-label="فلتر الأكثر رواجًا">${[["all","الكل"],["movie","أفلام"],["series","مسلسلات"],["anime","أنمي"]].map(([k,l])=>`<button type="button" class="chip ${f===k?"on":""}" data-trend-filter="${k}" aria-pressed="${f===k}">${l}</button>`).join("")}</div>
    ${scopeChips("trending")}<p class="dim releases-note">ترتيب حقيقي من قوائم IMDb الأكثر شعبية وAniList للأنمي (${upd}) — الرقم على البوستر هو مركز العنوان الفعلي، و▲▼ حركته منذ آخر تحديث على جهازك. ما شاهدته أو قيّمته لا يظهر هنا. و«الكل يتحدث عنه» عناوين رائجة تسندها إشارة حقيقية أخرى — خبر اليوم، حديث الجوائز، شباك التذاكر، صدور قريب أو حديث، أو صعود حاد — وكل بطاقة مكتوب عليها دليلها.</p>
    ${rows||scopeEmpty("trending")||`<p class="notice">جارٍ رصد الأكثر رواجًا تلقائيًا… سيظهر هنا فور وصوله، دون أي ضغط منك.</p>`}
  </section>`;
}
let trendingRefreshing=false;
async function refreshTrending(manual){
  if(trendingRefreshing) return;
  const cache=state.trendingCache;
  /* v170: cached chart years came from a country's releaseDate
     (Home Alone 1991) — refetch once past the TTL after update. */
  const yearFix=!store.get("trend-year-v170",false);
  if(yearFix) store.set("trend-year-v170",true);
  if(!manual&&!yearFix&&cache?.fetchedAt&&Date.now()-cache.fetchedAt<30*60*1000) return;
  if(typeof navigator!=="undefined"&&navigator.onLine===false) return;
  trendingRefreshing=true;
  try{
    const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
    const j=await fetchProxyJson(base+"/trending"+(manual?"?refresh=1":""),15000,
      {attempts:1,race:true,cacheBust:manual?undefined:false});
    if(!j?.ok||(!j.movies?.length&&!j.series?.length&&!j.anime?.length)) throw new Error("empty");
    /* previous ranks = the chart this device last saw, for ▲▼ */
    const prevRanks={};
    [["movie",cache?.movies],["series",cache?.series],["anime",cache?.anime]]
      .forEach(([chart,list])=>(list||[]).forEach(x=>{ if(x.title&&x.rank) prevRanks[chart+"|"+normTitle(x.title)]=x.rank; }));
    state.trendingCache={fetchedAt:Date.now(),updatedAt:j.updatedAt||new Date().toISOString(),
      movies:j.movies||[],series:j.series||[],anime:j.anime||[],
      prevRanks:Object.keys(prevRanks).length?prevRanks:(cache?.prevRanks||{})};
    store.set("trending-cache",state.trendingCache);
    [...state.trendingCache.movies,...state.trendingCache.series,...state.trendingCache.anime]
      .forEach(x=>{ if(x.poster&&posterAllowed(x.title,x.poster,x)&&!posterCache[x.title]) posterCache[x.title]=x.poster; });
    schedulePosterCacheSave();
    const ae=document.activeElement;
    if(!state.drawer&&!state.view&&!detailIsOpen(document.querySelector("#detail"))
       &&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)))
      refreshSectionById("trending",trendingSection);
    
    scheduleRtLb(300);
  }catch{ scheduleAutoRetry("trending"); }
  finally{ trendingRefreshing=false; }
}
/* ===== v167 (Ahmad 15:58): «قسم بيتابع جوايز الأوسكار والايمي
   والمهرجانات، الترشيحات والافلام اللي كسبت والنجوم اللي
   اترشحت او كسبت». «موسم الجوائز 🏆» — verified record, never
   invented: Oscars 2026 (oscars.org, 15 Mar 2026), Emmys 2026
   (78th, 14 Sep 2026), Cannes/Venice/Berlin/Toronto/San Sebastián
   2026 top prizes, and the CURRENT season race — Golden Globes
   2027 nominees (announced 7 Dec 2026, ceremony 10 Jan 2027) +
   Critics Choice 2027 Best Picture nominees (4 Dec 2026, ceremony
   3 Jan 2027). «حديث الجوائز» is live: /awards publisher RSS,
   awards headlines only, source+date on every card, refreshed by
   the site itself. This is a RECORD, not a recommendation: a
   winner he already watched stays visible with «شاهدته» on it. */
const AWARDS_RECORD=[
 /* سباق الموسم الآن — Golden Globes 2027 nominees */
 ...["All of a Sudden","Club Kid","Fjord","La Bola Negra","The Odyssey","Possible Love"]
   .map(t=>({title:t,year:2026,type:"movie",row:"season",status:"nominee",
     cat:"أفضل فيلم — دراما",ceremony:"الغولدن غلوب 2027 · الحفل 10 يناير 2027"})),
 ...["The Debut","I Play Rocky","The Invite","Obsession","Project Hail Mary","Wild Horse Nine"]
   .map(t=>({title:t,year:2026,type:"movie",row:"season",status:"nominee",
     cat:"أفضل فيلم — موسيقي أو كوميدي",ceremony:"الغولدن غلوب 2027 · الحفل 10 يناير 2027"})),
 {title:"The Odyssey",year:2026,type:"movie",row:"season",status:"nominee",person:"Christopher Nolan",
  cat:"أفضل مخرج — ويتصدر الترشيحات بـ9 (غولدن غلوب) و19 (اختيار النقاد)",ceremony:"موسم الجوائز 2027"},
 {title:"Dune: Part Three",year:2026,type:"movie",row:"season",status:"nominee",person:"Denis Villeneuve",
  cat:"أفضل فيلم — اختيار النقاد",ceremony:"اختيار النقاد 2027 · الحفل 3 يناير 2027"},
 {title:"Elsinore",year:2026,type:"movie",row:"season",status:"nominee",
  cat:"أفضل فيلم — اختيار النقاد",ceremony:"اختيار النقاد 2027 · الحفل 3 يناير 2027"},
 {title:"You Can See Everything",year:2026,type:"movie",row:"season",status:"nominee",
  cat:"أفضل فيلم — اختيار النقاد",ceremony:"اختيار النقاد 2027 · الحفل 3 يناير 2027"},
 /* الأوسكار 2026 — الفائزون */
 {title:"One Battle After Another",year:2025,type:"movie",row:"oscars",status:"winner",
  cat:"أفضل فيلم — و6 جوائز في الليلة",ceremony:"الأوسكار 2026"},
 {title:"One Battle After Another",year:2025,type:"movie",row:"oscars",status:"winner",person:"Paul Thomas Anderson",
  cat:"أفضل مخرج",ceremony:"الأوسكار 2026"},
 {title:"Sinners",year:2025,type:"movie",row:"oscars",status:"winner",person:"Michael B. Jordan",
  cat:"أفضل ممثل — والفيلم صاحب 16 ترشيحًا قياسيًا",ceremony:"الأوسكار 2026"},
 {title:"Hamnet",year:2025,type:"movie",row:"oscars",status:"winner",person:"Jessie Buckley",
  cat:"أفضل ممثلة",ceremony:"الأوسكار 2026"},
 {title:"One Battle After Another",year:2025,type:"movie",row:"oscars",status:"winner",person:"Sean Penn",
  cat:"أفضل ممثل مساعد",ceremony:"الأوسكار 2026"},
 {title:"Weapons",year:2025,type:"movie",row:"oscars",status:"winner",person:"Amy Madigan",
  cat:"أفضل ممثلة مساعدة",ceremony:"الأوسكار 2026"},
 {title:"KPop Demon Hunters",year:2025,type:"anime",row:"oscars",status:"winner",
  cat:"أفضل فيلم أنيميشن",ceremony:"الأوسكار 2026"},
 {title:"Sentimental Value",year:2025,type:"movie",row:"oscars",status:"winner",
  cat:"أفضل فيلم دولي — النرويج",ceremony:"الأوسكار 2026"},
 /* الإيمي 2026 — الفائزون */
 {title:"The Pitt",year:2025,type:"series",row:"emmys",status:"winner",
  cat:"أفضل مسلسل درامي — للعام الثاني",ceremony:"الإيمي 2026"},
 {title:"Widow's Bay",year:2026,type:"series",row:"emmys",status:"winner",
  cat:"أفضل مسلسل كوميدي — 14 جائزة في الموسم",ceremony:"الإيمي 2026"},
 {title:"The Pitt",year:2025,type:"series",row:"emmys",status:"winner",person:"Noah Wyle",
  cat:"أفضل ممثل درامي",ceremony:"الإيمي 2026"},
 {title:"Pluribus",year:2025,type:"series",row:"emmys",status:"winner",person:"Rhea Seehorn",
  cat:"أفضل ممثلة درامية",ceremony:"الإيمي 2026"},
 {title:"Widow's Bay",year:2026,type:"series",row:"emmys",status:"winner",person:"Matthew Rhys",
  cat:"أفضل ممثل كوميدي — وفاز في الليلة نفسها عن مسلسل محدود أيضًا",ceremony:"الإيمي 2026"},
 {title:"Hacks",year:2021,type:"series",row:"emmys",status:"winner",person:"Jean Smart",
  cat:"أفضل ممثلة كوميدية — الخامسة على التوالي",ceremony:"الإيمي 2026"},
 /* المهرجانات الكبرى 2026 — الجوائز الكبرى */
 {title:"Fjord",year:2026,type:"movie",row:"festivals",status:"winner",person:"Cristian Mungiu",
  cat:"السعفة الذهبية — كان",ceremony:"مهرجان كان 2026"},
 {title:"Woman Unknown",year:2026,type:"movie",row:"festivals",status:"winner",person:"May el-Toukhy",
  cat:"الأسد الذهبي — فينيسيا",ceremony:"مهرجان فينيسيا 2026"},
 {title:"Yellow Letters",year:2026,type:"movie",row:"festivals",status:"winner",person:"İlker Çatak",
  cat:"الدب الذهبي — برلين",ceremony:"مهرجان برلين 2026"},
 {title:"La Bola Negra",year:2026,type:"movie",row:"festivals",status:"winner",
  cat:"جائزة اختيار الجمهور — تورونتو",ceremony:"مهرجان تورونتو 2026"},
 {title:"Tender Loving Care",year:2026,type:"movie",row:"festivals",status:"winner",person:"Mike Leigh",
  cat:"الصدفة الذهبية — سان سيباستيان",ceremony:"مهرجان سان سيباستيان 2026"},
];
/* v168 (Ahmad 16:42 «متكرر مرتين… تلاته»): one card per TITLE per
   row — a film that won Best Picture + Director + Supporting Actor
   is ONE card listing every category it won/nominated for, each
   line naming the exact category AND the exact award/ceremony
   («والفيلم مرشح لايه بالظبط، اي جايزه» 16:21). General merge for
   every row (season/oscars/emmys/festivals + view-all), never a
   per-title patch. */
function mergeAwardTitles(list){
  const map=new Map();
  for(const x of list||[]){
    const k=normTitle(x.title)+"|"+(x.year||"")+"|"+(x.row||"");
    const prev=map.get(k);
    const line={person:x.person||null,cat:x.cat,ceremony:x.ceremony,status:x.status};
    if(prev){ if(!prev.awards.some(a=>a.cat===line.cat&&a.person===line.person&&a.ceremony===line.ceremony)) prev.awards.push(line); }
    else map.set(k,{...x,awards:[line]});
  }
  return [...map.values()];
}
function awardCard(x){
  const inLib=inLibraryTitle(x.title,x,x.year);
  const watched=isWatchedTitle(x.title,x.year,x);
  const rs=releaseState(x.title,x.year,x);
  const released=rs.released;
  const rem=reminderFor(x.title,rs.year||x.year);
  const relData=`data-rel-title="${esc(x.title)}" data-rel-year="${rs.year||x.year||""}" data-rel-type="${x.type||"movie"}" data-rel-iso="${rs.iso||""}" data-rel-stage="${rs.stage||""}" data-rel-label="${rs.iso?esc(dateLabelAr(rs.iso)):"موعد غير معلن بعد"}"`;
  const lines=(x.awards&&x.awards.length?x.awards:[{person:x.person||null,cat:x.cat,ceremony:x.ceremony,status:x.status}]);
  const anyWin=lines.some(a=>a.status==="winner");
  return `<li class="mini award-card" data-rec-context="awards" data-card-title="${esc(x.title)}" data-card-year="${x.year||""}" data-card-type="${x.type||"movie"}">
    <button type="button" class="mini-poster" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="${x.type||"movie"}" aria-label="صفحة ${esc(x.title)}" style="border:0;padding:0;cursor:pointer;background:linear-gradient(165deg,${hue(x.title)},#120e1a 135%)">
      <span class="mini-fall font-display" dir="ltr" style="font-size:14px">${titleHtml(x.title)}</span>
      ${posterImg(x.title,"pimg",{year:x.year,type:x.type,poster:x.poster||null})}${watched?`<span class="watched-badge">${actIcon("eye")}شاهدته</span>`:""}
    </button>
    <button type="button" class="mini-title" dir="ltr" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="${x.type||"movie"}" style="background:none;border:0;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:0">${titleHtml(x.title)}</button>
    <span class="mini-meta">${TYPE_AR[x.type]||"فيلم"}${x.year?` · <span dir="ltr">${x.year}</span>`:""}</span>
    <button type="button" class="badge match award-badge badge-link" data-view-all="${x.row?`awards-${x.row}`:"awardsAll"}" data-view-all-title="موسم الجوائز" aria-label="افتح موسم الجوائز">${anyWin?`🏆 فاز${lines.length>1?` بـ${lines.length} جوائز`:""}`:`🎟️ مرشح${lines.length>1?` في ${lines.length} فئات`:""}`}</button>
    <span class="award-cats">${lines.map(a=>`<span class="award-cat-line">${a.person?`<span class="award-person" dir="ltr">${esc(a.person)}</span>`:""}<b>${a.status==="winner"?"🏆 فاز بـ":"🎟️ مرشح لـ"}${esc(a.cat)}</b><span>الجائزة: ${esc(a.ceremony)}</span></span>`).join("")}</span>
    ${genreChips(x.title,x)}
    ${ratingsRow(x.title,null,x.year)}
    ${myRatingBox(x.title,x.year)}
    ${cardSynopsisHtml(x.title,x.year,x.type||"movie")}
    <span class="mini-actions">
      ${inLib&&!watched?actBtn("disabled","✓","في قائمتك"):watched?"":actBtn(`data-mini-add="${esc(x.title)}" data-mini-year="${x.year||""}" data-mini-type="${x.type||"movie"}"`,"➕","أضفه","btn-accent",`أضفه لقائمتي: ${esc(x.title)}`)}
      ${released?watchedBtn(x.title,x.year,x.type||"movie",x):actBtn(`data-rel-remind="1" ${relData} aria-pressed="${!!rem}"`,"🔔",rem?"مفعّل ✓":"ذكّرني","",rem?"التذكير مفعّل — اضغط لإلغائه":"ذكّرني عند الصدور")}
      ${released?whereBtn(x.title,x.year,x.type||"movie"):""}
    </span></li>`;
}
/* v169 (Ahmad 16:47 «هو طبيعي الخبر ده يبقى جاي في الجوايز ولا»):
   client mirror of the worker rule, so a misclassified item already
   cached on the device (Eastwood obituary, summary mentioning his
   Academy Awards) disappears on update without waiting for a
   refresh. The story must BE about an award: non-awards story
   types in the headline never qualify, ceremony evidence must be
   in the headline, a headline awards action needs a ceremony or
   award category as its object. */
function isAwardsHeadline(x){
  const head=String(x?.title||""), body=String(x?.summary||"");
  if(/\b(rumor|rumour|leak|leaked|reportedly|predictions?|predicted|odds|ranked|ranking|things you|quiz|review|recap|might|could)\b/i.test(head)) return false;
  if(/\b(dead|dies|died|death|obituary|passes away|passed away|tribute|remembered|in memoriam|legacy|birthday|turns \d+|interview|trailer|teaser|casting|cast as|joins the cast|box office|release date|filming|production begins|sequel|prequel|spin-?off|renewed|renewal|streaming|premiere date)\b/i.test(head)) return false;
  const CER=/\b(oscars?|academy awards|emmys?|golden globes?|bafta|cannes|venice film festival|berlinale|berlin film festival|toronto international film festival|sundance|telluride|critics choice|screen actors guild|actor awards|palme d|golden lion|golden bear|golden shell|awards season|nominees|nominations|shortlist)\b/i;
  if(CER.test(head)) return true;
  return /\b(wins?|won|winner|winners|takes home|awarded|nominated|nominees|nominations|shortlist|longlist)\b/i.test(head)
    && (CER.test(body)||/\b(best (picture|film|director|actor|actress|supporting|screenplay|animated|international|documentary|series|drama|comedy)|palme d|golden (lion|bear|shell|globe)|grand prix|jury prize|audience award|people's choice)\b/i.test(head));
}
function awardsHeadlines(){
  return (state.awardsCache?.items||[]).filter(x=>x&&x.title&&x.link&&isAwardsHeadline(x))
    .map(x=>({...x,_headline:true}));
}
function awardsSection(){
  const f=state.awardFilter||"all";
  const byRow=r=>mergeAwardTitles(AWARDS_RECORD.filter(x=>x.row===r)).filter(x=>scopePass("awards",x));
  const headlines=awardsHeadlines().filter(x=>scopePass("awards",x)).slice(0,12);
  const upd=state.awardsCache?.fetchedAt
    ?`آخر رصد: ${new Date(state.awardsCache.fetchedAt).toLocaleString("ar-EG-u-nu-latn",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"})}`
    :"يُرصد تلقائيًا عند الفتح";
  const grp=(key,items,title,card)=>items.length?`<div class="row-head"><h3 class="row-title">${glueEmoji(title)} (${items.length})</h3>${viewAllBtn(key,title)}</div><ul class="hrow">${items.map(card||awardCard).join("")}</ul>`:"";
  const rows=(f==="all"||f==="season"?grp("awards-season",byRow("season"),"🎟️ سباق الموسم الآن — مرشحون"):"")
    +(f==="all"||f==="oscars"?grp("awards-oscars",byRow("oscars"),"🎬 الأوسكار 2026 — الفائزون"):"")
    +(f==="all"||f==="emmys"?grp("awards-emmys",byRow("emmys"),"📺 الإيمي 2026 — الفائزون"):"")
    +(f==="all"||f==="festivals"?grp("awards-festivals",byRow("festivals"),"🌍 المهرجانات الكبرى 2026"):"")
    +(f==="all"||f==="headlines"?grp("awards-headlines",headlines,"🗞️ حديث الجوائز",newsCard):"");
  return `<section class="plain" id="awards" aria-label="موسم الجوائز — الأوسكار والإيمي والمهرجانات">
    <div class="sec-head"><h2>موسم الجوائز&nbsp;🏆</h2>${viewAllBtn("awardsAll","موسم الجوائز 🏆")}</div>
    <div class="filters" role="group" aria-label="فلتر الجوائز" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[["all","الكل"],["season","سباق الموسم"],["oscars","الأوسكار"],["emmys","الإيمي"],["festivals","المهرجانات"],["headlines","حديث الجوائز"]].map(([k,l])=>`<button type="button" class="chip ${f===k?"on":""}" data-award-filter="${k}" aria-pressed="${f===k}">${l}</button>`).join("")}</div>
    ${scopeChips("awards")}<p class="dim releases-note">سجل موثّق لا ترشيحات: مرشحو الغولدن غلوب واختيار النقاد 2027، فائزو الأوسكار والإيمي 2026، وجوائز كان وفينيسيا وبرلين الكبرى — و«حديث الجوائز» يرصده الموقع بنفسه (${upd}) من مصادر الناشرين، كل خبر بمصدره وتاريخه.</p>
    ${rows||scopeEmpty("awards")||`<p class="notice">جارٍ رصد حديث الجوائز تلقائيًا… سيظهر هنا فور وصوله.</p>`}
  </section>`;
}
let awardsRefreshing=false;
async function refreshAwards(manual){
  if(awardsRefreshing) return;
  const cache=state.awardsCache;
  if(!manual&&cache?.fetchedAt&&Date.now()-cache.fetchedAt<30*60*1000) return;
  if(typeof navigator!=="undefined"&&navigator.onLine===false) return;
  awardsRefreshing=true;
  try{
    const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
    const j=await fetchProxyJson(base+"/awards"+(manual?"?refresh=1":""),15000,
      {attempts:1,race:true,cacheBust:manual?undefined:false});
    if(!j?.ok||!Array.isArray(j.items)) throw new Error("empty");
    const oldAr={}; (cache?.items||[]).forEach(x=>{ if(x.titleAr) oldAr[x.link]=x.titleAr; });
    j.items=j.items.filter(isAwardsHeadline);
    j.items.forEach(x=>{ if(oldAr[x.link]) x.titleAr=oldAr[x.link]; x.category="awards"; });
    state.awardsCache={fetchedAt:Date.now(),updatedAt:j.updatedAt||new Date().toISOString(),items:j.items};
    store.set("awards-cache",state.awardsCache); repaintTrendingBuzz();
    const ae=document.activeElement;
    if(!state.drawer&&!state.view&&!detailIsOpen(document.querySelector("#detail"))
       &&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)))
      refreshSectionById("awards",awardsSection);
    translateAwardsTitles();
  }catch{ scheduleAutoRetry("awards"); }
  finally{ awardsRefreshing=false; }
}
let awardsTrBusy=false;
async function translateAwardsTitles(){
  if(awardsTrBusy||!state.awardsCache) return; awardsTrBusy=true;
  try{
    const items=(state.awardsCache.items||[]).filter(x=>x.title&&!x.titleAr).slice(0,24);
    let changed=false;
    await Promise.all(items.map(async x=>{
      const tr=await translateAr(x.title).catch(()=>null);
      if(tr&&tr!==x.title){ x.titleAr=tr; changed=true; }
    }));
    if(changed){ store.set("awards-cache",state.awardsCache);
      if(state.view==="viewAll"&&String(state.viewAll?.key||"").startsWith("awards")){
        const body=$("#sideViewBody");
        if(body){ const st=body.scrollTop; body.innerHTML=viewAllSection(); wire(body); body.scrollTop=st; }
      }else if(!state.drawer&&!state.view&&!detailIsOpen(document.querySelector("#detail")))
        refreshSectionById("awards",awardsSection); }
    if((state.awardsCache.items||[]).some(x=>x.title&&!x.titleAr))
      setTimeout(()=>translateAwardsTitles(),20000);
  }catch{} finally{ awardsTrBusy=false; }
}

/* ===== v170 (Ahmad 16:56 «نفذ الباقي», A-vs-B excluded):
   «شباك التذاكر 🎟️» box-office race (Frames of Story idea) +
   «في مثل هذا اليوم 📅» anniversaries (Anime Press idea).
   Box office: IMDb weekend chart (domestic US/Canada weekend,
   labelled) + worldwide/domestic/international lifetime +
   budget + milestones, race bar vs the weekend leader. This is
   a chart/record, not a recommendation: a watched film stays
   visible with «شاهدته», like awards. On this day: Wikidata
   first-publication date month/day = today (user's local date),
   fame-ordered, IMDb-enriched; milestone anniversaries first.
   Both self-update (no manual button), view-all, ratings queue. */
const moneyAr=v=>{
  if(v==null||!Number.isFinite(Number(v))) return "—";
  const n=Number(v);
  if(n>=1e9) return (n/1e9).toFixed(2).replace(/\.?0+$/,"")+" مليار دولار";
  if(n>=1e6) return (n/1e6).toFixed(1).replace(/\.0$/,"")+" مليون دولار";
  if(n>=1e3) return Math.round(n/1e3)+" ألف دولار";
  return n+" دولار";
};
function boxOfficeItems(){ const a=state.boxOfficeCache?.items; return (Array.isArray(a)?a:[]).filter(x=>x&&x.title); }
function boxOfficeCard(x){
  const inLib=inLibraryTitle(x.title,x,x.year);
  const watched=isWatchedTitle(x.title,x.year,x);
  const top=boxOfficeItems()[0]?.weekendGross||0;
  const pct=top&&x.weekendGross?Math.max(2,Math.round(100*x.weekendGross/top)):0;
  const mult=x.budget&&x.worldwideGross?x.worldwideGross/x.budget:null;
  return `<li class="mini box-card" data-rec-context="boxoffice" data-card-title="${esc(x.title)}" data-card-year="${x.year||""}" data-card-type="movie">
    <button type="button" class="mini-poster" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="movie" aria-label="صفحة ${esc(x.title)}" style="border:0;padding:0;cursor:pointer;background:linear-gradient(165deg,${hue(x.title)},#120e1a 135%)">
      <span class="mini-fall font-display" dir="ltr" style="font-size:14px">${titleHtml(x.title)}</span>
      ${posterImg(x.title,"pimg",{year:x.year,type:x.type,poster:x.poster||null})}
      <span class="trend-rank" aria-label="المركز ${x.rank}">#${x.rank}</span>
      ${watched?`<span class="watched-badge">${actIcon("eye")}شاهدته</span>`:""}
    </button>
    <button type="button" class="mini-title" dir="ltr" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="movie" style="background:none;border:0;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:0">${titleHtml(x.title)}</button>
    <span class="mini-meta">فيلم${x.year?` · <span dir="ltr">${x.year}</span>`:""} · شباك التذاكر</span>
    ${genreChips(x.title,x)}
    <span class="box-evidence card-flex-zone">${x.milestone?`<button type="button" class="badge match badge-link" data-view-all="boxoffice-miles" data-view-all-title="إنجازات الشباك" aria-label="افتح إنجازات شباك التذاكر">🏆 تجاوز ${x.milestone>=1000?(x.milestone/1000)+" مليار":x.milestone+" مليون"} دولار عالميًا</button>`:""}
    <span class="money-lines">
      <span class="money-line"><span>نهاية الأسبوع (أمريكا وكندا)</span><b>${moneyAr(x.weekendGross)}</b></span>
      ${pct?`<span class="race-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>`:""}
      <span class="money-line"><span>الإجمالي العالمي</span><b>${moneyAr(x.worldwideGross)}</b></span>
      ${x.domesticGross!=null?`<span class="money-line"><span>أمريكا وكندا إجمالًا</span><b>${moneyAr(x.domesticGross)}</b></span>`:""}
      ${x.internationalGross!=null?`<span class="money-line"><span>بقية العالم</span><b>${moneyAr(x.internationalGross)}</b></span>`:""}
      ${x.budget?`<span class="money-line"><span>الميزانية المعلنة</span><b>${moneyAr(x.budget)}</b></span>`:""}
      ${mult&&mult>=1?`<span class="money-line"><span>العالمي مقابل الميزانية</span><b dir="ltr">×${mult.toFixed(1)}</b></span>`:""}
    </span></span>
    ${ratingsRow(x.title,x.imdbRating??null,x.year)}
    ${myRatingBox(x.title,x.year)}
    <span class="mini-actions">
      ${inLib&&!watched?actBtn("disabled","✓","في قائمتك"):watched?"":actBtn(`data-mini-add="${esc(x.title)}" data-mini-year="${x.year||""}" data-mini-type="movie"`,"➕","أضفه","btn-accent",`أضفه لقائمتي: ${esc(x.title)}`)}
      ${watchedBtn(x.title,x.year,"movie",x)}
      ${whereBtn(x.title,x.year,"movie")}
    </span></li>`;
}
function boxOfficeSection(){
  const items=boxOfficeItems();
  const f=state.boxFilter||"all";
  const c=state.boxOfficeCache||{};
  const weekend=c.weekendStart&&c.weekendEnd
    ?`نهاية أسبوع ${dateLabelAr(c.weekendStart)} – ${dateLabelAr(c.weekendEnd)}`:"أحدث نهاية أسبوع";
  const upd=c.fetchedAt?`آخر تحديث: ${new Date(c.fetchedAt).toLocaleString("ar-EG-u-nu-latn",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"})}`:"يُحدَّث تلقائيًا عند الفتح";
  const sItems=items.filter(x=>scopePass("boxoffice",x));
  const byWorld=[...sItems].filter(x=>x.worldwideGross!=null).sort((a,b)=>b.worldwideGross-a.worldwideGross);
  const miles=sItems.filter(x=>x.milestone);
  const grp=(key,list,title)=>list.length?`<div class="row-head"><h3 class="row-title">${glueEmoji(title)} (${list.length})</h3>${viewAllBtn(key,title)}</div><ul class="hrow">${list.map(boxOfficeCard).join("")}</ul>`:"";
  const rows=(f==="all"||f==="race"?grp("boxoffice-race",sItems,"🏁 سباق نهاية الأسبوع"):"")
    +(f==="all"||f==="world"?grp("boxoffice-world",byWorld,"🌍 الأعلى عالميًا الآن"):"")
    +(f==="all"||f==="miles"?grp("boxoffice-miles",miles,"🏆 إنجازات الشباك"):"");
  return `<section class="plain" id="boxoffice" aria-label="شباك التذاكر">
    <div class="sec-head"><h2>شباك التذاكر&nbsp;🎟️</h2>${viewAllBtn("boxofficeAll","شباك التذاكر 🎟️")}</div>
    <div class="filters upd-filters" role="group" aria-label="فلتر شباك التذاكر">${[["all","الكل"],["race","السباق"],["world","العالمي"],["miles","الإنجازات"]].map(([k,l])=>`<button type="button" class="chip ${f===k?"on":""}" data-box-filter="${k}" aria-pressed="${f===k}">${l}</button>`).join("")}</div>
    ${scopeChips("boxoffice")}<p class="dim releases-note">${weekend} (${upd}): رقم نهاية الأسبوع لأمريكا وكندا من جدول IMDb، والإجمالي العالمي والمحلي والدولي من IMDb أيضًا — الشريط الذهبي نسبة كل فيلم إلى متصدر الأسبوع. ما شاهدته يبقى ظاهرًا وعليه «شاهدته» لأنه جدول لا ترشيح.</p>
    ${rows||scopeEmpty("boxoffice")||`<p class="notice">جارٍ رصد شباك التذاكر تلقائيًا… سيظهر هنا فور وصوله، دون أي ضغط منك.</p>`}
  </section>`;
}
let boxOfficeRefreshing=false;
async function refreshBoxOffice(manual){
  if(boxOfficeRefreshing) return;
  const cache=state.boxOfficeCache;
  if(!manual&&cache?.fetchedAt&&Date.now()-cache.fetchedAt<30*60*1000) return;
  if(typeof navigator!=="undefined"&&navigator.onLine===false) return;
  boxOfficeRefreshing=true;
  try{
    const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
    const j=await fetchProxyJson(base+"/boxoffice"+(manual?"?refresh=1":""),15000,
      {attempts:1,race:true,cacheBust:manual?undefined:false});
    if(!j?.ok||!j.items?.length) throw new Error("empty");
    state.boxOfficeCache={fetchedAt:Date.now(),updatedAt:j.updatedAt||new Date().toISOString(),
      weekendStart:j.weekendStart,weekendEnd:j.weekendEnd,items:j.items};
    store.set("boxoffice-cache",state.boxOfficeCache); repaintTrendingBuzz();
    j.items.forEach(x=>{ if(x.poster&&posterAllowed(x.title,x.poster,x)&&!posterCache[x.title]) posterCache[x.title]=x.poster; });
    schedulePosterCacheSave();
    const ae=document.activeElement;
    if(state.view==="viewAll"&&String(state.viewAll?.key||"").startsWith("boxoffice")){
      const body=$("#sideViewBody");
      if(body){ const st=body.scrollTop; body.innerHTML=viewAllSection(); wire(body); body.scrollTop=st; }
    }else if(!state.drawer&&!state.view&&!detailIsOpen(document.querySelector("#detail"))
       &&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)))
      refreshSectionById("boxoffice",boxOfficeSection);
    scheduleRtLb(300);
  }catch{ scheduleAutoRetry("boxoffice"); }
  finally{ boxOfficeRefreshing=false; }
}
function onThisDayItems(){
  const now=new Date();
  const c=state.onThisDayCache;
  if(!c||c.month!==now.getMonth()+1||c.day!==now.getDate()) return [];
  return (Array.isArray(c.items)?c.items:[]).filter(x=>x&&x.title);
}
function onThisDayCard(x){
  const inLib=inLibraryTitle(x.title,x,x.year);
  const watched=isWatchedTitle(x.title,x.year,x);
  return `<li class="mini onday-card" data-rec-context="onday" data-card-title="${esc(x.title)}" data-card-year="${x.year||""}" data-card-type="${x.type||"movie"}">
    <button type="button" class="mini-poster" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="${x.type||"movie"}" aria-label="صفحة ${esc(x.title)}" style="border:0;padding:0;cursor:pointer;background:linear-gradient(165deg,${hue(x.title)},#120e1a 135%)">
      <span class="mini-fall font-display" dir="ltr" style="font-size:14px">${titleHtml(x.title)}</span>
      ${posterImg(x.title,"pimg",{year:x.year,type:x.type,poster:x.poster||null})}
      ${watched?`<span class="watched-badge">${actIcon("eye")}شاهدته</span>`:""}
    </button>
    <button type="button" class="mini-title" dir="ltr" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="${x.type||"movie"}" style="background:none;border:0;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:0">${titleHtml(x.title)}</button>
    <span class="mini-meta">${TYPE_AR[x.type]||"فيلم"} · <span dir="ltr">${x.year}</span></span>
    <button type="button" class="badge match onday-badge badge-link" data-view-all="${x.milestone?"onday-miles":"ondayAll"}" data-view-all-title="في مثل هذا اليوم" aria-label="افتح في مثل هذا اليوم">${x.milestone?`🎂 ${x.milestone} عامًا اليوم`:`📅 منذ ${x.yearsAgo} ${x.yearsAgo===1?"عام":x.yearsAgo===2?"عامين":x.yearsAgo<=10?"أعوام":"عامًا"}`}</button>
    <span class="mini-meta">صدر في مثل هذا اليوم: ${dateLabelAr(x.releaseDate)}</span>
    ${genreChips(x.title,x)}
    ${ratingsRow(x.title,x.imdbRating??null,x.year)}
    ${myRatingBox(x.title,x.year)}
    ${cardSynopsisHtml(x.title,x.year,x.type||"movie")}
    <span class="mini-actions">
      ${inLib&&!watched?actBtn("disabled","✓","في قائمتك"):watched?"":actBtn(`data-mini-add="${esc(x.title)}" data-mini-year="${x.year||""}" data-mini-type="${x.type||"movie"}"`,"➕","أضفه","btn-accent",`أضفه لقائمتي: ${esc(x.title)}`)}
      ${watchedBtn(x.title,x.year,x.type||"movie",x)}
      ${whereBtn(x.title,x.year,x.type||"movie")}
    </span></li>`;
}
function onThisDaySection(){
  const items=onThisDayItems();
  const f=state.ondayFilter||"all";
  const today=new Date().toLocaleDateString("ar-EG-u-nu-latn",{day:"numeric",month:"long"});
  const sItems=items.filter(x=>scopePass("onday",x));
  const miles=sItems.filter(x=>x.milestone);
  const classic=sItems.filter(x=>x.year&&x.year<1980);
  const modern=sItems.filter(x=>x.year&&x.year>=1980);
  const grp=(key,list,title)=>list.length?`<div class="row-head"><h3 class="row-title">${glueEmoji(title)} (${list.length})</h3>${viewAllBtn(key,title)}</div><ul class="hrow">${list.map(onThisDayCard).join("")}</ul>`:"";
  const rows=(f==="all"||f==="miles"?grp("onday-miles",miles,"🎂 محطات كبرى اليوم"):"")
    +(f==="all"||f==="modern"?grp("onday-modern",modern,"🎬 ذكريات حديثة"):"")
    +(f==="all"||f==="classic"?grp("onday-classic",classic,"🏛️ كلاسيكيات خالدة"):"");
  return `<section class="plain" id="onday" aria-label="في مثل هذا اليوم">
    <div class="sec-head"><h2>في مثل هذا اليوم&nbsp;📅</h2>${viewAllBtn("ondayAll","في مثل هذا اليوم 📅")}</div>
    <div class="filters upd-filters" role="group" aria-label="فلتر في مثل هذا اليوم">${[["all","الكل"],["miles","محطات"],["modern","حديثة"],["classic","كلاسيكية"]].map(([k,l])=>`<button type="button" class="chip ${f===k?"on":""}" data-onday-filter="${k}" aria-pressed="${f===k}">${l}</button>`).join("")}</div>
    ${scopeChips("onday")}<p class="dim releases-note">${today}: أفلام صدرت أول مرة في هذا اليوم من سنوات مضت، مرتبة بالأشهر — التاريخ من Wikidata (أول إصدار/عرض موثق، وقد تختلف دولة الإصدار الأول) والبوستر والتقييم من IMDb. يتجدد وحده كل يوم.</p>
    ${rows||scopeEmpty("onday")||`<p class="notice">جارٍ جمع ذكريات اليوم تلقائيًا… ستظهر هنا فور وصولها، دون أي ضغط منك.</p>`}
  </section>`;
}
let onThisDayRefreshing=false;
async function refreshOnThisDay(manual){
  if(onThisDayRefreshing) return;
  const now=new Date(), month=now.getMonth()+1, day=now.getDate();
  const cache=state.onThisDayCache;
  if(!manual&&cache?.month===month&&cache?.day===day&&cache?.items?.length) return;
  if(typeof navigator!=="undefined"&&navigator.onLine===false) return;
  onThisDayRefreshing=true;
  try{
    const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
    const j=await fetchProxyJson(`${base}/onthisday?month=${month}&day=${day}`+(manual?"&refresh=1":""),30000,
      {attempts:1,race:true,cacheBust:manual?undefined:false});
    if(!j?.ok||!j.items?.length) throw new Error("empty");
    state.onThisDayCache={fetchedAt:Date.now(),updatedAt:j.updatedAt||new Date().toISOString(),
      month:j.month,day:j.day,items:j.items};
    store.set("onthisday-cache",state.onThisDayCache);
    j.items.forEach(x=>{ if(x.poster&&posterAllowed(x.title,x.poster,x)&&!posterCache[x.title]) posterCache[x.title]=x.poster; });
    schedulePosterCacheSave();
    const ae=document.activeElement;
    if(state.view==="viewAll"&&String(state.viewAll?.key||"").startsWith("onday")){
      const body=$("#sideViewBody");
      if(body){ const st=body.scrollTop; body.innerHTML=viewAllSection(); wire(body); body.scrollTop=st; }
    }else if(!state.drawer&&!state.view&&!detailIsOpen(document.querySelector("#detail"))
       &&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)))
      refreshSectionById("onday",onThisDaySection);
    scheduleRtLb(300);
  }catch{ scheduleAutoRetry("onday"); }
  finally{ onThisDayRefreshing=false; }
}
/* v167 (Ahmad 15:38): «مش لازم المستخدم يضغط حدث الان، المفروض
   التحديث لحظي، الموقع لوحده متابع آخر المستجدات». No manual
   refresh buttons anywhere: feeds refresh on open, on return, on
   reconnect, every 5 minutes while open (each feed's own TTL
   gates the network), and a failed feed retries by itself. */
const autoRetryTimers={};
function scheduleAutoRetry(feed){
  if(autoRetryTimers[feed]) return;
  autoRetryTimers[feed]=setTimeout(()=>{ delete autoRetryTimers[feed];
    if(document.visibilityState==="visible") autoRefreshFeeds(); },60000);
}
function autoRefreshFeeds(){
  refreshReleases(false); refreshNews(false);
  refreshTrending(false); refreshAwards(false);
  refreshBoxOffice(false); refreshOnThisDay(false);
}
setInterval(()=>{ if(document.visibilityState==="visible") autoRefreshFeeds(); },5*60*1000);

/* v170 (Ahmad 17:32-17:36): «لأنك منحت Memories of Murder 9»
   filled its endless page with Groundhog Day / Paddington /
   Matrix / Klaus — vaEndless appended the WHOLE pool after the
   related titles. Relation is now a hard gate everywhere the row
   promises kinship: shared primary genre or 2+ shared genres,
   animation/family/comedy only when the anchor itself has them
   (or 2+ shared). «المزيد» = NEW related titles only, until exhausted. */
function relatedToAnchor(genres,anchorGenres){
  const gs=genres||[], shared=gs.filter(g=>anchorGenres.includes(g));
  if(shared.length>=2) return {ok:true,shared};
  if(shared.length===1&&shared[0]===anchorGenres[0]
     &&!gs.some(g=>["animation","family","comedy"].includes(g)&&!anchorGenres.includes(g)))
    return {ok:true,shared};
  return {ok:false,shared};
}
/* v170 (Ahmad 17:08): every new section keeps the GLOBAL row as
   the primary, with optional «عربي وآسيوي» and «أنمي» subsections
   for different tastes. One scope filter per section, equal
   thirds, global is the default and never disappears. */
function scopeOf(x){
  const title=x?.title||"", text=normTitle(title+" "+(x?.originalTitle||"")+" "+(x?.summary||""));
  const cat=typeof categoryOf==="function"?categoryOf(title):null;
  const inPool=(pool,cats)=>{ try{ return (pool||[]).some(([t,y,ty,c])=>(!cats||cats.includes(c))&&text.includes(normTitle(t))); }catch{ return false; } };
  if(x?.type==="anime"||x?.chart==="anime"||cat==="anime-japanese"
     ||(x?.genres||[]).some(g=>/animation|anime/i.test(g))
     ||inPool(typeof ANIMATION_POOL!=="undefined"?ANIMATION_POOL:[],["japanese"]))
    return "anime";
  if(["arabic","japanese","korean","chinese","indian","turkish"].includes(cat)
     ||/[\u0600-\u06FF]/.test(title)
     ||inPool(typeof ARAB_ASIAN_POOL!=="undefined"?ARAB_ASIAN_POOL:[],null))
    return "arabAsian";
  return "global";
}
const scopeOfSection=s=>(state.scopeFilters||{})[s]||"global";
const scopePass=(s,x)=>{ const sc=scopeOfSection(s); return sc==="global"||scopeOf(x)===sc; };
function scopeChips(s){
  const sc=scopeOfSection(s);
  return `<div class="filters scope-filters" role="group" aria-label="نطاق القسم: عالمي أو عربي وآسيوي أو أنمي">${[["global","🌍 عالمي"],["arabAsian","عربي وآسيوي"],["anime","أنمي"]].map(([k,l])=>`<button type="button" class="chip ${sc===k?"on":""}" data-scope-filter="${s}:${k}" aria-pressed="${sc===k}">${l}</button>`).join("")}</div>`;
}
const scopeEmpty=s=>scopeOfSection(s)!=="global"?`<p class="notice">لا عناوين ${scopeOfSection(s)==="anime"?"أنمي":"عربية وآسيوية"} في هذا القسم الآن — «عالمي» هو الأساسي، وستظهر هنا فور وصولها.</p>`:"";
function discoverySection(){
  const topRated=[...state.movies].filter(m=>m.rating>=8).sort((a,b)=>b.rating-a.rating)[0];
  const anchor=topRated?.title;
  const anchorRating=topRated?.rating;
  const f=state.discFilter;
  /* v83: long, diverse, taste-ranked rows, deduped across the whole
     section — no row of 1-3 titles, no title repeated row to row.
     v163 (Ahmad 14:30): rows used to take() sequentially, so
     because/genre/want/fresh consumed the eligible pool first and
     «اكتشاف جديد لك» — fifth in line — got ONE title (Spider-Verse,
     which he had watched+rated; its evidence had not landed when
     the row painted, and deleting it orphaned the heading).
     Now every row's candidates are built first, filtered by the
     SAME watched/rated/library gate, and allocated ROUND-ROBIN:
     no row starves while another hoards 18, optional rows only
     join when the pool can feed them, and a row that cannot reach
     a respectable count is dropped and its titles redistributed
     instead of rendering a lonely card under a heading. */
  const used=new Set();
  const take=(items,limit)=>{ const out=[];
    for(const x of items){ const k=normTitle(x.title);
      if(used.has(k)||!discPass(x)||(!x._ownWant&&isExcludedTitle(x.title,x.year,x.type,x))) continue;
      used.add(k); out.push(x); if(out.length>=limit) break; }
    return out; };
  const anchorGenres=new Set((typeof GENRE_OF!=="undefined"&&GENRE_OF[anchor])||topRated?.genres||[]);
  /* v167 (Ahmad 15:36 «ايه علاقة ده بـMemories of Murder»): the
     because row had NO relation gate — Over the Garden Wall and
     Kaguya share ZERO genres with Memories of Murder (crime/
     mystery/thriller) yet diverseOrder interleaved them to the
     front. Now: at least one shared genre is required, two-plus
     shared genres rank first, same type as the anchor is preferred,
     and the card line states the shared genres explicitly. */
  const anchorGenreList=[...anchorGenres];
  const becauseRaw=personalize(allPoolTuples())
    .map(r=>{ const rel=relatedToAnchor((typeof GENRE_OF!=="undefined"&&GENRE_OF[r.title])||[],anchorGenreList);
      return {...r,_g:rel.shared.length,_shared:rel.shared,_rel:rel.ok,
        why:rel.shared.length?`${r.why} يشاركه ${rel.shared.map(g=>(GENRES.find(([k])=>k===g)||[])[1]||g).join(" و")}.`:r.why}; })
    .filter(r=>r._rel)
    .sort((a,b)=>((b._g>=2)-(a._g>=2))||(b._g*6+b.score+(b.type===topRated?.type?3:0))-(a._g*6+a.score+(a.type===topRated?.type?3:0)));
  const becauseOrdered=nationalShareOrder(becauseRaw);
  const genreCounts={};
  state.genrePrefs.liked.forEach(g=>genreCounts[g]=(genreCounts[g]||0)+3);
  state.movies.forEach(m=>{ if(m.fav||m.rating>=8)
    ((m.genres&&m.genres.length?m.genres:(typeof GENRE_OF!=="undefined"?GENRE_OF[m.title]:null))||[])
      .forEach(g=>genreCounts[g]=(genreCounts[g]||0)+(m.fav?2:1)); });
  const topGenre=Object.entries(genreCounts).sort((a,b)=>b[1]-a[1])[0]?.[0];
  const genreLabelAr=(GENRES.find(([k])=>k===topGenre)||[])[1];
  const want=take(state.movies.filter(m=>m.status==="want"&&!isWatchedTitle(m.title,m.year)&&isReleasedTitle(m.title,m.year,m))
    .map(m=>({title:m.title,year:m.year,type:m.type,imdb:m.imdb||metaFor(m.title).imdb,_ownWant:true})),24);
  const fresh=take(UPDATES.filter(u=>u[2]==="recent"&&isReleasedTitle(u[0],u[4])&&!state.notForMe.includes(u[0].toLowerCase())&&!isWatchedTitle(u[0],u[4])&&!inLibraryTitle(u[0],null,u[4]))
    .map(u=>({title:u[0],year:u[4],type:"movie",imdb:null,why:u[3],venue:u[6]}))
,18);
  const moodTuples=[...(REC_POOL[state.mood]||[]),...(MOOD_RELATED[state.mood]||[]).flatMap(k=>REC_POOL[k]||[])];
  const eligible=list=>{ const seen=new Set(),out=[];
    for(const x of list||[]){ const k=normTitle(x.title);
      if(seen.has(k)||used.has(k)||!discPass(x)||isExcludedTitle(x.title,x.year,x.type,x)) continue;
      seen.add(k); out.push(x); }
    return out; };
  const cand={
    because:eligible(topRated?becauseOrdered.slice(0,48):[]),
    genre:eligible(topGenre?diverseOrder(personalize(allPoolTuples()
      .filter(([t])=>((typeof GENRE_OF!=="undefined"&&GENRE_OF[t])||[]).includes(topGenre))),36):[]),
    freshNew:eligible(fillRow(allPoolTuples(),48,new Set())),
    moodRow:eligible(fillRow(moodTuples,36,new Set())),
    mixed:eligible(fillRow([...(typeof ARAB_ASIAN_POOL!=="undefined"?ARAB_ASIAN_POOL:[]).map(([t,y,ty,cat,w])=>[t,y,ty,86,`${CAT_AR[cat]} · ${w}`]),
      ...(typeof ANIMATION_POOL!=="undefined"?ANIMATION_POOL:[]).map(([t,y,ty,cat,w])=>[t,y,ty,86,`${CAT_AR[cat]} · ${w}`])],36,new Set())),
    strong:eligible(fillRow(REC_POOL.strong||[],36,new Set()))
      .map(r=>({...r,why:r.imdb?`ترشيح قوي بتقييم IMDb ${Number(r.imdb).toFixed(1)} — ${r.why}`:r.why})),
  };
  const unionSize=new Set(Object.values(cand).flat().map(x=>normTitle(x.title))).size;
  /* allocation priority: primary taste row, discovery, mood first;
     genre/mixed/strong join only when the pool can feed >=6 each */
  const specs=[];
  const addSpec=(key,optional)=>{ if(!cand[key].length) return;
    if(optional&&(cand[key].length<4||unionSize<(specs.length+1)*6)) return;
    specs.push(key); };
  addSpec(topRated?"because":"strong",false);
  addSpec("freshNew",false);
  addSpec("moodRow",false);
  addSpec("genre",true);
  addSpec("mixed",true);
  if(topRated) addSpec("strong",true);
  const allocated={because:[],genre:[],freshNew:[],moodRow:[],mixed:[],strong:[]};
  if(specs.length){
    const cap=Math.max(6,Math.min(18,Math.ceil(unionSize/specs.length)));
    const taken=new Set(used), cursor={};
    let progressed=true;
    while(progressed){ progressed=false;
      for(const key of specs){
        if(allocated[key].length>=cap) continue;
        const list=cand[key];
        /* v183: a home row itself keeps proportion — excess of one
           national cinema is skipped this round (not taken, not
           lost: it can enter after eight places, or via «عرض الكل»),
           so other rows taking world titles can never leave this
           row as an Indian/Korean/… wall. «تنويعة الليلة» is the
           labelled mixed lane and keeps its own balance. */
        const i=list.findIndex(x=>!taken.has(normTitle(x.title))
          &&(key==="mixed"||shareEligible(x,allocated[key])));
        if(i<0) continue;
        taken.add(normTitle(list[i].title));
        allocated[key].push(list[i]); progressed=true;
      } }
    /* a row left with <4 while others are healthy is dropped and
       its titles redistributed — never a 1-card «اكتشاف» again */
    const totalAlloc=specs.reduce((n,k)=>n+allocated[k].length,0);
    for(const key of [...specs]){
      if(allocated[key].length>=4||specs.length<=1) continue;
      if(totalAlloc<8&&allocated[key].length>=2) continue;
      const orphans=allocated[key]; allocated[key]=[];
      specs.splice(specs.indexOf(key),1);
      for(const x of orphans){
        const home=specs.find(k=>allocated[k].length<18);
        if(home) allocated[home].push(x);
      } }
  }
  const because=allocated.because, genreRow=allocated.genre,
    newRow=allocated.freshNew, moodRow=allocated.moodRow,
    mixed=allocated.mixed, strongRow=allocated.strong;
  /* v178: «أنمي» on home is a taste mix — Japanese + world,
     animated films + animated series — in every row, never a
     wall of one kind because scores happened to cluster. */
  if(f.type==="anime")
    for(const arr of [because,genreRow,newRow,moodRow,mixed,strongRow,want,fresh])
      arr.splice(0,arr.length,...mixAnimeOrder(arr));
  const row=(key,title,plain,items,context)=>items.length?`<div class="row-head"><h3 class="row-title">${glueEmoji(title)}</h3>${viewAllBtn(key,plain,context)}</div><ul class="hrow">${items.map(x=>miniCard({...x,context})).join("")}</ul>`:"";
  /* v157: rows in the same take() order as before; the empty notice
     now shows only when NO row survived the filters.
     v163: every row carries «عرض الكل» — endless taste recs in a
     side page, back to this exact place. */
  const rowsHtml=[
    topRated?row("because",`<span class="because-head"><span class="because-lead">لأنك منحت</span><bdi class="because-anchor" dir="auto" title="${esc(anchor)}">${esc(anchor)}</bdi><span class="because-rate" dir="ltr">${anchorRating}&nbsp;⭐</span></span>`,`لأنك منحت ${anchor} ${anchorRating} ⭐`,because):row("strong","⭐ ترشيحات قوية","ترشيحات قوية ⭐",strongRow),
    genreRow.length?row("genre",`من أنواعك المفضلة: ${esc(genreLabelAr||"")} ♥`,`من أنواعك المفضلة: ${genreLabelAr||""} ♥`,genreRow):"",
    row("want","من قائمة مشاهدتك 🍿","من قائمة مشاهدتك 🍿",want,"own"),
    row("fresh","صدر حديثًا 📺","صدر حديثًا 📺",fresh),
    row("new","اكتشاف جديد لك 🧭","اكتشاف جديد لك 🧭",newRow),
    row("moodRow","مزاج الليلة 🌙","مزاج الليلة 🌙",moodRow),
    row("mixed","تنويعة الليلة 🌍 — عربي وآسيوي وأنيميشن","تنويعة الليلة 🌍 — عربي وآسيوي وأنيميشن",mixed),
    topRated&&strongRow.length?row("strong","⭐ ترشيحات قوية","ترشيحات قوية ⭐",strongRow):""
  ].filter(Boolean).join("");
  return `<section class="plain" id="discover" aria-label="اكتشف">
    <div class="sec-head"><h2>${topRated?"اكتشف وفق ذوقك 🎬":"اكتشف — ترشيحات قوية ⭐"}</h2>${viewAllBtn("discoverAll",topRated?"اكتشف وفق ذوقك 🎬":"اكتشف — ترشيحات قوية ⭐")}</div>
    ${topRated?"":`<p class="dim">ترشيحات قوية عالية التقييم. أضف وقيّم، وسيتشكل ذوقك هنا تدريجيًا.</p>`}
    <!-- v155: «بثّ فقط»/«لم أشاهده بعد» removed (lies). v157 (Ahmad
         13:29–13:30): type row and rating-toggle row separated +
         summary; the arbitrary year filter is gone entirely. -->
    <div class="filters disc-types" role="group" aria-label="نوع العمل">
      ${CATEGORY_OPTIONS.map(([k,l])=>`<button type="button" class="chip${f.type===k?" on":""}" data-disc-type="${k}" aria-pressed="${f.type===k}" aria-label="${k==="all"?"كل الأنواع":k==="anime"?"أنمي وأنيميشن فقط — ياباني وعالمي، أفلامًا ومسلسلات":l+" فقط"}">${l}</button>`).join("")}
    </div>
    <div class="filters disc-toggles" role="group" aria-label="فلاتر إضافية تعمل مع النوع">
      <button type="button" class="chip${f.minRating?" on":""}" data-disc-rating aria-pressed="${!!f.minRating}" aria-label="تقييم IMDb 8 فأكثر">${f.minRating?"✓":"★"} تقييم 8 فأكثر</button>
    </div>
    <p class="disc-active" aria-live="polite">المعروض الآن: <b>${discSummaryText(f)}</b>${f.minRating?" — اضغط فلتر التقييم مرة أخرى لإلغائه.":""}${(f.type!=="all"||f.minRating)?` <button type="button" class="disc-reset" data-disc-reset>إعادة ضبط الكل</button>`:""}</p>
    ${rowsHtml||`<p class="notice">لا عناوين تطابق هذه الفلاتر الآن. <button type="button" class="btn" data-disc-reset>أعد ضبط الفلاتر</button></p>`}
  </section>`;
}

/* ===== v163 (Ahmad): «عرض الكل» for EVERY home section/row.
   One side page per section: recommendation rows continue
   endlessly (primary row first, then taste-ranked fill from the
   whole pool, then «المزيد» appends NEW related titles until the
   known related universe is exhausted — never a reshuffle, never watched/rated/library/unreleased), own lists
   (want/watched/library/coming) show everything paginated.
   Back returns to the exact home scroll + row scroll (openView /
   closeView capture above). */
/* v167: a heading's trailing emoji/star is glued to its last word
   (NBSP) so it can never drop alone under the title — every row
   head, every section, not just «لأنك منحت … ⭐». */
const glueEmoji=s=>String(s).replace(/\s+([\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F]+)$/u,"\u00A0$1");
function viewAllBtn(key,title,context){
  return `<button type="button" class="view-all-btn" data-view-all="${esc(key)}" data-view-all-title="${esc(title)}"${context?` data-view-all-context="${esc(context)}"`:""} aria-haspopup="dialog" aria-label="عرض الكل: ${esc(title)}">عرض الكل</button>`;
}
function openViewAll(key,title,context){
  state.viewAll={key,title:title||"عرض الكل",context:context||null};
  /* v178: every «عرض الكل» opens on «الكل» — the whole universe of
     that page — with the home category bar on top to customize. */
  state.viewAllCategory="all";
  state.pageLimits.viewAll=PAGE_SIZE;
  openView("viewAll","viewAll");
  /* v168: opening the page itself wakes its feed + translation —
     the user never waits on a home-section refresh he cannot see. */
  if(String(key).startsWith("news")){ refreshNews(false); translateNewsTitles(); }
  if(String(key).startsWith("awards")){ refreshAwards(false); translateAwardsTitles(); }
  if(String(key).startsWith("trending")) refreshTrending(false);
  if(String(key).startsWith("boxoffice")) refreshBoxOffice(false);
  if(String(key).startsWith("onday")) refreshOnThisDay(false);
}
function vaDedupPush(out,seen,list,pass){
  for(const x of list||[]){ if(!x||!x.title) continue;
    /* v178: identity dedupe, not exact title+year — The Boy and
       the Heron arrived twice (2023 pool + feed copy under a
       territory year / original title, different poster). */
    if(out.some(y=>sameWork(y,x))) continue;
    if(pass&&!pass(x)) continue;
    seen.add(normTitle(canonTitle(x.title))+"|"+(x.year||"")); out.push(x); }
  return out;
}
function vaEndless(primary,useDiscFilter,onlyFn){
  const seen=new Set(), out=[];
  const pass=x=>!isExcludedTitle(x.title,x.year,x.type,x)
    &&isReleasedTitle(x.title,x.year,x)
    &&(!onlyFn||onlyFn(x))
    /* v178: the page's own category bar decides the type here —
       «الكل» inside the page really is everything in its universe,
       even if home discovery is currently filtered to anime. The
       home 8+ rating toggle still ANDs via discPass. */
    &&(!useDiscFilter||discPass(x,state.viewAllCategory||"all"));
  vaDedupPush(out,seen,primary,pass);
  /* v170 (Ahmad 17:37): «المزيد» brings NEW titles, never the same
     list reshuffled. The candidate universe is every title the
     site knows — taste pool, strong pool, awards record, releases,
     trending, box office, on-this-day — all through the SAME
     relation/theme gate (onlyFn), so a «because you rated X» page
     stays kin to X until every related title known is exhausted.
     Dedup is title+year: versions never collapse into each other. */
  vaDedupPush(out,seen,diverseOrder(personalize(allPoolTuples()),999),pass);
  vaDedupPush(out,seen,personalize(REC_POOL.strong||[]),pass);
  const feedTitles=[
    ...(typeof AWARDS_RECORD!=="undefined"?AWARDS_RECORD:[]),
    ...releasesItems(),
    ...(()=>{ try{ const t=trendingItems(); return [...t.movies,...t.series,...t.anime]; }catch{ return []; } })(),
    ...(typeof boxOfficeItems==="function"?boxOfficeItems():[]),
    ...(typeof onThisDayItems==="function"?onThisDayItems():[]),
  ].map(x=>({title:canonTitle(x.title),originalTitle:x.originalTitle||null,
    year:x.year||null,type:x.type||"movie",chart:x.chart||null,kind:x.kind||null,format:x.format||null,
    ext:x.ext||(x.imdbId?{imdb:x.imdbId}:null),
    genres:x.genres||null,imdb:x.imdbRating??x.imdb??null,poster:x.poster||null,
    why:x.why||"عنوان مرتبط من أقسام الموقع الحية."}));
  vaDedupPush(out,seen,feedTitles,pass);
  return nationalShareOrder(out);
}
function viewAllData(key){
  const rec=(items,note)=>({items,kind:"mini",context:null,endless:true,note});
  if(key==="want"){
    const items=sortPersonalList(state.movies.filter(m=>m.status==="want"&&!isWatchedTitle(m.title,m.year))
      .map(m=>({title:m.title,year:m.year,type:m.type,imdb:m.imdb||metaFor(m.title).imdb,id:m.id,rating:m.rating||null,genres:m.genres,_ownWant:true})));
    return {items,kind:"mini",context:"own",endless:false,
      note:"كل قائمة مشاهدتك — الصادر والقادم، اضغط أي عنوان لصفحته."};
  }
  if(key==="watchedAll") return {items:watchedItems(),kind:"watched",context:null,endless:false,
    note:"كل ما شاهدته — ولن يظهر في الترشيحات مجددًا."};
  if(key==="libraryAll") return {items:libraryList(true),kind:"library",context:null,endless:false,
    note:"مكتبتك كاملة — شريط التصنيف أعلى الصفحة يختار الكل أو الأفلام أو المسلسلات أو الأنمي، وترتيبك الحالي محفوظ."};
  if(key.startsWith("trending")){
    const {movies,series,anime}=trendingItems();
    const buzz=trendingBuzz([...movies,...series,...anime]);
    const items=key==="trending-movie"?movies:key==="trending-series"?series
      :key==="trending-anime"?anime:key==="trending-buzz"?buzz:[...movies,...series,...anime];
    return {items,kind:"trending",context:null,endless:false,
      note:key==="trending-buzz"
        ?"عناوين رائجة تسندها إشارة حقيقية أخرى — أخبار اليوم أو حديث الجوائز أو شباك التذاكر أو صدور قريب/حديث أو صعود حاد في القائمة — مرتبة بقوة الإشارات، وكل بطاقة مكتوب عليها دليلها."
        :"ترتيب حقيقي من IMDb وAniList — الرقم على البوستر هو المركز الفعلي، و▲▼ الحركة منذ آخر تحديث على جهازك."};
  }
  if(key.startsWith("news")){
    const all=newsItems();
    const items=key==="news-trailer"?all.filter(x=>x.category==="trailer")
      :key==="news-production"?all.filter(x=>x.category==="filming"||x.category==="post")
      :key==="news-headlines"?all.filter(x=>x.category==="news"):all;
    return {items,kind:"news",context:null,endless:false,
      note:"أحدث ما رصده الموقع بنفسه — كل خبر بمصدره وتاريخ نشره، والشائعات مستبعدة."};
  }
  if(key.startsWith("awards")){
    const headlines=awardsHeadlines();
    const items=key==="awards-headlines"?headlines
      :key==="awardsAll"?[...mergeAwardTitles(AWARDS_RECORD),...headlines]
      :mergeAwardTitles(AWARDS_RECORD.filter(x=>"awards-"+x.row===key));
    return {items,kind:"awards",context:null,endless:false,
      note:"سجل موثّق: مرشحون وفائزون ونجوم — الأوسكار والإيمي والمهرجانات وسباق الموسم، وحديث الجوائز بمصدره وتاريخه."};
  }
  if(key.startsWith("boxoffice")){
    const items=boxOfficeItems();
    const list=key==="boxoffice-world"?[...items].filter(x=>x.worldwideGross!=null).sort((a,b)=>b.worldwideGross-a.worldwideGross)
      :key==="boxoffice-miles"?items.filter(x=>x.milestone):items;
    return {items:list,kind:"boxoffice",context:null,endless:false,
      note:"سباق نهاية الأسبوع (أمريكا وكندا) والإجمالي العالمي من IMDb — الشريط الذهبي نسبة كل فيلم إلى متصدر الأسبوع.",empty:"جارٍ رصد شباك التذاكر تلقائيًا… سيظهر الجدول هنا فور وصوله."};
  }
  if(key.startsWith("onday")){
    const items=onThisDayItems();
    const list=key==="onday-miles"?items.filter(x=>x.milestone)
      :key==="onday-classic"?items.filter(x=>x.year&&x.year<1980)
      :key==="onday-modern"?items.filter(x=>x.year&&x.year>=1980):items;
    return {items:list,kind:"onday",context:null,endless:false,
      note:"أفلام صدرت أول مرة في مثل هذا اليوم — التاريخ من Wikidata والبوستر والتقييم من IMDb.",empty:"جارٍ جمع ذكريات اليوم تلقائيًا… ستظهر هنا فور وصولها."};
  }
  if(key.startsWith("coming")){
    const venueOf=x=>x.venue||"cinema";
    const all=releasesItems().filter(x=>!isWatchedTitle(x.title,x.year,x))
      .filter(x=>state.updFilter==="all"||venueOf(x)===state.updFilter);
    const released=all.filter(x=>{const n=daysUntil(x.iso);return n!==null?n<=0:(x.kind==="recent"||x.stage==="released");})
      .sort((a,b)=>String(b.iso||"").localeCompare(String(a.iso||""))).map(x=>({...x,_isNew:true}));
    const notYet=all.filter(x=>!released.some(r=>normTitle(r.title)===normTitle(x.title)))
      .sort((a,b)=>(a.anticipation||90)-(b.anticipation||90)||String(a.iso||"9999").localeCompare(String(b.iso||"9999")));
    const finished=notYet.filter(x=>x.stage==="finished"||x.stage==="released");
    const production=notYet.filter(x=>x.stage!=="finished"&&x.stage!=="released");
    const items=key==="coming-released"?released:key==="coming-finished"?finished
      :key==="coming-production"?production:[...released,...finished,...production];
    return {items,kind:"release",context:null,endless:false,
      note:"يُحدَّث تلقائيًا من IMDb وAniList، وقد تتغير التواريخ. «ذكّرني» أو «أضفه» يفعّل التذكير."};
  }
  if(key==="because"){
    const topRated=[...state.movies].filter(m=>m.rating>=8).sort((a,b)=>b.rating-a.rating)[0];
    if(topRated){
      const anchorGenres=new Set(GENRE_OF[topRated.title]||topRated.genres||[]);
      const anchorGenreList=[...anchorGenres];
      const primary=personalize(allPoolTuples())
        .map(r=>{ const rel=relatedToAnchor(genresFor(r.title,r).map(l=>GENRE_KEYS[l]||l),anchorGenreList);
          return {...r,_g:rel.shared.length,_rel:rel.ok,
            why:rel.shared.length?`${r.why} يشاركه ${rel.shared.map(g=>(GENRES.find(([k])=>k===g)||[])[1]||g).join(" و")}.`:r.why}; })
        .filter(r=>r._rel)
        .sort((a,b)=>((b._g>=2)-(a._g>=2))||(b._g*6+b.score)-(a._g*6+a.score));
      const primaryOrdered=nationalShareOrder(primary);
      return rec(vaEndless(primaryOrdered,true,x=>relatedToAnchor(genresFor(x.title,x).map(l=>GENRE_KEYS[l]||l),anchorGenreList).ok),
        "كلها قريبة منه في النوع والأجواء — «المزيد» يجلب عناوين جديدة مرتبطة به فقط حتى تنفد كل العناوين المرتبطة المعروفة، وما شاهدته أو قيّمته أو في قائمتك لا يظهر هنا.");
    }
    key="strong";
  }
  if(key==="genre"){
    const genreCounts={};
    state.genrePrefs.liked.forEach(g=>genreCounts[g]=(genreCounts[g]||0)+3);
    state.movies.forEach(m=>{ if(m.fav||m.rating>=8)
      ((m.genres&&m.genres.length?m.genres:GENRE_OF[m.title])||[])
        .forEach(g=>genreCounts[g]=(genreCounts[g]||0)+(m.fav?2:1)); });
    const topGenre=Object.entries(genreCounts).sort((a,b)=>b[1]-a[1])[0]?.[0];
    if(topGenre){
      const primary=personalize(allPoolTuples()
        .filter(([t])=>(GENRE_OF[t]||[]).includes(topGenre)));
      return rec(vaEndless(primary,true,x=>(GENRE_OF[x.title]||[]).includes(topGenre)),
        "من نوعك المفضل فقط — «المزيد» يجلب عناوين جديدة منه حتى تنفد المعروفة.");
    }
    key="discoverAll";
  }
  if(key==="fresh"){
    const primary=releasesItems()
      .filter(x=>{const n=daysUntil(x.iso);return n!==null?n<=0:x.kind==="recent";})
      .sort((a,b)=>String(b.iso||"").localeCompare(String(a.iso||"")))
      .map(x=>({title:x.title,year:x.year,type:x.type||"movie",imdb:x.imdbRating??null,
        why:releaseWhy(x),venue:x.venue}));
    return rec(vaEndless(primary,true),
      "الصادر حديثًا أولًا، ثم ترشيحات قوية وفق ذوقك — «المزيد» يجلب عناوين جديدة.");
  }
  if(key==="mixed"){
    const primary=personalize([
      ...ARAB_ASIAN_POOL.map(([t,y,ty,cat,w])=>[t,y,ty,86,`${CAT_AR[cat]} · ${w}`]),
      ...ANIMATION_POOL.map(([t,y,ty,cat,w])=>[t,y,ty,86,`${CAT_AR[cat]} · ${w}`])]);
    return rec(vaEndless(primary,true,x=>!!categoryOf(x.title)),
      "عربي وآسيوي وأنيميشن وفق ذوقك فقط — «المزيد» يجلب عناوين جديدة منها حتى تنفد المعروفة.");
  }
  if(key==="moodAll"||key==="moodRow"){
    const tuples=[...(REC_POOL[state.mood]||[]),
      ...(MOOD_RELATED[state.mood]||[]).flatMap(k=>REC_POOL[k]||[])];
    const moodGenres=new Set(tuples.flatMap(([t,y,ty])=>genresFor(t,{year:y,type:ty}).map(l=>GENRE_KEYS[l]||l)));
    return rec(vaEndless(personalize(tuples),false,
      x=>genresFor(x.title,x).some(l=>moodGenres.has(GENRE_KEYS[l]||l))),
      "وفق مزاجك الليلة وذوقك — «المزيد» يجلب عناوين جديدة من أجواء هذا المزاج حتى تنفد المعروفة. غيّر المزاج من الرئيسية ويتغير هذا كله.");
  }
  if(key==="strong"){
    const primary=personalize(REC_POOL.strong||[])
      .map(r=>({...r,why:r.imdb?`ترشيح قوي بتقييم IMDb ${Number(r.imdb).toFixed(1)} — ${r.why}`:r.why}));
    return rec(vaEndless(primary,true),
      "ترشيحات قوية عالية التقييم، مرتبة وفق ذوقك — «المزيد» يجلب عناوين جديدة حتى تنفد المعروفة.");
  }
  /* discoverAll / new / fallback */
  return rec(vaEndless(diverseOrder(personalize(allPoolTuples()),999),true),
    "اكتشاف وفق ذوقك — «المزيد» يجلب عناوين جديدة لم ترها هنا، وما شاهدته أو قيّمته أو في قائمتك لا يظهر أبدًا.");
}
function viewAllCategoryBar(){
  const cat=["all","movie","series","anime"].includes(state.viewAllCategory)?state.viewAllCategory:"all";
  return `<div class="filters disc-types view-all-categories" role="group" aria-label="تصنيف عناوين هذا القسم: الكل أو أفلام أو مسلسلات أو أنمي">
    ${CATEGORY_OPTIONS.map(([k,l])=>`<button type="button" class="chip${cat===k?" on":""}" data-view-all-category="${k}" aria-pressed="${cat===k}" aria-label="${k==="all"?"كل عناوين هذا القسم":k==="anime"?"أنمي وأنيميشن فقط — ياباني وعالمي، أفلامًا ومسلسلات":l+" فقط"}">${l}</button>`).join("")}
  </div>`;
}
function viewAllList(){
  const va=state.viewAll||{key:"discoverAll",title:"عرض الكل"};
  const data=viewAllData(va.key);
  const category=["all","movie","series","anime"].includes(state.viewAllCategory)?state.viewAllCategory:"all";
  /* v178 (Ahmad 20:16-20:18): the SAME category bar as home sits on
     EVERY «عرض الكل» — recommendations, own lists, trending, news,
     awards, box office, on-this-day, releases. It filters inside
     this page's own universe: «الكل» restores the whole page, and a
     row page (e.g. Oscars) honestly empties for «مسلسلات» instead
     of leaking another section in. Records keep their true order;
     endless recommendations mix anime film/series × Japanese/world. */
  let items=(data.items||[]).filter(x=>categoryPass(x,category,data.kind));
  if(category==="anime"&&data.endless) items=mixAnimeOrder(items);
  return {va,data,items,category,baseCount:(data.items||[]).length};
}
function viewAllCard(item,data){
  if(listIsRows()&&(data.kind==="library"||data.kind==="watched"||data.context==="own"))
    return condensedRow(item,data.kind==="watched"?"watched":"own");
  if(data.kind==="library") return libraryCard(item);
  if(data.kind==="watched") return watchedCardHtml(item);
  if(data.kind==="release") return releaseCard(item,!!item._isNew);
  if(data.kind==="news") return newsCard(item);
  if(data.kind==="trending") return trendingCard(item);
  if(data.kind==="awards") return item._headline?newsCard(item):awardCard(item);
  if(data.kind==="boxoffice") return boxOfficeCard(item);
  if(data.kind==="onday") return onThisDayCard(item);
  return miniCard({...item,context:data.context});
}
function viewAllMoreHtml(shown,total,endless){
  if(shown<total) return `<div class="load-more" data-load-sentinel="viewAll" style="text-align:center;padding:14px 0"><button type="button" class="btn btn-accent" data-load-more="viewAll">المزيد — عناوين جديدة (${shown} من ${total})</button></div>`;
  if(endless&&total) return `<div class="load-more" style="text-align:center;padding:14px 0">
    <p class="dim" style="margin:0">وصلت إلى نهاية كل العناوين المرتبطة المعروفة الآن (${total} عنوانًا) — ستظهر عناوين جديدة هنا فور وصولها إلى الموقع، دون إعادة نفس القائمة بترتيب مختلف.</p></div>`;
  return "";
}
function viewAllSection(){
  const {va,data,items,category}=viewAllList();
  const shown=items.slice(0,state.pageLimits.viewAll||PAGE_SIZE);
  const personal=data.kind==="library"||data.kind==="watched"||data.context==="own";
  const ulClass=personal&&listIsRows()?"condensed-list":data.kind==="library"?"grid lib-grid":data.kind==="watched"?"list list2":"sec-grid";
  const catLabel=(CATEGORY_OPTIONS.find(([k])=>k===category)||[])[1]||"الكل";
  const catNote=category==="all"?"المعروض الآن: كل عناوين هذا القسم."
    :category==="anime"?`المعروض الآن: أنمي وأنيميشن — ياباني وعالمي، أفلامًا ومسلسلات${data.endless?" مخلوطة وفق ذوقك":""} داخل هذا القسم.`
    :`المعروض الآن: ${catLabel} فقط داخل هذا القسم.`;
  const emptyText=category!=="all"
    ?`لا ${category==="anime"?"أنمي أو أنيميشن":catLabel} في هذا القسم الآن — اضغط «الكل» لعرض كل عناوينه.`
    :(data.empty||"لا عناوين هنا الآن — ربما شاهدتها كلها أو هي في قائمتك. ارجع وجرّب قسمًا آخر.");
  return `<section class="plain" id="viewAllSection" aria-label="${esc(va.title)}">
    <div class="sec-head"><h2>${headTitleHtml(va.title)}</h2>
      <b style="color:var(--accent)">${data.endless?shown.length+" من "+items.length+" عنوانًا":items.length+" عنوان"}</b></div>
    ${viewAllCategoryBar()}
    <p class="disc-active" aria-live="polite">${esc(catNote)}</p>
    <p class="dim">${esc(data.note)}</p>
    ${personal?listControlsHtml("viewAll",data.kind==="watched"?"تاريخ المشاهدة":"تاريخ الإضافة"):""}
    ${items.length?`<ul class="${ulClass}" id="viewAllGrid">${shown.map(x=>viewAllCard(x,data)).join("")}</ul>${viewAllMoreHtml(shown.length,items.length,data.endless)}`
    :`<p class="notice">${esc(emptyText)}</p>`}
  </section>`;
}

/* ===== v38: السينما العربية والآسيوية + الأنيميشن =====
   Unified Arab/Asian section (Ahmad: Arabic+Asian together, Turkish
   inside Asian) and a separate Animation section. Side views keep the
   main page uncrowded; nav chips open them, back = one step. Cards
   reuse miniCard: best poster (w342 fast), verified IMDb/Rotten Tomatoes/Letterboxd,
   Arabic why line, add/watched/where + trailer/detail tap. */
const ARAB_ASIAN_POOL=[
 ["المومياء",1969,"movie","arabic","تحفة شادي عبد السلام البصرية"],
 ["باب الحديد",1958,"movie","arabic","يوسف شاهين في ذروته المبكرة"],
 ["الأرض",1969,"movie","arabic","ملحمة الفلاح المصري الخالدة"],
 ["الكيت كات",1991,"movie","arabic","محمود عبد العزيز في أيقونة مصرية"],
 ["عمارة يعقوبيان",2006,"movie","arabic","مصر كلها في عمارة واحدة"],
 ["الفيل الأزرق",2014,"movie","arabic","إثارة نفسية مصرية مبهرة"],
 ["تراب الماس",2018,"movie","arabic","جريمة قاهرية محكمة الصنع"],
 ["كفرناحوم",2018,"movie","arabic","نادين لبكي وطفل يقاضي والديه"],
 ["ذيب",2014,"movie","arabic","مغامرة بدوية أردنية آسرة"],
 ["عمر",2013,"movie","arabic","إثارة فلسطينية مشدودة"],
 ["الجنة الآن",2005,"movie","arabic","ليلة أخيرة قبل العملية"],
 ["على كف عفريت",2017,"movie","arabic","ليلة تونسية لا تنتهي"],
 ["يد إلهية",2002,"movie","arabic","سخرية فلسطينية عبقرية"],
 ["بحب السيما",2004,"movie","arabic","حب السينما ضد التشدد"],
 ["سهر الليالي",2003,"movie","arabic","أربع قصص حب قاهرية"],
 ["أسماء",2011,"movie","arabic","هند صبري في دور لا يُنسى"],
 ["Tokyo Story",1953,"movie","japanese","أوزو وأعظم دراما عائلية"],
 ["Ikiru",1952,"movie","japanese","كوروساوا ومعنى الحياة"],
 ["Rashomon",1950,"movie","japanese","الحقيقة بأربع روايات متناقضة"],
 ["Seven Samurai",1954,"movie","japanese","كوروساوا يصنع قالب أفلام الفرق"],
 ["Ran",1985,"movie","japanese","ملحمة كوروساوا الأخيرة العظيمة"],
 ["Shoplifters",2018,"movie","japanese","عائلة بالحب لا بالدم"],
 ["Drive My Car",2021,"movie","japanese","حزن هادئ على إيقاع الطريق"],
 ["Godzilla Minus One",2023,"movie","japanese","غودزيلا كما لم تره من قبل"],
 ["Parasite",2019,"movie","korean","بونغ جون هو يقلب الطبقات"],
 ["Oldboy",2003,"movie","korean","انتقام كوري بصدمة خالدة"],
 ["Memories of Murder",2003,"movie","korean","أعظم أفلام القتلة المتسلسلين"],
 ["Burning",2018,"movie","korean","غموض كوري يحترق ببطء"],
 ["The Handmaiden",2016,"movie","korean","بارك تشان ووك في أبهى صوره"],
 ["I Saw the Devil",2010,"movie","korean","انتقام يصنع وحشًا آخر"],
 ["Train to Busan",2016,"movie","korean","زومبي على قطار سريع"],
 ["Decision to Leave",2022,"movie","korean","حب محقق ومشتبه بها"],
 ["In the Mood for Love",2000,"movie","chinese","أجمل قصة حب لم تحدث"],
 ["Crouching Tiger, Hidden Dragon",2000,"movie","chinese","ووشيا شعرية تخطف الأنفاس"],
 ["Hero",2002,"movie","chinese","ألوان وسيوف وتاريخ"],
 ["Farewell My Concubine",1993,"movie","chinese","نصف قرن من تاريخ الصين"],
 ["Chungking Express",1994,"movie","chinese","ونغ كار واي وحب المدينة"],
 ["Raise the Red Lantern",1991,"movie","chinese","قصر الزوجات والفوانيس الحمراء"],
 ["3 Idiots",2009,"movie","indian","كوميديا هندية تلهم الملايين"],
 ["Dangal",2016,"movie","indian","مصارعة وبنات وأب عنيد"],
 ["Lagaan",2001,"movie","indian","كريكيت ضد الاستعمار البريطاني"],
 ["Sholay",1975,"movie","indian","أشهر أفلام بوليوود على الإطلاق"],
 ["Andhadhun",2018,"movie","indian","عازف أعمى يشهد جريمة"],
 ["Tumbbad",2018,"movie","indian","رعب هندي بصري مذهل"],
 ["RRR",2022,"movie","indian","ملحمة حركة هندية متفجرة"],
 ["Pather Panchali",1955,"movie","indian","ساتياجيت راي وطفولة فقيرة شاعرية"],
 ["Winter Sleep",2014,"movie","turkish","نوري بيلغي جيلان والسعفة الذهبية"],
 ["Once Upon a Time in Anatolia",2011,"movie","turkish","ليلة بحث عن جثة في الأناضول"],
 ["Uzak",2002,"movie","turkish","وحدة إسطنبول الباردة"],
 ["Head-On",2004,"movie","turkish","حب تركي ألماني مدمر"],
 ["Mustang",2015,"movie","turkish","خمس أخوات ضد القمع"],
 ["The Wild Pear Tree",2018,"movie","turkish","كاتب شاب وأب مقامر"],
 ["Ethos",2020,"series","turkish","تركيا المنقسمة في مسلسل واحد"],
 ["Persona",2018,"series","turkish","قاتل عجوز يفقد ذاكرته"],
 ["Magnificent Century",2011,"series","turkish","سليمان القانوني وحرملك القصر"],
 ["Resurrection Ertugrul",2014,"series","turkish","ملحمة قيامة الدولة العثمانية"],
];
const ANIMATION_POOL=[
 ["Coco",2017,"movie","world","رسوم دافئة عن العائلة والذاكرة","movie"],
 ["Soul",2020,"movie","world","بيكسار ومعنى الشغف والحياة","movie"],
 ["Toy Story",1995,"movie","world","بداية بيكسار الخالدة","movie"],
 ["Up",2009,"movie","world","بالونات تحمل بيتًا وحلمًا","movie"],
 ["Spider-Man: Into the Spider-Verse",2018,"movie","world","ثورة بصرية في أفلام الأبطال","movie"],
 ["Inside Out",2015,"movie","world","مشاعر طفلة تقود الحكاية","movie"],
 ["WALL-E",2008,"movie","world","روبوت وحيد ينقذ الأرض","movie"],
 ["Ratatouille",2007,"movie","world","فأر يطبخ في باريس","movie"],
 ["Finding Nemo",2003,"movie","world","رحلة أب عبر المحيط","movie"],
 ["Shrek",2001,"movie","world","غول يقلب الحكايات الخرافية","movie"],
 ["The Lion King",1994,"movie","world","ديزني وملك الأسود الخالد","movie"],
 ["How to Train Your Dragon",2010,"movie","world","فتى فايكنج وتنين صديق","movie"],
 ["Spirited Away",2001,"anime","japanese","ميازاكي وسحر لا يتكرر","movie"],
 ["Your Name",2016,"anime","japanese","رومانسية زمن ومذنب","movie"],
 ["Fullmetal Alchemist: Brotherhood",2009,"anime","japanese","أنمي شبه كامل","series"],
 ["Attack on Titan",2013,"anime","japanese","ملحمة عمالقة قاتمة","series"],
 ["Death Note",2006,"anime","japanese","معركة عقول بين عبقريين","series"],
 ["Cowboy Bebop",1998,"anime","japanese","جاز وفضاء وحنين خالد","series"],
 ["Princess Mononoke",1997,"anime","japanese","ميازاكي والطبيعة ضد الصناعة","movie"],
 ["Grave of the Fireflies",1988,"anime","japanese","أبكى أفلام الأنمي على الإطلاق","movie"],
 ["Akira",1988,"anime","japanese","سايبربانك غيّر الأنمي عالميًا","movie"],
 ["Perfect Blue",1997,"anime","japanese","إثارة نفسية ملهمة لهوليوود","movie"],
 ["Frieren: Beyond Journey's End",2023,"anime","japanese","دراما زمن وفقد هادئة","series"],
 ["Vinland Saga",2019,"anime","japanese","ملحمة فايكنج عن العنف والسلام","series"],
 ["Klaus",2019,"movie","world","كلاوس وبداية أسطورة بابا نويل","movie"],
 ["Song of the Sea",2014,"movie","world","أسطورة أيرلندية مرسومة كلوحة","movie"],
 ["Coraline",2009,"movie","world","رعب دمى يليق بالكبار","movie"],
 ["Spider-Man: Across the Spider-Verse",2023,"movie","world","أكوان عنكبوتية بلا حدود بصرية","movie"],
 ["Avatar: The Last Airbender",2005,"series","world","ملحمة عناصر شبه كاملة","series"],
 ["Arcane",2021,"series","world","أختان بين مدينتين وطبقتين","series"],
 ["BoJack Horseman",2014,"series","world","كوميديا سوداء عن الشهرة والاكتئاب","series"],
 ["Gravity Falls",2012,"series","world","غموض صيفي ذكي للعائلة","series"],
 ["Batman: The Animated Series",1992,"series","world","نوار غوثام في أبهى صوره","series"],
 ["Bluey",2018,"series","world","دفء عائلي أسترالي خالص","series"],
 ["Adventure Time",2010,"series","world","عبث مرح يخفي نضجًا عميقًا","series"],
 ["Over the Garden Wall",2014,"series","world","حكاية خريفية قصيرة آسرة","series"],
 ["Howl's Moving Castle",2004,"anime","japanese","ميازاكي وقلعة تمشي على قدمين","movie"],
 ["My Neighbor Totoro",1988,"anime","japanese","توتورو وروح الغابة الطيبة","movie"],
 ["A Silent Voice",2016,"anime","japanese","غفران بعد تنمر الطفولة","movie"],
 ["Weathering with You",2019,"anime","japanese","فتاة توقف مطر طوكيو","movie"],
 ["Suzume",2022,"anime","japanese","أبواب الكوارث عبر اليابان","movie"],
 ["Ghost in the Shell",1995,"anime","japanese","سايبربانك فلسفي خالد","movie"],
 ["Paprika",2006,"anime","japanese","أحلام متداخلة تبتلع الواقع","movie"],
 ["Millennium Actress",2001,"anime","japanese","حياة نجمة عبر عصور اليابان","movie"],
 ["Tokyo Godfathers",2003,"anime","japanese","ثلاثة مشردين ورضيعة ليلة الميلاد","movie"],
 ["The Tale of the Princess Kaguya",2013,"anime","japanese","أميرة الخيزران مرسومة بالحبر","movie"],
 ["The Boy and the Heron",2023,"anime","japanese","ميازاكي ووداعه الأخير","movie"],
 ["Look Back",2024,"anime","japanese","صداقة ومانجا في ساعة مؤثرة","movie"],
 ["Monster",2004,"anime","japanese","قاتل متسلسل صنعه إنقاذه","series"],
 ["Steins;Gate",2011,"anime","japanese","رسائل إلى الماضي وثمنها","series"],
 ["Hunter x Hunter",2011,"anime","japanese","امتحان صيادين يظلم تدريجيًا","series"],
 ["Code Geass",2006,"anime","japanese","ثورة مقنعة بقوة الطاعة","series"],
 ["Neon Genesis Evangelion",1995,"anime","japanese","ميكا وانهيار نفسي خالد","series"],
 ["Berserk",1997,"anime","japanese","فرقة الصقور والمأساة الدموية","series"],
 ["Legend of the Galactic Heroes",1988,"anime","japanese","ملحمة سياسة وحرب مجرية","series"],
 ["Mob Psycho 100",2016,"anime","japanese","قوى نفسية ونضج هادئ","series"],
 ["Demon Slayer: Kimetsu no Yaiba",2019,"anime","japanese","أخت شيطانة وقلب لا ينكسر","series"],
 ["Jujutsu Kaisen",2020,"anime","japanese","لعنة تسكن بطلها","series"],
 ["Chainsaw Man",2022,"anime","japanese","صياد شياطين يحلم بحياة عادية","series"],
 ["The Apothecary Diaries",2023,"anime","japanese","صيدلانية تحل ألغاز القصر","series"],
];
const ARAB_ASIAN_FILTERS=[["all","الكل"],["arabic","عربي"],["japanese","ياباني"],["korean","كوري"],["chinese","صيني"],["indian","هندي"],["turkish","تركي"]];
const ANIMATION_FILTERS=[["all","الكل"],["japanese","ياباني"],["world","عالمي"],["movie","أفلام"],["series","مسلسلات"]];
const CAT_AR={arabic:"عربي",japanese:"ياباني",korean:"كوري",chinese:"صيني",indian:"هندي",turkish:"تركي",world:"عالمي"};
function sectionCardItems(pool,filter,mixAnime=false){
  /* v136: sections are taste-ordered too — what he loves in this
     section rises first; watched/watchlist/unreleased excluded by
     personalize's single gate. filter: category or film/series.
     v178: animation «الكل/ياباني/عالمي» is a MIX (animated films +
     animated series, Japanese + world) by taste, not score walls. */
  const entries=pool.filter(([t,y,ty,cat,why,kind])=>
    (filter==="all"||cat===filter||kind===filter||(filter==="series"&&ty==="series")||(filter==="movie"&&ty==="movie"))
    &&!isExcludedTitle(t,y,ty)); /* v150: sections obey the same absolute gate, before personalize */
  const byTitle=new Map(entries.map(e=>[normTitle(e[0]),e]));
  const items=personalize(entries.map(([t,y,ty,cat,why])=>[t,y,ty,86,`${CAT_AR[cat]} · ${why}`]),{proportion:false})
    .map(r=>{ const e=byTitle.get(normTitle(r.title));
      return {...r,cat:e?.[3]||null,kind:e?.[5]||(r.type==="series"?"series":r.type==="movie"?"movie":null)}; });
  return mixAnime?mixAnimeOrder(items):items;
}
function sectionCards(pool,filter,mixAnime=false){
  return sectionCardItems(pool,filter,mixAnime)
    .map(r=>miniCard({title:r.title,year:r.year,type:r.type,imdb:r.imdb,why:r.why,trailer:true}));
}
function arabAsianSection(){
  const f=state.arabAsianFilter||"all";
  const cards=sectionCards(ARAB_ASIAN_POOL,f);
  return `<section class="plain" id="arabAsian" aria-label="السينما العربية والآسيوية">
    <h2>السينما العربية والآسيوية&nbsp;🌏</h2>
    <p class="dim">أقوى ما قدمته السينما العربية واليابانية والكورية والصينية والهندية والتركية — ملصق وتقييمات موثقة ونبذة عربية وإعلان داخل صفحة كل عنوان.</p>
    <div class="filters sec-filters" role="group" aria-label="فلاتر السينما العربية والآسيوية">
      ${ARAB_ASIAN_FILTERS.map(([k,l])=>`<button type="button" class="chip${f===k?" on":""}" data-arab-asian-filter="${k}" aria-pressed="${f===k}">${l}</button>`).join("")}
    </div>
    ${cards.length?`<ul class="sec-grid">${cards.join("")}</ul>`:`<p class="notice">لا عناوين هنا الآن — ربما شاهدتها كلها أو أخفيتها بـ«ليس لي».</p>`}
  </section>`;
}
function animationSection(){
  const f=state.animationFilter||"all";
  const cards=sectionCards(ANIMATION_POOL,f,["all","japanese","world"].includes(f));
  return `<section class="plain" id="animation" aria-label="الأنيميشن العالمي والياباني">
    <h2>الأنيميشن&nbsp;🎨</h2>
    <p class="dim">60 عنوانًا: 36 أنمي يابانيًا و24 أنيميشن عالميًا، أفلامًا ومسلسلات مخلوطة وفق ذوقك — ملصق وتقييمات موثقة ونبذة عربية وإعلان داخل صفحة كل عنوان.</p>
    <div class="filters sec-filters" role="group" aria-label="فلاتر الأنيميشن">
      ${ANIMATION_FILTERS.map(([k,l])=>`<button type="button" class="chip${f===k?" on":""}" data-animation-filter="${k}" aria-pressed="${f===k}">${l}</button>`).join("")}
    </div>
    ${cards.length?`<ul class="sec-grid">${cards.join("")}</ul>`:`<p class="notice">لا عناوين هنا الآن — ربما شاهدتها كلها أو أخفيتها بـ«ليس لي».</p>`}
  </section>`;
}

function bumpEpisode(m){
  if(typeof releaseState==="function"&&!releaseState(m.title,m.year,m).released
    &&!(m.watchedEpisodes||[]).length&&!(m.progress?.episode>0)){
    setReminder(m.title,m.year,m.type,m.releaseDate||null,
      m.releaseDate?dateLabelAr(m.releaseDate):"موعد غير معلن بعد",m.stage||null);
    notify(`«${m.title}» لم يصدر بعد — فعّلنا التذكير بدل تسجيل حلقة.`); return; }
  m.progress={season:m.progress?.season||1,episode:(m.progress?.episode||0)+1};
  m.aniStatus="watching"; if(m.status!=="watched") m.status="want";
  logDiary(m,m.rating); save(); render();
  notify(`«${m.title}» موسم ${m.progress.season} حلقة ${m.progress.episode} ✓ سُجّلت في يومياتك.`);
}
const watchingItems=()=>state.movies.filter(m=>m.type!=="movie"
  &&(m.aniStatus==="watching"||m.aniStatus==="rewatching"
    ||(m.progress&&(m.progress.episode>0||m.progress.season>1))
    ||(m.watchedEpisodes||[]).length>0));
/* v158 (Ahmad 13:32): «التالي» existed with no way in — «أتابع
   حاليًا» is now a clear entry under the main nav and a side page
   listing everything in progress with its next episode. */
function watchingSection(){
  const items=watchingItems();
  if(!items.length) return `<section class="card" aria-label="أتابع حاليًا"><h2>أتابع حاليًا</h2>
    <p class="notice">لا تتابع شيئًا الآن. افتح صفحة أي مسلسل أو أنمي وعلّم حلقاته، وسيظهر هنا بتقدّمك والحلقة التالية.</p></section>`;
  return `<section class="plain" aria-label="أتابع حاليًا"><h2>أتابع حاليًا (${items.length})</h2>
  <p class="dim">كل ما بدأت مشاهدته ولم تُنهِه — اضغط العنوان لصفحة الحلقات، أو «حلقة تالية» لتسجيلها فورًا.</p>
  <ul class="hrow" style="flex-wrap:wrap;overflow:visible">${items.map(m=>`<li class="mini" data-card-title="${esc(m.title)}" data-card-year="${m.year||""}" data-card-type="${m.type||"movie"}">
    <button type="button" class="mini-poster" data-open-title="${esc(m.title)}" data-open-year="${m.year||""}" data-open-type="${m.type||"movie"}" aria-label="صفحة ${esc(m.title)} وحلقاته" style="border:0;padding:0;cursor:pointer;background:linear-gradient(165deg,${hue(m.title)},#120e1a 135%)">
      <span class="mini-fall font-display" dir="ltr" style="font-size:14px">${titleHtml(m.title)}</span>${posterImg(m.title,"pimg",m)}</button>
    <button type="button" class="mini-title" dir="ltr" data-open-title="${esc(m.title)}" data-open-year="${m.year||""}" data-open-type="${m.type||"movie"}" style="background:none;border:0;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:0">${titleHtml(m.title)}</button>
    ${genreChips(m.title,m)}
    <span class="dim" style="font-size:12px">موسم ${m.progress?.season||1} · حلقة ${m.progress?.episode||0} · ${ANI_STATUSES.find(([k])=>k===m.aniStatus)?.[1]||"أتابع"}</span>
    <span class="mini-actions">${actBtn(`data-next-ep="${m.id}"`,"plus","حلقة تالية","btn-accent")}${whereBtn(m.title,m.year,m.type)}</span></li>`).join("")}</ul></section>`;
}
function upNextSection(){
  const items=watchingItems();
  if(!items.length) return "";
  return `<section class="plain" id="upnext" aria-label="أتابع حاليًا — التالي"><div class="sec-head"><h2>أتابع حاليًا — التالي</h2><button type="button" class="view-all-btn" data-view="watching" aria-haspopup="dialog" aria-label="عرض الكل: أتابع حاليًا">عرض الكل</button></div>
  <ul class="hrow">${items.map(m=>`<li class="mini" data-card-title="${esc(m.title)}" data-card-year="${m.year||""}" data-card-type="${m.type||"movie"}">
    <div class="mini-poster" style="background:linear-gradient(165deg,${hue(m.title)},#120e1a 135%)">
      <span class="mini-fall font-display" dir="ltr" style="font-size:14px">${titleHtml(m.title)}</span>
      ${posterImg(m.title,"pimg",m)}
    </div>
    <b class="mini-title" dir="ltr">${titleHtml(m.title)}</b>
    ${genreChips(m.title,m)}
    ${myRatingBox(m.title,m.year,m)}
    <span class="dim" style="font-size:12px">موسم ${m.progress?.season||1} · حلقة ${m.progress?.episode||0} · ${ANI_STATUSES.find(([k])=>k===m.aniStatus)?.[1]||"أتابع"}</span>
    <span class="mini-actions">${actBtn(`data-next-ep="${m.id}"`,"➕","حلقة تالية","btn-accent")}</span></li>`).join("")}</ul></section>`;
}
function calendarItems(){
  upgradePendingReminders();
  const today=new Date().toISOString().slice(0,10);
  const fromUpdates=releasesItems().filter(x=>x.iso&&daysUntil(x.iso)>0)
    .map(x=>({title:x.title,originalTitle:x.originalTitle||null,iso:x.iso,venue:x.venue,stage:x.stage||null,
      year:Number(x.iso.slice(0,4)),type:x.type||"movie",poster:x.poster||null,genres:x.genres||null}));
  const fromReminders=(state.reminders||[])
    .filter(r=>!r.iso||r.iso>=today)
    .map(r=>({title:r.title,iso:r.iso||null,venue:r.iso?"cinema":"",stage:r.stage||null,
      year:r.iso?Number(r.iso.slice(0,4)):(r.year||null),type:r.type||"movie",reminder:true}));
  const fromWant=state.movies.filter(m=>m.status==="want")
    .map(m=>{ const rs=releaseState(m.title,m.year,m);
      return rs.released?null:{title:m.title,originalTitle:m.originalTitle||null,iso:rs.iso,venue:"",stage:rs.stage,
        year:rs.year,type:m.type||"movie",poster:m.poster||null,genres:m.genres||null,fromLibrary:true}; })
    .filter(x=>x&&(!x.iso||x.iso>=today));
  const seen=new Set();
  return [...fromReminders,...fromUpdates,...fromWant]
    .filter(x=>{ const k=normTitle(x.title)+"|"+(x.year||"");
      if(seen.has(k)) return false; seen.add(k); return true; })
    .sort((a,b)=>(a.iso&&b.iso?a.iso.localeCompare(b.iso):a.iso?-1:b.iso?1:a.title.localeCompare(b.title)));
}
/* v115 (Ahmad 00:21-00:22): calendar rows were text-only, dates in
   mixed formats/numerals, «مواعيد العرض» unclear, no way to manage
   reminders. Now: poster thumb, title+year one line, ONE date
   format (24 ديسمبر 2026, Western numerals), genre chips, clear
   buttons — 🗓 مواعيد العرض and 🔔 reminder toggle (add/remove
   with undo). Tap poster/title opens the title. */
function calendarSection(){
  const allItems=calendarItems();
  const items=allItems.slice(0,state.pageLimits.calendar);
  const groups={};
  items.forEach(x=>{ const k=x.iso?x.iso.slice(0,7):"pending"; (groups[k]=groups[k]||[]).push(x); });
  const monthLabel=k=>k==="pending"?"⏳ موعد غير معلن بعد":(()=>{ const [y,m]=k.split("-").map(Number); return `${MONTHS_AR[m-1]} ${y}`; })();
  const row=x=>{
    const rem=reminderFor(x.title,x.year);
    const relData=`data-rel-title="${esc(x.title)}" data-rel-year="${x.year||""}" data-rel-type="${x.type||"movie"}" data-rel-iso="${x.iso||""}" data-rel-label="${esc(dateLabelAr(x.iso))}"`;
    return `<li class="cal-row" data-card-title="${esc(x.title)}" data-card-year="${x.year||""}" data-card-type="${x.type||"movie"}">
      <button type="button" class="cal-poster" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="${x.type||"movie"}" aria-label="صفحة ${esc(x.title)}" style="background:linear-gradient(165deg,${hue(x.title)},#120e1a 135%)">
        <span class="mini-fall font-display" dir="ltr">${titleHtml(x.title)}</span>
        ${posterImg(x.title,"pimg",{year:x.year,type:x.type,poster:x.poster||null})}
      </button>
      <div class="cal-main">
        <button type="button" class="cal-title" dir="ltr" data-open-title="${esc(x.title)}" data-open-year="${x.year||""}" data-open-type="${x.type||"movie"}">${esc(x.title)}${x.year?` <span class="dim" dir="ltr">(${x.year})</span>`:""}</button>
        ${x.originalTitle&&x.originalTitle!==x.title?`<span class="dim cal-orig" dir="ltr">${esc(x.originalTitle)}</span>`:""}
        ${genreChips(x.title,x)}
        <span class="cal-date"><span>📅 ${esc(dateLabelAr(x.iso))}</span>${x.iso?`<span>${countdownAr(x.iso)}</span><span class="cal-venue">${x.venue==="streaming"?"📺 بثّ":"🎟️ سينما"}</span>`:`<span>سننبّهك حين يُعلن الموعد ويقترب</span>`}</span>
        <span class="cal-actions">
          ${x.iso?`<button type="button" class="btn" data-showtimes data-show-title="${esc(x.title)}" data-show-year="${x.year||""}" data-show-type="${x.type||"movie"}" data-show-date="${esc(dateLabelAr(x.iso))}" data-show-venue="${x.venue||""}">🗓 مواعيد العرض</button>`:""}
          <button type="button" class="btn${rem?" btn-accent":""}" data-rel-remind="1" ${relData} aria-pressed="${!!rem}" ${x.iso?"":'style="grid-column:1/-1"'} aria-label="${rem?"التذكير مفعّل — اضغط لإلغائه":"ذكّرني عند الصدور"}: ${esc(x.title)}">🔔 <span class="card-act-lb">${rem?"مفعّل ✓ — إلغاء":"ذكّرني"}</span></button>
        </span>
      </div>
    </li>`; };
  return `<section class="card" id="calendar" aria-label="تقويم إصداراتي"><h2>تقويم إصداراتي&nbsp;📅</h2>
  <p class="dim">القادم من قائمة مشاهدتك وتذكيراتك و«صدر حديثًا وقادم قريبًا»، مرتّبًا بالشهر، وفي الآخر ما لم يُعلن موعده بعد. 🔔 على أي عنوان: فعّل التذكير أو ألغه من هنا مباشرة. قد تتغير التواريخ.</p>
  ${allItems.length?"":`<p class="notice">لا إصدارات قادمة في تقويمك بعد — أضف عنوانًا قادمًا أو فعّل «ذكّرني» على بطاقته، وسيظهر هنا حتى لو لم يُعلن موعده بعد.</p>`}
  ${Object.entries(groups).map(([k,list])=>`<h3>${monthLabel(k)}</h3>
    <ul class="list cal-list">${list.map(row).join("")}</ul>`).join("")}
  ${loadMoreHtml("calendar",items.length,allItems.length)}
  </section>`;
}
function diarySection(){
  /* v131 (Ahmad 02:59): episode marks used to pile up as identical
     «Severance · إعادة مشاهدة» rows with no season/episode, no poster
     and a huge empty side. Group same title+day entries into ONE
     compact row: poster thumb, S/E label(s), count; legacy identical
     rows collapse too. */
  const groups=[]; const byKey=new Map();
  for(const d of state.diary){
    const day=String(d.date||d.at||"").slice(0,10);
    const key=normTitle(d.title)+"|"+day+"|"+(d.season||d.rewatch?"ep":"");
    let g=byKey.get(key);
    if(!g){ g={...d,day,entries:[],eps:[]}; byKey.set(key,g); groups.push(g); }
    g.entries.push(d);
    if(d.season&&d.episode) g.eps.push(d);
    if(d.rating&&!g.rating) g.rating=d.rating;
  }
  const items=groups.slice(0,state.pageLimits.diary);
  const epLabel=g=>{
    if(g.eps.length){
      const sorted=[...g.eps].sort((a,b)=>a.season-b.season||a.episode-b.episode);
      const last=sorted[sorted.length-1];
      const count=Math.max(g.eps.length,...g.eps.map(e=>e.episodesCount||1));
      const range=count>1?`شاهدت ${count} حلقة حتى `:"";
      return `${range}الموسم ${last.season} · الحلقة ${last.episode}${last.episodeTitle?` — <bdi dir="ltr">${esc(last.episodeTitle)}</bdi>`:""}`;
    }
    if(g.entries.length>1) return `شاهدت ${g.entries.length} حلقة`;
    return g.rewatch?"إعادة مشاهدة 🔁":"شاهدته 👁";
  };
  const row=g=>{
    const m=state.movies.find(x=>normTitle(x.title)===normTitle(g.title));
    const poster=posterFor(g.title,m);
    return `<li class="diary-row">
    <button type="button" class="diary-poster" data-open-title="${esc(g.title)}" data-open-year="${g.year||""}" data-open-type="${g.type||"movie"}" aria-label="صفحة ${esc(g.title)}" style="background:linear-gradient(160deg,${hue(g.title)},#120e1a 130%)">${poster?`<img src="${esc(posterSized(poster,342))}" alt="" loading="lazy" decoding="async">`:`<span dir="ltr">${esc(g.title[0]||"?")}</span>`}</button>
    <span class="diary-meta">
      <button type="button" class="font-display diary-title" dir="ltr" data-open-title="${esc(g.title)}" data-open-year="${g.year||""}" data-open-type="${g.type||"movie"}">${titleHtml(g.title)}</button>
      ${genreChips(g.title,m)}
      <span class="diary-ep">${epLabel(g)}</span>
      <span class="dim diary-date">${new Date(g.date).toLocaleDateString("ar-EG-u-nu-latn",{day:"numeric",month:"short",year:"numeric"})}${g.rating?` · تقييمي ${g.rating}/10`:""}</span>
      ${g.note?`<span class="dim">${esc(g.note)}</span>`:""}
    </span></li>`; };
  return `<section class="card" id="diary" aria-label="يومياتي"><h2>يومياتي&nbsp;📔</h2>
  <p class="dim">تقييماتك من IMDb المرتبط بتاريخ تقييمك، وكل تقييم أو مشاهدة أو حلقة هنا، بالتاريخ.</p>
  ${items.length?`<ul class="list diary-list">${items.map(row).join("")}</ul>${loadMoreHtml("diary",items.length,groups.length)}`:`<p class="notice">لا توجد يوميات بعد — اربط IMDb واستورد قائمتك فتأتي تقييماتك هنا، أو قيّم أي عنوان.</p>`}
  </section>`;
}
function settingsSection(){
  const gp=state.genrePrefs;
  const chip=([k,l])=>{const st=gp.liked.includes(k)?"liked":gp.disliked.includes(k)?"disliked":"";
    return `<button type="button" class="chip${st==="liked"?" on":st==="disliked"?" disliked":""}" data-genre-pref="${k}" aria-pressed="${st==="liked"}" aria-label="${l} — ${st==="liked"?"أحبها":st==="disliked"?"ليس لي":"غير محدد"}">${setIcon(st==="liked"?"heartFill":st==="disliked"?"ban":"heart")}${l}</button>`;};
  /* v96 (Ahmad 21:02): profile lives inside settings, FIRST —
     «إعدادات الملف الشخصي» at the top, then taste prefs + location,
     then taste stats. No profile button on the main page anymore. */
  return profileSection()+`<section class="card" id="settings" role="tabpanel" aria-labelledby="drawer-tab-settings" aria-label="ذوقي وإعداداتي"><h2>${setIcon("gear")}ذوقي وإعداداتي</h2>
  <h3>أنواع أحبها / ليس لي</h3>
  <p class="dim" style="margin:0">اضغط مرة ${setIcon("heartFill")} لأحبها، ومرة ثانية ${setIcon("ban")} لليس لي، وثالثة للإلغاء — وتؤثر في ترتيب الترشيحات فورًا.</p>
  <div class="genre-prefs">${GENRES.map(chip).join("")}</div>
  ${state.notForMe.length?`<h3>«ليس لي» (${state.notForMe.length})</h3>
  <div class="filters">${state.notForMe.map(t=>`<button type="button" class="chip" data-unhide="${esc(t)}" aria-label="إعادة ${esc(t)}">${esc(t)} ↩</button>`).join("")}</div>`:""}
  <h3>شارة المزامنة</h3>
  <label class="follow-privacy"><input type="checkbox" id="syncBadgeToggle" ${state.showSyncBadge?"checked":""}>
  <span>إظهار الرقم الأحمر بعدد المزامنات المعلّقة فوق زر الإعدادات</span></label>
  <p class="dim" style="margin:6px 0 0">إخفاؤه لا يوقف المزامنة ولا يمسّ الطابور — العدد يبقى ظاهرًا داخل تبويب «المزامنة» نفسه.</p>
  <h3>${setIcon("pin")}موقعي للسينمات</h3>
  ${locationPicker()}
  </section>`+tasteSection();
}
function tasteStats(){
  const rated=state.movies.filter(m=>m.rating);
  const byType={movie:0,series:0,anime:0};
  state.movies.forEach(m=>{ for(const k of ["movie","series","anime"]) if(categoryPass(m,k)) byType[k]++; });
  const decades={}; rated.forEach(m=>{if(m.year){const d=Math.floor(m.year/10)*10;decades[d]=(decades[d]||0)+1;}});
  const dist={}; rated.forEach(m=>dist[m.rating]=(dist[m.rating]||0)+1);
  const genreCount={}; state.movies.forEach(m=>statsGenresOf(m).forEach(ar=>{
    genreCount[ar]=(genreCount[ar]||0)+1; }));
  const hours=Math.round(state.movies.filter(m=>m.status==="watched").reduce((a,m)=>
    a+(m.type==="movie"?(m.runtimeMin||120)/60:((m.progress?.episode||0)*0.75||6)),0));
  const days=new Set(state.diary.map(d=>String(d.date||d.at||"").slice(0,10)).filter(Boolean));
  let streak=0; const cur=new Date();
  if(!days.has(cur.toISOString().slice(0,10))) cur.setDate(cur.getDate()-1);
  while(days.has(cur.toISOString().slice(0,10))){ streak++; cur.setDate(cur.getDate()-1); }
  return {rated,byType,decades,dist,genreCount,hours,streak};
}
function profileSection(){
  const st=tasteStats();
  const candidates=state.movies.filter(m=>m.fav||m.rating>=8).sort((a,b)=>(b.rating||0)-(a.rating||0)).slice(0,60);
  const top4=state.top4.map(t=>state.movies.find(m=>m.title===t)).filter(Boolean);
  const shareText=`MMZ — My Movie Zone 🎬\nأقوى أربعة لديّ: ${top4.map(m=>m.title+(m.year?` (${m.year})`:"")).join(" · ")||"لم أخترها بعد"}\nقيّمت ${st.rated.length} عنوان · شاهدت ${state.movies.filter(m=>m.status==="watched").length} · نحو ${st.hours} ساعة مشاهدة`;
  return `<section class="card" id="profile" role="tabpanel" aria-labelledby="drawer-tab-settings" aria-label="إعدادات الملف الشخصي"><h2>${setIcon("user")}إعدادات الملف الشخصي</h2>
  <div class="profile-head">
    ${avatarHtml(state.profileAvatar,state.profileName,84)}
    <div class="profile-head-meta">
      <b class="profile-head-name">${state.profileName?`<bdi>${esc(state.profileName)}</bdi>`:"بلا اسم بعد"}</b>
      <small class="dim">صورتك الشخصية — تظهر لمن يفتح ملفك أو قائمتك من رابط المشاركة.</small>
    </div>
  </div>
  <div class="profile-avatar-btns">
    <label class="btn btn-accent" for="avatarFile">${setIcon("camera")}اختر صورة</label>
    <input type="file" id="avatarFile" accept="image/*" hidden>
    ${state.profileAvatar?.kind==="photo"?`<button type="button" class="btn" id="avatarAdjust">ضبط الصورة</button>`:""}
    ${validAvatar(state.profileAvatar)?`<button type="button" class="btn" id="avatarRemove">إزالة الصورة</button>`:""}
  </div>
  <div class="avatar-presets" role="group" aria-label="أو اختر صورة رمزية جاهزة">
    ${AVATAR_PRESETS.map(([e,bg])=>`<button type="button" class="avatar-preset-btn${state.profileAvatar?.kind==="preset"&&state.profileAvatar.emoji===e?" on":""}" data-avatar-preset="${e}" style="background:${bg}" aria-label="صورة رمزية ${e}" aria-pressed="${state.profileAvatar?.kind==="preset"&&state.profileAvatar.emoji===e}">${e}</button>`).join("")}
  </div>
  <p class="dim" style="margin:6px 0 0">تُصغَّر صورتك على جهازك وتسافر داخل رابط المشاركة نفسه — لا تُرفع إلى أي خادم. من معه الرابط يراها، فاختر ما يناسبك.</p>
  <h3>${setIcon("user")}اسمك</h3>
  <form id="profileNameForm"><div class="profile-name-row"><input id="profileNameInput" maxlength="40" autocomplete="name" dir="auto" placeholder="اسمك" value="${esc(state.profileName||"")}" aria-label="اسمك"><button class="btn btn-accent profile-name-save" type="submit">حفظ الاسم</button></div><p class="dim" style="margin:6px 0 0">يظهر في تحية الشريط العلوي وفي ملفك عند مشاركته، ويُحفظ على جهازك وفي النسخة الاحتياطية.</p></form>
  <h3>أقوى أربعة</h3>
  ${top4.length?`<ul class="hrow">${top4.map(m=>miniCard({title:m.title,year:m.year,type:m.type,imdb:m.imdb||metaFor(m.title).imdb,why:m.rating?`تقييمي ${m.rating}/10`:"",hideWatched:true,context:"top4"})).join("")}</ul>`
    :`<p class="notice">${candidates.length?"اختر أقوى أربعة من مفضلتك أو تقييماتك العالية أدناه.":"لا مرشحين بعد — أضف عناوين وعلّمها "+setIcon("heartFill")+" أو قيّمها 8 فأكثر، وستظهر هنا للاختيار."}</p>`}
  <div class="top4-grid">${[0,1,2,3].map(i=>`
    <label class="top4-field"><span>${["الأول","الثاني","الثالث","الرابع"][i]}</span><select data-top4="${i}" aria-label="اختيار العنوان رقم ${i+1}">
      <option value="">اختر عنوانًا…</option>
      ${candidates.map(m=>`<option value="${esc(m.title)}" ${state.top4[i]===m.title?"selected":""}>${esc(m.title)}${m.year?` (${m.year})`:""}</option>`).join("")}
    </select></label>`).join("")}</div>
  <button type="button" class="btn btn-accent io-btn share-top4" id="shareTop4" data-share="${esc(shareText)}"><span>${setIcon("share")}شارك أقوى أربعة</span></button>
  <h3>إحصائيات ذوقي</h3>
  <div class="stats profile-stats">
    <button type="button" class="stat" data-stats-list="rated" aria-label="افتح العناوين التي قيّمتها: ${st.rated.length}"><b>${st.rated.length}</b><span>عناوين قيّمتها</span></button>
    <button type="button" class="stat" data-stats-list="watched" aria-label="افتح العناوين التي شاهدتها"><b>${st.hours}</b><span>ساعة مشاهدة تقريبًا</span></button>
    <button type="button" class="stat" data-stats-open-view="diary" aria-label="افتح يومياتي"><b>${st.streak}</b><span>يوم متتالٍ</span></button>
    <button type="button" class="stat" data-stats-open-view="diary" aria-label="افتح يومياتي: ${state.diary.length} يومية"><b>${state.diary.length}</b><span>يومية</span></button>
  </div>
  <div class="filters profile-type-chips" role="group" aria-label="أنواع عناويني">
    <button type="button" class="chip" data-stats-list="type" data-stats-key="movie" aria-label="افتح أفلامي: ${st.byType.movie||0}">${setIcon("film")}أفلام (${st.byType.movie||0})</button>
    <button type="button" class="chip" data-stats-list="type" data-stats-key="series" aria-label="افتح مسلسلاتي: ${st.byType.series||0}">${setIcon("tv")}مسلسلات (${st.byType.series||0})</button>
    <button type="button" class="chip" data-stats-list="type" data-stats-key="anime" aria-label="افتح الأنمي في مكتبتي: ${st.byType.anime||0}">${setIcon("flower")}أنمي (${st.byType.anime||0})</button>
  </div>
  ${Object.keys(st.decades).length?`<h3>عقودي المفضلة</h3><div class="decade-chips">${(()=>{const ds=Object.entries(st.decades).sort((a,b)=>b[1]-a[1]||b[0]-a[0]);const mx=ds[0][1];return ds.map(([d,c],i)=>`<button type="button" class="chip${i===0?" is-top":""}" style="--decade-share:${Math.max(8,Math.round(c/mx*100))}%" data-stats-list="decade" data-stats-key="${d}" aria-label="افتح عناوينك من عقد ${d} إلى ${Number(d)+9}: ${c} عنوانًا${i===0?" — عقدك الأقوى":""}"><span class="decade-crown">${i===0?statIcon("starFill")+"الأقوى":""}</span><b dir="ltr">${d}s</b><small>${c} عنوان</small><span class="decade-meter" aria-hidden="true"><i></i></span></button>`).join("");})()}</div>`:""}
  </section>`;
}


/* v79 custom lists — fully local, NO account needed (Ahmad): create
   lists, add/remove titles, share a link that carries the list data
   itself (recipient imports it on their device). Works with zero
   linked accounts; everything else in MMZ already did. */
const listById=id=>state.customLists.find(l=>String(l.id)===String(id));
function encodeList(l){ const j=JSON.stringify({name:l.name,desc:l.desc||"",items:l.items,owner:state.profileName||"",av:avatarToken(state.profileAvatar)});
  return btoa(unescape(encodeURIComponent(j))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
function decodeList(t){ try{ const j=JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,"+").replace(/_/g,"/")))));
  if(!j.name||!Array.isArray(j.items)) return null;
  return {name:String(j.name).slice(0,60),desc:String(j.desc||"").slice(0,200),owner:String(j.owner||"").slice(0,40),avatar:avatarFromToken(j.av),
    items:j.items.filter(x=>x&&x.title).slice(0,500).map(x=>({title:String(x.title).slice(0,160),year:x.year||null,type:x.type||"movie",addedAt:x.addedAt||null,
      releaseDate:x.releaseDate||null,stage:x.stage||null,originalTitle:x.originalTitle||null,genres:x.genres||[]}))}; }catch{ return null; } }
function listsSection(){
  const open=listById(state.openListId);
  const shared=state.sharedList;
  const itemRow=(l,it,i)=>{ const rs=releaseState(it.title,it.year,it), rem=reminderFor(it.title,rs.year||it.year);
    return `<li class="follow-row" data-card-title="${esc(it.title)}" data-card-year="${it.year||""}" data-card-type="${it.type||"movie"}">
    <button type="button" class="follow-poster" data-open-title="${esc(it.title)}" data-open-year="${it.year||""}" data-open-type="${it.type||"movie"}" aria-label="صفحة ${esc(it.title)}">${posterImg(it.title,"follow-img",{...(libByTitle(it.title,it.year)||{}),year:it.year,type:it.type,poster:libByTitle(it.title,it.year)?.poster||it.poster||null})}<span class="tile-letter" dir="ltr">${esc(it.title[0]||"?")}</span></button>
    <span class="follow-meta"><button type="button" class="font-display" dir="ltr" data-open-title="${esc(it.title)}" data-open-year="${it.year||""}" data-open-type="${it.type||"movie"}" style="background:none;border:0;color:inherit;font-size:17px;cursor:pointer;padding:0;text-align:left">${esc(it.title)}</button>
    <small>${it.year||""}${it.year?" · ":""}${TYPE_AR[it.type]||"فيلم"}${genreChips(it.title,it)}</small></span>
    ${!rs.released?`<button type="button" class="btn follow-add" data-rel-remind="1" data-rel-title="${esc(it.title)}" data-rel-year="${rs.year||it.year||""}" data-rel-type="${it.type||"movie"}" data-rel-iso="${rs.iso||""}" data-rel-stage="${rs.stage||""}" data-rel-label="${rs.iso?esc(dateLabelAr(rs.iso)):"موعد غير معلن بعد"}" aria-pressed="${!!rem}" aria-label="${rem?"التذكير مفعّل — اضغط لإلغائه":"ذكّرني عند الصدور"}: ${esc(it.title)}">🔔 ${rem?"مفعّل ✓":"ذكّرني"}</button>`:""}
    ${l?`<button type="button" class="btn follow-add" data-list-remove="${l.id}:${i}" aria-label="إزالة ${esc(it.title)} من القائمة">🗑 إزالة</button>`:""}</li>`; };
  if(open){
    const inList=new Set(open.items.map(x=>normTitle(x.title)));
    const candidates=state.movies.filter(m=>!inList.has(normTitle(m.title)));
    return `<section class="card" aria-label="قائمة ${esc(open.name)}">
    <button type="button" class="btn" data-list-back>→ كل قوائمي</button>
    <h2>📚 ${esc(open.name)} <span class="dim" style="font-size:14px">(${open.items.length} عنوان)</span></h2>
    ${open.desc?`<p class="dim">${esc(open.desc)}</p>`:""}
    <div class="row" style="flex-wrap:wrap">
      <button type="button" class="btn btn-accent" data-list-share="${open.id}">📤 شارك القائمة</button>
      <button type="button" class="btn" data-list-rename="${open.id}">✏️ إعادة تسمية</button>
      <button type="button" class="btn" data-list-delete="${open.id}" style="color:var(--crimson)">🗑 حذف القائمة</button>
    </div>
    <h3>أضف عنوانًا من مكتبتك</h3>
    ${candidates.length?`<form id="listAddForm" class="row"><select id="listAddSelect" aria-label="اختر عنوانًا من مكتبتك" style="flex:1;min-width:0">
      ${candidates.map(m=>`<option value="${m.id}">${esc(m.title)}${m.year?` (${m.year})`:""}</option>`).join("")}</select>
      <button type="submit" class="btn btn-accent" style="flex:0 0 auto">+ أضفه</button></form>`
    :`<p class="dim">${state.movies.length?"كل عناوين مكتبتك في هذه القائمة بالفعل.":"مكتبتك فارغة — أضف عناوين من البحث في الرئيسية أولًا، أو من صفحة أي عنوان."}</p>`}
    ${open.items.length?listControlsHtml("custom","تاريخ الإضافة"):""}
    ${open.items.length?(listIsRows()
      ?`<ul class="condensed-list">${sortPersonalList(open.items.map((it,i)=>({...it,_idx:i}))).map(it=>condensedRow(it,"custom",actBtn(`data-list-remove="${open.id}:${it._idx}"`,"trash","إزالة","lib-remove",`إزالة ${esc(it.title)} من القائمة`))).join("")}</ul>`
      :`<ul class="follow-list">${sortPersonalList(open.items.map((it,i)=>({...it,_idx:i}))).map(it=>itemRow(open,it,it._idx)).join("")}</ul>`)
    :`<p class="notice">القائمة فارغة بعد — أضف أول عنوان من مكتبتك أعلاه، أو افتح صفحة أي عنوان واضغط «أضفه إلى قائمة».</p>`}
    </section>`;
  }
  return `<section class="card" aria-label="قوائمي">
  <h2>قوائمي&nbsp;📚</h2>
  <p class="dim">اصنع قوائمك الخاصة — «أفضل أفلام التسعينات»، «أشاهدها مع العائلة» — <b>دون أي حساب مرتبط</b>. كل شيء يعمل في MMZ وحده ويُحفظ على جهازك، والمشاركة برابط يحمل القائمة نفسها.</p>
  ${shared?`<div class="notice" role="status"><div class="shared-owner">${avatarHtml(shared.avatar,shared.owner,40)}<b>قائمة وصلتك: «${esc(shared.name)}» (${shared.items.length} عنوان)${shared.owner?` — من <bdi>${esc(shared.owner)}</bdi>`:""}</b></div>
    ${shared.desc?`<p class="dim" style="margin:4px 0">${esc(shared.desc)}</p>`:""}
    <div class="row"><button type="button" class="btn btn-accent" id="sharedListImport">📥 أضفها إلى قوائمي</button>
    <button type="button" class="btn" id="sharedListDismiss">تجاهل</button></div>
    <ul class="follow-list">${shared.items.slice(0,60).map((it,i)=>itemRow(null,it,i)).join("")}</ul></div>`:""}
  <form id="listCreateForm">
    <label>اسم القائمة الجديدة<input id="listNameInput" maxlength="60" placeholder="مثال: أفضل أفلام التسعينات" aria-label="اسم القائمة الجديدة"></label>
    <label>وصف قصير (اختياري)<input id="listDescInput" maxlength="200" placeholder="عن ماذا هذه القائمة؟" aria-label="وصف القائمة"></label>
    <button type="submit" class="btn btn-accent" style="width:100%">+ أنشئ القائمة</button>
  </form>
  ${state.customLists.length?`<h3>قوائمك (${state.customLists.length})</h3>
    <ul class="follow-list">${state.customLists.map(l=>`<li class="follow-row">
      <span class="follow-meta"><b>${esc(l.name)}</b><small>${l.items.length} عنوان${l.desc?" · "+esc(l.desc):""}</small></span>
      <button type="button" class="btn" data-list-share="${l.id}" aria-label="شارك ${esc(l.name)}">📤 شارك</button>
      <button type="button" class="btn btn-accent follow-add" data-list-open="${l.id}">افتحها</button>
    </li>`).join("")}</ul>`
  :`<p class="notice">لا قوائم بعد — أنشئ أول قائمة أعلاه، ثم أضف إليها من مكتبتك أو من صفحة أي عنوان.</p>`}
  </section>`;
}

/* v67 follow (Ahmad): follow a person by their public IMDb profile
   link and view their watchlist + ratings through the proxy; share my
   own link (?u=p.…&name=…) so others open my list the same way.
   HONEST: there are no server accounts in MMZ — «following» lives on
   this device only, and who follows me cannot be known or counted
   here (their follow is saved on THEIR device). Lists shown are the
   person's PUBLIC IMDb lists only. Privacy toggle stops MMZ from
   generating/sharing my link; it cannot hide a public IMDb profile
   from someone who already has its link — said plainly in the UI. */
const imdbIdFromText=t=>String(t||"").match(/\b(ur\d+|p\.[\w.-]+)\b/i)?.[1]||null;
const myImdbId=()=>{const a=state.accounts?.imdb;return imdbIdFromText((a?.profileUrl||"")+" "+(a?.username||""));};
const isFollowing=id=>state.following.some(f=>f.id===id);
/* v68 share choice (Ahmad): which list the link opens on —
   watched (شاهدته) | rated (قيّمته) | watchlist (قائمة مشاهدتي).
   IMDb public data: watched/rated both come from his public ratings
   (watched = chronological, latest first; rated = highest first). */
const SHARE_LISTS=[["watched","👁 شاهدته"],["rated","⭐ قيّمته"],["watchlist","🍿 قائمة مشاهدتي"]];
const normShareList=v=>SHARE_LISTS.some(([k])=>k===v)?v:"watchlist";
const shareListLabel=v=>(SHARE_LISTS.find(([k])=>k===normShareList(v))||[])[1]||"";
function myShareLink(list){
  const id=myImdbId(); if(!id||!state.sharePublic) return "";
  const name=state.profileName||accountDisplay("imdb")||"";
  const av=avatarToken(state.profileAvatar);
  return location.origin+location.pathname+"?u="+enc(id)+(name?"&name="+enc(name):"")+"&list="+normShareList(list||state.shareList)+(av?"&av="+enc(av):"");
}
function followPerson(id,name,avatar){
  if(!id) return;
  if(!isFollowing(id)) state.following.unshift({id,name:name||id,avatar:validAvatar(avatar)?avatar:null,at:new Date().toISOString()});
  else {const f=state.following.find(x=>x.id===id); if(f){ if(name) f.name=name; if(validAvatar(avatar)) f.avatar=avatar; }}
  save();
}
function unfollowPerson(id){ state.following=state.following.filter(f=>f.id!==id); save(); }
const followItemNorm=it=>({title:it.title,year:it.year||null,
  type:/tv|series|episode/i.test(it.type||"")?"series":it.type==="anime"?"anime":"movie",
  poster:it.poster||null,imdb:it.imdbRating??it.imdb??null,genres:it.genres||[],
  releaseDate:it.releaseDate||null,stage:it.stage||null,originalTitle:it.originalTitle||null,
  imdbId:imdbIdOf(it),userRating:it.userRating??null,ratedDate:it.ratedDate||null,
  ext:it.ext||(it.imdbId?{imdb:it.imdbId}:null)});
async function viewPerson(id,name,tab,avatar){
  const known=state.following.find(f=>f.id===id);
  state.followView={id,name:name||id,avatar:validAvatar(avatar)?avatar:(known?.avatar||null),tab:normShareList(tab),loading:true,error:"",watchlist:null,ratings:null,limit:PAGE_SIZE};
  if(state.view!=="follow") openView("follow","follow"); else render();
  const base=proxyBase();
  const grab=async path=>{try{const j=await fetchProxyJson(base+path,60000);
    return {items:(j.items||[]).map(followItemNorm).filter(x=>x.title),total:j.total??(j.items||[]).length};}
    catch(e){return {items:[],total:0,error:e?.message||"تعذّر الجلب"};}};
  const [w,r]=await Promise.all([grab("/watchlist?user="+enc(id)),grab("/ratings?user="+enc(id))]);
  if(state.followView?.id!==id) return; // user moved on
  state.followView.loading=false; state.followView.watchlist=w; state.followView.ratings=r;
  if(w.error&&r.error) state.followView.error="تعذّر جلب قائمته العامة الآن — ربما قائمته خاصة على IMDb، أو الاتصال متعثر. جرّب بعد قليل.";
  render();
}
function followTabData(fv,tab){
  if(tab==="watchlist") return fv.watchlist||{items:[],total:0};
  const r=fv.ratings||{items:[],total:0};
  if(tab==="rated") return {...r,items:[...(r.items||[])].sort((a,b)=>(b.userRating??-1)-(a.userRating??-1)||String(b.ratedDate||"").localeCompare(String(a.ratedDate||"")))};
  return r; // watched: ratings endpoint is MOST_RECENT first already
}
function followRows(items,tab,limit){
  if(!items?.length) return `<p class="notice">لا عناوين عامة هنا بعد.</p>`;
  return `<ul class="follow-list">${items.slice(0,limit).map((m,i)=>`<li class="follow-row">
    ${m.poster?`<img src="${esc(m.poster)}" alt="" loading="lazy" decoding="async" width="46" height="69">`:`<span class="follow-noposter" aria-hidden="true">🎬</span>`}
    <span class="follow-meta"><button type="button" class="font-display" dir="ltr" data-open-title="${esc(m.title)}" data-open-year="${m.year||""}" data-open-type="${m.type||"movie"}" style="background:none;border:0;color:inherit;font-size:17px;font-weight:700;cursor:pointer;padding:0;text-align:left">${esc(m.title)}</button>
      <small>${m.year||""}${m.year?" · ":""}${m.type==="series"?"مسلسل":m.type==="anime"?"أنمي":"فيلم"}${m.imdb!=null?` · IMDb ★${Number(m.imdb).toFixed(1)}`:""}${tab!=="watchlist"&&m.userRating!=null?` · تقييمه ${m.userRating}/10`:""}${tab!=="watchlist"&&m.ratedDate?` · ${esc(String(m.ratedDate).slice(0,10))}`:""}</small></span>
    <button type="button" class="btn follow-add" data-follow-add="${tab}:${i}" aria-label="أضف ${esc(m.title)} إلى قائمتي">+ أضفه</button>
  </li>`).join("")}</ul>
  ${items.length>limit?`<div style="text-align:center;padding:12px 0"><button type="button" class="btn" id="followMore">عرض المزيد (${limit} من ${items.length})</button></div>`:""}`;
}
function followSection(){
  const fv=state.followView, myId=myImdbId(), link=myShareLink();
  const person=fv?`<section class="card" aria-label="قائمة ${esc(fv.name)}">
    <div class="follow-head"><h2 class="person-title">${avatarHtml(fv.avatar,fv.name,46)}<span>قائمة <bdi>${esc(fv.name)}</bdi></span></h2>
      <span class="row" style="flex:0 0 auto">
      ${isFollowing(fv.id)
        ?`<button type="button" class="btn" data-unfollow="${esc(fv.id)}">إلغاء المتابعة</button>`
        :`<button type="button" class="btn btn-accent" data-follow-person="${esc(fv.id)}" data-follow-name="${esc(fv.name)}" data-follow-avatar="${esc(avatarToken(fv.avatar))}">+ تابعه</button>`}
      <button type="button" class="btn" id="followBack">كل المتابَعين</button></span></div>
    ${fv.loading?`<p class="notice" role="status">جارٍ جلب قائمته وتقييماته العامة من IMDb…</p>`
    :fv.error?`<p class="notice" role="alert">${esc(fv.error)}</p>`
    :`<div class="filters" role="tablist" aria-label="شاهدته أو قيّمه أو يريد مشاهدته">
        <button type="button" role="tab" aria-selected="${fv.tab==="watched"}" class="chip${fv.tab==="watched"?" on":""}" data-follow-tab="watched">👁 شاهدته (${fv.ratings?.total??0})</button>
        <button type="button" role="tab" aria-selected="${fv.tab==="rated"}" class="chip${fv.tab==="rated"?" on":""}" data-follow-tab="rated">⭐ قيّمته (${fv.ratings?.total??0})</button>
        <button type="button" role="tab" aria-selected="${fv.tab==="watchlist"}" class="chip${fv.tab==="watchlist"?" on":""}" data-follow-tab="watchlist">🍿 يريد مشاهدته (${fv.watchlist?.total??0})</button>
      </div>
      ${followTabData(fv,fv.tab)?.error?`<p class="notice">تعذّر جلب هذا الجزء — ربما خاص على IMDb.</p>`
        :followRows(followTabData(fv,fv.tab)?.items,fv.tab,fv.limit)}`}
  </section>`:"";
  return `${person}
  <section class="card" aria-label="رابط مشاركة قائمتي">
    <h2>شارك قائمتك&nbsp;🔗</h2>
    ${myId?`
    <label class="follow-privacy"><input type="checkbox" id="sharePublicToggle" ${state.sharePublic?"checked":""}>
      <span><b>قائمتي عامة عبر رابط المشاركة</b><small>عند الإيقاف لن يُنشأ رابط مشاركة من MMZ. تنبيه بصراحة: هذا لا يخفي ملف IMDb العام عمّن معه رابطه أصلًا — اجعل قائمتك خاصة من إعدادات IMDb نفسها إن أردت إخفاءها فعلًا.</small></span></label>
    ${state.sharePublic?`<p class="dim" style="margin:10px 0 0">ماذا تريد أن يفتح رابطك عليه؟</p>
      <div class="filters" role="tablist" aria-label="اختر القائمة التي يفتح عليها رابط المشاركة">
        ${SHARE_LISTS.map(([k,label])=>`<button type="button" role="tab" aria-selected="${normShareList(state.shareList)===k}" class="chip${normShareList(state.shareList)===k?" on":""}" data-share-list="${k}">${label}</button>`).join("")}
      </div>
      <div class="row" style="margin-top:10px"><input id="myShareLink" dir="ltr" readonly value="${esc(link)}" aria-label="رابط مشاركة قائمتك" style="text-align:left">
      <button type="button" class="btn btn-accent" id="copyShareLink" style="flex:0 0 auto">انسخ الرابط</button>
      <button type="button" class="btn" id="shareMyLink" style="flex:0 0 auto">شارك</button></div>
      <p class="dim">من يفتح الرابط يصل مباشرة إلى «${esc(shareListLabel(state.shareList))}» من قوائمك العامة على IMDb داخل MMZ، ويستطيع التنقل بين الثلاث ومتابعتك من جهازه.</p>`
    :`<p class="notice">المشاركة متوقفة — لن يُنشأ رابط لقائمتك من هنا.</p>`}`
    :`<p class="notice">اربط حساب IMDb أولًا من «حساباتي» (رابط ملفك فيه p. أو ur) ليظهر رابط مشاركة قائمتك هنا.</p>`}
    <h3>متابعوني</h3>
    <p class="dim">بصراحة: لا حسابات على خادم في MMZ، فمن يتابعك يُحفظ على جهازه هو فقط ولا يصلنا عددهم ولا أسماؤهم. رابط المشاركة أعلاه هو طريقتهم لمتابعتك.</p>
  </section>
  <section class="card" aria-label="من أتابعهم">
    <h2>من أتابعهم (${state.following.length})</h2>
    <form id="followForm">
      <label>رابط ملف IMDb لمن تريد متابعته<input id="followInput" dir="ltr" placeholder="اسم المستخدم أو رابط ملف IMDb (p.… / ur…)" autocomplete="off" style="text-align:left"></label>
      <label>اسمه عندك (اختياري)<input id="followName" maxlength="40" placeholder="اسم تعرفه به"></label>
      <button type="submit" class="btn btn-accent" style="margin-top:8px">+ تابعه واعرض قائمته</button>
      <p class="dim">اسم المستخدم وحده لا يكفي عند IMDb — يلزم رابط الملف (فيه p. أو ur). تُعرض قائمته وتقييماته العامة فقط، وتُحفظ متابعتك على جهازك.</p>
    </form>
    ${state.following.length?`<ul class="follow-list">${state.following.map(f=>`<li class="follow-row" data-card-title="${esc(f.name)}">
      ${avatarHtml(f.avatar,f.name,46)}
      <span class="follow-meta"><bdi>${esc(f.name)}</bdi><small dir="ltr">${esc(f.id)}</small></span>
      <button type="button" class="btn btn-accent follow-add" data-view-person="${esc(f.id)}" data-follow-name="${esc(f.name)}" data-follow-avatar="${esc(avatarToken(f.avatar))}">قائمته</button>
      <button type="button" class="btn follow-add" data-unfollow="${esc(f.id)}" aria-label="إلغاء متابعة ${esc(f.name)}">إلغاء</button>
    </li>`).join("")}</ul>`
    :`<p class="notice">لا تتابع أحدًا بعد — الصق رابط ملف IMDb لصديق أعلاه، أو افتح رابط مشاركة أرسله لك.</p>`}
  </section>`;
}
/* CSV import: IMDb ratings/watchlist + Letterboxd ratings/diary.
   Preview first, merge with dedupe on title+year. */
function parseCSV(text){
  const rows=[]; let row=[],cell="",q=false;
  for(let i=0;i<text.length;i++){ const c=text[i];
    if(q){ if(c==='"'){ if(text[i+1]==='"'){cell+='"';i++;} else q=false; } else cell+=c; }
    else if(c==='"') q=true;
    else if(c===","){ row.push(cell); cell=""; }
    else if(c==="\n"||c==="\r"){ if(c==="\r"&&text[i+1]==="\n") i++; row.push(cell); cell=""; if(row.some(x=>x.trim())) rows.push(row); row=[]; }
    else cell+=c;
  }
  row.push(cell); if(row.some(x=>x.trim())) rows.push(row);
  if(!rows.length) return [];
  const head=rows[0].map(h=>h.trim());
  return rows.slice(1).map(r=>Object.fromEntries(head.map((h,i)=>[h,(r[i]||"").trim()])));
}
function csvRowsToTitles(rows){
  return rows.map(r=>{
    const title=r.Title||r.Name||r.title||"";
    const year=Number(r.Year||r.year)||null;
    let rating=null;
    if(r["Your Rating"]) rating=Number(r["Your Rating"])||null;
    else if(r.Rating) rating=Math.round(Number(r.Rating)*2)||null; // Letterboxd 5-scale -> 10
    const type=/tv|series/i.test(r["Title Type"]||"")?"series":"movie";
    const genres=(r.Genres||"").split(",").map(g=>g.trim().toLowerCase()).filter(Boolean)
      .map(g=>({drama:"drama",thriller:"thriller",comedy:"comedy",crime:"crime",action:"action",romance:"romance",mystery:"mystery",animation:"animation",fantasy:"fantasy","sci-fi":"scifi",horror:"horror",adventure:"adventure",history:"history",war:"war",musical:"musical",music:"musical",biography:"biography",family:"family",sport:"sport",western:"western"}[g])).filter(Boolean);
    const watchedDate=r["Watched Date"]||r["Date Rated"]||r.Date||"";
    return {title,year,rating,type,genres,watchedDate,rewatch:/yes|true/i.test(r.Rewatch||""),
      imdbId:/^tt\d+$/.test(r.Const||"")?r.Const:null,note:r.Review||""};
  }).filter(x=>x.title);
}
function mergeCsvTitles(list){
  let added=0,merged=0;
  list.forEach(x=>{ x.title=canonTitle(x.title);
    forgetRemoved(x.title,x.year); /* explicit CSV import is his choice */
    let m=findMovie(x.title,x.year);
    if(!m){ m={id:Date.now()+Math.random(),title:x.title,year:x.year,type:x.type,status:(x.rating||isWatchedTitle(x.title,x.year,x.imdbId?{imdbId:x.imdbId}:null))?"watched":"want",
      rating:x.rating,fav:false,note:x.note||"",genres:x.genres,ext:x.imdbId?{imdb:x.imdbId}:null};
      if(x.rating) rememberWatched(x.title,x.year,x.type);
      state.movies.push(m); added++; }
    else{ merged++; if(x.rating) m.rating=x.rating; if(x.rating) m.status="watched";
      if(x.rating) rememberWatched(x.title,x.year,x.type);
      if(x.genres.length) m.genres=x.genres; if(x.imdbId) m.ext={...(m.ext||{}),imdb:x.imdbId}; }
    if(x.watchedDate&&x.rating&&!state.diary.some(d=>d.title.toLowerCase()===x.title.toLowerCase()&&String(d.date||d.at||"").slice(0,10)===x.watchedDate.slice(0,10)))
      state.diary.push({id:Date.now()+Math.random(),movieId:m.id,title:x.title,year:x.year,type:x.type,
        date:new Date(x.watchedDate).toISOString(),rating:x.rating,rewatch:x.rewatch,note:x.note||""});
  });
  state.diary.sort((a,b)=>b.date.localeCompare(a.date));
  save(); return {added,merged};
}
/* ===== Public watchlist import on link (IMDb / Letterboxd / Rotten Tomatoes) =====
   Honest static-site behaviour: try the public watchlist page directly,
   then public CORS proxies (the public URL passes through the proxy).
   Private/blocked lists are reported as such — never faked — with the
   guided CSV importer as fallback. Imported titles are deduped by
   normalized title+year and tagged with their source; importing does
   not queue sync back to the services. */
const WATCHLIST_SERVICES=["imdb","letterboxd","rottentomatoes","tmdb","trakt","anilist","mal"];
/* v45 import adapters — audited 2026-12-22, honest per service:
   imdb: proxy (GraphQL server-side) or CSV; username alone never enough.
   letterboxd: proxy or direct public watchlist by username; CSV fallback.
   rottentomatoes: proxy/direct only from a public list/profile URL.
   tmdb: proxy + TMDB_API_KEY secret in the Worker, public list id/URL
         (account watchlist itself needs the user's TMDB session).
   trakt: proxy + TRAKT_CLIENT_ID secret in the Worker, public username.
   anilist/mal: direct public API (proxy as fallback route).
   streaming/arabic platforms: no public list/export — link only. */
const IMPORT_ADAPTERS={
 imdb:{mode:"proxy",needs:"رابط ملفك (فيه p. أو ur) أو رابط قائمة (ls)",note:"عبر خادم MMZ الوسيط مباشرة، أو CSV المضمون"},
 letterboxd:{mode:"proxy-direct",needs:"اسم المستخدم",note:"قائمتك العامة عبر الوسيط أو مباشرة، أو CSV"},
 rottentomatoes:{mode:"proxy-url",needs:"رابط قائمتك/ملفك العام",note:"اسم المستخدم وحده لا يكفي"},
 tmdb:{mode:"proxy-key",needs:"رابط/رقم قائمة TMDB عامة",note:"يحتاج مفتاح TMDB في الخادم الوسيط (سرّي هناك، لا في الموقع)"},
 trakt:{mode:"proxy-key",needs:"اسم المستخدم العام",note:"يحتاج مفتاح Trakt في الخادم الوسيط (سرّي هناك، لا في الموقع)"},
 anilist:{mode:"direct",needs:"اسم المستخدم",note:"قائمتك العامة مباشرة من AniList"},
 mal:{mode:"direct",needs:"اسم المستخدم",note:"قائمة Plan to Watch العامة مباشرة"},
};
const proxyBase=()=>normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
function proxyImportUrl(key,account){
  const base=proxyBase(); if(!base) return null;
  const username=String(account?.username||"").trim(), profileUrl=String(account?.profileUrl||"").trim();
  const both=profileUrl+" "+username;
  if(key==="imdb"){
    const ls=both.match(/\bls\d+\b/i)?.[0], ur=both.match(/\b(?:ur\d+|p\.[\w.-]+)\b/i)?.[0];
    if(ls) return `${base}/list?id=${enc(ls)}`;
    if(ur) return `${base}/watchlist?user=${enc(ur)}`;
    return null;
  }
  if(key==="letterboxd"){
    let user=username.replace(/^@+/,"");
    const fromUrl=profileUrl.match(/letterboxd\.com\/([^/?#]+)/i)?.[1];
    if(fromUrl&&!["film","films","list","lists"].includes(fromUrl.toLowerCase())) user=decodeURIComponent(fromUrl);
    user=user.replace(/[^a-z0-9_-]/gi,"");
    return user?`${base}/letterboxd?user=${enc(user)}`:null;
  }
  if(key==="rottentomatoes")
    return /rottentomatoes\.com\//i.test(profileUrl)?`${base}/rottentomatoes?url=${enc(profileUrl)}`:null;
  if(key==="tmdb"){
    const list=both.match(/themoviedb\.org\/list\/(\d+)/i)?.[1]||(/^[0-9]+$/.test(username)?username:null);
    return list?`${base}/tmdb?list=${enc(list)}`:null;
  }
  if(key==="trakt"){
    const user=(username.replace(/^@+/,"")||profileUrl.match(/trakt\.tv\/users\/([^/?#]+)/i)?.[1]||"").replace(/[^a-z0-9_-]/gi,"");
    return user?`${base}/trakt?user=${enc(user)}`:null;
  }
  if(key==="anilist"||key==="mal"){
    const user=(username.replace(/^@+/,"")||profileUrl.match(/\/(?:user|profile)\/([^/?#]+)/i)?.[1]||"").replace(/[^a-z0-9_-]/gi,"");
    return user?`${base}/${key}?user=${enc(user)}`:null;
  }
  return null;
}
/* v58: one host can answer a mobile IP with HTTP 202 challenge body
   (workers.dev did; Vercel may too). Try hosts in order and name the
   failing host in the error so diagnosis is never guesswork. */
const PROXY_HOSTS=[DEFAULT_PROXY_URL,LEGACY_PROXY_URL];
const PROXY_ENDPOINTS=new Set(["/health","/resolve","/watchlist","/ratings","/list","/letterboxd","/rottentomatoes","/tmdb","/trakt","/anilist","/mal","/ratings-lookup","/resolve-user","/where","/poster","/trailer","/watched","/search","/releases","/news","/trending","/awards","/boxoffice","/onthisday","/title-info","/person","/episodes"]);
function proxyHostChain(url){
  let origin=""; try{origin=normalizeProxyUrl(new URL(url).origin)}catch{}
  const hosts=[origin,...PROXY_HOSTS].filter(Boolean);
  return [...new Set(hosts)];
}
async function fetchProxyJson(url,timeoutMs=20000,opts={}){
  /* v61: build every target from endpoint path+query only, on a
     validated proxy host — never origin-swap an arbitrary URL.
     v155: opts.attempts / opts.race / opts.cacheBust / opts.signal —
     search + platform refresh race both hosts with ONE attempt and
     no cache-bust, instead of 3 retries x 2 hosts sequential with
     a cache-defeating &_= stamp (search took 12-24s on weak 4G). */
  let parsed; try{ parsed=new URL(url); }catch{ throw new Error("رابط خادم الاستيراد غير صالح"); }
  if(!PROXY_ENDPOINTS.has(parsed.pathname))
    throw new Error("مسار استيراد غير معروف: "+parsed.pathname);
  const pathQuery=parsed.pathname+parsed.search;
  const attempts=opts.attempts||3;
  const oneHost=async host=>{
    let lastErr=null;
    for(let attempt=0;attempt<attempts;attempt++){
      if(opts.signal?.aborted) throw new DOMException("aborted","AbortError");
      const ctl=new AbortController(); const timer=setTimeout(()=>ctl.abort(),timeoutMs);
      const onAbort=()=>ctl.abort();
      if(opts.signal) opts.signal.addEventListener("abort",onAbort,{once:true});
      try{
        const bust=opts.cacheBust===false?"":((pathQuery.includes("?")?"&":"?")+"_="+Date.now()+attempt);
        const res=await fetch(host+pathQuery+bust,{credentials:"omit",
          cache:opts.cacheBust===false?"default":"no-store",signal:ctl.signal});
        const text=await res.text(); clearTimeout(timer);
        let j=null; try{j=JSON.parse(text)}catch{}
        if(res.status===202||(!j&&res.ok)){ lastErr=new Error(host+" HTTP 202");
          if(attempt<attempts-1) await new Promise(r=>setTimeout(r,700*(attempt+1))); continue; }
        if(!res.ok||!j?.ok) throw new Error(host+" HTTP "+res.status+" "+(j?.error||""));
        j._host=host; return j;
      }catch(e){ clearTimeout(timer); lastErr=e;
        if(opts.signal?.aborted) throw e;
        if(e?.name==="AbortError") break;
        if(attempt<attempts-1&&!/HTTP \d/.test(e?.message||""))
          await new Promise(r=>setTimeout(r,700*(attempt+1)));
        else break; }
      finally{ if(opts.signal) opts.signal.removeEventListener("abort",onAbort); }
    }
    throw lastErr||new Error(host+" failed");
  };
  const hosts=proxyHostChain(url);
  if(opts.race&&hosts.length>1){
    try{ return await Promise.any(hosts.map(oneHost)); }
    catch(e){ throw new Error("تعذّر من خوادم MMZ بعد إعادة المحاولة"); }
  }
  const errors=[];
  for(const host of hosts){
    try{ return await oneHost(host); }
    catch(e){ if(opts.signal?.aborted) throw e; errors.push(e?.message||"error"); }
  }
  throw new Error("تعذّر من خوادم MMZ ["+[...new Set(errors)].join("؛ ")+"] بعد إعادة المحاولة");
}

/* v82: fetch ratings for EVERYTHING shown — library, صدر حديثًا/قادم,
   recommendations, discovery, sections, custom lists — not library
   only (v71 left update/rec cards «—» forever). Visible cards first,
   then recent releases, then the rest; batch 20 / 10s, 4 parallel.
   Results persist in ratings-cache (+ on the library movie). A title
   still missing a value is retried after 24h (new releases gain
   ratings fast); a complete title after 30 days. «—» stays only
   when a service truly has no rating yet (e.g. unreleased King). */
let rtLbRunning=false;
function rtLbProgress(done,total){
 let el=document.getElementById("rtLbProgress");
 if(!total){el?.remove();return;}
 if(!el){el=document.createElement("div");el.id="rtLbProgress";el.className="rtlb-progress";el.setAttribute("role","status");document.body.appendChild(el);}
 el.textContent=`التقييمات ${done}/${total}`;
}
function ratingsUniverse(){
 const map=new Map();
 const add=(title,year,type,prio,alt)=>{ if(!title)return; const k=ratingsKey(title,year);
   const old=map.get(k); if(!old||prio<old.prio) map.set(k,{title:canonTitle(title),year:year||null,type:type||"movie",prio,alt:alt||old?.alt||null}); };
 /* v123 (Ahmad 01:44): auto-feed releases (Frisco King, Give Me Some
    Sugah, Ted Animated, Unaccustomed Earth) were NEVER in the ratings
    queue — only the embedded UPDATES seed was — so their RT/LB stayed
    «—» although the proxy already returns them. Queue every displayed
    release first, recent before upcoming. */
 try{ const today=new Date().toISOString().slice(0,10);
   releasesItems().forEach(x=>add(x.title,x.year,x.type,x.iso&&x.iso<=today?0:1,x.originalTitle)); }catch{}
 UPDATES.forEach(u=>add(u[0],u[4],"movie",1));
 state.movies.forEach(m=>add(m.title,m.year,m.type,2));
 (state.recs||[]).forEach(r=>add(r.title,r.year,r.type,2));
 Object.values(REC_POOL).flat().forEach(([t,y,ty])=>add(t,y,ty,3));
 CATALOG.forEach(([t,y,ty])=>add(t,y,ty,4));
 ARAB_ASIAN_POOL.forEach(([t,y,ty])=>add(t,y,ty,4));
 ANIMATION_POOL.forEach(([t,y,ty])=>add(t,y,ty,4));
 ONBOARD_FAVS.forEach(([t,y,ty])=>add(t,y,ty,4));
 (state.customLists||[]).forEach(l=>(l.items||[]).forEach(x=>add(x.title,x.year,x.type,3)));
 (state.watchedSet||[]).forEach(x=>add(x.title,x.year,x.type,3));
 /* v168 (Ahmad 16:21 «ومفيش تقييم»): awards/trending titles were
    NEVER in the ratings queue (Sinners, Possible Love, All of a
    Sudden stayed «—» forever). General rule: every title the app
    can display enters the queue — awards record, trending charts,
    and literally every card currently in the DOM, visible first. */
 try{ mergeAwardTitles(AWARDS_RECORD).forEach(x=>add(x.title,x.year,x.type,0)); }catch{}
 try{ const tc=state.trendingCache||{};
   [...(tc.movies||[]),...(tc.series||[]),...(tc.anime||[])]
     .forEach(x=>add(x.title,x.year,x.type,0)); }catch{}
 try{ boxOfficeItems().forEach(x=>add(x.title,x.year,"movie",0)); }catch{}
 try{ onThisDayItems().forEach(x=>add(x.title,x.year,x.type,0)); }catch{}
 try{ document.querySelectorAll("[data-card-title]").forEach(el=>
   add(el.dataset.cardTitle,Number(el.dataset.cardYear)||null,el.dataset.cardType||"movie",0)); }catch{}
 return [...map.values()];
}
async function fillRtLb(){
 if(rtLbRunning||!navigator.onLine)return;
 const now=Date.now();
 const need=x=>{
   const r=mergedRatings(x.title,x.year);
   if(r.imdb!=null&&r.rt!=null&&r.lb!=null){
     const c=ratingsCache[ratingsKey(x.title,x.year)];
     return !c||!c.checked||now-c.checked>30*864e5; }
   const c=ratingsCache[ratingsKey(x.title,x.year)];
   const lib=libByTitle(x.title,x.year);
   const checked=Math.max(c?.checked||0,(lib?.rtLbV>=153&&lib?.rtLbChecked)||0);
   /* v123: stored missing retried at once; very new releases gain
      scores within hours, so missing there retries every 6h. */
   /* v170: missing locked 24h for library — one transient miss =
      «—» all day. Retry 30min visible/library, 6h deep pool. */
   return !checked||c?.v<153||now-checked>(x.prio<=2?30*60e3:6*3600e3); };
 if(userBusy()){ scheduleRtLb(3000); return; } /* v140: never vs scroll/tap */
 const universe=ratingsUniverse(), all=[];
 for(let s=0;s<universe.length;s+=250){ /* v140 chunked scan */
   for(const x of universe.slice(s,s+250)) if(need(x)) all.push(x);
   if(s+250<universe.length) await yieldFrame(); }
 if(!all.length){rtLbProgress(0,0);scheduleRtLb(60000);return;}
 /* v123 visible-first by viewport distance, like posters/synopses */
 const vh=window.innerHeight||800, dist=new Map();
 document.querySelectorAll("[data-card-title]").forEach(el=>{ const r=el.getBoundingClientRect();
   if(r.bottom<-600||r.top>vh+600) return;
   const k=normTitle(el.dataset.cardTitle), d=Math.abs(r.top-vh/2);
   if(!dist.has(k)||d<dist.get(k)) dist.set(k,d); });
 const todo=[...all].sort((a,b)=>{
   const da=dist.get(normTitle(a.title)), db=dist.get(normTitle(b.title));
   if(da!=null||db!=null) return (da??1e9)-(db??1e9);
   return a.prio-b.prio; }).slice(0,12);
 rtLbRunning=true; let changed=false,done=0,failed=false;
 rtLbProgress(0,all.length);
 const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
 let i=0;
 const worker=async()=>{
  while(i<todo.length&&!failed){
   const x=todo[i++];
   try{
    const lib0=libByTitle(x.title,x.year);
    const primary=titleAliases(x.title)[1]||x.title;
    const altName=x.alt||lib0?.originalTitle||(primary!==x.title?x.title:null); const altQ=altName&&altName!==primary?`&alt=${enc(altName)}`:"";
    const j=await fetchProxyJson(`${base}/ratings-lookup?title=${enc(primary)}&year=${x.year||""}&type=${x.type||"movie"}${altQ}&id=${enc(imdbIdOf(lib0)||"")}`,30000);
    const k=ratingsKey(x.title,x.year);
    const c=ratingsCache[k]||{};
    if(j.imdb!=null)c.imdb=j.imdb; if(j.rt!=null){c.rt=j.rt;c.rtKind=j.rtKind||"critics";} if(j.lb!=null)c.lb=j.lb;
    if(j.ext)c.ext={...(c.ext||{}),...j.ext};
    c.checked=(j.imdb==null&&j.rt==null&&j.lb==null)?now-(6*3600e3-30*60e3):now; c.v=153; ratingsCache[k]=c;
    const lib=libByTitle(x.title,x.year);
    if(lib){ if(j.imdb!=null&&lib.imdb==null)lib.imdb=j.imdb;
      if(j.rt!=null){lib.rt=j.rt;lib.rtKind=j.rtKind||"critics";} if(j.lb!=null)lib.lb=j.lb;
      if(j.ext)lib.ext={...(lib.ext||{}),...j.ext};
      lib.rtLbChecked=now; lib.rtLbV=153; }
    changed=true;
    paintRatings(x.title,x.year); // v83: in place, per title, as it lands
   }catch{ failed=true; }
   done++; rtLbProgress(done,all.length);
  }
 };
 await Promise.all([worker(),worker(),worker()]);
 rtLbRunning=false;
 /* v83 (Ahmad): NEVER re-render for fetched ratings — values were
    already painted in place above; persist silently only. Scroll,
    focus, keyboard and open dialogs are untouched. */
 if(changed){ persistRatingsCache(); saveKeys({movies:state.movies}); } /* v138: no full save/merge per batch */
 setTimeout(()=>{if(!rtLbRunning)rtLbProgress(0,0);},2500);
 scheduleRtLb(all.length>todo.length?2500:60000);
}
let rtLbTimer=null;
function scheduleRtLb(ms){ clearTimeout(rtLbTimer);
  rtLbTimer=setTimeout(()=>{ if(document.visibilityState==="visible") fillRtLb(); else scheduleRtLb(30000); },ms); }
idleLater(()=>fillRtLb(),4000);
idleLater(()=>refreshReleases(false),2500); idleLater(()=>refreshNews(false),3500); idleLater(()=>refreshTrending(false),1500); idleLater(()=>refreshAwards(false),4500); idleLater(()=>refreshBoxOffice(false),2000); idleLater(()=>refreshOnThisDay(false),5500); /* v164 news sniffing after first paint */ /* v110: site updates releases by itself, after first paint */ // v101: ratings fill after first paint settles

async function fetchProxyImport(key,account){
  const url=proxyImportUrl(key,account); if(!url) return null;
  try{
    const j=await fetchProxyJson(url,60000);
    const items=(j.items||[]).map(it=>({
      title:it.title,year:it.year||null,
      type:/tv|series|episode/i.test(it.type||"")?"series":it.type==="anime"?"anime":"movie",
      poster:it.poster||null,genres:it.genres||[],imdb:it.imdbRating??null,releaseDate:it.releaseDate||null,stage:it.stage||null,userRating:it.userRating??null,ratedDate:it.ratedDate||null,
      ext:it.ext||(it.imdbId?{imdb:it.imdbId}:null),originalTitle:it.originalTitle||null}))
      .filter(x=>x.title);
    if(!items.length) throw new Error("لم يُعثر على عناوين في القائمة العامة");
    return {items,total:j.total??items.length,source:j.source||key};
  }catch(e){ throw e; }
}
const decodeHtml=s=>String(s||"")
  .replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16)))
  .replace(/&#(\d+);/g,(_,d)=>String.fromCodePoint(+d))
  .replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,"&")
  .replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&nbsp;/g," ")
  .replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
const similarTitleKey=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9\u0600-\u06ff]+/g," ")
  .replace(/^(the|a|an)\s+/,"").replace(/\s+/g," ").trim();
function cleanImportedTitle(title,year){
  let t=decodeHtml(title);
  const m=t.match(/^(.*?)\s*\((\d{4})\)\s*$/);
  if(m){ t=m[1].trim(); year=year||Number(m[2]); }
  return {title:t,year:year?Number(year):null};
}
function parseLetterboxdWatchlist(html){
  const out=[], seen=new Set();
  const push=(title,year,slug)=>{
    const c=cleanImportedTitle(title,year);
    if(!c.title) return;
    const k=similarTitleKey(c.title)+"|"+(c.year||"");
    if(seen.has(k)) return; seen.add(k);
    out.push({title:c.title,year:c.year,type:"movie",ext:slug?{letterboxd:slug}:null});
  };
  const tagRe=/<[^>]+data-film-slug="([^"]+)"[^>]*>/gi;
  let m;
  while((m=tagRe.exec(html))){
    const tag=m[0], slug=m[1];
    const name=tag.match(/data-film-name="([^"]+)"/i)?.[1]
      ||tag.match(/data-film-title="([^"]+)"/i)?.[1];
    const year=tag.match(/data-film-release-year="(\d{4})"/i)?.[1]
      ||tag.match(/data-film-year="(\d{4})"/i)?.[1];
    if(name) push(name,year,slug);
    else{
      const near=html.slice(m.index,m.index+900);
      const alt=near.match(/<img[^>]+alt="([^"]+)"/i)?.[1];
      if(alt) push(alt,year,slug);
    }
  }
  if(!out.length){ /* r.jina.ai markdown: [Title (Year)](.../film/slug/) */
    const mdRe=/\[([^\]]+)\]\(https?:\/\/letterboxd\.com\/film\/([^/)]+)\/?\)/gi;
    let mm; while((mm=mdRe.exec(html))) push(mm[1],null,mm[2]);
  }
  if(!out.length){
    const linkRe=/href="\/film\/([^"/]+)\/"[^>]*(?:title="([^"]+)")?[^>]*>([\s\S]{0,300}?)<\/a>/gi;
    while((m=linkRe.exec(html))){
      const alt=m[3].match(/alt="([^"]+)"/i)?.[1];
      push(m[2]||alt||decodeHtml(m[3]),null,m[1]);
    }
  }
  return out;
}
function parseImdbWatchlist(html){
  const out=[], seen=new Set();
  const push=(title,year,type,id)=>{
    const c=cleanImportedTitle(title,year);
    if(!c.title||c.title.length<2) return;
    const k=similarTitleKey(c.title)+"|"+(c.year||"")+"|"+(id||"");
    if(seen.has(k)) return; seen.add(k);
    out.push({title:c.title,year:c.year,
      type:/tv|series|episode/i.test(type||"")?"series":"movie",
      ext:id?{imdb:id}:null});
  };
  const next=html.match(/<script[^>]+id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i)?.[1];
  if(next){
    try{
      const walk=v=>{
        if(!v||typeof v!=="object") return;
        const title=v.titleText?.text||v.originalTitleText?.text;
        const year=v.releaseYear?.year||v.releaseDate?.year;
        const id=/^tt\d+$/.test(v.id||"")?v.id:null;
        if(title&&(id||year)) push(title,year,v.titleType?.id||v.titleType?.text,id);
        Object.values(v).forEach(walk);
      };
      walk(JSON.parse(decodeHtml(next)));
    }catch{ /* HTML fallback below */ }
  }
  if(!out.length){
    const re=/"titleText":\{"text":"((?:\\.|[^"\\])*)"\}[\s\S]{0,500}?"releaseYear":\{"year":(\d{4})/g;
    let m;
    while((m=re.exec(html))){
      let title=m[1];
      try{ title=JSON.parse('"'+title+'"'); }catch{}
      push(title,m[2],"movie",null);
    }
  }
  if(!out.length){
    const re=/href="\/title\/(tt\d+)\/?[^"]*"[^>]*>([\s\S]{0,160}?)<\/a>([\s\S]{0,220}?)(?=<a\s|href="\/title\/|$)/gi;
    let m;
    while((m=re.exec(html))){
      const title=decodeHtml(m[2]);
      if(!title||/^\d+$/.test(title)) continue;
      const year=(m[3].match(/\b(19|20)\d{2}\b/)||[])[0];
      push(title,year,"movie",m[1]);
    }
  }
  return out;
}
function parseRtWatchlist(html){
  const out=[], seen=new Set();
  const push=(title,year,kind,slug)=>{
    const c=cleanImportedTitle(title,year);
    if(!c.title||c.title.length<2||/^(watchlist|movies|tv shows|profile)$/i.test(c.title)) return;
    const k=similarTitleKey(c.title)+"|"+(c.year||"")+"|"+(slug||"");
    if(seen.has(k)) return; seen.add(k);
    out.push({title:c.title,year:c.year,type:kind==="tv"?"series":"movie",
      ext:slug?{rottentomatoes:kind+"/"+slug}:null});
  };
  let m;
  const jsonRe=/"(?:title|name)":"((?:\\.|[^"\\])*)"[\s\S]{0,420}?"(?:url|vanity|slug)":"\/?(m|tv)\/([a-z0-9_]+)"/gi;
  while((m=jsonRe.exec(html))){
    let title=m[1];
    try{ title=JSON.parse('"'+title+'"'); }catch{}
    const near=html.slice(Math.max(0,m.index-250),m.index+700);
    const year=near.match(/"(?:releaseYear|year)":\s*"?(\d{4})/)?.[1]
      ||near.match(/\((\d{4})\)/)?.[1];
    push(title,year,m[2],m[3]);
  }
  const linkRe=/href="\/(m|tv)\/([a-z0-9_]+)"[^>]*>([\s\S]{0,500}?)<\/a>([\s\S]{0,180}?)(?=<a\s|$)/gi;
  while((m=linkRe.exec(html))){
    const inner=m[3];
    const title=inner.match(/alt="([^"]+)"/i)?.[1]
      ||inner.match(/<[^>]+(?:class="[^"]*(?:title|name)[^"]*")[^>]*>([\s\S]*?)<\/[^>]+>/i)?.[1]
      ||decodeHtml(inner);
    const year=(inner+" "+m[4]).match(/\b(19|20)\d{2}\b/)?.[0];
    push(title,year,m[1],m[2]);
  }
  return out;
}
function parseWatchlist(key,text){
  if(key==="anilist"||key==="mal"){
    try{ const j=JSON.parse(text); const out=[];
      if(key==="anilist"){ for(const l of j.data?.MediaListCollection?.lists||[])
        for(const e of l.entries||[]){ const m=e.media||{};
          out.push({title:m.title?.english||m.title?.romaji,year:m.seasonYear,type:"anime",ext:m.id?{anilist:m.id}:null}); } }
      else for(const d of j.data||[]) out.push({title:d.title_english||d.title,year:d.year||d.aired?.prop?.from?.year,type:"anime",ext:d.mal_id?{mal:d.mal_id}:null});
      return out.filter(x=>x.title);
    }catch{ return []; }
  }
  if(key==="letterboxd") return parseLetterboxdWatchlist(text);
  if(key==="imdb") return parseImdbWatchlist(text);
  if(key==="rottentomatoes") return parseRtWatchlist(text);
  return [];
}
function watchlistPageUrls(key,account){
  const username=String(account?.username||"").trim();
  const profileUrl=String(account?.profileUrl||"").trim();
  if(key==="letterboxd"){
    let user=username.replace(/^@+/,"");
    const fromUrl=profileUrl.match(/letterboxd\.com\/([^/?#]+)/i)?.[1];
    if(fromUrl&&!["film","films","list","lists"].includes(fromUrl.toLowerCase())) user=decodeURIComponent(fromUrl);
    user=user.replace(/[^a-z0-9_-]/gi,"");
    if(!user) return null;
    return Array.from({length:8},(_,i)=>i===0
      ?`https://letterboxd.com/${enc(user)}/watchlist/`
      :`https://letterboxd.com/${enc(user)}/watchlist/page/${i+1}/`);
  }
  if(key==="imdb"){
    let base="";
    const listId=(profileUrl+" "+username).match(/\bls\d+\b/)?.[0];
    const userId=(profileUrl+" "+username).match(/\b(?:ur\d+|p\.[a-z0-9]+)\b/i)?.[0];
    if(/imdb\.com\/list\/ls\d+/i.test(profileUrl)) base=profileUrl.split(/[?#]/)[0];
    else if(/imdb\.com\/user\/[^/]+\/watchlist/i.test(profileUrl)) base=profileUrl.split(/[?#]/)[0];
    else if(userId) base=`https://www.imdb.com/user/${userId}/watchlist/`;
    else if(listId) base=`https://www.imdb.com/list/${listId}/`;
    if(!base) return null;
    base=base.replace(/\/?$/,"/");
    return Array.from({length:8},(_,i)=>i===0?base:`${base}?page=${i+1}`);
  }
  if(key==="anilist"||key==="mal"){
    const user=username.replace(/^@+/,"")||profileUrl.match(/\/(?:user|profile)\/([^/?#]+)/i)?.[1]||"";
    return user?["api://"+key+"/"+enc(user)]:null;
  }
  if(key==="rottentomatoes"){
    if(/rottentomatoes\.com\/(profiles\/watchlist|user)\//i.test(profileUrl))
      return [profileUrl];
    if(/^[a-z0-9_-]{24,}$/i.test(username))
      return [`https://www.rottentomatoes.com/profiles/watchlist/${enc(username)}/movie`];
    return null;
  }
  return null;
}
async function fetchPublicText(url,onRoute){
  if(url.startsWith("api://")){
    const [,key,user]=url.match(/^api:\/\/(\w+)\/(.+)$/)||[];
    const ctl=new AbortController(); const timer=setTimeout(()=>ctl.abort(),15000);
    try{
      const res=key==="anilist"
        ?await fetch("https://graphql.anilist.co",{method:"POST",credentials:"omit",signal:ctl.signal,
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({query:"query($u:String){MediaListCollection(userName:$u,type:ANIME){lists{name entries{media{id title{romaji english} seasonYear format}}}}}",
              variables:{u:decodeURIComponent(user)}})})
        :await fetch("https://api.jikan.moe/v4/users/"+user+"/animelist?status=plan_to_watch",{credentials:"omit",signal:ctl.signal});
      if(!res.ok) throw new Error("HTTP "+res.status);
      return await res.text();
    }finally{ clearTimeout(timer); }
  }
  /* v41 diagnosis: the old timer was cleared as soon as headers
     arrived, so a slow/hung proxy body (a large IMDb page via
     CORS proxy) hung «جارٍ الاستيراد» with no timeout at all.
     The abort now covers headers AND body, 12s per route. */
  const routes=[url,
    "https://api.allorigins.win/raw?url="+enc(url),
    "https://api.codetabs.com/v1/proxy?quest="+enc(url),
    "https://r.jina.ai/"+url];
  let lastError=null;
  for(let r=0;r<routes.length;r++){
    try{
      if(onRoute) onRoute(r,routes.length);
      const ctl=typeof AbortController!=="undefined"?new AbortController():null;
      const timer=ctl?setTimeout(()=>ctl.abort(),12000):null;
      try{
        const res=await fetch(routes[r],{credentials:"omit",signal:ctl?.signal});
        if(!res.ok) throw new Error("HTTP "+res.status);
        const text=await res.text();
        if(!text||text.length<40) throw new Error("empty");
        if(/just a moment|attention required|captcha|are you a robot/i.test(text.slice(0,4000)))
          throw new Error("blocked");
        return text;
      }finally{ if(timer) clearTimeout(timer); }
    }catch(e){ lastError=e; }
  }
  throw lastError||new Error("fetch failed");
}
function mergeImportedWatchlist(key,titles){
  const svc=svcByKey(key);
  let added=0,duplicates=0;
  const seenImport=new Set();
  for(const item of titles){
    const title=String(item.title||"").trim();
    if(!title) continue;
    const year=item.year?Number(item.year):null;
    const importKey=similarTitleKey(title)+"|"+(year||"");
    if(seenImport.has(importKey)){ duplicates++; continue; }
    seenImport.add(importKey);
    if(isRemovedTitle(title,year)){ duplicates++; continue; } /* removed stays removed */
    const existing=findMovie(title,year,item); /* v128: identity incl. original/AKA/IMDb id */
    if(existing){
      duplicates++;
      /* v141: watchlist import must never leave a watched-registry
         title as «want» (stale-overwrite residue) */
      if(existing.status!=="watched"&&isWatchedTitle(title,year,item)){ existing.status="watched"; rememberWatched(title,year,item.type||existing.type); }
      if(year&&!existing.year) existing.year=year;
      if(item.poster&&!existing.poster) existing.poster=item.poster;
      if(item.genres?.length&&!(existing.genres||[]).length) existing.genres=item.genres;
      if(item.imdb!=null&&existing.imdb==null) existing.imdb=item.imdb;
      if(item.releaseDate) existing.releaseDate=item.releaseDate;
      if(item.stage) existing.stage=item.stage;
      if(item.ext) existing.ext={...(existing.ext||{}),...item.ext};
      if(item.originalTitle&&!existing.originalTitle) existing.originalTitle=item.originalTitle;
      existing.sources=[...new Set([...(existing.sources||[]),key])];
      if(!existing.source) existing.source=svc?.name||key;
      continue;
    }
    /* v104: a title already watched/rated/check-in (watchedSet,
       diary, rating) must never re-enter as «want» via watchlist
       import — that resurrected it in «من قائمة مشاهدتك». */
    const alreadyWatched=isWatchedTitle(title,year,item);
    if(alreadyWatched) rememberWatched(title,year,item.type||"movie");
    state.movies.push({id:Date.now()+Math.random(),title,year,type:item.type||"movie",
      status:alreadyWatched?"watched":"want",rating:null,fav:false,note:"",ext:item.ext||null,
      poster:item.poster||null,genres:item.genres||[],imdb:item.imdb??null,releaseDate:item.releaseDate||null,stage:item.stage||null,
      originalTitle:item.originalTitle||null,source:svc?.name||key,sources:[key],importedAt:new Date().toISOString()});
    added++;
  }
  commitSave(); purgeExcludedCards();
  return {added,duplicates};
}
/* v53: linked IMDb feeds diary + calendar (Ahmad 16:34).
   Ratings -> watched + rating + diary entry on rated date.
   Watchlist future releaseDate -> calendarItems via releaseDate. */
/* v147: an explicit «لم أشاهده» in MMZ outranks platform evidence
   on re-import — auto-refresh must never resurrect it. */
const isExplicitUnwatched=(title,year)=>(state.unwatchedTitles||[])
  .some(u=>u.src&&_regSame(u,{title,year:year||null}));
function mergeImportedRatings(items){
  let added=0,merged=0,diaryAdded=0;
  for(const item of items){
    const title=String(item.title||"").trim(); if(!title) continue;
    const year=item.year?Number(item.year):null;
    if(isExplicitUnwatched(title,year)){ merged++; continue; }
    let m=findMovie(title,year,item);
    if(!m&&isRemovedTitle(title,year)){ rememberWatched(title,year,item.type||"movie"); merged++; continue; }
    if(!m){ m={id:Date.now()+Math.random(),title,year,type:item.type||"movie",status:"watched",
      rating:item.userRating??null,fav:false,note:"",ext:item.ext||null,poster:item.poster||null,
      genres:item.genres||[],imdb:item.imdb??null,releaseDate:item.releaseDate||null,stage:item.stage||null,
      originalTitle:item.originalTitle||null,source:"IMDb",sources:["imdb"],importedAt:new Date().toISOString()}; state.movies.push(m); added++; }
    else{ merged++; m.status="watched"; if(item.userRating!=null) m.rating=item.userRating;
      if(item.poster&&!m.poster) m.poster=item.poster;
      if(item.genres?.length&&!(m.genres||[]).length) m.genres=item.genres;
      if(item.imdb!=null&&m.imdb==null) m.imdb=item.imdb;
      if(item.releaseDate) m.releaseDate=item.releaseDate;
      if(item.stage) m.stage=item.stage;
      if(item.ext) m.ext={...(m.ext||{}),...item.ext};
      if(item.originalTitle&&!m.originalTitle) m.originalTitle=item.originalTitle;
      m.sources=[...new Set([...(m.sources||[]),"imdb"])]; }
    rememberWatched(title,year,m.type);
    const date=item.ratedDate?new Date(item.ratedDate):null;
    if(date&&!isNaN(date)&&!state.diary.some(d=>similarTitleKey(d.title)===similarTitleKey(title)&&String(d.date||d.at||"").slice(0,10)===date.toISOString().slice(0,10))){
      state.diary.push({id:Date.now()+Math.random(),movieId:m.id,title,year,type:m.type,
        date:date.toISOString(),rating:item.userRating??null,rewatch:false,note:"",source:"IMDb"});
      diaryAdded++;
    }
  }
  state.diary.sort((a,b)=>b.date.localeCompare(a.date));
  commitSave(); purgeExcludedCards(); return {added,merged,diaryAdded};
}
/* v98 (Ahmad 21:16-21:22): watched on the platform itself — IMDb
   check-ins (CHECK_INS), Letterboxd films, AniList completed,
   MyAnimeList completed — must mark watched here too, not only
   rated titles. No diary entry: the watch date is unknown, and a
   fake today-date would lie. */
function mergeImportedWatched(items,sourceName){
  let added=0,merged=0;
  for(const item of items||[]){
    const title=String(item.title||"").trim(); if(!title) continue;
    const year=item.year?Number(item.year):null;
    if(isExplicitUnwatched(title,year)){ merged++; continue; }
    let m=findMovie(title,year,item);
    if(!m&&isRemovedTitle(title,year)){ rememberWatched(title,year,item.type||"movie"); merged++; continue; }
    if(!m){ m={id:Date.now()+Math.random(),title,year,type:item.type||"movie",status:"watched",
      rating:item.userRating??null,fav:false,note:"",ext:item.ext||null,poster:item.poster||null,
      genres:item.genres||[],imdb:item.imdb??null,releaseDate:item.releaseDate||null,stage:item.stage||null,
      originalTitle:item.originalTitle||null,source:sourceName,sources:[sourceName.toLowerCase()],importedAt:new Date().toISOString()};
      state.movies.push(m); added++; }
    else{ merged++; if(m.status!=="watched") m.status="watched";
      if(item.userRating!=null&&m.rating==null) m.rating=item.userRating;
      if(item.poster&&!m.poster) m.poster=item.poster;
      if(item.ext) m.ext={...(m.ext||{}),...item.ext};
      if(item.originalTitle&&!m.originalTitle) m.originalTitle=item.originalTitle; }
    rememberWatched(title,year,m.type);
  }
  if(added||merged){ commitSave(); purgeExcludedCards(); }
  return {added,merged};
}
async function fetchPlatformWatched(key,account){
  const base=proxyBase(); if(!base||!account) return null;
  let url=null;
  if(key==="imdb"){ const w=proxyImportUrl("imdb",account);
    if(!w||w.includes("/list?")) return null; url=w.replace("/watchlist?","/watched?"); }
  else if(key==="letterboxd"){ const w=proxyImportUrl("letterboxd",account); if(!w) return null; url=w+"&kind=watched"; }
  else if(key==="anilist"||key==="mal"){ const w=proxyImportUrl(key,account); if(!w) return null; url=w+"&kind=watched"; }
  else return null;
  const j=await fetchProxyJson(url,25000,{attempts:1,race:true});
  return (j.items||[]).map(it=>({title:it.title,year:it.year||null,
    type:/tv|series|episode/i.test(it.type||"")?"series":(it.type==="anime"?"anime":"movie"),
    poster:it.poster||null,genres:it.genres||[],imdb:it.imdbRating??it.imdb??null,
    releaseDate:it.releaseDate||null,stage:it.stage||null,
    userRating:it.userRating??null,ext:it.ext||(it.imdbId?{imdb:it.imdbId}:null),originalTitle:it.originalTitle||null})).filter(x=>x.title);
}
async function fetchImdbRatings(account){
  const watchUrl=proxyImportUrl("imdb",account);
  if(!watchUrl||watchUrl.includes("/list?")) return null;
  const url=watchUrl.replace("/watchlist?","/ratings?");
  const j=await fetchProxyJson(url,25000,{attempts:1,race:true});
  return (j.items||[]).map(it=>({title:it.title,year:it.year||null,
    type:/tv|series|episode/i.test(it.type||"")?"series":"movie",
    poster:it.poster||null,genres:it.genres||[],imdb:it.imdbRating??null,
    releaseDate:it.releaseDate||null,stage:it.stage||null,userRating:it.userRating??null,ratedDate:it.ratedDate||null,
    ext:it.imdbId?{imdb:it.imdbId}:null,originalTitle:it.originalTitle||null})).filter(x=>x.title);
}

/* v160 (Ahmad 13:51, Pluto/Paprika STILL recommended): the auto
   platform refresh could fail SILENTLY forever — (1) an IMDb link
   holding only a username (no p./ur) built no import URL, fetched
   nothing, and never told him; (2) an empty-but-ok response (wrong
   identity/private list/parse miss) was stamped success for 6h;
   (3) a thrown fetch was swallowed with no word. Now: unusable
   identity and failure/empty-suspect say so once per version,
   burn no success stamp, and pull-to-refresh forces a retry.
   Evidence landing purges rec cards in the same session. */
let platformRefreshRunning=false;
async function refreshPlatformWatched(force){
  if(platformRefreshRunning||!navigator.onLine) return;
  platformRefreshRunning=true;
  try{
    const stamps=store.get("platform-refresh-v160",{})||{};
    const now=Date.now(); let changed=false, stampDirty=false;
    const watchedKeys=()=>new Set([...state.movies.filter(m=>m.status==="watched"||m.rating)
      .map(m=>titleKey(m.title)+"|"+(m.year||"")),
      ...(state.watchedRegistry||[]).map(e=>"reg|"+titleKey(e.title)+"|"+(e.year||""))]);
    const noticeOnce=(key,msg)=>{
      if(store.get("platform-notice-v160-"+key,false)) return;
      store.set("platform-notice-v160-"+key,true);
      setTimeout(()=>notify(msg,{label:"افتح حساباتي",run:()=>openDrawer("accounts","accounts")}),1200); };
    for(const key of ["imdb","letterboxd","anilist","mal"]){
      const acct=state.accounts[key];
      const svcName=svcByKey(key)?.name||key;
      if(!acct||(!acct.username&&!acct.profileUrl)){
        if(linkEvidence(key))
          noticeOnce(key,`حساب ${svcName} كان مرتبطًا لكن رابط ملفك ضاع من الجهاز — الصقه مرة واحدة من بلاطة ${svcName} بالأعلى وسنستورد ما شاهدته وقيّمته فورًا ولن يضيع مجددًا 🔗`);
        continue;
      }
      const importUrl=proxyImportUrl(key,acct);
      if(!importUrl||importUrl.includes("/list?")){
        noticeOnce(key,key==="imdb"
          ?"ربط IMDb ناقص: اسم المستخدم وحده لا يكفي لجلب ما شاهدته — الصق رابط ملفك الكامل (فيه p. أو ur) من بلاطة IMDb بالأعلى مرة واحدة، وسيُستورد ما شاهدته وقيّمته فورًا ولن يُرشَّح لك مجددًا 🔗"
          :`ربط ${svcName} ناقص ولا يمكن جلب ما شاهدته منه — راجعه من بلاطة ${svcName} بالأعلى.`);
        continue; /* no stamp burned: fixing the link retries at once */
      }
      const st=stamps[key]||{};
      if(!force&&now-(st.okAt||0)<6*3600*1000) continue;
      if(now-(st.tryAt||0)<(force?2:10)*60*1000) continue;
      stamps[key]={...st,tryAt:now}; stampDirty=true;
      const before=watchedKeys();
      let fetched=0,totalItems=0;
      const jobs=[fetchPlatformWatched(key,acct).then(w=>{
        if(w){ fetched++; totalItems+=w.length;
          if(w.length) mergeImportedWatched(w,svcName); } }).catch(()=>{})];
      if(key==="imdb") jobs.push(fetchImdbRatings(acct).then(items=>{
        if(items){ fetched++; totalItems+=items.length;
          if(items.length) mergeImportedRatings(items); } }).catch(()=>{}));
      await Promise.allSettled(jobs);
      /* empty while this account demonstrably imported before =
         suspect (private/wrong identity), never a 6h success */
      const priorEvidence=["done","partial","ok"].includes(state.watchlistImports?.[key]?.status)
        ||(state.movies||[]).some(m=>(m.sources||[]).includes(key)||String(m.source||"").toLowerCase()===key)
        ||(state.diary||[]).some(d=>String(d.source||"").toLowerCase()===key);
      if(fetched&&!(totalItems===0&&priorEvidence)){
        stamps[key]={tryAt:now,okAt:Date.now()}; stampDirty=true;
      }else{
        noticeOnce(key+"-fail",`تعذّر تحديث ما شاهدته من ${svcName} الآن — سنعيد المحاولة تلقائيًا، واسحب الشاشة لأسفل للتحديث فورًا.`);
      }
      const after=watchedKeys();
      if([...after].some(k=>!before.has(k))) changed=true;
    }
    if(stampDirty) store.set("platform-refresh-v160",stamps);
    if(changed){ harvestKnown();
      state.recs=(state.recs||[]).filter(r=>!isExcludedTitle(r.title,r.year,r.type,r));
      commitSave(); purgeExcludedCards(); backgroundRender();
      notify("حُدِّث ما شاهدته من حساباتك المرتبطة ✓ ولن يُرشَّح لك مجددًا"); }
  }catch{}finally{ platformRefreshRunning=false; }
}
const watchlistImporting=new Set();
async function importWatchlist(key){
  const svc=svcByKey(key);
  if(!svc||watchlistImporting.has(key)) return null;
  /* v50: Ahmad typed p... link but import used old saved username
     and fell to direct WAF fetch. Always take current form fields
     (profileUrl first) and persist before importing. */
  const form=document.querySelector(`[data-acct-form="${key}"]`);
  if(form&&(form.profileUrl?.value.trim()||form.username?.value.trim())){
    state.accounts[key]={username:form.username?.value.trim()||state.accounts[key]?.username||"",
      profileUrl:form.profileUrl?.value.trim()||state.accounts[key]?.profileUrl||"",
      at:new Date().toISOString()}; save();
  }
  const account=state.accounts[key];
  if(!account) return null;
  const urls=key==="imdb"?null:watchlistPageUrls(key,account); // IMDb: proxy only, never direct
  const viaProxy=proxyImportUrl(key,account);
  const setStatus=(status,msg,extra={})=>{
    state.watchlistImports={...state.watchlistImports,
      [key]:{status,msg,at:new Date().toISOString(),...extra}};
    save(); render();
  };
  const fail=msg=>{ setStatus("error",msg); notify(msg);
    return {added:0,duplicates:0,error:msg}; };
  if(!urls&&!viaProxy)
    return fail(key==="imdb"
      ?"لاستيراد IMDb الصق رابط ملفك الكامل (فيه p. أو ur) في خانة «الصق رابط ملف IMDb هنا» ثم اضغط «استورد قائمة مشاهدتي» — اسم المستخدم وحده لا يكفي. لم يُستورد شيء."
      :key==="tmdb"
      ?"لاستيراد TMDB الصق رابط قائمة TMDB عامة (themoviedb.org/list/…) — قائمة حسابك نفسها تحتاج جلستك هناك. لم يُستورد شيء."
      :key==="trakt"&&!proxyBase()
      ?"استيراد Trakt يعمل عبر خادم MMZ الوسيط — الصق رابط الخادم في «حساباتي» أولًا. لم يُستورد شيء."
      :key==="rottentomatoes"
      ?"تعذّر جلب قائمة Rotten Tomatoes من اسم المستخدم وحده — الصق رابط ملفك أو قائمتك العامة في حقل رابط الملف الشخصي، أو استخدم استيراد CSV. لم يُستورد شيء."
      :`تعذّر تحديد رابط قائمة ${svc.name} العامة من بيانات الربط — الصق رابط ملفك الشخصي، أو استخدم استيراد CSV. لم يُستورد شيء.`);
  watchlistImporting.add(key);
  const started=Date.now(), DEADLINE=90000; // never hang past 90s total
  let found=0, added=0, duplicates=0, partial=false, timedOut=false;
  const progress=(page,route)=>setStatus("loading",
    `جارٍ الاستيراد من ${svc.name}… صفحة ${page} من ${urls?.length||1}${route?` (محاولة ${route+1})`:""} — وُجد ${found} عنوانًا حتى الآن، أُضيف ${added} وحُذف ${duplicates} مكررًا.`,
    {found,added,duplicates,page,pages:urls?.length||1});
  if(viaProxy) setStatus("loading",
    key==="imdb"
      ?"جارٍ الاستيراد عبر خادم MMZ… نحوّل رابط ملفك (p./ur) ونجلب قائمتك العامة، لحظات."
      :`جارٍ الاستيراد من ${svc.name} عبر خادم MMZ… لحظات.`,{via:"proxy"});
  else progress(1,0);
  notify(`جارٍ جلب قائمة مشاهدتك العامة من ${svc.name}…`);
  if(viaProxy){
    try{
      const got=await fetchProxyImport(key,account);
      if(got){
        const m=mergeImportedWatchlist(key,got.items);
        let extra="";
        const future=got.items.filter(x=>x.releaseDate&&x.releaseDate>=new Date().toISOString().slice(0,10)).length;
        if(future) extra+=` و${future} إصدار قادم في «تقويمي».`;
        let ratings=null;
        if(key==="imdb"){
          setStatus("loading","استُوردت قائمة المشاهدة ✓ جارٍ جلب تقييماتك من IMDb ليومياتك…",{via:"proxy"});
          try{ const rItems=await fetchImdbRatings(account);
            if(rItems?.length){ ratings=mergeImportedRatings(rItems);
              extra+=` وتقييماتك: ${rItems.length} عنوانًا شاهدته (${ratings.diaryAdded} يومية جديدة بتاريخ تقييمك).`; }
          }catch(e){ extra+=` تعذّر جلب التقييمات آليًا (${e?.message||"خطأ"}) — اجعلها عامة أو استخدم CSV لليوميات.`; }
        }
        if(["imdb","letterboxd","anilist","mal"].includes(key)){
          try{ const wItems=await fetchPlatformWatched(key,account);
            if(wItems?.length){ const wm=mergeImportedWatched(wItems,svc.name);
              extra+=` وما شاهدته على ${svc.name}: ${wItems.length} عنوانًا معلّمًا «شاهدته» هنا (${wm.added} جديد) ولن يُرشَّح لك.`; }
          }catch(e){ /* watched fetch is best-effort; watchlist import already succeeded */ }
        }
        const msg=`أُضيف ${m.added} عنوانًا من ${svc.name} عبر خادم MMZ (من ${got.items.length} وُجد)، وحُذف ${m.duplicates} مكررًا.${extra}`;
        setStatus("done",msg,{added:m.added,duplicates:m.duplicates,found:got.items.length,via:"proxy",ratings,future});
        notify(msg); watchlistImporting.delete(key);
        return {added:m.added,duplicates:m.duplicates,found:got.items.length,via:"proxy",ratings,future};
      }
    }catch(e){
      /* IMDb direct fetch is WAF-blocked (202) and hangs through
         page fallbacks — never fall through for IMDb; fail clear. */
      if(!urls||key==="imdb"){ watchlistImporting.delete(key);
        return fail(`تعذّر الاستيراد من ${svc.name} عبر الخادم: ${e?.name==="AbortError"?"انتهت المهلة":e?.message||"خطأ"}. تأكد أن رابط ملفك كامل (p. أو ur) وقائمتك عامة، أو استخدم CSV. لم يُستورد شيء هذه المرة.`); }
      notify(`تعذّر الجلب عبر الخادم (${e?.message||"خطأ"}) — نجرب الجلب المباشر الآن…`);
    }
  }
  try{
    const seenPages=new Set();
    for(let i=0;i<urls.length;i++){
      if(Date.now()-started>DEADLINE){ timedOut=true; partial=found>0; break; }
      let text;
      try{ text=await fetchPublicText(urls[i],r=>progress(i+1,r)); }
      catch(e){
        if(i===0&&!found) throw e;
        partial=true; break;
      }
      const items=parseWatchlist(key,text);
      if(!items.length){
        if(i===0&&!found) throw new Error("no titles parsed");
        break;
      }
      const freshItems=[];
      for(const item of items){
        const k=similarTitleKey(item.title)+"|"+(item.year||"");
        if(!seenPages.has(k)){ seenPages.add(k); freshItems.push(item); }
      }
      if(!freshItems.length) break;
      found+=freshItems.length;
      /* merge + save THIS page now: whatever arrived survives a
         later timeout/close — partial import is real, not lost. */
      const m=mergeImportedWatchlist(key,freshItems);
      added+=m.added; duplicates+=m.duplicates;
      progress(i+1,0);
    }
    if(!found) throw new Error("no titles parsed");
    const msg=timedOut
      ?`انتهت مهلة الاستيراد (٩٠ ثانية) — حُفظ ما وصل: أُضيف ${added} عنوانًا من ${svc.name} من ${found} وُجد، وحُذف ${duplicates} مكررًا. أعد الاستيراد لإكمال الباقي دون تكرار، أو استخدم CSV.`
      :`أُضيف ${added} عنوانًا من ${svc.name} (من ${found} وُجد)، وحُذف ${duplicates} مكررًا${partial?" — استيراد جزئي لأن صفحة لاحقة حُظرت أو تعذّر جلبها؛ أعد الاستيراد لإكمال الباقي":""}.`;
    setStatus(partial||timedOut?"partial":"done",msg,{added,duplicates,found,partial:partial||timedOut});
    notify(msg);
    return {added,duplicates,found,partial:partial||timedOut};
  }catch(e){
    const why=e?.name==="AbortError"?"انتهت مهلة الجلب (الخادم/الوسيط بطيء جدًا)"
      :/blocked/.test(e?.message||"")?"حظر الخدمة الجلب من موقع ثابت"
      :"قد تكون القائمة خاصة أو حظر المتصفح/الخدمة الجلب";
    return fail(`تعذّر جلب قائمة ${svc.name}: ${why}. اجعل القائمة عامة ثم أعد الاستيراد، أو استخدم استيراد CSV. لم يُستورد شيء هذه المرة.`);
  }finally{
    watchlistImporting.delete(key);
  }
}
function csvImportHtml(){
  const pv=state.csvPreview;
  return `<div class="sync-row" style="margin-top:12px">
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b class="io-title">${ICON_IMPORT}<span>استيراد وتصدير CSV</span></b><span class="dim" style="font-size:12px;display:inline-flex;align-items:center;gap:6px">من <bdi dir="ltr">IMDb</bdi> أو <bdi dir="ltr">Letterboxd</bdi></span></div>
    <p class="dim" style="margin:4px 0">استورد تقييماتك أو قائمة مشاهدتك من حسابك (معاينة أولًا ثم دمج دون تكرار)، أو صدّر قائمتك من MMZ ملف CSV للمشاركة والنقل — ويمكن إعادة استيراده هنا.</p>
    <div class="row">
      <button type="button" class="btn btn-accent io-btn" id="exportCsvBtn">${ICON_EXPORT}<span>صدّر قائمتي CSV</span></button>
      <label class="btn io-btn" style="cursor:pointer">${ICON_IMPORT}<span>اختر ملف CSV</span>
        <input type="file" id="csvFile" accept=".csv,text/csv" hidden aria-label="استيراد CSV"></label>
    </div>
    ${pv?`<p class="notice" role="status">معاينة: ${pv.total} عنوان — ${pv.newCount} جديد، ${pv.mergeCount} سيُدمج مع موجود.
      <span dir="ltr">${esc(pv.sample)}</span></p>
      <div class="row"><button type="button" class="btn btn-accent" id="csvConfirm">ادمج الآن ✓</button>
      <button type="button" class="btn" id="csvCancel">إلغاء</button></div>`:""}
  </div>`;
}

/* v101: wire() runs again as each boot section lands; listeners on
   elements that persist across those calls must bind only once. */
const wireOnce=(el,ev,fn,opts)=>{ if(!el) return; const k="wired_"+ev;
  if(el.dataset[k]) return; el.dataset[k]="1"; el.addEventListener(ev,fn,opts); };
function wire(root=document){ /* v106: scoped wiring — refreshing one section never rescans #app */
  /* v165 compatibility: action-row symmetry used CSS :has() only
     (Safari <15.4 / Chrome <105 / old WebView got wrong columns).
     Tag each row with its button count; CSS fallback mirrors :has. */
  try{ const scope=root.querySelectorAll?root:document;
    scope.querySelectorAll(".pactions,.mini-actions,.lib-actions,.filters").forEach(el=>{
      const n=[...el.children].filter(c=>c.tagName==="BUTTON"||c.tagName==="A").length;
      el.classList.remove("act-count-1","act-count-2","act-count-3","act-count-4","act-count-5","act-count-6","act-count-8");
      if(n) el.classList.add("act-count-"+n); });
  }catch{}
  /* v63 pagination: sentinel auto-loads the next 60 on scroll;
     the button inside is the no-observer fallback. */
  const grow=key=>{
    /* v107 light: stats «عرض المزيد» appends only the next 30 cards
       instead of rebuilding the whole list (60+ heavy cards). */
    if(key==="stats"&&state.statsList){
      const prev=state.pageLimits.stats||PAGE_SIZE;
      state.pageLimits.stats=prev+PAGE_SIZE;
      const sl=state.statsList, all=statsListItems(sl.kind,sl.key);
      const q=(sl.query||"").trim().toLowerCase();
      const list=q?all.filter(m=>m.title.toLowerCase().includes(q)||String(m.originalTitle||"").toLowerCase().includes(q)):all;
      const ul=document.querySelector("#statsList .lib-grid");
      if(ul){
        const tmp=document.createElement("ul");
        tmp.innerHTML=list.slice(prev,state.pageLimits.stats).map(m=>listIsRows()?condensedRow(m,"library"):libraryCard(m)).join("");
        wire(tmp); [...tmp.children].forEach(li=>ul.appendChild(li));
        const lm=document.querySelector('#statsList [data-load-more="stats"]')?.closest(".load-more");
        if(lm){ const shown=Math.min(state.pageLimits.stats,list.length);
          if(shown>=list.length) lm.remove();
          else { lm.outerHTML=loadMoreHtml("stats",shown,list.length);
            const nl=document.querySelector('#statsList [data-load-more="stats"]');
            if(nl){ nl.onclick=()=>grow("stats");
              const sen=nl.closest("[data-load-sentinel]");
              if(sen&&window.__mmzPageObserver) window.__mmzPageObserver.observe(sen); } } }
        idleLater(()=>loadPosters(),400);
        return;
      }
    }
    /* v116 (Ahmad 00:49 scroll bounce): growing the library used
       to REBUILD the whole section mid-scroll — height collapse,
       scroll clamped up, posters re-laid out. Append only the
       next 30 cards; existing DOM/scroll/posters untouched. */
    if(key==="library"){
      const prev=state.pageLimits.library||PAGE_SIZE;
      const list=libraryList();
      state.pageLimits.library=prev+PAGE_SIZE;
      const ul=document.querySelector("#library .lib-grid");
      if(ul){
        const tmp=document.createElement("ul");
        tmp.innerHTML=list.slice(prev,state.pageLimits.library).map(m=>listIsRows()?condensedRow(m,"library"):libraryCard(m)).join("");
        wire(tmp); [...tmp.children].forEach(li=>ul.appendChild(li));
        const head=document.querySelector("#library h2 + span, #library .dim");
        const lm=document.querySelector('#library [data-load-more="library"]')?.closest(".load-more");
        if(lm){ const shown=Math.min(state.pageLimits.library,list.length);
          if(shown>=list.length) lm.remove();
          else { lm.outerHTML=loadMoreHtml("library",shown,list.length);
            const nl=document.querySelector('#library [data-load-more="library"]');
            if(nl){ nl.onclick=()=>grow("library");
              const sen=nl.closest("[data-load-sentinel]");
              if(sen&&window.__mmzPageObserver) window.__mmzPageObserver.observe(sen); } } }
        idleLater(()=>loadPosters(),400);
        return;
      }
    }
    /* v163: «عرض الكل» grows by appending only — existing cards,
       posters and the side scroll are never rebuilt mid-scroll. */
    if(key==="viewAll"&&state.viewAll){
      const prev=state.pageLimits.viewAll||PAGE_SIZE;
      const {data,items}=viewAllList();
      state.pageLimits.viewAll=prev+PAGE_SIZE;
      const ul=document.querySelector("#viewAllGrid");
      if(ul){
        const tmp=document.createElement("ul");
        tmp.innerHTML=items.slice(prev,state.pageLimits.viewAll)
          .map(x=>viewAllCard(x,data)).join("");
        wire(tmp); [...tmp.children].forEach(li=>ul.appendChild(li));
        purgeExcludedCards(ul);
        const lm=document.querySelector('#viewAllSection .load-more');
        if(lm){ const shown=Math.min(state.pageLimits.viewAll,items.length);
          const html=viewAllMoreHtml(shown,items.length,data.endless);
          if(!html) lm.remove();
          else { lm.outerHTML=html;
            const nl=document.querySelector('#viewAllSection [data-load-more="viewAll"]');
            if(nl){ nl.onclick=()=>grow("viewAll");
              const sen=nl.closest("[data-load-sentinel]");
              if(sen&&window.__mmzPageObserver) window.__mmzPageObserver.observe(sen); }
            } }
        const head=document.querySelector("#viewAllSection .sec-head b");
        if(head&&data.endless) head.textContent=
          Math.min(state.pageLimits.viewAll,items.length)+" من "+items.length+" عنوانًا";
        idleLater(()=>loadPosters(),400);
        return;
      }
    }
    state.pageLimits[key]=(state.pageLimits[key]||PAGE_SIZE)+PAGE_SIZE;
    /* v107: growing a side-page list refreshes ONLY that section and
       keeps the side scroll exactly where the user stands. */
    const map={library:["library",librarySection],watched:["watched",watchedSection],
      diary:["diary",diarySection],calendar:["calendar",calendarSection],
      stats:["statsList",statsListSection]};
    const side=$("#sideViewBody"), sideScroll=side?side.scrollTop:0;
    if(map[key]) refreshSectionById(map[key][0],map[key][1]);
    else if(state.view) openView(state.view,state.viewOpener);
    else scheduleRender();
    const side2=$("#sideViewBody");
    if(side2&&sideScroll&&Math.abs(side2.scrollTop-sideScroll)>1) side2.scrollTop=sideScroll; };
  root.querySelectorAll("[data-load-more]").forEach(b=>b.onclick=()=>grow(b.dataset.loadMore));
  if(root===document&&window.__mmzPageObserver) window.__mmzPageObserver.disconnect();
  if("IntersectionObserver" in window){
    if(root===document||!window.__mmzPageObserver)
      window.__mmzPageObserver=new IntersectionObserver(es=>{
        es.forEach(e=>{ if(e.isIntersecting){ window.__mmzPageObserver.unobserve(e.target);
          grow(e.target.dataset.loadSentinel); } });
      },{rootMargin:"600px"});
    root.querySelectorAll("[data-load-sentinel]").forEach(el=>window.__mmzPageObserver.observe(el));
  }
  /* Anchors: smooth to section under sticky bar, no jump/reload. */
  root.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{
    const id=a.getAttribute("href").slice(1); if(!id) return;
    const t=document.getElementById(id); if(!t) return;
    e.preventDefault(); t.scrollIntoView({behavior:"smooth",block:"start"});
  });
  const rp=$("#randomPickBtn");
  if(rp) rp.onclick=async()=>{
    /* v141 (Ahmad dice test): Catch-22 opened with NO poster and
       «النبذة غير متاحة». The dice pool was want+recs with no
       completeness check. Now: only a COMPLETE title opens —
       poster + Arabic synopsis + ratings (IMDb+RT, LB when it
       exists) — preferring already-complete candidates, fetching
       the missing pieces BEFORE opening for the rest, and falling
       back to complete strong recommendations rather than ever
       opening an incomplete page. */
    if(rp.dataset.rolling) return;
    const want=state.movies.filter(m=>m.status==="want"&&!isWatchedTitle(m.title,m.year,m)&&isReleasedTitle(m.title,m.year,m))
      .map(m=>({title:m.title,year:m.year,type:m.type,own:true}));
    const recs=recommendForMood().slice(0,24).map(r=>({title:r.title,year:r.year,type:r.type}));
    const seen=new Set(); let pool=[];
    for(const x of [...want,...recs]){
      const k=titleKey(x.title); if(!x.title||seen.has(k)) continue; seen.add(k);
      if(x.title===window.__mmzLastPick) continue;
      if(!x.own&&isExcludedTitle(x.title,x.year,x.type,x)) continue;
      if(isWatchedTitle(x.title,x.year,x)) continue;
      if(!isReleasedTitle(x.title,x.year)) continue;
      pool.push(x);
    }
    if(!pool.length){ notify("أضف عنوانًا أولًا وسأختار لك منه 🎲"); return; }
    const complete=x=>{
      const lib=findMovie(x.title,x.year,x);
      const r=mergedRatings(x.title,x.year,lib);
      return !!(posterFor(x.title,lib)&&cardSynopsisText(x.title,x.year,x.type)
        &&r.imdb!=null&&r.rt!=null);
    };
    const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
    pool=shuffle(pool);
    rp.dataset.rolling="1"; rp.classList.add("rolling");
    try{
      let pick=pool.find(complete);
      if(!pick){
        /* fetch-before-open for a few shuffled candidates */
        for(const x of pool.slice(0,6)){
          const lib=findMovie(x.title,x.year,x);
          await Promise.allSettled([
            posterFor(x.title,lib)?Promise.resolve():fetchPoster(x.title,x.year,x.type),
            cardSynopsisText(x.title,x.year,x.type)?Promise.resolve()
              :fetchTitleInfo({title:x.title,year:x.year,type:x.type,originalTitle:lib?.originalTitle,ext:lib?.ext},{forceSynopsis:true,noTrailer:true}),
            (mergedRatings(x.title,x.year,lib).imdb!=null&&mergedRatings(x.title,x.year,lib).rt!=null)
              ?Promise.resolve():fetchRatingsFor(x.title,x.year,x.type),
          ]);
          if(complete(x)){ pick=x; break; }
        }
      }
      if(!pick){
        /* complete strong fallback — never an incomplete page */
        const strong=shuffle(CATALOG.map(([t,y,ty])=>({title:t,year:y,type:ty}))
          .filter(x=>x.title!==window.__mmzLastPick&&!isExcludedTitle(x.title,x.year,x.type,x)
            &&isReleasedTitle(x.title,x.year)));
        pick=strong.find(complete);
      }
      if(!pick){ notify("تعذّر تجهيز عنوان كامل الآن — تحقق من الاتصال وحاول مجددًا 🎲"); return; }
      window.__mmzLastPick=pick.title;
      openTitleDetail(pick.title,pick.year,pick.type);
    }finally{ delete rp.dataset.rolling; rp.classList.remove("rolling"); }
  };
  const topHome=$("#topHomeBtn"); if(topHome) topHome.onclick=()=>window.scrollTo({top:0,behavior:"smooth"});
  const toTop=$("#toTopBtn");
  if(toTop){
    toTop.onclick=()=>{ hideToTop();
      const body=$("#sideViewBody");
      if(state.view&&body) body.scrollTo({top:0,behavior:"smooth"});
      else window.scrollTo({top:0,behavior:"smooth"}); };
  }
  /* v26 onboarding */
  const onbNext=()=>{ const n=$("#onbName"); if(n&&n.value.trim()){ state.profileName=n.value.trim().slice(0,40); }
    if(state.onboardStep>=4){ finishOnboarding(); return; } state.onboardStep++; save(); render(); };
  root.querySelectorAll("[data-onb-next]").forEach(b=>b.onclick=onbNext);
  root.querySelectorAll("[data-onb-skip-step]").forEach(b=>b.onclick=()=>{ state.onboardStep=Math.min(4,(state.onboardStep||0)+1); render(); });
  root.querySelectorAll("[data-onb-back]").forEach(b=>b.onclick=()=>{ state.onboardStep=Math.max(0,(state.onboardStep||0)-1); render(); });
  root.querySelectorAll("[data-onb-skip-all]").forEach(b=>b.onclick=()=>finishOnboarding("تم تخطي الإعداد — يمكنك ربط حساباتك واختيار ذوقك في أي وقت من الإعدادات."));
  root.querySelectorAll("[data-onb-done]").forEach(b=>b.onclick=()=>finishOnboarding());
  root.querySelectorAll("[data-onb-genre]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.onbGenre, gp=state.genrePrefs;
    gp.liked=gp.liked.includes(k)?gp.liked.filter(x=>x!==k):[...gp.liked,k];
    gp.disliked=gp.disliked.filter(x=>x!==k);
    paintGenreChip(b,k); saveKeys({"genre-prefs":gp}); markRecsDirty(); });
  root.querySelectorAll("[data-onb-fav]").forEach(b=>b.onclick=()=>{
    const t=b.dataset.onbFav;
    if(state.onboardFavs.includes(t)){
      state.onboardFavs=state.onboardFavs.filter(x=>x!==t);
      state.movies=state.movies.filter(m=>!(m.title===t&&m.fav&&!m.rating&&m.source==="onboarding"));
      forgetWatched(t,Number(b.dataset.onbYear)||null);
    }else{
      state.onboardFavs.push(t);
      if(!state.movies.some(m=>m.title.toLowerCase()===t.toLowerCase())){
        const m={id:Date.now()+Math.random(),title:t,year:Number(b.dataset.onbYear)||null,type:b.dataset.onbType,status:"watched",rating:null,fav:true,note:"",ext:null,source:"onboarding",watchedAt:new Date().toISOString()};
        state.movies.unshift(m); rememberWatched(t,m.year,m.type); queueSync(m,"watched");
      }
    }
    save(); render(); });
  root.querySelectorAll("[data-onb-link]").forEach(b=>b.onclick=()=>{
    const key=b.dataset.onbLink, input=document.querySelector(`[data-onb-acct="${key}"]`);
    const v=(input?.value||"").trim();
    if(!v){ notify("اكتب اسم المستخدم أو رابط الملف أولًا، أو تخطَّ هذه الخطوة."); return; }
    const isUrl=/^https:\/\//.test(v);
    state.accounts[key]={username:isUrl?"":v,profileUrl:isUrl?v:"",at:new Date().toISOString()}; clearPendingLink(key);
    expandPlaceholders(); save(); render();
    notify(`تم الربط بـ${SERVICES.find(x=>x.key===key)?.name||key} ✓ جارٍ استيراد قائمة مشاهدتك…`);
    importWatchlist(key);
  });
  const ibb=$("#installBannerBtn"); if(ibb) ibb.onclick=promptInstall;
  const ibd=$("#installBannerDismiss"); if(ibd) ibd.onclick=()=>{ state.installBannerDismissed=true; store.set("install-banner-dismissed",true); render(); };
  const onbInstall=$("#onbInstall"); if(onbInstall) onbInstall.onclick=promptInstall;

  const setProfileName=v=>{ state.profileName=(v||"").trim().slice(0,40); if(state.profileName) state.namePromptDismissed=false;
    saveKeys({"profile-name":state.profileName,"name-prompt-dismissed":state.namePromptDismissed});
    const g=document.querySelector(".top-greet-text");
    if(g) g.innerHTML=`${timeGreeting()}${state.profileName?` يا <bdi>${esc(state.profileName)}</bdi>`:""} 👋`;
    const prompt=document.querySelector(".name-prompt"); if(prompt&&state.profileName) prompt.remove();
    notify(state.profileName?`أهلًا يا ${state.profileName} 🎬`:"حُذف الاسم."); };
  const npf=$("#namePromptForm"); if(npf) npf.onsubmit=e=>{ e.preventDefault(); setProfileName($("#namePromptInput").value); };
  const npd=$("#namePromptDismiss"); if(npd) npd.onclick=()=>{ state.namePromptDismissed=true; saveKeys({"name-prompt-dismissed":true}); document.querySelector(".name-prompt")?.remove(); };
  const pnf=$("#profileNameForm"); if(pnf) pnf.onsubmit=e=>{ e.preventDefault(); setProfileName($("#profileNameInput").value); };
  /* v177 (Ahmad 20:07): avatar adjust/crop — drag to centre
     (يمين/شمال/فوق/تحت), zoom slider, reset, save. Same editor
     for a fresh photo and for re-adjusting the saved one.
     Output stays on-device: 256px profile + 128px share copy. */
  const openAvatarCrop=bmp=>{
    document.querySelector(".avatar-crop-wrap")?.remove();
    const wrap=document.createElement("div"); wrap.className="avatar-crop-wrap";
    wrap.innerHTML=`<div class="avatar-crop" role="dialog" aria-modal="true" aria-label="ضبط الصورة الشخصية">
      <h3>ضبط صورتك</h3><p class="dim">اسحب الصورة لسنترتها يمينًا وشمالًا وفوق وتحت، وكبّرها بالمنزلق حتى تملأ الدائرة كما تحب.</p>
      <div class="avatar-crop-stage" tabindex="0" role="application" aria-label="اسحب لسنترة الصورة، والأسهم للتحريك الدقيق"><img alt=""></div>
      <label class="avatar-crop-zoom">التكبير<input type="range" min="1" max="3" step="0.01" value="1" aria-label="تكبير الصورة"></label>
      <div class="avatar-crop-btns">
        <button type="button" class="btn" data-crop="reset">سنترة</button>
        <button type="button" class="btn" data-crop="cancel">إلغاء</button>
        <button type="button" class="btn btn-accent" data-crop="save">حفظ</button>
      </div></div>`;
    document.body.appendChild(wrap);
    const stage=wrap.querySelector(".avatar-crop-stage"), im=wrap.querySelector("img"),
          zoom=wrap.querySelector("input[type=range]");
    const url=URL.createObjectURL(new Blob([])); URL.revokeObjectURL(url);
    /* draw source to a data URL once so <img> preview = canvas source */
    const srcC=document.createElement("canvas");
    const maxSide=1024, sc=Math.min(1,maxSide/Math.max(bmp.width,bmp.height));
    srcC.width=Math.round(bmp.width*sc); srcC.height=Math.round(bmp.height*sc);
    srcC.getContext("2d").drawImage(bmp,0,0,srcC.width,srcC.height);
    im.src=srcC.toDataURL("image/jpeg",.92);
    let z=1, ox=0, oy=0; /* ox/oy: offset in stage fractions */
    const layout=()=>{
      const S=stage.clientWidth||280;
      const base=Math.max(S/srcC.width,S/srcC.height); /* cover */
      const w=srcC.width*base*z, h=srcC.height*base*z;
      const maxX=Math.max(0,(w-S)/2/S), maxY=Math.max(0,(h-S)/2/S);
      ox=Math.max(-maxX,Math.min(maxX,ox)); oy=Math.max(-maxY,Math.min(maxY,oy));
      im.style.width=w+"px"; im.style.height=h+"px";
      im.style.transform=`translate(calc(-50% + ${ox*S}px),calc(-50% + ${oy*S}px))`;
    };
    im.onload=layout; layout();
    zoom.oninput=()=>{ z=+zoom.value||1; layout(); };
    let drag=null;
    stage.addEventListener("pointerdown",e=>{ drag={x:e.clientX,y:e.clientY,ox,oy,id:e.pointerId};
      try{stage.setPointerCapture(e.pointerId);}catch{} });
    stage.addEventListener("pointermove",e=>{ if(!drag||e.pointerId!==drag.id) return;
      const S=stage.clientWidth||280;
      ox=drag.ox+(e.clientX-drag.x)/S; oy=drag.oy+(e.clientY-drag.y)/S; layout(); });
    const endDrag=e=>{ if(drag&&e.pointerId===drag.id) drag=null; };
    stage.addEventListener("pointerup",endDrag); stage.addEventListener("pointercancel",endDrag);
    stage.addEventListener("keydown",e=>{ const st=e.shiftKey?.05:.01;
      if(e.key==="ArrowLeft")ox-=st; else if(e.key==="ArrowRight")ox+=st;
      else if(e.key==="ArrowUp")oy-=st; else if(e.key==="ArrowDown")oy+=st; else return;
      e.preventDefault(); layout(); });
    const close=()=>{ wrap.remove(); document.removeEventListener("keydown",onKey,true); };
    const onKey=e=>{ if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); close(); } };
    document.addEventListener("keydown",onKey,true);
    wrap.addEventListener("click",e=>{ if(e.target===wrap) close(); });
    wrap.querySelector('[data-crop="cancel"]').onclick=close;
    wrap.querySelector('[data-crop="reset"]').onclick=()=>{ z=1; ox=0; oy=0; zoom.value="1"; layout(); };
    wrap.querySelector('[data-crop="save"]').onclick=()=>{
      const S=stage.clientWidth||280;
      const base=Math.max(S/srcC.width,S/srcC.height)*z;
      const side=S/base; /* source px inside the circle */
      const cx=srcC.width/2-ox*S/base, cy=srcC.height/2-oy*S/base;
      const crop=(size,q)=>{ const c=document.createElement("canvas"); c.width=c.height=size;
        c.getContext("2d").drawImage(srcC,cx-side/2,cy-side/2,side,side,0,0,size,size);
        return c.toDataURL("image/jpeg",q); };
      const fit=(tries,cap)=>{ let out=""; for(const [size,q] of tries){ out=crop(size,q); if(out.length<=cap) break; } return out; };
      const avatar={kind:"photo",src:fit([[256,.85],[256,.7],[224,.7],[192,.62]],85000),
        shareSrc:fit([[128,.72],[128,.55],[96,.55]],15000),at:Date.now()};
      if(!validAvatar(avatar)){ notify("تعذّر حفظ هذه الصورة — جرّب صورة أخرى."); return; }
      state.profileAvatar=avatar; state.profileAvatarRemovedAt=null; save(); close(); populateDrawer(true); refreshGreetingAvatar();
      notify(avatarToken(avatar)?"حُفظت صورتك الشخصية ✓ ستظهر لمن يفتح ملفك أو قائمتك من رابط المشاركة."
        :"حُفظت صورتك على جهازك ✓ لكنها أكبر من أن تسافر في رابط — جرّب صورة أبسط لتظهر عند المشاركة.");
    };
    setTimeout(()=>stage.focus({preventScroll:true}),30);
  };
  const loadAvatarBitmap=async file=>{
    try{ return await createImageBitmap(file); }catch{
      const url=URL.createObjectURL(file);
      try{ return await new Promise((res,rej)=>{ const im=new Image();
        im.onload=()=>res(im); im.onerror=rej; im.src=url; }); }
      finally{ setTimeout(()=>URL.revokeObjectURL(url),4000); } }
  };
  const avf=$("#avatarFile"); if(avf) avf.onchange=async()=>{
    const file=avf.files?.[0]; avf.value=""; if(!file) return;
    try{ openAvatarCrop(await loadAvatarBitmap(file)); }
    catch{ notify("تعذّرت قراءة هذه الصورة — جرّب صورة أخرى."); }
  };
  const avadj=$("#avatarAdjust"); if(avadj) avadj.onclick=async()=>{
    if(state.profileAvatar?.kind!=="photo") return;
    try{ const blob=await (await fetch(state.profileAvatar.src)).blob();
      openAvatarCrop(await loadAvatarBitmap(blob)); }
    catch{ notify("تعذّر فتح صورتك الحالية للضبط — اخترها من جديد."); }
  };
  root.querySelectorAll("[data-avatar-preset]").forEach(b=>b.onclick=()=>{
    state.profileAvatar={kind:"preset",emoji:b.dataset.avatarPreset,at:Date.now()};
    state.profileAvatarRemovedAt=null;
    saveKeys({"profile-avatar":state.profileAvatar,"profile-avatar-removed-at":null});
    document.querySelectorAll("[data-avatar-preset]").forEach(x=>{
      const on=x.dataset.avatarPreset===b.dataset.avatarPreset;
      x.classList.toggle("on",on); x.setAttribute("aria-pressed",on); });
    refreshGreetingAvatar();
    notify("حُفظت صورتك الرمزية ✓ ستظهر عند مشاركة ملفك أو قائمتك."); });
  const avr=$("#avatarRemove"); if(avr) avr.onclick=()=>{
    state.profileAvatar=null; state.profileAvatarRemovedAt=Date.now();
    saveKeys({"profile-avatar":null,"profile-avatar-removed-at":state.profileAvatarRemovedAt});
    populateDrawer(true); refreshGreetingAvatar(); notify("أُزيلت الصورة الشخصية."); };
  /* v107 light: watched/unwatched inside library/stats flips ONLY
     that button in place — it used to full-render #app (~1s in
     simulation with 1100 titles). Home sections refresh deferred
     when overlays close; counters update now. */
  const flipWatchedBtn=(b,nowWatched)=>{
    const card=b.closest("[data-card-title]"); if(!card) return;
    const title=card.dataset.cardTitle, year=card.dataset.cardYear||"", type=card.dataset.cardType||"movie";
    const tmp=document.createElement("div");
    tmp.innerHTML=nowWatched
      ?`<button type="button" class="btn lib-act btn-watched-on" data-unmark-watched="${esc(title)}" data-watched-year="${year}" aria-pressed="true" title="شاهدته — اضغط للإلغاء" aria-label="شاهدته — اضغط للإلغاء وإخراجه من خانة شاهدته: ${esc(title)}"><span class="lib-act-ic" aria-hidden="true">${actIcon("eye")}</span><span class="lib-act-lb">شاهدته</span></button>`
      :(!releaseState(title,year?Number(year):null).released
        ?(()=>{ const rs=releaseState(title,year?Number(year):null), rem=reminderFor(title,rs.year||(year?Number(year):null));
          return `<button type="button" class="btn lib-act" data-rel-remind="1" data-rel-title="${esc(title)}" data-rel-year="${rs.year||year}" data-rel-type="${type}" data-rel-iso="${rs.iso||""}" data-rel-stage="${rs.stage||""}" data-rel-label="${rs.iso?esc(dateLabelAr(rs.iso)):"موعد غير معلن بعد"}" aria-pressed="${!!rem}" aria-label="${rem?"التذكير مفعّل — اضغط لإلغائه":"ذكّرني عند الصدور"}: ${esc(title)}"><span class="lib-act-ic" aria-hidden="true">${actIcon("bell")}</span><span class="lib-act-lb">${rem?"مفعّل ✓":"ذكّرني"}</span></button>`; })()
        :`<button type="button" class="btn lib-act" data-mark-watched="${esc(title)}" data-watched-year="${year}" data-watched-type="${type}" aria-pressed="false" aria-label="شاهدته: ${esc(title)}"><span class="lib-act-ic" aria-hidden="true">${actIcon("eye")}</span><span class="lib-act-lb">شاهدته</span></button>`);
    const fresh=tmp.firstElementChild; b.replaceWith(fresh); wire(card);
    const badge=card.querySelector(".watched-badge");
    if(nowWatched&&!badge){ const sp=document.createElement("span");
      sp.className="watched-badge"; sp.innerHTML=actIcon("eye")+"شاهدته";
      card.querySelector(".lib-poster-badges")?.appendChild(sp); }
    if(!nowWatched&&badge) badge.remove();
    updateStatsInPlace(); pendingBackgroundRender=true;
  };
  /* v116 (Ahmad video): in a WANT view («أريد مشاهدته» filter /
     قائمة مشاهدتي) marking watched must smoothly remove the card
     and slide the next in; in «الكل»/type/genre views the card
     stays and its badge/button flip in place. Mirror for unmark
     in a WATCHED view. Scroll never moves either way. */
  /* v172: record cards (awards/box-office/on-this-day/trending)
     are a RECORD, not recommendations — toggling the eye flips
     it yellow/normal IN PLACE, card never vanishes, add button
     and watched badge follow the state. */
  const recordCtx=b=>b.closest('[data-rec-context="awards"],[data-rec-context="boxoffice"],[data-rec-context="onday"],[data-rec-context="trending"]');
  const flipRecordEye=(b,nowWatched)=>{
    const card=b.closest("[data-card-title]"); if(!card) return;
    const title=card.dataset.cardTitle, year=card.dataset.cardYear?Number(card.dataset.cardYear):null,
      type=card.dataset.cardType||"movie";
    const actions=b.closest(".mini-actions");
    const tmp=document.createElement("div"); tmp.innerHTML=watchedBtn(title,year,type);
    const fresh=tmp.firstElementChild; b.replaceWith(fresh);
    if(actions){
      const addBtn=actions.querySelector("[data-mini-add]");
      const inLibBtn=[...actions.querySelectorAll("button[disabled]")].find(x=>x.textContent.includes("في قائمتك"));
      if(nowWatched){ addBtn?.remove(); inLibBtn?.remove(); }
      else if(!addBtn&&!inLibBtn){
        const t2=document.createElement("div");
        t2.innerHTML=actBtn(`data-mini-add="${esc(title)}" data-mini-year="${year||""}" data-mini-type="${type}"`,"➕","أضفه","btn-accent",`أضفه لقائمتي: ${esc(title)}`);
        actions.insertBefore(t2.firstElementChild,fresh);
      }
    }
    const badge=card.querySelector(".watched-badge");
    if(nowWatched&&!badge&&card.dataset.recContext!=="trending"){
      const sp=document.createElement("span");
      sp.className="watched-badge"; sp.innerHTML=actIcon("eye")+"شاهدته";
      card.querySelector(".mini-poster")?.appendChild(sp);
    }
    if(!nowWatched&&badge) badge.remove();
    wire(card); updateStatsInPlace(); pendingBackgroundRender=true;
  };
  const leavesView=(b,nowWatched)=>{
    /* v160: «لم أشاهده» removes the title from the library
       entirely, so its card always leaves, whatever the view. */
    if(!nowWatched) return true;
    if(b.closest("#library")) return state.filter==="want";
    if(b.closest("#statsList")) return state.statsList?.kind==="want";
    return true;
  };
  root.querySelectorAll("[data-mark-watched]").forEach(b=>b.onclick=()=>{
    const run=()=>markWatched(b.dataset.markWatched,b.dataset.watchedYear?Number(b.dataset.watchedYear):null,b.dataset.watchedType);
    if(recordCtx(b)){
      inPlaceDepth++; try{run();}finally{inPlaceDepth--;} flipRecordEye(b,true); }
    else if(b.closest("#library,#statsList")&&!leavesView(b,true)){
      inPlaceDepth++; try{run();}finally{inPlaceDepth--;} flipWatchedBtn(b,true); }
    else smoothCardAction(b,run);
  });
  root.querySelectorAll("[data-unmark-watched]").forEach(b=>b.onclick=()=>{
    const run=()=>unmarkWatched(b.dataset.unmarkWatched,b.dataset.watchedYear?Number(b.dataset.watchedYear):null);
    if(recordCtx(b)){
      inPlaceDepth++; try{run();}finally{inPlaceDepth--;} flipRecordEye(b,false); }
    else if(b.closest("#library,#statsList")&&!leavesView(b,false)){
      inPlaceDepth++; try{run();}finally{inPlaceDepth--;} flipWatchedBtn(b,false); }
    else smoothCardAction(b,run);
  });
  /* v108 (Ahmad 23:39): small rating panel on unrated watched
     cards — tap opens 10 stars in place, tap a star saves at once
     (verified) and the panel becomes «⭐ تقييمي x/10». No render,
     no scroll move; set-only watched titles gain a library record. */
  root.querySelectorAll("[data-rate-open]").forEach(b=>b.onclick=ev=>{
    ev.stopPropagation();
    openRatePopup(b.dataset.rateOpen,b.dataset.rateYear?Number(b.dataset.rateYear):null,b.dataset.rateType,b);
  });
  root.querySelectorAll("[data-rate-set]").forEach(b=>b.onclick=ev=>{
    ev.stopPropagation();
    applyRating(b.dataset.rateTitle,b.dataset.rateYear?Number(b.dataset.rateYear):null,
      b.dataset.rateType||"movie",Number(b.dataset.rateSet),b.closest(".rate-stars"));
  });
  /* v170 list sort/reverse/view — one handler for every personal
     list; choice persisted, only the touched list re-renders. */
  const refreshListScope=scope=>{
    if(scope==="library"){ state.pageLimits.library=PAGE_SIZE; refreshSectionById("library",librarySection); }
    else if(scope==="watched"){ state.pageLimits.watched=PAGE_SIZE; refreshSectionById("watched",watchedSection); }
    else if(scope==="stats"){ state.pageLimits.stats=PAGE_SIZE; refreshSectionById("statsList",statsListSection); }
    else if(scope==="viewAll"){ state.pageLimits.viewAll=PAGE_SIZE;
      const body=document.querySelector("#sideViewBody");
      if(body){ body.innerHTML=viewAllSection(); wire(body); body.scrollTop=0; idleLater(()=>loadPosters(),200); } }
    else render();
  };
  root.querySelectorAll("[data-list-sort]").forEach(sel=>sel.onchange=()=>{
    const p=listPrefs(); p.sort=sel.value; p.dir=p.sort==="name"?"asc":"desc";
    store.set("list-prefs",p); refreshListScope(sel.dataset.listSort); });
  root.querySelectorAll("[data-list-reverse]").forEach(b=>b.onclick=()=>{
    const p=listPrefs(); p.dir=p.dir==="asc"?"desc":"asc";
    store.set("list-prefs",p); refreshListScope(b.dataset.listReverse); });
  root.querySelectorAll("[data-list-view]").forEach(b=>b.onclick=()=>{
    const p=listPrefs(); if(p.view===b.dataset.listView) return;
    p.view=b.dataset.listView; store.set("list-prefs",p);
    refreshListScope(b.dataset.listScope); });
  /* v12 handlers */
  root.querySelectorAll("[data-mini-add]").forEach(b=>b.onclick=()=>
    smoothCardAction(b,()=>{
      addMovie(b.dataset.miniAdd,b.dataset.miniYear?Number(b.dataset.miniYear):null,b.dataset.miniType,"want"); }));
  root.querySelectorAll("[data-not-for-me]").forEach(b=>b.onclick=()=>
    smoothCardAction(b,()=>{
      const t=b.dataset.notForMe.toLowerCase();
      if(!state.notForMe.includes(t)) state.notForMe.push(t);
      state.recs=state.recs.filter(r=>titleKey(r.title)!==titleKey(b.dataset.notForMe));
      commitSave();
      offerUndo(`«${b.dataset.notForMe}» أصبح «ليس لي» ولن يظهر في الترشيحات.`,()=>{
        state.notForMe=state.notForMe.filter(x=>x!==t); commitSave();
        if(!inPlaceAction()) render(); }); }));
  root.querySelectorAll("[data-unhide]").forEach(b=>b.onclick=()=>{
    state.notForMe=state.notForMe.filter(x=>x!==b.dataset.unhide);
    saveKeys({"not-for-me":state.notForMe}); markRecsDirty();
    b.classList.add("card-leaving"); setTimeout(()=>b.remove(),200); });
  root.querySelectorAll("[data-arab-asian-filter]").forEach(b=>b.onclick=()=>{ state.arabAsianFilter=b.dataset.arabAsianFilter; refreshSectionById("arabAsian",arabAsianSection); });
  root.querySelectorAll("[data-animation-filter]").forEach(b=>b.onclick=()=>{ state.animationFilter=b.dataset.animationFilter; refreshSectionById("animation",animationSection); });
  /* v157 filter logic, explicit: type chips are one-choice («الكل»
     = all types, resets the TYPE only — the rating toggle stays,
     and the summary line says so); rating is an independent toggle
     that ANDs with the type; reset clears both. */
  root.querySelectorAll("[data-disc-type]").forEach(b=>b.onclick=()=>{ state.discFilter.type=b.dataset.discType; refreshSectionById("discover",discoverySection); });
  const dr=root.querySelector("[data-disc-rating]"); if(dr) dr.onclick=()=>{ state.discFilter.minRating=state.discFilter.minRating?0:8; refreshSectionById("discover",discoverySection); };
  root.querySelectorAll("[data-disc-reset]").forEach(b=>b.onclick=()=>{ state.discFilter={type:"all",minRating:0}; refreshSectionById("discover",discoverySection); });
  root.querySelectorAll("[data-next-ep]").forEach(b=>b.onclick=()=>{
    const m=state.movies.find(x=>String(x.id)===b.dataset.nextEp); if(m) bumpEpisode(m); });
  root.querySelectorAll("[data-genre-pref]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.genrePref, gp=state.genrePrefs;
    if(gp.liked.includes(k)){ gp.liked=gp.liked.filter(x=>x!==k); gp.disliked.push(k); }
    else if(gp.disliked.includes(k)){ gp.disliked=gp.disliked.filter(x=>x!==k); }
    else gp.liked.push(k);
    paintGenreChip(b,k); /* instant, in place — drawer/scroll untouched */
    saveKeys({"genre-prefs":gp}); markRecsDirty(); });
  const sbt=root.querySelector("#syncBadgeToggle"); if(sbt) sbt.onchange=()=>{
    state.showSyncBadge=sbt.checked; saveKeys({"show-sync-badge":state.showSyncBadge});
    updateStatsInPlace(); notify(state.showSyncBadge?"شارة المزامنة ظاهرة ✓":"أُخفي الرقم الأحمر — المزامنة تعمل كما هي ✓"); };
  root.querySelectorAll("[data-top4]").forEach(sel=>sel.onchange=()=>{
    state.top4[+sel.dataset.top4]=sel.value;
    state.top4=state.top4.filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i);
    saveKeys({"top4":state.top4}); });
  const sh=$("#shareTop4"); if(sh) sh.onclick=async()=>{
    const text=sh.dataset.share;
    try{ if(navigator.share){ await navigator.share({title:"MMZ — My Movie Zone",text}); return; } throw 0; }
    catch{ try{ await navigator.clipboard.writeText(text); notify("نُسخ أقوى أربعة وإحصائياتك ✓ الصقه في أي مكان."); }
      catch{ notify(text); } } };
  root.querySelectorAll("[data-use-location]").forEach(b=>b.onclick=useMyLocation);
  root.querySelectorAll(".loc-picker").forEach(pk=>{
    const sel=pk.querySelector("[data-loc-country]"), cityIn=pk.querySelector("[data-loc-city]"), saveBtn=pk.querySelector("[data-loc-save]");
    const apply=()=>setLocation(sel.value,cityIn.value);
    if(sel) sel.onchange=apply;
    if(saveBtn) saveBtn.onclick=apply;
    if(cityIn) cityIn.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); apply(); } };
  });
  root.querySelectorAll("[data-link-service]").forEach(b=>b.onclick=()=>openLinkForm(b.dataset.linkService));
  const cf=$("#csvFile"); if(cf) cf.onchange=async()=>{
    const file=cf.files[0]; if(!file) return;
    try{
      const list=csvRowsToTitles(parseCSV(await file.text()));
      if(!list.length) throw 0;
      const newCount=list.filter(x=>!state.movies.some(m=>m.title.toLowerCase()===x.title.toLowerCase()&&(!x.year||!m.year||m.year===x.year))).length;
      state.csvPreview={list,total:list.length,newCount,mergeCount:list.length-newCount,
        sample:list.slice(0,3).map(x=>x.title).join(" · ")};
      render();
    }catch{ notify("هذا الملف ليس ملف CSV معروفًا للتقييمات أو قائمة المشاهدة من IMDb أو Letterboxd."); } };
  const cc=$("#csvConfirm"); if(cc) cc.onclick=()=>{
    const r=mergeCsvTitles(state.csvPreview.list); state.csvPreview=null; render();
    notify(`دُمج الاستيراد ✓ ${r.added} جديد و${r.merged} حُدِّث دون تكرار.`); };
  const cx=$("#csvCancel"); if(cx) cx.onclick=()=>{ state.csvPreview=null; render(); };
  root.querySelectorAll("[data-where]").forEach(b=>{
    b.onpointerdown=()=>prefetchAvailability(b.dataset.whereTitle,b.dataset.whereYear?Number(b.dataset.whereYear):null,b.dataset.whereType);
    b.onclick=()=>openWhere(b.dataset.whereTitle,b.dataset.whereYear?Number(b.dataset.whereYear):null,b.dataset.whereType); });
  root.querySelectorAll("[data-sync-where]").forEach(b=>b.onclick=()=>{
    const i=state.sync.find(x=>String(x.id)===b.dataset.syncWhere);
    if(i) openWhere(i.title,i.year,null,i.id);
  });
  root.querySelectorAll("[data-showtimes]").forEach(b=>b.onclick=()=>
    openShow(b.dataset.showTitle,b.dataset.showYear?Number(b.dataset.showYear):null,b.dataset.showType,b.dataset.showDate,b.dataset.showVenue));
  root.querySelectorAll("[data-coming-add]").forEach(b=>b.onclick=()=>smoothCardAction(b,()=>addComingSoon(UPDATES[+b.dataset.comingAdd])));
  root.querySelectorAll("[data-coming-remind]").forEach(b=>b.onclick=async()=>{
    const u=UPDATES[+b.dataset.comingRemind];
    const existing=reminderFor(u[0],u[4]);
    if(existing){ removeReminder(u[0],u[4]); save();
      refreshSectionById("coming",comingSoonSection);
      offerUndo(`أُلغي تذكير «${u[0]}».`,()=>{ state.reminders.unshift(existing); save(); refreshSectionById("coming",comingSoonSection); }); return; }
    setReminder(u[0],u[4],"movie",RELEASE_ISO[u[0]]||null,RELEASE_ISO[u[0]]?u[1]:"موعد غير معلن بعد",u[7]||null);
    await requestNotifyPermission(); refreshSectionById("coming",comingSoonSection);
    notify(`🔔 سننبّهك عند صدور «${u[0]}» (${u[1]}) — داخل التطبيق عند الفتح${typeof Notification!=="undefined"&&Notification.permission==="granted"?" وبإشعار على جهازك":""}.`,
      {label:"افتح تقويمك",run:()=>openView("calendar","calendar")}); });
  root.querySelectorAll("[data-upd-filter]").forEach(b=>b.onclick=()=>{ state.updFilter=b.dataset.updFilter; refreshSectionById("coming",comingSoonSection); });
  root.querySelectorAll("[data-rel-add]").forEach(b=>b.onclick=()=>smoothCardAction(b,()=>addComingSoon({title:b.dataset.relTitle,year:b.dataset.relYear?Number(b.dataset.relYear):null,type:b.dataset.relType,iso:b.dataset.relIso||null,stage:b.dataset.relStage||null,dateLabel:b.dataset.relLabel})));
  root.querySelectorAll("[data-rel-remind]").forEach(b=>b.onclick=async()=>{
    const title=b.dataset.relTitle, year=b.dataset.relYear?Number(b.dataset.relYear):null, existing=reminderFor(title,year);
    const paint=on=>{ b.setAttribute("aria-pressed",String(on));
      const lb=b.querySelector(".card-act-lb,.lib-act-lb");
      if(lb) lb.textContent=on?(b.closest(".cal-row")?"مفعّل ✓ — إلغاء":"مفعّل ✓"):"ذكّرني";
      b.classList.toggle("btn-accent",on&&!!b.closest(".cal-row")); };
    const refreshRel=()=>{ refreshSectionById("coming",comingSoonSection);
      if(document.querySelector("#calendar")) refreshSectionById("calendar",calendarSection); };
    if(existing){ removeReminder(title,year); save();
      paint(false); refreshRel();
      offerUndo(`أُلغي تذكير «${title}».`,()=>{ state.reminders.unshift(existing); save(); paint(true); refreshRel(); }); return; }
    const iso=b.dataset.relIso||null;
    const label=b.dataset.relLabel||(iso?dateLabelAr(iso):"موعد غير معلن بعد");
    setReminder(title,year,b.dataset.relType,iso,label,b.dataset.relStage||null);
    await requestNotifyPermission(); paint(true); refreshRel();
    offerUndo(`🔔 فُعِّل تذكير «${title}» (${label}).`,()=>{ removeReminder(title,year); save(); paint(false); refreshRel(); });
    notify(iso
      ?`🔔 سننبّهك عند صدور «${title}» (${label}) — داخل التطبيق عند الفتح${typeof Notification!=="undefined"&&Notification.permission==="granted"?" وبإشعار على جهازك":""}.`
      :`🔔 فُعِّل تذكير «${title}» — موعد صدوره غير معلن بعد، وسننبّهك حين يُعلن الموعد ويقترب.`,
      {label:"افتح تقويمك",run:()=>openView("calendar","calendar")}); });
  root.querySelectorAll("[data-trend-filter]").forEach(b=>b.onclick=()=>{ state.trendFilter=b.dataset.trendFilter; refreshSectionById("trending",trendingSection); });
  root.querySelectorAll("[data-award-filter]").forEach(b=>b.onclick=()=>{ state.awardFilter=b.dataset.awardFilter; refreshSectionById("awards",awardsSection); });
  root.querySelectorAll("[data-box-filter]").forEach(b=>b.onclick=()=>{ state.boxFilter=b.dataset.boxFilter; refreshSectionById("boxoffice",boxOfficeSection); });
  root.querySelectorAll("[data-scope-filter]").forEach(b=>b.onclick=()=>{ const [s,k]=b.dataset.scopeFilter.split(":");
    state.scopeFilters={...(state.scopeFilters||{}),[s]:k};
    const fn={trending:trendingSection,news:newsSection,awards:awardsSection,boxoffice:boxOfficeSection,onday:onThisDaySection}[s];
    if(fn) refreshSectionById(s,fn); });
  root.querySelectorAll("[data-onday-filter]").forEach(b=>b.onclick=()=>{ state.ondayFilter=b.dataset.ondayFilter; refreshSectionById("onday",onThisDaySection); });
  const sc=$("#showClose"); if(sc) sc.onclick=()=>closeShow(false);
  backdropTap($("#showBackdrop"),()=>closeShow(false));
  const wc=$("#whereClose"); if(wc) wc.onclick=()=>closeWhere(false);
  backdropTap($("#whereBackdrop"),()=>closeWhere(false));

  /* v67 follow */
  const ff=$("#followForm"); if(ff) ff.onsubmit=async e=>{ e.preventDefault();
    const raw=($("#followInput")?.value||"").trim();
    const name=($("#followName")?.value||"").trim();
    let id=imdbIdFromText(raw);
    if(!id&&raw){ /* v69: username alone — proxy tries p.<username> vanity */
      notify("جارٍ البحث عن «"+raw+"» على IMDb…");
      try{ const j=await fetchProxyJson(proxyBase()+"/resolve-user?username="+enc(raw.replace(/^@+/,"")),30000);
        id=j.profileId||j.userId; }catch(err){ notify(err?.message||"تعذّر العثور عليه باسم المستخدم — الصق رابط ملفه."); return; }
    }
    if(!id){ notify("اكتب اسم المستخدم أو الصق رابط ملف IMDb."); return; }
    if(id===myImdbId()){ notify("هذا ملفك أنت — رابط مشاركتك أعلى الصفحة."); return; }
    followPerson(id,name||raw||id); viewPerson(id,name||raw||id); };
  root.querySelectorAll("[data-view-person]").forEach(b=>b.onclick=()=>viewPerson(b.dataset.viewPerson,b.dataset.followName,undefined,avatarFromToken(b.dataset.followAvatar)));
  root.querySelectorAll("[data-follow-person]").forEach(b=>b.onclick=()=>{
    followPerson(b.dataset.followPerson,b.dataset.followName,avatarFromToken(b.dataset.followAvatar)); render();
    notify(`تتابع «${b.dataset.followName}» الآن ✓ محفوظ على جهازك.`); });
  root.querySelectorAll("[data-unfollow]").forEach(b=>b.onclick=()=>{
    const f=state.following.find(x=>x.id===b.dataset.unfollow);
    const run=()=>{ unfollowPerson(b.dataset.unfollow);
      notify(`أُلغيت متابعة «${f?.name||""}».`); };
    if(b.closest("[data-card-title]")) smoothCardAction(b,run,{removeDuplicates:false});
    else { run(); render(); } });
  root.querySelectorAll("[data-follow-tab]").forEach(b=>b.onclick=()=>{
    if(state.followView){ state.followView.tab=b.dataset.followTab; state.followView.limit=PAGE_SIZE; render(); } });
  const fm=$("#followMore"); if(fm) fm.onclick=()=>{ if(state.followView){ state.followView.limit+=PAGE_SIZE; render(); } };
  const fb=$("#followBack"); if(fb) fb.onclick=()=>{ state.followView=null; render(); };
  root.querySelectorAll("[data-share-list]").forEach(b=>b.onclick=()=>{
    state.shareList=normShareList(b.dataset.shareList); store.set("share-list",state.shareList); render(); });
  root.querySelectorAll("[data-follow-add]").forEach(b=>b.onclick=()=>{
    const [tab,i]=b.dataset.followAdd.split(":");
    const m=state.followView?followTabData(state.followView,tab)?.items?.[+i]:null; if(!m) return;
    smoothCardAction(b,()=>addMovie(m.title,m.year,m.type,"want",m.ext,m.poster),{removeDuplicates:false}); });
  const spt=$("#sharePublicToggle"); if(spt) spt.onchange=()=>{
    state.sharePublic=spt.checked; saveKeys({"share-public":state.sharePublic});
    notify(state.sharePublic?"قائمتك عامة عبر رابط المشاركة 🔗":"أُوقفت مشاركة قائمتك من MMZ — ملف IMDb العام نفسه يبقى كما ضبطته هناك."); };
  const csl=$("#copyShareLink"); if(csl) csl.onclick=async()=>{
    try{ await navigator.clipboard.writeText(myShareLink()); notify("نُسخ رابط قائمتك ✓ أرسله لمن تريد أن يتابعك."); }
    catch{ const i=$("#myShareLink"); if(i){ i.focus(); i.select(); } notify("انسخ الرابط المحدد يدويًا."); } };
  const sml=$("#shareMyLink"); if(sml) sml.onclick=async()=>{
    const url=myShareLink(), text=`قائمتي على MMZ 🎬 «${shareListLabel(state.shareList)}» — تابعني وشاهدها:\n${url}`;
    try{ if(navigator.share){ await navigator.share({title:"MMZ — My Movie Zone",text,url}); return; } throw 0; }
    catch{ try{ await navigator.clipboard.writeText(text); notify("نُسخ رابط قائمتك ✓"); }catch{ notify(url); } } };
  root.querySelectorAll("[data-stats-list]").forEach(b=>b.onclick=()=>
    openStatsList(b.dataset.statsList,b.dataset.statsKey||"",b.dataset.statsLabel||""));
  root.querySelectorAll("[data-stats-open-view]").forEach(b=>b.onclick=()=>
    openView(b.dataset.statsOpenView,b.dataset.statsOpenView));
  const ss=$("#statsSearch",root===document?document:root);
  if(ss) wireOnce(ss,"input",()=>{ clearTimeout(ss._t);
    ss._t=setTimeout(()=>{ if(!state.statsList) return;
      state.statsList.query=ss.value; state.pageLimits.stats=PAGE_SIZE;
      const pos=ss.selectionStart, side=$("#sideViewBody"), st=side?side.scrollTop:0;
      refreshSectionById("statsList",statsListSection);
      const side2=$("#sideViewBody"); if(side2) side2.scrollTop=st;
      const n=$("#statsSearch"); if(n){ n.focus({preventScroll:true});
        try{n.setSelectionRange(pos,pos);}catch{} } },150); });
  root.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>openView(b.dataset.view,b.dataset.view));
  root.querySelectorAll("[data-view-all]").forEach(b=>b.onclick=()=>
    openViewAll(b.dataset.viewAll,b.dataset.viewAllTitle||"عرض الكل",b.dataset.viewAllContext||null));
  /* v178: category bar inside every «عرض الكل» — same four chips as
     home; switching re-renders only this page, back to its top. */
  root.querySelectorAll("[data-view-all-category]").forEach(b=>b.onclick=()=>{
    const cat=b.dataset.viewAllCategory;
    if(!["all","movie","series","anime"].includes(cat)||state.viewAllCategory===cat) return;
    state.viewAllCategory=cat; state.pageLimits.viewAll=PAGE_SIZE;
    const body=document.querySelector("#sideViewBody");
    if(body){ body.innerHTML=viewAllSection(); wire(body); body.scrollTop=0;
      body.querySelector(`[data-view-all-category="${cat}"]`)?.focus({preventScroll:true});
      idleLater(()=>loadPosters(),120); }
    saveNavSoon();
  });
  const vb=$("#viewBack"); if(vb) vb.onclick=()=>closeView(false);
  root.querySelectorAll("[data-stat-nav]").forEach(b=>b.onclick=()=>{
    const go=id=>{const t=document.getElementById(id); if(t) t.scrollIntoView({behavior:"smooth",block:"start"});};
    if(b.dataset.statNav==="sync") openDrawer("sync","sync");
    else if(b.dataset.statNav==="profile") openDrawer("settings","settings");
    else if(b.dataset.statNav==="rated") openStatsList("rated","","");
    else if(b.dataset.statNav==="want"){ state.filter="want"; state.pageLimits.library=PAGE_SIZE;
      refreshSectionById("library",librarySection); go("library"); }
    else go(b.dataset.statNav);
  });
  root.querySelectorAll("[data-open-drawer]").forEach(b=>b.onclick=e=>{
    if(e.target.closest(".pill-badge")){ openDrawer("sync","sync");
      notify("الرقم على الترس: تغييرات هنا بانتظار تطبيقها على حسابك — اضغط «طبّق التالي» وسنفتح لك العنوان نفسه هناك."); return; }
    openDrawer(b.dataset.openDrawer,b.dataset.openDrawer); });
  root.querySelectorAll("[data-drawer-go]").forEach(b=>{
    const go=()=>{
      if(state.drawerTab===b.dataset.drawerGo){ const d=$("#drawer"); if(d) d.scrollTo({top:0,behavior:"smooth"}); return; }
      if(state.editingAccount&&b.dataset.drawerGo!=="accounts"){ state.editingAccount=null;
        acctPopping=true; history.back(); }
      state.drawerTab=b.dataset.drawerGo; state.drawerTarget=b.dataset.drawerGo;
      populateDrawer(false);
      const d=$("#drawer"); if(d) d.scrollTop=0;
      const nb=document.querySelector(`[data-drawer-go="${b.dataset.drawerGo}"]`);
      if(nb) nb.focus({preventScroll:true});
    };
    b.onclick=go;
    b.onkeydown=e=>{
      const tabs=[...root.querySelectorAll("[data-drawer-go]")], i=tabs.indexOf(b);
      let j=null;
      if(e.key==="ArrowLeft"||e.key==="ArrowDown") j=(i+1)%tabs.length;
      else if(e.key==="ArrowRight"||e.key==="ArrowUp") j=(i-1+tabs.length)%tabs.length;
      else if(e.key==="Home") j=0;
      else if(e.key==="End") j=tabs.length-1;
      if(j===null) return;
      e.preventDefault(); tabs[j].click();
    };
  });
  const dc=$("#drawerClose"); if(dc) dc.onclick=()=>closeDrawer(false);
  backdropTap($("#drawerBackdrop"),()=>closeDrawer(false));
  /* Add form + autocomplete */
  let picked=null, active=-1, suggestions=[];
  const titleInput=$("#titleInput"), list=$("#suggestList");
  function showSuggestions(items,emptyMsg){
    suggestions=items; active=-1;
    if(!items.length){
      if(emptyMsg){ list.innerHTML=`<li class="sug-empty" role="option" aria-selected="false">${esc(emptyMsg)}</li>`;
        list.hidden=false; titleInput.setAttribute("aria-expanded","true"); }
      else { list.hidden=true; titleInput.setAttribute("aria-expanded","false"); }
      return; }
    list.innerHTML=items.map((s,i)=>{const pu=posterAllowed(s.title,s.poster,s)?s.poster:posterFor(s.title,{...(libByTitle(s.title,s.year)||{}),year:s.year,type:s.type});
      return `<li role="option" aria-selected="false"><button type="button" data-sug="${i}">
      ${pu?`<img class="sug-poster" src="${esc(posterSized(pu,185))}" alt="" loading="eager" decoding="async" referrerpolicy="no-referrer" data-sug-poster="${esc(s.title)}" data-sug-year="${s.year||""}" data-sug-type="${esc(s.type||"movie")}" onerror="window.__mmzSugPosterRetry&&window.__mmzSugPosterRetry(this)">`:`<span class="tile-letter" dir="ltr" data-sug-letter="${esc(s.title)}" style="background:linear-gradient(160deg,${hue(s.title)},#120e1a 140%)">${esc(s.title[0]||"?")}</span>`}
      <span class="sug-text"><b class="sug-title" dir="auto" title="${esc(s.title)}">${esc(s.title)}${s.year?` <span class="sug-year">(${s.year})</span>`:""}</b>
      <span class="sug-meta"><span class="badge sug-type">${TYPE_AR[s.type]||"فيلم"}</span>${genreChips(s.title,s,true)}${s.sub?`<span class="sug-sub">${esc(s.sub)}</span>`:""}</span></span></button><button type="button" class="sug-add" data-sug-add="${i}" aria-label="أضف ${esc(s.title)} إلى قائمتي">+</button></li>`;}).join("");
    /* Poster thumb for every suggestion: fetch missing art and swap
       the letter tile for the real poster as soon as it arrives. */
    items.forEach(sg=>{ if(!(posterAllowed(sg.title,sg.poster,sg)||posterFor(sg.title,{year:sg.year,type:sg.type}))) fetchPoster(sg.title,sg.year,sg.type).then(u=>{
      if(!u) return; sg.poster=u;
      list.querySelectorAll("[data-sug-letter]").forEach(el=>{ if(el.dataset.sugLetter===sg.title){
        const img=document.createElement("img"); img.className="sug-poster"; img.src=u; img.alt=""; img.loading="lazy"; img.referrerPolicy="no-referrer"; el.replaceWith(img); }});
    }); });
    list.hidden=false; titleInput.setAttribute("aria-expanded","true");
    list.querySelectorAll("[data-sug]").forEach(b=>{
      /* v79: tapping a search card opens the title page (Ahmad);
         the + button adds it to the watchlist without leaving. */
      b.addEventListener("click",e=>{ e.preventDefault();
        const sg=suggestions[+b.dataset.sug]; if(!sg) return;
        /* v99 (Ahmad 21:27): after entering Gladiator and coming
           back, «Glad» was still sitting in the bar with its ×.
           Entering a title exits search cleanly — return stands
           before an empty bar. */
        clearSearchForDetail();
        openTitleDetail(sg.title,sg.year||null,sg.type||"movie",sg); });
    });
    list.querySelectorAll("[data-sug-add]").forEach(b=>{
      b.addEventListener("click",e=>{ e.preventDefault(); e.stopPropagation();
        const sg=suggestions[+b.dataset.sugAdd]; if(!sg) return;
        const created=addMovie(sg.title,sg.year||null,sg.type||"movie","want",null,
          posterAllowed(sg.title,sg.poster,sg)?sg.poster:posterFor(sg.title,{year:sg.year,type:sg.type}),sg);
        if(created&&!releaseState(sg.title,sg.year,sg).released)
          setReminder(sg.title,sg.year,sg.type||"movie",
            sg.releaseDate||RELEASE_ISO[sg.title]||null,
            sg.releaseDate||RELEASE_ISO[sg.title]?dateLabelAr(sg.releaseDate||RELEASE_ISO[sg.title]):"موعد غير معلن بعد",
            sg.stage||null);
        if(created) commitSave();
        if(created&&created._persistOk!==false){ b.textContent="✓"; b.disabled=true; b.setAttribute("aria-label",`«${sg.title}» في قائمتك`); }
        else { b.textContent="!"; b.setAttribute("aria-label",`تعذّر حفظ «${sg.title}» — اضغط للمحاولة مجددًا`); } });
    });
  }
  function choose(s){
    picked=s; titleInput.value=s.title;
    list.hidden=true; titleInput.setAttribute("aria-expanded","false"); titleInput.focus();
  }
  let debounce=null, seq=0, searchCtl=null;
  /* v155 (Ahmad 13:16): suggestions were SLOW — local pool matched
     exact substring only, remote waited 220ms then fetchProxyJson
     retried 3x per host sequentially with cache-bust. Now: token
     local match (library+original+known+diary+pool) painted in the
     same frame, 120ms debounce, previous request aborted, both
     proxy hosts raced one attempt, results cached per query and
     prefix-filtered instantly while the fresh fetch runs. */
  if(!window.__mmzSearchCache) window.__mmzSearchCache=new Map();
  const searchClear=$("#searchClear");
  /* v181: search owns ONE history layer while focused/typing, so
     Android Back exits the box completely and clears the word
     instead of leaving the app / leaving «Aven» sitting there. */
  const armSearchBack=()=>{ if(window.__mmzSearchArmed) return;
    try{ history.pushState({mmzSearch:true},""); window.__mmzSearchArmed=true; }catch{} };
  const exitSearch=(fromBack)=>{ titleInput.value=""; picked=null; suggestions=[]; active=-1;
    list.hidden=true; titleInput.setAttribute("aria-expanded","false");
    if(searchClear) searchClear.hidden=true;
    titleInput.blur(); /* keyboard closes, stand before the search bar */
    if(window.__mmzSearchArmed){ window.__mmzSearchArmed=false;
      if(!fromBack){ window.__mmzSearchPopping=true; try{ history.back(); }catch{ window.__mmzSearchPopping=false; } } }
    if(!fromBack) document.getElementById("add")?.scrollIntoView({behavior:"smooth",block:"start"}); };
  const clearSearchForDetail=()=>{ titleInput.value=""; picked=null; suggestions=[]; active=-1;
    list.hidden=true; titleInput.setAttribute("aria-expanded","false");
    if(searchClear) searchClear.hidden=true;
    titleInput.blur();
    if(window.__mmzSearchArmed){ window.__mmzSearchArmed=false;
      try{ history.replaceState({},""); }catch{} } };
  window.__mmzExitSearch=exitSearch;
  window.__mmzArmSearchBack=armSearchBack;
  if(searchClear){ wireOnce(searchClear,"mousedown",e=>{e.preventDefault();exitSearch();});
    wireOnce(searchClear,"click",e=>{e.preventDefault();exitSearch();}); }
  wireOnce(titleInput,"input",()=>{
    armSearchBack();
    if(searchClear) searchClear.hidden=!titleInput.value;
    picked=null;
    const q=titleInput.value.trim();
    if(q.length<2){ list.hidden=true; return; }
    const ql=q.toLowerCase();
    /* v107 light: pool built once, no canonTitle() per library title
       per keystroke, Set dedupe (was O(n^2) — typing felt heavy). */
    if(!window.__mmzSearchPool) window.__mmzSearchPool=[...CATALOG,...ARAB_ASIAN_POOL.map(([t,y,ty])=>[t,y,ty]),...ANIMATION_POOL.map(([t,y,ty])=>[t,y,ty]),
      ...Object.values(REC_POOL).flat().map(([t,y,ty])=>[t,y,ty]),...UPDATES.map(u=>[u[0],u[4],"movie"]),
      ...releasesItems().map(x=>[x.title,x.year,x.type])];
    const poolTitles=window.__mmzSearchPool;
    const aliasHit=canonTitle(q), aliasQl=aliasHit.toLowerCase();
    const toks=ql.split(/\s+/).filter(Boolean);
    const matchScore=lt=>{ if(lt===ql||lt===aliasQl) return 0;
      if(lt.startsWith(ql)) return 1;
      if(toks.every(t=>lt.includes(t))) return 2; return -1; };
    const seenSug=new Set(), cand=[];
    /* v165: dedupe by title+year alone merged an anime series with
       its same-title same-year live-action film (Insomniacs After
       School, both 2023) into ONE suggestion with a mixed
       type/poster. Movie vs TV/anime are different works. */
    const sugGroup=v=>v.type==="movie"?"movie":"tv";
    const pushCand=(v,score)=>{ const k=v.title.toLowerCase()+"|"+(v.year||"")+"|"+sugGroup(v);
      if(seenSug.has(k)||score<0) return; seenSug.add(k); cand.push({...v,_s:score}); };
    for(const m of state.movies){
      const s=Math.min(...[m.title,m.originalTitle].filter(Boolean)
        .map(t=>matchScore(t.toLowerCase())).filter(x=>x>=0),99);
      if(s<99) pushCand({title:m.title,year:m.year,type:m.type,sub:"في مكتبتك",poster:posterFor(m.title,m),genres:m.genres},s); }
    for(const k of state.knownTitles||[]){
      const s=matchScore(String(k.title||"").toLowerCase());
      if(s>=0) pushCand({title:k.title,year:k.year,type:k.type||"movie",sub:"",poster:posterFor(k.title,{year:k.year,type:k.type||"movie"})},s+1); }
    for(const [t,y,ty] of poolTitles){
      const s=matchScore(t.toLowerCase());
      if(s>=0) pushCand({title:canonTitle(t),year:y,type:ty,sub:"",poster:posterFor(canonTitle(t),{year:y,type:ty})},s+1); }
    cand.sort((a,b)=>a._s-b._s);
    const local=cand.slice(0,8).map(({_s,...v})=>v);
    /* cached remote for this/prefix query paints instantly too */
    const cache=window.__mmzSearchCache;
    let cached=cache.get(ql);
    if(!cached) for(const [cq,items] of cache)
      if(ql.startsWith(cq)&&cq.length>=3){ cached=items.filter(v=>matchScore(v.title.toLowerCase())>=0); break; }
    const instant=[...local,...(cached||[])].filter((v,i,a)=>
      a.findIndex(x=>x.title.toLowerCase()===v.title.toLowerCase()&&sugGroup(x)===sugGroup(v)&&(!x.year||!v.year||Math.abs(x.year-v.year)<=1))===i).slice(0,8);
    showSuggestions(instant,instant.length?null:"جارٍ البحث…");
    if(cache.has(ql)) return; /* exact query already answered */
    clearTimeout(debounce);
    const mySeq=++seq;
    debounce=setTimeout(async()=>{
      const subFor=x=>{ const iso=x.releaseDate||RELEASE_ISO[x.title];
        if(iso&&daysUntil(iso)>0) return `يصدر ${dateLabelAr(iso)}${x.stage==="post"?" · ما بعد الإنتاج":x.stage==="filming"?" · جارٍ التصوير":x.stage==="pre"?" · لم يبدأ تصويره":""}`;
        return x.sub||""; };
      const mergeShow=remote=>{
        if(mySeq!==seq||titleInput.value.trim()!==q) return;
        const merged=[];
        for(const v of [...local,...remote]){
          const kept=merged.find(x=>canonTitle(x.title).toLowerCase()===canonTitle(v.title).toLowerCase()
            &&sugGroup(x)===sugGroup(v)
            &&(!x.year||!v.year||Math.abs(x.year-v.year)<=1));
          if(kept){ /* local hit first, remote identity fields enrich it */
            kept.year=kept.year||v.year; kept.releaseDate=kept.releaseDate||v.releaseDate;
            kept.stage=kept.stage||v.stage; kept.genres=kept.genres?.length?kept.genres:v.genres;
            kept.poster=kept.poster||v.poster; if(v.sub&&kept.sub!=="في مكتبتك") kept.sub=v.sub;
          } else merged.push({...v});
          if(merged.length>=8) break;
        }
        showSuggestions(merged,merged.length?null:`لا نتائج عن «${q}» — جرّب الاسم بالإنجليزية أو تحقق من الإملاء.`);
      };
      try{
        /* v110 ROOT CAUSE (Panic Carefully -> «Sam Esmail»): Wikipedia
           generator=search returns PERSON pages; the director's page
           matched, carried the film poster, and pg.title became the
           title. IMDb mainSearch type:TITLE returns titles only,
           with year/releaseDate/poster/genres/stage. */
        const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
        const aliasQ=TITLE_EN[q]||q;
        searchCtl?.abort(); searchCtl=new AbortController();
        const j=await fetchProxyJson(`${base}/search?q=${enc(aliasQ)}`,7000,
          {attempts:1,race:true,cacheBust:false,signal:searchCtl.signal});
        const remote=(j.items||[]).map(x=>({...x,title:canonTitle(x.title),
          /* v165: for anime the search hit's own poster (Animation-
             verified server-side) beats a title-only cached poster,
             which may be the live-action adaptation's art. */
          poster:posterAllowed(canonTitle(x.title),x.poster,x)?x.poster:posterFor(canonTitle(x.title),x),sub:subFor(x)}));
        if(remote.length){ window.__mmzSearchCache.set(ql,remote);
          if(window.__mmzSearchCache.size>60) window.__mmzSearchCache.delete(window.__mmzSearchCache.keys().next().value);
          mergeShow(remote); return; }
        throw new Error("no imdb hits");
      }catch{
        try{ /* fallback: Wikipedia, film/TV/anime pages ONLY — never people */
          const wc=new AbortController(); const wt=setTimeout(()=>wc.abort(),4000);
          const r=await fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${enc(q+" film")}&gsrlimit=8&prop=pageimages|description&pilicense=any&pithumbsize=200&format=json&origin=*`,{signal:wc.signal});
          clearTimeout(wt);
          const j=await r.json();
          const remote=Object.values(j.query?.pages||{}).sort((a,b)=>(a.index||9)-(b.index||9))
            .filter(pg=>/\bfilm\b|television series|tv series|anime (television series|film)/i.test(pg.description||"")
              &&!/\b(manga|manhwa|manhua|light novel|novel|comic book|graphic novel)\b/i.test((pg.title||"")+" "+(pg.description||""))
              &&!/^(born|.*\b(filmmaker|director|actor|actress|singer|writer)\b)/i.test(pg.description||""))
            .map(pg=>{ const t=pg.title, desc=pg.description||"";
              const ym=desc.match(/(19|20)\d{2}/);
              return {title:canonTitle(t.replace(/\s*\((film|TV series|anime|manga|[^)]*film|[^)]*series)\)$/i,"")),
                year:ym?Number(ym[0]):null,
                type:/anime/i.test(t+" "+desc)?"anime":/TV series|television/i.test(t+" "+desc)?"series":"movie",
                sub:"",poster:(()=>{ const ty=/anime/i.test(t+" "+desc)?"anime":/TV series|television/i.test(t+" "+desc)?"series":"movie";
                  const cand=pg.thumbnail?.source&&!/logo/i.test(pg.thumbnail.source)?pg.thumbnail.source:null;
                  return posterFor(canonTitle(t),{type:ty})||(posterAllowed(canonTitle(t),cand,{type:ty})?cand:null); })()};});
          mergeShow(remote);
        }catch{ mergeShow([]); }
      }
    },120);
  });
  wireOnce(titleInput,"keydown",e=>{
    if(e.key==="Escape"){ e.preventDefault(); exitSearch(false); return; }
    if(list.hidden||!suggestions.length) return;
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){
      e.preventDefault();
      active=e.key==="ArrowDown"?(active+1)%suggestions.length:(active-1+suggestions.length)%suggestions.length;
      list.querySelectorAll("[data-sug]").forEach((b,i)=>b.classList.toggle("active",i===active));
    }else if(e.key==="Enter"&&active>=0){ e.preventDefault(); choose(suggestions[active]); }
  });
  wireOnce(titleInput,"blur",()=>setTimeout(()=>list.hidden=true,120));
  wireOnce(titleInput,"focus",()=>{ armSearchBack(); if(titleInput.value.trim().length>=2) titleInput.dispatchEvent(new Event("input",{bubbles:true})); }); /* v151 restored query reopens suggestions */
  titleInput.addEventListener("focus",()=>{ /* v155: warm the proxy while he types */
    try{ const base=normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL;
      fetchProxyJson(base+"/health",3000,{attempts:1,race:true,cacheBust:false}).catch(()=>{}); }catch{} },{passive:true});
  wireOnce($("#addForm"),"submit",e=>{
    /* v148 (Ahmad 12:52): clean search — no «أريد مشاهدته/شاهدته»
       buttons under the bar. Enter opens the picked/first suggestion
       page; adding stays on the suggestion + and inside the page. */
    e.preventDefault();
    const title=titleInput.value.trim(), err=$("#addError");
    if(!title){ err.hidden=false; err.textContent="اكتب اسم العنوان أولًا."; return; }
    const sg=(picked&&picked.title.toLowerCase()===title.toLowerCase())?picked:suggestions[0];
    if(!sg){ err.hidden=false; err.textContent="اختر عنوانًا من الاقتراحات، أو تحقق من الاسم."; return; }
    err.hidden=true;
    clearSearchForDetail();
    openTitleDetail(sg.title,sg.year||null,sg.type||"movie",sg);
  });
  /* Sync — v70: manual apply from the drawer only. */
  const openFirstReady=()=>{
    const first=readySync()[0]||pendingSync()[0];
    if(!first) return;
    if(!first.target){ state.drawerTab="accounts"; render(); return; }
    if(openEntry(first)){
      const left=readySync().length;
      notify(`فُتح «${first.title}» على ${targetName(first.target)} — طبّقه هناك، ثم ارجع واضغط «تم تطبيقه».${left?` تبقّى ${left} بعده.`:""}`);
    }else notify("المتصفح منع الفتح — اضغط «طبّق» بجانب العنوان في القائمة.");
    render();
  };
  const syncNow=$("#syncNow"); if(syncNow) syncNow.onclick=openFirstReady;
  root.querySelectorAll("[data-sync-target]").forEach(b=>b.onclick=()=>{
    const key=b.dataset.syncTarget, cur=syncTargetKeys();
    state.syncTargets=cur.includes(key)?cur.filter(k=>k!==key):[...cur,key];
    save(); render();
    notify(state.syncTargets.includes(key)
      ?`ستُحفظ تغييراتك القادمة أيضًا لقائمة المزامنة على ${targetName(key)} — ولا تُطبَّق هناك إلا بضغطة يدوية منك في الدرج.`
      :`لن تُحفظ تغييراتك القادمة للمزامنة على ${targetName(key)}. ما هو محفوظ أصلًا باقٍ في الدرج.`);
  });
  root.querySelectorAll("[data-scroll-to]").forEach(b=>b.onclick=()=>{
    const t=document.getElementById(b.dataset.scrollTo);
    if(t) t.scrollIntoView({behavior:"smooth",block:"start"});
  });
  root.querySelectorAll("[data-apply-entry]").forEach(a=>wireOnce(a,"click",()=>{
    const i=state.sync.find(x=>String(x.id)===a.dataset.applyEntry);
    if(i&&i.status==="pending") markOpened(i); // opened, no confirmation question
  }));
  root.querySelectorAll("[data-requeue]").forEach(b=>b.onclick=()=>{
    const i=state.sync.find(x=>String(x.id)===b.dataset.requeue);
    if(i){ i.status="pending"; i.phase=isOnline()?"ready":"waiting-net";
      if(state.openedSync&&String(state.openedSync.id)===String(i.id)) state.openedSync=null;
      save(); render(); notify(`عاد «${i.title}» للانتظار على ${targetName(i.target)}.`); }
  });
  root.querySelectorAll("[data-sync-done]").forEach(b=>b.onclick=()=>{
    const i=state.sync.find(x=>String(x.id)===b.dataset.syncDone); if(!i) return;
    i.status="applied"; i.appliedAt=new Date().toISOString();
    if(state.openedSync&&String(state.openedSync.id)===String(i.id)) state.openedSync=null;
    save(); const left=pendingSync().length; render();
    notify(`تم تطبيقه ✓ «${i.title}» على ${targetName(i.target)}.${left?` تبقّى ${left}.`:" لا شيء في الانتظار."}`); });
  root.querySelectorAll("[data-sync-skip]").forEach(b=>b.onclick=()=>{
    const i=state.sync.find(x=>String(x.id)===b.dataset.syncSkip); if(!i) return;
    i.status="skipped"; i.skippedAt=new Date().toISOString();
    if(state.openedSync&&String(state.openedSync.id)===String(i.id)) state.openedSync=null;
    save(); render();
    offerUndo(`تخطّيت «${i.title}» على ${targetName(i.target)}.`,()=>{
      i.status="pending"; i.phase=isOnline()?"ready":"waiting-net"; save(); render(); }); });
  /* Offline / update */
  const dlStart=$("#dlStart"); if(dlStart) dlStart.onclick=runDownload;
  const dlPause=$("#dlPause"); if(dlPause) dlPause.onclick=()=>{ clearInterval(dlTimer); state.dl.status="paused"; store.set("download",state.dl); render(); };
  const cu=$("#checkUpdate"); if(cu) cu.onclick=()=>checkUpdate(true);
  const ib=$("#installBtn"); if(ib) ib.onclick=promptInstall;
  const eb=$("#exportBtn"); if(eb) eb.onclick=()=>{
    const blob=new Blob([JSON.stringify(backupData(),null,2)],{type:"application/json"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download=`mmz-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click(); URL.revokeObjectURL(a.href);
    store.set("last-export",new Date().toISOString());
    notify("صُدِّرت نسختك الاحتياطية ✓ احفظ الملف في مكان آمن.");
  };
  const ecsv=$("#exportCsvBtn"); if(ecsv) ecsv.onclick=()=>{
    if(!state.movies.length){ notify("قائمتك فارغة — أضف عنوانًا أولًا ثم صدّرها."); return; }
    const q=v=>`"${String(v??"").replace(/"/g,'""')}"`;
    const head=["Title","Year","Title Type","Status","Your Rating","IMDb Rating","Rotten Tomatoes","Letterboxd","Watched Date","Release Date","Favorite","Genres","Source","Review"];
    const lines=state.movies.map(m=>[m.title,m.year||"",m.type==="series"?"TV Series":m.type==="anime"?"Anime":"Movie",
      m.status==="watched"?"watched":"want",m.rating||"",m.imdb??metaFor(m.title).imdb??"",
      m.rt??metaFor(m.title).rt??"",metaFor(m.title).lb??"",
      (m.watchedAt||"").slice(0,10),m.releaseDate||"",m.fav?"yes":"",
      (m.genres||[]).join("; "),m.source||"",m.note||""].map(q).join(","));
    const blob=new Blob(["\ufeff"+[head.map(q).join(","),...lines].join("\r\n")],{type:"text/csv;charset=utf-8"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download=`mmz-list-${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(a.href);
    notify(`صُدِّرت قائمتك CSV ✓ (${state.movies.length} عنوان)`);
  };
  const imp=$("#importFile"); if(imp) imp.onchange=async()=>{
    const file=imp.files[0]; if(!file) return;
    try{
      const data=JSON.parse(await file.text());
      if(!Array.isArray(data.movies)||data.movies.some(m=>!m||typeof m!=="object"||!m.title)) throw new Error("bad backup"); for(const k of ["sync","recs","diary","top4","notForMe","watchedSet","customLists","reminders","following"]) if(data[k]!==undefined&&!Array.isArray(data[k])) throw new Error("bad backup");
      const before=backupData();
      state.movies=data.movies; state.sync=(data.sync||[]).filter(i=>i&&i.action!=="episode_watched"); state.accounts=data.accounts||{}; state.recs=data.recs||[]; state.knownTitles=data.knownTitles||state.knownTitles||[]; state.watchedSet=data.watchedSet||state.watchedSet||[]; unionWatchedRegistry(data.watchedRegistry||[]); harvestKnown(); state.removedTitles=data.removedTitles||state.removedTitles||[]; state.syncTargets=data.syncTargets??null; state.autoApply=false;
      state.diary=data.diary||[]; state.top4=data.top4||[]; state.customLists=data.customLists||state.customLists||[]; state.notForMe=data.notForMe||[]; state.genrePrefs=data.genrePrefs||{liked:[],disliked:[]}; state.location=data.location||{country:"EG",city:"",label:"مصر"}; state.profileName=data.profileName||""; state.profileAvatar=normalizeAvatar(data.profileAvatar); state.profileAvatarRemovedAt=Number(data.profileAvatarRemovedAt)>0?Number(data.profileAvatarRemovedAt):null; if(state.profileAvatarRemovedAt&&!state.profileAvatar?.at) state.profileAvatar=null; state.namePromptDismissed=!!data.namePromptDismissed; state.watchedSet=data.watchedSet||[]; state.libraryMigrationV21=true; state.watchlistImports=data.watchlistImports||{}; state.pendingLink=data.pendingLink||null; state.proxyUrl=normalizeProxyUrl(data.proxyUrl)||normalizeProxyUrl(state.proxyUrl)||DEFAULT_PROXY_URL; if(normalizeProxyUrl(data.proxyUrl)!==String(data.proxyUrl||"").trim().replace(/\/+$/,"")) state.proxyHealth=null; state.onboarded=data.onboarded??true; state.reminders=data.reminders||[]; state.following=data.following||[]; state.sharePublic=data.sharePublic??true; state.showSyncBadge=data.showSyncBadge??true; state.shareList=data.shareList||"watchlist"; state.openedSync=data.openedSync||null; state.installBannerDismissed=!!data.installBannerDismissed; if(data.titleInfo&&typeof data.titleInfo==="object") store.set("titleInfo",data.titleInfo); if(data.posters&&typeof data.posters==="object") store.set("posters",data.posters); if(data.ratingsCache&&typeof data.ratingsCache==="object"&&!Array.isArray(data.ratingsCache)){ Object.assign(ratingsCache,data.ratingsCache); store.set("ratings-cache",ratingsCache); } migrateSync(); repairPersonTitleEntries(); migrateEnglishTitles();
      save(); render();
      offerUndo("استرجعت النسخة الاحتياطية. ليست هذه التي تقصدها؟",()=>{
        state.movies=before.movies; state.sync=before.sync; state.accounts=before.accounts; state.recs=before.recs; state.syncTargets=before.syncTargets??null; state.autoApply=false;
        state.diary=before.diary||[]; state.top4=before.top4||[]; state.notForMe=before.notForMe||[]; state.genrePrefs=before.genrePrefs||{liked:[],disliked:[]}; state.location=before.location||{country:"EG",city:"",label:"مصر"}; state.profileName=before.profileName||""; state.profileAvatar=normalizeAvatar(before.profileAvatar); state.profileAvatarRemovedAt=Number(before.profileAvatarRemovedAt)>0?Number(before.profileAvatarRemovedAt):null; if(state.profileAvatarRemovedAt&&!state.profileAvatar?.at) state.profileAvatar=null; state.namePromptDismissed=!!before.namePromptDismissed; state.watchedSet=before.watchedSet||[]; state.removedTitles=before.removedTitles||[]; state.knownTitles=before.knownTitles||[]; state.customLists=before.customLists||[]; state.reminders=before.reminders||[]; state.following=before.following||[]; state.sharePublic=before.sharePublic??true; state.showSyncBadge=before.showSyncBadge??true; state.shareList=before.shareList||"watchlist"; state.openedSync=before.openedSync||null; state.installBannerDismissed=!!before.installBannerDismissed; state.onboarded=before.onboarded??true; state.proxyUrl=normalizeProxyUrl(before.proxyUrl)||state.proxyUrl; state.pendingLink=before.pendingLink||null; state.libraryMigrationV21=before.libraryMigrationV21??true; state.watchlistImports=before.watchlistImports||{};
        save(); render(); notify("عادت بياناتك التي قبل الاسترجاع ✓");
      });
      notify(`استُرجعت بياناتك: ${state.movies.length} عنوان ✓`);
    }catch{ notify("هذا الملف ليس نسخة MMZ احتياطية صالحة، وبياناتك كما هي."); }
  };
  /* Mood */
  root.querySelectorAll("[data-mood]").forEach(b=>b.onclick=()=>{ state.mood=b.dataset.mood; state.moodChosen=true;
    document.querySelectorAll("[data-mood]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.mood===state.mood)); });
  const recBtn=$("#recommend"); if(recBtn) recBtn.onclick=()=>{
    state.recs=recommendForMood();
    saveKeys({"recs":state.recs}); refreshSectionById("mood",moodSection);
    notify(state.recs.some(r=>r.strong)
      ?"ترشيحات وفق ذوقك أولًا، ثم أكملنا بترشيحات قوية عالية التقييم ⭐"
      :"هذه ترشيحات الليلة وفق ذوقك، اختر ما يجذبك.");
  };
  root.querySelectorAll("[data-rec-add]").forEach(b=>b.onclick=()=>{
    const r=state.recs[+b.dataset.recAdd]; if(!r) return;
    smoothCardAction(b,()=>{
      addMovie(r.title,r.year,r.type,"want");
      state.recs=state.recs.filter(x=>x!==r); commitSave();
    });
  });
  root.querySelectorAll("[data-rec-dismiss]").forEach(b=>b.onclick=()=>{
    const r=state.recs[+b.dataset.recDismiss]; if(!r) return;
    smoothCardAction(b,()=>{
      state.recs=state.recs.filter(x=>x!==r); commitSave();
      offerUndo(`أزلت «${r.title}» من الترشيحات.`,()=>{
        state.recs.unshift(r); commitSave(); if(!inPlaceAction()) render(); });
    },{removeDuplicates:false});
  });
  root.querySelectorAll("[data-upd-add]").forEach(b=>b.onclick=()=>{
    const u=UPDATES[+b.dataset.updAdd]; if(!u) return;
    smoothCardAction(b,()=>addComingSoon(u));
  });
  /* Accounts */
  root.querySelectorAll("[data-signin-go]").forEach(a=>wireOnce(a,"click",()=>{
    /* Save pending BEFORE leaving; no re-render here so typed
       username/profile in the form is never wiped. Guidance is
       already written in the card above the button. */
    setPendingLink(a.dataset.signinGo);
  }));
  root.querySelectorAll("[data-acct-edit]").forEach(b=>b.onclick=()=>openAcctCard(b.dataset.acctEdit));
  root.querySelectorAll("[data-acct-close]").forEach(b=>b.onclick=()=>closeAcctCard(false));
  root.querySelectorAll("[data-acct-form]").forEach(f=>wireOnce(f,"submit",e=>{
    e.preventDefault();
    const key=f.dataset.acctForm, username=f.username.value.trim(), profileUrl=f.profileUrl.value.trim();
    if(!username&&!profileUrl){ notify("اكتب اسم المستخدم أو رابط الملف الشخصي، واحد منهما يكفي."); return; }
    if(profileUrl&&!/^https:\/\/\S+$/.test(profileUrl)){ notify("يجب أن يبدأ رابط الملف الشخصي بـ https://"); return; }
    state.accounts[key]={username,profileUrl,at:new Date().toISOString()}; clearPendingLink(key);
    state.editingAccount=null; acctPopping=true; history.back();
    expandPlaceholders();
    save(); render();
    const svc=SERVICES.find(s=>s.key===key);
    notify(`تم الربط بـ${svc?.name||key} ✓${username?" ("+username+")":""}${WATCHLIST_SERVICES.includes(key)?" جارٍ استيراد قائمة مشاهدتك…":""}`);
    if(WATCHLIST_SERVICES.includes(key)) importWatchlist(key);
  }));
  root.querySelectorAll("[data-paste-profile]").forEach(b=>b.onclick=async()=>{
    const key=b.dataset.pasteProfile, form=document.querySelector(`[data-acct-form="${key}"]`);
    if(!form) return;
    try{
      const text=(await navigator.clipboard.readText()||"").trim();
      if(!text){ notify("الحافظة فارغة — انسخ رابط ملفك أو اسم المستخدم أولًا، أو الصقه يدويًا في الحقل."); return; }
      if(/^https:\/\/\S+$/.test(text)) form.profileUrl.value=text;
      else form.username.value=text.slice(0,120);
      form.requestSubmit();
    }catch{ notify("المتصفح لم يسمح بقراءة الحافظة — الصق يدويًا بالضغط المطوّل داخل الحقل ثم احفظ."); }
  });
  root.querySelectorAll("[data-import-watchlist]").forEach(b=>b.onclick=()=>importWatchlist(b.dataset.importWatchlist));
  const proxySave=$("#proxySave");
  if(proxySave) proxySave.onclick=async()=>{
    const raw=normalizeProxyUrl($("#proxyUrl")?.value||"")||DEFAULT_PROXY_URL;
    if(raw&&!/^https:\/\/\S+$/.test(raw)){ notify("رابط الخادم يجب أن يبدأ بـ https://"); return; }
    state.proxyUrl=raw; state.proxyHealth=null; save(); render();
    if(!raw){ notify("أُزيل رابط الخادم الوسيط — الاستيراد المباشر وCSV كما هما."); return; }
    notify("جارٍ اختبار الخادم الوسيط…");
    try{
      const j=await fetchProxyJson(raw+"/health",15000);
      const ready=Object.entries(j.adapters||{}).filter(([,v])=>v).map(([k])=>k).join(" · ");
      state.proxyHealth={ok:true,at:new Date().toISOString(),
        msg:`✓ الخادم يعمل${ready?" — جاهز: "+ready:""}. استورد الآن من أي حساب مرتبط.`};
      save(); render(); notify("✓ الخادم الوسيط يعمل — الاستيراد من حساباتك جاهز.");
    }catch(e){
      state.proxyHealth={ok:false,at:new Date().toISOString(),
        msg:`تعذّر الاختبار الآن (${e?.name==="AbortError"?"انتهت المهلة":"اتصال مؤقت"}) — الاستيراد نفسه يعيد المحاولة تلقائيًا، جرّب الاستيراد أو أعد الاختبار بعد قليل.`};
      save(); render(); notify("لم يرد الخادم الوسيط — التفاصيل في «حساباتي».",{label:"افتح حساباتي",run:()=>openDrawer("accounts","accounts")});
    }
  };
  root.querySelectorAll("[data-csv-fallback]").forEach(b=>b.onclick=()=>{
    const svc=SERVICES.find(s=>s.key===b.dataset.csvFallback);
    notify(`صدّر قائمة المشاهدة CSV من ${svc?.name||"الخدمة"} ثم اختر الملف — ستظهر معاينة قبل الدمج.`);
    state.drawerTab="offline"; render();
    setTimeout(()=>{ const input=$("#csvFile"); if(input) input.click(); },80);
  });
  root.querySelectorAll("[data-acct-unlink]").forEach(b=>b.onclick=()=>{
    const key=b.dataset.acctUnlink;
    const goneUser=accountDisplay(key);
    state.accounts[key]={username:"",profileUrl:"",unlinkedAt:new Date().toISOString(),at:new Date().toISOString()}; clearPendingLink(key); state.editingAccount=null; acctPopping=true; history.back();
    save(); render(); notify("فُكّ الربط فورًا — لن تتم مزامنة التغييرات الجديدة عليه، وما في الانتظار كما هو ⚡");
  });
  /* v79 custom lists */
  const lcf=$("#listCreateForm");
  if(lcf) wireOnce(lcf,"submit",e=>{ e.preventDefault();
    const name=$("#listNameInput").value.trim().slice(0,60);
    if(!name){ notify("اكتب اسم القائمة أولًا."); return; }
    const l={id:Date.now(),name,desc:$("#listDescInput").value.trim().slice(0,200),items:[],at:new Date().toISOString()};
    state.customLists.unshift(l); state.openListId=l.id; save(); render();
    notify(`أُنشئت قائمة «${name}» 📚 أضف إليها من مكتبتك.`,{label:"افتح قوائمي",run:()=>openView("lists","lists")}); });
  root.querySelectorAll("[data-list-open]").forEach(b=>b.onclick=()=>{ state.openListId=+b.dataset.listOpen; render();
    const body=$("#sideViewBody"); if(body) body.scrollTop=0; });
  root.querySelectorAll("[data-list-back]").forEach(b=>b.onclick=()=>{ state.openListId=null; render(); });
  root.querySelectorAll("[data-list-remove]").forEach(b=>b.onclick=()=>{
    const [lid,idx]=b.dataset.listRemove.split(":"); const l=listById(lid); if(!l) return;
    smoothCardAction(b,()=>{
      const at=l.items.findIndex(x=>normTitle(x.title)===normTitle(b.closest("[data-card-title]")?.dataset.cardTitle||""));
      const [gone]=l.items.splice(at>=0?at:+idx,1); save();
      if(gone) offerUndo(`أزلت «${gone.title}» من «${l.name}».`,()=>{ l.items.splice(Math.min(at>=0?at:+idx,l.items.length),0,gone); save(); if(!inPlaceAction()) render(); });
    },{removeDuplicates:false}); });
  root.querySelectorAll("[data-list-delete]").forEach(b=>b.onclick=()=>{
    const l=listById(b.dataset.listDelete); if(!l) return;
    if(!confirm(`حذف قائمة «${l.name}» نهائيًا؟`)) return;
    state.customLists=state.customLists.filter(x=>x.id!==l.id); state.openListId=null; save(); render();
    offerUndo(`حُذفت قائمة «${l.name}».`,()=>{ state.customLists.unshift(l); save(); render(); }); });
  root.querySelectorAll("[data-list-rename]").forEach(b=>b.onclick=()=>{
    const l=listById(b.dataset.listRename); if(!l) return;
    const name=(prompt("اسم القائمة:",l.name)||"").trim().slice(0,60); if(!name) return;
    l.name=name; save(); render(); notify(`أصبح اسمها «${name}» ✓`); });
  root.querySelectorAll("[data-list-share]").forEach(b=>b.onclick=async()=>{
    const l=listById(b.dataset.listShare); if(!l) return;
    const url=location.origin+location.pathname+"?listdata="+encodeList(l);
    const text=`قائمتي على MMZ 📚 «${l.name}» (${l.items.length} عنوان):\n${url}`;
    try{ if(navigator.share){ await navigator.share({title:"MMZ — My Movie Zone",text,url}); return; } throw 0; }
    catch{ try{ await navigator.clipboard.writeText(text); notify("نُسخ رابط القائمة ✓ الصقه لأي شخص وسيستوردها عنده."); }
      catch{ prompt("انسخ رابط القائمة:",url); } } });
  const laf=$("#listAddForm");
  if(laf) wireOnce(laf,"submit",e=>{ e.preventDefault();
    const l=listById(state.openListId); const m=state.movies.find(x=>String(x.id)===$("#listAddSelect").value);
    if(!l||!m) return;
    if(l.items.some(x=>normTitle(x.title)===normTitle(m.title))){ notify("في القائمة بالفعل."); return; }
    l.items.push({title:m.title,year:m.year||null,type:m.type||"movie",addedAt:new Date().toISOString(),
      releaseDate:m.releaseDate||null,stage:m.stage||null,originalTitle:m.originalTitle||null,genres:m.genres||[]}); save(); render();
    notify(`أُضيف «${m.title}» إلى «${l.name}» 📚`); });
  const sli=$("#sharedListImport");
  if(sli) sli.onclick=()=>{ const sh=state.sharedList; if(!sh) return;
    const l={id:Date.now(),name:sh.name,desc:sh.desc,items:sh.items,at:new Date().toISOString()};
    state.customLists.unshift(l); state.sharedList=null; state.openListId=l.id; save(); render();
    notify(`أُضيفت قائمة «${l.name}» إلى قوائمك 📚 (${l.items.length} عنوان)`); };
  const sld=$("#sharedListDismiss");
  if(sld) sld.onclick=()=>{ state.sharedList=null; render(); };
  /* Library */
  root.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{ state.filter=b.dataset.filter; state.pageLimits.library=PAGE_SIZE; refreshSectionById("library",librarySection); });
  const ls=$("#libSearch");
  let searchTimer=null;
  if(ls) wireOnce(ls,"input",()=>{ clearTimeout(searchTimer);
    searchTimer=setTimeout(()=>{ state.search=ls.value; state.pageLimits.library=PAGE_SIZE;
      const pos=ls.selectionStart; refreshSectionById("library",librarySection);
      const n=$("#libSearch"); if(n){ n.focus({preventScroll:true}); try{n.setSelectionRange(pos,pos);}catch{} } },180); });
  root.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>{
    const m=state.movies.find(x=>String(x.id)===b.dataset.detail); if(m) openDetail(m);
  });
  root.querySelectorAll("[data-open-title]").forEach(b=>b.onclick=()=>openTitleDetail(b.dataset.openTitle,b.dataset.openYear?Number(b.dataset.openYear):null,b.dataset.openType||"movie"));
  root.querySelectorAll("[data-lib-remove]").forEach(b=>b.onclick=()=>
    smoothCardAction(b,()=>removeFromLibrary(b.dataset.libRemove)));
}

let updateChecking=false;
function saveOverlayForReload(){
  saveNavNow(); /* v151: update reload restores full stack */
  try{ const d=$("#drawer"), body=$("#sideViewBody");
    if(state.drawer) sessionStorage.setItem("mmz-restore-overlay",
      JSON.stringify({drawer:true,tab:state.drawerTab,scroll:d?d.scrollTop:0}));
    else if(state.view) sessionStorage.setItem("mmz-restore-overlay",
      JSON.stringify({view:state.view,scroll:body?body.scrollTop:0}));
    else sessionStorage.removeItem("mmz-restore-overlay");
  }catch{}
}
async function applyPendingUpdate(manual){
  const v=pendingUpdateVersion; if(!v) return; pendingUpdateVersion=null;
  let lastTry=0,tries=0;
  try{ lastTry=+sessionStorage.getItem("mmz-update-at")||0;
    tries=+(sessionStorage.getItem("mmz-update-tries:"+v)||0); }catch{}
  if(Date.now()-lastTry<8000) return;
  /* v133 anti-loop: if this exact version already reloaded twice and
     still is not running (stuck SW/cache), STOP auto-reloading —
     the app keeps working on the current version, manual check
     remains. A reload loop looks exactly like a random stop. */
  if(tries>=2){ /* v139: auto checks must not re-show this banner
       every 60s forever (stuck banner); manual check still tells. */
    let told=false; try{ told=sessionStorage.getItem("mmz-update-told:"+v)==="1";
      sessionStorage.setItem("mmz-update-told:"+v,"1"); }catch{}
    if(manual||!told) notify("توجد نسخة أحدث ("+v+") لكن التحديث لم يثبت بعد — التطبيق يعمل بنسخته الحالية، وجرّب «افحص التحديث الآن» لاحقًا.");
    return; }
  try{ sessionStorage.setItem("mmz-update-at",String(Date.now()));
    sessionStorage.setItem("mmz-update-tries:"+v,String(tries+1));
    sessionStorage.setItem("mmz-updated-to",v); }catch{}
  try{ window.__mmzPtrReset&&window.__mmzPtrReset(); }catch{} /* v139: never PTR + update banner together */
  notify("توجد نسخة أحدث ⚡ يحدّث الآن وبياناتك كما هي…");
  try{ const reg=await navigator.serviceWorker?.getRegistration();
    if(reg){ await reg.update();
      /* v137: reload only AFTER the new worker activates (its shell
         precache is light now) — reloading at 600ms on weak 4G
         landed back on the old shell and fed the update loop. */
      const w=reg.installing||reg.waiting;
      if(w){ if(reg.waiting) reg.waiting.postMessage("SKIP_WAITING");
        await Promise.race([
          new Promise(res=>{ const chk=()=>{ if(w.state==="activated"||w.state==="redundant") res(); };
            w.addEventListener("statechange",chk); chk(); }),
          new Promise(res=>setTimeout(res,10000))]); }
    } }catch{}
  saveOverlayForReload();
  setTimeout(()=>location.reload(),300);
}
async function checkUpdate(manual){
  if(updateChecking) return;
  updateChecking=true;
  try{
    const r=await fetchT("version.json?t="+Date.now(),{cache:"no-store"},6000);
    const j=await r.json().catch(()=>({}));
    if(j.version&&/^v\d+-/.test(j.version)&&j.version!==VERSION){
      /* v105: an auto-update reload must never yank the user out of
         settings/an overlay mid-scroll to the home page. Defer until
         overlays are closed and the user is idle; a manual check
         reloads at once but restores the overlay after reload. */
      pendingUpdateVersion=j.version;
      if(!manual&&(modalOpen()||state.undo||Date.now()-lastInteractAt<3000||Date.now()-lastScrollAt<3000)) return;
      await applyPendingUpdate(manual);
    }else if(manual) notify("أنت على أحدث نسخة ✓ ("+VERSION+")");
  }catch{ if(manual) notify("تعذّر فحص التحديث الآن (ربما لا يوجد اتصال)."); }
  finally{ updateChecking=false; }
}
/* Update لحظة بلحظة: on open, on return to tab, on focus, every 60s. */
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState!=="visible") return;
  checkUpdate(false); resumePendingLink();
  const r=processSync("visible");
  if(r.changed) backgroundRender();
});
/* Reconnect: silent queue bookkeeping only — no popup, no opening. */
window.addEventListener("online",()=>{ processSync("reconnect"); backgroundRender(); });
window.addEventListener("offline",()=>{ processSync("offline"); backgroundRender(); });
/* 30s retry while open (silent unless something actually changed). */
setInterval(()=>{
  if(document.visibilityState!=="visible") return;
  const r=processSync("retry");
  const ae=document.activeElement;
  if(r.changed&&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))) backgroundRender();
},30000);
window.addEventListener("focus",()=>{ checkUpdate(false); resumePendingLink(); });
window.addEventListener("pageshow",()=>resumePendingLink());
/* v106 (Ahmad 23:22): «المفروض انا لما بوقف سكرول السهم بيختفي» —
   ↑ shows while scrolling down and auto-hides ~1.8s after scrolling
   stops, so it never permanently covers numbers/controls. Hidden
   outright while drawer/side page/detail/sheet is open. */
let toTopTimer=null, toTopLastY={};
function hideToTop(){ const b=$("#toTopBtn"); if(b) b.classList.remove("show");
  clearTimeout(toTopTimer); }
/* v167 (Ahmad 15:36): ↑ sat on «عرض الكل» and on card buttons.
   A fixed button covers SOMETHING at some scroll position, so it
   now appears only while scrolling UP (the intent to go back),
   hides the moment scrolling turns down or stops (~1.4s), and is
   smaller and clear of the ratings pill. Never a permanent cover. */
function pokeToTop(y,src){
  if(y<=600){ const b0=$("#toTopBtn"); if(b0) b0.classList.remove("show"); }
  const b=$("#toTopBtn"); if(!b) return;
  const key=src||"page", prev=toTopLastY[key]??y; toTopLastY[key]=y;
  if(state.drawer||state.where||state.show||detailIsOpen(document.querySelector("#detail"))){
    b.classList.remove("show"); return; }
  if(y>600&&y<prev-4){ b.classList.add("show");
    clearTimeout(toTopTimer);
    toTopTimer=setTimeout(()=>b.classList.remove("show"),1400);
  } else if(y<=600||y>prev+4) b.classList.remove("show");
  else if(b.classList.contains("show")){
    clearTimeout(toTopTimer);
    toTopTimer=setTimeout(()=>b.classList.remove("show"),1400); }
}
window.addEventListener("scroll",e=>{
  const t=e.target;
  if(t&&t.id==="sideViewBody") pokeToTop(t.scrollTop||0,"side");
  else if(t===document||t===window||!t||t===document.documentElement)
    pokeToTop(window.scrollY||0);
},{passive:true,capture:true});
setInterval(()=>{ if(document.visibilityState==="visible") checkUpdate(false); },60000);

/* v67/v68: a shared profile link (?u=p.…&name=…&list=watched|rated|
   watchlist) opens that person's public list on the chosen tab —
   following them is one tap inside. Unknown list falls to watchlist. */
try{
  const q=new URLSearchParams(location.search), uid=imdbIdFromText(q.get("u")||"");
  const ld=q.get("listdata");
  if(ld){ const sh=decodeList(ld); if(sh){ state.sharedList=sh; state.view="lists"; state.viewOpener="lists"; } }
  if(uid){ state.view="follow"; state.viewOpener="follow";
    setTimeout(()=>viewPerson(uid,(q.get("name")||uid).slice(0,40),normShareList(q.get("list")),avatarFromToken(q.get("av"))),0); }
}catch{}
/* v100: another open copy (tab vs installed PWA) saved newer data —
   reload it here instead of letting this stale copy overwrite it. */
window.addEventListener("storage",e=>{
  if(e.key!=="mmz-rev"||!e.newValue) return;
  let rev; try{ rev=JSON.parse(e.newValue); }catch{ return; }
  if(!rev||rev.tab===TAB_ID||!(rev.n>dataRevN)) return;
  dataRevN=rev.n; baseRevN=rev.n;
  /* v145: union-merge, never blind-replace — a stale copy bumping rev
     must not delete watched/library evidence in this copy. */
  mergeStoredBeforeSave(true); mergeCriticalBeforeSave(); harvestKnown();
  state.sync=(store.get("sync",state.sync)||[]).filter(i=>i&&i.action!=="episode_watched");
  { const storedAccts=store.get("accounts",{})||{};
    for(const k of Object.keys(storedAccts)) if(storedAccts[k]&&typeof storedAccts[k]==="object") state.accounts[k]=storedAccts[k]; }
  state.customLists=store.get("custom-lists",state.customLists);
  state.reminders=store.get("reminders",state.reminders);
  state.notForMe=store.get("not-for-me",state.notForMe);
  state.top4=store.get("top4",state.top4);
  state.genrePrefs=store.get("genre-prefs",state.genrePrefs);
  state.profileName=store.get("profile-name",state.profileName);
  { const av=normalizeAvatar(store.get("profile-avatar",null));
    const rm=Number(store.get("profile-avatar-removed-at",null))>0?Number(store.get("profile-avatar-removed-at",null)):null;
    if(av&&(av.at||0)>=(rm||0)){ state.profileAvatar=av; state.profileAvatarRemovedAt=null; }
    else if(rm){ state.profileAvatar=null; state.profileAvatarRemovedAt=rm; } }
  state.recs=store.get("recs",state.recs);
  mmzGuard("storage-migrate",()=>{repairPersonTitleEntries();migrateEnglishTitles();});
  watchedCache=null; titleIndex=null; libIndex=null;
  scheduleRender();
});
/* v105: merge pre-existing duplicate copies of one title (year ±1 /
   spelling variant, e.g. from older exact-year import matching) into
   ONE entry — watched/rating/fav/note win, so a watchlist title can
   never sit in the list twice or linger as a second «want» copy. */
mmzGuard("dedupe-boot",()=>{ if(Array.isArray(state.movies)&&state.movies.length>1){
  const kept=[], keptByKey=new Map(), keptById=new Map(), keptByOrig=new Map();
  for(const m of state.movies){
    const tk=titleKey(m.title);
    /* v116: same IMDb id, or one's original title = other's title
       (English/original copies), is ONE title however years differ. */
    /* v138: was kept.find over all kept per title (O(n^2) titleKey
       at boot = long freeze). Maps by id / title / original. */
    const near=x=>x&&(!x.year||!m.year||Math.abs(x.year-m.year)<=1);
    const k=(imdbIdOf(m)?keptById.get(imdbIdOf(m)):null)
      ||(m.originalTitle?(keptByKey.get(titleKey(m.originalTitle))||[]).find(near):null)
      ||(keptByOrig.get(tk)||[]).find(near)
      ||(keptByKey.get(tk)||[]).find(near);
    if(!k){ kept.push(m);
      if(imdbIdOf(m)) keptById.set(imdbIdOf(m),m);
      if(!keptByKey.has(tk)) keptByKey.set(tk,[]);
      keptByKey.get(tk).push(m);
      if(m.originalTitle){ const ok2=titleKey(m.originalTitle);
        if(!keptByOrig.has(ok2)) keptByOrig.set(ok2,[]); keptByOrig.get(ok2).push(m); }
      continue; }
    if(m.status==="watched"&&k.status!=="watched"){ k.status="watched"; k.watchedAt=m.watchedAt||k.watchedAt; }
    if(m.rating&&!k.rating) k.rating=m.rating;
    if(m.fav) k.fav=true;
    if(m.note&&!k.note) k.note=m.note;
    if(!k.year&&m.year) k.year=m.year;
    if(!k.poster&&m.poster) k.poster=m.poster;
    if(!(k.genres||[]).length&&(m.genres||[]).length) k.genres=m.genres;
    k.originalTitle=k.originalTitle||m.originalTitle||(titleKey(m.title)!==titleKey(k.title)?m.title:null);
    k.ext={...(m.ext||{}),...(k.ext||{})};
    k.imdb=k.imdb??m.imdb; k.rt=k.rt??m.rt; k.lb=k.lb??m.lb;
    k.releaseDate=k.releaseDate||m.releaseDate; k.watchedAt=k.watchedAt||m.watchedAt;
    k.sources=[...new Set([...(k.sources||[]),...(m.sources||[])])];
  }
  if(kept.length!==state.movies.length){ state.movies=kept; setTimeout(()=>{ try{commitSave();}catch{} },0); }
} });
/* v132 (Ahmad 11:38 black screen): boot must NEVER die black.
   Migrations/render guarded; on crash retry once with recs cleared
   (rebuildable), else let index watchdog show repair overlay. */
/* v137 mandatory self-restore: if the library is empty/missing or
   was quarantined as corrupt, but the automatic snapshot holds the
   user's titles, restore them WITHOUT asking — protection is not
   an option the user must tap. A deliberately emptied library is
   respected: its snapshot is empty too (backup follows every save),
   and profile/prefs keys still exist, so this never resurrects. */
mmzGuard("auto-restore",()=>{
  if(state.movies.length) return;
  const snap=store.get("backup",null);
  const saved=snap?.data?.movies;
  if(!Array.isArray(saved)||!saved.length) return;
  let quarantined=false, moviesKey=true;
  try{ quarantined=!!localStorage.getItem("mmz-quarantine-movies");
    moviesKey=localStorage.getItem("mmz-movies")!==null; }catch{}
  const otherUserData=!!(state.profileName||state.onboarded
    ||Object.keys(state.accounts||{}).length||state.diary.length);
  if(!quarantined&&moviesKey&&otherUserData) return; /* deliberate empty */
  const d=snap.data;
  state.movies=saved; state.diary=d.diary||state.diary;
  state.sync=(d.sync||state.sync||[]).filter(i=>i&&i.action!=="episode_watched"); state.accounts=d.accounts||state.accounts;
  state.customLists=d.customLists||state.customLists;
  state.reminders=d.reminders||state.reminders;
  state.following=d.following||state.following;
  state.top4=d.top4||state.top4; state.notForMe=d.notForMe||state.notForMe;
  state.genrePrefs=d.genrePrefs||state.genrePrefs;
  state.profileName=d.profileName||state.profileName;
  state.profileAvatar=normalizeAvatar(d.profileAvatar)||state.profileAvatar;
  state.watchedSet=d.watchedSet||state.watchedSet;
  state.removedTitles=d.removedTitles||state.removedTitles;
  state.knownTitles=d.knownTitles||state.knownTitles;
  unionWatchedRegistry(d.watchedRegistry||[]); harvestKnown();
  state.recs=d.recs||state.recs; state.onboarded=true;
  mmzDiag("auto-restore","restored "+saved.length+" titles from snapshot");
  setTimeout(()=>{ try{commitSave(); notify("استُعيدت بياناتك تلقائيًا من النسخة المحفوظة على جهازك ✓ ("+saved.length+" عنوانًا)");}catch{} },800);
});
try{ harvestKnown(); }catch(e){ console.error(e); }
try{ state.recs=(state.recs||[]).filter(r=>r&&isExcludedTitle&&!isExcludedTitle(r.title,r.year,r.type,r)); }catch(e){ state.recs=[]; }
try{ render(); }
catch(e){ console.error(e); state.recs=[]; watchedCache=null; titleIndex=null; libIndex=null;
  try{ render(); }catch(e2){ console.error(e2); if(window.__mmzBootFail) window.__mmzBootFail(); throw e2; } }
if(document.querySelector("#app") && document.querySelector("#app").children.length){
  window.__mmzBooted=true; window.__mmzStage="booted";
  /* v133: success clears the one-shot auto-repair flag, so a LATER
     genuine failure in this session can self-heal again. */
  try{ sessionStorage.removeItem("mmz-auto-repair"); }catch{}
} else if(window.__mmzBootFail) window.__mmzBootFail();
/* v133 storage pressure: rebuildable caches are capped and pruned
   BEFORE quota can strangle real saves (library/diary/sync). */
idleLater(()=>mmzGuard("cache-caps",()=>{
  /* v172: caps in memory + storage, then a byte budget — rebuildable
     caches are freed before they can strangle library/diary/sync
     saves. titleInfo/ratings trim newest-first, never wipe. */
  trimInMemoryCaches(false);
  enforceStorageBudget();
}),3000);
try{ if(restoreNav()){ sessionStorage.removeItem("mmz-restore-overlay"); armBackGuard(); }
else { const ro=JSON.parse(sessionStorage.getItem("mmz-restore-overlay")||"null");
  sessionStorage.removeItem("mmz-restore-overlay");
  if(ro&&ro.drawer){ state.drawer=true; state.drawerTab=ro.tab||"settings";
    state.drawerTarget=state.drawerTab; render();
    const d=$("#drawer"); if(d) d.scrollTop=ro.scroll||0; }
  else if(ro&&ro.view&&SIDE_VIEWS[ro.view]){ state.view=ro.view; state.viewOpener=ro.view;
    render(); const b=$("#sideViewBody"); if(b) b.scrollTop=ro.scroll||0; } }
}catch{}
setTimeout(resumePendingLink,500);
/* v94+v147 (Ahmad 12:49): watched/ratings on the linked platform
   itself (IMDb check-ins + ratings, Letterboxd/AniList/MAL watched)
   must land here by itself — Pluto lived ONLY as an IMDb check-in.
   v147 root fixes: (1) the 6h stamp was burned BEFORE any fetch and
   even with no account, so a wiped-then-restored link or one failed
   fetch blocked refresh for 6 hours; now success stamps 6h, failure
   retries next open (10min attempt gap, no storm), missing identity
   burns nothing. (2) AniList/MAL included. (3) change = watched-set
   actually grew, then recs are purged + repainted, so a promoted
   title vanishes from recommendations in the same session.
   (4) evidence of a link but no identity anywhere on device: say so
   ONCE and ask for one paste — never invent an account. */
idleLater(()=>refreshPlatformWatched(false),900); /* prompt — evidence must land before he scrolls to it */
if(sessionStorage.getItem("mmz-updated-to")===VERSION){
  sessionStorage.removeItem("mmz-updated-to");
  sessionStorage.removeItem("mmz-update-at");
  setTimeout(()=>notify("حُدِّث إلى "+VERSION+" وبياناتك كما هي ✓"),300);
}
if(!store.get("backup",null)){ backupDirty=true; idleLater(()=>writeBackupNow(),4000); } // v137 first mandatory snapshot, idle
idleLater(()=>checkUpdate(false),2500); /* v134: update check never competes with first paint */
idleLater(()=>lookupEnglishTitles(),6000);
if(navigator.storage?.persist) navigator.storage.persist().catch(()=>{});
if(state.dl.status!=="done"&&state.dl.status!=="paused") idleLater(runDownload,8000); // v101: offline shell download must not compete with first load
if("serviceWorker" in navigator&&!/\bnousw\b/.test(location.search)){
  /* v133: updateViaCache none = a stuck HTTP-cached sw.js can never
     pin the app to an old worker; registration failure is harmless. */
  navigator.serviceWorker.register("sw.js",{updateViaCache:"none"})
    .then(reg=>{ try{ reg.update(); }catch{} }).catch(e=>mmzDiag("sw-register",e));
}
mmzGuard("processSync-open",()=>processSync("open"));
idleLater(()=>mmzGuard("cal-notice",()=>{ if(!sessionStorage.getItem("mmz-cal-notice")){
  sessionStorage.setItem("mmz-cal-notice","1");
  const soon=calendarItems().filter(x=>{
    const days=(new Date(x.iso)-new Date())/86400000; return days>=-1&&days<=14; });
  if(soon.length) setTimeout(()=>notify(`📅 قريبًا في تقويمك: ${soon.slice(0,3).map(x=>x.title+" ("+dateLabelAr(x.iso)+")").join(" · ")}`,
    {label:"افتح تقويمك",run:()=>openView("calendar","calendar")}),900);
} }),6000);

/* v37 prefetch detail info when a card is hovered/focused/touched */
const _prefetchInfo=e=>{const b=e.target.closest?.("[data-open-title]");if(b)fetchTitleInfo({title:b.dataset.openTitle,year:b.dataset.openYear?Number(b.dataset.openYear):null,type:b.dataset.openType||"movie"}).catch(()=>{});};
/* v95 (Ahmad): no Google tap-to-search sheet on any press — text
   selection and the long-press callout are off everywhere except
   real input fields (where copying the share link still works). */
const _isField=e=>!!e.target.closest?.("input,textarea,select,[contenteditable]");
document.addEventListener("contextmenu",e=>{ if(!_isField(e)) e.preventDefault(); });
document.addEventListener("selectstart",e=>{ if(!_isField(e)) e.preventDefault(); });
document.addEventListener("dragstart",e=>{ if(e.target.closest?.("img")) e.preventDefault(); });
document.addEventListener("pointerover",_prefetchInfo,{passive:true});
document.addEventListener("pointerdown",_prefetchInfo,{passive:true});

/* v97 (Ahmad): no zoom gestures — repeated taps / three fingers must
   never magnify the page. touch-action + viewport do most of it;
   these guards cover pinch and iOS gesture events. Scrolling and
   normal taps are untouched. */
["gesturestart","gesturechange","gestureend"].forEach(ev=>
  document.addEventListener(ev,e=>e.preventDefault(),{passive:false}));
document.addEventListener("touchstart",e=>{
  if(e.touches.length>1) e.preventDefault(); // pinch / multi-finger
},{passive:false});
document.addEventListener("dblclick",e=>{ if(!_isField(e)) e.preventDefault(); });

/* v98 (Ahmad 21:21): tapping ANYWHERE on a card opens its title page
   — except the action buttons (add/watched/where/not-for-me/…) and
   the three rating-platform cells, which keep their own job. Genre
   chips open the genre door instead. Delegated once, so cards in
   rows, side pages and the detail dialog all behave the same. */
/* v99: any detail close (× / back / Escape) stops the trailer. */
/* v105: a scroll drag must never become a click on whatever sits
   under the finger at release (settings chips/buttons, cards, the
   backdrop). Real taps (small movement) and keyboard/programmatic
   clicks (detail 0) are untouched. */
let _pd=null,_dragClickAt=0;
document.addEventListener("pointerdown",e=>{ _pd={x:e.clientX,y:e.clientY}; },{capture:true,passive:true});
document.addEventListener("pointerup",e=>{
  if(_pd&&Math.hypot(e.clientX-_pd.x,e.clientY-_pd.y)>12) _dragClickAt=Date.now();
  _pd=null; },{capture:true,passive:true});
document.addEventListener("click",e=>{
  if(e.target.closest?.(".ep-check")){ _dragClickAt=0; return; } /* v151 */
  if(e.detail>0&&Date.now()-_dragClickAt<700){
    e.preventDefault(); e.stopPropagation(); _dragClickAt=0; }
},{capture:true});
document.querySelector("#detail")?.addEventListener("close",stopTrailer);
window.addEventListener("pagehide",stopTrailer);
document.addEventListener("click",e=>{
  const chip=e.target.closest?.("[data-genre]");
  if(chip){ e.preventDefault(); openGenre(chip.dataset.genre,chip.dataset.genreLabel); return; }
  if(e.target.closest?.("button,a,input,select,textarea,details,summary,.ratings-row,.rate-cell")) return;
  const card=e.target.closest?.("[data-card-title]");
  if(card) openTitleDetail(card.dataset.cardTitle,card.dataset.cardYear?Number(card.dataset.cardYear):null,card.dataset.cardType||"movie");
});

/* v134 (Ahmad 11:48): «الاب ميغيبش وهو بيفتح ولما بسحب الشاشه لتحت
   عشان اعمل رفرش ميعلقش المفروض زي ما اكون عملت تحديث للصفحه».
   Native pull-to-refresh did a full reload through SW+network =
   hang. Ours: pull at top -> indicator follows finger -> release
   past threshold refreshes IN PAGE like a page refresh (version
   check, releases, ratings, posters, sync bookkeeping) with a
   hard time cap, no freeze, exact scroll kept. Works main page
   only; overlays/drawer/detail keep their own scroll. */
(function pullToRefresh(){
  const el=document.getElementById("mmzPtr"), txt=document.getElementById("mmzPtrText");
  if(!el||!txt) return;
  let startY=null,pull=0,refreshing=false,armed=false;
  const TH=72,MAX=120;
  const busy=()=>refreshing||state.drawer||state.view||state.where||state.show
    ||detailIsOpen(document.querySelector("#detail"));
  const paint=()=>{
    el.classList.toggle("show",pull>8||refreshing);
    el.style.transform=(pull>8||refreshing)?"translateY("+Math.min(pull,MAX)*0.55+"px)":"";
    const spin=el.querySelector(".ptr-spin");
    if(spin&&!refreshing) spin.style.transform="rotate("+Math.min(pull,MAX)*3+"deg)";
    txt.textContent=refreshing?"جارٍ التحديث…":pull>=TH?"اترك للتحديث":"اسحب للتحديث";
  };
  const reset=()=>{ pull=0;armed=false;refreshing=false;el.classList.remove("refreshing","show");
    el.style.transform=""; el.style.opacity=""; paint(); el.classList.remove("show"); };
  window.__mmzPtrReset=reset; /* v139: update path can clear PTR */
  async function doRefresh(){
    refreshing=true; pull=TH; el.classList.add("refreshing"); paint();
    const y=window.scrollY||0, t0=performance.now();
    const cap=p=>Promise.race([Promise.resolve().then(p).catch(()=>{}),
      new Promise(r=>setTimeout(r,6000))]); /* never hang the gesture */
    try{
      await Promise.all([cap(()=>checkUpdate(true)),cap(()=>refreshReleases(true)),cap(()=>refreshNews(true)),cap(()=>refreshTrending(true)),cap(()=>refreshAwards(true)),cap(()=>refreshBoxOffice(true)),cap(()=>refreshOnThisDay(false)),cap(()=>refreshPlatformWatched(true))]);
      try{ processSync("pull-refresh"); }catch{}
      scheduleRtLb(0); loadPosters(); checkReleaseReminders();
      if(!busy()||true) backgroundRender();
      window.scrollTo(0,y);
      notify("حُدِّثت الصفحة ✓");
    }catch{ notify("تعذّر التحديث الآن — بياناتك كما هي."); }
    window.__mmzPtrMs=Math.round(performance.now()-t0);
    reset(); /* v139: finally-style — indicator can never stick */
  }
  document.addEventListener("touchstart",e=>{
    if(busy()||e.touches.length!==1||(window.scrollY||0)>0){ startY=null; return; }
    startY=e.touches[0].clientY; pull=0; armed=false;
  },{passive:true});
  document.addEventListener("touchmove",e=>{
    if(startY===null||busy()) return;
    const dy=e.touches[0].clientY-startY;
    if(dy<=0||(window.scrollY||0)>0){ if(pull){pull=0;paint();} return; }
    pull=Math.min(dy*0.55,MAX); armed=pull>=TH; paint();
    if(pull>8&&e.cancelable) e.preventDefault(); /* own the gesture, no native reload */
  },{passive:false});
  const end=()=>{ if(startY===null) return; startY=null;
    if(armed&&!refreshing) doRefresh(); else reset(); };
  document.addEventListener("touchend",end,{passive:true});
  document.addEventListener("touchcancel",()=>{ startY=null; if(!refreshing) reset(); },{passive:true});
  window.__mmzPullRefresh=doRefresh; /* test hook */
})();
/* v134 boot timing (diagnostic): ms from navigation to booted. */
try{ window.__mmzBootMs=Math.round(performance.now()); }catch{}
