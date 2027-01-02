// People for the photo look. One set of body parts and clothes, made by people-assets.mjs, is drawn once for everybody near, once for
// everybody further away and once for the far ones. Each person switches on the parts they wear and has own build, age, skin, clothes and way of moving.
import {send} from '../send.js'
import * as T from 'three'
import {hash} from './people-places.js'
import {createCrowd} from './crowd.js'
const {sin,cos,abs,min,max,PI,floor,round,hypot,sqrt}=Math,LIMIT=44,NEAR=9,MIDDLE=24
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}

// ---- Who people are. Everything follows from one number, so the same person always looks the same.
const SKIN=['#9c7052','#8c6146','#a67b5b','#7f553d','#b08566','#6b4836','#94674d','#7b5743'],HAIR=['#0d0b0a','#100d0b','#14100d']
const SHIRT=['#e4e2dc','#dfe3e6','#a9bfd2','#8fa9c4','#c9d5dd','#d8cdb6','#b7c6b4','#c7a9a4','#5d7f9f','#39506b','#7c3a3c','#4c6a54','#9b8d79','#e2dcc8'],TEE=['#2c3e55','#7d2c2c','#1f2226','#d8d5cc','#3f6b57','#b58a35','#8d9499','#33627c','#9c4a2c','#5a5f45'],TROUSER=['#22252b','#2f3540','#4a4438','#191a1d','#55554f','#27364a','#6b6252','#3a3532'],JEAN=['#2c3c55','#3b4f6c','#22304a','#596b82']
const WRAP=['#5d1f2a','#1e4a4c','#7a4a20','#35305a','#2b5234','#666c70','#6d3c26'],SAREE=['#8c2438','#1d6460','#a8641f','#4b3a78','#2d6a45','#9c3f63','#28497c','#b58b2e','#7d8c96','#6a2c5c'],KURTA=['#a33c56','#2f7f86','#c28a37','#5a4a8c','#4f8a5b','#c46a4e','#34608f','#8d5a7e','#d2c6ae','#6f2b3b'],SCARF=['#1b1c20','#3c4450','#6a4a52','#d0c7b6','#2e4a52','#7c6a78'],BROLLY=['#23262c','#2c3f66','#7a2c3a','#3d6a5c','#a8506e','#6d5a8c','#b0793a']
const WEARS={shirtMan:1,shirtTucked:2,topWoman:3,kameez:4,sleeveShort:5,sleeveLong:6,sleeveWoman:7,trousers:8,shorts:9,bareLegs:10,sarong:11,saree:12,pallu:13,skirt:14,hairShort:15,hairTied:16,bun:17,plait:18,twoPlaits:19,hijab:20,cap:21,umbrella:22,bag:23,backpack:24,seat:25,collar:26,tie:27,belt:28,hairLong:29,phone:30,shoe:31,sandal:32}
const tone=new T.Color(),rgb=h=>{tone.setStyle(h,T.SRGBColorSpace);const e=tone.getHex(T.SRGBColorSpace);return e}
// Cloth: 0 plain, 1 stripes, 2 checks, 3 small print, 4 wrap checks, 5 border of gold, 6 wide stripes. Feet: 0 shoes, 1 sandals. Neck: 0 shirt, 1 round, 2 deep, 3 blouse.
export function dress(key,kind){
 let h=key>>>0;const r=()=>{h=Math.imul(h^h>>>15,2246822519)+0x9e3779b9>>>0;return (h>>>7)/33554432},pick=a=>a[floor(r()*a.length)],old=r(),build=clamp(.25+.55*(r()+r()-1)+(old>.6?.25:0),-.35,1)
 const p={key,build,narrow:0,tall:1,head:0,grey:0,face:0,skin:pick(SKIN),hair:pick(HAIR),upper:'#ffffff',lower:'#222222',extra:'#333333',cloth:0,cloth2:0,neck:0,feet:0,wear:[],volume:.3+.7*r(),seed:r(),pace:.9+.2*r(),stride:1,sway:1,carry:null}
 kind??=(v=>v<.13?'office':v<.3?'shirt':v<.43?'tee':v<.51?'sarong':v<.6?'saree':v<.71?'kameez':v<.79?'top':v<.85?'skirt':v<.89?'hijab':v<.95?'schoolboy':'schoolgirl')(r())
 const wear=(...a)=>p.wear.push(...a),man=['office','shirt','tee','sarong','schoolboy'].includes(kind),child=kind.startsWith('school');p.kind=kind;p.man=man
 if(man){
  p.tall=.945+.1*r();p.face=old>.82?3:old<.25?2:old<.62?1:0;p.grey=old>.82?.5+.5*r():old>.7?.25*r():0;wear('hairShort')
  if(kind==='office'){p.seed*=.69;wear('shirtTucked','collar','trousers','belt',r()<.6?'sleeveLong':'sleeveShort');p.upper=pick(SHIRT);p.lower=pick(TROUSER);p.cloth=r()<.3?1:0;if(r()<.35)wear('tie');p.extra=pick(['#1a1a1c','#2a211b','#31485f','#5a1f26']);if(r()<.3)wear('backpack');else if(r()<.4)wear('bag')}
  if(kind==='shirt'){wear('shirtMan','collar','trousers',r()<.25?'sleeveLong':'sleeveShort');p.upper=pick(SHIRT);p.cloth=pick([0,0,1,2,2,3]);p.lower=pick(r()<.5?JEAN:TROUSER);p.feet=r()<.55?1:0;if(r()<.18)wear('bag')}
  if(kind==='tee'){wear('shirtMan','sleeveShort',r()<.22?'shorts':'trousers');if(p.wear.includes('shorts'))wear('bareLegs');p.upper=pick(TEE);p.neck=1;p.cloth=pick([0,0,0,6]);p.lower=pick(r()<.6?JEAN:TROUSER);p.feet=r()<.6?1:0;if(r()<.35)wear('cap');if(r()<.25)wear('backpack');p.extra=pick(['#23262c','#7a2622','#27425f','#3d4a3a'])}
  if(kind==='sarong'){wear('shirtMan',r()<.5?'collar':'sleeveShort','sarong','bareLegs');if(!p.wear.includes('sleeveShort'))wear('sleeveShort');else p.neck=1;p.upper=pick(r()<.6?['#dedad0','#e2e0da','#c9cdd0']:SHIRT);p.lower=pick(WRAP);p.cloth2=4;p.feet=1;p.stride=.85;if(old>.5){p.face=3;p.grey=.6+.4*r()}if(r()<.2)wear('bag')}
 }else{
  p.tall=.89+.085*r();p.narrow=1;p.face=old>.8?6:r()<.45?5:4;p.grey=old>.8?.3+.5*r():0;p.build=clamp(p.build+.08,-.3,1);p.sway=1.25;if(!child)wear('sleeveWoman')
  const locks=()=>{wear('hairTied',pick(['bun','bun','plait','plait','hairLong']))}
  if(kind==='saree'){wear('topWoman','saree','pallu');locks();p.lower=pick(SAREE);p.upper=pick(r()<.5?SAREE:KURTA);p.cloth2=5;p.neck=3;p.feet=1;p.stride=.84;if(r()<.45)wear('bag')}
  if(kind==='kameez'){wear('kameez','trousers');locks();p.upper=pick(KURTA);p.cloth=pick([3,3,0]);p.lower=pick(r()<.5?['#e0dacb','#1f2126','#d4cdbf']:KURTA);p.neck=2;p.feet=1;if(r()<.4)wear('bag')}
  if(kind==='top'){wear('topWoman','trousers');locks();p.upper=pick(r()<.5?KURTA:SHIRT);p.cloth=pick([0,0,3,6]);p.lower=pick(r()<.6?JEAN:TROUSER);p.neck=r()<.5?1:2;p.feet=r()<.7?1:0;if(r()<.35)wear('backpack');else if(r()<.5)wear('bag')}
  if(kind==='skirt'){p.seed*=.69;wear('topWoman','skirt','bareLegs');locks();p.upper=pick(r()<.6?SHIRT:KURTA);p.cloth=pick([0,3,0]);p.lower=pick(TROUSER);p.cloth2=pick([0,3]);p.neck=2;p.feet=0;if(r()<.5)wear('bag')}
  if(kind==='hijab'){p.seed*=.69;if(p.face===5)p.face=4;wear('kameez','hijab','sleeveLong',r()<.5?'sarong':'trousers');p.wear=p.wear.filter(w=>w!=='sleeveWoman');p.upper=pick(r()<.5?['#1a1b1f','#22242a']:KURTA);p.lower=p.wear.includes('sarong')?p.upper:'#1f2126';p.extra=pick(SCARF);p.feet=0;if(r()<.4)wear('bag')}
  if(!child&&kind!=='hijab'&&!p.wear.includes('backpack')&&r()<.2){wear('umbrella');p.extra=pick(BROLLY)}
 }
 if(child){
  p.face=7;p.grey=0;p.seed=.4+.6*p.seed;const age=r();p.tall=.66+.22*age;p.head=.3-.2*age;p.build=-.3+.25*r();p.pace=1.05+.15*r();p.upper='#e9e9e6';p.extra=pick(['#1d2a44','#7a2622','#24262b','#2b4f3c']);p.feet=0
  if(man){wear('shirtTucked','collar','sleeveShort','belt','backpack');if(age>.55){wear('trousers');p.lower='#e6e6e2'}else{wear('shorts','bareLegs');p.lower=r()<.7?'#1f3358':'#e6e6e2'}}
  else{wear('topWoman','skirt','bareLegs','sleeveWoman','hairTied','twoPlaits','backpack','collar');p.narrow=.7;p.lower='#e9e9e6';if(r()<.8)wear('tie')}
 }
 if(p.wear.includes('bag')&&!p.wear.some(w=>['tie','cap','hijab','umbrella'].includes(w)))p.extra=pick(['#d9d6cf','#3b2c22','#24262b','#7c2f2c','#35506b','#8f6a3c','#5f6f4f']);else if(p.wear.includes('bag')&&p.wear.includes('umbrella'))p.wear=p.wear.filter(w=>w!=='bag')
 return tidy(p)
}
// Turns the list of parts into two numbers and the colours into four.
function tidy(p){
 const has=w=>p.wear.includes(w);p.wear.push(p.feet?'sandal':'shoe');let low=0,high=0;for(const w of p.wear){const g=WEARS[w];if(g<24)low|=1<<g;else high|=1<<g-24}
 p.low=low;p.high=high;p.tones=[p.skin,p.upper,p.lower,p.extra].map(rgb);p.skirt=has('sarong')||has('saree')||has('skirt');p.holds=has('umbrella')?'umbrella':has('bag')?'bag':null
 return p
}

// ---- How people move. Joint angles over one stride, measured from the moment the heel lands. Degrees, forward is negative at the hip.
const wave=list=>{const a=list.map(v=>v*PI/180),n=a.length;return t=>{const q=(t-floor(t))*n,i=floor(q),f=q-i,p=k=>a[(i+k+n)%n],m=(p(1)-p(-1))/2,w=(p(2)-p(0))/2;return ((2*f-3)*f*f+1)*p(0)+((f-2)*f+1)*f*m+(3-2*f)*f*f*p(1)+(f-1)*f*f*w}}
const HIP=wave([-24,-21,-13,-4,4,10,7,-8,-23,-28,-27,-25]),KNEE=wave([4,15,16,9,5,10,30,56,58,38,12,2]),FOOT=wave([-19,-4,0,0,2,15,40,62,48,17,-8,-20]),THIGH=.42,SHIN=.4
const angles={hl:0,hr:0,kl:0,kr:0,fl:0,fr:0,turn:0,nod:0,lean:0,tilt:0,twist:0,waist:0,al:0,ar:0,ol:0,or:0,el:0,er:0,il:0,ir:0,drop:0,slide:0,more:0}
function pose(p,q){
 const a=angles,k=p.pace,t=p.time,slow=sin(t*.9+q.seed*9),slower=sin(t*.37+q.seed*23),f=p.step/(1.34*q.tall*q.stride)+q.seed,tight=(q.skirt?.72:1)*q.stride,side=q.seed>.5?1:-1
 for(const n in a)a[n]=0
 // Standing: weight on one leg, a slow shift from side to side, breathing.
 const rest=(1-k)*(p.mode==='sit'?0:1),bear=side*smooth(-.35,.35,slower);a.hl=rest*(-.03-.10*max(0,bear));a.hr=rest*(-.03-.10*max(0,-bear));a.kl=rest*(.05+.22*max(0,bear));a.kr=rest*(.05+.22*max(0,-bear));a.tilt=rest*.025*bear;a.slide=rest*.022*-bear
 a.al=rest*(-.04+.02*slow);a.ar=rest*(-.02-.02*slow);a.el=.16*rest;a.er=.2*rest;a.il=a.ir=.25*rest;a.turn=rest*.35*slower*smooth(-.2,.5,slow);a.nod=.03*rest*slow;a.lean=rest*.01*slow
 if(k>0){
  const s=k*q.sway;a.hl+=k*tight*HIP(f);a.hr+=k*tight*HIP(f+.5);a.kl+=k*KNEE(f)*(q.skirt?.8:1);a.kr+=k*KNEE(f+.5)*(q.skirt?.8:1);a.fl=k*FOOT(f);a.fr=k*FOOT(f+.5)
  const swing=cos(2*PI*(f-.02));a.al+=k*(.06+.36*swing*q.stride);a.ar+=k*(.06-.36*swing*q.stride);a.el+=k*(.3-.16*swing);a.er+=k*(.3+.16*swing);a.il+=.18*k;a.ir+=.18*k
  a.twist+=.07*s*swing;a.waist-=.06*s*swing;a.slide+=.018*s*-sin(2*PI*(f+.06));a.tilt+=.018*s*sin(2*PI*f);a.lean+=.035*k
 }
 if(p.mode==='sit'){if(p.wall)a.more|=2;a.hl=-1.43-.05*side;a.hr=-1.43+.05*side;a.kl=1.42+.1*slower;a.kr=1.36;a.lean=.1+.03*slow;a.al=-.5;a.ar=-.46;a.el=.72;a.er=.78;a.il=.42;a.ir=.4;a.turn=.4*slower;a.nod=.1}
 if(p.mode==='talk'){
  const turn=sin(t*.23+p.turn*PI)>0?1:0,wag=turn*smooth(0,.4,abs(sin(t*.23+p.turn*PI))); // they take turns to speak
  a.turn=.12*slow;a.nod=.05*sin(t*2.1+q.seed*5)*(1-turn)+.03;const g=.5+.5*sin(t*1.7+q.seed*7),g2=.5+.5*sin(t*2.3+1+q.seed*3);a.ar-=wag*(.3+.3*g);a.er+=wag*(.9+.5*g2);a.ir+=wag*.3*g;if(q.seed>.4){a.al-=wag*(.2+.2*g2);a.el+=wag*(.8+.4*g);a.il+=wag*.35}
  if(!turn&&q.seed<.3)fold(a)
 }
 if(p.mode==='stand'||p.mode==='wait'){if(q.seed<.38&&!q.holds){a.more|=64;a.ar=-.55;a.er=1.5+.03*slow;a.ir=.62;a.nod=.42;a.turn=-.06}else if(q.seed<.6)fold(a);else a.turn*=1.6}
 if(q.holds==='umbrella'){a.ar=-.62+.03*slow+.03*k*sin(4*PI*f);a.er=1.72;a.ir=.12;a.or=-.06}
 if(q.holds==='bag'){a.al=.02+(a.al)*.25;a.el=.06;a.il=.05;a.ol=.05;a.tilt+=.015}
 a.ol+=.05+.1*max(0,q.build);a.or+=.05+.1*max(0,q.build)
 // The lower foot stands on the ground: heel or toe, whichever is lower. fl and fr are how far the toes point down.
 const reach=(h,n,b)=>-THIGH*cos(h)-SHIN*cos(h+n)-.085*cos(b)+min(.055*sin(b),-.13*sin(b))
 const low=p.mode==='sit'?0:min(reach(a.hl,a.kl,a.fl),reach(a.hr,a.kr,a.fr));a.drop=p.mode==='sit'?-.37:-.905-low
 return a
}
function fold(a){a.al=a.ar=-.1;a.ol=a.or=-.02;a.el=1.12;a.er=1.2;a.il=a.ir=.82}

const shared=`attribute vec4 tile,joint,bonesA,bonesB,bonesC,look,tones;
vec2 un(float v){float h=floor(v/4096.);return vec2(h,v-h*4096.)*(6.2831853/4096.)-3.1415927;}
void rx(inout vec3 p,inout vec3 n,vec3 c,float a){float s=sin(a),k=cos(a);p-=c;p.yz=vec2(p.y*k-p.z*s,p.y*s+p.z*k);p+=c;n.yz=vec2(n.y*k-n.z*s,n.y*s+n.z*k);}
void ry(inout vec3 p,inout vec3 n,vec3 c,float a){float s=sin(a),k=cos(a);p-=c;p.xz=vec2(p.x*k+p.z*s,p.z*k-p.x*s);p+=c;n.xz=vec2(n.x*k+n.z*s,n.z*k-n.x*s);}
void rz(inout vec3 p,inout vec3 n,vec3 c,float a){float s=sin(a),k=cos(a);p-=c;p.xy=vec2(p.x*k-p.y*s,p.x*s+p.y*k);p+=c;n.xy=vec2(n.x*k-n.y*s,n.x*s+n.y*k);}
float bell(float v,float w){v/=w;return exp(-v*v);}
bool wears(int g){return ((int(g<24?bonesC.w:look.w)>>(g<24?g:g-24))&1)==1;}
bool pose(inout vec3 P,inout vec3 N){
 int code=int(joint.x+.5),limb=code&7,gear=code>>4&63;float s=(code&8)!=0?-1.:1.;vec3 w=joint.yzw*.001;
 if(gear>0&&!wears(gear)||code>>10==7&&wears(14)&&look.z<.05){P=vec3(0.);N=vec3(0.,1.,0.);return false;}
 vec2 size=un(bonesC.z);float b=size.x,narrow=size.y;
 if(limb==1){
  // Leg: ankle, knee, hip.
  vec2 hip=un(s>0.?bonesA.x:bonesA.y),foot=un(bonesA.z);vec2 ax=vec2(s*.092,-.002);P.xz=ax+(P.xz-ax)*(1.+.2*b*smoothstep(.1,.6,P.y)-(gear==30||gear==31||gear==32?.08*narrow:0.));
  rx(P,N,vec3(0.,.085,-.012),(s>0.?foot.x:foot.y)*w.z);rx(P,N,vec3(0.,.485,.004),hip.y*w.y);rx(P,N,vec3(0.,.905,-.004),hip.x*w.x);
 }else if(limb==2||limb==5){
  // Arm: fingers, elbow, turn of the upper arm, shoulder. Something held follows the hand but stays upright.
  vec2 up=un(s>0.?bonesB.x:bonesB.z),low=un(s>0.?bonesB.y:bonesB.w);vec3 rest=vec3(s*.2525,.757,.0195),hang=P-rest;if(limb==5)P=rest;
  float t=max(0.,1.368-P.y);vec2 ax=vec2(s*(.172+.177*min(t,.283)+.1*max(0.,t-.283)),-.006);
  if(limb==2){
   if(gear==0){P.xz=ax+(P.xz-ax)*(1.+.14*b-.13*narrow-(wears(6)?.35*smoothstep(.87,.93,P.y):0.));
    bool grip=s>0.?wears(23):(wears(22)||wears(30));if(grip){float th=wears(30)&&s<0.?1.1:3.4,a=th*w.z;vec3 D=vec3(s*.0991,-.991,.0908),k=vec3(s*.2529,.7756,.0184),c=k+D*(.1*w.z);rz(P,N,c,-s*a);P+=k-c+(D*sin(a)+vec3(-s*.995,-.0991,0.)*(1.-cos(a)))*(.1/th);}}
   else P.xz=ax+(P.xz-ax)*(1.+.16*b);
  }
  rx(P,N,vec3(0.,1.085,-.01),-low.x*w.y);vec3 c=vec3(s*.172,1.368,-.008);ry(P,N,c,-s*low.y*w.x);rz(P,N,c,s*up.y*w.x);rx(P,N,c,up.x*w.x);
  P.x+=s*(.014*b-.017*narrow);if(limb==5){P+=hang;N=normal;}
 }else if(limb==3){
  vec2 head=un(bonesA.w);float big=look.z*w.x;
  if(gear==15)P+=N*(wears(21)?-.0145*smoothstep(1.645,1.675,P.y):(look.y-.45)*.014*smoothstep(1.64,1.7,P.y));
  vec3 c=vec3(0.,1.475,-.012);P=c+(P-c)*(1.+big);P.x*=1.+.09*b*bell(P.y-1.54,.05);P.xz*=1.-.07*narrow*smoothstep(1.53,1.46,P.y);
  rx(P,N,vec3(0.,1.5,-.014),head.y*w.x);ry(P,N,vec3(0.,1.5,-.01),head.x*w.x);
 }else if(limb!=6){
  // Trunk, and cloth hanging from it that follows the thighs.
  float belly=bell(P.y-1.05,.17);P.x*=1.+b*(.07+.08*belly);P.z*=1.+.08*b;P.z+=.06*b*belly*smoothstep(-.03,.12,P.z);
  if(w.y>0.){
   vec2 l=un(bonesA.x),r=un(bonesA.y);float m=smoothstep(-.07,.07,P.x),sit=smoothstep(.9,1.3,-max(l.x,r.x)),own=mix(r.x,l.x,m),bent=mix(r.y,l.y,m),loose=mix(.3,1.,sit),f=smoothstep(-.05,.05,P.z);
   own=mix(max(own,own*loose),min(own,own*loose),f);rx(P,N,vec3(0.,.485,.004),bent*w.z*mix(.28,1.,sit));rx(P,N,vec3(0.,.905,-.004),own*w.y);
  }
 }
 // The whole upper body leans and turns over the hips.
 if(limb>1&&limb<4||limb==0||limb==5){vec2 lean=un(bonesC.x),turn=un(bonesC.y);float u=limb==0?w.x:1.;rx(P,N,vec3(0.,.98,0.),lean.x*u);rz(P,N,vec3(0.,.98,0.),lean.y*u);ry(P,N,vec3(0.),turn.x*u);}
 return true;
}
`
export async function createPeople({wear}){
 const load=(name,color)=>new T.TextureLoader().loadAsync('photo/'+name).then(t=>{t.flipY=false;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t})
 const [raw,dir,ink]=await Promise.all([fetch('photo/people.bin').then(r=>{if(!r.ok)throw Error('People could not be loaded');return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}),load('people-n.jpg'),load('people.webp',true)])
 const forms=unpack(raw),material=new T.MeshStandardMaterial({roughness:.85})
 material.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{pWear:{value:wear},pDir:{value:dir},pInk:{value:ink}})
  sh.vertexShader=shared+`varying vec4 vTile;varying vec3 vRest;flat varying vec3 vTint,vSkin,vOther;flat varying vec4 vLook;flat varying ivec2 vPart;
vec3 hue(float v){vec3 c=vec3(floor(v/65536.),mod(floor(v/256.),256.),mod(v,256.))/255.;return c*(c*(c*.305306011+.682171111)+.012522878);}
`+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 posed=position;pose(posed,objectNormal);')
   .replace('#include <begin_vertex>',`vec3 transformed=posed;vRest=position;vTile=tile;vLook=look;int code=int(joint.x+.5),tint=code>>10,part=code>>4&63;vPart=ivec2(tint,code);
   vSkin=hue(tones.x);vOther=hue(tones.z);float face=mod(look.x,16.);if(tint==0&&part==0&&(code&7)==3)vTile.z+=floor(mod(face,4.)+.01)*.25,vTile.w+=floor(face*.25+.01)*.25;
   if(tint==0)vTint=vSkin;else if(tint==1)vTint=hue(tones.y);else if(tint==2)vTint=vOther;else if(tint==3)vTint=mix(vec3(.012,.0092,.008),vec3(.3,.295,.285),mod(floor(look.x/16.),16.)/15.);
   else if(tint==4)vTint=look.z>.05?vec3(.5,.5,.48):look.y<.45?vec3(.012,.011,.011):look.y<.7?vec3(.055,.028,.016):look.y<.85?vec3(.42,.42,.41):vec3(.03,.035,.05);else if(tint==5)vTint=hue(tones.w);else if(tint==6)vTint=vec3(.014,.013,.013)*(part==32?1.+6.*fract(look.y*7.):1.);
   else if(tint==7)vTint=look.z>.05?vec3(.6):wears(14)?vSkin:vOther*.4;else vTint=vec3(.34,.32,.285);`)
  sh.fragmentShader=`uniform sampler2D pWear,pDir,pInk;varying vec4 vTile;varying vec3 vRest;flat varying vec3 vTint,vSkin,vOther;flat varying vec4 vLook;flat varying ivec2 vPart;
float line(float d,float w){float f=fwidth(d);return 1.-smoothstep(w,w+max(f,.0002),abs(d));}
vec3 print(vec3 c,float kind,vec2 q,float seed){ // stripes, checks and small prints, by place on the cloth in metres
 float e=max(fwidth(q.x),fwidth(q.y)),far=clamp(1.-e*90.,0.,1.);if(kind<.5||far<=0.)return c;
 vec3 deep=c*.45,pale=mix(c,vec3(.75),.55);
 if(kind<1.5){float g=.011+.007*seed;return mix(c,deep,far*.75*smoothstep(.5-.12,.5+.12,abs(fract(q.x/g)-.5)*1.3));}
 if(kind<2.5||kind>3.5&&kind<4.5){float g=kind<2.5?.024+.018*seed:.055;vec2 f=abs(fract(q/g)-.5);float a=smoothstep(.32,.36,f.x),b=smoothstep(.32,.36,f.y),t=max(1.-smoothstep(.0,.03,abs(f.x-.18)),1.-smoothstep(.0,.03,abs(f.y-.18)));return mix(mix(c,deep,far*.45*(a+b)),pale,far*.5*t);}
 if(kind<3.5){float g=.034+.02*seed;vec2 r=q/g,i=floor(r),h=fract(sin(vec2(dot(i,vec2(12.9,78.2)),dot(i,vec2(39.3,11.1))))*43758.5),f=fract(r)-.3-.4*h;float a=atan(f.y,f.x),d=length(f)-.15-.035*cos(5.*a+h.x*6.);return mix(mix(c,pale,far*.8*(1.-smoothstep(-.02,.04,d))),deep,far*.6*(1.-smoothstep(.03,.07,length(f))));}
 if(kind>5.5){float g=.085;return mix(c,pale,far*.8*step(.5,fract(q.y/g)));}
 return c;}
`+sh.fragmentShader.replace('#include <map_fragment>',`vec3 lie=texture2D(pDir,vTile.xy).rgb;vec4 k=texture2D(pInk,vTile.zw);vec3 q=vRest,c=vTint;float rough=.88,cover=k.a*2.-1.;int tint=vPart.x,limb=vPart.y&7,gear=vPart.y>>4&63;float s=(vPart.y&8)!=0?-1.:1.,seed=vLook.y,mode=floor(vLook.x/256.),top=mod(mode,8.),wrap=mod(floor(mode/8.),8.),neck=floor(mode/64.);
   if(tint==0){c=mix(k.rgb,vTint*k.rgb*2.,cover);rough=.58;}
   else if(tint==3){if(cover<.5)discard;c*=k.rgb*2.;rough=.48;}
   else if(tint==1){
    float turn=atan(q.x,q.z+.01);vec2 on=limb==2?vec2(atan(q.z,abs(q.x)-.172-.177*(1.368-q.y))*.057,q.y):vec2(turn*.16,q.y);c=print(c,top,on,seed);
    bool trunk=gear==1||gear==2;
    if(trunk&&neck<.5&&q.z>0.){float e=q.x-.012;c*=1.-.4*line(e,.0007)*step(.9,q.y+1.);c*=1.-.25*line(q.x+.016,.0006);float y=fract((q.y-.02)/.088)-.5;vec2 d=vec2(q.x+.002,y*.088);c=mix(c,vec3(.55)*(.4+c),1.-smoothstep(.0045,.0052,length(d)));
     if(gear==1){vec2 o=abs(vec2(q.x-.088,q.y-1.245))-vec2(.048,.058);float b=max(o.x,o.y);c*=1.-.3*line(b,.0008)-.2*line(o.y+.012,.0006)*step(o.x,0.);}}
    // Necklines: round for T-shirts, deeper for women's tops.
    if((gear==3||gear==4||trunk)&&neck>.5&&q.z>-.01){float deep=neck<1.5?.022:neck<2.5?.052:.062,wide=neck<1.5?.068:.07;float e=length(vec2(q.x/wide,min(0.,q.y-1.472)/deep))-1.;if(e<0.)discard;c*=1.-.35*line(e-.14,.012);}
    if(gear==5&&neck>.5||gear==7)c*=1.-.3*line(q.y-(gear==7?1.258:1.17),.0008);
    if(gear==1||gear==3)c*=1.-.3*line(q.y-.84-.05*step(2.5,float(gear)),.0008);
    if(gear==26)c*=1.07*mix(.6,1.,smoothstep(1.436,1.45,q.y+.018*smoothstep(.03,-.02,q.z)));else if(trunk&&neck<.5)c*=mix(.66,1.,smoothstep(1.462,1.432,q.y+.02*smoothstep(.0,.05,abs(q.x)-.03)));
   }
   else if(tint==2){
    float turn=atan(q.x,q.z+.01);vec2 on=vec2(turn*.19,q.y);if(gear==13)on=vec2(q.x,q.y);if(gear>10)c=print(c,wrap,on,seed);
    if(wrap>4.5&&wrap<5.5){float e=gear==12?q.y-.045:0.,band=gear==12?1.-smoothstep(.055,.06,q.y):max(step(vTile.x,0.),0.);if(gear==13){float u=fract(vTile.x*8.);band=smoothstep(.115,.118,vTile.x)+1.-smoothstep(.0078,.0085,vTile.x);}vec3 gold=mix(vec3(.5,.33,.09),vec3(.75,.68,.5),step(.6,seed));float f=.7+.3*step(.5,fract(q.y*90.))*step(.5,fract(turn*26.));c=mix(c,gold*f,clamp(band,0.,1.)*.85);}
    if(gear==8){float a=abs(abs(q.x)-.1);c*=1.-.25*line(q.y-.055,.0008);if(vOther.b>vOther.r*1.5){float fade=smoothstep(.35,.0,a*6.)*step(0.,q.z);c=mix(c,c*1.5+.01,fade*.5*smoothstep(.45,.75,q.y));}}
   }
   else if(tint==4){if(q.y<.016)c=vTint.r>.3?vec3(.6):seed<.45?vec3(.02):vec3(.05);else{float d=q.z-.055;c*=1.-.55*line(fract(d*55.)-.5,.12)*step(abs(d),.036)*step(.045,q.y)*step(abs(abs(q.x)-.101),.014);rough=.42;}}
   else if(tint==6){if(gear==28){rough=.45;if(q.z>.1&&abs(q.x)<.022)c=mix(vec3(.5,.48,.42),c,step(abs(q.x),.014)*step(abs(q.y-1.032),.011));}else if(gear==30)rough=.25;}
   else if(tint==8){float n=texture2D(pWear,q.zx*.7+q.y*.6).g;c*=.7+.6*n;rough=.95;}
   if(tint>0&&tint<3||tint==5){float weave=texture2D(pWear,(limb==2?q.zy:q.xy)*2.3).g;c=mix(vec3(dot(c,vec3(.25,.65,.1))),c,.8)*(.86+.26*weave);}
   if(tint==5&&gear==22&&!gl_FrontFacing)c*=.5;
   c*=mix(1.,lie.b,.78);
   // Little light reaches the inside of the legs, the armpits and the neck under the chin.
   if(limb==1)c*=q.y>.56?mix(.22,1.,smoothstep(.006,.05,s*q.x+.03*smoothstep(.75,1.,q.y))):mix(.6,1.,smoothstep(.02,.08,s*q.x));if(tint==0&&limb==3)c*=mix(.72,1.,smoothstep(.0,.05,abs(q.y-1.478)+max(0.,.02-q.z)));
   diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')
   .replace('#include <normal_fragment_maps>',`{vec3 p0=dFdx(-vViewPosition),p1=dFdy(-vViewPosition);vec2 t0=dFdx(vTile.xy),t1=dFdy(vTile.xy);vec3 a=cross(p1,normal),b=cross(normal,p0);vec2 d=lie.rg*2.-1.;
   vec3 X=a*t0.x+b*t1.x,Y=a*t0.y+b*t1.y;float lx=dot(X,X),ly=dot(Y,Y);if(lx>0.&&ly>0.&&vTile.x<.99)normal=normalize(normal*sqrt(max(.05,1.-dot(d,d)))+X*(d.x*inversesqrt(lx))+Y*(d.y*inversesqrt(ly)));}`)
 }
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 depth.onBeforeCompile=sh=>{sh.vertexShader=shared+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,bent=vec3(0.,1.,0.);pose(transformed,bent);transformed/=1.6;')} // shadow people are kept 1.6 times larger, so that look.js clears the shadow of a raised umbrella too
 const sight=new T.Frustum(),clip=new T.Matrix4(),ball=new T.Sphere(new T.Vector3(),1.3)
 const NAMES=['bonesA','bonesB','bonesC','look','tones'],ROW=36
 const group=(detail,who,shade)=>{
  // Every group shares the points of its level. All that changes from frame to frame sits in one list, so each group sends one small update.
  const form=forms[detail][who],g=new T.BufferGeometry(),list=new T.InstancedInterleavedBuffer(new Float32Array(LIMIT*ROW),ROW);list.setUsage(T.DynamicDrawUsage);for(const name in form.attributes)g.setAttribute(name,form.attributes[name]);g.setIndex(form.index)
  g.setAttribute('instanceMatrix',new T.InterleavedBufferAttribute(list,16,0));NAMES.forEach((name,i)=>g.setAttribute(name,new T.InterleavedBufferAttribute(list,4,16+i*4)))
  const crowd=new T.InstancedMesh(g,material,LIMIT);crowd.customDepthMaterial=depth;crowd.frustumCulled=false;crowd.castShadow=!!shade;crowd.name=(shade?'people shadow ':'people ')+['far','middle','near'][detail];crowd.receiveShadow=!shade;if(shade)crowd.layers.set(1);crowd.count=0;return {crowd,list}
 }
 const both=(detail,shade)=>[group(detail,0,shade),group(detail,1,shade)],groups=[both(0),both(1),both(2)],shades=[both(0,true),both(1,true)],all=[...groups,...shades].flat(),at=new T.Object3D()
 const pair=(a,b)=>clampTurn(a)*4096+clampTurn(b),clampTurn=a=>min(4095,max(0,round((a+PI)*4096/(2*PI))))
 // Not drawn: everybody in sight, for the picture tool, which looks for people in the third place.
 const sighted=new T.InstancedMesh(new T.BufferGeometry(),material,LIMIT);sighted.visible=false;sighted.frustumCulled=false;sighted.count=0
 // The people made from Rocketbox take over as soon as they are loaded.
 const crowd=createCrowd({wear});let renderer=null;crowd.crowds[0].onBeforeRender=r=>{if(!renderer)crowd.early(renderer=r)} // main.js starts the loading earlier; this is for the case that it does not
 let eye;const studio={kind:null} // for looking at one kind of person: set from the console
 return {
  crowds:[groups[2][0],groups[2][1],{crowd:sighted},...groups[1],...groups[0],...shades.flat()].map(g=>g.crowd).concat(crowd.crowds),
  shades:shades.flat().map(g=>g.crowd).concat(crowd.shades),studio,crowd,early(r){renderer=r;crowd.early(r)},
  begin(cam){crowd.tend(renderer);crowd.begin();sighted.count=0;for(const g of all)g.crowd.count=0;eye=cam;cam.updateMatrixWorld();sight.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))},
  // p comes from people-places.js: where somebody is, which way they face, what they do, how far they have walked.
  add(p){
   const far=hypot(p.x-eye.position.x,p.z-eye.position.z);ball.center.set(p.x,p.y+.9,p.z)
   if(crowd.ready){const seen=sight.intersectsSphere(ball),shaded=far<60;if(seen||shaded){crowd.add(p,far,seen,shaded,studio.kind);if(seen&&sighted.count<LIMIT)sighted.setMatrixAt(sighted.count++,crowd.at.matrix)}return}
   if(!p.look||p.look.asked!==studio.kind){p.look=dress(p.key,studio.kind??p.kind);p.look.asked=studio.kind}
   const seen=sight.intersectsSphere(ball),shaded=far<60;if(!seen&&!shaded)return
   const a=pose(p,p.look);const who=p.look.man?0:1;if(seen){put(groups[far<NEAR?2:far<MIDDLE?1:0][who],p,a);if(sighted.count<LIMIT)sighted.setMatrixAt(sighted.count++,at.matrix)}if(shaded)put(shades[far<11?1:0][who],p,a)
  },
  end(){crowd.end();for(const {crowd,list} of all)if(crowd.visible=crowd.count>0)send(list,crowd.count)}
 }
 function put({crowd,list:{array:v}},p,a){
  const n=crowd.count;if(n>=LIMIT)return;const q=p.look,i=n*ROW+16
  at.position.set(p.x+a.slide*q.tall*cos(p.a),p.y+a.drop*q.tall,p.z-a.slide*q.tall*sin(p.a));at.rotation.set(0,p.a,0);at.scale.setScalar(q.tall*(crowd.castShadow?1.6:1));at.updateMatrix();crowd.setMatrixAt(n,at.matrix);at.matrix.toArray(v,n*ROW) // look.js reads the first to find moving shadows
  v[i]=pair(a.hl,a.kl);v[i+1]=pair(a.hr,a.kr);v[i+2]=pair(a.fl-a.hl-a.kl,a.fr-a.hr-a.kr);v[i+3]=pair(a.turn,a.nod)
  v[i+4]=pair(a.al,a.ol);v[i+5]=pair(a.el,a.il);v[i+6]=pair(a.ar,a.or);v[i+7]=pair(a.er,a.ir)
  v[i+8]=pair(a.lean,a.tilt);v[i+9]=pair(a.twist,a.waist);v[i+10]=pair(q.build,q.narrow);v[i+11]=q.low
  v[i+12]=q.face+16*round(q.grey*15)+256*(q.cloth+8*q.cloth2+64*q.neck);v[i+13]=q.seed;v[i+14]=q.head;v[i+15]=q.high|a.more;v.set(q.tones,i+16);crowd.count=n+1
 }
}
const NOT_MEN=['topWoman','kameez','sleeveWoman','saree','pallu','skirt','hairTied','bun','plait','twoPlaits','hijab','umbrella','hairLong'].map(n=>WEARS[n]),NOT_WOMEN=['shirtMan','shirtTucked','sleeveShort','shorts','hairShort','cap','belt'].map(n=>WEARS[n])
function unpack(raw){
 const size=new Uint32Array(raw,0,1)[0],info=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,size)));let at=4+size
 const take=(Type,n)=>{const a=new Type(raw.slice(at,at+n*Type.BYTES_PER_ELEMENT));at+=a.byteLength;return a},scale=(a,k)=>Float32Array.from(a,v=>v*k)
 return info.levels.map(({v,i})=>{
  const g=new T.BufferGeometry(),set=(name,a,n)=>g.setAttribute(name,new T.BufferAttribute(a,n))
  set('position',scale(take(Int16Array,v*3),1/16000),3);set('normal',scale(take(Int16Array,v*3),1/32000),3);set('tile',scale(take(Uint16Array,v*4),1/65535),4);set('joint',scale(take(Uint16Array,v*4),1),4);const list=take(Uint16Array,i),joint=g.attributes.joint.array
  // Men and women share the points but each have their own list of parts, so that fewer unused ones are worked out.
  return [NOT_MEN,NOT_WOMEN].map(not=>{const own=[];for(let k=0;k<i;k+=3)if(!not.includes(joint[list[k]*4]>>4&63))own.push(list[k],list[k+1],list[k+2]);const h=new T.BufferGeometry();h.attributes={...g.attributes};h.setIndex(new T.BufferAttribute(Uint16Array.from(own),1));return h})
 })
}
