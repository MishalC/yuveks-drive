// The start and the finish: a steel frame over the road with a cloth banner, as for a street event, and a chequered line on the asphalt.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {at,WIDE} from './track.js'
const POST=WIDE/2+1.05,UNDER=4.9,TALL=1.55

const picture=(w,h,paint)=>{const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const squares=(g,x,y,w,h,n,a,b)=>{const k=h/n;for(let j=0;j<n;j++)for(let i=0;i*k<w;i++){g.fillStyle=(i+j)%2?a:b;g.fillRect(x+i*k,y+j*k,Math.min(k,w-i*k),k)}}
function frame(){
 const list=[],bar=(a,b,r)=>{const d=new T.Vector3().subVectors(b,a),g=new T.CylinderGeometry(r,r,d.length(),6,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);list.push(g)},V=(x,y,z)=>new T.Vector3(x,y,z)
 const H=UNDER+TALL+.25,k=.17
 for(const s of [-1,1]){const x=s*POST
  for(const a of [-k,k])for(const b of [-k,k])bar(V(x+a,0,b),V(x+a,H,b),.028)
  for(let y=0,i=0;y<H-.2;y+=.55,i++)for(const q of [-1,1]){const u=i%2?1:-1;bar(V(x-k*u,y,q*k),V(x+k*u,Math.min(H,y+.55),q*k),.013);bar(V(x+q*k,y,-k*u),V(x+q*k,Math.min(H,y+.55),k*u),.013)}
 }
 // The beam rests on both towers.
 for(const y of [H-.3,H])for(const b of [-k,k])bar(V(-POST-.3,y,b),V(POST+.3,y,b),.028)
 for(let x=-POST,i=0;x<POST-.1;x+=.6,i++)for(const b of [-k,k])bar(V(x,i%2?H-.3:H,b),V(Math.min(POST,x+.6),i%2?H:H-.3,b),.013)
 for(const y of [UNDER,UNDER+TALL])bar(V(-POST,y,0),V(POST,y,0),.02)
 return mergeGeometries(list)
}
const feet=()=>mergeGeometries([-1,1].flatMap(s=>[new T.BoxGeometry(1,.34,1).translate(s*POST,.17,0),new T.BoxGeometry(.7,.3,.7).translate(s*POST,.49,0)]))

// word: what it says. s: metres after the start line.
export function createGate(word,s,finish){
 const g=new T.Group(),p=at(s);g.position.set(p.x,0,p.z);g.rotation.y=p.yaw
 const steel=new T.MeshStandardMaterial({color:'#9aa0a3',roughness:.45,metalness:.7}),stone=new T.MeshStandardMaterial({color:'#8d8a82',roughness:.95})
 const text=picture(2048,192,c=>{
  const a=finish?'#14171b':'#0f4f8f';c.fillStyle=a;c.fillRect(0,0,2048,192);c.fillStyle='#ffd047';c.fillRect(0,0,2048,10);c.fillRect(0,182,2048,10)
  squares(c,0,10,430,172,finish?4:2,finish?'#f2f0ea':'#ffd047',a);squares(c,1618,10,430,172,finish?4:2,finish?'#f2f0ea':'#ffd047',a)
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='150px Race, Arial';c.fillText(word,1024,104)
 })
 const cloth=new T.MeshStandardMaterial({map:text,roughness:.92}),wide=POST*2-.5,sheet=turn=>{
  const q=new T.PlaneGeometry(wide,TALL-.06,48,4),v=q.attributes.position;for(let i=0;i<v.count;i++){const x=v.getX(i),y=v.getY(i);v.setZ(i,.055*Math.sin(x*1.7)*(.4-y/TALL)+.03*Math.sin(x*4.1+1))}q.computeVertexNormals()
  const m=new T.Mesh(q,cloth);m.position.set(0,UNDER+TALL/2,turn?-.05:.05);m.rotation.y=turn?Math.PI:0;m.castShadow=!turn;m.receiveShadow=true;return m}
 // Both sides can be read.
 g.add(sheet(false),sheet(true))
 for(const [shape,look] of [[frame(),steel],[feet(),stone]]){const m=new T.Mesh(shape,look);m.castShadow=m.receiveShadow=true;g.add(m)}
 const line=new T.Mesh(new T.PlaneGeometry(WIDE-.5,finish?1.6:.5).rotateX(-Math.PI/2),new T.MeshStandardMaterial({roughness:.8,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,map:finish?picture(1024,112,c=>{squares(c,0,0,1024,112,2,'#e9e7e0','#1a1b1d');wear(c,1024,112)}):picture(512,16,c=>{c.fillStyle='#e9e7e0';c.fillRect(0,0,512,16);wear(c,512,16)})}))
 line.position.y=.024;line.receiveShadow=true;line.renderOrder=4;g.add(line)
 g.updateMatrixWorld(true);g.traverse(o=>{o.matrixAutoUpdate=false});return g
}
// Paint on a road that has seen some tyres.
function wear(c,w,h){let n=7;const r=()=>(n=n*16807%2147483647)/2147483647;c.globalCompositeOperation='destination-out';for(let i=0;i<w*h/220;i++){c.fillStyle=`rgba(0,0,0,${.15+r()*.5})`;c.fillRect(r()*w,r()*h,1+r()*7,1+r()*2)}c.globalCompositeOperation='source-over'}
