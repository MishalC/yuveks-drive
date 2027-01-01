// Traffic for the photo look: detailed bodies near the player, own paint and plate for every vehicle, turning wheels, road dust.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {shape,wheelOf,TUK} from './vehicle-data.js'

const SIZE=[.93,.92,.92,.93,.93,1]
// What drives past, by slot. Three-wheelers are as common as cars here.
const MIX=[0,TUK,3,1,4,TUK,0,2,TUK,1,0,4,TUK,0,3,1]
const PAINTS=['#eceae4','#eceae4','#b9bdc1','#8b9094','#2a2d31','#111214','#7d1a1c','#1f3a63','#d8d4c6','#5d6b62','#93825f','#a7332a']
const TUKS=['#b3201a','#1c5a9c','#1e7a44','#d9a514','#b3201a','#17806f'],BUSES=['#b3241f','#e6e3da','#b3241f','#d9d2bd']
const PLATES=['CAB-4821','KX-7306','CBF-1947','PH-5520','CAR-8813','AAE-3072','QY-2645','CBB-9108','KI-0436','ABH-6259','NC-7714','CAD-1380']

function marks(){
 const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle'
 PLATES.forEach((p,i)=>{for(const rear of [0,1]){
  const k=i*2+rear,X=k%4*256,Y=(k>>2)*128;g.fillStyle=rear?'#f0b90f':'#eeeeea';g.fillRect(X,Y,256,128);g.strokeStyle='#15161a';g.lineWidth=6;g.strokeRect(X+6,Y+6,244,116)
  g.fillStyle='#15161a';g.font='bold 34px Arial';g.fillText('WP',X+36,Y+66);g.font='900 58px "Arial Narrow",Arial';g.fillText(p,X+150,Y+68,182)
 }})
 ;[['100','පානදුර  PANADURA'],['155','MATTAKKULIYA  මට්ටක්කුලිය']].forEach(([n,t],i)=>{const Y=768+i*128;g.fillStyle='#f4f1e6';g.fillRect(0,Y,1024,128);g.fillStyle='#b3161a';g.fillRect(0,Y,210,128);g.fillStyle='#fff';g.font='900 92px Arial';g.fillText(n,105,Y+68);g.fillStyle='#15161a';g.font='900 66px Arial, LocalSI';g.fillText(t,617,Y+68,780)})
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}

export function createTraffic({wear}){
 const sheet=marks(),plain=new T.MeshBasicMaterial()
 const vertex=sh=>{sh.vertexShader=`attribute vec4 tint,finish;attribute float axle;uniform vec3 wheel;varying vec4 vTint,vFinish;varying vec3 vP;varying vec2 vMark;
  vec2 turn(vec2 p){float c=cos(wheel.z),s=sin(wheel.z);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}\n`+sh.vertexShader
  .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nif(axle!=0.)objectNormal.yz=turn(objectNormal.yz);')
  .replace('#include <begin_vertex>','#include <begin_vertex>\nvTint=tint;vFinish=finish;vMark=uv;if(axle!=0.)transformed.yz=turn(transformed.yz-vec2(wheel.x,axle*wheel.y))+vec2(wheel.x,axle*wheel.y);vP=transformed;')}
 function paintwork(){
  const own={paint:{value:new T.Color()},plate:{value:0},wheel:{value:new T.Vector3()},brake:{value:0}}
  const m=new T.MeshStandardMaterial({roughness:1,metalness:1});m.userData.own=own
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,own,{marks:{value:sheet},pWear:{value:wear}});vertex(sh)
   sh.fragmentShader='uniform vec3 paint;uniform float plate,brake;uniform sampler2D marks,pWear;varying vec4 vTint,vFinish;varying vec3 vP;varying vec2 vMark;\n'+sh.fragmentShader
    .replace('#include <map_fragment>',`vec3 base=vTint.rgb*vTint.rgb;float painted=step(.5,vTint.a),rough=vFinish.x,lamp=floor(vFinish.z*15.+.5);base*=mix(vec3(1.),paint,painted);
    if(max(vMark.x,vMark.y)>.004){vec2 q;
     if(vMark.y>.9){float k=plate*2.+step(vP.z,0.);q=vec2((mod(k,4.)+1.-fract(vMark.x*4.))*.25,1.-(floor(k/4.)+1.-clamp((vMark.y-.9375)*16.,.02,.98))*.125);}
     else q=vec2(1.-(vMark.x-.0156)/.9844,(clamp((vMark.y-.4375)*16.,.02,.98)+mod(plate,2.))*.125);
     base*=texture2D(marks,q).rgb;}
    // Dust settles low on the body and as a thin film on top. It dulls the shine where it lies.
    float mottle=texture2D(pWear,vP.zy*.31+plate*.17).g,streak=texture2D(pWear,vP.zx*.23+plate*.11).g,glassy=step(rough,.05);
    float low=smoothstep(.85,.1,vP.y)*(.08+.55*mottle*mottle)*(1.-.75*step(rough,.8)*step(.7,rough)),film=.035*streak*step(.2,vP.y);float dust=(low+film)*(1.-.6*glassy)*(1.-.5*step(.5,lamp));
    base=mix(base,vec3(.2,.168,.125),dust*.6);rough=mix(rough+.02*mottle,.88,smoothstep(.04,.9,dust)*.8);
    diffuseColor.rgb=base;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(vFinish.y,.34*(1.-smoothstep(.45,.8,min(paint.r,min(paint.g,paint.b)))*.75),painted)*(1.-dust*.7);')
    .replace('#include <emissivemap_fragment>','if(lamp==5.)totalEmissiveRadiance+=vec3(1.9,.05,.03)*brake;else if(lamp==4.)totalEmissiveRadiance+=vec3(.5,.012,.01)*brake;else if(lamp==2.)totalEmissiveRadiance+=vec3(.9);else if(lamp==7.)totalEmissiveRadiance+=base*.5;')
  }
  m.customProgramCacheKey=()=>'photo-traffic';return m
 }
 // Clear glass: dark by what it absorbs, bright by what it reflects, so the sky shows on it at full strength.
 const glazing=new T.MeshStandardMaterial({color:0,roughness:.05,metalness:0,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})
 glazing.onBeforeCompile=sh=>{sh.uniforms.wheel={value:new T.Vector3()};vertex(sh);sh.fragmentShader='varying vec4 vTint;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,mix(.38,.88,step(.1,vTint.a)));')}

 const geometry=a=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a.position,3));g.setAttribute('normal',new T.BufferAttribute(a.normal,4,true));g.setAttribute('tint',new T.BufferAttribute(a.tint,4,true));g.setAttribute('finish',new T.BufferAttribute(a.finish,4,true));g.setAttribute('uv',new T.BufferAttribute(a.uv,2,true));g.setAttribute('axle',new T.BufferAttribute(a.axle,1));g.setIndex(new T.BufferAttribute(a.index,1));g.computeBoundingSphere();return g}
 // levels[kind][1 near, 2 middle, 3 far]
 const levels=[0,1,2,3,4].map(i=>({3:geometry(shape(i,3))})),clear=[],wheels=[0,1,2,3,4,TUK].map(wheelOf)

 // A few blocks stand in for the three-wheeler far away.
 const solid=(g,color,paint,rough,metal=0)=>{const n=g.attributes.position.count,put=v=>new Float32Array(n*4).map((_,i)=>v[i%4]);const o=new T.BufferGeometry();o.setAttribute('position',g.attributes.position);o.setAttribute('normal',g.attributes.normal);o.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));o.setAttribute('axle',new T.BufferAttribute(new Float32Array(n),1));o.setAttribute('tint',new T.BufferAttribute(put([Math.sqrt(color.r),Math.sqrt(color.g),Math.sqrt(color.b),paint]),4));o.setAttribute('finish',new T.BufferAttribute(put([rough,metal,0,1]),4));o.setIndex(g.index);return o}
 const block=(w,h,d,x,y,z,c,p=0,rough=.6)=>solid(new T.BoxGeometry(w,h,d).translate(x,y,z),new T.Color(c),p,rough)
 levels[TUK]={3:mergeGeometries([block(1.25,.62,1.7,0,.62,-.35,'#fff',1,.25),block(.8,.7,.6,0,.68,.75,'#fff',1,.25),block(1.28,.1,2,0,1.72,-.15,'#17181c'),block(1.2,.5,.1,0,1.3,-1.1,'#17181c'),block(.95,.5,.05,0,1.3,.85,'#0b1216',0,.05),block(.06,.9,.06,.58,1.25,-.1,'#17181c'),block(.06,.9,.06,-.58,1.25,-.1,'#17181c'),block(.14,.46,.46,.55,.24,-.85,'#0c0c0d',0,.9),block(.14,.46,.46,-.55,.24,-.85,'#0c0c0d',0,.9),block(.12,.44,.44,0,.24,.95,'#0c0c0d',0,.9)])}
 const builder=new Worker('nearby.js'),jobs=[2,1].flatMap(level=>[0,TUK,1,2,3,4].map(i=>({photo:true,i,level})))
 builder.onmessage=({data:{i,level,body,glass}})=>{levels[i][level]=geometry(body);if(glass)clear[i]=geometry(glass);jobs.length?builder.postMessage(jobs.shift()):builder.terminate()}
 builder.postMessage(jobs.shift())

 const fleet={
  // One plain copy casts the shadow for all the parts of the player's vehicle.
  shade(group){
   const parts=group.children.filter(o=>o.isMesh&&o.castShadow).map(o=>{o.castShadow=false;const g=new T.BufferGeometry();g.setAttribute('position',o.geometry.attributes.position);g.setIndex(o.geometry.index||[...Array(g.attributes.position.count).keys()]);return g.clone().applyMatrix4(o.matrix)});if(!parts.length)return
   const o=new T.Mesh(mergeGeometries(parts),plain);o.castShadow=true;o.layers.set(1);group.add(o)
  },
  // The same road dust, lighter, on the player's own vehicle.
  dust(group){
   group.updateMatrixWorld(true);const box=new T.Box3().setFromObject(group),foot=box.min.y,inverse=new T.Matrix4().copy(group.matrixWorld).invert()
   group.traverse(o=>{if(!o.isMesh||!o.material.isMeshStandardMaterial||o.material.map||o.material.transparent||o.material.emissiveIntensity>1)return
    const m=o.material=o.material.clone(),place=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{pWear:{value:wear},place:{value:place},foot:{value:foot-group.position.y}})
     sh.vertexShader='uniform mat4 place;varying vec3 vP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(place*vec4(position,1.)).xyz;')
     sh.fragmentShader='uniform sampler2D pWear;uniform float foot;varying vec3 vP;float dust;\n'+sh.fragmentShader
      .replace('#include <map_fragment>','{float h=vP.y-foot,mottle=texture2D(pWear,vP.zy*.31+.37).g;dust=smoothstep(.75,.08,h)*(.05+.4*mottle*mottle)+.03*texture2D(pWear,vP.zx*.23).g*step(.2,h);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.168,.125),dust*.5);}')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.88,smoothstep(.04,.9,dust)*.8);').replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-dust*.7);')}
    m.customProgramCacheKey=()=>'photo-own'})
  },
  isBus:slot=>MIX[slot%16]===4,
  make(blob){
   const m=new T.Group(),body=new T.Mesh(levels[0][3],paintwork()),pane=new T.Mesh(levels[0][3],glazing);shade=new T.Mesh(levels[0][3],plain);body.receiveShadow=shade.castShadow=true;shade.layers.set(1);pane.visible=false;pane.renderOrder=5
   m.add(body);blob(m);m.add(pane,shade);m.visible=false;m.userData={level:3,kind:-1,own:body.material.userData.own};return m
  },
  // Gives a vehicle its type, colour and plate.
  dress(m,kind,seed){
   const u=m.userData,own=u.own;if(u.kind===kind&&u.seed===seed)return
   u.kind=kind;u.seed=seed;u.level=0;m.scale.setScalar(SIZE[kind]);const list=kind===TUK?TUKS:kind===4?BUSES:PAINTS
   own.paint.value.set(list[seed%list.length]);own.plate.value=seed*7%PLATES.length;own.wheel.value.set(...wheels[kind],0);m.children[1].scale.set(kind===TUK?.5:.8,kind===4?2.1:kind===TUK?.55:.95,1)
  },
  slot(m,i){fleet.dress(m,MIX[i%16],i*5+3)},
  parked(m,X,Z){const h=Math.abs(Math.round(X*13+Z*7));fleet.dress(m,[0,1,0,3,TUK,2,0][h%7],h)},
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
