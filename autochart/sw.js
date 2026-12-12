/* Trauma Star Auto Chart - offline cache. Bump CACHE when index.html changes. */
var CACHE="autochart-20261212k";
var FILES=["./","./index.html","./manifest.webmanifest","./icons/icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png"];
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).catch(function(){}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(x){return x===CACHE||x.indexOf("autochart-")!==0?null:caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){if(e.request.method!=="GET")return;
e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(CACHE).then(function(h){h.put(e.request,c)}).catch(function(){});return r}).catch(function(){return caches.match(e.request).then(function(h){return h||caches.match("./index.html")})}))});
