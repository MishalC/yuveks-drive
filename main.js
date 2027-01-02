import {fixedClock,rideState,ride,cameraRig} from './motion.js'
import {createEngine} from './engine.js'
import {controller} from './pad.js'
import {createTouch} from './touch.js'
import {createOrbit,place,clearance,ease,wrap} from './orbit.js'
import {createNav,MINI,miniBox} from './mapview.js'
import {drive,powertrain} from './drive.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {carArrays} from './ny/car-models.js'
import {createLook} from './photo/look.js'
import {createTraffic} from './photo/traffic.js'
import {ownVehicle} from './photo/own-cars.js'
import {ownCabin} from './photo/own-cabin.js'
import {createPeople} from './photo/people.js'
import {createPlaces} from './photo/people-places.js'
import {createKerb,expressway} from './photo/kerb.js'
import {TUK,BIKE} from './photo/vehicle-data.js'
import {heightOn,nearAt,floorOf,roofOf,margin,skirt,foot,grade,apart} from './photo/levels.js'
import {createMarket} from './photo/market.js'
import {createBarriers,SIZES} from './photo/barriers.js'
import {sight,extent,manners} from './photo/manners.js'
import {createSurfaces} from './photo/surfaces.js'
import {createStreet} from './photo/street.js'
import {createTrees,createPlants} from './photo/plants.js'
import {createRoads} from './photo/roads.js'
import {createBuildings} from './photo/buildings.js'
import {createGround} from './photo/ground.js'
import {settle} from './photo/rails.js'
import {createFurniture} from './photo/furniture.js'
import {createDuel} from './race/race.js'
// The page race.html sets data-mode="race": two players, one above the other (race/race.js). Without it nothing below changes.
const racing=document.documentElement.dataset.mode==='race'
// The photo look is the default. Add ?look=old to the address to compare with the earlier one.
const wantPhoto=racing||new URLSearchParams(location.search).get('look')!=='old'
const $=s=>document.querySelector(s),{sin,cos,abs,min,max,floor,ceil,PI,hypot,atan2}=Math,clamp=T.MathUtils.clamp
let seed=899,rand=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rand()*a.length)]
import RBush from 'rbush'
import {send} from './send.js'
import {ringBuffers,onDirect3D} from './rings.js'
let choices=[
 ['kia','Kia Sorento','SUV','Obsidian black','#14181b',32,5.8,.218],
 ['alto','Suzuki Alto','Hatchback','Cherry red','#ee2725',25,4.7,.279],
 ['bike','Street Bike','Motorcycle','Cobalt blue','#1b88e1',36,7,.32],
 ['tuk','Tuk Tuk','Three-wheeler','Classic red','#ee422d',18,4.6,.29]
]
let sel=+sessionStorage.car||0,atlas,buttons=[]
// Pictures of the vehicles as the chosen look draws them.
const shown=(key,size)=>key+(wantPhoto?'Photo':'')+size+'.webp'
function choose(i){
 sel=i;let [key,title,type,color,hex]=choices[i]
 $('#model').textContent=title;$('#vehicle').src=shown(key,'Front');$('#type span').textContent=type+'  ·  '+color;$('#type i').style.background=hex
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
choices.forEach(([key,title],i)=>{
 let el=document.createElement('button');el.innerHTML='<img src="'+shown(key,'Small')+'" alt="">'+title;el.onclick=()=>choose(i);buttons.push(el);$('#go').before(el)
})
choose(sel)
// The other large pictures come quietly, once the page has settled.
addEventListener('load',()=>setTimeout(()=>$('#garage').hidden||choices.forEach(([key],i)=>{if(i!==sel)Object.assign(new Image(),{fetchPriority:'low',src:shown(key,'Front')})}),1200))
const ready=fetch('atlas.json').then(res=>res.json()).then(a=>{atlas=a;a.starts.forEach(([name],i)=>$('#area').add(new Option(name,i)));$('#area').value=sessionStorage.place||0})
$('#return').onclick=()=>location.reload()
const nav=createNav({ready,atlas:()=>atlas,slow:()=>sel>1})
$('#go').onclick=async()=>{
 $('#load').hidden=false
 try{await ready;sessionStorage.car=sel;sessionStorage.place=$('#area').value;$('#garage').hidden=true;await start()}
 catch(err){$('#load span').textContent=err.message;console.error(err)}
}
window.onkeydown=e=>{if(e.target.tagName=='SELECT')return
 if(e.key=='ArrowRight'||e.key=='ArrowLeft')choose((sel+(e.key=='ArrowLeft'?3:1))%4)
 if(e.key=='Enter'&&e.target===document.body)$('#go').click()}
if(racing)createDuel({choices,shown,ready,start})
// duel: the two-player race. It brings its own vehicles, input and screens, and takes over once the street stands.
async function start(duel){
const context=$('#view').getContext('webgl2',{antialias:!wantPhoto,...wantPhoto&&{alpha:false,depth:false},powerPreference:'high-performance'}),gpu=!!context
if(gpu&&onDirect3D(context))ringBuffers(context)
const r=gpu?new T.WebGLRenderer({context,canvas:$('#view'),antialias:!wantPhoto,powerPreference:'high-performance'}):{shadowMap:{},setPixelRatio(){},setSize(w,h){$('#view').width=w*ratio;$('#view').height=h*ratio;$('#view').style.width=w+'px';$('#view').style.height=h+'px'},render:lite},s=new T.Scene(),photo=gpu&&wantPhoto&&!!context.getExtension('EXT_color_buffer_float'),cam=new T.PerspectiveCamera(59,1,photo?.25:.14,3500)
const initialRatio=gpu?min(devicePixelRatio,wantPhoto?2:1.35):.75 // the photo look may use every pixel of an iPad or a MacBook; photo/pace.js lowers that where it has to
let ratio=initialRatio
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setPixelRatio(ratio);r.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
const [key,title,,,,top,accel,steering]=choices[sel],origin=duel?atlas.starts.find(([n])=>n==='Marine Drive'):nav.start()||atlas.starts[+$('#area').value]
let x,z,yaw,v,turn,follow,view=0,keys={},paused=false,time=0,audio,muted=true
let motor=powertrain(),suspension=rideState(),rig=cameraRig(suspension,view,sel)
// The player's camera turn. camYaw is where the camera really faces, arm.room is how near a building has pushed it.
const orbit=createOrbit();let camYaw=0,arm={room:20,hold:0},lookedAt=0,shadowYaw=0
let oldX,oldZ,oldYaw,oldFollow,started=false,tick=0
// How high the road under the player lies, and how steeply it climbs ahead. Both stay at zero in the earlier look.
let y=0,oldY=0,lean=0,lowest=()=>0
// How rough the ground is under the wheels, for the controller: 1 off the edge, a little on narrow broken lanes, 0 on a good road.
let bumps=0;const wheels=[.95,.75,.3,.65][sel]
const simulation=fixedClock(step)
function sync(){
 if(!started||paused||document.hidden)return 0
 return simulation.advance(performance.now())
}
function reset(){motor=powertrain();let [,u,w,a]=origin;yaw=follow=a;x=u-2.35*cos(a);z=w+2.35*sin(a);v=turn=0;orbit.reset();arm.room=20;suspension=rideState();y=oldY=lowest();lean=0;oldX=x;oldZ=z;oldYaw=oldFollow=a;simulation.reset(performance.now())}
reset()
const worker=new Worker('stream.js'),cells=new Map()
let roads=[],streets=[],rails=[],sprites=[],parks=[],pending=[],active=false,cx,cz,first=true,stats={},readyWorld,rejectWorld,firstWorld=new Promise((a,b)=>{readyWorld=a;rejectWorld=b})
function request(){
 if(active||pending.length)return
 let i=Math.floor(x/160),j=Math.floor(z/160);if(duel)[i,j]=duel.cell(i,j)
 if(i===cx&&j===cz)return
 active=true;worker.postMessage({cx:i,cz:j,keep:[...cells.keys()],keys:first?atlas.keys:null,full:wantPhoto});first=false
}
worker.onerror=()=>rejectWorld(Error('Map worker could not start'))
worker.onmessage=({data})=>{
 active=false
 if(data.error){if(!cells.size)rejectWorld(Error(data.error));else{$('#status').hidden=false;$('#status').textContent='Retrying road download…';active=true;setTimeout(()=>active=false,1800)}return}
 $('#status').hidden=true
 cx=data.cx;cz=data.cz;stats=data
 for(let [id,a] of cells)if(duel?duel.gone(a):abs(a.i-cx)>2||abs(a.j-cz)>2){
  s.remove(a.root);a.root.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.custom)m.geometry.dispose()});cells.delete(id)
 }
 for(let a of data.cells){a.root=new T.Group();cells.set(a.key,a)}
 let all=[...cells.values()].flatMap(a=>a.items)
 roads=all.filter(q=>q.k=='r');rails=all.filter(q=>q.k=='t');parks=all.filter(q=>q.k=='g'||q.k=='w')
 // Raised roads and expressways have nothing at their side. back stands in for one wherever scenery asks which road it faces.
 if(photo)for(const t of roads)if(expressway(t)||t.h0!==undefined)t.back??={...t,w:5}
 streets=photo?roads.filter(t=>!t.back):roads
 roadIndex.clear().load(roads.map(t=>{const r=10+(t.back?skirt(t):0);return {minX:min(t.x,t.u)-r,maxX:max(t.x,t.u)+r,minY:min(t.z,t.v)-r,maxY:max(t.z,t.v)+r,t}}))
 if(photo)settle(rails)
 pending=data.cells.sort((a,b)=>hypot(a.i-cx,a.j-cz)-hypot(b.i-cx,b.j-cz))
 readyWorld()
}
request()
function shore(z){let j=Math.floor(z/20),a=atlas.shore[j]??-6800,b=atlas.shore[j+1]??a;return a+(b-a)*(z/20-j)}
const roadIndex=new RBush()
function near(x,z){
 let best=1e6,R,X,Z
 for(let {t} of roadIndex.search({minX:x-4,minY:z-4,maxX:x+4,maxY:z+4})){
 let f=clamp(((x-t.x)*(t.u-t.x)+(z-t.z)*(t.v-t.z))/t.d**2,0,1),u=t.x+f*(t.u-t.x),v=t.z+f*(t.v-t.z),dist=hypot(x-u,z-v)-t.w/2;if(t.back)dist-=foot(t,x,z)
 if(dist<best){best=dist;R=t.back||t;X=u;Z=v}}
 return {best,R,X,Z}
}
// The same for something at height Y: a road far above or below it does not count.
const around=(X,Z,r=4)=>roadIndex.search({minX:X-r,minY:Z-r,maxX:X+r,maxY:Z+r}),level=(X,Z,Y=y)=>photo?nearAt(around(X,Z),X,Z,Y):near(X,Z)
if(photo)lowest=()=>floorOf(around(x,z),x,z)
const guide={apart:(X,Z,dx,dz)=>apart(around(X,Z,1),X,Z,dx,dz,y),middle:()=>{const q=level(x,z);return q.R&&q.best<4?[q.X,q.Z]:[x,z]}}
const rear=new Image();rear.src=key+'Rear.webp'
const [tuk,sky]=await Promise.all([gpu&&!duel?new GLTFLoader().loadAsync(key+'.glb'):Promise.resolve({scene:new T.Group()}),photo?null:new T.TextureLoader().loadAsync('sky.jpg'),firstWorld,rear.decode(),Promise.allSettled([document.fonts.load('32px LocalSI'),document.fonts.load('32px LocalTA')])])
const sun=new T.DirectionalLight(0xffefd5,2.68);s.add(sun,sun.target)
if(!photo){
 sky.colorSpace=T.SRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping;s.environment=sky;s.environmentIntensity=.58;s.background=sky;s.backgroundRotation.y=2.65
 s.fog=new T.FogExp2(0xc2e5f6,.00415);s.add(new T.HemisphereLight(0xc3ddff,0xffce90,1.47))
}
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:170});sun.shadow.normalBias=.035;sun.shadow.bias=-.00025
const trees=photo&&createTrees(),[look,surf]=photo?await Promise.all([createLook({r,s,cam,sun}),createSurfaces(r)]):[]
// Screens with two pixels a point start at three quarters of them and rise to all when the device keeps up.
const sharpness=ratio>1.5?.75:1,softest=ratio>1.5?.6:.64
if(photo)look.setScale(sharpness,softest)
if(photo)$('#shade').style.background='linear-gradient(#0a162433,transparent 18%)'
// Matt and sign surfaces. The photo look lights both from the sky, the earlier look keeps its simpler shading.
const matt=o=>photo?new T.MeshStandardMaterial({roughness:.85,...o}):new T.MeshLambertMaterial(o),sign=map=>photo?new T.MeshStandardMaterial({map,roughness:.5}):new T.MeshBasicMaterial({map})
const street=photo?createStreet({surf,near}):null
// Each part of the map has its own file. A hook that returns nothing leaves the earlier drawing in place.
const env={r,s,cam,surf,street,trees,atlas,near,shore,mesh,box,rails:()=>rails,rise:(X,Z)=>street?.covers(X,Z)?street.height(X,Z):city.roads?.height(X,Z)??0},city=photo?{market:env.market=createMarket(env),roads:createRoads(env),buildings:createBuildings(env),plants:createPlants(env),ground:createGround(env),furniture:createFurniture(env)}:{}
city.roads?.link(roadIndex,cells)
function tex(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const atlases=await Promise.all(['asphalt_02','concrete_wall_004','grass_path_2','plaster','veranda','tower','glass','weathered','glazing','kiosk','arcade','ballast'].map(async name=>{
 let img=new Image();img.src=name+'.webp';try{await img.decode();return img}catch{return null}
}))
const asphalt=tex(512,512,c=>{
 c.fillStyle='#515660';c.fillRect(0,0,512,512)
 if(atlases[0]){c.globalAlpha=.78;c.drawImage(atlases[0],0,0);c.globalAlpha=1}
 for(let j of [.12,.36,.64,.88]){
 let g=c.createLinearGradient(j*512-24,0,j*512+24,0)
 g.addColorStop(0,'#15191e00');g.addColorStop(.5,'#15191e32');g.addColorStop(1,'#15191e00');c.fillStyle=g;c.fillRect(j*512-24,0,48,512)}
})
const grass=tex(512,512,c=>{c.fillStyle='#96a969';c.fillRect(0,0,512,512);if(atlases[2]){c.globalAlpha=.76;c.drawImage(atlases[2],0,0)}})
grass.repeat.set(110,110)
const facade=tex(512,512,c=>{
 c.fillStyle='#faf6ec';c.fillRect(0,0,512,512)
 if(atlases[1]){c.globalAlpha=.52;c.drawImage(atlases[1],0,0);c.globalAlpha=1}
 for(let y=0;y<512;y+=256)for(let x=0;x<512;x+=256){
 c.save();c.translate(x,y)
 let g=c.createLinearGradient(0,40,0,204);g.addColorStop(0,'#182a3c');g.addColorStop(.3,'#7698b1');g.addColorStop(.75,'#bad8df');g.addColorStop(.77,'#577180');g.addColorStop(1,'#273743')
 c.fillStyle='#233342';c.fillRect(24,43,208,153);c.fillStyle=g;c.fillRect(29,48,198,142)
 c.fillStyle='#e4dac988';c.fillRect(x===0?30:175,50,51,138)
 c.fillStyle='#273342';for(let u of [90,162])c.fillRect(u,48,5,145)
 c.fillStyle='#18202955';c.fillRect(14,202,225,18);c.fillStyle='white';c.fillRect(10,195,228,9)
 c.fillStyle='#252d3533';c.fillRect(0,0,256,15);c.restore()
 }
})
// Four 3.25 m storeys in one repeating sheet. Keep glass and railings opaque.
const coastSheet=tex(1024,1024,c=>{
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const fade=(y,h,...tones)=>{let g=c.createLinearGradient(0,y,0,y+h);tones.forEach((v,i)=>g.addColorStop(i/(tones.length-1),v));return g}
 rect(0,0,1024,1024,'#fffaf2')
 if(atlases[3]){c.globalAlpha=.72;c.drawImage(atlases[3],0,0,1024,1024);c.globalAlpha=1}
 for(let row=0;row<4;row++)for(let j=0;j<4;j++){
 c.save();c.translate(j*256,row*256)
 const glass=row===2,shop=row===3,bal=row===1
 let left=glass?0:shop?9:bal?20:38,top=glass?8:shop?52:37,bottom=shop?256:glass?217:bal?235:177
 rect(left-4,top-5,264-left*2,bottom-top+11,'#38454a')
 const sky=fade(top,bottom-top,'#203743','#577a8b','#a4c9d4','#718f98','#2c4147','#1b282b')
 for(let i=0;i<3;i++){
 let w=(256-2*left)/3,x=left+i*w
 rect(x,top,w-3,bottom-top,sky)
 rect(x,top,w-3,bottom-top,'rgba(8,26,36,'+(shop?.56:((j*7+i*3+row)%5)*.09)+')')
 if(!glass&&!shop&&(i+j)%3===0)for(let l=0;l<32;l+=4)rect(x+l,top,4,bottom-top,l%8?'#efdfc99c':'#c7baa9a1')
 rect(x,top,1.5,bottom-top,'#fff9')
 }
 rect(0,0,256,68,fade(0,68,'#10192393','#10192300'))
 if(bal){
 rect(0,156,256,77,'#32596380')
 for(let x=0;x<256;x+=32)rect(x,155,3,80,'#32444a')
 rect(0,152,256,6,'#283a42');rect(0,152,256,2,'#fff')
 rect(0,231,256,25,'#e9e5da')
 }else if(shop){
 rect(0,0,256,50,['#184b53','#184b53','#953f2f','#953f2f'][j])
 rect(0,50,256,30,fade(50,30,'#10151ee6','#10151e00'))
 rect(0,245,256,11,'#777a77');rect(87,141,4,28,'#eee')
 for(let x=22;x<240;x+=83)rect(x,90,32,3,'#ffe7ad')
 }else if(glass)rect(0,220,256,36,'#415f6a')
 else{
 rect(26,186,205,24,fade(186,24,'#1b223c70','#1110'));rect(26,178,205,9,'#fffcf3')
 if(j===2){rect(141,197,88,52,'#5556');rect(137,193,88,50,'#eeeae0');for(let y=199;y<239;y+=4)rect(144,y,74,2,'#757e80')}
 }
 rect(0,0,256,3,'#fff9');c.restore()
 }
})
for(let i=0;i<3;i++)if(atlases[4+i]){
 let c=coastSheet.image.getContext('2d')
 c.drawImage(atlases[4+i],0,i*256,1024,256)
 c.fillStyle='#1c324346';c.fillRect(0,i*256,1024,12)
}
const cube=new T.BoxGeometry(),mat=(map=null)=>matt({map}),solid=mat(),road=mat(asphalt),wall=mat(facade),flat=new T.MeshBasicMaterial({side:T.DoubleSide}),groups=new Map(),o=new T.Object3D()
// Use the existing wall batch for all styles. Each row has a small mip bleed margin.
const localSheet=tex(1024,2048,c=>{
 c.drawImage(coastSheet.image,0,0)
 for(let [i,im] of [atlases[7],atlases[8],atlases[9],atlases[10]].entries()){
  let y=1024+i*256
  if(!im){c.drawImage(coastSheet.image,0,i*256,1024,256,0,y,1024,256);continue}
  for(let j=0;j<2;j++)c.drawImage(im,j*512,y,512,256)
  let shade=c.createLinearGradient(0,y,0,y+256)
  shade.addColorStop(0,'#0e192986');shade.addColorStop(.22,'#10254200');shade.addColorStop(.87,'#07121e00');shade.addColorStop(1,'#1722355c')
  c.fillStyle=shade;c.fillRect(0,y,1024,256)
 }
})
const crushed=tex(256,256,c=>{
 c.fillStyle='#a0937b';c.fillRect(0,0,256,256)
 if(atlases[11])c.drawImage(atlases[11],0,0)
})
const ballast=photo?surf.gravel:matt({map:crushed})
const strip=new T.PlaneGeometry().rotateX(-PI/2)
const bed=strip.clone(),sleeper=strip.clone(),trim=cube.clone()
bed.attributes.uv.setY(0,6);bed.attributes.uv.setY(1,6)
const stone=new T.DodecahedronGeometry(1,0),coconut=new T.IcosahedronGeometry(1)
const rocks=photo?surf.rock:matt({flatShading:true})
function breakwater(cell){
 if(cell.j < -12||cell.j>33)return
 let hash=(Math.abs(cell.j)*733+21)%2147483647
 const jitter=()=>((hash=hash*16807%2147483647)/2147483647)
 for(let i=0;i<100;i++){
  let Z=cell.j*160+i*1.6,X=shore(Z)+.5+jitter()*1.25
  if(Math.floor(X/160)!==cell.i)continue
  const size=.68+jitter()*.47
  box(X,.03,Z,size*1.45,size*.87,size*1.2,[0x53483e,0x756451,0x464548,0x907b60][i%4],jitter()*PI,rocks,jitter()*.55,jitter()*.6,stone)
 }
}
const coastWall=mat(localSheet)
// Pack only nearby visible detail into each cell's existing instance buffer.
// The extra margin includes objects just outside the camera casting shadows.
const visibleCamera=new T.Frustum(),clipMatrix=new T.Matrix4(),probe=new T.Sphere()
const budgets={mid:320,props:155,traffic:22}
function prepareBatch(obj,g){
 const own=g.userData,detail=own.reach||photo&&(g===trees.trunk||g===trees.stem)||g===crown||g===leaf||g===stone||g===trunk||g===sleeper||g===trim||g===coconut
 if(!detail)return
 const radius=g===crown?5:g===leaf?4:g===trunk?3:g===trim?33:2.5
 const reach=own.reach??(g===coconut)?own.reach??60:g===stone?135:g===sleeper?92:g===trim?165:300
 obj.userData.batch={matrix:obj.instanceMatrix.array.slice(),color:obj.instanceColor.array.slice(),radius,reach,from:own.from??0}
 obj.frustumCulled=false
}
function updateVisibility(){
 cam.updateMatrixWorld()
 visibleCamera.setFromProjectionMatrix(clipMatrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 for(const c of cells.values()){
  const dx=max(0,abs((c.i+.5)*160-x)-80),dz=max(0,abs((c.j+.5)*160-z)-80)
  const dist2=dx*dx+dz*dz
  c.root.visible=dist2<budgets.mid**2
  if(!c.root.visible)continue
  for(const obj of c.root.children){
   const b=obj.userData.batch
   if(obj.userData.far){const {center,radius}=obj.geometry.boundingSphere;obj.visible=hypot(center.x-cam.position.x,center.z-cam.position.z)-radius<obj.userData.far}
   if(!b)continue
   const {matrix,color,radius,reach,from}=b
   const range=min(reach,reach>=300?budgets.mid:budgets.props)
   let count=0,dirty=false
   probe.radius=radius+5
   const out=obj.instanceMatrix.array,tint=obj.instanceColor.array
   for(let j=0,k=0;j<matrix.length;j+=16,k+=3){
    let X=matrix[j+12],Z=matrix[j+14],d=(X-x)**2+(Z-z)**2
    if(d>range*range||d<from*from)continue
    probe.center.set(X,matrix[j+13],Z)
    if(d>55*55&&!visibleCamera.intersectsSphere(probe))continue
    const v=count*16
    if(out[v+12]!==X||out[v+14]!==Z||out[v+13]!==matrix[j+13]||out[v]!==matrix[j]){
     for(let u=0;u<16;u++)out[v+u]=matrix[j+u]
     for(let u=0;u<3;u++)tint[count*3+u]=color[k+u]
     dirty=true
    }
    count++
   }
   obj.visible=count>0;obj.count=count
   if(dirty)obj.instanceMatrix.needsUpdate=obj.instanceColor.needsUpdate=true
  }
 }
 city.plants?.update(visibleCamera,city.furniture?.laid);city.ground?.update()
}
function box(x,y,z,w,h,d,color,angle=0,m=solid,tilt=0,roll=0,g=cube){
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(tilt,angle,roll,'YXZ');o.updateMatrix()
 const key=[m.id,g.id].join('/')
 if(!groups.has(key))groups.set(key,{m,g,a:[]});groups.get(key).a.push([o.matrix.clone(),color])
}
function mesh(g,m,parent=s){let a=new T.Mesh(g,m);parent.add(a);return a}
function label(text,bg,fg,x,y,z,w,h,angle=0,parent=s){
 let t=tex(512,128,c=>{c.fillStyle=bg;c.fillRect(0,0,512,128);c.fillStyle=fg;c.font='900 80px Arial';c.textAlign='center';c.fillText(text,256,94,476)})
 let a=mesh(new T.PlaneGeometry(w,h),sign(t),parent);a.position.set(x,y,z);a.rotation.y=angle;return a
}
const roadGeo=strip.clone(),uv=roadGeo.attributes.uv
for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i),uv.getY(i)*2.5)
const leaf=new T.SphereGeometry(1,5,3),trunk=new T.CylinderGeometry(.66,1,1,7)
// Bake the entire crown once. Each tree instances the same curved fronds.
const crown=photo?trees.crown:(()=>{
 const pts=[],colors=[]
 function tri(a,b,c,tint){
  pts.push(...a,...b,...c)
  for(let j=0;j<3;j++)colors.push(...tint.toArray())
 }
 for(let i=0;i<14;i++){
  let a=i*2.4,d=1.44-i*.165,len=2.6+i*.113
  function pt(t,b=0){let u=t*len
   return [u*sin(a)+b*cos(a),t*d*2.1-1.85*t*t-abs(b)*.62,u*cos(a)-b*sin(a)]}
  let tint=new T.Color([0x608833,0x739937,0x397431,0x467327][i%4])
  for(let j=0;j<12;j++){
   let t=j/12,w=.55*Math.pow(sin(PI*(.04+t*.92)),.62)
   for(let side of [-1,1]){
    let l=pt(t),r=pt(t+.087),u=pt(t+.118,w*side),v=pt(t+.165,w*side*.8)
    tri(l,r,u,tint);tri(u,r,v,tint)
   }
  }
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals();return g
})()
const foliage=photo?surf.leaf:matt({vertexColors:true,side:T.DoubleSide})
function palm(x,z){
 if(photo)return city.plants.palm(x,z)
 const h=6+rand()*4,sl=rand()*.3-.15
 for(let j=0;j<3;j++){
  let k=(j+.5)/3
  box(x-sl*h*k*k*.5,h*k,z,.24-k*.085,h/3+.1,.24-k*.085,0x92745c,0,solid,0,sl*k,trunk)
 }
 x-=sl*h*.5
 box(x,h,z,1,1,1,0xffffff,rand()*6,foliage,0,0,crown)
 for(let i=0;i<4;i++)box(x+.24*sin(i*2),h-.31-i*.07,z+.24*cos(i*2),.16,.22,.16,0x837732,0,solid,0,0,coconut)
}
const tree=(x,z,k)=>city.plants.tree(x,z,k),bush=(x,z)=>city.plants.bush(x,z)
const signs=['CEYLON TEA','ISLAND MART','KOTTU HOUSE','COLOMBO 04','LANKA MOTORS','RICE & CURRY','CITY PHARMACY','OCEAN VIEW']
const localNames=['සිලෝන් තේ     இலங்கை தேநீர்','වෙළඳසැල     கடை','කොත්තු     கொத்து','කොළඹ     கொழும்பு','මෝටර්ස්     மோட்டார்ஸ்','බත් සහ කරි     சோறும் கறியும்','ඔසුසල     மருந்தகம்','මුහුදු දසුන     கடல் காட்சி']
const plates=signs.map((str,i)=>sign(tex(512,128,c=>{
 c.fillStyle=['#126970','#d84b31','#214878','#147f54'][i%4];c.fillRect(0,0,512,128);c.fillStyle='white';c.textAlign='center';c.font='bold 58px Arial';c.fillText(str,256,58,475);c.font='36px LocalSI, LocalTA, Arial';c.fillText(localNames[i],256,106,475)
})))
const signPlane=new T.PlaneGeometry(),pool=matt({color:0x349aaa,side:T.DoubleSide,...photo&&{roughness:.12}}),green=photo?surf.earth:matt({color:0x8eb260,side:T.DoubleSide})
const ground=mesh(new T.PlaneGeometry(1500,1500),photo?surf.land:matt({color:0xffffff,map:grass}));ground.rotation.x=-PI/2;ground.receiveShadow=true;ground.renderOrder=3
// Thin strips follow the sampled coastline. Two scrolling ripple layers, no reflection pass.
const sea=photo?surf.sea:new T.MeshBasicMaterial({color:0xffffff})
const clockSea=photo?surf.clock:{value:0}
if(!photo)sea.onBeforeCompile=shader=>{
 shader.uniforms.waveTime=clockSea
 shader.vertexShader='varying vec2 coast;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 coast=vec2((.5-position.x)*1100.,(instanceMatrix*vec4(position,1.)).z);`)
 shader.fragmentShader='varying vec2 coast;uniform float waveTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 float d=coast.x,z=coast.y,t=waveTime;
 float swell=sin(d*.81+sin(z*.7+t)+t*1.5);
 float wave=sin(d*3.4+z*1.5+sin(z*3.1+t)*1.3+t*2.3)*swell;
 vec3 water=mix(vec3(.057,.265,.269),vec3(.018,.118,.205),smoothstep(0.,65.,d));
 float surf=(1.-smoothstep(1.,9.,d)) * smoothstep(.27,.95,swell+.44*wave);
 diffuseColor.rgb=water*(1.+.19*wave)+vec3(.65,.81,.83)*(surf*.84+smoothstep(.86,1.,wave)*.24);
 `)
}
const shops=[['CARGILLS FOOD CITY',97,386,'#b12928'],['CHAIWALA COLOMBO',145,606,'#176052'],['STREET BURGER',41,83,'#242832'],['JADE DRAGON',-192,-785,'#92272a'],['AL MAAS',285,1115,'#235137'],['THE FAT CRAB',2,-110,'#b9442f'],['KAWALEO WINE STORES',129,540,'#632f3b'],['HAZARI’S',-312,-1222,'#2a495d']]
const fascia=shops.map(([name,,,bg])=>sign(tex(512,96,c=>{
 c.fillStyle=bg;c.fillRect(0,0,512,96);c.fillStyle='#fff9e8';c.font='bold 49px Arial';c.textAlign='center';c.fillText(name,256,66,480)
})))
function storefronts(cell){
 for(let [i,[name,X,Z]] of shops.entries()){
  if(Math.floor(X/160)!==cell.i||Math.floor(Z/160)!==cell.j||street?.covers(X,Z))continue
  let best=Infinity,px,pz,angle
  for(let t of roads){
   if(t.n!=='Marine Drive')continue
   let f=clamp(((X-t.x)*(t.u-t.x)+(Z-t.z)*(t.v-t.z))/t.d**2,0,1)
   let u=t.x+f*(t.u-t.x),v=t.z+f*(t.v-t.z),dist=hypot(u-X,v-Z)
   if(dist>=best)continue
   best=dist;angle=t.a+(cos(t.a)>0?-PI/2:PI/2)
   px=u-8.75*sin(angle);pz=v-8.75*cos(angle)
  }
  if(best>85)continue
  if(!gpu){cell.sprites.push([px,pz,0,2,'#fff',name]);continue}
  let face=mesh(signPlane,fascia[i],cell.root)
  // Projecting sign visible from both directions of travel.
  let blade=mesh(signPlane,fascia[i],cell.root)
  let back=mesh(signPlane,fascia[i],cell.root)
  back.position.set(px,4.6,pz);back.scale.set(2.8,.8,1);back.rotation.y=angle-PI/2
  blade.position.set(px,4.6,pz);blade.scale.set(2.8,.8,1);blade.rotation.y=angle+PI/2
  box(px,4.15,pz,.1,1,.1,0x414444)
  face.scale.set(7.8,1.35,1);face.position.set(px,3.05,pz);face.rotation.y=angle
  for(let j of [-3.7,3.7])box(px+j*cos(angle),1.3,pz-j*sin(angle),.09,2.6,.09,0x323538)
  box(px-.5*sin(angle),3.8,pz-.5*cos(angle),8,.15,1.6,0xf9ebd7,angle)
 }
}
function build(cell){
 let {items,root}=cell;cell.sprites=[];if(!city.buildings)storefronts(cell);seed=1+abs(131*cell.i+7919*cell.j)
 for(let q of items){
 if(q.k=='b'){
 let [X,Z]=q.p[0];q.levels=clamp(parseInt(q.n)||pick(hypot(X,Z+3100)<2500?[2,3,4,5,6,9]:[1,1,2,2,2,3,4]),1,46)
 if(!gpu&&near(X,Z).best>4)cell.sprites.push([X,Z,0,min(19,q.levels),pick(['#ffdeae','#d8d6ca','#aad5db','#f7f1e5']),rand()<.24?pick(signs):null])
 }
 if(q.k=='g'||q.k=='w'){
 if(!gpu||city.ground?.area(q,cell))continue
 let g=new T.ShapeGeometry(new T.Shape(q.p.map(([x,z])=>new T.Vector2(x,-z))))
 let obj=mesh(g,q.k=='g'?green:pool,root);obj.custom=true;obj.rotation.x=-PI/2;obj.position.y=-.046
 }
 if(q.k=='t'&&!city.ground?.rail(q,cell)){
 let {x,z,u,v,a,d}=q
 for(let start=0;start<d;start+=24){
  const len=min(24,d-start),f=start+len*.5
  box(x+sin(a)*f,-.064,z+cos(a)*f,4.5,1,len+.18,0xbfae97,a,ballast,0,0,bed)
 }
 for(let side of [-1,1])box((x+u)*.5+side*.8*cos(a),-.025,(z+v)*.5-side*.8*sin(a),.12,.06,d+.2,0x4f4943,a)
 for(let j=.4;j<d;j+=1.15)box(x+sin(a)*j,-.042,z+cos(a)*j,2.5,.056,.24,0x64493c,a,solid,0,0,sleeper)
 }
 if(q.k!='r'||q.d<9||q.back||street?.ownsRoad(q))continue
 let {x,z,a,d,w,n}=q
 for(let j=d*.45;j<d;j+=22){
 let side=n=='Marine Drive'||n.includes('Galle Face')?(cos(a)>0?-1:1):pick([-1,1])
 let off=side*(w/2+2.1),X=x+sin(a)*j+cos(a)*off,Z=z+cos(a)*j-sin(a)*off
 if(near(X,Z).best<1.2)continue
 if(!gpu){
 cell.sprites.push([X,Z,1,7+rand()*3])
 let u=X-2.4*off*cos(a),v=Z+2.4*off*sin(a)
 if(w>=9&&near(u,v).best>4)cell.sprites.push([u,v,0,2+Math.floor(rand()*4),pick(['#ece3ca','#c5d5d4','#e6b783']),pick(signs)])
 }
 // The plain trees drew these random numbers. Drawing them still keeps every roadside shop where it has always stood.
 else if(city.plants?.roadside(X,Z,q,cell)){for(let i=n=='Marine Drive'||n.includes('Galle Face')||rand()<.17?4:1;i--;)rand()}
 else if(n=='Marine Drive'||n.includes('Galle Face')||rand()<.17)palm(X,Z)
 else if(photo)tree(X,Z,.85+rand()*.5)
 else{box(X,2.6,Z,.39,5.2,.39,0x705441);for(let i=0;i<4;i++)box(X+rand()*3-1.5,5+rand()*3,Z+rand()*3-1.5,2.65,2.54,2.51,pick([0x588444,0x638b42,0x427148]),0,solid,0,0,leaf)}
 if(!gpu||w<9)continue
 let U=X-2*off*cos(a),V=Z+2*off*sin(a)
 if(near(U,V).best<1)continue
 if(!city.furniture?.roadside(U,V,side,q,cell)){
 box(U,3.6,V,.105,7.2,.105,0x515961)
 box(U+side*cos(a),7.24,V-side*sin(a),2.1,.13,.13,0x4c5155,a)
 box(U+side*2*cos(a),7.22,V-side*2*sin(a),.83,.19,.38,0xe2e4df,a)}
 if(n!=="Marine Drive"&&rand()<.55&&near(U-side*4*cos(a),V+side*4*sin(a)).best>3){
 let fx=U-side*2.8*cos(a),fz=V+side*2.8*sin(a);if(city.buildings?.stall(fx,fz,a,cell)){rand();continue} // rand() keeps the next places the same as before
 box(fx,1.8,fz,3.25,3.72,8.5,0xefe2ce,a)
 box(fx+side*1.63*cos(a),1.42,fz-side*1.63*sin(a),.12,2.8,7.94,0x30505d,a)
 let sign=mesh(signPlane,pick(plates),root);sign.scale.set(8.35,1.38,1);sign.rotation.y=a+side*PI/2;sign.position.set(fx+side*1.72*cos(a),3.28,fz-side*1.72*sin(a))
 }}
 }
 if(!gpu){groups.clear();sprites=[...cells.values()].flatMap(a=>a.sprites||[]);return}
 if(!city.ground?.cell(cell)){breakwater(cell)
 for(let j=cell.j*160;j<(cell.j+1)*160;j+=10){
 let u=shore(j+5)
 if(Math.floor(u/160)==cell.i||cell.i==cx-2&&u<cell.i*160)box(u-550,-.115,j+5,1100,.16,10.08,0xffffff,0,sea)
 }}
if(!city.roads?.build(cell))for(let q of items){let {k,x,z,u,v,a,d,w,n}=q;if(k!="r"||street?.ownsRoad(q))continue
 let X=(x+u)/2,Z=(z+v)/2,h=w*.001
 box(X,-.09,Z,w+3,.154,d+1,0xc7bdab,a)
 box(X,h,Z,w,.1,d+.75,0xffffff,a,road,0,0,roadGeo)
 if(w<9)continue
 function mark(offset,len,mid,c,width=.11){box(X+offset*cos(a)+mid*sin(a),h+.009,Z-offset*sin(a)+mid*cos(a),width,.014,len,c,a,solid,0,0,strip)}
 for(let j of [-1,1]){mark(j*(w/2-.32),d,0,0xeec05a,.16);if(w>=14){mark(j*.13,d,0,0xfff1bf);for(let k=1;k<d-1;k+=7)mark(j*w/4,2.8,k-d/2,0xffffff)}}
 if(w>=9&&w<14)for(let k=1;k<d;k+=6)mark(0,2,k-d/2,0xffffff)
}
const blocks={}
if(!city.buildings?.build(cell))for(let q of items){
 let {k,p,levels,n:mapped}=q
 if(k!='b'||p.length<3||street?.ownsHouse(q))continue
 let [x,z]=p[0],h=levels*3.25,color=new T.Color(pick([0xffefd7,0xfff6e6,0xfffbf4,0xbfd3de,0xeeb492,0xa8caca,0xeedc9a]))
 if(near(x,z).best<-.4)continue
 let coast=z>-1800&&z<5200&&abs(x-shore(z))<265
 let salt=Math.abs(Math.round(x*31+z*19)),style=[0,5,2,4,5,1,0][salt%7]
 const frontage=coast&&abs(x-shore(z))<85
 const arcade=frontage&&levels>=2&&salt%13===0
 if(frontage&&!mapped&&levels<3)h=3.25*(2+(salt%5===1?4:salt%3))
 if(frontage&&!mapped&&salt%23===1){h=3.25*(9+salt%7);style=5}
 if(style===4&&h>10)style=5
 if(coast)color.lerp(new T.Color(0xfffcfa),.58)
 let b=blocks[coast?'front':'all']??={v:[],c:[],u:[],material:coast?coastWall:wall}
 let pts=p.map(([u,v])=>new T.Vector2(u,v))
 function vert(i,y,u,v){b.v.push(pts[i].x,y,pts[i].y);b.u.push(coast?u*.25:u*.5,coast?v:v*.5);b.c.push(...color.toArray())}
 for(let i=0;i<pts.length;i++){
 let j=(i+1)%pts.length,w=max(1,Math.round(pts[i].distanceTo(pts[j])/3)),t=Math.round(h/3.25)
 if(frontage&&w>1){
  const A=pts[i],B=pts[j],length=A.distanceTo(B),angle=atan2(B.x-A.x,B.y-A.y)
  const X=(A.x+B.x)*.5,Z=(A.y+B.y)*.5
  // Roof lips, sun shades and recessed floor shadows on the sea-facing edges.
  if(abs(cos(angle))>.68&&length<65){
   box(X,-.031,Z,7.5,1,length+.45,0xada799,angle,solid,0,0,strip)
   box(X,.14,Z,.44,.28,length,0x5f605e,angle,solid,0,0,trim)
   for(let v=0;v<length;v+=5.6)box(A.x+sin(angle)*v,1.61,A.y+cos(angle)*v,.56,3.22,.27,0xd4ccb7,angle,solid,0,0,trim)
   box(X,h+.13,Z,.79,.26,length+.2,0xe1dbca,angle,solid,0,0,trim)
   if(!arcade){
    box(X,3.22,Z,1.85,.19,length+.25,[0x6b999a,0xc6b591,0xe2d6c2,0xa35740][salt%4],angle,solid,0,0,trim)
    if(style===0||style===1)for(let f=2;f<h/3.25;f++)box(X,f*3.25,Z,1.45,.22,length,0xe4dfd4,angle,solid,0,0,trim)
   }
  }
 }
 if(coast&&w>1){
 for(let floor=0;floor<t;floor++){
 let y=floor*3.25,H=y+3.25,row=floor===0?([3,5,6,3,5][salt%5]):style
 if(floor>0&&style===5&&floor%4===0)row=2
 if(arcade&&floor===0){H=6.5;row=7;floor++}
 let low=(7-row)*.125+.0015,high=low+.122
 vert(i,y,0,low);vert(i,H,0,high);vert(j,H,w,high)
 vert(i,y,0,low);vert(j,H,w,high);vert(j,y,w,low)
 }
 continue
 }
 if(coast){vert(i,0,.04,.255);vert(i,h,.04,.26);vert(j,h,.05,.26);vert(i,0,.04,.255);vert(j,h,.05,.26);vert(j,0,.05,.255);continue}
 vert(i,0,0,0);vert(i,h,0,t);vert(j,h,w,t);vert(i,0,0,0);vert(j,h,w,t);vert(j,0,w,0)}
 color.multiplyScalar(.7)
 for(let tri of T.ShapeUtils.triangulateShape(pts,[]))for(let i of tri)vert(i,h,0,0)
}
wall.vertexColors=coastWall.vertexColors=true;wall.side=coastWall.side=T.DoubleSide
for(let {v,c,u,material} of Object.values(blocks)){
 let g=new T.BufferGeometry()
 for(let [name,a,d] of [['position',v,3],['color',c,3],['uv',u,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,d))
 g.computeVertexNormals();let obj=mesh(g,material,root);obj.custom=true;obj.castShadow=obj.receiveShadow=true
}
street?.build(cell,root,{palm,tree,bush})
city.plants?.build(cell)
for(let {m,g,a} of groups.values()){
 let obj=new T.InstancedMesh(g,m,a.length)
 a.forEach(([matrix,c],i)=>{obj.setMatrixAt(i,matrix);obj.setColorAt(i,new T.Color(c))})
 obj.castShadow=(m===solid&&g!==strip&&g!==sleeper&&g!==coconut)||m===foliage&&!g.userData.from||photo&&m===surf.bark
 obj.receiveShadow=m!==flat&&m!==sea&&m!==rocks
 prepareBatch(obj,g)
 root.add(obj)
}
groups.clear()
root.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false});s.add(root)
}
function pump(eyes){
 request()
 if(pending.length)build(pending.shift())
 else city.roads?.refine()
 city.buildings?.update(x,z,eyes)
 ground.position.set(x,-.09,z);grass.offset.set(x*110/1500,-z*110/1500)
}
const landmarks=new T.Group();s.add(landmarks)
function piece(x,y,z,w,h,d,c,g=cube,angle=0){
 let b=mesh(g,matt({color:c,fog:false}),landmarks);b.scale.set(w,h,d);b.position.set(x,y,z);b.rotation.z=angle;return b
}
const round=new T.CylinderGeometry(1,1,1,20),sphere=new T.SphereGeometry(1,22,16)
piece(437,112,-4083,8,224,8,0x459873,round)
piece(437,280,-4083,1.8,142,1.8,0xe1dccc,round)
piece(437,236,-4083,23,29,23,0xec5aa2,sphere)
for(let j=0;j<12;j++){
 let a=j*PI/6,l=piece(437+16*sin(a),235,-4083+16*cos(a),6.7,24,10,0xe23780,sphere);l.rotation.set(.245,a,0,'YXZ')
}
for(let h of [222,245,253])piece(437,h,-4083,24,2,24,0xffc292,round)
for(let x of [-1160,-1087]){
 piece(x,77,-4674,29,154,29,0x4b7390,round)
 for(let y=8;y<155;y+=6)piece(x,y,-4674,29.7,1.2,29.7,0xa5babd,round)
}
for(let i of [-1,1])piece(-994+i*38,90,-4015,44,180,44,0x6a95a4)
piece(110,114,-3188,46,228,38,0x708a92);piece(60,99,-3175,32,206,33,0x66858e,cube,-.23)
function hall(x,z,span){
 piece(x,2,z,span,4,28,0xe3d0b8);piece(x,14,z,span,2,28,0xdfbc88)
 for(let j=-span/2+3;j<span/2;j+=5)for(let f of [-1,1])piece(x+j,9,z+f*12,1.12,10,1.12,0xefdabe,round)
 piece(x,18,z,span*.74,8,22,0x9b5846,new T.CylinderGeometry(.36,1,1,4,1,false,Math.PI/4))
}
hall(1473,-1578,60);hall(-1195,-4517,90)
if(city.buildings)landmarks.visible=false // photo/landmarks.js draws them in the photo look
if(duel)return duel.run({r,s,cam,look,surf,cells,city,env,level,around,wallAt,pump,resize,clock:clockSea,left:()=>pending.length,stand(X,Z){x=X;z=Z;y=0;ground.position.set(X,-.09,Z);ground.updateMatrixWorld()}})
const distantColor=new T.Color()
landmarks.children.forEach(p=>p.userData.tint=p.material.color.clone())
const player=new T.Group(),chassis=new T.Group(),axles=new T.Group()
s.add(player);player.add(chassis,axles)
tuk.scene.updateMatrixWorld(true)
const bodyParts=new Map(),wheelParts=new Map()
function gather(list,m,g){
 if(!list.has(m))list.set(m,[])
 list.get(m).push(g)
}
tuk.scene.traverse(obj=>{
 if(!obj.isMesh)return
 let g=obj.geometry.clone().applyMatrix4(obj.matrixWorld)
 const m=obj.material
 // The two Blender car exports share one metallic material between trim and hubs.
 if(sel<2&&m.name==='91959a'&&g.index){
  const split=[[],[]],p=g.attributes.position,idx=g.index.array
  const radius=sel===0?.38:.37*.86
  for(let j=0;j<idx.length;j+=3){
   const k=idx[j],z=p.getZ(k),wheelZ=sel===0?1.45:1.515*(z>0?.68:.73)
   const hub=hypot(abs(z)-wheelZ,p.getY(k)-radius)<radius*.8
   split[Number(hub)].push(idx[j],idx[j+1],idx[j+2])
  }
  for(let i=0;i<2;i++)if(split[i].length)gather(i?wheelParts:bodyParts,m,g.clone().setIndex(split[i]))
  return
 }
 g.computeBoundingBox()
 const box=g.boundingBox,centre=box.getCenter(new T.Vector3())
 const wheel=sel<2?['0f0f0f','121315'].includes(m.name):
  sel===2?box.max.y<.66&&abs(abs(centre.z)-.69)<.24:
  box.max.y<.54&&abs(abs(centre.z)-1.02)<.09
 gather(wheel?wheelParts:bodyParts,m,g)
})
for(let [parts,group] of [[bodyParts,chassis],[wheelParts,axles]])for(let [material,geos] of parts){
 let g=geos.length>1?mergeGeometries(geos):geos[0]
 if(g)mesh(g,material,group)
 else for(let piece of geos)mesh(piece,material,group)
}
player.traverse(a=>{if(a.isMesh){a.castShadow=true;a.receiveShadow=true}})
if(sel==3&&!photo)label('WP  ABJ  0427','#ffc331','#151922',0,.605,1.389,.495,.136,0,chassis)
const shadowMat=new T.MeshBasicMaterial({transparent:true,opacity:photo?.5:1,depthWrite:false,map:tex(64,64,c=>{let g=c.createRadialGradient(32,32,6,32,32,32);g.addColorStop(0,'#080a16cc');g.addColorStop(1,'#080a1600');c.fillStyle=g;c.fillRect(0,0,64,64)})})
const body={object:chassis};let cab
function shadow(obj,w,d){let a=mesh(new T.PlaneGeometry(w,d),shadowMat,obj);a.rotation.x=-PI/2;a.position.y=.05}
shadow(player,sel==2?1.35:3.4,sel<2?6:3.4)
const fleet=photo&&createTraffic(surf),people=photo&&await createPeople(surf),places=photo&&createPlaces({near,starts:atlas.starts}),blob=m=>shadow(m,3.4,6),isBus=slot=>fleet?fleet.isBus(slot):slot%5===4
if(photo){s.add(...people.crowds,...fleet.meshes);await ownVehicle(fleet,surf,sel,choices[sel][4],chassis,axles);const b=new T.Box3().setFromObject(chassis).union(new T.Box3().setFromObject(axles)).expandByScalar(.06);body.min=b.min;body.max=b.max;cab=await ownCabin(fleet,sel,choices[sel][4],top);cab.object.visible=false;s.add(cab.object)}
const traffic=[],models=[]
for(let i=0;i<5&&!photo;i++){
 let m=new T.Group()
 if(gpu){
 let {position,normal,tint,finish,index}=carArrays(['sedan','suv','minivan','van','bus'][i],3,'whole'),g=new T.BufferGeometry(),c=new T.Color([0xece9dc,0x16768c,0xeab539,0x932c20,0xbc2825][i]).toArray(),colors=[],norm=[]
 for(let j=0;j<tint.length;j+=4)for(let k=0;k<3;k++){colors.push(tint[j+3]?c[k]:(tint[j+k]/255)**2);norm.push(normal[j+k]/127)}
 g.setIndex(new T.BufferAttribute(index,1));g.setAttribute('position',new T.BufferAttribute(position,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('finish',new T.BufferAttribute(finish,4,true))
 const body=mesh(g,photo?surf.car:matt({vertexColors:true}),m);body.castShadow=true;body.receiveShadow=photo;shadow(m,3.4,i===4?13:6)
 }
 models.push(m)
}
for(let i=0;i<(photo?fleet.size:16);i++){let m=photo?fleet.make(fleet.kind(i),i*5+3):models[i%5].clone();m.visible=false;if(!photo)s.add(m);traffic.push({m,slot:i})}
const nearCars=[],farCars=models.map(m=>m.children[0]?.geometry)
if(gpu&&!photo){
 const builder=new Worker('nearby.js')
 builder.onmessage=({data:{i,position,normal,colors,finish,index}})=>{
  const g=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(index,1))
  g.setAttribute('position',new T.BufferAttribute(position,3))
  g.setAttribute('normal',new T.BufferAttribute(normal,4,true)) // four bytes a vertex, the last one marks wheels
  g.setAttribute('finish',new T.BufferAttribute(finish,4,true))
  g.setAttribute('color',new T.BufferAttribute(colors,3,true))
  nearCars[i]=g
  if(i<4)builder.postMessage(i+1)
  else builder.terminate()
 }
 builder.postMessage(0)
}
const parkedModels=photo?fleet.parked:gpu?Array.from({length:14},(_,i)=>{
 const m=models[i%4].clone();m.visible=false;s.add(m);return m
}):[]
const kerb=photo&&createKerb({fleet,roadIndex,rails:()=>rails,paint:city.roads,stops:()=>city.furniture?.stops||[],street,height:env.rise,origin,built:(X,Z,dx,dz)=>wallAt(X,Z,dx,dz,24)<24,market:atlas.starts.find(([n])=>n==='Pettah')})
let lanes=[] // the roads traffic can start on, listed again with every layout
const scenery=new T.InstancedMesh(cube,solid,1800),tool=new T.Object3D(),tone=new T.Color()
scenery.instanceMatrix.setUsage(T.DynamicDrawUsage);scenery.frustumCulled=false;scenery.castShadow=scenery.receiveShadow=true
if(gpu)s.add(scenery)
let extras=[],actors=[],signals=[],parked=[],train=[],nextBuild=0
const phase=(a)=>{let t=(time+(abs(sin(a))>.71?10:0))%20;return t<8?2:t<10?1:0}
function layout(){
 actors=[];signals=[];parked=[]
 const nodes=new Map()
 for(let t of roads){
 for(let [u,w] of [[t.x,t.z],[t.u,t.v]]){
 let k=u+','+w;if(!nodes.has(k))nodes.set(k,[]);nodes.get(k).push(t)
 }
 }
 for(let list of nodes.values()){
 if(list.length<3||!list.some(t=>t.w>=10))continue
 let u=list[0],atStart=list.some(t=>t!==u&&(t.x===u.x&&t.z===u.z||t.u===u.x&&t.v===u.z))
 let X=atStart?u.x:u.u,Z=atStart?u.z:u.v
 if(hypot(x-X,z-Z)>190||signals.some(l=>hypot(l.X-X,l.Z-Z)<30))continue
 if(city.roads?.lights(X,Z)===false)continue
 signals.push({X,Z,list})
 }
 if(photo){kerb.update(x,z,streets);lanes=[];const here=level(x,z).R?.n
 for(const t of roads)if(t.w>=6&&t.d>6&&hypot(x-(t.x+t.u)/2,z-(t.z+t.v)/2)<190)for(let i=t.h0!==undefined&&t.i%((t.W||t.w)<9?5:2)?0:ceil(t.d/(t.w<9?60:20))*(here&&t.n===here?4:1);i-->0;)lanes.push(t)}
 else for(let t of roads.filter(t=>t.d>17&&t.w>=8).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))){
 if(hypot(t.x-x,t.z-z)>170)break
 let side=(t.i%2?1:-1),q=t.w/2+1.1
 for(let n of [-1,1])if(!photo&&actors.length<28)actors.push({t,n,q})
 let off=side*(q+1.8),X=t.x+sin(t.a)*t.d*.48+cos(t.a)*off,Z=t.z+cos(t.a)*t.d*.48-sin(t.a)*off
 if(parked.length<14&&near(X,Z).best>1.2&&!(t.n==='Marine Drive'&&X<t.x+sin(t.a)*t.d*.48)&&!street?.covers(X,Z)&&!city.market?.covers(X,Z,.8))parked.push({X,Z,t})
 }
 if(photo)places.plan({x,z,yaw,roads:streets,cells,signals,street,paint:city.roads})
}
const {rise}=env,movingCars=photo?[player,...traffic.map(c=>c.m)]:[];let walked=0
function cityLife(){
 if(time>=nextBuild){layout();nextBuild=time+1.2}
 let count=0;extras=[]
 function part(X,Y,Z,w,h,d,a,color,tilt=0){
 if(!gpu||count>=1800)return
 tool.position.set(X,Y,Z);tool.scale.set(w,h,d);tool.rotation.set(tilt,a,0,'YXZ');tool.updateMatrix()
 scenery.setMatrixAt(count,tool.matrix);scenery.setColorAt(count++,tone.set(color))
 }
 if(!photo)for(let i=0;i<parkedModels.length;i++){
  const m=parkedModels[i],spot=parked[i]
  m.visible=!!spot&&hypot(spot.X-x,spot.Z-z)<budgets.props
  if(!m.visible)continue
  m.position.set(spot.X,.035+rise(spot.X,spot.Z),spot.Z);m.rotation.y=spot.t.a
  m.children[1].visible=hypot(spot.X-x,spot.Z-z)<70
 }
 if(!gpu)for(const {X,Z,t} of parked)extras.push([X,Z,2,-1,'#777',t.i])
 if(photo){people.begin(cam);for(const p of places.move(min(.1,max(0,time-walked)),{cars:movingCars.filter(m=>m.position.y<1.5),red:t=>phase(t.a)!==2,height:rise}))people.add(p);people.end();walked=time}
 for(let {t,n,q} of actors){
 if(hypot(t.x-x,t.z-z)>budgets.props+t.d)continue
 let a=t.a,d=3+(t.d-6)*(.5+.5*sin(time*2.55/(t.d-6)+t.id+n)),X=t.x+d*sin(a)+n*q*cos(a),Z=t.z+d*cos(a)-n*q*sin(a)
 let col=['#cf5340','#f1bc4c','#317989','#eee2d7'][t.i%4],walk=.47*sin(time*5+t.i)
 extras.push([X,Z,5,walk,col])
 const up=rise(X,Z)
 part(X,1.15+up,Z,.44,.65,.27,a,col);part(X,1.62+up,Z,.25,.29,.26,a,0x985733);part(X,1.77+up,Z,.27,.11,.29,a,0x241a1a)
 for(let i of [-1,1]){
 part(X+i*.11*cos(a)+i*walk*.35*sin(a),.43+up,Z-i*.11*sin(a)+i*walk*.35*cos(a),.155,.85,.19,a,0x213148,-i*walk)
 part(X+i*.27*cos(a),1.11+up,Z-i*.27*sin(a),.12,.6,.15,a,0x955133,i*walk)
 }}
 for(let {X,Z,list} of signals)for(let t of list){
 let a=t.a+(X===t.x&&Z===t.z?PI:0),spot=street?.ownsRoad(t)?street.signal(t.n==='Marine Drive'):city.roads?city.roads.signal(t,X,Z):[6,t.w/2+.5];if(!spot)continue;let [back,out]=spot,u=X-back*sin(a)+out*cos(a),w=Z-back*cos(a)-out*sin(a)
 let light=phase(a)
 extras.push([u,w,6,light])
 if(!city.furniture?.signal(u,w,a,light,t,part)){
 part(u,2,w,.12,4,.12,a,0x313740);part(u,3.7,w,.55,1.38,.32,a,0x171e27)
 for(let i=0;i<3;i++)part(u-.18*sin(a),4.12-i*.42,w-.18*cos(a),.32,.32,.06,a,i==light?[0xff2424,0xffb915,0x25ee76][i]:0x394044)}
 if(!city.roads&&!street?.ownsRoad(t))for(let i=-3;i<=3;i++)part(X-8*sin(a)+i*.86*cos(a),.038,Z-8*cos(a)-i*.86*sin(a),.48,.012,2.5,a,0xe7e0ca)
 }
 if(rails.length&&(!train.length||time>train.end)){
 let t=rails.reduce((a,b)=>hypot(a.x-x,a.z-z)<hypot(b.x-x,b.z-z)?a:b)
 train=[t];train.start=time
 for(let back of [true,false])for(let i=0;i<40;i++){
 let h=back?train[0]:train.at(-1),r=rails.find(r=>!train.includes(r)&&(back?r.u===h.x&&r.v===h.z:r.x===h.u&&r.z===h.v))
 if(!r)break
 if(back)train.unshift(r);else train.push(r)
 }
 train.end=time+6+train.reduce((n,r)=>n+r.d,0)/17
 }
 if(train.length)for(let j=0;j<5;j++){
 let d=(time-train.start)*17-j*15
 if(d<0)continue
 for(let r of train){
 if(d>r.d){d-=r.d;continue}
 let a=r.a,X=r.x+d*sin(a),Z=r.z+d*cos(a)
 extras.push([X,Z,7,a])
 part(X,1.98,Z,3,3.07,14.72,a,0x8d2926);part(X,3.59,Z,3.05,.21,14.9,a,0xabab9f)
 part(X,2.47,Z,3.04,1.15,14.78,a,0xf7d794)
 for(let i=-6;i<=6;i+=1.5)part(X+i*sin(a),2.5,Z+i*cos(a),3.08,.88,1.2,a,0x233d48)
 for(let i of [-5,5])part(X+i*sin(a),.36,Z+i*cos(a),2.3,.7,2.6,a,0x1d2124)
 break
 }}
 scenery.count=count;scenery.visible=count>0;send(scenery.instanceMatrix,count);if(scenery.instanceColor)send(scenery.instanceColor,count)
}

// Distance to the first building wall from the car towards the camera.
function wallAt(x,z,dx,dz,far){
 const X=x+dx*far,Z=z+dz*far,x0=min(x,X),x1=max(x,X),z0=min(z,Z),z1=max(z,Z),near=[]
 for(const c of cells.values()){
  if(x1<c.i*160-40||x0>c.i*160+200||z1<c.j*160-40||z0>c.j*160+200)continue
  for(const q of c.items){
   if(q.k!=='b'||q.p.length<3||y>3&&(q.levels||2)*3.3<y+1.5)continue
   const b=q.box??=q.p.reduce((b,[u,w])=>[min(b[0],u),min(b[1],w),max(b[2],u),max(b[3],w)],[1e9,1e9,-1e9,-1e9])
   if(b[0]<=x1&&b[2]>=x0&&b[1]<=z1&&b[3]>=z0)near.push(q.p)
  }
 }
 return clearance(x,z,dx,dz,far,near)
}

// Is this vehicle in the line from the player back to a camera that is `far` metres behind?
function between(m,bus,far,room,facing=follow){
 if(abs(m.position.y-y)>2.5)return false
 let u=x-m.position.x,w=z-m.position.z,a=m.rotation.y,lo=0,hi=1
 for(let [p,d,h] of [[u*cos(a)-w*sin(a),far*sin(facing-a),(bus?1.2:.95)+room],[u*sin(a)+w*cos(a),far*cos(facing-a),(bus?5.8:2.3)+room]]){let i=(-h-p)/d,j=(h-p)/d;lo=max(lo,min(i,j));hi=min(hi,max(i,j))}
 return lo<=hi
}
// Who is close ahead in the same lane? Traffic waits for them, so it does not drive through itself. Where each waits for the next
// all the way round, as at a full roundabout, they all go.
function queue(dt){
 for(let c of traffic){
  let {m}=c,a=m.rotation.y,near=1/0;const mine=fleet.bulk(m),t=c.t,left=t?c.dir>0?t.d-c.f:c.f:0,corner=left>mine.z*.5&&left<mine.z+1.6&&(c.dir>0?[t.u,t.v]:[t.x,t.z]);let across=null;c.lead=null
  if(c.t&&m.visible)for(let o of traffic){
   if(o===c||!o.t||!o.m.visible||abs(o.m.position.y-m.position.y)>1.5)continue
   let u=o.m.position.x-m.position.x,w=o.m.position.z-m.position.z,on=u*sin(a)+w*cos(a)
   if(on<0||on>12||abs(o.m.position.y-m.position.y)>2)continue // behind, far ahead, or on the bridge above
   const his=fleet.bulk(o.m),side=abs(u*cos(a)-w*sin(a)),same=cos(o.m.rotation.y-a)
   if(on<near&&on<mine.z+his.z+1.8&&side<1.7&&same>.5){near=on;c.lead=o}
   else if(abs(same)<=.5&&o.across!==c){ // someone crosses in front: wait, but not for ever, and not once already among them
    const k=abs(same),s=Math.sqrt(1-k*k),room=on-mine.z-his.z*k-his.x*s;if(room>-1.2&&room<1&&side<mine.x+his.x*k+his.z*s+.2||corner&&hypot(o.m.position.x-corner[0],o.m.position.z-corner[1])<his.z+.6)across=o // or stands on the corner ahead
   }
  }
  c.across=across;c.held=across?(c.held||0)+dt:0;if(across&&!c.lead&&c.held<45)c.lead=across
 }
 for(let c of traffic.filter(c=>{let q=c.lead;for(let i=0;q&&q!==c&&i<traffic.length;i++)q=q.lead;return q===c}))c.lead=null
}
// Where a vehicle joins the traffic: on a road wide enough for it, mostly the ones ahead, clear of the others and out of sight once the drive has begun.
const walled=car=>{const k=fleet.kind(car.slot);return k===TUK||k===BIKE} // not allowed on an expressway
// How high the road lies under a vehicle that drives along it. Everything that moves takes its height from here.
const roadHeight=(t,x,z)=>heightOn(t,x,z)
function join(car){
 const wide=isBus(car.slot)?10:fleet.bulk(car.m).z>2.4?9:6,ahead=[x-sin(yaw)*60,z-cos(yaw)*60];let best=null,score=1/0
 for(let i=0;i<9;i++){
  const t=pick(lanes);if(!t||(t.W||t.w)<wide||expressway(t)&&walled(car))continue
  const f=t.d*(.1+.8*rand()),X=t.x+sin(t.a)*f,Z=t.z+cos(t.a)*f,far=hypot(X-x,Z-z),front=(x-X)*sin(camYaw)+(z-Z)*cos(camYaw)
  if(far<27||far>185||time>2&&far<110&&front>-12||traffic.some(q=>q.t&&hypot(q.m.position.x-X,q.m.position.z-Z)<13))continue
  const value=hypot(X-ahead[0],Z-ahead[1])*(t.w<9?2.4:1)+rand()*50;if(value<score){score=value;best=[t,f]}
 }
 if(best){car.t=best[0];car.f=best[1];car.dir=car.t.one=='yes'?1:pick([1,-1]);car.lane=rand()<.45?-1:1;const k=fleet.kind(car.slot);car.sway=k===BIKE?(rand()<.5?.95:-.9):(rand()-.5)*(k===TUK?.8:isBus(car.slot)?.1:.4);car.pace=k===BIKE?1.15:.85+rand()*.25;car.gap=null}
}
// The road a vehicle takes at the end of this one, and which way along it.
function onward(car,t,dir,least){
 const u=dir>0?t.u:t.x,w=dir>0?t.v:t.z;let next=null,score=-2,way=dir
 for(const {t:q} of roadIndex.search({minX:u,minY:w,maxX:u,maxY:w})){
  if(q===t||(q.W||q.w)<least||photo&&expressway(q)&&walled(car))continue
  const d=q.x===u&&q.z===w?1:q.u===u&&q.v===w&&q.one!='yes'?-1:0;if(!d)continue
  const value=cos(q.a-t.a)*dir*d+(t.n===q.n?.3:0);if(value>score){score=value;next=q;way=d}
 }
 return next&&{t:next,dir:way}
}
// A bus prefers wide roads. Where there is none it takes a narrower one, and does not vanish in front of the player.
const choose=(car,t,dir)=>{const wide=isBus(car.slot)?10:6;return onward(car,t,dir,wide)||onward(car,t,dir,isBus(car.slot)?6.4:4.5)}
const lane=(car,t,dir)=>(t.w<9?dir*1.2:t.w<10?dir*2:t.one=='yes'&&(t.w>=12||t.back&&t.w>=7)?min(2.4,t.w/4)*car.lane-(t.w>=10&&expressway(t)):dir*min(2.4,t.w/4))+(dir||1)*car.sway*(t.w<10?.45:1)
let stood=0 // seconds the player has not moved
// How fast a vehicle goes on with the player about, 0 to 1. It may steer round the player: car.dodge, in metres to its own side.
function yieldTo(car,dt){
 const {m,t,dir}=car,far=hypot(m.position.x-x,m.position.z-z)
 if(far>75||!m.visible){if(car.dodge){car.dodge*=Math.exp(-dt);car.slant=0}car.side=null;return 1}
 if(car.way?.[0].t!==t||car.way[0].dir!==dir){car.way=[{t,dir,from:0}];for(let q={t,dir},d=t.d;d<t.d+80&&car.way.length<30&&(q=choose(car,q.t,q.dir));d+=q.t.d)car.way.push({...q,from:d})}
 const at=sight(car.way,x,z),T=at.t,bulk=fleet.bulk(m),s=dir>0?car.f:t.d-car.f,own=q=>lane(car,q.t,q.dir)*q.dir
 if(at.over>6||abs(at.q)>T.w/2+3||abs(roadHeight(T,x,z)-y)>1.5){car.side=null;car.dodge=(car.dodge||0)*Math.exp(-dt*1.5);return 1}
 const you=extent(at,...SIZES[sel],yaw+PI,v),seen=(X,Z,half,long,a,speed)=>extent(sight(car.way,X,Z),half,long,a,speed)
 const around=()=>{const others=[]
 for(const o of traffic)if(o!==car&&o.t&&o.m.visible&&hypot(o.m.position.x-x,o.m.position.z-z)<60&&abs(o.m.position.y-y)<2){
  const b=fleet.bulk(o.m),e=seen(o.m.position.x,o.m.position.z,b.x,b.z,o.m.rotation.y,o.vel||0);e.aim=e.q+(e.same>0?1:-1)*((o.aim||0)-(o.dodge||0));if(e.over<4&&abs(e.q)<T.w/2+2)others.push(e)}
 for(const o of parkedModels){if(o.near>45)break;const b=fleet.bulk(o),e=seen(o.position.x,o.position.z,b.x,b.z,o.rotation.y,0);e.aim=e.q;if(e.over<4)others.push(e)}
 const lines=[];for(const l of barriers.list){const e=sight(car.way,(l.x+l.u)/2,(l.z+l.v)/2);if(abs(e.s-at.s)<14&&abs(e.q)<T.w/2-.6)lines.push(e.q)}
 // Nobody pushes past at a red light, or past others who already wait in front of the player.
 const lit=signals.some(l=>phase(T.a)!==2&&l.list.includes(T)&&(at.dir>0?l.X===T.u&&l.Z===T.v:l.X===T.x&&l.Z===T.z)&&T.d-(at.s-at.from)<26)
 const queue=you.same>.5&&(lit||others.some(o=>o.same>.5&&o.along<3&&abs(o.q-at.q)<1.5&&o.s>at.s&&o.s-at.s<you.long+o.long+7))
 return {others,lines,queue}}
 return manners(car,{s,lane:own(at),half:bulk.x,long:bulk.z,speed:(car.rate||8)*(car.pace||1)},you,around,{width:T.w,still:stood,room:sel==2?1.25:1.72},dt)
}
function updateCars(dt){
 if(photo){stood=abs(v)<.8?stood+dt:0;queue(dt)}
 for(let car of traffic){
 let {m,slot}=car
 if(!car.t||hypot(m.position.x-x,m.position.z-z)>220){
 if(time<(car.retry||0))continue;car.retry=time+.5
 if(photo){car.t=null;car.m.visible=false;join(car);if(!car.t)continue}else{
 let pool=roads.filter(t=>t.w>=9&&t.d>10&&hypot(x-(t.x+t.u)/2,z-(t.z+t.v)/2)>27&&hypot(x-t.x,z-t.z)<185)
 let t=pick(pool)
 if(!t||traffic.some(q=>q.t===t))continue
 car.t=t;car.dir=t.one=='yes'?1:pick([1,-1]);car.f=t.d*.5
 }}
 let {t,dir}=car
 let red=signals.some(l=>l.list.includes(t)&&(dir>0?l.X===t.u&&l.Z===t.v:l.X===t.x&&l.Z===t.z)&&phase(t.a)!==2&&(dir>0?t.d-car.f:car.f)<min(t.d*.65,isBus(slot)?16:11))
 let past=(m.position.x-x)*sin(t.a)*dir+(m.position.z-z)*cos(t.a)*dir>0
 const go=photo?yieldTo(car,dt):1;car.vel=0
 if(!red&&!car.lead&&(photo||!m.visible||past||hypot(m.position.x-x,m.position.z-z)>(isBus(slot)?8:5)&&!between(m,isBus(slot),11,.6))){
 let pace=photo&&expressway(t)?isBus(slot)?14:17:(t.W||t.w)<8?6:isBus(slot)?7:10;if(photo)pace=car.rate=(car.rate??pace)+(pace-(car.rate??pace))*min(1,dt*1.5)
 car.vel=pace*(car.pace||1)*go;car.f+=dir*dt*car.vel}
 if(car.f>t.d||car.f<0){
 const way=photo?choose(car,t,dir):onward(car,t,dir,8);let next=way?.t
 if(next)car.dir=way.dir
 if(!next&&photo&&m.visible&&hypot(m.position.x-x,m.position.z-z)<120){ // the end of the road: it turns round, or waits there while the player can see it
  car.f=dir>0?t.d:0;if(t.one!='yes'){car.dir=-dir;car.dodge=car.aim=0;car.gap={from:m.position.clone(),a:m.rotation.y}}else continue
  next=t
 }
 if(!next){car.t=null;m.visible=false;continue}
 if(photo){ // it waits at the corner while someone stands where it is going
 const way=car.dir,long=fleet.bulk(m).z;if((car.hold=(car.hold||0)+dt)<20&&traffic.some(o=>o!==car&&o.t===next&&o.dir===way&&(way>0?o.f:next.d-o.f)<long+fleet.bulk(o.m).z+.8)){car.dir=dir;car.f=dir>0?t.d:0;continue}
 car.hold=0}
 // Along a raised road, cut into short pieces, it rolls on: what it has driven past the end counts, and only a step to the side is smoothed.
 const on=photo&&(t.h0!==undefined||next.h0!==undefined),extra=on?min(next.d*.5,dir>0?car.f-t.d:-car.f):0
 car.t=t=next;dir=car.dir;car.f=dir>0?extra:t.d-extra;const k=on&&!car.gap?.from?dt*(car.rate||0)*(car.pace||1):0;car.gap={from:m.position.clone(),a:m.rotation.y};car.gap.from.x+=sin(m.rotation.y)*k;car.gap.from.z+=cos(m.rotation.y)*k
 }
 let off=photo?lane(car,t,dir)+dir*(car.dodge||0):dir*min(2.4,t.w/4)
 m.position.set(t.x+sin(t.a)*car.f+off*cos(t.a),.025,t.z+cos(t.a)*car.f-off*sin(t.a))
 m.position.y+=roadHeight(t,m.position.x,m.position.z);m.pitch=t.h0===undefined?0:Math.atan((t.h1-t.h0)/t.d)*dir;m.rotation.y=t.a+(dir<0?PI:0);m.visible=true
 if(photo&&car.slant)m.rotation.y+=Math.atan(car.slant)
 if(photo&&car.gap){ // from one road to the next it turns over a few metres instead of all at once
 const g=car.gap;if(g.from){g.x=g.from.x-m.position.x;g.z=g.from.z-m.position.z;g.a=wrap(g.a-m.rotation.y);g.from=null}
 const k=Math.exp(-dt*2.6);g.x*=k;g.z*=k;g.a*=k;m.position.x+=g.x;m.position.z+=g.z;m.rotation.y+=g.a;if(hypot(g.x,g.z)<.02&&abs(g.a)<.01)car.gap=null
 }
 if(car.shove){const q=car.shove;if(hypot(m.position.x-x,m.position.z-z)>9){const k=Math.exp(-dt*.9);q.x*=k;q.z*=k;if(hypot(q.x,q.z)<.05)car.shove=null}m.position.x+=q.x;m.position.z+=q.z}
 if(gpu&&!photo){
  const type=slot%5,dist=hypot(x-m.position.x,z-m.position.z)
  const near=nearCars[type]&&dist<budgets.traffic+(car.close?4:0)
  car.close=!!near
  m.children[0].geometry=near?nearCars[type]:farCars[type]
  m.children[1].visible=dist<75
 }
 }}
function sound(){
 if(!audio)audio=createEngine(new AudioContext())
 muted=!muted;audio.enable(!muted);$('#sound').setAttribute('aria-pressed',String(!muted));$('#wave').setAttribute('d',muted?'M17 10L22 15M22 10L17 15':'M17 9Q20 12 17 15M20 6Q25 12 20 18')
}
const dlg=$('dialog')
function pause(){$('#bench').textContent=sampleCount>2?fps+' FPS · '+frameStats():'Measuring frame time…';pad.stop();touch.release();paused=true;keys={};audio?.enable(false);dlg.showModal()}
const resume=()=>{paused=false;frameCount=0;fpsAt=last=performance.now();simulation.reset(last);if(!muted)audio?.enable(true)}
dlg.onclose=resume
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&started)pause()})
$('#pause').onclick=pause;$('#resume').onclick=()=>dlg.close();$('#reset').onclick=()=>{if(hypot(x-origin[1],z-origin[2])>220){location.reload();return}reset();dlg.close()}
function nextView(){view=(view+1)%3;orbit.reset();arm.room=20;$('#cam').title=['Chase','Wide chase','Cockpit'][view]}
// C, R3 and the camera button: a turned camera swings back behind, otherwise the view changes.
function cameraKey(){if(orbit.turned())orbit.recentre();else nextView()}
$('#cam').onclick=cameraKey;$('#sound').onclick=sound
onkeydown=e=>{if(paused)return
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 sync();keys[e.code]=1;if(e.repeat)return
 if(e.code=='Escape'||e.code=='KeyP'){e.preventDefault();pause()}
 if(e.code=='KeyF')toggleStats()
 if(e.code=='KeyR')reset()
 if(e.code=='KeyC')$('#cam').click()
 if(e.code=='KeyM')sound()
 if(e.code=='KeyN'||e.code=='Tab'){e.preventDefault();nav.show()}}
onkeyup=e=>{sync();delete keys[e.code]}
onblur=()=>{touch.release();keys={};if(!paused&&started)pause()}
// Camera speed and up and down direction, kept for next time.
const speeds=[['Slow',.6],['Normal',1],['Fast',1.6]],saved=k=>{try{return localStorage.getItem(k)}catch{return null}},keep=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
let speed=saved('camSpeed')===null?1:clamp(+saved('camSpeed')||0,0,2),invert=saved('camInvert')==='1'
function cameraOptions(){$('#camSpeed').textContent='Camera speed · '+speeds[speed][0];$('#camInvert').textContent='Look up and down · '+(invert?'Inverted':'Normal')}
$('#camSpeed').onclick=()=>{speed=(speed+1)%3;keep('camSpeed',speed);cameraOptions()}
$('#camInvert').onclick=()=>{invert=!invert;keep('camInvert',+invert);cameraOptions()}
cameraOptions()
const turnCamera=(yaw,pitch)=>{if(!paused)orbit.turn(yaw*speeds[speed][1],pitch*speeds[speed][1]*(invert?-1:1),view)}
const touch=createTouch({view:$('#view'),zone:$('#stickZone'),ring:$('#stick'),knob:$('#knob'),gas:$('#gas'),brake:$('#brake'),hand:$('#handbrake'),changed:sync,look:(dx,dy)=>{if(gpu)turnCamera(-dx*.0055,dy*.004)}})
// Turning the device or hiding the page lets go of everything.
matchMedia('(orientation:portrait)').addEventListener('change',touch.release)
addEventListener('pagehide',touch.release);document.addEventListener('visibilitychange',()=>{if(document.hidden)touch.release()})
document.addEventListener('gesturestart',e=>e.preventDefault())

$('#change').onclick=()=>location.reload()
$('#mode').textContent=title+' · '+origin[0]+' · '+(gpu?'3D':'Lightweight')
const images=choices.map(([k])=>{let im=new Image();im.src=k+'Rear.webp';return im})
const sideTextures=new Map()
function storefront(col,n){
 let id=col+n
 if(!sideTextures.has(id)){
 let canvas=document.createElement('canvas');canvas.width=160;canvas.height=48*n
 let c=canvas.getContext('2d')
 c.fillStyle=col;c.fillRect(0,0,160,48*n);if(atlases[1]){c.globalAlpha=.32;c.drawImage(atlases[1],0,0,160,48*n);c.globalAlpha=1}c.fillStyle='#1112';c.fillRect(126,0,34,48*n)
 for(let i=0;i<n;i++)for(let j=0;j<4;j++){
 let X=13+32*j,Y=48*i+7
 c.fillStyle='#26384b';c.fillRect(X,Y,26,32);c.fillStyle='#7fa2af';c.fillRect(X+2,Y+3,22,19);c.fillStyle='#a3c3cd';c.fillRect(X+2,Y+4,22,7)
 c.fillStyle='#516677';c.fillRect(X+12,Y,2,31);c.fillStyle='#0003';c.fillRect(X-2,Y+32,30,3)
 }
 if(coastSheet.image)for(let i=0;i<n;i++){
 let row=i===n-1?3:col.charCodeAt(2)%3
 c.drawImage(coastSheet.image,0,row*256,1024,256,0,i*48,160,48)
 }
 sideTextures.set(id,canvas)
 }
 return sideTextures.get(id)
}
let palmSprite=document.createElement('canvas');palmSprite.width=260;palmSprite.height=380
if(!gpu){
 let p=palmSprite.getContext('2d')
 p.translate(130,95);p.fillStyle='#755439';p.fillRect(-5,0,10,285)
 for(let i=0;i<17;i++){
 let side=i%2?1:-1
 p.save();p.scale(side,1);p.rotate((i%8)*.246-.92)
 let reach=78+25*sin(i*3)
 p.fillStyle=['#1e5e36','#478b3e','#629b39'][i%3]
 p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(reach*.6,-38,reach,39);p.quadraticCurveTo(reach*.58,-7,0,0);p.fill()
 for(let j=1;j<9;j++){let u=j/10;p.fillRect(reach*u,62*u*u-25*u,2,11*(1-u))}
 p.restore()
 }}
let streetPattern,lawnPattern
function lite(){
 let c=$('#view').getContext('2d',{alpha:false,desynchronized:true}),W=innerWidth,H=innerHeight,F=H/(2*Math.tan(rig.fov*PI/360)),h=H*(.345+suspension.pitch*.18),cs=cos(follow),sn=sin(follow),eye=rig.height,dist=rig.distance,ox=x+sn*dist,oz=z+cs*dist
 c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0)
 let skyW=F*PI*2,offset=(((follow/PI/2)%1+1)%1)*skyW
 for(let i=-1;i<=1;i++){
 let left=offset+i*skyW,lo=max(0,left),hi=min(W,left+skyW)
 if(hi>lo)c.drawImage(sky.image,(lo-left)/skyW*sky.image.width,sky.image.height*(.5-h*2/skyW),(hi-lo)/skyW*sky.image.width,h*2/skyW*sky.image.height,lo,0,hi-lo+.4,h+1)
 }
 function rect(x,y,w,d,col){c.fillStyle=col;c.fillRect(x,y,w,d)}
 if(!streetPattern){
 let tile=document.createElement('canvas');tile.width=256;tile.height=128
 let g=tile.getContext('2d');g.fillStyle='#545b62';g.fillRect(0,0,256,128);g.globalAlpha=.6;g.drawImage(asphalt.image,0,0,256,128)
 streetPattern=c.createPattern(tile,'repeat')
 }
 rect(0,h,W,H,'#99ad70')
 function project(u,v){return [(u-ox)*cs-(v-oz)*sn,(ox-u)*sn+(oz-v)*cs]}
 function poly(points,col){
 let p=points.map(q=>project(...q)),out=[]
 for(let i=0;i<p.length;i++){let [a,b]=p[i],[u,v]=p[(i+1)%p.length]
 if(b>=.6)out.push([a,b]);if((b>=.6)!=(v>=.6))out.push([a+(u-a)*(.6-b)/(v-b),.6])}
 if(!out.length)return;c.fillStyle=col;c.beginPath();for(let [a,b] of out)c.lineTo(W/2+a*F/b,h+eye*F/b);c.closePath();c.fill()
 }
 if(shore(z)>x-500)for(let j=Math.floor(z/10)*10-260;j<z+260;j+=10){
 poly([[shore(j)+4,j],[-9000,j],[-9000,j+10],[shore(j+10)+4,j+10]],'#19a9bc')
 
 }
 for(let q of parks)poly(q.p,q.k=='g'?'#689948':'#28969f')
 for(let t of rails)for(let j of [-1,1])poly([[t.x+j,t.z],[t.x+j+.16,t.z],[t.u+j+.16,t.v],[t.u+j,t.v]],'#544739')
 for(let t of roads){
 let forward=(ox-t.x)*sn+(oz-t.z)*cs
 if(forward < -t.d-12||forward>164+t.d||abs((ox-t.x)*cs-(oz-t.z)*sn)>max(0,forward)*W/F*.5+2*t.d+16)continue
 if(min(t.z,t.v)>z+260||max(t.z,t.v)<z-260||min(t.x,t.u)>x+260||max(t.x,t.u)<x-260)continue
 let A=cos(t.a),B=sin(t.a)
 function stripe(w,o,start,d,col){let pt=(q,j)=>[t.x+A*q+B*j,t.z-B*q+A*j];poly([pt(o-w/2,start),pt(o+w/2,start),pt(o+w/2,start+d),pt(o-w/2,start+d)],col)}
 stripe(t.w+3,0,0,t.d,'#cfbfa5');stripe(t.w,0,-.35,t.d+.7,forward<45?streetPattern:'#575d61')
 if(t.w>8)for(let j of [-1,1]){
 stripe(.13,j*(t.w/2-.3),0,t.d,'#ffd259');stripe(.09,j*.12,0,t.d,'#fff4ce')
 if(t.w>12)for(let k=0;k<t.d;k+=7)stripe(.13,j*t.w*.25,k,min(3,t.d-k),'#fff')
 }}
 let list=[]
 function add([u,v,k,n,col,name]){let [a,b]=project(u,v);if(b>1&&b<(k>=3&&k<5?2900:180)&&abs(a)<b*W/F*.5+12)list.push([b,W/2+a*F/b,k,n,col,name])}
 extras.forEach(add);for(let item of sprites)if(abs(item[0]-x)<195&&abs(item[1]-z)<195)add(item);add([437,-4083,3,350]);add([-1160,-4674,4,154]);add([-1087,-4674,4,154]);traffic.forEach(({m,dir},i)=>m.visible&&add([m.position.x,m.position.z,2,cos(m.rotation.y-follow)>0?1:-1,['#ecc457','#b93333','#dfe2e3','#2d76a7'][i%4],i]))
 for(let [b,X,k,n,col,name] of list.sort((a,b)=>b[0]-a[0])){
 let scale=F/b;c.save();c.translate(X,h+eye*scale);c.scale(scale,scale);c.globalAlpha=k>=3?clamp(1-b/3400,.15,1):clamp((185-b)/105,.07,1)
 if(!k){
 c.drawImage(storefront(col,n),-5,-n*3,10,n*3)
 if(name)c.drawImage((plates[signs.indexOf(name)]||fascia[shops.findIndex(a=>a[0]===name)]).map.image,-5,-4.4,10,2.15)}
 else if(k==1){
 c.fillStyle='#15223944';c.beginPath();c.ellipse(2.4,0,3.8,.27,-.045,0,PI*2);c.fill()
 c.drawImage(palmSprite,-4.2,-n-2.6,8.4,n+2.6)}
 else if(k===5){
 rect(-.22,-1.44,.44,.7,col);rect(-.14,-1.76,.28,.34,'#81462d');rect(-.15,-1.81,.3,.12,'#202029')
 for(let j of [-1,1])rect(j*(.12+n*.13)-.075,-.78,.15,.79,'#213145')
 }else if(k===6){
 rect(-.06,-4,.12,4,'#32373a');rect(-.3,-4.42,.6,1.45,'#171a20')
 for(let i=0;i<3;i++){c.fillStyle=i===n?['#ff2929','#ffc01c','#19ff78'][i]:'#383838';c.beginPath();c.arc(0,-4.18+i*.45,.177,0,7);c.fill()}
 }else if(k===7){
 let w=3+12*abs(sin(n-follow));rect(-w/2,-3.58,w,3.15,'#943326');rect(-w/2,-3,w,1.18,'#f1cf91')
 for(let i=0;i<7;i++)rect(-w/2+(i+.1)*w/7,-2.9,w*.115,.93,'#273944')
 rect(-w/2,-.49,w,.41,'#262629')
 }
 else if(k==3){rect(-8,-282,16,282,'#42a385');rect(-2,-350,4,90,'#c6cccc');c.fillStyle='#e75094';c.beginPath();c.ellipse(0,-237,25,30,0,0,7);c.fill();rect(-24,-248,48,4,'#ffbc7c')}
 else if(k==4){rect(-29,-154,58,154,'#486998');for(let i=0;i<40;i++)rect(-29,-154+3.85*i,58,1,'#92aaba')}
 else if(n<0&&images[name%2].naturalWidth){c.drawImage(images[name%2],-1, -1.65,2,1.65)}
 else{rect(-1,-.32,2,.32,'#242734');rect(-1,-1,2,.78,col);rect(-.8,-1.55,1.6,.64,col);rect(-.73,-1.48,1.46,.48,'#283644');for(let j of [-.9,.5])rect(j,-.84,.4,.18,n==1?'#fff':'#ff3322')}
 c.restore()
 }
 let haze=c.createLinearGradient(0,h-55,0,h+75);haze.addColorStop(0,'#e5f7ff00');haze.addColorStop(.42,'#d5efff9a');haze.addColorStop(1,'#ffffff00');rect(0,h-55,W,130,haze)
 if(view!==2&&rear.naturalWidth){
 let height=H*(view?.225:.32),w=height*rear.naturalWidth/rear.naturalHeight;c.save();c.translate(W/2,H*.87);c.rotate(-suspension.bank);c.fillStyle='#10102195';c.beginPath();c.ellipse(0,-height*.028,w*.61,height*.086,0,0,7);c.fill();c.drawImage(rear,-w/2,-height,w,height);c.restore()}

 let touch=matchMedia('(pointer:coarse),(max-width:900px)').matches
 let rad=touch?H<500?50:67:86,Y=H-rad-(touch?125:34),R=W-30-rad
 const [mx,my,mw,mh]=miniBox(W,H)
 function arc(x,r,start=0,end=PI*2){c.beginPath();c.arc(x,Y,r,start,end)}
 c.save();c.beginPath();c.roundRect(mx,my,mw,mh,16);c.clip();c.drawImage(radar,mx,my,mw,mh)
 c.strokeStyle='#fff';c.lineWidth=6;c.stroke()
 c.restore()
 if(touch){if(W<=600&&H>W){R=W-rad-20;Y=rad+86}else if(H<500){R=W-rad-34;Y=rad+78}else{R=W/2;Y=H-rad-14}} // the pedals have the bottom right
 c.save();arc(R,rad);c.fillStyle='#0d1c2dee';c.fill()
 c.strokeStyle='#596573';c.lineWidth=7;c.lineCap='round';arc(R,rad-10,PI*.75,PI*2.25);c.stroke()
 c.strokeStyle='#ffd047';arc(R,rad-10,PI*.75,PI*(.75+1.5*abs(v)/top+.002));c.stroke()
 c.fillStyle='white';c.textAlign='center';c.font='bold italic '+(rad*.68)+'px Arial';c.fillText(Math.round(abs(v)*3.6),R,Y+6)
 c.font='bold 13px Arial';c.fillText('KM/H',R,Y+25)
 rect(R-17,Y+rad*.44,34,22,'#ffd047');c.fillStyle='#102030';c.fillText(prevGear,R,Y+rad*.44+16)
 c.restore()
}
function toggleStats(){
 let p=$('#perf');p.hidden=!p.hidden;if(!p.hidden)p.textContent=sampleCount>2?fps+' FPS · '+frameStats():'Measuring frame time…';$('#fps').textContent=p.hidden?'Show performance':'Hide performance'
}
$('#fps').onclick=()=>{toggleStats();dlg.close()}
let fpsAt=0,frameCount=0,fps=0
const samples=new Float32Array(240)
let sampleCount=0,renderCalls=0,triangles=0
function frameStats(){
 const ordered=samples.slice(0,Math.min(sampleCount,samples.length)).sort()
 return 'P95 '+Math.round(ordered[Math.max(0,Math.ceil(ordered.length*.95)-1)]||0)+' ms · '+(gpu?renderCalls+' draws · '+Math.round(triangles/1000)+'k triangles':'Canvas')+(photo?'  ·  sharpness '+Math.round(look.scale*100)+'% of '+$('#view').width+' x '+$('#view').height:'')
}
let last=performance.now(),lastUI=-1,frames=0,check=0
const radar=gpu?$('#map'):document.createElement('canvas')
radar.width=MINI.w;radar.height=MINI.h
const map=radar.getContext('2d',{alpha:false})
let prevX=Infinity,prevZ=Infinity,prevYaw=Infinity,prevSpeed=-1,prevGear=''
if(!gpu)for(let k of ['#shade','#map','.meter'])$(k).style.display='none'
function hud(){
 let speed=Math.round(abs(v)*3.6),gear=v<-.1?'R':v>.1?'D':'N'
 if(gpu&&speed!==prevSpeed){
 $('#speed').textContent=speed
 $('#bar').setAttribute('stroke-dasharray',(1+abs(v)*258/top)+' 346');prevSpeed=speed
 }
 if(gear!==prevGear){if(gpu)$('#gear').textContent=gear;prevGear=gear}
 nav.tick(x,z,yaw,v,photo&&guide)
 if(!nav.dirty&&hypot(x-prevX,z-prevZ)<1.1&&abs(yaw-prevYaw)<.025)return
 prevX=x;prevZ=z;prevYaw=yaw
 const street=level(x,z).R?.n,name=street||origin[0]
 if($('#name').textContent!==name)$('#name').textContent=name
 nav.mini(map,{x,z,yaw,v,roads,rails,parks,street})
}
const dash=document.createElement('canvas')
dash.style.cssText='position:fixed;pointer-events:none;bottom:0;left:0;width:100%;height:34%;display:none'
$('#shade').before(dash)
dash.width=1440;dash.height=330
const instrument=dash.getContext('2d')
let priorDash=''
function cockpit(){
 let active=view===2
 player.visible=!active;dash.style.display=active&&!photo?'block':'none'
 if(!active||photo)return
 let speed=Math.round(abs(v)*3.6),id=[speed,Math.round(turn*24),motor.gear,Math.sign(v)].join()
 if(priorDash===id)return
 priorDash=id
 let c=instrument;c.clearRect(0,0,1440,330)
 function line(points,width,col){c.lineCap='round';c.strokeStyle=col;c.lineWidth=width;c.beginPath();for(let [x,y] of points)c.lineTo(x,y);c.stroke()}
 function plate(x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
 function txt(str,x,y,size,color){c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px Arial';c.fillText(str,x,y)}
 let accent=['#77c9ff','#ff7359','#65e9fb','#ffce64'][sel]
 let g=c.createLinearGradient(0,115,0,315);g.addColorStop(0,'#53616b');g.addColorStop(.12,'#21272d');g.addColorStop(1,'#090c11')
 if(sel<2){
 plate(-140,125,1720,320,158,g)
 line([[0,185],[480,205],[1250,205],[1440,184]],5,'#9da4a6')
 for(let i of [-1,1])line([[720+i*580,170],[720+i*714,0]],52,'#252b34')
 plate(380,160,160,91,14,'#16191d')
 for(let i=0;i<6;i++)line([[390,173+i*12],[530,173+i*12]],4,'#616974')
 }else{
 if(sel===3){plate(-10,188,1470,202,55,'#941f18');line([[5,177],[1435,177]],23,'#202226')}
 for(let i of [-1,1]){
 line([[720,318],[720+i*260,220],[720+i*386,223]],26,'#202226')
 line([[720+i*280,220],[720+i*352,75]],10,'#404550')
 plate(720+i*370-68,25,136,72,31,'#151a23');plate(720+i*370-61,32,122,58,25,'#85a4b3')
 line([[720+i*315,220],[720+i*406,221]],37,'#101215')
 }}
 plate(574,126,292,177,50,g);plate(587,141,266,136,41,'#0b131b')
 txt(speed,702,218,69,'white');txt('KM/H',701,247,15,accent);txt(v<0?'R':speed?'D'+motor.gear:'N',796,215,25,accent)
 if(sel<2){
 c.save();c.translate(720,320);c.rotate(-turn*1.1)
 c.beginPath();c.arc(0,0,212,0,PI*2);c.strokeStyle='#10141a';c.lineWidth=38;c.stroke()
 line([[-202,-18],[0,9],[202,-18]],40,'#2d343b');plate(-82,-52,164,112,38,'#15191d')
 txt(sel?'SUZUKI':'KIA',0,-12,21,'#dbdfe3');c.restore()
 }
}

const pad=controller({pause:()=>nav.open?nav.close():paused?dlg.close():pause(),paused:()=>paused,camera:nextView,recentre:cameraKey,reset})
const barriers=photo&&createBarriers([(x,z,r)=>city.roads?.strips(x,z,r)||[],(x,z,r)=>city.market?.railings(x,z,r)||[]])
function step(dt){
 oldX=x;oldZ=z;oldYaw=yaw;oldFollow=follow;oldY=y
 const prev=v
 time+=dt
 if(++tick%2===0)updateCars(dt*2)
 let f=keys.KeyW||keys.ArrowUp||max(pad.gas,touch.gas),b=keys.KeyS||keys.ArrowDown||max(pad.brake,touch.brake),hand=keys.Space||pad.hand||touch.hand,steer=(keys.KeyA||keys.ArrowLeft||0)-(keys.KeyD||keys.ArrowRight||0)
 let input=drive(motor,dt,v,turn,f,b,steer||touch.steer||pad.steer,hand,top,accel,steering,sel)
 v=input.v;turn=input.turn;yaw+=input.rate*dt
 let X=x-sin(yaw-motor.slip)*v*dt,Z=z-cos(yaw-motor.slip)*v*dt
 let edge=level(X,Z);if(photo&&!edge.R){y=oldY=lowest();edge=level(X,Z)}
 const lip=photo?margin(edge.R,X,Z):.52;bumps=edge.R?max(clamp((edge.best+wheels)/.6,0,1),edge.R.w<5.6?.35:0):0
 if(!edge.R||edge.best>4){pad.hit(v);v*=-.28;yaw+=Math.sign(turn||1)*dt*.9}
 else if(edge.best>lip){
 let dx=X-edge.X,dz=Z-edge.Z,f=(edge.best-lip+.03)/hypot(dx,dz)
 x=X-dx*f;z=Z-dz*f;v*=Math.exp(-dt*4)
 }else{x=X;z=Z}
 if(photo&&edge.R){ // follow the road up and down, and keep off the walls of a raised one
 const t=edge.R,w=edge.wall;y=edge.y;lean+=(-grade(t)*((t.u-t.x)*sin(yaw)+(t.v-t.z)*cos(yaw))/t.d-lean)*(1-Math.exp(-dt*min(9,1+abs(v)*.5)))
 const met=barriers.meet(x,z,yaw,y,SIZES[sel],time)
 if(met){x+=met.dx;z+=met.dz;yaw+=met.turn;if(met.square>.85){if(abs(v)>2)pad.hit(v);v*=-.15}else v*=Math.exp(-dt*(.2+5*met.square))}
 if(w&&w.dist<.9){const dx=x-w.X,dz=z-w.Z,f=min(.25,.9-w.dist)/(hypot(dx,dz)||1);x+=dx*f;z+=dz*f;v*=Math.exp(-dt*4)}
 }

 for(let a of traffic)if(a.m.visible&&abs(a.m.position.y-y)<1.5){
 let dx=x-a.m.position.x,dz=z-a.m.position.z,ang=a.m.rotation.y,touching=abs(dx*cos(ang)-dz*sin(ang))<(sel==2?1.17:1.64)&&abs(dx*sin(ang)+dz*cos(ang))<(isBus(a.slot)?5.7:3.5)
 if(photo)a.rub=touching?min(4,(a.rub||0)+dt):max(0,(a.rub||0)-dt*.4)
 if(touching){
 if(photo&&a.rub>1.2&&f>.1&&v>-.5&&v<3&&dx*sin(yaw)+dz*cos(yaw)>0){ // nose to nose for over a second: it edges aside, and the player creeps past
  const q=a.shove??={x:0,z:0},k=(dz*sin(yaw)-dx*cos(yaw)>=0?1:-1)*dt*1.7;if(hypot(q.x+cos(yaw)*k,q.z-sin(yaw)*k)<3.6){q.x+=cos(yaw)*k;q.z-=sin(yaw)*k;a.m.position.x+=cos(yaw)*k;a.m.position.z-=sin(yaw)*k}
  v=min(v,.9)
 }else if((dx*sin(yaw)+dz*cos(yaw))*v>0){x+=sin(yaw)*v*dt;z+=cos(yaw)*v*dt;pad.hit(v);v*=-.28}
 }}
 if(photo)for(const m of parkedModels){ // nearest first
 if(m.near>45)break
 if(abs(m.position.y-y)>1.5)continue
 const dx=x-m.position.x,dz=z-m.position.z,ang=m.rotation.y,b=fleet.bulk(m)
 if(abs(dx*cos(ang)-dz*sin(ang))<b.x+(sel==2?.4:.78)&&abs(dx*sin(ang)+dz*cos(ang))<b.z+(sel==2?.9:1.7)&&(dx*sin(yaw)+dz*cos(yaw))*v>0){x+=sin(yaw)*v*dt;z+=cos(yaw)*v*dt;pad.hit(v);v*=-.28}
 }
 ride(suspension,dt,v,(v-prev)/dt,input.rate,b||hand?0:f,sel)
 follow+=(yaw-follow)*(1-Math.exp(-dt*(view===2?24:8)))
 if(audio&&!muted&&tick%4===0)audio.update(sel,v,top,motor,suspension.load,view)
}
while(pending.length){
 const deadline=performance.now()+6
 do{pump()}while(pending.length&&performance.now()<deadline)
 if(pending.length&&gpu)await new Promise(resolve=>requestAnimationFrame(resolve))
}
if(photo){look.movers=[player,cab.object,scenery,...people.shades,...traffic.map(c=>c.m),fleet.moving];people.early(r);await look.warm()}
y=oldY=lowest()
let nextCull=0,lastCullYaw=99,lastCullPitch=0,lastView=-1;let spent=0,slow=0,fast=0,limited=false
const quality=$('#quality')
let fixed=gpu&&!photo // the photo look starts on Auto, which lowers sharpness a little when needed to hold 60 FPS
if(fixed)quality.textContent="Graphics · Full"
quality.hidden=!gpu
function restoreQuality(){
 limited=false;r.shadowMap.enabled=true;if(!photo)s.fog.density=.00415
 Object.assign(budgets,{mid:320,props:155,traffic:22})
 slow=fast=0;nextCull=0
}
quality.onclick=()=>{
 fixed=!fixed;quality.textContent=fixed?'Graphics · Full':'Graphics · Auto'
 restoreQuality();ratio=initialRatio;resize();look?.setScale(fixed?1:sharpness,softest);sampleCount=0
}
function loop(now){
 let before=performance.now()
 requestAnimationFrame(loop);if(document.hidden)return
 const blend=sync();pad.read();if(paused)return
 if(now>last)samples[sampleCount++%samples.length]=now-last
 last=now;clockSea.value=time
 pad.feedback(now,abs(v)/top,motor.delay>0,abs(motor.slip)>.09,{v,ground:bumps})
 if(abs(v)>1&&!$('#hint').style.opacity)$('#hint').style.opacity=0
 const rx=oldX+(x-oldX)*blend,rz=oldZ+(z-oldZ)*blend,heading=oldFollow+(follow-oldFollow)*blend,Y=oldY+(y-oldY)*blend
 player.position.set(rx,.014+Y,rz);player.rotation.set(lean,oldYaw+(yaw-oldYaw)*blend,0,'YXZ')
 chassis.rotation.set(suspension.pitch,0,suspension.bank,'YXZ')
 chassis.position.y=suspension.lift
 axles.rotation.z=sel===2?suspension.bank:0
 if(photo)fleet.ride(player.position,v,keys.Space||pad.hand||touch.hand||(v>0||motor.hold>0)&&(keys.KeyS||keys.ArrowDown||pad.brake||touch.brake))
 player.visible=view!==2
 pump();cityLife();cockpit()
 rig=cameraRig(suspension,view,sel)
 if(abs(cam.fov-rig.fov)>.01){cam.fov=rig.fov;cam.updateProjectionMatrix()}
 // The player's own turn of the camera, from a drag or the right stick.
 const dt=min(.1,max(0,(now-lookedAt)/1000));lookedAt=now
 if(gpu){
  if(pad.lookX||pad.lookY)turnCamera(-pad.lookX*2.6*dt,pad.lookY*1.7*dt)
  orbit.settle(dt,abs(v)>1,touch.looking||!!(pad.lookX||pad.lookY))
 }
 let shot=place(rig,view,rx,rz,heading,orbit)
 // Turned away from the road behind, a building can be where the camera wants to be. Come in front of it.
 const away=view!==2&&(abs(orbit.yaw)>.08||abs(orbit.pitch)>.08)
 if(away){
  const room=wallAt(rx,rz,sin(shot.heading),cos(shot.heading),shot.distance+.8)-.8
  shot=place(rig,view,rx,rz,heading,orbit,ease(arm,room<shot.distance?max(2.4,room):20,dt))
 }else arm.room=20
 camYaw=shot.heading
 if(Y||lean){shot.py+=Y-lean*shot.distance*(view===2?1:cos(orbit.yaw));shot.ty+=Y+lean*8*cos(orbit.yaw)}
 if(photo&&view!==2)shot.py=min(shot.py,roofOf(around(shot.px,shot.pz,0),shot.px,shot.pz,Y)-.5,roofOf(around(rx,rz,0),rx,rz,Y)-.5)
 cam.position.set(shot.px,shot.py,shot.pz)
 // Traffic waits behind the camera. Anything that still ends up between it and the player starts again elsewhere.
 // A camera the player has turned only leaves them out of this picture, so nothing vanishes for good as it swings round.
 const hidden=[]
 for(let c of traffic)if(c.m.visible&&between(c.m,isBus(c.slot),shot.distance,.3,camYaw)){c.m.visible=false;if(photo||away)hidden.push(c.m);else c.t=null} // in the photo look it is out of the way for this picture only, never gone
 for(let m of parkedModels)if(m.visible&&between(m,false,shot.distance,.3,camYaw))m.visible=false
 cam.lookAt(shot.tx,shot.ty,shot.tz)
 cam.rotateZ(suspension.bank*(view===2?.22:.05)*cos(orbit.yaw))
 if(photo&&(cab.object.visible=view===2))cab.sit(cam,{yaw:player.rotation.y,pitch:suspension.pitch+lean,bank:suspension.bank,turn,v,mode:motor.gear,way:level(rx,rz).R,others:traffic})
 if(gpu&&(time>=nextCull||abs(lastCullYaw-camYaw)>.08||abs(lastCullPitch-orbit.pitch)>.06||lastView!==view)){
  updateVisibility();nextCull=time+.1;lastCullYaw=camYaw;lastCullPitch=orbit.pitch;lastView=view
 }
 city.market?.frame(cells,x,z);city.furniture?.frame(cells)
 if(photo)fleet.draw(cam,traffic,rx,rz,dt)
 if(!orbit.yaw||abs(wrap(camYaw-shadowYaw))>.35)shadowYaw=camYaw
 if(photo)look.aim(x,z,shadowYaw)
 else{sun.target.position.set(x,0,z);sun.position.set(x-45,62,z+28)}
 if(time-lastUI>.125){
 hud();lastUI=time
 if(gpu&&!photo)for(let p of landmarks.children){
 let distance=hypot(p.position.x-x,p.position.z-z)
 p.visible=distance<2950
 if(p.visible)p.material.color.copy(p.userData.tint).lerp(s.fog.color,min(.86,distance/3000))
 }
 }
 
 if(now-fpsAt>=1000){
 fps=Math.round(frameCount*1000/(now-fpsAt));let cpu=Math.round(spent/max(1,frameCount));spent=0;frameCount=0;fpsAt=now
 if(!$('#perf').hidden)$('#perf').textContent=fps+' FPS  ·  '+cpu+' ms JS  ·  '+stats.downloads+' map files  ·  '+frameStats()
 if(photo){if(!fixed&&!document.hidden)look.pace(fps)}
 else if(gpu&&!fixed){
  slow=fps<20&&ratio<=.74?slow+1:0
  fast=fps>48?fast+1:0
  if(slow>=2&&!limited){
   limited=true;r.shadowMap.enabled=false;s.fog.density=.006;Object.assign(budgets,{mid:270,props:116,traffic:14})
   ratio=.62;resize()
  }else if(limited&&fast>=6){
   restoreQuality();ratio=min(initialRatio,.78);resize()
  }else if(!limited&&fast>=6&&ratio<initialRatio){
   ratio=min(initialRatio,ratio+.1);resize();fast=0
  }
 }
 if(!photo&&!fixed&&fps>0&&fps<31&&ratio>(gpu?.74:.51)){ratio=max(gpu?.7:.5,ratio*.78);resize()}
 }
 frameCount++
 if(photo)look.render(view===2?cab:body);else r.render(s,cam)
 for(const m of hidden)m.visible=true
 if(gpu){renderCalls=r.info.render.calls;triangles=r.info.render.triangles}spent+=performance.now()-before
}
// A timer can advance physics between draws. The clock consumes each interval only once.
fpsAt=last=performance.now();simulation.reset(last);started=true
nav.drive({state:()=>photo?[...guide.middle(),yaw,v]:[x,z,yaw,v],pause:()=>{pad.stop();touch.release();paused=true;keys={};audio?.enable(false)},resume})
if(!gpu)$('#view').onclick=e=>{const [L,T,W,H]=miniBox(innerWidth,innerHeight);if(e.clientX>=L&&e.clientX<=L+W&&e.clientY>=T&&e.clientY<=T+H)nav.show()}
setInterval(()=>{if(!paused&&!document.hidden){sync();pad.read()}},1000/60)
loop(last);$('#load').hidden=true
}
