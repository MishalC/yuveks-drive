// The plants themselves, grown from rules with a fixed seed. Each kind comes as a close, a middle and a far version.
// Leaves are cards cut from the sheet in leaf-sheet.js, in clumps at the ends of real branches.
import * as T from 'three'
import {SHEET} from './leaf-sheet.js'
const {sin,cos,abs,min,max,floor,round,sqrt,PI,hypot,pow,atan2}=Math
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),smooth=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)},tinted=(c,k)=>c.map(v=>v*k)
const chance=seed=>()=>(seed=seed*16807%2147483647)/2147483647
const BARK={rough:[.15,.125,.1],mango:[.13,.105,.08],grey:[.26,.24,.21],palm:[.25,.215,.17]}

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
 // A round limb along points of [x, y, z, radius].
 function limb(list,sides,c,{wood=1,piece=null,ao=1,sway=0,own=0}={}){
  let X0=[1,0,.2],was,len=0;const box=SHEET.plain
  list.forEach((p,i)=>{const d=unit(add(list[min(list.length-1,i+1)],list[max(0,i-1)],-1)),a=unit(cross(cross(d,X0),d)),b=cross(d,a);X0=a;if(i)len+=hypot(...add(p,list[i-1],-1).slice(0,3));const turns=max(1,round(p[3]*5.5)),shade=typeof ao==='function'?ao(p):ao
   const row=Array.from({length:sides+1},(_,k)=>{const q=k/sides*PI*2,n=add(tinted(a,cos(q)),b,sin(q));return spot(add(p,n,p[3]),n,unit(add(tinted(a,-sin(q)),b,cos(q))),wood?k/sides*max(1,round(list[0][3]*5.5)):box[0]+box[2]*(.04+.92*k/sides),wood?len/1.6:box[1]+box[3]*(.03+.94*min(1,len/2.4)),c,shade,sway*i/list.length,own,wood)})
   if(was)for(let k=0;k<sides;k++)I.push(was[k],was[k+1],row[k+1],was[k],row[k+1],row[k]);was=row})
 }
 const ball=(c,a,b,tone,ao=1,sides=6)=>{const rows=3;limb(Array.from({length:rows+2},(_,j)=>{const q=j/(rows+1)*PI;return [c[0],c[1]-cos(q)*b,c[2],max(.001,sin(q)*a)]}),sides,tone,{wood:0,ao})}
 function geometry(){
  const g=new T.BufferGeometry(),small=(list,n,sign)=>{const q=sign?Int8Array:Uint8Array,k=sign?127:255,wide=new q(list.length/n*4);for(let i=0;i<list.length/n;i++)for(let j=0;j<n;j++)wide[i*4+j]=round(max(sign?-1:0,min(1,list[i*n+j]))*k);return new T.BufferAttribute(wide,4,true)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',small(N,3,1));g.setAttribute('axis',small(X,3,1));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('tint',small(C.map(v=>sqrt(v)),3));g.setAttribute('data',small(D,4))
  g.setIndex(P.length/3<65536?new T.Uint16BufferAttribute(I,1):new T.Uint32BufferAttribute(I,1));return g
 }
 return {r,spot,out,index,card,limb,ball,geometry}
}

// A branching tree. Clumps of leaves sit on a rounded or umbrella-shaped crown and every clump hangs on a branch.
function tree(level,{seed,R,H,base,low=-.3,clumps,size,cards,leaf,piece,tint,fresh=[1.35,1.2,.9],bark,trunk,fork,limbs,flat=1,umbrella=false,droop=.25,old=.02,gap=.16,inner=.14,also=null,share=.3}){
 const m=maker(seed*31+level*7),s=chance(seed),S=[],mid=base+(umbrella?.2*H:0)
 for(let i=0;i<clumps;i++){
  const a=i*2.39996+(s()-.5)*.5,rough=1+gap*sin(a*2+seed)+gap*.7*sin(a*3+seed*2);let c
  if(umbrella){const q=sqrt((i+.6)/clumps)*rough;c=[q*R*cos(a),base+H*(1-pow(min(1,q),2.2))*(.75+.3*s())-.3*s()*H*(q>.7?1:0),q*R*sin(a)]}
  else{const h=1-(1-low)*(i+.5)/clumps,f=(i%round(1/inner)===0?.35+.2*s():.76+.26*s()),w=sqrt(max(0,1-h*h));c=[w*R*f*rough*cos(a),base+h*H*f,w*R*f*rough*sin(a)]}
  S.push({c,k:size*(.72+.56*s()),shade:.82+.34*s(),young:s()})
 }
 // Trunk, main limbs, then a branch from the nearest limb to each clump.
 const lean=(s()-.5)*fork*.16,F=[lean,fork,(s()-.5)*fork*.1],few=level===2
 const foot=Array.from({length:few?3:6},(_,j)=>{const t=j/(few?2:5);return [F[0]*t*t+.06*sin(t*5)*(1-t),F[1]*t,F[2]*t*t,trunk*(1-.28*t)*(1+.55*Math.exp(-t*9))]})
 m.limb(foot,few?4:level?6:9,BARK[bark],{ao:p=>.55+.45*(1-smooth(fork*.6,fork,p[1]))})
 const bones=[]
 for(let i=0;i<limbs;i++){
  const a=i*2.39996+s()*.6,reach=R*(umbrella?.62+.2*s():.45+.25*s()),top=umbrella?base+H*(.1+.35*s()):base+H*(-.15+.75*s()),n=few?2:level?5:8,w=trunk*(.66-.2*i/limbs),list=[]
  for(let j=0;j<=n;j++){const t=j/n,u=umbrella?pow(t,1.15):pow(t,1.1);list.push([F[0]+(reach*cos(a)-F[0])*u+.12*sin(t*6+i)*R*.1,F[1]-.12*fork*(1-t)+(top-F[1])*pow(t,umbrella?.72:.85),F[2]+(reach*sin(a)-F[2])*u+.12*cos(t*5+i*2)*R*.1,w*(1-.72*t)])}
  m.limb(list,few?3:level?4:6,BARK[bark],{ao:.5,sway:.1});bones.push(...list.slice(1).map(p=>p.slice()))
 }
 if(level<2)S.forEach(({c,k},i)=>{if(level&&i%2)return;let best=1e9,b;for(const q of bones){const d=hypot(c[0]-q[0],(c[1]-q[1])*(q[1]>c[1]?2:1),c[2]-q[2])+(q[4]||0)*size*.5;if(d<best){best=d;b=q}}b[4]=(b[4]||0)+1;
  const h=mix(b,c,.5);h[1]+=best*(umbrella?-.06:.1);const w=min(b[3]*.7,.018+best*.022);m.limb([[b[0],b[1],b[2],w],[h[0],h[1],h[2],w*.75],[c[0],c[1],c[2],w*.35]],level?3:4,BARK[bark],{ao:.45,sway:.3})})
 const count=[cards,max(2,round(cards*.27)),2][level],grow=[1,1.75,2.7][level],leaves=[]
 for(const {c,k,shade,young} of S){
  const way=unit([c[0]/R,(c[1]-mid)/H*.8+.1,c[2]/R])
  for(let j=0;j<count;j++){
   const d=unit(add(add(m.out(),way,level?.75:.5),[0,1,0],umbrella?.25:.12));if(umbrella&&d[1]<-.1)d[1]*=.3
   const o=add(c,[d[0]*k,d[1]*k*flat,d[2]*k],(level===2?.1:.15)+(level?.2:.5)*m.r()),e=hypot(o[0]/R,(o[1]-mid)/H,o[2]/R),up=d[1]*.5+.5
   const ao=(.26+.74*smooth(.3,1.02,e))*(.52+.48*up)*(umbrella?.62+.38*smooth(-.3,.5,(o[1]-c[1])/k+.3):1),vol=unit(add(add(tinted(d,.7),way,.75),[0,.28,0])),face=unit(add(add(m.out(),d,.55),[0,1,0],.75))
   const wild=.84+.32*m.r(),f=smooth(.55,1,young)*up,col=tint.map((v,q)=>v*shade*wild*(1+(fresh[q]-1)*f));if(m.r()<old)col.splice(0,3,tint[1]*1.45,tint[1]*1.3,tint[2])
   const len=leaf*grow*(.78+.44*m.r());leaves.push([e,o,add(add(d,m.out(),.55),[0,-1,0],droop),face,len,len*(.85+.3*m.r()),also&&m.r()<share?also:piece,col,{ao,vol,soft:level?.75:.58,droop:level?0:.08}])
  }
 }
 // Outer leaves first, so the ones hidden behind them are skipped.
 leaves.sort((a,b)=>b[0]-a[0]);for(const [,...q] of leaves)m.card(...q)
 return m.geometry()
}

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
   const old=i/(n-1),a=i*2.39996+s()*.5+x*3,l=(1.25+.85*(h/2.5))*(.85+.3*s()),e0=1.42-old*1.05+s()*.12,bend=.45+1.45*sqrt(old)+.4*s(),rows=level===2?2:level?4:8,A=[sin(a),0,cos(a)],side=[cos(a),0,-sin(a)],col=mix([.066,.135,.027],old>.9&&s()<.6?[.2,.14,.06]:[.09,.15,.03],s()*.6+.4*old),w=.27*(.85+.3*s())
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
  for(let i=0;i<n;i++){const a=a0+i*2.39996,x=unit(cross(d,[.2,.1,1])),y=cross(d,x),away=add(tinted(x,cos(a)),y,sin(a)),o=.55+.7*(i/n);m.card(add(p,d,-.05*i/n),add(add(tinted(d,1-o*.72),away,o),[0,-1,0],.1),add(tinted(d,1),away,-.3),(.3+.1*s())*(level?1.3:1),(.095+.02*s())*[1,1.7,3.6][level],'long',tinted([.06,.11,.026],shade*(.85+.3*s())),{ao:.55+.45*smooth(1.4,3.2,p[1]),vol,soft:.3,rows:level?1:3,droop:.25,sway:.5,own:.6})}
  if(s()<.62)for(let i=0;i<(level?1:2);i++)m.card(add(add(p,d,.05),m.out(),.03),add(tinted(d,.25),m.out(),.5),add(d,m.out(),.4),.24*(level?1.25:1),.24*(level?1.25:1),'flower',[.62,.58,.46],{ao:1,vol,soft:.3,own:0,sway:.5})
 }
 return m.geometry()
}

// Two metres of clipped hedge over a dark heart.
function hedge(level){
 const m=maker(17),tint=[.055,.1,.022],X=1,Y=1.15,Z=.34,n=level?58:330,[L,B,W,H]=SHEET.plain
 for(const [d,x,a,b,o] of [[[0,0,1],[1,0,0],X,Y/2-.05,Z*.5],[[0,0,-1],[-1,0,0],X,Y/2-.05,Z*.5],[[0,1,0],[1,0,0],X,Z*.5,Y/2-.1],[[1,0,0],[0,0,-1],Z*.5,Y/2-.05,X-.06],[[-1,0,0],[0,0,1],Z*.5,Y/2-.05,X-.06]]){const y=cross(d,x),q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>m.spot(add(add(add([0,Y/2,0],d,o),x,u*a),y,v*b),d,x,L+W/2,B+H/2,tinted(tint,.6),.45,0,1));m.index(q[0],q[1],q[2]);m.index(q[0],q[2],q[3])}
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
   m.card(o,add(add(d,m.out(),.6),[0,-1,0],.25),add(d,m.out(),.4),k,k,flower?'petals':'small',flower?tinted([.8,.8,.8],.8+.4*m.r()):tinted([.06,.11,.026],.8+.4*m.r()),{ao:.45+.55*smooth(.2,1,hypot(o[0]/1.4,(o[1]-1.3)/.95,o[2]/1.1)),vol:unit(add(d,[0,.3,0])),soft:.5,own:flower?1:0,sway:.5})}}
 return m.geometry()
}

// A metre and a half of rough growth for the foot of a wall: grass tufts with broad-leaved weeds between them.
function weeds(level){
 const m=maker(53);for(let i=0;i<(level?5:11);i++){const x=(i/(level?5:11)-.5)*1.5+m.r()*.12,z=pow(m.r(),2)*.35,broad=m.r()<.38,h=(broad?.24+.26*m.r():.16+.3*m.r())*(1-z),a0=m.r()*3;for(let j=0;j<(level?1:2);j++){const a=a0+j*1.5;m.card([x,-.02,z],[.1*(m.r()-.5),1,.25*m.r()],[sin(a),.1,cos(a)],h,h*(broad?1.1:1.25),broad?'weed':'grass',broad?[.06,.1,.028]:mix([.1,.13,.035],[.2,.17,.075],m.r()),{ao:.8,vol:[0,1,0],soft:.75,sway:.25})}}
 return m.geometry()
}

// name: [close, middle, far] and, in metres, where each hands over to the next. wide: room it needs when deciding whether it is in view.
export function createShapes(){
 const of=(make,o)=>[0,1,2].map(level=>make(level,o)),T0=[.05,.095,.022]
 const broad={seed:12,R:2.55,H:1.65,base:4.25,clumps:40,size:.66,cards:28,leaf:.5,piece:'mango',also:'small',share:.25,tint:T0,bark:'mango',trunk:.17,fork:2.1,limbs:5}
 return {
  mango:{levels:of(tree,broad),ends:[24,80,310],wide:4.5,tall:3.5},
  // The same family, looser and lighter, so a street does not repeat one outline.
  almond:{levels:of(tree,{...broad,seed:57,R:2.9,H:1.5,base:4.5,low:-.15,clumps:36,size:.62,cards:28,leaf:.46,piece:'small',also:null,gap:.26,tint:[.07,.118,.028],fresh:[1.3,1.18,.9],bark:'grey',trunk:.15,fork:2.4,limbs:6,old:.015,flat:.75}),ends:[24,80,310],wide:4.5,tall:3.5},
  rain:{levels:of(tree,{seed:33,R:8.6,H:3.1,base:6.9,clumps:118,size:1.18,cards:25,leaf:.84,piece:'fine',tint:[.06,.108,.026],fresh:[1.3,1.15,.9],bark:'rough',trunk:.46,fork:2.5,limbs:7,umbrella:true,flat:.5,gap:.1,droop:.1,old:.01}),ends:[34,95,320],wide:12,tall:6},
  coconut:{levels:of(palm,{seed:11,count:23,len:4.5,rise:[1.42,-.35],arc:[.55,1.05],start:.14,leaflet:1,pairs:44,wide:.05,hang:.34,tint:[.064,.112,.024],dead:2,nuts:true}),ends:[24,75,320],wide:5.5,tall:0},
  coconutTrunk:{levels:[trunk(0,{wide:.13,foot:.12,rings:30,tint:BARK.palm}),trunk(1,{wide:.13,foot:.12,rings:30,tint:BARK.palm})],ends:[40,320],wide:4,tall:4},
  areca:{levels:of(palm,{seed:71,count:9,len:2.1,rise:[1.35,.25],arc:[.9,1.5],start:.12,leaflet:.66,pairs:24,wide:.062,hang:.16,tint:[.07,.125,.027],lift:.5,sheath:.95,strips:5}),ends:[20,60,240],wide:2.6,tall:0},
  arecaTrunk:{levels:[trunk(0,{wide:.085,foot:.05,rings:44,tint:[.24,.23,.18],bend:.12}),trunk(1,{wide:.085,foot:.05,rings:44,tint:[.24,.23,.18],bend:.12})],ends:[26,240],wide:4,tall:4},
  banana:{levels:of(banana),ends:[20,60,200],wide:3.2,tall:1.6},
  frangipani:{levels:of(frangipani),ends:[20,60,220],wide:3,tall:2},
  hedge:{levels:[hedge(0),hedge(1)],ends:[22,150],wide:1.6,tall:.6},
  climber:{levels:of(climber),ends:[20,60,200],wide:2.2,tall:1.3},
  weeds:{levels:[weeds(0),weeds(1)],ends:[16,46],wide:1.2,tall:.2,shade:false}
 }
}
