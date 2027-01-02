// Surfaces for the buildings of the whole map. Windows, doors, shopfronts and deep corridors are traced inside the wall's own
// shader, so a wall is two triangles at any distance and never changes shape as the car comes near.
// Parts that stand proud of the wall are boxes drawn by the second material. They slide into the wall with distance.
import * as T from 'three'
import {sunDirection,CRISP} from './look.js'

// The same dice in both languages, so boxes land on the windows the shader draws.
export const dice=(i,j,s)=>{let n=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,2246822519))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0}
export const SIGN_COLS=4,SIGN_ROWS=12

// What each sign board sells, in the order of SIGNS: 0 groceries, 1 clothes, 2 plastic and hardware, 3 bags, shoes and cartons, 4 shut, 5 behind glass.
export const STOCK='1520'+'0353'+'3031'+'3523'+'2000'+'5331'+'3223'+'5550'+'0020'+'1030'+'4325'+'5310'
const stockBits=Array.from({length:6},(_,i)=>[...STOCK.slice(i*8,i*8+8)].reduce((v,c,k)=>v+(+c)*16**k,0)+'u').join()
// A shop seen through its front. It needs pGoods and adds what shines out of the dark to glow. The finished block in street.js uses it too.
const GOODS=`// Pictures of stock. Tiles 0 to 3 hang and stand at the front of a shop and are clear in between, 4 to 6 are shelves, 7 holds single things.
// Colour is already multiplied by cover. q runs from the lower left corner.
vec4 goods(float tile,vec2 q,vec2 gx,vec2 gy){const vec2 k=vec2(.5,.25);q=clamp(q,.006,.994);return textureGrad(pGoods,vec2((mod(tile,2.)+q.x)*k.x,1.-(floor(tile*.5)+1.-q.y)*k.y),gx*k,gy*k);}
`
const SHOP=`// The inside of a shop: two layers of stock near the street, then shelves in the dark. Returns the lit stock in front with its cover,
// and adds what shines out of the dark to glow.
vec4 shop(vec2 g,vec2 s,vec3 d,vec4 h,float z1,vec2 gx,vec2 gy,float away){
 float set=floor(h.x*4.),flip=step(.5,h.w);vec2 a=(g+d.xy*(z1/d.z))/s,b=(g+d.xy*((z1+1.15)/d.z))/s;vec4 f=vec4(0.),f2=f;vec2 k=gx/s,l=gy/s;
 if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.)f=goods(set,vec2(mix(a.x,1.-a.x,flip),a.y),k,l);
 if(f.a<.98&&b.x>.04&&b.x<.96&&b.y>0.&&b.y<1.){f2=goods(mod(set+1.+floor(h.z*3.),4.),vec2(mix(1.-b.x,b.x,flip),b.y),k*1.2,l*1.2);f2.rgb*=.2*(.45+.55*b.y)*smoothstep(1.05,.75,b.y);}
 vec3 P=vec3(g,0.),lo=vec3(-.12,-.12,0.),hi=vec3(s.x+.12,s.y+.3,3.2+h.z*2.8),W=(mix(lo,hi,step(0.,d))-P)/d;float t=min(W.x,min(W.y,W.z));vec3 A=P+d*t;
 float deep=A.z/hi.z,light=.17*exp(-deep*3.4)+.012+.02*h.y*smoothstep(.2,.8,deep);vec3 back;
 if(t==W.y)back=d.y<0.?vec3(.15,.12,.09)*light:mix(vec3(.2)*light*.6,vec3(.75,.78,.7),step(.94,fract(A.z*.37+h.z))*step(.35,fract(A.x*.5+h.x))*step(.45,h.z));
 else{vec2 v=t==W.x?A.zy:A.xy;back=goods(4.+min(set,2.),vec2(fract(v.x/4.4+h.y),v.y/2.9),gx/2.6,gy/2.).rgb*light*1.3;}
 glow+=back*(1.-f.a)*(1.-f2.a)*step(away,130.);return vec4(f.rgb+f2.rgb*(1.-f.a),f.a);
}
`
export const INSIDE=GOODS+SHOP
const common=`
uniform sampler2D pCol,pNor,pWear,pSign,pGoods,pStain,pCool;
vec3 gN,glow;float rough,metal,lit,open_,mirror;
vec4 dice(float i,float j,float s){uint n=uint(i+.5)*374761393u+uint(j+.5)*668265263u+uint(s+.5)*2246822519u;n=(n^(n>>13u))*1274126177u;n^=n>>16u;return vec4(n&255u,(n>>8u)&255u,(n>>16u)&255u,n>>24u)/255.;}
float stroke(float d,float h,float px){return clamp((h-d)/px+.5,0.,1.)*min(1.,2.*h/px);}
vec3 signAt(float tile,vec2 q,vec2 gx,vec2 gy){vec2 k=vec2(1./${SIGN_COLS}.,-1./${SIGN_ROWS}.);tile=mod(tile,${SIGN_COLS*SIGN_ROWS}.);q=clamp(q,.012,.988);return textureGrad(pSign,vec2((mod(tile,${SIGN_COLS}.)+q.x)*k.x,1.+(floor(tile/${SIGN_COLS}.)+1.-q.y)*k.y),gx*abs(k),gy*abs(k)).rgb;}
${GOODS}`

const wallHead=`
varying vec4 vSpan,vGrid,vOpen,vLook,vTint,vTrim;varying vec3 vN,vP,vE,vAir;uniform vec3 toSun;
const uint stock_[6]=uint[6](${stockBits});
uniform sampler2D pClay,pClayN,pTin,pTinN,pRoll,pRollN;
#define EDGE(v) clamp((v)/px.x+.5,0.,1.)
#define EDGY(v) clamp((v)/px.y+.5,0.,1.)
// A room behind glass, seen with real parallax. q is the point on the opening, s its size, d the view ray.
vec3 room(vec2 q,vec2 s,vec3 d,float h,float px){
 vec3 p=vec3(q,0.),lo=vec3(-.9-h,-.95,0.),hi=vec3(s.x+.9+fract(h*7.)*.8,s.y+.45,2.6+h*1.6);
 vec3 w=(mix(lo,hi,step(0.,d))-p)/(abs(d)+1e-4)/sign(d+1e-6);float k=min(w.x,min(w.y,w.z));vec3 a=p+d*k;
 vec3 c=mix(vec3(.5,.45,.36),vec3(.3,.4,.42),step(.6,fract(h*13.)))*.5;
 if(k==w.y)c=d.y<0.?vec3(.16,.11,.075):vec3(.55,.53,.48);else if(k==w.x)c*=.75;
 float deep=a.z/hi.z;c*=mix(.3,.04,pow(max(deep,0.),.6));
 float into=d.x/max(d.z,.2)*.1,side=min(q.x,s.x-q.x)+into,drawn=s.x>2.4?0.:s.x*(fract(h*5.3)<.3?.5:.06+.3*fract(h*9.1)),folds=.5+.5*sin((q.x+into)*(27.+14.*fract(h*3.))+sin(q.y*2.+h*9.)*1.6+sin(q.x*7.+h*20.)*1.4);
 vec3 cloth=mix(vec3(.55,.5,.41),mix(vec3(.42,.2,.15),vec3(.2,.31,.34),step(.5,fract(h*3.7))),step(.62,fract(h*17.)));
 if(side<drawn)c=cloth*(.11+.08*mix(.5,folds,smoothstep(.12,.03,px)))*(.55+.45*q.y/s.y);
 if(s.x>2.4){float n=floor(q.x/1.5),b=s.y*(.12+.75*fract(n*.37+h*5.)*step(.35,fract(n*.61+h*7.)));if(q.y>s.y-b)c=vec3(.19,.18,.155)*(.8+.2*mix(.5,step(.5,fract(q.y/.05)),smoothstep(.04,.015,px)))*(.7+.4*fract(n*.77+h));}
 return c;
}
${SHOP}vec3 frameHue(float f){return f<.5?vec3(.6,.58,.52):f<1.5?vec3(.13,.065,.035):f<2.5?vec3(.05,.055,.06):vec3(.36,.37,.37);}
vec3 patchwork(float h){return h<.18?vec3(.66,.43,.1):h<.32?vec3(.06,.13,.33):h<.46?vec3(.66,.64,.58):h<.56?vec3(.4,.12,.06):h<.68?vec3(.25,.38,.53):h<.78?vec3(.06,.16,.1):h<.88?vec3(.64,.54,.33):h<.94?vec3(.42,.05,.05):vec3(.5,.26,.27);}
`

const wallBody=`
 float kind=floor(vGrid.z+.5),seed=floor(vLook.x+.5),age=vLook.z/255.,away=length(vE);int marks=int(vLook.y+.5);
 vec3 N=normalize(vN),e=vE/away,U=abs(N.y)>.98?vec3(1.,0.,0.):normalize(vec3(N.z,0.,-N.x)),V=cross(N,U);
 bool wall=kind<15.5;vec2 at=wall||abs(kind-21.5)<.6?vec2(vSpan.x,vP.y):vSpan.xy,gx=dFdx(at),gy=dFdy(at),px=abs(gx)+abs(gy)+1e-4,mm=at+seed*vec2(3.71,1.93);
 vec3 pl=texture2D(pCol,mm/2.7).rgb*2.,mould=texture2D(pStain,mm.yx*vec2(1.,-1.)/3.3).rgb*vec3(4.02,4.39,5.32);vec4 pk=texture2D(pNor,mm/2.7);float blot=texture2D(pWear,mm*.043+.3).g,run=texture2D(pWear,vec2(mm.x*.23,mm.y*(wall?.031:.09))).b,fine=texture2D(pWear,mm*.21).g;
 // Scuffed house paint on some walls, rough render on others, and on old ones more of the render.
 float skim=mix(pl.r,pl.g,smoothstep(.3,.8,fract(seed*.618)*.7+age*.6));vec3 grain=skim*mix(vec3(1.07,.97,.83),vec3(1.),smoothstep(.55,1.05,skim)),c=vTint.rgb,S=vec3(dot(toSun,U),dot(toSun,V),dot(toSun,N));vec2 tilt=(pk.xy*2.-1.)*.75;
 rough=.94;metal=0.;mirror=1.;lit=1.;open_=1.;glow=vec3(0.);vec3 bn=N;
 if(wall){
  float u=at.x,y=at.y,L=vSpan.y,H=vSpan.z,G=vSpan.w,plan=floor(vGrid.w/8.+.01),ground=floor(vGrid.w-plan*8.+.5),n=max(1.,floor(vGrid.y+.5)),k=max(1.,floor(vGrid.x+.5)),fh=(H-G)/max(n-1.,1.),j=0.,y0=0.,ch=G,over=vLook.w*.05,parapet=vTint.a,top=H+parapet;
  if(y>=G&&n>1.5){j=min(floor((y-G)/fh)+1.,n-1.);y0=G+(j-1.)*fh;ch=fh;}
  float a=vOpen.x,d=vOpen.y,D=vOpen.z,r=vOpen.w,type=kind,cols=max(1.,vTrim.a);
  bool low=j<.5&&ground>.5;
  if(low&&ground!=3.)k=max(1.,floor(L/(ground==6.?3.6:4.6)+.5));
  float w=L/k,i=clamp(floor(u/w),0.,k-1.);vec2 p=vec2(u-(i+.5)*w,y-y0);vec4 h=dice(i,j,seed),h2=h.wzyx;
  float tile=0.,band=0.,sells=0.;
  if(low){
   if(ground==1.){type=h.y<.34?10.:h.y<.6?8.:12.;a=w*.5-.19;d=.12;D=2.85;r=type==10.?.16:type==8.?.3:.02;band=1.;tile=floor(h.x*255.+.5);int t=int(mod(tile,48.));sells=float((stock_[t>>3]>>uint((t&7)*4))&15u);if(sells==4.)type=10.;else if(sells>4.&&type==12.)type=8.;sells=min(sells,3.);r=type==10.?.16:type==8.?.3:.02;}
   else if(ground==2.){type=8.;a=w*.5-.3;d=.1;D=3.;r=.25;cols=3.;if(h.x<.3){d=.9;type=1.;}}
   else if(ground==3.){if(i==floor(mod(seed,k)+.01)){type=9.;a=min(.55,w*.4);d=.02;D=2.15;r=.14;}}
   else if(ground==4.){type=11.;a=w*.5-.2;d=0.;D=2.6;r=5.;}
   else if(ground==5.){type=h.y<.7?10.:0.;a=w*.5-.5;d=.05;D=3.3;r=.15;}
   else if(ground==6.){type=11.;a=w*.5-.34;d=0.;D=2.5;r=2.6;}
  }else if((marks&16)!=0&&h.z<.55)type=0.;
  if(y>H)type=0.;
  bool stock=low&&ground==1.;
  bool arch=type==6.||(low&&ground==6.);
  // Paint, then weather: sun and dust take the strength out of it, rain runs from the top and from window sills, dirt splashes up from the ground.
  c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(1.07,1.,.88),.14+.26*age);
  if((marks&64)!=0){float q=dice(floor(u/(L/max(1.,floor(L/4.6+.5)))),77.,seed).x;c=mix(c,patchwork(q),step(.3,fract(q*7.3))*.85);}
  if((marks&128)!=0&&j<.5)c=mix(c,vTrim.rgb*.8,EDGY(1.05-y));
  // A second paint: pillars, bands at the floors, panels under the windows, a frame round the front, or the whole ground floor.
  if(plan>.5){float m=0.;
   if(plan==1.)m=EDGE(abs(p.x)-w*.5+.24);
   else if(plan==2.)m=max(EDGY(p.y-D-.24),EDGY(.1-p.y)*step(.5,j));
   else if(plan==3.)m=EDGY(d-.03-p.y)*EDGE(a+.12-abs(p.x))*step(G,y);
   else if(plan==4.)m=max(max(EDGE(.7-min(u,L-u)),EDGY(y-H+.5)),EDGY(.32-abs(y-G)));
   else if(plan==5.)m=max(EDGY(G-.06-y),EDGY(y-H+.12));
   else if(plan==6.&&y>G-.1){float o=dice(3.,3.,seed).x*.6*L;m=EDGE(u-o)*EDGE(o+L*(.22+.25*dice(4.,3.,seed).x)-u);}
   c=mix(c,vTrim.rgb,m);}
  vec3 bare=vec3(.3,.29,.265)*(.75+.5*blot);
  float fall=exp(-.3*max(top-y,0.)),low_=exp(-.75*max(y,0.)),foot=low_*low_*low_*low_,sheltered=step(.1,over),stain=smoothstep(.47,.74,run+.24*fall*fall*(1.-sheltered))*(.12+.66*fall*(1.-.75*sheltered));
  if(kind==0.&&!low)stain=max(stain,smoothstep(.4,.7,run*.72+blot*.3+.12*fall)*.8);stain=max(stain,smoothstep(.42,.74,blot+.34*low_*low_)*low_*.7)*(.35+1.1*age);
  // Streaks under a sill, strongest at its two ends, and under the slab at each floor.
  float drip=smoothstep(.4,.62,run+.12*(fine-.5));if(type>.5&&type<3.5&&d>.5){float b=max(d-p.y,0.);stain=max(stain,step(p.y,d)*exp(-b*1.15)*smoothstep(.14,.0,abs(p.x)-a)*(.3+.7*smoothstep(.3,.0,a-abs(p.x)))*drip*(.38+.55*age));}
  if((marks&32)!=0&&y<H)stain=max(stain,exp(-(y<G?G-y:ch-p.y)*1.7)*drip*(.22+.5*age));
  vec3 flake=mix(c,bare*1.5,smoothstep(.66,.7,fine*.5+blot*.45+.13*low_+(pl.r-1.)*.35)*age*.8);
  // Here and there a square has been mended and painted again, and the new paint does not match.
  {vec2 o=vec2(u/2.3,y/1.45),k=floor(o);vec4 t=dice(k.x,k.y+31.,seed);o=abs(o-k-.5-(t.yz-.5)*.3)*vec2(2.3,1.45)-vec2(.25+.45*t.w,.18+.28*t.y);float mend=step(t.x,.035+.075*age)*smoothstep(.03,-.03,max(o.x,o.y)+(fine-.5)*.16);flake=mix(flake,c*mix(vec3(1.16),vec3(.84,.86,.88),step(.6,t.w)),mend*.85);stain*=1.-.75*mend;}
  bool clad=plan==6.&&y>G-.1&&type<.5;
  if(clad){ // flat metal panels with open joints
   vec2 o=abs(fract(vec2(u/1.22,(y-G)/2.44*2.)+.5)-.5)*vec2(1.22,1.22);float joint=max(stroke(o.x,.012,px.x),stroke(o.y,.012,px.y));c*=(.86+.2*blot)*(.95+.1*dice(floor(u/1.22+.5),floor((y-G)/1.22+.5),seed).y)*(1.-.72*joint);c=mix(c,c*.6,clamp(stain*.5,0.,.6));rough=.36;tilt=(dice(floor(u/1.22+.5),floor((y-G)/1.22+.5),seed).zw-.5)*.02;mirror=1.3;
  }else{
   c=flake*grain*(.76+.3*blot);float wet=clamp(stain*1.35+.1*age,0.,1.);
   // Black and green growth from the mould photo where the wall stays wet. Where it is thickest the old plaster shows through.
   c*=mix(vec3(1.),clamp(mould,0.,1.3)*vec3(.66,.66,.58),wet);c=mix(c,mould*vec3(.17,.165,.135),smoothstep(.5,1.,wet)*.55);c=mix(c,vec3(.17,.118,.078),clamp(.62*low_*low_*low_*smoothstep(.25,.7,fine*.6+run*.4+.15*low_)+.3*foot,0.,.75));}
  // A side with no windows still shows its floors: the edge of each slab, and where one day's plaster met the next.
  if(kind==0.&&!low&&!clad){c*=1.-.3*stroke(abs(p.y-.04),.02,px.y)*step(.5,j);c*=1.-.1*step(.5,fract(floor((y-G*.3)/1.5)*.5+floor(u/5.3)*.5));}
  vec3 skin=c;
  // Ledges: the slab over the opening throws shade and keeps light off the wall under it.
  float ys=D+.1,hs=a+.22,dp=(marks&32)!=0?.55:.0;
  if(type==2.){ys=ch-.15;hs=w*.5-.2;dp=1.2;}if(low&&ground<2.5){ys=G-.02-y0;hs=w;dp=1.1;}
  bool in_=type>.5&&abs(p.x)<a&&p.y>d&&(arch?p.y<D||length(vec2(p.x,p.y-D))<a:p.y<D);
  vec3 dd=vec3(dot(e,U)+1e-5,e.y+1e-5,max(-dot(e,N),.03));vec2 q=p;float z=0.;
  if(in_){
   float crown=arch?D+a:D,t=r/dd.z;q=p+dd.xy*t;vec2 size=vec2(a*2.,crown-d);
   if(abs(q.x)<a&&q.y>d&&q.y<crown){
    z=r;vec2 g=q-vec2(-a,d);float f=float(marks&3);
    if(type<2.5||type==6.||type==8.&&!stock){
     // Sliding or hinged window: bars, then glass with the room behind it.
     float C=type==8.?max(1.,floor(size.x/1.5+.5)):cols,bx=abs(fract(g.x/size.x*C+.5)-.5)*size.x/C,ty=type==8.?.78:type==2.?.0:h.w<.5?.72:0.,by=min(g.y,size.y-g.y);if(ty>0.)by=min(by,abs(g.y-size.y*ty));
     float bar=max(stroke(bx,.032,px.x),stroke(by,.032,px.y));
     vec3 in3=vec3(.045,.05,.052)*(.6+h.z);if(away<95.)in3=mix(room(g,size,dd,h.x,px.x),in3,smoothstep(70.,95.,away));
     glow=in3*(1.-bar);col_=mix(vec3(.02),frameHue(f)*(.8+.3*blot),bar);rough=mix(.06,.6,bar);mirror=3.-2.*bar;tilt=(h2.xy-.5)*.03*(1.-bar)+(vec2(fine,blot)-.5)*.02;
     if((marks&4)!=0&&type==1.){vec2 o=p+dd.xy*(.05/dd.z);float grille=max(stroke(abs(fract(o.x/.13)-.5)*.13,.008,px.x),stroke(abs(fract((o.y-d)/size.y*3.)-.5)*size.y/3.,.01,px.y));col_=mix(col_,frameHue(f)*.9,grille);glow*=1.-grille;rough=mix(rough,.6,grille);}
    }else if(type==9.){
     vec2 b=abs(fract(vec2(g.x/size.x*2.,g.y/size.y*3.))-.5);float panel=smoothstep(.3,.34,max(b.x,b.y));col_=mix(vec3(.1,.045,.02),vec3(.16,.075,.035),panel)*(.7+.6*fine);rough=.55;tilt*=.3;
    }else if(type==10.){
     // Roller shutter: the photo carries the slats and the rust, the paint differs from shop to shop.
     vec2 m=(g+vec2(h.z*3.,h.w*2.))/2.1;vec3 hue=h.x<.34?vec3(.36,.37,.36):h.x<.56?vec3(.5,.44,.32):h.x<.72?vec3(.17,.105,.065):h.x<.86?vec3(.06,.13,.27):h.x<.93?vec3(.09,.19,.13):vec3(.3,.07,.045);
     vec3 k=textureGrad(pRoll,m,gx/2.1,gy/2.1).rgb*vec3(3.79,5.2,8.06);vec4 k2=textureGrad(pRollN,m,gx/2.1,gy/2.1);
     col_=hue*mix(k,vec3(dot(k,vec3(.333))),.4)*(.66+.55*blot);col_=mix(col_,vec3(.16,.085,.045),smoothstep(.5,.75,run)*.5*(1.-g.y/size.y*.6));col_*=mix(1.,.6,EDGY(g.y-size.y+.26))*(.55+.45*smoothstep(0.,.35,g.y));
     col_=mix(col_,vec3(.1),max(EDGE(.05-min(g.x,size.x-g.x)),stroke(abs(g.y-.05),.05,px.y))*.7);tilt=(k2.xy*2.-1.)*1.1;rough=.5+.3*k2.z;metal=.15;
    }else if(type==12.){
     vec4 f=shop(g,size,dd,vec4((sells+.5)/4.,h.yzw),.18,gx,gy,away);col_=f.rgb*(.55+.45*smoothstep(size.y,size.y*.55,g.y));rough=.85;tilt*=.2;if(f.a>.5){z=.2;q+=dd.xy*(.18/dd.z);}
    }else if(type==8.){
     // Shop window: posters stuck on the glass, goods close behind it, a dark room past them.
     float C=max(1.,floor(size.x/1.5+.5)),W=size.x/C,i2=floor(g.x/W),bx=abs(fract(g.x/W+.5)-.5)*W;vec4 t2=dice(i2,3.,seed+i);vec2 k=vec2(W-.26,.45+.6*t2.z),o=(vec2(g.x-i2*W-.13,g.y-.65-t2.y*.7))/k;
     vec4 f=shop(g,size,dd,vec4((sells+.5)/4.,h.yzw),.4,gx,gy,away);glow+=f.rgb*.11;col_=vec3(.015);rough=.05;mirror=3.2;tilt=(t2.xy-.5)*.035+(vec2(fine,blot)-.5)*.015;
     if(t2.x<.42&&o.x>0.&&o.x<1.&&o.y>0.&&o.y<1.){float n=floor(t2.w*31.9),edge=step(.05,min(o.x,1.-o.x))*step(.2,o.y)*step(o.y,.95);vec2 c8=vec2(.125,.25);col_=mix(t2.z<.5?vec3(.6,.58,.52):patchwork(t2.z*1.9-.9),goods(7.,(vec2(mod(n,8.),3.-floor(n/8.))+clamp(vec2(o.x,(o.y-.2)/.75),.04,.96))*c8,gx/k*c8,gy/k*c8).rgb*1.2,edge)*.8;glow=vec3(0.);rough=.25;mirror=1.4;} // a product poster
     float bar=max(stroke(bx,.03,px.x),max(stroke(abs(g.y-size.y*.8),.03,px.y),stroke(min(g.y,size.y-g.y),.05,px.y)));col_=mix(col_,frameHue(h.z<.5?2.:3.)*.8,bar);glow*=1.-bar;rough=mix(rough,.5,bar);mirror=mix(mirror,1.,bar);
    }else if(type==11.){
     col_=skin*.8;float door=step(abs(fract(q.x/2.2)-.5),.22)*step(q.y,2.1);col_=mix(col_,vec3(.05,.055,.06),door);
    }else{
     // Deep corridor or loggia: a back wall with a door and a window in it.
     vec2 b=vec2(q.x/a,q.y);col_=mix(skin,vTrim.rgb*grain,type==3.?.25:.1);float door=step(-.75,b.x)*step(b.x,-.75+.95/a)*step(b.y,2.1),pane=step(.0,b.x)*step(b.x,.8)*step(.95,b.y)*step(b.y,2.15);
     if(type==3.){pane=step(abs(b.x),.62)*step(b.y,2.2);door=0.;}
     if(pane>.5){float bx=abs(fract((b.x+.62)*a/.72)-.5)*.72;float bar=stroke(.36-bx,.03,px.x);col_=mix(vec3(.02),frameHue(f),bar);glow=vec3(.05,.055,.055)*(.5+h.y)*(1.-bar);rough=mix(.08,.6,bar);mirror=2.;if(h.z<.45&&bar<.5){glow=vec3(.1,.09,.075)*(.5+h.x);}}
     if(door>.5)col_=vec3(.15,.075,.035)*(.7+.5*fine);
    }
   }else{
    vec2 g=vec2((sign(dd.x)*a-p.x)/dd.x,((dd.y>0.?crown:d)-p.y)/dd.y);bool side=g.x<g.y;t=min(g.x,g.y);q=p+dd.xy*t;z=min(t*dd.z,r);bn=side?-sign(dd.x)*U:vec3(0.,-sign(dd.y),0.);
    col_=type==11.||type==7.||type==3.?(side?skin:dd.y>0.?skin*.9:vec3(.2,.19,.17)*grain):type==12.?vec3(.22,.2,.18):skin;tilt*=.5;
   }
   c=col_;
   // Shade inside the opening: less sky near the lintel and the sides.
   vec2 edge=vec2(a-abs(q.x),crown-q.y);open_=mix(1.,(.42+.58*smoothstep(0.,z*1.6+.02,edge.y))*(.7+.3*smoothstep(0.,z+.02,edge.x)),smoothstep(0.,.1,z));if(r>1.)open_*=mix(1.,.5,z/r);
   if(type==3.&&p.y<1.05){ // railing in the plane of the wall
    float bar=max(stroke(abs(fract(p.x/.13)-.5)*.13,.011,px.x),stroke(abs(p.y-1.),.035,px.y));bar=max(bar,smoothstep(.05,.14,px.x)*.3);c=mix(c,vTrim.rgb*.6,bar);glow*=1.-bar;rough=mix(rough,.6,bar);open_=mix(open_,1.,bar);if(bar>.5){z=0.;q=p;bn=N;}}
   if(type>6.5&&type<7.5&&p.y<1.0&&p.y>.9)c=vTrim.rgb*grain;
  }else{
   // Lines that read as ledges from far off, and sit under the real ones close by.
   float flat_=smoothstep(85.,125.,away),b=0.;
   if(type>.5&&type<1.5||type==6.)b=stroke(abs(p.y-d+.04),.04,px.y)*step(abs(p.x),a+.08);
   if(dp>0.&&type!=2.&&!(low&&ground<2.5))b=max(b,stroke(abs(p.y-ys-.045),.045,px.y)*step(abs(p.x),hs));
   if((marks&8)!=0){float o=arch&&p.y>D?length(vec2(p.x,p.y-D))-a:max(abs(p.x)-a,max(d-p.y,p.y-(arch?D+9.:D)));if(type>.5&&type<9.5&&o<.17){b=max(b,1.);tilt+=vec2(sign(p.x),0.)*smoothstep(.11,.17,o)*.5;open_*=.85+.15*smoothstep(.0,.05,o);}else if(type>.5&&type<9.5)open_*=1.-.3*smoothstep(.27,.17,o);}
   if(parapet>.05)b=max(b,stroke(abs(top-.05-y),.05,px.y));
   if((marks&32)!=0&&y>G-.1&&y<H+.1&&n>1.5){float o=abs(y-y0-(p.y>ch*.5?ch:0.));b=max(b,stroke(o,.06,px.y));}
   if(band>.5&&p.y>D+.08&&p.y<G-.12&&abs(p.x)<w*.5-.1){vec2 s=vec2(w-.2,G-D-.2);c=signAt(tile,(p-vec2(-s.x*.5,D+.08))/s,gx/s,gy/s)*(.8+.25*blot);rough=.5;tilt*=.1;}
   else c=mix(c,vTrim.rgb*grain*(.8+.35*blot)*mix(1.,.6,stain),b);
   if(type==2.&&p.y<1.){float bar=(marks&3)==2?.55:1.;c=mix(c,mix(vTrim.rgb*.7,skin,step(1.,bar)*.6),flat_*bar*step(abs(p.x),w*.5-.2));}
   if(ground==3.&&y<.32)c=mix(c,bare,.65);
  }
  float bay=plan==7.?min(min(u-L*.08-.2,L*.92-.2-u),min(p.y-.28,ch-.22-p.y)):-1.;if(bay>0.&&j>.5){ // pierced blocks over a bay of the upper front
   vec2 o=fract(vec2(u,y-G)/.4)-.5;float e1=min(abs(abs(o.x)+abs(o.y)-.5),min(abs(o.x),abs(o.y))+.02),k=1.-smoothstep(.07,.07+.9*max(px.x,px.y),e1)*mix(1.,.55,smoothstep(.15,.4,max(px.x,px.y)));vec2 f=abs(o);k=max(k,smoothstep(.44-px.x,.46,max(f.x,f.y)));k*=.8+.2*smoothstep(.0,.25,bay);
   c=mix(c*.1+vec3(.008),vTrim.rgb*grain*mix(vec3(1.),min(mould,1.1),.35),k);glow*=1.-k;glow*=.3;rough=mix(rough,.9,k);mirror=mix(1.,mirror,0.);open_=mix(.35,.95,k);tilt*=.4;bn=N;z=0.;q=p;}
  // The sun, followed back out of the opening and past the ledge.
  if(S.z<.02)lit=0.;
  else{
   vec2 o=q+S.xy*(z/S.z),soft=px*.7+.012+z*.02;if(z>.001){float crown=arch?D+a*.8:D;lit=smoothstep(-soft.x,soft.x,a-abs(o.x))*smoothstep(-soft.y,soft.y,crown-o.y)*smoothstep(-soft.y,soft.y,o.y-d);}
   if(dp>0.&&o.y<ys){float t=(ys-o.y)/S.y,out_=t*S.z;lit*=1.-smoothstep(dp+.03+px.y,dp-.03-px.y,out_)*smoothstep(hs+.04+px.x,hs-.04-px.x,abs(o.x+S.x*t));}
   if(over>.05&&y<H)lit*=1.-smoothstep(over+.05,over-.05,(H-y)/S.y*S.z);
  }
  if(dp>0.&&p.y<ys&&z<.01)open_*=1.-min(.55,.35+dp*.3)*exp(-(ys-p.y)/(.22+dp*.45))*smoothstep(hs+.1,hs-.1,abs(p.x));
  if(over>.05)open_*=1.-.55*exp(-max(H-y,0.)/(.15+over*.8));
  open_*=.72+.28*smoothstep(0.,1.1,y);
  // Rooms finer than a pixel turn into one even tone.
  float blur=smoothstep(.45,1.5,max(px.x*.8,px.y));if(type>.5&&type<12.5&&blur>0.){float area=clamp(2.*a*(D-d)/(w*ch),0.,1.);vec3 mean=mix(skin,vec3(.055,.06,.062),area*.85);c=mix(c,mean,blur);glow*=1.-blur;rough=mix(rough,.9,blur);mirror=mix(mirror,1.,blur);open_=mix(open_,.9,blur);lit=mix(lit,.9,blur);tilt*=1.-blur;}
  if(kind==5.&&y<H&&!low){
   // Curtain wall: glass from slab to slab, a darker band at every floor, thin metal lines. No two panes hang quite true, blinds
   // are down to different heights, and a room or two has its lights on.
   float panes=max(1.,floor(L/1.45+.5)),cw=L/panes,ci=floor(u/cw),band_=step(p.y,d)+step(D,p.y);vec4 t=dice(ci,j,seed),t3=dice(floor(ci/3.),j,seed+5.);vec2 o=vec2(abs(fract(u/cw+.5)-.5)*cw,min(abs(p.y-d),abs(p.y-D)));
   float bar=max(stroke(o.x,.028,px.x),stroke(o.y,.03,px.y)),drop=(t3.x<.5?t3.y*.55+.12*step(.5,t.y):t.y<.3?t.x:0.)*(D-d),slat=.75+.25*mix(.5,step(.5,fract(p.y/.07)),smoothstep(.05,.02,px.y)),blind=(1.-band_)*EDGY(p.y-D+drop)*step(.01,drop);vec3 tone=vTint.rgb;
   c=mix(tone*.05,mix(tone*.3,vTrim.rgb*.5,step(5.5,plan)),clamp(band_,0.,1.));glow=band_>.5?vec3(0.):vec3(.012,.016,.018)*(.4+1.4*t.z)+step(.9,t3.z)*vec3(.2,.19,.15)*smoothstep(d,D,p.y)*.5;
   c=mix(c,vec3(.27,.26,.23)*slat*(.6+.5*t3.w)*(.5+.5*tone/max(tone.g,.1)),blind*.85);glow*=1.-blind;
   c=mix(c,frameHue(float(marks&3)),bar*.8);glow*=1.-bar;rough=mix(.05+.05*t.w,.5,bar);metal=.1;mirror=mix((2.2+2.6*t.w)*(1.-.45*blind),1.,max(bar,band_*.6));tilt=(t.zw-.5)*.06+(vec2(fine,blot)-.5)*.02;open_=1.;lit=mix(.35,1.,max(bar,band_));
   c*=.8+.25*blot;
  }
 }else{
  float t=at.y,sharp=smoothstep(.09,.025,max(px.x,px.y));
  if(kind==16.){ // clay tiles, from the photo, gone dark and green with the rains
   vec2 m=(at+seed*.37)/4.3,g1=gx/4.3,g2=gy/4.3;vec3 k=textureGrad(pClay,m,g1,g2).rgb*vec3(3.15,11.8,43.);vec4 k2=textureGrad(pClayN,m,g1,g2);
   float old=clamp(smoothstep(.3,.66,run*.4+blot*.4+fine*.25)*(.45+.75*age)+.1+.35*age,0.,.94);c*=mix(vec3(dot(k,vec3(.5,.35,.15))),k,.3)*(.62+.5*blot);c=mix(c,(c*vec3(.34,.42,.5)+vec3(.012,.012,.009))*min(mould,1.3),old);
   tilt=(k2.xy*2.-1.)*1.2;rough=.92;if(vSpan.w-t<.16)c=vTint.rgb*.7*(.6+.5*fine);
  }else if(kind==17.){ // painted or bare corrugated iron
   vec2 m=(at+seed*.21)/1.7,g1=gx/1.7,g2=gy/1.7;vec3 k=textureGrad(pTin,m,g1,g2).rgb*5.2;vec4 k2=textureGrad(pTinN,m,g1,g2);
   float joint=stroke(abs(fract(t/2.6)-.5)*2.6,.02,px.y)+stroke(abs(fract(at.x/.82)-.5)*.82,.008,px.x)*.5,rust=smoothstep(.56-.2*age,.74,run*.55+fine*.45)*(.25+.75*age);
   c*=k*(.68+.5*blot)*(1.-.4*joint*sharp);c=mix(c,mix(vec3(.16,.065,.03),vec3(.25,.12,.06),fine)*min(k,1.2),rust);tilt=(k2.xy*2.-1.)*1.1;rough=.5+.35*max(age,rust);metal=.3*(1.-rust);
  }else if(kind==18.){ // corrugated fibre cement, black with mould
   float x=at.x/.177*6.2832,joint=stroke(abs(fract(t/1.7)-.5)*1.7,.02,px.y);c*=(.75+.45*blot)*(1.-.35*joint);c=mix(c,vec3(.05,.05,.045),smoothstep(.4,.68,run*.5+blot*.5)*(.35+.6*age));c*=mix(1.,.8+.25*sin(x),sharp);tilt=vec2(-cos(x)*.5,0.)*sharp;rough=.95;
  }else if(kind==19.){c*=min(mould,1.3)*(.55+.6*blot)*(1.-.35*smoothstep(.5,.75,fine));} // roof deck
  else if(kind==20.){c*=grain*(.8+.35*blot);c*=mix(vec3(1.),min(mould,1.15)*.8,smoothstep(.35,.7,run)*(.3+.7*age));open_=N.y<-.5?.42:.9;} // soffit, fascia, slab
  else if(kind==21.){ // boundary walls: 0 plaster, 1 cement blocks, 2 dressed stone, 3 iron sheets, 4 plaster in two paints, 5 bare brick
   float y=vP.y,top=vSpan.w,wx=vSpan.x,x=abs(fract(wx/vSpan.z+.5)-.5)*vSpan.z,wet=max(smoothstep(.4,.72,run*.8+.1*fine+.36*exp(-(top-y)*3.2)),smoothstep(.38,.7,blot+.42*exp(-y*2.6)))*(.3+.6*age);int sort=marks&7;
   if(sort==3){ // a row of odd sheets
    float i=floor(wx/.78);vec4 h=dice(i,1.,seed);float e=fract(wx/.78)*.78;vec2 m=vec2(wx+h.y*3.,y+h.z*3.)/1.5;vec3 k=textureGrad(pTin,m,gx/1.5,gy/1.5).rgb*5.2;c=mix(c,h.x<.3?vec3(.1,.17,.27):h.x<.45?vec3(.3,.11,.07):h.x<.6?vec3(.4,.39,.36):c,.75)*k*(.6+.6*h.w);
    c=mix(c,vec3(.2,.085,.04)*min(k,1.2),smoothstep(.5,.72,run*.55+fine*.45)*(.35+.65*h.z));c*=1.-.7*stroke(min(e,.78-e),.012,px.x);tilt=(textureGrad(pTinN,m,gx/1.5,gy/1.5).xy*2.-1.)*1.1;rough=.7;c*=.55+.45*smoothstep(0.,.5,y);
   }else{
    if(sort==0||sort==4){float post=step(x,.17);tilt.x+=(smoothstep(.13,.16,x)*smoothstep(.2,.16,x))*.7*sign(fract(wx/vSpan.z+.5)-.5);if(sort==4)c=mix(c,c*vec3(.34,.3,.28),EDGY(.62-y));c*=1.-.12*(1.-post)*smoothstep(.3,.17,x);}
    else{float hi=sort==2?.34:sort==1?.2:.075,wd=sort==2?.68:sort==1?.4:.225,row=floor(y/hi),e=wx/wd+.5*mod(row,2.)+(sort==2?.17*sin(row*7.):0.);vec4 h=dice(mod(floor(e)+512.,256.),row+8.,seed);vec2 o=(.5-abs(fract(vec2(e,y/hi))-.5))*vec2(wd,hi);float gap=sort==2?.014:.006,k=max(stroke(o.x,gap,px.x),stroke(o.y,gap,px.y));
     if(sort==2){wet*=mix(.3,1.,smoothstep(.35,.95,y/top+.3*(blot-.5)));c*=mix(vec3(1.),min(mould,1.35),.55)*(.85+.5*h.x);vec2 r_=smoothstep(.06,.01,o)*sign(fract(vec2(e,y/hi))-.5);tilt=tilt*2.+r_*.8+(vec2(fine,blot)-.5)*.5;c*=1.-.72*k;}
     else if(sort==1){c=vec3(.25,.24,.22)*(.72+.45*h.x)*(1.-.5*k);}
     else{c=mix(vec3(.3,.115,.06),vec3(.2,.085,.055),h.x)*(.7+.6*h.y);c=mix(c,vec3(.3,.28,.24),k);}}
    c*=grain*(.74+.36*blot);c*=mix(vec3(1.),clamp(mould,0.,1.25)*vec3(.6,.62,.52),clamp(wet*1.15,0.,1.));c=mix(c,mould*vec3(.14,.14,.11),smoothstep(.6,1.,wet)*.5);
   }
   c=mix(c,vec3(.2,.12,.07),.6*exp(-y*4.)*smoothstep(.2,.6,fine+.15));open_=.62+.38*smoothstep(0.,.9,y);
  }else if(kind==22.){ // steel gate
   float y=vP.y,x=vSpan.x;float leaf=vSpan.z*.5,g=abs(x-leaf),rail=max(max(stroke(abs(y-.2),.04,px.y),stroke(abs(y-vSpan.w+.06),.04,px.y)),stroke(abs(y-1.1),.03,px.y)),post=max(stroke(g,.03,px.x),stroke(abs(g-leaf+.03),.03,px.x));
   float rib=abs(fract(x/.14)-.5)*2.;c*=mix(.9,.7+.4*smoothstep(.1,.5,rib),sharp);c=mix(c*.8,c*1.25,max(rail,post));c=mix(c,vec3(.17,.08,.04),smoothstep(.55,.75,run*.5+fine*.5)*age);rough=.55;metal=.2;tilt*=.2;
  }else if(kind==23.){c*=.9+.2*blot;rough=.45;tilt*=.1;open_=.9;} // tank
  else if(kind==24.){c*=min(mould,1.25)*(.7+.5*blot);rough=.95;} // rough cement
  else if(kind==25.){ // paved yard, with joints, oil and dust
   vec2 b=abs(fract(at/1.8)-.5)*1.8;float joint=max(stroke(.9-b.x,.008,px.x),stroke(.9-b.y,.008,px.y));c*=mix(vec3(1.),min(mould,1.3),.45)*(.6+.6*blot)*(1.-.4*joint);c*=1.-.45*smoothstep(.58,.74,fine*.6+run*.4);c=mix(c,vec3(.19,.15,.1),.45*smoothstep(.4,.7,blot*.5+fine*.5));tilt*=.5;}
 }
 gN=normalize(bn*sqrt(max(.05,1.-dot(tilt,tilt)))+(bn==N?U*tilt.x+V*tilt.y:vec3(0.)));
 diffuseColor.rgb=c;`

function swap(text,pairs){for(const [a,b] of pairs){if(!text.includes(a))throw Error('facade shader: missing '+a);text=text.replace(a,b)}return text}

// Light from the whole sky changes slowly over a flat wall, so the wall looks it up at its corners and only bends it by the slope.
const ambient=sh=>{const h=sh.envMapCubeUVHeight;if(!h)return ['',''];const most=Math.log2(h)-2
 return [`#define ENVMAP_TYPE_CUBE_UV
#define CUBEUV_TEXEL_WIDTH ${1/(3*Math.max(2**most,112))}
#define CUBEUV_TEXEL_HEIGHT ${1/h}
#define CUBEUV_MAX_MIP ${most}.0
uniform sampler2D envMap;uniform mat3 envMapRotation;uniform float envMapIntensity;
${T.ShaderChunk.cube_uv_reflection_fragment}
`,'vAir=PI*textureCubeUV(envMap,envMapRotation*normal,1.).rgb*envMapIntensity;']}
const corners=['#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps.replace('getIBLIrradiance( geometryNormal )','vAir*max(.35,1.+.6*(gN.y-vN.y))').replace('radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );','if(material.roughness>.8)radiance+=iblIrradiance*RECIPROCAL_PI;else radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);')]
// A mirror picks up the houses across the street, not the open sky, when it looks level.
const after=`#include <lights_fragment_end>
 reflectedLight.directDiffuse*=lit;reflectedLight.directSpecular*=lit;reflectedLight.indirectDiffuse*=open_;
 if(mirror>1.01){vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);vec2 far_=normalize(R.xz+1e-4);float line=.1+.5*textureLod(pWear,far_*.43+.5,3.).g*textureLod(pWear,far_*1.7,2.).g*2.;reflectedLight.indirectSpecular*=mirror*open_*mix(.16,1.,smoothstep(line-.03,line+.05,R.y));}else reflectedLight.indirectSpecular*=open_*.7;
 totalEmissiveRadiance+=glow;`

export function createFacades(surf){
 // The photos and the wear map are already loaded by the shared surfaces.
 const {plaster,stained,clay,tin,roller}=surf.photos,uniforms={pCol:{value:plaster[0]},pNor:{value:plaster[1]},pStain:{value:stained[0]},pClay:{value:clay[0]},pClayN:{value:clay[1]},pTin:{value:tin[0]},pTinN:{value:tin[1]},pRoll:{value:roller[0]},pRollN:{value:roller[1]},
  pWear:{value:surf.wear},pSign:{value:signSheet()},pGoods:surf.goods,pCool:{value:surf.photos.cooler[0]},toSun:{value:sunDirection},eye:{value:new T.Vector3()}}

 surf.goods.value=goodsSheet()
 const wall=new T.MeshStandardMaterial({roughness:1,metalness:0})
 wall.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,uniforms);const [head,sky]=ambient(sh)
  sh.vertexShader='invariant gl_Position;attribute vec4 span,grid,open,look,tint,trim;varying vec4 vSpan,vGrid,vOpen,vLook,vTint,vTrim;varying vec3 vN,vP,vE,vAir;\n'+head+swap(sh.vertexShader,[['#include <begin_vertex>',`#include <begin_vertex>
   vSpan=span;vGrid=grid;vOpen=open*.05;vLook=look;vTint=vec4(tint.rgb*tint.rgb,tint.a*12.75);vTrim=vec4(trim.rgb*trim.rgb,floor(trim.a*255.+.5));vN=normal;vP=position;vE=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;${sky}`]])
  sh.fragmentShader=CRISP+common+wallHead+swap(sh.fragmentShader,[['#include <map_fragment>','vec3 col_=vec3(0.);{'+wallBody+'}'],['#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.04,1.);'],['#include <metalnessmap_fragment>','float metalnessFactor=metal;'],
   ['#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);'],...(sky?[corners]:[]),['#include <lights_fragment_end>',after]])
 }
 wall.customProgramCacheKey=()=>'photo-facade'

 // ---- Boxes fixed to walls: x along the wall, y up, z out of it.
 const place=`
  float turn_=spot.w;vec3 bU=vec3(cos(turn_),0.,sin(turn_)),bN=vec3(-bU.z,0.,bU.x);
  float gone=smoothstep(.72,1.,distance((modelMatrix*vec4(spot.xyz,1.)).xz,eye.xz)/sort.z);
  vec3 box_=spot.xyz+bU*position.x*size.x+vec3(0.,position.y*size.y-push.y*position.z,0.)+bN*mix(push.x+position.z*size.z,-.07,gone);`
 const head='attribute vec4 spot,hue,sort;attribute vec3 size;attribute vec2 push;uniform vec3 eye;\n'
 const fit=new T.MeshStandardMaterial({roughness:1,metalness:0,shadowSide:T.FrontSide}) // the boxes have no back face
 fit.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,uniforms)
  sh.vertexShader=head+'varying vec3 vIn,vSize,vHue,vFace;varying vec4 vSort;\n'+swap(sh.vertexShader,[
   ['#include <beginnormal_vertex>',place+`vec3 objectNormal=bU*normal.x+bN*normal.z+vec3(0.,normal.y,0.);if(abs(normal.y)>.5&&push.y>0.)objectNormal=normalize(vec3(0.,size.z,0.)+bN*push.y)*normal.y;`],
   ['#include <begin_vertex>','vec3 transformed=box_;vIn=vec3(position.x*size.x,position.y*size.y,position.z*size.z);vSize=size;vHue=hue.rgb*hue.rgb;vFace=normal;vSort=vec4(sort.xyw,hue.a*255.);']])
  sh.fragmentShader=CRISP+common+'varying vec3 vIn,vSize,vHue,vFace;varying vec4 vSort;\n'+swap(sh.fragmentShader,[['#include <map_fragment>',`{
   float kind=floor(vSort.x+.5),seed=vSort.z;vec2 at=abs(vFace.x)>.5?vIn.zy:abs(vFace.y)>.5?vIn.xz:vIn.xy,gx=dFdx(at),gy=dFdy(at),px=abs(gx)+abs(gy)+1e-4,mm=at+seed*vec2(.71,.37);
   vec3 c=vHue;float skim=texture2D(pCol,mm/2.7).g*2.,blot=texture2D(pWear,mm*.06+.3).g,run=texture2D(pWear,vec2(mm.x*.4,mm.y*.05)).b,fine=texture2D(pWear,mm*.3).g;
   vec3 grain=skim*mix(vec3(1.07,.97,.83),vec3(1.),smoothstep(.55,1.05,skim));rough=.92;metal=0.;mirror=1.;lit=1.;glow=vec3(0.);gN=vec3(0.);
   open_=mix(.62,1.,smoothstep(0.,.3,vIn.z))*(vFace.y<-.5?.5:1.);
   if(kind<.5){c*=grain*(.8+.35*blot);c*=mix(vec3(1.),texture2D(pStain,mm/2.9).rgb*vec3(2.5,2.7,2.9),smoothstep(.3,.62,run+.12)*(vFace.y>.5?1.:.8));}
   else if(kind<1.5){ // air conditioner
    // The scan: clean in the upper row, rusted in the lower. The front takes three quarters of a row, the side the rest.
    float row=step(.55,fract(seed*.377));vec2 q=vFace.z>.5?vec2((vIn.x/vSize.x+.5)*.75,vIn.y/vSize.y):vec2(.75+.25*vIn.z/vSize.z,vIn.y/vSize.y);
    vec3 k=abs(vFace.y)>.5?vec3(.34,.335,.32):textureGrad(pCool,vec2(q.x,(clamp(q.y,.01,.99)+1.-row)*.5),gx/vSize.xy*vec2(.75,.5),gy/vSize.xy*vec2(.75,.5)).rgb;c=k*c*1.7*(.72+.4*blot);c=mix(c,c*vec3(.62,.5,.38),smoothstep(.5,.75,run)*.6);rough=.55;}
   else if(kind<2.5){ // bars, with sky between them
    float x=abs(vFace.x)>.5?vIn.z:vIn.x,w=abs(vFace.x)>.5?px.x:px.x,bar=max(stroke(abs(fract(x/.125)-.5)*.125,.011,w),max(stroke(abs(vIn.y-vSize.y+.03),.03,px.y),stroke(abs(vIn.y-.06),.02,px.y)));
    if(abs(vFace.y)>.5)discard;if(bar<.25+.5*fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))))discard;rough=.55;metal=.2;}
   else if(kind<3.5){ // sign board
    if(abs(vFace.z)>.5){vec2 q=vIn.xy/vSize.xy+vec2(.5,0.);vec2 e=min(vIn.xy+vec2(vSize.x*.5,0.),vec2(vSize.x*.5,vSize.y)-vIn.xy);float rim=max(stroke(min(e.x,e.y),.035,min(px.x,px.y)),0.);c=signAt(vSort.y,q,gx/vSize.xy,gy/vSize.xy)*(.7+.3*blot);c*=mix(vec3(1.),vec3(.5,.45,.38),smoothstep(.45,.75,run)*.6);c=mix(c,vec3(.16,.16,.155)*(.7+.5*fine),rim);open_=1.;}else c=vec3(.09,.085,.08);rough=.4;}
   else if(kind<4.5){ // awning: 0 striped cloth, 1 plain cloth
    float s=step(.5,fract(vIn.x/.5))*step(vSort.y,.5);c*=.8+.25*sin(vIn.x*9.+seed);c=mix(c,vec3(.6,.57,.5),abs(vFace.x)>.5?0.:s)*(.75+.4*blot);rough=.95;open_=vFace.y<-.5?.6:1.;if(vFace.y<-.5)glow=c*.12;}
   else if(kind<5.5){c*=.85+.3*blot;rough=.45;metal=.35;} // metal
   else if(kind<6.5){rough=.06;mirror=3.;c=vec3(.02,.03,.03);glow=vec3(.03,.04,.04);} // glass rail
   else if(kind<7.5){ // goods stood outside: each box shows one thing from the sheet of stock
    if(abs(vFace.y)<.5){vec2 q=vec2(abs(vFace.x)>.5?vIn.z/vSize.z:vIn.x/vSize.x+.5,vIn.y/vSize.y),k=vec2(.125,.25);float n=vSort.y;q=clamp(q,.03,.97);c=goods(7.,(vec2(mod(n,8.),3.-mod(floor(n/8.),4.))+q)*k,gx/(abs(vFace.x)>.5?vSize.zy:vSize.xy)*k,gy/(abs(vFace.x)>.5?vSize.zy:vSize.xy)*k).rgb;c*=(.55+.45*smoothstep(0.,.25,vIn.y))*(.8+.3*blot);}else c*=.5*(.6+.5*fine);rough=.8;}
   else if(kind>8.5){if(abs(vFace.x)>.5){vec2 q=vec2(vFace.x>0.?1.-vIn.z/vSize.z:vIn.z/vSize.z,vIn.y/vSize.y),s=vSize.zy;c=signAt(vSort.y,q,gx/s,gy/s)*(.82+.25*blot);open_=1.;}else c=vec3(.08);rough=.45;} // sign that stands out over the pavement
   else{float x=vIn.x/.1;c*=(.7+.4*blot)*(.85+.25*sin(x*6.2832)*smoothstep(.06,.02,px.x));c=mix(c,vec3(.19,.085,.04)*(.7+.6*fine),smoothstep(.46,.68,run*.5+fine*.5)*.8);rough=.6;metal=.2;open_=vFace.y<-.5?.45:1.;} // tin sheet
   diffuseColor.rgb=c;}`],['#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.04,1.);'],['#include <metalnessmap_fragment>','float metalnessFactor=metal;'],['#include <lights_fragment_end>',after]])
 }
 fit.customProgramCacheKey=()=>'photo-fittings'
 const shade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 shade.onBeforeCompile=sh=>{Object.assign(sh.uniforms,uniforms);sh.vertexShader=head+swap(sh.vertexShader,[['#include <begin_vertex>',place+'vec3 transformed=sort.x>1.5&&sort.x<2.5?spot.xyz:box_;']])}
 shade.customProgramCacheKey=()=>'photo-fittings-shade'
 const hush=new T.ShaderMaterial({colorWrite:false,vertexShader:'invariant gl_Position;void main(){vec3 transformed=position;vec4 mvPosition=vec4(transformed,1.);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
 return {wall,hush,fit,shade,uniforms}
}

// Shop boards. Trades only, no names of real shops.
const SIGNS=[
 ['CITY TEXTILES','රෙදිපිළි     துணிக்கடை','#b3202a','#fff3d0'],['NEW PHARMACY','ඔසුසල     மருந்தகம்','#0f7a43','#ffffff'],['LANKA HARDWARE','දෘඩාංග     வன்பொருள்','#1b4c8c','#ffe14d'],['GROCERY STORES','සිල්ලර බඩු     மளிகைக் கடை','#f2ede0','#b3211c'],
 ['BAKERY & TEA','බේකරිය     பேக்கரி','#7c3d17','#ffe6bd'],['PHONE CENTRE','ජංගම දුරකථන     கைபேசி','#101f52','#62d2ff'],['GOLD JEWELLERS','ස්වර්ණාභරණ     நகைக்கடை','#3b0d16','#f1cc63'],['BOOK SHOP','පොත්හල     புத்தகக் கடை','#f4c11f','#1a1a1a'],
 ['SHOE PALACE','පාවහන්     காலணிகள்','#e9e6de','#1d3c72'],['RICE & CURRY','බත් සහ කරි     சோறும் கறியும்','#d33a1e','#fff2b4'],['AUTO PARTS','වාහන අමතර කොටස්     வாகன உதிரிப்பாகங்கள்','#16181b','#f3b91b'],['TAILORS','ඇඳුම් මැසීම     தையல்','#4b2a5c','#f5e4ff'],
 ['ELECTRICALS','විදුලි උපකරණ     மின்சாதனங்கள்','#f5f1e6','#0c5aa0'],['STUDIO & PRINT','ඡායාරූප     புகைப்படம்','#222b34','#ffffff'],['FURNITURE','ගෘහ භාණ්ඩ     தளபாடங்கள்','#8a5a26','#fff4dc'],['TYRE SHOP','ටයර්     டயர்','#ffd21f','#15171a'],
 ['PAINT CENTRE','තීන්ත     வண்ணப்பூச்சு','#e7e3d9','#c62f22'],['HOTEL & CAFE','ආපනශාලාව     உணவகம்','#17604f','#ffeec2'],['FRUIT STALL','පලතුරු     பழங்கள்','#3b8a2e','#fff9dd'],['SPICE STORES','කුළුබඩු     மசாலா','#a8441a','#ffe9b8'],
 ['MEDICAL CENTRE','වෛද්‍ය මධ්‍යස්ථානය     மருத்துவ நிலையம்','#eef3f2','#0b6e8a'],['COMMUNICATION','සන්නිවේදන     தொலைத்தொடர்பு','#c9232b','#ffffff'],['WATCH REPAIR','ඔරලෝසු     கடிகாரம்','#20303c','#e6d6a6'],['SAREE HOUSE','සාරි     புடவைகள்','#8c1550','#ffe3ee'],
 ['GLASS & FRAMES','වීදුරු     கண்ணாடி','#dfe8ea','#1c5d76'],['CYCLE STORES','බයිසිකල්     மிதிவண்டி','#1f6fb2','#ffffff'],['PLASTIC WARE','ප්ලාස්ටික්     பிளாஸ்டிக்','#f08a1d','#232323'],['GIFT CORNER','තෑගි     பரிசுகள்','#c44a7c','#fff6e0'],
 ['OPTICAL','ඇස් කණ්ණාඩි     மூக்குக்கண்ணாடி','#0e4c78','#ffffff'],['SALON','රූපලාවණ්‍ය     அழகு நிலையம்','#3a1535','#f4c9e2'],['COMPUTERS','පරිගණක     கணினி','#13223c','#8ee07f'],['CEYLON TEA','සිලෝන් තේ     இலங்கை தேநீர்','#0f5a50','#fff4d6'],
 ['KOTTU HOUSE','කොත්තු     கொத்து','#e0501c','#fff6c6'],['VEGETABLES','එළවළු     காய்கறிகள்','#2f6f33','#f6ffd9'],['LUCKY STORES','වෙළඳසැල     கடை','#efe9da','#8d1f1a'],['ISLAND MART','වෙළඳසැල     கடை','#0a63a8','#ffe34a'],
 ['CLOTHING','ඇඳුම්     ஆடைகள்','#e8e4da','#23262a'],['FISH & MEAT','මාළු     மீன்','#1c7f96','#ffffff'],['MOTOR REPAIRS','මෝටර්ස්     மோட்டார்ஸ்','#22272b','#ff7f2a'],['COCONUT OIL','පොල්තෙල්     தேங்காய் எண்ணெய்','#f6dd8a','#5b2a12'],
 ['TO LET','කුලියට     வாடகைக்கு','#f3f0e8','#a81f1a'],['LEATHER GOODS','සම් භාණ්ඩ     தோல் பொருட்கள்','#4f2d17','#f3dcb5'],['WHOLESALE','තොග වෙළඳාම     மொத்த விற்பனை','#a3161d','#ffe04a'],['TUITION CLASS','පන්ති     வகுப்பு','#fdfbf3','#10408a'],
 ['DENTAL CLINIC','දන්ත සායනය     பல் மருத்துவம்','#dff0ee','#0d6b62'],['KEY CUTTING','යතුරු     சாவி','#caa51d','#1b1b1b'],['BED & CUSHION','මෙට්ට     மெத்தை','#274a86','#fff'],['LOTTERY','ලොතරැයි     லொத்தர்','#d6201f','#fff24a']
]
const shadeOf=(hex,k)=>{const v=parseInt(hex.slice(1),16),f=c=>Math.max(0,Math.min(255,Math.round(k<1?c*k:c+(255-c)*(k-1))));return `rgb(${f(v>>16)},${f(v>>8&255)},${f(v&255)})`}
const BOLD=['#b3282a','#1c5396','#cf9d22','#2b7a43','#c7611f','#b8467a','#dcd8cc','#5a3a86','#2390a0','#27292d','#8a5a34','#a9b4bb']
function signSheet(){
 if(typeof document==='undefined')return null
 const W=512,H=128,c=document.createElement('canvas');c.width=W*SIGN_COLS;c.height=H*SIGN_ROWS;const g=c.getContext('2d')
 let seed=77;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)],fonts=['900 56px Arial','bold 54px Georgia','900 50px Verdana','bold 58px "Arial Narrow",Arial','bold 52px "Trebuchet MS",Arial'],lines=['WHOLESALE & RETAIL','QUALITY GOODS · BEST PRICES','OPEN DAILY 8.30 - 7.30','IMPORTERS & DISTRIBUTORS','SALES · SERVICE · REPAIRS']
 SIGNS.forEach(([a,b,bg,fg],i)=>{
  const X=i%SIGN_COLS*W,Y=Math.floor(i/SIGN_COLS)*H,plan=(i*7+3)%6;g.save();g.beginPath();g.rect(X,Y,W,H);g.clip();g.translate(X,Y)
  const fade=g.createLinearGradient(0,0,plan&1?W:0,H);fade.addColorStop(0,shadeOf(bg,1.12));fade.addColorStop(1,shadeOf(bg,.82));g.fillStyle=fade;g.fillRect(0,0,W,H)
  // Boards differ: pictures of the goods at one end or along the foot, a round badge, a second colour behind the small print.
  let x0=14,x1=W-14,foot=0;const thing=(x,y,r)=>{const k=pick(BOLD);g.fillStyle=k;const q=rnd();g.beginPath();if(q<.35)g.rect(x-r*.5,y-r,r,r*1.9);else if(q<.6)g.ellipse(x,y,r*.8,r,0,0,7);else if(q<.8){g.moveTo(x-r*.8,y-r*.5);g.lineTo(x+r*.8,y-r*.5);g.lineTo(x+r*.55,y+r);g.lineTo(x-r*.55,y+r)}else{g.rect(x-r*.3,y-r,r*.6,r*.6);g.rect(x-r*.6,y-r*.5,r*1.2,r*1.5)}g.fill();g.fillStyle='#ffffff55';g.fillRect(x-r*.34,y-r*.5,r*.2,r);g.fillStyle='#00000030';g.fillRect(x+r*.15,y-r*.5,r*.25,r*1.3)}
  if(plan===0||plan===3){const w=104,l=plan?0:W-w;g.fillStyle=plan?'#f2efe6':shadeOf(fg,.9);g.beginPath();g.moveTo(l,0);g.lineTo(l+w,0);g.lineTo(l+w-(plan?22:0),H);g.lineTo(l-(plan?0:22),H);g.fill();for(let k=0;k<7;k++)thing(l+18+rnd()*(w-44),26+rnd()*78,11+rnd()*13);plan?x0=w+4:x1=W-w-26}
  else if(plan===1){g.fillStyle=fg;g.fillRect(0,H-42,W,42);foot=1}
  else if(plan===4){g.fillStyle=fg;g.beginPath();g.arc(56,H/2,42,0,7);g.fill();g.fillStyle=bg;g.font='900 46px Georgia';g.textAlign='center';g.fillText(a[0],56,H/2+16);x0=108}
  else if(plan===5){g.fillStyle='#f4f1e8';g.fillRect(0,H-30,W,30);for(let k=0;k<20;k++)thing(14+k*25+rnd()*8,H-14,8+rnd()*6);foot=2}
  const mid=(x0+x1)/2,w=x1-x0;g.textAlign='center';g.font=fonts[i%fonts.length];if(i%3===0){g.fillStyle='#00000066';g.fillText(a,mid+3,foot===2?55:61,w)}g.fillStyle=fg;g.fillText(a,mid,foot===2?52:58,w)
  g.fillStyle=foot===1?bg:fg;g.font=(foot===2?'25px':'29px')+' LocalSI, LocalTA, Arial';g.fillText(b,mid,foot===2?84:foot===1?H-11:94,w)
  if(!foot){g.font='bold 15px Arial';g.fillText(lines[i%lines.length],mid,118,w)}
  // Sun, rain and dust.
  const f=g.createLinearGradient(0,0,0,H);f.addColorStop(0,'#ffffff30');f.addColorStop(.3,'#ffffff00');f.addColorStop(1,'#3a2c1a55');g.fillStyle=f;g.fillRect(0,0,W,H)
  for(let k=0;k<34;k++){g.fillStyle=rnd()<.3?'#ffffff12':'#2a221816';g.fillRect(rnd()*W,0,1+rnd()*9,30+rnd()*98)}g.strokeStyle='#00000030';g.lineWidth=1;for(const x of [W/3,W*2/3]){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}g.restore()
 })
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}

// Stock for the shops, drawn once: four fronts with things hung from the lintel and stacked by the door, three walls of shelves,
// and a sheet of single things that stand outside. A front covers 4.4 by 2.8 m.
function goodsSheet(){
 if(typeof document==='undefined')return null
 const W=768,H=384,M=W/4.4,c=document.createElement('canvas');c.width=W*2;c.height=H*4;const g=c.getContext('2d');let seed=4211;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)],R=(a,b)=>a+rnd()*(b-a),tone=()=>shadeOf(pick(BOLD),R(.6,1.15))
 const fill=(k,f)=>{g.fillStyle=k;g.beginPath();f();g.fill()},rect=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
 const round=(x,y,w,h)=>{const q=g.createLinearGradient(x,0,x+w,0);q.addColorStop(0,'#00000066');q.addColorStop(.3,'#ffffff30');q.addColorStop(.55,'#00000000');q.addColorStop(1,'#00000088');rect(q,x,y,w,h)}
 const PACK=['#a58a62','#b39a70','#8f744e','#d9d5c8','#cfcabc','#e4e1d8','#7d6748']
 // Packets and boxes: half of them plain card or white, all with a label, a picture and lines of print.
 const carton=(x,y,w,h,k=rnd()<.55?shadeOf(pick(PACK),R(.75,1.05)):tone())=>{rect(k,x,y,w,h);const a=x+w*R(.06,.16),u=w*R(.5,.8),b=y+h*R(.1,.25),v=h*R(.3,.55),l=rnd()<.5?'#efebdd':shadeOf(pick(BOLD),R(.8,1.25));rect(l,a,b,u,v);fill(shadeOf(pick(BOLD),R(.7,1.3)),()=>g.ellipse(a+u*R(.2,.8),b+v*.5,u*.2,v*.36,0,0,7));for(let i=0;i<3;i++)rect(i?'#00000066':'#000000aa',a+u*.08,b+v*(.16+i*.26),u*R(.25,.7),Math.max(1,v*.09));rect('#ffffff22',x,y,w,Math.max(1,h*.06));rect('#00000055',x,y+h*.93,w,h*.07);rect('#00000040',x+w*.93,y,w*.07,h);rect('#00000016',x,y+h*.5,w,h*.5)}
 const bottle=(x,y,w,h,k=tone())=>{rect(k,x,y-h*.72,w,h*.72);rect(k,x+w*.3,y-h,w*.4,h*.3);rect(shadeOf(pick(BOLD),1),x,y-h*.5,w,h*.26);round(x,y-h,w,h)}
 const tub=(x,y,w,h,k=tone(),n=1)=>{for(let i=0;i<n;i++){const Y=y-i*h*.24;fill(k,()=>{g.moveTo(x,Y-h);g.lineTo(x+w,Y-h);g.lineTo(x+w*.86,Y);g.lineTo(x+w*.14,Y)});round(x+w*.07,Y-h,w*.86,h);fill(shadeOf('#000000',1.05),()=>g.ellipse(x+w/2,Y-h,w*.5,h*.09,0,0,7));g.strokeStyle='#ffffff55';g.lineWidth=1.5;g.beginPath();g.ellipse(x+w/2,Y-h,w*.5,h*.09,0,0,7);g.stroke()}}
 const strip=(x,y,l)=>{const w=R(7,24),h=w*R(.7,1.7),k=tone(),k2=tone();rect('#1a1a1a',x+w/2,0,1,y+l);for(let v=y;v<y+l;v+=h+1){rect(k,x,v,w,h);rect(k2,x,v+h*.35,w,h*.3);rect('#ffffff40',x,v,w*.25,h)}}
 const shirt=(x,y,k=tone(),s=R(.8,1.1))=>{const w=62*s,h=R(74,112)*s;rect('#888',x+w/2-1,0,1.5,y+6);fill(k,()=>{g.moveTo(x+w*.34,y);g.lineTo(x+w*.66,y);g.lineTo(x+w,y+h*.2);g.lineTo(x+w*.88,y+h*.42);g.lineTo(x+w*.78,y+h*.32);g.lineTo(x+w*.8,y+h);g.lineTo(x+w*.2,y+h);g.lineTo(x+w*.22,y+h*.32);g.lineTo(x+w*.12,y+h*.42);g.lineTo(x,y+h*.2)});for(let i=0;i<5;i++)rect(i&1?'#00000030':'#ffffff18',x+w*(.24+i*.11),y+h*.3,w*.05,h*.7);if(rnd()<.5)for(let i=0;i<4;i++)rect(shadeOf(pick(BOLD),1),x+w*.21,y+h*(.4+i*.13),w*.58,h*.035)}
 const cloth=(x,y,w,l,k=tone())=>{rect(k,x,y,w,l);for(let u=0;u<w;u+=R(4,9))rect(rnd()<.5?'#00000038':'#ffffff22',x+u,y,R(2,4),l);rect(shadeOf(pick(BOLD),1.1),x,y+l*.84,w,l*.07);rect('#d8b65a99',x,y+l*.92,w,l*.03)}
 const sack=(x,y,w,h,k=pick(['#b9a987','#cfc6b0','#a8926a','#d8d4c8']))=>{fill(k,()=>{g.moveTo(x+w*.1,y);g.quadraticCurveTo(x-w*.06,y-h*.5,x+w*.2,y-h*.84);g.lineTo(x+w*.8,y-h*.84);g.quadraticCurveTo(x+w*1.06,y-h*.5,x+w*.9,y)});fill('#3a2b1a',()=>g.ellipse(x+w/2,y-h*.84,w*.32,h*.1,0,0,7));fill(pick(['#8a5a2c','#b98a3c','#5d7a34','#a23c24','#d6c9a0']),()=>g.ellipse(x+w/2,y-h*.87,w*.28,h*.09,0,0,7));round(x,y-h*.8,w,h*.8)}
 const bag=(x,y,w,h,k=tone())=>{rect('#666',x+w/2,0,1,y);g.strokeStyle=shadeOf('#3a3a3a',1);g.lineWidth=2.5;g.beginPath();g.arc(x+w/2,y+2,w*.3,Math.PI,0);g.stroke();rect(k,x,y,w,h);rect('#00000033',x,y+h*.55,w,h*.45);rect('#ffffff26',x+w*.1,y+h*.1,w*.5,h*.1)}
 const broom=(x,l)=>{rect(pick(['#8f6b3d','#b5482e','#2f6ea8','#caa64a']),x,0,3.5,l*.7);fill(pick(['#c49a4c','#3b7a3e','#b3322e','#2e62a5']),()=>{g.moveTo(x-2,l*.66);g.lineTo(x+6,l*.66);g.lineTo(x+15,l);g.lineTo(x-11,l)})}
 const ball=(x,y,r)=>{rect('#555',x,0,1,y);fill(tone(),()=>g.arc(x,y,r,0,7));fill('#ffffff33',()=>g.arc(x-r*.3,y-r*.3,r*.4,0,7));fill('#00000040',()=>g.ellipse(x+r*.2,y+r*.45,r*.75,r*.45,0,0,7))}
 const pile=(x,w,top,f)=>{for(let y=H;y>top;){const h=R(20,46);for(let u=x;u<x+w-8;){const k=Math.min(R(22,58),x+w-u);f(u,y,k,h);u+=k+1}y-=h+1}}
 const tile=(n,f)=>{g.save();g.beginPath();g.rect(n%2*W,Math.floor(n/2)*H,W,H);g.clip();g.translate(n%2*W,Math.floor(n/2)*H);f();g.restore()}
 const stacks=(a,b)=>[[0,R(.14,.26)*W,a],[W*(1-R(.14,.26)),W*.26,b]]
 tile(0,()=>{ // groceries: strings of packets, sacks of rice and spice, cartons
  for(let x=6;x<W;x+=R(12,46)){const q=rnd(),edge=Math.abs(x/W-.5)>.27;if(q<.6)strip(x,R(0,46),R(20,130)*(edge?1.6:.8));else if(q<.74)bag(x,R(6,70),R(20,40),R(28,56));else if(q<.82)ball(x+12,R(20,80),R(8,18))}for(const [x,w,t] of stacks(R(130,200),R(150,230)))pile(x,w,t,(u,y,k,h)=>rnd()<.35?sack(u,y,k,h*1.1):carton(u,y-h,k,h));for(let x=W*.24;x<W*.42;x+=52)sack(x,H,50,R(60,84))})
 tile(1,()=>{ // clothes
  for(let x=4;x<W;x+=R(30,54)){const edge=Math.abs(x/W-.5)>.24;rnd()<(edge?.55:.2)?cloth(x,R(0,8),R(28,46),edge?R(170,330):R(70,110)):shirt(x,R(6,20))}for(const [x,w,t] of stacks(220,250))pile(x,w,t,(u,y,k,h)=>{for(let v=y;v>y-h;v-=8)rect(tone(),u,v-7,k,6.4)})})
 tile(2,()=>{ // plastic ware and brooms
  for(let x=8;x<W;x+=R(20,44)){const q=rnd(),edge=Math.abs(x/W-.5)>.26;if(q<.3)broom(x,edge?R(190,290):R(100,150));else if(q<.5)ball(x+10,R(20,100),R(12,21));else if(q<.75){const w=R(34,58);tub(x,R(60,130),w,R(22,40))}else strip(x,R(4,20),R(50,130))}
  for(const s of [0,1])for(let y=H,i=0;i<4;i++){const h=R(40,66);for(let u=s?W*.77:4;u<(s?W-20:W*.22);){const w=R(44,70);rnd()<.6?tub(u,y,w,h,tone(),1+Math.floor(rnd()*3)):carton(u,y-h,w,h);u+=w+2}y-=h+R(6,16)}})
 tile(3,()=>{ // bags, shoes, hardware
  for(let x=4;x<W;x+=R(24,46)){const edge=Math.abs(x/W-.5)>.25,n=edge?3:1;for(let i=0;i<n;i++)rnd()<.7?bag(x,R(8,26)+i*72,R(26,44),R(36,58)):strip(x,R(0,10)+i*60,R(40,90))}for(const [x,w,t] of stacks(190,210))pile(x,w,t,(u,y,k,h)=>{carton(u,y-h,k,h,pick(['#d8d2c2','#b9b3a2','#8f6f4a','#33363b','#a23a2e']))})})
 const shelf=f=>()=>{rect('#4c463c',0,0,W,H);for(let y=H;y>20;y-=R(46,58)){rect('#12100d',0,y-54,W,50);for(let x=2;x<W;)x+=f(x,y-5)+1;rect('#8d7d62',0,y-5,W,5);rect('#00000077',0,y-54,W,9)}for(let x=0;x<W;x+=W/5)rect('#5f5443',x,0,5,H)}
 tile(4,shelf((x,y)=>{const w=R(7,26),h=R(20,44),k=tone();const n=1+Math.floor(rnd()*5),q=rnd();for(let i=0;i<n;i++)q<.5?bottle(x+i*w*.6,y,w*.58,h,k):rect(i&1?shadeOf('#000000',1):k,0,0,0,0);if(q>=.5){carton(x,y-h,w*n*.6,h,k)}return w*n*.6}))
 tile(5,shelf((x,y)=>{const w=R(38,64);if(rnd()<.25){cloth(x,y-46,w*.6,46);return w*.6}for(let v=0;v<R(20,46);v+=6.5)rect(tone(),x,y-v-6,w,5.6);return w}))
 tile(6,shelf((x,y)=>{const w=R(18,60),h=R(20,46);rnd()<.3?tub(x,y,w,h*.8):carton(x,y-h,w,h,rnd()<.5?pick(['#a58a62','#8f744e','#c9c1ad']):tone());return w}))
 tile(7,()=>{const w=W/8,h=H/4;rect('#15130f',0,0,W,H);for(let n=0;n<32;n++){g.save();g.translate(n%8*w,Math.floor(n/8)*h);g.beginPath();g.rect(0,0,w,h);g.clip();const q=n%8
  if(q===0){carton(2,2,w-4,h-4,pick(['#a58a62','#b3945f','#8f744e']));rect('#d9c9a055',w*.44,2,w*.12,h-4)}else if(q===1)tub(4,h-2,w-8,h*.5,tone(),3);else if(q===2){rect(shadeOf('#15130f',1),0,0,w,h);sack(2,h,w-4,h*1.05)}
  else if(q===3){rect(tone(),2,h*.3,w-4,h*.7);for(let i=0;i<4;i++)rect('#00000055',4,h*(.36+i*.16),w-8,h*.07);for(let i=0;i<12;i++)fill(pick(['#c9541e','#d8a520','#7a9a2c','#b3261e']),()=>g.arc(R(8,w-8),R(h*.12,h*.3),R(7,11),0,7))}
  else if(q===4)for(let i=0;i<5;i++)for(let j=0;j<2;j++)bottle(3+i*w*.19,h*(.5+j*.5),w*.17,h*.46);else if(q===5)for(let y=h;y>6;y-=12)rect(tone(),3,y-11,w-6,10.4);else if(q===6){rect('#3b3d40',3,4,w-6,h-6);fill('#121314',()=>g.arc(w/2,h*.52,w*.3,0,7));fill('#70757a',()=>g.arc(w/2,h*.52,w*.12,0,7));round(3,4,w-6,h)}
  else for(let i=0;i<3;i++)for(let j=0;j<3;j++)carton(3+i*w*.32,3+j*h*.33,w*.3,h*.31);g.restore()}})
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
