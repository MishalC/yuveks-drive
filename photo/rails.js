// Moves the railway off the pavement of Marine Drive, where the map draws it a few metres too close. Where to comes from a list made
// ahead of time by rails-make.mjs, so a corner lies in the same place whichever part of the map was loaded first.
import {MOVES} from './rail-moves.js'
const key=(x,z)=>Math.round(x*10)+','+Math.round(z*10),table=new Map();for(let i=0;i<MOVES.length;i+=4)table.set(key(MOVES[i],MOVES[i+1]),[MOVES[i+2],MOVES[i+3]])
export function settle(rails){
 for(const t of rails){
  if(t.settled)continue;t.settled=true;const a=table.get(key(t.x,t.z)),b=table.get(key(t.u,t.v));if(!a&&!b)continue
  if(a)[t.x,t.z]=a;if(b)[t.u,t.v]=b;t.d=Math.hypot(t.u-t.x,t.v-t.z);t.a=Math.atan2(t.u-t.x,t.v-t.z)
 }
}
