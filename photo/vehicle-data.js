// Vehicle shapes from the MIT generator in ny/, mirrored for Sri Lanka: driver on the right, bus doors on the left.
// The three-wheeler is made here with the same tools.
import {carArrays,packParts,BODY_SPECS} from '../ny/car-models.js'
import {Builder,stuff,GLOW,lerp} from '../ny/modelling.js'
import {buildWheel,addPerson} from '../ny/car-parts.js'
export const SHAPES=['sedan','suv','minivan','van','bus'],TUK=5
export const wheelOf=i=>{if(i===TUK)return [.205,.98];const s=BODY_SPECS[SHAPES[i]];return [s.wheelRadius,s.wheelZ]}
const {sin,cos,abs,sign,pow,PI}=Math
const packed=hex=>[16,8,0].map(s=>{const v=(hex>>s&255)/255;return Math.round(255*Math.sqrt(v<=.04045?v/12.92:((v+.055)/1.055)**2.4))})

function threeWheeler(level){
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
  const x=e*.285,y=.79,z=front(x,y)-.028
  b.lathe([[.088,-.03],[.092,.03],[.082,.044],[.074,.036]],seg*2,CHROME,{at:[x,y,z],axis:'z'});b.lathe([[0,.03],[.02,.028],[.026,.016]],seg,lamp(0xc9d0d6,GLOW.HEAD),{at:[x,y,z],axis:'z'});b.lathe([[.026,.012],[.05,.02],[.076,.036]],seg*2,stuff(0x8d9298,.2,{metal:1}),{at:[x,y,z],axis:'z',flip:true})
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
 b.box([0,.9,.74],[.46,.05,.12],INSIDE,.03,1);b.tube([[0,.45,.72],[0,.96,.56]],.022,8,GLOSS);b.tube([[-.33,.99,.44],[-.2,.985,.52],[0,.97,.55],[.2,.985,.52],[.33,.99,.44]],.015,8,GLOSS)
 // Mudguard and fork over the front wheel.
 b.lathe([[.235,-.075],[.255,-.06],[.262,0],[.255,.06],[.235,.075]],seg*2,PAINT,{at:[0,.205,.98],from:-.25,arc:PI*.86,flip:true});for(const e of [1,-1])b.tube([[e*.075,.205,.98],[e*.08,.42,.9]],.016,6,GLOSS)
 addPerson(b,0,-.03,.64,Math.max(level,1),{shirt:stuff(0x7c8894,.9),skin:stuff(0x6b4630,.6),hair:stuff(0x0c0a09,.8),wheel:[1,.42]})
 const wheel=new Builder();buildWheel(wheel,.205,{rim:.115,width:.1,steel:true},level)
 const body=packParts([[b],[wheel,{x:.0,y:.205,z:.98,wheel:1}],[wheel,{turned:true,x:0,y:.205,z:.98,wheel:1}],[wheel,{x:.56,y:.205,z:-.98,wheel:-1}],[wheel,{turned:true,x:-.56,y:.205,z:-.98,wheel:-1}]])
 const g=new Builder(),pane={tint:[0,0,0,0],finish:[.03,0,0,1]},P=(x,y)=>{const t=(y-.97)/.66;return [x,y,lerp(.905,.64,t)-.03*pow(x/.52,2)+.02]}
 g.grid([.975,1.2,1.42,1.63].map(y=>Array.from({length:9},(_,i)=>P((i/4-1)*.515,y))),pane)
 return {body,glass:packParts([[g]])}
}
const made={}
export function shape(i,level,part='whole'){
 const a=i===TUK?(made[level]??=threeWheeler(level))[part==='glass'?'glass':'body']:carArrays(SHAPES[i],level,part);if(!a)return null
 const {position,normal,tint,finish,uv}=a,n=position.length/3,axle=new Float32Array(n);let index=a.index
 if(i!==TUK){
  // Local drivers, and no folded New York bicycle rack on the bus.
  const from=packed(0xa9785a),to=packed(0x6b4630)
  for(let k=0;k<n*4;k+=4)if(abs(tint[k]-from[0])<2&&abs(tint[k+1]-from[1])<2&&abs(tint[k+2]-from[2])<2)for(let c=0;c<3;c++)tint[k+c]=to[c]
  if(i===4)index=index.filter((_,k)=>{const v=a.index[k-k%3];return !(position[v*3+2]>5.84&&position[v*3+1]<1.5&&finish[v*4+1]>250&&abs(finish[v*4]-89)<2)})
 }
 for(let k=0;k<n;k++){axle[k]=sign(normal[k*4+3]);normal[k*4+3]=0;position[k*3]*=-1;normal[k*4]*=-1}
 for(let k=0;k<index.length;k+=3){const b=index[k+1];index[k+1]=index[k+2];index[k+2]=b}
 return {position,normal,tint,finish,uv,axle,index}
}
