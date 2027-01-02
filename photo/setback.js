// Outlines of buildings and lines of streets come from different sources and do not always agree. A building that stands on a
// street is cut back to the edge of it, and goes only when next to nothing is left.
const {abs,max,min,hypot}=Math,KERB=.45
export const area=p=>{let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return abs(a/2)}
// The part of a polygon where side(x,z) >= 0. The side must be a straight line's distance.
function clip(p,side){
 const out=[];let b=p[p.length-1],e=side(b)
 for(const a of p){const d=side(a);if(d>=0!==e>=0){const f=e/(e-d);out.push([b[0]+(a[0]-b[0])*f,b[1]+(a[1]-b[1])*f])}if(d>=0)out.push(a);b=a;e=d}
 return out
}
const tidy=p=>{const q=p.filter((a,i)=>{const b=p[(i||p.length)-1];return hypot(a[0]-b[0],a[1]-b[1])>.08});return q.length>2?q.map(([x,z])=>[Math.round(x*100)/100,Math.round(z*100)/100]):[]}
// How much of the building stands on a street, in square metres. street: {x,z,u,v,d,w}
export function onStreet(p,t){
 const dx=(t.u-t.x)/t.d,dz=(t.v-t.z)/t.d,h=t.w/2,on=a=>(a[0]-t.x)*dx+(a[1]-t.z)*dz,q=a=>(a[0]-t.x)*dz-(a[1]-t.z)*dx
 let l=1e9,r=-1e9,n=1e9,f=-1e9;for(const a of p){const o=on(a),s=q(a);l=min(l,s);r=max(r,s);n=min(n,o);f=max(f,o)}
 if(l>=h||r<=-h||n>=t.d||f<=0)return 0
 let c=clip(p,a=>h-q(a));c=c.length&&clip(c,a=>h+q(a));c=c.length&&clip(c,a=>on(a));c=c.length&&clip(c,a=>t.d-on(a));return c.length>2?area(c):0
}
// Returns the same outline, a smaller one, or null. ends(t,last): does the street stop dead at this end?
export function setBack(p,streets,ends=()=>false){
 const whole=area(p),seen=new Set();let now=p
 for(let pass=0;pass<8;pass++){
  let worst=null,most=.35;for(const t of streets){const a=seen.has(t)?0:onStreet(now,t);if(a>most){most=a;worst=t}}
  if(!worst)break
  const t=worst,dx=(t.u-t.x)/t.d,dz=(t.v-t.z)/t.d,h=t.w/2+KERB,on=a=>(a[0]-t.x)*dx+(a[1]-t.z)*dz,q=a=>(a[0]-t.x)*dz-(a[1]-t.z)*dx
  const ways=[clip(now,a=>q(a)-h),clip(now,a=>-q(a)-h)];if(ends(t,true))ways.push(clip(now,a=>on(a)-t.d-KERB));if(ends(t,false))ways.push(clip(now,a=>-on(a)-KERB))
  now=tidy(ways.reduce((a,b)=>(b.length>2?area(b):0)>(a.length>2?area(a):0)?b:a));seen.add(t)
  if(now.length<3||area(now)<max(9,whole*.1))return null
 }
 return now
}
