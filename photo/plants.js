// Trees, palms and planting for the whole map. The shapes are in plant-shapes.js, the leaves in leaf-sheet.js.
// Everything is placed from the map and from its own position, so a place looks the same whichever way you reach it.
import * as T from 'three'
import {drawSheet,SIZE} from './leaf-sheet.js'
import {createShapes} from './plant-shapes.js'
import {sunDirection,SUN} from './look.js'
const {hypot,sin,cos,abs,min,max,floor,round,sqrt,PI}=Math

// main.js still asks for shared tree shapes. They now live in createPlants.
export const createTrees=()=>({})

const vertex=`
attribute vec3 axis,tint;attribute vec4 data;
uniform mat4 directionalShadowMatrix[1];uniform float clock,give;uniform vec4 band;
varying vec2 vAt,vFade;varying vec3 vN,vX,vC,vP,vS;varying vec2 vD;
void main(){
 vec3 foot=instanceMatrix[3].xyz,p=(instanceMatrix*vec4(position,1.)).xyz;mat3 turn=mat3(instanceMatrix);
 float away=distance(foot.xz,cameraPosition.xz);
 vFade=vec2(band.x>0.?smoothstep(band.x*.9,band.x*1.06,away):1.,smoothstep(band.y*.9,band.y*1.06,away));
 // A light sea breeze. Close plants only, a few centimetres, so the smoothing between frames has nothing to smear.
 if(band.x==0.){float k=data.y*give,w=clock*1.1+foot.x*.05+foot.z*.07+p.x*.22+p.z*.19;
  p+=vec3(.9,-.12,.35)*k*(sin(w)+.45*sin(w*2.3+1.7))+vec3(.2,.5,.2)*k*.3*sin(clock*3.7+p.x*2.9+p.z*2.3+p.y*1.7);}
 vN=normalize(turn*normal);vX=normalize(turn*axis);vAt=uv;vC=tint*tint*mix(vec3(1.),instanceColor,data.z);vD=data.xw;vP=p-cameraPosition;
 vS=(directionalShadowMatrix[0]*vec4(p+vN*.05,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragment=glow=>`
#include <packing>
uniform sampler2D leaves,barkC,barkN,directionalShadowMap[1];uniform vec2 shadowTexel;uniform float clock;
varying vec2 vAt,vFade;varying vec3 vN,vX,vC,vP,vS;varying vec2 vD;
${glow}
float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 float n=noise(gl_FragCoord.xy+floor(mod(clock*60.,64.))*5.588238);
 if(n>=vFade.x||n<vFade.y)discard;
 vec2 gx=dFdx(vAt),gy=dFdy(vAt);vec3 N=normalize(vN),X=normalize(vX),c=vC,V=normalize(vP);float ao=vD.x,leaf=1.-step(.5,vD.y);
 if(leaf>.5){
  vec4 t=textureGrad(leaves,vAt,gx*.6,gy*.6);if(t.a<.5)discard;
  vec2 k=t.gb*2.-1.;N=normalize(N+(X*k.x+cross(N,X)*k.y)*.85);
  c*=mix(vec3(.9,.97,1.),vec3(1.12,1.04,.86),t.r)*(t.r*t.r*2.6+.35);
 }else{
  vec2 k=textureGrad(barkN,vAt,gx,gy).xy*2.-1.;N=normalize(N+(X*k.x+cross(N,X)*k.y)*.9);c*=textureGrad(barkC,vAt,gx,gy).rgb/vec3(.354,.299,.24);
 }
 const vec3 S=vec3(${sunDirection.toArray().map(v=>v.toFixed(5)).join()}),SUN=vec3(${SUN.map(v=>v.toFixed(2)).join()});
 // Sun, with the crown's own shadow. Beyond the shadowed area the depth inside the crown stands in for it.
 float lit=smoothstep(.3,.95,ao);vec2 rim=abs(vS.xy-.5)*2.;float edge=smoothstep(.82,1.,max(rim.x,rim.y));
 if(edge<1.){float a=n*6.2831853;vec2 o=vec2(cos(a),sin(a))*shadowTexel*1.2;float s=.5*(step(vS.z,unpackRGBAToDepth(texture2DLodEXT(directionalShadowMap[0],vS.xy+o,0.)))+step(vS.z,unpackRGBAToDepth(texture2DLodEXT(directionalShadowMap[0],vS.xy-o,0.))));lit=mix(s,lit,edge);}
 float nl=dot(N,S),front=-dot(V,N),seen=mix(1.,smoothstep(-.3,.25,front),leaf),same=max(nl,0.)*seen+max(-nl,0.)*(1.-seen),through=max(nl,0.)*(1.-seen)+max(-nl,0.)*seen;
 vec3 M=N*(seen*2.-1.),sky=skyGlow(mix(M,N,.3))*ao,glowing=c*vec3(1.25,1.3,.45);
 // Light through the leaf is strongest when you look towards the sun.
 vec3 light=c*(SUN*lit*same+sky)+leaf*glowing*(SUN*lit*(through*.75+.22)*(.35+1.1*pow(max(dot(V,S),0.),3.))+.3*sky);
 vec3 H=normalize(S-V);float shine=pow(max(abs(dot(N,H)),0.),28.)*.55*lit;
 float rimlight=pow(1.-min(1.,abs(front)),4.);light+=leaf*(SUN*shine*.12+skyGlow(reflect(V,M))*rimlight*.2*ao);
 gl_FragColor=vec4(light*.31830989,1.);
}`
const shade={vertex:`attribute vec4 data;varying vec2 vAt;varying float vW;void main(){vAt=uv;vW=data.w;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragment:`#include <packing>
uniform sampler2D leaves;varying vec2 vAt;varying float vW;void main(){if(vW<.5&&texture2D(leaves,vAt).a<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`}

// Chance from a position. The same spot always gives the same numbers.
function dice(x,z,salt=0){
 let h=Math.imul(round(x*8),374761393)^Math.imul(round(z*8),668265263)^Math.imul(salt+1,974634777)
 return ()=>{h=Math.imul(h^h>>>15,2246822519)+0x6d2b79f5|0;let v=Math.imul(h^h>>>13,3266489917);return ((v^v>>>16)>>>0)/4294967296}
}
const choose=(list,v)=>{let sum=0;for(const k in list)sum+=list[k];v*=sum;for(const k in list)if((v-=list[k])<0)return k;return null}
// The coast north of the mapped shoreline, as [north to south, sea edge].
const COAST=[[-30000,2000],[-27000,1900],[-26000,-1400],[-24000,-750],[-20000,0],[-18000,600],[-14000,1350],[-12000,1750],[-10000,1800],[-8500,1100],[-7000,300],[-6000,-1150],[-5000,-1600],[-4000,-1180],[-3200,-620]]
const BLOOM=[[.62,.03,.28],[.66,.05,.16],[.78,.2,.03],[.72,.68,.56],[.4,.045,.4],[.62,.03,.28]]
const GIVE={mango:.035,almond:.04,rain:.05,coconut:.09,areca:.06,banana:.05,frangipani:.02,hedge:.008,climber:.02,weeds:.02}
// What grows where. Each number is a weight.
const STREET={leafy:{rain:6,mango:2.5,almond:1.5},coast:{coconut:7,almond:2.5,frangipani:.5},market:{almond:2,coconut:.6,nothing:8},city:{almond:3.5,mango:3,rain:.8,coconut:1.2,nothing:2},suburb:{mango:3,coconut:2.6,almond:2.2,areca:.8,nothing:2.2}}
const GARDEN={leafy:{mango:3,frangipani:2,areca:2,climber:1.6,coconut:1,almond:1.5},coast:{coconut:5,frangipani:1.2,climber:1,areca:1,banana:.5},market:{areca:1,nothing:20},city:{mango:2,areca:1.6,climber:1,frangipani:1,coconut:1.5,nothing:3},suburb:{coconut:3,mango:2.4,banana:2,areca:1.8,frangipani:1,climber:1.1,almond:1}}
const OPEN={leafy:{rain:3,mango:3,almond:2},coast:{coconut:1},market:{nothing:1},city:{mango:2,almond:2,coconut:1},suburb:{coconut:3,mango:2,almond:1.4,banana:.6}}
// Metres each kind keeps from a road edge and from a wall.
const ROOM={mango:[2.2,2.9],almond:[2.2,3],rain:[2.6,6],coconut:[1.8,1.2],areca:[1.6,.8],banana:[2.4,1.5],frangipani:[2.2,1.6],climber:[2,.7]}

export function createPlants({s,cam,surf,street,near,shore}){
 const shapes=createShapes(),levels=drawSheet(),leaves=new T.DataTexture(levels[0].data,SIZE,SIZE)
 leaves.mipmaps=levels;leaves.generateMipmaps=false;leaves.minFilter=T.LinearMipmapLinearFilter;leaves.magFilter=T.LinearFilter;leaves.needsUpdate=true
 // Borrow the bark pictures and the sky light already in use.
 const borrowed={uniforms:{},vertexShader:'',fragmentShader:''};surf.bark.onBeforeCompile(borrowed);const {pCol:barkC,pNor:barkN}=borrowed.uniforms
 const glow=T.ShaderChunk.envmap_physical_pars_fragment.match(/vec3 skyGlow\(vec3 n\)\{.*?\}/s)?.[0]||'vec3 skyGlow(vec3 n){return mix(vec3(.35,.3,.22),vec3(1.1,1.2,1.4),n.y*.5+.5);}'
 const flat=fragment(glow),material=(from,to,give)=>new T.ShaderMaterial({lights:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:flat,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),leaves:{value:leaves},barkC,barkN,clock:surf.clock,give:{value:give},band:{value:new T.Vector4(from,to)},shadowTexel:{value:new T.Vector2(1/2048,1/2048)}}})
 const cast=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:shade.vertex,fragmentShader:shade.fragment,uniforms:{leaves:{value:leaves}}}),hidden=new T.MeshBasicMaterial({side:T.DoubleSide})
 const ROOMFOR=640
 function bed(name,g,m,only){
  const o=new T.InstancedMesh(g,m,ROOMFOR);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(ROOMFOR*3).fill(1),3);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.instanceColor.setUsage(T.DynamicDrawUsage)
  o.name=name;o.count=0;o.visible=false;o.frustumCulled=false;o.matrixAutoUpdate=false;o.boundingSphere=new T.Sphere();o.receiveShadow=!only;o.castShadow=!!only;if(only){o.customDepthMaterial=cast;o.layers.set(1)}else o.renderOrder=-1
  s.add(o);return {o,now:[],was:[]}
 }
 const kinds=Object.fromEntries(Object.entries(shapes).map(([name,k])=>{const give=GIVE[name]||0;return [name,{...k,name,past:(k.ends.at(-1)*1.06)**2,beds:k.levels.map((g,i)=>bed(name+i,g,material(i?k.ends[i-1]:0,k.ends[i],give))),shade:k.shade===false?null:bed(name+' shadow',k.levels[min(1,k.levels.length-1)],hidden,true)}]}))

 // Everything growing in one map cell, with the walls, water and rails that nothing may stand on.
 const plots=new Set();let plot=null,loose=[]
 const coast=z=>{if(z>=-3200)return shore(z);let i=1;while(i<COAST.length-1&&COAST[i][0]<z)i++;const [a,b]=COAST[i-1],[c,d]=COAST[i];return b+(d-b)*min(1,max(0,(z-a)/(c-a)))}
 function zone(x,z){
  if(hypot(x+250,z+4900)<1150)return 'market'
  if(hypot(x-1450,z+1750)<1350)return 'leafy'
  if(x-coast(z)<420)return 'coast'
  return x>3600||z>3800||z<-6500?'suburb':'city'
 }
 function open(cell){
  if(plot?.cell===cell)return plot
  plot={cell,root:cell.root,x:(cell.i+.5)*160,z:(cell.j+.5)*160,plants:[],walls:new Map(),rails:[],spots:[],kept:[]};plots.add(plot)
  for(const q of cell.items){
   if(q.k==='t')plot.rails.push(q)
   if(q.k!=='b'&&q.k!=='w'||q.p.length<3)continue
   let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z] of q.p){x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z)}
   if(x1-x0>700||z1-z0>700)continue
   const w={p:q.p,x0:x0-5,x1:x1+5,z0:z0-5,z1:z1+5}
   for(let i=floor(w.x0/16);i<=floor(w.x1/16);i++)for(let j=floor(w.z0/16);j<=floor(w.z1/16);j++){const k=i*65536+j;plot.walls.has(k)?plot.walls.get(k).push(w):plot.walls.set(k,[w])}
  }
  return plot
 }
 function walled(x,z,gap){
  const k=floor(x/16)*65536+floor(z/16)
  for(const g of plots){const list=g.walls.get(k);if(list)for(const {p,x0,x1,z0,z1} of list){
   if(x<x0||x>x1||z<z0||z>z1)continue;let inside=false,best=1e9
   for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;const u=c-a,v=d-b,t=min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),e=(x-a-u*t)**2+(z-b-v*t)**2;if(e<best)best=e}
   if(inside||best<gap*gap)return true}}
  return false
 }
 function railed(x,z){for(const g of plots)if(abs(g.x-x)<260&&abs(g.z-z)<260)for(const t of g.rails){const f=min(t.d,max(0,(x-t.x)*sin(t.a)+(z-t.z)*cos(t.a)));if(hypot(x-t.x-sin(t.a)*f,z-t.z-cos(t.a)*f)<3)return true}return false}
 // Nothing stands on a road, in a wall, in water, on rails or in another plant.
 const free=(x,z,road,wall,own=0)=>x>coast(z)+5&&!street?.covers(x,z)&&near(x,z).best>=road&&!walled(x,z,wall)&&!plot.spots.some(q=>hypot(q[0]-x,q[1]-z)<q[2]+own)&&!railed(x,z)

 function put(name,x,y,z,size,{yaw=0,tall=1,lean=[0,0],color=[1,1,1],road=1,wall=0,wide=size,on=null}={}){
  const c=cos(yaw),n=sin(yaw),o={k:kinds[name],x,y,z,size:max(size,wide),m:[wide*c,0,-wide*n,0,lean[0],size*tall,lean[1],0,wide*n,0,wide*c,0,x,y,z,1],color,road,wall,on,sure:false}
  ;(plot?plot.plants:loose).push(o);return o
 }
 const shadeOf=(r,k=.16)=>{const v=1-k+2*k*r(),y=(r()-.4)*k;return [v*(1+y),v,v*(1-y)]}
 // Each of these plants one thing. k is its size beside an ordinary one.
 const grow={
  coconut(x,z,r,k=1,rule){
   const h=(6.6+r()*4.6)*k,a=r()*6.3,w=.92+r()*.35,slope=[(r()-.35)*1.5,(r()-.5)*1.1],top=[x+w*.5*cos(a)+slope[0],z-w*.5*sin(a)+slope[1]]
   const on=put('coconutTrunk',x,-.12,z,w,{yaw:a,tall:h/w,lean:slope,color:shadeOf(r),...rule});on.size=h*.5
   put('coconut',top[0],h-.2,top[1],(.86+r()*.3),{yaw:r()*6.3,lean:[slope[0]/h*.6,slope[1]/h*.6],color:shadeOf(r),on})
  },
  areca(x,z,r,k=1,rule){const h=(4.6+r()*4.2)*k,a=r()*6.3,slope=[(r()-.5)*.6,(r()-.5)*.6];const on=put('arecaTrunk',x,-.1,z,1,{yaw:a,tall:h,lean:slope,color:shadeOf(r),...rule});on.size=h*.5;put('areca',x+.12*cos(a)+slope[0],h+.72,z-.12*sin(a)+slope[1],.85+r()*.35,{yaw:r()*6.3,color:shadeOf(r),on})},
  simple:(name,low,more)=>(x,z,r,k=1,rule)=>{const size=(low+r()*more)*k;put(name,x,-.05,z,size,{yaw:r()*6.3,wide:size*(.9+r()*.25),lean:[(r()-.5)*size*.14,(r()-.5)*size*.14],color:shadeOf(r),...rule})},
  climber(x,z,r,k=1,rule){const size=(.7+r()*.45)*k;put('climber',x,-.05,z,size,{yaw:r()*6.3,wide:size*(.9+r()*.5),color:BLOOM[floor(r()*BLOOM.length)],...rule})}
 }
 Object.assign(grow,{mango:grow.simple('mango',.95,.6),almond:grow.simple('almond',.9,.5),rain:grow.simple('rain',.78,.34),banana:grow.simple('banana',.85,.4),frangipani:grow.simple('frangipani',.85,.45)})
 // Plants one thing if there is room. Bananas and areca palms like company.
 function sow(name,x,z,r,k=1,more=0){
  if(!name||name==='nothing')return false
  const [road,wall]=ROOM[name],w=wall*k;if(!free(x,z,road+more,w,{rain:5.5,mango:2.2,almond:2.2}[name]||.8))return false
  grow[name](x,z,r,k,{road:min(road,road+more)-.3,wall:w*.6});plot.spots.push([x,z,{rain:5,mango:1.8,almond:1.8}[name]||.7])
  if(name==='areca')for(let i=0,n=floor(r()*3.4);i<n;i++){const a=r()*6.3,X=x+cos(a)*(.9+r()),Z=z+sin(a)*(.9+r());if(free(X,Z,road,wall))grow.areca(X,Z,r,k*(.65+r()*.4),{road:road-.3,wall:.4})}
  return true
 }

 function roadside(x,z,q,cell){
  open(cell);const r=dice(x,z),{a,w,n,d}=q,side=(x-q.x)*cos(a)-(z-q.z)*sin(a)>0?1:-1,here=zone(x,z),ax=sin(a),az=cos(a),ox=side*cos(a),oz=-side*sin(a)
  // Keep clear of the lamp, and of whatever stands behind it, across the road.
  if(w>=9){const k=2*(w/2+2.1)+1.6;plot.spots.push([x-ox*k,z-oz*k,5])}
  const sea=n==='Marine Drive'||n.includes('Galle Face'),along=(r()-.5)*(sea?5:11),name=sea?'coconut':choose(STREET[here],r()),out=name==='rain'?.9+r()*1.3:r()*(sea?.5:1.1)
  const X=x+ax*along+ox*out,Z=z+az*along+oz*out;if(sow(name,X,Z,r,1,-.7)&&r()<.6)tuft(X+.3*ox,Z+.3*oz,r()*6.3)
  // A leafy street has trees on both sides.
  if(here==='leafy'&&w>=6){const t=(r()-.5)*5+11,k=w+4.2+1+r()*1.6;sow(choose(STREET.leafy,r()),x+ax*t-ox*k,z+az*t-oz*k,r,1,-.4)}
  return true
 }
 const tuft=(x,z,yaw,k=1)=>put('weeds',x,-.06,z,.8+k*.4,{yaw,road:.2,wall:-9,color:[.9+.2*abs(sin(x*3)),1,.9]})

 function build(cell){
  open(cell);const r=dice(cell.i*3.7,cell.j*5.3,7),here=zone(plot.x,plot.z),houses=cell.items.filter(q=>q.k==='b'&&q.p.length>2&&!street?.ownsHouse(q)),roads=cell.items.filter(q=>q.k==='r'&&q.d>6)
  const most=plot.plants.length+120
  for(const g of cell.items)if(g.k==='g')park(g)
  for(const q of houses){
   if(plot.plants.length>most)break
   let cx=0,cz=0,far=0;for(const [x,z] of q.p){cx+=x/q.p.length;cz+=z/q.p.length}for(const [x,z] of q.p)far=max(far,hypot(x-cx,z-cz))
   const r=dice(cx,cz,3),area=zone(cx,cz);if(far>45||area==='market'&&r()<.8)continue
   frontage(q,cx,cz,area,roads,r)
   for(let i=0,n={leafy:4,suburb:4,coast:2,city:2,market:1}[area];i<n;i++){const a=r()*6.3,k=far*(.75+.3*r())+1.2+r()*4.5;sow(choose(GARDEN[area],r()),cx+k*cos(a),cz+k*sin(a),r,.72+r()*.5,.4)}
  }
  // Trees standing further back, and on the open land between houses.
  for(const q of roads){
   const r=dice(q.x,q.z,5);if(q.d<14||plot.plants.length>most+40||r()<.35)continue
   const area=zone(q.x,q.z),side=r()<.5?-1:1,off=side*(q.w/2+(area==='leafy'?9:7)+r()*22),t=r()*q.d,X=q.x+sin(q.a)*t+cos(q.a)*off,Z=q.z+cos(q.a)*t-sin(q.a)*off,name=choose(OPEN[area],r())
   for(let i=0,n=name==='coconut'?1+floor(r()*3.5):1;i<n;i++)sow(name,X+(i?(r()-.5)*11:0),Z+(i?(r()-.5)*11:0),r,name==='rain'?.9:1.05,1.5)
  }
  for(let i=0,n={leafy:7,suburb:9,city:4,coast:3,market:0}[here];i<n;i++)sow(choose(OPEN[here],r()),cell.i*160+r()*160,cell.j*160+r()*160,r,1.1,3)
  plot.plants.push(...loose);loose=[];for(const o of plot.plants)plot.far=max(plot.far||0,hypot(o.x-plot.x,o.z-plot.z))
  plot.spots=[];plot=null
 }
 // Hedge, climbers or nothing between a house and its road, and weeds at the foot of the front wall.
 function frontage(q,cx,cz,area,roads,r){
  let best=1e9,t;for(const u of roads){const f=min(u.d,max(0,(cx-u.x)*sin(u.a)+(cz-u.z)*cos(u.a))),d=hypot(cx-u.x-sin(u.a)*f,cz-u.z-cos(u.a)*f)-u.w/2;if(d<best){best=d;t=u}}
  if(!t||best>34)return
  const ax=sin(t.a),az=cos(t.a),side=(cx-t.x)*az-(cz-t.z)*ax>0?1:-1,nx=side*az,nz=-side*ax;let s0=1e9,s1=-1e9,gap=1e9
  for(const [x,z] of q.p){const s=(x-t.x)*ax+(z-t.z)*az;s0=min(s0,s);s1=max(s1,s);gap=min(gap,(x-t.x)*nx+(z-t.z)*nz-t.w/2)}
  if(gap>3.9&&gap<22&&area!=='market'){
   const v=r(),want={leafy:[.45,.65],suburb:[.3,.5],coast:[.12,.3],city:[.1,.2]}[area],o=t.w/2+2.8,gate=s0+(s1-s0)*(.25+.5*r());s0=max(0,s0-1.5);s1=min(t.d,s1+1.5)
   if(v<want[0])for(let s=s0+1;s<=s1-.9;s+=1.95){if(abs(s-gate)<2.3)continue;const x=t.x+ax*s+nx*o,z=t.z+az*s+nz*o;if(free(x,z,2,.5,.2)&&near(x-ax,z-az).best>1.9&&near(x+ax,z+az).best>1.9)put('hedge',x,-.06,z,.92+.1*r(),{yaw:t.a+(r()<.5?PI/2:-PI/2),color:shadeOf(r,.1),road:1.6,wall:.2})}
   else if(v<want[1])for(let i=0;i<2;i++){const s=s0+(s1-s0)*r(),x=t.x+ax*s+nx*(o+.3),z=t.z+az*s+nz*(o+.3);if(free(x,z,2.1,.6,.9)){grow.climber(x,z,r,1,{road:1.7,wall:.3});plot.spots.push([x,z,1])}}
  }
  if(best>24)return
  let turn=0;for(let i=0,p=q.p;i<p.length;i++){const [a,b]=p[i],[c,d]=p[(i+1)%p.length];turn+=a*d-c*b}
  for(let i=0,p=q.p,n=0;i<p.length&&n<9;i++){
   const [a,b]=p[i],[c,d]=p[(i+1)%p.length],l=hypot(c-a,d-b);if(l<2)continue;const ux=(c-a)/l,uz=(d-b)/l,k=turn>0?1:-1,ox=uz*k,oz=-ux*k;if(ox*nx+oz*nz>-.3)continue
   for(let s=.8;s<l-.6&&n<9;s+=1.5+r()*1.6){if(r()<.45)continue;const x=a+ux*s+ox*.06,z=b+uz*s+oz*.06;if(near(x+ox*.3,z+oz*.3).best>.5){n++;tuft(x,z,Math.atan2(ox,oz),r())}}
  }
 }
 // Shade trees scattered through a park, thinning with its size so a large one stays affordable.
 function park({p}){
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,size=0;p.forEach(([x,z],i)=>{const [c,d]=p[(i+1)%p.length];size+=x*d-c*z;x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z)})
  size=abs(size/2);if(size<250)return;x0=max(x0,plot.x-300);x1=min(x1,plot.x+300);z0=max(z0,plot.z-300);z1=min(z1,plot.z+300)
  const r=dice(p[0][0],p[0][1],9),here=zone(p[0][0],p[0][1]),list=here==='coast'?{coconut:3,almond:1}:{rain:size>3000?3:.5,mango:3,almond:2.4,frangipani:1,coconut:1};let left=min(64,size/210)
  for(let i=0;i<left*3&&left>0;i++){const x=x0+r()*(x1-x0),z=z0+r()*(z1-z0);let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])inside=!inside;if(inside&&sow(choose(list,r()),x,z,r,1+r()*.3,.5))left--}
 }

 // A palm's crown goes with its trunk.
 const check=o=>{if(!o.sure){o.sure=true;o.gone=o.on?check(o.on):o.road>-9&&(near(o.x,o.z).best<o.road||o.wall>-9&&walled(o.x,o.z,o.wall))}return o.gone}
 // Chooses what to draw and how finely. Called about ten times a second.
 const ball=new T.Sphere()
 function update(view){
  const X=cam.position.x,Z=cam.position.z
  for(const k of Object.values(kinds)){for(const b of k.beds)b.now.length=0;if(k.shade)k.shade.now.length=0}
  for(const g of plots){
   if(!g.root.parent&&g!==plot&&g.done){plots.delete(g);continue}g.done=!!g.root.parent
   if(hypot(g.x-X,g.z-Z)>(g.far||0)+330)continue
   for(const o of g.plants){
    const k=o.k,a=o.x-X,b=o.z-Z;if(a*a+b*b>k.past)continue;const d=sqrt(a*a+b*b)
    // By now every road and wall around it has arrived, so look once more before it comes close.
    if(!o.sure&&d<170)check(o)
    if(o.gone)continue
    if(k.shade&&d<104)k.shade.now.push(o)
    ball.center.set(o.x,o.y+k.tall*o.size,o.z);ball.radius=k.wide*o.size+1+d*.05;if(!view.intersectsSphere(ball))continue
    o.d=d;for(let i=0;i<k.ends.length;i++)if((i===0||d>k.ends[i-1]*.9-3)&&d<k.ends[i]*1.06+3)k.beds[i].now.push(o)
   }
  }
  for(const k of Object.values(kinds))for(const b of k.shade?[...k.beds,k.shade]:k.beds){
   const {o,now,was}=b;if(b!==k.shade)now.sort((p,q)=>p.d-q.d);const n=min(now.length,ROOMFOR);o.visible=n>0;o.count=n
   let same=was.length===n;for(let i=0;same&&i<n;i++)same=was[i]===now[i];if(same)continue
   const m=o.instanceMatrix,c=o.instanceColor;was.length=n;for(let i=0;i<n;i++){was[i]=now[i];m.array.set(now[i].m,i*16);c.array.set(now[i].color,i*3)}
   for(const q of [m,c]){q.clearUpdateRanges();q.addUpdateRange(0,n*q.itemSize);q.needsUpdate=true}
  }
 }
 return {roadside,build,update,
  palm(x,z){const r=dice(x,z);grow.coconut(x,z,r,.88,{road:-9,wall:-9})},
  tree(x,z,k){const r=dice(x,z);grow[r()<.55?'mango':'almond'](x,z,r,k*.85,{road:-9,wall:-9})},
  bush(x,z){const r=dice(x,z);put('climber',x,-.05,z,.9+r()*.15,{yaw:r()*6.3,color:BLOOM[floor(r()*BLOOM.length)],road:-9,wall:-9})}}
}
