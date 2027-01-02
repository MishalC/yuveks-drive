// The map draws the railway by Marine Drive a few metres too close in places, so one track would run through the pavement.
// This works out, for the whole map at once, where each corner of the line should lie instead: both tracks move towards the sea
// together, just far enough for the nearer one to clear the pavement and a fence. Writes photo/rail-moves.js. usage: node photo/rails-make.mjs
import fs from 'node:fs';import {gunzipSync} from 'node:zlib'
const {hypot,min,max,round}=Math;export const ROOM=4.3,WIDE=15 // metres from the edge of the road to the middle of the nearer track, and the width of Marine Drive
const foot=([x,z,u,v],X,Z)=>{const a=u-x,b=v-z,f=min(1,max(0,((X-x)*a+(Z-z)*b)/(a*a+b*b||1)));return [x+a*f,z+b*f]}
// rails and roads: pieces as [x, z, u, v]. Gives every corner that has to move as [x, z, new x, new z].
export function moves(rails,roads){
 const ends=new Map(),out=[];for(const [x,z,u,v] of rails)for(const p of [[x,z],[u,v]])ends.set(p.join(),p)
 for(const [x,z] of ends.values()){
  let best=45,at;for(const q of roads){const p=foot(q,x,z),d=hypot(p[0]-x,p[1]-z);if(d<best){best=d;at=p}}
  if(!at||best<.5)continue
  let near=best;for(const r of rails){const p=foot(r,...at);near=min(near,hypot(p[0]-at[0],p[1]-at[1]))}
  const need=WIDE/2+ROOM-near;if(need>.05)out.push([x,z,x+(x-at[0])/best*need,z+(z-at[1])/best*need].map(v=>round(v*100)/100))
 }
 return out
}
export function pieces(){
 const ranges=JSON.parse(fs.readFileSync('docs/map/ranges.json')),files={},rails=new Map(),roads=new Map()
 for(const [n,a,l] of Object.values(ranges)){const b=files[n]??=fs.readFileSync(`docs/map/area${n}.dat`);for(const [,k,p,name] of JSON.parse(gunzipSync(b.subarray(a,a+l))))if(k==='t'||k==='r'&&name==='Marine Drive')for(let i=1;i<p.length;i++){const q=[...p[i-1],...p[i]];(k==='t'?rails:roads).set(q.join(),q)}}
 return [[...rails.values()],[...roads.values()]]
}
if(process.argv[1]?.endsWith('rails-make.mjs')){const list=moves(...pieces());fs.writeFileSync('photo/rail-moves.js','// Made by rails-make.mjs: corners of the railway that move, as [x, z, new x, new z] one after another.\nexport const MOVES='+JSON.stringify(list.flat())+'\n');console.log(list.length,'corners move, at most',max(...list.map(([x,z,u,v])=>hypot(u-x,v-z))).toFixed(1),'m')}
