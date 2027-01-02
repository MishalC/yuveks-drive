// Shapes of the other vehicles: what vehicle-data.js makes, more local kinds, and thinner copies for the distance.
import {SHAPES,shape as made,wheelOf as wheel,BUS,TUK,BIKE,HATCH,LORRY,STOOD} from './vehicle-data.js'
import {BODY_SPECS} from '../ny/car-models.js'
import {GLOW} from '../ny/modelling.js'
export {BUS,TUK,BIKE,HATCH,LORRY,STOOD}
export const KEI=10,MICRO=11,KINDS=12 // the tall little hatchback and the small flat-fronted van that fill Colombo's streets
const {abs,hypot,floor}=Math

// A tall five-door box on small wheels with a short bonnet.
BODY_SPECS.kei={...BODY_SPECS.hatch,name:'kei',skin:'kei',wheel:{rim:.175,width:.15,cap:true},zFront:1.7,zRear:-1.68,wheelRadius:.275,wheelZ:1.21,wheelX:.655,archGap:.03,driverX:.33,
 halfWidth:[[1.7,.69],[1.21,.728],[0,.736],[-1.21,.732],[-1.68,.71]],sill:[[1.7,.26],[.9,.21],[-.9,.21],[-1.68,.28]],shoulder:[[1.7,.62],[1.2,.72],[0,.77],[-1.2,.8],[-1.68,.8]],
 edge:[[1.6,.84],[1.35,.92],[1.05,.97],[.6,.985],[-.5,1],[-1.2,1.02],[-1.6,1.03],[-1.66,1.02]],crown:[[1.6,.03],[1.2,.026],[1.02,.004],[-1.68,.004]],tumble:[[1.7,.07],[1,.05],[-1,.05],[-1.68,.06]],
 noseRake:{length:.45,y:[[.26,.05],[.4,0],[.62,0],[.74,.02],[.86,.07]],plan:.07},tailRake:{length:.3,y:[[.28,.05],[.42,0],[.6,0],[.7,.01],[1,.008],[1.1,.015]],plan:.035},
 cabin:{cowl:1.1,roofFront:.52,roofRear:-1.5,deck:-1.62,roofY:[[.52,1.6],[-.2,1.655],[-1,1.65],[-1.5,1.62]],rail:[.625,.615],inset:.02,bulge:.01,roofEdge:.05,roofCrown:.022,pillars:[-.18,-1.02],glassEnd:-1.42},
 doors:[.98,-.18,-1.02],handles:[-.04,-.88],
 front:{lamp:{inner:[.36,.66,.79],outer:[.84,.68,.82],round:.03,drl:'none',projectors:[.45]},hood:.83,grille:{outline:[[0,.66],[.3,.66],[.33,.77],[0,.77]],round:.02,mesh:'bars',frame:.012},intake:{outline:[[0,.34],[.34,.34],[.38,.46],[0,.46]],round:.04},fogs:[.55,.38,.04,.028],lip:.29},
 rear:{...BODY_SPECS.hatch.rear,lamp:{inner:[.58,.66,1.0],outer:[.86,.66,1.01],round:.022,turn:'amber'},strip:[.2,.88],emblem:.96},plates:[.43,.76],interior:{seats:[.14,-.8]},privacyGlass:true}
// A high box with the driver over the front axle, sliding doors and an upright tail.
BODY_SPECS.micro={...BODY_SPECS.kei,name:'micro',skin:'micro',seatY:.72,wheel:{rim:.165,width:.145,steel:true},zFront:1.7,zRear:-1.72,wheelRadius:.27,wheelZ:1.16,wheelX:.655,
 halfWidth:[[1.7,.69],[1.2,.73],[0,.738],[-1.2,.738],[-1.72,.725]],sill:[[1.7,.29],[.9,.27],[-.9,.27],[-1.72,.32]],shoulder:[[1.7,.7],[1.2,.8],[0,.82],[-1.2,.83],[-1.72,.83]],
 edge:[[1.66,.92],[1.5,1.0],[1.3,1.04],[.6,1.06],[-.5,1.07],[-1.6,1.07],[-1.7,1.06]],crown:[[1.66,.02],[1.45,.016],[1.3,.004],[-1.72,.004]],tumble:[[1.7,.05],[1,.03],[-1.72,.03]],
 noseRake:{length:.4,y:[[.28,.04],[.42,0],[.75,0],[.9,.02],[1,.05]],plan:.075},tailRake:{length:.25,y:[[.3,.03],[.44,0],[1.1,0],[1.2,.01],[1.8,.03]],plan:.025},
 cabin:{cowl:1.4,roofFront:.86,roofRear:-1.62,deck:-1.69,roofY:[[.86,1.76],[.3,1.835],[-.8,1.845],[-1.62,1.815]],rail:[.655,.65],inset:.012,bulge:.008,roofEdge:.05,roofCrown:.02,pillars:[.28,-.74],glassEnd:-1.52},
 doors:[1.22,.28,-.74],handles:[.42,.12],
 front:{lamp:{inner:[.4,.7,.86],outer:[.86,.71,.87],round:.035,drl:'none',projectors:[.45]},hood:.9,grille:{outline:[[0,.72],[.34,.72],[.35,.8],[0,.8]],round:.02,mesh:'bars',frame:.01},intake:{outline:[[0,.38],[.4,.38],[.42,.48],[0,.48]],round:.03},fogs:[.58,.43,.04,.028],lip:.33},
 rear:{...BODY_SPECS.hatch.rear,lamp:{inner:[.62,.62,.92],outer:[.88,.62,.93],round:.02,turn:'amber'},shelf:[.53,.045],lid:[.56,.6],strip:[.2,.9],emblem:.98,spoiler:undefined,brakeLight:undefined},plates:[.47,.72],interior:{seats:[.52,-.5]},privacyGlass:true}
SHAPES[KEI]='kei';SHAPES[MICRO]='micro'
export const wheelOf=wheel

// The three-wheelers on the road have one round lamp in the middle of the nose, not the pair the player's has: one lamp moves there, the other goes.
function oneLamp(a){
 const {position:p,tint:t,finish:f,index}=a,N=p.length/3,part=new Int8Array(N)
 for(let i=0;i<N;i++){
  const x=abs(p[i*3]),y=p[i*3+1],z=p[i*3+2];if(z<.6||y<.68||y>.9||x<.16||x>.38)continue
  const r=hypot(x-.27,y-.79),chrome=f[i*4+1]>200,glass=f[i*4+2]===17;if(r<.0935&&(chrome||glass||t[i*4+3]>200&&r>.0855&&r<.0905))part[i]=p[i*3]>0?1:2
 }
 const ring=[];for(let i=0;i<N;i++)if(part[i]===1)ring.push(p[i*3+2])
 const back=ring.reduce((m,z)=>Math.min(m,z),9);for(let i=0;i<N;i++)if(part[i]===1){p[i*3]-=.27;p[i*3+1]=(p[i*3+1]-.79)*1.12+.675;p[i*3+2]+=1.0-back}
 const kept=[];for(let k=0;k<index.length;k+=3)if(part[index[k]]!==2&&part[index[k+1]]!==2&&part[index[k+2]]!==2)kept.push(index[k],index[k+1],index[k+2])
 a.index=new index.constructor(kept);return a
}
// The gaps round a door are torn where they run up the windscreen post, so above the waist they take the colour of the body.
function whole(a,i){
 const s=BODY_SPECS[SHAPES[i]],waist=s.edge.reduce((m,[,y])=>Math.max(m,y),0)+.015,{position:p,tint:t,finish:f}=a
 for(let k=0;k<f.length;k+=4)if(f[k+2]===SEAM&&p[k/4*3+1]>waist){t.fill(255,k,k+4);f[k]=26;f[k+1]=1;f[k+2]=0}
 return a
}
const SEAM=Math.round(GLOW.SEAM/15*255)
const local=(i,level,part)=>{const a=made(i,level,part);return part==='glass'?a:i===TUK?oneLamp(a):BODY_SPECS[SHAPES[i]]&&i!==BUS?whole(a,i):a}

// The same shape with fewer corners: those closer together than `size` become one, unless they face apart or are another material.
// Number plates and boards keep theirs, because a picture lies on them.
export function thin(a,size){
 const {position:p,normal:n,tint:t,finish:f,uv,axle:w,index}=a,N=p.length/3,cells=new Map(),to=new Int32Array(N),all=[]
 for(let i=0;i<N;i++){
  const x=p[i*3],y=p[i*3+1],z=p[i*3+2],nx=n[i*4],ny=n[i*4+1],nz=n[i*4+2];let own=null
  if(!(uv[i*2]||uv[i*2+1])){
   const key=(floor(x/size+.5)+512)*1048576+(floor(y/size+.5)+512)*1024+floor(z/size+.5)+512,list=cells.get(key)
   if(list){for(const c of list)if(c.w===w[i]&&c.a===t[i*4+3]&&c.g===f[i*4+2]&&abs(c.r-t[i*4])+abs(c.s-t[i*4+1])+abs(c.b-t[i*4+2])<60&&c.nx*nx+c.ny*ny+c.nz*nz>.45*32767*32767){own=c;break}}
   if(!own){own={i:all.length,n:0,x:0,y:0,z:0,X:0,Y:0,Z:0,nx,ny,nz,w:w[i],a:t[i*4+3],r:t[i*4],s:t[i*4+1],b:t[i*4+2],g:f[i*4+2],f0:f[i*4],f1:f[i*4+1],f3:f[i*4+3],u:0,v:0};all.push(own);list?list.push(own):cells.set(key,[own])}
  }else{own={i:all.length,n:0,x:0,y:0,z:0,X:0,Y:0,Z:0,nx,ny,nz,w:w[i],a:t[i*4+3],r:t[i*4],s:t[i*4+1],b:t[i*4+2],g:f[i*4+2],f0:f[i*4],f1:f[i*4+1],f3:f[i*4+3],u:uv[i*2],v:uv[i*2+1]};all.push(own)}
  own.n++;own.x+=x;own.y+=y;own.z+=z;own.X+=nx;own.Y+=ny;own.Z+=nz;to[i]=own.i
 }
 const M=all.length,out={position:new Float32Array(M*3),normal:new Int16Array(M*4),tint:new Uint8Array(M*4),finish:new Uint8Array(M*4),uv:new Uint16Array(M*2),axle:new Float32Array(M)},list=[],seen=new Set()
 for(const c of all){const i=c.i,l=hypot(c.X,c.Y,c.Z)||1;out.position.set([c.x/c.n,c.y/c.n,c.z/c.n],i*3);out.normal.set([c.X/l*32767,c.Y/l*32767,c.Z/l*32767,0],i*4);out.tint.set([c.r,c.s,c.b,c.a],i*4);out.finish.set([c.f0,c.f1,c.g,c.f3],i*4);out.uv.set([c.u,c.v],i*2);out.axle[i]=c.w}
 for(let k=0;k<index.length;k+=3){const i=to[index[k]],j=to[index[k+1]],q=to[index[k+2]];if(i===j||j===q||i===q)continue
  const lo=Math.min(i,j,q),hi=Math.max(i,j,q),key=lo*M*M+(i+j+q-lo-hi)*M+hi;if(seen.has(key))continue;seen.add(key);list.push(i,j,q)}
 out.index=new (M>65535?Uint32Array:Uint16Array)(list);return out
}
// Levels: 1 close, with clear glass, 2 beside the player, 3 down the street, 4 far away.
export const shape=(i,level,part)=>level<3?local(i,level,part):level===3?thin(local(i,2),.065):i===TUK||i===BIKE||i===STOOD?thin(local(i,2),.16):made(i,3)

// The models made in Blender by traffic-models.py, in one packed file: numbers are stored as steps from the one before, high and
// low bytes apart. Gives [kind, level, arrays, wheels] for each; a kind that is not in the file keeps the shape made above.
const MODELS={saloon:0,suv:1,minivan:2,van:3,bus:BUS,tuk:TUK,bike:BIKE,hatch:HATCH,lorry:LORRY,stood:STOOD,kei:KEI,micro:MICRO}
export async function models(url){
 const r=await fetch(url);if(!r.ok)throw Error(r.status)
 const file=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),size=new DataView(file).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size))),all=new Uint8Array(file,4+size),out=[]
 for(const [name,{wheel,parts}] of Object.entries(head))for(const [level,[from,n,m]] of Object.entries(parts)){
  let at=from
  // One row of `k` numbers, `wide` ones in two bytes.
  const row=(k,wide)=>{const v=new Int32Array(k),top=wide?65535:255;let s=0;for(let i=0;i<k;i++)v[i]=s=s+(wide?all[at+i]|all[at+each*k+i]<<8:all[at+i])&top;at+=k;return v};let each=0
  const rows=(c,wide)=>{const list=[];each=c;const start=at;for(let e=0;e<c;e++)list.push(row(n,wide));at=start+n*c*(wide?2:1);return list}
  const p=rows(3,true),q=rows(3),t=rows(4),f=rows(4),u=rows(2,true),w=rows(1);each=1;const index=Uint16Array.from(row(m,true)),signed=(v,top)=>v>top?v-2*top-2:v
  const a={position:new Float32Array(n*3),normal:new Int16Array(n*4),tint:new Uint8Array(n*4),finish:new Uint8Array(n*4),uv:new Uint16Array(n*2),axle:new Float32Array(n),index}
  for(let i=0;i<n;i++){for(let e=0;e<3;e++){a.position[i*3+e]=signed(p[e][i],32767)/5000;a.normal[i*4+e]=signed(q[e][i],127)*273}for(let e=0;e<4;e++){a.tint[i*4+e]=t[e][i];a.finish[i*4+e]=f[e][i]}a.uv[i*2]=u[0][i];a.uv[i*2+1]=u[1][i];a.axle[i]=signed(w[0][i],127)}
  out.push([MODELS[name],+level,a,wheel])
 }
 return out
}
