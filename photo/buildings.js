// Buildings for the whole map, made from the map outline alone.
// Each outline gets a kind, a height and colours from its place, its size, the road it faces and its map number, so it looks the
// same on every visit. Walls and roofs of a cell are one mesh. Parts that stand proud of a wall come from one shared set of boxes
// around the car. Work is spread over frames: build() only notes the outlines, update() does a slice of it each frame.
import * as T from 'three'
import {createFacades,dice,STOCK} from './facade.js'
import {hex,list,PAINT,WALL,GROUND,SKIN,MARK,BOX,bytes,near5,plane,crate,panel,wallFace,written,full,clear,cut,only} from './pen.js'
import {createLandmarks,taken} from './landmarks.js'
import {createFences} from './fences.js'
const {hypot,sin,cos,abs,min,max,floor,round,ceil,atan2,PI}=Math

// House paints as they are on the street: strong, and often two on one building. The shader squares them, so white is about .68.
const TONE=Object.fromEntries(Object.entries({white:'d6d4cb cfccc1 dad8d0 c9c7bf',cream:'d6c9a0 d2c08c dacda9 cbb784',yellow:'cfa347 d4b058 c4973d d9bd6c',peach:'cc9070 c58a6a d2a080',brick:'a8563b b2623f 98493a',pink:'c68e90 bd7d85',sky:'88a9c4 7598bb a0b8ca',blue:'2d5894 24467f 3869a4 1e3a69',
 sand:'cbba94 c3ad82 d0c3a2 b9a57f b5a88e',mint:'8aaa88 7b9c79 a3b88f',green:'2d5a45 3a684c 47745a',grey:'989a99 80858a adada8',slate:'424950 53606a 3a4046',red:'a12628 8c2226 ad382e',brown:'5d3d2a 6b4a33',bare:'8f8b80 979287 87837a'}).map(([k,v])=>[k,list(v)]))
// Which second paint goes with which first one.
const MATE={white:['blue','red','slate','brick','green','grey','yellow','brown'],cream:['brown','brick','green','red','white','peach'],yellow:['white','brown','red','blue'],peach:['white','brown','brick'],brick:['cream','white'],pink:['white','brown'],sky:['white','blue','slate'],blue:['white','sky','yellow','grey'],mint:['white','green','cream'],green:['white','cream','yellow'],grey:['white','red','slate','yellow'],sand:['white','brown','brick','grey'],bare:['white','grey'],slate:['red','white','yellow','grey'],red:['slate','white','grey']}
const SOUK=new Set([BOX.sign,BOX.awning,BOX.tin,BOX.blade])
const COAT={souk:{cream:15,white:12,yellow:12,blue:10,sky:13,pink:9,brick:7,mint:8,red:6,slate:4,peach:7,green:7,grey:6},shop:{white:18,cream:18,yellow:12,blue:12,sky:8,green:6,brick:6,grey:7,mint:5,pink:4,peach:6,slate:4},house:{white:28,cream:26,yellow:9,peach:8,sky:6,mint:7,pink:5,grey:4,green:2,brick:4},flats:{white:32,cream:24,peach:8,sky:8,grey:9,yellow:7,mint:5,pink:5},
 // Within sight of the sea salt and sun leave pale, dusty walls, with a strong one only now and then.
 shore:{white:27,cream:18,sand:24,grey:14,bare:7,peach:3,yellow:2,sky:3,mint:3,blue:2,brick:2},
 public:{cream:24,white:20,yellow:16,sky:10,blue:10,green:8,mint:8,brick:4},office:{white:34,grey:20,cream:12,slate:12,blue:12,brick:8},clad:{blue:26,slate:26,red:18,white:16,grey:14}}
// The second paint: 0 none, 1 pillars, 2 floor bands, 3 panels under windows, 4 a frame, 5 the whole ground floor, 7 pierced blocks.
const PLAN={shop:{0:24,1:20,2:20,3:14,4:14,7:3},house:{0:60,5:14,2:12,1:8,3:6},flats:{0:24,1:22,2:30,3:24},public:{0:22,1:24,2:28,3:26},office:{0:24,1:26,2:26,4:16,7:4}}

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

export function createBuildings({s,cam,surf,street,near,shore,market,rails}){
 const {wall,hush,fit,shade,uniforms}=createFacades(surf);market?.stock(uniforms.pGoods.value)
 createLandmarks({s},wall,hush)
 const homes=new Map(),buckets=new Map(),large=[],queue=[],stats={slice:0,cells:0,ms:0,worst:0,boxes:0}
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

 // ---- Where shops stand
 // Parks: the small ones in the building's own map cell, and the large ones kept in the map of all Colombo.
 const ground=(into,P)=>{if(P.length<3)return;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z] of P){x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z)}if((x1-x0)*(z1-z0)>900)into.push({P,x0,x1,z0,z1})}
 ;(surf.map?.areas||[]).forEach(([k,v])=>{if(k!=='g')return;let x=0,z=0;const P=[];for(let i=0;i<v.length;i+=2)P.push([(x+=v[i])/2,(z+=v[i+1])/2]);ground(large,P)})
 function inPark(x,z,far,lists){
  for(const list of lists)for(const g of list){if(x<g.x0-far||x>g.x1+far||z<g.z0-far||z>g.z1+far)continue;if(inside(g.P,x,z))return true
   if(far>1)for(let i=0,j=g.P.length-1;i<g.P.length;j=i++){const a=g.P[j],b=g.P[i],u=b[0]-a[0],v=b[1]-a[1],t=max(0,min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1)));if(hypot(x-a[0]-u*t,z-a[1]-v*t)<far)return true}}
  return false
 }
 // How many mapped buildings stand within r metres. A shopping street has them packed close. Only the building's own map cell is
 // counted, scaled up at its edges, so the answer never depends on which cells happen to be loaded.
 function crowd(h,r){
  const c=h.cell,wide=min(h.x+r,c.X+160)-max(h.x-r,c.X),deep=min(h.z+r,c.Z+160)-max(h.z-r,c.Z);if(wide<r*.7||deep<r*.7)return 0
  let n=0;for(const o of c.list)if(o!==h&&abs(o.x-h.x)<r+o.r&&abs(o.z-h.z)<r+o.r&&hypot(o.x-h.x,o.z-h.z)-o.r<r)n++
  return n*4*r*r/(wide*deep)
 }
 // Shops need a through road, neighbours, and no park or big public building beside them.
 function trades(h,Z,road){
  if(Z==='pettah')return true;if(road<6||inPark(h.x,h.z,Z==='garden'?70:38,[h.cell.parks,large]))return false
  const n=crowd(h,42);return n>=(Z==='garden'?15:Z==='suburb'?road>=9?4:7:road>=9?6:10)
 }

 // ---- Kind, height and colours
 const draw=(h,salt)=>dice(h.q.id&0xffffff,salt,h.q.id>>>24)%1000/1000,choose=(table,v)=>{let sum=0;for(const k in table)sum+=table[k];v*=sum;for(const k in table)if((v-=table[k])<0)return k;return Object.keys(table)[0]},one=(a,v)=>a[floor(v*a.length)]
 const verge=w=>w>=9?2.1:w>6?1.5:1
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
  h.trade=false
  if(h.faces.length<3)return false
  // Long and short side of the outline, along its longest wall.
  const l=h.faces.reduce((a,b)=>b.L>a.L?b:a);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const [x,z] of P){const a=x*l.ux+z*l.uz,b=x*l.nx+z*l.nz;a0=min(a0,a);a1=max(a1,a);b0=min(b0,b);b1=max(b1,b)}
  h.long=max(a1-a0,b1-b0);h.short=min(a1-a0,b1-b0);h.fill=size/(h.long*h.short);h.size=size
  h.front??=l;const road=h.front.road,gap=h.front.gap,main=road>=9&&gap<11,measured=(q.tall||0)/2,mapped=parseInt(q.n)||(measured>19?round((measured-1.5)/3.3):0),slab=h.long/h.short
  let kind
  if(mapped>=6||size>520&&!mapped&&!measured&&(Z==='fort'||Z==='coast')&&rnd()<.42)kind=rnd()<(Z==='coast'?.3:.7)?'office':'flats'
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
  h.trade=trades(h,Z,road);if(kind==='shop'&&!h.trade)kind=size<30?'hut':size>420?'public':'house'
  h.kind=kind
  const tall={shop:()=>Z==='pettah'?h.short<3.4?1:odds(2,.16,3,.42,4,.3,5,.12):main?odds(1,.16,2,.42,3,.28,4,.1,5,.04):odds(1,.5,2,.42,3,.08),house:()=>size<62?odds(1,.85,2,.15):Z==='suburb'?odds(1,.56,2,.42,3,.02):odds(1,.3,2,.58,3,.12),hut:()=>1,
   flats:()=>size>420?odds(5,.3,6,.2,8,.25,11,.15,14,.1):odds(3,.35,4,.4,5,.2,6,.05),office:()=>size>600&&(Z==='fort'||Z==='coast')?odds(7,.3,10,.3,14,.25,19,.15):odds(3,.3,4,.35,5,.2,7,.15),colonial:()=>odds(2,.45,3,.4,4,.15),public:()=>odds(1,.2,2,.42,3,.28,4,.1),shed:()=>1}
  // A floor count on the map wins, then the measured height, then a likely one for its kind. Ground floor and floor heights match style().
  // Low buildings measure flatter than they are: mapped ones with 1, 2, 3 and 4 floors measure 5, 6, 7.5 and 11 m, so those have fixed limits.
  const [G,F]={shop:[4.3,3.05],house:[3.3,2.95],hut:[3.2,2.7],flats:[4.1,3.05],office:[5.3,3.5],colonial:[5.4,4.1],public:[3.8,3.3]}[kind]||[6,3.3],counted=kind==='shed'?measured<13?1:round(measured/3.3):measured<13.5?measured<5.5?1:measured<6.8?2:measured<9?3:4:round((measured-G)/F)+1
  h.floors=min(46,mapped||(measured?counted:tall[kind]()));if(h.floors>4&&(kind==='house'||kind==='hut'||kind==='shed'))h.kind='flats';else if(kind==='hut'&&h.floors>1)h.kind=h.trade?'shop':'house'
  h.measured=measured
  style(h);return true
 }
 const salted=(c,k)=>{const v=[c&255,c>>8&255,c>>16&255],l=v[0]*.32+v[1]*.58+v[2]*.1,w=[1.03,1,.93],m=v.map((q,i)=>Math.round(min(255,q+(l*w[i]-q)*k)));return (c&0xff000000|m[2]<<16|m[1]<<8|m[0])>>>0}
 const imul=id=>Math.imul(id|0,2654435761)>>>0

 // Turns the kind into wall patterns. front, side and rear describe the faces; roof picks the top.
 function style(h){
  const {kind,floors}=h,Z=h.zone,main=h.front.road>=9&&h.trade,S=h.S=floor(rnd()*256)
  h.age=floor(255*min(1,(Z==='pettah'?.45:Z==='garden'||Z==='fort'?.12:.25)+rnd()*rnd()*.85));h.frame=odds(0,.34,1,.3,2,.2,3,.16);h.trim=pick(PAINT.trim);h.parapet=.8;h.over=0;h.rail=odds('solid',.45,'bars',.45,'glass',.1);h.cool=.2
  let marks=h.frame,upper=WALL.window,ground=GROUND.same,bay=3.1,a=.85,d=.95,D=2.25,deep=.2,cols=3,G=3.05,F=3.05,roof='flat',tint=pick(PAINT.house),side=null
  if(kind==='shop'){
   tint=pick(rnd()<(Z==='pettah'?.45:.2)?PAINT.bright:PAINT.shop);ground=GROUND.shops;G=3.95;marks|=(rnd()<.55?MARK.ledge:0)|(rnd()<.3?MARK.grille:0);upper=floors<2?WALL.window:odds(WALL.window,.66,WALL.balcony,.12,WALL.strip,.12,WALL.loggia,.1);bay=odds(2.6,.4,3.1,.4,3.8,.2);a=odds(.6,.35,.9,.45,1.15,.2)
   if(floors<5&&(h.front.L>8.5&&Z==='pettah'||rnd()<.12))marks|=MARK.patch;if(rnd()<.45)side=pick(PAINT.bare);if(floors<3&&rnd()<.5)roof=odds('tin',.6,'fibre',.4);h.cool=Z==='pettah'?.46:.24
  }else if(kind==='house'){
   ground=GROUND.house;G=F=2.95;marks|=(rnd()<.62?MARK.ledge:0)|(rnd()<.6?MARK.grille:0)|(rnd()<.14?MARK.surround:0)|(rnd()<.1?MARK.dado:0);bay=3.3;a=odds(.6,.4,.85,.45,1.1,.15);cols=a>1?4:a>.7?3:2;h.age=floor(h.age*.8)
   roof=Z==='garden'?odds('clay',.72,'flat',.28):odds('clay',.56,'fibre',.14,'tin',.1,'flat',.2);if(floors===1&&roof==='flat'&&rnd()<.5)h.stubs=true;h.cool=.12;if(rnd()<.18)side=pick(PAINT.bare);if(Z==='garden')tint=pick(PAINT.pale);if(floors>1&&rnd()<.3)upper=WALL.balcony
  }else if(kind==='hut'){roof=odds('tin',.6,'fibre',.3,'flat',.1);G=F=2.7;ground=main||Z==='pettah'&&h.front.gap<12?GROUND.shops:GROUND.house;bay=2.6;a=.5;cols=2;if(ground===GROUND.shops)G=3.6;if(rnd()<.4)tint=pick(PAINT.bare);h.cool=0}
  else if(kind==='flats'){tint=pick(rnd()<.5?PAINT.pale:PAINT.shop);upper=odds(WALL.balcony,.52,WALL.loggia,.3,WALL.window,.18);bay=odds(3.6,.4,4.2,.4,4.8,.2);a=1.05;ground=main?odds(GROUND.shops,.45,GROUND.lobby,.3,GROUND.open,.25):odds(GROUND.open,.45,GROUND.lobby,.3,GROUND.same,.25);G=ground===GROUND.same?3.05:3.6;h.cool=.3;marks|=rnd()<.4?MARK.ledge:0;h.age=floor(h.age*.7)}
  else if(kind==='office'){
   const glass=rnd()<(floors>6?.62:.34);tint=pick(glass?PAINT.glass:PAINT.pale);upper=glass?WALL.curtain:odds(WALL.strip,.62,WALL.window,.38);ground=main&&rnd()<.4?GROUND.shops:GROUND.lobby;G=4.2;F=3.5;bay=glass?4.4:3.4;a=glass?1:upper===WALL.strip?bay/2-.02:1.2;d=glass?.75:.95;D=glass?3.3:2.55;deep=.22;h.age=floor(h.age*.5);h.cool=glass?0:.12;h.parapet=1.1;marks=(glass?2:h.frame)|(upper===WALL.window?MARK.ledge:0)
  }else if(kind==='colonial'){tint=pick(rnd()<.24?PAINT.brick:PAINT.stone);h.trim=hex('#ece5d4');upper=odds(WALL.arch,.55,WALL.window,.45);marks=(rnd()<.6?1:0)|MARK.surround;ground=main&&rnd()<.6?GROUND.arcade:GROUND.same;G=4.4;F=4.1;bay=3.3;a=.62;d=.85;D=upper===WALL.arch?2.5:3;deep=.32;cols=2;h.parapet=1;if(rnd()<.35)roof='clay';h.cool=.06}
  else if(kind==='public'){tint=pick(PAINT.pale);upper=odds(WALL.corridor,.68,WALL.window,.32);ground=GROUND.same;G=F=3.3;bay=3.3;a=upper===WALL.corridor?bay/2-.16:.95;d=.95;D=upper===WALL.corridor?2.85:2.3;deep=upper===WALL.corridor?2:.2;roof=odds('fibre',.45,'clay',.3,'tin',.25);h.cool=.06;h.trim=pick(PAINT.trim)}
  else if(kind==='shed'){tint=pick(rnd()<.5?PAINT.pale:PAINT.bare);G=F=h.measured>4&&h.measured<13?h.measured:h.short>16?6:4.6;ground=GROUND.shutters;upper=WALL.none;roof=odds('tin',.7,'fibre',.3);h.cool=0}
  // Paint. Chosen from the building's own number, so a change here never moves a wall or a window.
  const seaside=Z==='coast'&&h.x-shore(h.z)<320,coat=draw(h,11),glassy=upper===WALL.curtain,big=(kind==='shop'||kind==='office'&&!glassy)&&main&&h.size>150&&floors>1&&floors<6&&draw(h,12)<(h.size>330?.6:.34);let plan=0
  if(kind!=='colonial'&&kind!=='shed'&&!glassy){
   const table=COAT[big?'clad':seaside?'shore':Z==='pettah'&&kind==='shop'?'souk':kind==='hut'?'house':kind],base=choose(Z==='garden'&&!big?{white:50,cream:34,yellow:8,peach:5,mint:3}:table,coat);tint=one(TONE[base],draw(h,13));const mate=one(MATE[base],draw(h,14))
   plan=big?6:kind==='hut'?0:+choose(PLAN[kind]||PLAN.house,draw(h,15));if(Z==='garden'&&plan>3)plan=0;if(plan===7&&floors<2)plan=4
   h.trim=plan||draw(h,16)<.34?one(TONE[mate],draw(h,17)):one(TONE[draw(h,18)<.7?'white':'cream'],draw(h,17));if(kind==='house'||kind==='hut'||kind==='public')if(!plan&&draw(h,19)<.3){marks|=MARK.dado;h.trim=one(TONE[mate],draw(h,17))}
   if(big){upper=WALL.none;roof='flat';marks&=~(MARK.patch|MARK.ledge|MARK.surround)}
   if(plan===7)h.trim=one(TONE[draw(h,22)<.7?'white':'cream'],draw(h,17));if(kind==='hut'&&draw(h,20)<.3)tint=one(TONE.bare,coat);side=draw(h,21)<(kind==='shop'?Z==='pettah'?.1:.3:kind==='house'?.1:.05)?one(TONE.bare,coat):draw(h,21)<.5&&kind==='shop'?one(TONE.white,coat):null
  }else if(kind==='shed')tint=one(TONE[choose({bare:40,cream:16,white:16,green:8,sky:10,grey:10},coat)],draw(h,13))
  // Sea air takes the strength out of every paint, and most out of the strongest.
  if(seaside&&!glassy){tint=salted(tint,.42);h.trim=salted(h.trim,.34);if(side)side=salted(side,.3)}
  h.plan=plan;h.big=big
  if(h.short>19&&(roof==='clay'||roof==='fibre'&&kind!=='public'))roof='flat'
  if(roof!=='flat'&&h.P.length>4&&h.fill<.55)roof='flat'
  if(roof!=='flat'){h.parapet=0;h.over=kind==='shed'?.5:h.short<5?.4:.75}
  if(kind==='shop'&&roof!=='flat'){h.over=.35}
  if(upper===WALL.balcony){a=min(bay/2-.5,1.25);d=.06;D=2.3;cols=3}if(upper===WALL.loggia){a=bay/2-.18;d=.04;D=F-.42;deep=1.4}
  Object.assign(h,{marks,upper,ground,bay,a,d,D,deep,cols,G:floors>1?G:max(G,ground===GROUND.shops?G:F),F,roof,tint,side})
  h.H=h.G+(floors-1)*F
  for(const f of h.faces){
   const show=f===h.front||f.road&&f.gap<(Z==='pettah'?25:9)&&!f.hidden;f.k=max(1,round(f.L/bay));f.seed=S+round(f.ux*40)+round(f.uz*23)*3&255;f.marks=marks;f.tint=tint;f.plan=h.plan;f.ground=GROUND.same;f.up=upper;f.a=a;f.d=d;f.D=D;f.deep=deep;f.cols=cols
   if(show)f.ground=ground===GROUND.house&&f!==h.front?GROUND.same:ground
   else{
    f.marks=f.marks&~(MARK.patch|MARK.ledge)|(kind==='house'||kind==='public'||kind==='flats'&&!f.hidden||h.size>330&&!f.hidden?0:MARK.sparse);if(kind==='house')f.marks|=marks&MARK.ledge;if(side){f.tint=side;f.plan=0}if(f.plan===6||f.plan===7||f.plan===4)f.plan=0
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
   wallFace(f.A[0]-X,f.A[1]-Z,f.B[0]-X,f.B[1]-Z,-.12,top,f.nx,f.nz,f.L,H,f.ground||h.floors>1?G:H,bytes(f.k,h.floors,f.up,f.ground|f.plan<<3),bytes(near5(f.a),near5(f.d),near5(f.D),near5(f.deep)),bytes(f.seed,f.marks,age,near5(h.over)),f.tint|near5(h.parapet)<<24,h.trim|f.cols<<24)
  }
  const Q=P.map(([x,z])=>[x-X,z-Z])
  // A narrow cement path runs round the foot of a house, so walls do not grow straight out of the grass.
  if(h.kind!=='shop'){const E=spread(Q,.65);for(const f of h.faces){const i=P.indexOf(f.A),j=(i+1)%P.length;if(!f.hidden)plane(SKIN.paving,hex('#9b958a'),S,age,E[i][0],.006,E[i][1],E[j][0],.006,E[j][1],Q[j][0],.006,Q[j][1],Q[i][0],.006,Q[i][1])}}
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
  const c=PAINT.tank[S%4],r=.62+S%3*.09,Y=y+1.25,k=9;let px=x+r,pz=z;only(1)
  for(let i=1;i<=k;i++){const a=-i/k*PI*2,qx=x+cos(a)*r,qz=z+sin(a)*r;plane(SKIN.tank,c,S,0,px,y,pz,qx,y,qz,qx,Y,qz,px,Y,pz);plane(SKIN.tank,c,S,0,px,Y,pz,qx,Y,qz,x+(qx-x)*.35,Y+.3,z+(qz-z)*.35,x+(px-x)*.35,Y+.3,z+(pz-z)*.35);px=qx;pz=qz}
  crate(SKIN.tank,c,S,0,x,z,1,0,.5,.5,Y+.28,Y+.36)
  only(2);crate(SKIN.tank,c,S,0,x,z,1,0,r*1.75,r*1.75,y,Y+.16);only(0)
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
 // Paved ground between a shop or office and the pavement.
 const paved=(h,a,b,c,d,X,Z)=>{const y=.004+abs(h.q.id%9)*.0017;plane(SKIN.paving,hex(['#a39c8e','#948e83','#aaa08c','#8c8880'][h.S%4]),h.S,h.age,a[0]-X,y,a[1]-Z,b[0]-X,y,b[1]-Z,c[0]-X,y,c[1]-Z,d[0]-X,y,d[1]-Z)}
 function apron(h,X,Z){
  const f=h.front;if(!f.R||f.gap>11||h.kind==='house'||h.kind==='hut'||h.kind==='public')return
  const m=verge(f.R.w)-.25,out=p=>{const g=f.gap*.5,k=near(p[0]+f.nx*g,p[1]+f.nz*g);return max(0,min(10,(k.R?k.best+g:f.gap)-m))},a=out(f.A),b=out(f.B);if(a+b<.5)return
  paved(h,[f.A[0]+f.nx*a,f.A[1]+f.nz*a],[f.B[0]+f.nx*b,f.B[1]+f.nz*b],f.B,f.A,X,Z)
 }
 const fences=createFences({near,occupied,street,rails,verge,inPark,large,tools:{rnd,pick,odds,paved},paints:{gate:list('2f3a3c 5b3424 24303c 6b7070 343230 26402f 7c2a22'),wall:(h,kind)=>{
  const v=draw(h,31),w=draw(h,32),base=kind===2?'white':choose({cream:28,white:24,yellow:9,green:9,brick:9,grey:7,peach:6,bare:8},v);return {tint:kind===2?one(list('cbc7bb bfbbad d2cec3'),w):kind===3?one(PAINT.tin,w):draw(h,33)<.3&&!h.side?h.tint:one(TONE[base],w),cope:one(TONE[base==='bare'||draw(h,34)<.4?'bare':one(MATE[base]||['white'],w)],v)}}}})

 // ---- Parts that stand proud of the walls. Written once per building when the car first comes near it.
 const LIMIT=900,placeF=new Float32Array(LIMIT*9),lookF=new Uint32Array(LIMIT*2);let m=0
 function box(f,X,Z,kind,art,reach,tint,u,y,out,w,t,d,drop=0){
  if(m>=LIMIT)return;const k=m*9;placeF[k]=f.A[0]+f.ux*u-X;placeF[k+1]=y;placeF[k+2]=f.A[1]+f.uz*u-Z;placeF[k+3]=atan2(f.uz,f.ux);placeF[k+4]=w;placeF[k+5]=t;placeF[k+6]=d;placeF[k+7]=out;placeF[k+8]=drop
  lookF[m*2]=tint;lookF[m*2+1]=bytes(kind,art,reach>100?reach*.82|0:reach,floor(rnd()*255));m++
 }
 function dress(h,X,Z){
  m=0;seed=imul(h.q.id^0x5bd1e995)%2147483646+1;rnd();const {H,G,F,trim,tint}=h,top=H+h.parapet,white=hex('#d9d7cf'),pipe=pick(list('b9b7ae 8c8f8c cfcabb'))
  let big=0;const souk=h.zone==='pettah' // its boards and awnings come from market.js
  for(const stage of [0,1]){
   for(const f of h.faces){
    if(f.up===WALL.none&&!f.ground)continue
    const show=f.ground>0||f===h.front,put=(...a)=>box(f,X,Z,...a),far=(...a)=>{if(!stage&&!(souk&&SOUK.has(a[0])))put(...a)},close=(...a)=>{if(stage)put(...a)},mid=f.L/2
    if(h.parapet>.1)far(BOX.plaster,0,130,trim,mid,top-.1,0,f.L+.12,.1,.07)
    if(show&&f.marks&MARK.ledge)for(let j=1;j<h.floors;j++)close(BOX.plaster,0,70,trim,mid,G+(j-1)*F-.06,0,f.L,.12,.07)
    if(f.L>4)for(const u of show?[.2,f.L-.2]:[.22])close(BOX.metal,0,60,pipe,u,.1,0,.085,top-.2,.1)
    if(f.ground===GROUND.shops){
     const k=max(1,floor(f.L/4.6+.5)),w=f.L/k;far(BOX.plaster,0,160,one(TONE.bare,rnd()),mid,G-.02,0,f.L+.04,.14,1.1)
     const tin=list('8f9899 7c807f 6a5a4c 5f7d6e 4d6c8c 84503f'),canvas=list('8f2b26 24594a 27486f a07a2f 2f5f7c 94492a 6b6f72 b9b3a2')
     for(let i=0;i<k;i++){
      const c=(i+.5)*w,r=dice(i,0,f.seed),tile=r&255,sells=+STOCK[tile%48],state=sells===4?0:sells===5?min(.5,(r>>>8&255)/255):(r>>>8&255)/255,v=rnd()
      // Boards: one under the slab, and often a second on top of it for the business upstairs. They are never all one size.
      far(BOX.sign,tile%48,160,0,c,2.93,0,w-.1-rnd()*.25,G-3.06,.1+rnd()*.2);if(v>.5&&!h.big){const tall=.7+rnd()*.8,W=w*(.55+rnd()*.42);far(BOX.sign,(tile+7+floor(rnd()*30))%48,160,0,c+(w-W)*(rnd()-.5)*.9,G+.12+rnd()*.12,.06+rnd()*.3,W,min(tall,h.floors>1?1.5:.9),.1)}
      close(BOX.plaster,0,70,trim,i*w+.1,0,0,.2,2.9,.1);if(i===k-1)close(BOX.plaster,0,70,trim,f.L-.1,0,0,.2,2.9,.1)
      const q=rnd();if(q<.24)far(BOX.tin,0,140,pick(tin),c,2.84,.14,w-.05,.04,1.5+rnd()*.9,.34+rnd()*.25);else if(q<.46)far(BOX.awning,rnd()<.5?1:0,140,pick(canvas),c,2.84,.16,w-.15,.05,1.4+rnd()*.5,.5)
      if(rnd()<.2)far(BOX.blade,floor(rnd()*48),150,0,i*w+.1,G+.05+rnd()*.4,.12,.1,.5+rnd()*.25,1.3+rnd()*.5)
      if(state>=.6){let u=c-w/2+.35;for(let b=0;b<7&&u<c+w/2-.4;b++){const s=.34+rnd()*.26,edge=abs(u+s/2-c)/w;if(rnd()<(edge>.22?.9:.3)){const t=.28+rnd()*.34,out=.06+rnd()*.25,deep=.34+rnd()*.25;close(BOX.crate,floor(rnd()*32),65,0,u+s/2,.11,out,s,t,deep);if(edge>.3&&rnd()<.6)close(BOX.crate,floor(rnd()*32),65,0,u+s/2+.03,.11+t,out,s*.92,.26+rnd()*.3,deep*.9)}u+=s+.03+rnd()*.12}}
      close(BOX.plaster,0,60,hex('#8d887c'),c,-.05,0,w-.06,.16,.5)
     }
     if(h.big){const W=min(f.L*.5,8.5),T=min(W*.3,H-G-.8);if(W>2.5&&T>.7)far(BOX.sign,floor(rnd()*48),190,0,W/2+.5+rnd()*(f.L-W-1),G+.3+rnd()*(H-G-T-.5),.04,W,T,.22)}
     else if(h.floors>1&&rnd()<.34){const W=min(f.L-.6,2.4+rnd()*2.6),y=G+.35+floor(rnd()*(h.floors-1))*F;if(W>1.8)far(BOX.sign,floor(rnd()*48),170,0,W/2+.3+rnd()*(f.L-W-.6),y+.4,.05,W,W*.28,.16)}
     if(h.roof==='flat'&&h.floors<5&&f.L>5&&rnd()<.16){const W=min(f.L-1,3.5+rnd()*3);far(BOX.sign,floor(rnd()*48),190,0,W/2+.5+rnd()*(f.L-W-1),top+.35,-.2,W,W*.36,.12);for(const o of [-.35,.35])far(BOX.metal,0,120,hex('#55585a'),f.L/2+W*o*.5,top-.1,-.25,.07,.7,.07)}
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
   if(!stage){for(const r of h.rails||[])box(r,X,Z,BOX.bars,0,150,r.k,r.c,r.y,-.03,r.l,r.high,.06);big=m}
  }
  h.record={F:placeF.slice(0,m*9),U:lookF.slice(0,m*2),n:m,big}
 }

 // ---- The boxes around the car, drawn in one go.
 const MOST=14000,cube=new T.BoxGeometry().translate(0,.5,.5),pool=new T.InstancedBufferGeometry();pool.setIndex(Array.from(cube.index.array.subarray(0,30))); // the last face lies against the wall
 for(const k of ['position','normal','uv'])pool.setAttribute(k,cube.attributes[k])
 const A=new T.InstancedInterleavedBuffer(new Float32Array(MOST*9),9),B=new T.InstancedInterleavedBuffer(new Uint8Array(MOST*8),8),BU=new Uint32Array(B.array.buffer);A.setUsage(T.DynamicDrawUsage);B.setUsage(T.DynamicDrawUsage)
 pool.setAttribute('spot',new T.InterleavedBufferAttribute(A,4,0));pool.setAttribute('size',new T.InterleavedBufferAttribute(A,3,4));pool.setAttribute('push',new T.InterleavedBufferAttribute(A,2,7));pool.setAttribute('hue',new T.InterleavedBufferAttribute(B,4,0,true));pool.setAttribute('sort',new T.InterleavedBufferAttribute(B,4,4));pool.instanceCount=0
 const fittings=new T.Mesh(pool,fit);fittings.customDepthMaterial=shade;fittings.castShadow=fittings.receiveShadow=true;fittings.frustumCulled=false;fittings.renderOrder=.9;s.add(fittings)
 // The sun's shadow picture reaches less far than the eye, so only the nearest boxes, which come first, go into it.
 let shaded=0;fittings.onBeforeShadow=()=>{pool.instanceCount=shaded};fittings.onAfterShadow=()=>{pool.instanceCount=stats.boxes}
 const last={x:1e9,z:0,a:0,b:0,n:-1};let wants=0,before=null
 const away=(c,x,z)=>hypot(max(abs(c.x-x)-80,0),max(abs(c.z-z)-80,0))
 // How far a house is, or very far when it lies behind.
 const reach=(h,x,z,fx,fz)=>{const dx=h.x-x,dz=h.z-z,d=hypot(dx,dz)-h.r;return d>48&&dx*fx+dz*fz<-h.r-d*.1?1e9:d}
 // also: the second eye of the two-player race, {x,z,fx,fz}. Both halves are drawn from one list.
 function gather(x,z,fx,fz,until,also){
  const list=[];wants=0
  for(const c of homes.values())if(c.mesh){const g=c.mesh.geometry,[a,b]=away(c,x,z)>170&&(!also||away(c,also.x,also.z)>170)?g.userData.far:g.userData.near;g.setDrawRange(a,b)}
  for(const c of homes.values())if(c.done&&(abs(c.x-x)<270&&abs(c.z-z)<270||also&&abs(c.x-also.x)<270&&abs(c.z-also.z)<270))for(const h of c.list){
   const d=also?min(reach(h,x,z,fx,fz),reach(h,also.x,also.z,also.fx,also.fz)):reach(h,x,z,fx,fz);if(!h.faces||d>140)continue
   if(!h.record){if(performance.now()>until){wants++;continue}dress(h,c.X,c.Z);stats.dressed=(stats.dressed||0)+1}
   list.push(h,d,c)
  }
  const X=round(x/160)*160,Z=round(z/160)*160;let k=0
  for(const close of [true,false]){for(let i=0;i<list.length;i+=3){
   if(list[i+1]<78!==close)continue
   const {F,U,n,big}=list[i].record,c=list[i+2],count=min(list[i+1]>90?big:n,MOST-k),p=k*9,ox=c.X-X,oz=c.Z-Z,a=A.array;a.set(count===n?F:F.subarray(0,count*9),p);BU.set(count===n?U:U.subarray(0,count*2),k*2);for(let j=0,q=p;j<count;j++,q+=9){a[q]+=ox;a[q+2]+=oz}k+=count
  }if(close)shaded=k}
  pool.instanceCount=stats.boxes=k;fittings.visible=k>0;fittings.position.set(X,0,Z);for(const [b,w] of [[A,9],[B,8]]){b.clearUpdateRanges();b.addUpdateRange(0,k*w);b.needsUpdate=true}
  Object.assign(last,{x,z,a:fx,b:fz,n:stats.cells});before=also&&{...also}
 }

 // ---- Cells
 function finish(cell){
  market?.finish(cell)
  if(!written()){if(cell.mesh){cell.root.remove(cell.mesh);cell.mesh.geometry.dispose();cell.mesh=null}return}
  const g=cut()
  const o=new T.Mesh(g,wall);o.custom=true;o.castShadow=o.receiveShadow=true;o.position.set(cell.X,0,cell.Z);o.updateMatrix();o.matrixAutoUpdate=false
  // The same triangles are laid down in depth first, so the costly wall surface is worked out once for each pixel.
  const under=new T.Mesh(g,hush);under.renderOrder=-1;under.raycast=()=>{};under.matrixAutoUpdate=false;o.add(under);o.renderOrder=1 // after cars and trees, which hide much of it
  if(cell.mesh){cell.root.remove(cell.mesh);cell.mesh.geometry.dispose()}cell.mesh=o;cell.root.add(o)
 }
 const open=(h,c)=>{if(!h.q)return;if(!decide(h)){h.faces=null;return}raise(h,c.X,c.Z);market?.front(h,c);apron(h,c.X,c.Z);porch(h,c.X,c.Z);fences.around(h,c.X,c.Z,c)}
 function forget(c){for(const h of c.list)each(h,k=>{const l=buckets.get(k);if(l){const i=l.indexOf(h);if(i>=0)l.splice(i,1);if(!l.length)buckets.delete(k)}});fences.forget(c);if(homes.get(c.key)===c)homes.delete(c.key)}
 let job=null
 function work(x,z,until,also){
  // Roads past the edge of the loaded map can change which way a house faces, so outer cells are done again once they are inside.
  const ci=floor(x/160),cj=floor(z/160),ring=c=>{const d=max(abs(c.i-ci),abs(c.j-cj));return also?min(d,max(abs(c.i-floor(also.x/160)),abs(c.j-floor(also.z/160)))):d},off=c=>{const d=hypot(c.x-x,c.z-z);return also?min(d,hypot(c.x-also.x,c.z-also.z)):d}
  for(const c of homes.values()){if(!c.root.parent&&c.added){forget(c);if(job===c)job=null}else if(c.rim&&c.done&&ring(c)<2&&!queue.includes(c)){c.rim=false;queue.push(c)}}
  while(job||queue.length){
   if(!job){queue.sort((a,b)=>off(a)-off(b));job=queue.shift();if(!homes.has(job.key)){job=null;continue}job.at=0;job.rim=ring(job)>1;clear();for(const h of job.list)h.record=null}
   while(job.at<job.list.length){open(job.list[job.at++],job);if(full())break;if(job.at%4===0&&performance.now()>until)return}
   finish(job);job.done=true;stats.cells++;job=null;if(performance.now()>until)return
  }
 }
 stats.walls=fences.claims
 return {
  stats,eye:uniforms.eye.value,get busy(){return !!(job||queue.length||wants)},
  build(cell){
   const c={key:cell.key,i:cell.i,j:cell.j,X:cell.i*160,Z:cell.j*160,x:cell.i*160+80,z:cell.j*160+80,root:cell.root,list:[],claims:[],parks:[],done:false,rim:false,added:false}
   for(const q of cell.items)if(q.k==='g')ground(c.parks,q.p)
   for(const q of cell.items)if(q.k==='b'&&q.p.length>2&&!street?.ownsHouse(q)&&!taken.has(q.id)){const h=note(q);if(h){h.cell=c;c.list.push(h);each(h,k=>{const l=buckets.get(k);l?l.push(h):buckets.set(k,[h])})}}
   homes.set(c.key,c);queue.push(c);seen++;return true
  },
  // main.js used to set plain roadside boxes here. The photo look has none: every building comes from the map, and only the Pettah market has stalls.
  stall:()=>true,
  // Called every frame with the car's place. Keeps to about a millisecond and a half once the game is running.
  update(x,z,eyes){
   const from=performance.now();for(const c of homes.values())if(c.root.parent)c.added=true
   if(seen<25)return // the first 25 cells are noted together, so neighbours are known before anything is drawn
   work(x,z,settled?from+1.3:Infinity,eyes?.[1])
   if(eyes){ // two players
    const [p,q]=eyes,turned=(e,x,z,a,b)=>hypot(e.x-x,e.z-z)>9||e.fx*a+e.fz*b<.96
    if(turned(p,last.x,last.z,last.a,last.b)||!before||turned(q,before.x,before.z,before.fx,before.fz)||last.n!==stats.cells||wants)gather(p.x,p.z,p.fx,p.fz,settled?from+1.6:Infinity,q)
    if(seen>=25&&!queue.length&&!job)settled=true
    return
   }
   const p=cam.position,e=cam.matrixWorld.elements,here=p.y>0,X=here?p.x:x,Z=here?p.z:z,l=hypot(e[8],e[10])||1,fx=here?-e[8]/l:0,fz=here?-e[10]/l:0;uniforms.eye.value.set(X,2,Z)
   if(hypot(X-last.x,Z-last.z)>6||fx*last.a+fz*last.b<.96||last.n!==stats.cells||wants)gather(X,Z,fx,fz,settled?from+1.6:Infinity)
   if(seen>=25&&!queue.length&&!job)settled=true
   const ms=performance.now()-from;stats.ms+=ms;if(settled&&here)stats.worst=max(stats.worst,ms)
  }
 }
}
