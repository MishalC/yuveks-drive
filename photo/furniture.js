// Street lights, traffic lights, wires, bus stops, signs and stalls for the whole map.
import * as T from 'three'
import * as parts from './furniture-parts.js'
import {createRules} from './furniture-rules.js'
import {createSheet,TOWNS} from './furniture-text.js'
const {HEAD,signalShape}=parts
const {hypot,abs,min,max,round,sqrt,tan,PI}=Math

const FOLD='if(part<pick.x-.5||part>pick.y+.5)transformed=vec3(0.);'
// Each part carries its own colour, roughness, metalness, tint and dirt, so one surface serves all of them.
function surface(wear,lights,picked){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1}),n=v=>v.toFixed(4)
 m.onBeforeCompile=sh=>{
  sh.uniforms.pWear={value:wear}
  sh.vertexShader=`attribute vec4 finish;varying vec4 vFin;varying vec3 vOwn,vAt;${lights?'attribute float lit;varying float vLit;varying vec3 vSide;':''}${picked?'attribute float part;attribute vec2 pick;':''}\n`+sh.vertexShader
   .replace('#include <color_vertex>',`vColor=color;
   #ifdef USE_INSTANCING_COLOR
   vColor=mix(vColor,vColor*instanceColor,finish.z);
   #endif`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   vFin=finish;vOwn=position;vAt=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;${lights?'vLit=lit;vSide=normal;':''}${picked?FOLD:''}`)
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
 m.customProgramCacheKey=()=>'furniture'+(lights?'-lights':picked?'-picked':'');return m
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

// Pictures: flat cards that each show one part of a sheet. Road names have a second sheet, marked by a first number of two or more.
function pictureSurface({map,names}){
 const m=new T.MeshStandardMaterial({map,roughness:.78,metalness:0,alphaTest:.5})
 m.onBeforeCompile=sh=>{
  sh.uniforms.names={value:names};sh.vertexShader='attribute vec4 patch_;varying float vName;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvName=step(1.5,patch_.x);vMapUv=patch_.xy-vec2(2.*vName,0.)+uv*patch_.zw;')
  sh.fragmentShader='uniform sampler2D names;varying float vName;\n'+sh.fragmentShader.replace('#include <map_fragment>','vec4 fixedOnes=texture2D(map,vMapUv),roadName=texture2D(names,vMapUv);diffuseColor*=vName>.5?roadName:fixedOnes;')
 }
 m.customProgramCacheKey=()=>'furniture-pictures';return m
}

// One shape drawn many times. Places are kept relative to a moving centre, so they stay exact far from the middle of the map.
function stock(s,geometry,material,size,shadow){
 const m=new T.InstancedMesh(geometry,material,size);m.count=0;m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=shadow;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);s.add(m);return m
}

// Things that share a draw, and how many of them it can hold.
const GROUPS={poles:[()=>parts.nearPoles(),240],small:[()=>parts.smallThings(),200],transformer:[()=>parts.transformer(),24],clutter:[()=>parts.clutter(),90],coconut:[()=>parts.coconutStall(),16],fruit:[()=>parts.fruitStall(),12],tea:[()=>parts.teaStall(),16]}
// kind: metres it is drawn to, size around its middle
const KINDS={main:[190,6],mainLamp:[190,6],lane:[130,5],laneLamp:[140,5],lamp:[190,6],transformer:[150,6],clutter:[50,6],shelter:[140,4],sign:[80,2],name:[85,2],direction:[150,4],bin:[65,1],post:[80,1],coconut:[85,3],fruit:[85,3],lottery:[90,3],tea:[100,3]}

export function createFurniture(env){
 const {r,s,cam,surf,street,atlas,near}=env,centre={x:0,z:0}
 const floorAt=env.rise // height of the pavement

 // ---- Traffic lights. signal() collects them during the frame and frame() draws the set.
 const SIZE=160,heads=Array.from({length:SIZE},()=>({x:0,z:0,a:0,light:0,near:false})),lamps=surface(surf.wear,true)
 const close=stock(s,signalShape(true),lamps,SIZE,true),distant=stock(s,signalShape(false),lamps,SIZE,false)
 for(const m of [close,distant]){m.lit=new T.InstancedBufferAttribute(new Float32Array(SIZE),1).setUsage(T.DynamicDrawUsage);m.geometry.setAttribute('lit',m.lit)}
 let asked=0,drawn=0,changed=true
 const place=new T.Matrix4()
 function signal(x,z,a,light,road){
  // Nobody comes out of a one-way street against its direction, so no light faces that way.
  if(road.one==='yes'&&abs(a-road.a)>1)return true
  if(asked>=SIZE)return false // no room left: the plain boxes are drawn, never nothing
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
 const solid=surface(surf.wear,false),folding=surface(surf.wear,false,true),shade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 shade.onBeforeCompile=sh=>{sh.vertexShader='attribute float part;attribute vec2 pick;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+FOLD)};shade.customProgramCacheKey=()=>'furniture-shade'
 const tinted=(shape,size,picked,shadow)=>{const m=stock(s,shape,picked?folding:solid,size,shadow);m.size=size;m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(size*3).fill(1),3).setUsage(T.DynamicDrawUsage);if(picked){m.pick=new T.InstancedBufferAttribute(new Float32Array(size*2),2).setUsage(T.DynamicDrawUsage);m.geometry.setAttribute('pick',m.pick);m.customDepthMaterial=shade}return m}
 const groups=Object.fromEntries(Object.entries(GROUPS).map(([name,[shape,size]])=>[name,tinted(shape(),size,name==='poles'||name==='small',true)]))
 // Poles further away than this share one plain shape, without shadows.
 const PLAIN=62,plain=tinted(parts.farPoles(),400,true,false)
 const kinds=Object.entries(KINDS).map(([name,[reach,radius]])=>{const far=parts.FAR.indexOf(name),small=parts.SMALL.indexOf(name);return {name,reach,radius,far:far>=0&&[far,far],pick:far>=0?parts.NEAR[name]:small>=0?[small,small]:null,mesh:groups[far>=0?'poles':small>=0?'small':name]}}),byName=Object.fromEntries(kinds.map(k=>[k.name,k])),shared=[...Object.values(groups),plain]
 const towns=(atlas.starts||[]).filter(q=>TOWNS[q[0]]),sheet=createSheet(r,[...new Set(towns.map(q=>q[0]))]),CARDS=320,cards=stock(s,new T.PlaneGeometry(1,1),pictureSurface(sheet),CARDS,false)
 cards.patch=new T.InstancedBufferAttribute(new Float32Array(CARDS*4),4).setUsage(T.DynamicDrawUsage);cards.geometry.setAttribute('patch_',cards.patch)
 const rules=createRules({near,street,towns,market:env.market}),wireLook=wireSurface(),laid=new Map(),stops=[],stats={cells:0,slowest:0,total:0,longest:0}
 const M=new T.Matrix4(),N=new T.Matrix4(),E=new T.Euler(),V=new T.Vector3(),box=new T.Sphere(),sight=new T.Frustum(),seen=new T.Vector3(1e9,0,0),facing=new T.Vector3(),now=new T.Vector3()
 // Where the picture is taken from. The two-player race puts two eyes in env.eyes: {x,z,sight,fx,fz}. Both halves are drawn from the same lists.
 const own=[{x:0,z:0,sight}],eyes=()=>{if(env.eyes)return env.eyes;own[0].x=cam.position.x;own[0].z=cam.position.z;return own},far=(x,z,list)=>{let d=1e9;for(const e of list)d=min(d,hypot(x-e.x,z-e.z));return d},past=[]
 const AHEAD=110 // names are made from this far away, well before their boards are drawn
 let again=true
 // Every wire is one draw. The set is rebuilt only when a cell comes or goes.
 const LINES=6000,strands=new T.InstancedBufferGeometry(),ends=['from','to','line'].map(k=>{const q=new T.InstancedBufferAttribute(new Float32Array(LINES*3),3);strands.setAttribute(k,q);return q})
 strands.setAttribute('position',new T.BufferAttribute(ribbon.p,3));strands.setIndex(ribbon.q);strands.instanceCount=0
 const net=new T.Mesh(strands,wireLook);net.visible=net.frustumCulled=net.matrixAutoUpdate=false;s.add(net);let strung=false
 function string(){
  let n=0;const [A,B,C]=ends.map(q=>q.array);for(const {wires:w} of laid.values())for(let i=0;i<w.length&&n<LINES;i+=9,n++){const k=n*3;A[k]=w[i]-centre.x;A[k+1]=w[i+1];A[k+2]=w[i+2]-centre.z;B[k]=w[i+3]-centre.x;B[k+1]=w[i+4];B[k+2]=w[i+5]-centre.z;C[k]=w[i+6];C[k+1]=w[i+7];C[k+2]=w[i+8]}
  strands.instanceCount=n;net.visible=n>0;for(const q of ends){q.clearUpdateRanges();q.addUpdateRange(0,n*3);q.needsUpdate=true}strung=true
 }

 // Lays out one cell, a little each frame. It starts again if the loaded cells change half way.
 let job=null
 function begin(h){
  const things=[],boards=[],wires=[],found=[]
  job={h,spent:0,things,boards,wires,found,steps:rules.layout(h,{floorAt,wires,stops:found,
   put(kind,x,y,z,turn,{tall=1,tint}={}){M.makeRotationY(turn).setPosition(x,y,z);if(tall!==1)M.scale(V.set(1,tall,1));things.push({kind:byName[kind],x,y,z,m:M.toArray(),c:tint||[1,1,1]})},
   board(p,y,turn,a,b,c,yaw,w,hh,tile,tilt=0){M.makeRotationY(turn).setPosition(p.x,y,p.z);M.multiply(N.makeTranslation(a,b,c)).multiply(N.makeRotationFromEuler(E.set(tilt,yaw,0,'YXZ'))).multiply(N.makeScale(w,hh,1));const name=tile.startsWith('name:')&&tile.slice(5);boards.push({x:p.x,z:p.z,m:M.toArray(),name,rect:name?null:sheet.rects[tile],reach:name?70:w>1.5?140:85})}})}
 }
 function work(until){
  const began=performance.now();let now=began,done=false
  do{done=job.steps.next().done;now=performance.now()}while(!done&&now-began<until)
  job.spent+=now-began;stats.longest=max(stats.longest,laid.size?now-began:0);if(!done)return false
  const {h,things,boards,wires,found}=job;laid.set(h.cell.key,{cell:h.cell,things,boards,wires});stops.push(...found);stats.cells++;stats.total+=job.spent;stats.slowest=max(stats.slowest,job.spent);job=null;strung=false;again=true;return true
 }

 // Chooses what to draw. Things close by are kept even behind the camera, because their shadows can fall into view.
 function choose(){
  const list=eyes();if(!env.eyes)sight.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  for(const m of shared)m.count=0;cards.count=0;sheet.fresh()
  const visible=(q,y,rad,reach)=>{for(const e of list){const d=hypot(q.x-e.x,q.z-e.z);if(d>reach)continue;if(d<45)return true;box.center.set(q.x,y,q.z);box.radius=rad+6;if(e.sight.intersectsSphere(box))return true}return false}
  const put=(m,q)=>{const i=m.count++,e=m.instanceMatrix.array;e.set(q.m,i*16);e[i*16+12]-=centre.x;e[i*16+14]-=centre.z;return i}
  for(const h of laid.values()){
   if(far((h.cell.i+.5)*160,(h.cell.j+.5)*160,list)>310)continue
   for(const q of h.things){
    const k=q.kind;if(!visible(q,k.radius*.8,k.radius,k.reach))continue
    const away=k.far&&far(q.x,q.z,list)>PLAIN,m=away?plain:k.mesh;if(m.count>=m.size)continue
    const i=put(m,q);m.instanceColor.array.set(q.c,i*3);if(m.pick)m.pick.array.set(away?k.far:k.pick,i*2)
   }
   for(const q of h.boards){
    let rect=q.rect;if(q.name){const d=far(q.x,q.z,list);if(d>AHEAD)continue;rect=sheet.name(q.name,d,d<=q.reach)}
    if(rect&&cards.count<CARDS&&visible(q,2.5,2,q.reach))cards.patch.array.set(rect,put(cards,q)*4)
   }
  }
  const send=(a,n)=>{a.clearUpdateRanges();a.addUpdateRange(0,n);a.needsUpdate=true}
  for(const m of shared){m.visible=m.count>0;if(m.visible){send(m.instanceMatrix,m.count*16);send(m.instanceColor,m.count*3);if(m.pick)send(m.pick,m.count*2)}}
  cards.visible=cards.count>0;if(cards.visible){send(cards.instanceMatrix,cards.count*16);send(cards.patch,cards.count*4)}
  again=false
 }

 // Once a frame, after the camera has moved.
 function frame(cells){
  const {x,z}=cam.position
  if(max(abs(x-centre.x),abs(z-centre.z))>200){centre.x=round(x/64)*64;centre.z=round(z/64)*64;changed=again=true;strung=false;for(const m of [close,distant,cards,net,...shared]){m.position.set(centre.x,0,centre.z);m.updateMatrix();m.matrixWorldNeedsUpdate=true}}
  showSignals();asked=0
  if(rules.survey(cells)){job=null;for(const [k,h] of laid)if(cells.get(k)!==h.cell){laid.delete(k);again=true;strung=false;for(let i=stops.length;i--;)if(stops[i].cell===k)stops.splice(i,1)}}
  // Nearest cell first, half a millisecond a frame. Everything at once when the drive begins, behind the loading screen.
  const first=!laid.size;do{
   if(!job){let best=null,far=1e9;for(const [k,h] of rules.held)if(!laid.has(k)&&rules.ready(h.cell.i,h.cell.j)){const d=hypot((h.cell.i+.5)*160-x,(h.cell.j+.5)*160-z);if(d<far){far=d;best=h}}if(best)begin(best)}
   if(!job||!work(first?1e9:.5))break
  }while(first)
  if(!strung)string()
  wireLook.uniforms.pixel.value=2*tan(cam.fov*PI/360)/r.domElement.height*(env.eyes?2:1)
  cam.updateMatrixWorld();cam.getWorldDirection(now)
  if(env.eyes){if(again||env.eyes.some((e,i)=>!past[i]||hypot(e.x-past[i].x,e.z-past[i].z)>3||e.fx*past[i].fx+e.fz*past[i].fz<.9985)){env.eyes.forEach((e,i)=>past[i]={x:e.x,z:e.z,fx:e.fx,fz:e.fz});choose()}}
  else if(again||hypot(x-seen.x,z-seen.z)>1.5||now.dot(facing)<.9985){seen.copy(cam.position);facing.copy(now);choose()}
  if(sheet.work(first)){again=true;if(first)choose()}
 }
 return {roadside(){return true},signal,frame,stops,stats,laid,heads:{close,distant},all:[net,cards,plain,...Object.values(groups)]}
}
