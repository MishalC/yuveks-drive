// The vehicles as the pictures of the selection screen show them: the player's own shapes, cut finer, with nobody in them and with more
// detail where that view needs it. Nothing here is used by the game. Names and measures are as in vehicle-data.js and ny/car-body.js.
import {finer,threeWheeler,motorbike,skin,smooth,pair,four,pack} from './vehicle-data.js'
import {modelCar,BODY_SPECS} from '../ny/car-models.js'
import {onEnd} from '../ny/car-body.js'
import {Builder,stuff,GLOW,lerp,clamp} from '../ny/modelling.js'
const {sin,cos,abs,min,max,pow,PI,hypot,round,floor}=Math,ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const PAINT=stuff(0xffffff,.1,{paint:1,metal:.004}),BLACK=stuff(0x070809,.07,{metal:.004}),PLASTIC=stuff(0x17181a,.55),RUBBER=stuff(0x0e0e0f,.72),DARK=stuff(0x0b0b0c,.8),CHROME=stuff(0xd4d8dc,.1,{metal:1}),SATIN=stuff(0xa4a8ad,.3,{metal:1}),GUN=stuff(0x3a3d42,.28,{metal:1}),STEEL=stuff(0x8a8d90,.34,{metal:1}),CAST=stuff(0x5d5f63,.45,{metal:1}),BULB=stuff(0xf2f5f8,.1,{metal:.004,glow:GLOW.HEAD}),CUP=stuff(0xe2e5e8,.06,{metal:1})
const CLEAR={tint:[0,0,0,0],finish:[.03,0,0,1]},tinted=(r,g,b)=>({tint:[r,g,b,0],finish:[.03,0,0,1]}),AMBER=tinted(.95,.32,.03)

// Rounder rounds: while `job` runs, every tube, turned part and rounded box is made of more pieces, and rings of few points are filled in.
// With `soft`, open sheets of few points too: fine for cloth and moulded panels, wrong for pressed edges.
function rounder(job,soft){
 const P=Builder.prototype,{tube,lathe,box,grid}=P;let plain=0
 const bend=(p,t)=>p[1].map((v,c)=>.5*(2*v+(p[2][c]-p[0][c])*t+(2*p[0][c]-5*v+4*p[2][c]-p[3][c])*t*t+(3*v-p[0][c]-3*p[2][c]+p[3][c])*t*t*t))
 const ring=(row,k)=>Array.from({length:row.length*k},(_,i)=>{const a=floor(i/k),n=row.length;return bend([-1,0,1,2].map(e=>row[(a+e+n)%n]),i%k/k)}),line=(row,k)=>Array.from({length:(row.length-1)*k+1},(_,i)=>{const a=min(floor(i/k),row.length-2);return bend([-1,0,1,2].map(e=>row[clamp(a+e,0,row.length-1)]),i/k-a)})
 const made=f=>function(...a){plain++;try{return f.apply(this,a)}finally{plain--}},rows=(g,k)=>{const t=g[0].map((_,i)=>line(g.map(r=>r[i]),k));return t[0].map((_,j)=>t.map(c=>c[j]))}
 P.tube=made(function(p,r,s,m,o){return tube.call(this,p,r,s===4?4:max(s,20),m,o)})
 P.lathe=made(function(p,s,m,o){return lathe.call(this,p,max(s,96),m,o)})
 P.box=made(function(c,h,m,r=0,s=1){return box.call(this,c,h,m,r,r?max(s,6):s)})
 P.grid=function(g,m,o={}){
  if(!plain&&!o.flat&&!o.closeV&&!o.uv&&typeof m!=='function'){const n=g[0].length,k=Math.ceil(72/n);if(o.closeU){if(n>7&&k>1)g=g.map(r=>ring(r,k))}else if(soft&&n>4&&k>1)g=g.map(r=>line(r,k));if(soft&&g.length>4&&g.length<60)g=rows(g,Math.ceil(60/g.length))}
  return grid.call(this,g,m,o)}
 try{return job()}finally{Object.assign(P,{tube,lathe,box,grid})}
}
// Takes out the triangles that `test` picks by what they are made of and where their middle is.
function drop(b,test){
 const keep=[],{index:I,position:P,tint:T,finish:F}=b;for(let i=0;i<I.length;i+=3){const a=I[i],c=[0,1,2].map(e=>(P[a*3+e]+P[I[i+1]*3+e]+P[I[i+2]*3+e])/3);if(!test({tint:T.slice(a*4,a*4+4),finish:F.slice(a*4,a*4+4),lamp:round(F[a*4+2]*15)},...c))keep.push(a,I[i+1],I[i+2])}
 b.index=keep
}
const same=(m,s)=>m.tint.every((v,i)=>abs(v-s.tint[i])<.002)&&abs(m.finish[0]-s.finish[0])<.01

// ---------------------------------------------------------------- wheels, face towards +x
// A tyre with its tread cut into blocks. `cut` is how many blocks go round.
function tyre(w,R,rim,h,{cut=62,groove=.0045,deep=.008,wall=1.03,bulge=.006}={}){
 const t=R-rim,side=e=>smooth([[rim-.008,h*.78],[rim+.004,h*.9],[rim+.014,h*.945],[rim+t*.24,h*.985],[rim+t*.5,h*wall],[rim+t*.74,h*1.005],[R-.02,h*.945],[R-.0085,h*.875]],5).map(([r,x])=>[r,x*e])
 const n=cut*8,ring=f=>Array.from({length:n},(_,i)=>{const a=i/n*PI*2,[r,x]=f(a);return [x,sin(a)*r,cos(a)*r]})
 const face=side(1).map(([r,x],j)=>ring(a=>[r,x+(j>26&&j<34&&(a*cut/PI%2)<.5?-.0025:0)])),back=side(-1).reverse().map(p=>ring(()=>p)),tread=Array.from({length:45},(_,j)=>{const u=1-j/22,x=u*h*.86;return ring(a=>{
  const row=[-.46,-.16,.16,.46].reduce((d,g)=>max(d,1-ease(groove*.6,groove*1.3,abs(x-g*h))),0),edge=abs(u)>.56,k=(a*cut/PI/2+(edge?.0:.5)+u*(edge?.35:1.1)+9)%1,sipe=(k<(edge?.2:.13)?1:0)*(edge?1:.75)
  return [R-.004*pow(abs(u),4)-deep*max(row,sipe*.9),x]})})
 w.grid([...face,...tread,...back],RUBBER,{closeU:true})
}
// A cast wheel with five split spokes, the disc and caliper behind it.
function alloy(R,{rim,width}){
 const w=new Builder(),h=width/2,face=h*.84,n=96;tyre(w,R,rim,h)
 w.lathe([[rim+.005,face-.006],[rim+.005,face+.004],[rim-.002,face+.0075],[rim-.009,face+.004]],n,CHROME);w.lathe([[rim-.009,face+.004],[rim-.014,face-.008],[rim-.02,face-.03],[rim-.034,-h*.5],[rim-.03,-h*.9]],n,SATIN);w.lathe([[0,-.045],[rim,-.045]],n,DARK)
 disc(w,rim*.8,.0,rim*.34);caliper(w,rim*.66,.004,2.5)
 const at=(r,g,s,x)=>[x,sin(g)*r+cos(g)*s,cos(g)*r-sin(g)*s]
 for(let i=0;i<5;i++){const a=i/5*PI*2+PI/2;for(const e of [1,-1]){const rows=[];for(let k=0;k<=16;k++){const t=k/16,r=lerp(.04,rim-.008,t),g=a+e*lerp(.16,.235,t)*ease(0,.35,t)+e*(1-ease(0,.35,t))*.1,wide=lerp(.0155,.0115,t)*(1+.9*pow(t,9)),x=face-.034*pow(1-t,1.6)-.004-.02*pow(t,10),deep=lerp(.034,.022,t);rows.push([[-1,-deep],[-1,-.005],[-.86,-.0008],[-.5,.0006],[.5,-.0006],[.86,-.0016],[1,-.006],[1,-deep]].map(([s,d])=>at(r,g,s*wide*e,x+d)))}w.grid(rows,SATIN)}
  // The dark web between the two halves of a spoke.
  w.grid(Array.from({length:9},(_,k)=>{const t=k/8,r=lerp(.05,rim-.012,t);return [-1,-.5,0,.5,1].map(s=>at(r,a+s*.2*ease(0,.4,t),0,face-.034*pow(1-t,1.6)-.016-.004*(1-s*s)))}),GUN)}
 w.lathe([[.066,face-.06],[.064,face-.038],[.056,face-.033],[.034,face-.031],[.033,face-.027],[.03,face-.0255],[0,face-.0245]],n,SATIN);w.lathe([[.028,face-.0252],[.0265,face-.0243],[0,face-.0235]],48,BLACK)
 for(let i=0;i<5;i++){const a=(i+.5)/5*PI*2+PI/2;w.lathe([[.0085,face-.05],[.0085,face-.034],[.0065,face-.0325],[0,face-.032]],24,CHROME,{at:[0,sin(a)*.0475,cos(a)*.0475]})}
 return w
}
function disc(w,R,x,hat,holes=0){
 w.lathe([[hat,x+.004],[R,x+.004],[R,x-.001]],96,STEEL);w.lathe([[R,x-.005],[R,x-.011],[hat,x-.011]],96,STEEL);w.lathe([[hat+.001,x+.004],[hat,x+.016],[hat*.9,x+.02],[.02,x+.02]],96,CAST)
 for(const k of [.52,.68,.84])w.lathe([[lerp(hat,R,k),x+.0042],[lerp(hat,R,k)+.0008,x+.0044],[lerp(hat,R,k)+.0016,x+.0042]],96,CAST)
 for(let i=0;i<holes;i++){const a=i/holes*PI*2,r=lerp(hat,R,i%3*.28+.22);w.lathe([[.0036,x+.0046],[0,x+.0046]],16,DARK,{at:[0,sin(a)*r,cos(a)*r]})}
}
function caliper(w,r,x,a,m=CAST,k=1){const o=w.mark();w.box([x+.002,0,r],[.034*k,.062*k,.03*k],m,.012*k,5);w.box([x+.036*k,0,r],[.006*k,.04*k,.02*k],m,.005*k,4);w.move(o,([p,y,z],[q,v,u])=>[[p,y*cos(a)+z*sin(a),z*cos(a)-y*sin(a)],[q,v*cos(a)+u*sin(a),u*cos(a)-v*sin(a)]])}
// A small steel wheel behind a silver cap with slots round its edge.
function capped(R,{rim,width},{slots=14,cap=stuff(0xb4b8bd,.3,{metal:.85})}={}){
 const w=new Builder(),h=width/2,face=h*.84,n=96;tyre(w,R,rim,h,{cut:54,groove:.0038,deep:.0065});w.lathe([[rim+.005,face-.008],[rim+.005,face+.001],[rim-.003,face+.004],[rim-.008,face],[rim-.014,face-.03],[rim-.03,-h*.8]],n,GUN);w.lathe([[0,-.04],[rim,-.04]],n,DARK);disc(w,rim*.8,-.01,rim*.36)
 const r1=rim-.009,N=slots*20,rows=Array.from({length:40},(_,j)=>j/39).map(t=>Array.from({length:N},(_,i)=>{const a=i/N*PI*2,r=r1*t,k=abs((a*slots/PI/2+t*.35)%1-.5)*2,slot=(1-ease(.34,.5,k))*ease(.6,.66,t)*(1-ease(.86,.91,t));return [face+.009-.02*pow(t,5)+.006*ease(.24,.2,t)-.005*ease(.24,.3,t)*ease(.58,.4,t)-.02*slot,sin(a)*r,cos(a)*r,slot]}))
 w.grid(rows.map(r=>r.map(p=>p.slice(0,3))),(p,j,i)=>rows[j][i][3]>.55?DARK:cap,{closeU:true})
 w.lathe([[.026,face+.0125],[.0245,face+.0165],[0,face+.0175]],48,cap);for(let i=0;i<4;i++){const a=i/4*PI*2+.5;w.lathe([[.0075,face+.004],[.007,face+.0115],[0,face+.0122]],24,CHROME,{at:[0,sin(a)*.045,cos(a)*.045]})}
 return w
}

// ---------------------------------------------------------------- the two cars
const STILL={nu:60,nv:110,bend:.05,least:.008,rounds:5,cut:.035}
// What the face of each car has in the picture on top of the game's: an open mouth for the grille made below.
const FACE={suv:f=>({...f,grille:{...f.grille,solid:true}}),hatch:f=>({...f,lamp:{...f.lamp,projectors:[]},grille:{...f.grille,solid:true},intake:{outline:[[0,.645],[.26,.635],[.285,.69],[0,.7]],round:.02}})}
function car(kind){
 const s=BODY_SPECS[kind],mine=kind+'Still',own=BODY_SPECS[mine]={...s,name:mine,skin:mine,front:FACE[kind](s.front)},suv=kind==='suv',c=s.cabin
 const {body:b,glass:g,f}=finer(mine,0,()=>modelCar(mine,0,{driver:false}),STILL)
 // Sun visors: folded up, they would stand through a roof this low.
 const LINING=stuff(0x5d5a55,.95),vz=c.roofFront-.02,vy=f.roofY(vz)-.06;drop(b,(m,x,y,z)=>same(m,LINING)&&abs(abs(x)-.37)<.201&&abs(z-vz)<.078&&abs(y-vy)<.0205)
 // What is behind the panels stays behind them: a corner of the bulkhead would show through the wing.
 for(let i=0;i<b.position.length/3;i++)if(b.tint[i*4+3]===0&&[[.00498,1],[.01675,.7]].some(([r,rough])=>abs(b.tint[i*4]-r)<.0006&&abs(b.finish[i*4]-rough)<.01)){const [y,z]=[b.position[i*3+1],b.position[i*3+2]];for(let n=0;n<30&&y>.5&&f(abs(b.position[i*3]),y,z)>-.02&&f(0,y,z)<-.02;n++)b.position[i*3]*=.985}
 const on=(x,y,out=0)=>{let a=s.zFront-.9,e=s.zFront+.2;for(let i=0;i<26;i++){const z=(a+e)/2;if(f(abs(x),y,z)<0)a=z;else e=z}return [x,y,a+out]}
 // Slats across the mouth, bowed with the face, and a plain round badge like the one on the tail.
 const slats=(y0,y1,wide,n,thick,back,m,edge)=>{for(let i=0;i<n;i++){const y=lerp(y0,y1,(i+.5)/n),W=wide(y);b.tube(Array.from({length:33},(_,k)=>on(lerp(-W,W,k/32),y,-back)),[.006,thick],12,m,{up:[0,1,0]});if(edge)b.tube(Array.from({length:33},(_,k)=>on(lerp(-W,W,k/32),y+thick*.55,-back+.0055)),.0016,8,edge)}}
 const badge=(y,r,out=.004)=>{const at=on(0,y,out);b.lathe([[0,.006],[r*.7,.005],[r*.76,0]],72,BLACK,{at,axis:'z'});b.lathe([[r*.74,.002],[r*.8,.009],[r*.9,.0105],[r*.98,.006],[r,-.012]],72,CHROME,{at,axis:'z'})}
 const lamps=s.front.lamp,place=(t,v,sink)=>{const u=lerp(lamps.inner[0],min(lamps.outer[0],1.05),t),y=lerp(lerp(lamps.inner[1],lamps.outer[1],t),lerp(lamps.inner[2],lamps.outer[2],t),v),[x,,z]=onEnd(s,f,1,u,y);return [x,y,z-sink]}
 const cup=(at,r,deep,bulb=true)=>{b.lathe(Array.from({length:12},(_,i)=>{const t=i/11;return [r*Math.sqrt(t)+.0005,-deep*(1-t)]}),72,CUP,{at,axis:'z'});b.lathe([[r,0],[r*1.07,.003],[r*1.1,-.004],[r*1.1,-deep]],72,GUN,{at,axis:'z'});if(bulb)b.lathe([[0,-deep*.1],[r*.1,-deep*.16],[r*.13,-deep*.9]],24,BULB,{at,axis:'z'})}
 if(suv){
  slats(.64,.89,y=>y<.705?lerp(.5,.562,(y-.625)/.08):lerp(.562,.415,(y-.705)/.2),7,.0062,.026,BLACK,SATIN);badge(.845,.046,-.008)
  // Dark housings in the lamps, with the lenses already there.
  for(let i=0;i<b.tint.length/4;i++)if(b.position[i*3+2]>s.zFront-.75&&abs(b.finish[i*4]-.18)<.004&&abs(b.finish[i*4+1]-1)<.01&&b.position[i*3+1]>.45)[b.tint[i*4],b.tint[i*4+1],b.tint[i*4+2]]=[.06,.063,.07]
  // Round fog lamps in their pockets.
  pair(e=>{const [x,,z]=onEnd(s,f,1,.725,.545);cup([e*x,.545,z-.006],.031,.024)})
  // A fin for the radio at the back of the roof.
  const z=-1.62,y=f.roofY(z)-.004;skin(b,[[0,y,z+.12,.004,.002],[0,y+.01,z+.07,.02,.012],[0,y+.026,z,.026,.026],[0,y+.036,z-.055,.02,.036],[0,y+.034,z-.085,.006,.03]],PAINT,{seg:40,n:6,up:[0,1,0],square:2.3,caps:true})
 }else{
  slats(.345,.465,()=>.385,4,.0055,.022,PLASTIC);slats(.655,.69,()=>.262,2,.0035,.02,BLACK);badge(.672,.036,.002)
  pair(e=>{for(const [t,r] of [[.36,.047],[.66,.036]]){const [x,y,z]=place(t,.5,.03);cup([e*x,y,z],r,.032)}})
  // A short aerial at the front edge of the roof.
  const z=c.roofFront-.06,y=f.roofY(z)-.006;b.lathe([[0,.012],[.012,.009],[.015,0]],32,PLASTIC,{at:[-.44,y-.012,z],axis:'y'});b.tube([[-.44,y-.006,z],[-.44,y+.09,z-.075],[-.44,y+.19,z-.16]],q=>.0034-.0014*q,12,PLASTIC)
 }
 const wheel=suv?alloy(s.wheelRadius,s.wheel):capped(s.wheelRadius,s.wheel)
 return [{data:pack([[b],...four(wheel,s)])},{data:pack([[g]]),glass:true}]
}

// ---------------------------------------------------------------- the three-wheeler and the motorbike
// A deep lamp: a mirror bowl cut into facets, a bulb, and clear glass over it that goes on `g`.
function lamp(b,g,at,r,deep,dome){
 const N=240;b.grid(Array.from({length:14},(_,i)=>{const t=i/13;return Array.from({length:N},(_,k)=>{const a=k/N*PI*2,q=(r*Math.sqrt(t)+.0004)*(1-.035*abs(sin(a*9))*t);return [at[0]+cos(a)*q,at[1]+sin(a)*q,at[2]-deep*(1-t)]})}),CUP,{closeU:true})
 b.lathe([[r*.95,-.0015],[r*1.06,.001]],96,CHROME,{at,axis:'z'}) // the rim, over the bowl's uneven edge
 b.lathe([[0,-deep*.25],[r*.1,-deep*.3],[r*.13,-deep*.5],[r*.13,-deep*.98]],24,BULB,{at,axis:'z'});b.lathe([[r*.22,-deep*.2],[r*.2,-deep*.12],[0,-deep*.1]],32,CHROME,{at,axis:'z'})
 g.lathe(Array.from({length:10},(_,i)=>{const t=i/9;return [r*1.03*sin(t*PI/2),dome*cos(t*PI/2)]}),96,CLEAR,{at,axis:'z'})
}
const headlamp=m=>m.lamp===GLOW.HEAD,where=(b,test)=>{const lo=[9,9,9],hi=[-9,-9,-9];drop(b,(m,x,y,z)=>{if(test(m,x,y,z))[x,y,z].forEach((v,i)=>{lo[i]=min(lo[i],v);hi[i]=max(hi[i],v)});return false});return lo.map((v,i)=>(v+hi[i])/2)}
// A plain pressed steel wheel with round holes, nuts and a cap on the hub.
function steelie(R,{rim,width}){
 const w=new Builder(),h=width/2,face=h*.5,WHITE=stuff(0xb9bcc0,.34,{metal:.8});tyre(w,R,rim,h,{cut:40,groove:.0035,deep:.007,wall:1.06})
 w.lathe([[rim+.005,h*.8],[rim+.004,h*.93],[rim-.002,h*.96],[rim-.006,h*.86],[rim-.011,h*.4],[rim-.014,face-.012]],96,WHITE);w.lathe([[0,-.03],[rim,-.03]],96,DARK)
 const N=240,M=30,rows=Array.from({length:M},(_,j)=>{const t=j/(M-1),r=(rim-.014)*t;return Array.from({length:N},(_,i)=>{const a=i/N*PI*2,g=((a/PI*4+1)%1-.5)*PI/4,q=hypot(r*cos(g)-rim*.66,r*sin(g)),hole=1-ease(.0095,.0125,q);return [face+.014*ease(.55,.4,t)-.012*ease(.75,1,t)-.022*hole,sin(a)*r,cos(a)*r,hole]})})
 w.grid(rows.map(r=>r.map(p=>p.slice(0,3))),(p,j,i)=>rows[j][i][3]>.6?DARK:WHITE,{closeU:true})
 w.lathe([[.021,face+.008],[.021,face+.026],[.017,face+.031],[0,face+.033]],48,CHROME);for(let i=0;i<4;i++){const a=i/4*PI*2+.4;w.lathe([[.0055,face+.01],[.0055,face+.02],[0,face+.021]],6,CHROME,{at:[0,sin(a)*.035,cos(a)*.035]})}
 return w
}
function tuk(){
 const {body:b,glass:g}=threeWheeler(0,false)
 for(const e of [1,-1]){const at=where(b,(m,x)=>headlamp(m)&&x*e>0);at[2]-=.008;lamp(b,g,at,.074,.05,.02)}
 drop(b,headlamp)
 // The hood is closed where its side meets the roof: strips that follow the roof's own edge.
 const {position:Q,index:J}=b,over=(x,z)=>{let y=1.5;for(let i=0;i<J.length;i+=3){if(abs(b.finish[J[i]*4]-.78)>.01)continue;const [A,B,C]=[0,1,2].map(e=>J[i+e]*3),D=(Q[B]-Q[A])*(Q[C+2]-Q[A+2])-(Q[C]-Q[A])*(Q[B+2]-Q[A+2]),u=((x-Q[A])*(Q[C+2]-Q[A+2])-(Q[C]-Q[A])*(z-Q[A+2]))/D,w=((Q[B]-Q[A])*(z-Q[A+2])-(x-Q[A])*(Q[B+2]-Q[A+2]))/D;if(u>-1e-6&&w>-1e-6&&u+w<1.00001)y=max(y,Q[A+1]+(Q[B+1]-Q[A+1])*u+(Q[C+1]-Q[A+1])*w)}return y}
 const edge=Array.from({length:13},(_,j)=>{const z=lerp(-.46,-1.17,j/12);return [...[.56,.59,.615,.635].map(x=>[x,over(x,z)-.004,z]),[.648,over(.635,z)-.025,z],[.648,over(.635,z)-.17,z]]})
 pair(e=>{for(const [m,o,flip] of [[stuff(0x16171a,.78),0,e<0],[stuff(0x1f2023,.75),.012,e>0]])b.grid(edge.map(r=>r.map(([x,y,z])=>[e*(x-o),y-o,z])),m,{flip})})
 // The posts end under the hood.
 const {position:P0,finish:F0,tint:T0}=b;for(let i=0;i<P0.length/3;i++)if(P0[i*3+1]>1.6&&abs(F0[i*4]-.07)<.01&&T0[i*4]<.003&&abs(P0[i*3])>.5)P0[i*3+1]-=P0[i*3+2]<0?.04:.014
 // Wiper.
 const P=(x,y,o)=>{const t=(y-.97)/.66;return [x,y,lerp(.905,.64,t)-.03*pow(x/.52,2)+.02+o]};b.tube([P(.16,.985,.02),P(.02,1.12,.026),P(-.08,1.215,.02)],.005,12,PLASTIC);b.tube([P(.1,1.06,.006),P(-.08,1.215,.006),P(-.25,1.365,.006)],[.003,.009],8,RUBBER);b.lathe([[0,.03],[.016,.028],[.018,0]],32,PLASTIC,{at:P(.16,.98,-.008),axis:'z'})
 const w=steelie(.205,{rim:.115,width:.1});return [{data:pack([[b],[w,{y:.205,z:.98,wheel:1}],[w,{turned:true,y:.205,z:.98,wheel:1}],[w,{x:.56,y:.205,z:-.98,wheel:-1}],[w,{turned:true,x:-.56,y:.205,z:-.98,wheel:-1}]])},{data:pack([[g]]),glass:true}]
}
// A cast motorbike wheel, face towards +x: a disc with holes on the front one, chain wheel and drum on the back one.
function cast(R,h,front){
 const w=new Builder(),rim=R-.068,cut=46,n=cut*10,SPOKE=stuff(0x1b1c1f,.3,{metal:.3})
 w.grid(Array.from({length:61},(_,j)=>{const a=j/60*PI,u=j/30-1,r=R-.052+sin(a)*.052,x=cos(a)*h*(1+.12*sin(a*2)**2);return Array.from({length:n},(_,i)=>{const g=i/n*PI*2,k=(g*cut/PI/2+abs(u)*1.5)%1,d=abs(u)>.16&&abs(u)<.74&&k<.2?.0045:abs(u)<.035?.003:0;return [x,sin(g)*(r-d),cos(g)*(r-d)]})}),RUBBER,{closeU:true})
 pair(e=>w.lathe([[R-.05,h*e],[rim+.002,h*.92*e],[rim-.006,h*.9*e],[rim-.012,h*.72*e],[rim-.02,h*.34*e],[rim-.021,0]],96,SPOKE,{flip:e<0}))
 for(let i=0;i<5;i++)for(const q of [-.15,.15]){const a=i/5*PI*2,c=a+q,p=(r,g,x)=>[x,sin(g)*r,cos(g)*r];w.tube([p(.03,a,0),p(rim*.35,lerp(a,c,.25),.004),p(rim*.7,lerp(a,c,.75),.003),p(rim-.014,c,0)],t=>[.009-.002*t,.0135-.003*t][0],20,SPOKE,{caps:false})}
 w.lathe([[0,h+.012],[.014,h+.011],[.016,h+.004],[.03,h+.002],[.036,.034],[.04,-.034],[.03,-h],[0,-h-.006]],64,CAST)
 if(front)disc(w,.128,.05,.05,36);else{w.lathe([[.05,.052],[.078,.05],[.0795,.047],[.0795,.043],[.05,.043]],96,STEEL);w.lathe([[.03,-.05],[.07,-.048],[.076,-.03]],96,CAST,{flip:true})}
 return w
}
function bike(){
 const {body:b}=motorbike(0),g=new Builder(),at=[0,.872,.606];drop(b,headlamp);lamp(b,g,at,.07,.05,.024);b.lathe([[.072,-.004],[.0745,.008],[.08,.009],[.083,.001],[.082,-.02]],96,CHROME,{at,axis:'z'})
 // Brake, its hose, and the cables that run from the handlebar.
 b.box([-.07,.372,.588],[.021,.036,.024],stuff(0xb98d2c,.35,{metal:.9}),.011,6);b.box([-.086,.35,.61],[.008,.05,.012],PLASTIC,.005,4)
 b.tube(smooth([[-.2,1.05,.385],[-.13,1.04,.5],[-.09,.93,.545],[-.108,.7,.56],[-.112,.5,.59],[-.08,.41,.59]],8),.0042,12,RUBBER)
 b.tube(smooth([[.2,1.05,.385],[.12,1.045,.51],[.03,.96,.56],[-.05,.86,.5],[-.09,.76,.34]],8),.0038,12,RUBBER);b.tube(smooth([[-.18,1.055,.38],[-.07,1.05,.5],[.04,.95,.55],[.08,.84,.45]],8),.0038,12,RUBBER)
 b.box([-.2,1.06,.39],[.024,.014,.018],PLASTIC,.006,4);b.box([.2,1.06,.39],[.024,.014,.018],PLASTIC,.006,4);b.lathe([[.016,-.014],[.0175,0],[.0175,.03],[0,.032]],32,PLASTIC,{at:[.2,1.085,.4],axis:'y'})
 // What the rear springs hang from.
 pair(e=>{b.box([e*.112,.768,-.418],[.017,.021,.021],PLASTIC,.008,5);b.tube([[e*.05,.79,-.41],[e*.134,.768,-.418]],.011,12,CHROME)})
 // Chain on its two wheels under a guard, and the covers on the engine with their bolts.
 pair(e=>b.tube([[-.0475,.385+e*.034,-.12],[-.0475,.3+.0795*e+(e>0?.004:0),-.66]],[.0035,.0055],8,GUN));b.tube(smooth([[-.066,.43,-.2],[-.066,.44,-.45],[-.066,.41,-.62],[-.066,.37,-.72]],8),[.003,.016],16,BLACK)
 const engine=[0,.4,.02],cover=(rows,m,at=engine,seg=96)=>b.lathe(rows,seg,m,{at,flip:true});cover([[0,-.16],[.05,-.159],[.061,-.155],[.066,-.15],[.07,-.138],[.071,-.12]],CAST);cover([[.024,-.158],[.025,-.163],[.0275,-.164],[.03,-.158]],CHROME);cover([[0,-.1625],[.018,-.162],[.021,-.157]],BLACK)
 for(let i=0;i<7;i++){const a=i/7*PI*2+.2;cover([[0,-.1625],[.0045,-.162],[.0052,-.15]],CHROME,[0,.4+sin(a)*.0535,.02+cos(a)*.0535],16)}
 b.lathe([[0,-.13],[.034,-.129],[.042,-.12],[.044,-.1]],96,CAST,{at:[0,.385,-.125],flip:true});for(let i=0;i<4;i++){const a=i/4*PI*2+.5;cover([[0,-.1315],[.004,-.131],[.0046,-.122]],CHROME,[0,.385+sin(a)*.029,-.125+cos(a)*.029],16)}
 const front=cast(.3,.05,true),back=cast(.3,.055,false),out=[{data:pack([[b],[front,{turned:true,y:.3,z:.66,wheel:1}],[back,{turned:true,y:.3,z:-.66,wheel:-1}]])},{data:pack([[g]]),glass:true}]
 // On its stand, as it leans beside the road in the game.
 for(const {data:a} of out)for(const [v,n] of [[a.position,3],[a.normal,4]])for(let k=0;k<v.length;k+=n){const x=v[k],y=v[k+1];v[k]=x*.985+y*.17;v[k+1]=y*.985-x*.17}
 return out
}
export const picture=sel=>rounder([()=>car('suv'),()=>car('hatch'),bike,tuk][sel],sel>1)
