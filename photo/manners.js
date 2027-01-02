// How traffic behaves around the player. It looks along the road it will take, not in a circle: it keeps driving when its lane is
// clear, steers round when there is room on either side, and waits when there is none, in a queue and at a red light.
// Everything is measured along the way a vehicle drives: s forwards in metres, q to its own side of the middle of the road.
const {sin,cos,abs,min,max}=Math,clamp=(v,a,b)=>max(a,min(b,v))
// Where a point lies along a path. path: pieces of road {t,dir,from}, `from` being the metres driven before the piece begins.
export function sight(path,x,z){
 let best=null
 for(const {t,dir,from} of path){
  const dx=x-t.x,dz=z-t.z,a=sin(t.a),b=cos(t.a),on=dx*a+dz*b,p=dir>0?on:t.d-on,q=(dx*b-dz*a)*dir,over=max(0,-p,p-t.d),score=abs(q)+over*3
  if(!best||score<best.score)best={s:from+p,q,t,dir,over,score}
 }
 return best
}
// The size and speed of something that stands or drives at an angle `facing`, as seen along the road piece it was found on.
export function extent(at,half,long,facing,speed){
 const a=at.t.a+(at.dir<0?Math.PI:0),c=cos(facing-a),n=sin(facing-a)
 return {...at,wide:half*abs(c)+long*abs(n),long:long*abs(c)+half*abs(n),along:speed*c,aside:speed*n,same:c}
}
// car keeps {dodge, aim, side}. me: {s,lane,half,long,speed}. Returns how fast to go, from 0 to 1.
// still: seconds the player has stood. around() is asked only when the player is in the way: {others, queue: the player waits at a
// red light or behind others, lines: q of railings and strips}.
export function manners(car,me,you,around,{width,still=0,room=1.72},dt){
 const {s,lane,half,long,speed}=me,gap=you.s-s-you.long-long,need=max(room,half+you.wide+.3),now=lane+(car.dodge||0),closing=max(0,speed-you.along)
 let aim=0,go=1
 const gone=s-long-you.s-you.long>.6,near=gap<clamp(12+closing*2.2,16,62)
 if(!gone&&near){
  const inway=q=>abs(you.q-q)<need-.02,crossing=abs(you.aside)>1.5&&abs(you.along)<4
  const moving=you.same>.5&&you.along>2.2,patient=you.same>.5?1.5:you.same>-.5?.8:0
  if(inway(lane)){
   let best=null,score=1/0;const {others,queue,lines}=!crossing&&!moving&&(still>=patient||car.side)?around():{queue:true}
   if(!queue)for(const side of [1,-1]){
    const q=you.q+side*(need+.12);if(abs(q)+half>width/2-.1||lines.some(l=>(l-lane)*(l-q)<0))continue
    if(others.some(o=>(abs(o.q-q)<o.wide+half+.25||abs(o.aim-q)<o.wide+half+.25)&&o.s+o.long>s-long-.5&&!(o.same>.5&&o.along>.5&&o.s>s)&&o.s-o.long<you.s+you.long+long+4+max(0,-o.along)*3))continue
    const v=abs(q-now)+(q<0?.8:0)-(car.side===side?.9:0);if(v<score){score=v;best=side;aim=q-lane}
   }
   car.side=best;if(!best)aim=gap<3?car.dodge||0:0
  }else car.side=null
  // Predicts half a second ahead, so that it also brakes for a vehicle that is about to cut in.
  if(inway(now)||crossing&&inway(lane)||gap>0&&abs(you.aside)>.6&&inway(now-you.aside*.5)){
   const stop=you.same>.5&&!car.side?11:1
   go=clamp((gap-stop)/(car.side?max(2,(need-abs(you.q-now))*3.2):14),0,1)
  }else if(gap<7&&abs(you.q-now)<need+.6)go=.55
 }else car.side=null
 car.aim=aim
 const d=aim-(car.dodge||0),rate=min(3,.45+.32*speed*go),move=clamp(d,-rate*dt,rate*dt)
 car.dodge=abs((car.dodge||0)+move)<.005&&!aim?0:(car.dodge||0)+move;car.slant=(car.slant||0)+(clamp(move/dt/max(2.2,speed*go),-.38,.38)-(car.slant||0))*min(1,dt*6)
 return go
}
