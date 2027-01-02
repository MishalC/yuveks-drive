// The two-player race: the track on the real map, driving, bumping, the countdown, who wins, and which controller drives whom.
import fs from 'node:fs';import assert from 'node:assert/strict';import RBush from 'rbush'
import {at,locate,LINE,LENGTH,WIDE,ROLL,GATE} from './race/track.js'
import {createCar,bump,overlap} from './race/car.js'
import {createRules,clock,closely,gapText,metres,COUNT} from './race/rules.js'
import {nearAt,floorOf,margin} from './photo/levels.js'
import {SIZES} from './photo/barriers.js'
const {hypot,sin,cos,abs,PI}=Math,dt=1/120,LIMITS=[[32,5.8,.218],[25,4.7,.279],[36,7,.32],[18,4.6,.29]]

// ---- The track is Marine Drive as the map has it, and nothing on the map stands on it.
globalThis.self={};let answer
globalThis.fetch=async(path,opt)=>{const b=fs.readFileSync('docs/'+path);if(!opt)return new Response(b);const [u,v]=opt.headers.Range.slice(6).split('-').map(Number);return new Response(b.subarray(u,v+1),{status:206})}
self.postMessage=v=>answer=v;await import('./stream.js')
const atlas=JSON.parse(fs.readFileSync('docs/atlas.json')),items=new Map();let first=true
for(let s=-60;s<=LENGTH+ROLL;s+=150){const p=at(s);await self.onmessage({data:{cx:Math.floor(p.x/160),cz:Math.floor(p.z/160),keep:[...items.keys()],keys:first?atlas.keys:null,full:true}});assert(!answer.error,answer.error);first=false;for(const c of answer.cells)items.set(c.key,c.items)}
const all=[...items.values()].flat(),roads=all.filter(t=>t.k==='r'),index=new RBush();index.load(roads.map(t=>{const r=10;return {minX:Math.min(t.x,t.u)-r,maxX:Math.max(t.x,t.u)+r,minY:Math.min(t.z,t.v)-r,maxY:Math.max(t.z,t.v)+r,t}}))
const around=(x,z,r=4)=>index.search({minX:x-r,minY:z-r,maxX:x+r,maxY:z+r}),street={level:(x,z,y)=>nearAt(around(x,z),x,z,y),floor:(x,z)=>floorOf(around(x,z),x,z),lines:()=>[]}
{
 const [,u,w,a]=atlas.starts.find(q=>q[0]==='Marine Drive'),p=at(GATE);assert(hypot(p.x-u,p.z-w)<.1,'the start banner is at the Marine Drive start');assert(abs(Math.atan2(sin(p.yaw-a),cos(p.yaw-a)))<.01,'and looks the same way')
 const ends=new Set(roads.filter(t=>t.n==='Marine Drive').flatMap(t=>[t.x+','+t.z,t.u+','+t.v]));for(const [x,z] of LINE)assert(ends.has(x+','+z),`no Marine Drive point at ${x}, ${z}`)
 for(let s=-20;s<=LENGTH+ROLL-5;s++){
  const m=at(s),q=locate(m.x,m.z);assert(abs(q.s-s)<.3&&abs(q.o)<.3,'locate finds its own points')
  for(const o of [-6.5,-2.2,0,2.2,6.5]){const c=at(s,o),e=street.level(c.x,c.z,0);assert(e.R&&e.best<margin(e.R,c.x,c.z)+.35,`off the road at ${s} m, ${o}`);assert(!e.wall,`a wall at ${s} m`);assert.equal(e.y,0,'the road is flat')}
  for(const t of roads)if(t.n==='Marine Drive'&&hypot((t.x+t.u)/2-m.x,(t.z+t.v)/2-m.z)<3){assert.equal(t.w,WIDE);assert.notEqual(t.one,'yes','one-way piece')}
 }
 // No building reaches onto the road. The map loader sets them back; a sliver of a few centimetres it leaves to photo/buildings.js.
 for(const q of all)if(q.k==='b')for(const [x,z] of q.p){const t=locate(x,z);if(t.s>-20&&t.s<LENGTH+150)assert(t.d>WIDE/2-.3,`a building corner on the road at ${t.s.toFixed()} m, ${t.d.toFixed(1)} m from the middle`)}
}
// ---- Every vehicle can drive it from start to finish on its own, without hitting anything, and nobody can leave the road.
const steerAlong=(c,lane=0,ahead=10)=>{const q=locate(c.x,c.z),t=at(q.s+ahead+abs(c.v)*.35,lane),want=Math.atan2(c.x-t.x,c.z-t.z),off=Math.atan2(sin(want-c.yaw),cos(want-c.yaw));return Math.max(-1,Math.min(1,off*3))}
const times=[]
for(const sel of [0,1,2,3]){
 let hits=0;const c=createCar({sel,limits:LIMITS[sel],world:street,hit:()=>hits++}),p=at(-SIZES[sel][1]-.5,-2.2);c.put(p.x,p.z,p.yaw);let n=0
 while(locate(c.x,c.z).s<LENGTH&&++n<120*200){c.step(dt,{gas:1,steer:steerAlong(c,-2.2)});c.trail(dt);assert(locate(c.x,c.z).d<7.4)}
 assert(n<120*200,'vehicle '+sel+' arrives');assert.equal(hits,0);times.push(n*dt)
}
console.log('track clear, driven alone in',times.map(clock).join(', '))

// ---- Same feel: one step of the race equals the sums in main.js.
{
 const {drive,powertrain}=await import('./drive.js'),c=createCar({sel:0,limits:LIMITS[0],world:{level:()=>({R:{w:15,d:1,x:0,z:0,u:0,v:1},best:-5,y:0}),floor:()=>0,lines:()=>[]}});c.put(0,0,0);let p=powertrain(),v=0,turn=0,yaw=0,x=0,z=0
 for(let i=0;i<1200;i++){const gas=i<800?1:0,brake=i>=1000?1:0,steer=i>300&&i<600?.7:0,hand=i>620&&i<700,o=drive(p,dt,v,turn,gas,brake,steer,hand,...LIMITS[0],0);v=o.v;turn=o.turn;yaw+=o.rate*dt;x-=sin(yaw-p.slip)*v*dt;z-=cos(yaw-p.slip)*v*dt;c.step(dt,{gas,brake,steer,hand})}
 assert(hypot(c.x-x,c.z-z)<1e-6&&abs(c.v-v)<1e-9,'drives like the normal game')
}
// ---- Bumping. A straight road along z, 15 m wide, with a railing at x = 5.
const flat=(lines=[])=>({level:(x,z)=>({best:abs(x)-7.5,R:{w:15,d:1000,x:0,z:500,u:0,v:-500},X:0,Z:z,y:0}),floor:()=>0,lines:()=>lines}),rail=[{x:5,z:500,u:5,v:-500,half:.04,y:0}]
const pair=(i,j,world)=>[i,j].map(sel=>createCar({sel,limits:LIMITS[sel],world}))
let worst=0,contact=0
for(const i of [0,1,2,3])for(const j of [0,1,2,3])for(const lines of [[],rail])for(const angle of [0,.25,.6,1.2,PI]){
 const w=flat(lines),[a,b]=pair(i,j,w),edge=lines.length?5-.04-a.size[0]:7.5+.52;b.put(edge-.05,0,0);a.put(edge-4,6,-.2)
 for(let n=0;n<120*5;n++){
  // a keeps pushing b towards the railing or the kerb.
  const want=Math.atan2(a.x-b.x-.3,a.z-b.z),off=Math.atan2(sin(want-a.yaw),cos(want-a.yaw));a.step(dt,{gas:1,steer:Math.max(-1,Math.min(1,off*3))});b.step(dt,{gas:n%240<120?.3:0,steer:n<5?angle*.1:0})
  if(bump(a,b))contact++;a.trail(dt);b.trail(dt)
  for(const c of [a,b]){
   assert(abs(c.x)<7.5+.52+.01,`vehicle ${c.sel} pushed over the kerb: ${c.x.toFixed(2)}`)
   if(lines.length)for(const o of [c.size[1]-c.size[0],0,c.size[0]-c.size[1]]){const x=c.x-sin(c.yaw)*o;assert(x<5,`vehicle ${c.sel} pushed through the railing: ${x.toFixed(2)}`)}
  }
  worst=Math.max(worst,overlap(a,b)?.deep||0)
 }
}
assert(contact>2000,'they really touched');assert(worst<.45,'they stay out of each other, worst '+worst.toFixed(2))
{ // A hit from behind hands speed on, and the heavier one keeps more of its own.
 const [a,b]=pair(0,3,flat());a.put(0,10,0);b.put(0,0,0);a.v=20;let before=0;for(let n=0;n<120&&!before;n++){a.step(dt);b.step(dt);if(bump(a,b))before=b.v}assert(before>8&&a.v<18&&a.v>0&&a.v<b.v+.1,`${a.v} and ${b.v} after a hit`)
 const [c,d]=pair(0,0,flat());c.put(0,0,0);d.put(0,0,0);assert(overlap(c,d));for(let n=0;n<30;n++)bump(c,d);assert(!overlap(c,d),'two on one spot come apart')
}
// ---- The countdown holds both, the finish is measured between two steps, and the right one wins.
{
 const g=createRules(100);g.start([0,0]);let n=0;while(g.held){g.tick(dt,[0,0]);n++}assert(abs(n*dt-COUNT)<.02);assert.equal(g.time,0);assert.equal(g.place(0),1);assert.equal(g.place(1),2)
 let a=0,b=0;while(g.state==='go'){a+=20*dt;b+=(a<50?25:12)*dt;g.tick(dt,[a,b]);if(a>1&&a<50)assert.equal(g.place(1),1)}
 const r=g.result();assert.equal(r.winner,0);assert(abs(r.times[0]-5)<1e-6,'100 m at 20 m/s take 5 s');assert(abs(r.gap-(2.5+37.5/12-5))<1e-6);assert.equal(g.place(0),1);assert.equal(g.place(1),2)
 g.start();while(g.held)g.tick(dt,[0,0]);for(let i=0;i<700;i++)g.tick(dt,[i*.1,i*.2]);assert.equal(g.state,'go');assert.equal(g.place(1),1);g.stop();assert.equal(g.result().winner,1);assert.equal(g.result().gap,null)
 g.start();while(g.held)g.tick(dt,[0,0]);g.tick(dt,[0,0]);g.tick(dt,[200,200]);assert.equal(g.result().winner,-1)
}
assert.equal(clock(96.84),'1:36.8');assert.equal(clock(59.96),'0:59.9');assert.equal(clock(0),'0:00.0');assert.equal(closely(83.519),'1:23.51');assert.equal(gapText(.04),'0.04');assert.equal(gapText(2.44),'2.4');assert.equal(metres(1140),'1.1 km');assert.equal(metres(214),'210 m');assert.equal(metres(-3),'0 m')
console.log('race fine: closest overlap',worst.toFixed(2)+' m,',contact,'steps in contact')
// ---- Two controllers and two halves of the keyboard: everyone drives their own vehicle.
{
 const heard={},rumble=[[],[]],pad=(index,id='DualSense')=>({index,id,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false})),vibrationActuator:{playEffect:(t,e)=>rumble[index]?.push(e)}}),pads=[pad(0),pad(1)]
 globalThis.addEventListener=(k,f)=>(heard[k]??=[]).push(f);globalThis.window={addEventListener(){}};globalThis.document={hasFocus:()=>true,hidden:false};Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>pads},configurable:true})
 const key=(code,up)=>heard[up?'keyup':'keydown'].forEach(f=>f({code,preventDefault(){}})),{createInput}=await import('./race/input.js')
 let waiting=true;const calls=[],input=createInput({paused:()=>waiting,back:i=>calls.push('back'+i),camera:i=>calls.push('camera'+i)}),tap=(i,b)=>{pads[i].buttons[b]={value:1,pressed:true};const e=input.events();pads[i].buttons[b]={value:0,pressed:false};input.events();return e}
 input.events() // what is held when the page opens does not count
 let [e]=tap(1,0);assert.deepEqual([e.from,e.key,e.player],['pad1','ok',-1]);assert.equal(input.sit(e.from),0,'the first controller is player 1');assert.equal(input.sit('pad1'),-1,'and sits only once');[e]=tap(0,0);assert.equal(input.sit(e.from),1);assert.equal(input.sit('keys0'),-1,'no seat left')
 waiting=false;pads[1].buttons[7].value=1;pads[0].axes[0]=-1;pads[0].buttons[6].value=.52;input.read()
 assert.equal(input.drive(0).gas,1);assert(input.drive(0).steer===0);assert(input.drive(1).gas===0);assert.equal(input.drive(1).steer,1);assert(abs(input.drive(1).brake-.5)<1e-8)
 pads[1].buttons[2].pressed=true;pads[0].buttons[3].pressed=true;input.read();input.read();assert.deepEqual(calls.sort(),['back0','camera1'],'Square puts back, Triangle changes the camera, each for its own player')
 pads[1].buttons[2].pressed=pads[0].buttons[3].pressed=false
 // A bump is felt in both hands, rough ground only by the one who drives on it.
 input.pads[0].hit(13);input.pads[0].feedback(1000,.5,false,false,{v:10});input.pads[1].feedback(1000,.5,false,false,{v:10});assert.equal(rumble[1].length,1,'player 1 holds controller 1');assert.equal(rumble[1][0].strongMagnitude,1);assert(!rumble[0].length||rumble[0][0].strongMagnitude<.3)
 // One drops out and comes back, also under another number.
 assert.equal(input.missing(),-1);pads[0].connected=false;assert.equal(input.missing(),1);pads[0].connected=true;assert.equal(input.missing(),-1)
 const gone=pads[0];pads[0]=null;assert.equal(input.missing(),1);pads[2]=Object.assign(pad(2));assert.equal(input.missing(),-1);assert.equal(input.seats[1].index,2);pads[0]=null
 input.leave(0);input.leave(1)
 // A browser shows a controller only when its first button goes down. That press joins.
 {const late=pad(3);late.buttons[0]={value:1,pressed:true};pads[3]=late;const [e]=input.events();assert.deepEqual([e?.from,e?.key],['pad3','ok'],'the first press counts');late.buttons[0]={value:0,pressed:false};input.events();pads[3]=null}
 // The keyboard: W A S D is always player 1, the arrows always player 2, and a controller makes room.
 assert.equal(input.sit('pad1'),0);assert.equal(input.sit('keys0'),0);assert.equal(input.seats[1].from,'pad1','the controller moved to player 2');input.leave(1);assert.equal(input.sit('keys1'),1)
 key('KeyW');key('KeyA');key('ArrowDown');key('ArrowRight');key('ShiftRight');let a=input.drive(0),b=input.drive(1);assert.deepEqual([a.gas,a.brake,a.steer,a.hand],[1,0,1,false]);assert.deepEqual([b.gas,b.brake,b.steer,b.hand],[0,1,-1,true]);key('KeyW',true);assert.equal(input.drive(0).gas,0)
 calls.length=0;key('KeyR');key('Backspace');key('Slash');key('KeyC');assert.deepEqual(calls,['back0','back1','camera1','camera0'])
 input.events();key('Enter');key('Escape');assert.deepEqual(input.events().map(e=>[e.key,e.player]),[['ok',1],['escape',-1]])
}
// ---- The page is the normal page with one switch. If this fails, run npm run build.
{const {page}=await import('./race/page.mjs');assert.equal(fs.readFileSync('docs/race.html','utf8'),page(fs.readFileSync('docs/index.html','utf8')),'docs/race.html is not up to date')}
console.log('two controllers, two keyboards and the page are fine')
