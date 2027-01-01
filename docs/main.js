(()=>{var k1=Object.defineProperty;var z1=(i,e)=>{for(var t in e)k1(i,t,{get:e[t],enumerable:!0})};function h0(i){let e=0,t=0;return{reset(n){e=n,t=0},advance(n){if(n<e)return t%1;t+=(n-e)*120/1e3,e=n;let s=Math.min(240,Math.floor(t+1e-8));t=Math.max(0,t-s);for(let r=0;r<s;r++)i(1/120);return Math.min(1,t)}}}var sf=(i,e,t)=>Math.min(t,Math.max(e,i)),rf=(i,e,t)=>i+(e-i)*t;function of(){return{pitch:0,dp:0,bank:0,db:0,lift:0,dl:0,zoom:0,surge:0,load:0}}var V1=[.0038,.0041,.005,.0046],G1=[-.006,-.005,.075,-.007],H1=[12,14,17,12];function u0(i,e,t,n,s,r,o){let a=Math.abs(t),c=H1[o],l=sf(n,-11,11),h=l*V1[o],u=sf(t*s*G1[o],o===2?-.55:-.095,o===2?.55:.095);i.dp+=(c*c*(h-i.pitch)-1.48*c*i.dp)*e,i.pitch+=i.dp*e,i.db+=(c*c*(u-i.bank)-1.65*c*i.db)*e,i.bank+=i.db*e;let f=-Math.abs(l)*.0015-Math.abs(u)*.055;i.dl+=(c*c*(f-i.lift)-1.35*c*i.dl)*e,i.lift+=i.dl*e,i.surge=rf(i.surge,sf(l*Math.sign(t)/8,-1,1),1-Math.exp(-4*e)),i.load=rf(i.load,r,1-Math.exp(-10*e)),i.zoom=rf(i.zoom,Math.min(11,a*.42)+i.surge*1.6,1-Math.exp(-3*e))}function af(i,e,t){let n=e===2,s=e===1,r=n?-.45:s?10:(t<2?6.25:5.05)+.22*i.surge,o=n?[1.58,1.34,1.57,1.52][t]:s?5.1:[2.34,2.04,2.08,2.29][t];return{distance:r,height:o+i.lift*.65-i.pitch*(n?.08:.6),aim:(n?o-.34:s?-1.2:.22)+i.pitch*(n?2:1.2),fov:(n?65:s?59:60)+i.zoom*(n?.55:s?.7:1)}}var f0=[32,27,44,22],W1=[113,133,198,86],X1=[.32,.42,1,.85];function q1(i,e,t,n,s,r){let o=Math.min(1,Math.abs(e)/t),a=Math.min(1,o/[1,.255,.46,.66,.85,1.05][n.gear]),c=n.delay>0,l=f0[i]+(W1[i]-f0[i])*a+s*5,h=Math.min(1,Math.abs(e)/30);return{hz:l,cutoff:300+l*3.5+s*680,engine:(.035+.045*s+.018*a)*(c?.48:1)*(r===2?.83:1),wind:X1[i]*h**1.45*(r===2&&i<2?.55:1)*.22,airHz:330+h*1480}}function d0(i){let e=i.createGain(),t=i.createGain(),n=i.createGain(),s=i.createBiquadFilter(),r=i.createBiquadFilter();for(let f of[e,t,n])f.gain.value=0;e.connect(i.destination),s.type="lowpass",s.Q.value=.55,s.connect(t).connect(e),r.type="bandpass",r.Q.value=.65,r.connect(n).connect(e);let o=[["triangle",1,.78],["sawtooth",2,.32],["sine",.5,.5]].map(([f,m,g])=>{let x=i.createOscillator(),d=i.createGain();return x.type=f,d.gain.value=g,x.connect(d).connect(s),x.start(),{osc:x,mul:m}}),a=i.createBufferSource(),c=i.createBuffer(1,i.sampleRate*2,i.sampleRate),l=c.getChannelData(0);for(let f=0;f<l.length;f++)l[f]=Math.random()*2-1;a.buffer=c,a.loop=!0,a.connect(r),a.start();let h=-1;function u(f,m,g){f.setTargetAtTime(m,i.currentTime,g)}return{enable(f){f&&i.resume(),u(e.gain,f?.88:0,.012)},update(f,m,g,x,d,p){if(i.currentTime-h<.025)return;h=i.currentTime;let _=q1(f,m,g,x,d,p);for(let{osc:y,mul:v}of o)u(y.frequency,_.hz*v,.048);u(s.frequency,_.cutoff,.06),u(t.gain,_.engine,.032),u(r.frequency,_.airHz,.16),u(n.gain,_.wind,.19)}}}function p0({pause:i,camera:e,reset:t,paused:n}){let s=document.querySelector("#adaptive"),r=document.querySelector("#padStatus"),o=null,a=null,c=0,l=0,h="",u=!1,f=null,m=0,g={gas:0,brake:0,steer:0,hand:!1,read:_,feedback:y,stop:d,hit:v=>m=Math.max(m,Math.min(1,Math.abs(v)/13))};s.hidden=!navigator.hid;function x(){g.gas=g.brake=g.steer=0,g.hand=!1}function d(){x(),m=0,h="",a?.vibrationActuator?.reset?.()?.catch(()=>{}),p(0,0)}async function p(v,S){if(!o?.opened)return;let M=new Uint8Array(47);if(M[0]=12,v&&M.set([1,40,v],10),S&&M.set([1,55,S],21),f=M,!u){u=!0;try{for(;f&&o?.opened;){let R=f;f=null,await o.sendReport(2,R)}}catch{r.textContent="Trigger output unavailable. Disconnect and reconnect the pad.",o=null,s.textContent="Enable USB triggers"}finally{u=!1}}}s.onclick=async()=>{if(o){await p(0,0),await o?.close().catch(()=>{}),o=null,s.textContent="Enable USB triggers",r.textContent="Adaptive triggers off";return}try{let[v]=await navigator.hid.requestDevice({filters:[{vendorId:1356,productId:3302}]});if(!v)return;if(!v.collections.some(S=>S.outputReports?.some(M=>M.reportId===2)))throw Error();await v.open(),o=v,h="",s.textContent="Disable USB triggers",r.textContent="USB triggers connected. Resume to feel resistance."}catch{r.textContent="USB triggers unavailable. Try a wired DualSense in desktop Chrome or Edge."}},navigator.hid?.addEventListener("disconnect",v=>{v.device===o&&(o=null,s.textContent="Enable USB triggers",r.textContent="USB disconnected")}),window.addEventListener("pagehide",d),window.addEventListener("blur",d),document.addEventListener?.("visibilitychange",()=>{document.hidden&&d()});function _(){let v;try{let b=navigator.getGamepads?.();for(let P=0;P<(b?.length||0);P++)if(b[P]?.connected&&b[P].mapping==="standard"){v=b[P];break}}catch{a&&d(),a=null;return}if(!v||!document.hasFocus()||document.hidden){a&&d(),a=null,c=0;return}a=v;let S=b=>v.buttons[b]?.pressed,M=b=>Math.max(0,Math.min(1,((v.buttons[b]?.value||0)-.04)/.96)),R=(S(9)?1:0)|(S(3)?2:0)|(S(2)?4:0),C=R&~c;if(c=R,C&1){i();return}if(n())return;C&2&&e(),C&4&&t();let w=v.axes[0]||0;g.steer=-Math.sign(w)*Math.pow(Math.max(0,(Math.abs(w)-.12)/.88),1.35),g.gas=M(7),g.brake=M(6),g.hand=S(5)||S(0)}function y(v,S,M,R){if(!a||v<l)return;if(l=v+95,o&&/054c|dualsense|wireless controller/i.test(a.id)){let b=M?68:18+Math.round(S*5)*5,P=38+Math.round(g.brake*4)*13,F=b+":"+P;h!==F&&(h=F,p(b,P))}let C=Math.max(m,M?.28:0,R?.34:0,g.brake*S*.24),w=a.vibrationActuator;if(w?.playEffect&&C>.05)try{w.playEffect("dual-rumble",{duration:m?155:92,startDelay:0,strongMagnitude:C,weakMagnitude:Math.min(1,C*1.3)})?.catch(()=>{})}catch{}m=0}return g}function cf(){return{gear:1,delay:0,spring:0,slip:0,roll:0}}function m0(i,e,t,n,s,r,o,a,c,l,h,u){let f=Math.abs(t),m=[0,.255,.46,.66,.85,1.05],g=[6,7,10,8][u];i.delay=Math.max(0,i.delay-e);let x=(c*m[i.gear]-t)/(c*(m[i.gear]-m[i.gear-1]));i.delay||(x<.1&&i.gear<5?(i.gear++,i.delay=.13):x>1.18&&i.gear>1&&(i.gear--,i.delay=.09));let d=a&&t>5&&u!==2;i.spring+=((o-n)*210-i.spring*25)*e,n+=i.spring*e;let p=d?n*.52:0;i.slip+=(p-i.slip)*(1-Math.exp(-e*(d?4:g))),a||!s&&!r?t=Math.sign(t)*Math.max(0,f-e*(a?d&&Math.abs(n)>.2?5:11:.95+.004*t*t)):r?t=Math.max(-5,t-e*r*(t>0?10:3)):t=Math.min(c,t+e*s*(t<0?10:i.delay?0:l*(.68+.42*Math.max(0,x))/(1+.12*(i.gear-1))));let _=(n*(d?1.4:1)-.52*i.slip)*t*h/(1+.165*f+.006*f*f);return i.roll+=(_*(u===2?.38:-.065)-i.roll)*(1-Math.exp(-e*6)),{v:t,turn:n,rate:_}}var im=0,$f=1,sm=2;var Jf=1,Zo=2,Cs=3,hs=0,Kn=1,Cn=2,ir=0,Dr=1,Qf=2,ed=3,td=4,xh=5,yr=100,rm=101,om=102,am=103,cm=104,lm=200,_h=201,hm=202,um=203,Zl=204,Lo=205,fm=206,dm=207,pm=208,mm=209,gm=210,xm=211,_m=212,vm=213,ym=214,vh=0,yh=1,bh=2,Nr=3,Mh=4,Sh=5,wh=6,Th=7,Ah=0,bm=1,Mm=2,ps=0,Sm=1,wm=2,Tm=3,Am=4,Em=5,Rm=6,Cm=7,Bf="attached",Im="detached",nd=300,Yr=301,Zr=302,Ko=303,Eh=304,Tc=306,gi=1e3,Wi=1001,Do=1002,yn=1003,Rh=1004;var Kr=1005;var gn=1006,jo=1007;var Ki=1008;var Is=1009,id=1010,sd=1011,$o=1012,Ch=1013,Ps=1014,Yn=1015,Di=1016,Ih=1017,Ph=1018,Jo=1020,rd=35902,od=1021,Ac=1022,Ni=1023,ad=1024,cd=1025,No=1026,Qo=1027,Lh=1028,Dh=1029,Ec=1030,Nh=1031;var Uh=1033,Rc=33776,Cc=33777,Ic=33778,Pc=33779,Fh=35840,Bh=35841,Oh=35842,kh=35843,zh=36196,Vh=37492,Gh=37496,Hh=37808,Wh=37809,Xh=37810,qh=37811,Yh=37812,Zh=37813,Kh=37814,jh=37815,$h=37816,Jh=37817,Qh=37818,eu=37819,tu=37820,nu=37821,Lc=36492,iu=36494,su=36495,ld=36283,ru=36284,ou=36285,au=36286;var Ur=2300,Fr=2301,Yl=2302,Of=2400,kf=2401,zf=2402,Pm=2500;var hd=0,Dc=1,ea=2,Lm=3200,cu=3201;var lu=0,Dm=1,Ui="",ln="srgb",On="srgb-linear",Ha="linear",rn="srgb";var Lr=7680;var Vf=519,Nm=512,Um=513,Fm=514,ud=515,Bm=516,Om=517,km=518,zm=519,Kl=35044,fd=35048;var Nc="300 es",bs=2e3,Wa=2001;var js=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},ei=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],g0=1234567,ka=Math.PI/180,Br=180/Math.PI;function Xi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ei[i&255]+ei[i>>8&255]+ei[i>>16&255]+ei[i>>24&255]+"-"+ei[e&255]+ei[e>>8&255]+"-"+ei[e>>16&15|64]+ei[e>>24&255]+"-"+ei[t&63|128]+ei[t>>8&255]+"-"+ei[t>>16&255]+ei[t>>24&255]+ei[n&255]+ei[n>>8&255]+ei[n>>16&255]+ei[n>>24&255]).toLowerCase()}function Lt(i,e,t){return Math.max(e,Math.min(t,i))}function dd(i,e){return(i%e+e)%e}function Y1(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Z1(i,e,t){return i!==e?(t-i)/(e-i):0}function za(i,e,t){return(1-t)*i+t*e}function K1(i,e,t,n){return za(i,e,1-Math.exp(-t*n))}function j1(i,e=1){return e-Math.abs(dd(i,e*2)-e)}function $1(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function J1(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Q1(i,e){return i+Math.floor(Math.random()*(e-i+1))}function ex(i,e){return i+Math.random()*(e-i)}function tx(i){return i*(.5-Math.random())}function nx(i){i!==void 0&&(g0=i);let e=g0+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function ix(i){return i*ka}function sx(i){return i*Br}function rx(i){return(i&i-1)===0&&i!==0}function ox(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function ax(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function cx(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),f=o((e-n)/2),m=r((n-e)/2),g=o((n-e)/2);switch(s){case"XYX":i.set(a*h,c*u,c*f,a*l);break;case"YZY":i.set(c*f,a*h,c*u,a*l);break;case"ZXZ":i.set(c*u,c*f,a*h,a*l);break;case"XZX":i.set(a*h,c*g,c*m,a*l);break;case"YXY":i.set(c*m,a*h,c*g,a*l);break;case"ZYZ":i.set(c*g,c*m,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ls(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function sn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Uc={DEG2RAD:ka,RAD2DEG:Br,generateUUID:Xi,clamp:Lt,euclideanModulo:dd,mapLinear:Y1,inverseLerp:Z1,lerp:za,damp:K1,pingpong:j1,smoothstep:$1,smootherstep:J1,randInt:Q1,randFloat:ex,randFloatSpread:tx,seededRandom:nx,degToRad:ix,radToDeg:sx,isPowerOfTwo:rx,ceilPowerOfTwo:ox,floorPowerOfTwo:ax,setQuaternionFromProperEuler:cx,normalize:sn,denormalize:ls},qe=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Lt(this.x,e.x,t.x),this.y=Lt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Lt(this.x,e,t),this.y=Lt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Lt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Lt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},At=class i{constructor(e,t,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],m=n[5],g=n[8],x=s[0],d=s[3],p=s[6],_=s[1],y=s[4],v=s[7],S=s[2],M=s[5],R=s[8];return r[0]=o*x+a*_+c*S,r[3]=o*d+a*y+c*M,r[6]=o*p+a*v+c*R,r[1]=l*x+h*_+u*S,r[4]=l*d+h*y+u*M,r[7]=l*p+h*v+u*R,r[2]=f*x+m*_+g*S,r[5]=f*d+m*y+g*M,r[8]=f*p+m*v+g*R,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=h*o-a*l,f=a*c-h*r,m=l*r-o*c,g=t*u+n*f+s*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=u*x,e[1]=(s*l-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=f*x,e[4]=(h*t-s*c)*x,e[5]=(s*r-a*t)*x,e[6]=m*x,e[7]=(n*c-l*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(lf.makeScale(e,t)),this}rotate(e){return this.premultiply(lf.makeRotation(-e)),this}translate(e,t){return this.premultiply(lf.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},lf=new At;function pd(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Uo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Vm(){let i=Uo("canvas");return i.style.display="block",i}var x0={};function Fc(i){i in x0||(x0[i]=!0,console.warn(i))}function Gm(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function Hm(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Wm(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var _0=new At().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),v0=new At().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function lx(){let i={enabled:!0,workingColorSpace:On,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===rn&&(s.r=Ks(s.r),s.g=Ks(s.g),s.b=Ks(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===rn&&(s.r=Po(s.r),s.g=Po(s.g),s.b=Po(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ui?Ha:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[On]:{primaries:e,whitePoint:n,transfer:Ha,toXYZ:_0,fromXYZ:v0,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ln},outputColorSpaceConfig:{drawingBufferColorSpace:ln}},[ln]:{primaries:e,whitePoint:n,transfer:rn,toXYZ:_0,fromXYZ:v0,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ln}}}),i}var Ft=lx();function Ks(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Po(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var _o,jl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{_o===void 0&&(_o=Uo("canvas")),_o.width=e.width,_o.height=e.height;let s=_o.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=_o}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Uo("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ks(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ks(t[n]/255)*255):t[n]=Ks(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},hx=0,Fo=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:hx++}),this.uuid=Xi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(hf(s[o].image)):r.push(hf(s[o]))}else r=hf(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function hf(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?jl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var ux=0,kn=class i extends js{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Wi,s=Wi,r=gn,o=Ki,a=Ni,c=Is,l=i.DEFAULT_ANISOTROPY,h=Ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ux++}),this.uuid=Xi(),this.name="",this.source=new Fo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new qe(0,0),this.repeat=new qe(1,1),this.center=new qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new At,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==nd)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case gi:e.x=e.x-Math.floor(e.x);break;case Wi:e.x=e.x<0?0:1;break;case Do:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case gi:e.y=e.y-Math.floor(e.y);break;case Wi:e.y=e.y<0?0:1;break;case Do:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};kn.DEFAULT_IMAGE=null;kn.DEFAULT_MAPPING=nd;kn.DEFAULT_ANISOTROPY=1;var Gt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],f=c[1],m=c[5],g=c[9],x=c[2],d=c[6],p=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(g-d)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(g+d)<.1&&Math.abs(l+m+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(l+1)/2,v=(m+1)/2,S=(p+1)/2,M=(h+f)/4,R=(u+x)/4,C=(g+d)/4;return y>v&&y>S?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=M/n,r=R/n):v>S?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=M/s,r=C/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=R/r,s=C/r),this.set(n,s,r,t),this}let _=Math.sqrt((d-g)*(d-g)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(d-g)/_,this.y=(u-x)/_,this.z=(f-h)/_,this.w=Math.acos((l+m+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Lt(this.x,e.x,t.x),this.y=Lt(this.y,e.y,t.y),this.z=Lt(this.z,e.z,t.z),this.w=Lt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Lt(this.x,e,t),this.y=Lt(this.y,e,t),this.z=Lt(this.z,e,t),this.w=Lt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Lt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},$l=class extends js{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Gt(0,0,e,t),this.scissorTest=!1,this.viewport=new Gt(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:gn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new kn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Fo(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},xi=class extends $l{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Xa=class extends kn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=yn,this.minFilter=yn,this.wrapR=Wi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Jl=class extends kn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=yn,this.minFilter=yn,this.wrapR=Wi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Yi=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],m=r[o+1],g=r[o+2],x=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=f,e[t+1]=m,e[t+2]=g,e[t+3]=x;return}if(u!==x||c!==f||l!==m||h!==g){let d=1-a,p=c*f+l*m+h*g+u*x,_=p>=0?1:-1,y=1-p*p;if(y>Number.EPSILON){let S=Math.sqrt(y),M=Math.atan2(S,p*_);d=Math.sin(d*M)/S,a=Math.sin(a*M)/S}let v=a*_;if(c=c*d+f*v,l=l*d+m*v,h=h*d+g*v,u=u*d+x*v,d===1-a){let S=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=S,l*=S,h*=S,u*=S}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],f=r[o+1],m=r[o+2],g=r[o+3];return e[t]=a*g+h*u+c*m-l*f,e[t+1]=c*g+h*f+l*u-a*m,e[t+2]=l*g+h*m+a*f-c*u,e[t+3]=h*g-a*u-c*f-l*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),f=c(n/2),m=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*m*g,this._y=l*m*u-f*h*g,this._z=l*h*g+f*m*u,this._w=l*h*u-f*m*g;break;case"YXZ":this._x=f*h*u+l*m*g,this._y=l*m*u-f*h*g,this._z=l*h*g-f*m*u,this._w=l*h*u+f*m*g;break;case"ZXY":this._x=f*h*u-l*m*g,this._y=l*m*u+f*h*g,this._z=l*h*g+f*m*u,this._w=l*h*u-f*m*g;break;case"ZYX":this._x=f*h*u-l*m*g,this._y=l*m*u+f*h*g,this._z=l*h*g-f*m*u,this._w=l*h*u+f*m*g;break;case"YZX":this._x=f*h*u+l*m*g,this._y=l*m*u+f*h*g,this._z=l*h*g-f*m*u,this._w=l*h*u-f*m*g;break;case"XZY":this._x=f*h*u-l*m*g,this._y=l*m*u-f*h*g,this._z=l*h*g+f*m*u,this._w=l*h*u+f*m*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],u=t[10],f=n+a+u;if(f>0){let m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(h-c)*m,this._y=(r-l)*m,this._z=(o-s)*m}else if(n>a&&n>u){let m=2*Math.sqrt(1+n-a-u);this._w=(h-c)/m,this._x=.25*m,this._y=(s+o)/m,this._z=(r+l)/m}else if(a>u){let m=2*Math.sqrt(1+a-n-u);this._w=(r-l)/m,this._x=(s+o)/m,this._y=.25*m,this._z=(c+h)/m}else{let m=2*Math.sqrt(1+u-n-a);this._w=(o-s)/m,this._x=(r+l)/m,this._y=(c+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Lt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let m=1-t;return this._w=m*o+t*this._w,this._x=m*n+t*this._x,this._y=m*s+t*this._y,this._z=m*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-t)*h)/l,f=Math.sin(t*h)/l;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(y0.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(y0.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Lt(this.x,e.x,t.x),this.y=Lt(this.y,e.y,t.y),this.z=Lt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Lt(this.x,e,t),this.y=Lt(this.y,e,t),this.z=Lt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Lt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return uf.copy(this).projectOnVector(e),this.sub(uf)}reflect(e){return this.sub(uf.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Lt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},uf=new G,y0=new Yi,Rn=class{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(os.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(os.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=os.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,os):os.fromBufferAttribute(r,o),os.applyMatrix4(e.matrixWorld),this.expandByPoint(os);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),yl.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),yl.copy(n.boundingBox)),yl.applyMatrix4(e.matrixWorld),this.union(yl)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,os),os.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ia),bl.subVectors(this.max,Ia),vo.subVectors(e.a,Ia),yo.subVectors(e.b,Ia),bo.subVectors(e.c,Ia),dr.subVectors(yo,vo),pr.subVectors(bo,yo),Rr.subVectors(vo,bo);let t=[0,-dr.z,dr.y,0,-pr.z,pr.y,0,-Rr.z,Rr.y,dr.z,0,-dr.x,pr.z,0,-pr.x,Rr.z,0,-Rr.x,-dr.y,dr.x,0,-pr.y,pr.x,0,-Rr.y,Rr.x,0];return!ff(t,vo,yo,bo,bl)||(t=[1,0,0,0,1,0,0,0,1],!ff(t,vo,yo,bo,bl))?!1:(Ml.crossVectors(dr,pr),t=[Ml.x,Ml.y,Ml.z],ff(t,vo,yo,bo,bl))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,os).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(os).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Vs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Vs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Vs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Vs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Vs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Vs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Vs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Vs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Vs),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Vs=[new G,new G,new G,new G,new G,new G,new G,new G],os=new G,yl=new Rn,vo=new G,yo=new G,bo=new G,dr=new G,pr=new G,Rr=new G,Ia=new G,bl=new G,Ml=new G,Cr=new G;function ff(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Cr.fromArray(i,r);let a=s.x*Math.abs(Cr.x)+s.y*Math.abs(Cr.y)+s.z*Math.abs(Cr.z),c=e.dot(Cr),l=t.dot(Cr),h=n.dot(Cr);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var fx=new Rn,Pa=new G,df=new G,Dn=class{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):fx.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Pa.subVectors(e,this.center);let t=Pa.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Pa,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(df.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Pa.copy(e.center).add(df)),this.expandByPoint(Pa.copy(e.center).sub(df))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Gs=new G,pf=new G,Sl=new G,mr=new G,mf=new G,wl=new G,gf=new G,Or=class{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Gs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Gs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Gs.copy(this.origin).addScaledVector(this.direction,t),Gs.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){pf.copy(e).add(t).multiplyScalar(.5),Sl.copy(t).sub(e).normalize(),mr.copy(this.origin).sub(pf);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Sl),a=mr.dot(this.direction),c=-mr.dot(Sl),l=mr.lengthSq(),h=Math.abs(1-o*o),u,f,m,g;if(h>0)if(u=o*c-a,f=o*a-c,g=r*h,u>=0)if(f>=-g)if(f<=g){let x=1/h;u*=x,f*=x,m=u*(u+o*f+2*a)+f*(o*u+f+2*c)+l}else f=r,u=Math.max(0,-(o*f+a)),m=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(o*f+a)),m=-u*u+f*(f+2*c)+l;else f<=-g?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-c),r),m=-u*u+f*(f+2*c)+l):f<=g?(u=0,f=Math.min(Math.max(-r,-c),r),m=f*(f+2*c)+l):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-c),r),m=-u*u+f*(f+2*c)+l);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),m=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(pf).addScaledVector(Sl,f),m}intersectSphere(e,t){Gs.subVectors(e.center,this.origin);let n=Gs.dot(this.direction),s=Gs.dot(Gs)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-f.z)*u,c=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,c=(e.min.z-f.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Gs)!==null}intersectTriangle(e,t,n,s,r){mf.subVectors(t,e),wl.subVectors(n,e),gf.crossVectors(mf,wl);let o=this.direction.dot(gf),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;mr.subVectors(this.origin,e);let c=a*this.direction.dot(wl.crossVectors(mr,wl));if(c<0)return null;let l=a*this.direction.dot(mf.cross(mr));if(l<0||c+l>o)return null;let h=-a*mr.dot(gf);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},st=class i{constructor(e,t,n,s,r,o,a,c,l,h,u,f,m,g,x,d){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,h,u,f,m,g,x,d)}set(e,t,n,s,r,o,a,c,l,h,u,f,m,g,x,d){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=f,p[3]=m,p[7]=g,p[11]=x,p[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Mo.setFromMatrixColumn(e,0).length(),r=1/Mo.setFromMatrixColumn(e,1).length(),o=1/Mo.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=o*h,m=o*u,g=a*h,x=a*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=m+g*l,t[5]=f-x*l,t[9]=-a*c,t[2]=x-f*l,t[6]=g+m*l,t[10]=o*c}else if(e.order==="YXZ"){let f=c*h,m=c*u,g=l*h,x=l*u;t[0]=f+x*a,t[4]=g*a-m,t[8]=o*l,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=m*a-g,t[6]=x+f*a,t[10]=o*c}else if(e.order==="ZXY"){let f=c*h,m=c*u,g=l*h,x=l*u;t[0]=f-x*a,t[4]=-o*u,t[8]=g+m*a,t[1]=m+g*a,t[5]=o*h,t[9]=x-f*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let f=o*h,m=o*u,g=a*h,x=a*u;t[0]=c*h,t[4]=g*l-m,t[8]=f*l+x,t[1]=c*u,t[5]=x*l+f,t[9]=m*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let f=o*c,m=o*l,g=a*c,x=a*l;t[0]=c*h,t[4]=x-f*u,t[8]=g*u+m,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=m*u+g,t[10]=f-x*u}else if(e.order==="XZY"){let f=o*c,m=o*l,g=a*c,x=a*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=f*u+x,t[5]=o*h,t[9]=m*u-g,t[2]=g*u-m,t[6]=a*h,t[10]=x*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(dx,e,px)}lookAt(e,t,n){let s=this.elements;return Ii.subVectors(e,t),Ii.lengthSq()===0&&(Ii.z=1),Ii.normalize(),gr.crossVectors(n,Ii),gr.lengthSq()===0&&(Math.abs(n.z)===1?Ii.x+=1e-4:Ii.z+=1e-4,Ii.normalize(),gr.crossVectors(n,Ii)),gr.normalize(),Tl.crossVectors(Ii,gr),s[0]=gr.x,s[4]=Tl.x,s[8]=Ii.x,s[1]=gr.y,s[5]=Tl.y,s[9]=Ii.y,s[2]=gr.z,s[6]=Tl.z,s[10]=Ii.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],m=n[13],g=n[2],x=n[6],d=n[10],p=n[14],_=n[3],y=n[7],v=n[11],S=n[15],M=s[0],R=s[4],C=s[8],w=s[12],b=s[1],P=s[5],F=s[9],L=s[13],O=s[2],Y=s[6],k=s[10],ne=s[14],Z=s[3],ge=s[7],J=s[11],fe=s[15];return r[0]=o*M+a*b+c*O+l*Z,r[4]=o*R+a*P+c*Y+l*ge,r[8]=o*C+a*F+c*k+l*J,r[12]=o*w+a*L+c*ne+l*fe,r[1]=h*M+u*b+f*O+m*Z,r[5]=h*R+u*P+f*Y+m*ge,r[9]=h*C+u*F+f*k+m*J,r[13]=h*w+u*L+f*ne+m*fe,r[2]=g*M+x*b+d*O+p*Z,r[6]=g*R+x*P+d*Y+p*ge,r[10]=g*C+x*F+d*k+p*J,r[14]=g*w+x*L+d*ne+p*fe,r[3]=_*M+y*b+v*O+S*Z,r[7]=_*R+y*P+v*Y+S*ge,r[11]=_*C+y*F+v*k+S*J,r[15]=_*w+y*L+v*ne+S*fe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],u=e[6],f=e[10],m=e[14],g=e[3],x=e[7],d=e[11],p=e[15];return g*(+r*c*u-s*l*u-r*a*f+n*l*f+s*a*m-n*c*m)+x*(+t*c*m-t*l*f+r*o*f-s*o*m+s*l*h-r*c*h)+d*(+t*l*u-t*a*m-r*o*u+n*o*m+r*a*h-n*l*h)+p*(-s*a*h-t*c*u+t*a*f+s*o*u-n*o*f+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=e[9],f=e[10],m=e[11],g=e[12],x=e[13],d=e[14],p=e[15],_=u*d*l-x*f*l+x*c*m-a*d*m-u*c*p+a*f*p,y=g*f*l-h*d*l-g*c*m+o*d*m+h*c*p-o*f*p,v=h*x*l-g*u*l+g*a*m-o*x*m-h*a*p+o*u*p,S=g*u*c-h*x*c-g*a*f+o*x*f+h*a*d-o*u*d,M=t*_+n*y+s*v+r*S;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/M;return e[0]=_*R,e[1]=(x*f*r-u*d*r-x*s*m+n*d*m+u*s*p-n*f*p)*R,e[2]=(a*d*r-x*c*r+x*s*l-n*d*l-a*s*p+n*c*p)*R,e[3]=(u*c*r-a*f*r-u*s*l+n*f*l+a*s*m-n*c*m)*R,e[4]=y*R,e[5]=(h*d*r-g*f*r+g*s*m-t*d*m-h*s*p+t*f*p)*R,e[6]=(g*c*r-o*d*r-g*s*l+t*d*l+o*s*p-t*c*p)*R,e[7]=(o*f*r-h*c*r+h*s*l-t*f*l-o*s*m+t*c*m)*R,e[8]=v*R,e[9]=(g*u*r-h*x*r-g*n*m+t*x*m+h*n*p-t*u*p)*R,e[10]=(o*x*r-g*a*r+g*n*l-t*x*l-o*n*p+t*a*p)*R,e[11]=(h*a*r-o*u*r-h*n*l+t*u*l+o*n*m-t*a*m)*R,e[12]=S*R,e[13]=(h*x*s-g*u*s+g*n*f-t*x*f-h*n*d+t*u*d)*R,e[14]=(g*a*s-o*x*s-g*n*c+t*x*c+o*n*d-t*a*d)*R,e[15]=(o*u*s-h*a*s+h*n*c-t*u*c-o*n*f+t*a*f)*R,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,u=a+a,f=r*l,m=r*h,g=r*u,x=o*h,d=o*u,p=a*u,_=c*l,y=c*h,v=c*u,S=n.x,M=n.y,R=n.z;return s[0]=(1-(x+p))*S,s[1]=(m+v)*S,s[2]=(g-y)*S,s[3]=0,s[4]=(m-v)*M,s[5]=(1-(f+p))*M,s[6]=(d+_)*M,s[7]=0,s[8]=(g+y)*R,s[9]=(d-_)*R,s[10]=(1-(f+x))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Mo.set(s[0],s[1],s[2]).length(),o=Mo.set(s[4],s[5],s[6]).length(),a=Mo.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],as.copy(this);let l=1/r,h=1/o,u=1/a;return as.elements[0]*=l,as.elements[1]*=l,as.elements[2]*=l,as.elements[4]*=h,as.elements[5]*=h,as.elements[6]*=h,as.elements[8]*=u,as.elements[9]*=u,as.elements[10]*=u,t.setFromRotationMatrix(as),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=bs){let c=this.elements,l=2*r/(t-e),h=2*r/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s),m,g;if(a===bs)m=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===Wa)m=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=bs){let c=this.elements,l=1/(t-e),h=1/(n-s),u=1/(o-r),f=(t+e)*l,m=(n+s)*h,g,x;if(a===bs)g=(o+r)*u,x=-2*u;else if(a===Wa)g=r*u,x=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-m,c[2]=0,c[6]=0,c[10]=x,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Mo=new G,as=new st,dx=new G(0,0,0),px=new G(1,1,1),gr=new G,Tl=new G,Ii=new G,b0=new st,M0=new Yi,Zi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(Lt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Lt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Lt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,m),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Lt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Lt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-Lt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return b0.makeRotationFromQuaternion(e),this.setFromRotationMatrix(b0,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return M0.setFromEuler(this),this.setFromQuaternion(M0,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Zi.DEFAULT_ORDER="XYZ";var qa=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},mx=0,S0=new G,So=new Yi,Hs=new st,Al=new G,La=new G,gx=new G,xx=new Yi,w0=new G(1,0,0),T0=new G(0,1,0),A0=new G(0,0,1),E0={type:"added"},_x={type:"removed"},wo={type:"childadded",child:null},xf={type:"childremoved",child:null},on=class i extends js{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mx++}),this.uuid=Xi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new G,t=new Zi,n=new Yi,s=new G(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new st},normalMatrix:{value:new At}}),this.matrix=new st,this.matrixWorld=new st,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new qa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return So.setFromAxisAngle(e,t),this.quaternion.multiply(So),this}rotateOnWorldAxis(e,t){return So.setFromAxisAngle(e,t),this.quaternion.premultiply(So),this}rotateX(e){return this.rotateOnAxis(w0,e)}rotateY(e){return this.rotateOnAxis(T0,e)}rotateZ(e){return this.rotateOnAxis(A0,e)}translateOnAxis(e,t){return S0.copy(e).applyQuaternion(this.quaternion),this.position.add(S0.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(w0,e)}translateY(e){return this.translateOnAxis(T0,e)}translateZ(e){return this.translateOnAxis(A0,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hs.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Al.copy(e):Al.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),La.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hs.lookAt(La,Al,this.up):Hs.lookAt(Al,La,this.up),this.quaternion.setFromRotationMatrix(Hs),s&&(Hs.extractRotation(s.matrixWorld),So.setFromRotationMatrix(Hs),this.quaternion.premultiply(So.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(E0),wo.child=e,this.dispatchEvent(wo),wo.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(_x),xf.child=e,this.dispatchEvent(xf),xf.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Hs.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Hs.multiply(e.parent.matrixWorld)),e.applyMatrix4(Hs),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(E0),wo.child=e,this.dispatchEvent(wo),wo.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(La,e,gx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(La,xx,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),m=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};on.DEFAULT_UP=new G(0,1,0);on.DEFAULT_MATRIX_AUTO_UPDATE=!0;on.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var cs=new G,Ws=new G,_f=new G,Xs=new G,To=new G,Ao=new G,R0=new G,vf=new G,yf=new G,bf=new G,Mf=new Gt,Sf=new Gt,wf=new Gt,vr=class i{constructor(e=new G,t=new G,n=new G){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),cs.subVectors(e,t),s.cross(cs);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){cs.subVectors(s,t),Ws.subVectors(n,t),_f.subVectors(e,t);let o=cs.dot(cs),a=cs.dot(Ws),c=cs.dot(_f),l=Ws.dot(Ws),h=Ws.dot(_f),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,m=(l*c-a*h)*f,g=(o*h-a*c)*f;return r.set(1-m-g,g,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Xs)===null?!1:Xs.x>=0&&Xs.y>=0&&Xs.x+Xs.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,Xs)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Xs.x),c.addScaledVector(o,Xs.y),c.addScaledVector(a,Xs.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return Mf.setScalar(0),Sf.setScalar(0),wf.setScalar(0),Mf.fromBufferAttribute(e,t),Sf.fromBufferAttribute(e,n),wf.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Mf,r.x),o.addScaledVector(Sf,r.y),o.addScaledVector(wf,r.z),o}static isFrontFacing(e,t,n,s){return cs.subVectors(n,t),Ws.subVectors(e,t),cs.cross(Ws).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return cs.subVectors(this.c,this.b),Ws.subVectors(this.a,this.b),cs.cross(Ws).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;To.subVectors(s,n),Ao.subVectors(r,n),vf.subVectors(e,n);let c=To.dot(vf),l=Ao.dot(vf);if(c<=0&&l<=0)return t.copy(n);yf.subVectors(e,s);let h=To.dot(yf),u=Ao.dot(yf);if(h>=0&&u<=h)return t.copy(s);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(To,o);bf.subVectors(e,r);let m=To.dot(bf),g=Ao.dot(bf);if(g>=0&&m<=g)return t.copy(r);let x=m*l-c*g;if(x<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(n).addScaledVector(Ao,a);let d=h*g-m*u;if(d<=0&&u-h>=0&&m-g>=0)return R0.subVectors(r,s),a=(u-h)/(u-h+(m-g)),t.copy(s).addScaledVector(R0,a);let p=1/(d+x+f);return o=x*p,a=f*p,t.copy(n).addScaledVector(To,o).addScaledVector(Ao,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Xm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},xr={h:0,s:0,l:0},El={h:0,s:0,l:0};function Tf(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var $e=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ln){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ft.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=Ft.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ft.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=Ft.workingColorSpace){if(e=dd(e,1),t=Lt(t,0,1),n=Lt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Tf(o,r,e+1/3),this.g=Tf(o,r,e),this.b=Tf(o,r,e-1/3)}return Ft.toWorkingColorSpace(this,s),this}setStyle(e,t=ln){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ln){let n=Xm[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ks(e.r),this.g=Ks(e.g),this.b=Ks(e.b),this}copyLinearToSRGB(e){return this.r=Po(e.r),this.g=Po(e.g),this.b=Po(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ln){return Ft.fromWorkingColorSpace(ti.copy(this),e),Math.round(Lt(ti.r*255,0,255))*65536+Math.round(Lt(ti.g*255,0,255))*256+Math.round(Lt(ti.b*255,0,255))}getHexString(e=ln){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ft.workingColorSpace){Ft.fromWorkingColorSpace(ti.copy(this),t);let n=ti.r,s=ti.g,r=ti.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Ft.workingColorSpace){return Ft.fromWorkingColorSpace(ti.copy(this),t),e.r=ti.r,e.g=ti.g,e.b=ti.b,e}getStyle(e=ln){Ft.fromWorkingColorSpace(ti.copy(this),e);let t=ti.r,n=ti.g,s=ti.b;return e!==ln?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(xr),this.setHSL(xr.h+e,xr.s+t,xr.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(xr),e.getHSL(El);let n=za(xr.h,El.h,t),s=za(xr.s,El.s,t),r=za(xr.l,El.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ti=new $e;$e.NAMES=Xm;var vx=0,ci=class extends js{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:vx++}),this.uuid=Xi(),this.name="",this.type="Material",this.blending=Dr,this.side=hs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Zl,this.blendDst=Lo,this.blendEquation=yr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $e(0,0,0),this.blendAlpha=0,this.depthFunc=Nr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Vf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Lr,this.stencilZFail=Lr,this.stencilZPass=Lr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Dr&&(n.blending=this.blending),this.side!==hs&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Zl&&(n.blendSrc=this.blendSrc),this.blendDst!==Lo&&(n.blendDst=this.blendDst),this.blendEquation!==yr&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Nr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Vf&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Lr&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Lr&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Lr&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},qn=class extends ci{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zi,this.combine=Ah,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ys=yx();function yx(){let i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let c=0;c<256;++c){let l=c-127;l<-27?(n[c]=0,n[c|256]=32768,s[c]=24,s[c|256]=24):l<-14?(n[c]=1024>>-l-14,n[c|256]=1024>>-l-14|32768,s[c]=-l-1,s[c|256]=-l-1):l<=15?(n[c]=l+15<<10,n[c|256]=l+15<<10|32768,s[c]=13,s[c|256]=13):l<128?(n[c]=31744,n[c|256]=64512,s[c]=24,s[c|256]=24):(n[c]=31744,n[c|256]=64512,s[c]=13,s[c|256]=13)}let r=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,h=0;for(;(l&8388608)===0;)l<<=1,h-=8388608;l&=-8388609,h+=947912704,r[c]=l|h}for(let c=1024;c<2048;++c)r[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)o[c]=c<<23;o[31]=1199570944,o[32]=2147483648;for(let c=33;c<63;++c)o[c]=2147483648+(c-32<<23);o[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(a[c]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:o,offsetTable:a}}function bx(i){Math.abs(i)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),i=Lt(i,-65504,65504),Ys.floatView[0]=i;let e=Ys.uint32View[0],t=e>>23&511;return Ys.baseTable[t]+((e&8388607)>>Ys.shiftTable[t])}function Mx(i){let e=i>>10;return Ys.uint32View[0]=Ys.mantissaTable[Ys.offsetTable[e]+(i&1023)]+Ys.exponentTable[e],Ys.floatView[0]}var br=class{static toHalfFloat(e){return bx(e)}static fromHalfFloat(e){return Mx(e)}},Pn=new G,Rl=new qe,Sx=0,Tt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Sx++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Kl,this.updateRanges=[],this.gpuType=Yn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Rl.fromBufferAttribute(this,t),Rl.applyMatrix3(e),this.setXY(t,Rl.x,Rl.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Pn.fromBufferAttribute(this,t),Pn.applyMatrix3(e),this.setXYZ(t,Pn.x,Pn.y,Pn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Pn.fromBufferAttribute(this,t),Pn.applyMatrix4(e),this.setXYZ(t,Pn.x,Pn.y,Pn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Pn.fromBufferAttribute(this,t),Pn.applyNormalMatrix(e),this.setXYZ(t,Pn.x,Pn.y,Pn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Pn.fromBufferAttribute(this,t),Pn.transformDirection(e),this.setXYZ(t,Pn.x,Pn.y,Pn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ls(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=sn(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ls(t,this.array)),t}setX(e,t){return this.normalized&&(t=sn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ls(t,this.array)),t}setY(e,t){return this.normalized&&(t=sn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ls(t,this.array)),t}setZ(e,t){return this.normalized&&(t=sn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ls(t,this.array)),t}setW(e,t){return this.normalized&&(t=sn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=sn(t,this.array),n=sn(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=sn(t,this.array),n=sn(n,this.array),s=sn(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=sn(t,this.array),n=sn(n,this.array),s=sn(s,this.array),r=sn(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Kl&&(e.usage=this.usage),e}};var Ya=class extends Tt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Za=class extends Tt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Mt=class extends Tt{constructor(e,t,n){super(new Float32Array(e),t,n)}},wx=0,Hi=new st,Af=new on,Eo=new G,Pi=new Rn,Da=new Rn,Xn=new G,Bt=class i extends js{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:wx++}),this.uuid=Xi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(pd(e)?Za:Ya)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new At().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Hi.makeRotationFromQuaternion(e),this.applyMatrix4(Hi),this}rotateX(e){return Hi.makeRotationX(e),this.applyMatrix4(Hi),this}rotateY(e){return Hi.makeRotationY(e),this.applyMatrix4(Hi),this}rotateZ(e){return Hi.makeRotationZ(e),this.applyMatrix4(Hi),this}translate(e,t,n){return Hi.makeTranslation(e,t,n),this.applyMatrix4(Hi),this}scale(e,t,n){return Hi.makeScale(e,t,n),this.applyMatrix4(Hi),this}lookAt(e){return Af.lookAt(e),Af.updateMatrix(),this.applyMatrix4(Af.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Eo).negate(),this.translate(Eo.x,Eo.y,Eo.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Mt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Rn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Pi.setFromBufferAttribute(r),this.morphTargetsRelative?(Xn.addVectors(this.boundingBox.min,Pi.min),this.boundingBox.expandByPoint(Xn),Xn.addVectors(this.boundingBox.max,Pi.max),this.boundingBox.expandByPoint(Xn)):(this.boundingBox.expandByPoint(Pi.min),this.boundingBox.expandByPoint(Pi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Dn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(e){let n=this.boundingSphere.center;if(Pi.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Da.setFromBufferAttribute(a),this.morphTargetsRelative?(Xn.addVectors(Pi.min,Da.min),Pi.expandByPoint(Xn),Xn.addVectors(Pi.max,Da.max),Pi.expandByPoint(Xn)):(Pi.expandByPoint(Da.min),Pi.expandByPoint(Da.max))}Pi.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)Xn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Xn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Xn.fromBufferAttribute(a,l),c&&(Eo.fromBufferAttribute(e,l),Xn.add(Eo)),s=Math.max(s,n.distanceToSquared(Xn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Tt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let C=0;C<n.count;C++)a[C]=new G,c[C]=new G;let l=new G,h=new G,u=new G,f=new qe,m=new qe,g=new qe,x=new G,d=new G;function p(C,w,b){l.fromBufferAttribute(n,C),h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,b),f.fromBufferAttribute(r,C),m.fromBufferAttribute(r,w),g.fromBufferAttribute(r,b),h.sub(l),u.sub(l),m.sub(f),g.sub(f);let P=1/(m.x*g.y-g.x*m.y);isFinite(P)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(u,-m.y).multiplyScalar(P),d.copy(u).multiplyScalar(m.x).addScaledVector(h,-g.x).multiplyScalar(P),a[C].add(x),a[w].add(x),a[b].add(x),c[C].add(d),c[w].add(d),c[b].add(d))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let C=0,w=_.length;C<w;++C){let b=_[C],P=b.start,F=b.count;for(let L=P,O=P+F;L<O;L+=3)p(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let y=new G,v=new G,S=new G,M=new G;function R(C){S.fromBufferAttribute(s,C),M.copy(S);let w=a[C];y.copy(w),y.sub(S.multiplyScalar(S.dot(w))).normalize(),v.crossVectors(M,w);let P=v.dot(c[C])<0?-1:1;o.setXYZW(C,y.x,y.y,y.z,P)}for(let C=0,w=_.length;C<w;++C){let b=_[C],P=b.start,F=b.count;for(let L=P,O=P+F;L<O;L+=3)R(e.getX(L+0)),R(e.getX(L+1)),R(e.getX(L+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Tt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);let s=new G,r=new G,o=new G,a=new G,c=new G,l=new G,h=new G,u=new G;if(e)for(let f=0,m=e.count;f<m;f+=3){let g=e.getX(f+0),x=e.getX(f+1),d=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,d),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,d),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(d,l.x,l.y,l.z)}else for(let f=0,m=t.count;f<m;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Xn.fromBufferAttribute(e,t),Xn.normalize(),e.setXYZ(t,Xn.x,Xn.y,Xn.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h),m=0,g=0;for(let x=0,d=c.length;x<d;x++){a.isInterleavedBufferAttribute?m=c[x]*a.data.stride+a.offset:m=c[x]*h;for(let p=0;p<h;p++)f[g++]=l[m++]}return new Tt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){let f=l[h],m=e(f,n);c.push(m)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let m=l[u];h.push(m.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let f=0,m=u.length;f<m;f++)h.push(u[f].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},C0=new st,Ir=new Or,Cl=new Dn,I0=new G,Il=new G,Pl=new G,Ll=new G,Ef=new G,Dl=new G,P0=new G,Nl=new G,en=class extends on{constructor(e=new Bt,t=new qn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Dl.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],u=r[c];h!==0&&(Ef.fromBufferAttribute(u,e),o?Dl.addScaledVector(Ef,h):Dl.addScaledVector(Ef.sub(t),h))}t.add(Dl)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Cl.copy(n.boundingSphere),Cl.applyMatrix4(r),Ir.copy(e.ray).recast(e.near),!(Cl.containsPoint(Ir.origin)===!1&&(Ir.intersectSphere(Cl,I0)===null||Ir.origin.distanceToSquared(I0)>(e.far-e.near)**2))&&(C0.copy(r).invert(),Ir.copy(e.ray).applyMatrix4(C0),!(n.boundingBox!==null&&Ir.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ir)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,m=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let d=f[g],p=o[d.materialIndex],_=Math.max(d.start,m.start),y=Math.min(a.count,Math.min(d.start+d.count,m.start+m.count));for(let v=_,S=y;v<S;v+=3){let M=a.getX(v),R=a.getX(v+1),C=a.getX(v+2);s=Ul(this,p,e,n,l,h,u,M,R,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=d.materialIndex,t.push(s))}}else{let g=Math.max(0,m.start),x=Math.min(a.count,m.start+m.count);for(let d=g,p=x;d<p;d+=3){let _=a.getX(d),y=a.getX(d+1),v=a.getX(d+2);s=Ul(this,o,e,n,l,h,u,_,y,v),s&&(s.faceIndex=Math.floor(d/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let d=f[g],p=o[d.materialIndex],_=Math.max(d.start,m.start),y=Math.min(c.count,Math.min(d.start+d.count,m.start+m.count));for(let v=_,S=y;v<S;v+=3){let M=v,R=v+1,C=v+2;s=Ul(this,p,e,n,l,h,u,M,R,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=d.materialIndex,t.push(s))}}else{let g=Math.max(0,m.start),x=Math.min(c.count,m.start+m.count);for(let d=g,p=x;d<p;d+=3){let _=d,y=d+1,v=d+2;s=Ul(this,o,e,n,l,h,u,_,y,v),s&&(s.faceIndex=Math.floor(d/3),t.push(s))}}}};function Tx(i,e,t,n,s,r,o,a){let c;if(e.side===Kn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===hs,a),c===null)return null;Nl.copy(a),Nl.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Nl);return l<t.near||l>t.far?null:{distance:l,point:Nl.clone(),object:i}}function Ul(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,Il),i.getVertexPosition(c,Pl),i.getVertexPosition(l,Ll);let h=Tx(i,e,t,n,Il,Pl,Ll,P0);if(h){let u=new G;vr.getBarycoord(P0,Il,Pl,Ll,u),s&&(h.uv=vr.getInterpolatedAttribute(s,a,c,l,u,new qe)),r&&(h.uv1=vr.getInterpolatedAttribute(r,a,c,l,u,new qe)),o&&(h.normal=vr.getInterpolatedAttribute(o,a,c,l,u,new G),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new G,materialIndex:0};vr.getNormal(Il,Pl,Ll,f.normal),h.face=f,h.barycoord=u}return h}var Ms=class i extends Bt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],u=[],f=0,m=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Mt(l,3)),this.setAttribute("normal",new Mt(h,3)),this.setAttribute("uv",new Mt(u,2));function g(x,d,p,_,y,v,S,M,R,C,w){let b=v/R,P=S/C,F=v/2,L=S/2,O=M/2,Y=R+1,k=C+1,ne=0,Z=0,ge=new G;for(let J=0;J<k;J++){let fe=J*P-L;for(let we=0;we<Y;we++){let Be=we*b-F;ge[x]=Be*_,ge[d]=fe*y,ge[p]=O,l.push(ge.x,ge.y,ge.z),ge[x]=0,ge[d]=0,ge[p]=M>0?1:-1,h.push(ge.x,ge.y,ge.z),u.push(we/R),u.push(1-J/C),ne+=1}}for(let J=0;J<C;J++)for(let fe=0;fe<R;fe++){let we=f+fe+Y*J,Be=f+fe+Y*(J+1),ce=f+(fe+1)+Y*(J+1),Me=f+(fe+1)+Y*J;c.push(we,Be,Me),c.push(Be,ce,Me),Z+=6}a.addGroup(m,Z,w),m+=Z,f+=ne}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function jr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function ni(i){let e={};for(let t=0;t<i.length;t++){let n=jr(i[t]);for(let s in n)e[s]=n[s]}return e}function Ax(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function md(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ft.workingColorSpace}var qm={clone:jr,merge:ni},Ex=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Rx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,_i=class extends ci{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ex,this.fragmentShader=Rx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=jr(e.uniforms),this.uniformsGroups=Ax(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Ka=class extends on{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new st,this.projectionMatrix=new st,this.projectionMatrixInverse=new st,this.coordinateSystem=bs}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},_r=new G,L0=new qe,D0=new qe,Ln=class extends Ka{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Br*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ka*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Br*2*Math.atan(Math.tan(ka*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){_r.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(_r.x,_r.y).multiplyScalar(-e/_r.z),_r.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(_r.x,_r.y).multiplyScalar(-e/_r.z)}getViewSize(e,t){return this.getViewBounds(e,L0,D0),t.subVectors(D0,L0)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ka*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ro=-90,Co=1,Ql=class extends on{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ln(Ro,Co,e,t);s.layers=this.layers,this.add(s);let r=new Ln(Ro,Co,e,t);r.layers=this.layers,this.add(r);let o=new Ln(Ro,Co,e,t);o.layers=this.layers,this.add(o);let a=new Ln(Ro,Co,e,t);a.layers=this.layers,this.add(a);let c=new Ln(Ro,Co,e,t);c.layers=this.layers,this.add(c);let l=new Ln(Ro,Co,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===bs)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Wa)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,f,m),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},ja=class extends kn{constructor(e=[],t=Yr,n,s,r,o,a,c,l,h){super(e,t,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},eh=class extends xi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ja(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:gn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ms(5,5,5),r=new _i({name:"CubemapFromEquirect",uniforms:jr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Kn,blending:ir});r.uniforms.tEquirect.value=t;let o=new en(s,r),a=t.minFilter;return t.minFilter===Ki&&(t.minFilter=gn),new Ql(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},En=class extends on{constructor(){super(),this.isGroup=!0,this.type="Group"}},Cx={type:"move"},Bo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new En,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new En,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new En,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let x of e.hand.values()){let d=t.getJointPose(x,n),p=this._getHandJoint(l,x);d!==null&&(p.matrix.fromArray(d.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=d.radius),p.visible=d!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),m=.02,g=.005;l.inputState.pinching&&f>m+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=m-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Cx)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new En;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},$a=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new $e(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var kr=class extends on{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Zi,this.environmentIntensity=1,this.environmentRotation=new Zi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Oo=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Kl,this.updateRanges=[],this.version=0,this.uuid=Xi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Xi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Xi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},ai=new G,ko=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)ai.fromBufferAttribute(this,t),ai.applyMatrix4(e),this.setXYZ(t,ai.x,ai.y,ai.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ai.fromBufferAttribute(this,t),ai.applyNormalMatrix(e),this.setXYZ(t,ai.x,ai.y,ai.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ai.fromBufferAttribute(this,t),ai.transformDirection(e),this.setXYZ(t,ai.x,ai.y,ai.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=ls(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=sn(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=sn(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=sn(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=sn(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=sn(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=ls(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=ls(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=ls(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=ls(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=sn(t,this.array),n=sn(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=sn(t,this.array),n=sn(n,this.array),s=sn(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=sn(t,this.array),n=sn(n,this.array),s=sn(s,this.array),r=sn(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Tt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var N0=new G,U0=new Gt,F0=new Gt,Ix=new G,B0=new st,Fl=new G,Rf=new Dn,O0=new st,Cf=new Or,Ja=class extends en{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Bf,this.bindMatrix=new st,this.bindMatrixInverse=new st,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Rn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Fl),this.boundingBox.expandByPoint(Fl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Dn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Fl),this.boundingSphere.expandByPoint(Fl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Rf.copy(this.boundingSphere),Rf.applyMatrix4(s),e.ray.intersectsSphere(Rf)!==!1&&(O0.copy(s).invert(),Cf.copy(e.ray).applyMatrix4(O0),!(this.boundingBox!==null&&Cf.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Cf)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Gt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Bf?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Im?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;U0.fromBufferAttribute(s.attributes.skinIndex,e),F0.fromBufferAttribute(s.attributes.skinWeight,e),N0.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let o=F0.getComponent(r);if(o!==0){let a=U0.getComponent(r);B0.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(Ix.copy(N0).applyMatrix4(B0),o)}}return t.applyMatrix4(this.bindMatrixInverse)}},zo=class extends on{constructor(){super(),this.isBone=!0,this.type="Bone"}},Vo=class extends kn{constructor(e=null,t=1,n=1,s,r,o,a,c,l=yn,h=yn,u,f){super(null,o,a,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},k0=new st,Px=new st,Qa=class i{constructor(e=[],t=[]){this.uuid=Xi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new st)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new st;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:Px;k0.multiplyMatrices(a,t[r]),k0.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Vo(t,e,e,Ni,Yn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new zo),this.bones.push(o),this.boneInverses.push(new st().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},Ss=class extends Tt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Io=new st,z0=new st,Bl=[],V0=new Rn,Lx=new st,Na=new en,Ua=new Dn,ws=class extends en{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ss(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Lx)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Rn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Io),V0.copy(e.boundingBox).applyMatrix4(Io),this.boundingBox.union(V0)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Dn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Io),Ua.copy(e.boundingSphere).applyMatrix4(Io),this.boundingSphere.union(Ua)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Na.geometry=this.geometry,Na.material=this.material,Na.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ua.copy(this.boundingSphere),Ua.applyMatrix4(n),e.ray.intersectsSphere(Ua)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Io),z0.multiplyMatrices(n,Io),Na.matrixWorld=z0,Na.raycast(e,Bl);for(let o=0,a=Bl.length;o<a;o++){let c=Bl[o];c.instanceId=r,c.object=this,t.push(c)}Bl.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ss(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Vo(new Float32Array(s*this.count),s,this.count,Lh,Yn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},If=new G,Dx=new G,Nx=new At,ys=class{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=If.subVectors(n,t).cross(Dx.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(If),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Nx.getNormalMatrix(e),s=this.coplanarPoint(If).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Pr=new Dn,Ol=new G,Ts=class{constructor(e=new ys,t=new ys,n=new ys,s=new ys,r=new ys,o=new ys){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=bs){let n=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],u=s[6],f=s[7],m=s[8],g=s[9],x=s[10],d=s[11],p=s[12],_=s[13],y=s[14],v=s[15];if(n[0].setComponents(c-r,f-l,d-m,v-p).normalize(),n[1].setComponents(c+r,f+l,d+m,v+p).normalize(),n[2].setComponents(c+o,f+h,d+g,v+_).normalize(),n[3].setComponents(c-o,f-h,d-g,v-_).normalize(),n[4].setComponents(c-a,f-u,d-x,v-y).normalize(),t===bs)n[5].setComponents(c+a,f+u,d+x,v+y).normalize();else if(t===Wa)n[5].setComponents(a,u,x,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Pr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Pr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Pr)}intersectsSprite(e){return Pr.center.set(0,0,0),Pr.radius=.7071067811865476,Pr.applyMatrix4(e.matrixWorld),this.intersectsSphere(Pr)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Ol.x=s.normal.x>0?e.max.x:e.min.x,Ol.y=s.normal.y>0?e.max.y:e.min.y,Ol.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ol)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Go=class extends ci{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new $e(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},th=new G,nh=new G,G0=new st,Fa=new Or,kl=new Dn,Pf=new G,H0=new G,zr=class extends on{constructor(e=new Bt,t=new Go){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)th.fromBufferAttribute(t,s-1),nh.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=th.distanceTo(nh);e.setAttribute("lineDistance",new Mt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),kl.copy(n.boundingSphere),kl.applyMatrix4(s),kl.radius+=r,e.ray.intersectsSphere(kl)===!1)return;G0.copy(s).invert(),Fa.copy(e.ray).applyMatrix4(G0);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let m=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let x=m,d=g-1;x<d;x+=l){let p=h.getX(x),_=h.getX(x+1),y=zl(this,e,Fa,c,p,_,x);y&&t.push(y)}if(this.isLineLoop){let x=h.getX(g-1),d=h.getX(m),p=zl(this,e,Fa,c,x,d,g-1);p&&t.push(p)}}else{let m=Math.max(0,o.start),g=Math.min(f.count,o.start+o.count);for(let x=m,d=g-1;x<d;x+=l){let p=zl(this,e,Fa,c,x,x+1,x);p&&t.push(p)}if(this.isLineLoop){let x=zl(this,e,Fa,c,g-1,m,g-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function zl(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(th.fromBufferAttribute(a,s),nh.fromBufferAttribute(a,r),t.distanceSqToSegment(th,nh,Pf,H0)>n)return;Pf.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Pf);if(!(l<e.near||l>e.far))return{distance:l,point:H0.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var W0=new G,X0=new G,ec=class extends zr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)W0.fromBufferAttribute(t,s),X0.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+W0.distanceTo(X0);e.setAttribute("lineDistance",new Mt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},tc=class extends zr{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Ho=class extends ci{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new $e(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},q0=new st,Gf=new Or,Vl=new Dn,Gl=new G,nc=class extends on{constructor(e=new Bt,t=new Ho){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Vl.copy(n.boundingSphere),Vl.applyMatrix4(s),Vl.radius+=r,e.ray.intersectsSphere(Vl)===!1)return;q0.copy(s).invert(),Gf.copy(e.ray).applyMatrix4(q0);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){let f=Math.max(0,o.start),m=Math.min(l.count,o.start+o.count);for(let g=f,x=m;g<x;g++){let d=l.getX(g);Gl.fromBufferAttribute(u,d),Y0(Gl,d,c,s,e,t,this)}}else{let f=Math.max(0,o.start),m=Math.min(u.count,o.start+o.count);for(let g=f,x=m;g<x;g++)Gl.fromBufferAttribute(u,g),Y0(Gl,g,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Y0(i,e,t,n,s,r,o){let a=Gf.distanceSqToPoint(i);if(a<t){let c=new G;Gf.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var $s=class extends kn{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},Vr=class extends kn{constructor(e,t,n=Ps,s,r,o,a=yn,c=yn,l,h=No){if(h!==No&&h!==Qo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super(null,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Fo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Li=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let h=n[s],f=n[s+1]-h,m=(o-h)/f;return(s+m)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new qe:new G);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new G,s=[],r=[],o=[],a=new G,c=new st;for(let m=0;m<=e;m++){let g=m/e;s[m]=this.getTangentAt(g,new G)}r[0]=new G,o[0]=new G;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let m=1;m<=e;m++){if(r[m]=r[m-1].clone(),o[m]=o[m-1].clone(),a.crossVectors(s[m-1],s[m]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(Lt(s[m-1].dot(s[m]),-1,1));r[m].applyMatrix4(c.makeRotationAxis(a,g))}o[m].crossVectors(s[m],r[m])}if(t===!0){let m=Math.acos(Lt(r[0].dot(r[e]),-1,1));m/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(m=-m);for(let g=1;g<=e;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],m*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Wo=class extends Li{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new qe){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=c-this.aX,m=l-this.aY;c=f*h-m*u+this.aX,l=f*u+m*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},ih=class extends Wo{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function gd(){let i=0,e=0,t=0,n=0;function s(r,o,a,c){i=r,e=a,t=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,u){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,m=(a-o)/h-(c-o)/(h+u)+(c-a)/u;f*=h,m*=h,s(o,a,f,m)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var Hl=new G,Lf=new gd,Df=new gd,Nf=new gd,sh=class extends Li{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new G){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Hl.subVectors(s[0],s[1]).add(s[0]),l=Hl);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Hl.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Hl),this.curveType==="centripetal"||this.curveType==="chordal"){let m=this.curveType==="chordal"?.5:.25,g=Math.pow(l.distanceToSquared(u),m),x=Math.pow(u.distanceToSquared(f),m),d=Math.pow(f.distanceToSquared(h),m);x<1e-4&&(x=1),g<1e-4&&(g=x),d<1e-4&&(d=x),Lf.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,g,x,d),Df.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,g,x,d),Nf.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,g,x,d)}else this.curveType==="catmullrom"&&(Lf.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),Df.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),Nf.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(Lf.calc(c),Df.calc(c),Nf.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new G().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Z0(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,c=i*a;return(2*t-2*n+r+o)*c+(-3*t+3*n-2*r-o)*a+r*i+t}function Ux(i,e){let t=1-i;return t*t*e}function Fx(i,e){return 2*(1-i)*i*e}function Bx(i,e){return i*i*e}function Va(i,e,t,n){return Ux(i,e)+Fx(i,t)+Bx(i,n)}function Ox(i,e){let t=1-i;return t*t*t*e}function kx(i,e){let t=1-i;return 3*t*t*i*e}function zx(i,e){return 3*(1-i)*i*i*e}function Vx(i,e){return i*i*i*e}function Ga(i,e,t,n,s){return Ox(i,e)+kx(i,t)+zx(i,n)+Vx(i,s)}var ic=class extends Li{constructor(e=new qe,t=new qe,n=new qe,s=new qe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new qe){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ga(e,s.x,r.x,o.x,a.x),Ga(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},rh=class extends Li{constructor(e=new G,t=new G,n=new G,s=new G){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new G){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ga(e,s.x,r.x,o.x,a.x),Ga(e,s.y,r.y,o.y,a.y),Ga(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},sc=class extends Li{constructor(e=new qe,t=new qe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new qe){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new qe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},oh=class extends Li{constructor(e=new G,t=new G){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new G){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new G){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},rc=class extends Li{constructor(e=new qe,t=new qe,n=new qe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new qe){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Va(e,s.x,r.x,o.x),Va(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ah=class extends Li{constructor(e=new G,t=new G,n=new G){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new G){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Va(e,s.x,r.x,o.x),Va(e,s.y,r.y,o.y),Va(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},oc=class extends Li{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new qe){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(Z0(a,c.x,l.x,h.x,u.x),Z0(a,c.y,l.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new qe().fromArray(s))}return this}},K0=Object.freeze({__proto__:null,ArcCurve:ih,CatmullRomCurve3:sh,CubicBezierCurve:ic,CubicBezierCurve3:rh,EllipseCurve:Wo,LineCurve:sc,LineCurve3:oh,QuadraticBezierCurve:rc,QuadraticBezierCurve3:ah,SplineCurve:oc}),ch=class extends Li{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new K0[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new K0[s.type]().fromJSON(s))}return this}},ac=class extends ch{constructor(e){super(),this.type="Path",this.currentPoint=new qe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new sc(this.currentPoint.clone(),new qe(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new rc(this.currentPoint.clone(),new qe(e,t),new qe(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,o){let a=new ic(this.currentPoint.clone(),new qe(e,t),new qe(n,s),new qe(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new oc(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,n,s,r,o),this}absarc(e,t,n,s,r,o){return this.absellipse(e,t,n,n,s,r,o),this}ellipse(e,t,n,s,r,o,a,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,s,r,o,a,c),this}absellipse(e,t,n,s,r,o,a,c){let l=new Wo(e,t,n,s,r,o,a,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}};var Gr=class i extends Bt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],m=[],g=0,x=[],d=n/2,p=0;_(),o===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Mt(u,3)),this.setAttribute("normal",new Mt(f,3)),this.setAttribute("uv",new Mt(m,2));function _(){let v=new G,S=new G,M=0,R=(t-e)/n;for(let C=0;C<=r;C++){let w=[],b=C/r,P=b*(t-e)+e;for(let F=0;F<=s;F++){let L=F/s,O=L*c+a,Y=Math.sin(O),k=Math.cos(O);S.x=P*Y,S.y=-b*n+d,S.z=P*k,u.push(S.x,S.y,S.z),v.set(Y,R,k).normalize(),f.push(v.x,v.y,v.z),m.push(L,1-b),w.push(g++)}x.push(w)}for(let C=0;C<s;C++)for(let w=0;w<r;w++){let b=x[w][C],P=x[w+1][C],F=x[w+1][C+1],L=x[w][C+1];(e>0||w!==0)&&(h.push(b,P,L),M+=3),(t>0||w!==r-1)&&(h.push(P,F,L),M+=3)}l.addGroup(p,M,0),p+=M}function y(v){let S=g,M=new qe,R=new G,C=0,w=v===!0?e:t,b=v===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,d*b,0),f.push(0,b,0),m.push(.5,.5),g++;let P=g;for(let F=0;F<=s;F++){let O=F/s*c+a,Y=Math.cos(O),k=Math.sin(O);R.x=w*k,R.y=d*b,R.z=w*Y,u.push(R.x,R.y,R.z),f.push(0,b,0),M.x=Y*.5+.5,M.y=k*.5*b+.5,m.push(M.x,M.y),g++}for(let F=0;F<s;F++){let L=S+F,O=P+F;v===!0?h.push(O,O+1,L):h.push(O+1,O,L),C+=3}l.addGroup(p,C,v===!0?1:2),p+=C}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var cc=class i extends Bt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new Mt(r,3)),this.setAttribute("normal",new Mt(r.slice(),3)),this.setAttribute("uv",new Mt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(_){let y=new G,v=new G,S=new G;for(let M=0;M<t.length;M+=3)m(t[M+0],y),m(t[M+1],v),m(t[M+2],S),c(y,v,S,_)}function c(_,y,v,S){let M=S+1,R=[];for(let C=0;C<=M;C++){R[C]=[];let w=_.clone().lerp(v,C/M),b=y.clone().lerp(v,C/M),P=M-C;for(let F=0;F<=P;F++)F===0&&C===M?R[C][F]=w:R[C][F]=w.clone().lerp(b,F/P)}for(let C=0;C<M;C++)for(let w=0;w<2*(M-C)-1;w++){let b=Math.floor(w/2);w%2===0?(f(R[C][b+1]),f(R[C+1][b]),f(R[C][b])):(f(R[C][b+1]),f(R[C+1][b+1]),f(R[C+1][b]))}}function l(_){let y=new G;for(let v=0;v<r.length;v+=3)y.x=r[v+0],y.y=r[v+1],y.z=r[v+2],y.normalize().multiplyScalar(_),r[v+0]=y.x,r[v+1]=y.y,r[v+2]=y.z}function h(){let _=new G;for(let y=0;y<r.length;y+=3){_.x=r[y+0],_.y=r[y+1],_.z=r[y+2];let v=d(_)/2/Math.PI+.5,S=p(_)/Math.PI+.5;o.push(v,1-S)}g(),u()}function u(){for(let _=0;_<o.length;_+=6){let y=o[_+0],v=o[_+2],S=o[_+4],M=Math.max(y,v,S),R=Math.min(y,v,S);M>.9&&R<.1&&(y<.2&&(o[_+0]+=1),v<.2&&(o[_+2]+=1),S<.2&&(o[_+4]+=1))}}function f(_){r.push(_.x,_.y,_.z)}function m(_,y){let v=_*3;y.x=e[v+0],y.y=e[v+1],y.z=e[v+2]}function g(){let _=new G,y=new G,v=new G,S=new G,M=new qe,R=new qe,C=new qe;for(let w=0,b=0;w<r.length;w+=9,b+=6){_.set(r[w+0],r[w+1],r[w+2]),y.set(r[w+3],r[w+4],r[w+5]),v.set(r[w+6],r[w+7],r[w+8]),M.set(o[b+0],o[b+1]),R.set(o[b+2],o[b+3]),C.set(o[b+4],o[b+5]),S.copy(_).add(y).add(v).divideScalar(3);let P=d(S);x(M,b+0,_,P),x(R,b+2,y,P),x(C,b+4,v,P)}}function x(_,y,v,S){S<0&&_.x===1&&(o[y]=_.x-1),v.x===0&&v.z===0&&(o[y]=S/2/Math.PI+.5)}function d(_){return Math.atan2(_.z,-_.x)}function p(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}},lc=class i extends cc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Xo=class extends ac{constructor(e){super(e),this.uuid=Xi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new ac().fromJSON(s))}return this}};function Gx(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=Ym(i,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=Yx(i,e,r,t)),i.length>80*t){a=1/0,c=1/0;let h=-1/0,u=-1/0;for(let f=t;f<s;f+=t){let m=i[f],g=i[f+1];m<a&&(a=m),g<c&&(c=g),m>h&&(h=m),g>u&&(u=g)}l=Math.max(h-a,u-c),l=l!==0?32767/l:0}return hc(r,o,t,a,c,l,0),o}function Ym(i,e,t,n,s){let r;if(s===s_(i,e,t,n)>0)for(let o=e;o<t;o+=n)r=j0(o/n|0,i[o],i[o+1],r);else for(let o=t-n;o>=e;o-=n)r=j0(o/n|0,i[o],i[o+1],r);return r&&qo(r,r.next)&&(fc(r),r=r.next),r}function Hr(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(qo(t,t.next)||bn(t.prev,t,t.next)===0)){if(fc(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function hc(i,e,t,n,s,r,o){if(!i)return;!o&&r&&Jx(i,n,s,r);let a=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(r?Wx(i,n,s,r):Hx(i)){e.push(c.i,i.i,l.i),fc(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=Xx(Hr(i),e),hc(i,e,t,n,s,r,2)):o===2&&qx(i,e,t,n,s,r):hc(Hr(i),e,t,n,s,r,1);break}}}function Hx(i){let e=i.prev,t=i,n=i.next;if(bn(e,t,n)>=0)return!1;let s=e.x,r=t.x,o=n.x,a=e.y,c=t.y,l=n.y,h=Math.min(s,r,o),u=Math.min(a,c,l),f=Math.max(s,r,o),m=Math.max(a,c,l),g=n.next;for(;g!==e;){if(g.x>=h&&g.x<=f&&g.y>=u&&g.y<=m&&Oa(s,a,r,c,o,l,g.x,g.y)&&bn(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Wx(i,e,t,n){let s=i.prev,r=i,o=i.next;if(bn(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,h=s.y,u=r.y,f=o.y,m=Math.min(a,c,l),g=Math.min(h,u,f),x=Math.max(a,c,l),d=Math.max(h,u,f),p=Hf(m,g,e,t,n),_=Hf(x,d,e,t,n),y=i.prevZ,v=i.nextZ;for(;y&&y.z>=p&&v&&v.z<=_;){if(y.x>=m&&y.x<=x&&y.y>=g&&y.y<=d&&y!==s&&y!==o&&Oa(a,h,c,u,l,f,y.x,y.y)&&bn(y.prev,y,y.next)>=0||(y=y.prevZ,v.x>=m&&v.x<=x&&v.y>=g&&v.y<=d&&v!==s&&v!==o&&Oa(a,h,c,u,l,f,v.x,v.y)&&bn(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;y&&y.z>=p;){if(y.x>=m&&y.x<=x&&y.y>=g&&y.y<=d&&y!==s&&y!==o&&Oa(a,h,c,u,l,f,y.x,y.y)&&bn(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;v&&v.z<=_;){if(v.x>=m&&v.x<=x&&v.y>=g&&v.y<=d&&v!==s&&v!==o&&Oa(a,h,c,u,l,f,v.x,v.y)&&bn(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function Xx(i,e){let t=i;do{let n=t.prev,s=t.next.next;!qo(n,s)&&Km(n,t,t.next,s)&&uc(n,s)&&uc(s,n)&&(e.push(n.i,t.i,s.i),fc(t),fc(t.next),t=i=s),t=t.next}while(t!==i);return Hr(t)}function qx(i,e,t,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&t_(o,a)){let c=jm(o,a);o=Hr(o,o.next),c=Hr(c,c.next),hc(o,e,t,n,s,r,0),hc(c,e,t,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function Yx(i,e,t,n){let s=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,c=r<o-1?e[r+1]*n:i.length,l=Ym(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(e_(l))}s.sort(Zx);for(let r=0;r<s.length;r++)t=Kx(s[r],t);return t}function Zx(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function Kx(i,e){let t=jx(i,e);if(!t)return e;let n=jm(t,i);return Hr(n,n.next),Hr(t,t.next)}function jx(i,e){let t=e,n=i.x,s=i.y,r=-1/0,o;if(qo(i,t))return t;do{if(qo(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,c=o.x,l=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=c&&n!==t.x&&Zm(s<l?n:r,s,c,l,s<l?r:n,s,t.x,t.y)){let u=Math.abs(s-t.y)/(n-t.x);uc(t,i)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&$x(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function $x(i,e){return bn(i.prev,i,e.prev)<0&&bn(e.next,i,i.next)<0}function Jx(i,e,t,n){let s=i;do s.z===0&&(s.z=Hf(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Qx(s)}function Qx(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let l=0;l<t&&(a++,o=o.nextZ,!!o);l++);let c=t;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,t*=2}while(e>1);return i}function Hf(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function e_(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Zm(i,e,t,n,s,r,o,a){return(s-o)*(e-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(n-a)}function Oa(i,e,t,n,s,r,o,a){return!(i===o&&e===a)&&Zm(i,e,t,n,s,r,o,a)}function t_(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!n_(i,e)&&(uc(i,e)&&uc(e,i)&&i_(i,e)&&(bn(i.prev,i,e.prev)||bn(i,e.prev,e))||qo(i,e)&&bn(i.prev,i,i.next)>0&&bn(e.prev,e,e.next)>0)}function bn(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function qo(i,e){return i.x===e.x&&i.y===e.y}function Km(i,e,t,n){let s=Xl(bn(i,e,t)),r=Xl(bn(i,e,n)),o=Xl(bn(t,n,i)),a=Xl(bn(t,n,e));return!!(s!==r&&o!==a||s===0&&Wl(i,t,e)||r===0&&Wl(i,n,e)||o===0&&Wl(t,i,n)||a===0&&Wl(t,e,n))}function Wl(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Xl(i){return i>0?1:i<0?-1:0}function n_(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Km(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function uc(i,e){return bn(i.prev,i,i.next)<0?bn(i,e,i.next)>=0&&bn(i,i.prev,e)>=0:bn(i,e,i.prev)<0||bn(i,i.next,e)<0}function i_(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function jm(i,e){let t=Wf(i.i,i.x,i.y),n=Wf(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function j0(i,e,t,n){let s=Wf(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function fc(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Wf(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function s_(i,e,t,n){let s=0;for(let r=e,o=t-n;r<t;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var Xf=class{static triangulate(e,t,n=2){return Gx(e,t,n)}},qi=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];$0(e),J0(n,e);let o=e.length;t.forEach($0);for(let c=0;c<t.length;c++)s.push(o),o+=t[c].length,J0(n,t[c]);let a=Xf.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function $0(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function J0(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var dc=class i extends cc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var us=class i extends Bt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=e/a,f=t/c,m=[],g=[],x=[],d=[];for(let p=0;p<h;p++){let _=p*f-o;for(let y=0;y<l;y++){let v=y*u-r;g.push(v,-_,0),x.push(0,0,1),d.push(y/a),d.push(1-p/c)}}for(let p=0;p<c;p++)for(let _=0;_<a;_++){let y=_+l*p,v=_+l*(p+1),S=_+1+l*(p+1),M=_+1+l*p;m.push(y,v,M),m.push(v,S,M)}this.setIndex(m),this.setAttribute("position",new Mt(g,3)),this.setAttribute("normal",new Mt(x,3)),this.setAttribute("uv",new Mt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var pc=class i extends Bt{constructor(e=new Xo([new qe(0,.5),new qe(-.5,-.5),new qe(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],s=[],r=[],o=[],a=0,c=0;if(Array.isArray(e)===!1)l(e);else for(let h=0;h<e.length;h++)l(e[h]),this.addGroup(a,c,h),a+=c,c=0;this.setIndex(n),this.setAttribute("position",new Mt(s,3)),this.setAttribute("normal",new Mt(r,3)),this.setAttribute("uv",new Mt(o,2));function l(h){let u=s.length/3,f=h.extractPoints(t),m=f.shape,g=f.holes;qi.isClockWise(m)===!1&&(m=m.reverse());for(let d=0,p=g.length;d<p;d++){let _=g[d];qi.isClockWise(_)===!0&&(g[d]=_.reverse())}let x=qi.triangulateShape(m,g);for(let d=0,p=g.length;d<p;d++){let _=g[d];m=m.concat(_)}for(let d=0,p=m.length;d<p;d++){let _=m[d];s.push(_.x,_.y,0),r.push(0,0,1),o.push(_.x,_.y)}for(let d=0,p=x.length;d<p;d++){let _=x[d],y=_[0]+u,v=_[1]+u,S=_[2]+u;n.push(y,v,S),c+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return r_(t,e)}static fromJSON(e,t){let n=[];for(let s=0,r=e.shapes.length;s<r;s++){let o=t[e.shapes[s]];n.push(o)}return new i(n,e.curveSegments)}};function r_(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){let s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}var Mr=class i extends Bt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],u=new G,f=new G,m=[],g=[],x=[],d=[];for(let p=0;p<=n;p++){let _=[],y=p/n,v=0;p===0&&o===0?v=.5/t:p===n&&c===Math.PI&&(v=-.5/t);for(let S=0;S<=t;S++){let M=S/t;u.x=-e*Math.cos(s+M*r)*Math.sin(o+y*a),u.y=e*Math.cos(o+y*a),u.z=e*Math.sin(s+M*r)*Math.sin(o+y*a),g.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),d.push(M+v,1-y),_.push(l++)}h.push(_)}for(let p=0;p<n;p++)for(let _=0;_<t;_++){let y=h[p][_+1],v=h[p][_],S=h[p+1][_],M=h[p+1][_+1];(p!==0||o>0)&&m.push(y,v,M),(p!==n-1||c<Math.PI)&&m.push(v,S,M)}this.setIndex(m),this.setAttribute("position",new Mt(g,3)),this.setAttribute("normal",new Mt(x,3)),this.setAttribute("uv",new Mt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var mc=class extends _i{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Mn=class extends ci{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new $e(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $e(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=lu,this.normalScale=new qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},vi=class extends Mn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new qe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Lt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new $e(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new $e(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new $e(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var gc=class extends ci{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $e(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=lu,this.normalScale=new qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zi,this.combine=Ah,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Yo=class extends ci{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Lm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},lh=class extends ci{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ql(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function o_(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function a_(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function Q0(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let c=0;c!==e;++c)s[o++]=i[a+c]}return s}function $m(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var Js=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},hh=class extends Js{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Of,endingEnd:Of}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case kf:r=e,a=2*t-n;break;case zf:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case kf:o=e,c=2*n-t;break;case zf:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,m=this._weightNext,g=(n-t)/(s-t),x=g*g,d=x*g,p=-f*d+2*f*x-f*g,_=(1+f)*d+(-1.5-2*f)*x+(-.5+f)*g+1,y=(-1-m)*d+(1.5+m)*x+.5*g,v=m*d-m*x;for(let S=0;S!==a;++S)r[S]=p*o[h+S]+_*o[l+S]+y*o[c+S]+v*o[u+S];return r}},uh=class extends Js{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(s-t),u=1-h;for(let f=0;f!==a;++f)r[f]=o[l+f]*u+o[c+f]*h;return r}},fh=class extends Js{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},yi=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ql(t,this.TimeBufferType),this.values=ql(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ql(e.times,Array),values:ql(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new fh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new uh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new hh(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ur:t=this.InterpolantFactoryMethodDiscrete;break;case Fr:t=this.InterpolantFactoryMethodLinear;break;case Yl:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ur;case this.InterpolantFactoryMethodLinear:return Fr;case this.InterpolantFactoryMethodSmooth:return Yl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&o_(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Yl,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(s)c=!0;else{let u=a*n,f=u-n,m=u+n;for(let g=0;g!==n;++g){let x=t[u+g];if(x!==t[f+g]||x!==t[m+g]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let u=a*n,f=o*n;for(let m=0;m!==n;++m)t[f+m]=t[u+m]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};yi.prototype.ValueTypeName="";yi.prototype.TimeBufferType=Float32Array;yi.prototype.ValueBufferType=Float32Array;yi.prototype.DefaultInterpolation=Fr;var Qs=class extends yi{constructor(e,t,n){super(e,t,n)}};Qs.prototype.ValueTypeName="bool";Qs.prototype.ValueBufferType=Array;Qs.prototype.DefaultInterpolation=Ur;Qs.prototype.InterpolantFactoryMethodLinear=void 0;Qs.prototype.InterpolantFactoryMethodSmooth=void 0;var xc=class extends yi{constructor(e,t,n,s){super(e,t,n,s)}};xc.prototype.ValueTypeName="color";var As=class extends yi{constructor(e,t,n,s){super(e,t,n,s)}};As.prototype.ValueTypeName="number";var dh=class extends Js{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),l=e*a;for(let h=l+a;l!==h;l+=4)Yi.slerpFlat(r,0,o,l-a,o,l,c);return r}},Es=class extends yi{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new dh(this.times,this.values,this.getValueSize(),e)}};Es.prototype.ValueTypeName="quaternion";Es.prototype.InterpolantFactoryMethodSmooth=void 0;var er=class extends yi{constructor(e,t,n){super(e,t,n)}};er.prototype.ValueTypeName="string";er.prototype.ValueBufferType=Array;er.prototype.DefaultInterpolation=Ur;er.prototype.InterpolantFactoryMethodLinear=void 0;er.prototype.InterpolantFactoryMethodSmooth=void 0;var Rs=class extends yi{constructor(e,t,n,s){super(e,t,n,s)}};Rs.prototype.ValueTypeName="vector";var _c=class{constructor(e="",t=-1,n=[],s=Pm){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Xi(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(l_(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,o=n.length;r!==o;++r)t.push(yi.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let c=[],l=[];c.push((a+r-1)%r,a,(a+1)%r),l.push(0,1,0);let h=a_(c);c=Q0(c,1,h),l=Q0(l,1,h),!s&&c[0]===0&&(c.push(r),l.push(l[0])),o.push(new As(".morphTargetInfluences["+t[a].name+"]",c,l).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,c=e.length;a<c;a++){let l=e[a],h=l.name.match(r);if(h&&h.length>1){let u=h[1],f=s[u];f||(s[u]=f=[]),f.push(l)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,f,m,g,x){if(m.length!==0){let d=[],p=[];$m(m,d,p,g),d.length!==0&&x.push(new u(f,d,p))}},s=[],r=e.name||"default",o=e.fps||30,a=e.blendMode,c=e.length||-1,l=e.hierarchy||[];for(let u=0;u<l.length;u++){let f=l[u].keys;if(!(!f||f.length===0))if(f[0].morphTargets){let m={},g;for(g=0;g<f.length;g++)if(f[g].morphTargets)for(let x=0;x<f[g].morphTargets.length;x++)m[f[g].morphTargets[x]]=-1;for(let x in m){let d=[],p=[];for(let _=0;_!==f[g].morphTargets.length;++_){let y=f[g];d.push(y.time),p.push(y.morphTarget===x?1:0)}s.push(new As(".morphTargetInfluence["+x+"]",d,p))}c=m.length*o}else{let m=".bones["+t[u].name+"]";n(Rs,m+".position",f,"pos",s),n(Es,m+".quaternion",f,"rot",s),n(Rs,m+".scale",f,"scl",s)}}return s.length===0?null:new this(r,c,s,a)}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function c_(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return As;case"vector":case"vector2":case"vector3":case"vector4":return Rs;case"color":return xc;case"quaternion":return Es;case"bool":case"boolean":return Qs;case"string":return er}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function l_(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=c_(i.type);if(i.times===void 0){let t=[],n=[];$m(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var Zs={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},ph=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let m=l[u],g=l[u+1];if(m.global&&(m.lastIndex=0),m.test(h))return g}return null}}},Jm=new ph,fs=class{constructor(e){this.manager=e!==void 0?e:Jm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};fs.DEFAULT_MATERIAL_NAME="__DEFAULT";var qs={},qf=class extends Error{constructor(e,t){super(e),this.response=t}},Wr=class extends fs{constructor(e){super(e),this.mimeType="",this.responseType=""}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Zs.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(qs[e]!==void 0){qs[e].push({onLoad:t,onProgress:n,onError:s});return}qs[e]=[],qs[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=qs[e],u=l.body.getReader(),f=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),m=f?parseInt(f):0,g=m!==0,x=0,d=new ReadableStream({start(p){_();function _(){u.read().then(({done:y,value:v})=>{if(y)p.close();else{x+=v.byteLength;let S=new ProgressEvent("progress",{lengthComputable:g,loaded:x,total:m});for(let M=0,R=h.length;M<R;M++){let C=h[M];C.onProgress&&C.onProgress(S)}p.enqueue(v),_()}},y=>{p.error(y)})}}});return new Response(d)}else throw new qf(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return l.json();default:if(a==="")return l.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),f=u&&u[1]?u[1].toLowerCase():void 0,m=new TextDecoder(f);return l.arrayBuffer().then(g=>m.decode(g))}}}).then(l=>{Zs.add(e,l);let h=qs[e];delete qs[e];for(let u=0,f=h.length;u<f;u++){let m=h[u];m.onLoad&&m.onLoad(l)}}).catch(l=>{let h=qs[e];if(h===void 0)throw this.manager.itemError(e),l;delete qs[e];for(let u=0,f=h.length;u<f;u++){let m=h[u];m.onError&&m.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var mh=class extends fs{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Zs.get(e);if(o!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o;let a=Uo("img");function c(){h(),Zs.add(e,this),t&&t(this),r.manager.itemEnd(e)}function l(u){h(),s&&s(u),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(e),a.src=e,a}};var vc=class extends fs{constructor(e){super(e)}load(e,t,n,s){let r=this,o=new Vo,a=new Wr(this.manager);return a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setPath(this.path),a.setWithCredentials(r.withCredentials),a.load(e,function(c){let l;try{l=r.parse(c)}catch(h){if(s!==void 0)s(h);else{console.error(h);return}}l.image!==void 0?o.image=l.image:l.data!==void 0&&(o.image.width=l.width,o.image.height=l.height,o.image.data=l.data),o.wrapS=l.wrapS!==void 0?l.wrapS:Wi,o.wrapT=l.wrapT!==void 0?l.wrapT:Wi,o.magFilter=l.magFilter!==void 0?l.magFilter:gn,o.minFilter=l.minFilter!==void 0?l.minFilter:gn,o.anisotropy=l.anisotropy!==void 0?l.anisotropy:1,l.colorSpace!==void 0&&(o.colorSpace=l.colorSpace),l.flipY!==void 0&&(o.flipY=l.flipY),l.format!==void 0&&(o.format=l.format),l.type!==void 0&&(o.type=l.type),l.mipmaps!==void 0&&(o.mipmaps=l.mipmaps,o.minFilter=Ki),l.mipmapCount===1&&(o.minFilter=gn),l.generateMipmaps!==void 0&&(o.generateMipmaps=l.generateMipmaps),o.needsUpdate=!0,t&&t(o,l)},n,s),o}},ds=class extends fs{constructor(e){super(e)}load(e,t,n,s){let r=new kn,o=new mh(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Xr=class extends on{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new $e(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},yc=class extends Xr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(on.DEFAULT_UP),this.updateMatrix(),this.groundColor=new $e(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Uf=new st,em=new G,tm=new G,bc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new qe(512,512),this.map=null,this.mapPass=null,this.matrix=new st,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ts,this._frameExtents=new qe(1,1),this._viewportCount=1,this._viewports=[new Gt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;em.setFromMatrixPosition(e.matrixWorld),t.position.copy(em),tm.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(tm),t.updateMatrixWorld(),Uf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Uf),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Uf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Yf=class extends bc{constructor(){super(new Ln(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=Br*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Mc=class extends Xr{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(on.DEFAULT_UP),this.updateMatrix(),this.target=new on,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Yf}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},nm=new st,Ba=new G,Ff=new G,Zf=class extends bc{constructor(){super(new Ln(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new qe(4,2),this._viewportCount=6,this._viewports=[new Gt(2,1,1,1),new Gt(0,1,1,1),new Gt(3,1,1,1),new Gt(1,1,1,1),new Gt(3,0,1,1),new Gt(1,0,1,1)],this._cubeDirections=[new G(1,0,0),new G(-1,0,0),new G(0,0,1),new G(0,0,-1),new G(0,1,0),new G(0,-1,0)],this._cubeUps=[new G(0,1,0),new G(0,1,0),new G(0,1,0),new G(0,1,0),new G(0,0,1),new G(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Ba.setFromMatrixPosition(e.matrixWorld),n.position.copy(Ba),Ff.copy(n.position),Ff.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Ff),n.updateMatrixWorld(),s.makeTranslation(-Ba.x,-Ba.y,-Ba.z),nm.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(nm)}},Sc=class extends Xr{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Zf}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},tr=class extends Ka{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Kf=class extends bc{constructor(){super(new tr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},qr=class extends Xr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(on.DEFAULT_UP),this.updateMatrix(),this.target=new on,this.shadow=new Kf}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var nr=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var wc=class extends fs{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Zs.get(e);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(l=>{t&&t(l),r.manager.itemEnd(e)}).catch(l=>{s&&s(l)});return}return setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o}let a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader;let c=fetch(e,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(l){return Zs.add(e,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){s&&s(l),Zs.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});Zs.add(e,c),r.manager.itemStart(e)}};var gh=class extends Ln{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}};var xd="\\[\\]\\.:\\/",h_=new RegExp("["+xd+"]","g"),_d="[^"+xd+"]",u_="[^"+xd.replace("\\.","")+"]",f_=/((?:WC+[\/:])*)/.source.replace("WC",_d),d_=/(WCOD+)?/.source.replace("WCOD",u_),p_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",_d),m_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",_d),g_=new RegExp("^"+f_+d_+p_+m_+"$"),x_=["material","materials","bones","map"],jf=class{constructor(e,t,n){let s=n||hn.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},hn=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(h_,"")}static parseTrackName(e){let t=g_.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);x_.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};hn.Composite=jf;hn.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};hn.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};hn.prototype.GetterByBindingType=[hn.prototype._getValue_direct,hn.prototype._getValue_array,hn.prototype._getValue_arrayElement,hn.prototype._getValue_toArray];hn.prototype.SetterByBindingTypeAndVersioning=[[hn.prototype._setValue_direct,hn.prototype._setValue_direct_setNeedsUpdate,hn.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[hn.prototype._setValue_array,hn.prototype._setValue_array_setNeedsUpdate,hn.prototype._setValue_array_setMatrixWorldNeedsUpdate],[hn.prototype._setValue_arrayElement,hn.prototype._setValue_arrayElement_setNeedsUpdate,hn.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[hn.prototype._setValue_fromArray,hn.prototype._setValue_fromArray_setNeedsUpdate,hn.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var CS=new Float32Array(1);function vd(i,e,t,n){let s=__(n);switch(t){case od:return i*e;case ad:return i*e;case cd:return i*e*2;case Lh:return i*e/s.components*s.byteLength;case Dh:return i*e/s.components*s.byteLength;case Ec:return i*e*2/s.components*s.byteLength;case Nh:return i*e*2/s.components*s.byteLength;case Ac:return i*e*3/s.components*s.byteLength;case Ni:return i*e*4/s.components*s.byteLength;case Uh:return i*e*4/s.components*s.byteLength;case Rc:case Cc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ic:case Pc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Bh:case kh:return Math.max(i,16)*Math.max(e,8)/4;case Fh:case Oh:return Math.max(i,8)*Math.max(e,8)/2;case zh:case Vh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Gh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Hh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Wh:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Xh:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case qh:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Yh:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Zh:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Kh:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case jh:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case $h:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Jh:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Qh:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case eu:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case tu:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case nu:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Lc:case iu:case su:return Math.ceil(i/4)*Math.ceil(e/4)*16;case ld:case ru:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ou:case au:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function __(i){switch(i){case Is:case id:return{byteLength:1,components:1};case $o:case sd:case Di:return{byteLength:2,components:1};case Ih:case Ph:return{byteLength:2,components:4};case Ps:case Ch:case Yn:return{byteLength:4,components:1};case rd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"175"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="175");function Mg(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function y_(i){let e=new WeakMap;function t(a,c){let l=a.array,h=a.usage,u=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,h),a.onUploadCallback();let m;if(l instanceof Float32Array)m=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)m=i.SHORT;else if(l instanceof Uint32Array)m=i.UNSIGNED_INT;else if(l instanceof Int32Array)m=i.INT;else if(l instanceof Int8Array)m=i.BYTE;else if(l instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:m,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((m,g)=>m.start-g.start);let f=0;for(let m=1;m<u.length;m++){let g=u[f],x=u[m];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++f,u[f]=x)}u.length=f+1;for(let m=0,g=u.length;m<g;m++){let x=u[m];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var b_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,M_=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,S_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,w_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,T_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,A_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,E_=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,R_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,C_=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,I_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,P_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,L_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,D_=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,N_=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,U_=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,F_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,B_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,O_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,k_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,z_=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,V_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,G_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,H_=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,W_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,X_=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,q_=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Y_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Z_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,K_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,j_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$_="gl_FragColor = linearToOutputTexel( gl_FragColor );",J_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Q_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,ev=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,tv=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,nv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,iv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,sv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,rv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ov=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,av=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,cv=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,hv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,uv=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,fv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,dv=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,pv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,mv=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,gv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,xv=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,_v=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,vv=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,yv=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,bv=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Mv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Sv=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,wv=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Tv=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Av=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ev=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Rv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Cv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Iv=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Pv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Lv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Dv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Nv=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Uv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fv=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Bv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ov=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,kv=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,zv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Hv=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Wv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Xv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,qv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Yv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Zv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Kv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,jv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,$v=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Jv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Qv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ey=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ty=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ny=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,iy=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,sy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ry=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,oy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ay=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,cy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ly=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,hy=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,uy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,fy=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,dy=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,py=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,my=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,gy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,xy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_y=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,vy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,yy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,by=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,My=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Sy=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ty=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ay=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ey=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Ry=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Cy=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Iy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Py=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ly=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Dy=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ny=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Uy=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fy=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,By=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Oy=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ky=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zy=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Vy=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Gy=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hy=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wy=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Xy=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qy=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yy=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zy=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Ky=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jy=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$y=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Jy=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Qy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,xt={alphahash_fragment:b_,alphahash_pars_fragment:M_,alphamap_fragment:S_,alphamap_pars_fragment:w_,alphatest_fragment:T_,alphatest_pars_fragment:A_,aomap_fragment:E_,aomap_pars_fragment:R_,batching_pars_vertex:C_,batching_vertex:I_,begin_vertex:P_,beginnormal_vertex:L_,bsdfs:D_,iridescence_fragment:N_,bumpmap_pars_fragment:U_,clipping_planes_fragment:F_,clipping_planes_pars_fragment:B_,clipping_planes_pars_vertex:O_,clipping_planes_vertex:k_,color_fragment:z_,color_pars_fragment:V_,color_pars_vertex:G_,color_vertex:H_,common:W_,cube_uv_reflection_fragment:X_,defaultnormal_vertex:q_,displacementmap_pars_vertex:Y_,displacementmap_vertex:Z_,emissivemap_fragment:K_,emissivemap_pars_fragment:j_,colorspace_fragment:$_,colorspace_pars_fragment:J_,envmap_fragment:Q_,envmap_common_pars_fragment:ev,envmap_pars_fragment:tv,envmap_pars_vertex:nv,envmap_physical_pars_fragment:dv,envmap_vertex:iv,fog_vertex:sv,fog_pars_vertex:rv,fog_fragment:ov,fog_pars_fragment:av,gradientmap_pars_fragment:cv,lightmap_pars_fragment:lv,lights_lambert_fragment:hv,lights_lambert_pars_fragment:uv,lights_pars_begin:fv,lights_toon_fragment:pv,lights_toon_pars_fragment:mv,lights_phong_fragment:gv,lights_phong_pars_fragment:xv,lights_physical_fragment:_v,lights_physical_pars_fragment:vv,lights_fragment_begin:yv,lights_fragment_maps:bv,lights_fragment_end:Mv,logdepthbuf_fragment:Sv,logdepthbuf_pars_fragment:wv,logdepthbuf_pars_vertex:Tv,logdepthbuf_vertex:Av,map_fragment:Ev,map_pars_fragment:Rv,map_particle_fragment:Cv,map_particle_pars_fragment:Iv,metalnessmap_fragment:Pv,metalnessmap_pars_fragment:Lv,morphinstance_vertex:Dv,morphcolor_vertex:Nv,morphnormal_vertex:Uv,morphtarget_pars_vertex:Fv,morphtarget_vertex:Bv,normal_fragment_begin:Ov,normal_fragment_maps:kv,normal_pars_fragment:zv,normal_pars_vertex:Vv,normal_vertex:Gv,normalmap_pars_fragment:Hv,clearcoat_normal_fragment_begin:Wv,clearcoat_normal_fragment_maps:Xv,clearcoat_pars_fragment:qv,iridescence_pars_fragment:Yv,opaque_fragment:Zv,packing:Kv,premultiplied_alpha_fragment:jv,project_vertex:$v,dithering_fragment:Jv,dithering_pars_fragment:Qv,roughnessmap_fragment:ey,roughnessmap_pars_fragment:ty,shadowmap_pars_fragment:ny,shadowmap_pars_vertex:iy,shadowmap_vertex:sy,shadowmask_pars_fragment:ry,skinbase_vertex:oy,skinning_pars_vertex:ay,skinning_vertex:cy,skinnormal_vertex:ly,specularmap_fragment:hy,specularmap_pars_fragment:uy,tonemapping_fragment:fy,tonemapping_pars_fragment:dy,transmission_fragment:py,transmission_pars_fragment:my,uv_pars_fragment:gy,uv_pars_vertex:xy,uv_vertex:_y,worldpos_vertex:vy,background_vert:yy,background_frag:by,backgroundCube_vert:My,backgroundCube_frag:Sy,cube_vert:wy,cube_frag:Ty,depth_vert:Ay,depth_frag:Ey,distanceRGBA_vert:Ry,distanceRGBA_frag:Cy,equirect_vert:Iy,equirect_frag:Py,linedashed_vert:Ly,linedashed_frag:Dy,meshbasic_vert:Ny,meshbasic_frag:Uy,meshlambert_vert:Fy,meshlambert_frag:By,meshmatcap_vert:Oy,meshmatcap_frag:ky,meshnormal_vert:zy,meshnormal_frag:Vy,meshphong_vert:Gy,meshphong_frag:Hy,meshphysical_vert:Wy,meshphysical_frag:Xy,meshtoon_vert:qy,meshtoon_frag:Yy,points_vert:Zy,points_frag:Ky,shadow_vert:jy,shadow_frag:$y,sprite_vert:Jy,sprite_frag:Qy},Ke={common:{diffuse:{value:new $e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new At},alphaMap:{value:null},alphaMapTransform:{value:new At},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new At}},envmap:{envMap:{value:null},envMapRotation:{value:new At},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new At}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new At}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new At},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new At},normalScale:{value:new qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new At},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new At}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new At}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new At}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $e(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new $e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new At},alphaTest:{value:0},uvTransform:{value:new At}},sprite:{diffuse:{value:new $e(16777215)},opacity:{value:1},center:{value:new qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new At},alphaMap:{value:null},alphaMapTransform:{value:new At},alphaTest:{value:0}}},Ls={basic:{uniforms:ni([Ke.common,Ke.specularmap,Ke.envmap,Ke.aomap,Ke.lightmap,Ke.fog]),vertexShader:xt.meshbasic_vert,fragmentShader:xt.meshbasic_frag},lambert:{uniforms:ni([Ke.common,Ke.specularmap,Ke.envmap,Ke.aomap,Ke.lightmap,Ke.emissivemap,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,Ke.fog,Ke.lights,{emissive:{value:new $e(0)}}]),vertexShader:xt.meshlambert_vert,fragmentShader:xt.meshlambert_frag},phong:{uniforms:ni([Ke.common,Ke.specularmap,Ke.envmap,Ke.aomap,Ke.lightmap,Ke.emissivemap,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,Ke.fog,Ke.lights,{emissive:{value:new $e(0)},specular:{value:new $e(1118481)},shininess:{value:30}}]),vertexShader:xt.meshphong_vert,fragmentShader:xt.meshphong_frag},standard:{uniforms:ni([Ke.common,Ke.envmap,Ke.aomap,Ke.lightmap,Ke.emissivemap,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,Ke.roughnessmap,Ke.metalnessmap,Ke.fog,Ke.lights,{emissive:{value:new $e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:xt.meshphysical_vert,fragmentShader:xt.meshphysical_frag},toon:{uniforms:ni([Ke.common,Ke.aomap,Ke.lightmap,Ke.emissivemap,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,Ke.gradientmap,Ke.fog,Ke.lights,{emissive:{value:new $e(0)}}]),vertexShader:xt.meshtoon_vert,fragmentShader:xt.meshtoon_frag},matcap:{uniforms:ni([Ke.common,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,Ke.fog,{matcap:{value:null}}]),vertexShader:xt.meshmatcap_vert,fragmentShader:xt.meshmatcap_frag},points:{uniforms:ni([Ke.points,Ke.fog]),vertexShader:xt.points_vert,fragmentShader:xt.points_frag},dashed:{uniforms:ni([Ke.common,Ke.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:xt.linedashed_vert,fragmentShader:xt.linedashed_frag},depth:{uniforms:ni([Ke.common,Ke.displacementmap]),vertexShader:xt.depth_vert,fragmentShader:xt.depth_frag},normal:{uniforms:ni([Ke.common,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,{opacity:{value:1}}]),vertexShader:xt.meshnormal_vert,fragmentShader:xt.meshnormal_frag},sprite:{uniforms:ni([Ke.sprite,Ke.fog]),vertexShader:xt.sprite_vert,fragmentShader:xt.sprite_frag},background:{uniforms:{uvTransform:{value:new At},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:xt.background_vert,fragmentShader:xt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new At}},vertexShader:xt.backgroundCube_vert,fragmentShader:xt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:xt.cube_vert,fragmentShader:xt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:xt.equirect_vert,fragmentShader:xt.equirect_frag},distanceRGBA:{uniforms:ni([Ke.common,Ke.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:xt.distanceRGBA_vert,fragmentShader:xt.distanceRGBA_frag},shadow:{uniforms:ni([Ke.lights,Ke.fog,{color:{value:new $e(0)},opacity:{value:1}}]),vertexShader:xt.shadow_vert,fragmentShader:xt.shadow_frag}};Ls.physical={uniforms:ni([Ls.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new At},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new At},clearcoatNormalScale:{value:new qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new At},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new At},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new At},sheen:{value:0},sheenColor:{value:new $e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new At},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new At},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new At},transmissionSamplerSize:{value:new qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new At},attenuationDistance:{value:0},attenuationColor:{value:new $e(0)},specularColor:{value:new $e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new At},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new At},anisotropyVector:{value:new qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new At}}]),vertexShader:xt.meshphysical_vert,fragmentShader:xt.meshphysical_frag};var hu={r:0,b:0,g:0},$r=new Zi,e2=new st;function t2(i,e,t,n,s,r,o){let a=new $e(0),c=r===!0?0:1,l,h,u=null,f=0,m=null;function g(y){let v=y.isScene===!0?y.background:null;return v&&v.isTexture&&(v=(y.backgroundBlurriness>0?t:e).get(v)),v}function x(y){let v=!1,S=g(y);S===null?p(a,c):S&&S.isColor&&(p(S,1),v=!0);let M=i.xr.getEnvironmentBlendMode();M==="additive"?n.buffers.color.setClear(0,0,0,1,o):M==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function d(y,v){let S=g(v);S&&(S.isCubeTexture||S.mapping===Tc)?(h===void 0&&(h=new en(new Ms(1,1,1),new _i({name:"BackgroundCubeMaterial",uniforms:jr(Ls.backgroundCube.uniforms),vertexShader:Ls.backgroundCube.vertexShader,fragmentShader:Ls.backgroundCube.fragmentShader,side:Kn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(M,R,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),$r.copy(v.backgroundRotation),$r.x*=-1,$r.y*=-1,$r.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&($r.y*=-1,$r.z*=-1),h.material.uniforms.envMap.value=S,h.material.uniforms.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(e2.makeRotationFromEuler($r)),h.material.toneMapped=Ft.getTransfer(S.colorSpace)!==rn,(u!==S||f!==S.version||m!==i.toneMapping)&&(h.material.needsUpdate=!0,u=S,f=S.version,m=i.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new en(new us(2,2),new _i({name:"BackgroundMaterial",uniforms:jr(Ls.background.uniforms),vertexShader:Ls.background.vertexShader,fragmentShader:Ls.background.fragmentShader,side:hs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=Ft.getTransfer(S.colorSpace)!==rn,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(u!==S||f!==S.version||m!==i.toneMapping)&&(l.material.needsUpdate=!0,u=S,f=S.version,m=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function p(y,v){y.getRGB(hu,md(i)),n.buffers.color.setClear(hu.r,hu.g,hu.b,v,o)}function _(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,v=1){a.set(y),c=v,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(y){c=y,p(a,c)},render:x,addToRenderList:d,dispose:_}}function n2(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(b,P,F,L,O){let Y=!1,k=u(L,F,P);r!==k&&(r=k,l(r.object)),Y=m(b,L,F,O),Y&&g(b,L,F,O),O!==null&&e.update(O,i.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,v(b,P,F,L),O!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(O).buffer))}function c(){return i.createVertexArray()}function l(b){return i.bindVertexArray(b)}function h(b){return i.deleteVertexArray(b)}function u(b,P,F){let L=F.wireframe===!0,O=n[b.id];O===void 0&&(O={},n[b.id]=O);let Y=O[P.id];Y===void 0&&(Y={},O[P.id]=Y);let k=Y[L];return k===void 0&&(k=f(c()),Y[L]=k),k}function f(b){let P=[],F=[],L=[];for(let O=0;O<t;O++)P[O]=0,F[O]=0,L[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:F,attributeDivisors:L,object:b,attributes:{},index:null}}function m(b,P,F,L){let O=r.attributes,Y=P.attributes,k=0,ne=F.getAttributes();for(let Z in ne)if(ne[Z].location>=0){let J=O[Z],fe=Y[Z];if(fe===void 0&&(Z==="instanceMatrix"&&b.instanceMatrix&&(fe=b.instanceMatrix),Z==="instanceColor"&&b.instanceColor&&(fe=b.instanceColor)),J===void 0||J.attribute!==fe||fe&&J.data!==fe.data)return!0;k++}return r.attributesNum!==k||r.index!==L}function g(b,P,F,L){let O={},Y=P.attributes,k=0,ne=F.getAttributes();for(let Z in ne)if(ne[Z].location>=0){let J=Y[Z];J===void 0&&(Z==="instanceMatrix"&&b.instanceMatrix&&(J=b.instanceMatrix),Z==="instanceColor"&&b.instanceColor&&(J=b.instanceColor));let fe={};fe.attribute=J,J&&J.data&&(fe.data=J.data),O[Z]=fe,k++}r.attributes=O,r.attributesNum=k,r.index=L}function x(){let b=r.newAttributes;for(let P=0,F=b.length;P<F;P++)b[P]=0}function d(b){p(b,0)}function p(b,P){let F=r.newAttributes,L=r.enabledAttributes,O=r.attributeDivisors;F[b]=1,L[b]===0&&(i.enableVertexAttribArray(b),L[b]=1),O[b]!==P&&(i.vertexAttribDivisor(b,P),O[b]=P)}function _(){let b=r.newAttributes,P=r.enabledAttributes;for(let F=0,L=P.length;F<L;F++)P[F]!==b[F]&&(i.disableVertexAttribArray(F),P[F]=0)}function y(b,P,F,L,O,Y,k){k===!0?i.vertexAttribIPointer(b,P,F,O,Y):i.vertexAttribPointer(b,P,F,L,O,Y)}function v(b,P,F,L){x();let O=L.attributes,Y=F.getAttributes(),k=P.defaultAttributeValues;for(let ne in Y){let Z=Y[ne];if(Z.location>=0){let ge=O[ne];if(ge===void 0&&(ne==="instanceMatrix"&&b.instanceMatrix&&(ge=b.instanceMatrix),ne==="instanceColor"&&b.instanceColor&&(ge=b.instanceColor)),ge!==void 0){let J=ge.normalized,fe=ge.itemSize,we=e.get(ge);if(we===void 0)continue;let Be=we.buffer,ce=we.type,Me=we.bytesPerElement,Te=ce===i.INT||ce===i.UNSIGNED_INT||ge.gpuType===Ch;if(ge.isInterleavedBufferAttribute){let Ee=ge.data,ke=Ee.stride,je=ge.offset;if(Ee.isInstancedInterleavedBuffer){for(let We=0;We<Z.locationSize;We++)p(Z.location+We,Ee.meshPerAttribute);b.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Ee.meshPerAttribute*Ee.count)}else for(let We=0;We<Z.locationSize;We++)d(Z.location+We);i.bindBuffer(i.ARRAY_BUFFER,Be);for(let We=0;We<Z.locationSize;We++)y(Z.location+We,fe/Z.locationSize,ce,J,ke*Me,(je+fe/Z.locationSize*We)*Me,Te)}else{if(ge.isInstancedBufferAttribute){for(let Ee=0;Ee<Z.locationSize;Ee++)p(Z.location+Ee,ge.meshPerAttribute);b.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let Ee=0;Ee<Z.locationSize;Ee++)d(Z.location+Ee);i.bindBuffer(i.ARRAY_BUFFER,Be);for(let Ee=0;Ee<Z.locationSize;Ee++)y(Z.location+Ee,fe/Z.locationSize,ce,J,fe*Me,fe/Z.locationSize*Ee*Me,Te)}}else if(k!==void 0){let J=k[ne];if(J!==void 0)switch(J.length){case 2:i.vertexAttrib2fv(Z.location,J);break;case 3:i.vertexAttrib3fv(Z.location,J);break;case 4:i.vertexAttrib4fv(Z.location,J);break;default:i.vertexAttrib1fv(Z.location,J)}}}}_()}function S(){C();for(let b in n){let P=n[b];for(let F in P){let L=P[F];for(let O in L)h(L[O].object),delete L[O];delete P[F]}delete n[b]}}function M(b){if(n[b.id]===void 0)return;let P=n[b.id];for(let F in P){let L=P[F];for(let O in L)h(L[O].object),delete L[O];delete P[F]}delete n[b.id]}function R(b){for(let P in n){let F=n[P];if(F[b.id]===void 0)continue;let L=F[b.id];for(let O in L)h(L[O].object),delete L[O];delete F[b.id]}}function C(){w(),o=!0,r!==s&&(r=s,l(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:w,dispose:S,releaseStatesOfGeometry:M,releaseStatesOfProgram:R,initAttributes:x,enableAttribute:d,disableUnusedAttributes:_}}function i2(i,e,t){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function o(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function a(l,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let m=0;for(let g=0;g<u;g++)m+=h[g];t.update(m,n,1)}function c(l,h,u,f){if(u===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let g=0;g<l.length;g++)o(l[g],h[g],f[g]);else{m.multiDrawArraysInstancedWEBGL(n,l,0,h,0,f,0,u);let g=0;for(let x=0;x<u;x++)g+=h[x]*f[x];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function s2(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let R=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(R){return!(R!==Ni&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(R){let C=R===Di&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==Is&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Yn&&!C)}function c(R){if(R==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.logarithmicDepthBuffer===!0,f=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=g>0,M=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:m,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:d,maxAttributes:p,maxVertexUniforms:_,maxVaryings:y,maxFragmentUniforms:v,vertexTextures:S,maxSamples:M}}function r2(i){let e=this,t=null,n=0,s=!1,r=!1,o=new ys,a=new At,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let m=u.length!==0||f||n!==0||s;return s=f,n=u.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,m){let g=u.clippingPlanes,x=u.clipIntersection,d=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!d)r?h(null):l();else{let _=r?0:n,y=_*4,v=p.clippingState||null;c.value=v,v=h(g,f,y,m);for(let S=0;S!==y;++S)v[S]=t[S];p.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,m,g){let x=u!==null?u.length:0,d=null;if(x!==0){if(d=c.value,g!==!0||d===null){let p=m+x*4,_=f.matrixWorldInverse;a.getNormalMatrix(_),(d===null||d.length<p)&&(d=new Float32Array(p));for(let y=0,v=m;y!==x;++y,v+=4)o.copy(u[y]).applyMatrix4(_,a),o.normal.toArray(d,v),d[v+3]=o.constant}c.value=d,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,d}}function o2(i){let e=new WeakMap;function t(o,a){return a===Ko?o.mapping=Yr:a===Eh&&(o.mapping=Zr),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Ko||a===Eh)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new eh(c.height);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var na=4,Qm=[.125,.215,.35,.446,.526,.582],eo=20,yd=new tr,eg=new $e,bd=null,Md=0,Sd=0,wd=!1,Qr=(1+Math.sqrt(5))/2,ta=1/Qr,tg=[new G(-Qr,ta,0),new G(Qr,ta,0),new G(-ta,0,Qr),new G(ta,0,Qr),new G(0,Qr,-ta),new G(0,Qr,ta),new G(-1,1,-1),new G(1,1,-1),new G(-1,1,1),new G(1,1,1)],a2=new G,sa=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=a2}=r;bd=this._renderer.getRenderTarget(),Md=this._renderer.getActiveCubeFace(),Sd=this._renderer.getActiveMipmapLevel(),wd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,a),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=sg(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ig(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(bd,Md,Sd),this._renderer.xr.enabled=wd,e.scissorTest=!1,uu(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Yr||e.mapping===Zr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),bd=this._renderer.getRenderTarget(),Md=this._renderer.getActiveCubeFace(),Sd=this._renderer.getActiveMipmapLevel(),wd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:gn,minFilter:gn,generateMipmaps:!1,type:Di,format:Ni,colorSpace:On,depthBuffer:!1},s=ng(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ng(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=c2(r)),this._blurMaterial=l2(r,e,t)}return s}_compileMaterial(e){let t=new en(this._lodPlanes[0],e);this._renderer.compile(t,yd)}_sceneToCubeUV(e,t,n,s,r){let c=new Ln(90,1,t,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,m=u.toneMapping;u.getClearColor(eg),u.toneMapping=ps,u.autoClear=!1;let g=new qn({name:"PMREM.Background",side:Kn,depthWrite:!1,depthTest:!1}),x=new en(new Ms,g),d=!1,p=e.background;p?p.isColor&&(g.color.copy(p),e.background=null,d=!0):(g.color.copy(eg),d=!0);for(let _=0;_<6;_++){let y=_%3;y===0?(c.up.set(0,l[_],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[_],r.y,r.z)):y===1?(c.up.set(0,0,l[_]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[_],r.z)):(c.up.set(0,l[_],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[_]));let v=this._cubeSize;uu(s,y*v,_>2?v:0,v,v),u.setRenderTarget(s),d&&u.render(x,c),u.render(e,c)}x.geometry.dispose(),x.material.dispose(),u.toneMapping=m,u.autoClear=f,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Yr||e.mapping===Zr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=sg()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ig());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new en(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let c=this._cubeSize;uu(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,yd)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=tg[(s-r-1)%tg.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new en(this._lodPlanes[s],l),f=l.uniforms,m=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*eo-1),x=r/g,d=isFinite(r)?1+Math.floor(h*x):eo;d>eo&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${eo}`);let p=[],_=0;for(let R=0;R<eo;++R){let C=R/x,w=Math.exp(-C*C/2);p.push(w),R===0?_+=w:R<d&&(_+=2*w)}for(let R=0;R<p.length;R++)p[R]=p[R]/_;f.envMap.value=e.texture,f.samples.value=d,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:y}=this;f.dTheta.value=g,f.mipInt.value=y-n;let v=this._sizeLods[s],S=3*v*(s>y-na?s-y+na:0),M=4*(this._cubeSize-v);uu(t,S,M,3*v,2*v),c.setRenderTarget(t),c.render(u,yd)}};function c2(i){let e=[],t=[],n=[],s=i,r=i-na+1+Qm.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let c=1/a;o>i-na?c=Qm[o-i+na-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),h=-l,u=1+l,f=[h,h,u,h,u,u,h,h,u,u,h,u],m=6,g=6,x=3,d=2,p=1,_=new Float32Array(x*g*m),y=new Float32Array(d*g*m),v=new Float32Array(p*g*m);for(let M=0;M<m;M++){let R=M%3*2/3-1,C=M>2?0:-1,w=[R,C,0,R+2/3,C,0,R+2/3,C+1,0,R,C,0,R+2/3,C+1,0,R,C+1,0];_.set(w,x*g*M),y.set(f,d*g*M);let b=[M,M,M,M,M,M];v.set(b,p*g*M)}let S=new Bt;S.setAttribute("position",new Tt(_,x)),S.setAttribute("uv",new Tt(y,d)),S.setAttribute("faceIndex",new Tt(v,p)),e.push(S),s>na&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function ng(i,e,t){let n=new xi(i,e,t);return n.texture.mapping=Tc,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function uu(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function l2(i,e,t){let n=new Float32Array(eo),s=new G(0,1,0);return new _i({name:"SphericalGaussianBlur",defines:{n:eo,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Nd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ir,depthTest:!1,depthWrite:!1})}function ig(){return new _i({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Nd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ir,depthTest:!1,depthWrite:!1})}function sg(){return new _i({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Nd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ir,depthTest:!1,depthWrite:!1})}function Nd(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function h2(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===Ko||c===Eh,h=c===Yr||c===Zr;if(l||h){let u=e.get(a),f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return t===null&&(t=new sa(i)),u=l?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let m=a.image;return l&&m&&m.height>0||h&&m&&s(m)?(t===null&&(t=new sa(i)),u=l?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let c=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function u2(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Fc("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function f2(i,e,t,n){let s={},r=new WeakMap;function o(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",o),delete s[f.id];let m=r.get(f);m&&(e.remove(m),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function c(u){let f=u.attributes;for(let m in f)e.update(f[m],i.ARRAY_BUFFER)}function l(u){let f=[],m=u.index,g=u.attributes.position,x=0;if(m!==null){let _=m.array;x=m.version;for(let y=0,v=_.length;y<v;y+=3){let S=_[y+0],M=_[y+1],R=_[y+2];f.push(S,M,M,R,R,S)}}else if(g!==void 0){let _=g.array;x=g.version;for(let y=0,v=_.length/3-1;y<v;y+=3){let S=y+0,M=y+1,R=y+2;f.push(S,M,M,R,R,S)}}else return;let d=new(pd(f)?Za:Ya)(f,1);d.version=x;let p=r.get(u);p&&e.remove(p),r.set(u,d)}function h(u){let f=r.get(u);if(f){let m=u.index;m!==null&&f.version<m.version&&l(u)}else l(u);return r.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function d2(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,m){i.drawElements(n,m,r,f*o),t.update(m,n,1)}function l(f,m,g){g!==0&&(i.drawElementsInstanced(n,m,r,f*o,g),t.update(m,n,g))}function h(f,m,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,m,0,r,f,0,g);let d=0;for(let p=0;p<g;p++)d+=m[p];t.update(d,n,1)}function u(f,m,g,x){if(g===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<f.length;p++)l(f[p]/o,m[p],x[p]);else{d.multiDrawElementsInstancedWEBGL(n,m,0,r,f,0,x,0,g);let p=0;for(let _=0;_<g;_++)p+=m[_]*x[_];t.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function p2(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function m2(i,e,t){let n=new WeakMap,s=new Gt;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let w=function(){R.dispose(),n.delete(a),a.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let m=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,d=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],y=0;m===!0&&(y=1),g===!0&&(y=2),x===!0&&(y=3);let v=a.attributes.position.count*y,S=1;v>e.maxTextureSize&&(S=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let M=new Float32Array(v*S*4*u),R=new Xa(M,v,S,u);R.type=Yn,R.needsUpdate=!0;let C=y*4;for(let b=0;b<u;b++){let P=d[b],F=p[b],L=_[b],O=v*S*4*b;for(let Y=0;Y<P.count;Y++){let k=Y*C;m===!0&&(s.fromBufferAttribute(P,Y),M[O+k+0]=s.x,M[O+k+1]=s.y,M[O+k+2]=s.z,M[O+k+3]=0),g===!0&&(s.fromBufferAttribute(F,Y),M[O+k+4]=s.x,M[O+k+5]=s.y,M[O+k+6]=s.z,M[O+k+7]=0),x===!0&&(s.fromBufferAttribute(L,Y),M[O+k+8]=s.x,M[O+k+9]=s.y,M[O+k+10]=s.z,M[O+k+11]=L.itemSize===4?s.w:1)}}f={count:u,texture:R,size:new qe(v,S)},n.set(a,f),a.addEventListener("dispose",w)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let m=0;for(let x=0;x<l.length;x++)m+=l[x];let g=a.morphTargetsRelative?1:1-m;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function g2(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==l&&(e.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return u}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}var Sg=new kn,rg=new Vr(1,1),wg=new Xa,Tg=new Jl,Ag=new ja,og=[],ag=[],cg=new Float32Array(16),lg=new Float32Array(9),hg=new Float32Array(4);function ra(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=og[s];if(r===void 0&&(r=new Float32Array(s),og[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function zn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Vn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function pu(i,e){let t=ag[e];t===void 0&&(t=new Int32Array(e),ag[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function x2(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function _2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zn(t,e))return;i.uniform2fv(this.addr,e),Vn(t,e)}}function v2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(zn(t,e))return;i.uniform3fv(this.addr,e),Vn(t,e)}}function y2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zn(t,e))return;i.uniform4fv(this.addr,e),Vn(t,e)}}function b2(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Vn(t,e)}else{if(zn(t,n))return;hg.set(n),i.uniformMatrix2fv(this.addr,!1,hg),Vn(t,n)}}function M2(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Vn(t,e)}else{if(zn(t,n))return;lg.set(n),i.uniformMatrix3fv(this.addr,!1,lg),Vn(t,n)}}function S2(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Vn(t,e)}else{if(zn(t,n))return;cg.set(n),i.uniformMatrix4fv(this.addr,!1,cg),Vn(t,n)}}function w2(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function T2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zn(t,e))return;i.uniform2iv(this.addr,e),Vn(t,e)}}function A2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zn(t,e))return;i.uniform3iv(this.addr,e),Vn(t,e)}}function E2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zn(t,e))return;i.uniform4iv(this.addr,e),Vn(t,e)}}function R2(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function C2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zn(t,e))return;i.uniform2uiv(this.addr,e),Vn(t,e)}}function I2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zn(t,e))return;i.uniform3uiv(this.addr,e),Vn(t,e)}}function P2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zn(t,e))return;i.uniform4uiv(this.addr,e),Vn(t,e)}}function L2(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(rg.compareFunction=ud,r=rg):r=Sg,t.setTexture2D(e||r,s)}function D2(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Tg,s)}function N2(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Ag,s)}function U2(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||wg,s)}function F2(i){switch(i){case 5126:return x2;case 35664:return _2;case 35665:return v2;case 35666:return y2;case 35674:return b2;case 35675:return M2;case 35676:return S2;case 5124:case 35670:return w2;case 35667:case 35671:return T2;case 35668:case 35672:return A2;case 35669:case 35673:return E2;case 5125:return R2;case 36294:return C2;case 36295:return I2;case 36296:return P2;case 35678:case 36198:case 36298:case 36306:case 35682:return L2;case 35679:case 36299:case 36307:return D2;case 35680:case 36300:case 36308:case 36293:return N2;case 36289:case 36303:case 36311:case 36292:return U2}}function B2(i,e){i.uniform1fv(this.addr,e)}function O2(i,e){let t=ra(e,this.size,2);i.uniform2fv(this.addr,t)}function k2(i,e){let t=ra(e,this.size,3);i.uniform3fv(this.addr,t)}function z2(i,e){let t=ra(e,this.size,4);i.uniform4fv(this.addr,t)}function V2(i,e){let t=ra(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function G2(i,e){let t=ra(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function H2(i,e){let t=ra(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function W2(i,e){i.uniform1iv(this.addr,e)}function X2(i,e){i.uniform2iv(this.addr,e)}function q2(i,e){i.uniform3iv(this.addr,e)}function Y2(i,e){i.uniform4iv(this.addr,e)}function Z2(i,e){i.uniform1uiv(this.addr,e)}function K2(i,e){i.uniform2uiv(this.addr,e)}function j2(i,e){i.uniform3uiv(this.addr,e)}function $2(i,e){i.uniform4uiv(this.addr,e)}function J2(i,e,t){let n=this.cache,s=e.length,r=pu(t,s);zn(n,r)||(i.uniform1iv(this.addr,r),Vn(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Sg,r[o])}function Q2(i,e,t){let n=this.cache,s=e.length,r=pu(t,s);zn(n,r)||(i.uniform1iv(this.addr,r),Vn(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Tg,r[o])}function eb(i,e,t){let n=this.cache,s=e.length,r=pu(t,s);zn(n,r)||(i.uniform1iv(this.addr,r),Vn(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Ag,r[o])}function tb(i,e,t){let n=this.cache,s=e.length,r=pu(t,s);zn(n,r)||(i.uniform1iv(this.addr,r),Vn(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||wg,r[o])}function nb(i){switch(i){case 5126:return B2;case 35664:return O2;case 35665:return k2;case 35666:return z2;case 35674:return V2;case 35675:return G2;case 35676:return H2;case 5124:case 35670:return W2;case 35667:case 35671:return X2;case 35668:case 35672:return q2;case 35669:case 35673:return Y2;case 5125:return Z2;case 36294:return K2;case 36295:return j2;case 36296:return $2;case 35678:case 36198:case 36298:case 36306:case 35682:return J2;case 35679:case 36299:case 36307:return Q2;case 35680:case 36300:case 36308:case 36293:return eb;case 36289:case 36303:case 36311:case 36292:return tb}}var Ad=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=F2(t.type)}},Ed=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=nb(t.type)}},Rd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},Td=/(\w+)(\])?(\[|\.)?/g;function ug(i,e){i.seq.push(e),i.map[e.id]=e}function ib(i,e,t){let n=i.name,s=n.length;for(Td.lastIndex=0;;){let r=Td.exec(n),o=Td.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){ug(t,l===void 0?new Ad(a,i,e):new Ed(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new Rd(a),ug(t,u)),t=u}}}var ia=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);ib(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function fg(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var sb=37297,rb=0;function ob(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var dg=new At;function ab(i){Ft._getMatrix(dg,Ft.workingColorSpace,i);let e=`mat3( ${dg.elements.map(t=>t.toFixed(4))} )`;switch(Ft.getTransfer(i)){case Ha:return[e,"LinearTransferOETF"];case rn:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function pg(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+ob(i.getShaderSource(e),o)}else return s}function cb(i,e){let t=ab(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function lb(i,e){let t;switch(e){case Sm:t="Linear";break;case wm:t="Reinhard";break;case Tm:t="Cineon";break;case Am:t="ACESFilmic";break;case Rm:t="AgX";break;case Cm:t="Neutral";break;case Em:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var fu=new G;function hb(){Ft.getLuminanceCoefficients(fu);let i=fu.x.toFixed(4),e=fu.y.toFixed(4),t=fu.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ub(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Bc).join(`
`)}function fb(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function db(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Bc(i){return i!==""}function mg(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function gg(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var pb=/^[ \t]*#include +<([\w\d./]+)>/gm;function Cd(i){return i.replace(pb,gb)}var mb=new Map;function gb(i,e){let t=xt[e];if(t===void 0){let n=mb.get(e);if(n!==void 0)t=xt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Cd(t)}var xb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function xg(i){return i.replace(xb,_b)}function _b(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function _g(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function vb(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Jf?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Zo?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Cs&&(e="SHADOWMAP_TYPE_VSM"),e}function yb(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Yr:case Zr:e="ENVMAP_TYPE_CUBE";break;case Tc:e="ENVMAP_TYPE_CUBE_UV";break}return e}function bb(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Zr&&(e="ENVMAP_MODE_REFRACTION"),e}function Mb(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Ah:e="ENVMAP_BLENDING_MULTIPLY";break;case bm:e="ENVMAP_BLENDING_MIX";break;case Mm:e="ENVMAP_BLENDING_ADD";break}return e}function Sb(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function wb(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=vb(t),l=yb(t),h=bb(t),u=Mb(t),f=Sb(t),m=ub(t),g=fb(r),x=s.createProgram(),d,p,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Bc).join(`
`),d.length>0&&(d+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Bc).join(`
`),p.length>0&&(p+=`
`)):(d=[_g(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Bc).join(`
`),p=[_g(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ps?"#define TONE_MAPPING":"",t.toneMapping!==ps?xt.tonemapping_pars_fragment:"",t.toneMapping!==ps?lb("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",xt.colorspace_pars_fragment,cb("linearToOutputTexel",t.outputColorSpace),hb(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Bc).join(`
`)),o=Cd(o),o=mg(o,t),o=gg(o,t),a=Cd(a),a=mg(a,t),a=gg(a,t),o=xg(o),a=xg(a),t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,d=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,p=["#define varying in",t.glslVersion===Nc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Nc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=_+d+o,v=_+p+a,S=fg(s,s.VERTEX_SHADER,y),M=fg(s,s.FRAGMENT_SHADER,v);s.attachShader(x,S),s.attachShader(x,M),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function R(P){if(i.debug.checkShaderErrors){let F=s.getProgramInfoLog(x).trim(),L=s.getShaderInfoLog(S).trim(),O=s.getShaderInfoLog(M).trim(),Y=!0,k=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(Y=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,S,M);else{let ne=pg(s,S,"vertex"),Z=pg(s,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+F+`
`+ne+`
`+Z)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(L===""||O==="")&&(k=!1);k&&(P.diagnostics={runnable:Y,programLog:F,vertexShader:{log:L,prefix:d},fragmentShader:{log:O,prefix:p}})}s.deleteShader(S),s.deleteShader(M),C=new ia(s,x),w=db(s,x)}let C;this.getUniforms=function(){return C===void 0&&R(this),C};let w;this.getAttributes=function(){return w===void 0&&R(this),w};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(x,sb)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=rb++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=S,this.fragmentShader=M,this}var Tb=0,Id=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Pd(e),t.set(e,n)),n}},Pd=class{constructor(e){this.id=Tb++,this.code=e,this.usedTimes=0}};function Ab(i,e,t,n,s,r,o){let a=new qa,c=new Id,l=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,m=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(w){return l.add(w),w===0?"uv":`uv${w}`}function d(w,b,P,F,L){let O=F.fog,Y=L.geometry,k=w.isMeshStandardMaterial?F.environment:null,ne=(w.isMeshStandardMaterial?t:e).get(w.envMap||k),Z=ne&&ne.mapping===Tc?ne.image.height:null,ge=g[w.type];w.precision!==null&&(m=s.getMaxPrecision(w.precision),m!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",m,"instead."));let J=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,fe=J!==void 0?J.length:0,we=0;Y.morphAttributes.position!==void 0&&(we=1),Y.morphAttributes.normal!==void 0&&(we=2),Y.morphAttributes.color!==void 0&&(we=3);let Be,ce,Me,Te;if(ge){let He=Ls[ge];Be=He.vertexShader,ce=He.fragmentShader}else Be=w.vertexShader,ce=w.fragmentShader,c.update(w),Me=c.getVertexShaderID(w),Te=c.getFragmentShaderID(w);let Ee=i.getRenderTarget(),ke=i.state.buffers.depth.getReversed(),je=L.isInstancedMesh===!0,We=L.isBatchedMesh===!0,N=!!w.map,q=!!w.matcap,H=!!ne,E=!!w.aoMap,de=!!w.lightMap,W=!!w.bumpMap,$=!!w.normalMap,X=!!w.displacementMap,ve=!!w.emissiveMap,ie=!!w.metalnessMap,I=!!w.roughnessMap,T=w.anisotropy>0,V=w.clearcoat>0,te=w.dispersion>0,ue=w.iridescence>0,Q=w.sheen>0,le=w.transmission>0,pe=T&&!!w.anisotropyMap,ee=V&&!!w.clearcoatMap,xe=V&&!!w.clearcoatNormalMap,oe=V&&!!w.clearcoatRoughnessMap,Pe=ue&&!!w.iridescenceMap,ze=ue&&!!w.iridescenceThicknessMap,Ye=Q&&!!w.sheenColorMap,Oe=Q&&!!w.sheenRoughnessMap,it=!!w.specularMap,et=!!w.specularColorMap,pt=!!w.specularIntensityMap,K=le&&!!w.transmissionMap,Le=le&&!!w.thicknessMap,ye=!!w.gradientMap,Ae=!!w.alphaMap,Ne=w.alphaTest>0,Ve=!!w.alphaHash,ct=!!w.extensions,nn=ps;w.toneMapped&&(Ee===null||Ee.isXRRenderTarget===!0)&&(nn=i.toneMapping);let Ue={shaderID:ge,shaderType:w.type,shaderName:w.name,vertexShader:Be,fragmentShader:ce,defines:w.defines,customVertexShaderID:Me,customFragmentShaderID:Te,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:m,batching:We,batchingColor:We&&L._colorsTexture!==null,instancing:je,instancingColor:je&&L.instanceColor!==null,instancingMorph:je&&L.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:Ee===null?i.outputColorSpace:Ee.isXRRenderTarget===!0?Ee.texture.colorSpace:On,alphaToCoverage:!!w.alphaToCoverage,map:N,matcap:q,envMap:H,envMapMode:H&&ne.mapping,envMapCubeUVHeight:Z,aoMap:E,lightMap:de,bumpMap:W,normalMap:$,displacementMap:f&&X,emissiveMap:ve,normalMapObjectSpace:$&&w.normalMapType===Dm,normalMapTangentSpace:$&&w.normalMapType===lu,metalnessMap:ie,roughnessMap:I,anisotropy:T,anisotropyMap:pe,clearcoat:V,clearcoatMap:ee,clearcoatNormalMap:xe,clearcoatRoughnessMap:oe,dispersion:te,iridescence:ue,iridescenceMap:Pe,iridescenceThicknessMap:ze,sheen:Q,sheenColorMap:Ye,sheenRoughnessMap:Oe,specularMap:it,specularColorMap:et,specularIntensityMap:pt,transmission:le,transmissionMap:K,thicknessMap:Le,gradientMap:ye,opaque:w.transparent===!1&&w.blending===Dr&&w.alphaToCoverage===!1,alphaMap:Ae,alphaTest:Ne,alphaHash:Ve,combine:w.combine,mapUv:N&&x(w.map.channel),aoMapUv:E&&x(w.aoMap.channel),lightMapUv:de&&x(w.lightMap.channel),bumpMapUv:W&&x(w.bumpMap.channel),normalMapUv:$&&x(w.normalMap.channel),displacementMapUv:X&&x(w.displacementMap.channel),emissiveMapUv:ve&&x(w.emissiveMap.channel),metalnessMapUv:ie&&x(w.metalnessMap.channel),roughnessMapUv:I&&x(w.roughnessMap.channel),anisotropyMapUv:pe&&x(w.anisotropyMap.channel),clearcoatMapUv:ee&&x(w.clearcoatMap.channel),clearcoatNormalMapUv:xe&&x(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:oe&&x(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Pe&&x(w.iridescenceMap.channel),iridescenceThicknessMapUv:ze&&x(w.iridescenceThicknessMap.channel),sheenColorMapUv:Ye&&x(w.sheenColorMap.channel),sheenRoughnessMapUv:Oe&&x(w.sheenRoughnessMap.channel),specularMapUv:it&&x(w.specularMap.channel),specularColorMapUv:et&&x(w.specularColorMap.channel),specularIntensityMapUv:pt&&x(w.specularIntensityMap.channel),transmissionMapUv:K&&x(w.transmissionMap.channel),thicknessMapUv:Le&&x(w.thicknessMap.channel),alphaMapUv:Ae&&x(w.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&($||T),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!Y.attributes.uv&&(N||Ae),fog:!!O,useFog:w.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:ke,skinning:L.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:fe,morphTextureStride:we,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:nn,decodeVideoTexture:N&&w.map.isVideoTexture===!0&&Ft.getTransfer(w.map.colorSpace)===rn,decodeVideoTextureEmissive:ve&&w.emissiveMap.isVideoTexture===!0&&Ft.getTransfer(w.emissiveMap.colorSpace)===rn,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===Cn,flipSided:w.side===Kn,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:ct&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ct&&w.extensions.multiDraw===!0||We)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return Ue.vertexUv1s=l.has(1),Ue.vertexUv2s=l.has(2),Ue.vertexUv3s=l.has(3),l.clear(),Ue}function p(w){let b=[];if(w.shaderID?b.push(w.shaderID):(b.push(w.customVertexShaderID),b.push(w.customFragmentShaderID)),w.defines!==void 0)for(let P in w.defines)b.push(P),b.push(w.defines[P]);return w.isRawShaderMaterial===!1&&(_(b,w),y(b,w),b.push(i.outputColorSpace)),b.push(w.customProgramCacheKey),b.join()}function _(w,b){w.push(b.precision),w.push(b.outputColorSpace),w.push(b.envMapMode),w.push(b.envMapCubeUVHeight),w.push(b.mapUv),w.push(b.alphaMapUv),w.push(b.lightMapUv),w.push(b.aoMapUv),w.push(b.bumpMapUv),w.push(b.normalMapUv),w.push(b.displacementMapUv),w.push(b.emissiveMapUv),w.push(b.metalnessMapUv),w.push(b.roughnessMapUv),w.push(b.anisotropyMapUv),w.push(b.clearcoatMapUv),w.push(b.clearcoatNormalMapUv),w.push(b.clearcoatRoughnessMapUv),w.push(b.iridescenceMapUv),w.push(b.iridescenceThicknessMapUv),w.push(b.sheenColorMapUv),w.push(b.sheenRoughnessMapUv),w.push(b.specularMapUv),w.push(b.specularColorMapUv),w.push(b.specularIntensityMapUv),w.push(b.transmissionMapUv),w.push(b.thicknessMapUv),w.push(b.combine),w.push(b.fogExp2),w.push(b.sizeAttenuation),w.push(b.morphTargetsCount),w.push(b.morphAttributeCount),w.push(b.numDirLights),w.push(b.numPointLights),w.push(b.numSpotLights),w.push(b.numSpotLightMaps),w.push(b.numHemiLights),w.push(b.numRectAreaLights),w.push(b.numDirLightShadows),w.push(b.numPointLightShadows),w.push(b.numSpotLightShadows),w.push(b.numSpotLightShadowsWithMaps),w.push(b.numLightProbes),w.push(b.shadowMapType),w.push(b.toneMapping),w.push(b.numClippingPlanes),w.push(b.numClipIntersection),w.push(b.depthPacking)}function y(w,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),w.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reverseDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),w.push(a.mask)}function v(w){let b=g[w.type],P;if(b){let F=Ls[b];P=qm.clone(F.uniforms)}else P=w.uniforms;return P}function S(w,b){let P;for(let F=0,L=h.length;F<L;F++){let O=h[F];if(O.cacheKey===b){P=O,++P.usedTimes;break}}return P===void 0&&(P=new wb(i,b,w,r),h.push(P)),P}function M(w){if(--w.usedTimes===0){let b=h.indexOf(w);h[b]=h[h.length-1],h.pop(),w.destroy()}}function R(w){c.remove(w)}function C(){c.dispose()}return{getParameters:d,getProgramCacheKey:p,getUniforms:v,acquireProgram:S,releaseProgram:M,releaseShaderCache:R,programs:h,dispose:C}}function Eb(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Rb(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function vg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function yg(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u,f,m,g,x,d){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:f,material:m,groupOrder:g,renderOrder:u.renderOrder,z:x,group:d},i[e]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=m,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=x,p.group=d),e++,p}function a(u,f,m,g,x,d){let p=o(u,f,m,g,x,d);m.transmission>0?n.push(p):m.transparent===!0?s.push(p):t.push(p)}function c(u,f,m,g,x,d){let p=o(u,f,m,g,x,d);m.transmission>0?n.unshift(p):m.transparent===!0?s.unshift(p):t.unshift(p)}function l(u,f){t.length>1&&t.sort(u||Rb),n.length>1&&n.sort(f||vg),s.length>1&&s.sort(f||vg)}function h(){for(let u=e,f=i.length;u<f;u++){let m=i[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function Cb(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new yg,i.set(n,[o])):s>=r.length?(o=new yg,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Ib(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new G,color:new $e};break;case"SpotLight":t={position:new G,direction:new G,color:new $e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new G,color:new $e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new G,skyColor:new $e,groundColor:new $e};break;case"RectAreaLight":t={color:new $e,position:new G,halfWidth:new G,halfHeight:new G};break}return i[e.id]=t,t}}}function Pb(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Lb=0;function Db(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Nb(i){let e=new Ib,t=Pb(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new G);let s=new G,r=new st,o=new st;function a(l){let h=0,u=0,f=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let m=0,g=0,x=0,d=0,p=0,_=0,y=0,v=0,S=0,M=0,R=0;l.sort(Db);for(let w=0,b=l.length;w<b;w++){let P=l[w],F=P.color,L=P.intensity,O=P.distance,Y=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=F.r*L,u+=F.g*L,f+=F.b*L;else if(P.isLightProbe){for(let k=0;k<9;k++)n.probe[k].addScaledVector(P.sh.coefficients[k],L);R++}else if(P.isDirectionalLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let ne=P.shadow,Z=t.get(P);Z.shadowIntensity=ne.intensity,Z.shadowBias=ne.bias,Z.shadowNormalBias=ne.normalBias,Z.shadowRadius=ne.radius,Z.shadowMapSize=ne.mapSize,n.directionalShadow[m]=Z,n.directionalShadowMap[m]=Y,n.directionalShadowMatrix[m]=P.shadow.matrix,_++}n.directional[m]=k,m++}else if(P.isSpotLight){let k=e.get(P);k.position.setFromMatrixPosition(P.matrixWorld),k.color.copy(F).multiplyScalar(L),k.distance=O,k.coneCos=Math.cos(P.angle),k.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),k.decay=P.decay,n.spot[x]=k;let ne=P.shadow;if(P.map&&(n.spotLightMap[S]=P.map,S++,ne.updateMatrices(P),P.castShadow&&M++),n.spotLightMatrix[x]=ne.matrix,P.castShadow){let Z=t.get(P);Z.shadowIntensity=ne.intensity,Z.shadowBias=ne.bias,Z.shadowNormalBias=ne.normalBias,Z.shadowRadius=ne.radius,Z.shadowMapSize=ne.mapSize,n.spotShadow[x]=Z,n.spotShadowMap[x]=Y,v++}x++}else if(P.isRectAreaLight){let k=e.get(P);k.color.copy(F).multiplyScalar(L),k.halfWidth.set(P.width*.5,0,0),k.halfHeight.set(0,P.height*.5,0),n.rectArea[d]=k,d++}else if(P.isPointLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),k.distance=P.distance,k.decay=P.decay,P.castShadow){let ne=P.shadow,Z=t.get(P);Z.shadowIntensity=ne.intensity,Z.shadowBias=ne.bias,Z.shadowNormalBias=ne.normalBias,Z.shadowRadius=ne.radius,Z.shadowMapSize=ne.mapSize,Z.shadowCameraNear=ne.camera.near,Z.shadowCameraFar=ne.camera.far,n.pointShadow[g]=Z,n.pointShadowMap[g]=Y,n.pointShadowMatrix[g]=P.shadow.matrix,y++}n.point[g]=k,g++}else if(P.isHemisphereLight){let k=e.get(P);k.skyColor.copy(P.color).multiplyScalar(L),k.groundColor.copy(P.groundColor).multiplyScalar(L),n.hemi[p]=k,p++}}d>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ke.LTC_FLOAT_1,n.rectAreaLTC2=Ke.LTC_FLOAT_2):(n.rectAreaLTC1=Ke.LTC_HALF_1,n.rectAreaLTC2=Ke.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let C=n.hash;(C.directionalLength!==m||C.pointLength!==g||C.spotLength!==x||C.rectAreaLength!==d||C.hemiLength!==p||C.numDirectionalShadows!==_||C.numPointShadows!==y||C.numSpotShadows!==v||C.numSpotMaps!==S||C.numLightProbes!==R)&&(n.directional.length=m,n.spot.length=x,n.rectArea.length=d,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=v+S-M,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=M,n.numLightProbes=R,C.directionalLength=m,C.pointLength=g,C.spotLength=x,C.rectAreaLength=d,C.hemiLength=p,C.numDirectionalShadows=_,C.numPointShadows=y,C.numSpotShadows=v,C.numSpotMaps=S,C.numLightProbes=R,n.version=Lb++)}function c(l,h){let u=0,f=0,m=0,g=0,x=0,d=h.matrixWorldInverse;for(let p=0,_=l.length;p<_;p++){let y=l[p];if(y.isDirectionalLight){let v=n.directional[u];v.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(d),u++}else if(y.isSpotLight){let v=n.spot[m];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(d),v.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(d),m++}else if(y.isRectAreaLight){let v=n.rectArea[g];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(d),o.identity(),r.copy(y.matrixWorld),r.premultiply(d),o.extractRotation(r),v.halfWidth.set(y.width*.5,0,0),v.halfHeight.set(0,y.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),g++}else if(y.isPointLight){let v=n.point[f];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(d),f++}else if(y.isHemisphereLight){let v=n.hemi[x];v.direction.setFromMatrixPosition(y.matrixWorld),v.direction.transformDirection(d),x++}}}return{setup:a,setupView:c,state:n}}function bg(i){let e=new Nb(i),t=[],n=[];function s(h){l.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function Ub(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new bg(i),e.set(s,[a])):r>=o.length?(a=new bg(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Fb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Bb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Ob(i,e,t){let n=new Ts,s=new qe,r=new qe,o=new Gt,a=new Yo({depthPacking:cu}),c=new lh,l={},h=t.maxTextureSize,u={[hs]:Kn,[Kn]:hs,[Cn]:Cn},f=new _i({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new qe},radius:{value:4}},vertexShader:Fb,fragmentShader:Bb}),m=f.clone();m.defines.HORIZONTAL_PASS=1;let g=new Bt;g.setAttribute("position",new Tt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new en(g,f),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Jf;let p=this.type;this.render=function(M,R,C){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||M.length===0)return;let w=i.getRenderTarget(),b=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),F=i.state;F.setBlending(ir),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let L=p!==Cs&&this.type===Cs,O=p===Cs&&this.type!==Cs;for(let Y=0,k=M.length;Y<k;Y++){let ne=M[Y],Z=ne.shadow;if(Z===void 0){console.warn("THREE.WebGLShadowMap:",ne,"has no shadow.");continue}if(Z.autoUpdate===!1&&Z.needsUpdate===!1)continue;s.copy(Z.mapSize);let ge=Z.getFrameExtents();if(s.multiply(ge),r.copy(Z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ge.x),s.x=r.x*ge.x,Z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ge.y),s.y=r.y*ge.y,Z.mapSize.y=r.y)),Z.map===null||L===!0||O===!0){let fe=this.type!==Cs?{minFilter:yn,magFilter:yn}:{};Z.map!==null&&Z.map.dispose(),Z.map=new xi(s.x,s.y,fe),Z.map.texture.name=ne.name+".shadowMap",Z.camera.updateProjectionMatrix()}i.setRenderTarget(Z.map),i.clear();let J=Z.getViewportCount();for(let fe=0;fe<J;fe++){let we=Z.getViewport(fe);o.set(r.x*we.x,r.y*we.y,r.x*we.z,r.y*we.w),F.viewport(o),Z.updateMatrices(ne,fe),n=Z.getFrustum(),v(R,C,Z.camera,ne,this.type)}Z.isPointLightShadow!==!0&&this.type===Cs&&_(Z,C),Z.needsUpdate=!1}p=this.type,d.needsUpdate=!1,i.setRenderTarget(w,b,P)};function _(M,R){let C=e.update(x);f.defines.VSM_SAMPLES!==M.blurSamples&&(f.defines.VSM_SAMPLES=M.blurSamples,m.defines.VSM_SAMPLES=M.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new xi(s.x,s.y)),f.uniforms.shadow_pass.value=M.map.texture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(R,null,C,f,x,null),m.uniforms.shadow_pass.value=M.mapPass.texture,m.uniforms.resolution.value=M.mapSize,m.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(R,null,C,m,x,null)}function y(M,R,C,w){let b=null,P=C.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)b=P;else if(b=C.isPointLight===!0?c:a,i.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){let F=b.uuid,L=R.uuid,O=l[F];O===void 0&&(O={},l[F]=O);let Y=O[L];Y===void 0&&(Y=b.clone(),O[L]=Y,R.addEventListener("dispose",S)),b=Y}if(b.visible=R.visible,b.wireframe=R.wireframe,w===Cs?b.side=R.shadowSide!==null?R.shadowSide:R.side:b.side=R.shadowSide!==null?R.shadowSide:u[R.side],b.alphaMap=R.alphaMap,b.alphaTest=R.alphaTest,b.map=R.map,b.clipShadows=R.clipShadows,b.clippingPlanes=R.clippingPlanes,b.clipIntersection=R.clipIntersection,b.displacementMap=R.displacementMap,b.displacementScale=R.displacementScale,b.displacementBias=R.displacementBias,b.wireframeLinewidth=R.wireframeLinewidth,b.linewidth=R.linewidth,C.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let F=i.properties.get(b);F.light=C}return b}function v(M,R,C,w,b){if(M.visible===!1)return;if(M.layers.test(R.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&b===Cs)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,M.matrixWorld);let L=e.update(M),O=M.material;if(Array.isArray(O)){let Y=L.groups;for(let k=0,ne=Y.length;k<ne;k++){let Z=Y[k],ge=O[Z.materialIndex];if(ge&&ge.visible){let J=y(M,ge,w,b);M.onBeforeShadow(i,M,R,C,L,J,Z),i.renderBufferDirect(C,null,L,J,M,Z),M.onAfterShadow(i,M,R,C,L,J,Z)}}}else if(O.visible){let Y=y(M,O,w,b);M.onBeforeShadow(i,M,R,C,L,Y,null),i.renderBufferDirect(C,null,L,Y,M,null),M.onAfterShadow(i,M,R,C,L,Y,null)}}let F=M.children;for(let L=0,O=F.length;L<O;L++)v(F[L],R,C,w,b)}function S(M){M.target.removeEventListener("dispose",S);for(let C in l){let w=l[C],b=M.target.uuid;b in w&&(w[b].dispose(),delete w[b])}}}var kb={[vh]:yh,[bh]:wh,[Mh]:Th,[Nr]:Sh,[yh]:vh,[wh]:bh,[Th]:Mh,[Sh]:Nr};function zb(i,e){function t(){let K=!1,Le=new Gt,ye=null,Ae=new Gt(0,0,0,0);return{setMask:function(Ne){ye!==Ne&&!K&&(i.colorMask(Ne,Ne,Ne,Ne),ye=Ne)},setLocked:function(Ne){K=Ne},setClear:function(Ne,Ve,ct,nn,Ue){Ue===!0&&(Ne*=nn,Ve*=nn,ct*=nn),Le.set(Ne,Ve,ct,nn),Ae.equals(Le)===!1&&(i.clearColor(Ne,Ve,ct,nn),Ae.copy(Le))},reset:function(){K=!1,ye=null,Ae.set(-1,0,0,0)}}}function n(){let K=!1,Le=!1,ye=null,Ae=null,Ne=null;return{setReversed:function(Ve){if(Le!==Ve){let ct=e.get("EXT_clip_control");Ve?ct.clipControlEXT(ct.LOWER_LEFT_EXT,ct.ZERO_TO_ONE_EXT):ct.clipControlEXT(ct.LOWER_LEFT_EXT,ct.NEGATIVE_ONE_TO_ONE_EXT),Le=Ve;let nn=Ne;Ne=null,this.setClear(nn)}},getReversed:function(){return Le},setTest:function(Ve){Ve?Ee(i.DEPTH_TEST):ke(i.DEPTH_TEST)},setMask:function(Ve){ye!==Ve&&!K&&(i.depthMask(Ve),ye=Ve)},setFunc:function(Ve){if(Le&&(Ve=kb[Ve]),Ae!==Ve){switch(Ve){case vh:i.depthFunc(i.NEVER);break;case yh:i.depthFunc(i.ALWAYS);break;case bh:i.depthFunc(i.LESS);break;case Nr:i.depthFunc(i.LEQUAL);break;case Mh:i.depthFunc(i.EQUAL);break;case Sh:i.depthFunc(i.GEQUAL);break;case wh:i.depthFunc(i.GREATER);break;case Th:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Ae=Ve}},setLocked:function(Ve){K=Ve},setClear:function(Ve){Ne!==Ve&&(Le&&(Ve=1-Ve),i.clearDepth(Ve),Ne=Ve)},reset:function(){K=!1,ye=null,Ae=null,Ne=null,Le=!1}}}function s(){let K=!1,Le=null,ye=null,Ae=null,Ne=null,Ve=null,ct=null,nn=null,Ue=null;return{setTest:function(He){K||(He?Ee(i.STENCIL_TEST):ke(i.STENCIL_TEST))},setMask:function(He){Le!==He&&!K&&(i.stencilMask(He),Le=He)},setFunc:function(He,ut,lt){(ye!==He||Ae!==ut||Ne!==lt)&&(i.stencilFunc(He,ut,lt),ye=He,Ae=ut,Ne=lt)},setOp:function(He,ut,lt){(Ve!==He||ct!==ut||nn!==lt)&&(i.stencilOp(He,ut,lt),Ve=He,ct=ut,nn=lt)},setLocked:function(He){K=He},setClear:function(He){Ue!==He&&(i.clearStencil(He),Ue=He)},reset:function(){K=!1,Le=null,ye=null,Ae=null,Ne=null,Ve=null,ct=null,nn=null,Ue=null}}}let r=new t,o=new n,a=new s,c=new WeakMap,l=new WeakMap,h={},u={},f=new WeakMap,m=[],g=null,x=!1,d=null,p=null,_=null,y=null,v=null,S=null,M=null,R=new $e(0,0,0),C=0,w=!1,b=null,P=null,F=null,L=null,O=null,Y=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,ne=0,Z=i.getParameter(i.VERSION);Z.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(Z)[1]),k=ne>=1):Z.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),k=ne>=2);let ge=null,J={},fe=i.getParameter(i.SCISSOR_BOX),we=i.getParameter(i.VIEWPORT),Be=new Gt().fromArray(fe),ce=new Gt().fromArray(we);function Me(K,Le,ye,Ae){let Ne=new Uint8Array(4),Ve=i.createTexture();i.bindTexture(K,Ve),i.texParameteri(K,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(K,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ct=0;ct<ye;ct++)K===i.TEXTURE_3D||K===i.TEXTURE_2D_ARRAY?i.texImage3D(Le,0,i.RGBA,1,1,Ae,0,i.RGBA,i.UNSIGNED_BYTE,Ne):i.texImage2D(Le+ct,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ne);return Ve}let Te={};Te[i.TEXTURE_2D]=Me(i.TEXTURE_2D,i.TEXTURE_2D,1),Te[i.TEXTURE_CUBE_MAP]=Me(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Te[i.TEXTURE_2D_ARRAY]=Me(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Te[i.TEXTURE_3D]=Me(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Ee(i.DEPTH_TEST),o.setFunc(Nr),W(!1),$($f),Ee(i.CULL_FACE),E(ir);function Ee(K){h[K]!==!0&&(i.enable(K),h[K]=!0)}function ke(K){h[K]!==!1&&(i.disable(K),h[K]=!1)}function je(K,Le){return u[K]!==Le?(i.bindFramebuffer(K,Le),u[K]=Le,K===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Le),K===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Le),!0):!1}function We(K,Le){let ye=m,Ae=!1;if(K){ye=f.get(Le),ye===void 0&&(ye=[],f.set(Le,ye));let Ne=K.textures;if(ye.length!==Ne.length||ye[0]!==i.COLOR_ATTACHMENT0){for(let Ve=0,ct=Ne.length;Ve<ct;Ve++)ye[Ve]=i.COLOR_ATTACHMENT0+Ve;ye.length=Ne.length,Ae=!0}}else ye[0]!==i.BACK&&(ye[0]=i.BACK,Ae=!0);Ae&&i.drawBuffers(ye)}function N(K){return g!==K?(i.useProgram(K),g=K,!0):!1}let q={[yr]:i.FUNC_ADD,[rm]:i.FUNC_SUBTRACT,[om]:i.FUNC_REVERSE_SUBTRACT};q[am]=i.MIN,q[cm]=i.MAX;let H={[lm]:i.ZERO,[_h]:i.ONE,[hm]:i.SRC_COLOR,[Zl]:i.SRC_ALPHA,[gm]:i.SRC_ALPHA_SATURATE,[pm]:i.DST_COLOR,[fm]:i.DST_ALPHA,[um]:i.ONE_MINUS_SRC_COLOR,[Lo]:i.ONE_MINUS_SRC_ALPHA,[mm]:i.ONE_MINUS_DST_COLOR,[dm]:i.ONE_MINUS_DST_ALPHA,[xm]:i.CONSTANT_COLOR,[_m]:i.ONE_MINUS_CONSTANT_COLOR,[vm]:i.CONSTANT_ALPHA,[ym]:i.ONE_MINUS_CONSTANT_ALPHA};function E(K,Le,ye,Ae,Ne,Ve,ct,nn,Ue,He){if(K===ir){x===!0&&(ke(i.BLEND),x=!1);return}if(x===!1&&(Ee(i.BLEND),x=!0),K!==xh){if(K!==d||He!==w){if((p!==yr||v!==yr)&&(i.blendEquation(i.FUNC_ADD),p=yr,v=yr),He)switch(K){case Dr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qf:i.blendFunc(i.ONE,i.ONE);break;case ed:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case td:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",K);break}else switch(K){case Dr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qf:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case ed:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case td:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",K);break}_=null,y=null,S=null,M=null,R.set(0,0,0),C=0,d=K,w=He}return}Ne=Ne||Le,Ve=Ve||ye,ct=ct||Ae,(Le!==p||Ne!==v)&&(i.blendEquationSeparate(q[Le],q[Ne]),p=Le,v=Ne),(ye!==_||Ae!==y||Ve!==S||ct!==M)&&(i.blendFuncSeparate(H[ye],H[Ae],H[Ve],H[ct]),_=ye,y=Ae,S=Ve,M=ct),(nn.equals(R)===!1||Ue!==C)&&(i.blendColor(nn.r,nn.g,nn.b,Ue),R.copy(nn),C=Ue),d=K,w=!1}function de(K,Le){K.side===Cn?ke(i.CULL_FACE):Ee(i.CULL_FACE);let ye=K.side===Kn;Le&&(ye=!ye),W(ye),K.blending===Dr&&K.transparent===!1?E(ir):E(K.blending,K.blendEquation,K.blendSrc,K.blendDst,K.blendEquationAlpha,K.blendSrcAlpha,K.blendDstAlpha,K.blendColor,K.blendAlpha,K.premultipliedAlpha),o.setFunc(K.depthFunc),o.setTest(K.depthTest),o.setMask(K.depthWrite),r.setMask(K.colorWrite);let Ae=K.stencilWrite;a.setTest(Ae),Ae&&(a.setMask(K.stencilWriteMask),a.setFunc(K.stencilFunc,K.stencilRef,K.stencilFuncMask),a.setOp(K.stencilFail,K.stencilZFail,K.stencilZPass)),ve(K.polygonOffset,K.polygonOffsetFactor,K.polygonOffsetUnits),K.alphaToCoverage===!0?Ee(i.SAMPLE_ALPHA_TO_COVERAGE):ke(i.SAMPLE_ALPHA_TO_COVERAGE)}function W(K){b!==K&&(K?i.frontFace(i.CW):i.frontFace(i.CCW),b=K)}function $(K){K!==im?(Ee(i.CULL_FACE),K!==P&&(K===$f?i.cullFace(i.BACK):K===sm?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ke(i.CULL_FACE),P=K}function X(K){K!==F&&(k&&i.lineWidth(K),F=K)}function ve(K,Le,ye){K?(Ee(i.POLYGON_OFFSET_FILL),(L!==Le||O!==ye)&&(i.polygonOffset(Le,ye),L=Le,O=ye)):ke(i.POLYGON_OFFSET_FILL)}function ie(K){K?Ee(i.SCISSOR_TEST):ke(i.SCISSOR_TEST)}function I(K){K===void 0&&(K=i.TEXTURE0+Y-1),ge!==K&&(i.activeTexture(K),ge=K)}function T(K,Le,ye){ye===void 0&&(ge===null?ye=i.TEXTURE0+Y-1:ye=ge);let Ae=J[ye];Ae===void 0&&(Ae={type:void 0,texture:void 0},J[ye]=Ae),(Ae.type!==K||Ae.texture!==Le)&&(ge!==ye&&(i.activeTexture(ye),ge=ye),i.bindTexture(K,Le||Te[K]),Ae.type=K,Ae.texture=Le)}function V(){let K=J[ge];K!==void 0&&K.type!==void 0&&(i.bindTexture(K.type,null),K.type=void 0,K.texture=void 0)}function te(){try{i.compressedTexImage2D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function ue(){try{i.compressedTexImage3D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function Q(){try{i.texSubImage2D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function le(){try{i.texSubImage3D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function pe(){try{i.compressedTexSubImage2D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function ee(){try{i.compressedTexSubImage3D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function xe(){try{i.texStorage2D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function oe(){try{i.texStorage3D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function Pe(){try{i.texImage2D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function ze(){try{i.texImage3D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function Ye(K){Be.equals(K)===!1&&(i.scissor(K.x,K.y,K.z,K.w),Be.copy(K))}function Oe(K){ce.equals(K)===!1&&(i.viewport(K.x,K.y,K.z,K.w),ce.copy(K))}function it(K,Le){let ye=l.get(Le);ye===void 0&&(ye=new WeakMap,l.set(Le,ye));let Ae=ye.get(K);Ae===void 0&&(Ae=i.getUniformBlockIndex(Le,K.name),ye.set(K,Ae))}function et(K,Le){let Ae=l.get(Le).get(K);c.get(Le)!==Ae&&(i.uniformBlockBinding(Le,Ae,K.__bindingPointIndex),c.set(Le,Ae))}function pt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ge=null,J={},u={},f=new WeakMap,m=[],g=null,x=!1,d=null,p=null,_=null,y=null,v=null,S=null,M=null,R=new $e(0,0,0),C=0,w=!1,b=null,P=null,F=null,L=null,O=null,Be.set(0,0,i.canvas.width,i.canvas.height),ce.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Ee,disable:ke,bindFramebuffer:je,drawBuffers:We,useProgram:N,setBlending:E,setMaterial:de,setFlipSided:W,setCullFace:$,setLineWidth:X,setPolygonOffset:ve,setScissorTest:ie,activeTexture:I,bindTexture:T,unbindTexture:V,compressedTexImage2D:te,compressedTexImage3D:ue,texImage2D:Pe,texImage3D:ze,updateUBOMapping:it,uniformBlockBinding:et,texStorage2D:xe,texStorage3D:oe,texSubImage2D:Q,texSubImage3D:le,compressedTexSubImage2D:pe,compressedTexSubImage3D:ee,scissor:Ye,viewport:Oe,reset:pt}}function Vb(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new qe,h=new WeakMap,u,f=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,T){return m?new OffscreenCanvas(I,T):Uo("canvas")}function x(I,T,V){let te=1,ue=ie(I);if((ue.width>V||ue.height>V)&&(te=V/Math.max(ue.width,ue.height)),te<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let Q=Math.floor(te*ue.width),le=Math.floor(te*ue.height);u===void 0&&(u=g(Q,le));let pe=T?g(Q,le):u;return pe.width=Q,pe.height=le,pe.getContext("2d").drawImage(I,0,0,Q,le),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ue.width+"x"+ue.height+") to ("+Q+"x"+le+")."),pe}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ue.width+"x"+ue.height+")."),I;return I}function d(I){return I.generateMipmaps}function p(I){i.generateMipmap(I)}function _(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(I,T,V,te,ue=!1){if(I!==null){if(i[I]!==void 0)return i[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let Q=T;if(T===i.RED&&(V===i.FLOAT&&(Q=i.R32F),V===i.HALF_FLOAT&&(Q=i.R16F),V===i.UNSIGNED_BYTE&&(Q=i.R8)),T===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(Q=i.R8UI),V===i.UNSIGNED_SHORT&&(Q=i.R16UI),V===i.UNSIGNED_INT&&(Q=i.R32UI),V===i.BYTE&&(Q=i.R8I),V===i.SHORT&&(Q=i.R16I),V===i.INT&&(Q=i.R32I)),T===i.RG&&(V===i.FLOAT&&(Q=i.RG32F),V===i.HALF_FLOAT&&(Q=i.RG16F),V===i.UNSIGNED_BYTE&&(Q=i.RG8)),T===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(Q=i.RG8UI),V===i.UNSIGNED_SHORT&&(Q=i.RG16UI),V===i.UNSIGNED_INT&&(Q=i.RG32UI),V===i.BYTE&&(Q=i.RG8I),V===i.SHORT&&(Q=i.RG16I),V===i.INT&&(Q=i.RG32I)),T===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(Q=i.RGB8UI),V===i.UNSIGNED_SHORT&&(Q=i.RGB16UI),V===i.UNSIGNED_INT&&(Q=i.RGB32UI),V===i.BYTE&&(Q=i.RGB8I),V===i.SHORT&&(Q=i.RGB16I),V===i.INT&&(Q=i.RGB32I)),T===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(Q=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(Q=i.RGBA16UI),V===i.UNSIGNED_INT&&(Q=i.RGBA32UI),V===i.BYTE&&(Q=i.RGBA8I),V===i.SHORT&&(Q=i.RGBA16I),V===i.INT&&(Q=i.RGBA32I)),T===i.RGB&&V===i.UNSIGNED_INT_5_9_9_9_REV&&(Q=i.RGB9_E5),T===i.RGBA){let le=ue?Ha:Ft.getTransfer(te);V===i.FLOAT&&(Q=i.RGBA32F),V===i.HALF_FLOAT&&(Q=i.RGBA16F),V===i.UNSIGNED_BYTE&&(Q=le===rn?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&(Q=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(Q=i.RGB5_A1)}return(Q===i.R16F||Q===i.R32F||Q===i.RG16F||Q===i.RG32F||Q===i.RGBA16F||Q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Q}function v(I,T){let V;return I?T===null||T===Ps||T===Jo?V=i.DEPTH24_STENCIL8:T===Yn?V=i.DEPTH32F_STENCIL8:T===$o&&(V=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Ps||T===Jo?V=i.DEPTH_COMPONENT24:T===Yn?V=i.DEPTH_COMPONENT32F:T===$o&&(V=i.DEPTH_COMPONENT16),V}function S(I,T){return d(I)===!0||I.isFramebufferTexture&&I.minFilter!==yn&&I.minFilter!==gn?Math.log2(Math.max(T.width,T.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?T.mipmaps.length:1}function M(I){let T=I.target;T.removeEventListener("dispose",M),C(T),T.isVideoTexture&&h.delete(T)}function R(I){let T=I.target;T.removeEventListener("dispose",R),b(T)}function C(I){let T=n.get(I);if(T.__webglInit===void 0)return;let V=I.source,te=f.get(V);if(te){let ue=te[T.__cacheKey];ue.usedTimes--,ue.usedTimes===0&&w(I),Object.keys(te).length===0&&f.delete(V)}n.remove(I)}function w(I){let T=n.get(I);i.deleteTexture(T.__webglTexture);let V=I.source,te=f.get(V);delete te[T.__cacheKey],o.memory.textures--}function b(I){let T=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(T.__webglFramebuffer[te]))for(let ue=0;ue<T.__webglFramebuffer[te].length;ue++)i.deleteFramebuffer(T.__webglFramebuffer[te][ue]);else i.deleteFramebuffer(T.__webglFramebuffer[te]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[te])}else{if(Array.isArray(T.__webglFramebuffer))for(let te=0;te<T.__webglFramebuffer.length;te++)i.deleteFramebuffer(T.__webglFramebuffer[te]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let te=0;te<T.__webglColorRenderbuffer.length;te++)T.__webglColorRenderbuffer[te]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[te]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let V=I.textures;for(let te=0,ue=V.length;te<ue;te++){let Q=n.get(V[te]);Q.__webglTexture&&(i.deleteTexture(Q.__webglTexture),o.memory.textures--),n.remove(V[te])}n.remove(I)}let P=0;function F(){P=0}function L(){let I=P;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),P+=1,I}function O(I){let T=[];return T.push(I.wrapS),T.push(I.wrapT),T.push(I.wrapR||0),T.push(I.magFilter),T.push(I.minFilter),T.push(I.anisotropy),T.push(I.internalFormat),T.push(I.format),T.push(I.type),T.push(I.generateMipmaps),T.push(I.premultiplyAlpha),T.push(I.flipY),T.push(I.unpackAlignment),T.push(I.colorSpace),T.join()}function Y(I,T){let V=n.get(I);if(I.isVideoTexture&&X(I),I.isRenderTargetTexture===!1&&I.version>0&&V.__version!==I.version){let te=I.image;if(te===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ce(V,I,T);return}}t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+T)}function k(I,T){let V=n.get(I);if(I.version>0&&V.__version!==I.version){ce(V,I,T);return}t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+T)}function ne(I,T){let V=n.get(I);if(I.version>0&&V.__version!==I.version){ce(V,I,T);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+T)}function Z(I,T){let V=n.get(I);if(I.version>0&&V.__version!==I.version){Me(V,I,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+T)}let ge={[gi]:i.REPEAT,[Wi]:i.CLAMP_TO_EDGE,[Do]:i.MIRRORED_REPEAT},J={[yn]:i.NEAREST,[Rh]:i.NEAREST_MIPMAP_NEAREST,[Kr]:i.NEAREST_MIPMAP_LINEAR,[gn]:i.LINEAR,[jo]:i.LINEAR_MIPMAP_NEAREST,[Ki]:i.LINEAR_MIPMAP_LINEAR},fe={[Nm]:i.NEVER,[zm]:i.ALWAYS,[Um]:i.LESS,[ud]:i.LEQUAL,[Fm]:i.EQUAL,[km]:i.GEQUAL,[Bm]:i.GREATER,[Om]:i.NOTEQUAL};function we(I,T){if(T.type===Yn&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===gn||T.magFilter===jo||T.magFilter===Kr||T.magFilter===Ki||T.minFilter===gn||T.minFilter===jo||T.minFilter===Kr||T.minFilter===Ki)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,ge[T.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,ge[T.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,ge[T.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,J[T.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,J[T.minFilter]),T.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,fe[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===yn||T.minFilter!==Kr&&T.minFilter!==Ki||T.type===Yn&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(I,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function Be(I,T){let V=!1;I.__webglInit===void 0&&(I.__webglInit=!0,T.addEventListener("dispose",M));let te=T.source,ue=f.get(te);ue===void 0&&(ue={},f.set(te,ue));let Q=O(T);if(Q!==I.__cacheKey){ue[Q]===void 0&&(ue[Q]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,V=!0),ue[Q].usedTimes++;let le=ue[I.__cacheKey];le!==void 0&&(ue[I.__cacheKey].usedTimes--,le.usedTimes===0&&w(T)),I.__cacheKey=Q,I.__webglTexture=ue[Q].texture}return V}function ce(I,T,V){let te=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(te=i.TEXTURE_3D);let ue=Be(I,T),Q=T.source;t.bindTexture(te,I.__webglTexture,i.TEXTURE0+V);let le=n.get(Q);if(Q.version!==le.__version||ue===!0){t.activeTexture(i.TEXTURE0+V);let pe=Ft.getPrimaries(Ft.workingColorSpace),ee=T.colorSpace===Ui?null:Ft.getPrimaries(T.colorSpace),xe=T.colorSpace===Ui||pe===ee?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xe);let oe=x(T.image,!1,s.maxTextureSize);oe=ve(T,oe);let Pe=r.convert(T.format,T.colorSpace),ze=r.convert(T.type),Ye=y(T.internalFormat,Pe,ze,T.colorSpace,T.isVideoTexture);we(te,T);let Oe,it=T.mipmaps,et=T.isVideoTexture!==!0,pt=le.__version===void 0||ue===!0,K=Q.dataReady,Le=S(T,oe);if(T.isDepthTexture)Ye=v(T.format===Qo,T.type),pt&&(et?t.texStorage2D(i.TEXTURE_2D,1,Ye,oe.width,oe.height):t.texImage2D(i.TEXTURE_2D,0,Ye,oe.width,oe.height,0,Pe,ze,null));else if(T.isDataTexture)if(it.length>0){et&&pt&&t.texStorage2D(i.TEXTURE_2D,Le,Ye,it[0].width,it[0].height);for(let ye=0,Ae=it.length;ye<Ae;ye++)Oe=it[ye],et?K&&t.texSubImage2D(i.TEXTURE_2D,ye,0,0,Oe.width,Oe.height,Pe,ze,Oe.data):t.texImage2D(i.TEXTURE_2D,ye,Ye,Oe.width,Oe.height,0,Pe,ze,Oe.data);T.generateMipmaps=!1}else et?(pt&&t.texStorage2D(i.TEXTURE_2D,Le,Ye,oe.width,oe.height),K&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,oe.width,oe.height,Pe,ze,oe.data)):t.texImage2D(i.TEXTURE_2D,0,Ye,oe.width,oe.height,0,Pe,ze,oe.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){et&&pt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Le,Ye,it[0].width,it[0].height,oe.depth);for(let ye=0,Ae=it.length;ye<Ae;ye++)if(Oe=it[ye],T.format!==Ni)if(Pe!==null)if(et){if(K)if(T.layerUpdates.size>0){let Ne=vd(Oe.width,Oe.height,T.format,T.type);for(let Ve of T.layerUpdates){let ct=Oe.data.subarray(Ve*Ne/Oe.data.BYTES_PER_ELEMENT,(Ve+1)*Ne/Oe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ye,0,0,Ve,Oe.width,Oe.height,1,Pe,ct)}T.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ye,0,0,0,Oe.width,Oe.height,oe.depth,Pe,Oe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ye,Ye,Oe.width,Oe.height,oe.depth,0,Oe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else et?K&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ye,0,0,0,Oe.width,Oe.height,oe.depth,Pe,ze,Oe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ye,Ye,Oe.width,Oe.height,oe.depth,0,Pe,ze,Oe.data)}else{et&&pt&&t.texStorage2D(i.TEXTURE_2D,Le,Ye,it[0].width,it[0].height);for(let ye=0,Ae=it.length;ye<Ae;ye++)Oe=it[ye],T.format!==Ni?Pe!==null?et?K&&t.compressedTexSubImage2D(i.TEXTURE_2D,ye,0,0,Oe.width,Oe.height,Pe,Oe.data):t.compressedTexImage2D(i.TEXTURE_2D,ye,Ye,Oe.width,Oe.height,0,Oe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):et?K&&t.texSubImage2D(i.TEXTURE_2D,ye,0,0,Oe.width,Oe.height,Pe,ze,Oe.data):t.texImage2D(i.TEXTURE_2D,ye,Ye,Oe.width,Oe.height,0,Pe,ze,Oe.data)}else if(T.isDataArrayTexture)if(et){if(pt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Le,Ye,oe.width,oe.height,oe.depth),K)if(T.layerUpdates.size>0){let ye=vd(oe.width,oe.height,T.format,T.type);for(let Ae of T.layerUpdates){let Ne=oe.data.subarray(Ae*ye/oe.data.BYTES_PER_ELEMENT,(Ae+1)*ye/oe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ae,oe.width,oe.height,1,Pe,ze,Ne)}T.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,oe.width,oe.height,oe.depth,Pe,ze,oe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ye,oe.width,oe.height,oe.depth,0,Pe,ze,oe.data);else if(T.isData3DTexture)et?(pt&&t.texStorage3D(i.TEXTURE_3D,Le,Ye,oe.width,oe.height,oe.depth),K&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,oe.width,oe.height,oe.depth,Pe,ze,oe.data)):t.texImage3D(i.TEXTURE_3D,0,Ye,oe.width,oe.height,oe.depth,0,Pe,ze,oe.data);else if(T.isFramebufferTexture){if(pt)if(et)t.texStorage2D(i.TEXTURE_2D,Le,Ye,oe.width,oe.height);else{let ye=oe.width,Ae=oe.height;for(let Ne=0;Ne<Le;Ne++)t.texImage2D(i.TEXTURE_2D,Ne,Ye,ye,Ae,0,Pe,ze,null),ye>>=1,Ae>>=1}}else if(it.length>0){if(et&&pt){let ye=ie(it[0]);t.texStorage2D(i.TEXTURE_2D,Le,Ye,ye.width,ye.height)}for(let ye=0,Ae=it.length;ye<Ae;ye++)Oe=it[ye],et?K&&t.texSubImage2D(i.TEXTURE_2D,ye,0,0,Pe,ze,Oe):t.texImage2D(i.TEXTURE_2D,ye,Ye,Pe,ze,Oe);T.generateMipmaps=!1}else if(et){if(pt){let ye=ie(oe);t.texStorage2D(i.TEXTURE_2D,Le,Ye,ye.width,ye.height)}K&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Pe,ze,oe)}else t.texImage2D(i.TEXTURE_2D,0,Ye,Pe,ze,oe);d(T)&&p(te),le.__version=Q.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function Me(I,T,V){if(T.image.length!==6)return;let te=Be(I,T),ue=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+V);let Q=n.get(ue);if(ue.version!==Q.__version||te===!0){t.activeTexture(i.TEXTURE0+V);let le=Ft.getPrimaries(Ft.workingColorSpace),pe=T.colorSpace===Ui?null:Ft.getPrimaries(T.colorSpace),ee=T.colorSpace===Ui||le===pe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee);let xe=T.isCompressedTexture||T.image[0].isCompressedTexture,oe=T.image[0]&&T.image[0].isDataTexture,Pe=[];for(let Ae=0;Ae<6;Ae++)!xe&&!oe?Pe[Ae]=x(T.image[Ae],!0,s.maxCubemapSize):Pe[Ae]=oe?T.image[Ae].image:T.image[Ae],Pe[Ae]=ve(T,Pe[Ae]);let ze=Pe[0],Ye=r.convert(T.format,T.colorSpace),Oe=r.convert(T.type),it=y(T.internalFormat,Ye,Oe,T.colorSpace),et=T.isVideoTexture!==!0,pt=Q.__version===void 0||te===!0,K=ue.dataReady,Le=S(T,ze);we(i.TEXTURE_CUBE_MAP,T);let ye;if(xe){et&&pt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Le,it,ze.width,ze.height);for(let Ae=0;Ae<6;Ae++){ye=Pe[Ae].mipmaps;for(let Ne=0;Ne<ye.length;Ne++){let Ve=ye[Ne];T.format!==Ni?Ye!==null?et?K&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ne,0,0,Ve.width,Ve.height,Ye,Ve.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ne,it,Ve.width,Ve.height,0,Ve.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):et?K&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ne,0,0,Ve.width,Ve.height,Ye,Oe,Ve.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ne,it,Ve.width,Ve.height,0,Ye,Oe,Ve.data)}}}else{if(ye=T.mipmaps,et&&pt){ye.length>0&&Le++;let Ae=ie(Pe[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Le,it,Ae.width,Ae.height)}for(let Ae=0;Ae<6;Ae++)if(oe){et?K&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,Pe[Ae].width,Pe[Ae].height,Ye,Oe,Pe[Ae].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,it,Pe[Ae].width,Pe[Ae].height,0,Ye,Oe,Pe[Ae].data);for(let Ne=0;Ne<ye.length;Ne++){let ct=ye[Ne].image[Ae].image;et?K&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ne+1,0,0,ct.width,ct.height,Ye,Oe,ct.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ne+1,it,ct.width,ct.height,0,Ye,Oe,ct.data)}}else{et?K&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,Ye,Oe,Pe[Ae]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,it,Ye,Oe,Pe[Ae]);for(let Ne=0;Ne<ye.length;Ne++){let Ve=ye[Ne];et?K&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ne+1,0,0,Ye,Oe,Ve.image[Ae]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ne+1,it,Ye,Oe,Ve.image[Ae])}}}d(T)&&p(i.TEXTURE_CUBE_MAP),Q.__version=ue.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function Te(I,T,V,te,ue,Q){let le=r.convert(V.format,V.colorSpace),pe=r.convert(V.type),ee=y(V.internalFormat,le,pe,V.colorSpace),xe=n.get(T),oe=n.get(V);if(oe.__renderTarget=T,!xe.__hasExternalTextures){let Pe=Math.max(1,T.width>>Q),ze=Math.max(1,T.height>>Q);ue===i.TEXTURE_3D||ue===i.TEXTURE_2D_ARRAY?t.texImage3D(ue,Q,ee,Pe,ze,T.depth,0,le,pe,null):t.texImage2D(ue,Q,ee,Pe,ze,0,le,pe,null)}t.bindFramebuffer(i.FRAMEBUFFER,I),$(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,ue,oe.__webglTexture,0,W(T)):(ue===i.TEXTURE_2D||ue>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ue<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,ue,oe.__webglTexture,Q),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ee(I,T,V){if(i.bindRenderbuffer(i.RENDERBUFFER,I),T.depthBuffer){let te=T.depthTexture,ue=te&&te.isDepthTexture?te.type:null,Q=v(T.stencilBuffer,ue),le=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pe=W(T);$(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,pe,Q,T.width,T.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,pe,Q,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,Q,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,le,i.RENDERBUFFER,I)}else{let te=T.textures;for(let ue=0;ue<te.length;ue++){let Q=te[ue],le=r.convert(Q.format,Q.colorSpace),pe=r.convert(Q.type),ee=y(Q.internalFormat,le,pe,Q.colorSpace),xe=W(T);V&&$(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,xe,ee,T.width,T.height):$(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,xe,ee,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,ee,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ke(I,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,I),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let te=n.get(T.depthTexture);te.__renderTarget=T,(!te.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),Y(T.depthTexture,0);let ue=te.__webglTexture,Q=W(T);if(T.depthTexture.format===No)$(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ue,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ue,0);else if(T.depthTexture.format===Qo)$(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ue,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ue,0);else throw new Error("Unknown depthTexture format")}function je(I){let T=n.get(I),V=I.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==I.depthTexture){let te=I.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),te){let ue=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,te.removeEventListener("dispose",ue)};te.addEventListener("dispose",ue),T.__depthDisposeCallback=ue}T.__boundDepthTexture=te}if(I.depthTexture&&!T.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");ke(T.__webglFramebuffer,I)}else if(V){T.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[te]),T.__webglDepthbuffer[te]===void 0)T.__webglDepthbuffer[te]=i.createRenderbuffer(),Ee(T.__webglDepthbuffer[te],I,!1);else{let ue=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=T.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,ue,i.RENDERBUFFER,Q)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),Ee(T.__webglDepthbuffer,I,!1);else{let te=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ue=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ue),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,ue)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function We(I,T,V){let te=n.get(I);T!==void 0&&Te(te.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&je(I)}function N(I){let T=I.texture,V=n.get(I),te=n.get(T);I.addEventListener("dispose",R);let ue=I.textures,Q=I.isWebGLCubeRenderTarget===!0,le=ue.length>1;if(le||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=T.version,o.memory.textures++),Q){V.__webglFramebuffer=[];for(let pe=0;pe<6;pe++)if(T.mipmaps&&T.mipmaps.length>0){V.__webglFramebuffer[pe]=[];for(let ee=0;ee<T.mipmaps.length;ee++)V.__webglFramebuffer[pe][ee]=i.createFramebuffer()}else V.__webglFramebuffer[pe]=i.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){V.__webglFramebuffer=[];for(let pe=0;pe<T.mipmaps.length;pe++)V.__webglFramebuffer[pe]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(le)for(let pe=0,ee=ue.length;pe<ee;pe++){let xe=n.get(ue[pe]);xe.__webglTexture===void 0&&(xe.__webglTexture=i.createTexture(),o.memory.textures++)}if(I.samples>0&&$(I)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let pe=0;pe<ue.length;pe++){let ee=ue[pe];V.__webglColorRenderbuffer[pe]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[pe]);let xe=r.convert(ee.format,ee.colorSpace),oe=r.convert(ee.type),Pe=y(ee.internalFormat,xe,oe,ee.colorSpace,I.isXRRenderTarget===!0),ze=W(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,ze,Pe,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,V.__webglColorRenderbuffer[pe])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),Ee(V.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Q){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),we(i.TEXTURE_CUBE_MAP,T);for(let pe=0;pe<6;pe++)if(T.mipmaps&&T.mipmaps.length>0)for(let ee=0;ee<T.mipmaps.length;ee++)Te(V.__webglFramebuffer[pe][ee],I,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,ee);else Te(V.__webglFramebuffer[pe],I,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0);d(T)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(le){for(let pe=0,ee=ue.length;pe<ee;pe++){let xe=ue[pe],oe=n.get(xe);t.bindTexture(i.TEXTURE_2D,oe.__webglTexture),we(i.TEXTURE_2D,xe),Te(V.__webglFramebuffer,I,xe,i.COLOR_ATTACHMENT0+pe,i.TEXTURE_2D,0),d(xe)&&p(i.TEXTURE_2D)}t.unbindTexture()}else{let pe=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(pe=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(pe,te.__webglTexture),we(pe,T),T.mipmaps&&T.mipmaps.length>0)for(let ee=0;ee<T.mipmaps.length;ee++)Te(V.__webglFramebuffer[ee],I,T,i.COLOR_ATTACHMENT0,pe,ee);else Te(V.__webglFramebuffer,I,T,i.COLOR_ATTACHMENT0,pe,0);d(T)&&p(pe),t.unbindTexture()}I.depthBuffer&&je(I)}function q(I){let T=I.textures;for(let V=0,te=T.length;V<te;V++){let ue=T[V];if(d(ue)){let Q=_(I),le=n.get(ue).__webglTexture;t.bindTexture(Q,le),p(Q),t.unbindTexture()}}}let H=[],E=[];function de(I){if(I.samples>0){if($(I)===!1){let T=I.textures,V=I.width,te=I.height,ue=i.COLOR_BUFFER_BIT,Q=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=n.get(I),pe=T.length>1;if(pe)for(let ee=0;ee<T.length;ee++)t.bindFramebuffer(i.FRAMEBUFFER,le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,le.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,le.__webglFramebuffer);for(let ee=0;ee<T.length;ee++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(ue|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(ue|=i.STENCIL_BUFFER_BIT)),pe){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,le.__webglColorRenderbuffer[ee]);let xe=n.get(T[ee]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,xe,0)}i.blitFramebuffer(0,0,V,te,0,0,V,te,ue,i.NEAREST),c===!0&&(H.length=0,E.length=0,H.push(i.COLOR_ATTACHMENT0+ee),I.depthBuffer&&I.resolveDepthBuffer===!1&&(H.push(Q),E.push(Q),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,E)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,H))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),pe)for(let ee=0;ee<T.length;ee++){t.bindFramebuffer(i.FRAMEBUFFER,le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.RENDERBUFFER,le.__webglColorRenderbuffer[ee]);let xe=n.get(T[ee]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.TEXTURE_2D,xe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,le.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&c){let T=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function W(I){return Math.min(s.maxSamples,I.samples)}function $(I){let T=n.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function X(I){let T=o.render.frame;h.get(I)!==T&&(h.set(I,T),I.update())}function ve(I,T){let V=I.colorSpace,te=I.format,ue=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||V!==On&&V!==Ui&&(Ft.getTransfer(V)===rn?(te!==Ni||ue!==Is)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),T}function ie(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=L,this.resetTextureUnits=F,this.setTexture2D=Y,this.setTexture2DArray=k,this.setTexture3D=ne,this.setTextureCube=Z,this.rebindTextures=We,this.setupRenderTarget=N,this.updateRenderTargetMipmap=q,this.updateMultisampleRenderTarget=de,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=Te,this.useMultisampledRTT=$}function Gb(i,e){function t(n,s=Ui){let r,o=Ft.getTransfer(s);if(n===Is)return i.UNSIGNED_BYTE;if(n===Ih)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ph)return i.UNSIGNED_SHORT_5_5_5_1;if(n===rd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===id)return i.BYTE;if(n===sd)return i.SHORT;if(n===$o)return i.UNSIGNED_SHORT;if(n===Ch)return i.INT;if(n===Ps)return i.UNSIGNED_INT;if(n===Yn)return i.FLOAT;if(n===Di)return i.HALF_FLOAT;if(n===od)return i.ALPHA;if(n===Ac)return i.RGB;if(n===Ni)return i.RGBA;if(n===ad)return i.LUMINANCE;if(n===cd)return i.LUMINANCE_ALPHA;if(n===No)return i.DEPTH_COMPONENT;if(n===Qo)return i.DEPTH_STENCIL;if(n===Lh)return i.RED;if(n===Dh)return i.RED_INTEGER;if(n===Ec)return i.RG;if(n===Nh)return i.RG_INTEGER;if(n===Uh)return i.RGBA_INTEGER;if(n===Rc||n===Cc||n===Ic||n===Pc)if(o===rn)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Rc)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Cc)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ic)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Pc)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Rc)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Cc)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ic)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Pc)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Fh||n===Bh||n===Oh||n===kh)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Fh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Bh)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Oh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===kh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===zh||n===Vh||n===Gh)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===zh||n===Vh)return o===rn?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Gh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Hh||n===Wh||n===Xh||n===qh||n===Yh||n===Zh||n===Kh||n===jh||n===$h||n===Jh||n===Qh||n===eu||n===tu||n===nu)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Hh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Wh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Xh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===qh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Yh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Zh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Kh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===jh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===$h)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Jh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Qh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===eu)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===tu)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===nu)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Lc||n===iu||n===su)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Lc)return o===rn?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===iu)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===su)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ld||n===ru||n===ou||n===au)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Lc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ru)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ou)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===au)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Jo?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Hb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Wb=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Ld=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new kn,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new _i({vertexShader:Hb,fragmentShader:Wb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new en(new us(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Dd=class extends js{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,f=null,m=null,g=null,x=new Ld,d=t.getContextAttributes(),p=null,_=null,y=[],v=[],S=new qe,M=null,R=new Ln;R.viewport=new Gt;let C=new Ln;C.viewport=new Gt;let w=[R,C],b=new gh,P=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ce){let Me=y[ce];return Me===void 0&&(Me=new Bo,y[ce]=Me),Me.getTargetRaySpace()},this.getControllerGrip=function(ce){let Me=y[ce];return Me===void 0&&(Me=new Bo,y[ce]=Me),Me.getGripSpace()},this.getHand=function(ce){let Me=y[ce];return Me===void 0&&(Me=new Bo,y[ce]=Me),Me.getHandSpace()};function L(ce){let Me=v.indexOf(ce.inputSource);if(Me===-1)return;let Te=y[Me];Te!==void 0&&(Te.update(ce.inputSource,ce.frame,l||o),Te.dispatchEvent({type:ce.type,data:ce.inputSource}))}function O(){s.removeEventListener("select",L),s.removeEventListener("selectstart",L),s.removeEventListener("selectend",L),s.removeEventListener("squeeze",L),s.removeEventListener("squeezestart",L),s.removeEventListener("squeezeend",L),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",Y);for(let ce=0;ce<y.length;ce++){let Me=v[ce];Me!==null&&(v[ce]=null,y[ce].disconnect(Me))}P=null,F=null,x.reset(),e.setRenderTarget(p),m=null,f=null,u=null,s=null,_=null,Be.stop(),n.isPresenting=!1,e.setPixelRatio(M),e.setSize(S.width,S.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ce){r=ce,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ce){a=ce,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(ce){l=ce},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(ce){if(s=ce,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",L),s.addEventListener("selectstart",L),s.addEventListener("selectend",L),s.addEventListener("squeeze",L),s.addEventListener("squeezestart",L),s.addEventListener("squeezeend",L),s.addEventListener("end",O),s.addEventListener("inputsourceschange",Y),d.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(S),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let Te=null,Ee=null,ke=null;d.depth&&(ke=d.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Te=d.stencil?Qo:No,Ee=d.stencil?Jo:Ps);let je={colorFormat:t.RGBA8,depthFormat:ke,scaleFactor:r};u=new XRWebGLBinding(s,t),f=u.createProjectionLayer(je),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),_=new xi(f.textureWidth,f.textureHeight,{format:Ni,type:Is,depthTexture:new Vr(f.textureWidth,f.textureHeight,Ee,void 0,void 0,void 0,void 0,void 0,void 0,Te),stencilBuffer:d.stencil,colorSpace:e.outputColorSpace,samples:d.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let Te={antialias:d.antialias,alpha:!0,depth:d.depth,stencil:d.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,Te),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),_=new xi(m.framebufferWidth,m.framebufferHeight,{format:Ni,type:Is,colorSpace:e.outputColorSpace,stencilBuffer:d.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),Be.setContext(s),Be.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function Y(ce){for(let Me=0;Me<ce.removed.length;Me++){let Te=ce.removed[Me],Ee=v.indexOf(Te);Ee>=0&&(v[Ee]=null,y[Ee].disconnect(Te))}for(let Me=0;Me<ce.added.length;Me++){let Te=ce.added[Me],Ee=v.indexOf(Te);if(Ee===-1){for(let je=0;je<y.length;je++)if(je>=v.length){v.push(Te),Ee=je;break}else if(v[je]===null){v[je]=Te,Ee=je;break}if(Ee===-1)break}let ke=y[Ee];ke&&ke.connect(Te)}}let k=new G,ne=new G;function Z(ce,Me,Te){k.setFromMatrixPosition(Me.matrixWorld),ne.setFromMatrixPosition(Te.matrixWorld);let Ee=k.distanceTo(ne),ke=Me.projectionMatrix.elements,je=Te.projectionMatrix.elements,We=ke[14]/(ke[10]-1),N=ke[14]/(ke[10]+1),q=(ke[9]+1)/ke[5],H=(ke[9]-1)/ke[5],E=(ke[8]-1)/ke[0],de=(je[8]+1)/je[0],W=We*E,$=We*de,X=Ee/(-E+de),ve=X*-E;if(Me.matrixWorld.decompose(ce.position,ce.quaternion,ce.scale),ce.translateX(ve),ce.translateZ(X),ce.matrixWorld.compose(ce.position,ce.quaternion,ce.scale),ce.matrixWorldInverse.copy(ce.matrixWorld).invert(),ke[10]===-1)ce.projectionMatrix.copy(Me.projectionMatrix),ce.projectionMatrixInverse.copy(Me.projectionMatrixInverse);else{let ie=We+X,I=N+X,T=W-ve,V=$+(Ee-ve),te=q*N/I*ie,ue=H*N/I*ie;ce.projectionMatrix.makePerspective(T,V,te,ue,ie,I),ce.projectionMatrixInverse.copy(ce.projectionMatrix).invert()}}function ge(ce,Me){Me===null?ce.matrixWorld.copy(ce.matrix):ce.matrixWorld.multiplyMatrices(Me.matrixWorld,ce.matrix),ce.matrixWorldInverse.copy(ce.matrixWorld).invert()}this.updateCamera=function(ce){if(s===null)return;let Me=ce.near,Te=ce.far;x.texture!==null&&(x.depthNear>0&&(Me=x.depthNear),x.depthFar>0&&(Te=x.depthFar)),b.near=C.near=R.near=Me,b.far=C.far=R.far=Te,(P!==b.near||F!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),P=b.near,F=b.far),R.layers.mask=ce.layers.mask|2,C.layers.mask=ce.layers.mask|4,b.layers.mask=R.layers.mask|C.layers.mask;let Ee=ce.parent,ke=b.cameras;ge(b,Ee);for(let je=0;je<ke.length;je++)ge(ke[je],Ee);ke.length===2?Z(b,R,C):b.projectionMatrix.copy(R.projectionMatrix),J(ce,b,Ee)};function J(ce,Me,Te){Te===null?ce.matrix.copy(Me.matrixWorld):(ce.matrix.copy(Te.matrixWorld),ce.matrix.invert(),ce.matrix.multiply(Me.matrixWorld)),ce.matrix.decompose(ce.position,ce.quaternion,ce.scale),ce.updateMatrixWorld(!0),ce.projectionMatrix.copy(Me.projectionMatrix),ce.projectionMatrixInverse.copy(Me.projectionMatrixInverse),ce.isPerspectiveCamera&&(ce.fov=Br*2*Math.atan(1/ce.projectionMatrix.elements[5]),ce.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(f===null&&m===null))return c},this.setFoveation=function(ce){c=ce,f!==null&&(f.fixedFoveation=ce),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=ce)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(b)};let fe=null;function we(ce,Me){if(h=Me.getViewerPose(l||o),g=Me,h!==null){let Te=h.views;m!==null&&(e.setRenderTargetFramebuffer(_,m.framebuffer),e.setRenderTarget(_));let Ee=!1;Te.length!==b.cameras.length&&(b.cameras.length=0,Ee=!0);for(let We=0;We<Te.length;We++){let N=Te[We],q=null;if(m!==null)q=m.getViewport(N);else{let E=u.getViewSubImage(f,N);q=E.viewport,We===0&&(e.setRenderTargetTextures(_,E.colorTexture,E.depthStencilTexture),e.setRenderTarget(_))}let H=w[We];H===void 0&&(H=new Ln,H.layers.enable(We),H.viewport=new Gt,w[We]=H),H.matrix.fromArray(N.transform.matrix),H.matrix.decompose(H.position,H.quaternion,H.scale),H.projectionMatrix.fromArray(N.projectionMatrix),H.projectionMatrixInverse.copy(H.projectionMatrix).invert(),H.viewport.set(q.x,q.y,q.width,q.height),We===0&&(b.matrix.copy(H.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),Ee===!0&&b.cameras.push(H)}let ke=s.enabledFeatures;if(ke&&ke.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&u){let We=u.getDepthInformation(Te[0]);We&&We.isValid&&We.texture&&x.init(e,We,s.renderState)}}for(let Te=0;Te<y.length;Te++){let Ee=v[Te],ke=y[Te];Ee!==null&&ke!==void 0&&ke.update(Ee,Me,l||o)}fe&&fe(ce,Me),Me.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Me}),g=null}let Be=new Mg;Be.setAnimationLoop(we),this.setAnimationLoop=function(ce){fe=ce},this.dispose=function(){}}},Jr=new Zi,Xb=new st;function qb(i,e){function t(d,p){d.matrixAutoUpdate===!0&&d.updateMatrix(),p.value.copy(d.matrix)}function n(d,p){p.color.getRGB(d.fogColor.value,md(i)),p.isFog?(d.fogNear.value=p.near,d.fogFar.value=p.far):p.isFogExp2&&(d.fogDensity.value=p.density)}function s(d,p,_,y,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(d,p):p.isMeshToonMaterial?(r(d,p),u(d,p)):p.isMeshPhongMaterial?(r(d,p),h(d,p)):p.isMeshStandardMaterial?(r(d,p),f(d,p),p.isMeshPhysicalMaterial&&m(d,p,v)):p.isMeshMatcapMaterial?(r(d,p),g(d,p)):p.isMeshDepthMaterial?r(d,p):p.isMeshDistanceMaterial?(r(d,p),x(d,p)):p.isMeshNormalMaterial?r(d,p):p.isLineBasicMaterial?(o(d,p),p.isLineDashedMaterial&&a(d,p)):p.isPointsMaterial?c(d,p,_,y):p.isSpriteMaterial?l(d,p):p.isShadowMaterial?(d.color.value.copy(p.color),d.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(d,p){d.opacity.value=p.opacity,p.color&&d.diffuse.value.copy(p.color),p.emissive&&d.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(d.map.value=p.map,t(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,t(p.alphaMap,d.alphaMapTransform)),p.bumpMap&&(d.bumpMap.value=p.bumpMap,t(p.bumpMap,d.bumpMapTransform),d.bumpScale.value=p.bumpScale,p.side===Kn&&(d.bumpScale.value*=-1)),p.normalMap&&(d.normalMap.value=p.normalMap,t(p.normalMap,d.normalMapTransform),d.normalScale.value.copy(p.normalScale),p.side===Kn&&d.normalScale.value.negate()),p.displacementMap&&(d.displacementMap.value=p.displacementMap,t(p.displacementMap,d.displacementMapTransform),d.displacementScale.value=p.displacementScale,d.displacementBias.value=p.displacementBias),p.emissiveMap&&(d.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,d.emissiveMapTransform)),p.specularMap&&(d.specularMap.value=p.specularMap,t(p.specularMap,d.specularMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest);let _=e.get(p),y=_.envMap,v=_.envMapRotation;y&&(d.envMap.value=y,Jr.copy(v),Jr.x*=-1,Jr.y*=-1,Jr.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Jr.y*=-1,Jr.z*=-1),d.envMapRotation.value.setFromMatrix4(Xb.makeRotationFromEuler(Jr)),d.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,d.reflectivity.value=p.reflectivity,d.ior.value=p.ior,d.refractionRatio.value=p.refractionRatio),p.lightMap&&(d.lightMap.value=p.lightMap,d.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,d.lightMapTransform)),p.aoMap&&(d.aoMap.value=p.aoMap,d.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,d.aoMapTransform))}function o(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,p.map&&(d.map.value=p.map,t(p.map,d.mapTransform))}function a(d,p){d.dashSize.value=p.dashSize,d.totalSize.value=p.dashSize+p.gapSize,d.scale.value=p.scale}function c(d,p,_,y){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.size.value=p.size*_,d.scale.value=y*.5,p.map&&(d.map.value=p.map,t(p.map,d.uvTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,t(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function l(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.rotation.value=p.rotation,p.map&&(d.map.value=p.map,t(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,t(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function h(d,p){d.specular.value.copy(p.specular),d.shininess.value=Math.max(p.shininess,1e-4)}function u(d,p){p.gradientMap&&(d.gradientMap.value=p.gradientMap)}function f(d,p){d.metalness.value=p.metalness,p.metalnessMap&&(d.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,d.metalnessMapTransform)),d.roughness.value=p.roughness,p.roughnessMap&&(d.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,d.roughnessMapTransform)),p.envMap&&(d.envMapIntensity.value=p.envMapIntensity)}function m(d,p,_){d.ior.value=p.ior,p.sheen>0&&(d.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),d.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(d.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,d.sheenColorMapTransform)),p.sheenRoughnessMap&&(d.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,d.sheenRoughnessMapTransform))),p.clearcoat>0&&(d.clearcoat.value=p.clearcoat,d.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(d.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,d.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(d.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Kn&&d.clearcoatNormalScale.value.negate())),p.dispersion>0&&(d.dispersion.value=p.dispersion),p.iridescence>0&&(d.iridescence.value=p.iridescence,d.iridescenceIOR.value=p.iridescenceIOR,d.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(d.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,d.iridescenceMapTransform)),p.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),p.transmission>0&&(d.transmission.value=p.transmission,d.transmissionSamplerMap.value=_.texture,d.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(d.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,d.transmissionMapTransform)),d.thickness.value=p.thickness,p.thicknessMap&&(d.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=p.attenuationDistance,d.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(d.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(d.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=p.specularIntensity,d.specularColor.value.copy(p.specularColor),p.specularColorMap&&(d.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,d.specularColorMapTransform)),p.specularIntensityMap&&(d.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,d.specularIntensityMapTransform))}function g(d,p){p.matcap&&(d.matcap.value=p.matcap)}function x(d,p){let _=e.get(p).light;d.referencePosition.value.setFromMatrixPosition(_.matrixWorld),d.nearDistance.value=_.shadow.camera.near,d.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Yb(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(_,y){let v=y.program;n.uniformBlockBinding(_,v)}function l(_,y){let v=s[_.id];v===void 0&&(g(_),v=h(_),s[_.id]=v,_.addEventListener("dispose",d));let S=y.program;n.updateUBOMapping(_,S);let M=e.render.frame;r[_.id]!==M&&(f(_),r[_.id]=M)}function h(_){let y=u();_.__bindingPointIndex=y;let v=i.createBuffer(),S=_.__size,M=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,S,M),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,v),v}function u(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(_){let y=s[_.id],v=_.uniforms,S=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let M=0,R=v.length;M<R;M++){let C=Array.isArray(v[M])?v[M]:[v[M]];for(let w=0,b=C.length;w<b;w++){let P=C[w];if(m(P,M,w,S)===!0){let F=P.__offset,L=Array.isArray(P.value)?P.value:[P.value],O=0;for(let Y=0;Y<L.length;Y++){let k=L[Y],ne=x(k);typeof k=="number"||typeof k=="boolean"?(P.__data[0]=k,i.bufferSubData(i.UNIFORM_BUFFER,F+O,P.__data)):k.isMatrix3?(P.__data[0]=k.elements[0],P.__data[1]=k.elements[1],P.__data[2]=k.elements[2],P.__data[3]=0,P.__data[4]=k.elements[3],P.__data[5]=k.elements[4],P.__data[6]=k.elements[5],P.__data[7]=0,P.__data[8]=k.elements[6],P.__data[9]=k.elements[7],P.__data[10]=k.elements[8],P.__data[11]=0):(k.toArray(P.__data,O),O+=ne.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,F,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(_,y,v,S){let M=_.value,R=y+"_"+v;if(S[R]===void 0)return typeof M=="number"||typeof M=="boolean"?S[R]=M:S[R]=M.clone(),!0;{let C=S[R];if(typeof M=="number"||typeof M=="boolean"){if(C!==M)return S[R]=M,!0}else if(C.equals(M)===!1)return C.copy(M),!0}return!1}function g(_){let y=_.uniforms,v=0,S=16;for(let R=0,C=y.length;R<C;R++){let w=Array.isArray(y[R])?y[R]:[y[R]];for(let b=0,P=w.length;b<P;b++){let F=w[b],L=Array.isArray(F.value)?F.value:[F.value];for(let O=0,Y=L.length;O<Y;O++){let k=L[O],ne=x(k),Z=v%S,ge=Z%ne.boundary,J=Z+ge;v+=ge,J!==0&&S-J<ne.storage&&(v+=S-J),F.__data=new Float32Array(ne.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=v,v+=ne.storage}}}let M=v%S;return M>0&&(v+=S-M),_.__size=v,_.__cache={},this}function x(_){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=48,y.storage=48):_.isMatrix4?(y.boundary=64,y.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),y}function d(_){let y=_.target;y.removeEventListener("dispose",d);let v=o.indexOf(y.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function p(){for(let _ in s)i.deleteBuffer(s[_]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}var du=class{constructor(e={}){let{canvas:t=Vm(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=o;let g=new Uint32Array(4),x=new Int32Array(4),d=null,p=null,_=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ps,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let v=this,S=!1;this._outputColorSpace=ln;let M=0,R=0,C=null,w=-1,b=null,P=new Gt,F=new Gt,L=null,O=new $e(0),Y=0,k=t.width,ne=t.height,Z=1,ge=null,J=null,fe=new Gt(0,0,k,ne),we=new Gt(0,0,k,ne),Be=!1,ce=new Ts,Me=!1,Te=!1,Ee=new st,ke=new st,je=new G,We=new Gt,N={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},q=!1;function H(){return C===null?Z:1}let E=n;function de(D,re){return t.getContext(D,re)}try{let D={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"175"}`),t.addEventListener("webglcontextlost",Ae,!1),t.addEventListener("webglcontextrestored",Ne,!1),t.addEventListener("webglcontextcreationerror",Ve,!1),E===null){let re="webgl2";if(E=de(re,D),E===null)throw de(re)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(D){throw console.error("THREE.WebGLRenderer: "+D.message),D}let W,$,X,ve,ie,I,T,V,te,ue,Q,le,pe,ee,xe,oe,Pe,ze,Ye,Oe,it,et,pt,K;function Le(){W=new u2(E),W.init(),et=new Gb(E,W),$=new s2(E,W,e,et),X=new zb(E,W),$.reverseDepthBuffer&&f&&X.buffers.depth.setReversed(!0),ve=new p2(E),ie=new Eb,I=new Vb(E,W,X,ie,$,et,ve),T=new o2(v),V=new h2(v),te=new y_(E),pt=new n2(E,te),ue=new f2(E,te,ve,pt),Q=new g2(E,ue,te,ve),Ye=new m2(E,$,I),oe=new r2(ie),le=new Ab(v,T,V,W,$,pt,oe),pe=new qb(v,ie),ee=new Cb,xe=new Ub(W),ze=new t2(v,T,V,X,Q,m,c),Pe=new Ob(v,Q,$),K=new Yb(E,ve,$,X),Oe=new i2(E,W,ve),it=new d2(E,W,ve),ve.programs=le.programs,v.capabilities=$,v.extensions=W,v.properties=ie,v.renderLists=ee,v.shadowMap=Pe,v.state=X,v.info=ve}Le();let ye=new Dd(v,E);this.xr=ye,this.getContext=function(){return E},this.getContextAttributes=function(){return E.getContextAttributes()},this.forceContextLoss=function(){let D=W.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){let D=W.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return Z},this.setPixelRatio=function(D){D!==void 0&&(Z=D,this.setSize(k,ne,!1))},this.getSize=function(D){return D.set(k,ne)},this.setSize=function(D,re,_e=!0){if(ye.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=D,ne=re,t.width=Math.floor(D*Z),t.height=Math.floor(re*Z),_e===!0&&(t.style.width=D+"px",t.style.height=re+"px"),this.setViewport(0,0,D,re)},this.getDrawingBufferSize=function(D){return D.set(k*Z,ne*Z).floor()},this.setDrawingBufferSize=function(D,re,_e){k=D,ne=re,Z=_e,t.width=Math.floor(D*_e),t.height=Math.floor(re*_e),this.setViewport(0,0,D,re)},this.getCurrentViewport=function(D){return D.copy(P)},this.getViewport=function(D){return D.copy(fe)},this.setViewport=function(D,re,_e,be){D.isVector4?fe.set(D.x,D.y,D.z,D.w):fe.set(D,re,_e,be),X.viewport(P.copy(fe).multiplyScalar(Z).round())},this.getScissor=function(D){return D.copy(we)},this.setScissor=function(D,re,_e,be){D.isVector4?we.set(D.x,D.y,D.z,D.w):we.set(D,re,_e,be),X.scissor(F.copy(we).multiplyScalar(Z).round())},this.getScissorTest=function(){return Be},this.setScissorTest=function(D){X.setScissorTest(Be=D)},this.setOpaqueSort=function(D){ge=D},this.setTransparentSort=function(D){J=D},this.getClearColor=function(D){return D.copy(ze.getClearColor())},this.setClearColor=function(){ze.setClearColor(...arguments)},this.getClearAlpha=function(){return ze.getClearAlpha()},this.setClearAlpha=function(){ze.setClearAlpha(...arguments)},this.clear=function(D=!0,re=!0,_e=!0){let be=0;if(D){let ae=!1;if(C!==null){let Ge=C.texture.format;ae=Ge===Uh||Ge===Nh||Ge===Dh}if(ae){let Ge=C.texture.type,Ze=Ge===Is||Ge===Ps||Ge===$o||Ge===Jo||Ge===Ih||Ge===Ph,Qe=ze.getClearColor(),Je=ze.getClearAlpha(),vt=Qe.r,gt=Qe.g,ot=Qe.b;Ze?(g[0]=vt,g[1]=gt,g[2]=ot,g[3]=Je,E.clearBufferuiv(E.COLOR,0,g)):(x[0]=vt,x[1]=gt,x[2]=ot,x[3]=Je,E.clearBufferiv(E.COLOR,0,x))}else be|=E.COLOR_BUFFER_BIT}re&&(be|=E.DEPTH_BUFFER_BIT),_e&&(be|=E.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),E.clear(be)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Ae,!1),t.removeEventListener("webglcontextrestored",Ne,!1),t.removeEventListener("webglcontextcreationerror",Ve,!1),ze.dispose(),ee.dispose(),xe.dispose(),ie.dispose(),T.dispose(),V.dispose(),Q.dispose(),pt.dispose(),K.dispose(),le.dispose(),ye.dispose(),ye.removeEventListener("sessionstart",$t),ye.removeEventListener("sessionend",Xt),mt.stop()};function Ae(D){D.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),S=!0}function Ne(){console.log("THREE.WebGLRenderer: Context Restored."),S=!1;let D=ve.autoReset,re=Pe.enabled,_e=Pe.autoUpdate,be=Pe.needsUpdate,ae=Pe.type;Le(),ve.autoReset=D,Pe.enabled=re,Pe.autoUpdate=_e,Pe.needsUpdate=be,Pe.type=ae}function Ve(D){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function ct(D){let re=D.target;re.removeEventListener("dispose",ct),nn(re)}function nn(D){Ue(D),ie.remove(D)}function Ue(D){let re=ie.get(D).programs;re!==void 0&&(re.forEach(function(_e){le.releaseProgram(_e)}),D.isShaderMaterial&&le.releaseShaderCache(D))}this.renderBufferDirect=function(D,re,_e,be,ae,Ge){re===null&&(re=N);let Ze=ae.isMesh&&ae.matrixWorld.determinant()<0,Qe=vs(D,re,_e,be,ae);X.setMaterial(be,Ze);let Je=_e.index,vt=1;if(be.wireframe===!0){if(Je=ue.getWireframeAttribute(_e),Je===void 0)return;vt=2}let gt=_e.drawRange,ot=_e.attributes.position,kt=gt.start*vt,qt=(gt.start+gt.count)*vt;Ge!==null&&(kt=Math.max(kt,Ge.start*vt),qt=Math.min(qt,(Ge.start+Ge.count)*vt)),Je!==null?(kt=Math.max(kt,0),qt=Math.min(qt,Je.count)):ot!=null&&(kt=Math.max(kt,0),qt=Math.min(qt,ot.count));let mn=qt-kt;if(mn<0||mn===1/0)return;pt.setup(ae,be,Qe,_e,Je);let fn,zt=Oe;if(Je!==null&&(fn=te.get(Je),zt=it,zt.setIndex(fn)),ae.isMesh)be.wireframe===!0?(X.setLineWidth(be.wireframeLinewidth*H()),zt.setMode(E.LINES)):zt.setMode(E.TRIANGLES);else if(ae.isLine){let ht=be.linewidth;ht===void 0&&(ht=1),X.setLineWidth(ht*H()),ae.isLineSegments?zt.setMode(E.LINES):ae.isLineLoop?zt.setMode(E.LINE_LOOP):zt.setMode(E.LINE_STRIP)}else ae.isPoints?zt.setMode(E.POINTS):ae.isSprite&&zt.setMode(E.TRIANGLES);if(ae.isBatchedMesh)if(ae._multiDrawInstances!==null)Fc("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),zt.renderMultiDrawInstances(ae._multiDrawStarts,ae._multiDrawCounts,ae._multiDrawCount,ae._multiDrawInstances);else if(W.get("WEBGL_multi_draw"))zt.renderMultiDraw(ae._multiDrawStarts,ae._multiDrawCounts,ae._multiDrawCount);else{let ht=ae._multiDrawStarts,Sn=ae._multiDrawCounts,Yt=ae._multiDrawCount,Ci=Je?te.get(Je).bytesPerElement:1,Os=ie.get(be).currentProgram.getUniforms();for(let Wn=0;Wn<Yt;Wn++)Os.setValue(E,"_gl_DrawID",Wn),zt.render(ht[Wn]/Ci,Sn[Wn])}else if(ae.isInstancedMesh)zt.renderInstances(kt,mn,ae.count);else if(_e.isInstancedBufferGeometry){let ht=_e._maxInstanceCount!==void 0?_e._maxInstanceCount:1/0,Sn=Math.min(_e.instanceCount,ht);zt.renderInstances(kt,mn,Sn)}else zt.render(kt,mn)};function He(D,re,_e){D.transparent===!0&&D.side===Cn&&D.forceSinglePass===!1?(D.side=Kn,D.needsUpdate=!0,si(D,re,_e),D.side=hs,D.needsUpdate=!0,si(D,re,_e),D.side=Cn):si(D,re,_e)}this.compile=function(D,re,_e=null){_e===null&&(_e=D),p=xe.get(_e),p.init(re),y.push(p),_e.traverseVisible(function(ae){ae.isLight&&ae.layers.test(re.layers)&&(p.pushLight(ae),ae.castShadow&&p.pushShadow(ae))}),D!==_e&&D.traverseVisible(function(ae){ae.isLight&&ae.layers.test(re.layers)&&(p.pushLight(ae),ae.castShadow&&p.pushShadow(ae))}),p.setupLights();let be=new Set;return D.traverse(function(ae){if(!(ae.isMesh||ae.isPoints||ae.isLine||ae.isSprite))return;let Ge=ae.material;if(Ge)if(Array.isArray(Ge))for(let Ze=0;Ze<Ge.length;Ze++){let Qe=Ge[Ze];He(Qe,_e,ae),be.add(Qe)}else He(Ge,_e,ae),be.add(Ge)}),p=y.pop(),be},this.compileAsync=function(D,re,_e=null){let be=this.compile(D,re,_e);return new Promise(ae=>{function Ge(){if(be.forEach(function(Ze){ie.get(Ze).currentProgram.isReady()&&be.delete(Ze)}),be.size===0){ae(D);return}setTimeout(Ge,10)}W.get("KHR_parallel_shader_compile")!==null?Ge():setTimeout(Ge,10)})};let ut=null;function lt(D){ut&&ut(D)}function $t(){mt.stop()}function Xt(){mt.start()}let mt=new Mg;mt.setAnimationLoop(lt),typeof self<"u"&&mt.setContext(self),this.setAnimationLoop=function(D){ut=D,ye.setAnimationLoop(D),D===null?mt.stop():mt.start()},ye.addEventListener("sessionstart",$t),ye.addEventListener("sessionend",Xt),this.render=function(D,re){if(re!==void 0&&re.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),re.parent===null&&re.matrixWorldAutoUpdate===!0&&re.updateMatrixWorld(),ye.enabled===!0&&ye.isPresenting===!0&&(ye.cameraAutoUpdate===!0&&ye.updateCamera(re),re=ye.getCamera()),D.isScene===!0&&D.onBeforeRender(v,D,re,C),p=xe.get(D,y.length),p.init(re),y.push(p),ke.multiplyMatrices(re.projectionMatrix,re.matrixWorldInverse),ce.setFromProjectionMatrix(ke),Te=this.localClippingEnabled,Me=oe.init(this.clippingPlanes,Te),d=ee.get(D,_.length),d.init(),_.push(d),ye.enabled===!0&&ye.isPresenting===!0){let Ge=v.xr.getDepthSensingMesh();Ge!==null&&Et(Ge,re,-1/0,v.sortObjects)}Et(D,re,0,v.sortObjects),d.finish(),v.sortObjects===!0&&d.sort(ge,J),q=ye.enabled===!1||ye.isPresenting===!1||ye.hasDepthSensing()===!1,q&&ze.addToRenderList(d,D),this.info.render.frame++,Me===!0&&oe.beginShadows();let _e=p.state.shadowsArray;Pe.render(_e,D,re),Me===!0&&oe.endShadows(),this.info.autoReset===!0&&this.info.reset();let be=d.opaque,ae=d.transmissive;if(p.setupLights(),re.isArrayCamera){let Ge=re.cameras;if(ae.length>0)for(let Ze=0,Qe=Ge.length;Ze<Qe;Ze++){let Je=Ge[Ze];ii(be,ae,D,Je)}q&&ze.render(D);for(let Ze=0,Qe=Ge.length;Ze<Qe;Ze++){let Je=Ge[Ze];Jt(d,D,Je,Je.viewport)}}else ae.length>0&&ii(be,ae,D,re),q&&ze.render(D),Jt(d,D,re);C!==null&&R===0&&(I.updateMultisampleRenderTarget(C),I.updateRenderTargetMipmap(C)),D.isScene===!0&&D.onAfterRender(v,D,re),pt.resetDefaultState(),w=-1,b=null,y.pop(),y.length>0?(p=y[y.length-1],Me===!0&&oe.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,_.pop(),_.length>0?d=_[_.length-1]:d=null};function Et(D,re,_e,be){if(D.visible===!1)return;if(D.layers.test(re.layers)){if(D.isGroup)_e=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(re);else if(D.isLight)p.pushLight(D),D.castShadow&&p.pushShadow(D);else if(D.isSprite){if(!D.frustumCulled||ce.intersectsSprite(D)){be&&We.setFromMatrixPosition(D.matrixWorld).applyMatrix4(ke);let Ze=Q.update(D),Qe=D.material;Qe.visible&&d.push(D,Ze,Qe,_e,We.z,null)}}else if((D.isMesh||D.isLine||D.isPoints)&&(!D.frustumCulled||ce.intersectsObject(D))){let Ze=Q.update(D),Qe=D.material;if(be&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),We.copy(D.boundingSphere.center)):(Ze.boundingSphere===null&&Ze.computeBoundingSphere(),We.copy(Ze.boundingSphere.center)),We.applyMatrix4(D.matrixWorld).applyMatrix4(ke)),Array.isArray(Qe)){let Je=Ze.groups;for(let vt=0,gt=Je.length;vt<gt;vt++){let ot=Je[vt],kt=Qe[ot.materialIndex];kt&&kt.visible&&d.push(D,Ze,kt,_e,We.z,ot)}}else Qe.visible&&d.push(D,Ze,Qe,_e,We.z,null)}}let Ge=D.children;for(let Ze=0,Qe=Ge.length;Ze<Qe;Ze++)Et(Ge[Ze],re,_e,be)}function Jt(D,re,_e,be){let ae=D.opaque,Ge=D.transmissive,Ze=D.transparent;p.setupLightsView(_e),Me===!0&&oe.setGlobalState(v.clippingPlanes,_e),be&&X.viewport(P.copy(be)),ae.length>0&&$n(ae,re,_e),Ge.length>0&&$n(Ge,re,_e),Ze.length>0&&$n(Ze,re,_e),X.buffers.depth.setTest(!0),X.buffers.depth.setMask(!0),X.buffers.color.setMask(!0),X.setPolygonOffset(!1)}function ii(D,re,_e,be){if((_e.isScene===!0?_e.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[be.id]===void 0&&(p.state.transmissionRenderTarget[be.id]=new xi(1,1,{generateMipmaps:!0,type:W.has("EXT_color_buffer_half_float")||W.has("EXT_color_buffer_float")?Di:Is,minFilter:Ki,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ft.workingColorSpace}));let Ge=p.state.transmissionRenderTarget[be.id],Ze=be.viewport||P;Ge.setSize(Ze.z*v.transmissionResolutionScale,Ze.w*v.transmissionResolutionScale);let Qe=v.getRenderTarget();v.setRenderTarget(Ge),v.getClearColor(O),Y=v.getClearAlpha(),Y<1&&v.setClearColor(16777215,.5),v.clear(),q&&ze.render(_e);let Je=v.toneMapping;v.toneMapping=ps;let vt=be.viewport;if(be.viewport!==void 0&&(be.viewport=void 0),p.setupLightsView(be),Me===!0&&oe.setGlobalState(v.clippingPlanes,be),$n(D,_e,be),I.updateMultisampleRenderTarget(Ge),I.updateRenderTargetMipmap(Ge),W.has("WEBGL_multisampled_render_to_texture")===!1){let gt=!1;for(let ot=0,kt=re.length;ot<kt;ot++){let qt=re[ot],mn=qt.object,fn=qt.geometry,zt=qt.material,ht=qt.group;if(zt.side===Cn&&mn.layers.test(be.layers)){let Sn=zt.side;zt.side=Kn,zt.needsUpdate=!0,Jn(mn,_e,be,fn,zt,ht),zt.side=Sn,zt.needsUpdate=!0,gt=!0}}gt===!0&&(I.updateMultisampleRenderTarget(Ge),I.updateRenderTargetMipmap(Ge))}v.setRenderTarget(Qe),v.setClearColor(O,Y),vt!==void 0&&(be.viewport=vt),v.toneMapping=Je}function $n(D,re,_e){let be=re.isScene===!0?re.overrideMaterial:null;for(let ae=0,Ge=D.length;ae<Ge;ae++){let Ze=D[ae],Qe=Ze.object,Je=Ze.geometry,vt=Ze.group,gt=Ze.material;gt.allowOverride===!0&&be!==null&&(gt=be),Qe.layers.test(_e.layers)&&Jn(Qe,re,_e,Je,gt,vt)}}function Jn(D,re,_e,be,ae,Ge){D.onBeforeRender(v,re,_e,be,ae,Ge),D.modelViewMatrix.multiplyMatrices(_e.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),ae.onBeforeRender(v,re,_e,be,D,Ge),ae.transparent===!0&&ae.side===Cn&&ae.forceSinglePass===!1?(ae.side=Kn,ae.needsUpdate=!0,v.renderBufferDirect(_e,re,be,ae,D,Ge),ae.side=hs,ae.needsUpdate=!0,v.renderBufferDirect(_e,re,be,ae,D,Ge),ae.side=Cn):v.renderBufferDirect(_e,re,be,ae,D,Ge),D.onAfterRender(v,re,_e,be,ae,Ge)}function si(D,re,_e){re.isScene!==!0&&(re=N);let be=ie.get(D),ae=p.state.lights,Ge=p.state.shadowsArray,Ze=ae.state.version,Qe=le.getParameters(D,ae.state,Ge,re,_e),Je=le.getProgramCacheKey(Qe),vt=be.programs;be.environment=D.isMeshStandardMaterial?re.environment:null,be.fog=re.fog,be.envMap=(D.isMeshStandardMaterial?V:T).get(D.envMap||be.environment),be.envMapRotation=be.environment!==null&&D.envMap===null?re.environmentRotation:D.envMapRotation,vt===void 0&&(D.addEventListener("dispose",ct),vt=new Map,be.programs=vt);let gt=vt.get(Je);if(gt!==void 0){if(be.currentProgram===gt&&be.lightsStateVersion===Ze)return Hn(D,Qe),gt}else Qe.uniforms=le.getUniforms(D),D.onBeforeCompile(Qe,v),gt=le.acquireProgram(Qe,Je),vt.set(Je,gt),be.uniforms=Qe.uniforms;let ot=be.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(ot.clippingPlanes=oe.uniform),Hn(D,Qe),be.needsLights=Rt(D),be.lightsStateVersion=Ze,be.needsLights&&(ot.ambientLightColor.value=ae.state.ambient,ot.lightProbe.value=ae.state.probe,ot.directionalLights.value=ae.state.directional,ot.directionalLightShadows.value=ae.state.directionalShadow,ot.spotLights.value=ae.state.spot,ot.spotLightShadows.value=ae.state.spotShadow,ot.rectAreaLights.value=ae.state.rectArea,ot.ltc_1.value=ae.state.rectAreaLTC1,ot.ltc_2.value=ae.state.rectAreaLTC2,ot.pointLights.value=ae.state.point,ot.pointLightShadows.value=ae.state.pointShadow,ot.hemisphereLights.value=ae.state.hemi,ot.directionalShadowMap.value=ae.state.directionalShadowMap,ot.directionalShadowMatrix.value=ae.state.directionalShadowMatrix,ot.spotShadowMap.value=ae.state.spotShadowMap,ot.spotLightMatrix.value=ae.state.spotLightMatrix,ot.spotLightMap.value=ae.state.spotLightMap,ot.pointShadowMap.value=ae.state.pointShadowMap,ot.pointShadowMatrix.value=ae.state.pointShadowMatrix),be.currentProgram=gt,be.uniformsList=null,gt}function Ri(D){if(D.uniformsList===null){let re=D.currentProgram.getUniforms();D.uniformsList=ia.seqWithValue(re.seq,D.uniforms)}return D.uniformsList}function Hn(D,re){let _e=ie.get(D);_e.outputColorSpace=re.outputColorSpace,_e.batching=re.batching,_e.batchingColor=re.batchingColor,_e.instancing=re.instancing,_e.instancingColor=re.instancingColor,_e.instancingMorph=re.instancingMorph,_e.skinning=re.skinning,_e.morphTargets=re.morphTargets,_e.morphNormals=re.morphNormals,_e.morphColors=re.morphColors,_e.morphTargetsCount=re.morphTargetsCount,_e.numClippingPlanes=re.numClippingPlanes,_e.numIntersection=re.numClipIntersection,_e.vertexAlphas=re.vertexAlphas,_e.vertexTangents=re.vertexTangents,_e.toneMapping=re.toneMapping}function vs(D,re,_e,be,ae){re.isScene!==!0&&(re=N),I.resetTextureUnits();let Ge=re.fog,Ze=be.isMeshStandardMaterial?re.environment:null,Qe=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:On,Je=(be.isMeshStandardMaterial?V:T).get(be.envMap||Ze),vt=be.vertexColors===!0&&!!_e.attributes.color&&_e.attributes.color.itemSize===4,gt=!!_e.attributes.tangent&&(!!be.normalMap||be.anisotropy>0),ot=!!_e.morphAttributes.position,kt=!!_e.morphAttributes.normal,qt=!!_e.morphAttributes.color,mn=ps;be.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(mn=v.toneMapping);let fn=_e.morphAttributes.position||_e.morphAttributes.normal||_e.morphAttributes.color,zt=fn!==void 0?fn.length:0,ht=ie.get(be),Sn=p.state.lights;if(Me===!0&&(Te===!0||D!==b)){let Qn=D===b&&be.id===w;oe.setState(be,D,Qn)}let Yt=!1;be.version===ht.__version?(ht.needsLights&&ht.lightsStateVersion!==Sn.state.version||ht.outputColorSpace!==Qe||ae.isBatchedMesh&&ht.batching===!1||!ae.isBatchedMesh&&ht.batching===!0||ae.isBatchedMesh&&ht.batchingColor===!0&&ae.colorTexture===null||ae.isBatchedMesh&&ht.batchingColor===!1&&ae.colorTexture!==null||ae.isInstancedMesh&&ht.instancing===!1||!ae.isInstancedMesh&&ht.instancing===!0||ae.isSkinnedMesh&&ht.skinning===!1||!ae.isSkinnedMesh&&ht.skinning===!0||ae.isInstancedMesh&&ht.instancingColor===!0&&ae.instanceColor===null||ae.isInstancedMesh&&ht.instancingColor===!1&&ae.instanceColor!==null||ae.isInstancedMesh&&ht.instancingMorph===!0&&ae.morphTexture===null||ae.isInstancedMesh&&ht.instancingMorph===!1&&ae.morphTexture!==null||ht.envMap!==Je||be.fog===!0&&ht.fog!==Ge||ht.numClippingPlanes!==void 0&&(ht.numClippingPlanes!==oe.numPlanes||ht.numIntersection!==oe.numIntersection)||ht.vertexAlphas!==vt||ht.vertexTangents!==gt||ht.morphTargets!==ot||ht.morphNormals!==kt||ht.morphColors!==qt||ht.toneMapping!==mn||ht.morphTargetsCount!==zt)&&(Yt=!0):(Yt=!0,ht.__version=be.version);let Ci=ht.currentProgram;Yt===!0&&(Ci=si(be,re,ae));let Os=!1,Wn=!1,In=!1,Qt=Ci.getUniforms(),ri=ht.uniforms;if(X.useProgram(Ci.program)&&(Os=!0,Wn=!0,In=!0),be.id!==w&&(w=be.id,Wn=!0),Os||b!==D){X.buffers.depth.getReversed()?(Ee.copy(D.projectionMatrix),Hm(Ee),Wm(Ee),Qt.setValue(E,"projectionMatrix",Ee)):Qt.setValue(E,"projectionMatrix",D.projectionMatrix),Qt.setValue(E,"viewMatrix",D.matrixWorldInverse);let dn=Qt.map.cameraPosition;dn!==void 0&&dn.setValue(E,je.setFromMatrixPosition(D.matrixWorld)),$.logarithmicDepthBuffer&&Qt.setValue(E,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(be.isMeshPhongMaterial||be.isMeshToonMaterial||be.isMeshLambertMaterial||be.isMeshBasicMaterial||be.isMeshStandardMaterial||be.isShaderMaterial)&&Qt.setValue(E,"isOrthographic",D.isOrthographicCamera===!0),b!==D&&(b=D,Wn=!0,In=!0)}if(ae.isSkinnedMesh){Qt.setOptional(E,ae,"bindMatrix"),Qt.setOptional(E,ae,"bindMatrixInverse");let Qn=ae.skeleton;Qn&&(Qn.boneTexture===null&&Qn.computeBoneTexture(),Qt.setValue(E,"boneTexture",Qn.boneTexture,I))}ae.isBatchedMesh&&(Qt.setOptional(E,ae,"batchingTexture"),Qt.setValue(E,"batchingTexture",ae._matricesTexture,I),Qt.setOptional(E,ae,"batchingIdTexture"),Qt.setValue(E,"batchingIdTexture",ae._indirectTexture,I),Qt.setOptional(E,ae,"batchingColorTexture"),ae._colorsTexture!==null&&Qt.setValue(E,"batchingColorTexture",ae._colorsTexture,I));let oi=_e.morphAttributes;if((oi.position!==void 0||oi.normal!==void 0||oi.color!==void 0)&&Ye.update(ae,_e,Ci),(Wn||ht.receiveShadow!==ae.receiveShadow)&&(ht.receiveShadow=ae.receiveShadow,Qt.setValue(E,"receiveShadow",ae.receiveShadow)),be.isMeshGouraudMaterial&&be.envMap!==null&&(ri.envMap.value=Je,ri.flipEnvMap.value=Je.isCubeTexture&&Je.isRenderTargetTexture===!1?-1:1),be.isMeshStandardMaterial&&be.envMap===null&&re.environment!==null&&(ri.envMapIntensity.value=re.environmentIntensity),Wn&&(Qt.setValue(E,"toneMappingExposure",v.toneMappingExposure),ht.needsLights&&ho(ri,In),Ge&&be.fog===!0&&pe.refreshFogUniforms(ri,Ge),pe.refreshMaterialUniforms(ri,be,Z,ne,p.state.transmissionRenderTarget[D.id]),ia.upload(E,Ri(ht),ri,I)),be.isShaderMaterial&&be.uniformsNeedUpdate===!0&&(ia.upload(E,Ri(ht),ri,I),be.uniformsNeedUpdate=!1),be.isSpriteMaterial&&Qt.setValue(E,"center",ae.center),Qt.setValue(E,"modelViewMatrix",ae.modelViewMatrix),Qt.setValue(E,"normalMatrix",ae.normalMatrix),Qt.setValue(E,"modelMatrix",ae.matrixWorld),be.isShaderMaterial||be.isRawShaderMaterial){let Qn=be.uniformsGroups;for(let dn=0,is=Qn.length;dn<is;dn++){let zi=Qn[dn];K.update(zi,Ci),K.bind(zi,Ci)}}return Ci}function ho(D,re){D.ambientLightColor.needsUpdate=re,D.lightProbe.needsUpdate=re,D.directionalLights.needsUpdate=re,D.directionalLightShadows.needsUpdate=re,D.pointLights.needsUpdate=re,D.pointLightShadows.needsUpdate=re,D.spotLights.needsUpdate=re,D.spotLightShadows.needsUpdate=re,D.rectAreaLights.needsUpdate=re,D.hemisphereLights.needsUpdate=re}function Rt(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(D,re,_e){let be=ie.get(D);be.__autoAllocateDepthBuffer=D.resolveDepthBuffer===!1,be.__autoAllocateDepthBuffer===!1&&(be.__useRenderToTexture=!1),ie.get(D.texture).__webglTexture=re,ie.get(D.depthTexture).__webglTexture=be.__autoAllocateDepthBuffer?void 0:_e,be.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(D,re){let _e=ie.get(D);_e.__webglFramebuffer=re,_e.__useDefaultFramebuffer=re===void 0};let An=E.createFramebuffer();this.setRenderTarget=function(D,re=0,_e=0){C=D,M=re,R=_e;let be=!0,ae=null,Ge=!1,Ze=!1;if(D){let Je=ie.get(D);if(Je.__useDefaultFramebuffer!==void 0)X.bindFramebuffer(E.FRAMEBUFFER,null),be=!1;else if(Je.__webglFramebuffer===void 0)I.setupRenderTarget(D);else if(Je.__hasExternalTextures)I.rebindTextures(D,ie.get(D.texture).__webglTexture,ie.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){let ot=D.depthTexture;if(Je.__boundDepthTexture!==ot){if(ot!==null&&ie.has(ot)&&(D.width!==ot.image.width||D.height!==ot.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");I.setupDepthRenderbuffer(D)}}let vt=D.texture;(vt.isData3DTexture||vt.isDataArrayTexture||vt.isCompressedArrayTexture)&&(Ze=!0);let gt=ie.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(gt[re])?ae=gt[re][_e]:ae=gt[re],Ge=!0):D.samples>0&&I.useMultisampledRTT(D)===!1?ae=ie.get(D).__webglMultisampledFramebuffer:Array.isArray(gt)?ae=gt[_e]:ae=gt,P.copy(D.viewport),F.copy(D.scissor),L=D.scissorTest}else P.copy(fe).multiplyScalar(Z).floor(),F.copy(we).multiplyScalar(Z).floor(),L=Be;if(_e!==0&&(ae=An),X.bindFramebuffer(E.FRAMEBUFFER,ae)&&be&&X.drawBuffers(D,ae),X.viewport(P),X.scissor(F),X.setScissorTest(L),Ge){let Je=ie.get(D.texture);E.framebufferTexture2D(E.FRAMEBUFFER,E.COLOR_ATTACHMENT0,E.TEXTURE_CUBE_MAP_POSITIVE_X+re,Je.__webglTexture,_e)}else if(Ze){let Je=ie.get(D.texture),vt=re;E.framebufferTextureLayer(E.FRAMEBUFFER,E.COLOR_ATTACHMENT0,Je.__webglTexture,_e,vt)}else if(D!==null&&_e!==0){let Je=ie.get(D.texture);E.framebufferTexture2D(E.FRAMEBUFFER,E.COLOR_ATTACHMENT0,E.TEXTURE_2D,Je.__webglTexture,_e)}w=-1},this.readRenderTargetPixels=function(D,re,_e,be,ae,Ge,Ze){if(!(D&&D.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Qe=ie.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Ze!==void 0&&(Qe=Qe[Ze]),Qe){X.bindFramebuffer(E.FRAMEBUFFER,Qe);try{let Je=D.texture,vt=Je.format,gt=Je.type;if(!$.textureFormatReadable(vt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!$.textureTypeReadable(gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}re>=0&&re<=D.width-be&&_e>=0&&_e<=D.height-ae&&E.readPixels(re,_e,be,ae,et.convert(vt),et.convert(gt),Ge)}finally{let Je=C!==null?ie.get(C).__webglFramebuffer:null;X.bindFramebuffer(E.FRAMEBUFFER,Je)}}},this.readRenderTargetPixelsAsync=async function(D,re,_e,be,ae,Ge,Ze){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Qe=ie.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Ze!==void 0&&(Qe=Qe[Ze]),Qe)if(re>=0&&re<=D.width-be&&_e>=0&&_e<=D.height-ae){X.bindFramebuffer(E.FRAMEBUFFER,Qe);let Je=D.texture,vt=Je.format,gt=Je.type;if(!$.textureFormatReadable(vt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!$.textureTypeReadable(gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ot=E.createBuffer();E.bindBuffer(E.PIXEL_PACK_BUFFER,ot),E.bufferData(E.PIXEL_PACK_BUFFER,Ge.byteLength,E.STREAM_READ),E.readPixels(re,_e,be,ae,et.convert(vt),et.convert(gt),0);let kt=C!==null?ie.get(C).__webglFramebuffer:null;X.bindFramebuffer(E.FRAMEBUFFER,kt);let qt=E.fenceSync(E.SYNC_GPU_COMMANDS_COMPLETE,0);return E.flush(),await Gm(E,qt,4),E.bindBuffer(E.PIXEL_PACK_BUFFER,ot),E.getBufferSubData(E.PIXEL_PACK_BUFFER,0,Ge),E.deleteBuffer(ot),E.deleteSync(qt),Ge}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(D,re=null,_e=0){let be=Math.pow(2,-_e),ae=Math.floor(D.image.width*be),Ge=Math.floor(D.image.height*be),Ze=re!==null?re.x:0,Qe=re!==null?re.y:0;I.setTexture2D(D,0),E.copyTexSubImage2D(E.TEXTURE_2D,_e,0,0,Ze,Qe,ae,Ge),X.unbindTexture()};let Bs=E.createFramebuffer(),uo=E.createFramebuffer();this.copyTextureToTexture=function(D,re,_e=null,be=null,ae=0,Ge=null){Ge===null&&(ae!==0?(Fc("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Ge=ae,ae=0):Ge=0);let Ze,Qe,Je,vt,gt,ot,kt,qt,mn,fn=D.isCompressedTexture?D.mipmaps[Ge]:D.image;if(_e!==null)Ze=_e.max.x-_e.min.x,Qe=_e.max.y-_e.min.y,Je=_e.isBox3?_e.max.z-_e.min.z:1,vt=_e.min.x,gt=_e.min.y,ot=_e.isBox3?_e.min.z:0;else{let oi=Math.pow(2,-ae);Ze=Math.floor(fn.width*oi),Qe=Math.floor(fn.height*oi),D.isDataArrayTexture?Je=fn.depth:D.isData3DTexture?Je=Math.floor(fn.depth*oi):Je=1,vt=0,gt=0,ot=0}be!==null?(kt=be.x,qt=be.y,mn=be.z):(kt=0,qt=0,mn=0);let zt=et.convert(re.format),ht=et.convert(re.type),Sn;re.isData3DTexture?(I.setTexture3D(re,0),Sn=E.TEXTURE_3D):re.isDataArrayTexture||re.isCompressedArrayTexture?(I.setTexture2DArray(re,0),Sn=E.TEXTURE_2D_ARRAY):(I.setTexture2D(re,0),Sn=E.TEXTURE_2D),E.pixelStorei(E.UNPACK_FLIP_Y_WEBGL,re.flipY),E.pixelStorei(E.UNPACK_PREMULTIPLY_ALPHA_WEBGL,re.premultiplyAlpha),E.pixelStorei(E.UNPACK_ALIGNMENT,re.unpackAlignment);let Yt=E.getParameter(E.UNPACK_ROW_LENGTH),Ci=E.getParameter(E.UNPACK_IMAGE_HEIGHT),Os=E.getParameter(E.UNPACK_SKIP_PIXELS),Wn=E.getParameter(E.UNPACK_SKIP_ROWS),In=E.getParameter(E.UNPACK_SKIP_IMAGES);E.pixelStorei(E.UNPACK_ROW_LENGTH,fn.width),E.pixelStorei(E.UNPACK_IMAGE_HEIGHT,fn.height),E.pixelStorei(E.UNPACK_SKIP_PIXELS,vt),E.pixelStorei(E.UNPACK_SKIP_ROWS,gt),E.pixelStorei(E.UNPACK_SKIP_IMAGES,ot);let Qt=D.isDataArrayTexture||D.isData3DTexture,ri=re.isDataArrayTexture||re.isData3DTexture;if(D.isDepthTexture){let oi=ie.get(D),Qn=ie.get(re),dn=ie.get(oi.__renderTarget),is=ie.get(Qn.__renderTarget);X.bindFramebuffer(E.READ_FRAMEBUFFER,dn.__webglFramebuffer),X.bindFramebuffer(E.DRAW_FRAMEBUFFER,is.__webglFramebuffer);for(let zi=0;zi<Je;zi++)Qt&&(E.framebufferTextureLayer(E.READ_FRAMEBUFFER,E.COLOR_ATTACHMENT0,ie.get(D).__webglTexture,ae,ot+zi),E.framebufferTextureLayer(E.DRAW_FRAMEBUFFER,E.COLOR_ATTACHMENT0,ie.get(re).__webglTexture,Ge,mn+zi)),E.blitFramebuffer(vt,gt,Ze,Qe,kt,qt,Ze,Qe,E.DEPTH_BUFFER_BIT,E.NEAREST);X.bindFramebuffer(E.READ_FRAMEBUFFER,null),X.bindFramebuffer(E.DRAW_FRAMEBUFFER,null)}else if(ae!==0||D.isRenderTargetTexture||ie.has(D)){let oi=ie.get(D),Qn=ie.get(re);X.bindFramebuffer(E.READ_FRAMEBUFFER,Bs),X.bindFramebuffer(E.DRAW_FRAMEBUFFER,uo);for(let dn=0;dn<Je;dn++)Qt?E.framebufferTextureLayer(E.READ_FRAMEBUFFER,E.COLOR_ATTACHMENT0,oi.__webglTexture,ae,ot+dn):E.framebufferTexture2D(E.READ_FRAMEBUFFER,E.COLOR_ATTACHMENT0,E.TEXTURE_2D,oi.__webglTexture,ae),ri?E.framebufferTextureLayer(E.DRAW_FRAMEBUFFER,E.COLOR_ATTACHMENT0,Qn.__webglTexture,Ge,mn+dn):E.framebufferTexture2D(E.DRAW_FRAMEBUFFER,E.COLOR_ATTACHMENT0,E.TEXTURE_2D,Qn.__webglTexture,Ge),ae!==0?E.blitFramebuffer(vt,gt,Ze,Qe,kt,qt,Ze,Qe,E.COLOR_BUFFER_BIT,E.NEAREST):ri?E.copyTexSubImage3D(Sn,Ge,kt,qt,mn+dn,vt,gt,Ze,Qe):E.copyTexSubImage2D(Sn,Ge,kt,qt,vt,gt,Ze,Qe);X.bindFramebuffer(E.READ_FRAMEBUFFER,null),X.bindFramebuffer(E.DRAW_FRAMEBUFFER,null)}else ri?D.isDataTexture||D.isData3DTexture?E.texSubImage3D(Sn,Ge,kt,qt,mn,Ze,Qe,Je,zt,ht,fn.data):re.isCompressedArrayTexture?E.compressedTexSubImage3D(Sn,Ge,kt,qt,mn,Ze,Qe,Je,zt,fn.data):E.texSubImage3D(Sn,Ge,kt,qt,mn,Ze,Qe,Je,zt,ht,fn):D.isDataTexture?E.texSubImage2D(E.TEXTURE_2D,Ge,kt,qt,Ze,Qe,zt,ht,fn.data):D.isCompressedTexture?E.compressedTexSubImage2D(E.TEXTURE_2D,Ge,kt,qt,fn.width,fn.height,zt,fn.data):E.texSubImage2D(E.TEXTURE_2D,Ge,kt,qt,Ze,Qe,zt,ht,fn);E.pixelStorei(E.UNPACK_ROW_LENGTH,Yt),E.pixelStorei(E.UNPACK_IMAGE_HEIGHT,Ci),E.pixelStorei(E.UNPACK_SKIP_PIXELS,Os),E.pixelStorei(E.UNPACK_SKIP_ROWS,Wn),E.pixelStorei(E.UNPACK_SKIP_IMAGES,In),Ge===0&&re.generateMipmaps&&E.generateMipmap(Sn),X.unbindTexture()},this.copyTextureToTexture3D=function(D,re,_e=null,be=null,ae=0){return Fc('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(D,re,_e,be,ae)},this.initRenderTarget=function(D){ie.get(D).__webglFramebuffer===void 0&&I.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?I.setTextureCube(D,0):D.isData3DTexture?I.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?I.setTexture2DArray(D,0):I.setTexture2D(D,0),X.unbindTexture()},this.resetState=function(){M=0,R=0,C=null,X.reset(),pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return bs}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ft._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ft._getUnpackColorSpace()}};function Oc(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,c=new Bt,l=0;for(let h=0;h<i.length;++h){let u=i[h],f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let m in u.attributes){if(!n.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+m+'" attribute exists among all geometries, or in none of them.'),null;r[m]===void 0&&(r[m]=[]),r[m].push(u.attributes[m]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let m in u.morphAttributes){if(!s.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[m]===void 0&&(o[m]=[]),o[m].push(u.morphAttributes[m])}if(e){let m;if(t)m=u.index.count;else if(u.attributes.position!==void 0)m=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,m,h),l+=m}}if(t){let h=0,u=[];for(let f=0;f<i.length;++f){let m=i[f].index;for(let g=0;g<m.count;++g)u.push(m.getX(g)+h);h+=i[f].attributes.position.count}c.setIndex(u)}for(let h in r){let u=Eg(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let f=0;f<u;++f){let m=[];for(let x=0;x<o[h].length;++x)m.push(o[h][x][f]);let g=Eg(m);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(g)}}return c}function Eg(i){let e,t,n,s=-1,r=0;for(let l=0;l<i.length;++l){let h=i[l];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new Tt(o,t,n),c=0;for(let l=0;l<i.length;++l){let h=i[l];if(h.isInterleavedBufferAttribute){let u=c/t;for(let f=0,m=h.count;f<m;f++)for(let g=0;g<t;g++){let x=h.getComponent(f,g);a.setComponent(f+u,g,x)}}else o.set(h.array,c);c+=h.count*t}return s!==void 0&&(a.gpuType=s),a}function Ud(i,e){if(e===hd)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===ea||e===Dc){let t=i.getIndex();if(t===null){let o=[],a=i.getAttribute("position");if(a!==void 0){for(let c=0;c<a.count;c++)o.push(c);i.setIndex(o),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===ea)for(let o=1;o<=n;o++)s.push(t.getX(0)),s.push(t.getX(o)),s.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(s.push(t.getX(o)),s.push(t.getX(o+1)),s.push(t.getX(o+2))):(s.push(t.getX(o+2)),s.push(t.getX(o+1)),s.push(t.getX(o)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}var mu=class extends fs{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Gd(t)}),this.register(function(t){return new Hd(t)}),this.register(function(t){return new Jd(t)}),this.register(function(t){return new Qd(t)}),this.register(function(t){return new ep(t)}),this.register(function(t){return new Xd(t)}),this.register(function(t){return new qd(t)}),this.register(function(t){return new Yd(t)}),this.register(function(t){return new Zd(t)}),this.register(function(t){return new Vd(t)}),this.register(function(t){return new Kd(t)}),this.register(function(t){return new Wd(t)}),this.register(function(t){return new $d(t)}),this.register(function(t){return new jd(t)}),this.register(function(t){return new kd(t)}),this.register(function(t){return new tp(t)}),this.register(function(t){return new np(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let l=nr.extractUrlBase(e);o=nr.resolveURL(l,this.path)}else o=nr.extractUrlBase(e);this.manager.itemStart(e);let a=function(l){s?s(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new Wr(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===Lg){try{o[Dt.KHR_BINARY_GLTF]=new ip(e)}catch(u){s&&s(u);return}r=JSON.parse(o[Dt.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new hp(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](l);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case Dt.KHR_MATERIALS_UNLIT:o[u]=new zd;break;case Dt.KHR_DRACO_MESH_COMPRESSION:o[u]=new sp(r,this.dracoLoader);break;case Dt.KHR_TEXTURE_TRANSFORM:o[u]=new rp;break;case Dt.KHR_MESH_QUANTIZATION:o[u]=new op;break;default:f.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}l.setExtensions(o),l.setPlugins(a),l.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function Zb(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}var Dt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},kd=class{constructor(e){this.parser=e,this.name=Dt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,h=new $e(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],On);let u=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new qr(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Sc(h),l.distance=u;break;case"spot":l=new Mc(h),l.distance=u,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),sr(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(l),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(c){return n._getNodeRef(t.cache,a,c)})}},zd=class{constructor(){this.name=Dt.KHR_MATERIALS_UNLIT}getMaterialType(){return qn}extendParams(e,t,n){let s=[];e.color=new $e(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],On),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,ln))}return Promise.all(s)}},Vd=class{constructor(e){this.parser=e,this.name=Dt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},Gd=class{constructor(e){this.parser=e,this.name=Dt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:vi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let a=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new qe(a,a)}return Promise.all(r)}},Hd=class{constructor(e){this.parser=e,this.name=Dt.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:vi}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},Wd=class{constructor(e){this.parser=e,this.name=Dt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:vi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},Xd=class{constructor(e){this.parser=e,this.name=Dt.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:vi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new $e(0,0,0),t.sheenRoughness=0,t.sheen=1;let o=s.extensions[this.name];if(o.sheenColorFactor!==void 0){let a=o.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],On)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,ln)),o.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},qd=class{constructor(e){this.parser=e,this.name=Dt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:vi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},Yd=class{constructor(e){this.parser=e,this.name=Dt.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:vi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;let a=o.attenuationColor||[1,1,1];return t.attenuationColor=new $e().setRGB(a[0],a[1],a[2],On),Promise.all(r)}},Zd=class{constructor(e){this.parser=e,this.name=Dt.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:vi}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},Kd=class{constructor(e){this.parser=e,this.name=Dt.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:vi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));let a=o.specularColorFactor||[1,1,1];return t.specularColor=new $e().setRGB(a[0],a[1],a[2],On),o.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,ln)),Promise.all(r)}},jd=class{constructor(e){this.parser=e,this.name=Dt.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:vi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(r)}},$d=class{constructor(e){this.parser=e,this.name=Dt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:vi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},Jd=class{constructor(e){this.parser=e,this.name=Dt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Qd=class{constructor(e){this.parser=e,this.name=Dt.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(e,o.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},ep=class{constructor(e){this.parser=e,this.name=Dt.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(e,o.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},tp=class{constructor(e){this.name=Dt.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let c=s.byteOffset||0,l=s.byteLength||0,h=s.count,u=s.byteStride,f=new Uint8Array(a,c,l);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,f,s.mode,s.filter).then(function(m){return m.buffer}):o.ready.then(function(){let m=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(m),h,u,f,s.mode,s.filter),m})})}else return null}},np=class{constructor(e){this.name=Dt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==ji.TRIANGLES&&l.mode!==ji.TRIANGLE_STRIP&&l.mode!==ji.TRIANGLE_FAN&&l.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],c={};for(let l in o)a.push(this.parser.getDependency("accessor",o[l]).then(h=>(c[l]=h,c[l])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(l=>{let h=l.pop(),u=h.isGroup?h.children:[h],f=l[0].count,m=[];for(let g of u){let x=new st,d=new G,p=new Yi,_=new G(1,1,1),y=new ws(g.geometry,g.material,f);for(let v=0;v<f;v++)c.TRANSLATION&&d.fromBufferAttribute(c.TRANSLATION,v),c.ROTATION&&p.fromBufferAttribute(c.ROTATION,v),c.SCALE&&_.fromBufferAttribute(c.SCALE,v),y.setMatrixAt(v,x.compose(d,p,_));for(let v in c)if(v==="_COLOR_0"){let S=c[v];y.instanceColor=new Ss(S.array,S.itemSize,S.normalized)}else v!=="TRANSLATION"&&v!=="ROTATION"&&v!=="SCALE"&&g.geometry.setAttribute(v,c[v]);on.prototype.copy.call(y,g),this.parser.assignFinalMaterial(y),m.push(y)}return h.isGroup?(h.clear(),h.add(...m),h):m[0]}))}},Lg="glTF",kc=12,Rg={JSON:1313821514,BIN:5130562},ip=class{constructor(e){this.name=Dt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,kc),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Lg)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-kc,r=new DataView(e,kc),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let c=r.getUint32(o,!0);if(o+=4,c===Rg.JSON){let l=new Uint8Array(e,kc+o,a);this.content=n.decode(l)}else if(c===Rg.BIN){let l=kc+o;this.body=e.slice(l,l+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},sp=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Dt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},c={},l={};for(let h in o){let u=cp[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=cp[h]||h.toLowerCase();if(o[h]!==void 0){let f=n.accessors[e.attributes[h]],m=aa[f.componentType];l[u]=m.name,c[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){s.decodeDracoFile(h,function(m){for(let g in m.attributes){let x=m.attributes[g],d=c[g];d!==void 0&&(x.normalized=d)}u(m)},a,l,On,f)})})}},rp=class{constructor(){this.name=Dt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},op=class{constructor(){this.name=Dt.KHR_MESH_QUANTIZATION}},gu=class extends Js{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=a*2,l=a*3,h=s-t,u=(n-t)/h,f=u*u,m=f*u,g=e*l,x=g-l,d=-2*m+3*f,p=m-f,_=1-d,y=p-f+u;for(let v=0;v!==a;v++){let S=o[x+v+a],M=o[x+v+c]*h,R=o[g+v+a],C=o[g+v]*h;r[v]=_*S+y*M+d*R+p*C}return r}},Kb=new Yi,ap=class extends gu{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return Kb.fromArray(r).normalize().toArray(r),r}},ji={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},aa={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Cg={9728:yn,9729:gn,9984:Rh,9985:jo,9986:Kr,9987:Ki},Ig={33071:Wi,33648:Do,10497:gi},Fd={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},cp={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Sr={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},jb={CUBICSPLINE:void 0,LINEAR:Fr,STEP:Ur},Bd={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function $b(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Mn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:hs})),i.DefaultMaterial}function to(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function sr(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Jb(i,e,t){let n=!1,s=!1,r=!1;for(let l=0,h=e.length;l<h;l++){let u=e[l];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],c=[];for(let l=0,h=e.length;l<h;l++){let u=e[l];if(n){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;o.push(f)}if(s){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;a.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;c.push(f)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c)]).then(function(l){let h=l[0],u=l[1],f=l[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=f),i.morphTargetsRelative=!0,i})}function Qb(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function eM(i){let e,t=i.extensions&&i.extensions[Dt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Od(t.attributes):e=i.indices+":"+Od(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+Od(i.targets[n]);return e}function Od(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function lp(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function tM(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var nM=new st,hp=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Zb,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let c=a.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?this.textureLoader=new ds(this.options.manager):this.textureLoader=new wc(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Wr(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return to(r,a,s),sr(a,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(a)})).then(function(){for(let c of a.scenes)c.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,c=o.length;a<c;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let c=this.associations.get(o);c!=null&&this.associations.set(a,c);for(let[l,h]of o.children.entries())r(h,a.children[l])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Dt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(nr.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=Fd[s.type],a=aa[s.componentType],c=s.normalized===!0,l=new a(s.count*o);return Promise.resolve(new Tt(l,o,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],c=Fd[s.type],l=aa[s.componentType],h=l.BYTES_PER_ELEMENT,u=h*c,f=s.byteOffset||0,m=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0,x,d;if(m&&m!==u){let p=Math.floor(f/m),_="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count,y=t.cache.get(_);y||(x=new l(a,p*m,s.count*m/h),y=new Oo(x,m/h),t.cache.add(_,y)),d=new ko(y,c,f%m/h,g)}else a===null?x=new l(s.count*c):x=new l(a,f,s.count*c),d=new Tt(x,c,g);if(s.sparse!==void 0){let p=Fd.SCALAR,_=aa[s.sparse.indices.componentType],y=s.sparse.indices.byteOffset||0,v=s.sparse.values.byteOffset||0,S=new _(o[1],y,s.sparse.count*p),M=new l(o[2],v,s.sparse.count*c);a!==null&&(d=new Tt(d.array.slice(),d.itemSize,d.normalized)),d.normalized=!1;for(let R=0,C=S.length;R<C;R++){let w=S[R];if(d.setX(w,M[R*c]),c>=2&&d.setY(w,M[R*c+1]),c>=3&&d.setZ(w,M[R*c+2]),c>=4&&d.setW(w,M[R*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}d.normalized=g}return d})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let c=n.manager.getHandler(o.uri);c!==null&&(a=c)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],c=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let f=(r.samplers||{})[o.sampler]||{};return h.magFilter=Cg[f.magFilter]||gn,h.minFilter=Cg[f.minFilter]||Ki,h.wrapS=Ig[f.wrapS]||gi,h.wrapT=Ig[f.wrapT]||gi,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==yn&&h.minFilter!==gn,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let o=s.images[e],a=self.URL||self.webkitURL,c=o.uri||"",l=!1;if(o.bufferView!==void 0)c=n.getDependency("bufferView",o.bufferView).then(function(u){l=!0;let f=new Blob([u],{type:o.mimeType});return c=a.createObjectURL(f),c});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(c).then(function(u){return new Promise(function(f,m){let g=f;t.isImageBitmapLoader===!0&&(g=function(x){let d=new kn(x);d.needsUpdate=!0,f(d)}),t.load(nr.resolveURL(u,r.path),g,void 0,m)})}).then(function(u){return l===!0&&a.revokeObjectURL(c),sr(u,o),u.userData.mimeType=o.mimeType||tM(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[Dt.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[Dt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let c=r.associations.get(o);o=r.extensions[Dt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,c)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new Ho,ci.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(a,c)),n=c}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new Go,ci.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(a,c)),n=c}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let c=this.cache.get(a);c||(c=n.clone(),r&&(c.vertexColors=!0),o&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(a,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Mn}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},c=r.extensions||{},l=[];if(c[Dt.KHR_MATERIALS_UNLIT]){let u=s[Dt.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),l.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new $e(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;a.color.setRGB(f[0],f[1],f[2],On),a.opacity=f[3]}u.baseColorTexture!==void 0&&l.push(t.assignTexture(a,"map",u.baseColorTexture,ln)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),l.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=Cn);let h=r.alphaMode||Bd.OPAQUE;if(h===Bd.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===Bd.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==qn&&(l.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new qe(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==qn&&(l.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==qn){let u=r.emissiveFactor;a.emissive=new $e().setRGB(u[0],u[1],u[2],On)}return r.emissiveTexture!==void 0&&o!==qn&&l.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,ln)),Promise.all(l).then(function(){let u=new o(a);return r.name&&(u.name=r.name),sr(u,r),t.associations.set(u,{materials:e}),r.extensions&&to(s,u,r),u})}createUniqueName(e){let t=hn.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[Dt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(c){return Pg(c,a,t)})}let o=[];for(let a=0,c=e.length;a<c;a++){let l=e[a],h=eM(l),u=s[h];if(u)o.push(u.promise);else{let f;l.extensions&&l.extensions[Dt.KHR_DRACO_MESH_COMPRESSION]?f=r(l):f=Pg(new Bt,l,t),s[h]={primitive:l,promise:f},o.push(f)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let c=0,l=o.length;c<l;c++){let h=o[c].material===void 0?$b(this.cache):this.getDependency("material",o[c].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],u=[];for(let m=0,g=h.length;m<g;m++){let x=h[m],d=o[m],p,_=l[m];if(d.mode===ji.TRIANGLES||d.mode===ji.TRIANGLE_STRIP||d.mode===ji.TRIANGLE_FAN||d.mode===void 0)p=r.isSkinnedMesh===!0?new Ja(x,_):new en(x,_),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),d.mode===ji.TRIANGLE_STRIP?p.geometry=Ud(p.geometry,Dc):d.mode===ji.TRIANGLE_FAN&&(p.geometry=Ud(p.geometry,ea));else if(d.mode===ji.LINES)p=new ec(x,_);else if(d.mode===ji.LINE_STRIP)p=new zr(x,_);else if(d.mode===ji.LINE_LOOP)p=new tc(x,_);else if(d.mode===ji.POINTS)p=new nc(x,_);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+d.mode);Object.keys(p.geometry.morphAttributes).length>0&&Qb(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),sr(p,r),d.extensions&&to(s,p,d),t.assignFinalMaterial(p),u.push(p)}for(let m=0,g=u.length;m<g;m++)t.associations.set(u[m],{meshes:e,primitives:m});if(u.length===1)return r.extensions&&to(s,u[0],r),u[0];let f=new En;r.extensions&&to(s,f,r),t.associations.set(f,{meshes:e});for(let m=0,g=u.length;m<g;m++)f.add(u[m]);return f})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Ln(Uc.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new tr(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),sr(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],c=[];for(let l=0,h=o.length;l<h;l++){let u=o[l];if(u){a.push(u);let f=new st;r!==null&&f.fromArray(r.array,l*16),c.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Qa(a,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],c=[],l=[],h=[];for(let u=0,f=s.channels.length;u<f;u++){let m=s.channels[u],g=s.samplers[m.sampler],x=m.target,d=x.node,p=s.parameters!==void 0?s.parameters[g.input]:g.input,_=s.parameters!==void 0?s.parameters[g.output]:g.output;x.node!==void 0&&(o.push(this.getDependency("node",d)),a.push(this.getDependency("accessor",p)),c.push(this.getDependency("accessor",_)),l.push(g),h.push(x))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(u){let f=u[0],m=u[1],g=u[2],x=u[3],d=u[4],p=[];for(let _=0,y=f.length;_<y;_++){let v=f[_],S=m[_],M=g[_],R=x[_],C=d[_];if(v===void 0)continue;v.updateMatrix&&v.updateMatrix();let w=n._createAnimationTracks(v,S,M,R,C);if(w)for(let b=0;b<w.length;b++)p.push(w[b])}return new _c(r,void 0,p)})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let c=0,l=s.weights.length;c<l;c++)a.morphTargetInfluences[c]=s.weights[c]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let l=0,h=a.length;l<h;l++)o.push(n.getDependency("node",a[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),c]).then(function(l){let h=l[0],u=l[1],f=l[2];f!==null&&h.traverse(function(m){m.isSkinnedMesh&&m.bind(f,nM)});for(let m=0,g=u.length;m<g;m++)h.add(u[m]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&a.push(c),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){a.push(l)}),this.nodeCache[e]=Promise.all(a).then(function(l){let h;if(r.isBone===!0?h=new zo:l.length>1?h=new En:l.length===1?h=l[0]:h=new on,h!==l[0])for(let u=0,f=l.length;u<f;u++)h.add(l[u]);if(r.name&&(h.userData.name=r.name,h.name=o),sr(h,r),r.extensions&&to(n,h,r),r.matrix!==void 0){let u=new st;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);return s.associations.has(h)||s.associations.set(h,{}),s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new En;n.name&&(r.name=s.createUniqueName(n.name)),sr(r,n),n.extensions&&to(t,r,n);let o=n.nodes||[],a=[];for(let c=0,l=o.length;c<l;c++)a.push(s.getDependency("node",o[c]));return Promise.all(a).then(function(c){for(let h=0,u=c.length;h<u;h++)r.add(c[h]);let l=h=>{let u=new Map;for(let[f,m]of s.associations)(f instanceof ci||f instanceof kn)&&u.set(f,m);return h.traverse(f=>{let m=s.associations.get(f);m!=null&&u.set(f,m)}),u};return s.associations=l(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,c=[];Sr[r.path]===Sr.weights?e.traverse(function(f){f.morphTargetInfluences&&c.push(f.name?f.name:f.uuid)}):c.push(a);let l;switch(Sr[r.path]){case Sr.weights:l=As;break;case Sr.rotation:l=Es;break;case Sr.translation:case Sr.scale:l=Rs;break;default:n.itemSize===1?l=As:l=Rs;break}let h=s.interpolation!==void 0?jb[s.interpolation]:Fr,u=this._getArrayFromAccessor(n);for(let f=0,m=c.length;f<m;f++){let g=new l(c[f]+"."+Sr[r.path],t.array,u,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),o.push(g)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=lp(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Es?ap:gu;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function iM(i,e,t){let n=e.attributes,s=new Rn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],c=a.min,l=a.max;if(c!==void 0&&l!==void 0){if(s.set(new G(c[0],c[1],c[2]),new G(l[0],l[1],l[2])),a.normalized){let h=lp(aa[a.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new G,c=new G;for(let l=0,h=r.length;l<h;l++){let u=r[l];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],m=f.min,g=f.max;if(m!==void 0&&g!==void 0){if(c.setX(Math.max(Math.abs(m[0]),Math.abs(g[0]))),c.setY(Math.max(Math.abs(m[1]),Math.abs(g[1]))),c.setZ(Math.max(Math.abs(m[2]),Math.abs(g[2]))),f.normalized){let x=lp(aa[f.componentType]);c.multiplyScalar(x)}a.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new Dn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function Pg(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(c){i.setAttribute(a,c)})}for(let o in n){let a=cp[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return Ft.workingColorSpace!==On&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ft.workingColorSpace}" not supported.`),sr(i,e),iM(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?Jb(i,e.targets,t):i})}var{PI:pn,abs:up,cos:ca,hypot:Fi,max:bi,min:rr,sin:zc,sqrt:xu}=Math,Nn=(i,e,t)=>bi(e,rr(t,i)),dt=(i,e,t)=>i+(e-i)*t,ua=(i,e,t)=>{let n=Nn((t-i)/(e-i),0,1);return n*n*(3-2*n)};function Ds(i){let e=[...i].sort((r,o)=>r[0]-o[0]),t=e.length;if(t===1)return()=>e[0][1];let n=[],s=new Array(t);for(let r=0;r<t-1;r++)n.push((e[r+1][1]-e[r][1])/(e[r+1][0]-e[r][0]));s[0]=n[0],s[t-1]=n[t-2];for(let r=1;r<t-1;r++)s[r]=n[r-1]*n[r]<=0?0:2*n[r-1]*n[r]/(n[r-1]+n[r]);return r=>{if(r<=e[0][0])return e[0][1];if(r>=e[t-1][0])return e[t-1][1];let o=0;for(;e[o+1][0]<r;)o++;let a=e[o+1][0]-e[o][0],c=(r-e[o][0])/a,l=c*c,h=l*c;return e[o][1]*(2*h-3*l+1)+s[o]*a*(h-2*l+c)+e[o+1][1]*(3*l-2*h)+s[o+1]*a*(h-l)}}function wn(i,e,t){if(i<=-t||e<=-t)return bi(i,e);let n=(i+t)/t,s=(e+t)/t;return t*((n*n*xu(bi(n,0))+s*s*xu(bi(s,0)))**.4-1)}function fp(i,e=0){let t=[],n=i.length;for(let s=0;s<n;s++){let[r,o]=i[(s+n-1)%n],[a,c,l]=i[s],[h,u]=i[(s+1)%n],f=r-a,m=o-c,g=h-a,x=u-c,d=Fi(f,m),p=Fi(g,x);f/=d,m/=d,g/=p,x/=p;let _=Math.acos(Nn(f*g+m*x,-1,1))/2,y=rr((l??e)/Math.tan(_),d*.49,p*.49);if(!(y>1e-4)){t.push([a,c]);continue}let v=bi(2,Math.ceil((pn-2*_)/.35));for(let S=0;S<=v;S++){let M=S/v,R=1-M;t.push([a+f*y*R*R+g*y*M*M,c+m*y*R*R+x*y*M*M])}}return t}function dp(i){let e=1/0,t=-1/0,n=1/0,s=-1/0;for(let[a,c]of i)e=rr(e,a),t=bi(t,a),n=rr(n,c),s=bi(s,c);let r=new Float64Array(i.flatMap(([a,c])=>[a,c])),o=r.length;return(a,c)=>{let l=bi(e-a,a-t,n-c,c-s);if(l>.12)return l;let h=1/0,u=!1;for(let f=0,m=o-2;f<o;m=f,f+=2){let g=r[m],x=r[m+1],d=r[f],p=r[f+1],_=d-g,y=p-x,v=a-g,S=c-x,M=Nn((v*_+S*y)/(_*_+y*y||1),0,1);h=rr(h,(v-_*M)**2+(S-y*M)**2),x>c!=p>c&&a<_*(c-x)/y+g&&(u=!u)}return u?-xu(h):xu(h)}}var $i=(i,e)=>dp(fp(i,e));function la(i,e,t,n,s=[0,0,0]){let o=i(e+.001,t+.001,n+.001),a=i(e-.001,t-.001,n+.001),c=i(e+.001,t-.001,n-.001),l=i(e-.001,t+.001,n-.001),h=o-a+c-l,u=o-a-c+l,f=o+a-c-l,m=Fi(h,u,f)||1;return s[0]=h/m,s[1]=u/m,s[2]=f/m,s}var ha=class i{constructor(e){this.f=e,this.P=[],this.T=[],this.R=[],this.N=[]}normal(e){return this.N[e]??=la(this.f,this.P[e*3],this.P[e*3+1],this.P[e*3+2])}copy(){let e=new i(this.f);return e.P=this.P.slice(),e.T=this.T.slice(),e.R=this.R.slice(),e.N=this.N.slice(),e}hit(e,t,n,s,r,o){let{f:a}=this,c=0,l=4,h=a(e,t,n),u=a(e+s*l,t+r*l,n+o*l);for(let f=0;f<40&&l-c>1e-5;f++){let m=f%3===2?(c+l)/2:c+(l-c)*-h/(u-h);m>c&&m<l||(m=(c+l)/2);let g=a(e+s*m,t+r*m,n+o*m);g<0?(c=m,h=g):(l=m,u=g),up(g)<1e-6&&(c=l=m)}return[e+s*l,t+r*l,n+o*l]}sheet(e,t,n){let{P:s,T:r,R:o}=this,a=s.length/3;for(let c=0;c<=t;c++)for(let l=0;l<=e;l++){let[h,u,f,m,g,x]=n(l/e,c/t);s.push(...this.hit(h,u,f,m,g,x))}for(let c=0;c<t;c++)for(let l=0;l<e;l++){let h=a+c*(e+1)+l,u=h+1,f=h+e+1,m=f+1,g=(d,p)=>Fi(s[d*3]-s[p*3],s[d*3+1]-s[p*3+1],s[d*3+2]-s[p*3+2]),x=g(h,m)<g(u,f)?[h,u,m,h,m,f]:[h,u,f,u,m,f];for(let d=0;d<6;d+=3)g(x[d],x[d+1])<1e-5||g(x[d+1],x[d+2])<1e-5||g(x[d],x[d+2])<1e-5||(r.push(x[d],x[d+1],x[d+2]),o.push(0))}return this}weld(){let e=new Map,t=[],n=[];for(let a=0;a<this.P.length;a+=3){let c=`${Math.round(this.P[a]*5e3)},${Math.round(this.P[a+1]*5e3)},${Math.round(this.P[a+2]*5e3)}`,l=e.get(c);l===void 0&&(e.set(c,l=n.length/3),n.push(this.P[a],this.P[a+1],this.P[a+2])),t.push(l)}let s=[],r=[],o=[0,0,0];for(let a=0;a<this.T.length;a+=3){let c=t[this.T[a]],l=t[this.T[a+1]],h=t[this.T[a+2]];if(c===l||l===h||c===h)continue;let[u,f,m,g,x,d,p,_,y]=[c,l,h].flatMap(R=>[n[R*3],n[R*3+1],n[R*3+2]]),v=(x-f)*(y-m)-(d-m)*(_-f),S=(d-m)*(p-u)-(g-u)*(y-m),M=(g-u)*(_-f)-(x-f)*(p-u);la(this.f,(u+g+p)/3,(f+x+_)/3,(m+d+y)/3,o),v*o[0]+S*o[1]+M*o[2]>=0?s.push(c,l,h):s.push(c,h,l),r.push(this.R[a/3])}return this.P=n,this.T=s,this.R=r,this.N=[],this}split(e,t,n,s=.5){let r=t<n?t*1e6+n:n*1e6+t,o=e.get(r);if(o===void 0){let{P:a,f:c}=this;t>n&&([t,n]=[n,t],s=1-s);let l=dt(a[t*3],a[n*3],s),h=dt(a[t*3+1],a[n*3+1],s),u=dt(a[t*3+2],a[n*3+2],s);for(let f=0;f<4;f++){let m=Nn(c(l,h,u),-.08,.08);if(up(m)<2e-4)break;let g=la(c,l,h,u,sM);l>1e-6&&(l-=g[0]*m),h-=g[1]*m,u-=g[2]*m}o=a.length/3,a.push(l,h,u),e.set(r,o)}return o}refine(e,t=4,{bend:n=0,least:s=.01}={}){let r=ca(n),o=new Map;for(let a=0;a<t;a++){let{P:c,T:l,R:h}=this,u=new Map,f=(p,_)=>{let y=p<_?p*1e6+_:_*1e6+p,v=o.get(y);if(v===void 0){let S=Fi(c[p*3]-c[_*3],c[p*3+1]-c[_*3+1],c[p*3+2]-c[_*3+2]);if(v=S>e((c[p*3]+c[_*3])/2,(c[p*3+1]+c[_*3+1])/2,(c[p*3+2]+c[_*3+2])/2,S),!v&&n&&S>s){let M=this.normal(p),R=this.normal(_);v=M[0]*R[0]+M[1]*R[1]+M[2]*R[2]<r}o.set(y,v)}return v},m=[],g=[],x=(p,_,y,v)=>{m.push(p,_,y),g.push(v)},d=!1;for(let p=0;p<l.length;p+=3){let _=l[p],y=l[p+1],v=l[p+2],S=h[p/3],M=f(_,y),R=f(y,v),C=f(v,_),w=M+R+C;if(!w){x(_,y,v,S);continue}for(d=!0;!(w===3||w===1&&M||w===2&&!C);)[_,y,v]=[y,v,_],[M,R,C]=[R,C,M];let b=this.split(u,_,y);if(w===1){x(_,b,v,S),x(b,y,v,S);continue}let P=this.split(u,y,v);if(w===2){x(b,y,P,S),x(_,b,P,S),x(_,P,v,S);continue}let F=this.split(u,v,_);x(_,b,F,S),x(b,y,P,S),x(F,P,v,S),x(b,P,F,S)}if(this.T=m,this.R=g,!d)break}return this}cut(e,t,n=null){let{P:s,T:r,R:o}=this,a=new Map,c=[],l=f=>{let m=c[f];return m===void 0&&(m=e(s[f*3],s[f*3+1],s[f*3+2]),c[f]=m=up(m)<2e-4?0:m),m},h=(f,m)=>this.split(a,f,m,l(f)/(l(f)-l(m))),u=r.length;for(let f=0;f<u;f+=3){let m=o[f/3];if(m===null||n&&!n.includes(m))continue;let g=r[f],x=r[f+1],d=r[f+2],p=!0,_=l(g),y=l(x),v=l(d);if(_>=0&&y>=0&&v>=0)continue;if(_<=0&&y<=0&&v<=0){o[f/3]=t??m;continue}let S=(R,C,w,b)=>{p?(r[f]=R,r[f+1]=C,r[f+2]=w,o[f/3]=b?t??m:m,p=!1):(r.push(R,C,w),o.push(b?t??m:m))},M=R=>Math.sign(l(R));for(;!(M(g)===0&&M(x)*M(d)<0||M(g)!==0&&M(x)!==M(g)&&M(d)!==M(g));)[g,x,d]=[x,d,g];if(M(g)===0){let R=h(x,d);S(g,x,R,M(x)<0),S(g,R,d,M(d)<0)}else{let R=M(x)===0?x:h(g,x),C=M(d)===0?d:h(g,d);S(g,R,C,M(g)<0),R!==x&&S(R,x,C,M(g)>0),C!==d&&S(x,d,C,M(g)>0)}}return this}},sM=[0,0,0],rM=i=>i<=.04045?i/12.92:((i+.055)/1.055)**2.4;function tt(i,e,{metal:t=0,paint:n=0,glow:s=0,power:r=1}={}){return{tint:[...[i>>16&255,i>>8&255,i&255].map(a=>rM(a/255)),n],finish:[e,t,s/15,r]}}var an={HEAD:1,RUN:2,TURN:3,TAIL:4,BRAKE:5,REVERSE:6,SIGN:7,RED:8,BLUE:9,DASH:10,WHITE:11,LIT:12,SEAM:13},Mi=class{constructor(){this.position=[],this.normal=[],this.tint=[],this.finish=[],this.uv=[],this.index=[]}get triangles(){return this.index.length/3}vertex(e,t,n,s,r,o,a,c=0,l=0){this.position.push(e,t,n),this.normal.push(s,r,o);let{tint:h,finish:u}=a;return this.tint.push(h[0],h[1],h[2],h[3]),this.finish.push(u[0],u[1],u[2],u[3]),this.uv.push(c,l),this.position.length/3-1}mirror([e,t]){let n=this.position.length/3,s=this.index.length;for(let r=e;r<n;r++){this.position.push(-this.position[r*3],this.position[r*3+1],this.position[r*3+2]),this.normal.push(-this.normal[r*3],this.normal[r*3+1],this.normal[r*3+2]);for(let o=0;o<4;o++)this.tint.push(this.tint[r*4+o]),this.finish.push(this.finish[r*4+o]);this.uv.push(this.uv[r*2],this.uv[r*2+1])}for(let r=t;r<s;r+=3){let[o,a,c]=[this.index[r],this.index[r+1],this.index[r+2]].map(l=>l>=e?l-e+n:l);this.index.push(o,c,a)}}turnOver([e,t]){for(let n=e;n<this.position.length/3;n++)this.position[n*3]*=-1,this.normal[n*3]*=-1;for(let n=t;n<this.index.length;n+=3)[this.index[n],this.index[n+1]]=[this.index[n+1],this.index[n]]}mark(){return[this.position.length/3,this.index.length]}move([e],t){let n=[0,0,0],s=[0,0,0];for(let r=e;r<this.position.length/3;r++){for(let l=0;l<3;l++)n[l]=this.position[r*3+l],s[l]=this.normal[r*3+l];let[o,a]=t(n,s),c=Fi(...a)||1;for(let l=0;l<3;l++)this.position[r*3+l]=o[l],this.normal[r*3+l]=a[l]/c}}surface(e,t,{inside:n=!1}={}){let{P:s,T:r,R:o}=e,a=this.mark(),c=n?-1:1,l=d=>e.normal(d),h=new Map,u=(d,p,_)=>{let y=h.get(p);y||h.set(p,y=new Map);let v=y.get(d);if(v===void 0){let S=l(d),M=_.sink?typeof _.sink=="function"?_.sink(s[d*3],s[d*3+1],s[d*3+2]):_.sink:0,R=s[d*3],C=s[d*3+1],w=s[d*3+2],b=typeof _.m=="function"?_.m(R,C,w,S):_.m;y.set(d,v=this.vertex(R-S[0]*M,C-S[1]*M,w-S[2]*M,S[0]*c,S[1]*c,S[2]*c,b))}return v},f=(d,p)=>{let _=t[d];return _?_.open||!_.sink?_.open||0:typeof _.sink=="function"?_.sink(s[p*3],s[p*3+1],s[p*3+2]):_.sink:0},m=[],g=[];for(let d=0;d<r.length;d++){let p=r[d],_=o[d/3|0];m[p]===void 0?m[p]=_:m[p]!==_&&(g[p]=!0)}let x=new Map;for(let d=0;d<r.length;d+=3){let p=o[d/3],_=t[p];_&&!_.open&&this.index.push(u(r[d],p,_),u(r[d+1],p,_),u(r[d+2],p,_));for(let y=0;y<3;y++){let v=r[d+y],S=r[d+(y+1)%3];if(!g[v]||!g[S])continue;let M=v<S?v*1e6+S:S*1e6+v,R=x.get(M);R===void 0?x.set(M,[p,v,S]):R[0]!==p&&this.wall(e,t,R,[p,v,S],l,f)}}if(n)for(let d=a[1];d<this.index.length;d+=3)[this.index[d],this.index[d+1]]=[this.index[d+1],this.index[d]]}wall({P:e},t,n,s,r,o){let a=o(n[0],n[1])<=o(s[0],n[1])?n:s,c=a===n?s:n,[l,h,u]=a,f=t[c[0]];if(!f||!f.sink&&!f.open||f.noWall)return;let m=f.wall??f.m,g=P=>[e[P*3],e[P*3+1],e[P*3+2]],x=g(h),d=g(u),p=r(h),_=r(u),y=[d[0]-x[0],d[1]-x[1],d[2]-x[2]],v=[y[1]*p[2]-y[2]*p[1],y[2]*p[0]-y[0]*p[2],y[0]*p[1]-y[1]*p[0]],S=Fi(...v)||1;for(let P=0;P<3;P++)v[P]/=S;let M=(P,F,L)=>this.vertex(P[0]-F[0]*L,P[1]-F[1]*L,P[2]-F[2]*L,...v,typeof m=="function"?m(P[0],P[1],P[2],F):m),R=M(x,p,o(l,h)),C=M(d,_,o(l,u)),w=M(d,_,o(c[0],u)),b=M(x,p,o(c[0],h));this.index.push(C,R,b,C,b,w)}grid(e,t,{closeU:n=!1,closeV:s=!1,flip:r=!1,flat:o=!1,uv:a=null}={}){let c=e.length,l=e[0].length;if(o){for(let u=0;u<c-(s?0:1);u++)for(let f=0;f<l-(n?0:1);f++){let m=e[u][f],g=e[u][(f+1)%l],x=e[(u+1)%c][(f+1)%l],d=e[(u+1)%c][f];this.quad(r?[d,x,g,m]:[m,g,x,d],t)}return this}let h=[];for(let u=0;u<c;u++){let f=[];for(let m=0;m<l;m++){let[g,x]=n?[e[u][(m+l-1)%l],e[u][(m+1)%l]]:[e[u][bi(m-1,0)],e[u][rr(m+1,l-1)]],[d,p]=s?[e[(u+c-1)%c][m],e[(u+1)%c][m]]:[e[bi(u-1,0)][m],e[rr(u+1,c-1)][m]],_=x[0]-g[0],y=x[1]-g[1],v=x[2]-g[2],S=p[0]-d[0],M=p[1]-d[1],R=p[2]-d[2];if(Fi(_,y,v)<1e-7){let O=e[u===0?1:c-2],Y=l>>1,k=O[(m+(l>>2))%l],ne=O[(m+Y+(l>>2))%l];_=k[0]-ne[0],y=k[1]-ne[1],v=k[2]-ne[2]}let C=y*R-v*M,w=v*S-_*R,b=_*M-y*S,P=(Fi(C,w,b)||1)*(r?-1:1);C/=P,w/=P,b/=P;let F=e[u][m],L=a?a(m/(l-1),u/(c-1)):[0,0];f.push(this.vertex(F[0],F[1],F[2],C,w,b,typeof t=="function"?t(F,u,m):t,L[0],L[1]))}h.push(f)}for(let u=0;u<c-(s?0:1);u++)for(let f=0;f<l-(n?0:1);f++){let m=h[u][f],g=h[u][(f+1)%l],x=h[(u+1)%c][(f+1)%l],d=h[(u+1)%c][f];r?this.index.push(m,x,g,m,d,x):this.index.push(m,g,x,m,x,d)}return this}quad([e,t,n,s],r,o=null){let a=(t[1]-e[1])*(s[2]-e[2])-(t[2]-e[2])*(s[1]-e[1]),c=(t[2]-e[2])*(s[0]-e[0])-(t[0]-e[0])*(s[2]-e[2]),l=(t[0]-e[0])*(s[1]-e[1])-(t[1]-e[1])*(s[0]-e[0]),h=Fi(a,c,l);if(h<1e-12)return this;a/=h,c/=h,l/=h;let[u,f,m,g]=[e,t,n,s].map((x,d)=>this.vertex(x[0],x[1],x[2],a,c,l,r,o?o[d][0]:0,o?o[d][1]:0));return this.index.push(u,f,m,u,m,g),this}box([e,t,n],[s,r,o],a,c=0,l=1){if(c<=0){let g=(x,d,p)=>[e+x*s,t+d*r,n+p*o];return this.quad([g(-1,-1,1),g(1,-1,1),g(1,1,1),g(-1,1,1)],a),this.quad([g(1,-1,-1),g(-1,-1,-1),g(-1,1,-1),g(1,1,-1)],a),this.quad([g(1,-1,1),g(1,-1,-1),g(1,1,-1),g(1,1,1)],a),this.quad([g(-1,-1,-1),g(-1,-1,1),g(-1,1,1),g(-1,1,-1)],a),this.quad([g(-1,1,1),g(1,1,1),g(1,1,-1),g(-1,1,-1)],a),this.quad([g(-1,-1,-1),g(1,-1,-1),g(1,-1,1),g(-1,-1,1)],a),this}c=rr(c,s,r,o);let h=l+1,u=[],f=(g,x)=>{let d=[],p=bi(c-g,1e-5);for(let[_,y,v]of[[1,1,0],[-1,1,pn/2],[-1,-1,pn],[1,-1,pn*1.5]])for(let S=0;S<=h;S++){let M=v+S/h*(pn/2);d.push([e+_*(s-c)+ca(M)*p,t+y*(r-c)+zc(M)*p,n+x])}return d};u.push(f(c,-o));for(let g=0;g<=l;g++){let x=g/bi(l,1)*(pn/2);u.push(f(c*(1-zc(x)),-o+c*(1-ca(x))))}for(let g=l;g>=0;g--){let x=g/bi(l,1)*(pn/2);u.push(f(c*(1-zc(x)),o-c*(1-ca(x))))}u.push(f(c,o));let m=this.mark();this.grid(u.slice(1,-1),a,{closeU:!0});for(let[g,x]of[[u[1],-1],[u[u.length-2],1]]){let d=this.vertex(e,t,n+x*o,0,0,x,a),p=g.map(_=>this.vertex(_[0],_[1],_[2],0,0,x,a));for(let _=0;_<p.length;_++){let y=p[_],v=p[(_+1)%p.length];this.index.push(d,...x>0?[y,v]:[v,y])}}return m&&this}lathe(e,t,n,{at:s=[0,0,0],axis:r="x",flip:o=!1,from:a=0,arc:c=pn*2}={}){let l=c>pn*2-1e-6,h=e.map(([u,f])=>Array.from({length:l?t:t+1},(m,g)=>{let x=a+g/t*c,d=ca(x)*u,p=zc(x)*u,_=r==="x"?[f,p,d]:r==="y"?[d,f,p]:[p,d,f];return[_[0]+s[0],_[1]+s[1],_[2]+s[2]]}));return this.grid(h,n,{closeU:l,flip:o})}tube(e,t,n,s,{up:r=[0,1,0],caps:o=!0,close:a=!1}={}){let c=e.length,l=e.map((h,u)=>{let f=e[a?(u+c-1)%c:bi(u-1,0)],m=e[a?(u+1)%c:rr(u+1,c-1)],g=[m[0]-f[0],m[1]-f[1],m[2]-f[2]],x=Fi(...g)||1;g=g.map(M=>M/x);let d=[g[1]*r[2]-g[2]*r[1],g[2]*r[0]-g[0]*r[2],g[0]*r[1]-g[1]*r[0]],p=Fi(...d);d=p<1e-5?[1,0,0]:d.map(M=>M/p);let _=[d[1]*g[2]-d[2]*g[1],d[2]*g[0]-d[0]*g[2],d[0]*g[1]-d[1]*g[0]],y=typeof t=="function"?t(u/(c-1)):t,[v,S]=Array.isArray(y)?y:[y,y];return Array.from({length:n},(M,R)=>{let C=R/n*pn*2+(n===4?pn/4:0),w=n===4?Math.SQRT2:1;return[0,1,2].map(b=>h[b]+d[b]*ca(C)*v*w+_[b]*zc(C)*S*w)})});if(this.grid(l,s,{closeU:!0,closeV:a,flat:n===4,flip:!0}),o&&!a)for(let h of[0,c-1]){let u=e[h],f=e[h?c-2:1],m=[u[0]-f[0],u[1]-f[1],u[2]-f[2]],g=Fi(...m)||1,x=m.map(_=>_/g),d=this.vertex(...u,...x,s),p=l[h].map(_=>this.vertex(..._,...x,s));for(let _=0;_<n;_++)this.index.push(d,...h?[p[(_+1)%n],p[_]]:[p[_],p[(_+1)%n]])}return this}};var Si={sedan:{name:"sedan",wheel:{rim:.225,width:.215,spokes:5,twin:!0,wide:.03},zFront:2.36,zRear:-2.46,wheelRadius:.35,wheelZ:1.4,wheelX:.8,archGap:.036,archFlare:.022,tuck:.07,halfWidth:[[2.36,.9],[1.4,.918],[0,.926],[-1.4,.922],[-2.46,.908]],sill:[[2.36,.265],[1.2,.245],[-1.2,.245],[-2.46,.285]],shoulder:[[2.36,.68],[1.81,.76],[1.4,.772],[0,.782],[-1.4,.795],[-2.46,.77]],edge:[[2.2,.81],[1.58,.865],[.82,.948],[.3,.97],[-.4,.985],[-1.2,1],[-1.62,.995],[-1.98,.968],[-2.27,.94]],crown:[[2.22,.04],[.95,.035],[.68,.004],[-1.71,.004],[-2.03,.018],[-2.46,.014]],tumble:[[2.36,.12],[.9,.1],[-1.64,.1],[-2.46,.115]],nose:{halfWidth:[.32,.68,2.8],edge:[.14,.74,2.6],crown:[.14,.012,2],sill:[.16,.31,2],shoulder:[.22,.62,2.6]},tail:{halfWidth:[.3,.72,2.8],edge:[.1,.91,3],crown:[.1,.008,2],sill:[.16,.36,2],shoulder:[.22,.7,2.6]},noseRake:{length:.55,y:[[.25,.045],[.36,0],[.54,0],[.68,.03],[.78,.1],[.86,.14]],plan:.085},tailRake:{length:.42,y:[[.27,.075],[.42,0],[.62,0],[.7,.012],[.9,0],[.95,.012]],plan:.065},cabin:{cowl:.82,roofFront:.04,roofRear:-1.16,deck:-1.96,roofY:[[.04,1.415],[-.55,1.45],[-1.16,1.41]],rail:[.62,.595],inset:.03,bulge:.014,roofEdge:.05,roofCrown:.035,pillars:[-.36],glassEnd:-1.56},doors:[.79,-.36,-.98],handles:[-.2,-.86],front:{lamp:{inner:[.42,.64,.755],outer:[.98,.66,.765],round:.03,drl:"none",projectors:[.28]},hood:.792,grille:{outline:[[0,.6],[.4,.6],[.41,.74],[0,.74]],round:.03,mesh:"bars",frame:.018},intake:{outline:[[0,.36],[.42,.36],[.46,.5],[0,.5]],round:.04},fogs:[.7,.42,.045,.03]},rear:{lamp:{inner:[.44,.8,.9],outer:[1.06,.752,.892],points:[[.44,.808],[.53,.774],[1.06,.752],[1.06,.892],[.44,.902]],round:.018},shelf:[.648,.045],lid:[.62,.676],strip:[.27,.876],emblem:.918,badge:[.5,.735],valance:[[0,.24],[.72,.24],[.62,.45],[0,.45]],crease:.525,reflector:[.76,.5,.055,.011],tips:[.46,.375]},plates:[.46,.775],chrome:!0,cladding:0,sign:!1,rails:!1,rearWiper:!1,interior:{seats:[-.46,-1.1]}},suv:{name:"suv",liftgate:!0,wheel:{rim:.24,width:.235,spokes:5,wide:.062,dish:.035},zFront:2.32,zRear:-2.35,wheelRadius:.38,wheelZ:1.45,wheelX:.845,archGap:.05,archFlare:.032,tuck:.065,halfWidth:[[2.32,.935],[1.45,.964],[0,.97],[-1.45,.966],[-2.35,.945]],sill:[[2.32,.38],[1.2,.335],[-1.2,.335],[-2.35,.415]],shoulder:[[2.32,.81],[1.75,.885],[1.45,.9],[0,.925],[-1.45,.955],[-2.35,.94]],edge:[[2.16,.985],[1.65,1.085],[1.1,1.12],[.82,1.125],[0,1.135],[-.95,1.15],[-1.55,1.185],[-1.9,1.2],[-2.2,1.195],[-2.35,1.17]],crown:[[2.16,.048],[.95,.042],[.68,.004],[-2.35,.004]],tumble:[[2.32,.125],[.9,.105],[-1.6,.11],[-2.35,.125]],nose:{halfWidth:[.34,.72,2.8],edge:[.14,.91,2.6],crown:[.14,.015,2],sill:[.16,.43,2],shoulder:[.22,.7,2.6]},tail:{halfWidth:[.28,.76,2.8],edge:[.06,1.15,3],crown:[.06,.004,2],sill:[.16,.46,2],shoulder:[.2,.86,2.6]},noseRake:{length:.62,y:[[.35,.085],[.5,0],[.76,.012],[.92,.075],[1.04,.145]],plan:.075},tailRake:{length:.42,y:[[.38,.085],[.52,0],[.7,0],[.8,.012],[1.06,0],[1.19,.02]],plan:.045},cabin:{cowl:.98,roofFront:.2,roofRear:-1.85,deck:-2.24,roofY:[[.2,1.73],[-.5,1.765],[-1.8,1.71]],rail:[.7,.67],inset:.035,bulge:.014,roofEdge:.055,roofCrown:.032,pillars:[-.38,-1.2],glassEnd:-1.96},doors:[.86,-.38,-1.04],handles:[-.2,-.92],front:{lamp:{inner:[.44,.83,.925],outer:[1.06,.815,.965],round:.016,drl:"l",projectors:[.36,.56]},hood:.968,grille:{outline:[[0,.625],[.5,.625],[.575,.705],[.41,.905],[0,.905]],round:.03,mesh:"bars",frame:.022},intake:{outline:[[0,.47],[.5,.47],[.53,.585],[0,.585]],round:.025},fogs:[.74,.545,.075,.045],skid:[[0,.37],[.36,.37],[.42,.455],[0,.455]]},rear:{lamp:{inner:[.5,.97,1.07],outer:[1.12,.875,1.092],points:[[.5,1],[.68,.945],[.74,.875],[1.12,.88],[1.12,1.095],[.5,1.07]],round:.016},shelf:[.735,.05],lid:[.6,.77],strip:[.27,.996],emblem:1.055,badge:[.44,.8],valance:[[0,.3],[.9,.3],[.78,.6],[0,.6]],tips:[.55,.5],spoiler:.6,reflector:[.84,.65,.05,.012],skid:[[0,.38],[.36,.38],[.4,.5],[0,.5]]},plates:[.528,.892],chrome:!1,cladding:.5,sign:!1,rails:!0,rearWiper:!0,interior:{seats:[-.42,-1.3]},privacyGlass:!0}};Si.taxi=Object.assign({},Si.sedan,{name:"taxi",moulding:.56,wheel:{rim:.212,width:.225,cap:!0},zFront:2.65,zRear:-2.91,wheelZ:1.533,wheelX:.86,halfWidth:[[2.65,.973],[1.533,.989],[0,.995],[-1.533,.993],[-2.91,.987]],sill:[[2.65,.275],[1.31,.25],[-1.31,.25],[-2.91,.3]],shoulder:[[2.65,.66],[2.01,.74],[1.533,.755],[0,.77],[-1.533,.78],[-2.91,.74]],edge:[[2.46,.835],[1.74,.885],[.9,.945],[.33,.968],[-.44,.982],[-1.31,.998],[-1.85,1],[-2.28,.99],[-2.66,.975]],crown:[[2.49,.03],[1.04,.028],[.79,.004],[-1.63,.004],[-1.85,.012],[-2.91,.01]],tumble:[[2.65,.12],[.99,.1],[-1.85,.1],[-2.91,.115]],nose:{halfWidth:[.32,.74,2.8],edge:[.13,.79,2.6],crown:[.13,.012,2],sill:[.16,.32,2],shoulder:[.22,.6,2.6]},tail:{halfWidth:[.3,.775,2.8],edge:[.1,.93,3],crown:[.1,.008,2],sill:[.16,.36,2],shoulder:[.22,.64,2.6]},noseRake:{length:.55,y:[[.25,.05],[.36,0],[.55,0],[.65,.018],[.75,.05],[.83,.1]],plan:.085},tailRake:{length:.42,y:[[.3,.075],[.44,0],[.58,0],[.66,.02],[.74,.032],[.9,.045],[.96,.075]],plan:.065},cabin:{cowl:.92,roofFront:.12,roofRear:-1.28,deck:-1.98,roofY:[[.12,1.44],[-.6,1.475],[-1.28,1.435]],rail:[.69,.665],inset:.03,bulge:.014,roofEdge:.05,roofCrown:.035,pillars:[-.38],glassEnd:-1.46},doors:[.88,-.38,-1.13],handles:[-.22,-.98],front:{lamp:{inner:[.473,.668,.772],outer:[1.064,.668,.772],round:.016,drl:"none",projectors:[.4,.7],bowls:!0,turn:"inner"},hood:.786,grille:{outline:[[0,.6],[.398,.6],[.435,.635],[.435,.758],[.398,.782],[0,.782]],round:.03,frame:.016,blackFrame:!0},intake:{outline:[[0,.35],[.645,.35],[.677,.42],[0,.42]],round:.025},crease:.57},rear:{lamp:{inner:[.602,.694,.905],outer:[1.075,.694,.915],slant:.17,round:.012,turn:"amber"},lid:[.785,.694],applique:[[0,.697],[.592,.697],[.727,.85],[0,.85]],reverse:[[.185,.706],[.271,.706],[.333,.842],[.185,.842]],crease:[.6,.44],exhaust:[.71,.39,.034,.02]},plates:[.485,.772],sign:!0,interior:{seats:[-.5,-1.24]}});Si.pickup={name:"pickup",seatY:.98,wheel:{rim:.245,width:.27,spokes:6,wide:.06,dish:.02},zFront:2.74,zRear:-2.94,wheelRadius:.435,wheelZ:1.92,wheelX:.91,archGap:.058,archPower:3.2,archFlare:.042,tuck:.065,halfWidth:[[2.74,.99],[1.92,1.02],[0,1.025],[-1.92,1.02],[-2.94,1]],sill:[[2.74,.51],[1.4,.48],[-1.4,.48],[-2.94,.52]],shoulder:[[2.74,1.12],[2.15,1.18],[1.92,1.19],[0,1.195],[-1.92,1.195],[-2.94,1.18]],edge:[[2.62,1.25],[2.15,1.29],[1.4,1.305],[1.14,1.31],[.1,1.31],[-.96,1.315],[-1.92,1.315],[-2.82,1.305]],crown:[[2.62,.042],[1.35,.038],[1.02,.005],[-2.94,.004]],tumble:[[2.74,.1],[1.14,.085],[-.96,.085],[-2.94,.09]],nose:{halfWidth:[.28,.82,3.2],edge:[.12,1.22,3.2],crown:[.12,.015,2],sill:[.18,.55,2.2],shoulder:[.18,1.04,2.8]},tail:{halfWidth:[.22,.86,3.2],edge:[.06,1.28,3],crown:[.06,.004,2],sill:[.18,.56,2.2],shoulder:[.16,1.1,2.8]},noseRake:{length:.34,y:[[.5,.045],[.62,0],[1.18,0],[1.26,.018],[1.34,.045]],plan:.038},tailRake:{length:.3,y:[[.52,.055],[.64,0],[.8,0],[.9,.018],[1.3,.022]],plan:.03},cabin:{cowl:1.2,roofFront:.52,roofRear:-.98,deck:-1.1,roofY:[[.52,1.95],[-.16,1.985],[-.98,1.96]],rail:[.79,.78],inset:.035,bulge:.012,roofEdge:.055,roofCrown:.028,pillars:[.1],glassEnd:-.98},doors:[1.1,.08,-.93],handles:[.24,-.72],front:{lamp:{inner:[.585,.995,1.19],outer:[1.02,1.01,1.18],round:.02,drl:"clamp",projectors:[.42,.62]},hood:1.215,grille:{outline:[[0,.81],[.56,.81],[.57,1.2],[0,1.2]],round:.03,mesh:"honeycomb",frame:.03,bars:[.94,1.07]},bumper:[.55,.795],fogs:[.76,.665,.04,.032],lip:.56},rear:{lamp:{inner:[.77,.86,1.23],outer:[.965,.86,1.23],round:.014},shelf:[.79,.07],lid:[.75,.822],brakeLight:1.905,press:[[0,.91],[.55,.91],[.55,1.12],[0,1.12]],handle:[0,1.175,.075],badge:[.42,.875],lettering:[1.04,.42,.045],bumper:[.5,.802]},plates:[.672,.64],mirrorScale:[1.28,1.32,1.12],chrome:!0,cladding:.55,sign:!1,rails:!1,rearWiper:!1,bed:[.8,-1.16,-2.79,.5],interior:{seats:[0,-.72]}};Si.van={name:"van",seatY:1,glassTop:2,backRound:.08,backBow:.016,hoodRound:.05,deckRound:.015,spine:1.15,glassTopRear:.56,backGlassLow:1.4,backPane:[.13,.68,1.4,2],backGlassTop:.62,backGlassWide:[.7,.68],mirrorBack:.6,mirrorDark:!0,liftgate:!0,wheel:{rim:.21,width:.225,steel:!0},zFront:2.8,zRear:-3.15,wheelRadius:.38,wheelZ:1.8,wheelX:.86,archGap:.05,archFlare:.012,tuck:.05,halfWidth:[[2.8,.95],[1.8,.99],[.8,1],[-3.08,1]],sill:[[2.8,.36],[2.1,.42],[1.2,.45],[-3.08,.48]],shoulder:[[2.8,.66],[2.2,.82],[1.6,.9],[-3.08,.92]],edge:[[2.64,.97],[2.2,1.08],[1.75,1.18],[1,1.21],[.4,1.22],[-3.08,1.22]],crown:[[2.64,.03],[1.9,.025],[1.6,.004],[-3.08,0]],tumble:[[2.8,.1],[2,.06],[1.3,.015],[-3.08,.015]],nose:{halfWidth:[.38,.74,2.6],edge:[.16,.95,2.4],crown:[.16,.01,2],sill:[.18,.4,2],shoulder:[.24,.62,2.4]},tail:{halfWidth:[.09,.93,3.2],edge:[.03,1.2,3],crown:[.03,0,2],sill:[.08,.5,2],shoulder:[.08,.9,3]},noseRake:{length:.55,y:[[.32,.06],[.45,0],[.7,0],[.85,.05],[1,.12]],plan:.09},tailRake:{length:.3,y:[[.42,.03],[.55,0],[1.16,0],[1.18,.02],[2.6,.03]],plan:.015},cabin:{cowl:1.86,roofFront:1.12,roofRear:-3.02,deck:-3.079,roofY:[[1.12,2.24],[.75,2.4],[.2,2.5],[-1,2.54],[-3.02,2.52]],rail:[.92,.94],inset:0,bulge:.006,roofEdge:.06,roofCrown:.03,pillars:[],glassEnd:.44},doors:[1.32,.42,.33,-.97],handles:[.55,.22],front:{lamp:{inner:[.48,.79,.9],outer:[1.1,.81,.92],round:.04,drl:"under",projectors:[.3]},hood:.93,grille:{outline:[[0,.555],[.4,.555],[.435,.85],[0,.85]],round:.04,mesh:"honeycomb",frame:.022,bars:[.635,.712,.789]},fogs:[.72,.47,.06,.035]},rear:{lamp:{inner:[.835,.64,1.18],outer:[1.02,.64,1.18],round:.01,turn:"amber"},shelf:[.6,.07],bumper:[.3,.612],lid:[.8,.625],press:[[.07,.95],[.68,.95],[.68,1.12],[.07,1.12]],handle:[.075,1.03,.014,.06],brakeLight:2.36,hinges:[.8,[1.3,2.05]]},plates:[.47,.78],chrome:!1,cladding:.56,mirrorScale:[1.3,2.6,1.1],sign:!1,rails:!1,rearWiper:!1,barnDoors:!0,interior:{seats:[.62]}};Si.minivan={name:"minivan",liftgate:!0,wheel:{rim:.225,width:.225,spokes:7,wide:.04},zFront:2.5,zRear:-2.67,wheelRadius:.37,wheelZ:1.515,wheelX:.845,archGap:.045,archFlare:.02,tuck:.06,halfWidth:[[2.5,.93],[1.515,.975],[0,.985],[-1.515,.98],[-2.67,.955]],sill:[[2.5,.33],[1.2,.31],[-1.2,.31],[-2.67,.38]],shoulder:[[2.5,.72],[1.5,.8],[0,.82],[-1.5,.84],[-2.67,.84]],edge:[[2.36,.88],[1.9,.95],[1.55,1],[.8,1.04],[-.5,1.07],[-1.6,1.11],[-2.3,1.13],[-2.6,1.11]],crown:[[2.36,.035],[1.6,.03],[1.4,.004],[-2.67,.004]],tumble:[[2.5,.12],[1.5,.1],[-1.5,.1],[-2.67,.12]],nose:{halfWidth:[.36,.7,2.7],edge:[.16,.86,2.5],crown:[.16,.012,2],sill:[.18,.36,2],shoulder:[.24,.62,2.5]},tail:{halfWidth:[.26,.8,2.8],edge:[.07,1.06,3],crown:[.07,.004,2],sill:[.16,.44,2],shoulder:[.2,.84,2.6]},noseRake:{length:.6,y:[[.3,.08],[.45,0],[.62,0],[.75,.04],[.9,.11]],plan:.08},tailRake:{length:.42,y:[[.38,.08],[.5,0],[.7,0],[.8,.012],[1.08,.004],[1.18,.03]],plan:.05},cabin:{cowl:1.55,roofFront:.42,roofRear:-2.2,deck:-2.55,roofY:[[.42,1.72],[-.6,1.765],[-1.6,1.755],[-2.2,1.715]],rail:[.76,.72],inset:.03,bulge:.012,roofEdge:.06,roofCrown:.03,pillars:[.28,-.98],glassEnd:-1.98},doors:[1.05,.28,-.98],handles:[.42,.15],front:{lamp:{inner:[.42,.75,.83],outer:[1.08,.765,.832],round:.035,drl:"under",projectors:[.36]},hood:.84,grille:{outline:[[0,.4],[.4,.4],[.47,.62],[0,.62]],round:.07,mesh:"bars",frame:.014},fogs:[.7,.47,.05,.035],lip:.345},rear:{lamp:{inner:[.42,.97,1.05],outer:[1.15,.9,1.08],points:[[.42,.995],[.62,.955],[.74,.895],[1.15,.905],[1.15,1.08],[.42,1.055]],round:.016},shelf:[.72,.05],lid:[.64,.755],strip:[.27,1],emblem:1.055,badge:[.5,.79],valance:[[0,.28],[.8,.28],[.7,.54],[0,.54]],tips:[.5,.45],spoiler:.62,reflector:[.8,.6,.055,.012],crease:.6},plates:[.49,.89],chrome:!1,cladding:0,sign:!1,rails:!1,rearWiper:!0,interior:{seats:[.14,-.86,-1.86]},privacyGlass:!0};Si.police={...Si.suv,name:"police",wheel:{rim:.235,width:.245,steel:!0,dark:!0},rails:!1,police:!0,person:"officer"};for(let i of Object.values(Si))i.skin=i.police?"suv":i.name;var _u=[512,1024],Ns=(i,e,t,n)=>[i/_u[0],1-(e+n)/_u[1],(i+t)/_u[0],1-e/_u[1]],li={ad:Ns(8,256,504,64),route:Ns(8,512,504,64),number:Ns(256,66,128,48),taxi:Ns(0,66,256,108),nypd:Ns(0,176,256,78),courtesy:Ns(256,176,256,78),plateTaxi:Ns(0,0,127,64),plate0:Ns(128,0,128,64),plate1:Ns(256,0,128,64),plate2:Ns(384,0,128,64)};var yp={};z1(yp,{AMBER:()=>da,BOWL:()=>Hc,BRAKE:()=>ro,CHROME:()=>ui,DARK_GLASS:()=>xp,DETAIL:()=>vp,FAR_HEAD:()=>io,GAP:()=>bu,GLOSS:()=>xn,HEAD:()=>Wc,LENS:()=>cM,PAINT:()=>Zn,PLASTIC:()=>Tn,REVERSE:()=>_p,RUBBER:()=>fa,RUN:()=>so,SATIN:()=>Bi,SEAM:()=>Vc,STEEL:()=>Gc,TAIL:()=>aM,TAIL_BAR:()=>Mu,UNDER:()=>Us,bodyShape:()=>Xc,cutSkin:()=>Tu,cutter:()=>wu,lamp:()=>Un,lampOutline:()=>gp,mirrored:()=>yu,onEnd:()=>qc,sideGlass:()=>Su});var{abs:no,cos:Dg,exp:oM,hypot:vu,max:hi,min:Ji,sin:Ng}=Math,Zn=tt(16777215,.075,{paint:1,metal:.004}),bu=tt(328966,.9),Vc=tt(328966,.4,{glow:an.SEAM}),Tn=tt(1513498,.62),Us=tt(657931,.95),fa=tt(723724,.75),xn=tt(460809,.06,{metal:.004}),ui=tt(13949148,.12,{metal:1}),Bi=tt(10133155,.35,{metal:1}),Gc=tt(5593180,.5,{metal:1}),Hc=tt(12106946,.18,{metal:1}),xp=tt(395274,.04,{metal:.004}),Un=(i,e,t=1,n=.12)=>tt(i,n,{metal:.004,glow:e,power:t}),Wc=Un(15265524,an.HEAD),io=Un(10133928,an.HEAD),so=Un(15265524,an.RUN),da=Un(13130248,an.TURN),aM=Un(6948104,an.TAIL,.35),Mu=Un(10094090,an.TAIL,1),cM=Un(4850438,an.BRAKE,.4),ro=Un(7996680,an.BRAKE),_p=Un(13225682,an.REVERSE);function Xc(i,e=!1){let t=Ds(i.halfWidth),n=Ds(i.sill),s=Ds(i.shoulder),r=Ds(i.edge),o=Ds(i.crown),a=Ds(i.tumble),c=Ds(i.noseRake.y),l=Ds(i.tailRake.y),h=i.cabin,u=Ds(h.roofY),f=r(h.cowl),m=r(h.deck),g=u(h.roofFront)-.01,x=u(h.roofRear)-.01,d=vu(h.cowl-h.roofFront,g-f),p=vu(h.deck-h.roofRear,x-m),_=(g-f)/d,y=(h.cowl-h.roofFront)/d,v=(x-m)/p,S=(h.roofRear-h.deck)/p,M=i.wheelRadius+i.archGap,R=i.crease??.006,[C,w]=!e&&i.rear.shelf||[9,0],b=i.corner?.[0]??.26,P=i.corner?.[1]??.2,F=i.hoodRound??.05,L=Me=>dt(h.rail[1],h.rail[0],Nn((Me-h.roofRear)/(h.roofFront-h.roofRear),0,1)),O=NaN,Y,k,ne,Z,ge,J,fe,we,Be,ce=(Me,Te,Ee)=>{Ee!==O&&(O=Ee,Y=t(Ee),k=n(Ee),ne=s(Ee),Z=r(Ee),ge=o(Ee),J=a(Ee),fe=u(Ee),we=L(Ee),Be=Y-J-h.inset);let ke=(ne-Te)/(ne-k),je=(Te-ne)/(Z-ne),We=Y;ke>0?We-=i.tuck*Ji(ke,1.4)**2.2+(i.hollow??.009)*oM(-(((ke-.62)/.2)**2)):We-=J*Ji(je,1.5)**1.6+R*ua(0,.12,je);let N=vu(Te-i.wheelRadius,no(Ee)-i.wheelZ)-M;N<.12&&(We+=i.archFlare*(1-ua(.02,.12,N))*(1-ua(.5,1,je)));let q=Me/Y,H=Ee<0?-9:Ee-(i.zFront-c(Te)-i.noseRake.plan*q*q),E=Ee>0?-9:i.zRear+l(Te)+w*ua(C-.008,C+.012,Te)+i.tailRake.plan*q*q-Ee,de=wn(wn(Me-We,H,b),E,P);if(de=wn(de,Te-Z-ge*(1-q*q),Ee>h.cowl?F:i.deckRound??.035),de=wn(de,k-Te,.05),Te<Z-.1)return de;let W=(Te-Z)/(fe-Z),$=(Me-dt(Be,we,W)-h.bulge*4*W*(1-W))*.96,X=Me*Me;return $=wn($,(Ee-h.cowl+(i.bow??.14)*X)*_+(Te-f)*y,.09),$=wn($,(h.deck+(i.backBow??.1)*X-Ee)*v+(Te-m)*S,i.backRound??.07),$=wn($,Te-fe+h.roofCrown*(X/(we*we)),h.roofEdge*1.6),$=hi($,Z-.05-Te),-wn(-de,-$,.018)};return Object.assign(ce,{W:t,sill:n,shoulder:s,edge:r,roofY:u,rail:L,side:(Me,Te)=>lM(ce,Me,Te),archR:M})}function qc(i,e,t,n,s){let r=t>0?i.zFront-.2:-i.zRear-.17,o=n,a=t>0?i.zFront:-i.zRear;for(let c=0;c<30;c++){o=n-hi(0,r-a);let l=e(o,s,a*t);if(no(l)<5e-4)break;a-=l}return[o,s,a*t]}var lM=(i,e,t)=>{let n=0,s=1.6;for(let r=0;r<26;r++){let o=(n+s)/2;i(o,e,t)<0?n=o:s=o}return s};function Su(i,e){let t=i.cabin,n=u=>e.edge(u)+(i.beltRise??.028),s=u=>Ji(i.glassTop??9,e.roofY(u)-t.roofCrown-(i.railDrop??.062)),r=t.cowl-.12,o=t.glassEnd,a=[],c=9,l=t.roofFront-.055,h=i.glassTopRear??Ji(t.roofRear+.1,o+.28);for(let u=0;u<=c;u++){let f=dt(r,o,u/c);a.push([f,n(f),u===0?.012:u===c?.05:0])}for(let u=0;u<=c;u++){let f=dt(h,l,u/c);a.push([f,s(f),u===c?.05:u===0?.09:0])}return{outline:fp(a.reverse()),bottom:n,top:s}}var gp=({inner:[i,e,t],outer:[n,s,r],points:o,round:a,slant:c=0})=>$i(o??[[i,e],[n,s],[n,r],[i+c,t]],a),yu=i=>[...i,...i.filter(([e])=>e>1e-6).map(([e,t])=>[-e,t]).reverse()],vp=[{nu:24,nv:40,bend:.28,least:.028,rounds:3,cut:.1},{nu:14,nv:24,bend:.4,least:.09,rounds:3,cut:.16},{nu:11,nv:20,bend:.4,least:.12,rounds:2,cut:.22}];function wu(i){let e=[],t=[];return{fine:(n,s,r=!1)=>e.push([n,s,r]),cut:(...n)=>t.push(n),make(){i.refine((n,s,r,o)=>{for(let[a,c,l]of e){if(o<=c)continue;let h=a(n,s,r);if(h<o*.6&&(l||h>o*-.6))return c}return 9},3);for(let n of t)i.cut(...n);return i}}}var pp=new Map;function hM(i,e,t){let n=`${i.skin}${t}`;if(pp.has(n))return pp.get(n).copy();let s=vp[t],r=new ha(i.rear.shelf?Xc(i,!0):e),o=i.spine??(e.sill(0)+e.edge(0))/2,a=i.zFront-.5,c=i.zRear+.45,l=.2;return r.sheet(s.nu,s.nv,(h,u)=>{let f=(h-.5)*pn,m=u<l?u/l-1:u>1-l?(u-1+l)/l:0,g=m*pn/2,x=dt(c,a,Nn((u-l)/(1-2*l),0,1)),d=no(m)===1?0:Dg(g);return[0,o,x,h===0||h===1?0:Dg(f)*d,Ng(f)*d,Ng(g)]}).weld(),r.refine(()=>9,s.rounds,{bend:s.bend,least:s.least}),i.rear.shelf&&uM(r,e,i,t<2?[-.008,.002,.012]:[0,.012]),pp.set(n,r),r.copy()}function uM(i,e,t,n){let[s,r]=t.rear.shelf,o=n.map(l=>s+l),a=t.zRear+.6;for(let l of o)i.cut((h,u,f)=>f<a?u-l:1);let{P:c}=i;i.f=e,i.N=[];for(let l=0;l<c.length;l+=3){if(c[l+2]>a)continue;let h=c[l+1];if(h>o[0]&&h<o.at(-1)&&(h=c[l+1]=o.reduce((m,g)=>no(g-h)<no(m-h)?g:m)),h<=o[0])continue;let u=c[l+2]-.02,f=u+r+.04;if(!(e(c[l],h,u)<0||e(c[l],h,f)>0)){for(let m=0;m<14;m++){let g=(u+f)/2;e(c[l],h,g)>0?u=g:f=g}c[l+2]=f}}}function Tu(i,e,t,n=!1){let s=vp[t],r=i.cabin,o=hM(i,e,t),a=wu(o),{outline:c}=Su(i,e),l=dp(c),h=e.edge(r.cowl),u=e.roofY(r.roofFront)-r.roofCrown,f=e.roofY(r.roofRear)-r.roofCrown-(i.backGlassTop??.075),m=i.backGlassLow??e.edge(r.deck)+.04,g=$i(yu([[0,h-.03],[e.W(r.cowl)-.24,h-.03],[r.rail[0]-.045,u-.045],[0,u-.03]]),.05),x=i.backGlassWide??[e.W(r.deck)-.27,r.rail[1]-.075],d=i.backPane,p=i.noBackGlass?()=>1:d?$i([[d[0],d[2]],[d[1],d[2]],[d[1],d[3]],[d[0],d[3]]],.05):$i(yu([[0,m],[x[0],m],[x[1],f],[0,f+.01]]),.06),_=(r.cowl+r.roofRear)/2,y={side:(J,fe,we)=>J<.3?1:l(we,fe),front:(J,fe,we)=>we<r.roofFront-.15||we>r.cowl+.12?1:g(J,fe),back:(J,fe,we)=>we>Ji(_,r.roofRear+.1)?1:p(J,fe)};for(let J of Object.values(y))a.fine(J,s.cut);d&&t<2&&a.fine(y.back,.035);let v=t<2?.014:0;if(n||(a.cut(y.side,"frame"),a.cut(y.front,"frit",[0]),i.noBackGlass||a.cut(y.back,"frit2",[0])),t<3){let J=[9,...r.pillars,-9];for(let fe=0;fe+1<J.length;fe++){let we=J[fe]-.045,Be=J[fe+1]+.045;a.cut((ce,Me,Te)=>hi(ce<.3?1:l(Te,Me)+v,Te-we,Be-Te),`side${fe}`,[n?0:"frame"])}a.cut((fe,we,Be)=>y.front(fe,we,Be)+v*1.6,"front",[n?0:"frit"]),a.cut((fe,we,Be)=>y.back(fe,we,Be)+v*1.6,"back",[n?0:"frit2"])}if(n)return{skin:a.make()};for(let[J,fe]of[["arch",i.wheelZ],["arch2",-i.wheelZ]]){let we=i.archPower??2,Be=(ce,Me,Te)=>ce<.45?1:(no((Me-i.wheelRadius)/e.archR)**we+no((Te-fe)/e.archR)**we)**(1/we)*e.archR-e.archR;a.fine(Be,s.cut),a.cut(Be,J),i.cladding&&a.cut((ce,Me,Te)=>Be(ce,Me,Te)-.05,"clad",[0])}let S=(J,fe,we)=>fe-e.sill(we)-.012;if(t===2&&a.fine(S,s.cut),a.cut(S,"under",[0]),i.cladding&&a.cut((J,fe)=>fe-i.cladding,"clad",[0]),i.bed){let[J,fe,we]=i.bed,Be=(ce,Me,Te)=>Me<e.edge(Te)-.1?1:wn(wn(ce-J,Te-fe,.05),we-Te,.05);a.fine(Be,s.cut*1.5),a.cut(Be,"bed",[0])}let{front:M,rear:R}=i,C=(J,fe)=>J+hi(0,i.zFront-.2-fe),w=(J,fe)=>J+hi(0,fe-i.zRear-.17),b=(J,fe=.8)=>J>i.zFront-fe,P=(J,fe=.7)=>J<i.zRear+fe,F=(J,fe)=>a.fine(J,fe*[1,2,3][t],!0),L=gp(M.lamp),O=gp(R.lamp),Y=(J,fe,we)=>b(we)?L(C(J,we),fe):1,k=(J,fe,we)=>P(we)?O(w(J,we),fe):1;F(Y,.045),F(k,R.shelf&&t>1?.09:.045),a.cut(Y,"head",[0]),R.shelf&&t<2&&a.cut((J,fe,we)=>k(J,fe,we)-.007,"bezel",[0]),a.cut(k,"tail",[0,"bezel"]);let ne=(J,fe,we,Be=b,ce=.06,Me=[0,"clad"])=>{let Te=$i(yu(J),fe),Ee=(je,We,N)=>Be(N,.5)?Te(je,We):1,ke=J.map(je=>je[1]);return F(Ee,Ji(ce,(hi(...ke)-Ji(...ke))/3)),a.cut(Ee,we,Me),Te},Z=(J,fe,we,Be,ce=b)=>a.cut((Me,Te,Ee)=>ce(Ee,.5)?fe(Me,Te)+we:1,Be,[J]),ge=(J,fe,we,Be,ce,Me)=>{for(let Te=Me;Te>we;Te-=Be)a.cut((Ee,ke)=>ke-Te-ce,fe,[J]),a.cut((Ee,ke)=>ke-Te+ce,J,[fe])};if(M.grille){let{outline:J,round:fe,frame:we}=M.grille,Be=ne(J,fe,"grilleFrame");if(Z("grilleFrame",Be,we,"grille"),t<2&&!M.grille.solid){let ce=Ji(...J.map(ke=>ke[1])),Me=hi(...J.map(ke=>ke[1])),Te=M.grille.count??5,Ee=(Me-ce-we*2)/Te;ge("grille","bar",ce+we,Ee,Ee*(M.grille.weight??.2),Me-we-Ee/2)}}if(M.intake&&ne(M.intake.outline,M.intake.round,"intake"),t<2&&M.fogs){let[J,fe,we,Be]=M.fogs,ce=$i([[J-we,fe-Be],[J+we,fe-Be],[J+we,fe+Be],[J-we,fe+Be]],Ji(we,Be)*.6);F((Me,Te,Ee)=>b(Ee,.6)?ce(C(Me,Ee),Te):1,.03),a.cut((Me,Te,Ee)=>b(Ee,.6)?ce(C(Me,Ee),Te):1,"fog",[0,"clad"])}if(M.skid&&ne(M.skid,.02,"skid"),R.valance&&ne(R.valance,.02,"valance",P),R.skid&&t<2&&ne(R.skid,.02,"skid",P,.06,[0,"clad","valance"]),R.applique&&ne(R.applique,.02,"applique",P,.06,[0]),R.reverse&&mp(a,R.reverse,"reverse",P,["applique",0],F),t<2){let[,J]=i.plates;R.press&&mp(a,R.press,"press",P,[0],F,.06),R.shelf&&mp(a,[[-.18,J-.095],[.18,J-.095],[.18,J+.1],[-.18,J+.1]],"well",P,[0,"bumper2"],F,.05)}for(let[J,fe,we,Be]of[["bumper",...M.bumper??[0,0],b],["bumper2",...R.bumper??[0,0],P]])we&&a.cut((ce,Me,Te)=>Be(Te,.6)?hi(fe-Me,Me-we):1,J,[0,"clad"]);if(t<3){let{inner:[J,fe,we],outer:[Be]}=R.lamp,ce=we-fe>(Ji(Be,1.1)-J)*.7,Me=R.reverse?"brake":"reverse",Te=dt(fe,we,.36),Ee=dt(fe,we,.18);a.cut((We,N,q)=>O(w(We,q),N)+.012,"lens",["tail"]);let ke=(We,N,q,H)=>{for(let E=N;E>q;E-=H)a.cut((de,W,$)=>We(de,W,$)-E-.007,"rib",["lens"]),a.cut((de,W,$)=>We(de,W,$)-E+.007,"lens",["rib"])};R.shelf&&!t&&(ce?ke((We,N)=>N,we-.03,Te,.034):ke((We,N,q)=>w(We,q),1,J,.038));let je=["lens","rib"];if(ce)a.cut((We,N)=>N-Te,"turn",je),a.cut((We,N)=>N-Ee,Me,["turn"]);else{let We=dt(J,Be,.36),N=dt(fe,we,.46);a.cut((q,H)=>H-N,"turn",je),a.cut((q,H,E)=>w(q,E)-We,Me,["turn"])}}return t<2&&fM(i,e,a,l,{near:b,far:P,uf:C,ur:w,level:t,fine:F}),{skin:a.make()}}function mp(i,e,t,n,s,r,o=.04){let a=$i(e,.012),c=(l,h,u)=>n(u,.5)?a(l,h):1;r(c,o),i.cut(c,t,s)}function fM(i,e,t,n,{near:s,far:r,level:o}){let a=i.cabin,c=o?.0035:.0024,l=[0,"clad"],h=(v,S,M=l)=>{t.fine(v,o?.2:.11),t.cut((R,C,w)=>v(R,C,w)-c,"gap",M),t.cut((R,C,w)=>v(R,C,w)+c,S,["gap"])},[u,...f]=i.doors,m=v=>e.sill(v)+.075,g=u;f.forEach((v,S)=>{let M=e.archR+.035,R=v<0?-i.wheelZ:i.wheelZ;h((w,b,P)=>{if(w<.4)return 1;let F=.06,L=wn(wn(P-g,v-P,F),m(P)-b,F),O=hi(L,b-e.edge(P)),Y=hi(n(P,b)-.03,v-P,S?P-g:-1);return hi(Ji(O,Y),S===f.length-1?M-vu(b-i.wheelRadius,P-R):-1)},`door${S}`),g=v});let x=i.front.hood,d=i.hoodWide??.1;if(h((v,S,M)=>M<a.cowl-.2?1:wn(wn(v-(e.W(M)-d-(i.hoodTaper??.12)*ua(a.cowl,i.zFront,M)),a.cowl-.02-M+.14*v*v,.03),x-S,.03),"hood"),i.rear.lid){let[v,S]=i.rear.lid,M=i.liftgate?e.roofY(a.roofRear)-.075:9,R=i.liftgate?i.zRear+.75:a.deck-.02;h((C,w,b)=>wn(wn(C-v,b-R-(i.liftgate?0:.1*C*C),.03),hi(S-w,w-M),.03),"lid"),i.barnDoors&&h((C,w,b)=>b<i.zRear+.4?hi(C-.0025,S-w,w-M):1,"lid2",["lid"])}h((v,S,M)=>s(M,.95)?hi(S-i.front.lamp.outer[1]+.02-.12*(i.zFront-M),i.wheelZ+.25-M):1,"bumperF"),i.rear.shelf||h((v,S,M)=>r(M,.95)?hi(S-Ji(i.rear.lamp.outer[1],i.rear.lid?.[1]??9)+.012,M+i.wheelZ+.25):1,"bumperR");let p=i.fuel??-i.wheelZ-.05,_=e.shoulder(p)-.02,y=$i([[p-.09,_-.075],[p+.09,_-.075],[p+.09,_+.075],[p-.09,_+.075]],.03);o||h((v,S,M)=>v<.5?1:y(M,S),"fuel")}var{abs:Yc,cos:Qi,hypot:dM,max:Mp,min:Zc,sin:Oi}=Math,oo=tt(1842464,.55),Bg=tt(3355962,.9),fA=tt(6250596,.8),ao=tt(2303016,.7),bp=tt(1052947,1),Sp=tt(6117973,.95),Ug=Un(660512,an.DASH,.6,.1),co=(i,e,t,n,s)=>{let r=Qi(t),o=Oi(t);i.move(e,([a,c,l],[h,u,f])=>[[a,n+(c-n)*r-(l-s)*o,s+(l-s)*r+(c-n)*o],[h,u*r-f*o,f*r+u*o]])};function pa(i,e,{rim:t,width:n,spokes:s=5,twin:r=!1,wide:o=.05,dish:a=.03,finish:c=Bi,steel:l=!1,cap:h=!1,dark:u=!1},f){u&&(c=tt(1710877,.45));let m=[36,20,12,8][f],g=n/2,x=e-t;if(f===3){let y=g*.8+.06;i.lathe([[0,y],[t,y]],m,h||l?c:{...c,tint:c.tint.map((v,S)=>S<3?v*.55:v)}),i.lathe([[t,y],[e,y],[e,-g]],m,fa);return}let d=[[t-.004,g*.8],[t+.012,g*.93],[t+x*.45,g*1.03],[e-.022,g*.95],[e-.006,g*.82]];if(f===0)for(let y of[.5,.17,-.17,-.5])d.push([e,g*y+.012],[e-.008,g*y+.005],[e-.008,g*y-.005],[e,g*y-.012]);else d.push([e,g*.6],[e,-g*.6]);d.push([e-.006,-g*.82],[e-.022,-g*.95],[t,-g*.9]),i.lathe(d,m,fa);let p=g*.8,_=tt(1052947,.6);if(i.lathe([[t,p],[t-.008,p+.006],[t-.018,p+.002],[t-.024,p-.03],[t-.034,-g*.5]],m,c,{flip:!0}),f<2&&(i.lathe([[.05,0],[t*.78,0],[t*.78,-.02]],m,Gc),i.box([-.005,0,-t*.62],[.035,.07,.035],tt(3816512,.6,{metal:1}),.012)),i.lathe([[0,-.03],[t,-.03]],m,_),l||h){let y=t-.02;i.lathe([[0,p-.002],[.03,p-.002],[.045,p-.012],[.07,p-.016],[y*.6,p-.004],[y*.8,p-.006],[y,p-.026]],m,c);let v=f<2?h?18:8:0;for(let S=0;S<v;S++){let M=S/v*pn*2,R=h?.012:.022,C=(w,b,P)=>[P,Oi(M)*w+Qi(M)*b,Qi(M)*w-Oi(M)*b];i.quad([C(y*.68,-R*.7,p-.0035),C(y*.68,R*.7,p-.0035),C(y*.9,R,p-.0125),C(y*.9,-R,p-.0125)],_)}}else{let v=r?s*2:s;for(let S=0;S<v;S++){let M=r?(S%2?1:-1)*.17:0,R=(r?Math.floor(S/2):S)/s*pn*2+pn/2,C=R+M,w=R+M*.55,b=[],P=f===0?5:2;for(let F=0;F<=P;F++){let L=F/P,O=dt(.062*.8,t-.018,L),Y=dt(w,C,L),k=dt(o*.62,o*.5,L)*(1+.5*(2*L-1)**4),ne=p-a*(1-L)**1.5-.004,Z=dt(.03,.018,L),ge=(J,fe)=>[ne+fe,Oi(Y)*O+Qi(Y)*J,Qi(Y)*O-Oi(Y)*J];b.push([ge(k,-Z),ge(k*.86,-.004),ge(k*.62,0),ge(-k*.62,0),ge(-k*.86,-.004),ge(-k,-Z)])}i.grid(b,c,{flip:!0})}if(i.lathe([[0,p-a+.004],[.028,p-a+.004],[.034,p-a],[.062,p-a-.002],[.062+.012,p-a-.03]],Mp(m>>1,8),c),f===0)for(let S=0;S<5;S++){let M=S/5*pn*2+.3;i.lathe([[0,p-a+.003],[.008,p-a+.003],[.009,p-a-.004]],6,Gc,{at:[0,Oi(M)*.047,Qi(M)*.047]})}}}function Eu(i,e,t,n){let s=t.archR+.012,r=[16,12,8,5][n];for(let o of[e.wheelZ,-e.wheelZ]){let a=t.W(o)-.012,c=a-.42,l=[0,e.wheelRadius,o],h=Math.asin(Nn((t.sill(o)+.03-e.wheelRadius)/s,-.5,.5));i.lathe([[s,c],[s,a]],r,Us,{at:l,from:h,arc:pn-2*h}),i.lathe([[.02,c],[s,c]],r,Us,{at:l,from:h,arc:pn-2*h})}}function Og(i,e,t){let n=e.cabin,s=e.zRear,r=e.zFront,o=(d,p,_,y)=>{let v=0,S=1,M=dM(p,y-d),R=p/M*4,C=(y-d)/M*4;for(let w=0;w<18;w++){let b=(v+S)/2;t(R*b,_,d+C*b)<0?v=b:S=b}return[R*v,_,d+C*v]},a=(d,p)=>{for(let _=0;_+1<d.length;_++)for(let y=0;y+1<d[_].length;y++){let v=[d[_][y],d[_][y+1],d[_+1][y+1],d[_+1][y]],S=p(_,(v[0][2]+v[1][2])/2),M=v.map(R=>{let C=la(t,Mp(R[0],.001),R[1],R[2]);return i.vertex(...R,R[0]?C[0]:0,C[1],C[2],S)});i.index.push(M[0],M[2],M[1],M[0],M[3],M[2])}},c=d=>{let p=t.sill(d)+.2,_=3.2;for(let y=0;y<16;y++){let v=(p+_)/2;t(0,v,d)<0?p=v:_=v}return[0,p,d]},l=d=>[[0,r],[.6,r],[.9,r-.12],[1,r-.5],[1,e.wheelZ-.6],[1,0],[1,.6-e.wheelZ],[1,s+.45],[.9,s+.12],[.6,s],[0,s]].map(([p,_])=>o(Nn(_,s+.6,r-.6),p,d(_),_)),h=l(d=>t.edge(d)-.035),u=l(d=>t.sill(d)+.05);a([h.map(([,,d])=>c(Nn(d,s+.1,r-.1))).map(d=>d[2]<n.cowl&&d[2]>n.deck?[0,t.edge(d[2]),d[2]]:d),h,l(d=>dt(t.sill(d),t.edge(d),.45)),u,u.map(([,d,p])=>[0,d,p])],(d,p)=>d===3?Us:!d&&e.bed&&p<e.bed[1]?Tn:Zn);let f=(d,p,_)=>[[0,1],[.75,1],[1,.9],[1,.6],[1,.35],[1,.1],[.7,0],[0,0]].map(([y,v])=>{let S=dt(p,_,v);return o(Nn(S,n.roofRear+.15,n.roofFront-.15),y,d(Nn(S,p,_)),S)}),m=f(d=>t.roofY(Nn(d,n.roofRear,n.roofFront))-.1,n.roofRear,n.roofFront),g=f(d=>t.edge(d)+.05,n.deck,n.cowl),x=e.blindFrom?n.pillars[e.blindFrom-1]:-9;a([m.map(([,,d])=>c(Nn(d,n.roofRear,n.roofFront))),m,g,g.map(([d,p,_])=>[d,p-.12,_])],(d,p)=>d===1&&p>x?xp:Zn);for(let d of[e.wheelZ,-e.wheelZ]){let p=t.side(t.shoulder(d),d)+.012,_=(S,M)=>i.vertex(p,e.wheelRadius+Oi(M)*S,d+Qi(M)*S,1,0,0,Us),y=_(0,0),v=Array.from({length:7},(S,M)=>_(t.archR,M/6*(pn+.4)-.2));for(let S=0;S<6;S++)i.index.push(y,v[S+1],v[S])}for(let[{inner:[d,p,_],outer:[y,v,S]},M,R]of[[e.front.lamp,1,io],[e.rear.lamp,-1,ro]]){let C=(P,F)=>{let L=0,O=M*4;for(let Y=0;Y<16;Y++){let k=(L+O)/2;t(P,F,k)<0?L=k:O=k}return[P,F,L+M*.03]},w=Zc(y,t.W(M*2.2)-.12),b=[C(d,p),C(w,v),C(w,S),C(d,_)];i.quad(M>0?b:b.reverse(),R),M>0&&i.quad([C(0,p-.06),C(d-.08,p-.06),C(d-.05,_),C(0,_)],xn)}}function Kc(i,e,t,n,s,r,o=0,[a,c]=[.152,.076],l=!0){let h=s;for(let d=0,p=s,_=s+n*1.2;d<22;d++)h=(p+_)/2,e(0,t-c*.5,h)<0?p=h:_=h;h+=n*(.012-o),l&&i.box([0,t,h-n*.007],[a+.007,c+.007,.006],xn,.004);let u=(d,p)=>[d*a*n,t+p*c,h],[f,m,g,x]=r;i.quad([u(-1,-1),u(1,-1),u(1,1),u(-1,1)],tt(16777215,.45),[[f,m],[g,m],[g,x],[f,x]])}function kg(i,e,t,n){let s=e.cabin,[r,o,a]=e.mirrorScale??[1,1,1],c=s.cowl-(e.mirrorBack??.42),l=t.edge(c)+.1*o+(e.mirrorUp??.01),h=t.side(t.edge(c)+.02,c);if(n<3){let u=h+.06+.11*r,f=i.mark();i.box([u,l,c],[.098*r,.062*o,.05*a],e.mirrorDark?Tn:Zn,.048,[4,2,1][n]);let m=c-.018*a;if(n<2&&i.move(f,([g,x,d],p)=>[[g,x,Mp(d,m)],d<m?[0,0,-1]:p]),i.move(f,([g,x,d],p)=>[[g,l+(x-l)*(1-.25*(g-u)/(.1*r)*.5),d-.25*(g-u)],p]),n<2){i.tube([[h-.03,l-.075*o,c+.02],[h+.04,l-.06*o,c+.015],[u-.04,l-.045*o,c+.01]],[.03,.012],8,Tn);let g=tt(10134702,.03,{metal:1}),x=Array.from({length:24},(y,v)=>{let S=v/24*pn*2,M=(Yc(Qi(S))**5+Yc(Oi(S))**5)**-.2;return[Qi(S)*M*.084*r,Oi(S)*M*.05*o]}),d=([y,v])=>i.vertex(u+y,l+v*(1-1.25*y/r),m-.25*y-.002,-.24,0,-.97,g),p=d([0,0]),_=x.map(d);_.forEach((y,v)=>i.index.push(p,_[(v+1)%24],y))}}if(n<2){for(let m of e.handles){let g=t.edge(m)-(e.handleDrop??.105),x=(p,_)=>[t.side(g,m+p)+_,g,m+p];i.tube([x(.1,0),x(.085,.026),x(0,.032),x(-.085,.026),x(-.1,0)],[.007,.014],8,e.chrome?ui:Zn);let d=(p,_)=>[t.side(g+_,m+p)+.0015,g+_,m+p];i.quad([d(.07,-.022),d(-.07,-.022),d(-.07,.022),d(.07,.022)],tt(789517,.5))}let{bottom:u}=Su(e,t),f=Array.from({length:n?6:14},(m,g)=>{let x=dt(s.cowl-.12,s.glassEnd,g/(n?5:13)),d=u(x)-.004;return[t.side(d,x)+.002,d,x]});i.tube(f,[.007,.007],5,e.chrome?ui:xn)}if(e.rails&&n<3){let u=Array.from({length:9},(f,m)=>{let g=m/8,x=dt(s.roofFront-.12,s.roofRear+.12,g);return[t.rail(x)-.07,t.roofY(x)+(m%8?.024:-.03),x]});i.tube(u,[.014,.014],n<1?8:4,e.railDark?xn:Bi)}n<1&&pM(i,e,t)}function pM(i,e,t){let{inner:[n,s,r],outer:[o,a,c],projectors:l=[.4],bowls:h,drl:u}=e.front.lamp,f=(x,d,p)=>{let[_,,y]=qc(e,t,1,x,d),v=la(t,_,d,y,[0,0,0]);return[[_-v[0]*p,d,y-v[2]*p],v]};for(let x of l){let d=dt(n,Zc(o,1.05),x),p=dt((s+r)/2,(a+c)/2,x),_=Zc((r-s)*(h?.46:.36),.052),[[y,,v]]=f(d,p,.045);i.lathe([[0,.012],[_*.5,.009],[_*.8,0]],18,Wc,{at:[y,p,v],axis:"z"}),i.lathe([[_*.8,.002],[_,.024],[_*1.08,.022],[_*1.08,-.01]],18,h?Hc:ui,{at:[y,p,v],axis:"z"})}let m=(x,d,p)=>{let _=[];for(let y=0;y<=10;y++){let v=y/10,[S]=f(dt(x[0],d[0],v),dt(x[1],d[1],v),.016);_.push(S)}i.tube(_,[.004,.005],6,p)},g=.013;(u==="under"||u==="l"||u==="clamp")&&m([n+.02,s+g],[o-.02,a+g],so),(u==="l"||u==="clamp")&&m([n+.018,s+g],[n+.022,r-g],so),u==="clamp"&&m([n+.02,r-g],[o-.02,c-g],so),m([dt(n,o,.86),a+.02],[dt(n,o,.86),c-.02],da)}function zg(i,e,t,n){let s=e.cabin;if(n>1)return;let r=(o,a)=>{let c=dt(t.edge(s.cowl),t.roofY(s.roofFront),a),l=s.roofFront-.3,h=s.cowl+.4;for(let u=0;u<22;u++){let f=(l+h)/2;t(Yc(o),c,f)<0?l=f:h=f}return[o,c+.008,l+.012]};for(let[o,a]of[[-.1,.52],[-.68,-.06]])i.tube([r(o,.03),r((o+a)/2,.045),r(a,.075)],[.006,.006],5,Tn),i.tube([r(o-.02,.005),r((o+a)/2,.05)],[.008,.005],5,Tn);if(e.rearWiper){let o=e.zRear,a=e.backGlassLow??t.edge(s.deck)+.04,c=(l,h)=>{let u=o+1.6,f=o-.3;for(let m=0;m<22;m++){let g=(u+f)/2;t(Yc(l),h,g)<0?u=g:f=g}return[l,h,u-.012]};i.tube([c(0,a-.01),c(-.17,a+.045),c(-.36,a+.06)],[.007,.007],5,Tn)}gM(i,e,t,n);for(let[o,a,c=.034]of[e.rear.exhaust].filter(Boolean))for(let l of e.twinPipes?[o,-o]:[o])i.lathe([[c-.004,.2],[c,.2],[c,0],[c-.004,0],[c-.006,.1],[0,.1]],14,Gc,{at:[l,a-.03,e.zRear+.05],axis:"z"})}var mM=tt(6948104,.12,{metal:.004});function gM(i,e,t,n){let s=e.rear,r=n?0:2,o=(c,l,h=0,u=e.zRear)=>{let f=u+.7,m=u-.2;for(let g=0;g<20;g++){let x=(f+m)/2;t(Yc(c),l,x)<0?f=x:m=x}return[c,l,f-h]},a=(c,l,h,u,f,m=12)=>i.tube(Array.from({length:m+1},(g,x)=>o(dt(-c,c,x/m),l,h)),u,n?4:8,f,{up:[0,1,0]});if(s.strip&&a(s.strip[0],s.strip[1],.003,[.008,.009],ui),s.trim&&a(t.W(e.zRear+.2)-.2,s.trim,.001,[.008,.011],ui,18),s.emblem){let c=o(0,s.emblem);i.lathe([[0,-.006],[.022,-.005],[.024,0]],n?10:20,xn,{at:c,axis:"z",flip:!0}),i.lathe([[.022,-.004],[.026,-.01],[.031,-.006],[.032,.004]],n?10:24,ui,{at:c,axis:"z",flip:!0}),i.box([0,c[1],c[2]-.007],[.024,.004,.002],ui)}if(s.badge&&!n)for(let c=0;c<7;c++)i.box(o(-s.badge[0]-(c-3)*.018,s.badge[1],.001),[c%3?.0062:.004,.0075,.002],ui);if(s.handle){let[c,l,h,u=.016]=s.handle;i.box(o(c,l,.004),[h,u,.012],xn,.008,r)}if(s.hinges)for(let c of s.hinges[1])for(let l of[-1,1])i.box(o(l*s.hinges[0],c,.006),[.022,.032,.014],Tn,.006,n?0:1);if(s.brakeLight&&i.box(o(0,s.brakeLight,.004,e.cabin.deck),[.15,.016,.012],ro,.006),s.reflector)for(let c of[-1,1]){let[l,h,u,f]=s.reflector;i.tube([o(c*(l-u),h),o(c*l,h),o(c*(l+u),h)],[.004,f],4,mM,{up:[0,1,0]})}if(s.tips)for(let c of[-1,1]){let[l,h,u]=o(c*s.tips[0],s.tips[1],n?0:-.012);i.box([l,h,u],[.074,.023,.03],ui,.016,r),i.box([l,h,u-.003],[.062,.013,.029],Us,.01,n?0:1)}if(s.spoiler){let c=e.cabin,l=c.roofRear-.02,h=t.roofY(c.roofRear)-.018,u=s.spoiler,f=i.mark();i.box([0,h,l-.05],[u,.016,.11],Zn,.015,n?1:3),i.move(f,([m,g,x],d)=>[[m,g-.06*(m/u)**2,x+.05*(m/u)**2],d]),i.box([0,h-.003,l-.158],[.17,.008,.006],ro,.003),co(i,f,-.1,h,l)}}function Fg(i,e,t,n,s,r,{fabric:o=Bg,tall:a=.6,heads:c=[0]}={}){let l=[3,1,0][r]??0;i.box([e,n-.07,t+.27],[s,.075,.27],o,.05,l);let h=i.mark();if(i.box([e,n+a/2-.02,t],[s*.96,a/2,.065],o,.055,l),r<1)for(let u of[-1,1])i.box([e+u*s*.84,n+a*.42,t+.045],[.04,a*.36,.05],o,.04,2),i.box([e+u*s*.86,n+0,t+.27],[.045,.04,.22],o,.035,2);for(let u of c)if(i.box([e+u,n+a+.095,t+.012],[.115,.075,.042],o,.04,l),r<1)for(let f of[-.05,.05])i.tube([[e+u+f,n+a-.03,t],[e+u+f,n+a+.06,t]],.006,6,ui);co(i,h,-.3,n-.05,t)}function wp(i,e,t,n,s){let r=i.mark(),o=s?14:32,a=Array.from({length:o},(c,l)=>{let h=l/o*pn*2;return[e+Qi(h)*.185,t+Oi(h)*.185,n]});i.tube(a,.0155,s?5:8,oo,{up:[0,0,1],close:!0}),i.box([e,t-.01,n+.02],[.075,.055,.03],oo,.025,2);for(let[c,l]of[[.17,0],[-.17,0],[0,-.17]])i.tube([[e,t-.01,n+.015],[e+c,t+l,n]],[.018,.008],6,oo,{up:[0,0,1]});i.tube([[e,t,n+.03],[e,t,n+.3]],.035,8,ao),co(i,r,.42,t,n)}function xM(i,e,t,n,s){let r=e.cabin,o=e.interior.seats[0],a=r.cowl-.08,c=t.edge(r.cowl)-.015,l=Zc(o+.86,a-.3),h=[[a,c-.03],[dt(a,l,.45),c+.012],[l+.09,c+0],[l+.03,c-.03],[l+.02,c-.08],[l+.05,c-.2],[l+.16,c-.33],[l+.3,s]],u=t.W(l)-.07,f=n?6:14;i.grid(h.map(([x,d])=>Array.from({length:f+1},(p,_)=>{let y=_/f*2-1;return[y*u,d-.02*y*y,x+.05*y**4]})),(x,d)=>d<4?oo:ao),i.quad([[-u,s,l+.3],[u,s,l+.3],[u,c,l+.3],[-u,c,l+.3]].reverse(),bp);let m=e.driverX??.38;i.box([m,c+.02,l+.1],[.19,.045,.08],oo,.03,n?1:3);let g=(x,d,p,_,y,v=l+.017)=>i.quad([[x+p,d-_,v],[x-p,d-_,v],[x-p,d+_,v],[x+p,d+_,v]],y);if(g(m,c+.02,.15,.032,Ug,l+.019),n<2){i.box([0,c-.075,l+.04],[.125,.085,.035],ao,.012,1),g(0,c-.055,.1,.05,Ug,l+.004);for(let x of[-.62,-.2,.2,.62])if(!(x>u-.08)&&(i.box([x,c-.055,l+.028],[.055,.026,.016],xn,.008,1),!n))for(let d=-1;d<2;d++)i.box([x,c-.055+d*.014,l+.012],[.048,.0025,.004],Bi);if(!n)for(let x of[-.05,0,.05])i.lathe([[0,0],[.013,0],[.015,.02]],12,Bi,{at:[x,c-.135,l+0],axis:"z",flip:!0});i.box([0,s+.13,(l+o)/2+.06],[.1,.13,(l-o)/2+.06],ao,.03,1),i.tube([[0,s+.24,l-.16],[0,s+.34,l-.19]],.012,6,ui),i.box([0,s+.36,l-.195],[.022,.028,.026],oo,.02,2)}wp(i,m,c-.04,l-.1,n)}function jc(i,e,t,n,s,{shirt:r,skin:o,hair:a,drives:c=!0,wheel:l}){let h=s?1:2,u=s?8:14,f=i.mark();i.box([e,n+.27,t+.13],[.2,.28,.105],r,.1,h),i.lathe([[.056,.48],[.046,.68]],u,o,{at:[e,n,t+.12],axis:"y",flip:!0}),co(i,f,-.2,n,t+.13);let m=n+.72,g=t+.03,x=(d,p,_,y,v,S,M=0,R=pn)=>i.grid(Array.from({length:u/2+1},(C,w)=>Array.from({length:u},(b,P)=>{let F=dt(M,R,w/(u/2)),L=P/u*pn*2;return[e+Oi(F)*Qi(L)*d,y+Qi(F)*p,v+Oi(F)*Oi(L)*_]})),S,{closeU:!0,flip:!1});if(x(.076,.112,.094,m,g,o),x(.084,.115,.1,m+.012,g-.012,a,0,1.45),c&&s<2)for(let d of[-1,1])i.tube([[e+d*.21,n+.46,t+.07],[e+d*.25,n+.22,t+.24],[e+d*.17,l[0],l[1]-.02]],p=>dt(.052,.034,p),s?5:8,r);for(let d of[-.1,.1])s<2&&i.tube([[e+d,n+.07,t+.16],[e+d,n+.1,t+.6]],.075,7,tt(2106414,.9))}function Vg(i,e,t,n,{driver:s=!0}={}){let r=e.cabin,o=e.interior.seats,a=t.sill(0)+.07,c=e.seatY??t.edge(0)-.4,l=e.seatTall??.58,h=e.leather?oo:Bg,u=o[o.length-1]-.25,f=t.W(0)-.09;i.quad([[-f,a,r.cowl-.1],[f,a,r.cowl-.1],[f,a,u],[-f,a,u]],bp),n<2&&xM(i,e,t,n,a),o.forEach((g,x)=>{if(x===0)for(let d of[-1,1])Fg(i,d*.38,g,c,.255,n,{fabric:h,tall:l});else Fg(i,0,g,c+.02,f-.09,n,{fabric:h,tall:l-.03,heads:[-.38,.38]})});let m=o[o.length-1];if(e.liftgate?i.quad([[-f,a+.25,m-.1],[f,a+.25,m-.1],[f,a+.25,e.zRear+.12],[-f,a+.25,e.zRear+.12]],bp):i.quad([[-f+.06,t.edge(m)-.02,m-.12],[f-.06,t.edge(m)-.02,m-.12],[f-.1,t.edge(r.deck)-.03,r.deck+.03],[-f+.1,t.edge(r.deck)-.03,r.deck+.03]],ao),n<1){let g=r.roofFront+.12,x=t.roofY(r.roofFront)-.15;i.box([0,x,g],[.11,.032,.012],xn,.012,2),i.quad([[.1,x-.026,g-.0125],[-.1,x-.026,g-.0125],[-.1,x+.026,g-.0125],[.1,x+.026,g-.0125]],tt(10134702,.03,{metal:1})),i.tube([[0,x+.02,g+.01],[0,x+.1,g+.02]],.008,6,xn);for(let d of[-1,1]){let p=i.mark(),_=r.roofFront-.02,y=t.roofY(_)-.06;i.box([d*.37,y,_],[.2,.01,.075],Sp,.01,1),co(i,p,-.12,y,_)}}if(s){let g=Zc(o[0]+.86,r.cowl-.38),x=e.person==="officer"?{shirt:tt(791588,.9),skin:tt(9067072,.6),hair:tt(658968,.7)}:{shirt:tt(3753564,.9),skin:tt(11106394,.6),hair:tt(1511951,.9)};jc(i,e.driverX??.38,o[0]+.06,c-.02,n,{...x,wheel:[t.edge(r.cowl)-.02,g-.12]})}}function Au(i,e,t,n,s,r,[o,a,c,l],h,u,f=!0){for(let m of f?[1,-1]:[1]){let g=m>0?[0,1]:[1,0];i.grid(Array.from({length:9},(x,d)=>Array.from({length:h+1},(p,_)=>{let y=dt(s,r,d/8),v=dt(t,n,_/h);return[m*(e.side(y,v)+.0018),y,v]})),u,{flip:!(m>0),uv:(x,d)=>[dt(o,c,dt(g[0],g[1],x)),dt(a,l,d)]})}}function Gg(i,e,t,n){let s=t.roofY(-.55),r=Un(16777215,an.SIGN,1,.3),o=(g,x,d=r)=>{let[p,_,y,v]=x;i.quad(g,d,[[p,_],[y,_],[y,v],[p,v]])};n<3&&i.box([.06,s+.04,-.05],[.11,.065,.045],tt(14209728,.4),.02,n?0:2);let a=-1.15,c=-.25,l=s+.035,h=s+.36,u=.17,f=.07;if(i.quad([[u,l,c],[u,l,a],[f,h,a],[f,h,c]],xn),i.quad([[0,h,c],[f,h,c],[f,h,a],[0,h,a]].map(g=>g),xn),i.quad([[0,l,c],[u,l,c],[f,h,c],[0,h,c]],xn),i.quad([[u,l,a],[0,l,a],[0,h,a],[f,h,a]],xn),n<2)for(let g of[-.45,-.95])i.box([.12,s+.015,g],[.03,.03,.03],Tn);if(n<2&&e.moulding){let g=e.moulding,x=[e.wheelZ-t.archR-.03,-e.wheelZ+t.archR+.03],d=n?6:16;i.tube(Array.from({length:d+1},(p,_)=>{let y=dt(x[0],x[1],_/d);return[t.side(g,y),g,y]}),[.009,.022],6,Zn)}(i.later??=[]).push(()=>{let x=M=>[dt(u,f,M)+.004,dt(l,h,M)],[d,p]=x(.08),[_,y]=x(.94),v=a+.03,S=c-.03;if(o([[d,p,S],[d,p,v],[_,y,v],[_,y,S]],li.ad),o([[-d,p,v],[-d,p,S],[-_,y,S],[-_,y,v]],li.ad),n<3)for(let M of[1,-1]){let R=-.05+M*.0455,C=.135*M;o([[-C,s-.005,R],[C,s-.005,R],[C,s+.09,R],[-C,s+.09,R]],li.number)}n<2&&Au(i,t,-.46,-1,.61,.82,li.taxi,n?3:10,Zn)})}function Hg(i,e,t,n){let s=t.roofY(-.2)+.075,r=-.2,o=xn,a=Un(5899528,an.RED),c=Un(530522,an.BLUE),l=Un(13159632,an.WHITE,.4);if(i.box([.3,s-.03,r],[.31,.014,.14],o),[l,c,a,c].forEach((h,u)=>i.box([.075+u*.15,s+.012,r],[.071,.032,.13-(u===3?.02:0)],h,n?0:.02,1)),n<2){i.box([.5,s-.055,r],[.02,.02,.05],Tn);let h=e.zFront+.07;i.tube([[.3,.42,h-.06],[.3,.55,h],[.29,.84,h],[.24,.9,h],[0,.9,h]],.022,n?5:8,xn,{up:[1,0,.01]}),i.box([.15,.6,h],[.15,.035,.012],xn),(i.later??=[]).push(()=>{let u=e.doors;Au(i,t,u[0]-.03,u[1]+.02,.69,.92,li.nypd,n?3:10,Zn),Au(i,t,u[1]-.02,u[2]+.1,.69,.92,li.courtesy,n?3:10,Zn)})}else(i.later??=[]).push(()=>Au(i,t,e.doors[0],e.doors[2],.69,.92,li.nypd,3,Zn))}var{PI:Ap,abs:Tp,max:wr,cos:Wg,sin:Xg}=Math,$c={name:"bus",headlight:[.98,.81,5.72],taillight:[1.03,1.25,-6.16],zFront:5.9,zRear:-6.22,wheelRadius:.5,wheelZ:3.6,wheelX:1.12,halfWidth:[[0,1.295]],archFlare:0,wheel:{rim:.29,width:.28,steel:!0},window:[1.24,2.42],doors:[[4.4,5.42],[-2.06,-.98]]},_M=tt(15902976,.12,{metal:.004}),vM=tt(4889558,.12,{metal:.004}),ma=(i,e=.8,t=.6)=>tt(i,e,{glow:an.LIT,power:t}),Kg=ma(12172736),qg=ma(3816770,.9,.4),Yg=ma(2051996,.6),Zg=tt(14266426,.3),yM=Un(16054008,an.WHITE,.7,.5),bM=tt(1711392,.05,{metal:.004,glow:an.LIT,power:1});function MM(){let i=$c,e=(t,n,s)=>{let r=wr(0,n-1.1),o=1.295-.022*r-.03*wr(0,.9-n)**1.5,a=s-(i.zFront-.1*r**1.4-.1*t*t-.05*wr(0,.95-n)),c=i.zRear+.03*r+.03*t*t-s,l=wn(wn(t-o,a,.32),c,.2);return l=wn(l,n-3+.05*t*t,.2),wn(l,.34-n,.05)};return Object.assign(e,{archR:.585,W:()=>1.295,sill:()=>.34,side:(t,n)=>{let s=0,r=1.6;for(let o=0;o<22;o++){let a=(s+r)/2;e(a,t,n)<0?s=a:r=a}return r}})}var or=(i,e,t,n,s=.03)=>$i([[i,t],[e,t],[e,n],[i,n]],s),SM=[[4.42,5.36],[2.9,4.32],[1.4,2.8],[-.1,1.3],[-1.6,-.2],[-3.1,-1.7],[-4.6,-3.2]],wM=[[2.9,4.25],[1.4,2.8],[-.1,1.3],[-.9,-.2],[-3.5,-2.16],[-4.6,-3.6]];function TM(i,e,t){let n=$c,s=[{n:[26,60],cut:.11,bend:.3,rounds:2},{n:[18,44],cut:.2,bend:.35,rounds:1},{n:[10,26],cut:.4,bend:.5,rounds:1},{n:[5,12],cut:0,bend:.9,rounds:1}][t],r=new ha(i),o=.16;r.sheet(...s.n,(d,p)=>{let _=(d-.5)*Ap,y=p<o?p/o-1:p>1-o?(p-1+o)/o:0,v=y*Ap/2,S=Tp(y)===1?0:Wg(v);return[0,1.6,dt(n.zRear+1.2,n.zFront-1.2,Nn((p-o)/(1-2*o),0,1)),d===0||d===1?0:Wg(_)*S,Xg(_)*S,Xg(v)]}).weld(),r.refine(()=>9,s.rounds,{bend:s.bend,least:.04});let a=wu(r),c=d=>(p,_,y)=>p<.9?1:d(y,_),l=d=>(p,_,y)=>y<4.9?1:d(p,_),h=d=>(p,_,y)=>y>-5.7?1:d(p,_),u=(d,p,_=[0],y=s.cut)=>{y&&a.fine(d,y),a.cut(d,p,_)},[f,m]=n.window;if(u(c(or(-5,e>0?5.42:4.33,f-.05,m+.06,.05)),"band"),u(l(or(-9,1.13,1.02,2.9,.12)),"mask"),u(l(or(-9,1.07,1.16,2.44,.1)),"front",["mask"]),u(h(or(-9,.95,2.12,2.78,.06)),"mask"),t<3&&(e>0?SM:wM).forEach(([d,p])=>a.cut(c(or(d,p,f,m,.05)),"pane",["band"])),e<0)for(let[d,p]of n.doors){let _=(d+p)/2;if(u(c(or(d,p,.4,2.56,.04)),"door",[0,"band"]),t<3)for(let[y,v]of[[d,_],[_,p]])a.cut(c(or(y+.05,v-.05,.52,2.42,.05)),"pane",["door"]);t<2&&a.cut(c(y=>Tp(y-_)-.006),"slit",["door"])}for(let d of[n.wheelZ,-n.wheelZ])u((p,_,y)=>p<.6?1:Math.hypot(_-n.wheelRadius,y-d)-i.archR,d>0?"arch":"arch2");u((d,p,_)=>wr(p-.66,5-_),"bumper"),u((d,p,_)=>wr(p-.62,_+5.7),"bumper");let g=(d,p)=>d+wr(0,n.zFront-.24-p),x=$i([[.66,.71],[1.24,.75],[1.24,.9],[.7,.86]],.04);if(u((d,p,_)=>_<4.9?1:x(g(d,_),p),"head",[0],s.cut*.6),t<3){if(u(h(or(-9,.86,.72,1.72,.05)),"louvre"),t<2)for(let d=1.62;d>.78;d-=.09)a.cut((p,_)=>_-d-.026,"slat",["louvre"]),a.cut((p,_)=>_-d+.026,"louvre",["slat"]);for(let[d,p,_]of[["brake",1.36,1.5],["turn",1.18,1.32],["tail",1,1.14],["reverse",.82,.96]])u(h(or(.95,1.1,p,_,.03)),d,[0],s.cut*.5)}if(t<3){let d=_=>.36+.86*Nn((_-.4)/4.6,0,1)**1.7,p=[0];a.cut((_,y,v)=>v<.4||v>5.75?1:y-d(v),"gold",p),a.cut((_,y,v)=>v<.4?1:y-d(v)+.1,"sky",["gold"]),a.cut((_,y,v)=>v<.4?1:y-d(v)+.2,"body",["sky"])}if(t<1)for(let d of[2.6,1.3,0,-1.3,-2.6,-4.6])for(let p of[0,"gold","sky","body"])a.cut((_,y,v)=>_<1?1:wr(Tp(v-d)-.003,y-f+.05),"gap",[p]);return a.make()}var AM=i=>{let e=i===0?1:0,n=i<2?{open:.05,m:xn}:{m:bM};return{0:{m:(s,r,o,a)=>a[1]<-.6?Us:Zn},body:{m:Zn},gold:{m:_M},sky:{m:vM},gap:{m:Vc},slit:{m:bu},band:{m:xn},mask:{m:xn},front:n,pane:n,door:{m:xn,sink:.02*e},...Object.fromEntries(["arch","arch2"].map(s=>[s,i<3?{open:.05,m:Zn}:{m:Us,sink:.2,noWall:!0}])),bumper:{m:Tn},head:{m:i?io:Hc,sink:.05*e,wall:Tn},louvre:{m:bu,sink:.05*e},slat:{m:Tn,sink:.012*e},brake:{m:ro},tail:{m:Mu},turn:{m:da},reverse:{m:_p}}};function jg(i){let e=$c,t=MM(),n=new Mi,s=new Mi,r=new Mi,o=i<2,a=AM(i),c={m:{tint:[0,0,0,.15],finish:[.03,0,0,1]},sink:.008,noWall:!0};for(let l of[1,-1]){let h=n.mark(),u=s.mark(),f=TM(t,l,i);n.surface(f,a),i<3&&Eu(n,e,t,i),i<3&&EM(n,t,l,i),o&&(s.surface(f,{pane:c,front:c,...i?{}:{head:{...c,sink:.001}}}),n.surface(f,Object.fromEntries([0,"body","gold","sky","band","mask","door"].map(m=>[m,{m:Kg,sink:.05,noWall:!0}])),{inside:!0})),l<0&&(n.turnOver(h),s.turnOver(u))}return RM(n,t,i),o&&CM(n,i),pa(r,e.wheelRadius,e.wheel,i),{spec:e,f:t,body:n,glass:o?s:null,wheel:r}}function EM(i,e,t,n){let s=n?1:3;if(i.tube([[1.05,2.5,5.6],[1.24,2.52,5.95],[1.36,2.42,6.02],[1.36,2.2,6.02]],.018,n?4:8,Tn),i.box([1.36,2,6.02],[.11,.2,.06],Tn,.05,s),n<2&&i.quad([[1.45,1.83,5.957],[1.27,1.83,5.957],[1.27,2.17,5.957],[1.45,2.17,5.957]],tt(10134702,.03,{metal:1})),n<1){for(let r of[.8,.98]){let o=5.83-.1*r*r-(r>.9?.05:0);i.lathe([[0,.012],[.035,.008],[.05,0]],16,Wc,{at:[r,.81,o],axis:"z"}),i.lathe([[.05,.002],[.062,.02],[.066,.018],[.066,-.01]],16,ui,{at:[r,.81,o],axis:"z"})}i.tube([[.7,.735,5.79],[.9,.75,5.75],[1.06,.76,5.66]],.007,6,so);for(let r of[5.1,.6,-5.4])i.box([e.side(.98,r),.98,r],[.006,.018,.045],r<-3?Mu:da,.005)}if(t<0){let[r,o,a,c]=li.route,l=2.62,h=.09,u=e.side(l,3.4)+.004;i.quad([[u,l-h,4.25],[u,l-h,2.75],[u,l+h,2.75],[u,l+h,4.25]],Un(16777215,an.SIGN),[[a,o],[r,o],[r,c],[a,c]])}}function RM(i,e,t){let n=[3,1,0][t]??0;if(i.box([0,3.09,1.6],[.98,.115,2.7],Zn,.12,n),i.box([0,3.085,-3.9],[.92,.11,1.5],Zn,.1,n),t<2){for(let f of[-3.3,-4.4])i.lathe([[0,0],[.3,0],[.33,-.03]],20,Tn,{at:[0,3.2,f],axis:"y"});for(let f of[-1.6,4.6])i.box([0,3.02,f],[.32,.03,.3],Bi,.02,1)}let[s,r,o,a]=li.route,c=Un(16777215,an.SIGN),l=(f,m,g,x,d)=>{let p=y=>{let v=0,S=x*7;for(let M=0;M<24;M++){let R=(v+S)/2;e(0,y,R)<0?v=R:S=R}return v+x*d},_=(y,v)=>[y*g*x,v,p(v)];i.quad([_(-1,f),_(1,f),_(1,m),_(-1,m)],c,[[s,r],[o,r],[o,a],[s,a]])};if(l(2.52,2.8,.88,1,.012),t<3&&l(2.36,2.56,.55,-1,.012),t>1)return;let h=t?5:8,u=.72;i.box([0,1.72,5.86],[.012,.62,.012],xn);for(let f of[1,-1])i.tube([[f*.5,1.12,5.92],[f*.2,1.5,5.89],[f*.12,2,5.83]],.011,h,Tn),i.tube([[f*.3,u-.12,5.86],[f*.32,u-.1,6.02],[f*.34,u+.62,6.06],[0,u+.64,6.06]],.017,h,Bi,{up:[1,0,.01]}),i.tube([[f*.16,u-.06,6.03],[f*.16,u+.62,6.06]],.011,h,Bi,{up:[1,0,0]});i.tube([[-.8,u-.02,6.04],[.8,u-.02,6.04]],.02,h,Bi),i.tube([[-.8,u+.2,6.06],[.8,u+.2,6.06]],.014,h,Bi),Kc(i,e,.5,-1,-5,li.plate1)}function CM(i,e){let n=e?0:2;i.quad([[-1.2,.42,5.6],[1.2,.42,5.6],[1.2,.42,-2.3],[-1.2,.42,-2.3]],qg),i.box([0,.55,-4.2],[1.2,.2,1.9],qg);for(let c of[1,-1]){i.quad([[c*.62+.09,2.86,5],[c*.62-.09,2.86,5],[c*.62-.09,2.86,-5.6],[c*.62+.09,2.86,-5.6]].reverse(),yM);for(let l of[3.6,-3.6])i.lathe([[.02,c*.78],[.68,c*.78],[.68,c*1.24]],e?8:16,Kg,{at:[0,.5,l],from:-.1,arc:Ap+.2,flip:c>0});i.tube([[c*.5,2.15,4.2],[c*.5,2.15,-5]],.018,e?4:7,Zg);for(let l=3.6;l>-5;l-=1.45)i.tube([[c*.5,.42,l],[c*.5,2.8,l]],.018,e?4:7,Zg);for(let l=2.5;l>-5.3;l-=.76){if(c<0&&l<-.7&&l>-2.3)continue;let h=l<-2.4?.42+.78:.42+.42;for(let u of[.72,1.06]){i.box([c*u,h,l],[.16,.035,.2],Yg,.03,n);let f=i.mark();i.box([c*u,h+.32,l-.21],[.16,.3,.03],Yg,.028,n),co(i,f,-.12,h,l-.2)}e||i.box([c*.9,h-.2,l],[.03,.17,.12],Bi)}}let s=[[.72,1.7,0],[-1.06,.98,1],[1.06,-.54,2],[-.72,-3.58,3],[.72,-2.82,4],[1.06,.98,5]],r=[4017254,8007477,2961462,9080726,4942671,13214314],o=[11106394,13803907,6964272,12618342,9198143,14726296],a=([c,l,h],u)=>jc(i,c,l,l<-2.4?1.2:.84,wr(e,1),{shirt:ma(r[h],.9,.5),skin:ma(o[h],.6,.5),hair:tt(1511951,.9),drives:u,wheel:[1.32,4.95]});for(let c of s.slice(1))a(c,!1);a([.72,4.42,0],!0),i.box([.72,.95,4.45],[.24,.05,.24],Tn,.04,n),i.box([.72,1.3,4.22],[.23,.36,.05],Tn,.04,n),i.box([.72,1.15,4],[.46,.72,.02],xn),i.box([.6,.95,5.45],[.62,.22,.24],Tn,.08,n),wp(i,.72,1.3,5.02,e),i.box([-.35,.92,4.9],[.09,.5,.1],ma(10133155),.03,n)}var{PAINT:wi,GAP:Ru,PLASTIC:ms,UNDER:Ep,GLOSS:ga,CHROME:Rp,SATIN:IM,BOWL:$g,DARK_GLASS:PM,RUN:LM,TAIL:Tr,LENS:DM,TAIL_BAR:Jg,BRAKE:Qg,AMBER:NM,REVERSE:UM}=yp;function FM(i,e){let t=e<2,n=e===0?1:0,s=i.front,r=s.grille??{},o=r.dark?ga:Rp,a={0:{m:wi},under:{m:Ep},bumperF:{m:wi},bumperR:{m:wi},hood:{m:wi},lid:{m:wi},lid2:{m:wi},fuel:{m:wi},gap:{m:Vc},frame:{m:ga,sink:.002*n},frit:{m:ga,sink:.004*n},frit2:{m:ga,sink:.004*n},arch:{open:.035,m:Ep,wall:wi},arch2:{open:.035,m:Ep,wall:wi},clad:{m:ms},bumper:{m:i.chrome?Rp:ms},bumper2:{m:ms},head:{m:e?io:$g,sink:.05*n,wall:ms},...i.rear.shelf?{bezel:{m:Ru,sink:.004*n,wall:wi},tail:{m:Jg,sink:.001*n},lens:{m:DM,sink:.007*n,wall:Tr},rib:{m:Tr,sink:.007*n,wall:Tr}}:{tail:{m:Tr,sink:.003*n,wall:Ru},lens:{m:Jg,sink:.006*n,wall:Tr}},brake:{m:Qg,sink:.006*n,wall:Tr},turn:{m:i.rear.lamp.turn==="amber"?NM:Qg,sink:.006*n,wall:Tr},reverse:{m:UM,sink:.006*n,wall:Tr},grilleFrame:{m:r.blackFrame?ga:Rp},grille:{m:Ru,sink:.05*n,wall:ms},bar:{m:o,sink:.012*n},intake:{m:Ru,sink:.05*n,wall:ms},fog:{m:e?LM:$g,sink:.03*n,wall:ms},bed:{open:i.bed?.[3]??.1,m:ms},valance:{m:ms,sink:.012*n},press:{m:wi,sink:.014*n},well:{m:i.bed?ms:wi,sink:.02*n},skid:{m:IM},applique:{m:ga,sink:.004*n}};for(let c=0;c<4;c++){a[`door${c}`]={m:wi};for(let l of[`side${c}`,"front","back"])a[l]=t?{open:.036,m:fa}:{m:PM}}if(t&&i.blindFrom)for(let c=i.blindFrom;c<4;c++)a[`side${c}`]={m:wi};return a}var Cp={tint:[0,0,0,0],finish:[.03,0,0,1]},BM={tint:[0,0,0,1],finish:[.03,0,0,1]},Cu=new Map,Ip=new Map,e1=(i,e)=>(Ip.has(i)||Ip.set(i,e()),Ip.get(i));for(let i of Object.values(Si)){let e=Xc(i),t=({inner:[n,s,r],outer:[o,a,c]},l,h,u)=>qc(i,e,l,n+(Math.min(o,h)-n)*u,(s+r+(a+c-s-r)*u)/2);i.headlight=t(i.front.lamp,1,1.05,(i.front.lamp.projectors??[.4]).at(-1)),i.taillight=t(i.rear.lamp,-1,1,.5)}Si.bus=$c;function OM(i,e,{driver:t=!0}={}){let n=`${i}${e}${t}`;if(Cu.has(n))return Cu.get(n);if(i==="bus"){let u=jg(e);return Cu.set(n,u),u}let s=Si[i],r=Xc(s),o=new Mi,a=new Mi,c=new Mi,l=e<3&&e1(`${s.skin}${e}`,()=>Tu(s,r,e).skin);if(l?o.surface(l,FM(s,e)):Og(o,s,r),e<2){let u=s.cabin,f=e1(`${s.skin}lining`,()=>{let{skin:g}=Tu(s,r,1,!0),x=[[],[]];return g.R.forEach((d,p)=>{let _=[0,1,2].reduce((v,S)=>v+g.P[g.T[p*3+S]*3+2]/3,0),y=[0,1,2].reduce((v,S)=>v+g.P[g.T[p*3+S]*3+1]/3,0);_>u.cowl-.05&&y<r.edge(_)+.03||_<(s.liftgate?s.zRear:u.deck)||y<r.sill(_)+.05||(x[0].push(...g.T.slice(p*3,p*3+3)),x[1].push(d))}),[g.T,g.R]=x,g}),m=(g,x,d)=>x>r.edge(Nn(d,u.deck,u.cowl))+.05?Sp:ao;o.surface(f,{0:{m,sink:.035,noWall:!0}},{inside:!0}),a.surface(l,{...Object.fromEntries(["front","side0",...s.privacyGlass?[]:["side1","side2","back"]].map(g=>[g,{m:Cp,sink:.006,noWall:!0}])),...s.privacyGlass?Object.fromEntries(["side1","side2","back"].map(g=>[g,{m:BM,sink:.006,noWall:!0}])):{},...e===0?{head:{m:Cp,sink:.001,noWall:!0},fog:{m:Cp,sink:.001,noWall:!0}}:{}})}if(l&&Eu(o,s,r,e),s.bed){let[u,f,m,g]=s.bed,x=r.edge(-2)-g+.03;o.quad([[0,x,f],[u+.1,x,f],[u+.1,x,m],[0,x,m]],ms)}kg(o,s,r,e),s.sign&&Gg(o,s,r,e),s.police&&Hg(o,s,r,e),o.mirror([0,0]),a.mirror([0,0]);for(let u of o.later??[])u();zg(o,s,r,e),e<2&&(Vg(o,s,r,e,{driver:t}),Kc(o,r,s.plates[0],1,s.zFront-.8,li[i==="taxi"?"plateTaxi":"plate0"]),Kc(o,r,s.plates[1],-1,s.zRear+.8,li[i==="taxi"?"plateTaxi":"plate0"],e||!s.rear.shelf?0:.018)),pa(c,s.wheelRadius,s.wheel,e);let h={spec:s,f:r,body:o,glass:a.triangles?a:null,wheel:c};return Cu.set(n,h),h}function lo(i){let e=i.reduce((h,[u])=>h+u.position.length/3,0),t=new Float32Array(e*3),n=new Int8Array(e*4),s=new Uint8Array(e*4),r=new Uint8Array(e*4),o=new Uint16Array(e*2),a=new(e>65535?Uint32Array:Uint16Array)(i.reduce((h,[u])=>h+u.index.length,0)),c=0,l=0;for(let[h,{wheel:u=0,x:f=0,y:m=0,z:g=0,turned:x=!1}={}]of i){let d=x?-1:1;for(let p of h.index)a[l++]=p+c;for(let p=0;p<h.position.length/3;p++,c++){t[c*3]=h.position[p*3]*d+f,t[c*3+1]=h.position[p*3+1]+m,t[c*3+2]=h.position[p*3+2]*d+g,n[c*4]=Math.round(h.normal[p*3]*127*d),n[c*4+1]=Math.round(h.normal[p*3+1]*127),n[c*4+2]=Math.round(h.normal[p*3+2]*127*d),n[c*4+3]=u*127;for(let _=0;_<3;_++)s[c*4+_]=Math.round(Math.sqrt(h.tint[p*4+_])*255);s[c*4+3]=Math.round(h.tint[p*4+3]*255);for(let _=0;_<4;_++)r[c*4+_]=Math.round(h.finish[p*4+_]*255);o[c*2]=h.uv[p*2]*65535,o[c*2+1]=h.uv[p*2+1]*65535}}return{position:t,normal:n,tint:s,finish:r,uv:o,index:a}}function Iu(i,e,t){let{body:n,glass:s,wheel:r,spec:o}=OM(i,e,{driver:t!=="body"});if(t==="glass")return s&&lo([[s]]);if(t==="body")return lo([[n]]);if(t!=="whole")return lo([[r,{turned:t==="right"}]]);let a=[[n]];for(let c of[1,-1])for(let l of[1,-1])a.push([r,{turned:c<0,x:c*o.wheelX,y:o.wheelRadius,z:l*o.wheelZ,wheel:l}]);return lo(a)}var Pu=class extends vc{constructor(e){super(e),this.type=Di}parse(e){let o=function(C,w){switch(C){case 1:throw new Error("THREE.RGBELoader: Read Error: "+(w||""));case 2:throw new Error("THREE.RGBELoader: Write Error: "+(w||""));case 3:throw new Error("THREE.RGBELoader: Bad File Format: "+(w||""));default:case 4:throw new Error("THREE.RGBELoader: Memory Error: "+(w||""))}},u=function(C,w,b){w=w||1024;let F=C.pos,L=-1,O=0,Y="",k=String.fromCharCode.apply(null,new Uint16Array(C.subarray(F,F+128)));for(;0>(L=k.indexOf(`
`))&&O<w&&F<C.byteLength;)Y+=k,O+=k.length,F+=128,k+=String.fromCharCode.apply(null,new Uint16Array(C.subarray(F,F+128)));return-1<L?(b!==!1&&(C.pos+=O+L+1),Y+k.slice(0,L)):!1},f=function(C){let w=/^#\?(\S+)/,b=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,P=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,F=/^\s*FORMAT=(\S+)\s*$/,L=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,O={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},Y,k;for((C.pos>=C.byteLength||!(Y=u(C)))&&o(1,"no header found"),(k=Y.match(w))||o(3,"bad initial token"),O.valid|=1,O.programtype=k[1],O.string+=Y+`
`;Y=u(C),Y!==!1;){if(O.string+=Y+`
`,Y.charAt(0)==="#"){O.comments+=Y+`
`;continue}if((k=Y.match(b))&&(O.gamma=parseFloat(k[1])),(k=Y.match(P))&&(O.exposure=parseFloat(k[1])),(k=Y.match(F))&&(O.valid|=2,O.format=k[1]),(k=Y.match(L))&&(O.valid|=4,O.height=parseInt(k[1],10),O.width=parseInt(k[2],10)),O.valid&2&&O.valid&4)break}return O.valid&2||o(3,"missing format specifier"),O.valid&4||o(3,"missing image size specifier"),O},m=function(C,w,b){let P=w;if(P<8||P>32767||C[0]!==2||C[1]!==2||C[2]&128)return new Uint8Array(C);P!==(C[2]<<8|C[3])&&o(3,"wrong scanline width");let F=new Uint8Array(4*w*b);F.length||o(4,"unable to allocate buffer space");let L=0,O=0,Y=4*P,k=new Uint8Array(4),ne=new Uint8Array(Y),Z=b;for(;Z>0&&O<C.byteLength;){O+4>C.byteLength&&o(1),k[0]=C[O++],k[1]=C[O++],k[2]=C[O++],k[3]=C[O++],(k[0]!=2||k[1]!=2||(k[2]<<8|k[3])!=P)&&o(3,"bad rgbe scanline format");let ge=0,J;for(;ge<Y&&O<C.byteLength;){J=C[O++];let we=J>128;if(we&&(J-=128),(J===0||ge+J>Y)&&o(3,"bad scanline data"),we){let Be=C[O++];for(let ce=0;ce<J;ce++)ne[ge++]=Be}else ne.set(C.subarray(O,O+J),ge),ge+=J,O+=J}let fe=P;for(let we=0;we<fe;we++){let Be=0;F[L]=ne[we+Be],Be+=P,F[L+1]=ne[we+Be],Be+=P,F[L+2]=ne[we+Be],Be+=P,F[L+3]=ne[we+Be],L+=4}Z--}return F},g=function(C,w,b,P){let F=C[w+3],L=Math.pow(2,F-128)/255;b[P+0]=C[w+0]*L,b[P+1]=C[w+1]*L,b[P+2]=C[w+2]*L,b[P+3]=1},x=function(C,w,b,P){let F=C[w+3],L=Math.pow(2,F-128)/255;b[P+0]=br.toHalfFloat(Math.min(C[w+0]*L,65504)),b[P+1]=br.toHalfFloat(Math.min(C[w+1]*L,65504)),b[P+2]=br.toHalfFloat(Math.min(C[w+2]*L,65504)),b[P+3]=br.toHalfFloat(1)},d=new Uint8Array(e);d.pos=0;let p=f(d),_=p.width,y=p.height,v=m(d.subarray(d.pos),_,y),S,M,R;switch(this.type){case Yn:R=v.length/4;let C=new Float32Array(R*4);for(let b=0;b<R;b++)g(v,b*4,C,b*4);S=C,M=Yn;break;case Di:R=v.length/4;let w=new Uint16Array(R*4);for(let b=0;b<R;b++)x(v,b*4,w,b*4);S=w,M=Di;break;default:throw new Error("THREE.RGBELoader: Unsupported type: "+this.type)}return{width:_,height:y,data:S,header:p.string,gamma:p.gamma,exposure:p.exposure,type:M}}setDataType(e){return this.type=e,this}load(e,t,n,s){function r(o,a){switch(o.type){case Yn:case Di:o.colorSpace=On,o.minFilter=gn,o.magFilter=gn,o.generateMipmaps=!1,o.flipY=!0;break}t&&t(o,a)}return super.load(e,r,n,s)}};var kM=new tr(-1,1,1,-1,0,1),Pp=class extends Bt{constructor(){super(),this.setAttribute("position",new Mt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Mt([0,2,0,0,2,0],2))}},zM=new Pp,Lu=class{constructor(e){this._mesh=new en(zM,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,kM)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var t1=-160*Math.PI/180,Lp=12.835*Math.PI/180,VM=(49.488+160)/360,xa=new G(Math.cos(Lp)*Math.cos(t1),Math.sin(Lp),Math.cos(Lp)*Math.sin(t1)),n1=[4.2,3.76,2.43],Dp=`
uniform sampler2D skyBase,skyDetail;
vec2 skyAt(vec3 d){return vec2(fract(atan(d.z,d.x)*.15915494+${(VM+.5).toFixed(6)}),.5-asin(clamp(d.y,-1.,1.))*.31830989);}
vec3 horizon(vec3 d){float u=skyAt(d).x;return .5*(textureLod(skyBase,vec2(u,.474),0.).rgb+textureLod(skyBase,vec2(u,.489),0.).rgb);}
vec3 skyColor(vec3 d){
 vec2 q=skyAt(d);q.y=min(q.y,.5);
 vec3 k=textureLod(skyDetail,vec2(q.x,q.y*${(2048/1040).toFixed(6)}),0.).rgb;
 return textureLod(skyBase,q,0.).rgb*k*k*4.;
}`,GM="in vec3 position;in vec2 uv;out vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}",Jc="precision highp float;precision highp int;precision highp sampler2D;in vec2 at;out vec4 color;",s1=`
uniform vec4 lens; // tangent of the half angles, near, far
float metres(float d){return 2.*lens.z*lens.w/(lens.w+lens.z-(d*2.-1.)*(lens.w-lens.z));}
float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`,HM=Jc+s1+`
uniform sampler2D depthMap;uniform vec2 size;uniform float frame;
vec3 place(vec2 u){float z=metres(textureLod(depthMap,u,0.).r);return vec3((u*2.-1.)*lens.xy*z,-z);}
void main(){
 vec3 P=place(at);
 if(-P.z>110.){color=vec4(1.,-P.z,0.,1.);return;}
 vec2 e=1./size;
 vec3 r=place(at+vec2(e.x,0.))-P,l=P-place(at-vec2(e.x,0.)),t=place(at+vec2(0.,e.y))-P,b=P-place(at-vec2(0.,e.y));
 vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b)),V=normalize(-P);
 float reach=1.5,wide=min(reach*.5/(lens.y*-P.z),.16),seed=noise(gl_FragCoord.xy+frame*5.588238),far=noise(gl_FragCoord.yx+frame*3.7+17.);
 float sum=0.;
 for(int i=0;i<2;i++){
  float a=(float(i)+seed)*1.5707963;vec3 D=vec3(cos(a),sin(a),0.);
  vec3 axis=normalize(cross(D,V)),flat_=N-axis*dot(N,axis);
  float len=length(flat_),c=clamp(dot(flat_,V)/len,-1.,1.),n=sign(dot(D-V*dot(D,V),flat_))*acos(c);
  vec2 rise=vec2(-1.);
  for(int j=0;j<4;j++){
   float k=(float(j)+far)/4.;vec2 o=D.xy*vec2(lens.y/lens.x,1.)*wide*max(k*k,.0);
   o+=sign(D.xy)*e*.8;
   vec3 A=place(at+o)-P,B=place(at-o)-P;float x=length(A),y=length(B);
   rise=max(rise,vec2(mix(dot(A,V)/x,-1.,clamp(x/reach*1.15-.15,0.,1.)),mix(dot(B,V)/y,-1.,clamp(y/reach*1.15-.15,0.,1.))));
  }
  vec2 h=vec2(acos(rise.x),-acos(rise.y));
  h=vec2(n+min(h.x-n,1.5707963),n+max(h.y-n,-1.5707963));
  vec2 arc=.25*(c+2.*h*sin(n)-cos(2.*h-n));
  sum+=len*(arc.x+arc.y);
 }
 color=vec4(clamp(mix(sum*.5,1.,smoothstep(60.,110.,-P.z)),0.,1.),-P.z,0.,1.);
}`,WM=Jc+s1+Dp+`
uniform sampler2D scene,depthMap,shade;uniform vec2 half_;uniform vec3 right,up,ahead,sun;uniform float eye,density;
void main(){
 float d=textureLod(depthMap,at,0.).r;
 vec2 s=at*2.-1.;vec3 ray=ahead+right*(s.x*lens.x)+up*(s.y*lens.y);float stretch=length(ray);ray/=stretch;
 if(d>=1.){
  vec3 c=skyColor(ray)*mix(vec3(1.),vec3(.8,.98,1.12),smoothstep(.02,.5,ray.y));float a=dot(ray,sun);
  c+=vec3(1.,.9,.62)*(smoothstep(.99992,.99997,a)*60.+pow(max(a,0.),900.)*3.);
  color=vec4(mix(c,horizon(ray),smoothstep(.035,-.004,ray.y)),1.);return;
 }
 vec3 c=textureLod(scene,at,0.).rgb;float z=metres(d);
 vec2 p=at*half_-.5,f=fract(p);ivec2 i=ivec2(floor(p)),top=ivec2(half_)-1;float total=0.,ao=0.;
 for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){
  if((x==-1||x==2)&&(y==-1||y==2))continue;
  vec2 q=texelFetch(shade,clamp(i+ivec2(x,y),ivec2(0),top),0).rg,o=abs(vec2(x,y)-f);
  float w=max(0.,2.-o.x)*max(0.,2.-o.y)*exp(-abs(q.y-z)*14./z)+.0001;ao+=q.x*w;total+=w;
 }
 ao/=total;
 // Direct sun is hardly occluded, so bright surfaces keep most of their light.
 float lit=dot(c,vec3(.2126,.7152,.0722));
 c*=mix(1.,ao*ao*.35+ao*.65,mix(1.,.45,smoothstep(.12,.75,lit)));
 float metre=z*stretch,climb=ray.y*metre,air=abs(climb)<.5?1.:(1.-exp(-climb/260.))/(climb/260.);
 float mist=1.-exp(-density*metre*air*exp(-eye/260.));
 color=vec4(mix(c,horizon(ray),mist),1.);
}`,XM=Jc+`
uniform sampler2D now,past,depthMap;uniform vec2 size,outSize,jitter;uniform mat4 back,ago,inside,outside;uniform vec3 boxA,boxB;uniform float fresh,body,frame;
// Works on the square root of the compressed colour, which ten bits a channel can hold without bands.
vec3 toY(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),c.r*.5-c.b*.5,-c.r*.25+c.g*.5-c.b*.25);}
vec3 pack(vec3 c){return sqrt(c/(1.+max(c.r,max(c.g,c.b))));}
vec4 store(vec3 y){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+frame*5.588238,vec2(.06711056,.00583715))))-.5;return vec4(clamp(vec3(y.x+y.y-y.z,y.x+y.z,y.x-y.y-y.z)+n/1023.,0.,1.),1.);}
vec3 memory(vec2 u){
 vec2 p=u*outSize,c=floor(p-.5)+.5,f=p-c,f2=f*f,f3=f2*f;
 vec2 w0=-.5*f3+f2-.5*f,w1=1.5*f3-2.5*f2+1.,w3=.5*f3-.5*f2,w2=1.-w0-w1-w3,w=w1+w2,m=(c+w2/w)/outSize,a=(c-1.)/outSize,b=(c+2.)/outSize;
 vec4 s=vec4(textureLod(past,m,0.).rgb,1.)*w.x*w.y;
 s+=vec4(textureLod(past,vec2(m.x,a.y),0.).rgb,1.)*w.x*w0.y+vec4(textureLod(past,vec2(a.x,m.y),0.).rgb,1.)*w0.x*w.y;
 s+=vec4(textureLod(past,vec2(b.x,m.y),0.).rgb,1.)*w3.x*w.y+vec4(textureLod(past,vec2(m.x,b.y),0.).rgb,1.)*w.x*w3.y;
 return max(s.rgb/s.a,0.);
}
void main(){
 vec2 p=at*size;ivec2 mid=ivec2(floor(p+jitter)),top=ivec2(size)-1;
 vec3 sum=vec3(0.),m1=vec3(0.),m2=vec3(0.),lo=vec3(9.),hi=vec3(-9.);float total=0.,near=1.,best=0.;ivec2 front=mid;
 for(int k=0;k<5;k++){
  ivec2 i=clamp(mid+(k==0?ivec2(0):k<3?ivec2(k*2-3,0):ivec2(0,k*2-7)),ivec2(0),top);vec3 c=toY(pack(texelFetch(now,i,0).rgb));
  vec2 o=vec2(i)+.5-jitter-p;float w=exp(-2.29*dot(o,o));
  sum+=c*w;total+=w;best=max(best,w);m1+=c;m2+=c*c;lo=min(lo,c);hi=max(hi,c);
  float d=texelFetch(depthMap,i,0).r;if(d<near){near=d;front=i;}
 }
 vec3 c=sum/total;
 if(fresh>.5){color=store(c);return;}
 vec4 W=back*vec4(at*2.-1.,near*2.-1.,1.);W/=W.w;
 if(body>.5){vec3 q=(inside*W).xyz;if(all(greaterThan(q,boxA))&&all(lessThan(q,boxB)))W=outside*vec4(q,1.);}
 vec4 C=ago*vec4(W.xyz,1.);vec2 u=C.xy/C.w*.5+.5;
 if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))||C.w<=0.){color=store(c);return;}
 m1/=5.;vec3 dev=sqrt(max(m2/5.-m1*m1,0.))*1.4;lo=max(lo,m1-dev);hi=min(hi,m1+dev);
 vec3 h=toY(memory(u)),mean=.5*(hi+lo),reach=.5*(hi-lo)+1e-4,off=(h-mean)/reach;float over=max(max(abs(off.x),abs(off.y)),abs(off.z));
 if(over>1.)h=mean+(h-mean)/over;
 float speed=length((u-at)*outSize);
 float mixer=clamp(.085*best/.55+.05*min(speed*.05,1.),.03,.25);
 color=store(mix(h,c,mixer));
}`,qM=Jc+`
uniform sampler2D photo;uniform vec2 step_;uniform float frame,sharp;
#define saturate(a) clamp(a,0.,1.)
${xt.tonemapping_pars_fragment}
vec3 soft(vec2 u){vec3 c=textureLod(photo,u,0.).rgb;return c*c;}
void main(){
 vec3 c=soft(at);
 vec3 a=soft(at+vec2(step_.x,0.)),b=soft(at-vec2(step_.x,0.)),d=soft(at+vec2(0.,step_.y)),e=soft(at-vec2(0.,step_.y));
 vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));
 c=clamp(c+(c*4.-a-b-d-e)*sharp,lo*.9,hi*1.06);c=c/max(1.-max(c.r,max(c.g,c.b)),.002);
 c*=vec3(1.,1.,1.035); // white balance part way towards the warm sun
 vec2 v=at-.5;c*=1.-dot(v,v)*.28;
 c=AgXToneMapping(c);
 float y=dot(c,vec3(.2126,.7152,.0722));
 c=max(mix(vec3(y),c,1.24),0.);
 c=mix(c,c*c*(3.-2.*c),.42);
 c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(.41666))-.055,step(.0031308,c));
 float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+mod(frame,64.)*5.588238,vec2(.06711056,.00583715))))-.5;
 color=vec4(c+g*.011,1.);
}`,i1=(i,e)=>{let t=1,n=0;for(;i>0;)t/=e,n+=t*(i%e),i=Math.floor(i/e);return n};function YM(){let i="shadowmap_pars_fragment",e="#elif defined( SHADOWMAP_TYPE_PCF_SOFT )",t=xt[i],n=t.indexOf(e),s=t.indexOf("#elif defined( SHADOWMAP_TYPE_VSM )",n);n>0&&s>n&&(xt[i]=t.slice(0,n+e.length)+`
			float turn=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy+shadowRadius*5.588238,vec2(.06711056,.00583715))));shadow=0.;
			for(int i=0;i<6;i++){float q=turn+float(i)*2.3999632;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(q),sin(q))*sqrt((float(i)+.5)/6.)*1.75/shadowMapSize,shadowCoord.z);}
			shadow/=6.;
		`+t.slice(s));let r="shadowmap_pars_fragment",o="return mix( 1.0, shadow, shadowIntensity );";xt[r].includes(o)&&(xt[r]=xt[r].replace(o,`vec2 rim = abs( shadowCoord.xy - .5 ) * 2.;
		return mix( 1.0, shadow, shadowIntensity * ( 1. - smoothstep( .82, 1., max( rim.x, rim.y ) ) ) );`))}async function r1({r:i,s:e,cam:t,sun:n}){let s=i.getContext(),r=s.getExtension("EXT_disjoint_timer_query_webgl2"),[o,a]=await Promise.all([new Pu().loadAsync("photo/sky-base.hdr"),new ds().loadAsync("photo/sky-detail.jpg")]);o.flipY=a.flipY=!1,o.wrapS=a.wrapS=gi,a.generateMipmaps=!1,a.minFilter=gn,a.colorSpace=Ui,o.needsUpdate=a.needsUpdate=!0;let c={skyBase:{value:o},skyDetail:{value:a}},l=`vec3 around(vec3 e){
   vec3 up=textureLod(skyBase,skyAt(vec3(e.x,max(e.y,.02),e.z)),0.).rgb;
   vec3 down=mix(vec3(.105,.092,.066),vec3(.035,.06,.066),smoothstep(-.1,.5,-e.x));
   return mix(down,up,smoothstep(-.06,.02,e.y));}`;function h(Ue){let lt=new xi(96,48,{type:Yn,depthBuffer:!1,minFilter:yn,magFilter:yn}),$t=Ue(Jc+Dp+l+"void main(){float a=at.x*6.2831853,b=at.y*3.1415927;color=vec4(around(vec3(sin(b)*cos(a),cos(b),sin(b)*sin(a))),1.);}",c),Xt=new Float32Array(4608*4);i.setRenderTarget(lt),$t.quad.render(i),i.readRenderTargetPixels(lt,0,0,96,48,Xt),i.setRenderTarget(null),lt.dispose(),$t.quad.dispose();let mt=Array.from({length:9},()=>[0,0,0]);for(let Ri=0;Ri<48;Ri++)for(let Hn=0;Hn<96;Hn++){let vs=(Ri+.5)/48*Math.PI,ho=(Hn+.5)/96*Math.PI*2,Rt=Math.sin(vs)*Math.cos(ho),An=Math.cos(vs),Bs=Math.sin(vs)*Math.sin(ho),uo=Math.sin(vs)*Math.PI/48*2*Math.PI/96,D=[.282095,.488603*An,.488603*Bs,.488603*Rt,1.092548*Rt*An,1.092548*An*Bs,.315392*(3*Bs*Bs-1),1.092548*Rt*Bs,.546274*(Rt*Rt-An*An)];for(let re=0;re<9;re++)for(let _e=0;_e<3;_e++)mt[re][_e]+=Xt[(Ri*96+Hn)*4+_e]*D[re]*uo}let Et=(Ri,Hn)=>`vec3(${mt[Ri].map(vs=>(vs*Hn).toFixed(6)).join()})`,Jt="envmap_physical_pars_fragment",ii=`#ifdef USE_ENVMAP
   vec3 skyGlow(vec3 n){return max(${Et(0,.886227)}+${Et(1,1.023328)}*n.y+${Et(2,1.023328)}*n.z+${Et(3,1.023328)}*n.x+${Et(4,.858086)}*n.x*n.y+${Et(5,.858086)}*n.y*n.z+${Et(6,1)}*(.743125*n.z*n.z-.247708)+${Et(7,.858086)}*n.x*n.z+${Et(8,.429043)}*(n.x*n.x-n.y*n.y),vec3(0.));}
`,$n="vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );",Jn="vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );",si=xt[Jt];!si.includes($n)||!si.includes(Jn)||si.includes("skyGlow")||(xt[Jt]=si.replace("#ifdef USE_ENVMAP",ii).replace($n,"vec4 envMapColor=vec4(skyGlow(worldNormal)*RECIPROCAL_PI,1.);").replace(Jn,`float dull=smoothstep(.58,.7,roughness);vec4 envMapColor=vec4(0.);
   if(dull<1.)envMapColor=textureCubeUV(envMap,envMapRotation*reflectVec,roughness);if(dull>0.)envMapColor=mix(envMapColor,vec4(skyGlow(reflectVec)*RECIPROCAL_PI,1.),dull);`))}let u=new kr,f=new en(new Mr(10,48,24),new _i({side:Kn,depthWrite:!1,uniforms:c,vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 d;"+Dp+l+"void main(){gl_FragColor=vec4(around(normalize(d)),1.);}"}));u.add(f);let m=new sa(i),g=m.fromScene(u,0,1,30).texture;m.dispose(),f.geometry.dispose(),f.material.dispose(),e.environment=g,e.environmentIntensity=1,e.background=null,e.fog=null;let x=Math.max(...n1);n.color.setRGB(...n1.map(Ue=>Ue/x)),n.intensity=x,i.toneMapping=ps,i.info.autoReset=!1;let d=(Ue,He)=>({quad:new Lu(new mc({glslVersion:Nc,vertexShader:GM,fragmentShader:Ue,uniforms:He,depthTest:!1,depthWrite:!1})),u:He});h(d);let p={value:new Gt},_={value:0},y=Ue=>({value:Ue}),v=()=>y(new qe),S=()=>y(new G),M=()=>y(new st),R=d(HM,{lens:p,frame:_,depthMap:y(null),size:v()}),C=d(WM,{...c,lens:p,scene:y(null),depthMap:y(null),shade:y(null),half_:v(),right:S(),up:S(),ahead:S(),sun:y(xa),eye:y(2),density:y(.00118)}),w=d(XM,{frame:_,now:y(null),past:y(null),depthMap:y(null),size:v(),outSize:v(),jitter:v(),back:M(),ago:M(),inside:M(),outside:M(),boxA:S(),boxB:S(),fresh:y(1),body:y(0)}),b=d(qM,{photo:y(null),step_:v(),frame:_,sharp:y(.16),toneMappingExposure:y(2.5)}),P=(Ue,He,ut={})=>new xi(Ue,He,{type:Di,depthBuffer:!1,minFilter:gn,magFilter:gn,generateMipmaps:!1,...ut}),F=!0,L,O,Y,k=[],ne=0,Z=0,ge=0,J=0,fe=1,we=0,Be=Ue=>(F&&(Ue.texture.internalFormat="R11F_G11F_B10F"),Ue),ce=()=>F?{format:Ac}:{},Me=()=>{L?.depthTexture?.dispose();for(let Ue of[L,O,Y])Ue?.dispose()};function Te(){Me(),ge=Math.max(2,Math.round(ne*fe)),J=Math.max(2,Math.round(Z*fe)),L=Be(P(ge,J,{...ce(),depthBuffer:!0,depthTexture:new Vr(ge,J,Ps)})),O=P(Math.ceil(ge/2),Math.ceil(J/2),{format:Ec,minFilter:yn,magFilter:yn}),Y=Be(P(ge,J,ce())),R.u.size.value.set(ge,J),C.u.half_.value.set(O.width,O.height),w.u.size.value.set(ge,J),R.u.depthMap.value=C.u.depthMap.value=w.u.depthMap.value=L.depthTexture,C.u.scene.value=L.texture,C.u.shade.value=O.texture,w.u.now.value=Y.texture}function Ee(){let Ue=i.getDrawingBufferSize(new qe);if(!(Ue.x===ne&&Ue.y===Z)){ne=Ue.x,Z=Ue.y;for(let He of k)He.dispose();k=[0,1].map(()=>{let He=P(ne,Z,{type:"UNSIGNED_INT_2_10_10_10_REV"});return He.texture.internalFormat="RGB10_A2",He}),w.u.outSize.value.set(ne,Z),b.u.step_.value.set(1/ne,1/Z),w.u.fresh.value=1,Te()}}let ke=58;i.shadowMap.type=Zo,n.shadow.mapSize.set(2048,2048),Object.assign(n.shadow.camera,{left:-ke,right:ke,top:ke*.62,bottom:-ke*.62,near:1,far:330}),n.shadow.normalBias=.045,n.shadow.bias=-3e-4,n.shadow.camera.updateProjectionMatrix();let je=new G().crossVectors(new G(0,1,0),xa).normalize(),We=new G().crossVectors(xa,je),N=2048,q=32,H=new Uint8Array(q*q),E=new G,de=new st,W={x:1e9,z:0,yaw:0,time:0},$=[],X=!0,ve=null;function ie(Ue,He){let ut=Ue.x-n.target.position.x,lt=Ue.y-n.target.position.y,$t=Ue.z-n.target.position.z,Xt=(ut*je.x+lt*je.y+$t*je.z)/ke*.5+.5,mt=(ut*We.x+lt*We.y+$t*We.z)/(ke*.62)*.5+.5,Et=He/ke*.5,Jt=Et/.62,ii=Jn=>Math.max(0,Math.floor(Jn*q)),$n=Jn=>Math.min(q-1,Math.floor(Jn*q));for(let Jn=ii(mt-Jt);Jn<=$n(mt+Jt);Jn++)for(let si=ii(Xt-Et);si<=$n(Xt+Et);si++)H[Jn*q+si]=1}function I(){for(let Ue of $){if(!Ue.visible)continue;if(!Ue.isInstancedMesh){ie(Ue.position,Ue.userData.reach||(Ue.userData.reach=new Rn().setFromObject(Ue).getSize(E).length()*.5+1.5));continue}let He=Ue.instanceMatrix.array;for(let ut=0;ut<Ue.count;ut++){let lt=ut*16;E.set(He[lt+12],He[lt+13],He[lt+14]),ie(E,.1+.5*(Math.hypot(He[lt],He[lt+1],He[lt+2])+Math.hypot(He[lt+4],He[lt+5],He[lt+6])+Math.hypot(He[lt+8],He[lt+9],He[lt+10])))}}}let T=i.shadowMap.render.bind(i.shadowMap),V=(Ue,He)=>{let ut=e.children.filter(lt=>lt.visible&&$.includes(lt)!==Ue);for(let lt of ut)lt.visible=!1;try{He()}finally{for(let lt of ut)lt.visible=!0}};function te(Ue,He,ut){let lt=mt=>i.properties.get(mt).__webglFramebuffer,$t=N/q;i.state.bindFramebuffer(s.READ_FRAMEBUFFER,lt(Ue)),i.state.bindFramebuffer(s.DRAW_FRAMEBUFFER,lt(He));let Xt=(mt,Et,Jt,ii)=>s.blitFramebuffer(mt,Et,Jt,ii,mt,Et,Jt,ii,s.COLOR_BUFFER_BIT|s.DEPTH_BUFFER_BIT,s.NEAREST);if(ut)Xt(0,0,N,N);else for(let mt=0;mt<q;mt++)for(let Et=0;Et<q;Et++){if(!H[mt*q+Et])continue;let Jt=Et;for(;Jt<q&&H[mt*q+Jt];)Jt++;Xt(Et*$t,mt*$t,Jt*$t,(mt+1)*$t),Et=Jt}i.state.bindFramebuffer(s.READ_FRAMEBUFFER,null)}i.shadowMap.render=(Ue,He,ut)=>{if(!(!i.shadowMap.enabled||!Ue.length)){ut.layers.enable(1);try{ue(Ue,He,ut)}finally{ut.layers.disable(1)}}};let ue=(Ue,He,ut)=>{let lt=i.clear,$t=()=>n.shadow.map;if(X||!$t()){V(!1,()=>T(Ue,He,ut)),ve||(ve=new xi(N,N,{minFilter:yn,magFilter:yn}),i.initRenderTarget(ve));let Xt=i.getRenderTarget();te($t(),ve,!0),i.setRenderTarget(Xt),X=!1}else{let Xt=i.getRenderTarget();te(ve,$t(),!1),i.setRenderTarget(Xt)}H.fill(0),I(),i.clear=()=>{};try{V(!0,()=>T(Ue,He,ut))}finally{i.clear=lt}};function Q(Ue,He,ut){let lt=performance.now();if(Math.hypot(Ue-W.x,He-W.z)<5&&Math.abs(ut-W.yaw)<.12&&lt-W.time<500)return;Object.assign(W,{x:Ue,z:He,yaw:ut,time:lt}),X=!0;let $t=new G(Ue-Math.sin(ut)*34,0,He-Math.cos(ut)*34),Xt=ke*2/2048,mt=$t.dot(je),Et=$t.dot(We);$t.addScaledVector(je,Math.round(mt/Xt)*Xt-mt).addScaledVector(We,Math.round(Et/Xt)*Xt-Et),n.target.position.copy($t),n.position.copy($t).addScaledVector(xa,170)}let le=new st,pe=new st,ee=new st,xe=new st,oe=new st,Pe=new st,ze=new $e(0),Ye=!1,Oe=[],it=0,et=0,pt=0,K=0,Le=null,ye="all",Ae=Ue=>{ye===Ue&&r&&Oe.length<6&&(Le=s.createQuery(),s.beginQuery(r.TIME_ELAPSED_EXT,Le))},Ne=Ue=>{ye===Ue&&Le&&(s.endQuery(r.TIME_ELAPSED_EXT),Oe.push(Le),Le=null)};function Ve(Ue){Ee(),i.info.reset(),we++,_.value=we%1024,n.shadow.radius=we%64,Ae("all"),t.updateMatrixWorld(),le.copy(t.projectionMatrix),pe.copy(t.matrixWorldInverse);let He=we%16+1,ut=i1(He,2)-.5,lt=i1(He,3)-.5,$t=t.projectionMatrix.elements;$t[8]-=2*ut/ge,$t[9]-=2*lt/J,t.projectionMatrixInverse.copy(t.projectionMatrix).invert();let Xt=Math.tan(t.fov*Math.PI/360);p.value.set(Xt*t.aspect,Xt,t.near,t.far),i.setClearColor(ze,1),i.setRenderTarget(L),Ae("scene"),i.render(e,t),Ne("scene"),t.projectionMatrix.copy(le),t.projectionMatrixInverse.copy(le).invert(),i.setRenderTarget(O),Ae("ao"),R.quad.render(i),Ne("ao");let mt=t.matrixWorld.elements,Et=C.u;Et.right.value.set(mt[0],mt[1],mt[2]),Et.up.value.set(mt[4],mt[5],mt[6]),Et.ahead.value.set(-mt[8],-mt[9],-mt[10]),Et.eye.value=mt[13],i.setRenderTarget(Y),Ae("mix"),C.quad.render(i),Ne("mix");let Jt=w.u;for(xe.makeTranslation(mt[12],mt[13],mt[14]),Jt.back.value.copy(le).multiply(pe).multiply(xe).invert(),Jt.ago.value.copy(Ye?ee:le.clone().multiply(pe)).multiply(xe),Jt.jitter.value.set(ut,lt),Jt.body.value=Ue?1:0,Ue&&(Ue.object.updateMatrixWorld(),oe.copy(Ue.object.matrixWorld),Jt.inside.value.copy(oe).invert().multiply(xe),Jt.outside.value.makeTranslation(-mt[12],-mt[13],-mt[14]).multiply(Ye?Pe:oe),Jt.boxA.value.copy(Ue.min),Jt.boxB.value.copy(Ue.max),Pe.copy(oe)),Jt.past.value=k[0].texture,i.setRenderTarget(k[1]),Ae("taa"),w.quad.render(i),Ne("taa"),Jt.fresh.value=0,k.reverse(),ee.copy(le).multiply(pe),Ye=!0,b.u.photo.value=k[0].texture,i.setRenderTarget(null),Ae("film"),b.quad.render(i),Ne("film"),Ne("all");Oe.length&&s.getQueryParameter(Oe[0],s.QUERY_RESULT_AVAILABLE);){let ii=Oe.shift();if(!s.getParameter(r.GPU_DISJOINT_EXT)){let $n=s.getQueryParameter(ii,s.QUERY_RESULT)/1e6;it+=($n-it)*.06}s.deleteQuery(ii)}}function ct(Ue){et=Ue<56?et+1:0,pt=Ue>=58&&(!it||it<11)?pt+1:0,K=Math.max(0,K-1),et>=2&&fe>.56?(fe=Math.max(.55,fe-.09),et=0,K=20,Te()):pt>=4&&fe<1&&!K&&(fe=Math.min(1,fe+.06),pt=0,Te())}YM();async function nn(){Ee(),i.debug.checkShaderErrors=!1,i.setRenderTarget(L);let Ue=i.compileAsync(e,t);i.setRenderTarget(null),await Ue}return{warm:nn,render:Ve,aim:Q,pace:ct,set movers(Ue){$=Ue},set watch(Ue){ye=Ue,it=0},reset(){w.u.fresh.value=1,Ye=!1},setScale(Ue){fe=Ue,Te()},get scale(){return fe},get gpu(){return it},passes:{ao:R,mixed:C,taa:w,film:b},set light(Ue){F=Ue,Te()},uniforms:{film:b.u,mixed:C.u,taa:w.u}}}var c1=["sedan","suv","minivan","van","bus"],fi=5,l1=i=>{if(i===fi)return[.205,.98];let e=Si[c1[i]];return[e.wheelRadius,e.wheelZ]},{sin:Qc,cos:o1,abs:cr,sign:ZM,pow:ar,PI:Du}=Math,a1=i=>[16,8,0].map(e=>{let t=(i>>e&255)/255;return Math.round(255*Math.sqrt(t<=.04045?t/12.92:((t+.055)/1.055)**2.4))});function KM(i){let e=new Mi,t=i>1?1:3,n=i>1?8:14,s=tt(16777215,.1,{paint:1,metal:.004}),r=tt(723724,.9),o=tt(1052689,.8),a=tt(1447706,.78),c=tt(9409689,.32,{metal:1}),l=tt(13949148,.14,{metal:1}),h=tt(14263850,.3),u=tt(2759191,.6),f=tt(3947840,.7),m=tt(460809,.07,{metal:.004}),g=(L,O)=>tt(L,.1,{metal:.004,glow:O}),x=[[.34,.17,.9],[.42,.26,1],[.52,.35,1.06],[.64,.43,1.075],[.76,.485,1.05],[.87,.52,1],[.95,.535,.95],[.985,.53,.915]],d=i>1?10:22,p=L=>x.map(([O,Y,k])=>Array.from({length:d+1},(ne,Z)=>{let ge=dt(-Du/2,Du/2,Z/d),J=ar(ar(cr(Qc(ge)),2.7)+ar(cr(o1(ge)),2.7),-1/2.7);return[Qc(ge)*J*(Y-L),O,.5+o1(ge)*J*(k-.5-L)]}));e.grid(p(0),s),e.grid(p(.014),f,{flip:!0});let _=(L,O,Y=0)=>{let k=1;for(;k<x.length-1&&x[k][0]<O;)k++;let ne=(O-x[k-1][0])/(x[k][0]-x[k-1][0]),Z=dt(x[k-1][1],x[k][1],ne);return .5+(dt(x[k-1][2],x[k][2],ne)-.5)*ar(Math.max(0,1-ar(Math.min(.999,cr(L)/Z),2.7)),1/2.7)+Y};for(let[L,O,Y]of[[.6,h,.008],[.965,m,.012]])e.tube(Array.from({length:d+1},(k,ne)=>{let Z=dt(-1.25,1.25,ne/d),ge=Qc(Z)*(L>.9?.53:.395);return[ge,L,_(ge,L,.004)]}),[.006,Y],4,O);let y=(L,O,Y,k=.15,ne=.07)=>{e.box([0,L,O-Y*.008],[k+.008,ne+.008,.007],m,.004);let Z=(ge,J)=>[ge*k*Y,L+J*ne,O];e.quad([Z(-1,-1),Z(1,-1),Z(1,1),Z(-1,1)],tt(16777215,.45),[[0,.9375],[.25,.9375],[.25,1],[0,1]])};y(.505,1.085,1,.14,.055),e.box([0,.3,-.05],[.5,.035,.9],r),e.box([0,.345,.3],[.47,.012,.5],o),e.box([0,.5,-.86],[.625,.155,.415],s,.05,t);for(let L of[1,-1]){e.box([L*.6,.74,-.86],[.026,.16,.41],s,.024,t),e.box([L*.606,.905,-.86],[.03,.014,.415],m,.01,1),e.box([L*.628,.66,-.86],[.004,.012,.39],h),e.box([L*.56,.36,.02],[.06,.02,.47],s,.018,1),e.lathe([[.2,L*.634],[.255,L*.634],[.262,L*.62]],n*2,r,{at:[0,.235,-.98],from:0,arc:Du,flip:L<0}),e.box([L*.53,.2,-1.245],[.085,.12,.006],o),e.box([L*.53,.7,-1.282],[.062,.118,.016],m,.012,1),e.box([L*.53,.762,-1.298],[.046,.034,.008],g(9045256,an.BRAKE),.008,1),e.box([L*.53,.69,-1.298],[.046,.026,.008],g(13129226,an.TURN),.008,1),e.box([L*.53,.626,-1.298],[.046,.024,.008],g(12172479,an.REVERSE),.008,1);let O=L*.285,Y=.79,k=_(O,Y)-.028;e.lathe([[.088,-.03],[.092,.03],[.082,.044],[.074,.036]],n*2,l,{at:[O,Y,k],axis:"z"}),e.lathe([[0,.03],[.02,.028],[.026,.016]],n,g(13226198,an.HEAD),{at:[O,Y,k],axis:"z"}),e.lathe([[.026,.012],[.05,.02],[.076,.036]],n*2,tt(9278104,.2,{metal:1}),{at:[O,Y,k],axis:"z",flip:!0}),e.box([L*.425,.8,_(.425,.8)-.005],[.028,.03,.03],g(14184968,an.TURN),.012,1),e.tube([[L*.525,.97,.9],[L*.53,1.3,.78],[L*.525,1.63,.635]],.017,6,m),e.tube([[L*.53,1.24,.8],[L*.66,1.27,.83],[L*.69,1.26,.83]],.008,6,m),e.box([L*.7,1.2,.83],[.05,.08,.018],m,.018,t),e.quad([[L*.7+.04,1.13,.811],[L*.7-.04,1.13,.811],[L*.7-.04,1.27,.811],[L*.7+.04,1.27,.811]],tt(10134702,.05,{metal:1})),e.tube([[L*.6,.9,-.46],[L*.605,1.3,-.44],[L*.59,1.66,-.4]],.014,6,m),e.tube([[L*.6,.9,-.46],[L*.585,.72,-.36],[L*.56,.38,-.32]],.014,6,c),e.tube([[L*.53,.9,.5],[L*.545,.62,.45],[L*.55,.37,.4]],.014,6,m)}e.tube([[-.525,1.63,.635],[0,1.645,.65],[.525,1.63,.635]],.017,6,m),e.box([0,.74,-1.25],[.6,.19,.026],s,.022,t);for(let L=0;L<5;L++)e.box([0,.5+L*.035,-1.279],[.25,.009,.008],r);y(.77,-1.284,-1,.14,.065),e.tube([[-.56,.4,-1.28],[-.5,.38,-1.32],[.5,.38,-1.32],[.56,.4,-1.28]],.018,6,c),e.tube([[.3,.27,-1.1],[.32,.25,-1.3]],.022,8,c);let v=.655,S=[[.73,1.6],[.72,1.665],[.6,1.7],[.3,1.715],[-.05,1.722],[-.42,1.728],[-.8,1.715],[-1.05,1.68],[-1.19,1.58],[-1.245,1.4],[-1.265,1.15],[-1.27,.92]],M=i>1?8:20,R=(L,O,Y,k)=>Array.from({length:M+1},(ne,Z)=>{let ge=Z/M*2-1,J=Y<8,fe=ar(cr(ge),6),we=J?-.035*ge*ge-.1*fe+.006*Qc(Y*2.1)*(1-fe):0;return[ge*(v-(J?0:.02))*(1-0*fe),O+we-k,L+(J?0:.045*fe)+(J?0:k)]});e.grid(S.map(([L,O],Y)=>R(L,O,Y,0)),a,{flip:!1}),e.grid(S.map(([L,O],Y)=>R(L,O,Y,.012)),f,{flip:!0});for(let L of[1,-1]){let O=Array.from({length:7},(Y,k)=>Array.from({length:7},(ne,Z)=>{let ge=k/6,J=Z/6,fe=dt(-.52-.1*ge,-1.18-.08*Math.min(1,ge*2.5),J),we=dt(1.63-.13*ar(J,4),.92,ge);return[L*(dt(.65,.625,ge)+.006*Qc(J*9+ge*5)),we,fe]}));e.grid(O,a,{flip:L<0}),e.grid(O.map(Y=>Y.map(([k,ne,Z])=>[k-L*.01,ne,Z])),f,{flip:L>0}),e.tube([[L*.657,1.65,-.5],[L*.648,1.3,-.56],[L*.632,.93,-.62]],.008,5,a)}for(let L of[.3,-.42,-1])e.tube(Array.from({length:9},(O,Y)=>{let k=Y/4-1;return[k*v*.99,1.727-.035*k*k-.1*ar(cr(k),6)-(L<-.9?.033:0),L]}),[.012,.005],4,a);e.quad([[.3,1.14,-1.284],[-.3,1.14,-1.284],[-.28,1.44,-1.256],[.28,1.44,-1.256]],m),e.box([0,.6,-.02],[.3,.05,.17],u,.04,t),e.box([0,.47,-.02],[.26,.1,.15],f),e.box([0,.9,-.2],[.27,.07,.025],u,.02,t);for(let L of[1,-1])e.tube([[L*.22,.6,-.18],[L*.22,.92,-.21]],.012,6,m);e.box([0,.69,-.82],[.56,.06,.23],u,.05,t),e.box([0,.98,-1.1],[.56,.22,.06],u,.05,t),e.box([0,.9,.74],[.46,.05,.12],f,.03,1),e.tube([[0,.45,.72],[0,.96,.56]],.022,8,m),e.tube([[-.33,.99,.44],[-.2,.985,.52],[0,.97,.55],[.2,.985,.52],[.33,.99,.44]],.015,8,m),e.lathe([[.235,-.075],[.255,-.06],[.262,0],[.255,.06],[.235,.075]],n*2,s,{at:[0,.205,.98],from:-.25,arc:Du*.86,flip:!0});for(let L of[1,-1])e.tube([[L*.075,.205,.98],[L*.08,.42,.9]],.016,6,m);jc(e,0,-.03,.64,Math.max(i,1),{shirt:tt(8161428,.9),skin:tt(7030320,.6),hair:tt(789001,.8),wheel:[1,.42]});let C=new Mi;pa(C,.205,{rim:.115,width:.1,steel:!0},i);let w=lo([[e],[C,{x:0,y:.205,z:.98,wheel:1}],[C,{turned:!0,x:0,y:.205,z:.98,wheel:1}],[C,{x:.56,y:.205,z:-.98,wheel:-1}],[C,{turned:!0,x:-.56,y:.205,z:-.98,wheel:-1}]]),b=new Mi,P={tint:[0,0,0,0],finish:[.03,0,0,1]},F=(L,O)=>{let Y=(O-.97)/.66;return[L,O,dt(.905,.64,Y)-.03*ar(L/.52,2)+.02]};return b.grid([.975,1.2,1.42,1.63].map(L=>Array.from({length:9},(O,Y)=>F((Y/4-1)*.515,L))),P),{body:w,glass:lo([[b]])}}var jM={};function h1(i,e,t="whole"){let n=i===fi?(jM[e]??=KM(e))[t==="glass"?"glass":"body"]:Iu(c1[i],e,t);if(!n)return null;let{position:s,normal:r,tint:o,finish:a,uv:c}=n,l=s.length/3,h=new Float32Array(l),u=n.index;if(i!==fi){let f=a1(11106394),m=a1(7030320);for(let g=0;g<l*4;g+=4)if(cr(o[g]-f[0])<2&&cr(o[g+1]-f[1])<2&&cr(o[g+2]-f[2])<2)for(let x=0;x<3;x++)o[g+x]=m[x];i===4&&(u=u.filter((g,x)=>{let d=n.index[x-x%3];return!(s[d*3+2]>5.84&&s[d*3+1]<1.5&&a[d*4+1]>250&&cr(a[d*4]-89)<2)}))}for(let f=0;f<l;f++)h[f]=ZM(r[f*4+3]),r[f*4+3]=0,s[f*3]*=-1,r[f*4]*=-1;for(let f=0;f<u.length;f+=3){let m=u[f+1];u[f+1]=u[f+2],u[f+2]=m}return{position:s,normal:r,tint:o,finish:a,uv:c,axle:h,index:u}}var $M=[.93,.92,.92,.93,.93,1],u1=[0,fi,3,1,4,fi,0,2,fi,1,0,4,fi,0,3,1],JM=["#eceae4","#eceae4","#b9bdc1","#8b9094","#2a2d31","#111214","#7d1a1c","#1f3a63","#d8d4c6","#5d6b62","#93825f","#a7332a"],QM=["#b3201a","#1c5a9c","#1e7a44","#d9a514","#b3201a","#17806f"],eS=["#b3241f","#e6e3da","#b3241f","#d9d2bd"],f1=["CAB-4821","KX-7306","CBF-1947","PH-5520","CAR-8813","AAE-3072","QY-2645","CBB-9108","KI-0436","ABH-6259","NC-7714","CAD-1380"];function tS(){let i=document.createElement("canvas");i.width=i.height=1024;let e=i.getContext("2d");e.textAlign="center",e.textBaseline="middle",f1.forEach((n,s)=>{for(let r of[0,1]){let o=s*2+r,a=o%4*256,c=(o>>2)*128;e.fillStyle=r?"#f0b90f":"#eeeeea",e.fillRect(a,c,256,128),e.strokeStyle="#15161a",e.lineWidth=6,e.strokeRect(a+6,c+6,244,116),e.fillStyle="#15161a",e.font="bold 34px Arial",e.fillText("WP",a+36,c+66),e.font='900 58px "Arial Narrow",Arial',e.fillText(n,a+150,c+68,182)}}),[["100","\u0DB4\u0DCF\u0DB1\u0DAF\u0DD4\u0DBB  PANADURA"],["155","MATTAKKULIYA  \u0DB8\u0DA7\u0DCA\u0DA7\u0D9A\u0DCA\u0D9A\u0DD4\u0DBD\u0DD2\u0DBA"]].forEach(([n,s],r)=>{let o=768+r*128;e.fillStyle="#f4f1e6",e.fillRect(0,o,1024,128),e.fillStyle="#b3161a",e.fillRect(0,o,210,128),e.fillStyle="#fff",e.font="900 92px Arial",e.fillText(n,105,o+68),e.fillStyle="#15161a",e.font="900 66px Arial, LocalSI",e.fillText(s,617,o+68,780)});let t=new $s(i);return t.colorSpace=ln,t.anisotropy=8,t}function d1({wear:i}){let e=tS(),t=new qn,n=x=>{x.vertexShader=`attribute vec4 tint,finish;attribute float axle;uniform vec3 wheel;varying vec4 vTint,vFinish;varying vec3 vP;varying vec2 vMark;
  vec2 turn(vec2 p){float c=cos(wheel.z),s=sin(wheel.z);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
`+x.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
if(axle!=0.)objectNormal.yz=turn(objectNormal.yz);`).replace("#include <begin_vertex>",`#include <begin_vertex>
vTint=tint;vFinish=finish;vMark=uv;if(axle!=0.)transformed.yz=turn(transformed.yz-vec2(wheel.x,axle*wheel.y))+vec2(wheel.x,axle*wheel.y);vP=transformed;`)};function s(){let x={paint:{value:new $e},plate:{value:0},wheel:{value:new G},brake:{value:0}},d=new Mn({roughness:1,metalness:1});return d.userData.own=x,d.onBeforeCompile=p=>{Object.assign(p.uniforms,x,{marks:{value:e},pWear:{value:i}}),n(p),p.fragmentShader=`uniform vec3 paint;uniform float plate,brake;uniform sampler2D marks,pWear;varying vec4 vTint,vFinish;varying vec3 vP;varying vec2 vMark;
`+p.fragmentShader.replace("#include <map_fragment>",`vec3 base=vTint.rgb*vTint.rgb;float painted=step(.5,vTint.a),rough=vFinish.x,lamp=floor(vFinish.z*15.+.5);base*=mix(vec3(1.),paint,painted);
    if(max(vMark.x,vMark.y)>.004){vec2 q;
     if(vMark.y>.9){float k=plate*2.+step(vP.z,0.);q=vec2((mod(k,4.)+1.-fract(vMark.x*4.))*.25,1.-(floor(k/4.)+1.-clamp((vMark.y-.9375)*16.,.02,.98))*.125);}
     else q=vec2(1.-(vMark.x-.0156)/.9844,(clamp((vMark.y-.4375)*16.,.02,.98)+mod(plate,2.))*.125);
     base*=texture2D(marks,q).rgb;}
    // Dust settles low on the body and as a thin film on top. It dulls the shine where it lies.
    float mottle=texture2D(pWear,vP.zy*.31+plate*.17).g,streak=texture2D(pWear,vP.zx*.23+plate*.11).g,glassy=step(rough,.05);
    float low=smoothstep(.85,.1,vP.y)*(.08+.55*mottle*mottle)*(1.-.75*step(rough,.8)*step(.7,rough)),film=.035*streak*step(.2,vP.y);float dust=(low+film)*(1.-.6*glassy)*(1.-.5*step(.5,lamp));
    base=mix(base,vec3(.2,.168,.125),dust*.6);rough=mix(rough+.02*mottle,.88,smoothstep(.04,.9,dust)*.8);
    diffuseColor.rgb=base;`).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(rough,.05,1.);").replace("#include <metalnessmap_fragment>","float metalnessFactor=mix(vFinish.y,.34*(1.-smoothstep(.45,.8,min(paint.r,min(paint.g,paint.b)))*.75),painted)*(1.-dust*.7);").replace("#include <emissivemap_fragment>","if(lamp==5.)totalEmissiveRadiance+=vec3(1.9,.05,.03)*brake;else if(lamp==4.)totalEmissiveRadiance+=vec3(.5,.012,.01)*brake;else if(lamp==2.)totalEmissiveRadiance+=vec3(.9);else if(lamp==7.)totalEmissiveRadiance+=base*.5;")},d.customProgramCacheKey=()=>"photo-traffic",d}let r=new Mn({color:0,roughness:.05,metalness:0,transparent:!0,depthWrite:!1,blending:xh,blendSrc:_h,blendDst:Lo});r.onBeforeCompile=x=>{x.uniforms.wheel={value:new G},n(x),x.fragmentShader=`varying vec4 vTint;
`+x.fragmentShader.replace("#include <opaque_fragment>","gl_FragColor=vec4(outgoingLight,mix(.38,.88,step(.1,vTint.a)));")};let o=x=>{let d=new Bt;return d.setAttribute("position",new Tt(x.position,3)),d.setAttribute("normal",new Tt(x.normal,4,!0)),d.setAttribute("tint",new Tt(x.tint,4,!0)),d.setAttribute("finish",new Tt(x.finish,4,!0)),d.setAttribute("uv",new Tt(x.uv,2,!0)),d.setAttribute("axle",new Tt(x.axle,1)),d.setIndex(new Tt(x.index,1)),d.computeBoundingSphere(),d},a=[0,1,2,3,4].map(x=>({3:o(h1(x,3))})),c=[],l=[0,1,2,3,4,fi].map(l1),h=(x,d,p,_,y=0)=>{let v=x.attributes.position.count,S=R=>new Float32Array(v*4).map((C,w)=>R[w%4]),M=new Bt;return M.setAttribute("position",x.attributes.position),M.setAttribute("normal",x.attributes.normal),M.setAttribute("uv",new Tt(new Float32Array(v*2),2)),M.setAttribute("axle",new Tt(new Float32Array(v),1)),M.setAttribute("tint",new Tt(S([Math.sqrt(d.r),Math.sqrt(d.g),Math.sqrt(d.b),p]),4)),M.setAttribute("finish",new Tt(S([_,y,0,1]),4)),M.setIndex(x.index),M},u=(x,d,p,_,y,v,S,M=0,R=.6)=>h(new Ms(x,d,p).translate(_,y,v),new $e(S),M,R);a[fi]={3:Oc([u(1.25,.62,1.7,0,.62,-.35,"#fff",1,.25),u(.8,.7,.6,0,.68,.75,"#fff",1,.25),u(1.28,.1,2,0,1.72,-.15,"#17181c"),u(1.2,.5,.1,0,1.3,-1.1,"#17181c"),u(.95,.5,.05,0,1.3,.85,"#0b1216",0,.05),u(.06,.9,.06,.58,1.25,-.1,"#17181c"),u(.06,.9,.06,-.58,1.25,-.1,"#17181c"),u(.14,.46,.46,.55,.24,-.85,"#0c0c0d",0,.9),u(.14,.46,.46,-.55,.24,-.85,"#0c0c0d",0,.9),u(.12,.44,.44,0,.24,.95,"#0c0c0d",0,.9)])};let f=new Worker("nearby.js"),m=[2,1].flatMap(x=>[0,fi,1,2,3,4].map(d=>({photo:!0,i:d,level:x})));f.onmessage=({data:{i:x,level:d,body:p,glass:_}})=>{a[x][d]=o(p),_&&(c[x]=o(_)),m.length?f.postMessage(m.shift()):f.terminate()},f.postMessage(m.shift());let g={shade(x){let d=x.children.filter(_=>_.isMesh&&_.castShadow).map(_=>{_.castShadow=!1;let y=new Bt;return y.setAttribute("position",_.geometry.attributes.position),y.setIndex(_.geometry.index||[...Array(y.attributes.position.count).keys()]),y.clone().applyMatrix4(_.matrix)});if(!d.length)return;let p=new en(Oc(d),t);p.castShadow=!0,p.layers.set(1),x.add(p)},dust(x){x.updateMatrixWorld(!0);let d=new Rn().setFromObject(x),p=d.min.y,_=new st().copy(x.matrixWorld).invert();x.traverse(y=>{if(!y.isMesh||!y.material.isMeshStandardMaterial||y.material.map||y.material.transparent||y.material.emissiveIntensity>1)return;let v=y.material=y.material.clone(),S=new st().multiplyMatrices(_,y.matrixWorld);v.onBeforeCompile=M=>{Object.assign(M.uniforms,{pWear:{value:i},place:{value:S},foot:{value:p-x.position.y}}),M.vertexShader=`uniform mat4 place;varying vec3 vP;
`+M.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vP=(place*vec4(position,1.)).xyz;`),M.fragmentShader=`uniform sampler2D pWear;uniform float foot;varying vec3 vP;float dust;
`+M.fragmentShader.replace("#include <map_fragment>","{float h=vP.y-foot,mottle=texture2D(pWear,vP.zy*.31+.37).g;dust=smoothstep(.75,.08,h)*(.05+.4*mottle*mottle)+.03*texture2D(pWear,vP.zx*.23).g*step(.2,h);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.168,.125),dust*.5);}").replace("#include <roughnessmap_fragment>","float roughnessFactor=mix(roughness,.88,smoothstep(.04,.9,dust)*.8);").replace("#include <metalnessmap_fragment>","float metalnessFactor=metalness*(1.-dust*.7);")},v.customProgramCacheKey=()=>"photo-own"})},isBus:x=>u1[x%16]===4,make(x){let d=new En,p=new en(a[0][3],s()),_=new en(a[0][3],r);return shade=new en(a[0][3],t),p.receiveShadow=shade.castShadow=!0,shade.layers.set(1),_.visible=!1,_.renderOrder=5,d.add(p),x(d),d.add(_,shade),d.visible=!1,d.userData={level:3,kind:-1,own:p.material.userData.own},d},dress(x,d,p){let _=x.userData,y=_.own;if(_.kind===d&&_.seed===p)return;_.kind=d,_.seed=p,_.level=0,x.scale.setScalar($M[d]);let v=d===fi?QM:d===4?eS:JM;y.paint.value.set(v[p%v.length]),y.plate.value=p*7%f1.length,y.wheel.value.set(...l[d],0),x.children[1].scale.set(d===fi?.5:.8,d===4?2.1:d===fi?.55:.95,1)},slot(x,d){g.dress(x,u1[d%16],d*5+3)},parked(x,d,p){let _=Math.abs(Math.round(d*13+p*7));g.dress(x,[0,1,0,3,fi,2,0][_%7],_)},detail(x,d){let p=x.userData,_=a[p.kind],y=p.level,v=d<(y===1?19:16)?1:d<(y&&y<3?50:45)?2:3;for(;v<3&&!_[v];)v++;(v!==y||x.children[0].geometry!==_[v])&&(p.level=v,x.children[0].geometry=_[v],x.children[3].geometry=v===1&&_[2]||_[3]);let S=x.children[2];S.visible=v===1&&!!c[p.kind],S.visible&&(S.geometry=c[p.kind]),x.children[1].visible=d<75},roll(x,d){let p=x.userData,_=p.own,y=x.position,v=p.was?Math.hypot(y.x-p.was.x,y.z-p.was.z):0;(p.was||=new G).copy(y),v<3&&(_.wheel.value.z=(_.wheel.value.z+v/(_.wheel.value.x*x.scale.x))%6.28318),_.brake.value+=((v<.01?1:0)-_.brake.value)*Math.min(1,d*8)}};return g}var{sin:Nu,cos:Np,abs:Fs,min:tl,max:Ti,PI:Uu,pow:lr,sign:p1,exp:nS}=Math,iS=["#5a3a26","#6e4730","#4a2e1f","#7d543a","#62402b"],sS=["#dedad0","#8aa6bd","#9c3a30","#2c465f","#b98a34","#5b7656","#b87f92","#34363b","#c9d2d8","#6b4a6e","#7d8a91","#a69a80"],rS=["#23262d","#38404d","#564b3d","#1c1d20","#60605c","#2b3c4e"],oS=["#74202f","#1f5557","#b06f24","#45366f","#2d6340","#7f868b","#93502f","#a8456a"],es=(i,e)=>nS(-(i/e)*(i/e)),el=(i,e,t)=>{let n=tl(1,Ti(0,(t-i)/(e-i)));return n*n*(3-2*n)};function aS(i){let e=i===2,t=(g,x)=>e?g:Ti(x,Math.round(g*(i?.5:.3))),n=[],s=[],r=[],o=[],a=(g,x,d,p,_,y,v,S,M)=>(n.push(g,x,d),s.push(p,_,y),r.push(v,S,M),n.length/3-1);function c(g,x){let d=new Map,p=_=>n[_*3].toFixed(4)+n[_*3+1].toFixed(4)+n[_*3+2].toFixed(4);for(let _=x;_<o.length;_+=3){let[y,v,S]=[o[_],o[_+1],o[_+2]],M=[0,1,2].map(w=>n[v*3+w]-n[y*3+w]),R=[0,1,2].map(w=>n[S*3+w]-n[y*3+w]),C=[M[1]*R[2]-M[2]*R[1],M[2]*R[0]-M[0]*R[2],M[0]*R[1]-M[1]*R[0]];for(let w of[y,v,S]){let b=p(w),P=d.get(b)||[0,0,0];for(let F=0;F<3;F++)P[F]+=C[F];d.set(b,P)}}for(let _=g;_<n.length/3;_++){let y=d.get(p(_));if(!y)continue;let v=Math.hypot(...y)||1;for(let S=0;S<3;S++)s[_*3+S]=y[S]/v}}function l(g,x,d,p,_=2){i||(g=g.filter((S,M)=>M===0||M===g.length-1||M%3===1));let y=t(x,5),v=g.map(([S,M,R,C,w,b],P)=>{let F=g[Ti(0,P-1)],L=g[tl(g.length-1,P+1)],O=(F[3]+F[4]-(L[3]+L[4]))/2/(L[0]-F[0]||.001);return Array.from({length:y+1},(Y,k)=>{let ne=k/y*Uu*2,Z=Np(ne),ge=Nu(ne),J=lr(lr(Fs(Z),_)+lr(Fs(ge),_),-1/_),fe=Z*J,we=ge*J,Be=p1(fe)*lr(Fs(fe),_-1)/C,ce=p1(we)*lr(Fs(we),_-1)/w,Me=Math.hypot(Be,ce)||1,Te=Math.hypot(1,O);return a(M+fe*C,S,R+we*w,Be/Me/Te,O/Te,ce/Me/Te,d,b,p)})});for(let S=1;S<v.length;S++)for(let M=0;M<y;M++){let R=v[S-1][M],C=v[S-1][M+1],w=v[S][M],b=v[S][M+1];g[S][0]>g[S-1][0]?o.push(R,w,C,C,w,b):o.push(R,C,w,C,b,w)}}function h(g,x,d,p,_,y,v,S,M,R,C,w=(b,P,F)=>[b,P,F]){v=t(v,6),S=t(S,4);let b=n.length/3,P=o.length,F=[];for(let L=0;L<=S;L++){F.push([]);for(let O=0;O<=v;O++){let Y=O/v*2-1,k=Uu/2+Uu*Y*(.5+.5*Y*Y),ne=L/S*Uu,Z=w(Nu(ne)*Np(k),Np(ne),Nu(ne)*Nu(k));F[L].push(a(g+Z[0]*p,x+Z[1]*_,d+Z[2]*y,0,1,0,M,R,C))}}for(let L=0;L<S;L++)for(let O=0;O<v;O++){let Y=F[L][O],k=F[L][O+1],ne=F[L+1][O],Z=F[L+1][O+1];L&&o.push(Y,k,ne),L<S-1&&o.push(k,Z,ne)}c(b,P)}{let g=[[.84,.182,.136,0],[.93,.172,.126,0],[1.03,.157,.111,.004],[1.13,.157,.112,.008],[1.23,.166,.117,.01],[1.31,.168,.113,.005],[1.37,.155,.099,-.004],[1.41,.12,.08,-.01],[1.44,.075,.064,-.012],[1.5,.057,.057,-.006]],x=(b,P,F)=>{let L=1;for(;L<g.length-1&&g[L][0]<P;)L++;let O=g[L-1],Y=g[L],k=tl(1,Ti(0,(P-O[0])/(Y[0]-O[0]))),ne=O[1]+(Y[1]-O[1])*k,Z=O[2]+(Y[2]-O[2])*k,ge=O[3]+(Y[3]-O[3])*k;return(lr(lr(Fs(b)/ne,2.3)+lr(Fs(F-ge)/Z,2.3),1/2.3)-1)*Z*.95},d=(b,P,F)=>{let Z=-.2280000000000002,ge=tl(1,Ti(0,((Fs(b)-.15)*.066+(P-1.368)*Z)/(.066*.066+Z*Z)));return Math.hypot(Fs(b)-.15-.066*ge,P-1.368-Z*ge,(F+.007)*.93)-.047-.01*ge},p=(b,P,F)=>{let L=x(b,P,F),O=Ti(d(b,P,F),1.172-P),Y=Ti(.05-Fs(L-O),0)/.05;return Ti(tl(L,O)-Y*Y*.0125,.85-P,P-1.468)},_=[.06,.032,.0135][i],y=[-.36,.72,-.22],v=[.72,.84,.44].map(b=>Math.ceil(b/_)+1),[S,M]=v,R=(b,P,F)=>b+S*(P+M*F),C=new Float32Array(S*M*v[2]),w=new Map;for(let b=0;b<v[2];b++)for(let P=0;P<M;P++)for(let F=0;F<S;F++)C[R(F,P,b)]=p(y[0]+F*_,y[1]+P*_,y[2]+b*_);for(let b=0;b<v[2]-1;b++)for(let P=0;P<M-1;P++)for(let F=0;F<S-1;F++){let L=0,O=0,Y=0,k=0;for(let Me=0;Me<12;Me++){let Te=Me>>2,Ee=Me&1,ke=Me>>1&1,je=[0,0,0];je[(Te+1)%3]=Ee,je[(Te+2)%3]=ke;let We=je.slice();We[Te]=1;let N=C[R(F+je[0],P+je[1],b+je[2])],q=C[R(F+We[0],P+We[1],b+We[2])];if(N<0==q<0)continue;let H=N/(N-q);L++,O+=je[0]+(We[0]-je[0])*H,Y+=je[1]+(We[1]-je[1])*H,k+=je[2]+(We[2]-je[2])*H}if(!L)continue;let ne=y[0]+(F+O/L)*_,Z=y[1]+(P+Y/L)*_,ge=y[2]+(b+k/L)*_,J=.004,fe=p(ne+J,Z,ge)-p(ne-J,Z,ge),we=p(ne,Z+J,ge)-p(ne,Z-J,ge),Be=p(ne,Z,ge+J)-p(ne,Z,ge-J),ce=Math.hypot(fe,we,Be)||1;w.set(R(F,P,b),a(ne,Z,ge,fe/ce,we/ce,Be/ce,(ne<0?-1:1)*(4+.98*el(-.015,.035,x(ne,Z,ge)-d(ne,Z,ge))),1,0))}for(let b=1;b<v[2]-1;b++)for(let P=1;P<M-1;P++)for(let F=1;F<S-1;F++)for(let L=0;L<3;L++){let O=[0,0,0];O[L]=1;let Y=C[R(F,P,b)],k=C[R(F+O[0],P+O[1],b+O[2])];if(Y<0==k<0)continue;let ne=[[1,1],[0,1],[0,0],[1,0]].map(([Z,ge])=>{let J=[F,P,b];return J[(L+1)%3]-=Z,J[(L+2)%3]-=ge,w.get(R(...J))});ne.includes(void 0)||(Y<0?o.push(ne[0],ne[1],ne[2],ne[0],ne[2],ne[3]):o.push(ne[0],ne[2],ne[1],ne[0],ne[3],ne[2]))}}l([[1.42,0,-.014,.056,.055,0],[1.47,0,-.008,.051,.052,0],[1.53,0,0,.05,.053,0],[1.57,0,.004,.052,.056,0]],14,0,0);let u=(g,x,d)=>{let p=Ti(0,-x),_=Ti(0,-d);return[g*(1-.34*lr(p,1.7)-.04*Ti(0,x-.4)),x,d*(1-.16*_*p)+(d<0?-.05*Ti(0,x):0)]};h(0,1.605,.012,.073,.115,.094,36,28,0,0,0,(g,x,d)=>{let p=u(g,x,d);if(d>.15){let _=el(.15,.5,d),y=Fs(p[0]);p[2]+=_*(.235*es(g,.15)*el(.14,-.27,x)*(1-el(-.27,-.4,x))+.06*es(g,.26)*es(x+.3,.07)-.085*es(y-.37,.17)*es(x-.02,.12)+.04*es(x-.2,.08)*(1-el(.45,.7,y))+.055*es(g,.27)*es(x+.52,.085)+.07*es(g,.3)*es(x+.84,.14)+.03*es(y-.5,.18)*es(x+.16,.17))}return p});for(let g of[-1,1])h(g*.0745,1.597,-.002,.009,.03,.018,8,8,0,0,0,(x,d,p)=>[x+p*-.35*g,d,p]);h(0,1.61,.003,.0805,.1215,.1025,30,20,0,3,0,u),l([[1.67,0,-.078,.066,.042,3],[1.58,0,-.096,.076,.042,3],[1.5,0,-.104,.072,.036,3],[1.42,0,-.112,.066,.03,3],[1.32,0,-.122,.058,.024,3],[1.22,0,-.124,.042,.018,3],[1.16,0,-.12,.01,.008,3]],14,0,3);for(let g of[-1,1])l([[1.24,g*.19,-.006,.04,.044,0],[1.17,g*.208,-.006,.042,.046,0],[1.1,g*.214,-.006,.038,.041,0],[1.03,g*.219,0,.037,.039,0],[.93,g*.223,.006,.03,.032,0],[.86,g*.225,.01,.0235,.029,0],[.825,g*.226,.013,.022,.037,0],[.77,g*.225,.017,.021,.042,0],[.72,g*.222,.022,.0175,.035,0],[.67,g*.217,.026,.012,.024,0],[.655,g*.215,.027,.004,.01,0]],14,g*2,0),l([[.82,g*.212,.045,.012,.012,0],[.78,g*.203,.062,.0115,.0125,0],[.745,g*.198,.07,.009,.01,0],[.735,g*.197,.072,.003,.004,0]],8,g*2,0),l([[.9,g*.078,0,.08,.094,2],[.8,g*.086,0,.086,.1,2],[.66,g*.09,.004,.074,.086,2],[.5,g*.092,.008,.064,.074,2],[.36,g*.093,-.003,.061,.07,2],[.2,g*.094,-.006,.057,.066,2],[.09,g*.094,-.004,.058,.07,2],[.045,g*.094,0,.06,.074,2],[.044,g*.094,0,.045,.056,2]],16,g,1,2.15),l([[.56,g*.08,0,.06,.065,0],[.45,g*.082,.004,.05,.055,0],[.33,g*.084,-.01,.05,.056,0],[.18,g*.086,-.006,.035,.04,0],[.06,g*.088,-.004,.034,.042,0]],12,g,2),h(g*.094,.034,.046,.044,.046,.132,14,10,g,4,0,(x,d,p)=>[x*(p<0?.8:1-.15*Ti(0,p-.6)),Ti(d*(p>0?1-.35*p:1),-.74),p]);l([[1,0,.004,.163,.118,2],[.9,0,0,.176,.132,2],[.78,0,0,.18,.14,2],[.62,0,0,.172,.14,2],[.45,0,0,.168,.142,2],[.28,0,0,.174,.15,2],[.13,0,0,.184,.162,2],[.11,0,0,.184,.162,2],[.109,0,0,.165,.145,2]],30,3,2,2.25);let m=new Bt;return m.setAttribute("position",new Mt(n,3)),m.setAttribute("normal",new Mt(s,3)),m.setAttribute("part",new Mt(r,3)),m.setIndex(o),m}var m1=`attribute vec3 part;attribute vec4 gait;attribute vec3 skin,upper,lower;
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
`;function g1({wear:i,limit:e=32}){let t=new Mn({roughness:.85});t.onBeforeCompile=_=>{_.uniforms.pWear={value:i},_.vertexShader=m1+`varying vec3 vSkin,vUpper,vLower,vPart,vRest;varying vec2 vStyle;
`+_.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
vec3 posed=position;pose(posed,objectNormal);`).replace("#include <begin_vertex>","vec3 transformed=posed;vSkin=skin;vUpper=upper;vLower=lower;vPart=vec3(abs(part.x),part.yz);vRest=position;vStyle=gait.wz;"),_.fragmentShader=`uniform sampler2D pWear;varying vec3 vSkin,vUpper,vLower,vPart,vRest;varying vec2 vStyle;
`+_.fragmentShader.replace("#include <map_fragment>",`float cover=floor(vPart.y+.5),rough=.9,fold=0.;vec3 q=vRest,c=vSkin;bool woman=vStyle.y>1.5;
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
   diffuseColor.rgb=c;`).replace("#include <roughnessmap_fragment>","float roughnessFactor=rough;").replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
   {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;vec3 lean=(dFdx(fold)*r1+dFdy(fold)*r2)/(abs(det)<1e-12?1e-12:det);normal=normalize(normal-lean*(1.-smoothstep(.8,1.2,length(lean))));}`)};let n=new Yo({depthPacking:cu});n.onBeforeCompile=_=>{_.vertexShader=m1+_.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position,bent=vec3(0.,1.,0.);pose(transformed,bent);")};let s=[0,1,2].map(aS),r=new Ts,o=new st,a=new Dn(new G,1.3),c=(_,y)=>{let v=new Bt().copy(s[_]),S=(C,w)=>{let b=new Ss(new Float32Array(e*w),w);return b.setUsage(fd),v.setAttribute(C,b),b},M=[S("gait",4),S("skin",3),S("upper",3),S("lower",3)],R=new ws(v,t,e);return R.customDepthMaterial=n,R.frustumCulled=!1,R.castShadow=y,R.receiveShadow=!y,y&&R.layers.set(1),R.count=0,{crowd:R,lists:M}},l=[c(0),c(1),c(2)],h=[c(0,!0),c(1,!0)],u=[...l,...h],f=new on,m=new $e,g=new Map,x,d=_=>{let y=g.get(_);if(y===void 0){y=2166136261;for(let v of _)y=Math.imul(y^v.charCodeAt(0),16777619);y^=y>>>15,y=Math.imul(y,2246822519),y^=y>>>13,y>>>=0,g.size>4e3&&g.clear(),g.set(_,y)}return y};return{crowds:u.map(_=>_.crowd),shades:h.map(_=>_.crowd),begin(_){for(let y of u)y.crowd.count=0;x=_,_.updateMatrixWorld(),r.setFromProjectionMatrix(o.multiplyMatrices(_.projectionMatrix,_.matrixWorldInverse))},add(_,y,v,S,M,R,C){let w=Math.hypot(_-x.position.x,v-x.position.z);a.center.set(_,y+.9,v),r.intersectsSphere(a)&&p(l[w<13?2:w<38?1:0],_,y,v,S,M,R,C),w<60&&p(h[w<20?1:0],_,y,v,S,M,R,C)},end(){for(let{crowd:_,lists:y}of u){_.instanceMatrix.needsUpdate=!0;for(let v of y)v.needsUpdate=!0}}};function p({crowd:_,lists:[y,v,S,M]},R,C,w,b,P,F,L){let O=_.count;if(O>=e)return;let Y=d(P),k=(ge,J)=>ge[(Y>>>J)%ge.length],ne=(Y>>>3)%20,Z=ne<12?0:ne<15?1:2;f.position.set(R,C,w),f.rotation.set(0,b,0),f.scale.setScalar((Z===2?.93:.985)+(Y>>>9)%10*.008),f.updateMatrix(),_.setMatrixAt(O,f.matrix),y.setXYZW(O,F*4.4,L,Z,(Y>>>5)%20/20),m.set(k(iS,7)).toArray(v.array,O*3),m.set(k(sS,11)).toArray(S.array,O*3),m.set(k(Z?oS:rS,13)).toArray(M.array,O*3),_.count=O+1}}var cS=`
varying vec2 vM;varying vec3 vW;uniform sampler2D pCol,pNor,pWear;
vec3 bend(vec3 N,vec3 P,vec2 m,vec2 n){
 vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(m),s1=dFdy(m);vec3 a=cross(q1,N),b=cross(N,q0),U=a*s0.x+b*s1.x,W=a*s0.y+b*s1.y;
 float d=max(dot(U,U),dot(W,W)),k=d==0.?0.:inversesqrt(d);return normalize(U*(n.x*k)+W*(n.y*k)+N*sqrt(max(.05,1.-dot(n,n))));
}`,lS=`vec3 toSun=normalize((viewMatrix*vec4(${xa.toArray().map(i=>i.toFixed(5)).join()},0.)).xyz);`;async function x1(i){let e=new ds,t=Math.min(8,i.capabilities.getMaxAnisotropy()),n=async(k,ne)=>{let Z=await e.loadAsync(k);return Z.wrapS=Z.wrapT=gi,Z.anisotropy=t,Z.colorSpace=ne?ln:Ui,Z},s=["road","paver","plaster","concrete","shutter","bark"],[r,o,a,c,l,h,...u]=await Promise.all([n("photo/wear.jpg"),n("photo/water-n.jpg"),n("photo/grass-n.jpg"),n("photo/ballast-n.jpg"),n("grass_path_2.webp",!0),n("ballast.webp",!0),...s.flatMap(k=>[n("photo/"+k+".webp",!0),n("photo/"+k+"-n.jpg")])]),f=Object.fromEntries(s.map((k,ne)=>[k,[u[ne*2],u[ne*2+1]]]));f.grass=[l,a],f.ballast=[h,c],f.water=[null,o];let m={value:0},g={value:[-99,-99,-99,-99]};function x(k,ne,{options:Z={},attributes:ge="",pass:J="",uniforms:fe={},normal:we="normal=bend(normal,-vViewPosition,vM,tilt);",light:Be="",metres:ce="uv",extra:Me=""}={}){let Te=new Mn({roughness:1,metalness:0,...Z});return Te.onBeforeCompile=Ee=>{Object.assign(Ee.uniforms,{pCol:{value:f[k]?.[0]},pNor:{value:f[k]?.[1]},pWear:{value:r},clock:m,crossings:g},fe),Ee.vertexShader="varying vec2 vM;varying vec3 vW;"+ge+`
`+Ee.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   vM=${ce};vec4 wq=vec4(position,1.);
   #ifdef USE_INSTANCING
   wq=instanceMatrix*wq;
   #endif
   vW=(modelMatrix*wq).xyz;${J}`),Ee.fragmentShader=ge.replace(/attribute[^;]*;/g,"")+"uniform float clock;"+cS+Me+`
`+Ee.fragmentShader.replace("#include <map_fragment>",`float rough=.8;vec2 tilt=vec2(0.);{${ne}}`).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(rough,.03,1.);").replace("#include <normal_fragment_maps>",we).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+Be)},Te.customProgramCacheKey=()=>"photo-"+k+ne.length+Be.length,Te}let d=x("road",`
  vec4 broad=texture2D(pWear,vM*vec2(.031,.023)),fine=texture2D(pWear,vM/11.3);
  float pick=smoothstep(.4,.6,broad.g);vec2 a=vM/4.04,b=vM.yx/5.3+.37;
  vec3 tc=mix(texture2D(pCol,a).rgb,texture2D(pCol,b).rgb,pick);vec4 pk=mix(texture2D(pNor,a),texture2D(pNor,b),pick);
  tilt=(pk.xy*2.-1.)*1.15;rough=pk.b*.98;
  float x=abs(vM.x),half_=vRoad.x,main_=vRoad.y;
  vec3 c=vec3(.13,.13,.131)*pow(tc/vec3(.245,.228,.216),vec3(1.1))*(.72+.56*broad.g);
  // Tyres polish two bands in every lane. Oil drips between them.
  float lane=main_>.5?half_*.25:half_*.5,inLane=abs(mod(x,lane*2.)-lane),band=exp(-pow((inLane-.78)/.3,2.)),oil=exp(-pow(inLane/.24,2.))*smoothstep(.35,.7,fine.b);
  c*=1.-.2*band*(.6+.8*broad.b);c*=1.-.3*oil;rough-=.13*band;
  float split=fine.r*smoothstep(.46,.62,texture2D(pWear,vM*.013+.21).g+.12*broad.b);c*=1.-.62*split;tilt*=1.-.5*split;
  // Blown sand and dirt collect along the kerb.
  float dust=smoothstep(half_-1.1,half_-.05,x+.5*(fine.g-.5))*(.35+.5*broad.g);c=mix(c,vec3(.215,.19,.152)*(.7+.6*fine.g),dust*.5);
  // Square repairs: newer, darker asphalt with a tarred rim.
  vec2 cell=vec2(floor(vM.x/3.1),floor(vM.y/13.)),h2=fract(sin(vec2(dot(cell,vec2(12.7,78.2)),dot(cell,vec2(39.3,11.1))))*437.5);
  if(h2.x<.3){vec2 q=abs(vec2(mod(vM.x,3.1)-1.55,mod(vM.y,13.)-4.-h2.y*5.))-vec2(.55+.6*h2.y,1.+2.2*h2.x/.3);float away=max(q.x,q.y)+(fine.g-.5)*.12,f=fwidth(away)+.01,in_=1.-smoothstep(-f,f,away),rim=1.-smoothstep(.035,.05+f,abs(away));c=mix(c,vec3(.075,.074,.074)*(.75+.5*tc.g/.228),in_*.62);c=mix(c,vec3(.028),rim*.6);rough-=.12*rim;}
  if(main_>.5){
   float w=fwidth(vM.x),along=vM.y,f=fwidth(along);
   #define LINE(d,h) (clamp((h-(d))/w+.5,0.,1.)*min(1.,2.*(h)/w))
   float yellow=LINE(abs(x-(half_-.62)),.065)*(vM.x>0.?clamp(main_-1.,0.,1.):1.),centre=LINE(abs(x-.14),.055),k=abs(fract(along/7.)-.5)*7.;
   float dash=LINE(abs(x-half_*.5),.06)*clamp((1.45-k)/max(f,.01)+.5,0.,1.);
   float worn=smoothstep(.16,.46,fine.g*.55+texture2D(pWear,vM*.43).g*.5-.3*band-.1*broad.b);
   float zebra=0.;for(int i=0;i<4;i++)zebra=max(zebra,LINE(abs(along-crossings[i]),1.3));zebra*=LINE(abs(mod(x+.12,.9)-.45),.24)*step(x,half_-.9);
   float clear_=0.;for(int i=0;i<4;i++)clear_=max(clear_,step(abs(along-crossings[i]),2.1));centre*=1.-clear_;dash*=1.-clear_;yellow=max(0.,yellow-zebra);
   vec3 paint=mix(vec3(.62,.6,.55),vec3(.58,.36,.055),yellow);float cover=max(max(max(yellow,centre),dash),zebra)*(.18+.74*worn);
   c=mix(c,paint*(.75+.3*tc.g/.5),cover);rough=mix(rough,.62,cover);tilt*=1.-.45*cover;
  }
  diffuseColor.rgb=c;`,{attributes:"attribute vec2 lane;varying vec2 vRoad;",pass:"vRoad=lane;",extra:"uniform float crossings[4];"}),p=x("paver",`
  vec3 tc=texture2D(pCol,vM/1.8).rgb;vec4 pk=texture2D(pNor,vM/1.8);float blot=texture2D(pWear,vW.xz*.052).g,spot=texture2D(pWear,vW.zx*.19).g;
  tilt=(pk.xy*2.-1.)*1.1;rough=pk.b*1.15;
  vec3 c=pow(tc/vec3(.248,.207,.155),vec3(1.05))*vec3(.235,.208,.18);c*=.66+.62*blot;c*=mix(1.,.7,smoothstep(.56,.72,spot));
  diffuseColor.rgb=c;`),_=x("plaster",`
  vec3 tc=texture2D(pCol,vM/2.3).rgb;vec4 pk=texture2D(pNor,vM/2.3);tilt=(pk.xy*2.-1.)*.75;rough=.94;
  float blot=texture2D(pWear,vM*.043+.3).g,run=texture2D(pWear,vec2(vM.x*.23+vTop*.1,vM.y*.031)).b,fall=max(vTop-vW.y,0.);
  float stain=smoothstep(.47,.74,run+.24*exp(-fall*.6))*(.16+.62*exp(-fall*.3));
  stain=max(stain,smoothstep(.42,.74,blot+.34*exp(-vW.y*1.1))*exp(-vW.y*.75)*.7);
  vec3 c=pow(tc/vec3(.277,.251,.201),vec3(.55));c*=.83+.32*blot;c*=mix(vec3(1.),vec3(.33,.31,.27),stain);
  diffuseColor.rgb=c;`,{options:{vertexColors:!0},attributes:"attribute float top;varying float vTop;",pass:"vTop=top;"}),y=x("concrete",`
  vec3 tc=texture2D(pCol,vM/2.71).rgb;vec4 pk=texture2D(pNor,vM/2.71);float blot=texture2D(pWear,vW.xz*.061+vW.y*.05).g,run=texture2D(pWear,vec2(vM.x*.4,vM.y*.05)).b;
  tilt=(pk.xy*2.-1.)*.8;rough=.72+.26*pk.b;
  // Slabs lie flat: finer grain, joints every 2.4 m and oil spots in place of the board marks of a cast wall.
  float lies=step(.9,abs(normalize(cross(dFdx(vW),dFdy(vW))).y));
  if(lies>.5){tc=mix(vec3(.272,.241,.163),texture2D(pCol,vM.yx/1.3+blot*.1).rgb,.3);tilt*=.35;vec2 j=abs(fract(vM/2.4)-.5)*2.4,w=fwidth(vM)+.004;float seam=max(1.-smoothstep(.006,.006+w.x,1.2-j.x),1.-smoothstep(.006,.006+w.y,1.2-j.y));float spot=texture2D(pWear,vW.zx*.27).g;tc*=(1.-.45*seam)*(1.-.3*smoothstep(.55,.72,spot));}
  vec3 c=pow(tc/vec3(.272,.241,.163),vec3(.8));c=mix(vec3(dot(c,vec3(.333))),c,.5);diffuseColor.rgb=c*(.7+.56*blot)*(1.-.3*smoothstep(.55,.8,run));`,{options:{vertexColors:!0}}),v=x("shutter",`
  vec3 tc=texture2D(pCol,vM/2.).rgb;vec4 pk=texture2D(pNor,vM/2.);tilt=(pk.xy*2.-1.)*1.1;rough=pk.b*.95;
  float blot=texture2D(pWear,vM*.13).g,run=texture2D(pWear,vec2(vM.x*.3,vM.y*.06)).b;
  vec3 c=tc/vec3(.221,.235,.246);c*=.75+.45*blot;diffuseColor.rgb=mix(c,c*vec3(.75,.5,.32),.55*smoothstep(.58,.78,run));`,{options:{vertexColors:!0}}),S=x("bark",`
  vec3 tc=texture2D(pCol,vM).rgb;vec4 pk=texture2D(pNor,vM);tilt=(pk.xy*2.-1.)*1.5;rough=.95;
  diffuseColor.rgb=tc/vec3(.354,.299,.24)*vec3(.23,.19,.145);`),M=x("grass",`
  vec2 m=vW.xz;vec4 broad=texture2D(pWear,m*.017),near_=texture2D(pWear,m*.11);
  vec3 tc=mix(texture2D(pCol,m/3.1).rgb,texture2D(pCol,m.yx/4.7).rgb,smoothstep(.4,.6,broad.g));vec4 pk=texture2D(pNor,m/3.1);
  tilt=(pk.xy*2.-1.)*.9;rough=.97;
  float green=smoothstep(.36,.62,broad.g*.6+near_.g*.45);
  diffuseColor.rgb=pow(tc/vec3(.287,.235,.136),vec3(1.15))*mix(vec3(.215,.172,.108),vec3(.088,.112,.035),green);`,{metres:"vec2(0.)",normal:"normal=bend(normal,-vViewPosition,vW.xz,tilt);"}),R=x("ballast",`
  vec2 m=vW.xz;vec3 tc=texture2D(pCol,m/1.9).rgb;vec4 pk=texture2D(pNor,m/1.9);float blot=texture2D(pWear,m*.09).g;tilt=(pk.xy*2.-1.)*1.3;rough=.95;
  diffuseColor.rgb=pow(tc/vec3(.369,.363,.249),vec3(1.5))*vec3(.17,.15,.125)*(.6+.75*blot);`,{metres:"vec2(0.)",normal:"normal=bend(normal,-vViewPosition,vW.xz,tilt);"}),C=x("concrete",`
  vec3 g=abs(normalize(cross(dFdx(vW),dFdy(vW))));g=pow(g,vec3(4.));g/=g.x+g.y+g.z;
  vec3 tc=texture2D(pCol,vW.zy*.55).rgb*g.x+texture2D(pCol,vW.xz*.55).rgb*g.y+texture2D(pCol,vW.xy*.55).rgb*g.z;
  float blot=texture2D(pWear,vW.xz*.31+vW.y*.2).g,dark=texture2D(pWear,vW.zx*.9+vW.y*.5).g;rough=.9;
  tilt=(vec2(dark,blot)-.5)*1.3;
  diffuseColor.rgb=pow(tc/vec3(.272,.241,.163),vec3(1.2))*(.5+.85*blot)*(.6+.7*dark)*mix(vec3(.3,.29,.25),vec3(1.),smoothstep(-.1,.7,vW.y));`,{metres:"vec2(0.)",normal:"normal=bend(normal,-vViewPosition,vW.xz+vW.yy,tilt);"}),w=x("water",`
  vec2 m=vW.xz;float away=length(vViewPosition),t=clock;
  vec3 a=texture2D(pNor,m/83.+t*vec2(.006,.002)).xyz,b=texture2D(pNor,m.yx/29.+t*vec2(-.007,.011)).xyz,c=texture2D(pNor,m/8.3+t*vec2(.03,-.014)).xyz;
  tilt=((a.xy*2.-1.)*.5+(b.xy*2.-1.)*.42+(c.xy*2.-1.)*.34*smoothstep(170.,15.,away))*mix(.3,.035,smoothstep(10.,260.,away));
  float shoreward=vCoast,swell=sin(shoreward*.34+a.z*5.+t*.9),crest=a.z*.5+b.z*.5;
  vec3 deep=mix(vec3(.018,.062,.058),vec3(.004,.022,.032),smoothstep(0.,90.,shoreward));
  float foam=(1.-smoothstep(1.,13.,shoreward+b.z*5.))*smoothstep(.1,.75,swell*.5+c.z*.9)+smoothstep(.7,.78,crest)*smoothstep(220.,30.,away)*.5;
  foam*=smoothstep(.3,.62,c.z*.6+b.z*.4);foam=clamp(foam,0.,.85);
  diffuseColor.rgb=mix(deep,vec3(.62,.64,.62),foam);rough=mix(.12+.3*smoothstep(10.,300.,away),.9,foam);`,{attributes:"varying float vCoast;",pass:"vCoast=(.5-position.x)*1100.;",metres:"vec2(0.)",normal:"vec3 eyeward=cameraPosition-vW;eyeward.y=0.;tilt+=vec2(1.,-1.)*normalize(eyeward).xz*.085*smoothstep(30.,300.,length(eyeward));normal=normalize((viewMatrix*vec4(tilt.x,1.,-tilt.y,0.)).xyz);"}),b=x("",`
  vec3 N=normalize(vN),U=normalize(vec3(N.z,0.,-N.x)),e=normalize(vW-cameraPosition);
  vec3 d=vec3(dot(e,U),e.y,-dot(e,N)),p=vec3(vM,0.);float seed=vPane.z,shop=vPane.w;
  vec3 lo=vec3(-.9-seed,shop>.5?-.15:-.95,0.),hi=vec3(vPane.x+.9+fract(seed*7.)*.8,vPane.y+(shop>.5?.5:.45),shop>.5?5.5:2.6+seed*1.6);
  vec3 s=(mix(lo,hi,step(0.,d))-p)/(abs(d)+1e-4)/sign(d+1e-6);float k=min(s.x,min(s.y,s.z));vec3 q=p+d*k;
  vec3 wall=mix(vec3(.5,.45,.36),vec3(.3,.4,.42),step(.6,fract(seed*13.)));vec3 c=wall*.5;
  if(k==s.y)c=d.y<0.?vec3(.16,.11,.075):vec3(.55,.53,.48);else if(k==s.x)c*=.75;
  float deep=q.z/hi.z;c*=mix(.42,.07,pow(deep,.6));
  if(k==s.z){vec2 g=(q.xy-lo.xy)/(hi.xy-lo.xy);c*=.75+.5*step(.25,g.x)*step(g.x,.6)*step(g.y,.45);}
  if(shop>.5){float shelf=step(.5,fract(q.y*2.1))*step(.15,fract(q.x*1.7+floor(q.y*2.1)*.3));vec2 w=k==s.x?q.zy:q.xy;float row=floor(w.y/.42),item=floor(w.x/.13+row*.37),h=fract(sin(item*12.99+row*78.2+seed*31.)*437.5);
   vec3 goods=mix(vec3(.4,.36,.28),mix(vec3(.42,.1,.07),mix(vec3(.08,.2,.3),vec3(.5,.42,.15),step(.6,h)),step(.3,h)),.25+.5*fract(h*7.))*(.5+.5*fract(h*13.));
   float stock=step(fract(w.y/.42),.35+.5*h)*step(.12,fract(w.x/.13+row*.37))*step(.1,w.y)*step(w.y,2.2)*smoothstep(.02,.006,fwidth(w.x));
   if(k!=s.y)c=mix(c*.8,goods*(.3-.16*deep),stock*.85);if(k==s.y&&d.y>0.)c=mix(c,vec3(1.5,1.45,1.3),step(.9,fract(q.z*.55))*step(.25,fract(q.x*.5)));c*=1.25;}
  else{
   // Curtains hang just inside and are drawn to a different width in every window.
   float side=min(vM.x,vPane.x-vM.x)+d.x/max(d.z,.2)*.1,drawn=vPane.x*(fract(seed*5.3)<.3?.5:.08+.3*fract(seed*9.1)),folds=.5+.5*sin((vM.x+d.x/max(d.z,.2)*.1)*38.+sin(vM.y*2.)*1.2);
   vec3 cloth=mix(vec3(.55,.5,.41),mix(vec3(.42,.2,.15),vec3(.2,.31,.34),step(.5,fract(seed*3.7))),step(.62,fract(seed*17.)));
   if(side<drawn)c=cloth*(.13+.2*folds)*(.7+.3*vM.y/vPane.y);
  }
  glow=c;diffuseColor.rgb=vec3(.02);rough=.05;
  tilt=(texture2D(pWear,vW.xy*.19+vW.z*.11+seed).gb-.5)*.035;`,{attributes:"attribute vec4 pane;varying vec4 vPane;varying vec3 vN;",pass:"vPane=pane;vN=normal;",extra:"vec3 glow;",light:"totalEmissiveRadiance+=glow;",options:{metalness:.32,color:10465460}});b.customProgramCacheKey=()=>"photo-glass";let P=k=>lS+`reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(4.2,3.76,2.43)*max(0.,dot(-normal,toSun))*${k};`,F=new Mn({vertexColors:!0,side:Cn,roughness:.72});F.onBeforeCompile=k=>{k.fragmentShader=k.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+P(".16"))};let L=new Mn({vertexColors:!0,side:Cn,roughness:.95});L.onBeforeCompile=k=>{k.fragmentShader=k.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+P(".12"))};let O=new Mn({vertexColors:!0,roughness:.48,metalness:.35}),Y=new Mn({vertexColors:!0,roughness:1,metalness:1});return Y.onBeforeCompile=k=>{k.vertexShader=`attribute vec4 finish;varying vec4 vFinish;
`+k.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vFinish=finish;`),k.fragmentShader=`varying vec4 vFinish;
`+k.fragmentShader.replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(vFinish.x,.06,1.);").replace("#include <metalnessmap_fragment>","float metalnessFactor=vFinish.y;")},{road:d,paver:p,plaster:_,concrete:y,shutter:v,bark:S,earth:M,gravel:R,rock:C,sea:w,glass:b,leaf:F,cloth:L,metal:O,car:Y,clock:m,crossings:g,wear:r}}var{hypot:Ei,sin:Fn,cos:Gn,abs:_a,min:xs,max:di,floor:nl,round:hr,sqrt:_1,PI:va}=Math;function ku(i){let e=[0];for(let s=1;s<i.length;s++)e.push(e[s-1]+Ei(i[s][0]-i[s-1][0],i[s][1]-i[s-1][1]));let t=s=>{let r=i[s],o=i[s+1],a=Ei(o[0]-r[0],o[1]-r[1]);return[-(o[1]-r[1])/a,(o[0]-r[0])/a]},n=i.map((s,r)=>{let o=t(di(0,r-1)),a=t(xs(i.length-2,r)),c=o[0]+a[0],l=o[1]+a[1],h=Ei(c,l),u=(c*o[0]+l*o[1])/h;return[c/h/u,l/h/u]});return{P:i,S:e,end:e.at(-1),at(s,r){let o=0;for(;o<i.length-2&&s>e[o+1];)o++;let a=(s-e[o])/(e[o+1]-e[o]);return[i[o][0]+(i[o+1][0]-i[o][0])*a+(n[o][0]+(n[o+1][0]-n[o][0])*a)*r,i[o][1]+(i[o+1][1]-i[o][1])*a+(n[o][1]+(n[o+1][1]-n[o][1])*a)*r]},locate(s,r){let o={d:1e9};for(let a=0;a<i.length-1;a++){let[c,l]=i[a],h=i[a+1][0]-c,u=i[a+1][1]-l,f=h*h+u*u,m=xs(1,di(0,((s-c)*h+(r-l)*u)/f)),g=Ei(s-c-h*m,r-l-u*m);g<o.d&&(o={d:g,s:e[a]+_1(f)*m,o:g*Math.sign((s-c)*-u+(r-l)*h)})}return o}}}var un=ku([[131.6,601.9],[121.8,554.6],[111.9,507.3],[102.1,460],[95.4,430.5],[88.7,401],[82.2,373.8],[75.8,346.5],[67.2,310.8],[58.7,275.1],[52.3,243.9]]),Fu=ku([[116.9,531.7],[151.8,520.8]]),Bu=ku([[102.1,460],[153.3,445.6]]),Ou=ku([[88.7,401],[115.7,392.9],[142.6,384.8]]),tn=7.5,Ai=3.35,ts=4,gs=.165,Bp=i=>un.locate(...i.P[0]).s,Fp=Bp(Fu),il=Bp(Bu),sl=Bp(Ou),hS=[{cell:"0:3",from:null,to:Fu,a:0,b:Fp},{cell:"0:3",from:Fu,to:Bu,a:Fp,b:il},{cell:"0:2",from:Bu,to:Ou,a:il,b:sl},{cell:"0:2",from:Ou,to:null,a:sl,b:un.end}],v1=(i,e,t,n)=>[i+","+e,t+","+n].sort().join(),y1=new Set;for(let i of[un,Fu,Bu,Ou])for(let e=1;e<i.P.length;e++)y1.add(v1(...i.P[e-1],...i.P[e]));var Ar="#e9e4d8",Up={361101:{floors:5,plan:"balcony",ground:"lobby",tint:"#e6dcc6",trim:"#a9573c",rail:"solid",bay:4.1},360975:{floors:3,plan:"window",ground:"shops",tint:"#d8b583",trim:"#efe6d2",bay:3.1,signs:[0,4,2]},360976:{floors:2,plan:"window",roof:"hip",tint:"#e7e2d4",trim:"#8d4a35",bay:3.5},360977:{floors:4,plan:"window",ground:"shops",tint:"#b9c9c4",trim:"#e8e3d6",bay:3.2,signs:[6,1,5,3]},360979:{floors:2,plan:"strip",ground:"super",tint:"#e8e2d5",trim:"#b12928",bay:3.1},360978:{floors:6,plan:"balcony",tint:"#dfd3bd",trim:"#6d7f84",rail:"bars",bay:3.8},360980:{floors:7,plan:"loggia",ground:"shops",tint:"#ece8dd",trim:"#7f6a55",rail:"bars",bay:4.3,signs:[7,8,9,10]},303517:{floors:4,plan:"window",tint:"#cfd6d2",trim:Ar,bay:3.4},360981:{floors:3,plan:"balcony",ground:"shops",tint:"#dba489",trim:"#f0e9dc",rail:"solid",bay:3.3,signs:[11,2,0]},360986:{floors:9,plan:"loggia",ground:"lobby",tint:"#e3e3dd",trim:"#4f6f78",rail:"bars",bay:4.5},360987:{floors:3,plan:"window",ground:"shops",tint:"#e5d6ae",trim:"#77604a",bay:3.4,signs:[3,5,1,6,4,0,2,8]},360985:{floors:5,plan:"balcony",ground:"shops",tint:"#d5dcd9",trim:Ar,rail:"bars",bay:3.8,signs:[9,7,2]},361100:{floors:3,plan:"window",tint:"#dccfb6",trim:"#9b5a43",bay:3.3},361099:{floors:4,plan:"balcony",tint:"#e4ddcf",trim:"#83908f",rail:"solid",bay:3.9},361098:{floors:3,plan:"window",ground:"shops",tint:"#c9b48d",trim:Ar,bay:3.5,signs:[5,0,3,6]},574681:{floors:3,plan:"window",tint:"#dac8a4",trim:Ar,bay:3.4},574682:{floors:5,plan:"balcony",tint:"#dde0da",trim:"#8b5f49",rail:"bars",bay:3.8},574685:{floors:5,plan:"window",tint:"#e6d9c3",trim:"#7c8688",bay:3.6},574686:{floors:4,plan:"window",tint:"#cbb9a0",trim:Ar,bay:3.4},303529:{floors:4,plan:"window",tint:"#e2e0d8",trim:"#8a5a42",bay:3.4},303490:{floors:3,plan:"window",tint:"#d6c19b",trim:Ar,bay:3.4},303486:{floors:5,plan:"balcony",tint:"#dbd8cf",trim:"#7b8b8d",rail:"solid",bay:3.9},360982:{floors:4,plan:"window",tint:"#e0d2b5",trim:Ar,bay:3.6},360983:{floors:5,plan:"window",tint:"#d3d8d4",trim:Ar,bay:3.6}},uS=[["CEYLON TEA","\u0DC3\u0DD2\u0DBD\u0DDD\u0DB1\u0DCA \u0DAD\u0DDA     \u0B87\u0BB2\u0B99\u0BCD\u0B95\u0BC8 \u0BA4\u0BC7\u0BA8\u0BC0\u0BB0\u0BCD","#0f5a50","#fff4d6","bold 62px Georgia"],["ISLAND MART","\u0DC0\u0DD9\u0DC5\u0DB3\u0DC3\u0DD0\u0DBD     \u0B95\u0B9F\u0BC8","#f2efe6","#c5261d","900 64px Arial"],["KOTTU HOUSE","\u0D9A\u0DDC\u0DAD\u0DCA\u0DAD\u0DD4     \u0B95\u0BCA\u0BA4\u0BCD\u0BA4\u0BC1","#d8371f","#fff1b8","900 62px Arial"],["COLOMBO 04 PRINTERS","\u0D9A\u0DDC\u0DC5\u0DB9     \u0B95\u0BCA\u0BB4\u0BC1\u0BAE\u0BCD\u0BAA\u0BC1","#16386b","#ffffff","bold 48px Arial"],["LANKA MOTORS","\u0DB8\u0DDD\u0DA7\u0DBB\u0DCA\u0DC3\u0DCA     \u0BAE\u0BCB\u0B9F\u0BCD\u0B9F\u0BBE\u0BB0\u0BCD\u0BB8\u0BCD","#f4c21d","#15181c","900 60px Arial"],["RICE & CURRY","\u0DB6\u0DAD\u0DCA \u0DC3\u0DC4 \u0D9A\u0DBB\u0DD2     \u0B9A\u0BCB\u0BB1\u0BC1\u0BAE\u0BCD \u0B95\u0BB1\u0BBF\u0BAF\u0BC1\u0BAE\u0BCD","#f6f2e7","#14683c","bold 60px Georgia"],["CITY PHARMACY","\u0D94\u0DC3\u0DD4\u0DC3\u0DBD     \u0BAE\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0B95\u0BAE\u0BCD","#118043","#ffffff","bold 58px Arial"],["OCEAN VIEW CAFE","\u0DB8\u0DD4\u0DC4\u0DD4\u0DAF\u0DD4 \u0DAF\u0DC3\u0DD4\u0DB1     \u0B95\u0B9F\u0BB2\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9A\u0BBF","#20323a","#e9dcc0","56px Georgia"],["SALON NEW LOOK","\u0DBB\u0DD6\u0DB4\u0DBD\u0DCF\u0DC0\u0DAB\u0DCA\u200D\u0DBA     \u0B85\u0BB4\u0B95\u0BC1 \u0BA8\u0BBF\u0BB2\u0BC8\u0BAF\u0BAE\u0BCD","#54204a","#f7d9ec","56px Georgia"],["MOBILE & REPAIR","\u0DAF\u0DD4\u0DBB\u0D9A\u0DAE\u0DB1     \u0B95\u0BC8\u0BAA\u0BC7\u0B9A\u0BBF","#0e1f4d","#5fd0ff","900 54px Arial"],["FRESH BAKERY","\u0DB6\u0DDA\u0D9A\u0DBB\u0DD2\u0DBA     \u0BAA\u0BC7\u0B95\u0BCD\u0B95\u0BB0\u0BBF","#8a4a1f","#ffe9c4","bold 60px Georgia"],["HARDWARE STORES","\u0DAF\u0DD8\u0DA9\u0DCF\u0D82\u0D9C     \u0BB5\u0BA9\u0BCD\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD","#1d4f8f","#ffe04a","900 52px Arial"],["CARGILLS FOOD CITY","","#b12928","#fff9e8","900 58px Arial"],["TO LET","\u0D9A\u0DD4\u0DBD\u0DD2\u0DBA\u0DA7     \u0BB5\u0BBE\u0B9F\u0B95\u0BC8\u0B95\u0BCD\u0B95\u0BC1","#f3f0e8","#a81f1a","900 70px Arial"]],ki=class{constructor(e){this.p=[],this.n=[],this.m=[],this.c=[],this.e=[],this.i=[],this.extra=e}face(e,t,n,s,r){let[o,a,c]=e,l=a[0]-o[0],h=a[1]-o[1],u=a[2]-o[2],f=c[0]-o[0],m=c[1]-o[1],g=c[2]-o[2],x=this.p.length/3,d=(h*g-u*m)*t[0]+(u*f-l*g)*t[1]+(l*m-h*f)*t[2]>0;e.forEach((p,_)=>{this.p.push(...p),this.n.push(...t),this.m.push(...n[_]),s&&this.c.push(s.r,s.g,s.b),r&&this.e.push(...r)});for(let p=2;p<e.length;p++)d?this.i.push(x,x+p-1,x+p):this.i.push(x,x+p,x+p-1)}mesh(e,t){let n=new Bt,s=(o,a,c)=>n.setAttribute(o,new Mt(a,c));s("position",this.p,3),s("normal",this.n,3),s("uv",this.m,2),this.c.length&&s("color",this.c,3),this.e.length&&s(this.extra[0],this.e,this.extra[1]),n.setIndex(this.i);let r=new en(n,e);return r.custom=!0,r.castShadow=t,r.receiveShadow=!0,r}};function b1(){let i=11,e=()=>(i=i*16807%2147483647)/2147483647,t=(a,c,l,h)=>{let u=new Bt;return u.setAttribute("position",new Mt(a,3)),l&&u.setAttribute("color",new Mt(l,3)),h&&u.setAttribute("uv",new Mt(h,2)),c?u.setAttribute("normal",new Mt(c,3)):u.computeVertexNormals(),u},n=a=>{let c=[],l=[],h=new $e,u=a?10:32,f=a?.2:.05;i=11;for(let g=0;g<19;g++){let x=g/18,d=g*2.399+e()*.3,p=3.5+e()*.9-.5*di(0,.3-x),_=1.25-x*1.75+e()*.2,y=(e()-.5)*.5,v=w=>{let b=w*p,P=b*Gn(_*.75),F=b*Fn(_*.75)-(.1+.105*(1-di(0,_)*.35))*b*b;return[P*Fn(d),F,P*Gn(d)]},S=x>.93?[.095,.38,.27]:[.22+e()*.05,.62,.2+.1*(1-x)],M=Gn(d),R=-Fn(d),C=(w,b,P,F)=>{c.push(...w,...b,...P);for(let L of[0,1,1.25])h.setHSL(S[0],S[1],F*(.8+L*.28)),l.push(h.r,h.g,h.b)};for(let w=0;w<6;w+=a?2:1){let b=v(w/6),P=v((w+(a?2:1))/6),F=.045*(1-w/6)+.008;C([b[0]-M*F,b[1],b[2]-R*F],[b[0]+M*F,b[1],b[2]+R*F],P,.3)}for(let w=0;w<u;w++){let b=.12+.88*w/u,P=v(b),F=v(xs(1,b+.02)),L=v(xs(1.04,b+.1)),O=.95*Math.pow(Fn(va*(.1+b*.86)),.7)*(.85+e()*.3),Y=(L[0]-P[0])/.1/p,k=(L[1]-P[1])/.1/p,ne=(L[2]-P[2])/.1/p;for(let Z of[-1,1]){let ge=.28+.42*x+e()*.14+y*Z*.3,J=.62,fe=[P[0]+(M*Z*(1-ge*.35)+Y*J)*O,P[1]+(k*J-ge)*O,P[2]+(R*Z*(1-ge*.35)+ne*J)*O],we=[(P[0]+fe[0])/2+Y*.05,(P[1]+fe[1])/2+.07*O,(P[2]+fe[2])/2+ne*.05],Be=F[0]-P[0],ce=F[1]-P[1],Me=F[2]-P[2];if(a){let Te=[Y*f,k*f,ne*f];C(P.map((Ee,ke)=>Ee-Te[ke]),P.map((Ee,ke)=>Ee+Te[ke]),fe,.19);continue}C([P[0]-Be*.5,P[1]-ce*.5,P[2]-Me*.5],[P[0]+Be*.5,P[1]+ce*.5,P[2]+Me*.5],we,.17+.03*e()),C([we[0]-Y*.05,we[1]-k*.05,we[2]-ne*.05],[we[0]+Y*.05,we[1]+k*.05,we[2]+ne*.05],fe,.2+.04*e())}}}let m=t(c,null,l);return m.userData=a?{from:48,reach:320}:{reach:48},m},s=(()=>{let a=[],c=[],l=[],f=m=>{let g=m/26,x=(.135+.1*Math.exp(-g*13)+.03*(1-g))*(m%2?1:.93);return[g*g*.95,g,x]};for(let m=0;m<26;m++)for(let g=0;g<9;g++){let x=[[g,m],[g+1,m],[g+1,m+1],[g,m],[g+1,m+1],[g,m+1]];for(let[d,p]of x){let[_,y,v]=f(p),S=d/9*va*2;a.push(_+Gn(S)*v,y,Fn(S)*-v),c.push(Gn(S),0,-Fn(S)),l.push(d/9,p/26*3.3)}}return t(a,c,null,l)})(),r=a=>{let c=[],l=[],h=[],u=new $e,f=a?13:84,m=a?2.2:1;i=77;for(let x=0;x<34;x++){let d=x*2.4,p=1-2*(x+.5)/34,_=_1(1-p*p)*(.72+e()*.3),y=[_*Gn(d)*2.5,p*1.55+(e()-.5)*.5,_*Fn(d)*2.5];for(let v=0;v<f;v++){let S=[e()-.5,e()-.42,e()-.5],M=Ei(...S)||1,R=.45+.55*e(),C=y.map((L,O)=>L+S[O]/M*R*.82*(O===1?.7:1)),w=new G(e()-.5,e()-.5,e()-.5).normalize(),b=new G(...C).multiplyScalar(.35).add(new G(S[0]/M,S[1]/M+.5,S[2]/M)).normalize(),P=new G().crossVectors(b,w).normalize().multiplyScalar((.11+e()*.06)*m);w.crossVectors(P,b).normalize().multiplyScalar((.056+e()*.03)*m);let F=(L,O)=>c.push(C[0]+P.x*L+w.x*O,C[1]+P.y*L+w.y*O,C[2]+P.z*L+w.z*O);F(-1,0),F(0,-1),F(1,0),F(-1,0),F(1,0),F(0,1),u.setHSL(.24+e()*.05,.5,.1+.09*e()+.03*p);for(let L=0;L<6;L++)l.push(b.x,b.y,b.z),h.push(u.r,u.g,u.b)}}let g=t(c,l,h);return g.userData=a?{from:42,reach:320}:{reach:42},g},o=(()=>{let a=[],c=[],l=[],h=(u,f,m,g)=>{let x=new G(...f).sub(new G(...u)),d=new G(1,0,.3).cross(x).normalize(),p=new G().crossVectors(x,d).normalize(),_=(y,v)=>{let S=y/7*va*2,M=d.clone().multiplyScalar(Gn(S)).addScaledVector(p,Fn(S)),R=m+(g-m)*v;a.push(u[0]+x.x*v+M.x*R,u[1]+x.y*v+M.y*R,u[2]+x.z*v+M.z*R),c.push(M.x,M.y,M.z),l.push(y/7*.8,v*x.length()/2.6)};for(let y=0;y<7;y++)_(y,0),_(y+1,0),_(y+1,1),_(y,0),_(y+1,1),_(y,1)};h([0,0,0],[.12,2.3,0],.2,.14);for(let u=0;u<5;u++){let f=u*1.3;h([.12,2.2,0],[1.5*Gn(f),3.9+.3*(u%2),1.5*Fn(f)],.1,.035)}return t(a,c,null,l)})();return{crown:n(!1),crownFar:n(!0),trunk:s,canopy:r(!1),canopyFar:r(!0),stem:o}}function M1({surf:i,near:e,trees:t}){let n=1,s=()=>(n=n*16807%2147483647)/2147483647,r=N=>N[nl(s()*N.length)],o=new Map,a=N=>(o.has(N)||o.set(N,new $e(N)),o.get(N)),c=document.createElement("canvas");c.width=1280,c.height=1024;let l=c.getContext("2d");l.textAlign="center",uS.forEach(([N,q,H,E,de],W)=>{let $=W%2*640,X=nl(W/2)*128;l.save(),l.beginPath(),l.rect($,X,640,128),l.clip(),l.fillStyle=H,l.fillRect($,X,640,128),l.fillStyle=E,l.font=de,l.fillText(N,$+320,q?X+66:X+84,600),l.font="34px LocalSI, LocalTA, Arial",q&&l.fillText(q,$+320,X+110,590);let ve=l.createLinearGradient(0,X,0,X+128);ve.addColorStop(0,"#fff3"),ve.addColorStop(.3,"#fff0"),ve.addColorStop(1,"#3a2c1a40"),l.fillStyle=ve,l.fillRect($,X,640,128);for(let ie=0;ie<26;ie++){l.fillStyle="#2a221810";let I=2+s()*9;l.fillRect($+s()*640,X,I,40+s()*88)}l.restore()});let h=new $s(c);h.colorSpace=ln,h.anisotropy=8;let u=new Mn({map:h,roughness:.42}),f,m=()=>{f={road:new ki(["lane",2]),paver:new ki,concrete:new ki,plaster:new ki(["top",1]),shutter:new ki,glass:new ki(["pane",4]),metal:new ki,steel:new ki,cloth:new ki,signs:new ki,earth:new ki}},g=N=>{if(f.metal.i.length){let q=f.metal.mesh(i.metal,!1),{position:H,...E}=q.geometry.attributes,de=new Map,W=H.array,$=f.metal.i;f.metal.i=[];for(let X=0;X<$.length;X+=3){let ve=Math.floor(W[$[X]*3+2]/26);de.has(ve)||de.set(ve,[]),de.get(ve).push($[X],$[X+1],$[X+2])}for(let X of de.values()){let ve=new Bt,ie=new Rn,I=new G;ve.setAttribute("position",H);for(let[V,te]of Object.entries(E))ve.setAttribute(V,te);ve.setIndex(X);for(let V of X)ie.expandByPoint(I.fromArray(W,V*3));ve.boundingBox=ie,ve.boundingSphere=ie.getBoundingSphere(new Dn);let T=new en(ve,i.metal);T.custom=!0,T.receiveShadow=!0,T.userData.far=85,N.add(T)}}for(let[q,H]of Object.entries(f))H.i.length&&N.add(H.mesh(q==="signs"?u:i[q==="steel"?"metal":q],!["road","paver","glass","signs","earth","metal"].includes(q)))},x=(N,q,H)=>{let E=Ei(q[0]-N[0],q[1]-N[1]),de=(q[0]-N[0])/E,W=(q[1]-N[1])/E,$=W,X=-de;return $*H[0]+X*H[1]<0&&($=-$,X=-X),{L:E,N:[$,0,X],U:[de,0,W],M:[-$,0,-X],W:[-de,0,-W],at:(ve,ie,I)=>[N[0]+de*ve+$*I,ie,N[1]+W*ve+X*I]}},d=[0,1,0],p=[0,-1,0],_=(N,q,H,E,de,W,$,X,ve)=>N.face([q.at(H,de,$),q.at(E,de,$),q.at(E,W,$),q.at(H,W,$)],q.N,[[H,de],[E,de],[E,W],[H,W]],X,ve),y=(N,q,H,E,de,W,$,X,ve,ie)=>N.face([q.at(H,E,W),q.at(H,E,$),q.at(H,de,$),q.at(H,de,W)],X>0?q.U:q.W,[[W+H,E],[$+H,E],[$+H,de],[W+H,de]],ve,ie),v=(N,q,H,E,de,W,$,X,ve,ie)=>N.face([q.at(H,$,de),q.at(E,$,de),q.at(E,$,W),q.at(H,$,W)],X>0?d:p,[[H,de+$],[E,de+$],[E,W+$],[H,W+$]],ve,ie),S=(N,q,H,E,de,W,$,X,ve,ie,I="")=>{_(N,q,H,E,de,W,X,ve,ie),y(N,q,H,de,W,$,X,-1,ve,ie),y(N,q,E,de,W,$,X,1,ve,ie),I.includes("t")||v(N,q,H,E,$,X,W,1,ve,ie),I.includes("b")||v(N,q,H,E,$,X,de,-1,ve,ie)},M=(N,q,H,E,de,W=6,$=E)=>{let X=new G(H[0]-q[0],H[1]-q[1],H[2]-q[2]),ve=X.length();X.normalize();let ie=new G(_a(X.y)>.9?1:0,_a(X.y)>.9?0:1,0).cross(X).normalize(),I=new G().crossVectors(X,ie);for(let T=0;T<W;T++){let V=T/W*va*2,te=(T+1)/W*va*2,ue=(V+te)/2,Q=(le,pe,ee)=>[pe[0]+(ie.x*Gn(le)+I.x*Fn(le))*ee,pe[1]+(ie.y*Gn(le)+I.y*Fn(le))*ee,pe[2]+(ie.z*Gn(le)+I.z*Fn(le))*ee];N.face([Q(V,q,E),Q(te,q,E),Q(te,H,$),Q(V,H,$)],[ie.x*Gn(ue)+I.x*Fn(ue),ie.y*Gn(ue)+I.y*Fn(ue),ie.z*Gn(ue)+I.z*Fn(ue)],[[V*E,0],[te*E,0],[te*E,ve],[V*E,ve]],de)}},R=(N,q,H,E,de,W,$,X=10)=>{let ve=[],ie=[];for(let I=0;I<X;I++){let T=I/X*va*2;ve.push(q.at(H+Gn(T)*W,E+Fn(T)*W,de)),ie.push([Gn(T)*W,Fn(T)*W])}N.face(ve,q.N,ie,$)},C=(N,q,H,E,de,W,$)=>{let X=$%2/2,ve=1-nl($/2)/8,ie=N.N[2]*N.U[0]-N.N[0]*N.U[2]<0,I=ie?X+.5:X,T=ie?X:X+.5;f.signs.face([N.at(q,E,W),N.at(H,E,W),N.at(H,de,W),N.at(q,de,W)],N.N,[[I,ve-.125],[T,ve-.125],[T,ve],[I,ve]])};function w(N,q,H,E,de,W,{cols:$=2,rows:X=1,color:ve="#d9d6cc",shop:ie=0,bar:I=.05}={}){let T=a(ve),V=H-q,te=N.N[2]*N.U[0]-N.N[0]*N.U[2]<0;f.glass.face([N.at(q,E,W),N.at(H,E,W),N.at(H,de,W),N.at(q,de,W)],N.N,te?[[V,0],[0,0],[0,de-E],[V,de-E]]:[[0,0],[V,0],[V,de-E],[0,de-E]],null,[V,de-E,s(),ie]);let ue=W+.045,Q=f.metal;for(let[le,pe,ee,xe]of[[q,H,E,E+I],[q,H,de-I,de]])S(Q,N,le,pe,ee,xe,W,ue,T);for(let le=0;le<=$;le++){let pe=q+(V-I)*le/$;S(Q,N,pe,pe+I,E+I,de-I,W,ue,T,null,"tb")}for(let le=1;le<X;le++){let pe=E+(de-E)*(X===2?.74:le/X);S(Q,N,q+I,H-I,pe,pe+I,W,ue-.01,T)}}function b(N,q,H,E,de,W,$,X,ve,ie,I,T,V=!0){let te=f.plaster;W>q&&_(te,N,q,W,E,de,0,I,T),$<H&&_(te,N,$,H,E,de,0,I,T),X>E&&_(te,N,W,$,E,X,0,I,T),ve<de&&_(te,N,W,$,ve,de,0,I,T),y(te,N,W,X,ve,-ie,0,1,I,T),y(te,N,$,X,ve,-ie,0,-1,I,T),v(te,N,W,$,-ie,0,ve,-1,I,T),V&&v(te,N,W,$,-ie,0,X,1,I,T)}function P(N,q,H,E=.08){let de=a(r(["#d6d4cb","#c9c7bb","#dedcd4"]));S(f.steel,N,q,q+.82,H,H+.56,E,E+.3,de),R(f.metal,N,q+.31,H+.28,E+.304,.215,a("#26292b")),R(f.metal,N,q+.31,H+.28,E+.308,.06,de,6);for(let W=-2;W<=2;W++)S(f.metal,N,q+.1,q+.52,H+.275+W*.08,H+.285+W*.08,E+.3,E+.315,de,null,"tb");for(let W of[.1,.66])S(f.metal,N,q+W,q+W+.05,H-.06,H,0,E+.32,a("#55504a"));M(f.metal,N.at(q+.8,H+.15,.03),N.at(q+.8,H+1.5,.03),.018,a("#d8d3c4"),4)}function F(N,q,H,E,de,W,$,X,ve,ie){let I=[[N,q,H]];if(ie)for(let[T,V]of[[q,N.W],[H,N.U]]){let te=N.at(T,0,0),ue=N.at(T,0,de);I.push([x([te[0],te[2]],[ue[0],ue[2]],[V[0],V[2]]),0,de])}for(let[T,[V,te,ue]]of I.entries()){let Q=T?0:de;if(W==="solid")S(f.plaster,V,te,ue,E,E+.86,Q-.09,Q,ve,X),_(f.plaster,{...V,N:V.M},te,ue,E,E+.86,Q-.09,ve,X),S(f.plaster,V,te-.02,ue+.02,E+.86,E+.93,Q-.12,Q+.03,$,X);else{let le=a(W==="bars"?"#3b4144":W);S(f.metal,V,te,ue,E+.95,E+1,Q-.05,Q,le),S(f.metal,V,te,ue,E+.08,E+.11,Q-.04,Q-.01,le);let pe=di(2,hr((ue-te)/.13));for(let ee=0;ee<=pe;ee++){let xe=te+(ue-te-.018)*ee/pe;_(f.metal,V,xe,xe+.018,E+.02,E+.95,Q-.015,le),y(f.metal,V,xe,E+.02,E+.95,Q-.033,Q-.015,-1,le),y(f.metal,V,xe+.018,E+.02,E+.95,Q-.033,Q-.015,1,le)}}}}let L=(N,q,H,E,de)=>{M(f.metal,N.at(q,E+1.55,de),N.at(H,E+1.55,de),.008,a("#d8d8d8"),3);for(let W=q+.1;W<H-.5;W+=.15+s()*.3){let $=.3+s()*.35,X=.5+s()*.5,ve=a(r(["#d9d5cc","#a33b32","#31597d","#d7a63a","#e8e6df","#3d6b56","#c78fa0"]));f.cloth.face([N.at(W,E+1.55,de),N.at(W+$,E+1.55,de),N.at(W+$*.96,E+1.55-X,de+.05),N.at(W+.02,E+1.53-X,de+.02)],N.N,[[0,0],[1,0],[1,1],[0,1]],ve),W+=$}};function O(N,q,H,E,de,W,$,X,ve,ie,I){let T=de-E;if(H==="window"){let V=xs(T-1,1.9)/2,te=(E+de)/2,ue=W+.95,Q=W+2.35;if(I&&s()<.35||V<.35)return _(f.plaster,N,E,de,W,$,0,ve,X);if(b(N,E,de,W,$,te-V,te+V,ue,Q,.2,ve,X),w(N,te-V,te+V,ue,Q,-.17,{cols:V>.7?3:2,rows:s()<.5?2:1,color:q.frame}),S(f.plaster,N,te-V-.08,te+V+.08,ue-.08,ue,0,.09,ie,X),I||S(f.plaster,N,te-V-.22,te+V+.22,Q+.1,Q+.19,0,.58,ie,X),q.grille)for(let le=te-V+.12;le<te+V;le+=.14)S(f.metal,N,le,le+.016,ue,Q,-.05,-.03,a("#ded9cc"),null,"tb");s()<(I?.22:.34)&&P(N,s()<.5?te-.41:xs(de-.9,te+V+.02),W+.18)}else if(H==="balcony"){let V=xs(T-1,2.5)/2,te=(E+de)/2,ue=W+2.3;b(N,E,de,W,$,te-V,te+V,W+.06,ue,.2,ve,X),w(N,te-V,te+V,W+.06,ue,-.17,{cols:3,rows:2,color:q.frame}),S(f.concrete,N,E+.2,de-.2,W-.15,W+.05,0,1.3,ie),F(N,E+.22,de-.22,W+.05,1.27,q.rail,ie,X,ve,!0),s()<.3&&L(N,E+.4,de-.4,W,.95),s()<.35&&P(N,te+V-.1,W+.06+.35*(s()<.5),.1),s()<.45&&Y(N,s()<.5?E+.5:de-.5,W+.05,.95)}else if(H==="loggia"){let V=E+.16,te=de-.16,ue=W+.02,Q=$-.42,le=-1.45,pe=(E+de)/2,ee=xs(1.3,(te-V)/2-.3);b(N,E,de,W,$,V,te,ue,Q,1.45,ve,X);let xe=q.accent??ie;_(f.plaster,N,V,pe-ee,ue,Q,le,xe,X),_(f.plaster,N,pe+ee,te,ue,Q,le,xe,X),Q>W+2.25&&_(f.plaster,N,pe-ee,pe+ee,W+2.25,Q,le,xe,X),w(N,pe-ee,pe+ee,ue,W+2.25,le-.02,{cols:3,rows:1,color:"#3d4447"}),S(f.concrete,N,E,de,W-.16,W+.02,0,.14,a("#cfcabd")),F(N,V,te,W+.02,-.03,q.rail,ie,X,ve,!1),s()<.25&&L(N,V+.3,te-.3,W,-.7),s()<.35&&P(N,V+.1,W+.05,le+.06),s()<.4&&Y(N,te-.5,W+.02,-.5)}else b(N,E,de,W,$,E,de,W+.95,$-.5,.22,ve,X),w(N,E,de,W+.95,$-.5,-.19,{cols:2,rows:1,color:"#4b5356",bar:.06}),S(f.plaster,N,E,de,$-.5,$-.36,0,.42,ie,X)}function Y(N,q,H,E){M(f.concrete,N.at(q,H,E),N.at(q,H+.34,E),.14,a("#a5583a"),7,.19);for(let de=0;de<22;de++){let W=de*2.4,$=.05+s()*.16,X=.4+s()*.5,ve=a(r(["#4c7a2f","#3b6526","#6c9440","#8d3a5a"]));f.cloth.face([N.at(q,H+.34,E),N.at(q+Gn(W)*$+.05,H+X,E+Fn(W)*$),N.at(q+Gn(W)*($+.1),H+X-.05,E+Fn(W)*($+.1)),N.at(q+Gn(W)*$-.04,H+X*.92,E+Fn(W)*$+.05)],[N.N[0]*.6,.8,N.N[2]*.6],[[0,0],[1,0],[1,1],[0,1]],ve)}}function k(N,q,H,E,de){let W=di(1,hr(N.L/4.6)),$=N.L/W,X=3.9;for(let ve=0;ve<W;ve++){let ie=ve*$,I=ie+$,T=ie+.22,V=I-.22,te=s(),ue=q.signs[ve%q.signs.length];if(b(N,ie,I,gs-.1,X,T,V,.3,2.95,.5,E,H,!1),_(f.concrete,N,T,V,0,.3,-.02,a("#9c978b")),v(f.concrete,N,T,V,-.5,-.02,.3,1,a("#a7a195")),te<.3)_(f.shutter,N,T,V,.3,2.95,-.2,a(r(["#a8b0ae","#54789a","#8d9a8a","#b0a48a","#9a4a3a"]))),S(f.metal,N,T,V,2.72,2.95,-.2,-.02,a("#777b7a"));else{let Q=T+(V-T)*.36;if(w(N,T,Q,.3,2.95,-.42,{cols:1,rows:2,color:"#33383a",shop:1}),w(N,Q,V,.3,2.95,-.42,{cols:di(2,hr((V-Q)/1.3)),rows:1,color:"#33383a",shop:1}),S(f.metal,N,Q-.22,Q-.18,1.05,1.5,-.4,-.32,a("#c8c8c4")),te>.72)for(let le=0;le<3;le++)S(f.cloth,N,T+.3+le*.62,T+.78+le*.62,.17,.55+.16*(le%2),.25,.66,a(r(["#b38a55","#4b6f8c","#a8452f","#c9b48a"])))}if(S(f.steel,N,ie+.1,I-.1,3.02,3.84,0,.16,a("#3a3d3e")),C(N,ie+.13,I-.13,3.05,3.81,.166,ue),s()<.45){let Q=a(r(["#9b2f27","#27604f","#2b4f7d","#b98a35","#d8d2c2"])),le=7,pe=1.65,ee=xe=>T-.05+(V-T+.1)*xe/le;for(let xe=0;xe<le;xe++){let oe=(xe+(xe%2,0))%2?Q:a("#e4dfd1"),Pe=[N.N[0]*.38,.92,N.N[2]*.38];f.cloth.face([N.at(ee(xe),2.95,.17),N.at(ee(xe+1),2.95,.17),N.at(ee(xe+1),2.4,pe),N.at(ee(xe),2.4,pe)],Pe,[[0,0],[1,0],[1,1],[0,1]],oe),_(f.cloth,N,ee(xe),ee(xe+1),2.2,2.4,pe,oe)}for(let xe of[T,V])M(f.steel,N.at(xe,2.1,.02),N.at(xe,2.4,pe),.016,a("#8a8c8a"),4)}else if(s()<.5){let Q=N.at(0,0,0),le=ie+.06,pe=x([N.at(le,0,.1)[0],N.at(le,0,.1)[2]],[N.at(le,0,1)[0],N.at(le,0,1)[2]],[N.W[0],N.W[2]]),ee={...pe,N:pe.M},xe=r(q.signs);S(f.metal,pe,.05,.95,4.15,4.95,-.1,0,a("#3a3d3e")),C(pe,.07,.93,4.17,4.93,.006,xe),C(ee,.07,.93,4.17,4.93,-.106,xe)}}return S(f.concrete,N,-.02,N.L+.02,X,X+.15,0,1.15,a("#c3beb1")),X+.15}function ne(N,q,H,E,de){let W=di(2,hr(N.L/4)),$=N.L/W,X=5.1;for(let ie=0;ie<W;ie++){let I=ie*$,T=I+$,V=ie===nl(W/2);if(b(N,I,T,0,X,I+.14,T-.14,.22,3.5,.3,E,H),w(N,I+.14,T-.14,.22,3.5,-.26,{cols:V?2:3,rows:V?1:2,color:"#d4d6d3",shop:1}),!V){let te=r([12,1,5]);C(N,I+.5,T-.5,1.05,1.65,-.205,te)}}S(f.steel,N,.1,N.L-.1,3.62,5,0,.24,a("#a82523"));let ve=N.L/2;return C(N,ve-3.7,ve+3.7,3.66,4.96,.246,12),S(f.concrete,N,0,N.L,3.5,3.62,0,1.9,a("#d2cdc1")),X}function Z(N,q,H,E,de){let W=di(2,hr(N.L/4.4)),$=N.L/W,X=3.7;for(let ve=0;ve<W;ve++){let ie=ve*$,I=ie+$,T=ve===nl(W/2)?2:ve%3;if(T===2)b(N,ie,I,0,X,ie+.5,I-.5,.2,2.9,.6,E,H),w(N,ie+.5,I-.5,.2,2.9,-.55,{cols:3,rows:2,color:"#3d4245",shop:1}),S(f.concrete,N,ie+.1,I-.1,3,3.16,0,1.7,de),S(f.concrete,N,ie+.3,I-.3,0,.2,-.02,.7,a("#aaa497"));else if(T)b(N,ie,I,0,X,ie+.35,I-.35,.1,2.7,.3,E,H),_(f.shutter,N,ie+.35,I-.35,.1,2.7,-.2,a(r(["#9aa4a6","#7c8c86","#a39a86"])));else{b(N,ie,I,0,X,ie+.7,I-.7,1.3,2.5,.2,E,H),w(N,ie+.7,I-.7,1.3,2.5,-.17,{cols:3,rows:1,color:"#d8d4c8"});for(let V=ie+.8;V<I-.7;V+=.15)S(f.metal,N,V,V+.018,1.3,2.5,-.06,-.04,a("#42474a"),null,"tb")}}return X}function ge(N,q){let H=Up[N];n=N%99991+7,H.frame??=r(["#e2ded2","#5b4636","#d3d2cc","#7a5a40"]),H.grille??=H.floors<5&&s()<.5;let E=q.map(([le,pe])=>{for(let ee=0;ee<4;ee++){let xe=e(le,pe),oe=xe.R?.n==="Marine Drive"?3.1:1.55;if(xe.best>=oe)break;let Pe=Ei(le-xe.X,pe-xe.Z)||1;le+=(le-xe.X)/Pe*(oe-xe.best),pe+=(pe-xe.Z)/Pe*(oe-xe.best)}return[le,pe]}),de=0;E.forEach(([le,pe],ee)=>{let[xe,oe]=E[(ee+1)%E.length];de+=le*oe-xe*pe});let W=Math.sign(de),$=a(H.tint),X=a(H.trim),ve=H.ground==="super"?5.1:H.ground==="shops"?4.05:3.7,ie=(H.ground?ve:3.2)+(H.floors-1)*3.1,I=[ie+.9],T={shops:k,super:ne,lobby:Z}[H.ground];E.forEach((le,pe)=>{let ee=E[(pe+1)%E.length],xe=Ei(ee[0]-le[0],ee[1]-le[1]);if(xe<.6)return;let oe=x(le,ee,[(ee[1]-le[1])*W,-(ee[0]-le[0])*W]),Pe=oe.N[0]<-.55?"front":oe.N[0]>.55?"back":"side";if(Pe==="back")_(f.plaster,oe,0,xe,0,ie,0,$,I);else{let ze=0,Ye=Pe==="front";Ye&&T&&(ze=T(oe,H,I,$,X));let Oe=di(1,hr(xe/(Ye?H.bay:H.bay+.7))),it=xe/Oe,et=Ye?H.plan:"window",pt=(ie-ze)/di(1,hr((ie-ze)/3.1));for(let K=ze;K<ie-.5;K+=pt){Ye&&H.plan==="window"&&K>0&&S(f.plaster,oe,0,xe,K-.07,K+.07,0,.07,X,I);for(let Le=0;Le<Oe;Le++)O(oe,H,et,Le*it,Le*it+it,K,K+pt,I,$,X,!Ye)}for(let K of Ye?[.18,xe-.18]:[xe*.5])M(f.metal,oe.at(K,.1,.07),oe.at(K,ie+.1,.07),.05,a(r(["#b9b7ae","#8c8f8c","#cfcabb"])),5)}H.roof!=="hip"&&(S(f.plaster,oe,0,xe,ie,ie+.82,-.16,0,$,I,"tb"),_(f.plaster,{...oe,N:oe.M},0,xe,ie,ie+.82,-.16,$,I),S(f.concrete,oe,-.04,xe+.04,ie+.82,ie+.92,-.2,.06,X))});let V=E.map(([le,pe])=>new qe(le,pe)),te=(le,pe,ee,xe=V)=>{for(let oe of qi.triangulateShape(xe,[]))le.face(oe.map(Pe=>[xe[Pe].x,pe,xe[Pe].y]),d,oe.map(Pe=>[xe[Pe].x,xe[Pe].y]),ee)},ue=E.reduce((le,pe)=>le+pe[0],0)/E.length,Q=E.reduce((le,pe)=>le+pe[1],0)/E.length;if(H.roof==="hip"&&E.length===4){let le=E.map(([Ae,Ne])=>{let Ve=Ei(Ae-ue,Ne-Q);return[Ae+(Ae-ue)/Ve*.9,Ne+(Ne-Q)/Ve*.9]}),pe=(Ae,Ne)=>Ei(Ae[0]-Ne[0],Ae[1]-Ne[1]),ee=pe(le[0],le[1])>pe(le[1],le[2])?le:[le[1],le[2],le[3],le[0]],xe=(Ae,Ne)=>[(Ae[0]+Ne[0])/2,(Ae[1]+Ne[1])/2],oe=xe(ee[1],ee[2]),Pe=xe(ee[3],ee[0]),ze=pe(oe,Pe),Ye=pe(ee[1],ee[2])/2,Oe=[oe[0]+(Pe[0]-oe[0])*Ye/ze,oe[1]+(Pe[1]-oe[1])*Ye/ze],it=[Pe[0]+(oe[0]-Pe[0])*Ye/ze,Pe[1]+(oe[1]-Pe[1])*Ye/ze],et=ie+2.2,pt=a("#a4583f"),K=Ae=>{let Ne=Ae.map(([Ue,He,ut])=>new G(Ue,ut,He)),Ve=new G().crossVectors(Ne[1].clone().sub(Ne[0]),Ne[2].clone().sub(Ne[0])).normalize();Ve.y<0&&Ve.negate();let ct=Ne[1].clone().sub(Ne[0]).normalize(),nn=new G().crossVectors(Ve,ct);f.shutter.face(Ne.map(Ue=>Ue.toArray()),Ve.toArray(),Ne.map(Ue=>[Ue.dot(nn),Ue.dot(ct)*1.6]),pt)},Le=Ae=>[...Ae,ie-.12],ye=Ae=>[...Ae,et];K([Le(ee[0]),Le(ee[1]),ye(Oe),ye(it)]),K([Le(ee[2]),Le(ee[3]),ye(it),ye(Oe)]),K([Le(ee[1]),Le(ee[2]),ye(Oe)]),K([Le(ee[3]),Le(ee[0]),ye(it)]);for(let Ae of qi.triangulateShape(le.map(Ne=>new qe(...Ne)),[]))f.concrete.face(Ae.map(Ne=>[le[Ne][0],ie-.13,le[Ne][1]]),p,Ae.map(Ne=>le[Ne]),X)}else{te(f.concrete,ie+.02,a("#8f8a7f"));let le=x([ue-2,Q],[ue+2,Q],[0,1]);S(f.plaster,le,0,3.2,ie,ie+2.5,-1.4,1.4,$,I),v(f.concrete,le,-.2,3.4,-1.6,1.6,ie+2.62,1,X),S(f.concrete,le,-.2,3.4,ie+2.5,ie+2.62,-1.6,1.6,X);for(let pe=0;pe<(H.floors>4?3:2);pe++){let ee=E[0][0]*.45+ue*.55+pe*1.7,xe=E[0][1]*.45+Q*.55,oe=a(H.floors%2?"#1d2023":"#2c5f95");M(f.metal,[ee,ie+.9,xe],[ee,ie+2.1,xe],.66,oe,12),M(f.metal,[ee,ie+2.1,xe],[ee,ie+2.45,xe],.66,oe,12,.24),M(f.metal,[ee,ie,xe],[ee,ie+.9,xe],.5,a("#77736a"),4)}}}let J=[];function fe(N,q,H,E,de,W,$,X,ve=[]){let ie=[q];for(;ie.at(-1)<H-.01;){let I=ie.at(-1),T=ve.some(V=>_a(I-V)<9);ie.push(xs(H,I+(T?1:4)))}for(let I=1;I<ie.length;I++){let T=ie[I-1],V=ie[I],te=(T+V)/2,ue=X?ve.some(le=>_a(te-le)<Ai+ts)?1:2:0,Q=(le,pe)=>{let[ee,xe]=N.at(le,pe);return[ee,$,xe]};f.road.face([Q(T,E),Q(V,E),Q(V,de),Q(T,de)],d,[[E,T],[E,V],[de,V],[de,T]],null,[W,ue])}}function we(N,q,H){let E=N.map((X,ve)=>{let ie=N[di(0,ve-1)],I=N[xs(N.length-1,ve+1)],T=Ei(I[0]-ie[0],I[1]-ie[1])||1;return[-(I[1]-ie[1])/T,(I[0]-ie[0])/T]}),de=[],W=0,$=(X,ve,ie)=>[N[X][0]+E[X][0]*ve,ie,N[X][1]+E[X][1]*ve];for(let X=0;X<N.length;X++){let ve=N[X][2]??q;if(de.push([$(X,ve,0)[0],$(X,ve,0)[2]]),!X)continue;let ie=Ei(N[X][0]-N[X-1][0],N[X][1]-N[X-1][1]),I=W+ie,T=X-1,V=[-(E[X][0]+E[T][0])/2,0,-(E[X][1]+E[T][1])/2],te=N[T][2]??q,ue=a(H(N[T])?X%2?"#d9d6cb":"#2b2b2b":"#b3ada0"),Q=gs+.008;f.concrete.face([$(T,0,-.05),$(X,0,-.05),$(X,0,Q-.03),$(T,0,Q-.03)],V,[[W,0],[I,0],[I,.2],[W,.2]],ue),f.concrete.face([$(T,0,Q-.03),$(X,0,Q-.03),$(X,.035,Q),$(T,.035,Q)],[V[0]*.7,.7,V[2]*.7],[[W,.2],[I,.2],[I,.25],[W,.25]],ue),f.concrete.face([$(T,.035,Q),$(X,.035,Q),$(X,.16,Q),$(T,.16,Q)],d,[[W,.25],[I,.25],[I,.38],[W,.38]],ue),f.concrete.face([$(T,-.38,.024),$(X,-.38,.024),$(X,0,.03),$(T,0,.03)],d,[[W,1],[I,1],[I,1.38],[W,1.38]],a("#7d796f")),f.paver.face([$(T,.16,gs),$(X,.16,gs),$(X,ve,gs),$(T,te,gs)],d,[[W,.16],[I,.16],[I,ve],[W,te]]),W=I}return de}let Be=(N,q,H)=>{let[E,de]=un.at(q+H*(Ai+ts),tn),[W,$]=un.at(q+H*(Ai+ts+2),tn),[X,ve]=N.at(tn+ts,-H*Ai),[ie,I]=N.at(tn+ts+2,-H*Ai),T=W-E,V=$-de,te=ie-X,ue=I-ve,Q=((X-E)*ue-(ve-de)*te)/(T*ue-V*te),le=E+T*Q,pe=de+V*Q,ee=[];for(let xe=0;xe<=8;xe++){let oe=xe/8,Pe=(1-oe)**2,ze=2*oe*(1-oe),Ye=oe*oe;ee.push([E*Pe+le*ze+X*Ye,de*Pe+pe*ze+ve*Ye,2.7-1.35*oe])}return ee};function ce(N,q,H,E){for(let de=1;de<N.length;de++){let W=N[de-1],$=N[de],X=x(W,$,[-1,0]),ve=[q+gs],ie=a(H);if(E===de){Me(X,q);continue}_(f.plaster,X,0,X.L,0,q,0,ie,ve),_(f.plaster,{...X,N:X.M},0,X.L,0,q,-.15,ie,ve),S(f.concrete,X,-.03,X.L+.03,q,q+.08,-.19,.04,a("#c9c3b5"));for(let I=0;I<=X.L+.01;I+=di(1.6,X.L/di(1,hr(X.L/3.2))))S(f.plaster,X,di(-.02,I-.15),xs(X.L+.02,I+.15),0,q+.16,-.19,.05,ie,ve)}}function Me(N,q){for(let[H,E]of[[.05,N.L/2-.02],[N.L/2+.02,N.L-.05]]){let de=a("#2e3a3c");for(let W of[.28,1,q-.05])S(f.metal,N,H,E,W,W+.05,-.1,-.05,de);for(let W=H;W<E;W+=.13)S(f.metal,N,W,W+.022,.25,q+.08,-.09,-.06,de,null,"tb")}}let Te=(N,q,H,E,de="#17181a")=>{let W=N;for(let $=1;$<=9;$++){let X=$/9,ve=[N[0]+(q[0]-N[0])*X,N[1]+(q[1]-N[1])*X-H*4*X*(1-X),N[2]+(q[2]-N[2])*X];M(f.metal,W,ve,E,a(de),3),W=ve}};function Ee({from:N,to:q,a:H,b:E},de){n=hr(H*7)+3,fe(un,H,E,-tn-.35,tn+ts+.3,tn,.02,!0,[Fp,il,sl]);let W=[],$=(ee,xe)=>{let[oe,Pe]=un.at(ee,xe);W.push([oe,Pe,2.7])};if(N){for(let ee=N.end;ee>tn+ts+.6;ee-=1.5)W.push([...N.at(ee,-Ai),1.35]);W.push(...Be(N,H,1).reverse())}else $(H,tn);let X=N?H+Ai+ts:H,ve=q?E-Ai-ts:E,ie=Math.ceil((ve-X)/1);for(let ee=1;ee<ie;ee++)$(X+(ve-X)*ee/ie,tn);if(q){W.push(...Be(q,E,-1));for(let ee=tn+ts+.9;ee<q.end;ee+=1.5)W.push([...q.at(ee,Ai),1.35])}else $(E,tn);let T=we(W,2.7,ee=>[H,E].some((xe,oe)=>(oe?q:N)&&Ei(ee[0]-un.at(xe,tn)[0],ee[1]-un.at(xe,tn)[1])<15)),V=[q?null:un.at(E,48),N?null:un.at(H,48)].filter(Boolean),te=[...T,...V].map(ee=>new qe(...ee));for(let ee of qi.triangulateShape(te,[]))f.concrete.face(ee.map(xe=>[te[xe].x,gs-.006,te[xe].y]),d,ee.map(xe=>[te[xe].x,te[xe].y]),a("#a49c8c"));let ue=[],Q=Math.ceil(E-H);for(let ee=0;ee<=Q;ee++)ue.push(un.at(E-(E-H)*ee/Q,-tn));let le=we(ue,1.75,()=>!1);for(let ee=1;ee<le.length;ee++){let xe=le[ee-1],oe=le[ee],Pe=Oe=>{let it=E-(E-H)*Oe/Q,[et,pt]=un.at(it,-tn-3.2);return[et,-.1,pt]},ze=gs+.01;f.concrete.face([[xe[0],ze,xe[1]],[oe[0],ze,oe[1]],...[ee,ee-1].map(Oe=>{let[it,et]=un.at(E-(E-H)*Oe/Q,-tn-1.9);return[it,ze,et]})],d,[[0,ee],[0,ee+1],[.15,ee+1],[.15,ee]],a("#a8a295"));let Ye=Oe=>{let[it,et]=un.at(E-(E-H)*Oe/Q,-tn-1.9);return[it,gs+.01,et]};f.earth.face([Ye(ee-1),Ye(ee),Pe(ee),Pe(ee-1)],[-.2,.98,0],[[0,0],[0,0],[0,0],[0,0]])}N&&fe(N,tn-1,N.end,-Ai-.1,Ai+.1,Ai,.016,!1);for(let ee=H+5;ee<E-4;ee+=12+s()*6){let[xe,oe]=un.at(ee,-tn-2.55);de.palm(xe,oe)}let pe=null;for(let ee=H+(N?13:4);ee<E-(q?10:0);ee+=33+s()*4){let[xe,oe]=un.at(ee,tn+.62),[Pe,ze]=un.at(ee,tn-2.1),[Ye,Oe]=un.at(ee+1,tn+.62),it=a("#a7a298"),et=Ei(Ye-xe,Oe-oe),pt=(Ye-xe)/et,K=(Oe-oe)/et,Le=-K,ye=pt;M(f.concrete,[xe,0,oe],[xe,9.2,oe],.17,it,8,.1);let Ae=[[8.75,.9],[8.1,.75]];for(let[Ue,He]of Ae)M(f.steel,[xe-Le*He,Ue,oe-ye*He],[xe+Le*He,Ue,oe+ye*He],.045,a("#5d5a54"),4);M(f.steel,[xe,7.5,oe],[xe+(Pe-xe)*.55,8.25,oe+(ze-oe)*.55],.035,a("#8b8f90"),5),M(f.metal,[xe+(Pe-xe)*.55,8.25,oe+(ze-oe)*.55],[Pe,8.3,ze],.035,a("#8b8f90"),5);let Ne=x([Pe-pt*.14,ze-K*.14],[Pe+pt*.14,ze+K*.14],[-Le,-ye]);S(f.metal,Ne,0,.28,8.22,8.34,-.35,.4,a("#b9bcbb")),v(f.metal,Ne,.03,.25,-.3,.35,8.215,-1,a("#f4f1e2"));let Ve=[];for(let[Ue,He]of Ae)for(let ut of Ue>8.5?[-1,0,1]:[-1,1]){let lt=[xe+Le*He*ut*.95,Ue+.14,oe+ye*He*ut*.95];M(f.metal,[lt[0],Ue+.02,lt[2]],lt,.03,a("#6b3a2a"),5),Ve.push(lt)}Ve.push([xe+Le*.12,6.9,oe+ye*.12],[xe+Le*.12,6.6,oe+ye*.12]),M(f.metal,[xe,6.4,oe],[xe,7.1,oe],.14,a("#34383a"),6),pe&&Ve.forEach((Ue,He)=>Te(pe[He],Ue,He<5?.45+.05*He:.8+.12*He,He<5?.013:.026)),pe=Ve;let ct=un.at(ee+3,tn+4.2);if(e(...ct).best>2.5&&Te([xe,6.7,oe],[ct[0],5.6,ct[1]],.3,.012),s()<.4){let Ue=x([xe-pt*.3,oe-K*.3],[xe+pt*.3,oe+K*.3],[-Le,-ye]);S(f.metal,Ue,.05,.55,1.7,2.3,.14,.32,a("#8c9391"))}}for(let ee=H+10;ee<E;ee+=24){let[xe,oe]=un.at(ee,-tn+.2),[Pe,ze]=un.at(ee+.6,-tn+.2),Ye=x([xe,oe],[Pe,ze],[1,0]);v(f.metal,Ye,0,.6,-.14,.16,.036,1,a("#26282a"));for(let Oe=0;Oe<5;Oe++)v(f.metal,Ye,.05+Oe*.11,.1+Oe*.11,-.12,.14,.04,1,a("#5d5f5e"))}}let ke=(N,q,H,E=1)=>N.tree(q,H,E*(.85+s()*.35));function je(N,q){let H=(E,de)=>{let W=un.locate(un.P.reduce(($,X)=>_a(X[1]-E)<_a($[1]-E)?X:$)[0],E).s;return un.at(W,de)};if(N==="0:2"){ce([H(449,11.6),H(444.5,11.6),H(440.5,11.6),H(429,11.6)],1.75,"#dcd3bd",2);for(let[E,de,W]of[[447,15,1],[434,16,1.25],[430.5,19.5,1],[448,22,1.1],[439,27,.9]])ke(q,...H(E,de),W);for(let E of[445,441.6,437.5,433])q.bush(...H(E,12.9));J.push({z:442,x:H(442.4,20)[0],Z:442.4,a:1.35},{z:438,x:H(438.6,19)[0],Z:438.6,a:1.4}),ce([H(369,10.8),H(365.6,10.8)],2,"#cbbfa6"),ke(q,...H(367.5,16),1),ce([H(343,10.6),H(340.4,10.6),H(337.6,10.6)],1.9,"#d6cdb9",2),ke(q,...H(339,17),1.15),ke(q,...H(341,26),1),ce([H(322,11),H(318.5,11),H(315.5,11)],1.8,"#c9c6b9",1),ke(q,...H(317.5,18),1.2),ke(q,...H(320,27),1)}else{ce([H(488,12),H(483,12),H(479,12),H(473.5,12)],1.9,"#d3c6a8",2);for(let[E,de,W]of[[485.5,15.5,1.2],[476.5,17,1.1],[481,24,1.3],[474,27,1]])ke(q,...H(E,de),W);for(let E of[486.5,476,474.4])q.bush(...H(E,13.3));J.push({z:481,x:H(480.6,18)[0],Z:480.6,a:1.35}),ke(q,...H(523,14),1)}}let We=(N,q)=>N>20&&N<170&&q>240&&q<605;return i.crossings.value=[il-8,il+8,sl-8,sl+8],{signal:N=>N?[Ai+ts+2,tn+.85]:[tn+ts+1.5,Ai+.75],spots:J,ownsRoad:N=>y1.has(v1(N.x,N.z,N.u,N.v)),ownsHouse:N=>!!Up[N.id],covers(N,q){if(!We(N,q))return!1;let H=un.locate(N,q);return H.o>-tn-4&&H.o<46},height(N,q){return this.covers(N,q)&&e(N,q).best>.05&&un.locate(N,q).o>-tn-1.9?gs:0},build(N,q,H){let E=N.items.filter(W=>W.k==="b"&&Up[W.id]),de=hS.filter(W=>W.cell===N.key);if(!(!E.length&&!de.length)){m();for(let W of E)ge(W.id,W.p);for(let W of de)Ee(W,H);if(de.length){for(let $=J.length;$--;)J[$].cell===N.key&&J.splice($,1);let W=J.length;je(N.key,H);for(let $=W;$<J.length;$++)J[$].cell=N.key}g(q)}}}}function zu(i,e,t=0,n=i.length-1,s=fS){for(;n>t;){if(n-t>600){let c=n-t+1,l=e-t+1,h=Math.log(c),u=.5*Math.exp(2*h/3),f=.5*Math.sqrt(h*u*(c-u)/c)*(l-c/2<0?-1:1),m=Math.max(t,Math.floor(e-l*u/c+f)),g=Math.min(n,Math.floor(e+(c-l)*u/c+f));zu(i,e,m,g,s)}let r=i[e],o=t,a=n;for(rl(i,t,e),s(i[n],r)>0&&rl(i,t,n);o<a;){for(rl(i,o,a),o++,a--;s(i[o],r)<0;)o++;for(;s(i[a],r)>0;)a--}s(i[t],r)===0?rl(i,t,a):(a++,rl(i,a,n)),a<=e&&(t=a+1),e<=a&&(n=a-1)}}function rl(i,e,t){let n=i[e];i[e]=i[t],i[t]=n}function fS(i,e){return i<e?-1:i>e?1:0}var cl=class{constructor(e=9){this._maxEntries=Math.max(4,e),this._minEntries=Math.max(2,Math.ceil(this._maxEntries*.4)),this.clear()}all(){return this._all(this.data,[])}search(e){let t=this.data,n=[];if(!Gu(e,t))return n;let s=this.toBBox,r=[];for(;t;){for(let o=0;o<t.children.length;o++){let a=t.children[o],c=t.leaf?s(a):a;Gu(e,c)&&(t.leaf?n.push(a):kp(e,c)?this._all(a,n):r.push(a))}t=r.pop()}return n}collides(e){let t=this.data;if(!Gu(e,t))return!1;let n=[];for(;t;){for(let s=0;s<t.children.length;s++){let r=t.children[s],o=t.leaf?this.toBBox(r):r;if(Gu(e,o)){if(t.leaf||kp(e,o))return!0;n.push(r)}}t=n.pop()}return!1}load(e){if(!(e&&e.length))return this;if(e.length<this._minEntries){for(let n=0;n<e.length;n++)this.insert(e[n]);return this}let t=this._build(e.slice(),0,e.length-1,0);if(!this.data.children.length)this.data=t;else if(this.data.height===t.height)this._splitRoot(this.data,t);else{if(this.data.height<t.height){let n=this.data;this.data=t,t=n}this._insert(t,this.data.height-t.height-1,!0)}return this}insert(e){return e&&this._insert(e,this.data.height-1),this}clear(){return this.data=ba([]),this}remove(e,t){if(!e)return this;let n=this.data,s=this.toBBox(e),r=[],o=[],a,c,l;for(;n||r.length;){if(n||(n=r.pop(),c=r[r.length-1],a=o.pop(),l=!0),n.leaf){let h=dS(e,n.children,t);if(h!==-1)return n.children.splice(h,1),r.push(n),this._condense(r),this}!l&&!n.leaf&&kp(n,s)?(r.push(n),o.push(a),a=0,c=n,n=n.children[0]):c?(a++,n=c.children[a],l=!1):n=null}return this}toBBox(e){return e}compareMinX(e,t){return e.minX-t.minX}compareMinY(e,t){return e.minY-t.minY}toJSON(){return this.data}fromJSON(e){return this.data=e,this}_all(e,t){let n=[];for(;e;)e.leaf?t.push(...e.children):n.push(...e.children),e=n.pop();return t}_build(e,t,n,s){let r=n-t+1,o=this._maxEntries,a;if(r<=o)return a=ba(e.slice(t,n+1)),ya(a,this.toBBox),a;s||(s=Math.ceil(Math.log(r)/Math.log(o)),o=Math.ceil(r/Math.pow(o,s-1))),a=ba([]),a.leaf=!1,a.height=s;let c=Math.ceil(r/o),l=c*Math.ceil(Math.sqrt(o));S1(e,t,n,l,this.compareMinX);for(let h=t;h<=n;h+=l){let u=Math.min(h+l-1,n);S1(e,h,u,c,this.compareMinY);for(let f=h;f<=u;f+=c){let m=Math.min(f+c-1,u);a.children.push(this._build(e,f,m,s-1))}}return ya(a,this.toBBox),a}_chooseSubtree(e,t,n,s){for(;s.push(t),!(t.leaf||s.length-1===n);){let r=1/0,o=1/0,a;for(let c=0;c<t.children.length;c++){let l=t.children[c],h=Op(l),u=gS(e,l)-h;u<o?(o=u,r=h<r?h:r,a=l):u===o&&h<r&&(r=h,a=l)}t=a||t.children[0]}return t}_insert(e,t,n){let s=n?e:this.toBBox(e),r=[],o=this._chooseSubtree(s,this.data,t,r);for(o.children.push(e),al(o,s);t>=0&&r[t].children.length>this._maxEntries;)this._split(r,t),t--;this._adjustParentBBoxes(s,r,t)}_split(e,t){let n=e[t],s=n.children.length,r=this._minEntries;this._chooseSplitAxis(n,r,s);let o=this._chooseSplitIndex(n,r,s),a=ba(n.children.splice(o,n.children.length-o));a.height=n.height,a.leaf=n.leaf,ya(n,this.toBBox),ya(a,this.toBBox),t?e[t-1].children.push(a):this._splitRoot(n,a)}_splitRoot(e,t){this.data=ba([e,t]),this.data.height=e.height+1,this.data.leaf=!1,ya(this.data,this.toBBox)}_chooseSplitIndex(e,t,n){let s,r=1/0,o=1/0;for(let a=t;a<=n-t;a++){let c=ol(e,0,a,this.toBBox),l=ol(e,a,n,this.toBBox),h=xS(c,l),u=Op(c)+Op(l);h<r?(r=h,s=a,o=u<o?u:o):h===r&&u<o&&(o=u,s=a)}return s||n-t}_chooseSplitAxis(e,t,n){let s=e.leaf?this.compareMinX:pS,r=e.leaf?this.compareMinY:mS,o=this._allDistMargin(e,t,n,s),a=this._allDistMargin(e,t,n,r);o<a&&e.children.sort(s)}_allDistMargin(e,t,n,s){e.children.sort(s);let r=this.toBBox,o=ol(e,0,t,r),a=ol(e,n-t,n,r),c=Vu(o)+Vu(a);for(let l=t;l<n-t;l++){let h=e.children[l];al(o,e.leaf?r(h):h),c+=Vu(o)}for(let l=n-t-1;l>=t;l--){let h=e.children[l];al(a,e.leaf?r(h):h),c+=Vu(a)}return c}_adjustParentBBoxes(e,t,n){for(let s=n;s>=0;s--)al(t[s],e)}_condense(e){for(let t=e.length-1,n;t>=0;t--)e[t].children.length===0?t>0?(n=e[t-1].children,n.splice(n.indexOf(e[t]),1)):this.clear():ya(e[t],this.toBBox)}};function dS(i,e,t){if(!t)return e.indexOf(i);for(let n=0;n<e.length;n++)if(t(i,e[n]))return n;return-1}function ya(i,e){ol(i,0,i.children.length,e,i)}function ol(i,e,t,n,s){s||(s=ba(null)),s.minX=1/0,s.minY=1/0,s.maxX=-1/0,s.maxY=-1/0;for(let r=e;r<t;r++){let o=i.children[r];al(s,i.leaf?n(o):o)}return s}function al(i,e){return i.minX=Math.min(i.minX,e.minX),i.minY=Math.min(i.minY,e.minY),i.maxX=Math.max(i.maxX,e.maxX),i.maxY=Math.max(i.maxY,e.maxY),i}function pS(i,e){return i.minX-e.minX}function mS(i,e){return i.minY-e.minY}function Op(i){return(i.maxX-i.minX)*(i.maxY-i.minY)}function Vu(i){return i.maxX-i.minX+(i.maxY-i.minY)}function gS(i,e){return(Math.max(e.maxX,i.maxX)-Math.min(e.minX,i.minX))*(Math.max(e.maxY,i.maxY)-Math.min(e.minY,i.minY))}function xS(i,e){let t=Math.max(i.minX,e.minX),n=Math.max(i.minY,e.minY),s=Math.min(i.maxX,e.maxX),r=Math.min(i.maxY,e.maxY);return Math.max(0,s-t)*Math.max(0,r-n)}function kp(i,e){return i.minX<=e.minX&&i.minY<=e.minY&&e.maxX<=i.maxX&&e.maxY<=i.maxY}function Gu(i,e){return e.minX<=i.maxX&&e.minY<=i.maxY&&e.maxX>=i.minX&&e.maxY>=i.minY}function ba(i){return{children:i,height:1,leaf:!0,minX:1/0,minY:1/0,maxX:-1/0,maxY:-1/0}}function S1(i,e,t,n,s){let r=[e,t];for(;r.length;){if(t=r.pop(),e=r.pop(),t-e<=n)continue;let o=e+Math.ceil((t-e)/n/2)*n;zu(i,o,e,t,s),r.push(e,o,o,t)}}var Hu=new URLSearchParams(location.search).get("look")!=="old",at=i=>document.querySelector(i),{sin:nt,cos:rt,abs:Ot,min:jn,max:ns,floor:w1,PI:_n,hypot:cn,atan2:_S}=Math,ll=Uc.clamp,zp=899,pi=()=>(zp=zp*16807%2147483647)/2147483647,_s=i=>i[Math.floor(pi()*i.length)],Wu=[["kia","Kia Sorento","SUV","Obsidian black","#14181b",32,5.8,.218],["alto","Suzuki Alto","Hatchback","Cherry red","#ee2725",25,4.7,.279],["bike","Street Bike","Motorcycle","Cobalt blue","#1b88e1",36,7,.32],["tuk","Tuk Tuk","Three-wheeler","Classic red","#ee422d",18,4.6,.29]],vn=+sessionStorage.car||0,hl,T1=[];function Vp(i){vn=i;let[e,t,n,s,r]=Wu[i];at("#model").textContent=t,at("#vehicle").src=e+"Front.webp",at("#type span").textContent=n+"  \xB7  "+s,at("#type i").style.background=r,T1.forEach((o,a)=>o.setAttribute("aria-pressed",i===a))}Wu.forEach(([i,e],t)=>{let n=document.createElement("button");n.innerHTML='<img src="'+i+'Front.webp" alt="">'+e,n.onclick=()=>Vp(t),T1.push(n),at("#go").before(n)});Vp(vn);var vS=fetch("atlas.json").then(i=>i.json()).then(i=>{hl=i,i.starts.forEach(([e],t)=>at("#area").add(new Option(e,t))),at("#area").value=sessionStorage.place||0});at("#return").onclick=()=>location.reload();at("#go").onclick=async()=>{at("#load").hidden=!1;try{await vS,sessionStorage.car=vn,sessionStorage.place=at("#area").value,at("#garage").hidden=!0,await yS()}catch(i){at("#load span").textContent=i.message,console.error(i)}};window.onkeydown=i=>{i.target.tagName!="SELECT"&&((i.key=="ArrowRight"||i.key=="ArrowLeft")&&Vp((vn+(i.key=="ArrowLeft"?3:1))%4),i.key=="Enter"&&i.target===document.body&&at("#go").click())};async function yS(){let i=at("#view").getContext("webgl2",{antialias:!Hu,...Hu&&{alpha:!1,depth:!1},powerPreference:"high-performance"}),e=!!i,t=e?new du({context:i,canvas:at("#view"),antialias:!Hu,powerPreference:"high-performance"}):{shadowMap:{},setPixelRatio(){},setSize(A,U){at("#view").width=A*a,at("#view").height=U*a,at("#view").style.width=A+"px",at("#view").style.height=U+"px"},render:D1},n=new kr,s=e&&Hu&&!!i.getExtension("EXT_color_buffer_float"),r=new Ln(59,1,s?.25:.14,3500),o=e?jn(devicePixelRatio,1.35):.75,a=o;function c(){r.aspect=innerWidth/innerHeight,r.updateProjectionMatrix(),t.setPixelRatio(a),t.setSize(innerWidth,innerHeight)}onresize=c,c();let[l,h,,,,u,f,m]=Wu[vn],g=hl.starts[+at("#area").value],x,d,p,_,y,v,S=0,M={},R=!1,C=0,w,b=!0,P=cf(),F=of(),L=af(F,S,vn),O,Y,k,ne,Z=!1,ge=0,J=h0(B1);function fe(){return!Z||R||document.hidden?0:J.advance(performance.now())}function we(){P=cf();let[,A,U,z]=g;p=v=z,x=A-2.35*rt(z),d=U+2.35*nt(z),_=y=0,F=of(),O=x,Y=d,k=ne=z,J.reset(performance.now())}we();let Be=new Worker("stream.js"),ce=new Map,Me=[],Te=[],Ee=[],ke=[],je=[],We=!1,N,q,H=!0,E={},de,W,$=new Promise((A,U)=>{de=A,W=U});function X(){if(We||je.length)return;let A=Math.floor(x/160),U=Math.floor(d/160);A===N&&U===q||(We=!0,Be.postMessage({cx:A,cz:U,keep:[...ce.keys()],keys:H?hl.keys:null}),H=!1)}Be.onerror=()=>W(Error("Map worker could not start")),Be.onmessage=({data:A})=>{if(We=!1,A.error){ce.size?(at("#status").hidden=!1,at("#status").textContent="Retrying road download\u2026",We=!0,setTimeout(()=>We=!1,1800)):W(Error(A.error));return}at("#status").hidden=!0,N=A.cx,q=A.cz,E=A;for(let[z,j]of ce)(Ot(j.i-N)>2||Ot(j.j-q)>2)&&(n.remove(j.root),j.root.traverse(B=>{B.isInstancedMesh&&B.dispose(),B.custom&&B.geometry.dispose()}),ce.delete(z));for(let z of A.cells)z.root=new En,ce.set(z.key,z);let U=[...ce.values()].flatMap(z=>z.items);Me=U.filter(z=>z.k=="r"),Te=U.filter(z=>z.k=="t"),ke=U.filter(z=>z.k=="g"||z.k=="w"),ie.clear().load(Me.map(z=>({minX:jn(z.x,z.u)-10,maxX:ns(z.x,z.u)+10,minY:jn(z.z,z.v)-10,maxY:ns(z.z,z.v)+10,t:z}))),je=A.cells.sort((z,j)=>cn(z.i-N,z.j-q)-cn(j.i-N,j.j-q)),de()},X();function ve(A){let U=Math.floor(A/20),z=hl.shore[U]??-6800,j=hl.shore[U+1]??z;return z+(j-z)*(A/20-U)}let ie=new cl;function I(A,U){let z=1e6,j,B,se;for(let{t:he}of ie.search({minX:A-4,minY:U-4,maxX:A+4,maxY:U+4})){let Se=ll(((A-he.x)*(he.u-he.x)+(U-he.z)*(he.v-he.z))/he.d**2,0,1),Re=he.x+Se*(he.u-he.x),Ce=he.z+Se*(he.v-he.z),Ie=cn(A-Re,U-Ce)-he.w/2;Ie<z&&(z=Ie,j=he,B=Re,se=Ce)}return{best:z,R:j,X:B,Z:se}}let T=new Image;T.src=l+"Rear.webp";let[V,te]=await Promise.all([e?new mu().loadAsync(l+".glb"):Promise.resolve({scene:new En}),s?null:new ds().loadAsync("sky.jpg"),$,T.decode(),Promise.allSettled([document.fonts.load("32px LocalSI"),document.fonts.load("32px LocalTA")])]),ue=new qr(16773077,2.68);n.add(ue,ue.target),s||(te.colorSpace=ln,te.mapping=Ko,n.environment=te,n.environmentIntensity=.58,n.background=te,n.backgroundRotation.y=2.65,n.fog=new $a(12772854,.00415),n.add(new yc(12836351,16764560,1.47))),t.shadowMap.enabled=!0,t.shadowMap.type=Zo,ue.castShadow=!0,ue.shadow.mapSize.set(1024,1024),Object.assign(ue.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:170}),ue.shadow.normalBias=.035,ue.shadow.bias=-25e-5;let Q=s&&b1(),[le,pe]=s?await Promise.all([r1({r:t,s:n,cam:r,sun:ue}),x1(t)]):[];s&&(at("#shade").style.background="linear-gradient(#0a162433,transparent 18%)");let ee=A=>s?new Mn({roughness:.85,...A}):new gc(A),xe=A=>s?new Mn({map:A,roughness:.5}):new qn({map:A}),oe=s?M1({surf:pe,near:I}):null;function Pe(A,U,z){let j=document.createElement("canvas");j.width=A,j.height=U,z(j.getContext("2d"));let B=new $s(j);return B.colorSpace=ln,B.wrapS=B.wrapT=gi,B.anisotropy=4,B}let ze=await Promise.all(["asphalt_02","concrete_wall_004","grass_path_2","plaster","veranda","tower","glass","weathered","glazing","kiosk","arcade","ballast"].map(async A=>{let U=new Image;U.src=A+".webp";try{return await U.decode(),U}catch{return null}})),Ye=Pe(512,512,A=>{A.fillStyle="#515660",A.fillRect(0,0,512,512),ze[0]&&(A.globalAlpha=.78,A.drawImage(ze[0],0,0),A.globalAlpha=1);for(let U of[.12,.36,.64,.88]){let z=A.createLinearGradient(U*512-24,0,U*512+24,0);z.addColorStop(0,"#15191e00"),z.addColorStop(.5,"#15191e32"),z.addColorStop(1,"#15191e00"),A.fillStyle=z,A.fillRect(U*512-24,0,48,512)}}),Oe=Pe(512,512,A=>{A.fillStyle="#96a969",A.fillRect(0,0,512,512),ze[2]&&(A.globalAlpha=.76,A.drawImage(ze[2],0,0))});Oe.repeat.set(110,110);let it=Pe(512,512,A=>{A.fillStyle="#faf6ec",A.fillRect(0,0,512,512),ze[1]&&(A.globalAlpha=.52,A.drawImage(ze[1],0,0),A.globalAlpha=1);for(let U=0;U<512;U+=256)for(let z=0;z<512;z+=256){A.save(),A.translate(z,U);let j=A.createLinearGradient(0,40,0,204);j.addColorStop(0,"#182a3c"),j.addColorStop(.3,"#7698b1"),j.addColorStop(.75,"#bad8df"),j.addColorStop(.77,"#577180"),j.addColorStop(1,"#273743"),A.fillStyle="#233342",A.fillRect(24,43,208,153),A.fillStyle=j,A.fillRect(29,48,198,142),A.fillStyle="#e4dac988",A.fillRect(z===0?30:175,50,51,138),A.fillStyle="#273342";for(let B of[90,162])A.fillRect(B,48,5,145);A.fillStyle="#18202955",A.fillRect(14,202,225,18),A.fillStyle="white",A.fillRect(10,195,228,9),A.fillStyle="#252d3533",A.fillRect(0,0,256,15),A.restore()}}),et=Pe(1024,1024,A=>{let U=(j,B,se,he,Se)=>{A.fillStyle=Se,A.fillRect(j,B,se,he)},z=(j,B,...se)=>{let he=A.createLinearGradient(0,j,0,j+B);return se.forEach((Se,Re)=>he.addColorStop(Re/(se.length-1),Se)),he};U(0,0,1024,1024,"#fffaf2"),ze[3]&&(A.globalAlpha=.72,A.drawImage(ze[3],0,0,1024,1024),A.globalAlpha=1);for(let j=0;j<4;j++)for(let B=0;B<4;B++){A.save(),A.translate(B*256,j*256);let se=j===2,he=j===3,Se=j===1,Re=se?0:he?9:Se?20:38,Ce=se?8:he?52:37,Ie=he?256:se?217:Se?235:177;U(Re-4,Ce-5,264-Re*2,Ie-Ce+11,"#38454a");let Fe=z(Ce,Ie-Ce,"#203743","#577a8b","#a4c9d4","#718f98","#2c4147","#1b282b");for(let me=0;me<3;me++){let Xe=(256-2*Re)/3,ft=Re+me*Xe;if(U(ft,Ce,Xe-3,Ie-Ce,Fe),U(ft,Ce,Xe-3,Ie-Ce,"rgba(8,26,36,"+(he?.56:(B*7+me*3+j)%5*.09)+")"),!se&&!he&&(me+B)%3===0)for(let _t=0;_t<32;_t+=4)U(ft+_t,Ce,4,Ie-Ce,_t%8?"#efdfc99c":"#c7baa9a1");U(ft,Ce,1.5,Ie-Ce,"#fff9")}if(U(0,0,256,68,z(0,68,"#10192393","#10192300")),Se){U(0,156,256,77,"#32596380");for(let me=0;me<256;me+=32)U(me,155,3,80,"#32444a");U(0,152,256,6,"#283a42"),U(0,152,256,2,"#fff"),U(0,231,256,25,"#e9e5da")}else if(he){U(0,0,256,50,["#184b53","#184b53","#953f2f","#953f2f"][B]),U(0,50,256,30,z(50,30,"#10151ee6","#10151e00")),U(0,245,256,11,"#777a77"),U(87,141,4,28,"#eee");for(let me=22;me<240;me+=83)U(me,90,32,3,"#ffe7ad")}else if(se)U(0,220,256,36,"#415f6a");else if(U(26,186,205,24,z(186,24,"#1b223c70","#1110")),U(26,178,205,9,"#fffcf3"),B===2){U(141,197,88,52,"#5556"),U(137,193,88,50,"#eeeae0");for(let me=199;me<239;me+=4)U(144,me,74,2,"#757e80")}U(0,0,256,3,"#fff9"),A.restore()}});for(let A=0;A<3;A++)if(ze[4+A]){let U=et.image.getContext("2d");U.drawImage(ze[4+A],0,A*256,1024,256),U.fillStyle="#1c324346",U.fillRect(0,A*256,1024,12)}let pt=new Ms,K=(A=null)=>ee({map:A}),Le=K(),ye=K(Ye),Ae=K(it),Ne=new qn({side:Cn}),Ve=new Map,ct=new on,nn=Pe(1024,2048,A=>{A.drawImage(et.image,0,0);for(let[U,z]of[ze[7],ze[8],ze[9],ze[10]].entries()){let j=1024+U*256;if(!z){A.drawImage(et.image,0,U*256,1024,256,0,j,1024,256);continue}for(let se=0;se<2;se++)A.drawImage(z,se*512,j,512,256);let B=A.createLinearGradient(0,j,0,j+256);B.addColorStop(0,"#0e192986"),B.addColorStop(.22,"#10254200"),B.addColorStop(.87,"#07121e00"),B.addColorStop(1,"#1722355c"),A.fillStyle=B,A.fillRect(0,j,1024,256)}}),Ue=Pe(256,256,A=>{A.fillStyle="#a0937b",A.fillRect(0,0,256,256),ze[11]&&A.drawImage(ze[11],0,0)}),He=s?pe.gravel:ee({map:Ue}),ut=new us().rotateX(-_n/2),lt=ut.clone(),$t=ut.clone(),Xt=pt.clone();lt.attributes.uv.setY(0,6),lt.attributes.uv.setY(1,6);let mt=new lc(1,0),Et=new dc(1),Jt=s?pe.rock:ee({flatShading:!0});function ii(A){if(A.j<-12||A.j>33)return;let U=(Math.abs(A.j)*733+21)%2147483647,z=()=>(U=U*16807%2147483647)/2147483647;for(let j=0;j<100;j++){let B=A.j*160+j*1.6,se=ve(B)+.5+z()*1.25;if(Math.floor(se/160)!==A.i)continue;let he=.68+z()*.47;Rt(se,.03,B,he*1.45,he*.87,he*1.2,[5457982,7693393,4605256,9468768][j%4],z()*_n,Jt,z()*.55,z()*.6,mt)}}let $n=K(nn),Jn=new Ts,si=new st,Ri=new Dn,Hn={mid:320,props:155,traffic:22};function vs(A,U){let z=U.userData;if(!(z.reach||s&&(U===Q.trunk||U===Q.stem)||U===be||U===re||U===mt||U===_e||U===$t||U===Xt||U===Et))return;let B=U===be?5:U===re?4:U===_e?3:U===Xt?33:2.5,se=z.reach??U===Et?z.reach??60:U===mt?135:U===$t?92:U===Xt?165:300;A.userData.batch={matrix:A.instanceMatrix.array.slice(),color:A.instanceColor.array.slice(),radius:B,reach:se,from:z.from??0},A.frustumCulled=!1}function ho(){r.updateMatrixWorld(),Jn.setFromProjectionMatrix(si.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse));for(let A of ce.values()){let U=ns(0,Ot((A.i+.5)*160-x)-80),z=ns(0,Ot((A.j+.5)*160-d)-80),j=U*U+z*z;if(A.root.visible=j<Hn.mid**2,!!A.root.visible)for(let B of A.root.children){let se=B.userData.batch;if(B.userData.far){let{center:It,radius:Ct}=B.geometry.boundingSphere;B.visible=cn(It.x-r.position.x,It.z-r.position.z)-Ct<B.userData.far}if(!se)continue;let{matrix:he,color:Se,radius:Re,reach:Ce,from:Ie}=se,Fe=jn(Ce,Ce>=300?Hn.mid:Hn.props),me=0,Xe=!1;Ri.radius=Re+5;let ft=B.instanceMatrix.array,_t=B.instanceColor.array;for(let It=0,Ct=0;It<he.length;It+=16,Ct+=3){let Nt=he[It+12],Kt=he[It+14],St=(Nt-x)**2+(Kt-d)**2;if(St>Fe*Fe||St<Ie*Ie||(Ri.center.set(Nt,he[It+13],Kt),St>3025&&!Jn.intersectsSphere(Ri)))continue;let Ut=me*16;if(ft[Ut+12]!==Nt||ft[Ut+14]!==Kt||ft[Ut+13]!==he[It+13]||ft[Ut]!==he[It]){for(let jt=0;jt<16;jt++)ft[Ut+jt]=he[It+jt];for(let jt=0;jt<3;jt++)_t[me*3+jt]=Se[Ct+jt];Xe=!0}me++}B.visible=me>0,B.count=me,Xe&&(B.instanceMatrix.needsUpdate=B.instanceColor.needsUpdate=!0)}}}function Rt(A,U,z,j,B,se,he,Se=0,Re=Le,Ce=0,Ie=0,Fe=pt){ct.position.set(A,U,z),ct.scale.set(j,B,se),ct.rotation.set(Ce,Se,Ie,"YXZ"),ct.updateMatrix();let me=[Re.id,Fe.id].join("/");Ve.has(me)||Ve.set(me,{m:Re,g:Fe,a:[]}),Ve.get(me).a.push([ct.matrix.clone(),he])}function An(A,U,z=n){let j=new en(A,U);return z.add(j),j}function Bs(A,U,z,j,B,se,he,Se,Re=0,Ce=n){let Ie=Pe(512,128,me=>{me.fillStyle=U,me.fillRect(0,0,512,128),me.fillStyle=z,me.font="900 80px Arial",me.textAlign="center",me.fillText(A,256,94,476)}),Fe=An(new us(he,Se),xe(Ie),Ce);return Fe.position.set(j,B,se),Fe.rotation.y=Re,Fe}let uo=ut.clone(),D=uo.attributes.uv;for(let A=0;A<D.count;A++)D.setXY(A,D.getX(A),D.getY(A)*2.5);let re=new Mr(1,5,3),_e=new Gr(.66,1,1,7),be=s?Q.crown:(()=>{let A=[],U=[];function z(B,se,he,Se){A.push(...B,...se,...he);for(let Re=0;Re<3;Re++)U.push(...Se.toArray())}for(let B=0;B<14;B++){let Re=function(Ie,Fe=0){let me=Ie*Se;return[me*nt(se)+Fe*rt(se),Ie*he*2.1-1.85*Ie*Ie-Ot(Fe)*.62,me*rt(se)-Fe*nt(se)]},se=B*2.4,he=1.44-B*.165,Se=2.6+B*.113,Ce=new $e([6326323,7575863,3765297,4616999][B%4]);for(let Ie=0;Ie<12;Ie++){let Fe=Ie/12,me=.55*Math.pow(nt(_n*(.04+Fe*.92)),.62);for(let Xe of[-1,1]){let ft=Re(Fe),_t=Re(Fe+.087),It=Re(Fe+.118,me*Xe),Ct=Re(Fe+.165,me*Xe*.8);z(ft,_t,It,Ce),z(It,_t,Ct,Ce)}}}let j=new Bt;return j.setAttribute("position",new Mt(A,3)),j.setAttribute("color",new Mt(U,3)),j.computeVertexNormals(),j})(),ae=s?pe.leaf:ee({vertexColors:!0,side:Cn});function Ge(A,U){let z=6+pi()*4,j=pi()*.3-.15;if(s){let B=pi()*6.3,se=.8+pi()*.5;Rt(A,-.1,U,se,z,se,16777215,B,pe.bark,0,0,Q.trunk),A+=.95*se*rt(B),U-=.95*se*nt(B);for(let he of[be,Q.crownFar])Rt(A,z-.15,U,1,1,1,16777215,B*3,ae,0,0,he);for(let he=0;he<7;he++)Rt(A+.25*nt(he*.9),z-.36-he%3*.1,U+.25*rt(he*.9),.13,.17,.13,[7109164,9136687,8358456][he%3],0,Le,0,0,Et);return}for(let B=0;B<3;B++){let se=(B+.5)/3;Rt(A-j*z*se*se*.5,z*se,U,.24-se*.085,z/3+.1,.24-se*.085,9598044,0,Le,0,j*se,_e)}A-=j*z*.5,Rt(A,z,U,1,1,1,16777215,pi()*6,ae,0,0,be);for(let B=0;B<4;B++)Rt(A+.24*nt(B*2),z-.31-B*.07,U+.24*rt(B*2),.16,.22,.16,8615730,0,Le,0,0,Et)}function Ze(A,U,z){Rt(A,0,U,z,z,z,16777215,A+U,pe.bark,0,0,Q.stem);for(let j of[Q.canopy,Q.canopyFar])Rt(A,4.3*z,U,z,z,z,[16777215,15134928,14221280][w1(A+U)%3],A*3,pe.leaf,0,0,j)}function Qe(A,U){Rt(A,1.45,U,.42,.6,.42,[new $e(4.5,.7,2.6),16777215,new $e(5,1.7,.5)][w1(U)%3],U,pe.leaf,0,0,Q.canopy)}let Je=["CEYLON TEA","ISLAND MART","KOTTU HOUSE","COLOMBO 04","LANKA MOTORS","RICE & CURRY","CITY PHARMACY","OCEAN VIEW"],vt=["\u0DC3\u0DD2\u0DBD\u0DDD\u0DB1\u0DCA \u0DAD\u0DDA     \u0B87\u0BB2\u0B99\u0BCD\u0B95\u0BC8 \u0BA4\u0BC7\u0BA8\u0BC0\u0BB0\u0BCD","\u0DC0\u0DD9\u0DC5\u0DB3\u0DC3\u0DD0\u0DBD     \u0B95\u0B9F\u0BC8","\u0D9A\u0DDC\u0DAD\u0DCA\u0DAD\u0DD4     \u0B95\u0BCA\u0BA4\u0BCD\u0BA4\u0BC1","\u0D9A\u0DDC\u0DC5\u0DB9     \u0B95\u0BCA\u0BB4\u0BC1\u0BAE\u0BCD\u0BAA\u0BC1","\u0DB8\u0DDD\u0DA7\u0DBB\u0DCA\u0DC3\u0DCA     \u0BAE\u0BCB\u0B9F\u0BCD\u0B9F\u0BBE\u0BB0\u0BCD\u0BB8\u0BCD","\u0DB6\u0DAD\u0DCA \u0DC3\u0DC4 \u0D9A\u0DBB\u0DD2     \u0B9A\u0BCB\u0BB1\u0BC1\u0BAE\u0BCD \u0B95\u0BB1\u0BBF\u0BAF\u0BC1\u0BAE\u0BCD","\u0D94\u0DC3\u0DD4\u0DC3\u0DBD     \u0BAE\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0B95\u0BAE\u0BCD","\u0DB8\u0DD4\u0DC4\u0DD4\u0DAF\u0DD4 \u0DAF\u0DC3\u0DD4\u0DB1     \u0B95\u0B9F\u0BB2\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9A\u0BBF"],gt=Je.map((A,U)=>xe(Pe(512,128,z=>{z.fillStyle=["#126970","#d84b31","#214878","#147f54"][U%4],z.fillRect(0,0,512,128),z.fillStyle="white",z.textAlign="center",z.font="bold 58px Arial",z.fillText(A,256,58,475),z.font="36px LocalSI, LocalTA, Arial",z.fillText(vt[U],256,106,475)}))),ot=new us,kt=ee({color:3447466,side:Cn,...s&&{roughness:.12}}),qt=s?pe.earth:ee({color:9351776,side:Cn}),mn=An(new us(1500,1500),s?pe.earth:ee({color:16777215,map:Oe}));mn.rotation.x=-_n/2,mn.receiveShadow=!0,mn.renderOrder=3;let fn=s?pe.sea:new qn({color:16777215}),zt=s?pe.clock:{value:0};s||(fn.onBeforeCompile=A=>{A.uniforms.waveTime=zt,A.vertexShader=`varying vec2 coast;
`+A.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 coast=vec2((.5-position.x)*1100.,(instanceMatrix*vec4(position,1.)).z);`),A.fragmentShader=`varying vec2 coast;uniform float waveTime;
`+A.fragmentShader.replace("#include <color_fragment>",`
 float d=coast.x,z=coast.y,t=waveTime;
 float swell=sin(d*.81+sin(z*.7+t)+t*1.5);
 float wave=sin(d*3.4+z*1.5+sin(z*3.1+t)*1.3+t*2.3)*swell;
 vec3 water=mix(vec3(.057,.265,.269),vec3(.018,.118,.205),smoothstep(0.,65.,d));
 float surf=(1.-smoothstep(1.,9.,d)) * smoothstep(.27,.95,swell+.44*wave);
 diffuseColor.rgb=water*(1.+.19*wave)+vec3(.65,.81,.83)*(surf*.84+smoothstep(.86,1.,wave)*.24);
 `)});let ht=[["CARGILLS FOOD CITY",97,386,"#b12928"],["CHAIWALA COLOMBO",145,606,"#176052"],["STREET BURGER",41,83,"#242832"],["JADE DRAGON",-192,-785,"#92272a"],["AL MAAS",285,1115,"#235137"],["THE FAT CRAB",2,-110,"#b9442f"],["KAWALEO WINE STORES",129,540,"#632f3b"],["HAZARI\u2019S",-312,-1222,"#2a495d"]],Sn=ht.map(([A,,,U])=>xe(Pe(512,96,z=>{z.fillStyle=U,z.fillRect(0,0,512,96),z.fillStyle="#fff9e8",z.font="bold 49px Arial",z.textAlign="center",z.fillText(A,256,66,480)})));function Yt(A){for(let[U,[z,j,B]]of ht.entries()){if(Math.floor(j/160)!==A.i||Math.floor(B/160)!==A.j||oe?.covers(j,B))continue;let se=1/0,he,Se,Re;for(let me of Me){if(me.n!=="Marine Drive")continue;let Xe=ll(((j-me.x)*(me.u-me.x)+(B-me.z)*(me.v-me.z))/me.d**2,0,1),ft=me.x+Xe*(me.u-me.x),_t=me.z+Xe*(me.v-me.z),It=cn(ft-j,_t-B);It>=se||(se=It,Re=me.a+(rt(me.a)>0?-_n/2:_n/2),he=ft-8.75*nt(Re),Se=_t-8.75*rt(Re))}if(se>85)continue;if(!e){A.sprites.push([he,Se,0,2,"#fff",z]);continue}let Ce=An(ot,Sn[U],A.root),Ie=An(ot,Sn[U],A.root),Fe=An(ot,Sn[U],A.root);Fe.position.set(he,4.6,Se),Fe.scale.set(2.8,.8,1),Fe.rotation.y=Re-_n/2,Ie.position.set(he,4.6,Se),Ie.scale.set(2.8,.8,1),Ie.rotation.y=Re+_n/2,Rt(he,4.15,Se,.1,1,.1,4277316),Ce.scale.set(7.8,1.35,1),Ce.position.set(he,3.05,Se),Ce.rotation.y=Re;for(let me of[-3.7,3.7])Rt(he+me*rt(Re),1.3,Se-me*nt(Re),.09,2.6,.09,3290424);Rt(he-.5*nt(Re),3.8,Se-.5*rt(Re),8,.15,1.6,16378839,Re)}}function Ci(A){let{items:U,root:z}=A;A.sprites=[],Yt(A),zp=1+Ot(131*A.i+7919*A.j);for(let B of U){if(B.k=="b"){let[Fe,me]=B.p[0];B.levels=ll(parseInt(B.n)||_s(cn(Fe,me+3100)<2500?[2,3,4,5,6,9]:[1,1,2,2,2,3,4]),1,46),!e&&I(Fe,me).best>4&&A.sprites.push([Fe,me,0,jn(19,B.levels),_s(["#ffdeae","#d8d6ca","#aad5db","#f7f1e5"]),pi()<.24?_s(Je):null])}if(B.k=="g"||B.k=="w"){if(!e)continue;let Fe=new pc(new Xo(B.p.map(([Xe,ft])=>new qe(Xe,-ft)))),me=An(Fe,B.k=="g"?qt:kt,z);me.custom=!0,me.rotation.x=-_n/2,me.position.y=-.046}if(B.k=="t"){let{x:Fe,z:me,u:Xe,v:ft,a:_t,d:It}=B;for(let Ct=0;Ct<It;Ct+=24){let Nt=jn(24,It-Ct),Kt=Ct+Nt*.5;Rt(Fe+nt(_t)*Kt,-.064,me+rt(_t)*Kt,4.5,1,Nt+.18,12562071,_t,He,0,0,lt)}for(let Ct of[-1,1])Rt((Fe+Xe)*.5+Ct*.8*rt(_t),-.025,(me+ft)*.5-Ct*.8*nt(_t),.12,.06,It+.2,5196099,_t);for(let Ct=.4;Ct<It;Ct+=1.15)Rt(Fe+nt(_t)*Ct,-.042,me+rt(_t)*Ct,2.5,.056,.24,6572348,_t,Le,0,0,$t)}if(B.k!="r"||B.d<9||oe?.ownsRoad(B))continue;let{x:se,z:he,a:Se,d:Re,w:Ce,n:Ie}=B;for(let Fe=Re*.45;Fe<Re;Fe+=22){let me=Ie=="Marine Drive"||Ie.includes("Galle Face")?rt(Se)>0?-1:1:_s([-1,1]),Xe=me*(Ce/2+2.1),ft=se+nt(Se)*Fe+rt(Se)*Xe,_t=he+rt(Se)*Fe-nt(Se)*Xe;if(I(ft,_t).best<1.2)continue;if(e)if(Ie=="Marine Drive"||Ie.includes("Galle Face")||pi()<.17)Ge(ft,_t);else if(s)Ze(ft,_t,.85+pi()*.5);else{Rt(ft,2.6,_t,.39,5.2,.39,7361601);for(let Nt=0;Nt<4;Nt++)Rt(ft+pi()*3-1.5,5+pi()*3,_t+pi()*3-1.5,2.65,2.54,2.51,_s([5801028,6523714,4354376]),0,Le,0,0,re)}else{A.sprites.push([ft,_t,1,7+pi()*3]);let Nt=ft-2.4*Xe*rt(Se),Kt=_t+2.4*Xe*nt(Se);Ce>=9&&I(Nt,Kt).best>4&&A.sprites.push([Nt,Kt,0,2+Math.floor(pi()*4),_s(["#ece3ca","#c5d5d4","#e6b783"]),_s(Je)])}if(!e||Ce<9)continue;let It=ft-2*Xe*rt(Se),Ct=_t+2*Xe*nt(Se);if(!(I(It,Ct).best<1)&&(Rt(It,3.6,Ct,.105,7.2,.105,5331297),Rt(It+me*rt(Se),7.24,Ct-me*nt(Se),2.1,.13,.13,5001557,Se),Rt(It+me*2*rt(Se),7.22,Ct-me*2*nt(Se),.83,.19,.38,14869727,Se),Ie!=="Marine Drive"&&pi()<.55&&I(It-me*4*rt(Se),Ct+me*4*nt(Se)).best>3)){let Nt=It-me*2.8*rt(Se),Kt=Ct+me*2.8*nt(Se);Rt(Nt,1.8,Kt,3.25,3.72,8.5,15721166,Se),Rt(Nt+me*1.63*rt(Se),1.42,Kt-me*1.63*nt(Se),.12,2.8,7.94,3166301,Se);let St=An(ot,_s(gt),z);St.scale.set(8.35,1.38,1),St.rotation.y=Se+me*_n/2,St.position.set(Nt+me*1.72*rt(Se),3.28,Kt-me*1.72*nt(Se))}}}if(!e){Ve.clear(),Ee=[...ce.values()].flatMap(B=>B.sprites||[]);return}ii(A);for(let B=A.j*160;B<(A.j+1)*160;B+=10){let se=ve(B+5);(Math.floor(se/160)==A.i||A.i==N-2&&se<A.i*160)&&Rt(se-550,-.115,B+5,1100,.16,10.08,16777215,0,fn)}for(let B of U){let Ct=function(Nt,Kt,St,Ut,jt=.11){Rt(ft+Nt*rt(Ie)+St*nt(Ie),It+.009,_t-Nt*nt(Ie)+St*rt(Ie),jt,.014,Kt,Ut,Ie,Le,0,0,ut)},{k:se,x:he,z:Se,u:Re,v:Ce,a:Ie,d:Fe,w:me,n:Xe}=B;if(se!="r"||oe?.ownsRoad(B))continue;let ft=(he+Re)/2,_t=(Se+Ce)/2,It=me*.001;if(Rt(ft,-.09,_t,me+3,.154,Fe+1,13090219,Ie),Rt(ft,It,_t,me,.1,Fe+.75,16777215,Ie,ye,0,0,uo),!(me<9)){for(let Nt of[-1,1])if(Ct(Nt*(me/2-.32),Fe,0,15646810,.16),me>=14){Ct(Nt*.13,Fe,0,16773567);for(let Kt=1;Kt<Fe-1;Kt+=7)Ct(Nt*me/4,2.8,Kt-Fe/2,16777215)}if(me>=9&&me<14)for(let Nt=1;Nt<Fe;Nt+=6)Ct(0,2,Nt-Fe/2,16777215)}}let j={};for(let B of U){let St=function(Ut,jt,Bn,Gi){Nt.v.push(Kt[Ut].x,jt,Kt[Ut].y),Nt.u.push(Xe?Bn*.25:Bn*.5,Xe?Gi:Gi*.5),Nt.c.push(...me.toArray())},{k:se,p:he,levels:Se,n:Re}=B;if(se!="b"||he.length<3||oe?.ownsHouse(B))continue;let[Ce,Ie]=he[0],Fe=Se*3.25,me=new $e(_s([16773079,16774886,16776180,12571614,15643794,11061962,15654042]));if(I(Ce,Ie).best<-.4)continue;let Xe=Ie>-1800&&Ie<5200&&Ot(Ce-ve(Ie))<265,ft=Math.abs(Math.round(Ce*31+Ie*19)),_t=[0,5,2,4,5,1,0][ft%7],It=Xe&&Ot(Ce-ve(Ie))<85,Ct=It&&Se>=2&&ft%13===0;It&&!Re&&Se<3&&(Fe=3.25*(2+(ft%5===1?4:ft%3))),It&&!Re&&ft%23===1&&(Fe=3.25*(9+ft%7),_t=5),_t===4&&Fe>10&&(_t=5),Xe&&me.lerp(new $e(16776442),.58);let Nt=j[Xe?"front":"all"]??={v:[],c:[],u:[],material:Xe?$n:Ae},Kt=he.map(([Ut,jt])=>new qe(Ut,jt));for(let Ut=0;Ut<Kt.length;Ut++){let jt=(Ut+1)%Kt.length,Bn=ns(1,Math.round(Kt[Ut].distanceTo(Kt[jt])/3)),Gi=Math.round(Fe/3.25);if(It&&Bn>1){let De=Kt[Ut],yt=Kt[jt],bt=De.distanceTo(yt),wt=_S(yt.x-De.x,yt.y-De.y),Vt=(De.x+yt.x)*.5,Ht=(De.y+yt.y)*.5;if(Ot(rt(wt))>.68&&bt<65){Rt(Vt,-.031,Ht,7.5,1,bt+.45,11380633,wt,Le,0,0,ut),Rt(Vt,.14,Ht,.44,.28,bt,6250590,wt,Le,0,0,Xt);for(let Wt=0;Wt<bt;Wt+=5.6)Rt(De.x+nt(wt)*Wt,1.61,De.y+rt(wt)*Wt,.56,3.22,.27,13946039,wt,Le,0,0,Xt);if(Rt(Vt,Fe+.13,Ht,.79,.26,bt+.2,14801866,wt,Le,0,0,Xt),!Ct&&(Rt(Vt,3.22,Ht,1.85,.19,bt+.25,[7051674,13022609,14866114,10704704][ft%4],wt,Le,0,0,Xt),_t===0||_t===1))for(let Wt=2;Wt<Fe/3.25;Wt++)Rt(Vt,Wt*3.25,Ht,1.45,.22,bt,14999508,wt,Le,0,0,Xt)}}if(Xe&&Bn>1){for(let De=0;De<Gi;De++){let yt=De*3.25,bt=yt+3.25,wt=De===0?[3,5,6,3,5][ft%5]:_t;De>0&&_t===5&&De%4===0&&(wt=2),Ct&&De===0&&(bt=6.5,wt=7,De++);let Vt=(7-wt)*.125+.0015,Ht=Vt+.122;St(Ut,yt,0,Vt),St(Ut,bt,0,Ht),St(jt,bt,Bn,Ht),St(Ut,yt,0,Vt),St(jt,bt,Bn,Ht),St(jt,yt,Bn,Vt)}continue}if(Xe){St(Ut,0,.04,.255),St(Ut,Fe,.04,.26),St(jt,Fe,.05,.26),St(Ut,0,.04,.255),St(jt,Fe,.05,.26),St(jt,0,.05,.255);continue}St(Ut,0,0,0),St(Ut,Fe,0,Gi),St(jt,Fe,Bn,Gi),St(Ut,0,0,0),St(jt,Fe,Bn,Gi),St(jt,0,Bn,0)}me.multiplyScalar(.7);for(let Ut of qi.triangulateShape(Kt,[]))for(let jt of Ut)St(jt,Fe,0,0)}Ae.vertexColors=$n.vertexColors=!0,Ae.side=$n.side=Cn;for(let{v:B,c:se,u:he,material:Se}of Object.values(j)){let Re=new Bt;for(let[Ie,Fe,me]of[["position",B,3],["color",se,3],["uv",he,2]])Re.setAttribute(Ie,new Mt(Fe,me));Re.computeVertexNormals();let Ce=An(Re,Se,z);Ce.custom=!0,Ce.castShadow=Ce.receiveShadow=!0}oe?.build(A,z,{palm:Ge,tree:Ze,bush:Qe});for(let{m:B,g:se,a:he}of Ve.values()){let Se=new ws(se,B,he.length);he.forEach(([Re,Ce],Ie)=>{Se.setMatrixAt(Ie,Re),Se.setColorAt(Ie,new $e(Ce))}),Se.castShadow=B===Le&&se!==ut&&se!==$t&&se!==Et||B===ae&&!se.userData.from||s&&B===pe.bark,Se.receiveShadow=B!==Ne&&B!==fn&&B!==Jt,vs(Se,se),z.add(Se)}Ve.clear(),z.traverse(B=>{B.updateMatrix(),B.matrixAutoUpdate=!1}),n.add(z)}function Os(){X(),je.length&&Ci(je.shift()),mn.position.set(x,-.09,d),Oe.offset.set(x*110/1500,-d*110/1500)}let Wn=new En;n.add(Wn);function In(A,U,z,j,B,se,he,Se=pt,Re=0){let Ce=An(Se,ee({color:he,fog:!1}),Wn);return Ce.scale.set(j,B,se),Ce.position.set(A,U,z),Ce.rotation.z=Re,Ce}let Qt=new Gr(1,1,1,20),ri=new Mr(1,22,16);In(437,112,-4083,8,224,8,4561011,Qt),In(437,280,-4083,1.8,142,1.8,14802124,Qt),In(437,236,-4083,23,29,23,15489698,ri);for(let A=0;A<12;A++){let U=A*_n/6;In(437+16*nt(U),235,-4083+16*rt(U),6.7,24,10,14825344,ri).rotation.set(.245,U,0,"YXZ")}for(let A of[222,245,253])In(437,A,-4083,24,2,24,16761490,Qt);for(let A of[-1160,-1087]){In(A,77,-4674,29,154,29,4944784,Qt);for(let U=8;U<155;U+=6)In(A,U,-4674,29.7,1.2,29.7,10861245,Qt)}for(let A of[-1,1])In(-994+A*38,90,-4015,44,180,44,6985124);In(110,114,-3188,46,228,38,7375506),In(60,99,-3175,32,206,33,6718862,pt,-.23);function oi(A,U,z){In(A,2,U,z,4,28,14930104),In(A,14,U,z,2,28,14662792);for(let j=-z/2+3;j<z/2;j+=5)for(let B of[-1,1])In(A+j,9,U+B*12,1.12,10,1.12,15719102,Qt);In(A,18,U,z*.74,8,22,10180678,new Gr(.36,1,1,4,1,!1,Math.PI/4))}oi(1473,-1578,60),oi(-1195,-4517,90);let Qn=new $e;Wn.children.forEach(A=>A.userData.tint=A.material.color.clone());let dn=new En,is=new En,zi=new En;n.add(dn),dn.add(is,zi),V.scene.updateMatrixWorld(!0);let Xu=new Map,qu=new Map;function Gp(A,U,z){A.has(U)||A.set(U,[]),A.get(U).push(z)}V.scene.traverse(A=>{if(!A.isMesh)return;let U=A.geometry.clone().applyMatrix4(A.matrixWorld),z=A.material;if(vn<2&&z.name==="91959a"&&U.index){let he=[[],[]],Se=U.attributes.position,Re=U.index.array,Ce=vn===0?.38:.37*.86;for(let Ie=0;Ie<Re.length;Ie+=3){let Fe=Re[Ie],me=Se.getZ(Fe),Xe=vn===0?1.45:1.515*(me>0?.68:.73),ft=cn(Ot(me)-Xe,Se.getY(Fe)-Ce)<Ce*.8;he[Number(ft)].push(Re[Ie],Re[Ie+1],Re[Ie+2])}for(let Ie=0;Ie<2;Ie++)he[Ie].length&&Gp(Ie?qu:Xu,z,U.clone().setIndex(he[Ie]));return}U.computeBoundingBox();let j=U.boundingBox,B=j.getCenter(new G),se=vn<2?["0f0f0f","121315"].includes(z.name):vn===2?j.max.y<.66&&Ot(Ot(B.z)-.69)<.24:j.max.y<.54&&Ot(Ot(B.z)-1.02)<.09;Gp(se?qu:Xu,z,U)});for(let[A,U]of[[Xu,is],[qu,zi]])for(let[z,j]of A){let B=j.length>1?Oc(j):j[0];if(B)An(B,z,U);else for(let se of j)An(se,z,U)}dn.traverse(A=>{A.isMesh&&(A.castShadow=!0,A.receiveShadow=!0)}),vn==3&&Bs("WP  ABJ  0427","#ffc331","#151922",0,.605,1.389,.495,.136,0,is);let A1=new qn({transparent:!0,opacity:s?.5:1,depthWrite:!1,map:Pe(64,64,A=>{let U=A.createRadialGradient(32,32,6,32,32,32);U.addColorStop(0,"#080a16cc"),U.addColorStop(1,"#080a1600"),A.fillStyle=U,A.fillRect(0,0,64,64)})}),Yu={object:is};if(s){let A=new Rn().setFromObject(dn).expandByScalar(.06);Yu.min=A.min,Yu.max=A.max}function Zu(A,U,z){let j=An(new us(U,z),A1,A);j.rotation.x=-_n/2,j.position.y=.05}Zu(dn,vn==2?1.35:3.4,vn<2?6:3.4);let Vi=s&&d1(pe),Ma=s&&g1(pe),Hp=A=>Zu(A,3.4,6),ul=A=>Vi?Vi.isBus(A):A%5===4;s&&(n.add(...Ma.crowds),Vi.dust(dn),Vi.shade(is),Vi.shade(zi));let fo=[],fl=[];for(let A=0;A<5&&!s;A++){let U=new En;if(e){let{position:z,normal:j,tint:B,finish:se,index:he}=Iu(["sedan","suv","minivan","van","bus"][A],3,"whole"),Se=new Bt,Re=new $e([15526364,1472140,15381817,9645088,12331045][A]).toArray(),Ce=[],Ie=[];for(let me=0;me<B.length;me+=4)for(let Xe=0;Xe<3;Xe++)Ce.push(B[me+3]?Re[Xe]:(B[me+Xe]/255)**2),Ie.push(j[me+Xe]/127);Se.setIndex(new Tt(he,1)),Se.setAttribute("position",new Tt(z,3)),Se.setAttribute("color",new Mt(Ce,3)),Se.setAttribute("normal",new Mt(Ie,3)),Se.setAttribute("finish",new Tt(se,4,!0));let Fe=An(Se,s?pe.car:ee({vertexColors:!0}),U);Fe.castShadow=!0,Fe.receiveShadow=s,Zu(U,3.4,A===4?13:6)}fl.push(U)}for(let A=0;A<16;A++){let U=s?Vi.make(Hp):fl[A%5].clone();U.visible=!1,s&&Vi.slot(U,A),n.add(U),fo.push({m:U,slot:A})}let Ku=[],E1=fl.map(A=>A.children[0]?.geometry);if(e&&!s){let A=new Worker("nearby.js");A.onmessage=({data:{i:U,position:z,normal:j,colors:B,finish:se,index:he}})=>{let Se=new Bt;Se.setIndex(new Tt(he,1)),Se.setAttribute("position",new Tt(z,3)),Se.setAttribute("normal",new Tt(j,4,!0)),Se.setAttribute("finish",new Tt(se,4,!0)),Se.setAttribute("color",new Tt(B,3,!0)),Ku[U]=Se,U<4?A.postMessage(U+1):A.terminate()},A.postMessage(0)}let ju=e?Array.from({length:14},(A,U)=>{let z=s?Vi.make(Hp):fl[U%4].clone();return z.visible=!1,n.add(z),z}):[],ss=new ws(pt,Le,1800),Sa=new on,R1=new $e;ss.frustumCulled=!1,ss.castShadow=ss.receiveShadow=!0,e&&n.add(ss);let po=[],dl=[],wa=[],ur=[],mi=[],Wp=0,Xp=A=>{let U=(C+(Ot(nt(A))>.71?10:0))%20;return U<8?2:U<10?1:0};function C1(){dl=[],wa=[],ur=[];let A=new Map;for(let U of Me)for(let[z,j]of[[U.x,U.z],[U.u,U.v]]){let B=z+","+j;A.has(B)||A.set(B,[]),A.get(B).push(U)}for(let U of A.values()){if(U.length<3||!U.some(he=>he.w>=10))continue;let z=U[0],j=U.some(he=>he!==z&&(he.x===z.x&&he.z===z.z||he.u===z.x&&he.v===z.z)),B=j?z.x:z.u,se=j?z.z:z.v;cn(x-B,d-se)>190||wa.some(he=>cn(he.X-B,he.Z-se)<30)||wa.push({X:B,Z:se,list:U})}for(let U of Me.filter(z=>z.d>17&&z.w>=8).sort((z,j)=>cn(z.x-x,z.z-d)-cn(j.x-x,j.z-d))){if(cn(U.x-x,U.z-d)>170)break;let z=U.i%2?1:-1,j=U.w/2+1.1;for(let Se of[-1,1])dl.length<28&&dl.push({t:U,n:Se,q:j});let B=z*(j+1.8),se=U.x+nt(U.a)*U.d*.48+rt(U.a)*B,he=U.z+rt(U.a)*U.d*.48-nt(U.a)*B;ur.length<14&&I(se,he).best>1.2&&!(U.n==="Marine Drive"&&se<U.x+nt(U.a)*U.d*.48)&&!oe?.covers(se,he)&&ur.push({X:se,Z:he,t:U})}if(oe)for(let{x:U,Z:z,a:j}of oe.spots)cn(U-x,z-d)<170&&(ur.length>=14&&ur.pop(),ur.unshift({X:U,Z:z,t:{a:j,i:0}}))}let qp=(A,U)=>oe?oe.height(A,U):0;function I1(){C>=Wp&&(C1(),Wp=C+1.2);let A=0;po=[];function U(z,j,B,se,he,Se,Re,Ce,Ie=0){!e||A>=1800||(Sa.position.set(z,j,B),Sa.scale.set(se,he,Se),Sa.rotation.set(Ie,Re,0,"YXZ"),Sa.updateMatrix(),ss.setMatrixAt(A,Sa.matrix),ss.setColorAt(A++,R1.set(Ce)))}for(let z=0;z<ju.length;z++){let j=ju[z],B=ur[z];j.visible=!!B&&cn(B.X-x,B.Z-d)<Hn.props,j.visible&&(j.position.set(B.X,.035+qp(B.X,B.Z),B.Z),j.rotation.y=B.t.a,s?(Vi.parked(j,B.X,B.Z),Vi.detail(j,cn(B.X-r.position.x,B.Z-r.position.z))):j.children[1].visible=cn(B.X-x,B.Z-d)<70)}if(!e)for(let{X:z,Z:j,t:B}of ur)po.push([z,j,2,-1,"#777",B.i]);s&&Ma.begin(r);for(let{t:z,n:j,q:B}of dl){if(cn(z.x-x,z.z-d)>Hn.props+z.d)continue;let se=z.a,he=3+(z.d-6)*(.5+.5*nt(C*2.55/(z.d-6)+z.id+j+(s?z.i*1.7:0))),Se=z.x+he*nt(se)+j*B*rt(se),Re=z.z+he*rt(se)-j*B*nt(se),Ce=["#cf5340","#f1bc4c","#317989","#eee2d7"][z.i%4],Ie=.47*nt(C*5+z.i);po.push([Se,Re,5,Ie,Ce]);let Fe=qp(Se,Re);if(s){let me=C*2.55/(z.d-6)+z.id+j+z.i*1.7,Xe=rt(me),ft=jn(1,ns(0,.5-Xe*4));Ma.add(Se,Fe+.005,Re,se+_n*ft,z.id+"/"+z.i+"/"+j,he*(Xe<0?-1:1),jn(1,Ot(Xe)*1.15));continue}U(Se,1.15+Fe,Re,.44,.65,.27,se,Ce),U(Se,1.62+Fe,Re,.25,.29,.26,se,9983795),U(Se,1.77+Fe,Re,.27,.11,.29,se,2365978);for(let me of[-1,1])U(Se+me*.11*rt(se)+me*Ie*.35*nt(se),.43+Fe,Re-me*.11*nt(se)+me*Ie*.35*rt(se),.155,.85,.19,se,2175304,-me*Ie),U(Se+me*.27*rt(se),1.11+Fe,Re-me*.27*nt(se),.12,.6,.15,se,9785651,me*Ie)}s&&Ma.end();for(let{X:z,Z:j,list:B}of wa)for(let se of B){let he=se.a+(z===se.x&&j===se.z?_n:0),[Se,Re]=oe?.ownsRoad(se)?oe.signal(se.n==="Marine Drive"):[6,se.w/2+.5],Ce=z-Se*nt(he)+Re*rt(he),Ie=j-Se*rt(he)-Re*nt(he),Fe=Xp(he);po.push([Ce,Ie,6,Fe]),U(Ce,2,Ie,.12,4,.12,he,3225408),U(Ce,3.7,Ie,.55,1.38,.32,he,1515047);for(let me=0;me<3;me++)U(Ce-.18*nt(he),4.12-me*.42,Ie-.18*rt(he),.32,.32,.06,he,me==Fe?[16720932,16759061,2485878][me]:3752004);if(!oe?.ownsRoad(se))for(let me=-3;me<=3;me++)U(z-8*nt(he)+me*.86*rt(he),.038,j-8*rt(he)-me*.86*nt(he),.48,.012,2.5,he,15196362)}if(Te.length&&(!mi.length||C>mi.end)){mi=[Te.reduce((j,B)=>cn(j.x-x,j.z-d)<cn(B.x-x,B.z-d)?j:B)],mi.start=C;for(let j of[!0,!1])for(let B=0;B<40;B++){let se=j?mi[0]:mi.at(-1),he=Te.find(Se=>!mi.includes(Se)&&(j?Se.u===se.x&&Se.v===se.z:Se.x===se.u&&Se.z===se.v));if(!he)break;j?mi.unshift(he):mi.push(he)}mi.end=C+6+mi.reduce((j,B)=>j+B.d,0)/17}if(mi.length)for(let z=0;z<5;z++){let j=(C-mi.start)*17-z*15;if(!(j<0))for(let B of mi){if(j>B.d){j-=B.d;continue}let se=B.a,he=B.x+j*nt(se),Se=B.z+j*rt(se);po.push([he,Se,7,se]),U(he,1.98,Se,3,3.07,14.72,se,9251110),U(he,3.59,Se,3.05,.21,14.9,se,11250591),U(he,2.47,Se,3.04,1.15,14.78,se,16242580);for(let Re=-6;Re<=6;Re+=1.5)U(he+Re*nt(se),2.5,Se+Re*rt(se),3.08,.88,1.2,se,2309448);for(let Re of[-5,5])U(he+Re*nt(se),.36,Se+Re*rt(se),2.3,.7,2.6,se,1909028);break}}ss.count=A,ss.instanceMatrix.needsUpdate=!0,ss.instanceColor&&(ss.instanceColor.needsUpdate=!0)}function P1(A){for(let U of fo){let{m:z,slot:j}=U;if(!U.t||cn(z.position.x-x,z.position.z-d)>220){if(C<(U.retry||0))continue;U.retry=C+.5;let Re=Me.filter(Ie=>Ie.w>=9&&Ie.d>10&&cn(x-Ie.x,d-Ie.z)>27&&cn(x-Ie.x,d-Ie.z)<185),Ce=_s(Re);if(!Ce||fo.some(Ie=>Ie.t===Ce))continue;U.t=Ce,U.dir=Ce.one=="yes"?1:_s([1,-1]),U.f=Ce.d*.5}let{t:B,dir:se}=U;if(!wa.some(Re=>Re.list.includes(B)&&(se>0?Re.X===B.u&&Re.Z===B.v:Re.X===B.x&&Re.Z===B.z)&&Xp(B.a)!==2&&(se>0?B.d-U.f:U.f)<jn(B.d*.65,ul(j)?16:11))&&(cn(z.position.x-x,z.position.z-d)>(ul(j)?8:5)||!z.visible||(z.position.x-x)*nt(B.a)*se+(z.position.z-d)*rt(B.a)*se>0)&&(U.f+=se*A*(ul(j)?7:10)),U.f>B.d||U.f<0){let Re=se>0?B.u:B.x,Ce=se>0?B.v:B.z,Ie=null,Fe=-2;for(let{t:me}of ie.search({minX:Re,minY:Ce,maxX:Re,maxY:Ce})){if(me===B||me.w<8)continue;let Xe=me.x===Re&&me.z===Ce?1:me.u===Re&&me.v===Ce&&me.one!="yes"?-1:0;if(!Xe)continue;let ft=rt(me.a-B.a)*se*Xe+(B.n===me.n?.3:0);ft>Fe&&(Fe=ft,Ie=me,U.dir=Xe)}if(!Ie){U.t=null,z.visible=!1;continue}U.t=B=Ie,se=U.dir,U.f=se>0?0:B.d}let Se=se*jn(2.4,B.w/4);if(z.position.set(B.x+nt(B.a)*U.f+Se*rt(B.a),.025,B.z+rt(B.a)*U.f-Se*nt(B.a)),z.rotation.y=B.a+(se<0?_n:0),z.visible=!0,s)Vi.detail(z,cn(r.position.x-z.position.x,r.position.z-z.position.z)),Vi.roll(z,A);else if(e){let Re=j%5,Ce=cn(x-z.position.x,d-z.position.z),Ie=Ku[Re]&&Ce<Hn.traffic+(U.close?4:0);U.close=!!Ie,z.children[0].geometry=Ie?Ku[Re]:E1[Re],z.children[1].visible=Ce<75}}}function Yp(){w||(w=d0(new AudioContext)),b=!b,w.enable(!b),at("#sound").setAttribute("aria-pressed",String(!b)),at("#wave").setAttribute("d",b?"M17 10L22 15M22 10L17 15":"M17 9Q20 12 17 15M20 6Q25 12 20 18")}let mo=at("dialog");function Ta(){at("#bench").textContent=Ra>2?ks+" FPS \xB7 "+Qu():"Measuring frame time\u2026",rs.stop(),R=!0,M={},w?.enable(!1),mo.showModal()}mo.onclose=()=>{R=!1,Ea=0,Aa=fr=performance.now(),J.reset(fr),b||w?.enable(!0)},document.addEventListener("visibilitychange",()=>{document.hidden&&!R&&Z&&Ta()}),at("#pause").onclick=Ta,at("#resume").onclick=()=>mo.close(),at("#reset").onclick=()=>{if(cn(x-g[1],d-g[2])>220){location.reload();return}we(),mo.close()},at("#cam").onclick=()=>{S=(S+1)%3,at("#cam").title=["Chase","Wide chase","Cockpit"][S]},at("#sound").onclick=Yp,onkeydown=A=>{R||(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(A.code)&&A.preventDefault(),fe(),M[A.code]=1,!A.repeat&&((A.code=="Escape"||A.code=="KeyP")&&(A.preventDefault(),Ta()),A.code=="KeyF"&&Kp(),A.code=="KeyR"&&we(),A.code=="KeyC"&&at("#cam").click(),A.code=="KeyM"&&Yp()))},onkeyup=A=>{fe(),delete M[A.code]},onblur=()=>{M={},!R&&Z&&Ta()};for(let A of document.querySelectorAll("[data-key]"))A.onpointerdown=U=>{fe(),A.setPointerCapture(U.pointerId),M[A.dataset.key]=1},A.onlostpointercapture=()=>{fe(),delete M[A.dataset.key]};at("#change").onclick=()=>location.reload(),at("#mode").textContent=h+" \xB7 "+g[0]+" \xB7 "+(e?"3D":"Lightweight");let Zp=Wu.map(([A])=>{let U=new Image;return U.src=A+"Rear.webp",U}),$u=new Map;function L1(A,U){let z=A+U;if(!$u.has(z)){let j=document.createElement("canvas");j.width=160,j.height=48*U;let B=j.getContext("2d");B.fillStyle=A,B.fillRect(0,0,160,48*U),ze[1]&&(B.globalAlpha=.32,B.drawImage(ze[1],0,0,160,48*U),B.globalAlpha=1),B.fillStyle="#1112",B.fillRect(126,0,34,48*U);for(let se=0;se<U;se++)for(let he=0;he<4;he++){let Se=13+32*he,Re=48*se+7;B.fillStyle="#26384b",B.fillRect(Se,Re,26,32),B.fillStyle="#7fa2af",B.fillRect(Se+2,Re+3,22,19),B.fillStyle="#a3c3cd",B.fillRect(Se+2,Re+4,22,7),B.fillStyle="#516677",B.fillRect(Se+12,Re,2,31),B.fillStyle="#0003",B.fillRect(Se-2,Re+32,30,3)}if(et.image)for(let se=0;se<U;se++){let he=se===U-1?3:A.charCodeAt(2)%3;B.drawImage(et.image,0,he*256,1024,256,0,se*48,160,48)}$u.set(z,j)}return $u.get(z)}let pl=document.createElement("canvas");if(pl.width=260,pl.height=380,!e){let A=pl.getContext("2d");A.translate(130,95),A.fillStyle="#755439",A.fillRect(-5,0,10,285);for(let U=0;U<17;U++){let z=U%2?1:-1;A.save(),A.scale(z,1),A.rotate(U%8*.246-.92);let j=78+25*nt(U*3);A.fillStyle=["#1e5e36","#478b3e","#629b39"][U%3],A.beginPath(),A.moveTo(0,0),A.quadraticCurveTo(j*.6,-38,j,39),A.quadraticCurveTo(j*.58,-7,0,0),A.fill();for(let B=1;B<9;B++){let se=B/10;A.fillRect(j*se,62*se*se-25*se,2,11*(1-se))}A.restore()}}let Ju,bS;function D1(){let A=at("#view").getContext("2d",{alpha:!1,desynchronized:!0}),U=innerWidth,z=innerHeight,j=z/(2*Math.tan(L.fov*_n/360)),B=z*(.345+F.pitch*.18),se=rt(v),he=nt(v),Se=L.height,Re=L.distance,Ce=x+he*Re,Ie=d+se*Re;A.setTransform(A.canvas.width/U,0,0,A.canvas.height/z,0,0);let Fe=j*_n*2,me=(v/_n/2%1+1)%1*Fe;for(let De=-1;De<=1;De++){let yt=me+De*Fe,bt=ns(0,yt),wt=jn(U,yt+Fe);wt>bt&&A.drawImage(te.image,(bt-yt)/Fe*te.image.width,te.image.height*(.5-B*2/Fe),(wt-bt)/Fe*te.image.width,B*2/Fe*te.image.height,bt,0,wt-bt+.4,B+1)}function Xe(De,yt,bt,wt,Vt){A.fillStyle=Vt,A.fillRect(De,yt,bt,wt)}if(!Ju){let De=document.createElement("canvas");De.width=256,De.height=128;let yt=De.getContext("2d");yt.fillStyle="#545b62",yt.fillRect(0,0,256,128),yt.globalAlpha=.6,yt.drawImage(Ye.image,0,0,256,128),Ju=A.createPattern(De,"repeat")}Xe(0,B,U,z,"#99ad70");function ft(De,yt){return[(De-Ce)*se-(yt-Ie)*he,(Ce-De)*he+(Ie-yt)*se]}function _t(De,yt){let bt=De.map(Vt=>ft(...Vt)),wt=[];for(let Vt=0;Vt<bt.length;Vt++){let[Ht,Wt]=bt[Vt],[Pt,zs]=bt[(Vt+1)%bt.length];Wt>=.6&&wt.push([Ht,Wt]),Wt>=.6!=zs>=.6&&wt.push([Ht+(Pt-Ht)*(.6-Wt)/(zs-Wt),.6])}if(wt.length){A.fillStyle=yt,A.beginPath();for(let[Vt,Ht]of wt)A.lineTo(U/2+Vt*j/Ht,B+Se*j/Ht);A.closePath(),A.fill()}}if(ve(d)>x-500)for(let De=Math.floor(d/10)*10-260;De<d+260;De+=10)_t([[ve(De)+4,De],[-9e3,De],[-9e3,De+10],[ve(De+10)+4,De+10]],"#19a9bc");for(let De of ke)_t(De.p,De.k=="g"?"#689948":"#28969f");for(let De of Te)for(let yt of[-1,1])_t([[De.x+yt,De.z],[De.x+yt+.16,De.z],[De.u+yt+.16,De.v],[De.u+yt,De.v]],"#544739");for(let De of Me){let Vt=function(Ht,Wt,Pt,zs,O1){let vl=(c0,l0)=>[De.x+bt*c0+wt*l0,De.z-wt*c0+bt*l0];_t([vl(Wt-Ht/2,Pt),vl(Wt+Ht/2,Pt),vl(Wt+Ht/2,Pt+zs),vl(Wt-Ht/2,Pt+zs)],O1)},yt=(Ce-De.x)*he+(Ie-De.z)*se;if(yt<-De.d-12||yt>164+De.d||Ot((Ce-De.x)*se-(Ie-De.z)*he)>ns(0,yt)*U/j*.5+2*De.d+16||jn(De.z,De.v)>d+260||ns(De.z,De.v)<d-260||jn(De.x,De.u)>x+260||ns(De.x,De.u)<x-260)continue;let bt=rt(De.a),wt=nt(De.a);if(Vt(De.w+3,0,0,De.d,"#cfbfa5"),Vt(De.w,0,-.35,De.d+.7,yt<45?Ju:"#575d61"),De.w>8){for(let Ht of[-1,1])if(Vt(.13,Ht*(De.w/2-.3),0,De.d,"#ffd259"),Vt(.09,Ht*.12,0,De.d,"#fff4ce"),De.w>12)for(let Wt=0;Wt<De.d;Wt+=7)Vt(.13,Ht*De.w*.25,Wt,jn(3,De.d-Wt),"#fff")}}let It=[];function Ct([De,yt,bt,wt,Vt,Ht]){let[Wt,Pt]=ft(De,yt);Pt>1&&Pt<(bt>=3&&bt<5?2900:180)&&Ot(Wt)<Pt*U/j*.5+12&&It.push([Pt,U/2+Wt*j/Pt,bt,wt,Vt,Ht])}po.forEach(Ct);for(let De of Ee)Ot(De[0]-x)<195&&Ot(De[1]-d)<195&&Ct(De);Ct([437,-4083,3,350]),Ct([-1160,-4674,4,154]),Ct([-1087,-4674,4,154]),fo.forEach(({m:De,dir:yt},bt)=>De.visible&&Ct([De.position.x,De.position.z,2,rt(De.rotation.y-v)>0?1:-1,["#ecc457","#b93333","#dfe2e3","#2d76a7"][bt%4],bt]));for(let[De,yt,bt,wt,Vt,Ht]of It.sort((Wt,Pt)=>Pt[0]-Wt[0])){let Wt=j/De;if(A.save(),A.translate(yt,B+Se*Wt),A.scale(Wt,Wt),A.globalAlpha=bt>=3?ll(1-De/3400,.15,1):ll((185-De)/105,.07,1),!bt)A.drawImage(L1(Vt,wt),-5,-wt*3,10,wt*3),Ht&&A.drawImage((gt[Je.indexOf(Ht)]||Sn[ht.findIndex(Pt=>Pt[0]===Ht)]).map.image,-5,-4.4,10,2.15);else if(bt==1)A.fillStyle="#15223944",A.beginPath(),A.ellipse(2.4,0,3.8,.27,-.045,0,_n*2),A.fill(),A.drawImage(pl,-4.2,-wt-2.6,8.4,wt+2.6);else if(bt===5){Xe(-.22,-1.44,.44,.7,Vt),Xe(-.14,-1.76,.28,.34,"#81462d"),Xe(-.15,-1.81,.3,.12,"#202029");for(let Pt of[-1,1])Xe(Pt*(.12+wt*.13)-.075,-.78,.15,.79,"#213145")}else if(bt===6){Xe(-.06,-4,.12,4,"#32373a"),Xe(-.3,-4.42,.6,1.45,"#171a20");for(let Pt=0;Pt<3;Pt++)A.fillStyle=Pt===wt?["#ff2929","#ffc01c","#19ff78"][Pt]:"#383838",A.beginPath(),A.arc(0,-4.18+Pt*.45,.177,0,7),A.fill()}else if(bt===7){let Pt=3+12*Ot(nt(wt-v));Xe(-Pt/2,-3.58,Pt,3.15,"#943326"),Xe(-Pt/2,-3,Pt,1.18,"#f1cf91");for(let zs=0;zs<7;zs++)Xe(-Pt/2+(zs+.1)*Pt/7,-2.9,Pt*.115,.93,"#273944");Xe(-Pt/2,-.49,Pt,.41,"#262629")}else if(bt==3)Xe(-8,-282,16,282,"#42a385"),Xe(-2,-350,4,90,"#c6cccc"),A.fillStyle="#e75094",A.beginPath(),A.ellipse(0,-237,25,30,0,0,7),A.fill(),Xe(-24,-248,48,4,"#ffbc7c");else if(bt==4){Xe(-29,-154,58,154,"#486998");for(let Pt=0;Pt<40;Pt++)Xe(-29,-154+3.85*Pt,58,1,"#92aaba")}else if(wt<0&&Zp[Ht%2].naturalWidth)A.drawImage(Zp[Ht%2],-1,-1.65,2,1.65);else{Xe(-1,-.32,2,.32,"#242734"),Xe(-1,-1,2,.78,Vt),Xe(-.8,-1.55,1.6,.64,Vt),Xe(-.73,-1.48,1.46,.48,"#283644");for(let Pt of[-.9,.5])Xe(Pt,-.84,.4,.18,wt==1?"#fff":"#ff3322")}A.restore()}let Nt=A.createLinearGradient(0,B-55,0,B+75);if(Nt.addColorStop(0,"#e5f7ff00"),Nt.addColorStop(.42,"#d5efff9a"),Nt.addColorStop(1,"#ffffff00"),Xe(0,B-55,U,130,Nt),S!==2&&T.naturalWidth){let De=z*(S?.225:.32),yt=De*T.naturalWidth/T.naturalHeight;A.save(),A.translate(U/2,z*.87),A.rotate(-F.bank),A.fillStyle="#10102195",A.beginPath(),A.ellipse(0,-De*.028,yt*.61,De*.086,0,0,7),A.fill(),A.drawImage(T,-yt/2,-De,yt,De),A.restore()}let Kt=matchMedia("(pointer:coarse),(max-width:900px)").matches,St=Kt?67:86,Ut=z-St-(Kt?125:34),jt=30+St,Bn=U-jt;A.save();function Gi(De,yt,bt=0,wt=_n*2){A.beginPath(),A.arc(De,Ut,yt,bt,wt)}Gi(jt,St),A.clip(),A.drawImage(gl,30,Ut-St,St*2,St*2),A.strokeStyle="#fff",A.lineWidth=7,A.stroke(),A.restore(),A.save(),Gi(Bn,St),A.fillStyle="#0d1c2dee",A.fill(),A.strokeStyle="#596573",A.lineWidth=7,A.lineCap="round",Gi(Bn,St-10,_n*.75,_n*2.25),A.stroke(),A.strokeStyle="#ffd047",Gi(Bn,St-10,_n*.75,_n*(.75+1.5*Ot(_)/u+.002)),A.stroke(),A.fillStyle="white",A.textAlign="center",A.font="bold italic "+St*.68+"px Arial",A.fillText(Math.round(Ot(_)*3.6),Bn,Ut+6),A.font="bold 13px Arial",A.fillText("KM/H",Bn,Ut+25),Xe(Bn-17,Ut+St*.44,34,22,"#ffd047"),A.fillStyle="#102030",A.fillText(ef,Bn,Ut+St*.44+16),A.restore()}function Kp(){let A=at("#perf");A.hidden=!A.hidden,A.hidden||(A.textContent=Ra>2?ks+" FPS \xB7 "+Qu():"Measuring frame time\u2026"),at("#fps").textContent=A.hidden?"Show performance":"Hide performance"}at("#fps").onclick=()=>{Kp(),mo.close()};let Aa=0,Ea=0,ks=0,ml=new Float32Array(240),Ra=0,jp=0,$p=0;function Qu(){let A=ml.slice(0,Math.min(Ra,ml.length)).sort();return"P95 "+Math.round(A[Math.max(0,Math.ceil(A.length*.95)-1)]||0)+" ms \xB7 "+(e?jp+" draws \xB7 "+Math.round($p/1e3)+"k triangles":"Canvas")}let fr=performance.now(),Jp=-1,MS=0,SS=0,gl=e?at("#map"):document.createElement("canvas");gl.width=gl.height=380;let Zt=gl.getContext("2d",{alpha:!1,willReadFrequently:!0}),Qp=1/0,e0=1/0,t0=1/0,n0=-1,ef="";if(!e)for(let A of["#shade","#map",".meter"])at(A).style.display="none";function N1(){let A=Math.round(Ot(_)*3.6),U=_<-.1?"R":_>.1?"D":"N";if(e&&A!==n0&&(at("#speed").textContent=A,at("#bar").setAttribute("stroke-dasharray",1+Ot(_)*258/u+" 346"),n0=A),U!==ef&&(e&&(at("#gear").textContent=U),ef=U),cn(x-Qp,d-e0)<1.1&&Ot(p-t0)<.025)return;Qp=x,e0=d,t0=p;let z=I(x,d).R?.n||g[0];at("#name").textContent!==z&&(at("#name").textContent=z),Zt.save(),Zt.fillStyle="#283c46",Zt.fillRect(0,0,380,380),Zt.translate(190,190),Zt.rotate(p),Zt.scale(1.23,1.23),Zt.translate(-x,-d),Zt.fillStyle="#168bae",Zt.beginPath(),Zt.moveTo(x-1300,d-350);for(let B=d-350;B<=d+350;B+=10)Zt.lineTo(ve(B),B);Zt.lineTo(x-1300,d+350),Zt.fill();let j=I(x,d).R?.n;Zt.lineCap="round";for(let B of Me)Ot(B.x-x)>250||Ot(B.z-d)>250||(Zt.strokeStyle=B.n===j?"#ffd344":"#93a4a9",Zt.lineWidth=B.w,Zt.beginPath(),Zt.moveTo(B.x,B.z),Zt.lineTo(B.u,B.v),Zt.stroke());Zt.restore(),Zt.fillStyle="white",Zt.strokeStyle="#13202e",Zt.lineWidth=6,Zt.beginPath(),Zt.moveTo(190,155),Zt.lineTo(215,216),Zt.lineTo(190,205),Zt.lineTo(165,216),Zt.closePath(),Zt.fill(),Zt.stroke()}let go=document.createElement("canvas");go.style.cssText="position:fixed;pointer-events:none;bottom:0;left:0;width:100%;height:34%;display:none",at("#shade").before(go),go.width=1440,go.height=330;let U1=go.getContext("2d"),i0="";function F1(){let A=S===2;if(dn.visible=!A,go.style.display=A?"block":"none",!A)return;let U=Math.round(Ot(_)*3.6),z=[U,Math.round(y*24),P.gear,Math.sign(_)].join();if(i0===z)return;i0=z;let j=U1;j.clearRect(0,0,1440,330);function B(Ce,Ie,Fe){j.lineCap="round",j.strokeStyle=Fe,j.lineWidth=Ie,j.beginPath();for(let[me,Xe]of Ce)j.lineTo(me,Xe);j.stroke()}function se(Ce,Ie,Fe,me,Xe,ft){j.beginPath(),j.roundRect(Ce,Ie,Fe,me,Xe),j.fillStyle=ft,j.fill()}function he(Ce,Ie,Fe,me,Xe){j.fillStyle=Xe,j.textAlign="center",j.font="bold "+me+"px Arial",j.fillText(Ce,Ie,Fe)}let Se=["#77c9ff","#ff7359","#65e9fb","#ffce64"][vn],Re=j.createLinearGradient(0,115,0,315);if(Re.addColorStop(0,"#53616b"),Re.addColorStop(.12,"#21272d"),Re.addColorStop(1,"#090c11"),vn<2){se(-140,125,1720,320,158,Re),B([[0,185],[480,205],[1250,205],[1440,184]],5,"#9da4a6");for(let Ce of[-1,1])B([[720+Ce*580,170],[720+Ce*714,0]],52,"#252b34");se(380,160,160,91,14,"#16191d");for(let Ce=0;Ce<6;Ce++)B([[390,173+Ce*12],[530,173+Ce*12]],4,"#616974")}else{vn===3&&(se(-10,188,1470,202,55,"#941f18"),B([[5,177],[1435,177]],23,"#202226"));for(let Ce of[-1,1])B([[720,318],[720+Ce*260,220],[720+Ce*386,223]],26,"#202226"),B([[720+Ce*280,220],[720+Ce*352,75]],10,"#404550"),se(720+Ce*370-68,25,136,72,31,"#151a23"),se(720+Ce*370-61,32,122,58,25,"#85a4b3"),B([[720+Ce*315,220],[720+Ce*406,221]],37,"#101215")}se(574,126,292,177,50,Re),se(587,141,266,136,41,"#0b131b"),he(U,702,218,69,"white"),he("KM/H",701,247,15,Se),he(_<0?"R":U?"D"+P.gear:"N",796,215,25,Se),vn<2&&(j.save(),j.translate(720,320),j.rotate(-y*1.1),j.beginPath(),j.arc(0,0,212,0,_n*2),j.strokeStyle="#10141a",j.lineWidth=38,j.stroke(),B([[-202,-18],[0,9],[202,-18]],40,"#2d343b"),se(-82,-52,164,112,38,"#15191d"),he(vn?"SUZUKI":"KIA",0,-12,21,"#dbdfe3"),j.restore())}let rs=p0({pause:()=>R?mo.close():Ta(),paused:()=>R,camera:()=>at("#cam").click(),reset:we});function B1(A){O=x,Y=d,k=p,ne=v;let U=_;C+=A,++ge%2===0&&P1(A*2);let z=M.KeyW||M.ArrowUp||rs.gas,j=M.KeyS||M.ArrowDown||rs.brake,B=(M.KeyA||M.ArrowLeft||0)-(M.KeyD||M.ArrowRight||0),se=m0(P,A,_,y,z,j,B||rs.steer,M.Space||rs.hand,u,f,m,vn);_=se.v,y=se.turn,p+=se.rate*A;let he=x-nt(p-P.slip)*_*A,Se=d-rt(p-P.slip)*_*A,Re=I(he,Se);if(!Re.R||Re.best>4)rs.hit(_),_*=-.28,p+=Math.sign(y||1)*A*.9;else if(Re.best>.52){let Ce=he-Re.X,Ie=Se-Re.Z,Fe=(Re.best-.49)/cn(Ce,Ie);x=he-Ce*Fe,d=Se-Ie*Fe,_*=Math.exp(-A*4)}else x=he,d=Se;for(let Ce of fo)if(Ce.m.visible){let Ie=x-Ce.m.position.x,Fe=d-Ce.m.position.z,me=Ce.m.rotation.y;Ot(Ie*rt(me)-Fe*nt(me))<(vn==2?1.17:1.64)&&Ot(Ie*nt(me)+Fe*rt(me))<(ul(Ce.slot)?5.7:3.5)&&(Ie*nt(p)+Fe*rt(p))*_>0&&(x+=nt(p)*_*A,d+=rt(p)*_*A,rs.hit(_),_*=-.28)}u0(F,A,_,(_-U)/A,se.rate,j||M.Space||rs.hand?0:z,vn),v+=(p-v)*(1-Math.exp(-A*(S===2?24:8))),w&&!b&&ge%4===0&&w.update(vn,_,u,P,F.load,S)}for(;je.length;){let A=performance.now()+6;do Os();while(je.length&&performance.now()<A);je.length&&e&&await new Promise(U=>requestAnimationFrame(U))}s&&(le.movers=[dn,ss,...Ma.shades,...fo.map(A=>A.m),...ju],await le.warm());let tf=0,s0=99,r0=-1,nf=0,xl=0,xo=0,Ca=!1,_l=at("#quality"),Er=e;Er&&(_l.textContent="Graphics \xB7 Full"),_l.hidden=!e;function o0(){Ca=!1,t.shadowMap.enabled=!0,s||(n.fog.density=.00415),Object.assign(Hn,{mid:320,props:155,traffic:22}),xl=xo=0,tf=0}_l.onclick=()=>{Er=!Er,_l.textContent=Er?"Graphics \xB7 Full":"Graphics \xB7 Auto",o0(),a=o,c(),le?.setScale(1),Ra=0};function a0(A){let U=performance.now();if(requestAnimationFrame(a0),document.hidden)return;let z=fe();if(rs.read(),R)return;A>fr&&(ml[Ra++%ml.length]=A-fr),fr=A,zt.value=C,rs.feedback(A,Ot(_)/u,P.delay>0,Ot(P.slip)>.09),Ot(_)>1&&!at("#hint").style.opacity&&(at("#hint").style.opacity=0);let j=O+(x-O)*z,B=Y+(d-Y)*z,se=ne+(v-ne)*z;if(dn.position.set(j,.014,B),dn.rotation.y=k+(p-k)*z,is.rotation.set(F.pitch,0,F.bank,"YXZ"),is.position.y=F.lift,zi.rotation.z=vn===2?F.bank:0,dn.visible=S!==2,Os(),I1(),F1(),L=af(F,S,vn),Ot(r.fov-L.fov)>.01&&(r.fov=L.fov,r.updateProjectionMatrix()),r.position.set(j+L.distance*nt(se),L.height,B+L.distance*rt(se)),r.lookAt(j-8*nt(se),L.aim,B-8*rt(se)),r.rotateZ(F.bank*(S===2?.22:.05)),e&&(C>=tf||Ot(s0-v)>.08||r0!==S)&&(ho(),tf=C+.1,s0=v,r0=S),s?le.aim(x,d,v):(ue.target.position.set(x,0,d),ue.position.set(x-45,62,d+28)),C-Jp>.125&&(N1(),Jp=C,e&&!s))for(let he of Wn.children){let Se=cn(he.position.x-x,he.position.z-d);he.visible=Se<2950,he.visible&&he.material.color.copy(he.userData.tint).lerp(n.fog.color,jn(.86,Se/3e3))}if(A-Aa>=1e3){ks=Math.round(Ea*1e3/(A-Aa));let he=Math.round(nf/ns(1,Ea));nf=0,Ea=0,Aa=A,at("#perf").hidden||(at("#perf").textContent=ks+" FPS  \xB7  "+he+" ms JS  \xB7  "+E.downloads+" map files  \xB7  "+Qu()),s?!Er&&!document.hidden&&le.pace(ks):e&&!Er&&(xl=ks<20&&a<=.74?xl+1:0,xo=ks>48?xo+1:0,xl>=2&&!Ca?(Ca=!0,t.shadowMap.enabled=!1,n.fog.density=.006,Object.assign(Hn,{mid:270,props:116,traffic:14}),a=.62,c()):Ca&&xo>=6?(o0(),a=jn(o,.78),c()):!Ca&&xo>=6&&a<o&&(a=jn(o,a+.1),c(),xo=0)),!s&&!Er&&ks>0&&ks<31&&a>(e?.74:.51)&&(a=ns(e?.7:.5,a*.78),c())}Ea++,s?le.render(S===2?null:Yu):t.render(n,r),e&&(jp=t.info.render.calls,$p=t.info.render.triangles),nf+=performance.now()-U}Aa=fr=performance.now(),J.reset(fr),Z=!0,setInterval(()=>{!R&&!document.hidden&&(fe(),rs.read())},1e3/60),a0(fr),at("#load").hidden=!0}})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
