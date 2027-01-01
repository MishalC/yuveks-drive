// Trees, palms and roadside planting for the whole map.
import * as T from 'three'
const {hypot,sin,cos,abs,min,max,floor,round,sqrt,PI}=Math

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

// roadside(x,z,road,cell): plant something at this spot beside a road and return true.
export function createPlants(env){return null}
