// Holds the road network and runs every search away from the drawing thread.
import {gunzipSync} from 'fflate'
import {decode,graph,snap,roadName,route,along} from './route.js'
let ready
async function load(){
 const res=await fetch('map/net.dat')
 if(!res.ok)throw Error('Road network unavailable')
 let data=new Uint8Array(await res.arrayBuffer())
 if(data[0]===31&&data[1]===139)data=gunzipSync(data)
 const net=decode(data),g=graph(net)
 // The page only needs the shapes to draw them: one flat list of points per road class and kind of shape.
 const flat=lines=>{let n=0;for(const p of lines)n+=p.length;const pts=new Float32Array(n),ends=new Uint32Array(lines.length);let at=0;lines.forEach((p,i)=>{pts.set(p,at);at+=p.length;ends[i]=at});return {pts,ends}}
 const shapes={roads:[0,1,2,3,4,5].map(c=>flat(net.roads.filter(r=>r.c===c).map(r=>r.p))),rail:flat(net.rail),water:flat(net.water),parks:flat(net.parks)}
 self.postMessage({shapes},[...shapes.roads,shapes.rail,shapes.water,shapes.parks].flatMap(s=>[s.pts.buffer,s.ends.buffer]))
 return g
}
self.onmessage=async({data:{id,type,from,to,x,z,slow}})=>{
 try{
  ready??=load()
  const g=await ready
  if(type==='load')self.postMessage({id,ok:true})
  if(type==='snap'){const spot=snap(g,x,z);self.postMessage({id,spot:spot&&{x:spot.x,z:spot.z,name:roadName(g,spot),yaw:along(spot)}})}
  if(type==='route'){
   const R=route(g,from,to,slow)
   self.postMessage({id,route:R&&{pts:new Float64Array(R.pts),dist:new Float64Array(R.dist),length:R.length,turns:R.turns,yaw:R.yaw,from:{x:R.from.x,z:R.from.z,name:R.from.name},to:{x:R.to.x,z:R.to.z,name:R.to.name}}})
  }
 }catch(err){ready=undefined;self.postMessage({id,error:err.message})}
}
