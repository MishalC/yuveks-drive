// Which road is under a wheel, when roads lie above each other. No drawing here, so the game, the map script and the tests share it.
// A raised road piece carries h0 and h1, its height at both ends, and m0 and m1, how its ends are cut where the road bends.
const {hypot,min,max,abs,floor}=Math
export const DECK=1.2,CLEAR=5.2,PIECE=12
// From this step up, the next road is a wall and not a way.
export const STEP=.45
const clamp=(v,a,b)=>v<a?a:v>b?b:v

// Height of the surface of piece t at a point. The same cut at a bend serves both pieces, so the height runs on without a step.
export function heightOn(t,x,z){
 if(t.h0===undefined)return 0
 const ux=(t.u-t.x)/t.d,uz=(t.v-t.z)/t.d,px=x-t.x,pz=z-t.z,s=px*ux+pz*uz,o=clamp(px*uz-pz*ux,-t.w,t.w),a=o*t.m0,b=t.d+o*t.m1
 return t.h0+(t.h1-t.h0)*(b-a>.5?clamp((s-a)/(b-a),0,1):clamp(s/t.d,0,1))
}
// How far a point lies past the cut ends of t, in metres. The round end of a piece is still road, but the next piece knows its height better.
function past(t,x,z){const ux=(t.u-t.x)/t.d,uz=(t.v-t.z)/t.d,px=x-t.x,pz=z-t.z,s=px*ux+pz*uz,o=t.h0===undefined?0:clamp(px*uz-pz*ux,-t.w,t.w);return max(0,o*(t.m0||0)-s,s-t.d-o*(t.m1||0))}
// How far t reaches past its edge on the ground: the foot of its bank, or the room a deck keeps around it.
export const skirt=t=>t.h0===undefined||max(t.h0,t.h1)<.3?0:t.deck||t.left&&t.right?2.2:max(2.2,max(t.h0,t.h1)*1.5+.8)
// The same for the side of t that a point lies on. A wall needs less room than a slope.
export const foot=(t,x,z)=>t.h0===undefined?0:((x-t.x)*(t.v-t.z)>(z-t.z)*(t.u-t.x)?t.left:t.right)?min(2.2,skirt(t)):skirt(t)

// Cuts a map road into the pieces the game drives on. road holds what every piece shares, points the map row, and raised its entry in map/raised.json:
// [heights in centimetres at every piece end, [width, first, last map point], what each piece stands on, bend at the start, bend at the end, pillars]
// A flat road comes out exactly as the map has it. An entry that starts with 0 only makes a flat road narrower.
export function cut(road,points,raised){
 const out=[],h=raised?.[0],fit=raised?.[1]
 let n=0
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],a=Math.atan2(u-x,v-z),d=hypot(u-x,v-z);if(d<=.05)continue
  const w=fit&&i>=fit[1]&&i<=fit[2]?fit[0]:road.w,wide=w===road.w?{}:{W:road.w}
  if(!h){out.push({...road,...wide,x,z,u,v,a,d,w,i});continue}
  const K=Math.ceil(d/PIECE);let any=false;for(let k=0;k<=K;k++)any||=h[n+k]>0
  if(!any){n+=K;out.push({...road,...wide,x,z,u,v,a,d,w,i:out.length+1});continue}
  for(let k=1,X=x,Z=z;k<=K;k++,n++){
   const U=k===K?u:x+(u-x)*k/K,V=k===K?v:z+(v-z)*k/K,t={...road,...wide,x:X,z:Z,u:U,v:V,a,d:hypot(U-X,V-Z),w,i:out.length+1};X=U;Z=V
   if(h[n]||h[n+1]){const c=parseInt(raised[2][n],36)||0;Object.assign(t,{h0:h[n]/100,h1:h[n+1]/100,m0:0,m1:0,deck:c>8,left:c%9%3,right:floor(c%9/3)})
    if(raised[5])for(let j=0;j<raised[5].length;j+=2)if(raised[5][j]>=n&&raised[5][j]<n+1)(t.posts??=[]).push([(raised[5][j]-n)*t.d,raised[5][j+1]])}
   out.push(t)
  }
 }
 // Two pieces that meet at a bend are cut along the same line.
 if(h){for(let i=1;i<out.length;i++){const a=out[i-1],b=out[i],ax=(a.u-a.x)/a.d,az=(a.v-a.z)/a.d,bx=(b.u-b.x)/b.d,bz=(b.v-b.z)/b.d,c=1+ax*bx+az*bz;if(c<.3)continue;const m=-(bx*az-bz*ax)/c;if(a.h0!==undefined)a.m1=m;if(b.h0!==undefined)b.m0=-m}
  if(out[0]?.h0!==undefined)out[0].m0=raised[3];if(out.at(-1)?.h0!==undefined)out.at(-1).m1=raised[4]}
 return out
}

// The closest road edge for something at height y. hits: what the road index found around the point.
// best, R, X, Z: as near() in main.js. y: the height of the road there, eased between pieces that overlap.
// wall: the side of a bank, a ramp or a low deck that stands in the way.
export function nearAt(hits,x,z,y){
 let best=1e6,R,X,Z,wall=null,sum=0,all=0,low=1e6,lowY=0
 for(const {t} of hits){
  const f=clamp(((x-t.x)*(t.u-t.x)+(z-t.z)*(t.v-t.z))/t.d**2,0,1),u=t.x+f*(t.u-t.x),v=t.z+f*(t.v-t.z),dist=hypot(x-u,z-v)-t.w/2,h=heightOn(t,x,z),off=abs(h-y)
  if(off>STEP){if(h>y&&dist<1.2&&(!t.deck||h-y<DECK+1.7)&&(!wall||dist<wall.dist))wall={dist,X:u,Z:v,t};continue}
  if(dist<best){best=dist;R=t;X=u;Z=v}
  // Where two roads overlap, the one the wheels are deepest in counts most, and the upper one a little more.
  if(dist<.02){const k=min(4,.02-dist)**1.7*Math.exp((h-y)*5)*(1.01-off/STEP)**2*(.002+max(0,1-past(t,x,z)/1.5)**2);sum+=h*k;all+=k}else if(dist<low){low=dist;lowY=h}
 }
 return {best,R,X,Z,wall,y:all?sum/all:R?lowY:y}
}
// The height to start at: the lowest road surface under a point.
export function floorOf(hits,x,z){let y=1e6;for(const {t} of hits){const f=clamp(((x-t.x)*(t.u-t.x)+(z-t.z)*(t.v-t.z))/t.d**2,0,1);if(hypot(x-t.x-f*(t.u-t.x),z-t.z-f*(t.v-t.z))<t.w/2+.5)y=min(y,heightOn(t,x,z))}return y<1e6?y:0}
// The underside of the lowest deck above a point that is higher than y.
export function roofOf(hits,x,z,y,room=1){let top=1e6;for(const {t} of hits){if(!t.deck)continue;const f=clamp(((x-t.x)*(t.u-t.x)+(z-t.z)*(t.v-t.z))/t.d**2,0,1);if(hypot(x-t.x-f*(t.u-t.x),z-t.z-f*(t.v-t.z))>t.w/2+room)continue;const h=heightOn(t,x,z)-DECK;if(h>y+1.2)top=min(top,h)}return top}
// Is the road that runs in direction dx, dz through a point of its own centre line on another level than y? The route guidance asks this: a flyover and the road below it are one line on the map.
export function apart(hits,x,z,dx,dz,y){let off=1e6;const D=hypot(dx,dz)||1;for(const {t} of hits){const ux=(t.u-t.x)/t.d,uz=(t.v-t.z)/t.d,s=(x-t.x)*ux+(z-t.z)*uz;if(s<-1||s>t.d+1||abs((x-t.x)*uz-(z-t.z)*ux)>.8||abs(ux*dx+uz*dz)<.97*D)continue;off=min(off,abs(heightOn(t,x,z)-y))}return off<1e6&&off>2.2}
// How steep piece t climbs towards its far end, as a part of its length.
export const grade=t=>t.h0===undefined?0:(t.h1-t.h0)/t.d
// How far inside the edge a vehicle stays: a barrier stands on a raised road, a kerb on the ground.
export const margin=(t,x,z)=>t?.h0===undefined?.52:.52-1.3*min(1,heightOn(t,x,z)/.5)
// Roads that are only for fast traffic: no people, no stalls, no parking.
export const fast=t=>/^motorway/.test(t.type||'')
