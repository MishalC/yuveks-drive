// The two cameras of the race, and what each may see of the cells' own lists (the earlier updateVisibility of main.js, for two).
import * as T from 'three'
const {sin,cos,max,min,abs,hypot}=Math
// How far each half shows. The screen is half as high, so what is further off is only a few points tall, and haze lies over it.
export const REACH={mid:300,props:140}
export function createEye(){
 const cam=new T.PerspectiveCamera(34,3.6,.25,3500),M=new T.Matrix4(),sight=new T.Frustum()
 const eye={cam,sight,x:0,z:0,fx:0,fz:-1,
  look(){cam.updateMatrixWorld();sight.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const e=cam.matrixWorld.elements,l=hypot(e[8],e[10])||1;eye.x=cam.position.x;eye.z=cam.position.z;eye.fx=-e[8]/l;eye.fz=-e[10]/l}}
 return eye
}
const ball=new T.Sphere()
// One list serves both halves, so it is sent to the graphics chip once.
export function gather(cells,eyes,cars){
 for(const c of cells.values()){
  let near=1e9;for(const q of cars)near=min(near,hypot(max(0,abs((c.i+.5)*160-q.x)-80),max(0,abs((c.j+.5)*160-q.z)-80)))
  c.root.visible=near<REACH.mid;if(!c.root.visible)continue
  for(const o of c.root.children){
   const far=o.userData.far;if(far){const {center,radius}=o.geometry.boundingSphere;o.visible=eyes.some(e=>hypot(center.x-e.x,center.z-e.z)-radius<far)}
   const b=o.userData.batch;if(!b)continue
   const {matrix,color,radius,reach,from}=b,range=min(reach,reach>=300?REACH.mid:REACH.props)**2,near2=from*from,out=o.instanceMatrix.array,tint=o.instanceColor.array;ball.radius=radius+5;let n=0,dirty=false
   for(let j=0,k=0;j<matrix.length;j+=16,k+=3){
    const X=matrix[j+12],Z=matrix[j+14];let seen=false
    for(let i=0;i<eyes.length&&!seen;i++){const q=cars[i],d=(X-q.x)**2+(Z-q.z)**2;if(d>range||d<near2)continue;if(d<3025)seen=true;else{ball.center.set(X,matrix[j+13],Z);seen=eyes[i].sight.intersectsSphere(ball)}}
    if(!seen)continue
    const v=n*16
    if(out[v+12]!==X||out[v+14]!==Z||out[v+13]!==matrix[j+13]||out[v]!==matrix[j]){for(let u=0;u<16;u++)out[v+u]=matrix[j+u];for(let u=0;u<3;u++)tint[n*3+u]=color[k+u];dirty=true}
    n++
   }
   o.visible=n>0;o.count=n;if(dirty)o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
  }
 }
}
// Behind a vehicle, higher and further back than in the normal game, because each half is four times as wide as it is high.
export function raceRig(r,wide,sel){
 const d=[9.4,8.8,7.4,7.9][sel],h=[3.15,2.9,2.6,2.85][sel],k=wide?1.45:1
 return {distance:d*k+.22*r.surge,height:h*k+r.lift*.65-r.pitch*.6,aim:(wide?.2:.62)+r.pitch*1.2,fov:33+r.zoom*.32}
}
// Does the other vehicle stand between this one and its camera?
export function between(car,other,X,Z){
 const dx=X-car.x,dz=Z-car.z,l=dx*dx+dz*dz||1,[r,long]=other.size
 for(const o of [long-r,0,r-long]){const px=other.x-sin(other.yaw)*o-car.x,pz=other.z-cos(other.yaw)*o-car.z,f=(px*dx+pz*dz)/l;if(f>.18&&f<1.25&&hypot(px-f*dx,pz-f*dz)<r+.55)return true}
 return false
}
