// Where the market stalls of Pettah stand. No drawing here, so it can be tested without a browser.
// A stall stands on open ground behind the pavement of a main road, whatever buildings the map holds. Every choice comes from the map and
// fixed numbers, and a stall belongs to the map cell its middle stands in, so a row never depends on the order in which cells were loaded.
import {chance} from './furniture-rules.js'
const {sqrt,sin,cos,abs,min,max,floor,round,atan2,PI}=Math,hypot=(a,b)=>sqrt(a*a+b*b) // much faster than Math.hypot

export const MARKET={x0:-560,z0:-6100,x1:1100,z1:-4560}
export const inMarket=(x,z)=>z<MARKET.z1&&z>MARKET.z0&&x>=MARKET.x0&&x<MARKET.x1
// Metres from the edge of the road to the front of a stall. The pavement is 1.9 m wide, and goods may stand half a metre in front of a stall.
export const FRONT=2.6,APRON=.55,WALK=1.6
const FAST=/Expressway|Outer Circular|Elevated|Interchange/,fast=t=>FAST.test(t.n||''),main=t=>t.w>=9&&!fast(t),turned=a=>abs(atan2(sin(a),cos(a)))
const away=(x,z,a,b,c,d)=>{const u=c-a,v=d-b,l=u*u+v*v,t=l?min(1,max(0,((x-a)*u+(z-b)*v)/l)):0;return hypot(x-a-u*t,z-b-v*t)}
const within=(p,x,z)=>{let odd=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)odd=!odd}return odd}
const key=(x,z)=>round(x*10)+','+round(z*10)
// How full the rows are: unbroken round the heart of the market, thinning out towards the edge of the zone. None along the wall of the port.
const RAILED=/Olcott/
const PORT=/Wharf|Wijewardene|Port Access/
export const trade=(x,z,n='')=>PORT.test(n)?0:max(.12,min(1,1.55-hypot(x+20,(z+5040)*1.15)/620))

// The place street furniture keeps for a bus shelter on this side of a road piece, as metres from its start, or null. Same numbers as furniture-rules.js.
export function busStop(t,side){
 const q=chance(t.id,t.i,side+5);if(!(q<.13&&chance(t.id,t.i-1,side+5)>=.13&&t.d>=27))return null
 return (side>0?.26:.74)*t.d
}

// Lays out one cell. around: the loaded cells with this one and its neighbours. Yields between road pieces, so the work can be spread out.
export function* layStalls(i,j,around){
 const x0=i*160-45,z0=j*160-45,x1=x0+250,z1=z0+250,roads=new Map(),rails=[],solid=[],out=[]
 if(x1<MARKET.x0||x0>MARKET.x1||z1<MARKET.z0||z0>MARKET.z1)return out
 for(const c of around)for(const q of c.items){
  if(q.k==='r'){if(max(q.x,q.u)+q.w>x0&&min(q.x,q.u)-q.w<x1&&max(q.z,q.v)+q.w>z0&&min(q.z,q.v)-q.w<z1)roads.set(q.id+'.'+q.i,q)}
  else if(q.k==='t'){if(max(q.x,q.u)+9>x0&&min(q.x,q.u)-9<x1&&max(q.z,q.v)+9>z0&&min(q.z,q.v)-9<z1)rails.push(q)}
  else if((q.k==='b'||q.k==='w'||q.k==='g')&&q.p.length>2){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,z] of q.p){a=min(a,x);c=max(c,x);b=min(b,z);d=max(d,z)}if(c>x0&&a<x1&&d>z0&&b<z1)solid.push([a,b,c,d,q.p,q.k==='b'?.35:q.k==='w'?2.5:.2])}
 }
 const nodes=new Map();for(const t of roads.values())for(const k of [key(t.x,t.z),key(t.u,t.v)]){const l=nodes.get(k);l?l.push(t):nodes.set(k,[t])}
 const list=[...roads.values()].sort((a,b)=>a.id-b.id||a.i-b.i)
 for(const t of list){
  if(!main(t)||t.d<3.4)continue
  yield
  const S=sin(t.a),C=cos(t.a),beside=(a,b,c,d,k)=>c+k>min(t.x,t.u)&&a-k<max(t.x,t.u)&&d+k>min(t.z,t.v)&&b-k<max(t.z,t.v)
  const R=list.filter(r=>r!==t&&beside(min(r.x,r.u),min(r.z,r.v),max(r.x,r.u),max(r.z,r.v),r.w+20)),parallel=R.filter(r=>r.w>=9&&min(turned(r.a-t.a),turned(r.a-t.a+PI))<.5),beside_=solid.filter(q=>beside(q[0],q[1],q[2],q[3],20))
  for(const side of [1,-1]){
   // What reaches into the strip behind this pavement. u runs along the road, v out from the fronts.
   const U=(x,z)=>(x-t.x)*S+(z-t.z)*C,V=(x,z)=>side*((x-t.x)*C-(z-t.z)*S)-t.w/2-FRONT,near=[],ways=[],span=[]
   for(const q of beside_){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [x,z] of q[4]){const u=U(x,z),v=V(x,z);a=min(a,u);b=max(b,u);c=min(c,v);d=max(d,v)}const k=q[5];if(d>-k&&c<3.4+k&&b>-k&&a<t.d+k)near.push([...q,a-k,b+k,c])}
   for(const r of R){const v=V(r.x,r.z),w=V(r.u,r.v),k=r.w/2+3;if(max(v,w)>-k-1&&min(v,w)<3.4+k){ways.push(r);const a=U(r.x,r.z),b=U(r.u,r.v);span.push([r,min(a,b)-k-4,max(a,b)+k+4])}}
   const at=(s,o)=>[t.x+S*s+side*C*(t.w/2+o),t.z+C*s-side*S*(t.w/2+o)]
   // Stretches kept free: junction mouths with their crossings, and the bus stop.
   const shut=[],stop=busStop(t,side);if(stop!==null)shut.push([stop-6.2,stop+6.2])
   for(const [n,s0] of [[nodes.get(key(t.x,t.z)),0],[nodes.get(key(t.u,t.v)),t.d]]){
    let keep=0
    for(const q of n){
     if(q===t)continue
     const here=key(q.x,q.z)===(s0?key(t.u,t.v):key(t.x,t.z)),b=q.a+(here?0:PI),bend=atan2(sin(b-t.a),cos(b-t.a));if(min(abs(bend),PI-abs(bend))<.5)continue
     if(bend*side>0)keep=max(keep,q.w/2+4.5);if(n.length>2&&q.w>=10)keep=max(keep,q.w/2+9) // a crossing may lie here
    }
    if(keep)shut.push(s0?[t.d-keep,1e9]:[-1e9,keep])
   }
   let now=[],by=[];const free=(x,z,own)=>{
    for(const [r] of by){const d=away(x,z,r.x,r.z,r.u,r.v)-r.w/2;if(d<(r.w>=9?FRONT-.25:r.w>=5?1.4:.7)||r.w>=9&&!fast(r)&&d<own-.01)return false} // ground belongs to the nearest main road, so two rows never meet
    for(const r of rails)if(away(x,z,r.x,r.z,r.u,r.v)<4.2)return false
    for(const [a,b,c,d,p,k] of now){if(x<a-k||x>c+k||z<b-k||z>d+k)continue;if(within(p,x,z))return false;for(let n=0,m=p.length-1;n<p.length;m=n++)if(away(x,z,p[m][0],p[m][1],p[n][0],p[n][1])<k)return false}
    return true
   }
   // Ground between two carriageways is a middle strip, not a market.
   const middle=s=>{for(const o of t.d<11?[3,7,11,15,19]:[3,6,9,12]){const [x,z]=at(s,o);for(const r of parallel)if(away(x,z,r.x,r.z,r.u,r.v)<r.w/2)return true}return false}
   const fits=(s,w,deep)=>{
    now=near.filter(q=>q[6]<s+w&&q[7]>s);by=span.filter(q=>q[1]<s+w&&q[2]>s)
    for(const o of [0,deep/2,deep])for(let k=0;k<=4;k++){const [x,z]=at(s+w*k/4,FRONT+o);if(!free(x,z,FRONT+o))return false}
    for(const k of [.1,.5,.9]){const [x,z]=at(s+w*k,FRONT-APRON);for(const [r] of by)if(away(x,z,r.x,r.z,r.u,r.v)-r.w/2<(r.w>=9?WALK:.9))return false}
    // A corner of a building may reach in between the points above.
    for(const [,,,,p] of now)for(const [x,z] of p){const u=U(x,z)-s,v=V(x,z);if(u>-.2&&u<w+.2&&v>-.2&&v<deep+.2)return false}
    return true
   }
   let s=.15,n=0
   while(s<t.d-2.1){
    const r=k=>chance(t.id,t.i*64+n,k*2+(side>0?1:0)+900),w=min(2.3+2.1*r(1)*r(2)+.5*r(3),t.d-s-.1);n++
    const bar=shut.find(q=>s<q[1]&&s+w>q[0]);if(bar){s=bar[1]+.05;continue}
    if(middle(s+w/2)){s+=4;continue}
    // Away from the heart of the market the stalls stand in short runs, and whole stretches have none.
    const run=floor(s/22),[mx,mz]=at(s,FRONT);if(chance(t.id,t.i*64+run,side+777)>=trade(mx,mz,t.n)){s=(run+1)*22+.05;continue}
    let deep=0;for(const q of [2.7+.6*r(4),2.2,1.7,1.2,.8])if(fits(s,w,q)){deep=q;break}
    if(!deep){s+=.9;continue}
    // With a building close behind, its shops should be seen: there people sell from sheets and boxes on the ground, with gaps between them.
    const open=deep>1.6&&!near.some(q=>q[5]===.35&&q[6]<s+w&&q[7]>s&&q[8]<7.5),kind=open?'stall':'mat';if(!open&&r(7)<.24){s+=w+.4;continue}
    const [x,z]=at(s+w/2,FRONT)
    if(floor(x/160)===i&&floor(z/160)===j&&inMarket(x,z))out.push({kind,x,z,turn:side>0?t.a-PI/2:t.a+PI/2,w,deep,key:Math.imul(t.id|0,73856093)^Math.imul(t.i*64+n,19349663)^side,under:R.some(q=>fast(q)&&away(x,z,q.x,q.z,q.u,q.v)<q.w/2+8),road:t,side,s:s+w/2})
    s+=w+(r(5)<.07?1.1+r(6):.05+.14*r(6)) // now and then an alley
   }
   // Steel railings along Olcott Mawatha: between the road and the pavement, and down the middle of the two carriageways.
   if(RAILED.test(t.n||'')){
    const k=max(1,round(t.d/2.5)),w=t.d/k,add=(s,o,middle)=>{const [x,z]=at(s,o);if(floor(x/160)===i&&floor(z/160)===j&&inMarket(x,z))out.push({kind:'rail',middle,x,z,turn:side>0?t.a-PI/2:t.a+PI/2,w,deep:0,key:0,road:t,side,s})}
    for(let n=0;n<k;n++){
     const s=(n+.5)*w;if(shut.some(q=>s+w/2>q[0]+2&&s-w/2<q[1]-2))continue
     const x=t.x+S*s,z=t.z+C*s;let o=null,by=null;for(const r of parallel){const u=r.u-r.x,v=r.v-r.z,k=min(1,max(0,((x-r.x)*u+(z-r.z)*v)/(u*u+v*v))),d=V(r.x+u*k,r.z+v*k)+FRONT+t.w/2,e=abs(U(r.x+u*k,r.z+v*k)-s);if(d>4&&e<.6&&d<t.w/2+r.w/2+9&&(o===null||d<o)){o=d;by=r}}
     if(by){if(t.id<by.id||t.id===by.id&&t.i<by.i)add(s,(o-by.w/2-t.w/2)/2,true)}
     else if(chance(t.id,t.i*64+(n>>2),side+1500)>.3){const [a,b]=at(s,.3);if(ways.every(r=>away(a,b,r.x,r.z,r.u,r.v)>r.w/2+.2))add(s,.3,false)}
    }
   }
  }
 }
 return out
}
// The four corners of a stall, for tests and for finding out what stands at a point. u runs along the front, v out to the road.
export const spotOf=({x,z,turn},u,v)=>{const c=cos(turn),s=sin(turn);return [x+c*u+s*v,z-s*u+c*v]}
export const corners=(q,front=0)=>[[-q.w/2,front],[q.w/2,front],[q.w/2,-q.deep],[-q.w/2,-q.deep]].map(([u,v])=>spotOf(q,u,v))
