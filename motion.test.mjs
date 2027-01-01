import assert from 'node:assert/strict'
import {drive,powertrain} from './drive.js'
import {fixedClock,rideState,ride,cameraRig,HZ} from './motion.js'
import {engineMix} from './engine.js'

function close(a,b){assert(Math.abs(a-b)<1e-7,`${a} vs ${b}`)}
const rates=[1,2,3,15,30,60,90,120,144]
for(const fps of rates){
 let metres=0,count=0
 const clock=fixedClock(dt=>{metres+=40/3.6*dt;count++})
 clock.reset(0)
 for(let i=1;i<=9*fps;i++)clock.advance(1000*i/fps)
 close(metres,100);assert.equal(count,9*HZ)
 clock.reset(70000);clock.advance(70000);close(metres,100)
 clock.advance(73500);clock.advance(73501);close(metres,100+3.5*40/3.6)
 console.log(fps+' fps, 40 km/h, 9 s = 100 m')
}
const cars=[[32,5.8,.218],[25,4.7,.279],[36,7,.32],[18,4.6,.29]]
for(const [sel,limits] of cars.entries()){
 let baseline
 for(const fps of rates){
  const p=powertrain(),s=rideState()
  let v=0,turn=0,ticks=0,meters=0,angle=0
  const c=fixedClock(dt=>{
   const t=ticks++/HZ,gas=t<4?1:0,brake=t>=4&&t<5?1:0,steer=t>1&&t<2?.6:0
   const result=drive(p,dt,v,turn,gas,brake,steer,0,...limits,sel)
   ride(s,dt,result.v,(result.v-v)/dt,result.rate,gas,sel)
   v=result.v;turn=result.turn;meters+=v*dt;angle+=result.rate*dt
   if(t===.5)assert(s.pitch>0)
   if(t===1.75)assert(Math.abs(s.bank)>.001)
   if(t===4.6)assert(s.pitch<0)
   assert(Math.abs(s.pitch)<.09&&Math.abs(s.bank)<.7)
  })
  for(let i=1;i<=fps*7;i++){
   const now=i*1000/fps
   c.advance(now);c.advance(now)
  }
  if(!baseline)baseline=[meters,v,angle]
  close(meters,baseline[0]);close(v,baseline[1]);close(angle,baseline[2])
 }
 const r=rideState()
 for(let i=0;i<3*HZ;i++)ride(r,1/HZ,40/3.6,0,0,0,sel)
 const rig=cameraRig(r,0,sel)
 assert(rig.fov>64&&rig.fov<65)
 assert(rig.height<2.5)
 const sound=v=>engineMix(sel,v,limits[0],{gear:2,delay:0},.5,0)
 assert(sound(12).wind>sound(3).wind&&sound(12).hz>sound(3).hz)
 assert.equal(sound(0).wind,0)
 console.log(sel,'drive/brake/steer across all rates',baseline,'40 km/h camera',rig)
}
