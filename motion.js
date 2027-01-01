// Integrate elapsed active time exactly once, whether a timer, input or draw wakes us.
export const HZ=120
export function fixedClock(step){
 let last=0,credit=0
 return {
  reset(now){last=now;credit=0},
  advance(now){
   if(now<last)return credit%1
   credit+=(now-last)*HZ/1000
   last=now
   // Bound one wake-up, retain any debt for subsequent callbacks.
   const n=Math.min(240,Math.floor(credit+1e-8))
   credit=Math.max(0,credit-n)
   for(let i=0;i<n;i++)step(1/HZ)
   return Math.min(1,credit)
  }
 }
}
const limit=(x,a,b)=>Math.min(b,Math.max(a,x))
const smooth=(a,b,t)=>a+(b-a)*t
export function rideState(){
 return {pitch:0,dp:0,bank:0,db:0,lift:0,dl:0,zoom:0,surge:0,load:0}
}
const pitchScale=[.0038,.0041,.005,.0046]
const rollScale=[-.006,-.005,.075,-.007]
const spring=[12,14,17,12]
export function ride(r,dt,v,accel,rate,throttle,sel){
 const speed=Math.abs(v),w=spring[sel],a=limit(accel,-11,11)
 const pitch=a*pitchScale[sel],bank=limit(v*rate*rollScale[sel],sel===2?-.55:-.095,sel===2?.55:.095)
 r.dp+=(w*w*(pitch-r.pitch)-1.48*w*r.dp)*dt
 r.pitch+=r.dp*dt
 r.db+=(w*w*(bank-r.bank)-1.65*w*r.db)*dt
 r.bank+=r.db*dt
 const lift=-Math.abs(a)*.0015-Math.abs(bank)*.055
 r.dl+=(w*w*(lift-r.lift)-1.35*w*r.dl)*dt
 r.lift+=r.dl*dt
 r.surge=smooth(r.surge,limit(a*Math.sign(v)/8,-1,1),1-Math.exp(-4*dt))
 r.load=smooth(r.load,throttle,1-Math.exp(-10*dt))
 // Vertical FOV widens gradually. No sudden zoom when the gearbox shifts.
 r.zoom=smooth(r.zoom,Math.min(11,speed*.42)+r.surge*1.6,1-Math.exp(-3*dt))
}
export function cameraRig(r,view,sel){
 const cockpit=view===2,wide=view===1
 const distance=cockpit?-.45:wide?10:(sel<2?6.25:5.05)+.22*r.surge
 const height=cockpit?[1.58,1.34,1.57,1.52][sel]:wide?5.1:[2.34,2.04,2.08,2.29][sel]
 return {distance,height:height+r.lift*.65-r.pitch*(cockpit?.08:.6),
  aim:(cockpit?height-.34:wide?-1.2:.22)+r.pitch*(cockpit?2:1.2),
  fov:(cockpit?65:wide?59:60)+r.zoom*(cockpit?.55:wide?.7:1)}
}
