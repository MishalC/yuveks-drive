// Original procedural engine and filtered airflow. No media downloads.
const idle=[32,27,44,22],peak=[113,133,198,86],openCab=[.32,.42,1,.85]
export function engineMix(sel,speed,top,motor,load,view){
 const pace=Math.min(1,Math.abs(speed)/top)
 const rev=Math.min(1,pace/[1,.255,.46,.66,.85,1.05][motor.gear])
 const shifting=motor.delay>0
 const hz=idle[sel]+(peak[sel]-idle[sel])*rev+load*5
 const air=Math.min(1,Math.abs(speed)/30)
 return {hz,cutoff:300+hz*3.5+load*680,
  engine:(.035+.045*load+.018*rev)*(shifting?.48:1)*(view===2?.83:1),
  wind:openCab[sel]*air**1.45*(view===2&&sel<2?.55:1)*.22,
  airHz:330+air*1480}
}
export function createEngine(ctx){
 const master=ctx.createGain(),combustion=ctx.createGain(),air=ctx.createGain()
 const low=ctx.createBiquadFilter(),wind=ctx.createBiquadFilter()
 for(const g of [master,combustion,air])g.gain.value=0
 master.connect(ctx.destination)
 low.type='lowpass';low.Q.value=.55;low.connect(combustion).connect(master)
 wind.type='bandpass';wind.Q.value=.65;wind.connect(air).connect(master)
 const voices=[['triangle',1,.78],['sawtooth',2,.32],['sine',.5,.5]].map(([type,mul,amt])=>{
  const osc=ctx.createOscillator(),gain=ctx.createGain()
  osc.type=type;gain.gain.value=amt;osc.connect(gain).connect(low);osc.start()
  return {osc,mul}
 })
 const source=ctx.createBufferSource(),noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 source.buffer=noise;source.loop=true;source.connect(wind);source.start()
 let last=-1
 function ramp(param,value,tau){param.setTargetAtTime(value,ctx.currentTime,tau)}
 return {
  enable(on){if(on)ctx.resume();ramp(master.gain,on?.88:0,.012)},
  update(sel,v,top,motor,load,view){
   if(ctx.currentTime-last<.025)return
   last=ctx.currentTime
   const m=engineMix(sel,v,top,motor,load,view)
   for(const {osc,mul} of voices)ramp(osc.frequency,m.hz*mul,.048)
   ramp(low.frequency,m.cutoff,.06);ramp(combustion.gain,m.engine,.032)
   ramp(wind.frequency,m.airHz,.16);ramp(air.gain,m.wind,.19)
  }
 }
}
