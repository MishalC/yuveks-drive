// Stalls of the Pettah market keep off every road, junction mouth, bus stop, railway, water and building, and leave room on the pavement.
// Distances are worked out here again, not taken from market-rules.js.
import fs from 'node:fs';import assert from 'node:assert/strict'
import {layStalls,corners,spotOf,busStop,inMarket,MARKET,FRONT,APRON,WALK} from './photo/market-rules.js'
const atlas=JSON.parse(fs.readFileSync('docs/atlas.json')),{min,max,hypot,abs,sin,cos}=Math;let answer
globalThis.self={postMessage:v=>{answer=v}}
globalThis.fetch=async(path,opt)=>{const b=fs.readFileSync('docs/'+path);if(!opt)return new Response(b);const [u,v]=opt.headers.Range.slice(6).split('-').map(Number);return new Response(b.subarray(u,v+1),{status:206})}
await import('./stream.js')
const cells=new Map();for(let i=-6;i<=10;i+=4)for(let j=-41;j<=-26;j+=4){await self.onmessage({data:{cx:i,cz:j,keep:[],keys:atlas.keys,full:true}});for(const c of answer.cells)cells.set(c.key,c)}
const gap=(x,z,a,b,c,d)=>{const u=c-a,v=d-b,t=min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));return hypot(x-a-u*t,z-b-v*t)}
const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[u,v]=p[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
const cross=(a,b,c,d)=>{const s=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return s(a,b,c)*s(a,b,d)<-1e-6&&s(c,d,a)*s(c,d,b)<-1e-6}
const meet=(p,q)=>p.some(([x,z])=>inside(q,x,z))||q.some(([x,z])=>inside(p,x,z))||p.some((a,i)=>q.some((c,k)=>cross(a,p[(i+1)%p.length],c,q[(k+1)%q.length])))
const run=(i,j,list)=>{const g=layStalls(i,j,list);let r;do{r=g.next()}while(!r.done);return r.value},around=(i,j)=>{const l=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=cells.get(i+a+':'+(j+b));if(!c)return null;l.push(c)}return l}
const fast=t=>/Expressway|Outer Circular|Elevated|Interchange/.test(t.n||'');let stalls=0,rails=0,slow=0,tight=9,heart=0;const every=[]
for(let i=Math.floor(MARKET.x0/160);i*160<MARKET.x1;i++)for(let j=Math.floor(MARKET.z0/160);j*160<MARKET.z1;j++){
 const near=around(i,j);if(!near)continue
 const t0=performance.now(),list=run(i,j,near);slow=max(slow,performance.now()-t0)
 // The same stalls whatever order the map came in.
 const again=run(i,j,near.toReversed().map(c=>({...c,items:c.items.toReversed()})));assert.deepEqual(again.map(q=>[q.kind,q.x,q.z,q.w,q.deep]),list.map(q=>[q.kind,q.x,q.z,q.w,q.deep]),'order of loading changed cell '+i+':'+j)
 const items=near.flatMap(c=>c.items),roads=items.filter(q=>q.k==='r'),tracks=items.filter(q=>q.k==='t'),areas=items.filter(q=>(q.k==='b'||q.k==='w'||q.k==='g')&&q.p.length>2)
 for(const q of list){
  const at=`${q.kind} at ${q.x.toFixed(0)},${q.z.toFixed(0)} on ${q.road.n}`;assert.ok(Math.floor(q.x/160)===i&&Math.floor(q.z/160)===j&&inMarket(q.x,q.z),at+' belongs to another cell')
  if(q.kind==='rail'){rails++;if(!q.middle)for(const u of [-q.w/2,0,q.w/2]){const [x,z]=spotOf(q,u,0);for(const r of roads)if(r!==q.road&&r.d>1)assert.ok(gap(x,z,r.x,r.z,r.u,r.v)>r.w/2-.9,at+' stands on '+r.n)}continue}
  stalls++;const foot=corners(q),points=[];for(let u=0;u<=6;u++)for(let v=0;v<=4;v++)points.push(spotOf(q,q.w*(u/6-.5),-q.deep*v/4))
  for(const r of roads){
   if(gap(q.x,q.z,r.x,r.z,r.u,r.v)>r.w/2+9)continue
   for(const [x,z] of points){const d=gap(x,z,r.x,r.z,r.u,r.v)-r.w/2;assert.ok(d>.5,`${at} is ${d.toFixed(2)} m from ${r.n}`);if(r.w>=9)assert.ok(d>FRONT-.5,`${at} is ${d.toFixed(2)} m from the main road ${r.n}`)}
   for(const u of [-.4,0,.4]){const [x,z]=spotOf(q,q.w*u,APRON),d=gap(x,z,r.x,r.z,r.u,r.v)-r.w/2;if(r.w>=9){tight=min(tight,d);assert.ok(d>WALK-.01,`${at} leaves ${d.toFixed(2)} m of pavement`)}}
  }
  for(const r of tracks)for(const [x,z] of points)assert.ok(gap(x,z,r.x,r.z,r.u,r.v)>4,at+' is on the railway')
  for(const b of areas){if(b.p.every(([x,z])=>hypot(x-q.x,z-q.z)>60)&&!inside(b.p,q.x,q.z))continue;assert.ok(!meet(foot,b.p),`${at} stands in ${{b:'building',w:'water',g:'a park'}[b.k]} ${b.id}`)}
  const stop=busStop(q.road,q.side);if(stop!==null)assert.ok(abs(q.s-stop)>6,at+' stands in a bus stop')
  // A side road on this side stays open right up to its mouth.
  for(const r of roads)if(r!==q.road&&r.w>=5&&!fast(r))for(const [x,z] of [[r.x,r.z],[r.u,r.v]])if(hypot(x-q.road.x,z-q.road.z)<.1||hypot(x-q.road.u,z-q.road.v)<.1){const turn=abs(sin(r.a-q.road.a));if(turn>.6){const [X,Z]=spotOf(q,0,0);assert.ok(gap(X,Z,r.x,r.z,r.u,r.v)>r.w/2+.5,at+' blocks '+r.n)}}
  every.push(q);if(hypot(q.x+108,q.z+4976)<150)heart++
 }
}
// No two stalls share ground, also across the edges of cells.
const grid=new Map();for(const q of every){const k=Math.floor(q.x/8)+','+Math.floor(q.z/8);(grid.get(k)||grid.set(k,[]).get(k)).push(q)}
const shrunk=q=>corners({...q,w:q.w-.3,deep:q.deep-.3},-.15)
for(const q of every)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const o of grid.get(Math.floor(q.x/8)+a+','+(Math.floor(q.z/8)+b))||[])if(o!==q&&hypot(o.x-q.x,o.z-q.z)<8)assert.ok(!meet(shrunk(q),shrunk(o)),`two stalls overlap at ${q.x.toFixed(0)},${q.z.toFixed(0)} on ${q.road.n} and ${o.road.n}`)
assert.ok(heart>60,'the market is packed where the game starts')
console.log(stalls,'stalls and',rails,'railings stand clear,',heart,'stalls within 150 m of the start, at least',tight.toFixed(2),'m of pavement left, slowest cell',slow.toFixed(0),'ms')
