// People for the photo look: one body with soft joints, drawn once for everybody. Each person has own skin, clothes, height and stride.
import * as T from 'three'
const {sin,cos,abs,min,max,PI,pow,sign,exp}=Math
const SKIN=['#5a3a26','#6e4730','#4a2e1f','#7d543a','#62402b'],TOPS=['#dedad0','#8aa6bd','#9c3a30','#2c465f','#b98a34','#5b7656','#b87f92','#34363b','#c9d2d8','#6b4a6e','#7d8a91','#a69a80'],LOWS=['#23262d','#38404d','#564b3d','#1c1d20','#60605c','#2b3c4e'],WRAPS=['#74202f','#1f5557','#b06f24','#45366f','#2d6340','#7f868b','#93502f','#a8456a']
const bell=(v,w)=>exp(-(v/w)*(v/w)),step=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}

function shape(detail){
 const fine=detail===2,fewer=(n,low)=>fine?n:max(low,Math.round(n*(detail?.5:.3)))
 const p=[],n=[],part=[],index=[]
 // limb: 0 body, +-1 leg, +-2 arm, 3 wrap. cover: 0 skin, 1 top, 2 lower, 3 hair, 4 shoe. who: 0 all, 1 trousers, 2 wrap, 3 long hair
 const vertex=(x,y,z,nx,ny,nz,limb,cover,who)=>{p.push(x,y,z);n.push(nx,ny,nz);part.push(limb,cover,who);return p.length/3-1}
 // Shared normals worked out from the faces, so a modelled nose or a hem catches light like one.
 function settle(from,start){
  const sum=new Map(),key=i=>p[i*3].toFixed(4)+p[i*3+1].toFixed(4)+p[i*3+2].toFixed(4)
  for(let i=start;i<index.length;i+=3){const [a,b,c]=[index[i],index[i+1],index[i+2]],u=[0,1,2].map(k=>p[b*3+k]-p[a*3+k]),v=[0,1,2].map(k=>p[c*3+k]-p[a*3+k]),f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const q of [a,b,c]){const k=key(q),s=sum.get(k)||[0,0,0];for(let j=0;j<3;j++)s[j]+=f[j];sum.set(k,s)}}
  for(let i=from;i<p.length/3;i++){const s=sum.get(key(i));if(!s)continue;const l=Math.hypot(...s)||1;for(let j=0;j<3;j++)n[i*3+j]=s[j]/l}
 }
 // Rings of [y, centre x, centre z, half width, half depth, cover]
 function loft(rings,sides,limb,who,square=2){
  if(!detail)rings=rings.filter((_,i)=>i===0||i===rings.length-1||i%3===1)
  const S=fewer(sides,5)
  const rows=rings.map(([y,cx,cz,a,b,cover],j)=>{const u=rings[max(0,j-1)],v=rings[min(rings.length-1,j+1)],slope=((u[3]+u[4])-(v[3]+v[4]))/2/((v[0]-u[0])||1e-3)
   return Array.from({length:S+1},(_,i)=>{const q=i/S*PI*2,c=cos(q),s=sin(q),k=pow(pow(abs(c),square)+pow(abs(s),square),-1/square),x=c*k,z=s*k,nx=sign(x)*pow(abs(x),square-1)/a,nz=sign(z)*pow(abs(z),square-1)/b,l=Math.hypot(nx,nz)||1,t=Math.hypot(1,slope);return vertex(cx+x*a,y,cz+z*b,nx/l/t,slope/t,nz/l/t,limb,cover,who)})})
  for(let j=1;j<rows.length;j++)for(let i=0;i<S;i++){const a=rows[j-1][i],b=rows[j-1][i+1],c=rows[j][i],d=rows[j][i+1];rings[j][0]>rings[j-1][0]?index.push(a,c,b,b,c,d):index.push(a,b,c,b,d,c)}
 }
 // A ball whose mesh is finest at the front.
 function ball(cx,cy,cz,a,b,c,W,H,limb,cover,who,bend=(x,y,z)=>[x,y,z]){
  W=fewer(W,6);H=fewer(H,4)
  const from=p.length/3,start=index.length,grid=[]
  for(let j=0;j<=H;j++){grid.push([]);for(let i=0;i<=W;i++){const t=i/W*2-1,u=PI/2+PI*t*(.5+.5*t*t),v=j/H*PI,q=bend(sin(v)*cos(u),cos(v),sin(v)*sin(u));grid[j].push(vertex(cx+q[0]*a,cy+q[1]*b,cz+q[2]*c,0,1,0,limb,cover,who))}}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const A=grid[j][i],B=grid[j][i+1],C=grid[j+1][i],D=grid[j+1][i+1];if(j)index.push(A,B,C);if(j<H-1)index.push(B,D,C)}
  settle(from,start)
 }
 // Shirt: trunk, shoulders and sleeves melted into one surface. The fraction on its limb says how far a point follows the arm.
 {const rows=[[.84,.182,.136,0],[.93,.172,.126,0],[1.03,.157,.111,.004],[1.13,.157,.112,.008],[1.23,.166,.117,.01],[1.31,.168,.113,.005],[1.37,.155,.099,-.004],[1.41,.12,.08,-.01],[1.44,.075,.064,-.012],[1.5,.057,.057,-.006]]
  const trunk=(x,y,z)=>{let j=1;while(j<rows.length-1&&rows[j][0]<y)j++;const u=rows[j-1],v=rows[j],t=min(1,max(0,(y-u[0])/(v[0]-u[0]))),a=u[1]+(v[1]-u[1])*t,b=u[2]+(v[2]-u[2])*t,c=u[3]+(v[3]-u[3])*t;return (pow(pow(abs(x)/a,2.3)+pow(abs(z-c)/b,2.3),1/2.3)-1)*b*.95}
  const sleeve=(x,y,z)=>{const ax=.15,ay=1.368,bx=.216,by=1.14,ux=bx-ax,uy=by-ay,t=min(1,max(0,((abs(x)-ax)*ux+(y-ay)*uy)/(ux*ux+uy*uy)));return Math.hypot(abs(x)-ax-ux*t,y-ay-uy*t,(z+.007)*.93)-.047-.01*t}
  const f=(x,y,z)=>{const a=trunk(x,y,z),b=max(sleeve(x,y,z),1.172-y),h=max(.05-abs(a-b),0)/.05;return max(min(a,b)-h*h*.0125,.85-y,y-1.468)}
  const s=[.06,.032,.0135][detail],lo=[-.36,.72,-.22],size=[.72,.84,.44].map(v=>Math.ceil(v/s)+1),[X,Y]=size,at=(i,j,k)=>i+X*(j+Y*k),F=new Float32Array(X*Y*size[2]),cell=new Map()
  for(let k=0;k<size[2];k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)F[at(i,j,k)]=f(lo[0]+i*s,lo[1]+j*s,lo[2]+k*s)
  for(let k=0;k<size[2]-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
   let m=0,sx=0,sy=0,sz=0
   for(let e=0;e<12;e++){const ax=e>>2,u=e&1,v=e>>1&1,a=[0,0,0];a[(ax+1)%3]=u;a[(ax+2)%3]=v;const b=a.slice();b[ax]=1;const p0=F[at(i+a[0],j+a[1],k+a[2])],p1=F[at(i+b[0],j+b[1],k+b[2])];if(p0<0===p1<0)continue;const t=p0/(p0-p1);m++;sx+=a[0]+(b[0]-a[0])*t;sy+=a[1]+(b[1]-a[1])*t;sz+=a[2]+(b[2]-a[2])*t}
   if(!m)continue
   const x=lo[0]+(i+sx/m)*s,y=lo[1]+(j+sy/m)*s,z=lo[2]+(k+sz/m)*s,e=.004,nx=f(x+e,y,z)-f(x-e,y,z),ny=f(x,y+e,z)-f(x,y-e,z),nz=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(nx,ny,nz)||1
   cell.set(at(i,j,k),vertex(x,y,z,nx/l,ny/l,nz/l,(x<0?-1:1)*(4+.98*step(-.015,.035,trunk(x,y,z)-sleeve(x,y,z))),1,0))
  }
  for(let k=1;k<size[2]-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++)for(let ax=0;ax<3;ax++){
   const d=[0,0,0];d[ax]=1;const a=F[at(i,j,k)],b=F[at(i+d[0],j+d[1],k+d[2])];if(a<0===b<0)continue
   const q=[[1,1],[0,1],[0,0],[1,0]].map(([u,v])=>{const c=[i,j,k];c[(ax+1)%3]-=u;c[(ax+2)%3]-=v;return cell.get(at(...c))});if(q.includes(undefined))continue
   a<0?index.push(q[0],q[1],q[2],q[0],q[2],q[3]):index.push(q[0],q[2],q[1],q[0],q[3],q[2])
  }
 }
 loft([[1.42,0,-.014,.056,.055,0],[1.47,0,-.008,.051,.052,0],[1.53,0,.0,.05,.053,0],[1.57,0,.004,.052,.056,0]],14,0,0)
 const skull=(x,y,z)=>{const low=max(0,-y),back=max(0,-z);return [x*(1-.34*pow(low,1.7)-.04*max(0,y-.4)),y,z*(1-.16*back*low)+(z<0?-.05*max(0,y):0)]}
 const face=(x,y,z)=>{const q=skull(x,y,z);if(z>.15){const s=step(.15,.5,z),X=abs(q[0])
   q[2]+=s*(.235*bell(x,.15)*step(.14,-.27,y)*(1-step(-.27,-.4,y))+.06*bell(x,.26)*bell(y+.3,.07)-.085*bell(X-.37,.17)*bell(y-.02,.12)+.04*bell(y-.2,.08)*(1-step(.45,.7,X))+.055*bell(x,.27)*bell(y+.52,.085)+.07*bell(x,.3)*bell(y+.84,.14)+.03*bell(X-.5,.18)*bell(y+.16,.17))}return q}
 ball(0,1.605,.012,.073,.115,.094,36,28,0,0,0,face)
 for(const s of [-1,1])ball(s*.0745,1.597,-.002,.009,.03,.018,8,8,0,0,0,(x,y,z)=>[x+z*-.35*s,y,z])
 ball(0,1.61,.003,.0805,.1215,.1025,30,20,0,3,0,skull)
 loft([[1.67,0,-.078,.066,.042,3],[1.58,0,-.096,.076,.042,3],[1.5,0,-.104,.072,.036,3],[1.42,0,-.112,.066,.03,3],[1.32,0,-.122,.058,.024,3],[1.22,0,-.124,.042,.018,3],[1.16,0,-.12,.01,.008,3]],14,0,3)
 for(const s of [-1,1]){
  // Arm in a short sleeve, with a hand.
  loft([[1.24,s*.19,-.006,.04,.044,0],[1.17,s*.208,-.006,.042,.046,0],[1.1,s*.214,-.006,.038,.041,0],[1.03,s*.219,.0,.037,.039,0],[.93,s*.223,.006,.03,.032,0],[.86,s*.225,.01,.0235,.029,0],[.825,s*.226,.013,.022,.037,0],[.77,s*.225,.017,.021,.042,0],[.72,s*.222,.022,.0175,.035,0],[.67,s*.217,.026,.012,.024,0],[.655,s*.215,.027,.004,.01,0]],14,s*2,0)
  loft([[.82,s*.212,.045,.012,.012,0],[.78,s*.203,.062,.0115,.0125,0],[.745,s*.198,.07,.009,.01,0],[.735,s*.197,.072,.003,.004,0]],8,s*2,0)
  // Trouser leg.
  loft([[.9,s*.078,0,.08,.094,2],[.8,s*.086,0,.086,.1,2],[.66,s*.09,.004,.074,.086,2],[.5,s*.092,.008,.064,.074,2],[.36,s*.093,-.003,.061,.07,2],[.2,s*.094,-.006,.057,.066,2],[.09,s*.094,-.004,.058,.07,2],[.045,s*.094,0,.06,.074,2],[.044,s*.094,0,.045,.056,2]],16,s,1,2.15)
  // Bare leg under a wrap.
  loft([[.56,s*.08,0,.06,.065,0],[.45,s*.082,.004,.05,.055,0],[.33,s*.084,-.01,.05,.056,0],[.18,s*.086,-.006,.035,.04,0],[.06,s*.088,-.004,.034,.042,0]],12,s,2)
  ball(s*.094,.034,.046,.044,.046,.132,14,10,s,4,0,(x,y,z)=>[x*(z<0?.8:1-.15*max(0,z-.6)),max(y*(z>0?1-.35*z:1),-.74),z])
 }
 // Sarong or saree skirt.
 loft([[1.0,0,.004,.163,.118,2],[.9,0,0,.176,.132,2],[.78,0,0,.18,.14,2],[.62,0,0,.172,.14,2],[.45,0,0,.168,.142,2],[.28,0,0,.174,.15,2],[.13,0,0,.184,.162,2],[.11,0,0,.184,.162,2],[.109,0,0,.165,.145,2]],30,3,2,2.25)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('part',new T.Float32BufferAttribute(part,3));g.setIndex(index);return g
}

const joints=`attribute vec3 part;attribute vec4 gait;attribute vec3 skin,upper,lower;
vec2 swing(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);} // y and z
void pose(inout vec3 P,inout vec3 N){
 float who=part.z,wrap=gait.z;
 if((who==1.&&wrap>.5)||(who==2.&&wrap<.5)||(who==3.&&wrap<1.5)){P=vec3(0.,1.,0.);return;}
 float limb=part.x,s=sign(limb),f=gait.x,k=gait.y;
 if(abs(limb)==1.){
  float q=f+(s>0.?0.:3.14159),hip=-.44*k*sin(q)*(wrap>.5?.5:1.),knee=k*(.12+.85*pow(max(0.,cos(q)),1.6))*(wrap>.5?.3:1.),w=smoothstep(.54,.43,P.y);
  P.yz=swing(P.yz-vec2(.48,0.),knee*w)+vec2(.48,0.);N.yz=swing(N.yz,knee*w);w=smoothstep(.96,.72,P.y);
  P.yz=swing(P.yz-vec2(.92,0.),hip*w)+vec2(.92,0.);N.yz=swing(N.yz,hip*w);
 }else if(abs(limb)==2.){
  float q=f+(s>0.?3.14159:0.),arm=-.42*k*sin(q),fore=-(.2+.3*k*max(0.,sin(q))),w=smoothstep(1.15,1.05,P.y);
  P.yz=swing(P.yz-vec2(1.1,0.),fore*w)+vec2(1.1,0.);N.yz=swing(N.yz,fore*w);w=smoothstep(1.43,1.3,P.y);
  P.yz=swing(P.yz-vec2(1.38,0.),arm*w)+vec2(1.38,0.);N.yz=swing(N.yz,arm*w);
 }else if(abs(limb)>3.5){
  // Shirt: the sleeves swing with the arms and the trunk turns a little.
  float w=(abs(limb)-4.)/.98,q=f+(s>0.?3.14159:0.),arm=-.42*k*sin(q)*w*smoothstep(1.43,1.3,P.y),twist=.07*k*sin(f)*smoothstep(1.,1.35,P.y)*(1.-w);
  // The thighs push the loose hem out in front and behind.
  float push=k*sin(f)*clamp(P.x*12.,-1.,1.)*(1.-w)*(wrap>.5?.3:1.),low=wrap>1.5?0.:smoothstep(1.04,.86,P.y);
  P.z+=low*(.006*sign(P.z)+.05*(P.z>0.?max(push,0.)*smoothstep(0.,.06,P.z):min(push,0.)*smoothstep(0.,-.06,P.z)));
  if(wrap>1.5)P.xz*=1.-.14*smoothstep(1.03,.94,P.y)*(1.-w); // A blouse is tucked in.
  if(wrap>1.5)P.z+=.022*exp(-pow((abs(P.x)-.07)*16.,2.)-pow((P.y-1.25)*14.,2.))*step(0.,P.z);
  P.yz=swing(P.yz-vec2(1.38,0.),arm)+vec2(1.38,0.);N.yz=swing(N.yz,arm);P.xz+=vec2(P.z,-P.x)*twist;
 }else if(limb==3.){
  if(wrap<1.5)P.xz*=1.-.18*smoothstep(.8,.88,P.y); // A sarong is tied under the shirt.
  float side=clamp(P.x*9.,-1.,1.),a=-.2*k*sin(f)*side*smoothstep(1.,.2,P.y);P.yz=swing(P.yz-vec2(.95,0.),a)+vec2(.95,0.);
 }else{float twist=.07*k*sin(f)*smoothstep(1.,1.35,P.y);P.xz+=vec2(P.z,-P.x)*twist;}
 P.y+=.022*k*abs(cos(f))-.012*k;
}
`
export function createPeople({wear,limit=32}){
 const material=new T.MeshStandardMaterial({roughness:.85})
 material.onBeforeCompile=sh=>{
  sh.uniforms.pWear={value:wear}
  sh.vertexShader=joints+'varying vec3 vSkin,vUpper,vLower,vPart,vRest;varying vec2 vStyle;\n'+sh.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 posed=position;pose(posed,objectNormal);')
   .replace('#include <begin_vertex>','vec3 transformed=posed;vSkin=skin;vUpper=upper;vLower=lower;vPart=vec3(abs(part.x),part.yz);vRest=position;vStyle=gait.wz;')
  sh.fragmentShader='uniform sampler2D pWear;varying vec3 vSkin,vUpper,vLower,vPart,vRest;varying vec2 vStyle;\n'+sh.fragmentShader
   .replace('#include <map_fragment>',`float cover=floor(vPart.y+.5),rough=.9,fold=0.;vec3 q=vRest,c=vSkin;bool woman=vStyle.y>1.5;
   bool sleeve=vPart.x>4.45,trunk=vPart.x>3.5&&!sleeve;float limbX=sleeve||vPart.x>1.5&&vPart.x<2.5?sign(q.x)*.2:vPart.x>.5&&vPart.x<1.5?sign(q.x)*.09:0.,around=atan(q.x-limbX,q.z);
   float drape=texture2D(pWear,vec2(around*.11+q.y*.09+vStyle.x*.37,q.y*.3+vStyle.x)).g,weave=texture2D(pWear,q.xy*2.3+q.zy*1.7).g,soft=sin(q.y*8.3+vStyle.x*41.+sin(q.x*19.+q.z*11.)*1.3)+.6*sin(q.y*15.1-q.x*13.+vStyle.x*23.);
   if(cover<.5){rough=.5;c*=.9+.2*weave;
    if(q.y>1.49&&q.z>.03){vec2 e=vec2(abs(q.x)-.029,q.y-1.606);
     float lid=e.x*e.x*13.,open=(1.-smoothstep(.0028,.0048,abs(e.y+lid*.35)+lid*.8))*step(abs(e.x),.0165),iris=1.-smoothstep(.0046,.006,length(e*vec2(1.,.9))),lash=(1.-smoothstep(.001,.003,abs(e.y-.0052+lid)))*step(abs(e.x),.017),brow=(1.-smoothstep(.0015,.0055,abs(e.y-.0205+e.x*e.x*11.+e.x*.06)))*(1.-smoothstep(.014,.021,abs(e.x-.002)));
     float mouth=q.y-1.5455,lips=(1.-smoothstep(.004,.0085,abs(mouth)))*(1.-smoothstep(.014,.024,abs(q.x))),gap=(1.-smoothstep(.0008,.0022,abs(mouth+q.x*q.x*2.)))*(1.-smoothstep(.016,.022,abs(q.x)));
     c*=1.-.22*(1.-smoothstep(.008,.022,length(e*vec2(.8,1.2))));c=mix(c,vec3(.3,.26,.22),open);c=mix(c,vec3(.014,.009,.006),max(iris*open,max(lash*.8,brow*.75)));
     c=mix(c,c*vec3(.95,.6,.56),lips*(woman?.9:.5));c=mix(c,c*.3,gap*.75);
     if(!woman&&vStyle.x>.45){float beard=max((1.-smoothstep(.005,.011,abs(q.y-1.5605)))*(1.-smoothstep(.018,.027,abs(q.x))),vStyle.x>.75?smoothstep(1.557,1.535,q.y+.25*max(0.,.045-abs(q.x)))*(1.-lips):0.);c=mix(c,vec3(.016,.012,.01),beard*(.55+.35*weave));}}
   }else if(cover<1.5){c=vUpper;float k=floor(vStyle.x*5.);
    if(!woman){if(k==1.)c*=mix(1.,.6,step(.78,fract(q.y*26.)));else if(k==2.)c*=(1.-.3*step(.82,fract(around*4.6)))*(1.-.3*step(.82,fract(q.y*24.)));
     if(k<3.&&q.z>.04&&trunk){c*=1.-.4*(1.-smoothstep(.0012,.0035,abs(q.x-.008)));c*=1.-.6*(1.-smoothstep(.003,.0048,length(vec2(q.x,fract(q.y*11.)/11.-.045))));}}
    // Cloth hangs in long folds below the chest and bunches at the waist and in the sleeve.
    fold=sleeve?.0032*sin(q.y*62.+around*1.7+soft*1.43):.0042*sin(around*6.+soft*1.56+q.y*5.)*smoothstep(1.34,1.,q.y)+.0026*sin(q.y*48.+around*2.2+soft*1.69)*smoothstep(.24,.0,abs(q.y-1.0));
    if(woman){
     // A saree crosses from the right hip over the left shoulder and falls down the back.
     float band=q.z>0.?q.y-1.17-q.x*1.45:abs(q.x-.085)-.075,on=(q.z>0.?smoothstep(.02,.0,abs(band)-.17):smoothstep(.008,.0,band))*(sleeve?0.:1.);c=mix(c,vLower,on);if(on>.5)fold=.0035*sin(band*62.+soft*0.91);
     if(on<.5&&length(vec2(q.x,q.y-1.47))<.085&&q.z>-.02){c=vSkin;rough=.5;fold=0.;}
    }else if(k<4.){
     // Open collar.
     float edge=q.y-1.402-abs(q.x)*1.25;if(q.z>.0&&edge>0.){c=vSkin*.92;rough=.5;fold=0.;}else if(q.y>1.425||q.z>0.&&edge>-.028&&abs(q.x)<.06){c*=1.06;fold=0.;c*=1.-.35*smoothstep(.006,.0,abs(edge+.028))*step(0.,q.z);}
    }else if(length(vec2(q.x,(q.y-1.475)*1.2))<.07&&q.z>0.){c=vSkin*.92;rough=.5;fold=0.;}
   }else if(cover<2.5){c=vLower;
    if(vPart.z<1.5)fold=.003*sin(q.y*66.+around*1.4+soft*1.56)*(smoothstep(.13,.0,abs(q.y-.47))+smoothstep(.22,.05,q.y)+smoothstep(.68,.85,q.y))+.0022*sin(around*4.+soft*1.17);
    if(vPart.z>1.5){if(woman){float front=smoothstep(.02,.12,q.z);fold=.004*sin(around*7.+soft*1.17)*(1.-front)+.0045*front*sin(q.x*150.);if(q.y<.2)c=mix(c,vec3(.34,.22,.05),.7*step(.35,fract(q.y*9.)));}
     else{fold=.006*sin(around*4.+soft*1.17+q.y*2.);c*=(1.-.32*step(.7,fract(around*3.5)))*(1.-.32*step(.7,fract(q.y*11.)));}}
   }else if(cover<3.5){
    // Hair ends in an uneven line above the brow and behind the ears.
    float side=abs(q.x)/.08,line=q.z>.02?1.672-.02*side*side-.035*smoothstep(.75,1.,side):mix(1.545,1.6,smoothstep(-.03,.03,q.z)),strand=texture2D(pWear,vec2(around*1.9,q.y*1.1)).g;
    if(vPart.z<.5&&q.y<line+(strand-.5)*.02)discard;
    c=vec3(.011,.009,.008)*(.6+.9*strand);rough=.68+.2*strand;fold=.003*strand;
   }else{c=mix(vec3(.018),vec3(.075,.042,.025),step(.5,vStyle.x));rough=.55;if(vStyle.y>.5&&q.z<.1&&q.y>.035)c=vSkin;}
   if(cover>.5&&cover<2.5)c*=.78+.34*drape+.08*weave;
   diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;vec3 lean=(dFdx(fold)*r1+dFdy(fold)*r2)/(abs(det)<1e-12?1e-12:det);normal=normalize(normal-lean*(1.-smoothstep(.8,1.2,length(lean))));}`)
 }
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 depth.onBeforeCompile=sh=>{sh.vertexShader=joints+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,bent=vec3(0.,1.,0.);pose(transformed,bent);')}
 const forms=[0,1,2].map(shape),sight=new T.Frustum(),clip=new T.Matrix4(),body=new T.Sphere(new T.Vector3(),1.3)
 const group=(detail,shade)=>{
  const g=new T.BufferGeometry().copy(forms[detail]),attribute=(name,size)=>{const a=new T.InstancedBufferAttribute(new Float32Array(limit*size),size);a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a}
  const lists=[attribute('gait',4),attribute('skin',3),attribute('upper',3),attribute('lower',3)],crowd=new T.InstancedMesh(g,material,limit)
  crowd.customDepthMaterial=depth;crowd.frustumCulled=false;crowd.castShadow=shade;crowd.receiveShadow=!shade;if(shade)crowd.layers.set(1);crowd.count=0;return {crowd,lists}
 }
 const groups=[group(0),group(1),group(2)],shades=[group(0,true),group(1,true)],all=[...groups,...shades],at=new T.Object3D(),tone=new T.Color(),known=new Map()
 let eye
 const hash=id=>{let h=known.get(id);if(h===undefined){h=2166136261;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;h>>>=0;if(known.size>4000)known.clear();known.set(id,h)}return h}
 return {
  crowds:all.map(g=>g.crowd),shades:shades.map(g=>g.crowd),
  begin(cam){for(const g of all)g.crowd.count=0;eye=cam;cam.updateMatrixWorld();sight.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))},
  // id fixes who this is. step is the distance walked in metres and pace runs from 0 standing to 1 walking.
  add(x,y,z,heading,id,step,pace){
   const far=Math.hypot(x-eye.position.x,z-eye.position.z);body.center.set(x,y+.9,z)
   if(sight.intersectsSphere(body))put(groups[far<13?2:far<38?1:0],x,y,z,heading,id,step,pace)
   if(far<60)put(shades[far<20?1:0],x,y,z,heading,id,step,pace)
  },
  end(){for(const {crowd,lists} of all){crowd.instanceMatrix.needsUpdate=true;for(const a of lists)a.needsUpdate=true}}
 }
 function put({crowd,lists:[gait,skin,upper,lower]},x,y,z,heading,id,step,pace){
   const n=crowd.count;if(n>=limit)return
   const h=hash(id),pick=(a,s)=>a[(h>>>s)%a.length],kind=(h>>>3)%20,wrap=kind<12?0:kind<15?1:2
   at.position.set(x,y,z);at.rotation.set(0,heading,0);at.scale.setScalar((wrap===2?.93:.985)+(h>>>9)%10*.008);at.updateMatrix();crowd.setMatrixAt(n,at.matrix)
   gait.setXYZW(n,step*4.4,pace,wrap,(h>>>5)%20/20);tone.set(pick(SKIN,7)).toArray(skin.array,n*3);tone.set(pick(TOPS,11)).toArray(upper.array,n*3);tone.set(wrap?pick(WRAPS,13):pick(LOWS,13)).toArray(lower.array,n*3);crowd.count=n+1
 }
}
