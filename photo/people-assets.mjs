// Builds the people for the photo look: docs/photo/people.bin, people.webp and people-n.jpg. usage: node photo/people-assets.mjs
// Everything here is made by code from measurements of an average adult. No photo, scan, model or likeness of anyone is used.
// Clothes are draped by a small cloth simulation over a simple body, then folds are stored as a surface direction picture.
// Needs Python with Pillow to pack the two pictures.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {createHash} from 'node:crypto';import {gzipSync,deflateSync} from 'node:zlib';import {spawnSync} from 'node:child_process'
const {sin,cos,abs,min,max,PI,pow,sign,exp,hypot,floor,round,sqrt,acos,atan2}=Math
const ROOT=path.join(import.meta.dirname,'..'),OUT=ROOT+'/docs/photo/',SIZE=1024
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,step=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},bell=(v,w)=>exp(-(v/w)*(v/w))
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
const scramble=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647-1e6|0)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
// Smooth noise from 0 to 1, and a sum of four sizes of it.
function noise(x,y=0,z=0){const X=floor(x),Y=floor(y),Z=floor(z),f=v=>v*v*(3-2*v),u=f(x-X),v=f(y-Y),w=f(z-Z),c=(i,j,k)=>scramble(X+i,Y+j,Z+k);return mix(mix(mix(c(0,0,0),c(1,0,0),u),mix(c(0,1,0),c(1,1,0),u),v),mix(mix(c(0,0,1),c(1,0,1),u),mix(c(0,1,1),c(1,1,1),u),v),w)}
const rough=(x,y=0,z=0)=>(noise(x,y,z)*8+noise(x*2.03+7,y*2.03,z*2.03)*4+noise(x*4.1,y*4.1+3,z*4.1)*2+noise(x*8.3,y*8.3,z*8.3+5))/15
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647

// ---------------------------------------------------------------- shapes as distance functions
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k)
const ball=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=hypot(x,y,z),g=hypot(x/r[0],y/r[1],z/r[2]);return g<1e-9?-min(...r):k*(k-1)/g}
const rod=(p,a,b,r,s=r)=>{const d=sub(b,a),t=clamp(dot(sub(p,a),d)/dot(d,d));return hypot(p[0]-a[0]-d[0]*t,p[1]-a[1]-d[1]*t,p[2]-a[2]-d[2]*t)-mix(r,s,t)}
const slope=(f,p,e=.0008)=>unit([f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])])
// Rows of [height, half width, half depth, centre z], joined smoothly.
const rows=list=>{const L=list[0][0]<list.at(-1)[0]?list:list.slice().reverse(),lo=L[0][0],hi=L.at(-1)[0],N=600,T=new Float64Array((N+2)*3),f=curve(L);for(let i=0;i<=N+1;i++)T.set(f(mix(lo,hi,min(1,i/N))),i*3)
 return y=>{const q=clamp((y-lo)/(hi-lo))*N,i=q|0,t=q-i,k=i*3;return [T[k]+(T[k+3]-T[k])*t,T[k+1]+(T[k+4]-T[k+1])*t,T[k+2]+(T[k+5]-T[k+2])*t]}}
const curve=L=>y=>{let j=1;while(j<L.length-1&&L[j][0]<y)j++;const a=L[max(0,j-2)],b=L[j-1],c=L[j],d=L[min(L.length-1,j+1)],t=clamp((y-b[0])/(c[0]-b[0]))
 return [1,2,3].map(k=>{const h=c[0]-b[0],m0=a===b?(c[k]-b[k])/h:(c[k]-a[k])/(c[0]-a[0]),m1=c===d?(c[k]-b[k])/h:(d[k]-b[k])/(d[0]-b[0]),q=t*t,r=q*t;return (2*r-3*q+1)*b[k]+(r-2*q+t)*h*m0+(3*q-2*r)*c[k]+(r-q)*h*m1})}
const MAN=rows([[.78,.168,.116,-.006],[.9,.172,.12,-.01],[.98,.158,.11,-.004],[1.06,.145,.101,.004],[1.15,.15,.104,.005],[1.25,.163,.112,.004],[1.33,.168,.105,-.003],[1.375,.168,.09,-.009],[1.402,.146,.076,-.013],[1.425,.108,.064,-.015],[1.45,.07,.058,-.014],[1.5,.056,.056,-.006],[1.56,.055,.056,.0]])
const WOMAN=rows([[.78,.172,.116,-.01],[.9,.176,.122,-.014],[.98,.158,.11,-.006],[1.07,.126,.09,.002],[1.15,.132,.092,.004],[1.25,.145,.1,.0],[1.33,.15,.094,-.006],[1.375,.152,.082,-.01],[1.402,.134,.07,-.013],[1.425,.098,.06,-.014],[1.45,.064,.052,-.012],[1.5,.05,.05,-.006],[1.56,.049,.05,.0]])
const trunk=(p,body)=>{const [a,b,c]=body(p[1]),k=pow(pow(abs(p[0])/a,2.25)+pow(abs(p[2]-c)/b,2.25),1/2.25);return (k-1)*b*.96}
const torso=(p,w)=>{let d=smax(max(trunk(p,w?WOMAN:MAN),p[1]-1.56),.8-p[1],.03);if(w)for(const s of [-1,1])d=smin(d,ball(p,[s*.066,1.243,.074],[.056,.056,.045]),.03);return d}
const HIP=[.088,.905,-.004],KNEE=[.092,.485,.004],ANKLE=[.094,.085,-.012],SHOULDER=[.172,1.368,-.008],ELBOW=[.222,1.085,-.01],WRIST=[.246,.845,.012]
const side=(p,s)=>[p[0]*s,p[1],p[2]]
const leg=(p,s)=>{p=side(p,s);return smin(smin(rod(p,[.088,.86,-.004],[.091,.52,.002],.083,.056),rod(p,[.091,.5,.002],[.093,.34,-.014],.05,.052),.04),rod(p,[.093,.34,-.014],ANKLE,.052,.035),.04)}
const arm=(p,s)=>{p=side(p,s);return smin(rod(p,SHOULDER,ELBOW,.05,.039),rod(p,ELBOW,WRIST,.04,.025),.02)}

// ---------------------------------------------------------------- cloth
// A sheet of U points round by V points down. first(u,v) is where it starts, loose(u,v) how much longer than that the cloth is.
// Draping takes a few minutes, so finished sheets are kept in the system's temporary folder until their recipe changes.
const KEEP=path.join(os.tmpdir(),'yuveks-drive-cloth');fs.mkdirSync(KEEP,{recursive:true})
// A shape stored as distances on an 8 mm grid, which is far quicker to ask than the shape itself.
function field(f){
 const c=.008,lo=[-.4,0,-.28],X=101,Y=200,Z=71,key=createHash('sha1').update('grid'+[0,1,2,3,4,5,6,7,8,9].map(i=>f([noise(i)*.3,.1+i*.14,noise(i+40)*.2-.1]).toFixed(5)).join()).digest('hex').slice(0,20),file=path.join(KEEP,key+'.grid');let G
 if(fs.existsSync(file)){const b=fs.readFileSync(file);G=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}else{G=new Float32Array(X*Y*Z);for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)G[i+X*(j+Y*k)]=f([lo[0]+i*c,lo[1]+j*c,lo[2]+k*c]);fs.writeFileSync(file,Buffer.from(G.buffer))}
 return (p,out)=>{let x=(p[0]-lo[0])/c,y=(p[1]-lo[1])/c,z=(p[2]-lo[2])/c;x=x<0?0:x>X-1.01?X-1.01:x;y=y<0?0:y>Y-1.01?Y-1.01:y;z=z<0?0:z>Z-1.01?Z-1.01:z
  const i=x|0,j=y|0,k=z|0,u=x-i,v=y-j,w=z-k,o=i+X*(j+Y*k),a=G[o],b=G[o+1],d=G[o+X],e=G[o+X+1],q=o+X*Y,A=G[q],B=G[q+1],D=G[q+X],E=G[q+X+1]
  const ab=a+(b-a)*u,de=d+(e-d)*u,AB=A+(B-A)*u,DE=D+(E-D)*u,f0=ab+(de-ab)*v,f1=AB+(DE-AB)*v
  if(out){const s=1-v,t=1-w,gx=((b-a)*s+(e-d)*v)*t+((B-A)*s+(E-D)*v)*w,gy=(de-ab)*t+(DE-AB)*w,gz=f1-f0,l=sqrt(gx*gx+gy*gy+gz*gz)||1;out[0]=gx/l;out[1]=gy/l;out[2]=gz/l}
  return f0+(f1-f0)*w}
}
function drape(o){
 const {U,V,first,wrap=true}=o,start=[];for(let j=0;j<=V;j+=3)for(let i=0;i<U;i+=3)start.push(...first(i/(wrap?U:U-1),j/V).map(v=>v.toFixed(5)),...(o.loose?.(i/U,j/V)||[]))
 const name=createHash('sha1').update(start.join()+[U,V,o.turns,o.bend,o.rough_,o.floor_,o.gravity,o.hit.length,o.hit.map(h=>h[1]+h[0]([.1,.6,.1]).toFixed(5)+h[0]([.19,1.3,.05]).toFixed(5)),String(settle)].join()).digest('hex').slice(0,20),file=path.join(KEEP,name+'.bin')
 if(fs.existsSync(file)){const b=fs.readFileSync(file);return {U,V,wrap,P:new Float64Array(new Float32Array(b.buffer,b.byteOffset,b.length/4))}}
 const made=settle(o);fs.writeFileSync(file,Buffer.from(new Float32Array(made.P).buffer));return made
}
function settle({U,V,first,loose=()=>[1,1],pin=()=>false,hit,turns=900,bend=.12,wrap=true,rough_=.004,floor_=-1,gravity=1}){
 const n=(V+1)*U,far=hit.map(()=>new Float32Array(n)),P=new Float64Array(n*3),Q=new Float64Array(n*3),W=new Float64Array(n),at=(i,j)=>(j*U+(wrap?(i+U)%U:i))*3,links=[]
 for(let j=0;j<=V;j++)for(let i=0;i<U;i++){const u=i/(wrap?U:U-1),v=j/V,p=first(u,v),k=at(i,j);P.set(p,k);W[k/3]=pin(u,v)?0:1}
 const link=(a,b,k,f)=>{const d=hypot(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2]);if(d>1e-6)links.push(a,b,d*f,k)}
 for(let j=0;j<=V;j++)for(let i=0;i<U;i++){
  const [fu,fv]=loose(i/(wrap?U:U-1),j/V),a=at(i,j),right=wrap||i<U-1,right2=wrap||i<U-2
  if(right)link(a,at(i+1,j),1,fu);if(j<V)link(a,at(i,j+1),1,fv)
  if(right&&j<V){const f=sqrt((fu*fu+fv*fv)/2);link(a,at(i+1,j+1),.35,f);link(at(i+1,j),at(i,j+1),.35,f)}
  if(right2)link(a,at(i+2,j),bend,fu);if(j<V-1)link(a,at(i,j+2),bend,fv)
 }
 for(let k=0;k<n;k++)if(W[k]){const p=[P[k*3],P[k*3+1],P[k*3+2]];for(let c=0;c<3;c++)P[k*3+c]+=(noise(p[0]*31+c*9,p[1]*31,p[2]*31+c*5)-.5)*rough_*2}
 Q.set(P);const count=links.length/4,at_=[0,0,0],g_=[0,0,0]
 for(let t=0;t<turns;t++){
  const still=t>turns*.8?.9:.985
  for(let k=0;k<n;k++)if(W[k])for(let c=0;c<3;c++){const q=k*3+c,v=(P[q]-Q[q])*still;Q[q]=P[q];P[q]+=v-(c===1?gravity*.000034:0)}
  for(let m=0;m<2;m++)for(let q=0;q<count;q++){
   const e=q*4,a=links[e],b=links[e+1],wa=W[a/3],wb=W[b/3];if(!wa&&!wb)continue
   const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],d=sqrt(x*x+y*y+z*z)||1e-9,k=(d-links[e+2])/d/(wa+wb)*links[e+3]
   P[a]+=x*k*wa;P[a+1]+=y*k*wa;P[a+2]+=z*k*wa;P[b]-=x*k*wb;P[b+1]-=y*k*wb;P[b+2]-=z*k*wb
  }
  for(let k=0;k<n;k++)if(W[k]){const q=k*3,p=at_;p[0]=P[q];p[1]=P[q+1];p[2]=P[q+2];for(let h=0;h<hit.length;h++){if(far[h][k]>.012&&t<turns-3){far[h][k]-=.0012;continue}const [f,gap]=hit[h],d=f(p)-gap;far[h][k]=d;if(d<0){f(p,g_);for(let c=0;c<3;c++){p[c]-=g_[c]*d;Q[q+c]+=(p[c]-Q[q+c])*.25}}}if(p[1]<floor_){p[1]=floor_}P[q]=p[0];P[q+1]=p[1];P[q+2]=p[2]}
 }
 return {U,V,wrap,P}
}
// Blurs a sheet so that a coarse mesh does not pick up single folds.
function calm({U,V,wrap,P},times){
 let A=P;for(let t=0;t<times;t++){const B=new Float64Array(A.length);for(let j=0;j<=V;j++)for(let i=0;i<U;i++)for(let c=0;c<3;c++){const g=(a,b)=>A[(b*U+(wrap?(a+U)%U:clamp(a,0,U-1)))*3+c],o=(j*U+i)*3+c
   const across=(g(i-1,j)+2*g(i,j)+g(i+1,j))/4;B[o]=j===0||j===V?across:(across*2+(g(i-1,j-1)+2*g(i,j-1)+g(i+1,j-1)+g(i-1,j+1)+2*g(i,j+1)+g(i+1,j+1))/4)/4};A=B}
 return {U,V,wrap,P:A}
}
const sheet=({U,V,wrap,P})=>(u,v)=>{const x=wrap?u*U:clamp(u)*(U-1),y=clamp(v)*V,i=floor(x),j=min(V-1,floor(y)),s=x-i,t=y-j,g=(a,b,c)=>P[(b*U+(wrap?(a%U+U)%U:min(a,U-1)))*3+c];return [0,1,2].map(c=>mix(mix(g(i,j,c),g(i+1,j,c),s),mix(g(i,j+1,c),g(i+1,j+1,c),s),t))}

// ---------------------------------------------------------------- pictures: direction (red, green), shade (blue), and colour with cover
const DIR=new Float32Array(SIZE*SIZE*3),INK=new Float32Array(SIZE*SIZE*4);for(let i=0;i<SIZE*SIZE;i++){DIR[i*3+2]=1;INK.set([.7354,.7354,.7354,1],i*4)}
// Where each part sits in the direction picture: x, y, width, height.
const PLAN={trousersL:[0,0,136,288],trousersR:[136,0,136,288],sarong:[272,0,232,288],saree:[504,0,232,288],kameez:[736,0,232,288],plait:[968,0,56,288],
 head:[0,288,288,232],skirt:[288,288,216,184],sleeveLongL:[504,288,104,232],sleeveLongR:[608,288,104,232],hijab:[712,288,200,232],sleeveShortL:[912,288,112,112],sleeveShortR:[912,400,112,112],
 shirtMan:[0,520,256,184],shirtTucked:[256,520,256,184],topWoman:[512,520,256,184],hairShort:[768,520,128,184],hairTied:[896,520,128,184],
 sleeveWomanL:[0,704,112,112],sleeveWomanR:[112,704,112,112],shortsL:[224,704,112,128],shortsR:[336,704,112,128],hand:[448,704,128,128],foot:[576,704,128,128],ear:[704,704,64,128],bun:[768,704,96,128],backpack:[864,704,128,128],
 pallu:[0,832,128,192],hairLong:[128,832,128,192]}
const block=([x,y,W,H])=>({x:x+3,y:y+3,w:W-6,h:H-6}),room=name=>block(PLAN[name])
const place=(r,u,v)=>[(r.x+.5+u*(r.w-1))/SIZE,(r.y+.5+v*(r.h-1))/SIZE]
function fill(r,data,channels,f){for(let y=-3;y<r.h+3;y++)for(let x=-3;x<r.w+3;x++){const X=clamp(x,0,r.w-1),Y=clamp(y,0,r.h-1);if(X===x&&Y===y)data.set(f(x/(r.w-1),y/(r.h-1),x,y),((r.y+y)*SIZE+r.x+x)*channels)}
 for(let y=-3;y<r.h+3;y++)for(let x=-3;x<r.w+3;x++){const X=clamp(x,0,r.w-1),Y=clamp(y,0,r.h-1);if(X!==x||Y!==y)for(let c=0;c<channels;c++)data[((r.y+y)*SIZE+r.x+x)*channels+c]=data[((r.y+Y)*SIZE+r.x+X)*channels+c]}}

// ---------------------------------------------------------------- meshes in three levels of detail
const LEVELS=[0,1,2].map(()=>({p:[],n:[],a:[],b:[],w:[],i:[]}))
const LIMB={body:0,leg:1,arm:2,head:3,skirt:4,held:5,ground:6},TONE={skin:0,upper:1,lower:2,hair:3,shoe:4,extra:5,ink:6,sock:7,stone:8}
const GEAR={all:0,shirtMan:1,shirtTucked:2,topWoman:3,kameez:4,sleeveShort:5,sleeveLong:6,sleeveWoman:7,trousers:8,shorts:9,bareLegs:10,sarong:11,saree:12,pallu:13,skirt:14,hairShort:15,hairTied:16,bun:17,plait:18,twoPlaits:19,hijab:20,cap:21,umbrella:22,bag:23,backpack:24,seat:25,collar:26,tie:27,belt:28,hairLong:29,phone:30,shoe:31,sandal:32}
// One sheet of mesh. at(u,v) gives a point, fine(u,v) the detailed surface for the direction picture, weight(p,u,v) how far each joint moves it.
// Says whether a sheet has to be turned over to face away from a point inside it.
const facing=(at,inside,wrap=false)=>{let n=0;for(const u of [.2,.35,.5,.65,.8])for(const v of [.2,.5,.8]){const p=at(u,v),e=.01,q=cross(sub(at(u+e,v),at(u-e,v)),sub(at(u,v+e),at(u,v-e)));n+=sign(dot(q,sub(p,typeof inside==='function'?inside(p):inside)))}return n<0}
function skin({at,fine,across,down,wrap=true,limb,s=1,gear=0,tone,weight=()=>[1,0,0],n,c,cuts=[1,.5,.25],bias=u=>u,low=v=>v,shade,flip=false,levels=[0,1,2],least=[3,1],lift=1}){
 const normal=(f,u,v,e)=>{const w=(a)=>wrap?a:clamp(a),d=sub(f(w(u+e),v),f(w(u-e),v)),b=sub(f(u,clamp(v+e)),f(u,clamp(v-e)));let q=cross(d,b);if(len(q)<1e-9){const g=sub(f(u+.25,clamp(v+e*3)),f(u+.25,clamp(v-e*3)));q=cross(v<.5?g:g.map(x=>-x),b)}q=unit(q);return flip?q.map(x=>-x):q}
 if(n&&fine)fill(n,DIR,3,(u,v)=>{
  const U=bias(u),V=low(v),e=.004,N=normal(at,U,V,e*2),F=normal(fine,U,V,e),T0=sub(at(wrap?U+e:clamp(U+e),V),at(wrap?U-e:clamp(U-e),V)),T=unit(add(T0,N,-dot(T0,N))),B0=sub(at(U,clamp(V+e)),at(U,clamp(V-e))),B=unit(add(B0,N,-dot(B0,N))),a=dot(F,T),b=dot(F,B),h=dot(sub(fine(U,V),at(U,V)),N)
  return [clamp(a*lift,-.95,.95),clamp(b*lift,-.95,.95),shade?shade(U,V,h):clamp(1+h*38,.45,1)]})
 for(const l of levels){
  const L=LEVELS[l],W=max(wrap?least[0]:1,round(across*cuts[2-l])),H=max(least[1],round(down*cuts[2-l])),base=L.p.length/3,code=limb|(s<0?8:0)|gear<<4|tone<<10
  for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
   const u=i/W,v=j/H,U=bias(u),V=low(v),p=at(U,V),q=normal(at,U,V,.5/max(W,H));L.p.push(...p);L.n.push(...q);L.a.push(...(n?place(n,u,v):[.999,.999]));L.b.push(...(c?place(c,u,v):[.999,.999]));L.w.push(code,...weight(p,U,V).map(x=>round(clamp(x)*1000)))
  }
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=base+j*(W+1)+i,b=a+1,d=a+W+1,e=d+1;flip?L.i.push(a,d,b,b,d,e):L.i.push(a,b,d,b,e,d)}
 }
}

// ---------------------------------------------------------------- clothes
const BODY=[false,true].map(w=>field(p=>torso(p,w))),ARMS=field(p=>min(arm(p,1),arm(p,-1))),LOWER=field(p=>smax(min(arm(p,1),arm(p,-1)),p[1]-1.2,.04)),LEGS=field(p=>min(leg(p,1),leg(p,-1))),LEG=field(p=>min(leg(p,1),max(p[1]-1.1,torso(p,false)),ball(p,[.094,.03,.05],[.05,.062,.13]))),MIDDLE=field(p=>p[0])
const round_=(u,m=2)=>{const c=sin(2*PI*u),s=-cos(2*PI*u),k=pow(pow(abs(c),m)+pow(abs(s),m),-1/m);return [c*k,s*k]} // back at 0, front at .5
const bodyWeight=p=>[step(.95,1.3,p[1]),step(.99,.8,p[1]),step(.56,.42,p[1])],legWeight=p=>[step(1.0,.82,p[1]),step(.56,.42,p[1]),0]
const turned=u=>{const t=u*2-1;return .5+.5*(t*.8+.2*t*t*t)}
// A tube of cloth round the trunk. cut: rows of [height, half width, half depth, centre z] from the top down.
function top({cut,woman,U=132,V=84,loose,pinned=0,gap=.005,legs=false,turns,m=2.3,pleat}){
 const f=rows(cut),hi=cut[0][0],lo=cut.at(-1)[0];let L=[0];const n=200,Y=i=>mix(hi,lo,i/n);for(let i=1;i<=n;i++){const a=f(Y(i-1)),b=f(Y(i));L.push(L[i-1]+hypot(Y(i)-Y(i-1),a[0]-b[0],(a[1]-b[1])*.6))}
 const along=v=>{const t=v*L[n];let i=1;while(i<n&&L[i]<t)i++;return Y(i-1+(t-L[i-1])/(L[i]-L[i-1]||1))}
 const first=(u,v)=>{const y=along(v),[a,b,c]=f(y),[x,z]=round_(u,m),k=pleat?1+pleat(u,y):1;return [x*a*k,y,c+z*b*k]}
 const hit=[[BODY[+!!woman],gap],[LOWER,.01]];if(legs)hit.push([LEGS,gap+.006])
 return drape({U,V,first,loose:loose||(()=>[1,1]),pin:(u,v)=>v<2.5/V||v>1-pinned,hit,turns,rough_:.006})
}
const made={},clothe=(name,cloth,o)=>{const fine=sheet(calm(cloth,1)),at=sheet(calm(cloth,10));made[name]={at,fine};skin({at,fine,...o})}
console.time('clothes')
// Folds: soft ones from rounded noise and sharp ones from ridges. Everything worn on the upper body is cut to shape and folded this way.
const soft=(x,y,z=0)=>rough(x,y,z)-.5,ridge=(x,y,z=0)=>pow(1-abs(2*noise(x,y,z)-1),3),loop=(f,u,k)=>{const t=step(.86,1,u);return t>0?mix(f(u*k),f((u-1)*k),t):f(u*k)}
function garment({cut,m=2.3,fold,big=()=>0}){
 const f=rows(cut),hi=cut[0][0],lo=cut.at(-1)[0],n=300,L=[0],Y=i=>mix(hi,lo,i/n);for(let i=1;i<=n;i++){const a=f(Y(i-1)),b=f(Y(i));L.push(L[i-1]+hypot(Y(i)-Y(i-1),a[0]-b[0],(a[1]-b[1])*.6))}
 const along=v=>{const t=clamp(v)*L[n];let i=1;while(i<n&&L[i]<t)i++;return Y(i-1+clamp((t-L[i-1])/(L[i]-L[i-1]||1)))}
 const make=k=>(u,v)=>{u-=floor(u);const y=along(v),[a,b,c]=f(y),[x,z]=round_(u,m),d=big(u,y)+(k?fold(u,y):0),l=hypot(x,z);return [x*a+x/l*d,y,c+z*b+z/l*d]};return {at:make(0),fine:make(1)}
}
const SHOULDERS=[[1.474,.066,.063,-.016],[1.462,.09,.071,-.02],[1.449,.125,.08,-.021],[1.434,.163,.089,-.018],[1.412,.193,.097,-.013],[1.375,.208,.107,-.006]],SHOULDERS_W=[[1.472,.06,.056,-.015],[1.46,.083,.064,-.018],[1.447,.113,.072,-.018],[1.432,.149,.081,-.015],[1.41,.177,.089,-.011],[1.375,.19,.098,-.004]]
const wear=(name,g,o)=>{made[name]=g;skin({...g,weight:bodyWeight,bias:turned,limb:LIMB.body,tone:TONE.upper,gear:GEAR[name],n:room(name),low:v=>mix(v,v*v,.15),shade:(u,v,h)=>clamp(1+h*55,.4,1),...o})}
const pull=(u,y)=>{const s=u<.5?1:-1,k=abs(u-.5)*2;return .0032*ridge(k*7+y*16,y*7-k*4,s*3)*step(1.12,1.24,y)*step(1.43,1.36,y)*bell(k-.45,.28)} // drawn from the armpit
wear('shirtMan',garment({cut:[...SHOULDERS,[1.28,.184,.124,.003],[1.2,.178,.13,.005],[1.05,.18,.131,.003],[.92,.19,.14,-.008],[.822,.196,.147,-.012]],big:(u,y)=>.007*loop(q=>soft(q,y*1.3,1),u,6)*step(1.3,.9,y),fold:(u,y)=>.011*loop(q=>soft(q+y*1.2,y*3.2,2),u,13)*step(1.42,1.0,y)+.0045*loop(q=>ridge(q,y*5+q*.3,4),u,9)*step(1.32,1.05,y)*step(.84,.95,y)+pull(u,y)}),{across:34,down:20})
wear('shirtTucked',garment({cut:[...SHOULDERS,[1.28,.183,.121,.003],[1.16,.178,.126,.006],[1.09,.173,.124,.005],[1.052,.163,.116,.002],[1.03,.15,.105,0]],big:(u,y)=>.006*loop(q=>soft(q,y*2,1),u,8)*step(1.25,1.08,y),fold:(u,y)=>.01*loop(q=>soft(q+y,y*2.6,2),u,15)*step(1.4,1.1,y)+.008*loop(q=>ridge(q,y*3.5,4),u,17)*step(1.2,1.06,y)+pull(u,y)}),{across:34,down:18})
wear('topWoman',garment({cut:[...SHOULDERS_W,[1.28,.158,.122,.01],[1.22,.15,.123,.014],[1.15,.141,.11,.008],[1.08,.142,.104,.003],[.97,.172,.129,-.01],[.872,.192,.146,-.015]],big:(u,y)=>.005*loop(q=>soft(q,y*1.3,5),u,6)*step(1.15,.9,y),fold:(u,y)=>.008*loop(q=>soft(q+y*1.5,y*3.2,6),u,13)*step(1.42,1.0,y)+.004*loop(q=>ridge(q,y*9,7),u,7)*bell(y-1.1,.07)+.8*pull(u,y)}),{across:34,down:20})
wear('kameez',garment({cut:[...SHOULDERS_W,[1.28,.158,.122,.01],[1.22,.15,.123,.014],[1.15,.142,.111,.008],[1.08,.145,.107,.003],[.96,.176,.13,-.006],[.8,.2,.15,-.01],[.5,.228,.178,-.006]],big:(u,y)=>.03*loop(q=>soft(q,y*.9,8),u,10)*step(1.0,.55,y),fold:(u,y)=>.008*loop(q=>soft(q+y*1.5,y*3.2,6),u,13)*step(1.42,1.0,y)+.014*loop(q=>soft(q,y*1.6,9),u,24)*step(1.0,.7,y)+.004*loop(q=>ridge(q,y*9,7),u,7)*bell(y-1.1,.07)+.8*pull(u,y)}),{across:38,down:28})

// Sleeves: a rounded cap over the shoulder that runs on into a tube along the arm.
const ARM=unit(sub(ELBOW,SHOULDER)),OVER=unit(cross(ARM,[0,0,1])),FORE=unit(sub(WRIST,ELBOW)),elbowWeight=p=>step(-.045,.045,dot(sub(p,ELBOW),unit(add(ARM,FORE))))
const armLine=t=>t<.28?add(SHOULDER,ARM,t):add(add(SHOULDER,ARM,.28),FORE,t-.28),armWeight=p=>[1,elbowWeight(p),0]
const inArm=s=>p=>{const q=[p[0]*s,p[1],p[2]],a=clamp(dot(sub(q,SHOULDER),ARM),0,.28),b=clamp(dot(sub(q,ELBOW),FORE),0,.3),c=b>0?add(ELBOW,FORE,b):add(SHOULDER,ARM,a);return [c[0]*s,c[1],c[2]]}
function sleeve(name,{r,end,wide,fold,across=16,down}){
 const cap=r*PI/2,total=cap+end,make=(k,s)=>(u,v)=>{if(s<0)u=1-u;u-=floor(u);const q=2*PI*u,t=clamp(v)*total-cap,d=[-OVER[0]*cos(q),-OVER[1]*cos(q),-OVER[2]*cos(q)-sin(q)],p=t<0?cap+t:0,R=(t<0?r*sin(max(.04,p/r)):wide(t))+(k&&t>-.03?fold(u,t):0),c=t<0?add(SHOULDER,ARM,-r*cos(p/r)*.92):armLine(t),o=add(c,d,R);return [o[0]*s,o[1],o[2]]}
 for(const s of [1,-1])skin({at:make(0,s),fine:make(1,s),flip:facing(make(0,s),inArm(s)),s,across,down,limb:LIMB.arm,gear:GEAR[name],tone:TONE.upper,weight:armWeight,cuts:[1,.5,.25],n:room(name+(s>0?'L':'R')),least:[4,2],shade:(u,v,h)=>clamp(1+h*50,.4,1)})
}
sleeve('sleeveShort',{r:.052,end:.215,wide:t=>.052+.019*step(-.03,.2,t),fold:(u,t)=>.013*loop(q=>soft(q+t*9,t*6,1),u,6)*step(.02,.12,t)+.006*loop(q=>ridge(q+t*14,t*9,2),u,3)*step(.0,.08,t)*step(.215,.17,t),down:9})
sleeve('sleeveLong',{r:.051,end:.525,wide:t=>t<.49?.051+.005*bell(t-.1,.07)-.003*step(.1,.28,t)-.011*step(.3,.49,t)+.003*bell(t-.45,.03):.0385-.005*step(.49,.5,t),fold:(u,t)=>step(.5,.47,t)*(.008*loop(q=>soft(q+t*9,t*7,1),u,6)*step(.02,.14,t)+.008*loop(q=>ridge(q,t*22+q,3),u,2)*(.25+bell(t-.28,.08)+.9*bell(t-.45,.05))),down:20})
sleeve('sleeveWoman',{r:.046,end:.13,wide:t=>.046+.007*step(-.02,.12,t),fold:(u,t)=>.005*loop(q=>soft(q+t*9,t*8,1),u,6)*step(0,.08,t),down:6})
function both(name,cloth,o){const fine=sheet(calm(cloth,1)),at=sheet(calm(cloth,8)),m=g=>(u,v)=>{const p=g(1-u,v);return [-p[0],p[1],p[2]]};made[name]={at,fine};const {n2,...q}=o;skin({at,fine,s:1,...q});skin({at:m(at),fine:m(fine),s:-1,...q,n:n2})}

// Trousers and shorts: each leg starts as half of the hips and narrows to a tube.
function legTube({lo,open,loose,U=84,V=150,turns=900,flare=1}){
 const hips=rows([[1.045,.151,.107,.002],[1.0,.16,.113,-.002],[.93,.176,.124,-.008],[.86,.18,.128,-.01],[.78,.178,.124,-.008],[.7,.176,.12,-.006]]),tube=rows([[1.05,.085,.1,.08],[.86,.088,.116,.086],[.78,.087,.11,.09],[.66,.077*flare,.095*flare,.091],[.5,mix(.066,open,.35)*flare,mix(.076,open*1.1,.35)*flare,.092],[.3,mix(.06,open,.7),mix(.07,open*1.12,.7),.093],[lo,open,open*1.14,.094]])
 const first=(u,v)=>{const y=mix(1.045,lo,v),[A,B,C]=hips(y),[a,b,X]=tube(y),[cx,cz]=round_(u,2.15),t=step(.87,.74,y)
  // The outer two thirds follow the hip, the rest is the flat wall between the legs.
  const o=(u+.25)%1-.25,s=o>-.12&&o<.62?(o+.12)/.74:-1,q=s>=0?PI*s:0,h=s>=0?[pow(abs(sin(q)),.87)*A,C-sign(cos(q))*pow(abs(cos(q)),.87)*B]:[.0015,C+mix(B,-B,((u-.62+1)%1)/.26)]
  return [mix(h[0],X+cx*a,t),y,mix(h[1],mix(.0,-.006,step(.5,.2,y))+cz*b,t)]}
 return drape({U,V,first,loose,pin:(u,v)=>v<3/V,hit:[[LEG,.005],[MIDDLE,.002]],rough_:.006,turns,floor_:lo>.3?-1:.014})
}
both('trousers',legTube({lo:.035,open:.062,loose:(u,v)=>[1.035,v<.25?1.03:v>.72?1.055:1.03]}),{across:22,down:28,limb:LIMB.leg,gear:GEAR.trousers,tone:TONE.lower,weight:legWeight,n:room('trousersL'),n2:room('trousersR')})
both('shorts',legTube({lo:.47,open:.088,V:80,flare:1.16,loose:()=>[1.05,1.03]}),{across:22,down:14,limb:LIMB.leg,gear:GEAR.shorts,tone:TONE.lower,weight:legWeight,n:room('shortsL'),n2:room('shortsR')})

// Wraps and skirts hang from the waist round both legs.
const wrap=(cut,o)=>top({cut,pinned:0,legs:true,m:2.05,...o}),skirtWeight=p=>[0,step(1.0,.8,p[1]),step(.56,.42,p[1])]
const sag=(u,c,w)=>{let d=u-c;d-=round(d);return exp(-(d/w)*(d/w))}
clothe('sarong',wrap([[1.045,.15,.107,.002],[.98,.164,.118,-.004],[.9,.18,.13,-.008],[.75,.186,.142,-.004],[.5,.182,.148,0],[.3,.18,.15,0],[.15,.182,.152,0]],{V:130,U:150,loose:(u,v)=>[1.09,1.005],pleat:(u,y)=>.085*sag(u,.44,.02)-.03*sag(u,.475,.014)+.05*sag(u,.51,.017)}),{across:36,down:24,limb:LIMB.skirt,gear:GEAR.sarong,tone:TONE.lower,weight:skirtWeight,n:room('sarong'),bias:turned})
clothe('saree',wrap([[1.045,.136,.099,.002],[.98,.164,.12,-.006],[.9,.183,.134,-.01],[.75,.182,.14,-.006],[.5,.166,.136,0],[.28,.176,.15,.006],[.07,.205,.178,.014]],{V:130,U:170,loose:(u,v)=>[1.03,1.0],pleat:(u,y)=>{const d=(u-.5)*2*PI,w=step(.62,.38,abs(d))*step(1.04,.4,y);return w*(.07*abs(((d*4.3+100)%1)*2-1)+.03)}}),{across:44,down:24,limb:LIMB.skirt,gear:GEAR.saree,tone:TONE.lower,weight:skirtWeight,n:room('saree'),bias:turned})
clothe('skirt',wrap([[1.045,.136,.099,.002],[.98,.166,.122,-.006],[.9,.19,.142,-.01],[.7,.218,.17,-.006],[.46,.25,.2,0]],{V:84,U:156,loose:(u,v)=>[1.03,1.0],pleat:(u,y)=>.06*step(1.0,.6,y)*(abs(((u*18)%1)*2-1)-.3)}),{across:40,down:14,limb:LIMB.skirt,gear:GEAR.skirt,tone:TONE.lower,weight:skirtWeight,n:room('skirt'),bias:turned})
console.timeEnd('clothes')

// ---------------------------------------------------------------- head and neck
const EYES=1.607,eye=s=>[s*.0315,-.0005,.0715]
// Lids as heights above and below the middle of the eye, for a distance x outwards from it.
const lidUp=x=>.0056*sqrt(max(0,1-pow(abs(x+.001)/.0156,2.3)))-.0006+x*.07,lidLow=x=>-.0040*sqrt(max(0,1-pow(abs(x-.001)/.0156,2.1)))+x*.07
function headShape(q,bare=false){
 const p=[abs(q[0]),q[1]-EYES,q[2]],[x,y,z]=p
 let d=ball(p,[0,.032,-.003],[.0745,.082,.0935])
 d=smin(d,ball(p,[0,-.034,.030],[.058,.078,.0585]),.03)
 d=smin(d,rod(p,[.044,-.070,.008],[.014,-.099,.068],.0175,.0155),.03) // jaw
 d=smin(d,ball(p,[0,-.100,.072],[.019,.016,.018]),.016)
 d=smin(d,ball(p,[.046,-.021,.054],[.019,.013,.021]),.022) // cheekbone
 d=smin(d,ball(p,[.033,-.050,.056],[.022,.027,.027]),.02)
 d=smin(d,rod(p,[.006,.018,.083],[.044,.019,.0645],.0095,.008),.014) // brow
 d=smin(d,ball(p,[0,-.073,.070],[.029,.025,.025]),.018) // mouth area
 // Neck with the two long muscles at the front, the throat and the nape.
 const Y=q[1];let n=rod(q,[0,1.38,-.022],[0,1.57,-.004],.056,.0535);n=smin(n,rod([x,Y,z],[.016,1.405,.02],[.05,1.55,-.006],.012,.013),.016);n=smin(n,ball(q,[0,1.487,.045],[.011,.014,.011]),.02);n=smin(n,rod([x,Y,z],[.025,1.475,-.034],[.10,1.41,-.03],.026,.02),.03);n=smin(n,torso(q,true)+.007,.02)
 d=smin(d,n,.012)
 if(bare)return d
 d=smax(d,-ball(p,[.0315,-.001,.096],[.0185,.0115,.0145]),.012) // eye hollow
 // Eyeball and lids.
 const e=eye(1),r=[x-e[0],y-e[1],z-e[2]],o=len(r),out=r[0],open=min(lidUp(out)-r[1],r[1]-lidLow(out),.0158-abs(out))
 const lid=max(o-.01375,-r[2]-.001),slit=smax(lid,open,.0012);d=smin(d,slit,.005);d=min(d,o-.0122)
 d=smax(d,-rod(p,[.021,.0088,.088],[.044,.0078,.078],.0009),.0035) // crease over the lid
 // Nose.
 let m=rod(p,[0,.006,.086],[0,-.031,.1045],.0062,.0088);m=smin(m,ball(p,[0,-.0365,.1058],[.0105,.0098,.0108]),.007);m=smin(m,ball(p,[.0125,-.0415,.0955],[.0078,.0074,.0105]),.006);m=smin(m,rod(p,[0,-.0475,.0965],[0,-.046,.107],.0042),.005)
 d=smin(d,m,.011);d=smax(d,-ball(p,[.0066,-.0495,.1015],[.0036,.0045,.0062]),.0025);d=smax(d,-rod(p,[.0185,-.0375,.0955],[.0165,-.047,.089],.0012),.005)
 // Lips, the groove under the nose and the dip over the chin.
 d=smax(d,-rod(p,[0,-.0545,.1005],[0,-.0625,.1015],.0018),.006)
 const up=min(rod(p,[0,-.0685,.0955],[.0065,-.0672,.0955],.0042),rod(p,[.0065,-.0672,.0955],[.0245,-.0722,.0845],.0042,.0015)),low=min(rod(p,[0,-.0788,.0935],[.009,-.0782,.093],.0052,.005),rod(p,[.009,-.0782,.093],[.0235,-.0733,.0845],.005,.0015))
 d=smin(d,up,.005);d=smin(d,low,.005);d=smax(d,-min(rod(p,[0,-.0731,.1],[.012,-.0727,.0975],.0009),rod(p,[.012,-.0727,.0975],[.0262,-.0737,.084],.0009,.0006)),.0022)
 d=smax(d,-rod(p,[0,-.0895,.0955],[.012,-.0885,.0925],.0022),.009)
 return d
}
// The head is asked for by angle u (front at .5, more of the width goes to the face) and height v, from the crown down to the collar.
const faceWarp=u=>{const t=u*2-1,a=abs(t);return .5+.5*sign(t)*(a<.72?a/.72*.46:mix(.46,1,(a-.72)/.28))}
const TOP=1.7195,LOW=1.36,headV=v=>v<.12?{tilt:(1-v/.12)*PI/2,y:mix(1.672,1.66,v/.12)}:{tilt:0,y:mix(1.66,LOW,(v-.12)/.88)}
function cast(f,u,v,far=.2){
 const {tilt,y}=headV(v),[c,s]=round_(u),d=[c*cos(tilt),sin(tilt),s*cos(tilt)],o=[0,y,mix(.0,-.012,step(1.5,1.46,y))]
 let t=far;for(let i=0;i<60;i++){const h=f(add(o,d,t));if(h<.00005)break;t-=h*.8;if(t<.005)break}
 return add(o,d,max(t,.004))
}
// Keeps slow results in the temporary folder. The recipe is the text of the functions it is made from.
function kept(recipe,size,make){const file=path.join(KEEP,createHash('sha1').update(recipe.map(String).join()).digest('hex').slice(0,20)+'.keep');if(fs.existsSync(file)){const b=fs.readFileSync(file);if(b.length===size*4)return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}const a=Float32Array.from(make());fs.writeFileSync(file,Buffer.from(a.buffer));return a}
const headWeight=p=>[step(1.43,1.53,p[1]),0,0]
const FACES=[0,1,2,3,4,5,6,7].map(k=>block([k%4*256,k>>2<<8,256,256]))
// Shade where skin is hidden from the sky by folds of the face.
const hollow=(p,N)=>{let a=0;for(const [d,w] of [[.004,.5],[.009,.3],[.018,.2]])a+=w*clamp((d-headShape(add(p,N,d)))/d);return clamp(1-a*1.15)}
console.time('head');const HEAD={}
{
 const U=288,V=232,f=kept([headShape,cast,faceWarp,headV,lidUp,lidLow,hollow,ball,rod,smin],U*(V+1)*7,()=>{const a=[];for(let j=0;j<=V;j++)for(let i=0;i<U;i++){const p=cast(headShape,faceWarp(i/U),j/V),N=slope(headShape,p);a.push(...p,...N,hollow(p,N))}return a}),P=new Float64Array(U*(V+1)*3);for(let i=0;i<U*(V+1);i++)for(let c=0;c<3;c++)P[i*3+c]=f[i*7+c]
 HEAD.U=U;HEAD.V=V;HEAD.f=f;HEAD.fine=sheet({U,V,wrap:true,P});HEAD.at=sheet(calm({U,V,wrap:true,P},5))
 skin({at:HEAD.at,fine:HEAD.fine,across:52,down:50,limb:LIMB.head,tone:TONE.skin,weight:headWeight,n:room('head'),c:FACES[0],cuts:[1,.46,.2],shade:(u,v)=>mix(1,f[(round(v*V)*U+round(u*U)%U)*7+6],.9)})
}
// Ears: a flat leaf with a rolled rim, a bowl and a lobe.
const earShape=(u,v)=>{const q=2*PI*u,r=1-v,c=cos(q),s=sin(q),rim=bell(r-.86,.13)*(.35+.65*step(-.75,-.1,s))*(1-.75*bell(q-.0,.5)),bowl=bell(hypot(r*c*.9-.18,r*s+.12),.42),ridge=bell(r-.56,.12)*step(-.3,.3,s)*(c<.2?1:.4),w=s>0?.0185:.0155
 const y=r*s*(s<0?.0262:.029),x=.94*r*c*w*(1-.18*step(0,-1,s))+.0035*r*s;return [x,y,.0052*rim-.0075*bowl*step(1,.6,r)+.0032*ridge+.002+.0015*step(-.6,-1,s*r)]}
const earPlace=([x,y,z])=>{const t=-.34,f=-x*cos(t)+z*sin(t)*-1,o=x*sin(t)*-1+z*cos(t);return [.0705+o*.94+.0035,EYES-.012+y*1.0-x*.12,-.006+f*.98-.0]}
{const n=room('ear');for(const s of [1,-1]){const at=(u,v)=>{const p=earPlace(earShape(s>0?u:1-u,v));return [p[0]*s,p[1],p[2]]},soft=(u,v)=>{let a=[0,0,0];for(const d of [-.04,0,.04])a=add(a,at(u,clamp(v+d)),1/3);return a}
 const back=(u,v)=>{const q=2*PI*(s>0?1-u:u),r=1-v*.55,c=cos(q),y=sin(q),p=earPlace([r*c*.0155,r*y*(y<0?.0245:.027),-.003-v*.006]);return [p[0]*s,p[1],p[2]]}
 skin({at:soft,fine:at,across:16,down:6,limb:LIMB.head,tone:TONE.skin,n,cuts:[1,.5,.3],least:[5,2],shade:(u,v)=>{const r=1-v;return mix(1,.72,step(.7,.1,r))},flip:facing(soft,[s*.02,EYES-.012,.02])});skin({at:back,across:14,down:2,limb:LIMB.head,tone:TONE.skin,cuts:[1,.5,.3],least:[5,1],flip:facing(back,p=>[s*.2,p[1],p[2]+.05])})}}
console.timeEnd('head')

// ---------------------------------------------------------------- faces
const sRGB=v=>v<.0031308?v*12.92:1.055*pow(v,1/2.4)-.055
// Where hair begins: height for each angle from the front, in degrees.
const table=list=>a=>{let j=1;while(j<list.length-1&&list[j][0]<a)j++;const [x,u]=list[j-1],[y,v]=list[j],t=clamp((a-x)/(y-x));return mix(u,v,t*t*(3-2*t))}
const LINE_MAN=table([[0,1.676],[28,1.677],[44,1.683],[57,1.664],[67,1.608],[77,1.598],[84,1.634],[104,1.637],[116,1.588],[132,1.552],[180,1.535]]),LINE_WOMAN=table([[0,1.68],[14,1.674],[34,1.664],[52,1.648],[66,1.622],[78,1.602],[92,1.6],[112,1.58],[134,1.548],[180,1.534]])
const turnOf=u=>abs(u-.5)*360
const near_=(x,y,s)=>{const [a,b,c,d]=s,u=c-a,v=d-b,t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v));return [hypot(x-a-u*t,y-b-v*t),t]}
const strokes=(n,make)=>{const a=[];for(let i=0;i<n;i++){const s=make(i);if(s)a.push(s)}return a}
const brow=(thick,grey)=>strokes(thick?120:76,()=>{const t=rnd(),X=.0105+t*.0375,Y=.0172+.0085*sin(t*2.1)-.0035*t*t+(rnd()-.5)*(thick?.0085:.0048)*(1-.72*t*t),a=mix(1.15,.12,min(1,t*1.6))-(rnd()*.3),l=.0055+.0035*rnd();return [X,Y,X+cos(a)*l,Y+sin(a)*l*.75]})
function paintFace(r,{man,brows,lip,stubble=0,moustache=0,beard=0,old=0,mark=0,child=0,grey=0}){
 seed=77+r.x+r.y*3;const B=brow(brows,grey),M=moustache?strokes(260,()=>{const X=(rnd()*2-1)*.027,a=sign(X||1)*(.35+abs(X)*34)*.9,Y=-.0535-.0115*pow(rnd(),.8)-abs(X)*.16,l=.006+rnd()*.003;return [X,Y,X+sin(a)*l,Y-cos(a)*l]}):[]
 const f=HEAD.f,U=HEAD.U,V=HEAD.V
 fill(r,INK,4,(u,v)=>{
  const i=(round(v*V)*U+round(u*U)%U)*7,x=f[i],y=f[i+1]-EYES,z=f[i+2],N=[f[i+3],f[i+4],f[i+5]],ao=f[i+6],X=abs(x),front=z>.02,turn=turnOf(faceWarp(u)),line=(man?LINE_MAN:LINE_WOMAN)(turn)-EYES
  const big=rough(x*26+r.x,y*26,z*26)-.5,small=noise(x*900,y*900,z*900)-.5,mid=rough(x*120,y*120,z*120)-.5;let c=[1,1,1].map(q=>q*(1+.22*big+.09*small+.12*mid)),skin=1
  const tintBy=(t,w)=>{for(let k=0;k<3;k++)c[k]*=mix(1,t[k],clamp(w))},put=(t,w,s=1)=>{for(let k=0;k<3;k++)c[k]=mix(c[k],t[k],clamp(w));if(s<1)skin=mix(skin,0,clamp(w))}
  tintBy([1.1,.93,.88],front?bell(X-.04,.022)*bell(y+.035,.022)*.9+bell(x,.012)*bell(y+.037,.014)*.9:0) // warmer cheeks and nose
  tintBy([1.13,1.12,1.08],front?bell(x,.03)*bell(y-.045,.022)*.7+bell(x,.006)*bell(y+.012,.02)*.6:0) // lighter brow and nose bridge
  const stroke=w=>grey?put([.21,.205,.197],w*.92,0):tintBy([.07,.06,.06],w),e=[X-.0315,y+.0005];tintBy([.7,.66,.66],front?(child?.35:.8)*bell(hypot(e[0]*.72,(e[1]+.003)*1.1),.0165):0) // darker round the eyes
  tintBy([.84,.82,.84],front?bell(x,.03)*bell(y+.076,.02)*.5:0)
  tintBy([.5,.45,.45],(1-ao)*1.2)
  if(y<-.115||!front&&y<-.06)tintBy([.9,.88,.86],.8)
  if(man&&stubble){const w=step(-.045,-.062,y+.18*max(0,.045-X))*step(-.02,.02,z)*step(-.16,-.125,y)*(1-bell(x,.016)*bell(y+.074,.009));tintBy([.55,.56,.6],w*stubble*(.55+.9*noise(x*1500,y*1500,z*1500)))}
  if(beard&&front){const w=step(-.04,-.058,y+.2*max(0,.05-X))*step(-.005,.03,z)*step(-.15,-.118,y)*(1-step(.021,.012,X)*step(-.0875,-.084,y)*step(-.058,-.066,y));stroke(w*beard*clamp(.15+1.5*noise(x*700,y*260,z*700)))}
  if(old&&front){const L=(a,b,w)=>{const [d]=near_(X,y,a);tintBy([.62,.58,.58],b*bell(d,w))};L([.0175,-.04,.031,-.074],.75*old,.0016);L([.047,-.002,.056,-.008],.5*old,.0011);L([.0465,-.006,.054,-.0155],.45*old,.0011);L([.022,-.0155,.041,-.0155],.45*old,.0016);for(const h of [.036,.045,.054]){const d=abs(y-h-.0025*sin(x*90+h*400));tintBy([.72,.68,.68],old*.55*bell(d,.0012)*step(.045,.03,X))}L([.0035,.012,.0045,.024],.5*old,.001);if(z>.0)L([.028,-.085,.032,-.1],.4*old,.0015)}
  if(front){
   // Lips.
   const q=clamp(X/.0248),hi=mix(-.0648,-.0727,pow(q,1.5))-.0013*bell(x,.0035),lo=mix(-.0848,-.0735,pow(q,2.4)),w=step(.0012,-.0008,y-hi)*step(-.0014,.0008,y-lo)*step(1,.9,q);tintBy(lip,w);tintBy([.28,.2,.2],bell(y+.0731-.0006*cos(x*200),.0011)*step(.027,.022,X)*.9)
   if(man)tintBy([.9,.9,.9],w*.5)
   tintBy([.16,.1,.1],bell(hypot(X-.0066,(y+.0505)*1.3),.0036)*.95) // nostrils
   // Eyes.
   const o=X-.0315,h=y+.0005,up=lidUp(o),low=lidLow(o),inside=abs(o)<.0154&&h<up+.0002&&h>low-.0002
   if(inside){const d=hypot(o+.0006*sign(1),h-.0008),shade=mix(.42,1,step(0,.0045,up-h))*mix(.55,1,step(.0155,.009,abs(o)));put([.47*shade,.42*shade,.385*shade],1,0);put([.055*shade,.026*shade,.012*shade],step(.0062,.0055,d),0);put([.012,.008,.006],max(step(.0029,.0023,d),bell(d-.0058,.0006)*.8),0);put([.3,.12,.1],bell(hypot(o+.0146,h+.0012),.0019)*.7,0)}
   {const w=step(.0161,.0148,abs(o))*(bell(h-up-.0004,man?.00085:.00125)*.95+bell(h-low+.0002,.0006)*(man?.25:.45));if(inside)put([.012,.008,.007],w,0);else tintBy([.06,.05,.05],w)}
   if(!man&&!child){const w=step(.0135,.0165,o)*step(.0215,.0175,o)*bell(h-.0018-(o-.0145)*.55,.0008);tintBy([.06,.05,.05],w*.8)}
   let b=0;for(const s of B){if(abs(X-s[0])>.012||abs(y-s[1])>.011)continue;const [d,t]=near_(X,y,s);b=max(b,step(.00085,.00035,d-.0001)*(1-.5*t))}tintBy([.55,.5,.5],bell(y-.0215+.0035*(X/.04)**2,brows?.0042:.0026)*step(.008,.014,X)*step(.052,.045,X)*.75);stroke(b*(man?.9:.8))
   if(M.length){let m=0;for(const s of M){if(abs(x-s[0])>.01||abs(y-s[1])>.01)continue;const [d,t]=near_(x,y,s);m=max(m,step(.00095,.0004,d)*(1-.35*t))}tintBy([.35,.33,.33],step(.03,.024,X)*step(-.0705-X*.14,-.0665-X*.14,y)*step(-.0505,-.0545,y+X*.1)*.8);stroke(m*.95*moustache)}
   if(mark)put([.35,.012,.016],step(.0042,.0034,hypot(x,y-.0305)),0)
  }
  // Skin under the hair is darkened so that gaps in the hair do not shine.
  const under=step(-.002,.006,y-line);tintBy(grey?[.75,.75,.8]:[.1,.09,.09],under*.95)
  return [...c.map(q=>sRGB(clamp(q*mix(1,.5,skin)))),.5+.5*skin]
 })
}
console.time('faces')
paintFace(FACES[0],{man:1,brows:1,lip:[.8,.56,.55],stubble:.7});paintFace(FACES[1],{man:1,brows:1,lip:[.78,.54,.54],stubble:.55,moustache:1});paintFace(FACES[2],{man:1,brows:1,lip:[.82,.56,.56],stubble:.5,moustache:.9,beard:.85});paintFace(FACES[3],{man:1,brows:1,lip:[.82,.6,.6],stubble:.3,moustache:1,old:1,grey:1})
paintFace(FACES[4],{brows:0,lip:[.92,.45,.45]});paintFace(FACES[5],{brows:0,lip:[.98,.4,.4],mark:1});paintFace(FACES[6],{brows:0,lip:[.86,.56,.56],old:.9,grey:1});paintFace(FACES[7],{brows:0,lip:[.98,.6,.6],child:1})
console.timeEnd('faces')

// ---------------------------------------------------------------- hair, scarf and cap
const at3=(p,N,k)=>add(p,N,k),bareHead=q=>headShape(q,true)
const C={hairShort:[0,512,256,176],hairTied:[256,512,256,176],hairLong:[512,512,160,176],plait:[672,512,64,176],bun:[736,512,96,96],shoe:[832,512,96,128],sandal:[928,512,96,128],hand:[736,608,96,80],hijab:[0,688,256,176],cloth:[256,688,64,64]}
const inkRoom=name=>block(C[name])
// A cap of hair: thickness by distance from the hairline, strands that run down or backwards, and a ragged edge.
// Cover is kept in the upper half of the alpha channel, because browsers lose the colour of see-through points.
const COVER=v=>.5+.5*v,deep=(line,a,y)=>{const g=(line(a+1.5)-line(max(0,a-1.5)))/3*716;return (y-line(a))/sqrt(1+g*g)},crown=v=>v<.45?v/.45*.19:.19+(v-.45)/.55*.81
function hairCap(name,{line,thick,low,strand,edge=.007,across=34,down=22}){
 const U=200,V=140,vTo=v=>crown(v)*low,base=kept([bareHead,headShape,cast,headV,crown,low,name,String(torso)],U*(V+1)*6,()=>{const a=[];for(let j=0;j<=V;j++)for(let i=0;i<U;i++){const u=i/U,p=cast(bareHead,u,vTo(j/V)),N=slope(bareHead,p);a.push(...p,...N)}return a})
 const P=new Float64Array(U*(V+1)*3),F=new Float64Array(U*(V+1)*3);for(let j=0;j<=V;j++)for(let i=0;i<U;i++){const k=(j*U+i)*6,p=[base[k],base[k+1],base[k+2]],N=[base[k+3],base[k+4],base[k+5]],u=i/U,t=thick(turnOf(u),p[1],deep(line,turnOf(u),p[1]),u,p);P.set(at3(p,N,t),(j*U+i)*3);F.set(at3(p,N,t+.0045*(strand(u,j/V,p)-.5)*step(.001,.008,t)),(j*U+i)*3)}
 const raw=sheet({U,V,wrap:true,P}),at=sheet(calm({U,V,wrap:true,P},4)),fine=sheet({U,V,wrap:true,P:F}),c=inkRoom(name)
 fill(c,INK,4,(u,v)=>{const p=raw(u,v),s=strand(u,v,p),d=deep(line,turnOf(u),p[1])-.003+edge*(rough(u*150,v*9,3)-.5)*1.6,g=.3+1.15*s;return [sRGB(.5*g),sRGB(.5*g),sRGB(.5*g),COVER(step(-.002,.003,d))]})
 skin({at,fine,across,down,limb:LIMB.head,gear:GEAR[name],tone:TONE.hair,weight:()=>[1,0,0],n:room(name),c,cuts:[1,.5,.3],shade:(u,v,h)=>clamp(.55+.75*strand(u,v,at(u,v)))})
}
hairCap('hairShort',{line:LINE_MAN,low:.64,thick:(a,y,d,u,p)=>{const top=step(1.64,1.695,y),out=step(.01,.05,hypot(p[0],p[2]));return mix(.0022,mix(mix(.0032,.0065,step(1.63,1.655,y)),.0165+.0075*step(-.03,.085,p[2]),top)*(1+.55*soft(p[0]*60,p[1]*30,p[2]*40)*top),step(.006,mix(.036,.024,top),d))},strand:(u,v)=>clamp(.5+1.7*(rough(u*46+sin(v*9+u*20)*.9,v*3.2,1)-.5)+.5*(noise(u*260,v*9,8)-.5))})
hairCap('hairTied',{line:LINE_WOMAN,low:.66,edge:.004,thick:(a,y,d,u,p)=>{const part=bell(p[0],.0035)*step(-.02,.02,p[2])*step(1.66,1.69,y);return mix(.0022,mix(.0045,.0115,step(1.6,1.65,y))+.004*step(1.64,1.7,y),step(.006,.024,d))-.0045*part},strand:(u,v,p)=>clamp(.5+1.5*(rough(u*9+2,v*34+abs(u-.5)*16,2)-.5)+.5*(noise(u*30,v*150+abs(u-.5)*60,4)-.5)-.5*(p?bell(p[0],.003)*step(-.02,.02,p[2]):0)),across:34})
// A lock of hair along a line, twisted like a plait.
const along=(list,t)=>{const q=clamp(t)*(list.length-1),j=min(list.length-2,floor(q)),f=q-j,g=k=>list[clamp(j+k,0,list.length-1)];return [0,1,2].map(c=>.5*((2*g(0)[c])+(g(1)[c]-g(-1)[c])*f+(2*g(-1)[c]-5*g(0)[c]+4*g(1)[c]-g(2)[c])*f*f+(3*g(0)[c]-g(-1)[c]-3*g(1)[c]+g(2)[c])*f*f*f))}
function tube(list,radius,flat=1){return (u,v)=>{const p=along(list,v),d=unit(sub(along(list,min(1,v+.02)),along(list,max(0,v-.02)))),x=unit(cross(d,[0,0,1])),z=cross(x,d),[c,s]=round_(u),r=radius(v,u);return add(add(p,x,c*r),z,s*r*flat*-1)}}
const braid=(v,u,n)=>{const q=v*n,s=u<.5?0:.5;return abs(sin(PI*(q+s+abs(((u*2)%1)-.5)*.9)))}
{const c=inkRoom('plait');fill(c,INK,4,(u,v)=>{const g=.35+.9*pow(braid(v,u,13),.6)*(.7+.6*noise(u*60,v*120));return [sRGB(.5*g),sRGB(.5*g),sRGB(.5*g),1]})
 const plait=(list,gear,n,tie)=>{const r=v=>(.0175-.006*v)*step(-.02,.05,v)*(v>.97?.5:1),at=tube(list,r,.8),fine=tube(list,(v,u)=>r(v)*(.82+.3*pow(braid(v,u,13),.7)),.8);skin({at,fine,across:9,down:16,limb:LIMB.head,gear,tone:TONE.hair,weight:p=>[step(1.36,1.52,p[1]),0,0],n,c,cuts:[1,.5,.3],least:[4,4]})
  if(tie)skin({at:tube([along(list,.8),along(list,.86),along(list,.92)],v=>.012+.016*abs(v-.5)*2,.7),across:8,down:2,limb:LIMB.head,gear,tone:TONE.upper,weight:()=>[0,0,0],cuts:[1,.6,.5]})}
 plait([[0,1.585,-.088],[0,1.545,-.1],[.004,1.46,-.108],[.006,1.34,-.134],[.004,1.22,-.137],[.002,1.1,-.128],[0,1.04,-.126]],GEAR.plait,room('plait'))
 for(const s of [1,-1])plait([[s*.066,1.575,-.05],[s*.082,1.535,-.04],[s*.088,1.47,-.018],[s*.09,1.43,.05],[s*.078,1.36,.13],[s*.072,1.28,.156]],GEAR.twoPlaits,room('plait'),true)}
{const c=inkRoom('bun'),twist=(u,v)=>.5+.5*sin(u*2*PI*3+v*15+2*noise(u*9,v*9));fill(c,INK,4,(u,v)=>{const g=.45+.75*twist(u,v)*(.6+.8*noise(u*70,v*50));return [sRGB(.5*g),sRGB(.5*g),sRGB(.5*g),1]})
 const ballAt=k=>(u,v)=>{const a=v*PI,[x,y]=round_(u),r=1+k*(twist(u,v)-.5);return [x*sin(a)*.041*r,1.6+y*sin(a)*.041*r,-.102-cos(a)*-.034*r*-1]}
 skin({at:ballAt(0),fine:ballAt(.1),across:14,down:9,limb:LIMB.head,gear:GEAR.bun,tone:TONE.hair,weight:()=>[1,0,0],n:room('bun'),c,cuts:[1,.5,.4],least:[5,3]})}
{const c=inkRoom('hairLong'),shape=q=>min(bareHead(q)-.011,torso(q,true)-.02),lock=(u,v)=>clamp(.5+1.6*(rough(u*26+sin(v*5)*.8,v*2.2,6)-.5)+.5*(noise(u*120,v*6)-.5)),ang=u=>{const t=(u-.5)*2;return .5+(t*.34)}
 const grid=k=>(u,v)=>{const a=ang(u)+.5,y=mix(1.665,1.2,v),[c,s]=round_(a),d=[c,0,s];let t=.2;for(let i=0;i<40;i++){const h=shape(add([0,y,-.01],d,t));if(h<.0002)break;t-=h*.8}const w=step(1.52,1.44,y);return add([0,y,-.01],[c,0,s*mix(1,.95,w)],max(t,mix(.06,.085,w))+k*(lock(u,v)-.5))}
 fill(c,INK,4,(u,v)=>{const g=.3+1.15*lock(u,v);return [sRGB(.5*g),sRGB(.5*g),sRGB(.5*g),COVER(step(.0,.03,1-v-.12*rough(u*40,1,2)-.1*pow(abs(u*2-1),3))*step(0,.02,min(u,1-u)-.02*noise(v*60)))]})
 const U=90,V=70,P=new Float64Array(U*(V+1)*3);for(let j=0;j<=V;j++)for(let i=0;i<U;i++)P.set(grid(0)(i/(U-1),j/V),(j*U+i)*3);const at=sheet(calm({U,V,wrap:false,P},6)),Q=new Float64Array(U*(V+1)*3);for(let j=0;j<=V;j++)for(let i=0;i<U;i++)Q.set(grid(.005)(i/(U-1),j/V),(j*U+i)*3)
 skin({at,fine:sheet({U,V,wrap:false,P:Q}),across:16,down:12,wrap:false,limb:LIMB.head,gear:GEAR.hairLong,tone:TONE.hair,weight:p=>[step(1.38,1.52,p[1]),0,0],n:room('hairLong'),c,cuts:[1,.5,.3]})}
// ---------------------------------------------------------------- arms and hands
// Hand measures are along the fingers, towards the thumb, and out of the palm.
const THUMB=unit(add([0,0,1],FORE,-FORE[2])),PALM=cross(FORE,THUMB),inHand=(a,b,c)=>add(add(add(WRIST,FORE,a),THUMB,b),PALM,c),GRIP=inHand(.088,.004,.016)
const pair=make=>{for(const s of [1,-1])make(s,at=>(u,v)=>{const p=at(s>0?u:1-u,v);return [p[0]*s,p[1],p[2]]})}
const HAND={x:C.hand[0]+3,y:C.hand[1]+3,w:44,h:74},PALMS={x:C.hand[0]+51,y:C.hand[1]+3,w:42,h:74}
fill(HAND,INK,4,(u,v)=>{let k=[1,1,1].map(q=>q*(1+.18*(noise(u*9,v*12)-.5)));const by=(t,w)=>{for(let i=0;i<3;i++)k[i]*=mix(1,t[i],clamp(w))},back=bell(u-.75,.2);by([1.35,1.22,1.16],bell(u-.25,.2)*.9);for(const j of [.1,.4,.68])by([.72,.68,.66],back*(bell(v-j,.05)*.6+.5*bell(((v-j)*60)%1,.3)*bell(v-j,.03)));for(const j of [.38,.67])by([.72,.64,.6],bell(u-.25,.18)*bell(v-j,.012))
 const n=step(.15,.12,abs(u-.75))*step(.83,.85,v)*step(.985,.965,v);by([1.5,1.3,1.28],n);by([.5,.45,.45],step(.19,.15,abs(u-.75))*step(.8,.83,v)*(1-n)*step(1,.98,v)*.7);return [...k.map(q=>sRGB(clamp(q*.5))),1]})
fill(PALMS,INK,4,(u,v)=>{let k=[1,1,1].map(q=>q*(1+.2*(rough(u*7,v*9)-.5)));const by=(t,w)=>{for(let i=0;i<3;i++)k[i]*=mix(1,t[i],clamp(w))};by([1.38,1.22,1.15],bell(u-.5,.17)*step(.05,.2,v));for(const [a,b] of [[.45,.5],[.62,-.35],[.78,.2]])by([.7,.6,.56],bell(u-.5,.14)*bell(v-a-(u-.5)*b,.012));const t=abs(u-.5)*2;if(t>.55)by([.82,.8,.8],bell(((u*4.6)%1)-.5,.13)*step(.35,.8,v)*.8);return [...k.map(q=>sRGB(clamp(q*.5))),1]})
{
 const thick=rows([[-.06,.0475,.046,0],[.04,.0505,.047,0],[.12,.0475,.045,0],[.2,.0425,.041,0],[.28,.0385,.04,0],[.33,.0405,.0395,0],[.4,.036,.035,0],[.47,.0285,.028,0],[.515,.0235,.027,0],[.54,.022,.0275,0]])
 pair((s,m)=>{const at=m((u,v)=>{const t=mix(.1,.54,v),[a,b]=thick(t),[x,z]=round_(u),c=t<0?add(SHOULDER,ARM,t):armLine(t);return add(add(c,OVER,x*a*(t<0?step(-.055,-.02,t):1)),[0,0,1],z*b)});skin({at,flip:facing(at,inArm(s)),s,across:12,down:18,limb:LIMB.arm,tone:TONE.skin,weight:armWeight,least:[4,4]})})
 const palm=rows([[-.02,.0265,.0195,0],[.0,.0285,.019,0],[.03,.0365,.0185,.0005],[.06,.0415,.0165,.0005],[.085,.0415,.0135,0],[.1,.037,.01,0],[.108,.012,.004,0]]),mitt=rows([[-.02,.026,.02,0],[.03,.038,.0185,0],[.09,.041,.014,.002],[.15,.036,.0115,.012],[.178,.016,.006,.022]])
 const loft=(f,a,b)=>(u,v)=>{const t=mix(a,b,v),[w,h,o]=f(t),[x,z]=round_(u,2.5);return inHand(t,x*w,o+z*h+.004*bell(x-.75,.4)*bell(t-.04,.03)*(z>0?1:0))}
 const held=p=>[1,1,clamp((dot(sub(p,WRIST),FORE)-.07)/.1)]
 pair((s,m)=>skin({at:m(loft(palm,-.02,.108)),s,across:12,down:8,limb:LIMB.arm,tone:TONE.skin,weight:held,c:PALMS,levels:[1,2],cuts:[1,.6,.5],least:[6,4]}))
 pair((s,m)=>skin({at:m(loft(mitt,-.02,.178)),s,across:5,down:3,limb:LIMB.arm,tone:TONE.skin,weight:held,levels:[0],cuts:[1,1,1]}))
 const digit=(list,r)=>tube(list,(v,u)=>r*(1-.22*v)*(1+.07*bell(v-.4,.07)+.05*bell(v-.7,.06))*sqrt(max(.0009,1-pow(max(0,(v-.9)/.1),2))),1)
 const finger=(b,L,r,a=.086,bend=1)=>{const P=[[a-.016,b*.96,.0]];let q=.1*bend,A=a,c=.001;P.push([A,b,c]);for(const [f,t] of [[.25,.16],[.22,.3],[.17,.22],[.16,.22],[.2,.12]]){q+=t*bend;A+=cos(q)*L*f;c+=sin(q)*L*f;P.push([A,b*(1+(A-a)*1.2),c])}return digit(P.map(p=>inHand(...p)),r)}
 for(const [b,L,r,k] of [[.0295,.074,.0089,.9],[.0095,.083,.0092,1],[-.0105,.077,.0088,1.08],[-.0285,.06,.0078,1.2]])pair((s,m)=>skin({at:m(finger(b,L,r,.087,k)),s,across:7,down:9,limb:LIMB.arm,tone:TONE.skin,weight:held,c:HAND,levels:[1,2],cuts:[1,.45,.3],least:[4,4]}))
 const thumb=[[.012,.018,.006],[.034,.034,.013],[.056,.045,.02],[.078,.0505,.026],[.098,.05,.031],[.108,.048,.033]].map(p=>inHand(...p));pair((s,m)=>skin({at:m(digit(thumb,.0125)),s,across:7,down:8,limb:LIMB.arm,tone:TONE.skin,weight:()=>[1,1,.0],c:HAND,levels:[1,2],cuts:[1,.45,.3],least:[4,4]}))
}

// ---------------------------------------------------------------- legs and feet
const ankleX=(z,s=1)=>.094+(z+.012)*.13 // feet turn out a little
{
 const calf=rows([[.0,.030,.034,-.016],[.07,.031,.036,-.016],[.1,.0325,.036,-.013],[.17,.036,.039,-.014],[.28,.048,.05,-.019],[.37,.0525,.0565,-.018],[.45,.05,.052,-.006],[.5,.052,.054,.001],[.55,.056,.057,.001],[.66,.068,.07,.0]])
 const shin=(hi,lo,k=1)=>(u,v)=>{const y=mix(hi,lo,v),[a,b,c]=calf(y),[x,z]=round_(u);return [.093+x*a*k,y,c+z*b*k]},legs=p=>[1,step(.56,.42,p[1]),step(.13,.05,p[1])]
 pair((s,m)=>skin({at:m(shin(.66,.05)),s,across:13,down:15,limb:LIMB.leg,gear:GEAR.bareLegs,tone:TONE.skin,weight:legs,least:[4,4]}))
 const foot=rows([[-.078,.008,.018,.0],[-.07,.021,.04,0],[-.05,.0315,.062,0],[-.02,.0335,.088,0],[.01,.0345,.087,0],[.05,.0375,.066,0],[.09,.0435,.05,0],[.12,.046,.038,0],[.145,.044,.029,0],[.162,.036,.021,0],[.17,.01,.008,0]])
 const last=rows([[-.088,.006,.02,0],[-.082,.022,.045,0],[-.065,.0345,.07,0],[-.03,.0385,.086,0],[.0,.0395,.092,0],[.03,.0405,.086,0],[.07,.045,.07,0],[.11,.0505,.054,0],[.15,.0485,.045,0],[.172,.042,.039,0],[.187,.031,.032,0],[.195,.018,.025,0],[.199,.004,.016,0]])
 const ends=v=>mix(v,.5-.5*cos(PI*v),.75),shut=v=>v<.001||v>.999?.04:1,loft=(f,a,b,lift,M)=>(u,v)=>{const t=mix(a,b,ends(v)),[w,h]=f(t).map(q=>q*shut(v)),[x,y]=round_(u,M);return [ankleX(t)+x*w,lift+(y<0?y*.16*h*(h<.03?1:.6)+.1*h:y*h*.9+.1*h)+.0,t]},stand=()=>[1,1,1]
 const flat=g=>(u,v)=>{const p=g(u,v);return [p[0],max(.0,p[1]),p[2]]}
 pair((s,m)=>{const at=m(flat(loft(last,-.088,.199,.004,2.4)));skin({at,s,across:12,down:13,limb:LIMB.leg,gear:GEAR.shoe,tone:TONE.shoe,weight:stand,least:[5,5],flip:facing(at,[s*ankleX(.05),.03,.05])})
  const sock=m(shin(.165,.06,1.24));skin({at:sock,s,across:10,down:2,limb:LIMB.leg,gear:GEAR.shoe,tone:TONE.sock,weight:legs,levels:[1,2]})})
 const LIFT=.014;pair((s,m)=>{const at=m((u,v)=>{const p=loft(foot,-.078,.17,LIFT,2.3)(u,v);return [p[0],max(LIFT,p[1]),p[2]]});skin({at,s,across:11,down:10,limb:LIMB.leg,gear:GEAR.sandal,tone:TONE.skin,weight:stand,least:[5,4],flip:facing(at,[s*ankleX(.05),.03,.05])})
  const stub=m(shin(.19,.06));skin({at:stub,s,across:9,down:3,limb:LIMB.leg,gear:GEAR.sandal,tone:TONE.skin,weight:legs,levels:[1,2]})
  for(const [x,r,z] of [[-.0265,.0125,.192],[-.0065,.0092,.191],[.009,.0086,.184],[.0235,.0082,.175],[.0365,.0082,.163]]){const list=[[x*.96,.016,z-.05],[x,.0155,z-.03],[x,.013,z-.014],[x,.0095,z]].map(([a,b,c])=>[ankleX(c)+a,b+LIFT,c]),toe=m((u,v)=>{const p=along(list,v),[a,b]=round_(u),k=r*sqrt(max(.01,1-pow(max(0,(v-.72)/.28),2)));return [p[0]+a*k,max(LIFT,p[1]+b*k*.85),p[2]]});skin({at:toe,s,across:6,down:5,limb:LIMB.leg,gear:GEAR.sandal,tone:TONE.skin,weight:stand,levels:[2],flip:facing(toe,[s*(ankleX(z-.02)+x),.012+LIFT,z-.02])})}
  const sole=rows([[-.09,.01,0,0],[-.082,.026,0,0],[-.05,.0385,0,0],[.02,.039,0,0],[.09,.047,0,0],[.14,.05,0,0],[.175,.045,0,0],[.195,.032,0,0],[.205,.017,0,0],[.208,.004,0,0]]),slab=m((u,v)=>{const t=mix(-.09,.208,ends(v)),[w]=sole(t),[x,y]=round_(u,5);return [ankleX(t)+x*w*shut(v),.008+y*.0075*shut(v),t]});skin({at:slab,s,across:6,down:10,limb:LIMB.leg,gear:GEAR.sandal,tone:TONE.ink,weight:stand,least:[4,4],flip:facing(slab,[s*ankleX(.05),.008,.05])})
  for(const [z,w,k] of [[.098,.034,1],[.05,.016,1.0]]){const strap=m((u,v)=>{const t=z+(u-.5)*w-abs(v-.5)*.02,[a,h]=foot(t),q=PI*v;return [ankleX(t)+a*1.1*sign(cos(q))*pow(abs(cos(q)),.85),LIFT+.1*h+h*.9*1.07*pow(sin(q),.85)+.001,t]});skin({at:strap,s,wrap:false,across:1,down:8,limb:LIMB.leg,gear:GEAR.sandal,tone:TONE.ink,weight:stand,levels:[1,2],flip:facing(strap,[s*ankleX(z),.02,z])})}})
}

// ---------------------------------------------------------------- what people wear on top and carry
// Moves a point out until it lies at least off away from a shape.
const outside=(p,shape,off)=>{for(let i=0;i<6;i++){const d=shape(p)-off;if(d>=-.0002)break;p=add(p,slope(shape,p,.003),-d)}return p}
const BUST=p=>BODY[1](p)-.02,CHEST=p=>BODY[0](p)-.018
const ribbon=(points,width,across_,shape,off,wave=()=>0)=>(u,v)=>{const p=along(points,v),w=along(across_,v),q=outside(add(p,w,(u-.5)*width(v)),shape,off);return wave?add(q,slope(shape,q,.004),wave(u,v)):q}
{ // Shirt collar: a short stand and two points that lie on the chest.
 const ring=(u,y,k)=>{const a=(.045+.91*u),[x,z]=round_(a),t=clamp((1.5-y)/.05);return [x*(.0605+.026*t*k),y,-.008+z*(.0615+.018*t*k)-.012*t*(1-a)*0]},back=u=>1-abs(u-.5)*0
 const front=u=>{const a=abs((.045+.91*u)-.5)*2;return step(.45,.06,a)},topY=u=>{const a=(.045+.91*u);return 1.503-.022*front(u)-.0*a}
 // u starts at the back opening in round_, so turn it half way: the gap belongs at the front.
 const spin=f=>(u,v)=>{const a=(.53+.94*u)%1,d=abs(a-.5)*2,point=step(.35,.07,d),y=mix(1.502-.026*step(.6,.0,d),1.466-.026*point-.012*step(.6,0,d),v),[x,z]=round_(a),r=f(v,d);return [x*(.0595+r),y,-.01+z*(.0605+r)+.006*step(.5,0,d)]}
 const flap=spin((v,d)=>.003+mix(.0215,.0095,step(.05,.6,d))*pow(v,.8)),stand=spin((v)=>-.001+.003*v);skin({at:flap,wrap:false,across:20,down:3,limb:LIMB.body,gear:GEAR.collar,tone:TONE.upper,least:[1,2],flip:facing(flap,[0,1.45,-.01])});skin({at:stand,wrap:false,across:14,down:1,limb:LIMB.body,gear:GEAR.collar,tone:TONE.upper,levels:[2],flip:!facing(stand,[0,1.48,-.01])})
}
{ const FRONT=[[...SHOULDERS,[1.28,.183,.121,.003],[1.16,.178,.126,.006],[1.09,.173,.124,.005],[1.03,.165,.118,.003],[.95,.165,.118,.003]],[...SHOULDERS_W,[1.28,.158,.122,.01],[1.22,.15,.123,.014],[1.15,.141,.11,.008],[1.08,.142,.104,.003],[.95,.17,.12,-.006]]].map(r=>{const f=rows(r);return y=>{const q=f(y);return q[1]+q[2]}}),at=(u,v)=>{const y=v<.06?mix(1.474,1.446,v/.06):mix(1.446,1.02,(v-.06)/.94),w=v<.06?mix(.036,.026,v/.06):mix(.03,.078,step(0,.85,v))*(v>.94?(1-v)/.06+.02:1),x=(u-.5)*w,z=(y>1.46?.052:max(FRONT[0](y),FRONT[1](y)))+.008;return [x,y,z+.004*cos((u-.5)*PI)]};skin({at,wrap:false,across:2,down:14,limb:LIMB.body,gear:GEAR.tie,tone:TONE.extra,weight:bodyWeight,cuts:[1,1,.5],least:[2,4],flip:facing(at,[0,1.2,0])}) }
skin({at:(u,v)=>{const [x,z]=round_(u,2.25);return [x*(.1615+.002*sin(v*PI)),1.05-.036*v,.001+z*(.1165+.002*sin(v*PI))]},across:26,down:2,limb:LIMB.body,gear:GEAR.belt,tone:TONE.ink,weight:bodyWeight})
{ // The loose end of a saree: pleated across the chest, over the left shoulder and down the back.
 const path_=[[-.15,.98,.03],[-.1,1.04,.11],[-.03,1.15,.15],[.045,1.28,.155],[.095,1.4,.1],[.112,1.475,.0],[.115,1.4,-.11],[.112,1.25,-.135],[.11,1.05,-.145],[.108,.85,-.17],[.106,.66,-.18]],wide=[[.5,-.86,0],[.62,-.78,0],[.78,-.62,0],[.85,-.5,0],[.95,-.2,0],[1,0,.05],[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0]].map((w,i)=>i>5?[1,0,0]:w)
 const width=rows([[0,.16,0,0],[.15,.26,0,0],[.3,.27,0,0],[.42,.17,0,0],[.5,.105,0,0],[.6,.13,0,0],[1,.24,0,0]]),pleats=(u,v)=>.0045*sin(u*2*PI*6)*mix(.35,1,bell(v-.5,.2))+.006*soft(u*4,v*7,2),at=ribbon(path_,v=>width(v)[0],wide,BUST,.012,(u,v)=>.0015*sin(u*2*PI*3)),fine=ribbon(path_,v=>width(v)[0],wide,BUST,.012,pleats)
 skin({at,fine,wrap:false,across:10,down:26,limb:LIMB.body,gear:GEAR.pallu,tone:TONE.lower,weight:p=>[step(.95,1.3,p[1]),0,0],n:room('pallu'),flip:facing(at,p=>[p[0]*.6,p[1]-.02,-.01]),shade:(u,v,h)=>clamp(1+h*70,.45,1)})
}
{ // Headscarf: a hood round the face and a cape over the shoulders.
 const hood=q=>smin(smin(bareHead(q)-.0125,ball(q,[0,1.59,-.088],[.05,.05,.04]),.05),rod(q,[0,1.56,-.02],[0,1.475,-.022],.07,.082),.05),O=[0,1.6,.0],rim=t=>{const c=cos(t),s=sin(t);return s>0?mix(1.02,.98,s):mix(1.02,.92,-s)},fold=(u,v)=>.005*ridge(u*9,v*3.5,2)*step(.03,.2,v)*step(.1,.35,abs(u-.25))+.006*loop(q=>soft(q,v*3,1),u,8)*step(.03,.3,v)
 const ray=(u,v)=>{const t=2*PI*u,f=mix(rim(t),PI,v),d=[cos(t)*sin(f),sin(t)*sin(f),cos(f)];let k=.25;for(let i=0;i<60;i++){const h=hood(add(O,d,k));if(h<.0002)break;k-=h*.75;if(k<.02)break}return [d,k]},store=kept(['hood3',hood,ray,rim,bareHead,headShape],72*41*4,()=>{const a=[];for(let j=0;j<=40;j++)for(let i=0;i<72;i++){const [d,k]=ray(i/72,j/40);a.push(...d,k)}return a}),P=k=>{const a=new Float64Array(72*41*3);for(let j=0;j<=40;j++)for(let i=0;i<72;i++){const q=(j*72+i)*4;a.set(add(O,[store[q],store[q+1],store[q+2]],store[q+3]-.0115*(1-step(0,.1,j/40))+(k?fold(i/72,j/40):0)),(j*72+i)*3)}return sheet({U:72,V:40,wrap:true,P:a})}
 const at=P(0),fine=P(1),HOOD={...room('hijab'),h:112};skin({at,fine,across:26,down:12,cuts:[1,.6,.5],limb:LIMB.head,gear:GEAR.hijab,tone:TONE.extra,weight:headWeight,n:HOOD,flip:facing(at,O),shade:(u,v,h)=>clamp(.9+h*60,.4,1)})
 const over=q=>min(BODY[1](q)-.036,ARMS(q)-.021),cape=k=>(u,v)=>{const [x,z]=round_(u,2),f=(1+z)/2,y=mix(1.51,mix(1.34,1.27,f),pow(v,.9))-.0*x;let d=.3;for(let i=0;i<50;i++){const h=over([x*d,y,-.012+z*d]);if(h<.0004)break;d-=h*.75;if(d<.07)break}d=max(d,mix(.078,.09,v))+(k?.011*soft(u*12,v*2.4,3)*v+.007*ridge(u*8,v*2+u*2,4)*step(0,.3,v):0);return [x*d,y,-.012+z*d]},C0=sheet(calm({U:72,V:24,wrap:true,P:Float64Array.from({length:25},(_,j)=>Array.from({length:72},(_,i)=>cape(0)(i/72,j/24))).fill?(()=>{const a=new Float64Array(72*25*3);for(let j=0;j<=24;j++)for(let i=0;i<72;i++)a.set(cape(0)(i/72,j/24),(j*72+i)*3);return a})():0},6)),base=cape(0),C1=(u,v)=>{const p=C0(u,v),q=cape(1)(u,v),b=base(u,v);return add(p,sub(q,b))}
 const low=room('hijab');skin({at:C0,fine:C1,across:26,down:7,limb:LIMB.body,gear:GEAR.hijab,tone:TONE.extra,weight:bodyWeight,n:{...low,y:low.y+118,h:low.h-118},flip:facing(C0,p=>[p[0]*.3,p[1]-.05,-.01]),shade:(u,v,h)=>clamp(1+h*50,.4,1)})
}
{ // Cap with a peak.
 const at=(u,v)=>{const p=cast(bareHead,u,crown(v)*.3),near=step(0,.3,v),N=unit(add([0,1-near,0],slope(bareHead,p),max(.001,near)));return add(p,N,.0125+.002*step(.0,.5,v)-.0012*near*pow(abs(sin(u*PI*6)),8))},peak=(u,v)=>{const a=(u-.5)*1.75,r=.098+.066*v*pow(cos(a*.88),.6);return [sin(a)*r*.84,1.655-.012*v-.022*pow(abs(a)/.87,2)-.002,-.004+cos(a)*r]}
 skin({at,across:20,down:7,limb:LIMB.head,gear:GEAR.cap,tone:TONE.extra});skin({at:peak,wrap:false,across:8,down:2,limb:LIMB.head,gear:GEAR.cap,tone:TONE.extra,least:[3,1],flip:facing(peak,p=>[p[0],p[1]-1,p[2]])});const under=(u,v)=>add(peak(u,v),[0,-.003,0]);skin({at:under,wrap:false,across:8,down:1,limb:LIMB.head,gear:GEAR.cap,tone:TONE.ink,least:[3,1],levels:[1,2],flip:facing(under,p=>[p[0],p[1]+1,p[2]])})
}
// Things held in a hand hang or stand upright whatever the arm does.
const held=()=>[1,1,1],thin=(list,r,o)=>{const at=tube(list,()=>r);skin({at,across:5,down:max(2,list.length*2),limb:LIMB.held,weight:held,tone:TONE.ink,cuts:[1,.7,.6],least:[3,1],...o})}
{ const G=[-GRIP[0],GRIP[1],GRIP[2]],A=unit([.17,.86,-.16]),X=unit(cross(A,[0,0,1])),Z=cross(X,A),H=.84,at=k=>(u,v)=>{const q=u*8,f=q-floor(q),n=(floor(q)+f)/8*2*PI,flat=cos(PI/8)/cos((f-.5)*PI/4),r=.47*v*mix(1,flat,.75*v)*(1-.03*v*(1-pow(abs(f-.5)*2,2))),h=.15*(1-v*v*.92)-.012*v*(1-pow(abs(f-.5)*2,2))*0;return add(add(add(G,A,H-.15+h-k),X,-cos(n)*r),Z,-sin(n)*r)},C=add(G,A,H-.4)
 const o={across:32,down:5,limb:LIMB.held,s:-1,gear:GEAR.umbrella,tone:TONE.extra,weight:held,cuts:[1,.5,.25],least:[8,2]};skin({at:at(0),...o,flip:facing(at(0),C)});skin({at:at(.003),...o,flip:!facing(at(.003),C)})
 thin([add(G,A,-.02),add(G,A,.4),add(G,A,H-.01)],.0045,{s:-1,gear:GEAR.umbrella});thin([add(G,A,-.075),add(G,A,-.05),add(G,A,0),add(G,A,.05)],.0115,{s:-1,gear:GEAR.umbrella}) }
{ const G=GRIP,f=rows([[0,.012,.118,0],[.03,.03,.124,0],[.12,.048,.13,0],[.24,.056,.13,0],[.3,.05,.126,0],[.318,.03,.1,0],[.32,.002,.002,0]]),at=k=>(u,v)=>{const t=v*.32,[a,b]=f(t),[x,z]=round_(u,3.2),w=k?.012*soft(u*7,v*5,1)+.006*ridge(u*6,v*6,2):0;return [G[0]+x*(a+w),G[1]-.13-t,G[2]+z*(b+w)]}
 skin({at:at(0),fine:at(1),across:14,down:8,low:v=>v<.75?v/.75*.985:.985+(v-.75)*.06,cuts:[1,.5,.5],limb:LIMB.held,gear:GEAR.bag,tone:TONE.extra,weight:held,n:{...room('backpack'),h:58},least:[4,4]});for(const x of [-.014,.014])thin([[G[0]+x,G[1]-.14,G[2]-.055],[G[0]+x*.5,G[1]-.05,G[2]-.03],[G[0],G[1]+.004,G[2]],[G[0]+x*.5,G[1]-.05,G[2]+.03],[G[0]+x,G[1]-.14,G[2]+.055]],.0045,{gear:GEAR.bag,tone:TONE.extra}) }
{ const f=rows([[0,.06,.03,0],[.02,.1,.055,0],[.08,.132,.072,0],[.2,.142,.082,0],[.34,.145,.086,0],[.42,.135,.07,0],[.44,.09,.04,0],[.445,.01,.01,0]]),at=k=>(u,v)=>{const t=v*.445,[a,b]=f(t),[x,z]=round_(u,3.6),pocket=.03*step(-.55,-.8,z)*step(.19,.215,t)*step(.43,.4,t)*step(.95,.8,abs(x)),seam=k?-.004*bell(t-.135,.004)-.004*bell(t-.2,.004)*(z<-.6?1:0)-.005*bell(abs(x)-.93,.03)+.008*soft(u*9,v*6,1):0;return [x*(a+seam),1.415-t,-.2+z*(b+seam)-pocket]}
 skin({at:at(0),fine:at(1),across:20,down:13,limb:LIMB.body,gear:GEAR.backpack,tone:TONE.extra,weight:()=>[1,0,0],n:{...room('backpack'),y:room('backpack').y+64,h:58},least:[6,4]})
 for(const s of [1,-1]){const list=[[.07,1.4,-.14],[.095,1.46,-.06],[.108,1.462,.02],[.112,1.37,.11],[.13,1.24,.13],[.165,1.13,.06],[.15,1.06,-.08],[.12,1.02,-.15]].map(p=>[p[0]*s,p[1],p[2]]),w=[[1,0,0],[1,-.2,0],[1,-.3,0],[1,0,0],[.95,0,-.3],[.3,.3,-1],[-.4,1,-.4],[0,1,0]].map(q=>{const k=unit(q);return [k[0]*s,k[1],k[2]]}),at=ribbon(list,v=>v<.6?.043:.028,w,q=>min(CHEST(q)-.008,BODY[1](q)-.034,ARMS(q)-.012),.015);skin({at,wrap:false,across:2,down:16,limb:LIMB.body,gear:GEAR.backpack,tone:TONE.extra,weight:()=>[1,0,0],cuts:[1,1,.5],least:[1,6],flip:facing(at,p=>[p[0]*.5,p[1]-.04,-.01])})} }
{ const at=(u,v)=>{const [x,z]=round_(u,6),a=mix(-.072,.072,v),e=v<.001||v>.999?.02:1;return inHand(.1+a,.006+x*.035*e,.021+z*.0042*e)},m=(u,v)=>{const p=at(1-u,v);return [-p[0],p[1],p[2]]};skin({at:m,s:-1,across:8,down:3,low:v=>v<.4?v*.01:v>.6?1-(1-v)*.01:.5,limb:LIMB.arm,gear:GEAR.phone,tone:TONE.ink,weight:()=>[1,1,0],cuts:[1,.5,.5],least:[4,3]}) }
{ // A low wall to sit on, long enough for two.
 const top=.813,box=(u,v)=>{const [x,z]=round_(u,14),t=v<.12?v/.12:1,y=v<.12?top:v<.3?mix(top,top-.07,(v-.12)/.18):mix(top-.07,top-.52,(v-.3)/.7),o=v>.1&&v<.3?.02:0;return [x*(.95+o)*t,y,-.13+z*(.16+o)*t]};skin({at:box,across:24,down:9,low:v=>[0,.1,.12,.13,.28,.3,.31,.5,.75,1][round(v*9)],limb:LIMB.ground,gear:GEAR.seat,tone:TONE.stone,weight:()=>[0,0,0],cuts:[1,1,1],least:[12,9]}) }
// ---------------------------------------------------------------- write the files
function png(file,data,channels){
 const raw=Buffer.alloc((SIZE*channels+1)*SIZE),crcs=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^c>>>1:c>>>1;crcs[n]=c>>>0}
 const crc=b=>{let c=0xffffffff;for(const v of b)c=crcs[(c^v)&255]^c>>>8;return (c^0xffffffff)>>>0},chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(8+b.length);o.writeUInt32BE(d.length,0);b.copy(o,4);o.writeUInt32BE(crc(b),4+b.length);return o}
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE*channels;x++)raw[y*(SIZE*channels+1)+1+x]=clamp(data[y*SIZE*channels+x])*255+.5
 const head=Buffer.alloc(13);head.writeUInt32BE(SIZE,0);head.writeUInt32BE(SIZE,4);head[8]=8;head[9]=channels===4?6:2
 fs.writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(raw,{level:3})),chunk('IEND',Buffer.alloc(0))]))
}
const parts=[],info={levels:LEVELS.map(L=>({v:L.p.length/3,i:L.i.length}))}
for(const L of LEVELS)parts.push(Int16Array.from(L.p,v=>round(v*16000)),Int16Array.from(L.n,v=>round(v*32000)),Uint16Array.from(L.a.flatMap((v,i)=>i%2?[L.a[i-1],v,L.b[i-1],L.b[i]]:[]),v=>round(v*65535)),Uint16Array.from(L.w),Uint16Array.from(L.i))
const text=Buffer.from(JSON.stringify(info).padEnd(252,' '));fs.writeFileSync(OUT+'people.bin',gzipSync(Buffer.concat([Buffer.from(Uint32Array.of(252).buffer),text,...parts.map(a=>Buffer.from(a.buffer))]),{level:9}))
for(let i=0;i<SIZE*SIZE;i++){DIR[i*3]=DIR[i*3]*.5+.5;DIR[i*3+1]=DIR[i*3+1]*.5+.5}
png(KEEP+'/dir.png',DIR,3);png(KEEP+'/ink.png',INK,4)
const packed=spawnSync('python',['-c','import sys;from PIL import Image as I;k,o=sys.argv[1:];I.open(k+"/dir.png").save(o+"people-n.jpg",quality=88,subsampling=0);I.open(k+"/ink.png").save(o+"people.webp",quality=86,method=6,exact=True)',KEEP,OUT],{stdio:'inherit'});if(packed.status)throw Error('could not pack the pictures')
console.log(info.levels.map(l=>l.v+' points '+l.i/3+' triangles').join(', '),['people.bin','people.webp','people-n.jpg'].map(f=>round(fs.statSync(OUT+f).size/1024)+' KB').join(' '))
if(process.argv.includes('--count')){const names=Object.fromEntries(Object.entries(GEAR).map(([k,v])=>[v,k]));for(const g in names)console.log(names[g].padEnd(12),LEVELS.map(L=>{let n=0;for(let i=0;i<L.i.length;i+=3)if((L.w[L.i[i]*4]>>4&63)==g)n++;return String(n).padStart(6)}).join(''))}
