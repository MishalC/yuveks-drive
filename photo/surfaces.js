// Physically based surfaces. Each pairs a colour photo with a packed map: normal x and y in red and green, roughness in blue.
// Distances on every surface are in metres, and one wear map adds cracks, blotches and rain streaks so tiles do not repeat visibly.
import * as T from 'three'
import {sunDirection} from './look.js'

const bend=`
varying vec2 vM;varying vec3 vW;uniform sampler2D pCol,pNor,pWear;
vec3 bend(vec3 N,vec3 P,vec2 m,vec2 n){
 vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(m),s1=dFdy(m);vec3 a=cross(q1,N),b=cross(N,q0),U=a*s0.x+b*s1.x,W=a*s0.y+b*s1.y;
 float d=max(dot(U,U),dot(W,W)),k=d==0.?0.:inversesqrt(d);return normalize(U*(n.x*k)+W*(n.y*k)+N*sqrt(max(.05,1.-dot(n,n))));
}`
const sunny=`vec3 toSun=normalize((viewMatrix*vec4(${sunDirection.toArray().map(v=>v.toFixed(5)).join()},0.)).xyz);`

export async function createSurfaces(r){
 const loader=new T.TextureLoader(),sharp=Math.min(8,r.capabilities.getMaxAnisotropy())
 const load=async(path,color)=>{const t=await loader.loadAsync(path);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=sharp;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;return t}
 const names=['road','paver','plaster','concrete','shutter','bark','asphalt','brick','laterite','painted','stained','clay','tin','roller']
 const [map,zone,soil,wear,water,grassN,ballastN,grassC,ballastC,...pairs]=await Promise.all([fetch('photo/land.json').then(r=>r.json()),load('photo/land.webp'),load('photo/soil.jpg'),load('photo/wear.jpg'),load('photo/water-n.jpg'),load('photo/grass-n.jpg'),load('photo/ballast-n.jpg'),load('grass_path_2.webp',true),load('ballast.webp',true),...names.flatMap(n=>[load('photo/'+n+'.webp',true),load('photo/'+n+'-n.jpg')])])
 const maps=Object.fromEntries(names.map((n,i)=>[n,[pairs[i*2],pairs[i*2+1]]]))
 maps.grass=[grassC,grassN];maps.ballast=[ballastC,ballastN];maps.water=[null,water];maps.land=[soil,grassN]
 zone.wrapS=zone.wrapT=T.ClampToEdgeWrapping;zone.flipY=false;zone.generateMipmaps=false;zone.minFilter=T.LinearFilter;zone.anisotropy=1;zone.needsUpdate=true
 const spot={value:null}
 const clock={value:0},crossings={value:[-99,-99,-99,-99]}

 // code sets diffuseColor, rough and tilt. finish may adjust the normal or light afterwards.
 function make(name,code,{options={},attributes='',pass='',uniforms={},normal='normal=bend(normal,-vViewPosition,vM,tilt);',light='',metres='uv',extra=''}={}){
  const m=new T.MeshStandardMaterial({roughness:1,metalness:0,...options})
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{pCol:{value:maps[name]?.[0]},pNor:{value:maps[name]?.[1]},pWear:{value:wear},clock,crossings},uniforms)
   sh.vertexShader='varying vec2 vM;varying vec3 vW;'+attributes+'\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vM=${metres};vec4 wq=vec4(position,1.);
   #ifdef USE_INSTANCING
   wq=instanceMatrix*wq;
   #endif
   vW=(modelMatrix*wq).xyz;${pass}`)
   sh.fragmentShader=attributes.replace(/attribute[^;]*;/g,'')+'uniform float clock;'+bend+extra+'\n'+sh.fragmentShader
    .replace('#include <map_fragment>',`float rough=.8;vec2 tilt=vec2(0.);{${code}}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.03,1.);')
    .replace('#include <normal_fragment_maps>',normal)
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+light)
  }
  m.customProgramCacheKey=()=>'photo-'+name+code.length+light.length
  return m
 }

 const road=make('road',`
  vec4 broad=texture2D(pWear,vM*vec2(.031,.023)),fine=texture2D(pWear,vM/11.3);
  float pick=smoothstep(.4,.6,broad.g);vec2 a=vM/4.04,b=vM.yx/5.3+.37;
  vec3 tc=mix(texture2D(pCol,a).rgb,texture2D(pCol,b).rgb,pick);vec4 pk=mix(texture2D(pNor,a),texture2D(pNor,b),pick);
  tilt=(pk.xy*2.-1.)*1.15;rough=pk.b*.98;
  float x=abs(vM.x),half_=vRoad.x,main_=vRoad.y;
  vec3 c=vec3(.13,.13,.131)*pow(tc/vec3(.245,.228,.216),vec3(1.1))*(.72+.56*broad.g);
  // Tyres polish two bands in every lane. Oil drips between them.
  float lane=main_>.5?half_*.25:half_*.5,inLane=abs(mod(x,lane*2.)-lane),band=exp(-pow((inLane-.78)/.3,2.)),oil=exp(-pow(inLane/.24,2.))*smoothstep(.35,.7,fine.b);
  c*=1.-.2*band*(.6+.8*broad.b);c*=1.-.3*oil;rough-=.13*band;
  float split=fine.r*smoothstep(.46,.62,texture2D(pWear,vM*.013+.21).g+.12*broad.b);c*=1.-.62*split;tilt*=1.-.5*split;
  // Blown sand and dirt collect along the kerb.
  float dust=smoothstep(half_-1.1,half_-.05,x+.5*(fine.g-.5))*(.35+.5*broad.g);c=mix(c,vec3(.215,.19,.152)*(.7+.6*fine.g),dust*.5);
  // Square repairs: newer, darker asphalt with a tarred rim.
  vec2 cell=vec2(floor(vM.x/3.1),floor(vM.y/13.)),h2=fract(sin(vec2(dot(cell,vec2(12.7,78.2)),dot(cell,vec2(39.3,11.1))))*437.5);
  if(h2.x<.3){vec2 q=abs(vec2(mod(vM.x,3.1)-1.55,mod(vM.y,13.)-4.-h2.y*5.))-vec2(.55+.6*h2.y,1.+2.2*h2.x/.3);float away=max(q.x,q.y)+(fine.g-.5)*.12,f=fwidth(away)+.01,in_=1.-smoothstep(-f,f,away),rim=1.-smoothstep(.035,.05+f,abs(away));c=mix(c,vec3(.075,.074,.074)*(.75+.5*tc.g/.228),in_*.62);c=mix(c,vec3(.028),rim*.6);rough-=.12*rim;}
  if(main_>.5){
   float w=fwidth(vM.x),along=vM.y,f=fwidth(along);
   #define LINE(d,h) (clamp((h-(d))/w+.5,0.,1.)*min(1.,2.*(h)/w))
   float yellow=LINE(abs(x-(half_-.62)),.065)*(vM.x>0.?clamp(main_-1.,0.,1.):1.),centre=LINE(abs(x-.14),.055),k=abs(fract(along/7.)-.5)*7.;
   float dash=LINE(abs(x-half_*.5),.06)*clamp((1.45-k)/max(f,.01)+.5,0.,1.);
   float worn=smoothstep(.16,.46,fine.g*.55+texture2D(pWear,vM*.43).g*.5-.3*band-.1*broad.b);
   float zebra=0.;for(int i=0;i<4;i++)zebra=max(zebra,LINE(abs(along-crossings[i]),1.3));zebra*=LINE(abs(mod(x+.12,.9)-.45),.24)*step(x,half_-.9);
   float clear_=0.;for(int i=0;i<4;i++)clear_=max(clear_,step(abs(along-crossings[i]),2.1));centre*=1.-clear_;dash*=1.-clear_;yellow=max(0.,yellow-zebra);
   vec3 paint=mix(vec3(.62,.6,.55),vec3(.58,.36,.055),yellow);float cover=max(max(max(yellow,centre),dash),zebra)*(.18+.74*worn);
   c=mix(c,paint*(.75+.3*tc.g/.5),cover);rough=mix(rough,.62,cover);tilt*=1.-.45*cover;
  }
  diffuseColor.rgb=c;`,{attributes:'attribute vec2 lane;varying vec2 vRoad;',pass:'vRoad=lane;',extra:'uniform float crossings[4];'})

 const paver=make('paver',`
  vec3 tc=texture2D(pCol,vM/1.8).rgb;vec4 pk=texture2D(pNor,vM/1.8);float blot=texture2D(pWear,vW.xz*.052).g,spot=texture2D(pWear,vW.zx*.19).g;
  tilt=(pk.xy*2.-1.)*1.1;rough=pk.b*1.15;
  vec3 c=pow(tc/vec3(.248,.207,.155),vec3(1.05))*vec3(.235,.208,.18);c*=.66+.62*blot;c*=mix(1.,.7,smoothstep(.56,.72,spot));
  diffuseColor.rgb=c;`)

 // Tint comes from the vertex colour. The height of the roof edge tells the rain where to run from.
 const plaster=make('painted',`
  vec3 tc=texture2D(pCol,vM/2.7).rgb,mould=texture2D(pStain,vM.yx*vec2(1.,-1.)/3.3).rgb*vec3(4.02,4.39,5.32);vec4 pk=texture2D(pNor,vM/2.7);tilt=(pk.xy*2.-1.)*.75;rough=.94;
  float blot=texture2D(pWear,vM*.043+.3).g,run=texture2D(pWear,vec2(vM.x*.23+vTop*.1,vM.y*.031)).b,fall=max(vTop-vW.y,0.);
  float stain=smoothstep(.47,.74,run+.24*exp(-fall*.6))*(.16+.62*exp(-fall*.3));
  stain=max(stain,smoothstep(.42,.74,blot+.34*exp(-vW.y*1.1))*exp(-vW.y*.75)*.7);
  vec3 c=pow(tc*vec3(2.4,2.67,2.79),vec3(1.2));c*=.8+.32*blot;c*=mix(vec3(1.),clamp(mould,0.,1.3)*vec3(.62,.62,.55),clamp(stain*1.35,0.,1.));
  diffuseColor.rgb=c;`,{options:{vertexColors:true},attributes:'attribute float top;varying float vTop;',pass:'vTop=top;',extra:'uniform sampler2D pStain;',uniforms:{pStain:{value:maps.stained[0]}}})

 const concrete=make('concrete',`
  vec3 tc=texture2D(pCol,vM/2.71).rgb;vec4 pk=texture2D(pNor,vM/2.71);float blot=texture2D(pWear,vW.xz*.061+vW.y*.05).g,run=texture2D(pWear,vec2(vM.x*.4,vM.y*.05)).b;
  tilt=(pk.xy*2.-1.)*.8;rough=.72+.26*pk.b;
  // Slabs lie flat: finer grain, joints every 2.4 m and oil spots in place of the board marks of a cast wall.
  float lies=step(.9,abs(normalize(cross(dFdx(vW),dFdy(vW))).y));
  if(lies>.5){tc=mix(vec3(.272,.241,.163),texture2D(pCol,vM.yx/1.3+blot*.1).rgb,.3);tilt*=.35;vec2 j=abs(fract(vM/2.4)-.5)*2.4,w=fwidth(vM)+.004;float seam=max(1.-smoothstep(.006,.006+w.x,1.2-j.x),1.-smoothstep(.006,.006+w.y,1.2-j.y));float spot=texture2D(pWear,vW.zx*.27).g;tc*=(1.-.45*seam)*(1.-.3*smoothstep(.55,.72,spot));}
  vec3 c=pow(tc/vec3(.272,.241,.163),vec3(.8));c=mix(vec3(dot(c,vec3(.333))),c,.5);diffuseColor.rgb=c*(.7+.56*blot)*(1.-.3*smoothstep(.55,.8,run));`,{options:{vertexColors:true}})

 const shutter=make('roller',`
  vec3 tc=texture2D(pCol,vM/2.1).rgb*vec3(3.79,5.2,8.06);vec4 pk=texture2D(pNor,vM/2.1);tilt=(pk.xy*2.-1.)*1.1;rough=.5+.35*pk.b;
  float blot=texture2D(pWear,vM*.13).g,run=texture2D(pWear,vec2(vM.x*.3,vM.y*.06)).b;
  vec3 c=mix(tc,vec3(dot(tc,vec3(.333))),.5)*(.7+.45*blot);diffuseColor.rgb=mix(c,c*vec3(.75,.5,.32),.55*smoothstep(.58,.78,run));`,{options:{vertexColors:true}})

 const bark=make('bark',`
  vec3 tc=texture2D(pCol,vM).rgb;vec4 pk=texture2D(pNor,vM);tilt=(pk.xy*2.-1.)*1.5;rough=.95;
  diffuseColor.rgb=tc/vec3(.354,.299,.24)*vec3(.23,.19,.145);`)

 const earth=make('grass',`
  vec2 m=vW.xz;vec4 broad=texture2D(pWear,m*.017),near_=texture2D(pWear,m*.11);
  vec3 tc=mix(texture2D(pCol,m/3.1).rgb,texture2D(pCol,m.yx/4.7).rgb,smoothstep(.4,.6,broad.g));vec4 pk=texture2D(pNor,m/3.1);
  tilt=(pk.xy*2.-1.)*.9;rough=.97;
  float green=smoothstep(.36,.62,broad.g*.6+near_.g*.45);
  diffuseColor.rgb=pow(tc/vec3(.287,.235,.136),vec3(1.15))*mix(vec3(.215,.172,.108),vec3(.088,.112,.035),green);`,{metres:'vec2(0.)',normal:'normal=bend(normal,-vViewPosition,vW.xz,tilt);'})

 // All open ground. The zone map says how built-up and how green a place is. The spot map, painted around the car as the
 // streets load, holds closeness to walls in red, lawn in green, worn strips in blue and sand in alpha. With both at
 // zero, as around the finished block, this is the same mix of earth and grass as the surface above.
 // The ground and the tufts standing on it share one rule for where grass grows.
 const plot='vec3 zone=texture2D(pZone,(m-vec2(-3840.,-30240.))/vec2(28800.,54912.)).rgb;float own=zone.b,urban=zone.r*own,lush=zone.g*own;vec4 spot=texture2D(pSpot,m/1280.)*own;',
  grows='smoothstep(.36,.62,broad.g*.6+near_.g*.45+lush*.34-urban*urban*urban*.4-.08*own-spot.b*(.42+.45*lawn)-spot.r*.12-spot.a*.8+lawn*.5)',ground={pZone:{value:zone},pSpot:spot}
 const land=make('land',`
  vec2 m=vW.xz;vec4 broad=texture2D(pWear,m*.017),near_=texture2D(pWear,m*.11);
  ${plot}spot*=smoothstep(305.,235.,length(vViewPosition));
  vec3 d=mix(texture2D(pCol,m/3.1).rgb,texture2D(pCol,mat2(.8,.6,-.6,.8)*m/4.3).rgb,smoothstep(.4,.6,broad.g))*2.;
  float lawn=smoothstep(.3,.7,spot.g+(near_.g-.5)*.5),worn=spot.b,wall=spot.r;
  float green=${grows};
  float hard=own*smoothstep(.5,.62,urban*1.25-.3+wall*(.12+.36*urban)+worn*.3*urban+(.5-broad.g)*.7+(.5-near_.g)*.35-lush*.22-lawn*.9-spot.a);
  vec3 soil=mix(vec3(.215,.172,.108),vec3(.232,.15,.088),own*smoothstep(1500.,8000.,m.x));soil=mix(soil,vec3(.34,.285,.195),max(worn*.35*own,spot.a));
  vec3 grass=mix(vec3(.088,.112,.035),mix(vec3(.108,.124,.036),vec3(.07,.11,.03),near_.b),own*max(lawn,.5+lush*.5))*(1.+.06*lawn*sin(dot(m,vec2(.62,.27))));
  grass*=mix(vec3(1.),mix(vec3(.84,.9,.86),vec3(1.4,1.14,.95),smoothstep(.38,.62,broad.g*.7+near_.g*.3)),own);
  vec3 c=mix(soil*pow(d.g,1.15),grass*mix(pow(d.g,1.15),d.r,own),green);
  float t=broad.g*.65+near_.g*.35;vec3 slab=mix(mix(vec3(.2,.183,.155),vec3(.275,.25,.205),smoothstep(.4,.5,t)),vec3(.31,.25,.17),.8*smoothstep(.53,.66,t))*d.b*(.78+.44*near_.b)*(1.-.5*near_.r);
  c=mix(c,slab,hard)*(1.-.3*wall*wall*own);
  vec4 pk=texture2D(pNor,m/3.1);tilt=(pk.xy*2.-1.)*(.9-.6*hard-.4*spot.a);rough=.97-.08*hard;
  diffuseColor.rgb=c;`,{metres:'vec2(0.)',uniforms:ground,extra:'uniform sampler2D pZone,pSpot;',normal:'normal=bend(normal,-vViewPosition,vW.xz,tilt);'})

 // Grass tufts on a grid that moves with the car. The graphics chip looks up where grass grows and folds the rest away.
 const middle={value:new T.Vector2()}
 const tuft=make('land',`float y=vTuft.x;diffuseColor.rgb=mix(vec3(.05,.066,.018),mix(vec3(.13,.16,.045),vec3(.215,.19,.085),vTuft.y),y)*(.8+.4*y);rough=.8;`,{attributes:'attribute vec2 seat;varying vec2 vTuft;',metres:'vec2(0.)',normal:'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);',uniforms:{...ground,middle},options:{side:T.DoubleSide},
  extra:'uniform sampler2D pZone,pSpot;',pass:`
   {vec2 at=floor(middle/TUFT)+seat,h=fract(sin(vec2(dot(at,vec2(12.9898,78.233)),dot(at,vec2(39.346,11.135))))*43758.5453);vec2 m=(at+h)*TUFT;
   vec4 broad=textureLod(pWear,m*.017,0.),near_=textureLod(pWear,m*.11,0.);${plot}
   float lawn=smoothstep(.3,.7,spot.g+(near_.g-.5)*.5),g=${grows},tall=own*smoothstep(.45,.9,g)*(1.-smoothstep(.55,.8,spot.b))*(1.-smoothstep(.75,.95,spot.r));
   tall*=(.1+.3*h.x*h.x+.16*h.y*lush)*mix(1.,.3,lawn)*(1.-smoothstep(.72,1.,length(m-middle)/(TUFT*REACH)));
   float a=h.x*6.2832,c=cos(a),s=sin(a);vec3 p=position;p.xz*=.7+.6*h.y;p.xz=mat2(c,-s,s,c)*p.xz;p.xz+=p.y*p.y*(.25*(h-.5)+.05*sin(clock*1.7+m.x*.7+m.y*.4));
   transformed=tall<.03?vec3(0.,-9.,0.):vec3(m.x,-.1,m.y)+p*vec3(tall*1.5+.05,tall,tall*1.5+.05);vTuft=vec2(position.y,fract(h.x*7.+h.y*3.));vW=transformed;}`})
 const withTuft=tuft.onBeforeCompile;tuft.onBeforeCompile=sh=>{withTuft(sh);sh.vertexShader=`#define TUFT ${tuft.userData.spacing.toFixed(3)}\n#define REACH ${tuft.userData.reach.toFixed(1)}\nuniform sampler2D pWear,pZone,pSpot;uniform vec2 middle;uniform float clock;\n`+sh.vertexShader}
 tuft.userData={spacing:.95,reach:22,middle}

 // The railway bed: crushed stone, half-buried sleepers and rust that has run off the rails. uv holds metres across and along the track.
 const gravel=make('ballast',`
  vec2 m=vW.xz;vec3 tc=texture2D(pCol,m/1.9).rgb;vec4 pk=texture2D(pNor,m/1.9);vec3 wide_=texture2D(pWear,m*.09).rgb;float blot=wide_.g,side=abs(vM.x);tilt=(pk.xy*2.-1.)*1.3;rough=.95;
  vec3 c=pow(tc/vec3(.369,.363,.249),vec3(1.5))*vec3(.17,.15,.125)*(.6+.75*blot);
  if(side>2.25+.75*tc.g+.5*blot)discard;
  float f=fwidth(vM.y)/.68+.02,q=abs(fract(vM.y/.68)-.5),wood=clamp((.19-q)/f+.5,0.,1.);wood=mix(wood,.38,smoothstep(.3,.8,f))*(1.-smoothstep(1.24,1.32+fwidth(vM.x),side))*smoothstep(.25,.5,blot+tc.g*.5);
  float grain=texture2D(pWear,vec2(vM.y*.9,vM.x*.11)).b;c=mix(c,mix(vec3(.085,.066,.05),vec3(.2,.172,.14),grain)*(.75+.5*blot),wood*.95);tilt*=1.-.8*wood;
  c*=mix(vec3(1.),vec3(.95,.6,.4),.75*exp(-pow((side-.84)/.26,2.)));c*=1.-.35*exp(-pow(side/.3,2.))*wide_.b*2.*step(side,2.);
  diffuseColor.rgb=c;`,{normal:'normal=bend(normal,-vViewPosition,vW.xz,tilt);'})

 // Beach sand. It darkens and shines where the last wave has wet it: uv.x is the height above the sea.
 const sand=make('land',`
  vec2 m=vW.xz;vec3 near_=texture2D(pWear,m*.11).rgb,a=texture2D(pCol,m/2.6).rgb;vec4 pk=texture2D(pNor,m/1.9);float high=vM.x,lap=.16+.1*sin(clock*.5+m.y*.045+near_.g*3.)+.12*near_.g;
  float wet=1.-smoothstep(lap,lap+.22,high),foam=smoothstep(.05,.0,abs(high-lap+.09))*smoothstep(.35,.6,near_.b)*.55;
  tilt=(pk.xy*2.-1.)*mix(.75,.12,wet);rough=mix(.96,.32,wet);
  vec3 c=vec3(.34,.285,.195)*mix(.82,1.2,a.g)*(.8+.4*near_.g);c*=mix(vec3(1.),vec3(.5,.47,.45),wet);diffuseColor.rgb=mix(c,vec3(.62,.63,.6),foam);`,{normal:'normal=bend(normal,-vViewPosition,vW.xz,tilt);'})

 const rock=make('concrete',`
  vec3 g=abs(normalize(cross(dFdx(vW),dFdy(vW))));g=pow(g,vec3(4.));g/=g.x+g.y+g.z;
  vec3 tc=texture2D(pCol,vW.zy*.55).rgb*g.x+texture2D(pCol,vW.xz*.55).rgb*g.y+texture2D(pCol,vW.xy*.55).rgb*g.z;
  float blot=texture2D(pWear,vW.xz*.31+vW.y*.2).g,dark=texture2D(pWear,vW.zx*.9+vW.y*.5).g;rough=.9;
  tilt=(vec2(dark,blot)-.5)*1.3;
  diffuseColor.rgb=pow(tc/vec3(.272,.241,.163),vec3(1.2))*(.5+.85*blot)*(.6+.7*dark)*mix(vec3(.3,.29,.25),vec3(1.),smoothstep(-.1,.7,vW.y));`,{metres:'vec2(0.)',normal:'normal=bend(normal,-vViewPosition,vW.xz+vW.yy,tilt);'})

 // Reflects the real sky at a grazing angle, darkens when looked into, and breaks white on the rocks.
 const sea=make('water',`
  vec2 m=vW.xz;float away=length(vViewPosition),t=clock;
  vec3 a=texture2D(pNor,m/83.+t*vec2(.006,.002)).xyz,b=texture2D(pNor,m.yx/29.+t*vec2(-.007,.011)).xyz,c=texture2D(pNor,m/8.3+t*vec2(.03,-.014)).xyz;
  tilt=((a.xy*2.-1.)*.5+(b.xy*2.-1.)*.42+(c.xy*2.-1.)*.34*smoothstep(170.,15.,away))*mix(.3,.035,smoothstep(10.,260.,away));
  float shoreward=vCoast,swell=sin(shoreward*.34+a.z*5.+t*.9),crest=a.z*.5+b.z*.5;
  vec3 deep=mix(vec3(.018,.062,.058),vec3(.004,.022,.032),smoothstep(0.,90.,shoreward));
  float foam=(1.-smoothstep(1.,13.,shoreward+b.z*5.))*smoothstep(.1,.75,swell*.5+c.z*.9)+smoothstep(.7,.78,crest)*smoothstep(220.,30.,away)*.5;
  foam*=smoothstep(.3,.62,c.z*.6+b.z*.4);foam=clamp(foam,0.,.85);
  diffuseColor.rgb=mix(deep,vec3(.62,.64,.62),foam);rough=mix(.12+.3*smoothstep(10.,300.,away),.9,foam);`,
  {attributes:'attribute float coast;varying float vCoast;',pass:`
  #ifdef USE_INSTANCING
  vCoast=(.5-position.x)*1100.;
  #else
  vCoast=coast;
  #endif
  `,metres:'vec2(0.)',normal:'vec3 eyeward=cameraPosition-vW;eyeward.y=0.;tilt+=vec2(1.,-1.)*normalize(eyeward).xz*.085*smoothstep(30.,300.,length(eyeward));normal=normalize((viewMatrix*vec4(tilt.x,1.,-tilt.y,0.)).xyz);'})

 // Lakes, canals and rivers: the sea's ripples, calmer and greener. uv.x holds the width of the water, because the far
 // bank with its trees and houses hides the low sky from a narrow canal and from little of a wide lake.
 const lake=make('water',`
  vec2 m=vW.xz;float away=length(vViewPosition),t=clock;
  vec3 a=texture2D(pNor,m/61.+t*vec2(.004,.0015)).xyz,b=texture2D(pNor,m.yx/17.+t*vec2(-.006,.008)).xyz,c=texture2D(pNor,m/5.3+t*vec2(.02,-.012)).xyz;
  tilt=((a.xy*2.-1.)*.4+(b.xy*2.-1.)*.34+(c.xy*2.-1.)*.3*smoothstep(90.,8.,away))*mix(.13,.03,smoothstep(10.,200.,away));
  float scum=smoothstep(.56,.72,texture2D(pWear,m*.021).g)*(1.-smoothstep(30.,160.,vM.x));
  diffuseColor.rgb=mix(mix(vec3(.05,.062,.028),vec3(.022,.046,.036),smoothstep(15.,150.,vM.x)),vec3(.075,.115,.03),scum*.5);rough=.07+.25*smoothstep(10.,300.,away)+.3*scum;`,
  {normal:'normal=normalize((viewMatrix*vec4(tilt.x,1.,-tilt.y,0.)).xyz);',
  light:`{vec3 up=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float az=atan(up.z,up.x),bank=clamp(11./vM.x,.025,.8)*(.75+.5*texture2D(pWear,vec2(az*1.3+vW.x*.0011,.31+vW.z*.0011)).g+.35*texture2D(pWear,vec2(az*5.,.7)).g);
   reflectedLight.indirectSpecular*=mix(vec3(.2,.235,.15),vec3(1.),smoothstep(bank*.75,bank*1.15+.01,up.y));}`})

 // Window glass over a simple room seen with real parallax. pane holds width, height, a seed and the kind of room.
 const glass=make('',`
  vec3 N=normalize(vN),U=normalize(vec3(N.z,0.,-N.x)),e=normalize(vW-cameraPosition);
  vec3 d=vec3(dot(e,U),e.y,-dot(e,N)),p=vec3(vM,0.);float seed=vPane.z,shop=vPane.w;
  vec3 lo=vec3(-.9-seed,shop>.5?-.15:-.95,0.),hi=vec3(vPane.x+.9+fract(seed*7.)*.8,vPane.y+(shop>.5?.5:.45),shop>.5?5.5:2.6+seed*1.6);
  vec3 s=(mix(lo,hi,step(0.,d))-p)/(abs(d)+1e-4)/sign(d+1e-6);float k=min(s.x,min(s.y,s.z));vec3 q=p+d*k;
  vec3 wall=mix(vec3(.5,.45,.36),vec3(.3,.4,.42),step(.6,fract(seed*13.)));vec3 c=wall*.5;
  if(k==s.y)c=d.y<0.?vec3(.16,.11,.075):vec3(.55,.53,.48);else if(k==s.x)c*=.75;
  float deep=q.z/hi.z;c*=mix(.42,.07,pow(deep,.6));
  if(k==s.z){vec2 g=(q.xy-lo.xy)/(hi.xy-lo.xy);c*=.75+.5*step(.25,g.x)*step(g.x,.6)*step(g.y,.45);}
  if(shop>.5){float shelf=step(.5,fract(q.y*2.1))*step(.15,fract(q.x*1.7+floor(q.y*2.1)*.3));vec2 w=k==s.x?q.zy:q.xy;float row=floor(w.y/.42),item=floor(w.x/.13+row*.37),h=fract(sin(item*12.99+row*78.2+seed*31.)*437.5);
   vec3 goods=mix(vec3(.4,.36,.28),mix(vec3(.42,.1,.07),mix(vec3(.08,.2,.3),vec3(.5,.42,.15),step(.6,h)),step(.3,h)),.25+.5*fract(h*7.))*(.5+.5*fract(h*13.));
   float stock=step(fract(w.y/.42),.35+.5*h)*step(.12,fract(w.x/.13+row*.37))*step(.1,w.y)*step(w.y,2.2)*smoothstep(.02,.006,fwidth(w.x));
   if(k!=s.y)c=mix(c*.8,goods*(.3-.16*deep),stock*.85);if(k==s.y&&d.y>0.)c=mix(c,vec3(1.5,1.45,1.3),step(.9,fract(q.z*.55))*step(.25,fract(q.x*.5)));c*=1.25;}
  else{
   // Curtains hang just inside and are drawn to a different width in every window.
   float side=min(vM.x,vPane.x-vM.x)+d.x/max(d.z,.2)*.1,drawn=vPane.x*(fract(seed*5.3)<.3?.5:.08+.3*fract(seed*9.1)),folds=.5+.5*sin((vM.x+d.x/max(d.z,.2)*.1)*38.+sin(vM.y*2.)*1.2);
   vec3 cloth=mix(vec3(.55,.5,.41),mix(vec3(.42,.2,.15),vec3(.2,.31,.34),step(.5,fract(seed*3.7))),step(.62,fract(seed*17.)));
   if(side<drawn)c=cloth*(.13+.2*folds)*(.7+.3*vM.y/vPane.y);
  }
  glow=c;diffuseColor.rgb=vec3(.02);rough=.05;
  tilt=(texture2D(pWear,vW.xy*.19+vW.z*.11+seed).gb-.5)*.035;`,
  {attributes:'attribute vec4 pane;varying vec4 vPane;varying vec3 vN;',pass:'vPane=pane;vN=normal;',extra:'vec3 glow;',light:'totalEmissiveRadiance+=glow;',options:{metalness:.32,color:0x9fb0b4}})
 // The room shows through the glass, so the reflection keeps a pane-like strength at straight angles.
 glass.customProgramCacheKey=()=>'photo-glass'

 const through=k=>sunny+`reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(4.2,3.76,2.43)*max(0.,dot(-normal,toSun))*${k};`
 const leaf=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72})
 leaf.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+through('.16'))}
 const cloth=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95})
 cloth.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+through('.12'))}
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.35})

 // Traffic carries its own roughness and metalness per vertex: glossy paint, dark glass, matt tyres.
 const car=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1})
 car.onBeforeCompile=sh=>{
  sh.vertexShader='attribute vec4 finish;varying vec4 vFinish;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish=finish;')
  sh.fragmentShader='varying vec4 vFinish;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vFinish.x,.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.y;')
 }
 return {road,paver,plaster,concrete,shutter,bark,earth,land,tuft,sand,gravel,rock,sea,lake,glass,leaf,cloth,metal,car,clock,crossings,wear,map,spot,photos:maps}
}
