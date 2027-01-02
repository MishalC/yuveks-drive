// Ground, parks, water, shoreline and railway for the whole map.
// Two pictures tell the ground what it is made of: a small map of all Colombo made ahead of time (photo/land.py), and a
// picture 1,280 m wide that wraps around the car. Each map cell paints its own square of it once, as it is built.
import * as T from 'three'
const {hypot,sin,cos,abs,min,max,floor,ceil,round,PI,sign}=Math
const CELL=160,WRAP=8,PIXELS=256,LOW=-1.1

const swing=pts=>{let a=0;for(let i=0,j=pts.length-1;i<pts.length;j=i++)a+=pts[j][0]*pts[i][1]-pts[i][0]*pts[j][1];return a/2}
const step=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
const shape=pts=>T.ShapeUtils.triangulateShape(pts.map(([x,z])=>new T.Vector2(x,z)),[])

export function createGround(env){
 const {r,s,surf,near,box}=env,{coast,areas}=surf.map
 const built=new Map() // cells with their paint, newest last

 // ---- the picture around the car -------------------------------------------------------------------------------
 const SIZE=WRAP*PIXELS,spot=new T.WebGLRenderTarget(SIZE,SIZE,{depthBuffer:false,generateMipmaps:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 spot.scissorTest=true;surf.spot.value=spot.texture
 const brush=new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,side:T.DoubleSide,transparent:true,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{from:{value:new T.Vector2()}},
  vertexShader:'precision highp float;in vec4 dab;uniform vec2 from;out vec4 ink;void main(){ink=dab.z*vec4(equal(vec4(dab.w),vec4(0.,1.,2.,3.)));gl_Position=vec4((dab.xy-from)/640.-1.,0.,1.);}',
  fragmentShader:'precision highp float;in vec4 ink;out vec4 color;void main(){color=ink;}'})
 const easel=new T.Scene(),sheet=new T.Mesh(new T.BufferGeometry(),brush),eye=new T.Camera();sheet.frustumCulled=false;easel.add(sheet)
 const WALL=0,LAWN=1,WORN=2,SAND=3
 const tri=(d,a,b,c,k)=>d.push(a[0],a[1],a[2],k,b[0],b[1],b[2],k,c[0],c[1],c[2],k)
 // A stroke along a line: full in the middle, fading to nothing at its rim.
 function stroke(d,x,z,u,v,core,rim,k,full=1){
  const l=hypot(u-x,v-z)||1,a=-(v-z)/l,b=(u-x)/l,at=(p,q,o,f)=>[p+a*o,q+b*o,f]
  const A=[at(x,z,-rim,0),at(x,z,-core,full),at(x,z,core,full),at(x,z,rim,0)],B=[at(u,v,-rim,0),at(u,v,-core,full),at(u,v,core,full),at(u,v,rim,0)]
  for(let i=0;i<3;i++){tri(d,A[i],B[i],B[i+1],k);tri(d,A[i],B[i+1],A[i+1],k)}
 }
 function dab(d,pts,k,full=1){for(const [a,b,c] of shape(pts))tri(d,[...pts[a],full],[...pts[b],full],[...pts[c],full],k)}
 function paint(cell){
  const back=r.getRenderTarget(),auto=r.autoClear,tone=r.getClearColor(new T.Color()),alpha=r.getClearAlpha()
  const square=(i,j)=>{const a=((i%WRAP)+WRAP)%WRAP*PIXELS,b=((j%WRAP)+WRAP)%WRAP*PIXELS;spot.scissor.set(a,b,PIXELS,PIXELS);r.setRenderTarget(spot);brush.uniforms.from.value.set(floor(i/WRAP)*WRAP*CELL,floor(j/WRAP)*WRAP*CELL)}
  const draw=c=>{if(!c.ink)return;sheet.geometry=c.ink;r.render(easel,eye)}
  r.setClearColor(0,0);r.autoClear=false;square(cell.i,cell.j);r.clear(true,false,false)
  const round_=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=built.get(cell.i+i+':'+(cell.j+j));if(c)round_.push(c)}
  for(const c of round_)draw(c)
  for(const c of round_)if(c!==cell.ground){square(c.i,c.j);draw(cell.ground)}
  r.setRenderTarget(back);r.autoClear=auto;r.setClearColor(tone,alpha)
 }


 // ---- geometry helpers -----------------------------------------------------------------------------------------
 const still=(g,m,parent,order=0)=>{const o=new T.Mesh(g,m);o.custom=true;o.renderOrder=order;o.receiveShadow=m!==surf.sea&&m!==surf.lake;o.updateMatrix();o.matrixAutoUpdate=false;parent.add(o);return o}
 const geometry=(p,uv,n,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(n||p.map((_,i)=>i%3===1?1:0),3));if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
 // Collects four-sided faces, one normal each, always facing the sky or the side they are seen from.
 class Pile{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[]}
  quad(a,b,c,d,ua,ub,uc,ud,tint,up){
   const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=hypot(...n)||1;if(up){n[0]*=.25;n[1]=l;n[2]*=.25}
   for(const [v,w] of [[a,ua],[b,ub],[c,uc],[a,ua],[c,uc],[d,ud]]){this.p.push(v[0],v[1],v[2]);this.n.push(n[0]/l,n[1]/l,n[2]/l);this.u.push(w[0],w[1]);if(tint)this.c.push(tint[0],tint[1],tint[2])}
  }
  add(m,parent,order){return this.p.length?still(geometry(this.p,this.u,m!==surf.sand&&this.n,this.c.length&&this.c),m,parent,order):null}
 }
 // Water lies below the land. Its bed is drawn first, then an invisible lid at ground height keeps the ground off it.
 const lid=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}),BED=-4,LID=-3
 const around=pts=>{let l=0;for(let i=0,n=pts.length;i<n;i++)l+=hypot(pts[(i+1)%n][0]-pts[i][0],pts[(i+1)%n][1]-pts[i][1]);return l}
 function water(list,m,parent,y){
  const p=[],uv=[],coast=[]
  for(const {p:pts,span} of list)for(const t of shape(pts)){
   const [a,b,c]=t.map(i=>pts[i]),turn=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0
   for(const q of turn?[a,c,b]:[a,b,c]){p.push(q[0],y,q[1]);uv.push(span,0);coast.push(300)}
  }
  if(!p.length)return []
  const g=geometry(p,uv);if(m===surf.sea)g.setAttribute('coast',new T.Float32BufferAttribute(coast,1))
  const top=still(g,lid,parent,LID);top.position.y=-.05-y;top.updateMatrix();top.receiveShadow=false
  return [still(g,m,parent,BED),top]
 }
 // Banks follow the outline and step inwards: a wall with a kerb in town, a grassy slope elsewhere, sand by the sea.
 const noise=(x,z)=>{const v=sin(x*12.9898+z*78.233)*43758.5453;return v-floor(v)}
 const inward=pts=>{const n=pts.length,t=sign(swing(pts));return pts.map((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],e=hypot(p[0]-a[0],p[1]-a[1])||1,f=hypot(b[0]-p[0],b[1]-p[1])||1;let x=-(p[1]-a[1])/e-(b[1]-p[1])/f,z=(p[0]-a[0])/e+(b[0]-p[0])/f;const l=hypot(x,z)||1,k=1/max(.5,l/2);return [x/l*k*t,z/l*k*t]})}
 const slopes={w:[[-.5,-.1],[.15,-.02],[.7,-.3],[1.9,-1.25]],s:[[-3,-.12],[1,-.02],[7,-.6],[18,-1.6]]}
 function bank(q,piles,box_){
  const {p:pts,k,span}=q,n=pts.length,N=q.in||(q.in=inward(pts)),fit=min(1,span*.3/1.9),turn=sign(swing(pts))
  for(let i=0;i<n;i++){
   const [x,z]=pts[i],[u,v]=pts[(i+1)%n],A=N[i],B=N[(i+1)%n]
   if(box_&&(max(x,u)<box_[0]||min(x,u)>box_[2]||max(z,v)<box_[1]||min(z,v)>box_[3]))continue
   const l=hypot(u-x,v-z),K=ceil(l/5.5);let last=null
   for(let j=0;j<=K;j++){
    const t=j/K,X=x+(u-x)*t,Z=z+(v-z)*t,a=A[0]+(B[0]-A[0])*t,b=A[1]+(B[1]-A[1])*t,c=[X,Z,a,b,l*t]
    const mx=x+(u-x)*(t-.5/K),mz=z+(v-z)*(t-.5/K)
    if(last&&(!box_||mx>=box_[0]&&mx<box_[2]&&mz>=box_[1]&&mz<box_[3])){
     if(k==='c'){
      const h=near(mx,mz).best>2.2?.3:-.06,at=(c,o,y)=>[c[0]+c[2]*o,y,c[1]+c[3]*o],P=last,tone=[.52,.5,.45]
      const face=(o,y,e,w,f)=>{const U=P[4],V=c[4],g=f?[P,c]:[P,c],q=[at(g[0],o,y),at(g[1],o,y),at(g[1],e,w),at(g[0],e,w)],m=[[U,y+o],[V,y+o],[V,w+e+.01],[U,w+e+.01]];turn<0?piles.c.quad(q[0],q[1],q[2],q[3],...m,tone):piles.c.quad(q[1],q[0],q[3],q[2],m[1],m[0],m[3],m[2],tone)}
      if(h>0){face(-.34,-.1,-.34,h);face(-.34,h,0,h)}face(0,h,.06,-1.3)
     }else{
      const R=slopes[k],pile=piles[k],at=(c,r)=>{const e=k==='w'?(noise(round(c[0]*3),round(c[1]*3))-.5)*.22:0;return [c[0]+c[2]*(r[0]+e)*fit,r[1]+e*.3,c[1]+c[3]*(r[0]+e)*fit]}
      for(let r=0;r<R.length-1;r++){const q=[at(last,R[r]),at(c,R[r]),at(c,R[r+1]),at(last,R[r+1])],U=[R[r][1]-LOW,0],V=[R[r+1][1]-LOW,0];turn<0?pile.quad(q[0],q[1],q[2],q[3],U,U,V,V):pile.quad(q[1],q[0],q[3],q[2],U,U,V,V)}
     }
    }
    last=c
   }
  }
 }

 // ---- lakes, rivers and parks too large for the streamed cells ---------------------------------------------------
 const large=areas.map(([k,v])=>{let x=0,z=0;const p=[];for(let i=0;i<v.length;i+=2)p.push([(x+=v[i])/2,(z+=v[i+1])/2]);const X=p.map(a=>a[0]),Z=p.map(a=>a[1]);return {k,p,span:2*abs(swing(p))/around(p),box:[min(...X),min(...Z),max(...X),max(...Z)]}})
 const reaches=p=>p.some(([x,z])=>abs(x-p[0][0])>160||abs(z-p[0][1])>160) // these come from the list above
 const meets=(a,b,far)=>a[0]<b[2]+far&&a[2]>b[0]-far&&a[1]<b[3]+far&&a[3]>b[1]-far

 // ---- parks ------------------------------------------------------------------------------------------------------
 const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
 function park(q){
  const p=q.p,d=[],size=abs(swing(p)),l=around(p),n=p.length;dab(d,p,LAWN)
  const galle=p[0][0]<-1200&&p[0][0]>-1260&&abs(p[0][1]+4295)<9
  if(galle)dab(d,p,WORN,.44)
  if(size<1300)return d
  const N=inward(p),x=p.reduce((a,b)=>a+b[0],0)/n,z=p.reduce((a,b)=>a+b[1],0)/n
  // Nearly round and as large as a cricket ground: mow it, and wear out a pitch in the middle.
  if(12.57*size/l/l>.86&&size>7000&&size<34000){const a=noise(x,z)*PI,u=11*sin(a),v=11*cos(a);stroke(d,x-u,z-v,x+u,z+v,1.2,2.2,WORN,1);return d}
  if(!galle)for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],A=N[i],B=N[(i+1)%n],o=3.4;stroke(d,a[0]+A[0]*o,a[1]+A[1]*o,b[0]+B[0]*o,b[1]+B[1]*o,.55,1.5,WORN,.95)}
  // Short cuts people have walked across the grass.
  const paths=min(16,galle?6:3+size/13000),wide=size>40000&&!galle?1:0;
  for(let i=0,made=0;i<90&&made<paths;i++){
   const a=p[floor(noise(x+i,z)*n)],b=p[floor(noise(x,z+i)*n)],far=hypot(a[0]-b[0],a[1]-b[1]);if(far<32)continue
   if(![.15,.3,.5,.7,.85].every(t=>inside(p,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)))continue
   let u=a[0],v=a[1];const K=ceil(far/14),bow=(noise(i,x)-.5)*far*.22,c=(b[1]-a[1])/far,e=-(b[0]-a[0])/far
   for(let j=1;j<=K;j++){const t=j/K,w=bow*sin(t*PI)+(noise(j,z)-.5)*1.6,X=a[0]+(b[0]-a[0])*t+c*w,Z=a[1]+(b[1]-a[1])*t+e*w;stroke(d,u,v,X,Z,.4+wide*(made&1)*.7,1.3+wide*(made&1),WORN,.95);u=X;v=Z}
   made++
  }
  return d
 }

 // ---- the coast ---------------------------------------------------------------------------------------------------
 const at=z=>{const i=(z-coast.from)/coast.step;if(i<0||i>coast.x.length-1.001)return null;const a=floor(i),t=i-a,x=coast.x;return {x:x[a]+(x[a+1]-x[a])*t,k:coast.kind[t<.5?a:a+1],room:coast.room[a]+(coast.room[a+1]-coast.room[a])*t,far:coast.far[a]+(coast.far[a+1]-coast.far[a])*t}}
 // By Marine Drive the sea stands at the height it always had. Elsewhere it lies lower, reached over a long, gentle fall.
 const level=z=>-.035+(LOW+.035)*max(step(-1900,-2080,z),step(5420,5600,z))
 const rows=new Map()
 function shoreline(j){
  if(rows.has(j))return;const root=new T.Group(),piles={sand:new Pile(),land:new Pile(),paver:new Pile(),concrete:new Pile()},sea=[],shore=[],cover=[];rows.set(j,root)
  let last=null
  for(let m=0;m<=16;m++){
   const z=j*CELL+m*10,q=at(z);if(!q||q.k==='h'){last=null;continue}
   const y=level(z),x=q.x,w=min(70,q.room-5),c={...q,z,y,w,land:q.k==='b'?x+w*.5:q.k==='w'?x-.2:x+2.2,end:q.k==='w'?x:x+1.5}
   if(last){
    const a=last,b=c,k=a.k===b.k?b.k:a.k==='b'||b.k==='b'?'b':'r'
    for(const v of [[a.end,a],[a.x-a.far,a],[b.end,b],[b.end,b],[a.x-a.far,a],[b.x-b.far,b]]){sea.push(v[0],v[1].y,v[1].z);shore.push(v[1].x-v[0]-(k==='w'?6:0))}
    if(min(a.y,b.y)<-.06)for(const v of [[a.land,a],[a.x-a.far,a],[b.land,b],[b.land,b],[a.x-a.far,a],[b.x-b.far,b]])cover.push(v[0],-.05,v[1].z)
    const strip=(pile,R,m,tint)=>{for(let i=0;i<R(a).length-1;i++){const A=R(a),B=R(b),p=(r,c)=>[r[0],r[1],c.z];pile.quad(p(B[i],b),p(A[i],a),p(A[i+1],a),p(B[i+1],b),m(B[i],b),m(A[i],a),m(A[i+1],a),m(B[i+1],b),tint)}}
    const wet=(r,c)=>[r[1]-c.y,0],metres=(r,c)=>[r[0]+r[1],c.z]
    if(k==='b')strip(piles.sand,c=>[[c.x+c.w+2,-.16],[c.x+c.w*.8,-.02],[c.x+c.w*.52,.14+.1*sin(c.z*.05)],[c.x+c.w*.22,c.y*.55],[c.x,c.y],[c.x-16,c.y-.6]],wet)
    else if(k==='w'){
     strip(piles.paver,c=>[[c.x+9,.12],[c.x,.12]],metres)
     strip(piles.concrete,c=>[[c.x+9.3,-.12],[c.x+9.3,.16],[c.x+9,.16],[c.x+9,.1]],metres,[.5,.48,.43])
     strip(piles.concrete,c=>[[c.x,.1],[c.x,.62],[c.x-.38,.62],[c.x-.45,c.y-.4]],metres,[.62,.59,.52])
     strip(piles.sand,c=>[[c.x-.4,c.y+.45],[c.x-4,c.y+.3],[c.x-7,c.y],[c.x-18,c.y-.6]],wet)
    }else if(min(a.y,b.y)<-.06)strip(piles.land,c=>[[c.x+3,-.12],[c.x+2,-.02],[c.x-2.5,c.y-.7]],()=>[0,0])
   }
   last=c
  }
  if(!sea.length)return
  const g=geometry(sea);g.setAttribute('coast',new T.Float32BufferAttribute(shore,1));still(g,surf.sea,root,BED)
  if(cover.length)still(geometry(cover),lid,root,LID).receiveShadow=false
  for(const k in piles)piles[k].add(surf[k],root,BED+.5)
  s.add(root)
 }
 // Sea wall rocks. Beside Marine Drive they lie exactly where they did before.
 const stone=new T.DodecahedronGeometry(1,0);stone.userData.reach=135
 const boulders=[1,2].map(k=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.86+.3*noise(round(x*9)+k*7,round(y*9)*3+round(z*9));p.setXYZ(i,x*f,y*f*.86,z*f)}g.computeVertexNormals();g.userData.reach=170;return g})
 function rocks(c){
  let hash=(abs(c.j)*733+21)%2147483647;const roll=()=>((hash=hash*16807%2147483647)/2147483647)
  const shades=[0x53483e,0x756451,0x464548,0x907b60]
  for(let i=0;i<100;i++){
   const z=c.j*CELL+i*1.6,q=at(z);if(c.j>=-12&&c.j<=33){
    const x=env.shore(z)+.5+roll()*1.25;if(floor(x/CELL)!==c.i)continue
    const k=.68+roll()*.47,turn=roll()*PI,a=roll()*.55,b=roll()*.6;if(q&&abs(x-q.x)<9)box(x,.03,z,k*1.45,k*.87,k*1.2,shades[i%4],turn,surf.rock,a,b,stone);continue
   }
   if(!q||q.k!=='r'||floor(q.x/CELL)!==c.i)continue
   const y=level(z);for(let n=0;n<3;n++){const k=.62+roll()*.62;box(q.x+1.7-n*1.75+roll()*.9,.1+(y-.1)*n*.48,z+roll()*.9,k*1.4,k*.9,k*1.15,shades[floor(roll()*4)],roll()*6.3,surf.rock,roll()*.6,roll()*.6,boulders[n&1])}
  }
 }

 // ---- railway -----------------------------------------------------------------------------------------------------
 function track(list,root){
  const bed=new Pile(),steel=new Pile(),rust=[.05,.03,.021],worn=[.42,.4,.38]
  for(const {x,z,a,d} of list){
   const X=cos(a),Z=-sin(a),K=max(1,round(d/9));let last=null
   for(let i=0;i<=K;i++){
    const t=d*i/K,u=x+sin(a)*t,v=z+cos(a)*t,up=step(.3,4.5,near(u,v).best),c={u,v,t,y:-.055+.13*up,h:.105+.025*up},p=(c,o,y)=>[c.u+X*o,y,c.v+Z*o]
    if(last){
     const A=last,B=c,strip=(pile,o,y,e,w,tint)=>pile.quad(p(A,o,A.y+y),p(B,o,B.y+y),p(B,e,B.y+w),p(A,e,A.y+w),[o,A.t],[o,B.t],[e,B.t],[e,A.t],tint,tint===rust)
     strip(bed,-2.9,-.2,-1.75,0);strip(bed,-1.75,0,1.75,0);strip(bed,1.75,0,2.9,-.2)
     for(const o of [-.84,.84]){const h=(A.h+B.h)/2;strip(steel,o-.045,-.02,o-.035,h,rust);strip(steel,o-.035,h,o+.035,h,worn);strip(steel,o+.035,h,o+.045,-.02,rust)}
    }
    last=c
   }
  }
  bed.add(surf.gravel,root);steel.add(surf.metal,root)
 }

 // ---- grass tufts ---------------------------------------------------------------------------------------------------
 {
  const {reach,spacing,middle}=surf.tuft.userData,p=[],seats=[],g=new T.InstancedBufferGeometry(),look=new T.Vector3()
  for(let i=0;i<5;i++){const a=i*2.4,o=.1+.13*noise(i,3),w=.035+.02*noise(i,5),h=.55+.45*noise(i,7),x=o*cos(a),z=o*sin(a),c=-sin(a)*w,d=cos(a)*w;p.push(x-c,0,z-d,x+c,0,z+d,x*2.1,h,z*2.1)}
  for(let i=-reach;i<reach;i++)for(let j=-reach;j<reach;j++)if(hypot(i+.5,j+.5)<reach)seats.push(i,j)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('seat',new T.InstancedBufferAttribute(new Float32Array(seats),2))
  const o=new T.Mesh(g,surf.tuft);o.frustumCulled=false;o.receiveShadow=true;o.onBeforeRender=()=>{env.cam.getWorldDirection(look);const l=hypot(look.x,look.z)||1,k=spacing*reach*.72;middle.value.set(env.cam.position.x+look.x/l*k,env.cam.position.z+look.z/l*k)};s.add(o)
 }

 // ---- one map cell -------------------------------------------------------------------------------------------------
 function cell(c){
  const ground=c.ground={i:c.i,j:c.j,ink:null},d=[],edge=[c.i*CELL,c.j*CELL,(c.i+1)*CELL,(c.j+1)*CELL],ponds=[],tracks=[],push=a=>{for(let i=0;i<a.length;i++)d.push(a[i])}
  const piles={w:new Pile(),c:new Pile(),s:new Pile()};let houses=0
  for(const q of c.items){
   if(q.k==='b'){
    const p=q.p,turn=sign(swing(p));if(p.length<3)continue;houses++
    for(let i=0,n=p.length;i<n;i++){
     const [x,z]=p[i],[u,v]=p[(i+1)%n],l=hypot(u-x,v-z);if(l<.3)continue
     const a=(v-z)/l*turn,b=-(u-x)/l*turn,o=4.5
     tri(d,[x-a,z-b,1],[u-a,v-b,1],[u+a*o,v+b*o,0],WALL);tri(d,[x-a,z-b,1],[u+a*o,v+b*o,0],[x+a*o,z+b*o,0],WALL)
     const [e,f]=p[(i+2)%n],m=hypot(e-u,f-v)||1;tri(d,[u,v,.8],[u+a*o,v+b*o,0],[u+(f-v)/m*turn*o,v-(e-u)/m*turn*o,0],WALL)
    }
   }else if(q.k==='r')stroke(d,q.x,q.z,q.u,q.v,q.w/2+1.9,q.w/2+6,WORN)
   else if(q.k==='t'){tracks.push(q);stroke(d,q.x,q.z,q.u,q.v,2.6,6,WORN)}
   else if(q.p.length>2&&!reaches(q.p)){if(q.k==='g')push(park(q));else ponds.push({k:'w',p:q.p,span:2*abs(swing(q.p))/around(q.p)})}
  }
  if(houses>24)for(const q of ponds)q.k='c'
  const rim=(q,limit)=>{const p=q.p;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(!limit||max(a[0],b[0])>limit[0]-4&&min(a[0],b[0])<limit[2]+4&&max(a[1],b[1])>limit[1]-4&&min(a[1],b[1])<limit[3]+4)stroke(d,a[0],a[1],b[0],b[1],q.k==='s'?5:.9,q.k==='s'?13:3.4,q.k==='s'?SAND:WORN,.9)}}
  for(const q of ponds){bank(q,piles);rim(q);dab(d,q.p,WALL)}
  water(ponds,surf.lake,c.root,-.9)
  for(const q of large){
   if(!meets(q.box,edge,0)){if(q.on&&!meets(q.box,edge,900)){for(const o of q.on){s.remove(o);o.geometry.dispose()}q.on=null}if(q.k==='g'||!meets(q.box,edge,330))continue}
   if(q.k==='g'){push(q.ink||(q.ink=park(q)));continue}
   if(!q.on)q.on=water([q],q.k==='s'?surf.sea:surf.lake,s,q.k==='s'?LOW:-.9)
   if(meets(q.box,edge,0)){bank(q,piles,edge);rim(q,edge);push(q.fill||(q.fill=(()=>{const f=[];dab(f,q.p,WALL);return f})()))}
  }
  for(let m=0;m<16;m++){const z=c.j*CELL+m*10,a=at(z),b=at(z+10);if(!a||!b||a.k==='h'||a.x>edge[2]+20||a.x<edge[0]-150||z<5420&&z>-1940)continue
   const w=q=>q.k==='b'?min(70,q.room-5):q.k==='r'?1:-5,A=w(a),B=w(b),o=a.k==='b'?14:4;tri(d,[a.x-9,z,1],[b.x-9,z+10,1],[b.x+B,z+10,1],SAND);tri(d,[a.x-9,z,1],[b.x+B,z+10,1],[a.x+A,z,1],SAND);tri(d,[a.x+A,z,1],[b.x+B,z+10,1],[b.x+B+o,z+10,0],SAND);tri(d,[a.x+A,z,1],[b.x+B+o,z+10,0],[a.x+A+o,z,0],SAND)}
  // Nothing grows in the sea.
  for(let m=0;m<16;m++){const z=c.j*CELL+m*10,a=at(z),b=at(z+10);if(!a||!b||a.k==='h'||max(a.x,b.x)<edge[0])continue;const o=edge[0]-9;tri(d,[o,z,1],[o,z+10,1],[min(edge[2]+9,b.x-2),z+10,1],WALL);tri(d,[o,z,1],[min(edge[2]+9,b.x-2),z+10,1],[min(edge[2]+9,a.x-2),z,1],WALL)}
  const q=at((c.j+.5)*CELL);if(q&&abs(q.x-edge[0])<900)for(let k=-3;k<4;k++)shoreline(c.j+k);rocks(c)
  for(const [j,o] of rows)if(abs(j-c.j)>8){s.remove(o);o.traverse(m=>m.geometry?.dispose());rows.delete(j)}
  piles.w.add(surf.land,c.root,BED+.5);piles.c.add(surf.concrete,c.root,BED+.5);piles.s.add(surf.sand,c.root,BED+.5)
  if(tracks.length)track(tracks,c.root)
  if(d.length){const g=ground.ink=new T.BufferGeometry();g.setAttribute('dab',new T.BufferAttribute(new Float32Array(d),4));g.setDrawRange(0,d.length/4)}
  built.set(c.i+':'+c.j,ground);for(const [k,g] of built)if(abs(g.i-c.i)>5||abs(g.j-c.j)>5){g.ink?.dispose();built.delete(k)}
  paint(c)
  return true
 }
 // Hidden, so their shaders are ready before the car first meets water, sand or a railway.
 for(const m of [surf.sea,surf.lake,surf.sand,surf.gravel,surf.concrete,surf.paver,surf.metal,lid]){const o=new T.Mesh(new T.BufferGeometry(),m);o.visible=false;s.add(o)}
 // area and rail only claim their pieces. cell draws everything once all of them are known.
 return {area:()=>true,rail:()=>true,cell}
}
