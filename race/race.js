// Two players, one street, two halves of the screen. main.js builds the street and hands it over here; see run().
import * as T from 'three'
import {fixedClock} from '../motion.js'
import {createOrbit,place,ease,wrap} from '../orbit.js'
import {ownVehicle} from '../photo/own-cars.js'
import {createEngine} from '../engine.js'
import {at,locate,LENGTH,GATE} from './track.js'
import {createCar,bump} from './car.js'
import {createRules,LOST} from './rules.js'
import {createInput} from './input.js'
import {createScreens} from './screens.js'
import {createGate} from './banner.js'
import {thin} from './thin.js'
import {createEye,gather,raceRig,between} from './eyes.js'
const {sin,cos,abs,min,max,hypot,floor}=Math,PI=Math.PI
// Another paint for player 2 when both pick the same vehicle: name, colour, and how to tint the picture on the choosing screen.
// Black cannot be tinted, so the silver Kia has a picture of its own.
const SECOND=[['Silver','#a9afb4','','kiaSilverFront.webp'],['Sky blue','#2579b8','hue-rotate(205deg) saturate(.9)'],['Signal red','#c4201d','hue-rotate(150deg) saturate(1.2)'],['Leaf green','#1d7a42','hue-rotate(140deg) saturate(.8)']]
const SIDE=2.3 // metres from the middle of the road at the start
const WAIT=90 // seconds the slower one still has after the first has arrived

export function createDuel({choices,shown,ready,start}){
 window.onkeydown=null
 const sel=[0,3],set=[false,false],paint=(i,sel)=>i&&sel[0]===sel[1]?SECOND[sel[1]]:[choices[sel[i]][3],choices[sel[i]][4],'']
 let phase='join',world=null,cars=null,cells=null,asked=null,worldReady,halted=false,audio=null,muted=true
 const built=new Promise(r=>worldReady=r),rules=createRules(LENGTH)
 const input=createInput({paused:()=>phase!=='race'||halted||rules.held,back:i=>putBack(i),camera:(i,turn)=>swing(i,turn)})
 const names=()=>input.seats.map(s=>!s?'':s.kind==='keys'?'keyboard':'controller '+(s.index+1))
 const ui=createScreens({choices,shown,paint,act:{pick:(i,n)=>{if(phase==='choose'&&!set[i]){sel[i]=n;ui.choose(sel,set)}},ready:i=>mark(i),feel:async()=>{try{ui.feel(true,await input.feel())}catch{}}}})
 const go=name=>{phase=name;ui.show(name==='race'?'hud':name)}
 const joining=()=>{go('join');ui.join(input.seats,names());ui.feel(input.canFeel)}
 const choosing=()=>{set[0]=set[1]=false;go('choose');ui.choose(sel,set)}
 function mark(i){if(phase!=='choose')return;set[i]=!set[i];ui.choose(sel,set);if(set[0]&&set[1])setTimeout(()=>{if(phase==='choose'&&set[0]&&set[1])begin()},450)}
 const home=()=>{location.href='../new/'}

 // ---- What the buttons do outside the race.
 let sat=0,ended=-1e9
 function press({from,key,player}){
  if(phase==='join'){
   if(key==='ok'&&player<0&&input.sit(from)>=0){ui.join(input.seats,names());if(input.seats[0]&&input.seats[1]){const now=++sat;setTimeout(()=>{if(phase==='join'&&now===sat&&input.seats[0]&&input.seats[1])choosing()},900)}}
   if((key==='back'||key==='escape')&&player>=0){sat++;input.leave(player);ui.join(input.seats,names())}
   return
  }
  if(phase==='choose'){
   if(key==='escape')return joining()
   if(player<0)return
   if(key==='ok'&&!set[player])mark(player)
   if(key==='back'){if(set[player])mark(player);else{input.leave(player);joining()}}
   if(!set[player]&&(key==='left'||key==='right')){sel[player]=(sel[player]+(key==='left'?3:1))%4;ui.choose(sel,set)}
   return
  }
  const menu=ui.menu();if(!menu){if(key==='escape'&&phase==='race')pause();return}
  if(key==='left'||key==='up')menu.move(-1);if(key==='right'||key==='down')menu.move(1);if(key==='ok'&&performance.now()-ended>900)menu.press() // X was the handbrake a moment ago
  if((key==='escape'||key==='back')&&phase==='race'&&lost<0)resume()
 }

 // A controller that is switched off before the race gives its seat back.
 function left(){if(phase!=='join'&&phase!=='choose')return;const i=input.missing();if(i>=0){input.leave(i);joining()}}

 // ---- Pause, and a controller that drops out.
 let lost=-1
 const halt=()=>{halted=true;input.quiet();audio?.forEach(a=>a.enable(false))}
 function resume(){ui.go();halted=false;lost=-1;world.restart();if(!muted)audio?.forEach(a=>a.enable(true))}
 const options=()=>[['Race again',()=>{ui.go();begin()}],['Change vehicles',()=>{ui.go();halted=false;choosing()}],['Back to the game',home]]
 function pause(){if(phase!=='race'||halted)return;halt();ui.stop('Paused',muted?'M turns the engine sound on.':'M turns the engine sound off.',[['Go on',resume],...options()])}
 function watchPads(){
  const i=input.missing()
  if(i>=0&&lost<0){if(!halted)halt();lost=i;ui.stop(`Player ${i+1}: controller lost`,`Turn the controller on again or plug it in.<br>The race goes on by itself when it is back.`,[['Wait',()=>{}],[`Player ${i+1} uses the keyboard`,()=>{input.leave(i);input.sit('keys'+i)}],['Back to the game',home]],i)}
  else if(i<0&&lost>=0)resume()
 }
 function sound(){audio??=[createEngine(new AudioContext()),createEngine(new AudioContext())];muted=!muted;audio.forEach(a=>a.enable(!muted&&!halted))}
 addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyM'&&phase==='race')sound();if(e.code==='KeyF')world?.stats()})
 addEventListener('blur',()=>{if(phase==='race'&&!halted&&!rules.done.every(t=>t!==null))pause()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})

 // ---- From "both ready" to the countdown.
 async function begin(){
  go('wait');ui.wait(world?'Setting up the start':'Building Marine Drive');halted=true;input.quiet()
  try{await built;await world.grid();rules.start(world.far());halted=false;lost=-1;go('race');world.restart()}
  catch(e){console.error(e);ui.wait('That did not work: '+e.message)}
 }
 const putBack=i=>{if(phase==='race'&&!halted&&!rules.held&&rules.done[i]===null)world?.back(i)},swing=(i,turn)=>world?.camera(i,turn)

 const duel={
  // ---- Streaming. Both vehicles need the street around them, wherever they are.
  cell(i,j){ // which cell to load around next
   if(!cars)return asked=[i,j]
   for(const c of cars){const a=floor(c.x/160),b=floor(c.z/160);if(c.cell?.[0]!==a||c.cell[1]!==b||!cells.has(a+':'+b)){c.cell=[a,b];return asked=c.cell}}
   return asked
  },
  gone:a=>!(cars?cars.map(c=>[floor(c.x/160),floor(c.z/160)]):[[floor(at(0).x/160),floor(at(0).z/160)]]).some(([i,j])=>abs(a.i-i)<3&&abs(a.j-j)<3),
  run(w){if(!w.look)throw Error('this browser cannot draw it. Try Chrome or Edge.');cells=w.cells;world=createWorld(w);return world.prepare().then(worldReady)}
 }

 function createWorld(w){
  const {r,s,cam,look,surf,city,env,level,around,wallAt,pump,clock:sea}=w,eyes=[createEye(),createEye()]
  const ground=(x,z)=>{let y=1e6;for(const {t} of around(x,z))if(t.h0!==undefined)y=min(y,t.h0);return y<1e6?y:0}
  const street={level:(x,z,y)=>level(x,z,y),floor:ground,lines:(x,z,reach)=>city.roads?.strips(x,z,reach)||[]}
  const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false}),stock=new Map(),models=[null,null],orbits=[createOrbit(),createOrbit()],arms=[{room:20,hold:0},{room:20,hold:0}],wide=[false,false]
  const bar=()=>Math.round(min(innerWidth/1920,innerHeight/1080)*36)
  look.split(bar());look.setScale(.9,.8) // never softer than four fifths: both halves stay crisp, and the laptop it was made on holds over 50 frames a second
  const fit=()=>{w.resize();for(const e of eyes){e.cam.aspect=innerWidth/((innerHeight-bar())/2);e.cam.updateProjectionMatrix()}}
  onresize=()=>{look.split(bar());fit()};fit();env.eyes=eyes;city.plants.nearer(.8,270)

  // ---- A vehicle as it is drawn. Kept, so changing back and forth costs nothing.
  async function model(n,paint){
   const key=n+paint;if(stock.has(key))return stock.get(key)
   const o=new T.Group(),chassis=new T.Group(),axles=new T.Group(),blot=new T.Mesh(new T.PlaneGeometry(1,1),shade);blot.rotation.x=-PI/2;o.add(chassis,axles,blot)
   const work={own(){throw Error('the vehicle could not be loaded')}};await ownVehicle(work,surf,n,paint,chassis,axles)
   const b=new T.Box3().setFromObject(chassis).union(new T.Box3().setFromObject(axles)).expandByScalar(.06),skins=[...chassis.children,...axles.children].filter(a=>!a.castShadow&&a.geometry.index).map(a=>[a,a.geometry,thin(a.geometry,.09)]),m={o,chassis,axles,ride:work.ride,body:{object:chassis,min:b.min,max:b.max},far:false,
    // Seen from the other half it is small, so it is drawn with a fifth of its triangles there.
    distant(v){if(v!==m.far){m.far=v;for(const [a,near,away] of skins)a.geometry=v?away:near}}};stock.set(key,m);return m
  }
  const feel=i=>v=>input.seats[i]?.kind==='pad'&&input.pads[i].hit(v)
  const far=()=>cars.map(c=>locate(c.x,c.z).s+c.size[1])
  const turn=()=>new Promise(requestAnimationFrame)
  async function load(){while(w.left()){const until=performance.now()+12;do pump();while(w.left()&&performance.now()<until);await turn()}}
  // After a jump back to the start the street there has to arrive and be built again. Nobody watches, so it may take all the time there is.
  async function settle(){
   for(let quiet=0;quiet<10;){const until=performance.now()+24;let busy;do{pump(eyes);busy=w.left()||city.buildings.busy||cars.some(c=>!cells.has(floor(c.x/160)+':'+floor(c.z/160)))}while(busy&&performance.now()<until);quiet=busy?0:quiet+1;await turn()}
   aimed(eyes[0]);for(let n=-1,same=0;same<25;){const until=performance.now()+24;do{city.furniture.frame(cells);const k=city.furniture.laid.size;same=k===n?same+1:0;n=k}while(same<25&&performance.now()<until);await turn()}
  }
  async function grid(){
   const made=[];for(const i of [0,1]){const m=await model(sel[i],paint(i,sel)[1]);made.push(m)}
   for(const m of models)if(m)s.remove(m.o);made.forEach((m,i)=>{models[i]=m;s.add(m.o)})
   cars=[0,1].map(i=>{const n=sel[i],c=createCar({sel:n,limits:choices[n].slice(5),world:street,hit:feel(i)}),p=at(-c.size[1]-.6,i?SIDE:-SIDE);c.put(p.x,p.z,p.yaw);orbits[i].reset();arms[i].room=20;return c})
   w.stand(cars[0].x,cars[0].z);look.movers=models.map(m=>m.o);pose(1,0)
   await settle();lists(true);for(const i of [0,1])look.reset(i);await look.warm();fit()
   // A few pictures behind the curtain: shapes, pictures and shadows reach the graphics chip before the count starts.
   for(let i=0;i<8;i++){pose(1,.016);lists(true);draw();await turn()}
  }
  async function prepare(){await document.fonts.load('40px Race').catch(()=>{});s.add(createGate('START',GATE,false),createGate('FINISH',LENGTH,true));await load();await look.warm()}

  // ---- One step of 1/120 second.
  let time=0
  function step(dt){
   time+=dt
   cars.forEach((c,i)=>{
    if(rules.held){c.keep();return}
    if(rules.done[i]!==null){const q=locate(c.x,c.z),t=at(q.s+14,i?SIDE:-SIDE),want=Math.atan2(c.x-t.x,c.z-t.z),off=Math.atan2(sin(want-c.yaw),cos(want-c.yaw));c.step(dt,{brake:c.v>1?.42:0,hand:c.v<=1,steer:max(-1,min(1,off*3))})} // rolls out on its own
    else c.step(dt,input.drive(i))
   })
   if(!rules.held)bump(...cars)
   for(const c of cars)c.trail(dt)
   rules.tick(dt,far())
  }
  const simulation=fixedClock(step)

  // ---- Where vehicles and cameras are between two steps.
  function pose(blend,dt){
   const mix=(a,b)=>a+(b-a)*blend
   cars.forEach((c,i)=>{
    const m=models[i],o=c.old,x=mix(o.x,c.x),z=mix(o.z,c.z),y=mix(o.y,c.y),heading=mix(o.follow,c.follow),u=c.suspension,q=input.drive(i),e=eyes[i]
    m.o.position.set(x,.014+y,z);m.o.rotation.set(c.lean,mix(o.yaw,c.yaw),0,'YXZ');m.chassis.rotation.set(u.pitch,0,u.bank,'YXZ');m.chassis.position.y=u.lift;m.axles.rotation.z=c.sel===2?u.bank:0
    if(dt)m.ride(m.o.position,c.v,rules.held||c.held>0||q.hand||(c.v>0||c.motor.hold>0)&&q.brake>.02)
    const orbit=orbits[i],rig=raceRig(u,wide[i],c.sel);if(q.lookX||q.lookY)orbit.turn(-q.lookX*2.6*dt,q.lookY*1.7*dt,0);orbit.settle(dt,abs(c.v)>1,!!(q.lookX||q.lookY))
    let shot=place(rig,0,x,z,heading,orbit);if(abs(orbit.yaw)>.08||abs(orbit.pitch)>.08){const room=wallAt(x,z,sin(shot.heading),cos(shot.heading),shot.distance+.8)-.8;shot=place(rig,0,x,z,heading,orbit,ease(arms[i],room<shot.distance?max(2.4,room):20,dt))}else arms[i].room=20
    if(abs(e.cam.fov-rig.fov)>.01){e.cam.fov=rig.fov;e.cam.updateProjectionMatrix()}
    e.cam.position.set(shot.px,shot.py+y,shot.pz);e.cam.lookAt(shot.tx,shot.ty+y,shot.tz);e.cam.rotateZ(u.bank*.05*cos(orbit.yaw));e.heading=shot.heading;e.look()
   })
  }
  const aimed=e=>{cam.position.copy(e.cam.position);cam.quaternion.copy(e.cam.quaternion);cam.fov=e.cam.fov;cam.aspect=e.cam.aspect;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
  // ---- What stands in the street, chosen once for both halves.
  let next=0,turned=[9,9]
  function lists(all){
   w.stand(cars[0].x,cars[0].z);pump(eyes);aimed(eyes[0])
   if(all||time>=next||eyes.some((e,i)=>abs(e.heading-turned[i])>.08)){gather(cells,eyes,cars);city.plants?.update(eyes[0].sight,city.furniture?.laid,eyes);city.ground?.update(eyes);next=time+.1;turned=eyes.map(e=>e.heading)}
   city.market?.frame(cells,cars[0].x,cars[0].z);city.furniture?.frame(cells)
  }
  let close=false
  function draw(){
   // Side by side, one shadow picture around both is enough. Further apart each has its own.
   const [a,b]=cars,d=hypot(a.x-b.x,a.z-b.z),off=abs(wrap(eyes[0].heading-eyes[1].heading));close=d<(close?27:22)&&off<(close?.45:.3)
   if(close)look.aim((a.x+b.x)/2,(a.z+b.z)/2,eyes[0].heading,0);else cars.forEach((c,i)=>look.aim(c.x,c.z,eyes[i].heading,i))
   eyes.forEach((e,i)=>{aimed(e);models[i].distant(false);models[1-i].distant(d>40);w.stand(e.x,e.z);city.buildings.eye.set(e.x,2,e.z);look.render(models[i].body,i,!!i&&close,models[1-i].body,between(cars[i],cars[1-i],e.x,e.z)?models[1-i].o:null)})
  }

  // ---- The loop.
  let last=0,frames=0,since=0,shownAt=0,spent=0,told=false,first=0,over=0
  const gaps=[]
  function hud(now){
   const way=far();cars.forEach((c,i)=>{
    const q=locate(c.x,c.z),t=rules.done[i],turn=cos(c.yaw-at(q.s).yaw),left=rules.left
    ui.race(i,{place:rules.held?'':rules.place(i),time:t??rules.time,far:LENGTH-way[i],done:t!==null,speed:Math.round(abs(c.v)*3.6),part:max(0,min(1,way[i]/LENGTH)),
     count:rules.state==='count'?Math.ceil(left):rules.state==='go'&&rules.time<.9?'Go':'',
     say:t!==null?(rules.place(i)===1?'You win':'Finished'):c.held>0?'Back on the road':q.d>14||turn<-.4&&c.v>3?input.seats[i]?.kind==='keys'?(i?'Wrong way · Backspace puts you back':'Wrong way · R puts you back'):'Wrong way · Square puts you back':''})
   })
  }
  function frame(now){
   requestAnimationFrame(frame)
   for(const e of input.events())press(e);left()
   if(phase!=='race'||document.hidden){last=now;return}
   watchPads();if(halted){last=now;return}
   const before=performance.now(),blend=simulation.advance(before);input.read()
   const dt=min(.1,max(0,(now-last)/1000));if(last&&now>last)gaps.push(now-last);last=now;sea.value=time
   cars.forEach((c,i)=>{if(input.seats[i]?.kind==='pad')input.pads[i].feedback(now,abs(c.v)/c.top,c.motor.delay>0,abs(c.motor.slip)>.09,{v:c.v,ground:c.bumps});if(audio&&!muted)audio[i].update(c.sel,c.v,c.top,c.motor,c.suspension.load,0)})
   pose(blend,dt);lists();draw()
   if(now-shownAt>95){shownAt=now;hud(now)}
   frames++;spent+=performance.now()-before
   if(now-since>=1000){const n=Math.round(frames*1000/(now-since));if(since&&!document.hidden)look.pace(n);if(told)ui.fps(`${n} FPS · ${(spent/frames).toFixed(1)} ms script · ${r.info.render.calls} draws · ${Math.round(r.info.render.triangles/1000)}k triangles · sharpness ${Math.round(look.scale*100)}%`);since=now;frames=0;spent=0}
   if(rules.state==='go'&&(rules.done[0]!==null)!==(rules.done[1]!==null)){first||=rules.time;if(rules.time-first>WAIT)rules.stop()}else if(rules.state==='go')first=0
   if(rules.state==='done'){over||=now;if(now-over>2600){over=0;finish()}}
  }
  function finish(){ended=performance.now();input.quiet();audio?.forEach(a=>a.enable(false));go('end');ui.end(rules.result(),sel,[['Race again',begin],['Change vehicles',choosing],['Back to the game',home]])}
  requestAnimationFrame(frame)
  return {prepare,grid,far,restart(){simulation.reset(performance.now());last=0;since=0;frames=0;spent=0;first=over=0;if(!muted)audio?.forEach(a=>a.enable(true))},
   back(i){const c=cars[i],o=cars[1-i],q=locate(c.x,c.z),s=max(-3,q.s);let side=q.o>0?SIDE:-SIDE;const clear=k=>{const p=at(s,k);return hypot(p.x-o.x,p.z-o.z)>5};if(!clear(side))side=-side;const p=at(s,side);c.put(p.x,p.z,p.yaw);c.held=LOST;orbits[i].reset();look.reset(i)},
   camera(i,turn){if(turn)orbits[i].recentre();else{wide[i]=!wide[i];orbits[i].reset()}},
   stats(){told=!told;if(!told)ui.fps('')},
   // For the measuring scripts.
   get state(){return {phase,cars,eyes,models,rules,gaps,look,r,input,time,halted}}}
 }

 joining()
 // Until the street stands, the join screen looks after its own buttons.
 const early=()=>{if(world)return;for(const e of input.events())press(e);left();requestAnimationFrame(early)};early()
 ready.then(()=>start(duel)).catch(e=>{console.error(e);go('wait');ui.wait('The street could not be loaded: '+e.message)})
 window.__race={get state(){return world?.state},sel,get phase(){return phase}}
}
