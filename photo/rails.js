// The map draws the railway by Marine Drive a few metres too close in places, so one track would run through the pavement.
// Both tracks move towards the sea together there, just far enough for the nearer one to clear the pavement and a fence.
const {hypot,min,max,atan2}=Math,ROOM=4.3 // metres from the edge of the road to the middle of the nearer track
const foot=(q,x,z)=>{const u=q.u-q.x,v=q.v-q.z,f=min(1,max(0,((x-q.x)*u+(z-q.z)*v)/(u*u+v*v||1)));return [q.x+u*f,q.z+v*f]}
// Works on the pieces that have just arrived. An end shared by two pieces always moves the same way, because only its own place decides.
export function settle(rails,roads){
 const fresh=rails.filter(t=>!t.settled);if(!fresh.length)return
 const drive=roads.filter(t=>t.n==='Marine Drive'),lines=rails.map(({was:[x,z,u,v]=[]},i)=>x===undefined?rails[i]:{x,z,u,v})
 const moved=(x,z)=>{
  let best=45,at,road;for(const t of drive){const q=foot(t,x,z),d=hypot(q[0]-x,q[1]-z);if(d<best){best=d;at=q;road=t}}
  if(!road||best<.5)return [x,z]
  let near=best;for(const r of lines){const [a,b]=foot(r,...at);near=min(near,hypot(a-at[0],b-at[1]))}
  const need=max(0,road.w/2+ROOM-near);return [x+(x-at[0])/best*need,z+(z-at[1])/best*need]
 }
 const made=fresh.map(t=>[...moved(t.x,t.z),...moved(t.u,t.v)])
 fresh.forEach((t,i)=>{const [x,z,u,v]=made[i];t.was=[t.x,t.z,t.u,t.v];t.settled=true;Object.assign(t,{x,z,u,v,d:hypot(u-x,v-z),a:atan2(u-x,v-z)})})
}
