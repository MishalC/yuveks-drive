// The plants themselves, grown from rules with a fixed seed. Each kind comes as a close, a middle and a far version.
// Leaves are cards cut from docs/photo/leaves.webp, in tufts over the outside of each bough.
import * as T from 'three'
import {SHEET} from './leaf-sheet.js'
const {sin,cos,abs,min,max,floor,round,sqrt,PI,hypot,pow,atan2}=Math
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),smooth=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)},tinted=(c,k)=>c.map(v=>v*k)
const chance=seed=>()=>(seed=seed*16807%2147483647)/2147483647
const BARK={rough:[.115,.092,.07],mango:[.12,.096,.072],grey:[.17,.15,.125],palm:[.25,.215,.17]}

// Collects corners. own: 0 to 1, how far this part takes the plant's own colour. Wood uses the bark picture, everything else the leaf sheet.
function maker(seed){
 const P=[],N=[],X=[],U=[],C=[],D=[],I=[],r=chance(seed)
 const spot=(p,n,x,u,v,c,ao=1,sway=0,own=1,wood=0)=>{P.push(...p);N.push(...n);X.push(...x);U.push(u,v);C.push(...c);D.push(ao,sway,own,wood);return P.length/3-1}
 const out=()=>unit([r()-.5,r()-.5,r()-.5]),index=(a,b,c)=>I.push(a,b,c)
 // A flat card standing on its foot. dir: where it points. face: which way it looks. vol: the direction of the whole clump, which softens the light.
 function card(o,dir,face,len,wide,piece,c,{ao=1,sway=.6,vol=null,soft=.6,rows=1,droop=0,own=1,foot=1,uv=[0,1]}={}){
  dir=unit(dir);const x=unit(cross(dir,face)),f=cross(x,dir),n=unit(vol?mix(f,vol,soft):f),[L,B,W,H]=SHEET[piece];let was
  for(let j=0;j<=rows;j++){const t=j/rows,p=add(add(o,dir,len*t),[0,-1,0],droop*len*t*t),k=[-1,1].map(s=>spot(add(p,x,s*wide/2),n,x,L+W*(s<0?uv[0]:uv[1]),B+H*t*foot,c,ao,sway*(.5+.5*t),own));if(was)I.push(was[0],was[1],k[1],was[0],k[1],k[0]);was=k}
 }
 // A card that always turns to face you. Its light falls as on a ball, so a few of them make a full bough. data.w carries its size.
 function puff(c,size,n,piece,tone,{ao=1,sway=.4}={}){const [L,B,W,H]=SHEET[piece],g=r()<.5?-1:1,k=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>spot(c,n,[x,y,0],L+W*(.5+x*g*.5),B+H*(.5+y*.5),tone,ao,sway,1,size/8.5));I.push(k[0],k[1],k[2],k[0],k[2],k[3])}
 // A round limb along points of [x, y, z, radius].
 function limb(list,sides,c,{wood=1,ao=1,sway=0,own=0,grain=false}={}){
  let X0=[1,0,.2],was,len=0;const box=SHEET.plain
  list.forEach((p,i)=>{const d=unit(add(list[min(list.length-1,i+1)],list[max(0,i-1)],-1)),a=unit(cross(cross(d,X0),d)),b=cross(d,a);X0=a;if(i)len+=hypot(...add(p,list[i-1],-1).slice(0,3));const turns=max(1,round(p[3]*5.5)),shade=typeof ao==='function'?ao(p):ao
   const row=Array.from({length:sides+1},(_,k)=>{const q=k/sides*PI*2,n=add(tinted(a,cos(q)),b,sin(q));if(grain)return spot(add(p,n,p[3]),n,d,len/1.3,k/sides*max(1,round(list[0][3]*4)),c,shade,sway*i/list.length,own,wood);return spot(add(p,n,p[3]),n,unit(add(tinted(a,-sin(q)),b,cos(q))),wood?k/sides*max(1,round(list[0][3]*5.5)):box[0]+box[2]*(.04+.92*k/sides),wood?len/1.6:box[1]+box[3]*(.03+.94*min(1,len/2.4)),c,shade,sway*i/list.length,own,wood)})
   if(was)for(let k=0;k<sides;k++)I.push(was[k],was[k+1],row[k+1],was[k],row[k+1],row[k]);was=row})
 }
 const ball=(c,a,b,tone,ao=1,sides=6)=>{const rows=3;limb(Array.from({length:rows+2},(_,j)=>{const q=j/(rows+1)*PI;return [c[0],c[1]-cos(q)*b,c[2],max(.001,sin(q)*a)]}),sides,tone,{wood:0,ao})}
 function geometry(){
  const g=new T.BufferGeometry(),small=(list,n,sign)=>{const q=sign?Int8Array:Uint8Array,k=sign?127:255,wide=new q(list.length/n*4);for(let i=0;i<list.length/n;i++)for(let j=0;j<n;j++)wide[i*4+j]=round(max(sign?-1:0,min(1,list[i*n+j]))*k);return new T.BufferAttribute(wide,4,true)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',small(N,3,1));g.setAttribute('axis',small(X,3,1));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('tint',small(C.map(v=>sqrt(v)),3));g.setAttribute('data',small(D,4))
  g.setIndex(P.length/3<65536?new T.Uint16BufferAttribute(I,1):new T.Uint32BufferAttribute(I,1));return g
 }
 return {r,spot,out,index,card,puff,limb,ball,geometry}
}

// A dense tree. Its crown is a heap of uneven lobes: a dark core inside each, tufts of leaves over the outside, and tresses
// hanging from the lower edge. Every lobe hangs on a limb. lobes: [x, y, z, radius, height]. airy: no core, so sky shows through.
function crown(level,{seed,lobes,leaf,near,mass,tint,fresh=[1.55,1.3,.8],bark,trunk,fork,lean=.1,airy=false,skirt=.5,tufts=1,cards=6,rough=.16,old=.006,hole=.75,mains=5,drape=1}){
 const m=maker(seed*31+level*7),s=chance(seed*17+3),few=level===2,L=lobes(s),all=L.reduce((v,l)=>v+l[3]**2,0),C=[0,1,2].map(k=>L.reduce((v,l)=>v+l[k]*l[3]**2,0)/all),low=min(...L.map(l=>l[1]-l[4])),high=max(...L.map(l=>l[1]+l[4])),R=max(...L.map(l=>hypot(l[0]-C[0],l[2]-C[2])+l[3]))
 const inside=(p,l)=>hypot((p[0]-l[0])/l[3],(p[1]-l[1])/l[4],(p[2]-l[2])/l[3])
 // The core goes first, so the chip skips whatever lies behind it.
 if(!airy)for(const [x,y,z,r,h] of L){const rows=few?3:4,sides=few?6:8,[A,B,W,H]=SHEET.thick,turn=s()*6,row=Array.from({length:rows+1},(_,j)=>{const q=j/rows*PI;return Array.from({length:sides+1},(_,i)=>{const g=i/sides*PI*2+turn,n=[sin(q)*cos(g),cos(q),sin(q)*sin(g)],k=(few?.5:.66)*(1+.2*sin(g*3+x)*sin(q)+.12*cos(g*2+j)),vol=unit([n[0]+(x-C[0])/R,n[1]+.15,n[2]+(z-C[2])/R]);return m.spot([x+n[0]*r*k,y+n[1]*h*k,z+n[2]*r*k],vol,unit([-sin(g),0,cos(g)]),A+W*(.03+.94*abs((i/sides*4)%2-1)),B+H*(.03+.94*abs((j/rows*3)%2-1)),tint.map(v=>v*.5),.26+.2*(n[1]*.5+.5),0,1,0)})})
  for(let j=0;j<rows;j++)for(let i=0;i<sides;i++){if(j)m.index(row[j][i],row[j][i+1],row[j+1][i]);if(j<rows-1)m.index(row[j][i+1],row[j+1][i+1],row[j+1][i])}}
 // Trunk with a flared foot, then a bent limb to each lobe.
 const F=[(s()-.5)*fork*lean*2,fork,(s()-.5)*fork*lean*2],knot=s()*6,foot=Array.from({length:few?3:7},(_,j)=>{const t=j/(few?2:6);return [F[0]*t*t+.09*sin(t*5+knot)*(1-t)*t*4*trunk*3,F[1]*t,F[2]*t*t+.07*sin(t*4+knot)*(1-t)*t*4*trunk*3,trunk*(1-.22*t)*(1+.7*Math.exp(-t*11))*(1+.07*sin(t*17+knot))]})
 m.limb(foot,few?5:level?6:9,BARK[bark],{grain:true,ao:p=>.35+.5*(1-smooth(fork*.45,fork,p[1]))})
 // A few main limbs leave the fork. The other lobes hang on a branch that leaves the nearest of them half way.
 const bones=[],inner=tinted(BARK[bark],airy?.8:.5);L.forEach((l,i)=>{const main=i<mains,n=few?2:level?3:6;let from=[...F,0],w=trunk*(main?.62-.05*i:.3),bow=.09*l[3]
  if(!main){let best=1e9;for(const b of bones){const d=hypot(b[0]-l[0],(b[1]-l[1])*1.5,b[2]-l[2]);if(d<best){best=d;from=b}}w=min(w,from[3]*.8);bow*=.5}
  const list=Array.from({length:n+1},(_,j)=>{const t=j/n,u=main?pow(t,1.2):t;return [from[0]+(l[0]-from[0])*u+bow*sin(t*6+i*2)*t,from[1]*(main?1-.1*(1-t):1)+(l[1]-.15*l[4]-from[1]*(main?1-.1*(1-t):1))*pow(t,main?.8:1),from[2]+(l[2]-from[2])*u+bow*cos(t*5+i)*t,w*(1-.62*t)]})
  if(main)bones.push(...list.slice(few?1:2,-1))
  if(!few||airy||i<3)m.limb(list,few?3:level?4:6,inner,{grain:true,ao:.25,sway:.1})
  if(level===0)for(let k=0;k<(airy?5:3);k++){const b=list[3+k%3],a=s()*6.3,e=[l[0]+cos(a)*l[3]*.72,l[1]+(s()-.35)*l[4]*.8,l[2]+sin(a)*l[3]*.72];m.limb([[b[0],b[1],b[2],b[3]*.55],[(b[0]+e[0])/2,(b[1]+e[1])/2-.1,(b[2]+e[2])/2,b[3]*.38],[...e,.012]],4,inner,{ao:.3,sway:.3})}})
 const leaves=[],count=few?max(5,round(5.5*tufts)):0
 L.forEach((l,i)=>{
  const [x,y,z,r,h]=l,n=few?count:max(5,round((r*r*2+r*h*4)*1.3*tufts)),turn=s()*6.3
  for(let j=0;j<n;j++){
   const v=1-2*(j+.5)/n,g=j*2.39996+turn+(s()-.5)*.5,w=sqrt(1-v*v),d=[w*cos(g),v,w*sin(g)],k=(few?.72:.84)+rough*(s()-.5)*2+(s()<.14?.16:0),c=[x+d[0]*r*k,y+d[1]*h*k,z+d[2]*r*k]
   let first=9,second=9,other=9;L.forEach((q,e)=>{const f=inside(c,q);if(e!==i)other=min(other,f);if(e===i||f<first){if(e!==i&&f<first)second=min(second,first);first=f}else second=min(second,f)})
   const shade=.72+.56*s(),young=s();if((few?other:first)<hole&&s()<.9||c[1]<1.2)continue
   const up=d[1]*.5+.5,rise=(c[1]-low)/(high-low),way=unit([(c[0]-C[0])/R,(c[1]-C[1])/(high-low)*1.6,(c[2]-C[2])/R]),vol=unit([d[0]*.62+way[0]*.7,d[1]*.62+way[1]*.5+.22,d[2]*.62+way[2]*.7]),open=pow((airy?.85:.55+.45*smooth(.85,1.5,second))*(.55+.45*up)*(.66+.34*rise),.85)
   const f=smooth(.62,1,young)*up*rise,col=(q,e)=>{const c=tint.map((v,i)=>v*shade*q*(1+(fresh[i]-1)*f));const dry=smooth(.45,1,(young*7.13)%1)*.4;return e<old?[tint[1]*1.5,tint[1]*1.2,tint[2]]:mix(c,[c[1]*1.02,c[1]*1.04,c[1]*.36],dry)}
   const hang=d[1]<.05&&s()<skirt&&(airy?1:rise<.55),size=leaf*(.95+.35*s())
   if(few){leaves.push([hypot(...d)*k+.3*v,()=>m.puff(c,min(3.8,max(r,h)*(1.05+.35*s())),vol,mass,col(1,1),{ao:open,sway:.3})]);continue}
   if(level){
    leaves.push([k,()=>m.puff(c,size*1.55,vol,mass,col(1,1),{ao:open,sway:.4})])
    const o=add(c,m.out(),.3);leaves.push([k+.05,()=>m.card(add(o,d,-.35*size),add(add(d,m.out(),.7),[0,-1,0],hang?1.3:.2),add(add(m.out(),d,.5),[0,1,0],.6),size*(hang?1.5*drape:1.5),size*(hang?.9:1.35),hang?'hang':mass,col(.95,1),{ao:min(1,open*1.08),vol,soft:.72})])
   }else for(let t=0;t<cards;t++){
    const e=unit(add(m.out(),d,.8)),out=m.r(),o=[c[0]+e[0]*.42*size,c[1]+e[1]*.34*size,c[2]+e[2]*.42*size],deep=dot(add(o,c,-1),d)/size,drop=hang&&t<cards*.6,wild=.72+.56*m.r()
    const dir=drop?[d[0]*.35+(m.r()-.5)*.5,-1,d[2]*.35+(m.r()-.5)*.5]:add(add(d,m.out(),.95),[0,-1,0],.22),ao=min(1,open*(.5+.5*smooth(-.35,.3,deep))*(.85+.3*out)),len=size*(drop?1.25*drape:.82+.4*m.r())
    leaves.push([k+deep*.3+(drop?.1:0),()=>m.card(add(o,d,-.3*size),dir,add(add(m.out(),d,.55),[0,1,0],.7),len,drop?len*.5/sqrt(drape):len*(.85+.25*m.r()),drop?'hang':near[(j+t)%near.length],col(wild,m.r()),{ao,vol:unit(add(vol,e,.35)),soft:.62,droop:.1})])
   }
  }
 })
 // Outer leaves first, so the ones hidden behind them are skipped.
 leaves.sort((a,b)=>b[0]-a[0]);for(const [,make] of leaves)make()
 return m.geometry()
}
// Crown plans. Each gets its own dice and returns uneven lobes.
const DOME=(R,base,top,n,flat=.85)=>s=>{const H=top-base,out=[[(s()-.5)*R*.4,base+H*.62,(s()-.5)*R*.4,R*.62,H*.4]],off=s()*6.3,heavy=s()*6.3;for(let i=0;i<n;i++){const a=off+i/n*PI*2+(s()-.5)*.7,k=1+.24*cos(a-heavy),r=R*(.36+.16*s())*k,up=s();out.push([cos(a)*R*.6*k,base+r*flat+H*.42*up*(i%2?1:.35),sin(a)*R*.6*k,r,r*flat])}return out}
const CONE=(R,base,top,n)=>s=>Array.from({length:n},(_,i)=>{const t=i/(n-1),a=i*2.4+s(),r=R*(.74-.5*pow(t,1.25))*(.9+.2*s());return [cos(a)*R*.34*(1-t),base+r*.8+(top-base-r*1.5)*t,sin(a)*R*.34*(1-t),r,r*1.05+.25]})
const SPREAD=(R,base,top,n)=>s=>{const out=[],heavy=s()*6.3;for(let i=0;i<n;i++){const t=sqrt((i+.4)/n),a=i*2.39996+(s()-.5)*.5,k=1+.16*cos(a-heavy),r=R*(.3+.1*s())*(1.12-.3*t);out.push([cos(a)*R*.78*t*k,base+(top-base)*(1-pow(t,2.1))*(.78+.3*s()),sin(a)*R*.78*t*k,r,r*(.4+.12*s())])}return out}

// Palm leaves. rise: how steeply each starts. arc: how far it bends over. Close up every leaflet is its own folded blade, further off a strip of the sheet.
function palm(level,{seed,count,len,rise,arc,start,leaflet,pairs,wide,hang,tint,dead=0,lift=.25,nuts=false,sheath=0,strips=6}){
 const m=maker(seed+level),s=chance(seed),green=mix(tint,[.16,.17,.05],.45)
 for(let i=0;i<count;i++){
  const old=i/(count-1),a=i*2.39996+(s()-.5)*.5,l=len*(.86+.26*s())*(1-.22*smooth(.25,0,old)),e0=rise[0]+(rise[1]-rise[0])*pow(old,.8)+(s()-.5)*.16,bend=(arc[0]+(arc[1]-arc[0])*old)*(.85+.3*s()),roll=(s()-.5)*1.1,brown=i>=count-dead,K=12
  const line=[[0,0,0,e0]];for(let j=1;j<=K;j++){const e=e0-bend*pow(j/K,1.25),q=line[j-1];line.push([q[0]+cos(e)*l/K,q[1]+sin(e)*l/K,0,e])}
  const A=[sin(a),0,cos(a)],side=[cos(a),0,-sin(a)],at=t=>{const u=min(K-.001,max(0,t*K)),j=floor(u),f=u-j,p=line[j],q=line[j+1],e=p[3]+(q[3]-p[3])*f,T=[A[0]*cos(e),sin(e),A[2]*cos(e)],w=roll*t,Y=unit(cross(T,side)),up=Y[1]<0&&abs(e)<1.5?tinted(Y,-1):Y,S=unit(add(tinted(side,cos(w)),up,sin(w)));return {p:[A[0]*(p[0]+(q[0]-p[0])*f),p[1]+(q[1]-p[1])*f,A[2]*(p[0]+(q[0]-p[0])*f)],T,S,Y:unit(add(tinted(up,cos(w)),side,-sin(w)))}}
  const tone=(.86+.28*s())*(1-.12*old),col=brown?[.19,.125,.06]:mix(tinted(tint,tone),[.13,.13,.03],smooth(.72,1,old)*.5),shade=(.45+.55*smooth(1,.1,old)),rib=level===2?2:level?4:7
  m.limb(Array.from({length:rib+1},(_,j)=>{const t=j/rib,{p}=at(t);return [...p,len*.0088*(1-.82*t)+(j?0:len*.006)]}),level?3:4,brown?[.16,.11,.06]:green,{wood:0,ao:t=>.5+.5*smooth(0,len*.3,hypot(...t.slice(0,3))),sway:.5,own:1})
  const size=t=>leaflet*pow(sin(PI*(.16+.8*(t-start)/(1-start))),.75)*(1-.25*t),droop=hang*(.55+.75*old)
  const blade=(t,g,k,lean)=>{const {p,T,S,Y}=at(t),d=unit(add(add(tinted(S,g),T,.5+.5*t+lean),Y,lift*(1-old*.8)));return {p,T,Y,d,q:f=>add(add(p,d,k*f),[0,-1,0],droop*k*f*f)}}
  const light=f=>shade*(.72+.28*f)
  for(const g of [-1,1]){
   if(level===0)for(let j=0;j<pairs;j++){
    const t=start+(1-start)*(j+.5*(g>0)+s()*.5)/pairs,k=size(t)*(.88+.24*s());if(t>.995||s()<.03)continue
    const {T,d,q,Y}=blade(t,g,k,(s()-.5)*.3),x=unit(add(T,d,-dot(T,d))),vol=unit(add(add(Y,A,.35),[0,.35,0])),[L,B,W,H]=SHEET.blade,c=tinted(col,.82+.36*s()),twist=(s()-.5)*.7;let was
    for(const [f,w] of [[0,.55],[.34,1],[.72,.72],[1,0]]){const o=q(f),n=unit(mix(unit(add(cross(x,d).map(v=>v*(dot(cross(x,d),Y)<0?-1:1)),x,twist)),vol,.35)),sw=.4+.6*f,ao=light(f);if(!w){const e=m.spot(o,n,x,L+W/2,B+H*.95,c,ao,sw);tri(was[0],was[1],e);break}const e=[-1,1].map(v=>m.spot(add(o,x,v*w*wide/2),n,x,L+W*(.5+v*.45),B+H*(.05+f*.9),c,ao,sw));if(was){tri(was[0],was[1],e[1]);tri(was[0],e[1],e[0])}was=e}
   }else{
    const n=level===1?strips:max(2,round(strips/2.5)),rows=level===1?2:1,[L,B,W,H]=SHEET.frond;let was
    for(let j=0;j<=n;j++){const t=start+(1-start)*j/n,{T,Y,d,q}=blade(t,g,size(min(.97,t))*1.05,0),x=unit(add(T,d,-dot(T,d))),f=cross(x,d),vol=unit(add(add(Y,A,.35),[0,.35,0])),nn=unit(mix(dot(f,Y)<0?tinted(f,-1):f,vol,.35)),span=level===1?.5:1,from=floor(s()*2)*.5*(level===1?1:0)
     const row=u=>Array.from({length:rows+1},(_,v)=>{const w=v/rows;return m.spot(q(w),nn,x,L+W*u,B+H*(.02+w*.97),col,light(w),.4+.6*w)})
     if(was){const b=row(was.u1);for(let v=0;v<rows;v++){tri(was.k[v],was.k[v+1],b[v+1]);tri(was.k[v],b[v+1],b[v])}}
     if(j<n)was={k:row(from),u1:from+span}}
   }
  }
 }
 function tri(a,b,c){m.index(a,b,c)}
 if(nuts&&level<2)for(let i=0;i<11;i++){const a=i*2.4,k=.2+.07*(i%3);m.ball([k*sin(a),-.16-.09*(i%4),k*cos(a)],.1,.125,[[.16,.17,.045],[.24,.15,.05],[.12,.15,.04]][i%3],.75,level?4:6)}
 if(nuts&&!level)for(let i=0;i<5;i++){const a=i*1.26;m.card([0,-.35,0],[sin(a),.75,cos(a)],[sin(a),0,cos(a)],.75,.3,'plain',[.13,.085,.045],{ao:.5,own:0,sway:0})}
 if(sheath)m.limb([[0,-sheath,0,.088],[0,-sheath*.86,0,.102],[0,-sheath*.5,0,.1],[0,-sheath*.12,0,.075],[0,.1,0,.03]],level?4:7,[.1,.17,.045],{wood:0,ao:.85})
 return m.geometry()
}

// Palm trunk one unit tall with scar rings and a swollen foot. It is stretched and leaned where it is planted.
function trunk(level,{wide,foot,rings,tint,bend=.5}){
 const m=maker(5),R=level?5:10,Q=level?6:rings,list=Array.from({length:Q+1},(_,j)=>{const t=j/Q;return [t*t*bend,t,0,(wide+foot*Math.exp(-t*13)+wide*.22*(1-t))*(level||j%2?1:.93)]})
 m.limb(list,R,tint,{ao:p=>.6+.4*smooth(0,.05,p[1])});return m.geometry()
}

// A clump of bananas: soft stems wrapped in old leaf, with torn leaves arching out.
function banana(level){
 const m=maker(41),s=chance(67),[L,B,W,H]=SHEET.banana
 for(const [x,z,h] of [[0,0,2.5],[.75,.3,1.9],[-.5,.65,2.2],[-.25,-.7,1.5],[.5,-.55,1]].slice(0,level===2?3:5)){
  const lean=[x*.16,0,z*.16];m.limb([[x,0,z,.125],[x+lean[0]*.1,h*.12,z+lean[2]*.1,.1],[x+lean[0]*.5,h*.5,z+lean[2]*.5,.085],[x+lean[0],h,z+lean[2],.05]],level?4:7,mix([.1,.13,.04],[.17,.1,.05],s()*.6),{wood:0,ao:p=>.45+.4*p[1]/h,own:.4})
  const n=level===2?5:8;for(let i=0;i<n;i++){
   const old=i/(n-1),a=i*2.39996+s()*.5+x*3,l=(1.25+.85*(h/2.5))*(.85+.3*s()),e0=1.42-old*1.05+s()*.12,bend=.45+1.45*sqrt(old)+.4*s(),rows=level===2?2:level?4:8,A=[sin(a),0,cos(a)],side=[cos(a),0,-sin(a)],col=mix([.052,.108,.021],old>.9&&s()<.6?[.2,.14,.06]:[.09,.15,.03],s()*.6+.4*old),w=.27*(.85+.3*s())
   let p=add([x+lean[0],h-.06,z+lean[2]],A,.03),was;const stalkTo=.2
   for(let j=0;j<=rows;j++){
    const t=j/rows,e=e0-bend*pow(t,1.3),T=[A[0]*cos(e),sin(e),A[2]*cos(e)],Y=unit(cross(T,side)),up=Y[1]<-.2?tinted(Y,-1):Y,n=unit(add(up,[0,1,0],.25)),fold=.42-.3*t
    const k=[-1,0,1].map(v=>m.spot(add(add(p,side,v*w*cos(fold)),up,abs(v)*w*sin(fold)*(1-1.5*old*t)),unit(add(n,side,-v*.35)),side,L+W*(.5+v*.5),B+H*max(0,(t-stalkTo*.2)/(1-stalkTo*.2)),col,.55+.45*min(1,t*2),.25+.75*t,1))
    if(was)for(const v of [0,1]){m.index(was[v],was[v+1],k[v+1]);m.index(was[v],k[v+1],k[v])}was=k;p=add(p,T,l/rows)
   }
  }
 }
 return m.geometry()
}

// Frangipani: bare grey forks that split again and again, with leaves and white flowers only at the ends.
function frangipani(level){
 const m=maker(91),s=chance(23),ends=[]
 const split=(p,d,l,w,n)=>{const q=add(p,d,l),h=add(mix(p,q,.5),[0,-1,0],l*.05);if(level<2||n>1)m.limb([[...p,w],[...h,w*.9],[...q,w*.82]],level?3:w>.05?7:5,BARK.grey,{ao:.5+.3*(4-n)/4,sway:n<2?.3:0});if(!n){ends.push([q,d]);return}
  const k=n===4?4:n===1&&s()<.4?3:2,a0=s()*6.3,x=unit(cross(d,[.3,.2,1])),y=cross(d,x);for(let i=0;i<k;i++){const a=a0+i/k*PI*2,o=.62+.25*s();split(q,unit(add(add(add(tinted(d,1),x,cos(a)*o*1.15),y,sin(a)*o*1.15),[0,1,0],.18)),l*(.68+.2*s()),w*.68,n-1)}}
 split([0,0,0],unit([.08,1,.05]),1.05,.13,4)
 for(const [p,d] of ends){
  const n=level===2?2:level?5:10,a0=s()*6.3,vol=unit(add(unit([p[0],p[1]-2,p[2]]),d)),shade=.85+.3*s()
  for(let i=0;i<n;i++){const a=a0+i*2.39996,x=unit(cross(d,[.2,.1,1])),y=cross(d,x),away=add(tinted(x,cos(a)),y,sin(a)),o=.55+.7*(i/n);m.card(add(p,d,-.05*i/n),add(add(tinted(d,1-o*.72),away,o),[0,-1,0],.1),add(tinted(d,1),away,-.3),(.3+.1*s())*(level?1.3:1),(.095+.02*s())*[1,1.7,3.6][level],'long',tinted([.042,.08,.018],shade*(.85+.3*s())),{ao:.55+.45*smooth(1.4,3.2,p[1]),vol,soft:.3,rows:level?1:3,droop:.25,sway:.5,own:.6})}
  if(s()<.62)for(let i=0;i<(level?1:2);i++)m.card(add(add(p,d,.05),m.out(),.03),add(tinted(d,.25),m.out(),.5),add(d,m.out(),.4),.24*(level?1.25:1),.24*(level?1.25:1),'flower',[.62,.58,.46],{ao:1,vol,soft:.3,own:0,sway:.5})
 }
 return m.geometry()
}

// Two metres of clipped hedge over a dark heart.
function hedge(level){
 const m=maker(17),tint=[.032,.06,.014],X=1,Y=1.15,Z=.34,n=level?58:330,[L,B,W,H]=SHEET.thick
 for(const [d,x,a,b,o] of [[[0,0,1],[1,0,0],X,Y/2-.05,Z*.5],[[0,0,-1],[-1,0,0],X,Y/2-.05,Z*.5],[[0,1,0],[1,0,0],X,Z*.5,Y/2-.1],[[1,0,0],[0,0,-1],Z*.5,Y/2-.05,X-.06],[[-1,0,0],[0,0,1],Z*.5,Y/2-.05,X-.06]]){const y=cross(d,x),q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>m.spot(add(add(add([0,Y/2,0],d,o),x,u*a),y,v*b),d,x,L+W*(.5+u*.48),B+H*(.5+v*.48),tinted(tint,.7),.3,0,1));m.index(q[0],q[1],q[2]);m.index(q[0],q[2],q[3])}
 for(let i=0;i<n;i++){const u=m.r(),top=u<.3,end=u>.9,g=m.r()<.5?-1:1,d=top?[0,1,0]:end?[g,0,0]:[0,0,g],o=[(m.r()*2-1)*X,top?Y-.13:.03+m.r()*(Y-.12),top?(m.r()*2-1)*Z*.9:g*(Z-.14)];if(end){o[0]=g*(X-.1);o[2]=(m.r()*2-1)*Z*.8}
  const dir=unit(add(add(tinted(d,.3),m.out(),.8),[0,1,0],.4)),k=(level?.55:.3)*(.8+.4*m.r());m.card(o,dir,add(d,m.out(),.4),k,k,'small',tinted(tint,(.75+.5*m.r())*(top?1.25:1)),{ao:(.4+.6*smooth(0,.9,o[1]))*(.75+.25*m.r()),vol:unit(add(d,[0,.3,0])),soft:.55,sway:.1})}
 return m.geometry()
}

// Bougainvillea: a loose mound that spills over, green inside and covered in papery colour.
function climber(level){
 const m=maker(29),s=chance(83)
 for(let i=0;i<5;i++){const a=i*1.3;m.limb([[.08*cos(a),0,.08*sin(a),.035],[.35*cos(a),1.05,.3*sin(a),.024],[1.05*cos(a),1.75+.2*s(),.7*sin(a),.008]],level?3:4,BARK.rough,{ao:.5,sway:.2})}
 for(let i=0;i<22;i++){const a=i*2.39996,h=1-i/22*1.75,w=sqrt(max(.05,1-h*h)),c=[w*1.1*cos(a),1.3+h*(h<0?1.05:.66),w*.85*sin(a)],bloom=s()<.8-(h<0?.45:0)
  const n=level===2?2:level?6:27;for(let j=0;j<n;j++){const d=unit(add(add(m.out(),[c[0],(c[1]-1.2)*.8,c[2]],.55),[0,1,0],.15)),o=add(c,d,.12+.28*m.r()),flower=bloom&&d[1]>-.25&&m.r()<.72,k=[.21,.44,.8][level]*(.8+.4*m.r())
   m.card(o,add(add(d,m.out(),.6),[0,-1,0],.25),add(d,m.out(),.4),k,k,flower?'petals':'small',flower?tinted([.8,.8,.8],.8+.4*m.r()):tinted([.036,.068,.016],.8+.4*m.r()),{ao:.45+.55*smooth(.2,1,hypot(o[0]/1.4,(o[1]-1.3)/.95,o[2]/1.1)),vol:unit(add(d,[0,.3,0])),soft:.5,own:flower?1:0,sway:.5})}}
 return m.geometry()
}

// A metre and a half of rough growth for the foot of a wall: grass tufts with broad-leaved weeds between them.
function weeds(level){
 const m=maker(53);for(let i=0;i<(level?5:11);i++){const x=(i/(level?5:11)-.5)*1.5+m.r()*.12,z=pow(m.r(),2)*.35,broad=m.r()<.38,h=(broad?.24+.26*m.r():.16+.3*m.r())*(1-z),a0=m.r()*3;for(let j=0;j<(level?1:2);j++){const a=a0+j*1.5;m.card([x,-.02,z],[.1*(m.r()-.5),1,.25*m.r()],[sin(a),.1,cos(a)],h,h*(broad?1.1:1.25),broad?'weed':'grass',broad?[.06,.1,.028]:mix([.1,.13,.035],[.2,.17,.075],m.r()),{ao:.8,vol:[0,1,0],soft:.75,sway:.25})}}
 return m.geometry()
}

// A garden shrub, and the same plant standing in a clay or cement pot. The instance colour turns green leaves red or yellow.
function shrub(level,potted){
 const m=maker(61),foot=potted?.34:0,n=potted?(level?3:7):(level?6:17),wide=potted?.13:.36
 if(potted){const clay=[.24,.085,.04];m.limb([[0,0,0,.13],[0,.02,0,.14],[0,.3,0,.19],[0,.36,0,.205],[0,.36,0,.17],[0,.33,0,.02]],level?6:10,clay,{wood:0,ao:p=>.45+.5*smooth(0,.2,p[1])})}
 for(let i=0;i<n;i++){const a=i*2.39996,k=sqrt((i+.5)/n),o=[cos(a)*k*wide,foot+(potted?-.02:.02+.3*m.r()*(1-k)),sin(a)*k*wide],d=unit([cos(a)*k*1.1+(m.r()-.5)*.4,1.05,sin(a)*k*1.1+(m.r()-.5)*.4]),l=(potted?.62:.85)*(.75+.5*m.r())*(level?1.25:1)
  m.card(o,d,[cos(a)+(m.r()-.5),.35,sin(a)+(m.r()-.5)],l,l*(.9+.2*m.r()),i%3===2&&!potted?'small':'broad',tinted([.034,.07,.017],.75+.5*m.r()),{ao:.5+.5*k,vol:unit([cos(a)*k,.9,sin(a)*k]),soft:.55,rows:level?1:2,droop:.14,sway:.5})}
 return m.geometry()
}

// name: [close, middle, far] and, in metres, where each hands over to the next. wide: room it needs when deciding whether it is in view.
export function createShapes(){
 const of=(make,o)=>[0,1,2].map(level=>make(level,o)),far=[21,66,320]
 const tree=(wide,tall,o,ends=far)=>({levels:of(crown,o),ends,wide,tall,crown:1,warp:o.warp??.17})
 return {
  // Mango and jak: full and low, with leaves down to a garden wall.
  mango:tree(5,4.4,{seed:12,lobes:DOME(3.5,2.3,7.8,7),leaf:.98,near:['mass','mango','mass','sprig'],mass:'mass',tint:[.036,.062,.017],bark:'mango',trunk:.2,fork:2,skirt:.55}),
  // The same family, taller and looser.
  almond:tree(5,5.2,{seed:58,lobes:DOME(3.1,3.2,9.2,6,1),leaf:.9,near:['small','mass','mango'],mass:'mass',tint:[.037,.059,.018],bark:'grey',trunk:.17,fork:3,skirt:.3,rough:.22}),
  // A great old fig whose skirts hang over the wall and the road.
  fig:tree(9,6.4,{seed:91,lobes:DOME(6.3,2.3,12,10,.95),leaf:1.25,near:['mango','sprig'],mass:'mass',tint:[.026,.052,.014],bark:'rough',trunk:.5,fork:3,skirt:.9,tufts:.66,cards:5,warp:.14},[26,72,330]),
  // The old shade tree of the main roads: a tall trunk, a wide dark crown over road and wall, and long hanging branches.
  shade:tree(7.4,7.4,{seed:77,lobes:DOME(5,4.5,11.6,8,.8),leaf:1.15,near:['sprig','mass','mango'],mass:'mass',tint:[.031,.054,.017],bark:'rough',trunk:.31,fork:4,lean:.07,skirt:.9,tufts:.7,cards:6,warp:.13,drape:1.5},[25,72,330]),
  // Ironwood, planted in rows along the old avenues: a dark cone of drooping leaves.
  ironwood:tree(3.6,5,{seed:25,lobes:CONE(2.7,2.8,9.8,6),leaf:.85,near:['sprig','mango'],mass:'mass',tint:[.023,.047,.015],fresh:[2.2,1.25,.9],bark:'rough',trunk:.15,fork:2.4,lean:.02,skirt:.75,warp:.1}),
  // Neem by a shop front: thin, leaning and open.
  neem:tree(4.2,5,{seed:44,lobes:SPREAD(3.1,4.1,6.6,7),leaf:.92,near:['fine'],mass:'plume',tint:[.05,.085,.018],bark:'mango',trunk:.1,fork:2.9,lean:.16,airy:true,skirt:.25,cards:6,warp:.2}),
  rain:tree(12,7,{seed:33,lobes:SPREAD(9.2,6.2,10.6,17),leaf:1.3,near:['fine'],mass:'plume',tint:[.038,.07,.016],bark:'rough',trunk:.44,fork:2.9,mains:6,skirt:.2,tufts:.74,cards:5,warp:.1},[30,78,330]),
  coconut:{levels:of(palm,{seed:11,count:23,len:4.5,rise:[1.42,-.35],arc:[.55,1.05],start:.14,leaflet:1,pairs:44,wide:.05,hang:.34,tint:[.046,.082,.018],dead:2,nuts:true}),ends:[22,60,320],wide:5.5,tall:0},
  coconutTrunk:{levels:[trunk(0,{wide:.13,foot:.12,rings:30,tint:BARK.palm}),trunk(1,{wide:.13,foot:.12,rings:30,tint:BARK.palm})],ends:[40,320],wide:4,tall:4},
  areca:{levels:of(palm,{seed:71,count:9,len:2.1,rise:[1.35,.25],arc:[.9,1.5],start:.12,leaflet:.66,pairs:24,wide:.062,hang:.16,tint:[.048,.088,.019],lift:.5,sheath:.95,strips:5}),ends:[18,48,240],wide:2.6,tall:0},
  arecaTrunk:{levels:[trunk(0,{wide:.085,foot:.05,rings:44,tint:[.24,.23,.18],bend:.12}),trunk(1,{wide:.085,foot:.05,rings:44,tint:[.24,.23,.18],bend:.12})],ends:[26,240],wide:4,tall:4},
  banana:{levels:of(banana),ends:[20,60,200],wide:3.2,tall:1.6},
  frangipani:{levels:of(frangipani),ends:[20,60,220],wide:3,tall:2},
  hedge:{levels:[hedge(0),hedge(1)],ends:[22,150],wide:1.6,tall:.6,crown:1},
  climber:{levels:of(climber),ends:[20,60,200],wide:2.2,tall:1.3},
  shrub:{levels:[shrub(0),shrub(1)],ends:[20,120],wide:1.2,tall:.5,crown:1},
  pot:{levels:[shrub(0,true),shrub(1,true)],ends:[16,55],wide:.8,tall:.5,crown:1},
  weeds:{levels:[weeds(0),weeds(1)],ends:[16,46],wide:1.2,tall:.2,shade:false}
 }
}
