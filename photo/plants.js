// Trees, palms and planting for the whole map. The shapes are in plant-shapes.js, the leaf pictures in docs/photo/leaves.webp, drawn by leaf-draw.mjs.
// Everything is placed from the map and from its own position, so a place looks the same whichever way you reach it.
import * as T from 'three'
import {createShapes} from './plant-shapes.js'
import {sunDirection,SUN} from './look.js'
const {hypot,sin,cos,abs,min,max,floor,round,sqrt,PI}=Math

// main.js calls this first, so the leaf pictures load next to everything else. Until they arrive plants are simply not there.
const sheet={}
export function createTrees(){
 const load=(file,format)=>{let done;const ready=new Promise(f=>done=f),t=new T.TextureLoader().load('photo/'+file,()=>done());t.ready=ready;t.format=format;t.minFilter=T.LinearMipmapLinearFilter;return t}
 sheet.leaves=load('leaves.webp',T.RGBAFormat);sheet.outline=load('leaves-a.webp',T.RedFormat);return {}
}

// Gives every tree its own outline: the whole shape is swayed by slow waves that start from where it stands.
const bend=`
vec3 bend(vec3 q,vec3 foot){
 if(warp<=0.)return q;
 vec3 s=fract(foot.xzx*vec3(.137,.171,.093)+foot.zxz*vec3(.071,.053,.119))*6.2831853;float k=min(1.,max(0.,q.y)*.4);
 q.xz*=1.+k*warp*(sin(q.y*.5+s.x)*.8+sin(q.x*.45+q.z*.3+s.y)+sin(q.z*.5-q.x*.25+s.z)*.8);
 q.y+=k*warp*1.9*(sin(q.x*.4+s.z)+sin(q.z*.45+s.x));return q;}
vec3 side(int i){return vec3(viewMatrix[0][i],viewMatrix[1][i],viewMatrix[2][i]);}
// Where the corner of a facing card lies. It stands a little in front of its bough, so the core does not cut it.
vec3 face(float w){float k=w*8.5;return (side(0)*axis.x+side(1)*axis.y)*k*.5+side(2)*k*.2;}`
const vertex=`
attribute vec3 axis,tint;attribute vec4 data;
uniform mat4 directionalShadowMatrix[1];uniform float clock,give,warp;uniform vec4 band;${bend}
varying vec2 vAt,vFade;varying vec3 vN,vX,vC,vP,vS;varying vec2 vD;
void main(){
 vec3 foot=instanceMatrix[3].xyz,p=(instanceMatrix*vec4(bend(position,foot),1.)).xyz,N=normal,X=axis;mat3 turn=mat3(instanceMatrix);
 float away=distance(foot.xz,cameraPosition.xz);
 vFade=vec2(band.x>0.?smoothstep(band.x*.9,band.x*1.06,away):1.,smoothstep(band.y*.9,band.y*1.06,away));
 // A light sea breeze. Close plants only, a few centimetres, so the smoothing between frames has nothing to smear.
 if(band.x==0.){float k=data.y*give,w=clock*1.1+foot.x*.05+foot.z*.07+p.x*.22+p.z*.19;
  p+=vec3(.9,-.12,.35)*k*(sin(w)+.45*sin(w*2.3+1.7))+vec3(.2,.5,.2)*k*.3*sin(clock*3.7+p.x*2.9+p.z*2.3+p.y*1.7);}
 vN=normalize(turn*N);vX=normalize(turn*X);
 if(data.w>0.&&data.w<.5){p+=face(data.w*length(turn[0]));vX=side(0);vN=normalize(vN+(side(0)*axis.x+side(1)*axis.y)*.5);}
 vAt=uv;vC=tint*tint*mix(vec3(1.),instanceColor,data.z);vD=data.xw;vP=p-cameraPosition;
 vS=(directionalShadowMatrix[0]*vec4(p+vN*.05,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragment=(glow,plain)=>`
${plain?'#define PLAIN':''}
#include <packing>
uniform sampler2D leaves,outline,barkC,barkN,directionalShadowMap[1];uniform vec2 shadowTexel;uniform float clock,crown;
varying vec2 vAt,vFade;varying vec3 vN,vX,vC,vP,vS;varying vec2 vD;
${glow}
float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 float n=noise(gl_FragCoord.xy+floor(mod(clock*60.,64.))*5.588238);
 if(n>=vFade.x||n<vFade.y)discard;
 vec2 gx=dFdx(vAt),gy=dFdy(vAt);vec3 N=normalize(vN),X=normalize(vX),c=vC,V=normalize(vP);float ao=vD.x,leaf=1.-step(.5,vD.y);
 if(leaf>.5){
  if(textureGrad(outline,vAt,gx*.6,gy*.6).r<.5)discard;vec3 t=textureGrad(leaves,vAt,gx*.6,gy*.6).rgb;
  vec2 k=t.gb*2.-1.;N=normalize(N+(X*k.x+cross(N,X)*k.y)*.85);
  // Inside a crown leaves are darker and bluer. Bright leaves are the yellow ones.
  c*=crown>.5?mix(vec3(.88,1.,.94),vec3(1.14,1.03,1.15),clamp(t.r*1.1+ao*.35-.15,0.,1.))*(t.r*t.r*4.+.08):mix(vec3(.9,.97,1.),vec3(1.12,1.04,.86),t.r)*(t.r*t.r*2.6+.35);
  // Road dust and sun take the strong green out.
  c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(.98,1.04,.74),.24);
 }else{
  vec2 k=textureGrad(barkN,vAt,gx,gy).xy*2.-1.;N=normalize(N+(X*k.x+cross(N,X)*k.y)*.9);c*=textureGrad(barkC,vAt,gx,gy).rgb/vec3(.354,.299,.24);
 }
 const vec3 S=vec3(${sunDirection.toArray().map(v=>v.toFixed(5)).join()}),SUN=vec3(${SUN.map(v=>v.toFixed(2)).join()});
 // Sun, with the crown's own shadow. Beyond the shadowed area the depth inside the crown stands in for it.
 float lit=smoothstep(.3,.95,ao);vec2 rim=abs(vS.xy-.5)*2.;float edge=smoothstep(.82,1.,max(rim.x,rim.y));
 if(edge<1.){float a=n*6.2831853;vec2 o=vec2(cos(a),sin(a))*shadowTexel*1.2;float s=.5*(step(vS.z,unpackRGBAToDepth(texture2DLodEXT(directionalShadowMap[0],vS.xy+o,0.)))+step(vS.z,unpackRGBAToDepth(texture2DLodEXT(directionalShadowMap[0],vS.xy-o,0.))));lit=mix(s,lit,edge);}
 float nl=dot(N,S),front=-dot(V,N),seen=mix(1.,smoothstep(-.3,.25,front),leaf*(1.-crown)),same=max(nl,0.)*seen+max(-nl,0.)*(1.-seen),through=max(nl,0.)*(1.-seen)+max(-nl,0.)*seen;
 vec3 M=N*(seen*2.-1.),sky=skyGlow(mix(M,N,.3))*ao,glowing=c*vec3(1.25,1.3,mix(.45,.65,crown));
 // Much of the light in a shaded crown comes up from the warm road and ground, not from the blue sky.
 sky*=mix(vec3(1.),vec3(1.6,1.35,.85),crown*leaf);
 // Light through the leaf is strongest when you look towards the sun.
 // In a crown only the thin outer leaves let it through.
 float back=pow(max(dot(V,S),0.),3.),thin=crown>.5?smoothstep(.55,1.,ao):1.;
 vec3 light=c*(SUN*lit*same+sky)+leaf*glowing*thin*(SUN*lit*(through*.95+.22*(1.-crown))*(.4+1.1*back)+.3*(1.-crown*.6)*sky);
 #ifndef PLAIN
 vec3 H=normalize(S-V);float shine=pow(max(abs(dot(N,H)),0.),28.)*.55*lit;
 float rimlight=pow(1.-min(1.,abs(front)),4.);light+=leaf*(SUN*shine*(.12+crown*.05)+skyGlow(reflect(V,M))*(rimlight*.2+crown*.01)*ao);
 #endif
 gl_FragColor=vec4(light*.31830989,1.);
}`
const shade={vertex:`attribute vec3 axis;attribute vec4 data;uniform float warp;varying vec2 vAt;varying float vW;${bend}
void main(){vAt=uv;vW=data.w;vec4 p=instanceMatrix*vec4(bend(position,instanceMatrix[3].xyz),1.);if(data.w>0.&&data.w<.5)p.xyz+=face(data.w*length(instanceMatrix[0].xyz));gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragment:`#include <packing>
uniform sampler2D outline;varying vec2 vAt;varying float vW;void main(){if(vW<.5&&texture2D(outline,vAt).r<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`}

// Chance from a position. The same spot always gives the same numbers.
function dice(x,z,salt=0){
 let h=Math.imul(round(x*8),374761393)^Math.imul(round(z*8),668265263)^Math.imul(salt+1,974634777)
 return ()=>{h=Math.imul(h^h>>>15,2246822519)+0x6d2b79f5|0;let v=Math.imul(h^h>>>13,3266489917);return ((v^v>>>16)>>>0)/4294967296}
}
const choose=(list,v)=>{let sum=0;for(const k in list)sum+=list[k];v*=sum;for(const k in list)if((v-=list[k])<0)return k;return null}
// The coast north of the mapped shoreline, as [north to south, sea edge].
const COAST=[[-30000,2000],[-27000,1900],[-26000,-1400],[-24000,-750],[-20000,0],[-18000,600],[-14000,1350],[-12000,1750],[-10000,1800],[-8500,1100],[-7000,300],[-6000,-1150],[-5000,-1600],[-4000,-1180],[-3200,-620]]
const BLOOM=[[.62,.03,.28],[.66,.05,.16],[.78,.2,.03],[.72,.68,.56],[.4,.045,.4],[.62,.03,.28]]
const GIVE={mango:.03,shade:.035,almond:.04,rain:.04,fig:.04,ironwood:.03,neem:.05,coconut:.09,areca:.06,banana:.05,frangipani:.02,hedge:.008,climber:.02,weeds:.02}
// What grows where. Each number is a weight. STREET stands on the pavement or the strip beside it, BEHIND just inside the garden walls.
// On the pavement most broad trees are the old shade trees (see roadside).
const STREET={leafy:{rain:6,mango:2.5,almond:1.5},coast:{coconut:7,almond:2.5,neem:.5},market:{almond:2,coconut:.6,nothing:8},city:{almond:3.5,mango:3,rain:.8,coconut:1.2,nothing:2},suburb:{mango:3,coconut:2.6,almond:2.2,areca:.8,nothing:2.2}}
const BEHIND={leafy:{rain:2.6,fig:1.3,shade:1.6,mango:4,almond:2.6},coast:{coconut:5,almond:2,mango:1.2},market:{almond:1,nothing:7},city:{shade:2.6,mango:3.4,almond:2.4,fig:.6,coconut:1.2,rain:.3,nothing:1},suburb:{shade:2.6,mango:3.6,almond:2,coconut:2,fig:.7,banana:.7,areca:.5}}
const GARDEN={leafy:{mango:3.4,almond:2,shrub:2,frangipani:1.2,areca:1.6,climber:.35,coconut:.8},coast:{coconut:5,shrub:1,frangipani:1,climber:.3,areca:1,banana:.5},market:{areca:1,nothing:20},city:{mango:2.6,almond:1,shrub:1.6,areca:1.4,climber:.2,frangipani:.6,coconut:1.5,banana:.7,nothing:2},suburb:{coconut:2.8,mango:3.2,banana:2,shrub:1.8,areca:1.6,almond:1.4,frangipani:.6,climber:.25}}
const OPEN={leafy:{rain:3,mango:3,almond:2.4,fig:.5},coast:{coconut:1},market:{nothing:1},city:{mango:2.4,almond:2,coconut:1,fig:.3},suburb:{coconut:3,mango:2.6,almond:1.8,fig:.5,banana:.6}}
// Metres each kind keeps from a road edge, from a wall, and from the next tree.
const ROOM={mango:[2.6,2.3,2.6],shade:[2.2,2.9,3.4],almond:[2.4,2.1,2.4],fig:[3.1,4,5],ironwood:[1.5,1.9,2],neem:[1.5,1.5,2],rain:[2.8,4.6,5.5],coconut:[1.8,1.2,.8],areca:[1.6,.8,.8],banana:[2.4,1.5,1],frangipani:[2.2,1.6,1],climber:[4.2,.5,.8],shrub:[2,.6,.7]}
// How wide the paving and garden strip beside a road is. The garden wall stands right behind it (the same rule as in buildings.js).
const verge=w=>w>=9?2.1:w>6?1.5:1
// A garden shrub is green, or the red and yellow of croton and cordyline.
const LEAVES=[[1,1,1],[1,1,1],[1,1,1],[1.1,1.15,1],[1.5,1.25,.8],[1.9,.62,1]]

export function createPlants({r,s,cam,surf,street,near,shore}){
 const shapes=createShapes(),{leaves,outline}=sheet;for(const t of [leaves,outline])t.ready.then(()=>r.initTexture(t))
 // Borrow the bark pictures and the sky light already in use.
 const borrowed={uniforms:{},vertexShader:'',fragmentShader:''};surf.bark.onBeforeCompile(borrowed);const {pCol:barkC,pNor:barkN}=borrowed.uniforms
 const glow=T.ShaderChunk.envmap_physical_pars_fragment.match(/vec3 skyGlow\(vec3 n\)\{.*?\}/s)?.[0]||'vec3 skyGlow(vec3 n){return mix(vec3(.35,.3,.22),vec3(1.1,1.2,1.4),n.y*.5+.5);}'
 // Gloss shows only on the closest plants. Further off it costs time and turns leaves grey.
 const close=fragment(glow),further=fragment(glow,true),material=(from,to,give,k)=>new T.ShaderMaterial({lights:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:from?further:close,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),leaves:{value:leaves},outline:{value:outline},barkC,barkN,clock:surf.clock,give:{value:give},warp:{value:k.warp||0},crown:{value:k.crown||0},band:{value:new T.Vector4(from,to)},shadowTexel:{value:new T.Vector2(1/2048,1/2048)}}})
 const cast=warp=>new T.ShaderMaterial({side:T.DoubleSide,vertexShader:shade.vertex,fragmentShader:shade.fragment,uniforms:{outline:{value:outline},warp:{value:warp}}}),hidden=new T.MeshBasicMaterial({side:T.DoubleSide})
 const ROOMFOR=640
 function bed(name,g,m,only,warp=0){
  const o=new T.InstancedMesh(g,m,ROOMFOR);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(ROOMFOR*3).fill(1),3);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.instanceColor.setUsage(T.DynamicDrawUsage)
  o.name=name;o.count=0;o.visible=false;o.frustumCulled=false;o.matrixAutoUpdate=false;o.boundingSphere=new T.Sphere();o.receiveShadow=!only;o.castShadow=!!only;if(only){o.customDepthMaterial=cast(warp);o.layers.set(1)}else o.renderOrder=-1
  s.add(o);return {o,now:[],was:[]}
 }
 const kinds=Object.fromEntries(Object.entries(shapes).map(([name,k])=>{const give=GIVE[name]||0;return [name,{...k,name,past:(k.ends.at(-1)*1.06)**2,beds:k.levels.map((g,i)=>bed(name+i,g,material(i?k.ends[i-1]:0,k.ends[i],give,k))),shade:k.shade===false?null:bed(name+' shadow',k.levels.at(-1),hidden,true,k.warp)}]}))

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
 // Nothing stands on a road, in a wall, in water, on rails or in another plant. own: how wide it is. Below 0 it is a pavement tree:
 // those go first, garden trees give way, and only a lamp or another pavement tree keeps one out (the last number of a spot).
 const free=(x,z,road,wall,own=0)=>x>coast(z)+5&&!street?.covers(x,z)&&near(x,z).best>=road&&!walled(x,z,wall)&&!plot.spots.some(q=>hypot(q[0]-x,q[1]-z)<(own<0?q[3]===7?7:q[3]?-own:1.6:q[2]+own))&&!railed(x,z)

 function put(name,x,y,z,size,{yaw=0,tall=1,lean=[0,0],color=[1,1,1],road=1,wall=0,wide=size,on=null,broad=0}={}){
  const c=cos(yaw),n=sin(yaw),o={k:kinds[name],x,y,z,size:max(size,wide),m:[wide*c,0,-wide*n,0,lean[0],size*tall,lean[1],0,wide*n,0,wide*c,0,x,y,z,1],color,road,wall,on,broad,sure:false}
  ;(plot?plot.plants:loose).push(o);return o
 }
 const TALL=new Set(['shade','rain','fig','ironwood'])
 const shadeOf=(r,k=.16)=>{const v=1-k+2*k*r(),y=(r()-.4)*k;return [v*(1+y),v,v*(1-y)]}
 // Each of these plants one thing. k is its size beside an ordinary one.
 const grow={
  coconut(x,z,r,k=1,rule){
   const h=(6.6+r()*4.6)*k,a=r()*6.3,w=.92+r()*.35,slope=[(r()-.35)*1.5,(r()-.5)*1.1],top=[x+w*.5*cos(a)+slope[0],z-w*.5*sin(a)+slope[1]]
   const on=put('coconutTrunk',x,-.12,z,w,{yaw:a,tall:h/w,lean:slope,color:shadeOf(r),broad:3.4,...rule});on.size=h*.5
   put('coconut',top[0],h-.2,top[1],(.86+r()*.3),{yaw:r()*6.3,lean:[slope[0]/h*.6,slope[1]/h*.6],color:shadeOf(r),on})
  },
  areca(x,z,r,k=1,rule){const h=(4.6+r()*4.2)*k,a=r()*6.3,slope=[(r()-.5)*.6,(r()-.5)*.6];const on=put('arecaTrunk',x,-.1,z,1,{yaw:a,tall:h,lean:slope,color:shadeOf(r),...rule});on.size=h*.5;put('areca',x+.12*cos(a)+slope[0],h+.72,z-.12*sin(a)+slope[1],.85+r()*.35,{yaw:r()*6.3,color:shadeOf(r),on})},
  // Trees differ in height as well as in spread, and lean a little, towards the road where a rule says so.
  simple:(name,low,more)=>(x,z,r,k=1,{to=[0,0],cut=1,...rule}={})=>{const size=(low+r()*more)*k;put(name,x,-.05,z,size,{yaw:r()*6.3,wide:size*(.86+r()*.34),tall:(.86+r()*.3)*cut,lean:[((r()-.5)*.16+to[0])*size,((r()-.5)*.16+to[1])*size],color:shadeOf(r),broad:5.6*size,...rule})},
  climber(x,z,r,k=1,rule){const size=.38+r()*.16;put('climber',x,-.05,z,size,{yaw:r()*6.3,wide:size*(1.2+r()*.6),color:BLOOM[floor(r()*BLOOM.length)],...rule})}
 }
 Object.assign(grow,{mango:grow.simple('mango',.72,.62),almond:grow.simple('almond',.72,.55),fig:grow.simple('fig',.78,.4),shade:grow.simple('shade',.86,.42),ironwood:grow.simple('ironwood',.72,.4),neem:grow.simple('neem',.8,.4),rain:grow.simple('rain',.78,.34),
  shrub(x,z,r,k=1,rule){const size=(.6+r()*.7)*k;put('shrub',x,-.05,z,size,{yaw:r()*6.3,wide:size*(.9+r()*.4),color:LEAVES[floor(r()*LEAVES.length)],...rule})},banana:grow.simple('banana',.85,.4),frangipani:grow.simple('frangipani',.85,.45)})
 // Plants one thing if there is room. Bananas and areca palms like company.
 function sow(name,x,z,r,k=1,more=0,how={}){
  if(!name||name==='nothing')return false
  const [road,wall,own]=ROOM[name],{first,...rest}=how,w=wall*k;if(!free(x,z,road+more,w,first?-first:own*.85))return false
  grow[name](x,z,r,k,{...rest,road:min(road,road+more)-.3,wall:w*.6});plot.spots.push([x,z,own*.85,first?4:0,TALL.has(name)])
  if(name==='areca')for(let i=0,n=floor(r()*3.4);i<n;i++){const a=r()*6.3,X=x+cos(a)*(.9+r()),Z=z+sin(a)*(.9+r());if(free(X,Z,road,wall))grow.areca(X,Z,r,k*(.65+r()*.4),{road:road-.3,wall:.4})}
  return true
 }

 // Streets here are not lined at even distances. Old avenues have rows of one kind on the strip beside the paving. Elsewhere a few
 // neems stand on the pavement, and the big trees grow just inside the garden walls and reach over the road.
 function roadside(x,z,q,cell){
  open(cell);const r=dice(x,z),{a,w,n,d}=q,side=(x-q.x)*cos(a)-(z-q.z)*sin(a)>0?1:-1,here=zone(x,z),ax=sin(a),az=cos(a),ox=side*cos(a),oz=-side*sin(a)
  // Keep clear of the lamp, and of whatever stands behind it, across the road.
  if(w>=9){const k=2*(w/2+2.1)+1.6;plot.spots.push([x-ox*k,z-oz*k,5,7])}
  // t metres along the road, o metres out from its edge, on this side (1) or across (-1).
  const at=(t,o,g=1)=>{const k=g>0?o-2.1:-(w+2.1+o);return [x+ax*t+ox*k,z+az*t+oz*k]}
  if(n==='Marine Drive'||n.includes('Galle Face')){const [X,Z]=at((r()-.5)*5,2.1+r()*.5);if(n==='Marine Drive'&&dice(X,Z,31)()>.16)return true;if(sow('coconut',X,Z,r,1,-.7)&&r()<.6)tuft(X+.3*ox,Z+.3*oz,r()*6.3);return true}
  let code=0;for(let i=0;i<n.length;i++)code=code*31+n.charCodeAt(i)|0
  const avenue=here==='leafy'&&w>=6&&['rain','ironwood',null,'ironwood','mango'][abs(code)%5],V=verge(w)
  for(const g of [1,-1]){
   if(avenue){
    const gap=avenue==='rain'?15:8;for(let t=-11+r()*3;t<11;t+=gap*(1.05+.4*r())){if(r()<.2)continue;const [X,Z]=at(t,V+.5+r()*.7+(avenue==='rain'?.5:0),g);sow(avenue,X,Z,r,.95,-.9,{cut:.95})}
   }else if(g>0){
    // The same spots as ever, so a main road never loses a tree. Where the big one has no room a smaller one stands.
    const along=(r()-.5)*11,pick=choose(STREET[here],r()),[X,Z]=at(along,2.1+(pick==='rain'?.9+r()*1.3:r()*1.1)),big=w>=8&&here!=='market'&&(pick==='mango'||pick==='almond'&&r()<.6),how={cut:.95,first:4}
    if((big&&sow('shade',X,Z,r,1,-.7,how)||sow(pick,X,Z,r,pick==='mango'||pick==='almond'?1.25:1,-.7,how))&&r()<.6)tuft(X+.3*ox,Z+.3*oz,r()*6.3)
   }else if(here==='leafy'&&w>=6){const [X,Z]=at((r()-.5)*5+11,3.1+r()*1.6,g);sow(choose(STREET.leafy,r()),X,Z,r,1,-.4)}
   if(r()<(here==='leafy'?.52:.66)){
    const name=choose(BEHIND[here],r()),[X,Z]=at((r()-.5)*20,V+1.2+r()*r()*5+(name==='fig'||name==='rain'?1.4:0),g),how={to:[-g*ox*.1*r(),-g*oz*.1*r()]}
    sow(name,X,Z,r,1,-.4,how)||(name==='mango'||name==='almond'||name==='fig'||name==='shade')&&sow(name==='fig'||name==='shade'?'mango':name,X,Z,r,.72,-.4,how)
   }
   // Weeds where the paving ends.
   if(here!=='market')for(let i=0,k=r()*5;i<k;i++){const [X,Z]=at((r()-.5)*22,V+.02+r()*.1,g);if(near(X,Z).best>V-.25)tuft(X,Z,Math.atan2(-g*ox,-g*oz),r())}
  }
  return true
 }
 // Rough growth along the track and the fence of Marine Drive, thickest against the back of the paving.
 function trackside(q){
  if(!/Marine Drive/.test(q.n||''))return;const r=dice(q.x,q.z,41),ax=sin(q.a),az=cos(q.a),g=az>0?-1:1,stand=(t,o,k)=>{const x=q.x+ax*t+g*az*(q.w/2+o),z=q.z+az*t-g*ax*(q.w/2+o);if(near(x,z).best>o-.35)tuft(x,z,r()*6.3,k)}
  for(let t=r();t<q.d;t+=.5+r()*1.5){const v=r();v<.45?stand(t,2+r()*.25,r()):v<.85?stand(t,2.4+r()*.9,r()*1.1):stand(t,4+r()*9,r()*.8)}
 }
 const tuft=(x,z,yaw,k=1)=>put('weeds',x,-.06,z,.7+k*.5,{yaw,road:.2,wall:-9,color:[.9+.2*abs(sin(x*3)),1,.9]})

 function build(cell){
  open(cell);const r=dice(cell.i*3.7,cell.j*5.3,7),here=zone(plot.x,plot.z),houses=cell.items.filter(q=>q.k==='b'&&q.p.length>2&&!street?.ownsHouse(q)),roads=cell.items.filter(q=>q.k==='r'&&q.d>6)
  const most=plot.plants.length+260,wide=roads.filter(u=>u.w>=9)
  // Shops on a main road have paved ground in front. Bushes keep off it.
  const offMain=(x,z)=>wide.every(u=>{const f=min(u.d,max(0,(x-u.x)*sin(u.a)+(z-u.z)*cos(u.a)));return hypot(x-u.x-sin(u.a)*f,z-u.z-cos(u.a)*f)-u.w/2>11})
  for(const g of cell.items)if(g.k==='g')park(g)
  for(const q of roads)trackside(q)
  const edge=[cell.i*160,cell.j*160,cell.i*160+160,cell.j*160+160];for(const g of greens)if(g.x0<edge[2]&&g.x1>edge[0]&&g.z0<edge[3]&&g.z1>edge[1])row(g.p,edge,here,40)
  // A main road without a big tree on some stretch gets one wherever there is room, on the paving or in front of a house.
  for(const q of roads){
   if(q.w<8||q.n==='Marine Drive'||q.n?.includes('Galle Face'))continue;const odds={leafy:0,suburb:.75,city:.75,coast:.35,market:0}[zone(q.x,q.z)],r=dice(q.x,q.z,21)
   for(const g of [1,-1])for(let t=min(q.d/2,6);t<q.d;t+=17){
    const at=(t,o)=>[q.x+sin(q.a)*t+g*cos(q.a)*(q.w/2+o),q.z+cos(q.a)*t-g*sin(q.a)*(q.w/2+o)],[X,Z]=at(t,3.5)
    // The real roads have a big tree here and there with long gaps, not a row.
    if(r()>odds||plot.spots.some(s=>s[4]&&hypot(s[0]-X,s[1]-Z)<24&&g*((s[0]-q.x)*cos(q.a)-(s[1]-q.z)*sin(q.a))>0))continue
    for(let i=0;i<9;i++){const [X,Z]=at(t+(r()-.5)*15,2.3+r()*r()*6);if(sow('shade',X,Z,r,i<5?1:.86,-.7,{cut:.95,first:9}))break}
   }
  }
  for(const q of houses){
   if(plot.plants.length>most)break
   let cx=0,cz=0,far=0;for(const [x,z] of q.p){cx+=x/q.p.length;cz+=z/q.p.length}for(const [x,z] of q.p)far=max(far,hypot(x-cx,z-cz))
   const r=dice(cx,cz,3),area=zone(cx,cz);if(far>45||area==='market'&&r()<.8)continue
   frontage(q,cx,cz,area,roads,r)
   for(let i=0,n={leafy:6,suburb:6,coast:2,city:4,market:1}[area];i<n;i++){const a=r()*6.3,k=far*(.75+.3*r())+1.2+r()*4.5,name=choose(GARDEN[area],r()),x=cx+k*cos(a),z=cz+k*sin(a);if(name!=='shrub'&&name!=='climber'||area==='leafy'||offMain(x,z))sow(name,x,z,r,.72+r()*.5,.4)}
  }
  // Trees standing further back, and on the open land between houses.
  for(const q of roads){
   const r=dice(q.x,q.z,5);if(q.d<14||plot.plants.length>most+40||r()<.35)continue
   const area=zone(q.x,q.z),side=r()<.5?-1:1,off=side*(q.w/2+(area==='leafy'?9:7)+r()*22),t=r()*q.d,X=q.x+sin(q.a)*t+cos(q.a)*off,Z=q.z+cos(q.a)*t-sin(q.a)*off,name=choose(OPEN[area],r())
   for(let i=0,n=name==='coconut'?1+floor(r()*3.5):1;i<n;i++)sow(name,X+(i?(r()-.5)*11:0),Z+(i?(r()-.5)*11:0),r,name==='rain'?.9:1.05,1.5)
  }
  for(let i=0,n={leafy:6,suburb:15,city:7,coast:3,market:0}[here];i<n;i++)sow(choose(OPEN[here],r()),cell.i*160+r()*160,cell.j*160+r()*160,r,1.1,3)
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
   const v=r(),want={leafy:[.45,.53],suburb:[.3,.38],coast:[.12,.18],city:[.1,.1]}[area],o=t.w/2+2.8,gate=s0+(s1-s0)*(.25+.5*r());s0=max(0,s0-1.5);s1=min(t.d,s1+1.5)
   if(v<want[0])for(let s=s0+1;s<=s1-.9;s+=1.95){if(abs(s-gate)<2.3)continue;const x=t.x+ax*s+nx*o,z=t.z+az*s+nz*o;if(free(x,z,2,.5,.2)&&near(x-ax,z-az).best>1.9&&near(x+ax,z+az).best>1.9)put('hedge',x,-.06,z,.92+.1*r(),{yaw:t.a+(r()<.5?PI/2:-PI/2),color:shadeOf(r,.1),road:1.6,wall:.2})}
   else if(v<want[1])for(let i=0;i<2;i++){const s=s0+(s1-s0)*r(),O=t.w/2+verge(t.w)+1.1,x=t.x+ax*s+nx*O,z=t.z+az*s+nz*O;if(gap>5&&!(t.w>=9&&gap<11)&&free(x,z,2.1,.6,.9)){grow.climber(x,z,r,1,{road:1.7,wall:.3});plot.spots.push([x,z,1])}}
  }
  const shops=t.w>=9&&gap<11&&area!=='leafy'
  if(gap>2.6&&gap<22&&area!=='market'&&!shops)for(let i=0,k=r()*3.4;i<k;i++){const s=s0+(s1-s0)*r(),o=t.w/2+verge(t.w)+.8+r()*.8;sow(r()<.7?'shrub':'areca',t.x+ax*s+nx*o,t.z+az*s+nz*o,r,.9,-.5)}
  if(best>24)return
  let turn=0;for(let i=0,p=q.p;i<p.length;i++){const [a,b]=p[i],[c,d]=p[(i+1)%p.length];turn+=a*d-c*b}
  for(let i=0,p=q.p,n=0;i<p.length&&n<9;i++){
   const [a,b]=p[i],[c,d]=p[(i+1)%p.length],l=hypot(c-a,d-b);if(l<2)continue;const ux=(c-a)/l,uz=(d-b)/l,k=turn>0?1:-1,ox=uz*k,oz=-ux*k;if(ox*nx+oz*nz>-.3)continue
   if(r()<.4){const s=.5+r()*(l-1),m=1+floor(r()*2.6);for(let j=0;j<m;j++){const S=min(l-.3,s+j*.55),x=a+ux*S+ox*.38,z=b+uz*S+oz*.38;if(near(x,z).best>.9&&!plot.spots.some(q=>hypot(q[0]-x,q[1]-z)<.5))put('pot',x,-.05,z,.8+r()*.5,{yaw:r()*6.3,color:LEAVES[floor(r()*LEAVES.length)],road:.8,wall:-9})}}
   for(let s=.8;s<l-.6&&n<9;s+=1.5+r()*1.6){if(r()<.45)continue;const x=a+ux*s+ox*.06,z=b+uz*s+oz*.06;if(near(x+ox*.3,z+oz*.3).best>.5){n++;tuft(x,z,Math.atan2(ox,oz),r())}}
  }
 }
 // Parks too large for the map cells come with the ground (photo/ground.js reads the same list).
 const greens=(surf.map?.areas||[]).filter(([k])=>k==='g').map(([,v])=>{let x=0,z=0;const p=[];for(let i=0;i<v.length;i+=2)p.push([(x+=v[i])/2,(z+=v[i+1])/2]);const X=p.map(a=>a[0]),Z=p.map(a=>a[1]);return {p,x0:min(...X),x1:max(...X),z0:min(...Z),z1:max(...Z)}})
 // A close row of trees along the side of a park that faces a road. box: the part of the map to fill.
 function row(p,box,here,most){
  if(here==='coast')return;const r=dice(p[0][0]+box[0],p[0][1]+box[1],13),kind=dice(p[0][0],p[0][1],14)()<.5?'mango':'almond'
  for(let i=0;i<p.length&&most>0;i++){
   const [x,z]=p[i],[c,d]=p[(i+1)%p.length],l=hypot(c-x,d-z);if(l<5||max(x,c)<box[0]||min(x,c)>box[2]||max(z,d)<box[1]||min(z,d)>box[3])continue;const ux=(c-x)/l,uz=(d-z)/l
   for(let t=2+r()*4;t<l&&most>0;t+=5.6+r()*5){const X=x+ux*t,Z=z+uz*t;if(X<box[0]||X>=box[2]||Z<box[1]||Z>=box[3])continue;const e=near(X,Z).best;if(e>15||r()<.12)continue
    const g=near(X-uz*3,Z+ux*3).best>e?1:-1,k=max(1.2,3.6-e)+r()*2.4;if(sow(r()<.75?kind:r()<.5?'almond':'fig',X-g*uz*k,Z+g*ux*k,r,1.05,0))most--}
  }
 }
 // Shade trees scattered through a park, thinning with its size so a large one stays affordable.
 function park({p}){
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,size=0;p.forEach(([x,z],i)=>{const [c,d]=p[(i+1)%p.length];size+=x*d-c*z;x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z)})
  size=abs(size/2);if(size<250)return;x0=max(x0,plot.x-300);x1=min(x1,plot.x+300);z0=max(z0,plot.z-300);z1=min(z1,plot.z+300)
  const r=dice(p[0][0],p[0][1],9),here=zone(p[0][0],p[0][1]),list=here==='coast'?{coconut:3,almond:1}:{rain:size>3000?2.4:.4,mango:3,almond:2.6,fig:size>3000?.5:0,frangipani:.6,coconut:.7};let left=min(64,size/210)
  if(size>900)row(p,[x0,z0,x1,z1],here,46)
  for(let i=0;i<left*3&&left>0;i++){const x=x0+r()*(x1-x0),z=z0+r()*(z1-z0);let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])inside=!inside;if(inside&&sow(choose(list,r()),x,z,r,1+r()*.3,.5))left--}
 }

 // A palm's crown goes with its trunk.
 // A crown keeps clear of a raised road, where it would hang at the height of the cars.
 const check=o=>{if(!o.sure){o.sure=true;if(o.on)o.gone=check(o.on);else if(o.road>-9||o.broad){const {best,R}=near(o.x,o.z);o.gone=o.road>-9&&(best<o.road||o.wall>-9&&walled(o.x,o.z,o.wall))||o.broad>best&&max(R?.h0||0,R?.h1||0)>1.5}else o.gone=false}return o.gone}
 // The stalls and bus shelters are set out after the trees. A tree that stands in one goes.
 const STALLS=new Set(['coconut','fruit','tea','lottery','shelter']),looked=new WeakSet()
 function clear(laid){for(const h of laid.values())if(!looked.has(h)){looked.add(h);for(const t of h.things)if(STALLS.has(t.kind.name))for(const g of plots)if(abs(g.x-t.x)<95&&abs(g.z-t.z)<95)for(const o of g.plants)if(o.k.crown&&hypot(o.x-t.x,o.z-t.z)<2.7)o.sure=o.gone=true}}
 // Chooses what to draw and how finely. Called about ten times a second. laid: the street furniture of each cell.
 const ball=new T.Sphere()
 // eyes: where the pictures are taken from. The two-player race has two, and both are drawn from the same lists.
 let round=0
 function update(view,laid,eyes=[{x:cam.position.x,z:cam.position.z,sight:view}]){
  if(laid)clear(laid)
  round++
  for(const k of Object.values(kinds)){for(const b of k.beds)b.now.length=0;if(k.shade)k.shade.now.length=0}
  for(const {x:X,z:Z,sight} of eyes)for(const g of plots){
   if(!g.root.parent&&g!==plot&&g.done){plots.delete(g);continue}g.done=!!g.root.parent
   if(hypot(g.x-X,g.z-Z)>(g.far||0)+330)continue
   for(const o of g.plants){
    const k=o.k,a=o.x-X,b=o.z-Z;if(a*a+b*b>k.past)continue;const d=sqrt(a*a+b*b)
    // By now every road and wall around it has arrived, so look once more before it comes close.
    if(!o.sure&&d<170)check(o)
    if(o.gone)continue
    if(o.round!==round){o.round=round;o.in=0;o.d=d}else if(d<o.d)o.d=d
    if(k.shade&&d<104&&!(o.in&1)){o.in|=1;k.shade.now.push(o)}
    ball.center.set(o.x,o.y+k.tall*o.size,o.z);ball.radius=k.wide*o.size+1+d*.05;if(!sight.intersectsSphere(ball))continue
    for(let i=0;i<k.ends.length;i++)if((i===0||d>k.ends[i-1]*.9-3)&&d<k.ends[i]*1.06+3&&!(o.in&2<<i)){o.in|=2<<i;k.beds[i].now.push(o)}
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
  // For two small pictures: every level of detail gives way to the next one sooner, and nothing is drawn beyond `most` metres.
  nearer(k,most){for(const q of Object.values(kinds)){q.ends=q.ends.map((e,i,a)=>i<a.length-1?e*k:min(e,most));q.past=(q.ends.at(-1)*1.06)**2;q.beds.forEach((b,i)=>b.o.material.uniforms.band.value.set(i?q.ends[i-1]:0,q.ends[i],0,0))}},
  palm(x,z){const r=dice(x,z);grow.coconut(x,z,r,.88,{road:-9,wall:-9})},
  tree(x,z,k){const r=dice(x,z);grow[r()<.55?'mango':'almond'](x,z,r,k*.85,{road:-9,wall:-9})},
  bush(x,z){const r=dice(x,z);put('climber',x,-.05,z,.9+r()*.15,{yaw:r()*6.3,color:BLOOM[floor(r()*BLOOM.length)],road:-9,wall:-9})}}
}
