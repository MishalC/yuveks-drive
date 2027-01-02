// The road network of the whole map: reading docs/map/net.dat, snapping a point to a road, and finding a drive.
// No page or worker code here, so route.test.mjs runs it in Node. Positions are metres, x east and z south.
// Road class: 0 motorway and trunk, 1 primary, 2 secondary, 3 tertiary, 4 residential, 5 lanes and service.
// The search adds length times this, so main roads win unless a side road is much shorter.
// Motorbikes and three-wheelers are not allowed on expressways. Same names as in photo/kerb.js.
export const FAST=/Expressway|Outer Circular Highway|Port Access Elevated|Golden Gate Kalyani/i
const COST=[1,1.1,1.2,1.35,1.75,2.2],CELL=200,{hypot,atan2,abs,floor,round,min,max,sin,cos,PI}=Math

export function decode(data){
 let at=data.indexOf(10);const head=JSON.parse(new TextDecoder().decode(data.subarray(0,at)));at++
 const get=()=>{let n=0,m=1,b;do{b=data[at++];n+=(b&127)*m;m*=128}while(b&128);return n},signed=()=>{const n=get();return n%2?-(n+1)/2:n/2}
 let u=0,v=0
 const line=unit=>{const n=get(),p=new Float64Array(n*2);let a=u,b=v;for(let i=0;i<n;i++){a+=signed();b+=signed();if(!i){u=a;v=b}p[i*2]=a/unit;p[i*2+1]=b/unit}return p}
 const roads=[]
 for(let i=0;i<head.counts.roads;i++){const f=get(),name=get(),p=line(10);roads.push({c:floor(f/3),one:f%3,name,p})}
 const shapes=k=>{const out=[];for(let i=0;i<head.counts[k];i++)out.push(line(1));return out}
 return {names:head.names,roads,rail:shapes('t'),water:shapes('w'),parks:shapes('g')}
}

// Roads join where points match. An edge is the stretch of one road between two junctions.
export function graph(net){
 const key=(x,z)=>(round(x*10)+1e6)*4e6+round(z*10)+2e6,uses=new Map()
 for(const {p} of net.roads)for(let i=0;i<p.length;i+=2){const k=key(p[i],p[i+1]),ends=i===0||i===p.length-2?2:1;uses.set(k,(uses.get(k)||0)+ends)}
 const id=new Map(),edges=[],out=[],into=[]
 const node=(x,z)=>{const k=key(x,z);let n=id.get(k);if(n===undefined){n=out.length;id.set(k,n);out.push([]);into.push([])}return n}
 for(const road of net.roads){
  const p=road.p;let start=0,len=0
  for(let i=2;i<p.length;i+=2){
   len+=hypot(p[i]-p[i-2],p[i+1]-p[i-1])
   if(i<p.length-2&&uses.get(key(p[i],p[i+1]))<2)continue
   const a=node(p[start],p[start+1]),b=node(p[i],p[i+1]),e={a,b,road,from:start/2,to:i/2,len,ok:false},n=edges.length
   edges.push(e)
   if(road.one!==2){out[a].push([b,n,1]);into[b].push(a)}
   if(road.one!==1){out[b].push([a,n,0]);into[a].push(b)}
   start=i;len=0
  }
 }
 // Trips only use the part of the network you can both leave and come back to: the largest strongly connected part.
 const count=out.length,seen=new Uint8Array(count),order=[]
 for(let s=0;s<count;s++){
  if(seen[s])continue
  const stack=[[s,0]];seen[s]=1
  while(stack.length){const top=stack.at(-1),list=out[top[0]];if(top[1]<list.length){const t=list[top[1]++][0];if(!seen[t]){seen[t]=1;stack.push([t,0])}}else{order.push(top[0]);stack.pop()}}
 }
 const part=new Int32Array(count).fill(-1),size=[]
 for(let i=count-1;i>=0;i--){
  const s=order[i];if(part[s]>=0)continue
  const c=size.length,stack=[s];part[s]=c;size.push(0)
  while(stack.length){const n=stack.pop();size[c]++;for(const t of into[n])if(part[t]<0){part[t]=c;stack.push(t)}}
 }
 let main=0;for(let c=1;c<size.length;c++)if(size[c]>size[main])main=c
 const grid=new Map()
 edges.forEach((e,n)=>{
  e.ok=part[e.a]===main&&part[e.b]===main
  if(!e.ok)return
  const p=e.road.p
  for(let i=e.from;i<e.to;i++){
   const x=p[i*2],z=p[i*2+1],u=p[i*2+2],v=p[i*2+3]
   for(let I=floor(min(x,u)/CELL);I<=floor(max(x,u)/CELL);I++)for(let J=floor(min(z,v)/CELL);J<=floor(max(z,v)/CELL);J++){
    const k=I*10000+J;let c=grid.get(k);if(!c)grid.set(k,c=[]);c.push(n,i)
   }
  }
 })
 const pos=new Float64Array(count*2)
 for(const e of edges){const p=e.road.p;pos.set([p[e.from*2],p[e.from*2+1]],e.a*2);pos.set([p[e.to*2],p[e.to*2+1]],e.b*2)}
 return {net,edges,out,pos,grid,nodes:count,mainNodes:size[main]}
}

// The nearest drivable point to a spot, or null when no road is within reach. Pass a list to collect every
// stretch of road that is nearly as close, which is how both sides of a divided road count as one destination.
export function snap(g,x,z,reach=600,also,keep){
 let best=null,far=reach
 const I=floor(x/CELL),J=floor(z/CELL)
 for(let r=0;r<=Math.ceil(reach/CELL)+1&&(r-1)*CELL<=far;r++)
  for(let i=I-r;i<=I+r;i++)for(let j=J-r;j<=J+r;j++){
   if(max(abs(i-I),abs(j-J))!==r)continue
   const c=g.grid.get(i*10000+j);if(!c)continue
   for(let k=0;k<c.length;k+=2){
    if(keep&&!keep(g.net.names[g.edges[c[k]].road.name]))continue
    const e=g.edges[c[k]],p=e.road.p,s=c[k+1],ax=p[s*2],az=p[s*2+1],dx=p[s*2+2]-ax,dz=p[s*2+3]-az
    const t=max(0,min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),d=hypot(x-ax-dx*t,z-az-dz*t)
    if(also&&d<reach)also.push({edge:c[k],i:s,t,x:ax+dx*t,z:az+dz*t,d,dx,dz})
    if(d<far){far=d;best={edge:c[k],i:s,t,x:ax+dx*t,z:az+dz*t,d,dx,dz}}
   }
  }
 return best&&place(g,best)
}
// The road name to describe a snapped point by. A lane with no name borrows the nearest named road.
export const roadName=(g,spot)=>spot.name||snap(g,spot.x,spot.z,250,null,n=>n&&!n.includes('Expressway'))?.name||''
// Fills in how far along its edge a snapped point lies, and the road's one way rule and name.
function place(g,spot){
 const e=g.edges[spot.edge],p=e.road.p
 let s=0;for(let i=e.from;i<spot.i;i++)s+=hypot(p[i*2+2]-p[i*2],p[i*2+3]-p[i*2+1])
 spot.s=s+hypot(spot.x-p[spot.i*2],spot.z-p[spot.i*2+1]);spot.one=e.road.one;spot.name=g.net.names[e.road.name]
 return spot
}

// The game's heading: yaw 0 faces north (-z), and forward is (-sin yaw, -cos yaw).
export const yawOf=(dx,dz)=>atan2(-dx,-dz)
// Heading to stand on a road: with the one way rule, otherwise whichever way is closer to the heading wanted.
export function along(spot,wanted){
 let yaw=yawOf(spot.dx,spot.dz)
 if(spot.one===2||spot.one===0&&wanted!==undefined&&cos(yaw-wanted)<0)yaw+=PI
 return atan2(sin(yaw),cos(yaw))
}

function heap(){
 const n=[],c=[]
 return {get size(){return n.length},
  push(node,cost){let i=n.length;while(i){const up=i-1>>1;if(c[up]<=cost)break;n[i]=n[up];c[i]=c[up];i=up}n[i]=node;c[i]=cost},
  pop(){const node=n[0],cost=c[0],last=n.pop(),lc=c.pop(),size=n.length
   if(size){let i=0;for(;;){let k=i*2+1;if(k>=size)break;if(k+1<size&&c[k+1]<c[k])k++;if(c[k]>=lc)break;n[i]=n[k];c[i]=c[k];i=k}n[i]=last;c[i]=lc}
   return [node,cost]}}
}

// The points of one edge between two lengths along it, in driving order.
function stretch(e,from,to){
 const p=e.road.p,pts=[],low=min(from,to),high=max(from,to);let s=0
 for(let i=e.from;i<e.to;i++){
  const x=p[i*2],z=p[i*2+1],u=p[i*2+2],v=p[i*2+3],d=hypot(u-x,v-z)
  for(const at of [low,high])if(at>=s&&at<=s+d&&d){const f=(at-s)/d;pts.push([at,x+(u-x)*f,z+(v-z)*f])}
  if(s+d>low&&s+d<high)pts.push([s+d,u,v])
  s+=d
 }
 pts.sort((a,b)=>a[0]-b[0]);if(from>to)pts.reverse()
 return pts.map(q=>[q[1],q[2]])
}

// from {x,z,yaw?} to {x,z}. With a yaw (already driving), turning round costs extra so it is only asked for when it pays.
// slow: a motorbike or a three-wheeler. It takes an expressway only when nothing else gets there.
export function route(g,from,to,slow=false){
 const fast=g.fast??=g.net.names.map(n=>FAST.test(n||'')),COST_=r=>COST[r.c]*(slow&&fast[r.name]?40:1)
 const a=snap(g,from.x,from.z),near=[],nearest=snap(g,to.x,to.z,600,near)
 if(!a||!nearest)return null
 // The destination: the closest stretch of road, plus any other within 20 m of it.
 const ends=new Map([[nearest.edge,nearest]])
 for(const q of near.sort((p,q)=>p.d-q.d))if(q.d<nearest.d+20&&!ends.has(q.edge))ends.set(q.edge,place(g,q))
 const A=g.edges[a.edge],bx=nearest.x,bz=nearest.z,slack=(nearest.d+20)*2.2
 const cost=new Float64Array(g.nodes).fill(Infinity),came=new Int32Array(g.nodes).fill(-1),prev=new Int32Array(g.nodes).fill(-1),first=new Map(),open=heap()
 const left=n=>max(0,hypot(g.pos[n*2]-bx,g.pos[n*2+1]-bz)-slack)
 const turned=sign=>from.yaw===undefined?0:cos(yawOf(a.dx*sign,a.dz*sign)-from.yaw)<-.3?250:0
 const leave=(n,metres,sign,end)=>{const c=metres*COST_(A.road)+turned(sign);if(c<cost[n]){cost[n]=c;first.set(n,end);open.push(n,c+left(n))}}
 if(A.road.one!==2)leave(A.b,A.len-a.s,1,A.len)
 if(A.road.one!==1)leave(A.a,a.s,-1,0)
 let best=Infinity,last=-1,entry=0,direct=false,b=nearest
 const finish=new Map()
 for(const q of ends.values()){
  const E=g.edges[q.edge],w=COST_(E.road),add=(n,c,at)=>{if(!finish.has(n))finish.set(n,[]);finish.get(n).push([c,at,q])}
  if(E.road.one!==2)add(E.a,q.s*w,0)
  if(E.road.one!==1)add(E.b,(E.len-q.s)*w,E.len)
  if(a.edge===q.edge){const sign=q.s>=a.s?1:-1,c=abs(q.s-a.s)*w+turned(sign);if((E.road.one===0||E.road.one===(sign>0?1:2))&&c<best){best=c;direct=true;b=q}}
 }
 while(open.size){
  const [n,f]=open.pop()
  if(f>=best)break
  if(f-left(n)>cost[n]+1e-6)continue
  for(const [c,at,q] of finish.get(n)||[])if(cost[n]+c<best){best=cost[n]+c;last=n;entry=at;b=q;direct=false}
  for(const [t,e] of g.out[n]){
   const edge=g.edges[e],c=cost[n]+edge.len*COST_(edge.road)
   if(c<cost[t]){cost[t]=c;came[t]=e;prev[t]=n;open.push(t,c+left(t))}
  }
 }
 if(best===Infinity)return null
 const legs=[]
 if(direct)legs.push([a.edge,a.s,b.s])
 else{
  let n=last;legs.push([b.edge,entry,b.s])
  while(came[n]>=0){const e=came[n],edge=g.edges[e],forward=edge.b===n&&edge.a===prev[n];legs.push([e,forward?0:edge.len,forward?edge.len:0]);n=prev[n]}
  legs.push([a.edge,a.s,first.get(n)])
  legs.reverse()
 }
 const pts=[],dist=[],spans=[],joints=[]
 let total=0
 for(const [e,s0,s1] of legs){
  const edge=g.edges[e],piece=stretch(edge,s0,s1),startAt=total
  for(const [x,z] of piece){
   if(pts.length){const o=pts.length-2,d=hypot(x-pts[o],z-pts[o+1]);if(d<.01)continue;total+=d}
   pts.push(x,z);dist.push(total)
  }
  spans.push({edge:e,from:startAt,to:total,name:g.net.names[edge.road.name],c:edge.road.c,forward:s1>=s0})
 }
 for(let i=1;i<legs.length;i++){const e=g.edges[legs[i-1][0]],n=legs[i-1][2]===0?e.a:e.b;joints.push({s:spans[i].from,node:n,span:i})}
 const R={pts,dist,length:total,spans,cost:best,from:a,to:b,turns:[]}
 R.turns=turns(g,R,joints)
 const i=pts.length>2?2:0
 R.yaw=i?yawOf(pts[2]-pts[0],pts[3]-pts[1]):along(a,from.yaw)
 return R
}

// The point at a length along the route.
export function pointAt(R,s){
 const d=R.dist;let lo=0,hi=d.length-1
 while(hi-lo>1){const m=lo+hi>>1;if(d[m]<=s)lo=m;else hi=m}
 const f=hi>lo?max(0,min(1,(s-d[lo])/(d[hi]-d[lo]||1))):0
 return [R.pts[lo*2]+(R.pts[hi*2]-R.pts[lo*2])*f,R.pts[lo*2+1]+(R.pts[hi*2+1]-R.pts[lo*2+1])*f]
}
const bend=(a,b)=>atan2(sin(b-a),cos(b-a))
// Compass bearing, clockwise from north, so a positive change is a turn to the right.
const bearing=(a,b)=>atan2(b[0]-a[0],a[1]-b[1])

// How far the route swings across a spot, judged over 40 m each side, so a turn taken round a curve or through
// the gap of a divided road still counts.
export function swing(R,s){
 const at=d=>pointAt(R,max(0,min(R.length,s+d))),a=at(-40),b=at(-12),c=at(12),d=at(40)
 return s<12||s>R.length-12?0:bend(bearing(a,b),bearing(c,d))*180/PI
}
function turns(g,R,joints){
 const list=[],nameAt=s=>R.spans.find(q=>q.to>s&&q.name)?.name||''
 for(const j of joints){
  const way=g.out[j.node]
  const here=pointAt(R,j.s),inward=bearing(pointAt(R,max(0,j.s-18)),here),local=bend(inward,bearing(here,pointAt(R,min(R.length,j.s+18))))*180/PI,wide=swing(R,j.s)
  const before=R.spans[j.span-1],after=R.spans[j.span],d=abs(wide)>abs(local)?wide:local
  // The other roads that could be taken here.
  const others=[]
  for(const [,e,forward] of way){
   if(e===after.edge||e===before.edge)continue
   const edge=g.edges[e],q=stretch(edge,forward?0:edge.len,forward?min(18,edge.len):max(0,edge.len-18)).at(-1)
   others.push(bend(inward,bearing(here,q))*180/PI)
  }
  let name='';for(let k=j.span;k<R.spans.length&&R.spans[k].from<j.s+70;k++)if(R.spans[k].name){name=R.spans[k].name;break}
  // Compared with the road name a little way back: a divided road can change name before the corner itself.
  const renamed=!!name&&name!==nameAt(max(0,j.s-50)),side=d>0?'right':'left'
  let kind=''
  // With nowhere else to go, only a sharp corner into another road is worth saying.
  if(!others.length){if(renamed&&abs(d)>60)kind=side}
  else if(abs(local)>155)kind='uturn'
  else if(abs(d)>50&&(renamed||others.some(o=>abs(o)<35)||abs(wide)>60))kind=side
  else if(abs(local)>18&&renamed&&others.some(o=>abs(o)<45&&abs(o)<abs(local)+25&&abs(o-local)>12))kind='keep-'+(local>0?'right':'left')
  else if(abs(local)<=18&&renamed&&others.some(o=>abs(o)>12&&abs(o)<35))kind='keep-'+(others.find(o=>abs(o)<35)>local?'left':'right')
  if(!kind)continue
  const prior=list.at(-1)
  if(prior&&j.s-prior.s<60){
   const same=prior.kind.replace('keep-','')===kind.replace('keep-','')
   // Crossing a divided road gives two sharp turns the same way a few metres apart, which is one turn back.
   if(same&&j.s-prior.s<35&&abs(prior.local)>60&&abs(local)>60){prior.kind='uturn';prior.name=name;continue}
   // Otherwise the joints of one corner speak once, as the sharpest of them.
   if(same){if(abs(d)>abs(prior.angle))Object.assign(prior,{kind,name:name||prior.name,angle:d,local});continue}
  }
  list.push({s:j.s,kind,name,angle:d,local})
 }
 return list
}

export const turnWords=t=>(t.kind==='uturn'?'Make a U-turn':t.kind.startsWith('keep')?'Keep '+t.kind.slice(5):'Turn '+t.kind)+(t.name?(t.kind==='uturn'?' on ':' onto ')+t.name:'')
export const distanceWords=m=>m>=10000?Math.round(m/1000)+' km':m>=950?(m/1000).toFixed(1)+' km':Math.max(10,Math.round(m/10)*10)+' m'
