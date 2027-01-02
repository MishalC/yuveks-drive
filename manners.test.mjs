// Traffic round a player who stands or drives in its way, on a straight road. North is -z; a road runs along z.
import assert from 'node:assert/strict'
import {sight,extent,manners} from './photo/manners.js'
const PI=Math.PI,dt=1/60
// Two-way road along +z (a=0), `w` wide. Traffic with dir 1 drives to +z on q>0, which is x>0.
function run({w=12.8,player,cars,secs=14,opt={},move}){
 const t={x:0,z:0,u:0,v:400,d:400,a:0,w},out=cars.map(c=>({f:c.f,dir:c.dir??1,half:c.half??.87,long:c.long??2.25,base:c.lane??(w<9?1.2:Math.min(2.4,w/4)),pace:c.pace??10,least:99,stopped:0,far:0,vel:0}))
 const place=c=>{const off=c.dir*(c.base+(c.dodge||0));return [off,c.f]},P={...player};let still=player.still??0
 for(let k=0;k<secs/dt;k++){
  if(move)move(P,k*dt);still=Math.abs(P.v||0)<.8?still+dt:0
  for(const c of out){
   const path=[{t,dir:c.dir,from:0}],s=c.dir>0?c.f:t.d-c.f,at=sight(path,P.x,P.z),you=extent(at,P.half??.95,P.long??2.35,P.facing,P.v||0)
   const others=out.filter(o=>o!==c).map(o=>{const [X,Z]=place(o),e=extent(sight(path,X,Z),o.half,o.long,o.dir>0?0:PI,o.vel);e.aim=(o.dir===c.dir?1:-1)*(o.base+(o.aim||0));return e})
   const lead=others.some(o=>o.same>.5&&o.s>s&&o.s-s<o.long+c.long+1.8&&Math.abs(o.q-(c.base+(c.dodge||0)))<1.7)
   const go=lead?0:manners(c,{s,lane:c.base,half:c.half,long:c.long,speed:c.pace},you,()=>({others,queue:false,lines:[],...opt}),{width:w,still},dt)
   c.vel=c.pace*go;c.f+=c.dir*c.vel*dt;if(go<.05)c.stopped+=dt
   const [X,Z]=place(c),overlap=Math.abs(Z-P.z)<c.long+you.long;if(overlap)c.least=Math.min(c.least,Math.abs(X-P.x)-c.half-you.wide)
   c.far=Math.max(c.far,Math.abs(c.dodge||0));assert(Math.abs(X)+c.half<w/2+.01,'stays on the road');c.past=c.dir>0?Z>P.z+8:Z<P.z-8
  }
 }
 return out
}
const mine=(x,z,facing,more={})=>({x,z,facing,...more})
// 1. Amila: I stand or drive in the opposite lane. Oncoming traffic drives round me.
for(const w of [7.5,9.6,12.8,15]){const lane=w<9?1.2:Math.min(2.4,w/4),[c]=run({w,player:mine(lane,200,PI),cars:[{f:120}]});assert(c.past,'passes on a road '+w+' m wide');assert(c.least>.1,'without touching: '+c.least);assert(c.stopped<2.5,'without a long stop')}
// 2. I am in my own lane: oncoming traffic must not stop or swerve, however close it passes.
{const [c]=run({player:mine(-2.4,200,PI),cars:[{f:120}]});assert(c.past&&c.stopped===0&&c.far===0)}
{const [c]=run({w:9.6,player:mine(-2.4,200,PI),cars:[{f:120,half:1.15,long:4.8,pace:7}],secs:20});assert(c.past&&c.stopped===0,'a bus too')}
// 3. I stand across a lane, or broken down in it: traffic from behind waits a moment, then goes round.
{const [c]=run({player:mine(2.9,200,PI/2+.5),cars:[{f:120}]});assert(c.past&&c.least>.05)}
{const [c]=run({player:mine(2.4,200,0),cars:[{f:150}]});assert(c.past&&c.least>.1)}
// 4. No space: it waits and never touches.
{const [c]=run({w:6.4,player:mine(0,200,PI/2),cars:[{f:120}]});assert(!c.past&&c.f<200-2.25-.95)}
// 5. Somebody comes the other way where it would go: it waits for them first, then passes.
{const [c,o]=run({w:8,player:mine(1.2,200,PI),cars:[{f:150},{f:262,dir:-1,pace:8}],secs:20});assert(o.past&&c.past&&c.least>.1)}
// 6. At a red light or in a queue nobody pushes past; behind a moving player they follow.
{const [c]=run({player:mine(2.4,200,0),cars:[{f:150}],opt:{queue:true}});assert(!c.past&&c.far===0)}
{const [c]=run({player:mine(2.4,170,0,{v:6}),cars:[{f:140}],move:P=>{P.z+=6*dt},secs:12});assert(!c.past&&c.far===0&&c.f>200)}
// 7. I drive at them on the wrong side at 50 km/h: they move over in time.
{const [c]=run({player:mine(2.4,330,PI,{v:14}),cars:[{f:120}],move:P=>{P.z-=14*dt},secs:14});assert(c.past&&c.least>.1,'moved over in time: '+c.least)}
// 8. Three behind each other all get past, and return to their lane.
{const all=run({player:mine(2.4,200,PI),cars:[{f:150},{f:138},{f:126}],secs:24});assert(all.every(c=>c.past&&c.least>.1),JSON.stringify(all.map(c=>[c.f,c.least])));assert(all.every(c=>Math.abs(c.dodge)<.05))}
// 9. A strip in the middle is never crossed.
{const [c]=run({w:9,lane:2.2,player:mine(3,200,PI),cars:[{f:120,lane:2.25}],opt:{lines:[0]}});assert(c.far<2.2)}
console.log('traffic: drives round the player when there is space, waits when there is none')
