// Railings and raised middle strips stop the vehicle. They are lines on the ground; the vehicle is three circles: nose, middle and tail.
// A glance slides along the line and turns the nose away from it. Driving straight at it stops the vehicle.
const {sin,cos,hypot,min,max,abs}=Math
// Half width and half length of each vehicle, by its number on the selection screen.
export const SIZES=[[.95,2.35],[.75,1.75],[.35,1],[.65,1.32]]
// lines: {x,z,u,v,half,y}. Returns how far to move the vehicle, how much to turn it, and how squarely it met the line (0 to 1).
export function meet(lines,x,z,yaw,y,[r,long]){
 const fx=-sin(yaw),fz=-cos(yaw),reach=max(0,long-r);let X=x,Z=z,turn=0,square=0,hit=false
 for(let pass=0;pass<2;pass++)for(const q of lines){
  if(abs((q.y||0)-y)>1.4||min(q.x,q.u)-4>X||max(q.x,q.u)+4<X||min(q.z,q.v)-4>Z||max(q.z,q.v)+4<Z)continue
  const a=q.u-q.x,b=q.v-q.z,l=a*a+b*b||1,wide=r+(q.half||0)
  for(const o of [reach,0,-reach]){
   const px=X+fx*o,pz=Z+fz*o,t=min(1,max(0,((px-q.x)*a+(pz-q.z)*b)/l)),dx=px-q.x-a*t,dz=pz-q.z-b*t,d=hypot(dx,dz);if(d>wide-.002||d<1e-4)continue
   const nx=dx/d,nz=dz/d,push=min(.3,wide-d);X+=nx*push;Z+=nz*push;hit=true;square=max(square,abs(nx*fx+nz*fz));if(o)turn-=push*(nx*cos(yaw)-nz*sin(yaw))/o
  }
 }
 return hit?{dx:X-x,dz:Z-z,turn:max(-.05,min(.05,turn)),square}:null
}
// Keeps the lines near the vehicle at hand. sources: functions (x,z,reach) that list lines.
export function createBarriers(sources){
 let list=[],X=1e9,Z=1e9,at=0
 return {meet(x,z,yaw,y,size,now){if(hypot(x-X,z-Z)>8||now-at>1){X=x;Z=z;at=now;list=sources.flatMap(f=>f(x,z,24))}return list.length?meet(list,x,z,yaw,y,size):null},get list(){return list}}
}
