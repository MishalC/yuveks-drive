// Where vehicles stand along the kerb. Worked out once for each piece of road from its own place on the map, so a street looks the
// same on every visit. Nothing stands on a junction, a crossing, a railway, a bus stop or the spot where the player starts.
import {BUS,TUK,HATCH,LORRY,STOOD,KEI,MICRO} from './traffic-shapes.js'
const {sin,cos,abs,hypot,min,max,atan2}=Math

// What stands where: [kind, share]. Small cars fill the side streets, three-wheelers and vans the main roads.
const MAIN=[[TUK,30],[KEI,14],[HATCH,11],[MICRO,12],[0,5],[1,7],[3,7],[STOOD,7],[LORRY,4],[BUS,3]],TOWN=[[TUK,30],[KEI,17],[HATCH,13],[MICRO,11],[0,6],[1,7],[STOOD,12],[LORRY,3]],LANE=[[KEI,21],[HATCH,19],[0,9],[1,12],[TUK,18],[MICRO,11],[STOOD,9]]
// The market streets of Pettah: buses wait in line, vans and lorries unload, and three-wheelers and motorbikes take what is left.
const MARKET=[[TUK,31],[3,12],[MICRO,13],[LORRY,11],[STOOD,18],[KEI,8],[HATCH,7]],QUEUE=[[BUS,44],[TUK,19],[3,9],[MICRO,8],[LORRY,7],[STOOD,13]],LINES=[0,2,6,5,1,0,2] // most buses there are blue and white
const HALF={[BUS]:4.7,[TUK]:1.25,[HATCH]:1.72,[LORRY]:2.65,[STOOD]:.95,[KEI]:1.7,[MICRO]:1.72,0:2.15,1:2.3,2:2.3,3:2.4},WIDE={[BUS]:1.12,[TUK]:.64,[HATCH]:.74,[LORRY]:.92,[STOOD]:.35,[KEI]:.74,[MICRO]:.74,0:.8,1:.93,2:.86,3:.88}

// Expressways: no three-wheelers or motorbikes on them, and nobody stands at the side. Told by the kind of road, or by name where the map does not say.
export const expressway=t=>t.fast??=/^motorway/.test(t.type||t.highway||'')||/Expressway|Outer Circular Highway|Port Access Elevated|Golden Gate Kalyani/i.test(t.n||'')

export function createKerb({fleet,roadIndex,rails,paint,stops,street,height,origin,built,market}){
 const off=(t,x,z)=>{const f=min(1,max(0,((x-t.x)*(t.u-t.x)+(z-t.z)*(t.v-t.z))/(t.d*t.d)));return hypot(x-t.x-f*(t.u-t.x),z-t.z-f*(t.v-t.z))}
 // The stretches of this road where nobody may stand, as [from, to] along it, for one side.
 function kept(t){
  const no=[];for(const [X,Z,back] of [[t.x,t.z,0],[t.u,t.v,1]]){
   const lights=t.w>=9&&paint?.lights(X,Z)===true,stripes=paint?.crossing(t,X,Z),reach=max(lights?13:0,stripes==null?0:stripes+4.5);if(reach)no.push(back?[t.d-reach,t.d]:[0,reach])}
  return no
 }
 const clear=(t,x,z,half)=>{
  for(const {t:q} of roadIndex.search({minX:x-16,minY:z-16,maxX:x+16,maxY:z+16})){
   if(q===t)continue
   if(q.kerb)for(const m of q.kerb)if(hypot(m.position.x-x,m.position.z-z)<half+m.half+.15)return false
   const joined=q.x===t.x&&q.z===t.z||q.u===t.u&&q.v===t.v?-1:q.x===t.u&&q.z===t.v||q.u===t.x&&q.v===t.z?1:0,gap=off(q,x,z)-q.w/2
   // the same street a piece or two further on is not a road that crosses it
   const ahead=joined?cos(q.a-t.a)*joined>.94:abs(cos(q.a-t.a))>.97&&abs(q.w-t.w)<.6&&abs((x-q.x)*cos(q.a)-(z-q.z)*sin(q.a))<q.w/2+.4
   if(ahead?gap<-q.w*.5-.2:gap<(!joined&&abs(cos(q.a-t.a))>.97?1.4:half+(q.w<6?.4:q.w<9?1.6:4)))return false
  }
  for(const q of rails())if(off(q,x,z)<half+5)return false
  return true
 }
 // A street on the map is cut into short pieces. A long vehicle may reach over the end of one where the street runs straight on, and
 // keeps clear there too. Gives the kept stretches of the pieces before and after, measured along this one.
 function beyond(t){
  const no=[],run=[false,false]
  for(const [X,Z,end] of [[t.x,t.z,0],[t.u,t.v,1]])for(const {t:q} of roadIndex.search({minX:X,minY:Z,maxX:X,maxY:Z})){
   if(q===t)continue
   const way=q.x===X&&q.z===Z?1:q.u===X&&q.v===Z?-1:0,on=way*(end?1:-1);if(!way||cos(q.a-t.a)*on<.97||abs(q.w-t.w)>.6)continue
   run[end]=true;for(const [a,b] of kept(q)){const [u,v]=way>0?[a,b]:[q.d-b,q.d-a];no.push(end?[t.d+u,t.d+v]:[-v,-u])}
  }
  return {no,run}
 }
 function plan(t){
  const out=[];if(t.d<5||t.w<6||expressway(t))return out
  let seed=(abs(Math.round(t.x*31+t.z*17+t.u*7+t.v*13))%2147483646)+1;const roll=()=>(seed=seed*16807%2147483647)/2147483647;roll()
  const F=[sin(t.a),cos(t.a)],S=[cos(t.a),-sin(t.a)],no=kept(t),packed=!!market&&hypot((t.x+t.u)/2-market[1],(t.z+t.v)/2-market[2])<620,list=packed?t.w>=12?QUEUE:MARKET:t.w>=10?MAIN:t.w>=9?TOWN:LANE,total=list.reduce((n,[,w])=>n+w,0)
  const ends=packed&&t.w>=12?beyond(t):null,lone=roll()<.5?1:-1,sideOf=e=>e===lone
  const draw=()=>{let n=roll()*total;for(const [k,w] of list)if((n-=w)<0)return k;return KEI}
  for(const side of t.one==='yes'?[1]:[1,-1]){
   if(t.n==='Marine Drive'&&side*S[0]<0)continue // the sea side stays open
   // A lane has room for one row, so each piece picks its side.
   if(t.w<9&&!sideOf(side))continue
   const faced=[.2,.5,.8].filter(f=>built(t.x+F[0]*t.d*f+S[0]*side*t.w/2,t.z+F[1]*t.d*f+S[1]*side*t.w/2,S[0]*side,S[1]*side)).length,busy=packed?1:(t.w>=9?.42:.3)+faced*.2
   let s=.15+roll()*2,left=roll()<busy*.6?1+Math.floor(roll()*4):0,stand=left>2&&roll()<(packed&&t.w>=12?.2:.5),last=0
   while(s<t.d){
    if(left<1){ // a gap, then the next few that stand together
     s+=packed?.3+roll()*(t.w>=9?2.6:5):(t.w>=9?1.5+roll()*9:3+roll()*17)/busy;left=packed?2+Math.floor(roll()*5):1+Math.floor(roll()*roll()*8);stand=roll()<(packed&&t.w>=12?.16:t.w>=9?.27:.12);if(stand)left=3+Math.floor(roll()*4)
     if(s>=t.d)break}
    let kind=stand?TUK:draw();if(kind===BUS&&(t.w<12||!packed&&left>2))kind=TUK
    // A bus seldom waits alone here.
    if(packed&&last===BUS&&t.w>=12&&roll()<.45)kind=BUS
    last=kind
    const bikes=kind===STOOD,n=bikes?2+Math.floor(roll()*4):1;left--;if(bikes)s+=.4 // they stand at an angle
    const fail=s;let stood=0
    for(let i=0;i<n;i++){
     const long=ends&&kind===BUS,half=bikes?.42:HALF[kind],c=long&&!out.length&&ends.run[0]?max(s+.3,half-4):s+half;s+=half*2+(bikes?i===n-1?.55:.12:packed?.35+roll()*.5:.55+roll()*(stand?.5:1.5));if(long&&ends.run[1]?c>t.d:c+half>t.d-.1){s=kind===STOOD||kind===TUK?1e9:fail+.9;break} // a smaller one may still fit
     if(long&&ends.no.some(([a,b])=>c+half>a&&c-half<b))continue
     if(no.some(([a,b])=>c+half>a&&c-half<b))continue
     // On a wide road they stand at the edge of the carriageway, on a narrower one with two wheels up on the kerb.
     const q=bikes?t.w/2-.55:t.w>=12?t.w/2-WIDE[kind]-(kind===BUS?.03:.18-roll()*.12):t.w/2+(t.w<9?.5:.3)-WIDE[kind]+roll()*.08
     const X=t.x+F[0]*c+S[0]*side*q,Z=t.z+F[1]*c+S[1]*side*q;if(!clear(t,X,Z,bikes?1:half))continue
     const wrong=!stand&&!bikes&&kind!==BUS&&roll()<.09,n_=Math.floor(roll()*9973),m=fleet.make(kind,packed&&kind===BUS?n_*7+LINES[n_%7]:n_),turn=(side>0?0:Math.PI)+(wrong?Math.PI:0)
     m.rotation.y=t.a+turn+(bikes?-1.05+roll()*.16:(roll()-.5)*(t.w<9?.07:.035));m.userData.still=true
     const K=WIDE[kind]*.86*side,a=height(X+S[0]*K,Z+S[1]*K),b=height(X-S[0]*K,Z-S[1]*K),tilt=bikes?0:atan2(a-b,abs(K)*2)*(wrong?-1:1)
     m.position.set(X,bikes?height(X,Z)+.02:(a+b)/2+.02,Z);fleet.place(m,tilt);m.half=half;out.push(m);stood++
    }
    if(packed&&!stood&&s<1e9){s=min(s,fail+.9);left++} // nothing fits here, so the next one is tried a step further on
   }
  }
  return out
 }
 const waiting=[];let first=true
 return {
  // Lists the nearest standing vehicles. Streets seen for the first time are worked out a few at a time.
  update(x,z,roads){
   const began=performance.now(),list=[];waiting.length=0
   for(const t of roads){if(t.w<6)continue;const far=off(t,x,z);if(far>150)continue;if(t.kerb)list.push(...t.kerb);else waiting.push([far,t])}
   waiting.sort((a,b)=>a[0]-b[0]);for(const [,t] of waiting){if(!first&&performance.now()-began>2.5)break;list.push(...t.kerb=plan(t))}
   if(street)for(const q of street.spots){const m=q.stood??=fleet.make([HATCH,KEI,1,MICRO][Math.round(abs(q.x*3+q.Z))%4],Math.round(abs(q.x*7+q.Z)));if(!m.still){m.still=m.userData.still=true;m.position.set(q.x,height(q.x,q.Z)+.02,q.Z);m.rotation.y=q.a;fleet.place(m)}list.push(m)}
   const took=performance.now()-began;if(first)fleet.stats.first=took;else fleet.stats.plan=max(fleet.stats.plan||0,took);first=false
   const own=street?street.spots:[],halts=stops()
   fleet.parked.length=0
   for(const m of list){const p=m.position;m.near=hypot(p.x-x,p.z-z);if(m.near>150)continue
    if(!m.still&&(hypot(p.x-origin[1],p.z-origin[2])<8.5||halts.some(h=>hypot(h.x-p.x,h.z-p.z)<10+(m.half||2))||own.some(q=>hypot(q.x-p.x,q.Z-p.z)<5)))continue
    fleet.parked.push(m)}
   fleet.parked.sort((a,b)=>a.near-b.near);if(fleet.parked.length>100)fleet.parked.length=100
   for(const m of fleet.parked)m.visible=true
  }
 }
}
