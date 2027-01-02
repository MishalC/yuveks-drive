// The market of Pettah: rows of stalls with their goods, railings, and the boards and cloth on the shop fronts behind them.
// market-rules.js decides where things stand and market-parts.js draws them. Each map cell gets one mesh for its shop fronts, one for its
// stalls, and one for every forty metres or so of small goods, which are left out from far away. They hang under the cell and go with it.
import * as T from 'three'
import {layStalls,inMarket,MARKET,APRON} from './market-rules.js'
import * as parts from './market-parts.js'
import {GROUND,WALL} from './pen.js'
const {hypot,sin,cos,abs,min,max,floor,round,atan2}=Math

// A steady run of numbers from 0 to 1 that starts from one whole number.
const roll=seed=>{let h=Math.imul(seed|0,2654435761)>>>0||1;return ()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h/4294967296}}
const SLAB=['#8d8579','#7c766c','#9a8f7e','#6f6a62','#8a6a58'].map(h=>parts.ink(h)),NEAR=62,SHADE=22

// The sheet of pictures is started while the player is still in the garage. It rests once the drive loads, unless Pettah is near.
if(typeof window!=='undefined'&&!/[?&]look=old\b/.test(location.search))parts.warm()

export function createMarket({s,surf}){
 let material=null,shelves=null,unseen=[],first=true;const laid=new Map(),fronts=new Map(),stats={stalls:0,cells:0,longest:0,spent:0}

 // The ground between buildings in the market: worn asphalt, stained concrete, brick and trodden dirt, with puddle marks and litter.
 // Added behind the shared ground surface, so nothing changes outside the zone.
 const before=surf.land.onBeforeCompile,name=surf.land.customProgramCacheKey
 surf.land.onBeforeCompile=(sh,r)=>{
  before(sh,r);Object.assign(sh.uniforms,{pTar:{value:surf.photos.asphalt[0]},pBrick:{value:surf.photos.brick[0]}})
  sh.fragmentShader='uniform sampler2D pTar,pBrick;\n'+sh.fragmentShader.replace('float roughnessFactor=clamp(rough,.03,1.);',`
   {vec2 m=vW.xz,e=min(m-vec2(${MARKET.x0}.,${MARKET.z0}.),vec2(${MARKET.x1}.,${MARKET.z1}.)-m);float in_=smoothstep(0.,14.,min(e.x,e.y));if(in_>0.){
    vec3 c=diffuseColor.rgb;float green=1.-smoothstep(-.06,.06,(c.r-c.g)/max(c.r,.01));
    vec4 a=texture2D(pWear,m*.0131+.2),b=texture2D(pWear,m*.083);vec3 tar=texture2D(pTar,m/3.3).rgb;float g=dot(tar,vec3(.333));vec2 d=vec2(clamp(g*5.,0.,1.),b.r);float k=a.g+(b.g-.5)*.24,bare=in_*(1.-green*smoothstep(.56,.66,b.b*.6+d.x*.4));
    vec3 brick=texture2D(pBrick,m/2.1).rgb;
    vec3 road=vec3(.092,.087,.079)*(.45+.55*g/.09)*(.8+.5*b.b),slab=vec3(.142,.132,.114)*(.72+.5*b.g)*(.8+.2*g/.09),dirt=vec3(.128,.104,.077)*(.6+.8*d.x);
    vec2 j=abs(fract(m/vec2(2.9,3.4))-.5)*vec2(2.9,3.4),w=fwidth(m)+.012;slab*=1.-.55*max(1.-smoothstep(w.x*.5,w.x*1.5,1.45-j.x),1.-smoothstep(w.y*.5,w.y*1.5,1.7-j.y));
    vec3 h=mix(road,slab,smoothstep(.47,.52,k));h=mix(h,brick*vec3(.62,.55,.52)*(.6+.6*b.g),smoothstep(.6,.612,k));h=mix(h,dirt,smoothstep(.46,.74,b.g*.55+d.y*.3+a.b*.25)*.7);
    float wet=smoothstep(.57,.63,a.b*.55+b.b*.45),oil=smoothstep(.6,.72,d.x*.5+b.r*.5);h*=(1.-.24*wet)*(1.-.35*oil);
    vec2 q=m/.42,i=floor(q),f=fract(q)-.5;vec3 z=fract(sin(vec3(dot(i,vec2(12.9,78.2)),dot(i,vec2(39.3,11.1)),dot(i,vec2(73.1,52.2))))*43758.5);float fine=1.-smoothstep(.02,.1,fwidth(q.x)+fwidth(q.y));
    if(z.x<.07){vec2 o=f-(z.yz-.5)*.6;float t=z.y*6.3;o=vec2(o.x*cos(t)-o.y*sin(t),o.x*sin(t)+o.y*cos(t));h=mix(h,z.z<.5?vec3(.42,.4,.36):z.z<.7?vec3(.3,.08,.05):z.z<.85?vec3(.07,.13,.25):vec3(.3,.24,.1),fine*step(abs(o.x),.13+.1*z.z)*step(abs(o.y),.07+.06*z.y));}
    diffuseColor.rgb=mix(c,h,bare);rough=mix(rough,mix(.95,.62,wet*.7),bare);}}
   float roughnessFactor=clamp(rough,.03,1.);`)
 }
 surf.land.customProgramCacheKey=()=>name()+'-pettah'

 // The buildings hand over their picture of goods, which the sheet of the market reuses.
 function stock(goods){
  shelves=goods;parts.rest(true);material=parts.marketSurface(parts.picture,surf.wear)
  const warm=new T.Mesh(new T.PlaneGeometry(.01,.01),material);warm.geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3));warm.visible=false;warm.castShadow=warm.receiveShadow=true;s.add(warm) // so it is made ready behind the loading screen
 }
 function hang(root,X,Z,far,name){
  if(!parts.written())return null
  const o=new T.Mesh(parts.cut(),material);o.custom=true;o.name=name;o.castShadow=true;o.receiveShadow=true;o.position.set(X,0,Z);o.updateMatrix();o.matrixWorld.copy(o.matrix);o.matrixAutoUpdate=false
  if(!parts.ready()){o.visible=false;unseen.push(o)}
  const b=o.geometry.boundingSphere;o.userData.spot=[b.center.x+X,b.center.z+Z,b.radius,far];root.add(o);return o
 }

 // ---- Shop fronts
 const boardsOf=()=>Object.assign([],{used:[],at:[0,0]})
 const open=c=>{let f=fronts.get(c.key);if(!f||f.cell!==c)fronts.set(c.key,f={cell:c,list:[],shown:boardsOf(),mesh:null});return f}
 function front(h,c){if(h.zone==='pettah'&&h.faces){if(first)parts.rest(false);for(const f of h.faces){
  const shops=f.ground===GROUND.shops&&f.L>1.8;if(!shops&&(f.hidden||f.L<5||h.H<8||h.H>24||h.kind!=='shop'&&h.kind!=='flats'||h.upper===WALL.none))continue
  const r=roll(h.q.id*31+round(f.ux*60)+round(f.uz*40)*3),F=parts.frame((f.A[0]+f.B[0])/2-c.X,(f.A[1]+f.B[1])/2-c.Z,atan2(f.nx,f.nz));if(!shops&&r()>.75)continue;parts.clear()
  if(!shops){parts.mural(F,f.L,h.H,r);open(c).list.push(parts.take());continue}
  open(c).shown.at=[(f.A[0]+f.B[0])/2,(f.A[1]+f.B[1])/2];parts.shopfront(F,f.L,{G:h.G,H:h.H,shops:max(1,floor(f.L/4.6+.5)),floors:h.floors,step:h.F,main:f.road>=9,lower:f.road<6||f.gap<1.8,roof:h.roof==='flat'||h.floors<2,rails:f.up===WALL.balcony||f.up===WALL.loggia||f.up===WALL.corridor},r,open(c).shown);open(c).list.push(parts.take())
 }}}
 function finish(c){
  const w=fronts.get(c.key);if(!w||w.cell!==c)return
  if(w.mesh){c.root.remove(w.mesh);w.mesh.geometry.dispose();w.mesh=null}
  parts.clear();parts.join(w.list);w.list=[];w.mesh=hang(c.root,c.X,c.Z,0,'market fronts')
 }

 // ---- Stalls
 const around=(cells,i,j)=>{const l=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=cells.get(i+a+':'+(j+b));if(!c)return null;l.push(c)}return l}
 let all=null
 // Where the stalls of a cell stand, worked out in one go if somebody asks before its turn has come.
 function plan(i,j){
  const k=i+':'+j,c=all?.get(k);if(!c)return null
  let h=laid.get(k);if(h&&h.cell===c)return h
  if((i+1)*160<MARKET.x0||i*160>MARKET.x1||(j+1)*160<MARKET.z0||j*160>MARKET.z1)return null
  const l=around(all,i,j);if(!l)return null
  h={cell:c,steps:layStalls(i,j,l),list:null,jobs:null,near:[]};laid.set(k,h);return h
 }
 const settle=h=>{while(!h.list){const q=h.steps.next();if(q.done)h.list=q.value}return h.list}
 function covers(x,z,pad=0){
  if(!inMarket(x,z))return false
  for(let i=floor((x-4)/160);i<=floor((x+4)/160);i++)for(let j=floor((z-4)/160);j<=floor((z+4)/160);j++){
   const h=plan(i,j);if(!h)continue
   for(const q of settle(h)){if(q.kind==='rail')continue;const dx=x-q.x,dz=z-q.z;if(abs(dx)+abs(dz)>9)continue;const c=cos(q.turn),s=sin(q.turn),u=c*dx-s*dz,v=s*dx+c*dz;if(abs(u)<q.w/2+pad&&v<APRON+pad&&v>-q.deep-pad)return true}
  }
  return false
 }
 function ground(F,q,r){const t=SLAB[floor(r()*5)];F.box(0,-.13,(.72-q.deep)/2,q.w+.24,.16,q.deep+.72,parts.PIC.plain,t)}
 // The jobs of one cell, each about a millisecond: the stalls themselves, then their goods a stretch at a time.
 function prepare(h,x,z){
  const {cell:{i,j,root}}=h,X=i*160,Z=j*160,list=h.list,frames=q=>parts.frame(q.x-X,q.z-Z,q.turn,q.kind==='rail'?.15:.03),made=new Map(),jobs=[]
  const some=[],shown=boardsOf();for(let from=0;from<list.length;from+=12)jobs.push(()=>{
   parts.clear();for(const q of list.slice(from,from+12)){const F=frames(q),r=roll(q.key);shown.at=[q.x,q.z];if(q.kind==='rail'){parts.railing(F,q.w,false);continue}ground(parts.frame(q.x-X,q.z-Z,q.turn),q,r);if(q.kind==='stall'){const m=parts.stall(F,q.w,q.deep,r);made.set(q,m);parts.hoarding(F,q.w,m.H,r,q.under,shown)}else if(r()<.8)parts.umbrella(F,(r()-.5)*(q.w-1.4),-min(.45+r()*.5,q.deep-.25),r)}
   some.push(parts.take())
  })
  jobs.push(()=>{parts.clear();parts.join(some);hang(root,X,Z,0,'market stalls');stats.stalls+=list.length})
  const sets=new Map();for(const q of list){const c=floor(q.x/42)+','+floor(q.z/42),l=sets.get(c);l?l.push(q):sets.set(c,[q])}
  const gap=l=>{let d=1e9;for(const q of l)d=min(d,hypot(q.x-x,q.z-z));return d}
  for(const [l,d] of [...sets.values()].map(l=>[l,gap(l)]).sort((a,b)=>a[1]-b[1])){const bits=[];for(let from=0;from<l.length;from+=5){const job=()=>{
   parts.clear()
   for(const q of l.slice(from,from+5)){
    const F=frames(q),r=roll(q.key^0x2f6e2b1),a=q.w/2;if(q.kind==='rail'){parts.railing(F,q.w,true);continue}
    if(q.kind==='stall'){
     parts.trim(F,q.w,made.get(q),r)
     for(let u=-a+.1;u<a-.45;){const k=r(),w=min(.5+r()*.9,a-u-.05);if(k<.34)parts.heap(F,u+w/2,.3,w,.44,r);else if(k<.5)parts.tray(F,u+w/2,.3,w,.46,r);else if(k<.66){parts.boxes(F,u+.25,.3,r);u-=w-.5}else if(k<.73){parts.sacks(F,u+.3,.28,r)}else if(k<.78){parts.drum(F,u+.3,.28,r);u-=w-.6}else if(k<.81)parts.cart(F,u+.45,.25,r,true);u+=w+.08+r()*.3}
    }else{
     for(let u=-a+.1;u<a-.5;){const k=r(),w=min(.9+r()*1,a-u-.05),d=min(.6+r()*.5,q.deep-.1);if(k<.42)parts.tray(F,u+w/2,-.1,w,d,r);else if(k<.74)parts.heap(F,u+w/2,-.05,w,min(d+.2,q.deep),r);else if(k<.86)parts.boxes(F,u+.3,.1,r);else if(k<.92)parts.drum(F,u+.35,.05,r);else if(k<.97&&a-u>1.9){parts.cart(F,u+.9,-.1,r,false);u+=.8}u+=w+.1+r()*.25}
     if(q.deep>1.5&&r()<.5)parts.boxes(F,(r()-.5)*q.w*.7,-1.1,r);if(q.deep>1.5&&r()<.3)parts.sacks(F,(r()-.5)*q.w*.5,-1.2,r)
    }
   }
   bits.push(parts.take());if(from+5<l.length)return
   parts.join(bits);const o=hang(root,X,Z,NEAR,'market goods');if(o)h.near.push(o)
  };job.later=d>32;jobs.push(job)}}
  return jobs
 }
 // Once a frame, before the street furniture, which keeps clear of the stalls.
 let calls=0
 function frame(cells,x,z){
  all=cells;for(const [k,h] of laid)if(cells.get(k)!==h.cell)laid.delete(k);for(const [k,f] of fronts)if(f.cell.root.parent===null&&f.mesh&&!cells.has(k))fronts.delete(k)
  for(const h of laid.values())for(const o of h.near){const [a,b,c]=o.userData.spot,d=hypot(a-x,b-z)-c;o.visible=d<NEAR;o.castShadow=d<SHADE}
  const away=max(MARKET.x0-x,x-MARKET.x1,MARKET.z0-z,z-MARKET.z1);if(away>400&&!unseen.length)return
  // The picture sheet comes first: all at once behind the loading screen of a start close by, otherwise one small job a frame.
  parts.rest(true);if(!parts.draw(()=>first&&away<60,shelves?.image))return
  for(const o of unseen)o.visible=true;unseen=[];if(away>400)return
  // Behind the loading screen the stalls close by are laid, with the goods nearest to the car. The rest follows within the first second.
  const from=performance.now(),until=calls<90?3:.5;calls++
  do{
   let best=null,far=1e9;for(const c of cells.values()){const h=plan(c.i,c.j);if(!h||h.jobs&&(!h.jobs.length||first&&h.jobs[0].later))continue;const d=hypot(max(0,c.i*160-x,x-c.i*160-160),max(0,c.j*160-z,z-c.j*160-160))+hypot(c.i*160+80-x,c.j*160+80-z)*.01;if(d<far){far=d;best=h}}
   if(!best||first&&far>60)break
   if(!best.list){let q;do{q=best.steps.next();if(q.done)best.list=q.value}while(!q.done&&(first||performance.now()-from<until))}
   else if(!best.jobs)best.jobs=prepare(best,x,z);else{best.jobs.shift()();if(!best.jobs.length)stats.cells++}
  }while(first||performance.now()-from<until)
  const ms=performance.now()-from;if(first)stats.spent=ms;else stats.longest=max(stats.longest,ms);first=false
 }
 // The railings within reach of a point, for photo/barriers.js.
 function railings(x,z,r){const out=[];if(inMarket(x,z))for(let i=floor((x-r)/160);i<=floor((x+r)/160);i++)for(let j=floor((z-r)/160);j<=floor((z+r)/160);j++){const h=laid.get(i+':'+j);if(h?.list)for(const q of h.list)if(q.kind==='rail'&&hypot(q.x-x,q.z-z)<r){const c=cos(q.turn)*q.w/2,s=sin(q.turn)*q.w/2;out.push({x:q.x-c,z:q.z+s,u:q.x+c,v:q.z-s,half:.04,y:0})}}return out}
 return {stock,front,finish,frame,covers,railings,stats,get plans(){return laid}}
}
