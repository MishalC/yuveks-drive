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

// ---- The people made from Rocketbox, read from the packed file the way the game reads it.
const {unzip,unpack,LINE,START}=await import('./photo/crowd.js'),{cast,SKIN,FACES}=await import('./photo/crowd-cast.js')
const sizes=['crowd.bin','crowd.webp','crowd-n.jpg'].map(f=>fs.statSync('docs/photo/'+f).size);assert.ok(sizes.reduce((a,b)=>a+b)<3e6,'the people are over 3 MB')
const made=await unpack(await unzip(new Response(fs.readFileSync('docs/photo/crowd.bin')))),{data}=made.points,{data:poses,width:W}=made.poses,signed=v=>v>32767?v-65536:v
const light=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)
for(const c of SKIN){const [r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));assert.ok(light(c)<.085&&light(c)>.015&&r>g&&g>b,'skin '+c)}
// Every outfit, head and thing is there at all three distances, and everybody gets one that fits their body.
for(const level of made.parts){for(const b in FACES){assert.ok(level['body '+b]?.[1]>60,b);for(const h of FACES[b]){assert.ok(level['head '+h]?.[1]>30,h);assert.equal(made.heads[h],made.who[b],b+' '+h)}}for(const t of made.info.things)assert.ok(level['thing '+t]?.[1]>10,t)}
const outfits={},tones={},seen=new Set(SKIN.map(h=>parseInt(h.slice(1),16)))
for(let k=1;k<6000;k++)for(const mode of ['walk','stand','talk','wait','sit','cross']){
 const p={key:Math.imul(k,2654435761)>>>0,mode,turn:k%3,wall:k%2===0,speed:1.3},c=cast(p,undefined,made);assert.deepEqual(cast({...p},undefined,made),c);assert.ok(seen.has(c.tones[0])&&c.tones.every(Number.isInteger),'colours');assert.ok(c.who!=='child','a child without a grown-up')
 assert.ok(made.takes[c.who][c.walk]?.far>0&&made.takes[c.who][c.rest],c.who+' '+c.walk+' '+c.rest);assert.ok(c.tall>.8&&c.tall<1.05&&c.code<8192);assert.ok(p.speed>.6&&p.speed<1.6,'speed '+p.speed);if(mode==='walk'){outfits[c.body]=(outfits[c.body]||0)+1;tones[c.tones[0]]=(tones[c.tones[0]]||0)+1}
}
console.log('outfits',JSON.stringify(outfits),'skins',Object.keys(tones).length)
for(const kind of ['schoolboy','schoolgirl'])assert.equal(cast({key:77,mode:'wait',kind},undefined,made).body,kind)
// Feet: nobody sinks or floats, and the standing foot stays put while the body passes over it.
function place(vertex,row){ // where one packed point is in one frame
 const o=vertex*8,P=[signed(data[o]&65535),signed(data[o]>>>16),signed(data[o+1]&65535)].map(v=>v/8192),out=[0,0,0]
 for(let i=0;i<4;i++){const b=data[o+4]>>>i*8&255,w=(data[o+5]>>>i*8&255)/255;if(w)for(let c=0;c<3;c++){const q=(row*W+b*3+c)*4;out[c]+=w*(poses[q]*P[0]+poses[q+1]*P[1]+poses[q+2]*P[2]+poses[q+3])}}
 return out
}
let low=9,high=-9,slide=0
for(const level of [0,1,2])for(const b in FACES){
 const who=made.who[b],[from,n]=made.parts[level]['body '+b],points=[];for(let i=0;i<n;i++)points.push(from*START+i)
 for(const [name,t] of Object.entries(made.takes[who])){if(name==='sit')continue;if(t.far&&['saree','osariya','sarong','dress'].includes(b)!==['short','shade'].includes(name))continue
  for(let f=0;f<=t.n;f+=t.far?1:7){let y=9;for(const v of points)y=min(y,place(v,t.row+f)[1]);low=min(low,y);high=max(high,y);assert.ok(y>-.013&&y<(level<2?.02:.03),`${b} ${name} level ${level} frame ${f}: lowest point at ${y.toFixed(3)} m`)}
 }
}
for(const who in made.takes)for(const [name,t] of Object.entries(made.takes[who])){ // bones 17 and 21 are the toes
 const toe=(b,f)=>{const r=made.info.rest[who][b];return [0,1,2].map(c=>{const q=((t.row+f)*W+b*3+c)*4;return poses[q]*r[0]+poses[q+1]*r[1]+poses[q+2]*r[2]+poses[q+3]})}
 if(t.far)for(let f=0;f<t.n;f++){const m=[17,21].map(b=>{const a=toe(b,f),c=toe(b,f+1);return [max(a[1],c[1])-made.info.rest[who][b][1],Math.abs(c[2]-a[2]+t.far/t.n)]}).sort((a,b)=>a[0]-b[0])[0];if(m[0]<.004)slide=max(slide,m[1]);if(m[0]<.004)assert.ok(m[1]<.03,`${who} ${name} frame ${f}: the standing foot slides ${(m[1]*1e3).toFixed(0)} mm`)}
}
console.log('people file',sizes.map(v=>Math.round(v/1024)+' KB').join(' '),'lowest points',low.toFixed(3),'to',high.toFixed(3),'m, standing foot moves at most',(slide*1e3).toFixed(0),'mm a frame')
// The same in the street: a person of any size moves on by p.step, and the standing foot has to stay where it is.
{const {stride}=await import('./photo/crowd-cast.js');let worst=0,quick=0
 for(let k=1;k<1500;k++)for(const mode of ['walk','cross']){
  const p={key:Math.imul(k,2654435761)>>>0,mode,speed:1.3},c=cast(p,undefined,made),t=made.takes[c.who][c.walk],on=stride(t,c)/t.n;if(mode==='cross')quick=max(quick,2*1.6/stride(t,c))
  for(let f=0;f<t.n;f++){const m=[17,21].map(b=>{const r=made.info.rest[c.who][b],at=(f,a)=>{const q=((t.row+f)*W+b*3+a)*4;return poses[q]*r[0]+poses[q+1]*r[1]+poses[q+2]*r[2]+poses[q+3]};return [max(at(f,1),at(f+1,1))-r[1],Math.abs((at(f+1,2)-at(f,2))*c.tall*c.wide+on)]}).sort((a,b)=>a[0]-b[0])[0];if(m[0]<.002)worst=max(worst,m[1])}
 }
 assert.ok(worst<.006,'the standing foot slides '+(worst*1e3).toFixed(0)+' mm a frame in the street');assert.ok(quick<3.1,'somebody crosses at '+quick.toFixed(1)+' steps a second');console.log('in the street the standing foot moves at most',(worst*1e3).toFixed(1),'mm a frame; quickest crossing',quick.toFixed(1),'steps a second')}
// Children from school are never alone: each has a grown-up or another child within two metres.
{const places=createPlaces({near:()=>({best:5}),starts:[['Nugegoda',0,0]]});let kids=0
 for(let g=0;g<40;g++){places.plan({x:g*400,z:0,yaw:0,cells:null,roads:Array.from({length:60},(_,i)=>({id:g*100+i,i:0,w:12,d:40,x:g*400+i*40-1200,z:0,u:g*400+i*40-1160,v:0,a:PI/2}))});const l=places.list;for(const p of l)if(p.kind){kids++;assert.ok(l.some(o=>o!==p&&hypot(o.x-p.x,o.z-p.z)<2),'a child alone')}}
 assert.ok(kids>5,'no school children');console.log('school children',kids)}
