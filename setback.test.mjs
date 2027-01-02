import assert from 'node:assert/strict'
import {setBack,onStreet,area} from './photo/setback.js'
const street=(x,z,u,v,w=6.7)=>({x,z,u,v,w,d:Math.hypot(u-x,v-z)}),box=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]],s=street(0,-100,0,100)
const clear=(p,...t)=>t.every(q=>onStreet(p,q)<.4)
let p=box(5,0,15,10);assert.equal(setBack(p,[s]),p,'beside the street nothing changes')
p=setBack(box(-2,0,12,10),[s]);assert(clear(p,s)&&Math.min(...p.map(a=>a[0]))>3.7&&area(p)>80,'a building across the street is cut back to its edge')
p=setBack(box(2,0,12,10),[s]);assert(clear(p,s)&&area(p)>75,'one that sticks out is cut back')
assert.equal(setBack(box(-3,0,3,8),[s]),null,'a hut in the middle of the street goes')
const dead=street(0,-100,0,0);p=setBack(box(-10,-1,10,12),[dead],(t,last)=>last);assert(clear(p,dead)&&area(p)>220,'at the end of a lane only the front moves back: '+area(p))
const a=street(0,-50,0,0),b=street(0,0,50,20);p=setBack(box(-4,-12,24,16),[a,b]);assert(!p||clear(p,a,b),'clear of both arms of a bend')
p=setBack([[-8,0],[14,0],[14,20],[8,20],[8,8],[-8,8]],[s]);assert(clear(p,s)&&area(p)>90,'an L-shaped building keeps its larger part')
console.log('set back: no building stands on a street')
