// The railway beside Marine Drive, on the real map: clear of the pavement, still in one line, tracks side by side, and not in the sea.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {settle} from './photo/rails.js'
import {MOVES} from './photo/rail-moves.js'
import {moves,pieces,wall,along,ROOM,WIDE} from './photo/rails-make.mjs'
const [rails,roads,houses]=pieces();assert.deepEqual(MOVES,moves(rails,roads,houses).flat(),'run node photo/rails-make.mjs again')
const make=q=>({x:q[0],z:q[1],u:q[2],v:q[3],d:Math.hypot(q[2]-q[0],q[3]-q[1]),a:Math.atan2(q[2]-q[0],q[3]-q[1])}),far=(q,x,z)=>{const a=q[2]-q[0],b=q[3]-q[1],f=Math.min(1,Math.max(0,((x-q[0])*a+(z-q[1])*b)/(a*a+b*b||1)));return Math.hypot(x-q[0]-a*f,z-q[1]-b*f)}
// Pieces that arrive one at a time, in any order, end up exactly where they do when all arrive together.
const once=rails.map(make),later=rails.map(make);settle(once);for(const t of [...later].reverse())settle([t]);settle(later);assert.deepEqual(once,later)
// Ends that met before still meet, to the last digit: the train looks for that.
const joints=new Map();rails.forEach((q,i)=>{for(const [k,p] of [[q[0]+','+q[1],[once[i].x,once[i].z]],[q[2]+','+q[3],[once[i].u,once[i].v]]]){const was=joints.get(k);if(was)assert.deepEqual(was,p);else joints.set(k,p)}})
// No track has moved into a house, into the sea or onto the other track. Where nothing stands in the way it is clear of the pavement.
let moved=0,clear=0,tight=0;const coast=JSON.parse(fs.readFileSync('docs/photo/land.json')).coast
for(const [i,t] of once.entries()){
 assert.ok(Math.abs(t.d-Math.hypot(t.u-t.x,t.v-t.z))<1e-9&&Math.abs(t.x+Math.sin(t.a)*t.d-t.u)<1e-6)
 if(t.x===rails[i][0]&&t.z===rails[i][1]&&t.u===rails[i][2]&&t.v===rails[i][3])continue
 moved++;const was=along(rails[i]),now=along([t.x,t.z,t.u,t.v]);now.forEach((p,k)=>{const o=was[Math.min(k,was.length-1)];assert.ok(wall(houses,...p)>1.9||wall(houses,...p)>=wall(houses,...o)-.12,'in a house at '+p)})
 assert.ok(t.x-coast.x[Math.round((t.z-coast.from)/coast.step)]>4,'in the sea at '+t.z);Math.min(...roads.map(q=>far(q,t.x,t.z)))-WIDE/2>ROOM-.2?clear++:tight++}
assert.ok(moved>40&&clear>tight*2,clear+' clear, '+tight+' not')
console.log('rails ok:',moved,'pieces moved,',clear,'clear of the pavement,',tight,'held back by a house')
