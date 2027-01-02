// Draws every leaf, flower and blade of grass in code onto one sheet. Run by leaves.py, which packs the sheet for the game.
// Leaves lie over each other and shade the ones below, which is what makes a bough look deep instead of cut from paper.
// Red: light and dark. Green and blue: which way each leaf tips. Alpha: the outline.
import {SHEET,SIZE,WIDE} from './leaf-sheet.js'
const {sin,cos,abs,min,max,floor,round,sqrt,PI,exp,hypot,pow}=Math

function drawSheet(){
 const S=SIZE,Q=WIDE,tone=new Float32Array(Q*S).fill(.42),nx=new Float32Array(Q*S),ny=new Float32Array(Q*S),a=new Float32Array(Q*S),deep=new Float32Array(Q*S)
 const edge=new Float32Array(50);let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647
 const mix=(u,v,t)=>u+(v-u)*t,clamp=v=>min(1,max(0,v))
 // One leaf. x, y: its foot in the piece (0 to 1). angle: 0 points up. len, wide: as shares of the piece height.
 function leaf([L,B,W,H],x,y,angle,len,wide,{shape=t=>pow(sin(PI*pow(t,.8)),.75),light=.5,fold=.5,tip=[0,0],bend=0,veins=0,rib=.16,wrap=false,curl=.3,cut=null,z=.5}={}){
  const X=L*Q,Y=B*S,w=W*Q,h=H*S,c=cos(angle),s=sin(angle),l=len*h,half=wide*h*.5,px=X+x*w,py=Y+y*h,far=l+half+abs(bend)*l
  const x0=max(wrap?-1e9:X+1,floor(px+min(0,s*l)-half-abs(bend)*l-2)),x1=min(wrap?1e9:X+w-2,px+max(0,s*l)+half+abs(bend)*l+2),y0=max(Y+(wrap?0:1),floor(py+min(0,c*l)-half-abs(bend)*l-2)),y1=min(Y+h-2,py+max(0,c*l)+half+abs(bend)*l+2)
  for(let i=0;i<50;i++)edge[i]=half*shape(min(1,i/48))
  // Each row only visits the slanted band the leaf can cover.
  const room=half+1+abs(bend)*l,clip=(k,a,b,lo,hi)=>{if(abs(k)<1e-6)return a>=lo&&a<=hi?b:null;const u=(lo-a)/k,v=(hi-a)/k;return [max(b[0],min(u,v)),min(b[1],max(u,v))]}
  for(let j=y0;j<=y1;j++){const dy=j+.5-py;let span=clip(s,dy*c,[x0-px,x1-px+1],0,l);span=span&&clip(c,-dy*s,span,-room,room);if(!span)continue
  for(let i=max(x0,floor(span[0]+px-.5)),last=min(x1,floor(span[1]+px+.5));i<=last;i++){
   const dx=i+.5-px,t=(dx*s+dy*c)/l;if(t<0||t>1)continue
   const q=dx*c-dy*s-bend*l*t*t,f=t*48|0,e=edge[f]+(edge[f+1]-edge[f])*(t*48-f),space=e-abs(q);if(space<-.6)continue
   let cover=min(1,space+.6);if(cut)cover*=cut(t,q/max(e,1));if(cover<=.01)continue
   const k=wrap?floor(j)*Q+X+((i-X)%w+w)%w:j*Q+i,v=q/max(e,1),ridge=q/max(1.1,half*.07),mid=1/(1+ridge*ridge*(1+ridge*ridge*.5)),side=v<0?-1:1
   let g=light*(1+rib*2.2*mid*(1-t*.6)-.16*v*v+.1*(t-.4));if(veins)g*=1+.07*sin((t*l/h*veins-abs(v)*.9)*PI*2)*(1-mid)
   const across=-side*fold*(1-mid)*(.5+.5*abs(v)),along=(t-.45)*curl,mx=across*c+along*s+tip[0],my=-across*s+along*c+tip[1]
   tone[k]=a[k]<.5&&cover>.02?g:mix(tone[k],g,cover);nx[k]=mix(nx[k],mx,cover);ny[k]=mix(ny[k],my,cover);a[k]=max(a[k],cover);if(cover>.5)deep[k]=z
  }}
 }
 const stalk=(P,x,y,angle,len,wide,light=.36)=>leaf(P,x,y,angle,len,wide,{shape:t=>1-t*.5,light,fold:.3,rib:0,curl:0})
 const wild=k=>[(r()-.5)*k,(r()-.5)*k]
 // Shade between leaves. Each leaf has a height (deep), so a leaf under others, or just below one, turns dark.
 function relief([L,B,W,H],{under=2.2,cast=.5,reach=[.018,.06],mean=.42}={}){
  const X=L*Q,Y=B*S,w=W*Q/2,h=H*S/2,z=new Float32Array(w*h),sum=new Float32Array((w+1)*(h+1)),out=new Float32Array(w*h) // worked out at half size
  for(let j=0;j<h;j++){let row=0;for(let i=0;i<w;i++){const k=(Y+j*2)*Q+X+i*2,v=z[j*w+i]=max(deep[k],deep[k+1],deep[k+Q],deep[k+Q+1]);row+=v;sum[(j+1)*(w+1)+i+1]=sum[j*(w+1)+i+1]+row}}
  const near=max(1,round(reach[0]*h)),far=max(2,round(reach[1]*h)),up=[.01,.02,.035].map(v=>max(1,round(v*h)));let total=0,n=0
  const mid=(i,j,o)=>{const x0=max(0,i-o),x1=min(w,i+o+1),y0=max(0,j-o)*(w+1),y1=min(h,j+o+1)*(w+1);return (sum[y1+x1]-sum[y0+x1]-sum[y1+x0]+sum[y0+x0])*(w+1)/((x1-x0)*(y1-y0))}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const d=z[j*w+i];let over=0;for(const o of up)if(j+o<h)over=max(over,z[(j+o)*w+min(w-1,i+(o>>1))]-d)
   out[j*w+i]=(1-min(.72,max(0,mid(i,j,near)-d)*under+max(0,mid(i,j,far)-d)*under*.8))*(1-cast*min(1,max(0,(over-.05)*6)))*(.72+.5*d)
  }
  for(let j=0;j<h*2;j++)for(let i=0;i<w*2;i++){const k=(Y+j)*Q+X+i;if(a[k]<.02)continue;tone[k]*=out[(j>>1)*w+(i>>1)];if(a[k]>.5){total+=tone[k];n++}}
  // Every piece ends up equally bright on average, so the tint alone sets the colour.
  const gain=mean*n/total;for(let j=0;j<h*2;j++)for(let i=0;i<w*2;i++){const k=(Y+j)*Q+X+i;if(a[k]>=.02)tone[k]*=gain}
 }
 const outline=()=>{const o=[r()*6.3,r()*6.3,r()*6.3];return g=>.395+.045*sin(g*2+o[0])+.04*sin(g*3+o[1])+.03*sin(g*5+o[2])}
 // A spray of leaves that fills an uneven round patch, dark ones behind, so a bunch never shows a star outline.
 const spray=(P,n,{len,wide,turn,sides,light,veins,shape,fold=.42})=>{
  const rim=outline();for(const g of [-.42,-.16,.1,.38])stalk(P,.5,0,g,.6,.01,.28)
  for(let i=0;i<n;i++){const z=(i+.5)/n,o=r()*6.3,k=sqrt(r())*rim(o),x=.5+k*sin(o)*1.02,y=.5+k*cos(o),out=Math.atan2(x-.5,y+.12)*turn+(r()-.5)*sides,l=len*(.7+.6*r())*(.62+.38*r()),c=cos(out)*l*.5,q=sin(out)*l*.5
   leaf(P,min(.97,max(.03,x-q)),max(.01,y-c),out,min(l,(.985-max(.01,y-c))/max(.3,cos(out))),wide*(.65+.6*r()),{light:light*(.72+.6*r()),tip:wild(1.7),bend:(r()-.5)*.4,veins,fold,shape,z})}
  relief(P)}
 // Leaves in whorls, as on a mango: each whorl fans out from one point and droops.
 const whorls=(P,n,each,{len,wide,light,shape,veins=0,droop=.5,spread=3.9})=>{
  const rim=outline();for(const g of [-.5,-.2,.12,.44])stalk(P,.5,.02,g,.62,.007,.2)
  for(let i=0;i<n;i++){const z=(i+.5)/n,o=r()*6.3,k=sqrt(r())*rim(o)*.94,x=.5+k*sin(o),y=.5+k*cos(o),side=x<.5?-1:1,base=Math.atan2(x-.5,y-.3)*(1-droop)+side*(1.3+r()*1.5)*droop,m=each+floor(r()*4),b=light*(.66+.68*r()),lean=wild(1.1)
   for(let j=0;j<m;j++){const t=(j+.5)/m-.5,g=base+t*spread+(r()-.5)*.4,l=len*(.5+.65*r());if(x+sin(g)*l>.985||x+sin(g)*l<.015||y+cos(g)*l>.985||y+cos(g)*l<.015)continue
    leaf(P,x,y,g,l,wide*(.7+.5*r()),{light:b*(.75+.5*r()),tip:[lean[0]+(r()-.5)*1.2+sin(g)*.35,lean[1]+(r()-.5)*1.2+cos(g)*.35],bend:-Math.sign(sin(g)||1)*(.1+.35*r())*(cos(g)>-.2?-1:1),fold:.42,veins,shape,z:min(1,z+.05*r())})}}
  relief(P)}
 const long=t=>pow(sin(PI*pow(t,.86)),.7)*(1-.25*t),oval=t=>pow(sin(PI*pow(t,.8)),.75)
 // Mango: long leaves. Hedge and climber: short oval ones. Sprig: whorls of narrow leaves. Mass: a whole bough seen from further off.
 spray(SHEET.mango,135,{len:.235,wide:.05,turn:1.25,sides:2,light:.5,veins:16,shape:long})
 whorls(SHEET.sprig,62,5,{len:.165,wide:.036,light:.5,veins:14,droop:.42,shape:long})
 whorls(SHEET.mass,135,5,{len:.088,wide:.02,light:.5,droop:.5,shape:long})
 // Rain tree, neem: small feathers of paired leaflets, scattered so sky shows between them. Plume: a whole bough of them.
 const feathers=(P,n,long,{pairs=8,leaflet=.034,wide=.019,turn=1.2,sides=2.3}={})=>{const rim=outline();for(const g of [-.5,-.2,.08,.42])stalk(P,.5,0,g,.66,.008,.24)
  for(let i=0;i<n;i++){const z=(i+.5)/n,o=r()*6.3,k=sqrt(r())*rim(o),x=.5+k*sin(o),y=.5+k*cos(o),g=Math.atan2(x-.5,y+.1)*turn+(r()-.5)*sides,l=long*(.7+.5*r()),X=min(.9,max(.1,x-sin(g)*l*.5)),Y=min(.88,max(.05,y-cos(g)*l*.5)),b=.5*(.7+.6*r()),lean=wild(1.1),opt={tip:lean,fold:.15,rib:.05,z,shape:t=>pow(sin(PI*clamp(t*.94+.03)),.55)}
   stalk(P,X,Y,g,l,.004,.25);for(let j=0;j<pairs;j++)for(const s of [-1,1]){const t=.1+j/pairs*.88;leaf(P,X+sin(g)*l*t,Y+cos(g)*l*t,g+s*(1.15-.25*t),leaflet*(1+.35*t),wide*(1+.25*t),{...opt,light:b*(.78+r()*.44)})}}
  relief(P)}
 feathers(SHEET.fine,100,.155);feathers(SHEET.plume,185,.1,{pairs:6,leaflet:.02,wide:.012,sides:3})
 spray(SHEET.small,92,{len:.16,wide:.078,turn:1.1,sides:2.6,light:.5,veins:0,shape:oval})
 // A tress that hangs: its foot is the twig, every leaf points to the tip.
 {const P=SHEET.hang;for(const [x,g] of [[.3,-.05],[.5,.03],[.68,.07]])stalk(P,x,0,g,.8,.006,.24)
  for(let i=0;i<120;i++){const z=(i+.5)/120,y=.84*pow(r(),.85),x=.5+(r()-.5)*(.74-.42*y),l=.15*(.65+.55*r());leaf(P,x,y*.98,(x-.5)*.5+(r()-.5)*.95,min(l,.985-y*.98),.033*(.7+.6*r()),{light:.5*(.7+.6*r()),tip:wild(1.7),bend:(r()-.5)*.4,fold:.42,veins:0,shape:long,z})}relief(P)}
 // Leaves with no gaps, for the dark inside of a crown.
 {const P=SHEET.thick,[L,B,W,H]=P;for(let j=B*S;j<(B+H)*S;j++)for(let i=L*Q;i<(L+W)*Q;i++){const k=j*Q+i;tone[k]=.1;a[k]=1;deep[k]=0}
  for(let i=0;i<260;i++){const z=(i+.5)/260,x=.02+r()*.96,y=.02+r()*.9,g=r()*6.3;leaf(P,x,y,g,.15*(.7+.5*r()),.05*(.7+.6*r()),{light:.5*(.6+.8*r()),tip:wild(1.6),bend:(r()-.5)*.4,shape:long,z})}relief(P,{under:2.8})}
 // Broad leaves on stalks: pots and garden shrubs.
 {const P=SHEET.broad;for(let i=0;i<34;i++){const z=(i+.5)/34,g=(r()-.5)*2.5*(1-.35*z),k=.16+r()*.34,x=.5+sin(g)*k*.9,y=.05+cos(g)*k*1.25;stalk(P,.5,0,Math.atan2(x-.5,y),hypot(x-.5,y),.012,.3);leaf(P,x,y,g*1.25+(r()-.5)*.7,min(.34*(.7+.5*r()),.97-y),.125*(.75+.5*r()),{light:.5*(.7+.55*r()),tip:wild(1.5),bend:(r()-.5)*.4,veins:12,fold:.4,shape:oval,z})}relief(P,{under:1.6})}
 // Bougainvillea: papery bracts in threes.
 {const P=SHEET.petals;for(let i=0;i<26;i++){const g=r()*6.3,k=sqrt(r())*.38,x=.5+k*sin(g),y=.5+k*cos(g),o=r()*6.3,l=.34+r()*.32;for(let j=0;j<3;j++)leaf(P,x,y,o+j*2.094+(r()-.5)*.3,.125+r()*.03,.1,{light:l*(.88+r()*.24),tip:wild(1.1),fold:.35,veins:16,rib:.1,shape:t=>pow(sin(PI*pow(t,.72)),.62)})}}
 // A tuft of grass, and a low broad-leaved weed.
 {const P=SHEET.grass;for(let i=0;i<46;i++){const x=.5+(r()-.5)*.42,out=(x-.5)*2.2+(r()-.5)*.7;leaf(P,x,0,out*.55,.5+r()*.46*(1-abs(x-.5)*1.4),.022+r()*.016,{light:.3+r()*.26,bend:out*.28,tip:wild(.8),fold:.4,rib:.05,shape:t=>pow(1-t,.55)})}}
 {const P=SHEET.weed;for(let i=0;i<9;i++)stalk(P,.5+(r()-.5)*.1,0,(i-4)*.2,.35+r()*.3,.014,.34);for(let i=0;i<30;i++){const g=(r()-.5)*1.7,k=.12+r()*.55;leaf(P,.5+sin(g)*k*.62,.03+cos(g)*k*.9,g*1.3+(r()-.5)*1.1,.17+r()*.1,.1+r()*.05,{light:.3+k*.26+r()*.1,tip:wild(1),fold:.3,veins:12,bend:(r()-.5)*.3})}}
 // Single frangipani leaf, and its five-petalled flowers.
 leaf(SHEET.long,.5,.005,0,.985,.44,{light:.47,veins:15,fold:.5,rib:.3,shape:t=>pow(sin(PI*pow(t,1.15)),.62)})
 {const P=SHEET.flower;for(const [x,y,k] of [[.3,.3,.25],[.7,.34,.25],[.5,.7,.27]])for(let j=0;j<5;j++)leaf(P,x,y,j*1.2566+x*3,k,.17,{light:.72+.05*(j%2),fold:.1,rib:-.25,tip:[sin(j*1.2566+x*3)*.5,cos(j*1.2566+x*3)*.5],shape:t=>pow(sin(PI*pow(t,1.25)),.6)})}
 // Flat green for stalks and fruit, and one folded leaflet for palms seen close.
 const fill=([L,B,W,H],f)=>{for(let j=B*S;j<(B+H)*S;j++)for(let i=L*Q;i<(L+W)*Q;i++){const [t,x,y]=f((i+.5-L*Q)/W/Q,(j+.5-B*S)/H/S),k=j*Q+i;tone[k]=t;nx[k]=x;ny[k]=y;a[k]=1}}
 fill(SHEET.plain,(u,v)=>[.47+.05*sin(u*41+sin(v*7)*.8)+.04*sin(u*97+v*9)+.05*sin(v*17+u*5),.12*sin(u*41),0]);fill(SHEET.blade,(u,v)=>{const s=u*2-1,m=exp(-s*s*60);return [.44+.2*m*(1-v)+.05*v+.05*sin(u*46),-Math.sign(s)*.5*(1-m),(v-.4)*.4]})
 // Banana leaf, torn between its side veins.
 {const P=SHEET.banana,tears=[-1,1].map(s=>Array.from({length:11},()=>({at:.1+r()*.84,deep:.25+r()*.6,wide:.003+r()*.011})))
  leaf(P,.5,0,0,.995,.94,{light:.5,veins:0,fold:.42,rib:.34,curl:.15,shape:t=>pow(sin(PI*clamp(t*.985+.008)),.3),cut:(t,v)=>{for(const k of tears[v<0?0:1]){const d=abs(t-k.at-abs(v)*.05);if(abs(v)>1-k.deep&&d<k.wide*(abs(v)-1+k.deep)/k.deep*2)return 0}return 1}})
  const [L,B,W,H]=P.map((v,i)=>v*(i%2?S:Q));for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(B+j)*Q+L+i,v=abs(i/W*2-1);tone[k]*=1+.05*sin(j*.9+v*5)+.05*sin(j*.23+v*2);ny[k]+=.22*sin(j*.16+v*3+sin(j*.05)*3)}}
 // Coconut leaflets hanging side by side from the rib along the lower edge. Left and right edges join up.
 {const P=SHEET.frond,N=19;for(let i=0;i<N;i++){const t=(i+r()*.5)/N;leaf(P,t,0,.16+(r()-.5)*.13,.84+r()*.15,.082+r()*.02,{wrap:true,light:.36+r()*.2,tip:wild(.7),bend:(r()-.5)*.07,fold:.55,rib:.16,shape:t=>min(1,t*5+.35)*pow(1-t*t*t,.9)})}}

 return {tone,nx,ny,a}
}
// Top row first, as pictures are stored: red light and dark, green and blue the tip of each leaf, alpha the outline.
const {tone,nx,ny,a}=drawSheet(),out=Buffer.alloc(WIDE*SIZE*4),b=v=>Math.max(0,Math.min(255,Math.round(v)))
for(let j=0;j<SIZE;j++)for(let i=0;i<WIDE;i++){const k=j*WIDE+i,o=((SIZE-1-j)*WIDE+i)*4;out[o]=b(tone[k]*255);out[o+1]=b(nx[k]*127.5+127.5);out[o+2]=b(ny[k]*127.5+127.5);out[o+3]=b(a[k]*255)}
process.stdout.write(out)
