const CACHE='mcfr-protocols-v42-20261202q';
const FILES=["./", "index.html", "style.css", "app.js", "burn.js", "data.js", "meds.js", "formulary.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "img/110.jpg", "img/111.jpg", "img/112.jpg", "img/113.jpg", "img/115.jpg", "img/120.jpg", "img/134.jpg", "img/74.jpg", "img/75.jpg", "img/85.jpg", "img/97.jpg", "img/98.jpg", "img/burn_a.jpg", "img/burn_a_map.png", "img/burn_p_map.png", "img/burn_p.jpg", "img/logo.jpg", "img/logo-sm.jpg"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));});
