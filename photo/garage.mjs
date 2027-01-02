// Makes the pictures of the vehicles on the selection screen from the shapes the game itself draws: for the photo look from the models
// built in Blender, or with --look-old from the earlier ones in vehicle-data.js.
// usage: node photo/garage.mjs [kia alto bike tuk] [--look-old] [--blender=<path>] [--passes=400] [--time=40] [--slices=3] [--size=2000] [--turn=<lock file>] [--chrome=<path>] [--keep=<folder>] [--more]
// --turn: a file held while the browser is open, for a machine where several programs take turns. Each slice of --time seconds is a turn.
// Needs Chrome with a graphics chip, and Python with Pillow and numpy to develop and pack the pictures.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import http from 'node:http';import {spawn,spawnSync} from 'node:child_process';import {build} from 'esbuild'
import {picture} from './garage-models.js'
const ROOT=path.join(import.meta.dirname,'..'),DOCS=ROOT+'/docs/',KEYS=['kia','alto','bike','tuk'],{sin,cos,min,max,abs,PI,hypot}=Math
const all=process.argv.slice(2),opt=Object.fromEntries(all.filter(a=>a.startsWith('--')).map(a=>{const [k,...v]=a.slice(2).split('=');return [k,v.join('=')||true]})),wanted=all.filter(a=>!a.startsWith('--')),W=+(opt.size||2000),H=Math.round(W*.58),KEEP=opt.keep||fs.mkdtempSync(path.join(os.tmpdir(),'garage-'))
const CHROME=opt.chrome||process.env.CHROME||['C:/Program Files/Google/Chrome/Application/chrome.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome'].find(p=>fs.existsSync(p)),wait=ms=>new Promise(r=>setTimeout(r,ms))
fs.mkdirSync(KEEP,{recursive:true})
// Colours and plates as the game has them.
const choices=[...fs.readFileSync(ROOT+'/main.js','utf8').matchAll(/^ \['(\w+)','[^']*','[^']*','[^']*','(#\w+)'/gm)].map(m=>m[2]),plates=eval(/PLATES=(\[.*?\])/.exec(fs.readFileSync(ROOT+'/photo/own-cars.js','utf8'))[1])
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,colour=h=>[1,3,5].map(i=>linear(parseInt(h.slice(i,i+2),16)/255))

// ---------------------------------------------------------------- shapes and what they are made of
const GLOW={1:[1.1,1.1,1.1],2:[4.2,4.5,5],4:[.35,.012,.008],5:[.25,.008,.006]}
function gather(sel){
 const parts=picture(sel),paint=colour(choices[sel]),n=parts.reduce((s,p)=>s+p.data.index.length/3,0),P=new Float32Array(n*9),N=new Float32Array(n*12),M=new Int32Array(n),kind=new Uint8Array(n),stuffs=[],known=new Map();let t=0
 for(const {data:a,glass} of parts)for(let i=0;i<a.index.length;i+=3,t++){
  const f=a.index[i],[r,g,b,p]=[0,1,2,3].map(k=>a.tint[f*4+k]/255),[rough,metal,lamp]=[0,1,2].map(k=>a.finish[f*4+k]/255),u=a.uv[f*2]/65535,v=[0,1,2].map(k=>a.uv[a.index[i+k]*2+1]/65535),plate=max(...v)>.9,back=a.position[f*3+2]<0,key=[r,g,b,p,rough,metal,lamp,!!glass,plate&&back,plate].join()
  let id=known.get(key)
  if(id===undefined){
   const base=[r*r,g*g,b*b],painted=p>.5,code=Math.round(lamp*15);id=stuffs.length/16;known.set(key,id)
   if(glass)stuffs.push(0,0,0,2, .02,0,0,0, 0,0,0,-1, ...(p>.5?[.1,.108,.115]:[.9,.93,.925]),0)
   else if(painted)stuffs.push(...base.map((c,k)=>c*paint[k]),1, .38,.42,1,.03, 0,0,0,-1, 0,0,0,0)
   else stuffs.push(...base,0, rough,metal,0,0, ...(GLOW[code]||[0,0,0]),plate?+back:-1, 0,0,0,0)
  }
  M[t]=id;kind[t]=glass?1:0
  for(let k=0;k<3;k++){const q=a.index[i+k];for(let e=0;e<3;e++){P[t*9+k*3+e]=a.position[q*3+e];N[t*12+k*4+e]=a.normal[q*4+e]/32767}
   N[t*12+k*4+3]=plate?Math.round((1-(a.uv[q*2]/65535*4-Math.floor(a.uv[f*2]/65535*4+.001)))*1000)+min(1,max(0,(a.uv[q*2+1]/65535-.9375)*16))*.9:0}
 }
 return {n,P,N,M,kind,stuffs:new Float32Array(stuffs)}
}
// The Blender models, cut finer for these pictures by garage-models.py: every triangle on its own, with the names of what it is made of.
const SHINE={1:[.1,.1,.1],2:[2.2,2.35,2.6],4:GLOW[4],5:GLOW[5]},NAMES=['suv','hatch','bike','tuk'],LENS={clear:[.86,.89,.885],dark:[.1,.108,.115],redlens:[.62,.03,.025],amberlens:[.9,.36,.05],whitelens:[.95,.96,.96]}
function model(sel){
 const file=path.resolve(KEEP,NAMES[sel]+'.tri'),exe=opt.blender||process.env.BLENDER||'blender'
 if(!fs.existsSync(file)||!opt.more&&!opt.reuse){const r=spawnSync(exe,['-b','--disable-autoexec','-P',ROOT+'/photo/garage-models.py','--',NAMES[sel],file],{encoding:'utf8'});if(r.error||r.status||!/triangles/.test(r.stdout))throw Error('Blender: '+(r.error||r.stdout.slice(-900)+r.stderr.slice(-900)))}
 const raw=fs.readFileSync(file),size=raw.readUInt32LE(0),head=JSON.parse(raw.subarray(4,4+size)),n=head.triangles,all=raw.buffer.slice(raw.byteOffset+4+size),P=new Float32Array(all,0,n*9),D=new Float32Array(all,n*36,n*9),M=new Int32Array(all,n*72,n),N=new Float32Array(n*12),kind=new Uint8Array(n),paint=colour(choices[sel]),stuffs=[]
 for(const s of head.stuffs){const painted=s.paint>.5,plate=s.code===7?1:s.code===8?0:-1;if(s.glass)stuffs.push(0,0,0,2, .02,sel===3&&s.name==='clear'?.6:0,0,0, 0,0,0,-1, ...LENS[s.name],0);else if(painted)stuffs.push(...paint,1, .38,.42,1,.03, 0,0,0,-1, 0,0,0,0);else if(s.code===1)stuffs.push(...s.tint.map(v=>v*.7),0, .05,.75,0,0, ...SHINE[1],-1, 0,0,0,0);else stuffs.push(...(s.name==='tyre'?[.038,.036,.034]:s.tint),0, s.rough,s.metal,0,0, ...(SHINE[s.code]||[0,0,0]),plate, 0,0,0,s.code===3?14:s.code)}
 for(let t=0;t<n;t++){const s=head.stuffs[M[t]],q=s.code===7?head.rear:s.code===8?head.front:null;kind[t]=s.glass?1:0;for(let k=0;k<3;k++){for(let e=0;e<3;e++)N[t*12+k*4+e]=D[t*9+k*3+e]
  if(q){const u=(P[t*9+k*3]-q[0])/q[2]*(s.code===7?-1:1)+.5,v=(P[t*9+k*3+1]-q[1])/q[3]+.5;N[t*12+k*4+3]=Math.round(min(1,max(0,u))*1000)+min(1,max(0,v))*.9}}}
 return {n,P,N,M,kind,stuffs:new Float32Array(stuffs)}
}
// Boxes within boxes, split where it saves the most work. Four texels a box: both children, with where each goes on.
function tree({n,P}){
 const lo=new Float32Array(n*3),hi=new Float32Array(n*3),mid=new Float32Array(n*3),order=new Uint32Array(n).map((_,i)=>i);for(let i=0;i<n;i++)for(let e=0;e<3;e++){const a=P[i*9+e],b=P[i*9+3+e],c=P[i*9+6+e];lo[i*3+e]=min(a,b,c)-1e-6;hi[i*3+e]=max(a,b,c)+1e-6;mid[i*3+e]=(lo[i*3+e]+hi[i*3+e])/2}
 const nodes=[],BINS=20,area=b=>{const x=b[3]-b[0],y=b[4]-b[1],z=b[5]-b[2];return x<0?0:x*y+y*z+z*x},none=()=>[1e9,1e9,1e9,-1e9,-1e9,-1e9],grow=(b,i)=>{for(let e=0;e<3;e++){if(lo[i*3+e]<b[e])b[e]=lo[i*3+e];if(hi[i*3+e]>b[3+e])b[3+e]=hi[i*3+e]}},join=(a,b)=>a.map((v,i)=>i<3?min(v,b[i]):max(v,b[i]))
 const bounds=(a,b)=>{const q=none();for(let i=a;i<b;i++)grow(q,order[i]);return q}
 function part(a,b){
  const c=none();for(let i=a;i<b;i++)for(let e=0;e<3;e++){const v=mid[order[i]*3+e];if(v<c[e])c[e]=v;if(v>c[3+e])c[3+e]=v}
  let best=1e18,axis=-1,cut=0;for(let e=0;e<3;e++){const w=c[3+e]-c[e];if(w<1e-7)continue;const box=Array.from({length:BINS},none),count=new Uint32Array(BINS);for(let i=a;i<b;i++){const k=min(BINS-1,(mid[order[i]*3+e]-c[e])/w*BINS|0);count[k]++;grow(box[k],order[i])}
   const right=[];let q=none(),m=0;for(let k=BINS-1;k>0;k--){q=join(q,box[k]);m+=count[k];right[k]=area(q)*m}q=none();m=0;for(let k=0;k<BINS-1;k++){q=join(q,box[k]);m+=count[k];const s=area(q)*m+right[k+1];if(m&&m<b-a&&s<best){best=s;axis=e;cut=k+1}}}
  if(axis<0)return (a+b)>>1;const w=c[3+axis]-c[axis];let i=a,j=b-1;while(i<=j){if(min(BINS-1,(mid[order[i]*3+axis]-c[axis])/w*BINS|0)<cut)i++;else{const t=order[i];order[i]=order[j];order[j--]=t}}return i
 }
 const make=(a,b)=>{if(b-a<=4)return -(a*8+b-a-1)-1;const at=nodes.length/16;for(let i=0;i<16;i++)nodes.push(0);const m=part(a,b),L=bounds(a,m),R=bounds(m,b),l=make(a,m),r=make(m,b);[...L.slice(0,3),l,...L.slice(3),0,...R.slice(0,3),r,...R.slice(3),0].forEach((v,i)=>nodes[at*16+i]=v);return at}
 make(0,n);return {nodes:new Float32Array(nodes),order}
}
function pack(g){
 const {nodes,order}=tree(g),{n,P,N,M,kind}=g,tris=new Float32Array(n*12),norms=new Float32Array(n*12)
 order.forEach((i,t)=>{for(let e=0;e<3;e++){tris[t*12+e]=P[i*9+e];tris[t*12+4+e]=P[i*9+3+e]-P[i*9+e];tris[t*12+8+e]=P[i*9+6+e]-P[i*9+e]}tris[t*12+3]=M[i];tris[t*12+7]=kind[i];norms.set(N.subarray(i*12,i*12+12),t*12)})
 return [nodes,tris,norms,g.stuffs]
}

// ---------------------------------------------------------------- the camera and the lights
// One camera for all four, standing level, so they share one horizon and one ground. Small ones are shown a little larger: part of the picture
// that is taken in, and how far the middle is moved to the right and ahead. The black car is exposed for longer. The turn is from the front towards the left side.
const TURN=46*PI/180,FAR=8.6,EYE=1.3,WIDE=.315,EXPOSURE=opt['look-old']?[1.3,1,1,1]:[1.3,1,1.25,1.1],FRAME=opt['look-old']?[[1,0,0],[.9,0,0],[.54,.02,.05],[.79,0,.1]]:[[.985,0,0],[.83,0,0],[.54,.02,.05],[.79,0,.08]]
function camera(sel){
 const s=sin(TURN),c=cos(TURN),[k,side,on]=FRAME[sel],right=[c,0,-s],eye=[s*FAR+c*side,EYE*k,c*FAR-s*side+on],wide=WIDE*k
 // --look=x,y,part: only part of the picture, larger, around x and y from -1 to 1. For checking detail.
 const [x,y,z]=(opt.look||'0,0,1').split(',').map(Number);return {eye,right,up:[0,1,0],ahead:[-s,0,-c],lens:[wide*z,wide*H/W*z],shift:[x/z,(y-.16)/z]}
}
// Tiles of the picture as [x, y, how many passes from one look to the next]: each time where the vehicle is, now and then on the road, once in the sky.
function tiles({P},{eye,right,ahead,lens,shift}){
 const T=+(opt.tile||128),X=Math.ceil(W/T),Y=Math.ceil(H/T),on=new Uint8Array(X*Y),dot=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z
 for(let i=0;i<P.length;i+=9){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let k=i;k<i+9;k+=3){const x=P[k]-eye[0],y=P[k+1]-eye[1],z=P[k+2]-eye[2],far=dot(ahead,x,y,z),u=((dot(right,x,y,z)/far/lens[0]-shift[0])+1)/2*W,v=((y/far/lens[1]-shift[1])+1)/2*H;a=min(a,u);c=max(c,u);b=min(b,v);d=max(d,v)}
  for(let y=max(0,Math.floor((b-3)/T));y<=min(Y-1,Math.floor((d+3)/T));y++)for(let x=max(0,Math.floor((a-3)/T));x<=min(X-1,Math.floor((c+3)/T));x++)on[y*X+x]=1}
 return [...on].map((o,i)=>{const x=i%X,y=(i-x)/X;return [x,y,o?1:y*T/H*2-1+shift[1]<0?4:1e6]})
}
// Panels: middle, half width and half height vectors, light, softness of the edges and fall-off across. They shine to the side where u x v points.
function lights(sel){
 const s=sin(TURN),c=cos(TURN),R=[c,0,-s],F=[-s,0,-c],at=(r,f,y)=>[R[0]*r+F[0]*f,y,R[2]*r+F[2]*f],k=(v,m)=>v.map(a=>a*m)
 return [
  {at:[0,4.6,-.3],u:[1.5,0,0],v:[0,0,-3.6],glow:[4.2,4.15,4.2],soft:[.7,.3,0,0]}, // over the roof, as long as the car
  {at:at(6.2,-.2,1.1),u:k(F,4.2),v:[0,1.15,0],glow:[6,5.1,4.5],soft:[.45,.95,-.3,0]}, // what the side reflects
  {at:at(-5.6,-1.2,1.7),u:k(F.map((v,i)=>v+R[i]*-.35),3),v:[0,1.5,0],glow:[3.7,4,4.5],soft:[.5,.8,-.3,0]}, // what the face reflects
  {at:at(2,7.5,3.7),u:k(R,5.2),v:[0,.7,0],glow:[8,4.6,2.7],soft:[.4,.7,0,0]}, // a rim of evening light behind, stronger on the side of the sunset
  {at:at(-1.5,-9,4.4),u:k(R,3.6),v:[0,1.8,0],glow:[5.4,5.2,5.3],soft:[.7,.7,0,0]}, // from beside the camera
  ...(sel===2&&!opt['look-old']?[{at:at(4.2,-4.6,.75),u:k(F.map((v,i)=>v-R[i]*.55),2.1),v:[0,.7,0],glow:[9,8.6,8.3],soft:[.6,.9,0,0]}]:[]), // low, for the engine and the fork
  ...(opt['look-old']?[]:[{at:at(-.4,-9.6,1.5),u:k(R,2.6),v:[0,.85,0],glow:[[3.4,3.4,3.5],[1.7,1.65,1.7],[3.6,3.5,3.5],[1.7,1.65,1.7]][sel],soft:[.8,.9,0,0]}]), // wide and low behind the camera, for tyres and dark corners
  ...[[[0,1.58,-.35],.42,.85,10],[[0,1.36,-.4],.36,.6,8],0,[[0,1.56,-.35],.4,.5,opt['look-old']?7:22]].slice(sel,sel+1).filter(Boolean).map(([p,a,b,l])=>({at:p,u:[a,0,0],v:[0,0,-b],glow:[l,l*.93,l*.84],soft:[.9,.9,0,0],down:true})) // under the roof, so the seats can be made out
 ].map(l=>{const n=[l.u[1]*l.v[2]-l.u[2]*l.v[1],l.u[2]*l.v[0]-l.u[0]*l.v[2],l.u[0]*l.v[1]-l.u[1]*l.v[0]],to=(l.down?[0,0,0]:[0,.8,0]).map((v,i)=>v-l.at[i]);if(n[0]*to[0]+n[1]*to[1]+n[2]*to[2]<0)l.u=l.u.map(v=>-v);return l})
}

// ---------------------------------------------------------------- the browser
const held=()=>{try{return +fs.readFileSync(opt.turn,'utf8')}catch{return 0}},alive=p=>{try{process.kill(p,0);return true}catch{return false}},free=()=>{if(opt.turn&&held()===process.pid)fs.rmSync(opt.turn,{force:true})};process.on('exit',free)
async function take(){if(opt.turn)for(;;){try{fs.writeFileSync(opt.turn,String(process.pid),{flag:'wx'});return}catch(e){if(e.code!=='EEXIST')throw e;const p=held();if(p&&!alive(p))fs.rmSync(opt.turn,{force:true});else await wait(700+Math.random()*500)}}}
const page=(await build({entryPoints:[ROOT+'/photo/garage-light.js'],bundle:true,write:false,minify:true})).outputFiles[0].text
async function expose(job,shape){
 // The same browser folder each time, so that the prepared shader is found again.
 await take();const parts=[],profile=path.resolve(KEEP,'chrome');let chrome
 try{return await new Promise((ok,no)=>{
  const server=http.createServer((q,s)=>{const u=q.url.slice(1);if(q.method==='POST'){const a=[];q.on('data',c=>a.push(c)).on('end',()=>{s.end();const b=Buffer.concat(a);if(u==='done'){server.close();const r=JSON.parse(b);r.error?no(Error(r.error)):ok({...r,parts})}else parts[+u.slice(4)]=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))});return}
   if(u==='')s.setHeader('content-type','text/html').end('<!doctype html><script src="page.js"></script>');else if(u==='page.js')s.setHeader('content-type','text/javascript').end(page);else if(u==='job.json')s.end(JSON.stringify(job));else if(u==='shape.bin')s.end(shape);else if(u==='colombo.jpg')s.end(fs.readFileSync(DOCS+u));else s.writeHead(404).end()})
  server.listen(0,'127.0.0.1',()=>{chrome=spawn(CHROME,['--headless=new','--no-first-run','--use-angle=d3d11','--ignore-gpu-blocklist','--remote-debugging-port=0','--user-data-dir='+profile,`http://127.0.0.1:${server.address().port}/`],{stdio:'ignore'});chrome.on('error',no);chrome.on('exit',()=>no(Error('the browser closed early')))})
  setTimeout(()=>no(Error('no picture in time')),(job.time+60)*1000).unref()
 })}finally{ // Asked to close, so none of its processes stay behind.
  chrome?.removeAllListeners('exit');try{const [port,at]=fs.readFileSync(profile+'/DevToolsActivePort','utf8').split('\n'),ws=new WebSocket(`ws://127.0.0.1:${port}${at}`);await new Promise((r,n)=>{ws.onopen=r;ws.onerror=n});ws.send('{"id":1,"method":"Browser.close"}');await Promise.race([new Promise(r=>chrome.once('exit',r)),wait(4000)])}catch{}
  if(chrome?.exitCode===null)chrome.kill();free();await wait(300);fs.rmSync(profile+'/DevToolsActivePort',{force:true})
 }
}

// ---------------------------------------------------------------- all of it
const developing=[];for(const key of wanted.length?wanted:KEYS){
 const sel=KEYS.indexOf(key),t0=performance.now(),all=(opt['look-old']?gather:model)(sel),view=camera(sel),where=tiles(all,view),shape=pack(all),counts=shape.map(a=>a.length/4),bin=Buffer.concat(shape.map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength))),file=`${KEEP}/${key}.`
 console.log(key,counts[1]/3,'triangles,',Math.round(performance.now()-t0)+' ms to prepare')
 // With --more, what earlier runs gathered of the same shape and size counts too.
 let sums,done={W,H,passes:0,slices:0};if(opt.more&&fs.existsSync(file+'json')){done=JSON.parse(fs.readFileSync(file+'json'));if(done.W!==W)throw Error('--more needs the same --size');sums=[0,1,2,3,4,5].map(k=>new Float32Array(new Uint8Array(fs.readFileSync(file+k)).buffer))}
 for(let i=0;i<+(opt.slices||1);i++){
  const r=await expose({W,H,counts,lamps:lights(sel),view,tiles:where,plates:[plates[sel],plates[sel]],passes:+(opt.passes||1e4),time:+(opt.time||40),seed:++done.slices,tile:+(opt.tile||128),sky:+(opt.sky||1)},bin);done.passes+=r.passes
  console.log(' slice',done.slices+',',r.passes,'passes in',r.seconds.toFixed(1)+' s, slowest tile',Math.round(r.slow)+' ms',r.wrong||'',i?'':r.gpu);if(!sums)sums=r.parts;else r.parts.forEach((p,k)=>{const s=sums[k];for(let j=0;j<s.length;j++)s[j]+=p[j]})
 }
 sums.forEach((s,k)=>fs.writeFileSync(file+k,Buffer.from(s.buffer)));fs.writeFileSync(file+'json',JSON.stringify({...done,exposure:EXPOSURE[sel]}))
 developing.push(new Promise(r=>spawn('python',[ROOT+'/photo/garage-develop.py',KEEP,key,opt.out||DOCS,opt['look-old']?'':'Photo'],{stdio:'inherit'}).on('exit',r)))
}
if((await Promise.all(developing)).some(c=>c))process.exitCode=1
fs.rmSync(path.resolve(KEEP,'chrome'),{recursive:true,force:true})
