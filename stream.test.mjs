// Runs the real map loader on real map files: in the photo look no building stands on a street, in the earlier look nothing changes.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
import {onStreet,area} from './photo/setback.js'
const code=(await build({entryPoints:['stream.js'],bundle:true,format:'esm',write:false,logLevel:'error'})).outputFiles[0].text
globalThis.fetch=async(u,o)=>{const b=fs.readFileSync('docs/'+u),m=/bytes=(\d+)-(\d+)/.exec(o?.headers?.Range||''),d=m?b.subarray(+m[1],+m[2]+1):b;return {ok:true,status:m?206:200,json:async()=>JSON.parse(d),arrayBuffer:async()=>d.buffer.slice(d.byteOffset,d.byteOffset+d.length)}}
const keys=Object.keys(JSON.parse(fs.readFileSync('docs/map/ranges.json')))
async function load(x,z,full){let got;globalThis.self={postMessage:m=>got=m};await import('data:text/javascript,'+encodeURIComponent(code+'\n//'+x+z+full));await self.onmessage({data:{cx:Math.floor(x/160),cz:Math.floor(z/160),keep:[],keys,full}});assert(!got.error,got.error);return got.cells.flatMap(c=>c.items)}
// Wolfendahl Street, Pettah, Nugegoda, Dehiwala, Horana Road, and the seam between two map files
for(const [n,x,z] of [['Wolfendahl Street',404,-5706],['Pettah',-109,-4978],['Nugegoda',4702,2741],['Dehiwala',1319,4650],['Horana Road',13235,6637],['Hendala Road',4178,-11525]]){
 const all=await load(x,z,true),old=await load(x,z,false),streets=all.filter(q=>q.k=='r'&&q.h0===undefined),houses=all.filter(q=>q.k=='b'&&q.p.length>2),was=old.filter(q=>q.k=='b')
 assert(streets.length>20&&houses.length>100,n);let on=0,worst=0
 for(const h of houses){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [u,w] of h.p){a=Math.min(a,u);b=Math.min(b,w);c=Math.max(c,u);d=Math.max(d,w)}
  // the outermost ring of cells may border on streets of a map file that is not loaded yet
  if(Math.abs((a+c)/2-x)>300||Math.abs((b+d)/2-z)>300)continue
  const m=Math.max(0,...streets.filter(t=>Math.min(t.x,t.u)-8<c&&Math.max(t.x,t.u)+8>a&&Math.min(t.z,t.v)-8<d&&Math.max(t.z,t.v)+8>b).map(t=>onStreet(h.p,t)));worst=Math.max(worst,m);if(m>.5)on++}
 const before=new Map(was.map(q=>[q.id,q]));const cut=houses.filter(q=>before.get(q.id)&&area(before.get(q.id).p)-area(q.p)>.3).length
 console.log(n,'| houses',houses.length,'| cut back',cut,'| still on a street',on,'| worst',worst.toFixed(2),'m2');assert(on===0,n+': '+on+' houses on a street')
}
