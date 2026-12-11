/* Offline support: network first for the app files, cache as fallback. Bump VER after big changes. */
const VER='workshop-v1';
const SHELL=['./','./index.html','./style.css','./script.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const CDN='https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(VER);await Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})));try{await c.add(new Request(CDN,{mode:'no-cors'}))}catch(x){}self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==VER)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){
  e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(VER).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
 }else if(r.url===CDN){
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(VER).then(x=>x.put(r,c));return res})));
 }
});
