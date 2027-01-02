// The brake stops every vehicle and holds it before it reverses.
import assert from 'node:assert/strict'
import {drive,powertrain,PAUSE} from './drive.js'
const dt=1/120,cars=[[38,5.5,1.5],[34,5,1.6],[40,7,1.7],[16,3,1.8]]
for(let sel=0;sel<4;sel++){
 const go=(s,b,t,f=0,hand=0)=>{for(let k=0;k<Math.round(t/dt);k++)s.v=drive(s.p,dt,s.v,0,f,b,0,hand,...cars[sel],sel).v;return s.v}
 const moving=()=>({p:powertrain(),v:12})
 let s=moving(),t=0;while(s.v>0&&t<5){go(s,1,dt);t+=dt}
 assert.equal(s.v,0,'stops at zero, never past it');assert(t>1&&t<1.5,'full brake from 43 km/h takes '+t)
 assert.equal(go(s,1,PAUSE-.05),0,'stays still while the key is held');assert(go(s,1,.5)<-1,'then reverses');assert(go(s,1,5)>=-5,'reverse speed is limited')
 s=moving();go(s,1,1.4);assert.equal(s.v,0);go(s,0,.05);assert(go(s,1,.1)<0,'let go and press again: reverses at once')
 s={p:powertrain(),v:0};assert(go(s,1,.1)<0,'from standing still it reverses at once')
 s=moving();go(s,1,1.3,0,1);assert.equal(s.v,0);assert.equal(go(s,1,PAUSE-.35),0,'same after the handbrake')
 s=moving();go(s,.3,.5);assert(s.v>10,'a light trigger brakes lightly')
 s={p:powertrain(),v:-4};assert(go(s,0,1,1)>0,'forward from reverse works as before')
}
console.log('brake: stops, holds '+PAUSE+' s, then reverses')
