// Routes checked against the raw map sections, not against the network file the search reads.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {decode,graph,snap,route,turnWords,swing,FAST} from './route.js'
const ranges=JSON.parse(fs.readFileSync('docs/map/ranges.json')),atlas=JSON.parse(fs.readFileSync('docs/atlas.json'))
const files={},rows=new Map()
for(const [n,start,len] of Object.values(ranges)){
 files[n]??=fs.readFileSync('docs/map/area'+n+'.dat')
 for(const q of JSON.parse(gunzipSync(files[n].subarray(start,start+len))))if(q[1]==='r')rows.set(q[0],q)
}
// Every raw segment in 200 m cells, with the directions it may be driven.
const cells=new Map()
for(const [,,p,,type,one=''] of rows.values())for(let i=1;i<p.length;i++){
 const [x,z]=p[i-1],[u,v]=p[i],seg={x,z,u,v,forward:one!=='-1',back:!(one==='yes'||one===''&&type==='motorway')}
 for(let I=Math.floor(Math.min(x,u)/200);I<=Math.floor(Math.max(x,u)/200);I++)for(let J=Math.floor(Math.min(z,v)/200);J<=Math.floor(Math.max(z,v)/200);J++){const k=I+'_'+J;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(seg)}
}
const onSeg=(s,x,z)=>{const dx=s.u-s.x,dz=s.v-s.z,L=dx*dx+dz*dz;if(!L)return false;const t=((x-s.x)*dx+(z-s.z)*dz)/L;return t>-1e-3&&t<1+1e-3&&Math.hypot(x-s.x-dx*t,z-s.z-dz*t)<.6} // .6: a junction put back by roadnet.mjs may sit half a metre off the raw line
function check(name,R){
 for(let i=2;i<R.pts.length;i+=2){
  const ax=R.pts[i-2],az=R.pts[i-1],bx=R.pts[i],bz=R.pts[i+1]
  assert.ok(Math.hypot(bx-ax,bz-az)<=56,name+': jump of '+Math.hypot(bx-ax,bz-az))
  const here=(cells.get(Math.floor((ax+bx)/400)+'_'+Math.floor((az+bz)/400))||[]).filter(s=>onSeg(s,ax,az)&&onSeg(s,bx,bz))
  assert.ok(here.length,name+': leaves the road at '+ax+','+az)
  assert.ok(here.some(s=>(bx-ax)*(s.u-s.x)+(bz-az)*(s.v-s.z)>0?s.forward:s.back),name+': wrong way on a one way road at '+ax+','+az)
 }
}
const file=fs.readFileSync('docs/map/net.dat')
assert.ok(file.length<1.5e6,'network file too large: '+file.length)
let t=performance.now()
const g=graph(decode(new Uint8Array(gunzipSync(file))))
console.log('network',file.length,'bytes, read in',Math.round(performance.now()-t),'ms,',g.nodes,'junctions,',g.mainNodes,'reachable')
const place=name=>{const s=atlas.starts.find(q=>q[0]===name);return {x:s[1],z:s[2]}}
for(const [name] of atlas.starts){const p=place(name),s=snap(g,p.x,p.z);assert.ok(s&&s.d<3,name+' is not on the reachable roads: '+(s&&s.d))}
const oneWays=R=>{let m=0;for(let i=2;i<R.pts.length;i+=2){const ax=R.pts[i-2],az=R.pts[i-1],bx=R.pts[i],bz=R.pts[i+1];if((cells.get(Math.floor((ax+bx)/400)+'_'+Math.floor((az+bz)/400))||[]).some(s=>!(s.forward&&s.back)&&onSeg(s,ax,az)&&onSeg(s,bx,bz)))m+=Math.hypot(bx-ax,bz-az)}return Math.round(m)}
// No sharp corner at a junction with another way out goes unannounced.
function spoken(name,R){
 for(let i=1;i<R.spans.length;i++){
  const s=R.spans[i].from,e=g.edges[R.spans[i].edge],node=R.spans[i].forward?e.a:e.b
  if(g.out[node].filter(q=>q[1]!==R.spans[i].edge&&q[1]!==R.spans[i-1].edge).length&&Math.abs(swing(R,s))>65)assert.ok(R.turns.some(q=>Math.abs(q.s-s)<=60),name+': no instruction for the corner at '+Math.round(s)+' m')
 }
}
function run(name,from,to){
 let R;t=performance.now();for(let i=0;i<5;i++)R=route(g,from,to);const ms=(performance.now()-t)/5
 assert.ok(R,name+': no route')
 check(name,R)
 const end=R.pts.length-2
 assert.ok(Math.hypot(R.pts[0]-from.x,R.pts[1]-from.z)<30&&Math.hypot(R.pts[end]-to.x,R.pts[end+1]-to.z)<30,name+': ends in the wrong place')
 spoken(name,R)
 const straight=Math.hypot(to.x-from.x,to.z-from.z)
 assert.ok(R.length<straight*2.2+800,name+': too long a way, '+Math.round(R.length))
 console.log(name.padEnd(30),(R.length/1000).toFixed(2),'km,',ms.toFixed(1),'ms,',R.turns.length,'turns,',oneWays(R),'m one way')
 return R
}
const trips=[['Kaduwela','Mount Lavinia'],['Mount Lavinia','Kaduwela'],['Fort','Marine Drive'],['Marine Drive','Fort'],['Pettah','Borella'],['Ja-Ela','Panadura'],['Homagama','Galle Face'],['Wellawatte','Dehiwala']]
let sample
for(const [a,b] of trips){const R=run(a+' to '+b,place(a),place(b));if(a==='Fort')sample=R}
console.log(sample.turns.map(q=>Math.round(q.s)+' m '+turnWords(q)).join('\n'))
// Random pairs, the same every run: all connected, on the road, and never against a one way road.
let seed=7;const rand=()=>(seed=seed*16807%2147483647)/2147483647,spot=()=>{for(;;){const s=snap(g,-2000+rand()*18000,-20000+rand()*40000,300);if(s)return s}}
let worst=0
for(let i=0;i<150;i++){const a=spot(),b=spot();t=performance.now();const R=route(g,{x:a.x,z:a.z,yaw:rand()*6.28},b);worst=Math.max(worst,performance.now()-t);assert.ok(R,'random '+i+': no route');check('random '+i,R);spoken('random '+i,R)}
console.log('150 random trips passed, slowest search',Math.round(worst),'ms')
// Motorbikes and three-wheelers keep off the expressways, and still get everywhere.
{const on=R=>R.spans.filter(s=>FAST.test(s.name||'')).reduce((n,s)=>n+s.to-s.from,0);let cars=0,slow=0,longer=0,n=0
 for(const [a] of atlas.starts)for(const [b] of atlas.starts){if(a===b)continue;const p=place(a),q=place(b),C=route(g,p,q),S=route(g,p,q,true);assert.ok(S,a+' to '+b+': no way without an expressway');n++;if(on(C)>200)cars++;if(on(S)>60)slow++;longer=Math.max(longer,S.length/C.length)}
 console.log('trips',n,'| by expressway: cars',cars,', motorbikes and three-wheelers',slow,'| longest detour',longer.toFixed(2)+' times');assert.ok(cars>3);assert.equal(slow,0)}
