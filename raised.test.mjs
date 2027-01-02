// The raised roads: heights agree where roads meet, slopes stay drivable, nothing hits a deck, ground roads are as they were, and drives over and under stay on their own road.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import RBush from 'rbush'
import {cut,nearAt,heightOn,margin,floorOf,apart,CLEAR,STEP} from './photo/levels.js'
import {decode,graph,snap,route} from './route.js'
const {hypot,abs,min,max,floor,sin,cos}=Math,read=f=>fs.readFileSync(new URL(f,import.meta.url)),json=f=>JSON.parse(read(f))
const ranges=json('docs/map/ranges.json'),raised=json('docs/map/raised.json'),roads=[],rails=[],rows=new Map(),houses=new Map(),files={}
for(const [n,start,len] of Object.values(ranges))for(const r of JSON.parse(gunzipSync((files[n]??=read('docs/map/area'+n+'.dat')).subarray(start,start+len))))if(r[1]==='r'||r[1]==='t')rows.set(r[0],r);else if(r[1]==='b'&&r[2].length>2)houses.set(r[0],r[2])
const wide=(n,type)=>n==='Marine Drive'?15:n==='Galle Road'?14:['primary','trunk','motorway'].includes(type)?12:type==='secondary'?10:type==='tertiary'?9:type==='service'?5.2:6.7

// Ground roads: the same pieces as the earlier look gets, number for number.
let same=0,slim=0
for(const [id,k,p,n='',type,one] of rows.values()){
 const w=wide(n,type),list=cut({k,w,n,one,id,type},p,k==='r'?raised[id]:undefined);(k==='r'?roads:rails).push(...list)
 if(k!=='r'||raised[id]?.[0])continue
 const plain=[];for(let i=1;i<p.length;i++){const [x,z]=p[i-1],[u,v]=p[i],d=hypot(u-x,v-z);if(d>.05)plain.push([x,z,u,v,Math.atan2(u-x,v-z),d,i,w])}
 assert.deepEqual(list.map(t=>[t.x,t.z,t.u,t.v,t.a,t.d,t.i,t.W||t.w]),plain);for(const t of list)assert.equal(t.h0,undefined);raised[id]?slim++:same++
}
const up=roads.filter(t=>t.h0!==undefined);assert.ok(up.length>15000,'raised pieces')
console.log('roads on the ground',same,'of them narrower beside a raised road',slim,'| raised pieces',up.length,'highest',up.reduce((m,t)=>max(m,t.h0,t.h1),0).toFixed(1)+' m')

// One height at every shared point.
const nodes=new Map();let split=0
for(const t of roads)for(const [x,z,h] of [[t.x,t.z,t.h0||0],[t.u,t.v,t.h1||0]]){const k=x+','+z;if(!nodes.has(k))nodes.set(k,[h,h]);const q=nodes.get(k);q[0]=min(q[0],h);q[1]=max(q[1],h)}
for(const [a,b] of nodes.values())if(b-a>.011)split++
assert.equal(split,0,'points where two roads disagree')

// Slopes. Short links that have to climb fast are counted, and none is steeper than a vehicle park ramp.
const fast=t=>/^motorway/.test(t.type||''),grade=t=>abs(t.h1-t.h0)/t.d,over=up.filter(t=>t.d>1&&grade(t)>(fast(t)?.041:.061)),worst=up.reduce((m,t)=>t.d>1?max(m,grade(t)):m,0)
console.log('steeper than 4% on expressways',over.filter(fast).length,'| than 6% elsewhere',over.filter(t=>!fast(t)).length,'| steepest',(worst*100).toFixed(1)+'%');assert.ok(worst<.105);assert.ok(over.length<up.length*.06)

// No raised road runs through a building. The walls keep off the lanes, and what stands below a deck is low.
{const near=new RBush().load(up.map(t=>({minX:min(t.x,t.u)-t.w/2,maxX:max(t.x,t.u)+t.w/2,minY:min(t.z,t.v)-t.w/2,maxY:max(t.z,t.v)+t.w/2,t})));let hit=0,low=0
for(const [id,P0] of houses){const fit=raised.b[id];if(fit===0)continue;if(fit?.length===1){low++;continue}const P=fit?Array.from({length:fit.length/2},(_,i)=>[fit[i*2],fit[i*2+1]]):P0;let deep=0
 P.forEach(([x,z],i)=>{const [u,v]=P[(i+1)%P.length],n=Math.ceil(hypot(u-x,v-z)/2)||1;for(let j=0;j<n;j++){const X=x+(u-x)*j/n,Z=z+(v-z)*j/n;for(const {t} of near.search({minX:X,maxX:X,minY:Z,maxY:Z})){const f=((X-t.x)*(t.u-t.x)+(Z-t.z)*(t.v-t.z))/t.d**2;if(f>0&&f<1)deep=max(deep,t.w/2-abs((X-t.x)*(t.v-t.z)-(Z-t.z)*(t.u-t.x))/t.d)}}});if(deep>.5)hit++}
console.log('buildings that still stand in a raised road',hit,'| lowered to fit below a deck',low);assert.ok(hit<4)}

// Where two roads cross without meeting, one is well above the other, or they are level.
const box=t=>({minX:min(t.x,t.u),maxX:max(t.x,t.u),minY:min(t.z,t.v),maxY:max(t.z,t.v),t}),tree=new RBush().load([...roads,...rails].map(box));let crossings=0,level=0,tight=[]
for(const t of up)for(const {t:o} of tree.search(box(t))){
 if(o===t||o.h0!==undefined&&(o.id<t.id||o.id===t.id&&o.i<=t.i)||o.id===t.id&&abs(o.i-t.i)<2)continue
 const ax=t.u-t.x,az=t.v-t.z,bx=o.u-o.x,bz=o.v-o.z,c=ax*bz-az*bx;if(!c)continue;const f=((o.x-t.x)*bz-(o.z-t.z)*bx)/c,g=((o.x-t.x)*az-(o.z-t.z)*ax)/c;if(f<.001||f>.999||g<.001||g>.999)continue
 const gap=abs(t.h0+(t.h1-t.h0)*f-(o.h0===undefined?0:o.h0+(o.h1-o.h0)*g)),need=o.k==='t'?CLEAR-.5:CLEAR;if(gap>need-.55){crossings++;continue}if(gap<STEP){level++;continue}tight.push([t.n||t.type,o.n||o.k,floor(t.x+ax*f),floor(t.z+az*f),+gap.toFixed(2)])
}
console.log('crossings with room below',crossings,'| level',level,'| too low',tight.length,JSON.stringify(tight.slice(0,12)));assert.ok(crossings>400);assert.equal(tight.filter(q=>q[1]!=='t').length,0,'a road passes too low over another one');assert.ok(tight.length<3)

// Drives. The car keeps to a place across the road and finds its height only from where it is and how high it was.
const index=new RBush().load(roads.map(t=>({minX:min(t.x,t.u)-12,maxX:max(t.x,t.u)+12,minY:min(t.z,t.v)-12,maxY:max(t.z,t.v)+12,t}))),look=(x,z,y)=>nearAt(index.search({minX:x-4,minY:z-4,maxX:x+4,maxY:z+4}),x,z,y)
// Every road on the map stays open: wherever a higher road comes near, a lane at least 2.4 m wide is left that no deck, bank or wall stands in, and the game finds no wall there either.
{const high=new RBush().load(up.map(t=>({minX:min(t.x,t.u)-t.w/2-18,maxX:max(t.x,t.u)+t.w/2+18,minY:min(t.z,t.v)-t.w/2-18,maxY:max(t.z,t.v)+t.w/2+18,t})))
const stands=(o,x,z,h)=>{const f=((x-o.x)*(o.u-o.x)+(z-o.z)*(o.v-o.z))/o.d**2;if(f<0||f>1)return false;const c=((x-o.x)*(o.v-o.z)-(z-o.z)*(o.u-o.x))/o.d,e=abs(c)-o.w/2,H=o.h0+(o.h1-o.h0)*f
 if(H-h<.55)return false;if(e<.35)return !o.deck||H-1.2-h<2.9;return !o.deck&&(c>0?o.left:o.right)===0&&H-(e-.9)/1.5-h>.5}
const shut=new Map();let looked=0
for(const t of roads){const near=high.search({minX:min(t.x,t.u)-1,maxX:max(t.x,t.u)+1,minY:min(t.z,t.v)-1,maxY:max(t.z,t.v)+1}).map(q=>q.t).filter(o=>o!==t&&max(o.h0,o.h1)>max(t.h0||0,t.h1||0)+.5);if(!near.length)continue
 const ux=(t.u-t.x)/t.d,uz=(t.v-t.z)/t.d,n=Math.ceil(t.d/2);for(let i=0;i<=n;i++){const s=min(t.d-.05,max(.05,t.d*i/n));let run=0,lane=0,go=0,way=0,who;looked++
  for(let c=-t.w/2+.25;c<t.w/2;c+=.5){const x=t.x+ux*s+uz*c,z=t.z+uz*s-ux*c,h=heightOn(t,x,z),o=near.find(o=>stands(o,x,z,h));if(o){who=o;run=0}else lane=max(lane,run+=.5)
   if(abs(c)<t.w/2-.6){const q=look(x,z,h);if(q.wall&&q.wall.dist<.9){who??=q.wall.t;go=0}else way=max(way,go+=.5)}}
  if(lane<2.4||way<.5){const k=(t.n||t.type)+' ['+t.id+'] below '+(who?.n||who?.type)+' ['+who?.id+']',q=shut.get(k)||{n:0,x:floor(t.x+ux*s),z:floor(t.z+uz*s),lane:9,way:9};q.n++;q.lane=min(q.lane,lane);q.way=min(q.way,way);shut.set(k,q)}}}
console.log('roads blocked by a higher one',shut.size,'| places looked at',looked);for(const [k,q] of [...shut].sort((a,b)=>b[1].n-a[1].n).slice(0,40))console.log('  ',k,JSON.stringify(q))
if(process.argv[2]!=='-v')assert.equal(shut.size,0,'a road is blocked')}
const told=[]
function drive(title,path,offs,{top=0,bottom=99,metres=0}){
 for(const off of offs){
  let y,jump=0,where='',far=0,high=0,low=99,stray=0,walls=0,wallAt=''
  for(const t of path){const ux=(t.u-t.x)/t.d,uz=(t.v-t.z)/t.d
   for(let s=.2;s<t.d;s+=.4){const o=off*(t.w/2-.8),x=t.x+ux*s+uz*o,z=t.z+uz*s-ux*o,own=heightOn(t,x,z);y??=own;const q=look(x,z,y);assert.ok(q.R,title+': no road');if(abs(q.y-y)>jump){jump=abs(q.y-y);where=floor(x)+','+floor(z)}y=q.y;stray=max(stray,abs(y-own));high=max(high,y);low=min(low,y);if(q.wall&&q.wall.dist<.5){walls++;wallAt=floor(x)+','+floor(z)+' '+(q.wall.t.n||q.wall.t.type)};if(q.best>margin(q.R,x,z)+.01)stray=max(stray,9);far+=.4}}
  told.push([title,off,far,low,high,jump,where,stray,walls,wallAt])
  if(process.argv[2]!=='-v')assert.ok(jump<=.05,title+' jumps');assert.ok(stray<STEP,title+' leaves its road');assert.ok(high>=top&&low<=bottom,title+' height');assert.ok(far>=metres,title+' length');assert.equal(walls,0,title+' meets a wall')
 }
}
// Follows one road from a piece near a place, both ways, straight on at every fork.
function along(x,z,test,most=1e9){
 let first,best=1e9;for(const t of roads){if(!test(t))continue;const f=max(0,min(1,((x-t.x)*(t.u-t.x)+(z-t.z)*(t.v-t.z))/t.d**2)),d=hypot(x-t.x-f*(t.u-t.x),z-t.z-f*(t.v-t.z));if(d<best){best=d;first=t}}
 assert.ok(best<60,'a road near '+x+','+z);const path=[first],turned=t=>({...t,x:t.u,z:t.v,u:t.x,v:t.z,a:t.a+Math.PI,h0:t.h1,h1:t.h0,m0:t.m1,m1:t.m0,left:t.right,right:t.left}),seen=new Set([first.id+'.'+first.i]);let long=first.d
 const next=(x,z,a)=>{let pick,turn=.7;for(const {t} of index.search({minX:x,minY:z,maxX:x,maxY:z})){if(!test(t)||seen.has(t.id+'.'+t.i))continue;const q=t.x===x&&t.z===z?t:t.u===x&&t.v===z?turned(t):null;if(!q)continue;const g=abs(Math.atan2(sin(q.a-a),cos(q.a-a)));if(g<turn){turn=g;pick=q}}if(pick)seen.add(pick.id+'.'+pick.i);return pick}
 for(let q;long<most&&(q=next(path.at(-1).u,path.at(-1).v,path.at(-1).a));long+=q.d)path.push(q)
 for(let q;long<most&&(q=next(path[0].x,path[0].z,path[0].a+Math.PI));long+=q.d)path.unshift(turned(q))
 return path
}
const named=r=>t=>r.test(t.n||''),SIDES=[-1,-.5,0,.5,1]
// Over the flyover, and on the ground road below it.
drive('Over the Rajagiriya flyover',along(4684,-2143,named(/Rajagiriya Flyover/)),SIDES,{top:6,metres:400})
drive('Over the Orugodawatta flyover',along(3553,-5855,named(/Orugodawatta Flyover/)),SIDES,{top:5,metres:150})
for(const [name,r] of [['Rajagiriya',/Rajagiriya Flyover/],['Orugodawatta',/Orugodawatta Flyover/]]){
 // Every road on the ground that passes below the flyover, 40 m before to 40 m after.
 const top=up.filter(t=>r.test(t.n||'')&&t.deck),low=new Map();for(const t of top)for(const {t:o} of tree.search(box(t)))if(o.h0===undefined&&o.k==='r'&&hypot((o.x+o.u-t.x-t.u)/2,(o.z+o.v-t.z-t.v)/2)<o.d/2+t.w&&abs((o.u-o.x)*(t.v-t.z)-(o.v-o.z)*(t.u-t.x))>o.d*t.d*.35)low.set(o.id,o)
 assert.ok(low.size,name+': a road below');for(const o of low.values())drive('Under the '+name+' flyover, '+(o.n||o.type),along((o.x+o.u)/2,(o.z+o.v)/2,t=>t.h0===undefined&&t.id===o.id),[-.8,0,.8],{bottom:0})
 for(const o of low.values())assert.ok([...Array(20).keys()].every(i=>{const f=(i+.5)/20,x=o.x+(o.u-o.x)*f,z=o.z+(o.v-o.z)*f;return look(x,z,0).y<.3}),'nobody below is lifted onto the flyover')
}
// Up a ramp of the Port Access highway from the road it starts on, and 3 km of the Southern Expressway.
const ramps=up.filter(t=>t.type==='motorway_link'&&min(t.h0,t.h1)===0&&hypot(t.x-2770,t.z+6712)<1500);assert.ok(ramps.length)
let climbs=0;for(const r of ramps){const path=along((r.x+r.u)/2,(r.z+r.v)/2,t=>t.type==='motorway_link'||/Port Access|Golden Gate/.test(t.n||''),900),high=path.reduce((m,t)=>max(m,t.h1||0),0);if(high<6||climbs>=3)continue;climbs++;drive('Up a ramp to the elevated highway',path,[-.8,0,.8],{top:6,bottom:.2})}assert.ok(climbs)
drive('The elevated highway itself',along(-901,-5275,named(/Port Access Elevated/),3000),SIDES,{top:6,metres:2000})
drive('3 km of the Southern Expressway',along(13963,11753,named(/Southern Expressway/),3000),SIDES,{top:4,metres:3000})
for(const t of new Set(told.map(q=>q[0]))){const q=told.filter(q=>q[0]===t),top=i=>q.reduce((m,a)=>max(m,a[i]),0),at=q.find(a=>a[5]===top(5));console.log(t+':',Math.round(top(2))+' m, up to',top(4).toFixed(1)+' m high, largest step',(top(5)*100).toFixed(1)+' cm at '+at[6]+' ('+at[1]+'), off its road',(top(7)*100).toFixed(0)+' cm, walls',top(8),at[9])}

// Route guidance. A drive along a route stays on the route's own level, over the flyover and under it, and being on the other level counts as off the route.
{const g=graph(decode(new Uint8Array(gunzipSync(read('docs/map/net.dat'))))),hits=(x,z)=>index.search({minX:x-4,minY:z-4,maxX:x+4,maxY:z+4})
 // Drives along R and returns the height at every metre, and where the route lay on another level than the car.
 const follow=R=>{let y,lost=[];const line=[];for(let i=2;i<R.pts.length;i+=2){const ax=R.pts[i-2],az=R.pts[i-1],dx=R.pts[i]-ax,dz=R.pts[i+1]-az,d=hypot(dx,dz);for(let s=.1;s<d;s+=.5){const x=ax+dx*s/d,z=az+dz*s/d;y=look(x,z,y??floorOf(hits(x,z),x,z)).y;line.push([x,z,y,dx,dz]);if(apart(hits(x,z),x,z,dx,dz,y))lost.push([floor(x),floor(z)])}}return {line,lost}}
 const way=along(4684,-2143,named(/Rajagiriya Flyover/)),over=route(g,{x:way[0].x,z:way[0].z},{x:way.at(-1).u,z:way.at(-1).v}),under=route(g,{x:4712,z:-2000},{x:4760,z:-2330}),A=follow(over),B=follow(under)
 const top=A.line.reduce((a,b)=>b[2]>a[2]?b:a),low=B.line.reduce((a,b)=>max(a,b[2]),0);console.log('route over the Rajagiriya flyover',Math.round(over.length)+' m, highest',top[2].toFixed(1),'| under it',Math.round(under.length)+' m, highest',low.toFixed(1),'| lost',A.lost.length,B.lost.length)
 assert.equal(A.lost.length+B.lost.length,0);assert.ok(top[2]>6);assert.ok(low<.3)
 const below=A.line.filter(q=>q[2]>5),off=below.filter(([x,z,,dx,dz])=>apart(hits(x,z),x,z,dx,dz,0)).length;assert.equal(off,below.length,'a car on the ground below is off the route over the flyover')
 for(const [x,z,,dx,dz] of B.line){const q=look(x,z,0);assert.ok(!apart(hits(x,z),x,z,dx,dz,0));if(q.R)assert.ok(heightOn(q.R,x,z)<.5)}
 // A new route starts from the road the car is on, not from the one above or below it.
 let checked=0;for(let i=0;i<below.length;i+=20){const [x,z]=below[i];for(const y of [0,below[i][2]]){const q=look(x,z,y);if(!q.R||q.best>1)continue;const s=snap(g,q.X,q.Z);if(!s||s.d>.7)continue;const h=look(s.x,s.z,y).y;assert.ok(!apart(hits(s.x,s.z),s.x,s.z,s.dx,s.dz,h),'new route from the wrong level at '+floor(x)+','+floor(z)+' '+y);checked++}}assert.ok(checked>10)
 // Wherever the route network joins roads, they lie at one height: no route steps from a deck to the road below.
 {const ends=new Map(),put=(n,x,z,u,v)=>{const d=hypot(u-x,v-z)||1,hs=hits(x,z).filter(({t})=>{const ux=(t.u-t.x)/t.d,uz=(t.v-t.z)/t.d,s=(x-t.x)*ux+(z-t.z)*uz;return s>-1&&s<t.d+1&&abs((x-t.x)*uz-(z-t.z)*ux)<.8&&abs(ux*(u-x)+uz*(v-z))>.97*d}).map(({t})=>heightOn(t,x,z));if(hs.length)(ends.get(n)||ends.set(n,[x,z,[]]).get(n))[2].push(hs)}
 for(const e of g.edges){if(!e.ok)continue;const p=e.road.p,a=e.from*2,b=e.to*2;put(e.a,p[a],p[a+1],p[a+2],p[a+3]);put(e.b,p[b],p[b+1],p[b-2],p[b-1])}
 const torn=[];for(const [x,z,list] of ends.values())if(list.length>1&&!list[0].some(h=>list.every(hs=>hs.some(k=>abs(k-h)<STEP))))torn.push([floor(x),floor(z),...list.map(hs=>hs.map(h=>+h.toFixed(1)).join('/'))])
 console.log('junctions of the route network',ends.size,'| torn between two levels',torn.length,JSON.stringify(torn.slice(0,20)));if(process.argv[2]!=='-v')assert.equal(torn.length,0)}
 // Trips all over the map never step from one level to another.
 let seed=11,km=0;const rand=()=>(seed=seed*16807%2147483647)/2147483647,spot=()=>{for(;;){const s=snap(g,-2000+rand()*18000,-22000+rand()*42000,300);if(s)return s}},bad=new Map()
 for(let i=0;i<25;i++){const R=route(g,spot(),spot());if(!R)continue;km+=R.length/1000;for(const p of follow(R).lost)bad.set(floor(p[0]/30)+','+floor(p[1]/30),p)}
 console.log('25 trips,',Math.round(km),'km, places where the route changes level',bad.size,JSON.stringify([...bad.values()].slice(0,12)));if(process.argv[2]!=='-v')assert.equal(bad.size,0)}
