// Photo look: photographed sky, a sun measured from it, haze, ambient occlusion,
// temporal edge smoothing and a film-like response. WebGL 2 only.
import {createPace} from './pace.js'
import * as T from 'three'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Measured from the sky photo: the sun is 47.9 degrees up, as on a mid-afternoon in Colombo. It is turned to stand over the sea, a little north of west.
const AZIMUTH=-160*Math.PI/180,HEIGHT=47.879*Math.PI/180,TURN=(34.265+160)/360
export const sunDirection=new T.Vector3(Math.cos(HEIGHT)*Math.cos(AZIMUTH),Math.sin(HEIGHT),Math.cos(HEIGHT)*Math.sin(AZIMUTH))
export const SUN=[7.1,6.65,5.6]

// Surfaces read their pictures a little sharper than usual. The jittered frames smooth what that leaves rough.
export const CRISP='#undef texture2D\n#define texture2D(s,u) texture(s,u,-.5)\n'

const skyCode=`
uniform sampler2D skyBase,skyDetail;
vec2 skyAt(vec3 d){return vec2(fract(atan(d.z,d.x)*.15915494+${(TURN+.5).toFixed(6)}),.5-asin(clamp(d.y,-1.,1.))*.31830989);}
vec3 horizon(vec3 d){float u=skyAt(d).x;return .5*(textureLod(skyBase,vec2(u,.474),0.).rgb+textureLod(skyBase,vec2(u,.489),0.).rgb);}
vec3 skyColor(vec3 d){
 vec2 q=skyAt(d);q.y=min(q.y,.5);
 vec3 k=textureLod(skyDetail,vec2(q.x,q.y*${(2048/1040).toFixed(6)}),0.).rgb;
 return textureLod(skyBase,q,0.).rgb*k*k*4.;
}`
const vertex=`in vec3 position;in vec2 uv;out vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}`
const head=`precision highp float;precision highp int;precision highp sampler2D;in vec2 at;out vec4 color;`
const view=`
uniform vec4 lens; // tangent of the half angles, near, far
float metres(float d){return 2.*lens.z*lens.w/(lens.w+lens.z-(d*2.-1.)*(lens.w-lens.z));}
float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`

// Ground truth style ambient occlusion at half size: two slices, four steps each way.
const occlusion=head+view+`
uniform sampler2D depthMap;uniform vec2 size;uniform float frame;
vec3 place(vec2 u){float z=metres(textureLod(depthMap,u,0.).r);return vec3((u*2.-1.)*lens.xy*z,-z);}
void main(){
 vec3 P=place(at);
 if(-P.z>110.){color=vec4(1.,-P.z,0.,1.);return;}
 vec2 e=1./size;
 vec3 r=place(at+vec2(e.x,0.))-P,l=P-place(at-vec2(e.x,0.)),t=place(at+vec2(0.,e.y))-P,b=P-place(at-vec2(0.,e.y));
 vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b)),V=normalize(-P);
 float reach=1.5,wide=min(reach*.5/(lens.y*-P.z),.16),seed=noise(gl_FragCoord.xy+frame*5.588238),far=noise(gl_FragCoord.yx+frame*3.7+17.);
 float sum=0.;
 for(int i=0;i<2;i++){
  float a=(float(i)+seed)*1.5707963;vec3 D=vec3(cos(a),sin(a),0.);reach=i==0?1.2:4.5;wide=min(reach*.5/(lens.y*-P.z),i==0?.14:.2); // close creases, then the wide shade under awnings, stalls and vehicles
  vec3 axis=normalize(cross(D,V)),flat_=N-axis*dot(N,axis);
  float len=length(flat_),c=clamp(dot(flat_,V)/len,-1.,1.),n=sign(dot(D-V*dot(D,V),flat_))*acos(c);
  vec2 rise=vec2(-1.);
  for(int j=0;j<4;j++){
   float k=(float(j)+far)/4.;vec2 o=D.xy*vec2(lens.y/lens.x,1.)*wide*max(k*k,.0);
   o+=sign(D.xy)*e*.8;
   vec3 A=place(at+o)-P,B=place(at-o)-P;float x=length(A),y=length(B);
   rise=max(rise,vec2(mix(dot(A,V)/x,-1.,clamp(x/reach*1.15-.15,0.,1.)),mix(dot(B,V)/y,-1.,clamp(y/reach*1.15-.15,0.,1.))));
  }
  vec2 h=vec2(acos(rise.x),-acos(rise.y));
  h=vec2(n+min(h.x-n,1.5707963),n+max(h.y-n,-1.5707963));
  vec2 arc=.25*(c+2.*h*sin(n)-cos(2.*h-n));
  sum+=len*(arc.x+arc.y);
 }
 color=vec4(clamp(mix(sum*.5,1.,smoothstep(60.,110.,-P.z)),0.,1.),-P.z,0.,1.);
}`

// Occlusion, haze and the sky behind everything.
const compose=head+view+skyCode+`
uniform sampler2D scene,depthMap,shade;uniform vec2 half_;uniform vec3 right,up,ahead,sun;uniform float eye,density;
// The pale air of a humid afternoon: near white, a little brighter and warmer towards the sun.
vec3 haze(vec3 d){vec3 h=horizon(d);float l=dot(h,vec3(.2126,.7152,.0722)),a=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(sun.x,0.,sun.z))),0.);return mix(vec3(l),h,.55)*mix(vec3(.97,1.,1.03),vec3(1.16,1.1,1.),a*a*a);}
void main(){
 float d=textureLod(depthMap,at,0.).r;
 vec2 s=at*2.-1.;vec3 ray=ahead+right*(s.x*lens.x)+up*(s.y*lens.y);float stretch=length(ray);ray/=stretch;
 if(d>=1.){
  vec3 c=skyColor(ray)*mix(vec3(1.),vec3(.8,.96,1.08),smoothstep(.0,.5,ray.y));c=mix(c,haze(ray),.55*exp(-max(ray.y,0.)*7.));float a=dot(ray,sun);
  c+=vec3(1.,.97,.9)*(smoothstep(.99992,.99997,a)*60.+pow(max(a,0.),900.)*3.);
  color=vec4(mix(c,haze(ray),smoothstep(.035,-.004,ray.y)),1.);return;
 }
 vec3 c=textureLod(scene,at,0.).rgb;float z=metres(d);
 vec2 p=at*half_-.5,f=fract(p);ivec2 i=ivec2(floor(p)),top=ivec2(half_)-1;float total=0.,ao=0.;
 for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){
  if((x==-1||x==2)&&(y==-1||y==2))continue;
  vec2 q=texelFetch(shade,clamp(i+ivec2(x,y),ivec2(0),top),0).rg,o=abs(vec2(x,y)-f);
  float w=max(0.,2.-o.x)*max(0.,2.-o.y)*exp(-abs(q.y-z)*14./z)+.0001;ao+=q.x*w;total+=w;
 }
 ao/=total;
 // Direct sun is hardly occluded, so bright surfaces keep most of their light.
 float lit=dot(c,vec3(.2126,.7152,.0722));
 float shady=mix(1.,.5,smoothstep(.15,.8,lit));float dim=ao*ao*.35+ao*.65;
 // What is hidden from the sky still gets light from its neighbours, and that light is warm.
 c*=mix(vec3(1.),dim*(1.+.22*(1.-ao)*vec3(1.1,1.,.84)),shady);
 float metre=z*stretch,climb=ray.y*metre,air=abs(climb)<.5?1.:(1.-exp(-climb/260.))/(climb/260.);
 float mist=1.-exp(-density*max(metre-35.,0.)*air*exp(-eye/260.)); // the near street stays clear
 color=vec4(mix(c,haze(ray),mist),1.);
}`

// Temporal smoothing. Blends jittered frames, rebuilds detail when drawing below full size, and clips stale colour.
const resolve=head+`
uniform sampler2D now,past,depthMap;uniform vec2 size,outSize,jitter;uniform mat4 back,ago,inside,outside;uniform vec3 boxA,boxB;uniform float fresh,body,frame;
#ifdef TWO // the other player's vehicle, which moves as well
uniform mat4 inside2,outside2;uniform vec3 boxC,boxD;uniform float other;
#endif
// Works on the square root of the compressed colour, which ten bits a channel can hold without bands.
vec3 toY(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),c.r*.5-c.b*.5,-c.r*.25+c.g*.5-c.b*.25);}
vec3 pack(vec3 c){return sqrt(c/(1.+max(c.r,max(c.g,c.b))));}
vec4 store(vec3 y){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+frame*5.588238,vec2(.06711056,.00583715))))-.5;return vec4(clamp(vec3(y.x+y.y-y.z,y.x+y.z,y.x-y.y-y.z)+n/1023.,0.,1.),1.);}
vec3 memory(vec2 u){
 vec2 p=u*outSize,c=floor(p-.5)+.5,f=p-c,f2=f*f,f3=f2*f;
 vec2 w0=-.5*f3+f2-.5*f,w1=1.5*f3-2.5*f2+1.,w3=.5*f3-.5*f2,w2=1.-w0-w1-w3,w=w1+w2,m=(c+w2/w)/outSize,a=(c-1.)/outSize,b=(c+2.)/outSize;
 vec4 s=vec4(textureLod(past,m,0.).rgb,1.)*w.x*w.y;
 s+=vec4(textureLod(past,vec2(m.x,a.y),0.).rgb,1.)*w.x*w0.y+vec4(textureLod(past,vec2(a.x,m.y),0.).rgb,1.)*w0.x*w.y;
 s+=vec4(textureLod(past,vec2(b.x,m.y),0.).rgb,1.)*w3.x*w.y+vec4(textureLod(past,vec2(m.x,b.y),0.).rgb,1.)*w.x*w3.y;
 return max(s.rgb/s.a,0.);
}
void main(){
 vec2 p=at*size;ivec2 mid=ivec2(floor(p+jitter)),top=ivec2(size)-1;
 vec3 sum=vec3(0.),m1=vec3(0.),m2=vec3(0.),lo=vec3(9.),hi=vec3(-9.);float total=0.,near=1.,best=0.;ivec2 front=mid;
 for(int k=0;k<5;k++){
  ivec2 i=clamp(mid+(k==0?ivec2(0):k<3?ivec2(k*2-3,0):ivec2(0,k*2-7)),ivec2(0),top);vec3 c=toY(pack(texelFetch(now,i,0).rgb));
  vec2 o=vec2(i)+.5-jitter-p;float w=exp(-2.29*dot(o,o));
  sum+=c*w;total+=w;best=max(best,w);m1+=c;m2+=c*c;lo=min(lo,c);hi=max(hi,c);
  float d=texelFetch(depthMap,i,0).r;if(d<near){near=d;front=i;}
 }
 vec3 c=sum/total;
 if(fresh>.5){color=store(c);return;}
 vec4 W=back*vec4(at*2.-1.,near*2.-1.,1.);W/=W.w;
 #ifdef TWO
 if(other>.5){vec3 q=(inside2*W).xyz;if(all(greaterThan(q,boxC))&&all(lessThan(q,boxD)))W=outside2*vec4(q,1.);}
 #endif
 if(body>.5){vec3 q=(inside*W).xyz;if(all(greaterThan(q,boxA))&&all(lessThan(q,boxB)))W=outside*vec4(q,1.);}
 vec4 C=ago*vec4(W.xyz,1.);vec2 u=C.xy/C.w*.5+.5;
 if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))||C.w<=0.){color=store(c);return;}
 m1/=5.;vec3 dev=sqrt(max(m2/5.-m1*m1,0.))*1.4;lo=max(lo,m1-dev);hi=min(hi,m1+dev);
 vec3 h=toY(memory(u)),mean=.5*(hi+lo),reach=.5*(hi-lo)+1e-4,off=(h-mean)/reach;float over=max(max(abs(off.x),abs(off.y)),abs(off.z));
 if(over>1.)h=mean+(h-mean)/over;
 float speed=length((u-at)*outSize);
 float mixer=clamp(.085*best/.55+.05*min(speed*.05,1.),.03,.25);
 color=store(mix(h,c,mixer));
}`

// Exposure, AgX response, light grading, sharpening and a trace of grain to hide banding.
const develop=head+`
uniform sampler2D photo;uniform vec2 step_;uniform float frame,sharp;
#define saturate(a) clamp(a,0.,1.)
${T.ShaderChunk.tonemapping_pars_fragment}
vec3 soft(vec2 u){vec3 c=textureLod(photo,u,0.).rgb;return c*c;}
void main(){
 vec3 c=soft(at);
 vec3 a=soft(at+vec2(step_.x,0.)),b=soft(at-vec2(step_.x,0.)),d=soft(at+vec2(0.,step_.y)),e=soft(at-vec2(0.,step_.y));
 vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));
 c=clamp(c+(c*4.-a-b-d-e)*sharp,lo*.9,hi*1.06);c=c/max(1.-max(c.r,max(c.g,c.b)),.002);
 c*=vec3(1.,1.,.985); // white balance part way towards the warm sun
 vec2 v=at-.5;c*=1.-dot(v,v)*.16;
 c=AgXToneMapping(c);
 float y=dot(c,vec3(.2126,.7152,.0722));
 c=max(mix(vec3(y),c,1.42),0.);
 c=mix(c,c*c*(3.-2.*c),.5);
 c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(.41666))-.055,step(.0031308,c));
 float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+mod(frame,64.)*5.588238,vec2(.06711056,.00583715))))-.5;
 color=vec4(c+g*.011,1.);
}`

const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r}

// Six turned samples in place of sixteen fixed ones: the turn changes every frame (passed in as the light's shadow
// radius) and the temporal pass blends them into a soft edge. The edge of the shadowed area fades out.
export function patchShadows(){
 const whole='shadowmap_pars_fragment',from='#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',code=T.ShaderChunk[whole],a=code.indexOf(from),b=code.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',a)
 if(a>0&&b>a)T.ShaderChunk[whole]=code.slice(0,a+from.length)+`
			float turn=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy+shadowRadius*5.588238,vec2(.06711056,.00583715))));shadow=0.;
			for(int i=0;i<6;i++){float q=turn+float(i)*2.3999632;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(q),sin(q))*sqrt((float(i)+.5)/6.)*1.75/shadowMapSize,shadowCoord.z);}
			shadow/=6.;
		`+code.slice(b)
 const key='shadowmap_pars_fragment',line='return mix( 1.0, shadow, shadowIntensity );'
 if(T.ShaderChunk[key].includes(line))T.ShaderChunk[key]=T.ShaderChunk[key].replace(line,`vec2 rim = abs( shadowCoord.xy - .5 ) * 2.;
		return mix( 1.0, shadow, shadowIntensity * ( 1. - smoothstep( .82, 1., max( rim.x, rim.y ) ) ) );`)
}

export async function createLook({r,s,cam,sun}){
 const gl=r.getContext(),timer=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 const [base,detail]=await Promise.all([new RGBELoader().loadAsync('photo/sky-base.hdr'),new T.TextureLoader().loadAsync('photo/sky-detail.jpg')])
 base.flipY=detail.flipY=false;base.wrapS=detail.wrapS=T.RepeatWrapping;detail.generateMipmaps=false;detail.minFilter=T.LinearFilter;detail.colorSpace=T.NoColorSpace;base.needsUpdate=detail.needsUpdate=true
 const sky={skyBase:{value:base},skyDetail:{value:detail}}

 // Ambient light comes from the same photo. Sunlit ground and sea fill the lower half.
 const around=`vec3 around(vec3 e){
   vec3 up=textureLod(skyBase,skyAt(vec3(e.x,max(e.y,.02),e.z)),0.).rgb;up=mix(vec3(dot(up,vec3(.2126,.7152,.0722))),up,.68)*vec3(1.17,1.14,1.09); // humid air whitens the sky, so shade is less blue
   // Sunlit roads, pavements and walls throw warm light back into the shade. Towards the sea it is water.
   vec3 down=mix(vec3(.63,.545,.415),vec3(.105,.16,.17),smoothstep(.1,.7,-e.x));
   return mix(down,up,smoothstep(-.06,.02,e.y));}`
 // Rough surfaces cannot show sky detail, so nine numbers stand in for the blurred sky picture there.
 function glow(pass){
  const W=96,H=48,t=new T.WebGLRenderTarget(W,H,{type:T.FloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),q=pass(head+skyCode+around+'void main(){float a=at.x*6.2831853,b=at.y*3.1415927;color=vec4(around(vec3(sin(b)*cos(a),cos(b),sin(b)*sin(a))),1.);}',sky),data=new Float32Array(W*H*4)
  r.setRenderTarget(t);q.quad.render(r);r.readRenderTargetPixels(t,0,0,W,H,data);r.setRenderTarget(null);t.dispose();q.quad.dispose()
  const sum=Array.from({length:9},()=>[0,0,0]);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const b=(j+.5)/H*Math.PI,a=(i+.5)/W*Math.PI*2,x=Math.sin(b)*Math.cos(a),y=Math.cos(b),z=Math.sin(b)*Math.sin(a),area=Math.sin(b)*Math.PI/H*2*Math.PI/W,Y=[.282095,.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)]
   for(let k=0;k<9;k++)for(let c=0;c<3;c++)sum[k][c]+=data[(j*W+i)*4+c]*Y[k]*area}
  const v=(k,s)=>`vec3(${sum[k].map(c=>(c*s).toFixed(6)).join()})`,key='envmap_physical_pars_fragment',code=`#ifdef USE_ENVMAP
   vec3 skyGlow(vec3 n){return max(${v(0,.886227)}+${v(1,1.023328)}*n.y+${v(2,1.023328)}*n.z+${v(3,1.023328)}*n.x+${v(4,.858086)}*n.x*n.y+${v(5,.858086)}*n.y*n.z+${v(6,1)}*(.743125*n.z*n.z-.247708)+${v(7,.858086)}*n.x*n.z+${v(8,.429043)}*(n.x*n.x-n.y*n.y),vec3(0.));}
`,a='vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );',b='vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );'
  let chunk=T.ShaderChunk[key];if(!chunk.includes(a)||!chunk.includes(b)||chunk.includes('skyGlow'))return
  T.ShaderChunk[key]=chunk.replace('#ifdef USE_ENVMAP',code).replace(a,'vec4 envMapColor=vec4(skyGlow(worldNormal)*RECIPROCAL_PI,1.);').replace(b,`float dull=smoothstep(.58,.7,roughness);vec4 envMapColor=vec4(0.);
   if(dull<1.)envMapColor=textureCubeUV(envMap,envMapRotation*reflectVec,roughness);if(dull>0.)envMapColor=mix(envMapColor,vec4(skyGlow(reflectVec)*RECIPROCAL_PI,1.),dull);`)
 }
 const room=new T.Scene(),dome=new T.Mesh(new T.SphereGeometry(10,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:sky,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d;'+skyCode+around+'void main(){gl_FragColor=vec4(around(normalize(d)),1.);}'}))
 room.add(dome)
 const maker=new T.PMREMGenerator(r),air=maker.fromScene(room,0,1,30).texture;maker.dispose();dome.geometry.dispose();dome.material.dispose()
 s.environment=air;s.environmentIntensity=1;s.background=null;s.fog=null
 const strength=Math.max(...SUN);sun.color.setRGB(...SUN.map(v=>v/strength));sun.intensity=strength
 r.toneMapping=T.NoToneMapping;r.info.autoReset=false

 const pass=(fragmentShader,uniforms)=>{const quad=new FullScreenQuad(new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader,uniforms,depthTest:false,depthWrite:false}));return {quad,u:uniforms}}
 glow(pass)
 const lens={value:new T.Vector4()},frame={value:0},u=v=>({value:v}),vec2=()=>u(new T.Vector2()),vec3=()=>u(new T.Vector3()),mat=()=>u(new T.Matrix4())
 const ao=pass(occlusion,{lens,frame,depthMap:u(null),size:vec2()})
 const mixed=pass(compose,{...sky,lens,scene:u(null),depthMap:u(null),shade:u(null),half_:vec2(),right:vec3(),up:vec3(),ahead:vec3(),sun:u(sunDirection),eye:u(2),density:u(.0009)})
 const taa=pass(resolve,{frame,now:u(null),past:u(null),depthMap:u(null),size:vec2(),outSize:vec2(),jitter:vec2(),back:mat(),ago:mat(),inside:mat(),outside:mat(),boxA:vec3(),boxB:vec3(),fresh:u(1),body:u(0),other:u(0),inside2:mat(),outside2:mat(),boxC:vec3(),boxD:vec3()})
 const film=pass(develop,{photo:u(null),step_:vec2(),frame,sharp:u(.16),toneMappingExposure:u(2.15)})
 const target=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,...o})
 let light=true,scene,shade,whole,W=0,H=0,w=0,h=0,scale=1,count=0
 // What belongs to one picture on the screen: its last frames, where its camera was, and its own shadow picture. The game has one.
 // The two-player race has two, drawn one after the other through the same buffers (see split below).
 const TILES=32,newEye=()=>({history:[],before:new T.Matrix4(),bodyPast:new T.Matrix4(),otherPast:new T.Matrix4(),known:false,fresh:true,map:null,kept:null,stale:true,touched:new Uint8Array(TILES*TILES),last:{x:1e9,z:0,yaw:0,time:0},centre:new T.Vector3()})
 let eyes=[newEye()],eye=eyes[0],gap=0,shared=false,veiled=null
 // Eleven bits a channel: half the memory traffic, which matters on a chip that shares memory with the processor.
 const packed=t=>{if(light)t.texture.internalFormat='R11F_G11F_B10F';return t},rgb=()=>light?{format:T.RGBFormat}:{}
 const dispose=()=>{scene?.depthTexture?.dispose();for(const t of [scene,shade,whole])t?.dispose()}
 function allocate(){
  dispose();w=Math.max(2,Math.round(W*scale));h=Math.max(2,Math.round(H*scale))
  scene=packed(target(w,h,{...rgb(),depthBuffer:true,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)}))
  shade=target(Math.ceil(w/2),Math.ceil(h/2),{format:T.RGFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter});whole=packed(target(w,h,rgb()))
  ao.u.size.value.set(w,h);mixed.u.half_.value.set(shade.width,shade.height);taa.u.size.value.set(w,h)
  ao.u.depthMap.value=mixed.u.depthMap.value=taa.u.depthMap.value=scene.depthTexture
  mixed.u.scene.value=scene.texture;mixed.u.shade.value=shade.texture;taa.u.now.value=whole.texture
 }
 function resize(){
  const size=r.getDrawingBufferSize(new T.Vector2());if(eyes.length>1)size.y=Math.floor((size.y-Math.round(gap*r.getPixelRatio()))/2)
  if(size.x===W&&size.y===H)return
  W=size.x;H=size.y;for(const q of eyes){for(const t of q.history)t.dispose();q.fresh=true;q.history=[0,1].map(()=>{const t=target(W,H,{type:'UNSIGNED_INT_2_10_10_10_REV'});t.texture.internalFormat='RGB10_A2';return t})}
  taa.u.outSize.value.set(W,H);film.u.step_.value.set(1/W,1/H);allocate()
 }

 // The sun's shadow box leads the car and moves in whole texels, so still shadows do not shimmer.
 const SPAN=58;r.shadowMap.type=T.PCFSoftShadowMap;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-SPAN,right:SPAN,top:SPAN*.62,bottom:-SPAN*.62,near:1,far:330});sun.shadow.normalBias=.045;sun.shadow.bias=-.0003;sun.shadow.camera.updateProjectionMatrix()
 const across=new T.Vector3().crossVectors(new T.Vector3(0,1,0),sunDirection).normalize(),over=new T.Vector3().crossVectors(sunDirection,across)
 // Buildings and trees stand still, so their shadows are drawn once and kept. They are redrawn when the car has moved
 // a few metres, turned, or half a second has passed. In between, only the patches under moving things are restored.
 const SIZE=2048,at=new T.Vector3()
 let movers=[]
 function mark(p,radius){
  const a=p.x-sun.target.position.x,b=p.y-sun.target.position.y,c=p.z-sun.target.position.z,u=(a*across.x+b*across.y+c*across.z)/SPAN*.5+.5,v=(a*over.x+b*over.y+c*over.z)/(SPAN*.62)*.5+.5,ru=radius/SPAN*.5,rv=ru/.62
  const low=q=>Math.max(0,Math.floor(q*TILES)),high=q=>Math.min(TILES-1,Math.floor(q*TILES))
  for(let j=low(v-rv);j<=high(v+rv);j++)for(let i=low(u-ru);i<=high(u+ru);i++)eye.touched[j*TILES+i]=1
 }
 function markAll(){
  for(const o of movers){
   if(!o.visible)continue
   if(!o.isInstancedMesh){mark(o.position,o.userData.reach||(o.userData.reach=new T.Box3().setFromObject(o).getSize(at).length()*.5+1.5));continue}
   const m=o.instanceMatrix.array;for(let i=0;i<o.count;i++){const k=i*16;at.set(m[k+12],m[k+13],m[k+14]);mark(at,.1+.5*(Math.hypot(m[k],m[k+1],m[k+2])+Math.hypot(m[k+4],m[k+5],m[k+6])+Math.hypot(m[k+8],m[k+9],m[k+10])))}
  }
 }
 const drawShadows=r.shadowMap.render.bind(r.shadowMap)
 const only=(moving,f)=>{const off=s.children.filter(o=>o.visible&&movers.includes(o)!==moving);for(const o of off)o.visible=false;try{f()}finally{for(const o of off)o.visible=true}}
 // Copies kept shadows between the two maps, whole or only the tiles that moving things covered.
 function copy(from,to,all){
  const fb=t=>r.properties.get(t).__webglFramebuffer,step=SIZE/TILES,{touched}=eye;r.state.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(from));r.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb(to))
  const move=(a,b,c,d)=>gl.blitFramebuffer(a,b,c,d,a,b,c,d,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
  if(all)move(0,0,SIZE,SIZE)
  else for(let j=0;j<TILES;j++)for(let i=0;i<TILES;i++){if(!touched[j*TILES+i])continue;let k=i;while(k<TILES&&touched[j*TILES+k])k++;move(i*step,j*step,k*step,(j+1)*step);i=k}
  r.state.bindFramebuffer(gl.READ_FRAMEBUFFER,null)
 }
 // Layer 1 holds simpler stand-ins that only cast shadows.
 r.shadowMap.render=(lights,body,camera)=>{
  if(veiled)veiled.visible=true // left out of the picture, but it still casts a shadow
  if(!r.shadowMap.enabled||!lights.length||shared)return
  camera.layers.enable(1);open('shadow');try{cast(lights,body,camera)}finally{shut('shadow');camera.layers.disable(1)}
 }
 const cast=(lights,body,camera)=>{
  const wipe=r.clear,map=()=>sun.shadow.map
  if(eye.stale||!map()){
   only(false,()=>drawShadows(lights,body,camera))
   if(!eye.kept){eye.kept=new T.WebGLRenderTarget(SIZE,SIZE,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});r.initRenderTarget(eye.kept)}
   const back=r.getRenderTarget();copy(map(),eye.kept,true);r.setRenderTarget(back);eye.stale=false
  }else{const back=r.getRenderTarget();copy(eye.kept,map(),false);r.setRenderTarget(back)}
  eye.touched.fill(0);markAll()
  r.clear=()=>{};try{only(true,()=>drawShadows(lights,body,camera))}finally{r.clear=wipe}
 }
 function aim(x,z,yaw,n=0){
  const q=eyes[n],{last}=q,now=performance.now(),far=Math.hypot(x-last.x,z-last.z),two=eyes.length>1;if(far<(two?9:5)&&Math.abs(yaw-last.yaw)<.12&&now-last.time<(two?900:500))return
  // Two pictures take turns, so that only one is drawn afresh in a frame. A few metres late does not show.
  if(n&&eyes[0].stale&&far<13&&now-last.time<1300)return
  Object.assign(last,{x,z,yaw,time:now});q.stale=true
  const c=new T.Vector3(x-Math.sin(yaw)*34,0,z-Math.cos(yaw)*34),t=SPAN*2/2048,a=c.dot(across),b=c.dot(over)
  c.addScaledVector(across,Math.round(a/t)*t-a).addScaledVector(over,Math.round(b/t)*t-b)
  q.centre.copy(c)
 }

 const P=new T.Matrix4(),V=new T.Matrix4(),shift=new T.Matrix4(),bodyNow=new T.Matrix4(),clear=new T.Color(0)
 const queries=[];let gpu=0,query=null,watch='all' // watch: which stage the timer covers
 const open=name=>{if(watch===name&&timer&&queries.length<6){query=gl.createQuery();gl.beginQuery(timer.TIME_ELAPSED_EXT,query)}},shut=name=>{if(watch===name&&query){gl.endQuery(timer.TIME_ELAPSED_EXT);queries.push(query);query=null}}
 // n: which of two pictures. share: it may use the shadows of the first one, drawn a moment ago. other: the second vehicle
 // that moves. veil: leave that one out.
 function render(body,n=0,share=false,other=null,veil=null){
  shared=share;veiled=veil;if(veil)veil.visible=false
  eye=eyes[n];const {before,bodyPast,known,history}=(resize(),eye);if(!n){r.info.reset();count++}frame.value=count%1024;sun.shadow.radius=count%64
  const lit=share?eyes[0]:eye;sun.shadow.map=lit.map;sun.target.position.copy(lit.centre);sun.position.copy(lit.centre).addScaledVector(sunDirection,170)
  open('all')
  cam.updateMatrixWorld();P.copy(cam.projectionMatrix);V.copy(cam.matrixWorldInverse)
  const k=count%16+1,jx=halton(k,2)-.5,jy=halton(k,3)-.5,e=cam.projectionMatrix.elements
  e[8]-=2*jx/w;e[9]-=2*jy/h;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  const tan=Math.tan(cam.fov*Math.PI/360);lens.value.set(tan*cam.aspect,tan,cam.near,cam.far)
  r.setClearColor(clear,1);r.setRenderTarget(scene);if(n){sun.updateMatrixWorld();sun.target.updateMatrixWorld();s.matrixWorldAutoUpdate=false} // the street has not moved since the first picture
  open('scene');r.render(s,cam);shut('scene');lit.map=sun.shadow.map;s.matrixWorldAutoUpdate=true
  cam.projectionMatrix.copy(P);cam.projectionMatrixInverse.copy(P).invert()
  r.setRenderTarget(shade);open('ao');ao.quad.render(r);shut('ao')
  const m=cam.matrixWorld.elements,g=mixed.u;g.right.value.set(m[0],m[1],m[2]);g.up.value.set(m[4],m[5],m[6]);g.ahead.value.set(-m[8],-m[9],-m[10]);g.eye.value=m[13]
  r.setRenderTarget(whole);open('mix');mixed.quad.render(r);shut('mix')
  // Everything below is relative to the camera to keep precision far from the map origin.
  const q=taa.u;shift.makeTranslation(m[12],m[13],m[14]);q.back.value.copy(P).multiply(V).multiply(shift).invert()
  q.ago.value.copy(known?before:P.clone().multiply(V)).multiply(shift);q.jitter.value.set(jx,jy)
  q.body.value=body?1:0
  if(body){body.object.updateMatrixWorld();bodyNow.copy(body.object.matrixWorld);q.inside.value.copy(bodyNow).invert().multiply(shift)
   q.outside.value.makeTranslation(-m[12],-m[13],-m[14]).multiply(known?bodyPast:bodyNow);q.boxA.value.copy(body.min);q.boxB.value.copy(body.max);bodyPast.copy(bodyNow)}
  if(eyes.length>1){const q=taa.u;q.other.value=other?1:0;if(other){other.object.updateMatrixWorld();bodyNow.copy(other.object.matrixWorld);q.inside2.value.copy(bodyNow).invert().multiply(shift);q.outside2.value.makeTranslation(-m[12],-m[13],-m[14]).multiply(known?eye.otherPast:bodyNow);q.boxC.value.copy(other.min);q.boxD.value.copy(other.max);eye.otherPast.copy(bodyNow)}}
  q.fresh.value=eye.fresh?1:0;q.past.value=history[0].texture;r.setRenderTarget(history[1]);open('taa');taa.quad.render(r);shut('taa');eye.fresh=false;history.reverse()
  before.copy(P).multiply(V);eye.known=true
  film.u.photo.value=history[0].texture;r.setRenderTarget(null)
  if(eyes.length>1){const k=r.getPixelRatio();r.setViewport(0,n?0:r.domElement.height/k-H/k,W/k,H/k);r.autoClear=false}
  open('film');film.quad.render(r);shut('film')
  if(eyes.length>1){r.setViewport(0,0,W/r.getPixelRatio(),r.domElement.height/r.getPixelRatio());r.autoClear=true}
  shut('all')
  while(queries.length&&gl.getQueryParameter(queries[0],gl.QUERY_RESULT_AVAILABLE)){
   const q=queries.shift();if(!gl.getParameter(timer.GPU_DISJOINT_EXT)){const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gpu+=(ms-gpu)*.06}gl.deleteQuery(q)
  }
 }
 // Called once a second. See pace.js.
 const rule=createPace({set:k=>{scale=k;allocate()},busy:()=>gpu*eyes.length})
 const pace=fps=>rule.tick(fps)
 patchShadows()
 // For two players: one picture above the other, with `bar` points between them. Called before warm(), and again when the window changes.
 const split=bar=>{gap=bar;if(eyes.length<2){eyes.push(newEye());taa.quad.material.defines={TWO:1};taa.quad.material.needsUpdate=true}}
 // Prepares every material while the loading screen is up, so nothing stalls the first time it comes into view.
 async function warm(){resize();r.debug.checkShaderErrors=false;r.setRenderTarget(scene);const wait=r.compileAsync(s,cam);r.setRenderTarget(null);await wait}
 return {warm,render,aim,pace,set movers(v){movers=v},set watch(v){watch=v;gpu=0},split,reset(n=0){eyes[n].fresh=true;eyes[n].known=false;eyes[n].last.x=1e9},get rows(){return H},setScale(v,low){scale=v;rule.reset(v,low);allocate()},get scale(){return scale},get gpu(){return gpu},passes:{ao,mixed,taa,film},set light(v){light=v;allocate()},uniforms:{film:film.u,mixed:mixed.u,taa:taa.u}}
}
