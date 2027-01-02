// What carries a raised road: decks with girders and pillars, grass banks, retaining walls, and what stands at their edges.
// The asphalt itself comes from roads.js. Heights and the kind of support come with each road piece, worked out by raise-roads.mjs.
// Every piece is cut at its ends along the line it shares with the next one, so sides run on round a bend without a gap.
import * as T from 'three'
import {surface} from './road-surfaces.js'
import {DECK} from './levels.js'
const {hypot,abs,min,max,ceil,round,floor,sin,cos,PI}=Math
const SLOPE=1.5,SHELF=.9,SINK=.16
const hash=(a,b)=>{let h=Math.imul(a^b*0x9e3779b1,2654435761);h^=h>>>15;h=Math.imul(h,2246822519);return ((h^h>>>13)>>>0)/4294967296}
// Concrete: what it is part of, as the shader knows it.
const SIDE=0,BARRIER=1,WALL=2,PILLAR=3,KERB=4
// Steel: galvanised, painted white, and lamp posts.
const ZINC=0,WHITE=1,POST=2,BOARD=3

export function createRaised({surf,Batch}){
 const P=surf.photos,pWear=surf.wear
 // uv: metres along and up. part: kind, metres below the top edge, metres above the ground.
 const concrete=surface('deck',{uv:2,part:3},{pCol:P.concrete[0],pWear},`
  float kind=floor(vPart.x+.5),below=vPart.y,above=vPart.z;vec2 m=vUv/2.71;vec3 tc=texture2D(pCol,m).rgb,wide_=texture2D(pWear,vec2(vUv.x*.061,vUv.y*.083)+vW.xz*.007).rgb;
  float run=texture2D(pWear,vec2(vUv.x*.31,vW.y*.027)).b,w=fwidth(vUv.x)+.004;rough=.93;
  vec3 c=pow(tc/vec3(.272,.241,.163),vec3(.7));c=mix(vec3(dot(c,vec3(.333))),c,.4)*vec3(.27,.258,.232)*(.72+.5*wide_.g);
  // Rain runs down from the top edge and leaves dark streaks. Splashed dirt climbs from the ground.
  float streak=smoothstep(.46,.72,run+.3*exp(-below*1.6))*exp(-below*(kind==2.?.28:.7));c*=1.-(kind==1.?.2:.62)*streak;
  if(kind==1.){float n=vUv.x/3.05,j=abs(fract(n)-.5)*3.05,t=fract(sin(floor(n)*91.7)*437.5);c=mix(vec3(dot(c,vec3(.333))),c,.6)*1.42*(.9+.16*t);c*=1.-.6*(1.-smoothstep(.012,.012+w,1.525-j));c*=1.-.12*smoothstep(.45,.2,above);c=mix(c,vec3(.16,.13,.095)*(.6+.5*wide_.b),.75*smoothstep(.2,.0,above+.14*(wide_.b-.5)));}
  else if(kind==2.){vec2 q=vec2(vUv.x/1.5,vUv.y/1.5);vec2 j=abs(fract(q)-.5)*1.5,f=fwidth(vUv)+.004;float t=fract(sin(dot(floor(q),vec2(12.9,78.2)))*437.5);c*=.84+.24*t;c*=1.-.6*max(1.-smoothstep(.01,.01+f.x,.75-j.x),1.-smoothstep(.01,.01+f.y,.75-j.y));c=mix(c,vec3(.17,.125,.085)*(.6+.5*wide_.b),.75*smoothstep(1.,.05,above+.9*(wide_.g-.5)));}
  else if(kind==3.){c*=.92-.3*smoothstep(.5,.75,wide_.b);c=mix(c,vec3(.14,.11,.08),.6*smoothstep(1.1,.0,above+.8*(wide_.g-.5)));}
  else if(kind==0.){c*=.8;if(below>2.9&&above>8.){float j=abs(fract(vUv.x/3.)-.5)*3.;c*=1.-.45*(1.-smoothstep(.01,.01+w,1.5-j));c*=1.-.3*smoothstep(.5,.72,wide_.b);}} // seen from below: cast in lengths, with damp patches
  diffuseColor.rgb=c;`)
 concrete.side=T.DoubleSide
 // uv: metres along and up. part: kind.
 const steel=surface('steel',{uv:2,part:1},{pWear},`
  float k=floor(vPart+.5);vec3 wear=texture2D(pWear,vUv*vec2(.21,.9)+vW.xz*.05).rgb;rough=.55;
  vec3 c=k<.5?vec3(.33,.335,.33)*(.72+.45*wear.g):k<1.5?vec3(.68,.68,.65)*(.8+.25*wear.g):k<2.5?vec3(.3,.31,.315)*(.85+.25*wear.g):vec3(.02,.021,.023)*(.85+.3*wear.g);
  c=mix(c,vec3(.17,.08,.04),(k<.5?.5:k<1.5?.55:k<2.5?.15:.05)*smoothstep(.62,.8,wear.b+.25*wear.r));diffuseColor.rgb=c;`)
 steel.side=T.DoubleSide
 // A bank: grass over red earth. uv.x: metres from the road, uv.y: metres to the foot.
 const bank=surface('bank',{uv:2},{pCol:P.grass[0],pNor:P.grass[1],pWear},`
  vec2 m=vW.xz+vW.y*.6;vec3 tc=mix(texture2D(pCol,m/3.1).rgb,texture2D(pCol,m.yx/4.7).rgb,.5),near_=texture2D(pWear,m*.11).rgb,broad=texture2D(pWear,m*.021).rgb;
  tilt=(texture2D(pNor,m/3.1).xy*2.-1.)*1.;rough=.97;
  float green=smoothstep(.4,.62,broad.g*.55+near_.g*.5+.1*smoothstep(.5,2.5,vUv.x)-.35*smoothstep(.9,.1,vUv.x));
  vec3 soil=mix(vec3(.24,.17,.105),vec3(.2,.16,.1),broad.b),grass=mix(vec3(.15,.145,.055),vec3(.085,.11,.034),smoothstep(.35,.65,broad.b*.5+near_.b*.5));
  diffuseColor.rgb=pow(tc/vec3(.287,.235,.136),vec3(1.15))*mix(soil,grass,green);`)
 // A railing of thin upright bars, drawn on one flat sheet. uv: metres along, and up from 0 to 1.
 const bars=surface('bars',{uv:2},{clock:surf.clock},`
  vec2 q=vUv,w=fwidth(q)+1e-4;
  #define BAR(d,h,w) (clamp((h-(d))/(w)+.5,0.,1.)*min(1.,2.*(h)/(w)))
  float post=abs(fract(q.x/2.+.5)-.5)*2.,cover=max(max(BAR(abs(q.y-.95),.035,w.y),BAR(abs(q.y-.1),.022,w.y)),max(BAR(post,.05,w.x),BAR(abs(fract(q.x/.25)-.5)*.25,.022,w.x)*step(.1,q.y)*step(q.y,.95)));
  if(cover<.02+.96*fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(mod(clock*60.,64.))*5.588238,vec2(.06711056,.00583715)))))discard;
  rough=.6;diffuseColor.rgb=vec3(.64,.64,.61);`);bars.side=T.DoubleSide
 const B={deck:new Batch({uv:2,part:3}),steel:new Batch({uv:2,part:1}),bank:new Batch({uv:2}),bars:new Batch({uv:2})},looks={deck:concrete,steel,bank,bars}

 // What a raised road is like. Worked out once for each piece.
 const kind=g=>g.sort_??=(()=>{const {t}=g,city=!g.quick&&/flyover|fly over/i.test(t.n||''),big=(t.W||t.w)>=9
  return {city,big,tall:/Port Access Elevated|Golden Gate Kalyani/.test(t.n||''),shift:(g.i*12)%4800}})()

 function build(cell,list,{ox,oz,...ask}){
  for(const b of Object.values(B))b.start(ox,oz)
  for(const g of list)piece(g,ask)
  for(const k in B){const o=B[k].mesh(looks[k]);if(o){o.castShadow=k!=='bars';cell.root.add(o)}}
 }

 function piece(g,{bare,beyond,twin,roof}){
  const {t,e,d,h}=g,n=g.n,K=kind(g),y=s=>t.h0+(t.h1-t.h0)*s/d,tilt=(t.h1-t.h0)/d,cut=s=>s<.001?t.m0:s>d-.001?t.m1:0
  // A point s metres along, o metres to the left.
  const at=(s,o)=>{const a=s+o*cut(s);return [g.x+e[0]*a+n[0]*o,g.z+e[1]*a+n[1]*o]}
  const along=K.shift
  // Pulls a cross-section from a to b. f(height) lists [metres out, metres up from the road] on side k: 1 left, -1 right.
  function pull(batch,a,b,k,f,put){
   const A=f(y(a),a),Z=f(y(b),b),ya=y(a),yb=y(b)
   for(let i=1;i<A.length;i++){const p=A[i-1],q=A[i],r=Z[i-1],u=Z[i];let no=q[1]-p[1],nu=p[0]-q[0];if(hypot(no,nu)<1e-5){no=u[1]-r[1];nu=r[0]-u[0]}const l=hypot(no,nu)||1;no/=-l;nu/=-l
    const v=(s,Y,[o,up],j)=>{const [x,z]=at(s,o*k);return put(x,Y+up,z,n[0]*no*k,nu,n[1]*no*k,s+along,up,Y+up,i-1+j,o)}
    batch.quad(v(a,ya,p,0),v(b,yb,r,0),v(b,yb,u,1),v(a,ya,q,1))}
  }
  const stone=part=>(x,Y,z,a,b,c,s,up,ground)=>B.deck.add(x,Y,z,a,b,c,s,part===WALL||part===PILLAR?Y:up,part,part===BARRIER?max(0,1-up):max(0,-up),part===BARRIER?max(0,up):max(0,ground))
  const iron=part=>(x,Y,z,a,b,c,s,up)=>B.steel.add(x,Y,z,a,b,c,s,up,part)
  // A straight bar between two points.
  function bar(p,q,r,part,sides=4,r2=r){const u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=hypot(...u)||1;u[0]/=l;u[1]/=l;u[2]/=l;const a=abs(u[1])>.9?[1,0,0]:[0,1,0],v=[u[1]*a[2]-u[2]*a[1],u[2]*a[0]-u[0]*a[2],u[0]*a[1]-u[1]*a[0]],m=hypot(...v);v[0]/=m;v[1]/=m;v[2]/=m;const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
   let was;for(let i=0;i<=sides;i++){const A=(i+.5)/sides*PI*2,c=cos(A),s=sin(A),N=[v[0]*c+w[0]*s,v[1]*c+w[1]*s,v[2]*c+w[2]*s],now=[B.steel.add(p[0]+N[0]*r,p[1]+N[1]*r,p[2]+N[2]*r,...N,0,i*.1,part),B.steel.add(q[0]+N[0]*r2,q[1]+N[1]*r2,q[2]+N[2]*r2,...N,l,i*.1,part)];if(was)B.steel.quad(was[0],now[0],now[1],was[1]);was=now}}

  // ---- What the road rests on, and the extra width each side needs: a kerb, a barrier or a footway
  const wide=[0,0],free=[0,1].map(i=>bare(g,i).map(([a,b])=>[a<.5?0:a,b>d-.5?d:b])),low=max(t.h0,t.h1)<.35
  for(const i of [0,1]){const k=i?-1:1,side=i?t.right:t.left,inner=side===2||twin(g,i,d/2)<13,walk=K.city&&!inner&&(t.deck||side===1),out=h+(walk?1.55:.46);wide[i]=free[i].length?out:h
   for(const [a,b] of free[i]){
    if(t.deck){pull(B.deck,a,b,k,()=>[[out,.0],[out,-.42]],stone(SIDE));if(walk)pull(B.deck,a,b,k,()=>[[h+.36,.16],[out,.16],[out,0]],stone(KERB))}
    else if(side===1){pull(B.deck,a,b,k,H=>[[out,0],[out,min(0,-H-SINK)]],stone(WALL));if(walk)pull(B.deck,a,b,k,()=>[[h+.36,.16],[out,.16],[out,0]],stone(KERB))}
    else if(side===2){const A=min(14,twin(g,i,a+.02)),Z=min(14,twin(g,i,b-.02)),w=s=>{const q=s===a?A:Z;return q>13?2:q/2+.05};pull(B.bank,a,b,k,(H,s)=>[[h,0],[h+min(.5,w(s)/2),-.03],[h+w(s),-.1]],(x,Y,z,p,q,r,s,up,_,j)=>B.bank.add(x,Y,z,p,q,r,j*.7,3))}
    else pull(B.bank,a,b,k,H=>[[h-.03,.0],[h+min(SHELF,H*2),-.05],[h+min(SHELF,H*2)+H*SLOPE,-H-SINK]],(x,Y,z,p,q,r,s,up,_,j,o)=>B.bank.add(x,Y,z,p,q,r,o-h,H_(t)*SLOPE))
    if(!low)edge(a,b,k,side,out,walk,inner)
   }
  }
  if(t.deck){
   // The slab, and girders under it. Wide decks on single pillars have a box instead.
   const L=wide[0],R=-wide[1],box=K.tall||g.quick&&t.w>8
   const under=(o0,y0,o1,y1)=>{const q=(s,o,Y)=>{const [x,z]=at(s,o),l=hypot(o1-o0,y1-y0);return B.deck.add(x,y(s)+Y,z,n[0]*(y1-y0)/l*-1,-abs(o1-o0)/l,n[1]*(y1-y0)/l*-1,s+along,o,SIDE,3,9)};B.deck.quad(q(0,o0,y0),q(d,o0,y0),q(d,o1,y1),q(0,o1,y1))}
   const wall=(o,sign,top,foot)=>{const q=(s,Y)=>{const [x,z]=at(s,o);return B.deck.add(x,y(s)+Y,z,n[0]*sign,0,n[1]*sign,s+along,Y,SIDE,-Y,9)};B.deck.quad(q(0,top),q(d,top),q(d,foot),q(0,foot))}
   if(box){const b=(L-R)*.27,c=(L+R)/2,i=(L-R)*.34;under(L,-.42,c+i,-.56);under(c-i,-.56,R,-.42);under(c+i,-.56,c+b,-DECK);under(c+b,-DECK,c-b,-DECK);under(c-b,-DECK,c-i,-.56)}
   else{under(L,-.42,R,-.42);const count=max(2,round((L-R)/2.3)),step=(L-R-1.5)/(count-1);for(let j=0;j<count;j++){const o=R+.75+step*j;wall(o+.24,1,-.42,-DECK);wall(o-.24,-1,-.42,-DECK);under(o+.24,-DECK,o-.24,-DECK)}}
   for(const [s,o] of t.posts||[])pillar(s,o,L,R)
  }else for(const end of [0,1]){ // the end of a bank or a wall under a deck, or where the road simply stops
   const H=end?t.h1:t.h0,{next}=beyond(g,end);if(H<.5||next&&!next.t.deck)continue
   const s=end?d:0,k=end?1:-1,foot=i=>{const side=i?t.right:t.left;return wide[i]+(side===0?SHELF-.46+H*SLOPE:side===2?1.2:0)},q=(o,Y)=>{const [x,z]=at(s,o);return B.deck.add(x+e[0]*k*.02,Y,z+e[1]*k*.02,e[0]*k,0,e[1]*k,o,Y,WALL,max(0,H-Y),max(0,Y))}
   B.deck.quad(q(wide[0],H-.02),q(-wide[1],H-.02),q(-wide[1],-SINK),q(wide[0],-SINK))
   for(const i of [0,1]){const f=foot(i),w=wide[i],m=i?-1:1;if(f-w>.3)B.deck.i.push(q(w*m,H-.05),q(f*m,-SINK),q(w*m,-SINK))}
  }

  // The middle of an expressway: a guard rail for each side, on one row of posts.
  for(const line of g.middle||[])for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i];if(q.s-p.s<.05)continue
   const v=(o,k,Y,up,N)=>iron(ZINC)(o.x+o.n[0]*k,y(o.s)+.13+Y,o.z+o.n[1]*k,...N,o.s+along,up)
   for(const k of [1,-1]){const f=[[.2,.44],[.25,.49],[.25,.54],[.2,.6],[.25,.66],[.25,.71],[.2,.76]];for(let j=1;j<f.length;j++){const [a,A]=f[j-1],[b,Z]=f[j],l=hypot(b-a,Z-A),no=(Z-A)/l*k,N=[g.n[0]*no,-(b-a)/l,g.n[1]*no];B.steel.quad(v(p,a*k,A,A,N),v(q,a*k,A,A,N),v(q,b*k,Z,Z,N),v(p,b*k,Z,Z,N))}}
   for(let u=ceil((p.s+along)/3)*3-along;u<q.s;u+=3){const f=(u-p.s)/(q.s-p.s),x=p.x+(q.x-p.x)*f,z=p.z+(q.z-p.z)*f,Y=y(p.s+(q.s-p.s)*f)+.13;bar([x,Y-.05,z],[x,Y+.74,z],.07,ZINC);const n_=g.n;bar([x-n_[0]*.2,Y+.6,z-n_[1]*.2],[x+n_[0]*.2,Y+.6,z+n_[1]*.2],.05,ZINC)}}

  function pillar(s,o,L,R){
   const top=y(s)-DECK,seat=K.tall||g.quick?1.15:.95,r=(g.quick?.82:.62)*(o?.8:1),[u,v]=[e,n],column=(c,Y)=>{const [x,z]=at(s,c);let was;const sides=14;for(let i=0;i<=sides;i++){const A=i/sides*PI*2,a=cos(A),b=sin(A),now=[B.deck.add(x+a*r,-.15,z+b*r,a,0,b,A*r,0,PILLAR,Y,0),B.deck.add(x+a*r,Y,z+b*r,a,0,b,A*r,Y,PILLAR,0,Y)];if(was)B.deck.quad(was[0],now[0],now[1],was[1]);was=now}}
   const c=(L+R)/2,reach=o?o+r+.35:min((L-R)/2-.5,(L-R)*.4),deep=o?.75:.95
   // The head: level on top, its underside rising to both ends when it stands on one pillar.
   const q=(a,b,Y,N)=>{const [x,z]=at(s,c+a),X=x+u[0]*b,Z=z+u[1]*b;return B.deck.add(X,Y,Z,...N,a+b,Y,PILLAR,max(0,top-Y),9)},base=top-seat,lip=o?base:top-seat*.5,waist=o?reach:r+.25
   const prof=[[-reach,top],[reach,top],[reach,lip],[waist,base],[-waist,base],[-reach,lip]]
   for(const f of [1,-1]){const N=[u[0]*f,0,u[1]*f],p=prof.map(([a,Y])=>q(a,deep*f,Y,N));for(let i=2;i<p.length;i++)B.deck.i.push(p[0],p[i-1],p[i])}
   for(let i=1;i<prof.length;i++){const [a,Y]=prof[i],[b,W]=prof[(i+1)%prof.length];if(i===prof.length-1)continue;const l=hypot(b-a,W-Y)||1,no=-(W-Y)/l,N=[n[0]*no,(b-a)/l,n[1]*no];B.deck.quad(q(a,deep,Y,N),q(a,-deep,Y,N),q(b,-deep,W,N),q(b,deep,W,N))}
   if(o)for(const k of [1,-1])column(c+o*k,base);else column(c,base)
  }

  // ---- Barriers, rails and lamps
  function edge(a,b,k,side,out,walk,inner){
   const solid=g.quick?t.deck||side===1:!K.city&&(t.deck||side===1),[x0]=[0]
   if(solid){const H=g.quick||K.big?1:.85;pull(B.deck,a,b,k,()=>g.quick?[[h-.02,0],[h+.03,.1],[h+.19,.42],[h+.23,H],[h+.42,H],[h+.46,-.02]]:[[h+.1,0],[h+.12,H],[h+.42,H],[h+.46,-.02]],stone(BARRIER))}
   else if(K.city&&side!==2&&(t.deck||side===1)){
    pull(B.deck,a,b,k,()=>[[h+.02,0],[h+.03,.26],[h+.34,.26],[h+.36,.1]],stone(BARRIER))
    const o=h+.19,line=(o,Y,r,part)=>{const p=at(a,o*k),q=at(b,o*k);bar([p[0],y(a)+Y,p[1]],[q[0],y(b)+Y,q[1]],r,part,6)};line(o,.54,.062,WHITE);line(o,.92,.088,WHITE)
    const c=max(1,round((b-a)/2));for(let i=0;i<c;i++){const s=a+(b-a)*(i+.5)/c,[x,z]=at(s,o*k);bar([x,y(s)+.24,z],[x,y(s)+.9,z],.085,WHITE)}
    if(walk){const r=out-.08,p=at(a,r*k),q=at(b,r*k),N=[n[0]*k,0,n[1]*k],v=(p,s,Y,u)=>B.bars.add(p[0],y(s)+Y,p[1],...N,s+along,u);B.bars.quad(v(p,a,.16,0),v(q,b,.16,0),v(q,b,1.28,1),v(p,a,1.28,1))}
   }else if(K.big||g.quick){ // steel guard rail
    const o=h+(side===2?.5:.42);pull(B.steel,a,b,k,()=>[[o+.05,.44],[o,.49],[o,.54],[o+.05,.6],[o,.66],[o,.71],[o+.05,.76]],iron(ZINC))
    const c=max(1,round((b-a)/3));for(let i=0;i<c;i++){const s=a+(b-a)*(i+.5)/c,[x,z]=at(s,(o+.12)*k);bar([x,y(s)-.1,z],[x,y(s)+.74,z],.065,ZINC)}
   }
   // A message board on one arm, now and then. It is switched off, as in the real pictures.
   if(g.quick&&g.main&&k>0&&!inner&&t.one==='yes'&&g.i%96===37&&b-a>d*.9){const s=d/2,o=out+.5,p=at(s,o),q=at(s,h-3.6),Y=y(s);if(!roof(...p,Y)){const T_=Y+7.4,foot=t.deck?Y-.3:0
    bar([p[0],foot,p[1]],[p[0],T_+.3,p[1]],.19,ZINC,8);for(const u of [T_-.1,T_-1.5])bar([p[0],u,p[1]],[q[0],u,q[1]],.085,ZINC,6)
    const c=at(s,h-1.9),W=1.9,lo=T_-1.75,hi=T_+.35,f=(x,Y_,o_,N)=>B.steel.add(c[0]+n[0]*x+e[0]*o_,Y_,c[1]+n[1]*x+e[1]*o_,...N,x,Y_,o_<0?BOARD:ZINC)
    for(const o_ of [-.14,-.1]){const N=[e[0]*(o_<-.12?-1:1),0,e[1]*(o_<-.12?-1:1)],m=o_<-.12?o_:.02;B.steel.quad(f(-W,lo,m,N),f(W,lo,m,N),f(W,hi,m,N),f(-W,hi,m,N))}
    for(const [x0,x1,y0,y1] of [[-W,W,lo,lo+.07],[-W,W,hi-.07,hi],[-W,-W+.07,lo,hi],[W-.07,W,lo,hi]]){const N=[-e[0],0,-e[1]],v=(x,Y_)=>B.steel.add(c[0]+n[0]*x-e[0]*.15,Y_,c[1]+n[1]*x-e[1]*.15,...N,x,Y_,WHITE);B.steel.quad(v(x0,y0),v(x1,y0),v(x1,y1),v(x0,y1))}}}
   // Lamps along the outer edge.
   if((K.city||g.quick||K.big&&t.deck)&&!inner&&g.i%3===1&&b-a>d*.6){const s=(a+b)/2,o=out-(walk?.3:-.12)-(solid?.2:0),[x,z]=at(s,o*k),Y=y(s);if(roof(x,z,Y))return;const arm=walk?.35:2.4,T_=Y+(walk?8.2:10.6),p=at(s,(o-arm)*k);bar([x,Y-.3,z],[x,T_-.5,z],.1,POST,6,.06);bar([x,T_-.5,z],[x+(p[0]-x)*.3,T_-.08,z+(p[1]-z)*.3],.055,POST,5);bar([x+(p[0]-x)*.3,T_-.08,z+(p[1]-z)*.3],[p[0],T_,p[1]],.05,POST,5)
    const q=at(s,(o-arm-(walk?.85:.6))*k);bar([p[0],T_-.03,p[1]],[q[0],T_,q[1]],.13,BOARD,4)}
  }
 }
 const H_=t=>max(t.h0,t.h1)
 return {build,materials:looks}
}
