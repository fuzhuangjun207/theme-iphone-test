// Auto-update SW v76: on activate, clear old caches, claim clients, notify pages to auto-refresh once.
const CACHE="ai-translation-shell-v76";
const VERSION="76";
self.addEventListener("install",e=>{e.waitUntil(self.skipWaiting())});
self.addEventListener("message",e=>{if(e.data&&e.data.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{
  const ks=await caches.keys();
  const hadOld=ks.some(k=>k!==CACHE);
  await Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
  const cs=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  for(const c of cs){
    if(hadOld){try{c.navigate(c.url);continue}catch(err){}}
    c.postMessage({type:"SW_UPDATED",version:VERSION});
  }
})())});
self.addEventListener("fetch",e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=="GET"||url.pathname.includes("/api/"))return;
 const code=/\.(?:js|css|html)$/.test(url.pathname)||e.request.mode==="navigate";
 if(code){e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(h=>h||caches.match("./"))));return}
 e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r})));
});
