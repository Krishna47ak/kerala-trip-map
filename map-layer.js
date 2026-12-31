// Offline detail layer: roads, rail, water, place names and useful places, drawn on a canvas under the route.
(()=>{
const D=window.DETAIL;if(!D)return;
const KINDS=[
 ['sight','Sights and viewpoints','--k0',4],['food','Food and cafés','--k1',9],['fuel','Petrol pumps','--k2',5],['atm','ATMs','--k3',12],
 ['health','Hospitals and pharmacies','--k4',15],['police','Police','--k5',5],['wc','Toilets','--k6',5],['temple','Temples, churches, mosques','--k7',10],['bus','Bus stands and boat jetties','--k8',5]];
// 24-unit glyphs
const GL=[
 'M12 3.500l2.500 5.300 5.800.7-4.300 4 1.200 5.800L12 16.400l-5.200 2.900L8 13.500l-4.300-4 5.800-.7z',
 'M7 3v6.500a2.200 2.200 0 0 0 1.700 2.100V21h1.600v-9.400A2.200 2.200 0 0 0 12 9.500V3h-1.200v5.500h-.7V3H8.900v5.500h-.7V3zM14.500 3v18h1.700v-7H18V7.500C18 5 16.500 3 14.500 3z',
 'M5 20V5.500C5 4.700 5.700 4 6.500 4h6c.8 0 1.500.7 1.500 1.500V12h1c1 0 1.700.8 1.700 1.700v3c0 .5.3.8.8.8s.7-.3.7-.8v-6l-2.200-2.200 1.100-1.100 2.500 2.600v7a2.200 2.200 0 0 1-4.400 0v-3.300H14V20zM7 6v4h5V6z',
 '','M9.800 4h4.400v5.800H20v4.400h-5.800V20H9.800v-5.800H4V9.800h5.800z',
 'M12 3l7.500 2.700v5.600c0 4.600-3.100 8-7.500 9.700-4.400-1.700-7.500-5.100-7.500-9.700V5.700z',
 '','M12 2.500l2 3h-1.200V8H16l1.500 4H19v8.500h-4.500V16a2.500 2.500 0 0 0-5 0v4.500H5V12h1.500L8 8h3.200V5.500H10z',
 'M6 4h12c1 0 1.800.8 1.800 1.800V17H18v2.200h-2.500V17h-7v2.200H6V17H4.200V5.800C4.200 4.800 5 4 6 4zm0 2.500V11h12V6.500zM7.500 13a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400zm9 0a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z'];
const TX={3:'₹',6:'WC'};
const X=v=>(76.5+v/1e5-76.5)*988.5,Y=v=>(9.07-8.5-v/1e5)*1000,px=lon=>(lon-76.5)*988.5,py=lat=>(9.07-lat)*1000;
const walk=(p,a,close)=>{let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];i?p.lineTo(X(x),Y(y)):p.moveTo(X(x),Y(y))}close&&p.closePath()};
const box=a=>{let x=0,y=0,b=[1e9,1e9,-1e9,-1e9];for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];const u=X(x),v=Y(y);if(u<b[0])b[0]=u;if(v<b[1])b[1]=v;if(u>b[2])b[2]=u;if(v>b[3])b[3]=v}return b};
const grow=(b,c)=>{b[0]=Math.min(b[0],c[0]);b[1]=Math.min(b[1],c[1]);b[2]=Math.max(b[2],c[2]);b[3]=Math.max(b[3],c[3])};
// group shapes in grid cells, so only what is on screen gets drawn
function grid(list,cell,close){const m=new Map();for(const parts of list){const b=box(parts[0]);for(const p of parts.slice(1))grow(b,box(p));const k=Math.floor((b[0]+b[2])/2/cell)+','+Math.floor((b[1]+b[3])/2/cell);let c=m.get(k);if(!c)m.set(k,c={p:new Path2D(),b:[1e9,1e9,-1e9,-1e9]});grow(c.b,b);for(const a of parts)walk(c.p,a,close)}return[...m.values()]}
const land=new Path2D();D.land.forEach(a=>walk(land,a,1));
const water=[0,1,2].map(n=>grid(D.water.filter(w=>w[0]===n).map(w=>w[1]),[400,60,25][n],1)),beach=grid(D.beach,60,1);
const river=grid(D.river.map(r=>[r[1]]),120),rail=grid(D.rail.map(r=>[r]),150);
const roads=[0,1,2,3,4,5].map(c=>grid(D.roads.filter(r=>r[0]===c).map(r=>[r[2]]),c<3?120:c<4?50:16));
// one label spot per road stretch: the middle of its longest straight piece
const RL=[];for(const [c,n,a] of D.roads){if(!n||c>4)continue;let x=a[0],y=a[1],m=0,s;for(let i=2;i<a.length;i+=2){const l=Math.hypot(a[i],a[i+1]);if(l>m){m=l;s=[X(x+a[i]/2),Y(y+a[i+1]/2),Math.atan2(-a[i+1]*1.0,a[i]*.9885)]}x+=a[i];y+=a[i+1]}if(s)RL.push([c,D.names[n],...s,/^(NH|SH|MDR|AH)\b/.test(D.names[n])])}
RL.sort((a,b)=>a[0]-b[0]);
const PL=D.places.map(([n,x,y,r,st])=>({n,x:px(x),y:py(y),r,st})),WL=D.waters.map(([n,x,y,r])=>({n,x:px(x),y:py(y),r}));
const POI=D.poi.map(([id,k,name,lon,lat,note])=>({id,k,name,at:[lon,lat],note,x:px(lon),y:py(lat)}));
const PC=new Map();for(const p of POI){const k=(p.x>>4)+','+(p.y>>4);(PC.get(k)||PC.set(k,[]).get(k)).push(p)}

let on={focus:0,roads:1,names:1};                          // focus: main route only, no useful places or small streets
KINDS.forEach(k=>on[k[0]]=k[0]==='police'||k[0]==='temple'?0:1);
try{Object.assign(on,JSON.parse(localStorage.getItem('kerala-map-layers')||'{}'))}catch(e){}
const cv=document.getElementById('base'),g=cv.getContext('2d'),probe=document.createElement('i');probe.hidden=true;document.body.append(probe);
let C={},SP=[],shown=[];
const css=v=>{probe.style.color=`var(${v})`;return getComputedStyle(probe).color};
function theme(){for(const v of ['land','lake','shore','beach','r0','r1','r2','r3','r4','case','rl','ink','soft','wtx','bg','shb','sht'])C[v]=css('--'+v);
 SP=KINDS.map((k,n)=>{const c=document.createElement('canvas'),s=20,q=3;c.width=c.height=s*q;const x=c.getContext('2d');x.scale(q,q);x.fillStyle=C.bg;x.beginPath();x.arc(10,10,10,0,7);x.fill();x.fillStyle=css(k[2]);x.beginPath();x.arc(10,10,8.7,0,7);x.fill();x.fillStyle=C.bg;
  if(TX[n]){x.font=`700 ${n===6?7.5:11}px "Anek Latin",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(TX[n],10,10.6)}else{x.translate(4,4);x.scale(.5,.5);x.fill(new Path2D(GL[n]),'evenodd')}return c})}
theme();
const again=()=>{theme();window.dispatchEvent(new Event('map-redraw'))};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',again);document.fonts&&document.fonts.ready.then(again);
const wid=new Map(),tw=(f,t)=>{const k=f+t;let w=wid.get(k);if(w===undefined){g.font=f;wid.set(k,w=g.measureText(t).width)}return w};

function draw({k,ox,oy,W,H,free,boxes,sb}){
 const r=Math.min(2.5,devicePixelRatio||1);if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}
 const world=()=>g.setTransform(r*k,0,0,r*k,r*ox,r*oy),v=[-ox/k,-oy/k,(W-ox)/k,(H-oy)/k],see=c=>c.b[0]<v[2]&&c.b[2]>v[0]&&c.b[1]<v[3]&&c.b[3]>v[1];
 g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);world();g.lineJoin=g.lineCap='round';
 const fill=(cs,c)=>{g.fillStyle=c;for(const x of cs)if(see(x))g.fill(x.p)},line=(cs,c,w)=>{g.strokeStyle=c;g.lineWidth=w/k;for(const x of cs)if(see(x))g.stroke(x.p)};
 g.fillStyle=C.land;g.fill(land);g.strokeStyle=C.shore;g.lineWidth=1.5/k;g.stroke(land);
 if(k>2)fill(beach,C.beach);
 if(k>1.5)line(river,C.lake,Math.min(6,.6+k*.05));
 water.forEach((w,n)=>{if(k>[0,1.5,9][n])fill(w,C.lake)});
 if(on.roads){
  const t=(a,b,lo,hi)=>lo+(hi-lo)*Math.max(0,Math.min(1,(Math.log(k)-Math.log(a))/(Math.log(b)-Math.log(a))));
  if(!on.focus&&k>30){g.setLineDash([4/k,3/k]);line(roads[5],C.r4,1.4);g.setLineDash([])}
  if(!on.focus&&k>7){const w=t(7,120,.7,7);if(k>30)line(roads[4],C.case,w+1.6);line(roads[4],k>30?C.r3:C.r4,w)}
  if(k>3.2){const w=t(3.2,120,.8,10);if(k>14)line(roads[3],C.case,w+1.8);line(roads[3],k>14?C.r3:C.r4,w)}
  const w2=t(.6,120,.7,12),w0=t(.6,120,1.3,14);if(k>4){line(roads[2],C.case,w2+2);line(roads[1],C.case,w0+2);line(roads[0],C.case,w0+2)}
  if(k>1.1)line(roads[2],C.r2,w2);line(roads[1],C.r1,w0);line(roads[0],C.r0,w0+.4)}
 if(on.roads){line(rail,C.rl,k>4?3:1.1);if(k>4){g.lineCap='butt';g.setLineDash([6/k,6/k]);line(rail,C.bg,1.6);g.setLineDash([]);g.lineCap='round'}}
 // labels, most important first, only where nothing else is
 g.setTransform(r,0,0,r,0,0);shown=[];g.textBaseline='middle';
 const text=(f,s,x,y,c,halo)=>{g.font=f;g.lineWidth=3.4;g.strokeStyle=halo;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)},put=b=>free(b)&&boxes.push(b);
 const F='"Anek Latin",system-ui,sans-serif';g.textAlign='center';
 const icon=(p,n)=>{const x=p.x*k+ox,y=p.y*k+oy;if(!put([x-10,y-10,x+10,y+10]))return;g.drawImage(SP[n],x-10,y-10,20,20);shown.push([p,x,y]);return 1};
 const pois=(ks,lab)=>{if(on.focus)return;const got=[];for(let i=Math.floor(v[0])>>4;i<=v[2]/16;i++)for(let j=Math.floor(v[1])>>4;j<=v[3]/16;j++)for(const p of PC.get(i+','+j)||[])if(ks.includes(p.k)&&k>KINDS[p.k][3]&&on[KINDS[p.k][0]]&&icon(p,p.k))got.push(p);
  if(k<lab)return;const f='500 12px '+F;for(const p of got){const x=p.x*k+ox,y=p.y*k+oy,s=p.name.length>26?p.name.slice(0,25)+'…':p.name,w=tw(f,s);if(put([x+11,y-8,x+15+w,y+8])){g.textAlign='left';text(f,s,x+13,y+1,css.k[p.k],C.land)}else if(put([x-w/2-1,y+10,x+w/2+1,y+25])){g.textAlign='center';text(f,s,x,y+18,css.k[p.k],C.land)}}g.textAlign='center'};
 const vis=p=>p.x>v[0]&&p.x<v[2]&&p.y>v[1]&&p.y<v[3];
 const names=(lo,hi)=>{if(on.names)for(const p of PL){if(p.r<lo||p.r>hi||on.focus&&p.r>2||!vis(p)||k<[0,1.1,3.4,7,14][p.r])continue;const f=(p.r<2?'600 14px ':p.r<3?'500 13px ':'500 12px ')+F,s=p.st?p.n.replace(/ (railway )?station$/i,'')+' station':p.n,w=tw(f,s),x=p.x*k+ox,y=p.y*k+oy;if(put([x-w/2-3,y-9,x+w/2+3,y+9]))text(f,s,x,y+1,p.r<2?C.ink:C.soft,C.land)}};
 if(on.names)for(const p of WL){if(!vis(p)||k<(p.r?9:2.2))continue;const f='italic 500 13px '+F,w=tw(f,p.n),x=p.x*k+ox,y=p.y*k+oy;if(put([x-w/2-3,y-9,x+w/2+3,y+9]))text(f,p.n,x,y+1,C.wtx,C.lake)}
 names(0,2);pois([0,2,4,5,8,6],26);names(3,4);pois([1,3,7],34);
 if(on.roads&&k>5){let n=0;const last=new Map();for(const [c,s,x,y,a,ref] of RL){if(n>60)break;if(on.focus&&c>2||c>2&&k<45||c>3&&k<80||x<v[0]||x>v[2]||y<v[1]||y>v[3])continue;const X=x*k+ox,Y=y*k+oy,o=last.get(s);if(o&&o.some(q=>Math.hypot(q[0]-X,q[1]-Y)<260))continue;
   const f=(ref?'700 11px ':'500 12px ')+F,w=tw(f,s);let t=a;if(t>Math.PI/2)t-=Math.PI;if(t<-Math.PI/2)t+=Math.PI;if(ref||c<3&&s.length<8)t=0;const hw=Math.abs(Math.cos(t))*w/2+Math.abs(Math.sin(t))*7+4,hh=Math.abs(Math.sin(t))*w/2+Math.abs(Math.cos(t))*7+2;if(!put([X-hw,Y-hh,X+hw,Y+hh]))continue;
   n++;(o||last.set(s,[]).get(s)).push([X,Y]);g.save();g.translate(X,Y);g.rotate(t);if(t===0&&(ref||s.length<8)){g.fillStyle=C.shb;g.beginPath();g.roundRect(-w/2-5,-8,w+10,16,4);g.fill();g.fillStyle=C.sht;g.font=f;g.fillText(s,0,1)}else text(f,s,0,1,C.soft,C.r3);g.restore()}}
 // scale bar
 {const m=111.2/k,t=[10,20,50,100,200,500,1e3,2e3,5e3,1e4,2e4,5e4,1e5].find(q=>q/m>=56)||1e5,w=t/m,x=sb[0],y=sb[1];g.lineCap='butt';for(const [c,l] of [[C.bg,5],[C.ink,2]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x,y-5);g.lineTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y-5);g.stroke()}g.textAlign='left';text('600 12px '+F,t<1e3?t+' m':t/1e3+' km',x+4,y-9,C.ink,C.bg)}
}
css.k=[];const kc=()=>{css.k=KINDS.map(k=>css(k[2]))};kc();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',kc);
const hit=(x,y,m)=>{let r=null;for(const [p,a,b] of shown){const d=Math.hypot(a-x,b-y);if(d<m){m=d;r=p}}return r};
const words=['sight viewpoint attraction','food restaurant cafe eat','petrol pump fuel diesel gas','atm cash bank money','hospital clinic doctor pharmacy medical medicine','police','toilet washroom restroom','temple church mosque','bus stand boat jetty ferry'];
window.BASE={draw,hit,POI,KINDS,words,on,icon:n=>SP[n].toDataURL(),count:n=>POI.filter(p=>p.k===n).length,set(k,v){on[k]=v?1:0;try{localStorage.setItem('kerala-map-layers',JSON.stringify(on))}catch(e){}}};
const w=document.getElementById('world');w.style.display='none';
})();
