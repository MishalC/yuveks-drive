// Traffic for the photo look: detailed bodies near the player, own paint and plate for every vehicle, turning wheels, road dust.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {shape,wheelOf,own as ownShape,BUS,TUK,BIKE,HATCH,LORRY,STOOD} from './vehicle-data.js'

const BULK=[[.86,1.22,2.2],[.92,1.5,2.3],[.9,1.45,2.2],[.95,1.75,2.3],[1.15,2.6,4.8],[.62,1.5,1.25],[.35,1.3,1],[.74,1.25,1.7],[.9,1.9,2.6],[.35,1,1]].map(a=>new T.Vector3(...a))
const SIZE=[.93,.92,.92,.93,.96,1,1,1,1,1]
// What drives past, by slot. Three-wheelers are as common as cars here, and motorbikes thread between.
const MIX=[0,TUK,BIKE,HATCH,BUS,TUK,LORRY,2,TUK,BIKE,HATCH,BUS,TUK,0,3,1]
const PAINTS=['#eceae4','#eceae4','#b9bdc1','#8b9094','#2a2d31','#111214','#7d1a1c','#1f3a63','#d8d4c6','#5d6b62','#93825f','#a7332a']
const TUKS=['#b3201a','#1c5a9c','#1e7a44','#d9a514','#b3201a','#17806f'],BIKES=['#a3161a','#15171a','#1b4f96','#15171a','#7d1a1c'],BUSES=['#a81d1a','#e6e3da','#a81d1a','#dfe3e4'],LORRIES=['#e2e0d8','#2f5f9a','#d8b24a','#e2e0d8']
// The second colour: a bus's window band, a lorry's boards, a rider's shirt.
const BANDS=['#e3d8b8','#1d4f93','#e8dfc6','#175a47'],BOARDS=['#541a17','#1f3f35','#6b4a22','#2a4160'],SHIRTS=['#dcdad2','#3b587c','#7c2f35','#c9b489','#4d6b58','#22252b']
const LOOKS=k=>({[TUK]:TUKS,[BUS]:BUSES,[BIKE]:BIKES,[STOOD]:BIKES,[LORRY]:LORRIES})[k]||PAINTS,SECOND=k=>({[BUS]:BANDS,[BIKE]:SHIRTS})[k]||BOARDS
const PLATES=['CAB-4821','KX-7306','CBF-1947','PH-5520','CAR-8813','AAE-3072','QY-2645','CBB-9108','KI-0436','ABH-6259','NC-7714','CAD-1380','CBL-4271','CAH-0924','BFK-3196','ABJ-0427'],OWN=12

function marks(){
 const c=document.createElement('canvas');c.width=1024;c.height=2048;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle'
 PLATES.forEach((p,i)=>{for(const rear of [0,1]){
  const k=i*2+rear,X=k%4*256,Y=(k>>2)*128;g.fillStyle=rear?'#f0b90f':'#eeeeea';g.fillRect(X,Y,256,128);g.strokeStyle='#15161a';g.lineWidth=6;g.strokeRect(X+6,Y+6,244,116)
  g.fillStyle='#15161a';g.font='bold 30px Arial';g.fillText('WP',X+36,Y+66);g.font='900 58px "Arial Narrow",Arial';g.fillText(p,X+155,Y+68,168)
 }})
 ;[['100','පානදුර  PANADURA'],['155','MATTAKKULIYA  මට්ටක්කුලිය']].forEach(([n,t],i)=>{const Y=1024+i*128;g.fillStyle='#f4f1e6';g.fillRect(0,Y,1024,128);g.fillStyle='#b3161a';g.fillRect(0,Y,210,128);g.fillStyle='#fff';g.font='900 92px Arial';g.fillText(n,105,Y+68);g.fillStyle='#15161a';g.font='900 66px Arial, LocalSI';g.fillText(t,617,Y+68,780)})
 g.fillStyle='#000';g.fillRect(0,1280,1024,128);g.fillStyle='#fff';g.font='700 80px Arial';g.letterSpacing='8px';g.fillText('SORENTO',262,1348);g.fillText('ALTO',774,1348);g.letterSpacing='0px'
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}

export function createTraffic({wear}){
 const sheet=marks(),plain=new T.MeshBasicMaterial()
 const vertex=sh=>{sh.vertexShader=`attribute vec4 tint,finish;attribute float axle;uniform vec3 wheel;varying vec4 vTint,vFinish;varying vec3 vP;varying vec2 vMark;
  vec2 turn(vec2 p){float c=cos(wheel.z),s=sin(wheel.z);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}\n`+sh.vertexShader
  .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nif(axle!=0.)objectNormal.yz=turn(objectNormal.yz);')
  .replace('#include <begin_vertex>','#include <begin_vertex>\nvTint=tint;vFinish=finish;vMark=uv;if(axle!=0.)transformed.yz=turn(transformed.yz-vec2(wheel.x,axle*wheel.y))+vec2(wheel.x,axle*wheel.y);vP=transformed;')}
 function paintwork(){
  const own={paint:{value:new T.Color()},trim:{value:new T.Color(1,1,1)},plate:{value:0},wheel:{value:new T.Vector3()},brake:{value:0},back:{value:0}}
  const m=new T.MeshStandardMaterial({roughness:1,metalness:1});m.userData.own=own
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,own,{marks:{value:sheet},pWear:{value:wear}});vertex(sh)
   sh.fragmentShader='uniform vec3 paint,trim;uniform float plate,brake,back;uniform sampler2D marks,pWear;varying vec4 vTint,vFinish;varying vec3 vP;varying vec2 vMark;\n'+sh.fragmentShader
    .replace('#include <map_fragment>',`vec3 base=vTint.rgb*vTint.rgb;float painted=step(.5,vTint.a),rough=vFinish.x,lamp=floor(vFinish.z*15.+.5);base*=mix(vec3(1.),paint,painted)*mix(vec3(1.),trim,step(.3,vTint.a)*(1.-painted));
    if(vMark.y>.52&&vMark.y<.7){float t=texture2D(marks,vec2((1.-vMark.x+step(12.5,plate))*.5,(5.+clamp((vMark.y-.5625)*16.,.02,.98))*.0625)).r;base=mix(base,vec3(.5,.51,.53),t);rough=mix(rough,.3,t);}
    else if(max(vMark.x,vMark.y)>.004){vec2 q;
     if(vMark.y>.9){float k=plate*2.+step(vP.z,0.);q=vec2((mod(k,4.)+1.-fract(vMark.x*4.))*.25,1.-(floor(k/4.)+1.-clamp((vMark.y-.9375)*16.,.02,.98))*.0625);}
     else q=vec2(1.-(vMark.x-.0156)/.9844,(clamp((vMark.y-.4375)*16.,.02,.98)+6.+mod(plate,2.))*.0625);
     base*=texture2D(marks,q).rgb;}
    // Dust settles low on the body and as a thin film on top. It dulls the shine where it lies.
    float mottle=texture2D(pWear,vP.zy*.31+plate*.17).g,streak=texture2D(pWear,vP.zx*.23+plate*.11).g,glassy=step(rough,.05);
    float low=smoothstep(.85,.1,vP.y)*(.08+.55*mottle*mottle)*(1.-.75*step(rough,.8)*step(.7,rough)),film=.035*streak*step(.2,vP.y);float dust=(low+film)*(1.-.6*glassy)*(1.-.5*step(.5,lamp));
    base=mix(base,vec3(.2,.168,.125),dust*.6);rough=mix(rough+.02*mottle,.88,smoothstep(.04,.9,dust)*.8);
    diffuseColor.rgb=base;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.05,1.);').replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vFinish.w;reflectedLight.indirectSpecular*=vFinish.w;').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(vFinish.y,.34*(1.-smoothstep(.45,.8,min(paint.r,min(paint.g,paint.b)))*.75),painted)*(1.-dust*.7);')
    .replace('#include <emissivemap_fragment>','if(lamp==5.)totalEmissiveRadiance+=vec3(1.9,.05,.03)*brake;else if(lamp==4.)totalEmissiveRadiance+=vec3(.5,.012,.01)*brake;else if(lamp==6.)totalEmissiveRadiance+=vec3(1.1)*back;else if(lamp==2.)totalEmissiveRadiance+=vec3(.9);else if(lamp==7.)totalEmissiveRadiance+=base*.5;')
  }
  m.customProgramCacheKey=()=>'photo-traffic';return m
 }
 // Clear glass: dark by what it absorbs, bright by what it reflects, so the sky shows on it at full strength.
 const glazing=new T.MeshStandardMaterial({color:0,roughness:.05,metalness:0,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})
 glazing.onBeforeCompile=sh=>{sh.uniforms.wheel={value:new T.Vector3()};vertex(sh);sh.fragmentShader='varying vec4 vTint;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,mix(.38,.88,step(.1,vTint.a)));')}

 const geometry=a=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a.position,3));g.setAttribute('normal',new T.BufferAttribute(a.normal,4,true));g.setAttribute('tint',new T.BufferAttribute(a.tint,4,true));g.setAttribute('finish',new T.BufferAttribute(a.finish,4,true));g.setAttribute('uv',new T.BufferAttribute(a.uv,2,true));g.setAttribute('axle',new T.BufferAttribute(a.axle,1));g.setIndex(new T.BufferAttribute(a.index,1));g.computeBoundingSphere();return g}
 // levels[kind][1 near, 2 middle, 3 far]
 const levels=[0,1,2,3,BUS,0,0,HATCH,LORRY].map((i,k)=>k&&!i?null:{3:geometry(shape(i,3))}),clear=[],wheels=[0,1,2,3,BUS,TUK,BIKE,HATCH,LORRY,STOOD].map(wheelOf)

 // A few blocks stand in for the three-wheeler far away.
 const solid=(g,color,paint,rough,metal=0)=>{const n=g.attributes.position.count,put=v=>new Float32Array(n*4).map((_,i)=>v[i%4]);const o=new T.BufferGeometry();o.setAttribute('position',g.attributes.position);o.setAttribute('normal',g.attributes.normal);o.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));o.setAttribute('axle',new T.BufferAttribute(new Float32Array(n),1));o.setAttribute('tint',new T.BufferAttribute(put([Math.sqrt(color.r),Math.sqrt(color.g),Math.sqrt(color.b),paint]),4));o.setAttribute('finish',new T.BufferAttribute(put([rough,metal,0,1]),4));o.setIndex(g.index);return o}
 const block=(w,h,d,x,y,z,c,p=0,rough=.6)=>solid(new T.BoxGeometry(w,h,d).translate(x,y,z),new T.Color(c),p,rough)
 levels[TUK]={3:mergeGeometries([block(1.25,.62,1.7,0,.62,-.35,'#fff',1,.25),block(.8,.7,.6,0,.68,.75,'#fff',1,.25),block(1.28,.1,2,0,1.72,-.15,'#17181c'),block(1.2,.5,.1,0,1.3,-1.1,'#17181c'),block(.95,.5,.05,0,1.3,.85,'#0b1216',0,.05),block(.06,.9,.06,.58,1.25,-.1,'#17181c'),block(.06,.9,.06,-.58,1.25,-.1,'#17181c'),block(.14,.46,.46,.55,.24,-.85,'#0c0c0d',0,.9),block(.14,.46,.46,-.55,.24,-.85,'#0c0c0d',0,.9),block(.12,.44,.44,0,.24,.95,'#0c0c0d',0,.9)])}
 const frame=()=>[block(.26,.3,1,0,.78,-.05,'#fff',1,.3),block(.2,.3,.5,0,.48,0,'#17181c'),block(.09,.56,.5,0,.3,.66,'#0c0c0d',0,.9),block(.09,.56,.5,0,.3,-.66,'#0c0c0d',0,.9)]
 levels[BIKE]={3:mergeGeometries([...frame(),block(.42,.5,.24,0,1.16,-.13,'#fff',.36,.9),block(.6,.1,.4,0,1.15,.12,'#4a3022'),block(.4,.2,.55,0,.8,.02,'#26324a',0,.9),block(.24,.27,.29,0,1.5,-.02,'#0d0e10',0,.12)])};levels[STOOD]={3:mergeGeometries(frame()).rotateZ(-.17)}
 const builder=new Worker('nearby.js'),jobs=[2,1].flatMap(level=>[0,TUK,BUS,BIKE,HATCH,LORRY,STOOD,1,2,3].map(i=>({photo:true,i,level})))
 builder.onmessage=({data:{i,level,body,glass}})=>{levels[i][level]=geometry(body);if(glass)clear[i]=geometry(glass);jobs.length?builder.postMessage(jobs.shift()):builder.terminate()}
 builder.postMessage(jobs.shift())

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
  isBus:slot=>MIX[slot%16]===BUS,
  // Half width, height above the road, half length, for the mirrors.
  bulk:m=>BULK[m.userData.kind],
  make(blob){
   const m=new T.Group(),body=new T.Mesh(levels[0][3],paintwork()),pane=new T.Mesh(levels[0][3],glazing);shade=new T.Mesh(levels[0][3],plain);body.receiveShadow=shade.castShadow=true;shade.layers.set(1);pane.visible=false;pane.renderOrder=5
   m.add(body);blob(m);m.add(pane,shade);m.visible=false;m.userData={level:3,kind:-1,own:body.material.userData.own};return m
  },
  // Gives a vehicle its type, colour and plate.
  dress(m,kind,seed){
   const u=m.userData,own=u.own;if(u.kind===kind&&u.seed===seed)return
   u.kind=kind;u.seed=seed;u.level=0;m.scale.setScalar(SIZE[kind]);const list=LOOKS(kind),band=SECOND(kind)
   own.paint.value.set(list[seed%list.length]);own.trim.value.set(band[seed*3%band.length]);own.plate.value=seed*7%OWN;own.wheel.value.set(...wheels[kind],0);m.children[1].scale.set(...kind===TUK?[.5,.55]:kind===BUS?[.8,1.95]:kind===BIKE||kind===STOOD?[.24,.42]:kind===LORRY?[.66,1.02]:kind===HATCH?[.62,.72]:[.8,.95],1)
  },
  slot(m,i){fleet.dress(m,MIX[i%16],i*5+3)},
  parked(m,X,Z){const h=Math.abs(Math.round(X*13+Z*7));fleet.dress(m,[HATCH,1,0,3,TUK,STOOD,HATCH][h%7],h)},
  // Picks the detail for the distance. The bands overlap a little so a vehicle does not flicker between two.
  detail(m,far){
   const u=m.userData,L=levels[u.kind],held=u.level;let want=far<(held===1?19:16)?1:far<(held&&held<3?50:45)?2:3
   while(want<3&&!L[want])want++
   if(want!==held||m.children[0].geometry!==L[want]){u.level=want;m.children[0].geometry=L[want];m.children[3].geometry=want===1&&L[2]||L[3]}
   const pane=m.children[2];pane.visible=want===1&&!!clear[u.kind];if(pane.visible)pane.geometry=clear[u.kind];m.children[1].visible=far<75
  },
  // Turns the wheels by the distance covered and lights the brakes while standing.
  roll(m,dt){
   const u=m.userData,own=u.own,p=m.position,d=u.was?Math.hypot(p.x-u.was.x,p.z-u.was.z):0;(u.was||=new T.Vector3()).copy(p)
   if(d<3)own.wheel.value.z=(own.wheel.value.z+d/(own.wheel.value.x*m.scale.x))%6.28318
   own.brake.value+=((d<.01?1:0)-own.brake.value)*Math.min(1,dt*8)
  }
 }
 return fleet
}
