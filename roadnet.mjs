// Builds docs/map/net.dat, the road network of the whole map that the trip map and routing use.
// usage: node roadnet.mjs . Reads only docs/map/area*.dat and ranges.json. OpenStreetMap contributors, ODbL.
// Layout after gunzip: one JSON line (names, counts), then whole numbers as variable length bytes.
// Roads keep every source point at 0.1 m, so roads still join exactly where points match.
import fs from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
const ranges=JSON.parse(fs.readFileSync('docs/map/ranges.json')),files={},rows=new Map()
for(const [n,start,len] of Object.values(ranges)){
 files[n]??=fs.readFileSync('docs/map/area'+n+'.dat')
 for(const q of JSON.parse(gunzipSync(files[n].subarray(start,start+len))))if(q[1]!=='b')rows.set(q[1]+q[0],q)
}
const all=[...rows.values()],classOf=t=>/^(motorway|trunk)/.test(t)?0:/^primary/.test(t)?1:/^secondary/.test(t)?2:/^tertiary/.test(t)?3:/^(service|living)/.test(t)?5:4
// Neighbouring things sit together in the file, so it packs smaller.
const morton=p=>{let x=Math.floor((p[0]+4000)/200),z=Math.floor((p[1]+27000)/200),m=0;for(let i=0;i<9;i++)m+=((x>>i&1)+(z>>i&1)*2)*4**i;return m}
const sorted=k=>all.filter(q=>q[1]===k).sort((a,b)=>morton(a[2][0])-morton(b[2][0])||a[0]-b[0])
const bytes=[],names=[''],index=new Map([['',0]])
const put=n=>{while(n>=128){bytes.push(n%128+128);n=Math.floor(n/128)}bytes.push(n)}
const signed=n=>put(n<0?-2*n-1:2*n)
let last=[0,0]
// A line: point count, the first point from the line before, then each point from the one before it.
function line(p,unit){
 const q=[]
 for(const [x,z] of p){const a=Math.round(x*unit),b=Math.round(z*unit),o=q.at(-1);if(!o||o[0]!==a||o[1]!==b)q.push([a,b])}
 put(q.length);let [u,v]=last;for(const [a,b] of q){signed(a-u);signed(b-v);u=a;v=b}last=q[0]
}
const roads=sorted('r')
// The map was thinned way by way, which can drop the point where a side road meets a through road.
// A road end lying within half a metre of another road is that junction, so the point is put back.
{
 const C=50,grid=new Map(),uses=new Map(),add=new Map(),key=p=>p[0]+','+p[1]
 for(const q of roads)for(const p of q[2])uses.set(key(p),(uses.get(key(p))||0)+1)
 roads.forEach(([,,p],n)=>{for(let i=1;i<p.length;i++)for(let I=Math.floor((Math.min(p[i-1][0],p[i][0])-1)/C);I<=Math.floor((Math.max(p[i-1][0],p[i][0])+1)/C);I++)for(let J=Math.floor((Math.min(p[i-1][1],p[i][1])-1)/C);J<=Math.floor((Math.max(p[i-1][1],p[i][1])+1)/C);J++){const k=I+','+J;if(!grid.has(k))grid.set(k,[]);grid.get(k).push([n,i])}})
 let welded=0
 roads.forEach(([,,p],n)=>{for(const end of [0,p.length-1]){
  const e=p[end];if(uses.get(key(e))>1)continue
  let best=.5,hit
  for(const [m,i] of grid.get(Math.floor(e[0]/C)+','+Math.floor(e[1]/C))||[]){
   if(m===n)continue
   const [a,b]=[roads[m][2][i-1],roads[m][2][i]],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((e[0]-a[0])*dx+(e[1]-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(e[0]-a[0]-dx*t,e[1]-a[1]-dz*t)
   if(d<=best){best=d;hit={m,i,t,a,b}}
  }
  if(!hit)continue
  welded++
  const near=[hit.a,hit.b].find(q=>Math.hypot(q[0]-e[0],q[1]-e[1])<.5)
  if(near){p[end]=near;continue}
  const k=hit.m+':'+hit.i;if(!add.has(k))add.set(k,[]);add.get(k).push([hit.t,e])
 }})
 roads.forEach((q,m)=>{const p=q[2],out=[p[0]];for(let i=1;i<p.length;i++){for(const [,e] of (add.get(m+':'+i)||[]).sort((a,b)=>a[0]-b[0]))out.push(e);out.push(p[i])}q[2]=out})
 console.log('junctions put back:',welded)
}
for(const [,,p,name='',type,one=''] of roads){
 if(!index.has(name)){index.set(name,names.length);names.push(name)}
 // oneway: 'yes' runs with the points, '-1' against them. Motorways are one way even when unmarked. Anything else is two way.
 const dir=one==='yes'||one===''&&type==='motorway'?1:one==='-1'?2:0
 put(classOf(type)*3+dir);put(index.get(name));line(p,10)
}
// Rail, water and parks are only drawn, so points closer than 2 m to the line are dropped.
function thin(p,tol=2){
 if(p.length<3)return p
 const [ax,az]=p[0],[bx,bz]=p.at(-1),dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);let far=0,at=0
 for(let i=1;i<p.length-1;i++){const d=len?Math.abs((p[i][0]-ax)*dz-(p[i][1]-az)*dx)/len:Math.hypot(p[i][0]-ax,p[i][1]-az);if(d>far){far=d;at=i}}
 return far>tol?[...thin(p.slice(0,at+1),tol),...thin(p.slice(at),tol).slice(1)]:[p[0],p.at(-1)]
}
const counts={roads:roads.length}
for(const k of 'twg'){const list=sorted(k);counts[k]=list.length;for(const q of list)line(thin(q[2]),1)}
const out=gzipSync(Buffer.concat([Buffer.from(JSON.stringify({names,counts})+'\n'),Buffer.from(bytes)]),{level:9})
fs.writeFileSync('docs/map/net.dat',out)
console.log(counts,names.length,'names',out.length,'bytes')
