// The player's own vehicle for the photo look: a model made in Blender by cars-blender.py, with paint under a clear coat that
// shows the sky and the street going by, lamps with depth behind their lenses, tinted glass, and shade baked into every gap.
// A vehicle without a file here keeps the model from vehicle-data.js.
import * as T from 'three'
import {sunDirection,SUN as LIGHT} from './look.js'

const FILES=['suv','hatch','bike','tuk'],PLATES=['CBL-4271','CAH-0924','BFK-3196','ABJ-0427']

// Same plate as the traffic's, drawn larger because the camera is always close to it. White in front, yellow behind.
function plates(text){
 const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle'
 for(const rear of [0,1]){g.setTransform(2,0,0,2,rear*512,0);g.fillStyle=rear?'#f0b90f':'#eeeeea';g.fillRect(0,0,256,128);g.strokeStyle='#15161a';g.lineWidth=4;g.beginPath();g.roundRect(7,7,242,114,9);g.stroke()
  g.fillStyle='#15161a';g.font='bold 30px Arial';g.fillText('WP',36,66);g.font='900 58px "Arial Narrow",Arial';g.fillText(text,155,68,168)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
// The packed file: numbers are stored as steps from the one before, high and low bytes apart.
function unpack(buffer){
 const size=new DataView(buffer).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size))),all=new Uint8Array(buffer,4+size),out={}
 for(const [name,[from,n,m]] of Object.entries(head.parts)){
  let at=from;const wide=k=>{const v=new Uint16Array(k);for(let i=0;i<k;i++)v[i]=all[at+i]|all[at+k+i]<<8;at+=k*2;return v}
  const pos=new Int16Array(wide(n*3).buffer),oct=new Int16Array(wide(n*2).buffer);for(const [a,each] of [[pos,3],[oct,2]])for(let e=0;e<each;e++)for(let i=1;i<n;i++)a[e*n+i]+=a[e*n+i-1]
  const bytes=()=>{const o=new Uint8Array(n*4);for(let e=0;e<4;e++)for(let i=0,v=0;i<n;i++){v=v+all[at+e*n+i]&255;o[i*4+e]=v}at+=n*4;return o},tint=bytes(),finish=bytes()
  const index=wide(m);for(let i=0,v=0;i<m;i++){const z=index[i];v=v+((z>>>1)^-(z&1))&65535;index[i]=v}
  const position=new Float32Array(n*3),normal=new Int16Array(n*4)
  for(let i=0;i<n;i++){for(let e=0;e<3;e++)position[i*3+e]=pos[e*n+i]/1e4
   let x=oct[i]/32767,z=oct[n+i]/32767;const y=1-Math.abs(x)-Math.abs(z);if(y<0){const a=(1-Math.abs(z))*(x<0?-1:1);z=(1-Math.abs(x))*(z<0?-1:1);x=a}
   const l=32767/Math.hypot(x,y,z);normal[i*4]=x*l;normal[i*4+1]=y*l;normal[i*4+2]=z*l}
  out[name]={position,normal,tint,finish,index}
 }
 return {head,parts:out}
}
export const load=async name=>{const r=await fetch(`photo/own-${name}.bin`);if(!r.ok)throw Error(r.status);return unpack(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
// One wheel, set down at every [x, y, z, turned] place.
function wheels({position,normal,tint,finish,index},places){
 const n=position.length/3,k=places.length,P=new Float32Array(n*3*k),N=new Int16Array(n*4*k),t=new Uint8Array(n*4*k),f=new Uint8Array(n*4*k),axle=new Float32Array(n*k),I=new (n*k>65535?Uint32Array:Uint16Array)(index.length*k)
 places.forEach(([x,y,z,turned],w)=>{const s=turned?-1:1,o=w*n
  for(let i=0;i<n;i++){P[(o+i)*3]=position[i*3]*s+x;P[(o+i)*3+1]=position[i*3+1]+y;P[(o+i)*3+2]=position[i*3+2]*s+z;N[(o+i)*4]=normal[i*4]*s;N[(o+i)*4+1]=normal[i*4+1];N[(o+i)*4+2]=normal[i*4+2]*s;axle[o+i]=finish[i*4+1]===254?0:Math.sign(z)}
  t.set(tint,o*4);f.set(finish,o*4);for(let i=0;i<index.length;i++)I[w*index.length+i]=index[i]+o})
 return {position:P,normal:N,tint:t,finish:f,axle,index:I}
}
const geometry=a=>{const g=new T.BufferGeometry(),n=a.position.length/3;g.setAttribute('position',new T.BufferAttribute(a.position,3));g.setAttribute('normal',new T.BufferAttribute(a.normal,4,true));g.setAttribute('tint',new T.BufferAttribute(a.tint,4,true));g.setAttribute('finish',new T.BufferAttribute(a.finish,4,true));if(a.axle)g.setAttribute('axle',new T.BufferAttribute(a.axle,1));g.setIndex(new T.BufferAttribute(a.index,1));g.computeBoundingSphere();return g}

const N=v=>v.toFixed(5),SUN=`vec3(${sunDirection.toArray().map(N).join()})`
// What shiny parts show of the street: fronts and trees along both sides, road and pavement below, and the real sky above them.
const around=`
uniform vec4 way;uniform float along;
float dice(float n){return fract(sin(n*12.9898)*43758.5453);}
vec3 street(vec3 d,float blur,vec3 sky){
 float s=d.x*way.y-d.z*way.x,l=d.x*way.x+d.z*way.y,e=s<0.?-1.:1.,soft=.35+blur*9.;vec3 sunny=vec3(${LIGHT.map(v=>N(v/Math.PI)).join()});
 // The road and the pavement, darker close by where the vehicle keeps the sky off them.
 float t=(vP.y+.15)/max(-d.y,.015),off=abs(s*t+way.w);
 vec3 low=mix(vec3(.068,.069,.07),vec3(.24,.22,.19),smoothstep(-soft*.3,soft*.3,off-way.z));low=mix(low,vec3(.5),(1.-smoothstep(.06,.1+blur,abs(off-way.z+.5)))*.7*(1.-smoothstep(.0,.3,blur)));
 low*=(sunny*${N(sunDirection.y)}+.42)*(1.-.72*exp(-t*.55));
 // The fronts: a row of plots of different heights, some of them trees, some empty.
 float w=max(way.z+3.5-way.w*e,3.)/max(abs(s),.02),y=vP.y+d.y*w,q=along+l*w,c=floor(q/8.),k=dice(c+e*31.),m=dice(c+e*57.),tall=m<.16?0.:3.2+8.5*k*k,tree=step(.72,m);
 float edge=abs(fract(q/8.)-.5)*2.;tall-=tree*(1.5*edge*edge+.8*dice(floor(q*1.7)))+smoothstep(.93,1.,edge)*1.2;
 vec3 n=vec3(-e*way.y,0.,e*way.x),a=mix(vec3(.5,.47,.41),mix(vec3(.55,.34,.24),vec3(.34,.42,.46),dice(c+9.)),dice(c+5.));
 float panes=step(.3,fract(q/2.7))*step(.35,fract(y/3.1))*step(3.2,y);a*=1.-.72*panes*(1.-smoothstep(.1,.4,blur));a*=mix(.42,1.,smoothstep(2.4,3.2,y));a=mix(a,vec3(.05,.08,.025),tree);
 vec3 wall=a*(sunny*max(dot(n,${SUN}),0.)+.34);
 // Far along the street everything runs into a low hazy line.
 float far=smoothstep(28.,140.,w);wall=mix(wall,sky*.55,far*.8);
 float up=smoothstep(-.5,.5,(tall-y)/(soft*(1.+w*.05)))*step(.5,tall);
 vec3 high=mix(sky,wall,up*(1.-.5*far));
 return mix(high,low,smoothstep(.015+blur*.3,-.015-blur*.3,d.y));
}
`
const reflect_=sh=>{const k='envmap_physical_pars_fragment',line='return envMapColor.rgb * envMapIntensity;',chunk=T.ShaderChunk[k],at=chunk.lastIndexOf(line)
 if(at<0)throw Error('three.js changed: '+k)
 sh.fragmentShader=sh.fragmentShader.replace(`#include <${k}>`,()=>around+chunk.slice(0,at)+'return street(reflectVec,roughness,envMapColor.rgb)*envMapIntensity;'+chunk.slice(at+line.length))}

function materials(own,sheet,wear,meta){
 const shared={...own,sheet:{value:sheet},pWear:{value:wear},rearPlate:{value:new T.Vector4(...meta.rear||[0,0,1,1])},frontPlate:{value:new T.Vector4(...meta.front||[0,0,1,1])},tyre:{value:new T.Vector4(meta.radius,meta.rim||meta.radius*.65,meta.tread||.11,meta.middle||0)}}
 const skin=rolling=>{
  const m=new T.MeshPhysicalMaterial({roughness:1,metalness:1,clearcoat:1,clearcoatRoughness:.045})
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,shared)
   sh.vertexShader=`attribute vec4 tint,finish;${rolling?'attribute float axle;varying vec3 vL;':''}uniform vec3 wheel;varying vec4 vTint,vFinish;varying vec3 vP;
   vec2 turn(vec2 p){float c=cos(wheel.z),s=sin(wheel.z);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}\n`+sh.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>'+(rolling?'\nif(axle!=0.)objectNormal.yz=turn(objectNormal.yz);':''))
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvTint=tint;vFinish=finish;'+(rolling?'vL=vec3(abs(transformed.x)>.2?abs(transformed.x)-'+N(meta.middle||0)+':transformed.x,transformed.yz-vec2(wheel.x,axle*wheel.y));if(axle!=0.)transformed.yz=turn(vL.yz)+vec2(wheel.x,axle*wheel.y);':'')+'vP=transformed;')
   reflect_(sh)
   sh.fragmentShader=`uniform vec3 paint,wheel;uniform float brake,back;uniform sampler2D sheet,pWear;uniform vec4 rearPlate,frontPlate,tyre;varying vec4 vTint,vFinish;varying vec3 vP;${rolling?'varying vec3 vL;':''}\n`+sh.fragmentShader
   .replace('#include <map_fragment>',`vec3 base=vTint.rgb*vTint.rgb;float painted=step(.5,vTint.a),rough=vFinish.x,metal=vFinish.y,code=floor(vFinish.z*15.+.5),open=vFinish.w;vec2 facet=vec2(0.);base=mix(base,base*paint,painted);
   if(code==7.||code==8.){vec4 q=code==7.?rearPlate:frontPlate;vec2 u=vec2((vP.x-q.x)/q.z*(code==7.?1.:-1.)+.5,(vP.y-q.y)/q.w+.5);u=clamp(u,.01,.99);u.x=1.-u.x;base=texture2D(sheet,vec2(u.x*.5+(code==7.?.5:0.),u.y)).rgb;}
   float mottle=texture2D(pWear,vP.zy*.31+.37).g,streak=texture2D(pWear,vP.zx*.23+.6).g,fine=texture2D(pWear,(vP.xy+vP.zz)*2.3).g;
   if(code==10.){rough+=.14*(fine-.5);base*=.75+.5*fine;}
   else if(code==12.){rough+=.08*(fine-.5);base*=.85+.3*fine;facet=(vec2(fine,texture2D(pWear,(vP.zy+vP.xx)*3.1+.4).g)-.45)*.06;}
   else if(code==11.){vec2 h=fract(vec2(vP.x+step(.5,fract(vP.y*23.))*.0217,vP.y)*vec2(23.,46.))-.5;base*=.3+2.6*smoothstep(.24,.42,max(abs(h.x),abs(h.y)));}
   else if(code>13.5){vec2 g=vec2(vP.x+vP.z,vP.y)*150.;float see=smoothstep(1.2,.3,max(fwidth(g.x),fwidth(g.y)));facet=(vec2(dice(floor(g.x)+floor(g.y)*17.),dice(floor(g.y)+floor(g.x)*31.))-.5)*.9*see;base*=mix(1.05,.6+.9*dice(floor(g.x)*3.+floor(g.y)*7.),see);}
   ${rolling?`else if(code==9.){float r=length(vL.yz),a=atan(vL.z,vL.y),o=vL.x;
    if(r>tyre.x-.014){float b=fract(a*11.+abs(o)*26.*sign(o)),z=step(.42*tyre.z,abs(o)),g=min(abs(abs(o)-.42*tyre.z),abs(o));base*=(1.-.75*smoothstep(.17,.08,b)*(.3+.7*z))*(1.-.85*smoothstep(.0062,.0035,g));}
    else{float k=(r-tyre.y)/(tyre.x-tyre.y),l=fract(a*9.55);base*=1.+.5*smoothstep(.035,.0,abs(k-.16))-.5*smoothstep(.02,.0,abs(k-.24))+.35*smoothstep(.02,.0,abs(k-.86));base*=1.+.7*step(.4,k)*step(k,.6)*step(.4,l)*step(.3,fract(l*7.+k*3.))*step(fract(a*.6366),.34);}
    base=mix(base,vec3(.16,.135,.1),(.02+.14*mottle)*${(meta.dust??1).toFixed(3)});}`:''}
   // Road dust: thick low down and behind the wheels, a thin film higher up. It dulls the shine where it lies.
   float low=smoothstep(.72,.12,vP.y)*(.04+.6*mottle*mottle)+.06*smoothstep(1.,.45,vP.y)*streak,film=.015*streak*step(.25,vP.y);float dust=(low+film)*(1.-.55*step(rough,.12)*(1.-painted))*(1.-.5*step(.5,code)*step(code,6.5))*${((meta.dust??1)*(rolling?.55:1)).toFixed(3)};
   base=mix(base,vec3(.2,.168,.125),dust*.55);rough=mix(rough,.9,dust*.7);
   diffuseColor.rgb=base;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.05,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=metal*(1.-dust*.6);')
   .replace('#include <normal_fragment_maps>','if(code>11.5)normal=normalize(normal+facet.x*vec3(.8,0.,.2)+facet.y*vec3(0.,1.,0.));')
   .replace('#include <emissivemap_fragment>','if(code==5.)totalEmissiveRadiance+=vec3(3.4,.07,.04)*brake;else if(code==4.)totalEmissiveRadiance+=vec3(1.1,.02,.015)*brake;else if(code==14.)totalEmissiveRadiance+=vec3(.55,.008,.006)*brake*step(base.g*8.,base.r)*step(vP.z,0.);else if(code==6.)totalEmissiveRadiance+=vec3(1.5)*back;else if(code==2.)totalEmissiveRadiance+=vec3(.9);')
   // Paint: a dark base with fine metal in it, and lacquer over it. Nothing else has lacquer.
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=painted*(1.-min(1.,dust*1.15));if(painted>.5){material.specularColor=vec3(.012)+paint*.85;material.specularF90=.35;}')
   .replace('#include <lights_fragment_maps>',()=>T.ShaderChunk.lights_fragment_maps.replace('clearcoatRadiance +=','if(material.clearcoat>.01)clearcoatRadiance +='))
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=open;float seen=min(1.,open*1.5);reflectedLight.indirectSpecular*=seen*seen;clearcoatSpecularIndirect*=seen*seen;')
  }
  m.customProgramCacheKey=()=>'own-skin'+(meta.dust??1)+(rolling?meta.middle:'');return m
 }
 // Glass and lenses: the colour's alpha says how much they hide, the sky lies on top at full strength.
 const glass=new T.MeshStandardMaterial({roughness:.05,metalness:0,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})
 glass.onBeforeCompile=sh=>{Object.assign(sh.uniforms,shared);sh.vertexShader='attribute vec4 tint,finish;varying vec4 vTint,vFinish;varying vec3 vP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTint=tint;vFinish=finish;vP=transformed;')
  reflect_(sh);sh.fragmentShader='varying vec4 vTint,vFinish;varying vec3 vP;uniform sampler2D pWear;uniform float brake;\n'+sh.fragmentShader
  .replace('#include <map_fragment>','float film=texture2D(pWear,vP.xy*.4+.2).g;film*=film*smoothstep(.1,.9,film);diffuseColor.rgb=vTint.rgb*vTint.rgb+vec3(.012,.011,.009)*film;')
  .replace('#include <emissivemap_fragment>','if(vFinish.z>.8&&vTint.r>.3)totalEmissiveRadiance+=vec3(.5,.008,.006)*brake*.3;')
  .replace('#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,min(1.,vTint.a+.06*film));')}
 glass.customProgramCacheKey=()=>'own-glass'
 return {body:skin(false),wheel:skin(true),glass}
}

export async function ownVehicle(fleet,surf,sel,colour,chassis,axles){
 const name=FILES[sel];let data
 if(name)try{data=await load(name)}catch(e){console.warn('own vehicle',e)}
 if(!data)return fleet.own(sel,colour,chassis,axles)
 const {head,parts}=data,own={paint:{value:new T.Color(colour)},wheel:{value:new T.Vector3(head.radius,head.axle,0)},brake:{value:0},back:{value:0},way:{value:new T.Vector4(0,-1,5,0)},along:{value:0}},m=materials(own,plates(PLATES[sel]),surf.wear,head)
 const put=(group,a,material)=>{const o=new T.Mesh(geometry(a),material);o.rotation.y=Math.PI;group.add(o);return o}
 chassis.clear();axles.clear();put(chassis,parts.body,m.body).receiveShadow=true
 if(parts.wheel)put(axles,wheels(parts.wheel,head.wheels),m.wheel).receiveShadow=true
 if(parts.glass)put(chassis,parts.glass,m.glass).renderOrder=5
 if(parts.shade){const o=put(chassis,parts.shade,new T.MeshBasicMaterial());o.castShadow=true;o.layers.set(1)}
 // The soft shade under it, worked out from the real shape, in place of a round blot.
 const blot=chassis.parent?.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry')
 if(blot&&head.under){const [w,l,nx,nz,code]=head.under,raw=atob(code),px=new Uint8Array(nx*nz*4);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)px[(j*nx+nx-1-i)*4+3]=raw.charCodeAt(j*nx+i)
  const t=new T.DataTexture(px,nx,nz);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;blot.geometry=new T.PlaneGeometry(w*2,l*2);blot.material=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.9});blot.position.y=.03}
 // Turns the wheels by the distance covered, backwards in reverse, works the lamps, and moves the street past the paint.
 const was=new T.Vector3();let facing=null
 fleet.ride=(p,v,brake)=>{
  const d=Math.hypot(p.x-was.x,p.z-was.z),yaw=chassis.parent?.rotation.y||0;was.copy(p)
  if(d<3){own.wheel.value.z=(own.wheel.value.z+d*Math.sign(v)/head.radius)%6.28318;own.along.value=(own.along.value+d*Math.sign(v)+8e3)%8e3}
  own.brake.value+=((brake?1:.03)-own.brake.value)*.3;own.back.value=v<-.1?1:0
  if(facing===null)facing=yaw;facing+=Math.atan2(Math.sin(yaw-facing),Math.cos(yaw-facing))*Math.min(1,.02+d*.06)
  own.way.value.x=-Math.sin(facing);own.way.value.y=-Math.cos(facing)
 }
}
// Empty columns for what only the traffic's own shapes carry.
export const fit=a=>{const m=a.position.length/3;a.uv=new Uint16Array(m*2);a.axle||=new Float32Array(m);return a}
// The same vehicles with few triangles (about 3,000 to 4,000), for the traffic: 'tuk', 'hatch' or 'bike'. Gives {body, glass, radius, axle}
// in the layout of vehicle-data.js, so fleet.geometry(body) with fleet.paintwork() and fleet.geometry(glass) with fleet.glazing draw it.
export async function lowVehicle(name){
 const {head,parts}=await load(name+'-low'),w=wheels(parts.wheel,head.wheels),b=parts.body,n=b.position.length/3,k=w.position.length/3
 const join=(A,x,y)=>{const o=new A(x.length+y.length);o.set(x);o.set(y,x.length);return o}
 const body=fit({position:join(Float32Array,b.position,w.position),normal:join(Int16Array,b.normal,w.normal),tint:join(Uint8Array,b.tint,w.tint),finish:join(Uint8Array,b.finish,w.finish),axle:join(Float32Array,new Float32Array(n),w.axle),index:join(Uint16Array,b.index,w.index.map(i=>i+n))})
 // Where the number goes: the traffic reads it from a strip at the top of its sheet.
 for(let i=0;i<n;i++){const code=Math.round(b.finish[i*4+2]/17),rear=code===7;if(!rear&&code!==8)continue
  const [cx,cy,wide,tall]=rear?head.rear:head.front,x=(b.position[i*3]-cx)/wide*(rear?1:-1)+.5,y=(b.position[i*3+1]-cy)/tall+.5,at=(v,a,z)=>Math.min(z,Math.max(a,v))
  body.uv[i*2]=at(x/4,.002,.248)*65535;body.uv[i*2+1]=at(.9375+y/16,.9385,1)*65535}
 return {body,glass:parts.glass&&fit(parts.glass),radius:head.radius,axle:head.axle}
}
