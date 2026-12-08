const C='brotzeit-v1';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./style.css','./app1.js','./app2.js','./app3.js','./app4.js','./app5.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(res=>{
    if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}
    return res;
  }).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))));
});
