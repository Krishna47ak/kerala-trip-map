// Install button, offline copy and updates
(()=>{
const $=i=>document.getElementById(i),inst=$('inst');
const app=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let ask=null,offline=false,left=-1,hidden=false;try{hidden=localStorage.getItem('kerala-map-noinstall')==='1'}catch(e){}
const redraw=()=>window.dispatchEvent(new Event('map-redraw'));
const show=v=>{inst.hidden=!v;redraw()};
async function install(){
 if(ask){const a=ask;ask=null;a.prompt();const r=await a.userChoice;if(r.outcome==='accepted')show(false);appBox();return}
 if(ios)toast('In Safari, tap Share, then “Add to Home Screen”.','OK',()=>{});
 else toast('Open the browser menu and choose “Install app” or “Add to Home screen”.','OK',()=>{})}
window.appBox=()=>{const b=$('appbox');if(!b)return;b.innerHTML='';
 const p=document.createElement('p');p.textContent=offline?'Saved on this device. The map works without internet.'+(left>0?' Photos still to save: '+left+'.':left===0?' Photos are saved too.':''):'serviceWorker' in navigator&&location.protocol.startsWith('http')?'Saving the map for offline use…':'Open the web address of this map to install it.';b.append(p);
 if(!app&&location.protocol.startsWith('http')){const x=document.createElement('button');x.className='txt';x.textContent='Install app';x.onclick=install;b.append(x)}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;if(!hidden)show(true)});
addEventListener('appinstalled',()=>{ask=null;show(false);toast('Installed. Open it from your home screen.')});
$('insgo').onclick=install;
$('insx').onclick=()=>{hidden=true;try{localStorage.setItem('kerala-map-noinstall','1')}catch(e){}show(false)};
if(ios&&!app&&!hidden)show(true);
appBox();
// save the photos after the map itself, a few at a time, and carry on later if the network drops
let saving=false;
async function savePhotos(){if(saving||!window.PHOTOS||!('caches' in window))return;saving=true;
 try{const c=await caches.open('kerala-trip-photos'),want=[...new Set(Object.values(PHOTOS).flat().map(p=>new URL('photos/'+p[0],location.href).href))],have=new Set((await c.keys()).map(r=>r.url));
  for(const u of have)if(!want.includes(u))await c.delete(u);
  const todo=want.filter(u=>!have.has(u));left=todo.length;appBox();
  await Promise.all([0,1,2].map(async()=>{for(let u;navigator.onLine!==false&&(u=todo.shift());)try{const r=await fetch(u);if(r.ok){await c.put(u,r);left--;if(left%10===0)appBox()}}catch(e){}}));
 }catch(e){}saving=false;appBox()}
addEventListener('online',()=>savePhotos());
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
 const had=!!navigator.serviceWorker.controller;let moved=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!moved){moved=true;location.reload()}});
 const ready=w=>toast('A new version of the map is ready.','Update',()=>w.postMessage('update'));
 navigator.serviceWorker.register('sw.js').then(r=>{
  if(r.waiting&&had)ready(r.waiting);
  r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)ready(w)})})}).catch(()=>{});
 navigator.serviceWorker.ready.then(()=>{offline=true;appBox();savePhotos();if(app&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})})}
})();
