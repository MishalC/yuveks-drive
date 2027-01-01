// One block of Marine Drive in detail: road ribbon, kerbs, pavements, and buildings with real recesses, balconies and shopfronts.
// Layout follows OpenStreetMap. Storey counts, colours, shop names and fittings are illustrative.
import * as T from 'three'
const {hypot,sin,cos,abs,min,max,floor,round,sqrt,PI}=Math

function path(P){
 const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))
 const right=i=>{const a=P[i],b=P[i+1],d=hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/d,(b[0]-a[0])/d]}
 const C=P.map((_,i)=>{const a=right(max(0,i-1)),b=right(min(P.length-2,i)),x=a[0]+b[0],z=a[1]+b[1],l=hypot(x,z),k=(x*a[0]+z*a[1])/l;return [x/l/k,z/l/k]})
 return {P,S,end:S.at(-1),
  at(s,o){let i=0;while(i<P.length-2&&s>S[i+1])i++;const t=(s-S[i])/(S[i+1]-S[i]);return [P[i][0]+(P[i+1][0]-P[i][0])*t+(C[i][0]+(C[i+1][0]-C[i][0])*t)*o,P[i][1]+(P[i+1][1]-P[i][1])*t+(C[i][1]+(C[i+1][1]-C[i][1])*t)*o]},
  locate(x,z){let best={d:1e9};for(let i=0;i<P.length-1;i++){const [a,b]=P[i],u=P[i+1][0]-a,v=P[i+1][1]-b,l=u*u+v*v,t=min(1,max(0,((x-a)*u+(z-b)*v)/l)),d=hypot(x-a-u*t,z-b-v*t);if(d<best.d)best={d,s:S[i]+sqrt(l)*t,o:d*Math.sign((x-a)*-v+(z-b)*u)}}return best}}
}
const MAIN=path([[131.6,601.9],[121.8,554.6],[111.9,507.3],[102.1,460],[95.4,430.5],[88.7,401],[82.2,373.8],[75.8,346.5],[67.2,310.8],[58.7,275.1],[52.3,243.9]])
const MELBOURNE=path([[116.9,531.7],[151.8,520.8]]),MILAGIRIYA=path([[102.1,460],[153.3,445.6]]),JAYA=path([[88.7,401],[115.7,392.9],[142.6,384.8]])
const HALF=7.5,SIDE=3.35,TURN=4,KERB=.165
const mouth=p=>MAIN.locate(...p.P[0]).s,M0=mouth(MELBOURNE),M1=mouth(MILAGIRIYA),M2=mouth(JAYA)
// Each plot holds the ground between two side streets and belongs to one map cell, so it streams with it.
const PLOTS=[{cell:'0:3',from:null,to:MELBOURNE,a:0,b:M0},{cell:'0:3',from:MELBOURNE,to:MILAGIRIYA,a:M0,b:M1},{cell:'0:2',from:MILAGIRIYA,to:JAYA,a:M1,b:M2},{cell:'0:2',from:JAYA,to:null,a:M2,b:MAIN.end}]
const key=(a,b,c,d)=>{const p=[a+','+b,c+','+d].sort();return p.join()},owned=new Set()
for(const p of [MAIN,MELBOURNE,MILAGIRIYA,JAYA])for(let i=1;i<p.P.length;i++)owned.add(key(...p.P[i-1],...p.P[i]))

const WHITE='#e9e4d8'
// plan: what the upper floors look like. ground: what meets the pavement.
const HOUSES={
 361101:{floors:5,plan:'balcony',ground:'lobby',tint:'#e6dcc6',trim:'#a9573c',rail:'solid',bay:4.1},
 360975:{floors:3,plan:'window',ground:'shops',tint:'#d8b583',trim:'#efe6d2',bay:3.1,signs:[0,4,2]},
 360976:{floors:2,plan:'window',roof:'hip',tint:'#e7e2d4',trim:'#8d4a35',bay:3.5},
 360977:{floors:4,plan:'window',ground:'shops',tint:'#b9c9c4',trim:'#e8e3d6',bay:3.2,signs:[6,1,5,3]},
 360979:{floors:2,plan:'strip',ground:'super',tint:'#e8e2d5',trim:'#b12928',bay:3.1},
 360978:{floors:6,plan:'balcony',tint:'#dfd3bd',trim:'#6d7f84',rail:'bars',bay:3.8},
 360980:{floors:7,plan:'loggia',ground:'shops',tint:'#ece8dd',trim:'#7f6a55',rail:'bars',bay:4.3,signs:[7,8,9,10]},
 303517:{floors:4,plan:'window',tint:'#cfd6d2',trim:WHITE,bay:3.4},
 360981:{floors:3,plan:'balcony',ground:'shops',tint:'#dba489',trim:'#f0e9dc',rail:'solid',bay:3.3,signs:[11,2,0]},
 360986:{floors:9,plan:'loggia',ground:'lobby',tint:'#e3e3dd',trim:'#4f6f78',rail:'bars',bay:4.5},
 360987:{floors:3,plan:'window',ground:'shops',tint:'#e5d6ae',trim:'#77604a',bay:3.4,signs:[3,5,1,6,4,0,2,8]},
 360985:{floors:5,plan:'balcony',ground:'shops',tint:'#d5dcd9',trim:WHITE,rail:'bars',bay:3.8,signs:[9,7,2]},
 361100:{floors:3,plan:'window',tint:'#dccfb6',trim:'#9b5a43',bay:3.3},361099:{floors:4,plan:'balcony',tint:'#e4ddcf',trim:'#83908f',rail:'solid',bay:3.9},361098:{floors:3,plan:'window',ground:'shops',tint:'#c9b48d',trim:WHITE,bay:3.5,signs:[5,0,3,6]},
 574681:{floors:3,plan:'window',tint:'#dac8a4',trim:WHITE,bay:3.4},574682:{floors:5,plan:'balcony',tint:'#dde0da',trim:'#8b5f49',rail:'bars',bay:3.8},574685:{floors:5,plan:'window',tint:'#e6d9c3',trim:'#7c8688',bay:3.6},
 574686:{floors:4,plan:'window',tint:'#cbb9a0',trim:WHITE,bay:3.4},303529:{floors:4,plan:'window',tint:'#e2e0d8',trim:'#8a5a42',bay:3.4},303490:{floors:3,plan:'window',tint:'#d6c19b',trim:WHITE,bay:3.4},
 303486:{floors:5,plan:'balcony',tint:'#dbd8cf',trim:'#7b8b8d',rail:'solid',bay:3.9},360982:{floors:4,plan:'window',tint:'#e0d2b5',trim:WHITE,bay:3.6},360983:{floors:5,plan:'window',tint:'#d3d8d4',trim:WHITE,bay:3.6}
}
const SIGNS=[
 ['CEYLON TEA','සිලෝන් තේ     இலங்கை தேநீர்','#0f5a50','#fff4d6','bold 62px Georgia'],['ISLAND MART','වෙළඳසැල     கடை','#f2efe6','#c5261d','900 64px Arial'],
 ['KOTTU HOUSE','කොත්තු     கொத்து','#d8371f','#fff1b8','900 62px Arial'],['COLOMBO 04 PRINTERS','කොළඹ     கொழும்பு','#16386b','#ffffff','bold 48px Arial'],
 ['LANKA MOTORS','මෝටර්ස්     மோட்டார்ஸ்','#f4c21d','#15181c','900 60px Arial'],['RICE & CURRY','බත් සහ කරි     சோறும் கறியும்','#f6f2e7','#14683c','bold 60px Georgia'],
 ['CITY PHARMACY','ඔසුසල     மருந்தகம்','#118043','#ffffff','bold 58px Arial'],['OCEAN VIEW CAFE','මුහුදු දසුන     கடல் காட்சி','#20323a','#e9dcc0','56px Georgia'],
 ['SALON NEW LOOK','රූපලාවණ්‍ය     அழகு நிலையம்','#54204a','#f7d9ec','56px Georgia'],['MOBILE & REPAIR','දුරකථන     கைபேசி','#0e1f4d','#5fd0ff','900 54px Arial'],
 ['FRESH BAKERY','බේකරිය     பேக்கரி','#8a4a1f','#ffe9c4','bold 60px Georgia'],['HARDWARE STORES','දෘඩාංග     வன்பொருள்','#1d4f8f','#ffe04a','900 52px Arial'],
 ['CARGILLS FOOD CITY','','#b12928','#fff9e8','900 58px Arial'],['TO LET','කුලියට     வாடகைக்கு','#f3f0e8','#a81f1a','900 70px Arial']
]

// Collects faces for one material. Corners may come in any order round the face. The stated normal decides the front.
class Batch{
 constructor(extra){this.p=[];this.n=[];this.m=[];this.c=[];this.e=[];this.i=[];this.extra=extra}
 face(P,n,uv,c,e){
  const [a,b,d]=P,x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=d[0]-a[0],y2=d[1]-a[1],z2=d[2]-a[2],k=this.p.length/3
  const good=(y1*z2-z1*y2)*n[0]+(z1*x2-x1*z2)*n[1]+(x1*y2-y1*x2)*n[2]>0
  P.forEach((q,j)=>{this.p.push(...q);this.n.push(...n);this.m.push(...uv[j]);if(c)this.c.push(c.r,c.g,c.b);if(e)this.e.push(...e)})
  for(let j=2;j<P.length;j++)good?this.i.push(k,k+j-1,k+j):this.i.push(k,k+j,k+j-1)
 }
 mesh(material,cast){
  const g=new T.BufferGeometry(),set=(n,a,d)=>g.setAttribute(n,new T.Float32BufferAttribute(a,d))
  set('position',this.p,3);set('normal',this.n,3);set('uv',this.m,2);if(this.c.length)set('color',this.c,3);if(this.e.length)set(this.extra[0],this.e,this.extra[1]);g.setIndex(this.i)
  const o=new T.Mesh(g,material);o.custom=true;o.castShadow=cast;o.receiveShadow=true;return o
 }
}

export function createTrees(){
 let seed=11;const r=()=>(seed=seed*16807%2147483647)/2147483647
 const geometry=(p,n,c,uv)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));else g.computeVertexNormals();return g}
 // A coconut crown: each frond arches over and carries two rows of narrow hanging leaflets.
 const fronds=far=>{
  const p=[],c=[],tone=new T.Color(),J=far?10:32,wide=far?.2:.05
  seed=11
  for(let i=0;i<19;i++){
   const old=i/18,a=i*2.399+r()*.3,len=3.5+r()*.9-.5*max(0,.3-old),rise=1.25-old*1.75+r()*.2,twist=(r()-.5)*.5
   const at=t=>{const u=t*len,d=u*cos(rise*.75),y=u*sin(rise*.75)-(.1+.105*(1-max(0,rise)*.35))*u*u;return [d*sin(a),y,d*cos(a)]}
   const green=old>.93?[.095,.38,.27]:[.22+r()*.05,.62,.2+.1*(1-old)],X=cos(a),Z=-sin(a)
   const put=(A,B,C,l)=>{p.push(...A,...B,...C);for(const k of [0,1,1.25]){tone.setHSL(green[0],green[1],l*(.8+k*.28));c.push(tone.r,tone.g,tone.b)}}
   for(let j=0;j<6;j+=far?2:1){const A=at(j/6),B=at((j+(far?2:1))/6),w=.045*(1-j/6)+.008;put([A[0]-X*w,A[1],A[2]-Z*w],[A[0]+X*w,A[1],A[2]+Z*w],B,.3)}
   for(let j=0;j<J;j++){
    const t=.12+.88*j/J,A=at(t),B=at(min(1,t+.02)),F=at(min(1.04,t+.1)),l=.95*Math.pow(sin(PI*(.1+t*.86)),.7)*(.85+r()*.3)
    const fx=(F[0]-A[0])/.1/len,fy=(F[1]-A[1])/.1/len,fz=(F[2]-A[2])/.1/len
    for(const side of [-1,1]){
     const droop=.28+.42*old+r()*.14+twist*side*.3,k=.62,tip=[A[0]+(X*side*(1-droop*.35)+fx*k)*l,A[1]+(fy*k-droop)*l,A[2]+(Z*side*(1-droop*.35)+fz*k)*l]
     const mid=[(A[0]+tip[0])/2+fx*.05,(A[1]+tip[1])/2+.07*l,(A[2]+tip[2])/2+fz*.05],lx=B[0]-A[0],ly=B[1]-A[1],lz=B[2]-A[2]
     if(far){const e=[fx*wide,fy*wide,fz*wide];put(A.map((v,q)=>v-e[q]),A.map((v,q)=>v+e[q]),tip,.19);continue}
     put([A[0]-lx*.5,A[1]-ly*.5,A[2]-lz*.5],[A[0]+lx*.5,A[1]+ly*.5,A[2]+lz*.5],mid,.17+.03*r());put([mid[0]-fx*.05,mid[1]-fy*.05,mid[2]-fz*.05],[mid[0]+fx*.05,mid[1]+fy*.05,mid[2]+fz*.05],tip,.2+.04*r())
    }
   }
  }
  const g=geometry(p,null,c);g.userData=far?{from:48,reach:320}:{reach:48};return g
 }
 // Trunk one unit tall, leaning a metre at the top, with leaf scar rings and a swollen foot.
 const trunk=(()=>{
  const p=[],n=[],uv=[],R=9,Q=26,ring=j=>{const t=j/Q,w=(.135+.1*Math.exp(-t*13)+.03*(1-t))*(j%2?1:.93);return [t*t*.95,t,w]}
  for(let j=0;j<Q;j++)for(let i=0;i<R;i++){
   const v=[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]]
   for(const [a,b] of v){const [x,y,w]=ring(b),q=a/R*PI*2;p.push(x+cos(q)*w,y,sin(q)*-w);n.push(cos(q),0,-sin(q));uv.push(a/R,b/Q*3.3)}
  }
  return geometry(p,n,null,uv)
 })()
 const foliage=far=>{
  const p=[],n=[],c=[],tone=new T.Color(),K=far?13:84,big=far?2.2:1
  seed=77
  for(let i=0;i<34;i++){
   const a=i*2.4,h=1-2*(i+.5)/34,w=sqrt(1-h*h)*(.72+r()*.3),C=[w*cos(a)*2.5,h*1.55+(r()-.5)*.5,w*sin(a)*2.5]
   for(let j=0;j<K;j++){
    const d=[r()-.5,r()-.42,r()-.5],l=hypot(...d)||1,k=.45+.55*r(),O=C.map((v,q)=>v+d[q]/l*k*.82*(q===1?.7:1))
    const U=new T.Vector3(r()-.5,r()-.5,r()-.5).normalize(),N=new T.Vector3(...O).multiplyScalar(.35).add(new T.Vector3(d[0]/l,d[1]/l+.5,d[2]/l)).normalize(),V=new T.Vector3().crossVectors(N,U).normalize().multiplyScalar((.11+r()*.06)*big);U.crossVectors(V,N).normalize().multiplyScalar((.056+r()*.03)*big)
    const q=(s,t)=>p.push(O[0]+V.x*s+U.x*t,O[1]+V.y*s+U.y*t,O[2]+V.z*s+U.z*t);q(-1,0);q(0,-1);q(1,0);q(-1,0);q(1,0);q(0,1)
    tone.setHSL(.24+r()*.05,.5,.1+.09*r()+.03*h);for(let e=0;e<6;e++){n.push(N.x,N.y,N.z);c.push(tone.r,tone.g,tone.b)}
   }
  }
  const g=geometry(p,n,c);g.userData=far?{from:42,reach:320}:{reach:42};return g
 }
 const stem=(()=>{
  const p=[],n=[],uv=[],tube=(A,B,a,b)=>{const D=new T.Vector3(...B).sub(new T.Vector3(...A)),X=new T.Vector3(1,0,.3).cross(D).normalize(),Y=new T.Vector3().crossVectors(D,X).normalize()
   const v=(i,t)=>{const q=i/7*PI*2,N=X.clone().multiplyScalar(cos(q)).addScaledVector(Y,sin(q)),w=a+(b-a)*t;p.push(A[0]+D.x*t+N.x*w,A[1]+D.y*t+N.y*w,A[2]+D.z*t+N.z*w);n.push(N.x,N.y,N.z);uv.push(i/7*.8,t*D.length()/2.6)}
   for(let i=0;i<7;i++){v(i,0);v(i+1,0);v(i+1,1);v(i,0);v(i+1,1);v(i,1)}}
  tube([0,0,0],[.12,2.3,0],.2,.14);for(let i=0;i<5;i++){const a=i*1.3;tube([.12,2.2,0],[1.5*cos(a),3.9+.3*(i%2),1.5*sin(a)],.1,.035)}
  return geometry(p,n,null,uv)
 })()
 return {crown:fronds(false),crownFar:fronds(true),trunk,canopy:foliage(false),canopyFar:foliage(true),stem}
}

export function createStreet({surf,near,trees}){
 let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[floor(rnd()*a.length)]
 const colors=new Map(),hex=h=>{if(!colors.has(h))colors.set(h,new T.Color(h));return colors.get(h)}
 const board=document.createElement('canvas');board.width=1280;board.height=1024
 const g=board.getContext('2d');g.textAlign='center'
 SIGNS.forEach(([a,b,bg,fg,font],i)=>{
  const X=(i%2)*640,Y=floor(i/2)*128;g.save();g.beginPath();g.rect(X,Y,640,128);g.clip();g.fillStyle=bg;g.fillRect(X,Y,640,128)
  g.fillStyle=fg;g.font=font;g.fillText(a,X+320,b?Y+66:Y+84,600);g.font='34px LocalSI, LocalTA, Arial';if(b)g.fillText(b,X+320,Y+110,590)
  // Sun fading and rain marks.
  const f=g.createLinearGradient(0,Y,0,Y+128);f.addColorStop(0,'#fff3');f.addColorStop(.3,'#fff0');f.addColorStop(1,'#3a2c1a40');g.fillStyle=f;g.fillRect(X,Y,640,128)
  for(let k=0;k<26;k++){g.fillStyle='#2a221810';const w=2+rnd()*9;g.fillRect(X+rnd()*640,Y,w,40+rnd()*88)}g.restore()
 })
 const art=new T.CanvasTexture(board);art.colorSpace=T.SRGBColorSpace;art.anisotropy=8
 const signs=new T.MeshStandardMaterial({map:art,roughness:.42})

 let B
 const begin=()=>{B={road:new Batch(['lane',2]),paver:new Batch(),concrete:new Batch(),plaster:new Batch(['top',1]),shutter:new Batch(),glass:new Batch(['pane',4]),metal:new Batch(),steel:new Batch(),cloth:new Batch(),signs:new Batch(),earth:new Batch()}}
 const finish=root=>{
  // Window bars and grilles are finer than a pixel from about 85 m. They go in slices that are left out past that.
  if(B.metal.i.length){
   const whole=B.metal.mesh(surf.metal,false),{position,...rest}=whole.geometry.attributes,slices=new Map(),p=position.array,q=B.metal.i;B.metal.i=[]
   for(let i=0;i<q.length;i+=3){const k=Math.floor(p[q[i]*3+2]/26);if(!slices.has(k))slices.set(k,[]);slices.get(k).push(q[i],q[i+1],q[i+2])}
   for(const list of slices.values()){
    const g=new T.BufferGeometry(),box=new T.Box3(),v=new T.Vector3();g.setAttribute('position',position);for(const [n,a] of Object.entries(rest))g.setAttribute(n,a);g.setIndex(list)
    for(const i of list)box.expandByPoint(v.fromArray(p,i*3));g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere());const o=new T.Mesh(g,surf.metal);o.custom=true;o.receiveShadow=true;o.userData.far=85;root.add(o)
   }
  }
  for(const [k,b] of Object.entries(B))if(b.i.length)root.add(b.mesh(k==='signs'?signs:surf[k==='steel'?'metal':k],!['road','paver','glass','signs','earth','metal'].includes(k)))}

 // ---- Solid pieces placed in a wall's own frame: u along it, y up, n out of it.
 const frame=(A,Z,out)=>{const L=hypot(Z[0]-A[0],Z[1]-A[1]),x=(Z[0]-A[0])/L,z=(Z[1]-A[1])/L;let nx=z,nz=-x;if(nx*out[0]+nz*out[1]<0){nx=-nx;nz=-nz}
  return {L,N:[nx,0,nz],U:[x,0,z],M:[-nx,0,-nz],W:[-x,0,-z],at:(u,y,n)=>[A[0]+x*u+nx*n,y,A[1]+z*u+nz*n]}}
 const UP=[0,1,0],DOWN=[0,-1,0]
 const front=(b,f,u,U,y,Y,n,c,e)=>b.face([f.at(u,y,n),f.at(U,y,n),f.at(U,Y,n),f.at(u,Y,n)],f.N,[[u,y],[U,y],[U,Y],[u,Y]],c,e)
 const side=(b,f,u,y,Y,n,N,dir,c,e)=>b.face([f.at(u,y,n),f.at(u,y,N),f.at(u,Y,N),f.at(u,Y,n)],dir>0?f.U:f.W,[[n+u,y],[N+u,y],[N+u,Y],[n+u,Y]],c,e)
 const level=(b,f,u,U,n,N,y,dir,c,e)=>b.face([f.at(u,y,n),f.at(U,y,n),f.at(U,y,N),f.at(u,y,N)],dir>0?UP:DOWN,[[u,n+y],[U,n+y],[U,N+y],[u,N+y]],c,e)
 const block=(b,f,u,U,y,Y,n,N,c,e,skip='')=>{front(b,f,u,U,y,Y,N,c,e);side(b,f,u,y,Y,n,N,-1,c,e);side(b,f,U,y,Y,n,N,1,c,e);if(!skip.includes('t'))level(b,f,u,U,n,N,Y,1,c,e);if(!skip.includes('b'))level(b,f,u,U,n,N,y,-1,c,e)}
 const tube=(b,A,Z,r,c,sides=6,r2=r)=>{
  const D=new T.Vector3(Z[0]-A[0],Z[1]-A[1],Z[2]-A[2]),l=D.length();D.normalize();const X=new T.Vector3(abs(D.y)>.9?1:0,abs(D.y)>.9?0:1,0).cross(D).normalize(),Y=new T.Vector3().crossVectors(D,X)
  for(let i=0;i<sides;i++){const a=i/sides*PI*2,d=(i+1)/sides*PI*2,m=(a+d)/2,q=(t,P,w)=>[P[0]+(X.x*cos(t)+Y.x*sin(t))*w,P[1]+(X.y*cos(t)+Y.y*sin(t))*w,P[2]+(X.z*cos(t)+Y.z*sin(t))*w]
   b.face([q(a,A,r),q(d,A,r),q(d,Z,r2),q(a,Z,r2)],[X.x*cos(m)+Y.x*sin(m),X.y*cos(m)+Y.y*sin(m),X.z*cos(m)+Y.z*sin(m)],[[a*r,0],[d*r,0],[d*r,l],[a*r,l]],c)}
 }
 const disc=(b,f,u,y,n,r,c,k=10)=>{const P=[],uv=[];for(let i=0;i<k;i++){const a=i/k*PI*2;P.push(f.at(u+cos(a)*r,y+sin(a)*r,n));uv.push([cos(a)*r,sin(a)*r])}b.face(P,f.N,uv,c)}
 const signOn=(f,u,U,y,Y,n,i)=>{const x=(i%2)/2,t=1-floor(i/2)/8,flip=f.N[2]*f.U[0]-f.N[0]*f.U[2]<0,a=flip?x+.5:x,z=flip?x:x+.5;B.signs.face([f.at(u,y,n),f.at(U,y,n),f.at(U,Y,n),f.at(u,Y,n)],f.N,[[a,t-.125],[z,t-.125],[z,t],[a,t]])}

 // Glass set in a frame, with bars that stand proud of it.
 function glazing(f,u,U,y,Y,n,{cols=2,rows=1,color='#d9d6cc',shop=0,bar=.05}={}){
  const c=hex(color),w=U-u,flip=f.N[2]*f.U[0]-f.N[0]*f.U[2]<0
  B.glass.face([f.at(u,y,n),f.at(U,y,n),f.at(U,Y,n),f.at(u,Y,n)],f.N,flip?[[w,0],[0,0],[0,Y-y],[w,Y-y]]:[[0,0],[w,0],[w,Y-y],[0,Y-y]],null,[w,Y-y,rnd(),shop])
  const N=n+.045,m=B.metal
  for(const [a,b,d,e] of [[u,U,y,y+bar],[u,U,Y-bar,Y]])block(m,f,a,b,d,e,n,N,c)
  for(let i=0;i<=cols;i++){const x=u+(w-bar)*i/cols;block(m,f,x,x+bar,y+bar,Y-bar,n,N,c,null,'tb')}
  for(let i=1;i<rows;i++){const h=y+(Y-y)*(rows===2?.74:i/rows);block(m,f,u+bar,U-bar,h,h+bar,n,N-.01,c)}
 }
 // Wall with one opening. The four sides of the opening are real faces.
 function pierced(f,u,U,y,Y,a,A,d,D,deep,c,e,sill=true){
  const p=B.plaster;if(a>u)front(p,f,u,a,y,Y,0,c,e);if(A<U)front(p,f,A,U,y,Y,0,c,e);if(d>y)front(p,f,a,A,y,d,0,c,e);if(D<Y)front(p,f,a,A,D,Y,0,c,e)
  side(p,f,a,d,D,-deep,0,1,c,e);side(p,f,A,d,D,-deep,0,-1,c,e);level(p,f,a,A,-deep,0,D,-1,c,e);if(sill)level(p,f,a,A,-deep,0,d,1,c,e)
 }
 function conditioner(f,u,y,n=.08){
  const c=hex(pick(['#d6d4cb','#c9c7bb','#dedcd4']));block(B.steel,f,u,u+.82,y,y+.56,n,n+.3,c);disc(B.metal,f,u+.31,y+.28,n+.304,.215,hex('#26292b'));disc(B.metal,f,u+.31,y+.28,n+.308,.06,c,6)
  for(let i=-2;i<=2;i++)block(B.metal,f,u+.1,u+.52,y+.275+i*.08,y+.285+i*.08,n+.3,n+.315,c,null,'tb')
  for(const q of [.1,.66])block(B.metal,f,u+q,u+q+.05,y-.06,y,0,n+.32,hex('#55504a'));tube(B.metal,f.at(u+.8,y+.15,.03),f.at(u+.8,y+1.5,.03),.018,hex('#d8d3c4'),4)
 }
 function railing(f,u,U,y,n,style,c,e,tint,ends){
  const faces=[[f,u,U]];if(ends)for(const [q,out] of [[u,f.W],[U,f.U]]){const a=f.at(q,0,0),b=f.at(q,0,n);faces.push([frame([a[0],a[2]],[b[0],b[2]],[out[0],out[2]]),0,n])}
  for(const [k,[q,a,A]] of faces.entries()){const N=k?0:n
   if(style==='solid'){block(B.plaster,q,a,A,y,y+.86,N-.09,N,tint,e);front(B.plaster,{...q,N:q.M},a,A,y,y+.86,N-.09,tint,e);block(B.plaster,q,a-.02,A+.02,y+.86,y+.93,N-.12,N+.03,c,e)}
   else{const m=hex(style==='bars'?'#3b4144':style);block(B.metal,q,a,A,y+.95,y+1,N-.05,N,m);block(B.metal,q,a,A,y+.08,y+.11,N-.04,N-.01,m);const s=max(2,round((A-a)/.13));for(let i=0;i<=s;i++){const x=a+(A-a-.018)*i/s;front(B.metal,q,x,x+.018,y+.02,y+.95,N-.015,m);side(B.metal,q,x,y+.02,y+.95,N-.033,N-.015,-1,m);side(B.metal,q,x+.018,y+.02,y+.95,N-.033,N-.015,1,m)}}
  }
 }
 const laundry=(f,u,U,y,n)=>{tube(B.metal,f.at(u,y+1.55,n),f.at(U,y+1.55,n),.008,hex('#d8d8d8'),3);for(let x=u+.1;x<U-.5;x+=.15+rnd()*.3){const w=.3+rnd()*.35,l=.5+rnd()*.5,c=hex(pick(['#d9d5cc','#a33b32','#31597d','#d7a63a','#e8e6df','#3d6b56','#c78fa0']));B.cloth.face([f.at(x,y+1.55,n),f.at(x+w,y+1.55,n),f.at(x+w*.96,y+1.55-l,n+.05),f.at(x+.02,y+1.53-l,n+.02)],f.N,[[0,0],[1,0],[1,1],[0,1]],c);x+=w}}

 // ---- Floors
 function upper(f,h,kind,u,U,y,Y,e,tint,trim,plain){
  const w=U-u
  if(kind==='window'){
   const a=min(w-1,1.9)/2,m=(u+U)/2,d=y+.95,D=y+2.35
   if(plain&&rnd()<.35||a<.35)return front(B.plaster,f,u,U,y,Y,0,tint,e)
   pierced(f,u,U,y,Y,m-a,m+a,d,D,.2,tint,e);glazing(f,m-a,m+a,d,D,-.17,{cols:a>.7?3:2,rows:rnd()<.5?2:1,color:h.frame})
   block(B.plaster,f,m-a-.08,m+a+.08,d-.08,d,0,.09,trim,e)
   if(!plain)block(B.plaster,f,m-a-.22,m+a+.22,D+.1,D+.19,0,.58,trim,e)
   if(h.grille)for(let x=m-a+.12;x<m+a;x+=.14)block(B.metal,f,x,x+.016,d,D,-.05,-.03,hex('#ded9cc'),null,'tb')
   if(rnd()<(plain?.22:.34))conditioner(f,rnd()<.5?m-.41:min(U-.9,m+a+.02),y+.18)
  }else if(kind==='balcony'){
   const a=min(w-1,2.5)/2,m=(u+U)/2,D=y+2.3
   pierced(f,u,U,y,Y,m-a,m+a,y+.06,D,.2,tint,e);glazing(f,m-a,m+a,y+.06,D,-.17,{cols:3,rows:2,color:h.frame})
   block(B.concrete,f,u+.2,U-.2,y-.15,y+.05,0,1.3,trim);railing(f,u+.22,U-.22,y+.05,1.27,h.rail,trim,e,tint,true)
   if(rnd()<.3)laundry(f,u+.4,U-.4,y,.95);if(rnd()<.35)conditioner(f,m+a-.1,y+.06+.35*(rnd()<.5),.1)
   if(rnd()<.45)plant(f,rnd()<.5?u+.5:U-.5,y+.05,.95)
  }else if(kind==='loggia'){
   const a=u+.16,A=U-.16,d=y+.02,D=Y-.42,n=-1.45,m=(u+U)/2,q=min(1.3,(A-a)/2-.3)
   pierced(f,u,U,y,Y,a,A,d,D,1.45,tint,e);const back=h.accent??trim
   front(B.plaster,f,a,m-q,d,D,n,back,e);front(B.plaster,f,m+q,A,d,D,n,back,e);if(D>y+2.25)front(B.plaster,f,m-q,m+q,y+2.25,D,n,back,e)
   glazing(f,m-q,m+q,d,y+2.25,n-.02,{cols:3,rows:1,color:'#3d4447'});block(B.concrete,f,u,U,y-.16,y+.02,0,.14,hex('#cfcabd'))
   railing(f,a,A,y+.02,-.03,h.rail,trim,e,tint,false);if(rnd()<.25)laundry(f,a+.3,A-.3,y,-.7);if(rnd()<.35)conditioner(f,a+.1,y+.05,n+.06);if(rnd()<.4)plant(f,A-.5,y+.02,-.5)
  }else{
   pierced(f,u,U,y,Y,u,U,y+.95,Y-.5,.22,tint,e);glazing(f,u,U,y+.95,Y-.5,-.19,{cols:2,rows:1,color:'#4b5356',bar:.06});block(B.plaster,f,u,U,Y-.5,Y-.36,0,.42,trim,e)
  }
 }
 function plant(f,u,y,n){
  tube(B.concrete,f.at(u,y,n),f.at(u,y+.34,n),.14,hex('#a5583a'),7,.19)
  for(let i=0;i<22;i++){const a=i*2.4,r=.05+rnd()*.16,h=.4+rnd()*.5,c=hex(pick(['#4c7a2f','#3b6526','#6c9440','#8d3a5a']));B.cloth.face([f.at(u,y+.34,n),f.at(u+cos(a)*r+.05,y+h,n+sin(a)*r),f.at(u+cos(a)*(r+.1),y+h-.05,n+sin(a)*(r+.1)),f.at(u+cos(a)*r-.04,y+h*.92,n+sin(a)*r+.05)],[f.N[0]*.6,.8,f.N[2]*.6],[[0,0],[1,0],[1,1],[0,1]],c)}
 }
 function shops(f,h,e,tint,trim){
  const k=max(1,round(f.L/4.6)),w=f.L/k,Y=3.9
  for(let i=0;i<k;i++){
   const u=i*w,U=u+w,a=u+.22,A=U-.22,state=rnd(),sign=h.signs[i%h.signs.length]
   pierced(f,u,U,KERB-.1,Y,a,A,.3,2.95,.5,tint,e,false);front(B.concrete,f,a,A,0,.3,-.02,hex('#9c978b'));level(B.concrete,f,a,A,-.5,-.02,.3,1,hex('#a7a195'))
   if(state<.3){front(B.shutter,f,a,A,.3,2.95,-.2,hex(pick(['#a8b0ae','#54789a','#8d9a8a','#b0a48a','#9a4a3a'])));block(B.metal,f,a,A,2.72,2.95,-.2,-.02,hex('#777b7a'))}
   else{const m=a+(A-a)*.36;glazing(f,a,m,.3,2.95,-.42,{cols:1,rows:2,color:'#33383a',shop:1});glazing(f,m,A,.3,2.95,-.42,{cols:max(2,round((A-m)/1.3)),rows:1,color:'#33383a',shop:1});block(B.metal,f,m-.22,m-.18,1.05,1.5,-.4,-.32,hex('#c8c8c4'))
    if(state>.72)for(let j=0;j<3;j++)block(B.cloth,f,a+.3+j*.62,a+.78+j*.62,.17,.55+.16*(j%2),.25,.66,hex(pick(['#b38a55','#4b6f8c','#a8452f','#c9b48a'])))}
   block(B.steel,f,u+.1,U-.1,3.02,3.84,0,.16,hex('#3a3d3e'));signOn(f,u+.13,U-.13,3.05,3.81,.166,sign)
   if(rnd()<.45){const c=hex(pick(['#9b2f27','#27604f','#2b4f7d','#b98a35','#d8d2c2'])),p=7,d=1.65,q=j=>a-.05+(A-a+.1)*j/p
    for(let j=0;j<p;j++){const z=(j+(j%2?0:0))%2?c:hex('#e4dfd1'),n=[f.N[0]*.38,.92,f.N[2]*.38];B.cloth.face([f.at(q(j),2.95,.17),f.at(q(j+1),2.95,.17),f.at(q(j+1),2.4,d),f.at(q(j),2.4,d)],n,[[0,0],[1,0],[1,1],[0,1]],z);front(B.cloth,f,q(j),q(j+1),2.2,2.4,d,z)}
    for(const x of [a,A])tube(B.steel,f.at(x,2.1,.02),f.at(x,2.4,d),.016,hex('#8a8c8a'),4)}
   else if(rnd()<.5){const S=f.at(0,0,0),x=u+.06,p=frame([f.at(x,0,.1)[0],f.at(x,0,.1)[2]],[f.at(x,0,1)[0],f.at(x,0,1)[2]],[f.W[0],f.W[2]]),r={...p,N:p.M},i2=pick(h.signs);block(B.metal,p,.05,.95,4.15,4.95,-.1,0,hex('#3a3d3e'));signOn(p,.07,.93,4.17,4.93,.006,i2);signOn(r,.07,.93,4.17,4.93,-.106,i2)}
  }
  block(B.concrete,f,-.02,f.L+.02,Y,Y+.15,0,1.15,hex('#c3beb1'));return Y+.15
 }
 function market(f,h,e,tint,trim){
  const k=max(2,round(f.L/4)),w=f.L/k,Y=5.1
  for(let i=0;i<k;i++){const u=i*w,U=u+w,door=i===floor(k/2);pierced(f,u,U,0,Y,u+.14,U-.14,.22,3.5,.3,tint,e);glazing(f,u+.14,U-.14,.22,3.5,-.26,{cols:door?2:3,rows:door?1:2,color:'#d4d6d3',shop:1})
   if(!door){const c=pick([12,1,5]);signOn(f,u+.5,U-.5,1.05,1.65,-.205,c)}}
  block(B.steel,f,.1,f.L-.1,3.62,5,0,.24,hex('#a82523'));const m=f.L/2;signOn(f,m-3.7,m+3.7,3.66,4.96,.246,12);block(B.concrete,f,0,f.L,3.5,3.62,0,1.9,hex('#d2cdc1'))
  return Y
 }
 function lobby(f,h,e,tint,trim){
  const k=max(2,round(f.L/4.4)),w=f.L/k,Y=3.7
  for(let i=0;i<k;i++){const u=i*w,U=u+w,kind=i===floor(k/2)?2:i%3
   if(kind===2){pierced(f,u,U,0,Y,u+.5,U-.5,.2,2.9,.6,tint,e);glazing(f,u+.5,U-.5,.2,2.9,-.55,{cols:3,rows:2,color:'#3d4245',shop:1});block(B.concrete,f,u+.1,U-.1,3,3.16,0,1.7,trim);block(B.concrete,f,u+.3,U-.3,0,.2,-.02,.7,hex('#aaa497'))}
   else if(kind){pierced(f,u,U,0,Y,u+.35,U-.35,.1,2.7,.3,tint,e);front(B.shutter,f,u+.35,U-.35,.1,2.7,-.2,hex(pick(['#9aa4a6','#7c8c86','#a39a86'])))}
   else{pierced(f,u,U,0,Y,u+.7,U-.7,1.3,2.5,.2,tint,e);glazing(f,u+.7,U-.7,1.3,2.5,-.17,{cols:3,rows:1,color:'#d8d4c8'});for(let x=u+.8;x<U-.7;x+=.15)block(B.metal,f,x,x+.018,1.3,2.5,-.06,-.04,hex('#42474a'),null,'tb')}}
  return Y
 }

 function building(id,ring){
  const h=HOUSES[id];seed=id%99991+7;h.frame??=pick(['#e2ded2','#5b4636','#d3d2cc','#7a5a40']);h.grille??=h.floors<5&&rnd()<.5
  const P=ring.map(([x,z])=>{for(let i=0;i<4;i++){const q=near(x,z),m=q.R?.n==='Marine Drive'?3.1:1.55;if(q.best>=m)break;const d=hypot(x-q.X,z-q.Z)||1;x+=(x-q.X)/d*(m-q.best);z+=(z-q.Z)/d*(m-q.best)}return [x,z]})
  let area=0;P.forEach(([x,z],i)=>{const [u,v]=P[(i+1)%P.length];area+=x*v-u*z});const turn=Math.sign(area)
  const tint=hex(h.tint),trim=hex(h.trim),base=h.ground==='super'?5.1:h.ground==='shops'?4.05:3.7,H=(h.ground?base:3.2)+(h.floors-1)*3.1,e=[H+.9]
  const ground={shops,super:market,lobby}[h.ground]
  P.forEach((A,i)=>{
   const Z=P[(i+1)%P.length],L=hypot(Z[0]-A[0],Z[1]-A[1]);if(L<.6)return
   const f=frame(A,Z,[(Z[1]-A[1])*turn,-(Z[0]-A[0])*turn]),face=f.N[0]<-.55?'front':f.N[0]>.55?'back':'side'
   if(face==='back'){front(B.plaster,f,0,L,0,H,0,tint,e)}
   else{
    let y=0;const show=face==='front'
    if(show&&ground)y=ground(f,h,e,tint,trim)
    const k=max(1,round(L/(show?h.bay:h.bay+.7))),w=L/k,plan=show?h.plan:'window'
    const tall=(H-y)/max(1,round((H-y)/3.1))
    for(let Y=y;Y<H-.5;Y+=tall){
     if(show&&h.plan==='window'&&Y>0)block(B.plaster,f,0,L,Y-.07,Y+.07,0,.07,trim,e)
     for(let j=0;j<k;j++)upper(f,h,plan,j*w,j*w+w,Y,Y+tall,e,tint,trim,!show)
    }
    for(const u of show?[.18,L-.18]:[L*.5])tube(B.metal,f.at(u,.1,.07),f.at(u,H+.1,.07),.05,hex(pick(['#b9b7ae','#8c8f8c','#cfcabb'])),5)
   }
   if(h.roof!=='hip'){block(B.plaster,f,0,L,H,H+.82,-.16,0,tint,e,'tb');front(B.plaster,{...f,N:f.M},0,L,H,H+.82,-.16,tint,e);block(B.concrete,f,-.04,L+.04,H+.82,H+.92,-.2,.06,trim)}
  })
  const flat=P.map(([x,z])=>new T.Vector2(x,z)),cap=(b,y,c,ring=flat)=>{for(const t of T.ShapeUtils.triangulateShape(ring,[]))b.face(t.map(i=>[ring[i].x,y,ring[i].y]),UP,t.map(i=>[ring[i].x,ring[i].y]),c)}
  const mx=P.reduce((n,a)=>n+a[0],0)/P.length,mz=P.reduce((n,a)=>n+a[1],0)/P.length
  if(h.roof==='hip'&&P.length===4){
   const out=P.map(([x,z])=>{const d=hypot(x-mx,z-mz);return [x+(x-mx)/d*.9,z+(z-mz)/d*.9]}),D=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),q=D(out[0],out[1])>D(out[1],out[2])?out:[out[1],out[2],out[3],out[0]],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
   const s=mid(q[1],q[2]),t=mid(q[3],q[0]),l=D(s,t),w=D(q[1],q[2])/2,a=[s[0]+(t[0]-s[0])*w/l,s[1]+(t[1]-s[1])*w/l],b=[t[0]+(s[0]-t[0])*w/l,t[1]+(s[1]-t[1])*w/l],R=H+2.2,c=hex('#a4583f')
   const slope=(pts)=>{const V=pts.map(([x,z,y])=>new T.Vector3(x,y,z)),n=new T.Vector3().crossVectors(V[1].clone().sub(V[0]),V[2].clone().sub(V[0])).normalize();if(n.y<0)n.negate();const along=V[1].clone().sub(V[0]).normalize(),down=new T.Vector3().crossVectors(n,along);B.shutter.face(V.map(v=>v.toArray()),n.toArray(),V.map(v=>[v.dot(down),v.dot(along)*1.6]),c)}
   const g=p=>[...p,H-.12],r=p=>[...p,R];slope([g(q[0]),g(q[1]),r(a),r(b)]);slope([g(q[2]),g(q[3]),r(b),r(a)]);slope([g(q[1]),g(q[2]),r(a)]);slope([g(q[3]),g(q[0]),r(b)]);for(const t of T.ShapeUtils.triangulateShape(out.map(p=>new T.Vector2(...p)),[]))B.concrete.face(t.map(i=>[out[i][0],H-.13,out[i][1]]),DOWN,t.map(i=>out[i]),trim)
  }else{
   cap(B.concrete,H+.02,hex('#8f8a7f'))
   const f=frame([mx-2,mz],[mx+2,mz],[0,1]);block(B.plaster,f,0,3.2,H,H+2.5,-1.4,1.4,tint,e);level(B.concrete,f,-.2,3.4,-1.6,1.6,H+2.62,1,trim);block(B.concrete,f,-.2,3.4,H+2.5,H+2.62,-1.6,1.6,trim)
   for(let i=0;i<(h.floors>4?3:2);i++){const x=P[0][0]*.45+mx*.55+i*1.7,z=P[0][1]*.45+mz*.55,c=hex(h.floors%2?'#1d2023':'#2c5f95');tube(B.metal,[x,H+.9,z],[x,H+2.1,z],.66,c,12);tube(B.metal,[x,H+2.1,z],[x,H+2.45,z],.66,c,12,.24);tube(B.metal,[x,H,z],[x,H+.9,z],.5,hex('#77736a'),4)}
  }
 }

 // ---- Ground
 const spots=[]
 function ribbon(p,s,S,o,O,half,y,marked,gaps=[]){
  const list=[s];while(list.at(-1)<S-.01){const a=list.at(-1),close=gaps.some(m=>abs(a-m)<9);list.push(min(S,a+(close?1:4)))}
  for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i],m=(a+b)/2,flag=marked?(gaps.some(q=>abs(m-q)<SIDE+TURN)?1:2):0
   const q=(s,o)=>{const [x,z]=p.at(s,o);return [x,y,z]};B.road.face([q(a,o),q(b,o),q(b,O),q(a,O)],UP,[[o,a],[o,b],[O,b],[O,a]],null,[half,flag])}
 }
 // Lays kerb stones and paving along a line of points. Land lies to the right of it.
 function edge(points,width,painted){
  const N=points.map((_,i)=>{const a=points[max(0,i-1)],b=points[min(points.length-1,i+1)],d=hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/d,(b[0]-a[0])/d]}),inner=[];let run=0
  const at=(i,o,y)=>[points[i][0]+N[i][0]*o,y,points[i][1]+N[i][1]*o]
  for(let i=0;i<points.length;i++){const w=points[i][2]??width;inner.push([at(i,w,0)[0],at(i,w,0)[2]]);if(!i)continue
   const l=hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]),r=run+l,j=i-1,n=[-(N[i][0]+N[j][0])/2,0,-(N[i][1]+N[j][1])/2],v=points[j][2]??width
   const c=hex(painted(points[j])?(i%2?'#d9d6cb':'#2b2b2b'):'#b3ada0'),K=KERB+.008
   B.concrete.face([at(j,0,-.05),at(i,0,-.05),at(i,0,K-.03),at(j,0,K-.03)],n,[[run,0],[r,0],[r,.2],[run,.2]],c)
   B.concrete.face([at(j,0,K-.03),at(i,0,K-.03),at(i,.035,K),at(j,.035,K)],[n[0]*.7,.7,n[2]*.7],[[run,.2],[r,.2],[r,.25],[run,.25]],c)
   B.concrete.face([at(j,.035,K),at(i,.035,K),at(i,.16,K),at(j,.16,K)],UP,[[run,.25],[r,.25],[r,.38],[run,.38]],c)
   B.concrete.face([at(j,-.38,.024),at(i,-.38,.024),at(i,0,.03),at(j,0,.03)],UP,[[run,1],[r,1],[r,1.38],[run,1.38]],hex('#7d796f'))
   B.paver.face([at(j,.16,KERB),at(i,.16,KERB),at(i,w,KERB),at(j,v,KERB)],UP,[[run,.16],[r,.16],[r,w],[run,v]])
   run=r}
  return inner
 }
 const corner=(p,m,sign)=>{
  const [ax,az]=MAIN.at(m+sign*(SIDE+TURN),HALF),[cx,cz]=MAIN.at(m+sign*(SIDE+TURN+2),HALF),[bx,bz]=p.at(HALF+TURN,-sign*SIDE),[dx,dz]=p.at(HALF+TURN+2,-sign*SIDE)
  const u=cx-ax,v=cz-az,g=dx-bx,h=dz-bz,t=((bx-ax)*h-(bz-az)*g)/(u*h-v*g),X=ax+u*t,Z=az+v*t,a=[]
  for(let i=0;i<=8;i++){const q=i/8,k=(1-q)**2,l=2*q*(1-q),n=q*q;a.push([ax*k+X*l+bx*n,az*k+Z*l+bz*n,2.7-1.35*q])}return a}
 function wall(points,y,tint,gate){
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],f=frame(a,b,[-1,0]),e=[y+KERB],c=hex(tint);if(gate===i){bars(f,y);continue}
   front(B.plaster,f,0,f.L,0,y,0,c,e);front(B.plaster,{...f,N:f.M},0,f.L,0,y,-.15,c,e);block(B.concrete,f,-.03,f.L+.03,y,y+.08,-.19,.04,hex('#c9c3b5'));for(let u=0;u<=f.L+.01;u+=max(1.6,f.L/max(1,round(f.L/3.2))))block(B.plaster,f,max(-.02,u-.15),min(f.L+.02,u+.15),0,y+.16,-.19,.05,c,e)}
 }
 function bars(f,y){for(const [a,b] of [[.05,f.L/2-.02],[f.L/2+.02,f.L-.05]]){const m=hex('#2e3a3c');for(const h of [.28,1,y-.05])block(B.metal,f,a,b,h,h+.05,-.1,-.05,m);for(let x=a;x<b;x+=.13)block(B.metal,f,x,x+.022,.25,y+.08,-.09,-.06,m,null,'tb')}}
 const cable=(A,Z,sag,r,c='#17181a')=>{let p=A;for(let i=1;i<=9;i++){const t=i/9,q=[A[0]+(Z[0]-A[0])*t,A[1]+(Z[1]-A[1])*t-sag*4*t*(1-t),A[2]+(Z[2]-A[2])*t];tube(B.metal,p,q,r,hex(c),3);p=q}}

 function plot({from,to,a,b},grow){
  seed=round(a*7)+3
  ribbon(MAIN,a,b,-HALF-.35,HALF+TURN+.3,HALF,.02,true,[M0,M1,M2])
  // Land side: down one side street, along Marine Drive, and up the next.
  const east=[],put=(s,o)=>{const [x,z]=MAIN.at(s,o);east.push([x,z,2.7])}
  if(from){for(let t=from.end;t>HALF+TURN+.6;t-=1.5)east.push([...from.at(t,-SIDE),1.35]);east.push(...corner(from,a,1).reverse())}else put(a,HALF)
  const s=from?a+SIDE+TURN:a,S=to?b-SIDE-TURN:b,k=Math.ceil((S-s)/1);for(let i=1;i<k;i++)put(s+(S-s)*i/k,HALF)
  if(to){east.push(...corner(to,b,-1));for(let t=HALF+TURN+.9;t<to.end;t+=1.5)east.push([...to.at(t,SIDE),1.35])}else put(b,HALF)
  const close=q=>[a,b].some((m,i)=>(i?to:from)&&hypot(q[0]-MAIN.at(m,HALF)[0],q[1]-MAIN.at(m,HALF)[1])<15)
  const inner=edge(east,2.7,close),far=[to?null:MAIN.at(b,48),from?null:MAIN.at(a,48)].filter(Boolean),yard=[...inner,...far].map(p=>new T.Vector2(...p))
  for(const t of T.ShapeUtils.triangulateShape(yard,[]))B.concrete.face(t.map(i=>[yard[i].x,KERB-.006,yard[i].y]),UP,t.map(i=>[yard[i].x,yard[i].y]),hex('#a49c8c'))
  // Sea side: kerb, a narrow walk, then a bank down to the railway.
  const west=[],w=Math.ceil(b-a);for(let i=0;i<=w;i++)west.push(MAIN.at(b-(b-a)*i/w,-HALF))
  const shore=edge(west,1.75,()=>false)
  for(let i=1;i<shore.length;i++){const p=shore[i-1],q=shore[i],out=o=>{const t=b-(b-a)*o/w,[x,z]=MAIN.at(t,-HALF-3.2);return [x,-.1,z]},y=KERB+.01;B.concrete.face([[p[0],y,p[1]],[q[0],y,q[1]],...[i,i-1].map(j=>{const [x,z]=MAIN.at(b-(b-a)*j/w,-HALF-1.9);return [x,y,z]})],UP,[[0,i],[0,i+1],[.15,i+1],[.15,i]],hex('#a8a295'))
   const c=j=>{const [x,z]=MAIN.at(b-(b-a)*j/w,-HALF-1.9);return [x,KERB+.01,z]};B.earth.face([c(i-1),c(i),out(i),out(i-1)],[-.2,.98,0],[[0,0],[0,0],[0,0],[0,0]])}
  // Side street surface, a touch lower so the main road lies over it.
  if(from)ribbon(from,HALF-1,from.end,-SIDE-.1,SIDE+.1,SIDE,.016,false)
  for(let t=a+5;t<b-4;t+=12+rnd()*6){const [x,z]=MAIN.at(t,-HALF-2.55);grow.palm(x,z)}
  // Poles and overhead lines on the land side.
  let last=null
  for(let t=a+(from?13:4);t<b-(to?10:0);t+=33+rnd()*4){
   const [x,z]=MAIN.at(t,HALF+.62),[x2,z2]=MAIN.at(t,HALF-2.1),[x3,z3]=MAIN.at(t+1,HALF+.62),c=hex('#a7a298'),d=hypot(x3-x,z3-z),ax=(x3-x)/d,az=(z3-z)/d,cx=-az,cz=ax
   tube(B.concrete,[x,0,z],[x,9.2,z],.17,c,8,.1)
   const arms=[[8.75,.9],[8.1,.75]];for(const [y,l] of arms)tube(B.steel,[x-cx*l,y,z-cz*l],[x+cx*l,y,z+cz*l],.045,hex('#5d5a54'),4)
   tube(B.steel,[x,7.5,z],[x+(x2-x)*.55,8.25,z+(z2-z)*.55],.035,hex('#8b8f90'),5);tube(B.metal,[x+(x2-x)*.55,8.25,z+(z2-z)*.55],[x2,8.3,z2],.035,hex('#8b8f90'),5);const L=frame([x2-ax*.14,z2-az*.14],[x2+ax*.14,z2+az*.14],[-cx,-cz]);block(B.metal,L,0,.28,8.22,8.34,-.35,.4,hex('#b9bcbb'));level(B.metal,L,.03,.25,-.3,.35,8.215,-1,hex('#f4f1e2'))
   const now=[];for(const [y,l] of arms)for(const q of y>8.5?[-1,0,1]:[-1,1]){const p=[x+cx*l*q*.95,y+.14,z+cz*l*q*.95];tube(B.metal,[p[0],y+.02,p[2]],p,.03,hex('#6b3a2a'),5);now.push(p)}
   now.push([x+cx*.12,6.9,z+cz*.12],[x+cx*.12,6.6,z+cz*.12]);tube(B.metal,[x,6.4,z],[x,7.1,z],.14,hex('#34383a'),6)
   if(last)now.forEach((p,i)=>cable(last[i],p,i<5?.45+.05*i:.8+.12*i,i<5?.013:.026))
   last=now;const reach=MAIN.at(t+3,HALF+4.2),hit=near(...reach);if(hit.best>2.5)cable([x,6.7,z],[reach[0],5.6,reach[1]],.3,.012)
   if(rnd()<.4){const q=frame([x-ax*.3,z-az*.3],[x+ax*.3,z+az*.3],[-cx,-cz]);block(B.metal,q,.05,.55,1.7,2.3,.14,.32,hex('#8c9391'))}
  }
  for(let t=a+10;t<b;t+=24){const [x,z]=MAIN.at(t,-HALF+.2),[u,v]=MAIN.at(t+.6,-HALF+.2),f=frame([x,z],[u,v],[1,0]);level(B.metal,f,0,.6,-.14,.16,.036,1,hex('#26282a'));for(let i=0;i<5;i++)level(B.metal,f,.05+i*.11,.1+i*.11,-.12,.14,.04,1,hex('#5d5f5e'))}
 }
 const tree=(grow,x,z,k=1)=>grow.tree(x,z,k*(.85+rnd()*.35))
 // Walls, gates and trees in the gaps the map leaves between buildings.
 function yards(name,grow){
  const P=(z,o)=>{const s=MAIN.locate(...[MAIN.P.reduce((b,p)=>abs(p[1]-z)<abs(b[1]-z)?p:b)[0],z]).s;return MAIN.at(s,o)}
  if(name==='0:2'){
   wall([P(449,11.6),P(444.5,11.6),P(440.5,11.6),P(429,11.6)],1.75,'#dcd3bd',2)
   for(const [z,o,k] of [[447,15,1],[434,16,1.25],[430.5,19.5,1],[448,22,1.1],[439,27,.9]])tree(grow,...P(z,o),k);for(const z of [445,441.6,437.5,433])grow.bush(...P(z,12.9))
   spots.push({z:442,x:P(442.4,20)[0],Z:442.4,a:1.35},{z:438,x:P(438.6,19)[0],Z:438.6,a:1.4})
   wall([P(369,10.8),P(365.6,10.8)],2,'#cbbfa6');tree(grow,...P(367.5,16),1)
   wall([P(343,10.6),P(340.4,10.6),P(337.6,10.6)],1.9,'#d6cdb9',2);tree(grow,...P(339,17),1.15);tree(grow,...P(341,26),1)
   wall([P(322,11),P(318.5,11),P(315.5,11)],1.8,'#c9c6b9',1);tree(grow,...P(317.5,18),1.2);tree(grow,...P(320,27),1)
  }else{
   wall([P(488,12),P(483,12),P(479,12),P(473.5,12)],1.9,'#d3c6a8',2);for(const [z,o,k] of [[485.5,15.5,1.2],[476.5,17,1.1],[481,24,1.3],[474,27,1]])tree(grow,...P(z,o),k);for(const z of [486.5,476,474.4])grow.bush(...P(z,13.3))
   spots.push({z:481,x:P(480.6,18)[0],Z:480.6,a:1.35});tree(grow,...P(523,14),1)
  }
 }
 const inBlock=(x,z)=>x>20&&x<170&&z>240&&z<605
 surf.crossings.value=[M1-8,M1+8,M2-8,M2+8]
 return {
  // Where a traffic light stands: how far back from the junction and how far out, so it clears the rounded kerbs.
  signal:main=>main?[SIDE+TURN+2,HALF+.85]:[HALF+TURN+1.5,SIDE+.75],
  spots,
  ownsRoad:q=>owned.has(key(q.x,q.z,q.u,q.v)),
  ownsHouse:q=>!!HOUSES[q.id],
  covers(x,z){if(!inBlock(x,z))return false;const q=MAIN.locate(x,z);return q.o>-HALF-4&&q.o<46},
  // Height of the ground a person stands on.
  height(x,z){if(!this.covers(x,z))return 0;const q=near(x,z);return q.best>.05&&MAIN.locate(x,z).o>-HALF-1.9?KERB:0},
  build(cell,root,grow){
   const houses=cell.items.filter(q=>q.k==='b'&&HOUSES[q.id]),plots=PLOTS.filter(p=>p.cell===cell.key);if(!houses.length&&!plots.length)return
   begin();for(const q of houses)building(q.id,q.p);for(const p of plots)plot(p,grow);if(plots.length){for(let i=spots.length;i--;)if(spots[i].cell===cell.key)spots.splice(i,1);const n=spots.length;yards(cell.key,grow);for(let i=n;i<spots.length;i++)spots[i].cell=cell.key}
   finish(root)
  }
 }
}
