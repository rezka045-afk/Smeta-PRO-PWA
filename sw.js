'use strict';
const prefix='smeta-pro-pwa-'+self.registration.scope+'-';
const cacheName=prefix+'0.2.2-v1';
const base=self.registration.scope;
const appFiles=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
const appUrls=appFiles.map(name=>new URL(name,base).href);
const shell=appUrls[0];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(appUrls.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()) if(name.startsWith(prefix)&&name!==cacheName) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  const root=new URL(base);
  if(request.mode==='navigate'&&(url.pathname===root.pathname||url.pathname===new URL(shell).pathname)){
    event.respondWith(caches.open(cacheName).then(cache=>cache.match(shell)).then(hit=>hit||fetch(request)));
    return;
  }
  if(appUrls.includes(url.href)){
    event.respondWith(caches.open(cacheName).then(cache=>cache.match(request)).then(hit=>hit||fetch(request)));
  }
});
