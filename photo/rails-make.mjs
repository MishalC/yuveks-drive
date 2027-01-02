// The map draws the railway by Marine Drive a few metres too close in places, so one track would run through the pavement.
// This works out, for the whole map at once, where each corner of the line should lie instead: both tracks move towards the sea
// together, just far enough for the nearer one to clear the pavement and a fence, and less where a building stands in the way.
// Writes photo/rail-moves.js. usage: node photo/rails-make.mjs
import fs from 'node:fs';import {gunzipSync} from 'node:zlib'
const {hypot,min,max,round,ceil}=Math;export const ROOM=4.3,WIDE=15 // metres from the edge of the road to the middle of the nearer track, and the width of Marine Drive
const CLEAR=2,APART=3.4 // from the middle of a track to a wall, and to the next track
const foot=([x,z,u,v],X,Z)=>{const a=u-x,b=v-z,f=min(1,max(0,((X-x)*a+(Z-z)*b)/(a*a+b*b||1)));return [x+a*f,z+b*f]},away=(q,x,z)=>{const p=foot(q,x,z);return hypot(p[0]-x,p[1]-z)}
// How far a point is from the nearest wall, 0 inside a house.
export function wall(houses,x,z){let best=99;for(const p of houses){let c=false;if(hypot(p[0][0]-x,p[0][1]-z)>90)continue;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[u,v]=p[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c;best=min(best,away([a,b,u,v],x,z))}if(c)return 0}return best}
export const along=([x,z,u,v])=>{const n=ceil(hypot(u-x,v-z)/3);return Array.from({length:n+1},(_,i)=>[x+(u-x)*i/n,z+(v-z)*i/n])}
// rails and roads: pieces as [x, z, u, v]. Gives every corner that has to move as [x, z, new x, new z].
export function moves(rails,roads,houses){
 const ends=new Map(),key=(x,z)=>x+','+z
 for(const [x,z,u,v] of rails)for(const [X,Z] of [[x,z],[u,v]]){
  if(ends.has(key(X,Z)))continue;let best=45,at;for(const q of roads){const p=foot(q,X,Z),d=hypot(p[0]-X,p[1]-Z);if(d<best){best=d;at=p}}
  let need=0;if(at&&best>=.5){let near=best;for(const r of rails)near=min(near,away(r,...at));need=max(0,WIDE/2+ROOM-near)}
  ends.set(key(X,Z),{x:X,z:Z,need,ax:at?(X-at[0])/best:0,az:at?(Z-at[1])/best:0,gap:best})}
 const put=e=>[e.x+e.ax*e.need,e.z+e.az*e.need],pairs=rails.map(q=>[q,ends.get(key(q[0],q[1])),ends.get(key(q[2],q[3]))]).filter(([,a,b])=>a.need||b.need),near=rails.filter(q=>pairs.some(([r])=>hypot(q[0]-r[0],q[1]-r[1])<130)).map(q=>[q,ends.get(key(q[0],q[1])),ends.get(key(q[2],q[3]))])
 for(let turn=0;turn<60;turn++){
  const less=new Set()
  for(const [q,a,b] of pairs){if(!a.need&&!b.need)continue
   const was=along(q),now=along([...put(a),...put(b)]);for(let i=0;i<now.length;i++){const o=was[min(i,was.length-1)],w=wall(houses,...now[i]);if(w<CLEAR&&w<wall(houses,...o)-.05){less.add(a);less.add(b);break}}
   // Where the outer track cannot move as far, the inner one stays back too.
   for(const [r,c,d] of near){if(r===q||c===a||c===b||d===a||d===b)continue;const R=[...put(c),...put(d)];if(now.some((p,i)=>{const g=away(R,...p);return g<APART&&g<away(r,...was[min(i,was.length-1)])-.05})){const inner=a.gap+b.gap<=c.gap+d.gap;if(inner){less.add(a);less.add(b)}break}}}
  if(!less.size)break;for(const e of less)e.need=e.need<.1?0:e.need*.85}
 return [...ends.values()].filter(e=>e.need>.05).map(e=>[e.x,e.z,...put(e)].map(v=>round(v*100)/100))
}
export function pieces(){
 const rails=new Map(),roads=new Map(),houses=[]
 for(const [index,name] of [['ranges','area'],['more','more']]){const files={};for(const [n,a,l] of Object.values(JSON.parse(fs.readFileSync(`docs/map/${index}.json`)))){const b=files[n]??=fs.readFileSync(`docs/map/${name}${n}.dat`);for(const [,k,p,title] of JSON.parse(gunzipSync(b.subarray(a,a+l))))if(k==='b')houses.push(p);else if(k==='t'||k==='r'&&title==='Marine Drive')for(let i=1;i<p.length;i++){const q=[...p[i-1],...p[i]];(k==='t'?rails:roads).set(q.join(),q)}}}
 const drive=[...roads.values()];return [[...rails.values()],drive,houses.filter(p=>drive.some(q=>hypot(p[0][0]-q[0],p[0][1]-q[1])<110))]
}
if(process.argv[1]?.endsWith('rails-make.mjs')){const list=moves(...pieces());fs.writeFileSync('photo/rail-moves.js','// Made by rails-make.mjs: corners of the railway that move, as [x, z, new x, new z] one after another.\nexport const MOVES='+JSON.stringify(list.flat())+'\n');console.log(list.length,'corners move, at most',max(...list.map(([x,z,u,v])=>hypot(u-x,v-z))).toFixed(1),'m')}
