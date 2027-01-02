// Measured building heights from Google Open Buildings 2.5D Temporal, 2023 (CC BY 4.0). Writes docs/map/tall0.dat and tall.json.
// usage: node building-heights.mjs <folder of h_<x>_<y>.bin: 6250 x 6250 bytes, 2 m apart, half metres, UTM 44N, top left corner in the name>
// Each map tile gets one byte per building, in the order of its rows (area file first, then more file): height in half metres, 0 where unknown.
import fs from 'node:fs';import {gunzipSync,gzipSync} from 'node:zlib'
const D='docs/map/',J=f=>JSON.parse(fs.readFileSync(D+f)),R=J('ranges.json'),M=J('more.json'),{floor,min,max,sin,cos,tan,sqrt,PI,ceil,round}=Math
function utm(la,lo){const a=6378137,f=1/298.257223563,k=.9996,e=f*(2-f),p=la*PI/180,l=(lo-81)*PI/180,n=a/sqrt(1-e*sin(p)**2),t=tan(p)**2,c=e/(1-e)*cos(p)**2,A=l*cos(p),m=a*((1-e/4-3*e*e/64-5*e**3/256)*p-(3*e/8+3*e*e/32+45*e**3/1024)*sin(2*p)+(15*e*e/256+45*e**3/1024)*sin(4*p)-35*e**3/3072*sin(6*p));return [500000+k*n*(A+(1-t+c)*A**3/6),k*(m+n*tan(p)*(A*A/2+(5-t+9*c+4*c*c)*A**4/24))]}
const pics=fs.readdirSync(process.argv[2]).filter(f=>/^h_\d+_\d+\.bin$/.test(f)).map(f=>{const [,x,y]=f.match(/h_(\d+)_(\d+)/);return {x:+x,y:+y,d:fs.readFileSync(process.argv[2]+'/'+f)}})
let last=pics[0];const at=(E,N)=>{let p=last;if(!(E>=p.x&&E<p.x+12500&&N<=p.y&&N>p.y-12500)){p=pics.find(p=>E>=p.x&&E<p.x+12500&&N<=p.y&&N>p.y-12500);if(!p)return 0;last=p}return p.d[floor((p.y-N)/2)*6250+floor((E-p.x)/2)]}
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[u,v]=P[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
const file={},read=(name,[n,s,l])=>JSON.parse(gunzipSync((file[name+n]??=fs.readFileSync(D+name+n+'.dat')).subarray(s,s+l)))
const where={},parts=[],pairs=[],count=new Uint32Array(256);let size=0,all=0,known=0
for(const k in R){
 const [ix,iz]=k.split('_').map(Number),g=(x,z)=>utm(6.89-z/110600,79.854+x/110500),o=g(ix*1000,iz*1000),e=g(ix*1000+1000,iz*1000),s=g(ix*1000,iz*1000+1000)
 const value=P=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,z] of P){a=min(a,x);b=min(b,z);c=max(c,x);d=max(d,z)}
  const n=min(14,ceil((c-a)/2)),m=min(14,ceil((d-b)/2)),v=[];let seen=0
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=a+(i+.5)*(c-a)/n,z=b+(j+.5)*(d-b)/m;if(!inside(P,x,z))continue;seen++;const u=x/1000-ix,w=z/1000-iz,h=at(o[0]+(e[0]-o[0])*u+(s[0]-o[0])*w,o[1]+(e[1]-o[1])*u+(s[1]-o[1])*w);if(h>=4)v.push(h)}
  if(v.length<max(1,seen*.35))return 0;v.sort((p,q)=>p-q);return v[floor(v.length*.72)]}
 const out=[];for(const rows of [read('area',R[k]),M[k]?read('more',M[k]):[]])for(const q of rows)if(q[1]==='b'){const h=q[2].length>2?value(q[2]):0;out.push(h);all++;if(h){known++;count[h]++}const f=parseInt(q[3]);if(f&&h)pairs.push([f,h/2])}
 if(!out.length)continue;const z=gzipSync(Buffer.from(out),{level:9});where[k]=[0,size,z.length];parts.push(z);size+=z.length}
fs.writeFileSync(D+'tall0.dat',Buffer.concat(parts));fs.writeFileSync(D+'tall.json',JSON.stringify(where))
const group={};for(const [f,h] of pairs)(group[min(f,20)]??=[]).push(h);console.log('buildings',all,'measured',known,round(known/all*100)+'%','file KB',round(size/1e3))
let c=0,n=[.25,.5,.75,.9,.99].values(),q=n.next().value;for(let i=0;i<256&&q;i++){c+=count[i];while(q&&c>=known*q){console.log(q*100+'% are at most',i/2,'m');q=n.next().value}}
for(const f in group){const l=group[f].sort((a,b)=>a-b);console.log('mapped floors',f,'| buildings',l.length,'| measured middle',l[l.length>>1],'m')}
