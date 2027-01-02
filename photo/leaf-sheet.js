// Draws every leaf, flower and blade of grass in code onto one sheet, so no picture file is needed.
// Red: light and dark. Green and blue: which way each leaf tips. Alpha: the outline.
const {sin,cos,abs,min,max,floor,round,sqrt,PI,exp,hypot,pow}=Math

export const SIZE=1024
// Each piece of the sheet as [left, bottom, width, height] from 0 to 1.
const q=(x,y,w,h)=>[x/4,y/4,w/4,h/4]
export const SHEET={mango:q(0,0,2,2),fine:q(2,0,2,2),small:q(0,2,1,1),petals:q(1,2,1,1),grass:q(2,2,1,1),weed:q(3,2,1,1),long:q(0,3,.5,1),flower:q(.5,3,.5,.5),plain:q(.5,3.5,.25,.5),blade:q(.75,3.5,.25,.5),banana:q(1,3,1,1),frond:q(2,3,2,1)}

export function drawSheet(){
 const S=SIZE,tone=new Float32Array(S*S).fill(.42),nx=new Float32Array(S*S),ny=new Float32Array(S*S),a=new Float32Array(S*S)
 const edge=new Float32Array(50);let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647
 const mix=(u,v,t)=>u+(v-u)*t,clamp=v=>min(1,max(0,v))
 // One leaf. x, y: its foot in the piece (0 to 1). angle: 0 points up. len, wide: as shares of the piece height.
 function leaf([L,B,W,H],x,y,angle,len,wide,{shape=t=>pow(sin(PI*pow(t,.8)),.75),light=.5,fold=.5,tip=[0,0],bend=0,veins=0,rib=.16,wrap=false,curl=.3,cut=null}={}){
  const X=L*S,Y=B*S,w=W*S,h=H*S,c=cos(angle),s=sin(angle),l=len*h,half=wide*h*.5,px=X+x*w,py=Y+y*h,far=l+half+abs(bend)*l
  const x0=max(wrap?-1e9:X+1,floor(px+min(0,s*l)-half-abs(bend)*l-2)),x1=min(wrap?1e9:X+w-2,px+max(0,s*l)+half+abs(bend)*l+2),y0=max(Y+(wrap?0:1),floor(py+min(0,c*l)-half-abs(bend)*l-2)),y1=min(Y+h-2,py+max(0,c*l)+half+abs(bend)*l+2)
  for(let i=0;i<50;i++)edge[i]=half*shape(min(1,i/48))
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const dx=i+.5-px,dy=j+.5-py,t=(dx*s+dy*c)/l;if(t<0||t>1)continue
   const q=dx*c-dy*s-bend*l*t*t,f=t*48|0,e=edge[f]+(edge[f+1]-edge[f])*(t*48-f),room=e-abs(q);if(room<-.6)continue
   let cover=clamp(room+.6);if(cut)cover*=cut(t,q/max(e,1));if(cover<=.01)continue
   const k=wrap?floor(j)*S+X+((i-X)%w+w)%w:j*S+i,v=q/max(e,1),mid=exp(-pow(q/max(1.1,half*.07),2)),side=v<0?-1:1
   let g=light*(1+rib*2.2*mid*(1-t*.6)-.16*v*v+.1*(t-.4));if(veins)g*=1+.07*sin((t*l/h*veins-abs(v)*.9)*PI*2)*(1-mid)
   const across=-side*fold*(1-mid)*(.5+.5*abs(v)),along=(t-.45)*curl,mx=across*c+along*s+tip[0],my=-across*s+along*c+tip[1]
   tone[k]=a[k]<.5&&cover>.02?g:mix(tone[k],g,cover);nx[k]=mix(nx[k],mx,cover);ny[k]=mix(ny[k],my,cover);a[k]=max(a[k],cover)
  }
 }
 const stalk=(P,x,y,angle,len,wide,light=.36)=>leaf(P,x,y,angle,len,wide,{shape:t=>1-t*.5,light,fold:.3,rib:0,curl:0})
 const wild=k=>[(r()-.5)*k,(r()-.5)*k]
 // A spray of leaves that fills an uneven round patch, dark ones behind, so a bunch never shows a star outline.
 const spray=(P,n,{len,wide,turn,sides,light,veins,shape})=>{
  const rim=[r()*6.3,r()*6.3,r()*6.3];for(const g of [-.42,-.16,.1,.38])stalk(P,.5,0,g,.6,.012,.28)
  for(let i=0;i<n;i++){const t=i/n,o=r()*6.3,k=sqrt(r())*(.36+.05*sin(o*2+rim[0])+.05*sin(o*3+rim[1])+.03*sin(o*5+rim[2])),x=.5+k*sin(o)*1.02,y=.5+k*cos(o),out=Math.atan2(x-.5,y+.12)*turn+(r()-.5)*sides,l=len*(.75+.5*r()),c=cos(out)*l*.5,q=sin(out)*l*.5
   leaf(P,min(.97,max(.03,x-q)),max(.01,y-c),out,min(l,(.985-max(.01,y-c))/max(.3,cos(out))),wide*(.8+.4*r()),{light:(light+.2*t)*(.8+.42*r()),tip:wild(1.15),bend:(r()-.5)*.34,veins,fold:.42,shape})}}
 // Mango: long leaves. Street tree, hedge and climber: short oval ones.
 spray(SHEET.mango,58,{len:.27,wide:.058,turn:1.25,sides:1.5,light:.31,veins:16,shape:t=>pow(sin(PI*pow(t,.86)),.7)*(1-.25*t)})
 // Rain tree twig: three feathered leaves, each a fan of side feathers with small paired leaflets.
 {const P=SHEET.fine,feather=(x,y,g,l,base)=>{stalk(P,x,y,g,l,.005,.3);const lean=wild(.6);for(let j=0;j<9;j++)for(const s of [-1,1]){const t=.12+j/9*.86,X=x+sin(g)*l*t,Y=y+cos(g)*l*t;leaf(P,X,Y,g+s*(1.1-.25*t),.04+.014*t,.026+.006*t,{light:base*(.8+r()*.42),tip:[lean[0]+(r()-.5)*.6,lean[1]+(r()-.5)*.6],fold:.15,rib:.05,shape:t=>pow(sin(PI*clamp(t*.94+.03)),.55)})}}
  stalk(P,.5,0,0,.32,.012,.28);for(const [x,y,g,l] of [[.5,.03,-.85,.44],[.5,.05,.8,.46],[.5,.14,-.36,.6],[.5,.18,.4,.58],[.5,.28,.02,.52]]){stalk(P,x,y,g,l,.009,.28);for(let i=0;i<4;i++)for(const s of [-1,1]){const t=.28+i*.22+r()*.06;feather(x+sin(g)*l*t,y+cos(g)*l*t,g+s*(.95-.14*i)+(r()-.5)*.25,.2-.018*i+r()*.05,.33+.1*t+r()*.14)}feather(x+sin(g)*l,y+cos(g)*l,g,.15,.5)}}
 spray(SHEET.small,46,{len:.19,wide:.096,turn:1.1,sides:2.3,light:.31,veins:12,shape:t=>pow(sin(PI*pow(t,.8)),.75)})
 // Bougainvillea: papery bracts in threes.
 {const P=SHEET.petals;for(let i=0;i<26;i++){const g=r()*6.3,k=sqrt(r())*.38,x=.5+k*sin(g),y=.5+k*cos(g),o=r()*6.3,l=.34+r()*.32;for(let j=0;j<3;j++)leaf(P,x,y,o+j*2.094+(r()-.5)*.3,.125+r()*.03,.1,{light:l*(.88+r()*.24),tip:wild(1.1),fold:.35,veins:16,rib:.1,shape:t=>pow(sin(PI*pow(t,.72)),.62)})}}
 // A tuft of grass, and a low broad-leaved weed.
 {const P=SHEET.grass;for(let i=0;i<46;i++){const x=.5+(r()-.5)*.42,out=(x-.5)*2.2+(r()-.5)*.7;leaf(P,x,0,out*.55,.5+r()*.46*(1-abs(x-.5)*1.4),.022+r()*.016,{light:.3+r()*.26,bend:out*.28,tip:wild(.8),fold:.4,rib:.05,shape:t=>pow(1-t,.55)})}}
 {const P=SHEET.weed;for(let i=0;i<9;i++)stalk(P,.5+(r()-.5)*.1,0,(i-4)*.2,.35+r()*.3,.014,.34);for(let i=0;i<30;i++){const g=(r()-.5)*1.7,k=.12+r()*.55;leaf(P,.5+sin(g)*k*.62,.03+cos(g)*k*.9,g*1.3+(r()-.5)*1.1,.17+r()*.1,.1+r()*.05,{light:.3+k*.26+r()*.1,tip:wild(1),fold:.3,veins:12,bend:(r()-.5)*.3})}}
 // Single frangipani leaf, and its five-petalled flowers.
 leaf(SHEET.long,.5,.005,0,.985,.44,{light:.47,veins:15,fold:.5,rib:.3,shape:t=>pow(sin(PI*pow(t,1.15)),.62)})
 {const P=SHEET.flower;for(const [x,y,k] of [[.3,.3,.25],[.7,.34,.25],[.5,.7,.27]])for(let j=0;j<5;j++)leaf(P,x,y,j*1.2566+x*3,k,.17,{light:.72+.05*(j%2),fold:.1,rib:-.25,tip:[sin(j*1.2566+x*3)*.5,cos(j*1.2566+x*3)*.5],shape:t=>pow(sin(PI*pow(t,1.25)),.6)})}
 // Flat green for stalks and fruit, and one folded leaflet for palms seen close.
 const fill=([L,B,W,H],f)=>{for(let j=B*S;j<(B+H)*S;j++)for(let i=L*S;i<(L+W)*S;i++){const [t,x,y]=f((i+.5-L*S)/W/S,(j+.5-B*S)/H/S),k=j*S+i;tone[k]=t;nx[k]=x;ny[k]=y;a[k]=1}}
 fill(SHEET.plain,(u,v)=>[.47+.05*sin(u*41+sin(v*7)*.8)+.04*sin(u*97+v*9)+.05*sin(v*17+u*5),.12*sin(u*41),0]);fill(SHEET.blade,(u,v)=>{const s=u*2-1,m=exp(-s*s*60);return [.44+.2*m*(1-v)+.05*v+.05*sin(u*46),-Math.sign(s)*.5*(1-m),(v-.4)*.4]})
 // Banana leaf, torn between its side veins.
 {const P=SHEET.banana,tears=[-1,1].map(s=>Array.from({length:11},()=>({at:.1+r()*.84,deep:.25+r()*.6,wide:.003+r()*.011})))
  leaf(P,.5,0,0,.995,.94,{light:.5,veins:0,fold:.42,rib:.34,curl:.15,shape:t=>pow(sin(PI*clamp(t*.985+.008)),.3),cut:(t,v)=>{for(const k of tears[v<0?0:1]){const d=abs(t-k.at-abs(v)*.05);if(abs(v)>1-k.deep&&d<k.wide*(abs(v)-1+k.deep)/k.deep*2)return 0}return 1}})
  const [L,B,W,H]=P.map(v=>v*S);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(B+j)*S+L+i,v=abs(i/W*2-1);tone[k]*=1+.05*sin(j*.9+v*5)+.05*sin(j*.23+v*2);ny[k]+=.22*sin(j*.16+v*3+sin(j*.05)*3)}}
 // Coconut leaflets hanging side by side from the rib along the lower edge. Left and right edges join up.
 {const P=SHEET.frond,N=19;for(let i=0;i<N;i++){const t=(i+r()*.5)/N;leaf(P,t,0,.16+(r()-.5)*.13,.84+r()*.15,.082+r()*.02,{wrap:true,light:.36+r()*.2,tip:wild(.7),bend:(r()-.5)*.07,fold:.55,rib:.16,shape:t=>min(1,t*5+.35)*pow(1-t*t*t,.9)})}}

 // Smaller copies for distance. Each keeps the share of covered area, so far trees do not thin out.
 const levels=[];let n=S,T=tone,U=nx,V=ny,A=a;const pieces=Object.values(SHEET),share=pieces.map(()=>0)
 for(let level=0;;level++){
  const out=new Uint8Array(n*n*4),gain=new Float32Array(n*n).fill(1)
  pieces.forEach(([L,B,W,H],p)=>{const x0=round(L*n),y0=round(B*n),w=max(1,round(W*n)),h=max(1,round(H*n)),list=new Float32Array(w*h)
   for(let j=0;j<h;j++)for(let i=0;i<w;i++)list[j*w+i]=A[min(n-1,y0+j)*n+min(n-1,x0+i)]
   if(!level){let c=0;for(const v of list)if(v>.5)c++;share[p]=c/list.length;return}
   list.sort();const cut=list[min(list.length-1,max(0,round((1-share[p])*list.length)))],k=cut>.01?min(4,.5/cut):1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)gain[min(n-1,y0+j)*n+min(n-1,x0+i)]=k})
  const b=v=>max(0,min(255,round(v*255)));for(let i=0;i<n*n;i++){out[i*4]=b(T[i]);out[i*4+1]=b(U[i]*.5+.5);out[i*4+2]=b(V[i]*.5+.5);out[i*4+3]=b(A[i]*gain[i])}
  levels.push({data:out,width:n,height:n});if(n===1)break
  const m=n/2,t2=new Float32Array(m*m),u2=new Float32Array(m*m),v2=new Float32Array(m*m),a2=new Float32Array(m*m)
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){let s=0,t=0,u=0,v=0;for(const k of [j*2*n+i*2,j*2*n+i*2+1,(j*2+1)*n+i*2,(j*2+1)*n+i*2+1]){const w=A[k]+.004;s+=w;t+=T[k]*w;u+=U[k]*w;v+=V[k]*w}const k=j*m+i;t2[k]=t/s;u2[k]=u/s;v2[k]=v/s;a2[k]=s/4-.004}
  T=t2;U=u2;V=v2;A=a2;n=m
 }
 return levels
}
