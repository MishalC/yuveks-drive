// The studio for the pictures of the selection screen. Follows light backwards from the camera through the real shapes, so paint, glass and
// lamps reflect each other and the ground. Runs only in the browser that photo/garage.mjs opens, never in the game.
import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

const WIDE=4096 // texels across a data picture
const code=`precision highp float;precision highp int;precision highp sampler2D;
layout(location=0) out vec4 outBody;layout(location=1) out vec4 outGround;layout(location=2) out vec4 outWet;
uniform sampler2D nodes,tris,norms,stuffs,marks,dusk;
uniform vec3 eye,right,up,ahead,lampAt[LAMPS],lampU[LAMPS],lampV[LAMPS],lampGlow[LAMPS];uniform vec4 lampSoft[LAMPS];uniform float lampShare[LAMPS];
uniform vec2 size,lens,shift;uniform float pass_,seed,sky;
const float PI=3.14159265;
uint state;
float rnd(){state=state*747796405u+2891336453u;uint w=((state>>((state>>28u)+4u))^state)*277803737u;w=(w>>22u)^w;return float(w>>8u)*5.9604645e-8;}
vec4 get(sampler2D t,int i){return texelFetch(t,ivec2(i&${WIDE-1},i>>12),0);}
struct Hit{float t;int tri;vec2 uv;};
float box(vec3 lo,vec3 hi,vec3 o,vec3 k,float far){vec3 a=(lo-o)*k,b=(hi-o)*k,n=min(a,b),f=max(a,b);float s=max(max(n.x,n.y),max(n.z,0.)),e=min(min(f.x,f.y),min(f.z,far));return e>=s?s:1e9;}
// Nearest thing along a ray, or for shadows how much light comes through: glass lets most of it pass.
bool nearest(vec3 o,vec3 d,float far,out Hit h){
 vec3 k=1./(d+vec3(equal(d,vec3(0.)))*1e-9);int pile[40],top=0,n=0;h.t=far;h.tri=-1;
 for(int guard=0;guard<2000;guard++){
  if(n>=0){
   vec4 a=get(nodes,n*4),b=get(nodes,n*4+1),c=get(nodes,n*4+2),e=get(nodes,n*4+3);
   float p=box(a.xyz,b.xyz,o,k,h.t),q=box(c.xyz,e.xyz,o,k,h.t);int l=int(a.w),r=int(c.w);
   if(p<1e9&&q<1e9){if(p<q){pile[top++]=r;n=l;}else{pile[top++]=l;n=r;}continue;}
   if(p<1e9){n=l;continue;}if(q<1e9){n=r;continue;}
  }else{
   int f=-n-1,first=f>>3,count=(f&7)+1;
   for(int i=first;i<first+count;i++){
    vec3 v=get(tris,i*3).xyz,e1=get(tris,i*3+1).xyz,e2=get(tris,i*3+2).xyz,P=cross(d,e2);float D=dot(e1,P);if(abs(D)<1e-14)continue;
    vec3 s=o-v;float u=dot(s,P)/D;if(u<0.||u>1.)continue;vec3 Q=cross(s,e1);float w=dot(d,Q)/D;if(w<0.||u+w>1.)continue;
    float t=dot(e2,Q)/D;if(t>0.&&t<h.t){h.t=t;h.tri=i;h.uv=vec2(u,w);}
   }
  }
  if(top==0)break;n=pile[--top];
 }
 return h.tri>=0;
}
vec3 through(vec3 o,vec3 d,float far){
 vec3 k=1./(d+vec3(equal(d,vec3(0.)))*1e-9),pass=vec3(1.);int pile[40],top=0,n=0;
 for(int guard=0;guard<2000;guard++){
  if(n>=0){
   vec4 a=get(nodes,n*4),b=get(nodes,n*4+1),c=get(nodes,n*4+2),e=get(nodes,n*4+3);
   bool p=box(a.xyz,b.xyz,o,k,far)<1e9,q=box(c.xyz,e.xyz,o,k,far)<1e9;int l=int(a.w),r=int(c.w);
   if(p&&q){pile[top++]=r;n=l;continue;}if(p){n=l;continue;}if(q){n=r;continue;}
  }else{
   int f=-n-1,first=f>>3,count=(f&7)+1;
   for(int i=first;i<first+count;i++){
    vec4 A=get(tris,i*3),B=get(tris,i*3+1);vec3 v=A.xyz,e1=B.xyz,e2=get(tris,i*3+2).xyz,P=cross(d,e2);float D=dot(e1,P);if(abs(D)<1e-14)continue;
    vec3 s=o-v;float u=dot(s,P)/D;if(u<0.||u>1.)continue;vec3 Q=cross(s,e1);float w=dot(d,Q)/D;if(w<0.||u+w>1.)continue;
    float t=dot(e2,Q)/D;if(t>0.&&t<far){if(B.w<.5)return vec3(0.);pass*=get(stuffs,int(A.w)*4+3).rgb*.9;if(max(pass.r,max(pass.g,pass.b))<.02)return vec3(0.);}
   }
  }
  if(top==0)break;n=pile[--top];
 }
 return pass;
}
// The evening round the car: the game's own skyline picture, blurred, carried on all the way round and dimmer behind the camera.
vec3 evening(vec3 d){
 float a=atan(dot(d,right),dot(d,ahead*vec3(1.,0.,1.)))/PI,rise=d.y/max(length(d.xz),1e-3),f=abs(a);
 float u=.5+a*1.35;u=abs(mod(u+1.,2.)-1.);float v=clamp(.442+max(rise,.0)*.62,.442,.985);
 vec3 c=textureLod(dusk,vec2(u,v),5.).rgb;c=mix(c,vec3(.018,.055,.075),smoothstep(.5,1.6,rise));
 c=mix(c,c*vec3(.35,.42,.6)+vec3(.006,.01,.018),smoothstep(.3,.75,f));
 return sky*c*mix(.25,1.,smoothstep(-.06,.03,d.y));
}
float soft(int i,vec2 q){vec2 e=1.-abs(q);vec4 s=lampSoft[i];return smoothstep(0.,s.x,e.x)*smoothstep(0.,s.y,e.y)*mix(1.,.5+.5*q.y,s.z)*mix(1.,.5+.5*q.x,s.w);}
// Light panels met by a ray that has not been counted already.
vec3 panels(vec3 o,vec3 d,float far){
 vec3 sum=vec3(0.);for(int i=0;i<LAMPS;i++){vec3 n=cross(lampU[i],lampV[i]);float c=dot(d,n);if(c>=0.)continue;float t=dot(lampAt[i]-o,n)/c;if(t<=0.||t>far)continue;
  vec3 p=o+d*t-lampAt[i];vec2 q=vec2(dot(p,lampU[i])/dot(lampU[i],lampU[i]),dot(p,lampV[i])/dot(lampV[i],lampV[i]));if(max(abs(q.x),abs(q.y))<1.)sum+=lampGlow[i]*soft(i,q);}
 return sum;
}
// One point on one panel: its light on a surface, before shadow.
vec3 lit(vec3 p,vec3 n,out vec3 d,out float far){
 float k=rnd();int i=0;for(;i<LAMPS-1;i++){if(k<lampShare[i])break;k-=lampShare[i];}
 vec2 q=vec2(rnd(),rnd())*2.-1.;vec3 to=lampAt[i]+lampU[i]*q.x+lampV[i]*q.y-p,N=cross(lampU[i],lampV[i]);float l=length(to),area=length(N)*4.;d=to/l;far=l;
 return lampGlow[i]*soft(i,q)*max(dot(n,d),0.)*max(-dot(N,d)/length(N),0.)*area/(l*l*lampShare[i]*PI);
}
void basis(vec3 n,out vec3 a,out vec3 b){float s=n.z>=0.?1.:-1.,k=-1./(s+n.z),c=n.x*n.y*k;a=vec3(1.+s*n.x*n.x*k,s*c,-s*n.x);b=vec3(c,s+n.y*n.y*k,-n.y);}
vec3 bounce(vec3 n){float a=rnd()*2.*PI,r=rnd();vec3 x,y;basis(n,x,y);return normalize(x*cos(a)*sqrt(r)+y*sin(a)*sqrt(r)+n*sqrt(max(0.,1.-r)));}
float fresnel(float c,float f0){float m=clamp(1.-c,0.,1.);return f0+(1.-f0)*m*m*m*m*m;}
// A facet of a rough surface, chosen among those the eye sees.
vec3 facet(vec3 V,vec3 n,float a){
 vec3 x,y;basis(n,x,y);vec3 v=vec3(dot(V,x),dot(V,y),dot(V,n)),h=normalize(vec3(a*v.xy,v.z));float l=dot(h.xy,h.xy);vec3 s=l>0.?vec3(-h.y,h.x,0.)/sqrt(l):vec3(1.,0.,0.),t=cross(h,s);
 float r=sqrt(rnd()),g=2.*PI*rnd(),p=r*cos(g),q=r*sin(g),w=.5*(1.+h.z);q=(1.-w)*sqrt(max(0.,1.-p*p))+w*q;
 vec3 m=p*s+q*t+sqrt(max(0.,1.-p*p-q*q))*h;m=normalize(vec3(a*m.xy,max(1e-5,m.z)));return x*m.x+y*m.y+n*m.z;
}
float shade(float c,float a){float k=a*a;return 2.*c/(c+sqrt(k+(1.-k)*c*c));}
float grain(vec2 p){uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;return float(n>>8u)*5.9604645e-8;}
void main(){
 ivec2 px=ivec2(gl_FragCoord.xy);state=uint(px.x)*1973u+uint(px.y)*9277u+uint(pass_)*26699u+uint(seed)*104729u+1u;rnd();rnd();
 // A small bell-shaped spread over the neighbouring points keeps edges smooth but sharp.
 vec2 j=vec2(rnd(),rnd());j=mix(sqrt(2.*j)-1.,1.-sqrt(2.-2.*j),step(.5,j))*.82;
 vec2 s=(gl_FragCoord.xy+j)/size*2.-1.;vec3 o=eye,d=normalize(ahead+right*((s.x+shift.x)*lens.x)+up*((s.y+shift.y)*lens.y));
 vec3 power=vec3(1.),sum=vec3(0.);bool counted=false,straight=true,wet=false;float solid=0.,alpha=0.,share=1.;outBody=outGround=outWet=vec4(0.);
 for(int step_=0;step_<10;step_++){
  Hit h;bool met=nearest(o,d,1e3,h);float ground=d.y<0.?-o.y/d.y:1e9;
  bool floor_=ground>0.&&ground<h.t&&ground<60.;if(floor_){met=true;h.t=ground;}
  if(!straight&&!counted)sum+=power*panels(o,d,met?h.t:1e3);
  if(!met){
   if(straight){alpha=share-dot(power,vec3(.3333));break;}
   sum+=power*evening(d);break;
  }
  vec3 p=o+d*h.t;
  if(floor_){
   if(wet)break;
   if(straight){ // Seen straight on: only what the vehicle takes away from the light there, and its reflection in the wet road.
    float k=dot(power,vec3(.3333));alpha=share-k;vec3 l;float far,all=0.,here=0.;
    for(int i=0;i<2;i++){vec3 c=lit(p,vec3(0.,1.,0.),l,far);float e=dot(c,vec3(.3333));all+=e;if(e>0.)here+=e*dot(through(p+vec3(0.,2e-4,0.),l,far),vec3(.3333));}
    l=bounce(vec3(0.,1.,0.));float e=dot(evening(l),vec3(.3333))*2.;Hit q;all+=e;if(!nearest(p+vec3(0.,2e-4,0.),l,50.,q))here+=e;
    outGround=vec4(0.,here,all,1.)*k;if(solid>0.)break;
    vec2 g=p.xz*vec2(90.,90.);vec3 n=normalize(vec3((grain(g)-.5)*.05,1.,(grain(g+71.)-.5)*.05)),m=facet(-d,n,.2);l=reflect(d,m);if(l.y<=0.)break;
    wet=true;straight=false;power*=fresnel(dot(-d,m),.045);o=p+vec3(0.,3e-4,0.);d=l;if(!nearest(o,d,30.,q)){break;}continue;
   }
   // Seen in the paint: the studio floor, lighter than the road so that the lower half of a dark car keeps its shape.
   vec3 l;float far;vec3 c=lit(p,vec3(0.,1.,0.),l,far);if(dot(c,c)>0.)c*=through(p+vec3(0.,2e-4,0.),l,far);
   vec3 tone=vec3(.11,.11,.117);
   if(rnd()<.5){sum+=power*tone*c*2.;power*=tone*2.;d=bounce(vec3(0.,1.,0.));counted=true;}
   else{vec3 m=facet(-d,vec3(0.,1.,0.),.3),r=reflect(d,m);if(r.y<=0.)break;power*=2.*fresnel(dot(-d,m),.04);d=r;counted=false;}
   o=p+vec3(0.,3e-4,0.);if(max(power.r,max(power.g,power.b))<.003)break;continue;
  }
  if(straight&&solid==0.)solid=1.;
  vec4 A=get(tris,h.tri*3),B=get(tris,h.tri*3+1),C=get(tris,h.tri*3+2),Na=get(norms,h.tri*3),Nb=get(norms,h.tri*3+1),Nc=get(norms,h.tri*3+2);int id=int(A.w)*4;
  vec4 m0=get(stuffs,id),m1=get(stuffs,id+1),m2=get(stuffs,id+2),m3=get(stuffs,id+3);
  vec3 N=normalize(Na.xyz*(1.-h.uv.x-h.uv.y)+Nb.xyz*h.uv.x+Nc.xyz*h.uv.y),G=normalize(cross(B.xyz,C.xyz));
  if(dot(G,d)>0.)G=-G;if(dot(N,G)<0.)N=-N;
  // Where a smoothed direction turns away from the eye it is bent back just into view.
  float away=dot(N,-d);if(away<.02)N=normalize(N+(-d)*(.02-away)*1.02);
  int kind=int(m0.w);
  if(kind==2){ // A thin sheet of glass: reflects at both faces, lets the rest through.
   float f=fresnel(abs(dot(N,d)),.043),R=2.*f/(1.+f)*(1.-m1.y),q=clamp(R,.3,.7);
   if(rnd()<q){power*=R/q;if(straight)alpha=share*R/q;d=reflect(d,N);if(dot(d,G)<=0.)d=reflect(d,G);o=p+G*2e-4;straight=false;counted=false;}
   else{vec3 t=m3.rgb*(1.-R)/(1.-q);power*=t;share*=(1.-R)/(1.-q);o=p+d*3e-4;}
   if(max(power.r,max(power.g,power.b))<.003)break;continue;
  }
  if(straight){alpha=share;straight=false;}
  vec3 tone=m0.rgb;float rough=m1.x,metal=m1.y,coat=m1.z;
  if(m2.w>=0.){ // Words: whole steps across and the rest up, from the corners of the plate.
   vec3 k=vec3(1.-h.uv.x-h.uv.y,h.uv),w=vec3(Na.w,Nb.w,Nc.w);vec2 q=vec2(dot(floor(w),k)*.001,dot(fract(w),k)/.9);
   vec4 ink=textureLod(marks,vec2(clamp(q.x,.002,.998),(m2.w+1.-clamp(q.y,.01,.99))*.125),0.);tone=mix(tone,ink.rgb,ink.a);}
  sum+=power*m2.rgb;
  // What the game paints on: the wire mesh of a grille, weave and grain, and the small mirrors inside a red or yellow lens.
  int drawn=int(m3.w+.5);
  if(drawn==11){vec2 q=fract(vec2(p.x+step(.5,fract(p.y*23.))*.0217,p.y)*vec2(23.,46.))-.5;float wire=smoothstep(.27,.38,max(abs(q.x),abs(q.y)));tone=mix(tone*.2,vec3(.026),wire);rough=mix(.9,.3,wire);}
  else if(drawn==14||drawn==15){vec2 q=vec2(p.x+p.z,p.y)*150.;N=normalize(N+(vec3(grain(q),grain(q+37.),grain(q+71.))-.5)*.7);if(dot(N,d)>-.02)N=G;}
  else if(drawn==12||drawn==10){vec3 q=p*(drawn==12?620.:420.);N=normalize(N+(vec3(grain(q.xy+q.zz),grain(q.zy+41.),grain(q.xz+q.yy+83.))-.5)*(drawn==12?.22:.16));if(dot(N,d)>-.02)N=G;}
  vec3 V=-d;float c=max(dot(N,V),1e-3);
  if(coat>0.){ // Clear lacquer over everything else.
   float a=max(m1.w*m1.w,1e-4);vec3 m=facet(V,N,a);float f=fresnel(dot(V,m),.045)*coat,q=clamp(f*2.,.25,.75);
   if(rnd()<q){vec3 r=reflect(d,m);if(dot(r,G)<=0.)break;power*=f*shade(max(dot(r,N),1e-3),a)/q;d=r;o=p+G*2e-4;counted=false;continue;}
   power*=(1.-fresnel(c,.045)*coat)/(1.-q);
  }
  float a=max(rough*rough,2e-4),base=mix(.04*(1.-coat),1.,metal);vec3 m=facet(V,N,a);vec3 F=mix(vec3(fresnel(dot(V,m),.04)*(1.-coat)),tone+(1.-tone)*pow(clamp(1.-dot(V,m),0.,1.),5.),metal);
  float q=metal>.95?1.:clamp(max(F.r,max(F.g,F.b)),.15,.85);
  if(rnd()<q){vec3 r=reflect(d,m);if(dot(r,G)<=0.||dot(r,N)<=0.)break;power*=F*shade(dot(r,N),a)/q;d=r;counted=false;}
  else{
   power*=tone*(1.-metal)*(1.-fresnel(c,.04)*(1.-coat))/(1.-q);
   vec3 l;float far;vec3 e=lit(p,N,l,far);if(dot(e,e)>0.&&dot(l,G)>0.)sum+=power*e*through(p+G*2e-4,l,far);
   d=bounce(N);if(dot(d,G)<=0.)break;counted=true;
  }
  o=p+G*2e-4;
  float big=max(power.r,max(power.g,power.b));if(big<.003)break;if(step_>2){float live=min(.95,big*1.5);if(rnd()>live)break;power/=live;}
 }
 sum=min(sum,vec3(24.));if(any(isnan(sum)))sum=vec3(0.);
 if(wet)outWet=vec4(sum,0.);else outBody=vec4(sum,solid);outWet.w=1.; // how often this point was looked at
 outGround.x=alpha;
}`

const post=(path,body)=>fetch(path,{method:'POST',body})
async function main(){
 const job=await (await fetch('job.json')).json(),raw=await (await fetch('shape.bin')).arrayBuffer(),{W,H,counts,lamps,view}=job
 const r=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'}),gl=r.getContext();r.setSize(8,8,false)
 if(!gl.getExtension('EXT_color_buffer_float')||!gl.getExtension('EXT_float_blend'))throw Error('This browser cannot add up light in full precision')
 let at=0;const sheet=n=>{const h=Math.max(1,Math.ceil(n/WIDE)),a=new Float32Array(WIDE*h*4);a.set(new Float32Array(raw,at,n*4));at+=n*16;const t=new T.DataTexture(a,WIDE,h,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t}
 const [nodes,tris,norms,stuffs]=counts.map(sheet),load=async(u,mips)=>{const t=await new T.TextureLoader().loadAsync(u);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=mips;t.minFilter=mips?T.LinearMipmapLinearFilter:T.LinearFilter;return t}
 const dusk=await load('colombo.jpg',true),marks=new T.CanvasTexture(writing(job.plates));marks.colorSpace=T.SRGBColorSpace;marks.generateMipmaps=false;marks.minFilter=T.LinearFilter;marks.flipY=false
 const v=a=>new T.Vector3(...a),share=lamps.map(l=>Math.hypot(...l.u)*Math.hypot(...l.v)*(l.glow[0]+l.glow[1]+l.glow[2])),all=share.reduce((a,b)=>a+b)
 const u={nodes,tris,norms,stuffs,marks,dusk,eye:v(view.eye),right:v(view.right),up:v(view.up),ahead:v(view.ahead),size:new T.Vector2(W,H),lens:new T.Vector2(...view.lens),shift:new T.Vector2(...view.shift),pass_:0,seed:job.seed,sky:job.sky,
  lampAt:lamps.map(l=>v(l.at)),lampU:lamps.map(l=>v(l.u)),lampV:lamps.map(l=>v(l.v)),lampGlow:lamps.map(l=>v(l.glow)),lampSoft:lamps.map(l=>new T.Vector4(...l.soft)),lampShare:share.map(s=>s/all)}
 const m=new T.RawShaderMaterial({glslVersion:T.GLSL3,defines:{LAMPS:lamps.length},uniforms:Object.fromEntries(Object.entries(u).map(([k,value])=>[k,{value}])),vertexShader:'in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:code,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor})
 // Two sums, filled in turn: what differs between them is noise, and can be taken out later.
 const two=[0,1].map(()=>new T.WebGLRenderTarget(W,H,{count:3,type:T.FloatType,format:T.RGBAFormat,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})),quad=new FullScreenQuad(m)
 r.autoClear=false;r.setClearColor(0,0);for(const t of two){t.scissorTest=false;r.setRenderTarget(t);r.clear();t.scissorTest=true}
 // Small tiles, never more than three asked for at once, so the screen of whoever uses this machine keeps moving.
 const line=new MessageChannel(),next=()=>new Promise(go=>{line.port1.onmessage=go;line.port2.postMessage(0)}),asked=[],room=async most=>{while(asked.length>most){const k=gl.clientWaitSync(asked[0],0,0);if(k===gl.TIMEOUT_EXPIRED)await next();else gl.deleteSync(asked.shift())}}
 let n=0,slow=0;const begun=performance.now()
 while(n<job.passes&&performance.now()-begun<job.time*1000){
  m.uniforms.pass_.value=n;const t=two[n%2],turn=n>>1
  for(const [x,y,every] of job.tiles)if(turn%every===0){const a=performance.now();t.scissor.set(x*job.tile,y*job.tile,job.tile,job.tile);r.setRenderTarget(t);quad.render(r);asked.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0));gl.flush();await room(2);slow=Math.max(slow,performance.now()-a)}
  n++
 }
 await room(0)
 const wrong=gl.getError(),part=new Float32Array(W*H*4);for(const h of [0,1]){r.setRenderTarget(two[h]);for(let i=0;i<3;i++){gl.readBuffer(gl.COLOR_ATTACHMENT0+i);gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,part);await post('part'+(h*3+i),part)}}
 await post('done',JSON.stringify({passes:n,seconds:(performance.now()-begun)/1000,slow,wrong,gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)}))
}
// The words on the pictures, one row of eight each: the front plate, the back plate.
function writing(plates){
 const c=document.createElement('canvas');c.width=1024;c.height=8*256;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle'
 plates.forEach((p,i)=>{const Y=i*256;g.fillStyle=i?'#f0b90f':'#eeeeea';g.fillRect(0,Y,1024,256);g.strokeStyle='#15161a';g.lineWidth=12;g.beginPath();g.roundRect(18,Y+18,988,220,24);g.stroke();g.fillStyle='#15161a';g.font='bold 74px Arial';g.fillText('WP',130,Y+134);g.font='900 190px "Arial Narrow",Arial';g.fillText(p,590,Y+140,760)})
 return c
}
main().catch(e=>post('done',JSON.stringify({error:e.stack})))
