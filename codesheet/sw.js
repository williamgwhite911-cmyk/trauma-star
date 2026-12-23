// Newest copy when there is signal, saved copy when there is not.
const C='codesheet-20261223a',F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('codesheet-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith((async()=>{const c=await caches.open(C),s=await c.match(e.request,{ignoreSearch:true});
 const n=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});if(!s)return n;
 return Promise.race([n.catch(()=>s),new Promise(r=>setTimeout(()=>r(s),2500))])})())});
