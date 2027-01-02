// Where people are and what they do. No drawing here, so it can be tested without a browser.
// Everybody belongs to a spot on the side of a road piece, chosen by a number made from the piece's id, so the same people are met every time.
import {inMarket,busStop} from './market-rules.js'
const {sin,cos,abs,min,max,hypot,atan2,PI,floor,exp}=Math
// Town centres and how busy they are. The rest of the map is quiet.
const BUSY={Pettah:[1,750],Fort:[.8,650],'Galle Face':[.6,500],Borella:[.75,600],Nugegoda:[.85,600],Wellawatte:[.65,700],'Marine Drive':[.5,700],Dehiwala:[.65,600],'Mount Lavinia':[.5,600],Maharagama:[.75,600],Kottawa:[.55,500],Homagama:[.5,500],Kaduwela:[.5,450],Rajagiriya:[.5,500],Battaramulla:[.45,500],Kelaniya:[.45,500],Wattala:[.5,500],'Ja-Ela':[.55,600],Moratuwa:[.6,700],Panadura:[.6,700],'Lotus Tower':[.45,500]}
const LANE=1.05,CLEAR=.85,STEP=2,REACH=150,LIMIT=28,PACKED=52 // PACKED: in the market of Pettah
const bend=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a}
export const hash=id=>{let h=2166136261;for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;h=Math.imul(h,3266489917);h^=h>>>16;return h>>>0}
const part=(h,k)=>(Math.imul(h^k*0x9e3779b1,2654435761)>>>8&65535)/65536

// near(x,z): metres to the closest road edge. starts: [name,x,z] of the named places.
export function createPlaces({near,starts=[]}){
 const towns=starts.filter(s=>BUSY[s[0]]).map(([n,x,z])=>({x,z,b:BUSY[n][0],r:BUSY[n][1]}))
 const busy=(x,z)=>{let b=.1;for(const t of towns)b=max(b,t.b*exp(-(((x-t.x)**2+(z-t.z)**2)/t.r**2)));return b}
 const rails=new Map(),spots=new Map(),houses=new WeakMap();let nodes=new Map(),last=null,grid=null,list=[],corners=[]

 const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[u,v]=p[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
 function housed(x,z){
  if(!grid)return false
  const i=floor(x/160),j=floor(z/160)
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
   const cell=grid.get(a+':'+b);if(!cell)continue
   let all=houses.get(cell);if(!all){all=[];for(const q of cell.items)if(q.k==='b'&&q.p.length>2){let e=[1e9,1e9,-1e9,-1e9];for(const [u,v] of q.p){e[0]=min(e[0],u);e[1]=min(e[1],v);e[2]=max(e[2],u);e[3]=max(e[3],v)}all.push([...e,q.p])}houses.set(cell,all)}
   for(const [u,v,U,V,p] of all)if(x>u-.35&&x<U+.35&&z>v-.35&&z<V+.35)for(const [dx,dz] of [[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]])if(inside(p,x+dx,z+dz))return true
  }
  return false
 }
 // The line people walk along one side of a road piece. Each point is free (1), on another road (0) or in a building (-1).
 function rail(t,n,lane=0){
  const id=t.id+'.'+t.i+'.'+n+'.'+lane;let r=rails.get(id);if(r)return r
  const q=t.w/2+LANE+lane,tight=t.w<9&&inMarket(t.x,t.z),count=max(1,Math.round((t.d-.6)/STEP)),p=[]
  for(let k=0;k<count;k++){const s=(k+.5)/count*t.d,x=t.x+s*sin(t.a)+n*q*cos(t.a),z=t.z+s*cos(t.a)-n*q*sin(t.a);let f=[x,z,near(x,z).best<CLEAR?0:housed(x,z)?-1:1]
   // In the narrow streets of the market the shops stand right at the road, and people squeeze along them.
   if(tight&&f[2]!==1){const o=t.w/2+.5,X=t.x+s*sin(t.a)+n*o*cos(t.a),Z=t.z+s*cos(t.a)-n*o*sin(t.a);if(near(X,Z).best>.42&&!housed(X,Z))f=[X,Z,1]}
   p.push(f)}
  r={t,n,p};if(rails.size>6000)rails.clear();rails.set(id,r);return r
 }
 // What comes after the end of a piece: straight on if possible, else round the corner on the same side. side: -1 left, 1 right of travel.
 function onward(t,dir,side,turn){
  const a=t.a+(dir<0?PI:0);let best=null,score=9
  for(const q of nodes.get(dir>0?t.u+','+t.v:t.x+','+t.z)||[]){
   if(q===t)continue
   const d=(dir>0?q.x===t.u&&q.z===t.v:q.x===t.x&&q.z===t.z)?1:-1,b=bend(q.a+(d<0?PI:0)-a);if(q.w<5||abs(b)>2.6)continue
   const corner=abs(b)>.7;if(corner&&b*side>0)continue // heading grows to the left of travel
   const s=corner?1+abs(b)-(turn?2:0):abs(b)+(q.id===t.id?0:.2);if(s<score){score=s;best=[q,d]}
  }
  return best
 }

 // Spots on one piece of road, both sides.
 function populate(t){
  const id=t.id+'.'+t.i,had=spots.get(id);if(had)return had
  const all=[],b=busy((t.x+t.u)/2,(t.z+t.v)/2),market=inMarket((t.x+t.u)/2,(t.z+t.v)/2),grade=(t.w>=14?1:t.w>=12?.9:t.w>=10?.85:t.w>=9?.75:t.w>=6?market?.6:.3:.1)*(market?5:1)
  for(const n of [-1,1]){
   const h=hash(id+'/'+n),many=t.d/100*(.35+5.2*b)*grade,total=floor(many)+(part(h,1)<many%1?1:0);if(!total)continue
   const lanes=[rail(t,n),market&&t.w>=9?rail(t,n,.42):null]
   for(let k=0;k<total;k++){
    const own=hash(id+'/'+n+'/'+k),outer=lanes[1]&&part(own,17)<.5,{p}=lanes[outer?1:0],at=min(p.length-1,floor((k+.15+.7*part(own,2))/total*p.length)),f=p[at];if(f[2]!==1)continue
    const what=part(own,3),lively=b>.3
    // Customers stand in front of a stall or a shop and look at the goods, alone or side by side.
    if(market&&what>.56){
     const face=t.a+n*PI/2,pair=part(own,18)<.4?2:1;for(let i=0;i<pair;i++){const back=[.55,.4,.2,0][floor(part(own,19+i)*4)],X=f[0]+n*back*cos(t.a)+i*.62*sin(t.a),Z=f[1]-n*back*sin(t.a)+i*.62*cos(t.a);if(near(X,Z).best>=(t.w<9?.42:CLEAR)&&!housed(X,Z))all.push({key:hash(own+'b'+i),mode:'stand',x:X,z:Z,a:face+(part(own,8+i)-.5)*1.1,group:own})}
    }else if(what<.66||t.w<6)all.push({key:own,mode:'walk',t,n,lane:outer?.42:0,k:at,dir:part(own,4)<.5?1:-1,x:f[0],z:f[1]})
    else{
     // Standing people keep back from the kerb where there is room.
     const back=k=>{const X=f[0]+n*k*cos(t.a),Z=f[1]-n*k*sin(t.a);return near(X,Z).best>=CLEAR&&!housed(X,Z)?[X,Z]:null},[x,z]=back(1.15)||back(.55)||f,face=t.a-n*PI/2 // towards the road
     if(what<.82&&lively){const turn=part(own,5)*PI,three=part(own,6)<.3;for(let i=0;i<(three?3:2);i++){const a=turn+i*PI*2/(three?3:2),r=three?.54:.45,X=x+r*sin(a),Z=z+r*cos(a);if(near(X,Z).best>.45)all.push({key:hash(own+'t'+i),mode:'talk',turn:i,x:X,z:Z,a:a+PI,group:own})}}
     else if(what<.9&&t.w>=10){const people=2+floor(part(own,7)*2.99);for(let i=0;i<people;i++){const X=f[0]+(i-1)*.78*sin(t.a)+n*.25*part(own,20+i)*cos(t.a),Z=f[1]+(i-1)*.78*cos(t.a)-n*.25*part(own,20+i)*sin(t.a);if(near(X,Z).best>=CLEAR-.15&&!housed(X,Z))all.push({key:hash(own+'w'+i),mode:'wait',x:X,z:Z,a:face+(part(own,30+i)-.5)*1.2-.45,group:own})}}
     else if(what<.95){all.push({key:own,mode:'sit',x,z,a:face,group:own,wall:true});const X=x+.6*cos(face),Z=z-.6*sin(face);if(part(own,9)<.5&&near(X,Z).best>.6&&!housed(X,Z))all.push({key:hash(own+'s'),mode:'sit',x:X,z:Z,a:face,group:own})}
     else all.push({key:own,mode:'stand',x,z,a:face+(part(own,8)-.5)*1.6,group:own})
    }
   }
  }
  // School children wait at bus stops, with a grown-up or in a small group, never alone.
  if(t.w>=6)for(const n of [-1,1]){
   const s=busStop(t,n),h=hash(id+'/'+n+'/school');if(s===null||part(h,1)>.3+.5*b)continue
   const {p}=rail(t,n),grown=part(h,2)<.6,many=grown?2+(part(h,3)<.45?1:0):3,group=[];for(let i=0;i<many;i++){const d=s+(i-(many-1)/2)*.62,f=p[min(p.length-1,max(0,floor(d/t.d*p.length)))],X=t.x+d*sin(t.a)+(f[0]-t.x-((f[0]-t.x)*sin(t.a)+(f[1]-t.z)*cos(t.a))*sin(t.a)),Z=t.z+d*cos(t.a)+(f[1]-t.z-((f[0]-t.x)*sin(t.a)+(f[1]-t.z)*cos(t.a))*cos(t.a))
    if(f[2]===1&&near(X,Z).best>=CLEAR-.15&&!housed(X,Z))group.push({key:hash(h+'s'+i),mode:'wait',kind:grown&&!i?undefined:part(h,30+i)<.5?'schoolboy':'schoolgirl',x:X,z:Z,a:t.a-n*PI/2+(part(h,20+i)-.5)*1.3,group:h})}
   if(group.length>1&&(!grown||group[0].kind===undefined))all.push(...group)
  }
  if(spots.size>3000)spots.clear();spots.set(id,all);return all
 }

 // People who cross at the lights, one or two to a crossing. They wait on the pavement until the cars have a red light.
 function crossings(signals,street,paint){
  const all=[]
  for(const {X,Z,list:arms} of signals)for(const t of arms){
   if(t.w<9||t.d<14)continue
   const a=t.a+(X===t.x&&Z===t.z?PI:0),b=busy(X,Z),own=street?.ownsRoad(t),back=own?9.5:paint?paint.crossing(t,X,Z):8,post=own?street.signal(t.n==='Marine Drive')[0]:paint?.signal(t,X,Z)?.[0]??6,id=t.id+'.'+t.i+'.x'
   if(back===null||paint&&back+1>t.d)continue // no stripes here, or the road turns before them
   for(let k=0,last=-9;k<(b>.6?3:b>.3?2:1);k++){
    let off=(k-.8)*.75;const aside=back+off-post;if(abs(aside)<.8)off=post-back+(aside<0?-.8:.8);last=off=max(off,last+.65) // not against the post of the lights, nor each other
    const h=hash(id+k),ends=[-1,1].map(n=>{const o=t.w/2+LANE-.1;return [X-(back+off)*sin(a)+n*o*cos(a),Z-(back+off)*cos(a)-n*o*sin(a)]})
    if(ends.some(([x,z])=>near(x,z).best<CLEAR-.25||housed(x,z)))continue
    const from=part(h,4)<.5?0:1;all.push({key:h,mode:'cross',ends,at:from,road:t,x:ends[from][0],z:ends[from][1]})
   }
  }
  return all
 }

 const weigh=(s,x,z,yaw)=>{const dx=s.x-x,dz=s.z-z,d=hypot(dx,dz),ahead=-(dx*sin(yaw)+dz*cos(yaw));return d*(ahead<-8?1.9:1)}
 // Called about once a second. Picks who is about, keeping people already there.
 function plan({x,z,yaw,roads,cells,signals=[],street=null,paint=null}){
  grid=cells
  if(roads!==last){last=roads;nodes=new Map();for(const t of roads)for(const k of [t.x+','+t.z,t.u+','+t.v]){const l=nodes.get(k);l?l.push(t):nodes.set(k,[t])}}
  const pool=[],close=roads.filter(t=>t.d>5&&hypot((t.x+t.u)/2-x,(t.z+t.v)/2-z)<REACH+t.d/2).map(t=>[t,weigh({x:(t.x+t.u)/2,z:(t.z+t.v)/2},x,z,yaw)]).sort((a,b)=>a[1]-b[1]),start=globalThis.performance?.now()??0
  for(const [t] of close){const known=spots.has(t.id+'.'+t.i);if(!known&&list.length&&performance.now()-start>1.2)continue;pool.push(...populate(t))}
  const key=signals.map(s=>s.X+','+s.Z).join();if(key!==corners.key){corners=crossings(signals,street,paint);corners.key=key}pool.push(...corners)
  const now=new Map(list.map(p=>[p.key,p])),rows=pool.map(s=>{const p=now.get(s.key);return [s,weigh(p||s,x,z,yaw)*(p?.85:1)]}).filter(r=>r[1]<REACH).sort((a,b)=>a[1]-b[1]).slice(0,inMarket(x,z)?PACKED:LIMIT)
  list=rows.map(([s])=>now.get(s.key)||enter(s))
 }
 function enter(s){
  const p={...s,a:s.a??0,step:part(s.key,9)*3,pace:0,wait:0,speed:1.12+.42*part(s.key,10),time:part(s.key,11)*60}
  if(p.mode==='walk'){if(!look(p)){p.dir*=-1;if(!look(p))p.mode='stand'}p.pace=p.next?1:0;p.a=p.t.a+(p.dir<0?PI:0)}
  if(p.mode==='cross'){const [u,v]=[p.ends[p.at],p.ends[1-p.at]];p.a=atan2(v[0]-u[0],v[1]-u[1])}
  return p
 }
 // Finds the next free point to walk to. Gaps of up to 17 m over a side road are crossed, anything longer turns the walker round.
 function look(p){
  let {t,n,k,dir}=p,gap=0;const side=-n*dir
  for(let i=0;i<14;i++){
   k+=dir;const r=rail(t,n,p.lane)
   if(k<0||k>=r.p.length){
    const q=onward(t,dir,side,part(p.key,12)<.35);if(!q)return false
    ;[t,dir]=q;n=-side*dir;k=dir>0?-1:rail(t,n,p.lane).p.length;continue
   }
   const f=r.p[k];if(f[2]<0)return false
   if(f[2]>0){
    const d=hypot(f[0]-p.x,f[1]-p.z);if(d>17)return false
    let over=false;if(gap)for(let j=1;j<6;j++){const b=near(p.x+(f[0]-p.x)*j/6,p.z+(f[1]-p.z)*j/6).best;if(b<.35)over=true}
    if(gap&&housed((f[0]+p.x)/2,(f[1]+p.z)/2))return false
    p.next={t,n,k,dir,x:f[0],z:f[1],over};return true
   }
   gap++
  }
  return false
 }
 // True when something on wheels is moving within r metres.
 const seen=new Map(),traffic=(x,z,cars,r)=>{for(const c of cars)if(c.visible&&seen.get(c)?.[2]&&hypot(c.position.x-x,c.position.z-z)<r)return true;return false}
 const ease=(a,b,k)=>a+(b-a)*min(1,k)
 // Moves everybody on by dt seconds. red(road): true while that road's cars are held.
 function move(dt,{cars=[],red=()=>false,height=()=>0}={}){
  for(const c of cars){const {x,z}=c.position,w=seen.get(c);if(w){w[2]=hypot(w[0]-x,w[1]-z)>.6*dt;w[0]=x;w[1]=z}else seen.set(c,[x,z,true])}
  for(const p of list){
   p.time+=dt;let go=0,want=p.a
   if(p.mode==='walk'){
    if(p.wait>0){p.wait-=dt;if(p.wait<=0){if(p.turning){p.turning=false;p.dir*=-1}if(!p.next&&!look(p)){p.turning=true;p.wait=4+part(p.key,13)*5}}}
    else if(p.next){
     const f=p.next,dx=f.x-p.x,dz=f.z-p.z,d=hypot(dx,dz)
     if(f.over&&!p.over){const held=traffic((f.x+p.x)/2,(f.z+p.z)/2,cars,d/2+12);if(held)want=atan2(dx,dz);else p.over=true}
     if(!f.over||p.over){
      want=atan2(dx,dz);go=1
      for(const o of list)if(o!==p&&o.mode==='walk'){const X=o.x-p.x,Z=o.z-p.z,l=hypot(X,Z);if(l<1.1&&X*sin(p.a)+Z*cos(p.a)>.2&&cos(o.a-p.a)>.3)go=min(go,.9*o.speed/p.speed*max(.3,l/1.1))}
      const m=min(d,p.speed*p.pace*dt);p.x+=dx/d*m||0;p.z+=dz/d*m||0;p.step+=m
      if(d-m<.25){p.t=f.t;p.n=f.n;p.k=f.k;p.dir=f.dir;p.over=false;p.next=null;if(!look(p)){p.turning=true;p.wait=2.5+part(p.key,14)*5}}
     }
    }
    if(p.turning&&p.wait<1.1&&p.wait>0)want=p.back??=p.a+PI;else p.back=undefined
   }else if(p.mode==='cross'){
    const u=p.ends[p.at],v=p.ends[1-p.at];want=atan2(v[0]-u[0],v[1]-u[1])
    const held=red(p.road);if(!p.over&&held&&!p.held&&!traffic((u[0]+v[0])/2,(u[1]+v[1])/2,cars,p.road.w/2))p.due=.6+part(p.key,15)*1.2
    p.held=held;if(p.due>0){p.due-=dt;if(p.due<=0)p.over=true}
    if(p.over){go=1;const d=hypot(v[0]-p.x,v[1]-p.z),m=min(d,(1.35+.25*part(p.key,16))*p.pace*dt);p.x+=(v[0]-p.x)/d*m||0;p.z+=(v[1]-p.z)/d*m||0;p.step+=m;if(d-m<.05){p.over=false;p.at=1-p.at;go=0}}
   }
   p.pace=ease(p.pace,go,dt*4);if(p.pace<.01)p.pace=0
   p.a+=bend(want-p.a)*min(1,dt*(p.mode==='walk'||p.mode==='cross'?3.2:0))
  }
  for(const p of list){const y=height(p.x,p.z);p.y=p.y===undefined?y:ease(p.y,y,dt*9)} // the only place that asks how high the ground is
  return list
 }
 return {plan,move,busy,get list(){return list},rail,limit:(x,z)=>inMarket(x,z)?PACKED:LIMIT}
}
