// Real buildings missing from the map, from Google Open Buildings v3 (CC BY 4.0). Writes docs/map/more*.dat and more.json.
// usage: node more-buildings.mjs <rows of Open Buildings inside the map, csv>
// A building is taken when Google is fairly sure of it, it stands near a road but not on it, and it touches nothing already in the map.
import fs from 'node:fs';import readline from 'node:readline';import {gunzipSync,gzipSync} from 'node:zlib'
const D='docs/map/',R=JSON.parse(fs.readFileSync(D+'ranges.json')),{floor,hypot,max,min,round,abs}=Math,G=32,key=(i,j)=>i*100003+j
const WIDTH=(n,type)=>n==='Marine Drive'?15:n==='Galle Road'?14:['primary','trunk','motorway'].includes(type)?12:type==='secondary'?10:type==='tertiary'?9:type==='service'?5.2:6.7
const put=(m,k,v)=>{const l=m.get(k);l?l.push(v):m.set(k,[v])},inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[u,v]=P[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
const box=P=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,z] of P){a=min(a,x);b=min(b,z);c=max(c,x);d=max(d,z)}return [a,b,c,d]}
const houses=new Map(),roads=new Map(),seen=new Set();let ours=0
const house=P=>{const b=box(P),h={P,b};for(let i=floor(b[0]/G);i<=floor(b[2]/G);i++)for(let j=floor(b[1]/G);j<=floor(b[3]/G);j++)put(houses,key(i,j),h);return h}
for(const k in R){const [n,s,l]=R[k];for(const [id,kind,p,name='',type] of JSON.parse(gunzipSync(fs.readFileSync(D+'area'+n+'.dat').subarray(s,s+l)))){if(seen.has(id))continue;seen.add(id)
 if(kind==='b'&&p.length>2){house(p);ours++}
 if(kind==='r'||kind==='t'){const w=kind==='t'?3.4:WIDTH(name,type);for(let q=1;q<p.length;q++){const [x,z]=p[q-1],[u,v]=p[q],t={x,z,u,v,w:w/2,rail:kind==='t'};for(let i=floor((min(x,u)-48)/G);i<=floor((max(x,u)+48)/G);i++)for(let j=floor((min(z,v)-48)/G);j<=floor((max(z,v)+48)/G);j++)put(roads,key(i,j),t)}}}}
// Metres to the edge of the nearest road, and of the nearest road or railway.
function near(x,z){let a=1e9,b=1e9;for(const t of roads.get(key(floor(x/G),floor(z/G)))||[]){const u=t.u-t.x,v=t.v-t.z,f=max(0,min(1,((x-t.x)*u+(z-t.z)*v)/(u*u+v*v||1))),d=hypot(x-t.x-u*f,z-t.z-v*f)-t.w;if(!t.rail)a=min(a,d);b=min(b,d)}return [a,b]}
const hits=(P,b)=>{for(let i=floor(b[0]/G);i<=floor(b[2]/G);i++)for(let j=floor(b[1]/G);j<=floor(b[3]/G);j++)for(const h of houses.get(key(i,j))||[]){const c=h.b;if(c[0]>b[2]||c[2]<b[0]||c[1]>b[3]||c[3]<b[1])continue
 // Shrunk a little, so neighbours sharing a wall do not count as touching.
 const mx=(b[0]+b[2])/2,mz=(b[1]+b[3])/2,s=([x,z],cx,cz)=>[cx+(x-cx)*.84,cz+(z-cz)*.84],hx=(c[0]+c[2])/2,hz=(c[1]+c[3])/2
 if(inside(h.P,mx,mz)||inside(P,hx,hz)||P.some(p=>inside(h.P,...s(p,mx,mz)))||h.P.some(p=>inside(P,...s(p,hx,hz))))return true}return false}
const list=[],why={small:0,unsure:0,far:0,road:0,taken:0}
for await(const r of readline.createInterface({input:fs.createReadStream(process.argv[2])})){
 const m=/^([\d.]+),([\d.]+),([\d.]+),([\d.]+),"?(?:MULTI)?POLYGON ?\(\(+([^)]*)\)/.exec(r);if(!m)continue
 const x=(m[2]-79.854)*110500,z=(6.89-m[1])*110600,a=+m[3],c=+m[4],town=x>-560&&x<1100&&z>-6100&&z<-4560
 if(a<(town?14:22)){why.small++;continue}if(c<(town?.66:.72)){why.unsure++;continue}
 const [d,e]=near(x,z);if(d>(town?60:42)){why.far++;continue}if(e<.6){why.road++;continue}
 const P=[];for(const s of m[5].split(',')){const [o,l]=s.trim().split(' ').map(Number),q=[round((o-79.854)*221000)/2,round((6.89-l)*221200)/2],k=P.at(-1);if(!k||k[0]!==q[0]||k[1]!==q[1])P.push(q)}
 if(P.length>1&&P[0][0]===P.at(-1)[0]&&P[0][1]===P.at(-1)[1])P.pop();if(P.length<3)continue
 const on=P.filter(p=>near(...p)[1]<-.8).length;if(on>P.length*.34){why.road++;continue}
 list.push({P,a,c,b:box(P)})}
list.sort((p,q)=>q.c-p.c);const tiles=new Map();let id=1e6,taken=0,pettah=0
for(const g of list){if(hits(g.P,g.b)){why.taken++;continue}house(g.P);const [x,z]=g.P[0];put(tiles,floor(x/1000)+'_'+floor(z/1000),[id++,'b',g.P]);taken++;if(x>-560&&x<1100&&z>-6100&&z<-4560)pettah++}
for(const f of fs.readdirSync(D))if(/^more(\d+\.dat|\.json)$/.test(f))fs.rmSync(D+f)
const where={};let n=0,parts=[],size=0;const flush=()=>{if(size)fs.writeFileSync(D+'more'+n+'.dat',Buffer.concat(parts));parts=[];size=0;n++},order=k=>k.split('_').map(v=>floor(v/4))
for(const k of [...tiles.keys()].filter(k=>R[k]).sort((a,b)=>{const p=order(a),q=order(b);return p[0]-q[0]||p[1]-q[1]})){const z=gzipSync(JSON.stringify(tiles.get(k)),{level:9});if(size+z.length>7e5)flush();where[k]=[n,size,z.length];parts.push(z);size+=z.length}
flush();fs.writeFileSync(D+'more.json',JSON.stringify(where))
console.log({ours,taken,pettah,left:why,files:n,MB:round(fs.readdirSync(D).filter(f=>f.startsWith('more')).reduce((s,f)=>s+fs.statSync(D+f).size,0)/1e5)/10})
