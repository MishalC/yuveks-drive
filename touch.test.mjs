import assert from 'node:assert/strict'
import {steering,pedal,createTouch} from './touch.js'
import {createOrbit,place,clearance,ease,wrap,LIMITS} from './orbit.js'
import {cameraRig,rideState} from './motion.js'
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} vs ${b}`)

// Stick: dead in the middle, smooth, full at the edge, left is positive.
assert.equal(steering(0,60),0);assert.equal(steering(6,60),0)
close(steering(-60,60),1);close(steering(600,60),-1);close(steering(-30,60),-steering(30,60))
for(let x=8,last=0;x<=60;x+=4){const s=-steering(x,60);assert(s>last&&s<=1);last=s}
assert(-steering(30,60)<.5)

// Pedal: gentle low down, full at the top, never more or less than the limits.
close(pedal(300,100,200),.3);close(pedal(100,100,200),1);close(pedal(-50,100,200),1);close(pedal(900,100,200),.3)
assert(pedal(180,100,200)>pedal(240,100,200))

// Three fingers at once, and no control stays stuck.
function element(box){
 const on={},names=new Set()
 return {offsetWidth:144,style:{setProperty(){}},classList:{add:n=>names.add(n),remove:n=>names.delete(n),toggle:(n,v)=>v?names.add(n):names.delete(n)},names,
  addEventListener:(t,f)=>(on[t]??=[]).push(f),setPointerCapture(){},getBoundingClientRect:()=>box,
  send(type,id,x=0,y=0,more){for(const f of on[type]||[])f({pointerId:id,clientX:x,clientY:y,button:0,preventDefault(){},...more})}}
}
const box=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height})
const el={view:element(box(0,0,1180,820)),zone:element(box(0,520,340,300)),ring:element(box(0,0,144,144)),knob:element(box(0,0,66,66)),gas:element(box(1060,620,94,176)),brake:element(box(960,668,86,128)),hand:element(box(880,730,66,66))}
const looked=[];let syncs=0
const t=createTouch({...el,changed:()=>syncs++,look:(x,y)=>looked.push([x,y])})
el.zone.send('pointerdown',1,120,680);assert.equal(t.steer,0)
el.gas.send('pointerdown',2,1100,625);el.view.send('pointerdown',3,600,300)
el.zone.send('pointermove',1,20,640);el.view.send('pointermove',3,640,280)
close(t.steer,1);close(t.gas,1);assert(t.looking);assert.deepEqual(looked.at(-1),[40,-20])
el.zone.send('pointerdown',4,200,700);el.zone.send('pointermove',4,300,700);close(t.steer,1)
el.gas.send('pointerup',2);assert.equal(t.gas,0);close(t.steer,1);assert(t.looking)
el.zone.send('pointercancel',1);assert.equal(t.steer,0);assert(t.looking)
el.view.send('lostpointercapture',3);assert(!t.looking)
el.brake.send('pointerdown',5,1000,700);el.hand.send('pointerdown',6,900,760);assert(t.brake>.3&&t.hand)
t.release();assert.deepEqual([t.steer,t.gas,t.brake,t.hand,t.looking],[0,0,0,false,false]);assert(!el.brake.names.has('held'))
el.brake.send('pointermove',5,1000,670);assert.equal(t.brake,0)
el.gas.send('pointerdown',7,1100,700,{pointerType:'mouse',button:2});assert.equal(t.gas,0)
assert(syncs>8)
el.zone.send('pointerdown',8,44,700);el.zone.send('pointermove',8,2,700);close(t.steer,1);t.release()

// Camera: nothing turned means exactly the usual picture, in every view.
const o=createOrbit()
for(const view of [0,1,2]){
 const rig=cameraRig(rideState(),view,0),h=.7,p=place(rig,view,10,20,h,o)
 close(p.px,10+rig.distance*Math.sin(h));close(p.pz,20+rig.distance*Math.cos(h));close(p.py,rig.height);close(p.ty,rig.aim)
 close(p.tx,10-8*Math.sin(h));close(p.tz,20-8*Math.cos(h))
}
// All the way round outside, stopping short of the ground and of going over the top.
o.turn(7,0,0);close(o.yaw,wrap(7));o.turn(0,9,0);close(o.pitch,LIMITS.out.down)
for(const view of [0,1])for(const pitch of [-9,-.3,0,.4,9]){
 o.reset();o.turn(2,pitch,view)
 const p=place(cameraRig(rideState(),view,1),view,0,0,0,o)
 assert(p.py>.7&&p.py<15,'height '+p.py);assert(Math.hypot(p.px,p.pz)>1,'never over the top')
}
// In the cockpit the eye stays put and the head stops.
o.reset();o.turn(9,9,2);close(o.yaw,LIMITS.cab.yaw);close(o.pitch,LIMITS.cab.down)
const cab=cameraRig(rideState(),2,0),a=place(cab,2,0,0,0,o),b=place(cab,2,0,0,0,createOrbit());close(a.px,b.px);close(a.pz,b.pz)
// Parked it stays. Driving on, it waits and then comes back behind.
o.reset();o.turn(2,.3,0);for(let i=0;i<600;i++)o.settle(1/60,false,false);close(o.yaw,2)
for(let i=0;i<60;i++)o.settle(1/60,true,false);close(o.yaw,2)
for(let i=0;i<30;i++)o.settle(1/60,true,false);assert(o.yaw<2&&o.yaw>0)
for(let i=0;i<300;i++)o.settle(1/60,true,false);assert.equal(o.yaw,0);assert.equal(o.pitch,0)
o.turn(1,0,0);for(let i=0;i<300;i++)o.settle(1/60,true,true);close(o.yaw,1)
assert(o.turned());o.recentre();assert(!o.turned());for(let i=0;i<120;i++)o.settle(1/60,false,false);assert.equal(o.yaw,0)
// Pulled in by a wall, the car stays in the picture: the downward angle to it is within half the lens of where the camera points.
const rig0=cameraRig(rideState(),0,0);o.reset();o.turn(1.57,0,0)
const w=place(rig0,0,0,0,0,o,2.4),down=(y,d)=>Math.atan2(w.py-y,d)
close(w.distance,2.4);assert(down(1,2.4)-down(w.ty,Math.hypot(w.tx-w.px,w.tz-w.pz))<rig0.fov*Math.PI/360)
// In quickly, then a wait before it eases out again.
const arm={room:20,hold:0};for(let i=0;i<60;i++)ease(arm,3,1/60);close(arm.room,3)
for(let i=0;i<60;i++)ease(arm,20,1/60);close(arm.room,3)
for(let i=0;i<60;i++)ease(arm,20,1/60);assert(arm.room>4&&arm.room<8)
// Walls.
const house=[[-2,4],[2,4],[2,8],[-2,8]]
close(clearance(0,0,0,1,10,[house]),4);close(clearance(0,0,0,-1,10,[house]),10);close(clearance(0,0,1,0,10,[house]),10)
console.log('Touch and camera checks passed')
