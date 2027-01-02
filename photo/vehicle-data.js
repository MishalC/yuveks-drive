// Vehicle shapes from the MIT generator in ny/, mirrored for Sri Lanka: driver on the right, bus doors on the left.
// The three-wheeler is made here with the same tools.
import {modelCar,BODY_SPECS} from '../ny/car-models.js'
import {Builder,Surface,stuff,GLOW,lerp,clamp,blend,polygonDistance} from '../ny/modelling.js'
import {sideGlass,DETAIL} from '../ny/car-body.js'
import {buildWheel} from '../ny/car-parts.js'
export const SHAPES=['sedan','suv','minivan','van','bus','','','hatch'],BUS=4,TUK=5,BIKE=6,HATCH=7,LORRY=8,STOOD=9 // STOOD: a motorbike on its stand, nobody on it
export const wheelOf=i=>{if(i===TUK)return [.205,.98];if(i===BIKE||i===STOOD)return AXLES;if(i===BUS)return [.49,2.85];if(i===LORRY)return [.37,1.62];const s=BODY_SPECS[SHAPES[i]];return [s.wheelRadius,s.wheelZ]}
const {sin,cos,abs,sign,pow,PI}=Math

// The small five-door hatchback that is everywhere in Colombo.
BODY_SPECS.hatch={...BODY_SPECS.minivan,name:'hatch',skin:'hatch',wheel:{rim:.17,width:.155,cap:true},zFront:1.78,zRear:-1.72,wheelRadius:.285,wheelZ:1.18,wheelX:.665,archGap:.035,archFlare:.016,tuck:.05,driverX:.33,
 halfWidth:[[1.78,.68],[1.18,.735],[0,.748],[-1.18,.738],[-1.72,.7]],sill:[[1.78,.27],[.9,.21],[-.9,.21],[-1.72,.29]],shoulder:[[1.78,.6],[1.18,.69],[0,.73],[-1.2,.77],[-1.72,.77]],
 edge:[[1.66,.77],[1.3,.85],[1,.91],[.6,.93],[-.5,.96],[-1.2,1],[-1.6,1.02],[-1.7,1]],crown:[[1.66,.03],[1.1,.028],[.95,.004],[-1.72,.004]],tumble:[[1.78,.1],[1,.085],[-1,.085],[-1.72,.1]],
 noseRake:{length:.5,y:[[.27,.07],[.4,0],[.55,0],[.66,.03],[.8,.1]],plan:.09},tailRake:{length:.35,y:[[.3,.06],[.42,0],[.6,0],[.7,.012],[1,.012],[1.1,.03]],plan:.05},
 cabin:{cowl:1,roofFront:.24,roofRear:-1.38,deck:-1.63,roofY:[[.24,1.43],[-.5,1.475],[-1.1,1.46],[-1.38,1.425]],rail:[.6,.57],inset:.025,bulge:.012,roofEdge:.055,roofCrown:.025,pillars:[-.2,-1],glassEnd:-1.34},
 doors:[.86,-.2,-1],handles:[-.06,-.86],
 front:{lamp:{inner:[.33,.61,.71],outer:[.86,.64,.77],round:.03,drl:'none',projectors:[.45]},hood:.76,grille:{outline:[[0,.33],[.34,.33],[.4,.48],[0,.48]],round:.05,mesh:'bars',frame:.012},fogs:[.55,.38,.04,.028],lip:.29},
 rear:{lamp:{inner:[.55,.6,.96],outer:[.86,.6,.97],round:.022,turn:'amber'},shelf:[.53,.045],lid:[.5,.56],strip:[.2,.845],emblem:.93,badge:[.34,.64],valance:[[0,.24],[.62,.24],[.55,.4],[0,.4]],tips:[.42,.3],spoiler:.5,reflector:[.62,.46,.045,.01],crease:.46},
 plates:[.41,.715],interior:{seats:[.08,-.86]},privacyGlass:false}
function threeWheeler(level,driven=true){
 const b=new Builder(),n=level>1?1:3,seg=level>1?8:14
 const PAINT=stuff(0xffffff,.1,{paint:1,metal:.004}),DARK=stuff(0x0b0b0c,.9),RUBBER=stuff(0x101011,.8),CANVAS=stuff(0x16171a,.78),STEEL=stuff(0x8f9499,.32,{metal:1}),CHROME=stuff(0xd4d8dc,.14,{metal:1}),TRIM=stuff(0xd9a62a,.3),SEAT=stuff(0x2a1a17,.6),INSIDE=stuff(0x3c3d40,.7),GLOSS=stuff(0x070809,.07,{metal:.004})
 const lamp=(hex,glow)=>stuff(hex,.1,{metal:.004,glow})
 // Nose: wide under the windscreen, drawn in toward the front wheel.
 const nose=[[.34,.17,.9],[.42,.26,1.0],[.52,.35,1.06],[.64,.43,1.075],[.76,.485,1.05],[.87,.52,1.0],[.95,.535,.95],[.985,.53,.915]],cols=level>1?10:22
 const cowl=off=>nose.map(([y,w,z])=>Array.from({length:cols+1},(_,i)=>{const a=lerp(-PI/2,PI/2,i/cols),k=pow(pow(abs(sin(a)),2.7)+pow(abs(cos(a)),2.7),-1/2.7);return [sin(a)*k*(w-off),y,.5+cos(a)*k*(z-.5-off)]}))
 b.grid(cowl(0),PAINT);b.grid(cowl(.014),INSIDE,{flip:true})
 const front=(x,y,lift=0)=>{let j=1;while(j<nose.length-1&&nose[j][0]<y)j++;const t=(y-nose[j-1][0])/(nose[j][0]-nose[j-1][0]),w=lerp(nose[j-1][1],nose[j][1],t),z=lerp(nose[j-1][2],nose[j][2],t);return .5+(z-.5)*pow(Math.max(0,1-pow(Math.min(.999,abs(x)/w),2.7)),1/2.7)+lift}
 // Trim line, badge and number plate on the nose.
 for(const [y,m,h] of [[.6,TRIM,.008],[.965,GLOSS,.012]])b.tube(Array.from({length:cols+1},(_,i)=>{const a=lerp(-1.25,1.25,i/cols),x=sin(a)*(y>.9?.53:.395);return [x,y,front(x,y,.004)]}),[.006,h],4,m)
 const plate=(y,z,d,w=.15,h=.07)=>{b.box([0,y,z-d*.008],[w+.008,h+.008,.007],GLOSS,.004);const p=(x,v)=>[x*w*d,y+v*h,z];b.quad([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],stuff(0xffffff,.45),[[0,.9375],[.25,.9375],[.25,1],[0,1]])}
 plate(.505,1.085,1,.14,.055)
 // Floor, steps and the painted tub behind.
 b.box([0,.3,-.05],[.5,.035,.9],DARK);b.box([0,.345,.3],[.47,.012,.5],RUBBER)
 b.box([0,.5,-.86],[.625,.155,.415],PAINT,.05,n)
 for(const e of [1,-1]){
  b.box([e*.6,.74,-.86],[.026,.16,.41],PAINT,.024,n);b.box([e*.606,.905,-.86],[.03,.014,.415],GLOSS,.01,1)
  b.box([e*.628,.66,-.86],[.004,.012,.39],TRIM);b.box([e*.56,.36,.02],[.06,.02,.47],PAINT,.018,1)
  // Wheel arch, mud flap, rear lamps, indicator, side marker.
  b.lathe([[.2,e*.634],[.255,e*.634],[.262,e*.62]],seg*2,DARK,{at:[0,.235,-.98],from:0,arc:PI,flip:e<0})
  b.box([e*.53,.2,-1.245],[.085,.12,.006],RUBBER)
  b.box([e*.53,.7,-1.282],[.062,.118,.016],GLOSS,.012,1);b.box([e*.53,.762,-1.298],[.046,.034,.008],lamp(0x8a0508,GLOW.BRAKE),.008,1);b.box([e*.53,.69,-1.298],[.046,.026,.008],lamp(0xc8560a,GLOW.TURN),.008,1);b.box([e*.53,.626,-1.298],[.046,.024,.008],lamp(0xb9bcbf,GLOW.REVERSE),.008,1)
  // Round headlamp in a chrome ring, with an indicator beside it.
  const x=e*.27,y=.79,z=front(x-e*.08,y-.09)+.006
  b.lathe([[.086,-.14],[.09,-.02]],seg*2,PAINT,{at:[x,y,z],axis:'z'});b.lathe([[.088,-.03],[.092,.03],[.082,.044],[.074,.036]],seg*2,CHROME,{at:[x,y,z],axis:'z'});b.lathe([[0,.054],[.03,.052],[.056,.045],[.075,.034]],seg*2,lamp(0xc9d0d6,GLOW.HEAD),{at:[x,y,z],axis:'z'})
  b.box([e*.425,.8,front(.425,.8)-.005],[.028,.03,.03],lamp(0xd87208,GLOW.TURN),.012,1)
  // Windscreen posts, mirror, door rail and the frame that holds the hood.
  b.tube([[e*.525,.97,.9],[e*.53,1.3,.78],[e*.525,1.63,.635]],.017,6,GLOSS);b.tube([[e*.53,1.24,.8],[e*.66,1.27,.83],[e*.69,1.26,.83]],.008,6,GLOSS);b.box([e*.7,1.2,.83],[.05,.08,.018],GLOSS,.018,n);b.quad([[e*.7+.04,1.13,.811],[e*.7-.04,1.13,.811],[e*.7-.04,1.27,.811],[e*.7+.04,1.27,.811]],stuff(0x9aa4ae,.05,{metal:1}))
  b.tube([[e*.6,.9,-.46],[e*.605,1.3,-.44],[e*.59,1.66,-.4]],.014,6,GLOSS);b.tube([[e*.6,.9,-.46],[e*.585,.72,-.36],[e*.56,.38,-.32]],.014,6,STEEL);b.tube([[e*.53,.9,.5],[e*.545,.62,.45],[e*.55,.37,.4]],.014,6,GLOSS)
 }
 b.tube([[-.525,1.63,.635],[0,1.645,.65],[.525,1.63,.635]],.017,6,GLOSS)
 // Back panel with its engine louvres.
 b.box([0,.74,-1.25],[.6,.19,.026],PAINT,.022,n);for(let i=0;i<5;i++)b.box([0,.5+i*.035,-1.279],[.25,.009,.008],DARK);plate(.77,-1.284,-1,.14,.065);b.tube([[-.56,.4,-1.28],[-.5,.38,-1.32],[.5,.38,-1.32],[.56,.4,-1.28]],.018,6,STEEL)
 b.tube([[.3,.27,-1.1],[.32,.25,-1.3]],.022,8,STEEL)
 // Canvas hood: stretched over the frame, folding down behind the seat.
 const W=.655,path=[[.73,1.6],[.72,1.665],[.6,1.7],[.3,1.715],[-.05,1.722],[-.42,1.728],[-.8,1.715],[-1.05,1.68],[-1.19,1.58],[-1.245,1.4],[-1.265,1.15],[-1.27,.92]],across=level>1?8:20
 const sheet=(z,y,j,out)=>Array.from({length:across+1},(_,i)=>{const u=i/across*2-1,top=j<8,edge=pow(abs(u),6),sag=top?-.035*u*u-.1*edge+.006*sin(j*2.1)*(1-edge):0;return [u*(W-(top?0:.02))*(1-.0*edge),y+sag-out,z+(top?0:.045*edge)+(top?0:out)]})
 b.grid(path.map(([z,y],j)=>sheet(z,y,j,0)),CANVAS,{flip:false});b.grid(path.map(([z,y],j)=>sheet(z,y,j,.012)),INSIDE,{flip:true})
 for(const e of [1,-1]){const side=Array.from({length:7},(_,j)=>Array.from({length:7},(_,i)=>{const t=j/6,u=i/6,z=lerp(-.52-.1*t,-1.18-.08*Math.min(1,t*2.5),u),y=lerp(1.63-.13*pow(u,4),.92,t);return [e*(lerp(.65,.625,t)+.006*sin(u*9+t*5)),y,z]}));b.grid(side,CANVAS,{flip:e<0});b.grid(side.map(r=>r.map(([x,y,z])=>[x-e*.01,y,z])),INSIDE,{flip:e>0})
  b.tube([[e*.657,1.65,-.5],[e*.648,1.3,-.56],[e*.632,.93,-.62]],.008,5,CANVAS)}
 for(const z of [.3,-.42,-1.0])b.tube(Array.from({length:9},(_,i)=>{const u=i/4-1;return [u*W*.99,1.727-.035*u*u-.1*pow(abs(u),6)-(z<-.9?.033:0),z]}),[.012,.005],4,CANVAS)
 b.quad([[.3,1.14,-1.284],[-.3,1.14,-1.284],[-.28,1.44,-1.256],[.28,1.44,-1.256]],GLOSS)
 // Seats, handlebar and dashboard.
 b.box([0,.6,-.02],[.3,.05,.17],SEAT,.04,n);b.box([0,.47,-.02],[.26,.1,.15],INSIDE);b.box([0,.9,-.2],[.27,.07,.025],SEAT,.02,n);for(const e of [1,-1])b.tube([[e*.22,.6,-.18],[e*.22,.92,-.21]],.012,6,GLOSS)
 b.box([0,.69,-.82],[.56,.06,.23],SEAT,.05,n);b.box([0,.98,-1.1],[.56,.22,.06],SEAT,.05,n)
 b.box([0,.9,.7],[.42,.05,.12],INSIDE,.03,1);b.tube([[0,.45,.72],[0,.96,.56]],.022,8,GLOSS);b.tube([[-.33,.99,.44],[-.2,.985,.52],[0,.97,.55],[.2,.985,.52],[.33,.99,.44]],.015,8,GLOSS)
 // Mudguard and fork over the front wheel.
 b.lathe([[.235,-.075],[.255,-.06],[.262,0],[.255,.06],[.235,.075]],seg*2,PAINT,{at:[0,.205,.98],from:-.25,arc:PI*.86,flip:true});for(const e of [1,-1])b.tube([[e*.075,.205,.98],[e*.08,.42,.9]],.016,6,GLOSS)
 if(driven)sitter(b,level,{...DRIVER,hip:[.7,-.06],neck:[1.24,-.1],hand:[.3,1.01,.44],elbow:[.29,1.0,.12],knee:[.17,.66,.36],foot:[.16,.38,.4],bare:true})
 const wheel=new Builder();buildWheel(wheel,.205,{rim:.115,width:.1,steel:true},level)
 const wheels=[[wheel,{y:.205,z:.98,wheel:1}],[wheel,{turned:true,y:.205,z:.98,wheel:1}],[wheel,{x:.56,y:.205,z:-.98,wheel:-1}],[wheel,{turned:true,x:-.56,y:.205,z:-.98,wheel:-1}]]
 const g=new Builder(),pane={tint:[0,0,0,0],finish:[.03,0,0,1]},P=(x,y)=>{const t=(y-.97)/.66;return [x,y,lerp(.905,.64,t)-.03*pow(x/.52,2)+.02]}
 g.grid([.975,1.2,1.42,1.63].map(y=>Array.from({length:9},(_,i)=>P((i/4-1)*.515,y))),pane)
 return {body:b,wheels,glass:g}
}
// Near cars for the photo look: the generator's skin with cleaner cuts, changed only while `job` runs, so the earlier look keeps its shapes.
// Lines are cut where they really are, not where they would be if the distance ran straight across a large triangle, so thin gaps keep
// their width. The doors are cut here: the generator puts off its cuts, and by then every door has the last one's place. Rows of edges
// along the crease keep what the doors reflect in one clean line.
// `still`, for the pictures of photo/garage.mjs, keeps everything that leaves out and cuts finer yet.
const {cut,split,refine}=Surface.prototype
function finer(kind,level,job,still){
 const s=BODY_SPECS[kind],doors=s?.cabin&&s.doors,size=still?.07:level?.3:.2,half=level?.0035:.0024,skin=[0,'clad']
 function own(shell){
  const f=shell.f,glass=polygonDistance(sideGlass(s,f).outline),low=z=>f.sill(z)+.075,last=doors.length-2
  for(const t of [0,.06,.13])shell.cut((x,y,z)=>x<.4?1:y-lerp(f.shoulder(z),f.edge(z),t),undefined,skin)
  // Where the tail turns from upright to flat the rows follow the turn itself, so the light does not tear along it.
  const rise=(x,y,z)=>{const e=.003,a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e);return b/(Math.hypot(a,b,c)||1)}
  for(const h of level?[-.05,-.025]:[-.085,-.06,-.04,-.022])shell.cut((x,y,z)=>z>s.cabin.deck+.3?1:y-f.edge(z)-h,undefined,[...skin,'lid'])
  for(const h of level?[.6]:[.45,.8])shell.cut((x,y,z)=>z>s.cabin.deck+.2?1:Math.max(h-rise(x,y,z),y-f.edge(z)-.035,z-s.cabin.deck-.1),undefined,[...skin,'lid'])
  doors.slice(1).forEach((zr,i)=>{
   const zf=doors[i],wz=zr<0?-s.wheelZ:s.wheelZ;if(zf-zr<.3)return // a post
   const corners=[[zf,low(zf)],[zr,low(zr)],[zf,f.edge(zf)],[zr,f.edge(zr)],[zr,f.roofY(zr)-.06]]
   const g=(x,y,z)=>{if(x<.4)return 1
    const lower=Math.max(blend(blend(z-zf,zr-z,.06),low(z)-y,.06),y-f.edge(z)-.02),upper=Math.max(glass(z,y)-.03,zr-z,i?z-zf:-1)
    return Math.max(Math.min(lower,upper),i===last?f.archR+.035-Math.hypot(y-s.wheelRadius,z-wz):-1)}
   shell.refine((x,y,z,d)=>{const k=corners.some(([a,b])=>Math.hypot(z-a,y-b)<.09)?still?.018:level?.05:.045:size;return d>k&&abs(g(x,y,z))<d*.6?k:9},5)
   shell.cut((x,y,z)=>g(x,y,z)-half,'gap',skin);shell.cut((x,y,z)=>g(x,y,z)+half,'door'+i,['gap'])
  })
 }
 Surface.prototype.cut=function(g,region,within){
  if(doors&&region==='gap'&&!this.own){this.own=true;own(this)}
  const before=this.line;this.line=g;try{return cut.call(this,g,region,within)}finally{this.line=before}
 }
 Surface.prototype.split=function(cache,a,b,t){
  const g=this.line,P=this.P;if(!g)return split.call(this,cache,a,b,t)
  const at=t=>g(lerp(P[a*3],P[b*3],t),lerp(P[a*3+1],P[b*3+1],t),lerp(P[a*3+2],P[b*3+2],t));let u=at(0),v=at(1),lo=0,hi=1
  if(u>0!==v>0)for(let i=0;i<7;i++){const w=at(t);if(abs(w)<1e-4)break;if(w>0===u>0){lo=t;u=w}else{hi=t;v=w}t=i%3===2?(lo+hi)/2:lo+(hi-lo)*u/(u-v)}
  return split.call(this,cache,a,b,t)
 }
 // The player's car keeps the lamps of the closest level, with plain panels no denser than the traffic's and the lines of its
 // front, which the driving cameras hardly see, cut more simply.
 const dense={...DETAIL[0]}
 if(still)Object.assign(DETAIL[0],still)
 else if(!level){
  Object.assign(DETAIL[0],DETAIL[1])
  Surface.prototype.refine=function(size,...rest){return refine.call(this,this.own?size:(x,y,z,d)=>{const k=size(x,y,z,d);return k<9?k*(z>-.3?2.4:1.6):k},...rest)}
 }
 if(doors)s.doors=[doors[0]]
 try{return job()}finally{Object.assign(DETAIL[0],dense);if(doors)s.doors=doors;Object.assign(Surface.prototype,{cut,split,refine})}
}
// What the shapes made here are of.
const PAINTED=stuff(0xffffff,.1,{paint:1,metal:.004}),GLOSSY=stuff(0x070809,.07,{metal:.004}),PLAIN=stuff(0x141416,.5),RUBBERY=stuff(0x101011,.85),BRIGHT=stuff(0x8f9499,.32,{metal:1}),CHROMED=stuff(0xd4d8dc,.14,{metal:1}),CAST=stuff(0x6b6d71,.45,{metal:1}),SADDLE=stuff(0x17171a,.62),MIRROR=stuff(0x9aa4ae,.05,{metal:1})
const lit=(hex,glow)=>stuff(hex,.1,{metal:.004,glow})
// A smooth line through points of any numbers, n steps from each to the next.
const smooth=(points,n)=>{const out=[],at=i=>points[clamp(i,0,points.length-1)];for(let i=0;i<points.length-1;i++)for(let k=0;k<n;k++){const t=k/n,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];out.push(b.map((v,e)=>.5*(2*v+(c[e]-a[e])*t+(2*a[e]-5*v+4*c[e]-d[e])*t*t+(3*v-a[e]-3*c[e]+d[e])*t*t*t)))}out.push([...points.at(-1)]);return out}
// A skin along [x,y,z, half width, half height, fold] points: limbs, tanks, seats. `fold` is how deep cloth creases there.
function skin(b,points,m,{seg=12,n=3,up=[0,0,1],square=2,seed=0,caps=false}={}){
 const line=smooth(points,n);let long=0
 const rows=line.map((p,i)=>{
  const a=line[Math.max(i-1,0)],c=line[Math.min(i+1,line.length-1)],t=[0,1,2].map(e=>c[e]-a[e]),l=Math.hypot(...t)||1;for(let e=0;e<3;e++)t[e]/=l
  if(i)long+=Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1],p[2]-line[i-1][2])
  let s=[t[1]*up[2]-t[2]*up[1],t[2]*up[0]-t[0]*up[2],t[0]*up[1]-t[1]*up[0]];const q=Math.hypot(...s)||1;s=s.map(v=>v/q)
  const u=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],w=p[5]||0
  return Array.from({length:seg},(_,k)=>{const g=k/seg*PI*2,x=cos(g),y=sin(g),r=pow(pow(abs(x),square)+pow(abs(y),square),-1/square),d=w&&w*(.6*sin(long*62+1.7*sin(g*2+seed)+g)+.4*sin(long*37-g*2+seed*3)),X=x*r*(Math.max(p[3],.001)+d),Y=y*r*(Math.max(p[4],.001)+d);return [0,1,2].map(e=>p[e]+s[e]*X+u[e]*Y)})
 })
 if(caps){rows.unshift(rows[0].map(()=>line[0].slice(0,3)));rows.push(rows[0].map(()=>line.at(-1).slice(0,3)))}
 b.grid(rows,m,{closeU:true,flip:true})
}
const pair=f=>{f(1);f(-1)}
// A number plate: d 1 faces forward, -1 back.
const number=(b,y,z,d,w=.14,h=.06)=>{b.box([0,y,z-d*.008],[w+.008,h+.008,.007],GLOSSY,.004);const p=(x,v)=>[x*w*d,y+v*h,z];b.quad([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],stuff(0xffffff,.45),[[0,.9375],[.25,.9375],[.25,1],[0,1]])}
// Someone sitting. Joints as [x,y,z] for the right side; hip and neck as [y,z]. Cloth creases where it bends.
function sitter(b,level,{at=0,hip,neck,hand,elbow,knee,foot,shirt,lower,skin:tone,helmet,bare,seed=1}){
 const seg=[15,9,6][level],n=[3,2,1][level],[hy,hz]=hip,[ny,nz]=neck,x=v=>v+at,f=[.0055,.0045,0][level],along=(t,out=0)=>[lerp(hy,ny,t),lerp(hz,nz,t)+out]
 const trunk=[[0,.13,.1,0,-.02],[.06,.172,.128,0,0],[.25,.162,.118,1,-.012],[.48,.16,.112,.8,-.02],[.7,.182,.118,.5,-.022],[.85,.186,.102,.7,-.014],[.93,.15,.088,.4,-.008],[.975,.09,.07,0,-.002],[1,.062,.06,0,0]]
 skin(b,trunk.map(([t,w,d,k,o])=>[x(0),...along(t,o),w,d,k*f]),shirt,{seg:seg+4,n,square:2.3,seed})
 skin(b,[[x(0),ny-.02,nz,.054,.054],[x(0),ny+.06,nz+.012,.05,.052],[x(0),ny+.1,nz+.02,.05,.05]],tone,{seg,n:1})
 pair(e=>{const s=[x(e*.172),ny-.072,nz-.012],E=[x(e*elbow[0]),elbow[1],elbow[2]],H=[x(e*hand[0]),hand[1],hand[2]],mid=(a,c,t)=>a.map((v,i)=>lerp(v,c[i],t)),sleeve=bare?mid(s,E,.72):mid(E,H,.86)
  const top0=[x(e*.1),ny-.045,nz-.01,.03,.03,0],top1=[x(e*.15),ny-.052,nz-.011,.046,.05,0]
  const arm=bare?[top0,top1,[...mid(s,E,.1),.056,.06,0],[...mid(s,E,.35),.06,.062,f],[...sleeve,.056,.058,f],[...mid(s,E,.76),.045,.047,0]]:[top0,top1,[...mid(s,E,.1),.056,.06,0],[...mid(s,E,.45),.056,.058,f*.7],[...E,.051,.051,f*1.3],[...mid(E,H,.45),.044,.045,f],[...sleeve,.037,.037,f*.5],[...mid(E,H,.88),.03,.03,0]]
  skin(b,arm,shirt,{seg,n,seed:seed+e})
  if(bare)skin(b,[[...mid(s,E,.7),.04,.042],[...E,.038,.04],[...mid(E,H,.4),.036,.037],[...mid(E,H,.9),.026,.026]],tone,{seg,n})
  // A closed hand around the grip.
  const glove=helmet&&!bare?PLAIN:tone;skin(b,[[...mid(E,H,.86),.027,.027],[H[0],H[1]+.008,H[2]-.03,.04,.032],[H[0],H[1]+.006,H[2]+.01,.044,.034],[H[0],H[1]-.012,H[2]+.036,.034,.022],[H[0],H[1]-.02,H[2]+.044,.004,.004]],glove,{seg,n:Math.min(n,2),up:[0,1,0],square:2.5})
  const top=[x(e*.085),hy+.03,hz+.03],K=[x(e*knee[0]),knee[1],knee[2]],F=[x(e*foot[0]),foot[1],foot[2]]
  skin(b,[[...top,.085,.09,0],[...mid(top,K,.5),.082,.086,f],[...K,.066,.07,f*1.5],[...mid(K,F,.3),.06,.064,f*1.2],[...mid(K,F,.8),.052,.056,f],[...mid(K,F,.86),.045,.05,0]],lower,{seg,n,up:[0,.5,1],seed:seed+e*2})
  skin(b,[[F[0],F[1]+.06,F[2]-.07,.03,.03],[F[0],F[1]+.02,F[2]-.06,.042,.05],[F[0],F[1]+.01,F[2]+.04,.046,.04],[F[0],F[1]-.005,F[2]+.14,.04,.026],[F[0],F[1]-.01,F[2]+.18,.01,.008]],PLAIN,{seg,n:Math.min(n,2),up:[0,1,0],square:2.6})
 })
 // The head, or a helmet with its visor.
 const hx=x(0),cy=ny+(helmet?.145:.16),cz=nz+.035,W=[26,14,8][level],H=[18,10,6][level],ball=(a,c,d,y,z,m,from=0,to=PI,bend=(p)=>p)=>b.grid(Array.from({length:H+1},(_,j)=>Array.from({length:W},(_,i)=>{const v=lerp(from,to,j/H),u=i/W*PI*2,p=bend([sin(v)*cos(u),cos(v),sin(v)*sin(u)]);return [hx+p[0]*a,y+p[1]*c,z+p[2]*d]})),m,{closeU:true})
 if(helmet){
  const shell=([X,Y,Z])=>[X*(Y<0?1-.12*Y*Y:1),Math.max(Y,-.86),Z*(Z>0&&Y<-.1?1.06:1)]
  ball(.126,.142,.158,cy+.022,cz,helmet,0,PI*.86,shell)
  if(level<2)b.grid([-.2,.06,.32,.56].map(t=>Array.from({length:W},(_,i)=>{const u=lerp(.32,PI-.32,i/(W-1)),c=cos(t);return [hx+c*cos(u)*.1285,cy+.022+sin(t)*.1445,cz+c*sin(u)*.1615]})),GLOSSY)
 }else{
  const face=([X,Y,Z])=>{const low=Math.max(0,-Y),nose=Z>.3?Math.exp(-((X/.15)**2)-((Y+.12)/.2)**2)*.2:0;return [X*(1-.32*pow(low,1.7)),Y,Z*(1-.14*Math.max(0,-Z)*low)+nose]}
  ball(.074,.115,.096,cy,cz,tone,0,PI,face);ball(.081,.121,.104,cy+.006,cz-.006,stuff(0x0c0a09,.8),0,PI*.62,([X,Y,Z])=>[X,Z>.35?Math.max(Y,.34):Y,Z>.55&&Y<.4?.5:Z])
  if(level<2)pair(e=>b.box([hx+e*.076,cy-.008,cz-.006],[.008,.026,.016],tone,.008,1))
 }
}
function spoked(level,R=.3,wide=.05){
 const w=new Builder(),n=[40,22,12][level],rim=R-.068,tyre=level>1?[[rim,wide],[R,0],[rim,-wide]]:Array.from({length:level?7:11},(_,i,a=i/(level?6:10)*PI)=>[R-.052+sin(a)*.052,cos(a)*wide*(1+.12*sin(a*2)**2)])
 w.lathe([[rim-.004,wide*.72],...tyre,[rim-.004,-wide*.72]],n,RUBBERY)
 w.lathe([[rim+.004,wide*.72],[rim-.014,wide*.7],[rim-.02,wide*.3],[rim-.02,-wide*.3],[rim-.014,-wide*.7],[rim+.004,-wide*.72]],n,PLAIN,{flip:true})
 if(level>1){for(let i=0;i<3;i++){const a=i/3*PI;w.box([0,0,0],[.012,.02,rim-.01],PLAIN);w.move([w.position.length/3-24],([x,y,z],[p,q,r])=>[[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)],[p,q*cos(a)-r*sin(a),q*sin(a)+r*cos(a)]])}return w}
 for(let i=0;i<5;i++)for(const q of [-.14,.14]){const a=i/5*PI*2,c=a+q,p=(r,g,x)=>[x,sin(g)*r,cos(g)*r];w.tube([p(.03,a,.0),p(rim*.55,lerp(a,c,.5),.0),p(rim-.012,c,.0)],[.008,.013],level?4:6,PLAIN,{up:[1,0,0],caps:false})}
 w.lathe([[0,.05],[.03,.05],[.04,.035],[.04,-.035],[.03,-.05],[0,-.05]],n>>1,CAST)
 w.lathe([[.085,.058],[.13,.058],[.13,.054],[.085,.054]],n,BRIGHT);w.lathe([[.085,.054],[.13,.054]],n,BRIGHT,{flip:true});if(!level)for(let i=0;i<5;i++){const a=i/5*PI*2;w.tube([[.056,sin(a)*.035,cos(a)*.035],[.056,sin(a+.25)*.09,cos(a+.25)*.09]],[.008,.003],4,CAST,{up:[1,0,0],caps:false})}
 return w
}
const AXLES=[.3,.66]
// A street bike of the sort that fills Colombo's roads, with its rider.
function motorbike(level,who){
 const b=new Builder(),seg=[14,9,6][level],n=[3,2,1][level],k=[2,1,0][level],fwd={seg,n,up:[0,1,0]}
 const tube=(p,r,m,g=[8,6,4][level])=>b.tube(level>1?p:smooth(p,p.length>2?[4,2][level]:1),r,g,m),bit=(c,h,m,r=.01)=>b.box(c,h,m,level>1?0:r,k||1)
 // Tank, seat and tail run into each other.
 skin(b,[[0,.83,-.09,.02,.02],[0,.845,-.05,.08,.05],[0,.872,.06,.122,.085],[0,.9,.2,.152,.102],[0,.905,.31,.146,.096],[0,.89,.4,.092,.07],[0,.885,.44,.02,.02]],PAINTED,{...fwd,seg:seg+4,square:2.5})
 skin(b,[[0,.84,.01,.03,.02],[0,.845,-.03,.085,.03],[0,.84,-.16,.125,.042],[0,.842,-.3,.138,.048],[0,.868,-.39,.128,.05],[0,.9,-.52,.112,.04],[0,.908,-.64,.085,.034],[0,.905,-.69,.02,.014]],SADDLE,{...fwd,square:2.8})
 skin(b,[[0,.74,-.08,.06,.03],[0,.755,-.16,.104,.05],[0,.79,-.36,.108,.055],[0,.845,-.58,.088,.042],[0,.872,-.74,.062,.03],[0,.876,-.8,.03,.016]],PAINTED,{...fwd,square:2.6})
 bit([0,.868,-.8],[.052,.019,.012],lit(0x8a0508,GLOW.BRAKE))
 tube([[.1,.9,-.42],[.118,.925,-.6],[.08,.935,-.76],[0,.937,-.79],[-.08,.935,-.76],[-.118,.925,-.6],[-.1,.9,-.42]],.009,PLAIN)
 // Plate on its bracket, behind the rear wheel's mudguard.
 skin(b,[[0,.83,-.74,.055,.012],[0,.77,-.84,.052,.01],[0,.68,-.925,.048,.008],[0,.6,-.945,.042,.006]],PLAIN,{...fwd,up:[0,1,1],square:3});number(b,.665,-.948,-1,.1,.052)
 // Engine: crankcase, finned cylinder, covers; then the frame round it.
 if(level<2){b.lathe([[0,.148],[.075,.146],[.1,.128],[.108,.1],[.108,-.1],[.1,-.128],[.075,-.146],[0,-.148]],seg*2,CAST,{at:[0,.4,.0]});for(let i=0;i<(level?4:8);i++){const t=i/(level?4:8);b.box([0,.5+t*.16,.1+t*.05],[.078-.012*(i%2),level?.016:.0065,.08-.012*(i%2)],i%2?PLAIN:CAST,.004)}bit([0,.68,.155],[.062,.03,.06],CAST,.02)}
 bit([0,.4,-.08],[.105,.085,.15],level>1?CAST:PLAIN,.03);bit([0,.5,.03],[.07,.1,.09],PLAIN,.02)
 tube([[0,.9,.43],[0,.62,.31],[0,.34,.22],[0,.29,.05],[0,.3,-.16]],.019,PLAIN);tube([[0,.84,.3],[0,.8,0],[0,.74,-.3]],.022,PLAIN)
 pair(e=>{
  tube([[e*.095,.8,-.24],[e*.11,.56,-.17],[e*.1,.33,-.16]],.016,PLAIN);tube([[e*.1,.36,-.15],[e*.098,.31,-.66]],[.012,.022],PLAIN)
  tube([[e*.112,.76,-.42],[e*.108,.36,-.6]],level>1?.016:.013,BRIGHT);if(level<2){const c=level?9:19;b.tube(Array.from({length:c},(_,i)=>[lerp(e*.1115,e*.109,i/(c-1)),lerp(.7,.44,i/(c-1)),lerp(-.447,-.564,i/(c-1))]),t=>.019+.006*(Math.round(t*(c-1))%2),seg>>1,stuff(0x8f1418,.35))}
  // Side panel, and the shroud that runs forward from the tank.
  skin(b,[[e*.1,.7,-.33,.004,.02],[e*.118,.69,-.25,.012,.062],[e*.122,.675,-.12,.014,.07],[e*.112,.68,-.02,.004,.02]],PAINTED,{...fwd,square:2.4})
  skin(b,[[e*.125,.86,.04,.008,.02],[e*.16,.83,.16,.016,.066],[e*.19,.78,.29,.014,.07],[e*.186,.735,.4,.004,.022]],PAINTED,{...fwd,square:2.4})
  bit([e*.2,.345,-.1],[.045,.011,.018],RUBBERY);bit([e*.17,.44,-.42],[.045,.011,.018],RUBBERY)
  // Fork, mudguard stay, indicators.
  tube([[e*.088,.3,.66],[e*.088,.62,.55]],.026,PLAIN);tube([[e*.088,.6,.557],[e*.088,1.0,.42]],.018,CHROMED)
  tube([[e*.06,.87,.5],[e*.145,.865,.5]],.007,PLAIN);bit([e*.165,.865,.5],[.028,.018,.018],lit(0xd87208,GLOW.TURN),.016);tube([[e*.05,.82,-.72],[e*.125,.815,-.74]],.007,PLAIN);bit([e*.145,.815,-.74],[.028,.017,.017],lit(0xc8560a,GLOW.TURN),.015)
  // Grip, lever and mirror.
  tube([[e*.25,1.055,.335],[e*.37,1.045,.285]],.0185,RUBBERY);tube([[e*.22,1.06,.385],[e*.35,1.035,.34]],[.008,.004],BRIGHT)
  tube([[e*.225,1.07,.37],[e*.27,1.17,.375],[e*.32,1.215,.37]],.0065,PLAIN);skin(b,[[e*.285,1.222,.37,.004,.006],[e*.3,1.225,.368,.012,.03],[e*.35,1.232,.366,.014,.037],[e*.405,1.232,.366,.012,.03],[e*.418,1.232,.366,.003,.006]],PLAIN,{seg,n,up:[0,1,0],square:3})
  b.quad([[e*.35+.052,1.202,.3505],[e*.35-.052,1.2,.3505],[e*.35-.052,1.258,.3505],[e*.35+.052,1.258,.3505]],MIRROR)
 })
 tube([[-.37,1.045,.285],[-.22,1.06,.35],[-.1,1.02,.4],[.1,1.02,.4],[.22,1.06,.35],[.37,1.045,.285]],.0125,PLAIN)
 bit([0,1.0,.415],[.115,.018,.04],CAST);bit([0,.73,.512],[.11,.018,.035],PLAIN)
 // Headlamp in its cowl, clocks above.
 skin(b,[[0,.89,.44,.05,.05],[0,.89,.5,.105,.085],[0,.88,.57,.11,.092],[0,.87,.615,.092,.076]],PAINTED,{...fwd,seg:seg+4,square:2.5});b.lathe([[0,.022],[.04,.018],[.07,.004],[.078,-.01]],seg+4,lit(0xc9d0d6,GLOW.HEAD),{at:[0,.872,.612],axis:'z'})
 skin(b,[[0,1.0,.53,.05,.01],[0,1.045,.5,.095,.03],[0,1.08,.455,.09,.03],[0,1.085,.43,.02,.01]],PLAIN,{...fwd,square:2.6})
 // Front mudguard.
 b.lathe([[.318,-.062],[.334,-.05],[.34,0],[.334,.05],[.318,.062]],[24,14,8][level],PAINTED,{at:[0,.3,.66],from:.5,arc:PI*.68,flip:true})
 // Exhaust down the right side.
 tube([[.045,.63,.22],[.07,.5,.32],[.1,.33,.27],[.14,.27,.05],[.155,.28,-.18]],.019,BRIGHT);skin(b,[[.155,.285,-.17,.02,.02],[.165,.3,-.24,.046,.05],[.185,.36,-.5,.05,.056],[.195,.4,-.68,.047,.052],[.197,.405,-.71,.02,.02]],PLAIN,{...fwd});if(level<2)b.lathe([[.018,.01],[.024,.01],[.026,-.02]],seg,CHROMED,{at:[.196,.405,-.72],axis:'z',flip:false})
 if(level<2)skin(b,[[.158,.37,-.28,.02,.02],[.205,.375,-.34,.012,.04],[.222,.41,-.54,.01,.042],[.215,.43,-.62,.004,.01]],BRIGHT,{...fwd,square:3})
 tube([[-.14,.37,-.14],who?[-.19,.12,-.06]:[-.27,.045,-.02]],.01,PLAIN)
 if(who)sitter(b,level,{hip:[.86,-.25],neck:[1.385,-.06],hand:[.31,1.052,.305],elbow:[.285,1.12,.06],knee:[.185,.72,.16],foot:[.185,.35,-.12],...who})
 const wheel=spoked(level);return {body:b,wheels:[[wheel,{y:.3,z:.66,wheel:1}],[wheel,{y:.3,z:-.66,wheel:-1}]]}
}
// One set of arrays from [builder,{wheel,x,y,z,turned}] parts. Two bytes a normal, because reflections show every step of one.
// `f` is the body's distance function: what lies inside it gets less of the sky. `sky` says so directly.
export function pack(parts,f,sky){
 const count=parts.reduce((n,[b])=>n+b.position.length/3,0),position=new Float32Array(count*3),normal=new Int16Array(count*4),tint=new Uint8Array(count*4),finish=new Uint8Array(count*4),uv=new Uint16Array(count*2),axle=new Float32Array(count)
 const index=new (count>65535?Uint32Array:Uint16Array)(parts.reduce((n,[b])=>n+b.index.length,0));let v=0,i=0
 for(const [b,{wheel=0,x=0,y=0,z=0,turned=false}={}] of parts){
  const flip=turned?-1:1,from=v
  for(let k=0;k<b.index.length;k+=3){index[i++]=b.index[k]+from;index[i++]=b.index[k+2]+from;index[i++]=b.index[k+1]+from} // mirrored, so wound the other way
  for(let k=0;k<b.position.length/3;k++,v++){
   const X=b.position[k*3]*flip+x,Y=b.position[k*3+1]+y,Z=b.position[k*3+2]*flip+z,N=[b.normal[k*3]*-flip,b.normal[k*3+1],b.normal[k*3+2]*flip]
   position.set([-X,Y,Z],v*3);for(let e=0;e<3;e++){normal[v*4+e]=Math.round(N[e]*32767);tint[v*4+e]=Math.round(Math.sqrt(b.tint[k*4+e])*255)}
   tint[v*4+3]=Math.round(b.tint[k*4+3]*255);for(let e=0;e<3;e++)finish[v*4+e]=Math.round(b.finish[k*4+e]*255)
   let open=sky?sky(X,Y,Z):1;if(f&&!wheel){const d=f(abs(X),Y,Z);if(d<-.025)open=lerp(1,clamp(.16+.5*(Y-f.sill(Z)-.25),.12,.5),clamp((-d-.025)*25,0,1))}
   finish[v*4+3]=Math.round(open*255);uv[v*2]=b.uv[k*2]*65535;uv[v*2+1]=b.uv[k*2+1]*65535;axle[v]=wheel
  }
 }
 return {position,normal,tint,finish,uv,axle,index}
}
// Local skin for the drivers that come with the generator.
const near=(a,b)=>abs(a-b)<.004,SKINS=[stuff(0xa9785a,1).tint,stuff(0x6b4630,1).tint]
function local(b){for(let k=0;k<b.tint.length;k+=4)if(near(b.tint[k],SKINS[0][0])&&near(b.tint[k+1],SKINS[0][1])&&near(b.tint[k+2],SKINS[0][2]))for(let c=0;c<3;c++)b.tint[k+c]=SKINS[1][c]}
const TONE=stuff(0x6b4630,.6),DRIVER={shirt:stuff(0x8a95a0,.9),lower:stuff(0x2b303a,.9),skin:TONE},RIDER={shirt:stuff(0x1b1d22,.6),lower:stuff(0x26324a,.9),skin:TONE,helmet:stuff(0x0d0e10,.12,{metal:.004})},COMMUTER={...RIDER,shirt:stuff(0xffffff,.92,{paint:.36}),bare:true}
const four=(wheel,{wheelX:x,wheelZ:z,wheelRadius:y})=>[1,-1].flatMap(s=>[1,-1].map(e=>[wheel,{turned:s<0,x:s*x,y,z:e*z,wheel:e}]))
// A car of the generator, with someone at the wheel who has shoulders and hands.
function car(kind,level){
 const key=kind+level;if(cars[key])return cars[key]
 const make=()=>{const r=BODY_SPECS[kind].rear,{badge}=r;if(!level){r.badge=0;r.name=badge}try{return modelCar(kind,level,{driver:level>1})}finally{r.badge=badge}};let {body,glass,wheel,spec:s,f}=level<2?finer(kind,level,make):make()
 if(!level){ // The model's name on the player's car, along the curve of its tail.
  const [x,y]=BODY_SPECS[kind].rear.name,w=kind==='suv'?.15:.085,h=.03,at=(x,y)=>{let a=-.5,e=-3;for(let i=0;i<24;i++){const m=(a+e)/2;f(x,y,m)<0?a=m:e=m}return [x,y,a-.0025]},u=i=>.006+.988*i/5
  for(let i=0;i<5;i++){const p=(k,v)=>at(-x+w*(1-k/2.5),y+v*h);body.quad([p(i,-1),p(i+1,-1),p(i+1,1),p(i,1)],PAINTED,[[u(i),.5625],[u(i+1),.5625],[u(i+1),.625],[u(i),.625]])}
 }
 if(level<2){const c=s.cabin,z=s.interior.seats[0],y=s.seatY??f.edge(0)-.4,top=f.edge(c.cowl),front=Math.min(z+.86,c.cowl-.38)
  sitter(body,level,{...DRIVER,at:s.driverX??.38,hip:[y+.06,z+.1],neck:[y+.56,z+.02],hand:[.15,top+.02,front-.13],elbow:[.25,y+.24,z+.3],knee:[.12,y+.12,z+.56],foot:[.1,f.sill(0)+.14,z+.84],bare:true})}
 local(body)
 if(!level)buildWheel(wheel=new Builder(),s.wheelRadius,s.wheel,1) // the player mostly sees the tyres
 return cars[key]={body,glass,wheels:four(wheel,s),f:level<3?f:null}
}
// The heavy traffic of Colombo, without badges: the high-floor bus with a flat split front and sliding windows, and a small lorry.
// TRIM takes the vehicle's second colour.
const TRIM=stuff(0xffffff,.16,{paint:.36,metal:.004}),PANE=stuff(0x06080a,.04,{metal:.004}),CLEAR={tint:[0,0,0,0],finish:[.03,0,0,1]},STEEL=stuff(0xa9adb0,.38,{metal:1}),SHADE=stuff(0x0b0b0c,.9),LINER=stuff(0xa9a594,.7),VINYL=stuff(0x27406b,.55),MASK=stuff(0x0c0d0f,.25)
const read=(table,y)=>{let i=1;while(i<table.length-1&&table[i][0]<y)i++;const t=clamp((y-table[i-1][0])/(table[i][0]-table[i-1][0]||1),0,1);return table[i].slice(1).map((v,e)=>lerp(table[i-1][e+1],v,t))}
// A rounded end: rows of [half width, height, where the side stops, how far the end stands out] over the bearings `at`.
const SQUARE=5,bearing=u=>Math.atan2(u,pow(Math.max(1e-9,1-pow(abs(u),SQUARE)),1/SQUARE)),spot=(a,[w,y,z,d],dir=1,off=0)=>{const k=pow(pow(abs(sin(a)),SQUARE)+pow(abs(cos(a)),SQUARE),-1/SQUARE);return [sin(a)*k*(w+off),y,z+dir*cos(a)*k*(d+off)]}
const end=(b,rows,at,m,dir=1,off=0)=>b.grid(rows.map(r=>at.map(a=>spot(a,r,dir,off))),m,{flip:dir<0})
const both=list=>[...list.map(v=>-v).reverse(),...list.filter(v=>v)],span=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n))
// A road wheel with a steel disc; `deep` is the dished outer one of a pair.
function truckWheel(level,R,W,deep){
 const w=new Builder(),n=[40,26,14,8][level],r=R*.6,disc=stuff(0xb9b4a4,.5),s=deep?-.55:.35
 w.lathe([[r,-W],[R*.93,-W],[R,-W*.8],[R,W*.8],[R*.93,W],[r,W]],n,RUBBERY,{flip:true})
 if(level>2){w.lathe([[r,W*.9],[0,W*.6]],n,disc,{flip:true});return w}
 w.lathe([[r,W],[r*.95,W*.95],[r*.86,W*(s-.1)],[r*.62,W*s],[r*.4,W*s],[r*.36,W*(s+.35)],[r*.2,W*(s+.45)],[0,W*(s+.45)]],n,disc,{flip:true});w.lathe([[r,-W],[0,-W*.6]],n,SHADE)
 if(level<2){for(let i=0;i<8;i++){const a=i/8*PI*2;w.tube([[W*s-.005,sin(a)*r*.5,cos(a)*r*.5],[W*s+.022,sin(a)*r*.5,cos(a)*r*.5]],.013,6,CAST,{up:[0,1,0]});const c=a+PI/8;w.lathe([[r*.1,0],[0,.001]],8,SHADE,{at:[W*s+.004,sin(c)*r*.73,cos(c)*r*.73],flip:true})}}
 return w
}
// Lamps, one above the other or side by side, in a dark holder.
const lamps=(b,x,y,z,dir,list,w=.06,h=.05)=>{b.box([x,y,z],[w+.012,h*list.length+.014,.012],GLOSSY,.01,1);list.forEach(([hex,glow],i)=>b.box([x,y+h*(list.length-1-2*i),z+dir*.014],[w,h-.006,.008],lit(hex,glow),.006,1))}
const REAR=[[0x8a0508,GLOW.BRAKE],[0xc8560a,GLOW.TURN],[0xb9bcbf,GLOW.REVERSE]]
// The upper half of someone seated, for the seats behind the driver.
const rider=(b,x,y,z,cloth)=>{const o={seg:8,n:1};skin(b,[[x,y,z,.15,.1],[x,y+.25,z,.17,.1],[x,y+.43,z,.18,.085],[x,y+.5,z,.06,.06],[x,y+.56,z,.045,.05]],cloth,o);skin(b,[[x,y+.55,z+.02,.03,.03],[x,y+.6,z+.02,.066,.08],[x,y+.7,z+.02,.078,.095],[x,y+.78,z+.01,.05,.06],[x,y+.8,z+.01,.005,.005]],(p,j)=>j>1?stuff(0x0c0a09,.8):TONE,o)}
const CLOTH=[0xd9d6cc,0x7c2b33,0x2c4a6b,0xb88a3a,0x3f6b57,0xe2c9c4,0x56506e].map(c=>stuff(c,.95))

const SIDE=[[.42,1.165],[.52,1.2],[.8,1.215],[1.15,1.22],[1.62,1.215],[2.48,1.18]],ROOF=[[1.18,2.48],[1.174,2.57],[1.148,2.68],[1.09,2.79],[.97,2.88],[.79,2.95],[.48,3.0],[0,3.02]]
function coach(level){
 const b=new Builder(),g=new Builder(),near=level<2,far=level>2,W=.49,Z=2.85,F=4.55,B=-4.9,wide=y=>read(SIDE,y)[0],DF=y=>y<1.34?.5:lerp(.5,.36,clamp((y-1.34)/1.14,0,1)),DB=.28
 const face=ys=>ys.map(y=>[wide(y),y,F,DF(y)]),tail=ys=>ys.map(y=>[wide(y),y,B,DB])
 const open=[bearing(.02),...(near?span(.18,.84,4):[.45,.84]).map(bearing)],corner=near?[bearing(.93),bearing(.985),1.2,1.4,PI/2]:far?[bearing(.97),PI/2]:[bearing(.95),1.15,PI/2],all=both([0,...open,...corner]),post=[open.at(-1),...corner]
 // Ends: the panel under the screen, its posts, the header, and the dome above.
 end(b,face(near?[.42,.55,.75,1,1.2,1.34]:[.42,.8,1.34]),all,PAINTED);end(b,tail(near?[.42,.55,.8,1.15,1.62,1.72]:[.42,1,1.72]),all,PAINTED,-1)
 const dome=(z,d)=>(far?ROOF.filter((_,i)=>i%2||!i):ROOF).map(([w,y])=>[w,y,z,d*Math.sqrt(w/1.18)])
 end(b,dome(F,.36),all,(p,j)=>PAINTED);end(b,dome(B,DB),all,PAINTED,-1)
 for(const e of [1,-1]){const q=e>0?post:post.map(v=>-v).reverse();end(b,face(span(1.34,2.48,near?3:1)),q,TRIM);end(b,tail(span(1.72,2.48,near?2:1)),q,TRIM,-1)}
 // Glass in the ends: two screens with a post between them in front, two behind.
 for(const e of [1,-1]){
  const q=(e>0?open:open.map(v=>-v).reverse()),pane=(rows,dir)=>end(near?g:b,rows,q,near?CLEAR:PANE,dir,near?-.012:-.004);pane(face(span(1.34,2.48,far?1:3)),1);pane(tail([1.72,2.48]),-1)
 }
 if(!far){const line=(rows,a,dir,m,r)=>b.tube(rows.map(p=>spot(a,p,dir,.002)),r,5,m);for(const dir of [1,-1])line(dir>0?face(span(1.34,2.48,3)):tail([1.72,2.48]),0,dir,MASK,.026)
  if(near)for(const e of [1,-1])for(const y of [1.35,2.47])b.tube(open.map(a=>spot(a*e,face([y])[0],1,.002)),.014,5,RUBBERY)}
 // Roof between the domes, and the sides with their wheel arches and doorways.
 const along_=far?[B,F]:span(B,F,near?10:4),roof=[...dome(0,0).map(([w,y])=>[w,y]),...dome(0,0).slice(0,-1).reverse().map(([w,y])=>[-w,y])];b.grid(roof.map(([x,y])=>along_.map(z=>[x,y,z])),PAINTED,{flip:true})
 const arch=.6,hole=z=>{const d=Math.min(abs(z-Z),abs(z+Z));return d<arch?W+.05+Math.sqrt(arch*arch-d*d)*.97:.42},bend=near?span(-1,1,14):far?[-1,-.7,0,.7,1]:span(-1,1,8),stations=(a,c)=>[...new Set([a,c,...[Z,-Z].flatMap(o=>bend.map(v=>o+arch*Math.sin(v*PI/2))),...(near?span(a,c,Math.ceil((c-a)/.7)):[])].filter(z=>z>=a&&z<=c).map(z=>+z.toFixed(4)))].sort((p,q)=>p-q)
 const side=(e,a,c,ts,m,off=0,top=1.62,low=null)=>b.grid(ts.map(t=>stations(a,c).map(z=>{const y=lerp(low??hole(z),top,t);return [e*(wide(y)+off),y,z]})),m,{flip:e>0})
 const DOORS=[[3.72,4.5],[-4.62,-3.84]],rows=near?[0,.08,.3,.6,1]:[0,.35,1]
 side(1,B,F,rows,PAINTED);if(far)side(-1,B,F,rows,PAINTED);else for(const [a,c] of [[B,-4.62],[-3.84,3.72],[4.5,F]])side(-1,a,c,rows,PAINTED)
 for(const e of [1,-1])for(const [a,c] of e>0||far?[[B,F]]:[[B,-4.62],[-3.84,3.72],[4.5,F]]){side(e,a,c,[0,1],TRIM,.005,1.44,1.27);if(!far){side(e,a,c,[0,1],STEEL,.012,1.66,1.61);side(e,a,c,[0,1],TRIM,.005,1.21,1.18)}}
 // Window band: posts, aluminium frames, panes that slide. Some are open.
 const bays=(a,c,n)=>Array.from({length:n},(_,i)=>[lerp(a,c,i/n)+.04,lerp(a,c,(i+1)/n)-.04]),RIGHT=[[3.62,4.46],...bays(-4.72,3.58,7)],LEFT=bays(-3.8,3.68,6),at=(e,y,z,off=0)=>[e*(wide(y)+off),y,z],Y0=1.66,Y1=2.42
 const flat=(e,a,c,y0,y1,m,off=0,to=b)=>to.quad(e>0?[at(e,y0,c,off),at(e,y0,a,off),at(e,y1,a,off),at(e,y1,c,off)]:[at(e,y0,a,off),at(e,y0,c,off),at(e,y1,c,off),at(e,y1,a,off)],m)
 for(const e of [1,-1]){const list=e>0?RIGHT:LEFT
  if(!near){flat(e,B,F,1.62,2.48,TRIM);for(const [a,c] of list){flat(e,a,c,Y0,Y1,PANE,.012);if(!far){const m=(a+c)/2;flat(e,m-.018,m+.018,Y0,Y1,STEEL,.016);flat(e,a,c,Y1-.03,Y1+.01,STEEL,.016);flat(e,a,c,Y0-.01,Y0+.02,STEEL,.016)}}
   if(e<0)for(const [a,c] of DOORS)flat(e,a,c,far?.55:.5,2.4,SHADE,.014)}
  else{const gaps=[...list,...(e<0?DOORS:[])].sort((p,q)=>p[0]-q[0]);let z=B;for(const [a,c] of [...gaps,[F,F]]){if(a-z>.01){flat(e,z,a,1.62,2.48,TRIM);b.quad([[e*1.21,1.64,a],[e*1.15,1.64,a],[e*1.13,2.46,a],[e*1.185,2.46,a]].slice()[e>0?'reverse':'slice'](),TRIM);b.quad([[e*1.21,1.64,z],[e*1.15,1.64,z],[e*1.13,2.46,z],[e*1.185,2.46,z]][e>0?'slice':'reverse'](),TRIM)}z=c}
   list.forEach(([a,c],i)=>{const m=(a+c)/2,h=(i*7+(e>0?3:5))%5,rod=(p,q,r=.012)=>b.tube([p,q],r,4,STEEL)
    flat(e,a,c,Y1,2.48,TRIM);flat(e,a,c,1.62,Y0,TRIM);for(const y of [Y0,Y1])rod(at(e,y,a),at(e,y,c),.016);for(const z of [a,c])rod(at(e,Y0,z),at(e,Y1,z),.016)
    const pane=(p,q,off)=>{flat(e,p,q,Y0,Y1,CLEAR,off,g);for(const z of [p,q])rod(at(e,Y0,z,off),at(e,Y1,z,off))};if(h===0){pane(a,m,-.012);pane(a+.03,m+.03,-.035)}else if(h===1){pane(m,c,-.012);pane(m-.05,c-.05,-.035)}else{pane(a,m+.02,-.012);pane(m-.02,c,-.035)}
    for(const y of [1.76,1.87])b.tube([at(e,y,a,-.05),at(e,y,c,-.05)],.008,4,STEEL,{caps:false})})}
 }
 // Under the floor, arches, mudflaps, bumpers, lamps, plates.
 b.box([0,.72,-.1],[.78,.18,4.7],SHADE);if(!far){b.box([0,.95,-.15],[1.17,.03,4.85],SHADE);for(const o of [Z,-Z])for(const e of [1,-1]){b.lathe([[arch*.97,e*1.19],[arch*.97,e*.7]],near?18:10,SHADE,{at:[0,W+.05,o],from:0,arc:PI,flip:e>0});b.box([e*1.0,.36,o-.64],[.16,.2,.008],RUBBERY)}}
 const bumper=(rows,dir,m,off)=>end(b,rows,all,m,dir,off);bumper([[1.2,.36,F,.5],[1.215,.4,F,.5],[1.215,.6,F,.5],[1.2,.63,F,.5]],1,STEEL,.05);bumper([[1.2,.4,B,DB],[1.215,.43,B,DB],[1.215,.58,B,DB],[1.2,.6,B,DB]],-1,STEEL,.04)
 const mask=both([0,...span(.3,.94,far?1:3).map(bearing)]);end(b,face([.74,1.02]),mask,MASK,1,.008);if(!far)for(let i=0;i<4;i++)end(b,face([.765+i*.06,.785+i*.06]),both([0,bearing(.5)]),STEEL,1,.016)
 const ahead=(x,y)=>spot(bearing(x/wide(y)),face([y])[0])[2]
 pair(e=>{
  if(far){b.box([e*.86,.88,ahead(.86,.88)+.01],[.11,.09,.01],lit(0xc9d0d6,GLOW.HEAD));b.box([e*1.02,1.1,B-DB*.98],[.06,.2,.02],lit(0x8a0508,GLOW.BRAKE));return}
  const x=e*.84,z=ahead(.84,.88),n=near?24:12;b.lathe([[.105,-.02],[.108,.02],[.096,.032],[.088,.02]],n,CHROMED,{at:[x,.88,z],axis:'z',flip:true});b.lathe([[0,.04],[.06,.034],[.09,.018]],n,lit(0xc9d0d6,GLOW.HEAD),{at:[x,.88,z],axis:'z'})
  b.box([e*1.04,.88,ahead(1.04,.88)+.004],[.045,.06,.014],lit(0xd87208,GLOW.TURN),.012,1);b.box([e*.56,.49,ahead(.56,.5)+.05],[.09,.045,.014],lit(0xd6d8d2,GLOW.HEAD),.012,1)
  lamps(b,e*1.0,1.02,B-DB*.965,-1,REAR,.065,.075)
  // Mirrors on long arms.
  const X=e*1.2;b.tube([[e*1.14,2.3,F+.22],[e*1.36,2.28,F+.5],[e*1.4,2.2,F+.52]],.014,6,PLAIN);b.tube([[e*1.16,1.55,F+.26],[e*1.36,1.62,F+.5],[e*1.4,1.7,F+.52]],.012,6,PLAIN)
  if(level<3){b.box([e*1.4,1.95,F+.53],[.095,.2,.03],PLAIN,.03,2);b.quad([[e*1.4+.08,1.77,F+.497],[e*1.4-.08,1.77,F+.497],[e*1.4-.08,2.13,F+.497],[e*1.4+.08,2.13,F+.497]],MIRROR)}
  for(const s of [.0,.5])if(near)b.tube([[e*(.12+s*.9),1.37,ahead(.12+s*.9,1.37)+.02],[e*(.3+s*.75),1.72,ahead(.3+s*.75,1.72)+.022],[e*(.34+s*.7),1.98,ahead(.34+s*.7,1.98)+.02]],[.006,.01],5,PLAIN)
  for(const s of [-1,1])b.box([e*.95,2.98-.06,s>0?F-.1:B+.1],[.05,.03,.05],lit(s>0?0xd87208:0x8a0508,GLOW.RED),.02,1)
 })
 // Where it goes: over the screen, behind glass.
 const sign=(y0,y1,w,dir,rows)=>{const z=y=>spot(0,[1,...rows([y])[0].slice(1)],dir,.034)[2],p=(x,y)=>[x*w*dir,y,z(y)];b.quad([p(-1,y0),p(1,y0),p(1,y1),p(-1,y1)],lit(0xffffff,GLOW.SIGN),[[.0156,.4375],[1,.4375],[1,.5],[.0156,.5]])}
 sign(2.28,2.46,.78,1,face);number(b,.5,F+.57,1,.2,.06);number(b,.72,B-DB-.02,-1,.16,.09)
 if(!far){ // Hatches, roof rail, the ladder behind.
  for(const z of [-2.6,1.6])b.box([0,3.03,z],[.34,.03,.34],PAINTED,.025,1);for(const e of [1,-1])b.tube([[e*.35,.7,B-DB-.07],[e*.35,2.4,B-DB-.07],[e*.35,2.9,B-.1]].map(([x,y,z])=>[x-.32+.02,y,z]),.014,5,STEEL);for(let i=0;i<6;i++)b.tube([[-.66,.85+i*.3,B-DB-.07],[.06,.85+i*.3,B-DB-.07]].map(([x,y,z])=>[clamp(x,-.65,.05),y,z]),.011,4,STEEL)
 }
 if(near){ // Inside: steps, lining, seats, grab rails, the driver on the right and some passengers.
  for(const [a,c] of DOORS)for(const [y,x] of [[.55,.95],[.76,.8]]){b.box([-x-.02,y-.02,(a+c)/2],[.22,.02,(c-a)/2],STEEL);b.box([-x+.19,y+.08,(a+c)/2],[.01,.1,(c-a)/2],SHADE)}
  for(const [a,c] of DOORS)for(const z of [a+.03,c-.03])b.tube([[-1.18,.75,z],[-1.15,2.3,z]],.017,6,CHROMED)
  for(const e of [1,-1])for(const [a,c] of e>0?[[B,F]]:[[-3.84,3.72]])b.quad([[e*1.16,.98,a],[e*1.16,.98,c],[e*1.16,1.64,c],[e*1.16,1.64,a]][e>0?'slice':'reverse'](),LINER)
  b.grid(roof.map(([x,y])=>[B,F].map(z=>[x*.975,y-.035,z])),LINER);b.box([0,1.3,B+.02],[1.15,.35,.02],LINER);b.box([0,1.15,F+.3],[1.1,.2,.06],PLAIN,.05,2)
  for(let i=0;i<10;i++){const z=2.7-i*.76;for(const e of [1,-1]){if(e<0&&z<-3.4)continue;const x=e*.72;b.box([x,1.36,z],[.42,.05,.2],VINYL,.03,1);b.box([x,1.68,z-.2],[.42,.3,.035],VINYL,.03,1);b.box([x,1.16,z],[.36,.16,.015],PLAIN);b.tube([[x-.4,1.98,z-.2],[x+.4,1.98,z-.2]],.014,5,CHROMED);const k=(i*5+(e>0?0:3))%7;if(k<4)rider(b,x+(k%2?.19:-.2),1.4,z-.06,CLOTH[(i*3+k+(e>0?1:0))%7])}}
  for(const e of [1,-1])b.tube([[e*.3,2.72,B+.3],[e*.3,2.72,F-.3]],.014,5,CHROMED,{caps:false})
  b.box([.62,1.32,3.86],[.24,.06,.22],VINYL,.04,1);b.box([.62,1.72,3.62],[.23,.34,.05],VINYL,.04,1)
  sitter(b,1,{shirt:stuff(0xc9b27c,.9),lower:stuff(0x54472f,.9),skin:TONE,at:.62,hip:[1.42,3.8],neck:[1.95,3.72],hand:[.19,1.68,4.22],elbow:[.27,1.62,3.98],knee:[.14,1.46,4.2],foot:[.12,1.08,4.4],bare:true})
  b.tube(Array.from({length:21},(_,i)=>{const a=i/20*PI*2;return [.62+cos(a)*.22,1.66+sin(a)*.1,4.28+sin(a)*.19]}),.014,6,PLAIN);b.tube([[.62,1.66,4.28],[.62,1.1,4.5]],.03,6,PLAIN)
 }
 const front=truckWheel(level,W,.13,false),back=truckWheel(level,W,.15,true)
 return {body:b,glass:near?g:null,wheels:[1,-1].flatMap(s=>[[front,{turned:s<0,x:s*1.03,y:W,z:Z,wheel:1}],[back,{turned:s<0,x:s*1.03,y:W,z:-Z,wheel:-1}]]),sky:(x,y,z)=>y>.9&&y<2.9&&abs(x)<1.17&&abs(x)<wide(Math.min(y,2.48))-.035&&z>B-.1&&z<F+.34?.3+.25*clamp((y-1.2)/1.2,0,1):y<.75&&abs(x)<1?.45:1}
}

const CAB=[[.52,.84],[.6,.88],[.9,.905],[1.2,.9],[1.3,.895],[1.98,.79]],LID=[[.79,1.98],[.775,2.05],[.72,2.11],[.58,2.15],[.35,2.17],[0,2.175]]
function lorry(level){
 const b=new Builder(),g=new Builder(),near=level<2,far=level>2,W=.37,Z=1.62,F=2.1,B=1.02,wide=y=>read(CAB,y)[0],D=y=>y<1.2?.42:lerp(.42,.16,(y-1.2)/.78),face=ys=>ys.map(y=>[wide(y),y,F,D(y)])
 const open=(near?span(.2,.86,4):[0,.86].slice(1)).map(bearing),corner=near?[bearing(.94),bearing(.985),1.2,1.4,PI/2]:[bearing(.96),1.2,PI/2],all=both([0,...open,...corner]),post=[open.at(-1),...corner],arch=.45
 end(b,face(near?[.52,.6,.75,.95,1.12,1.24]:[.52,.85,1.24]),all,PAINTED);const dome=LID.map(([w,y])=>[w,y,F,.16*Math.sqrt(w/.79)]);end(b,dome,all,PAINTED)
 for(const e of [1,-1])end(b,face(span(1.24,1.98,near?3:1)),e>0?post:post.map(v=>-v).reverse(),PAINTED);end(near?g:b,face(span(1.24,1.98,near?3:1)),both([0,...open]),near?CLEAR:PANE,1,near?-.01:-.004)
 if(near)for(const y of [1.25,1.97])b.tube(both([0,...open]).map(a=>spot(a,face([y])[0],1,.001)),.013,5,RUBBERY)
 const roof=[...LID,...LID.slice(0,-1).reverse().map(([w,y])=>[-w,y])];b.grid(roof.map(([x,y])=>[B,F].map(z=>[x,y,z])),PAINTED,{flip:true});b.grid([[...roof.map(([x,y])=>[x,y,B])],[...roof.map(([x])=>[x,1.2,B])],[...roof.map(([x])=>[x*1.05,.62,B])]],PAINTED,{flip:false})
 const hole=z=>{const d=abs(z-Z);return d<arch?W+.04+Math.sqrt(arch*arch-d*d)*.95:.52},zs=[...new Set([B,F,...span(-1,1,near?14:6).map(v=>Z+arch*Math.sin(v*PI/2))].map(z=>+clamp(z,B,F).toFixed(4)))].sort((p,q)=>p-q)
 for(const e of [1,-1]){const at=(y,z,o=0)=>[e*(wide(y)+o),y,z],flat=(a,c,y0,y1,m,o=0,to=b)=>to.quad(e>0?[at(y0,c,o),at(y0,a,o),at(y1,a,o),at(y1,c,o)]:[at(y0,a,o),at(y0,c,o),at(y1,c,o),at(y1,a,o)],m)
  b.grid([0,.3,.7,1].map(t=>zs.map(z=>at(lerp(hole(z),1.24,t),z))),PAINTED,{flip:e>0})
  if(near){for(const [a,c] of [[B,1.16],[1.98,F]])flat(a,c,1.24,1.98,PAINTED);flat(1.16,1.98,1.24,1.28,PAINTED);flat(1.16,1.98,1.92,1.98,PAINTED);flat(1.16,1.98,1.28,1.92,CLEAR,-.01,g)
   b.tube([[1.28,1.16],[1.28,1.98],[1.92,1.98],[1.92,1.16],[1.28,1.16]].map(([y,z])=>at(y,z)),.011,4,RUBBERY)
   b.tube([[1.0,1.13],[.72,1.14],[.66,1.2],[.66,1.2]].map(([y,z])=>at(y,z,.001)),.004,3,SHADE);b.tube([at(1.24,1.13,.001),at(.6,1.13,.001)],.004,3,SHADE);b.box([e*(wide(1.1)+.008),1.1,1.24],[.012,.018,.06],PLAIN,.01,1)}
  else{flat(B,F,1.24,1.98,PAINTED);flat(1.16,1.98,1.28,1.92,PANE,.01)}
  if(!far){b.lathe([[arch*.95,e*.87],[arch*.95,e*.5]],near?16:8,SHADE,{at:[0,W+.04,Z],from:0,arc:PI,flip:e>0})
   b.tube([[e*.84,1.86,F+.12],[e*1.02,1.84,F+.24],[e*1.05,1.5,F+.25],[e*.9,1.3,F+.3]],.011,5,PLAIN);b.box([e*1.05,1.66,F+.25],[.075,.15,.024],PLAIN,.024,2);b.quad([[e*1.05+.06,1.53,F+.224],[e*1.05-.06,1.53,F+.224],[e*1.05-.06,1.79,F+.224],[e*1.05+.06,1.79,F+.224]],MIRROR)}
 }
 const ahead=(x,y,o=0)=>spot(bearing(x/wide(y)),face([y])[0],1,o)[2];end(b,face([.78,.98]),both([0,...span(.3,.95,far?1:3).map(bearing)]),MASK,1,.006);if(!far)for(let i=0;i<3;i++)end(b,face([.81+i*.05,.828+i*.05]),both([0,bearing(.5)]),STEEL,1,.014)
 end(b,[[.9,.44,F,.42],[.92,.48,F,.42],[.92,.66,F,.42],[.9,.69,F,.42]],all,stuff(0x3a3c40,.5),1,.05);number(b,.57,F+.478,1,.17,.055)
 pair(e=>{if(far){b.box([e*.68,.88,ahead(.68,.88)+.01],[.12,.06,.01],lit(0xc9d0d6,GLOW.HEAD));return}b.box([e*.66,.88,ahead(.66,.88)+.004],[.115,.07,.016],CHROMED,.02,2);b.box([e*.66,.88,ahead(.66,.88)+.014],[.1,.058,.014],lit(0xc9d0d6,GLOW.HEAD),.018,2);b.box([e*.82,.88,ahead(.82,.88)+.0],[.035,.06,.02],lit(0xd87208,GLOW.TURN),.014,1);if(near)b.tube([[e*.06+.1,1.26,ahead(.1,1.26,.012)],[e*.3+.1,1.5,ahead(.3,1.5,.016)],[e*.32+.1,1.72,ahead(.35,1.72,.014)]],[.005,.008],4,PLAIN)})
 // Chassis and the load bed: steel posts, painted boards, a sheet tied over the load.
 const R=-2.85,L=.9;for(const e of [1,-1])b.box([e*.36,.62,-.65],[.04,.08,2.2],SHADE);if(!far){b.box([0,.5,.35],[.3,.12,.3],SHADE);b.box([.62,.55,.1],[.2,.16,.34],STEEL,.05,2);b.box([0,.42,R+.15],[.8,.05,.03],STEEL);b.tube([[0,.4,1.4],[0,.36,-1.5]],.05,8,SHADE)}
 b.box([0,.84,-.97],[.93,.05,1.9],stuff(0x2c2a27,.8));const boards=near?6:far?1:3
 for(let i=0;i<boards;i++){const h=.96/boards/2,y=.9+h*(2*i+1),k=near?h-.008:h-(far?0:.006);for(const e of [1,-1])b.box([e*L,y,-.97],[.018,k,1.88],TRIM,near?.006:0,1);b.box([0,y,.9],[.9,k,.018],TRIM,0);b.box([0,y,R+.02],[.9,k,.018],TRIM,0)}
 if(!far)for(const e of [1,-1])for(const z of span(.88,R+.03,5))b.box([e*(L+.026),1.36,z],[.018,.52,.03],stuff(0x8a8d8f,.5,{metal:.6}));
 const sheet=near?16:far?4:8,deep=near?20:far?3:10;b.grid(Array.from({length:sheet+1},(_,i)=>Array.from({length:deep+1},(_,j)=>{const u=i/sheet*2-1,v=j/deep*2-1,lap=Math.max(0,abs(u)-.86)/.14,fall=Math.max(0,abs(v)-.93)/.07,fold=far?0:.018*sin(j*1.9+u*3)+.012*sin(j*4.1-u*5);return [clamp(u/.86,-1,1)*(L+.045)+(lap?sign(u)*fold*.5:0),lerp(1.9+.3*pow(Math.max(0,cos(u*PI/2)),.5)*(1-.35*v*v)-lap*.3+fold,Math.min(1.78,1.9-lap*.3),fall),-.97-v*1.95]})),stuff(0x1b3a2b,.85),{flip:true})
 lampsAt:for(const e of [1,-1]){if(far){b.box([e*.72,.68,R-.0],[.1,.05,.02],lit(0x8a0508,GLOW.BRAKE));continue lampsAt}lamps(b,e*.74,.66,R+.01,-1,REAR.slice(0,2),.07,.045);b.box([e*.72,.34,-Z-.42],[.17,.14,.008],RUBBERY)}
 number(b,.64,R-.012,-1,.14,.08)
 if(near){b.box([0,.95,1.5],[.8,.03,.48],SHADE);b.box([0,1.2,1.1],[.78,.35,.05],VINYL,.04,1);b.box([0,1.0,1.32],[.76,.07,.24],VINYL,.05,1);b.box([0,1.18,F+.1],[.8,.08,.14],PLAIN,.05,2)
  sitter(b,1,{shirt:stuff(0x6d7f8e,.9),lower:stuff(0x33363d,.9),skin:TONE,at:.4,hip:[1.1,1.3],neck:[1.62,1.24],hand:[.17,1.36,1.76],elbow:[.25,1.3,1.5],knee:[.13,1.16,1.72],foot:[.12,.84,1.95],bare:true});b.tube(Array.from({length:17},(_,i)=>{const a=i/16*PI*2;return [.4+cos(a)*.19,1.34+sin(a)*.1,1.8+sin(a)*.15]}),.012,6,PLAIN)}
 const front=truckWheel(level,W,.1,false),back=truckWheel(level,W,.11,true)
 return {body:b,glass:near?g:null,wheels:[1,-1].flatMap(s=>[[front,{turned:s<0,x:s*.76,y:W,z:Z,wheel:1}],[back,{turned:s<0,x:s*.76,y:W,z:-Z,wheel:-1}]]),sky:(x,y,z)=>y>.97&&y<2.1&&abs(x)<wide(Math.min(y,1.98))-.03&&z>B+.02&&z<F+.13?.4:y<.78&&abs(x)<.72?.45:1}
}
const cars={},made={}
const parts=(i,level)=>i===BUS?made['bus'+level]??=coach(level):i===LORRY?made['lorry'+level]??=lorry(level):i===TUK?made[level]??=threeWheeler(level):i===STOOD?made['stood'+level]??=motorbike(Math.min(level,2)):i===BIKE?made['bike'+level]??=motorbike(Math.min(level,2),level?COMMUTER:RIDER):car(SHAPES[i],level)
export function shape(i,level,part='whole'){
 const {body,wheels,glass,f,sky}=parts(i,level)
 if(part==='glass')return glass&&pack([[glass]])
 const a=pack([[body],...wheels],f,sky);if(i===STOOD)for(const [v,n] of [[a.position,3],[a.normal,4]])for(let k=0;k<v.length;k+=n){const x=v[k],y=v[k+1];v[k]=x*.985+y*.17;v[k+1]=y*.985-x*.17}
 return a
}
// The player's own, as in the garage: Sorento, Alto, street bike, tuk. Body and wheels apart, because the body leans on its springs.
export const OWN=[1,HATCH,BIKE,TUK]
export function own(sel){
 const i=OWN[sel],{body,wheels,glass,f}=parts(i,0)
 return {body:pack([[body]],f),wheels:pack(wheels),glass:glass&&pack([[glass]]),shade:shape(i,2),axle:wheelOf(i)}
}
// The cockpits: what the driver sees round the fixed eye, [0,E,0] here, looking along +z with x to the right. In the cars the driver
// sits on the right, so the cabin reaches further to the left. `turning` is about its own hub, `arm` runs from the elbow along +z.
const EYES=[1.58,1.34,1.57,1.52],CABS=[
 {hub:[-.372,.545,.42],hold:[.152,.108,0],roll:.9,from:[.34,-.62,-.1],dial:[-.3225,.686,.158,.05],roof:[.42,.35,-1.15,.47,-.43]},
 {hub:[-.335,.56,-.35],hold:[.345,.032,-.078],roll:0,from:[.42,-.5,-.1],dial:[-.325,.678,.102,.044],roof:[9,-9,-99,99,0]},
 {hub:[-.33,.58,-.35],hold:[.315,.034,-.06],roll:0,from:[.38,-.5,-.1],dial:[-.322,.713,.08,.05],roof:[.36,.55,-.66,.66,-.44]}]
export function cabin(sel){
 const b=new Builder(),t=new Builder(),a=new Builder(),mirrors=[],E=EYES[sel],car=sel<2,fwd={caps:true,seg:14,n:4,up:[0,1,0]},bit=(c,h,m,r=.01,k=3)=>b.box(c,h,m,r,k),tube=(p,r,m,g=8)=>b.tube(smooth(p,p.length>2?5:1),r,g,m)
 const PAD=stuff(0x141518,.74),LOWER=stuff(0x2a2b2f,.8),SATIN=stuff(0xa6aaae,.35,{metal:1}),GREY=stuff(0x6e6a63,.95),GRIP=stuff(0x141517,.6)
 // The open front of a housing, from its outer edge inwards: half width, half height, distance.
 const mouth=(x,y,rings,m,square=3,seg=40,to=b)=>to.grid(rings.map(([w,h,z])=>Array.from({length:seg},(_,k)=>{const g=k/seg*PI*2,c=cos(g),s=sin(g),l=pow(pow(abs(c),square)+pow(abs(s),square),-1/square);return [x+c*l*w,y+s*l*h,z]})),m,{closeU:true,flip:true})
 // A looking glass: its middle, half size and roundness. Its normals send the eye's ray straight back, a little spread like real ones.
 const glass=(c,w,h,out=0,spread=.16,tilt=.015,tip=0)=>{const l=Math.hypot(c[0],c[1]-E,c[2]),n=[-c[0]/l+out,-(c[1]-E)/l-tilt,-c[2]/l-1];mirrors.push(Array.from({length:7},(_,j)=>Array.from({length:13},(_,i)=>{const u=i/6-1,v=j/3-1,round=pow(pow(abs(u),4)+pow(abs(v),4),1/4)/Math.max(abs(u),abs(v))||1,x=u/round,y=v/round,q=[n[0]+x*spread*(w/.1),n[1]+y*spread*.5*(h/.05)*.5,n[2]],k=Math.hypot(...q);return [c[0]+x*w,c[1]+y*h*cos(tip),c[2]+y*h*sin(tip),...q.map(v=>v/k)]})))}
 // Forearm and hand. Bare for the cars and the tuk, a jacket and glove on the bike.
 const L=.34,flesh=sel===2?stuff(0x151619,.62):TONE
 if(sel===2)skin(a,[[0,-.03,-.3,.064,.064,.004],[0,-.01,-.1,.06,.06,.007],[0,0,.06,.055,.056,.006],[0,0,.17,.047,.049,.006],[0,0,.25,.041,.042,.004],[0,0,.27,.043,.043,0]],stuff(0x1b1d22,.6),{caps:true,seg:16,n:5,up:[0,1,0]})
 else{skin(a,[[0,-.03,-.3,.055,.055],[0,-.01,-.06,.05,.05],[0,0,.05,.047,.048],[0,0,.15,.04,.041],[0,0,.235,.03,.027],[0,.002,.275,.031,.023],[0,.01,.312,.04,.021],[0,.014,.34,.043,.02],[0,.014,.362,.041,.016],[0,.012,.37,.01,.006]],TONE,{caps:true,seg:18,n:4,up:[0,1,0],square:2.25});skin(a,[[0,-.04,-.36,.075,.075,.004],[0,-.02,-.2,.07,.07,.007],[0,-.008,-.08,.066,.066,.004],[0,-.008,-.079,.04,.04,0]],stuff(0x8a95a0,.9),{caps:true,seg:16,n:3,up:[0,1,0]})}
 if(sel===2)skin(a,[[0,0,.26,.03,.024],[0,.006,.3,.038,.021],[0,.014,.34,.043,.02],[0,.014,.362,.041,.016],[0,.012,.37,.01,.006]],flesh,{caps:true,seg:16,n:4,up:[0,1,0],square:2.6})
 for(let i=0;i<4;i++){const x=-.031+.0205*i,r=i===0||i===3?.0092:.0102;a.tube(smooth([[x,.016,L+.008],[x,.022,L+.03],[x,.008,L+.05],[x,-.014,L+.05],[x,-.026,L+.034]],4),q=>r*(1-.18*q),8,flesh)}
 a.tube(smooth([[-.03,-.004,L-.04],[-.044,-.012,L-.01],[-.04,-.022,L+.018]],4),.0108,8,flesh)
 if(car){
  const kia=sel===0,mid=-.34,half=.81,lx=mid-half,rx=mid+half,span=u=>mid+u*half,bow=u=>.035*pow(abs(u),3)
  // Dashboard, its soft top running to the windscreen.
  const line=smooth([[1.34,-.45],[1.08,-.425],[.9,-.398],[.79,-.385],[.735,-.395],[.712,-.43],[.72,-.5],[.765,-.62],[.86,-.88]],3)
  b.grid(line.map(([z,y])=>Array.from({length:25},(_,i)=>{const u=i/12-1;return [span(u),E+y-.012*u*u,z-bow(u)*(z<1?1:.4)]})),(p,j)=>j<15?PAD:LOWER,{flip:false})
  const at=x=>{const u=(x-mid)/half;return .712-bow(u)};b.tube(Array.from({length:25},(_,i)=>{const x=span(i/12-1);return [x,E-.452,at(x)-.002]}),[.004,.006],4,kia?SATIN:GLOSSY)
  // Hood over the instruments.
  skin(b,[[0,E-.33,1.0,.13,.03],[0,E-.325,.9,.175,.056],[0,E-.322,.76,.192,.074],[0,E-.322,.664,.194,.077]],PAD,{seg:36,n:2,up:[0,1,0],square:3.2});mouth(0,E-.322,[[.194,.077,.664],[.188,.072,.658],[.176,.062,.662],[.17,.057,.69]],PAD,3.2);b.quad([[.17,E-.38,.688],[-.17,E-.38,.688],[-.17,E-.265,.688],[.17,E-.265,.688]],GLOSSY)
  // Screen, vents, knobs, glovebox.
  if(kia){bit([-.42,E-.35,.735],[.15,.07,.011],GLOSSY,.01);bit([-.42,E-.35,.75],[.06,.05,.02],PAD,.01)}else bit([-.42,E-.475,at(-.42)-.004],[.1,.032,.008],GLOSSY,.006)
  for(const x of kia?[-.66,-.24,.42,-1.05]:[-.6,-.24,.42,-1.02]){bit([x,E-.49,at(x)-.003],[.062,.024,.008],GLOSSY,.006);for(const y of [-.012,0,.012])bit([x,E-.49+y,at(x)-.012],[.055,.0022,.004],SATIN,0)}
  for(const x of [-.49,-.42,-.35])b.lathe([[0,-.022],[.017,-.02],[.02,0]],18,SATIN,{at:[x,E-.56,at(x)+.02],axis:'z',flip:true})
  b.tube([[-1.02,E-.545,at(-1.02)+.014],[-.62,E-.545,at(-.62)+.014]],.0016,4,GLOSSY)
  // Doors, pillars, headlining edge.
  for(const e of [1,-1]){const X=x=>e>0?x:2*mid-x
   b.box([X(rx+.03),E-.72,.42],[.055,.27,.78],PAD,.05,4);b.box([X(rx+.045),E-.438,.5],[.012,.012,.72],RUBBERY,.006,1);b.box([X(rx-.03),E-.61,.35],[.03,.022,.16],LOWER,.018,2)
   skin(b,[[X(rx+.005),E-.5,1.25,.03,.05],[X(rx-.005),E-.41,1.17,.03,.05],[X(rx-.05),E-.04,.84,.03,.046],[X(rx-.12),E+.34,.47,.03,.05],[X(rx-.15),E+.5,.3,.03,.06]],GREY,{seg:12,n:4,square:3.2,up:[e,0,0]})
   skin(b,[[X(rx+.02),E-.5,1.27,.03,.05],[X(rx+.012),E-.4,1.185,.03,.052],[X(rx-.032),E-.03,.855,.03,.05],[X(rx-.102),E+.35,.485,.03,.05],[X(rx-.13),E+.51,.31,.03,.05]],PAINTED,{seg:12,n:4,square:3.2,up:[e,0,0]})
   // Mirror outside the door.
   skin(b,[[X(.545),E-.395,.99,.012,.012],[X(.585),E-.36,1.0,.018,.016]],GLOSSY,{caps:true,seg:10,n:1,up:[0,1,0]});skin(b,[[X(.585),E-.31,1.01,.02,.03],[X(.6),E-.308,1.02,.05,.06],[X(.7),E-.305,1.035,.062,.072],[X(.786),E-.302,1.02,.046,.062],[X(.803),E-.302,1.01,.016,.03]],PAINTED,{caps:true,seg:18,n:3,up:[0,1,0],square:2.8})
   mouth(X(.694),E-.305,[[.1,.064,.99],[.102,.066,.96],[.099,.063,.952],[.093,.058,.955]],GLOSSY,4,32);glass([X(.694),E-.305,.955],.093,.058,e*.12,.1)
  }
  skin(b,[[-.472,E+.17,.63,.01,.018],[-.455,E+.17,.637,.018,.034],[-.35,E+.17,.642,.022,.04],[-.245,E+.17,.637,.018,.034],[-.228,E+.17,.63,.01,.018]],GLOSSY,{caps:true,seg:14,n:3,up:[0,1,0],square:3});tube([[-.35,E+.19,.645],[-.35,E+.4,.66]],.009,PLAIN);mouth(-.35,E+.17,[[.118,.037,.62],[.119,.038,.609],[.116,.0355,.6045],[.112,.032,.606]],GLOSSY,4,32);glass([-.35,E+.17,.606],.112,.032,0,.05,.042)
  // Bonnet and wipers beyond the screen.
  const nose=kia?[[1.2,-.5],[1.45,-.5],[1.75,-.525],[2,-.565],[2.16,-.62],[2.24,-.7]]:[[1.16,-.48],[1.3,-.485],[1.46,-.51],[1.6,-.555],[1.69,-.62],[1.73,-.7]]
  b.grid(smooth(nose,4).map(([z,y])=>Array.from({length:29},(_,i)=>{const u=i/14-1,rib=Math.exp(-(((abs(u)-.62)/.07)**2))*.007;return [mid+u*half*1.04,E+y-.03*u*u-.1*pow(abs(u),9)+rib,z-.1*u*u*(z-1.1)]})),PAINTED,{flip:true})
  for(const x of [-.05,-.72])tube([[x+.06,E-.472,1.27],[x-.28,E-.455,1.31],[x-.52,E-.445,1.27]],[.006,.009],PLAIN,6)
  // Steering wheel: a rim with thicker grips, three spokes, a padded boss.
  const R=.185,rim=Array.from({length:64},(_,i)=>{const g=i/64*PI*2;return [cos(g)*R,sin(g)*R*.97,0]});t.grid(rim.map(([x,y],i)=>{const g=i/64*PI*2,f=.0145+.0022*pow(abs(cos(g)),6);return Array.from({length:12},(_,k)=>{const q=k/12*PI*2;return [x+cos(g)*cos(q)*f,y+sin(g)*cos(q)*f,-sin(q)*f*1.1]})}),GRIP,{closeU:true,closeV:true,flip:true})
  skin(t,[[0,0,.03,.05,.04],[0,-.004,.01,.078,.06],[0,-.004,-.012,.08,.062],[0,-.004,-.026,.062,.046],[0,-.004,-.029,.01,.008]],PAD,{caps:true,seg:28,n:3,up:[0,1,0],square:2.8})
  for(const g of [0,PI,-PI/2]){const c=cos(g),s=sin(g),w=g<0?.016:.024;t.tube([[c*.06,s*.05-.004,0],[c*.12,s*.11,.004],[c*(R-.006),s*(R-.01),0]],[w,.007],6,g<0?SATIN:GRIP,{up:[0,0,1],caps:false})}
  for(const e of [1,-1])t.box([e*.112,.0,-.008],[.022,.013,.006],GLOSSY,.005,2)
  b.tube([[0,E-.38,.56],[0,E-.5,.86]],.04,12,LOWER);for(const e of [1,-1])b.tube([[e*.03,E-.372,.6],[e*.19,E-.35,.6]],[.007,.005],6,PLAIN)
 }else if(sel===3){
  // The tuk: a steel cowl, a shelf behind it, the windscreen frame and the hood's front edge.
  const cowl=(y,w,z)=>Array.from({length:33},(_,i)=>{const g=lerp(-1.5,1.5,i/32),k=pow(pow(abs(sin(g)),2.7)+pow(abs(cos(g)),2.7),-1/2.7);return [sin(g)*k*w,E+y,.42+cos(g)*k*(z-.42)]})
  b.grid([cowl(-.98,.4,1.2),cowl(-.72,.52,1.19),cowl(-.52,.575,1.12),cowl(-.455,.58,1.07),cowl(-.43,.572,1.045),cowl(-.425,.555,1.02),cowl(-.44,.545,1.0),cowl(-.62,.54,1.0)],(p,j)=>j<5?PAINTED:GREY,{flip:true});b.tube(cowl(-.424,.566,1.035),[.012,.011],6,RUBBERY,{caps:false})
  b.grid([[-.44,.99],[-.452,.9],[-.46,.82],[-.475,.79],[-.52,.785],[-.66,.8]].map(([y,z])=>Array.from({length:17},(_,i)=>{const u=i/8-1;return [u*.53,E+y,z-.05*u*u]})),LOWER,{flip:false})
  skin(b,[[0,E-.43,.86,.1,.02],[0,E-.36,.8,.105,.055],[0,E-.325,.745,.11,.072],[0,E-.322,.712,.108,.07]],PLAIN,{seg:30,n:3,up:[0,1,0],square:2.3});mouth(0,E-.322,[[.108,.07,.712],[.103,.066,.706],[.095,.06,.709],[.088,.054,.718]],SATIN,2.3);b.quad([[.09,E-.376,.7145],[-.09,E-.376,.7145],[-.09,E-.268,.7145],[.09,E-.268,.7145]],GLOSSY)
  for(const x of [-.3,-.24,.25])b.lathe([[0,-.02],[.014,-.018],[.016,0]],14,x>0?SATIN:stuff(0xa01512,.3),{at:[x,E-.49,.778],axis:'z',flip:true})
  bit([.34,E-.445,.88],[.07,.006,.05],RUBBERY,.005,1)
  pair(e=>{tube([[e*.555,E-.62,1.06],[e*.53,E-.1,.86],[e*.5,E+.335,.635]],.017,GLOSSY,10);tube([[e*.535,E-.13,.875],[e*.6,E-.11,.85],[e*.63,E-.1,.8]],.008,GLOSSY)
   skin(b,[[e*.626,E-.206,.795,.012,.006],[e*.626,E-.196,.797,.04,.013],[e*.626,E-.1,.8,.055,.019],[e*.626,E-.004,.797,.04,.013],[e*.626,E+.006,.795,.012,.006]],GLOSSY,{caps:true,seg:16,n:3,up:[0,0,1],square:3});mouth(e*.626,E-.1,[[.055,.097,.79],[.056,.098,.776],[.054,.096,.77],[.05,.092,.772]],GLOSSY,4,32);glass([e*.626,E-.1,.772],.05,.092,e*.1,.12)})
  tube([[-.5,E+.32,.64],[0,E+.335,.665],[.5,E+.32,.64]],.017,GLOSSY);tube([[.0,E-.4,1.02],[-.2,E-.37,1.0],[-.42,E-.37,.93]],[.006,.009],PLAIN,6)
  b.grid([[.33,.72],[.35,.6],[.385,.3]].map(([y,z])=>Array.from({length:13},(_,i)=>{const u=i/6-1;return [u*.62,E+y-.03*u*u+.004*sin(u*15),z]})),stuff(0x16171a,.9),{flip:false})
  // Handlebar with its grips, levers and the switch pods.
  t.tube(smooth([[-.37,.03,-.085],[-.24,.035,-.03],[-.1,.0,.0],[.1,.0,.0],[.24,.035,-.03],[.37,.03,-.085]],5),.0135,12,PLAIN);skin(t,[[0,-.14,.06,.04,.04],[0,-.05,.02,.05,.045],[0,.01,0,.06,.035],[0,.03,-.005,.03,.02]],PLAIN,{caps:true,seg:16,n:3,up:[0,0,1]})
  for(const e of [1,-1]){t.tube([[e*.25,.0345,-.034],[e*.38,.0295,-.089]],.0195,14,RUBBERY);t.tube(smooth([[e*.22,.035,.02],[e*.3,.032,.005],[e*.39,.024,-.03]],4),[.011,.005],8,SATIN);t.box([e*.215,.036,-.018],[.024,.021,.022],PLAIN,.01,3)}
 }else{
  // The bike: top yoke, clocks, a small screen over the lamp, the front of the tank.
  skin(b,[[0,E-.5,1.06,.09,.04],[0,E-.45,1.02,.13,.06],[0,E-.415,.9,.145,.056],[0,E-.43,.8,.13,.04],[0,E-.45,.76,.05,.02]],PAINTED,{caps:true,seg:24,n:4,up:[0,1,0],square:2.5})
  skin(b,[[0,E-.43,.82,.11,.02],[0,E-.365,.77,.13,.05],[0,E-.328,.71,.134,.066],[0,E-.325,.677,.13,.063]],PLAIN,{seg:32,n:3,up:[0,1,0],square:2.5});mouth(0,E-.325,[[.13,.063,.677],[.126,.06,.672],[.118,.054,.674],[.111,.048,.682]],PLAIN,2.5);b.quad([[.112,E-.373,.6795],[-.112,E-.373,.6795],[-.112,E-.277,.6795],[.112,E-.277,.6795]],GLOSSY)
  skin(b,[[0,E-.72,.3,.13,.09],[0,E-.7,.42,.15,.1],[0,E-.71,.54,.12,.08],[0,E-.74,.6,.03,.03]],PAINTED,{caps:true,seg:24,n:4,up:[0,1,0],square:2.5})
  pair(e=>{b.tube([[e*.1,E-.9,.86],[e*.1,E-.4,.66]],.019,12,CHROMED);tube([[e*.05,E-.44,.66],[e*.02,E-.5,.8],[e*.1,E-.7,.9]],.005,RUBBERY,6)})
  t.tube(smooth([[-.4,.02,-.11],[-.26,.045,-.03],[-.12,.0,.0],[.12,.0,.0],[.26,.045,-.03],[.4,.02,-.11]],5),.0125,12,PLAIN);t.box([0,-.03,.02],[.13,.013,.035],CAST,.012,3);for(const e of [1,-1])t.box([e*.06,-.006,.0],[.018,.018,.02],CAST,.008,2)
  for(const e of [1,-1]){t.tube([[e*.275,.0425,-.037],[e*.415,.018,-.118]],.0188,14,RUBBERY);t.tube(smooth([[e*.235,.045,.028],[e*.32,.036,.0],[e*.42,.018,-.055]],4),[.011,.005],8,SATIN);t.box([e*.238,.045,-.016],[.026,.021,.02],PLAIN,.01,3);t.lathe([[0,.028],[.02,.027],[.021,0]],14,PLAIN,{at:[e*.2,.05,.02],axis:'y',flip:true})
   t.tube(smooth([[e*.2,.05,.01],[e*.25,.14,.03],[e*.32,.175,.03],[e*.345,.18,.03]],5),.0062,8,PLAIN);skin(t,[[e*.302,.19,.03,.006,.012],[e*.318,.191,.034,.012,.03],[e*.378,.192,.036,.018,.037],[e*.438,.193,.034,.012,.03],[e*.454,.194,.03,.006,.012]],PLAIN,{caps:true,seg:18,n:3,up:[0,1,0],square:2.8});mouth(e*.378,.192,[[.071,.038,.03],[.073,.04,.016],[.07,.0375,.01],[.066,.034,.012]],PLAIN,3,32,t)}
 }
 // Where the hub is and how it leans, where the hands hold, where the arms come from, the clocks, and the roof that keeps the sun off.
 const set=[CABS[0],CABS[0],CABS[1],CABS[2]][sel],[hy,hz,lean]=set.hub,lc=cos(lean),ls=sin(lean),leaned=([x,y,z])=>[x,y*lc-z*ls,z*lc+y*ls],offset=([x,y,z])=>[x,y+E,z]
 t.move([0,0],(p,n)=>[leaned(p),leaned(n)])
 if(sel===2)for(const e of [1,-1]){const c=leaned([e*.378,.192,.0125]);glass([c[0],E+hy+c[1],hz+c[2]],.066,.034,e*.1,.12,.015,lean)}
 const sky=car?(x,y,z)=>y>E-.41?.75:z>1.14?1:.5*clamp(1+(y-E+.43)*2.2,.25,1):null
 // Everything leaves here as `pack` leaves it: x to the left.
 const n=mirrors.length,panes={position:new Float32Array(n*91*3),normal:new Float32Array(n*91*3),which:new Float32Array(n*91),index:new Uint16Array(n*6*12*6)};let at=0,to=0
 mirrors.forEach((rows,m)=>{rows.forEach((row,j)=>row.forEach(([x,y,z,nx,ny,nz],i)=>{panes.position.set([-x,y,z],at*3);panes.normal.set([-nx,ny,nz],at*3);panes.which[at]=car&&m===2?1:0;if(i<12&&j<6){const a=at,b=at+1,c=at+13,d=at+14;panes.index.set([a,b,c,b,d,c],to);to+=6}at++}))})
 return {eye:E,hub:[0,E+hy,hz],axis:car?[0,ls,-lc]:[0,lc,ls],most:car?1.15:.42,calm:[1e3,1e3,6,14][sel],hold:leaned(set.hold),roll:set.roll,from:offset(set.from),mid:car?.34:0,flank:car?[0,.84,sel?-1.75:-2.35,E-.42]:[0,0,0,0],dial:[E+set.dial[0],...set.dial.slice(1)],roof:[E+set.roof[0],set.roof[1],set.roof[2],set.roof[3],E+set.roof[4]],body:pack([[b]],null,sky),turning:pack([[t]]),arm:pack([[a]]),mirrors:panes,reach:L+.025}
}
// For photo/garage-models.js, which adds to these for the pictures of the selection screen. The game does not use them from here.
export {finer,threeWheeler,motorbike,spoked,skin,smooth,sitter,number,pair,lit,four}
