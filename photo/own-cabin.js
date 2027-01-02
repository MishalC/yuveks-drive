// The driver's view with parts modelled in Blender by cars-cabins.py: dashboard, wheel or bars, doors, and hands with fingers.
// cabin.js still does the work (clocks, mirrors, sun through the windows, hands that follow the wheel); this changes what it shows.
import {createCabin} from './cabin.js'
import {load,fit} from './own-cars.js'

const NAMES=['suv','hatch','bike','tuk']
// Grained plastic, cloth and fine mesh, close to the eye. One look at the wear picture for all of them.
const grain=`float code=floor(vFinish.z*15.+.5),fine=.5;if(code>9.5&&code<12.5){fine=texture2D(pWear,(vP.xy+vec2(vP.z,-vP.z*.6))*(code<10.5?5.1:7.3)).g;
 if(code<10.5){base*=.94+.12*fine;rough+=.06*(fine-.5);}
 else if(code<11.5){vec2 h=fract(vP.xz*vec2(330.,330.))-.5;base*=.25+1.5*smoothstep(.12,.3,length(h));}
 else base*=.9+.2*fine;}
 else if(code==9.){fine=texture2D(pWear,(vP.xz+vP.yy)*3.7).g;base*=vec3(.90+.2*fine,.87+.26*fine,.84+.32*fine);rough+=.12*(fine-.5);}
`
// What comes up behind, as the mirrors see it: a flat drawing with the right outline for a car, a bus or lorry, a three-wheeler or a bike.
// p is in metres from the middle of its front and from the road. It stands in for the plain box that cabin.js draws.
const behind=`if(bulk.y>0.){vec2 f=tail.zw,o=vCab.xz-tail.xy;float W=bulk.x,H=bulk.y+.25;vec3 h=vec3(W,H*.5,bulk.z),O=vec3(o.x*f.y-o.y*f.x,vCab.y-h.y,o.x*f.x+o.y*f.y),V=vec3(D.x*f.y-D.z*f.x,D.y,D.x*f.x+D.z*f.y),i=1./V,a=-i*O-abs(i)*h,b=-i*O+abs(i)*h;
    float n=max(max(a.x,a.y),a.z),e=min(min(b.x,b.y),b.z),shown=0.;
    if(n<e&&n>0.&&n<best){vec3 q=O+V*n,up=SKY(vec3(0.,1.,0.)),lit=sunny*max(dot(cabSun.xz,f),0.)+SKY(vec3(f.x,.25,f.y)),k;bool nose=a.z>=a.x&&a.z>=a.y;float x=abs(nose?q.x:q.z),y=q.y+h.y,w=.006+n*.0022;
     #define IN(d) smoothstep(w,-w,d)
     #define BOX(X,Y,A,B) IN(max(abs(x-(X))-(A),abs(y-(Y))-(B)))
     if(!nose){float l=bulk.z,belt=H*(W<.7?.5:.6);lit=sunny*.25+SKY(vec3(f.y,.2,-f.x));k=coat*lit;k=mix(k,up*.10+.01,step(belt+.04,y)*step(y,H-.12)*step(x,l*.86));k=mix(k,vec3(.012),IN(length(vec2(x-l*.62,y-.31))-.33));shown=step(.24,y)*step(x,l-max(0.,y-belt)*.45);shown=max(shown,IN(length(vec2(x-l*.62,y-.30))-.30));if(W<.5)shown=0.;}
     else if(W<.5){k=vec3(.02);float body=IN(length(vec2(x/.21,(y-1.12)/.27))-1.),head=IN(length(vec2(x,y-1.47))-.125),tyre=BOX(0.,.3,.055,.3),legs=BOX(.15,.66,.055,.24),bars=BOX(0.,1.0,.36,.018);
      k=mix(k,vec3(.10,.11,.13)*lit,body);k=mix(k,vec3(.03)+up*.06,head);k=mix(k,coat*lit,BOX(0.,.80,.14,.10));k=mix(k,vec3(.55)*lit+.25,IN(length(vec2(x,y-.84))-.075));shown=max(max(max(body,head),max(tyre,legs)),max(bars,BOX(0.,.8,.14,.10)));}
     else if(W<.7){float wide=mix(.30,.58,smoothstep(.34,1.02,y)),side=clamp(x/wide,0.,1.);k=coat*lit*(.50+.50*smoothstep(.35,.85,y))*(1.-.45*side*side*side);
      k=mix(k,coat*lit*.45,BOX(.255,.66,.006,.30));k=mix(k,coat*(lit*.6+up*.5),IN(abs(y-.955)-.022)*step(x,wide));k=mix(k,vec3(.02)*lit+.004,step(.985,y));k=mix(k,mix(vec3(.02),up*.20,smoothstep(1.0,1.5,y)),BOX(0.,1.25,.46,.235));k=mix(k,vec3(.03),BOX(.0,1.25,.010,.235));
      float lamp=length(vec2(x-0.,y-.70));k=mix(k,vec3(.02)*lit+.004,IN(lamp-.098));k=mix(k,vec3(.32)*lit+up*.12,IN(lamp-.080));k=mix(k,vec3(.6)*lit+.12,IN(length(vec2(x-0.,y-.715))-.035));k=mix(k,vec3(.55,.20,.02)*lit,BOX(.40,.84,.035,.022));k=mix(k,vec3(.03)*lit,BOX(0.,.885,.11,.018));
      float guard=IN(length(vec2(x/.115,(y-.33)/.17))-1.);k=mix(k,coat*lit*.55,guard);float tyre=BOX(0.,.17,.048,.17);k=mix(k,vec3(.012),tyre*step(y,.30));shown=max(max(IN(x-(y<.985?wide:mix(.60,.52,smoothstep(1.5,H,y))))*step(.34,y),guard),tyre);}
     else if(H>2.35){k=coat*lit*(.6+.4*smoothstep(.3,1.,y));float low=H*.42,high=H*.80;k=mix(k,mix(vec3(.012),up*.20,smoothstep(low,high,y)),IN(max(x-W+.10,abs(y-(low+high)*.5)-(high-low)*.5)));k=mix(k,coat*lit,BOX(0.,(low+high)*.5,.025,(high-low)*.5));
      k=mix(k,vec3(.02),BOX(0.,H*.885,W*.72,.13));k=mix(k,vec3(.75,.55,.12),BOX(0.,H*.885,W*.60,.055)*step(.35,fract(q.x*7.))*.8);k=mix(k,vec3(.025),BOX(0.,.48,W*.95,.13));k=mix(k,vec3(.03),BOX(W-.30,.86,.17,.12));k=mix(k,vec3(.6)*lit+.25,IN(length(vec2(x-W+.30,y-.86))-.085));k=mix(k,vec3(.02)*lit,BOX(0.,.86,.42,.13)*step(.4,fract(y*13.)));k=mix(k,vec3(.7)*lit,BOX(0.,.5,.25,.055));
      shown=max(step(.33,y)*step(x,W-.02-.10*smoothstep(H-.22,H,y)),BOX(W-.24,.2,.14,.22));}
     else{float belt=H*.60,green=mix(W*.90,W*.69,clamp((y-belt)/(H-belt),0.,1.))-.10*smoothstep(H-.14,H,y);k=coat*lit*(.55+.45*smoothstep(.28,.6,y));
      k=mix(k,coat*(sunny*max(cabSun.y,0.)*.6+up*.8),smoothstep(belt-.17,belt-.11,y)*step(y,belt+.03));k=mix(k,vec3(.02),step(belt+.02,y)*step(y,belt+.05));k=mix(k,mix(vec3(.015),up*.26,smoothstep(belt,H,y)),IN(max(x-green+.085,abs(y-(belt+H)*.5+.02)-(H-belt)*.5+.10)));
      vec2 m=vec2(x-W+.245,y-belt+.27-(x-W+.245)*.22);float lamp=max(length(m/vec2(.205,.092))-1.,-m.y*9.-.62);k=mix(k,vec3(.05)*lit+up*.05,smoothstep(.12,-.06,lamp));k=mix(k,vec3(.34)*lit+up*.14,smoothstep(.0,-.3,lamp));k=mix(k,vec3(.60)*lit+.10,smoothstep(.25,-.3,length((m-vec2(-.035,.012))/vec2(.055,.040))-1.));
      k=mix(k,vec3(.018)*lit+.004+.03*step(.55,fract(y*24.)),BOX(0.,belt-.285,W*.46,.065));k=mix(k,vec3(.02)*lit+.004,BOX(0.,.37,W*.66,.055));k=mix(k,vec3(.72)*lit,BOX(0.,.505,.24,.052));k=mix(k,vec3(.06)*lit,BOX(0.,.505,.17,.022)*step(.4,fract(q.x*17.)));k=mix(k,vec3(.02),step(y,.30));
      shown=max(step(.25,y)*IN(x-(y<belt?W-.015-.09*smoothstep(belt-.22,belt,y)*.6-.05*smoothstep(.5,.25,y):green)),BOX(W-.175,.16,.10,.17));if(y<.25)k=vec3(.012);}
     if(shown>.02){c=mix(c,k,shown);if(shown>.5)best=n;}}
    if(shown<.5&&R.y<-.001){vec3 q=O+V*best;float dark=smoothstep(1.2,.75,max(abs(q.x)/h.x,abs(q.z)/h.z));c*=1.-.8*dark*step(abs(q.y+h.y),.3);}}
   `
const redraw=text=>{const a=text.indexOf('if(bulk.y>0.){'),b=text.indexOf('vec3 far=outgoingLight;');return a<0||b<a?text:text.slice(0,a)+behind+text.slice(b)}

export async function ownCabin(fleet,sel,colour,top){
 const cab=createCabin(fleet,sel,colour,top);let data
 try{data=await load('cab-'+NAMES[sel])}catch(e){console.warn('own cabin',e);return cab}
 const [body,wheel,...rest]=cab.object.children[0].children,arms=rest.slice(0,2),{parts}=data
 const set=(o,a)=>{o.geometry.dispose();o.geometry=fleet.geometry(fit(a))}
 set(body,parts.body);set(wheel,parts.turning);set(arms[0],parts.arm);arms[1].geometry=arms[0].geometry
 const paint=body.material,was=paint.onBeforeCompile
 paint.onBeforeCompile=sh=>{was(sh);sh.fragmentShader=sh.fragmentShader.replace('diffuseColor.rgb=base;',grain+'diffuseColor.rgb=base;')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(code>8.5&&code<12.5&&code!=11.)normal=normalize(normal-vec3(dFdx(fine),dFdy(fine),0.)*(code<9.5?.10:code<10.5?.18:.16));')}
 paint.customProgramCacheKey=()=>'photo-own-cabin'
 cab.object.traverse(o=>{const m=o.material;if(!m||m.customProgramCacheKey()!=='photo-mirror')return
  const then=m.onBeforeCompile;m.onBeforeCompile=sh=>{then(sh);sh.fragmentShader=redraw(sh.fragmentShader)};m.customProgramCacheKey=()=>'photo-own-mirror'})
 return cab
}
