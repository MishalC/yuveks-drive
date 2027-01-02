// Roads, kerbs, pavements, junctions and markings for the whole map.
// The game lets a car drive where near(x,z) is negative: the union of all road pieces, each w wide with round ends.
// The edge drawn here is that same outline, worked out exactly, so kerbs and driving always agree.
// Widths and connections follow OpenStreetMap. Surfaces, markings, lights and pavement styles come from rules with fixed seeds.
import * as T from 'three'
import {roadSurfaces} from './road-surfaces.js'
import {createRaised} from './raised.js'
import {heightOn,STEP} from './levels.js'
import {expressway} from './kerb.js'
const {hypot,abs,min,max,ceil,round,sqrt,atan2,sin,cos,tan,asin,PI}=Math

const KERB=.165,SIZE=160,EPS=.001
const clamp=(v,a,b)=>v<a?a:v>b?b:v
const hash=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return (h>>>0)/4294967296}
// Directions are [x,z]. The left of a direction is the side a Sri Lankan driver keeps to.
const left=u=>[u[1],-u[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],turn=(a,b)=>atan2(dot(b,left(a)),dot(a,b)),unit=a=>{const l=hypot(a[0],a[1])||1;return [a[0]/l,a[1]/l]},spin=(v,t)=>{const l=left(v),c=cos(t),s=sin(t);return [v[0]*c+l[0]*s,v[1]*c+l[1]*s]}

// How an edge is finished. wide: paving or verge beside the road. rise: height of the kerb.
const PAVED={name:'paved',raised:3,wide:1.9,rise:KERB},NARROW={name:'paved',raised:3,wide:1.55,rise:KERB},STONE={name:'stone',raised:2,wide:.17,rise:.13},SLAB={name:'slab',raised:1,wide:.62,rise:.035},VERGE={name:'verge',raised:0,wide:1.5,rise:0},SHOULDER={name:'shoulder',raised:0,wide:2.6,rise:0},ISLE={name:'isle',raised:2,wide:.17,rise:KERB}
// A raised road has no kerb of its own here. What stands at its edge comes from raised.js.
const DECK={name:'deck',raised:0,wide:0,rise:0}
// Main roads in the middle of the city have kerbs and block paving nearly everywhere. Further out the asphalt often just breaks off into dirt.
const inTown=(x,z)=>x<4200&&z>-6100&&z<5300
// Undivided main roads that are known to have two lanes each way.
const WIDE=/^(High Level|Galle|Kandy|Negombo|Baseline|Marine|New Galle|New Kandy)\b/
// The raised strip between two halves of a divided road: half its width, and its height.
const STRIP={half:.5,rise:.14}
// Surface and lane layout, as the shader knows them. Adding .5 clears the markings.
const PLAIN=0,DASHED=1,DOUBLE=2,ONEWAY=3,CONCRETE=4,DUSTY=5
// Where things are painted, in metres out from the mouth of a junction.
const ZEBRA=[.25,2.55],STOP=3.3,CLEAR=3.75,SOLID=15

// The stretch of a straight line from (x,z) along u, len long, that lies inside one road piece of half width h.
function inside(x,z,ux,uz,len,g,h){
 const px=x-g.x,pz=z-g.z,a=px*g.e[0]+pz*g.e[1],o=px*g.n[0]+pz*g.n[1],da=ux*g.e[0]+uz*g.e[1],dn=ux*g.n[0]+uz*g.n[1];let lo=1e9,hi=-1e9,p=-1e9,q=1e9
 if(abs(dn)<1e-9){if(abs(o)>=h)q=-1e9}else{const m=(-h-o)/dn,n=(h-o)/dn;p=min(m,n);q=max(m,n)}
 if(abs(da)<1e-9){if(a<=0||a>=g.d)q=-1e9}else{const m=-a/da,n=(g.d-a)/da;p=max(p,min(m,n));q=min(q,max(m,n))}
 if(q>p){lo=p;hi=q}
 for(const c of [0,g.d]){const b=(a-c)*da+o*dn,s=b*b-(a-c)**2-o*o+h*h;if(s>0){const r=sqrt(s);lo=min(lo,-b-r);hi=max(hi,-b+r)}}
 lo=max(lo,0);hi=min(hi,len);return hi>lo?[lo,hi]:null
}
// Takes the stretch a..b out of a list of stretches.
function cut(free,a,b){const out=[];for(const f of free){const p=f[0],q=f[1];if(b<=p||a>=q)out.push(f);else{if(a-p>1e-6)out.push([p,a]);if(q-b>1e-6)out.push([b,q])}}return out}
// How far apart two road pieces are, centre line to centre line.
function apart(g,o){
 const end=(x,z,k)=>{const a=clamp((x-k.x)*k.e[0]+(z-k.z)*k.e[1],0,k.d);return hypot(x-k.x-k.e[0]*a,z-k.z-k.e[1]*a)},c=g.e[0]*o.e[1]-g.e[1]*o.e[0]
 if(abs(c)>1e-6){const u=o.x-g.x,v=o.z-g.z,a=(u*o.e[1]-v*o.e[0])/c,b=(u*g.e[1]-v*g.e[0])/c;if(a>=0&&a<=g.d&&b>=0&&b<=o.d)return 0}
 return min(end(g.x,g.z,o),end(g.X,g.Z,o),end(o.x,o.z,g),end(o.X,o.Z,g))
}

// Collects triangles for one material, in metres from the corner of the cell, which keeps thin layers apart far from the map centre.
// Each batch keeps its working memory from cell to cell, so building leaves little to clean up.
class Batch{
 constructor(names){this.names=Object.entries(names);this.size=6+this.names.reduce((n,[,k])=>n+k,0);this.a=new Float32Array(4096*this.size);this.i=[];this.n=0}
 start(ox,oz){this.ox=ox;this.oz=oz;this.n=this.i.length=0;return this}
 add(x,y,z,nx,ny,nz,a,b,c,d,e,f,g,h,i,j,k,l,m,n){
  let q=this.n*this.size,v=this.a;if(q+this.size>v.length){this.a=new Float32Array(v.length*2);this.a.set(v);v=this.a}
  v[q]=x-this.ox;v[q+1]=this.up?y+this.up(x,z):y;v[q+2]=z-this.oz;v[q+3]=nx;v[q+4]=ny;v[q+5]=nz;v[q+6]=a;v[q+7]=b
  if(this.size>8){v[q+8]=c;if(this.size>9){v[q+9]=d;v[q+10]=e;v[q+11]=f;v[q+12]=g;v[q+13]=h;v[q+14]=i;v[q+15]=j;v[q+16]=k;v[q+17]=l;v[q+18]=m;v[q+19]=n}}
  return this.n++}
 quad(a,b,c,d){this.i.push(a,b,c,a,c,d)}
 mesh(material){
  const g=new T.BufferGeometry(),{a:v,size:w,n,i:from}=this,p=new Float32Array(n*3),N=new Int8Array(n*4),list=new (n>65535?Uint32Array:Uint16Array)(from.length);let m=0
  for(let k=0,q=0;k<n;k++,q+=w)for(let j=0;j<3;j++){p[k*3+j]=v[q+j];N[k*4+j]=v[q+3+j]*127}
  // Each face turns its front towards its stated normal. Faces without area are left out.
  for(let k=0;k<from.length;k+=3){const a=from[k],b=from[k+1],c=from[k+2],A=a*w,B=b*w,C=c*w,x1=v[B]-v[A],y1=v[B+1]-v[A+1],z1=v[B+2]-v[A+2],x2=v[C]-v[A],y2=v[C+1]-v[A+1],z2=v[C+2]-v[A+2],s=(y1*z2-z1*y2)*v[A+3]+(z1*x2-x1*z2)*v[A+4]+(x1*y2-y1*x2)*v[A+5]
   if(s>1e-7){list[m++]=a;list[m++]=b;list[m++]=c}else if(s<-1e-7){list[m++]=a;list[m++]=c;list[m++]=b}}
  if(!m)return null
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));let at=6
  for(const [name,k] of this.names){const d=new Float32Array(n*k);for(let j=0,q=at;j<n;j++,q+=w)for(let u=0;u<k;u++)d[j*k+u]=v[q+u];g.setAttribute(name,new T.BufferAttribute(d,k));at+=k}
  g.setIndex(new T.BufferAttribute(list.slice(0,m),1))
  // Drawn after the cars and buildings and before the ground, so road that is hidden behind them costs nothing.
  const o=new T.Mesh(g,material);o.position.set(this.ox,0,this.oz);o.custom=true;o.receiveShadow=true;o.renderOrder=2;o.userData.road=true;o.updateMatrix();o.matrixAutoUpdate=false;return o
 }
}

export function createRoads({surf,street}){
 if(!surf)return null
 const looks=surf.roads=roadSurfaces(surf),wrapped=new WeakMap(),B={road:new Batch({uv:2,edge:4,lane:4,junc:4}),kerb:new Batch({stone:3}),paver:new Batch({uv:2,part:3}),verge:new Batch({uv:2}),rail:new Batch({uv:2})},high=createRaised({surf,Batch})
 let index,cells,nodes=new Map(),hoods=new Map(),sides=new Map(),rims=new Map(),rings=new Map(),loaded=null,waiting=false
 // What is worked out about a road holds until the next part of the map arrives.
 const fresh=()=>{if(index.data===loaded)return;loaded=index.data;for(const m of [nodes,hoods,sides,rims,rings])m.clear()}

 // ---- The road network
 const wrap=t=>{let g=wrapped.get(t);if(g)return g
  const h=t.w/2,e=[(t.u-t.x)/t.d,(t.v-t.z)/t.d],full=t.W||t.w,rank=full<6?0:full<8?1:full<9.5?2:full<11?3:full<13?4:5,lift=t.h0!==undefined,quick=expressway(t),main=rank>1,name=t.n||t.id,roll=hash(name),way=t.id
  // Named streets are kept up better than the small lanes behind them.
  const town=inTown((t.x+t.u)/2,(t.z+t.v)/2),seed=k=>hash(name+k)
  const edge=lift?DECK:quick?SHOULDER:rank>2?(town||roll<.72?PAVED:SHOULDER):main?(roll<(town?.62:.35)?NARROW:town||roll<.5?STONE:SHOULDER):t.n?(roll<(town?.34:.2)?SLAB:roll<(town?.5:.26)?STONE:VERGE):roll<(town?.2:.08)?SLAB:VERGE
  const tone=seed('~'),age=seed('@338640'),one=t.one==='yes',style=main||quick&&t.w>6?(one?ONEWAY:rank>4||rank>3&&(WIDE.test(t.n)||town&&tone>.6)?DOUBLE:DASHED):t.n||one?PLAIN:t.w<6&&roll>.66?CONCRETE:roll>.4?DUSTY:PLAIN
  // open: no kerb, the asphalt ends in dirt. line: 1 yellow by the kerb, 2 white along an open verge, 3 an expressway with a paved shoulder outside its line. solid: an unbroken centre line.
  const open=!lift&&(!main||edge.raised<2),line=quick&&one&&t.w>=10?3:quick||lift&&main&&one?2:rank>3?(open?2:1):rank>2?(open?(tone<.5?2:0):1):rank===2&&roll<.3?1:0
  g={t,x:t.x,z:t.z,X:t.u,Z:t.v,d:t.d,h,w:t.w,e,n:left(e),rank,main,one,way,i:t.i,edge,style,tone:t.n==='Marine Drive'?.04:quick?age*.3:lift?age*.6:age, // Marine Drive was laid new not long ago
   lift,quick,open:open?4:0,line:line+(open?4:0),solid:style===DASHED&&tone>.55||lift&&!quick&&/fly ?over/i.test(name),block:t.n==='Marine Drive'?.3:seed('#1344'),rail:one&&rank>3&&seed('=5')<.25,striped:t.n==='Marine Drive',painted:seed('+49')<.55,own:!!street?.ownsRoad(t),up:lift?(x,z)=>heightOn(t,x,z):null}
  // Wider roads lie over narrower ones, and no two crossing ways share a level, so nothing flickers where they overlap.
  g.y=.004+rank*.0024+(Math.abs(way)%5)*.0004
  wrapped.set(t,g);return g}
 // Do two pieces lie on one level where they are closest? A flyover and the road under it have nothing to do with each other.
 const level=(g,o)=>{if(!g.lift&&!o.lift)return true
  const on=(x,z,k)=>{const a=clamp((x-k.x)*k.e[0]+(z-k.z)*k.e[1],0,k.d);return [x,z,hypot(x-k.x-k.e[0]*a,z-k.z-k.e[1]*a),k.x+k.e[0]*a,k.z+k.e[1]*a]},y=(k,x,z)=>k.up?k.up(x,z):0,c=g.e[0]*o.e[1]-g.e[1]*o.e[0]
  if(abs(c)>1e-6){const u=o.x-g.x,v=o.z-g.z,a=(u*o.e[1]-v*o.e[0])/c,b=(u*g.e[1]-v*g.e[0])/c;if(a>=0&&a<=g.d&&b>=0&&b<=o.d){const x=g.x+g.e[0]*a,z=g.z+g.e[1]*a;return abs(y(g,x,z)-y(o,x,z))<STEP}}
  const list=[...[[g,o],[o,g]].flatMap(([p,q])=>[[p.x,p.z],[(p.x+p.X)/2,(p.z+p.Z)/2],[p.X,p.Z]].map(([x,z])=>{const r=on(x,z,q);return [r[2],abs(y(p,x,z)-y(q,r[3],r[4]))]}))],close=min(...list.map(r=>r[0]));let sum=0,n=0;for(const [d,k] of list)if(d<close+1){sum+=k;n++}return sum/n<STEP}
 const order=(a,b)=>a.way-b.way||a.i-b.i,ahead=(a,b)=>order(a,b)<0
 const around=(x,z,X,Z)=>index.search({minX:min(x,X),minY:min(z,Z),maxX:max(x,X),maxY:max(z,Z)}).map(q=>wrap(q.t))
 const hood=g=>{let l=hoods.get(g);if(!l){l=around(min(g.x,g.X)-10,min(g.z,g.Z)-10,max(g.x,g.X)+10,max(g.z,g.Z)+10).filter(o=>o!==g&&level(g,o)).sort(order);l.touching=l.filter(o=>apart(g,o)<g.h+o.h+.3);hoods.set(g,l)}return l}
 const at=(g,end)=>end?[g.X,g.Z]:[g.x,g.z]

 // Does this piece belong to a roundabout? Traffic keeps left, so it circles by always bearing right.
 function ring(g){
  if(!g.one)return false;let v=rings.get(g);if(v!==undefined)return v
  v=false;let p=g,far=0,bend=0;const met=[g]
  for(let k=0;k<48;k++){let best=null,t=1.2;far+=p.d;if(far>240)break
   for(const o of around(p.X,p.Z,p.X,p.Z))if(o!==p&&o.one&&abs(o.x-p.X)<.03&&abs(o.z-p.Z)<.03){const q=turn(p.e,o.e);if(q>-1.3&&q<t){t=q;best=o}}
   if(!best)break;bend+=t;if(best===g){v=bend<-5.5;break}if(met.includes(best))break;met.push(best);p=best}
  if(v)for(const o of met)rings.set(o,true);else rings.set(g,false);return v
 }

 // A node joins the ends of road pieces. mate: the arm a road carries on into.
 function node(x,z){
  const key=round(x*20)+','+round(z*20);let N=nodes.get(key);if(N)return N
  const arms=[];for(const g of around(x,z,x,z).sort(order))for(const end of [0,1]){const [a,b]=at(g,end);if(abs(a-x)<.03&&abs(b-z)<.03)arms.push({g,end,o:end?[-g.e[0],-g.e[1]]:g.e,mate:null})}
  // The same piece mapped twice counts once.
  N={x,z,key,arms:arms.filter((a,i)=>!arms.slice(0,i).some(b=>{const [p,q]=at(a.g,1-a.end),[u,v]=at(b.g,1-b.end);return abs(p-u)<.05&&abs(q-v)<.05}))}
  const A=N.arms,pairs=[];for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],c=-dot(a.o,b.o);if(a.g.w===b.g.w&&c>.17)pairs.push({a,b,c,score:c+(a.g.way===b.g.way?.4:0)+(a.g.t.n&&a.g.t.n===b.g.t.n?.2:0)})}
  pairs.sort((p,q)=>q.score-p.score);for(const {a,b} of pairs)if(!a.mate&&!b.mate){a.mate=b;b.mate=a}
  const top=max(...A.map(a=>a.g.rank)),angle=(a,b)=>abs(turn(a.o,b.o))
  const first=pairs.find(p=>p.a.mate===p.b&&p.a.g.rank===top&&p.c>.5);N.through=first?[first.a,first.b]:[]
  // Side roads leave at a real angle. Where a road only splits or joins, traffic flows on.
  const side=A.filter(a=>!N.through.includes(a)&&(N.through.length?N.through.every(b=>angle(a,b)>.6):A.some(b=>b!==a&&angle(a,b)>.6)))
  N.up=A.reduce((m,a)=>a.g.up?max(m,a.g.up(x,z)):m,0);N.round=A.some(a=>ring(a.g));N.cross=N.up<.3&&A.length>2&&side.some(a=>a.g.main)&&top>1;N.light=!N.round&&N.up<.3&&A.length>2&&!A.some(a=>a.g.quick)&&top>2&&(A.some(a=>a.g.own)||N.cross||side.some(a=>!a.g.one||a.g.t.n)&&hash(key)<.2)
  nodes.set(key,N)
  // No lights where a side road meets only one half of a wide road: the other half runs on without a break.
  if(N.light&&N.through.length&&!A.some(a=>a.g.own)){const {g,end}=N.through[0],twins=g.one?beside(g).filter(o=>o.one&&!A.some(a=>a.g===o)):[],s=end?g.d:0;if((shared(g,twins,s,1)||shared(g,twins,s,-1))&&!twins.some(o=>[0,1].some(end=>{const [u,v]=at(o,end);return hypot(u-x,v-z)<g.w*1.7&&node(u,v).arms.length>2})))N.light=false}
  return N
 }
 // How far out along one arm the junction reaches.
 const mouth=(N,a)=>{let e=1.5;for(const b of N.arms){if(a===b)continue;const t=abs(turn(a.o,b.o));if(t>.44&&t<2.7)e=max(e,(b.g.h+a.g.h*cos(t))/sin(t))}return min(e,18)}
 const mark=(N,a)=>!a.g.main||N.up>.3||ring(a.g)?0:N.round?1.25:N.light?2:N.cross&&!N.through.includes(a)?1:0
 // Follow the road from one end of a piece to the next junction that has painted lines.
 function ahead_(g,end){
  let far=0,p=g,e=end
  for(let k=0;k<12;k++){const N=node(...at(p,e)),a=N.arms.find(q=>q.g===p&&q.end===e);if(!a)return null;const kind=mark(N,a);if(kind)return {kind,far:far-mouth(N,a),end,side:g.one?(end?0:null):end?1:-1}
   if(!a.mate)return null;p=a.mate.g;e=1-a.mate.end;far+=p.d;if(far>32)return null}
  return null
 }
 // Two carriageways that overlap share the space between their centre lines.
 const beside=g=>hood(g).filter(o=>o.w===g.w&&g.main&&abs(dot(o.n,g.e))<.3).filter(o=>{for(const i of [0,1])for(const j of [0,1]){const [x,z]=at(g,i),[u,v]=at(o,j);if(abs(x-u)<.03&&abs(z-v)<.03&&dot(g.e,o.e)*(i?-1:1)*(j?-1:1)<0)return false}return true})
 function shared(g,list,s,k){ // k: 1 left, -1 right
  const x=g.x+g.e[0]*s,z=g.z+g.e[1]*s,n=[g.n[0]*k,g.n[1]*k];let best=null
  for(const o of list){const c=dot(n,o.n),w=[o.x-x,o.z-z],D=dot(w,o.n)/c,r=(n[0]*D-w[0])*o.e[0]+(n[1]*D-w[1])*o.e[1];if(D>0&&D<g.w+.5&&r>-.5&&r<o.d+.5&&(!best||D/2<best.lim))best={o,lim:D/2,kind:g.one&&o.one&&dot(g.e,o.e)>0?-2:-1}}
  return best
 }
 // Some side roads stop in the middle of the road they meet, without a shared point. How far does that round end stick out
 // past the far edge? Returns null for any other end.
 function stub(g,end){const [x,z]=at(g,end);if(node(x,z).arms.length>1)return null;let out=null
  for(const o of hood(g).touching){const s=clamp((x-o.x)*o.e[0]+(z-o.z)*o.e[1],0,o.d),d=hypot(x-o.x-o.e[0]*s,z-o.z-o.e[1]*s);if(d<o.h-.3)out=min(out??9,g.h+d-o.h)}return out}
 const SPARE=.09,sunk=(o,x,z)=>[0,1].some(end=>{const [u,v]=at(o,end);return hypot(x-u,z-v)<o.h+.3&&(stub(o,end)??9)<SPARE})
 // Where the two sides of a piece run inside other road.
 function covers(g){let out=sides.get(g);if(out)return out
  out=[[],[]];sides.set(g,out);for(const o of hood(g).touching){
   for(const s of [0,1]){const k=s?-1:1,x=g.x+g.n[0]*g.h*k,z=g.z+g.n[1]*g.h*k;let c=inside(x,z,...g.e,g.d,o,o.h-EPS)
    if(c&&c[1]-c[0]>.01)c=inside(x,z,...g.e,g.d,o,o.h);else{c=abs(dot(o.n,g.e))<.02&&ahead(o,g)?inside(x,z,...g.e,g.d,o,o.h+.02):null;if(c&&c[1]-c[0]<1)c=null}
    // The far edge runs on past a side road that stops just short of it.
    if(c&&c[1]-c[0]<1.8&&sunk(o,x+g.e[0]*(c[0]+c[1])/2,z+g.e[1]*(c[0]+c[1])/2))continue
    if(c)out[s].push({a:c[0],b:c[1],o})}}
  return out
 }

 // ---- The raised strip down the middle of a divided road, where the two halves lie so close that they overlap.
 // It stands where the space is shared, and leaves a gap wherever another road runs through. 1: laid with this half, 2: with the other, 0: none.
 function between(g,list,a,b,style){
  if(style!==ONEWAY)return 0
  const p=shared(g,list,a+.01,-1),q=shared(g,list,b-.01,-1);if(p?.kind!==-1||q?.kind!==-1||p.lim<2.4||q.lim<2.4)return 0
  for(const s of [a,(a+b)/2,b]){const lim=p.lim+(q.lim-p.lim)*(s-a)/(b-a),x=g.x+g.e[0]*s-g.n[0]*lim,z=g.z+g.e[1]*s-g.n[1]*lim
   for(const o of hood(g)){if(list.includes(o)||abs(dot(o.e,g.e))>.97)continue
    const u=(o.x-x)*g.n[0]+(o.z-z)*g.n[1],v=(o.X-x)*g.n[0]+(o.Z-z)*g.n[1];if(min(u,v)>.8||max(u,v)<-.8)continue
    const t=clamp((x-o.x)*o.e[0]+(z-o.z)*o.e[1],0,o.d);if(hypot(x-o.x-o.e[0]*t,z-o.z-o.e[1]*t)<o.h+1.2)return 0}}
  return order(g,p.o)<0?1:2
 }
 function strip(g,list,run,ends,{kerb,paver,rail}){
  const {half,rise}=STRIP,cap=.14,paint=g.painted&&!g.quick?1:0,last=run.s.length-1;let was=null
  const at_=run.s.map(s=>{let n=g.n,k=1;const end=s<.01?0:s>g.d-.01?1:-1,mate=end>=0&&ends[end].b
   if(mate){const o=mate.o,e=end?o:[-o[0],-o[1]],l=left(e);n=unit([g.n[0]+l[0],g.n[1]+l[1]]);k=1/max(dot(n,g.n),.6)}
   const lim=(shared(g,list,clamp(s,.01,g.d-.01),-1)?.lim??g.h)*k;return {x:g.x+g.e[0]*s-n[0]*lim,z:g.z+g.e[1]*s-n[1]*lim,n,s}})
  const stone=(x,z,a,b,L)=>[kerb.add(x,-.02,z,a,0,b,L,0,paint),kerb.add(x,rise-.03,z,a,0,b,L,rise-.02,paint),kerb.add(x,rise-.03,z,a*.7,.7,b*.7,L,rise-.02,paint),kerb.add(x-a*.035,rise,z-b*.035,a*.7,.7,b*.7,L,rise+.03,paint),kerb.add(x-a*.035,rise,z-b*.035,0,1,0,L,.25,paint),kerb.add(x-a*cap,rise,z-b*cap,0,1,0,L,.36,paint)]
  const join=(p,q)=>{for(let k=0;k<6;k+=2)kerb.quad(p[k],q[k],q[k+1],p[k+1])}
  if(g.quick&&g.lift)g.middle.push(at_)
  for(let i=1;i<at_.length;i++){const p=at_[i-1],q=at_[i],x=(p.x+q.x)/2,z=(p.z+q.z)/2;lines?.push({x:p.x,z:p.z,u:q.x,v:q.z,half,y:g.up?.(x,z)||0})}
  at_.forEach((p,i)=>{
   const [a,b]=p.n,w=half-cap,l=stone(p.x+a*half,p.z+b*half,a,b,p.s),r=stone(p.x-a*half,p.z-b*half,-a,-b,p.s),u=paver.add(p.x+a*w,rise,p.z+b*w,0,1,0,p.s,w,g.block,0,w*2),v=paver.add(p.x-a*w,rise,p.z-b*w,0,1,0,p.s,-w,g.block,w*2,0)
   const f=g.rail&&!g.quick?[rail.add(p.x,rise,p.z,a,0,b,p.s,0),rail.add(p.x,rise+1,p.z,a,0,b,p.s,1)]:null
   if(was){join(was.l,l);join(was.r,r);paver.quad(was.u,u,v,was.v);if(f)rail.quad(was.f[0],f[0],f[1],was.f[1])}was={l,r,u,v,f}
   // Ends: round where the strip stops, flat where the next piece carries it on.
   const first=!i;if(!first&&i<last)return
   const t=first?[-g.e[0],-g.e[1]]:g.e
   if(first?run.head:run.tail){const q=(k,y)=>kerb.add(p.x+a*half*k,y,p.z+b*half*k,t[0],0,t[1],p.s+k*half,y,paint);kerb.quad(q(1,0),q(-1,0),q(-1,rise),q(1,rise));return}
   const c=paver.add(p.x,rise,p.z,0,1,0,p.s,0,g.block,.3,.3);let old
   for(let k=0;k<=6;k++){const A=PI*k/6,x=a*cos(A)+t[0]*sin(A),z=b*cos(A)+t[1]*sin(A),row=stone(p.x+x*half,p.z+z*half,x,z,p.s+k*.26),o=paver.add(p.x+x*w,rise,p.z+z*w,0,1,0,p.s+(x*g.e[0]+z*g.e[1])*w,(x*g.n[0]+z*g.n[1])*w,g.block,0,.5);if(old){join(old.row,row);paver.i.push(c,old.o,o)}old={row,o}}
  })
 }

 // ---- Road surface
 function ribbon(g,all){
  const B=all.road;g.middle=[]
  const c=covers(g),list=beside(g),ends=[0,1].map(end=>{const [x,z]=at(g,end),N=node(x,z),a=N.arms.find(q=>q.g===g&&q.end===end);return {N,a,b:a?.mate}}),lo=[0,0],hi=[g.d,g.d],pies=[]
  let y=g.y;if(hood(g).touching.some(o=>o.y===g.y&&o.way!==g.way&&ahead(o,g)))y+=.0002
  const mates=[];for(const end of [0,1]){let p=g,e=end,far=0;while(far<g.w*1.3){const [x,z]=at(p,e),a=node(x,z).arms.find(q=>q.g===p&&q.end===e);if(!a?.mate||a.mate.g===g)break;p=a.mate.g;e=1-a.mate.end;mates.push(p);far+=p.d}}
  const round_=ring(g),look=round_?PLAIN:g.style
  const rim=(s,k)=>{const q=list.length&&shared(g,list,s,k?-1:1);if(q)return [q.lim,q.kind];let v=1;for(const {a,b,o} of c[k]){if(mates.includes(o))continue;if(s>a&&s<b)return [g.h,0];v=min(v,max(a-s,s-b)/1.2)}return [g.h,v]}
  const from=ends.map((q,end)=>{
   const out=end?g.e:[-g.e[0],-g.e[1]],s=end?g.d:0
   if(q.b){const t=turn(out,q.b.o),A=abs(t),m=g.h*tan(A/2),k=(end?-t:t)>0?0:1;if(A<.0006)return
    const tight=m>g.d*.5||m>q.b.g.d*.5||list.length>0&&!!shared(g,list,s,k?1:-1),sign=k?-1:1,no=[g.n[0]*sign,g.n[1]*sign],K=ceil(A/2/.16);if(!tight)(end?hi:lo)[1-k]=end?g.d-m:m
    pies.push({s,si:tight?s:end?g.d-m:m,xi:tight?0:-sign*g.h,sign,k,arc:Array.from({length:K+1},(_,i)=>spin(no,t*i/K/2)),N:q.N})}
   else pies.push({s,si:s,xi:0,sign:0,arc:Array.from({length:11},(_,i)=>spin(g.n,(end?-1:1)*PI*i/10)),N:q.N,lone:q.N.arms.length<2&&stub(g,end)===null})
  })
  // Places where the cross-section changes: junctions, side roads, shared middles.
  const stops=[0,g.d],near_=[0,1].map(end=>ahead_(g,end));if(near_[0]&&near_[1]){const room=near_[0].far+near_[1].far+g.d;for(const q of near_)q.kind=room<6?.5:room<13?min(q.kind,1):q.kind}
  const J=(q,s)=>(q.end?g.d-s:s)+q.far
  for(const q of near_)if(q)for(const m of [0,q.kind>1?CLEAR:.6,SOLID]){const s=m-q.far;stops.push(q.end?g.d-s:s)}
  for(const k of [0,1])for(const {a,b,o} of c[k])if(!mates.includes(o))stops.push(a-1.2,a,b,b+1.2)
  if(list.length)for(let s=4;s<g.d;s+=4)stops.push(s)
  const S=[...new Set(stops.filter(s=>s>=0&&s<=g.d).map(s=>round(s*1000)/1000))].sort((a,b)=>a-b)
  const n=round(g.d/6.5),Q=s=>n?s/g.d*n:g.i%2*.5,shift=(g.i*17.3+g.way%97)%400
  const put=(s,x,zone,mid,ss=s)=>{const [l,kl]=rim(mid===undefined?clamp(ss,.01,g.d-.01):clamp(ss+Math.sign(mid-ss)*.01,0,g.d),0),[r,kr]=rim(mid===undefined?clamp(ss,.01,g.d-.01):clamp(ss+Math.sign(mid-ss)*.01,0,g.d),1);return [x,s+shift,l-x,kl,r+x,kr,zone.style,zone.solid||g.solid?.5:Q(s),g.h,g.tone,zone.f?J(zone.f,s):99,zone.f?.side??0,zone.f?.kind??0,g.line]}
  const zoneAt=m=>{let f=null,style=look,solid=false;for(const q of near_)if(q){const j=J(q,m);if(j<SOLID&&(!f||j<J(f,m)))f=q}
   if(f){const j=J(f,m);if(j<(f.kind>1?CLEAR:.6)||f.kind<1)style+=.5;else if(look!==ONEWAY)solid=true;if(f.side===null||f.kind<1)f=j<CLEAR&&f.kind>1?{...f,side:9}:null}
   return {style,solid,f}}
  const runs=[];let state=0
  for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i],m=(a+b)/2;if(b-a<.002)continue
   const now=look===ONEWAY&&list.length?between(g,list,a,b,zoneAt(m).style):0
   if(now===1){if(state===1)runs.at(-1).s.push(b);else runs.push({s:[a,b],head:state===2||a<.01&&!!ends[0].b,tail:false})}
   else if(state===1)runs.at(-1).tail=now===2
   state=now
   const zone=zoneAt(m),v=(s,k)=>{const ss=clamp(s,lo[k],hi[k]),[l]=rim(clamp(s+Math.sign(m-s)*.01,0,g.d),k),x=(k?-1:1)*min(g.h,l<g.h?l+.3:l);return B.add(g.x+g.e[0]*ss+g.n[0]*x,y,g.z+g.e[1]*ss+g.n[1]*x,0,1,0,...put(ss,x,zone,m,s))}
   B.quad(v(a,0),v(b,0),v(b,1),v(a,1))}
  if(state===1)runs.at(-1).tail=!!ends[1].b
  for(const r of runs)strip(g,list,r,ends,all)
  for(const p of pies){const zone={...zoneAt(clamp(p.s,.01,g.d-.01)),f:null};if(!p.sign)zone.style=Math.floor(zone.style)+.5
   const X=p.N.x,Z=p.N.z,c=p.sign?B.add(g.x+g.e[0]*p.si+g.n[0]*p.xi,y,g.z+g.e[1]*p.si+g.n[1]*p.xi,0,1,0,...put(p.si,p.xi,zone)):B.add(X,y,Z,0,1,0,0,p.s+shift,g.h,+p.lone,9,0,zone.style,0,g.h,g.tone,99,0,0,g.open)
   let was;p.arc.forEach((d,i)=>{const w=p.sign?B.add(X+d[0]*g.h,y,Z+d[1]*g.h,0,1,0,...put(p.s,p.sign*g.h,zone)):B.add(X+d[0]*g.h,y,Z+d[1]*g.h,0,1,0,dot(d,g.n)*g.h,p.s+dot(d,g.e)*g.h+shift,0,+p.lone,9,0,zone.style,0,g.h,g.tone,99,0,0,g.open);if(i)B.i.push(c,was,w);was=w})}
 }

 // ---- The outline: every stretch of road edge that is not inside another road, walked with the land on the left.
 function edges(g){
  let out=rims.get(g);if(out)return out;out=[];rims.set(g,out)
  const add=(x,z,X,Z,N)=>{const d=hypot(X-x,Z-z);if(d<.03)return;const u=[(X-x)/d,(Z-z)/d];out.push({p:[x,z],q:[X,Z],u,n:left(u),len:d,g,N,i:out.length,next:undefined,prev:undefined,isle:undefined,bend:undefined})}
  covers(g).forEach((c,s)=>{const k=s?-1:1,x=g.x+g.n[0]*g.h*k,z=g.z+g.n[1]*g.h*k;let free=[[0,g.d]];for(const {a,b} of c)free=cut(free,a,b)
   for(const [a,b] of free){const ax=x+g.e[0]*a,az=z+g.e[1]*a,bx=x+g.e[0]*b,bz=z+g.e[1]*b;s?add(bx,bz,ax,az,null):add(ax,az,bx,bz,null)}})
  for(const end of [0,1]){
   const N=node(...at(g,end)),h=N.arms.reduce((m,a)=>max(m,a.g.h),0);if(N.arms.find(a=>a.g.h===h)?.g!==g||(stub(g,end)??9)<SPARE)continue
   let free=[[0,PI*2]]
   for(const a of N.arms){const w=a.g.h<h-EPS?asin(a.g.h/h):PI/2,m=atan2(a.o[0],a.o[1]);for(const k of [-PI*2,0,PI*2])free=cut(free,m-w+k,m+w+k)}
   if(!free.length)continue
   // An arc that runs over north is one arc.
   if(free.length>1&&free[0][0]<1e-6&&free.at(-1)[1]>PI*2-1e-6){const a=free.shift(),b=free.pop();free.push([b[0],a[1]+PI*2])}
   const others=hood(g).touching.filter(o=>!N.arms.some(a=>a.g===o))
   for(const [a,b] of free){if(b-a<.012)continue;const K=ceil((b-a)/.21)
    for(let i=K;i>0;i--){const A=a+(b-a)*i/K,Z=a+(b-a)*(i-1)/K,x=N.x+sin(A)*h,z=N.z+cos(A)*h,X=N.x+sin(Z)*h,V=N.z+cos(Z)*h,d=hypot(X-x,V-z),u=[(X-x)/d,(V-z)/d];let open=[[0,d]]
     for(const o of others){const c=inside(x,z,...u,d,o,o.h-EPS)&&inside(x,z,...u,d,o,o.h);if(c)open=cut(open,...c)}
     for(const [p,q] of open)add(x+u[0]*p,z+u[1]*p,x+u[0]*q,z+u[1]*q,N)}}
  }
  return out
 }
 // The stretch that starts where this one stops, or stops where it starts. Both must choose each other.
 function nearest(s,from,to){
  let best=null,d=.2;const [x,z]=s[from],look=g=>{for(const o of edges(g)){const q=o[to];if(o===s||abs(q[0]-x)>.2||abs(q[1]-z)>.2)continue;const k=hypot(q[0]-x,q[1]-z);if(k<d-1e-7||k<d+1e-7&&best&&(order(o.g,best.g)||o.i-best.i)<0){d=k;best=o}}}
  look(s.g);for(const g of hood(s.g).touching)look(g);return best
 }
 const next=s=>{if(s.next===undefined){const o=nearest(s,'q','p');s.next=o&&nearest(o,'p','q')===s?o:null;if(s.next)s.next.prev=s}return s.next}
 const prev=s=>{if(s.prev===undefined){const o=nearest(s,'p','q');s.prev=o&&nearest(o,'q','p')===s?o:null;if(s.prev)s.prev.next=s}return s.prev}
 // A small patch of land with road all round is a traffic island. Returns its edge, in order.
 function isle(s){
  if(s.isle!==undefined)return s.isle
  const list=[];let p=s,far=0,area=0;do{list.push(p);far+=p.len;area+=p.p[0]*p.q[1]-p.q[0]*p.p[1];p=next(p)}while(p&&p!==s&&far<70&&list.length<90)
  if(p!==s||far>=70)return s.isle=null
  const first=list.reduce((a,b)=>(order(a.g,b.g)||a.i-b.i)<0?a:b),v=area<0?{list,first,area:-area/2}:null;for(const q of list)q.isle=v;return v
 }

 // ---- Kerbs, pavements and verges along the outline
 function borders(mine,B,rails){
  const {road,kerb,paver,verge}=B
  const onRail=(x,z)=>rails.some(r=>{const s=clamp((x-r.x)*r.e[0]+(z-r.z)*r.e[1],0,r.d);return hypot(x-r.x-r.e[0]*s,z-r.z-r.e[1]*s)<2.3})
  // Free ground to the next road, straight out from a point on the edge.
  const finish=s=>isle(s)?ISLE:s.g.edge,gap=(s,x,z,a,b)=>{let best=99,o=null;for(const g of hood(s.g)){if(g===a||g===b)continue;const c=inside(x,z,...s.n,9,g,g.h);if(c&&c[0]>.02&&c[0]<best){best=c[0];o=g}}return {best,o}}
  const depth=(s,t,a,b)=>{if(isle(s))return [ISLE.wide,1];const x=s.p[0]+s.u[0]*t,z=s.p[1]+s.u[1]*t,{best,o}=gap(s,x,z,a,b),W=s.g.edge.wide;if(!o)return [W,0]
   if(s.g.edge.raised>2&&best<7&&o.main&&abs(dot(o.n,s.g.e))<.35)return [best/2+.02,1] // a strip between two carriageways is paved right across
   const room=o.main||!s.g.main?best/2:best-.5;return room<W?[max(room,.02),1]:[W,0]}
  function corner(i){const j=next(i);if(!j)return null;let c=i.bend;if(c!==undefined)return c
   const t=turn(i.u,j.u),C=[(i.q[0]+j.p[0])/2,(i.q[1]+j.p[1])/2],a=finish(i),b=finish(j),same=a.name===b.name,lead=same?null:a.raised>b.raised?i:j
   if(t<.2){const k=min(1/max(cos(t/2),.3),1.7),m=unit([i.n[0]+j.n[0],i.n[1]+j.n[1]]);c={t,C,lead,same,join:[m[0]*k,m[1]*k],t1:0,t2:0,m1:0,m2:0}}
   else{
    let P=lead===j?0:depth(i,max(0,i.len-2.2),t<1.9?j.g:null)[0],R=lead===i?0:depth(j,min(j.len,2.2),t<1.9?i.g:null)[0];const W=tan(t/2),room=.48*min(i.len,j.len)
    let r=min(.5/(1-cos(t/2)),6,room/W);if(lead)r=min(r,(P||R)*.94)
    const det=i.n[0]*j.n[1]-i.n[1]*j.n[0],solve=()=>[(P*j.n[1]-R*i.n[1])/det,(i.n[0]*R-j.n[0]*P)/det];let M=solve(),m1=-dot(M,i.u),m2=dot(M,j.u);const k=min(1,.48*i.len/max(m1,1e-6),.48*j.len/max(m2,1e-6));if(k<1){P*=k;R*=k;M=solve();m1*=k;m2*=k;if(lead)r=min(r,(P||R)*.94)}
    const T_=r*W,round_=!lead&&r>min(P,R)+.02,O=[C[0]-i.u[0]*T_+i.n[0]*r,C[1]-i.u[1]*T_+i.n[1]*r],K=max(2,ceil(t/.22)),arc=[]
    for(let q=0;q<=K;q++){const n=spin(i.n,t*q/K),w=max(0,r-P-(R-P)*q/K);arc.push({x:O[0]-n[0]*r,z:O[1]-n[1]*r,n,b:round_?[O[0]-n[0]*w,O[1]-n[1]*w]:[C[0]+M[0],C[1]+M[1]]})}
    // Where the pavement stops short of the corner's back point, one more step closes it.
    if(!round_){const a=arc[0],b=arc.at(-1);if(T_>m1+.01)arc.unshift({...a,b:[a.x+i.n[0]*P,a.z+i.n[1]*P]});if(T_>m2+.01)arc.push({...b,b:[b.x+j.n[0]*R,b.z+j.n[1]*R]})}
    c={t,C,lead,same,arc,t1:T_,t2:T_,m1:round_?T_:max(m1,0),m2:round_?T_:max(m2,0),M:[C[0]+M[0],C[1]+M[1]],round:round_,paint:finish(lead||i).raised>1&&max(i.g.rank,j.g.rank)>2}
   }
   return i.bend=c}

  // One run of edge: F holds points from the road outwards, each with its back point b, kerb height y and paint.
  function sweep(F,look,frame,closed){
   if(F.length<2)return
   const fu=frame.u,fn=frame.n,fp=frame.p,run=(x,z)=>(x-road.ox)*fu[0]+(z-road.oz)*fu[1],out=(x,z)=>(x-fp[0])*fn[0]+(z-fp[1])*fn[1],slab=look.name==='slab',R=look.raised,block=frame.g.block;let length=run(F[0].x,F[0].z),was=null
   for(let i=0;i<F.length;i++){
    const f=F[i],a=f.n[0],b=f.n[1],x=f.x,z=f.z,y=f.y,deep=max(0,(f.b[0]-x)*a+(f.b[1]-z)*b),w=min(slab?look.wide:.16,deep),e=min(.035,w),top=max(y-.03,0),paint=f.paint?1:0,row=[];if(i)length+=hypot(x-F[i-1].x,z-F[i-1].z)
    let bx=f.b[0],bz=f.b[1]
    if(R){
     if(deep<=w){bx=x+a*w;bz=z+b*w}
     if(R>1)row.push(kerb.add(x-a*.34,.0205,z-b*.34,0,1,0,length,-1,0),kerb.add(x,.0275,z,0,1,0,length,-.66,0))
     row.push(kerb.add(x,-.02,z,-a,0,-b,length,0,paint),kerb.add(x,top,z,-a,0,-b,length,top+.02,paint),kerb.add(x,top,z,-a*.7,.7,-b*.7,length,top+.02,paint),kerb.add(x+a*e,y,z+b*e,-a*.7,.7,-b*.7,length,top+.05,paint))
     const v=slab?2:.25;row.push(kerb.add(x+a*e,y,z+b*e,0,1,0,length,v,paint),kerb.add(x+a*w,y,z+b*w,0,1,0,length,v+w,paint))
    }
    let p0=0,p1=0;if(R>2){const X=x+a*w,Z=z+b*w,D=max(0,deep-w);p0=paver.add(X,y,Z,0,1,0,run(X,Z),out(X,Z),block,0,D);p1=paver.add(f.b[0],y,f.b[1],0,1,0,run(f.b[0],f.b[1]),out(f.b[0],f.b[1]),block,D,f.shut?D:0)}
    const vi=R?0:verge.add(x-a*.55,.021,z-b*.55,0,1,0,-.55,look.wide),v0=R?verge.add(bx,y,bz,0,1,0,.45,0):verge.add(x,.0205,z,0,1,0,0,look.wide),v1=R?verge.add(bx+a*.5,-.115,bz+b*.5,0,1,0,1,0):verge.add(bx,.0035-.1*min(1,deep*2),bz,0,1,0,deep,look.wide)
    if(was){for(let k=0;k<row.length;k+=2)kerb.quad(was.row[k],row[k],row[k+1],was.row[k+1]);if(R>2)paver.quad(was.p0,p0,p1,was.p1);if(!R)verge.quad(was.vi,vi,v0,was.v0);if(!R||!f.shut&&!F[i-1].shut)verge.quad(was.v0,v0,v1,was.v1)}
    was={row,p0,p1,vi,v0,v1}
   }
  }
  const lift=(look,x,z)=>look.rise>.05&&rails.length&&onRail(x,z)?.02:look.rise
  for(const s of mine){
   const before=prev(s),A=before&&corner(before),Z=corner(s),look=finish(s),back=A?.t<1.9?before.g:null,on=Z?.t<1.9?s.next.g:null, // at a sharp nose the road beyond counts as another road
   mine=c=>!c||c.same||c.lead===s
   let t0=A?A.t2:0,t1=s.len-(Z?Z.t1:0),m0=A?A.m2:0,m1=s.len-(Z?Z.m1:0);if(t0>t1)t0=t1=(t0+t1)/2;if(m0>m1)m0=m1=(m0+m1)/2
   const spot=(t,b,y,paint,shut)=>({x:s.p[0]+s.u[0]*t,z:s.p[1]+s.u[1]*t,n:s.n,b,y,paint,shut})
   // The other road's pavement comes round the corner and drops to the level of this one.
   if(A&&!mine(A)&&!A.join&&m0>t0){const L=finish(A.lead);sweep([t0,m0].map((t,i)=>spot(t,A.M,i?.03:L.rise,A.paint)),L,A.lead)}
   if(Z&&!mine(Z)&&!Z.join&&t1>m1){const L=finish(Z.lead);sweep([m1,t1].map((t,i)=>spot(t,Z.M,i?L.rise:.03,Z.paint)),L,Z.lead)}
   const from=mine(A)||A.join?t0:m0,to=mine(Z)||Z.join?t1:m1
   if(to-from>.01){
    const near=(c,m,t)=>c?.paint&&abs(t-m)<7.2,marks=[from,to,clamp(m0,from,to),clamp(m1,from,to)],step=rails.length?1.5:7
    for(let t=from+step;t<to-.4;t+=step)marks.push(t);if(A?.paint)marks.push(min(to,t0+7.2));if(Z?.paint)marks.push(max(from,t1-7.2))
    // Another road may come close anywhere along the way, so look where it does.
    if(!isle(s)&&to-from>1)for(const o of hood(s.g)){if(o===back||o===on)continue;for(const k of [1,2]){const W=look.wide*k,c=inside(s.p[0]+s.n[0]*W,s.p[1]+s.n[1]*W,...s.u,s.len,o,o.h);if(c)for(const t of [c[0]-.05,c[0]+.3,(c[0]+c[1])/2,c[1]-.3,c[1]+.05])if(t>from&&t<to)marks.push(t)}}
    if(!mine(A)||A?.join&&!A.same)marks.push(min(to,from+1));if(!mine(Z)||Z?.join&&!Z.same)marks.push(max(from,to-1))
    const list=[...new Set(marks.map(t=>round(t*1000)/1000))].sort((a,b)=>a-b),F=[];let old
    for(const t of list){
     const [D,shut]=depth(s,clamp(t,.02,s.len-.02),back,on),x=s.p[0]+s.u[0]*t,z=s.p[1]+s.u[1]*t;let b=[x+s.n[0]*D,z+s.n[1]*D]
     if(A&&t<=m0+.002)b=A.join?[x+A.join[0]*D,z+A.join[1]*D]:mine(A)||look.raised?A.M&&!A.round?A.M:b:[x,z]
     if(Z&&t>=m1-.002)b=Z.join?[x+Z.join[0]*D,z+Z.join[1]*D]:mine(Z)||look.raised?Z.M&&!Z.round?Z.M:b:[x,z]
     let y=lift(look,x,z);if(look.raised>1&&(A?.join&&!A.same&&t<from+.5||Z?.join&&!Z.same&&t>to-.5))y=.03
     const paint=near(A,t0,t)||near(Z,t1,t)||look.raised>1&&(s.g.striped||shut&&D<3.6&&s.g.rank>2&&s.g.painted)?1:0
     F.push(spot(t,b,y,paint,shut))
    }
    // Paint changes at a stone joint, not along it.
    const runs=[[F[0]]];for(let i=1;i<F.length;i++){const both=F[i].paint&&F[i-1].paint?1:0;if(i>1&&both!==old)runs.push([{...F[i-1]}]);runs.at(-1).push({...F[i]});old=both;runs.at(-1).forEach(f=>f.paint=both)}
    for(const R of runs)sweep(R,look,s)
   }
   if(Z?.arc){const lead=Z.lead||s,L=finish(lead);sweep(Z.arc.map(q=>({...q,y:lift(L,q.x,q.z),paint:Z.paint,shut:isle(s)?1:0})),L,lead)
    // Asphalt between the rounded kerb and the corner.
    const g=s.g.rank>=s.next.g.rank?s.g:s.next.g,y=.0032,corner_=(x,z,d)=>road.add(x,y,z,0,1,0,2.2,(x+z)%50,d,1,9,0,PLAIN,0,g.h,g.tone,99,0,0,g.open),c=corner_(Z.C[0],Z.C[1],.5);let was;Z.arc.forEach((q,i)=>{const v=corner_(q.x,q.z,0);if(i)road.i.push(c,was,v);was=v})}
   // Islands are filled in one go: paved when small, planted when large.
   const I=isle(s);if(I?.first===s){const P=[];for(const q of I.list){const c=corner(q);if(c.arc)for(const a of c.arc)P.push(new T.Vector2(a.x,a.z));else P.push(new T.Vector2(...c.C))}
    const flat=P.filter((v,i)=>v.distanceTo(P[(i+1)%P.length])>.004),top=ISLE.rise-.004,green=I.area>30,v=flat.map(q=>green?verge.add(q.x,top,q.y,0,1,0,.5,0):paver.add(q.x,top,q.y,0,1,0,(q.x-s.p[0])*s.u[0]+(q.y-s.p[1])*s.u[1],(q.x-s.p[0])*s.n[0]+(q.y-s.p[1])*s.n[1],s.g.block,.4,.4))
    for(const t of T.ShapeUtils.triangulateShape(flat,[]))(green?verge:paver).i.push(v[t[0]],v[t[1]],v[t[2]])}
  }
 }
 // Gully grates along the kerb and rails let into the road.
 function fittings(cell,mine,{kerb}){
  const plate=(x,z,u,l,w,y,v)=>{const n=left(u),q=[[-l,-w],[l,-w],[l,w],[-l,w]].map(([a,b])=>kerb.add(x+u[0]*a+n[0]*b,y,z+u[1]*a+n[1]*b,0,1,0,a+l,v+b+w,0));kerb.quad(...q)}
  for(const s of mine)if(s.g.edge.raised>2&&!s.N&&!isle(s))for(let t=6+hash(s.g.way+'g'+s.g.i)*8;t<s.len-5;t+=26)plate(s.p[0]+s.u[0]*t-s.n[0]*.19,s.p[1]+s.u[1]*t-s.n[1]*.19,s.u,.3,.13,.031,4)
  for(const r of railsOf(cell)){const e=r.e,n=left(e);for(const k of [-.8,.8]){const x=r.x+n[0]*k,z=r.z+n[1]*k;let free=[[0,r.d]];for(const g of around(r.x,r.z,r.x+e[0]*r.d,r.z+e[1]*r.d)){const c=!g.own&&inside(x,z,...e,r.d,g,g.h);if(c)free=cut(free,...c)}
   let last=0;for(const [a,b] of [...free,[r.d,r.d]]){if(a-last>.1)plate(x+e[0]*(a+last)/2,z+e[1]*(a+last)/2,e,(a-last)/2,.085,.0225,6);last=b}}}
 }

 const railsOf=c=>c.rails_??=c.items.filter(q=>q.k==='t').map(q=>({x:q.x,z:q.z,d:q.d,e:[(q.u-q.x)/q.d,(q.v-q.z)/q.d]}))
 let lines=null // the middle strips of the cell being drawn, for photo/barriers.js
 function draw(cell){
  fresh()
  const ox=cell.i*SIZE,oz=cell.j*SIZE,home=g=>!g.own&&Math.floor((g.x+g.X)/2/SIZE)===cell.i&&Math.floor((g.z+g.Z)/2/SIZE)===cell.j
  for(const o of cell.root.children.filter(o=>o.userData.road)){cell.root.remove(o);o.geometry.dispose()}
  const mine=cell.items.filter(q=>q.k==='r').map(wrap).filter(home).sort(order)
  lines=cell.strips=[]
  if(mine.length){
   for(const b of Object.values(B))b.start(ox,oz)
   const rails=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=cells.get((cell.i+i)+':'+(cell.j+j));if(c)for(const r of railsOf(c))if(abs(r.x-ox-SIZE/2)<140&&abs(r.z-oz-SIZE/2)<140)rails.push(r)}
   // Top layers first, so hidden layers below cost nothing.
   for(const g of [...mine].sort((a,b)=>b.y-a.y||order(a,b))){for(const b of [B.road,B.kerb,B.paver,B.rail])b.up=g.up;ribbon(g,B)}
   for(const b of Object.values(B))b.up=null
   const rim=mine.filter(g=>!g.lift).flatMap(edges);borders(rim,B,rails);fittings(cell,rim,B)
   for(const k in B){const o=B[k].mesh(looks[k]||surf[k]);if(o)cell.root.add(o)}
   const up=mine.filter(g=>g.lift);if(up.length)high.build(cell,up,{ox,oz,bare,beyond,twin,roof})
  }
  cell.partRoads=!whole(cell);waiting||=cell.partRoads
  return true
 }
 // For raised roads: where a side is open, what the road carries on into at an end, and how far the other half of a divided road is.
 const carry=(g,end)=>{const N=node(...at(g,end)),a=N.arms.find(q=>q.g===g&&q.end===end);return a?.mate?.g||(N.arms.length===2?N.arms.find(q=>q!==a)?.g:null)||null}
 // Is there another deck over this spot? Nothing tall stands there.
 const roof=(x,z,y)=>around(x-1,z-1,x+1,z+1).some(o=>{if(!o.lift||heightOn(o.t,x,z)<y+1.5)return false;const s=clamp((x-o.x)*o.e[0]+(z-o.z)*o.e[1],0,o.d);return hypot(x-o.x-o.e[0]*s,z-o.z-o.e[1]*s)<o.h+2.2})
 const beyond=(g,end)=>({next:carry(g,end),arms:node(...at(g,end)).arms.length})
 function bare(g,k){const mates=[];for(const end of [0,1]){let p=g,e=end,far=0;while(far<g.w*1.6){const [x,z]=at(p,e),a=node(x,z).arms.find(q=>q.g===p&&q.end===e);if(!a?.mate||a.mate.g===g)break;p=a.mate.g;e=1-a.mate.end;mates.push(p);far+=p.d}}
  let free=[[0,g.d]];for(const {a,b,o} of covers(g)[k])if(!mates.includes(o))free=cut(free,a,b);return free.filter(([a,b])=>b-a>.05)}
 const twin=(g,k,s)=>{const n=k?[-g.n[0],-g.n[1]]:g.n,x=g.x+g.e[0]*s+n[0]*g.h,z=g.z+g.e[1]*s+n[1]*g.h;let best=99;for(const o of hood(g)){if(!o.lift||o.way===g.way)continue;const c=inside(x,z,...n,15,o,o.h);if(c&&c[0]<best)best=c[0]}return best}
 const whole=c=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(!cells.has((c.i+i)+':'+(c.j+j)))return false;return true}

 // Distance from a point to the nearest road edge, below zero on the road.
 const room=(x,z)=>{let b=99;for(const q of index.search({minX:x,minY:z,maxX:x,maxY:z})){const g=wrap(q.t),s=clamp((x-g.x)*g.e[0]+(z-g.z)*g.e[1],0,g.d);if(g.up?.(x,z)>STEP)continue;b=min(b,hypot(x-g.x-g.e[0]*s,z-g.z-g.e[1]*s)-g.h)}return b}

 return {
  // roads: the index of loaded road pieces. loaded: the map of loaded cells. Without them the earlier drawing stays.
  link(roads,map){index=roads;cells=map},
  build:cell=>index?draw(cell):null,
  // The raised middle strips within reach of a point.
  strips(x,z,r){const out=[];if(cells)for(let i=Math.floor((x-r)/SIZE)-1;i<=Math.floor((x+r)/SIZE)+1;i++)for(let j=Math.floor((z-r)/SIZE)-1;j<=Math.floor((z+r)/SIZE)+1;j++)for(const q of cells.get(i+':'+j)?.strips||[])if(hypot((q.x+q.u)/2-x,(q.z+q.v)/2-z)<r+hypot(q.u-q.x,q.v-q.z)/2)out.push(q);return out},
  // Cells at the rim of the loaded area are drawn before their neighbours arrive. Once those are in, draw them again, one a frame.
  refine(){if(!waiting)return;let left_=false;for(const c of cells.values())if(c.partRoads&&c.root.parent){if(whole(c)){draw(c);return}left_=true}waiting=left_},
  // Should this junction have traffic lights?
  lights(x,z){fresh();return node(x,z).light},
  // Where a traffic light stands for road t at the junction (x,z): how far back, and how far out from the centre line.
  // The left kerb comes first. Where another carriageway runs there, take the nearest pavement on either side.
  // None at all for a short link that lies inside the junction, because its light would stand in the traffic.
  signal(t,x,z){fresh();const g=wrap(t),N=node(x,z),a=N.arms.find(q=>q.g===g);if(!a)return [6,g.h+.5]
   const back=mouth(N,a)+(g.main?STOP:.8),[ox,oz]=a.o,X=x+ox*back,Z=z+oz*back,first=g.one&&!a.end?-1:1
   for(let k=0;k<8;k++)for(const side of [first,-first]){const out=side*(g.h+.7+k);if(k<1&&side!==first)continue;if(room(X+oz*-out,Z+ox*out)>.5)return [back,out]}
   return null},
  // How far back from the junction (x,z) the painted crossing on road t lies. None where there are no stripes.
  crossing(t,x,z){fresh();const g=wrap(t),N=node(x,z),a=N.arms.find(q=>q.g===g);return a&&mark(N,a)===2?mouth(N,a)+(ZEBRA[0]+ZEBRA[1])/2:null},
  // Height of the ground a person stands on: the pavement where there is one.
  height(x,z){let h=0;for(const q of index.search({minX:x,minY:z,maxX:x,maxY:z})){const g=wrap(q.t),s=clamp((x-g.x)*g.e[0]+(z-g.z)*g.e[1],0,g.d),d=hypot(x-g.x-g.e[0]*s,z-g.z-g.e[1]*s)-g.h,up=g.up?g.up(x,z):0;if(up>STEP)continue;if(d<=0)return up;if(!g.own&&g.edge.raised>2&&d<g.edge.wide)h=g.edge.rise}return h},
  materials:looks
 }
}
