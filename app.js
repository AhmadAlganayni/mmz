"use strict";
/* MMZ — My Movie Zone (standalone website, GitHub Pages ready)
   Data lives in localStorage on this device. Sync is instant in the site:
   every rating/watchlist/account change applies immediately and enters the
   sync queue with a clear status. Services with no public write API
   (IMDb, Netflix, …) get instant one-tap open/search from the title —
   nothing is ever claimed written there until you mark it applied.
   Passwords are never asked for or stored. */
const VERSION = "v7-2026-12-22";
const $ = (s, r=document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const enc = encodeURIComponent;
const store = {
  get(k, d){ try { const v = localStorage.getItem("mmz-"+k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v){ try { localStorage.setItem("mmz-"+k, JSON.stringify(v)); } catch {} },
};

const SERVICES = [
  ["imdb","IMDb","rating","https://www.imdb.com/",q=>`https://www.imdb.com/find/?q=${enc(q)}`],
  ["letterboxd","Letterboxd","rating","https://letterboxd.com/",q=>`https://letterboxd.com/search/${enc(q)}/`,u=>`https://letterboxd.com/${enc(u)}/`],
  ["rottentomatoes","Rotten Tomatoes","rating","https://www.rottentomatoes.com/",q=>`https://www.rottentomatoes.com/search?search=${enc(q)}`],
  ["tmdb","TMDB","rating","https://www.themoviedb.org/",q=>`https://www.themoviedb.org/search?query=${enc(q)}`,u=>`https://www.themoviedb.org/u/${enc(u)}`],
  ["trakt","Trakt","rating","https://trakt.tv/",q=>`https://trakt.tv/search?query=${enc(q)}`,u=>`https://trakt.tv/users/${enc(u)}`],
  ["anilist","AniList","rating","https://anilist.co/",q=>`https://anilist.co/search/anime?search=${enc(q)}`,u=>`https://anilist.co/user/${enc(u)}/`],
  ["mal","MyAnimeList","rating","https://myanimelist.net/",q=>`https://myanimelist.net/anime.php?q=${enc(q)}`,u=>`https://myanimelist.net/profile/${enc(u)}`],
  ["netflix","Netflix","streaming","https://www.netflix.com/",q=>`https://www.netflix.com/search?q=${enc(q)}`],
  ["max","Max (HBO)","streaming","https://www.max.com/",q=>`https://www.max.com/search?q=${enc(q)}`],
  ["disneyplus","Disney+","streaming","https://www.disneyplus.com/",q=>`https://www.disneyplus.com/search?q=${enc(q)}`],
  ["primevideo","Prime Video","streaming","https://www.primevideo.com/",q=>`https://www.primevideo.com/search?phrase=${enc(q)}`],
  ["appletv","Apple TV+","streaming","https://tv.apple.com/",q=>`https://tv.apple.com/search?term=${enc(q)}`],
  ["hulu","Hulu","streaming","https://www.hulu.com/",q=>`https://www.hulu.com/search?q=${enc(q)}`],
  ["paramountplus","Paramount+","streaming","https://www.paramountplus.com/",q=>`https://www.paramountplus.com/search/?q=${enc(q)}`],
  ["peacock","Peacock","streaming","https://www.peacocktv.com/",q=>`https://www.peacocktv.com/search?q=${enc(q)}`],
  ["youtube","YouTube","streaming","https://www.youtube.com/",q=>`https://www.youtube.com/results?search_query=${enc(q)}`],
  ["crunchyroll","Crunchyroll","streaming","https://www.crunchyroll.com/",q=>`https://www.crunchyroll.com/search?q=${enc(q)}`],
  ["shahid","Shahid · شاهد","arabic","https://shahid.mbc.net/ar",q=>`https://shahid.mbc.net/ar/search?q=${enc(q)}`],
  ["watchit","Watch It · واتش إت","arabic","https://www.watchit.com/",q=>`https://www.watchit.com/search?q=${enc(q)}`],
  ["osnplus","OSN+","arabic","https://www.osnplus.com/",q=>`https://osnplus.com/search?q=${enc(q)}`],
  ["tod","TOD beIN","arabic","https://www.tod.tv/",q=>`https://www.tod.tv/search?q=${enc(q)}`],
  ["starzplay","StarzPlay · ستارزبلاي","arabic","https://starzplay.com/en",q=>`https://starzplay.com/search?q=${enc(q)}`],
  ["jawwytv","Jawwy TV (stc tv) · جوي TV","arabic","https://www.jawwy.sa/content/jawwy/en/shop/subscriptions/stctv.html",q=>`https://www.jawwy.sa/content/jawwy/en/shop/subscriptions/stctv.htmlsearch?q=${enc(q)}`],
  ["viu","ViU","arabic","https://www.viu.com/",q=>`https://www.viu.com/ott/eg/en/search?q=${enc(q)}`],
].map(([key,name,kind,home,search,profile])=>({key,name,kind,home,search,profile}));
const IMDB_WATCHLIST="https://www.imdb.com/list/ls4159122943/";
const IMDB_RATINGS="https://www.imdb.com/user/p.3pvoxvkxcy5wo5b73qawmxc76y/ratings/";

const TYPE_AR={movie:"فيلم",series:"مسلسل",anime:"أنمي"};
const MOODS=[["laugh","عايز أضحك"],["thrill","إثارة وتشويق"],["cry","دراما تعيّط"],["think","يخليني أفكر"],["chill","ليلة هادية"],["horror","رعب"],["romance","رومانسي"],["epic","ملحمي ومغامرة"]];
// Taste-curated starter catalogue for instant suggestions + mood picks,
// anchored in Ahmad's own 9s (392 IMDb ratings, avg 7.36, no 10s).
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
// [title, dateAr, kind, whyAr, year, wikipediaPageForPoster]
// Recent/upcoming titles have no verified IMDb rating yet -> honest badge.
const UPDATES=[
 ["Dune: Part Three","18 ديسمبر 2026","recent","ملحمة فيلنوف تكمل، وأنت اديت Interstellar وInception تسعة — الخيال العلمي التقيل ده ملعبك.",2026,"Dune: Part Three"],
 ["Behemoth!","4 ديسمبر 2026","recent","دراما موسيقية من Tony Gilroy وبيدرو باسكال عازف تشيلو راجع لوس أنجلوس — الدراما هي 572 عنوان في وتش ليستك.",2026,"Behemoth! (film)"],
 ["Tender Loving Care","4 ديسمبر 2026","recent","دراما جديدة من Mike Leigh، من نفس عيلة الدراما الإنسانية الهادية اللي بتجمعها.",2026,"Tender Loving Care (film)"],
 ["Ink","11 ديسمبر 2026","recent","دراما تاريخية وسيرة من Danny Boyle — والسيرة الذاتية عندك 75 عنوان في القائمة.",2026,"Ink (2026 film)"],
 ["In Waves","11 ديسمبر 2026 · Netflix","recent","أنيميشن رومانسي درامي، وأنت اديت Your Name تسعة والأنيميشن عندك 114 عنوان.",2026,"In Waves (film)"],
 ["King","24 ديسمبر 2026","upcoming","أكشن ثريلر هندي بشاروخان في دور قاتل من العالم السفلي — جريمة وإثارة، أقوى نوعين عندك بعد الدراما.",2026,"King (2026 film)"],
 ["Artificial","25 ديسمبر 2026 (محدود)","upcoming","دراما كوميدية من Luca Guadagnino، مخرج مؤلف من النوع اللي بتتابعه في قائمتك.",2026,"Artificial (film)"],
 ["Werwulf","25 ديسمبر 2026","upcoming","رعب Robert Eggers — بس خد بالك: الرعب المهوّل عندك بياخد ستة، فده فضول مش ترشيح.",2026,"Werwulf"],
 ["Look Back","30 ديسمبر 2026","upcoming","دراما مقتبسة من عالم المانجا، قريبة من حبك للأنيمي اللي اديته تسعات.",2026,"Look Back (manga)"],
 ["Children of Blood and Bone","15 يناير 2027","upcoming","فانتازيا ملحمية، والفانتازيا عندك 99 عنوان وLawrence of Arabia من تسعاتك.",2027,"Children of Blood and Bone"],
 ["Love & War","21 يناير 2027","upcoming","دراما Sanjay Leela Bhansali برانبير وعاليا وفيكي — دراما تقيلة على ذوقك.",2027,"Love & War (film)"],
 ["The Rescue","29 يناير 2027","upcoming","دراما ثريلر، النوعين اللي مسيطرين على وتش ليستك وتقييماتك.",2027,"The Rescue (2027 film)"],
 ["Ice Age: Boiling Point","5 فبراير 2027","upcoming","أنيميشن مغامرة لليلة خفيفة، والأنيميشن ركن ثابت في ذوقك.",2027,"Ice Age: Boiling Point"],
 ["Wife and Dog","فبراير 2027","upcoming","ثريلر جريمة درامي بأنطوني هوبكنز وروزاموند بايك — خلطة الجريمة اللي اديتها تسعات.",2027,"Wife and Dog"],
];
const NINES=["Game of Thrones","Breaking Bad","Attack on Titan","The Sopranos","Shawshank","Interstellar","The Dark Knight","The Godfather","The Godfather Part II","Inception","Dark","The Departed","Fight Club","GoodFellas","Parasite","Chernobyl","Death Note","Memories of Murder","Once Upon a Time in America","Your Name","Lawrence of Arabia","Paris, Texas","Cowboy Bebop","Ran"];

let backupTimer=null;
let state={
  movies: store.get("movies", null),
  sync: store.get("sync", []),
  accounts: store.get("accounts", {}),
  recs: store.get("recs", []),
  mood:"chill", filter:"all", search:"", sort:"added",
  notice:"", undo:null, editingAccount:null, drawer:false, drawerTarget:null, drawerOpener:null,
  dl: store.get("download", {status:"idle",done:0,total:0,at:null}),
};
if(!state.movies){
  state.movies=[["Looking for Mr. Goodbar",1977],["Kotch",1971],["Love Story",1970],["Last Embrace",1979]]
    .map(([title,year],i)=>({id:Date.now()+i,title,year,type:"movie",status:"want",rating:null,fav:false,note:"",collection:"قائمة السبعينات",tag:"top"}));
  save();
}
function backupData(){ return {app:"MMZ — My Movie Zone",version:VERSION,exportedAt:new Date().toISOString(),
  movies:state.movies,sync:state.sync,accounts:state.accounts,recs:state.recs}; }
function save(){ store.set("movies",state.movies); store.set("sync",state.sync); store.set("accounts",state.accounts); store.set("recs",state.recs);
  clearTimeout(backupTimer);
  backupTimer=setTimeout(()=>store.set("backup",{at:new Date().toISOString(),data:backupData()}),400);
}
function notify(msg){ state.notice=msg; render(); clearTimeout(notify._t); notify._t=setTimeout(()=>{state.notice="";render();},5000); }
function offerUndo(label,run){ state.undo={label,run}; render(); clearTimeout(offerUndo._t); offerUndo._t=setTimeout(()=>{state.undo=null;render();},9000); }

/* Instant sync queue: applied in-site immediately, one-tap path to IMDb. */
function queueSync(movie, action, rating=null){
  const last=[...state.sync].reverse().find(x=>x.movieId===movie.id);
  if(last&&last.status==="pending"&&last.action===action&&last.rating===rating) return null;
  const item={id:Date.now()+Math.random(),movieId:movie.id,action,title:movie.title,year:movie.year,rating,status:"pending",at:new Date().toISOString()};
  state.sync.unshift(item); save(); return item;
}
const syncLabel=i=>i.action==="rate"?`تقييمك <span dir="ltr">${i.rating}/10</span>`:i.action==="rating_remove"?"شيل تقييمك":i.action==="watchlist_add"?"ضيفه للوتش ليست":"شيله من الوتش ليست";
const imdbSearch=(t,y)=>`https://www.imdb.com/find/?q=${enc(y?`${t} ${y}`:t)}`;

function addMovie(title,year,type,status){
  const dup=state.movies.find(m=>m.title.toLowerCase()===title.toLowerCase()&&(!year||!m.year||m.year===year));
  if(dup){ notify(`«${dup.title}» موجود في مكتبتك أصلًا.`); return dup; }
  const m={id:Date.now(),title,year:year||null,type,status,rating:null,fav:false,note:""};
  state.movies.unshift(m);
  const q=status==="want"?queueSync(m,"watchlist_add"):null;
  save();
  notify(`اتضاف «${title}» فورًا ✓${q?" ودخل طابور المزامنة — دوس «زامنه على IMDb» من قسم المزامنة.":""}`);
  return m;
}
function updateMovie(m,patch){
  const before={...m}; Object.assign(m,patch); save();
  let queued=null;
  if(patch.status&&patch.status!==before.status) queued=queueSync(m,patch.status==="want"?"watchlist_add":"watchlist_remove");
  if("rating" in patch&&patch.rating!==before.rating) queued=queueSync(m,patch.rating===null?"rating_remove":"rate",patch.rating);
  save(); render();
  if(queued) notify("اتطبق عندك فورًا واتسجل في طابور المزامنة في نفس اللحظة — زامنه على IMDb بضغطة من قسم المزامنة.");
}

const HUES=["#3b2d5c","#5c1f2e","#173f4d","#4a3b28","#26303f","#6e2440"];
const hue=t=>HUES[[...t].reduce((a,c)=>a+c.charCodeAt(0),0)%HUES.length];

function render(){
  const watched=state.movies.filter(m=>m.status==="watched");
  const rated=state.movies.filter(m=>m.rating);
  const avg=rated.length?(rated.reduce((a,m)=>a+m.rating,0)/rated.length).toFixed(1):"—";
  const pending=state.sync.filter(i=>i.status==="pending");
  document.body.classList.toggle("drawer-open",!!state.drawer);
  $("#app").innerHTML=`
  <div class="topbar">
    <span class="font-display topbrand" dir="ltr">MMZ <small>MY MOVIE ZONE</small></span>
    <span class="topbtns">
      <button class="btn topbtn" data-open-drawer="offline" aria-haspopup="dialog">⚙ الإعدادات</button>
      <button class="btn topbtn" data-open-drawer="accounts" aria-haspopup="dialog">👤 حساباتي</button>
      <button class="btn topbtn" data-open-drawer="sync" aria-haspopup="dialog">🔄 المزامنة${pending.length?`<span class="pill-badge">${pending.length}</span>`:""}</button>
    </span>
  </div>
  <header>
    <h1>ليلة فيلم يا أحمد؟ 🎬</h1>
    <div class="stats">
      <div class="stat"><b>${watched.length}</b><span>شفته</span></div>
      <div class="stat"><b>${state.movies.length-watched.length}</b><span>في القائمة</span></div>
      <div class="stat"><b>${avg}</b><span>متوسط تقييمي</span></div>
      <div class="stat"><b>${pending.length}</b><span>مزامنة معلّقة</span></div>
    </div>
    <nav class="nav" aria-label="تنقل سريع">
      <a href="#add">+ ضيف عنوان</a><a href="#mood">🍿 ترشيحات الليلة</a><a href="#updates">المستجدات</a><a href="#library">مكتبتي</a>
    </nav>
    ${state.notice?`<p class="notice" role="status">${esc(state.notice)}</p>`:""}
    ${state.undo?`<div class="notice" role="status" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>${esc(state.undo.label)}</span><button class="btn btn-accent" id="undoBtn">تراجع ↩</button></div>`:""}
  </header>
  ${addSection()}${moodSection()}${updatesSection()}${librarySection()}${tasteSection()}
  <div class="backdrop ${state.drawer?"open":""}" id="drawerBackdrop" ${state.drawer?"":"hidden"}></div>
  <aside class="drawer ${state.drawer?"open":""}" id="drawer" role="dialog" aria-modal="true" aria-label="الإعدادات والحسابات والمزامنة" ${state.drawer?"":"hidden"}>
    <div class="drawer-head">
      <b>⚙ الإعدادات والحسابات</b>
      <button class="btn drawer-close" id="drawerClose" aria-label="اقفل">✕</button>
    </div>
    ${syncSection(pending)}${offlineSection()}${accountsSection()}
  </aside>`;
  wire(); loadPosters();
  if(state.drawer&&state.drawerTarget){
    const t=document.getElementById(state.drawerTarget), d=$("#drawer");
    if(t&&d) d.scrollTop=Math.max(0,t.offsetTop-64);
  }
}

let drawerPopping=false;
function openDrawer(target,opener){
  state.drawer=true; state.drawerTarget=target||null;
  state.drawerOpener=opener||null;
  history.pushState({mmzDrawer:true},"");
  render();
  const c=$("#drawerClose"); if(c) c.focus();
}
function closeDrawer(fromPop){
  if(!state.drawer) return;
  state.drawer=false; state.drawerTarget=null;
  render();
  if(state.drawerOpener){ const o=document.querySelector(`[data-open-drawer="${state.drawerOpener}"]`); if(o) o.focus(); }
  if(!fromPop){ drawerPopping=true; history.back(); }
}
window.addEventListener("popstate",()=>{
  if(drawerPopping){ drawerPopping=false; return; }
  if(state.drawer) closeDrawer(true);
});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&state.drawer) closeDrawer(false);
});

function addSection(){ return `
<section class="card" id="add" aria-label="ضيف عنوان">
  <h2>ضيف فيلم أو مسلسل أو أنمي</h2>
  <p class="dim">ابدأ اكتب الاسم وهتطلع لك اقتراحات على طول، اختار منها.</p>
  <form id="addForm">
    <div class="row">
      <div class="suggest-wrap">
        <input id="titleInput" aria-label="اسم العنوان" role="combobox" aria-expanded="false" aria-controls="suggestList" autocomplete="off" dir="ltr" style="text-align:left" placeholder="اكتب الاسم… Inter…">
        <ul class="suggest" id="suggestList" role="listbox" aria-label="اقتراحات" hidden></ul>
      </div>
      <input id="yearInput" aria-label="سنة الإصدار (اختياري)" placeholder="السنة" inputmode="numeric" style="flex:0 0 80px;text-align:center">
    </div>
    <div class="row" role="group" aria-label="النوع" style="margin-top:8px">
      ${[["movie","🎬 فيلم"],["series","📺 مسلسل"],["anime","🌸 أنمي"]].map(([v,l])=>`<button type="button" class="btn btn-type" data-type="${v}" aria-pressed="${v==="movie"}">${l}</button>`).join("")}
    </div>
    <div class="row" style="margin-top:8px">
      <button type="button" class="btn" data-status="want" aria-pressed="true">عايز أشوفه</button>
      <button type="button" class="btn" data-status="watched" aria-pressed="false">شفته خلاص</button>
      <button type="submit" class="btn-crimson">ضيف فورًا</button>
    </div>
    <p class="notice" id="addError" role="alert" hidden></p>
  </form>
</section>`;}

function syncSection(pending){
  const failed=state.sync.filter(i=>i.status==="failed");
  const applied=state.sync.filter(i=>i.status==="applied").slice(0,5);
  const row=i=>`<li class="sync-row" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
    <span class="badge" ${i.status==="applied"?'style="background:var(--accent);color:var(--on-accent)"':i.status==="failed"?'style="background:var(--crimson);color:#fff"':""}>
    ${i.status==="applied"?"اتزامن ✓":i.status==="failed"?"المزامنة وقعت":"في انتظار المزامنة مع IMDb"}</span>
    <b style="font-size:14px">${syncLabel(i)}</b>
    <span class="font-display" dir="ltr" style="font-size:18px">${esc(i.title)}${i.year?` (${i.year})`:""}</span>
    ${i.status!=="applied"?`<span style="margin-inline-start:auto;display:flex;gap:6px">
      <a class="chip" target="_blank" rel="noreferrer" href="${imdbSearch(i.title,i.year)}" aria-label="زامن ${esc(i.title)} على IMDb">⚡ زامنه على IMDb ↗</a>
      <button class="btn" data-applied="${i.id}">عملتها ✓</button>
      ${i.status==="failed"?`<button class="btn" data-requeue="${i.id}">حاول تاني</button>`:""}
    </span>`:""}
  </li>`;
  return `<section class="card" id="sync" aria-label="المزامنة الفورية">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><h2>المزامنة الفورية</h2>
    <b style="color:var(--accent)">${pending.length?`${pending.length} في الانتظار`:"كله متزامن ✓"}</b></div>
    <p class="dim">أي تقييم أو إضافة/شيل من الوتش ليست بيطبق عندك في الموقع فورًا وبيتسجل هنا في نفس اللحظة، من غير انتظار يومي. IMDb ما عندوش ربط رسمي للكتابة، فكل تغيير له زر «زامنه على IMDb» بيفتح العنوان هناك على طول، وبعد ما تعمله دوس «عملتها ✓». مش هنقول إنه اتزامن قبل ما يحصل فعلًا.</p>
    <button class="btn-crimson" id="syncNow" style="width:100%;padding:12px" ${pending.length?"":"disabled"}>
      ${pending.length?`⚡ مزامنة الآن — افتح أول تغيير على IMDb (${pending.length})`:"كله متزامن ✓"}</button>
    ${state.sync.length?`<ul class="list">${[...failed,...pending,...applied].map(row).join("")}</ul>`
      :`<p class="notice">لسه مفيش تغييرات. قيّم أو ضيف عنوان وهيظهر هنا فورًا.</p>`}
  </section>`;
}

let deferredInstall=null;
window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); deferredInstall=e; });
const isInstalled=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
window.addEventListener("appinstalled",()=>render());
function installGuide(){
  const ua=navigator.userAgent;
  if(isInstalled()) return "MMZ مثبّت عندك كتطبيق ✓";
  if(/iphone|ipad/i.test(ua)) return "على آيفون: دوس زر المشاركة ⬆ وبعدين «إضافة إلى الشاشة الرئيسية».";
  if(/android/i.test(ua)) return "على أندرويد: دوس ⋮ وبعدين «تثبيت التطبيق» — أو زر التثبيت اللي تحت.";
  return "من المتصفح: دوس أيقونة التثبيت في شريط العنوان أو ⋮ ← «تثبيت التطبيق».";
}
function backupInfo(){
  const b=store.get("backup",null);
  return b?.at?`آخر نسخة تلقائية: ${new Date(b.at).toLocaleString("ar-EG",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}.`:"أول نسخة تلقائية بتتعمل دلوقتي على الجهاز.";
}
function backupRisk(){
  // Non-nagging: warn only on real risk — lots of data, never exported.
  const exported=store.get("last-export",null);
  if(state.movies.length>=10&&!exported)
    return `<p class="notice" role="status">عندك ${state.movies.length} عنوان محفوظ على الجهاز ده بس. صدّر نسخة احتياطية مرة واحدة عشان لو غيّرت الجهاز أو المتصفح مسح البيانات تقدر تسترجع كل حاجة.</p>`;
  return "";
}
function offlineSection(){
  const dl=state.dl, pct=dl.total?Math.round(dl.done/dl.total*100):0;
  return `<section class="card" id="offline" aria-label="التحديث والأوفلاين">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><h2>التحديث والأوفلاين</h2>
    <b style="color:var(--accent)">${navigator.onLine?"متصل":"أوفلاين"}</b></div>
    <p class="dim">بياناتك محفوظة على جهازك وبتشتغل أوفلاين بعد أول فتح (Service Worker). أول ما تفتح، الموقع بيفحص لو في نسخة أحدث وبيحدّث نفسه من غير ما يمس بياناتك.</p>
    <div class="sync-row">
      <div style="display:flex;justify-content:space-between;font-size:14px"><b id="dlLabel">${dl.status==="done"?"بياناتك محفوظة على الجهاز ✓":dl.status==="downloading"?"بيحفظ بياناتك في الخلفية…":dl.status==="paused"?"الحفظ واقف مؤقتًا":"احفظ بياناتك على الجهاز"}</b>
      <span dir="ltr"><b id="dlCount">${dl.done}/${dl.total} · ${pct}%</b></span></div>
      <progress id="dlBar" value="${pct}" max="100" aria-label="تقدم حفظ البيانات" style="margin-top:8px"></progress>
      <div class="row" style="margin-top:8px">
        ${dl.status==="downloading"?`<button class="btn" id="dlPause">إيقاف مؤقت</button>`
          :`<button class="btn btn-accent" id="dlStart">${dl.status==="paused"?"استكمل الحفظ":dl.status==="done"?"احفظ من جديد":"احفظ دلوقتي"}</button>`}
        <button class="btn" id="checkUpdate">افحص تحديث دلوقتي</button>
      </div>
      <p class="dim" id="updateMsg" role="status"></p>
    </div>
    <div class="sync-row" style="margin-top:12px">
      <b>ثبّت MMZ كتطبيق</b>
      <p class="dim" style="margin:4px 0">${installGuide()}</p>
      ${isInstalled()?"":`<button class="btn btn-accent" id="installBtn" style="width:100%">📲 تثبيت التطبيق</button>`}
    </div>
    <div class="sync-row" style="margin-top:12px">
      <b>النسخة الاحتياطية</b>
      <p class="dim" style="margin:4px 0">نسخة تلقائية من كل بياناتك (مكتبة، تقييمات، وتش ليست، ملحوظات، حسابات مرتبطة، طابور مزامنة) بتتحفظ على الجهاز مع كل تغيير، والتحديث عمره ما بيمسح بياناتك.
      ${backupInfo()}</p>
      <div class="row">
        <button class="btn btn-accent" id="exportBtn">⬇ صدّر نسخة احتياطية</button>
        <label class="btn" style="display:flex;align-items:center;justify-content:center;cursor:pointer">⬆ استورد / استرجع
          <input type="file" id="importFile" accept="application/json,.json" hidden aria-label="استورد نسخة احتياطية"></label>
      </div>
      ${backupRisk()}
    </div>
  </section>`;
}


/* Verified IMDb ratings for recommendation titles (checked 22 Dec 2026
   against IMDb-listing aggregators) + Wikipedia page for the poster.
   Titles absent here show «لسه من غير تقييم» — never an invented number. */
const TITLE_META={
 "The Grand Budapest Hotel":{imdb:8.1,wiki:"The Grand Budapest Hotel"},
 "Coco":{imdb:8.4,wiki:"Coco (2017 film)"},
 "Spy x Family":{imdb:8.2,wiki:"Spy × Family"},
 "Severance":{imdb:8.6,wiki:"Severance (TV series)"},
 "Prisoners":{imdb:8.2,wiki:"Prisoners (2013 film)"},
 "Monster":{imdb:8.8,wiki:"Monster (manga)"},
 "Frieren: Beyond Journey's End":{imdb:8.9,wiki:"Frieren"},
 "Manchester by the Sea":{imdb:7.8,wiki:"Manchester by the Sea (film)"},
 "Kotch":{imdb:6.6,wiki:"Kotch"},
 "Dark":{imdb:8.7,wiki:"Dark (TV series)"},
 "Arrival":{imdb:7.9,wiki:"Arrival (film)"},
 "Steins;Gate":{imdb:8.8,wiki:"Steins;Gate"},
 "Amélie":{imdb:8.2,wiki:"Amélie"},
 "Soul":{imdb:8.0,wiki:"Soul (2020 film)"},
 "Laid-Back Camp":{imdb:8.0,wiki:"Laid-Back Camp"},
 "The Witch":{imdb:6.9,wiki:"The Witch (2015 film)"},
 "True Detective":{imdb:8.8,wiki:"True Detective"},
 "Your Name":{imdb:8.4,wiki:"Your Name"},
 "La La Land":{imdb:8.0,wiki:"La La Land"},
 "Love Story":{imdb:6.9,wiki:"Love Story (1970 film)"},
 "Vinland Saga":{imdb:8.9,wiki:"Vinland Saga"},
 "Mad Max: Fury Road":{imdb:8.1,wiki:"Mad Max: Fury Road"},
 "Lawrence of Arabia":{imdb:8.2,wiki:"Lawrence of Arabia"},
};
const metaFor=(title,wiki)=>({imdb:TITLE_META[title]?.imdb??null,wiki:wiki||TITLE_META[title]?.wiki||title});

/* Posters: real poster art from Wikipedia pageimages (stable
   upload.wikimedia.org thumbnails), cached on-device for offline.
   Graceful gradient + title fallback when a poster is missing/offline. */
const posterCache=store.get("posters",{});
let postersRequested=false;
function loadPosters(){
  if(postersRequested||!navigator.onLine) return;
  postersRequested=true;
  const wanted=[...new Set([...Object.values(TITLE_META).map(m=>m.wiki),
    ...UPDATES.map(u=>u[5])])].filter(w=>w&&!posterCache[w]);
  if(!wanted.length) return;
  const url="https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&pithumbsize=400&titles="+enc(wanted.join("|"));
  fetch(url).then(r=>r.ok?r.json():null).then(j=>{
    if(!j?.query) return;
    const alias={};
    (j.query.normalized||[]).forEach(n=>alias[n.from]=n.to);
    (j.query.redirects||[]).forEach(r=>alias[r.from]=r.to);
    const byTitle={};
    Object.values(j.query.pages||{}).forEach(p=>{ if(p.thumbnail?.source) byTitle[p.title]=p.thumbnail.source; });
    let changed=false;
    wanted.forEach(w=>{
      let t=w; const seen=new Set();
      while(alias[t]&&!seen.has(t)){ seen.add(t); t=alias[t]; }
      if(byTitle[t]){ posterCache[w]=byTitle[t]; changed=true; }
    });
    if(changed){ store.set("posters",posterCache); render(); }
  }).catch(()=>{});
}

/* Elegant poster card shared by recommendations + updates (RTL:
   poster at inline-start = right). */
function posterCard({title,year,type,dateLabel,imdb,score,why,wiki,actions}){
  const poster=posterCache[wiki||title];
  return `<li class="pcard">
    <div class="pwrap" aria-hidden="true">
      <span class="pfall" style="background:linear-gradient(165deg,${hue(title)},#120e1a 135%)"><span class="font-display" dir="ltr">${esc(title)}</span></span>
      ${poster?`<img class="pimg" src="${esc(poster)}" alt="" loading="lazy" onerror="this.remove()">`:""}
      ${imdb?`<span class="prate" dir="ltr" title="تقييم IMDb">★ ${Number(imdb).toFixed(1)}</span>`:`<span class="prate none">لسه من غير تقييم</span>`}
    </div>
    <div class="pbody">
      <div class="ptitle"><span class="font-display" dir="ltr">${esc(title)}</span>${dateLabel?`<b class="pdate">${esc(dateLabel)}</b>`:`<span class="dim">${year||""}</span>`}</div>
      <p class="pbadges">${type?`<span class="badge">${TYPE_AR[type]||esc(type)}</span>`:""}${imdb?`<span class="badge rate" dir="ltr">IMDb ★ ${Number(imdb).toFixed(1)}</span>`:""}${score?`<span class="badge match">مطابقة ذوقك <span dir="ltr">${score}%</span></span>`:""}</p>
      <p class="pwhy"><b>ليه ده ليك؟ </b>${esc(why)}</p>
      <div class="row pactions">${actions}</div>
    </div>
  </li>`;
}

function moodSection(){
  const signal=tasteSignal();
  return `<section class="plain" id="mood" aria-label="ترشيحات حسب المزاج">
    <h2>مزاجك إيه الليلة؟</h2>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px">
      ${MOODS.map(([k,l])=>`<button class="btn" data-mood="${k}" aria-pressed="${state.mood===k}" style="padding:12px 4px">${l}</button>`).join("")}
    </div>
    <button class="btn-crimson" id="recommend" style="width:100%;padding:12px;margin-top:12px">رشّح لي على ذوقي</button>
    <p class="dim">${signal>=5
      ?"ترشيحات على ذوقك انت: بتتظبط من تقييماتك ومفضلتك وقائمتك، وكل ما تقيّم أكتر تبقى أدق. أفلام ومسلسلات وأنمي."
      :"ترشيحات بادئة على ذوق أحمد (392 تقييم IMDb) لحد ما تقيّم وتضيف أكتر — بعدها هتتظبط على ذوقك انت تلقائيًا."}</p>
    ${state.recs.length?`<ul class="list list2">${state.recs.map((r,i)=>{
      const meta=metaFor(r.title,r.wiki);
      return posterCard({title:r.title,year:r.year,type:r.type,imdb:r.imdb??meta.imdb,score:r.score,why:r.why,wiki:meta.wiki,
        actions:`<button class="btn btn-accent" data-rec-add="${i}">+ ضيفه لقائمتي</button><button class="btn" data-rec-dismiss="${i}">مش دلوقتي</button>`});
    }).join("")}</ul>`
    :`<p class="notice">لسه ما طلبتش ترشيحات. اختار مزاجك ودوس «رشّح لي على ذوقي».</p>`}
  </section>`;
}

function updatesSection(){
  const grp=(kind,label)=>`<h3>${label}</h3><ul class="list list2">${UPDATES.map((u,i)=>({u,i})).filter(x=>x.u[2]===kind).map(({u,i})=>{
    const inLib=state.movies.some(m=>m.title.toLowerCase()===u[0].toLowerCase());
    return posterCard({title:u[0],year:u[4],type:"movie",dateLabel:u[1],imdb:null,why:u[3],wiki:u[5],
      actions:`<a class="chip" style="justify-content:center" target="_blank" rel="noreferrer" href="${imdbSearch(u[0],u[4])}">شوفه على IMDb ↗</a>${
        inLib?`<button class="btn" disabled>في قائمتك ✓</button>`:`<button class="btn btn-accent" data-upd-add="${i}">+ ضيفه لقائمتي</button>`}`});
  }).join("")}</ul>`;
  return `<section class="card" id="updates" aria-label="المستجدات"><h2>المستجدات</h2>
    <p class="dim">جديد الإصدارات واللي جاي، مختار على ذوقك (لقطة 22 ديسمبر 2026، التواريخ ممكن تتغير). اللي لسه من غير تقييم IMDb متعلم كده بصراحة.</p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
      <a class="chip" style="justify-content:center" target="_blank" rel="noreferrer" href="https://www.imdb.com/calendar/">قريبًا على IMDb ↗</a>
      <a class="chip" style="justify-content:center" target="_blank" rel="noreferrer" href="https://www.imdb.com/what-to-watch/">جديد للمشاهدة ↗</a>
      <a class="chip" style="justify-content:center" target="_blank" rel="noreferrer" href="https://www.imdb.com/">IMDb الرئيسية ↗</a>
    </div>${grp("recent","نزلت قريب")}${grp("upcoming","جاية قريب")}</section>`;
}

function accountsSection(){
  const groups=[["rating","حسابات التقييم"],["streaming","منصات عالمية"],["arabic","منصات عربية"]];
  const linked=Object.keys(state.accounts).length+(state.accounts.imdb?0:1);
  return `<section class="card" id="accounts" aria-label="حساباتي المرتبطة">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><h2>حساباتي المرتبطة</h2><b style="color:var(--accent)">${linked} مرتبطة</b></div>
    <p class="dim">اربط أي حساب باسم المستخدم أو رابط البروفايل بس — <b>من غير باسورد أبدًا</b>. الربط بيطبق فورًا وبيتحفظ على جهازك. مفيش خدمة بتدي ربط رسمي للكتابة، فالربط يعني فتح وبحث بضغطة واحدة، وكل عنوان له «دوّر عليه في» كل المنصات.</p>
    ${groups.map(([kind,label])=>`<h3>${label}</h3><ul class="list list2">${SERVICES.filter(s=>s.kind===kind).map(s=>{
      const a=state.accounts[s.key], isImdb=s.key==="imdb", isLinked=!!a||isImdb;
      const open=a?.profileUrl||(a?.username&&s.profile?s.profile(a.username):isImdb?IMDB_RATINGS:s.home);
      const editing=state.editingAccount===s.key;
      return `<li class="acct">
        <div style="display:flex;align-items:center;gap:10px">
          <span class="tile-letter" dir="ltr" style="background:linear-gradient(150deg,${hue(s.name)},#120e1a 145%);width:44px;height:44px;border-radius:12px">${esc(s.name[0])}</span>
          <span style="flex:1;min-width:0"><b dir="ltr" style="display:block;text-align:right">${esc(s.name)}</b>
          <span class="dim" style="font-size:12px">${isLinked?(a?.username?`مرتبط: ${esc(a.username)}`:isImdb?"مرتبط: تقييماتك والوتش ليست":"مرتبط ✓"):"مش مرتبط لسه"}</span></span>
          <span class="badge" ${isLinked?'style="background:var(--accent);color:var(--on-accent)"':""}>${isLinked?"مرتبط ✓":"اربطه"}</span>
        </div>
        <div class="row" style="margin-top:10px">
          <a class="chip" style="justify-content:center" target="_blank" rel="noreferrer" href="${esc(open)}" aria-label="افتح ${esc(s.name)}">افتح ${esc(s.name)} ↗</a>
          <button class="btn" data-acct-edit="${s.key}" aria-expanded="${editing}">${isLinked?"عدّل الربط":"اربط حسابي"}</button>
        </div>
        ${editing?`<form data-acct-form="${s.key}" style="display:grid;gap:8px;margin-top:12px">
          <input name="username" aria-label="اسم المستخدم على ${esc(s.name)}" dir="ltr" style="text-align:left;background:var(--surface)" placeholder="اسم المستخدم (من غير باسورد)" value="${esc(a?.username||"")}" maxlength="120" autocomplete="off">
          <input name="profileUrl" aria-label="رابط البروفايل على ${esc(s.name)}" dir="ltr" style="text-align:left;background:var(--surface)" placeholder="رابط البروفايل https://… (اختياري)" value="${esc(a?.profileUrl||"")}" maxlength="500" autocomplete="off">
          <div class="row"><button class="btn btn-accent" type="submit">احفظ الربط فورًا</button>
          ${a?`<button class="btn" type="button" data-acct-unlink="${s.key}" style="color:var(--crimson)">فك الربط</button>`:""}</div>
        </form>`:""}
      </li>`;}).join("")}</ul>`).join("")}
  </section>`;
}

function librarySection(){
  const counts={all:state.movies.length,want:state.movies.filter(m=>m.status==="want").length,watched:state.movies.filter(m=>m.status==="watched").length,fav:state.movies.filter(m=>m.fav).length,movie:state.movies.filter(m=>m.type==="movie").length,series:state.movies.filter(m=>m.type==="series").length,anime:state.movies.filter(m=>m.type==="anime").length};
  let list=state.movies.filter(m=>state.filter==="all"||(state.filter==="fav"?m.fav:state.filter==="want"||state.filter==="watched"?m.status===state.filter:m.type===state.filter));
  const q=state.search.trim().toLowerCase();
  if(q) list=list.filter(m=>m.title.toLowerCase().includes(q));
  if(state.sort==="mine") list=[...list].sort((a,b)=>(b.rating||0)-(a.rating||0));
  if(state.sort==="year") list=[...list].sort((a,b)=>(b.year||0)-(a.year||0));
  const filters=[["all",`الكل (${counts.all})`],["want",`عايز أشوفه (${counts.want})`],["watched",`شفته (${counts.watched})`],["fav",`المفضلة ♥ (${counts.fav})`],["movie",`أفلام (${counts.movie})`],["series",`مسلسلات (${counts.series})`],["anime",`أنمي (${counts.anime})`]];
  return `<section class="plain" id="library" aria-label="مكتبتي">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><h2>مكتبتي</h2><span class="dim">${list.length} عنوان</span></div>
    <div class="filters">${filters.map(([k,l])=>`<button class="chip ${state.filter===k?"on":""}" data-filter="${k}" aria-pressed="${state.filter===k}">${l}</button>`).join("")}</div>
    <div class="row" style="margin-top:12px">
      <input id="libSearch" aria-label="دوّر في مكتبتك" placeholder="دوّر باسم العنوان…" value="${esc(state.search)}" style="background:var(--surface)">
      <select id="libSort" aria-label="رتّب حسب" style="flex:0 0 140px;background:var(--surface)">
        <option value="added" ${state.sort==="added"?"selected":""}>الأحدث إضافة</option>
        <option value="mine" ${state.sort==="mine"?"selected":""}>تقييمي</option>
        <option value="year" ${state.sort==="year"?"selected":""}>سنة الإصدار</option>
      </select>
    </div>
    ${list.length?`<ul class="grid">${list.map(m=>`<li>
      <button class="poster" data-detail="${m.id}" aria-label="تفاصيل ${esc(m.title)}" style="background:linear-gradient(160deg,${hue(m.title)},#120e1a 130%)">
        <span style="display:flex;justify-content:space-between"><span class="badge" style="background:rgba(0,0,0,.35);color:#f3efe6">${TYPE_AR[m.type]}</span><span>${m.fav?"♥":""}</span></span>
        <span><span class="t" dir="ltr" style="display:block;text-align:left">${esc(m.title)}</span>
        <span style="font-size:12px;opacity:.85">${m.year||""}${m.seasons?` · ${m.seasons} موسم`:""}${m.episodes?` · ${m.episodes} حلقة`:""}</span>
        <span style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px">
          <span>${m.status==="watched"?(m.rating?`تقييمي <span dir="ltr">${m.rating}/10</span>`:"شفته"):"عايز أشوفه"}</span>
          ${m.imdb?`<span dir="ltr">IMDb ${m.imdb}</span>`:""}</span></span>
      </button>
      <a class="chip" style="width:100%;justify-content:center;margin-top:6px" target="_blank" rel="noreferrer" href="${imdbSearch(m.title,m.year)}">قيّم على IMDb ★</a>
    </li>`).join("")}</ul>`
    :`<div class="card" style="text-align:center"><b>${q?"مفيش عنوان مطابق لبحثك":"لسه مفيش عناوين هنا"}</b>
      <p class="dim">ابدأ بكتابة اسم فوق وهتطلع لك اقتراحات، أو خد ترشيحات الليلة.</p>
      <div class="row" style="max-width:360px;margin:12px auto 0"><a class="chip" style="justify-content:center;background:var(--crimson);color:#fff" href="#add">+ ضيف عنوان</a><a class="chip" style="justify-content:center" href="#mood">ترشيحات الليلة</a></div></div>`}
  </section>`;
}

function tasteSection(){
  const dist=[[9,24],[8,128],[7,209],[6,30],[1,1]];
  const genres=[["دراما Drama",572],["إثارة Thriller",254],["كوميديا Comedy",188],["جريمة Crime",168],["أكشن Action",125],["رومانسي Romance",115],["غموض Mystery",114],["أنيميشن Animation",114],["فانتازيا Fantasy",99],["خيال علمي Sci-Fi",95]];
  return `<section class="card" aria-label="ذوقي على IMDb"><h2>ذوقي على IMDb</h2>
    <p class="dim">الوتش ليست <b>733</b> عنوان، وقيّمت <b>392</b> بمتوسط <b dir="ltr">7.36</b> — مفيش 10، التسعة سقفك.</p>
    <h3>توزيع تقييماتك</h3>
    ${dist.map(([s,c])=>`<div style="display:flex;align-items:center;gap:8px;font-size:14px;margin-top:6px"><span dir="ltr" style="width:56px"><b>${s} / 10</b></span><span class="bar"><i style="width:${Math.max(2,c/209*100)}%;background:var(--crimson)"></i></span><span style="width:80px"><b>${c}</b> عنوان</span></div>`).join("")}
    <h3>التسعات بتاعتك (24)</h3>
    <div style="display:flex;flex-wrap:wrap;gap:8px">${NINES.map(t=>`<span class="badge" dir="ltr" style="font-size:13px;padding:6px 12px">${esc(t)} <b style="color:var(--accent)">9</b></span>`).join("")}</div>
    <h3>أنواعك المفضلة في الوتش ليست</h3>
    ${genres.map(([g,c])=>`<div style="display:flex;align-items:center;gap:8px;font-size:14px;margin-top:6px"><span style="width:130px">${g}</span><span class="bar"><i style="width:${Math.max(4,c/572*100)}%"></i></span><b style="width:36px;text-align:left">${c}</b></div>`).join("")}
    <p class="dim" style="margin-top:16px">مراجعة IMDb بتاريخ 22 ديسمبر 2026. <a target="_blank" rel="noreferrer" href="${IMDB_WATCHLIST}">الوتش ليست ↗</a> · <a target="_blank" rel="noreferrer" href="${IMDB_RATINGS}">تقييماتي ↗</a></p>
  </section>`;
}

/* Detail dialog */
function openDetail(m){
  const d=$("#detail");
  const stars=m.rating?Math.round(m.rating/2):0;
  const stream=[...SERVICES].filter(s=>s.kind!=="rating")
    .sort((a,b)=>m.type==="anime"?Number(b.key==="crunchyroll")-Number(a.key==="crunchyroll"):0);
  d.innerHTML=`
  <div class="hero" style="background:linear-gradient(150deg,${hue(m.title)},#120e1a 135%)">
    <div style="display:flex;justify-content:space-between;gap:8px">
      <span class="font-display" dir="ltr" style="font-size:38px;line-height:1;text-align:left">${esc(m.title)}</span>
      <button class="btn" id="dClose" aria-label="اقفل التفاصيل" style="background:rgba(0,0,0,.3);color:#fff;min-width:44px">×</button>
    </div>
    <p style="font-size:14px;opacity:.9"><span class="badge" style="background:rgba(0,0,0,.35);color:#f3efe6">${TYPE_AR[m.type]}</span>
    ${m.year||""}${m.seasons?` · ${m.seasons} موسم`:""}${m.episodes?` · ${m.episodes} حلقة`:""}${m.airStatus?m.airStatus==="ongoing"?" · لسه شغال":" · منتهي":""}</p>
  </div>
  <div class="scoregrid">
    <div><b dir="ltr">${m.imdb||"—"}</b><span>IMDb</span></div>
    <div><b dir="ltr">${m.rt?m.rt+"%":"—"}${m.rtAudience?` <small style="color:var(--dim)">/ ${m.rtAudience}%</small>`:""}</b><span>RT نقاد / جمهور</span></div>
    <div><b dir="ltr">${m.rating?m.rating+"/10":"—"}</b><span>تقييمي</span></div>
  </div>
  ${(m.anilist||m.mal)?`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
    ${m.anilist?`<span class="badge" style="font-size:13px;padding:8px 12px">AniList <span dir="ltr">${m.anilist}%</span></span>`:""}
    ${m.mal?`<span class="badge" style="font-size:13px;padding:8px 12px">MyAnimeList <span dir="ltr">${m.mal}/10</span></span>`:""}</div>`:""}
  <h3>دوّر عليه فين؟</h3>
  <p class="dim" style="margin:0">روابط بحث فورية بضغطة واحدة — التوفر بيختلف حسب البلد والاشتراك.</p>
  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
    ${stream.map(s=>`<a class="chip" target="_blank" rel="noreferrer" href="${s.search(m.year?`${m.title} ${m.year}`:m.title)}" aria-label="دوّر على ${esc(m.title)} في ${esc(s.name)}" ${m.type==="anime"&&s.key==="crunchyroll"?'style="background:#c2570f;color:#fff"':""}>${esc(s.name)} ↗</a>`).join("")}
  </div>
  <h3>تقييمات ومراجعات</h3>
  <div style="display:flex;flex-wrap:wrap;gap:6px">
    ${SERVICES.filter(s=>s.kind==="rating").map(s=>`<a class="chip" target="_blank" rel="noreferrer" href="${s.search(m.year?`${m.title} ${m.year}`:m.title)}">${esc(s.name)} ↗</a>`).join("")}
  </div>
  <h3>تقييمك</h3>
  <div class="stars" dir="ltr" style="text-align:right">
    ${[1,2,3,4,5].map(n=>`<button data-star="${n}" class="${stars>=n?"on":""}" aria-label="قيّمه ${n*2} من 10" aria-pressed="${stars>=n}">★</button>`).join("")}
    <span class="dim">${m.rating?`<span dir="ltr">${m.rating}/10</span>`:"دوس نجمة وقيّمه"}</span>
  </div>
  <p class="dim">تقييمك بيطبق هنا فورًا وبيتسجل في طابور المزامنة في نفس اللحظة.</p>
  <div class="row" style="margin-top:12px">
    <button class="btn btn-accent" id="dStatus">${m.status==="watched"?"رجّعه لقائمة المشاهدة":"علّمه إني شفته ✓"}</button>
    <button class="btn" id="dFav" aria-pressed="${m.fav}" ${m.fav?'style="background:var(--crimson);color:#fff"':""}>♥ مفضل</button>
  </div>
  <label style="display:block;margin-top:16px;font-weight:700;font-size:14px">ملحوظاتك
    <textarea id="dNote" rows="3" placeholder="إيه اللي عجبك أو معجبكش؟" style="margin-top:6px">${esc(m.note||"")}</textarea></label>
  <button class="btn" id="dSaveNote" style="width:100%;margin-top:8px">احفظ الملحوظة</button>
  <div style="border-top:1px solid var(--border);margin-top:20px;padding-top:16px" id="dDeleteZone">
    <button class="btn" id="dDelete" style="color:var(--crimson);background:none">شيل العنوان من مكتبتي</button>
  </div>`;
  if(!d.open) d.showModal();
  $("#dClose",d).onclick=()=>d.close();
  d.querySelectorAll("[data-star]").forEach(b=>b.onclick=()=>{
    const n=+b.dataset.star, next=stars===n?null:n*2;
    updateMovie(m,{rating:next}); openDetail(m);
  });
  $("#dStatus",d).onclick=()=>{ updateMovie(m,{status:m.status==="watched"?"want":"watched"}); openDetail(m); };
  $("#dFav",d).onclick=()=>{ updateMovie(m,{fav:!m.fav}); openDetail(m); };
  $("#dSaveNote",d).onclick=()=>{ m.note=$("#dNote",d).value; save(); notify("اتحفظت ملحوظتك ✓"); };
  $("#dDelete",d).onclick=()=>{
    $("#dDeleteZone",d).innerHTML=`<div class="row"><button class="btn-crimson" id="dDeleteYes">أيوه، شيله خالص</button><button class="btn" id="dDeleteNo">لا، خليه</button></div>`;
    $("#dDeleteNo",d).onclick=()=>openDetail(m);
    $("#dDeleteYes",d).onclick=()=>{
      const snap={...m};
      state.movies=state.movies.filter(x=>x.id!==m.id);
      if(m.status==="want") queueSync(m,"watchlist_remove");
      save(); d.close(); render();
      offerUndo(`اتشال «${snap.title}». غلطت؟`,()=>{ state.movies.unshift(snap); if(snap.status==="want") queueSync(snap,"watchlist_add"); save(); render(); notify(`رجع «${snap.title}» زي ما كان ✓`); });
    };
  };
}

/* Recommendations: taste-anchored, includes series + anime */
const REC_POOL={
  laugh:[["The Grand Budapest Hotel",2014,"movie",88,"كوميديا Wes Anderson الأنيقة، قريبة من حبك لمخرجين مؤلفين زي Coen وJarmusch."],["Coco",2017,"movie",86,"أنيميشن دافي وبيضحّك، والأنيميشن عندك 114 عنوان."],["Spy x Family",2022,"anime",84,"أنمي عائلي خفيف، بعد ما اديت Your Name تسعة."]],
  thrill:[["Severance",2022,"series",92,"ثريلر مؤسسي بارد على خط Dark وChernobyl اللي اديتهم تسعة."],["Prisoners",2013,"movie",90,"ثريلر جريمة تقيل، من عيلة Memories of Murder وParasite."],["Monster",2004,"anime",89,"أنمي ثريلر نفسي، لو Death Note تسعة عندك فده ملعبك."]],
  cry:[["Frieren: Beyond Journey's End",2023,"anime",91,"دراما هادية عن الزمن والفقد، قريبة من وجع Your Name."],["Manchester by the Sea",2016,"movie",88,"دراما حزن صريحة، والدراما 572 عنوان في قائمتك."],["Kotch",1971,"movie",85,"من اختياراتك السبعيناتية الأقوى، دافي ومؤثر."]],
  think:[["Dark",2017,"series",94,"أنت اديته تسعة أصلًا — لو ما كملتوش، كمّله."],["Arrival",2016,"movie",90,"خيال علمي فكري على خط Interstellar وInception."],["Steins;Gate",2011,"anime",88,"سفر عبر الزمن بأنمي، لعشاق Dark وDeath Note."]],
  chill:[["Amélie",2001,"movie",87,"ليلة هادية ملونة، قريبة من رومانسية Love Story عندك."],["Soul",2020,"movie",86,"أنيميشن مريح ويفكّر، من غير ما يتقل."],["Laid-Back Camp",2018,"anime",82,"أنمي أهدى حاجة ممكنة لليلة رايقة."]],
  horror:[["The Witch",2015,"movie",80,"رعب أجواء وقصة أولًا، بعيد عن نمط الستات المهوّلة عندك."],["Monster",2004,"anime",86,"رعب نفسي بطيء، مش صدمات رخيصة."],["True Detective",2014,"series",89,"جريمة قاتمة على خط Sopranos وBreaking Bad."]],
  romance:[["Your Name",2016,"anime",95,"تسعتك بنفسك — إعادة مشاهدة مستحقة."],["La La Land",2016,"movie",86,"رومانسية موسيقية، والرومانسي عندك 115 عنوان."],["Love Story",1970,"movie",84,"اختيارك السبعيناتي، بسيط ولسه بيوجع."]],
  epic:[["Vinland Saga",2019,"anime",90,"ملحمة فايكنج بأنمي، على خط Attack on Titan."],["Mad Max: Fury Road",2015,"movie",88,"أكشن ملحمي نقي، قريب من طاقة Dark Knight."],["Lawrence of Arabia",1962,"movie",93,"تسعتك الكلاسيكية، الشاشة الكبيرة بتاعته."]],
};


/* Recommendations on each user's own taste: score/order/reason adapt
   from their library (ratings, favourites, watchlist, type + era
   affinity) and sharpen as they rate. Tiny library -> Ahmad-taste pool,
   labelled honestly in the section text. */
function tasteSignal(){
  return state.movies.filter(m=>m.rating||m.fav).length;
}
function personalize(pool){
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
  return pool
    .filter(([t])=>!state.movies.some(m=>m.title.toLowerCase()===t.toLowerCase()))
    .map(([title,year,type,base,why])=>{
      const meta=metaFor(title);
      let delta=(typeScore[type]||0)+Math.min(4,(decades[Math.floor((year||0)/10)*10]||0)*1.5)
        +(meta.imdb?(meta.imdb-7.5)*2:0);
      const score=Math.max(55,Math.min(99,Math.round(base*(1-w*0.45)+(base+delta)*(w*0.45)+delta*w*0.55)));
      let reason=why;
      if(signal>=3&&typeHigh[type]>=2)
        reason+=` وذوقك بيأكدها: عندك ${typeHigh[type]} من الـ${TYPE_AR[type]==="فيلم"?"أفلام":TYPE_AR[type]==="مسلسل"?"مسلسلات":"أنمي"} قيّمتهم عالي أو في مفضلتك.`;
      else if(signal>=3&&meta.imdb>=8.5)
        reason+=` وتقييمه العالي على IMDb ماشي مع متوسط تقييماتك.`;
      return {title,year,type,score,why:reason,imdb:meta.imdb,wiki:meta.wiki};
    })
    .sort((a,b)=>b.score-a.score);
}

let dlTimer=null;
const RESOURCES=["./","index.html","app.js","icon.svg","icon-192.png","icon-512.png","manifest.webmanifest"];
function dlPaint(){
  const dl=state.dl, pct=dl.total?Math.round(dl.done/dl.total*100):0;
  const bar=$("#dlBar"), cnt=$("#dlCount"), lbl=$("#dlLabel");
  if(bar) bar.value=pct;
  if(cnt) cnt.textContent=`${dl.done}/${dl.total} · ${pct}%`;
  if(lbl) lbl.textContent=dl.status==="done"?"بياناتك محفوظة على الجهاز ✓":dl.status==="downloading"?"بيحفظ بياناتك في الخلفية…":dl.status==="paused"?"الحفظ واقف مؤقتًا":"احفظ بياناتك على الجهاز";
}
function runDownload(){
  const items=[...RESOURCES.map(r=>"res:"+r),...state.movies.map(m=>"movie:"+m.id),...state.sync.map(i=>"sync:"+i.id)];
  if(state.dl.total!==items.length||state.dl.status==="done"&&state.dl.done>=state.dl.total&&items.length!==state.dl.total)
    state.dl={status:"downloading",done:0,total:items.length,at:state.dl.at};
  if(state.dl.done>=state.dl.total&&state.dl.total>0&&state.dl.status!=="downloading"){ /* restart fresh save */ state.dl.done=0; }
  state.dl.status="downloading"; store.set("download",state.dl); render();
  clearInterval(dlTimer);
  dlTimer=setInterval(()=>{
    const records=[...RESOURCES.map(r=>["res:"+r,r]),...state.movies.map(m=>["movie:"+m.id,m]),...state.sync.map(i=>["sync:"+i.id,i])];
    const next=Math.min(state.dl.total,state.dl.done+4);
    for(const [k,v] of records.slice(state.dl.done,next)){
      if(k.startsWith("res:")&&"caches" in window){
        caches.open("mmz-data-v1").then(c=>c.add(k.slice(4))).catch(()=>{});
      }
      store.set("item-"+k,v);
    }
    state.dl.done=next;
    if(next>=state.dl.total){ state.dl.status="done"; state.dl.at=new Date().toISOString(); clearInterval(dlTimer); }
    store.set("download",state.dl);
    if(state.dl.status==="done") render(); else dlPaint();
  },140);
}

function wire(){
  document.querySelectorAll("[data-open-drawer]").forEach(b=>b.onclick=()=>openDrawer(b.dataset.openDrawer,b.dataset.openDrawer));
  const dc=$("#drawerClose"); if(dc) dc.onclick=()=>closeDrawer(false);
  const db=$("#drawerBackdrop"); if(db) db.onclick=()=>closeDrawer(false);
  const undoBtn=$("#undoBtn"); if(undoBtn) undoBtn.onclick=()=>{ const r=state.undo.run; state.undo=null; r(); };
  /* Add form + autocomplete */
  let picked=null, selType="movie", selStatus="want", active=-1, suggestions=[];
  const titleInput=$("#titleInput"), yearInput=$("#yearInput"), list=$("#suggestList");
  document.querySelectorAll("[data-type]").forEach(b=>b.onclick=()=>{
    selType=b.dataset.type;
    document.querySelectorAll("[data-type]").forEach(x=>x.setAttribute("aria-pressed",x===b));
  });
  document.querySelectorAll("[data-status]").forEach(b=>b.onclick=()=>{
    selStatus=b.dataset.status;
    document.querySelectorAll("[data-status]").forEach(x=>x.setAttribute("aria-pressed",x===b));
  });
  function showSuggestions(items){
    suggestions=items; active=-1;
    if(!items.length){ list.hidden=true; titleInput.setAttribute("aria-expanded","false"); return; }
    list.innerHTML=items.map((s,i)=>`<li role="option" aria-selected="false"><button type="button" data-sug="${i}">
      <span class="tile-letter" dir="ltr" style="background:linear-gradient(160deg,${hue(s.title)},#120e1a 140%)">${esc(s.title[0]||"?")}</span>
      <span style="flex:1;min-width:0"><b dir="ltr" style="display:block;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(s.title)}${s.year?` <span style="color:var(--dim);font-weight:400">(${s.year})</span>`:""}</b>
      <span class="dim" style="font-size:12px">${esc(s.sub||"")}</span></span>
      <span class="badge">${TYPE_AR[s.type]||"فيلم"}</span></button></li>`).join("");
    list.hidden=false; titleInput.setAttribute("aria-expanded","true");
    list.querySelectorAll("[data-sug]").forEach(b=>{
      b.addEventListener("mousedown",e=>{ e.preventDefault(); choose(suggestions[+b.dataset.sug]); });
    });
  }
  function choose(s){
    picked=s; titleInput.value=s.title; if(s.year) yearInput.value=s.year;
    selType=s.type||"movie";
    document.querySelectorAll("[data-type]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.type===selType));
    list.hidden=true; titleInput.setAttribute("aria-expanded","false"); titleInput.focus();
  }
  let debounce=null, seq=0;
  titleInput.addEventListener("input",()=>{
    picked=null;
    const q=titleInput.value.trim();
    if(q.length<2){ list.hidden=true; return; }
    const ql=q.toLowerCase();
    const local=[
      ...state.movies.filter(m=>m.title.toLowerCase().includes(ql)).map(m=>({title:m.title,year:m.year,type:m.type,sub:"في مكتبتك"})),
      ...CATALOG.filter(([t])=>t.toLowerCase().includes(ql)).map(([title,year,type])=>({title,year,type,sub:""})),
    ].filter((v,i,a)=>a.findIndex(x=>x.title===v.title)===i).slice(0,8);
    showSuggestions(local);
    clearTimeout(debounce);
    const mySeq=++seq;
    debounce=setTimeout(async()=>{
      try{
        const r=await fetch(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${enc(q)}&limit=6&namespace=0&format=json&origin=*`);
        const j=await r.json();
        if(mySeq!==seq||titleInput.value.trim()!==q) return; // stale response discarded
        const remote=(j[1]||[]).map(t=>({title:t.replace(/\s*\((film|TV series|anime|manga)\)$/i,""),year:null,type:/anime|manga/i.test(t)?"anime":/TV series/i.test(t)?"series":"movie",sub:"Wikipedia"}));
        const merged=[...local,...remote].filter((v,i,a)=>a.findIndex(x=>x.title.toLowerCase()===v.title.toLowerCase())===i).slice(0,8);
        showSuggestions(merged);
      }catch{ /* local suggestions already showing */ }
    },220);
  });
  titleInput.addEventListener("keydown",e=>{
    if(list.hidden||!suggestions.length) return;
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){
      e.preventDefault();
      active=e.key==="ArrowDown"?(active+1)%suggestions.length:(active-1+suggestions.length)%suggestions.length;
      list.querySelectorAll("[data-sug]").forEach((b,i)=>b.classList.toggle("active",i===active));
    }else if(e.key==="Enter"&&active>=0){ e.preventDefault(); choose(suggestions[active]); }
    else if(e.key==="Escape"){ list.hidden=true; }
  });
  titleInput.addEventListener("blur",()=>setTimeout(()=>list.hidden=true,120));
  $("#addForm").addEventListener("submit",e=>{
    e.preventDefault();
    const title=titleInput.value.trim(), err=$("#addError");
    if(!title){ err.hidden=false; err.textContent="اكتب اسم العنوان الأول."; return; }
    const year=yearInput.value.trim()?Number(yearInput.value):null;
    if(yearInput.value.trim()&&!/^\d{4}$/.test(yearInput.value.trim())){ err.hidden=false; err.textContent="السنة لازم تكون ٤ أرقام، أو سيبها فاضية."; return; }
    err.hidden=true;
    addMovie(title,year,selType,selStatus);
    titleInput.value=""; yearInput.value=""; picked=null;
  });
  /* Sync */
  const syncNow=$("#syncNow");
  if(syncNow) syncNow.onclick=()=>{
    const first=state.sync.find(i=>i.status==="pending");
    if(first) window.open(imdbSearch(first.title,first.year),"_blank","noopener");
    notify("فتحت أول تغيير على IMDb — اعمله هناك ودوس «عملتها ✓» وهيتعلم اتزامن فورًا.");
  };
  document.querySelectorAll("[data-applied]").forEach(b=>b.onclick=()=>{
    const i=state.sync.find(x=>String(x.id)===b.dataset.applied);
    if(i){ i.status="applied"; save(); render(); notify(`اتزامن ✓ «${i.title}»`); }
  });
  document.querySelectorAll("[data-requeue]").forEach(b=>b.onclick=()=>{
    const i=state.sync.find(x=>String(x.id)===b.dataset.requeue);
    if(i){ i.status="pending"; save(); render(); }
  });
  /* Offline / update */
  const dlStart=$("#dlStart"); if(dlStart) dlStart.onclick=runDownload;
  const dlPause=$("#dlPause"); if(dlPause) dlPause.onclick=()=>{ clearInterval(dlTimer); state.dl.status="paused"; store.set("download",state.dl); render(); };
  const cu=$("#checkUpdate"); if(cu) cu.onclick=()=>checkUpdate(true);
  const ib=$("#installBtn"); if(ib) ib.onclick=async()=>{
    if(deferredInstall){ deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall=null; }
    else notify(installGuide());
  };
  const eb=$("#exportBtn"); if(eb) eb.onclick=()=>{
    const blob=new Blob([JSON.stringify(backupData(),null,2)],{type:"application/json"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download=`mmz-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click(); URL.revokeObjectURL(a.href);
    store.set("last-export",new Date().toISOString());
    notify("اتصدّرت نسختك الاحتياطية ✓ احفظ الملف في مكان آمن.");
  };
  const imp=$("#importFile"); if(imp) imp.onchange=async()=>{
    const file=imp.files[0]; if(!file) return;
    try{
      const data=JSON.parse(await file.text());
      if(!Array.isArray(data.movies)) throw new Error("bad backup");
      const before=backupData();
      state.movies=data.movies; state.sync=data.sync||[]; state.accounts=data.accounts||{}; state.recs=data.recs||[];
      save(); render();
      offerUndo("استرجعت النسخة الاحتياطية. مش دي اللي قصدتها؟",()=>{
        state.movies=before.movies; state.sync=before.sync; state.accounts=before.accounts; state.recs=before.recs;
        save(); render(); notify("رجعت بياناتك اللي قبل الاسترجاع ✓");
      });
      notify(`اتاسترجعت بياناتك: ${state.movies.length} عنوان ✓`);
    }catch{ notify("الملف ده مش نسخة MMZ احتياطية صالحة، بياناتك زي ما هي."); }
  };
  /* Mood */
  document.querySelectorAll("[data-mood]").forEach(b=>b.onclick=()=>{ state.mood=b.dataset.mood; render(); });
  $("#recommend").onclick=()=>{
    state.recs=personalize(REC_POOL[state.mood]||[]);
    save(); render();
    notify(state.recs.length?"دي ترشيحات الليلة على ذوقك، اختار اللي يشدك.":"كل ترشيحات المزاج ده في مكتبتك أصلًا.");
  };
  document.querySelectorAll("[data-rec-add]").forEach(b=>b.onclick=()=>{
    const r=state.recs[+b.dataset.recAdd]; if(!r) return;
    addMovie(r.title,r.year,r.type,"want");
    state.recs.splice(+b.dataset.recAdd,1); save(); render();
  });
  document.querySelectorAll("[data-rec-dismiss]").forEach(b=>b.onclick=()=>{
    const [r]=state.recs.splice(+b.dataset.recDismiss,1); save(); render();
    if(r) offerUndo(`شلت «${r.title}» من الترشيحات.`,()=>{ state.recs.unshift(r); save(); render(); });
  });
  document.querySelectorAll("[data-upd-add]").forEach(b=>b.onclick=()=>{
    const u=UPDATES[+b.dataset.updAdd]; if(!u) return;
    addMovie(u[0],u[4],"movie","want"); render();
  });
  /* Accounts */
  document.querySelectorAll("[data-acct-edit]").forEach(b=>b.onclick=()=>{
    state.editingAccount=state.editingAccount===b.dataset.acctEdit?null:b.dataset.acctEdit; render();
  });
  document.querySelectorAll("[data-acct-form]").forEach(f=>f.addEventListener("submit",e=>{
    e.preventDefault();
    const key=f.dataset.acctForm, username=f.username.value.trim(), profileUrl=f.profileUrl.value.trim();
    if(!username&&!profileUrl){ notify("اكتب اسم المستخدم أو رابط البروفايل، واحد منهم يكفي."); return; }
    if(profileUrl&&!/^https:\/\/\S+$/.test(profileUrl)){ notify("رابط البروفايل لازم يبدأ بـ https://"); return; }
    state.accounts[key]={username,profileUrl,at:new Date().toISOString()};
    state.editingAccount=null; save(); render();
    notify(`اتربط حساب ${SERVICES.find(s=>s.key===key)?.name||key} فورًا ✓`);
  }));
  document.querySelectorAll("[data-acct-unlink]").forEach(b=>b.onclick=()=>{
    delete state.accounts[b.dataset.acctUnlink]; state.editingAccount=null; save(); render(); notify("اتفك الربط.");
  });
  /* Library */
  document.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{ state.filter=b.dataset.filter; render(); });
  const ls=$("#libSearch");
  ls.addEventListener("input",()=>{ state.search=ls.value; const pos=ls.selectionStart; render();
    const n=$("#libSearch"); n.focus(); n.setSelectionRange(pos,pos); });
  $("#libSort").onchange=e=>{ state.sort=e.target.value; render(); };
  document.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>{
    const m=state.movies.find(x=>String(x.id)===b.dataset.detail); if(m) openDetail(m);
  });
}

async function checkUpdate(manual){
  try{
    const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});
    const j=await r.json();
    if(j.version&&j.version!==VERSION){
      if(sessionStorage.getItem("mmz-update-attempted")===j.version){
        if(manual) notify("في نسخة أحدث، حدّث الصفحة يدويًا وبياناتك محفوظة.");
        return;
      }
      sessionStorage.setItem("mmz-update-attempted",j.version);
      location.reload();
    }else if(manual) notify("أنت على أحدث نسخة ✓");
  }catch{ if(manual) notify("معرفتش أفحص التحديث دلوقتي (يمكن مفيش نت)."); }
}

render();
if(!store.get("backup",null)) save(); // first automatic snapshot on this device
checkUpdate(false);
if(navigator.storage?.persist) navigator.storage.persist().catch(()=>{});
if(state.dl.status!=="done"&&state.dl.status!=="paused") setTimeout(runDownload,800);
if("serviceWorker" in navigator){
  navigator.serviceWorker.register("sw.js").catch(()=>{});
}
window.addEventListener("online",render);
window.addEventListener("offline",render);
