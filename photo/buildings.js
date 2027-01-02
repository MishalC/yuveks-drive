// Buildings for the whole map, made from the map outline alone.
// Each outline gets a kind, a height and colours from its place, its size, the road it faces and its map number, so it looks the
// same on every visit. Walls and roofs of a cell are one mesh. Parts that stand proud of a wall come from one shared set of boxes
// around the car. Work is spread over frames: build() only notes the outlines, update() does a slice of it each frame.
import * as T from 'three'
import {createFacades,dice} from './facade.js'
const {hypot,sin,cos,abs,min,max,floor,round,ceil,atan2,PI}=Math

// Packed colours. The shader squares them, which is close enough to sRGB.
const hex=h=>{const v=parseInt(h.slice(1),16);return v>>16|(v>>8&255)<<8|(v&255)<<16},list=s=>s.split(' ').map(c=>hex('#'+c))
const PAINT={
 shop:list('d9c596 c9b184 e2d6bd d8b58a b7c6bd a9bfc4 e0cfae cf9f7e c8cdb0 e4dccb d6a98c b9c4d0 dfd2a2 cabfae'),
 bright:list('d9b45f 86b0a8 cf8a62 9fb77c d48f8a 7fa3bd e0c46d b8a0b8 c7744f'),
 house:list('e6dfcd ece7da e3d6b6 dccdaf e8d9c4 d9d9cc d6c6a8 e0d0b4 cfd6c6 dfc7ae e9e3d3 d3cbb9 e5cfa4 c9d2d2'),
 pale:list('e9e5da e2ddd0 eeeae0 dcd8cc e5dcc6 d9d6cd'),stone:list('d8cdb6 cfc4ae e1d9c6 c8bda6 d5cbb9'),
 brick:list('9a5440 a25c46'),bare:list('a5a096 aba69b 9b968c b0aa9d'),
 trim:list('f0ebdf e8e1d0 b9a68a 8d5d45 7f8b8c a98c6a 6d7a70 efe9dc f1ede2'),
 clay:list('a65c41 9a5138 b06a4a 8c4b37 a8644a'),tin:list('9ba3a4 8f9899 7d8b86 5f7d6e 6c87a0 96564a a9a59a 848a8a'),fibre:list('a7a59c 9c9a92 b0aea4'),
 glass:list('9fb4bd 8fa9a8 a7b2b8 8b9fb0 b0b8b4'),tank:list('25282b 1f2224 2d5f94 2b2e31'),gate:list('3a4a4c 6b3f2c 2f3b46 7a7f7e 40503f 54504a')
}
const WALL={none:0,window:1,balcony:2,loggia:3,strip:4,curtain:5,arch:6,corridor:7},GROUND={same:0,shops:1,lobby:2,house:3,open:4,shutters:5,arcade:6}
const SKIN={clay:16,tin:17,fibre:18,deck:19,plain:20,fence:21,gate:22,tank:23,cement:24},MARK={grille:4,surround:8,sparse:16,ledge:32,patch:64,dado:128}
const BOX={plaster:0,cooler:1,bars:2,sign:3,awning:4,metal:5,glass:6,crate:7,tin:8,blade:9}

// What kind of place this is. Positions follow the map: x east and z south of 79.854 E, 6.89 N.
function zone(x,z,shore){
 const sea=x-shore
 if(z<-4250&&z>-5500&&x<-560)return 'fort'
 if(z<-4560&&z>-6100&&x>=-560&&x<1100)return 'pettah'
 if(hypot(x-1450,z+1750)<1250)return 'garden'
 if(z>-4300&&z<5300&&sea<620)return 'coast'
 if(z>-5200&&z<2600&&x<4200)return 'inner'
 return 'suburb'
}

// ---- One shared set of arrays collects a cell, then is cut to length.
const CAP=120000,pos=new Float32Array(CAP*3),span=new Float32Array(CAP*4),turnOf=new Uint32Array(CAP),pack=new Uint32Array(CAP*5)
const order=(A=>{for(let i=0,v=0;i<A.length;i+=6,v+=4){A[i]=v;A[i+1]=v+1;A[i+2]=v+2;A[i+3]=v;A[i+4]=v+2;A[i+5]=v+3}return A})(new Uint32Array(CAP/4*6)),order16=new Uint16Array(order.subarray(0,16384*6))
let n=0,sNormal=0,sGrid=0,sOpen=0,sLook=0,sTint=0,sTrim=0
const bytes=(a,b,c,d)=>(a&255|(b&255)<<8|(c&255)<<16|(d&255)<<24)>>>0,near5=v=>min(255,max(0,round(v*20))),facing=(x,y,z)=>{sNormal=bytes(round(x*127),round(y*127),round(z*127),0)}
function put(x,y,z,a,b,c,d){
 const p=n*3,q=n*4,k=n*5;pos[p]=x;pos[p+1]=y;pos[p+2]=z;span[q]=a;span[q+1]=b;span[q+2]=c;span[q+3]=d
 turnOf[n]=sNormal;pack[k]=sGrid;pack[k+1]=sOpen;pack[k+2]=sLook;pack[k+3]=sTint;pack[k+4]=sTrim;n++
}
// Plain surface. Corners run anticlockwise seen from the front. a to b is the lower edge.
function plane(kind,tint,seed,age,ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz){
 let ux=bx-ax,uy=by-ay,uz=bz-az,vx=dx-ax,vy=dy-ay,vz=dz-az,l=hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l
 if(hypot(vx,vy,vz)<.01){vx=cx-ax;vy=cy-ay;vz=cz-az}
 let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,m=hypot(nx,ny,nz)||1;nx/=m;ny/=m;nz/=m
 const wx=ny*uz-nz*uy,wy=nz*ux-nx*uz,wz=nx*uy-ny*ux,S=(x,y,z)=>(x-ax)*ux+(y-ay)*uy+(z-az)*uz,R=(x,y,z)=>(x-ax)*wx+(y-ay)*wy+(z-az)*wz,t=max(R(cx,cy,cz),R(dx,dy,dz))
 facing(nx,ny,nz);sGrid=bytes(0,0,kind,0);sOpen=0;sLook=bytes(seed,0,age,0);sTint=tint;sTrim=0
 put(ax,ay,az,0,0,l,t);put(bx,by,bz,l,0,l,t);put(cx,cy,cz,S(cx,cy,cz),R(cx,cy,cz),l,t);put(dx,dy,dz,S(dx,dy,dz),R(dx,dy,dz),l,t)
}
// An upright box without a base. ux,uz runs along its length w, and its depth d is centred on x,z.
function crate(kind,tint,seed,age,x,z,ux,uz,w,d,y,Y,under){
 const a=ux*w/2,b=uz*w/2,c=-uz*d/2,e=ux*d/2,A=[x-a+c,z-b+e],B=[x+a+c,z+b+e],C=[x+a-c,z+b-e],D=[x-a-c,z-b-e]
 for(const [p,q] of [[A,B],[B,C],[C,D],[D,A]])plane(kind,tint,seed,age,p[0],y,p[1],q[0],y,q[1],q[0],Y,q[1],p[0],Y,p[1])
 plane(kind,tint,seed,age,A[0],Y,A[1],B[0],Y,B[1],C[0],Y,C[1],D[0],Y,D[1]);if(under)plane(kind,tint,seed,age,D[0],y,D[1],C[0],y,C[1],B[0],y,B[1],A[0],y,A[1])
}

export function createBuildings({s,cam,surf,street,near,shore}){
 const {wall,fit,shade,uniforms}=createFacades(surf)
 const homes=new Map(),buckets=new Map(),claims=new Map(),queue=[],stats={slice:0,cells:0,ms:0,worst:0,boxes:0}
 let seed=1,settled=false,seen=0
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[floor(rnd()*a.length)],odds=(...w)=>{let r=rnd();for(let i=0;i<w.length;i+=2){if(r<w[i+1])return w[i];r-=w[i+1]}return w.at(-2)}

 // ---- Outlines
 const key=(i,j)=>i*100003+j
 function inside(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
 const areaOf=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return a/2}
 // The building standing at a point, if any, other than the one asking.
 function occupied(x,z,me){const list=buckets.get(key(floor(x/16),floor(z/16)));if(list)for(const h of list)if(h!==me&&x>=h.x0&&x<=h.x1&&z>=h.z0&&z<=h.z1&&inside(h.P,x,z))return h;return null}
 function note(q){
  let P=[];for(const p of q.p){const l=P.at(-1);if(!l||hypot(p[0]-l[0],p[1]-l[1])>.4)P.push(p)}
  if(P.length>3&&hypot(P[0][0]-P.at(-1)[0],P[0][1]-P.at(-1)[1])<.4)P.pop()
  // Points on a straight line add nothing.
  for(let i=0;i<P.length&&P.length>3;){const a=P[(i||P.length)-1],b=P[i],c=P[(i+1)%P.length],u=b[0]-a[0],v=b[1]-a[1],w=c[0]-b[0],t=c[1]-b[1];if(abs(u*t-v*w)<.07*hypot(u,v)*hypot(w,t)&&u*w+v*t>0)P.splice(i,1);else i++}
  if(P.length<3)return null
  const a=areaOf(P);if(abs(a)<9)return null;if(a>0)P.reverse()
  const h={q,P,area:abs(a),x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,faces:null,record:null}
  for(const [x,z] of P){h.x0=min(h.x0,x);h.x1=max(h.x1,x);h.z0=min(h.z0,z);h.z1=max(h.z1,z)}
  h.x=(h.x0+h.x1)/2;h.z=(h.z0+h.z1)/2;h.r=hypot(h.x1-h.x0,h.z1-h.z0)/2
  return h
 }
 const each=(h,f)=>{for(let i=floor(h.x0/16);i<=floor(h.x1/16);i++)for(let j=floor(h.z0/16);j<=floor(h.z1/16);j++)f(key(i,j))}

 // ---- Kind, height and colours
 const verge=w=>w>=9?2.1:w>6?1.5:.7
 function decide(h){
  const {q}=h;seed=imul(q.id)%2147483646+1;rnd();rnd()
  // Keep clear of the road and its pavement.
  let P=h.P;const clear=h.clear=P.map(([x,z])=>{for(let i=0;i<3;i++){const k=near(x,z);if(!k.R)break;const m=verge(k.R.w);if(k.best>=m)break;const d=hypot(x-k.X,z-k.Z)||1;x+=(x-k.X)/d*(m-k.best+.02);z+=(z-k.Z)/d*(m-k.best+.02)}return [x,z]})
  const size=-areaOf(clear),mid=near(h.x,h.z);if(size<14||size<h.area*.45||mid.best<.2)return false
  P=clear;h.faces=[];let best=1e9
  const Z=h.zone=zone(h.x,h.z,shore(h.z))
  P.forEach((A,i)=>{
   const B=P[(i+1)%P.length],L=hypot(B[0]-A[0],B[1]-A[1]);if(L<.35)return
   const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,f={A,B,L,ux,uz,nx:-uz,nz:ux,road:0,gap:99,hidden:false},x=(A[0]+B[0])/2,z=(A[1]+B[1])/2
   if(L>1.6){const k=near(x+f.nx*2,z+f.nz*2);if(k.R){const a=k.X-x,b=k.Z-z,d=hypot(a,b);if((a*f.nx+b*f.nz)/d>.6){f.road=k.R.w;f.gap=d-k.R.w/2;f.R=k.R}}
    f.hidden=!!occupied(x+f.nx*1.1,z+f.nz*1.1,h)}
   const score=f.gap-(f.road>=9?6:0)-min(L,8)*.2+(f.hidden?8:0);if(f.road&&score<best){best=score;h.front=f}
   h.faces.push(f)
  })
  if(h.faces.length<3)return false
  // Long and short side of the outline, along its longest wall.
  const l=h.faces.reduce((a,b)=>b.L>a.L?b:a);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const [x,z] of P){const a=x*l.ux+z*l.uz,b=x*l.nx+z*l.nz;a0=min(a0,a);a1=max(a1,a);b0=min(b0,b);b1=max(b1,b)}
  h.long=max(a1-a0,b1-b0);h.short=min(a1-a0,b1-b0);h.fill=size/(h.long*h.short);h.size=size
  h.front??=l;const road=h.front.road,gap=h.front.gap,main=road>=9&&gap<11,mapped=parseInt(q.n)||0,slab=h.long/h.short
  let kind
  if(mapped>=9||size>520&&!mapped&&(Z==='fort'||Z==='coast')&&rnd()<.42)kind=rnd()<(Z==='coast'?.3:.7)?'office':'flats'
  else if(size>700)kind=Z==='fort'?odds('office',.5,'colonial',.5):Z==='pettah'?odds('shop',.5,'shed',.3,'office',.2):slab>2.1?odds('public',.7,'shed',.3):main?odds('office',.45,'shop',.35,'shed',.2):odds('public',.4,'shed',.35,'flats',.25)
  else if(Z==='pettah')kind=size<30?'hut':odds('shop',.86,'colonial',.08,'office',.06)
  else if(Z==='fort')kind=odds('colonial',.5,'office',.3,'shop',.2)
  else if(size<26)kind='hut'
  else if(main)kind=size>300?odds('office',.3,'shop',.45,'flats',.25):odds('shop',Z==='garden'?.3:.74,'house',Z==='garden'?.5:.18,'office',.2)
  else if(size>270)kind=Z==='suburb'?odds('house',.72,'public',.12,'flats',.1,'shed',.06):odds('flats',.52,'house',.34,'public',.14)
  else if(road>=6&&gap<4.5&&Z!=='garden'&&size<190&&rnd()<(Z==='suburb'?.16:.24))kind='shop'
  else if((Z==='coast'||Z==='inner')&&size>150&&rnd()<.24)kind='flats'
  else kind='house'
  if(h.short<4.2&&kind!=='hut')kind=main||Z==='pettah'?'shop':'hut'
  h.kind=kind
  const tall={shop:()=>Z==='pettah'?odds(2,.38,3,.4,4,.18,5,.04):main?odds(1,.16,2,.42,3,.28,4,.1,5,.04):odds(1,.5,2,.42,3,.08),house:()=>size<62?odds(1,.85,2,.15):Z==='suburb'?odds(1,.56,2,.42,3,.02):odds(1,.3,2,.58,3,.12),hut:()=>1,
   flats:()=>size>420?odds(5,.3,6,.2,8,.25,11,.15,14,.1):odds(3,.35,4,.4,5,.2,6,.05),office:()=>size>600&&(Z==='fort'||Z==='coast')?odds(7,.3,10,.3,14,.25,19,.15):odds(3,.3,4,.35,5,.2,7,.15),colonial:()=>odds(2,.45,3,.4,4,.15),public:()=>odds(1,.2,2,.42,3,.28,4,.1),shed:()=>1}
  h.floors=min(46,mapped||tall[kind]());if(mapped>4&&(kind==='house'||kind==='hut'||kind==='shed'))h.kind='flats'
  style(h);return true
 }
 const imul=id=>Math.imul(id|0,2654435761)>>>0

 // Turns the kind into wall patterns. front, side and rear describe the faces; roof picks the top.
 function style(h){
  const {kind,floors}=h,Z=h.zone,main=h.front.road>=9,S=h.S=floor(rnd()*256)
  h.age=floor(255*min(1,(Z==='pettah'?.45:Z==='garden'||Z==='fort'?.12:.25)+rnd()*rnd()*.85));h.frame=odds(0,.34,1,.3,2,.2,3,.16);h.trim=pick(PAINT.trim);h.parapet=.8;h.over=0;h.rail=odds('solid',.45,'bars',.45,'glass',.1);h.cool=.2
  let marks=h.frame,upper=WALL.window,ground=GROUND.same,bay=3.1,a=.85,d=.95,D=2.25,deep=.2,cols=3,G=3.05,F=3.05,roof='flat',tint=pick(PAINT.house),side=null
  if(kind==='shop'){
   tint=pick(rnd()<(Z==='pettah'?.45:.2)?PAINT.bright:PAINT.shop);ground=GROUND.shops;G=3.95;marks|=(rnd()<.55?MARK.ledge:0)|(rnd()<.3?MARK.grille:0);upper=floors<2?WALL.window:odds(WALL.window,.66,WALL.balcony,.12,WALL.strip,.12,WALL.loggia,.1);bay=odds(2.6,.4,3.1,.4,3.8,.2);a=odds(.6,.35,.9,.45,1.15,.2)
   if(h.front.L>8.5&&Z==='pettah'||rnd()<.12)marks|=MARK.patch;if(rnd()<.45)side=pick(PAINT.bare);if(floors<3&&rnd()<.5)roof=odds('tin',.6,'fibre',.4);h.cool=Z==='pettah'?.3:.24
  }else if(kind==='house'){
   ground=GROUND.house;G=F=2.95;marks|=(rnd()<.62?MARK.ledge:0)|(rnd()<.6?MARK.grille:0)|(rnd()<.14?MARK.surround:0)|(rnd()<.1?MARK.dado:0);bay=3.3;a=odds(.6,.4,.85,.45,1.1,.15);cols=a>1?4:a>.7?3:2;h.age=floor(h.age*.8)
   roof=Z==='garden'?odds('clay',.72,'flat',.28):odds('clay',.4,'fibre',.24,'tin',.16,'flat',.2);if(floors===1&&roof==='flat'&&rnd()<.5)h.stubs=true;h.cool=.12;if(rnd()<.18)side=pick(PAINT.bare);if(Z==='garden')tint=pick(PAINT.pale);if(floors>1&&rnd()<.3)upper=WALL.balcony
  }else if(kind==='hut'){roof=odds('tin',.6,'fibre',.3,'flat',.1);G=F=2.7;ground=main?GROUND.shops:GROUND.house;bay=2.6;a=.5;cols=2;if(ground===GROUND.shops)G=3.6;if(rnd()<.4)tint=pick(PAINT.bare);h.cool=0}
  else if(kind==='flats'){tint=pick(rnd()<.5?PAINT.pale:PAINT.shop);upper=odds(WALL.balcony,.52,WALL.loggia,.3,WALL.window,.18);bay=odds(3.6,.4,4.2,.4,4.8,.2);a=1.05;ground=main?odds(GROUND.shops,.45,GROUND.lobby,.3,GROUND.open,.25):odds(GROUND.open,.45,GROUND.lobby,.3,GROUND.same,.25);G=ground===GROUND.same?3.05:3.6;h.cool=.3;marks|=rnd()<.4?MARK.ledge:0;h.age=floor(h.age*.7)}
  else if(kind==='office'){
   const glass=rnd()<(floors>6?.62:.34);tint=pick(glass?PAINT.glass:PAINT.pale);upper=glass?WALL.curtain:odds(WALL.strip,.62,WALL.window,.38);ground=main&&rnd()<.4?GROUND.shops:GROUND.lobby;G=4.2;F=3.5;bay=glass?4.4:3.4;a=glass?1:upper===WALL.strip?bay/2-.02:1.2;d=glass?.75:.95;D=glass?3.3:2.55;deep=.22;h.age=floor(h.age*.5);h.cool=glass?0:.12;h.parapet=1.1;marks=(glass?2:h.frame)|(upper===WALL.window?MARK.ledge:0)
  }else if(kind==='colonial'){tint=pick(rnd()<.24?PAINT.brick:PAINT.stone);h.trim=hex('#ece5d4');upper=odds(WALL.arch,.55,WALL.window,.45);marks=(rnd()<.6?1:0)|MARK.surround;ground=main&&rnd()<.6?GROUND.arcade:GROUND.same;G=4.4;F=4.1;bay=3.3;a=.62;d=.85;D=upper===WALL.arch?2.5:3;deep=.32;cols=2;h.parapet=1;if(rnd()<.35)roof='clay';h.cool=.06}
  else if(kind==='public'){tint=pick(PAINT.pale);upper=odds(WALL.corridor,.68,WALL.window,.32);ground=GROUND.same;G=F=3.3;bay=3.3;a=upper===WALL.corridor?bay/2-.16:.95;d=.95;D=upper===WALL.corridor?2.85:2.3;deep=upper===WALL.corridor?2:.2;roof=odds('fibre',.45,'clay',.3,'tin',.25);h.cool=.06;h.trim=pick(PAINT.trim)}
  else if(kind==='shed'){tint=pick(rnd()<.5?PAINT.pale:PAINT.bare);G=F=h.short>16?6:4.6;ground=GROUND.shutters;upper=WALL.none;roof=odds('tin',.7,'fibre',.3);h.cool=0}
  if(h.short>19&&(roof==='clay'||roof==='fibre'&&kind!=='public'))roof='flat'
  if(roof!=='flat'&&h.P.length>4&&h.fill<.55)roof='flat'
  if(roof!=='flat'){h.parapet=0;h.over=kind==='shed'?.5:h.short<5?.4:.75}
  if(kind==='shop'&&roof!=='flat'){h.over=.35}
  if(upper===WALL.balcony){a=min(bay/2-.5,1.25);d=.06;D=2.3;cols=3}if(upper===WALL.loggia){a=bay/2-.18;d=.04;D=F-.42;deep=1.4}
  Object.assign(h,{marks,upper,ground,bay,a,d,D,deep,cols,G:floors>1?G:max(G,ground===GROUND.shops?G:F),F,roof,tint,side})
  h.H=h.G+(floors-1)*F
  for(const f of h.faces){
   const show=f===h.front||f.road&&f.gap<9&&!f.hidden;f.k=max(1,round(f.L/bay));f.seed=S+round(f.ux*40)+round(f.uz*23)*3&255;f.marks=marks;f.tint=tint;f.ground=GROUND.same;f.up=upper;f.a=a;f.d=d;f.D=D;f.deep=deep;f.cols=cols
   if(show)f.ground=ground===GROUND.house&&f!==h.front?GROUND.same:ground
   else{
    f.marks=f.marks&~(MARK.patch|MARK.ledge)|(kind==='house'||kind==='public'?0:MARK.sparse);if(kind==='house')f.marks|=marks&MARK.ledge;if(side)f.tint=side
    if(kind!=='office'&&kind!=='public'&&upper!==WALL.arch){f.up=WALL.window;f.a=min(a,.7);f.d=1;f.D=2.15;f.deep=.2;f.cols=2;f.k=max(1,round(f.L/(kind==='house'?3.5:4.4)))}
    if(kind==='shed')f.up=WALL.none
    if(ground===GROUND.shutters&&f.L>h.short*.8&&!h.front.road)f.ground=ground
   }
   if(f.hidden&&f.up!==WALL.none&&f!==h.front){f.up=WALL.none;f.ground=GROUND.same}
   const w=f.L/f.k;if(f.up!==WALL.strip&&f.up!==WALL.corridor&&f.up!==WALL.loggia)f.a=min(f.a,w/2-.28);else f.a=w/2-(f.up===WALL.strip?.01:.16)
   if(f.L<1.5||f.a<.22){f.up=WALL.none;if(f.L<2.2)f.ground=GROUND.same}
  }
 }

 // ---- Walls and roofs of one building, written into the shared arrays. X and Z are the corner of the cell.
 function raise(h,X,Z){
  const {H,G,S,age}=h,top=H+h.parapet,P=h.clear
  for(const f of h.faces){
   facing(f.nx,0,f.nz);sGrid=bytes(f.k,h.floors,f.up,f.ground);sOpen=bytes(near5(f.a),near5(f.d),near5(f.D),near5(f.deep));sLook=bytes(f.seed,f.marks,age,near5(h.over));sTint=(f.tint|near5(h.parapet)<<24)>>>0;sTrim=(h.trim|f.cols<<24)>>>0
   const ax=f.A[0]-X,az=f.A[1]-Z,bx=f.B[0]-X,bz=f.B[1]-Z,g=f.ground||h.floors>1?G:H;put(ax,-.12,az,0,f.L,H,g);put(bx,-.12,bz,f.L,f.L,H,g);put(bx,top,bz,f.L,f.L,H,g);put(ax,top,az,0,f.L,H,g)
  }
  const Q=P.map(([x,z])=>[x-X,z-Z])
  if(h.roof==='flat')deck(h,Q,top);else pitched(h,Q)
 }
 const cap=(kind,tint,seed,age,Q,y,down)=>{
  const tri=(a,b,c)=>down?plane(kind,tint,seed,age,c[0],y,c[1],b[0],y,b[1],a[0],y,a[1],a[0],y,a[1]):plane(kind,tint,seed,age,a[0],y,a[1],b[0],y,b[1],c[0],y,c[1],c[0],y,c[1])
  if(Q.length===4){const [a,b,c,d]=Q;down?plane(kind,tint,seed,age,d[0],y,d[1],c[0],y,c[1],b[0],y,b[1],a[0],y,a[1]):plane(kind,tint,seed,age,a[0],y,a[1],b[0],y,b[1],c[0],y,c[1],d[0],y,d[1]);return}
  const V=Q.map(([x,z])=>new T.Vector2(x,-z));for(const [a,b,c] of T.ShapeUtils.triangulateShape(V,[])){const k=(Q[b][0]-Q[a][0])*(Q[c][1]-Q[a][1])-(Q[b][1]-Q[a][1])*(Q[c][0]-Q[a][0]);k<0?tri(Q[a],Q[b],Q[c]):tri(Q[a],Q[c],Q[b])}
 }
 // Moves every corner out (or in, when o is below zero) by the same distance from its two walls.
 function spread(Q,o){
  const L=Q.length;return Q.map((p,i)=>{const a=Q[(i||L)-1],b=Q[(i+1)%L],u=hypot(p[0]-a[0],p[1]-a[1])||1,v=hypot(b[0]-p[0],b[1]-p[1])||1,x1=-(p[1]-a[1])/u,z1=(p[0]-a[0])/u,x2=-(b[1]-p[1])/v,z2=(b[0]-p[0])/v,k=1/max(.35,1+x1*x2+z1*z2);return [p[0]+(x1+x2)*k*o,p[1]+(z1+z2)*k*o]})
 }
 function deck(h,Q,top){
  const {S,age,H}=h,cx=Q.reduce((a,p)=>a+p[0],0)/Q.length,cz=Q.reduce((a,p)=>a+p[1],0)/Q.length,f=h.front,grey=hex('#8f8a7f')
  const low=h.floors<3;cap(SKIN.deck,grey,S,age,Q,low?H+.03:top-.06)
  if(low){ // the inside of the parapet shows from a high camera
   const I=spread(Q,-.16);for(let i=0;i<Q.length;i++){const a=I[i],b=I[(i+1)%Q.length],c=Q[i],d=Q[(i+1)%Q.length];plane(SKIN.plain,h.tint,S,age,b[0],H,b[1],a[0],H,a[1],a[0],top,a[1],b[0],top,b[1]);plane(SKIN.plain,h.trim,S,age,c[0],top,c[1],d[0],top,d[1],b[0],top,b[1],a[0],top,a[1])}
  }
  if(!inside(Q,cx,cz)||h.short<5)return
  const y=low?H:top-.06,back=min(h.short*.22,3),x=cx-f.nx*back,z=cz-f.nz*back,off=h.long*.2
  if(h.floors>1&&h.size>55&&rnd()<.75){ // stair head, often with the water tank on it
   crate(SKIN.plain,h.side??h.tint,S,age,x,z,f.ux,f.uz,3.1,2.6,y,y+2.5);crate(SKIN.plain,h.trim,S,age,x,z,f.ux,f.uz,3.6,3.1,y+2.5,y+2.64,true);tank(x,z,y+2.64,S)
  }else if(rnd()<.7){for(const o of [-.5,.5])crate(SKIN.cement,pick(PAINT.bare),S,age,x+f.ux*o,z+f.uz*o,f.nx,f.nz,1.3,.16,y,y+1.1);tank(x,z,y+1.1,S)}
  if(h.kind==='shop'||h.kind==='house'||h.kind==='flats'){
   const r=rnd();if(h.stubs||r<.16){ // columns left standing for the next floor
    for(const p of spread(Q,-.35))crate(SKIN.cement,pick(PAINT.bare),S,age,p[0],p[1],f.ux,f.uz,.24,.24,y,y+.7+rnd()*1.1)
   }else if(r<.5&&Q.length===4&&h.size<320){ // tin roof over half of the terrace
    const a=off,w=h.long*.5,d=h.short*.72,Y=y+2.5+h.parapet*.3,t=pick(PAINT.tin),X=cx+f.ux*a*.4,Zz=cz+f.uz*a*.4,q=(u,v)=>[X+f.ux*u*w/2+f.nx*v*d/2,Zz+f.uz*u*w/2+f.nz*v*d/2],A=q(-1,1),B=q(1,1),C=q(1,-1),D=q(-1,-1)
    if([A,B,C,D].every(p=>inside(Q,p[0],p[1]))){plane(SKIN.tin,t,S,age,A[0],Y-.35,A[1],B[0],Y-.35,B[1],C[0],Y+.25,C[1],D[0],Y+.25,D[1]);plane(SKIN.plain,hex('#77746c'),S,age,D[0],Y+.2,D[1],C[0],Y+.2,C[1],B[0],Y-.4,B[1],A[0],Y-.4,A[1]);for(const p of [A,B,C,D])crate(SKIN.plain,hex('#6b6a66'),S,0,p[0],p[1],f.ux,f.uz,.1,.1,y,Y)}
   }
  }else if(h.kind==='office')for(let i=0;i<min(4,1+floor(h.size/200));i++){const u=(rnd()-.5)*h.long*.5,v=(rnd()-.5)*h.short*.4;crate(SKIN.plain,hex('#b4b2aa'),S,age,cx+f.ux*u+f.nx*v,cz+f.uz*u+f.nz*v,f.ux,f.uz,2.4,1.5,y,y+1.7)}
 }
 function tank(x,z,y,S){
  const c=PAINT.tank[S%4],r=.62+S%3*.09,Y=y+1.25,k=9;let px=x+r,pz=z
  for(let i=1;i<=k;i++){const a=-i/k*PI*2,qx=x+cos(a)*r,qz=z+sin(a)*r;plane(SKIN.tank,c,S,0,px,y,pz,qx,y,qz,qx,Y,qz,px,Y,pz);plane(SKIN.tank,c,S,0,px,Y,pz,qx,Y,qz,x+(qx-x)*.35,Y+.3,z+(qz-z)*.35,x+(px-x)*.35,Y+.3,z+(pz-z)*.35);px=qx;pz=qz}
  crate(SKIN.tank,c,S,0,x,z,1,0,.5,.5,Y+.28,Y+.36)
 }
 // Hip, gable and lean-to roofs on four corners. Other outlines get slopes that stop at a flat crown, which the street never sees.
 function pitched(h,Q){
  const {S,age,H}=h,kind=SKIN[h.roof],tint=pick(PAINT[h.roof]),pitch=h.roof==='clay'?.5:h.kind==='shed'?.24:.3,o=h.over,y=H+.02-o*pitch*.35,board=h.trim
  const E=spread(Q,o),slope=(a,b,c,d)=>plane(kind,tint,S,age,a[0],a[2],a[1],b[0],b[2],b[1],c[0],c[2],c[1],d[0],d[2],d[1]),at=(p,Y)=>[p[0],p[1],Y],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  const thick=.14,rim=(a,b,ya,yb)=>plane(SKIN.plain,board,S,age,a[0],ya-thick,a[1],b[0],yb-thick,b[1],b[0],yb,b[1],a[0],ya,a[1])
  for(let i=0;i<Q.length;i++){const j=(i+1)%Q.length,a=E[i],b=E[j],c=Q[j],d=Q[i];plane(SKIN.plain,h.roof==='clay'?hex('#8a7a66'):hex('#8d8a82'),S,age,d[0],y-thick+.02,d[1],c[0],y-thick+.02,c[1],b[0],y-thick,b[1],a[0],y-thick,a[1])}
  if(Q.length!==4){
   const run=min(h.short*.36,4.2),I=spread(Q,-run),Y=y+(run+o)*pitch,good=-areaOf(I)>4&&-areaOf(I)<h.size;const R=good?I:spread(Q,-.6),YY=good?Y:y+(.6+o)*pitch
   for(let i=0;i<Q.length;i++){const j=(i+1)%Q.length;rim(E[i],E[j],y,y);slope(at(E[i],y),at(E[j],y),at(R[j],YY),at(R[i],YY))}cap(SKIN.deck,tint,S,age,R,YY);return
  }
  const d=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),q=d(E[0],E[1])+d(E[2],E[3])>=d(E[1],E[2])+d(E[3],E[0])?E:[E[1],E[2],E[3],E[0]],w=(d(q[1],q[2])+d(q[3],q[0]))/4,l=(d(q[0],q[1])+d(q[2],q[3]))/2
  const s=mix(q[1],q[2],.5),t=mix(q[3],q[0],.5),Y=y+w*pitch,gable=h.roof!=='clay'||S%3===0
  if(h.short<4.6||h.kind==='hut'&&S%2){ // lean-to
   const Yy=y+w*2*min(pitch,.22);slope(at(q[0],y),at(q[1],y),at(q[2],Yy),at(q[3],Yy));rim(q[0],q[1],y,y);rim(q[2],q[3],Yy,Yy);for(const [a,b,ya,yb] of [[q[1],q[2],y,Yy],[q[3],q[0],Yy,y]])plane(SKIN.plain,h.side??h.tint,S,age,a[0],y-thick,a[1],b[0],y-thick,b[1],b[0],yb,b[1],a[0],ya,a[1]);plane(SKIN.plain,h.side??h.tint,S,age,q[2][0],y-thick,q[2][1],q[3][0],y-thick,q[3][1],q[3][0],Yy,q[3][1],q[2][0],Yy,q[2][1]);return
  }
  if(gable){
   slope(at(q[0],y),at(q[1],y),at(s,Y),at(t,Y));slope(at(q[2],y),at(q[3],y),at(t,Y),at(s,Y));rim(q[0],q[1],y,y);rim(q[2],q[3],y,y)
   // Barge boards, and the gable wall set back under them.
   for(const [a,m,b] of [[q[1],s,q[2]],[q[3],t,q[0]]]){rim(a,m,y,Y);rim(m,b,Y,y);const c=mix(a,b,o/(w*2)),e=mix(b,a,o/(w*2)),k=mix(m,mix(s,t,.5),o*.9/(l/2)),sx=k[0]-m[0],sz=k[1]-m[1];plane(SKIN.plain,h.side??h.tint,S,age,c[0]+sx,y-thick,c[1]+sz,e[0]+sx,y-thick,e[1]+sz,k[0],Y-.03-o*.1,k[1],k[0],Y-.03-o*.1,k[1])
    plane(SKIN.plain,hex('#6f6a60'),S,age,m[0],Y-thick,m[1],a[0],y-thick,a[1],a[0]+sx,y-thick,a[1]+sz,k[0],Y-thick,k[1]);plane(SKIN.plain,hex('#6f6a60'),S,age,b[0],y-thick,b[1],m[0],Y-thick,m[1],k[0],Y-thick,k[1],b[0]+sx,y-thick,b[1]+sz)}
  }else{
   const a=mix(s,t,min(.48,w/l)),b=mix(t,s,min(.48,w/l));slope(at(q[0],y),at(q[1],y),at(a,Y),at(b,Y));slope(at(q[1],y),at(q[2],y),at(a,Y),at(a,Y));slope(at(q[2],y),at(q[3],y),at(b,Y),at(a,Y));slope(at(q[3],y),at(q[0],y),at(b,Y),at(b,Y));for(let i=0;i<4;i++)rim(q[i],q[(i+1)%4],y,y)
  }
 }

 // Porch over the front door of a house, where there is room for it.
 function porch(h,X,Z){
  const f=h.front;if(h.kind!=='house'||f.L<4.5||f.gap<5.5||f.hidden||rnd()<.35)return
  const w=f.L/f.k,u=(f.seed%f.k+.5)*w,W=min(f.L-.4,3.2+rnd()*2.4),D=1.9+rnd()*.7,c=min(f.L-W/2,max(W/2,u)),x=f.A[0]-X+f.ux*c,z=f.A[1]-Z+f.uz*c,S=h.S,y=2.55,at=(a,b)=>[x+f.ux*a+f.nx*b,z+f.uz*a+f.nz*b]
  if(occupied(at(0,D+.5)[0]+X,at(0,D+.5)[1]+Z,h)||near(at(0,D)[0]+X,at(0,D)[1]+Z).best<2.4)return
  for(const a of [-W/2+.2,W/2-.2]){const p=at(a,D-.2);crate(SKIN.plain,h.trim,S,h.age,p[0],p[1],f.ux,f.uz,.24,.24,0,y)}
  const A=at(-W/2-.2,D+.25),B=at(W/2+.2,D+.25),C=at(W/2+.2,0),E=at(-W/2-.2,0)
  if(h.roof==='flat'||h.floors>1&&S%2){const p=at(0,D/2+.1);crate(SKIN.plain,h.trim,S,h.age,p[0],p[1],f.ux,f.uz,W+.3,D+.2,y,y+.16,true)}
  else{const k=h.roof;plane(SKIN[k],PAINT[k][S%PAINT[k].length],S,h.age,A[0],y,A[1],B[0],y,B[1],C[0],y+.38,C[1],E[0],y+.38,E[1]);plane(SKIN.plain,hex('#857c6c'),S,h.age,E[0],y+.28,E[1],C[0],y+.28,C[1],B[0],y-.1,B[1],A[0],y-.1,A[1]);plane(SKIN.plain,h.trim,S,h.age,A[0],y-.1,A[1],B[0],y-.1,B[1],B[0],y,B[1],A[0],y,A[1]);for(const [p,q] of [[B,C],[E,A]])plane(SKIN.plain,h.trim,S,h.age,p[0],y-.1,p[1],q[0],y-.1,q[1],q[0],q===C?y+.38:y,q[1],p[0],p===E?y+.38:y,p[1])}
  const p=at(0,D/2);crate(SKIN.cement,hex('#9a958a'),S,h.age,p[0],p[1],f.ux,f.uz,W,D,-.1,.14)
 }
 // Garden wall and gate along the road in front of a house. Each stretch of verge belongs to the first house that asks for it.
 function fence(h,X,Z,cell){
  const f=h.front;if(!f.R||f.gap<2.4||f.gap>13||!['house','public','flats'].includes(h.kind)||h.kind==='house'&&rnd()<.12)return
  const R=f.R,o=R.w/2+verge(R.w)+.1,mx=(f.A[0]+f.B[0])/2,mz=(f.A[1]+f.B[1])/2,dx=(R.u-R.x)/R.d,dz=(R.v-R.z)/R.d,flip=dx*f.ux+dz*f.uz<0?-1:1,ux=dx*flip,uz=dz*flip,half=f.L/2+2+rnd()*2.5,N=ceil(half*2/1.6),gate=f.gap>4.4?floor(N*(.25+rnd()*.5)):-9
  const tall=odds(1.25,.25,1.6,.4,1.95,.35),tint=rnd()<.3?pick(PAINT.bare):rnd()<.5?h.tint:pick(PAINT.house),block=rnd()<.2?1:0,metal=pick(PAINT.gate),age=min(255,h.age+50),line=[]
  for(let i=0;i<=N;i++){
   const t=-half+i*half*2/N,x=mx+ux*t,z=mz+uz*t;let p=null;const k=near(x+f.nx*f.gap*.5,z+f.nz*f.gap*.5)
   if(k.R&&abs(sin(k.R.a-R.a))<.5){const a=x-k.X,b=z-k.Z,d=hypot(a,b)||1;const q=[k.X+a/d*o,k.Z+b/d*o],id=key(round(q[0]/1.7),round(q[1]/1.7)),own=claims.get(id);if(near(q[0],q[1]).best>=verge(R.w)-.25&&!occupied(q[0],q[1],null)&&(own===undefined||own===h.q.id)&&!street?.covers(q[0],q[1])){claims.set(id,h.q.id);cell.claims.push(id);p=q}}
   line.push(p)
  }
  for(let i=0;i<N;){
   const a=line[i];if(!a){i++;continue}
   const g=i===gate&&line[i+1]&&line[i+2];let j=g?i+2:i+1;if(!line[j]){i=j;continue}
   if(!g)while(j<N&&j!==gate&&line[j+1]&&abs((line[j][0]-a[0])*(line[j+1][1]-a[1])-(line[j][1]-a[1])*(line[j+1][0]-a[0]))<.12)j++
   const b=line[j],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.6||l>40){i=j;continue}
   const vx=(b[0]-a[0])/l,vz=(b[1]-a[1])/l,x=(a[0]+b[0])/2-X,z=(a[1]+b[1])/2-Z,s1=vx*f.nz-vz*f.nx // keep the face turned to the road
   if(g){panel(SKIN.gate,metal,h.S,age,0,x,z,vx,vz,l-.5,.05,min(tall+.15,1.9));for(const p of [a,b]){crate(SKIN.fence,tint,h.S,age,p[0]-X,p[1]-Z,vx,vz,.42,.42,-.1,tall+.3);crate(SKIN.plain,h.trim,h.S,age,p[0]-X,p[1]-Z,vx,vz,.54,.54,tall+.3,tall+.4)}}
   else{panel(SKIN.fence,tint,h.S,age,block,x,z,vx,vz,l,.15,tall);crate(SKIN.plain,block?pick(PAINT.bare):h.trim,h.S,age,x,z,vx,vz,l+.04,.24,tall,tall+.07)}
   i=j
  }
 }
 function panel(kind,tint,S,age,block,x,z,ux,uz,l,thick,tall){
  const post=max(1.8,l/max(1,round(l/3)))
  for(const s of [1,-1]){const a=ux*s,b=uz*s,nx=-b,nz=a;facing(nx,0,nz);sGrid=bytes(0,0,kind,0);sOpen=0;sLook=bytes(S,block,age,0);sTint=tint;sTrim=0;const g=kind===SKIN.gate?l:post,A=[x-a*l/2+nx*thick/2,z-b*l/2+nz*thick/2],B=[x+a*l/2+nx*thick/2,z+b*l/2+nz*thick/2],y=kind===SKIN.gate?.08:-.12;put(A[0],y,A[1],0,0,g,tall);put(B[0],y,B[1],l,0,g,tall);put(B[0],tall,B[1],l,0,g,tall);put(A[0],tall,A[1],0,0,g,tall)}
 }

 // ---- Parts that stand proud of the walls. Written once per building when the car first comes near it.
 const LIMIT=900,placeF=new Float32Array(LIMIT*9),lookF=new Uint32Array(LIMIT*2);let m=0
 function box(f,X,Z,kind,art,reach,tint,u,y,out,w,t,d,drop=0){
  if(m>=LIMIT)return;const k=m*9;placeF[k]=f.A[0]+f.ux*u-X;placeF[k+1]=y;placeF[k+2]=f.A[1]+f.uz*u-Z;placeF[k+3]=atan2(f.uz,f.ux);placeF[k+4]=w;placeF[k+5]=t;placeF[k+6]=d;placeF[k+7]=out;placeF[k+8]=drop
  lookF[m*2]=tint;lookF[m*2+1]=bytes(kind,art,reach,floor(rnd()*255));m++
 }
 function dress(h,X,Z){
  m=0;seed=imul(h.q.id^0x5bd1e995)%2147483646+1;rnd();const {H,G,F,trim,tint}=h,top=H+h.parapet,white=hex('#d9d7cf'),pipe=pick(list('b9b7ae 8c8f8c cfcabb'))
  let big=0
  for(const stage of [0,1]){
   for(const f of h.faces){
    if(f.up===WALL.none&&!f.ground)continue
    const show=f.ground>0||f===h.front,put=(...a)=>box(f,X,Z,...a),far=(...a)=>{if(!stage)put(...a)},close=(...a)=>{if(stage)put(...a)},mid=f.L/2
    if(h.parapet>.1)far(BOX.plaster,0,130,trim,mid,top-.1,0,f.L+.12,.1,.07)
    if(show&&f.marks&MARK.ledge)for(let j=1;j<h.floors;j++)close(BOX.plaster,0,70,trim,mid,G+(j-1)*F-.06,0,f.L,.12,.07)
    if(f.L>4)for(const u of show?[.2,f.L-.2]:[f.L*.5])close(BOX.metal,0,60,pipe,u,.1,0,.085,top-.2,.1)
    if(f.ground===GROUND.shops){
     const k=max(1,floor(f.L/4.6+.5)),w=f.L/k;far(BOX.plaster,0,160,hex('#c3beb1'),mid,G-.02,0,f.L+.04,.14,1.1)
     for(let i=0;i<k;i++){
      const c=(i+.5)*w,r=dice(i,0,f.seed),state=(r>>>8&255)/255,tile=r&255;far(BOX.sign,tile%48,160,0,c,2.93,0,w-.2,G-3.06,.15)
      close(BOX.plaster,0,70,trim,i*w+.1,0,0,.2,2.9,.1);if(i===k-1)close(BOX.plaster,0,70,trim,f.L-.1,0,0,.2,2.9,.1)
      const q=rnd();if(q<.42)far(BOX.awning,0,140,pick(list('9b2f27 27604f 2b4f7d b98a35 3d6a8c a8552c')),c,2.84,.16,w-.15,.05,1.5+rnd()*.4,.5)
      else if(q<.6)far(BOX.blade,floor(rnd()*48),150,0,i*w+.08,2.1+rnd()*.3+G*.5,.1,1.15,.8,.1)
      if(state>=.6){let u=c-w/2+.5;for(let b=0;b<4&&u<c+w/2-.5;b++){const s=.4+rnd()*.4,t=.3+rnd()*.7;if(rnd()<.75)close(BOX.crate,0,65,pick(list('b38a55 4b6f8c a8452f c9b48a 5c7a48 d8d2c2 8a5a3a')),u+s/2,.1,.1+rnd()*.2,s,t,.35+rnd()*.25);u+=s+.08+rnd()*.3}}
      close(BOX.plaster,0,60,hex('#a7a195'),c,-.05,0,w-.3,.16,.45)
     }
     if(h.floors>1&&rnd()<.28){const W=min(f.L-.6,2.6+rnd()*2.4),y=G+.35+floor(rnd()*(h.floors-1))*F;if(W>1.8)far(BOX.sign,floor(rnd()*48),170,0,W/2+.3+rnd()*(f.L-W-.6),y+.4,.05,W,W*.28,.16)}
    }else if(f.ground===GROUND.lobby)far(BOX.plaster,0,150,trim,mid,3.08,0,min(f.L*.5,7),.2,2)
    if(f.up===WALL.none||f.up===WALL.curtain||f.up===WALL.strip&&!show)continue
    const w=f.L/f.k,doorAt=f.seed%f.k
    for(let j=f.ground&&f.ground!==GROUND.house?1:0;j<h.floors;j++){
     const y=j?G+(j-1)*F:0
     for(let i=0;i<f.k;i++){
      const c=(i+.5)*w,r=dice(i,j,f.seed);if(f.marks&MARK.sparse&&(r>>>16&255)/255<.55)continue
      if(!j&&f.ground===GROUND.house&&i===doorAt){close(BOX.plaster,0,60,hex('#9a958a'),c,-.05,0,1.5,.17,.6);if(f.marks&MARK.ledge)far(BOX.plaster,0,110,trim,c,2.28,0,1.7,.1,.7);continue}
      if(f.up===WALL.balcony){
       const W=w-.4;far(BOX.plaster,0,165,trim,c,y-.15,0,W,.2,1.2);const k=h.rail==='solid'?BOX.plaster:h.rail==='bars'?BOX.bars:BOX.glass,t=h.rail==='solid'?tint:hex('#3b4144')
       if(!j&&h.ground===GROUND.same)continue
       far(k,0,165,t,c,y+.05,1.11,W,.95,.08);for(const s of [-1,1])far(k,0,165,t,c+s*(W/2-.04),y+.05,0,.08,.95,1.12);if(h.rail==='solid')far(BOX.plaster,0,165,trim,c,y+1,1.06,W+.06,.07,.18)
       if(j===h.floors-1)far(BOX.plaster,0,165,trim,c,H-.12,0,W+.1,.12,1.3)
       if(stage&&rnd()<h.cool)put(BOX.cooler,0,90,white,c+f.a+.02-.1,y+.1+.9*(rnd()<.4),.1,.82,.56,.3);continue
      }
      if(f.up===WALL.strip){if(i===0)close(BOX.plaster,0,90,trim,mid,y+f.D+.02,0,f.L,.1,.4);continue}
      if(f.up===WALL.loggia||f.up===WALL.corridor){if(i===0)close(BOX.plaster,0,70,trim,mid,y-.07,0,f.L,.14,.08);continue}
      close(BOX.plaster,0,50,trim,c,y+f.d-.08,0,f.a*2+.16,.08,.09)
      if(f.marks&MARK.ledge)far(BOX.plaster,0,110,trim,c,y+f.D+.1,0,f.a*2+.44,.09,.55)
      if(rnd()<(show?h.cool:h.cool*.7)){const s=rnd()<.5;close(BOX.cooler,0,90,white,s?c:min(f.L-.5,c+f.a+.47),y+(s?f.d-.78:f.d-.1),.07,.82,.56,.3)}
     }
    }
   }
   if(!stage)big=m
  }
  h.record={F:placeF.slice(0,m*9),U:lookF.slice(0,m*2),n:m,big}
 }

 // ---- The boxes around the car, drawn in one go.
 const MOST=14000,cube=new T.BoxGeometry().translate(0,.5,.5),pool=new T.InstancedBufferGeometry();pool.index=cube.index;for(const k of ['position','normal','uv'])pool.setAttribute(k,cube.attributes[k])
 const A=new T.InstancedInterleavedBuffer(new Float32Array(MOST*9),9),B=new T.InstancedInterleavedBuffer(new Uint8Array(MOST*8),8),BU=new Uint32Array(B.array.buffer);A.setUsage(T.DynamicDrawUsage);B.setUsage(T.DynamicDrawUsage)
 pool.setAttribute('spot',new T.InterleavedBufferAttribute(A,4,0));pool.setAttribute('size',new T.InterleavedBufferAttribute(A,3,4));pool.setAttribute('push',new T.InterleavedBufferAttribute(A,2,7));pool.setAttribute('hue',new T.InterleavedBufferAttribute(B,4,0,true));pool.setAttribute('sort',new T.InterleavedBufferAttribute(B,4,4));pool.instanceCount=0
 const fittings=new T.Mesh(pool,fit);fittings.customDepthMaterial=shade;fittings.castShadow=fittings.receiveShadow=true;fittings.frustumCulled=false;s.add(fittings)
 const last={x:1e9,z:0,a:0,b:0,n:-1};let wants=0
 function gather(x,z,fx,fz,until){
  const list=[];wants=0
  for(const c of homes.values())if(c.done&&abs(c.x-x)<270&&abs(c.z-z)<270)for(const h of c.list){
   const dx=h.x-x,dz=h.z-z,d=hypot(dx,dz)-h.r;if(!h.faces||d>165||d>48&&dx*fx+dz*fz<-h.r-d*.1)continue
   if(!h.record){if(performance.now()>until){wants++;continue}dress(h,c.X,c.Z);stats.dressed=(stats.dressed||0)+1}
   list.push(h,d,c)
  }
  const X=round(x/160)*160,Z=round(z/160)*160;let k=0
  for(let i=0;i<list.length;i+=3){
   const {F,U,n,big}=list[i].record,c=list[i+2],count=min(list[i+1]>90?big:n,MOST-k),p=k*9,ox=c.X-X,oz=c.Z-Z,a=A.array;a.set(count===n?F:F.subarray(0,count*9),p);BU.set(count===n?U:U.subarray(0,count*2),k*2);for(let j=0,q=p;j<count;j++,q+=9){a[q]+=ox;a[q+2]+=oz}k+=count
  }
  pool.instanceCount=stats.boxes=k;fittings.visible=k>0;fittings.position.set(X,0,Z);for(const [b,w] of [[A,9],[B,8]]){b.clearUpdateRanges();b.addUpdateRange(0,k*w);b.needsUpdate=true}
  Object.assign(last,{x,z,a:fx,b:fz,n:stats.cells})
 }

 // ---- Cells
 function finish(cell){
  const g=new T.BufferGeometry(),v=n,index=v/4*6,P=pos.slice(0,v*3);let x0=1e9,x1=-1e9,y1=0,z0=1e9,z1=-1e9;for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
  const bits=new T.InterleavedBuffer(new Uint8Array(pack.slice(0,v*5).buffer),20)
  g.setIndex(new T.BufferAttribute(v<=65532?order16.slice(0,index):order.slice(0,index),1));g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(turnOf.slice(0,v).buffer),4,true));g.setAttribute('span',new T.BufferAttribute(span.slice(0,v*4),4))
  for(const [i,k] of ['grid','open','look','tint','trim'].entries())g.setAttribute(k,new T.InterleavedBufferAttribute(bits,4,i*4,i>2))
  g.boundingBox=new T.Box3(new T.Vector3(x0,-.2,z0),new T.Vector3(x1,y1,z1));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
  const o=new T.Mesh(g,wall);o.custom=true;o.castShadow=o.receiveShadow=true;o.position.set(cell.X,0,cell.Z);o.updateMatrix();o.matrixAutoUpdate=false
  if(cell.mesh){cell.root.remove(cell.mesh);cell.mesh.geometry.dispose()}cell.mesh=v?o:null;if(v)cell.root.add(o)
 }
 const open=(h,c)=>{if(!h.q)return;if(!decide(h)){h.faces=null;return}raise(h,c.X,c.Z);porch(h,c.X,c.Z);fence(h,c.X,c.Z,c)}
 function forget(c){for(const h of c.list)each(h,k=>{const l=buckets.get(k);if(l){const i=l.indexOf(h);if(i>=0)l.splice(i,1);if(!l.length)buckets.delete(k)}});for(const k of c.claims)claims.delete(k);if(homes.get(c.key)===c)homes.delete(c.key)}
 let job=null
 function work(x,z,until){
  // Roads past the edge of the loaded map can change which way a house faces, so outer cells are done again once they are inside.
  const ci=floor(x/160),cj=floor(z/160)
  for(const c of homes.values()){if(!c.root.parent&&c.added){forget(c);if(job===c)job=null}else if(c.rim&&c.done&&max(abs(c.i-ci),abs(c.j-cj))<2&&!queue.includes(c)){c.rim=false;queue.push(c)}}
  while(job||queue.length){
   if(!job){queue.sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z));job=queue.shift();if(!homes.has(job.key)){job=null;continue}job.at=0;job.rim=max(abs(job.i-ci),abs(job.j-cj))>1;n=0;for(const h of job.list)h.record=null}
   while(job.at<job.list.length){open(job.list[job.at++],job);if(n>CAP-2500)break;if(job.at%4===0&&performance.now()>until)return}
   finish(job);job.done=true;stats.cells++;job=null;if(performance.now()>until)return
  }
 }
 return {
  stats,
  build(cell){
   const c={key:cell.key,i:cell.i,j:cell.j,X:cell.i*160,Z:cell.j*160,x:cell.i*160+80,z:cell.j*160+80,root:cell.root,list:[],claims:[],done:false,rim:false,added:false}
   for(const q of cell.items)if(q.k==='b'&&q.p.length>2&&!street?.ownsHouse(q)){const h=note(q);if(h){c.list.push(h);each(h,k=>{const l=buckets.get(k);l?l.push(h):buckets.set(k,[h])})}}
   homes.set(c.key,c);queue.push(c);seen++;return true
  },
  // Called every frame with the car's place. Keeps to about a millisecond and a half once the game is running.
  update(x,z){
   const from=performance.now();for(const c of homes.values())if(c.root.parent)c.added=true
   if(seen<25)return // the first 25 cells are noted together, so neighbours are known before anything is drawn
   work(x,z,settled?from+1.3:Infinity)
   const p=cam.position,e=cam.matrixWorld.elements,here=p.y>0,X=here?p.x:x,Z=here?p.z:z,l=hypot(e[8],e[10])||1,fx=here?-e[8]/l:0,fz=here?-e[10]/l:0;uniforms.eye.value.set(X,2,Z)
   if(hypot(X-last.x,Z-last.z)>6||fx*last.a+fz*last.b<.96||last.n!==stats.cells||wants)gather(X,Z,fx,fz,settled?from+1.6:Infinity)
   if(seen>=25&&!queue.length&&!job)settled=true
   const ms=performance.now()-from;stats.ms+=ms;if(settled&&here)stats.worst=max(stats.worst,ms)
  }
 }
}
