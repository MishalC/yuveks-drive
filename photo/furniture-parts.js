// Shapes for street furniture. Everything is made in code. Local axes: x runs along the road, y up, z towards the road.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {hypot,sin,cos,abs,min,max,PI}=Math

// A surface: colour, roughness, metalness, how far the colour of each copy tints it, and how dirty it gets.
const S=(hex,rough=.8,metal=0,tint=0,dirt=.5)=>{const c=new T.Color(hex);return [c.r,c.g,c.b,rough,metal,tint,dirt]}

class Kit{
 constructor(){this.p=[];this.n=[];this.c=[];this.f=[];this.i=[];this.m=null}
 // Everything drawn inside go() is placed by this matrix first.
 turn(x,y,z,ry,rx,go,rz=0){const was=this.m,m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx||0,ry||0,rz,'YXZ')).setPosition(x,y,z);this.m=was?was.clone().multiply(m):m;go();this.m=was;return this}
 v(x,y,z,a,b,c,s){
  const e=this.m?.elements
  if(e){[x,y,z]=[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];[a,b,c]=[e[0]*a+e[4]*b+e[8]*c,e[1]*a+e[5]*b+e[9]*c,e[2]*a+e[6]*b+e[10]*c]}
  const l=hypot(a,b,c)||1;this.p.push(x,y,z);this.n.push(a/l,b/l,c/l);this.c.push(s[0],s[1],s[2]);this.f.push(s[3],s[4],s[5],s[6]);return this.p.length/3-1
 }
 // The stated normals decide which side is the front.
 tri(a,b,c){
  const p=this.p,n=this.n,A=a*3,B=b*3,C=c*3,x=p[B]-p[A],y=p[B+1]-p[A+1],z=p[B+2]-p[A+2],u=p[C]-p[A],v=p[C+1]-p[A+1],w=p[C+2]-p[A+2]
  const k=(y*w-z*v)*(n[A]+n[B]+n[C])+(z*u-x*w)*(n[A+1]+n[B+1]+n[C+1])+(x*v-y*u)*(n[A+2]+n[B+2]+n[C+2])
  k>0?this.i.push(a,b,c):this.i.push(a,c,b)
 }
 quad(a,b,c,d){this.tri(a,b,c);this.tri(a,c,d)}
 face(P,N,s){const q=P.map(p=>this.v(...p,...N,s));for(let j=2;j<q.length;j++)this.tri(q[0],q[j-1],q[j])}
 sheet(P,N,s,back=s){this.face(P,N,s);this.face(P,N.map(v=>-v),back)}
 // Box with its edges rounded off by b.
 block(x,y,z,w,h,d,s,b=0){
  w/=2;h/=2;d/=2
  if(!b){for(const k of [-1,1]){this.face([[x+k*w,y-h,z-d],[x+k*w,y+h,z-d],[x+k*w,y+h,z+d],[x+k*w,y-h,z+d]],[k,0,0],s);this.face([[x-w,y+k*h,z-d],[x+w,y+k*h,z-d],[x+w,y+k*h,z+d],[x-w,y+k*h,z+d]],[0,k,0],s);this.face([[x-w,y-h,z+k*d],[x+w,y-h,z+k*d],[x+w,y+h,z+k*d],[x-w,y+h,z+k*d]],[0,0,k],s)}return}
  const q={},C=[-1,1]
  for(const i of C)for(const j of C)for(const k of C)q[[i,j,k]]=[this.v(x+i*w,y+j*(h-b),z+k*(d-b),i,0,0,s),this.v(x+i*(w-b),y+j*h,z+k*(d-b),0,j,0,s),this.v(x+i*(w-b),y+j*(h-b),z+k*d,0,0,k,s)]
  for(const k of C){this.quad(q[[k,-1,-1]][0],q[[k,1,-1]][0],q[[k,1,1]][0],q[[k,-1,1]][0]);this.quad(q[[-1,k,-1]][1],q[[1,k,-1]][1],q[[1,k,1]][1],q[[-1,k,1]][1]);this.quad(q[[-1,-1,k]][2],q[[1,-1,k]][2],q[[1,1,k]][2],q[[-1,1,k]][2])
   for(const l of C){this.quad(q[[k,l,-1]][0],q[[k,l,1]][0],q[[k,l,1]][1],q[[k,l,-1]][1]);this.quad(q[[-1,k,l]][1],q[[1,k,l]][1],q[[1,k,l]][2],q[[-1,k,l]][2]);this.quad(q[[k,-1,l]][0],q[[k,1,l]][0],q[[k,1,l]][2],q[[k,-1,l]][2])
    for(const t of C)this.tri(...q[[k,l,t]])}}
 }
 // Round bar through a list of points. Radius may change along it.
 bar(P,r,s,sides=6,caps=true){
  const R=P.map((_,i)=>Array.isArray(r)?r[i]:r),up=new T.Vector3(),D=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3(),rows=[]
  for(let i=0;i<P.length;i++){
   const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)];D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();up.set(abs(D.y)>.9?1:0,abs(D.y)>.9?0:1,0);X.crossVectors(up,D).normalize();Y.crossVectors(D,X)
   const row=[],ring=(nx,ny,nz)=>{const o=[];for(let j=0;j<sides;j++){const q=j/sides*PI*2,c=cos(q),t=sin(q),x=X.x*c+Y.x*t,y=X.y*c+Y.y*t,z=X.z*c+Y.z*t;o.push(this.v(P[i][0]+x*R[i],P[i][1]+y*R[i],P[i][2]+z*R[i],nx??x,ny??y,nz??z,s))}return o}
   row.push(...ring());rows.push(row)
   if(caps&&(i===0||i===P.length-1)){const k=i?1:-1,e=ring(D.x*k,D.y*k,D.z*k);for(let j=2;j<sides;j++)this.tri(e[0],e[j-1],e[j])}
  }
  for(let i=1;i<rows.length;i++)for(let j=0;j<sides;j++){const k=(j+1)%sides;this.quad(rows[i-1][j],rows[i-1][k],rows[i][k],rows[i][j])}
 }
 // Turned shape: rows of [radius, height].
 lathe(rows,sides,s,x=0,z=0){
  for(let i=1;i<rows.length;i++){
   const [r,y]=rows[i-1],[R,Y]=rows[i],nr=Y-y,ny=r-R,q=[]
   for(let j=0;j<=sides;j++){const a=j/sides*PI*2,c=cos(a),t=sin(a);q.push([this.v(x+c*r,y,z+t*r,c*nr,ny,t*nr,s),this.v(x+c*R,Y,z+t*R,c*nr,ny,t*nr,s)])}
   for(let j=0;j<sides;j++){if(r>1e-4)this.tri(q[j][0],q[j+1][0],q[j+1][1]);if(R>1e-4)this.tri(q[j][0],q[j+1][1],q[j][1])}
  }
 }
 ball(x,y,z,a,b,c,s,W=7,H=5){
  const g=[];for(let j=0;j<=H;j++){const v=j/H*PI,row=[];for(let i=0;i<=W;i++){const u=i/W*PI*2,X=sin(v)*cos(u),Y=cos(v),Z=sin(v)*sin(u);row.push(this.v(x+X*a,y+Y*b,z+Z*c,X/a,Y/b,Z/c,s))}g.push(row)}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(j)this.tri(g[j][i],g[j][i+1],g[j+1][i]);if(j<H-1)this.tri(g[j][i+1],g[j+1][i+1],g[j+1][i])}
 }
 get geometry(){
  const g=new T.BufferGeometry(),f=new Uint8Array(this.f.map(v=>Math.round(min(1,max(0,v))*255)))
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('finish',new T.BufferAttribute(f,4,true));g.setIndex(this.i);g.computeBoundingSphere();return g
 }
}
const make=go=>{const k=new Kit();go(k);return k.geometry}

const ZINC=S('#8f9496',.5,.55,0,.5),DARK=S('#2a2e30',.55,.3,0,.3),BLACK=S('#121415',.62,.1,0,.25),RUST=S('#6b6862',.7,.4,0,.8),WHITE=S('#dcdad2',.55,0,0,.35),CLAY=S('#4f281b',.22,0,0,.2),CAST=S('#aaa59a',.92,0,1,1),PANEL=S('#c4c7c6',.45,.3,0,.4)

// ---- Traffic lights. The lit lens and its glow are added by the shader, which knows these measurements.
export const HEAD={top:4.12,step:.385,radius:.128,front:-.29}
export const signalShape=near=>make(k=>{
 const {top,step,radius,front}=HEAD,mid=top-step,lens=i=>[0,.25,.5,.75][i+1]
 const shell=[...BLACK],glass=[.05,.05,.05,.13,0,0,0]
 if(near){
  k.lathe([[.19,-.1],[.19,.022],[.07,.03]],4,ZINC);for(const a of [0,1,2,3])k.lathe([[.016,.02],[.016,.055],[0,.056]],5,RUST,cos(a*PI/2)*.13,sin(a*PI/2)*.13)
  k.bar([[0,0,0],[0,.9,0],[0,.92,0],[0,top+.42,0]],[.07,.07,.057,.057],ZINC,12);k.lathe([[.06,top+.42],[.05,top+.45],[0,top+.465]],10,ZINC)
  k.block(0,.52,-.064,.085,.26,.02,ZINC,.006);k.block(.0,1.12,-.09,.1,.17,.07,S('#d9a520',.45),.014);k.lathe([[0,0],[.024,0],[.024,.02],[0,.021]],8,ZINC,0,0)
 }else k.bar([[0,0,0],[0,top+.42,0]],.06,ZINC,5)
 const W=.37,H=step*3+.06
 // Back plate with a pale border, then the housing in three joined sections.
 const plate=(w,h,z,s)=>{const r=near?.07:0,P=[];for(const [x,y,a] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let j=0;j<=(near?3:0);j++){const q=(a+(near?j/3:.5))*PI/2;P.push([x*(w/2-r)+cos(q)*r,mid+y*(h/2-r)+sin(q)*r,z])}k.face(P,[0,0,-1],s);return P}
 const back=plate(W+.4,H+.34,-.095,WHITE);plate(W+.34,H+.28,-.098,shell);k.face(back.map(([x,y])=>[x,y,-.088]),[0,0,1],S('#3b4043',.5,.4))
 if(near)for(let i=0;i<3;i++)k.block(0,top-i*step,-.18,W,step-.012,.17,shell,.03);else k.block(0,mid,-.18,W,H,.17,shell)
 if(near)for(const y of [mid+.5,mid-.5]){k.bar([[0,y,0],[0,y,-.1]],.026,ZINC,6);k.lathe([[.07,y-.035],[.07,y+.035]],12,ZINC)}
 for(let i=0;i<3;i++){
  const y=top-i*step,n=near?20:8,g=[...glass],R=near?radius:radius*1.1;g[5]=lens(i)
  const c=k.v(0,y,front+.012,0,0,-1,g),ring=[];for(let j=0;j<n;j++){const q=j/n*PI*2,x=cos(q),u=sin(q);ring.push(k.v(x*R,y+u*R,front+.032,x*.5,u*.5,-1,g))}
  for(let j=0;j<n;j++)k.tri(c,ring[j],ring[(j+1)%n])
  if(!near)continue
  // Rim, then a hood that is long above the lens and short beside it.
  for(let j=0;j<n;j++){const a=j/n*PI*2,b=(j+1)/n*PI*2,o=R+.022,P=[[cos(a)*R,y+sin(a)*R,front+.014],[cos(b)*R,y+sin(b)*R,front+.014],[cos(b)*o,y+sin(b)*o,front+.018],[cos(a)*o,y+sin(a)*o,front+.018]];k.face(P,[0,0,-1],shell)}
  const o=R+.016,far=q=>.05+.2*Math.pow(max(0,.5+.5*sin(q)),.8),N=18
  const rim=f=>{const out=[];for(let j=0;j<=N;j++){const q=-.55+j/N*(PI+1.1),c=cos(q),t=sin(q);out.push(f(c,t,far(q)))}return out},z=front+.025
  for(const [r,side] of [[o,1],[o-.006,-1]]){const A=rim((c,t)=>k.v(c*r,y+t*r,z,c*side,t*side,0,shell)),B=rim((c,t,l)=>k.v(c*r,y+t*r,z-l,c*side,t*side,0,shell));for(let j=0;j<N;j++)k.quad(A[j],A[j+1],B[j+1],B[j])}
  const E=rim((c,t,l)=>[[c*o,y+t*o,z-l],[c*(o-.006),y+t*(o-.006),z-l]]);for(let j=0;j<N;j++)k.face([E[j][0],E[j+1][0],E[j+1][1],E[j][1]],[0,0,-1],shell)
 }
})

// ---- Poles. Wires hang from the points listed in LINES: height, distance towards the road, radius, sag over 35 m, and 1 for a twisted bundle.
export const LINES={
 main:[[8.97,-.86,.0075,.42,0],[8.97,0,.0075,.46,0],[8.97,.86,.0075,.44,0],[8.3,-.7,.0075,.5,0],[8.3,.7,.0075,.5,0],[7.22,.2,.023,.62,1],[6.62,.19,.016,.85,0],[6.5,.2,.024,1.15,0],[6.38,.17,.012,.95,0],[6.3,.2,.01,1.45,0]],
 lane:[[7.66,.17,.006,.4,0],[7.46,.17,.006,.44,0],[7.26,.17,.006,.42,0],[7.06,.17,.006,.47,0],[6.1,.15,.019,.9,0],[5.95,.14,.009,1.25,0]]
}
const pin=(k,x,y,z)=>{k.bar([[x,y,z],[x,y+.07,z]],.011,RUST,4,false);k.lathe([[.014,y+.06],[.052,y+.07],[.04,y+.1],[.026,y+.11],[.043,y+.118],[.03,y+.15],[.02,y+.165],[0,y+.175]],7,CLAY,x,z)}
const column=(k,h,r,R,x=0,z=0)=>{k.bar([[x,-.3,z],[x,h*.5,z],[x,h,z]],[r,(r+R)/2,R],CAST,10);k.lathe([[r+.09,-.1],[r+.07,.05],[r+.005,.09]],10,S('#8f8a7f',.95,0,0,1),x,z)}
const lampHead=(k,y,z,tilt=.1)=>k.turn(0,y,z,0,-tilt,()=>{k.block(0,0,.34,.25,.075,.66,PANEL,.03);k.block(0,.05,.16,.17,.05,.26,PANEL,.02);k.block(0,-.04,.4,.19,.012,.44,S('#e9e6d8',.25,0,0,.1))})
const armLamp=(k,y)=>{k.bar([[0,y-.75,.08],[0,y-.3,.75],[0,y-.08,1.5],[0,y,2.3]],.026,ZINC,6);k.bar([[0,y-.1,.08],[0,y-.16,1.2]],.014,ZINC,4);for(const q of [y-.75,y-.1])k.lathe([[.15,q-.03],[.15,q+.03]],8,RUST);lampHead(k,y,2.25)}
const strap=(k,y,r)=>k.lathe([[r,y-.025],[r+.012,y-.022],[r+.012,y+.022],[r,y+.025]],9,RUST)
export const mainPole=lamp=>make(k=>{
 column(k,9.05,.172,.1)
 for(const [y,l] of [[8.75,.95],[8.08,.8]]){k.block(.1,y,0,.06,.1,l*2,RUST,.01);for(const q of [-1,1])k.bar([[.1,y-.03,q*l*.62],[.06,y-.42,0]],.012,RUST,4,false);strap(k,y-.42,.112)}
 for(const z of [-.86,0,.86])pin(k,.1,8.8,z);for(const z of [-.7,.7])pin(k,.1,8.13,z)
 k.block(0,7.22,.15,.05,.16,.14,RUST,.01);strap(k,7.22,.118);for(const y of [6.62,6.42])strap(k,y,.125);k.block(0,6.5,.16,.05,.34,.06,RUST)
 k.block(0,2.25,.155,.15,.2,.012,S('#d2a92f',.5,0,0,.5));k.bar([[.13,.1,.11],[.1,3.1,.1],[.09,6.3,.09]],.016,S('#3c3f40',.6),5,false)
 if(lamp)armLamp(k,7.95)
})
export const lanePole=lamp=>make(k=>{
 column(k,7.95,.135,.085);k.block(0,7.36,.115,.05,.82,.02,RUST)
 for(const y of [7.66,7.46,7.26,7.06]){k.block(0,y,.165,.035,.008,.1,RUST);k.turn(0,y,.17,0,0,()=>k.lathe([[.018,-.045],[.036,-.035],[.022,-.005],[.022,.005],[.036,.035],[.018,.045]],7,S('#d8d2c2',.25,0,0,.3)))}
 for(const y of [7.66,7.06,6.1,5.95])strap(k,y,.092);k.block(0,6.03,.12,.04,.2,.06,RUST);k.block(0,2.1,.125,.12,.16,.01,S('#d2a92f',.5,0,0,.5))
 if(lamp)k.turn(0,0,0,0,0,()=>{k.bar([[0,6.35,.08],[0,6.72,.55],[0,6.85,1.25]],.021,ZINC,6);strap(k,6.35,.1);lampHead(k,6.85,1.2)})
})
// Two poles carry a transformer on a platform.
export const transformer=()=>make(k=>{
 for(const x of [-.95,.95])column(k,9.05,.172,.1,x)
 for(const [y,l] of [[8.75,1.4],[8.08,1.35],[5.95,1.3]])for(const z of [-.1,.1])k.block(0,y,z,l*2,.1,.05,RUST,.01)
 k.turn(0,0,0,PI/2,0,()=>{for(const z of [-.86,0,.86])pin(k,0,8.8,z)});for(const z of [-.86,0,.86])k.block(0,8.75,z,.06,.09,.06,RUST)
 k.block(0,8.75,0,.07,.08,1.8,RUST);for(const z of [-.7,.7])pin(k,0,8.13,z);k.block(0,8.08,0,.07,.08,1.5,RUST)
 // Drop-out fuses, leads, then the tank with its cooling fins.
 for(const x of [-.5,0,.5]){k.turn(x,6.35,.2,0,.35,()=>{k.lathe([[.03,-.3],[.045,-.26],[.03,-.2],[.045,-.14],[.03,-.08],[.045,0],[.03,.08],[.045,.14],[.02,.2]],7,CLAY)});k.bar([[x,6.55,.27],[x*.8,7.4,.12],[x,8.75,.05]],.008,DARK,4,false);k.bar([[x,6.05,.1],[x*.6,5.6,.05],[x*.55,5.05,0]],.008,DARK,4,false)}
 for(const z of [-.28,.28])k.block(0,3.55,z,2.3,.16,.08,RUST,.01);k.block(0,3.66,0,1.6,.05,.8,RUST)
 const tank=S('#7d8a86',.5,.15,0,.8);k.block(0,4.2,0,1,.95,.56,tank,.04);k.block(0,4.71,0,1.08,.05,.64,tank,.01)
 for(const q of [-1,1]){for(let i=0;i<9;i++)k.block(-.4+i*.1,4.18,q*.38,.018,.74,.22,tank);k.bar([[-.45,4.5,q*.42],[.45,4.5,q*.42]],.03,tank,6)}
 k.lathe([[.15,0],[.15,.5],[0,.53]].map(([r,y])=>[r,y+4.75]),10,tank,-.3);for(const x of [-.3,0,.3])k.lathe([[.045,4.73],[.06,4.78],[.035,4.83],[.055,4.88],[.03,4.93],[.045,4.98],[.012,5.05]],7,CLAY,x,.05)
 k.block(.95,1.95,.25,.5,.75,.26,S('#8b9490',.5,.25,0,.8),.02);k.bar([[.95,2.3,.2],[.9,3,.18],[.5,3.5,.15]],.03,DARK,6,false);k.block(.95,2.05,.385,.2,.18,.01,S('#d8b31f',.5,0,0,.4))
})
// Coils of spare cable, splitter boxes and loose loops, as seen on most Colombo poles.
export const clutter=()=>make(k=>{
 let seed=5;const r=()=>(seed=seed*16807%2147483647)/2147483647,wire=S('#15171a',.55,0,0,.3)
 const coil=(x,y,z,a,n,ry)=>k.turn(x,y,z,ry,.12,()=>{for(let i=0;i<n;i++){const A=a*(.82+r()*.3),B=A*(1.05+r()*.35),q=(r()-.5)*.3,P=[];for(let j=0;j<=14;j++){const t=j/14*PI*2;P.push([cos(t)*A,-B+sin(t)*B+(r()-.5)*.012,(r()-.5)*.02+i*.014+q*.1*sin(t)])}k.bar(P,.0075,wire,4,false)}})
 coil(.03,6.42,.2,.24,6,.15);coil(-.05,6.05,.17,.17,4,-.5);coil(.1,6.5,-.14,.2,4,2.9)
 k.block(.0,5.62,.17,.26,.34,.13,S('#9aa09c',.5,.1,0,.6),.015);k.block(.15,5.15,.13,.16,.22,.1,S('#43484a',.5,.1,0,.5),.015);k.block(0,6.86,.2,.34,.12,.12,S('#202427',.6),.03)
 for(let i=0;i<7;i++){const x=(r()-.5)*.24,d=.5+r()*.7;k.bar([[x,6.5,.2],[x+.05*(r()-.5),6.5-d*.7,.24+r()*.1],[x*.6,6.5-d,.2],[0,5.7,.16]],.0065,wire,4,false)}
 k.bar([[-.07,6.4,.1],[-.08,3.5,.13],[-.06,.4,.17]],.011,wire,4,false)
})
// A free-standing steel lamp for the wide roads.
export const lampPost=()=>make(k=>{
 k.lathe([[.24,-.1],[.24,.03],[.1,.04]],4,ZINC);k.bar([[0,0,0],[0,3,0],[0,8.3,0]],[.098,.082,.055],ZINC,10,false)
 k.block(0,.75,.085,.11,.42,.02,ZINC,.006)
 k.bar([[0,8.2,0],[0,8.72,.1],[0,8.98,.45],[0,9.06,1],[0,9.08,1.9]],[.05,.045,.04,.036,.034],ZINC,8);lampHead(k,9.08,1.85,.05)
})

// Several shapes in one, so they need one draw. Each corner knows its part, and the surface folds away the parts a thing does not use.
const joined=(shapes,split=()=>1e9)=>{let id=0;for(const [i,g] of shapes.entries()){const n=g.attributes.position.count,cut=split(i);g.setAttribute('part',new T.BufferAttribute(new Float32Array(n).map((_,v)=>id+(v>=cut?1:0)),1));id+=cut<n?2:1}return mergeGeometries(shapes)}
// The lamp arm comes last in a pole, so its corners start where the bare pole ends.
export const NEAR={main:[0,0],mainLamp:[0,1],lane:[2,2],laneLamp:[2,3],lamp:[4,4]}
export const nearPoles=()=>{const bare=[mainPole(false),lanePole(false)].map(g=>g.attributes.position.count);return joined([mainPole(true),lanePole(true),lampPost()],i=>bare[i]??1e9)}
export const SMALL=['sign','name','direction','bin','post','lottery','shelter']
export const smallThings=()=>joined([signPole(),nameBoard(),directionBoard(),bin(),postBox(),lotteryStall(),shelter()])
// Plain versions for a distance, all in one shape. Each corner knows which pole it belongs to, and the surface folds the others away.
export const FAR=['main','mainLamp','lane','laneLamp','lamp']
export const farPoles=()=>{
 const arm=(k,y,z,r)=>{k.bar([[0,y-.6,.08],[0,y-.08,z*.6],[0,y,z]],r,ZINC,3,false);k.block(0,y,z+.25,.25,.08,.66,PANEL,0)}
 const shapes=FAR.map(name=>make(k=>{
  if(name==='lamp'){k.bar([[0,0,0],[0,8.3,0]],[.098,.055],ZINC,5,false);k.bar([[0,8.3,0],[0,8.98,.45],[0,9.08,1.9]],.042,ZINC,3,false);k.block(0,9.08,2.15,.25,.08,.66,PANEL,0);return}
  const big=name.startsWith('main'),h=big?9.05:7.95;k.bar([[0,0,0],[0,h,0]],big?[.172,.1]:[.135,.085],CAST,5)
  if(big)for(const [y,l] of [[8.75,.95],[8.08,.8]])k.block(.1,y,0,.06,.1,l*2,RUST,0);else k.block(0,7.36,.15,.06,.8,.12,RUST,0)
  if(name.endsWith('Lamp'))big?arm(k,7.95,2.25,.03):arm(k,6.85,1.2,.025)
 }))
 return joined(shapes)
}

// ---- Signs and stops
const post=(k,x,h,z=0,r=.03)=>{k.bar([[x,-.2,z],[x,h,z]],r,ZINC,7)}
export const nameBoard=()=>make(k=>{for(const x of [-.612,.612])post(k,x,2.44);k.block(0,2.12,.0,1.16,.5,.03,PANEL,.008);for(const y of [1.96,2.28])k.block(0,y,-.03,1.1,.04,.03,ZINC)})
export const directionBoard=()=>make(k=>{for(const x of [-.85,.85])post(k,x,5,-.08,.05);k.block(0,4.05,0,2.66,1.86,.04,PANEL,.012);for(const y of [3.4,4.05,4.7])k.block(0,y,-.045,2.5,.07,.05,ZINC)})
export const signPole=()=>make(k=>{post(k,0,2.75,-.04);k.lathe([[.031,2.75],[0,2.77]],7,ZINC,0,-.04)})
export const shelter=()=>make(k=>{
 const steel=S('#5b6468',.45,.4,0,.5),roof=S('#ffffff',.5,.1,1,.7),wood=S('#7a5638',.7,0,0,.5)
 k.block(0,.02,0,4.5,.16,1.7,S('#9d988c',.95,0,0,1),.02)
 for(const x of [-2,0,2]){k.bar([[x,.05,-.62],[x,2.5,-.62],[x,2.78,-.45],[x,2.78,.75]],.04,steel,8);k.bar([[x,2.15,-.62],[x,2.72,0]],.018,steel,5,false)}
 for(const x of [-2,2])k.bar([[x,.05,.55],[x,2.76,.55]],.035,steel,7)
 // Sheet roof in a shallow curve, with a fascia that carries the name.
 const N=8,at=i=>{const q=i/N;return [-.9+q*1.95,2.86+.16*sin(q*PI)-.05*q]},ridge=(x,i)=>{const [z,y]=at(i);return [x,y,z]}
 for(let i=0;i<N;i++){const [z,y]=at(i),[Z,Y]=at(i+1),n=[0,Z-z,-(Y-y)];k.face([ridge(-2.3,i),ridge(2.3,i),ridge(2.3,i+1),ridge(-2.3,i+1)],n,roof);k.face([[-2.3,y-.03,z],[2.3,y-.03,z],[2.3,Y-.03,Z],[-2.3,Y-.03,Z]],n.map(v=>-v),S('#c9ccca',.5,.2,0,.6))}
 k.block(0,2.86,1.07,4.64,.3,.04,roof,.01);for(const x of [-2.31,2.31])k.block(x,2.9,.08,.03,.16,1.95,roof)
 // Bench and back panels.
 for(const z of [-.42,-.27,-.12])k.block(-.2,.5,z,3.2,.035,.12,wood,.008);for(const x of [-1.6,-.2,1.2])k.bar([[x,.08,-.3],[x,.47,-.3]],.03,steel,6);for(const y of [.85,1])k.block(-.2,y,-.56,3.2,.1,.025,wood,.006)
 for(const x of [-1,1])k.block(x,1.5,-.64,1.88,1.5,.025,S('#8fa3a6',.18,.1,0,.3));for(const y of [.72,2.27])k.block(0,y,-.64,4,.05,.05,steel)
 k.block(2.02,1.45,-.05,.07,1.75,1.14,steel,.01)
})
export const bin=()=>make(k=>{
 const c=S('#ffffff',.5,0,1,.6);k.lathe([[.2,.06],[.235,.12],[.265,.82],[.28,.84],[.28,.89],[.25,.9]],14,c);k.lathe([[.26,.9],[.24,1],[.15,1.09],[0,1.12]],14,c);k.block(0,.97,.21,.27,.13,.12,S('#101213',.8),.01);k.lathe([[.27,.34],[.272,.36],[.272,.44],[.27,.46]],14,S('#d9d9d2',.5));post(k,-.34,1.15,0,.025);k.bar([[-.34,.75,0],[-.2,.75,0]],.014,ZINC,5)
})
export const postBox=()=>make(k=>{
 const red=S('#a81a16',.35,0,0,.45);k.lathe([[.25,-.1],[.25,.14]],18,S('#151617',.6));k.lathe([[.22,.14],[.22,1.28]],18,red);k.lathe([[.22,1.28],[.265,1.3],[.27,1.36],[.25,1.4],[.16,1.47],[0,1.5]],18,red);k.block(0,1.17,.212,.22,.035,.03,S('#0a0a0a',.8));k.block(0,1.2,.225,.27,.02,.05,red,.005);k.block(0,.62,.213,.24,.5,.02,red,.006);k.lathe([[.224,.2],[.226,.22],[.224,.24]],18,red)
})

// ---- Small stalls. Customers stand on the road side.
const umbrella=(k,x,z,h,r,a=.08)=>k.turn(x,0,z,.4,0,()=>k.turn(0,0,0,0,a,()=>{
 k.bar([[0,-.1,0],[0,h+.1,0]],.02,WHITE,6);const n=8,tint=S('#ffffff',.85,0,1,.5),pale=S('#dedacb',.85,0,0,.5)
 for(let i=0;i<n;i++){const A=i/n*PI*2,B=(i+1)/n*PI*2,m=(A+B)/2,p=(q,f,y)=>[cos(q)*r*f,h-y,sin(q)*r*f],s=i%2?tint:pale
  for(const [f,y,F,Y] of [[0,0,.55,.14],[.55,.14,1,.42]])k.sheet(f?[p(A,f,y),p(B,f,y),p(B,F,Y),p(A,F,Y)]:[p(A,0,0),p(B,F,Y),p(A,F,Y)],[cos(m)*.4,.9,sin(m)*.4],s);k.sheet([p(A,1,.42),p(B,1,.42),p(B,1.01,.54),p(A,1.01,.54)],[cos(m),.1,sin(m)],s);k.bar([p(A,.02,.04),p(A,.98,.42)],.006,DARK,3,false)}
}))
const table=(k,x,z,w,d,h,s)=>{k.block(x,h-.02,z,w,.04,d,s,.006);for(const i of [-1,1])for(const j of [-1,1])k.block(x+i*(w/2-.05),h/2-.03,z+j*(d/2-.05),.05,h-.02,.05,s);k.block(x,h*.35,z,w-.1,.025,d-.1,s)}
const rng=seed=>()=>(seed=seed*16807%2147483647)/2147483647
export const coconutStall=()=>make(k=>{
 const r=rng(91),wood=S('#6e4f35',.85,0,0,.8),nut=()=>S(['#c9781c','#d48a24','#b9661a','#cf9a33'][Math.floor(r()*4)],.42,0,0,.35),husk=(x,y,z)=>{k.turn(x,y,z,r()*6,r()*2.4,()=>{k.ball(0,0,0,.088,.115,.088,nut(),7,5)})}
 table(k,0,-.1,1.7,.8,.72,wood)
 for(let y=0;y<4;y++)for(let i=0;i<8-y;i++)for(let j=0;j<4-y;j++)husk(-.7+(i+y*.5)*.19+(r()-.5)*.03,.83+y*.145,-.38+(j+y*.5)*.18+(r()-.5)*.03)
 for(let i=0;i<15;i++)husk(-.55+r()*1.3,.1+(i>9?.15:0),.42+r()*.35)
 for(const x of [-.82,.82])k.bar([[x,-.1,-.5],[x,2.15,-.5]],.028,wood,6);k.bar([[-.9,2.1,-.5],[.9,2.1,-.5]],.024,wood,6)
 for(const x of [-.45,.35]){k.bar([[x,2.1,-.5],[x+.02,1.85,-.48]],.02,S('#8d8a45',.8),5);for(let i=0;i<9;i++){const a=i*2.4,q=.1+.012*i;husk(x+cos(a)*q,1.86-.055*i,-.46+sin(a)*q)}}
 k.lathe([[.17,-.05],[.19,.42],[0,.43]],10,wood,1.1,.2);k.lathe([[.13,0],[.16,.3],[.15,.3],[.12,.04],[0,.03]],12,S('#2f5f9c',.45,0,0,.4),-1.1,.25)
 umbrella(k,.1,.15,2.55,1.45)
})
export const fruitStall=()=>make(k=>{
 const r=rng(37),wood=S('#7c5b3d',.85,0,0,.8),crate=S('#a5804f',.85,0,0,.6),tarp=S('#ffffff',.7,0,1,.8)
 table(k,0,-.35,2.5,.7,.95,wood);table(k,0,.25,2.5,.62,.66,wood)
 // Each tray holds one kind of fruit.
 const trays=[['#c8891d',.05,.06],['#a72a1e',.045,.045],['#cf6a14',.05,.05],['#6d8a2b',.055,.06],['#b6a53a',.06,.07],['#7c1f35',.032,.034],['#3f6d2c',.11,.11],['#c05a2b',.08,.12]]
 trays.forEach(([c,a,b],i)=>{const x=-.93+(i%4)*.62,hi=i>3,z=hi?-.35:.25,y=hi?.97:.68,w=.58,d=.56;k.block(x,y+.05,z-d/2,w,.1,.02,crate);k.block(x,y+.05,z+d/2,w,.1,.02,crate);for(const q of [-1,1])k.block(x+q*w/2,y+.05,z,.02,.1,d,crate)
  const s=S(c,.45,0,0,.2),n=Math.floor(w*.9/(2*a)),m=Math.floor(d*.9/(2*a));for(let l=0;l<(a>.07?1:2);l++)for(let u=0;u<n-l;u++)for(let v=0;v<m-l;v++){const p=S(c,.45,0,0,.2),f=.82+r()*.35;p[0]*=f;p[1]*=f;p[2]*=f;k.ball(x+(u-(n-l-1)/2)*2*a,y+.04+a+l*a*1.5,z+(v-(m-l-1)/2)*2*a,a,b*.95,a,p,a>.07?7:5,a>.07?5:3)}})
 for(const x of [-1.3,1.3])for(const z of [-.75,.65])k.bar([[x,-.1,z],[x,z<0?2.45:2.15,z]],.024,wood,6)
 for(const [z,y] of [[-.75,2.42],[.65,2.12]])k.bar([[-1.38,y,z],[1.38,y,z]],.02,wood,5)
 // Tarpaulin that sags between its bars.
 const N=6,M=5,P=(i,j)=>{const u=i/N,v=j/M;return [-1.55+3.1*u,2.5-.36*v-.1*sin(u*PI)*sin(v*PI)-(v>.99?.06:0)+.015*sin(i*2.1+j),-.95+1.85*v]}
 for(let i=0;i<N;i++)for(let j=0;j<M;j++)k.sheet([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],[0,1,.2],tarp)
 const green=S('#7d8f2c',.6,0,0,.3),ripe=S('#c3a52a',.55,0,0,.3);for(const x of [-.95,-.5,.15,.75]){k.bar([[x,2.1,.6],[x,1.95,.6]],.01,wood,4);for(let l=0;l<4;l++)for(let i=0;i<7;i++){const a=i/7*PI*2+l*.4,c=x<0?ripe:green,y=1.93-l*.1;k.bar([[x+cos(a)*.02,y,.6+sin(a)*.02],[x+cos(a)*.09,y-.03,.6+sin(a)*.09],[x+cos(a)*.115,y+.07,.6+sin(a)*.115]],[.012,.019,.007],c,4,false)}}
 k.block(.9,.2,.78,.5,.3,.36,crate,.01);k.block(-.75,.16,.8,.4,.26,.3,S('#2e6d8c',.5,0,0,.5),.02)
})
export const lotteryStall=()=>make(k=>{
 const c=S('#ffffff',.45,.1,1,.5),edge=S('#d8d4c8',.5,0,0,.4)
 k.block(0,.5,-.1,1.3,.75,.6,c,.02);for(const x of [-.5,.5])k.lathe([[0,0],[.1,0],[.1,.05],[0,.05]].map(([r,y])=>[r,y+.02]),10,DARK,x,.05);k.block(0,.9,-.05,1.4,.05,.75,edge,.01)
 // Sloped glass case for the tickets, a back board and a small roof.
 k.turn(0,1.2,-.08,0,-.5,()=>k.block(0,0,0,1.3,.62,.05,edge,.01));k.block(0,1.55,-.4,1.34,.9,.04,c,.01)
 for(const x of [-.66,.66]){k.block(x,1.5,-.35,.05,1.25,.05,edge);k.bar([[x,.92,.28],[x,2.12,.34]],.018,ZINC,6)}
 k.turn(0,2.18,-.02,0,.1,()=>k.block(0,0,0,1.7,.05,1.15,c,.015));k.block(0,2.06,.53,1.66,.2,.03,c,.008)
 k.lathe([[.17,.44],[.17,.48],[0,.49]],12,S('#b02a22',.5),1,-.35);for(const a of [0,1,2,3])k.bar([[1+cos(a*1.57+.78)*.11,.44,-.35+sin(a*1.57+.78)*.11],[1+cos(a*1.57+.78)*.17,0,-.35+sin(a*1.57+.78)*.17]],.012,DARK,4)
})
export const teaStall=()=>make(k=>{
 const r=rng(53),board=S('#ffffff',.8,0,1,.9),wood=S('#6b4c33',.85,0,0,.8),tin=S('#9aa0a0',.5,.35,0,1)
 k.block(0,.05,-.2,2.9,.14,2,S('#918c80',.95,0,0,1),.02)
 k.block(0,1.25,-1.1,2.7,2.3,.06,board);for(const x of [-1.33,1.33]){k.block(x,1.25,-.45,.06,2.3,1.35,board);k.block(x,1.3,.62,.07,2.4,.07,wood)}
 k.block(0,.6,.28,2.6,.96,.07,board);k.block(0,1.1,.22,2.76,.05,.55,wood,.01);k.block(0,1.72,-1.02,2.5,.03,.25,wood);k.block(0,2.1,-1.02,2.5,.03,.25,wood)
 for(let l=0;l<2;l++)for(let i=0;i<17;i++){const h=.12+r()*.13;k.block(-1.15+i*.144,(l?2.12:1.74)+h/2,-1.02,.1,h,.1,S(['#a8362a','#d9a22e','#2f6f8c','#e1ddcf','#3f7a45','#8b5a2b'][Math.floor(r()*6)],.45,0,0,.2))}
 // Glass case with short eats, a kettle and hanging packets.
 k.block(-.7,1.3,.22,.8,.34,.36,S('#a9bcbd',.08,.1,0,.2),.01);for(let i=0;i<10;i++)k.ball(-1+(i%5)*.15,1.19+.12*Math.floor(i/5),.3,.055,.04,.05,S('#a5672a',.7,0,0,.2),6,4)
 k.lathe([[.1,1.12],[.14,1.2],[.13,1.32],[.06,1.38],[.015,1.4],[.02,1.43],[0,1.44]],12,S('#b9bcbc',.25,.8),.35,.2);k.bar([[.46,1.25,.2],[.58,1.36,.2]],.014,S('#b9bcbc',.25,.8),5);for(let i=0;i<4;i++)k.lathe([[.03,1.125],[.036,1.22]],8,S('#8a4a22',.15,0,0,.1),.75+.1*i,.3)
 for(let i=0;i<9;i++)for(let j=0;j<3;j++)k.block(-1.15+i*.29,2.18-j*.15,.55,.11,.13,.02,S(['#c2342b','#dfb13a','#2f7d5b','#3c62a8'][(i+j)%4],.35,0,0,.1))
 // Corrugated roof.
 const n=30;for(let i=0;i<n;i++){const x=i=>-1.65+3.3*i/n,y=i=>i%2?.0:.035,a=[x(i),2.62+y(i),-1.35],b=[x(i+1),2.62+y(i+1),-1.35],c=[x(i+1),2.38+y(i+1),1.15],d=[x(i),2.38+y(i),1.15];k.sheet([a,b,c,d],[i%2?-.35:.35,1,.1],tin)}
 k.block(1.65,.28,.75,.9,.045,.26,wood,.008);for(const x of [1.28,2.02])k.block(x,.13,.75,.05,.28,.22,wood)
})
