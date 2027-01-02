// Surfaces for the whole-map roads: asphalt with markings and wear, kerb stones, and dusty verges.
// They use the same photos as the finished Marine Drive block, so the two meet without a change of look.
import * as T from 'three'

const bend=`
vec3 bend(vec3 N,vec3 P,vec2 m,vec2 n){
 vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(m),s1=dFdy(m);vec3 a=cross(q1,N),b=cross(N,q0),U=a*s0.x+b*s1.x,W=a*s0.y+b*s1.y;
 float d=max(dot(U,U),dot(W,W)),k=d==0.?0.:inversesqrt(d);return normalize(U*(n.x*k)+W*(n.y*k)+N*sqrt(max(.05,1.-dot(n,n))));
}`
// Borrow the loaded photos from a shared surface.
const photos=m=>{const sh={uniforms:{},vertexShader:'',fragmentShader:''};m?.onBeforeCompile?.(sh);return sh.uniforms}

// inputs: name and size of each vertex value. code sets diffuseColor, rough and tilt.
function surface(name,inputs,uniforms,code){
 const m=new T.MeshStandardMaterial({roughness:1,metalness:0}),all=Object.entries(inputs),type=n=>['','float','vec2','vec3','vec4'][n],title=k=>'v'+k[0].toUpperCase()+k.slice(1)
 m.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,uniforms)
  sh.vertexShader=all.map(([k,n])=>`${k==='uv'?'':`attribute ${type(n)} ${k};`}varying ${type(n)} ${title(k)};`).join('')+'varying vec3 vW;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vW=(modelMatrix*vec4(position,1.)).xyz;${all.map(([k])=>`${title(k)}=${k};`).join('')}`)
  sh.fragmentShader=all.map(([k,n])=>`varying ${type(n)} ${title(k)};`).join('')+'varying vec3 vW;'+Object.keys(uniforms).map(k=>`uniform sampler2D ${k};`).join('')+bend+'\n'+sh.fragmentShader
   .replace('#include <map_fragment>',`float rough=.8;vec2 tilt=vec2(0.);{${code}}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.03,1.);')
   .replace('#include <normal_fragment_maps>','normal=bend(normal,-vViewPosition,vW.xz,tilt);')
 }
 m.customProgramCacheKey=()=>'roads-'+name+code.length;return m
}

export function roadSurfaces(surf){
 const a=photos(surf.road),e=photos(surf.earth),k=photos(surf.concrete),pWear=a.pWear
 // Colour of dry ground, the same sum as the ground beyond it, so a verge fades out without a seam.
 const ground=`vec3 ground(vec2 m,out vec2 lean){vec4 wide_=texture2D(pWear,m*.017),near_=texture2D(pWear,m*.11);
  vec3 t=mix(texture2D(pCol,m/3.1).rgb,texture2D(pCol,m.yx/4.7).rgb,smoothstep(.4,.6,wide_.g));lean=(texture2D(pNor,m/3.1).xy*2.-1.)*.9;
  return pow(t/vec3(.287,.235,.136),vec3(1.15))*mix(vec3(.215,.172,.108),vec3(.088,.112,.035),smoothstep(.36,.62,wide_.g*.6+near_.g*.45));}`

 const road=surface('road',{uv:2,edge:4,lane:4,junc:4},{pCol:a.pCol,pNor:a.pNor,pWear},`
  // Three photo lookups in all, because roads fill half the screen. A slow sideways drift hides the repeat, and sines stand in for the widest stains.
  vec2 m=vW.xz;vec4 fine=texture2D(pWear,m/12.7);float slow=.5+.2*sin(m.x*.13+1.7*sin(m.y*.09))+.2*sin(m.y*.19+1.3*sin(m.x*.06));vec3 broad=vec3(0.,mix(fine.b,slow,.55),mix(fine.g,slow,.75));vec2 a=m/4.04+.15*sin(m.yx*.23)+.3*sin(m.yx*.071+1.3);
  vec3 tc=texture2D(pCol,a).rgb;vec4 pk=texture2D(pNor,a);tilt=(pk.xy*2.-1.)*1.15;rough=pk.b*.98;
  float x=vUv.x,s=vUv.y,style=floor(vLane.x+.1),open=step(vLane.x-style,.25),half_=vLane.z,tone=vLane.w;
  float dl=vEdge.x,dr=vEdge.z,kl=clamp(vEdge.y,0.,1.),kr=clamp(vEdge.w,0.,1.);
  vec3 c=vec3(.13,.13,.131)*pow(tc/vec3(.245,.228,.216),vec3(1.1))*(.72+.56*broad.g)*(.86+.3*tone);
  // Tyres polish two bands in every lane. Oil drips between them.
  float lane_=half_*(style==2.?.25:style==1.||style==3.?.5:.36),inLane=abs(mod(abs(x),lane_*2.)-lane_),band=max(0.,1.-abs(inLane-.78)*1.9),oil=max(0.,1.-inLane*2.6)*smoothstep(.35,.7,fine.b)*(style==0.||style>3.?.4:1.);
  c*=1.-.2*band*(.6+.8*broad.b);c*=1.-.3*oil;rough-=.13*band;
  float split=fine.r*smoothstep(.46,.66,broad.b*.75+.13);c*=1.-.62*split;tilt*=1.-.5*split;
  if(style==4.){ // small lanes paved in concrete, with a joint every few metres
   c=vec3(.235,.222,.196)*pow(tc/vec3(.245,.228,.216),vec3(.55))*(.68+.6*broad.g)*(1.-.35*split)*(.9+.2*tone);float w=fwidth(s)+.006,j=abs(fract(s/3.6)-.5)*3.6;c*=1.-.5*(1.-smoothstep(.008,.008+w,1.8-j));tilt*=.5;rough=.9;
  }
  // Square repairs: newer, darker asphalt with a tarred rim.
  vec2 cell=vec2(floor(x/3.1+.5*tone),floor(s/13.)),h2=fract(sin(vec2(dot(cell,vec2(12.7,78.2)),dot(cell,vec2(39.3,11.1)))+tone*9.)*437.5);
  if(h2.x<(style==0.?.42:style==5.?.5:.3)&&style!=4.){vec2 q=abs(vec2(mod(x+1.55*tone,3.1)-1.55,mod(s,13.)-4.-h2.y*5.))-vec2(.55+.6*h2.y,1.+2.2*fract(h2.x*7.));float away=max(q.x,q.y)+(fine.g-.5)*.12,f=fwidth(away)+.01,in_=1.-smoothstep(-f,f,away),rim=1.-smoothstep(.035,.05+f,abs(away));c=mix(c,vec3(.075,.074,.074)*(.75+.5*tc.g/.228),in_*.62);c=mix(c,vec3(.028),rim*.6);rough-=.12*rim;}
  if(style<4.&&half_>3.){ // iron covers over the drains
   float row=floor(s/37.);vec2 h=fract(sin(vec2(row*7.13+tone*31.,row*3.71+tone*17.))*437.5);vec2 q=vec2(x-(h.x-.5)*half_*1.1,mod(s,37.)-6.-h.y*24.);float r=length(q),f=fwidth(r)+.004;
   if(h.y<.7&&r<.6){float lid=1.-smoothstep(.3,.3+f,r),ring=1.-smoothstep(.05,.05+f,abs(r-.36)),bars=smoothstep(.3,.7,abs(fract(q.x*9.)-.5)*2.)*smoothstep(.3,.7,abs(fract(q.y*9.)-.5)*2.);c=mix(c,vec3(.17,.165,.155),ring*.55);c=mix(c,vec3(.05,.045,.041)*(.6+.8*bars),lid);rough=mix(rough,.78,lid);}
  }
  if(open>.5&&style>0.&&style<4.||vJunc.z>.5){
   float w=fwidth(x)+1e-4,f=fwidth(vLane.y),j=vJunc.x,wj=fwidth(j)+1e-4;
   #define LINE(d,h,w) (clamp((h-(d))/(w)+.5,0.,1.)*min(1.,2.*(h)/(w)))
   float dash=f<1e-5?step(.3,abs(fract(vLane.y))):clamp((.19-abs(fract(vLane.y)-.5))/f+.5,0.,1.);
   float clear_=min(dl,dr),white=0.,yellow=0.;
   if(open>.5){
    white=style==2.?max(LINE(abs(abs(x)-.14),.055,w),LINE(abs(abs(x)-half_*.5),.06,w)*dash):LINE(abs(x),.06,w)*dash*smoothstep(2.2,2.5,clear_);
    white=max(white,vEdge.y<-1.5?LINE(abs(dl),.06,w)*dash:vEdge.y<-.5?LINE(abs(abs(dl)-.14),.055,w):0.);
    white=max(white,vEdge.w<-1.5?LINE(abs(dr),.06,w)*dash:vEdge.w<-.5?LINE(abs(abs(dr)-.14),.055,w):0.);
   }
   if(vJunc.w>.5)yellow=max(LINE(abs(dl-.62),.065,w)*step(.5,vEdge.y),LINE(abs(dr-.62),.065,w)*step(.5,vEdge.w));
   if(vJunc.z>.5){
    float side=vJunc.y,here=side>8.?0.:side==0.?1.:step(.12,x*side);
    float stop=LINE(abs(j-(vJunc.z>1.5?3.3:.2)),.17,wj)*here*step(.3,clear_);if(vJunc.z>1.1&&vJunc.z<1.5)stop*=LINE(abs(mod(x+.12,.9)-.45),.3,w);
    float zebra=vJunc.z>1.5?LINE(abs(j-1.4),1.15,wj)*LINE(abs(mod(x+.12,.9)-.45),.24,w)*step(.75,clear_):0.;
    white=max(white,max(stop,zebra));yellow*=1.-step(abs(j-1.4),1.15)*step(1.5,vJunc.z);
   }
   float worn=smoothstep(.16,.46,fine.g*.6+tc.g*1.9-.3*band-.1*broad.b),cover=max(white,yellow)*(.18+.74*worn);
   c=mix(c,mix(vec3(.62,.6,.55),vec3(.58,.36,.055),step(white,yellow-.001))*(.75+.3*tc.g/.5),cover);rough=mix(rough,.62,cover);tilt*=1.-.45*cover;
  }
  // Blown sand and dirt collect along the kerb. Lanes without a kerb wear away at the edge.
  vec3 sand=vec3(.215,.19,.152)*(.7+.6*fine.g);float soft=.5*(fine.g-.5);
  if(half_>3.9)c=mix(c,sand,.5*(.35+.5*broad.g)*max(smoothstep(1.1,.05,dl+soft)*kl,smoothstep(1.1,.05,dr+soft)*kr));
  else{float eat=style==5.?1.15:style==4.?.3:.42,rag=(broad.g-.5)*1.5+(fine.g-.5)*1.1+(tc.g/.228-1.)*.16,edge_=min(dl+9.*(1.-kl),dr+9.*(1.-kr))+rag*(style==4.?.25:.55),dust=1.-smoothstep(eat-.1,eat+.14,edge_),film=1.-smoothstep(eat,eat+1.6,edge_);
   c=mix(c,sand*.9,film*.45);c=mix(c,sand*pow(tc/vec3(.245,.228,.216),vec3(.8))*1.02,dust);rough=mix(rough,.97,dust);}
  diffuseColor.rgb=c;`)

 // stone: metres along, place across the profile, painted or not. Across: below 0 the gutter, up to .5 the kerb, 2 drain slabs, 4 a grate, 6 a rail.
 const kerb=surface('kerb',{stone:3},{pCol:k.pCol,pWear},`
  float u=vStone.x,v=vStone.y;vec2 m=vec2(u,v)/1.9;vec3 tc=texture2D(pCol,m).rgb,wear=texture2D(pWear,vW.xz*.13+vW.y*.07).rgb;rough=.9;
  float blot=wear.g,fine=wear.b,w=fwidth(u)+.004;vec3 g=pow(tc/vec3(.272,.241,.163),vec3(.7));g=mix(vec3(dot(g,vec3(.333))),g,.45);
  if(v<-.3)c_=vec3(.2,.188,.165)*g*(.6+.6*blot);
  else if(v<1.){float n=u/.9,j=abs(fract(n)-.5)*.9;c_=vec3(.43,.405,.35)*g*(.62+.6*blot);
   float chip=smoothstep(.34,.52,fine+.22*blot);c_=mix(c_,mix(vec3(.035),vec3(.6,.58,.52),step(.5,fract(n*.5)))*(.75+.4*blot),vStone.z*(.35+.6*chip));
   c_*=1.-.55*(1.-smoothstep(.007,.007+w,.45-j));c_*=mix(.5,1.,smoothstep(-.02,.11,v+.06*(fine-.5)));}
  else if(v<3.){float n=u/.62,j=abs(fract(n)-.5)*.62,t=fract(sin(floor(n)*91.7)*437.5);c_=vec3(.36,.34,.295)*g*(.6+.6*blot)*(.8+.35*t);c_*=1.-.7*(1.-smoothstep(.012,.012+w,.31-j));}
  else if(v<5.){float f=w/.1;c_=mix(vec3(.012),vec3(.075,.07,.065),clamp((abs(fract(u/.1)-.5)-.22)/f+.5,0.,1.)*(.7+.6*fine));rough=.6;}
  else{c_=vec3(.24,.215,.19)*(.5+.5*smoothstep(.085,.02,abs(v-6.)));rough=.34;}
  diffuseColor.rgb=c_;`.replace('float u=','vec3 c_;float u='))

 const verge=surface('verge',{uv:2},{pCol:e.pCol,pNor:e.pNor,pWear},`
  vec2 m=vW.xz,lean;vec3 g=ground(m,lean);float fine=lean.x*.5+.5,near_=texture2D(pWear,m*.16).g;tilt=lean;rough=.97;
  float away=smoothstep(.1,.85,vUv.x+(fine-.5)*.7+(near_-.5)*.5);
  diffuseColor.rgb=mix(vec3(.215,.19,.152)*(.7+.6*fine)*(.75+.25*g/vec3(.15,.14,.07)),g,away);`)
 verge.onBeforeCompile=(was=>sh=>{was(sh);sh.fragmentShader=sh.fragmentShader.replace(/\nvec3 bend/,'\n'+ground+'\nvec3 bend')})(verge.onBeforeCompile)
 return {road,kerb,verge}
}
