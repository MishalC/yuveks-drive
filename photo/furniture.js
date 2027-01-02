// Street lights, traffic lights, wires, bus stops, signs and stalls for the whole map.
import * as T from 'three'
import * as parts from './furniture-parts.js'
import {createRules} from './furniture-rules.js'
import {createSheet,TOWNS} from './furniture-text.js'
const {HEAD,signalShape}=parts
const {hypot,abs,min,max,round,sqrt,tan,PI}=Math

// Each part carries its own colour, roughness, metalness, tint and dirt, so one surface serves all of them.
function surface(wear,lights){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1}),n=v=>v.toFixed(4)
 m.onBeforeCompile=sh=>{
  sh.uniforms.pWear={value:wear}
  sh.vertexShader=`attribute vec4 finish;varying vec4 vFin;varying vec3 vOwn,vAt;${lights?'attribute float lit;varying float vLit;varying vec3 vSide;':''}\n`+sh.vertexShader
   .replace('#include <color_vertex>',`vColor=color;
   #ifdef USE_INSTANCING_COLOR
   vColor=mix(vColor,vColor*instanceColor,finish.z);
   #endif`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   vFin=finish;vOwn=position;vAt=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;${lights?'vLit=lit;vSide=normal;':''}`)
  let dirt=`float mud=texture2D(pWear,vec2(vAt.x+vAt.z,vAt.y*.3)*.31).g,run=texture2D(pWear,vec2((vAt.x-vAt.z)*.9,vAt.y*.07)).b;
   diffuseColor.rgb*=mix(vec3(1.),vec3(.5,.47,.42)+.75*mud,vFin.w*.8)*(1.-vFin.w*.45*smoothstep(.5,.75,run))*mix(1.,.62,vFin.w*exp(-max(vOwn.y,0.)*2.4));`
  // Lamps: dots of light behind tinted glass when lit, dark glass when not. The glow falls on the hood, the housing and the back plate.
  if(lights)dirt=`vec3 red=vec3(1.,.022,.012),amber=vec3(1.,.36,.006),green=vec3(.012,1.,.33),tone=vLit<.5?red:vLit<1.5?amber:green;float lamp=vLit<.5?1.25:vLit<1.5?1.1:.75;
   if(vFin.z>.1){
    float id=floor(vFin.z*4.+.5)-1.;vec3 own=id<.5?red:id<1.5?amber:green;vec2 q=vOwn.xy-vec2(0.,${n(HEAD.top)}-id*${n(HEAD.step)});
    vec2 g=q/.0165;g.x+=.5*mod(floor(g.y),2.);float spot=smoothstep(.5,.18,length(fract(g)-.5)),far=smoothstep(.2,.6,fwidth(g.y));spot=mix(spot,.4,far);
    float inner=1.-.5*dot(q,q)/${n(HEAD.radius**2)};
    if(abs(id-vLit)<.5){diffuseColor.rgb=own*.1;glow=own*(.3+spot*.95)*inner*lamp+.02*spot*inner;}else diffuseColor.rgb=own*(.018+.03*spot)+.012;
   }else{vec2 q=vOwn.xy-vec2(0.,${n(HEAD.top)}-floor(vLit+.5)*${n(HEAD.step)});float d=dot(q,q),face=max(0.,dot(normalize(vSide),normalize(vec3(-q,${n(HEAD.front-.07)}-vOwn.z))));glow=tone*face*(1.5*exp(-d/.018)+.16*exp(-d/.1))*smoothstep(-.06,-.1,vOwn.z);}`
  sh.fragmentShader=`varying vec4 vFin;varying vec3 vOwn,vAt;uniform sampler2D pWear;${lights?'varying float vLit;varying vec3 vSide;':''}\n`+sh.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\nvec3 glow=vec3(0.);{'+dirt+'}')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vFin.x,.05,1.);'+(lights?'if(vFin.z>.1)roughnessFactor=.62;':'')).replace('#include <metalnessmap_fragment>','float metalnessFactor=vFin.y;')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+(lights?'if(vFin.z>.1)material.specularColor*=.15;':''))
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=glow;')
 }
 m.customProgramCacheKey=()=>'furniture'+(lights?'-lights':'');return m
}

// Wires: ribbons that turn to face the camera and are never thinner than a pixel. Far wires take on the colour of the sky instead of shimmering.
function wireSurface(){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{pixel:{value:.001},reach:{value:150}},
  vertexShader:`attribute vec3 from,to;attribute vec3 line;uniform float pixel,reach;varying float vThin,vTwist,vUp;
  void main(){
   float t=position.x;vec3 p=mix(from,to,t),d=to-from;p.y-=4.*line.x*t*(1.-t);d.y-=4.*line.x*(1.-2.*t);
   vec3 P=(modelViewMatrix*vec4(p,1.)).xyz,D=(modelViewMatrix*vec4(d,0.)).xyz,S=cross(D,P);S/=max(length(S),1e-5);if(S.y<0.)S=-S;vUp=position.y;
   float away=-P.z,wide=max(line.y,.5*pixel*max(away,.1));vThin=line.y/wide;vTwist=line.z*t*length(to-from);
   if(length((modelViewMatrix*vec4(mix(from,to,.5),1.)).xyz)>reach*(line.y<.008?.72:1.))wide=0.;
   gl_Position=projectionMatrix*vec4(P+S*wide*position.y,1.);
  }`,
  fragmentShader:`varying float vThin,vTwist,vUp;
  void main(){vec3 c=vec3(.0085,.009,.0095)*(1.+2.6*smoothstep(.1,.95,vUp))*(1.+.28*sin(vTwist*52.+vUp*1.6));gl_FragColor=vec4(mix(vec3(.20,.235,.27),c,smoothstep(0.,1.,vThin)),1.);}`})
}
const STEPS=8,ribbon=(()=>{const p=[],q=[];for(let i=0;i<=STEPS;i++)p.push(i/STEPS,-1,0,i/STEPS,1,0);for(let i=0;i<STEPS;i++){const a=i*2;q.push(a,a+1,a+2,a+2,a+1,a+3)}return {p:new Float32Array(p),q}})()

// Pictures: flat cards that each show one part of the sheet.
function pictureSurface(map){
 const m=new T.MeshStandardMaterial({map,roughness:.5,metalness:0,alphaTest:.5})
 m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec4 patch_;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=patch_.xy+uv*patch_.zw;')}
 m.customProgramCacheKey=()=>'furniture-pictures';return m
}

// One shape drawn many times. Places are kept relative to a moving centre, so they stay exact far from the middle of the map.
function stock(s,geometry,material,size,shadow){
 const m=new T.InstancedMesh(geometry,material,size);m.count=0;m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=shadow;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);s.add(m);return m
}

// kind: shape, most at once, metres it is drawn to, size around its middle, casts a shadow
const KINDS={
 main:[()=>parts.mainPole(false),220,190,6],mainLamp:[()=>parts.mainPole(true),180,190,6],lane:[()=>parts.lanePole(false),220,130,5],laneLamp:[()=>parts.lanePole(true),220,140,5],lamp:[()=>parts.lampPost(),160,190,6],
 transformer:[()=>parts.transformer(),24,150,6],clutter:[()=>parts.clutter(),120,62,6],shelter:[()=>parts.shelter(),24,140,4],sign:[()=>parts.signPole(),80,80,2],name:[()=>parts.nameBoard(),80,85,2],direction:[()=>parts.directionBoard(),16,150,4],
 bin:[()=>parts.bin(),32,65,1],post:[()=>parts.postBox(),12,80,1],coconut:[()=>parts.coconutStall(),16,85,3],fruit:[()=>parts.fruitStall(),12,85,3],lottery:[()=>parts.lotteryStall(),16,90,3],tea:[()=>parts.teaStall(),16,100,3]
}

export function createFurniture(env){
 const {r,s,cam,surf,street,atlas,near}=env,centre={x:0,z:0}
 const floorAt=(x,z)=>street?.height(x,z)||0 // height of the pavement: connect raised pavements here

 // ---- Traffic lights. signal() collects them during the frame and frame() draws the set.
 const SIZE=160,heads=Array.from({length:SIZE},()=>({x:0,z:0,a:0,light:0,near:false})),lamps=surface(surf.wear,true)
 const close=stock(s,signalShape(true),lamps,SIZE,true),distant=stock(s,signalShape(false),lamps,SIZE,false)
 for(const m of [close,distant]){m.lit=new T.InstancedBufferAttribute(new Float32Array(SIZE),1).setUsage(T.DynamicDrawUsage);m.geometry.setAttribute('lit',m.lit)}
 let asked=0,drawn=0,changed=true
 const place=new T.Matrix4()
 function signal(x,z,a,light,road){
  // Nobody comes out of a one-way street against its direction, so no light faces that way.
  if(road.one==='yes'&&abs(a-road.a)>1||asked>=SIZE)return true
  const h=heads[asked++];if(h.x!==x||h.z!==z||h.a!==a||h.light!==light){h.x=x;h.z=z;h.a=a;h.light=light;changed=true}
  return true
 }
 function showSignals(){
  const {x,z}=cam.position
  for(let i=0;i<asked;i++){const h=heads[i],d=hypot(h.x-x,h.z-z),near=d<(h.near?66:60);if(near!==h.near){h.near=near;changed=true}}
  if(!changed&&asked===drawn)return
  changed=false;drawn=asked;close.count=distant.count=0
  for(let i=0;i<asked;i++){const h=heads[i],m=h.near?close:distant,k=m.count++;place.makeRotationY(h.a).setPosition(h.x-centre.x,floorAt(h.x,h.z),h.z-centre.z);m.setMatrixAt(k,place);m.lit.array[k]=h.light}
  for(const m of [close,distant]){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.lit.needsUpdate=true}
 }

 // ---- Everything that stands still. Each cell is laid out once, and the nearest things are drawn from a shared stock.
 const solid=surface(surf.wear,false),kinds=Object.entries(KINDS).map(([name,[shape,size,reach,radius]])=>({name,size,reach,radius,mesh:stock(s,shape(),solid,size,true)})),byName=Object.fromEntries(kinds.map(k=>[k.name,k]))
 for(const k of kinds)k.mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(k.size*3).fill(1),3).setUsage(T.DynamicDrawUsage)
 const towns=(atlas.starts||[]).filter(q=>TOWNS[q[0]]),sheet=createSheet(r,[...new Set(towns.map(q=>q[0]))]),CARDS=320,cards=stock(s,new T.PlaneGeometry(1,1),pictureSurface(sheet.map),CARDS,false)
 cards.patch=new T.InstancedBufferAttribute(new Float32Array(CARDS*4),4).setUsage(T.DynamicDrawUsage);cards.geometry.setAttribute('patch_',cards.patch)
 const rules=createRules({near,street,towns}),wireLook=wireSurface(),laid=new Map(),stops=[],stats={cells:0,slowest:0,total:0}
 const M=new T.Matrix4(),N=new T.Matrix4(),E=new T.Euler(),V=new T.Vector3(),box=new T.Sphere(),sight=new T.Frustum(),seen=new T.Vector3(1e9,0,0),facing=new T.Vector3(),now=new T.Vector3()
 let tick=0,again=true
 // A hidden sample, so the wire surface is prepared behind the loading screen with the rest.
 {const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(ribbon.p,3));g.setIndex(ribbon.q);for(const k of ['from','to','line'])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(3),3));g.instanceCount=1;const m=new T.Mesh(g,wireLook);m.visible=m.frustumCulled=false;s.add(m)}

 function lay(h){
  const began=performance.now(),things=[],boards=[],wires=[],X=h.cell.i*160,Z=h.cell.j*160
  rules.layout(h,{floorAt,wires,stops,
   put(kind,x,y,z,turn,{tall=1,tint}={}){M.makeRotationY(turn).setPosition(x,y,z);if(tall!==1)M.scale(V.set(1,tall,1));things.push({kind:byName[kind],x,y,z,m:M.toArray(),c:tint||[1,1,1]})},
   board(p,y,turn,a,b,c,yaw,w,hh,tile,tilt=0){M.makeRotationY(turn).setPosition(p.x,y,p.z);M.multiply(N.makeTranslation(a,b,c)).multiply(N.makeRotationFromEuler(E.set(tilt,yaw,0,'YXZ'))).multiply(N.makeScale(w,hh,1));const name=tile.startsWith('name:')&&tile.slice(5);boards.push({x:p.x,z:p.z,m:M.toArray(),name,rect:name?null:sheet.rects[tile],reach:name?70:w>1.5?140:85})}})
  let mesh=null
  if(wires.length){
   const n=wires.length/9,A=new Float32Array(n*3),B=new Float32Array(n*3),L=new Float32Array(n*3),g=new T.InstancedBufferGeometry();let lo=1e9,hi=-1e9,li=1e9,hj=-1e9
   for(let i=0;i<n;i++){const w=i*9;A.set([wires[w]-X,wires[w+1],wires[w+2]-Z],i*3);B.set([wires[w+3]-X,wires[w+4],wires[w+5]-Z],i*3);L.set([wires[w+6],wires[w+7],wires[w+8]],i*3);for(const q of [0,3]){lo=min(lo,wires[w+q]-X);hi=max(hi,wires[w+q]-X);li=min(li,wires[w+q+2]-Z);hj=max(hj,wires[w+q+2]-Z)}}
   g.setAttribute('position',new T.BufferAttribute(ribbon.p,3));g.setIndex(ribbon.q);g.setAttribute('from',new T.InstancedBufferAttribute(A,3));g.setAttribute('to',new T.InstancedBufferAttribute(B,3));g.setAttribute('line',new T.InstancedBufferAttribute(L,3));g.instanceCount=n
   g.boundingSphere=new T.Sphere(new T.Vector3((lo+hi)/2,5,(li+hj)/2),hypot(hi-lo,hj-li,10)/2+1)
   mesh=new T.Mesh(g,wireLook);mesh.custom=true;mesh.position.set(X,0,Z);h.cell.root.add(mesh)
  }
  laid.set(h.cell.key,{cell:h.cell,things,boards,mesh});const took=performance.now()-began;stats.cells++;stats.total+=took;stats.slowest=max(stats.slowest,took);again=true
 }

 // Chooses what to draw. Things close by are kept even behind the camera, because their shadows can fall into view.
 function choose(){
  const {x,z}=cam.position;sight.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  for(const k of kinds)k.mesh.count=0;cards.count=0;let waiting=false
  const visible=(q,y,rad,reach)=>{const d=hypot(q.x-x,q.z-z);if(d>reach)return false;if(d<45)return true;box.center.set(q.x,y,q.z);box.radius=rad+6;return sight.intersectsSphere(box)}
  const put=(m,q)=>{const i=m.count++,e=m.instanceMatrix.array;e.set(q.m,i*16);e[i*16+12]-=centre.x;e[i*16+14]-=centre.z;return i}
  for(const h of laid.values()){
   const X=(h.cell.i+.5)*160-x,Z=(h.cell.j+.5)*160-z;if(hypot(X,Z)>310)continue
   for(const q of h.things){const k=q.kind,m=k.mesh;if(m.count<k.size&&visible(q,k.radius*.8,k.radius,k.reach))m.instanceColor.array.set(q.c,put(m,q)*3)}
   for(const q of h.boards){if(cards.count>=CARDS||!visible(q,2.5,2,q.reach))continue;const rect=q.name?sheet.name(q.name,tick):q.rect;if(!rect){waiting=true;continue}cards.patch.array.set(rect,put(cards,q)*4)}
  }
  const send=(a,n)=>{a.clearUpdateRanges();a.addUpdateRange(0,n);a.needsUpdate=true}
  for(const {mesh:m} of kinds){m.visible=m.count>0;if(m.visible){send(m.instanceMatrix,m.count*16);send(m.instanceColor,m.count*3)}}
  cards.visible=cards.count>0;if(cards.visible){send(cards.instanceMatrix,cards.count*16);send(cards.patch,cards.count*4)}
  again=waiting
 }

 // Once a frame, after the camera has moved.
 function frame(cells){
  const {x,z}=cam.position;tick++
  if(max(abs(x-centre.x),abs(z-centre.z))>200){centre.x=round(x/64)*64;centre.z=round(z/64)*64;changed=again=true;for(const m of [close,distant,cards,...kinds.map(k=>k.mesh)]){m.position.set(centre.x,0,centre.z);m.updateMatrix();m.matrixWorldNeedsUpdate=true}}
  showSignals();asked=0
  if(rules.survey(cells)){for(const [k,h] of laid)if(cells.get(k)!==h.cell){laid.delete(k);again=true;for(let i=stops.length;i--;)if(stops[i].cell===k)stops.splice(i,1)}}
  // One new cell per frame, nearest first. All of them at once when the drive begins.
  for(let n=laid.size?1:25;n--;){let best=null,far=1e9;for(const [k,h] of rules.held)if(!laid.has(k)&&rules.ready(h.cell.i,h.cell.j)){const d=hypot((h.cell.i+.5)*160-x,(h.cell.j+.5)*160-z);if(d<far){far=d;best=h}}
   if(!best)break;lay(best)}
  wireLook.uniforms.pixel.value=2*tan(cam.fov*PI/360)/r.domElement.height
  cam.updateMatrixWorld();cam.getWorldDirection(now)
  if(again||hypot(x-seen.x,z-seen.z)>1.5||now.dot(facing)<.9985){seen.copy(cam.position);facing.copy(now);choose()}
 }
 return {roadside(){return true},signal,frame,stops,stats,laid,heads:{close,distant}}
}
