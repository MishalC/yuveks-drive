// Surfaces for the whole-map roads: asphalt with markings and wear, kerb stones, block paving, and verges of red dirt.
// The finished Marine Drive block takes its asphalt and paving from the same lines of code, so the two meet without a change of look.
import * as T from 'three'
import {CRISP} from './look.js'

const bend=`
vec3 bend(vec3 N,vec3 P,vec2 m,vec2 n){
 vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(m),s1=dFdy(m);vec3 a=cross(q1,N),b=cross(N,q0),U=a*s0.x+b*s1.x,W=a*s0.y+b*s1.y;
 float d=max(dot(U,U),dot(W,W)),k=d==0.?0.:inversesqrt(d);return normalize(U*(n.x*k)+W*(n.y*k)+N*sqrt(max(.05,1.-dot(n,n))));
}`

// inputs: name and size of each vertex value. code sets diffuseColor and rough, and tilt where the surface is not flat.
export function surface(name,inputs,uniforms,code,light=''){
 const m=new T.MeshStandardMaterial({roughness:1,metalness:0}),all=Object.entries(inputs),type=n=>['','float','vec2','vec3','vec4'][n],title=k=>'v'+k[0].toUpperCase()+k.slice(1),uneven=code.includes('tilt=')
 m.onBeforeCompile=sh=>{
  for(const [k,value] of Object.entries(uniforms))sh.uniforms[k]=k==='clock'?value:{value}
  sh.vertexShader=all.map(([k,n])=>`${k==='uv'?'':`attribute ${type(n)} ${k};`}varying ${type(n)} ${title(k)};`).join('')+'varying vec3 vW;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vW=(modelMatrix*vec4(position,1.)).xyz;${all.map(([k])=>`${title(k)}=${k};`).join('')}`)
  sh.fragmentShader=CRISP+all.map(([k,n])=>`varying ${type(n)} ${title(k)};`).join('')+'varying vec3 vW;'+Object.keys(uniforms).map(k=>`uniform ${k==='clock'?'float':'sampler2D'} ${k};`).join('')+(uneven?bend:'')+'\n'+sh.fragmentShader
   .replace('#include <map_fragment>',`float rough=.8;vec2 tilt=vec2(0.);{${code}}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.03,1.);')
   .replace('#include <normal_fragment_maps>',uneven?'normal=bend(normal,-vViewPosition,vW.xz,tilt);':'').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+light)
 }
 m.customProgramCacheKey=()=>'roads-'+name+code.length+light.length;return m
}

// Asphalt, from m in metres on the ground. Two photo lookups in all, because roads fill half the screen: the stones, and one wear map.
// Sines stand in for the widest stains. grain averages 1. Roughness stays above .7 everywhere, where the sky is a sum and not a lookup.
export const asphalt=`
  vec3 wear=texture2D(pWear,m/12.7).rgb,tc=texture2D(pCol,m/2.7+.12*sin(m.yx*.37)).rgb;
  float slow=.5+.25*sin(m.x*.13+1.7*sin(m.y*.09))+.25*sin(m.y*.19+1.3*sin(m.x*.06)),grain=max(.15,1.+1.8*(dot(tc,vec3(5.5))-1.));rough=.86;`
// The stones of a road shade each other, so at a low angle it mirrors far less of the sky than a smooth matt sheet would.
export const dull='reflectedLight.indirectSpecular*=.3;reflectedLight.directSpecular*=.45;'
// The colour of a road from its tone, 0 for new and dark, 1 for old and pale.
export const tarmac=t=>`mix(vec3(.034,.0345,.036),vec3(.1,.096,.0905),${t})*grain*(.84+.16*slow+.24*wear.g)`
// A line h wide each way at distance d, for a pixel w wide. Far away it fades and does not flicker.
export const line=`
  #define LINE(d,h,w) (clamp((h-(d))/(w)+.5,0.,1.)*min(1.,2.*(h)/(w)))`
export const paint={white:'vec3(.56,.545,.495)',yellow:'vec3(.53,.35,.08)'}
// Chips out of the paint, looked up only where there is paint.
export const chips='if(cover>.01)cover*=mix(1.,.2,smoothstep(.49,.6,textureLod(pWear,m*.83,1.5).g+.3*(wear.g-.5)+.1*band));'
// How much of the paint is left: thin where tyres run, gone in places. band: 1 in a wheel track.
export const worn='(.2+.7*smoothstep(.16,.56,wear.g*.7+(grain-1.)*.7-.24*band+.1))*(1.-.78*smoothstep(.52,.72,wear.b+.4*(grain-1.)))'
// Block paving, from p in metres along and across. tone picks the colour of the blocks, edge is the distance to the nearest side.
export const paving=(p,tone,edge)=>`
  vec3 tc=texture2D(pCol,${p}/2.).rgb/vec3(.064,.042,.032),wear=texture2D(pWear,vW.xz*.083).rgb;float t_=${tone},lum=dot(tc,vec3(.3333));
  vec3 base=t_<.45?vec3(.168,.108,.085):t_<.72?vec3(.222,.161,.122):t_<.9?vec3(.26,.205,.154):vec3(.222,.21,.187);
  vec3 c=base*mix(vec3(lum),tc,t_<.9?.75:.2)*(.72+.5*wear.g);
  // Patches mended with plain cement, and dirt that gathers in the joints and along both sides.
  float mend=smoothstep(.76,.775,wear.b+.03*lum);c=mix(c,vec3(.27,.25,.212)*(.7+.5*wear.g),mend);
  float dirt=clamp(smoothstep(.5,0.,${edge}+.6*(wear.b-.5))*.8+smoothstep(.5,.72,wear.g)*.5,0.,1.);c=mix(c,vec3(.2,.15,.105)*(.55+.45*lum),dirt);rough=.9;
  diffuseColor.rgb=c;`

export function roadSurfaces(surf){
 const P=surf.photos,pWear=surf.wear
 const road=surface('road',{uv:2,edge:4,lane:4,junc:4},{pCol:P.asphalt[0],pWear},`
  vec2 m=vW.xz;${asphalt}
  float s=vUv.y,style=floor(vLane.x+.1),open=step(vLane.x-style,.25),half_=vLane.z,tone=vLane.w,code=floor(vJunc.w+.5),raw=step(3.5,code),lines=code-4.*raw,wide=step(2.5,lines),x=vUv.x+wide,far=abs(x);half_-=1.6*wide; // wide: an expressway, its lanes moved over by a paved shoulder on the left
  float dl=vEdge.x,dr=vEdge.z,kl=clamp(vEdge.y,0.,1.),kr=clamp(vEdge.w,0.,1.),small=step(half_,3.9);
  grain=mix(1.,grain,.75+.25*min(tone,1.)); // newer asphalt is smoother
  vec3 c=${tarmac('clamp(tone+.4*small,0.,1.1)')};
  c*=1.-.2*wide*vec3(.85,1.,1.25);
  // Tyres polish two pale bands in every lane. Oil drips between them.
  float split_=min(half_*.6,3.75),mid=style==2.?(far<split_?split_*.5:(split_+half_-.6)*.5):style==3.&&x>0.&&vEdge.w<-.5?clamp((x+dr-.86)*.5,.9,2.4):min(2.4,half_*.5),inLane=abs(far-mid),band=max(0.,1.-abs(inLane-.78)*1.7),oil=max(0.,1.-inLane*2.2)*(1.-small*.6);
  c*=1.+.17*band*(.45+wear.b);c*=1.-.2*oil*(.4+wear.b);rough-=.08*band;
  c*=1.-.36*wear.r*smoothstep(.68,.9,slow+.16*small);
  if(style==4.){ // small lanes paved in concrete, with a joint every few metres
   float w=fwidth(s)+.006,j=abs(fract(s/3.6)-.5)*3.6;c=vec3(.225,.208,.178)*mix(1.,grain,.5)*(.66+.34*slow+.3*wear.g)*(.9+.2*tone);c*=1.-.5*(1.-smoothstep(.008,.008+w,1.8-j));
  }else{
   // Neat repairs: a trench right across the lane, or a square, each with a rim of tar. Some are newer than the road, some older.
   float row=floor(s/29.);vec2 h=fract(sin(vec2(row*7.13+tone*31.,row*3.71+tone*17.))*437.5);
   if(h.x<.34+.2*small){float cross_=step(h.x,.16),at=s-row*29.-5.-h.y*18.,long_=mix(.9+2.4*fract(h.x*23.),.34,cross_),wide_=mix(.5+.6*fract(h.y*13.),half_,cross_),where=mix((fract(h.y*31.)-.5)*half_*1.2,(h.y<.5?half_:-half_)*.98,cross_);
    vec2 q=abs(vec2(x-where,at))-vec2(wide_,long_);float away=max(q.x,q.y)+(wear.g-.5)*.05,f=fwidth(away)+.008,in_=1.-smoothstep(-f,f,away),rim=1.-smoothstep(.028,.028+f,abs(away));
    c=mix(c,c*(fract(h.x*57.)<.7?.68:1.2),in_);c=mix(c,vec3(.03),rim*.55);}
   // A seam of tar where two strips of asphalt meet.
   if(half_>3.9&&h.y>.45){float w=fwidth(x)+1e-4;c=mix(c,vec3(.03),.5*clamp((.022-abs(x-half_*.29-.05*sin(s*.6)))/w+.5,0.,1.)*min(1.,.044/w));}
   if(half_>3.&&h.x>.74&&wide<.5){ // iron covers over the drains
    vec2 q=vec2(x-(h.y-.5)*half_*1.1,s-row*29.-6.-h.y*17.);float r=length(q),f=fwidth(r)+.004;
    if(r<.6){float lid=1.-smoothstep(.3,.3+f,r),ring=1.-smoothstep(.05,.05+f,abs(r-.36)),bars=smoothstep(.3,.7,abs(fract(q.x*9.)-.5)*2.)*smoothstep(.3,.7,abs(fract(q.y*9.)-.5)*2.);c=mix(c,vec3(.17,.16,.145),ring*.6);c=mix(c,vec3(.062,.05,.04)*(.6+.8*bars),lid);}
   }
  }
  // edge_: distance to a kerb, a verge or the strip down the middle.
  float middle=step(vEdge.w,-.5)*step(-1.5,vEdge.w)*step(.5,open)*step(2.5,style),edge_=min(min(dl+9.*(1.-kl),dr+9.*(1.-kr)),abs(dr)-.5+9.*(1.-middle));
  vec3 dirt=vec3(.235,.175,.107)*(.7+.6*wear.g);
  if(raw>.5){ // no kerb: the asphalt breaks off into dirt
   float e=edge_+(wear.b-.5)*1.1+(wear.g-.5)*.8;c=mix(c,dirt*(.35+.35*grain),.6*smoothstep(style==5.?2.:style==4.?.5:1.3,.1,e));rough=.9;}
  else{float e=edge_+.8*(wear.b-.5)+.2*(wear.g-.5);c=mix(c,vec3(.2,.155,.112)*(.5+.5*grain),.42*smoothstep(.95,.1,e)+.34*smoothstep(.2,.02,edge_));}
  if(open>.5&&style>0.&&style<4.||vJunc.z>.5){
   float w=fwidth(x)+1e-4,f=fwidth(vLane.y),j=vJunc.x,wj=fwidth(j)+1e-4;${line}
   float dash=f<1e-5?step(.3,abs(fract(vLane.y))):clamp((.19-abs(fract(vLane.y)-.5))/f+.5,0.,1.);
   float clear_=min(dl,dr),white=0.,yellow=0.,walk=vJunc.z>1.5?1.-smoothstep(1.2,1.3,abs(j-1.4)):0.;
   if(open>.5){
    white=style==2.?max(LINE(abs(far-.15),.06,w),LINE(abs(far-split_),.06,w)*dash):LINE(far,.06,w)*dash*step(2.3,clear_);
    white=max(white,vEdge.y<-1.5?LINE(abs(dl),.06,w)*dash:vEdge.y<-.5?LINE(abs(abs(dl)-.15),.06,w):0.);
    white=max(white,vEdge.w<-1.5?LINE(abs(dr),.06,w)*dash:vEdge.w<-.5?(style==3.?LINE(abs(dr-.86),.065,w):LINE(abs(abs(dr)-.15),.06,w)):0.);
   }
   if(lines>.5){
    float zig=vJunc.z>1.5&&j>4.2&&j<15.?.42*abs(fract(j/2.3)-.5)*2.:0.,yl=LINE(abs(dl-.62-1.98*wide-zig),.055+.02*wide,w)*step(.5,vEdge.y),yr=LINE(abs(dr-.62-zig),.055+.02*wide,w)*step(.5,vEdge.w);
    // Yellow by the kerb, in a zigzag before a crossing. White along an open verge, and on the right of a one-way road.
    if(lines>1.5&&zig==0.)white=max(white,max(yl,yr));else if(style==3.&&zig==0.){yellow=yl;white=max(white,yr);}else yellow=max(yl,yr);
    yellow*=1.-walk;white*=1.-walk;
   }
   if(vJunc.z>.5){
    float side=vJunc.y,here=side>8.?0.:side==0.?1.:step(.12,x*side);
    float stop=LINE(abs(j-(vJunc.z>1.5?3.3:.2)),.17,wj)*here*step(.3,clear_);if(vJunc.z>1.1&&vJunc.z<1.5)stop*=LINE(abs(mod(x+.12,.9)-.45),.3,w);
    float zebra=vJunc.z>1.5?LINE(abs(j-1.4),1.15,wj)*LINE(abs(mod(x+.12,.9)-.45),.24,w)*step(.75,clear_):0.;
    white=max(white,max(stop,zebra));
    if(vJunc.z>1.5&&here>.5&&j>6.&&j<9.6&&half_>5.&&clear_>1.3){ // an arrow in each lane
     float a=abs(far-mid),shaft=step(a,.075)*step(6.9,j),head=step(6.,j)*step(j,7.1)*step(a,(j-6.)*.3);white=max(white,max(shaft,head));}
   }
   float cover=max(white,yellow)*${worn};${chips}
   c=mix(c,mix(${paint.white},${paint.yellow},step(white,yellow-.001))*(.8+.2*grain),cover);rough=mix(rough,.75,cover);
  }
  diffuseColor.rgb=c;`,dull)

 // stone: metres along, place across the profile, painted or not. Across: below 0 the gutter, up to .5 the kerb, 2 drain slabs, 4 a grate, 6 a rail.
 const kerb=surface('kerb',{stone:3},{pCol:P.concrete[0],pWear},`
  float u=vStone.x,v=vStone.y;vec2 m=vec2(u,v)/1.9;vec3 tc=texture2D(pCol,m).rgb,wear=texture2D(pWear,vW.xz*.13+vW.y*.07).rgb,c_;rough=.9;
  float blot=wear.g,fine=wear.b,w=fwidth(u)+.004;vec3 g=pow(tc/vec3(.272,.241,.163),vec3(.7)),soil=vec3(.2,.148,.102);g=mix(vec3(dot(g,vec3(.333))),g,.35);
  if(v<-.3)c_=mix(vec3(.165,.155,.138)*g*(.6+.6*blot),soil,smoothstep(.3,.7,fine+.35*(v+.66)));
  else if(v<1.){float n=u/.9,j=abs(fract(n)-.5)*.9,t=fract(sin(floor(n)*91.7)*437.5);c_=vec3(.315,.295,.255)*g*(.55+.6*blot)*(.82+.3*t);
   float chip=smoothstep(.3,.46,fine*.8+.3*blot+.1*t);c_=mix(c_,mix(vec3(.03),vec3(.6,.58,.53),step(.5,fract(n*.5)))*(.7+.45*blot),vStone.z*(.25+.68*chip));
   c_*=1.-.6*(1.-smoothstep(.009,.009+w,.45-j));
   // Dirt climbs from the gutter. Every so often a slot lets the rain through.
   c_=mix(c_,soil*(.5+.5*fine),.8*smoothstep(.1,-.01,v+.1*(fine-.5)));
   float slot=abs(fract(u/11.7)-.5)*11.7;if(v<.15)c_*=1.-.93*(1.-smoothstep(.3,.3+w,slot))*(1.-smoothstep(.095,.11,v));}
  else if(v<3.){float n=u/.62,j=abs(fract(n)-.5)*.62,t=fract(sin(floor(n)*91.7)*437.5);c_=vec3(.3,.28,.24)*g*(.55+.6*blot)*(.75+.4*t);c_*=1.-.7*(1.-smoothstep(.012,.012+w,.31-j));}
  else if(v<5.){float f=w/.1;c_=mix(vec3(.012),vec3(.075,.07,.065),clamp((abs(fract(u/.1)-.5)-.22)/f+.5,0.,1.)*(.7+.6*fine));rough=.7;}
  else{c_=vec3(.24,.215,.19)*(.5+.5*smoothstep(.085,.02,abs(v-6.)));rough=.34;}
  diffuseColor.rgb=c_;`)

 const paver=surface('paver',{uv:2,part:3},{pCol:P.brick[0],pWear},paving('vUv','vPart.x','min(vPart.y,vPart.z)'),dull)

 // Red dirt with stones. uv.x is metres out from the edge of the asphalt, below zero where dirt lies over the asphalt, and uv.y the width.
 // Both sides fray. Behind a pavement uv.y is 0 and uv.x runs to 1 at the far side.
 const verge=surface('verge',{uv:2},{pCol:P.laterite[0],pNor:P.laterite[1],pWear},`
  vec2 m=vW.xz;vec3 tc=texture2D(pCol,m/2.3).rgb,wear=texture2D(pWear,m/12.7).rgb;
  float lum=dot(tc,vec3(.2126,.7152,.0722))/.1225,part=vUv.y>.01?vUv.x/vUv.y:vUv.x,out_=part+.9*(wear.b-.5)+.08*(lum-1.)+.1*sin(m.x*2.3+2.*sin(m.y*1.9));
  if(out_>(vUv.y>.01?.78:.95)||-vUv.x>.05+.07*lum+.5*smoothstep(.3,.8,wear.b*.75+wear.g*.35+.12*sin(m.x*3.1+2.*sin(m.y*2.7))))discard;
  tilt=(texture2D(pNor,m/2.3).xy-vec2(.455))*1.5;rough=.96;
  vec3 c=mix(vec3(lum*.1225),tc*vec3(.86,1.16,.85),.34+.4*wear.b)*1.5*(.7+.6*wear.g);
  float green=smoothstep(.5,.66,wear.g*.55+wear.b*.3+.28*part+.05*lum)*smoothstep(.2,.45,part);
  diffuseColor.rgb=mix(c,vec3(.088,.1,.036)*(.5+.5*lum),green*.85);`)
 // A steel fence of bent tube along the middle of a road, drawn on one flat sheet. uv: metres along, and up from 0 to 1.
 const rail=surface('rail',{uv:2},{clock:surf.clock},`
  vec2 q=vUv,w=fwidth(q)+1e-4;q.x=mod(q.x,2.4);
  #define BAR(d,h,w) (clamp((h-(d))/(w)+.5,0.,1.)*min(1.,2.*(h)/(w)))
  float side=min(q.x,2.4-q.x),in_=step(.06,side),cover=max(BAR(abs(side-.07),.024,w.x)*step(q.y,.97),in_*max(max(BAR(abs(q.y-.95),.024,w.y),BAR(abs(q.y-.16),.018,w.y)),BAR(abs(mod(q.x-.07,.1614)-.0807),.011,w.x)*step(.16,q.y)*step(q.y,.95)));
  if(cover<.02+.96*fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(mod(clock*60.,64.))*5.588238,vec2(.06711056,.00583715)))))discard;
  rough=.72;diffuseColor.rgb=vec3(.3,.31,.315);`);rail.side=T.DoubleSide
 return {road,kerb,paver,verge,rail}
}
