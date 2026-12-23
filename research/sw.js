/* Research desk offline cache. Network first, own site only. Bump CACHE when files change. */
var CACHE='research-20261223g';
var FILES=['./','./index.html','./style.css','./app.js','./pages.js','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','../v3/data.js','../v3/formulary.js'];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES.map(function(f){return new Request(f,{cache:'reload'})}))}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(x){return x!==CACHE&&x.indexOf('research-')===0?caches.delete(x):null}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(function(r){if(r.ok){var c=r.clone();caches.open(CACHE).then(function(h){h.put(e.request,c)}).catch(function(){})}return r}).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(h){return h||caches.match('./index.html')})}))});
