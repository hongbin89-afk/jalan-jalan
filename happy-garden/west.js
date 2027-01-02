'use strict';
/* ==================================================================
   HAPPY GARDEN WEST
   Jalan Jiran 6 from House 1366 to Jalan Jiran 4, Jalan Jiran 3 between House 1375 and Jalan Jiran 6,
   and what can be seen across the main road. House by house from the Street View references.
   Metres. +x is west along Jalan Jiran 6, +z is north along Jalan Jiran 3, y up.
   Every house stands level on its own plot; the plots step with the hill (rise). Roads and verges follow it.
   Called once by game.js with its drawing helpers. Nothing in here runs again afterwards.
   ================================================================== */
window.buildWest=k=>{
const {V3,parts,batch,scales,box,beam,face,poly,tint,facade,run,ball,grille,dish,leaves,palm,pipe,wheelieBin,roadSign,sign,rise,win}=k
const UP=[0,1,0],PI=Math.PI
let seed=1347
const R=()=>((seed=seed*48271%2147483647)/2147483647),vary=(a,b)=>a+R()*(b-a),pick=q=>q[Math.floor(R()*q.length)]
Object.assign(scales,{fieldstone:.74,crazy:1,breeze:.9,squares:1,paver:1,brick:scales.brick||1.1})
const WHITE=[1.28,1.27,1.22],WORN=[1.12,1.11,1.05],CREAM=[1.36,1.28,1.04],YELLOW=[1.44,1.27,.80],GREY=[.80,.82,.84],COAL=[.17,.18,.20],OLD=[.80,.78,.72]
const BROWN=[1.28,1.08,.94],DARK=[1.02,.90,.82],RED=[2.7,1.02,.80],ORANGE=[3.1,1.32,.92],MAROON=[1.55,.46,.44],TAR=[.50,.50,.51],PATCH=[.66,.65,.62],TURF=[1.10,1.22,1.02],SLAB=[.86,.84,.78]
let base=0                                                            // height of the plot being built

// ---- everything fn adds is moved up by dy, a number or a height for each corner
function settle(dy,fn){
  const n=new Map();for(const [id,b] of parts)n.set(id,b.position.length);fn()
  for(const [id,b] of parts){const p=b.position;for(let i=n.get(id)||0;i<p.length;i+=3)p[i+1]+=typeof dy==='number'?dy:dy(p[i],p[i+2])}
}
function dyed(c,fn){const n=new Map();for(const [id,b] of parts)n.set(id,b.color.length);fn();for(const [id,b] of parts){const p=b.color;for(let i=n.get(id)||0;i<p.length;i+=3){p[i]*=c[0];p[i+1]*=c[1];p[i+2]*=c[2]}}}

// ---- a street side: u runs along the road, d away from its middle
const see=(f,q)=>({at:(u,y,d)=>f.at(q*u,y,d),rect:(id,c,u,...a)=>f.rect(id,c,q*u,...a),rail:(c,u,...a)=>f.rail(c,q*u,...a),ac:(u,y)=>f.ac(q*u,y),hood:(u,...a)=>f.hood(q*u,...a)})
const S6={P:(u,y,d)=>[u,y,-d],E:u=>rise(u,0),G:5.9,H:10.2,D:19.25,k:.0935,r:3.28,front:d=>see(facade(0,-d,0,1),-1),back:d=>see(facade(0,-d,0,-1),1),ax:2,sg:1}
const N6={P:(u,y,d)=>[u,y,d],E:u=>rise(u,0),G:5.9,H:10.2,D:19.25,k:.0935,r:3.28,front:d=>see(facade(0,d,0,-1),1),back:d=>see(facade(0,d,0,1),-1),ax:2,sg:-1}
const JJ={P:(u,y,d)=>[u,y,56.2-d],E:u=>rise(u,53)+.018,G:5.1,H:7.75,D:10.75,k:.115,r:2.92,p:5.85,T:4.5,front:d=>see(facade(0,56.2-d,0,1),-1),back:d=>see(facade(0,56.2-d,0,-1),1),ax:2,sg:1}
const E3={P:(u,y,d)=>[60.4-d,y,u],E:u=>rise(60.4,u),G:5.1,H:9.1,D:18.72,k:.10,r:3.30,front:d=>see(facade(60.4-d,0,1,0),1),back:d=>see(facade(60.4-d,0,-1,0),-1),ax:0,sg:1}
const W3={P:(u,y,d)=>[60.4+d,y,u],E:u=>rise(60.4,u),G:5.1,H:9.1,D:16,k:.02,r:3.30,front:d=>see(facade(60.4+d,0,-1,0),-1),back:d=>see(facade(60.4+d,0,1,0),1),ax:0,sg:-1}
const nv=(f,u,y,d)=>{const a=f.P(0,0,0),b=f.P(u,y,d);return [b[0]-a[0],b[1]-a[1],b[2]-a[2]]}
function bx(f,id,c,u,y,d,U,Y,D){const a=f.P(u,y,d),b=f.P(U,Y,D);box(id,c,Math.min(a[0],b[0]),y,Math.min(a[2],b[2]),Math.max(a[0],b[0]),Y,Math.max(a[2],b[2]))}
function pg(f,id,c,n,...p){poly(id,c,n===UP?UP:nv(f,...n),...p.map(q=>f.P(...q)))}
const rod=(f,id,c,a,b,r,s=4)=>beam(id,c,f.P(...a),f.P(...b),r,s)
// height of the open ground beside the road
// Before every gate the ground is a ramp that ends level with the porch floor: cars drive in, so never a step or a low wall under a gate
const gy=(f,u,d)=>{const e=f.E(u),s=Math.max(0,Math.min(f.G-f.r+.05,d-f.r)),h=e+f.k*s;for(const q of f.ramps||[])if(u>q.a-.4&&u<q.b+.4){const w=Math.min(1,(.4-Math.max(0,q.a-u,u-q.b))/.4);return h+(e+(q.y-e)*Math.min(1,s/(f.G-f.r))-h)*w}return h}
const onVerge=(f,u,d,fn)=>{const [x,,z]=f.P(u,0,d);settle(gy(f,u,d),()=>fn(x,z))}
function lay(id,c,q,uv=scales[id]||1){                                 // one four-cornered piece of ground, pattern straight from above
  const same=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[2]-b[2])<1e-6;q=q.filter((p,i)=>!same(p,q[(i+1)%q.length]))
  poly(id,c,UP,...q);const g=batch(id),n=g.uv.length/2;for(let i=n-q.length;i<n;i++){g.uv[2*i]=g.position[3*i]/uv;g.uv[2*i+1]=g.position[3*i+2]/uv}
}
function verge(f,a,b,id,c,d0=f.r-.04,d1=f.G+.04,lift=0){
  const cut=[a,b];for(const q of f.ramps||[])for(const u of [q.a-.4,q.a,q.b,q.b+.4])if(u>a+.02&&u<b-.02)cut.push(u);cut.sort((p,q)=>p-q)
  const m=Math.max(1,Math.ceil((d1-d0)/2.7)),ds=[];for(let j=0;j<=m;j++)ds.push(d0+(d1-d0)*j/m);for(const d of [f.r,f.G])if(d>d0+.02&&d<d1-.02)ds.push(d);ds.sort((p,q)=>p-q)
  for(let j=ds.length-1;j>0;j--)if(ds[j]-ds[j-1]<.03)ds.splice(j===1?1:j-1,1)
  for(let s=1;s<cut.length;s++){const A=cut[s-1],B=cut[s];if(B-A<.005)continue;const n=Math.max(1,Math.ceil((B-A)/2.1));for(let i=0;i<n;i++)for(let j=1;j<ds.length;j++){const u=A+(B-A)*i/n,U=A+(B-A)*(i+1)/n,q=vary(.94,1.05)
    lay(id,Array.isArray(c)?c.map(v=>v*q):c,[[u,ds[j-1]],[U,ds[j-1]],[U,ds[j]],[u,ds[j]]].map(([p,e])=>f.P(p,gy(f,p,e)+lift,e)))}}
}
function sheet(id,c,x,z,X,Z,y,q=2.6){
  const n=Math.max(1,Math.ceil((X-x)/q)),m=Math.max(1,Math.ceil((Z-z)/q))
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=x+(X-x)*i/n,A=x+(X-x)*(i+1)/n,b=z+(Z-z)*j/m,B=z+(Z-z)*(j+1)/m,t=vary(.95,1.04)
    lay(id,Array.isArray(c)?c.map(v=>v*t):c,[[a,b],[A,b],[A,B],[a,B]].map(([p,e])=>[p,y(p,e),e]))}
}
// loose stones, cracked edges, dry leaves
function crumbs(f,a,b,d,D,n,cols=[0x8f8b80,0x77736a,0xa9a498]){for(let i=0;i<n;i++){const u=vary(a,b),e=vary(d,D),r=vary(.015,.05),t=R()*6,y=gy(f,u,e),p=j=>f.P(u+r*Math.cos(t+j*2.09),y+.003,e+r*Math.sin(t+j*2.09));poly('solid',pick(cols),UP,p(0),p(1),p(2));}}
function litter(f,a,b,d,D,n){for(let i=0;i<n;i++){const u=vary(a,b),e=vary(d,D),r=vary(.03,.07),t=R()*6,y=gy(f,u,e)+.006;poly('solid',pick([0x8a6a2c,0x6f4f22,0xa98a3c,0x5d4a26]),UP,f.P(u,y,e),f.P(u+r*Math.cos(t),y+.006,e+r*Math.sin(t)),f.P(u+1.8*r*Math.cos(t+.3),y,e+1.8*r*Math.sin(t+.3)))}}
// black mould that runs down from the top edge of old white paint
function mould(f,a,b,y,d,n=3,l=.22){const s=f.front?-1:1;const k=Math.min(n,7);pg(f,'plaster',[.62,.60,.54],[0,0,s],[a,y,d],[b,y,d],[b,y-.02,d],[a,y-.02,d]);for(let i=Math.round((b-a)*k*1.3);i>0;i--){const u=vary(a,b-.06),w=vary(.02,.13),h=vary(.03,l)*(R()<.25?1:.5);pg(f,'plaster',pick([[.46,.44,.39],[.58,.56,.50],[.70,.68,.62],[.80,.78,.72]]),[0,0,s],[u,y-.015,d],[Math.min(b,u+w),y-.015,d],[Math.min(b,u+w*.6),y-h,d],[u+w*.35,y-h*vary(.7,1),d])}}

// ---- fences: a list of pieces from u0 to u1, those without a width share what is left
function pier(f,a,b,q){
  const c=q.c||WHITE,h=q.h||1.6,id=q.id||'plaster',d=f.G-.16,D=f.G+.20,k=q.cap||{}
  bx(f,id,c,a,-.5,d,b,h,D)
  if(q.cap!==0)bx(f,k.id||'plaster',k.c||tint(c,1.1),a-.05,h,d-.05,b+.05,h+(k.h||.08),D+.05)
  if(q.band)for(const [y,Y,e] of q.band)bx(f,id,e,a-.012,y,d-.012,b+.012,Y,D+.012)
  const m=(a+b)/2
  if(q.slot){bx(f,'solid',0x23221f,m-.17,q.slot,d-.008,m+.17,q.slot+.045,d+.01);bx(f,'solid',0x9a978c,m-.19,q.slot+.045,d-.02,m+.19,q.slot+.06,d+.01)}
  if(q.ball)settle(0,()=>{const [x,,z]=f.P(m,0,f.G+.02);ball(x,h+(k.h||.08)+q.ball*.86,z,q.ball,q.ballc||0xb9b6ab);beam('cement',0xa9a69b,[x,h+.06,z],[x,h+(k.h||.08)+.05,z],q.ball*.6,8)})
  if(q.lamp){const [x,,z]=f.P(m,0,f.G+.02);box('solid',0x3c3a35,x-.15,h+.08,z-.15,x+.15,h+.12,z+.15);box('solid',0xd9d2b8,x-.10,h+.12,z-.10,x+.10,h+.32,z+.10);beam('solid',0x3c3a35,[x,h+.32,z],[x,h+.46,z],.17,4)}
  if(q.old)mould(f,a+.02,b-.02,h,d-.004,7,.5)
  if(q.n){const p=f.P(m,0,d-.014);sign(p[0],base+(q.ny||h-.24),p[2],f.ax?(f.sg>0?0:PI):(f.sg>0?PI/2:-PI/2),.34,.17,'#15171a','#c9ab55',[q.n])}
}
function bars(f,a,b,y,Y,step,c,r=.0095,spike=0,d=f.G+.02){const n=Math.max(1,Math.round((b-a)/step));for(let i=1;i<n;i++){const u=a+(b-a)*i/n,h=typeof Y==='function'?Y(u):Y;rod(f,'iron',c,[u,y,d],[u,h+spike,d],r,4)}}
function wall(f,a,b,q){
  const h=q.h??.9,c=q.c||WHITE,d=f.G-.07,D=f.G+.09
  if(q.stone)bx(f,'fieldstone',[1.1,1.08,1.02],a,-.9,d-.05,b,q.stone,D+.04)
  bx(f,q.id||'plaster',c,a,q.stone?q.stone-.02:-.5,d,b,h,D);if(!q.id||q.cap)bx(f,'plaster',tint(c,1.08),a,h,d-.03,b,h+.045,D+.03)
  if(q.old)mould(f,a,b,h,d-.004,5,.45)
  const r=q.rail
  if(r){const e=f.G+.01;for(const y of r.y||[h+.10,r.h-.10])bx(f,'iron',r.c,a,y,e-.014,b,y+.032,e+.014);bars(f,a,b,h,r.h,r.s||.14,r.bc||r.c,r.r||.009,r.spike||0,e)}
  if(q.bal){const n=Math.round((b-a)/.21),y=h+.045,H=q.bal;for(let i=0;i<n;i++){const u=a+(i+.5)*(b-a)/n;rod(f,'plaster',c,[u,y,f.G+.01],[u,y+H*.3,f.G+.01],.045,6);rod(f,'plaster',c,[u,y+H*.3,f.G+.01],[u,y+H*.62,f.G+.01],.062,6);rod(f,'plaster',c,[u,y+H*.62,f.G+.01],[u,y+H,f.G+.01],.036,6)}bx(f,'plaster',tint(c,1.05),a,y+H,d-.03,b,y+H+.09,D+.03)}
}
function curls(f,a,b,y,h,c,d){const n=Math.max(1,Math.round((b-a)/(h*1.15)));for(let i=0;i<n;i++){const u=a+(i+.5)*(b-a)/n,s=i%2?1:-1;let p;for(let j=0;j<=6;j++){const k=(1-j/9)*h*.46,q=[u+s*k*Math.cos(j*.9),y+h/2+k*Math.sin(j*.9),d];if(p)rod(f,'iron',c,p,q,.0085,3);p=q}}}
const crest=s=>s<.28?.6*(.5+.5*Math.cos(PI*s/.28)):s<.8?.5-.5*Math.cos(PI*(s-.28)/.52):.75+.25*(.5+.5*Math.cos(PI*(s-.8)/.2))
function gate(f,a,b,g){
  const d=f.G+.02,c=g.c,y0=g.y??.31,h=g.h||1.5,n=g.n||2,e=g.e??.34,w=.045
  const T=t=>h+({flat:0,arch:e*Math.sin(PI*t),each:e*Math.abs(Math.sin(PI*n*t)),dip:-e*Math.sin(PI*t),wave:e*(.5-.5*Math.cos(2*PI*t)),peak:e*(1-Math.abs(2*t-1)),crest:e*crest(t<.5?2*t:2-2*t)})[g.t||'flat'],at=u=>T((u-a)/(b-a))
  for(let i=0;i<n;i++){
    const p=a+(b-a)*i/n+.014,q=a+(b-a)*(i+1)/n-.014
    bx(f,'iron',c,p,y0,d-.022,p+w,at(p+.02),d+.022);bx(f,'iron',c,q-w,y0,d-.022,q,at(q-.02),d+.022);bx(f,'iron',c,p,y0,d-.018,q,y0+.045,d+.018)
    if(!g.t||g.t==='flat')bx(f,'iron',c,p,h-.045,d-.018,q,h,d+.018)
    else for(let j=0;j<7;j++){const u=p+(q-p)*j/7,U=p+(q-p)*(j+1)/7;rod(f,'iron',c,[u,at(u)-.02,d],[U,at(U)-.02,d],.020,5);if(g.rim)rod(f,'iron',c,[u,at(u)-.02-g.rim,d],[U,at(U)-.02-g.rim,d],.014,4)}
    for(const y of g.m||[.82])bx(f,'iron',c,p,y,d-.015,q,y+.034,d+.015)
    if(g.panel)bx(f,'sheet',g.pc||tint(c,1),p+w,y0+.04,d-.005,q-w,g.panel,d+.006)
    if(g.slat)for(let y=y0+.07;y<h-.07;y+=g.slat)bx(f,'iron',c,p+w,y,d-.010,q-w,Math.min(h-.05,y+g.slat*(g.fill||.66)),d+.012)
    else if(g.hex){const s=.36,t=(h-y0)/3;for(let u=p+s/2;u<q;u+=s)rod(f,'iron',c,[u,y0,d],[u,h,d],.008,4);for(let j=0;j<3;j++)for(let u=p+s/2+(j%2)*s/2;u<q-.05;u+=s){const Y=y0+t*(j+.5),r=.085;for(let m=0;m<6;m++)rod(f,'iron',c,[u+r*Math.cos(m*PI/3),Y+1.35*r*Math.sin(m*PI/3),d],[u+r*Math.cos((m+1)*PI/3),Y+1.35*r*Math.sin((m+1)*PI/3),d],.0085,3)}for(const Y of [1,2])bx(f,'iron',c,p,y0+t*Y-.01,d-.008,q,y0+t*Y+.01,d+.008)}
    else if(g.arcs){const s=(q-p-2*w)/Math.max(2,Math.round((q-p)/.42));for(let u=p+w;u<q-w-.05;u+=s)for(const Y of [y0+.06,(y0+h)/2])for(const z of [1,-1]){let o;for(let j=0;j<=5;j++){const t=j/5*PI,v=[u+s/2-s*.5*Math.cos(t),z>0?Y+s*.62*Math.sin(t)+.02:Y+.55-s*.5*Math.sin(t),d];if(v[1]<h&&o)rod(f,'iron',c,o,v,.008,3);o=v}};bars(f,p+w,q-w,y0,at,.14,c,.007)}
    else bars(f,p+w,q-w,y0,at,g.s||.125,g.bc||c,g.r||.0095,g.spike||0)
    if(g.tips)for(let i=1,m=Math.max(1,Math.round((q-p-2*w)/(g.s||.125)));i<m;i++){const u=p+w+(q-p-2*w)*i/m,[x,,z]=f.P(u,0,d);ball(x,at(u)+(g.spike||0)+.02,z,.024,g.tips)}
    if(g.low)bars(f,p+w,q-w,y0,(g.m?.[0]??.82),(g.s||.125)/2,c,.007)
    for(const [y,H,C] of g.band||[])curls(f,p+w,q-w,y,H,C,d-.014)
    if(g.top)for(let u=p+.1;u<q-.05;u+=.13){const y=at(u)-.05-(g.rim||.1)/2;let o;for(let j=0;j<=6;j++){const t=[u+.05*Math.cos(j),y+.05*Math.sin(j),d-.012];if(o)rod(f,'iron',g.top,o,t,.011,3);o=t}}
  }
  if(g.box)bx(f,'solid',g.box,(a+b)/2+(g.bu||.5),1.05,d-.14,(a+b)/2+(g.bu||.5)+.30,1.27,d-.02)
  bx(f,'iron',0x77756d,(a+b)/2-.09,(g.m?.[0]??.82)+.02,d-.035,(a+b)/2+.09,(g.m?.[0]??.82)+.06,d-.015)
}
function fence(f,u0,u1,seq){
  const free=seq.filter(q=>!q.w).length,each=(u1-u0-seq.reduce((s,q)=>s+(q.w||0),0))/Math.max(1,free);let u=u0
  for(const q of seq){const a=u,b=u+=q.w||each;if(q.k==='pier')pier(f,a,b,q);else if(q.k==='wall')wall(f,a,b,q);else if(q.k==='gate')gate(f,a,b,q);else if(q.k==='do')q.fn(a,b);else if(q.k==='rail')bars(f,a,b,-.1,q.h||1.4,q.s||.14,q.c,.010,.06)}
}

// low sloping wall beside the ramp before a gate
function cheek(f,u,d0,d1,c,w=.16,h=.24){const n=4;for(let i=0;i<n;i++){const a=d0+(d1-d0)*i/n,b=d0+(d1-d0)*(i+1)/n,y=gy(f,u,a),Y=gy(f,u,b),p=u-w/2,q=u+w/2;pg(f,'plaster',tint(c,1.06),UP,[p,y+h,a],[q,y+h,a],[q,Y+h,b],[p,Y+h,b]);for(const [e,s] of [[p,-1],[q,1]])pg(f,'plaster',c,[s,0,0],[e,y-.5,a],[e,Y-.5,b],[e,Y+h,b],[e,y+h,a])}const y=gy(f,u,d0);pg(f,'plaster',c,[0,0,-1],[u-w/2,y-.4,d0],[u+w/2,y-.4,d0],[u+w/2,y+h,d0],[u-w/2,y+h,d0])}
// folding lattice doors with what stands behind them
function folding(f,d,u,w,h,c=0xd8d2c0,back=0x2a2620,leaf=4){const q=f.front(d);q.rect('solid',back,u,.27,w,h,0,.03);for(let i=0;i<=leaf;i++)q.rail(c,u-w/2+i*w/leaf,.27,.035,h,.07,.02);for(const y of [.27,.27+h*.5,.24+h])q.rail(c,u,y,w,.035,.07,.02);const s=.19,n=Math.round(w/s);for(let i=0;i<n;i++)for(let j=0;j<5;j++){const a=u-w/2+i*w/n,b=a+w/n,y=.3+j*(h-.06)/5,Y=y+(h-.06)/5;for(const [p,r] of [[a,b],[b,a]])pg(f,'iron',c,[0,0,-1],[p-.007,y,d-.085],[p+.007,y,d-.085],[r+.007,Y,d-.085],[r-.007,Y,d-.085])}}
// metal or tiled awning whose front rolls down
function roll(f,a,b,d,D,y,Y,c,id='sheet'){const P=[[D,Y]];for(let i=0;i<=5;i++){const t=i*PI/10;P.push([d+.34*(1-Math.sin(t)),y+.34*Math.cos(t)])}for(let i=1;i<P.length;i++){const [e,h]=P[i-1],[g,k]=P[i];for(const s of [1,-1])pg(f,id,s>0?c:c.map(v=>v*.5),[0,s,-s*.7],[a,h-(s<0?.015:0),e],[b,h-(s<0?.015:0),e],[b,k-(s<0?.015:0),g],[a,k-(s<0?.015:0),g])}bx(f,'solid',0x4a3a34,a,y-.03,d-.012,b,y+.012,d+.02)}
const posts=(f,us,d,y,c=0xe2e1da,r=.05)=>{for(const u of us)rod(f,'iron',c,[u,.1,d],[u,y,d],r,7)}
const bannerOn=(f,u,y,w,h,d=f.H)=>{const q=f.front(d);q.rect('solid',0xb3261c,u,y,w,h,0,.09);for(let i=0;i<4;i++)q.rect('solid',0xe0b04a,w>h?u-w*.33+i*w*.22:u,w>h?y+h*.3:y+h*(.12+.2*i),.07,.07,.09,.005)}
const cone=(f,u,d)=>onVerge(f,u,d,(x,z)=>{box('solid',0xc94a26,x-.19,0,z-.19,x+.19,.035,z+.19);for(const [y,Y,r,R_,c] of [[.03,.30,.15,.105,0xd4572c],[.30,.45,.105,.075,0xe8e4da],[.45,.70,.075,.03,0xd4572c]])for(let i=0;i<8;i++){const p=(j,q,h)=>[x+q*Math.cos(j*PI/4),h,z+q*Math.sin(j*PI/4)];face('solid',c,p(i+1,r,y),p(i,r,y),p(i,R_,Y),p(i+1,R_,Y))}})
const lamp=(f,u,y,d)=>{const [x,,z]=f.P(u,0,d);beam('solid',0x3c4046,[x,y,z],[x,y+.10,z],.055,6);box('solid',0xcfc9b4,x-.07,y+.10,z-.07,x+.07,y+.27,z+.07);beam('solid',0x3c4046,[x,y+.27,z],[x,y+.34,z],.10,4);beam('solid',0x3c4046,[x,y+.34,z],[x,y+.42,z],.02,4)}
const drum=(f,u,d,c=0x1f2124,r=.2,h=.55)=>onVerge(f,u,d,(x,z)=>{beam('solid',c,[x,0,z],[x,h,z],r,12);beam('solid',tint(c,1.25),[x,h,z],[x,h+.05,z],r*1.08,12)})
function grassClump(x,z,n,l){rosette(x,.05,z,n,l,.02,[0x7fa83a,0x93ba4a,0x6a9430,0x5f8a2c],.95,1.75);rosette(x,.05,z,Math.round(n*.6),l*.8,.02,[0x8fb048,0x6a9430],1.3,1.4)}
// ---- windows, breeze blocks, washing
function glass(f,d,u,y,w,h,frame,panes=2,bar=0x4a4a47){grille(f.front(d),u,y,w,h,frame,panes,bar);const p=f.P(u,base+y+h/2,d-.10);win.push([p[0],p[1],p[2],w,h,f.ax,f.sg,1])}
function door(f,d,u,c=0x3d2a20,w=1.15){const q=f.front(d);q.rect('solid',c,u,.26,w,2.12,0,.045);for(let j=-3;j<=3;j++)q.rail(0xb9b6ab,u+j*w*.14,.28,.014,2.06,.065,.012);for(const y of [.9,1.6,2.2])q.rail(0xb9b6ab,u,y,w,.018,.065,.014)}
function breeze(f,u,U,y,Y,d,c=[1.2,1.17,1.05]){pg(f,'breeze',c,[0,0,-1],[u,y,d],[U,y,d],[U,Y,d],[u,Y,d])}
function screen(f,u,d,D,y,Y,c=[1.2,1.17,1.05]){for(const s of [-1,1])pg(f,'breeze',c,[s,0,0],[u+s*.03,y,d],[u+s*.03,y,D],[u+s*.03,Y,D],[u+s*.03,Y,d])}
function washing(f,u,U,y,d,n){rod(f,'iron',0x9a9c9a,[u,y,d],[U,y,d],.008,3);const C=[0x24262c,0xdfe3ea,0xb9c6e0,0x6d3550,0xe6d4c8,0xd8b24a,0x8c2f3a,0xe9e7e0,0x3c5a86,0x9db7cf];for(let i=0;i<n;i++){const p=u+(U-u)*(i+.5)/n,w=(U-u)/n*.42,h=vary(.3,.75);for(const s of [-1,1])pg(f,'solid',C[(i*3+n)%10],[0,0,s],[p-w,y,d+s*.004],[p+w,y,d+s*.004],[p+w*.9,y-h,d+s*.02],[p-w*.9,y-h,d+s*.02])}}

// ---- the front of the house between its side walls
function arches(f,a,b,d,top,list,c,th=.18){                             // a wall with openings whose upper corners are rounded
  let u=a
  for(const [p,q,h,r] of list){
    if(p>u+.01)bx(f,'plaster',c,u,-.2,d,p,top,d+th)
    bx(f,'plaster',c,p,h,d,q,top,d+th)
    for(const [e,s] of [[p,1],[q,-1]])for(let i=0;i<6;i++){
      const t=j=>{const g=j*PI/12;return [e+s*(r-r*Math.cos(g)),h-r+r*Math.sin(g)]},A=t(i),B=t(i+1)
      for(const [D,n] of [[d,-1],[d+th,1]])pg(f,'plaster',c,[0,0,n],[e,h+.002,D],[...A,D],[...B,D])
      pg(f,'plaster',tint(c,.8),[s,-1,0],[...A,d],[...B,d],[...B,d+th],[...A,d+th])
    }
    u=q
  }
  if(b>u+.01)bx(f,'plaster',c,u,-.2,d,b,top,d+th)
}
function porch(f,a,b,p){
  const d=p.d||7.2,top=p.top||2.98,c=p.c||WHITE,H=p.H||f.H
  if(p.t==='arch'){arches(f,a,b,d,top,p.a,c);bx(f,'plaster',tint(c,.94),a,top-.10,d+.1,b,top+.02,H+.3)}
  else if(p.t==='curve'){                                                // a slab whose front bows out, on round columns
    const q=t=>d-.75*Math.sin(PI*t)
    for(let i=0;i<10;i++){const t=i/10,T=(i+1)/10,u=a+(b-a)*t,U=a+(b-a)*T;pg(f,'plaster',c,[0,0,-1],[u,top-.55,q(t)],[U,top-.55,q(T)],[U,top,q(T)],[u,top,q(t)]);pg(f,'plaster',c,UP,[u,top,q(t)],[U,top,q(T)],[U,top,H+.2],[u,top,H+.2]);pg(f,'plaster',tint(c,.75),[0,-1,0],[u,top-.55,q(t)],[U,top-.55,q(T)],[U,top-.55,H],[u,top-.55,H]);pg(f,'plaster',tint(c,1.1),[0,0,-1],[u,top-.03,q(t)-.05],[U,top-.03,q(T)-.05],[U,top+.05,q(T)-.05],[u,top+.05,q(t)-.05])}
  }else if(p.t==='lean'){                                                // metal sheets falling towards the road
    const y=p.y||2.45;pg(f,p.id||'sheet',c,UP,[a,y,d],[b,y,d],[b,top,H],[a,top,H]);pg(f,'sheet',[.34,.34,.35],[0,-1,0],[a,y-.03,d],[b,y-.03,d],[b,top-.03,H],[a,top-.03,H]);bx(f,'iron',p.edge||0x55534e,a,y-.10,d-.01,b,y+.015,d+.03)
    for(let i=0;i<=3;i++){const u=a+.05+(b-a-.1)*i/3;rod(f,'iron',p.edge||0x55534e,[u,y-.06,d],[u,top-.06,H],.024,4)}
  }else{bx(f,'plaster',c,a,top-(p.th||.26),d,b,top,H+.2);if(p.lip)bx(f,p.lid||'sheet',p.lip,a-.03,top-.02,d-.12,b+.03,top+.10,H)}
  if(p.old)mould(f,a,b,top,(p.t==='curve'?d-.05:d)-.006,p.old,.24)
  for(const u of p.posts||[]){if(p.round){rod(f,'plaster',p.pc||c,[u,-.1,d+.22],[u,top-(p.t==='curve'?.55:.24),d+.22],p.round,10);for(const y of [.28,top-(p.t==='curve'?.72:.42)])rod(f,'plaster',p.pc||c,[u,y,d+.22],[u,y+.10,d+.22],p.round*1.35,10)}else bx(f,p.iron?'iron':'plaster',p.pc||c,u-(p.pw||.09),-.1,d+.1,u+(p.pw||.09),p.t==='lean'?(p.y||2.45)-.02:top-.2,d+.1+2*(p.pw||.09))}
}
function shell(f,u0,u1,o){
  const H=o.h||f.H,D=f.D,E=o.e||3.05,T=o.r||4.95,m=(H-.45+D+.35)/2,w=o.w||WHITE,tile=o.roof||BROWN,id=o.rid||'tile',q=.45,FL=.27
  bx(f,'cement',[.72,.70,.64],u0,-1.7,f.G-.02,u1,FL-.012,f.G+.16)                            // sill under gate and fence, down to the lower end of the plot
  pg(f,o.fid||'cement',o.floor||SLAB,UP,[u0,FL,f.G],[u1,FL,f.G],[u1,FL,H],[u0,FL,H]);{const g=batch(o.fid||'cement'),e=scales[o.fid||'cement']||1,n=g.uv.length/2;for(let i=n-4;i<n;i++){g.uv[2*i]=g.position[3*i]/e;g.uv[2*i+1]=g.position[3*i+2]/e}}
  for(const [u,s] of [[u0,-1],[u1,1]])pg(f,'plaster',o.sw||w,[s,0,0],[u,-1.8,H],[u,-1.8,D],[u,E,D],[u,T-.02,m],[u,E,H])
  pg(f,'plaster',w,[0,0,-1],[u0,-.3,H],[u1,-.3,H],[u1,E,H],[u0,E,H]);pg(f,'plaster',o.bw||w,[0,0,1],[u0,-1.8,D],[u1,-1.8,D],[u1,E,D],[u0,E,D])
  const x=o.over||0
  pg(f,id,tile,UP,[u0-x,E-.09,H-q],[u1+x,E-.09,H-q],[u1+x,T,m],[u0-x,T,m]);pg(f,id,tile,UP,[u0-x,E-.09,D+.35],[u1+x,E-.09,D+.35],[u1+x,T,m],[u0-x,T,m])
  rod(f,'solid',tint(tile,.17),[u0-x,T+.02,m],[u1+x,T+.02,m],.085,6)
  pg(f,'plaster',tint(w,.62),[0,-1,0],[u0-x,E-.13,H-q],[u1+x,E-.13,H-q],[u1+x,E-.05,H],[u0-x,E-.05,H]);bx(f,'solid',0x5a4636,u0-x,E-.22,H-q-.02,u1+x,E-.07,H-q+.03);bx(f,'solid',0x5a4636,u0-x,E-.22,D+.32,u1+x,E-.07,D+.37)
  for(const u of o.cope||[])for(const [a,c] of [[H-q,E],[D+.35,E]])for(const s of [-1,1]){const g=[u,c+.05,a],e=[u,T+.14,m];pg(f,'plaster',WORN,UP,[u-.09,...g.slice(1)],[u+.09,...g.slice(1)],[u+.09,...e.slice(1)],[u-.09,...e.slice(1)]);pg(f,'plaster',WORN,[s,0,0],[u+s*.09,c-.12,a],[u+s*.09,c+.05,a],[u+s*.09,T+.14,m],[u+s*.09,T-.05,m])}
  // low party walls in the front yard
  for(const u of o.party||[u0])bx(f,'plaster',o.pw||tint(w,.92),u-.06,-1.7,f.G+.05,u+.06,o.ph||1.25,H)
}
function rear(f,u0,u1,i,w){                                             // kitchen side on the alley
  const b=f.back(f.D),C=[0x4c5a55,0x6a4a38,0x39444a,0x7a6a4c],r=i%2
  const a=r?u0+1.2:u1-1.2,m=r?u0+3.5:u1-3.5,z=r?u1-1.1:u0+1.1,lane=rise(...f.P((u0+u1)/2,0,f.D+.6).filter((_,k)=>k!==1))-base
  const c=f===N6||f===S5||f===N5||f===JJ?lane:0                                  // the alley may lie lower than the kitchen floor, or higher
  if(c<-.12){const n=Math.ceil(-c/.19);for(let j=0;j<n;j++)bx(f,'cement',OLD,a-.62-(r?0:1)*.24*j,-1.9,f.D-.02,a+.62+(r?1:0)*.24*j,-.06-.19*j,f.D+.62)}
  const up=Math.max(0,c);settle(up,()=>{
  b.rect('solid',C[i%4],a,-.05,.95,2.1,0,.045);for(let j=-2;j<=2;j++)b.rail(0xa9a79c,a+j*.18,-.03,.016,2.05,.06,.012)
  grille(b,m,1.2,1.35,1.0,0xdcdad0,2);grille(b,z,1.7,.6,.55,0xdcdad0,1);b.hood(a,2.5,1.45,[[1.5,.42,.36],[.60,.68,.74],[1.2,1.15,1.05],[.55,.72,.60]][i%4]);if(i%3!==1)b.ac(m+(r?1.2:-1.2),1.95)
  const p=f.P(m,base+1.7,f.D+.1);win.push([p[0],p[1],p[2],1.35,1.0,f.ax,-f.sg,1])
  })
  win.at(-1)[1]+=up
  for(const [u,c,t] of [[u0+.25,0xc9c6ba,2.9],[z+(r?-.6:.6),0xa8a498,2.1]]){const q=f.P(u,0,f.D+.09);pipe(c,.045,[q[0],t,q[2]],[q[0],-1,q[2]])}
  pg(f,'plaster',(w||WHITE).map(v=>v*.70),[0,0,1],[u0,-1.6,f.D+.006],[u1,-1.6,f.D+.006],[u1,.25+up,f.D+.006],[u0,.35+up,f.D+.006])
}
function lot(f,u0,u1,o){
  // the widest gate sets the level of the plot: its porch floor lies where the slope of the verge ends
  const gates=[];if(o.fence){const each=(u1-u0-o.fence.reduce((s,q)=>s+(q.w||0),0))/Math.max(1,o.fence.filter(q=>!q.w).length);let u=u0;for(const q of o.fence){const b=u+(q.w||each);if(q.k==='gate'||q.k==='gap')gates.push({a:u,b});u=b}}
  gates.sort((p,q)=>q.b-q.a-p.b+p.a);const m=gates.length?(gates[0].a+gates[0].b)/2:(u0+u1)/2
  base=f.E(m)+f.k*(f.G-f.r)+.04-.27;for(const q of gates)(f.ramps??=[]).push({...q,y:base+.262});(f.plots??=[]).push({u0,u1,y:base+.27})
  settle(base,()=>{
    shell(f,u0,u1,o);if(o.p)porch(f,...(o.pu||[u0,u1]),{H:o.h||f.H,...o.p});if(o.fence)fence(f,u0,u1,o.fence);if(o.rear!==undefined)rear(f,u0,u1,o.rear,o.w);o.more?.(u0,u1)
  })
  for(const v of o.v||[])verge(f,u0+v[0],u0+v[1],v[2],v[3],...v.slice(4));o.out?.(u0,u1)
}
const acs=(f,d,y,...u)=>settle(y,()=>{for(const a of u){const q=f.front(d);q.ac(a,0)}})
const plate=(f,u,y,d,r,c,n=[.2,.7,-.7])=>{const p=f.P(u,y,d);beam('iron',0x6f7376,[p[0],y-.35,p[2]],p,.016,4);dish(...p,nv(f,...n),r,c)}
const aerial=(x,y,z,h=1.6)=>{beam('iron',0x8c8f90,[x,y,z],[x,y+h,z],.016,4);beam('iron',0x9da0a0,[x-.6,y+h-.08,z],[x+.6,y+h-.05,z],.010,3);for(let i=0;i<7;i++)beam('iron',0x9da0a0,[x-.55+i*.18,y+h-.07,z-.28+i*.02],[x-.55+i*.18,y+h-.07,z+.28-i*.02],.006,3)}
function tank(x,y,z,r=.55,h=1.25,c=0xd4d4c7){                            // pressed steel water tank
  for(let j=0;j<16;j++){const p=(a,H,q)=>[x+q*Math.cos(a*PI/8),y+H,z+q*Math.sin(a*PI/8)];for(const [A,B,a,b] of [[0,0,.02,1],[0,1,1,1],[1,1.13,1,.35],[1.13,1.16,.35,0]].map(q=>q))face('chrome',c,p(j,A*h,a*r),p(j+1,A*h,a*r),p(j+1,B*h,b*r||.001),p(j,B*h,b*r||.001));for(let k=0;k<5;k++)face('chrome',0xe4e1d4,p(j,(.1+.2*k)*h,r*1.02),p(j+1,(.1+.2*k)*h,r*1.02),p(j+1,(.13+.2*k)*h,r*1.04),p(j,(.13+.2*k)*h,r*1.04))}
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])beam('iron',0xa0482f,[x+a*r*.7,y-.55,z+b*r*.7],[x+a*r*.7,y,z+b*r*.7],.035,4);box('iron',0x948878,x-r*.9,y-.05,z-r*.9,x+r*.9,y,z+r*.9)
}
function blackTank(x,y,z){for(let j=0;j<16;j++){const p=(a,H,q)=>[x+q*Math.cos(a*PI/8),y+H,z+q*Math.sin(a*PI/8)];for(const [a,b,q,w] of [[0,.55,.62,.66],[.55,.72,.66,.5],[.72,.78,.5,.01]])face('solid',0x202226,p(j,a,q),p(j+1,a,q),p(j+1,b,w),p(j,b,w))}for(const h of [.12,.28,.44])beam('solid',0x2d3035,[x,y+h,z],[x,y+h+.03,z],.675,16)}

// ---- plants
function crown(x,y,z,rx,ry,rz,n,size=.3,light=.85){ball(x,y,z,Math.min(rx,ry,rz)*.43,0x1f2c15);leaves(x,y,z,rx,ry,rz,n,size,light)}
function petals(x,y,z,rx,ry,rz,n,cols,s=.07){for(let i=0;i<n;i++){const v=vary(-.5,1),a=R()*6.283,h=Math.sqrt(Math.max(0,1-v*v)),q=[x+rx*h*Math.cos(a),y+ry*v,z+rz*h*Math.sin(a)],b=R()*6,w=s*vary(.6,1.3),c=Math.cos(b)*w,e=Math.sin(b)*w;poly('solid',pick(cols),[h*Math.cos(a),v+.3,h*Math.sin(a)],[q[0]-c,q[1]-e*.5,q[2]-e],[q[0]+e,q[1]+w*.8,q[2]-c*.4],[q[0]+c,q[1]+e*.4,q[2]+e])}}
function bush(x,z,h,r,n=90,light=.85){for(let i=0;i<4;i++)beam('stucco',0x6d5b41,[x,-.05,z],[x+Math.cos(i*1.6)*r*.5,h*.5,z+Math.sin(i*1.6)*r*.5],.022,4);crown(x,h*.56,z,r,h*.47,r,n,.11+.10*r,light)}
function rosette(x,y,z,n,len,w,cols,droop=.9,up=.9){                    // long narrow blades out of one point
  for(let i=0;i<n;i++){const a=i*2.39996+R()*.4,l=len*vary(.75,1.1),e=up*vary(.35,1.1),c=pick(cols),q=t=>[x+Math.cos(a)*l*t,y+l*(e*t-droop*t*t),z+Math.sin(a)*l*t],s=[-Math.sin(a)*w,0,Math.cos(a)*w],add=(p,k)=>[p[0]+s[0]*k,p[1],p[2]+s[2]*k],A=q(0),B=q(.5),C=q(1);poly('solid',c,UP,add(A,.5),add(B,1),add(B,-1),add(A,-.5));poly('solid',tint(c,.86),UP,add(B,1),C,add(B,-1))}
}
function dracaena(x,z,stems){for(const [a,b,h] of stems){const t=[x+a*1.35,h,z+b*1.35];beam('stucco',0x7d6a52,[x+a*.4,-.05,z+b*.4],[x+a,h*.5,z+b],.045,6);beam('stucco',0x7d6a52,[x+a,h*.5,z+b],t,.036,6);rosette(...t,26,h>2?.72:.55,.045,[0x4f7a2e,0x5d8a35,0x3f6526,0x6f9440],1.15,.95)}}
function feather(x,z,h,n,lean=[.3,.1]){                                  // curry-leaf tree: long fronds of small paired leaves
  const top=[x+lean[0],h*.62,z+lean[1]];beam('stucco',0x7d6a50,[x,-.05,z],top,.05,6)
  for(let i=0;i<n;i++){
    const a=i*2.39996,y=h*(.45+.5*i/n),l=vary(.8,1.35),c=pick([0x7fae3a,0x6b9a31,0x8fbb48,0x5a8529]),o=[x+lean[0]*y/h,y,z+lean[1]*y/h],q=t=>[o[0]+Math.cos(a)*l*t,o[1]+l*(.55*t-.75*t*t),o[2]+Math.sin(a)*l*t]
    for(let j=0;j<3;j++)beam('solid',0x8a7a45,q(j/3),q((j+1)/3),.010,3)
    for(let j=2;j<11;j++){const t=j/10.5,p=q(t),w=.30*l*Math.sin(PI*(.15+.75*t));for(const s of [-1,1]){const e=[p[0]-Math.sin(a)*s*w+Math.cos(a)*w*.35,p[1]-w*.35,p[2]+Math.cos(a)*s*w+Math.sin(a)*w*.35],m=[(p[0]+e[0])/2+Math.cos(a)*.05,(p[1]+e[1])/2+.02,(p[2]+e[2])/2+Math.sin(a)*.05],g=[(p[0]+e[0])/2-Math.cos(a)*.04,(p[1]+e[1])/2,(p[2]+e[2])/2-Math.sin(a)*.04];poly('solid',tint(c,vary(.8,1.15)),UP,p,m,e,g)}}
  }
}
function waxPalm(x,z,n,h){for(let i=0;i<n;i++){const a=i*2.4,X=x+Math.cos(a)*.38*(i?1:0),Z=z+Math.sin(a)*.38*(i?1:0),H=h*vary(.55,1);beam('solid',0x6d7d35,[X,-.05,Z],[X,H*.55,Z],.035,6);beam('solid',0xb8331f,[X,H*.55,Z],[X+.02,H+.35,Z],.042,6);palm(X,Z,H,1.35,6,false)}}
function pine(x,z,h){                                                    // Norfolk Island pine
  beam('stucco',0x5d4d3c,[x,-.1,z],[x,h,z],.14,7)
  for(let y=1.6;y<h;y+=.62){const l=Math.min(1.55,(h-y)*.25+.12),t=y*1.7;for(let i=0;i<6;i++){const a=t+i*PI/3,c=pick([0x24401f,0x2d4c26,0x1d361a]),p=(k,w,d)=>[x+Math.cos(a)*l*k-Math.sin(a)*w,y+l*.10*k+d,z+Math.sin(a)*l*k+Math.cos(a)*w];poly('solid',c,UP,p(.05,0,0),p(.45,.15,.0),p(1,0,.10),p(.45,-.15,0));poly('solid',tint(c,.8),[-Math.sin(a),0,Math.cos(a)],p(.05,0,0),p(.5,0,-.16),p(1,0,.08),p(.5,0,.15))}}
}
function parasol(x,z,h,r){                                               // wide flat crowns in layers, as the trees across Jalan Jiran 4
  for(const s of [-1,0,1])beam('stucco',0x5b4d3d,[x+s*.22,-.1,z],[x+s*r*.32,h*.62,z+(s?.3:-.35)],.10,6)
  for(let i=0;i<4;i++){const y=h*(.55+.14*i),q=r*(1-.17*i);ball(x,y-.1,z,q*.34,0x141d0e);leaves(x+vary(-.3,.3),y,z+vary(-.3,.3),q,.42,q,90,.38,.72+.08*i);leaves(x,y-.22,z,q*.8,.25,q*.8,34,.34,.48)}
}
function roundTree(x,z,h,r,n=230,light=.8,trunk=1.3){beam('stucco',0x5f5140,[x,-.1,z],[x+.05,h*.55,z],.10,7);for(let i=0;i<4;i++){const a=i*1.57+.4;beam('stucco',0x5f5140,[x,trunk*.8+i*.1,z],[x+Math.cos(a)*r*.55,h*.58,z+Math.sin(a)*r*.55],.045,5)}const c=(trunk+h)/2,q=(h-trunk)/2;crown(x,c,z,r,q,r,n,.30,light);leaves(x,c+q*.4,z,r*.7,q*.65,r*.7,Math.round(n*.35),.28,light*1.12)}
function clay(x,z,r,plant=1,c=0x8a5a40,y=0){const P=[[0,r*.62],[.1,r*.86],[r*1.05,r],[r*1.05+.05,r*1.08]];for(let k=1;k<4;k++)for(let i=0;i<10;i++){const f=(q,i)=>[x+q[1]*Math.cos(i*PI/5),y+q[0],z+q[1]*Math.sin(i*PI/5)];face('solid',tint(c,.9+.07*k),f(P[k-1],i+1),f(P[k-1],i),f(P[k],i),f(P[k],i+1))}poly('solid',0x2f271c,UP,...[0,1,2,3,4,5,6,7].map(i=>[x+r*.96*Math.cos(i*PI/4),y+r*1.02,z+r*.96*Math.sin(i*PI/4)]));if(plant)leaves(x,y+r*1.05+.18*plant+.08,z,r*1.15*plant**.5,.26*plant,r*1.15*plant**.5,Math.round(16+14*plant),.10+.05*plant,.95)}
function pole(x,z,h,dark,lamp){                                          // lamp: +1 or -1, the side of the arm
  const c=dark?0x37332d:0x8f8a7d;beam('cement',c,[x,-.2,z],[x,h,z],dark?.082:.105,9);for(const y of [h-1.0,h-.55,h-.25])beam('iron',0x32291e,[x,y,z],[x,y+.06,z],.125,7);box('solid',0x24262a,x-.09,1.42,z-.115,x+.09,1.72,z-.10);box('solid',0x24262a,x-.09,1.42,z+.10,x+.09,1.72,z+.115)
  if(!dark)beam('solid',0x49708f,[x,1.05,z],[x,1.16,z],.109,9)
  if(lamp){beam('iron',0x8d877e,[x,h-1.15,z],[x,h-.72,z+lamp*.55],.03,5);beam('iron',0x8d877e,[x,h-.72,z+lamp*.55],[x,h-.66,z+lamp*1.15],.028,5);box('iron',0x6a716d,x-.12,h-.75,Math.min(z+lamp*1.05,z+lamp*1.7),x+.12,h-.61,Math.max(z+lamp*1.05,z+lamp*1.7))}
}
function wire(a,b,sag,r=.013,n=10){const w=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*sag*t*(1-t),a[2]+(b[2]-a[2])*t];for(let j=0;j<n;j++)beam('solid',0x241f19,w(j/n),w((j+1)/n),r,3)}
const bin=(f,u,d,c)=>onVerge(f,u,d,(x,z)=>wheelieBin(x,z,c))

// ==================================================================
// THE HOUSES. Places along a plot (first number of most lists) count from its eastern or southern corner.
// ==================================================================
const S5={P:(u,y,d)=>[u,y,32-d],E:u=>rise(u,29.3),G:3.5,H:5.7,D:9.0,k:.20,r:2.7,p:4.15,T:4.35,front:d=>see(facade(0,32-d,0,1),-1),back:d=>see(facade(0,32-d,0,-1),1),ax:2,sg:1}
const N5={P:(u,y,d)=>[u,y,32+d],E:u=>rise(u,34.7),G:3.9,H:6.5,D:10.15,k:.15,r:2.7,p:4.7,T:4.45,front:d=>see(facade(0,32+d,0,-1),1),back:d=>see(facade(0,32+d,0,1),-1),ax:2,sg:-1}
S6.p=N6.p=7.3;E3.p=6.3;W3.p=6.6
const P_=(w,c,o={})=>({k:'pier',w,c,...o}),W_=(w,c,h,o={})=>({k:'wall',w,c,h,...o}),G_=(w,c,o={})=>({k:'gate',w,c,...o}),bar=(c,h,o={})=>({c,h,...o})
const ARCH=(a,b,r=.7,c=WHITE,o={})=>({t:'arch',a:[[a,b,2.42,r]],c,...o})
function house(f,u0,u1,q){
  const rel=a=>u0+a,o={...q,r:q.r||f.T}
  if(q.p){const p=o.p={...q.p};p.d=p.d||f.p;if(p.a)p.a=p.a.map(([a,b,...c])=>[rel(a),rel(b),...c]);if(p.posts)p.posts=p.posts.map(rel)}
  if(q.pu)o.pu=q.pu.map(rel);if(q.cope)o.cope=q.cope.map(rel)
  const H=o.h||f.H
  o.more=()=>{
    for(const [a,y,w,h,c=0xe2e0d8,n=2] of q.win||[])glass(f,H,rel(a),y,w,h,c,n)
    if(q.door)door(f,H,rel(q.door[0]),...q.door.slice(1))
    for(const [a,b,y,Y,c] of q.brz||[])breeze(f,rel(a),rel(b),y,Y,H-.03,c)
    for(const [a,y,Y,c] of q.scr||[])screen(f,rel(a),(o.p?.d||f.p)+.2,H-.05,y||.3,Y||2.6,c)
    const top=(o.p?.top||2.98)+.02;if(q.ac)acs(f,(o.p?.d||f.p)+1.3,top,...q.ac.map(rel));for(const a of q.dish||[])plate(f,rel(a),top+.45,(o.p?.d||f.p)+.7,.42,0x4d4f52)
    for(const a of q.vent||[]){const [x,,z]=f.P(rel(a),0,(H+f.D)/2);beam('chrome',0xc9cac4,[x,(o.r||4.95)-.1,z],[x,(o.r||4.95)+.22,z],.14,9);ball(x,(o.r||4.95)+.3,z,.2,0xd2d3cc,'chrome')}
    if(q.wash)washing(f,rel(q.wash[0]),rel(q.wash[1]),q.wash[2]||1.95,(q.wash[3]||f.G+.55),q.wash[4]||7)
    q.in_?.(rel,H,o)
  }
  o.out=()=>q.out_?.(rel)
  lot(f,u0,u1,o)
}
const potRow=(f,a,b,d,n,s=.17)=>{for(let i=0;i<n;i++)onVerge(f,a+(b-a)*(i+.5)/n+vary(-.06,.06),d+vary(-.08,.08),(x,z)=>clay(x,z,s*vary(.75,1.2),vary(.7,1.9),pick([0x8a5a40,0x9c5b38,0x6b6a64,0xa8764e])))}
const grow=(f,u,d,fn)=>onVerge(f,u,d,fn)
const lantern=(f,u,y,d,r=.17)=>{const [x,,z]=f.P(u,0,d);beam('iron',0x3a2a20,[x,y+r,z],[x,y+r+.3,z],.005,3);ball(x,y,z,r,0xb7231a);for(const q of [-.95,.85])beam('solid',0xd8a43c,[x,y+q*r,z],[x,y+q*r+.03,z],r*.42,8)}
const altar=(f,u,y,d)=>{const q=f.front(d);q.rect('solid',0xb02a1e,u,y,.34,.44,0,.16);q.rect('solid',0xd8a43c,u,y+.08,.2,.24,.16,.165);q.rect('solid',0x8c1f16,u,y+.44,.44,.05,0,.2)}
// a small room standing on the roof
function loft(f,u,w,d,D,y,Y,c,roof,win_=true){bx(f,'plaster',c,u,y-1.2,d,u+w,Y,D);pg(f,'tile',roof,UP,[u-.3,Y-.1,d-.35],[u+w+.3,Y-.1,d-.35],[u+w+.3,Y+.62,(d+D)/2],[u-.3,Y+.62,(d+D)/2]);pg(f,'tile',roof,UP,[u-.3,Y-.1,D+.35],[u+w+.3,Y-.1,D+.35],[u+w+.3,Y+.62,(d+D)/2],[u-.3,Y+.62,(d+D)/2]);for(const [e,s] of [[u,-1],[u+w,1]])pg(f,'plaster',c,[s,0,0],[e,Y-.02,d],[e,Y-.02,D],[e,Y+.5,(d+D)/2]);if(win_)grille(f.front(d),u+w/2,Y-.62,w*.6,.42,0x6a4a38,3)}
function hipPorch(f,a,b,d,H,y,rise_,c){const m=(a+b)/2,q=(H+d)/2+.4,A=[a-.25,y,d-.25],B=[b+.25,y,d-.25],C=[b+.25,y,H+.5],D=[a-.25,y,H+.5],t=[m-.5,y+rise_,q],s=[m+.5,y+rise_,q];pg(f,'tile',c,[0,1,-1],A,B,s,t);pg(f,'tile',c,[1,1,0],B,C,s);pg(f,'tile',c,[-1,1,0],D,A,t);pg(f,'tile',c,[0,1,1],C,D,t,s);for(const [p,r] of [[A,t],[B,s],[C,s],[D,t],[t,s]])rod(f,'solid',tint(c,.3),[p[0],p[1]+.03,p[2]],[r[0],r[1]+.03,r[2]],.06,5)}
const tileAwning=(f,a,b,d,D,y,Y,c)=>{pg(f,'tile',c,UP,[a,y,d],[b,y,d],[b,Y,D],[a,Y,D]);pg(f,'plaster',[.5,.48,.45],[0,-1,0],[a,y-.04,d],[b,y-.04,d],[b,Y-.04,D],[a,Y-.04,D]);bx(f,'solid',tint(c,.3),a,y-.13,d-.02,b,y+.02,d+.03)}
const scallop=(f,a,b,y,d,D,c,e)=>{pg(f,'sheet',c,UP,[a,y,d],[b,y,d],[b,y+.35,D],[a,y+.35,D]);pg(f,'sheet',tint(c,.7),[0,-1,0],[a,y-.02,d],[b,y-.02,d],[b,y+.33,D],[a,y+.33,D]);const n=Math.round((b-a)/.24);for(let i=0;i<n;i++){const u=a+(b-a)*i/n,U=a+(b-a)*(i+1)/n,k=i%2&&e?e:c;pg(f,'solid',k,[0,0,-1],[u,y,d],[U,y,d],[U,y-.12,d],[(u+U)/2,y-.17,d],[u,y-.12,d])}}

// ---- grounds first
const STOP=168.6,J4=[171.6,178.9]
const gx=(x,z)=>rise(x,z)
sheet('road',TAR,57.1,-3.3,J4[0]+.02,3.3,(x,z)=>rise(x,0)+.001,2.5);sheet('road',TAR,36.2,-3.3,57.12,3.3,(x,z)=>rise(x,0)+.002,2.2)
for(let x=37.4;x<165;x+=3.35)lay('solid',0xd2cfc2,[[x,-.05],[x+1.7,-.05],[x+1.7,.05],[x,.05]].map(([a,b])=>[a,rise(a,0)+.011,b]))
sheet('grass',TURF.map(v=>v*.8),34.3,-24,171.7,-3.2,(x,z)=>rise(x,0)-.05,3.4);sheet('grass',TURF.map(v=>v*.8),34.3,3.2,48.3,13.6,(x,z)=>rise(x,z)-.03,3.2);sheet('grass',TURF.map(v=>v*.8),63.6,3.2,171.7,20.0,(x,z)=>rise(x,z)-.03,3.2)
sheet('grass',TURF.map(v=>v*.8),94,-66,171.7,-23.9,(x,z)=>rise(x,0)-.05+.055*Math.max(0,-z-20),7);sheet('grass',TURF.map(v=>v*.8),56.4,-66,94.1,-23.9,(x,z)=>rise(x,0)-.3,7)
sheet('road',TAR,57.06,3.25,63.74,4.6,(x,z)=>rise(x,z)+.006,2)
for(const [x,s] of [[63.7,1]])for(let i=0;i<7;i++){const r=1.7,p=j=>{const a=j*PI/14;return [x+s*r*(1-Math.sin(a)),3.3+r*(1-Math.cos(a))]};lay('road',TAR,[[x-s*.06,3.24],p(i),p(i+1),p(i+1)].map(([a,b])=>[a,rise(a,b)+.055,b]))}
// repairs and cracks in the tarmac of the three streets
for(let i=0;i<60;i++){const x=vary(40,166),z=vary(-2.9,2.9),w=vary(.3,1.3),h=vary(.15,.6),c=pick([TAR.map(v=>v*.78),PATCH,TAR.map(v=>v*1.18)]);lay('road',c,[[x-w,z-h],[x+w*.8,z-h*.8],[x+w,z+h],[x-w*.7,z+h*.9]].map(([a,b])=>[a,rise(a,0)+.005,b]))}
for(let i=0;i<30;i++){let x=vary(42,164),z=vary(-2.8,2.8),a=R()*6;for(let j=0;j<7;j++){const X=x+Math.cos(a)*.35,Z=z+Math.sin(a)*.35;a+=vary(-.7,.7);if(Math.abs(Z)>3)break;lay('solid',0x2c2b28,[[x,z],[X,Z],[X+.012,Z+.012],[x+.012,z+.012]].map(([p,q])=>[p,rise(p,0)+.007,q]));x=X;z=Z}}

// ---------------------------------------------------------------- JALAN JIRAN 6, SOUTH SIDE
{
  const f=S6,brickPink=[1.35,.82,.86]
  house(f,36.28,42.9,{p:{t:'arch',a:[[.9,3.2,2.35,.7],[3.7,6.1,2.35,.7]],c:WHITE,old:2},win:[[2,1,1.9,1.35,0x2b2a28,3]],door:[4.9,0x2c2a28],wash:[.9,3.3,1.55,6.35,8],
    fence:[P_(.9,brickPink,{id:'brick',h:1.5,slot:1.05}),W_(2.3,brickPink,.95,{id:'brick',rail:bar(0x7a4a2e,1.55,{s:.16,r:.013})}),P_(.45,brickPink,{id:'brick',h:1.5}),W_(0,WHITE,.75,{rail:bar(0x3a2c24,1.5,{s:.13})}),P_(.25,WHITE,{h:1.6})],
    v:[[0,6.62,'cement',SLAB]],in_:(u,H)=>{loft(f,u(.9),3.1,11.6,14.2,4.0,5.2,WHITE,BROWN,false);glass(f,11.6,u(1.9),3.55,.6,.4,0xe9e6dc,1);const [x,,z]=f.P(u(1.6),0,13);aerial(x,5.6,z,1.9);settle(0,()=>{const [X,,Z]=f.P(u(.45),0,f.G+.02);box('solid',0xc98a92,X-.3,1.58,Z-.25,X+.3,2.0,Z+.25);poly('tile',MAROON,UP,[X-.4,2.0,Z-.35],[X+.4,2.0,Z-.35],[X+.4,2.22,Z],[X-.4,2.22,Z]);poly('tile',MAROON,UP,[X-.4,2.0,Z+.35],[X+.4,2.0,Z+.35],[X+.4,2.22,Z],[X-.4,2.22,Z])})},
    out_:u=>{grow(f,u(4.4),5.0,(x,z)=>{bush(x,z,1.35,.72,110,.8);petals(x,.78,z,.74,.66,.74,170,[0xd8452a,0xe0603a,0xc23420],.05)});grow(f,u(2.6),4.8,(x,z)=>{clay(x,z,.3,0,0x9a6a44);box('cement',0xb07a6a,x-.3,.33,z-.3,x+.3,.38,z+.3)});for(let i=0;i<7;i++)verge(f,u(.2+i*.93),u(.24+i*.93),'solid',0x6a675c,3.4,5.6,.006)}})
  house(f,42.9,49.5,{roof:DARK,p:{t:'arch',a:[[.6,5.9,2.4,.7]],c:WHITE,d:7.9},win:[[1.7,1,1.9,1.3,0x3a3a38,3]],door:[4.5,0x3a2a20],
    fence:[P_(.3,WHITE,{h:1.62}),G_(3.9,0x6a4a34,{t:'peak',e:.42,h:1.55,panel:1.0,pc:[.62,.44,.32],m:[1.0],s:.14}),P_(.28,WHITE,{h:1.62}),W_(0,WHITE,1.05,{rail:bar(0x5a4030,1.5)}),P_(.25,WHITE,{h:1.6})],
    v:[[0,3.2,'cement',SLAB],[3.2,6.6,'road',PATCH]],in_:u=>{tileAwning(f,u(.1),u(6.5),5.95,8.0,2.45,3.0,MAROON);for(const a of [.25,6.35])rod(f,'iron',0xe2e0d6,[u(a),.1,6.15],[u(a),2.45,6.15],.045,7);washing(f,u(.6),u(1.9),1.5,6.05,4)},
    out_:u=>{bin(f,u(.9),5.2,0x4f7a4a);potRow(f,u(5),u(6.4),5.3,3)}})
  house(f,49.5,55.0,{w:CREAM,p:{t:'slab',posts:[.4,5.1],old:3,c:WORN},win:[[1.5,1,1.6,1.25]],door:[3.8],brz:[[4.5,5.4,.4,2.5]],
    fence:[P_(.5,WORN,{h:1.5,old:1}),G_(3.0,0xdedfdc,{h:1.35,spike:.10,s:.14,m:[.72,1.22]}),P_(.6,WORN,{h:1.5,old:1,slot:1.0}),W_(0,WORN,.7,{rail:bar(0x6a4a34,1.3)})],
    v:[[0,.5,'grass',TURF],[.5,3.6,'squares',[.62,.78,1.05]],[3.6,5.5,'grass',TURF]],in_:u=>{altar(f,u(4.9),1.1,f.H-.05)},
    out_:u=>{grow(f,u(4.6),4.7,(x,z)=>roundTree(x,z,3.9,1.15,150,.95,1.2));grow(f,u(5.1),5.4,(x,z)=>{bush(x,z,1.5,.55,50,.8);petals(x,1.0,z,.6,.7,.6,120,[0xd9763a,0xe08a4a],.06)});crumbs(f,u(3.8),u(5.4),4,5.3,26)}})
  // 1363: wide porch under silver sheets, brick piers, dark green gate with half circles
  house(f,55.0,60.6,{rid:'sheet',roof:[1.02,1.08,1.16],r:5.2,sw:WORN,p:{t:'slab',d:6.9,th:.22,posts:[5.45],pw:.13,old:4},win:[[3.9,1.05,1.9,1.15,0xdcdad2,3]],door:[1.5,0x3c4a40],
    fence:[P_(.55,RED.map(v=>v*.40),{id:'brick',h:1.45,cap:{c:[.25,.25,.25]}}),G_(2.9,0x4a5240,{h:1.4,arcs:1,m:[.84]}),P_(.55,RED.map(v=>v*.40),{id:'brick',h:1.45,cap:{c:[.25,.25,.25]}}),W_(0,RED.map(v=>v*.40),.72,{id:'brick',cap:1,rail:bar(0xc9ccc8,1.35)})],
    v:[[0,3.5,'paver',[1.15,.95,.88]],[3.5,5.6,'cement',OLD]],party:[55.0],
    in_:(u,H)=>{const q=f.front(H);poly('solid',0xb3261c,[0,0,1],q.at(u(2.75),1.95,.02),q.at(u(3.05),2.25,.02),q.at(u(2.75),2.55,.02),q.at(u(2.45),2.25,.02));poly('solid',0xd9a441,[0,0,1],q.at(u(2.75),2.10,.03),q.at(u(2.90),2.25,.03),q.at(u(2.75),2.40,.03),q.at(u(2.60),2.25,.03));bx(f,'stucco',[.6,.42,.3],u(3.4),.27,8.9,u(5.2),1.1,9.7);bx(f,'solid',0x3a6a9a,u(2.1),.27,7.8,u(2.5),.95,8.3);bx(f,'solid',0xa9a69b,u(4.3),1.1,9.0,u(4.9),1.5,9.5);
      const s=facade(60.6,0,1,0);for(const z of [-12.2,-15.6]){s.ac(z,1.75);grille(s,z+1.8,1.2,1.1,.95,0xdedcd4,2)}bx(f,'plaster',WORN,60.44,-.3,5.95,60.6,2.55,10.3);pipe(0xc9c6ba,.045,[60.69,2.9,-10.9],[60.69,-.8,-10.9]);pipe(0xc9c6ba,.045,[60.69,2.9,-17.6],[60.69,-.8,-17.6])},
    out_:u=>{grow(f,u(4.5),5.0,(x,z)=>waxPalm(x,z,6,3.1));potRow(f,u(3.6),u(5.3),3.9,7,.2);grow(f,u(5.0),4.6,(x,z)=>{for(const q of [0,.16,.3])beam('stucco',0x8b7c67,[x-.6,.06+q*.3,z+q],[x+.5,.34+q*.3,z+q+.2],.05,4)});grow(f,u(3.8),5.3,(x,z)=>bush(x,z,1.5,.6,60,.9));for(const a of [3.35])settle(rise(u(a),0),()=>bx(f,'brick',RED.map(v=>v*.40),u(a)-.2,-.1,4.4,u(a)+.2,.48,5.7));litter(f,u(3.5),u(5.5),3.5,5.6,40)}})
  // the middle alley beside 1363
  const ay=(x,z)=>rise(x,0)+.02+.035*Math.max(0,-z-4)
  sheet('road',PATCH,61.25,-19.9,65.45,-3.25,ay,1.9);settle(ay(62,-4)-.02,()=>{});
  for(let z=-5;z>-19.4;z-=1.8){lay('solid',0x1d1d1a,[[60.62,z],[60.95,z],[60.95,z-1.8],[60.62,z-1.8]].map(([a,b])=>[a,ay(a,b)-.03,b]));const p=ay(61,z-.9);box('cement',OLD,60.95,p-.3,z-1.8,61.27,p+.10,z)}
  for(let i=0;i<26;i++){let x=vary(61.6,65),z=vary(-19,-5),a=R()*6;for(let j=0;j<6;j++){const X=x+Math.cos(a)*.3,Z=z+Math.sin(a)*.3;a+=vary(-.8,.8);if(X<61.4||X>65.3||Z<-19.5)break;lay('solid',0x35332e,[[x,z],[X,Z],[X+.014,Z+.014],[x+.014,z+.014]].map(([p,q])=>[p,ay(p,q)+.005,q]));x=X;z=Z}}
  { // gate at its end, the ramp behind and what closes the view
    const b=ay(63,-19.8);settle(b,()=>{const c=0x232527,z=-19.8;for(const [a,e] of [[61.5,63.2],[63.24,64.95]]){for(const x of [a,e])box('iron',c,x-.03,.04,z-.03,x+.03,1.75,z+.03);for(const y of [.1,.9,1.5])box('iron',c,a,y,z-.015,e,y+.035,z+.015);for(let x=a+.12;x<e;x+=.12)beam('iron',c,[x,.1,z],[x,1.72,z],.009,4)}box('plaster',WHITE,60.5,-.5,z-.1,61.45,2.0,z+.1);box('plaster',WHITE,65.0,-.5,z-.1,66.1,2.0,z+.1)})
    const ry=(x,z)=>b+.02+Math.min(1.62,Math.max(0,-z-20.4)*.20);sheet('cement',[.78,.76,.70],60.4,-34,66.1,-19.85,ry,2.2)
    settle(b,()=>{box('plaster',WORN,60.1,-1,-34,60.4,3.4,-20);box('plaster',WORN,66.1,-1,-34,66.4,3.4,-20);
      // above the ramp: a level yard with a wall of brown concrete, plants on top, and the white house with the orange roof
      box('cement',[.62,.50,.36],58.6,1.5,-35.4,68.2,4.15,-34.0);box('cement',[.74,.60,.44],58.6,4.15,-35.5,68.2,4.35,-33.9);for(let i=0;i<9;i++){const x=60.9+i*.6;crown(x,4.55,-34.5,.42,.36,.36,34,.2,.85)}roundTree(61.9,-36,7.2,1.15,120,.95,5)
      box('plaster',[1.36,1.36,1.34],56.5,2.2,-47,70.5,10.2,-38.5);poly('tile',[2.6,.92,.66],UP,[56,10.2,-38],[71,10.2,-38],[71,12.6,-43],[56,12.6,-43]);poly('tile',[2.6,.92,.66],UP,[56,10.2,-47.5],[71,10.2,-47.5],[71,12.6,-43],[56,12.6,-43]);for(const [x,s] of [[56.5,-1],[70.5,1]])poly('plaster',[1.36,1.36,1.34],[s,0,0],[x,10.2,-47],[x,10.2,-38.5],[x,12.5,-43]);const q=facade(0,-38.5,0,1);for(const y of [5.2,8.0]){grille(q,-61.6,y,1.1,1.4,0xe2e0d8,2);for(let i=0;i<5;i++)q.rect('blackglass',0x2a3236,-(63.2+i*.42),y,.16,1.5,0,.02)}
      // painted kerb that climbs with the ramp
      for(let z=-20;z>-28;z-=1)beam('plaster',[1.2,1.16,1.0],[65.2,ry(0,z)-b+.10,z],[65.2,ry(0,z-1)-b+.10,z-1],.11,4)})
  }
  // ---- rows of three-storey houses that stand behind Jalan Jiran 6 on either side of the ramp
  {
    const red=[2.05,.80,.66],z=-20.9,Z=-32.5,e=9.75,T=11.35,m=(z+Z)/2,wall=WORN,OLIVE=[.66,.56,.36]
    const unit=(x,X,w,o={})=>{
      const q=facade(0,z,0,1),y0=rise((x+X)/2,0);settle(y0,()=>{
        box('plaster',w,x,-2,Z,X,e,z);for(const [a,s] of [[x,-1],[X,1]])poly('plaster',w,[s,0,0],[a,e,z],[a,e,Z],[a,T,m])
        for(const [a,b] of [[z+.55,z],[Z-.5,Z]])poly('tile',o.roof||red,UP,[x+.12,e-.13,a],[X-.12,e-.13,a],[X-.12,T,m],[x+.12,T,m]);beam('solid',tint(o.roof||red,.2),[x,T+.03,m],[X,T+.03,m],.09,6);box('solid',0x6a5a4c,x+.1,e-.24,z+.5,X-.1,e-.08,z+.58)
        for(const a of o.cope||[X])for(const s of [-1,1]){const A=[a,e+.02,s>0?z+.6:Z-.5],B=[a,T+.34,m];poly('plaster',[1.3,1.27,1.16],UP,[a-.13,A[1]+.30,A[2]],[a+.13,A[1]+.30,A[2]],[a+.13,B[1],B[2]],[a-.13,B[1],B[2]]);for(const k of [-1,1])poly('plaster',[1.3,1.27,1.16],[k,0,0],[a+k*.13,A[1]-.25,A[2]],[a+k*.13,A[1]+.30,A[2]],[a+k*.13,B[1],B[2]],[a+k*.13,B[1]-.5,B[2]]);if(s>0)box('plaster',[1.3,1.27,1.16],a-.13,e-.6,z,a+.13,e+.32,z+.62)}
        box('plaster',tint(w,1.06),x,6.72,z,X,6.84,z+.16);const f0=o.frame||0xe6e4dc
        for(const h of [4.55,7.55]){for(const [u,W] of o.win||[[1.6,1.7],[4.5,1.5]]){if(o.balcony&&h>7&&u<4)continue;grille(q,-(x+u),h,W,1.3,f0,W>1.6?3:2);win.push([x+u,y0+h+.65,z+.12,W,1.3,2,1,1])}}
        for(const [u,h] of o.ac||[])q.ac(-(x+u),h);for(const [u,a,b] of o.pipe||[])pipe(0xc9c4b4,.05,[x+u,b,z+.08],[x+u,a,z+.08])
        if(o.balcony){const a=x+.3,b=x+3.7;q.rect('solid',0x1d1b18,-(a+b)/2,7.0,b-a,2.35,0,.02);grille(q,-(a+.9),7.25,1.0,1.9,0x8a8478,2);grille(q,-(b-.9),7.8,1.2,1.2,0x8a8478,2);box('plaster',w,x,6.7,z,b+.2,6.9,z+1.1);box('plaster',tint(w,.97),x,6.9,z+1.0,b+.2,7.65,z+1.1);for(const s of [x,b+.1])box('plaster',w,s,6.9,z,s+.1,9.4,z+1.1);poly('tile',red,UP,[x,9.3,z+1.35],[b+.3,9.3,z+1.35],[b+.3,9.95,z-.2],[x,9.95,z-.2])}
      })}
    unit(41.3,47.55,CREAM,{win:[[1.5,1.5],[3.2,1.1],[4.9,1.3]],ac:[[2.4,3.5],[4.1,6.9]],cope:[41.3,47.55]});unit(47.55,53.8,[1.30,1.27,1.16],{win:[[1.7,1.7],[4.6,1.7]],ac:[[3.1,6.9]]});unit(53.8,60.05,OLIVE,{win:[[1.5,1.6],[4.6,1.6]],frame:0xf0efe9,ac:[[5.6,3.6]],cope:[60.0]})
    unit(66.45,72.9,[1.30,1.28,1.20],{win:[[1.7,1.4],[4.9,1.9]],balcony:1,ac:[[5.9,3.6]],cope:[66.5,72.9]});unit(72.9,79.3,CREAM,{win:[[1.5,1.7],[4.4,1.7]],ac:[[2.9,6.9],[3.8,6.9]]});unit(79.3,85.7,[1.34,1.30,1.14],{win:[[1.6,2.0],[4.6,2.2]],frame:0x8a6a4a,ac:[[3.1,3.7]]});unit(85.7,92.1,WORN,{win:[[1.6,1.7],[4.6,1.6]],cope:[92.1]})
    // the walls along the ramp
    const y=rise(63,0),a=facade(60.05,0,1,0),b_=facade(66.45,0,-1,0);settle(y,()=>{for(const [q,s] of [[a,1],[b_,-1]])for(const h of [5.0,7.9])for(const u of [23.6,28.4]){grille(q,-s*u,h,.9,.9,0xdedcd2,1)}a.ac(-25.6,6.6);b_.ac(26,4.9);b_.ac(26,7.8);b_.rect('solid',0x4a3a2c,22.4,3.9,.95,2.0,0,.05);for(let i=0;i<9;i++)box('cement',OLD,65.75,1.2+i*.3,-27.3+i*.5,66.45,1.5+i*.3,-26.8+i*.5)})
  }
  // 1361: cream house on the alley behind the overgrown corner
  house(f,66.0,72.6,{w:CREAM,roof:[1.9,.86,.72],p:{t:'lean',y:2.4,c:[1.5,.5,.42],posts:[.5,6.1],iron:1,pc:0x6a675c,pw:.05},win:[[1.6,1,1.5,1.3],[4.9,1,1.5,1.3]],door:[3.2],
    fence:[W_(0,CREAM,.75,{rail:bar(0x1f2122,1.35,{r:.012}),stone:.3}),P_(.35,[.95,.9,.66],{h:1.45}),W_(0,CREAM,.75,{rail:bar(0x1f2122,1.35,{r:.012}),stone:.3})],v:[[0,6.6,'grass',TURF]],party:[],
    in_:()=>{const q=facade(66.0,0,-1,0);grille(q,12.6,1.2,1.3,1.1,0x3a3a38,2);grille(q,16.2,1.2,1.3,1.1,0x3a3a38,2);for(const [a,h] of [[14.2,3.7],[14.55,3.7],[14.9,3.7],[14.55,4.0]])for(let i=0;i<6;i++){const p=j=>q.at(a+.05*Math.cos(j*PI/3),h+.05*Math.sin(j*PI/3),.008);face('solid',0x3b332a,q.at(a,h,.008),p(i),p(i+1))}poly('tile',[1.9,.86,.72],UP,[65.2,2.35,-10.4],[65.2,2.35,-18],[66.05,2.75,-18],[66.05,2.75,-10.4]);box('solid',0x5a3a2c,65.18,2.24,-18,65.24,2.37,-10.4)}})
  settle(rise(66,0),()=>{const r=run(65.62,-19.6,65.62,-5.95);for(const s of [1])poly('fieldstone',[1.1,1.08,1.02],[-1,0,0],[65.44,-.5,-19.6],[65.44,-.5,-5.9],[65.52,.72,-5.9],[65.52,.72,-19.6]);box('plaster',CREAM,65.5,.70,-19.6,65.72,1.45,-5.9);for(let z=-19.4;z<=-5.8;z+=2.24){box('plaster',[.66,.60,.42],65.46,.6,z-.14,65.76,2.1,z+.14)}for(const y of [1.6,2.0])box('iron',0x1f2122,65.59,y,-19.6,65.63,y+.04,-5.9);for(let z=-19.4;z<-5.9;z+=.17)beam('iron',0x1f2122,[65.61,1.45,z],[65.61,2.05,z],.010,4)})
  grow(f,69.1,4.75,(x,z)=>{for(const [a,b,h,r] of [[0,0,2.0,1.35],[-1.5,.1,1.7,1.05],[1.5,0,1.8,1.1],[.3,-.2,3.0,1.05],[-.8,-.3,2.7,.9]])crown(x+a,h,z+b,r,r*.95,Math.min(r,1.05),110,.26,.78);for(const a of [-1.4,-.4,.6,1.6])beam('stucco',0x5f5140,[x+a,0,z],[x+a*.7,1.8,z-.2],.05,5);for(let i=0;i<16;i++){const a=x+vary(-2.2,2.2);leaves(a,vary(.25,.9),z+vary(.2,.75),.3,.25,.2,10,.13,.7)}feather(x+.6,z-.3,4.2,9,[.3,-.1])})
  for(let i=0;i<20;i++)grow(f,66.3+i*.33,3.5+.28*Math.cos(i*.33)**2+(i<2||i>17?.5:0),(x,z)=>box('cement',pick([0x8f908c,0xa3a39c,0x7d7e7a]),x-.13,-.05,z-.09,x+.13,.17,z+.09))
  grow(f,65.95,4.6,(x,z)=>{clay(x,z,.34,0,0x3f6b52);clay(x+.1,z-.75,.27,0,0x3f6b52)})
  house(f,72.6,79.3,{p:{t:'slab',posts:[.35,6.3],old:3},win:[[1.8,1,1.9,1.3]],door:[4.6],scr:[[3.3]],ac:[2.1],fence:[P_(.45,[1.1,.62,.52],{h:1.5}),W_(1.6,WHITE,.7,{rail:bar(0x2a2c2e,1.35)}),P_(.35,[1.1,.62,.52],{h:1.5}),G_(3.4,0x51779a,{h:1.45,low:1}),P_(0,WHITE,{h:1.5,old:1})],v:[[0,2.4,'grass',TURF],[2.4,6.7,'road',PATCH]],
    out_:u=>{grow(f,u(1.2),4.2,(x,z)=>beam('solid',0x3a6ea5,[x,0,z],[x,.38,z],.16,10));potRow(f,u(.2),u(1.9),5.3,4)}})
  const copper=0xa85b46
  house(f,79.3,85.9,{fid:'squares',floor:[1.35,.86,.60],p:ARCH(.7,5.9,.75,WHITE,{old:1}),win:[[4.9,1,1.4,1.3]],door:[3.4],ac:[1.0,2.0,4.2],in_:(u,H)=>{pg(f,'fieldstone',[.85,.80,.74],[0,0,-1],[u(.75),.3,H-.02],[u(2.6),.3,H-.02],[u(2.6),2.5,H-.02],[u(.75),2.5,H-.02])},
    fence:[P_(.85,WHITE,{h:1.5,ball:.24,slot:1.0}),G_(4.1,copper,{t:'arch',e:.5,h:1.42,low:1,m:[.8],r:.011}),P_(.6,WHITE,{h:1.55,ball:.16}),W_(0,WHITE,1.0)],v:[[0,1,'cement',OLD],[1,6.6,'road',PATCH]],
    out_:u=>{grow(f,u(.35),5.25,(x,z)=>clay(x,z,.3,3.4,0x6f6a5e));grow(f,u(1.05),5.1,(x,z)=>clay(x,z,.28,2.4,0x8d7a62));grow(f,u(5.9),5.3,(x,z)=>{clay(x,z,.16,1);beam('solid',0x5b7fa6,[x+.45,0,z],[x+.45,.42,z],.19,10)})}})
  house(f,85.9,92.5,{fid:'squares',floor:[1.25,1.05,.95],p:{t:'slab',posts:[3.4],round:.09,old:12,c:WORN,th:.3},win:[[2,1,1.7,1.3,0xcfcdc6],[5.3,1,1.4,1.3,0xcfcdc6]],door:[3.7],dish:[4.3],ac:[1.0],
    fence:[G_(5.9,0x1d2126,{h:1.3,n:4,r:.012,s:.15,m:[1.0]}),P_(0,WORN,{h:1.45,old:1})],v:[[0,.9,'cement',OLD],[.9,6.6,'squares',[1.22,1.0,.94],3.9]],out_:u=>{verge(f,u(0),u(6.6),'road',PATCH,3.24,3.95,.002);grow(f,u(4),5.2,(x,z)=>{box('iron',0x2f3032,x-.5,.01,z-.2,x+.5,.02,z+.2)})}})
  const slat=0x8fa0a2
  house(f,92.5,99.2,{roof:BROWN,cope:[6.6],p:ARCH(1.0,6.2,.85,WHITE,{old:7}),win:[[2.5,1,2.0,1.35,0x2b2a28,3]],door:[5.3],brz:[[3.7,4.6,.9,2.4]],
    fence:[P_(1.15,WORN,{h:1.5,old:1,slot:.96,n:'1357',ny:1.3}),{k:'gap',w:4.6},P_(0,WORN,{h:1.5,old:1,ball:.17})],v:[[0,1.3,'cement',OLD],[1.3,5.8,'squares',[1.25,1.02,.98],4.5],[1.3,5.8,'cement',OLD,3.24,4.55],[5.8,6.7,'cement',OLD]],
    in_:u=>{for(const [a,b] of [[1.25,-.35],[5.72,.35]]){const q=[u(a),5.85],e=[u(a+b),4.45],g=(t,y)=>f.P(q[0]+(e[0]-q[0])*t,y,q[1]+(e[1]-q[1])*t);for(const t of [0,1])beam('iron',slat,g(t,.05),g(t,1.6),.035,4);for(let y=.14;y<1.56;y+=.125)for(const s of [1,-1])poly('iron',slat,nv(f,s,0,.2),g(0,y),g(1,y),g(1,y+.088),g(0,y+.088))}for(let i=0;i<4;i++){const [x,,z]=f.P(u(6.35),0,7+i*.5);clay(x,z,.17,1.2,0x9c5b38,.27);petals(x,1.0,z,.22,.2,.22,12,[0xd8567a,0xe07a96],.05)}},
    out_:u=>{grow(f,u(.5),5.3,(x,z)=>{box('brick',[.9,.7,.62],x-.45,-.1,z-.14,x+.5,.3,z+.14);for(const a of [0,.35]){beam('solid',0x9a8f80,[x+a,.3,z],[x+a,.62,z],.02,5);ball(x+a,.66,z,.07,0x2a5cab)}beam('solid',0xe2e0d4,[x+.85,.02,z],[x+.85,.38,z],.15,10)})}})
  // 1356: the grey two-storey house
  base=f.E(99.2)+.015;f.ramps.push({a:99.5,b:101.0,y:base+.262},{a:101.25,b:104.55,y:base+.262})
  settle(base,()=>{
    const a=99.2,b=105.72,H=10.2,D=19.25,g1=[.98,1.02,1.08],g2=[.72,.75,.80],c=[.26,.27,.30],T=7.1,m=14.9
    for(const [u,s] of [[a,-1],[b,1]]){pg(f,'plaster',g1,[s,0,0],[u,-1.6,7.0],[u,-1.6,D],[u,3.9,D],[u,3.9,7.0]);pg(f,'plaster',g1,[s,0,0],[u,3.9,H-.6],[u,3.9,D],[u,5.9,D],[u,T,m],[u,5.55,H-.6])}
    for(const u of [a,b-.16])pg(f,'plaster',g1,[u===a?1:-1,0,0],[u+(u===a?.16:0),2.9,7.0],[u+(u===a?.16:0),2.9,H],[u+(u===a?.16:0),3.9,H],[u+(u===a?.16:0),3.9,7.0])
    pg(f,'sheet',[.55,.58,.62],UP,[a-.1,5.4,H-.9],[b+.1,5.4,H-.9],[b+.1,T+.05,m],[a-.1,T+.05,m]);pg(f,'sheet',[.55,.58,.62],UP,[a-.1,5.8,D+.3],[b+.1,5.8,D+.3],[b+.1,T+.05,m],[a-.1,T+.05,m])
    bx(f,'cement',[.4,.4,.42],a,-1.6,5.86,b,.27,H);bx(f,'plaster',c,a+.02,-.2,7.0,a+.42,2.9,7.4);bx(f,'plaster',c,b-.42,-.2,7.0,b-.02,2.9,7.4);bx(f,'plaster',c,a,2.45,7.0,b,2.9,7.3);bx(f,'plaster',g1,a,2.9,6.75,b,3.14,H)
    pg(f,'plaster',g2,[0,0,-1],[a,-.2,H],[b,-.2,H],[b,5.6,H],[a,5.6,H]);glass(f,H,a+4.1,1.0,1.9,1.35,0xe6e4de,3);door(f,H,a+1.7,0x22211f,1.2);glass(f,H,a+1.5,3.35,1.7,1.75,0x2b2c2e,2);glass(f,H,a+4.4,3.3,1.6,1.9,0x2b2c2e,2)
    for(let i=0;i<5;i++){const u=a+.1+i*(b-a-.2)/5;pg(f,'solid',0x7fb5a4,[0,0,-1],[u+.03,3.16,6.84],[u+(b-a-.2)/5-.03,3.16,6.84],[u+(b-a-.2)/5-.03,4.02,6.84],[u+.03,4.02,6.84]);pg(f,'solid',0x8fc2b2,[0,0,1],[u+.03,3.16,6.85],[u+(b-a-.2)/5-.03,3.16,6.85],[u+(b-a-.2)/5-.03,4.02,6.85],[u+.03,4.02,6.85]);rod(f,'iron',0x6a6e70,[u,3.14,6.84],[u,4.05,6.84],.016,4)}bx(f,'iron',0xa9adb0,a,4.02,6.81,b,4.07,6.88)
    pg(f,'sheet',[.52,.46,.42],UP,[a+.1,4.95,6.9],[b-.1,4.95,6.9],[b-.1,5.75,H+.2],[a+.1,5.75,H+.2]);pg(f,'sheet',[.34,.29,.26],[0,-1,0],[a+.1,4.9,6.9],[b-.1,4.9,6.9],[b-.1,5.7,H+.2],[a+.1,5.7,H+.2]);for(let i=0;i<7;i++){const u=a+.2+i*(b-a-.4)/6;rod(f,'iron',0x555a60,[u,4.88,6.95],[u,5.68,H],.03,4)}for(const u of [a+1.9,b-.3]){rod(f,'iron',0x6b7178,[u,3.1,7.2],[u,4.95,7.2],.06,4);rod(f,'iron',0x6b7178,[u,4.4,7.2],[u+.5,4.92,7.2],.035,4)}
    fence(f,a,b,[P_(.3,g2,{h:1.3}),G_(1.5,0x9aa6a8,{n:1,h:1.45,slat:.125,fill:.72}),P_(.25,WORN,{h:1.35,ball:.16}),G_(3.3,0xd9dddd,{n:3,h:1.4,slat:.17,fill:.82,m:[.78]}),P_(0,[.55,.6,.64],{h:1.45,slot:.95})])
  });verge(f,99.2,101.2,'cement',OLD);verge(f,101.2,105.72,'squares',[.52,.52,.53],4.6);verge(f,101.2,105.72,'cement',[1.0,.98,.9],3.24,4.62)
  house(f,105.72,112,{cope:[0],roof:DARK,p:{t:'slab',posts:[3.1],lip:[.9,.9,.88],old:5},win:[[1.6,1,1.5,1.3]],door:[4.4],brz:[[2.5,3.5,.4,2.5],[5.3,6.2,.4,2.5]],dish:[2.2],fence:[W_(1.7,WHITE,.85,{rail:bar(0xb9bcbc,1.35)}),P_(.45,WHITE,{h:1.5,lamp:1}),G_(3.2,0x8e9496,{h:1.4,low:1}),P_(0,WORN,{h:1.5})],v:[[0,2.5,'cement',OLD],[2.5,6.3,'road',PATCH]],
    out_:u=>{potRow(f,u(.1),u(2.3),5.0,6,.2);for(const a of [.5,1.3,2.0])grow(f,u(a),5.3,(x,z)=>{bush(x,z,1.5,.42,44,.95);petals(x,.95,z,.45,.55,.45,26,[0xe7d9df,0xd87a90],.05)})}})
  const buff=[1.34,1.30,1.10]
  house(f,112,118.3,{w:WHITE,h:9.4,fid:'grass',floor:TURF,win:[[1.6,1.0,2.0,1.55,0x2b2d2f,4,0x1d1f20]],door:[4.0,0x23252a,1.5],brz:[[5.0,6.1,1.0,2.6]],in_:(u,H)=>{bx(f,'plaster',WHITE,u(0),2.55,H-1.5,u(3),2.78,H+.1);for(const a of [3.2,4.8])for(let i=0;i<5;i++)bx(f,'solid',0xb9b5a8,u(a)+i*.2,2.52,H-.03,u(a)+i*.2+.14,2.66,H)},
    fence:[P_(.95,buff,{id:'plaster',h:1.42,slot:.95}),G_(3.0,0xb0703a,{t:'peak',e:.28,h:1.3,spike:.09,s:.14,m:[.4,1.1]}),P_(.6,buff,{h:1.5}),W_(0,buff,.62,{rail:bar(0xb0703a,1.35,{spike:.07})})],v:[[0,.8,'cement',OLD],[.8,4.3,'road',PATCH],[4.3,6.3,'grass',TURF]],
    out_:u=>{potRow(f,u(0),u(.8),5.2,2,.22);grow(f,u(5.0),5.0,(x,z)=>beam('solid',0x222426,[x,0,z],[x,.42,z],.19,10));grow(f,u(6.2),4.9,(x,z)=>{beam('stucco',0x5f5140,[x,-.1,z],[x,2,z],.09,7);crown(x,3.5,z,1.35,2.0,1.35,300,.28,.72);crown(x,4.9,z,.8,1.0,.8,90,.24,.85);dyed([1.9,.75,.5],()=>{leaves(x,3.9,z,1.42,2.0,1.42,46,.13,1.25);leaves(x,5.1,z,.85,1.0,.85,22,.12,1.3)})})}})
  house(f,118.3,124.6,{fid:'cement',win:[[4.6,1,1.5,1.3]],door:[2.9,0x4a3a30],brz:[[.3,1.6,1.2,2.6]],p:{t:'slab',d:8.3,old:6,c:WORN},fence:[G_(5.0,0x515a62,{h:1.25,spike:.12,s:.155,r:.014,m:[.38,1.1]}),P_(0,WORN,{h:1.5,old:1,slot:1.0})],v:[[0,1.2,'grass',TURF],[1.2,6.3,'road',PATCH]],in_:u=>{const [x,,z]=f.P(u(1.3),0,6.6);settle(.27,()=>wheelieBin(x,z,0x3f6b42))},out_:u=>{verge(f,u(0),u(6.3),'pebble',[.7,.68,.62],5.0,5.95,.006)}})
  const tan=[1.02,.60,.44]
  house(f,124.6,130.5,{w:CREAM,cope:[5.9],p:ARCH(.5,5.5,.5,CREAM,{old:3}),win:[[2.2,1,1.5,1.3,0x2b2a28]],door:[3.9],fid:'squares',floor:[1.2,.72,.52],fence:[P_(.5,WORN,{h:1.35,old:1}),P_(.42,tan,{id:'squares',h:1.45,ball:.19,cap:{c:tan}}),G_(3.0,0x1f2226,{t:'arch',e:.36,h:1.35,low:1,m:[.8]}),P_(.42,tan,{id:'squares',h:1.45,ball:.14,cap:{c:tan}}),W_(0,tan,1.35,{id:'squares'})],
    v:[[0,1,'cement',OLD],[1,5,'squares',[1.35,.66,.48],4.9],[1,5.9,'cement',[.72,.71,.66],3.24,4.92],[5,5.9,'cement',OLD,4.9]],in_:u=>washing(f,u(1.1),u(1.9),1.5,6.5,4),out_:u=>{bin(f,u(5.4),4.2,0x6f8a94);for(let i=0;i<7;i++)verge(f,u(1+i*.7),u(1.03+i*.7),'solid',0x55534b,3.3,4.9,.007)}})
  house(f,130.5,137.1,{roof:ORANGE,cope:[6.6],p:ARCH(.55,6.05,.75,WHITE,{old:4}),win:[[2,1,2.1,1.35,0x2b2a28,3]],door:[4.9,0x2c2a28],ac:[.8,1.9],fence:[W_(1.6,CREAM,.6,{rail:bar(0x7a4a36,1.35)}),P_(.5,CREAM,{h:1.45}),G_(3.2,0x74503f,{t:'arch',e:.4,h:1.4,m:[.72],panel:.68,pc:[.5,.58,.6]}),P_(0,CREAM,{h:1.5,lamp:1})],v:[[0,2.2,'grass',TURF.map(v=>v*.8)],[2.2,6.6,'cement',OLD]],in_:u=>{potRow(f,u(1),u(2.4),6.6,3)},
    out_:u=>{grow(f,u(.9),4.7,(x,z)=>{for(const [a,b,h,r] of [[0,0,.8,.8],[.9,.2,.7,.65],[-.5,-.2,.6,.6],[.5,-.4,1.1,.5]])crown(x+a,h*.6,z+b,r,h*.6,r*.8,64,.17,1.0);dyed([1.5,1.25,.6],()=>leaves(x+.4,1.1,z,.8,.5,.6,50,.13,1.1))});grow(f,u(2.5),4.6,(x,z)=>{for(const q of [-.3,.35])beam('iron',0xa9adb0,[x-.9,.5,z+q],[x+.7,.15,z+q],.025,4);for(let i=0;i<5;i++)beam('iron',0xa9adb0,[x-.8+i*.35,.48-i*.075,z-.3],[x-.8+i*.35,.48-i*.075,z+.35],.016,4)});bin(f,u(6.1),4.9,0x3f7a44);potRow(f,u(0),u(2.1),3.7,4,.18)}})
  house(f,137.1,143.9,{roof:ORANGE,cope:[6.75],r:5.15,p:{t:'curve',posts:[.45,6.3],round:.13,c:WHITE,top:3.1,old:2},win:[[1.9,1,1.3,1.35]],door:[3.8,0x2a2624,1.6],in_:(u,H)=>{hipPorch(f,u(.3),u(6.4),7.3,H,3.1,.95,ORANGE);altar(f,u(5.7),1.2,H-.05)},
    fence:[P_(.4,buff,{h:1.5,lamp:1}),G_(3.1,0x7a4630,{h:1.4,hex:1,box:0xb3261c,bu:-1.2}),P_(.45,buff,{h:1.5}),W_(0,WHITE,.6,{bal:.55})],v:[[0,.6,'cement',OLD],[.6,4,'squares',[1.3,.72,.55]],[4,6.8,'grass',TURF]],out_:u=>{potRow(f,u(4.2),u(5.4),5.2,3,.2);grow(f,u(6.3),4.75,(x,z)=>{dracaena(x,z,[[0,0,1.5],[.45,.15,1.9],[-.4,.1,1.1],[.2,-.35,1.3],[-.2,.35,.8]]);rosette(x,.3,z,40,.9,.06,[0x4f7a2e,0x6b8f3a,0x8aa548],1.1,1.1)})}})
  house(f,143.9,150.6,{roof:BROWN,p:{t:'slab',old:9,c:WORN},win:[[2.2,1,2.1,1.4,0x8a7c6a,3]],door:[5.4],brz:[[.1,.9,.4,2.5],[3.5,4.4,.4,2.5]],dish:[1.2],fence:[G_(3.5,0xdfe2e4,{h:1.35,s:.16,low:1,m:[.85]}),P_(.1,0x8a5a4a,{h:1.45,cap:0,id:'iron'}),W_(0,OLD,.35,{rail:bar(0x3f6b52,1.25,{s:.09,r:.006})}),P_(.3,WORN,{h:1.4})],v:[[0,3.8,'cement',OLD,4.8],[0,6.7,'road',PATCH,3.24,4.9],[3.8,6.7,'grass',TURF,4.85]],
    in_:u=>{for(const s of [1,-1])pg(f,'sheet',[.13,.14,.15],[0,s,-.3*s],[u(.9),1.75,6.05],[u(3.9),1.72,6.05],[u(3.9),2.75,7.35],[u(.9),2.78,7.35]);for(const a of [.9,3.9])rod(f,'iron',0x4a4c4e,[u(a),.2,6.05],[u(a),1.75,6.05],.018,4);bx(f,'solid',0x6a2f26,u(3.52),1.1,5.74,u(3.82),1.36,5.9)},out_:u=>{litter(f,u(0),u(2),3.6,5.4,40);crumbs(f,u(0),u(2),3.6,5.2,24)}})
  house(f,150.6,157.3,{roof:BROWN,w:[1.3,1.22,1.1],p:{t:'slab',c:WHITE,posts:[6.2]},win:[[4.6,1,1.9,1.3]],door:[2.8],brz:[[.1,1.7,.4,2.7,[1.15,1.0,.8]]],in_:u=>{},fence:[P_(.35,OLD,{h:.5,cap:0}),G_(4.4,0xe2e5e6,{h:1.35,s:.15,t:'each',e:.10,band:[[.95,.13,0xe2e5e6]],box:0x9a5a3a,bu:-.3}),W_(0,WHITE,.3,{rail:bar(0xe2e5e6,1.35)})],v:[[0,6.7,'cement',OLD,4.9],[0,6.7,'road',PATCH,3.24,4.95]]})
  // 1347, the last house: banded piers, teal gate with golden scrolls, white porch with the black tank on it, garden on the main road
  const sand=[1.38,1.12,.86],band=[[.30,.58,sand],[.88,1.16,sand]],teal=0x3f7f86,gold=0xc9a24a
  house(f,157.3,164,{roof:BROWN,p:{t:'slab',c:WHITE,posts:[.28,6.42],pw:.13,lip:WHITE,lid:'plaster',old:1},win:[[1.75,1,1.45,1.35,0x8a867c,3]],scr:[[.45,.45,2.66]],fid:'squares',floor:[.60,.34,.28],
    in_:(u,H)=>{
      const q=f.front(H);q.rect('solid',0x2a1710,u(4.75),.27,1.22,2.2,0,.05);for(const s of [-1,1]){q.rect('solid',0x4a281a,u(4.75)+s*.27,.33,.48,2.05,.05,.03);for(const y of [.5,1.15,1.75])q.rect('solid',0x5a3322,u(4.75)+s*.27,y,.30,.45,.08,.02)}
      for(const a of [2.3,4.6])bx(f,'solid',0xf2f1e8,u(a)-.55,2.64,7.75,u(a)+.55,2.69,7.82);for(const a of [3.2,5.9])bx(f,'solid',0xd6d2c4,u(a)-.1,2.35,H-.16,u(a)+.1,2.55,H-.02)
      for(let i=0;i<4;i++)pg(f,'solid',0x8f7f6c,UP,[u(3.6+i*.8),.274,H-.1],[u(3.72+i*.8),.274,H-.1],[u(2.9+i*.8),.274,7.4],[u(2.78+i*.8),.274,7.4])
      {const [x,,z]=f.P(u(4.75),0,8.35);blackTank(x,3.02,z)}plate(f,u(5.9),3.6,8.3,.4,0x55595d)
      for(const s of [-1,1])for(let i=0;i<5;i++){const a=u(2.42)+s*.05,b=u(2.42)+s*(i===4||i===0?.40:.26);curls(f,Math.min(a,b),Math.max(a,b),.52+i*.19,.24,gold,f.G-.005)}
      for(const [a,c] of [[1.2,0x2f5fa8],[1.5,0xe2e4e6],[1.9,0xe2e4e6],[2.9,0x2f5fa8]])bx(f,'solid',c,u(a),.27,H-.55,u(a)+.2,.55,H-.3);bx(f,'stucco',0x6a3f28,u(1.5),.9,H-.6,u(2.8),.97,H-.1)
      {const [x,,z]=f.P(u(5.75),0,6.9);box('solid',0xc94a26,x-.14,.27,z-.14,x+.14,.3,z+.14);beam('solid',0xd4572c,[x,.3,z],[x,.78,z],.05,7);beam('solid',0xe8e4da,[x,.5,z],[x,.62,z],.055,7)}
      bx(f,'solid',0x1b1c1e,u(5.95),.45,f.G-.085,u(6.05),.55,f.G-.072)},
    fence:[P_(.55,WHITE,{h:1.5,band,ball:.17,ballc:0x8a7a6a,cap:{c:sand}}),G_(3.75,teal,{t:'crest',e:.30,h:1.34,spike:.05,s:.118,m:[.48],low:0,band:[[.30,.17,gold]],tips:0xd8b25a}),P_(.55,WHITE,{h:1.58,band,n:'1347',ny:1.24,lamp:1,slot:.72,cap:{c:sand}}),W_(0,WHITE,.85,{rail:{c:teal,h:1.55,s:.118,spike:.08}})],
    v:[[0,.5,'cement',OLD],[.5,4.35,'pebble',[.86,.78,.66],4.35],[.5,4.35,'road',PATCH,3.24,4.38],[4.35,4.9,'pebble',[.9,.88,.84]],[4.9,6.7,'grass',TURF]],
    out_:u=>{cheek(f,u(.45),4.6,5.75,WORN,.15,.26);cheek(f,u(4.42),4.6,5.75,WORN,.15,.26);crumbs(f,u(4.3),u(5.2),3.5,5.7,90,[0xc9c5ba,0x9f9a8c,0xded9cc]);litter(f,u(4.5),u(6.5),3.6,5.6,18)
      grow(f,u(5.25),5.35,(x,z)=>{for(let i=0;i<12;i++){const p=(j,r,y)=>[x+r*Math.cos(j*PI/6),y,z+r*Math.sin(j*PI/6)];face('solid',0x8fb0c2,p(i+1,.24,0),p(i,.24,0),p(i,.34,.36),p(i+1,.34,.36));face('solid',0xb9d0dc,p(i+1,.34,.36),p(i,.34,.36),p(i,.37,.37),p(i+1,.37,.37));face('solid',0x6f93a8,p(i,.235,.02),p(i+1,.235,.02),p(i+1,.335,.36),p(i,.335,.36))}})}})
  // its garden on the corner: white wall with the teal railing, creepers, a clipped tree before it; Jalan Jiran 4 climbs past the side
  settle(rise(166,0),()=>{const pts=[[164,-5.9],[167.3,-5.9],[169.3,-7.6],[169.3,-15.6]];for(let i=1;i<4;i++){const r=run(...pts[i-1],...pts[i]);r.solid('plaster',WHITE,0,r.len,-.6,.95,-.08,.08);r.solid('plaster',WORN,0,r.len,.95,1.0,-.1,.1);for(const y of [1.1,1.5])r.solid('iron',teal,0,r.len,y,y+.035,-.015,.015);for(let u=.1;u<r.len;u+=.13)beam('iron',teal,r.p(u,.95,0),r.p(u,1.66+.13*Math.cos(u*2.1),0),.010,4);const [x,z]=pts[i];box('plaster',WHITE,x-.2,-.5,z-.2,x+.2,1.62,z+.2);for(const [a,b] of [[.35,.62],[1.0,1.28]])box('plaster',sand,x-.21,a,z-.21,x+.21,b,z+.21);box('plaster',sand,x-.26,1.62,z-.26,x+.26,1.72,z+.26);ball(x,1.88,z,.16,0x8a7a6a)}
    for(const [a,b] of [[[165.4,-5.78],[167.3,-5.78]],[[167.3,-5.78],[169.45,-7.55]],[[169.45,-7.55],[169.45,-15.6]]]){const r=run(...a,...b);poly('fieldstone',[.86,.82,.74],[r.n[0],r.n[1],r.n[2]].map(v=>-v),r.p(0,-.6,.02),r.p(r.len,-.6,.02),r.p(r.len,.30,.0),r.p(0,.30,.0));poly('fieldstone',[.86,.82,.74],r.n,r.p(0,-.6,.0),r.p(r.len,-.6,.0),r.p(r.len,.30,.0),r.p(0,.30,.0))}
    lay('grass',TURF,[[164,.30,-6],[167.3,.30,-6],[169.3,.30,-7.6],[164,.30,-7.6]]);lay('grass',TURF,[[164,.30,-7.6],[169.3,.30,-7.6],[169.3,.30,-10.2],[164,.30,-10.2]]);lay('cement',SLAB,[[164,.29,-10.2],[169.3,.29,-10.2],[169.3,.29,-19.3],[164,.29,-19.3]])
    const q=facade(164,0,1,0);grille(q,-12.4,1.4,1.3,1.2,0xcaa27a,2);grille(q,-16.2,1.4,1.3,1.2,0xcaa27a,2);q.ac(-14.3,2.1);for(const [a,h] of [[-14.4,3.75],[-14.8,3.75],[-15.2,3.75],[-14.8,4.05]])for(let i=0;i<6;i++){const p=j=>q.at(a+.05*Math.cos(j*PI/3),h+.05*Math.sin(j*PI/3),.008);face('solid',0x3b332a,q.at(a,h,.008),p(i),p(i+1))}
    // dark timber carport along the side of the house
    for(const s of [1,-1])poly('sheet',s>0?[.62,.58,.54]:[.24,.20,.17],[0,s,0],[164,3.0+s*.01,-9.2],[168.7,2.62+s*.01,-9.2],[168.7,2.62+s*.01,-18.6],[164,3.0+s*.01,-18.6]);box('stucco',0x3a2a20,164,2.50,-9.28,168.75,2.62,-9.14);box('stucco',0x3a2a20,168.62,2.46,-18.6,168.76,2.62,-9.2);for(const z of [-9.4,-12.6,-15.6,-18.4])beam('stucco',0x3a2a20,[168.55,.2,z],[168.55,2.55,z],.085,4);for(let z=-9.8;z>-18.5;z-=1.1)beam('stucco',0x46342a,[164.1,2.93,z],[168.7,2.56,z],.04,4)
    // teal side gate to Jalan Jiran 4, then the neighbour on his stone wall
    for(const z of [-15.8,-18.9])box('plaster',WHITE,169.1,-.5,z-.2,169.5,1.95,z+.2);for(let z=-16.05;z>-18.7;z-=.13)beam('iron',teal,[169.3,.25,z],[169.3,1.85,z],.012,4);for(const y of [.25,1.0,1.75])box('iron',teal,169.27,y,-18.7,169.33,y+.045,-16.0);poly('sheet',[.35,.72,.76],[1,0,0],[169.32,.3,-16],[169.32,.3,-18.7],[169.32,1.7,-18.7],[169.32,1.7,-16])
    box('fieldstone',[1.08,1.02,.94],161.5,-.5,-33,169.2,1.5,-20.4);box('plaster',WORN,161.5,1.5,-33,169.1,2.6,-20.5);for(let y=2.75;y<3.3;y+=.16)box('iron',0x3a3d40,161.5,y,-33,169.05,y+.03,-32.97),box('iron',0x3a3d40,169.02,y,-33,169.05,y+.03,-20.5);box('plaster',[.22,.22,.23],161.5,2.4,-32,166.6,5.0,-21.6);for(const s of [1,-1])poly('sheet',s>0?[.9,.94,1.0]:[.3,.3,.3],[0,s,0],[161.2,5.25,-21],[168.9,4.5,-21],[168.9,4.5,-32.4],[161.2,5.25,-32.4]);poly('sheet',[.42,.70,1.15],[0,0,1],[161.5,3.1,-20.6],[166.6,3.1,-20.6],[166.6,3.8,-20.6],[161.5,3.8,-20.6]);for(const z of [-21.2,-26.5,-32])beam('iron',0x5a5d60,[168.7,2.6,z],[168.7,4.5,z],.05,5)
    // planting inside the corner: a post swallowed by ivy, heliconias, shrubs that hang over the wall
    for(let i=0;i<9;i++)crown(168.0+vary(-.15,.15),.9+i*.36,-7.0+vary(-.12,.12),.62-.03*i,.36,.58-.03*i,46,.17,.85);for(const [x,z,r,h] of [[166.6,-6.6,.8,1.9],[167.4,-7.6,.9,2.1],[168.9,-8.6,.7,1.9],[168.9,-10.3,.6,1.7],[165.2,-6.5,.45,1.5]])settle(.25,()=>bush(x,z,h,r,110,.85))
    rosette(166.9,.5,-7.3,26,1.7,.13,[0x6f9a3a,0x8ab04a,0x557f2c,0xa8b84a],.75,1.25);rosette(168.9,.4,-9.5,20,1.4,.11,[0x6f9a3a,0x8ab04a,0x5d8a35],.8,1.2);settle(.3,()=>{waxPalm(165.2,-8.9,3,2.6)})})
  verge(f,164,169.9,'grass',TURF,3.24,5.85)
  grow(f,165.2,5.15,(x,z)=>{for(const [a,b] of [[0,0],[.10,.05],[-.08,.06]])beam('stucco',0x4f4334,[x+a,-.1,z+b],[x+a*3,1.0,z+b*2],.045,6);ball(x,1.55,z,.55,0x1f2c15);for(const [a,y,r,h] of [[0,1.5,1.25,.55],[-.45,1.35,.8,.45],[.5,1.4,.85,.45],[0,1.95,.85,.35]])dyed([1.15,1.12,.9],()=>leaves(x+a,y,z,r,h,r*.86,150,.13,1.0))})
  grow(f,167.5,5.35,(x,z)=>{rosette(x,.1,z,30,1.15,.10,[0x5d8a35,0x7fae3a,0x4f7a2e],.8,1.15);crown(x+.9,.55,z-.1,.65,.55,.5,70,.16,.8);crown(x-.8,.45,z,.5,.45,.45,50,.15,.85)})
  for(const [x,z] of [[169.95,-8.9],[169.95,-10.6],[169.9,-12.6]])settle(rise(169,0)+.06,()=>bush(x,z,1.3,.5,60,.85))
}
// ---------------------------------------------------------------- JALAN JIRAN 6, NORTH SIDE
{
  const f=N6,X=i=>72.1+6.486*i,K=0x2a2c2e,WB=6.486
  const back=(i,o)=>({rear:i,...o})
  house(f,X(1),X(2),back(1,{p:{t:'slab',old:4,posts:[.3,6.1]},win:[[3.6,1.0,2.6,1.35,0x5a4a38,4]],door:[1.1],fence:[P_(.3,WHITE,{h:1.5}),W_(1.0,WHITE,.9),G_(0,0x3a3d40,{h:1.5,low:0,m:[.5,1.3],band:[[1.3,.18,0x3a3d40]],box:0x24262a,bu:-2}),P_(.15,0x3a3d40,{id:'iron',h:1.6,cap:0})],v:[[0,2.6,'cement',OLD],[2.6,6.49,'road',PATCH]],in_:u=>scallop(f,u(.1),u(6.4),2.5,6.3,7.4,0xe6e1d2),
    out_:u=>{grow(f,u(.9),4.75,(x,z)=>{for(const a of [-.3,.1,.5])beam('stucco',0x6d5b41,[x+a*.4,-.05,z],[x+a*2.2,1.5,z+.2*a],.05,5);for(const [a,b,h,r] of [[0,0,2.5,1.25],[1.2,.1,2.1,.95],[-1.0,.1,2.2,.95],[.3,-.2,3.2,.8]])crown(x+a,h,z+b,r,r*.72,r*.85,120,.21,.95);petals(x,2.6,z,1.5,1.1,1.1,60,[0xc4392a,0xb8502e,0xd99a3a],.06)})}}))
  house(f,X(2),X(3),back(2,{p:{t:'slab',old:10,c:WORN,posts:[6.2],pw:.14},win:[[2.0,1,1.6,1.3,0x4f7f7a,3,0x3f6f6a],[4.9,1,1.0,1.3]],door:[3.6],fence:[P_(.35,WHITE,{h:1.5}),G_(0,0xb9bbb6,{t:'each',e:.42,h:1.35,low:1,m:[.8],rim:.12,band:[[.84,.15,0xb9bbb6]],r:.011}),P_(.4,WHITE,{h:1.5})],v:[[0,6.49,'squares',[1.05,1.02,.90],4.9],[0,6.49,'road',PATCH,3.24,4.92]],in_:u=>{for(const [a,c] of [[1.2,0x9a5a3a],[1.5,0x5b7f6a]])bx(f,'stucco',c,u(a)-.1,.27,9.6,u(a)+.1,1.3,9.8)},out_:u=>{for(const a of [.2,6.2])settle(f.E(u(a)),()=>bx(f,'cement',[.72,.74,.62],u(a)-.35,0,5.3,u(a)+.35,.42,5.7))}}))
  const navy=[.16,.15,.24],steel=0x7f9aa3
  house(f,X(3),X(4),back(3,{w:navy,p:{t:'slab',c:CREAM,posts:[.25,3.3,6.2],iron:1,pc:0x9fb0ae,pw:.05,old:3},win:[[5.0,.9,1.9,1.45,0x6f8f86,3,0x4f6f66]],door:[3.4],brz:[[.3,2.6,1.9,2.6,[1.3,1.25,1.0]]],dish:[2.2],ac:[4.4],fence:[G_(2.7,steel,{h:1.3,spike:.09,s:.16,n:1,m:[1.0]}),G_(0,steel,{h:1.55,band:[[.55,.22,steel]],arcs:0,m:[.5,.78,1.2],s:.16}),P_(.42,[.72,.74,.72],{h:1.55,cap:{c:GREY}})],v:[[0,6.49,'cement',OLD,4.8],[0,6.49,'road',PATCH,3.24,4.85]],in_:u=>bx(f,'solid',0xb9532c,u(6.15),1.62,5.72,u(6.42),1.86,5.95),out_:u=>bin(f,u(.4),4.2,0x5f8f84)}))
  house(f,X(4),X(5),back(4,{w:YELLOW,p:{t:'arch',a:[[.3,3.0,2.5,.05],[3.6,6.1,2.3,.05]],c:CREAM,old:6},win:[[1.6,.9,2.2,1.5,0x6f8f4a,4,0x56743a],[4.8,1,1.4,1.3,0x2b2a28]],door:[3.3],fence:[P_(.35,[.74,.75,.72],{h:1.5}),G_(2.6,K,{h:1.3,s:.12}),W_(0,WORN,.55,{rail:bar(0xd8d9d4,1.2)})],v:[[0,3,'cement',[.98,.95,.88]],[3,6.49,'grass',TURF]],in_:u=>{const b=f.back(18),a=X(4);bx(f,'plaster',[.62,.62,.58],a+.1,3.0,14.2,a+6.3,5.4,18.9);for(const s of [0,1])pg(f,'plaster',[.50,.50,.46],[s?1:-1,0,0],[a+(s?6.3:.1),5.3,14.2],[a+(s?6.3:.1),5.3,18.9],[a+(s?6.3:.1),6.5,16.5]);pg(f,'tile',DARK,UP,[a,5.3,13.9],[a+6.4,5.3,13.9],[a+6.4,6.55,16.5],[a,6.55,16.5]);pg(f,'tile',DARK,UP,[a,5.3,19.2],[a+6.4,5.3,19.2],[a+6.4,6.55,16.5],[a,6.55,16.5]);mould(f,a+.1,a+6.3,5.3,14.19,5,1.4)},
    out_:u=>{for(const [a,d,h,r] of [[3.7,4.9,1.7,.8],[4.7,4.7,1.5,.85],[5.6,4.9,1.7,.8],[3.2,5.4,1.9,.55]])grow(f,u(a),d,(x,z)=>{bush(x,z,h,r,92,1.05)});grow(f,u(3.4),5.2,(x,z)=>petals(x,1.4,z,.7,.5,.5,26,[0xe8c52a,0xf0d84a],.06))}}))
  house(f,X(5),X(6),back(5,{p:ARCH(.5,5.9,.8,WHITE,{old:6}),win:[[2,1,2.1,1.35,0x2b2a28,3]],door:[4.8,0x2c2a28],ac:[1.5,2.7],dish:[4.0],vent:[3],fence:[W_(2.0,WORN,.6,{bal:.6,old:1}),P_(.25,WHITE,{h:1.45}),G_(0,0xc9ccca,{h:1.35,low:1}),P_(.3,[1.15,.72,.58],{h:1.5})],v:[[0,2.2,'grass',TURF],[2.2,6.49,'road',PATCH]],out_:u=>{grow(f,u(1.1),5.0,(x,z)=>bush(x,z,1.1,.6,60,.95));bin(f,u(.2),3.9,0x6f8a94)}}))
  const bronze=0xa8937a,gold_=0xc9a24a
  house(f,X(6),X(7),back(6,{p:ARCH(.7,6.0,.8,WHITE,{old:3}),win:[[2,1,1.9,1.35,0x2b2a28,3]],door:[4.5,0x2c2a28],ac:[5.3],fence:[G_(4.2,bronze,{t:'arch',e:.42,h:1.38,rim:.16,top:bronze,low:1,m:[.66],r:.012,band:[[.70,.17,bronze]]}),P_(.5,tint(tan_(),1),{id:'squares',h:1.45,cap:{c:tan_()}}),W_(0,tan_(),1.28,{id:'squares'}),P_(.35,tan_(),{id:'squares',h:1.5,cap:{c:tan_()}})],v:[[0,4.4,'squares',[1.3,.66,.50],4.9],[0,4.4,'cement',OLD,3.24,4.92],[4.4,6.49,'road',PATCH]],
    in_:u=>{for(const s of [1,-1])pg(f,'sheet',s>0?[.42,.38,.35]:[.28,.25,.23],[0,s,0],[u(.1),2.5+.02*s,5.9],[u(6.4),2.5+.02*s,5.9],[u(6.4),2.95+.02*s,7.4],[u(.1),2.95+.02*s,7.4]);for(const a of [.3,4.6,6.25])rod(f,'iron',0x5a3a2c,[u(a),.2,5.98],[u(a),2.5,5.98],.035,5);bx(f,'solid',0x1b1c1e,u(5.3),1.02,5.72,u(5.62),1.2,5.74)}}))
  const bk=RED.map(v=>v*.40),red_=[1.95,.62,.56]
  const pots5=(u,d,n=5)=>grow(f,u,d,(x,z)=>{for(let i=0;i<n;i++){const a=i*1.3,X=x+Math.cos(a)*.22*i*.5,Z=z+Math.sin(a)*.16;clay(X,Z,.15,1.4,pick([0x8a5a40,0x6b6a64,0x9c5b38]));petals(X,.62,Z,.24,.25,.24,16,[0xc86ab0,0xd88ac0,0xb0529c],.045)}})
  // 1339: arch, black folding doors, four grey-brown gate leaves on pale tiles, water tank on its red stand
  house(f,X(7),X(8),back(7,{roof:[1.5,.95,.82],p:ARCH(.35,6.0,.75,WHITE,{old:9}),ac:[2.4,4.6],in_:(u,H)=>{folding(f,H,u(5.55),1.25,2.15,0xcfcabb,0x1c1a18,3);folding(f,H,u(3.0),2.5,2.2,0x26221f,0x0f0f10,4);bannerOn(f,u(4.55),1.5,.17,.7);glass(f,H,u(.95),1.1,1.1,1.3,0x2b2a28,2);bx(f,'solid',0xa98a5a,u(.5),1.25,9.2,u(1.5),1.5,9.7);for(const [a,c] of [[.4,0x8c2f3a],[1.0,0x3c5a86],[1.6,0xc2a56a]])bx(f,'solid',c,u(a),.27,9.1,u(a)+.45,.85+.3*a%.5,9.7)
      settle(0,()=>{const [x,,z]=f.P(u(.95),0,9.2);tank(x,3.85,z,.62,1.35)});pipe(0xe8e6df,.05,f.P(u(1.5),3.9,9.2),f.P(u(2.6),3.1,8.6))},
    fence:[W_(1.15,WORN,1.42,{old:1}),G_(0,0x7d7068,{n:4,h:1.42,s:.105,r:.015,m:[.84],y:.28}),P_(.45,WORN,{h:1.5,old:1,slot:1.0})],v:[[0,1.0,'cement',OLD],[1.0,6.486,'squares',[.98,1.16,1.14],4.35],[1.0,6.486,'road',PATCH,3.24,4.38]],out_:u=>{crumbs(f,u(0),u(1.2),3.8,5.5,40)}}))
  // 1338: mouldy piers, black gate that rises to the middle, balustrade behind the tall dracaenas
  house(f,X(8),X(9),back(8,{p:ARCH(.45,6.05,.85,WHITE,{old:9}),ac:[3.4,5.8],dish:[2.6],in_:(u,H)=>{folding(f,H,u(3.3),2.7,2.25,0x2a2725,0x101011,4);glass(f,H,u(5.45),1.0,1.0,1.4,0x6a4a38,1);folding(f,H,u(.95),1.0,2.0,0xcfcabb,0x2a2620,2);const [x,,z]=f.P(u(3.0),0,11.5);aerial(x,4.0,z,1.9);for(let i=0;i<5;i++)bx(f,'solid',[0xb3261c,0x3c6a9a,0xe2e0d8,0x2f5fa8,0x8c6a4a][i],u(.5),.27+.22*(i%2),7.6+i*.42,u(.85),.5+.22*(i%3),7.95+i*.42)},
    fence:[P_(.5,WHITE,{h:1.52,old:1}),G_(3.45,K,{t:'peak',e:.24,h:1.42,s:.125,r:.014,spike:.07,tips:0x1a1b1c,m:[.74,.90],y:.27}),P_(.95,WORN,{h:1.5,old:1,n:'1338',ny:1.22,slot:1.0}),W_(0,WHITE,.62,{bal:.55,old:1})],v:[[0,4.3,'paver',[1.28,1.24,1.14],4.5],[0,4.3,'road',PATCH,3.24,4.52],[4.3,6.486,'grass',TURF]],
    out_:u=>{verge(f,u(.3),u(3.8),'cement',[1.1,1.08,1.0],4.36,4.56,.004);crumbs(f,u(0),u(4.4),3.6,4.5,50);grow(f,u(5.75),4.95,(x,z)=>{dracaena(x,z,[[.1,.1,5.3],[-.3,0,5.0],[.4,-.12,4.6],[-.55,.12,4.2],[-.05,.2,2.6],[.2,0,1.9],[.05,.25,1.2]]);bush(x+.5,z+.1,1.0,.5,60,.95);rosette(x,1.5,z,34,.85,.06,[0x4f7a2e,0x5d8a35,0x3f6526],1.1,.9)});bin(f,u(4.72),4.5,0x4f8f8a)}}))
  // 1337: clean white arch, dark gate between white piers with lamps, a car inside, pink tiles and pebble wash before it
  house(f,X(9),X(10),back(9,{p:ARCH(.35,6.1,.9,WHITE),ac:[2.0],dish:[3.5],in_:(u,H)=>{folding(f,H,u(3.9),2.5,2.1,0x2a2725,0x121213,4);glass(f,H,u(1.5),1.0,1.5,1.35,0x2b2a28,2);glass(f,H,u(5.85),1.0,.8,1.3,0x2b2a28,1);bx(f,'solid',0xe9e6dc,u(.3),.95,8.1,u(2.0),1.02,8.25);for(let i=0;i<7;i++)rod(f,'plaster',WHITE,[u(.4+i*.25),.3,8.18],[u(.4+i*.25),.95,8.18],.05,6);washing(f,u(.5),u(2.3),1.5,7.6,5);ball(...f.P(u(3.4),2.35,8.2),.13,0xd9ecec)},
    fence:[W_(1.45,WHITE,.66,{bal:.55}),P_(.95,WHITE,{h:1.5,slot:1.12}),G_(3.45,0x2a211e,{t:'peak',e:.24,h:1.42,s:.12,r:.014,spike:.07,tips:0x1d1715,m:[.76,.90],y:.27}),P_(0,WHITE,{h:1.5})],v:[[0,2.3,'cement',OLD],[2.3,6.486,'squares',[1.35,.92,.80],5.0],[2.3,6.486,'pebble',[.82,.82,.80],4.1,5.02],[2.3,6.486,'cement',[1.05,1.03,.95],3.24,4.12]],out_:u=>{settle(base,()=>{lamp(f,u(6.2),1.58,5.92);lamp(f,u(1.9),1.58,5.92)});bin(f,u(1.25),4.75,0x8fa8a8);grow(f,u(.7),5.1,(x,z)=>{for(const y of [.25,.6])beam('solid',0xa9adb0,[x,y,z],[x+.5,y,z],.02,5);beam('solid',0xa9adb0,[x+.5,0,z],[x+.5,.6,z],.02,5);beam('solid',0x2a5cab,[x+.1,.6,z],[x+.25,.6,z],.045,6)});grow(f,u(.25),4.5,(x,z)=>bush(x,z,1.5,.5,60,.95))}}))
  // 1336: red awning on white pipes, sliding white gate with golden scrolls, low wall with white bars, pandan bed
  house(f,X(10),X(11),back(10,{p:{t:'slab',old:9,c:[.92,.90,.86],th:.2,posts:[.15]},ac:[1.3,2.9],dish:[2.1],in_:(u,H)=>{roll(f,u(2.95),u(6.4),6.5,8.6,2.42,2.95,red_);posts(f,[3.1,5.6,6.3].map(u),6.75,2.46,0xdedcd4,.045);breeze(f,u(1.0),u(3.0),2.44,2.72,H-.04);folding(f,H,u(2.0),1.75,2.05,0xd8ccae,0x6a4f34,4);glass(f,H,u(4.75),.95,2.4,1.6,0xe9e6dc,4,0xe9e6dc);glass(f,H,u(.5),1.1,.75,1.2,0x2b2a28,1)
      washing(f,u(1.0),u(2.9),1.62,7.0,9);for(let i=0;i<8;i++){const a=i*PI/4;rod(f,'iron',0xb9bcbc,[u(1.95),1.62,7.0],[u(1.95)+Math.cos(a)*.95,1.68,7.0+Math.sin(a)*.6],.012,3)}rod(f,'iron',0xb9bcbc,[u(1.95),.27,7.0],[u(1.95),1.7,7.0],.025,6);washing(f,u(3.6),u(6.2),1.5,6.5,8);bx(f,'solid',0xe2e4e2,u(5.4),.27,8.6,u(6.1),1.35,9.3);tank(...f.P(u(6.55),.95,7.6),.42,.95)},
    fence:[P_(.38,WHITE,{h:1.5}),G_(3.35,0xe6e7e2,{n:1,h:1.46,m:[.42],s:.125,r:.013,y:.28,band:[[1.24,.17,gold_],[.30,.12,gold_]],box:0x8a3a26,bu:-1.0}),P_(.38,WHITE,{h:1.5,slot:.98}),W_(0,WORN,.45,{old:1,rail:{c:0xe6e7e2,h:1.42,y:[.58,1.08],s:.14,r:.013,spike:.0}})],v:[[0,3.95,'squares',[1.5,.74,.54],4.95],[0,3.95,'road',PATCH,3.24,4.97],[3.95,6.486,'grass',TURF.map(v=>v*.85)]],
    out_:u=>{settle(base,()=>{for(const a of [.19,3.92])lamp(f,u(a),1.58,5.92);for(let i=0;i<11;i++){const [x,,z]=f.P(u(.7+i*.28),0,5.9);ball(x,.84,z,.026,0xc9a24a)}});bin(f,u(4.25),4.65,0x2f6f72);for(let i=0;i<9;i++)grow(f,u(4.0)+.03*(i%2),3.45+i*.21,(x,z)=>box('brick',[1.15,.62,.55],x-.09,-.04,z-.1,x+.1,.14,z+.1));for(let i=0;i<10;i++)grow(f,u(4.2+i*.24),3.42,(x,z)=>box('brick',[1.1,.64,.56],x-.11,-.04,z-.08,x+.11,.12,z+.08))
      grow(f,u(5.65),4.6,(x,z)=>{rosette(x,.15,z,52,1.15,.055,[0x5f9a32,0x79b042,0x4f8a2c],.9,1.35);rosette(x-.5,.1,z+.3,30,.8,.05,[0x6fa83a,0x84b84a],.9,1.3)});grow(f,u(4.75),4.55,(x,z)=>grassClump(x,z,60,.95));grow(f,u(6.25),4.9,(x,z)=>{crown(x,.35,z,.5,.35,.45,50,.15,1.0);for(let i=0;i<2;i++)beam('solid',0xb9bcbc,[x+.1,.0,z+i*.3],[x+.1,.55,z+i*.3],.02,5)})}}))
  // 1335: white slab porch on thin posts, rusty white gate of hexagons, wire fence with the big shrub
  house(f,X(11),X(12),back(11,{p:{t:'slab',posts:[.35,3.35],pw:.055,old:12,c:WORN,th:.24},vent:[4.6],dish:[3.9,5.2],ac:[2.6],in_:(u,H)=>{breeze(f,u(4.2),u(6.1),2.46,2.72,H-.04);folding(f,H,u(5.15),1.85,2.05,0xcbbf9e,0x4a3a2a,4);glass(f,H,u(3.0),1.0,1.9,1.55,0xe9e6dc,3,0xe9e6dc);glass(f,H,u(1.1),1.0,1.6,1.55,0xe9e6dc,3,0xe9e6dc);bx(f,'stucco',0x5a3a28,u(3.1),.66,9.3,u(4.2),.72,9.7);bx(f,'stucco',0x5a3a28,u(3.1),.72,9.66,u(4.2),1.1,9.7);potRow(f,u(.5),u(3.0),7.2,5,.17);bx(f,'solid',0x8a5a3a,u(2.9),1.05,8.6,u(3.05),1.7,8.65);bx(f,'plaster',WHITE,u(6.40),.2,5.9,u(6.486),1.45,9)},
    fence:[W_(1.75,OLD,.08,{rail:bar(0x9aa09a,1.25,{s:.075,r:.004})}),P_(.11,0xdcd8cc,{id:'iron',h:1.55,cap:0}),G_(3.75,0xdcd8cc,{h:1.42,hex:1,box:0xd8d2ca,bu:-.35,y:.27}),P_(0,WHITE,{h:1.5})],v:[[0,1.6,'grass',TURF],[1.6,6.486,'pebble',[.84,.80,.72],4.5],[1.6,6.486,'road',PATCH,3.24,4.52]],
    out_:u=>{cheek(f,u(5.62),4.7,5.75,OLD,.13,.22);cheek(f,u(1.72),4.5,5.75,OLD,.12,.10);grow(f,u(.9),5.05,(x,z)=>{for(const [a,b,h,r] of [[0,0,2.1,.95],[-.5,.1,1.7,.7],[.55,-.1,1.6,.7]])bush(x+a,z+b,h,r,120,1.05)});grow(f,u(.5),4.2,(x,z)=>{for(let i=0;i<5;i++)box('brick',bk,x-.3+i*.24,-.03,z-.1,x-.1+i*.24,.09,z+.1)});bin(f,u(6.05),4.85,0x9fb0b4);grow(f,u(6.05),4.45,(x,z)=>box('brick',bk,x-.2,0,z-.07,x+.2,.07,z+.07))}}))
  // 1334: brown gate across the whole front, red tiled awning, lanterns beside white lattice doors, washing and plants
  const brown_=0x4a3934
  house(f,X(12),X(13),back(12,{roof:[2.0,.72,.62],p:{t:'slab',posts:[3.35],pc:0x54403c,pw:.075,old:12,c:WORN,th:.24},scr:[[.16,.95,2.72]],ac:[2.9],dish:[.9],in_:(u,H)=>{tileAwning(f,u(3.3),u(6.5),6.6,8.6,2.42,3.02,red_);posts(f,[u(5.6)],6.85,2.5,0x9fb4c0,.05);folding(f,H,u(1.95),2.2,2.1,0xdcd8cc,0x2a1c18,4);for(const a of [.72,3.1])lantern(f,u(a),2.28,H-.75,.15);glass(f,H,u(4.7),.95,2.5,1.5,0x6a5240,3);glass(f,H,u(6.15),.95,.55,1.5,0x6a5240,1)
      bx(f,'solid',0xeceae4,u(.5),.27,8.3,u(1.15),1.12,8.9);potRow(f,u(.5),u(1.1),8.0,2,.16);washing(f,u(1.35),u(2.75),1.5,6.9,5);for(const s of [-1,1])for(const a of [1.4,2.7])rod(f,'iron',0xdfe1dd,[u(a)-.35*s,.28,6.7],[u(a)+.35*s,1.5,7.1],.014,4);washing(f,u(4.0),u(6.2),1.35,6.5,9);for(let i=0;i<10;i++){const [x,,z]=f.P(u(3.5+i*.3),.27,6.35+.3*(i%3));clay(x,z,.15,1.6,pick([0x9c5b38,0x8a5a40,0x6b6a64]),.27)}for(const [a,d,h] of [[.45,6.6,1.5],[3.0,6.5,1.5]])settle(.27,()=>{const [x,,z]=f.P(u(a),0,d);bush(x,z,h,.38,60,1.1);petals(x,1,z,.3,.4,.3,12,[0xe07a9a,0xe8d8dc],.045)});pg(f,'squares',[.62,.42,.36],UP,[u(1.1),.278,H-.1],[u(3.0),.278,H-.1],[u(3.0),.278,6.1],[u(1.1),.278,6.1])},
    fence:[G_(0,brown_,{n:4,h:1.36,s:.125,r:.014,m:[1.22],y:.27,box:0xa8323a,bu:-1.6})],v:[[0,6.486,'cement',OLD,4.7],[0,6.486,'road',PATCH,3.24,4.72]],out_:u=>{litter(f,u(0),u(6),4,5.5,14);potRow(f,u(4.6),u(6.3),5.45,4,.16)}}))
  // the last house: orange porch slab, red brick piers with slate caps, white bars in copper frames, pebble ramp
  house(f,X(13),X(14),back(13,{roof:BROWN,p:{t:'slab',c:[2.55,1.10,.50],d:6.75,posts:[1.55],pc:0x6a3a2c,pw:.07,iron:1,th:.19},pu:[1.3,6.486],scr:[[6.36,1.15,2.72,[1.5,.50,.30]]],ac:[2.35],dish:[5.1],in_:(u,H)=>{
      tileAwning(f,u(0),u(1.32),6.6,8.6,2.42,3.02,red_);breeze(f,u(2.9),u(5.75),2.44,2.72,H-.04);folding(f,H,u(4.35),2.05,2.05,0xd8ccae,0x14120f,4);bannerOn(f,u(4.35),2.36,.62,.18);glass(f,H,u(1.3),.85,2.3,1.75,0x6a5240,4);for(let i=0;i<14;i++)for(const s of [-1,1])pg(f,'iron',0x4a3a30,[0,0,-1],[u(.2+i*.165),.9,H-.13],[u(.212+i*.165),.9,H-.13],[u(.212+(i+s*1.2)*.165),2.55,H-.13],[u(.2+(i+s*1.2)*.165),2.55,H-.13])
      {const q=f.front(H);q.rect('stucco',0x6a2a1e,u(2.75),1.35,.55,.04,0,.24);q.rect('solid',0xb3261c,u(2.75),1.5,.22,.46,0,.06);for(const s of [-1,0,1])q.rect('solid',0xe0b04a,u(2.75)+s*.07,1.96,.025,.16,.02,.02)}bx(f,'plaster',WHITE,u(6.30),.2,6.9,u(6.42),1.15,H)
      {const [x,,z]=f.P(u(2.05),0,6.75);beam('solid',0x3f6aa0,[x,.27,z],[x,1.12,z],.24,12);beam('solid',0x35598a,[x,1.12,z],[x,1.16,z],.26,12)}{const [x,,z]=f.P(u(5.75),0,11.5);aerial(x,4.0,z,1.9)}
      for(const s of [-1,1])for(const a of [5.1,5.9])rod(f,'iron',0x2f5fa8,[u(a)-.3*s,.28,7.2],[u(a)+.3*s,1.25,7.6],.016,4);washing(f,u(5.0),u(6.0),1.25,7.4,4);bx(f,'solid',0xb3261c,u(4.05),.27,H-.35,u(4.65),.36,H-.05);for(const [a,c] of [[2.9,0x1f2124],[3.3,0xb3261c],[5.6,0x1f2124]])bx(f,'solid',c,u(a),.27,H-.4,u(a)+.25,.75,H-.15)},
    fence:[W_(1.55,bk,.50,{id:'brick',cap:1,rail:{c:0xb06a4a,bc:0xe4e6e2,h:1.5,y:[.66,1.30],s:.095,r:.012}}),P_(.80,bk,{id:'brick',h:1.55,slot:1.08,cap:{id:'cement',c:[.52,.52,.50],h:.07}}),G_(3.5,0xa8694c,{bc:0xe4e6e2,h:1.38,s:.118,r:.014,spike:.13,m:[.44],y:.27}),P_(0,bk,{id:'brick',h:1.55,cap:{id:'cement',c:[.52,.52,.50],h:.07}})],
    v:[[0,2.0,'cement',OLD],[2.0,6.3,'pebble',[.90,.86,.76],4.35],[2.0,6.3,'road',PATCH,3.24,4.38],[6.3,6.486,'grass',TURF]],
    out_:u=>{cheek(f,u(6.12),4.55,5.75,OLD,.17,.34);verge(f,u(2.2),u(6.0),'cement',[1.0,.97,.88],4.26,4.42,.005);for(let i=0;i<4;i++)grow(f,u(1.95)-.05*i,3.5+i*.45,(x,z)=>box('cement',[.8,.74,.68],x-.1,-.05,z-.2,x+.1,.12,z+.2))
      grow(f,u(1.15),4.95,(x,z)=>{for(let i=0;i<4;i++)beam('stucco',0x6d5b41,[x,-.05,z],[x+Math.cos(i*1.6)*.4,1.3,z+Math.sin(i*1.6)*.3],.025,5);for(const [a,b,y,r] of [[0,0,1.5,.75],[-.45,.1,1.9,.5],[.4,0,1.2,.55]]){leaves(x+a,y,z+b,r,r*.7,r*.8,95,.13,1.1);petals(x+a,y+.1,z+b,r*.95,r*.75,r*.8,52,[0xf0c832,0xf4d84a,0xe8b62a],.085)}})
      grow(f,u(.35),4.25,(x,z)=>grassClump(x,z,95,1.25));pots5(u(-.35),4.55);pots5(u(1.6),4.1,4);cone(f,u(1.25),3.55);drum(f,u(1.75),4.75,0x3a3c44,.2,.62);litter(f,u(0),u(2),3.4,4.6,26);potRow(f,u(.2),u(1.5),5.45,3)}}))
  // its garden on the corner of Jalan Jiran 4: rubble, brick, white bars in two copper rails, bougainvillea
  settle(rise(166,0),()=>{const pts=[[162.9,5.9],[166.9,5.9],[169.1,8.0],[169.3,19.3]],cop=0xb06a4a;for(let i=1;i<4;i++){const [x,z]=pts[i-1],[X_,Z]=pts[i],r=run(x,z,X_,Z);for(const s of [1,-1]){const n=r.n.map(v=>v*s);poly('fieldstone',[1.1,1.07,1.0],n,r.p(0,-1.8,.14*s),r.p(r.len,-1.8,.14*s),r.p(r.len,.25,.10*s),r.p(0,.25,.10*s))}r.solid('brick',bk,0,r.len,.25,.72,-.07,.07);r.solid('brick',bk.map(v=>v*1.3),0,r.len,.72,.79,-.10,.10);for(const y of [.95,1.55])r.solid('iron',cop,0,r.len,y,y+.04,-.014,.014);for(let u=.06;u<r.len;u+=.10)beam('iron',0xe4e6e2,r.p(u,.80,0),r.p(u,1.72,0),.012,4);for(const y of [1.78,1.92])r.solid('iron',0xa9b2b8,0,r.len,y,y+.012,-.2,-.19);box('plaster',WHITE,X_-.11,-.5,Z-.11,X_+.11,2.0,Z+.11)}
    lay('grass',TURF,[[162.9,.27,5.9],[166.9,.27,5.9],[169.1,.27,8],[162.9,.27,8]]);lay('grass',TURF,[[162.9,.27,8],[169.1,.27,8],[169.3,.27,19.3],[162.9,.27,19.3]])
    const magenta=[0xb0288a,0xc23a9c,0x9a2278],q=facade(162.9,0,1,0);grille(q,11.9,1.3,1.3,1.3,0xd08a4a,2);grille(q,15.6,1.3,1.3,1.3,0xd08a4a,2);for(const [a,h] of [[14.0,3.8],[14.5,3.8],[15,3.8],[14.5,4.15]])for(let i=0;i<6;i++){const p=j=>q.at(a+.05*Math.cos(j*PI/3),h+.05*Math.sin(j*PI/3),.008);face('solid',0x3b332a,q.at(a,h,.008),p(i),p(i+1))}
    bush(168.0,7.6,2.3,.9,120,.9);petals(168,1.5,7.6,1.0,.95,.95,200,[0xd9622a,0xe07a35,0xd98a4a],.07);petals(167.2,1.2,6.1,.7,.6,.35,60,[0xd9622a,0xe07a35],.07);for(const [x,z,h,r] of [[166.2,8.9,3.0,1.3],[165.2,9.6,2.5,1.0]]){bush(x,z,h,r,130,.8);petals(x,h*.72,z,r*1.06,h*.38,r,300,magenta,.085)}petals(169.0,.6,8.0,.35,1.0,.5,70,[0xd9622a,0xe07a35],.07);for(let i=0;i<7;i++)bush(163.5+i*.5,6.5+.15*(i%2),.9,.33,26,1.05),petals(163.5+i*.5,.75,6.45,.3,.3,.3,7,[0xe07a9a,0xe8b0c0,0xd8567a],.05);roundTree(165.2,13.6,4.8,1.5,190,.95);roundTree(167.2,16.2,4.6,1.3,160,.85);settle(.25,()=>{box('solid',0x3f7a5a,164.0,0,16.5,164.7,1.3,17.2)})})
  verge(f,162.9,169.9,'grass',TURF,3.24,5.85)
  // rusty grating over the drain with the four glazed pots
  {const y=(x,z)=>gy(f,x,z);for(let i=0;i<21;i++){const x=163.0+i*.14;lay('solid',0x1d1b18,[[x,4.95],[x+.14,4.95],[x+.14,5.72],[x,5.72]].map(([a,b])=>[a,y(a,b)+.012,b]));lay('solid',0x6a3f34,[[x,4.95],[x+.05,4.95],[x+.05,5.72],[x,5.72]].map(([a,b])=>[a,y(a,b)+.03,b]))}for(const d of [4.93,5.3,5.68])lay('solid',0x6a3f34,[[163,d],[165.94,d],[165.94,d+.05],[163,d+.05]].map(([a,b])=>[a,y(a,b)+.034,b]))}
  for(const [u,c,r,h] of [[163.45,0xa8823e,.30,1.35],[164.15,0xa89a5a,.25,1.0],[164.8,0x8f9078,.24,1.05],[165.5,0x8a6a3e,.28,1.3]])grow(f,u,5.3,(x,z)=>{clay(x,z,r,0,c);for(let i=0;i<4;i++)beam('stucco',0x6d5b41,[x,r,z],[x+.2*Math.cos(i*1.7),r+h*.7,z+.2*Math.sin(i*1.7)],.014,4);leaves(x,r+h*.55,z,.36,h*.45,.34,80,.12,1.05);petals(x,r+h*.6,z,.36,h*.42,.34,16,[0xe8a0b8,0xe09a3a,0xd88ac0,0xd9622a],.05)})
  grow(f,169.1,4.6,(x,z)=>{clay(x,z,.28,0,0x8a5a40);beam('stucco',0x6d5b41,[x,.3,z],[x,1.0,z],.03,5);crown(x,1.4,z,.58,.70,.58,130,.14,1.0)})
}
function tan_(){return [1.10,.66,.50]}
// ---------------------------------------------------------------- the yellow house on its stone terrace, corner of Jalan Jiran 3
{
  const b=rise(66,0)+.78,C=[1.48,1.32,.84],rail=0xd6cbb4,brown=[1.05,.88,.78];base=b
  const g=(x,z)=>x>70||z<6.2?rise(x,Math.max(0,z>6?z:0)):rise(x,z)
  settle(b,()=>{
    const x=71.4,X=78.58,z=10.2,Z=19.2,E=3.1,T=5.1,m=14.7
    box('plaster',C,x,-3,z,X,E,Z);poly('plaster',C,[-1,0,0],[x,E,z],[x,E,Z],[x,T,m]);for(const [q,e] of [[z,-1],[Z,1]]){poly('tile',brown,UP,[x-.55,E-.15,q+e*.5],[X,E-.15,q+e*.5],[X,T,m],[x-.55,T,m]);beam('plaster',[1.35,1.05,.95],[x-.55,E-.18,q+e*.5],[x-.55,T-.03,m],.09,4);box('solid',0x5a4636,x-.55,E-.28,q+e*.5-.03,X,E-.12,q+e*.5+.03)}beam('solid',0x3f332b,[x-.55,T+.03,m],[X,T+.03,m],.08,6)
    for(const [p,q,r_,s_] of [[65.4,74.1,6,10.3],[77.1,78.58,6,10.3],[74.1,77.1,9.9,10.3]])lay('cement',SLAB,[[p,.0,r_],[q,.0,r_],[q,.0,s_],[p,.0,s_]])
    {const y=rise(75,0)+.262-b;lay('cement',OLD,[[74.1,y,5.8],[77.1,y,5.8],[77.1,0,9.95],[74.1,0,9.95]]);for(const q of [74.02,77.1])box('plaster',OLD,q,-1.2,6.0,q+.08,.06,9.95)};lay('grass',TURF,[[65.4,.0,10.3],[71.5,.0,10.3],[71.5,.0,19.6],[65.4,.0,19.6]])
    const e=facade(x,0,-1,0),s=facade(0,z,0,-1),n=facade(0,Z,0,1)
    for(const [a,w] of [[12,1.5],[15.1,1.3],[17.7,1.2]]){grille(e,-a,1.0,w,1.35,0x8a8d8a,2);win.push([x-.1,b+1.65,a,w,1.35,0,-1,1])}e.ac(-13.6,1.9)
    for(const [u,y] of [[14.4,3.9],[14.7,3.9],[15,3.9],[14.7,4.2]])for(let i=0;i<6;i++){const p=j=>e.at(-u+.05*Math.cos(j*PI/3),y+.05*Math.sin(j*PI/3),.008);face('solid',0x3b332a,e.at(-u,y,.008),p(i),p(i+1))}
    poly('tile',brown,UP,[x-1.25,2.45,10],[x-1.25,2.45,19.1],[x,2.95,19.1],[x,2.95,10]);poly('solid',0x4a3a30,[0,-1,0],[x-1.25,2.41,10],[x-1.25,2.41,19.1],[x,2.91,19.1],[x,2.91,10]);for(let a=10.3;a<19;a+=1.7)beam('iron',0x3a3a3a,[x-1.2,2.40,a],[x-.02,1.95,a],.018,4)
    grille(s,72.9,1,1.4,1.3,0x8a8d8a,2);grille(s,77.2,1,1.5,1.3,0x8a8d8a,2);s.rect('solid',0x3a2a20,75.1,0,1.2,2.15,0,.05);win.push([72.9,b+1.65,z-.1,1.4,1.3,2,-1,1],[77.2,b+1.65,z-.1,1.5,1.3,2,-1,1])
    box('plaster',WHITE,x-.2,2.55,7.3,X,2.82,10.3);for(const q of [71.5,74.9,78.3])box('plaster',C,q-.09,0,7.4,q+.09,2.6,7.58);poly('tile',brown,UP,[x-.4,2.5,6.9],[X,2.5,6.9],[X,2.95,8.1],[x-.4,2.95,8.1])
    for(const [a,w,y] of [[73.5,1.2,1.35],[76.6,1.2,1.2]])grille(n,-a,y,w,1.1,0x6a6c6a,2);n.ac(-75.1,1.9)
    lantern({P:(u,y,d)=>[d,y,u]},12.4,2.05,70.3,.16);lantern({P:(u,y,d)=>[d,y,u]},16.2,2.05,70.3,.16);{const q=facade(70.9,0,-1,0);q.rect('solid',0xb02a1e,-13.5,0,.6,1.25,0,.4);q.rect('solid',0x5a130e,-13.5,.55,.36,.42,.4,.405)}
    for(const [a,c] of [[67.3,8.2],[69.6,7.6]]){roundTree(a,c,3.5,1.35,170,.92,1.2);petals(a,2.4,c,1.3,1.0,1.3,16,[0xe0912a],.06)}rosette(66.4,.1,18.2,24,1.7,.15,[0x8a9a3a,0xa8a04a,0x6f8a35],.9,1.2);bush(67.2,16.5,1.6,.7,60,.9);beam('solid',0x2a5cab,[70.6,0,18.5],[70.6,.9,18.5],.28,10)
    washing({P:(u,y,d)=>[u,y,d]},73.0,75.2,1.55,6.4,9)
  })
  // retaining wall, its foot on the falling road: dark rubble, a paler course on top, cream ledge and railing
  const pts=[[73.6,5.75],[67.0,5.75],[65.6,6.5],[65.3,8.0],[65.3,18.6],[65.9,19.45],[79.0,19.45]]
  for(let i=1;i<pts.length;i++){const [x,z]=pts[i-1],[X,Z]=pts[i],len=Math.hypot(X-x,Z-z),n=Math.max(1,Math.round(len/2.2)),out=i===1?[0,0,-1]:i===6?[0,0,1]:[-1,0,i===2||i===3?-.6:i===5?.6:0];for(let j=0;j<n;j++){const a=[x+(X-x)*j/n,z+(Z-z)*j/n],c=[x+(X-x)*(j+1)/n,z+(Z-z)*(j+1)/n],ya=rise(...a)-.3,yc=rise(...c)-.3,o=(p,y,d)=>[p[0]+out[0]*d,y,p[1]+out[2]*d];poly('fieldstone',[1.0,.95,.86],out,o(a,ya,.16),o(c,yc,.16),o(c,b-.52,.06),o(a,b-.52,.06));poly('fieldstone',[1.25,1.27,1.28],out,o(a,b-.52,.05),o(c,b-.52,.05),o(c,b+.02,.02),o(a,b+.02,.02))}
    settle(b,()=>{const r=run(x,z,X,Z);r.solid('plaster',[1.35,1.22,.98],0,r.len,.0,.10,-.16,.16);for(const y of [.30,.82])r.solid('iron',rail,0,r.len,y,y+.04,-.02,.02);for(let u=.08;u<r.len;u+=.16)beam('iron',rail,r.p(u,.1,0),r.p(u,1.0,0),.014,4)})}
  for(let i=1;i<pts.length;i++)for(let j=0,[x,z]=pts[i-1],[X,Z]=pts[i],m=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/2));j<m;j++){const q=run(x+(X-x)*j/m,z+(Z-z)*j/m,x+(X-x)*(j+1)/m,z+(Z-z)*(j+1)/m);q.solid('solid',0x57534a,-.07,q.len+.07,rise(...q.p(q.len/2,0,0).filter((_,k)=>k!==1))-.4,b,-.03,.03)}
  settle(rise(75,0),()=>{const f=N6;for(const [a,c] of [[73.5,74.1],[77.1,77.7]]){bx(f,'fieldstone',[1.15,1.13,1.08],a,-.4,5.65,c,1.7,6.15);bx(f,'plaster',OLD,a-.05,1.7,5.6,c+.05,1.78,6.2)}gate(f,74.12,77.08,{c:0x8a4a30,h:1.45,low:1});bx(f,'fieldstone',[1.1,1.08,1.02],77.7,-.5,5.75,78.58,.8,5.95)})
  N6.ramps.push({a:74.1,b:77.1,y:rise(75,0)+.262});verge(N6,63.75,73.4,'grass',TURF,3.24,6.0);verge(N6,73.4,77.6,'cement',OLD);verge(N6,77.6,78.58,'grass',TURF)
  sheet('grass',TURF,63.68,5.9,65.5,20.0,(x,z)=>rise(x,z)+.02,1.9)
  grow(N6,78.2,4.6,(x,z)=>{bush(x,z,2.1,1.0,150,.85);rosette(x+1.2,1.5,z+.8,20,1.5,.14,[0xa8a04a,0x8a9a3a],.9,1.1)})
}
// ---------------------------------------------------------------- JALAN JIRAN 3, EAST SIDE, from House 1375 up to Jalan Jiran 6
{
  const f=E3,bl=0x1f2124
  const o=(q)=>({pw:WHITE,...q})
  // white house: blank wall, black louvred gate, moulded fascia, a storey behind
  house(f,33.42,40.0,o({roof:DARK,p:{t:'slab',d:5.9,th:.45,c:WHITE,posts:[.25,3.3,6.3],pw:.14,lip:WHITE,lid:'plaster'},win:[[1.9,1,1.9,1.35,0x2b2a28,3]],door:[4.6],in_:(u,H)=>{bx(f,'sheet',[.36,.24,.20],u(3.5),2.05,6.15,u(6.2),2.6,6.2);const a=u(.2),c=u(6.4);bx(f,'plaster',WHITE,a,2.9,11.5,c,5.6,17.5);for(const s of [0,1])pg(f,'plaster',WHITE,[s?1:-1,0,0],[s?c:a,5.55,11.5],[s?c:a,5.55,17.5],[s?c:a,6.9,14.5]);for(const [p,q] of [[11.1,14.5],[17.9,14.5]])pg(f,'tile',DARK,UP,[a-.4,5.4,p],[c+.4,5.4,p],[c+.4,6.95,q],[a-.4,6.95,q]);glass(f,11.5,u(2),3.9,1.4,1.1,0xe2e0d8,2);glass(f,11.5,u(4.7),3.9,1.4,1.1,0xe2e0d8,2);const [x,,z]=f.P(u(1),0,14.5);aerial(x,6.9,z,1.5)},
    fence:[P_(.3,WHITE,{h:1.5}),G_(2.7,bl,{h:1.4,slat:.075,fill:.6,r:.01}),P_(.3,WHITE,{h:1.5}),W_(0,WHITE,1.5)],v:[[0,3.4,'cement',[.96,.93,.84]],[3.4,6.58,'cement',OLD]],out_:u=>{potRow(f,u(3.6),u(6.4),4.3,7,.2);grow(f,u(4.6),4.7,(x,z)=>feather(x,z,2.6,9,[.1,.1]));bin(f,u(3.1),3.95,0x3f8068)}}))
  // hipped porch on columns, red altar, black and gold gate between white globes
  house(f,26.8,33.42,o({roof:DARK,p:{t:'slab',d:6.3,th:.55,top:3.05,c:WHITE,posts:[.5,3.3,6.1],round:.13},win:[[1.9,1,1.5,1.3]],door:[4.2,0x5a2018,1.8],in_:(u,H)=>{hipPorch(f,u(.3),u(6.3),6.3,H,3.05,1.35,DARK);const [x,,z]=f.P(u(5.7),0,5.75);settle(0,()=>{box('solid',0xb3241a,x-.22,.2,z-.22,x+.22,1.35,z+.22);box('solid',0xd8a43c,x-.15,.9,z-.235,x+.15,1.2,z+.235);box('solid',0xb3241a,x-.34,1.35,z-.34,x+.34,1.42,z+.34);beam('solid',0xb3241a,[x,1.42,z],[x,1.68,z],.26,4)})},
    fence:[P_(.55,WHITE,{h:1.5,ball:.15,ballc:0xf4f3ec}),G_(3.2,0x1f3a33,{t:'arch',e:.45,h:1.35,low:1,rim:.17,top:0xc9a24a,m:[.62],band:[[.64,.15,0xc9a24a]]}),P_(.6,WHITE,{h:1.5,ball:.15,ballc:0xf4f3ec}),W_(0,WHITE,.35,{rail:bar(0xe2e5e6,1.3,{s:.10})})],v:[[0,3.9,'squares',[.62,.78,.68],4.2],[0,3.9,'cement',[.96,.93,.84],3.26,4.22],[3.9,6.62,'paver',[.9,.62,.52]]],out_:u=>{bin(f,u(4.3),4.5,0x6f9a98);bin(f,u(4.0),3.95,0x6f9a98);grow(f,u(5.2),4.0,(x,z)=>beam('solid',0x202226,[x,0,z],[x,.6,z],.2,10));potRow(f,u(4.6),u(6.3),4.7,4)}}))
  // yellow fascia, grey slatted gate
  house(f,20.2,26.8,o({roof:DARK,w:[1.2,1.02,1.0],p:{t:'slab',d:6.0,c:[1.5,1.34,.40],th:.32,posts:[.2,6.4],lip:WHITE,lid:'plaster',old:3},win:[[2,1,1.8,1.35,0x2b2a28,3]],door:[4.4],in_:(u,H)=>{altar(f,u(1.0),1.2,H-.05);potRow(f,u(3.8),u(6),5.8,3)},fence:[W_(1.5,WHITE,.8,{rail:bar(0xb9bcbc,1.3)}),P_(.55,WHITE,{h:1.5,slot:1.0}),G_(3.3,0x7f868a,{n:3,h:1.4,slat:.16,fill:.74}),P_(0,WHITE,{h:1.5})],v:[[0,2.1,'grass',TURF],[2.1,6.6,'squares',[.95,.86,.78],4.3],[2.1,6.6,'cement',[.96,.93,.84],3.26,4.32]],
    out_:u=>{grow(f,u(1.1),4.35,(x,z)=>{beam('stucco',0x6a5a48,[x,-.1,z],[x,4.6,z],.07,6);for(let i=0;i<6;i++){const y=1.5+i*.58,r=1.55-.2*i;for(let j=0;j<5;j++){const a=j*1.257+i*.6;beam('stucco',0x6a5a48,[x,y-.1,z],[x+Math.cos(a)*r,y+.05,z+Math.sin(a)*r],.014,4);dyed([1.35,1.12,.9],()=>leaves(x+Math.cos(a)*r*.62,y+.07,z+Math.sin(a)*r*.62,r*.42,.07,r*.36,22,.13,1.15))}}for(let i=0;i<7;i++){const a=i*.9;box('brick',RED.map(v=>v*.4),x+.75*Math.cos(a)-.1,0,z+.75*Math.sin(a)-.06,x+.75*Math.cos(a)+.1,.14,z+.75*Math.sin(a)+.06)}bush(x+.2,z-.4,.8,.4,40,.9)});bin(f,u(2.3),3.85,0x3f7a4c)}}))
  // cream house: maroon awning on blue posts, white gate that dips to the middle
  house(f,13.55,20.2,o({roof:DARK,w:[1.36,1.16,.84],p:{t:'arch',a:[[.5,3.0,2.35,.6],[3.5,6.1,2.35,.6]],c:WHITE,d:6.9},win:[[1.7,1,1.5,1.3]],door:[4.7,0x2c2a28],in_:u=>{tileAwning(f,u(.1),u(6.5),5.6,7.1,2.5,3.0,[1.9,.5,.48]);for(const a of [.2,3.3,6.4])rod(f,'iron',0x3f6f96,[u(a),.1,5.7],[u(a),2.5,5.7],.05,7);bx(f,'solid',0xb3261c,u(1.3),1.05,4.98,u(1.55),1.28,5.1)},fence:[P_(.5,CREAM,{h:1.5}),G_(3.2,0xe6e7e4,{t:'dip',e:-.36,h:1.3,spike:.06,s:.13,m:[.75]}),P_(.55,CREAM,{h:1.5,slot:1.05}),W_(0,CREAM,.72,{rail:bar(0xe6e7e4,1.4)})],v:[[0,4,'squares',[1.25,.76,.5],4.5],[0,4,'road',PATCH,3.26,4.52],[4,6.65,'cement',OLD]],out_:u=>{bin(f,u(5.9),3.9,0x3f7f58);for(let i=0;i<9;i++)grow(f,u(4.1)+i*.28,4.85,(x,z)=>box('brick',RED.map(v=>v*.4),x-.06,0,z-.1,x+.07,.14,z+.1))}}))
  // 1388 on the corner: its front, the long awning and the brown double gate look on Jalan Jiran 3, the slatted gate opens to Jalan Jiran 6
  const W=WHITE,F=rise(60.4,11.9)+.20,KERB=[.92,.90,.82];base=F-.2;f.ramps.push({a:10.62,b:13.12,y:F-.01})
  settle(base,()=>{
    const gable=(x,X,z,Z,E,T,over)=>{const m=(x+X)/2;box('plaster',W,x,-2.4,z,X,E,Z);for(const [q,s] of [[z,-1],[Z,1]])poly('plaster',W,[0,0,s],[x,E,q],[X,E,q],[m,T,q]);for(const [e,s] of [[X,1],[x,-1]]){const o=e+s*.42,y=E-.42*(T-E)/((X-x)/2);poly('tile',DARK,UP,[o,y,z-over],[o,y,Z],[m,T,Z],[m,T,z-over]);poly('plaster',[.86,.84,.80],[0,-1,0],[o,y-.05,z-over],[o,y-.05,Z],[m,T-.05,Z],[m,T-.05,z-over]);beam('solid',0x8a5238,[o,y-.07,z-over],[m,T-.05,z-over],.10,4);box('solid',0x7a4a34,Math.min(o,o-s*.05),y-.20,z-over,Math.max(o,o-s*.05),y+.01,Z)}beam('solid',0x3f332b,[m,T+.04,z-over],[m,T+.04,Z],.09,6)}
    gable(45.7,51.3,8.15,13.5,2.98,4.85,.5);gable(41.72,45.7,8.5,13.5,2.72,3.95,.42)
    lay('cement',SLAB,[[41.7,.2,6.9],[55.32,.2,6.9],[55.32,.2,13.55],[41.7,.2,13.55]]);lay('cement',OLD,[[34.4,.2,5.4],[54.6,.2,5.4],[55.32,.2,6.9],[34.4,.2,6.9]]);lay('grass',TURF,[[41.9,.215,5.5],[48.6,.215,5.5],[48.6,.215,6.5],[41.9,.215,6.5]])
    // gable side: two condensers, white window under the maroon awning, side door, steel tank
    const s=facade(0,8.15,0,-1),r2=facade(0,8.5,0,-1),e=facade(51.3,0,1,0),dots=(q,c,y)=>{for(const [a,h] of [[0,.2],[-.3,0],[0,0],[.3,0],[0,-.25]])for(let i=0;i<6;i++){const p=j=>q.at(c+a+.05*Math.cos(j*PI/3),y+h+.05*Math.sin(j*PI/3),.008);face('solid',0x3b332a,q.at(c+a,y+h,.008),p(i),p(i+1))}}
    dots(s,48.5,3.75);s.ac(50.5,1.95);s.ac(49.5,1.95);grille(s,48.05,1.15,1.15,1.2,0xe9e9e4,2,0xb9b9b4);win.push([48.05,base+1.75,8.05,1.15,1.2,2,-1,1]);s.rect('solid',0x2a1f1a,46.5,.2,.9,2.1,0,.05);for(let j=-2;j<=2;j++)s.rail(0x17130f,46.5+j*.18,.22,.02,2.06,.06,.015);r2.ac(44.6,1.85)
    for(let i=0;i<5;i++){const a=i*PI/10,c=(i+1)*PI/10,q=t=>[2.28+.42*Math.cos(t),8.15-.85*Math.sin(t)],[y,z]=q(a),[Y,Z]=q(c);for(const v of [1,-1])poly('sheet',v>0?[1.7,.44,.40]:[1.0,.26,.24],[0,v,-v*.6],[45.7,y-(v<0?.015:0),z],[48.9,y-(v<0?.015:0),z],[48.9,Y-(v<0?.015:0),Z],[45.7,Y-(v<0?.015:0),Z])}
    settle(0,()=>tank(44.0,.75,7.55,.48,1.2))
    for(let i=0;i<4;i++){const x=42.4+i*1.35;clay(x,6.05,.2,0,0x6b4a34,.2);beam('stucco',0x6d5b41,[x,.4,6.05],[x+.1,.85,6.05],.03,5);for(const [a,b] of [[-.16,.82],[.2,.95],[.04,1.12]])leaves(x+a,b,6.05,.2,.08,.18,16,.10,1.0)}
    // front on Jalan Jiran 3
    grille(e,-9.35,.95,1.9,1.4,0x3a3a38,3,0x3a3a38);win.push([51.4,base+1.65,9.35,1.9,1.4,0,1,1]);e.rect('solid',0x191310,-11.2,.2,1.95,2.15,0,.05);for(let j=-5;j<=5;j++)e.rail(0x332420,-11.2+j*.17,.22,.03,2.1,.06,.02);for(const y of [.95,1.6,2.28])e.rail(0x332420,-11.2,y,1.9,.03,.06,.02);win.push([51.42,base+1.4,11.2,1.7,1.7,0,1,1]);box('solid',0x24302a,51.3,2.0,10.0,51.33,2.16,10.22)
    for(const q of [-1,1])poly('breeze',[1.2,1.17,1.05],[0,0,q],[51.3,.2,12.55+q*.03],[53.3,.2,12.55+q*.03],[53.3,2.62,12.55+q*.03],[51.3,2.62,12.55+q*.03]);box('plaster',W,53.25,.2,12.45,53.5,2.75,12.65);for(let i=0;i<3;i++)box('solid',[0xa8322a,0x8f5a34,0xb0453a][i],51.5,.2+i*.3,11.95+.03*i,52.3,.48+i*.3,12.4)
    // the awning: light sheets, a pale blue-grey gutter all along the road, brown posts and one grey post outside the wall
    const A=[51.0,2.98,13.5],B=[51.0,2.98,7.6],C=[55.42,2.66,6.25],D=[55.42,2.66,13.5];poly('sheet',[.92,.96,.98],UP,A,B,C,D);poly('sheet',[.30,.27,.25],[0,-1,0],...[A,B,C,D].map(([x,y,z])=>[x,y-.05,z]));box('solid',0x8e9db0,55.40,2.55,6.2,55.50,2.74,13.5);for(let z=7;z<13.4;z+=.72)box('solid',0x3c444d,55.498,2.57,z,55.506,2.72,z+.03);beam('solid',0x8e9db0,[55.42,2.64,6.25],[51.0,2.93,7.6],.05,4)
    for(const z of [13.3,10.9,8.5])box('iron',0x3b2620,54.86,.2,z-.045,54.95,2.62,z+.045);for(let i=0;i<5;i++)beam('iron',0x3b2620,[51.2,2.90,8+i*1.3],[55.4,2.60,8+i*1.3],.03,4);beam('iron',0x3b2620,[54.9,2.58,6.6],[54.9,2.58,13.4],.035,4);beam('iron',0x9fb0be,[55.5,-.5,6.35],[55.46,2.62,6.35],.05,8)
    // the white wall with its cap, blackened at the foot
    const wl=(p,q,y=1.72)=>{const r=run(...p,...q);r.solid('plaster',W,0,r.len,-2.2,y,-.08,.08);r.solid('plaster',tint(W,1.05),0,r.len,y,y+.07,-.12,.12)};wl([55.3,10.5],[55.3,6.55]);wl([55.3,6.55],[54.5,5.5]);wl([34.5,5.35],[49.25,5.35])
    for(const [x,z] of [[55.3,10.5],[55.3,13.33],[54.38,5.42],[49.2,5.35]]){box('plaster',W,x-.18,-1.4,z-.18,x+.18,1.76,z+.18);box('plaster',tint(W,1.05),x-.23,1.76,z-.23,x+.23,1.84,z+.23)}
    box('solid',0x2a2a27,55.375,.98,9.9,55.40,1.03,10.2);box('solid',0xe6e6df,55.375,1.03,9.86,55.43,1.05,10.24);box('solid',0xc9a44a,55.47,1.25,10.42,55.49,1.33,10.5)
    // slatted gate to Jalan Jiran 6, four leaves, its rail flush in the paving
    for(let i=0;i<4;i++){const a=49.4+i*1.2,c=a+1.17;for(const u of [a,c-.07])box('iron',0x1f1a19,u,.24,5.3,u+.07,1.66,5.38);for(const y of [.24,1.6])box('iron',0x1f1a19,a,y,5.3,c,y+.06,5.38);for(let y=.33;y<1.58;y+=.115)box('stucco',[.62,.37,.29],a+.07,y,5.32,c-.07,y+.10,5.36)}
    washing({P:(u,y,d)=>[u,y,d]},35.2,38.6,1.6,7.2,10)
  })
  settle(base,()=>{gate(f,10.68,13.15,{c:0x33201a,y:.235,h:1.66,panel:1.12,pc:[.34,.20,.15],m:[1.12],s:.115,r:.011});for(let i=0;i<26;i++){const u=10.78+i*.0925;if(Math.abs(u-11.915)>.06)bx(f,'solid',pick([0x2a1712,0x3a211a,0x1f1210]),u,.30,5.108,u+.02,1.10,5.113)}})
  settle(2.98+base,()=>{acs(f,7.6,0,11.6,12.5)});plate(f,13.0,base+3.55,8.2,.45,0xd6d6d0);{const x=48.5;beam('chrome',0xc9cac4,[x,base+4.75,12.9],[x,base+5.05,12.9],.14,9);ball(x,base+5.13,12.9,.2,0xd2d3cc,'chrome');aerial(50.2,base+3.2,13.0,2.1)}
  // brick paving all round the corner with a pale kerb, no grass in between
  const g={...N6,G:5.3,ramps:[{a:49.4,b:54.2,y:F-.01}]},PV=[.74,.71,.66];verge(g,48.4,55.4,'paver',PV,3.28,5.42);verge(g,34.1,48.4,'grass',TURF,3.24,5.35);verge(f,5.0,10.4,'paver',PV,3.28,5.14);verge(f,10.4,13.56,'paver',PV,3.28,5.14)
  {const r=1.7,c=[55.4,5.0],y=(x,z)=>Math.max(rise(x,z)+.0,gy(g,Math.min(55.4,x),z<5?z:5)),p=(j,q)=>{const a=j*PI/16;return [c[0]+q*Math.sin(a),c[1]-q*Math.cos(a)]},h=(x,z)=>{const d=Math.hypot(x-c[0],z-c[1]);return rise(x,z)+.20*Math.max(0,1-d/r)};for(let j=0;j<8;j++){for(const [q,Q] of [[0,.85],[.85,1.72]]){const v=[p(j,q),p(j+1,q),p(j+1,Q),p(j,Q)];lay('paver',PV,v.map(([x,z])=>[x,h(x,z)+.004,z]))}const k_=[p(j,1.58),p(j+1,1.58),p(j+1,1.74),p(j,1.74)];lay('cement',KERB,k_.map(([x,z])=>[x,rise(x,z)+.045,z]))
    lay('road',TAR,[p(j,1.72),p(j+1,1.72),[57.14,3.26]].map(([x,z])=>[x,rise(x,z)+.006,z]))}}
  for(let x=48.4;x<55.4;x+=1.4)lay('cement',KERB,[[x,3.26],[x+1.4,3.26],[x+1.4,3.42],[x,3.42]].map(([a,b])=>[a,rise(a,b)+.045,b]));for(let z=5;z<13.5;z+=1.42)lay('cement',KERB,[[57.14,z],[56.98,z],[56.98,z+1.42],[57.14,z+1.42]].map(([a,b])=>[a,rise(a,b)+.045,b]))
  settle(rise(48.3,0),()=>box('cement',OLD,48.22,-.2,3.5,48.42,.42,5.3))
  // drain and rubble along the foot of the wall, then grass, red-stemmed palms and the bin
  for(let x=34.4;x<48.2;x+=2){const X=Math.min(48.2,x+2);poly('fieldstone',[.9,.87,.80],[0,0,-1],[x,rise(x,0)-.3,5.02],[X,rise(X,0)-.3,5.02],[X,rise(X,0)+.42,5.25],[x,rise(x,0)+.42,5.25]);lay('solid',0x1f1f1b,[[x,4.72],[X,4.72],[X,5.04],[x,5.04]].map(([a,b])=>[a,gy(g,a,b)+.012,b]));for(const d of [4.60,5.02])lay('cement',OLD,[[x,d],[X,d],[X,d+.12],[x,d+.12]].map(([a,b])=>[a,gy(g,a,b)+.03,b]))}
  grow(g,46.6,4.05,(x,z)=>{waxPalm(x,z,6,2.6);for(let i=0;i<9;i++){const a=i*.7;box('cement',pick([0x8f8a7d,0x777266]),x+.72*Math.cos(a)-.09,-.03,z+.5*Math.sin(a)-.07,x+.72*Math.cos(a)+.09,.10,z+.5*Math.sin(a)+.07)}rosette(x+1.0,.05,z,22,.6,.05,[0xa8a03a,0x8ab04a],1.0,1.1)});bin(g,47.7,3.9,0x9fb5bc)
  grow(g,37.6,4.3,(x,z)=>{dracaena(x,z,[[0,0,1.7],[.35,.1,1.2],[-.3,.1,1.0]]);rosette(x,.35,z,40,.95,.06,[0x5d8a35,0x7fa03a,0x9ab04a],1.1,1.1)});grow(g,42.2,4.2,(x,z)=>bush(x,z,.9,.6,60,.9))
  // stay wires of the pole, anchored in the paving
  for(const [x,z] of [[55.0,4.3],[54.5,4.55]])beam('solid',0x4a4640,[56.3,rise(56.3,7.2)+6.3,7.2],[x,rise(x,z)+.1,z],.012,4)
}
// ---------------------------------------------------------------- JALAN JIRAN 3, WEST SIDE: 1332 between the alley and Jalan Jiran 5
{
  const b=rise(64,25.5)+.05,W=[1.22,1.25,1.30],pg_=[.78,.79,.80];base=b
  settle(b,()=>{
    const x=69.6,X=76.3,z=23.25,Z=28.3,E=2.95,T=4.55,m=25.8
    box('plaster',W,x,-1,z,X,E,Z);poly('plaster',W,[-1,0,0],[x,E,z],[x,E,Z],[x,T,m]);for(const [q,e] of [[z,-1],[Z,1]]){poly('tile',DARK,UP,[x-.5,E-.13,q+e*.4],[X,E-.13,q+e*.4],[X,T,m],[x-.5,T,m]);beam('solid',0x4f3a2e,[x-.5,E-.15,q+e*.4],[x-.5,T-.02,m],.09,4);box('solid',0x4f3a2e,x-.5,E-.26,q+e*.4-.03,X,E-.1,q+e*.4+.03)}beam('solid',0x3f332b,[x-.5,T+.03,m],[X,T+.03,m],.08,6)
    const e=facade(x,0,-1,0),n=facade(0,Z,0,1),s=facade(0,z,0,-1);for(const a of [-25.0,-25.9,-26.8]){settle(0,()=>e.ac(a,3.0))}grille(e,-24.1,1,1.1,1.1,0xe9e9e4,3,0xe9e9e4);e.rect('solid',0x3a2620,-26.0,0,1.5,2.15,0,.06);grille(e,-27.6,.3,1.0,1.9,0xe9e9e4,2);win.push([x-.1,b+1.55,24.1,1.1,1.1,0,-1,1],[x-.1,b+1.3,27.6,1,1.9,0,-1,1]);grille(s,72,1.3,1.1,.9,0xe9e9e4,2);s.rect('solid',0x4c5a55,74.4,.3,.9,2.0,0,.04);grille(n,-72,1,1.6,1.25,0xe2e0d8,2);win.push([72,b+1.62,Z+.1,1.6,1.25,2,1,1])
    lay('squares',[.62,.63,.64],[[65.6,.06,23.1],[69.6,.06,23.1],[69.6,.06,28.8],[65.6,.06,28.8]]);box('plaster',pg_,66.6,2.45,23.6,69.7,2.70,28.5);box('plaster',W,66.5,2.70,23.5,69.7,2.78,28.6);for(const a of [24.0,28.2])box('plaster',pg_,66.75,.05,a-.15,67.05,2.46,a+.15)
    const wall_=(x0,z0,x1,z1,h=1.5)=>{const r=run(x0,z0,x1,z1);r.solid('plaster',W,0,r.len,-1.4,h,-.07,.07)};wall_(65.5,22.98,65.5,24.6);wall_(65.5,28.1,65.5,28.9);wall_(65.5,28.9,76.3,28.55);wall_(76.3,22.98,65.5,22.98)
    for(const [a,c] of [[65.5,22.98],[65.5,24.7],[65.5,28.0],[65.5,28.9],[70.2,22.98]]){box('plaster',pg_,a-.2,-1,c-.2,a+.2,1.66,c+.2);box('plaster',WHITE,a-.25,1.66,c-.25,a+.25,1.74,c+.25)}for(const c of [24.7,28.0]){box('solid',0x3c3a35,65.35,1.74,c-.15,65.65,1.79,c+.15);box('solid',0xd9d2b8,65.4,1.79,c-.1,65.6,1.98,c+.1);beam('solid',0x3c3a35,[65.5,1.98,c],[65.5,2.12,c],.18,4)}
    for(const [a,c] of [[24.95,26.33],[26.37,27.75]]){for(const q of [a,c-.06])box('iron',0x3a2420,65.44,.08,q,65.56,1.55,q+.06);for(let y=.12;y<1.5;y+=.115)box('iron',0x4a2c26,65.47,y,a,65.53,y+.085,c)}
    leaves(65.45,1.5,23.9,.18,.22,.7,44,.12,1.1);leaves(65.4,1.2,23.6,.1,.35,.4,24,.11,1.0)
    // the big bushy tree at the corner of Jalan Jiran 5
    settle(-.25,()=>{beam('stucco',0x5b4a38,[67.6,0,28.6],[67.5,2.2,28.5],.12,7);for(const [p,q,y,r] of [[0,0,3.3,1.3],[-.9,.25,2.6,1.0],[1.0,.1,2.8,1.05],[.2,-.5,3.6,1.0],[-.2,.1,4.4,.85],[.7,.2,4.1,.7]])crown(67.5+p,y,28.5+q,r,r*.8,r*.8,105,.22,.72)})
  })
  const cuts=[23,24.2,24.7,25.8,26.9,27.9,28.4,28.95];for(let i=1;i<cuts.length;i++){const z=cuts[i-1],Z=cuts[i];lay(z>24.1&&z<28.3?'cement':'grass',z>24.1&&z<28.3?OLD:TURF,[[63.68,z],[65.52,z],[65.52,Z],[63.68,Z]].map(([a,c])=>{const s=Math.max(0,(a-63.68)/1.84),w=Math.max(0,Math.min(1,(c-24.2)/.5,(28.4-c)/.5)),h=rise(63.7,c)+.02+s*.06;return [a,h+(rise(63.7,c)+.02+s*(b+.065-rise(63.7,c)-.02)-h)*w,c]}))}
  poly('fieldstone',[1.1,1.08,1.02],[-1,0,0],[65.36,rise(64,28)-.4,28.15],[65.36,rise(64,29)-.4,29.0],[65.40,b+.25,29.0],[65.40,b+.25,28.15])
  settle(rise(64,24),()=>{beam('solid',0xd9d8d0,[64.3,0,24.4],[64.3,.38,24.4],.15,10)})
}
// ---------------------------------------------------------------- JALAN JIRAN 5, SOUTH SIDE, from the plot after 1332 to 1319
const mansard=(f,a,b,d,c,y=2.5,Y=3.22)=>{pg(f,'tile',c,UP,[a,y,d-.38],[b,y,d-.38],[b,Y,d+.32],[a,Y,d+.32]);pg(f,'solid',tint(c,.25),[0,-1,0],[a,y-.02,d-.38],[b,y-.02,d-.38],[b,y-.02,d],[a,y-.02,d]);bx(f,'solid',tint(c,.3),a,y-.09,d-.40,b,y+.01,d-.34);bx(f,'plaster',WHITE,a,Y-.04,d+.28,b,Y+.05,d+.5)}
const striped=(f,a,b,y,d,D,c,e)=>{const n=Math.round((b-a)/.3);for(let i=0;i<n;i++){const u=a+(b-a)*i/n,U=a+(b-a)*(i+1)/n,k=i%2?e:c;for(const s of [1,-1])pg(f,'solid',k,[0,s,0],[u,y-(s<0?.012:0),d],[U,y-(s<0?.012:0),d],[U,y+.42-(s<0?.012:0),D],[u,y+.42-(s<0?.012:0),D]);pg(f,'solid',k,[0,0,-1],[u,y,d],[U,y,d],[U,y-.15,d],[u,y-.15,d])}}
const LX=i=>76.3+6.62*i,NX=i=>77.35+6.565*i
{
  const f=S5,brk=RED.map(v=>v*.42),beige=[1.30,1.10,.80],pink=[1.5,1.06,1.02],peach=[1.48,1.18,.92],s=(i,o)=>({rear:i+1,ph:1.15,...o}),o=(i,q)=>house(f,LX(i),LX(i+1),s(i,q))
  o(0,{w:CREAM,p:{t:'slab',old:6,c:WORN,posts:[.3,6.3]},win:[[2,1,1.7,1.3]],door:[4.9],brz:[[2.9,4.2,.4,2.5,[.9,.88,.82]]],in_:u=>{scallop(f,u(.1),u(4.4),2.42,3.55,4.2,0xe9e5d8,0xd9d4c4);washing(f,u(.6),u(2.6),1.55,3.85,9);const [x,,z]=f.P(u(1),0,7.2);aerial(x,4.2,z,1.7);for(let i=0;i<6;i++)pg(f,'solid',0x4f7a34,[0,0,-1],[u(.3+i*.55),.95,f.G-.1],[u(.7+i*.55),.95,f.G-.1],[u(.6+i*.55),1.2+.1*(i%2),f.G-.12])},
    fence:[W_(3.6,beige,.9,{rail:bar(0x39413f,1.45,{s:.16})}),P_(.35,beige,{h:1.55}),G_(0,0x4a3a2e,{h:1.4,m:[.7]}),P_(.3,beige,{h:1.5})],v:[[0,3.7,'grass',TURF],[3.7,6.62,'cement',OLD]],out_:u=>{bin(f,u(.7),3.15,0x3f7a5c);litter(f,u(0),u(3.5),2.9,3.4,16)}})
  o(1,{w:YELLOW,p:{t:'slab',c:[1.5,1.34,.62],th:.34,posts:[.3,6.2],pc:YELLOW,round:.1,old:3},win:[[1.9,1,1.5,1.3,0x2b2a28]],door:[3.6],brz:[[4.5,6.2,.4,2.5,[1.15,1.12,1.0]]],in_:u=>{potRow(f,u(4.6),u(6.1),4.6,3)},fence:[P_(.3,beige,{h:1.5}),G_(0,0x6e2c30,{h:1.45,m:[.55,.95],band:[[.98,.17,0xc9a24a]],s:.12}),P_(.4,beige,{h:1.55}),W_(.7,beige,.7)],v:[[0,6.0,'cement',SLAB],[6.0,6.62,'grass',TURF]]})
  o(2,{w:[1.36,1.14,.86],p:{t:'arch',a:[[.4,3.1,2.3,.35],[3.5,6.2,2.3,.35]],c:CREAM,old:3},win:[[1.8,1,1.6,1.3,0x2b2a28]],door:[4.9],dish:[2],fence:[W_(1.5,brk,.62,{id:'brick',cap:1,rail:bar(0xa8452c,1.35)}),P_(.55,brk,{id:'brick',h:1.5,cap:{id:'brick',c:brk}}),G_(0,0xc08a3e,{h:1.4,m:[.78,.95],band:[[.80,.14,0xc08a3e]],s:.115}),P_(.55,brk,{id:'brick',h:1.5,cap:{id:'brick',c:brk}})],v:[[0,2,'grass',TURF],[2,6.62,'cement',OLD]],out_:u=>{grow(f,u(1.3),3.0,(x,z)=>beam('solid',0xe4e2da,[x,0,z],[x,.4,z],.16,10))}})
  o(3,{w:peach,roof:[1.9,.86,.72],p:ARCH(.5,5.9,.55,peach),win:[[2,1,2.0,1.3,0x3a2a24,3]],door:[4.9],dish:[1.1],fence:[P_(.35,[1.5,1.15,1.05],{h:1.45}),G_(3.2,0xe6e2d6,{h:1.35,slat:.11,fill:.7,m:[.8]}),P_(.35,[1.5,1.15,1.05],{h:1.45}),W_(0,[1.5,1.15,1.05],.95,{rail:bar(0xe6e2d6,1.35)})],v:[[0,4,'squares',[1.5,.62,.46]],[4,6.62,'grass',TURF]],out_:u=>{for(const [a,h] of [[5.2,4.2],[6.9,4.0]])grow(f,u(a),2.95,(x,z)=>roundTree(x,z,h,1.25,190,.95,1.5))}})
  o(4,{w:peach,roof:[2.0,.84,.70],p:{t:'arch',a:[[.4,6.1,2.3,.8]],c:peach,old:2},win:[[2.2,1,2.0,1.3,0x2b2a28,3]],door:[5.1,0x5a1f1a],fence:[W_(3.4,[1.4,1.22,1.12],.66,{bal:.5}),P_(.3,peach,{h:1.4}),W_(0,[1.4,1.22,1.12],.66,{bal:.5})],v:[[0,4.5,'grass',TURF],[4.5,6.62,'road',PATCH]],out_:u=>{grow(f,u(1.2),3.0,(x,z)=>{feather(x,z,2.6,11,[.1,.1]);rosette(x+1.2,.1,z+.1,44,.7,.03,[0x6f9a3a,0x8ab04a],1.0,1.1)});potRow(f,u(2.9),u(5.5),3.2,4)}})
  o(5,{w:[1.10,1.09,1.02],p:{t:'slab',old:9,c:WORN,posts:[.2,2.9,6.4],pw:.07},win:[[1.7,1,2.3,1.35,0x7f6a50,4]],door:[4.6,0x3c3a30,1.6],ac:[1],fence:[W_(3.0,OLD,.35,{rail:bar(0x5c8f86,1.35,{s:.09,r:.006})}),G_(0,0x4f9a8c,{h:1.45,m:[.55,1.0],s:.10,r:.008}),P_(.25,WORN,{h:1.35,old:1})],v:[[0,3,'grass',TURF],[3,6.62,'cement',OLD]],in_:u=>{const [x,,z]=f.P(u(2.7),0,3.95);settle(.27,()=>wheelieBin(x,z,0x2f6b42))},out_:u=>{potRow(f,u(.2),u(2.6),3.25,5,.2)}})
  o(6,{w:[1.4,1.18,1.0],p:{t:'slab',old:5,posts:[.25,6.3],pw:.07},win:[[4.9,1,1.3,1.3]],door:[2.4,0x6a2a22,1.3],fence:[P_(.25,WORN,{h:1.35,old:1}),G_(3.4,0x6a5242,{h:1.4,m:[.72],s:.13}),P_(.25,WORN,{h:1.35,old:1}),W_(0,OLD,.6,{rail:bar(0x6a5242,1.3)})],v:[[0,3.9,'cement',OLD],[3.9,6.62,'grass',TURF]],out_:u=>potRow(f,u(4.2),u(6.3),3.2,4)})
  o(7,{w:[1.24,1.0,.78],p:{t:'slab',old:4,c:[1.2,1.0,.78],posts:[.3,6.2]},win:[[2,1,1.7,1.3]],door:[4.6],fence:[W_(2.4,[1.3,1.05,.8],.8,{rail:bar(0x6a5242,1.35)}),P_(.35,[1.3,1.05,.8],{h:1.5}),G_(0,0x8a6a48,{h:1.4,slat:.12}),P_(.3,[1.3,1.05,.8],{h:1.5})],v:[[0,2.6,'grass',TURF],[2.6,6.62,'road',PATCH]]})
  o(8,{w:WHITE,p:{t:'slab',old:7,c:WORN},win:[[2,1,1.7,1.3]],door:[4.5],brz:[[5.2,6.3,.4,2.5]],dish:[5.3],in_:u=>{pg(f,'solid',0x2f4257,[0,1,-.5],[u(3.4),2.2,3.6],[u(5.4),2.1,3.6],[u(5.4),2.7,4.4],[u(3.4),2.72,4.4]);pg(f,'solid',0x24344a,[0,-1,.5],[u(3.4),2.18,3.6],[u(5.4),2.08,3.6],[u(5.4),2.68,4.4],[u(3.4),2.70,4.4])},fence:[G_(3.6,0x96281f,{t:'arch',e:.36,h:1.4,panel:1.3,pc:[1.6,.34,.28],low:0,s:.14}),P_(.95,WHITE,{h:1.5,slot:1.1,old:1}),W_(0,pink,.75,{rail:bar(0xb4402e,1.35)})],v:[[0,3.8,'squares',[1.9,.62,.5]],[3.8,6.62,'grass',TURF]]})
  o(9,{w:pink,roof:BROWN,p:{t:'arch',a:[[.5,6.1,2.25,.9]],c:WHITE,old:8},win:[[2.2,1,1.9,1.3,0x2b2a28,3]],door:[4.9],in_:u=>{mansard(f,u(0),u(6.62),f.p,[2.3,.66,.58]);for(let i=0;i<9;i++)bx(f,'solid',[0xc9452e,0xd8b24a,0x3c6a9a,0xe2e0d8][i%4],u(1+i*.35),.27,5.0,u(1.3+i*.35),.5+.25*(i%3),5.3)},fence:[G_(3.9,0xb0402c,{h:1.4,m:[.8],s:.15}),P_(.55,pink,{h:1.6}),W_(0,WHITE,.7,{rail:bar(0xb0402c,1.3)})],v:[[0,4.3,'cement',SLAB],[4.3,6.62,'grass',TURF]],out_:u=>{grow(f,u(5.5),2.95,(x,z)=>{beam('stucco',0x5a4a3a,[x,-.1,z],[x,2.5,z],.13,7);for(const [a,b,y,r] of [[0,0,4.2,1.7],[-1,.2,3.4,1.15],[1.1,0,3.5,1.2],[.3,.3,5.3,1.15],[-.4,-.3,5.0,1.1]])crown(x+a,y,z+b,r,r*.78,r*.8,130,.27,.74)})}})
  o(10,{w:WHITE,p:ARCH(.6,6.0,.9,WHITE,{old:8}),win:[[2.2,1,1.9,1.3,0x2b2a28,3]],door:[4.9],brz:[[.1,1.0,.4,2.5]],fence:[G_(3.7,0xc9ad42,{h:1.3,s:.11,m:[.62],bu:0}),P_(.35,WORN,{h:1.3,old:1}),W_(0,WORN,.5,{rail:bar(0xc9ad42,1.2)})],v:[[0,3.9,'cement',SLAB],[3.9,6.62,'grass',TURF]],in_:u=>potRow(f,u(.5),u(3.5),4.5,5),out_:u=>{for(const a of [4.3,5.2,6.1])grow(f,u(a),3.0,(x,z)=>dyed([2.1,.36,1.5],()=>bush(x,z,.9,.52,70,.95)))}})
  // the white box with the black slatted gate on a grid of concrete slabs
  o(11,{w:WHITE,p:{t:'slab',c:WHITE,th:.85,top:3.45,posts:[6.3],pw:.18,lip:WHITE,lid:'plaster'},win:[[2.2,1,2.4,1.5,0x1d1f20,3]],door:[5.0,0x23252a],fence:[G_(5.3,0x17191b,{n:3,h:1.65,slat:.095,fill:.72,m:[.9]}),P_(0,WHITE,{h:1.7})],v:[[0,5.6,'cement',[.86,.88,.92]],[5.6,6.62,'road',PATCH]],out_:u=>{for(let i=0;i<=5;i++)verge(f,u(i*1.1),u(i*1.1+.05),'solid',0x3c403a,2.7,3.5,.006);verge(f,u(0),u(5.6),'solid',0x3c403a,3.05,3.10,.007)}})
  o(12,{w:[1.34,1.10,.88],p:{t:'slab',c:[1.36,1.14,.92],posts:[1.1,5.6],old:2},win:[[5.3,1,1.2,1.35]],door:[3.0,0xa8a49a,1.5],brz:[[1.2,2.0,2.3,2.55],[4.0,4.6,.4,2.5]],fid:'brick',floor:[1.1,.74,.48],in_:(u,H)=>{loft(f,u(3.6),2.6,6.2,8.4,4.1,5.1,[1.36,1.14,.92],[2.3,.66,.58]);for(const [a,b] of [[1.15,-.35],[5.4,.35]]){const g=(t,y)=>f.P(u(a+b*t),y,3.4-1.15*t*.72),c=0xf0efe9;for(const t of [0,1])beam('iron',c,g(t,.05),g(t,1.55),.035,4);for(const y of [.06,1.55])beam('iron',c,g(0,y),g(1,y),.03,4);for(let y=.16;y<1.48;y+=.115)for(const s of [1,-1])poly('iron',0x7d6248,nv(f,s,0,.2),g(.04,y),g(.96,y),g(.96,y+.085),g(.04,y+.085))}},
    fence:[P_(1.0,[1.36,1.14,.92],{h:1.5,slot:1.0}),{k:'gap',w:4.4},P_(.35,[1.36,1.14,.92],{h:1.55}),W_(0,[1.36,1.14,.92],.8,{rail:bar(0xb9c6d0,1.4)})],v:[[0,1,'grass',TURF],[1,5.4,'road',PATCH],[5.4,6.62,'grass',TURF]],out_:u=>{grow(f,u(6.0),3.05,(x,z)=>{for(let i=0;i<9;i++){const a=i*.7;beam('stucco',0x6d5b41,[x,-.05,z],[x+Math.cos(a)*.75,1.9+.2*(i%3),z+Math.sin(a)*.4],.022,4)}for(const [a,y,r] of [[0,1.2,.75],[-.6,1.7,.5],[.6,1.8,.5],[.1,2.3,.45]])leaves(x+a,y,z,r,r*.7,r*.7,70,.15,.9)});grow(f,u(5.3),3.1,(x,z)=>beam('solid',0x1d1f20,[x,0,z],[x,.42,z],.19,10))}})
  // 1319 on the corner of Jalan Jiran 4
  const W19=[1.40,1.26,1.02]
  o(13,{w:W19,roof:[2.0,.80,.66],p:{t:'slab',c:W19,posts:[.3,6.3]},win:[[2,1,1.6,1.35,0x3a2a24]],door:[4.4],in_:(u,H)=>{loft(f,u(2.3),2.6,6.1,8.3,4.2,5.3,W19,[2.3,.66,.58]);const c=[1.55,1.25,.42];for(let i=0;i<6;i++){const q=j=>{const a=j*PI/12;return [3.55+.5*(1-Math.sin(a)),2.45+.42*(1-Math.cos(a))]},A=q(6-i),B=q(5-i);for(const s of [1,-1]){const o=s>0?0:-.02,q=e=>[e[1]+o,e[0]];pg(f,'plaster',s>0?c:tint(c,.6),[0,s,-s*.6],[u(.1),...q(A)],[u(5.9),...q(A)],[u(5.9),...q(B)],[u(.1),...q(B)])}}for(const a of [2,4])lantern(f,u(a),2.0,4.6,.13);for(let i=0;i<4;i++){const [x,,z]=f.P(u(1+i*1.2),0,4.5);clay(x,z,.2,2,0x9c5b38,.27)}},
    fence:[P_(.4,W19,{h:1.6}),G_(0,0xb9a892,{h:1.45,slat:.17,fill:.35,m:[.75],panel:.7,pc:[1.1,.92,.74]}),P_(.5,W19,{h:1.75,n:'1319',ny:1.45})],v:[[0,4.5,'cement',SLAB],[4.5,6.6,'grass',TURF]],out_:u=>bin(f,u(4.9),3.1,0x5f8f84)})
  // its slotted wall with the white balls, on black-jointed rubble, along Jalan Jiran 4
  settle(rise(170,26),()=>{const pts=[[169.0,28.6],[169.6,27.9],[169.6,23.1],[169.6,20.2]];for(let i=1;i<4;i++){const [x,z]=pts[i-1],[X,Z]=pts[i],r=run(x,z,X,Z);for(const s of [1,-1]){const n=r.n.map(v=>v*s);poly('fieldstone',[1.0,.98,.93],n,r.p(0,-1.2,.15*s),r.p(r.len,-1.2,.15*s),r.p(r.len,.62,.09*s),r.p(0,.62,.09*s))}slots(r,.62,1.75,W19);for(const [a,b] of i===3?[[X,Z]]:[[x,z],[X,Z]]){box('plaster',W19,a-.19,.5,b-.19,a+.19,1.92,b+.19);box('plaster',WHITE,a-.24,1.92,b-.24,a+.24,2.0,b+.24);ball(a,2.16,b,.17,0xe9e6dc)}}})
  function rowNote(){}
}
function slots(r,y,Y,c){                                                // a wall with groups of three upright openings
  const a=y+.30,b=Y-.22;r.solid('plaster',c,0,r.len,y,a,-.08,.08);r.solid('plaster',c,0,r.len,b,Y,-.08,.08);r.solid('plaster',tint(c,1.06),0,r.len,Y,Y+.06,-.12,.12);let u=0
  const n=Math.max(1,Math.floor(r.len/1.7));for(let i=0;i<n;i++)for(let j=-1;j<=1;j++){const m=(i+.5)*r.len/n+j*.30;if(m-.07>u)r.solid('plaster',c,u,m-.07,a,b,-.08,.08);u=m+.07}
  r.solid('plaster',c,u,r.len,a,b,-.08,.08)
}
// ---------------------------------------------------------------- JALAN JIRAN 5, NORTH SIDE, to 1305
{
  const f=N5,brk=RED.map(v=>v*.42),pink=[1.5,1.06,1.02],mar=[2.3,.66,.58],o=(i,q)=>house(f,NX(i),NX(i+1),{rear:i,ph:1.15,...q}),black=0x1f2124
  o(0,{p:{t:'slab',c:WHITE,old:3,posts:[.3,6.2]},win:[[2,1,1.9,1.3]],door:[4.7],in_:u=>{mansard(f,u(0),u(6.565),f.p,[1.7,.60,.55]);for(const s of [1,-1])pg(f,'sheet',[.28,.62,.44],[0,s,0],[u(.2),2.15+.01*s,3.95],[u(4.2),2.12+.01*s,3.95],[u(4.2),2.4+.01*s,4.7],[u(.2),2.42+.01*s,4.7])},fence:[P_(.35,WHITE,{h:1.5}),W_(3.3,WHITE,.35,{rail:bar(0xe4e5e1,1.35,{s:.11})}),P_(.3,WHITE,{h:1.5}),G_(0,0xdcdbd4,{h:1.35}),P_(.25,WHITE,{h:1.4})],v:[[0,3.9,'grass',TURF],[3.9,6.565,'cement',OLD]],out_:u=>{for(let i=0;i<9;i++)grow(f,u(.3+i*.4),3.0,(x,z)=>box('brick',brk,x-.1,-.02,z-.06,x+.1,.12,z+.06));for(const [a,h,r] of [[.7,1.7,.55],[1.8,1.5,.6],[3.0,1.3,.5]])grow(f,u(a),3.45,(x,z)=>bush(x,z,h,r,62,1.0));grow(f,u(2.4),3.35,(x,z)=>{rosette(x,1.3,z,40,.7,.05,[0x7a2436,0x8c2f38,0x5a1f2c],1.0,1.1);beam('stucco',0x6d5b41,[x,0,z],[x,1.35,z],.03,5)});potRow(f,u(3.5),u(5),3.1,4)}})
  o(1,{p:ARCH(.5,6.0,.8,WHITE,{old:5}),win:[[2,1,1.9,1.3,0x2b2a28,3]],door:[4.8,0x3a2a24],fid:'squares',floor:[.8,.8,.82],in_:u=>{washing(f,u(1),u(4),1.75,4.9,11);for(let i=0;i<9;i++)bx(f,'solid',[0xb0553a,0x6b6a64][i%2],u(.8+i*.55),2.99,4.75,u(1.1+i*.55),3.18,5.0),leaves(...f.P(u(.95+i*.55),3.35,4.9),.2,.2,.2,12,.1,.95)},fence:[P_(.6,brk,{id:'brick',h:1.55,cap:{c:WORN}}),G_(4.0,black,{h:1.5,s:.14,hex:1}),P_(.6,brk,{id:'brick',h:1.55,cap:{c:WORN}}),W_(0,brk,.9,{id:'brick',cap:1})],v:[[0,.9,'cement',OLD],[5.2,6.565,'cement',OLD]],
    out_:u=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++)verge(f,u(.9+i*.54),u(.9+(i+1)*.54),'solid',(i+j)%2?0x3a3c40:0xb9b7ae,2.8+j*.55,2.8+(j+1)*.55);potRow(f,u(.0),u(.9),3.4,2,.2);grow(f,u(.2),3.1,(x,z)=>rosette(x,.3,z,32,.75,.07,[0xb9a83a,0xd0bf52,0x8aa03a],1.0,1.2));potRow(f,u(5.3),u(6.5),3.3,4,.2)}})
  o(2,{p:{t:'slab',c:WORN,old:10,posts:[.3,6.2]},win:[[2,1,1.7,1.3]],door:[4.5],fence:[W_(2.4,brk,.8,{id:'brick',cap:1,rail:bar(0xc97f6a,1.35)}),P_(.4,brk,{id:'brick',h:1.5}),G_(0,0xd08a74,{t:'wave',e:.22,h:1.25,spike:.06,s:.13}),P_(.35,brk,{id:'brick',h:1.5})],v:[[0,2.6,'grass',TURF],[2.6,6.565,'cement',SLAB]],out_:u=>{for(const [a,h,r] of [[.5,2.0,.6],[1.5,1.7,.55],[2.3,1.9,.5]])grow(f,u(a),3.35,(x,z)=>{bush(x,z,h,r,70,1.05);petals(x,h*.7,z,r*.9,h*.3,r*.9,12,[0xd9553a,0xe08a9a],.05)});potRow(f,u(.2),u(2.8),2.95,7,.17)}})
  o(3,{w:pink,p:{t:'arch',a:[[.4,3.9,2.3,.8]],c:WHITE,old:2},win:[[1.9,1,1.9,1.3,0x2b2a28,3]],door:[3.6],dish:[1.5,3],ac:[5.2],brz:[],in_:u=>breeze(f,u(4.1),u(6.4),.4,2.6,f.p-.02,[1.5,1.06,1.02]),fence:[G_(4.3,0xa63224,{n:2,h:1.35,panel:1.25,pc:[1.9,.36,.28],s:.2}),P_(.4,pink,{h:1.5}),W_(0,pink,1.3)],v:[[0,4.6,'cement',SLAB],[4.6,6.565,'cement',OLD]],out_:u=>grow(f,u(5.6),3.2,(x,z)=>palm(x,z,1.1,1.0,9))})
  o(4,{p:{t:'slab',old:4,posts:[.3,6.2],lip:[.62,.68,.74]},win:[[2,1,1.9,1.3]],door:[4.6],brz:[[5.3,6.3,.4,2.5]],vent:[4],fence:[W_(1.9,WHITE,.7,{rail:bar(0xb4402e,1.3)}),P_(.3,WHITE,{h:1.5}),G_(0,0xb4402e,{h:1.35,slat:.16,fill:.6}),P_(.3,WHITE,{h:1.5})],v:[[0,2.2,'grass',TURF],[2.2,6.565,'road',PATCH]],out_:u=>{bin(f,u(1.2),3.3,0x3f7a5c);grow(f,u(.6),3.1,(x,z)=>beam('solid',0xd9c23a,[x,0,z],[x,.36,z],.15,10))}})
  o(5,{p:{t:'slab',old:6,c:WORN,posts:[.3,6.3],pw:.07},win:[[2,1,1.7,1.3]],door:[4.7],fence:[P_(.4,brk,{id:'brick',h:1.35}),G_(3.6,0xb5483a,{h:1.35,s:.13,m:[.6,1.0]}),P_(.3,brk,{id:'brick',h:1.35}),W_(0,brk,.7,{id:'brick',rail:bar(0xb5483a,1.3)})],v:[[0,4.3,'cement',OLD],[4.3,6.565,'grass',TURF]]})
  o(6,{p:{t:'slab',old:8,c:WORN,posts:[.3,6.3],pw:.06},win:[[1.9,1,1.9,1.35,0x1f2022,4]],door:[4.4,0x1f2022,1.5],ac:[2.2],in_:u=>{washing(f,u(3),u(5),1.5,4.6,9);altar(f,u(5.9),1.6,f.H-.05);const [x,,z]=f.P(u(1.4),0,8);aerial(x,4.2,z,1.3)},fence:[P_(.25,WORN,{h:1.2,old:1}),G_(4.2,0x5a4438,{h:1.35,m:[.74],s:.13}),P_(.25,WORN,{h:1.2,old:1}),W_(0,OLD,.35,{rail:bar(0x5a4438,1.2)})],v:[[0,4.7,'cement',OLD],[4.7,6.565,'grass',TURF]],out_:u=>{grow(f,u(5.7),3.3,(x,z)=>{rosette(x,.2,z,60,1.35,.07,[0x5d8a35,0x7fa03a,0x4f7a2e],.95,1.5);bush(x,z,1.5,.65,60,1.0)});bin(f,u(4.8),3.2,0x2a2c2e)}})
  o(7,{w:WHITE,p:{t:'arch',a:[[.4,3.1,2.25,.9],[3.5,6.2,2.25,.9]],c:WHITE,old:2},win:[[1.9,1,1.8,1.3,0x2b2a28]],door:[4.8],in_:u=>mansard(f,u(0),u(6.565),f.p,mar),fence:[W_(2.8,WHITE,.6,{bal:.55}),P_(.3,WHITE,{h:1.45}),G_(0,0xe4e5e1,{h:1.35,t:'arch',e:.25}),P_(.3,WHITE,{h:1.45})],v:[[0,3,'grass',TURF],[3,6.565,'cement',OLD]],out_:u=>{grow(f,u(1.2),3.15,(x,z)=>roundTree(x,z,3.3,1.3,210,1.0,1.1))}})
  o(8,{p:{t:'arch',a:[[.5,6.0,2.3,.8]],c:WHITE,old:3},win:[[2,1,1.9,1.3,0x5a4636,3]],door:[4.8],fence:[P_(.8,WORN,{h:1.5,old:1}),G_(2.3,black,{n:1,h:1.35,s:.12}),P_(.6,WORN,{h:1.4,old:1}),G_(0,0x8a8f90,{n:1,h:1.35,s:.12,m:[.6]}),P_(.2,WORN,{h:1.35,old:1})],v:[[0,3.2,'squares',[1.05,.9,.84]],[3.2,6.565,'road',PATCH]],in_:u=>{for(let i=0;i<5;i++)bx(f,'solid',[0xb3261c,0x3c5a86,0xd8b24a][i%3],u(4+i*.4),.27,5.3,u(4.3+i*.4),.8+.2*(i%2),5.7)},out_:u=>{for(const a of [4.4,4.9,5.4])grow(f,u(a),3.2,(x,z)=>{clay(x,z,.16,0,0xa8764e);for(let i=0;i<5;i++)beam('solid',0x9aa04a,[x+.03*i-.06,.15,z],[x+.06*i-.12,1.4,z+.05],.010,4);leaves(x,1.0,z,.2,.55,.2,34,.10,1.15)})}})
  o(9,{p:{t:'lean',y:2.35,c:[.42,.44,.50],posts:[.2,6.3],iron:1,pw:.04},win:[[2,1,1.7,1.3]],door:[4.7],brz:[[5.4,6.3,.4,2.5]],in_:u=>{altar(f,u(1.0),1.2,4.6);lantern(f,u(3.2),1.9,4.9,.12)},fence:[W_(3.1,brk,.62,{id:'brick',cap:1,rail:bar(black,1.35)}),P_(.3,brk,{id:'brick',h:1.45}),G_(0,black,{h:1.4,low:1}),P_(.3,brk,{id:'brick',h:1.45})],v:[[0,3.3,'grass',TURF],[3.3,6.565,'cement',OLD]],out_:u=>{grow(f,u(.8),3.2,(x,z)=>{beam('stucco',0x6d5b41,[x,0,z],[x,1.3,z],.03,5);leaves(x,1.55,z,.7,.45,.5,26,.34,1.05)});bin(f,u(2.9),3.2,0x26282a)}})
  o(10,{w:[1.4,1.3,1.2],roof:[2.0,.84,.7],p:{t:'slab',c:WORN,old:3,posts:[.3,6.2]},win:[[2,1,1.9,1.3]],door:[4.7],in_:u=>{striped(f,u(.1),u(6.4),2.3,3.95,4.9,0xe6e6e2,0x3f6f9f);washing(f,u(3.6),u(5.8),1.65,4.5,7)},fence:[P_(.4,pink,{h:1.5}),G_(4.0,0x6e2030,{h:1.4,m:[.6],low:1}),P_(.4,pink,{h:1.5}),W_(0,pink,.8,{rail:bar(0x6e2030,1.3)})],v:[[0,4.6,'cement',SLAB],[4.6,6.565,'grass',TURF]],out_:u=>potRow(f,u(4.8),u(6.4),3.3,4)})
  o(11,{w:CREAM,p:{t:'slab',old:3,posts:[.3,6.2]},win:[[2,1,1.9,1.3]],door:[4.7],brz:[[3.0,3.9,.4,2.5]],in_:u=>mansard(f,u(0),u(6.565),f.p,[2.7,1.1,.62]),fence:[P_(.45,pink,{h:1.5,n:'1308',ny:1.2}),G_(4.4,0xa85f2c,{n:2,h:1.4,s:.13,m:[.62,1.0],band:[[.66,.26,0xc9a24a]]}),P_(.35,pink,{h:1.5}),W_(0,brk,.95,{id:'brick',cap:1})],v:[[0,4.9,'squares',[1.3,1.0,.94],3.3],[0,4.9,'cement',SLAB,2.68,3.32],[4.9,6.565,'road',PATCH]]})
  o(12,{w:WHITE,roof:[2.0,.84,.7],p:{t:'arch',a:[[.4,6.1,2.3,.9]],c:WHITE},win:[[2,1,1.9,1.3,0x2b2a28,3]],door:[4.8],dish:[4.6],in_:u=>mansard(f,u(0),u(6.565),f.p,mar),fence:[G_(4.1,0xa8764e,{t:'arch',e:.4,h:1.35,rim:.14,m:[.68],s:.12}),P_(.5,WHITE,{h:1.5}),W_(0,brk,.75,{id:'brick',cap:1,rail:bar(0xc97f6a,1.25)})],v:[[0,4.4,'cement',SLAB],[4.4,6.565,'cement',OLD]],out_:u=>{bin(f,u(5.0),3.35,0x5f8f84)}})
  // 1305 on the corner: white wall, slatted gate framed in chrome, cypresses and the clipped purple hedge
  const w5=[1.34,1.30,1.16]
  o(13,{w:w5,roof:[2.3,.80,.66],p:{t:'slab',c:w5,th:.36,posts:[.25,6.3],pw:.16,top:3.1},win:[[1.4,1,1.5,1.35,0xe2e0d8,3],[5.4,1,1.1,1.35,0xe2e0d8]],door:[3.7,0x3a1f18],in_:(u,H)=>{altar(f,u(4.6),1.3,H-.05)},
    fence:[P_(.45,WHITE,{h:1.5}),G_(4.0,0xc9cccd,{n:4,h:1.45,slat:.15,fill:.1,m:[.8]}),P_(.8,WHITE,{h:1.6,n:'1305',ny:1.35}),W_(0,WHITE,1.2)],v:[[0,5.0,'cement',SLAB],[5.0,6.57,'grass',TURF]],out_:u=>{}})
  settle(Math.max(f.E(NX(13)),f.E(NX(14)))-.02,()=>{for(let g=0;g<4;g++){const a=NX(13)+.47+g,b=a+.96;for(let y=.38;y<1.38;y+=.145)bx(f,'stucco',[.52,.34,.28],a+.05,y,f.G-.005,b-.05,y+.115,f.G+.045)}})
  const cyp=(u,d,h,r)=>grow(f,u,d,(x,z)=>{beam('stucco',0x5f5140,[x,-.1,z],[x,.5,z],.07,6);for(let i=0;i<5;i++){const t=i/5,q=r*(i===0?.82:1-.78*t*t);crown(x,.55+h*.82*t,z,q,h*.17,q,90,.15,.92+.06*i)}})
  cyp(NX(13)-.5,3.3,2.1,.72);cyp(168.0,3.55,2.9,.95)
  for(let i=0;i<13;i++){const t=i/12,u=166.3+2.9*t,d=3.55-.95*Math.sin(PI*t*.9);grow(f,u,Math.max(2.85,d),(x,z)=>{ball(x,.24,z,.17,0x24181a);dyed([1.45,.40,1.9],()=>leaves(x,.28,z,.30,.27,.30,44,.10,.8))})}
  settle(rise(170,38),()=>{const pts=[[169.3,36.4],[169.7,37.2],[169.7,42.1],[165.5,42.25]];for(let i=1;i<4;i++){const [x,z]=pts[i-1],[X,Z]=pts[i],r=run(x,z,X,Z);for(const s of [1,-1]){const n=r.n.map(v=>v*s);poly('fieldstone',[1.0,.98,.93],n,r.p(0,-1,.15*s),r.p(r.len,-1,.15*s),r.p(r.len,.5,.09*s),r.p(0,.5,.09*s))}if(r.len>1)slots(r,.5,1.6,w5);else r.solid('plaster',w5,0,r.len,.5,1.6,-.08,.08)}
    for(const [x,z,n] of [[168.4,37.6,4],[168.7,40.6,2]])for(let i=0;i<n;i++){const a=i*2.1,X=x+Math.cos(a)*.35,Z=z+Math.sin(a)*.3,h=4.4-.5*i;beam('solid',0x8f8a72,[X,0,Z],[X,h*.72,Z],.05,7);beam('solid',0xb8331f,[X,h*.72,Z],[X,h+.1,Z],.055,7);palm(X,Z,h,1.5,10,false)}})
}
// ---------------------------------------------------------------- JALAN JIRAN 4 and everything across it: to be seen, not to be walked on
const y4=(x,z)=>rise(x,z)+.055*Math.max(0,-z-8)-.012*Math.max(0,z-58)
{
  const [A,B]=J4,M=(A+B)/2,white=0xdedbd0,mark=(...p)=>lay('solid',white,p.map(([x,z])=>[x,y4(x,z)+.012,z]))
  sheet('road',TAR,A-.07,-64,B,100,(x,z)=>y4(x,z)+.002,2.9)
  sheet('road',TAR,B-.02,-3.3,251,3.3,(x,z)=>rise(x,z)+.001,3.4);sheet('road',TAR,B-.02,29.3,251,34.7,(x,z)=>rise(x,z)+.001,3.4)
  // road mouths swept round the corners
  for(const [x,z,sx,sz,r] of [[A,-3.3,-1,-1,1.9],[A,3.3,-1,1,1.9],[B,-3.3,1,-1,1.9],[B,3.3,1,1,1.9],[A,29.3,-1,-1,1.6],[A,34.7,-1,1,1.6],[B,29.3,1,-1,1.6],[B,34.7,1,1,1.6]])for(let i=0;i<7;i++){const p=j=>{const a=j*PI/14;return [x+sx*r*(1-Math.sin(a)),z+sz*r*(1-Math.cos(a))]};lay('road',TAR,[[x-sx*.05,z-sz*.05],p(i),p(i+1),p(i+1)].map(([a,b])=>[a,y4(a,b)+.016,b]))}
  for(let z=-60;z<98;z+=5.2)if(Math.abs(z)>4.5&&Math.abs(z-32)>4)mark([M-.06,z],[M+.06,z],[M+.06,z+2.6],[M-.06,z+2.6])
  for(const [x,s,zs] of [[A-1.5,1,[[-3.1,-.15],[29.45,31.9]]],[B+1.2,-1,[[.15,3.1],[32.1,34.55]]]])for(const [a,b] of zs)for(const d of [0,.45])for(let i=0;i<4;i++){const p=a+(b-a)*i/4,q=a+(b-a)*(i+1)/4-(i<3?0:.0);mark([x+d,p],[x+d+.2,p],[x+d+.2,q],[x+d,q])}
  const arrow=(x,z,d,heads)=>{                                            // painted arrow: stem along x, heads 0 ahead, 1 and -1 to the sides
    const w=.10,P=(u,v)=>[x+d*u,z+v];mark(P(-1.5,-w),P(0,-w),P(0,w),P(-1.5,w))
    for(const h of heads){if(!h){mark(P(0,-w),P(.5,-w),P(.5,w),P(0,w));mark(P(.5,-.42),P(1.35,0),P(1.35,0),P(.5,.42))}else{for(let i=0;i<5;i++){const t=j=>j*PI/10,c=(j,r)=>P(-.6+(r)*Math.sin(t(j)),h*(.62-r*Math.cos(t(j))));mark(c(i,.54),c(i+1,.54),c(i+1,.72),c(i,.72))}mark(P(-.36,h*.62),P(.36,h*.62),P(.0,h*1.3),P(.0,h*1.3))}}}
  arrow(167.0,-1.6,1,[1,-1]);arrow(166.9,30.65,1,[1,-1]);arrow(165.2,1.6,-1,[0]);arrow(165.0,33.35,-1,[0]);arrow(183.4,1.6,-1,[0,1,-1]);arrow(183.5,33.35,-1,[0,1,-1])
  for(let x=181;x<250;x+=3.35)for(const z of [0,32])mark([x,z-.05],[x+1.7,z-.05],[x+1.7,z+.05],[x,z+.05])
  // verges on both sides of the main road
  const strip=(x,X,z,Z)=>sheet('grass',TURF,x,z,X,Z,(p,q)=>y4(p,q)+.045-.0*p,2.9)
  strip(169.2,A+.03,-64,-3.28);strip(169.2,A+.03,3.28,29.32);strip(169.2,A+.03,34.68,53.33);strip(165,A+.03,59.25,100)
  strip(B-.03,183.1,-64,-3.28);strip(B-.03,183.1,3.28,29.32);strip(B-.03,183.1,34.68,100)
  sheet('grass',TURF.map(v=>v*.85),183,-64,251,-3.3,(x,z)=>y4(x,z)+.0,6);sheet('grass',TURF.map(v=>v*.85),183,3.3,251,29.3,(x,z)=>rise(x,z)+.0,5);sheet('grass',TURF.map(v=>v*.85),183,34.7,251,100,(x,z)=>y4(x,z)+.0,6)
  // deep drain along the east side in front of 1319 and the garden of 1347
  for(const [z,Z] of [[-19,-7.8],[9,27]])for(let q=z;q<Z;q+=2){const e=Math.min(Z,q+2);lay('solid',0x23241f,[[169.85,q],[170.2,q],[170.2,e],[169.85,e]].map(([x,w])=>[x,y4(x,w)+.055,w]));for(const x of [169.78,170.2])poly('cement',OLD,UP,[x,y4(x,q)+.10,q],[x+.08,y4(x,q)+.10,q],[x+.08,y4(x,e)+.10,e],[x,y4(x,e)+.10,e])}
  // bus shelter with the red roof, kerb in black and yellow
  settle(y4(170.6,45)+.03,()=>{
    const x=169.9,X=171.5,z=43.6,Z=46.6;lay('paver',[.9,.62,.55],[[x-.2,.08,z-.4],[A-.1,.08,z-.4],[A-.1,.08,Z+.4],[x-.2,.08,Z+.4]]);for(const [a,b] of [[x,z],[X-.1,z],[x,Z],[X-.1,Z]])box('iron',0x6c7072,a-.05,0,b-.05,a+.05,2.25,b+.05)
    for(const s of [-1,1]){const e=s<0?x-.35:X+.25,m=(x+X)/2;poly('tile',[2.5,.70,.62],UP,[e,2.15,z-.4],[e,2.15,Z+.4],[m,2.85,Z+.4],[m,2.85,z-.4]);poly('plaster',GREY,[0,-1,0],[e,2.13,z-.4],[e,2.13,Z+.4],[m,2.83,Z+.4],[m,2.83,z-.4])}for(const q of [z-.38,Z+.38])for(const s of [-1,1])beam('solid',0x9fa4a6,[s<0?x-.35:X+.25,2.13,q],[(x+X)/2,2.84,q],.05,4)
    box('stucco',0x6a4630,x+.15,.42,z+.3,x+.6,.5,Z-.3);for(const q of [z+.5,Z-.5])box('brick',RED.map(v=>v*.4),x+.2,.06,q-.1,x+.55,.42,q+.1)})
  for(let i=0;i<22;i++){const z=36.6+i*.6,a=y4(A,z);box('solid',i%2?0xd9a62c:0x1d1e20,A-.13,a-.05,z,A+.05,a+.17,z+.6)}
  // flowering trees and palms on the verges
  for(const [x,z,h,r] of [[170.2,-26,6.5,2.2],[170.0,-33,7.2,2.6],[169.8,-41,7.5,2.8],[170.1,-50,7,2.6]])settle(y4(x,z),()=>roundTree(x,z,h,r,190,.72,2))
  for(const [x,z,h,r] of [[168.4,60.6,6.0,2.1],[168.0,67,7,2.6],[168.6,75,7.4,2.8]])settle(y4(x,z),()=>roundTree(x,z,h,r,180,.72,2))
}
// a plain terrace house for the distance: fewer parts than those on the near side
function far(f,u0,u1,i){
  const R_=[BROWN,ORANGE,DARK,[2.0,.84,.70],BROWN],w=[WHITE,CREAM,WORN,[1.36,1.14,.92],YELLOW][(i*3+2)%5],g=[0x2a2c2e,0xdcdbd4,0x6e2c30,0x3f7f86,0x8a5a3a][i%5],W=u1-u0
  house(f,u0,u1,{w,roof:R_[(i*2+1)%5],p:i%3===0?{t:'arch',a:[[.5,W-.6,2.35,.7]],c:w}:{t:'slab',posts:[.3,W-.3],old:2,c:i%2?WHITE:WORN},win:[[2,1,1.8,1.35]],door:[W-1.9],ac:i%2?[1.4]:undefined,dish:i%3===1?[3]:undefined,fence:[W_(W*.36,w,.7,{rail:bar(g,1.4,{s:.22})}),P_(.4,w,{h:1.5}),G_(0,g,{h:1.4,s:.2,t:['flat','arch','wave'][i%3],e:.3}),P_(.3,w,{h:1.5})],v:[[0,W*.42,'grass',TURF],[W*.42,W,'cement',i%2?OLD:PATCH]],out_:u=>{if(i%2)potRow(f,u(.2),u(2.2),f.G-.5,3);else grow(f,u(1.2),f.G-.7,(x,z)=>bush(x,z,1.3,.6,50,.95))}})
}
{
  // ---- Jalan Jiran 6 goes on: bungalow with the red roof on rubble, two-storey white gable, palms, Norfolk pine
  const b=rise(190,0)+.75,W=[1.36,1.34,1.26],red=[2.4,.74,.60],y=rise(182,0)
  const rub=(pts,top,lift)=>{for(let i=1;i<pts.length;i++){const [x,z]=pts[i-1],[X,Z]=pts[i],r=run(x,z,X,Z);for(const s of [1,-1])poly('fieldstone',[1.08,1.05,.98],r.n.map(v=>v*s),r.p(0,-1,.16*s),r.p(r.len,-1,.16*s),r.p(r.len,top,.07*s),r.p(0,top,.07*s));lift?.(r)}}
  const rails=(c,t,h,s=.16)=>r=>{r.solid('plaster',tint(WHITE,1),0,r.len,t,t+.06,-.11,.11);for(const q of [t+.16,h-.08])r.solid('iron',c,0,r.len,q,q+.035,-.015,.015);for(let u=.1;u<r.len;u+=s)beam('iron',c,r.p(u,t+.05,0),r.p(u,h,0),.011,4)}
  settle(y,()=>{
    rub([[198,-5.6],[183,-5.6],[181.4,-7.2],[181.4,-20]],.95,r=>{r.solid('plaster',WHITE,0,r.len,.95,1.02,-.16,.16);for(let u=.4;u<r.len;u+=.85){const [x,,z]=r.p(u,0,0);clay(x,z,.19,1.6,pick([0x9c5b38,0x8a5a40,0xa8764e]),1.02)}})
    sheet('grass',TURF,181.4,-20,198,-5.6,()=>.9,5);const x=184.6,X=196.4,z=-17,Z=-9.4,E=3.9,T=5.9,m=(z+Z)/2
    box('plaster',W,x,.5,z,X,E,Z);const a=[x-.7,E-.1,z-.7],c=[X+.7,E-.1,z-.7],d=[X+.7,E-.1,Z+.7],e=[x-.7,E-.1,Z+.7],p=[x+3.2,T,m],q=[X-3.2,T,m];poly('tile',red,UP,e,d,q,p);poly('tile',red,UP,a,c,q,p);poly('tile',red,[-1,1,0],a,e,p);poly('tile',red,[1,1,0],c,d,q);for(const [s,t] of [[a,p],[c,q],[d,q],[e,p],[p,q]])beam('solid',0x8a3626,[s[0],s[1]+.03,s[2]],[t[0],t[1]+.03,t[2]],.08,5)
    const s=facade(0,Z,0,1),w=facade(x,0,-1,0);for(const u of [186.6,190.6,194.4]){grille(s,-u,1.9,1.5,1.3,0x5a3a2a,2);win.push([u,y+2.55,Z+.1,1.5,1.3,2,1,1])}for(const u of [-11,-14.6]){grille(w,-u,1.9,1.4,1.3,0x5a3a2a,2);win.push([x-.1,y+2.55,u,1.4,1.3,0,-1,1])}
    for(const [u,v,h] of [[183.3,-8.0,5.2],[183.9,-11.5,6.0],[182.8,-15.5,5.0]])settle(.9,()=>palm(u,v,h,1.9,11,true))
    settle(.9,()=>{pine(182.9,-18.6,10.5);roundTree(188.5,-7.4,2.6,1.0,110,.9,1);bush(192.4,-7.2,1.5,.8,80,.95);petals(192.4,.9,-7.2,.85,.7,.85,60,[0xc23a9c,0xb0288a],.07)})
    // the white two-storey house behind it
    {const x=199.5,X=208.5,z=-18.5,Z=-9.6,E=6.0,T=8.3,m=(z+Z)/2;box('plaster',W,x,-.5,z,X,E,Z);poly('plaster',W,[-1,0,0],[x,E,z],[x,E,Z],[x,T,m]);for(const [q,e] of [[z,-1],[Z,1]])poly('tile',BROWN,UP,[x-.5,E-.15,q+e*.5],[X+.3,E-.15,q+e*.5],[X+.3,T,m],[x-.5,T,m]);const w=facade(x,0,-1,0),s=facade(0,Z,0,1);for(const h of [1.0,3.9]){for(const u of [11.6,15.8]){grille(w,u,h,1.5,1.3,0x4a4c4e,2);win.push([x-.1,y+h+.65,-u,1.5,1.3,0,-1,1])}for(const u of [201.8,206]){grille(s,-u,h,1.7,1.3,0x4a4c4e,2);win.push([u,y+h+.65,Z+.1,1.7,1.3,2,1,1])}}poly('sheet',[1.5,.5,.42],UP,[x,2.8,Z+2.6],[X,2.8,Z+2.6],[X,3.3,Z],[x,3.3,Z])}
  })
  verge(S6,181,209,'grass',TURF,3.24,5.95)
  // north corner: umbrella trees, white wall on rubble with a railing, the long low brown roof with its clerestory
  settle(y,()=>{
    rub([[181.5,20],[181.5,7.4],[183.0,5.7],[199,5.7]],.85,r=>{r.solid('plaster',WHITE,0,r.len,.85,1.35,-.08,.08);rails(0x3a3c3e,1.35,2.0)(r)})
    sheet('grass',TURF,181.5,5.7,199,20,()=>.8,5);const x=185.5,X=198.5,z=9.8,Z=18.2,E=3.3,T=5.0,m=(z+Z)/2
    box('plaster',CREAM,x,0,z,X,E,Z);for(const e of [x-.02,X])poly('plaster',CREAM,[e===X?1:-1,0,0],[e,E,z],[e,E,Z],[e,T,m]);for(const [q,e] of [[z,-1],[Z,1]])poly('tile',BROWN,UP,[x-.9,E-.25,q+e],[X+.6,E-.25,q+e],[X+.6,T,m],[x-.9,T,m])
    box('plaster',CREAM,x+3.4,4.0,m-1.5,X-3.4,5.55,m+1.5);for(const s of [-1,1])poly('tile',BROWN,UP,[x+2.9,5.45,m+s*2.1],[X-2.9,5.45,m+s*2.1],[X-2.9,6.3,m],[x+2.9,6.3,m]);{const q=facade(0,m-1.5,0,-1);for(let u=x+4.2;u<X-3.6;u+=1.25)q.rect('blackglass',0x2a3236,u,4.75,.95,.55,0,.03)}
    const s=facade(0,z,0,-1),w=facade(x,0,-1,0);for(const u of [188,191.6,195.4]){grille(s,u,1.1,1.7,1.35,0x6a4a38,2);win.push([u,y+1.8,z-.1,1.7,1.35,2,-1,1])}for(const u of [12,15.8]){grille(w,-u,1.1,1.5,1.3,0x6a4a38,2);win.push([x-.1,y+1.75,u,1.5,1.3,0,-1,1])}
    settle(.75,()=>{parasol(183.9,9.0,7.4,3.3);parasol(184.2,16.0,6.6,2.9);roundTree(192.5,7.6,2.8,1.1,110,.9,1)})
  })
  verge(N6,181,200,'grass',TURF,3.24,5.95)
  // ---- Jalan Jiran 5 goes on: brick wall with a black fence on rubble to the south, white slotted wall and brown gables to the north
  const y5=rise(182,29)
  settle(y5,()=>{
    rub([[194,28.6],[183,28.6],[181.6,27.2],[181.6,21.2]],.55,r=>{r.solid('brick',RED.map(v=>v*.42),0,r.len,.55,1.05,-.08,.08);rails(0x202225,1.05,1.9)(r)})
    sheet('grass',TURF,181.6,21.2,194,28.6,()=>.5,5);const x=184.6,X=193.8,z=21.8,Z=27.0,E=3.5,T=5.1,m=(z+Z)/2;box('plaster',WORN,x,0,z,X,E,Z);poly('plaster',WORN,[-1,0,0],[x,E,z],[x,E,Z],[x,T,m]);for(const [q,e] of [[z,-1],[Z,1]])poly('tile',DARK,UP,[x-.6,E-.2,q+e*.7],[X,E-.2,q+e*.7],[X,T,m],[x-.6,T,m])
    const s=facade(0,Z,0,1);for(const u of [186.6,191]){grille(s,-u,1.2,1.8,1.3,0x4a4c4e,3);win.push([u,y5+1.85,Z+.1,1.8,1.3,2,1,1])}settle(.5,()=>{palm(183.2,26.6,4.6,1.7,10,true);palm(183.3,23.6,5.4,1.8,10,true);roundTree(188.9,27.9,2.3,.9,90,.95,.9)})
  })
  for(let i=0;i<7;i++)far(S5,194.2+6.62*i,194.2+6.62*(i+1),i+1)
  verge(S5,180.5,194,'grass',TURF,2.66,3.4)
  const y6=rise(182,37)
  settle(y6,()=>{
    for(const [a,b] of [[[194,35.6],[183,35.6]],[[183,35.6],[181.7,37.0]],[[181.7,37.0],[181.7,49]]]){const r=run(...a,...b);r.solid('fieldstone',[1.05,1.02,.96],0,r.len,-1,.3,-.12,.12);slots(r,.3,1.45,[1.34,1.34,1.30])}
    sheet('grass',TURF,181.7,35.6,194,49,()=>.25,5);const x=184.4,X=193.6,z=38.4,Z=47.6,E=3.3,T=5.5,m=(z+Z)/2;box('plaster',WHITE,x,-.3,z,X,E,Z);poly('plaster',WHITE,[-1,0,0],[x,E,z],[x,E,Z],[x,T,m]);for(const [q,e] of [[z,-1],[Z,1]])poly('tile',BROWN,UP,[x-.7,E-.2,q+e*.6],[X+.2,E-.2,q+e*.6],[X+.2,T,m],[x-.7,T,m])
    poly('tile',[1.9,.86,.72],UP,[x-.2,2.5,z-2],[X,2.5,z-2],[X,3.0,z],[x-.2,3.0,z]);const s=facade(0,z,0,-1),w=facade(x,0,-1,0);for(const u of [186.4,190.8]){grille(s,u,1,1.7,1.3,0x6a4a38,2);win.push([u,y6+1.65,z-.1,1.7,1.3,2,-1,1])}for(const u of [41,45]){grille(w,-u,1,1.5,1.3,0x6a4a38,2);win.push([x-.1,y6+1.65,u,1.5,1.3,0,-1,1])}w.ac(-43,2.6)
    settle(.25,()=>{roundTree(183.6,39.2,4.2,1.6,190,.85,1.4);roundTree(183.4,43.6,3.4,1.3,130,.8,1.2);dyed([2.2,1.7,.5],()=>{for(const [X,Z_,h] of [[183.2,47.4,7.2],[184.6,50.6,6.4]]){beam('stucco',0x7a6a52,[X,-.1,Z_],[X,h,Z_],.06,5);for(let i=0;i<5;i++)leaves(X,h*.45+i*h*.13,Z_,1.5-.22*i,.16,1.5-.22*i,46,.2,1.0)}})})
  })
  for(let i=0;i<7;i++)far(N5,194.2+6.56*i,194.2+6.56*(i+1),i+3);verge(N5,180.5,194,'grass',TURF,2.66,3.6)
  for(const [x,z,h,r] of [[245,24,7,3],[246,40,7.5,3.2],[248,32,8,3.4],[187,56,7,2.8],[196,58,7.6,3],[206,57,7,2.8],[217,59,8,3.2],[229,57,7.4,3],[186,66,7.4,3],[199,70,8,3.3],[214,69,8,3.2],[184,-27,7,2.6],[186,-38,8,3.2],[184,-50,8,3.2]])settle(y4(x,z),()=>{beam('stucco',0x5b4d3d,[x,-.3,z],[x,h*.5,z],.18,6);for(const [a,c,q,k] of [[0,0,.72,.8],[-.55,.2,.55,.62],[.55,-.1,.56,.64],[.1,.5,.58,.6],[0,-.5,.5,.58]])crown(x+a*r,h*q,z+c*r,r*k,h*.20,r*k,54,.52,.66)})
}
// ---------------------------------------------------------------- poles, street lamps and cables
{
  const top=(x,z,h)=>rise(x,z)+h,P=(x,z,h,dark,lamp)=>settle(y4(x,z)+.02,()=>pole(x,z,h,dark,lamp)),tie=(a,b,sag=.55,n=2)=>{for(let i=0;i<n;i++)wire([a[0],y4(a[0],a[1])+a[2]-.28-i*.42,a[1]],[b[0],y4(b[0],b[1])+b[2]-.28-i*.42,b[1]],sag*(1+.25*i))}
  const s=[[43.7,-4.85,7.2],[59.9,-5.0,7.4],[92.6,-4.75,7.4],[131.8,-4.7,7.4],[166.0,-4.95,7.6],[200.5,-4.8,7.4]]
  P(59.9,-5.0,7.4,false);P(43.7,-4.85,7.2,false,1);{const q=[23.72,7.35,-4.6];for(const d of [0,.42])wire([q[0],q[1]-d,q[2]],[43.7,rise(43.7,0)+6.94-d,-4.85],.45+.1*d)}for(const i of [2,3,4,5])P(...s[i],false,1);for(let i=1;i<s.length;i++)tie(s[i-1],s[i],i===1?.35:1.0)
  const n=[[56.3,7.2,7.6],[103.8,5.2,7.0],[131.0,5.3,7.0],[148.3,5.2,7.0],[168.3,7.4,7.8]]
  P(...n[0],false,-1);for(const i of [1,2,3])P(...n[i],true);P(...n[4],false);tie(n[0],s[1],.15);tie(n[0],s[2],.6);tie(s[2],n[1],.2);tie(n[1],s[3],.5);tie(s[3],n[2],.1);tie(n[2],n[3],.18);tie(n[3],s[4],.35);tie(s[4],n[4],.2)
  // drops to the houses
  for(const [p,us] of [[s[2],[86,98,104]],[s[3],[121,127,138]],[s[4],[152,159]]])for(const u of us)wire([p[0],y4(p[0],p[1])+p[2]-.7,p[1]],[u,rise(u,0)+3.5,-9.8],.2,.008,6)
  for(const [p,us] of [[n[1],[95,101,108]],[n[2],[127,133,141]],[n[3],[146,152,158]]])for(const u of us)wire([p[0],y4(p[0],p[1])+p[2]-.7,p[1]],[u,rise(u,0)+3.5,9.8],.2,.008,6)
  // Jalan Jiran 3: the lamp at the slatted gate and the dark pole by the white house
  const a=[56.25,21.4,7.4],b=[56.2,34.2,7.0];P(...a,false);P(...b,true);settle(y4(a[0],a[1]),()=>{const h=7.4;beam('iron',0x8d877e,[a[0],h-1.15,a[1]],[a[0]+.55,h-.72,a[1]],.03,5);beam('iron',0x8d877e,[a[0]+.55,h-.72,a[1]],[a[0]+1.15,h-.66,a[1]],.028,5);box('iron',0x6a716d,a[0]+1.05,h-.75,a[1]-.12,a[0]+1.7,h-.61,a[1]+.12)})
  tie(n[0],a,.25);tie(a,b,.2);wire([b[0],y4(b[0],b[1])+6.7,b[1]],[56.55,6.9,46.75],.2)
  // Jalan Jiran 5: lamps on the north side, dark poles on the south side
  const l=[[72.6,34.98,7.4],[97.2,34.98,7.4],[121.4,34.98,7.4],[146.2,34.98,7.4],[168.9,35.9,7.6]],d=[[83.4,29.0,7.2],[115.5,29.0,7.0],[140.6,29.0,7.0],[170.3,27.2,7.6]]
  for(const i of [3,4])P(...l[i],false,-1);for(const q of d.slice(0,3))P(...q,true);P(...d[3],false);for(let i=3;i<5;i++)tie(l[i-1],l[i],.55);for(let i=1;i<4;i++)tie(d[i-1],d[i],.6);tie(l[0],d[0],.1);tie(l[1],d[1],.25);tie(l[2],d[1],.05,1);tie(l[3],d[2],.05,1);tie(l[4],d[3],.1)
  for(const [p,us,z] of [[d[0],[79,86,92],26],[d[1],[109,118,123],26],[d[2],[134,142,149],26],[l[1],[92,100],38.8],[l[3],[141,150],38.8]])for(const u of us)wire([p[0],y4(p[0],p[1])+p[2]-.7,p[1]],[u,rise(u,z)+3.2,z],.15,.008,5)
  // Jalan Jiran 4
  const j=[[170.6,-52,8.0],[170.6,-24,8.0],[168.3,7.4,7.8],[170.3,27.2,7.6],[170.9,41.8,8.0],[170.6,66,8.0]],arm=(x,z,h)=>settle(y4(x,z),()=>{beam('iron',0x8d877e,[x,h-1.1,z],[x+.9,h-.7,z],.032,5);box('iron',0x6a716d,x+.8,h-.78,z-.13,x+1.55,h-.63,z+.13)})
  for(const i of [0,1,4,5])P(...j[i],false);for(const i of [1,3,4])arm(...j[i]);for(let i=1;i<6;i++)tie(j[i-1],j[i],.5,3);const w=[[180.6,6.4,7.6],[180.6,27.8,7.6]];for(const q of w)P(...q,false);tie(j[2],w[0],.2);tie(w[0],s[5],.3);tie(w[0],w[1],.4);tie(j[3],w[1],.2)
  // name plates of the roads
  const name=(x,z,a,q)=>settle(y4(x,z)+.03,()=>k.streetName(x,z,a,q));name(168.9,-4.55,.2,6);name(64.6,4.75,-.35,3);name(169.9,28.6,-.5,5);name(170.4,35.5,.5,5);name(180.2,28.3,.4,5)
}
k.out.lamps=[[92.6,rise(92.6,0)+6.74,-3.37],[131.8,rise(131.8,0)+6.74,-3.32],[166,rise(166,0)+6.94,-3.57],[200.5,rise(200,0)+6.74,-3.42],[56.3,rise(56.3,7.2)+6.94,5.82],[57.63,rise(56.25,21.4)+6.74,21.4],[146.2,rise(146,35)+6.74,33.6],[168.9,rise(169,36)+6.94,34.52],[171.8,y4(170.6,-24)+7.3,-24],[171.5,y4(170.3,27.2)+6.9,27.2],[172.1,y4(170.9,41.8)+7.3,41.8]]
{ // trees on the slope behind the houses of Jalan Jiran 6
  for(const [x,z,h,r] of [[99,-27,7.5,3],[107,-30,8.4,3.3],[115,-26,7.0,2.8],[124,-31,8.6,3.4],[133,-27,7.4,2.9],[142,-31,8.4,3.3],[151,-27,7.2,2.8],[160,-31,8.0,3.1],[103,-41,9,3.6],[120,-43,9.5,3.8],[138,-42,9,3.6],[155,-44,9.4,3.7]])settle(rise(x,0)+.3,()=>{beam('stucco',0x5b4d3d,[x,-.6,z],[x,h*.5,z],.18,6);for(const [a,c,q,k] of [[0,0,.72,.8],[-.55,.2,.55,.62],[.55,-.1,.56,.64],[.1,.5,.58,.6],[0,-.5,.5,.58]])crown(x+a*r,h*q,z+c*r,r*k,h*.20,r*k,54,.52,.66)})
}
{ // where the main road goes out of sight
  let n=0;for(const [x,X,z,Z,d] of [[150,170,-66,-54,5],[181.5,205,-66,-54,5],[181.5,240,-52,-26,8],[150,169,62,100,8],[181.5,200,76,100,7],[172,186,101,106,4],[168,186,-70,-66,4]])for(let a=x;a<X;a+=d)for(let b=z;b<Z;b+=d){const px=a+vary(0,d*.6),pz=b+vary(0,d*.6),h=vary(5.6,8.8),r=vary(2.2,3.4);n++;settle(y4(px,pz)-.1,()=>{beam('stucco',0x574a3b,[px,-.4,pz],[px,h*.5,pz],.16,5);crown(px,h*.68,pz,r,h*.26,r,60,.62,vary(.58,.72));crown(px+r*.3,h*.86,pz-r*.2,r*.6,h*.16,r*.6,26,.55,.72)})}
}
// ---------------------------------------------------------------- JALAN JIRAN, the lower road, from the corner house 1304 to 1291 on Jalan Jiran 4
// From Jalan Jiran 3 on the road swings a little to the north, which leaves the houses on its left their long ramps.
const swing=x=>{const t=Math.min(1,Math.max(0,(x-64)/20));return 1.56*t*t*(3-2*t)},JS=x=>51.72+swing(x),JN=x=>58.28+1.0*swing(x)/1.56,JM=x=>(JS(x)+JN(x))/2,lowY=x=>rise(x,54)+(x>166?.020-.016*Math.min(1,(x-166)/5):.020)
const PX=i=>83.4+6.88*i
{
  const X0=64.02,X1=J4[0]+.02,n=44,yellow=0xc9962f,white=0xdedbd0
  for(let i=0;i<n;i++){const a=X0+(X1-X0)*i/n,b=X0+(X1-X0)*(i+1)/n;for(let j=0;j<3;j++){const z=(x,k)=>JS(x)+(JN(x)-JS(x))*k/3,t=vary(.95,1.04);lay('road',TAR.map(v=>v*t),[[a,z(a,j)],[b,z(b,j)],[b,z(b,j+1)],[a,z(a,j+1)]].map(([x,q])=>[x,lowY(x),q]))}}
  const on=(c,q,h=.006)=>lay('solid',c,q.map(([x,z])=>[x,lowY(x)+h,z]))
  for(let x=67.9;x<163;x+=3.6)on(white,[[x,JM(x)-.055],[x+1.8,JM(x+1.8)-.055],[x+1.8,JM(x+1.8)+.055],[x,JM(x)+.055]])
  for(let i=0;i<60;i++){const x=vary(70,166),z=JM(x)+vary(-2.6,2.6),w=vary(.3,1.3),h=vary(.15,.6),c=pick([TAR.map(v=>v*.8),PATCH,TAR.map(v=>v*1.16)]);lay('road',c,[[x-w,z-h],[x+w*.8,z-h*.8],[x+w,z+h],[x-w*.7,z+h*.9]].map(([a,b])=>[a,lowY(a)+.003,b]))}
  for(let i=0;i<34;i++){let x=vary(70,166),z=JM(x)+vary(-2.5,2.5),a=R()*6;for(let j=0;j<7;j++){const X=x+Math.cos(a)*.35,Z=z+Math.sin(a)*.3;a+=vary(-.7,.7);if(Math.abs(Z-JM(X))>2.8)break;on(0x2c2b28,[[x,z],[X,Z],[X+.012,Z+.012],[x+.012,z+.012]],.005);x=X;z=Z}}
  // thick yellow strips that warn of the hump, lane by lane
  for(const [x0,s] of [[75.2,-1],[85.4,1],[132.6,-1],[143,1]])for(let i=0;i<6;i++){const x=x0+i*1.72,e=s<0?JS(x)+.12:JN(x)-.12,m=JM(x)+s*.22;on(yellow,[[x,Math.min(e,m)],[x+.42,Math.min(e,m)],[x+.42,Math.max(e,m)],[x,Math.max(e,m)]])}
  // the mouth at Jalan Jiran 4: two-way arrow, the arrow for who turns in, give-way lines
  const arrow=(x,z,d,heads)=>{const w=.10,P=(u,v)=>[x+d*u,z+v];on(white,[P(-1.5,-w),P(0,-w),P(0,w),P(-1.5,w)]);for(const h of heads){if(!h){on(white,[P(0,-w),P(.5,-w),P(.5,w),P(0,w)]);on(white,[P(.5,-.42),P(1.35,0),P(1.35,0),P(.5,.42)])}else{for(let i=0;i<5;i++){const t=j=>j*PI/10,c=(j,r)=>P(-.6+r*Math.sin(t(j)),h*(.62-r*Math.cos(t(j))));on(white,[c(i,.54),c(i+1,.54),c(i+1,.72),c(i,.72)])}on(white,[P(-.36,h*.62),P(.36,h*.62),P(.0,h*1.3),P(.0,h*1.3)])}}}
  arrow(167.0,54.75,1,[1,-1]);arrow(165.2,57.8,-1,[0]);for(const d of [0,.45])on(white,[[170.1+d,53.4],[170.3+d,53.4],[170.3+d,56.1],[170.1+d,56.1]])
  on(white,[[163.4,56.22],[170.0,56.22],[170.0,56.33],[163.4,56.33]])
  for(const [x,z,s] of [[J4[0],53.28,-1],[J4[0],59.28,1]])for(let i=0;i<7;i++){const r=1.9,p=j=>{const a=j*PI/14;return [x-r*(1-Math.sin(a)),z+s*r*(1-Math.cos(a))]};lay('road',TAR,[[x+.05,z-s*.05],p(i),p(i+1),p(i+1)].map(([a,b])=>[a,rise(a,b)+.058,b]))}
  // grass on the right as far as the trees
  for(let x=64;x<171.4;x+=3.58){const b=Math.min(171.6,x+3.58);for(let j=0;j<3;j++){const z=(q,k)=>k?59.28+k*1.9:JN(q)-.03,t=vary(.9,1.05);lay('grass',TURF.map(v=>v*t),[[x,z(x,j)],[b,z(b,j)],[b,z(b,j+1)],[x,z(x,j+1)]].map(([p,q])=>[p,rise(p,q)+.028+(j?.012:0),q]))}}
  sheet('grass',TURF.map(v=>v*.9),110,64.9,171.6,100,(x,z)=>rise(x,z)+.02-.012*Math.max(0,z-66),6)
}
// ---- before 1304 and the grey house: the ground between their gates and the new edge
{
  const q=(x,z)=>rise(x,z)+.022+.082*Math.max(0,Math.min(1,(JS(x)-z)/Math.max(.3,JS(x)-51.0)))
  const piece=(id,c,x,X,z0,z1,up=0)=>{const n=Math.max(1,Math.ceil((X-x)/1.4));for(let i=0;i<n;i++){const a=x+(X-x)*i/n,b=x+(X-x)*(i+1)/n,t=vary(.94,1.05);lay(id,c.map(v=>v*t),[[a,z0(a)],[b,z0(b)],[b,z1(b)],[a,z1(a)]].map(([p,e])=>[p,q(p,e)+up,e]))}}
  const at=z=>()=>z,mid=x=>Math.min(51.95,JS(x)),edge=x=>JS(x)+.03
  piece('grass',TURF.map(v=>v*.85),63.7,67.5,at(50.9),edge);piece('squares',[1.35,.86,.66],67.5,71.3,at(50.9),mid,.004);piece('cement',OLD,67.5,71.3,mid,edge);piece('cement',OLD.map(v=>v*.8),71.3,76.25,at(50.9),edge);piece('pebble',[.80,.79,.74],76.25,83.4,at(50.9),edge)
  for(let x=66.6;x<71.5;x+=.7)lay('solid',0xd9d6ca,[[x,JS(x)-.05],[x+.7,JS(x+.7)-.05],[x+.7,JS(x+.7)+.03],[x,JS(x)+.03]].map(([a,b])=>[a,q(a,b)+.006,b]))
  // 1304: gate of two leaves that climb to the finial in the middle, with scrolls; low orange walls beside the ramp
  const rose=0xb0503f,g=51.0,b=rise(69.3,51)+.10
  settle(b,()=>{for(const [x0,x1] of [[67.78,69.32],[69.38,70.92]]){const s=x0<69?1:-1,T=x=>{const t=(s>0?x-x0:x1-x)/(x1-x0);return 1.34+.42*t*t}
    for(const x of [x0,x1-.06])box('iron',rose,x,.05,g-.03,x+.06,T(x+.03)+.04,g+.03);for(const y of [.05,.62,.78])box('iron',rose,x0,y,g-.02,x1,y+.045,g+.02);for(let i=0;i<8;i++){const p=x0+(x1-x0)*i/8,r=x0+(x1-x0)*(i+1)/8;beam('iron',rose,[p,T(p),g],[r,T(r),g],.024,5)}
    for(let x=x0+.13;x<x1-.06;x+=.105){beam('iron',rose,[x,.8,g],[x,T(x)+.05,g],.011,5);beam('iron',rose,[x,1.12,g],[x,1.2,g],.019,5);ball(x,T(x)+.07,g,.022,rose)}for(let x=x0+.1;x<x1-.05;x+=.07)beam('iron',rose,[x,.07,g],[x,.62,g],.008,4)
    for(let k=0;k<4;k++){const c=x0+.25+k*.36;let o;for(let i=0;i<=7;i++){const a=i*.9,w=.075*(1-i/10),p=[c+w*Math.cos(a),.72+w*.8*Math.sin(a),g+.02];if(o)beam('iron',rose,o,p,.008,3);o=p}}}
    ball(69.35,1.90,g,.05,rose);box('solid',0x77756d,69.25,.80,g+.02,69.45,.86,g+.05);box('solid',0x2a1f18,71.02,.92,g+.245,71.42,.965,g+.255);box('solid',0xe2e0d4,71.08,1.32,g+.245,71.22,1.44,g+.26);box('solid',0x6a2a24,71.2,1.50,g+.245,71.45,1.57,g+.26)})
  for(const [x,X] of [[67.25,67.45],[71.25,71.45]])for(let i=0;i<2;i++){const z=51.25+i*.55,Z=z+.55;for(const e of [x,X])poly('plaster',[1.55,.62,.09],[e===x?-1:1,0,0],[e,q(e,z)-.3,z],[e,q(e,Z)-.3,Z],[e,q(e,Z)+.24,Z],[e,q(e,z)+.24,z]);poly('plaster',[1.7,.70,.12],UP,[x,q(x,z)+.24,z],[X,q(X,z)+.24,z],[X,q(X,Z)+.24,Z],[x,q(x,Z)+.24,Z]);if(i)poly('plaster',[1.5,.60,.09],[0,0,1],[x,q(x,Z)-.3,Z],[X,q(X,Z)-.3,Z],[X,q(X,Z)+.24,Z],[x,q(x,Z)+.24,Z])}
  // rubbish bags under the jambu tree, tyre tubs and pots at the foot of the grey pier
  settle(q(74,52),()=>{for(const [x,z,r] of [[74.3,52.1,.2],[74.7,52.3,.17]]){ball(x,r*.6,z,r*.85,0xb9b04a);ball(x+r*.5,r*.45,z+r*.3,r*.6,0xaaa23f);ball(x-.03,r*1.45,z,r*.3,0xc4bb58)};for(const [x,z] of [[75.3,51.9],[75.8,52.0]]){beam('solid',0x1c1d1f,[x,0,z],[x,.22,z],.27,12);beam('solid',0x26282b,[x,.22,z],[x,.52,z],.2,12)}})
}
// the great mango tree on the corner, its boughs over both roads
settle(rise(64.9,51.3),()=>{
  const x=64.75,z=51.25,bark=0x564738,f=[x,1.95,z];for(const [y,Y,r] of [[-.2,.22,.37],[.1,.6,.325],[.5,1.1,.295],[1,2.0,.27]])beam('stucco',bark,[x-.06+.03*y,y,z+.05],[x-.06+.03*Y,Y,z+.05],r,11)
  for(const [a,b,y,r] of [[0,0,7.6,1.9],[2.3,.5,6.4,1.8],[-1.9,1.2,6.2,1.7],[.6,2.3,5.6,1.7],[.4,-2.2,6.3,1.8],[3.9,-.9,5.0,1.6],[-3.0,-.8,5.0,1.5],[2.6,2.2,4.7,1.4],[-1.3,2.7,4.7,1.35],[3.2,-2.9,5.1,1.5],[-1.9,-2.9,5.2,1.5],[1.2,-4.3,4.9,1.4],[.2,.2,5.2,1.6]]){
    const c=[x+a,y,z+b],m=[x+a*.42,2.0+(y-2.0)*.45,z+b*.42];beam('stucco',bark,f,m,.11,6);beam('stucco',bark,m,c,.06,5);ball(...c,r*.48,0x161f0f);leaves(...c,r,r*.66,r,120,.36,.84);leaves(c[0],c[1]-r*.42,c[2],r*.9,r*.34,r*.9,40,.32,.60)}
})
// ---- the row
{
  const f=JJ,GREY_=[.86,.88,.88],pale=[1.06,1.05,.99],lot_=(i,q)=>house(f,PX(i),PX(i+1),{rear:i+2,ph:1.2,party:[PX(i)],...q}),cemen=[1.02,1.0,.92],gold=0xc9a24a
  // a garden wall with upright openings, framed if edge is given
  const slits=(n,c,o={})=>({k:'do',w:o.w,fn:(a,b)=>{const d=f.G-.07,D=f.G+.09,h=o.h||1.45,lo=.45,hi=h-.22,w=.17;bx(f,'plaster',c,a,-.5,d,b,lo,D);bx(f,'plaster',c,a,hi,d,b,h,D);bx(f,'plaster',tint(c,1.08),a,h,d-.03,b,h+.05,D+.03);let p=a;for(let i=0;i<n;i++){const u=a+(b-a)*(i+.6)/(n+.2);bx(f,'plaster',c,p,lo,d,u-w/2,hi,D);p=u+w/2;if(o.edge)for(const [A,B,y,Y] of [[u-w/2-.05,u-w/2,lo-.05,hi+.05],[u+w/2,u+w/2+.05,lo-.05,hi+.05],[u-w/2,u+w/2,lo-.05,lo],[u-w/2,u+w/2,hi,hi+.05]])bx(f,'plaster',o.edge,A,y,d-.02,B,Y,D+.01)}bx(f,'plaster',c,p,lo,d,b,hi,D);if(o.old)mould(f,a,b,h,d-.004,6,.5)}})
  const globe=(f,u,y,r=.16,c=0xeeeae0)=>{const [x,,z]=f.P(u,0,f.G+.02);ball(x,y+r*.9,z,r,c);beam('solid',0xd9d5ca,[x,y,z],[x,y+.04,z],.07,8)}
  const blackBin=(u,d,r=.2,h=.55)=>drum(f,u,d,0x1f2124,r,h)
  // 1302: grey rendered front with a white box on the roof, lotus lamps; a screen of square holes, overgrown, pots along its top
  lot_(0,{w:GREY_,roof:BROWN,p:{t:'slab',c:[.82,.84,.84],th:.55,top:3.1,lip:[.24,.26,.28]},win:[[5.3,1.1,1.0,1.3,0x1f2022,1],[6.3,1.1,.6,1.3,0x1f2022,1]],door:[3.9,0x17181a],in_:(u,H)=>{bx(f,'plaster',[1.28,1.28,1.24],u(.1),3.1,H-.2,u(6.8),4.35,D_(1.4));bx(f,'plaster',[.5,.52,.54],u(.0),4.35,H-.35,u(6.88),4.5,D_(1.5));bx(f,'solid',0x15120f,u(.4),.6,H-.06,u(3.2),2.4,H-.02);for(const a of [1.2,2.7]){const [x,,z]=f.P(u(a),0,f.p+.5);beam('iron',0x3a2a20,[x,2.5,z],[x,2.25,z],.006,3);for(let i=0;i<7;i++)leaves(x,2.14,z,.16,.09,.16,3,.1,1);dyed([2.6,1.5,.35],()=>leaves(x,2.14,z,.18,.1,.18,16,.13,1.3))}plate(f,u(1.0),3.9,f.p+.6,.42,0x34373a);potRow(f,u(3.4),u(6.6),f.G+.45,6,.17);for(let i=0;i<5;i++){const [x,,z]=f.P(u(.3+i*.35),0,f.G+.5);settle(.27,()=>dyed([1.1,1.1,.8],()=>leaves(x,1.1+.2*(i%2),z,.22,.45,.2,20,.12,1)))}},
    fence:[P_(.62,GREY,{h:1.55,cap:{c:[.6,.62,.62]}}),G_(2.3,0x3d4754,{n:2,h:1.5,m:[.5,1.0],s:.2}),P_(.2,pale,{h:1.5,cap:0}),{k:'do',w:3.5,fn:(a,b)=>{const c=[.66,.68,.58],d=f.G-.05,D=f.G+.07,m=14;bx(f,'plaster',pale.map(v=>v*.8),a,-.5,d,b,.22,D);for(let i=0;i<=m;i++){const u=a+(b-a)*i/m;bx(f,'cement',c,u-.045,.2,d,u+.045,1.42,D)}for(let j=0;j<=7;j++){const y=.2+j*.172;bx(f,'cement',c,a,y,d+.01,b,y+.05,D-.01)}bx(f,'cement',OLD,a,1.42,d-.05,b,1.47,D+.05);for(let i=0;i<9;i++){const [x,,z]=f.P(a+.2+i*.38,0,f.G);beam('solid',0xe6e4dc,[x,1.47,z],[x,1.62,z],.10,8);leaves(x,1.74,z,.2,.12,.16,12,.1,1.1);if(i%3===0)petals(x,1.76,z,.2,.12,.16,8,[0xd88a7a,0xe0a890],.05)}}},P_(0,pale,{h:1.55,cap:0})],
    v:[[0,3.05,'cement',cemen],[3.05,6.88,'grass',TURF.map(v=>v*.8)]],out_:u=>{
      for(let i=0;i<10;i++){const a=i*PI/20,p=[u(3.25)+.9-.9*Math.cos(a),3.0+.0],g=[u(3.2)+.9*(1-Math.cos(a)),4.0-.9*Math.sin(a)];grow(f,g[0],g[1],(x,z)=>box('cement',[.52,.50,.45],x-.10,-.05,z-.1,x+.10,.17,z+.1))}for(let i=0;i<14;i++)grow(f,u(4.15+i*.2),3.1,(x,z)=>box('cement',[.52,.50,.45],x-.11,-.05,z-.07,x+.11,.17,z+.07))
      // the pale tree in tiers, fern, dracaena, creeper with violet flowers
      grow(f,u(4.5),4.0,(x,z)=>{beam('stucco',0x6a5a48,[x,-.1,z],[x,6.0,z],.075,7);for(let i=0;i<7;i++){const y=1.8+i*.62,r=2.3-.27*i;for(let j=0;j<7;j++){const a=j*.8976+i*.5;beam('stucco',0x6a5a48,[x,y-.15,z],[x+Math.cos(a)*r,y+.08,z+Math.sin(a)*r*.75],.016,4);dyed([1.75,1.6,1.05],()=>leaves(x+Math.cos(a)*r*.62,y+.07,z+Math.sin(a)*r*.47,r*.36,.05,r*.3,20,.10,1.2))}}})
      grow(f,u(3.9),3.6,(x,z)=>rosette(x,.05,z,18,.95,.15,[0x6f9a3a,0x8ab04a,0x7aa642],.75,1.35));grow(f,u(5.9),4.3,(x,z)=>{for(const [a,h] of [[0,1.6],[.3,1.2],[-.25,1.0]]){beam('stucco',0x6d5b41,[x+a,0,z],[x+a*1.3,h,z],.03,5);rosette(x+a*1.3,h*.75,z,34,.6,.05,[0x2f5a26,0x3f6f2e,0x274d20],1.1,1.0)}})
      grow(f,u(5.3),4.75,(x,z)=>{bush(x,z,1.0,.7,70,.9);petals(x,.7,z,.7,.4,.4,12,[0x6a55b0,0x7d68c0],.05)});bin(f,u(3.35),4.4,0x4f8a7a);potRow(f,u(4.9),u(6.7),4.85,4,.2)}})
  function D_(k){return f.H+k}
  // 1301: peach, folding doors with orange frames, old wall with three openings, peach gate, wide white ramp
  const peach=[1.52,1.16,.92],or=0xc98a62
  lot_(1,{w:peach,p:{t:'slab',old:10,c:WORN,posts:[3.5],pc:peach,pw:.07},win:[[1.4,.9,2.3,1.5,0xd8a888,4]],ac:[5.6],dish:[5.0],in_:(u,H)=>{folding(f,H,u(4.9),2.1,2.05,or,0x8a7a62,4);breeze(f,u(3.9),u(6.3),2.42,2.7,H-.04,[1.5,1.05,.78]);bx(f,'plaster',peach,u(6.74),.2,f.p,u(6.88),2.8,H);bx(f,'plaster',peach,u(6.78),.2,f.G,u(6.88),1.35,f.p)},
    fence:[slits(3,[1.06,.94,.76],{w:3.1,h:1.35,old:1,edge:pale}),P_(.3,peach,{h:1.35}),G_(0,0xd8a083,{h:1.3,s:.125,spike:.09,m:[.55,1.0]}),P_(.55,peach,{h:1.45,old:1,cap:{c:[1.2,.95,.72]}})],v:[[0,3.35,'grass',TURF.map(v=>v*.85)],[3.35,6.88,'cement',cemen]],
    out_:u=>{for(let i=0;i<16;i++)grow(f,u(.1+i*.2),3.12,(x,z)=>box('cement',[.5,.48,.43],x-.11,-.05,z-.07,x+.11,.17,z+.07));for(let i=0;i<9;i++)grow(f,u(3.34)-.02*(i%2),3.15+i*.2,(x,z)=>box('cement',[.5,.48,.43],x-.08,-.05,z-.11,x+.08,.19,z+.11));blackBin(u(3.05),4.75,.21,.62);grow(f,u(2.3),4.3,(x,z)=>{for(const [a,b] of [[.1,.1],[-.15,.05],[.2,-.1]])beam('stucco',0x6a5a48,[x,-.05,z],[x+a*3,1.5,z+b*2],.025,5);for(const [a,y,r] of [[.2,1.5,.5],[-.35,1.15,.45],[.5,1.0,.4],[.1,2.0,.4]])dyed([1.5,1.3,.8],()=>leaves(x+a,y,z,r,r*.45,r*.7,46,.10,1.15))});grow(f,u(.8),4.5,(x,z)=>{beam('stucco',0x6d5b41,[x,0,z],[x,1.1,z],.03,5);rosette(x,.9,z,40,.7,.05,[0x274d20,0x3f6f2e],1.1,1.1);rosette(x+.5,.1,z-.1,16,.6,.05,[0x8a9a55],1,1.3)});cheek(f,u(6.72),3.2,5.0,WORN,.14,.16);onCracks(u(3.5),u(6.8))}})
  function onCracks(a,b,d=3.05,D=4.9,n=7,y=.007){for(let i=0;i<n;i++){let u=vary(a,b),e=vary(d,D),t=R()*6;for(let j=0;j<6;j++){const U=u+Math.cos(t)*.35,E=e+Math.sin(t)*.28;t+=vary(-.8,.8);if(U<a||U>b||E<d||E>D)break;const h=(p,q)=>f.P(p,gy(f,p,q)+y,q);poly('solid',0x54524a,UP,h(u,e),h(U,E),h(U+.012,E+.012),h(u+.012,e+.012));u=U;e=E}}}
  // 1300: red awning on white posts, lanterns, brown arched gate with green leaves and yellow flowers, cream wall with framed openings
  const cream=[1.18,1.08,.90],wood=0x6a3a2c
  lot_(2,{w:[1.10,1.0,.84],p:{t:'slab',old:0,c:WHITE,posts:[]},in_:(u,H)=>{for(const s of [1,-1])pg(f,'sheet',s>0?[1.95,.52,.46]:[1.0,.9,.84],[0,s,-s*.5],[u(0),2.55+(s<0?-.015:0),f.p-.25],[u(6.88),2.55+(s<0?-.015:0),f.p-.25],[u(6.88),3.0+(s<0?-.015:0),f.p+.6],[u(0),3.0+(s<0?-.015:0),f.p+.6]);for(let i=0;i<34;i++){const a=u(i*.2023),b=u((i+1)*.2023);pg(f,'solid',i%2?0xa8403a:0xb54a42,[0,0,-1],[a,2.24,f.p-.27],[(a+b)/2,2.19,f.p-.27],[b,2.24,f.p-.27],[b,2.58,f.p-.26],[a,2.58,f.p-.26])}
      posts(f,[u(3.3)],f.p+.1,2.6,0xeeeeea,.085);posts(f,[u(6.55)],f.p-.1,2.5,0xdcd8cc,.05);grille(f.front(H),u(2.0),.5,2.9,1.9,0xe6e6e0,6,0xe6e6e0);win.push([...f.P(u(2.0),base+1.45,H-.1),2.9,1.9,2,1,1]);glass(f,H,u(5.2),.9,2.3,1.5,0xe6e6e0,5,0xe6e6e0);for(const a of [.9,3.9])lantern(f,u(a),2.15,f.p+.55,.19);bx(f,'solid',0x8f9698,u(1.3),.27,f.p+.9,u(2.3),.95,f.p+1.3)},
    fence:[P_(.55,pale,{h:1.5,lamp:1,cap:{c:WHITE}}),G_(2.95,wood,{t:'arch',e:.34,h:1.4,m:[.74],panel:0,s:.3,r:.008}),P_(.72,cream,{h:1.62,n:'1300',ny:1.33,slot:.82,cap:{c:WHITE,h:.12}}),slits(3,cream,{h:1.45,edge:WHITE})],v:[[0,6.88,'squares',[1.05,1.0,.92],4.15],[0,6.88,'cement',cemen,2.88,4.17]],
    out_:u=>{settle(base,()=>{for(let i=0;i<4;i++){const a=u(.6+i*.72),b=a+.66;for(let j=0;j<5;j++)bx(f,'stucco',[.50,.40,.30],a+.03+j*.125,.32,f.G-.0,a+.13+j*.125,.74,f.G+.04);let x0=(a+b)/2,y=.78;const d=f.G-.03;for(let k=0;k<4;k++){const X=x0+.12*(k%2?-1:1),Y=y+.19;rod(f,'iron',0x8a4a38,[x0,y,d],[X,Y,d],.008,3);for(const s of [-1,1]){const q=(m,n)=>[X+s*m,Y+n,d-.01];pg(f,'solid',[0x4f9a80,0x6fb096][k%2],[0,0,-1],q(.02,0),q(.11,.07),q(.20,.06),q(.12,-.01))}if(k%2){for(let m=0;m<5;m++){const t=m*1.257;pg(f,'solid',0xd8b24a,[0,0,-1],[X,Y+.08,d-.02],[X+.05*Math.cos(t-.4),Y+.08+.05*Math.sin(t-.4),d-.02],[X+.07*Math.cos(t),Y+.08+.07*Math.sin(t),d-.02],[X+.05*Math.cos(t+.4),Y+.08+.05*Math.sin(t+.4),d-.02])}}x0=X;y=Y}}
        {const m=u(4.1)-.24,d=f.G+.02;bx(f,'solid',0xb3322a,m-.22,1.74,d-.2,m+.22,1.95,d+.2);for(const s of [-1,1])pg(f,'tile',[2.4,.5,.42],UP,[m-.32,1.95,d+s*.3],[m+.32,1.95,d+s*.3],[m+.12,2.12,d],[m-.12,2.12,d]);bx(f,'solid',0xd8b24a,m+.02,2.1,d-.03,m+.16,2.22,d+.03)}})
      for(const [a,d,h,c] of [[4.55,4.75,1.5,[1.9,.7,.5]],[5.0,4.6,1.1,[1,1,1]],[4.7,4.35,.7,[1.1,1.1,.8]],[5.25,4.75,1.3,[1,1,1]]])grow(f,u(a),d,(x,z)=>{clay(x,z,.17,0,0xa8604a);beam('stucco',0x6d5b41,[x,.2,z],[x+.05,h*.8,z],.012,4);dyed(c,()=>leaves(x,h*.62,z,.26,h*.34,.24,34,.12,1.05))});grow(f,u(5.05),4.3,(x,z)=>leaves(x,.25,z,.35,.22,.25,30,.10,1.1));bin(f,u(5.75),4.72,0x4f8a72);onCracks(u(.2),u(6.6),2.95,4.1)}})
  // 1299: tiled canopy on a deep beam, khaki wall with openings, two dark green tiled piers, brown gate with red flowers
  const khaki=[1.0,.90,.66],bottle=[.16,.21,.18]
  lot_(3,{w:khaki,p:{t:'slab',c:khaki,th:.35,top:2.95,posts:[.25,6.6],pw:.15},win:[[1.6,1,1.5,1.35,0x2b2a28,2]],door:[3.6,0x2a1f1a,1.6],dish:[6.0],in_:(u,H)=>{tileAwning(f,u(-.05),u(6.9),f.p-.55,f.p+1.3,2.78,3.42,[1.9,.98,.84]);for(let i=0;i<9;i++)rod(f,'stucco',0x4a3428,[u(.3+i*.78),2.7,f.p-.5],[u(.3+i*.78),2.95,f.p+.1],.035,4);for(const a of [1.9,5.2])lantern(f,u(a),2.15,f.p+.6,.17);bx(f,'solid',0x2f5fa8,u(.9),.3,H-.5,u(1.0),2.0,H-.45);bx(f,'solid',0x15120f,u(4.7),.5,H-.05,u(6.5),2.3,H-.02)},
    fence:[slits(3,khaki.map(v=>v*.92),{w:2.35,h:1.42}),P_(.62,bottle,{id:'squares',h:1.52,n:'1299',ny:1.36,slot:.92,cap:{id:'plaster',c:[.62,.55,.44]}}),G_(0,0x6a4a38,{t:'arch',e:.38,h:1.34,m:[.80],panel:.78,pc:[.62,.42,.32],s:.15,low:1}),P_(.55,bottle,{id:'squares',h:1.52,cap:{id:'plaster',c:[.62,.55,.44]}})],v:[[0,2.4,'cement',OLD],[2.4,6.88,'squares',[.74,.84,.76],3.95],[2.4,6.88,'cement',cemen,2.88,3.97]],
    out_:u=>{settle(base,()=>{globe(f,u(2.75),1.6,.17);globe(f,u(6.6),1.6,.17);for(const a of [2.5,6.38]){const [x,,z]=f.P(u(a),0,f.G+.05);clay(x,z,.10,0,0xa8764e,1.6);rosette(x,1.72,z,12,.28,.04,[0x6f9a3a,0x8ab04a],.7,1.3)}for(let i=0;i<14;i++){const a=u(3.2+i*.22);ball(...f.P(a,1.0+.3*((i*7)%5)/5,f.G-.02),.022,0xb3261c)}});grow(f,u(.35),4.75,(x,z)=>{box('brick',[1.1,.72,.58],x-.1,0,z-.18,x+.9,.34,z+.25);clay(x+.55,z,.2,0,0xb0704e,.36);clay(x+.55,z,.17,0,0xb87a58,.58)});for(const [a,d,r,c,p] of [[.5,4.1,.2,0xa8604a,.5],[1.0,3.95,.22,0xa8604a,0],[1.45,4.2,.17,0xb0704e,0],[.95,3.6,.17,0x8a8a88,0]])grow(f,u(a),d,(x,z)=>clay(x,z,r,p,c));blackBin(u(1.35),3.4,.2,.52);blackBin(u(1.3),3.95,.2,.3);onCracks(u(.2),u(6.6),2.95,3.9,9)}})
  // 1298: white porch under brown eaves, silver gate that rises to the middle, white globes, a car inside
  lot_(4,{roof:[1.5,.92,.80],w:WHITE,p:{t:'slab',c:WHITE,posts:[.2,4.3],pw:.11,round:.10,th:.2},win:[[2.6,1,1.9,1.35,0x8f9496,4,0x8f9496],[5.2,1,1.5,1.3,0x8f9496,3,0x8f9496]],fid:'squares',floor:[1.25,.82,.62],in_:(u,H)=>{const e=[1.5,.92,.80];pg(f,'tile',e,UP,[u(0),2.98,f.p-.5],[u(6.88),2.98,f.p-.5],[u(6.88),3.6,f.p+1.6],[u(0),3.6,f.p+1.6]);pg(f,'stucco',[.42,.28,.22],[0,-1,0],[u(0),2.95,f.p-.5],[u(6.88),2.95,f.p-.5],[u(6.88),3.3,f.p+.7],[u(0),3.3,f.p+.7]);bx(f,'stucco',0x4a2c22,u(0),2.86,f.p-.52,u(6.88),3.0,f.p-.46);for(let i=0;i<9;i++)rod(f,'stucco',0x4a2c22,[u(.2+i*.8),2.9,f.p-.48],[u(.2+i*.8),3.1,f.p+.2],.035,4);bannerOn(f,u(1.45),.95,.2,1.45,H);bannerOn(f,u(3.75),.95,.2,1.45,H);door(f,H,u(.75),0x39424a,.9);bx(f,'solid',0x4f7fa8,u(5.9),1.3,H-.05,u(6.5),2.0,H-.03)},
    fence:[P_(.62,WHITE,{h:1.45,old:1}),G_(4.0,0x9fa4a2,{t:'arch',e:.40,h:1.28,m:[.74],s:.13,r:.016}),P_(.72,WHITE,{h:1.45,old:1,slot:.95}),W_(0,WORN,1.25,{old:1})],v:[[0,6.88,'cement',cemen.map(v=>v*.93)]],out_:u=>{settle(base,()=>{globe(f,u(.31),1.53,.18);globe(f,u(4.98),1.53,.18);for(let i=0;i<4;i++){const c=[0x8a7fa0,0xe2e0da,0x2f4a9a,0x8fb09a][i];pg(f,'solid',c,[0,0,-1],[u(2.9+i*.42),.25,f.G-.05],[u(3.2+i*.42),.25,f.G-.05],[u(3.2+i*.42),.72,f.G-.03],[u(2.9+i*.42),.72,f.G-.03])}});blackBin(u(5.6),4.6,.21,.62);blackBin(u(5.9),3.85,.21,.58);bin(f,u(6.25),4.5,0x6f9a94);onCracks(u(.2),u(6.6),2.95,4.9,12)}})
  // 1297: blue tiled awning over arches, wall of white painted bricks, black gate with gold, two round stacks of bricks
  const blue=[.17,.42,1.45]
  const blueTop=(u,a,b)=>roll(f,u(a),u(b),f.p-.55,f.p+.7,2.44,2.95,blue)
  lot_(5,{roof:[.62,.74,1.0],w:GREY_,p:{t:'arch',a:[[.35,4.0,2.3,.55],[4.4,6.5,2.3,.4]],c:GREY_},win:[[2.0,.9,2.9,1.45,0x1d1b18,3]],door:[5.3,0x1d1b18],dish:[1.2],vent:[.6],in_:(u,H)=>{blueTop(u,-.05,6.88);loft_(u);for(const a of [4.2,6.7]){const [x,,z]=f.P(u(a),0,f.p-.08);beam('solid',0x1c1d1f,[x,2.05,z],[x,2.3,z],.06,6);box('solid',0xd9d2b8,x-.05,1.95,z-.05,x+.05,2.1,z+.05)}
      function loft_(u){bx(f,'plaster',WORN,u(.6),2.95,f.p+.5,u(4.4),3.65,f.H+.6);pg(f,'tile',[1.1,.72,.60],[0,.5,-1],[u(4.5),3.0,f.p+.2],[u(6.88),3.0,f.p+.2],[u(6.88),3.9,f.p+.7],[u(4.5),3.9,f.p+.7]);bx(f,'plaster',WORN,u(4.5),2.95,f.p+.7,u(6.88),3.9,f.H+.3)}},
    fence:[{k:'do',w:1.7,fn:(a,b)=>{bx(f,'plaster',WHITE,a,-.5,f.G-.07,b,.95,f.G+.09);for(let j=0;j<5;j++)for(let i=0;i<6;i++){const w=(b-a)/5.5,p=a+(i-(j%2)*.5)*w;bx(f,'plaster',[1.36,1.35,1.30],Math.max(a,p),.97+j*.1,f.G-.08,Math.min(b,p+w-.03),1.05+j*.1,f.G+.08)}bx(f,'solid',0x3a3a38,a,.95,f.G-.06,b,1.45,f.G+.06)}},W_(1.15,GREY_,1.45),P_(.48,GREY_,{h:1.5,slot:.9,cap:0}),G_(0,0x17181a,{t:'arch',e:.55,h:1.42,m:[.74,1.05],low:1,s:.13,band:[[.77,.26,gold],[1.1,.16,gold]],top:gold,rim:.13,tips:0xd8b25a}),P_(.48,GREY_,{h:1.5,cap:0})],v:[[0,2.7,'cement',cemen],[2.7,6.88,'squares',[.86,.85,.80],3.85],[2.7,6.88,'cement',cemen.map(v=>v*.95),2.88,3.87]],
    out_:u=>{grow(f,u(2.2),4.15,(x,z)=>{box('squares',[1.0,.72,.56],x-.55,-.2,z-.55,x+.75,.20,z+.5);for(const [a,b,n] of [[-.15,.05,8],[.42,-.05,10]])for(let j=0;j<n;j++)for(let i=0;i<8;i++){const t=(i+(j%2)*.5)*PI/4,c=Math.cos(t)*.24,s=Math.sin(t)*.24;box('brick',RED.map(v=>v*vary(.26,.5)),x+a+c-.085,.20+j*.085,z+b+s-.085,x+a+c+.085,.278+j*.085,z+b+s+.085)}});grow(f,u(1.55),3.75,(x,z)=>{clay(x,z,.19,0,0x7a5a48);beam('stucco',0x6d5b41,[x,.2,z],[x+.05,1.0,z],.012,4);leaves(x,.85,z,.22,.4,.2,40,.10,1.15)});onCracks(u(.2),u(6.6),2.95,3.8,5)}})
  // 1296: cream, brown shutters, blue awning that runs on, cream gate and rail; its front stands in the shade of the mango by the pole
  lot_(6,{w:CREAM,p:{t:'slab',c:WHITE,posts:[3.6],old:3},win:[[5.3,1,1.9,1.45,0x3a2a24,4]],door:[1.9,0x8a7a62,1.7],in_:(u,H)=>{blueTop(u,0,2.6);posts(f,[u(2.5)],f.p-.35,2.45,0xe2e1da,.05);tileAwning(f,u(4.0),u(6.88),f.p-.1,f.p+1.2,2.75,3.35,[1.5,.92,.80]);bx(f,'solid',0xb3261c,u(3.1),1.2,H-.1,u(3.35),1.7,H-.03);washing(f,u(4.2),u(6.3),1.45,f.G+.6,6)},
    fence:[P_(.3,pale,{h:1.3}),G_(3.0,0xd9cba8,{h:1.28,s:.125,m:[.4,.9],panel:0}),P_(.4,[.9,.86,.78],{h:1.4,old:1}),W_(0,[.86,.83,.76],.62,{id:'pebble',cap:1,rail:bar(0xe2d8bc,1.3,{s:.15,r:.016})})],v:[[0,3.5,'cement',cemen.map(v=>v*.92)],[3.5,6.88,'grass',TURF.map(v=>v*.72)]],
    out_:u=>{bin(f,u(.35),4.45,0x5f9a8a);bin(f,u(.95),4.5,0x6f9a94);for(let i=0;i<17;i++)grow(f,u(3.5+i*.2),3.06,(x,z)=>box('cement',[.6,.57,.50],x-.11,-.05,z-.08,x+.11,.16,z+.08));grow(f,u(4.7),4.0,(x,z)=>{for(const [a,b] of [[0,0],[.35,.1]])beam('stucco',0x564738,[x+a,-.1,z+b],[x+a*2,2.4,z+b],.10,7);for(const [a,b,y,r] of [[0,0,4.6,1.35],[-1.15,.3,3.9,1.15],[1.2,-.1,4.0,1.2],[.3,.7,3.5,1.1],[.2,-.7,3.6,1.1],[1.9,.3,3.4,.9],[-.4,0,3.3,1.1]]){beam('stucco',0x564738,[x+a*.2,2.2,z+b*.2],[x+a,y,z+b],.05,5);ball(x+a,y,z+b,r*.45,0x161f0f);leaves(x+a,y,z+b,r,r*.72,r*.85,110,.28,.85)}bush(x-.7,z+.1,1.0,.6,60,.8);bush(x+.9,z-.2,.9,.6,60,.75);bush(x+1.6,z+.3,1.1,.5,50,.8)});
      grow(f,u(6.6),4.3,(x,z)=>{for(const [a,h] of [[0,1.9],[.35,1.4]]){beam('stucco',0x8a8a6a,[x+a,0,z],[x+a,h,z],.035,5);for(let i=0;i<9;i++){const t=i*.7,l=.75,p=[x+a+Math.cos(t)*l,h+.1-.18*(i%3),z+Math.sin(t)*l*.8];beam('solid',0x8a9a5a,[x+a,h-.05,z],p,.010,3);dyed([1.25,1.3,.85],()=>leaves(...p,.24,.05,.24,9,.2,1.2))}}bush(x+.1,z,1.1,.55,70,.9);petals(x,.6,z,.55,.5,.4,9,[0x4a4fb0,0x5a60c8],.05)})}})
  // 1295: terracotta canopy on dark rafters, black folding doors, white walls, steel gate with grey slats, grooved ramp
  const terra=[2.7,1.10,.80],steel=0xb9b6a8
  lot_(7,{roof:BROWN,w:WHITE,p:{t:'slab',c:WHITE,posts:[.22,6.6],pw:.14,top:2.85,th:.25},in_:(u,H)=>{tileAwning(f,u(-.1),u(6.98),f.p-.75,f.p+1.5,2.72,3.72,terra);for(let i=0;i<10;i++)rod(f,'stucco',0x2e1c16,[u(.25+i*.71),2.6,f.p-.66],[u(.25+i*.71),2.95,f.p+.2],.04,4);for(const a of [.9,1.9,2.6])glass(f,H,u(a),.5,.5,1.7,0xe6e4dc,1);folding(f,H,u(4.6),2.8,2.15,0x2a2725,0x0f0f10,3);for(const a of [1.9,5.2]){const [x,,z]=f.P(u(a),0,f.p+.7);beam('iron',0x3a2a20,[x,2.6,z],[x,2.1,z],.008,3);for(let i=0;i<5;i++){const t=i*1.257;beam('iron',0x4a2c20,[x,2.12,z],[x+.2*Math.cos(t),2.2,z+.2*Math.sin(t)],.01,3);ball(x+.2*Math.cos(t),2.24,z+.2*Math.sin(t),.035,0xe6dcc0)}}{const [x,,z]=f.P(u(3.6),0,f.p+.8);for(let i=0;i<4;i++){const t=i*PI/2+.4;beam('solid',0x3a2a20,[x,2.42,z],[x+.5*Math.cos(t),2.42,z+.5*Math.sin(t)],.03,4)}}altar(f,u(6.5),1.2,H-.05)},
    fence:[W_(.55,WHITE,1.45),P_(.85,WHITE,{h:1.52,slot:1.12}),G_(4.75,steel,{n:4,h:1.5,slat:.125,fill:.78,m:[]}),P_(0,WHITE,{h:1.55})],v:[[0,1.3,'grass',TURF.map(v=>v*.75)],[1.3,6.88,'cement',cemen.map(v=>v*.88)]],
    out_:u=>{settle(base,()=>{globe(f,u(.98),1.6,.19,0x9a968c);globe(f,u(6.5),1.63,.17,0x5a5852);bx(f,'solid',0x8a8678,u(.78),.95,f.G-.175,u(1.18),1.03,f.G-.16);for(let g=0;g<4;g++){const a=u(1.4+g*1.1875);for(let y=.37;y<1.43;y+=.125)bx(f,'stucco',[.40,.36,.36],a+.07,y,f.G-.0,a+1.12,y+.092,f.G+.006);for(const e of [a+.02,a+1.13])bx(f,'chrome',steel,e-.035,.3,f.G-.02,e+.035,1.56,f.G+.06)}});bin(f,u(1.0),4.4,0x6f9a94);
      for(let d=3.0;d<4.95;d+=.115)verge(f,u(1.45),u(6.5),'solid',0x8f8a7c,d,d+.02,.004);for(const a of [1.45,3.15,4.85,6.5])verge(f,u(a)-.05,u(a)+.06,'cement',cemen,2.95,4.95,.006);for(let i=0;i<9;i++)grow(f,u(1.25),3.1+i*.2,(x,z)=>box('cement',[.62,.6,.53],x-.09,-.05,z-.1,x+.09,.15,z+.1));grow(f,u(.55),4.1,(x,z)=>{bush(x,z,1.35,.62,90,.95);petals(x,.7,z,.6,.5,.5,14,[0x4a4fb0,0x5a60c8,0xd9553a],.05)})}})
  // 1294: flat canopy with a brown edge, beige, steel gate with upright brown boards, pink ramp between sloping walls
  const beige=[1.30,1.20,.98]
  lot_(8,{w:[1.24,1.10,.80],p:{t:'slab',c:[1.16,1.10,.98],d:f.p-.35,th:.12,top:3.25,lip:[.34,.24,.20],posts:[]},win:[[5.0,1,1.9,1.35,0x1f2a24,4]],door:[1.0,0x4f7f78,.9],in_:(u,H)=>{for(const a of [1.2,4.0])lantern(f,u(a),2.55,f.p+.3,.16);bannerOn(f,u(1.75),.9,.24,1.5,H);{const q=f.front(H);q.rect('solid',0xb3261c,u(2.9),1.35,.35,.45,0,.12);q.rect('stucco',0x6a2a1e,u(2.9),1.28,.6,.05,0,.22)}bx(f,'plaster',[.98,.92,.78],u(6.74),.2,f.p-.3,u(6.88),3.1,H);for(const d of [f.p+.3,f.p+1.1]){const [x,,z]=f.P(u(6.72),0,d);box('solid',0xc4c1af,x-.3,2.3,z-.38,x,2.85,z+.38);for(let j=0;j<12;j++){const p=k=>[x-.305,2.57+.2*Math.sin(k*PI/6),z+.2*Math.cos(k*PI/6)];face('solid',0x4a514e,[x-.305,2.57,z],p(j),p(j+1))}}
      posts(f,[u(6.5)],f.p-.25,3.1,0x4a3a34,.05);potRow(f,u(3.4),u(4.6),H-.4,4,.14)},
    fence:[P_(.62,beige,{h:1.55,slot:.98}),G_(4.3,steel,{n:4,h:1.5,m:[],s:9}),P_(.42,beige,{h:1.5}),W_(0,beige,.35)],v:[[0,5.3,'squares',[1.30,1.06,.94],3.75],[0,5.3,'cement',cemen,2.88,3.77],[5.3,6.88,'grass',TURF]],
    out_:u=>{settle(base,()=>{for(const a of [.31,5.1])globe(f,u(a),1.62,.15,0xd9b88a);bx(f,'solid',0x1f3a30,u(.15),1.25,f.G-.175,u(.47),1.42,f.G-.16);for(let g=0;g<4;g++){const a=u(.62+g*1.075);for(let i=0;i<8;i++)bx(f,'stucco',[.36,.25,.21],a+.09+i*.118,.36,f.G-.0,a+.195+i*.118,1.44,f.G+.04);bx(f,'chrome',steel,a+.50,.36,f.G-.01,a+.54,1.44,f.G+.05)}});
      // the wall beside the ramp falls from the pier to the road
      {const a=u(5.28),c=beige,n=5;for(let i=0;i<n;i++){const d=f.G-.1-i*.4,D=d-.4,h=e=>base+1.05-.85*(f.G-.1-e)/2.0;for(const [x,s] of [[a-.07,-1],[a+.07,1]])pg(f,'plaster',c,[s,0,0],[x,base-.5,d],[x,base-.5,D],[x,h(D),D],[x,h(d),d]);pg(f,'plaster',tint(c,1.1),UP,[a-.09,h(d)+.01,d],[a+.09,h(d)+.01,d],[a+.09,h(D)+.01,D],[a-.09,h(D)+.01,D]);if(i===n-1)pg(f,'plaster',c,[0,0,-1],[a-.07,base-.5,D],[a+.07,base-.5,D],[a+.07,h(D),D],[a-.07,h(D),D])}}verge(f,u(0),u(5.25),'solid',0xb9c6d2,2.9,3.0,.006);verge(f,u(.02),u(.14),'solid',0xb9c6d2,2.95,4.95,.006)}})
  // 1293: brown-grey under an old canopy, louvred windows, wild garden behind wire, olive green gate, red ixora and the hump sign in front
  const olive=0x6f8f3a
  lot_(9,{w:[.86,.76,.66],roof:[1.9,.84,.74],p:{t:'lean',y:2.5,c:[.52,.42,.38],posts:[.2,6.6],iron:1,pc:0x6a4a40,pw:.06},win:[[4.9,.9,2.6,1.5,0x4a342c,5]],door:[2.3,0x3a2a24,1.3],in_:(u,H)=>{bx(f,'plaster',[.80,.72,.62],u(0),.2,f.p,u(.14),2.9,H);for(const [a,d,h] of [[.8,5.5,1.9],[1.4,5.4,1.4],[2.2,5.6,1.7],[2.9,5.4,1.2]])settle(.25,()=>{const [x,,z]=f.P(u(a),0,d);bush(x,z,h,.42,60,.95)});settle(.25,()=>{const [x,,z]=f.P(u(.7),0,5.9);for(let i=0;i<6;i++)leaves(x,.5+i*.42,z,.34,.32,.3,26,.12,.85)})},
    fence:[W_(3.0,OLD,.12,{rail:bar(0x8f9a7a,1.25,{s:.085,r:.004})}),G_(3.2,olive,{n:2,h:1.35,s:.15,r:.012,m:[.5,.95],box:0xa8323a,bu:-1.1}),P_(0,pale,{h:1.0,cap:0})],v:[[0,2.9,'grass',TURF],[2.9,6.88,'road',PATCH]],
    out_:u=>{for(let i=0;i<12;i++)grow(f,u(.4+i*.2),4.55,(x,z)=>leaves(x,.35,z,.18,.35,.15,12,.12,.9));grow(f,u(1.0),3.95,(x,z)=>{for(let i=0;i<6;i++)beam('stucco',0x6d5b41,[x,-.05,z],[x+.6*Math.cos(i),1.1,z+.5*Math.sin(i)],.025,4);for(const [a,b,y,r] of [[0,0,1.0,.85],[.6,.1,.8,.6],[-.55,0,.85,.6],[.1,0,1.5,.6]]){leaves(x+a,y,z+b,r,r*.72,r*.8,90,.13,.85);petals(x+a,y+.08,z+b,r*1.03,r*.78,r*.84,120,[0xc63a22,0xd24a2a,0xb02e1c],.075)}});crumbs(f,u(2.7),u(3.6),2.95,4.9,90);crumbs(f,u(3.6),u(6.8),3.0,4.9,50);grow(f,u(2.3),4.5,(x,z)=>{box('solid',0x12120f,x-.35,.0,z-.3,x+.35,.015,z+.35);for(const s of [-1,1])box('cement',[.6,.57,.5],x+s*.42-.07,-.1,z-.4,x+s*.42+.07,.2,z+.45);box('cement',[.6,.57,.5],x-.49,-.1,z+.38,x+.49,.2,z+.5)});
      grow(f,u(.35),3.35,(x,z)=>{beam('solid',0xd9d6ca,[x,-.1,z],[x,2.5,z],.035,7);for(const s of [-1,1]){const p=(a,b,d)=>[x+s*d,2.35+b,z+a];poly('solid',0xe08a1e,[s,0,0],p(-.42,0,.05),p(0,-.42,.05),p(.42,0,.05),p(0,.42,.05));for(let i=0;i<4;i++){const c=[[-.42,0],[0,-.42],[.42,0],[0,.42],[-.42,0]];beam('solid',0x1c1b18,p(c[i][0]*.93,c[i][1]*.93,.055),p(c[i+1][0]*.93,c[i+1][1]*.93,.055),.011,4)}poly('solid',0x1c1b18,[s,0,0],p(-.24,-.07,.056),p(.24,-.07,.056),p(.24,-.02,.056),p(.10,-.02,.056),p(.05,.06,.056),p(-.05,.06,.056),p(-.10,-.02,.056),p(-.24,-.02,.056))}})}})
  // 1292: white, diamond screen, blue doors behind white lattice, blue gate with the blue letter box
  const ink=0x2a5fa0
  lot_(10,{w:WHITE,roof:[1.1,.98,.90],p:{t:'slab',c:WHITE,posts:[.2,3.6],round:.08,old:2,lip:WHITE,lid:'plaster'},scr:[[.12,.45,2.62]],dish:[1.7],vent:[5.3],win:[[5.2,1,2.3,1.5,0x9aa09a,4,0x8a8f88]],in_:(u,H)=>{folding(f,H,u(2.0),2.4,2.1,0xe6e6e0,0x2a5a9a,4);breeze(f,u(.6),u(3.5),2.42,2.7,H-.04);posts(f,[u(4.2),u(6.4)],f.p-.1,2.75,0xe6e6e0,.05);altar(f,u(3.6),1.35,H-.05);washing(f,u(1.0),u(2.2),1.35,H-.7,5);potRow(f,u(4.0),u(5.6),f.G+.6,6,.17);settle(.27,()=>{const [x,,z]=f.P(u(4.4),0,f.G+.7);rosette(x,.35,z,26,.75,.06,[0x7f8a35,0x9aa043,0x5d8a35],.9,1.4)})},
    fence:[P_(.72,WHITE,{h:1.5}),G_(3.45,ink,{h:1.34,s:.155,r:.011,m:[.72],y:.28}),P_(.72,WHITE,{h:1.5,slot:1.16}),W_(0,WHITE,.98,{rail:bar(ink,1.5,{s:.13,r:.014,spike:.06}),old:1})],v:[[0,4.4,'pebble',[.94,.88,.74]],[4.4,6.88,'grass',TURF]],
    out_:u=>{settle(base,()=>{const d=f.G-.16;bx(f,'solid',0x2456a0,u(1.45),.78,d-.1,u(1.95),1.12,d+.12);pg(f,'solid',0x3a72c0,UP,[u(1.4),1.12,d-.16],[u(2.0),1.12,d-.16],[u(2.0),1.24,d+.13],[u(1.4),1.24,d+.13]);pg(f,'solid',0xc9452e,[0,0,-1],[u(1.7),.86,d-.105],[u(1.78),.94,d-.105],[u(1.7),1.02,d-.105],[u(1.62),.94,d-.105])});bin(f,u(.35),4.5,0x8fa8a4);bin(f,u(3.75),4.35,0x8fa8a4);cheek(f,u(4.62),3.5,4.95,WHITE,.15,.22);onCracks(u(.8),u(4.3),2.95,4.9,5);
      grow(f,u(6.1),3.85,(x,z)=>{ball(x,.55,z,.42,0x1f2c15);leaves(x,.62,z,.72,.58,.68,190,.13,.85);petals(x,.62,z,.74,.6,.7,46,[0xc9452e,0xd9563a],.05)});grow(f,u(5.6),4.8,(x,z)=>{beam('solid',0xa9adb0,[x,.1,z],[x,.65,z],.02,5);beam('solid',0xa9adb0,[x,.65,z],[x-.45,.75,z],.02,5);beam('solid',0x2f5fc0,[x-.1,.68,z],[x+.06,.66,z],.05,6)})}})
  // 1291 on the corner of Jalan Jiran 4: steep red tiles over taupe arches, tall maroon gate of two arches, white grilles in the walls, stone at their foot
  const taupe=[.74,.64,.58],sandy=[1.18,1.02,.86],maroon_=0x5a2a28,red3=[2.5,.62,.52]
  const panel=(a,b,c,h=1.48)=>{const d=f.G-.07,D=f.G+.09,p=(a+b)/2-.48,q=(a+b)/2+.48;bx(f,'plaster',c,a,-.5,d,b,.52,D);for(const [x,X] of [[a,p],[q,b]]){bx(f,'plaster',c,x,.52,d,X,h-.14,D);bx(f,'plaster',taupe,x,h-.14,d,X,h,D);bx(f,'plaster',WHITE,x,h,d-.04,X,h+.06,D+.04)}for(const [x,X,y,Y] of [[p-.05,p+.04,.46,1.66],[q-.04,q+.05,.46,1.66],[p-.05,q+.05,.46,.54],[p-.1,q+.1,1.60,1.68]])bx(f,'plaster',WHITE,x,y,d-.05,X,Y,D+.05);for(let i=0;i<8;i++)bx(f,'plaster',WHITE,p+.07+i*.11,.54,f.G-.03,p+.13+i*.11,1.6,f.G+.03)}
  lot_(11,{w:sandy,roof:[1.9,.74,.62],p:{t:'arch',a:[[.35,1.6,2.25,.6],[1.95,6.3,2.35,.8]],c:taupe},win:[[2.7,.5,.5,1.9,0x1f1c1a,1],[5.6,.5,.5,1.9,0x1f1c1a,1]],door:[4.15,0x241510,1.9],in_:(u,H)=>{for(const s of [1]){pg(f,'tile',red3,[0,.7,-1],[u(-.15),2.72,f.p-.42],[u(7.3),2.72,f.p-.42],[u(6.95),3.85,f.p+.55],[u(.05),3.85,f.p+.55]);pg(f,'tile',red3,[1,.7,0],[u(7.3),2.72,f.p-.42],[u(7.3),2.72,H+.6],[u(6.95),3.85,H+.3],[u(6.95),3.85,f.p+.55]);pg(f,'plaster',WHITE.map(v=>v*.8),[0,-1,0],[u(-.15),2.70,f.p-.42],[u(7.3),2.70,f.p-.42],[u(7.3),2.70,H],[u(-.15),2.70,H]);pg(f,'plaster',WORN,UP,[u(.05),3.84,f.p+.55],[u(6.95),3.84,f.p+.55],[u(6.95),3.84,H+.5],[u(.05),3.84,H+.5])}for(let i=0;i<22;i++)rod(f,'solid',0x8a3626,[u(.1+i*.32),3.85,f.p+.53],[u(.34+i*.32),3.87,f.p+.53],.07,6);rod(f,'solid',0x8a3626,[u(6.95),3.87,f.p+.55],[u(7.3),2.74,f.p-.42],.07,6)
      for(const y of [.6,1.1])pg(f,'pebble',[1.2,1.18,1.12],UP,[u(2.9),.275,f.G+y],[u(6.3),.275,f.G+y],[u(6.3),.275,f.G+y+.14],[u(2.9),.275,f.G+y+.14]);lantern(f,u(4.15),2.1,f.p+.9,.09)},
    fence:[P_(.45,taupe,{h:1.62,cap:{c:WHITE}}),{k:'do',w:1.85,fn:(a,b)=>panel(a,b,sandy)},P_(.72,taupe,{h:1.58,n:'1291',ny:1.36,slot:.98,cap:{c:WHITE}}),G_(3.1,maroon_,{t:'each',e:.66,h:1.26,s:.125,r:.011,m:[.76],low:0,band:[[.30,.16,maroon_]]}),P_(0,taupe,{h:1.58,cap:{c:WHITE}})],
    v:[[0,2.75,'grass',TURF],[2.75,6.88,'cement',cemen.map(v=>v*.94)]],out_:u=>{settle(base,()=>{globe(f,u(2.66),1.66,.19,0xd8ccc8);globe(f,u(6.5),1.66,.19,0xd8ccc8);bx(f,'iron',maroon_,u(3.04),.76,f.G-.0,u(6.1),.90,f.G+.04);for(const a of [3.8,5.35])for(const y of [1.1,1.45]){let o;for(let i=0;i<=8;i++){const t=i*PI/4,p=[u(a)+.13*Math.sin(t)*(i%2?1:.6),y+.14*Math.cos(t),f.G-.0];if(o)rod(f,'iron',maroon_,o,p,.008,3);o=p}}bx(f,'solid',0x8f8a80,u(6.5)-.1,1.05,f.G-.19,u(6.5)+.06,1.14,f.G-.16)})
      cheek(f,u(2.85),3.7,4.95,taupe,.22,.30);cheek(f,u(6.35),3.7,4.95,taupe,.22,.30);
      // herringbone grooves in the ramp
      {const m=u(4.6),h=(a,d)=>f.P(a,gy(f,a,d)+.006,d);for(let i=-7;i<9;i++)for(const s of [-1,1]){const d0=3.35+i*.24;const p=t=>[m+s*1.55*t,d0+t*.95];let o=null;for(let j=0;j<=6;j++){const q=p(j/6);if(q[1]<3.3||q[1]>4.95){o=null;continue}if(o)poly('solid',0x86817a,UP,h(...o),h(...q),h(q[0],q[1]+.02),h(o[0],o[1]+.02));o=q}}verge(f,m-.012,m+.012,'solid',0x86817a,3.3,4.95,.005);verge(f,u(2.75),u(6.6),'cement',cemen,2.9,3.32,.008)}onCracks(u(2.8),u(6.5),2.92,3.5,7,.015)
      for(const [a,y] of [[.95,.55],[1.3,.60]])settle(base,()=>{rod(f,'solid',0x8a7a70,[u(a),y-.1,f.G-.07],[u(a)+.05,y-.13,f.G-.25],.028,6)});grow(f,u(1.45),4.78,(x,z)=>{beam('solid',0xa9adb0,[x,.05,z],[x,.45,z],.02,5);beam('solid',0x2f5fc0,[x-.1,.45,z],[x+.06,.45,z],.05,6)})}})
  // ---- its garden: the wall goes on over stone, round the corner and up Jalan Jiran 4
  const b91=base,wx=169.25
  settle(b91,()=>{
    const stone_=[1.02,1.0,.92];for(const [p,q,n] of [[[166,51.1],[168.6,51.1],[0,0,1]],[[168.6,51.1],[wx,50.4],[1,0,1]],[[wx,50.4],[wx,45.75],[1,0,0]]]){for(const s of [1,-1])poly('fieldstone',stone_,n.map(v=>v*s),[p[0],-1.2,p[1]+s*.1*n[2]].map((v,i)=>i?v:v+s*.1*n[0]),[q[0],-1.2,q[1]+s*.1*n[2]].map((v,i)=>i?v:v+s*.1*n[0]),[q[0],.55,q[1]+s*.1*n[2]].map((v,i)=>i?v:v+s*.1*n[0]),[p[0],.55,p[1]+s*.1*n[2]].map((v,i)=>i?v:v+s*.1*n[0]))
      if(n[2]&&!n[0]){panel(p[0],q[0]-.2,sandy,1.48)}else{const r=run(...p,...q);r.solid('plaster',sandy,0,r.len,.52,1.34,-.08,.08);r.solid('plaster',taupe,0,r.len,1.34,1.48,-.08,.08);r.solid('plaster',WHITE,0,r.len,1.48,1.54,-.12,.12)}}
    for(const [x,z] of [[168.6,51.1],[wx,50.4],[wx,48.1],[wx,45.8]]){box('plaster',taupe,x-.19,.3,z-.19,x+.19,1.62,z+.19);box('plaster',WHITE,x-.25,1.62,z-.25,x+.25,1.72,z+.25)}
    lay('cement',SLAB,[[166,.27,51.0],[168.6,.27,51.0],[169.1,.27,50.4],[166,.27,50.4]]);lay('cement',SLAB,[[166,.27,50.4],[169.1,.27,50.4],[169.1,.27,45.5],[166,.27,45.5]])
    // burgundy shrine with its tiled roof and golden signs, clipped junipers, white carport, flower pots
    box('plaster',[.52,.16,.16],167.3,.27,49.3,168.3,2.35,50.2);for(const s of [-1,1])poly('tile',[1.7,.62,.50],UP,[167.0,2.35,49.75+s*.72],[168.6,2.35,49.75+s*.72],[168.2,2.85,49.75],[167.4,2.85,49.75]);for(const s of [-1,1])poly('tile',[1.7,.62,.50],[s,.5,0],[s<0?167.0:168.6,2.35,49.03],[s<0?167.0:168.6,2.35,50.47],[s<0?167.4:168.2,2.85,49.75]);for(const [x,y] of [[167.15,2.45],[168.45,2.45],[167.55,2.95],[168.05,2.95]])ball(x,y,x<167.3||x>168.3?50.35:49.75,.07,0xd8b24a);
    for(const [x,y,r] of [[167.55,1.85,.16],[168.02,1.45,.19]])for(let i=0;i<10;i++){const p=j=>[x+r*Math.cos(j*PI/5),y+r*Math.sin(j*PI/5),50.215];beam('solid',0xd8b24a,p(i),p(i+1),.016,4)}for(const x of [167.9,168.05,168.2])box('solid',0xd8b24a,x-.05,1.95,50.2,x+.05,2.05,50.22);box('solid',0xd8b24a,167.45,1.25,50.2,167.65,1.3,50.22)
    for(const [x,z,h,r] of [[168.4,48.5,3.9,.85],[167.5,47.6,3.5,.75]]){beam('stucco',0x5f5140,[x,.2,z],[x,1.5,z],.08,6);for(const [a,c,y,k] of [[0,0,.78,.8],[-.35,.2,.55,.75],[.35,-.15,.58,.75],[.1,.3,.4,.8]]){ball(x+a,h*y,z+c,r*k*.6,0x16210f);dyed([.75,1.0,.72],()=>leaves(x+a,h*y,z+c,r*k,r*k*1.0,r*k,150,.12,.9))}}
    for(const s of [1,-1])poly('sheet',s>0?[1.15,1.16,1.12]:[.8,.8,.78],[0,s,0],[166,2.75+s*.01,47.2],[169,2.5+s*.01,47.2],[169,2.5+s*.01,45.5],[166,2.75+s*.01,45.5]);for(const z of [47.1,45.7])beam('iron',0xdcdad0,[168.9,.27,z],[168.9,2.5,z],.04,6);beam('iron',0xdcdad0,[166,2.7,47.2],[169,2.46,47.2],.04,4)
    for(const [x,z] of [[166.5,50.5],[167.0,50.6]]){clay(x,z,.24,0,0xa8604a,.27);for(let i=0;i<5;i++)beam('stucco',0x8a7a62,[x,.5,z],[x+.25*Math.cos(i*1.3),1.0,z+.2*Math.sin(i*1.3)],.018,4);leaves(x,1.05,z,.3,.2,.28,26,.10,1.1);petals(x,1.08,z,.3,.2,.28,12,[0xc9353a,0xe07a96],.06)}
    const q=facade(166,0,1,0);grille(q,-47.0,1.2,1.3,1.3,0x5a4636,2);q.ac(-45.9+.2,2.2)
  })
  // grass round the corner, bin, stump-shaped tub, hydrant, street name
  {const e=x=>rise(x,52)+.03;for(let x=166;x<169.9;x+=1.3)for(const [a,b] of [[51.05,52.2],[52.2,53.32]])lay('grass',TURF,[[x,a],[Math.min(169.9,x+1.3),a],[Math.min(169.9,x+1.3),b],[x,b]].map(([p,z])=>[p,e(p)+.20*Math.max(0,(53.3-z)/2.3),z]))}
  settle(rise(167,52)+.13,()=>{wheelieBin(166.3,52.0,0x8fa8a8);beam('stucco',0x24211d,[167.6,-.1,52.3],[167.6,.62,52.3],.36,11);for(let i=0;i<9;i++){const a=i*.7;beam('stucco',0x2c2823,[167.6+.42*Math.cos(a),-.1,52.3+.42*Math.sin(a)],[167.6+.34*Math.cos(a),.62,52.3+.34*Math.sin(a)],.05,5)}beam('solid',0xb5402a,[169.5,-.1,52.5],[169.5,.55,52.5],.075,8);beam('solid',0xb5402a,[169.35,.42,52.5],[169.65,.42,52.5],.05,7);ball(169.5,.58,52.5,.09,0xb5402a)})
}
// ---- poles along the left side, and what stands on the right: cars under a blue canvas, coconut palm, big trees
{
  const P=(x,z,h,lamp)=>settle(rise(x,z)+.05,()=>pole(x,z,h,false,lamp)),y=(p)=>rise(p[0],p[1])+p[2],tie=(a,b,sag=.9,n=2)=>{for(let i=0;i<n;i++)wire([a[0],y(a)-.28-i*.42,a[1]],[b[0],y(b)-.28-i*.42,b[1]],sag*(1+.25*i),.013,12)}
  const L=[[90.55,51.6,7.2],[131.0,51.75,7.4],[166.95,52.35,7.6]];P(...L[0]);P(...L[1],1);P(...L[2],1);tie(L[0],L[1],1.3);tie(L[1],L[2],1.2);tie([63.9,42.1,7.0],L[0],.7,1);tie(L[2],[170.9,41.8,8.0],.3);tie(L[2],[170.6,66,8.0],.4)
  for(const [p,us] of [[L[0],[80,87,97,103]],[L[1],[112,121,127,137,142]],[L[2],[148,156,163]]])for(const u of us)wire([p[0],y(p)-.6,p[1]],[u,rise(u,50)+3.3,48.4],.25,.008,6)
  settle(rise(171,60),()=>{})
  // tent
  settle(rise(78.5,62)+.04,()=>{const x=76.6,X=80.4,z=60.9,Z=64.0,c=[.16,.28,.95];for(const [a,b] of [[x,z],[X,z],[x,Z],[X,Z]])beam('iron',0x5a5d60,[a,0,b],[a,2.15,b],.03,5);const m=[(x+X)/2,3.1,(z+Z)/2],q=[[x-.1,2.15,z-.1],[X+.1,2.15,z-.1],[X+.1,2.15,Z+.1],[x-.1,2.15,Z+.1]];for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],n=[(a[0]+b[0])/2-m[0],.8,(a[2]+b[2])/2-m[2]];poly('sheet',c,n,a,b,m);poly('sheet',c.map(v=>v*.6),n.map(v=>-v),a,b,m);poly('sheet',c.map(v=>v*1.2),[n[0],0,n[2]],[a[0],1.9,a[2]],[b[0],1.9,b[2]],b,a)}})
  settle(rise(70,62)+.04,()=>{for(const s of [0,.42])beam('iron',0xa9b2b8,[69.0,.15,63.6+s],[73.4,.75,63.9+s],.03,4);for(let i=0;i<13;i++)beam('iron',0xa9b2b8,[69.2+i*.34,.17+i*.046,63.62],[69.2+i*.34,.17+i*.046,64.03],.016,4);
    for(const [x,z,n,l] of [[66.2,61.4,44,1.7],[67.3,62.2,36,1.4],[65.6,62.6,40,1.9]])rosette(x,.1,z,n,l,.045,[0x9ab06a,0xb0bf80,0x7f9a52],.9,1.7)})
  settle(rise(69,65),()=>palm(69.2,65.4,6.6,2.7,15,true))
  // trees behind the verge up to Jalan Jiran 4; the grass stays open in front of them
  for(const [x,z,h,r] of [[113,64.8,6.4,2.8],[119.5,66.2,7.6,3.3],[126,65.0,6.8,2.9],[132.5,66.6,7.8,3.4],[139.5,65.2,6.9,3.0],[146,66.8,7.4,3.2],[152.5,65.4,6.6,2.8],[159,66.4,7.2,3.0],[116,72,8.4,3.6],[124,73,8.8,3.7],[133,73,8.6,3.6],[142,73,8.8,3.7],[150,73,8.2,3.5],[158,73,8.4,3.5]])settle(rise(x,z),()=>{beam('stucco',0x574838,[x,-.3,z],[x,h*.5,z],.17,7);for(const [a,c,q,k] of [[0,0,.78,.8],[-.55,.2,.6,.62],[.55,-.1,.61,.64],[.1,.55,.56,.6],[0,-.55,.55,.58]]){beam('stucco',0x574838,[x,h*.34,z],[x+a*r,h*q,z+c*r],.07,5);crown(x+a*r,h*q,z+c*r,r*k,h*.19,r*k,z<68?110:54,z<68?.38:.52,.72)}})
  for(let i=0;i<30;i++){const x=112+i*1.75+vary(-.5,.5),z=68.6+vary(-.4,.6);settle(rise(x,z),()=>crown(x,.9,z,1.2,1.0,.8,46,.3,.62))}
  {const at=(x,z,a,q)=>settle(rise(x,z)+.05,()=>k.streetName(x,z,a,q));at(168.6,52.85,.25,false)}
}
k.out.lamps.push([131.0,rise(131,52)+6.74,53.18],[166.95,rise(167,52)+6.94,53.78])
// ---------------------------------------------------------------- parked cars: [model, x, z, degrees, colour, floor]. Half on the grass, askew, or up the slope before a gate
{
  const dg=[.055,.06,.065],black=[.012,.013,.015],maroon=[.16,.012,.018],navy=[.018,.03,.085],teal=[.05,.16,.16],gold=[.42,.36,.25],pearl=[.62,.62,.60],brick=[.36,.03,.02],sky=[.20,.32,.46],silver=[.42,.44,.46],yard=(f,a,b)=>f.plots.find(q=>q.u0<(a+b)/2&&q.u1>(a+b)/2).y
  k.out.cars=[
    // Jalan Jiran 6, south side
    ['Iswara',40.6,-3.1,3,sky],['Vios',46.7,-3.5,-14,silver],['Saga',52.4,-3.15,182,null],['Camry',58,-8.3,90,pearl,yard(S6,55,60.6)],['Corolla',71,-3.1,1,null],['W124',76.55,-3.55,164,null],['Vios',82.9,-3.35,8,null],['Iswara',88.6,-3.1,181,maroon],['Camry',96,-3.85,24,dg],
    ['Saga',103.4,-3.1,-2,pearl],['Vios',110.1,-3.95,154,black],['Corolla',115,-3.1,1,brick],['Iswara',122.3,-3.6,-17,pearl],['Hiace',128.4,-3.1,180,null],['Vios',135.65,-3.1,5,gold],['W124',140.7,-3.1,179,black],['Camry',147.2,-3.85,-22,silver],['Iswara',153.6,-3.1,2,null],['Corolla',164.3,-3.75,178,[.016,.018,.024]],['Vios',170.9,-5.0,42,gold],['Camry',62.35,-8.9,-90,[.02,.021,.024]],['Vios',62.3,-15.0,-91,[.40,.38,.35]],['Iswara',63.4,-31.6,3,navy,rise(63,0)+2.25],
    // north side
    ['Vios',52.2,3.25,183,navy],['Camry',69,3.35,-2,silver],['Iswara',74.9,3.6,16,null],['Corolla',81.9,3.1,180,silver],['Saga',87,3.85,-21,brick],['Vios',93.1,3.0,2,pearl],['Camry',99.2,3.1,181,maroon],['Iswara',106.95,3.35,158,dg],['W124',112,3.15,0,null],['Vios',117.1,3.1,-6,teal],['Corolla',124.6,3.1,179,null],
    ['Vios',129.9,3.2,182,[.10,.10,.095]],['Vios',133.9,8.28,90,dg,yard(N6,131,136)],['Vios',152.5,3.2,181,silver],['Vios',166.9,3.75,184,silver],
    ['Iswara',53.3,9.7,90,brick,rise(60.4,11.9)+.20],
    // Jalan Jiran 3
    ['Vios',57.5,8.0,91,[.016,.018,.024]],['Corolla',57.45,15.6,92,null],['Saga',57.55,24.75,90,navy],['Camry',57.55,33.55,271,gold],['Iswara',63.35,10.6,269,silver],['Vios',63.3,16.2,91,black],['Iswara',63.15,25.4,88,brick],['Vios',64.35,38.75,-90,null],['W124',64.25,48.2,-90,[.30,.32,.34]],
    // Jalan Jiran: on the ramp of 1302, then on the grass to the right
    ['Vios',84.1,52.6,181,pearl],['Hiace',73.75,61.35,4,[.20,.15,.12]],['W124',78.4,62.4,-4,[.22,.30,.38]],['Camry',89.6,60.75,3,navy],['Vios',97.6,60.45,184,black],['Iswara',106.9,60.5,2,maroon],['Corolla',116.4,60.4,179,teal],['Hiace',127.4,60.75,0,null],['Camry',137.2,60.5,5,dg],['Saga',146.9,60.5,181,null],['Iswara',153.6,60.35,-2,silver],['Vios',161.2,60.5,3,[.40,.02,.02]],
    // Jalan Jiran 5
    ['Iswara',69.3,33.95,180,black],['Vios',80.3,29.62,2,silver],['Camry',87.25,33.95,181,dg],['Hiace',98.5,29.62,0,null],['Corolla',100.45,34.2,183,silver],['W124',94.55,34.1,180,sky],['Vios',112,34.5,1,navy],['Saga',118.7,29.55,179,pearl],['Iswara',126.9,29.55,7,silver],['Saga',131.5,34.4,172,brick],['Vios',137.5,29.55,181,pearl],['Camry',143.3,34.5,2,silver],['Iswara',152.9,34.5,181,dg],['Corolla',151.9,29.5,178,gold],['Vios',163.7,34.25,0,black],
    // across Jalan Jiran 4
    ['Saga',188.6,2.9,1,null],['Vios',195.8,-3.1,180,pearl],['Iswara',204.5,3,2,navy],['Camry',190.8,29.6,0,silver],['Vios',198.9,34.3,181,maroon],['Hiace',207.5,29.7,1,null],['Corolla',181.1,-15.5,90,null],['Camry',169.9,14.5,91,silver],['Saga',180.2,20,270,gold]]
}
}
