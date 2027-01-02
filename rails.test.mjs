// The tracks beside Marine Drive keep clear of its pavement, stay joined, and go on lying side by side.
import assert from 'node:assert/strict'
import {settle} from './photo/rails.js'
const piece=(k,x,z,u,v,more={})=>({k,x,z,u,v,d:Math.hypot(u-x,v-z),a:Math.atan2(u-x,v-z),...more}),road=[piece('r',0,0,10,100,{n:'Marine Drive',w:15}),piece('r',10,100,20,200,{n:'Marine Drive',w:15})]
const line=(o,z0=0)=>[0,1,2,3].map(i=>piece('t',o+i*5,z0+i*50,o+i*5+5,z0+i*50+50)),far=t=>{const u=10/Math.hypot(10,100),v=100/Math.hypot(10,100);return Math.abs((t.x-0)*v-(t.z-0)*u)-7.5}
const close=line(-8),wide=line(-12.2),all=[...close,...wide];settle(all.slice(0,6),road);settle(all,road)
for(const t of close)assert.ok(Math.abs(far(t)-4.3)<.05,'nearer track '+far(t))
for(const [i,t] of wide.entries())assert.ok(Math.abs(far(t)-far(close[i])-4.18)<.1,'tracks side by side')
for(const l of [close,wide])for(let i=1;i<4;i++)assert.ok(Math.hypot(l[i].x-l[i-1].u,l[i].z-l[i-1].v)<.1,'joined')
for(const t of all){assert.ok(Math.abs(t.d-Math.hypot(t.u-t.x,t.v-t.z))<1e-9);assert.ok(Math.abs(t.x+Math.sin(t.a)*t.d-t.u)<1e-9)}
const clear=line(-30);settle(clear,road);assert.equal(clear[0].x,-30);const inland=line(-8);settle(inland,[{...road[0],n:'Galle Road'}]);assert.equal(inland[0].x,-8)
console.log('rails ok')
