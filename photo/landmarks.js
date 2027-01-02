// The famous buildings, drawn with the same wall surface as the houses. Shapes are made here; nothing is copied from a model.
// Their outlines are left out of the ordinary building maker, so nothing stands twice in one place.
import * as T from 'three'
import {hex,bytes,near5,WALL,GROUND,SKIN,plane,crate,wallFace,sheet,clear,cut} from './pen.js'
const {sin,cos,PI,hypot,min,max,round,floor}=Math
// Map numbers of outlines that a landmark replaces.
export const taken=new Set([351175,362276,362277,291772,407616,19889,402576,402726])

export function createLandmarks({s},wall,hush){
 const all=new T.Group();all.name='landmarks';s.add(all)
 // Everything drawn by f around x,z becomes one shape.
 function raise(x,z,f,turn=0){
  clear();f();const g=cut().rotateY(turn),o=new T.Mesh(g,wall),under=new T.Mesh(g,hush);o.position.set(x,0,z);o.castShadow=o.receiveShadow=true;under.renderOrder=-1;o.renderOrder=1;o.add(under);o.updateMatrixWorld(true);o.matrixAutoUpdate=under.matrixAutoUpdate=false;all.add(o)
 }
 // A tower on an outline that turns clockwise on the map. Storeys, window pattern and paints are shared by every face.
 function tower(P,{H,floors,G=5,type=WALL.curtain,ground=GROUND.lobby,bay=4.2,a=1,d=.7,D=2.9,deep=.2,cols=3,tint='#a7b7bd',trim='#d5d8d6',frame=2,foot=-.1,parapet=1.2,seed=9,marks=0}){
  let area=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];area+=a[0]*b[1]-b[0]*a[1]});if(area>0)P=P.slice().reverse()
  P.forEach((A,i)=>{const B=P[(i+1)%P.length],l=hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/l,nz=(B[0]-A[0])/l
   wallFace(A[0],A[1],B[0],B[1],foot,H+parapet,nx,nz,l,H,G,bytes(max(1,round(l/bay)),floors,type,ground),bytes(near5(a),near5(d),near5(D),near5(deep)),bytes(seed,frame|marks,30,0),hex(tint)|near5(parapet)<<24,hex(trim)|cols<<24)})
  const c=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);P.forEach((A,i)=>{const B=P[(i+1)%P.length];plane(SKIN.deck,hex('#8d8c86'),seed,60,A[0],H+.1,A[1],B[0],H+.1,B[1],c[0],H+.1,c[1],c[0],H+.1,c[1])})
 }
 const ring=(r,n,x=0,z=0)=>Array.from({length:n},(_,i)=>{const a=i/n*PI*2;return [x+cos(a)*r,z+sin(a)*r]})
 // A surface turned about the upright axis. line gives radius and height from foot to top.
 function turned(kind,tint,line,n,ribs=0,depth=0,x=0,z=0){
  for(let j=0;j<line.length-1;j++){const [r0,y0]=line[j],[r1,y1]=line[j+1],l=hypot(r1-r0,y1-y0)||1,ny=(r0-r1)/l,h=(y1-y0)/l
   sheet(kind,tint,7,40,n,1,(u,v)=>{const a=-u*PI*2,w=ribs?1-depth*.5*(1+cos(a*ribs)):1,r=(r0+(r1-r0)*v)*w;return [x+cos(a)*r,y0+(y1-y0)*v,z+sin(a)*r,cos(a)*h,ny,sin(a)*h]})}
 }

 // Lotus Tower: a green stem that widens at the foot, a closed bud of two rows of petals, and a mast.
 raise(437,-4083,()=>{
  const stem=hex('#457f5e'),dark=hex('#28563e'),pink=hex('#b23a7d'),deep=hex('#7f2460'),pale=hex('#cf6f9f'),stone=hex('#ddd9cf'),steel=hex('#c9c8c2'),glass=hex('#33434a')
  tower(ring(33,28),{H:8.5,floors:2,G:4.4,type:WALL.strip,a:3,d:.5,D:3.2,bay:6,tint:'#dcd8cd',trim:'#f0ece2',parapet:.9});turned(SKIN.plain,stone,[[36,8.2],[36,8.8],[24,9.6],[15,10.2]],28)
  turned(SKIN.plain,stem,[[13.5,9],[11.2,18],[9.4,32],[8.3,52],[7.7,90],[7.4,150],[7.4,206]],32,8,.12)
  for(const y of [60,110,160])turned(SKIN.plain,dark,[[7.6,y],[8.6,y+.4],[8.6,y+1.5],[7.6,y+1.9]],24)
  turned(SKIN.plain,dark,[[7.4,203],[10,207],[14,211],[17,214]],28);turned(SKIN.tank,glass,[[17,214],[18.6,218],[19.2,222],[19.2,241],[18,244]],28)
  for(const y of [221,226,231,236,241])turned(SKIN.plain,steel,[[19.3,y],[19.7,y+.1],[19.7,y+.7],[19.3,y+.8]],28)
  // Petals: wide at the middle, closing to a point, leaning out at the tip.
  const petal=(a,y,h,r0,r1,width,c,lean)=>sheet(SKIN.tank,c,7,30,6,8,(u,v)=>{const s=(u-.5)*2,w=width*Math.pow(sin(PI*min(.985,.16+v*.84)),.75),R=r0+(r1-r0)*sin(v*PI*.62)+lean*v*v*v,t=a-s*w/max(6,R),bow=1-.09*s*s,x=cos(t)*R*bow,z=sin(t)*R*bow;return [x,y+h*v,z,cos(t)*.97,.22-.5*v,sin(t)*.97]})
  for(let i=0;i<10;i++){const a=-i/10*PI*2;petal(a,209,37,12,24,8.6,i%2?pink:deep,1);petal(a+PI/10,207,26,11,25.5,7.6,i%2?pale:pink,3.5)}
  turned(SKIN.plain,steel,[[19,244],[21,246],[21,249],[15,251],[11,254],[9,260],[5,262]],28);turned(SKIN.plain,hex('#b6b4ac'),[[3.4,261],[3,278],[2.2,279],[2,305],[1.2,306],[1,330],[.5,331],[.4,352]],12)
 })
 // The twin round office towers, with their shared podium left to the map outline.
 for(const x of [-1160,-1087])raise(x,-4674,()=>{tower(ring(21.5,36),{H:150,floors:39,G:6,bay:3.7,tint:'#8ea6b3',trim:'#c9d2d6',d:.95,parapet:2,seed:x&255});tower(ring(14,24),{H:157,floors:2,foot:150,G:153.5,type:WALL.strip,ground:0,a:2,tint:'#c3c8c8',parapet:.6});turned(SKIN.plain,hex('#c7c5bd'),[[1,157],[.7,170],[.25,172],[.2,184]],8)})
 const centre=P=>[P.reduce((a,p)=>a+p[0],0)/P.length,P.reduce((a,p)=>a+p[1],0)/P.length]
 // The pair of glass towers on the sea front, on their mapped outlines.
 for(const P of [[[-38,-10],[-21,-44],[12,-27],[-6,7]],[[21,-48],[38,-82],[71,-65],[53,-31]]].map(P=>P.slice())){
  const [cx,cz]=centre(P),Q=P.map(p=>[p[0]-cx,p[1]-cz]);raise(-994+cx,-4015+cz,()=>{tower(Q,{H:196,floors:54,G:7,bay:3.8,tint:'#93aab4',trim:'#e3e5e2',d:.8,parapet:3,seed:cx&255});for(const k of [0,1,2,3]){const a=Q[k],b=Q[(k+1)%4],l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;crate(SKIN.plain,hex('#e4e3de'),k,20,a[0],a[1],ux,uz,1.4,1.4,0,200)}})
 }
 // Two slabs of flats, one of them leaning against the other.
 raise(110,-3188,()=>{
  const slab=(x0,z0,x1,z1,w,H,lean,seed)=>{const dx=x1-x0,dz=z1-z0,l=hypot(dx,dz),ux=dx/l,uz=dz/l,nx=-uz,nz=ux,at=(u,v,y)=>[x0+ux*u+nx*v+ux*lean*y/H,y,z0+uz*u+nz*v+uz*lean*y/H],floors=round(H/3.25)
   for(const [A,B,n] of [[[0,0],[l,0],1],[[l,-w],[0,-w],1]]){const a=at(A[0],A[1],0),b=at(B[0],B[1],0);if(!lean)wallFace(a[0],a[2],b[0],b[2],-.1,H+1.5,(A[1]?-1:1)*nx,(A[1]?-1:1)*nz,l,H,6,bytes(round(l/5.2),floors,WALL.loggia,GROUND.lobby),bytes(near5(2.35),0,near5(2.75),near5(1.5)),bytes(seed,2,20,0),hex('#d9dad6')|near5(1.5)<<24,hex('#eef0ec')|3<<24)
    else for(let j=0;j<floors;j++){const y=j*3.25,s=u=>u+lean*y/H,p=at(A[0],A[1],y),q=at(B[0],B[1],y);wallFace(p[0],p[2],q[0],q[2],y-.02,y+3.25,(A[1]?-1:1)*nx,(A[1]?-1:1)*nz,l,y+3.25,y,bytes(round(l/5.2),2,WALL.loggia,0),bytes(near5(2.35),0,near5(2.75),near5(1.5)),bytes(seed+j&255,2,20,0),hex('#d9dad6'),hex('#eef0ec')|3<<24)}}
   for(const [u,v0,v1,s] of [[0,-w,0,-1],[l,0,-w,1]]){const a=at(u,v0,0),b=at(u,v1,0),c=at(u,v1,H+1.5),d=at(u,v0,H+1.5);plane(SKIN.plain,hex('#cfd3d3'),seed,20,a[0],0,a[2],b[0],0,b[2],c[0],H+1.5,c[2],d[0],H+1.5,d[2])}
   const r=[at(0,0,H),at(l,0,H),at(l,-w,H),at(0,-w,H)];plane(SKIN.deck,hex('#96958f'),seed,40,...r.flat())}
  slab(-24,16,24,16,30,232,0,31);slab(-96,14,-60,14,27,205,34,77)
  for(const [x,z,w,d,h] of [[-36,4,136,44,15]])tower([[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]],{H:h,floors:3,G:5.5,type:WALL.strip,a:2.5,d:.7,D:3.1,bay:5.2,ground:GROUND.shops,tint:'#dadad4',trim:'#f0efe9',seed:12})
 })
 // Open halls with stone columns under a wide tiled roof in two steps, after the old audience halls of Kandy.
 function hall(x,z,span,metal,turn){
  const stone=hex('#d9cfbb'),pale=hex('#e9e1d0'),tile=hex(metal?'#7d6a55':'#9c5a42'),roof=metal?SKIN.tin:SKIN.clay,W=span/2,D=13.5
  raise(x,z,()=>{
   for(const [i,g] of [1.8,1.2,.6,0].entries())crate(SKIN.paving,stone,5,60,0,0,1,0,span+2*g+3,2*D+2*g+3,i*.45-.05,(i+1)*.45)
   crate(SKIN.plain,pale,5,40,0,0,1,0,span+1.6,2*D+1,1.8,1.86)
   const rows=[-D+1,-D+6,D-6,D-1],n=round((span-4)/5.2);for(let i=0;i<=n;i++)for(const v of rows){const u=-W+2+i*(span-4)/n
    crate(SKIN.plain,pale,i,50,u,v,1,0,1.35,1.35,1.8,2.9);crate(SKIN.plain,stone,i,50,u,v,1,0,.86,.86,2.9,9.6);for(const [y,w] of [[5.6,1.1],[9.6,1.25],[10,1.75],[10.35,2.3]])crate(SKIN.plain,pale,i,40,u,v,1,0,w,w,y,y+.36,true)}
   for(const v of rows)crate(SKIN.plain,pale,9,40,0,v,1,0,span-1,.9,10.7,11.5,true);crate(SKIN.plain,hex('#8a7357'),9,30,0,0,1,0,span+.5,2*D+.5,11.45,11.6,true)
   const hip=(w,d,w1,d1,y,Y)=>{const a=[[-w,d],[w,d],[w,-d],[-w,-d]],b=[[-w1,d1],[w1,d1],[w1,-d1],[-w1,-d1]];for(let i=0;i<4;i++){const j=(i+1)%4;plane(roof,tile,i,110,a[i][0],y,a[i][1],a[j][0],y,a[j][1],b[j][0],Y,b[j][1],b[i][0],Y,b[i][1]);plane(SKIN.plain,pale,i,40,a[i][0],y-.35,a[i][1],a[j][0],y-.35,a[j][1],a[j][0],y,a[j][1],a[i][0],y,a[i][1])}plane(SKIN.plain,hex('#7a6850'),1,30,-w,y-.35,-d,w,y-.35,-d,w,y-.35,d,-w,y-.35,d)}
   hip(W+3.4,D+3.4,W-3.2,D-3.6,11.2,14.6);tower([[-W+3.4,D-3.8],[W-3.4,D-3.8],[W-3.4,-D+3.8],[-W+3.4,-D+3.8]],{H:16.5,floors:1,G:16.5,foot:14.2,type:0,ground:0,tint:'#e6ddcb',parapet:0});hip(W-1.4,D-1.8,W*.62,.25,16.2,23.4)
   crate(SKIN.plain,hex('#8b4a35'),3,40,0,0,1,0,W*1.24+.6,.6,23.2,23.8);for(const u of [-W*.62,W*.62])turned(SKIN.plain,hex('#b98a3c'),[[.34,23.7],[.5,24.2],[.18,24.8],[.05,26]],8,0,0,u,0)
  },turn)
 }
 // It stands on its mapped outline, which is turned a little over fifty degrees.
 hall(1498.5,-1561.7,55,false,Math.atan2(-44,32))
 // The old stone assembly building by the sea, on its mapped outline, with a row of columns toward the water.
 raise(-1195,-4517,()=>{
  const stone='#b9ab92',pale=hex('#d6cab2'),P=[[0,0],[-20,0],[-20,13],[-41,13],[-41,-4],[-58,-4],[-58,-22],[-42,-23],[-43,-39],[-20,-39],[-20,-27],[0,-27]]
  tower(P,{H:16,floors:3,G:5,type:WALL.arch,ground:GROUND.same,bay:4,a:.8,d:1,D:2.9,deep:.4,cols:2,tint:stone,trim:'#d8ccb4',frame:1,marks:8,parapet:1.4,seed:44})
  for(const [x,z,w,d] of [[-31,-13,20,49],[-29,-13,56,16]])crate(SKIN.plain,pale,3,60,x,z,1,0,w+1.6,d+1.6,16.3,16.9,true)
  crate(SKIN.plain,hex('#c6b99f'),3,60,-31,-13,1,0,17,17,16.5,21);crate(SKIN.plain,pale,3,60,-31,-13,1,0,18.4,18.4,21,21.7,true)
  for(const [i,g] of [2.1,1.4,.7].entries())crate(SKIN.paving,pale,5,60,-61.5-g/2,-13,1,0,8+g,22+g*2,i*.5-.05,(i+1)*.5)
  for(let i=0;i<7;i++){const z=-22+i*3;crate(SKIN.plain,pale,i,50,-63.5,z,1,0,1.5,1.5,1.5,2.1);turned(SKIN.plain,hex('#c9bda5'),[[.62,2.1],[.58,6],[.5,12.2],[.8,12.9]],12,0,0,-63.5,z);crate(SKIN.plain,pale,i,50,-63.5,z,1,0,1.6,1.6,12.9,13.3)}
  crate(SKIN.plain,pale,8,60,-61,-13,1,0,7,21.5,13.3,15.2,true);for(const k of [-1,1]){const a=[-64.5,-13+10.75*k],b=[-64.5,-13];plane(SKIN.deck,hex('#a89b84'),8,80,...(k>0?[-57.5,15.2,a[1],-64.5,15.2,a[1],-64.5,18.6,b[1],-57.5,18.6,b[1]]:[-64.5,15.2,a[1],-57.5,15.2,a[1],-57.5,18.6,b[1],-64.5,18.6,b[1]]))}
  plane(SKIN.plain,pale,8,60,-64.5,15.2,-23.75,-64.5,15.2,-2.25,-64.5,18.6,-13,-64.5,18.6,-13)
 })
 return all
}
