import {controller} from './pad.js'
import {drive,powertrain} from './drive.js'
import assert from 'node:assert/strict'
const ui={},reports=[],rumble=[]
let device={opened:false,collections:[{outputReports:[{reportId:2}]}],async open(){this.opened=true},async close(){this.opened=false},async sendReport(id,data){assert.equal(id,2);reports.push(data)}}
const buttons=Array.from({length:17},()=>({value:0,pressed:false}))
const game={connected:true,mapping:'standard',buttons,axes:[.02],id:'DualSense',vibrationActuator:{playEffect:(type,e)=>rumble.push([type,e])}}
globalThis.document={querySelector:k=>ui[k]??={},hasFocus:()=>true}
globalThis.window={addEventListener(){}}
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[game],hid:{requestDevice:async()=>[device],addEventListener(){}}}})
let cams=0,recentres=0,stopped=false
const p=controller({camera:()=>cams++,pause:()=>{p.stop();stopped=!stopped},recentre:()=>recentres++,paused:()=>stopped})
await ui['#adaptive'].onclick()
buttons[7].value=.52;buttons[3].pressed=true;p.read();p.read()
assert.equal(cams,1);assert(Math.abs(p.gas-.5)<1e-8);assert(p.steer===0)
const accel=g=>drive(powertrain(),1/90,0,0,g,0,0,false,32,5.8,.218,0).v
assert(Math.abs(accel(p.gas)-accel(1)/2)<1e-8)
// Right stick looks round, with a dead middle. R3 recentres once for each press.
assert.equal(p.lookX,0);assert.equal(p.lookY,0)
game.axes=[.02,0,.1,-.08];p.read();assert.equal(p.lookX,0);assert.equal(p.lookY,0)
game.axes=[.02,0,1,0];p.read();assert(Math.abs(p.lookX-1)<1e-8);assert.equal(p.lookY,0);assert(p.steer===0)
game.axes=[.02,0,0,-.57];p.read();assert(p.lookY<0&&p.lookY>-.5)
buttons[11]={value:1,pressed:true};p.read();p.read();assert.equal(recentres,1);assert.equal(cams,1);buttons[11]={value:0,pressed:false}
game.axes=[.02,0,.8,0];p.read()
game.axes[0]=-1;buttons[6].value=1;p.read()
assert.equal(p.steer,1);assert.equal(p.brake,1)
p.hit(16);p.feedback(250,.8,true,false);await Promise.resolve()
assert.equal(rumble[0][1].strongMagnitude,1)
assert.equal(reports[0].length,47);assert.equal(reports[0][10],1);assert.equal(reports[0][21],1)
// Anti-lock: a hard stop at speed pulses the left trigger fast and deep, less as the car slows, and not at all once it crawls.
const settle=()=>new Promise(r=>setTimeout(r)),stop_=async(t,v,brake=1,o={})=>{buttons[6].value=brake;p.read();const from=reports.length,felt=rumble.length;for(let i=0;i<12;i++){p.feedback(t+i*50,v/32,false,false,{v,...o});await settle()}return [reports.slice(from).map(d=>d[23]),rumble.slice(felt).map(r=>r[1])]}
const [fast]=await stop_(1000,25),[slow]=await stop_(3000,6),[crawl]=await stop_(5000,2),[soft]=await stop_(7000,25,.5),depth=a=>a.length?Math.max(...a)-Math.min(...a):0
assert(fast.length>=10,'a pulse every 50 ms');assert(depth(fast)>100);assert(slow.length>=10&&depth(slow)>10&&depth(slow)<depth(fast)/2);assert(crawl.length<=1);assert(soft.length<=1)
assert([...fast,...slow].every(f=>f>=0&&f<=255))
// Without trigger resistance the same pulse comes through the grips.
await ui['#adaptive'].onclick();const [none,grips]=await stop_(9000,25);assert.equal(none.filter(f=>f>0).length,0)
const hard=grips.map(g=>g.strongMagnitude);assert(Math.max(...hard)>.5&&Math.min(...hard)<.2)
// Rough ground: silent when stopped and on a good road, stronger with speed and towards the edge.
const felt=async(t,v,ground)=>{const [,g]=await stop_(t,v,0,{ground});return g.length?g.reduce((s,x)=>s+x.strongMagnitude,0)/g.length:0}
assert.equal(await felt(11000,0,1),0);assert.equal(await felt(13000,20,0),0)
const edgeFast=await felt(15000,20,1),edgeSlow=await felt(17000,6,1),lane=await felt(19000,20,.35);assert(edgeFast>edgeSlow&&edgeSlow>0&&edgeFast>lane&&lane>0&&edgeFast<.62)
await ui['#adaptive'].onclick();buttons[6].value=1;p.read()
buttons[9].pressed=true;p.read();await Promise.resolve()
assert.equal(reports.at(-1)[10],0);assert.equal(reports.at(-1)[21],0)
assert.equal(p.gas,0);assert.equal(p.lookX,0)
console.log('Simulated pad checks passed')
