// Change VERSION with every release, so installed copies fetch the new files
const VERSION='2027-01-01-1',CACHE='kerala-trip-map-'+VERSION;
const PHOTOS='kerala-trip-photos';                                               // kept between versions, filled by pwa.js
const FILES=['./','index.html','photos.js','map-data.js','map-layer.js','pwa.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kerala-trip-map-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;               // online search and routing go straight to the network
 if(u.pathname.includes('/photos/')){e.respondWith(caches.open(PHOTOS).then(async c=>await c.match(e.request)||fetch(e.request)));return}
 e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await c.match('index.html'));return hit||fetch(e.request)}))});
