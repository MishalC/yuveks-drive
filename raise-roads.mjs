// Works out how high every raised road lies and writes docs/map/raised.json, which stream.js reads for the photo look.
// usage: node raise-roads.mjs <raised.json from OpenStreetMap> . Needs no network. Bridges, layers and expressways come from OpenStreetMap
// (ODbL); heights, ramps, banks and pillars come from the rules below, because the map holds none of them.
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {DECK,CLEAR,PIECE} from './photo/levels.js'
const {hypot,abs,min,max,floor,ceil,round,sign,sin,PI}=Math
const source=process.argv[2];if(!source)throw Error('usage: node raise-roads.mjs <raised.json>')
const NEED=CLEAR+DECK+.12 // from the road below to the road above

// ---- The map, and what OpenStreetMap says about it
const ranges=JSON.parse(fs.readFileSync('docs/map/ranges.json')),more=JSON.parse(fs.readFileSync('docs/map/more.json')),files={},seen=new Set(),rows=[],rails=[],solids=[]
const section=(name,[n,a,l])=>JSON.parse(gunzipSync((files[name+n]??=fs.readFileSync(`docs/map/${name}${n}.dat`)).subarray(a,a+l)))
for(const k in ranges)for(const r of [...section('area',ranges[k]),...more[k]?section('more',more[k]):[]]){const id=r[1]+r[0];if(seen.has(id))continue;seen.add(id);if(r[1]==='r')rows.push(r);else if(r[1]==='t')rails.push(r);else if(r[1]==='b'&&r[2].length>2)solids.push(r)}
const width=(n='',type)=>n=='Marine Drive'?15:n=='Galle Road'?14:['primary','trunk','motorway'].includes(type)?12:type=='secondary'?10:type=='tertiary'?9:type=='service'?5.2:6.7
const key=(x,z)=>round(x*20)+','+round(z*20),ends=new Map();rows.forEach(r=>r[2].forEach(([x,z],i)=>{const k=key(x,z);ends.has(k)?ends.get(k).push([r,i]):ends.set(k,[[r,i]])}))
const find=(x,z)=>{x=round(x*10)/10;z=round(z*10)/10;for(const a of [0,.1,-.1])for(const b of [0,.1,-.1]){const q=ends.get(key(x+a,z+b));if(q)return q}return null}
const tags=new Map(),loose=[],stats={ways:0,whole:0,part:0,none:0,loose:0}
const flyovers=[];for(const e of JSON.parse(fs.readFileSync(source)).elements){
 if(e.type==='way'&&!e.tags.highway&&/fly.?over/i.test(e.tags.name||''))for(const g of e.geometry)flyovers.push([(g.lon-79.854)*110500,(6.89-g.lat)*110600])
 if(e.type!=='way'||!e.tags.highway||/foot|path|steps|cycle|pedestrian|construction|corridor/.test(e.tags.highway))continue
 const P=e.geometry.map(g=>find((g.lon-79.854)*110500,(6.89-g.lat)*110600)),n=P.filter(Boolean).length;stats.ways++;stats[n===P.length?'whole':n?'part':'none']++
 for(let i=1;i<P.length;i++){let found=false;if(P[i]&&P[i-1])for(const [r,a] of P[i-1])for(const [q,b] of P[i])if(q===r&&abs(a-b)===1){tags.set(r[0]+'#'+max(a,b),e.tags);found=true}
  // The map was drawn from an older copy of OpenStreetMap, so some points have moved. Those stretches are matched by where they lie, further down.
  if(!found&&(e.tags.bridge||e.tags.layer)){const [a,b]=[e.geometry[i-1],e.geometry[i]].map(g=>[(g.lon-79.854)*110500,(6.89-g.lat)*110600]),d=hypot(b[0]-a[0],b[1]-a[1]);if(d>1)loose.push({a,b,d,ux:(b[0]-a[0])/d,uz:(b[1]-a[1])/d,t:e.tags,way:e.id})}}
}

// ---- The road network, cut into pieces of at most PIECE metres
const N=[],nodeAt=new Map(),node=(x,z)=>{const k=key(x,z);let n=nodeAt.get(k);if(!n){n={x,z,h:0,base:0,floor:0,arms:[],id:N.length};N.push(n);nodeAt.set(k,n)}return n}
const S=[],lines=new Map()
for(const r of rows){
 const [id,,P,name='',type,one]=r,w=width(name,type),fast=/^motorway/.test(type),pillars=/Port Access Elevated|Golden Gate Kalyani/.test(name),chain=[]
 let a=node(...P[0]),n=0
 for(let i=1;i<P.length;i++){
  const [x,z]=P[i-1],[u,v]=P[i],d=hypot(u-x,v-z);if(d<=.05){a=node(u,v);continue}
  const t=tags.get(id+'#'+i)||{},bridge=!!t.bridge&&t.bridge!=='no',L=max(pillars?2:-9,t.layer!==undefined?+t.layer||0:bridge?1:t.tunnel?-1:0),K=ceil(d/PIECE)
  for(let k=1;k<=K;k++){const b=k===K?node(u,v):{x:x+(u-x)*k/K,z:z+(v-z)*k/K,h:0,base:0,floor:0,arms:[],id:N.length};if(k<K)N.push(b)
   const s={r,id,i:++n,p:i,a,b,d:d/K,w,type,name,one:one==='yes',fast,main:fast&&type==='motorway',pillars,bridge:bridge||pillars,L,bank:t.embankment==='yes',ux:(u-x)/d,uz:(v-z)/d,deck:false};S.push(s);chain.push(s);a.arms.push(s);b.arms.push(s);a=b}
 }
 lines.set(id,chain)
}
const R=[];for(const r of rails)for(let i=1;i<r[2].length;i++){const [x,z]=r[2][i-1],[u,v]=r[2][i],d=hypot(u-x,v-z);if(d>.05)R.push({rail:true,a:{x,z,h:0},b:{x:u,z:v,h:0},d,w:3.4,L:0,ux:(u-x)/d,uz:(v-z)/d,id:'t'+r[0]})}
const G=40,grid=(list,box)=>{const g=new Map();for(const s of list){const [x0,z0,x1,z1]=box(s);for(let i=floor(x0/G);i<=floor(x1/G);i++)for(let j=floor(z0/G);j<=floor(z1/G);j++){const k=i*4096+j;g.has(k)?g.get(k).push(s):g.set(k,[s])}}
 return (x0,z0,x1,z1)=>{const out=new Set();for(let i=floor(x0/G);i<=floor(x1/G);i++)for(let j=floor(z0/G);j<=floor(z1/G);j++)for(const s of g.get(i*4096+j)||[])out.add(s);return out}}
const span=(s,m=0)=>[min(s.a.x,s.b.x)-m,min(s.a.z,s.b.z)-m,max(s.a.x,s.b.x)+m,max(s.a.z,s.b.z)+m],ways=grid([...S,...R],s=>span(s)),near=(s,m=0)=>ways(...span(s,m))
const along=(s,x,z)=>min(s.d,max(0,(x-s.a.x)*s.ux+(z-s.a.z)*s.uz)),off=(s,x,z)=>{const t=along(s,x,z);return hypot(x-s.a.x-s.ux*t,z-s.a.z-s.uz*t)},high=(s,t)=>s.a.h+(s.b.h-s.a.h)*t/s.d
const other=(s,n)=>s.a===n?s.b:s.a

for(const q of loose)for(const s of ways(min(q.a[0],q.b[0])-4,min(q.a[1],q.b[1])-4,max(q.a[0],q.b[0])+4,max(q.a[1],q.b[1])+4)){
 if(s.rail||s.tagged||s.type!==q.t.highway||s.name&&q.t.name&&s.name!==q.t.name||abs(s.ux*q.ux+s.uz*q.uz)<.96)continue
 const x=(s.a.x+s.b.x)/2,z=(s.a.z+s.b.z)/2,t=(x-q.a[0])*q.ux+(z-q.a[1])*q.uz;if(t<-8||t>q.d+8||abs((x-q.a[0])*q.uz-(z-q.a[1])*q.ux)>3.5)continue
 const bridge=!!q.t.bridge&&q.t.bridge!=='no',L=q.t.layer!==undefined?+q.t.layer||0:bridge?1:0;if(bridge&&L>0&&!s.bridge&&!s.pillars){s.tagged=L;s.way=q.way}}
// They only settle which road is on top where an ordinary one crosses an expressway, or a flyover crosses another road, and the matched points know of no bridge.
const flyover=t=>t.name!=='Galle Road'&&(/fly.?over/i.test(t.name)||flyovers.some(([x,z])=>hypot(x-t.a.x,z-t.a.z)<25))
const settle=(t,o)=>{if(t.fast||o.fast&&!o.main||o.pillars||t.L!==o.L||t.bridge||o.bridge||!o.fast&&!flyover(t))return;for(const q of S)if(q.tagged&&!q.bridge&&(q.id===t.id||q.way===t.way)){q.bridge=true;q.L=q.tagged;stats.loose++}console.log('a bridge after all:',t.name||t.type,t.id,'over',o.name||o.type,o.id,round(t.a.x),round(t.a.z))}
{const meet=(s,o)=>{const c=s.ux*o.uz-s.uz*o.ux;if(abs(c)<.02)return false;const px=o.a.x-s.a.x,pz=o.a.z-s.a.z,t=(px*o.uz-pz*o.ux)/c,q=(px*s.uz-pz*s.ux)/c;return t>-1e-6&&t<s.d+1e-6&&q>-1e-6&&q<o.d+1e-6&&s.a!==o.a&&s.a!==o.b&&s.b!==o.a&&s.b!==o.b}
 for(const s of S)if(s.tagged)for(const o of near(s))if(!o.rail&&o.id!==s.id&&!o.tagged&&meet(s,o))settle(s,o)}

// A road that ends within half a metre of another one meets it there, as roadnet.mjs has it: the point got lost when the map was drawn. Both lie at one height.
const ties=[],welds=[],welded=new Set();for(const n of N){if(n.arms.length!==1)continue;const s=n.arms[0];for(const o of ways(n.x-1,n.z-1,n.x+1,n.z+1)){if(o.rail||o===s||o.a===n||o.b===n||off(o,n.x,n.z)>.55||o.id===s.id&&abs(o.i-s.i)<4||[s,o].every(q=>q.bridge||q.fast||q.L>0)&&!(s.L===o.L&&[s,o].every(q=>q.fast&&!q.main&&!q.bridge)))continue
 const t=s.a===n?0:s.d,q=along(o,n.x,n.z);welds.push([n,o,q,s]);welded.add(s.id+'/'+o.id).add(o.id+'/'+s.id);ties.push({s,o,t,q,weld:1},{s:o,o:s,t:q,q:t,weld:1})}}

// ---- Where roads cross without a shared point, and which one is on top
const crossings=[]
for(const s of S){if(!(s.bridge||s.fast||s.L>0))continue
 for(const o of near(s)){if(o===s||o.id===s.id&&abs(o.i-s.i)<2)continue;if(!o.rail&&(o.bridge||o.fast||o.L>0)&&(o.id<s.id||o.id===s.id&&o.i<s.i))continue
  if(welded.has(s.id+'/'+o.id)&&welds.some(([n,a,,b])=>(a.id===o.id&&b.id===s.id||a.id===s.id&&b.id===o.id)&&off(s,n.x,n.z)<20&&off(o,n.x,n.z)<20))continue
  const px=o.a.x-s.a.x,pz=o.a.z-s.a.z,c=s.ux*o.uz-s.uz*o.ux;if(abs(c)<.02)continue;const t=(px*o.uz-pz*o.ux)/c,q=(px*s.uz-pz*s.ux)/c;if(t<-1e-6||t>s.d+1e-6||q<-1e-6||q>o.d+1e-6)continue
  if([s.a,s.b].some(n=>n===o.a||n===o.b))continue
  if(abs(c)<.25&&s.fast&&o.fast&&s.L===o.L&&s.bridge===o.bridge)continue // two roads that merge
  const rank=w=>w.rail?-1:w.L*10+(w.fast?w.main?3:4:0)+(w.bridge?2:0),top=rank(s)>rank(o)||rank(s)===rank(o)&&(s.name+s.id>o.name+o.id)?s:o,low=top===s?o:s,at=top===s?t:q,lo=top===s?q:t
  const e=min(70,(low.w/2+top.w/2*abs(s.ux*o.ux+s.uz*o.uz))/abs(c)+1);crossings.push({top,low,at,lo,e,rank:rank(top)})}}
const plain=s=>!s.bridge&&!s.fast&&s.L<=0
// Some roads on the ground cross another one, or a railway, without a point in common. Those places count as junctions too.
const joints=new Set(welds.filter(([,o,,s])=>plain(o)||plain(s)).flatMap(([n,o,q])=>[n,q<o.d/2?o.a:o.b])),join=(s,o,t,q)=>{joints.add(t<s.d/2?s.a:s.b);if(!o.rail)joints.add(q<o.d/2?o.a:o.b)}
for(const s of S){if(!plain(s))continue;for(const o of near(s)){if(o===s||o.id===s.id&&abs(o.i-s.i)<2||!o.rail&&(!plain(o)||o.a.id<s.a.id))continue
 const px=o.a.x-s.a.x,pz=o.a.z-s.a.z,c=s.ux*o.uz-s.uz*o.ux;if(abs(c)<.1)continue;const t=(px*o.uz-pz*o.ux)/c,q=(px*s.uz-pz*s.ux)/c;if(t<0||t>s.d||q<0||q>o.d||s.a===o.a||s.a===o.b||s.b===o.a||s.b===o.b)continue;join(s,o,t,q)}}
// A junction with a road that stays on the ground.
const grounded=n=>joints.has(n)||n.arms.length>2&&n.arms.some(plain)

// How far from n, leaving s behind, the road runs before it meets a ground road. Where the two part at a narrow angle the ramp can only start once they are clear of each other.
function run(s,n){
 let d=0,path=[];for(let k=0;k<60;k++){
  if(grounded(n)){let lost=0;const mine=path.length?path:[s];for(const o of n.arms){if(mine.includes(o)||!plain(o))continue;const away=abs(o.ux*s.ux+o.uz*s.uz);if(away<.8)continue
    let far=0;for(const p of [...mine].reverse()){const m=p.a===n||far===0&&p.b===n?p:p,x=(m.a.x+m.b.x)/2,z=(m.a.z+m.b.z)/2;let b=99;for(const q of near(m,14))if(!q.rail&&q.id===o.id)b=min(b,off(q,x,z));if(b>(m.w+o.w)/2)break;far+=m.d}lost=max(lost,far)}return {d:max(d-lost,d*.5),n}}
  const o=n.arms.length===2?n.arms.find(q=>q!==s):n.arms.filter(q=>q!==s).sort((a,b)=>abs(b.ux*s.ux+b.uz*s.uz)-abs(a.ux*s.ux+a.uz*s.uz))[0];if(!o)return {d:999,n};d+=o.d;path.push(o);n=other(o,n);s=o;if(d>600)break}
 return {d:999,n}}

// Where the map gives no bridge and a link road reaches the ground close by, it crosses on the level.
// The same where two links cross, unless the upper one passes over another road close by as well.
let level=0;for(let i=crossings.length;i--;){const {top,low,at,lo}=crossings[i];if(top.fast&&low.fast&&!top.main&&!low.main&&!top.bridge&&!low.bridge&&top.L===low.L&&!crossings.some(c=>c.top.id===top.id&&c.low.id!==low.id&&hypot(c.top.a.x-top.a.x,c.top.a.z-top.a.z)<80)){ties.push({s:top,o:low,t:at,q:lo});crossings.splice(i,1);continue}if(top.fast&&!top.main&&!low.rail&&plain(low)&&!top.bridge&&top.L===low.L&&min(run(top,top.a).d,run(top,top.b).d)<90){join(top,low,crossings[i].at,crossings[i].lo);crossings.splice(i,1);level++}}

// An expressway that runs along on top of a smaller road goes up on pillars for that stretch.
let beside=0;for(const s of S){if(!s.main||s.pillars||s.bridge)continue;for(const o of near(s,10)){if(o.rail||!plain(o)||abs(s.ux*o.ux+s.uz*o.uz)<.9)continue;const x=(s.a.x+s.b.x)/2,z=(s.a.z+s.b.z)/2;if(off(o,x,z)>(s.w+o.w)/2-1.3)continue;if(min(run(s,s.a).d,run(s,s.b).d)<170)continue;crossings.push({top:s,low:o,at:s.d/2,lo:along(o,x,z),e:s.d/2+3,rank:3});beside++;break}}

// A ramp from height H down to zero: flat at the top, steepest g in the middle, and flat again at the foot. L: length of each curve.
const ramp=(H,g,L,d)=>{const D=H/g+L;return d<=0?H:d>=D?0:d<L?H-g*d*d/(2*L):d>D-L?g*(D-d)**2/(2*L):H-g*(d-L/2)}
// Lets a height flow out from a crossing along every road.
class Heap{constructor(){this.a=[]}push(v){const a=this.a;let i=a.length;a.push(v);while(i){const p=i-1>>1;if(a[p][0]<=v[0])break;a[i]=a[p];i=p}a[i]=v}pop(){const a=this.a,top=a[0],v=a.pop();if(a.length){let i=0;for(;;){let c=i*2+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[c][0]>=v[0])break;a[i]=a[c];i=c}a[i]=v}return top}get size(){return this.a.length}}
function flow(starts,visit,pass=()=>true){const q=new Heap(),done=new Map();for(const [n,d,k] of starts)q.push([d,n,k]);while(q.size){const [d,n,k]=q.pop();if(done.has(n))continue;done.set(n,d);if(visit(n,d,k)===false)continue;for(const s of n.arms)if(pass(s)){const o=other(s,n);if(!done.has(o))q.push([d+s.d,o,k])}}return done}

// ---- Expressways: on a bank, or on pillars, coming down where they meet ordinary roads and where another road passes over them
const fastNodes=N.filter(n=>n.arms.some(s=>s.fast)),ground=fastNodes.filter(n=>joints.has(n)||n.arms.some(plain))
const slow=(x,z)=>.5+.25*sin(x/410+1.3*sin(z/530))+.25*sin(z/370+1.7*sin(x/610))
for(const n of fastNodes){const m=n.arms.filter(s=>s.main);n.base=m.length?m.some(s=>s.pillars)?8.6:3.2+1.5*slow(n.x,n.z):0}
const lower=(starts,at,g,tight)=>flow(starts,(n,d)=>{const c=at+max(0,d-tight)*g;if(c>10)return false;n.base=min(n.base,c)},s=>s.fast)
lower(ground.map(n=>[n,0]),0,.03,25)
for(const c of crossings)if(c.low.fast&&!c.low.pillars)lower([[c.low.a,c.lo],[c.low.b,c.low.d-c.lo]],.5,.028,c.top.w/2+8)
{const all=[];for(const n of fastNodes)if(n.base>0&&n.arms.some(s=>s.fast&&!s.main))all.push(n);const top=new Map()
 for(const n of all){const H=n.base;if(!n.arms.some(s=>s.main))continue;const g=H>5?.048:.036,L=min(30,H/g);flow([[n,0]],(m,d)=>{const h=ramp(H,g,L,d);if(h<=0)return false;if(m!==n&&m.arms.some(s=>s.main)&&d>0)return false;top.set(m,max(top.get(m)||0,h))},s=>s.fast&&!s.main)}
 const near_=flow(ground.map(n=>[n,0]),(n,d)=>d<400,s=>s.fast);for(const [n,h] of top)if(!n.arms.some(s=>s.main))n.base=max(n.base,min(h,.038*max(0,(near_.get(n)??999)-8)))}
// Where pillars give way to a bank, and a bank to a low stretch, the road eases from one height to the other.
{const q=new Heap(),done=new Set();for(const n of fastNodes)q.push([n.base,n]);while(q.size){const [h,n]=q.pop();if(done.has(n))continue;done.add(n);n.base=h;for(const s of n.arms)if(s.fast){const o=other(s,n);if(!done.has(o)&&o.base>h+s.d*.026)q.push([h+s.d*.026,o])}}}

// ---- Bridges over water only: a low hump, higher for a longer bridge, and never more than its ends have room for
const over=new Set(crossings.map(c=>c.top)),humps=[],done=new Set();let flat=0
for(const s of S){if(!s.bridge||s.fast||done.has(s))continue
 const list=[s];done.add(s);for(let k=0;k<list.length;k++)for(const n of [list[k].a,list[k].b])for(const o of n.arms)if(o.bridge&&!o.fast&&!done.has(o)){done.add(o);list.push(o)}
 if(list.some(o=>over.has(o)))continue
 const long=list.reduce((a,o)=>a+o.d,0),tips=[];for(const o of list)for(const n of [o.a,o.b])if(n.arms.some(q=>!list.includes(q))||n.arms.length===1)tips.push([o,n])
 const room=min(...tips.map(([o,n])=>n.arms.length===1?60:run(o,n).d)),H=min(.7+long*.03,4.2,(room-6)*.055);if(H<.45){flat++;continue}
 humps.push({list,H,long,tips,room})
}
// The two halves of a divided road get the same hump.
for(const a of humps)for(const b of humps)if(a!==b&&abs(a.H-b.H)>.01&&a.list.some(s=>b.list.some(o=>abs(s.ux*o.ux+s.uz*o.uz)>.9&&off(o,(s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2)<20)))a.H=b.H=min(a.H,b.H)

// Roads that cross or meet without a shared point, where the upper one is too low to pass over: both get the same height there. Found below, in open().
const NEEDS=c=>c.low.rail?NEED-.5:NEED,gap=c=>high(c.top,c.at)-max(0,high(c.low,c.lo)),fit=new Map();for(const s of S)s.w0=s.w
function level_(){let moved=0;for(let k=0;k<3;k++)for(const {s,o,t,q} of ties){const h=high(s,t),e=high(o,q);if(h-e>.04){moved++;for(const n of [o.a,o.b]){n.h=max(n.h,h);n.tied=true}}else if(e-h>.3&&!s.fast){for(const n of [s.a,s.b])n.h=max(n.h,e)}}return moved}
function solve(){
for(const n of N){n.h=n.base;n.floor=0;n.tied=false}fit.clear();for(const s of S)s.w=s.w0
// ---- Heights, one level after the other. A crossing lifts the upper road, and the lift runs down along every road that leads to it.
// It has to be gone before it reaches a road that stays low: the one underneath, and a junction on the ground if that leaves a slope a car can climb.
const blend=(a,b)=>{const k=min(.9,a,b);if(k<=0)return max(a,b);const q=max(k-abs(a-b),0)/k;return max(a,b)+q*q*k/4}
const limit=t=>t.fast?[.035,.05,60]:[.053,.078,34],lows=new Map();for(const c of crossings)for(const n of [c.low.a,c.low.b])lows.set(n,c)
const reach=new Map();for(const n of N)if(grounded(n)){let w=0;for(const a of n.arms)if(!plain(a))for(const o of n.arms)if(plain(o)){const t=other(a,n),u=other(o,n),f=((t.x-n.x)*(u.x-n.x)+(t.z-n.z)*(u.z-n.z))/(a.d*o.d);if(f>.7)w=max(w,min(60,(a.w+o.w)/2/max(.12,Math.sqrt(1-f*f))))}reach.set(n,w)}
for(const q of humps){const g=min(.06,max(.045,q.H/max(8,q.room-8))),L=min(14,q.H/g);flow(q.tips.map(([,n])=>[n,0]),(n,d)=>{const h=ramp(q.H,g,L,d);if(h<=0)return false;n.h=max(n.h,h)},s=>!q.list.includes(s));for(const s of q.list)for(const n of [s.a,s.b])n.h=max(n.h,q.H)}
function plan(c){
 const {top}=c,[g0,g1,L0]=limit(top),H=c.H=min(17,NEEDS(c)+max(0,high(c.low,c.lo))),S0=c.e+4,list=[],caps=[[],[]];let hit=[999,999]
 flow([[top.a,c.at,0],[top.b,top.d-c.at,1]],(n,d,k)=>{if(d>460)return false;list.push([n,d,k]);const l=lows.get(n);if(l&&l.top!==top&&n.h<H-2&&d>S0)hit[k]=min(hit[k],d-10);if(reach.has(n))caps[k].push(d-reach.get(n))})
 c.list=list;c.room=caps.map((ds,k)=>{const most=hit[k];ds=ds.filter(d=>d<most).sort((a,b)=>a-b);for(const d of ds){const D=d-S0;if(D>8&&H/(D*.86)<=g1)return D}return max(H/.085,most-S0)})
}
// No slope a car cannot climb, whatever the map says: the lower end comes up. Roads that stay low below another one are left alone as long as they can be.
// A road that meets one road level and passes below another close by may be steeper.
function ease(fast,road){const sharp=new Set(ties.filter(q=>!q.weld).map(q=>q.o.id).filter(id=>crossings.some(c=>c.low.id===id)));const q=new Heap(),done=new Set();for(const n of N)if(n.h>.3)q.push([-n.h,n]);while(q.size){const [h,n]=q.pop();if(done.has(n)||-h<n.h-1e-6)continue;done.add(n);for(const s of n.arms){const o=other(s,n),need=-h-s.d*(s.fast?fast:sharp.has(s.id)?road*1.3:road);if(!done.has(o)&&need>o.h+.001){o.h=need;q.push([-need,o])}}}}
// A flyover does not sag between two crossings: a dip that never comes near the ground is filled up to the lower of its two sides.
function fill(){const q=new Heap(),done=new Set(),open=n=>n.h>1.6&&!grounded(n)&&!lows.has(n)&&n.arms.length>1&&!n.arms.some(s=>s.fast);for(const n of N)if(n.h>1.6&&!open(n)||n.h<=1.6&&n.h>0)q.push([n.h,n]);while(q.size){const [h,n]=q.pop();if(done.has(n))continue;done.add(n);for(const s of n.arms){const o=other(s,n);if(done.has(o)||!open(o))continue;o.h=max(o.h,h);q.push([o.h,o])}}}
const how=(H,D,[g0,g1,L0])=>{let L=min(L0,H/g0),g=g0;if(H/g+L>D){L=min(L,D*.15);g=H/max(1,D-L)}return [g,min(L,H/g)]}
for(let pass=0;pass<4;pass++){for(const r of [...new Set(crossings.map(c=>c.rank))].sort((a,b)=>a-b)){
 const now=crossings.filter(c=>c.rank===r&&(!pass||gap(c)<NEEDS(c)-.03));now.forEach(plan)
 // Both halves of a divided road climb alike.
 for(const a of now)for(const b of now){if(a===b||abs(a.top.a.x-b.top.a.x)>45||abs(a.top.a.z-b.top.a.z)>45)continue;const f=a.top.ux*b.top.ux+a.top.uz*b.top.uz;if(abs(f)<.94)continue;const k=f>0?0:1
  if(abs(a.top.ux*(b.top.a.z-a.top.a.z)-a.top.uz*(b.top.a.x-a.top.a.x))<26)for(const i of [0,1])a.room[i]=b.room[i^k]=min(a.room[i],b.room[i^k])}
 const lift=new Map();for(const c of now){const w=c.room.map(D=>how(c.H,D,limit(c.top)));for(const [n,d,k] of c.list){const h=ramp(c.H,...w[k],d-c.e-4);if(h<=0)continue;lift.set(n,max(lift.get(n)||0,h));if(d<=c.e+PIECE+2)n.floor=max(n.floor,min(c.H,h))}}
 for(const [n,h] of lift)n.h=blend(n.h,h)
}fill();ease(.05,.075)}

// ---- Smoothing. Kinks are worn down, overlapping roads on one level are drawn together, and what a crossing needs is kept.
level_();ease(.05,.075)
const held=n=>n.h<.02&&reach.has(n),up=N.filter(n=>n.h>.02||n.arms.some(s=>s.fast)&&!held(n)),crossed=new Set();for(const c of crossings)for(const o of [c.top,c.low])crossed.add(o)
const pairs=[],split=(s,o)=>crossings.some(c=>c.top===s&&c.low===o||c.top===o&&c.low===s)
const clash=new Map();for(const c of crossings){const k=c.top.id+'/'+c.low.id;clash.has(k)?clash.get(k).push(c):clash.set(k,[c])}
const parted=(s,o,x,z)=>[...clash.get(s.id+'/'+o.id)||[],...clash.get(o.id+'/'+s.id)||[]].some(c=>hypot(c.top.a.x+c.top.ux*c.at-x,c.top.a.z+c.top.uz*c.at-z)<c.e+30)
for(const n of up){const s=n.arms[0];for(const o of ways(n.x-14,n.z-14,n.x+14,n.z+14)){if(o.rail||o.a===n||o.b===n||!(n.h>.02||o.a.h>.02||o.b.h>.02)||!n.arms.some(a=>a.fast)&&!(o.a.h>.02||o.b.h>.02)||n.arms.some(a=>a.id===o.id&&abs(a.i-o.i)<4))continue
 const a=n.arms.find(a=>abs(a.ux*o.ux+a.uz*o.uz)>.8);if(!a)continue;const t=along(o,n.x,n.z);if(t<=0||t>=o.d||off(o,n.x,n.z)>(a.w+o.w)/2+(a.fast&&o.fast?3:.6)||parted(a,o,n.x,n.z)||a.L!==o.L&&a.bridge&&o.bridge)continue;const deep=(a.w+o.w)/2-off(o,n.x,n.z);if(abs(n.h-high(o,t))<(a.fast&&o.fast&&a.L===o.L&&(deep>1.5||a.main&&o.main)&&abs(a.ux*o.ux+a.uz*o.uz)>.94?7:2.2))pairs.push([n,o,t/o.d])}}
for(const n of N){n.was=n.h;n.held=held(n)}
for(let k=0;k<160;k++){
 for(const [n,o,t] of pairs){const h=o.a.h*(1-t)+o.b.h*t,e=(h-n.h)*.35;n.h=max(n.floor,n.h+e);if(!o.a.held)o.a.h=max(o.a.floor,o.a.h-e*(1-t)*.8);if(!o.b.held)o.b.h=max(o.b.floor,o.b.h-e*t*.8)}
 for(const n of up){if(n.arms.length<2)continue;let a=0,w=0;for(const s of n.arms){const o=other(s,n);a+=(o.h-o.was)/s.d;w+=1/s.d}n.next=a/w}
 for(const n of up)if(n.next!==undefined){n.h=max(n.floor,0,n.h+(n.next-(n.h-n.was))*.4);n.next=undefined}
}
ease(.055,.078)
for(let k=0;k<6;k++){for(const c of crossings){const g=NEEDS(c)-gap(c);if(g>.01)for(const n of [c.top.a,c.top.b])n.h+=g+.02}level_();ease(.055,.078)}
for(let k=0;k<12&&level_();k++)ease(.055,.078)
for(const n of N)if(n.h<.02)n.h=0

// ---- Widths. The map makes every main road 12 m wide. Where a flyover and the road beside it would run into each other, both get the width of their lanes.
const slim=s=>s.type==='motorway_link'?s.w:s.fast?s.w:s.one?s.w>10?7.6:s.w>8?6.6:s.w>6?6.1:s.w:s.w>10?min(s.w,9.2):s.w>8?7.6:s.w,slims=new Map(),whole=new Set()
for(const s of S){if(!(s.a.h>.3||s.b.h>.3))continue;for(const o of near(s,14)){if(o===s||o.rail||o.id===s.id||[s.a,s.b].some(n=>n.arms.includes(o))||abs(s.ux*o.ux+s.uz*o.uz)<.75)continue
 const x=(s.a.x+s.b.x)/2,z=(s.a.z+s.b.z)/2,dh=(s.a.h+s.b.h)/2-high(o,along(o,x,z));if(dh<.45||dh>CLEAR+DECK-.4||off(o,x,z)>(s.w+o.w)/2+.5)continue
 if(!s.fast)whole.add(s.id);if(o.a.h>.3||o.b.h>.3){if(!o.fast)whole.add(o.id)}else{const q=slims.get(o.id)||[o.i,o.i];slims.set(o.id,[min(q[0],o.i),max(q[1],o.i)])}}}
const up_=s=>s.a.h>.05||s.b.h>.05
for(let k=0;k<4;k++)for(const id of [...whole])for(const s of lines.get(id))for(const n of [s.a,s.b])for(const o of n.arms)if(!whole.has(o.id)&&!o.fast&&up_(o)&&o.name===s.name&&o.one===s.one&&lines.get(o.id).every(up_))whole.add(o.id)
for(const id of whole)fit.set(id,[slim(lines.get(id)[0]),1,lines.get(id).length]);for(const [id,[a,b]] of slims)if(!fit.has(id))fit.set(id,[slim(lines.get(id)[0]),a,b])
for(const [id,[w,a,b]] of fit){if(w===lines.get(id)[0].w){fit.delete(id);continue}for(const s of lines.get(id))if(s.i>=a&&s.i<=b)s.w=w}
}
// ---- Every road stays open. Where the body of a raised road would stand in another road, the upper one climbs clear of it, or the two meet at one height.
function open(){let more=0;const seen=new Map()
 for(const t of S){const list=[];for(const o of near(t,16)){if(o===t||o.rail||o.id===t.id&&abs(o.i-t.i)<3||max(o.a.h,o.b.h)<min(t.a.h,t.b.h)+.35)continue;list.push(o)}if(!list.length)continue
  for(let i=0,k=ceil(t.d/2);i<=k;i++){const e=t.d*i/k,h=high(t,e);let run_=0,best=0,go=0,way=0;const hits=new Map()
   for(let c=-t.w/2+.25;c<t.w/2;c+=.5){const x=t.a.x+t.ux*e+t.uz*c,z=t.a.z+t.uz*e-t.ux*c;let hit=0;for(const o of list){const f=min(o.d,max(0,(x-o.a.x)*o.ux+(z-o.a.z)*o.uz)),e=hypot(x-o.a.x-o.ux*f,z-o.a.z-o.uz*f)-o.w/2;if(e>.95)continue;const dh=high(o,f)-h;if(dh>.38&&dh<CLEAR+DECK-.35){hit=max(hit,e<.4?2:1);if(!hits.has(o)||abs(c)<hits.get(o)[0])hits.set(o,[abs(c),f,dh])}}
    if(hit>1)run_=0;else best=max(best,run_+=.5);if(abs(c)<t.w/2-.6){if(hit)go=0;else way=max(way,go+=.5)}}
   if(!hits.size)continue
   if(best>=2.4&&way>=.5)continue
   const [o,[,f,dh]]=[...hits].sort((a,b)=>a[1][0]-b[1][0])[0],id=o.id+'/'+t.id+'/'+round(t.a.x/40)+'/'+round(t.a.z/40);if(seen.has(id))continue;seen.set(id,1)
   const c=crossings.find(c=>c.top===o&&c.low===t);if(c)continue
   if(dh>4.1&&o.fast&&t.fast)continue
   if(dh>3.3&&!(o.fast&&t.fast)||o.bridge&&!t.bridge&&dh>2.6){const cr=abs(o.ux*t.uz-o.uz*t.ux);crossings.push({top:o,low:t,at:f,lo:e,e:min(70,(t.w/2+o.w/2*(1-cr))/max(cr,.15)+1),rank:(o.L*10+(o.fast?3:0)+2)});more++}
   else if(!ties.some(q=>q.s===o&&q.o===t&&abs(q.q-e)<4)){ties.push({s:o,o:t,t:f,q:e});more++}
  }}
 return more}
solve();for(let k=0;k<10;k++){const more=open();console.log('round',k,'places to open',more,'crossings',crossings.length,'level',ties.length);if(!more)break;solve()}

// ---- What each piece stands on. deck: pillars or a slab. Each side: 0 a grass slope, 1 a wall, 2 level ground across to the other half of the road.
const raised=s=>s.a.h>0||s.b.h>0,list=S.filter(raised),boxes=grid(solids.map(r=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,z] of r[2]){a=min(a,x);b=min(b,z);c=max(c,x);d=max(d,z)}return {P:r[2],id:r[0],box:[a,b,c,d]}}),q=>q.box)
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const town=(x,z)=>hypot(x-500,z+3500)<5200,foot=h=>h*1.5+.6
for(const s of list)if(s.bridge)s.deck=true
for(const c of crossings){flow([[c.top.a,c.at],[c.top.b,c.top.d-c.at]],(n,d)=>{if(d>c.e+3)return false},s=>{if(s.id===c.top.id||s.fast===c.top.fast)s.under_=c;return true});c.top.deck=true}
// Any piece whose body would stand on a road below it becomes a deck, if there is room to pass under it.
let blocked=0;const stood=[];console.log('highest',N.reduce((a,n)=>max(a,n.h),0).toFixed(1))
for(const s of list){if(s.deck)continue;for(const o of near(s,s.w/2+8)){if(o===s||o.rail&&s.a.h<3||!o.rail&&(o.id===s.id&&abs(o.i-s.i)<4||[s.a,s.b].some(n=>n.arms.includes(o))))continue
  let hit=false,dh=0;for(const f of [0,.25,.5,.75,1]){const t=f*s.d,x=s.a.x+s.ux*t,z=s.a.z+s.uz*t,e=off(o,x,z);if(e<(s.w+o.w)/2-.5){hit=true;dh=max(dh,high(s,t)-high(o,along(o,x,z)))}}
  if(!hit||dh<.6)continue;if(dh>4.15)s.deck=true;else if(!o.rail){stood.push([s,o,dh]);blocked++}}}
for(const s of list){
 const H=max(s.a.h,s.b.h),reach=foot(H);s.side=[0,0];if(s.deck)continue
 for(const k of [0,1]){const nx=k?-s.uz:s.uz,nz=k?s.ux:-s.ux;let room=99,twin=99;if(!s.fast&&!s.bank&&town(s.a.x,s.a.z)){s.side[k]=1}
  for(const f of [.1,.5,.9]){const x=s.a.x+s.ux*s.d*f,z=s.a.z+s.uz*s.d*f,h=high(s,f*s.d)
   for(let e=.5;e<max(reach,15);e+=.75){const X=x+nx*(s.w/2+e),Z=z+nz*(s.w/2+e);let stop=false
    for(const o of ways(X-16,Z-16,X+16,Z+16)){if(o===s||o.id===s.id&&abs(o.i-s.i)<5)continue;if(off(o,X,Z)>(o.rail?2.6:o.w/2+.6))continue;const lo=o.rail?0:high(o,along(o,X,Z));if(!o.rail&&raised(o)&&abs(lo-h)<1.3)twin=min(twin,e);else if(lo<h-.5)room=min(room,e);stop=true}
    if(!stop&&e<reach)for(const q of boxes(X,Z,X,Z))if(X>=q.box[0]&&X<=q.box[2]&&Z>=q.box[1]&&Z<=q.box[3]&&inside(q.P,X,Z)){room=min(room,e);stop=true}
    if(stop)break}}
  if(twin<14&&twin<=room)s.side[k]=2;else if(room<reach)s.side[k]=1}
}
// A single odd piece in a row takes the look of its neighbours, so walls and slopes do not take turns.
for(const chain of lines.values())for(const k of [0,1])for(let i=1;i<chain.length-1;i++){const [a,s,b]=[chain[i-1],chain[i],chain[i+1]];if([a,s,b].every(q=>q.side&&!q.deck)&&a.side[k]===1&&b.side[k]===1&&s.side[k]===0)s.side[k]=1}

// ---- Pillars: under a deck that is high enough, never on a road, a railway or a lower deck. off 0: one in the middle. Otherwise two, that far out on both sides.
let pillars=0,portals=0,longest=0
const free=(x,z,h,m)=>{for(const o of ways(x-16,z-16,x+16,z+16)){if(o.rail?off(o,x,z)<3:off(o,x,z)<o.w/2+m&&high(o,along(o,x,z))<h-3)return false}return true}
for(const chain of lines.values()){
 const total=chain.reduce((a,s)=>a+s.d,0),spot=d=>{for(const s of chain){if(d<=s.d)return [s,d];d-=s.d}return [chain.at(-1),chain.at(-1).d]};let last=null,start=0
 for(const s of chain)s.posts=[]
 for(let i=0,d0=0;i<chain.length;i++){const s=chain[i];if(s.deck&&raised(s)&&(last===null)){last=d0;start=d0}else if(!s.deck)last=null
  const end=d0+s.d;while(last!==null&&last+27<=end+13){let put=null;for(const shift of [0,-3,3,-6,6,-9,9,-12,12]){const d=last+27+shift;if(d>total-2||d<start+4||d>end+13)continue;const [q,t]=spot(d);if(!q.deck)continue;const h=high(q,t),x=q.a.x+q.ux*t,z=q.a.z+q.uz*t;if(h<3.4)continue
    for(const o of [0,3.6,5.4,7.4,9.4,11.5]){if(o&&(shift>6||shift<-6))break;if((o?[-o,o]:[0]).every(e=>free(x+q.uz*e,z-q.ux*e,h,1.35))){put=[q,t,o,d];break}}if(put)break}
   if(put){put[0].posts.push([put[1],put[2]]);longest=max(longest,put[3]-last);last=put[3];pillars++;if(put[2])portals++}else last+=27}
  d0=end}
}

// ---- Buildings. The map's roads are wider than the real ones, so a raised road can run into a house beside it. Its outline is cut back to the edge of the deck or the bank.
// Where the road passes right over a building, the building keeps the floors that fit below.
const houses={},met=new Map(),area=P=>abs(P.reduce((a,[x,z],i)=>{const [u,v]=P[(i+1)%P.length];return a+x*v-u*z},0)/2)
for(const s of list){const hw=s.w/2+(s.fast?.5:s.deck?1.6:.5);s.hw=hw;for(const q of boxes(min(s.a.x,s.b.x)-hw,min(s.a.z,s.b.z)-hw,max(s.a.x,s.b.x)+hw,max(s.a.z,s.b.z)+hw)){let deep=0,lo=99
  for(let t=0;t<=s.d+.01;t+=s.d/4)for(let o=-hw;o<=hw+.01;o+=hw/8){const x=s.a.x+s.ux*t+s.uz*o,z=s.a.z+s.uz*t-s.ux*o;if(inside(q.P,x,z)){deep=max(deep,hw-abs(o)+.01);lo=min(lo,s.deck?high(s,t)-DECK:0)}}
  if(deep){const m=met.get(q.id)||{q,deep:0,lo:99,by:[]};m.deep=max(m.deep,deep);m.lo=min(m.lo,lo);m.by.push(s);met.set(q.id,m)}}}
const tally={cut:0,low:0,gone:0}
for(const {q,deep,lo,by} of met.values()){const full=area(q.P);let P=q.P.slice();if(P.length>3&&hypot(P[0][0]-P.at(-1)[0],P[0][1]-P.at(-1)[1])<.01)P.pop()
 if(deep>=4.5&&lo>=4.4){houses[q.id]=[lo>8.2?2:1];tally.low++;continue}
 for(const s of by){let cx=0,cz=0;for(const [x,z] of P){cx+=x/P.length;cz+=z/P.length}const side=(cx-s.a.x)*s.uz-(cz-s.a.z)*s.ux>0?1:-1,e=([x,z])=>((x-s.a.x)*s.uz-(z-s.a.z)*s.ux)*side-s.hw,out=[]
  P.forEach((p,i)=>{const r=P[(i+1)%P.length],a=e(p),b=e(r);if(a>=0)out.push(p);if(a>=0!==b>=0){const f=a/(a-b);out.push([p[0]+(r[0]-p[0])*f,p[1]+(r[1]-p[1])*f])}});P=out;if(P.length<3)break}
 P=P.filter((p,i)=>hypot(p[0]-P[(i+1)%P.length][0],p[1]-P[(i+1)%P.length][1])>.15)
 if(P.length<3||area(P)<max(14,full*.3)){if(lo>=4.4){houses[q.id]=[lo>8.2?2:1];tally.low++}else{houses[q.id]=0;tally.gone++}}else{houses[q.id]=P.flat().map(v=>round(v*10)/10);tally.cut++}}
console.log('buildings beside or under a raised road',tally)

// ---- The file. For each road: heights in centimetres at every piece end, what each piece stands on, the bend at both ends, and pillars.
const out={b:houses};let count=0,metres=0,steep={fast:0,road:0,worst:0},steepList=new Map()
// At a fork the road that runs on almost straight is the next piece, if each is the other's straightest.
const turn_=(s,o,n)=>{const k=(s.b===n?1:-1)*(o.a===n?1:-1);return (s.ux*o.ux+s.uz*o.uz)*k},onward=(s,n)=>n.arms.filter(o=>o!==s&&o.w===s.w&&turn_(s,o,n)>.96).sort((a,b)=>turn_(s,b,n)-turn_(s,a,n))[0]
const bend=(s,n,end)=>{let m=n.arms.filter(o=>o!==s);if(m.length>1){const o=onward(s,n);m=o&&onward(o,n)===s?[o]:[]}if(m.length!==1)return 0;const o=m[0],k=(end?o.a===n:o.b===n)?1:-1,ox=o.ux*k,oz=o.uz*k,c=1+s.ux*ox+s.uz*oz;return c<.3?0:-(ox*s.uz-oz*s.ux)/c}
for(const [id,chain] of lines){
 const f=fit.get(id),slimmer=f?[f[0],chain[f[1]-1].p,chain[f[2]-1].p]:0;if(!chain.some(raised)){if(f)out[id]=[0,slimmer];continue}count++
 const h=[chain[0].a.h,...chain.map(s=>s.b.h)].map(v=>round(v*100)),code=chain.map(s=>raised(s)?((s.deck?9:0)+s.side[0]+s.side[1]*3).toString(36):'-').join(''),posts=[]
 chain.forEach((s,i)=>{for(const [t,o] of s.posts||[])posts.push(round((i+t/s.d)*100)/100,o)
  if(raised(s)){metres+=s.d;const g=abs(s.b.h-s.a.h)/s.d;if(g>(s.fast?.0405:.0605)){steep[s.fast?'fast':'road']++;const k=(s.name||s.type)+' '+id;steepList.set(k,max(steepList.get(k)||0,g))}steep.worst=max(steep.worst,g)}})
 out[id]=[h,slimmer,code,round(bend(chain[0],chain[0].a,0)*1000)/1000,round(bend(chain.at(-1),chain.at(-1).b,1)*1000)/1000,...posts.length?[posts]:[]]
}
fs.writeFileSync('docs/map/raised.json',JSON.stringify(out))
console.log('OpenStreetMap ways',stats)
console.log({crossings:crossings.length,level,beside,narrowed:fit.size,roads:count,km:round(metres/100)/10,humps:humps.length,leftFlat:flat,pillars,portals,longest:round(longest),bytes:fs.statSync('docs/map/raised.json').size,blocked})
console.log('pieces over the slope limit',steep,[...steepList].sort((a,b)=>b[1]-a[1]).slice(0,40).map(([k,g])=>k+' '+(g*100).toFixed(1)+'%').join(' | '))
const short=crossings.filter(c=>gap(c)<NEEDS(c)-.05);console.log('crossings with too little room',short.length,short.slice(0,12).map(c=>[c.top.name||c.top.type,c.low.name||c.low.type||'rail',(high(c.top,c.at)-high(c.low,c.lo)).toFixed(2),round(c.top.a.x),round(c.top.a.z)].join(' ')))
console.log('bodies on a ground road',stood.slice(0,30).map(([s,o,d])=>[s.name||s.type,o.name||o.type,d.toFixed(1),round(s.a.x),round(s.a.z)].join(' ')).join(' | '))
console.log('welds',welds.length,welds.filter(([n,o])=>n.h>.1||high(o,along(o,n.x,n.z))>.1).length)
