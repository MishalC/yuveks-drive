// One vehicle of the race. It drives exactly as in step() of main.js: the same engine, kerbs, railings and walls, only without traffic.
// world says what the ground is like: level(x,z,y) the nearest road edge, floor(x,z) the height to start at, lines(x,z,r) the railings.
import {drive,powertrain} from '../drive.js'
import {rideState,ride} from '../motion.js'
import {margin,grade} from '../photo/levels.js'
import {createBarriers,SIZES} from '../photo/barriers.js'
const {sin,cos,abs,min,max,exp,hypot,sign}=Math,clamp=(v,a,b)=>min(b,max(a,v))
const WHEELS=[.95,.75,.3,.65]
// How heavy each is in a bump. Closer together than in life, so a motorbike is pushed aside and not thrown away.
export const WEIGHT=[1.5,1,.6,.8]
export const MOST=3 // metres a second a bump can throw a vehicle to the side

export function createCar({sel,limits:[top,accel,steering],world,hit=()=>{}}){
 const size=SIZES[sel],barriers=createBarriers([world.lines])
 const c={sel,top,size,weight:WEIGHT[sel],hit,x:0,z:0,y:0,yaw:0,follow:0,v:0,turn:0,lean:0,bumps:0,time:0,motor:powertrain(),suspension:rideState(),
  // What a bump left behind: a drift to the side and a little spin. Both die away within half a second.
  kx:0,kz:0,spin:0,held:0,old:{},
  put(x,z,yaw){Object.assign(c,{x,z,yaw,follow:yaw,v:0,turn:0,lean:0,bumps:0,kx:0,kz:0,spin:0,motor:powertrain(),suspension:rideState()});c.y=world.floor(x,z);c.keep()},
  // What was true before this step, so the picture can show the moment in between.
  keep(){const o=c.old;o.x=c.x;o.z=c.z;o.y=c.y;o.yaw=c.yaw;o.follow=c.follow},
  step(dt,{gas=0,brake=0,steer=0,hand=false}={},help=1){
   c.keep();c.time+=dt;const prev=c.v
   if(c.held>0){c.held-=dt;gas=steer=0;brake=0;hand=true}
   const out=drive(c.motor,dt,c.v,c.turn,gas,brake,steer,hand,top*help,accel*help,steering,sel)
   c.v=out.v;c.turn=out.turn;c.yaw+=out.rate*dt
   let X=c.x-sin(c.yaw-c.motor.slip)*c.v*dt,Z=c.z-cos(c.yaw-c.motor.slip)*c.v*dt
   if(c.kx||c.kz||c.spin){X+=c.kx*dt;Z+=c.kz*dt;c.yaw+=c.spin*dt;const k=exp(-dt*6);c.kx*=k;c.kz*=k;c.spin*=k;if(hypot(c.kx,c.kz)<.02&&abs(c.spin)<.01)c.kx=c.kz=c.spin=0}
   let edge=world.level(X,Z,c.y);if(!edge.R){c.y=c.old.y=world.floor(c.x,c.z);edge=world.level(X,Z,c.y)}
   const lip=margin(edge.R,X,Z);c.bumps=edge.R?max(clamp((edge.best+WHEELS[sel])/.6,0,1),edge.R.w<5.6?.35:0):0
   if(!edge.R||edge.best>4){hit(c.v);c.v*=-.28;c.yaw+=Math.sign(c.turn||1)*dt*.9}
   else if(edge.best>lip){
    const dx=X-edge.X,dz=Z-edge.Z,f=(edge.best-lip+.03)/hypot(dx,dz)
    c.x=X-dx*f;c.z=Z-dz*f;c.v*=exp(-dt*4)
   }else{c.x=X;c.z=Z}
   if(edge.R){
    const t=edge.R,w=edge.wall;c.y=edge.y;c.lean+=(-grade(t)*((t.u-t.x)*sin(c.yaw)+(t.v-t.z)*cos(c.yaw))/t.d-c.lean)*(1-exp(-dt*min(9,1+abs(c.v)*.5)))
    const met=barriers.meet(c.x,c.z,c.yaw,c.y,size,c.time)
    if(met){c.x+=met.dx;c.z+=met.dz;c.yaw+=met.turn;if(met.square>.85){if(abs(c.v)>2)hit(c.v);c.v*=-.15}else c.v*=exp(-dt*(.2+5*met.square))}
    if(w&&w.dist<.9){const dx=c.x-w.X,dz=c.z-w.Z,f=min(.25,.9-w.dist)/(hypot(dx,dz)||1);c.x+=dx*f;c.z+=dz*f;c.v*=exp(-dt*4)}
   }
   ride(c.suspension,dt,c.v,(c.v-prev)/dt,out.rate,brake||hand?0:gas,sel)
  },
  // The eye follows the heading after the bumps are dealt with.
  trail(dt){c.follow+=(c.yaw-c.follow)*(1-exp(-dt*8))},
  // Moves it by a push from the other vehicle, but never past a kerb, a railing or a wall. Says how far it really went.
  shift(dx,dz){
   const x=c.x,z=c.z;let X=x+dx,Z=z+dz;const e=world.level(X,Z,c.y)
   if(!e.R||e.best>4)return [0,0]
   const lip=margin(e.R,X,Z);if(e.best>lip){const a=X-e.X,b=Z-e.Z,f=(e.best-lip+.01)/(hypot(a,b)||1);X-=a*f;Z-=b*f}
   for(let i=0;i<3;i++){const m=barriers.meet(X,Z,c.yaw,c.y,size,c.time);if(!m)break;X+=m.dx;Z+=m.dz}
   const again=world.level(X,Z,c.y);if(!again.R||again.best>margin(again.R,X,Z)+.02||barriers.meet(X,Z,c.yaw,c.y,size,c.time)||again.wall&&again.wall.dist<.85)return [0,0]
   c.x=X;c.z=Z;return [X-x,Z-z]
  }
 }
 return c
}

// Where two vehicles overlap most. Each is three circles: nose, middle and tail. The direction runs from b to a.
export function overlap(a,b){
 if(abs(a.y-b.y)>1.5||hypot(a.x-b.x,a.z-b.z)>a.size[1]+b.size[1]+1)return null
 const [ra,la]=a.size,[rb,lb]=b.size,wide=ra+rb,ea=max(0,la-ra),eb=max(0,lb-rb);let best=null
 for(const p of [ea,0,-ea])for(const q of [eb,0,-eb]){
  const ax=-sin(a.yaw)*p,az=-cos(a.yaw)*p,bx=-sin(b.yaw)*q,bz=-cos(b.yaw)*q,dx=a.x+ax-b.x-bx,dz=a.z+az-b.z-bz,d=hypot(dx,dz),deep=wide-d
  if(deep>0&&(!best||deep>best.deep))best={deep,nx:d>1e-4?dx/d:cos(b.yaw),nz:d>1e-4?dz/d:-sin(b.yaw),p,q}
 }
 return best
}
// Two vehicles that touch give each other a push and come apart. What one cannot move, because a wall stands there, the other has to.
export function bump(a,b){
 let touch=overlap(a,b);if(!touch)return false
 const {nx,nz,p,q}=touch,speed=c=>[-sin(c.yaw)*c.v+c.kx,-cos(c.yaw)*c.v+c.kz],[ax,az]=speed(a),[bx,bz]=speed(b),into=(ax-bx)*nx+(az-bz)*nz
 if(into<0){
  const j=-1.25*into/(1/a.weight+1/b.weight)
  for(const [c,s,o] of [[a,1,p],[b,-1,q]]){
   const dx=nx*s*j/c.weight,dz=nz*s*j/c.weight,fx=-sin(c.yaw),fz=-cos(c.yaw),along=dx*fx+dz*fz,rx=dx-along*fx,rz=dz-along*fz
   c.v=clamp(c.v+along,-8,max(c.top,abs(c.v)));c.kx+=rx;c.kz+=rz;const k=hypot(c.kx,c.kz);if(k>MOST){c.kx*=MOST/k;c.kz*=MOST/k}
   c.spin=clamp(c.spin+o*(rx*cos(c.yaw)-rz*sin(c.yaw))*-.16,-.9,.9)
  }
  if(-into>1.2){a.hit(into);b.hit(into)}
 }
 for(let i=0;i<4&&touch;i++){
  const {deep,nx,nz}=touch,far=deep+.004,share=b.weight/(a.weight+b.weight),[mx,mz]=a.shift(nx*far*share,nz*far*share),done=max(0,mx*nx+mz*nz)
  const [ux,uz]=b.shift(-nx*(far-done),-nz*(far-done)),left=far-done-max(0,-ux*nx-uz*nz)
  if(left>.002)a.shift(nx*left,nz*left)
  touch=overlap(a,b)
 }
 return true
}
