// The driver's view for the photo look: a built cabin round the eye, sun through its windows, working clocks, hands that follow
// the wheel, and mirrors that work out the street behind from where the vehicle really is instead of drawing the scene again.
import * as T from 'three'
import {cabin as shape} from './vehicle-data.js'
import {sunDirection} from './look.js'

const ACCENT=['#77c9ff','#ff7359','#65e9fb','#ffce64'],W=1024,STRIP=160
// The clock face, drawn once: a round scale, the letters, and a strip of figures the shader picks from.
function face(sel,wide,most){
 const h=Math.round(W/wide),c=document.createElement('canvas');c.width=W;c.height=h+STRIP;const g=c.getContext('2d'),cx=sel===3?W*.5:W*.24,cy=h*.54,R=sel===3?h*.44:Math.min(h*.46,W*.22)
 g.fillStyle='#04060a';g.fillRect(0,0,W,h+STRIP);g.textAlign='center';g.textBaseline='middle'
 const scale=(x,y,r,n,label)=>{for(let i=0;i<=n*2;i++){const a=Math.PI*(.75+1.5*i/n/2),big=i%2===0;g.strokeStyle=big?'#f4f4f0':'#8d9296';g.lineWidth=big?r*.035:r*.018;g.beginPath();g.moveTo(x+Math.cos(a)*r*(big?.84:.9),y+Math.sin(a)*r*(big?.84:.9));g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.stroke();if(big){g.fillStyle='#eeeeea';g.font=`600 ${r*.17}px Arial`;g.fillText(label(i/2),x+Math.cos(a)*r*.68,y+Math.sin(a)*r*.68)}}
  g.strokeStyle='#3a3f45';g.lineWidth=r*.03;g.beginPath();g.arc(x,y,r*1.05,0,7);g.stroke()}
 scale(cx,cy,R,most/20,i=>i*20)
 if(sel!==3){g.fillStyle=ACCENT[sel];g.font=`700 ${h*.085}px Arial`;g.fillText('km/h',W*.62,h*.73);g.fillStyle='#2a2f36';g.fillRect(W*.47,h*.84,W*.46,h*.02)}
 else{g.fillStyle='#9aa0a5';g.font=`600 ${h*.06}px Arial`;g.fillText('km/h',cx,h*.68)}
 g.font=`700 ${STRIP*.86}px Arial`;g.fillStyle='#fff';[...'0123456789RND'].forEach((t,i)=>g.fillText(t,(i+.5)*W/13,h+STRIP*.53))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return {t,h:h/(h+STRIP),at:new T.Vector4(cx/W,1-cy/h,R/W,wide)}
}

export function createCabin(fleet,sel,colour,top){
 const made=shape(sel),object=new T.Group(),room=new T.Group(),inside={value:new T.Matrix4()},sun={value:new T.Vector3()},roof={value:made.roof},mid={value:made.mid}
 object.add(room);room.rotation.y=Math.PI;room.position.y=-made.eye
 const shared={inside,cabSun:sun,roof,cabMid:mid},place='\nvCab=(inside*(modelViewMatrix*vec4(transformed,1.))).xyz;'
 const key=(m,name)=>{m.customProgramCacheKey=()=>name;return m},solid=(data,m)=>{const o=new T.Mesh(fleet.geometry(data),m);o.frustumCulled=false;o.receiveShadow=true;o.renderOrder=-10;room.add(o);return o}
 // The same paint as the traffic, with the sun let in only where a straight line to it clears the roof and the doors.
 const paint=fleet.paintwork(),skin=paint.onBeforeCompile
 paint.userData.own.paint.value.set(colour)
 paint.onBeforeCompile=sh=>{
  skin(sh);Object.assign(sh.uniforms,shared)
  sh.vertexShader=sh.vertexShader.replace('void main() {','uniform mat4 inside;varying vec3 vCab;\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>'+place)
  sh.fragmentShader=('uniform vec3 cabSun;uniform float roof[5],cabMid;varying vec3 vCab;\n'+sh.fragmentShader).replace('smoothstep(.85,.1,vP.y)','smoothstep(.6,.1,vCab.y)')
   // No road dust in here, and no shadow lookup where the sun cannot reach: both cost time on every pixel.
   .replace('texture2D(pWear,vP.zy*.31+plate*.17).g','.3').replace('texture2D(pWear,vP.zx*.23+plate*.11).g','.4')
   .replace('#include <lights_fragment_begin>',`float shut;{float t=(roof[0]-vCab.y)/max(cabSun.y,.02);vec2 o=vCab.xz+cabSun.xz*t-vec2(cabMid,0.);
   shut=smoothstep(.04,-.04,abs(o.x)-roof[3])*smoothstep(.04,-.04,o.y-roof[1])*smoothstep(-.04,.04,o.y-roof[2]);
   float side=(cabMid+sign(cabSun.x)*.82-vCab.x)/(abs(cabSun.x)<.01?.01:cabSun.x),back=cabSun.z<0.?(roof[2]-vCab.z)/cabSun.z:99.;
   if(roof[4]>0.&&side>0.)shut=max(shut,smoothstep(.02,-.02,vCab.y+cabSun.y*min(side,back)-roof[4]));}
   `+T.ShaderChunk.lights_fragment_begin.replaceAll('receiveShadow )','receiveShadow && shut < .99 )'))
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=1.-shut;reflectedLight.directSpecular*=1.-shut;')
 }
 key(paint,'photo-cabin')
 solid(made.body,paint);const wheel=solid(made.turning,paint);wheel.position.set(...made.hub)
 const arms=[1,-1].map(e=>{const o=solid(made.arm,paint);o.scale.x=-e;return o})

 // Clocks: a needle and figures over the painted face, lit from behind.
 const [dy,dz,dw,dh]=made.dial,most=Math.ceil(top*3.6/20)*20,plate=face(sel,dw/dh,most),now={value:new T.Vector4()},gear={value:10}
 const clocks=key(new T.MeshStandardMaterial({color:0x020304,roughness:.12}),'photo-clocks'+(sel===3))
 clocks.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{face:{value:plate.t},dial:{value:plate.at},tall:{value:plate.h},now,gear,accent:{value:new T.Color(ACCENT[sel])}})
  sh.vertexShader='varying vec2 vFace;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=uv;')
  sh.fragmentShader=`varying vec2 vFace;uniform sampler2D face;uniform vec4 dial,now;uniform float tall,gear;uniform vec3 accent;
  float figure(float n,vec2 at,float size){vec2 q=(vFace-at)/vec2(size*.62/dial.w,size)+.5;if(n<0.||q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return textureLod(face,vec2((n+q.x)/13.,(1.-tall)*q.y),0.).r;}
  `+sh.fragmentShader.replace('#include <emissivemap_fragment>',`vec3 lit=texture2D(face,vec2(vFace.x,1.-tall+tall*vFace.y)).rgb;
  vec2 d=(vFace-dial.xy)*vec2(1.,1./dial.w)/dial.z;float a=-2.35619+4.71239*now.w,c=cos(a),s=sin(a),along=d.x*s+d.y*c,off=abs(d.x*c-d.y*s),w=fwidth(d.x)+.004;
  lit=mix(lit,vec3(1.,.07,.02),smoothstep(w,0.,off-.022*(1.1-along))*step(-.16,along)*smoothstep(w,0.,along-.86));lit=mix(lit,vec3(.05),smoothstep(w,0.,length(d)-.12));
  ${sel===3?'':`lit+=vec3(figure(now.x,vec2(.535,.56),.42)+figure(now.y,vec2(.62,.56),.42)+figure(now.z,vec2(.705,.56),.42));lit+=accent*figure(gear,vec2(.86,.6),.3);`}
  totalEmissiveRadiance+=lit*.5;`).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=0.;reflectedLight.directSpecular*=0.;')
 }
 const pane=new T.Mesh(new T.PlaneGeometry(dw*2,dh*2),clocks);pane.rotation.y=Math.PI;pane.position.set(0,dy,dz-.0015);pane.frustumCulled=false;pane.renderOrder=-10;room.add(pane)

 // Mirrors: each ray is followed to the road, the pavement, the fronts of the street, one vehicle behind, or the sky.
 const road={value:new T.Vector4(0,0,1,5)},travel={value:0},tail={value:new T.Vector4(0,0,0,1)},bulk={value:new T.Vector3()},coat={value:new T.Color()},flank={value:new T.Vector4(...made.flank)}
 const looking=key(new T.MeshStandardMaterial({color:0xffffff,roughness:.05,metalness:1}),'photo-mirror')
 looking.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,shared,{road,travel,tail,bulk,coat,flank,hide:{value:new T.Color(colour)}})
  sh.vertexShader='uniform mat4 inside;attribute float which;varying vec3 vCab,vCabN;varying float vWhich;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>'+place+'vCabN=mat3(inside)*normalMatrix*objectNormal;vWhich=which;')
  sh.fragmentShader=`uniform vec4 road,tail,flank;uniform vec3 bulk,coat,hide,cabSun;uniform mat4 inside;uniform float travel,cabMid;varying vec3 vCab,vCabN;varying float vWhich;
  float dice(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
  float soft(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(dice(i),dice(i+vec2(1,0)),f.x),mix(dice(i+vec2(0,1)),dice(i+1.),f.x),f.y);}
  `+sh.fragmentShader.replace('#include <opaque_fragment>',`{
   vec3 eye=(inside*vec4(0.,0.,0.,1.)).xyz,D=normalize(reflect(normalize(vCab-eye),normalize(vCabN))),sunny=directionalLights[0].color*RECIPROCAL_PI;
   // Along the road: x across it from the middle, y up, z along it.
   vec2 dir=road.yz,nor=vec2(dir.y,-dir.x),from=vCab.xz-nor*road.x;vec3 P=vec3(dot(from,nor),vCab.y,dot(from,dir)),R=vec3(dot(D.xz,nor),D.y,dot(D.xz,dir)),L=vec3(dot(cabSun.xz,nor),cabSun.y,dot(cabSun.xz,dir)),c=vec3(0.);
   float best=1e4,half_=road.w,wall=half_+4.,s=R.x<0.?-1.:1.,t;
   #define SKY(n) (skyGlow(n)*RECIPROCAL_PI)
   if(R.y<-.001){t=-P.y/R.y;vec3 q=P+R*t;float w=q.z+travel,grain=soft(vec2(q.x*1.7,w*.16)),fine=exp(-t*.05);best=t;
    vec3 a=mix(vec3(.105),vec3(.075),grain);a=mix(a,vec3(.55),smoothstep(.1,.04,abs(q.x))*step(fract(w/6.),.5)*(.35+.65*fine));a=mix(a,vec3(.27,.25,.22)*(.8+.4*grain),step(half_,abs(q.x)));
    c=a*(sunny*L.y*(.35+.65*smoothstep(.35,.6,soft(vec2(w*.11,s*3.+q.x*.12))))+SKY(vec3(0.,1.,0.)));}
   t=(s*wall-P.x)/(abs(R.x)<1e-4?1e-4*s:R.x);
   if(t>0.&&t<best){vec3 q=P+R*t;float w=q.z+travel,cell=floor(w/11.),k=dice(vec2(cell,s)),tall=4.+9.*k*k,inn=fract(w/11.);
    if(q.y<tall){best=t;float near=exp(-t*.03);vec3 a=mix(vec3(.62,.58,.5),mix(vec3(.5,.56,.55),vec3(.62,.44,.32),dice(vec2(cell,s+7.))),dice(vec2(cell,s+3.)))*.85;
     vec2 b=vec2(fract(w/2.75),fract(q.y/3.1));float open=step(.28,b.x)*step(b.x,.74)*step(.32,b.y)*step(b.y,.8);a=mix(a,vec3(.05,.065,.075),open*(.35+.5*near));
     if(q.y<2.9)a=mix(a*.35,vec3(.12,.1,.09),.5);a*=mix(1.,.6,smoothstep(.03,.0,min(inn,1.-inn)));
     vec3 n=vec3(-s,0.,0.);c=a*(sunny*max(dot(n,L),0.)+SKY(vec3(n.x*nor.x,0.,n.x*nor.y))*.9);}}
   t=(s*(half_+2.)-P.x)/(abs(R.x)<1e-4?1e-4*s:R.x);
   if(t>0.&&t<best){vec3 q=P+R*t;float w=q.z+travel,cell=floor(w/9.),k=dice(vec2(cell,s+11.)),d=length(vec2(w-(cell+.5)*9.,(q.y-5.2-k)*1.15))+1.3*soft(vec2(w,q.y)*1.6)-.6;
    if(k>.45&&(d<2.4||abs(w-(cell+.5)*9.)<.13&&q.y<5.)){best=t;c=(d<2.4?mix(vec3(.05,.085,.025),vec3(.12,.17,.05),soft(vec2(w,q.y)*3.)):vec3(.14,.11,.08))*(sunny*(.35+.4*max(-s*L.x,0.))+SKY(vec3(0.,1.,0.))*.7);}}
   // The vehicle behind: a box with a screen, lamps and a number.
   if(bulk.y>0.){vec2 f=tail.zw,o=vCab.xz-tail.xy;vec3 O=vec3(o.x*f.y-o.y*f.x,vCab.y-bulk.y*.5-.25,o.x*f.x+o.y*f.y),V=vec3(D.x*f.y-D.z*f.x,D.y,D.x*f.x+D.z*f.y),h=vec3(bulk.x,bulk.y*.5,bulk.z),i=1./V,a=-i*O-abs(i)*h,b=-i*O+abs(i)*h;float n=max(max(a.x,a.y),a.z),e=min(min(b.x,b.y),b.z);
    if(n<e&&n>0.&&n<best){vec3 q=(O+V*n)/h;best=n;float front=step(a.x,a.z)*step(a.y,a.z),up=q.y,lean=abs(q.x)+max(up,0.)*.22;
     if(lean<1.){vec3 p=coat;float screen=step(.12,up)*step(up,.86)*step(lean,.93);vec3 g=mix(SKY(vec3(0.,1.,0.))*.5,vec3(.01),.7);p=mix(p,vec3(.02),step(up,-.72));
      if(front>.5){p=mix(p,vec3(.03),step(abs(q.x),.55)*step(-.5,up)*step(up,-.25));p=mix(p,vec3(.8),step(.62,abs(q.x))*step(abs(q.x),.9)*step(-.42,up)*step(up,-.2));p=mix(p,vec3(.75),step(abs(q.x),.26)*step(-.68,up)*step(up,-.54));}
      c=mix(p*(sunny*(front>.5?max(dot(cabSun.xz,f),0.):.3)+SKY(vec3(0.,.4,0.))),g,front>.5?screen:screen*.9);}
     else best=1e4;}
    else if(R.y<-.001){vec3 q=O+V*best;float dark=smoothstep(1.25,.8,max(abs(q.x)/h.x,abs(q.z)/h.z));c*=1.-.75*dark;}}
   vec3 far=outgoingLight;outgoingLight=best<1e4?mix(c,far,1.-exp(-best*.006)):far;
   // What belongs to the driver's own vehicle: its flank in the outer mirrors, the rear window's frame in the inner one.
   if(vWhich>.5){float b=(flank.z-vCab.z)/min(D.z,-.01);vec2 q=vec2(abs(vCab.x+D.x*b-cabMid)/(flank.y*.66),(vCab.y+D.y*b-flank.w-.24)/.25);float open=smoothstep(1.04,.96,pow(pow(abs(q.x),6.)+pow(abs(q.y),6.),.1667));
    outgoingLight=mix(SKY(vec3(0.,1.,0.))*.018,outgoingLight*.8,open);}
   else if(flank.y>0.){float e=sign(vCab.x-cabMid),b=(cabMid+e*flank.y-vCab.x)/(D.x*e<-1e-4?D.x:-1e-4*e);vec3 q=vCab+D*b;
    if(D.x*e<0.&&q.z>flank.z&&q.y>.35&&q.y<flank.w+.5)outgoingLight=q.y<flank.w?hide*(SKY(vec3(e,0.,0.))+sunny*max(e*cabSun.x,0.))+far*.06:SKY(vec3(0.,1.,0.))*.06+far*.12;}
   outgoingLight*=vec3(.8,.83,.84);}
  #include <opaque_fragment>`)
 }
 const g=new T.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['which',1]])g.setAttribute(k,new T.BufferAttribute(made.mirrors[k],n));g.setIndex(new T.BufferAttribute(made.mirrors.index,1))
 const glass=new T.Mesh(g,looking);glass.frustumCulled=false;glass.renderOrder=-10;(sel===2?wheel:room).add(glass);if(sel===2)glass.position.copy(wheel.position).negate() // the bike's turn with its bars

 const hub=new T.Vector3(...made.hub),axis=new T.Vector3(...made.axis),held=new T.Vector3(),was=new T.Vector3(),elbow=new T.Vector3(),ahead=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),base=new T.Matrix4(),spin=new T.Quaternion(),look=new T.Matrix4(),mix=(a,b,t)=>a+(b-a)*t
 let first=true
 return {object,min:new T.Vector3(-1.4,-made.eye+.3,-2.3),max:new T.Vector3(1.4,.6,.5),
  // Called once a frame while the camera is at the driver's eye. `way` is the road underneath, `others` the traffic.
  sit(cam,{yaw,pitch,bank,turn,v,mode,way,others}){
   object.position.copy(cam.position);object.rotation.set(pitch,yaw,bank,'YXZ');object.updateMatrixWorld();cam.updateMatrixWorld()
   inside.value.copy(room.matrixWorld).invert().multiply(cam.matrixWorld)
   const s=Math.sin(yaw),c=Math.cos(yaw),left=(x,z)=>-x*c+z*s,on=(x,z)=>-x*s-z*c // packed space: x to the left, z ahead
   sun.value.set(left(sunDirection.x,sunDirection.z),sunDirection.y,on(sunDirection.x,sunDirection.z))
   // Handlebars turn less the faster it goes: a bike leans into a bend instead.
   spin.setFromAxisAngle(axis,turn*made.most/(1+(v/made.calm)**2));wheel.quaternion.copy(spin)
   arms.forEach((o,i)=>{const e=i?-1:1 // the right hand first; it sits at -x here
    held.set(-e*made.hold[0],made.hold[1],made.hold[2]).applyQuaternion(spin).add(hub);elbow.set(-e*made.from[0],made.from[1],made.from[2])
    ahead.copy(held).sub(elbow).normalize();right.crossVectors(up.set(-e*Math.sin(made.roll),Math.cos(made.roll),0),ahead).normalize();up.crossVectors(ahead,right)
    o.quaternion.setFromRotationMatrix(base.makeBasis(right,up,ahead));o.position.copy(held).addScaledVector(ahead,-made.reach)})
   const k=Math.round(Math.abs(v)*3.6);now.value.set(k>99?Math.floor(k/100):-1,k>9?Math.floor(k/10)%10:-1,k%10,Math.min(1.03,mix(now.value.w,Math.abs(v)*3.6/most,.25)));gear.value=v<-.1?10:k?mode:11
   const gone=Math.hypot(cam.position.x-was.x,cam.position.z-was.z);was.copy(cam.position);if(gone<3)travel.value=(travel.value+gone*Math.sign(v)+3960)%3960
   if(way){let ux=way.u-way.x,uz=way.v-way.z;const d=Math.hypot(ux,uz)||1;ux/=d;uz/=d;let a=left(ux,uz),b=on(ux,uz);if(b<0){a=-a;b=-b}const off=left(way.x-cam.position.x,way.z-cam.position.z)*b-on(way.x-cam.position.x,way.z-cam.position.z)*a,f=first?1:.08,r=road.value;first=false
    r.x=mix(r.x,Math.max(-9,Math.min(9,off)),f);r.y=mix(r.y,a,f);r.z=mix(r.z,b,f);r.w=mix(r.w,way.w/2,f);const n=Math.hypot(r.y,r.z);r.y/=n;r.z/=n}
   let near=60,who=null;for(const {m} of others)if(m.visible){const dx=m.position.x-cam.position.x,dz=m.position.z-cam.position.z,z=on(dx,dz),far=Math.hypot(dx,dz);if(z<-1&&far<near&&Math.abs(left(dx,dz))<12){near=far;who=m}}
   if(who){const p=who.position,y=who.rotation.y;tail.value.set(left(p.x-cam.position.x,p.z-cam.position.z),on(p.x-cam.position.x,p.z-cam.position.z),left(Math.sin(y),Math.cos(y)),on(Math.sin(y),Math.cos(y)));bulk.value.copy(fleet.bulk(who));coat.value.copy(who.userData.own.paint.value)}else bulk.value.set(0,0,0)
  }}
}
