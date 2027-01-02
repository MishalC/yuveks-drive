// Nobody stands on a road unless crossing it. Checked at every starting place, standing still and while driving on.
import fs from 'node:fs';import assert from 'node:assert/strict';import RBush from 'rbush'
import {createPlaces} from './photo/people-places.js'
const atlas=JSON.parse(fs.readFileSync('docs/atlas.json')),{min,max,hypot,sin,cos,PI,floor}=Math;let answer
globalThis.self={postMessage:v=>{answer=v}}
globalThis.fetch=async(path,opt)=>{const b=fs.readFileSync('docs/'+path);if(!opt)return new Response(b);const [u,v]=opt.headers.Range.slice(6).split('-').map(Number);return new Response(b.subarray(u,v+1),{status:206})}
await import('./stream.js')
const phase=(a,time)=>{const t=(time+(Math.abs(sin(a))>.71?10:0))%20;return t<8?2:t<10?1:0},only=process.argv[2]
let worst=0,first=0
for(const [name,X,Z,A] of atlas.starts){
 if(only&&!name.includes(only))continue
 await self.onmessage({data:{cx:floor(X/160),cz:floor(Z/160),keep:[],keys:atlas.keys}})
 const cells=new Map(answer.cells.map(c=>[c.key,c])),roads=answer.cells.flatMap(c=>c.items).filter(q=>q.k=='r'),index=new RBush()
 index.load(roads.map(t=>({minX:min(t.x,t.u)-10,maxX:max(t.x,t.u)+10,minY:min(t.z,t.v)-10,maxY:max(t.z,t.v)+10,t})))
 const near=(x,z)=>{let best=1e6;for(const {t} of index.search({minX:x-4,minY:z-4,maxX:x+4,maxY:z+4})){const f=min(1,max(0,((x-t.x)*(t.u-t.x)+(z-t.z)*(t.v-t.z))/t.d**2));best=min(best,hypot(x-t.x-f*(t.u-t.x),z-t.z-f*(t.v-t.z))-t.w/2)}return {best}}
 const nodes=new Map(),signals=[];for(const t of roads)for(const [u,w] of [[t.x,t.z],[t.u,t.v]]){const k=u+','+w;if(!nodes.has(k))nodes.set(k,[]);nodes.get(k).push(t)}
 for(const list of nodes.values())if(list.length>2&&list.some(t=>t.w>=10)){const u=list[0],start=list.some(t=>t!==u&&(t.x===u.x&&t.z===u.z||t.u===u.x&&t.v===u.z)),x=start?u.x:u.u,z=start?u.z:u.v;if(hypot(X-x,Z-z)<190&&!signals.some(l=>hypot(l.X-x,l.Z-z)<30))signals.push({X:x,Z:z,list})}
 const places=createPlaces({near,starts:atlas.starts}),modes={};let time=0,x=X,z=Z,reach=0,on=0,seen=0,walked=0,stuck=0
 const t0=performance.now();places.plan({x,z,yaw:A,roads,cells,signals});const began=performance.now()-t0;first=max(first,began)
 const people=places.list.length;for(const p of places.list){modes[p.mode]=(modes[p.mode]||0)+1;reach=max(reach,hypot(p.x-x,p.z-z))}
 const was=new Map(places.list.map(p=>[p.key,[p.x,p.z]]))
 for(let k=0;k<1800;k++){ // 90 seconds, the last 30 while moving along the road
  time+=.05;if(k>1200){x-=sin(A)*.4;z-=cos(A)*.4}
  if(k%24===23){const a=performance.now();places.plan({x,z,yaw:A,roads,cells,signals});worst=max(worst,performance.now()-a)}
  for(const p of places.move(.05,{red:t=>phase(t.a,time)!==2})){
   seen++;assert.ok(Number.isFinite(p.x+p.z+p.a+p.step+p.pace),name);const b=near(p.x,p.z).best
   p.onRoad=b<.3?(p.onRoad||0)+.05:0
   if(p.over){on++;assert.ok(p.onRoad<16,name+': a crossing takes too long')}
   else assert.ok(b>.3,`${name}: ${p.mode} stands ${b.toFixed(2)} m from the road edge`)
  }
  if(k===1199)for(const p of places.list)if(p.mode==='walk'&&was.has(p.key)){walked++;const [u,w]=was.get(p.key);if(hypot(p.x-u,p.z-w)<1&&p.step<9)stuck++}
  assert.ok(places.list.length<=places.limit(x,z))
 }
 console.log(name.padEnd(16),String(people).padStart(2),'people out to',String(Math.round(reach)).padStart(3)+' m','busy',places.busy(X,Z).toFixed(2),JSON.stringify(modes),'crossing',(on/seen*100).toFixed(1)+'%','stuck',stuck+'/'+walked,began.toFixed(0)+' ms')
}
console.log('slowest later plan',worst.toFixed(1),'ms, slowest first plan',first.toFixed(0),'ms')
// Everybody is fully dressed, and the same number always gives the same person.
const {dress}=await import('./photo/people.js'),TOPS=['shirtMan','shirtTucked','topWoman','kameez'],LEGS=['trousers','shorts','sarong','saree','skirt'],HEADS=['hairShort','hairTied','hijab'],one=(p,list)=>p.wear.filter(w=>list.includes(w)).length===1
for(let k=1;k<3000;k++){const key=Math.imul(k,2654435761)>>>0,p=dress(key);assert.ok(one(p,TOPS)&&one(p,LEGS)&&one(p,HEADS)&&one(p,['shoe','sandal']),p.kind+' '+p.wear);assert.deepEqual(dress(key),p);assert.ok(p.tall>.6&&p.tall<1.06&&p.tones.every(Number.isInteger))}
console.log('everybody is dressed')
