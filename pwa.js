// Install button, offline copy and updates
(()=>{
const $=i=>document.getElementById(i),inst=$('inst');
const app=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let ask=null,offline=false,hidden=false;try{hidden=localStorage.getItem('kerala-map-noinstall')==='1'}catch(e){}
const redraw=()=>window.dispatchEvent(new Event('map-redraw'));
const show=v=>{inst.hidden=!v;redraw()};
async function install(){
 if(ask){const a=ask;ask=null;a.prompt();const r=await a.userChoice;if(r.outcome==='accepted')show(false);appBox();return}
 if(ios)toast('In Safari, tap Share, then “Add to Home Screen”.','OK',()=>{});
 else toast('Open the browser menu and choose “Install app” or “Add to Home screen”.','OK',()=>{})}
window.appBox=()=>{const b=$('appbox');if(!b)return;b.innerHTML='';
 const p=document.createElement('p');p.textContent=offline?'Saved on this device. The map works without internet.':'serviceWorker' in navigator&&location.protocol.startsWith('http')?'Saving the map for offline use…':'Open the web address of this map to install it.';b.append(p);
 if(!app&&location.protocol.startsWith('http')){const x=document.createElement('button');x.className='txt';x.textContent='Install app';x.onclick=install;b.append(x)}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;if(!hidden)show(true)});
addEventListener('appinstalled',()=>{ask=null;show(false);toast('Installed. Open it from your home screen.')});
$('insgo').onclick=install;
$('insx').onclick=()=>{hidden=true;try{localStorage.setItem('kerala-map-noinstall','1')}catch(e){}show(false)};
if(ios&&!app&&!hidden)show(true);
appBox();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
 const had=!!navigator.serviceWorker.controller;let moved=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!moved){moved=true;location.reload()}});
 const ready=w=>toast('A new version of the map is ready.','Update',()=>w.postMessage('update'));
 navigator.serviceWorker.register('sw.js').then(r=>{
  if(r.waiting&&had)ready(r.waiting);
  r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)ready(w)})})}).catch(()=>{});
 navigator.serviceWorker.ready.then(()=>{offline=true;appBox();if(app&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})})}
})();
