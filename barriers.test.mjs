import assert from 'node:assert/strict';import {meet,SIZES} from './photo/barriers.js'
const wall=[{x:-50,z:-10,u:50,v:-10,half:0,y:0}],dt=1/120
// Yaw 0 looks along -z, as in the game. Drives every vehicle at the railing and returns where its nose ends up.
function run(size,yaw,speed,y=0,lines=wall){let x=0,z=0,v=speed,worst=-1e9;for(let i=0;i<600;i++){x-=Math.sin(yaw)*v*dt;z-=Math.cos(yaw)*v*dt;const h=meet(lines,x,z,yaw,y,size);if(h){x+=h.dx;z+=h.dz;yaw+=h.turn;v*=h.square>.85?0:Math.exp(-dt*(.2+5*h.square))}for(const s of [-1,1])worst=Math.max(worst,-10-(z-Math.cos(yaw)*size[1]+s*Math.sin(yaw)*size[0]*.6))}return {x,z,yaw,v,worst}}
for(const size of SIZES)for(const speed of [3,14,40])for(const yaw of [0,.2,.6,1.2,-.6,-1.3]){const q=run(size,yaw,speed);assert(q.worst<.45,`vehicle ${size} at ${speed} m/s, ${yaw}: ${q.worst.toFixed(2)} m past the railing`);assert(q.z>-10,'on the wrong side')}
const glance=run(SIZES[0],1.3,14);assert(glance.v>6,'a glance must not stop the car');assert(Math.abs(glance.yaw)>1.3,'the nose turns away')
assert.equal(run(SIZES[0],0,14,6).z<-60,true,'a railing on the road below does not stop a car on the bridge')
const strip=[{x:0,z:-30,u:0,v:30,half:.5,y:0}];let x=-3,z=0;for(let i=0;i<300;i++){x+=6*dt;const h=meet(strip,x,z,-Math.PI/2,0,SIZES[0]);if(h)x+=h.dx}assert(x<-2.5,'the middle strip holds a car that drives across')
console.log('barriers fine')
