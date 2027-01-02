// Traffic for the photo look. Vehicles of one kind and one level of detail are drawn together. The nearest few get the full paint;
// further off a much cheaper one takes over, and the two blend over a few metres so the change cannot be seen.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {own as ownShape} from './vehicle-data.js'
import {shape,wheelOf,BUS,TUK,BIKE,HATCH,LORRY,STOOD,KEI,MICRO,KINDS} from './traffic-shapes.js'
import {sunDirection,SUN} from './look.js'
import {send} from '../send.js'

// Half width, height, half length of each kind.
const BULK=[[.79,1.3,2.1],[.92,1.5,2.25],[.84,1.5,2.25],[.87,1.85,2.35],[1.15,2.6,4.8],[.65,1.6,1.32],[.35,1.4,1],[.75,1.3,1.74],[.9,1.9,2.6],[.35,1,1],[.74,1.5,1.7],[.74,1.7,1.74]].map(a=>new T.Vector3(...a))
const SIZE=[1.05,.95,.95,1,.96,1,1,1,1,1,1,1]
// What drives past, by slot. Three-wheelers are the most common thing on the road, and motorbikes thread between.
const MIX=[KEI,TUK,BIKE,HATCH,BUS,TUK,LORRY,MICRO,TUK,BIKE,0,BUS,TUK,KEI,3,1,TUK,BIKE,MICRO,TUK,HATCH,BIKE,BUS,KEI,TUK,2,BIKE,TUK,MICRO,TUK,1,BIKE,HATCH,TUK]
const WHITE='#dededa',SILVER='#b4b8bb',GREY='#70757a',DARK='#25282c',BLACK='#101113'
const PAINTS=[WHITE,SILVER,WHITE,BLACK,GREY,SILVER,WHITE,DARK,'#6a1518',SILVER,WHITE,'#1c2f52',BLACK,WHITE,GREY,'#7d1a1c','#8e8672'],SMALL=[WHITE,SILVER,'#5c1517',WHITE,GREY,BLACK,'#1c3357',SILVER,WHITE,DARK,'#63798a',WHITE,'#6e1f1b',SILVER],VANS=[WHITE,SILVER,WHITE,WHITE,GREY,'#c9c6b8',WHITE,DARK]
const TUKS=['#a51b16','#15181a','#1f6b3a','#1c4f92','#a51b16','#8a1613','#14603a','#15181a','#1c4f92','#a51b16','#b98f14'],BIKES=['#8f1418','#15171a','#1b3f7c','#2b2e33','#15171a','#7d1416','#3a4a52'],BUSES=['#e4e3dc','#dfe2e4','#1f5fa6','#e4e3dc','#9c1f1b','#e4e3dc','#2a6aa8'],LORRIES=['#dedcd3','#2f5f9a','#c9a544','#dedcd3','#7d2a22']
// The second colour: a bus's window band, a lorry's boards, the shirt of a driver or rider.
const BANDS=['#1f5fa6','#23507e','#e6e5de','#8f2320','#e3d8b8','#2a62a0','#e6e5de'],BOARDS=['#541a17','#1f3f35','#6b4a22','#2a4160'],SHIRTS=['#dcdad2','#3b587c','#7c2f35','#c9b489','#4d6b58','#22252b']
const LOOKS=k=>({[TUK]:TUKS,[BUS]:BUSES,[BIKE]:BIKES,[STOOD]:BIKES,[LORRY]:LORRIES,[HATCH]:SMALL,[KEI]:SMALL,[MICRO]:VANS,3:VANS})[k]||PAINTS
const PLATES=['CBL-4271','CAH-0924','BFK-3196','ABJ-0427'],OWN=12

function marks(){
 const c=document.createElement('canvas');c.width=1024;c.height=2048;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle'
 // Only the player's own plates can be read. The others carry marks that look like writing from a few metres off.
 let dice=7;const roll=()=>(dice=dice*16807%2147483647)/2147483647
 for(let i=0;i<OWN+PLATES.length;i++)for(const rear of [0,1]){
  const k=i*2+rear,X=k%4*256,Y=(k>>2)*128;g.fillStyle=rear?'#f0b90f':'#eeeeea';g.fillRect(X,Y,256,128);g.strokeStyle='#15161a';g.lineWidth=6;g.strokeRect(X+6,Y+6,244,116)
  g.fillStyle='#15161a';const p=PLATES[i-OWN]
  if(p){g.font='bold 30px Arial';g.fillText('WP',X+36,Y+66);g.font='900 58px "Arial Narrow",Arial';g.fillText(p,X+155,Y+68,168);continue}
  g.fillStyle='#15161acc';for(let n=0;n<8;n++){if(n===3)continue;const w=17,x=X+26+n*26;for(let b=0;b<3;b++)g.fillRect(x+(b?roll()*9:0),Y+44+b*18+roll()*4,b?w*.6:w,7);g.fillRect(x+(roll()<.5?0:w-7),Y+44,7,46)}
 }
 ;[['100','පානදුර  PANADURA'],['155','MATTAKKULIYA  මට්ටක්කුලිය']].forEach(([n,t],i)=>{const Y=1024+i*128;g.fillStyle='#f4f1e6';g.fillRect(0,Y,1024,128);g.fillStyle='#b3161a';g.fillRect(0,Y,210,128);g.fillStyle='#fff';g.font='900 92px Arial';g.fillText(n,105,Y+68);g.fillStyle='#15161a';g.font='900 66px Arial, LocalSI';g.fillText(t,617,Y+68,780)})
 g.fillStyle='#000';g.fillRect(0,1280,1024,128);g.fillStyle='#fff';g.font='700 80px Arial';g.letterSpacing='8px';g.fillText('SORENTO',262,1348);g.fillText('ALTO',774,1348);g.letterSpacing='0px'
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}

// Shared by both paints: where the sun falls, and a surface lit by the sun and the sky without any picture lookup.
const skyGlow=()=>T.ShaderChunk.envmap_physical_pars_fragment.match(/vec3 skyGlow\(vec3 n\)\{[^}]*\}/)?.[0]||'vec3 skyGlow(vec3 n){return vec3(1.9,2.,2.1)*(.7+.3*n.y);}'
const SIMPLE=`
float sunlit(){
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
 vec3 q=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;q.z+=directionalLightShadows[0].shadowBias;vec2 rim=abs(q.xy-.5)*2.;float m=max(rim.x,rim.y);
 if(m<1.&&q.z<=1.){float t=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy+directionalLightShadows[0].shadowRadius*5.588238,vec2(.06711056,.00583715))));
  return mix(1.,texture2DCompare(directionalShadowMap[0],q.xy+vec2(cos(t),sin(t))*.0006,q.z),1.-smoothstep(.82,1.,m));}
 #endif
 return 1.;
}
vec3 simple(vec3 base,float rough,float metal,float open,vec3 n,vec3 v,float sun){
 const vec3 S=vec3(${sunDirection.toArray().map(v=>v.toFixed(5))}),L=vec3(${SUN.map(v=>v.toFixed(3))});
 float nv=clamp(dot(n,v),.02,1.),nl=max(dot(n,S),0.);vec3 r=reflect(-v,n),f0=mix(vec3(.04),base,metal);
 vec4 q=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;vec3 shine=f0*(-1.04*a+q.z)+1.04*a+q.w;
 vec3 air=mix(skyGlow(r),mix(vec3(.9,.82,.68),skyGlow(vec3(r.x,abs(r.y)+.1,r.z)),smoothstep(-.08,.1,r.y)),1.-smoothstep(.25,.6,rough));
 vec3 h=normalize(v+S);float nh=max(dot(n,h),0.),w=max(rough,.24);w*=w;float w2=w*w,d=nh*nh*(w2-1.)+1.,F=pow(1.-max(dot(v,h),0.),5.);
 vec3 glint=(f0+(1.-f0)*F)*(w2/(3.14159*d*d)*.5/(mix(2.*nl*nv,nl+nv,w)+.001));
 return (base*(1.-metal)*(skyGlow(n)*open+L*nl*sun)+air*shine*open)*.3183099+L*nl*sun*glint;
}
`
// The colour of a spot on a vehicle: paint, plate or board, and road dust. `dusty` says how the dust is spread.
const skin=(dusty,many,up)=>`vec3 base=vTint.rgb*vTint.rgb;float painted=step(.5,vTint.a),rough=vFinish.x,lamp=floor(vFinish.z*15.+.5);base*=mix(vec3(1.),paint,painted)*mix(vec3(1.),trim,step(.3,vTint.a)*(1.-painted));
    if(vMark.y>.52&&vMark.y<.7){float t=texture2D(marks,vec2((1.-vMark.x+step(12.5,plate))*.5,(5.+clamp((vMark.y-.5625)*16.,.02,.98))*.0625)).r;base=mix(base,vec3(.5,.51,.53),t);rough=mix(rough,.3,t);}
    else if(max(vMark.x,vMark.y)>.004){vec2 q;
     if(vMark.y>.9){float k=plate*2.+step(vP.z,0.);q=vec2((mod(k,4.)+1.-fract(vMark.x*4.))*.25,1.-(floor(k/4.)+1.-clamp((vMark.y-.9375)*16.,.02,.98))*.0625);}
     else q=vec2(1.-(vMark.x-.0156)/.9844,(clamp((vMark.y-.4375)*16.,.02,.98)+6.+mod(plate,2.))*.0625);
     base*=texture2D(marks,q).rgb;}
    ${many?'if(!gl_FrontFacing){base=vec3(.028,.027,.026);rough=.9;painted=0.;}':''}
    // Dust settles low on the body and as a thin film on top. It dulls the shine where it lies.
    ${dusty}
    ${many?`// No two are equally old: paint fades where the sun falls on it, its tone wanders a little, and some are chipped low down.
    float aged=painted*age*(.35+.65*smoothstep(.2,.9,${up}));base=mix(base,mix(vec3(dot(base,vec3(.3,.6,.1))),base,.62)*1.04+.018,aged*(.35+.5*mottle));base*=1.+painted*(.05+.13*age)*(streak-.5);rough+=painted*(.02+.26*age*age)*(.5+.5*mottle);
    base=mix(base,vec3(.16,.15,.14),painted*age*smoothstep(.66,.8,mottle*.6+streak*.5)*smoothstep(.75,.2,vP.y)*.55);base+=glassy*vec3(.03,.029,.027)*(.3+mottle);rough+=glassy*.12*streak;`:''}
    float low=grime*smoothstep(.6+.3*(grime-1.),.08,vP.y)*(.08+.55*mottle*mottle)*(1.-.65*step(.7,rough)),film=.035*grime*grime*streak*step(.2,vP.y);float dust=min(.9,low+film)*(1.-.6*glassy)*(1.-.5*step(.5,lamp));
    base=mix(base,vec3(.185,.163,.13),dust*.6);rough=mix(rough+.02*mottle,.88,smoothstep(.04,.9,dust)*.8);`
const METAL='mix(vFinish.y,.22*(1.-smoothstep(.45,.8,min(paint.r,min(paint.g,paint.b)))*.6),painted)*(1.-dust*.7)'
const LAMPS='if(lamp==5.)LIT+=vec3(1.9,.05,.03)*brake;else if(lamp==4.)LIT+=vec3(.5,.012,.01)*brake;else if(lamp==6.)LIT+=vec3(1.1)*back;else if(lamp==2.)LIT+=vec3(.9);else if(lamp==7.)LIT+=base*.5;'
// Drawn in groups, every vehicle brings its own paint (and plate), second colour (and blend) and wheels (radius, spacing, turn, brake).
const GIVEN='attribute vec4 iPaint,iTrim,iWheel;varying vec4 vPaint,vTrim;varying float vBrake;\n#define wheel iWheel.xyz\n',TAKEN='varying vec4 vPaint,vTrim;varying float vBrake;\n#define paint vPaint.rgb\n#define plate vPaint.a\n#define trim vTrim.rgb\n#define brake vBrake\n#define back 0.\n#define grime (1.05+fract(vPaint.a*.37+.2)*1.1)\n#define age fract(vPaint.a*.618+.13)\n'

export function createTraffic({wear}){
 const sheet=marks(),plain=new T.MeshBasicMaterial()
 const turning=many=>`attribute vec4 tint,finish;attribute float axle;${many?GIVEN:'uniform vec3 wheel;'}varying vec4 vTint,vFinish;varying vec3 vP;varying vec2 vMark;
  vec2 turn(vec2 p){float c=cos(wheel.z),s=sin(wheel.z);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}\n`
 const vertex=(sh,many)=>{sh.vertexShader=turning(many)+sh.vertexShader
  .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nif(axle!=0.)objectNormal.yz=turn(objectNormal.yz);')
  .replace('#include <begin_vertex>','#include <begin_vertex>\nvTint=tint;vFinish=finish;vMark=uv;'+(many?'vPaint=iPaint;vTrim=iTrim;vBrake=iWheel.w;':'')+'if(axle!=0.)transformed.yz=turn(transformed.yz-vec2(wheel.x,axle*wheel.y))+vec2(wheel.x,axle*wheel.y);vP=transformed;')}
 function paintwork(many){
  const own={paint:{value:new T.Color()},trim:{value:new T.Color(1,1,1)},plate:{value:0},wheel:{value:new T.Vector3()},brake:{value:0},back:{value:0}}
  const m=new T.MeshStandardMaterial({roughness:1,metalness:1,side:many?T.DoubleSide:T.FrontSide});m.userData.own=own
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,many?{}:own,{marks:{value:sheet},pWear:{value:wear}});vertex(sh,many)
   sh.fragmentShader=(many?TAKEN:'#define grime 1.\nuniform vec3 paint,trim;uniform float plate,brake,back;')+'uniform sampler2D marks,pWear;varying vec4 vTint,vFinish;varying vec3 vP;varying vec2 vMark;\n'+sh.fragmentShader
    .replace('#include <map_fragment>',skin('float mottle=texture2D(pWear,vP.zy*.31+plate*.17).g,streak=texture2D(pWear,vP.zx*.23+plate*.11).g,glassy=step(rough,.05);',many,'dot(normalize(vNormal),viewMatrix[1].xyz)')+'\n    diffuseColor.rgb=base;')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.05,1.);').replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vFinish.w;reflectedLight.indirectSpecular*=vFinish.w;').replace('#include <metalnessmap_fragment>',`float metalnessFactor=${METAL};`)
    .replace('#include <emissivemap_fragment>',LAMPS.replaceAll('LIT','totalEmissiveRadiance'))
   if(many)sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','normal=normalize(normal+painted*(.015+.075*age)*(vec3(mottle,streak,texture2D(pWear,vP.zy*.83+plate*.29).g)-.5));') // small dents, seen in what the paint reflects
   if(many)sh.fragmentShader=sh.fragmentShader.replace('void main() {',SIMPLE+'void main() {').replace('#include <opaque_fragment>','if(vTrim.a>0.)outgoingLight=mix(outgoingLight,simple(base,roughnessFactor,metalnessFactor,vFinish.w,inverseTransformDirection(normal,viewMatrix),inverseTransformDirection(normalize(vViewPosition),viewMatrix),sunlit())+totalEmissiveRadiance,vTrim.a);\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey=()=>'photo-traffic'+!!many;return m
 }
 // The cheap paint for everything further off. A plain matt material lends it the shadow map.
 plain.side=T.DoubleSide // their shells are one sheet thick
 const distant=new T.MeshLambertMaterial({side:T.DoubleSide});distant.customProgramCacheKey=()=>'photo-traffic-far'
 distant.onBeforeCompile=sh=>{
  sh.uniforms.marks={value:sheet}
  sh.vertexShader='varying vec3 vN,vE;\n#include <common>\n#include <shadowmap_pars_vertex>\nvoid main() {\n#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n#include <worldpos_vertex>\n#include <shadowmap_vertex>\nvN=inverseTransformDirection(transformedNormal,viewMatrix);vE=inverseTransformDirection(-mvPosition.xyz,viewMatrix);\n}';vertex(sh,true)
  sh.fragmentShader=TAKEN+'uniform sampler2D marks;varying vec4 vTint,vFinish;varying vec3 vP,vN,vE;varying vec2 vMark;\n#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n'+skyGlow()+SIMPLE+
   `void main() {\n${skin('float mottle=.46+.16*sin(vP.z*1.9+plate*2.1)*sin(vP.y*4.3+plate),streak=.5+.14*sin(vP.z*3.1-vP.y*2.+plate*1.7),glassy=step(rough,.05);',true,'vN.y')}\nvec3 LIT=vec3(0.);${LAMPS}\ngl_FragColor=vec4(simple(base,clamp(rough,.05,1.),${METAL},vFinish.w,normalize(vN)*(gl_FrontFacing?1.:-1.),normalize(vE),sunlit())+LIT,1.);}`
 }
 // Clear glass: dark by what it absorbs, bright by what it reflects, so the sky shows on it at full strength.
 const pane=many=>{const m=new T.MeshStandardMaterial({color:0,roughness:.05,metalness:0,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})
  m.onBeforeCompile=sh=>{if(many)sh.uniforms.pWear={value:wear};else sh.uniforms.wheel={value:new T.Vector3()};vertex(sh,many);sh.fragmentShader=`varying vec4 vTint${many?',vTrim;varying vec3 vP;uniform sampler2D pWear':''};\n`+sh.fragmentShader.replace('#include <opaque_fragment>',`${many?'float film=texture2D(pWear,vec2(vP.x+vP.z,vP.y)*.53+vTrim.r).g;film*=film*.5;outgoingLight+=vec3(.16,.15,.13)*film;':''}gl_FragColor=vec4(outgoingLight,${many?'film*.35+':''}mix(${many?'vTrim.a':'.38'},${many?'max(vTrim.a,.88)':'.88'},step(.1,vTint.a)));`)};m.customProgramCacheKey=()=>'photo-pane'+!!many;return m}
 const glazing=pane(),tinted=pane(true) // the traffic's has a film of dust on it
 // A soft dark patch on the road under every vehicle, darkest under the sills.
 const patch=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:'varying vec2 at;void main(){at=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 at;void main(){vec2 q=smoothstep(vec2(1.),vec2(.45,.62),abs(at));gl_FragColor=vec4(.012,.013,.016,.8*q.x*q.y);}'})

 const geometry=a=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a.position,3));g.setAttribute('normal',new T.BufferAttribute(a.normal,4,true));g.setAttribute('tint',new T.BufferAttribute(a.tint,4,true));g.setAttribute('finish',new T.BufferAttribute(a.finish,4,true));g.setAttribute('uv',new T.BufferAttribute(a.uv,2,true));g.setAttribute('axle',new T.BufferAttribute(a.axle,1));g.setIndex(new T.BufferAttribute(a.index,1));g.computeBoundingSphere();return g}
 // levels[kind][1 close, 2 near, 3 down the street, 4 far]
 const levels=Array.from({length:KINDS},(_,k)=>k===TUK||k===BIKE||k===STOOD?null:{4:geometry(shape(k,4))}),wheels=levels.map((_,k)=>wheelOf(k))

 // A few blocks stand in for the three-wheeler and the motorbike until their shapes are built.
 const solid=(g,color,paint,rough,metal=0)=>{const n=g.attributes.position.count,put=v=>new Float32Array(n*4).map((_,i)=>v[i%4]);const o=new T.BufferGeometry();o.setAttribute('position',g.attributes.position);o.setAttribute('normal',g.attributes.normal);o.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));o.setAttribute('axle',new T.BufferAttribute(new Float32Array(n),1));o.setAttribute('tint',new T.BufferAttribute(put([Math.sqrt(color.r),Math.sqrt(color.g),Math.sqrt(color.b),paint]),4));o.setAttribute('finish',new T.BufferAttribute(put([rough,metal,0,1]),4));o.setIndex(g.index);return o}
 const block=(w,h,d,x,y,z,c,p=0,rough=.6)=>solid(new T.BoxGeometry(w,h,d).translate(x,y,z),new T.Color(c),p,rough)
 levels[TUK]={4:mergeGeometries([block(1.25,.62,1.7,0,.62,-.35,'#fff',1,.25),block(.8,.7,.6,0,.68,.75,'#fff',1,.25),block(1.28,.1,2,0,1.72,-.15,'#17181c'),block(1.2,.5,.1,0,1.3,-1.1,'#17181c'),block(.95,.5,.05,0,1.3,.85,'#0b1216',0,.05),block(.06,.9,.06,.58,1.25,-.1,'#17181c'),block(.06,.9,.06,-.58,1.25,-.1,'#17181c'),block(.14,.46,.46,.55,.24,-.85,'#0c0c0d',0,.9),block(.14,.46,.46,-.55,.24,-.85,'#0c0c0d',0,.9),block(.12,.44,.44,0,.24,.95,'#0c0c0d',0,.9)])}
 const frame=()=>[block(.26,.3,1,0,.78,-.05,'#fff',1,.3),block(.2,.3,.5,0,.48,0,'#17181c'),block(.09,.56,.5,0,.3,.66,'#0c0c0d',0,.9),block(.09,.56,.5,0,.3,-.66,'#0c0c0d',0,.9)]
 levels[BIKE]={4:mergeGeometries([...frame(),block(.42,.5,.24,0,1.16,-.13,'#fff',.36,.9),block(.6,.1,.4,0,1.15,.12,'#4a3022'),block(.4,.2,.55,0,.8,.02,'#26324a',0,.9),block(.24,.27,.29,0,1.5,-.02,'#0d0e10',0,.12)])};levels[STOOD]={4:mergeGeometries(frame()).rotateZ(-.17)}

 // One group for each kind and level: 0 glass, 1 and 2 full paint, 3 and 4 cheap paint. All share the vehicle's place, paint and wheels.
 const cars=new T.Group(),still=new T.Group(),moving=new T.Group(),skins=[tinted,paintwork(true),null,distant,distant],ROOM=[6,6,16,48,64];skins[2]=skins[1];moving.userData.reach=.001;cars.name='traffic'
 const grouped=(g,room)=>{const o=new T.BufferGeometry(),b=new T.InstancedInterleavedBuffer(new Float32Array(room*12),12);for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);b.setUsage(T.DynamicDrawUsage);['iPaint','iTrim','iWheel'].forEach((n,i)=>o.setAttribute(n,new T.InterleavedBufferAttribute(b,4,i*4)));o.boundingSphere=new T.Sphere(new T.Vector3(),5);return o}
 const many=(g,m,room,parent)=>{const o=new T.InstancedMesh(g,m,room);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;o.count=0;o.userData.reach=.001;parent.add(o);return o}
 const groups=levels.map(L=>ROOM.map((room,l)=>{const o=many(grouped(L[4],room),skins[l],room,cars);o.receiveShadow=l>0;o.renderOrder=l?l-6:5;return o})),shades=[still,moving].map(parent=>levels.map(L=>[3,4].map(l=>{const o=many(L[4],plain,l===3?10:60,parent);o.castShadow=true;o.layers.set(1);return o})))
 const patches=many(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2).translate(0,.012,0),patch,150,cars);patches.renderOrder=-7
 const ready=(k,l,g)=>{levels[k][l]=g;const from=groups[k][l];from.geometry=grouped(g,ROOM[l]);if(l>2)for(const set of shades)set[k][l-3].geometry=g}
 const builder=new Worker('nearby.js'),all=[TUK,KEI,BUS,HATCH,MICRO,BIKE,0,STOOD,LORRY,1,3,2],jobs=[...all.map(i=>[i,3]),...[TUK,BIKE,STOOD].map(i=>[i,4]),...all.map(i=>[i,2]),...all.map(i=>[i,1])].map(([i,level])=>({photo:true,i,level}))
 let left=jobs.length
 builder.onmessage=({data:{i,level,body,glass,wheel,done}})=>{if(wheel){wheels[i]=wheel;return ready(i,level,geometry(body))}if(!done){ready(i,level,geometry(body));if(glass)ready(i,0,geometry(glass))}if(!--left)builder.terminate()}
 builder.postMessage({models:true})
 for(const job of jobs)builder.postMessage(job)

 // Puts a vehicle into a group. Places are kept relative to a point near the player, because the map is too wide for a graphics chip's numbers.
 const home=new T.Vector3()
 function add(mesh,m,mix){
  const i=mesh.count;if(i>=mesh.instanceMatrix.count)return false
  const a=mesh.instanceMatrix.array,o=i*16,at=m.at,from=mesh.parent.position;for(let k=0;k<16;k++)a[o+k]=at[k];a[o+12]-=from.x;a[o+14]-=from.z;mesh.count++
  const extra=mesh.geometry.attributes.iPaint;if(extra){const b=extra.data.array,u=m.userData,j=i*12,w=wheels[u.kind],p=u.own.paint.value,t=u.trim;b[j]=p.r;b[j+1]=p.g;b[j+2]=p.b;b[j+3]=u.plate;b[j+4]=t.r;b[j+5]=t.g;b[j+6]=t.b;b[j+7]=mix;b[j+8]=w[0];b[j+9]=w[1];b[j+10]=u.turn;b[j+11]=u.brake}
  return true
 }
 const sent=mesh=>{mesh.visible=mesh.count>0;if(!mesh.visible)return;send(mesh.instanceMatrix,mesh.count);const b=mesh.geometry.attributes.iPaint?.data;if(b)send(b,mesh.count)}
 // Where it is drawn: its place (height included), which way it faces, its lean to the side, and `pitch`, nose up, on a slope.
 const at=(m,roll=0,pitch=m.pitch||0)=>{const k=SIZE[m.userData.kind],c=Math.cos(m.rotation.y),s=Math.sin(m.rotation.y),e=Math.cos(roll)*k,f=Math.sin(roll)*k,u=Math.cos(pitch),v=Math.sin(pitch),a=m.at,p=m.position;a[0]=c*e;a[1]=f;a[2]=-s*e;a[4]=-c*f*u-s*k*v;a[5]=e*u;a[6]=s*f*u-c*k*v;a[8]=s*k*u-c*f*v;a[9]=e*v;a[10]=c*k*u+s*f*v;a[12]=p.x;a[13]=p.y;a[14]=p.z}
 const seen=[];let full=26,close=14,asked=0

 let mine;const was=new T.Vector3()
 const fleet={geometry,paintwork,glazing,
  // The player's own vehicle, in place of the earlier model: one skin for the body, one for the wheels, clear glass, a plain shadow.
  own(sel,colour,chassis,axles){
   const {body,wheels,glass,shade,axle}=ownShape(sel),paint=paintwork(),u=paint.userData.own,put=(group,data,m)=>{const o=new T.Mesh(geometry(data),m);o.rotation.y=Math.PI;group.add(o);return o}
   chassis.clear();axles.clear();put(chassis,body,paint).receiveShadow=put(axles,wheels,paint).receiveShadow=true;if(glass)put(chassis,glass,glazing).renderOrder=5
   const o=put(chassis,shade,plain);o.castShadow=true;o.layers.set(1)
   u.paint.value.set(colour);u.plate.value=OWN+sel;u.wheel.value.set(...axle,0);mine=u
  },
  // Turns the player's wheels by the distance covered, backwards in reverse, and works the brake and reversing lamps.
  ride(p,v,brake){const d=Math.hypot(p.x-was.x,p.z-was.z);was.copy(p);if(d<3)mine.wheel.value.z=(mine.wheel.value.z+d*Math.sign(v)/mine.wheel.value.x)%6.28318;mine.brake.value+=((brake?1:.12)-mine.brake.value)*.3;mine.back.value=v<-.1?1:0},
  size:MIX.length,kind:slot=>MIX[slot%MIX.length],isBus:slot=>MIX[slot%MIX.length]===BUS,parked:[],stats:{},moving,meshes:[cars,still,moving],
  // Half width, height above the road, half length, for the mirrors.
  bulk:m=>BULK[m.userData.kind],
  // A vehicle is only a place, a kind and its colours. draw() below shows it.
  make(kind,seed){
   const list=LOOKS(kind),band=({[BUS]:BANDS,[LORRY]:BOARDS})[kind]||SHIRTS,r=BULK[kind]
   return {position:new T.Vector3(),rotation:{y:0},visible:false,at:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],userData:{kind,seed,own:{paint:{value:new T.Color(list[seed%list.length])}},trim:new T.Color(band[(kind===BUS?seed:seed*3)%band.length]),plate:seed*7%OWN,turn:seed%6,brake:0,level:0,reach:Math.hypot(r.x,r.y*.5,r.z)+1.2}}
  },
  place:at,
  // Shows every vehicle in view at the detail its distance asks for. Called once a frame, after the camera has moved.
  draw(cam,traffic,x,z,dt){
   cam.updateMatrixWorld();const e=cam.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1,fx=-e[8]/l,fz=-e[10]/l,wide=Math.tan(cam.fov*Math.PI/360)*cam.aspect*1.06,X=e[12],Z=e[14];let n=0
   home.set(Math.round(x/32)*32,0,Math.round(z/32)*32);cars.position.copy(home);moving.position.copy(home)
   for(const g of groups)for(const o of g)o.count=0;for(const g of shades[1])for(const o of g)o.count=0;patches.count=0
   const look=(m,limit)=>{const dx=m.position.x-X,dz=m.position.z-Z,far=Math.hypot(dx,dz);m.far=far;if(far>limit)return;const depth=dx*fx+dz*fz,r=m.userData.reach;if(depth>-r&&Math.abs(dx*fz-dz*fx)<Math.max(depth,0)*wide+r*1.5)seen[n++]=m}
   for(const {m} of traffic)if(m.visible){
    const u=m.userData,p=m.position,d=u.was?Math.hypot(p.x-u.was.x,p.z-u.was.z):0;(u.was||=new T.Vector3()).copy(p)
    // Wheels turn by the distance covered. The brake lamps light while standing.
    if(d<3)u.turn=(u.turn+d/(wheels[u.kind][0]*SIZE[u.kind]))%6.28318;u.brake+=((d<.01?1:0)-u.brake)*Math.min(1,dt*8)
    at(m);look(m,260);const ahead=(p.x-x)*fx+(p.z-z)*fz;if(ahead>-24&&ahead<100&&Math.abs((p.x-x)*fz-(p.z-z)*fx)<66)add(shades[1][u.kind][m.far<24?0:1],m)
   }
   for(const m of fleet.parked)if(m.visible)look(m,170)
   seen.length=n;seen.sort((a,b)=>a.far-b.far)
   // In a crowd the full paint draws in to the nearest few. It moves slowly, so nothing changes at once.
   const ease=(v,to)=>v+(to-v)*Math.min(1,dt*1.5);full=ease(full,Math.min(27,Math.max(13,seen[7]?.far??99)));close=ease(close,Math.min(14,Math.max(6.5,seen[3]?.far??99)))
   for(const m of seen){
    const u=m.userData,g=groups[u.kind],L=levels[u.kind],far=m.far,held=u.level;let l=far<close*(u.still?.75:1)+(held===1?.8:0)?1:far<full?2:far<(held===3?64:60)?3:4
    if(l===1&&!L[1])l=2
    u.level=l;if(!add(g[l],m,l<3?Math.min(1,Math.max(0,(far-full*.72)/(full*.26))):0)&&l<4)add(g[l===1?2:l+1],m,0)
    if(l===1&&L[0])add(g[0],m,Math.min(.985,Math.max(u.still?.9:.62,.62+.37*(far-close*.6)/(close*.38))))
    if(far<90&&add(patches,m)){const a=patches.instanceMatrix.array,o=(patches.count-1)*16,r=BULK[u.kind],w=u.kind===BIKE||u.kind===STOOD?.3:r.x*1.16,d=r.z*1.1;a[o]*=w;a[o+1]*=w;a[o+2]*=w;a[o+8]*=d;a[o+9]*=d;a[o+10]*=d}
   }
   for(const g of groups)for(const o of g)sent(o);for(const g of shades[1])for(const o of g)sent(o);sent(patches)
   // Shadows of standing vehicles are part of the kept shadow picture, so they only need a fresh list now and then.
   if((asked-=dt)<0){asked=.3;still.position.copy(home);for(const g of shades[0])for(const o of g)o.count=0;for(const m of fleet.parked){const ahead=(m.position.x-x)*fx+(m.position.z-z)*fz;if(ahead>-30&&ahead<105&&Math.abs((m.position.x-x)*fz-(m.position.z-z)*fx)<70)add(shades[0][m.userData.kind][m.far<26?0:1],m)}for(const g of shades[0])for(const o of g)sent(o)}
   Object.assign(fleet.stats,{seen:n,full:seen.filter(m=>m.userData.level<3).length,parked:fleet.parked.length,moving:traffic.filter(c=>c.m.visible).length})
  }
 }
 return fleet
}
