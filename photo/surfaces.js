// Physically based surfaces. Each pairs a colour photo with a packed map: normal x and y in red and green, roughness in blue.
// Distances on every surface are in metres, and one wear map adds cracks, blotches and rain streaks so tiles do not repeat visibly.
import * as T from 'three'
import {sunDirection,CRISP} from './look.js'
import {INSIDE} from './facade.js'
import {asphalt,tarmac,line,paint,worn,chips,paving,dull} from './road-surfaces.js'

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
 const flat=new Set(['asphalt','brick','stained','cooler']) // these draw their own bumps
 const names=['concrete','bark','asphalt','brick','laterite','stained','clay','tin','roller','boulders','gravel','track','cooler']
 const [map,stones,zone,soil,wear,water,render,renderN,grassN,grassC,...pairs]=await Promise.all([fetch('photo/land.json').then(r=>r.json()),fetch('photo/boulders.bin').then(r=>r.arrayBuffer()),load('photo/land.webp'),load('photo/soil.jpg'),load('photo/wear.jpg'),load('photo/water-n.jpg'),load('photo/plaster.webp'),load('photo/plaster-n.jpg'),load('photo/grass-n.jpg'),load('grass_path_2.webp',true),...names.flatMap(n=>[load('photo/'+n+'.webp',true),flat.has(n)?null:load('photo/'+n+'-n.jpg')])])
 const maps=Object.fromEntries(names.map((n,i)=>[n,[pairs[i*2],pairs[i*2+1]]]))
 maps.grass=[grassC,grassN];maps.plaster=[render,renderN]
 for(const [n,k] of [['boulders',2],['track',2],['cooler',2],['gravel',4],['plaster',4],['stained',4]])for(const t of maps[n])if(t){t.anisotropy=Math.min(k,sharp);r.initTexture(t)} // sharp enough for how they are seen. Sent to the chip now, not when a track first comes into view
maps.water=[null,water];maps.land=[soil,grassN]
 zone.wrapS=zone.wrapT=T.ClampToEdgeWrapping;zone.flipY=false;zone.generateMipmaps=false;zone.minFilter=T.LinearFilter;zone.anisotropy=1;zone.needsUpdate=true
 const spot={value:null},goods={value:null} // goods: the picture of shop stock, drawn in facade.js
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
   sh.fragmentShader=CRISP+attributes.replace(/attribute[^;]*;/g,'')+'uniform float clock;'+bend+extra+'\n'+sh.fragmentShader
    .replace('#include <map_fragment>',`float rough=.8;vec2 tilt=vec2(0.);{${code}}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.03,1.);')
    .replace('#include <normal_fragment_maps>',normal)
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+light)
  }
  m.customProgramCacheKey=()=>'photo-'+name+code.length+light.length
  return m
 }

 // The finished Marine Drive block. Its asphalt and paving follow the same rules as the roads of the whole map.
 const road=make('asphalt',`
  vec2 m=vW.xz;${asphalt}
  float x=abs(vM.x),half_=vRoad.x,main_=vRoad.y;grain=mix(1.,grain,.75);vec3 c=${tarmac('.04')};
  float inLane=main_>.5?min(abs(x-half_*.25),abs(x-half_*.71)):abs(x-half_*.5),band=max(0.,1.-abs(inLane-.78)*1.7),oil=max(0.,1.-inLane*2.2);
  c*=1.+.26*band*(.45+wear.b);c*=1.-.26*oil*(.4+wear.b);rough-=.08*band;c*=1.-.36*wear.r*smoothstep(.68,.9,slow);
  float e=half_-x;c=mix(c,vec3(.2,.155,.112)*(.5+.5*grain),(.36*smoothstep(.95,.1,e+.8*(wear.b-.5)+.2*(wear.g-.5))+.34*smoothstep(.2,.02,e))*smoothstep(-.12,-.02,e));
  float row=floor(vM.y/29.);vec2 h=fract(sin(vec2(row*7.13,row*3.71)+2.)*437.5);
  if(h.x<.34){vec2 q=abs(vec2(vM.x-(h.y-.5)*half_*1.2,vM.y-row*29.-5.-h.y*18.))-vec2(.5+.6*fract(h.y*13.),.9+2.4*fract(h.x*23.));float away=max(q.x,q.y)+(wear.g-.5)*.05,f=fwidth(away)+.008;c*=1.-.32*(1.-smoothstep(-f,f,away));c=mix(c,vec3(.03),.55*(1.-smoothstep(.028,.028+f,abs(away))));}
  if(main_>.5){
   float w=fwidth(vM.x)+1e-4,along=vM.y,f=fwidth(along);${line}
   float yellow=LINE(abs(x-(half_-.62)),.055,w)*(vM.x>0.?clamp(main_-1.,0.,1.):1.),centre=LINE(abs(x-.15),.06,w),k=abs(fract(along/7.)-.5)*7.;
   float dash=LINE(abs(x-half_*.5),.06,w)*clamp((1.45-k)/max(f,.01)+.5,0.,1.);
   float zebra=0.;for(int i=0;i<4;i++)zebra=max(zebra,LINE(abs(along-crossings[i]),1.3,w));zebra*=LINE(abs(mod(x+.12,.9)-.45),.24,w)*step(x,half_-.9);
   float clear_=0.;for(int i=0;i<4;i++)clear_=max(clear_,step(abs(along-crossings[i]),2.1));centre*=1.-clear_;dash*=1.-clear_;yellow=max(0.,yellow-zebra);
   float cover=max(max(max(yellow,centre),dash),zebra)*${worn};${chips}
   c=mix(c,mix(${paint.white},${paint.yellow},yellow)*(.8+.2*grain),cover);rough=mix(rough,.75,cover);
  }
  diffuseColor.rgb=c;`,{attributes:'attribute vec2 lane;varying vec2 vRoad;',pass:'vRoad=lane;',extra:'uniform float crossings[4];',normal:'',light:dull})

 // vM.y is metres from the kerb on the finished block. The sea front lays the same blocks by map position, with no kerb, so no dirt from one.
 const paver=make('brick',paving('vM','.3','(abs(vM.y-4.)<5.?vM.y-.16:9.)'),{normal:'',light:dull})

 // Tint comes from the vertex colour. wash holds the height of the roof edge, and for the wall under a window how far it is to the
 // two ends of the sill and down from it: that is where the rain runs.
 const plaster=make('plaster',`
  vec3 pl=texture2D(pCol,vM/2.7).rgb*2.,mould=texture2D(pStain,vM.yx*vec2(1.,-1.)/3.3).rgb*vec3(4.02,4.39,5.32);vec4 pk=texture2D(pNor,vM/2.7);tilt=(pk.xy*2.-1.)*.8;rough=.94;
  float blot=texture2D(pWear,vM*.043+.3).g,run=texture2D(pWear,vec2(vM.x*.23+vWash.x*.1,vM.y*.031)).b,fine=texture2D(pWear,vM*.21).g,drip=smoothstep(.4,.62,texture2D(pWear,vec2(vM.x*.47,vM.y*.05+.3)).b+.12*(fine-.5)),fall=max(vWash.x-vW.y,0.),end_=min(vWash.y,vWash.z);
  float low=exp(-max(vW.y-.1,0.)*.9),stain=smoothstep(.47,.74,run+.24*exp(-fall*.6))*(.16+.62*exp(-fall*.3));
  stain=max(stain,exp(-vWash.w*1.1)*smoothstep(0.,.03,end_)*(.3+.7*smoothstep(.34,.0,end_))*drip*.8*step(vWash.w,8.));
  stain=max(stain,smoothstep(.42,.74,blot+.34*low*low)*low*.7);
  float skim=mix(pl.r,pl.g,smoothstep(.35,.7,fract(vWash.x*.317)));vec3 c=skim*mix(vec3(1.07,.97,.83),vec3(1.),smoothstep(.55,1.05,skim))*(.8+.32*blot);
  // Flakes, and squares painted again in a paint that does not quite match.
  c=mix(c,vec3(.5,.48,.44)*pl.g,smoothstep(.64,.68,fine*.5+blot*.42+.12*low+(pl.r-1.)*.35)*.55);
  vec2 o=vM/vec2(2.3,1.45),k=floor(o);vec4 t=fract(sin(vec4(dot(k,vec2(12.9,78.2)),dot(k,vec2(39.3,11.1)),dot(k,vec2(73.1,52.2)),dot(k,vec2(21.7,93.9)))+vWash.x)*437.5);o=abs(o-k-.5-(t.yz-.5)*.3)*vec2(2.3,1.45)-vec2(.25+.45*t.w,.18+.28*t.y);
  float mend=step(t.x,.06)*smoothstep(.03,-.03,max(o.x,o.y)+(fine-.5)*.16);c=mix(c,mix(vec3(1.1),vec3(.84,.86,.88),step(.6,t.w)),mend*.8);stain*=1.-.75*mend;
  c*=mix(vec3(1.),clamp(mould,0.,1.3)*vec3(.62,.62,.55),clamp(stain*1.35,0.,1.));c=mix(c,vec3(.34,.24,.16),clamp(.7*low*low*low*smoothstep(.25,.7,fine*.6+run*.4+.15*low),0.,.75));
  diffuseColor.rgb=c;`,{options:{vertexColors:true},attributes:'attribute vec4 wash;varying vec4 vWash;',pass:'vWash=wash;',extra:'uniform sampler2D pStain;',uniforms:{pStain:{value:maps.stained[0]}}})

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
  diffuseColor.rgb=pow(tc/vec3(.287,.235,.136),vec3(1.4))*mix(vec3(.17,.136,.088),mix(vec3(.06,.07,.026),vec3(.135,.118,.062),near_.b),green);`,{metres:'vec2(0.)',normal:'normal=bend(normal,-vViewPosition,vW.xz,tilt);'})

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
  vec3 grass=mix(mix(vec3(.06,.07,.026),vec3(.135,.118,.062),near_.b),mix(vec3(.108,.124,.036),vec3(.07,.11,.03),near_.b),own*max(lawn,.5+lush*.5))*(1.+.06*lawn*sin(dot(m,vec2(.62,.27))));
  grass*=mix(vec3(1.),mix(vec3(.84,.9,.86),vec3(1.4,1.14,.95),smoothstep(.38,.62,broad.g*.7+near_.g*.3)),own);
  vec3 c=mix(soil*pow(d.g,1.15),grass*mix(d.r*d.r,d.r,own),green*mix(.85,1.,own));
  float t=broad.g*.65+near_.g*.35;vec3 slab=mix(mix(vec3(.168,.155,.134),vec3(.236,.216,.18),smoothstep(.4,.5,t)),vec3(.27,.212,.142),.85*smoothstep(.51,.64,t))*d.b*(.78+.44*near_.b)*(1.-.5*near_.r);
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

 // The railway bed: dark track stone, sleepers pressed into it, rust that has run off the rails, and weeds along the sides.
 // uv holds metres across and along the track.
 const gravel=make('gravel',`
  vec2 m=vW.xz;vec3 wide_=texture2D(pWear,m*.09).rgb,near_=texture2D(pWear,m.yx*.31).rgb,tc=textureGrad(pCol,(wide_.g<.5?m:mat2(.8,.6,-.6,.8)*m*.74)/1.7,dFdx(m)*.4,dFdy(m)*.4).rgb;float blot=wide_.g,side=abs(vM.x),lum=dot(tc,vec3(.33))/.066;
  if(side>2.5+.22*lum+1.3*(near_.g-.3))discard;
  tilt=(texture2D(pNor,m/1.7).xy*2.-1.)*1.25;rough=.95;vec3 c=tc*(.62+.8*blot);
  // Dust and soil fill the stone towards the sides, and grass takes hold there and between the two tracks.
  float soil=smoothstep(1.5,2.7,side+1.6*(near_.b-.5)),green=soil*smoothstep(.5,.66,near_.g*.55+wide_.g*.5+.05*lum);c=mix(c,vec3(.15,.118,.082)*(.4+.6*lum)*(.7+.6*near_.g),soil*.55);c=mix(c,mix(vec3(.066,.08,.027),vec3(.13,.125,.05),near_.b)*(.35+.65*lum),green*.9);
  // Flat sleepers for a distance. Close by, real ones lie over these.
  float f=fwidth(vM.y)/.68+.02,q=abs(fract(vM.y/.68)-.5),wood=clamp((.17-q)/f+.5,0.,1.);wood=mix(wood,.34,smoothstep(.3,.8,f))*(1.-smoothstep(1.2,1.27+fwidth(vM.x),side))*smoothstep(.3,.45,blot+.1*lum);
  c=mix(c,vec3(.098,.077,.059)*(.6+.8*near_.b),wood*.85);tilt*=1.-.7*wood;
  c*=mix(vec3(1.),vec3(.92,.6,.42),.6*exp(-pow((side-.84)/.22,2.)));c*=1.-.3*exp(-pow(side/.3,2.))*wide_.b*2.*step(side,2.);
  diffuseColor.rgb=c;`,{normal:'normal=bend(normal,-vViewPosition,vW.xz,tilt);'})

 // Old wood above and rust below on one sheet: sleepers, the fence beside the track, and the rails. Each piece of wood takes its own plank.
 // Below uv.y -1 lies the strip on top of a rail that the wheels keep bare.
 const track=make('track',`
  vec3 tc=texture2D(pCol,vM).rgb;vec4 pk=texture2D(pNor,vM);float near_=1.-smoothstep(.004,.02,max(fwidth(vM.x),fwidth(vM.y))),blot=texture2D(pWear,vW.xz*.23+vW.y*.4).g;tilt=(pk.xy*2.-1.)*1.1*near_;rough=.66+.3*pk.b;
  diffuseColor.rgb=tc*(.6+.8*blot);
  if(vM.y<-1.){float bare=1.-smoothstep(.45,.85,abs(vM.y+2.));diffuseColor.rgb=mix(vec3(.075,.045,.03),vec3(.25,.225,.2),bare*(.55+.6*blot));rough=mix(.8,.42,bare);tilt=vec2(0.);}`,{options:{vertexColors:true},metres:`uv;
  #ifdef USE_INSTANCING
  vM+=vec2(instanceMatrix[3].x*.37,uv.y>.5?floor(fract(instanceMatrix[3].z*.717+instanceMatrix[3].x*.31)*4.)*.125:0.);
  // A rail of the fence has come down at one end here and there, or is gone.
  if(part>.5){float luck=fract(sin(dot(instanceMatrix[3].xz,vec2(12.99,78.23))+part*3.7)*437.58);if(luck<.05)transformed=vec3(0.);else if(luck<.11)transformed.y-=position.x*.13*part*step(part,2.5);}
  #endif
  `,attributes:'attribute float part;'})

 // Beach sand. It darkens and shines where the last wave has wet it: uv.x is the height above the sea.
 const sand=make('land',`
  vec2 m=vW.xz;vec3 near_=texture2D(pWear,m*.11).rgb,a=texture2D(pCol,m/2.6).rgb;vec4 pk=texture2D(pNor,m/1.9);float high=vM.x,lap=.16+.1*sin(clock*.5+m.y*.045+near_.g*3.)+.12*near_.g;
  float wet=1.-smoothstep(lap,lap+.22,high),foam=smoothstep(.05,.0,abs(high-lap+.09))*smoothstep(.35,.6,near_.b)*.55;
  tilt=(pk.xy*2.-1.)*mix(.75,.12,wet);rough=mix(.96,.32,wet);
  vec3 c=vec3(.34,.285,.195)*mix(.82,1.2,a.g)*(.8+.4*near_.g);c*=mix(vec3(1.),vec3(.5,.47,.45),wet);diffuseColor.rgb=mix(c,vec3(.62,.63,.6),foam);`,{normal:'normal=bend(normal,-vViewPosition,vW.xz,tilt);'})

 // Sea wall boulders, from scans. They are dark and slick where the waves reach, and dusty on the land side.
 const rock=make('boulders',`
  vec3 tc=texture2D(pCol,vM).rgb;vec4 pk=texture2D(pNor,vM);float blot=texture2D(pWear,vW.xz*.31+vW.y*.2).g,run=texture2D(pWear,vW.zx*.9+vW.y*.5).g;tilt=(pk.xy*2.-1.)*1.15;rough=.6+.38*pk.b;
  float sea=-.035-1.065*max(1.-smoothstep(-2080.,-1900.,vW.z),smoothstep(5420.,5600.,vW.z)),high=vW.y-sea+.5*(blot-.5)+.25*(run-.5),wet=1.-smoothstep(.1,.42,high),weed=wet*smoothstep(.4,.6,run);
  vec3 c=tc*(.62+.72*blot);c=mix(c,vec3(dot(c,vec3(.333)))*vec3(1.08,1.,.88)*1.25,.35*smoothstep(.7,1.2,high));
  c*=mix(vec3(1.),vec3(.3,.29,.27),wet);c=mix(c,vec3(.02,.026,.012),weed*.6);rough=mix(rough,.3,wet);diffuseColor.rgb=c;`)
 // Close shapes, then far ones. Two metres across, standing on the ground.
 const boulders=(()=>{const n=new Uint32Array(stones,0,12);let at=48;const take=(A,k)=>{const a=new A(stones,at,k);at+=a.byteLength;return a}
  return [0,1,2,3,4,5].map(i=>{const v=n[i*2],t=n[i*2+1],g=new T.BufferGeometry(),p=take(Int16Array,v*4),uv=take(Uint16Array,v*2),N=take(Int8Array,v*4),list=take(Uint16Array,t);at+=t%2*2
   g.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from({length:v*3},(_,k)=>p[Math.floor(k/3)*4+k%3]/8000),3));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setIndex(new T.BufferAttribute(list,1));return g})})()

 // Reflects the real sky at a grazing angle, darkens when looked into, and breaks white on the rocks.
 const sea=make('water',`
  vec2 m=vW.xz;float away=length(vViewPosition),t=clock;
  vec3 a=texture2D(pNor,m/83.+t*vec2(.006,.002)).xyz,b=texture2D(pNor,m.yx/29.+t*vec2(-.007,.011)).xyz,c=texture2D(pNor,m/8.3+t*vec2(.03,-.014)).xyz;
  tilt=((a.xy*2.-1.)*.5+(b.xy*2.-1.)*.42+(c.xy*2.-1.)*.34*smoothstep(170.,15.,away))*mix(.3,.035,smoothstep(10.,260.,away));
  float shoreward=vCoast,swell=sin(shoreward*.34+a.z*5.+t*.9),crest=a.z*.5+b.z*.5;
  vec3 deep=mix(vec3(.026,.052,.048),vec3(.009,.022,.028),smoothstep(0.,90.,shoreward));
  float foam=(1.-smoothstep(1.,13.,shoreward+b.z*5.))*smoothstep(.1,.75,swell*.5+c.z*.9)+smoothstep(.7,.78,crest)*smoothstep(220.,30.,away)*.5;
  foam*=smoothstep(.3,.62,c.z*.6+b.z*.4)*smoothstep(.2,2.6,shoreward);foam=clamp(foam,0.,.85);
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
  vec3 d=vec3(dot(e,U),e.y,-dot(e,N)),p=vec3(vM,0.);float seed=vPane.z,trade=vPane.w;
  vec3 lo=vec3(-.9-seed,trade>.5?-.15:-.95,0.),hi=vec3(vPane.x+.9+fract(seed*7.)*.8,vPane.y+(trade>.5?.5:.45),trade>.5?5.5:2.6+seed*1.6);
  vec3 s=(mix(lo,hi,step(0.,d))-p)/(abs(d)+1e-4)/sign(d+1e-6);float k=min(s.x,min(s.y,s.z));vec3 q=p+d*k;
  vec3 wall=mix(vec3(.5,.45,.36),vec3(.3,.4,.42),step(.6,fract(seed*13.)));vec3 c=wall*.5;
  if(k==s.y)c=d.y<0.?vec3(.16,.11,.075):vec3(.55,.53,.48);else if(k==s.x)c*=.75;
  float deep=q.z/hi.z;c*=mix(.42,.07,pow(deep,.6));
  if(k==s.z){vec2 g=(q.xy-lo.xy)/(hi.xy-lo.xy);c*=.75+.5*step(.25,g.x)*step(g.x,.6)*step(g.y,.45);}
  if(trade>1.5){ // stock behind the glass, and the dark shop past it: see facade.js. 2 and up say what it sells, 1 is a plain hall
   vec4 h=vec4((trade-1.5)/4.,fract(seed*5.71+.13),1.,fract(seed*13.73+.13));glow=vec3(0.);vec4 f=shop(vM,vPane.xy,vec3(d.xy,max(d.z,.05)),h,.3,dFdx(vM),dFdy(vM),length(vViewPosition));c=glow*1.3+f.rgb*(.1+.16*smoothstep(vPane.y,vPane.y*.3,vM.y));
   // A third of the shops pull a folding grille across.
   if(h.y<.34){vec2 o=vM+d.xy*(.06/max(d.z,.05));float w=fwidth(o.x)+.001,x=o.x/.11,bar=max(max(clamp((.011-abs(fract(x)-.5)*.11)/w+.5,0.,1.),clamp((.008-abs(fract((o.y+o.x)/.24)-.5)*.17)/w+.5,0.,1.)),clamp((.008-abs(fract((o.y-o.x)/.24)-.5)*.17)/w+.5,0.,1.));c=mix(c,vec3(.055,.056,.054),mix(bar,.3,smoothstep(.03,.1,w)));}}
  else if(trade<.5){
   // Curtains hang just inside and are drawn to a different width in every window.
   float side=min(vM.x,vPane.x-vM.x)+d.x/max(d.z,.2)*.1,drawn=vPane.x*(fract(seed*5.3)<.3?.5:.08+.3*fract(seed*9.1)),folds=.5+.5*sin((vM.x+d.x/max(d.z,.2)*.1)*38.+sin(vM.y*2.)*1.2);
   vec3 cloth=mix(vec3(.55,.5,.41),mix(vec3(.42,.2,.15),vec3(.2,.31,.34),step(.5,fract(seed*3.7))),step(.62,fract(seed*17.)));
   if(side<drawn)c=cloth*(.13+.2*folds)*(.7+.3*vM.y/vPane.y);
  }
  // Dust on the pane, thickest at the foot and along the frame.
  float edge=min(min(vM.x,vPane.x-vM.x),min(vM.y,vPane.y-vM.y)),grime=clamp(.1+.5*exp(-edge*9.)+.5*min(trade,1.)*exp(-vM.y*3.),0.,1.)*texture2D(pWear,vW.xy*.4+vW.z*.3).g;
  glow=c*(1.-.55*grime);diffuseColor.rgb=mix(vec3(.02),vec3(.2,.185,.16),grime*.6);rough=.05+.3*grime;
  tilt=(vec2(texture2D(pWear,vW.xy*.19+vW.z*.11+seed).g,grime)-vec2(.5,.1))*.03;`,
  {attributes:'attribute vec4 pane;varying vec4 vPane;varying vec3 vN;',pass:'vPane=pane;vN=normal;',extra:'vec3 glow;uniform sampler2D pGoods;'+INSIDE,uniforms:{pGoods:goods},light:'totalEmissiveRadiance+=glow;',options:{metalness:.32,color:0x9fb0b4}})
 // The room shows through the glass, so the reflection keeps a pane-like strength at straight angles.
 glass.customProgramCacheKey=()=>'photo-glass'

 const through=k=>sunny+`reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(4.2,3.76,2.43)*max(0.,dot(-normal,toSun))*${k};`
 const leaf=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72})
 leaf.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+through('.16'))}
 // Awnings and washing: sun has faded the cloth, rain has left dirt in its folds.
 const cloth=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95})
 cloth.onBeforeCompile=sh=>{sh.uniforms.pWear={value:wear};sh.vertexShader='varying vec3 vAt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=(modelMatrix*vec4(position,1.)).xyz;')
  sh.fragmentShader='varying vec3 vAt;uniform sampler2D pWear;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec2 m=vec2(vAt.x+vAt.z,vAt.y*.6+vAt.x*.5-vAt.z*.5);float broad=texture2D(pWear,m*.19).g,run=texture2D(pWear,vec2(m.x*.5,m.y*.13)).b;vec3 c=diffuseColor.rgb;c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(1.05,1.,.9)+.03,.34);c*=.62+.66*broad;diffuseColor.rgb=mix(c,c*vec3(.5,.44,.36),smoothstep(.45,.72,run)*.75);}`).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+through('.12'))}
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.35})

 // Traffic carries its own roughness and metalness per vertex: glossy paint, dark glass, matt tyres.
 const car=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1})
 car.onBeforeCompile=sh=>{
  sh.vertexShader='attribute vec4 finish;varying vec4 vFinish;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish=finish;')
  sh.fragmentShader='varying vec4 vFinish;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vFinish.x,.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.y;')
 }
 return {road,paver,plaster,concrete,shutter,bark,earth,land,tuft,sand,gravel,track,rock,boulders,sea,lake,glass,leaf,cloth,metal,car,clock,crossings,wear,map,spot,goods,photos:maps}
}
