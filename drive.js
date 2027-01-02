// Flat-road adaptation of swift502/Sketchbook Car.ts. See licenses.txt.
export const PAUSE=.7
export function powertrain(){
 return {gear:1,delay:0,spring:0,slip:0,roll:0,hold:0}
}
export function drive(p,dt,v,turn,f,b,steer,hand,top,accel,steering,sel){
 const speed=Math.abs(v),cap=[0,.255,.46,.66,.85,1.05],grip=[6,7,10,8][sel]
 p.delay=Math.max(0,p.delay-dt)
 // The brake stops the vehicle and holds it. It reverses after this pause, or at once when let go and pressed again.
 p.hold=!b?0:v>0?PAUSE:Math.max(0,p.hold-dt)
 const power=(top*cap[p.gear]-v)/(top*(cap[p.gear]-cap[p.gear-1]))
 if(!p.delay){
 if(power<.1&&p.gear<5){p.gear++;p.delay=.13}
 else if(power>1.18&&p.gear>1){p.gear--;p.delay=.09}
 }
 const slide=hand&&v>5&&sel!==2
 p.spring+=((steer-turn)*210-p.spring*25)*dt
 turn+=p.spring*dt
 const target=slide?turn*.52:0
 p.slip+=(target-p.slip)*(1-Math.exp(-dt*(slide?4:grip)))
 if(hand||(!f&&!b))v=Math.sign(v)*Math.max(0,speed-dt*(hand?(slide&&Math.abs(turn)>.2?5:11):.95+.004*v*v))
 else if(b)v=v>0?Math.max(0,v-dt*b*10):p.hold?0:Math.max(-5,v-dt*b*3)
 else v=Math.min(top,v+dt*f*(v<0?10:p.delay?0:accel*(.68+.42*Math.max(0,power))/(1+.12*(p.gear-1))))
 const rate=(turn*(slide?1.4:1)-.52*p.slip)*v*steering/(1+.165*speed+.006*speed*speed)
 p.roll+=(rate*(sel===2?.38:-.065)-p.roll)*(1-Math.exp(-dt*6))
 return {v,turn,rate}
}
