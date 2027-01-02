// Surfaces for the buildings of the whole map. Windows, doors, shopfronts and deep corridors are traced inside the wall's own
// shader, so a wall is two triangles at any distance and never changes shape as the car comes near.
// Parts that stand proud of the wall are boxes drawn by the second material. They slide into the wall with distance.
import * as T from 'three'
import {sunDirection} from './look.js'

// The same dice in both languages, so boxes land on the windows the shader draws.
export const dice=(i,j,s)=>{let n=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,2246822519))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0}
export const SIGN_COLS=4,SIGN_ROWS=12

const common=`
uniform sampler2D pCol,pNor,pWear,pSign;
vec3 gN,glow;float rough,metal,lit,open_,mirror;
vec4 dice(float i,float j,float s){uint n=uint(i+.5)*374761393u+uint(j+.5)*668265263u+uint(s+.5)*2246822519u;n=(n^(n>>13u))*1274126177u;n^=n>>16u;return vec4(n&255u,(n>>8u)&255u,(n>>16u)&255u,n>>24u)/255.;}
float stroke(float d,float h,float px){return clamp((h-d)/px+.5,0.,1.)*min(1.,2.*h/px);}
vec3 signAt(float tile,vec2 q,vec2 gx,vec2 gy){vec2 k=vec2(1./${SIGN_COLS}.,-1./${SIGN_ROWS}.);tile=mod(tile,${SIGN_COLS*SIGN_ROWS}.);q=clamp(q,.012,.988);return textureGrad(pSign,vec2((mod(tile,${SIGN_COLS}.)+q.x)*k.x,1.+(floor(tile/${SIGN_COLS}.)+1.-q.y)*k.y),gx*abs(k),gy*abs(k)).rgb;}
`

const wallHead=`
varying vec4 vSpan,vGrid,vOpen,vLook,vTint,vTrim;varying vec3 vN,vP,vE,vAir;uniform vec3 toSun;
// A room behind glass, or an open shop, seen with real parallax. q is the point on the opening, s its size, d the view ray.
vec3 room(vec2 q,vec2 s,vec3 d,float h,float shop,float px){
 vec3 p=vec3(q,0.),lo=vec3(-.9-h,shop>.5?-.15:-.95,0.),hi=vec3(s.x+.9+fract(h*7.)*.8,s.y+(shop>.5?.35:.45),shop>.5?3.2+h*2.5:2.6+h*1.6);
 if(shop>.5){lo.x=-.15;hi.x=s.x+.15;}
 vec3 w=(mix(lo,hi,step(0.,d))-p)/(abs(d)+1e-4)/sign(d+1e-6);float k=min(w.x,min(w.y,w.z));vec3 a=p+d*k;
 vec3 c=mix(vec3(.5,.45,.36),vec3(.3,.4,.42),step(.6,fract(h*13.)))*.5;
 if(k==w.y)c=d.y<0.?vec3(.16,.11,.075):vec3(.55,.53,.48);else if(k==w.x)c*=.75;
 float deep=a.z/hi.z;c*=mix(.4,.07,pow(max(deep,0.),.6));
 if(shop>.5){
  // Shelves of goods, a rail of clothes, or a dim room with a counter. Light falls off from the street and from one tube lamp.
  vec2 v=k==w.x?a.zy:a.xy;float way=fract(h*3.31),rh=way<.3?.3:.38,row=way<.62?floor(v.y/rh):0.,f=fract(v.y/rh),x=v.x*(way<.3?4.4:way<.62?2.6:4.6)+row*1.7;if(way>.62)x+=.38*sin(x*1.9+row*2.3);
  float item=floor(way<.62?x/3.+.4*sin(row*5.1):x),g=fract(sin(item*12.99+row*78.2+h*31.)*437.5),g2=fract(g*57.3),crisp=smoothstep(.075,.018,px),light=.42*exp(-deep*2.3)+.05+.06*smoothstep(1.2,2.4,v.y);
  vec3 dull=vec3(.27,.24,.19)*(.4+g2),hue=g<.2?vec3(.33,.1,.07):g<.38?vec3(.09,.17,.25):g<.56?vec3(.38,.29,.12):g<.68?vec3(.11,.2,.12):vec3(.4,.37,.32);
  if(k==w.y)c=d.y<0.?vec3(.17,.13,.1)*light*1.6:mix(vec3(.3,.29,.26)*light,vec3(1.3,1.27,1.15),step(.86,fract(a.z*.45))*step(.25,fract(a.x*.45))*crisp);
  else if(way<.62){vec3 stuff=mix(dull,hue,.45)*(.35+.65*sin(3.14*fract(x)))*step(f,.3+.55*g2)*(.55+.45*smoothstep(1.,.5,f));float board=step(.93,f);stuff=mix(stuff,vec3(.25,.2,.14),board);c=mix(vec3(.13,.115,.095),mix(vec3(.13,.115,.095),stuff,step(v.y,2.3)),crisp*.85+.1)*light*1.7;}
  else if(way<.78){float y=v.y;float hang=step(.7+.45*g2,y)*step(y,1.9)*step(.12,g);c=mix(vec3(.33,.31,.27),mix(dull,hue,.55)*(.3+.7*sin(3.14*fract(x)))*(.75+.25*sin(x*21.))*smoothstep(1.95,1.6,y),hang*crisp);c=mix(c,vec3(.22,.21,.18),hang*(1.-crisp)*.6)*light*1.4;}
  else{vec2 q=v*vec2(.9,1.)+vec2(h*3.,0.);float sheet=step(.2,fract(q.x))*step(fract(q.x),.62)*step(1.35,v.y)*step(v.y,1.95)*step(.4,fract(floor(q.x)*.37+h));c=mix(mix(vec3(.36,.38,.33),vec3(.42,.36,.27),step(.5,fract(h*23.))),hue*1.2,sheet*crisp);if(v.y<1.02)c=vec3(.15,.085,.045)*(.8+.4*step(.5,fract(v.x*1.1)));c*=light*1.3;}
 }else{
  float into=d.x/max(d.z,.2)*.1,side=min(q.x,s.x-q.x)+into,drawn=s.x*(fract(h*5.3)<.3?.5:.06+.3*fract(h*9.1)),folds=.5+.5*sin((q.x+into)*38.+sin(q.y*2.)*1.2);
  vec3 cloth=mix(vec3(.55,.5,.41),mix(vec3(.42,.2,.15),vec3(.2,.31,.34),step(.5,fract(h*3.7))),step(.62,fract(h*17.)));
  if(side<drawn)c=cloth*(.1+.17*mix(.5,folds,smoothstep(.12,.03,px)))*(.55+.45*q.y/s.y);
 }
 return c;
}
vec3 frameHue(float f){return f<.5?vec3(.6,.58,.52):f<1.5?vec3(.13,.065,.035):f<2.5?vec3(.05,.055,.06):vec3(.36,.37,.37);}
vec3 patchwork(float h){return h<.2?vec3(.62,.5,.3):h<.36?vec3(.28,.42,.4):h<.5?vec3(.66,.63,.55):h<.64?vec3(.55,.28,.18):h<.78?vec3(.33,.43,.52):h<.9?vec3(.5,.52,.33):vec3(.56,.38,.4);}
`

const wallBody=`
 float kind=floor(vGrid.z+.5),seed=floor(vLook.x+.5),age=vLook.z/255.,away=length(vE);int marks=int(vLook.y+.5);
 vec3 N=normalize(vN),e=vE/away,U=abs(N.y)>.98?vec3(1.,0.,0.):normalize(vec3(N.z,0.,-N.x)),V=cross(N,U);
 bool wall=kind<15.5;vec2 at=wall?vec2(vSpan.x,vP.y):vSpan.xy,gx=dFdx(at),gy=dFdy(at),px=abs(gx)+abs(gy)+1e-4,mm=at+seed*vec2(3.71,1.93);
 vec3 tc=texture2D(pCol,mm/2.3).rgb;vec4 pk=texture2D(pNor,mm/2.3);float blot=texture2D(pWear,mm*.043+.3).g,run=texture2D(pWear,vec2(mm.x*.23,mm.y*.031)).b,fine=texture2D(pWear,mm*.21).g;
 vec3 grain=sqrt(tc*vec3(3.61,3.98,4.98)),c=vTint.rgb,S=vec3(dot(toSun,U),dot(toSun,V),dot(toSun,N));vec2 tilt=(pk.xy*2.-1.)*.75;
 rough=.94;metal=0.;mirror=1.;lit=1.;open_=1.;glow=vec3(0.);vec3 bn=N;
 if(wall){
  float u=at.x,y=at.y,L=vSpan.y,H=vSpan.z,G=vSpan.w,ground=floor(vGrid.w+.5),n=max(1.,floor(vGrid.y+.5)),k=max(1.,floor(vGrid.x+.5)),fh=(H-G)/max(n-1.,1.),j=0.,y0=0.,ch=G,over=vLook.w*.05,parapet=vTint.a,top=H+parapet;
  if(y>=G&&n>1.5){j=min(floor((y-G)/fh)+1.,n-1.);y0=G+(j-1.)*fh;ch=fh;}
  float a=vOpen.x,d=vOpen.y,D=vOpen.z,r=vOpen.w,type=kind,cols=max(1.,vTrim.a);
  bool low=j<.5&&ground>.5;
  if(low&&ground!=3.)k=max(1.,floor(L/(ground==6.?3.6:4.6)+.5));
  float w=L/k,i=clamp(floor(u/w),0.,k-1.);vec2 p=vec2(u-(i+.5)*w,y-y0);vec4 h=dice(i,j,seed),h2=h.wzyx;
  float tile=0.,band=0.;
  if(low){
   if(ground==1.){type=h.y<.34?10.:h.y<.6?8.:12.;a=w*.5-.19;d=.12;D=2.85;r=type==10.?.16:type==8.?.3:.02;band=1.;tile=floor(h.x*255.+.5);}
   else if(ground==2.){type=8.;a=w*.5-.3;d=.1;D=3.;r=.25;cols=3.;if(h.x<.3){d=.9;type=1.;}}
   else if(ground==3.){if(i==floor(mod(seed,k)+.01)){type=9.;a=min(.55,w*.4);d=.02;D=2.15;r=.14;}}
   else if(ground==4.){type=11.;a=w*.5-.2;d=0.;D=2.6;r=5.;}
   else if(ground==5.){type=h.y<.7?10.:0.;a=w*.5-.5;d=.05;D=3.3;r=.15;}
   else if(ground==6.){type=11.;a=w*.5-.34;d=0.;D=2.5;r=2.6;}
  }else if((marks&16)!=0&&h.z<.55)type=0.;
  if(y>H)type=0.;
  bool arch=type==6.||(low&&ground==6.);
  // Paint, then weather: rain runs from the top and from window sills, dust splashes up from the ground.
  if((marks&64)!=0){float q=dice(floor(u/(L/max(1.,floor(L/4.6+.5)))),77.,seed).x;c=mix(c,patchwork(q),step(.3,fract(q*7.3))*.85);}
  if((marks&128)!=0&&j<.5&&y<1.05)c=mix(c,vTrim.rgb,.8);
  vec3 bare=vec3(.3,.29,.265)*(.75+.5*blot);
  float fall=exp(-.3*max(top-y,0.)),low_=exp(-.75*max(y,0.)),foot=low_*low_*low_*low_,sheltered=step(.1,over),stain=smoothstep(.47,.74,run+.24*fall*fall*(1.-sheltered))*(.12+.66*fall*(1.-.75*sheltered));
  stain=max(stain,smoothstep(.42,.74,blot+.34*low_*low_)*low_*.7)*(.35+1.1*age);
  if(type>.5&&type<3.5&&d>.5){float b=max(d-p.y,0.);stain=max(stain,step(p.y,d)*exp(-b*1.6)*smoothstep(.16,.0,abs(abs(p.x)-a))*smoothstep(.3,.6,run+.15)*(.25+.5*age));}
  vec3 flake=mix(c,bare*1.5,smoothstep(.62,.7,fine*.55+blot*.45+.12*low_)*age*.9);
  c=flake*grain*(.7+.3*blot);c*=mix(vec3(1.),vec3(.33,.31,.27),clamp(stain,0.,1.));c=mix(c,vec3(.2,.125,.075),.5*foot*smoothstep(.3,.7,fine+.2));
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
    if(type<2.5||type==6.||type==8.){
     // Sliding or hinged window: bars, then glass with the room behind it.
     float C=type==8.?max(1.,floor(size.x/1.5+.5)):cols,bx=abs(fract(g.x/size.x*C+.5)-.5)*size.x/C,ty=type==8.?.78:type==2.?.0:h.w<.5?.72:0.,by=min(g.y,size.y-g.y);if(ty>0.)by=min(by,abs(g.y-size.y*ty));
     float bar=max(stroke(bx,.032,px.x),stroke(by,.032,px.y));
     vec3 in3=vec3(.045,.05,.052)*(.6+h.z);if(away<95.)in3=mix(room(g,size,dd,h.x,type==8.?1.:0.,px.x),in3,smoothstep(70.,95.,away));
     glow=in3*(1.-bar);col_=mix(vec3(.02),frameHue(f)*(.8+.3*blot),bar);rough=mix(.06,.6,bar);mirror=3.-2.*bar;tilt=(h2.xy-.5)*.03*(1.-bar)+(vec2(fine,blot)-.5)*.02;
     if((marks&4)!=0&&type==1.){vec2 o=p+dd.xy*(.05/dd.z);float grille=max(stroke(abs(fract(o.x/.13)-.5)*.13,.008,px.x),stroke(abs(fract((o.y-d)/size.y*3.)-.5)*size.y/3.,.01,px.y));col_=mix(col_,frameHue(f)*.9,grille);glow*=1.-grille;rough=mix(rough,.6,grille);}
    }else if(type==9.){
     vec2 b=abs(fract(vec2(g.x/size.x*2.,g.y/size.y*3.))-.5);float panel=smoothstep(.3,.34,max(b.x,b.y));col_=mix(vec3(.1,.045,.02),vec3(.16,.075,.035),panel)*(.7+.6*fine);rough=.55;tilt*=.3;
    }else if(type==10.){
     float wave=g.y/.085,slat=fract(wave);vec3 hue=h.x<.3?vec3(.4,.43,.43):h.x<.5?vec3(.09,.17,.27):h.x<.62?vec3(.13,.24,.17):h.x<.74?vec3(.34,.1,.06):vec3(.46,.43,.36);
     float sharp=smoothstep(.07,.02,px.y);col_=hue*(.7+.4*blot)*mix(.85,.62+.5*smoothstep(0.,.35,slat),sharp);col_=mix(col_,vec3(.2,.1,.05),smoothstep(.55,.75,run)*.5*(1.-g.y/size.y*.6));tilt=vec2(0.,(slat-.5)*-.9*sharp);rough=.55;metal=.25;
    }else if(type==12.){
     glow=room(g,size,dd,h.x,1.,px.x)*(away<110.?1.:.6);col_=vec3(.03);rough=.9;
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
   // Curtain wall: glass from slab to slab, a darker band at every floor, thin metal lines.
   float panes=max(1.,floor(L/1.45+.5)),cw=L/panes,ci=floor(u/cw),band_=step(p.y,d)+step(D,p.y);vec4 t=dice(ci,j,seed);vec2 o=vec2(abs(fract(u/cw+.5)-.5)*cw,min(abs(p.y-d),abs(p.y-D)));
   float bar=max(stroke(o.x,.028,px.x),stroke(o.y,.03,px.y));vec3 tone=vTint.rgb;c=mix(tone*.1,tone*.28,clamp(band_,0.,1.));glow=band_>.5?vec3(0.):mix(vec3(.02,.026,.03),vec3(.085,.083,.075),step(.78,t.x)*smoothstep(D-(D-d)*t.y,D-(D-d)*t.y+.02,p.y))*(.5+.6*t.z)*(1.-blur*.5);
   c=mix(c,frameHue(float(marks&3)),bar*.8);glow*=1.-bar;rough=mix(.07,.5,bar);metal=.1;mirror=4.5-3.5*bar;tilt=(t.zw-.5)*.022+(vec2(fine,blot)-.5)*.012;open_=1.;lit=1.;
  }
 }else{
  float t=at.y,sharp=smoothstep(.09,.025,max(px.x,px.y));
  if(kind==16.){ // clay tiles
   vec2 g=at/vec2(.235,.33);float row=floor(g.y),x=fract(g.x),v=fract(g.y);vec4 h=dice(mod(floor(g.x)+4096.,1024.),mod(row+64.,512.),seed);
   c*=mix(1.,.72+.5*h.x,sharp)*(.62+.7*blot);c=mix(c,vec3(.045,.045,.032),smoothstep(.5,.75,run*.6+fine*.4)*(.3+.6*age));c*=mix(.8,.55+.45*smoothstep(0.,.18,v)*(.7+.3*smoothstep(0.,.2,x)*smoothstep(1.,.8,x)),sharp);
   tilt=vec2(cos(x*6.2832)*.55,(v-.5)*-.35)*sharp;rough=.9;if(vSpan.w-t<.14)c=vTint.rgb*1.15*(.6+.5*fine);
  }else if(kind==17.){ // painted or bare metal sheet
   float x=fract(at.x/.2),rib=smoothstep(.0,.14,x)*smoothstep(.36,.22,x),joint=stroke(abs(fract(t/2.6)-.5)*2.6,.015,px.y)+stroke(abs(fract(at.x/.82)-.5)*.82,.008,px.x)*.5;
   c*=(.72+.5*blot)*(1.-.3*joint*sharp);c=mix(c,vec3(.19,.085,.04)*(.6+.8*fine),smoothstep(.56-.16*age,.74,run*.55+fine*.45)*age);c*=mix(1.,.86+.2*rib,sharp);
   tilt=vec2((smoothstep(.0,.07,x)*smoothstep(.14,.07,x)-smoothstep(.22,.29,x)*smoothstep(.36,.29,x))*-.9,0.)*sharp;rough=.5+.3*age;metal=.3*(1.-age);
  }else if(kind==18.){ // corrugated fibre cement, black with mould
   float x=at.x/.177*6.2832,joint=stroke(abs(fract(t/1.7)-.5)*1.7,.02,px.y);c*=(.75+.45*blot)*(1.-.35*joint);c=mix(c,vec3(.05,.05,.045),smoothstep(.4,.68,run*.5+blot*.5)*(.35+.6*age));c*=mix(1.,.8+.25*sin(x),sharp);tilt=vec2(-cos(x)*.5,0.)*sharp;rough=.95;
  }else if(kind==19.){c*=grain*(.55+.75*blot)*(1.-.5*smoothstep(.5,.75,fine));} // roof deck
  else if(kind==20.){c*=grain*(.8+.35*blot);open_=N.y<-.5?.42:.9;} // soffit, fascia, slab
  else if(kind==21.){ // garden wall
   float y=vP.y,top=vSpan.w,x=abs(fract(vSpan.x/vSpan.z+.5)-.5)*vSpan.z,stain=max(smoothstep(.42,.72,run+.3*exp(-(top-y)*2.2)),smoothstep(.4,.7,blot+.4*exp(-y*2.)))*(.3+.6*age);
   float post=step(x,.16);tilt.x+=(smoothstep(.13,.16,x)*smoothstep(.2,.16,x))*.6*sign(fract(vSpan.x/vSpan.z+.5)-.5);
   if((marks&1)!=0&&post<.5&&y<top-.2){vec2 b=vec2(vSpan.x/.4+step(1.,mod(y/.2,2.))*.5,y/.2);float joint=max(stroke(abs(fract(b.x)-.5)*.4-.19,.0,px.x),0.)+stroke(.1-abs(fract(b.y)-.5)*.2,.008,px.y)+stroke(.2-abs(fract(b.x)-.5)*.4,.008,px.x);c=vec3(.26,.25,.23)*(.7+.5*fine);c*=1.-.35*min(joint,1.);}
   c*=grain*(.8+.35*blot);c*=mix(vec3(1.),vec3(.22,.23,.17),clamp(stain,0.,1.));c=mix(c,vec3(.2,.125,.075),.55*exp(-y*3.5));open_=.7+.3*smoothstep(0.,.8,y);
  }else if(kind==22.){ // steel gate
   float y=vP.y,x=vSpan.x;float leaf=vSpan.z*.5,g=abs(x-leaf),rail=max(max(stroke(abs(y-.2),.04,px.y),stroke(abs(y-vSpan.w+.06),.04,px.y)),stroke(abs(y-1.1),.03,px.y)),post=max(stroke(g,.03,px.x),stroke(abs(g-leaf+.03),.03,px.x));
   float rib=abs(fract(x/.14)-.5)*2.;c*=mix(.9,.7+.4*smoothstep(.1,.5,rib),sharp);c=mix(c*.8,c*1.25,max(rail,post));c=mix(c,vec3(.17,.08,.04),smoothstep(.55,.75,run*.5+fine*.5)*age);rough=.55;metal=.2;tilt*=.2;
  }else if(kind==23.){c*=.9+.2*blot;rough=.45;tilt*=.1;open_=.9;} // tank
  else if(kind==24.){c*=grain*(.7+.5*blot);rough=.95;} // rough cement
  else if(kind==25.){ // paved yard, with joints, oil and dust
   vec2 b=abs(fract(at/1.8)-.5)*1.8;float joint=max(stroke(.9-b.x,.008,px.x),stroke(.9-b.y,.008,px.y));c*=mix(vec3(1.),grain,.6)*(.6+.65*blot)*(1.-.4*joint);c*=1.-.45*smoothstep(.58,.74,fine*.6+run*.4);c=mix(c,vec3(.19,.15,.1),.45*smoothstep(.4,.7,blot*.5+fine*.5));tilt*=.5;}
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
 if(mirror>1.01){vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);reflectedLight.indirectSpecular*=mirror*open_*mix(.3,1.,smoothstep(.0,.3,R.y+.1*sin(R.x*23.+R.z*17.)));}else reflectedLight.indirectSpecular*=open_*.7;
 totalEmissiveRadiance+=glow;`

export function createFacades(surf){
 // The plaster photo and the wear map are already loaded by the shared surfaces.
 const shared={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>#include <roughnessmap_fragment>#include <normal_fragment_maps>#include <lights_fragment_end>'}
 surf.plaster.onBeforeCompile(shared)
 const {pCol,pNor}=shared.uniforms,uniforms={pCol,pNor,pWear:{value:surf.wear},pSign:{value:signSheet()},toSun:{value:sunDirection},eye:{value:new T.Vector3()}}

 const wall=new T.MeshStandardMaterial({roughness:1,metalness:0})
 wall.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,uniforms);const [head,sky]=ambient(sh)
  sh.vertexShader='invariant gl_Position;attribute vec4 span,grid,open,look,tint,trim;varying vec4 vSpan,vGrid,vOpen,vLook,vTint,vTrim;varying vec3 vN,vP,vE,vAir;\n'+head+swap(sh.vertexShader,[['#include <begin_vertex>',`#include <begin_vertex>
   vSpan=span;vGrid=grid;vOpen=open*.05;vLook=look;vTint=vec4(tint.rgb*tint.rgb,tint.a*12.75);vTrim=vec4(trim.rgb*trim.rgb,floor(trim.a*255.+.5));vN=normal;vP=position;vE=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;${sky}`]])
  sh.fragmentShader=common+wallHead+swap(sh.fragmentShader,[['#include <map_fragment>','vec3 col_=vec3(0.);{'+wallBody+'}'],['#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough,.04,1.);'],['#include <metalnessmap_fragment>','float metalnessFactor=metal;'],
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
  sh.fragmentShader=common+'varying vec3 vIn,vSize,vHue,vFace;varying vec4 vSort;\n'+swap(sh.fragmentShader,[['#include <map_fragment>',`{
   float kind=floor(vSort.x+.5),seed=vSort.z;vec2 at=abs(vFace.x)>.5?vIn.zy:abs(vFace.y)>.5?vIn.xz:vIn.xy,gx=dFdx(at),gy=dFdy(at),px=abs(gx)+abs(gy)+1e-4,mm=at+seed*vec2(.71,.37);
   vec3 tc=texture2D(pCol,mm/2.3).rgb,c=vHue;float blot=texture2D(pWear,mm*.06+.3).g,run=texture2D(pWear,vec2(mm.x*.4,mm.y*.05)).b,fine=texture2D(pWear,mm*.3).g;
   vec3 grain=sqrt(tc*vec3(3.61,3.98,4.98));rough=.92;metal=0.;mirror=1.;lit=1.;glow=vec3(0.);gN=vec3(0.);
   open_=mix(.62,1.,smoothstep(0.,.3,vIn.z))*(vFace.y<-.5?.5:1.);
   if(kind<.5){c*=grain*(.8+.35*blot);c*=mix(vec3(1.),vec3(.32,.3,.26),smoothstep(.45,.75,run+.1)*.55*(vFace.y>.5?1.4:1.));}
   else if(kind<1.5){ // air conditioner
    if(vFace.z>.5){vec2 q=vIn.xy-vec2(-vSize.x*.13,vSize.y*.5);float d=length(q),fan=stroke(d,.21,px.x),ring=abs(fract(d/.045)-.5)*.045;c=mix(c,vec3(.03)+c*.55*stroke(ring,.006,px.x)+c*.5*stroke(d,.05,px.x),fan);}
    c*=.8+.3*blot;c=mix(c,vec3(.2,.11,.06),smoothstep(.6,.8,run)*.4);rough=.5;}
   else if(kind<2.5){ // bars, with sky between them
    float x=abs(vFace.x)>.5?vIn.z:vIn.x,w=abs(vFace.x)>.5?px.x:px.x,bar=max(stroke(abs(fract(x/.125)-.5)*.125,.011,w),max(stroke(abs(vIn.y-vSize.y+.03),.03,px.y),stroke(abs(vIn.y-.06),.02,px.y)));
    if(abs(vFace.y)>.5)discard;if(bar<.25+.5*fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))))discard;rough=.55;metal=.2;}
   else if(kind<3.5){ // sign board
    if(abs(vFace.z)>.5){vec2 q=vIn.xy/vSize.xy+vec2(.5,0.);c=signAt(vSort.y,q,gx/vSize.xy,gy/vSize.xy)*(.82+.25*blot);open_=1.;}else c=vec3(.06);rough=.45;}
   else if(kind<4.5){ // striped awning
    float s=step(.5,fract(vIn.x/.5));c=mix(c,vec3(.6,.57,.5),abs(vFace.x)>.5?0.:s)*(.75+.4*blot);rough=.95;open_=vFace.y<-.5?.6:1.;if(vFace.y<-.5)glow=c*.12;}
   else if(kind<5.5){c*=.85+.3*blot;rough=.45;metal=.35;} // metal
   else if(kind<6.5){rough=.06;mirror=3.;c=vec3(.02,.03,.03);glow=vec3(.03,.04,.04);} // glass rail
   else if(kind<7.5){vec2 b=fract(at/vec2(.42,.3)+vec2(seed*.37,0.));float gap=max(smoothstep(.05,.02,abs(b.x-.5)*.42),smoothstep(.03,.01,b.y*.3));c*=(.55+.55*fine)*(.75+.35*blot)*(1.-.35*gap);} // crates and goods
   else if(kind>8.5){if(abs(vFace.x)>.5){vec2 q=vec2(vFace.x>0.?1.-vIn.z/vSize.z:vIn.z/vSize.z,vIn.y/vSize.y),s=vSize.zy;c=signAt(vSort.y,q,gx/s,gy/s)*(.82+.25*blot);open_=1.;}else c=vec3(.08);rough=.45;} // sign that stands out over the pavement
   else{float x=vIn.x/.2,r_=fract(x);c*=(.8+.3*blot)*(.85+.2*step(.3,r_));c=mix(c,vec3(.19,.085,.04),smoothstep(.55,.75,run*.5+fine*.5)*.7);rough=.6;metal=.2;open_=vFace.y<-.5?.45:1.;} // tin sheet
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
function signSheet(){
 if(typeof document==='undefined')return null
 const W=512,H=128,c=document.createElement('canvas');c.width=W*SIGN_COLS;c.height=H*SIGN_ROWS;const g=c.getContext('2d');g.textAlign='center'
 let seed=77;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,fonts=['900 60px Arial','bold 58px Georgia','900 54px Verdana','bold 62px "Arial Narrow",Arial','bold 56px "Trebuchet MS",Arial']
 SIGNS.forEach(([a,b,bg,fg],i)=>{
  const X=i%SIGN_COLS*W,Y=Math.floor(i/SIGN_COLS)*H;g.save();g.beginPath();g.rect(X,Y,W,H);g.clip();g.fillStyle=bg;g.fillRect(X,Y,W,H)
  if(i%5===1){g.fillStyle=fg;g.fillRect(X,Y+H-44,W,44);g.fillStyle=bg}else if(i%5===3){g.fillStyle='#0002';g.fillRect(X,Y,90,H)}
  g.fillStyle=fg;g.font=fonts[i%fonts.length];g.fillText(a,X+W/2,Y+66,W-40)
  g.fillStyle=i%5===1?bg:fg;g.font='31px LocalSI, LocalTA, Arial';g.fillText(b,X+W/2,Y+111,W-36)
  if(i%4===2){g.strokeStyle=fg;g.lineWidth=4;g.strokeRect(X+7,Y+7,W-14,H-14)}
  const f=g.createLinearGradient(0,Y,0,Y+H);f.addColorStop(0,'#fff3');f.addColorStop(.3,'#fff0');f.addColorStop(1,'#3a2c1a44');g.fillStyle=f;g.fillRect(X,Y,W,H)
  for(let k=0;k<22;k++){g.fillStyle='#2a221812';g.fillRect(X+rnd()*W,Y,2+rnd()*9,40+rnd()*88)}g.restore()
 })
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
