// Where street furniture stands. Every choice comes from the map and a fixed number, so a street looks the same on each visit.
// A cell is laid out once all its neighbours are loaded, because their roads and buildings decide what fits.
import {LINES} from './furniture-parts.js'
const {hypot,sin,cos,abs,min,max,floor,round,atan2,PI}=Math
const turnOf=a=>abs(atan2(sin(a),cos(a))),FAST=/Expressway|Outer Circular|Elevated|Interchange/,SHORT=24,WOOD=[.42,.33,.245] // many poles by the sea are old timber
// A steady number from 0 to 1 for three whole numbers.
export const chance=(a,b,c)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,1274126177)|0;h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>16,2246822519);return ((h^h>>>13)>>>0)/4294967296}
const choose=(list,v)=>list[min(list.length-1,floor(v*list.length))]

export function createRules({near,street,towns,market}){
 const held=new Map(),seg=new Map(),nodes=new Map(),units=new Map(),spotKey=(x,z)=>(round(x*10)+1e6)*4e6+round(z*10)+1e6
 const ends=t=>[[t.x,t.z],[t.u,t.v]]

 // Keeps an index of the loaded roads, rails, buildings and water.
 function survey(cells){
  let fresh=false
  for(const [k,h] of held)if(cells.get(k)!==h.cell){held.delete(k);fresh=true;for(const t of h.roads){seg.delete(t.id+'.'+t.i);for(const [x,z] of ends(t)){const n=spotKey(x,z),l=nodes.get(n);if(!l)continue;const i=l.indexOf(t);if(i>=0)l.splice(i,1);if(!l.length)nodes.delete(n)}}}
  for(const [k,cell] of cells)if(!held.has(k)){
   const h={cell,roads:[],rails:[],solid:[],done:false};held.set(k,h);fresh=true
   for(const q of cell.items){
    if(q.k==='r'){if(q.h0!==undefined)continue;h.roads.push(q);seg.set(q.id+'.'+q.i,q);for(const [x,z] of ends(q)){const n=spotKey(x,z),l=nodes.get(n);l?l.push(q):nodes.set(n,[q])}}
    else if(q.k==='t')h.rails.push(q)
    else if(q.k==='b'||q.k==='w'){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,z] of q.p){if(x<a)a=x;if(x>c)c=x;if(z<b)b=z;if(z>d)d=z}h.solid.push([a,b,c,d,q])}
   }
  }
  if(fresh)units.clear()
  return fresh
 }
 const ready=(i,j)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(!held.has(i+a+':'+(j+b)))return false;return true}

 // ---- What is in the way
 let solid=[],rails=[]
 function gather({i,j}){
  solid=[];rails=[];const a=i*160-70,b=j*160-70,c=a+300,d=b+300
  for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const h=held.get(i+p+':'+(j+q));for(const o of h.solid)if(o[0]<c&&o[2]>a&&o[1]<d&&o[3]>b)solid.push(o);for(const t of h.rails)rails.push(t)}
 }
 const inside=(p,x,z)=>{let odd=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)odd=!odd}return odd}
 const away=(x,z,a,b,c,d)=>{const u=c-a,v=d-b,l=u*u+v*v,t=l?min(1,max(0,((x-a)*u+(z-b)*v)/l)):0;return [hypot(x-a-u*t,z-b-v*t),a+u*t,b+v*t]}
 const blocked=(x,z,r)=>{for(const [a,b,c,d,{p}] of solid){if(x<a-r||x>c+r||z<b-r||z>d+r)continue;if(inside(p,x,z))return true;if(r)for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];if(away(x,z,p[i][0],p[i][1],q[0],q[1])[0]<r)return true}}return false}
 const clear=(x,z,edge,r)=>{if(near(x,z).best<edge)return false;for(const t of rails)if(abs(t.x-x)<70&&abs(t.z-z)<70&&away(x,z,t.x,t.z,t.u,t.v)[0]<2.3+r)return false;return !blocked(x,z,r)&&!street?.covers(x,z)&&!market?.covers(x,z,r)}
 // A footprint along the road: tested at its corners and middles.
 const room=(x,z,a,long,deep,edge)=>{const c=cos(a),s=sin(a);for(const u of [-.5,0,.5])for(const v of [-.5,.5]){const X=x+s*u*long+c*v*deep,Z=z+c*u*long-s*v*deep;if(!clear(X,Z,edge,.25))return false}return true}

 // ---- Poles. Long pieces of road are dealt with one by one, and a run of short ones in a bend together.
 const fast=t=>t.fast??(t.fast=FAST.test(t.n)),main=t=>t.w>=9
 function unitOf(t){
  let u=units.get(t);if(u)return u
  const list=[t];let q
  if(t.d<SHORT){while((q=seg.get(list[0].id+'.'+(list[0].i-1)))&&q.d<SHORT)list.unshift(q);while((q=seg.get(t.id+'.'+(list.at(-1).i+1)))&&q.d<SHORT)list.push(q)}
  u={list,first:list[0],last:list.at(-1),long:list.reduce((n,q)=>n+q.d,0),poles:null};for(const q of list)units.set(q,u);return u
 }
 const along=(u,s,off)=>{let t;for(t of u.list){if(s<=t.d)break;s-=t.d}s=min(s,t.d);return {x:t.x+sin(t.a)*s+cos(t.a)*off,z:t.z+cos(t.a)*s-sin(t.a)*off,a:t.a,t}}
 // Traffic drives on the left. One-way roads keep poles on the left, others on their south or east side.
 const poleSide=t=>t.one==='yes'||cos(t.a)>=sin(t.a)?1:-1
 const lights=(x,z)=>{const l=nodes.get(spotKey(x,z));return !!l&&l.length>2&&l.some(t=>t.w>=10)}
 function stand(u,s0,side,out,edge=.3){
  const {first:a,last:b,long:L}=u,w=a.w,head=lights(a.x,a.z)?9:3.5,tail=lights(b.u,b.v)?9:3.5
  for(const k of [0,3,-3,6,-6,9,-9]){const s=s0+k;if(s<min(head,L/2)||s>L-min(tail,L/2))continue;const p=along(u,s,side*(w/2+out));if(clear(p.x,p.z,edge,.3)){const o=p.a+(side>0?PI/2:-PI/2);return {...p,s,side,tx:-sin(o),tz:-cos(o),turn:atan2(-sin(o),-cos(o))}}}
  return null
 }
 function polesOf(u){
  if(u.poles)return u.poles
  const t=u.first;u.poles=[];if(u.long<14||t.w<6||fast(t)||street?.ownsRoad(t))return u.poles
  const n=max(1,round(u.long/(main(t)?33:36))),side=poleSide(t)
  for(let k=0;k<n;k++){const p=stand(u,(k+.5)/n*u.long,side,.5);if(p)u.poles.push(p)}
  return u.poles
 }
 // The piece of road that carries on from one end, on the same way or on the next one.
 function onward(u,dir){
  const e=dir>0?u.last:u.first,next=seg.get(e.id+'.'+(e.i+dir));if(next)return {u:unitOf(next),dir,same:true}
  const X=dir>0?e.u:e.x,Z=dir>0?e.v:e.z,a=e.a+(dir>0?0:PI);let best=null,gap=.85
  for(const q of nodes.get(spotKey(X,Z))||[]){if(q.id===e.id||fast(q)||main(q)!==main(e))continue;const out=q.x===X&&q.z===Z?1:-1,g=turnOf(q.a+(out>0?0:PI)-a);if(g<gap){gap=g;best={u:unitOf(q),dir:out}}}
  return best
 }

 // ---- One cell, a road at a time, so the work can be spread over many frames. put(kind, x, y, z, turn, options) places a shape, board() a picture on it, and wires collects spans.
 function* layout(h,{put,board,wires,floorAt,stops}){
  const {cell,roads}=h,taken=[];gather(cell)
  const open=(x,z,r)=>taken.every(q=>hypot(q[0]-x,q[1]-z)>q[2]+r),take=(x,z,r)=>taken.push([x,z,r])
  const houses=solid.length/3.5 // buildings in a square of 160 m, roughly
  const grey=v=>{const k=.8+v*.32;return [k,k*(.97+.03*v),k*(.92+.06*v)]}

  const span=(A,B,lines,salt)=>{
   const L=hypot(A.x-B.x,A.z-B.z);if(L<6||L>62)return;for(const f of [.15,.3,.5,.7,.85])if(blocked(A.x+(B.x-A.x)*f,A.z+(B.z-A.z)*f,0))return
   const flip=A.tx*B.tx+A.tz*B.tz<0?-1:1
   lines.forEach(([y,o,r,sag,kind],i)=>{const k=L*L/1225*(y<6.7?.75+.6*chance(salt,i,3):1);wires.push(A.x+A.tx*o,y*(A.tall||1)+A.y,A.z+A.tz*o,B.x+B.tx*o*flip,y*(B.tall||1)+B.y,B.z+B.tz*o*flip,min(2.1,sag*k),r,kind)})
  }
  const reachOut=(u,dir)=>{let e=onward(u,dir);for(let hop=0;e&&hop<3;hop++){const P=polesOf(e.u);if(P.length)return {...e,pole:e.dir>0?P[0]:P.at(-1)};const o=onward(e.u,e.dir);e=o&&{...o,same:e.same&&o.same}}return null}
  // Poles of a road get their height before any wire is hung on them.
  const dress=p=>{if(p.y===undefined){p.y=floorAt(p.x,p.z);p.tall=.97+.07*chance(round(p.x),round(p.z),5)}return p}

  for(const t of roads){
   yield;const u=unitOf(t);if(u.first!==t||street?.ownsRoad(t))continue
   const big=main(t),P=polesOf(u).map(dress),plan=big?LINES.main:LINES.lane,wide=t.w>=12&&t.n!=='Marine Drive'
   P.forEach((p,k)=>{
    const c=chance(t.id,t.i,k+11),heavy=big&&chance(t.id,t.i,k+71)<.075&&clear(p.x+sin(p.a),p.z+cos(p.a),.3,.25)&&clear(p.x-sin(p.a),p.z-cos(p.a),.3,.25),lamp=big?!wide:c<.55
    put(heavy?'transformer':big?(lamp?'mainLamp':'main'):lamp?'laneLamp':'lane',p.x,p.y,p.z,p.turn,{tall:p.tall,tint:t.n==='Marine Drive'&&chance(t.id,t.i,k+37)<.55?WOOD.map(v=>v*(.8+.5*chance(t.id,t.i,k+31))):grey(chance(t.id,t.i,k+31))});take(p.x,p.z,heavy?1.5:.5)
    if(!heavy&&chance(t.id,t.i,k+51)<(big?.62:.34))put('clutter',p.x,p.y-(big?0:.45),p.z,p.turn+(c-.5)*.9,{})
    if(k)span(P[k-1],p,plan,t.id+k)
    // A thin line to the nearest house.
    if(chance(t.id,t.i,k+91)<.7){let best=14,X,Z,H;for(const [a,b,c,d,q] of solid){if(q.k!=='b'||p.x<a-14||p.x>c+14||p.z<b-14||p.z>d+14)continue;for(let i=0;i<q.p.length;i++){const e=q.p[(i+1)%q.p.length],[l,m,n]=away(p.x,p.z,q.p[i][0],q.p[i][1],e[0],e[1]);if(l<best){best=l;X=m;Z=n;H=q.levels}}}
     if(best<14&&best>1.6){const y=H>1?4.7:2.95;for(const q of [0,.12])wires.push(p.x,(big?6.9:7.05)*p.tall+p.y-q*2,p.z,X+q,y-q,Z,best*.035+q,.0075,0)}}
   })
   if(P.length){
    const f=reachOut(u,1),b=reachOut(u,-1),first=(e,own)=>e.same||e.dir>0===own||t.id<e.u.first.id
    if(f&&first(f,true))span(P.at(-1),dress(f.pole),plan,t.id)
    if(b&&!b.same&&b.dir>0&&t.id<b.u.first.id)span(P[0],dress(b.pole),plan,t.id+1)
    // A lane takes its supply from the nearest pole on the main road it meets.
    if(!big)for(const [X,Z,p,e] of [[t.x,t.z,P[0],b],[u.last.u,u.last.v,P.at(-1),f]])if(!e){let best=46,to;for(const q of nodes.get(spotKey(X,Z))||[])if(main(q)&&!fast(q))for(const o of polesOf(unitOf(q))){const d=hypot(o.x-p.x,o.z-p.z);if(d<best){best=d;to=o}}if(to)span(p,dress(to),LINES.lane.slice(3),t.id+2)}
   }
   // Tall steel lamps stand across from the poles on wide roads, and on both kinds of expressway.
   if(wide||fast(t)&&t.w>=9){const n=max(1,round(u.long/36)),side=-poleSide(t);if(u.long>12)for(let k=0;k<n;k++){const s=(k+.22)/n*u.long,p=stand(u,s,side,.5)||(fast(t)?stand(u,s,-side,.5):null);if(p){put('lamp',p.x,floorAt(p.x,p.z),p.z,p.turn,{tall:.96+.08*chance(t.id,t.i,k)});take(p.x,p.z,.5)}}}
   if(big&&!fast(t)&&u.list.length===1&&t.d>=SHORT)beside(t)
  }

  // Stops, stalls and small things along one straight piece of main road.
  function beside(t){
   const sides=t.one==='yes'?[1]:[1,-1],own=polesOf(unitOf(t)),car=t.i%2?1:-1
   for(const side of sides){
    const q=chance(t.id,t.i,side+5),before=chance(t.id,t.i-1,side+5),o=t.a+(side>0?PI/2:-PI/2),face=atan2(-sin(o),-cos(o)),go=side>0?t.a:t.a+PI
    const at=(f,out)=>({x:t.x+sin(t.a)*f*t.d+sin(o)*(t.w/2+out),z:t.z+cos(t.a)*f*t.d+cos(o)*(t.w/2+out)})
    const fits=(p,long,deep)=>room(p.x,p.z,t.a,long,deep,1.15)&&open(p.x,p.z,max(long,deep)*.45)&&!own.some(k=>hypot(k.x-p.x,k.z-p.z)<.5+deep*.5)
    const where=go===t.a?.26:.74 // ahead of a parked car, which the game puts near the middle
    if(q<.13&&before>=.13&&t.d>=27){
     const p=at(where,2.75),y=floorAt(p.x,p.z)
     if(fits(p,4.7,1.9)){
      const c=choose([[.07,.19,.42],[.05,.28,.17],[.38,.06,.05],[.5,.42,.25]],chance(t.id,t.i,61));put('shelter',p.x,y,p.z,face,{tint:c});take(p.x,p.z,2.4)
      board(p,y,face,0,2.86,1.097,0,4,.27,'fascia');const ad=chance(t.id,t.i,63)<.5?'teaPoster':'curryPoster';board(p,y,face,2.062,1.5,-.05,PI/2,1,1.55,ad);board(p,y,face,1.978,1.5,-.05,-PI/2,1,1.55,ad)
      stops.push({x:p.x,z:p.z,turn:face,cell:cell.key})
     }
     const e=at(where+(go===t.a?-1:1)*3.1/t.d,.5);if(clear(e.x,e.z,.3,.25)&&open(e.x,e.z,.2)){const Y=floorAt(e.x,e.z);put('sign',e.x,Y,e.z,go+PI,{});for(const k of [0,PI])board(e,Y,go+PI+k,0,2.36,k?.075:.012,0,.5,.667,'stop');take(e.x,e.z,.3)}
    }else if(q<.13+.05+min(1,houses/110)*.4&&t.d>=26){
     const kind=choose(['coconut','tea','fruit','lottery','fruit','coconut','tea','lottery'],chance(t.id,t.i,side+21)),[long,deep,out]={coconut:[2.6,1.7,2.55],fruit:[3.1,1.9,2.7],lottery:[1.9,1.3,2.2],tea:[3.4,2.5,3]}[kind],p=at(1-where,out),y=floorAt(p.x,p.z)
     if(fits(p,long,deep)){
      const c=choose({coconut:[[.55,.05,.04],[.04,.2,.45],[.05,.3,.1]],fruit:[[.03,.12,.38],[.03,.22,.12],[.55,.2,.03]],lottery:[[.5,.04,.03],[.03,.1,.4],[.62,.4,.04]],tea:[[.1,.22,.3],[.16,.25,.13],[.42,.34,.2],[.32,.09,.06]]}[kind],chance(t.id,t.i,side+23))
      put(kind,p.x,y,p.z,face+(chance(t.id,t.i,25)-.5)*.16,{tint:c});take(p.x,p.z,long/2)
      const turn=face+(chance(t.id,t.i,25)-.5)*.16,b=(x,Y,z,w,hh,tile,tilt=0)=>board(p,y,turn,x,Y,z,0,w,hh,tile,tilt)
      if(kind==='coconut')b(0,.47,.315,1.3,.4,'coconut');if(kind==='fruit')b(-.1,.37,.575,1.6,.5,'fruit');if(kind==='tea')b(0,.62,.322,2.3,.72,'tea')
      if(kind==='lottery'){b(0,.5,.208,1.2,.375,'lottery');b(0,1.216,-.053,1.22,.56,'tickets',-.5);b(0,1.68,-.376,1.24,.6,'tickets')}
     }
    }
    const small=(f,out,r,go)=>{const e=at(f,out);if(clear(e.x,e.z,.25,.2)&&open(e.x,e.z,r)){take(e.x,e.z,r);go(e,floorAt(e.x,e.z))}}
    if(chance(t.id,t.i,side+33)<.14)small(.62,.55,.45,(e,y)=>put('bin',e.x,y,e.z,face,{tint:choose([[.04,.2,.08],[.04,.13,.34],[.55,.2,.03],[.1,.12,.12]],chance(t.id,t.i,35))}))
    if(chance(t.id,t.i,side+37)<.022)small(.38,.62,.4,(e,y)=>{put('post',e.x,y,e.z,face,{});board(e,y,face,0,.74,.226,0,.21,.105,'post')})
    if(chance(t.id,t.i,side+41)<.085)small(go===t.a?.12:.88,.46,.3,(e,y)=>{put('sign',e.x,y,e.z,go+PI,{});board(e,y,go+PI,0,2.42,.004,0,.6,.6,chance(t.id,t.i,43)<.5?'fifty':'noPark');board(e,y,go,0,2.42,-.002,0,.6,.6,'back')})
   }
  }

  // Name boards at junctions, and direction boards before the big ones.
  const {i,j}=cell,seen=new Set()
  for(const t of roads)for(const [X,Z] of ends(t)){
   yield;const k=spotKey(X,Z);if(seen.has(k)||floor(X/160)!==i||floor(Z/160)!==j)continue;seen.add(k)
   const arms=nodes.get(k);if(!arms||arms.length<3||street?.covers(X,Z))continue
   const big=max(...arms.map(a=>a.w)),names=new Set(),salt=round(X)*31+round(Z)
   for(const a of arms){
    const from=a.x===X&&a.z===Z,b=a.a+(from?0:PI),rest=max(...arms.filter(q=>q!==a&&turnOf(q.a-a.a)>.5&&turnOf(q.a-a.a)<2.64).map(q=>q.w),0),D=rest/2+2.6
    if(!a.n||names.has(a.n)||fast(a)||!rest)continue
    if(a.d>D+1.5&&chance(salt,a.id,1)<(a.w>=9?.75:.6)){
     for(const side of chance(salt,a.id,2)<.5?[1,-1]:[-1,1]){
      const o=b+side*PI/2,x=X+sin(b)*D+sin(o)*(a.w/2+2.05),z=Z+cos(b)*D+cos(o)*(a.w/2+2.05);if(!clear(x,z,1.2,.55)||!open(x,z,.8))continue
      const turn=b+PI+side*.42,y=floorAt(x,z),p={x,z};names.add(a.n);take(x,z,.7);put('name',x,y,z,turn,{});for(const q of [0,PI])board(p,y,turn+q,0,2.12,.019,0,1.13,.485,'name:'+a.n);break
     }
    }
    // Direction board, facing the traffic that comes down this road.
    const back=min(30,a.d-3);if(a.w>=10&&big>=10&&back>=17&&arms.some(q=>q!==a&&q.w>=9&&turnOf(q.a-a.a)>.5&&turnOf(q.a-a.a)<2.64)&&(a.one!=='yes'||!from)&&chance(salt,a.id,3)<.7){
     const o=b-PI/2,x=X+sin(b)*back+sin(o)*(a.w/2+2.6),z=Z+cos(b)*back+cos(o)*(a.w/2+2.6);if(!room(x,z,b+PI/2,2.5,.4,1.1)||!open(x,z,1.5))continue
     const rows=[],used=new Set(),ahead=b+PI
     for(const [way,turn] of [['ahead',0],['left',1],['right',-1]]){
      const arm=arms.filter(q=>q!==a&&!(q.one==='yes'&&(q.u===X&&q.v===Z))).map(q=>(q.x===X&&q.z===Z?q.a:q.a+PI)).find(g=>{const s=atan2(sin(g-ahead),cos(g-ahead));return turn?s*turn>.5&&s*turn<2.6:abs(s)<=.5});if(arm===undefined)continue
      let best=.45,town;for(const [n,x,z] of towns){const dx=x-X,dz=z-Z,d=hypot(dx,dz);if(d<700||d>14000||used.has(n))continue;const v=(dx*sin(arm)+dz*cos(arm))/d-d/16000;if(v>best){best=v;town=n}}
      if(town){used.add(town);rows.push([way,town])}
     }
     if(rows.length<2)continue
     const y=floorAt(x,z),p={x,z};put('direction',x,y,z,b,{});take(x,z,1.5);board(p,y,b,0,4.05,.024,0,2.64,1.84,'plate')
     rows.forEach(([way,town],q)=>{const Y=4.05+(rows.length-1)*.29-q*.58,s=way==='right'?1:-1;board(p,y,b,s*.99,Y,.036,0,.44,.44,way);board(p,y,b,-s*.24,Y,.036,0,1.9,.475,'to '+town)})
    }
   }
  }
 }
 return {survey,ready,layout,held,blocked,clear}
}
