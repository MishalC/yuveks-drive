// The people of the photo look, made from Microsoft Rocketbox by people-real.py. Every body, head and thing carried lies in one list of
// points, and each person says which of them to draw, so one draw shows everybody at the same distance whatever they wear. Bones and the
// folds of long clothes come from one picture of movements. The files are loaded while the loading screen waits for the graphics programs, and
// the game never waits for them: until they are there, and if they cannot be loaded, people.js draws the earlier people.
import * as T from 'three'
import {send} from '../send.js'
import {cast,stride} from './crowd-cast.js'
const {min,max,hypot,floor,round,sqrt,ceil}=Math
export const NEAR=9,MIDDLE=24,BAND=1.2,ROW=32,LINE=1024,START=128,STEP=8192
const LIMIT=64

// ---------------------------------------------------------------- the file
export async function unzip(response){return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
// Takes the file apart. pause() lets the game draw a frame in between.
export async function unpack(raw,pause=async()=>{}){
 const size=new DataView(raw).getUint32(0,true),info=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,size))),all=new Uint8Array(raw,4+size);let at=0
 const wide=(n,add=true)=>{const o=new Uint16Array(n);for(let i=0,v=0;i<n;i++){const x=all[at+i]|all[at+n+i]<<8;v=add?v+x&65535:x;o[i]=v}at+=2*n;return o},signed=a=>new Int16Array(a.buffer)
 const count=info.points.reduce((a,p)=>a+p[0],0),long=info.points.reduce((a,p)=>a+p[1],0),col=[];for(let k=0;k<13;k++){col.push(wide(count));await pause()}
 const strips=wide(long,false),names=[...info.heads.map(([n])=>['head',n]),...info.bodies.map(([n])=>['body',n]),...info.things.map(n=>['thing',n])],levels=info.points.length/names.length,parts=[];await pause()
 let total=0;for(const [,s] of info.points)total+=ceil(s/START)*START
 const rows=ceil(total/LINE),data=new Uint32Array(LINE*2*rows*4),B=new Uint32Array(8);let p=0,s=0,to=0
 for(let l=0,k=0;l<levels;l++){
  const level={};parts.push(level)
  for(const [type,name] of names){
   const [n,len]=info.points[k++];let top=-1
   for(let i=0;i<len;i++){
    const v=top+1-strips[s+i],q=p+v;if(v>top)top=v
    const o=(to+i)*8,u=k=>col[k][q];data[o]=u(0)|u(1)<<16;data[o+1]=u(2)|u(12)<<16;data[o+2]=u(3)|u(4)<<16;data[o+3]=u(5);data[o+4]=u(8)|u(9)<<16;data[o+5]=u(10)|u(11)<<16;data[o+6]=u(6)|u(7)<<16
   }
   level[type+' '+name]=[to/START,len];p+=n;s+=len;to+=ceil(len/START)*START;if(k%6===5)await pause()
  }
  await pause()
 }
 // Movements: turns as quaternions, the place of the pelvis and the rings of long clothes, frame after frame.
 const each=info.parents.length,ring=info.ring,wideRow=each*4+3+ring*3,frames=info.takes.reduce((a,t)=>a+t[2]+1,0),flat=signed(wide(frames*wideRow)),W=(each+ring)*3,poses=new Float32Array(W*frames*4),takes={};let f=0
 for(const [who,name,n,far,sec] of info.takes){
  const rest=info.rest[who],H=[];(takes[who]||={})[name]={row:f,n,far,sec}
  for(let i=0;i<=n;i++,f++){
   const v=k=>flat[k*frames+f]
   for(let b=0;b<each;b++){
    let x=v(b*4),y=v(b*4+1),z=v(b*4+2),w=v(b*4+3);const l=1/(hypot(x,y,z,w)||1);x*=l;y*=l;z*=l;w*=l
    const R=[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],r=rest[b],q=info.parents[b]
    const h=q<0?[v(each*4)/16000,v(each*4+1)/16000,v(each*4+2)/16000]:[0,1,2].map(c=>{const P=H[q],d=rest[q];return P.h[c]+P.R[c*3]*(r[0]-d[0])+P.R[c*3+1]*(r[1]-d[1])+P.R[c*3+2]*(r[2]-d[2])});H[b]={R,h}
    for(let c=0;c<3;c++){const o=(f*W+b*3+c)*4;poses[o]=R[c*3];poses[o+1]=R[c*3+1];poses[o+2]=R[c*3+2];poses[o+3]=h[c]-R[c*3]*r[0]-R[c*3+1]*r[1]-R[c*3+2]*r[2]}
   }
   for(let b=0;b<ring;b++)for(let c=0;c<3;c++){const o=(f*W+(each+b)*3+c)*4;poses[o+c]=1;poses[o+3]=v(each*4+3+b*3+c)/16000}
  }
  await pause()
 }
 const sizes=parts.map(l=>['head','body','thing'].map(type=>max(...names.filter(n=>n[0]===type).map(n=>l[n.join(' ')][1]))))
 return {info,parts,takes,sizes,points:{data,width:LINE*2,height:rows},poses:{data:poses,width:W,height:frames},who:Object.fromEntries(info.bodies),heads:Object.fromEntries(info.heads)}
}

// ---------------------------------------------------------------- drawing
const pull=`uniform highp usampler2D points;uniform highp sampler2D poses;attribute vec4 what,how,tones,more;
vec3 atRest,turnRest;vec2 inPicture,onCloth;float pullTint;
mat3x4 bone(int b,float y){float w=float(textureSize(poses,0).x),x=float(b*3)+.5;return mat3x4(textureLod(poses,vec2(x/w,y),0.),textureLod(poses,vec2((x+1.)/w,y),0.),textureLod(poses,vec2((x+2.)/w,y),0.));}
int low(uint v){return int(v&65535u);}int high(uint v){return int(v>>16);}int sign_(int v){return v>32767?v-65536:v;}
void dress(out vec3 P,out vec3 N){
 int own=int(position.x+.5),code=int((position.y<.5?what.x:position.y<1.5?what.y:what.z)+.5),long_=code%${STEP},from=code/${STEP}*${START};
 if(long_==0){P=vec3(0.);N=vec3(0.,1.,0.);atRest=P;turnRest=N;inPicture=onCloth=vec2(0.);pullTint=0.;return;}
 int at=from+min(own,long_-1);ivec2 cell=ivec2(at%${LINE}*2,at/${LINE});uvec4 a=texelFetch(points,cell,0),b=texelFetch(points,cell+ivec2(1,0),0);
 atRest=vec3(sign_(low(a.x)),sign_(high(a.x)),sign_(low(a.y)))/8192.;pullTint=float(high(a.y));inPicture=vec2(low(a.z),high(a.z))/65535.;onCloth=vec2(sign_(low(b.z)),sign_(high(b.z)))/8192.;
 if(position.y<.5)atRest.x*=1.+more.z;else if(position.y<1.5&&pullTint>.5&&atRest.z>0.)atRest.z+=more.w*exp(-pow((atRest.y-1.06)/.16,2.))*smoothstep(.2,.05,abs(atRest.x)); // broader or narrower faces, and a belly
 vec2 o=vec2(a.w&255u,a.w>>8&255u)/127.5-1.;vec3 n=vec3(o,1.-abs(o.x)-abs(o.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);turnRest=normalize(n);
 uvec4 who=uvec4(b.x&255u,b.x>>8&255u,b.x>>16&255u,b.x>>24),much=uvec4(b.y&255u,b.y>>8&255u,b.y>>16&255u,b.y>>24);
 float tall=float(textureSize(poses,0).y),y0=(what.w+.5)/tall,y1=(how.x+.5)/tall;mat3x4 M=mat3x4(0.);
 for(int i=0;i<4;i++){if(much[i]==0u)continue;float w=float(much[i])/255.;int k=int(who[i]);if(how.y<.999)M+=bone(k,y0)*(w*(1.-how.y));if(how.y>.001)M+=bone(k,y1)*(w*how.y);}
 P=vec4(atRest,1.)*M;N=vec4(turnRest,0.)*M;
}
`
const print=`
vec3 print(vec3 c,float kind,vec2 q,float seed){ // stripes, checks and small prints, by place on the cloth in metres
 float e=max(fwidth(q.x),fwidth(q.y)),far=clamp(1.-e*90.,0.,1.);if(kind<.5)return c;
 vec3 deep=c*.42,pale=mix(c,vec3(.7),.5);
 if(kind<1.5){float g=.011+.007*seed;return mix(c,mix(c,deep,.3),1.-far)*mix(vec3(1.),mix(deep/max(c,1e-3),vec3(1.),.25),far*smoothstep(.5-.12,.5+.12,abs(fract(q.x/g)-.5)*1.3));}
 if(kind<2.5||kind>3.5&&kind<4.5){float g=kind<2.5?.022+.02*seed:.05;vec2 f=abs(fract(q/g)-.5);float a=smoothstep(.3,.34,f.x),b=smoothstep(.3,.34,f.y),t=max(1.-smoothstep(.0,.03,abs(f.x-.16)),1.-smoothstep(.0,.03,abs(f.y-.16)));return mix(mix(c,deep,.3),mix(mix(c,deep,.5*(a+b)),pale,.5*t),far);}
 if(kind<3.5){float g=.034+.03*seed;vec2 r=q/g,i=floor(r),h=fract(sin(vec2(dot(i,vec2(12.9,78.2)),dot(i,vec2(39.3,11.1))))*43758.5),f=fract(r)-.3-.4*h;float a=atan(f.y,f.x),d=length(f)-.16-.045*cos(5.*a+h.x*6.);return mix(mix(c,pale,.16),mix(mix(c,pale,.8*(1.-smoothstep(-.02,.04,d))),deep,.7*(1.-smoothstep(.03,.07,length(f)))),far);}
 if(kind>5.5)return mix(c,pale,far*.8*step(.5,fract(q.y/.085)));
 return c;}
`
const empty=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Uint16Array(12),4));g.setIndex([0,1,2]);return g}
// The same order of points serves every person: a strip for the head, one for the body, one for what they carry.
function order(sizes){
 const P=[],I=[];sizes.forEach((n,s)=>{const o=P.length/4;for(let i=0;i<n;i++)P.push(i,s,0,0);for(let i=0;i<n-2;i++)I.push(o+i+(i&1),o+i+1-(i&1),o+i+2)})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Uint16Array.from(P),4));g.setIndex(new T.BufferAttribute(Uint16Array.from(I),1));return g
}
const byte=v=>Math.min(255,max(0,round(v*255)))

export function createCrowd({wear}){
 const blank=(data,format,type,more={})=>Object.assign(new T.DataTexture(data,1,1,format,type),{needsUpdate:true,...more}),none=()=>blank(new Uint8Array(4),T.RGBAFormat,T.UnsignedByteType)
 const own={points:{value:blank(new Uint32Array(4),T.RGBAIntegerFormat,T.UnsignedIntType,{internalFormat:'RGBA32UI'})},poses:{value:none()},pInk:{value:none()},pLie:{value:none()},pWear:{value:wear}},material=new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide}),depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 material.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,own)
  sh.vertexShader=pull+`varying vec2 vPic,vCloth;varying vec3 vRest;flat varying vec3 vSkin,vUpper,vLower,vExtra;flat varying vec4 vMore;flat varying vec2 vHow;flat varying float vTint;
vec3 hue(float v){vec3 c=vec3(floor(v/65536.),mod(floor(v/256.),256.),mod(v,256.))/255.;return c*(c*(c*.305306011+.682171111)+.012522878);}
`+sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 posed,objectNormal;dress(posed,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=posed;vPic=inPicture;vCloth=onCloth;vRest=atRest;vTint=pullTint;vMore=more;vHow=how.zw;vSkin=hue(tones.x);vUpper=hue(tones.y);vLower=hue(tones.z);vExtra=hue(tones.w);').replace('#include <shadowmap_vertex>',()=>T.ShaderChunk.shadowmap_vertex.replaceAll('shadowNormalBias','shadowNormalBias * 2.8')) // a point of the shadow picture is 6 cm wide: too coarse for a chin on a shirt, so people only take shade from what is further away
  sh.fragmentShader=`uniform sampler2D pInk,pLie,pWear;varying vec2 vPic,vCloth;varying vec3 vRest;flat varying vec3 vSkin,vUpper,vLower,vExtra;flat varying vec4 vMore;flat varying vec2 vHow;flat varying float vTint;
`+print+sh.fragmentShader.replace('#include <map_fragment>',`
   // Two levels share the band between them: one leaves out the spots that the other draws.
   if(vHow.x!=0.){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+vHow.y));if(vHow.x>0.?n>vHow.x:n<=1.+vHow.x)discard;}
   vec3 k=texture2D(pInk,vPic).rgb*2.5,lie=texture2D(pLie,vPic).rgb,c;float rough=.92,shine=.8,lift=1.,seed=vMore.y,codes=vMore.x,grey=mod(codes,16.)/15.,top=mod(floor(codes/16.),8.),wrap=mod(floor(codes/128.),8.),hem=mod(floor(codes/1024.),2.),bald=mod(floor(codes/2048.),2.),shaved=floor(codes/4096.);
   if(vTint<.5||vTint>4.5){
    float hair=vTint>4.5?0.:1.-lie.b,bare=0.;vec3 q=vRest;
    if(bald>.5)bare=smoothstep(1.738,1.772,q.y+.02*smoothstep(-.02,.07,q.z)+.006*(k.g-1.));if(shaved>.5)bare=max(bare,(1.-smoothstep(1.604,1.616,q.y+.25*max(0.,abs(q.x)-.024)))*smoothstep(1.55,1.56,q.y)*smoothstep(.02,.05,q.z));
    k=mix(k,vec3(.6)+.06*k,bare*smoothstep(0.,.3,hair));hair*=1.-bare;k=mix(k,min(mix(vec3(dot(k,vec3(.25,.65,.1))),k,.6),vec3(1.16)),1.-hair);
    c=mix(k*mix(vSkin,vec3(.0072,.0061,.0056),hair),min(k,vec3(1.3))*vec3(.175,.168,.158),grey*smoothstep(.55,.92,hair));rough=mix(.62,.85,hair);shine=mix(.75,.22,hair);lift=mix(1.25,1.05,hair);}
   else if(vTint<1.5)c=k*print(vUpper,top,vCloth,seed);
   else if(vTint<2.5){c=print(vLower,wrap,vCloth,seed);if(hem>.5){float far=clamp(1.-fwidth(vCloth.y)*40.,0.,1.),band=1.-smoothstep(.045,.05,vCloth.y),fine=.55+.45*step(.45,fract(vCloth.x*38.))*step(.5,fract(vCloth.y*60.));band*=mix(.75,fine,far);c=mix(c,seed<.4?vLower*.35:seed<.75?vUpper*.8:vec3(.36,.25,.09),band*.8);}c*=k;}
   else if(vTint<3.5)c=k*vExtra;
   else{c=k*.4;rough=.65;}
   if(vTint>.5&&vTint<4.5)c*=.68; // washed cotton in this sun: white keeps its folds
   if(vTint>.5&&vTint<3.5)c*=.88+.24*texture2D(pWear,vCloth*2.3).g;
   diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=shine;material.specularF90=shine;')
  .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=lift;') // light that goes into skin and comes out again
  .replace('#include <normal_fragment_maps>',`{vec3 p0=dFdx(-vViewPosition),p1=dFdy(-vViewPosition);vec2 t0=dFdx(vPic),t1=dFdy(vPic);vec3 a=cross(p1,normal),b=cross(normal,p0);vec2 d=lie.rg*2.-1.;
   vec3 X=a*t0.x+b*t1.x,Y=a*t0.y+b*t1.y;float lx=dot(X,X),ly=dot(Y,Y);if(lx>0.&&ly>0.)normal=normalize(normal*sqrt(max(.05,1.-dot(d,d)))+X*(d.x*inversesqrt(lx))+Y*(d.y*inversesqrt(ly)));}`)
 }
 depth.onBeforeCompile=sh=>{Object.assign(sh.uniforms,own);sh.vertexShader=pull+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed,bent;dress(transformed,bent);transformed=(transformed-bent*.011)/1.6;')} // a little inside the body, so that it throws no patch of shade on its own clothes; see people.js about 1.6
 const group=(detail,shade)=>{
  const g=empty(),list=new T.InstancedInterleavedBuffer(new Float32Array(LIMIT*ROW),ROW);list.setUsage(T.DynamicDrawUsage)
  const fit=from=>{for(const k of ['position'])g.setAttribute(k,from.attributes[k]);g.setIndex(from.index)}
  g.setAttribute('instanceMatrix',new T.InterleavedBufferAttribute(list,16,0));['what','how','tones','more'].forEach((n,i)=>g.setAttribute(n,new T.InterleavedBufferAttribute(list,4,16+i*4)))
  const crowd=new T.InstancedMesh(g,material,LIMIT);crowd.customDepthMaterial=depth;crowd.frustumCulled=false;crowd.castShadow=!!shade;crowd.receiveShadow=!shade;crowd.name=(shade?'people shadow ':'people ')+['near','middle','far'][detail];if(shade)crowd.layers.set(1);crowd.count=0;return {crowd,list,fit}
 }
 const views=[0,1,2].map(d=>group(d)),shades=[1,2].map(d=>group(d,true)),all=[...views,...shades];let made=null,ready=false,running=false,warm=2, // in the first frames every group draws one person without a size, so that the programs are built behind the loading screen
  asked=false,tasks=[]
 // A large picture goes to the graphics chip in squares, one a frame, and is softened for the distance after the last one.
 // Room for both is set aside in the very first frame, behind the loading screen.
 const TILE=512,SIZE=[2048,2560],room=color=>{const t=new T.DataTexture(null,...SIZE,T.RGBAFormat,T.UnsignedByteType);t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.source.dataReady=false;t.needsUpdate=true;return t},sheets=[room(true),room()]
 // Straight into the texture: three.js's own copy asks the graphics chip for its settings first, which makes the game wait 10 ms each time.
 function write(g,t,x,y,w,h,data,last){
  const gl=g.getContext();g.state.activeTexture(gl.TEXTURE0);g.state.bindTexture(gl.TEXTURE_2D,g.properties.get(t).__webglTexture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);if(last)gl.generateMipmap(gl.TEXTURE_2D);g.state.unbindTexture()
 }
 function prepare(g){for(const t of sheets){g.initTexture(t);write(g,t,0,0,1,1,new Uint8Array(4),true)}}
 const picture=async(name,t)=>{
  const r=await get(name),whole=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),{width:w,height:h}=whole,jobs=[];if(w!==SIZE[0]||h!==SIZE[1])throw Error(name+' has another size')
  // As plain numbers, read from a small canvas: handing over the image itself would make the game wait for the graphics chip every time.
  const c=document.createElement('canvas');c.width=c.height=TILE;const pen=c.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'})
  for(let y=0;y<h;y+=TILE)for(let x=0;x<w;x+=TILE){
   pen.drawImage(whole,-x,-y);const data=new Uint8Array(pen.getImageData(0,0,TILE,TILE).data.buffer),last=x+TILE>=w&&y+TILE>=h;jobs.push(g=>write(g,t,x,y,TILE,TILE,data,last));await new Promise(r=>setTimeout(r,8))
  }
  whole.close();return [t,jobs]
 }
 const get=async n=>{const r=await fetch('photo/'+n);if(!r.ok)throw Error(n+' '+r.status);return r}
 async function load(){
  const pause=()=>new Promise(r=>setTimeout(r,4)),[raw,[ink,inks],[lie,lies]]=await Promise.all([get('crowd.bin').then(unzip),picture('crowd.webp',sheets[0]),picture('crowd-n.jpg',sheets[1])]);made=await unpack(raw,pause)
  const {points:p,poses:q}=made,half=new Uint16Array(q.data.length);for(let i=0;i<half.length;i++){half[i]=T.DataUtils.toHalfFloat(q.data[i]);if(i%90000===89999)await pause()}
  const pts=new T.DataTexture(p.data,p.width,p.height,T.RGBAIntegerFormat,T.UnsignedIntType);pts.internalFormat='RGBA32UI';pts.minFilter=pts.magFilter=T.NearestFilter;pts.unpackAlignment=4;pts.needsUpdate=true
  const mv=new T.DataTexture(half,q.width,q.height,T.RGBAFormat,T.HalfFloatType);mv.minFilter=mv.magFilter=T.LinearFilter;mv.needsUpdate=true
  const forms=[];for(const z of made.sizes){await pause();forms.push(order(z))}
  tasks=[g=>g.initTexture(pts),g=>g.initTexture(mv),...inks,...lies,()=>{own.points.value=pts;own.poses.value=mv;own.pInk.value=ink;own.pLie.value=lie;views.forEach((g,i)=>g.fit(forms[i]));shades.forEach((g,i)=>g.fit(forms[i+1]))}]
 }
 const at=new T.Object3D()
 function put({crowd,list:{array:v}},p,who,level,fade){
  const n=crowd.count;if(n>=LIMIT)return;const i=n*ROW+16,c=who,{takes}=made,set=takes[c.who],walk=set[c.walk],rest=set[c.rest],s=c.tall*(crowd.castShadow?1.6:1),parts=made.parts[level],code=a=>a?a[0]*STEP+a[1]:0,turn=x=>x-floor(x)
  at.position.set(p.x,p.y,p.z);at.rotation.set(0,p.a,0);at.scale.set(s*c.wide,s,s*c.wide);at.updateMatrix();crowd.setMatrixAt(n,at.matrix);at.matrix.toArray(v,n*ROW)
  v[i]=code(parts['head '+c.head]);v[i+1]=code(parts['body '+c.body]);v[i+2]=c.thing?code(parts['thing '+c.thing]):0;v[i+3]=rest.row+turn(p.time/rest.sec+c.seed)*rest.n
  v[i+4]=walk.row+turn(p.step/stride(walk,c)+c.seed)*walk.n;v[i+5]=p.pace;v[i+6]=fade;v[i+7]=c.seed;for(let k=0;k<4;k++)v[i+8+k]=c.tones[k]
  v[i+12]=c.code;v[i+13]=c.seed;v[i+14]=c.face;v[i+15]=c.belly;crowd.count=n+1
 }
 return {
  crowds:all.map(g=>g.crowd),shades:shades.map(g=>g.crowd),get ready(){return ready},get made(){return made},at,
  // Called behind the loading screen, when everything else has been loaded.
  early(renderer){if(asked)return;asked=true;prepare(renderer);load().then(async()=>{while(tasks.length&&!running){tasks.shift()(renderer);if(!tasks.length)ready=true;await new Promise(r=>setTimeout(r,2))}}).catch(e=>{console.warn('people',e);tasks=[]})},
  // Called every frame: whatever is left is handed over one picture at a time.
  tend(renderer){
   running=true
   if(!ready&&tasks.length&&renderer){tasks.shift()(renderer);if(!tasks.length)ready=true}
  },
  begin(){for(const g of all)g.crowd.count=0},
  add(p,far,seen,shaded,asked){
   if(!p.cast||p.cast.asked!==asked){p.cast=cast(p,asked,made);p.cast.asked=asked}
   const c=p.cast;if(seen){const level=far<NEAR?0:far<MIDDLE?1:2,edge=level<2?(far-([NEAR,MIDDLE][level]-BAND))/BAND:0;if(edge>0){put(views[level],p,c,level,1-edge||1e-3);put(views[level+1],p,c,level+1,-edge)}else put(views[level],p,c,level,0)}
   if(shaded)put(shades[far<11?0:1],p,c,far<11?1:2,0)
  },
  end(){if(warm){warm--;for(const {crowd,list} of all){crowd.visible=true;if(!crowd.count){list.array.fill(0,0,ROW);crowd.count=1}send(list,crowd.count)}return}for(const {crowd,list} of all)if(crowd.visible=crowd.count>0)send(list,crowd.count)}
 }
}
