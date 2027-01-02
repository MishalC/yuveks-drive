// The player's camera turn. yaw and pitch are offsets from the usual view behind the car, so both at zero give exactly the usual picture.
// Looking right lowers yaw. A higher pitch looks further down.
const {sin,cos,atan2,atan,min,max,abs,hypot,exp}=Math
export const wrap=a=>atan2(sin(a),cos(a))
// Up and down has room to spare, never under the road and never over the top. In the cockpit the head stops before the seat.
export const LIMITS={out:{yaw:Infinity,up:-.5,down:.9},cab:{yaw:1.75,up:-.5,down:.38}}
const WAIT=1.2,limit=(v,a,b)=>min(b,max(a,v))

export function createOrbit(){
 const o={yaw:0,pitch:0,idle:0,home:false,
  reset(){o.yaw=o.pitch=o.idle=0;o.home=false},
  // Has the player turned it away? A camera already on its way back does not count.
  turned:()=>!o.home&&(abs(o.yaw)>.12||abs(o.pitch)>.1),
  recentre(){o.home=true},
  turn(dyaw,dpitch,view){
   if(!dyaw&&!dpitch)return
   const l=view===2?LIMITS.cab:LIMITS.out
   o.yaw=l.yaw===Infinity?wrap(o.yaw+dyaw):limit(o.yaw+dyaw,-l.yaw,l.yaw)
   o.pitch=limit(o.pitch+dpitch,l.up,l.down);o.idle=0;o.home=false
  },
  // Swings back behind after a short pause of driving. Parked, it stays where it was put.
  settle(dt,moving,held){
   o.idle=moving&&!held?o.idle+dt:0
   if(held)o.home=false
   if(!o.home&&o.idle<WAIT)return
   const keep=exp(-dt*(o.home?9:3.2));o.yaw*=keep;o.pitch*=keep
   if(abs(o.yaw)<.002&&abs(o.pitch)<.002){o.yaw=o.pitch=0;o.home=false}
  }
 }
 return o
}

// How far back the camera may be, given the room there is now. It comes in quickly, then waits before easing out,
// so a row of shops with gaps between them does not make it pump in and out.
export function ease(cam,room,dt){
 if(room<cam.room+.05){cam.room=max(room,cam.room-dt*22);cam.hold=1.2}
 else if((cam.hold-=dt)<=0)cam.room=min(room,cam.room+dt*3)
 return cam.room
}

// Where the camera goes and what it looks at. rig comes from motion.js, follow is the car's smoothed heading.
// near cuts the camera's distance when a wall is in the way.
export function place(rig,view,x,z,follow,o,near=Infinity){
 const heading=follow+o.yaw,s=sin(heading),c=cos(heading)
 if(view===2){
  // The eye stays in the seat and only the head turns.
  const px=x+rig.distance*sin(follow),pz=z+rig.distance*cos(follow),reach=8+rig.distance
  const tilt=atan((rig.aim-rig.height)/reach)-o.pitch,flat=reach
  return {heading,distance:rig.distance,px,py:rig.height,pz,tx:px-flat*s,ty:o.pitch?rig.height+flat*Math.tan(tilt):rig.aim,tz:pz-flat*c}
 }
 let distance=rig.distance,height=rig.height,ahead=8,aim=rig.aim
 if(o.pitch){
  // Swing up and down about a point just above the car.
  const pivot=1,rise=rig.height-pivot,arm=hypot(rig.distance,rise),angle=limit(atan(rise/rig.distance)+o.pitch,-.02,1.2)
  distance=arm*cos(angle);height=pivot+arm*sin(angle)
  if(o.pitch>0){const t=min(1,o.pitch/LIMITS.out.down);ahead=8*(1-t);aim=rig.aim+(.9-rig.aim)*t}
  else aim=rig.aim-o.pitch*(rig.distance+8)*.45
 }
 // Close in, climb a little and look nearer, so the car stays in the picture.
 if(near<distance){height+=(distance-near)*.55;ahead*=(near/distance)**2;distance=near}
 return {heading,distance,px:x+distance*s,py:height,pz:z+distance*c,tx:x-ahead*s,ty:aim,tz:z-ahead*c}
}

// How far from (x,z) towards (x+dx*far, z+dz*far) the way stays clear of the outlines. dx,dz is one metre long.
export function clearance(x,z,dx,dz,far,outlines){
 let best=far
 for(const p of outlines)for(let i=0,j=p.length-1;i<p.length;j=i++){
  const ax=p[j][0]-x,az=p[j][1]-z,ex=p[i][0]-p[j][0],ez=p[i][1]-p[j][1],d=dx*ez-dz*ex
  if(!d)continue
  const along=(ax*ez-az*ex)/d,on=(ax*dz-az*dx)/d
  if(on>=0&&on<=1&&along>.5&&along<best)best=along
 }
 return best
}
