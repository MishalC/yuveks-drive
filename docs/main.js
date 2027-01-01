(()=>{var ng=Object.defineProperty;var ig=(i,e)=>{for(var t in e)ng(i,t,{get:e[t],enumerable:!0})};function Yd(i){let e=0,t=0;return{reset(n){e=n,t=0},advance(n){if(n<e)return t%1;t+=(n-e)*120/1e3,e=n;let s=Math.min(240,Math.floor(t+1e-8));t=Math.max(0,t-s);for(let r=0;r<s;r++)i(1/120);return Math.min(1,t)}}}var qh=(i,e,t)=>Math.min(t,Math.max(e,i)),Yh=(i,e,t)=>i+(e-i)*t;function Zh(){return{pitch:0,dp:0,bank:0,db:0,lift:0,dl:0,zoom:0,surge:0,load:0}}var sg=[.0038,.0041,.005,.0046],rg=[-.006,-.005,.075,-.007],og=[12,14,17,12];function Zd(i,e,t,n,s,r,o){let a=Math.abs(t),l=og[o],c=qh(n,-11,11),h=c*sg[o],u=qh(t*s*rg[o],o===2?-.55:-.095,o===2?.55:.095);i.dp+=(l*l*(h-i.pitch)-1.48*l*i.dp)*e,i.pitch+=i.dp*e,i.db+=(l*l*(u-i.bank)-1.65*l*i.db)*e,i.bank+=i.db*e;let f=-Math.abs(c)*.0015-Math.abs(u)*.055;i.dl+=(l*l*(f-i.lift)-1.35*l*i.dl)*e,i.lift+=i.dl*e,i.surge=Yh(i.surge,qh(c*Math.sign(t)/8,-1,1),1-Math.exp(-4*e)),i.load=Yh(i.load,r,1-Math.exp(-10*e)),i.zoom=Yh(i.zoom,Math.min(11,a*.42)+i.surge*1.6,1-Math.exp(-3*e))}function Kh(i,e,t){let n=e===2,s=e===1,r=n?-.45:s?10:(t<2?6.25:5.05)+.22*i.surge,o=n?[1.58,1.34,1.57,1.52][t]:s?5.1:[2.34,2.04,2.08,2.29][t];return{distance:r,height:o+i.lift*.65-i.pitch*(n?.08:.6),aim:(n?o-.34:s?-1.2:.22)+i.pitch*(n?2:1.2),fov:(n?65:s?59:60)+i.zoom*(n?.55:s?.7:1)}}var Kd=[32,27,44,22],ag=[113,133,198,86],lg=[.32,.42,1,.85];function cg(i,e,t,n,s,r){let o=Math.min(1,Math.abs(e)/t),a=Math.min(1,o/[1,.255,.46,.66,.85,1.05][n.gear]),l=n.delay>0,c=Kd[i]+(ag[i]-Kd[i])*a+s*5,h=Math.min(1,Math.abs(e)/30);return{hz:c,cutoff:300+c*3.5+s*680,engine:(.035+.045*s+.018*a)*(l?.48:1)*(r===2?.83:1),wind:lg[i]*h**1.45*(r===2&&i<2?.55:1)*.22,airHz:330+h*1480}}function Jd(i){let e=i.createGain(),t=i.createGain(),n=i.createGain(),s=i.createBiquadFilter(),r=i.createBiquadFilter();for(let f of[e,t,n])f.gain.value=0;e.connect(i.destination),s.type="lowpass",s.Q.value=.55,s.connect(t).connect(e),r.type="bandpass",r.Q.value=.65,r.connect(n).connect(e);let o=[["triangle",1,.78],["sawtooth",2,.32],["sine",.5,.5]].map(([f,m,g])=>{let x=i.createOscillator(),d=i.createGain();return x.type=f,d.gain.value=g,x.connect(d).connect(s),x.start(),{osc:x,mul:m}}),a=i.createBufferSource(),l=i.createBuffer(1,i.sampleRate*2,i.sampleRate),c=l.getChannelData(0);for(let f=0;f<c.length;f++)c[f]=Math.random()*2-1;a.buffer=l,a.loop=!0,a.connect(r),a.start();let h=-1;function u(f,m,g){f.setTargetAtTime(m,i.currentTime,g)}return{enable(f){f&&i.resume(),u(e.gain,f?.88:0,.012)},update(f,m,g,x,d,p){if(i.currentTime-h<.025)return;h=i.currentTime;let y=cg(f,m,g,x,d,p);for(let{osc:v,mul:_}of o)u(v.frequency,y.hz*_,.048);u(s.frequency,y.cutoff,.06),u(t.gain,y.engine,.032),u(r.frequency,y.airHz,.16),u(n.gain,y.wind,.19)}}}function $d({pause:i,camera:e,reset:t,paused:n}){let s=document.querySelector("#adaptive"),r=document.querySelector("#padStatus"),o=null,a=null,l=0,c=0,h="",u=!1,f=null,m=0,g={gas:0,brake:0,steer:0,hand:!1,read:y,feedback:v,stop:d,hit:_=>m=Math.max(m,Math.min(1,Math.abs(_)/13))};s.hidden=!navigator.hid;function x(){g.gas=g.brake=g.steer=0,g.hand=!1}function d(){x(),m=0,h="",a?.vibrationActuator?.reset?.()?.catch(()=>{}),p(0,0)}async function p(_,A){if(!o?.opened)return;let S=new Uint8Array(47);if(S[0]=12,_&&S.set([1,40,_],10),A&&S.set([1,55,A],21),f=S,!u){u=!0;try{for(;f&&o?.opened;){let T=f;f=null,await o.sendReport(2,T)}}catch{r.textContent="Trigger output unavailable. Disconnect and reconnect the pad.",o=null,s.textContent="Enable USB triggers"}finally{u=!1}}}s.onclick=async()=>{if(o){await p(0,0),await o?.close().catch(()=>{}),o=null,s.textContent="Enable USB triggers",r.textContent="Adaptive triggers off";return}try{let[_]=await navigator.hid.requestDevice({filters:[{vendorId:1356,productId:3302}]});if(!_)return;if(!_.collections.some(A=>A.outputReports?.some(S=>S.reportId===2)))throw Error();await _.open(),o=_,h="",s.textContent="Disable USB triggers",r.textContent="USB triggers connected. Resume to feel resistance."}catch{r.textContent="USB triggers unavailable. Try a wired DualSense in desktop Chrome or Edge."}},navigator.hid?.addEventListener("disconnect",_=>{_.device===o&&(o=null,s.textContent="Enable USB triggers",r.textContent="USB disconnected")}),window.addEventListener("pagehide",d),window.addEventListener("blur",d),document.addEventListener?.("visibilitychange",()=>{document.hidden&&d()});function y(){let _;try{let M=navigator.getGamepads?.();for(let P=0;P<(M?.length||0);P++)if(M[P]?.connected&&M[P].mapping==="standard"){_=M[P];break}}catch{a&&d(),a=null;return}if(!_||!document.hasFocus()||document.hidden){a&&d(),a=null,l=0;return}a=_;let A=M=>_.buttons[M]?.pressed,S=M=>Math.max(0,Math.min(1,((_.buttons[M]?.value||0)-.04)/.96)),T=(A(9)?1:0)|(A(3)?2:0)|(A(2)?4:0),C=T&~l;if(l=T,C&1){i();return}if(n())return;C&2&&e(),C&4&&t();let w=_.axes[0]||0;g.steer=-Math.sign(w)*Math.pow(Math.max(0,(Math.abs(w)-.12)/.88),1.35),g.gas=S(7),g.brake=S(6),g.hand=A(5)||A(0)}function v(_,A,S,T){if(!a||_<c)return;if(c=_+95,o&&/054c|dualsense|wireless controller/i.test(a.id)){let M=S?68:18+Math.round(A*5)*5,P=38+Math.round(g.brake*4)*13,B=M+":"+P;h!==B&&(h=B,p(M,P))}let C=Math.max(m,S?.28:0,T?.34:0,g.brake*A*.24),w=a.vibrationActuator;if(w?.playEffect&&C>.05)try{w.playEffect("dual-rumble",{duration:m?155:92,startDelay:0,strongMagnitude:C,weakMagnitude:Math.min(1,C*1.3)})?.catch(()=>{})}catch{}m=0}return g}function Jh(){return{gear:1,delay:0,spring:0,slip:0,roll:0}}function jd(i,e,t,n,s,r,o,a,l,c,h,u){let f=Math.abs(t),m=[0,.255,.46,.66,.85,1.05],g=[6,7,10,8][u];i.delay=Math.max(0,i.delay-e);let x=(l*m[i.gear]-t)/(l*(m[i.gear]-m[i.gear-1]));i.delay||(x<.1&&i.gear<5?(i.gear++,i.delay=.13):x>1.18&&i.gear>1&&(i.gear--,i.delay=.09));let d=a&&t>5&&u!==2;i.spring+=((o-n)*210-i.spring*25)*e,n+=i.spring*e;let p=d?n*.52:0;i.slip+=(p-i.slip)*(1-Math.exp(-e*(d?4:g))),a||!s&&!r?t=Math.sign(t)*Math.max(0,f-e*(a?d&&Math.abs(n)>.2?5:11:.95+.004*t*t)):r?t=Math.max(-5,t-e*r*(t>0?10:3)):t=Math.min(l,t+e*s*(t<0?10:i.delay?0:c*(.68+.42*Math.max(0,x))/(1+.12*(i.gear-1))));let y=(n*(d?1.4:1)-.52*i.slip)*t*h/(1+.165*f+.006*f*f);return i.roll+=(y*(u===2?.38:-.065)-i.roll)*(1-Math.exp(-e*6)),{v:t,turn:n,rate:y}}var zp=0,ku=1,Hp=2;var zu=1,Mc=2,qi=3,Ri=0,Hn=1,wn=2,ms=0,Ys=1,Hu=2,Vu=3,Gu=4,Vp=5,Ps=100,Gp=101,Wp=102,Xp=103,qp=104,Yp=200,Zp=201,Kp=202,Jp=203,Jl=204,$l=205,$p=206,jp=207,Qp=208,e0=209,t0=210,n0=211,i0=212,s0=213,r0=214,Sc=0,bc=1,Ac=2,Zs=3,wc=4,Tc=5,Ec=6,Rc=7,Cc=0,o0=1,a0=2,gs=0,l0=1,c0=2,h0=3,u0=4,f0=5,d0=6,p0=7,wu="attached",m0="detached",Wu=300,ar=301,lr=302,ro=303,Ic=304,Oa=306,zi=1e3,Bi=1001,Wr=1002,Cn=1003,Pc=1004;var cr=1005;var kn=1006,oo=1007;var Pi=1008;var Yi=1009,Xu=1010,qu=1011,ao=1012,Lc=1013,Fs=1014,mi=1015,lo=1016,Dc=1017,Nc=1018,co=1020,Yu=35902,Zu=1021,Ku=1022,oi=1023,Ju=1024,$u=1025,Xr=1026,ho=1027,Uc=1028,Fc=1029,ju=1030,Oc=1031;var Bc=1033,Ba=33776,ka=33777,za=33778,Ha=33779,kc=35840,zc=35841,Hc=35842,Vc=35843,Gc=36196,Wc=37492,Xc=37496,qc=37808,Yc=37809,Zc=37810,Kc=37811,Jc=37812,$c=37813,jc=37814,Qc=37815,eh=37816,th=37817,nh=37818,ih=37819,sh=37820,rh=37821,Va=36492,oh=36494,ah=36495,Qu=36283,lh=36284,ch=36285,hh=36286;var Ks=2300,Js=2301,Kl=2302,Tu=2400,Eu=2401,Ru=2402,g0=2500;var ef=0,Ga=1,uo=2,x0=3200,_0=3201;var uh=0,y0=1,xs="",on="srgb",In="srgb-linear",ea="linear",Gt="srgb";var qs=7680;var Cu=519,v0=512,M0=513,S0=514,tf=515,b0=516,A0=517,w0=518,T0=519,jl=35044;var nf="300 es",ki=2e3,ta=2001;var hs=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Qd=1234567,Jo=Math.PI/180,$s=180/Math.PI;function fi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ln[i&255]+Ln[i>>8&255]+Ln[i>>16&255]+Ln[i>>24&255]+"-"+Ln[e&255]+Ln[e>>8&255]+"-"+Ln[e>>16&15|64]+Ln[e>>24&255]+"-"+Ln[t&63|128]+Ln[t>>8&255]+"-"+Ln[t>>16&255]+Ln[t>>24&255]+Ln[n&255]+Ln[n>>8&255]+Ln[n>>16&255]+Ln[n>>24&255]).toLowerCase()}function yt(i,e,t){return Math.max(e,Math.min(t,i))}function sf(i,e){return(i%e+e)%e}function hg(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function ug(i,e,t){return i!==e?(t-i)/(e-i):0}function $o(i,e,t){return(1-t)*i+t*e}function fg(i,e,t,n){return $o(i,e,1-Math.exp(-t*n))}function dg(i,e=1){return e-Math.abs(sf(i,e*2)-e)}function pg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function mg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function gg(i,e){return i+Math.floor(Math.random()*(e-i+1))}function xg(i,e){return i+Math.random()*(e-i)}function _g(i){return i*(.5-Math.random())}function yg(i){i!==void 0&&(Qd=i);let e=Qd+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function vg(i){return i*Jo}function Mg(i){return i*$s}function Sg(i){return(i&i-1)===0&&i!==0}function bg(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Ag(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function wg(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),f=o((e-n)/2),m=r((n-e)/2),g=o((n-e)/2);switch(s){case"XYX":i.set(a*h,l*u,l*f,a*c);break;case"YZY":i.set(l*f,a*h,l*u,a*c);break;case"ZXZ":i.set(l*u,l*f,a*h,a*c);break;case"XZX":i.set(a*h,l*g,l*m,a*c);break;case"YXY":i.set(l*m,a*h,l*g,a*c);break;case"ZYZ":i.set(l*g,l*m,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Ei(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Vt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Wa={DEG2RAD:Jo,RAD2DEG:$s,generateUUID:fi,clamp:yt,euclideanModulo:sf,mapLinear:hg,inverseLerp:ug,lerp:$o,damp:fg,pingpong:dg,smoothstep:pg,smootherstep:mg,randInt:gg,randFloat:xg,randFloatSpread:_g,seededRandom:yg,degToRad:vg,radToDeg:Mg,isPowerOfTwo:Sg,ceilPowerOfTwo:bg,floorPowerOfTwo:Ag,setQuaternionFromProperEuler:wg,normalize:Vt,denormalize:Ei},Pe=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(yt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(yt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},dt=class i{constructor(e,t,n,s,r,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],m=n[5],g=n[8],x=s[0],d=s[3],p=s[6],y=s[1],v=s[4],_=s[7],A=s[2],S=s[5],T=s[8];return r[0]=o*x+a*y+l*A,r[3]=o*d+a*v+l*S,r[6]=o*p+a*_+l*T,r[1]=c*x+h*y+u*A,r[4]=c*d+h*v+u*S,r[7]=c*p+h*_+u*T,r[2]=f*x+m*y+g*A,r[5]=f*d+m*v+g*S,r[8]=f*p+m*_+g*T,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,f=a*l-h*r,m=c*r-o*l,g=t*u+n*f+s*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=u*x,e[1]=(s*c-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=f*x,e[4]=(h*t-s*l)*x,e[5]=(s*r-a*t)*x,e[6]=m*x,e[7]=(n*l-c*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply($h.makeScale(e,t)),this}rotate(e){return this.premultiply($h.makeRotation(-e)),this}translate(e,t){return this.premultiply($h.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},$h=new dt;function rf(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function qr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function E0(){let i=qr("canvas");return i.style.display="block",i}var ep={};function Xa(i){i in ep||(ep[i]=!0,console.warn(i))}function R0(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function C0(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function I0(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var tp=new dt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),np=new dt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Tg(){let i={enabled:!0,workingColorSpace:In,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Gt&&(s.r=cs(s.r),s.g=cs(s.g),s.b=cs(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Gt&&(s.r=Gr(s.r),s.g=Gr(s.g),s.b=Gr(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===xs?ea:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[In]:{primaries:e,whitePoint:n,transfer:ea,toXYZ:tp,fromXYZ:np,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:on},outputColorSpaceConfig:{drawingBufferColorSpace:on}},[on]:{primaries:e,whitePoint:n,transfer:Gt,toXYZ:tp,fromXYZ:np,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:on}}}),i}var Tt=Tg();function cs(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Gr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ir,Ql=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ir===void 0&&(Ir=qr("canvas")),Ir.width=e.width,Ir.height=e.height;let s=Ir.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ir}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=qr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=cs(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(cs(t[n]/255)*255):t[n]=cs(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Eg=0,Yr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Eg++}),this.uuid=fi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(jh(s[o].image)):r.push(jh(s[o]))}else r=jh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function jh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ql.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Rg=0,_n=class i extends hs{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Bi,s=Bi,r=kn,o=Pi,a=oi,l=Yi,c=i.DEFAULT_ANISOTROPY,h=xs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Rg++}),this.uuid=fi(),this.name="",this.source=new Yr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Pe(0,0),this.repeat=new Pe(1,1),this.center=new Pe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new dt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Wu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case zi:e.x=e.x-Math.floor(e.x);break;case Bi:e.x=e.x<0?0:1;break;case Wr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case zi:e.y=e.y-Math.floor(e.y);break;case Bi:e.y=e.y<0?0:1;break;case Wr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};_n.DEFAULT_IMAGE=null;_n.DEFAULT_MAPPING=Wu;_n.DEFAULT_ANISOTROPY=1;var Ot=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],m=l[5],g=l[9],x=l[2],d=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(g-d)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(g+d)<.1&&Math.abs(c+m+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(c+1)/2,_=(m+1)/2,A=(p+1)/2,S=(h+f)/4,T=(u+x)/4,C=(g+d)/4;return v>_&&v>A?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=S/n,r=T/n):_>A?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=S/s,r=C/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=T/r,s=C/r),this.set(n,s,r,t),this}let y=Math.sqrt((d-g)*(d-g)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(d-g)/y,this.y=(u-x)/y,this.z=(f-h)/y,this.w=Math.acos((c+m+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this.z=yt(this.z,e.z,t.z),this.w=yt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this.z=yt(this.z,e,t),this.w=yt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(yt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ec=class extends hs{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Ot(0,0,e,t),this.scissorTest=!1,this.viewport=new Ot(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:kn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new _n(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Yr(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Hi=class extends ec{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},na=class extends _n{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Cn,this.minFilter=Cn,this.wrapR=Bi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var tc=class extends _n{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Cn,this.minFilter=Cn,this.wrapR=Bi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var di=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],m=r[o+1],g=r[o+2],x=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=f,e[t+1]=m,e[t+2]=g,e[t+3]=x;return}if(u!==x||l!==f||c!==m||h!==g){let d=1-a,p=l*f+c*m+h*g+u*x,y=p>=0?1:-1,v=1-p*p;if(v>Number.EPSILON){let A=Math.sqrt(v),S=Math.atan2(A,p*y);d=Math.sin(d*S)/A,a=Math.sin(a*S)/A}let _=a*y;if(l=l*d+f*_,c=c*d+m*_,h=h*d+g*_,u=u*d+x*_,d===1-a){let A=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=A,c*=A,h*=A,u*=A}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],f=r[o+1],m=r[o+2],g=r[o+3];return e[t]=a*g+h*u+l*m-c*f,e[t+1]=l*g+h*f+c*u-a*m,e[t+2]=c*g+h*m+a*f-l*u,e[t+3]=h*g-a*u-l*f-c*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),f=l(n/2),m=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*m*g,this._y=c*m*u-f*h*g,this._z=c*h*g+f*m*u,this._w=c*h*u-f*m*g;break;case"YXZ":this._x=f*h*u+c*m*g,this._y=c*m*u-f*h*g,this._z=c*h*g-f*m*u,this._w=c*h*u+f*m*g;break;case"ZXY":this._x=f*h*u-c*m*g,this._y=c*m*u+f*h*g,this._z=c*h*g+f*m*u,this._w=c*h*u-f*m*g;break;case"ZYX":this._x=f*h*u-c*m*g,this._y=c*m*u+f*h*g,this._z=c*h*g-f*m*u,this._w=c*h*u+f*m*g;break;case"YZX":this._x=f*h*u+c*m*g,this._y=c*m*u+f*h*g,this._z=c*h*g-f*m*u,this._w=c*h*u-f*m*g;break;case"XZY":this._x=f*h*u-c*m*g,this._y=c*m*u-f*h*g,this._z=c*h*g+f*m*u,this._w=c*h*u+f*m*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=n+a+u;if(f>0){let m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(h-l)*m,this._y=(r-c)*m,this._z=(o-s)*m}else if(n>a&&n>u){let m=2*Math.sqrt(1+n-a-u);this._w=(h-l)/m,this._x=.25*m,this._y=(s+o)/m,this._z=(r+c)/m}else if(a>u){let m=2*Math.sqrt(1+a-n-u);this._w=(r-c)/m,this._x=(s+o)/m,this._y=.25*m,this._z=(l+h)/m}else{let m=2*Math.sqrt(1+u-n-a);this._w=(o-s)/m,this._x=(r+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(yt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let m=1-t;return this._w=m*o+t*this._w,this._x=m*n+t*this._x,this._y=m*s+t*this._y,this._z=m*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-t)*h)/c,f=Math.sin(t*h)/c;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},F=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ip.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ip.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this.z=yt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this.z=yt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(yt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Qh.copy(this).projectOnVector(e),this.sub(Qh)}reflect(e){return this.sub(Qh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(yt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Qh=new F,ip=new di,ii=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ai.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ai.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ai.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Ai):Ai.fromBufferAttribute(r,o),Ai.applyMatrix4(e.matrixWorld),this.expandByPoint(Ai);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Sl.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Sl.copy(n.boundingBox)),Sl.applyMatrix4(e.matrixWorld),this.union(Sl)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ai),Ai.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ho),bl.subVectors(this.max,Ho),Pr.subVectors(e.a,Ho),Lr.subVectors(e.b,Ho),Dr.subVectors(e.c,Ho),bs.subVectors(Lr,Pr),As.subVectors(Dr,Lr),Vs.subVectors(Pr,Dr);let t=[0,-bs.z,bs.y,0,-As.z,As.y,0,-Vs.z,Vs.y,bs.z,0,-bs.x,As.z,0,-As.x,Vs.z,0,-Vs.x,-bs.y,bs.x,0,-As.y,As.x,0,-Vs.y,Vs.x,0];return!eu(t,Pr,Lr,Dr,bl)||(t=[1,0,0,0,1,0,0,0,1],!eu(t,Pr,Lr,Dr,bl))?!1:(Al.crossVectors(bs,As),t=[Al.x,Al.y,Al.z],eu(t,Pr,Lr,Dr,bl))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ai).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ai).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ns[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ns[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ns[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ns[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ns[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ns[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ns[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ns[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ns),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},ns=[new F,new F,new F,new F,new F,new F,new F,new F],Ai=new F,Sl=new ii,Pr=new F,Lr=new F,Dr=new F,bs=new F,As=new F,Vs=new F,Ho=new F,bl=new F,Al=new F,Gs=new F;function eu(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Gs.fromArray(i,r);let a=s.x*Math.abs(Gs.x)+s.y*Math.abs(Gs.y)+s.z*Math.abs(Gs.z),l=e.dot(Gs),c=t.dot(Gs),h=n.dot(Gs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Cg=new ii,Vo=new F,tu=new F,Nn=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Cg.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Vo.subVectors(e,this.center);let t=Vo.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Vo,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(tu.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Vo.copy(e.center).add(tu)),this.expandByPoint(Vo.copy(e.center).sub(tu))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},is=new F,nu=new F,wl=new F,ws=new F,iu=new F,Tl=new F,su=new F,js=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,is)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=is.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(is.copy(this.origin).addScaledVector(this.direction,t),is.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){nu.copy(e).add(t).multiplyScalar(.5),wl.copy(t).sub(e).normalize(),ws.copy(this.origin).sub(nu);let r=e.distanceTo(t)*.5,o=-this.direction.dot(wl),a=ws.dot(this.direction),l=-ws.dot(wl),c=ws.lengthSq(),h=Math.abs(1-o*o),u,f,m,g;if(h>0)if(u=o*l-a,f=o*a-l,g=r*h,u>=0)if(f>=-g)if(f<=g){let x=1/h;u*=x,f*=x,m=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),m=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),m=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),m=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-r,-l),r),m=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),m=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),m=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(nu).addScaledVector(wl,f),m}intersectSphere(e,t){is.subVectors(e.center,this.origin);let n=is.dot(this.direction),s=is.dot(is)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,is)!==null}intersectTriangle(e,t,n,s,r){iu.subVectors(t,e),Tl.subVectors(n,e),su.crossVectors(iu,Tl);let o=this.direction.dot(su),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ws.subVectors(this.origin,e);let l=a*this.direction.dot(Tl.crossVectors(ws,Tl));if(l<0)return null;let c=a*this.direction.dot(iu.cross(ws));if(c<0||l+c>o)return null;let h=-a*ws.dot(su);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},at=class i{constructor(e,t,n,s,r,o,a,l,c,h,u,f,m,g,x,d){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,h,u,f,m,g,x,d)}set(e,t,n,s,r,o,a,l,c,h,u,f,m,g,x,d){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=m,p[7]=g,p[11]=x,p[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Nr.setFromMatrixColumn(e,0).length(),r=1/Nr.setFromMatrixColumn(e,1).length(),o=1/Nr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=o*h,m=o*u,g=a*h,x=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=m+g*c,t[5]=f-x*c,t[9]=-a*l,t[2]=x-f*c,t[6]=g+m*c,t[10]=o*l}else if(e.order==="YXZ"){let f=l*h,m=l*u,g=c*h,x=c*u;t[0]=f+x*a,t[4]=g*a-m,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=m*a-g,t[6]=x+f*a,t[10]=o*l}else if(e.order==="ZXY"){let f=l*h,m=l*u,g=c*h,x=c*u;t[0]=f-x*a,t[4]=-o*u,t[8]=g+m*a,t[1]=m+g*a,t[5]=o*h,t[9]=x-f*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let f=o*h,m=o*u,g=a*h,x=a*u;t[0]=l*h,t[4]=g*c-m,t[8]=f*c+x,t[1]=l*u,t[5]=x*c+f,t[9]=m*c-g,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let f=o*l,m=o*c,g=a*l,x=a*c;t[0]=l*h,t[4]=x-f*u,t[8]=g*u+m,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=m*u+g,t[10]=f-x*u}else if(e.order==="XZY"){let f=o*l,m=o*c,g=a*l,x=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+x,t[5]=o*h,t[9]=m*u-g,t[2]=g*u-m,t[6]=a*h,t[10]=x*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ig,e,Pg)}lookAt(e,t,n){let s=this.elements;return ti.subVectors(e,t),ti.lengthSq()===0&&(ti.z=1),ti.normalize(),Ts.crossVectors(n,ti),Ts.lengthSq()===0&&(Math.abs(n.z)===1?ti.x+=1e-4:ti.z+=1e-4,ti.normalize(),Ts.crossVectors(n,ti)),Ts.normalize(),El.crossVectors(ti,Ts),s[0]=Ts.x,s[4]=El.x,s[8]=ti.x,s[1]=Ts.y,s[5]=El.y,s[9]=ti.y,s[2]=Ts.z,s[6]=El.z,s[10]=ti.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],m=n[13],g=n[2],x=n[6],d=n[10],p=n[14],y=n[3],v=n[7],_=n[11],A=n[15],S=s[0],T=s[4],C=s[8],w=s[12],M=s[1],P=s[5],B=s[9],V=s[13],K=s[2],se=s[6],q=s[10],pe=s[14],$=s[3],ve=s[7],j=s[11],ie=s[15];return r[0]=o*S+a*M+l*K+c*$,r[4]=o*T+a*P+l*se+c*ve,r[8]=o*C+a*B+l*q+c*j,r[12]=o*w+a*V+l*pe+c*ie,r[1]=h*S+u*M+f*K+m*$,r[5]=h*T+u*P+f*se+m*ve,r[9]=h*C+u*B+f*q+m*j,r[13]=h*w+u*V+f*pe+m*ie,r[2]=g*S+x*M+d*K+p*$,r[6]=g*T+x*P+d*se+p*ve,r[10]=g*C+x*B+d*q+p*j,r[14]=g*w+x*V+d*pe+p*ie,r[3]=y*S+v*M+_*K+A*$,r[7]=y*T+v*P+_*se+A*ve,r[11]=y*C+v*B+_*q+A*j,r[15]=y*w+v*V+_*pe+A*ie,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],m=e[14],g=e[3],x=e[7],d=e[11],p=e[15];return g*(+r*l*u-s*c*u-r*a*f+n*c*f+s*a*m-n*l*m)+x*(+t*l*m-t*c*f+r*o*f-s*o*m+s*c*h-r*l*h)+d*(+t*c*u-t*a*m-r*o*u+n*o*m+r*a*h-n*c*h)+p*(-s*a*h-t*l*u+t*a*f+s*o*u-n*o*f+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],m=e[11],g=e[12],x=e[13],d=e[14],p=e[15],y=u*d*c-x*f*c+x*l*m-a*d*m-u*l*p+a*f*p,v=g*f*c-h*d*c-g*l*m+o*d*m+h*l*p-o*f*p,_=h*x*c-g*u*c+g*a*m-o*x*m-h*a*p+o*u*p,A=g*u*l-h*x*l-g*a*f+o*x*f+h*a*d-o*u*d,S=t*y+n*v+s*_+r*A;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/S;return e[0]=y*T,e[1]=(x*f*r-u*d*r-x*s*m+n*d*m+u*s*p-n*f*p)*T,e[2]=(a*d*r-x*l*r+x*s*c-n*d*c-a*s*p+n*l*p)*T,e[3]=(u*l*r-a*f*r-u*s*c+n*f*c+a*s*m-n*l*m)*T,e[4]=v*T,e[5]=(h*d*r-g*f*r+g*s*m-t*d*m-h*s*p+t*f*p)*T,e[6]=(g*l*r-o*d*r-g*s*c+t*d*c+o*s*p-t*l*p)*T,e[7]=(o*f*r-h*l*r+h*s*c-t*f*c-o*s*m+t*l*m)*T,e[8]=_*T,e[9]=(g*u*r-h*x*r-g*n*m+t*x*m+h*n*p-t*u*p)*T,e[10]=(o*x*r-g*a*r+g*n*c-t*x*c-o*n*p+t*a*p)*T,e[11]=(h*a*r-o*u*r-h*n*c+t*u*c+o*n*m-t*a*m)*T,e[12]=A*T,e[13]=(h*x*s-g*u*s+g*n*f-t*x*f-h*n*d+t*u*d)*T,e[14]=(g*a*s-o*x*s-g*n*l+t*x*l+o*n*d-t*a*d)*T,e[15]=(o*u*s-h*a*s+h*n*l-t*u*l-o*n*f+t*a*f)*T,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,f=r*c,m=r*h,g=r*u,x=o*h,d=o*u,p=a*u,y=l*c,v=l*h,_=l*u,A=n.x,S=n.y,T=n.z;return s[0]=(1-(x+p))*A,s[1]=(m+_)*A,s[2]=(g-v)*A,s[3]=0,s[4]=(m-_)*S,s[5]=(1-(f+p))*S,s[6]=(d+y)*S,s[7]=0,s[8]=(g+v)*T,s[9]=(d-y)*T,s[10]=(1-(f+x))*T,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Nr.set(s[0],s[1],s[2]).length(),o=Nr.set(s[4],s[5],s[6]).length(),a=Nr.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],wi.copy(this);let c=1/r,h=1/o,u=1/a;return wi.elements[0]*=c,wi.elements[1]*=c,wi.elements[2]*=c,wi.elements[4]*=h,wi.elements[5]*=h,wi.elements[6]*=h,wi.elements[8]*=u,wi.elements[9]*=u,wi.elements[10]*=u,t.setFromRotationMatrix(wi),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=ki){let l=this.elements,c=2*r/(t-e),h=2*r/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s),m,g;if(a===ki)m=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===ta)m=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=ki){let l=this.elements,c=1/(t-e),h=1/(n-s),u=1/(o-r),f=(t+e)*c,m=(n+s)*h,g,x;if(a===ki)g=(o+r)*u,x=-2*u;else if(a===ta)g=r*u,x=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-m,l[2]=0,l[6]=0,l[10]=x,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Nr=new F,wi=new at,Ig=new F(0,0,0),Pg=new F(1,1,1),Ts=new F,El=new F,ti=new F,sp=new at,rp=new di,pi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(yt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-yt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(yt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,m),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-yt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(yt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-yt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return sp.makeRotationFromQuaternion(e),this.setFromRotationMatrix(sp,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return rp.setFromEuler(this),this.setFromQuaternion(rp,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};pi.DEFAULT_ORDER="XYZ";var ia=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Lg=0,op=new F,Ur=new di,ss=new at,Rl=new F,Go=new F,Dg=new F,Ng=new di,ap=new F(1,0,0),lp=new F(0,1,0),cp=new F(0,0,1),hp={type:"added"},Ug={type:"removed"},Fr={type:"childadded",child:null},ru={type:"childremoved",child:null},Zt=class i extends hs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Lg++}),this.uuid=fi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new F,t=new pi,n=new di,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new at},normalMatrix:{value:new dt}}),this.matrix=new at,this.matrixWorld=new at,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ia,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ur.setFromAxisAngle(e,t),this.quaternion.multiply(Ur),this}rotateOnWorldAxis(e,t){return Ur.setFromAxisAngle(e,t),this.quaternion.premultiply(Ur),this}rotateX(e){return this.rotateOnAxis(ap,e)}rotateY(e){return this.rotateOnAxis(lp,e)}rotateZ(e){return this.rotateOnAxis(cp,e)}translateOnAxis(e,t){return op.copy(e).applyQuaternion(this.quaternion),this.position.add(op.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ap,e)}translateY(e){return this.translateOnAxis(lp,e)}translateZ(e){return this.translateOnAxis(cp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ss.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Rl.copy(e):Rl.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Go.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ss.lookAt(Go,Rl,this.up):ss.lookAt(Rl,Go,this.up),this.quaternion.setFromRotationMatrix(ss),s&&(ss.extractRotation(s.matrixWorld),Ur.setFromRotationMatrix(ss),this.quaternion.premultiply(Ur.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(hp),Fr.child=e,this.dispatchEvent(Fr),Fr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ug),ru.child=e,this.dispatchEvent(ru),ru.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ss.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ss.multiply(e.parent.matrixWorld)),e.applyMatrix4(ss),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(hp),Fr.child=e,this.dispatchEvent(Fr),Fr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Go,e,Dg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Go,Ng,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),m=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Zt.DEFAULT_UP=new F(0,1,0);Zt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Zt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ti=new F,rs=new F,ou=new F,os=new F,Or=new F,Br=new F,up=new F,au=new F,lu=new F,cu=new F,hu=new Ot,uu=new Ot,fu=new Ot,Cs=class i{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Ti.subVectors(e,t),s.cross(Ti);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Ti.subVectors(s,t),rs.subVectors(n,t),ou.subVectors(e,t);let o=Ti.dot(Ti),a=Ti.dot(rs),l=Ti.dot(ou),c=rs.dot(rs),h=rs.dot(ou),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,m=(c*l-a*h)*f,g=(o*h-a*l)*f;return r.set(1-m-g,g,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,os)===null?!1:os.x>=0&&os.y>=0&&os.x+os.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,os)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,os.x),l.addScaledVector(o,os.y),l.addScaledVector(a,os.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return hu.setScalar(0),uu.setScalar(0),fu.setScalar(0),hu.fromBufferAttribute(e,t),uu.fromBufferAttribute(e,n),fu.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(hu,r.x),o.addScaledVector(uu,r.y),o.addScaledVector(fu,r.z),o}static isFrontFacing(e,t,n,s){return Ti.subVectors(n,t),rs.subVectors(e,t),Ti.cross(rs).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ti.subVectors(this.c,this.b),rs.subVectors(this.a,this.b),Ti.cross(rs).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Or.subVectors(s,n),Br.subVectors(r,n),au.subVectors(e,n);let l=Or.dot(au),c=Br.dot(au);if(l<=0&&c<=0)return t.copy(n);lu.subVectors(e,s);let h=Or.dot(lu),u=Br.dot(lu);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),t.copy(n).addScaledVector(Or,o);cu.subVectors(e,r);let m=Or.dot(cu),g=Br.dot(cu);if(g>=0&&m<=g)return t.copy(r);let x=m*c-l*g;if(x<=0&&c>=0&&g<=0)return a=c/(c-g),t.copy(n).addScaledVector(Br,a);let d=h*g-m*u;if(d<=0&&u-h>=0&&m-g>=0)return up.subVectors(r,s),a=(u-h)/(u-h+(m-g)),t.copy(s).addScaledVector(up,a);let p=1/(d+x+f);return o=x*p,a=f*p,t.copy(n).addScaledVector(Or,o).addScaledVector(Br,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},P0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Es={h:0,s:0,l:0},Cl={h:0,s:0,l:0};function du(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var He=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=on){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Tt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=Tt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Tt.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=Tt.workingColorSpace){if(e=sf(e,1),t=yt(t,0,1),n=yt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=du(o,r,e+1/3),this.g=du(o,r,e),this.b=du(o,r,e-1/3)}return Tt.toWorkingColorSpace(this,s),this}setStyle(e,t=on){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=on){let n=P0[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=cs(e.r),this.g=cs(e.g),this.b=cs(e.b),this}copyLinearToSRGB(e){return this.r=Gr(e.r),this.g=Gr(e.g),this.b=Gr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=on){return Tt.fromWorkingColorSpace(Dn.copy(this),e),Math.round(yt(Dn.r*255,0,255))*65536+Math.round(yt(Dn.g*255,0,255))*256+Math.round(yt(Dn.b*255,0,255))}getHexString(e=on){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Tt.workingColorSpace){Tt.fromWorkingColorSpace(Dn.copy(this),t);let n=Dn.r,s=Dn.g,r=Dn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Tt.workingColorSpace){return Tt.fromWorkingColorSpace(Dn.copy(this),t),e.r=Dn.r,e.g=Dn.g,e.b=Dn.b,e}getStyle(e=on){Tt.fromWorkingColorSpace(Dn.copy(this),e);let t=Dn.r,n=Dn.g,s=Dn.b;return e!==on?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Es),this.setHSL(Es.h+e,Es.s+t,Es.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Es),e.getHSL(Cl);let n=$o(Es.h,Cl.h,t),s=$o(Es.s,Cl.s,t),r=$o(Es.l,Cl.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Dn=new He;He.NAMES=P0;var Fg=0,zn=class extends hs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Fg++}),this.uuid=fi(),this.name="",this.type="Material",this.blending=Ys,this.side=Ri,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Jl,this.blendDst=$l,this.blendEquation=Ps,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new He(0,0,0),this.blendAlpha=0,this.depthFunc=Zs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Cu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=qs,this.stencilZFail=qs,this.stencilZPass=qs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ys&&(n.blending=this.blending),this.side!==Ri&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Jl&&(n.blendSrc=this.blendSrc),this.blendDst!==$l&&(n.blendDst=this.blendDst),this.blendEquation!==Ps&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Zs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Cu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==qs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==qs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==qs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},An=class extends zn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pi,this.combine=Cc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var fn=new F,Il=new Pe,Og=0,Wt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Og++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=jl,this.updateRanges=[],this.gpuType=mi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Il.fromBufferAttribute(this,t),Il.applyMatrix3(e),this.setXY(t,Il.x,Il.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyMatrix3(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyMatrix4(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyNormalMatrix(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.transformDirection(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ei(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Vt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ei(t,this.array)),t}setX(e,t){return this.normalized&&(t=Vt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ei(t,this.array)),t}setY(e,t){return this.normalized&&(t=Vt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ei(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Vt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ei(t,this.array)),t}setW(e,t){return this.normalized&&(t=Vt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Vt(t,this.array),n=Vt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Vt(t,this.array),n=Vt(n,this.array),s=Vt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Vt(t,this.array),n=Vt(n,this.array),s=Vt(s,this.array),r=Vt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==jl&&(e.usage=this.usage),e}};var sa=class extends Wt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var ra=class extends Wt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var kt=class extends Wt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Bg=0,ui=new at,pu=new Zt,kr=new F,ni=new ii,Wo=new ii,bn=new F,sn=class i extends hs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Bg++}),this.uuid=fi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(rf(e)?ra:sa)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new dt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return ui.makeRotationFromQuaternion(e),this.applyMatrix4(ui),this}rotateX(e){return ui.makeRotationX(e),this.applyMatrix4(ui),this}rotateY(e){return ui.makeRotationY(e),this.applyMatrix4(ui),this}rotateZ(e){return ui.makeRotationZ(e),this.applyMatrix4(ui),this}translate(e,t,n){return ui.makeTranslation(e,t,n),this.applyMatrix4(ui),this}scale(e,t,n){return ui.makeScale(e,t,n),this.applyMatrix4(ui),this}lookAt(e){return pu.lookAt(e),pu.updateMatrix(),this.applyMatrix4(pu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(kr).negate(),this.translate(kr.x,kr.y,kr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new kt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ii);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];ni.setFromBufferAttribute(r),this.morphTargetsRelative?(bn.addVectors(this.boundingBox.min,ni.min),this.boundingBox.expandByPoint(bn),bn.addVectors(this.boundingBox.max,ni.max),this.boundingBox.expandByPoint(bn)):(this.boundingBox.expandByPoint(ni.min),this.boundingBox.expandByPoint(ni.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Nn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let n=this.boundingSphere.center;if(ni.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Wo.setFromBufferAttribute(a),this.morphTargetsRelative?(bn.addVectors(ni.min,Wo.min),ni.expandByPoint(bn),bn.addVectors(ni.max,Wo.max),ni.expandByPoint(bn)):(ni.expandByPoint(Wo.min),ni.expandByPoint(Wo.max))}ni.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)bn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(bn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)bn.fromBufferAttribute(a,c),l&&(kr.fromBufferAttribute(e,c),bn.add(kr)),s=Math.max(s,n.distanceToSquared(bn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Wt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let C=0;C<n.count;C++)a[C]=new F,l[C]=new F;let c=new F,h=new F,u=new F,f=new Pe,m=new Pe,g=new Pe,x=new F,d=new F;function p(C,w,M){c.fromBufferAttribute(n,C),h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,M),f.fromBufferAttribute(r,C),m.fromBufferAttribute(r,w),g.fromBufferAttribute(r,M),h.sub(c),u.sub(c),m.sub(f),g.sub(f);let P=1/(m.x*g.y-g.x*m.y);isFinite(P)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(u,-m.y).multiplyScalar(P),d.copy(u).multiplyScalar(m.x).addScaledVector(h,-g.x).multiplyScalar(P),a[C].add(x),a[w].add(x),a[M].add(x),l[C].add(d),l[w].add(d),l[M].add(d))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let C=0,w=y.length;C<w;++C){let M=y[C],P=M.start,B=M.count;for(let V=P,K=P+B;V<K;V+=3)p(e.getX(V+0),e.getX(V+1),e.getX(V+2))}let v=new F,_=new F,A=new F,S=new F;function T(C){A.fromBufferAttribute(s,C),S.copy(A);let w=a[C];v.copy(w),v.sub(A.multiplyScalar(A.dot(w))).normalize(),_.crossVectors(S,w);let P=_.dot(l[C])<0?-1:1;o.setXYZW(C,v.x,v.y,v.z,P)}for(let C=0,w=y.length;C<w;++C){let M=y[C],P=M.start,B=M.count;for(let V=P,K=P+B;V<K;V+=3)T(e.getX(V+0)),T(e.getX(V+1)),T(e.getX(V+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Wt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);let s=new F,r=new F,o=new F,a=new F,l=new F,c=new F,h=new F,u=new F;if(e)for(let f=0,m=e.count;f<m;f+=3){let g=e.getX(f+0),x=e.getX(f+1),d=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,d),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,d),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(d,c.x,c.y,c.z)}else for(let f=0,m=t.count;f<m;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)bn.fromBufferAttribute(e,t),bn.normalize(),e.setXYZ(t,bn.x,bn.y,bn.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),m=0,g=0;for(let x=0,d=l.length;x<d;x++){a.isInterleavedBufferAttribute?m=l[x]*a.data.stride+a.offset:m=l[x]*h;for(let p=0;p<h;p++)f[g++]=c[m++]}return new Wt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],m=e(f,n);l.push(m)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let m=c[u];h.push(m.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,m=u.length;f<m;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},fp=new at,Ws=new js,Pl=new Nn,dp=new F,Ll=new F,Dl=new F,Nl=new F,mu=new F,Ul=new F,pp=new F,Fl=new F,yn=class extends Zt{constructor(e=new sn,t=new An){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Ul.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(mu.fromBufferAttribute(u,e),o?Ul.addScaledVector(mu,h):Ul.addScaledVector(mu.sub(t),h))}t.add(Ul)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Pl.copy(n.boundingSphere),Pl.applyMatrix4(r),Ws.copy(e.ray).recast(e.near),!(Pl.containsPoint(Ws.origin)===!1&&(Ws.intersectSphere(Pl,dp)===null||Ws.origin.distanceToSquared(dp)>(e.far-e.near)**2))&&(fp.copy(r).invert(),Ws.copy(e.ray).applyMatrix4(fp),!(n.boundingBox!==null&&Ws.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ws)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,m=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let d=f[g],p=o[d.materialIndex],y=Math.max(d.start,m.start),v=Math.min(a.count,Math.min(d.start+d.count,m.start+m.count));for(let _=y,A=v;_<A;_+=3){let S=a.getX(_),T=a.getX(_+1),C=a.getX(_+2);s=Ol(this,p,e,n,c,h,u,S,T,C),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=d.materialIndex,t.push(s))}}else{let g=Math.max(0,m.start),x=Math.min(a.count,m.start+m.count);for(let d=g,p=x;d<p;d+=3){let y=a.getX(d),v=a.getX(d+1),_=a.getX(d+2);s=Ol(this,o,e,n,c,h,u,y,v,_),s&&(s.faceIndex=Math.floor(d/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let d=f[g],p=o[d.materialIndex],y=Math.max(d.start,m.start),v=Math.min(l.count,Math.min(d.start+d.count,m.start+m.count));for(let _=y,A=v;_<A;_+=3){let S=_,T=_+1,C=_+2;s=Ol(this,p,e,n,c,h,u,S,T,C),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=d.materialIndex,t.push(s))}}else{let g=Math.max(0,m.start),x=Math.min(l.count,m.start+m.count);for(let d=g,p=x;d<p;d+=3){let y=d,v=d+1,_=d+2;s=Ol(this,o,e,n,c,h,u,y,v,_),s&&(s.faceIndex=Math.floor(d/3),t.push(s))}}}};function kg(i,e,t,n,s,r,o,a){let l;if(e.side===Hn?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===Ri,a),l===null)return null;Fl.copy(a),Fl.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Fl);return c<t.near||c>t.far?null:{distance:c,point:Fl.clone(),object:i}}function Ol(i,e,t,n,s,r,o,a,l,c){i.getVertexPosition(a,Ll),i.getVertexPosition(l,Dl),i.getVertexPosition(c,Nl);let h=kg(i,e,t,n,Ll,Dl,Nl,pp);if(h){let u=new F;Cs.getBarycoord(pp,Ll,Dl,Nl,u),s&&(h.uv=Cs.getInterpolatedAttribute(s,a,l,c,u,new Pe)),r&&(h.uv1=Cs.getInterpolatedAttribute(r,a,l,c,u,new Pe)),o&&(h.normal=Cs.getInterpolatedAttribute(o,a,l,c,u,new F),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new F,materialIndex:0};Cs.getNormal(Ll,Dl,Nl,f.normal),h.face=f,h.barycoord=u}return h}var Ls=class i extends sn{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,m=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new kt(c,3)),this.setAttribute("normal",new kt(h,3)),this.setAttribute("uv",new kt(u,2));function g(x,d,p,y,v,_,A,S,T,C,w){let M=_/T,P=A/C,B=_/2,V=A/2,K=S/2,se=T+1,q=C+1,pe=0,$=0,ve=new F;for(let j=0;j<q;j++){let ie=j*P-V;for(let ge=0;ge<se;ge++){let Ie=ge*M-B;ve[x]=Ie*y,ve[d]=ie*v,ve[p]=K,c.push(ve.x,ve.y,ve.z),ve[x]=0,ve[d]=0,ve[p]=S>0?1:-1,h.push(ve.x,ve.y,ve.z),u.push(ge/T),u.push(1-j/C),pe+=1}}for(let j=0;j<C;j++)for(let ie=0;ie<T;ie++){let ge=f+ie+se*j,Ie=f+ie+se*(j+1),Y=f+(ie+1)+se*(j+1),le=f+(ie+1)+se*j;l.push(ge,Ie,le),l.push(Ie,Y,le),$+=6}a.addGroup(m,$,w),m+=$,f+=pe}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function hr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Un(i){let e={};for(let t=0;t<i.length;t++){let n=hr(i[t]);for(let s in n)e[s]=n[s]}return e}function zg(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function of(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Tt.workingColorSpace}var L0={clone:hr,merge:Un},Hg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ci=class extends zn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Hg,this.fragmentShader=Vg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=hr(e.uniforms),this.uniformsGroups=zg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},oa=class extends Zt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new at,this.projectionMatrix=new at,this.projectionMatrixInverse=new at,this.coordinateSystem=ki}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Rs=new F,mp=new Pe,gp=new Pe,dn=class extends oa{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=$s*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Jo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return $s*2*Math.atan(Math.tan(Jo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Rs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Rs.x,Rs.y).multiplyScalar(-e/Rs.z),Rs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Rs.x,Rs.y).multiplyScalar(-e/Rs.z)}getViewSize(e,t){return this.getViewBounds(e,mp,gp),t.subVectors(gp,mp)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Jo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},zr=-90,Hr=1,nc=class extends Zt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new dn(zr,Hr,e,t);s.layers=this.layers,this.add(s);let r=new dn(zr,Hr,e,t);r.layers=this.layers,this.add(r);let o=new dn(zr,Hr,e,t);o.layers=this.layers,this.add(o);let a=new dn(zr,Hr,e,t);a.layers=this.layers,this.add(a);let l=new dn(zr,Hr,e,t);l.layers=this.layers,this.add(l);let c=new dn(zr,Hr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===ki)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ta)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,f,m),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},aa=class extends _n{constructor(e=[],t=ar,n,s,r,o,a,l,c,h){super(e,t,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ic=class extends Hi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new aa(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:kn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ls(5,5,5),r=new Ci({name:"CubemapFromEquirect",uniforms:hr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Hn,blending:ms});r.uniforms.tEquirect.value=t;let o=new yn(s,r),a=t.minFilter;return t.minFilter===Pi&&(t.minFilter=kn),new nc(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},xn=class extends Zt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Gg={type:"move"},Zr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new xn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new xn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new xn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let x of e.hand.values()){let d=t.getJointPose(x,n),p=this._getHandJoint(c,x);d!==null&&(p.matrix.fromArray(d.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=d.radius),p.visible=d!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),m=.02,g=.005;c.inputState.pinching&&f>m+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=m-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Gg)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new xn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},la=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new He(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var ca=class extends Zt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new pi,this.environmentIntensity=1,this.environmentRotation=new pi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Kr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=jl,this.updateRanges=[],this.version=0,this.uuid=fi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=fi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=fi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Bn=new F,Jr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Bn.fromBufferAttribute(this,t),Bn.applyMatrix4(e),this.setXYZ(t,Bn.x,Bn.y,Bn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Bn.fromBufferAttribute(this,t),Bn.applyNormalMatrix(e),this.setXYZ(t,Bn.x,Bn.y,Bn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Bn.fromBufferAttribute(this,t),Bn.transformDirection(e),this.setXYZ(t,Bn.x,Bn.y,Bn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Ei(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Vt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Vt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Vt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Vt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Vt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Ei(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Ei(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Ei(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Ei(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Vt(t,this.array),n=Vt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Vt(t,this.array),n=Vt(n,this.array),s=Vt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Vt(t,this.array),n=Vt(n,this.array),s=Vt(s,this.array),r=Vt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Wt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var xp=new F,_p=new Ot,yp=new Ot,Wg=new F,vp=new at,Bl=new F,gu=new Nn,Mp=new at,xu=new js,ha=class extends yn{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=wu,this.bindMatrix=new at,this.bindMatrixInverse=new at,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new ii),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Bl),this.boundingBox.expandByPoint(Bl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Nn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Bl),this.boundingSphere.expandByPoint(Bl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),gu.copy(this.boundingSphere),gu.applyMatrix4(s),e.ray.intersectsSphere(gu)!==!1&&(Mp.copy(s).invert(),xu.copy(e.ray).applyMatrix4(Mp),!(this.boundingBox!==null&&xu.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,xu)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Ot,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===wu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===m0?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;_p.fromBufferAttribute(s.attributes.skinIndex,e),yp.fromBufferAttribute(s.attributes.skinWeight,e),xp.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let o=yp.getComponent(r);if(o!==0){let a=_p.getComponent(r);vp.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(Wg.copy(xp).applyMatrix4(vp),o)}}return t.applyMatrix4(this.bindMatrixInverse)}},$r=class extends Zt{constructor(){super(),this.isBone=!0,this.type="Bone"}},ua=class extends _n{constructor(e=null,t=1,n=1,s,r,o,a,l,c=Cn,h=Cn,u,f){super(null,o,a,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Sp=new at,Xg=new at,fa=class i{constructor(e=[],t=[]){this.uuid=fi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new at)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new at;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:Xg;Sp.multiplyMatrices(a,t[r]),Sp.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new ua(t,e,e,oi,mi);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new $r),this.bones.push(o),this.boneInverses.push(new at().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},Ds=class extends Wt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Vr=new at,bp=new at,kl=[],Ap=new ii,qg=new at,Xo=new yn,qo=new Nn,Ns=class extends yn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ds(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,qg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ii),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Vr),Ap.copy(e.boundingBox).applyMatrix4(Vr),this.boundingBox.union(Ap)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Nn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Vr),qo.copy(e.boundingSphere).applyMatrix4(Vr),this.boundingSphere.union(qo)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Xo.geometry=this.geometry,Xo.material=this.material,Xo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),qo.copy(this.boundingSphere),qo.applyMatrix4(n),e.ray.intersectsSphere(qo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Vr),bp.multiplyMatrices(n,Vr),Xo.matrixWorld=bp,Xo.raycast(e,kl);for(let o=0,a=kl.length;o<a;o++){let l=kl[o];l.instanceId=r,l.object=this,t.push(l)}kl.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ds(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ua(new Float32Array(s*this.count),s,this.count,Uc,mi));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},_u=new F,Yg=new F,Zg=new dt,Oi=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=_u.subVectors(n,t).cross(Yg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(_u),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Zg.getNormalMatrix(e),s=this.coplanarPoint(_u).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Xs=new Nn,zl=new F,Us=class{constructor(e=new Oi,t=new Oi,n=new Oi,s=new Oi,r=new Oi,o=new Oi){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ki){let n=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],u=s[6],f=s[7],m=s[8],g=s[9],x=s[10],d=s[11],p=s[12],y=s[13],v=s[14],_=s[15];if(n[0].setComponents(l-r,f-c,d-m,_-p).normalize(),n[1].setComponents(l+r,f+c,d+m,_+p).normalize(),n[2].setComponents(l+o,f+h,d+g,_+y).normalize(),n[3].setComponents(l-o,f-h,d-g,_-y).normalize(),n[4].setComponents(l-a,f-u,d-x,_-v).normalize(),t===ki)n[5].setComponents(l+a,f+u,d+x,_+v).normalize();else if(t===ta)n[5].setComponents(a,u,x,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Xs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Xs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Xs)}intersectsSprite(e){return Xs.center.set(0,0,0),Xs.radius=.7071067811865476,Xs.applyMatrix4(e.matrixWorld),this.intersectsSphere(Xs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(zl.x=s.normal.x>0?e.max.x:e.min.x,zl.y=s.normal.y>0?e.max.y:e.min.y,zl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(zl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var jr=class extends zn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new He(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},sc=new F,rc=new F,wp=new at,Yo=new js,Hl=new Nn,yu=new F,Tp=new F,Qs=class extends Zt{constructor(e=new sn,t=new jr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)sc.fromBufferAttribute(t,s-1),rc.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=sc.distanceTo(rc);e.setAttribute("lineDistance",new kt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Hl.copy(n.boundingSphere),Hl.applyMatrix4(s),Hl.radius+=r,e.ray.intersectsSphere(Hl)===!1)return;wp.copy(s).invert(),Yo.copy(e.ray).applyMatrix4(wp);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let m=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let x=m,d=g-1;x<d;x+=c){let p=h.getX(x),y=h.getX(x+1),v=Vl(this,e,Yo,l,p,y,x);v&&t.push(v)}if(this.isLineLoop){let x=h.getX(g-1),d=h.getX(m),p=Vl(this,e,Yo,l,x,d,g-1);p&&t.push(p)}}else{let m=Math.max(0,o.start),g=Math.min(f.count,o.start+o.count);for(let x=m,d=g-1;x<d;x+=c){let p=Vl(this,e,Yo,l,x,x+1,x);p&&t.push(p)}if(this.isLineLoop){let x=Vl(this,e,Yo,l,g-1,m,g-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Vl(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(sc.fromBufferAttribute(a,s),rc.fromBufferAttribute(a,r),t.distanceSqToSegment(sc,rc,yu,Tp)>n)return;yu.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(yu);if(!(c<e.near||c>e.far))return{distance:c,point:Tp.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var Ep=new F,Rp=new F,da=class extends Qs{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Ep.fromBufferAttribute(t,s),Rp.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Ep.distanceTo(Rp);e.setAttribute("lineDistance",new kt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},pa=class extends Qs{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Qr=class extends zn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new He(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Cp=new at,Iu=new js,Gl=new Nn,Wl=new F,ma=class extends Zt{constructor(e=new sn,t=new Qr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Gl.copy(n.boundingSphere),Gl.applyMatrix4(s),Gl.radius+=r,e.ray.intersectsSphere(Gl)===!1)return;Cp.copy(s).invert(),Iu.copy(e.ray).applyMatrix4(Cp);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,o.start),m=Math.min(c.count,o.start+o.count);for(let g=f,x=m;g<x;g++){let d=c.getX(g);Wl.fromBufferAttribute(u,d),Ip(Wl,d,l,s,e,t,this)}}else{let f=Math.max(0,o.start),m=Math.min(u.count,o.start+o.count);for(let g=f,x=m;g<x;g++)Wl.fromBufferAttribute(u,g),Ip(Wl,g,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Ip(i,e,t,n,s,r,o){let a=Iu.distanceSqToPoint(i);if(a<t){let l=new F;Iu.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var ga=class extends _n{constructor(e,t,n,s,r,o,a,l,c){super(e,t,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},xa=class extends _n{constructor(e,t,n=Fs,s,r,o,a=Cn,l=Cn,c,h=Xr){if(h!==Xr&&h!==ho)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super(null,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Yr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},si=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],f=n[s+1]-h,m=(o-h)/f;return(s+m)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new Pe:new F);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new F,s=[],r=[],o=[],a=new F,l=new at;for(let m=0;m<=e;m++){let g=m/e;s[m]=this.getTangentAt(g,new F)}r[0]=new F,o[0]=new F;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let m=1;m<=e;m++){if(r[m]=r[m-1].clone(),o[m]=o[m-1].clone(),a.crossVectors(s[m-1],s[m]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(yt(s[m-1].dot(s[m]),-1,1));r[m].applyMatrix4(l.makeRotationAxis(a,g))}o[m].crossVectors(s[m],r[m])}if(t===!0){let m=Math.acos(yt(r[0].dot(r[e]),-1,1));m/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(m=-m);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],m*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},eo=class extends si{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new Pe){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,m=c-this.aY;l=f*h-m*u+this.aX,c=f*u+m*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},oc=class extends eo{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function af(){let i=0,e=0,t=0,n=0;function s(r,o,a,l){i=r,e=a,t=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,m=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,m*=h,s(o,a,f,m)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var Xl=new F,vu=new af,Mu=new af,Su=new af,ac=class extends si{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new F){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Xl.subVectors(s[0],s[1]).add(s[0]),c=Xl);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Xl.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Xl),this.curveType==="centripetal"||this.curveType==="chordal"){let m=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),m),x=Math.pow(u.distanceToSquared(f),m),d=Math.pow(f.distanceToSquared(h),m);x<1e-4&&(x=1),g<1e-4&&(g=x),d<1e-4&&(d=x),vu.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,g,x,d),Mu.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,g,x,d),Su.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,g,x,d)}else this.curveType==="catmullrom"&&(vu.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Mu.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Su.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(vu.calc(l),Mu.calc(l),Su.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new F().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Pp(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,l=i*a;return(2*t-2*n+r+o)*l+(-3*t+3*n-2*r-o)*a+r*i+t}function Kg(i,e){let t=1-i;return t*t*e}function Jg(i,e){return 2*(1-i)*i*e}function $g(i,e){return i*i*e}function jo(i,e,t,n){return Kg(i,e)+Jg(i,t)+$g(i,n)}function jg(i,e){let t=1-i;return t*t*t*e}function Qg(i,e){let t=1-i;return 3*t*t*i*e}function ex(i,e){return 3*(1-i)*i*i*e}function tx(i,e){return i*i*i*e}function Qo(i,e,t,n,s){return jg(i,e)+Qg(i,t)+ex(i,n)+tx(i,s)}var _a=class extends si{constructor(e=new Pe,t=new Pe,n=new Pe,s=new Pe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Pe){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Qo(e,s.x,r.x,o.x,a.x),Qo(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},lc=class extends si{constructor(e=new F,t=new F,n=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Qo(e,s.x,r.x,o.x,a.x),Qo(e,s.y,r.y,o.y,a.y),Qo(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ya=class extends si{constructor(e=new Pe,t=new Pe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Pe){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Pe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},cc=class extends si{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new F){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},va=class extends si{constructor(e=new Pe,t=new Pe,n=new Pe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Pe){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(jo(e,s.x,r.x,o.x),jo(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},hc=class extends si{constructor(e=new F,t=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(jo(e,s.x,r.x,o.x),jo(e,s.y,r.y,o.y),jo(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ma=class extends si{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Pe){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(Pp(a,l.x,c.x,h.x,u.x),Pp(a,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new Pe().fromArray(s))}return this}},Lp=Object.freeze({__proto__:null,ArcCurve:oc,CatmullRomCurve3:ac,CubicBezierCurve:_a,CubicBezierCurve3:lc,EllipseCurve:eo,LineCurve:ya,LineCurve3:cc,QuadraticBezierCurve:va,QuadraticBezierCurve3:hc,SplineCurve:Ma}),uc=class extends si{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Lp[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new Lp[s.type]().fromJSON(s))}return this}},Sa=class extends uc{constructor(e){super(),this.type="Path",this.currentPoint=new Pe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new ya(this.currentPoint.clone(),new Pe(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new va(this.currentPoint.clone(),new Pe(e,t),new Pe(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,o){let a=new _a(this.currentPoint.clone(),new Pe(e,t),new Pe(n,s),new Pe(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Ma(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,n,s,r,o),this}absarc(e,t,n,s,r,o){return this.absellipse(e,t,n,n,s,r,o),this}ellipse(e,t,n,s,r,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,s,r,o,a,l),this}absellipse(e,t,n,s,r,o,a,l){let c=new eo(e,t,n,s,r,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}};var er=class i extends sn{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],m=[],g=0,x=[],d=n/2,p=0;y(),o===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new kt(u,3)),this.setAttribute("normal",new kt(f,3)),this.setAttribute("uv",new kt(m,2));function y(){let _=new F,A=new F,S=0,T=(t-e)/n;for(let C=0;C<=r;C++){let w=[],M=C/r,P=M*(t-e)+e;for(let B=0;B<=s;B++){let V=B/s,K=V*l+a,se=Math.sin(K),q=Math.cos(K);A.x=P*se,A.y=-M*n+d,A.z=P*q,u.push(A.x,A.y,A.z),_.set(se,T,q).normalize(),f.push(_.x,_.y,_.z),m.push(V,1-M),w.push(g++)}x.push(w)}for(let C=0;C<s;C++)for(let w=0;w<r;w++){let M=x[w][C],P=x[w+1][C],B=x[w+1][C+1],V=x[w][C+1];(e>0||w!==0)&&(h.push(M,P,V),S+=3),(t>0||w!==r-1)&&(h.push(P,B,V),S+=3)}c.addGroup(p,S,0),p+=S}function v(_){let A=g,S=new Pe,T=new F,C=0,w=_===!0?e:t,M=_===!0?1:-1;for(let B=1;B<=s;B++)u.push(0,d*M,0),f.push(0,M,0),m.push(.5,.5),g++;let P=g;for(let B=0;B<=s;B++){let K=B/s*l+a,se=Math.cos(K),q=Math.sin(K);T.x=w*q,T.y=d*M,T.z=w*se,u.push(T.x,T.y,T.z),f.push(0,M,0),S.x=se*.5+.5,S.y=q*.5*M+.5,m.push(S.x,S.y),g++}for(let B=0;B<s;B++){let V=A+B,K=P+B;_===!0?h.push(K,K+1,V):h.push(K+1,K,V),C+=3}c.addGroup(p,C,_===!0?1:2),p+=C}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ba=class i extends sn{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new kt(r,3)),this.setAttribute("normal",new kt(r.slice(),3)),this.setAttribute("uv",new kt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(y){let v=new F,_=new F,A=new F;for(let S=0;S<t.length;S+=3)m(t[S+0],v),m(t[S+1],_),m(t[S+2],A),l(v,_,A,y)}function l(y,v,_,A){let S=A+1,T=[];for(let C=0;C<=S;C++){T[C]=[];let w=y.clone().lerp(_,C/S),M=v.clone().lerp(_,C/S),P=S-C;for(let B=0;B<=P;B++)B===0&&C===S?T[C][B]=w:T[C][B]=w.clone().lerp(M,B/P)}for(let C=0;C<S;C++)for(let w=0;w<2*(S-C)-1;w++){let M=Math.floor(w/2);w%2===0?(f(T[C][M+1]),f(T[C+1][M]),f(T[C][M])):(f(T[C][M+1]),f(T[C+1][M+1]),f(T[C+1][M]))}}function c(y){let v=new F;for(let _=0;_<r.length;_+=3)v.x=r[_+0],v.y=r[_+1],v.z=r[_+2],v.normalize().multiplyScalar(y),r[_+0]=v.x,r[_+1]=v.y,r[_+2]=v.z}function h(){let y=new F;for(let v=0;v<r.length;v+=3){y.x=r[v+0],y.y=r[v+1],y.z=r[v+2];let _=d(y)/2/Math.PI+.5,A=p(y)/Math.PI+.5;o.push(_,1-A)}g(),u()}function u(){for(let y=0;y<o.length;y+=6){let v=o[y+0],_=o[y+2],A=o[y+4],S=Math.max(v,_,A),T=Math.min(v,_,A);S>.9&&T<.1&&(v<.2&&(o[y+0]+=1),_<.2&&(o[y+2]+=1),A<.2&&(o[y+4]+=1))}}function f(y){r.push(y.x,y.y,y.z)}function m(y,v){let _=y*3;v.x=e[_+0],v.y=e[_+1],v.z=e[_+2]}function g(){let y=new F,v=new F,_=new F,A=new F,S=new Pe,T=new Pe,C=new Pe;for(let w=0,M=0;w<r.length;w+=9,M+=6){y.set(r[w+0],r[w+1],r[w+2]),v.set(r[w+3],r[w+4],r[w+5]),_.set(r[w+6],r[w+7],r[w+8]),S.set(o[M+0],o[M+1]),T.set(o[M+2],o[M+3]),C.set(o[M+4],o[M+5]),A.copy(y).add(v).add(_).divideScalar(3);let P=d(A);x(S,M+0,y,P),x(T,M+2,v,P),x(C,M+4,_,P)}}function x(y,v,_,A){A<0&&y.x===1&&(o[v]=y.x-1),_.x===0&&_.z===0&&(o[v]=A/2/Math.PI+.5)}function d(y){return Math.atan2(y.z,-y.x)}function p(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}},Aa=class i extends ba{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var to=class extends Sa{constructor(e){super(e),this.uuid=fi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new Sa().fromJSON(s))}return this}};function nx(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=D0(i,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=ax(i,e,r,t)),i.length>80*t){a=1/0,l=1/0;let h=-1/0,u=-1/0;for(let f=t;f<s;f+=t){let m=i[f],g=i[f+1];m<a&&(a=m),g<l&&(l=g),m>h&&(h=m),g>u&&(u=g)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return wa(r,o,t,a,l,c,0),o}function D0(i,e,t,n,s){let r;if(s===_x(i,e,t,n)>0)for(let o=e;o<t;o+=n)r=Dp(o/n|0,i[o],i[o+1],r);else for(let o=t-n;o>=e;o-=n)r=Dp(o/n|0,i[o],i[o+1],r);return r&&no(r,r.next)&&(Ea(r),r=r.next),r}function tr(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(no(t,t.next)||nn(t.prev,t,t.next)===0)){if(Ea(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function wa(i,e,t,n,s,r,o){if(!i)return;!o&&r&&fx(i,n,s,r);let a=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?sx(i,n,s,r):ix(i)){e.push(l.i,i.i,c.i),Ea(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=rx(tr(i),e),wa(i,e,t,n,s,r,2)):o===2&&ox(i,e,t,n,s,r):wa(tr(i),e,t,n,s,r,1);break}}}function ix(i){let e=i.prev,t=i,n=i.next;if(nn(e,t,n)>=0)return!1;let s=e.x,r=t.x,o=n.x,a=e.y,l=t.y,c=n.y,h=Math.min(s,r,o),u=Math.min(a,l,c),f=Math.max(s,r,o),m=Math.max(a,l,c),g=n.next;for(;g!==e;){if(g.x>=h&&g.x<=f&&g.y>=u&&g.y<=m&&Ko(s,a,r,l,o,c,g.x,g.y)&&nn(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function sx(i,e,t,n){let s=i.prev,r=i,o=i.next;if(nn(s,r,o)>=0)return!1;let a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,f=o.y,m=Math.min(a,l,c),g=Math.min(h,u,f),x=Math.max(a,l,c),d=Math.max(h,u,f),p=Pu(m,g,e,t,n),y=Pu(x,d,e,t,n),v=i.prevZ,_=i.nextZ;for(;v&&v.z>=p&&_&&_.z<=y;){if(v.x>=m&&v.x<=x&&v.y>=g&&v.y<=d&&v!==s&&v!==o&&Ko(a,h,l,u,c,f,v.x,v.y)&&nn(v.prev,v,v.next)>=0||(v=v.prevZ,_.x>=m&&_.x<=x&&_.y>=g&&_.y<=d&&_!==s&&_!==o&&Ko(a,h,l,u,c,f,_.x,_.y)&&nn(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;v&&v.z>=p;){if(v.x>=m&&v.x<=x&&v.y>=g&&v.y<=d&&v!==s&&v!==o&&Ko(a,h,l,u,c,f,v.x,v.y)&&nn(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;_&&_.z<=y;){if(_.x>=m&&_.x<=x&&_.y>=g&&_.y<=d&&_!==s&&_!==o&&Ko(a,h,l,u,c,f,_.x,_.y)&&nn(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function rx(i,e){let t=i;do{let n=t.prev,s=t.next.next;!no(n,s)&&U0(n,t,t.next,s)&&Ta(n,s)&&Ta(s,n)&&(e.push(n.i,t.i,s.i),Ea(t),Ea(t.next),t=i=s),t=t.next}while(t!==i);return tr(t)}function ox(i,e,t,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&mx(o,a)){let l=F0(o,a);o=tr(o,o.next),l=tr(l,l.next),wa(o,e,t,n,s,r,0),wa(l,e,t,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function ax(i,e,t,n){let s=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,l=r<o-1?e[r+1]*n:i.length,c=D0(i,a,l,n,!1);c===c.next&&(c.steiner=!0),s.push(px(c))}s.sort(lx);for(let r=0;r<s.length;r++)t=cx(s[r],t);return t}function lx(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function cx(i,e){let t=hx(i,e);if(!t)return e;let n=F0(t,i);return tr(n,n.next),tr(t,t.next)}function hx(i,e){let t=e,n=i.x,s=i.y,r=-1/0,o;if(no(i,t))return t;do{if(no(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=l&&n!==t.x&&N0(s<c?n:r,s,l,c,s<c?r:n,s,t.x,t.y)){let u=Math.abs(s-t.y)/(n-t.x);Ta(t,i)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&ux(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function ux(i,e){return nn(i.prev,i,e.prev)<0&&nn(e.next,i,i.next)<0}function fx(i,e,t,n){let s=i;do s.z===0&&(s.z=Pu(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,dx(s)}function dx(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,t*=2}while(e>1);return i}function Pu(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function px(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function N0(i,e,t,n,s,r,o,a){return(s-o)*(e-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(n-a)}function Ko(i,e,t,n,s,r,o,a){return!(i===o&&e===a)&&N0(i,e,t,n,s,r,o,a)}function mx(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!gx(i,e)&&(Ta(i,e)&&Ta(e,i)&&xx(i,e)&&(nn(i.prev,i,e.prev)||nn(i,e.prev,e))||no(i,e)&&nn(i.prev,i,i.next)>0&&nn(e.prev,e,e.next)>0)}function nn(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function no(i,e){return i.x===e.x&&i.y===e.y}function U0(i,e,t,n){let s=Yl(nn(i,e,t)),r=Yl(nn(i,e,n)),o=Yl(nn(t,n,i)),a=Yl(nn(t,n,e));return!!(s!==r&&o!==a||s===0&&ql(i,t,e)||r===0&&ql(i,n,e)||o===0&&ql(t,i,n)||a===0&&ql(t,e,n))}function ql(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Yl(i){return i>0?1:i<0?-1:0}function gx(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&U0(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Ta(i,e){return nn(i.prev,i,i.next)<0?nn(i,e,i.next)>=0&&nn(i,i.prev,e)>=0:nn(i,e,i.prev)<0||nn(i,i.next,e)<0}function xx(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function F0(i,e){let t=Lu(i.i,i.x,i.y),n=Lu(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Dp(i,e,t,n){let s=Lu(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ea(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Lu(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function _x(i,e,t,n){let s=0;for(let r=e,o=t-n;r<t;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var Du=class{static triangulate(e,t,n=2){return nx(e,t,n)}},Is=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];Np(e),Up(n,e);let o=e.length;t.forEach(Np);for(let l=0;l<t.length;l++)s.push(o),o+=t[l].length,Up(n,t[l]);let a=Du.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function Np(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function Up(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Ra=class i extends ba{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Ii=class i extends sn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=e/a,f=t/l,m=[],g=[],x=[],d=[];for(let p=0;p<h;p++){let y=p*f-o;for(let v=0;v<c;v++){let _=v*u-r;g.push(_,-y,0),x.push(0,0,1),d.push(v/a),d.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<a;y++){let v=y+c*p,_=y+c*(p+1),A=y+1+c*(p+1),S=y+1+c*p;m.push(v,_,S),m.push(_,A,S)}this.setIndex(m),this.setAttribute("position",new kt(g,3)),this.setAttribute("normal",new kt(x,3)),this.setAttribute("uv",new kt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ca=class i extends sn{constructor(e=new to([new Pe(0,.5),new Pe(-.5,-.5),new Pe(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],s=[],r=[],o=[],a=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(a,l,h),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new kt(s,3)),this.setAttribute("normal",new kt(r,3)),this.setAttribute("uv",new kt(o,2));function c(h){let u=s.length/3,f=h.extractPoints(t),m=f.shape,g=f.holes;Is.isClockWise(m)===!1&&(m=m.reverse());for(let d=0,p=g.length;d<p;d++){let y=g[d];Is.isClockWise(y)===!0&&(g[d]=y.reverse())}let x=Is.triangulateShape(m,g);for(let d=0,p=g.length;d<p;d++){let y=g[d];m=m.concat(y)}for(let d=0,p=m.length;d<p;d++){let y=m[d];s.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let d=0,p=x.length;d<p;d++){let y=x[d],v=y[0]+u,_=y[1]+u,A=y[2]+u;n.push(v,_,A),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return yx(t,e)}static fromJSON(e,t){let n=[];for(let s=0,r=e.shapes.length;s<r;s++){let o=t[e.shapes[s]];n.push(o)}return new i(n,e.curveSegments)}};function yx(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){let s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}var io=class i extends sn{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new F,f=new F,m=[],g=[],x=[],d=[];for(let p=0;p<=n;p++){let y=[],v=p/n,_=0;p===0&&o===0?_=.5/t:p===n&&l===Math.PI&&(_=-.5/t);for(let A=0;A<=t;A++){let S=A/t;u.x=-e*Math.cos(s+S*r)*Math.sin(o+v*a),u.y=e*Math.cos(o+v*a),u.z=e*Math.sin(s+S*r)*Math.sin(o+v*a),g.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),d.push(S+_,1-v),y.push(c++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<t;y++){let v=h[p][y+1],_=h[p][y],A=h[p+1][y],S=h[p+1][y+1];(p!==0||o>0)&&m.push(v,_,S),(p!==n-1||l<Math.PI)&&m.push(_,A,S)}this.setIndex(m),this.setAttribute("position",new kt(g,3)),this.setAttribute("normal",new kt(x,3)),this.setAttribute("uv",new kt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var nr=class extends zn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new He(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=uh,this.normalScale=new Pe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Kn=class extends nr{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Pe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return yt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new He(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new He(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new He(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var ri=class extends zn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=uh,this.normalScale=new Pe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pi,this.combine=Cc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},fc=class extends zn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=x0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},dc=class extends zn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Zl(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function vx(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Mx(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function Fp(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let l=0;l!==e;++l)s[o++]=i[a+l]}return s}function O0(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var us=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},pc=class extends us{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Tu,endingEnd:Tu}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Eu:r=e,a=2*t-n;break;case Ru:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Eu:o=e,l=2*n-t;break;case Ru:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,m=this._weightNext,g=(n-t)/(s-t),x=g*g,d=x*g,p=-f*d+2*f*x-f*g,y=(1+f)*d+(-1.5-2*f)*x+(-.5+f)*g+1,v=(-1-m)*d+(1.5+m)*x+.5*g,_=m*d-m*x;for(let A=0;A!==a;++A)r[A]=p*o[h+A]+y*o[c+A]+v*o[l+A]+_*o[u+A];return r}},mc=class extends us{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(s-t),u=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[l+f]*h;return r}},gc=class extends us{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Jn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Zl(t,this.TimeBufferType),this.values=Zl(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Zl(e.times,Array),values:Zl(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new gc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new mc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new pc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ks:t=this.InterpolantFactoryMethodDiscrete;break;case Js:t=this.InterpolantFactoryMethodLinear;break;case Kl:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ks;case this.InterpolantFactoryMethodLinear:return Js;case this.InterpolantFactoryMethodSmooth:return Kl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&vx(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Kl,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*n,f=u-n,m=u+n;for(let g=0;g!==n;++g){let x=t[u+g];if(x!==t[f+g]||x!==t[m+g]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,f=o*n;for(let m=0;m!==n;++m)t[f+m]=t[u+m]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Jn.prototype.ValueTypeName="";Jn.prototype.TimeBufferType=Float32Array;Jn.prototype.ValueBufferType=Float32Array;Jn.prototype.DefaultInterpolation=Js;var fs=class extends Jn{constructor(e,t,n){super(e,t,n)}};fs.prototype.ValueTypeName="bool";fs.prototype.ValueBufferType=Array;fs.prototype.DefaultInterpolation=Ks;fs.prototype.InterpolantFactoryMethodLinear=void 0;fs.prototype.InterpolantFactoryMethodSmooth=void 0;var Ia=class extends Jn{constructor(e,t,n,s){super(e,t,n,s)}};Ia.prototype.ValueTypeName="color";var Vi=class extends Jn{constructor(e,t,n,s){super(e,t,n,s)}};Vi.prototype.ValueTypeName="number";var xc=class extends us{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)di.slerpFlat(r,0,o,c-a,o,c,l);return r}},Gi=class extends Jn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new xc(this.times,this.values,this.getValueSize(),e)}};Gi.prototype.ValueTypeName="quaternion";Gi.prototype.InterpolantFactoryMethodSmooth=void 0;var ds=class extends Jn{constructor(e,t,n){super(e,t,n)}};ds.prototype.ValueTypeName="string";ds.prototype.ValueBufferType=Array;ds.prototype.DefaultInterpolation=Ks;ds.prototype.InterpolantFactoryMethodLinear=void 0;ds.prototype.InterpolantFactoryMethodSmooth=void 0;var Wi=class extends Jn{constructor(e,t,n,s){super(e,t,n,s)}};Wi.prototype.ValueTypeName="vector";var Pa=class{constructor(e="",t=-1,n=[],s=g0){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=fi(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(bx(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,o=n.length;r!==o;++r)t.push(Jn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let h=Mx(l);l=Fp(l,1,h),c=Fp(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new Vi(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],h=c.name.match(r);if(h&&h.length>1){let u=h[1],f=s[u];f||(s[u]=f=[]),f.push(c)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,f,m,g,x){if(m.length!==0){let d=[],p=[];O0(m,d,p,g),d.length!==0&&x.push(new u(f,d,p))}},s=[],r=e.name||"default",o=e.fps||30,a=e.blendMode,l=e.length||-1,c=e.hierarchy||[];for(let u=0;u<c.length;u++){let f=c[u].keys;if(!(!f||f.length===0))if(f[0].morphTargets){let m={},g;for(g=0;g<f.length;g++)if(f[g].morphTargets)for(let x=0;x<f[g].morphTargets.length;x++)m[f[g].morphTargets[x]]=-1;for(let x in m){let d=[],p=[];for(let y=0;y!==f[g].morphTargets.length;++y){let v=f[g];d.push(v.time),p.push(v.morphTarget===x?1:0)}s.push(new Vi(".morphTargetInfluence["+x+"]",d,p))}l=m.length*o}else{let m=".bones["+t[u].name+"]";n(Wi,m+".position",f,"pos",s),n(Gi,m+".quaternion",f,"rot",s),n(Wi,m+".scale",f,"scl",s)}}return s.length===0?null:new this(r,l,s,a)}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function Sx(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Vi;case"vector":case"vector2":case"vector3":case"vector4":return Wi;case"color":return Ia;case"quaternion":return Gi;case"bool":case"boolean":return fs;case"string":return ds}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function bx(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Sx(i.type);if(i.times===void 0){let t=[],n=[];O0(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var ls={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},_c=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let m=c[u],g=c[u+1];if(m.global&&(m.lastIndex=0),m.test(h))return g}return null}}},B0=new _c,Xi=class{constructor(e){this.manager=e!==void 0?e:B0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Xi.DEFAULT_MATERIAL_NAME="__DEFAULT";var as={},Nu=class extends Error{constructor(e,t){super(e),this.response=t}},so=class extends Xi{constructor(e){super(e),this.mimeType="",this.responseType=""}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=ls.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(as[e]!==void 0){as[e].push({onLoad:t,onProgress:n,onError:s});return}as[e]=[],as[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=as[e],u=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),m=f?parseInt(f):0,g=m!==0,x=0,d=new ReadableStream({start(p){y();function y(){u.read().then(({done:v,value:_})=>{if(v)p.close();else{x+=_.byteLength;let A=new ProgressEvent("progress",{lengthComputable:g,loaded:x,total:m});for(let S=0,T=h.length;S<T;S++){let C=h[S];C.onProgress&&C.onProgress(A)}p.enqueue(_),y()}},v=>{p.error(v)})}}});return new Response(d)}else throw new Nu(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return c.json();default:if(a==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),f=u&&u[1]?u[1].toLowerCase():void 0,m=new TextDecoder(f);return c.arrayBuffer().then(g=>m.decode(g))}}}).then(c=>{ls.add(e,c);let h=as[e];delete as[e];for(let u=0,f=h.length;u<f;u++){let m=h[u];m.onLoad&&m.onLoad(c)}}).catch(c=>{let h=as[e];if(h===void 0)throw this.manager.itemError(e),c;delete as[e];for(let u=0,f=h.length;u<f;u++){let m=h[u];m.onError&&m.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var yc=class extends Xi{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=ls.get(e);if(o!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o;let a=qr("img");function l(){h(),ls.add(e,this),t&&t(this),r.manager.itemEnd(e)}function c(u){h(),s&&s(u),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(e),a.src=e,a}};var ir=class extends Xi{constructor(e){super(e)}load(e,t,n,s){let r=new _n,o=new yc(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},sr=class extends Zt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new He(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},La=class extends sr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Zt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new He(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},bu=new at,Op=new F,Bp=new F,Da=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Pe(512,512),this.map=null,this.mapPass=null,this.matrix=new at,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Us,this._frameExtents=new Pe(1,1),this._viewportCount=1,this._viewports=[new Ot(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Op.setFromMatrixPosition(e.matrixWorld),t.position.copy(Op),Bp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Bp),t.updateMatrixWorld(),bu.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(bu),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(bu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Uu=class extends Da{constructor(){super(new dn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=$s*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Na=class extends sr{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Zt.DEFAULT_UP),this.updateMatrix(),this.target=new Zt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Uu}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},kp=new at,Zo=new F,Au=new F,Fu=class extends Da{constructor(){super(new dn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Pe(4,2),this._viewportCount=6,this._viewports=[new Ot(2,1,1,1),new Ot(0,1,1,1),new Ot(3,1,1,1),new Ot(1,1,1,1),new Ot(3,0,1,1),new Ot(1,0,1,1)],this._cubeDirections=[new F(1,0,0),new F(-1,0,0),new F(0,0,1),new F(0,0,-1),new F(0,1,0),new F(0,-1,0)],this._cubeUps=[new F(0,1,0),new F(0,1,0),new F(0,1,0),new F(0,1,0),new F(0,0,1),new F(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Zo.setFromMatrixPosition(e.matrixWorld),n.position.copy(Zo),Au.copy(n.position),Au.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Au),n.updateMatrixWorld(),s.makeTranslation(-Zo.x,-Zo.y,-Zo.z),kp.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(kp)}},Ua=class extends sr{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Fu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},rr=class extends oa{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ou=class extends Da{constructor(){super(new rr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},or=class extends sr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Zt.DEFAULT_UP),this.updateMatrix(),this.target=new Zt,this.shadow=new Ou}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var ps=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Fa=class extends Xi{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=ls.get(e);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{t&&t(c),r.manager.itemEnd(e)}).catch(c=>{s&&s(c)});return}return setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o}let a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return ls.add(e,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),ls.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});ls.add(e,l),r.manager.itemStart(e)}};var vc=class extends dn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}};var lf="\\[\\]\\.:\\/",Ax=new RegExp("["+lf+"]","g"),cf="[^"+lf+"]",wx="[^"+lf.replace("\\.","")+"]",Tx=/((?:WC+[\/:])*)/.source.replace("WC",cf),Ex=/(WCOD+)?/.source.replace("WCOD",wx),Rx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",cf),Cx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",cf),Ix=new RegExp("^"+Tx+Ex+Rx+Cx+"$"),Px=["material","materials","bones","map"],Bu=class{constructor(e,t,n){let s=n||Yt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Yt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ax,"")}static parseTrackName(e){let t=Ix.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Px.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Yt.Composite=Bu;Yt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Yt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Yt.prototype.GetterByBindingType=[Yt.prototype._getValue_direct,Yt.prototype._getValue_array,Yt.prototype._getValue_arrayElement,Yt.prototype._getValue_toArray];Yt.prototype.SetterByBindingTypeAndVersioning=[[Yt.prototype._setValue_direct,Yt.prototype._setValue_direct_setNeedsUpdate,Yt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_array,Yt.prototype._setValue_array_setNeedsUpdate,Yt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_arrayElement,Yt.prototype._setValue_arrayElement_setNeedsUpdate,Yt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_fromArray,Yt.prototype._setValue_fromArray_setNeedsUpdate,Yt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var xS=new Float32Array(1);function hf(i,e,t,n){let s=Lx(n);switch(t){case Zu:return i*e;case Ju:return i*e;case $u:return i*e*2;case Uc:return i*e/s.components*s.byteLength;case Fc:return i*e/s.components*s.byteLength;case ju:return i*e*2/s.components*s.byteLength;case Oc:return i*e*2/s.components*s.byteLength;case Ku:return i*e*3/s.components*s.byteLength;case oi:return i*e*4/s.components*s.byteLength;case Bc:return i*e*4/s.components*s.byteLength;case Ba:case ka:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case za:case Ha:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case zc:case Vc:return Math.max(i,16)*Math.max(e,8)/4;case kc:case Hc:return Math.max(i,8)*Math.max(e,8)/2;case Gc:case Wc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Xc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case qc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Yc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Zc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Kc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Jc:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case $c:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case jc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Qc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case eh:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case th:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case nh:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ih:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case sh:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case rh:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Va:case oh:case ah:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Qu:case lh:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ch:case hh:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Lx(i){switch(i){case Yi:case Xu:return{byteLength:1,components:1};case ao:case qu:case lo:return{byteLength:2,components:1};case Dc:case Nc:return{byteLength:2,components:4};case Fs:case Lc:case mi:return{byteLength:4,components:1};case Yu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"175"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="175");function lm(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Nx(i){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),a.onUploadCallback();let m;if(c instanceof Float32Array)m=i.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)m=i.SHORT;else if(c instanceof Uint32Array)m=i.UNSIGNED_INT;else if(c instanceof Int32Array)m=i.INT;else if(c instanceof Int8Array)m=i.BYTE;else if(c instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:m,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((m,g)=>m.start-g.start);let f=0;for(let m=1;m<u.length;m++){let g=u[f],x=u[m];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++f,u[f]=x)}u.length=f+1;for(let m=0,g=u.length;m<g;m++){let x=u[m];i.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var Ux=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Fx=`#ifdef USE_ALPHAHASH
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
#endif`,Ox=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Bx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,kx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,zx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Hx=`#ifdef USE_AOMAP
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
#endif`,Vx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Gx=`#ifdef USE_BATCHING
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
#endif`,Wx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Xx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,qx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Yx=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Zx=`#ifdef USE_IRIDESCENCE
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
#endif`,Kx=`#ifdef USE_BUMPMAP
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
#endif`,Jx=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,$x=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,jx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Qx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,e_=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,t_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,n_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,i_=`#if defined( USE_COLOR_ALPHA )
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
#endif`,s_=`#define PI 3.141592653589793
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
} // validated`,r_=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,o_=`vec3 transformedNormal = objectNormal;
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
#endif`,a_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,l_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,c_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,h_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,u_="gl_FragColor = linearToOutputTexel( gl_FragColor );",f_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,d_=`#ifdef USE_ENVMAP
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
#endif`,p_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,m_=`#ifdef USE_ENVMAP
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
#endif`,g_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,x_=`#ifdef USE_ENVMAP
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
#endif`,__=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,y_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,v_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,M_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,S_=`#ifdef USE_GRADIENTMAP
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
}`,b_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,A_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,w_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,T_=`uniform bool receiveShadow;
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
#endif`,E_=`#ifdef USE_ENVMAP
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
#endif`,R_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,C_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,I_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,P_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,L_=`PhysicalMaterial material;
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
#endif`,D_=`struct PhysicalMaterial {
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
}`,N_=`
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
#endif`,U_=`#if defined( RE_IndirectDiffuse )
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
#endif`,F_=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,O_=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,B_=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,k_=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,z_=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,H_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,V_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,G_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,W_=`#if defined( USE_POINTS_UV )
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
#endif`,X_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,q_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Y_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Z_=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,K_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,J_=`#ifdef USE_MORPHTARGETS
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
#endif`,$_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,j_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Q_=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,e1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,t1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,n1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,i1=`#ifdef USE_NORMALMAP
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
#endif`,s1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,r1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,o1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,a1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,l1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,c1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,h1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,u1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,f1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,d1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,p1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,m1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,g1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,x1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,_1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,y1=`float getShadowMask() {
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
}`,v1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,M1=`#ifdef USE_SKINNING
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
#endif`,S1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,b1=`#ifdef USE_SKINNING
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
#endif`,A1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,w1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,T1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,E1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,R1=`#ifdef USE_TRANSMISSION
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
#endif`,C1=`#ifdef USE_TRANSMISSION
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
#endif`,I1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,P1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,L1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,D1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,N1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,U1=`uniform sampler2D t2D;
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
}`,F1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,O1=`#ifdef ENVMAP_TYPE_CUBE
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
}`,B1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,k1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,z1=`#include <common>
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
}`,H1=`#if DEPTH_PACKING == 3200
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
}`,V1=`#define DISTANCE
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
}`,G1=`#define DISTANCE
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
}`,W1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,X1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,q1=`uniform float scale;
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
}`,Y1=`uniform vec3 diffuse;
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
}`,Z1=`#include <common>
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
}`,K1=`uniform vec3 diffuse;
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
}`,J1=`#define LAMBERT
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
}`,$1=`#define LAMBERT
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
}`,j1=`#define MATCAP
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
}`,Q1=`#define MATCAP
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
}`,ey=`#define NORMAL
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
}`,ty=`#define NORMAL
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
}`,ny=`#define PHONG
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
}`,iy=`#define PHONG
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
}`,sy=`#define STANDARD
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
}`,ry=`#define STANDARD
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
}`,oy=`#define TOON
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
}`,ay=`#define TOON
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
}`,ly=`uniform float size;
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
}`,cy=`uniform vec3 diffuse;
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
}`,hy=`#include <common>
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
}`,uy=`uniform vec3 color;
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
}`,fy=`uniform float rotation;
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
}`,dy=`uniform vec3 diffuse;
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
}`,mt={alphahash_fragment:Ux,alphahash_pars_fragment:Fx,alphamap_fragment:Ox,alphamap_pars_fragment:Bx,alphatest_fragment:kx,alphatest_pars_fragment:zx,aomap_fragment:Hx,aomap_pars_fragment:Vx,batching_pars_vertex:Gx,batching_vertex:Wx,begin_vertex:Xx,beginnormal_vertex:qx,bsdfs:Yx,iridescence_fragment:Zx,bumpmap_pars_fragment:Kx,clipping_planes_fragment:Jx,clipping_planes_pars_fragment:$x,clipping_planes_pars_vertex:jx,clipping_planes_vertex:Qx,color_fragment:e_,color_pars_fragment:t_,color_pars_vertex:n_,color_vertex:i_,common:s_,cube_uv_reflection_fragment:r_,defaultnormal_vertex:o_,displacementmap_pars_vertex:a_,displacementmap_vertex:l_,emissivemap_fragment:c_,emissivemap_pars_fragment:h_,colorspace_fragment:u_,colorspace_pars_fragment:f_,envmap_fragment:d_,envmap_common_pars_fragment:p_,envmap_pars_fragment:m_,envmap_pars_vertex:g_,envmap_physical_pars_fragment:E_,envmap_vertex:x_,fog_vertex:__,fog_pars_vertex:y_,fog_fragment:v_,fog_pars_fragment:M_,gradientmap_pars_fragment:S_,lightmap_pars_fragment:b_,lights_lambert_fragment:A_,lights_lambert_pars_fragment:w_,lights_pars_begin:T_,lights_toon_fragment:R_,lights_toon_pars_fragment:C_,lights_phong_fragment:I_,lights_phong_pars_fragment:P_,lights_physical_fragment:L_,lights_physical_pars_fragment:D_,lights_fragment_begin:N_,lights_fragment_maps:U_,lights_fragment_end:F_,logdepthbuf_fragment:O_,logdepthbuf_pars_fragment:B_,logdepthbuf_pars_vertex:k_,logdepthbuf_vertex:z_,map_fragment:H_,map_pars_fragment:V_,map_particle_fragment:G_,map_particle_pars_fragment:W_,metalnessmap_fragment:X_,metalnessmap_pars_fragment:q_,morphinstance_vertex:Y_,morphcolor_vertex:Z_,morphnormal_vertex:K_,morphtarget_pars_vertex:J_,morphtarget_vertex:$_,normal_fragment_begin:j_,normal_fragment_maps:Q_,normal_pars_fragment:e1,normal_pars_vertex:t1,normal_vertex:n1,normalmap_pars_fragment:i1,clearcoat_normal_fragment_begin:s1,clearcoat_normal_fragment_maps:r1,clearcoat_pars_fragment:o1,iridescence_pars_fragment:a1,opaque_fragment:l1,packing:c1,premultiplied_alpha_fragment:h1,project_vertex:u1,dithering_fragment:f1,dithering_pars_fragment:d1,roughnessmap_fragment:p1,roughnessmap_pars_fragment:m1,shadowmap_pars_fragment:g1,shadowmap_pars_vertex:x1,shadowmap_vertex:_1,shadowmask_pars_fragment:y1,skinbase_vertex:v1,skinning_pars_vertex:M1,skinning_vertex:S1,skinnormal_vertex:b1,specularmap_fragment:A1,specularmap_pars_fragment:w1,tonemapping_fragment:T1,tonemapping_pars_fragment:E1,transmission_fragment:R1,transmission_pars_fragment:C1,uv_pars_fragment:I1,uv_pars_vertex:P1,uv_vertex:L1,worldpos_vertex:D1,background_vert:N1,background_frag:U1,backgroundCube_vert:F1,backgroundCube_frag:O1,cube_vert:B1,cube_frag:k1,depth_vert:z1,depth_frag:H1,distanceRGBA_vert:V1,distanceRGBA_frag:G1,equirect_vert:W1,equirect_frag:X1,linedashed_vert:q1,linedashed_frag:Y1,meshbasic_vert:Z1,meshbasic_frag:K1,meshlambert_vert:J1,meshlambert_frag:$1,meshmatcap_vert:j1,meshmatcap_frag:Q1,meshnormal_vert:ey,meshnormal_frag:ty,meshphong_vert:ny,meshphong_frag:iy,meshphysical_vert:sy,meshphysical_frag:ry,meshtoon_vert:oy,meshtoon_frag:ay,points_vert:ly,points_frag:cy,shadow_vert:hy,shadow_frag:uy,sprite_vert:fy,sprite_frag:dy},we={common:{diffuse:{value:new He(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new dt},alphaMap:{value:null},alphaMapTransform:{value:new dt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new dt}},envmap:{envMap:{value:null},envMapRotation:{value:new dt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new dt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new dt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new dt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new dt},normalScale:{value:new Pe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new dt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new dt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new dt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new dt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new He(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new He(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new dt},alphaTest:{value:0},uvTransform:{value:new dt}},sprite:{diffuse:{value:new He(16777215)},opacity:{value:1},center:{value:new Pe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new dt},alphaMap:{value:null},alphaMapTransform:{value:new dt},alphaTest:{value:0}}},Zi={basic:{uniforms:Un([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.fog]),vertexShader:mt.meshbasic_vert,fragmentShader:mt.meshbasic_frag},lambert:{uniforms:Un([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new He(0)}}]),vertexShader:mt.meshlambert_vert,fragmentShader:mt.meshlambert_frag},phong:{uniforms:Un([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new He(0)},specular:{value:new He(1118481)},shininess:{value:30}}]),vertexShader:mt.meshphong_vert,fragmentShader:mt.meshphong_frag},standard:{uniforms:Un([we.common,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.roughnessmap,we.metalnessmap,we.fog,we.lights,{emissive:{value:new He(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:mt.meshphysical_vert,fragmentShader:mt.meshphysical_frag},toon:{uniforms:Un([we.common,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.gradientmap,we.fog,we.lights,{emissive:{value:new He(0)}}]),vertexShader:mt.meshtoon_vert,fragmentShader:mt.meshtoon_frag},matcap:{uniforms:Un([we.common,we.bumpmap,we.normalmap,we.displacementmap,we.fog,{matcap:{value:null}}]),vertexShader:mt.meshmatcap_vert,fragmentShader:mt.meshmatcap_frag},points:{uniforms:Un([we.points,we.fog]),vertexShader:mt.points_vert,fragmentShader:mt.points_frag},dashed:{uniforms:Un([we.common,we.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:mt.linedashed_vert,fragmentShader:mt.linedashed_frag},depth:{uniforms:Un([we.common,we.displacementmap]),vertexShader:mt.depth_vert,fragmentShader:mt.depth_frag},normal:{uniforms:Un([we.common,we.bumpmap,we.normalmap,we.displacementmap,{opacity:{value:1}}]),vertexShader:mt.meshnormal_vert,fragmentShader:mt.meshnormal_frag},sprite:{uniforms:Un([we.sprite,we.fog]),vertexShader:mt.sprite_vert,fragmentShader:mt.sprite_frag},background:{uniforms:{uvTransform:{value:new dt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:mt.background_vert,fragmentShader:mt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new dt}},vertexShader:mt.backgroundCube_vert,fragmentShader:mt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:mt.cube_vert,fragmentShader:mt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:mt.equirect_vert,fragmentShader:mt.equirect_frag},distanceRGBA:{uniforms:Un([we.common,we.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:mt.distanceRGBA_vert,fragmentShader:mt.distanceRGBA_frag},shadow:{uniforms:Un([we.lights,we.fog,{color:{value:new He(0)},opacity:{value:1}}]),vertexShader:mt.shadow_vert,fragmentShader:mt.shadow_frag}};Zi.physical={uniforms:Un([Zi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new dt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new dt},clearcoatNormalScale:{value:new Pe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new dt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new dt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new dt},sheen:{value:0},sheenColor:{value:new He(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new dt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new dt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new dt},transmissionSamplerSize:{value:new Pe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new dt},attenuationDistance:{value:0},attenuationColor:{value:new He(0)},specularColor:{value:new He(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new dt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new dt},anisotropyVector:{value:new Pe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new dt}}]),vertexShader:mt.meshphysical_vert,fragmentShader:mt.meshphysical_frag};var fh={r:0,b:0,g:0},ur=new pi,py=new at;function my(i,e,t,n,s,r,o){let a=new He(0),l=r===!0?0:1,c,h,u=null,f=0,m=null;function g(v){let _=v.isScene===!0?v.background:null;return _&&_.isTexture&&(_=(v.backgroundBlurriness>0?t:e).get(_)),_}function x(v){let _=!1,A=g(v);A===null?p(a,l):A&&A.isColor&&(p(A,1),_=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?n.buffers.color.setClear(0,0,0,1,o):S==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function d(v,_){let A=g(_);A&&(A.isCubeTexture||A.mapping===Oa)?(h===void 0&&(h=new yn(new Ls(1,1,1),new Ci({name:"BackgroundCubeMaterial",uniforms:hr(Zi.backgroundCube.uniforms),vertexShader:Zi.backgroundCube.vertexShader,fragmentShader:Zi.backgroundCube.fragmentShader,side:Hn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(S,T,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),ur.copy(_.backgroundRotation),ur.x*=-1,ur.y*=-1,ur.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(ur.y*=-1,ur.z*=-1),h.material.uniforms.envMap.value=A,h.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(py.makeRotationFromEuler(ur)),h.material.toneMapped=Tt.getTransfer(A.colorSpace)!==Gt,(u!==A||f!==A.version||m!==i.toneMapping)&&(h.material.needsUpdate=!0,u=A,f=A.version,m=i.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null)):A&&A.isTexture&&(c===void 0&&(c=new yn(new Ii(2,2),new Ci({name:"BackgroundMaterial",uniforms:hr(Zi.background.uniforms),vertexShader:Zi.background.vertexShader,fragmentShader:Zi.background.fragmentShader,side:Ri,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=A,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=Tt.getTransfer(A.colorSpace)!==Gt,A.matrixAutoUpdate===!0&&A.updateMatrix(),c.material.uniforms.uvTransform.value.copy(A.matrix),(u!==A||f!==A.version||m!==i.toneMapping)&&(c.material.needsUpdate=!0,u=A,f=A.version,m=i.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null))}function p(v,_){v.getRGB(fh,of(i)),n.buffers.color.setClear(fh.r,fh.g,fh.b,_,o)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(v,_=1){a.set(v),l=_,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(v){l=v,p(a,l)},render:x,addToRenderList:d,dispose:y}}function gy(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(M,P,B,V,K){let se=!1,q=u(V,B,P);r!==q&&(r=q,c(r.object)),se=m(M,V,B,K),se&&g(M,V,B,K),K!==null&&e.update(K,i.ELEMENT_ARRAY_BUFFER),(se||o)&&(o=!1,_(M,P,B,V),K!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(K).buffer))}function l(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function h(M){return i.deleteVertexArray(M)}function u(M,P,B){let V=B.wireframe===!0,K=n[M.id];K===void 0&&(K={},n[M.id]=K);let se=K[P.id];se===void 0&&(se={},K[P.id]=se);let q=se[V];return q===void 0&&(q=f(l()),se[V]=q),q}function f(M){let P=[],B=[],V=[];for(let K=0;K<t;K++)P[K]=0,B[K]=0,V[K]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:B,attributeDivisors:V,object:M,attributes:{},index:null}}function m(M,P,B,V){let K=r.attributes,se=P.attributes,q=0,pe=B.getAttributes();for(let $ in pe)if(pe[$].location>=0){let j=K[$],ie=se[$];if(ie===void 0&&($==="instanceMatrix"&&M.instanceMatrix&&(ie=M.instanceMatrix),$==="instanceColor"&&M.instanceColor&&(ie=M.instanceColor)),j===void 0||j.attribute!==ie||ie&&j.data!==ie.data)return!0;q++}return r.attributesNum!==q||r.index!==V}function g(M,P,B,V){let K={},se=P.attributes,q=0,pe=B.getAttributes();for(let $ in pe)if(pe[$].location>=0){let j=se[$];j===void 0&&($==="instanceMatrix"&&M.instanceMatrix&&(j=M.instanceMatrix),$==="instanceColor"&&M.instanceColor&&(j=M.instanceColor));let ie={};ie.attribute=j,j&&j.data&&(ie.data=j.data),K[$]=ie,q++}r.attributes=K,r.attributesNum=q,r.index=V}function x(){let M=r.newAttributes;for(let P=0,B=M.length;P<B;P++)M[P]=0}function d(M){p(M,0)}function p(M,P){let B=r.newAttributes,V=r.enabledAttributes,K=r.attributeDivisors;B[M]=1,V[M]===0&&(i.enableVertexAttribArray(M),V[M]=1),K[M]!==P&&(i.vertexAttribDivisor(M,P),K[M]=P)}function y(){let M=r.newAttributes,P=r.enabledAttributes;for(let B=0,V=P.length;B<V;B++)P[B]!==M[B]&&(i.disableVertexAttribArray(B),P[B]=0)}function v(M,P,B,V,K,se,q){q===!0?i.vertexAttribIPointer(M,P,B,K,se):i.vertexAttribPointer(M,P,B,V,K,se)}function _(M,P,B,V){x();let K=V.attributes,se=B.getAttributes(),q=P.defaultAttributeValues;for(let pe in se){let $=se[pe];if($.location>=0){let ve=K[pe];if(ve===void 0&&(pe==="instanceMatrix"&&M.instanceMatrix&&(ve=M.instanceMatrix),pe==="instanceColor"&&M.instanceColor&&(ve=M.instanceColor)),ve!==void 0){let j=ve.normalized,ie=ve.itemSize,ge=e.get(ve);if(ge===void 0)continue;let Ie=ge.buffer,Y=ge.type,le=ge.bytesPerElement,ue=Y===i.INT||Y===i.UNSIGNED_INT||ve.gpuType===Lc;if(ve.isInterleavedBufferAttribute){let fe=ve.data,Te=fe.stride,je=ve.offset;if(fe.isInstancedInterleavedBuffer){for(let Ce=0;Ce<$.locationSize;Ce++)p($.location+Ce,fe.meshPerAttribute);M.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=fe.meshPerAttribute*fe.count)}else for(let Ce=0;Ce<$.locationSize;Ce++)d($.location+Ce);i.bindBuffer(i.ARRAY_BUFFER,Ie);for(let Ce=0;Ce<$.locationSize;Ce++)v($.location+Ce,ie/$.locationSize,Y,j,Te*le,(je+ie/$.locationSize*Ce)*le,ue)}else{if(ve.isInstancedBufferAttribute){for(let fe=0;fe<$.locationSize;fe++)p($.location+fe,ve.meshPerAttribute);M.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=ve.meshPerAttribute*ve.count)}else for(let fe=0;fe<$.locationSize;fe++)d($.location+fe);i.bindBuffer(i.ARRAY_BUFFER,Ie);for(let fe=0;fe<$.locationSize;fe++)v($.location+fe,ie/$.locationSize,Y,j,ie*le,ie/$.locationSize*fe*le,ue)}}else if(q!==void 0){let j=q[pe];if(j!==void 0)switch(j.length){case 2:i.vertexAttrib2fv($.location,j);break;case 3:i.vertexAttrib3fv($.location,j);break;case 4:i.vertexAttrib4fv($.location,j);break;default:i.vertexAttrib1fv($.location,j)}}}}y()}function A(){C();for(let M in n){let P=n[M];for(let B in P){let V=P[B];for(let K in V)h(V[K].object),delete V[K];delete P[B]}delete n[M]}}function S(M){if(n[M.id]===void 0)return;let P=n[M.id];for(let B in P){let V=P[B];for(let K in V)h(V[K].object),delete V[K];delete P[B]}delete n[M.id]}function T(M){for(let P in n){let B=n[P];if(B[M.id]===void 0)continue;let V=B[M.id];for(let K in V)h(V[K].object),delete V[K];delete B[M.id]}}function C(){w(),o=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:w,dispose:A,releaseStatesOfGeometry:S,releaseStatesOfProgram:T,initAttributes:x,enableAttribute:d,disableUnusedAttributes:y}}function xy(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function o(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function a(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let m=0;for(let g=0;g<u;g++)m+=h[g];t.update(m,n,1)}function l(c,h,u,f){if(u===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let g=0;g<c.length;g++)o(c[g],h[g],f[g]);else{m.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,u);let g=0;for(let x=0;x<u;x++)g+=h[x]*f[x];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function _y(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let T=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(T){return!(T!==oi&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){let C=T===lo&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(T!==Yi&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==mi&&!C)}function l(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,f=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=g>0,S=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:m,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:d,maxAttributes:p,maxVertexUniforms:y,maxVaryings:v,maxFragmentUniforms:_,vertexTextures:A,maxSamples:S}}function yy(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Oi,a=new dt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let m=u.length!==0||f||n!==0||s;return s=f,n=u.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,m){let g=u.clippingPlanes,x=u.clipIntersection,d=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!d)r?h(null):c();else{let y=r?0:n,v=y*4,_=p.clippingState||null;l.value=_,_=h(g,f,v,m);for(let A=0;A!==v;++A)_[A]=t[A];p.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,m,g){let x=u!==null?u.length:0,d=null;if(x!==0){if(d=l.value,g!==!0||d===null){let p=m+x*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(d===null||d.length<p)&&(d=new Float32Array(p));for(let v=0,_=m;v!==x;++v,_+=4)o.copy(u[v]).applyMatrix4(y,a),o.normal.toArray(d,_),d[_+3]=o.constant}l.value=d,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,d}}function vy(i){let e=new WeakMap;function t(o,a){return a===ro?o.mapping=ar:a===Ic&&(o.mapping=lr),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===ro||a===Ic)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new ic(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var po=4,k0=[.125,.215,.35,.446,.526,.582],pr=20,uf=new rr,z0=new He,ff=null,df=0,pf=0,mf=!1,dr=(1+Math.sqrt(5))/2,fo=1/dr,H0=[new F(-dr,fo,0),new F(dr,fo,0),new F(-fo,0,dr),new F(fo,0,dr),new F(0,dr,-fo),new F(0,dr,fo),new F(-1,1,-1),new F(1,1,-1),new F(-1,1,1),new F(1,1,1)],My=new F,mh=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=My}=r;ff=this._renderer.getRenderTarget(),df=this._renderer.getActiveCubeFace(),pf=this._renderer.getActiveMipmapLevel(),mf=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=W0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=G0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(ff,df,pf),this._renderer.xr.enabled=mf,e.scissorTest=!1,dh(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ar||e.mapping===lr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),ff=this._renderer.getRenderTarget(),df=this._renderer.getActiveCubeFace(),pf=this._renderer.getActiveMipmapLevel(),mf=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:kn,minFilter:kn,generateMipmaps:!1,type:lo,format:oi,colorSpace:In,depthBuffer:!1},s=V0(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=V0(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Sy(r)),this._blurMaterial=by(r,e,t)}return s}_compileMaterial(e){let t=new yn(this._lodPlanes[0],e);this._renderer.compile(t,uf)}_sceneToCubeUV(e,t,n,s,r){let l=new dn(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,m=u.toneMapping;u.getClearColor(z0),u.toneMapping=gs,u.autoClear=!1;let g=new An({name:"PMREM.Background",side:Hn,depthWrite:!1,depthTest:!1}),x=new yn(new Ls,g),d=!1,p=e.background;p?p.isColor&&(g.color.copy(p),e.background=null,d=!0):(g.color.copy(z0),d=!0);for(let y=0;y<6;y++){let v=y%3;v===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[y],r.y,r.z)):v===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[y]));let _=this._cubeSize;dh(s,v*_,y>2?_:0,_,_),u.setRenderTarget(s),d&&u.render(x,l),u.render(e,l)}x.geometry.dispose(),x.material.dispose(),u.toneMapping=m,u.autoClear=f,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===ar||e.mapping===lr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=W0()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=G0());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new yn(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;dh(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,uf)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=H0[(s-r-1)%H0.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new yn(this._lodPlanes[s],c),f=c.uniforms,m=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*pr-1),x=r/g,d=isFinite(r)?1+Math.floor(h*x):pr;d>pr&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${pr}`);let p=[],y=0;for(let T=0;T<pr;++T){let C=T/x,w=Math.exp(-C*C/2);p.push(w),T===0?y+=w:T<d&&(y+=2*w)}for(let T=0;T<p.length;T++)p[T]=p[T]/y;f.envMap.value=e.texture,f.samples.value=d,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:v}=this;f.dTheta.value=g,f.mipInt.value=v-n;let _=this._sizeLods[s],A=3*_*(s>v-po?s-v+po:0),S=4*(this._cubeSize-_);dh(t,A,S,3*_,2*_),l.setRenderTarget(t),l.render(u,uf)}};function Sy(i){let e=[],t=[],n=[],s=i,r=i-po+1+k0.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let l=1/a;o>i-po?l=k0[o-i+po-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],m=6,g=6,x=3,d=2,p=1,y=new Float32Array(x*g*m),v=new Float32Array(d*g*m),_=new Float32Array(p*g*m);for(let S=0;S<m;S++){let T=S%3*2/3-1,C=S>2?0:-1,w=[T,C,0,T+2/3,C,0,T+2/3,C+1,0,T,C,0,T+2/3,C+1,0,T,C+1,0];y.set(w,x*g*S),v.set(f,d*g*S);let M=[S,S,S,S,S,S];_.set(M,p*g*S)}let A=new sn;A.setAttribute("position",new Wt(y,x)),A.setAttribute("uv",new Wt(v,d)),A.setAttribute("faceIndex",new Wt(_,p)),e.push(A),s>po&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function V0(i,e,t){let n=new Hi(i,e,t);return n.texture.mapping=Oa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function dh(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function by(i,e,t){let n=new Float32Array(pr),s=new F(0,1,0);return new Ci({name:"SphericalGaussianBlur",defines:{n:pr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:wf(),fragmentShader:`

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
		`,blending:ms,depthTest:!1,depthWrite:!1})}function G0(){return new Ci({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:wf(),fragmentShader:`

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
		`,blending:ms,depthTest:!1,depthWrite:!1})}function W0(){return new Ci({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:wf(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ms,depthTest:!1,depthWrite:!1})}function wf(){return`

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
	`}function Ay(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===ro||l===Ic,h=l===ar||l===lr;if(c||h){let u=e.get(a),f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return t===null&&(t=new mh(i)),u=c?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let m=a.image;return c&&m&&m.height>0||h&&m&&s(m)?(t===null&&(t=new mh(i)),u=c?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function wy(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Xa("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Ty(i,e,t,n){let s={},r=new WeakMap;function o(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",o),delete s[f.id];let m=r.get(f);m&&(e.remove(m),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function l(u){let f=u.attributes;for(let m in f)e.update(f[m],i.ARRAY_BUFFER)}function c(u){let f=[],m=u.index,g=u.attributes.position,x=0;if(m!==null){let y=m.array;x=m.version;for(let v=0,_=y.length;v<_;v+=3){let A=y[v+0],S=y[v+1],T=y[v+2];f.push(A,S,S,T,T,A)}}else if(g!==void 0){let y=g.array;x=g.version;for(let v=0,_=y.length/3-1;v<_;v+=3){let A=v+0,S=v+1,T=v+2;f.push(A,S,S,T,T,A)}}else return;let d=new(rf(f)?ra:sa)(f,1);d.version=x;let p=r.get(u);p&&e.remove(p),r.set(u,d)}function h(u){let f=r.get(u);if(f){let m=u.index;m!==null&&f.version<m.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function Ey(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,m){i.drawElements(n,m,r,f*o),t.update(m,n,1)}function c(f,m,g){g!==0&&(i.drawElementsInstanced(n,m,r,f*o,g),t.update(m,n,g))}function h(f,m,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,m,0,r,f,0,g);let d=0;for(let p=0;p<g;p++)d+=m[p];t.update(d,n,1)}function u(f,m,g,x){if(g===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<f.length;p++)c(f[p]/o,m[p],x[p]);else{d.multiDrawElementsInstancedWEBGL(n,m,0,r,f,0,x,0,g);let p=0;for(let y=0;y<g;y++)p+=m[y]*x[y];t.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Ry(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Cy(i,e,t){let n=new WeakMap,s=new Ot;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let w=function(){T.dispose(),n.delete(a),a.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let m=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,d=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],v=0;m===!0&&(v=1),g===!0&&(v=2),x===!0&&(v=3);let _=a.attributes.position.count*v,A=1;_>e.maxTextureSize&&(A=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);let S=new Float32Array(_*A*4*u),T=new na(S,_,A,u);T.type=mi,T.needsUpdate=!0;let C=v*4;for(let M=0;M<u;M++){let P=d[M],B=p[M],V=y[M],K=_*A*4*M;for(let se=0;se<P.count;se++){let q=se*C;m===!0&&(s.fromBufferAttribute(P,se),S[K+q+0]=s.x,S[K+q+1]=s.y,S[K+q+2]=s.z,S[K+q+3]=0),g===!0&&(s.fromBufferAttribute(B,se),S[K+q+4]=s.x,S[K+q+5]=s.y,S[K+q+6]=s.z,S[K+q+7]=0),x===!0&&(s.fromBufferAttribute(V,se),S[K+q+8]=s.x,S[K+q+9]=s.y,S[K+q+10]=s.z,S[K+q+11]=V.itemSize===4?s.w:1)}}f={count:u,texture:T,size:new Pe(_,A)},n.set(a,f),a.addEventListener("dispose",w)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let m=0;for(let x=0;x<c.length;x++)m+=c[x];let g=a.morphTargetsRelative?1:1-m;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function Iy(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}var cm=new _n,X0=new xa(1,1),hm=new na,um=new tc,fm=new aa,q0=[],Y0=[],Z0=new Float32Array(16),K0=new Float32Array(9),J0=new Float32Array(4);function go(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=q0[s];if(r===void 0&&(r=new Float32Array(s),q0[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function vn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Mn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function xh(i,e){let t=Y0[e];t===void 0&&(t=new Int32Array(e),Y0[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Py(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Ly(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;i.uniform2fv(this.addr,e),Mn(t,e)}}function Dy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(vn(t,e))return;i.uniform3fv(this.addr,e),Mn(t,e)}}function Ny(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;i.uniform4fv(this.addr,e),Mn(t,e)}}function Uy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Mn(t,e)}else{if(vn(t,n))return;J0.set(n),i.uniformMatrix2fv(this.addr,!1,J0),Mn(t,n)}}function Fy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Mn(t,e)}else{if(vn(t,n))return;K0.set(n),i.uniformMatrix3fv(this.addr,!1,K0),Mn(t,n)}}function Oy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Mn(t,e)}else{if(vn(t,n))return;Z0.set(n),i.uniformMatrix4fv(this.addr,!1,Z0),Mn(t,n)}}function By(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function ky(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;i.uniform2iv(this.addr,e),Mn(t,e)}}function zy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vn(t,e))return;i.uniform3iv(this.addr,e),Mn(t,e)}}function Hy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;i.uniform4iv(this.addr,e),Mn(t,e)}}function Vy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Gy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;i.uniform2uiv(this.addr,e),Mn(t,e)}}function Wy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vn(t,e))return;i.uniform3uiv(this.addr,e),Mn(t,e)}}function Xy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;i.uniform4uiv(this.addr,e),Mn(t,e)}}function qy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(X0.compareFunction=tf,r=X0):r=cm,t.setTexture2D(e||r,s)}function Yy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||um,s)}function Zy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||fm,s)}function Ky(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||hm,s)}function Jy(i){switch(i){case 5126:return Py;case 35664:return Ly;case 35665:return Dy;case 35666:return Ny;case 35674:return Uy;case 35675:return Fy;case 35676:return Oy;case 5124:case 35670:return By;case 35667:case 35671:return ky;case 35668:case 35672:return zy;case 35669:case 35673:return Hy;case 5125:return Vy;case 36294:return Gy;case 36295:return Wy;case 36296:return Xy;case 35678:case 36198:case 36298:case 36306:case 35682:return qy;case 35679:case 36299:case 36307:return Yy;case 35680:case 36300:case 36308:case 36293:return Zy;case 36289:case 36303:case 36311:case 36292:return Ky}}function $y(i,e){i.uniform1fv(this.addr,e)}function jy(i,e){let t=go(e,this.size,2);i.uniform2fv(this.addr,t)}function Qy(i,e){let t=go(e,this.size,3);i.uniform3fv(this.addr,t)}function ev(i,e){let t=go(e,this.size,4);i.uniform4fv(this.addr,t)}function tv(i,e){let t=go(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function nv(i,e){let t=go(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function iv(i,e){let t=go(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function sv(i,e){i.uniform1iv(this.addr,e)}function rv(i,e){i.uniform2iv(this.addr,e)}function ov(i,e){i.uniform3iv(this.addr,e)}function av(i,e){i.uniform4iv(this.addr,e)}function lv(i,e){i.uniform1uiv(this.addr,e)}function cv(i,e){i.uniform2uiv(this.addr,e)}function hv(i,e){i.uniform3uiv(this.addr,e)}function uv(i,e){i.uniform4uiv(this.addr,e)}function fv(i,e,t){let n=this.cache,s=e.length,r=xh(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),Mn(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||cm,r[o])}function dv(i,e,t){let n=this.cache,s=e.length,r=xh(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),Mn(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||um,r[o])}function pv(i,e,t){let n=this.cache,s=e.length,r=xh(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),Mn(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||fm,r[o])}function mv(i,e,t){let n=this.cache,s=e.length,r=xh(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),Mn(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||hm,r[o])}function gv(i){switch(i){case 5126:return $y;case 35664:return jy;case 35665:return Qy;case 35666:return ev;case 35674:return tv;case 35675:return nv;case 35676:return iv;case 5124:case 35670:return sv;case 35667:case 35671:return rv;case 35668:case 35672:return ov;case 35669:case 35673:return av;case 5125:return lv;case 36294:return cv;case 36295:return hv;case 36296:return uv;case 35678:case 36198:case 36298:case 36306:case 35682:return fv;case 35679:case 36299:case 36307:return dv;case 35680:case 36300:case 36308:case 36293:return pv;case 36289:case 36303:case 36311:case 36292:return mv}}var xf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Jy(t.type)}},_f=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=gv(t.type)}},yf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},gf=/(\w+)(\])?(\[|\.)?/g;function $0(i,e){i.seq.push(e),i.map[e.id]=e}function xv(i,e,t){let n=i.name,s=n.length;for(gf.lastIndex=0;;){let r=gf.exec(n),o=gf.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){$0(t,c===void 0?new xf(a,i,e):new _f(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new yf(a),$0(t,u)),t=u}}}var mo=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);xv(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function j0(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var _v=37297,yv=0;function vv(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Q0=new dt;function Mv(i){Tt._getMatrix(Q0,Tt.workingColorSpace,i);let e=`mat3( ${Q0.elements.map(t=>t.toFixed(4))} )`;switch(Tt.getTransfer(i)){case ea:return[e,"LinearTransferOETF"];case Gt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function em(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+vv(i.getShaderSource(e),o)}else return s}function Sv(i,e){let t=Mv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function bv(i,e){let t;switch(e){case l0:t="Linear";break;case c0:t="Reinhard";break;case h0:t="Cineon";break;case u0:t="ACESFilmic";break;case d0:t="AgX";break;case p0:t="Neutral";break;case f0:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var ph=new F;function Av(){Tt.getLuminanceCoefficients(ph);let i=ph.x.toFixed(4),e=ph.y.toFixed(4),t=ph.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function wv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(qa).join(`
`)}function Tv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Ev(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function qa(i){return i!==""}function tm(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function nm(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Rv=/^[ \t]*#include +<([\w\d./]+)>/gm;function vf(i){return i.replace(Rv,Iv)}var Cv=new Map;function Iv(i,e){let t=mt[e];if(t===void 0){let n=Cv.get(e);if(n!==void 0)t=mt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return vf(t)}var Pv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function im(i){return i.replace(Pv,Lv)}function Lv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function sm(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function Dv(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===zu?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Mc?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===qi&&(e="SHADOWMAP_TYPE_VSM"),e}function Nv(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ar:case lr:e="ENVMAP_TYPE_CUBE";break;case Oa:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Uv(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===lr&&(e="ENVMAP_MODE_REFRACTION"),e}function Fv(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Cc:e="ENVMAP_BLENDING_MULTIPLY";break;case o0:e="ENVMAP_BLENDING_MIX";break;case a0:e="ENVMAP_BLENDING_ADD";break}return e}function Ov(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Bv(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Dv(t),c=Nv(t),h=Uv(t),u=Fv(t),f=Ov(t),m=wv(t),g=Tv(r),x=s.createProgram(),d,p,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(qa).join(`
`),d.length>0&&(d+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(qa).join(`
`),p.length>0&&(p+=`
`)):(d=[sm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(qa).join(`
`),p=[sm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==gs?"#define TONE_MAPPING":"",t.toneMapping!==gs?mt.tonemapping_pars_fragment:"",t.toneMapping!==gs?bv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",mt.colorspace_pars_fragment,Sv("linearToOutputTexel",t.outputColorSpace),Av(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(qa).join(`
`)),o=vf(o),o=tm(o,t),o=nm(o,t),a=vf(a),a=tm(a,t),a=nm(a,t),o=im(o),a=im(a),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,d=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,p=["#define varying in",t.glslVersion===nf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===nf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let v=y+d+o,_=y+p+a,A=j0(s,s.VERTEX_SHADER,v),S=j0(s,s.FRAGMENT_SHADER,_);s.attachShader(x,A),s.attachShader(x,S),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function T(P){if(i.debug.checkShaderErrors){let B=s.getProgramInfoLog(x).trim(),V=s.getShaderInfoLog(A).trim(),K=s.getShaderInfoLog(S).trim(),se=!0,q=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(se=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,A,S);else{let pe=em(s,A,"vertex"),$=em(s,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+B+`
`+pe+`
`+$)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(V===""||K==="")&&(q=!1);q&&(P.diagnostics={runnable:se,programLog:B,vertexShader:{log:V,prefix:d},fragmentShader:{log:K,prefix:p}})}s.deleteShader(A),s.deleteShader(S),C=new mo(s,x),w=Ev(s,x)}let C;this.getUniforms=function(){return C===void 0&&T(this),C};let w;this.getAttributes=function(){return w===void 0&&T(this),w};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(x,_v)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=yv++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=A,this.fragmentShader=S,this}var kv=0,Mf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Sf(e),t.set(e,n)),n}},Sf=class{constructor(e){this.id=kv++,this.code=e,this.usedTimes=0}};function zv(i,e,t,n,s,r,o){let a=new ia,l=new Mf,c=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,m=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(w){return c.add(w),w===0?"uv":`uv${w}`}function d(w,M,P,B,V){let K=B.fog,se=V.geometry,q=w.isMeshStandardMaterial?B.environment:null,pe=(w.isMeshStandardMaterial?t:e).get(w.envMap||q),$=pe&&pe.mapping===Oa?pe.image.height:null,ve=g[w.type];w.precision!==null&&(m=s.getMaxPrecision(w.precision),m!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",m,"instead."));let j=se.morphAttributes.position||se.morphAttributes.normal||se.morphAttributes.color,ie=j!==void 0?j.length:0,ge=0;se.morphAttributes.position!==void 0&&(ge=1),se.morphAttributes.normal!==void 0&&(ge=2),se.morphAttributes.color!==void 0&&(ge=3);let Ie,Y,le,ue;if(ve){let Dt=Zi[ve];Ie=Dt.vertexShader,Y=Dt.fragmentShader}else Ie=w.vertexShader,Y=w.fragmentShader,l.update(w),le=l.getVertexShaderID(w),ue=l.getFragmentShaderID(w);let fe=i.getRenderTarget(),Te=i.state.buffers.depth.getReversed(),je=V.isInstancedMesh===!0,Ce=V.isBatchedMesh===!0,rt=!!w.map,ft=!!w.matcap,ct=!!pe,U=!!w.aoMap,Xt=!!w.lightMap,ht=!!w.bumpMap,Ye=!!w.normalMap,Fe=!!w.displacementMap,zt=!!w.emissiveMap,Be=!!w.metalnessMap,L=!!w.roughnessMap,E=w.anisotropy>0,X=w.clearcoat>0,ce=w.dispersion>0,de=w.iridescence>0,ee=w.sheen>0,ze=w.transmission>0,be=E&&!!w.anisotropyMap,Oe=X&&!!w.clearcoatMap,gt=X&&!!w.clearcoatNormalMap,ye=X&&!!w.clearcoatRoughnessMap,Le=de&&!!w.iridescenceMap,ke=de&&!!w.iridescenceThicknessMap,et=ee&&!!w.sheenColorMap,Ne=ee&&!!w.sheenRoughnessMap,bt=!!w.specularMap,tt=!!w.specularColorMap,Lt=!!w.specularIntensityMap,k=ze&&!!w.transmissionMap,Ee=ze&&!!w.thicknessMap,ne=!!w.gradientMap,he=!!w.alphaMap,Re=w.alphaTest>0,Me=!!w.alphaHash,Ze=!!w.extensions,Kt=gs;w.toneMapped&&(fe===null||fe.isXRRenderTarget===!0)&&(Kt=i.toneMapping);let cn={shaderID:ve,shaderType:w.type,shaderName:w.name,vertexShader:Ie,fragmentShader:Y,defines:w.defines,customVertexShaderID:le,customFragmentShaderID:ue,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:m,batching:Ce,batchingColor:Ce&&V._colorsTexture!==null,instancing:je,instancingColor:je&&V.instanceColor!==null,instancingMorph:je&&V.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:fe===null?i.outputColorSpace:fe.isXRRenderTarget===!0?fe.texture.colorSpace:In,alphaToCoverage:!!w.alphaToCoverage,map:rt,matcap:ft,envMap:ct,envMapMode:ct&&pe.mapping,envMapCubeUVHeight:$,aoMap:U,lightMap:Xt,bumpMap:ht,normalMap:Ye,displacementMap:f&&Fe,emissiveMap:zt,normalMapObjectSpace:Ye&&w.normalMapType===y0,normalMapTangentSpace:Ye&&w.normalMapType===uh,metalnessMap:Be,roughnessMap:L,anisotropy:E,anisotropyMap:be,clearcoat:X,clearcoatMap:Oe,clearcoatNormalMap:gt,clearcoatRoughnessMap:ye,dispersion:ce,iridescence:de,iridescenceMap:Le,iridescenceThicknessMap:ke,sheen:ee,sheenColorMap:et,sheenRoughnessMap:Ne,specularMap:bt,specularColorMap:tt,specularIntensityMap:Lt,transmission:ze,transmissionMap:k,thicknessMap:Ee,gradientMap:ne,opaque:w.transparent===!1&&w.blending===Ys&&w.alphaToCoverage===!1,alphaMap:he,alphaTest:Re,alphaHash:Me,combine:w.combine,mapUv:rt&&x(w.map.channel),aoMapUv:U&&x(w.aoMap.channel),lightMapUv:Xt&&x(w.lightMap.channel),bumpMapUv:ht&&x(w.bumpMap.channel),normalMapUv:Ye&&x(w.normalMap.channel),displacementMapUv:Fe&&x(w.displacementMap.channel),emissiveMapUv:zt&&x(w.emissiveMap.channel),metalnessMapUv:Be&&x(w.metalnessMap.channel),roughnessMapUv:L&&x(w.roughnessMap.channel),anisotropyMapUv:be&&x(w.anisotropyMap.channel),clearcoatMapUv:Oe&&x(w.clearcoatMap.channel),clearcoatNormalMapUv:gt&&x(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ye&&x(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Le&&x(w.iridescenceMap.channel),iridescenceThicknessMapUv:ke&&x(w.iridescenceThicknessMap.channel),sheenColorMapUv:et&&x(w.sheenColorMap.channel),sheenRoughnessMapUv:Ne&&x(w.sheenRoughnessMap.channel),specularMapUv:bt&&x(w.specularMap.channel),specularColorMapUv:tt&&x(w.specularColorMap.channel),specularIntensityMapUv:Lt&&x(w.specularIntensityMap.channel),transmissionMapUv:k&&x(w.transmissionMap.channel),thicknessMapUv:Ee&&x(w.thicknessMap.channel),alphaMapUv:he&&x(w.alphaMap.channel),vertexTangents:!!se.attributes.tangent&&(Ye||E),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!se.attributes.color&&se.attributes.color.itemSize===4,pointsUvs:V.isPoints===!0&&!!se.attributes.uv&&(rt||he),fog:!!K,useFog:w.fog===!0,fogExp2:!!K&&K.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Te,skinning:V.isSkinnedMesh===!0,morphTargets:se.morphAttributes.position!==void 0,morphNormals:se.morphAttributes.normal!==void 0,morphColors:se.morphAttributes.color!==void 0,morphTargetsCount:ie,morphTextureStride:ge,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:Kt,decodeVideoTexture:rt&&w.map.isVideoTexture===!0&&Tt.getTransfer(w.map.colorSpace)===Gt,decodeVideoTextureEmissive:zt&&w.emissiveMap.isVideoTexture===!0&&Tt.getTransfer(w.emissiveMap.colorSpace)===Gt,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===wn,flipSided:w.side===Hn,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Ze&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ze&&w.extensions.multiDraw===!0||Ce)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return cn.vertexUv1s=c.has(1),cn.vertexUv2s=c.has(2),cn.vertexUv3s=c.has(3),c.clear(),cn}function p(w){let M=[];if(w.shaderID?M.push(w.shaderID):(M.push(w.customVertexShaderID),M.push(w.customFragmentShaderID)),w.defines!==void 0)for(let P in w.defines)M.push(P),M.push(w.defines[P]);return w.isRawShaderMaterial===!1&&(y(M,w),v(M,w),M.push(i.outputColorSpace)),M.push(w.customProgramCacheKey),M.join()}function y(w,M){w.push(M.precision),w.push(M.outputColorSpace),w.push(M.envMapMode),w.push(M.envMapCubeUVHeight),w.push(M.mapUv),w.push(M.alphaMapUv),w.push(M.lightMapUv),w.push(M.aoMapUv),w.push(M.bumpMapUv),w.push(M.normalMapUv),w.push(M.displacementMapUv),w.push(M.emissiveMapUv),w.push(M.metalnessMapUv),w.push(M.roughnessMapUv),w.push(M.anisotropyMapUv),w.push(M.clearcoatMapUv),w.push(M.clearcoatNormalMapUv),w.push(M.clearcoatRoughnessMapUv),w.push(M.iridescenceMapUv),w.push(M.iridescenceThicknessMapUv),w.push(M.sheenColorMapUv),w.push(M.sheenRoughnessMapUv),w.push(M.specularMapUv),w.push(M.specularColorMapUv),w.push(M.specularIntensityMapUv),w.push(M.transmissionMapUv),w.push(M.thicknessMapUv),w.push(M.combine),w.push(M.fogExp2),w.push(M.sizeAttenuation),w.push(M.morphTargetsCount),w.push(M.morphAttributeCount),w.push(M.numDirLights),w.push(M.numPointLights),w.push(M.numSpotLights),w.push(M.numSpotLightMaps),w.push(M.numHemiLights),w.push(M.numRectAreaLights),w.push(M.numDirLightShadows),w.push(M.numPointLightShadows),w.push(M.numSpotLightShadows),w.push(M.numSpotLightShadowsWithMaps),w.push(M.numLightProbes),w.push(M.shadowMapType),w.push(M.toneMapping),w.push(M.numClippingPlanes),w.push(M.numClipIntersection),w.push(M.depthPacking)}function v(w,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),w.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),w.push(a.mask)}function _(w){let M=g[w.type],P;if(M){let B=Zi[M];P=L0.clone(B.uniforms)}else P=w.uniforms;return P}function A(w,M){let P;for(let B=0,V=h.length;B<V;B++){let K=h[B];if(K.cacheKey===M){P=K,++P.usedTimes;break}}return P===void 0&&(P=new Bv(i,M,w,r),h.push(P)),P}function S(w){if(--w.usedTimes===0){let M=h.indexOf(w);h[M]=h[h.length-1],h.pop(),w.destroy()}}function T(w){l.remove(w)}function C(){l.dispose()}return{getParameters:d,getProgramCacheKey:p,getUniforms:_,acquireProgram:A,releaseProgram:S,releaseShaderCache:T,programs:h,dispose:C}}function Hv(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Vv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function rm(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function om(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u,f,m,g,x,d){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:f,material:m,groupOrder:g,renderOrder:u.renderOrder,z:x,group:d},i[e]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=m,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=x,p.group=d),e++,p}function a(u,f,m,g,x,d){let p=o(u,f,m,g,x,d);m.transmission>0?n.push(p):m.transparent===!0?s.push(p):t.push(p)}function l(u,f,m,g,x,d){let p=o(u,f,m,g,x,d);m.transmission>0?n.unshift(p):m.transparent===!0?s.unshift(p):t.unshift(p)}function c(u,f){t.length>1&&t.sort(u||Vv),n.length>1&&n.sort(f||rm),s.length>1&&s.sort(f||rm)}function h(){for(let u=e,f=i.length;u<f;u++){let m=i[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function Gv(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new om,i.set(n,[o])):s>=r.length?(o=new om,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Wv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new F,color:new He};break;case"SpotLight":t={position:new F,direction:new F,color:new He,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new He,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new He,groundColor:new He};break;case"RectAreaLight":t={color:new He,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function Xv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var qv=0;function Yv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Zv(i){let e=new Wv,t=Xv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new F);let s=new F,r=new at,o=new at;function a(c){let h=0,u=0,f=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let m=0,g=0,x=0,d=0,p=0,y=0,v=0,_=0,A=0,S=0,T=0;c.sort(Yv);for(let w=0,M=c.length;w<M;w++){let P=c[w],B=P.color,V=P.intensity,K=P.distance,se=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=B.r*V,u+=B.g*V,f+=B.b*V;else if(P.isLightProbe){for(let q=0;q<9;q++)n.probe[q].addScaledVector(P.sh.coefficients[q],V);T++}else if(P.isDirectionalLight){let q=e.get(P);if(q.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let pe=P.shadow,$=t.get(P);$.shadowIntensity=pe.intensity,$.shadowBias=pe.bias,$.shadowNormalBias=pe.normalBias,$.shadowRadius=pe.radius,$.shadowMapSize=pe.mapSize,n.directionalShadow[m]=$,n.directionalShadowMap[m]=se,n.directionalShadowMatrix[m]=P.shadow.matrix,y++}n.directional[m]=q,m++}else if(P.isSpotLight){let q=e.get(P);q.position.setFromMatrixPosition(P.matrixWorld),q.color.copy(B).multiplyScalar(V),q.distance=K,q.coneCos=Math.cos(P.angle),q.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),q.decay=P.decay,n.spot[x]=q;let pe=P.shadow;if(P.map&&(n.spotLightMap[A]=P.map,A++,pe.updateMatrices(P),P.castShadow&&S++),n.spotLightMatrix[x]=pe.matrix,P.castShadow){let $=t.get(P);$.shadowIntensity=pe.intensity,$.shadowBias=pe.bias,$.shadowNormalBias=pe.normalBias,$.shadowRadius=pe.radius,$.shadowMapSize=pe.mapSize,n.spotShadow[x]=$,n.spotShadowMap[x]=se,_++}x++}else if(P.isRectAreaLight){let q=e.get(P);q.color.copy(B).multiplyScalar(V),q.halfWidth.set(P.width*.5,0,0),q.halfHeight.set(0,P.height*.5,0),n.rectArea[d]=q,d++}else if(P.isPointLight){let q=e.get(P);if(q.color.copy(P.color).multiplyScalar(P.intensity),q.distance=P.distance,q.decay=P.decay,P.castShadow){let pe=P.shadow,$=t.get(P);$.shadowIntensity=pe.intensity,$.shadowBias=pe.bias,$.shadowNormalBias=pe.normalBias,$.shadowRadius=pe.radius,$.shadowMapSize=pe.mapSize,$.shadowCameraNear=pe.camera.near,$.shadowCameraFar=pe.camera.far,n.pointShadow[g]=$,n.pointShadowMap[g]=se,n.pointShadowMatrix[g]=P.shadow.matrix,v++}n.point[g]=q,g++}else if(P.isHemisphereLight){let q=e.get(P);q.skyColor.copy(P.color).multiplyScalar(V),q.groundColor.copy(P.groundColor).multiplyScalar(V),n.hemi[p]=q,p++}}d>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=we.LTC_FLOAT_1,n.rectAreaLTC2=we.LTC_FLOAT_2):(n.rectAreaLTC1=we.LTC_HALF_1,n.rectAreaLTC2=we.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let C=n.hash;(C.directionalLength!==m||C.pointLength!==g||C.spotLength!==x||C.rectAreaLength!==d||C.hemiLength!==p||C.numDirectionalShadows!==y||C.numPointShadows!==v||C.numSpotShadows!==_||C.numSpotMaps!==A||C.numLightProbes!==T)&&(n.directional.length=m,n.spot.length=x,n.rectArea.length=d,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=_+A-S,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=S,n.numLightProbes=T,C.directionalLength=m,C.pointLength=g,C.spotLength=x,C.rectAreaLength=d,C.hemiLength=p,C.numDirectionalShadows=y,C.numPointShadows=v,C.numSpotShadows=_,C.numSpotMaps=A,C.numLightProbes=T,n.version=qv++)}function l(c,h){let u=0,f=0,m=0,g=0,x=0,d=h.matrixWorldInverse;for(let p=0,y=c.length;p<y;p++){let v=c[p];if(v.isDirectionalLight){let _=n.directional[u];_.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(d),u++}else if(v.isSpotLight){let _=n.spot[m];_.position.setFromMatrixPosition(v.matrixWorld),_.position.applyMatrix4(d),_.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(d),m++}else if(v.isRectAreaLight){let _=n.rectArea[g];_.position.setFromMatrixPosition(v.matrixWorld),_.position.applyMatrix4(d),o.identity(),r.copy(v.matrixWorld),r.premultiply(d),o.extractRotation(r),_.halfWidth.set(v.width*.5,0,0),_.halfHeight.set(0,v.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),g++}else if(v.isPointLight){let _=n.point[f];_.position.setFromMatrixPosition(v.matrixWorld),_.position.applyMatrix4(d),f++}else if(v.isHemisphereLight){let _=n.hemi[x];_.direction.setFromMatrixPosition(v.matrixWorld),_.direction.transformDirection(d),x++}}}return{setup:a,setupView:l,state:n}}function am(i){let e=new Zv(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Kv(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new am(i),e.set(s,[a])):r>=o.length?(a=new am(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Jv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,$v=`uniform sampler2D shadow_pass;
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
}`;function jv(i,e,t){let n=new Us,s=new Pe,r=new Pe,o=new Ot,a=new fc({depthPacking:_0}),l=new dc,c={},h=t.maxTextureSize,u={[Ri]:Hn,[Hn]:Ri,[wn]:wn},f=new Ci({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Pe},radius:{value:4}},vertexShader:Jv,fragmentShader:$v}),m=f.clone();m.defines.HORIZONTAL_PASS=1;let g=new sn;g.setAttribute("position",new Wt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new yn(g,f),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zu;let p=this.type;this.render=function(S,T,C){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||S.length===0)return;let w=i.getRenderTarget(),M=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),B=i.state;B.setBlending(ms),B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let V=p!==qi&&this.type===qi,K=p===qi&&this.type!==qi;for(let se=0,q=S.length;se<q;se++){let pe=S[se],$=pe.shadow;if($===void 0){console.warn("THREE.WebGLShadowMap:",pe,"has no shadow.");continue}if($.autoUpdate===!1&&$.needsUpdate===!1)continue;s.copy($.mapSize);let ve=$.getFrameExtents();if(s.multiply(ve),r.copy($.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ve.x),s.x=r.x*ve.x,$.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ve.y),s.y=r.y*ve.y,$.mapSize.y=r.y)),$.map===null||V===!0||K===!0){let ie=this.type!==qi?{minFilter:Cn,magFilter:Cn}:{};$.map!==null&&$.map.dispose(),$.map=new Hi(s.x,s.y,ie),$.map.texture.name=pe.name+".shadowMap",$.camera.updateProjectionMatrix()}i.setRenderTarget($.map),i.clear();let j=$.getViewportCount();for(let ie=0;ie<j;ie++){let ge=$.getViewport(ie);o.set(r.x*ge.x,r.y*ge.y,r.x*ge.z,r.y*ge.w),B.viewport(o),$.updateMatrices(pe,ie),n=$.getFrustum(),_(T,C,$.camera,pe,this.type)}$.isPointLightShadow!==!0&&this.type===qi&&y($,C),$.needsUpdate=!1}p=this.type,d.needsUpdate=!1,i.setRenderTarget(w,M,P)};function y(S,T){let C=e.update(x);f.defines.VSM_SAMPLES!==S.blurSamples&&(f.defines.VSM_SAMPLES=S.blurSamples,m.defines.VSM_SAMPLES=S.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new Hi(s.x,s.y)),f.uniforms.shadow_pass.value=S.map.texture,f.uniforms.resolution.value=S.mapSize,f.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(T,null,C,f,x,null),m.uniforms.shadow_pass.value=S.mapPass.texture,m.uniforms.resolution.value=S.mapSize,m.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(T,null,C,m,x,null)}function v(S,T,C,w){let M=null,P=C.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(P!==void 0)M=P;else if(M=C.isPointLight===!0?l:a,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){let B=M.uuid,V=T.uuid,K=c[B];K===void 0&&(K={},c[B]=K);let se=K[V];se===void 0&&(se=M.clone(),K[V]=se,T.addEventListener("dispose",A)),M=se}if(M.visible=T.visible,M.wireframe=T.wireframe,w===qi?M.side=T.shadowSide!==null?T.shadowSide:T.side:M.side=T.shadowSide!==null?T.shadowSide:u[T.side],M.alphaMap=T.alphaMap,M.alphaTest=T.alphaTest,M.map=T.map,M.clipShadows=T.clipShadows,M.clippingPlanes=T.clippingPlanes,M.clipIntersection=T.clipIntersection,M.displacementMap=T.displacementMap,M.displacementScale=T.displacementScale,M.displacementBias=T.displacementBias,M.wireframeLinewidth=T.wireframeLinewidth,M.linewidth=T.linewidth,C.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let B=i.properties.get(M);B.light=C}return M}function _(S,T,C,w,M){if(S.visible===!1)return;if(S.layers.test(T.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&M===qi)&&(!S.frustumCulled||n.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,S.matrixWorld);let V=e.update(S),K=S.material;if(Array.isArray(K)){let se=V.groups;for(let q=0,pe=se.length;q<pe;q++){let $=se[q],ve=K[$.materialIndex];if(ve&&ve.visible){let j=v(S,ve,w,M);S.onBeforeShadow(i,S,T,C,V,j,$),i.renderBufferDirect(C,null,V,j,S,$),S.onAfterShadow(i,S,T,C,V,j,$)}}}else if(K.visible){let se=v(S,K,w,M);S.onBeforeShadow(i,S,T,C,V,se,null),i.renderBufferDirect(C,null,V,se,S,null),S.onAfterShadow(i,S,T,C,V,se,null)}}let B=S.children;for(let V=0,K=B.length;V<K;V++)_(B[V],T,C,w,M)}function A(S){S.target.removeEventListener("dispose",A);for(let C in c){let w=c[C],M=S.target.uuid;M in w&&(w[M].dispose(),delete w[M])}}}var Qv={[Sc]:bc,[Ac]:Ec,[wc]:Rc,[Zs]:Tc,[bc]:Sc,[Ec]:Ac,[Rc]:wc,[Tc]:Zs};function eM(i,e){function t(){let k=!1,Ee=new Ot,ne=null,he=new Ot(0,0,0,0);return{setMask:function(Re){ne!==Re&&!k&&(i.colorMask(Re,Re,Re,Re),ne=Re)},setLocked:function(Re){k=Re},setClear:function(Re,Me,Ze,Kt,cn){cn===!0&&(Re*=Kt,Me*=Kt,Ze*=Kt),Ee.set(Re,Me,Ze,Kt),he.equals(Ee)===!1&&(i.clearColor(Re,Me,Ze,Kt),he.copy(Ee))},reset:function(){k=!1,ne=null,he.set(-1,0,0,0)}}}function n(){let k=!1,Ee=!1,ne=null,he=null,Re=null;return{setReversed:function(Me){if(Ee!==Me){let Ze=e.get("EXT_clip_control");Me?Ze.clipControlEXT(Ze.LOWER_LEFT_EXT,Ze.ZERO_TO_ONE_EXT):Ze.clipControlEXT(Ze.LOWER_LEFT_EXT,Ze.NEGATIVE_ONE_TO_ONE_EXT),Ee=Me;let Kt=Re;Re=null,this.setClear(Kt)}},getReversed:function(){return Ee},setTest:function(Me){Me?fe(i.DEPTH_TEST):Te(i.DEPTH_TEST)},setMask:function(Me){ne!==Me&&!k&&(i.depthMask(Me),ne=Me)},setFunc:function(Me){if(Ee&&(Me=Qv[Me]),he!==Me){switch(Me){case Sc:i.depthFunc(i.NEVER);break;case bc:i.depthFunc(i.ALWAYS);break;case Ac:i.depthFunc(i.LESS);break;case Zs:i.depthFunc(i.LEQUAL);break;case wc:i.depthFunc(i.EQUAL);break;case Tc:i.depthFunc(i.GEQUAL);break;case Ec:i.depthFunc(i.GREATER);break;case Rc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}he=Me}},setLocked:function(Me){k=Me},setClear:function(Me){Re!==Me&&(Ee&&(Me=1-Me),i.clearDepth(Me),Re=Me)},reset:function(){k=!1,ne=null,he=null,Re=null,Ee=!1}}}function s(){let k=!1,Ee=null,ne=null,he=null,Re=null,Me=null,Ze=null,Kt=null,cn=null;return{setTest:function(Dt){k||(Dt?fe(i.STENCIL_TEST):Te(i.STENCIL_TEST))},setMask:function(Dt){Ee!==Dt&&!k&&(i.stencilMask(Dt),Ee=Dt)},setFunc:function(Dt,Qn,ei){(ne!==Dt||he!==Qn||Re!==ei)&&(i.stencilFunc(Dt,Qn,ei),ne=Dt,he=Qn,Re=ei)},setOp:function(Dt,Qn,ei){(Me!==Dt||Ze!==Qn||Kt!==ei)&&(i.stencilOp(Dt,Qn,ei),Me=Dt,Ze=Qn,Kt=ei)},setLocked:function(Dt){k=Dt},setClear:function(Dt){cn!==Dt&&(i.clearStencil(Dt),cn=Dt)},reset:function(){k=!1,Ee=null,ne=null,he=null,Re=null,Me=null,Ze=null,Kt=null,cn=null}}}let r=new t,o=new n,a=new s,l=new WeakMap,c=new WeakMap,h={},u={},f=new WeakMap,m=[],g=null,x=!1,d=null,p=null,y=null,v=null,_=null,A=null,S=null,T=new He(0,0,0),C=0,w=!1,M=null,P=null,B=null,V=null,K=null,se=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),q=!1,pe=0,$=i.getParameter(i.VERSION);$.indexOf("WebGL")!==-1?(pe=parseFloat(/^WebGL (\d)/.exec($)[1]),q=pe>=1):$.indexOf("OpenGL ES")!==-1&&(pe=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),q=pe>=2);let ve=null,j={},ie=i.getParameter(i.SCISSOR_BOX),ge=i.getParameter(i.VIEWPORT),Ie=new Ot().fromArray(ie),Y=new Ot().fromArray(ge);function le(k,Ee,ne,he){let Re=new Uint8Array(4),Me=i.createTexture();i.bindTexture(k,Me),i.texParameteri(k,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(k,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ze=0;Ze<ne;Ze++)k===i.TEXTURE_3D||k===i.TEXTURE_2D_ARRAY?i.texImage3D(Ee,0,i.RGBA,1,1,he,0,i.RGBA,i.UNSIGNED_BYTE,Re):i.texImage2D(Ee+Ze,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Re);return Me}let ue={};ue[i.TEXTURE_2D]=le(i.TEXTURE_2D,i.TEXTURE_2D,1),ue[i.TEXTURE_CUBE_MAP]=le(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[i.TEXTURE_2D_ARRAY]=le(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ue[i.TEXTURE_3D]=le(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),fe(i.DEPTH_TEST),o.setFunc(Zs),ht(!1),Ye(ku),fe(i.CULL_FACE),U(ms);function fe(k){h[k]!==!0&&(i.enable(k),h[k]=!0)}function Te(k){h[k]!==!1&&(i.disable(k),h[k]=!1)}function je(k,Ee){return u[k]!==Ee?(i.bindFramebuffer(k,Ee),u[k]=Ee,k===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Ee),k===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Ee),!0):!1}function Ce(k,Ee){let ne=m,he=!1;if(k){ne=f.get(Ee),ne===void 0&&(ne=[],f.set(Ee,ne));let Re=k.textures;if(ne.length!==Re.length||ne[0]!==i.COLOR_ATTACHMENT0){for(let Me=0,Ze=Re.length;Me<Ze;Me++)ne[Me]=i.COLOR_ATTACHMENT0+Me;ne.length=Re.length,he=!0}}else ne[0]!==i.BACK&&(ne[0]=i.BACK,he=!0);he&&i.drawBuffers(ne)}function rt(k){return g!==k?(i.useProgram(k),g=k,!0):!1}let ft={[Ps]:i.FUNC_ADD,[Gp]:i.FUNC_SUBTRACT,[Wp]:i.FUNC_REVERSE_SUBTRACT};ft[Xp]=i.MIN,ft[qp]=i.MAX;let ct={[Yp]:i.ZERO,[Zp]:i.ONE,[Kp]:i.SRC_COLOR,[Jl]:i.SRC_ALPHA,[t0]:i.SRC_ALPHA_SATURATE,[Qp]:i.DST_COLOR,[$p]:i.DST_ALPHA,[Jp]:i.ONE_MINUS_SRC_COLOR,[$l]:i.ONE_MINUS_SRC_ALPHA,[e0]:i.ONE_MINUS_DST_COLOR,[jp]:i.ONE_MINUS_DST_ALPHA,[n0]:i.CONSTANT_COLOR,[i0]:i.ONE_MINUS_CONSTANT_COLOR,[s0]:i.CONSTANT_ALPHA,[r0]:i.ONE_MINUS_CONSTANT_ALPHA};function U(k,Ee,ne,he,Re,Me,Ze,Kt,cn,Dt){if(k===ms){x===!0&&(Te(i.BLEND),x=!1);return}if(x===!1&&(fe(i.BLEND),x=!0),k!==Vp){if(k!==d||Dt!==w){if((p!==Ps||_!==Ps)&&(i.blendEquation(i.FUNC_ADD),p=Ps,_=Ps),Dt)switch(k){case Ys:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Hu:i.blendFunc(i.ONE,i.ONE);break;case Vu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Gu:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}else switch(k){case Ys:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Hu:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Vu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Gu:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}y=null,v=null,A=null,S=null,T.set(0,0,0),C=0,d=k,w=Dt}return}Re=Re||Ee,Me=Me||ne,Ze=Ze||he,(Ee!==p||Re!==_)&&(i.blendEquationSeparate(ft[Ee],ft[Re]),p=Ee,_=Re),(ne!==y||he!==v||Me!==A||Ze!==S)&&(i.blendFuncSeparate(ct[ne],ct[he],ct[Me],ct[Ze]),y=ne,v=he,A=Me,S=Ze),(Kt.equals(T)===!1||cn!==C)&&(i.blendColor(Kt.r,Kt.g,Kt.b,cn),T.copy(Kt),C=cn),d=k,w=!1}function Xt(k,Ee){k.side===wn?Te(i.CULL_FACE):fe(i.CULL_FACE);let ne=k.side===Hn;Ee&&(ne=!ne),ht(ne),k.blending===Ys&&k.transparent===!1?U(ms):U(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),o.setFunc(k.depthFunc),o.setTest(k.depthTest),o.setMask(k.depthWrite),r.setMask(k.colorWrite);let he=k.stencilWrite;a.setTest(he),he&&(a.setMask(k.stencilWriteMask),a.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),a.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),zt(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?fe(i.SAMPLE_ALPHA_TO_COVERAGE):Te(i.SAMPLE_ALPHA_TO_COVERAGE)}function ht(k){M!==k&&(k?i.frontFace(i.CW):i.frontFace(i.CCW),M=k)}function Ye(k){k!==zp?(fe(i.CULL_FACE),k!==P&&(k===ku?i.cullFace(i.BACK):k===Hp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Te(i.CULL_FACE),P=k}function Fe(k){k!==B&&(q&&i.lineWidth(k),B=k)}function zt(k,Ee,ne){k?(fe(i.POLYGON_OFFSET_FILL),(V!==Ee||K!==ne)&&(i.polygonOffset(Ee,ne),V=Ee,K=ne)):Te(i.POLYGON_OFFSET_FILL)}function Be(k){k?fe(i.SCISSOR_TEST):Te(i.SCISSOR_TEST)}function L(k){k===void 0&&(k=i.TEXTURE0+se-1),ve!==k&&(i.activeTexture(k),ve=k)}function E(k,Ee,ne){ne===void 0&&(ve===null?ne=i.TEXTURE0+se-1:ne=ve);let he=j[ne];he===void 0&&(he={type:void 0,texture:void 0},j[ne]=he),(he.type!==k||he.texture!==Ee)&&(ve!==ne&&(i.activeTexture(ne),ve=ne),i.bindTexture(k,Ee||ue[k]),he.type=k,he.texture=Ee)}function X(){let k=j[ve];k!==void 0&&k.type!==void 0&&(i.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function ce(){try{i.compressedTexImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function de(){try{i.compressedTexImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ee(){try{i.texSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ze(){try{i.texSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function be(){try{i.compressedTexSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Oe(){try{i.compressedTexSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function gt(){try{i.texStorage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ye(){try{i.texStorage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Le(){try{i.texImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ke(){try{i.texImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function et(k){Ie.equals(k)===!1&&(i.scissor(k.x,k.y,k.z,k.w),Ie.copy(k))}function Ne(k){Y.equals(k)===!1&&(i.viewport(k.x,k.y,k.z,k.w),Y.copy(k))}function bt(k,Ee){let ne=c.get(Ee);ne===void 0&&(ne=new WeakMap,c.set(Ee,ne));let he=ne.get(k);he===void 0&&(he=i.getUniformBlockIndex(Ee,k.name),ne.set(k,he))}function tt(k,Ee){let he=c.get(Ee).get(k);l.get(Ee)!==he&&(i.uniformBlockBinding(Ee,he,k.__bindingPointIndex),l.set(Ee,he))}function Lt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ve=null,j={},u={},f=new WeakMap,m=[],g=null,x=!1,d=null,p=null,y=null,v=null,_=null,A=null,S=null,T=new He(0,0,0),C=0,w=!1,M=null,P=null,B=null,V=null,K=null,Ie.set(0,0,i.canvas.width,i.canvas.height),Y.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:fe,disable:Te,bindFramebuffer:je,drawBuffers:Ce,useProgram:rt,setBlending:U,setMaterial:Xt,setFlipSided:ht,setCullFace:Ye,setLineWidth:Fe,setPolygonOffset:zt,setScissorTest:Be,activeTexture:L,bindTexture:E,unbindTexture:X,compressedTexImage2D:ce,compressedTexImage3D:de,texImage2D:Le,texImage3D:ke,updateUBOMapping:bt,uniformBlockBinding:tt,texStorage2D:gt,texStorage3D:ye,texSubImage2D:ee,texSubImage3D:ze,compressedTexSubImage2D:be,compressedTexSubImage3D:Oe,scissor:et,viewport:Ne,reset:Lt}}function tM(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Pe,h=new WeakMap,u,f=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,E){return m?new OffscreenCanvas(L,E):qr("canvas")}function x(L,E,X){let ce=1,de=Be(L);if((de.width>X||de.height>X)&&(ce=X/Math.max(de.width,de.height)),ce<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let ee=Math.floor(ce*de.width),ze=Math.floor(ce*de.height);u===void 0&&(u=g(ee,ze));let be=E?g(ee,ze):u;return be.width=ee,be.height=ze,be.getContext("2d").drawImage(L,0,0,ee,ze),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+de.width+"x"+de.height+") to ("+ee+"x"+ze+")."),be}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+de.width+"x"+de.height+")."),L;return L}function d(L){return L.generateMipmaps}function p(L){i.generateMipmap(L)}function y(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function v(L,E,X,ce,de=!1){if(L!==null){if(i[L]!==void 0)return i[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let ee=E;if(E===i.RED&&(X===i.FLOAT&&(ee=i.R32F),X===i.HALF_FLOAT&&(ee=i.R16F),X===i.UNSIGNED_BYTE&&(ee=i.R8)),E===i.RED_INTEGER&&(X===i.UNSIGNED_BYTE&&(ee=i.R8UI),X===i.UNSIGNED_SHORT&&(ee=i.R16UI),X===i.UNSIGNED_INT&&(ee=i.R32UI),X===i.BYTE&&(ee=i.R8I),X===i.SHORT&&(ee=i.R16I),X===i.INT&&(ee=i.R32I)),E===i.RG&&(X===i.FLOAT&&(ee=i.RG32F),X===i.HALF_FLOAT&&(ee=i.RG16F),X===i.UNSIGNED_BYTE&&(ee=i.RG8)),E===i.RG_INTEGER&&(X===i.UNSIGNED_BYTE&&(ee=i.RG8UI),X===i.UNSIGNED_SHORT&&(ee=i.RG16UI),X===i.UNSIGNED_INT&&(ee=i.RG32UI),X===i.BYTE&&(ee=i.RG8I),X===i.SHORT&&(ee=i.RG16I),X===i.INT&&(ee=i.RG32I)),E===i.RGB_INTEGER&&(X===i.UNSIGNED_BYTE&&(ee=i.RGB8UI),X===i.UNSIGNED_SHORT&&(ee=i.RGB16UI),X===i.UNSIGNED_INT&&(ee=i.RGB32UI),X===i.BYTE&&(ee=i.RGB8I),X===i.SHORT&&(ee=i.RGB16I),X===i.INT&&(ee=i.RGB32I)),E===i.RGBA_INTEGER&&(X===i.UNSIGNED_BYTE&&(ee=i.RGBA8UI),X===i.UNSIGNED_SHORT&&(ee=i.RGBA16UI),X===i.UNSIGNED_INT&&(ee=i.RGBA32UI),X===i.BYTE&&(ee=i.RGBA8I),X===i.SHORT&&(ee=i.RGBA16I),X===i.INT&&(ee=i.RGBA32I)),E===i.RGB&&X===i.UNSIGNED_INT_5_9_9_9_REV&&(ee=i.RGB9_E5),E===i.RGBA){let ze=de?ea:Tt.getTransfer(ce);X===i.FLOAT&&(ee=i.RGBA32F),X===i.HALF_FLOAT&&(ee=i.RGBA16F),X===i.UNSIGNED_BYTE&&(ee=ze===Gt?i.SRGB8_ALPHA8:i.RGBA8),X===i.UNSIGNED_SHORT_4_4_4_4&&(ee=i.RGBA4),X===i.UNSIGNED_SHORT_5_5_5_1&&(ee=i.RGB5_A1)}return(ee===i.R16F||ee===i.R32F||ee===i.RG16F||ee===i.RG32F||ee===i.RGBA16F||ee===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function _(L,E){let X;return L?E===null||E===Fs||E===co?X=i.DEPTH24_STENCIL8:E===mi?X=i.DEPTH32F_STENCIL8:E===ao&&(X=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Fs||E===co?X=i.DEPTH_COMPONENT24:E===mi?X=i.DEPTH_COMPONENT32F:E===ao&&(X=i.DEPTH_COMPONENT16),X}function A(L,E){return d(L)===!0||L.isFramebufferTexture&&L.minFilter!==Cn&&L.minFilter!==kn?Math.log2(Math.max(E.width,E.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?E.mipmaps.length:1}function S(L){let E=L.target;E.removeEventListener("dispose",S),C(E),E.isVideoTexture&&h.delete(E)}function T(L){let E=L.target;E.removeEventListener("dispose",T),M(E)}function C(L){let E=n.get(L);if(E.__webglInit===void 0)return;let X=L.source,ce=f.get(X);if(ce){let de=ce[E.__cacheKey];de.usedTimes--,de.usedTimes===0&&w(L),Object.keys(ce).length===0&&f.delete(X)}n.remove(L)}function w(L){let E=n.get(L);i.deleteTexture(E.__webglTexture);let X=L.source,ce=f.get(X);delete ce[E.__cacheKey],o.memory.textures--}function M(L){let E=n.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),n.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let ce=0;ce<6;ce++){if(Array.isArray(E.__webglFramebuffer[ce]))for(let de=0;de<E.__webglFramebuffer[ce].length;de++)i.deleteFramebuffer(E.__webglFramebuffer[ce][de]);else i.deleteFramebuffer(E.__webglFramebuffer[ce]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[ce])}else{if(Array.isArray(E.__webglFramebuffer))for(let ce=0;ce<E.__webglFramebuffer.length;ce++)i.deleteFramebuffer(E.__webglFramebuffer[ce]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let ce=0;ce<E.__webglColorRenderbuffer.length;ce++)E.__webglColorRenderbuffer[ce]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[ce]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let X=L.textures;for(let ce=0,de=X.length;ce<de;ce++){let ee=n.get(X[ce]);ee.__webglTexture&&(i.deleteTexture(ee.__webglTexture),o.memory.textures--),n.remove(X[ce])}n.remove(L)}let P=0;function B(){P=0}function V(){let L=P;return L>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+s.maxTextures),P+=1,L}function K(L){let E=[];return E.push(L.wrapS),E.push(L.wrapT),E.push(L.wrapR||0),E.push(L.magFilter),E.push(L.minFilter),E.push(L.anisotropy),E.push(L.internalFormat),E.push(L.format),E.push(L.type),E.push(L.generateMipmaps),E.push(L.premultiplyAlpha),E.push(L.flipY),E.push(L.unpackAlignment),E.push(L.colorSpace),E.join()}function se(L,E){let X=n.get(L);if(L.isVideoTexture&&Fe(L),L.isRenderTargetTexture===!1&&L.version>0&&X.__version!==L.version){let ce=L.image;if(ce===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ce.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(X,L,E);return}}t.bindTexture(i.TEXTURE_2D,X.__webglTexture,i.TEXTURE0+E)}function q(L,E){let X=n.get(L);if(L.version>0&&X.__version!==L.version){Y(X,L,E);return}t.bindTexture(i.TEXTURE_2D_ARRAY,X.__webglTexture,i.TEXTURE0+E)}function pe(L,E){let X=n.get(L);if(L.version>0&&X.__version!==L.version){Y(X,L,E);return}t.bindTexture(i.TEXTURE_3D,X.__webglTexture,i.TEXTURE0+E)}function $(L,E){let X=n.get(L);if(L.version>0&&X.__version!==L.version){le(X,L,E);return}t.bindTexture(i.TEXTURE_CUBE_MAP,X.__webglTexture,i.TEXTURE0+E)}let ve={[zi]:i.REPEAT,[Bi]:i.CLAMP_TO_EDGE,[Wr]:i.MIRRORED_REPEAT},j={[Cn]:i.NEAREST,[Pc]:i.NEAREST_MIPMAP_NEAREST,[cr]:i.NEAREST_MIPMAP_LINEAR,[kn]:i.LINEAR,[oo]:i.LINEAR_MIPMAP_NEAREST,[Pi]:i.LINEAR_MIPMAP_LINEAR},ie={[v0]:i.NEVER,[T0]:i.ALWAYS,[M0]:i.LESS,[tf]:i.LEQUAL,[S0]:i.EQUAL,[w0]:i.GEQUAL,[b0]:i.GREATER,[A0]:i.NOTEQUAL};function ge(L,E){if(E.type===mi&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===kn||E.magFilter===oo||E.magFilter===cr||E.magFilter===Pi||E.minFilter===kn||E.minFilter===oo||E.minFilter===cr||E.minFilter===Pi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(L,i.TEXTURE_WRAP_S,ve[E.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,ve[E.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,ve[E.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,j[E.magFilter]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,j[E.minFilter]),E.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,ie[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Cn||E.minFilter!==cr&&E.minFilter!==Pi||E.type===mi&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let X=e.get("EXT_texture_filter_anisotropic");i.texParameterf(L,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function Ie(L,E){let X=!1;L.__webglInit===void 0&&(L.__webglInit=!0,E.addEventListener("dispose",S));let ce=E.source,de=f.get(ce);de===void 0&&(de={},f.set(ce,de));let ee=K(E);if(ee!==L.__cacheKey){de[ee]===void 0&&(de[ee]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,X=!0),de[ee].usedTimes++;let ze=de[L.__cacheKey];ze!==void 0&&(de[L.__cacheKey].usedTimes--,ze.usedTimes===0&&w(E)),L.__cacheKey=ee,L.__webglTexture=de[ee].texture}return X}function Y(L,E,X){let ce=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(ce=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(ce=i.TEXTURE_3D);let de=Ie(L,E),ee=E.source;t.bindTexture(ce,L.__webglTexture,i.TEXTURE0+X);let ze=n.get(ee);if(ee.version!==ze.__version||de===!0){t.activeTexture(i.TEXTURE0+X);let be=Tt.getPrimaries(Tt.workingColorSpace),Oe=E.colorSpace===xs?null:Tt.getPrimaries(E.colorSpace),gt=E.colorSpace===xs||be===Oe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,gt);let ye=x(E.image,!1,s.maxTextureSize);ye=zt(E,ye);let Le=r.convert(E.format,E.colorSpace),ke=r.convert(E.type),et=v(E.internalFormat,Le,ke,E.colorSpace,E.isVideoTexture);ge(ce,E);let Ne,bt=E.mipmaps,tt=E.isVideoTexture!==!0,Lt=ze.__version===void 0||de===!0,k=ee.dataReady,Ee=A(E,ye);if(E.isDepthTexture)et=_(E.format===ho,E.type),Lt&&(tt?t.texStorage2D(i.TEXTURE_2D,1,et,ye.width,ye.height):t.texImage2D(i.TEXTURE_2D,0,et,ye.width,ye.height,0,Le,ke,null));else if(E.isDataTexture)if(bt.length>0){tt&&Lt&&t.texStorage2D(i.TEXTURE_2D,Ee,et,bt[0].width,bt[0].height);for(let ne=0,he=bt.length;ne<he;ne++)Ne=bt[ne],tt?k&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,Ne.width,Ne.height,Le,ke,Ne.data):t.texImage2D(i.TEXTURE_2D,ne,et,Ne.width,Ne.height,0,Le,ke,Ne.data);E.generateMipmaps=!1}else tt?(Lt&&t.texStorage2D(i.TEXTURE_2D,Ee,et,ye.width,ye.height),k&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ye.width,ye.height,Le,ke,ye.data)):t.texImage2D(i.TEXTURE_2D,0,et,ye.width,ye.height,0,Le,ke,ye.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){tt&&Lt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ee,et,bt[0].width,bt[0].height,ye.depth);for(let ne=0,he=bt.length;ne<he;ne++)if(Ne=bt[ne],E.format!==oi)if(Le!==null)if(tt){if(k)if(E.layerUpdates.size>0){let Re=hf(Ne.width,Ne.height,E.format,E.type);for(let Me of E.layerUpdates){let Ze=Ne.data.subarray(Me*Re/Ne.data.BYTES_PER_ELEMENT,(Me+1)*Re/Ne.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,Me,Ne.width,Ne.height,1,Le,Ze)}E.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,Ne.width,Ne.height,ye.depth,Le,Ne.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ne,et,Ne.width,Ne.height,ye.depth,0,Ne.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else tt?k&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,Ne.width,Ne.height,ye.depth,Le,ke,Ne.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ne,et,Ne.width,Ne.height,ye.depth,0,Le,ke,Ne.data)}else{tt&&Lt&&t.texStorage2D(i.TEXTURE_2D,Ee,et,bt[0].width,bt[0].height);for(let ne=0,he=bt.length;ne<he;ne++)Ne=bt[ne],E.format!==oi?Le!==null?tt?k&&t.compressedTexSubImage2D(i.TEXTURE_2D,ne,0,0,Ne.width,Ne.height,Le,Ne.data):t.compressedTexImage2D(i.TEXTURE_2D,ne,et,Ne.width,Ne.height,0,Ne.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):tt?k&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,Ne.width,Ne.height,Le,ke,Ne.data):t.texImage2D(i.TEXTURE_2D,ne,et,Ne.width,Ne.height,0,Le,ke,Ne.data)}else if(E.isDataArrayTexture)if(tt){if(Lt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ee,et,ye.width,ye.height,ye.depth),k)if(E.layerUpdates.size>0){let ne=hf(ye.width,ye.height,E.format,E.type);for(let he of E.layerUpdates){let Re=ye.data.subarray(he*ne/ye.data.BYTES_PER_ELEMENT,(he+1)*ne/ye.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,he,ye.width,ye.height,1,Le,ke,Re)}E.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ye.width,ye.height,ye.depth,Le,ke,ye.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,et,ye.width,ye.height,ye.depth,0,Le,ke,ye.data);else if(E.isData3DTexture)tt?(Lt&&t.texStorage3D(i.TEXTURE_3D,Ee,et,ye.width,ye.height,ye.depth),k&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ye.width,ye.height,ye.depth,Le,ke,ye.data)):t.texImage3D(i.TEXTURE_3D,0,et,ye.width,ye.height,ye.depth,0,Le,ke,ye.data);else if(E.isFramebufferTexture){if(Lt)if(tt)t.texStorage2D(i.TEXTURE_2D,Ee,et,ye.width,ye.height);else{let ne=ye.width,he=ye.height;for(let Re=0;Re<Ee;Re++)t.texImage2D(i.TEXTURE_2D,Re,et,ne,he,0,Le,ke,null),ne>>=1,he>>=1}}else if(bt.length>0){if(tt&&Lt){let ne=Be(bt[0]);t.texStorage2D(i.TEXTURE_2D,Ee,et,ne.width,ne.height)}for(let ne=0,he=bt.length;ne<he;ne++)Ne=bt[ne],tt?k&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,Le,ke,Ne):t.texImage2D(i.TEXTURE_2D,ne,et,Le,ke,Ne);E.generateMipmaps=!1}else if(tt){if(Lt){let ne=Be(ye);t.texStorage2D(i.TEXTURE_2D,Ee,et,ne.width,ne.height)}k&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Le,ke,ye)}else t.texImage2D(i.TEXTURE_2D,0,et,Le,ke,ye);d(E)&&p(ce),ze.__version=ee.version,E.onUpdate&&E.onUpdate(E)}L.__version=E.version}function le(L,E,X){if(E.image.length!==6)return;let ce=Ie(L,E),de=E.source;t.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+X);let ee=n.get(de);if(de.version!==ee.__version||ce===!0){t.activeTexture(i.TEXTURE0+X);let ze=Tt.getPrimaries(Tt.workingColorSpace),be=E.colorSpace===xs?null:Tt.getPrimaries(E.colorSpace),Oe=E.colorSpace===xs||ze===be?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Oe);let gt=E.isCompressedTexture||E.image[0].isCompressedTexture,ye=E.image[0]&&E.image[0].isDataTexture,Le=[];for(let he=0;he<6;he++)!gt&&!ye?Le[he]=x(E.image[he],!0,s.maxCubemapSize):Le[he]=ye?E.image[he].image:E.image[he],Le[he]=zt(E,Le[he]);let ke=Le[0],et=r.convert(E.format,E.colorSpace),Ne=r.convert(E.type),bt=v(E.internalFormat,et,Ne,E.colorSpace),tt=E.isVideoTexture!==!0,Lt=ee.__version===void 0||ce===!0,k=de.dataReady,Ee=A(E,ke);ge(i.TEXTURE_CUBE_MAP,E);let ne;if(gt){tt&&Lt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ee,bt,ke.width,ke.height);for(let he=0;he<6;he++){ne=Le[he].mipmaps;for(let Re=0;Re<ne.length;Re++){let Me=ne[Re];E.format!==oi?et!==null?tt?k&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,Re,0,0,Me.width,Me.height,et,Me.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,Re,bt,Me.width,Me.height,0,Me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):tt?k&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,Re,0,0,Me.width,Me.height,et,Ne,Me.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,Re,bt,Me.width,Me.height,0,et,Ne,Me.data)}}}else{if(ne=E.mipmaps,tt&&Lt){ne.length>0&&Ee++;let he=Be(Le[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ee,bt,he.width,he.height)}for(let he=0;he<6;he++)if(ye){tt?k&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,0,0,Le[he].width,Le[he].height,et,Ne,Le[he].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,bt,Le[he].width,Le[he].height,0,et,Ne,Le[he].data);for(let Re=0;Re<ne.length;Re++){let Ze=ne[Re].image[he].image;tt?k&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,Re+1,0,0,Ze.width,Ze.height,et,Ne,Ze.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,Re+1,bt,Ze.width,Ze.height,0,et,Ne,Ze.data)}}else{tt?k&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,0,0,et,Ne,Le[he]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,bt,et,Ne,Le[he]);for(let Re=0;Re<ne.length;Re++){let Me=ne[Re];tt?k&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,Re+1,0,0,et,Ne,Me.image[he]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,Re+1,bt,et,Ne,Me.image[he])}}}d(E)&&p(i.TEXTURE_CUBE_MAP),ee.__version=de.version,E.onUpdate&&E.onUpdate(E)}L.__version=E.version}function ue(L,E,X,ce,de,ee){let ze=r.convert(X.format,X.colorSpace),be=r.convert(X.type),Oe=v(X.internalFormat,ze,be,X.colorSpace),gt=n.get(E),ye=n.get(X);if(ye.__renderTarget=E,!gt.__hasExternalTextures){let Le=Math.max(1,E.width>>ee),ke=Math.max(1,E.height>>ee);de===i.TEXTURE_3D||de===i.TEXTURE_2D_ARRAY?t.texImage3D(de,ee,Oe,Le,ke,E.depth,0,ze,be,null):t.texImage2D(de,ee,Oe,Le,ke,0,ze,be,null)}t.bindFramebuffer(i.FRAMEBUFFER,L),Ye(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ce,de,ye.__webglTexture,0,ht(E)):(de===i.TEXTURE_2D||de>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&de<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ce,de,ye.__webglTexture,ee),t.bindFramebuffer(i.FRAMEBUFFER,null)}function fe(L,E,X){if(i.bindRenderbuffer(i.RENDERBUFFER,L),E.depthBuffer){let ce=E.depthTexture,de=ce&&ce.isDepthTexture?ce.type:null,ee=_(E.stencilBuffer,de),ze=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,be=ht(E);Ye(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,be,ee,E.width,E.height):X?i.renderbufferStorageMultisample(i.RENDERBUFFER,be,ee,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,ee,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ze,i.RENDERBUFFER,L)}else{let ce=E.textures;for(let de=0;de<ce.length;de++){let ee=ce[de],ze=r.convert(ee.format,ee.colorSpace),be=r.convert(ee.type),Oe=v(ee.internalFormat,ze,be,ee.colorSpace),gt=ht(E);X&&Ye(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,gt,Oe,E.width,E.height):Ye(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,gt,Oe,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Oe,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Te(L,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,L),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let ce=n.get(E.depthTexture);ce.__renderTarget=E,(!ce.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),se(E.depthTexture,0);let de=ce.__webglTexture,ee=ht(E);if(E.depthTexture.format===Xr)Ye(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,de,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,de,0);else if(E.depthTexture.format===ho)Ye(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,de,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,de,0);else throw new Error("Unknown depthTexture format")}function je(L){let E=n.get(L),X=L.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==L.depthTexture){let ce=L.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),ce){let de=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,ce.removeEventListener("dispose",de)};ce.addEventListener("dispose",de),E.__depthDisposeCallback=de}E.__boundDepthTexture=ce}if(L.depthTexture&&!E.__autoAllocateDepthBuffer){if(X)throw new Error("target.depthTexture not supported in Cube render targets");Te(E.__webglFramebuffer,L)}else if(X){E.__webglDepthbuffer=[];for(let ce=0;ce<6;ce++)if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[ce]),E.__webglDepthbuffer[ce]===void 0)E.__webglDepthbuffer[ce]=i.createRenderbuffer(),fe(E.__webglDepthbuffer[ce],L,!1);else{let de=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ee=E.__webglDepthbuffer[ce];i.bindRenderbuffer(i.RENDERBUFFER,ee),i.framebufferRenderbuffer(i.FRAMEBUFFER,de,i.RENDERBUFFER,ee)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),fe(E.__webglDepthbuffer,L,!1);else{let ce=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,de),i.framebufferRenderbuffer(i.FRAMEBUFFER,ce,i.RENDERBUFFER,de)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ce(L,E,X){let ce=n.get(L);E!==void 0&&ue(ce.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),X!==void 0&&je(L)}function rt(L){let E=L.texture,X=n.get(L),ce=n.get(E);L.addEventListener("dispose",T);let de=L.textures,ee=L.isWebGLCubeRenderTarget===!0,ze=de.length>1;if(ze||(ce.__webglTexture===void 0&&(ce.__webglTexture=i.createTexture()),ce.__version=E.version,o.memory.textures++),ee){X.__webglFramebuffer=[];for(let be=0;be<6;be++)if(E.mipmaps&&E.mipmaps.length>0){X.__webglFramebuffer[be]=[];for(let Oe=0;Oe<E.mipmaps.length;Oe++)X.__webglFramebuffer[be][Oe]=i.createFramebuffer()}else X.__webglFramebuffer[be]=i.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){X.__webglFramebuffer=[];for(let be=0;be<E.mipmaps.length;be++)X.__webglFramebuffer[be]=i.createFramebuffer()}else X.__webglFramebuffer=i.createFramebuffer();if(ze)for(let be=0,Oe=de.length;be<Oe;be++){let gt=n.get(de[be]);gt.__webglTexture===void 0&&(gt.__webglTexture=i.createTexture(),o.memory.textures++)}if(L.samples>0&&Ye(L)===!1){X.__webglMultisampledFramebuffer=i.createFramebuffer(),X.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let be=0;be<de.length;be++){let Oe=de[be];X.__webglColorRenderbuffer[be]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,X.__webglColorRenderbuffer[be]);let gt=r.convert(Oe.format,Oe.colorSpace),ye=r.convert(Oe.type),Le=v(Oe.internalFormat,gt,ye,Oe.colorSpace,L.isXRRenderTarget===!0),ke=ht(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,ke,Le,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.RENDERBUFFER,X.__webglColorRenderbuffer[be])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(X.__webglDepthRenderbuffer=i.createRenderbuffer(),fe(X.__webglDepthRenderbuffer,L,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ee){t.bindTexture(i.TEXTURE_CUBE_MAP,ce.__webglTexture),ge(i.TEXTURE_CUBE_MAP,E);for(let be=0;be<6;be++)if(E.mipmaps&&E.mipmaps.length>0)for(let Oe=0;Oe<E.mipmaps.length;Oe++)ue(X.__webglFramebuffer[be][Oe],L,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+be,Oe);else ue(X.__webglFramebuffer[be],L,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+be,0);d(E)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ze){for(let be=0,Oe=de.length;be<Oe;be++){let gt=de[be],ye=n.get(gt);t.bindTexture(i.TEXTURE_2D,ye.__webglTexture),ge(i.TEXTURE_2D,gt),ue(X.__webglFramebuffer,L,gt,i.COLOR_ATTACHMENT0+be,i.TEXTURE_2D,0),d(gt)&&p(i.TEXTURE_2D)}t.unbindTexture()}else{let be=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(be=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(be,ce.__webglTexture),ge(be,E),E.mipmaps&&E.mipmaps.length>0)for(let Oe=0;Oe<E.mipmaps.length;Oe++)ue(X.__webglFramebuffer[Oe],L,E,i.COLOR_ATTACHMENT0,be,Oe);else ue(X.__webglFramebuffer,L,E,i.COLOR_ATTACHMENT0,be,0);d(E)&&p(be),t.unbindTexture()}L.depthBuffer&&je(L)}function ft(L){let E=L.textures;for(let X=0,ce=E.length;X<ce;X++){let de=E[X];if(d(de)){let ee=y(L),ze=n.get(de).__webglTexture;t.bindTexture(ee,ze),p(ee),t.unbindTexture()}}}let ct=[],U=[];function Xt(L){if(L.samples>0){if(Ye(L)===!1){let E=L.textures,X=L.width,ce=L.height,de=i.COLOR_BUFFER_BIT,ee=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ze=n.get(L),be=E.length>1;if(be)for(let Oe=0;Oe<E.length;Oe++)t.bindFramebuffer(i.FRAMEBUFFER,ze.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Oe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ze.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Oe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ze.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ze.__webglFramebuffer);for(let Oe=0;Oe<E.length;Oe++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(de|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(de|=i.STENCIL_BUFFER_BIT)),be){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ze.__webglColorRenderbuffer[Oe]);let gt=n.get(E[Oe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,gt,0)}i.blitFramebuffer(0,0,X,ce,0,0,X,ce,de,i.NEAREST),l===!0&&(ct.length=0,U.length=0,ct.push(i.COLOR_ATTACHMENT0+Oe),L.depthBuffer&&L.resolveDepthBuffer===!1&&(ct.push(ee),U.push(ee),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,U)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ct))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),be)for(let Oe=0;Oe<E.length;Oe++){t.bindFramebuffer(i.FRAMEBUFFER,ze.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Oe,i.RENDERBUFFER,ze.__webglColorRenderbuffer[Oe]);let gt=n.get(E[Oe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ze.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Oe,i.TEXTURE_2D,gt,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ze.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&l){let E=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function ht(L){return Math.min(s.maxSamples,L.samples)}function Ye(L){let E=n.get(L);return L.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Fe(L){let E=o.render.frame;h.get(L)!==E&&(h.set(L,E),L.update())}function zt(L,E){let X=L.colorSpace,ce=L.format,de=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||X!==In&&X!==xs&&(Tt.getTransfer(X)===Gt?(ce!==oi||de!==Yi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",X)),E}function Be(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=V,this.resetTextureUnits=B,this.setTexture2D=se,this.setTexture2DArray=q,this.setTexture3D=pe,this.setTextureCube=$,this.rebindTextures=Ce,this.setupRenderTarget=rt,this.updateRenderTargetMipmap=ft,this.updateMultisampleRenderTarget=Xt,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=ue,this.useMultisampledRTT=Ye}function nM(i,e){function t(n,s=xs){let r,o=Tt.getTransfer(s);if(n===Yi)return i.UNSIGNED_BYTE;if(n===Dc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Nc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Yu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Xu)return i.BYTE;if(n===qu)return i.SHORT;if(n===ao)return i.UNSIGNED_SHORT;if(n===Lc)return i.INT;if(n===Fs)return i.UNSIGNED_INT;if(n===mi)return i.FLOAT;if(n===lo)return i.HALF_FLOAT;if(n===Zu)return i.ALPHA;if(n===Ku)return i.RGB;if(n===oi)return i.RGBA;if(n===Ju)return i.LUMINANCE;if(n===$u)return i.LUMINANCE_ALPHA;if(n===Xr)return i.DEPTH_COMPONENT;if(n===ho)return i.DEPTH_STENCIL;if(n===Uc)return i.RED;if(n===Fc)return i.RED_INTEGER;if(n===ju)return i.RG;if(n===Oc)return i.RG_INTEGER;if(n===Bc)return i.RGBA_INTEGER;if(n===Ba||n===ka||n===za||n===Ha)if(o===Gt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ba)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ka)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===za)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ha)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ba)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ka)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===za)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ha)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===kc||n===zc||n===Hc||n===Vc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===kc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===zc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Hc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Vc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Gc||n===Wc||n===Xc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Gc||n===Wc)return o===Gt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Xc)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===qc||n===Yc||n===Zc||n===Kc||n===Jc||n===$c||n===jc||n===Qc||n===eh||n===th||n===nh||n===ih||n===sh||n===rh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===qc)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Yc)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Zc)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Kc)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Jc)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===$c)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===jc)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Qc)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===eh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===th)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===nh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ih)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===sh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===rh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Va||n===oh||n===ah)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Va)return o===Gt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===oh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ah)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Qu||n===lh||n===ch||n===hh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Va)return r.COMPRESSED_RED_RGTC1_EXT;if(n===lh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ch)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===hh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===co?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var iM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sM=`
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

}`,bf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new _n,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ci({vertexShader:iM,fragmentShader:sM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new yn(new Ii(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Af=class extends hs{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,m=null,g=null,x=new bf,d=t.getContextAttributes(),p=null,y=null,v=[],_=[],A=new Pe,S=null,T=new dn;T.viewport=new Ot;let C=new dn;C.viewport=new Ot;let w=[T,C],M=new vc,P=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let le=v[Y];return le===void 0&&(le=new Zr,v[Y]=le),le.getTargetRaySpace()},this.getControllerGrip=function(Y){let le=v[Y];return le===void 0&&(le=new Zr,v[Y]=le),le.getGripSpace()},this.getHand=function(Y){let le=v[Y];return le===void 0&&(le=new Zr,v[Y]=le),le.getHandSpace()};function V(Y){let le=_.indexOf(Y.inputSource);if(le===-1)return;let ue=v[le];ue!==void 0&&(ue.update(Y.inputSource,Y.frame,c||o),ue.dispatchEvent({type:Y.type,data:Y.inputSource}))}function K(){s.removeEventListener("select",V),s.removeEventListener("selectstart",V),s.removeEventListener("selectend",V),s.removeEventListener("squeeze",V),s.removeEventListener("squeezestart",V),s.removeEventListener("squeezeend",V),s.removeEventListener("end",K),s.removeEventListener("inputsourceschange",se);for(let Y=0;Y<v.length;Y++){let le=_[Y];le!==null&&(_[Y]=null,v[Y].disconnect(le))}P=null,B=null,x.reset(),e.setRenderTarget(p),m=null,f=null,u=null,s=null,y=null,Ie.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",V),s.addEventListener("selectstart",V),s.addEventListener("selectend",V),s.addEventListener("squeeze",V),s.addEventListener("squeezestart",V),s.addEventListener("squeezeend",V),s.addEventListener("end",K),s.addEventListener("inputsourceschange",se),d.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(A),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let ue=null,fe=null,Te=null;d.depth&&(Te=d.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ue=d.stencil?ho:Xr,fe=d.stencil?co:Fs);let je={colorFormat:t.RGBA8,depthFormat:Te,scaleFactor:r};u=new XRWebGLBinding(s,t),f=u.createProjectionLayer(je),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),y=new Hi(f.textureWidth,f.textureHeight,{format:oi,type:Yi,depthTexture:new xa(f.textureWidth,f.textureHeight,fe,void 0,void 0,void 0,void 0,void 0,void 0,ue),stencilBuffer:d.stencil,colorSpace:e.outputColorSpace,samples:d.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let ue={antialias:d.antialias,alpha:!0,depth:d.depth,stencil:d.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,ue),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),y=new Hi(m.framebufferWidth,m.framebufferHeight,{format:oi,type:Yi,colorSpace:e.outputColorSpace,stencilBuffer:d.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Ie.setContext(s),Ie.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function se(Y){for(let le=0;le<Y.removed.length;le++){let ue=Y.removed[le],fe=_.indexOf(ue);fe>=0&&(_[fe]=null,v[fe].disconnect(ue))}for(let le=0;le<Y.added.length;le++){let ue=Y.added[le],fe=_.indexOf(ue);if(fe===-1){for(let je=0;je<v.length;je++)if(je>=_.length){_.push(ue),fe=je;break}else if(_[je]===null){_[je]=ue,fe=je;break}if(fe===-1)break}let Te=v[fe];Te&&Te.connect(ue)}}let q=new F,pe=new F;function $(Y,le,ue){q.setFromMatrixPosition(le.matrixWorld),pe.setFromMatrixPosition(ue.matrixWorld);let fe=q.distanceTo(pe),Te=le.projectionMatrix.elements,je=ue.projectionMatrix.elements,Ce=Te[14]/(Te[10]-1),rt=Te[14]/(Te[10]+1),ft=(Te[9]+1)/Te[5],ct=(Te[9]-1)/Te[5],U=(Te[8]-1)/Te[0],Xt=(je[8]+1)/je[0],ht=Ce*U,Ye=Ce*Xt,Fe=fe/(-U+Xt),zt=Fe*-U;if(le.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(zt),Y.translateZ(Fe),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),Te[10]===-1)Y.projectionMatrix.copy(le.projectionMatrix),Y.projectionMatrixInverse.copy(le.projectionMatrixInverse);else{let Be=Ce+Fe,L=rt+Fe,E=ht-zt,X=Ye+(fe-zt),ce=ft*rt/L*Be,de=ct*rt/L*Be;Y.projectionMatrix.makePerspective(E,X,ce,de,Be,L),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function ve(Y,le){le===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(le.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let le=Y.near,ue=Y.far;x.texture!==null&&(x.depthNear>0&&(le=x.depthNear),x.depthFar>0&&(ue=x.depthFar)),M.near=C.near=T.near=le,M.far=C.far=T.far=ue,(P!==M.near||B!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),P=M.near,B=M.far),T.layers.mask=Y.layers.mask|2,C.layers.mask=Y.layers.mask|4,M.layers.mask=T.layers.mask|C.layers.mask;let fe=Y.parent,Te=M.cameras;ve(M,fe);for(let je=0;je<Te.length;je++)ve(Te[je],fe);Te.length===2?$(M,T,C):M.projectionMatrix.copy(T.projectionMatrix),j(Y,M,fe)};function j(Y,le,ue){ue===null?Y.matrix.copy(le.matrixWorld):(Y.matrix.copy(ue.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(le.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(le.projectionMatrix),Y.projectionMatrixInverse.copy(le.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=$s*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&m===null))return l},this.setFoveation=function(Y){l=Y,f!==null&&(f.fixedFoveation=Y),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=Y)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(M)};let ie=null;function ge(Y,le){if(h=le.getViewerPose(c||o),g=le,h!==null){let ue=h.views;m!==null&&(e.setRenderTargetFramebuffer(y,m.framebuffer),e.setRenderTarget(y));let fe=!1;ue.length!==M.cameras.length&&(M.cameras.length=0,fe=!0);for(let Ce=0;Ce<ue.length;Ce++){let rt=ue[Ce],ft=null;if(m!==null)ft=m.getViewport(rt);else{let U=u.getViewSubImage(f,rt);ft=U.viewport,Ce===0&&(e.setRenderTargetTextures(y,U.colorTexture,U.depthStencilTexture),e.setRenderTarget(y))}let ct=w[Ce];ct===void 0&&(ct=new dn,ct.layers.enable(Ce),ct.viewport=new Ot,w[Ce]=ct),ct.matrix.fromArray(rt.transform.matrix),ct.matrix.decompose(ct.position,ct.quaternion,ct.scale),ct.projectionMatrix.fromArray(rt.projectionMatrix),ct.projectionMatrixInverse.copy(ct.projectionMatrix).invert(),ct.viewport.set(ft.x,ft.y,ft.width,ft.height),Ce===0&&(M.matrix.copy(ct.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),fe===!0&&M.cameras.push(ct)}let Te=s.enabledFeatures;if(Te&&Te.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&u){let Ce=u.getDepthInformation(ue[0]);Ce&&Ce.isValid&&Ce.texture&&x.init(e,Ce,s.renderState)}}for(let ue=0;ue<v.length;ue++){let fe=_[ue],Te=v[ue];fe!==null&&Te!==void 0&&Te.update(fe,le,c||o)}ie&&ie(Y,le),le.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:le}),g=null}let Ie=new lm;Ie.setAnimationLoop(ge),this.setAnimationLoop=function(Y){ie=Y},this.dispose=function(){}}},fr=new pi,rM=new at;function oM(i,e){function t(d,p){d.matrixAutoUpdate===!0&&d.updateMatrix(),p.value.copy(d.matrix)}function n(d,p){p.color.getRGB(d.fogColor.value,of(i)),p.isFog?(d.fogNear.value=p.near,d.fogFar.value=p.far):p.isFogExp2&&(d.fogDensity.value=p.density)}function s(d,p,y,v,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(d,p):p.isMeshToonMaterial?(r(d,p),u(d,p)):p.isMeshPhongMaterial?(r(d,p),h(d,p)):p.isMeshStandardMaterial?(r(d,p),f(d,p),p.isMeshPhysicalMaterial&&m(d,p,_)):p.isMeshMatcapMaterial?(r(d,p),g(d,p)):p.isMeshDepthMaterial?r(d,p):p.isMeshDistanceMaterial?(r(d,p),x(d,p)):p.isMeshNormalMaterial?r(d,p):p.isLineBasicMaterial?(o(d,p),p.isLineDashedMaterial&&a(d,p)):p.isPointsMaterial?l(d,p,y,v):p.isSpriteMaterial?c(d,p):p.isShadowMaterial?(d.color.value.copy(p.color),d.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(d,p){d.opacity.value=p.opacity,p.color&&d.diffuse.value.copy(p.color),p.emissive&&d.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(d.map.value=p.map,t(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,t(p.alphaMap,d.alphaMapTransform)),p.bumpMap&&(d.bumpMap.value=p.bumpMap,t(p.bumpMap,d.bumpMapTransform),d.bumpScale.value=p.bumpScale,p.side===Hn&&(d.bumpScale.value*=-1)),p.normalMap&&(d.normalMap.value=p.normalMap,t(p.normalMap,d.normalMapTransform),d.normalScale.value.copy(p.normalScale),p.side===Hn&&d.normalScale.value.negate()),p.displacementMap&&(d.displacementMap.value=p.displacementMap,t(p.displacementMap,d.displacementMapTransform),d.displacementScale.value=p.displacementScale,d.displacementBias.value=p.displacementBias),p.emissiveMap&&(d.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,d.emissiveMapTransform)),p.specularMap&&(d.specularMap.value=p.specularMap,t(p.specularMap,d.specularMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest);let y=e.get(p),v=y.envMap,_=y.envMapRotation;v&&(d.envMap.value=v,fr.copy(_),fr.x*=-1,fr.y*=-1,fr.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(fr.y*=-1,fr.z*=-1),d.envMapRotation.value.setFromMatrix4(rM.makeRotationFromEuler(fr)),d.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,d.reflectivity.value=p.reflectivity,d.ior.value=p.ior,d.refractionRatio.value=p.refractionRatio),p.lightMap&&(d.lightMap.value=p.lightMap,d.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,d.lightMapTransform)),p.aoMap&&(d.aoMap.value=p.aoMap,d.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,d.aoMapTransform))}function o(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,p.map&&(d.map.value=p.map,t(p.map,d.mapTransform))}function a(d,p){d.dashSize.value=p.dashSize,d.totalSize.value=p.dashSize+p.gapSize,d.scale.value=p.scale}function l(d,p,y,v){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.size.value=p.size*y,d.scale.value=v*.5,p.map&&(d.map.value=p.map,t(p.map,d.uvTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,t(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function c(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.rotation.value=p.rotation,p.map&&(d.map.value=p.map,t(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,t(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function h(d,p){d.specular.value.copy(p.specular),d.shininess.value=Math.max(p.shininess,1e-4)}function u(d,p){p.gradientMap&&(d.gradientMap.value=p.gradientMap)}function f(d,p){d.metalness.value=p.metalness,p.metalnessMap&&(d.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,d.metalnessMapTransform)),d.roughness.value=p.roughness,p.roughnessMap&&(d.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,d.roughnessMapTransform)),p.envMap&&(d.envMapIntensity.value=p.envMapIntensity)}function m(d,p,y){d.ior.value=p.ior,p.sheen>0&&(d.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),d.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(d.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,d.sheenColorMapTransform)),p.sheenRoughnessMap&&(d.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,d.sheenRoughnessMapTransform))),p.clearcoat>0&&(d.clearcoat.value=p.clearcoat,d.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(d.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,d.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(d.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Hn&&d.clearcoatNormalScale.value.negate())),p.dispersion>0&&(d.dispersion.value=p.dispersion),p.iridescence>0&&(d.iridescence.value=p.iridescence,d.iridescenceIOR.value=p.iridescenceIOR,d.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(d.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,d.iridescenceMapTransform)),p.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),p.transmission>0&&(d.transmission.value=p.transmission,d.transmissionSamplerMap.value=y.texture,d.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(d.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,d.transmissionMapTransform)),d.thickness.value=p.thickness,p.thicknessMap&&(d.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=p.attenuationDistance,d.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(d.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(d.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=p.specularIntensity,d.specularColor.value.copy(p.specularColor),p.specularColorMap&&(d.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,d.specularColorMapTransform)),p.specularIntensityMap&&(d.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,d.specularIntensityMapTransform))}function g(d,p){p.matcap&&(d.matcap.value=p.matcap)}function x(d,p){let y=e.get(p).light;d.referencePosition.value.setFromMatrixPosition(y.matrixWorld),d.nearDistance.value=y.shadow.camera.near,d.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function aM(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,v){let _=v.program;n.uniformBlockBinding(y,_)}function c(y,v){let _=s[y.id];_===void 0&&(g(y),_=h(y),s[y.id]=_,y.addEventListener("dispose",d));let A=v.program;n.updateUBOMapping(y,A);let S=e.render.frame;r[y.id]!==S&&(f(y),r[y.id]=S)}function h(y){let v=u();y.__bindingPointIndex=v;let _=i.createBuffer(),A=y.__size,S=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,A,S),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,_),_}function u(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(y){let v=s[y.id],_=y.uniforms,A=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let S=0,T=_.length;S<T;S++){let C=Array.isArray(_[S])?_[S]:[_[S]];for(let w=0,M=C.length;w<M;w++){let P=C[w];if(m(P,S,w,A)===!0){let B=P.__offset,V=Array.isArray(P.value)?P.value:[P.value],K=0;for(let se=0;se<V.length;se++){let q=V[se],pe=x(q);typeof q=="number"||typeof q=="boolean"?(P.__data[0]=q,i.bufferSubData(i.UNIFORM_BUFFER,B+K,P.__data)):q.isMatrix3?(P.__data[0]=q.elements[0],P.__data[1]=q.elements[1],P.__data[2]=q.elements[2],P.__data[3]=0,P.__data[4]=q.elements[3],P.__data[5]=q.elements[4],P.__data[6]=q.elements[5],P.__data[7]=0,P.__data[8]=q.elements[6],P.__data[9]=q.elements[7],P.__data[10]=q.elements[8],P.__data[11]=0):(q.toArray(P.__data,K),K+=pe.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,B,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(y,v,_,A){let S=y.value,T=v+"_"+_;if(A[T]===void 0)return typeof S=="number"||typeof S=="boolean"?A[T]=S:A[T]=S.clone(),!0;{let C=A[T];if(typeof S=="number"||typeof S=="boolean"){if(C!==S)return A[T]=S,!0}else if(C.equals(S)===!1)return C.copy(S),!0}return!1}function g(y){let v=y.uniforms,_=0,A=16;for(let T=0,C=v.length;T<C;T++){let w=Array.isArray(v[T])?v[T]:[v[T]];for(let M=0,P=w.length;M<P;M++){let B=w[M],V=Array.isArray(B.value)?B.value:[B.value];for(let K=0,se=V.length;K<se;K++){let q=V[K],pe=x(q),$=_%A,ve=$%pe.boundary,j=$+ve;_+=ve,j!==0&&A-j<pe.storage&&(_+=A-j),B.__data=new Float32Array(pe.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=_,_+=pe.storage}}}let S=_%A;return S>0&&(_+=A-S),y.__size=_,y.__cache={},this}function x(y){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=48,v.storage=48):y.isMatrix4?(v.boundary=64,v.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),v}function d(y){let v=y.target;v.removeEventListener("dispose",d);let _=o.indexOf(v.__bindingPointIndex);o.splice(_,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function p(){for(let y in s)i.deleteBuffer(s[y]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}var gh=class{constructor(e={}){let{canvas:t=E0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=o;let g=new Uint32Array(4),x=new Int32Array(4),d=null,p=null,y=[],v=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=gs,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,A=!1;this._outputColorSpace=on;let S=0,T=0,C=null,w=-1,M=null,P=new Ot,B=new Ot,V=null,K=new He(0),se=0,q=t.width,pe=t.height,$=1,ve=null,j=null,ie=new Ot(0,0,q,pe),ge=new Ot(0,0,q,pe),Ie=!1,Y=new Us,le=!1,ue=!1,fe=new at,Te=new at,je=new F,Ce=new Ot,rt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ft=!1;function ct(){return C===null?$:1}let U=n;function Xt(R,H){return t.getContext(R,H)}try{let R={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"175"}`),t.addEventListener("webglcontextlost",he,!1),t.addEventListener("webglcontextrestored",Re,!1),t.addEventListener("webglcontextcreationerror",Me,!1),U===null){let H="webgl2";if(U=Xt(H,R),U===null)throw Xt(H)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let ht,Ye,Fe,zt,Be,L,E,X,ce,de,ee,ze,be,Oe,gt,ye,Le,ke,et,Ne,bt,tt,Lt,k;function Ee(){ht=new wy(U),ht.init(),tt=new nM(U,ht),Ye=new _y(U,ht,e,tt),Fe=new eM(U,ht),Ye.reverseDepthBuffer&&f&&Fe.buffers.depth.setReversed(!0),zt=new Ry(U),Be=new Hv,L=new tM(U,ht,Fe,Be,Ye,tt,zt),E=new vy(_),X=new Ay(_),ce=new Nx(U),Lt=new gy(U,ce),de=new Ty(U,ce,zt,Lt),ee=new Iy(U,de,ce,zt),et=new Cy(U,Ye,L),ye=new yy(Be),ze=new zv(_,E,X,ht,Ye,Lt,ye),be=new oM(_,Be),Oe=new Gv,gt=new Kv(ht),ke=new my(_,E,X,Fe,ee,m,l),Le=new jv(_,ee,Ye),k=new aM(U,zt,Ye,Fe),Ne=new xy(U,ht,zt),bt=new Ey(U,ht,zt),zt.programs=ze.programs,_.capabilities=Ye,_.extensions=ht,_.properties=Be,_.renderLists=Oe,_.shadowMap=Le,_.state=Fe,_.info=zt}Ee();let ne=new Af(_,U);this.xr=ne,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let R=ht.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=ht.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return $},this.setPixelRatio=function(R){R!==void 0&&($=R,this.setSize(q,pe,!1))},this.getSize=function(R){return R.set(q,pe)},this.setSize=function(R,H,Z=!0){if(ne.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}q=R,pe=H,t.width=Math.floor(R*$),t.height=Math.floor(H*$),Z===!0&&(t.style.width=R+"px",t.style.height=H+"px"),this.setViewport(0,0,R,H)},this.getDrawingBufferSize=function(R){return R.set(q*$,pe*$).floor()},this.setDrawingBufferSize=function(R,H,Z){q=R,pe=H,$=Z,t.width=Math.floor(R*Z),t.height=Math.floor(H*Z),this.setViewport(0,0,R,H)},this.getCurrentViewport=function(R){return R.copy(P)},this.getViewport=function(R){return R.copy(ie)},this.setViewport=function(R,H,Z,J){R.isVector4?ie.set(R.x,R.y,R.z,R.w):ie.set(R,H,Z,J),Fe.viewport(P.copy(ie).multiplyScalar($).round())},this.getScissor=function(R){return R.copy(ge)},this.setScissor=function(R,H,Z,J){R.isVector4?ge.set(R.x,R.y,R.z,R.w):ge.set(R,H,Z,J),Fe.scissor(B.copy(ge).multiplyScalar($).round())},this.getScissorTest=function(){return Ie},this.setScissorTest=function(R){Fe.setScissorTest(Ie=R)},this.setOpaqueSort=function(R){ve=R},this.setTransparentSort=function(R){j=R},this.getClearColor=function(R){return R.copy(ke.getClearColor())},this.setClearColor=function(){ke.setClearColor(...arguments)},this.getClearAlpha=function(){return ke.getClearAlpha()},this.setClearAlpha=function(){ke.setClearAlpha(...arguments)},this.clear=function(R=!0,H=!0,Z=!0){let J=0;if(R){let G=!1;if(C!==null){let _e=C.texture.format;G=_e===Bc||_e===Oc||_e===Fc}if(G){let _e=C.texture.type,Se=_e===Yi||_e===Fs||_e===ao||_e===co||_e===Dc||_e===Nc,De=ke.getClearColor(),Ue=ke.getClearAlpha(),Ke=De.r,Qe=De.g,Xe=De.b;Se?(g[0]=Ke,g[1]=Qe,g[2]=Xe,g[3]=Ue,U.clearBufferuiv(U.COLOR,0,g)):(x[0]=Ke,x[1]=Qe,x[2]=Xe,x[3]=Ue,U.clearBufferiv(U.COLOR,0,x))}else J|=U.COLOR_BUFFER_BIT}H&&(J|=U.DEPTH_BUFFER_BIT),Z&&(J|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",he,!1),t.removeEventListener("webglcontextrestored",Re,!1),t.removeEventListener("webglcontextcreationerror",Me,!1),ke.dispose(),Oe.dispose(),gt.dispose(),Be.dispose(),E.dispose(),X.dispose(),ee.dispose(),Lt.dispose(),k.dispose(),ze.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",Ro),ne.removeEventListener("sessionend",ul),Si.stop()};function he(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function Re(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;let R=zt.autoReset,H=Le.enabled,Z=Le.autoUpdate,J=Le.needsUpdate,G=Le.type;Ee(),zt.autoReset=R,Le.enabled=H,Le.autoUpdate=Z,Le.needsUpdate=J,Le.type=G}function Me(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Ze(R){let H=R.target;H.removeEventListener("dispose",Ze),Kt(H)}function Kt(R){cn(R),Be.remove(R)}function cn(R){let H=Be.get(R).programs;H!==void 0&&(H.forEach(function(Z){ze.releaseProgram(Z)}),R.isShaderMaterial&&ze.releaseShaderCache(R))}this.renderBufferDirect=function(R,H,Z,J,G,_e){H===null&&(H=rt);let Se=G.isMesh&&G.matrixWorld.determinant()<0,De=Io(R,H,Z,J,G);Fe.setMaterial(J,Se);let Ue=Z.index,Ke=1;if(J.wireframe===!0){if(Ue=de.getWireframeAttribute(Z),Ue===void 0)return;Ke=2}let Qe=Z.drawRange,Xe=Z.attributes.position,At=Qe.start*Ke,Et=(Qe.start+Qe.count)*Ke;_e!==null&&(At=Math.max(At,_e.start*Ke),Et=Math.min(Et,(_e.start+_e.count)*Ke)),Ue!==null?(At=Math.max(At,0),Et=Math.min(Et,Ue.count)):Xe!=null&&(At=Math.max(At,0),Et=Math.min(Et,Xe.count));let Rt=Et-At;if(Rt<0||Rt===1/0)return;Lt.setup(G,J,De,Z,Ue);let Ht,Ct=Ne;if(Ue!==null&&(Ht=ce.get(Ue),Ct=bt,Ct.setIndex(Ht)),G.isMesh)J.wireframe===!0?(Fe.setLineWidth(J.wireframeLinewidth*ct()),Ct.setMode(U.LINES)):Ct.setMode(U.TRIANGLES);else if(G.isLine){let qe=J.linewidth;qe===void 0&&(qe=1),Fe.setLineWidth(qe*ct()),G.isLineSegments?Ct.setMode(U.LINES):G.isLineLoop?Ct.setMode(U.LINE_LOOP):Ct.setMode(U.LINE_STRIP)}else G.isPoints?Ct.setMode(U.POINTS):G.isSprite&&Ct.setMode(U.TRIANGLES);if(G.isBatchedMesh)if(G._multiDrawInstances!==null)Xa("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Ct.renderMultiDrawInstances(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount,G._multiDrawInstances);else if(ht.get("WEBGL_multi_draw"))Ct.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let qe=G._multiDrawStarts,Sn=G._multiDrawCounts,xt=G._multiDrawCount,En=Ue?ce.get(Ue).bytesPerElement:1,Ui=Be.get(J).currentProgram.getUniforms();for(let Rn=0;Rn<xt;Rn++)Ui.setValue(U,"_gl_DrawID",Rn),Ct.render(qe[Rn]/En,Sn[Rn])}else if(G.isInstancedMesh)Ct.renderInstances(At,Rt,G.count);else if(Z.isInstancedBufferGeometry){let qe=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,Sn=Math.min(Z.instanceCount,qe);Ct.renderInstances(At,Rt,Sn)}else Ct.render(At,Rt)};function Dt(R,H,Z){R.transparent===!0&&R.side===wn&&R.forceSinglePass===!1?(R.side=Hn,R.needsUpdate=!0,br(R,H,Z),R.side=Ri,R.needsUpdate=!0,br(R,H,Z),R.side=wn):br(R,H,Z)}this.compile=function(R,H,Z=null){Z===null&&(Z=R),p=gt.get(Z),p.init(H),v.push(p),Z.traverseVisible(function(G){G.isLight&&G.layers.test(H.layers)&&(p.pushLight(G),G.castShadow&&p.pushShadow(G))}),R!==Z&&R.traverseVisible(function(G){G.isLight&&G.layers.test(H.layers)&&(p.pushLight(G),G.castShadow&&p.pushShadow(G))}),p.setupLights();let J=new Set;return R.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let _e=G.material;if(_e)if(Array.isArray(_e))for(let Se=0;Se<_e.length;Se++){let De=_e[Se];Dt(De,Z,G),J.add(De)}else Dt(_e,Z,G),J.add(_e)}),p=v.pop(),J},this.compileAsync=function(R,H,Z=null){let J=this.compile(R,H,Z);return new Promise(G=>{function _e(){if(J.forEach(function(Se){Be.get(Se).currentProgram.isReady()&&J.delete(Se)}),J.size===0){G(R);return}setTimeout(_e,10)}ht.get("KHR_parallel_shader_compile")!==null?_e():setTimeout(_e,10)})};let Qn=null;function ei(R){Qn&&Qn(R)}function Ro(){Si.stop()}function ul(){Si.start()}let Si=new lm;Si.setAnimationLoop(ei),typeof self<"u"&&Si.setContext(self),this.setAnimationLoop=function(R){Qn=R,ne.setAnimationLoop(R),R===null?Si.stop():Si.start()},ne.addEventListener("sessionstart",Ro),ne.addEventListener("sessionend",ul),this.render=function(R,H){if(H!==void 0&&H.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(H),H=ne.getCamera()),R.isScene===!0&&R.onBeforeRender(_,R,H,C),p=gt.get(R,v.length),p.init(H),v.push(p),Te.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),Y.setFromProjectionMatrix(Te),ue=this.localClippingEnabled,le=ye.init(this.clippingPlanes,ue),d=Oe.get(R,y.length),d.init(),y.push(d),ne.enabled===!0&&ne.isPresenting===!0){let _e=_.xr.getDepthSensingMesh();_e!==null&&hi(_e,H,-1/0,_.sortObjects)}hi(R,H,0,_.sortObjects),d.finish(),_.sortObjects===!0&&d.sort(ve,j),ft=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,ft&&ke.addToRenderList(d,R),this.info.render.frame++,le===!0&&ye.beginShadows();let Z=p.state.shadowsArray;Le.render(Z,R,H),le===!0&&ye.endShadows(),this.info.autoReset===!0&&this.info.reset();let J=d.opaque,G=d.transmissive;if(p.setupLights(),H.isArrayCamera){let _e=H.cameras;if(G.length>0)for(let Se=0,De=_e.length;Se<De;Se++){let Ue=_e[Se];dl(J,G,R,Ue)}ft&&ke.render(R);for(let Se=0,De=_e.length;Se<De;Se++){let Ue=_e[Se];fl(d,R,Ue,Ue.viewport)}}else G.length>0&&dl(J,G,R,H),ft&&ke.render(R),fl(d,R,H);C!==null&&T===0&&(L.updateMultisampleRenderTarget(C),L.updateRenderTargetMipmap(C)),R.isScene===!0&&R.onAfterRender(_,R,H),Lt.resetDefaultState(),w=-1,M=null,v.pop(),v.length>0?(p=v[v.length-1],le===!0&&ye.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?d=y[y.length-1]:d=null};function hi(R,H,Z,J){if(R.visible===!1)return;if(R.layers.test(H.layers)){if(R.isGroup)Z=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(H);else if(R.isLight)p.pushLight(R),R.castShadow&&p.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||Y.intersectsSprite(R)){J&&Ce.setFromMatrixPosition(R.matrixWorld).applyMatrix4(Te);let Se=ee.update(R),De=R.material;De.visible&&d.push(R,Se,De,Z,Ce.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||Y.intersectsObject(R))){let Se=ee.update(R),De=R.material;if(J&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),Ce.copy(R.boundingSphere.center)):(Se.boundingSphere===null&&Se.computeBoundingSphere(),Ce.copy(Se.boundingSphere.center)),Ce.applyMatrix4(R.matrixWorld).applyMatrix4(Te)),Array.isArray(De)){let Ue=Se.groups;for(let Ke=0,Qe=Ue.length;Ke<Qe;Ke++){let Xe=Ue[Ke],At=De[Xe.materialIndex];At&&At.visible&&d.push(R,Se,At,Z,Ce.z,Xe)}}else De.visible&&d.push(R,Se,De,Z,Ce.z,null)}}let _e=R.children;for(let Se=0,De=_e.length;Se<De;Se++)hi(_e[Se],H,Z,J)}function fl(R,H,Z,J){let G=R.opaque,_e=R.transmissive,Se=R.transparent;p.setupLightsView(Z),le===!0&&ye.setGlobalState(_.clippingPlanes,Z),J&&Fe.viewport(P.copy(J)),G.length>0&&Nt(G,H,Z),_e.length>0&&Nt(_e,H,Z),Se.length>0&&Nt(Se,H,Z),Fe.buffers.depth.setTest(!0),Fe.buffers.depth.setMask(!0),Fe.buffers.color.setMask(!0),Fe.setPolygonOffset(!1)}function dl(R,H,Z,J){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[J.id]===void 0&&(p.state.transmissionRenderTarget[J.id]=new Hi(1,1,{generateMipmaps:!0,type:ht.has("EXT_color_buffer_half_float")||ht.has("EXT_color_buffer_float")?lo:Yi,minFilter:Pi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Tt.workingColorSpace}));let _e=p.state.transmissionRenderTarget[J.id],Se=J.viewport||P;_e.setSize(Se.z*_.transmissionResolutionScale,Se.w*_.transmissionResolutionScale);let De=_.getRenderTarget();_.setRenderTarget(_e),_.getClearColor(K),se=_.getClearAlpha(),se<1&&_.setClearColor(16777215,.5),_.clear(),ft&&ke.render(Z);let Ue=_.toneMapping;_.toneMapping=gs;let Ke=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),p.setupLightsView(J),le===!0&&ye.setGlobalState(_.clippingPlanes,J),Nt(R,Z,J),L.updateMultisampleRenderTarget(_e),L.updateRenderTargetMipmap(_e),ht.has("WEBGL_multisampled_render_to_texture")===!1){let Qe=!1;for(let Xe=0,At=H.length;Xe<At;Xe++){let Et=H[Xe],Rt=Et.object,Ht=Et.geometry,Ct=Et.material,qe=Et.group;if(Ct.side===wn&&Rt.layers.test(J.layers)){let Sn=Ct.side;Ct.side=Hn,Ct.needsUpdate=!0,Pn(Rt,Z,J,Ht,Ct,qe),Ct.side=Sn,Ct.needsUpdate=!0,Qe=!0}}Qe===!0&&(L.updateMultisampleRenderTarget(_e),L.updateRenderTargetMipmap(_e))}_.setRenderTarget(De),_.setClearColor(K,se),Ke!==void 0&&(J.viewport=Ke),_.toneMapping=Ue}function Nt(R,H,Z){let J=H.isScene===!0?H.overrideMaterial:null;for(let G=0,_e=R.length;G<_e;G++){let Se=R[G],De=Se.object,Ue=Se.geometry,Ke=Se.group,Qe=Se.material;Qe.allowOverride===!0&&J!==null&&(Qe=J),De.layers.test(Z.layers)&&Pn(De,H,Z,Ue,Qe,Ke)}}function Pn(R,H,Z,J,G,_e){R.onBeforeRender(_,H,Z,J,G,_e),R.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),G.onBeforeRender(_,H,Z,J,R,_e),G.transparent===!0&&G.side===wn&&G.forceSinglePass===!1?(G.side=Hn,G.needsUpdate=!0,_.renderBufferDirect(Z,H,J,G,R,_e),G.side=Ri,G.needsUpdate=!0,_.renderBufferDirect(Z,H,J,G,R,_e),G.side=wn):_.renderBufferDirect(Z,H,J,G,R,_e),R.onAfterRender(_,H,Z,J,G,_e)}function br(R,H,Z){H.isScene!==!0&&(H=rt);let J=Be.get(R),G=p.state.lights,_e=p.state.shadowsArray,Se=G.state.version,De=ze.getParameters(R,G.state,_e,H,Z),Ue=ze.getProgramCacheKey(De),Ke=J.programs;J.environment=R.isMeshStandardMaterial?H.environment:null,J.fog=H.fog,J.envMap=(R.isMeshStandardMaterial?X:E).get(R.envMap||J.environment),J.envMapRotation=J.environment!==null&&R.envMap===null?H.environmentRotation:R.envMapRotation,Ke===void 0&&(R.addEventListener("dispose",Ze),Ke=new Map,J.programs=Ke);let Qe=Ke.get(Ue);if(Qe!==void 0){if(J.currentProgram===Qe&&J.lightsStateVersion===Se)return zs(R,De),Qe}else De.uniforms=ze.getUniforms(R),R.onBeforeCompile(De,_),Qe=ze.acquireProgram(De,Ue),Ke.set(Ue,Qe),J.uniforms=De.uniforms;let Xe=J.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Xe.clippingPlanes=ye.uniform),zs(R,De),J.needsLights=Lo(R),J.lightsStateVersion=Se,J.needsLights&&(Xe.ambientLightColor.value=G.state.ambient,Xe.lightProbe.value=G.state.probe,Xe.directionalLights.value=G.state.directional,Xe.directionalLightShadows.value=G.state.directionalShadow,Xe.spotLights.value=G.state.spot,Xe.spotLightShadows.value=G.state.spotShadow,Xe.rectAreaLights.value=G.state.rectArea,Xe.ltc_1.value=G.state.rectAreaLTC1,Xe.ltc_2.value=G.state.rectAreaLTC2,Xe.pointLights.value=G.state.point,Xe.pointLightShadows.value=G.state.pointShadow,Xe.hemisphereLights.value=G.state.hemi,Xe.directionalShadowMap.value=G.state.directionalShadowMap,Xe.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Xe.spotShadowMap.value=G.state.spotShadowMap,Xe.spotLightMatrix.value=G.state.spotLightMatrix,Xe.spotLightMap.value=G.state.spotLightMap,Xe.pointShadowMap.value=G.state.pointShadowMap,Xe.pointShadowMatrix.value=G.state.pointShadowMatrix),J.currentProgram=Qe,J.uniformsList=null,Qe}function Co(R){if(R.uniformsList===null){let H=R.currentProgram.getUniforms();R.uniformsList=mo.seqWithValue(H.seq,R.uniforms)}return R.uniformsList}function zs(R,H){let Z=Be.get(R);Z.outputColorSpace=H.outputColorSpace,Z.batching=H.batching,Z.batchingColor=H.batchingColor,Z.instancing=H.instancing,Z.instancingColor=H.instancingColor,Z.instancingMorph=H.instancingMorph,Z.skinning=H.skinning,Z.morphTargets=H.morphTargets,Z.morphNormals=H.morphNormals,Z.morphColors=H.morphColors,Z.morphTargetsCount=H.morphTargetsCount,Z.numClippingPlanes=H.numClippingPlanes,Z.numIntersection=H.numClipIntersection,Z.vertexAlphas=H.vertexAlphas,Z.vertexTangents=H.vertexTangents,Z.toneMapping=H.toneMapping}function Io(R,H,Z,J,G){H.isScene!==!0&&(H=rt),L.resetTextureUnits();let _e=H.fog,Se=J.isMeshStandardMaterial?H.environment:null,De=C===null?_.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:In,Ue=(J.isMeshStandardMaterial?X:E).get(J.envMap||Se),Ke=J.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,Qe=!!Z.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),Xe=!!Z.morphAttributes.position,At=!!Z.morphAttributes.normal,Et=!!Z.morphAttributes.color,Rt=gs;J.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(Rt=_.toneMapping);let Ht=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,Ct=Ht!==void 0?Ht.length:0,qe=Be.get(J),Sn=p.state.lights;if(le===!0&&(ue===!0||R!==M)){let hn=R===M&&J.id===w;ye.setState(J,R,hn)}let xt=!1;J.version===qe.__version?(qe.needsLights&&qe.lightsStateVersion!==Sn.state.version||qe.outputColorSpace!==De||G.isBatchedMesh&&qe.batching===!1||!G.isBatchedMesh&&qe.batching===!0||G.isBatchedMesh&&qe.batchingColor===!0&&G.colorTexture===null||G.isBatchedMesh&&qe.batchingColor===!1&&G.colorTexture!==null||G.isInstancedMesh&&qe.instancing===!1||!G.isInstancedMesh&&qe.instancing===!0||G.isSkinnedMesh&&qe.skinning===!1||!G.isSkinnedMesh&&qe.skinning===!0||G.isInstancedMesh&&qe.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&qe.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&qe.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&qe.instancingMorph===!1&&G.morphTexture!==null||qe.envMap!==Ue||J.fog===!0&&qe.fog!==_e||qe.numClippingPlanes!==void 0&&(qe.numClippingPlanes!==ye.numPlanes||qe.numIntersection!==ye.numIntersection)||qe.vertexAlphas!==Ke||qe.vertexTangents!==Qe||qe.morphTargets!==Xe||qe.morphNormals!==At||qe.morphColors!==Et||qe.toneMapping!==Rt||qe.morphTargetsCount!==Ct)&&(xt=!0):(xt=!0,qe.__version=J.version);let En=qe.currentProgram;xt===!0&&(En=br(J,H,G));let Ui=!1,Rn=!1,Qi=!1,qt=En.getUniforms(),qn=qe.uniforms;if(Fe.useProgram(En.program)&&(Ui=!0,Rn=!0,Qi=!0),J.id!==w&&(w=J.id,Rn=!0),Ui||M!==R){Fe.buffers.depth.getReversed()?(fe.copy(R.projectionMatrix),C0(fe),I0(fe),qt.setValue(U,"projectionMatrix",fe)):qt.setValue(U,"projectionMatrix",R.projectionMatrix),qt.setValue(U,"viewMatrix",R.matrixWorldInverse);let gn=qt.map.cameraPosition;gn!==void 0&&gn.setValue(U,je.setFromMatrixPosition(R.matrixWorld)),Ye.logarithmicDepthBuffer&&qt.setValue(U,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&qt.setValue(U,"isOrthographic",R.isOrthographicCamera===!0),M!==R&&(M=R,Rn=!0,Qi=!0)}if(G.isSkinnedMesh){qt.setOptional(U,G,"bindMatrix"),qt.setOptional(U,G,"bindMatrixInverse");let hn=G.skeleton;hn&&(hn.boneTexture===null&&hn.computeBoneTexture(),qt.setValue(U,"boneTexture",hn.boneTexture,L))}G.isBatchedMesh&&(qt.setOptional(U,G,"batchingTexture"),qt.setValue(U,"batchingTexture",G._matricesTexture,L),qt.setOptional(U,G,"batchingIdTexture"),qt.setValue(U,"batchingIdTexture",G._indirectTexture,L),qt.setOptional(U,G,"batchingColorTexture"),G._colorsTexture!==null&&qt.setValue(U,"batchingColorTexture",G._colorsTexture,L));let Fn=Z.morphAttributes;if((Fn.position!==void 0||Fn.normal!==void 0||Fn.color!==void 0)&&et.update(G,Z,En),(Rn||qe.receiveShadow!==G.receiveShadow)&&(qe.receiveShadow=G.receiveShadow,qt.setValue(U,"receiveShadow",G.receiveShadow)),J.isMeshGouraudMaterial&&J.envMap!==null&&(qn.envMap.value=Ue,qn.flipEnvMap.value=Ue.isCubeTexture&&Ue.isRenderTargetTexture===!1?-1:1),J.isMeshStandardMaterial&&J.envMap===null&&H.environment!==null&&(qn.envMapIntensity.value=H.environmentIntensity),Rn&&(qt.setValue(U,"toneMappingExposure",_.toneMappingExposure),qe.needsLights&&Po(qn,Qi),_e&&J.fog===!0&&be.refreshFogUniforms(qn,_e),be.refreshMaterialUniforms(qn,J,$,pe,p.state.transmissionRenderTarget[R.id]),mo.upload(U,Co(qe),qn,L)),J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(mo.upload(U,Co(qe),qn,L),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&qt.setValue(U,"center",G.center),qt.setValue(U,"modelViewMatrix",G.modelViewMatrix),qt.setValue(U,"normalMatrix",G.normalMatrix),qt.setValue(U,"modelMatrix",G.matrixWorld),J.isShaderMaterial||J.isRawShaderMaterial){let hn=J.uniformsGroups;for(let gn=0,Hs=hn.length;gn<Hs;gn++){let es=hn[gn];k.update(es,En),k.bind(es,En)}}return En}function Po(R,H){R.ambientLightColor.needsUpdate=H,R.lightProbe.needsUpdate=H,R.directionalLights.needsUpdate=H,R.directionalLightShadows.needsUpdate=H,R.pointLights.needsUpdate=H,R.pointLightShadows.needsUpdate=H,R.spotLights.needsUpdate=H,R.spotLightShadows.needsUpdate=H,R.rectAreaLights.needsUpdate=H,R.hemisphereLights.needsUpdate=H}function Lo(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(R,H,Z){let J=Be.get(R);J.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,J.__autoAllocateDepthBuffer===!1&&(J.__useRenderToTexture=!1),Be.get(R.texture).__webglTexture=H,Be.get(R.depthTexture).__webglTexture=J.__autoAllocateDepthBuffer?void 0:Z,J.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,H){let Z=Be.get(R);Z.__webglFramebuffer=H,Z.__useDefaultFramebuffer=H===void 0};let pl=U.createFramebuffer();this.setRenderTarget=function(R,H=0,Z=0){C=R,S=H,T=Z;let J=!0,G=null,_e=!1,Se=!1;if(R){let Ue=Be.get(R);if(Ue.__useDefaultFramebuffer!==void 0)Fe.bindFramebuffer(U.FRAMEBUFFER,null),J=!1;else if(Ue.__webglFramebuffer===void 0)L.setupRenderTarget(R);else if(Ue.__hasExternalTextures)L.rebindTextures(R,Be.get(R.texture).__webglTexture,Be.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Xe=R.depthTexture;if(Ue.__boundDepthTexture!==Xe){if(Xe!==null&&Be.has(Xe)&&(R.width!==Xe.image.width||R.height!==Xe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");L.setupDepthRenderbuffer(R)}}let Ke=R.texture;(Ke.isData3DTexture||Ke.isDataArrayTexture||Ke.isCompressedArrayTexture)&&(Se=!0);let Qe=Be.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Qe[H])?G=Qe[H][Z]:G=Qe[H],_e=!0):R.samples>0&&L.useMultisampledRTT(R)===!1?G=Be.get(R).__webglMultisampledFramebuffer:Array.isArray(Qe)?G=Qe[Z]:G=Qe,P.copy(R.viewport),B.copy(R.scissor),V=R.scissorTest}else P.copy(ie).multiplyScalar($).floor(),B.copy(ge).multiplyScalar($).floor(),V=Ie;if(Z!==0&&(G=pl),Fe.bindFramebuffer(U.FRAMEBUFFER,G)&&J&&Fe.drawBuffers(R,G),Fe.viewport(P),Fe.scissor(B),Fe.setScissorTest(V),_e){let Ue=Be.get(R.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+H,Ue.__webglTexture,Z)}else if(Se){let Ue=Be.get(R.texture),Ke=H;U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ue.__webglTexture,Z,Ke)}else if(R!==null&&Z!==0){let Ue=Be.get(R.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ue.__webglTexture,Z)}w=-1},this.readRenderTargetPixels=function(R,H,Z,J,G,_e,Se){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let De=Be.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Se!==void 0&&(De=De[Se]),De){Fe.bindFramebuffer(U.FRAMEBUFFER,De);try{let Ue=R.texture,Ke=Ue.format,Qe=Ue.type;if(!Ye.textureFormatReadable(Ke)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ye.textureTypeReadable(Qe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=R.width-J&&Z>=0&&Z<=R.height-G&&U.readPixels(H,Z,J,G,tt.convert(Ke),tt.convert(Qe),_e)}finally{let Ue=C!==null?Be.get(C).__webglFramebuffer:null;Fe.bindFramebuffer(U.FRAMEBUFFER,Ue)}}},this.readRenderTargetPixelsAsync=async function(R,H,Z,J,G,_e,Se){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let De=Be.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Se!==void 0&&(De=De[Se]),De)if(H>=0&&H<=R.width-J&&Z>=0&&Z<=R.height-G){Fe.bindFramebuffer(U.FRAMEBUFFER,De);let Ue=R.texture,Ke=Ue.format,Qe=Ue.type;if(!Ye.textureFormatReadable(Ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ye.textureTypeReadable(Qe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Xe=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,Xe),U.bufferData(U.PIXEL_PACK_BUFFER,_e.byteLength,U.STREAM_READ),U.readPixels(H,Z,J,G,tt.convert(Ke),tt.convert(Qe),0);let At=C!==null?Be.get(C).__webglFramebuffer:null;Fe.bindFramebuffer(U.FRAMEBUFFER,At);let Et=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await R0(U,Et,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,Xe),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,_e),U.deleteBuffer(Xe),U.deleteSync(Et),_e}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,H=null,Z=0){let J=Math.pow(2,-Z),G=Math.floor(R.image.width*J),_e=Math.floor(R.image.height*J),Se=H!==null?H.x:0,De=H!==null?H.y:0;L.setTexture2D(R,0),U.copyTexSubImage2D(U.TEXTURE_2D,Z,0,0,Se,De,G,_e),Fe.unbindTexture()};let kh=U.createFramebuffer(),Ar=U.createFramebuffer();this.copyTextureToTexture=function(R,H,Z=null,J=null,G=0,_e=null){_e===null&&(G!==0?(Xa("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),_e=G,G=0):_e=0);let Se,De,Ue,Ke,Qe,Xe,At,Et,Rt,Ht=R.isCompressedTexture?R.mipmaps[_e]:R.image;if(Z!==null)Se=Z.max.x-Z.min.x,De=Z.max.y-Z.min.y,Ue=Z.isBox3?Z.max.z-Z.min.z:1,Ke=Z.min.x,Qe=Z.min.y,Xe=Z.isBox3?Z.min.z:0;else{let Fn=Math.pow(2,-G);Se=Math.floor(Ht.width*Fn),De=Math.floor(Ht.height*Fn),R.isDataArrayTexture?Ue=Ht.depth:R.isData3DTexture?Ue=Math.floor(Ht.depth*Fn):Ue=1,Ke=0,Qe=0,Xe=0}J!==null?(At=J.x,Et=J.y,Rt=J.z):(At=0,Et=0,Rt=0);let Ct=tt.convert(H.format),qe=tt.convert(H.type),Sn;H.isData3DTexture?(L.setTexture3D(H,0),Sn=U.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(L.setTexture2DArray(H,0),Sn=U.TEXTURE_2D_ARRAY):(L.setTexture2D(H,0),Sn=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,H.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,H.unpackAlignment);let xt=U.getParameter(U.UNPACK_ROW_LENGTH),En=U.getParameter(U.UNPACK_IMAGE_HEIGHT),Ui=U.getParameter(U.UNPACK_SKIP_PIXELS),Rn=U.getParameter(U.UNPACK_SKIP_ROWS),Qi=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,Ht.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Ht.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Ke),U.pixelStorei(U.UNPACK_SKIP_ROWS,Qe),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Xe);let qt=R.isDataArrayTexture||R.isData3DTexture,qn=H.isDataArrayTexture||H.isData3DTexture;if(R.isDepthTexture){let Fn=Be.get(R),hn=Be.get(H),gn=Be.get(Fn.__renderTarget),Hs=Be.get(hn.__renderTarget);Fe.bindFramebuffer(U.READ_FRAMEBUFFER,gn.__webglFramebuffer),Fe.bindFramebuffer(U.DRAW_FRAMEBUFFER,Hs.__webglFramebuffer);for(let es=0;es<Ue;es++)qt&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Be.get(R).__webglTexture,G,Xe+es),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Be.get(H).__webglTexture,_e,Rt+es)),U.blitFramebuffer(Ke,Qe,Se,De,At,Et,Se,De,U.DEPTH_BUFFER_BIT,U.NEAREST);Fe.bindFramebuffer(U.READ_FRAMEBUFFER,null),Fe.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(G!==0||R.isRenderTargetTexture||Be.has(R)){let Fn=Be.get(R),hn=Be.get(H);Fe.bindFramebuffer(U.READ_FRAMEBUFFER,kh),Fe.bindFramebuffer(U.DRAW_FRAMEBUFFER,Ar);for(let gn=0;gn<Ue;gn++)qt?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Fn.__webglTexture,G,Xe+gn):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Fn.__webglTexture,G),qn?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,hn.__webglTexture,_e,Rt+gn):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,hn.__webglTexture,_e),G!==0?U.blitFramebuffer(Ke,Qe,Se,De,At,Et,Se,De,U.COLOR_BUFFER_BIT,U.NEAREST):qn?U.copyTexSubImage3D(Sn,_e,At,Et,Rt+gn,Ke,Qe,Se,De):U.copyTexSubImage2D(Sn,_e,At,Et,Ke,Qe,Se,De);Fe.bindFramebuffer(U.READ_FRAMEBUFFER,null),Fe.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else qn?R.isDataTexture||R.isData3DTexture?U.texSubImage3D(Sn,_e,At,Et,Rt,Se,De,Ue,Ct,qe,Ht.data):H.isCompressedArrayTexture?U.compressedTexSubImage3D(Sn,_e,At,Et,Rt,Se,De,Ue,Ct,Ht.data):U.texSubImage3D(Sn,_e,At,Et,Rt,Se,De,Ue,Ct,qe,Ht):R.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,_e,At,Et,Se,De,Ct,qe,Ht.data):R.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,_e,At,Et,Ht.width,Ht.height,Ct,Ht.data):U.texSubImage2D(U.TEXTURE_2D,_e,At,Et,Se,De,Ct,qe,Ht);U.pixelStorei(U.UNPACK_ROW_LENGTH,xt),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,En),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Ui),U.pixelStorei(U.UNPACK_SKIP_ROWS,Rn),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Qi),_e===0&&H.generateMipmaps&&U.generateMipmap(Sn),Fe.unbindTexture()},this.copyTextureToTexture3D=function(R,H,Z=null,J=null,G=0){return Xa('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(R,H,Z,J,G)},this.initRenderTarget=function(R){Be.get(R).__webglFramebuffer===void 0&&L.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?L.setTextureCube(R,0):R.isData3DTexture?L.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?L.setTexture2DArray(R,0):L.setTexture2D(R,0),Fe.unbindTexture()},this.resetState=function(){S=0,T=0,C=null,Fe.reset(),Lt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ki}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Tt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Tt._getUnpackColorSpace()}};function pm(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,l=new sn,c=0;for(let h=0;h<i.length;++h){let u=i[h],f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let m in u.attributes){if(!n.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+m+'" attribute exists among all geometries, or in none of them.'),null;r[m]===void 0&&(r[m]=[]),r[m].push(u.attributes[m]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let m in u.morphAttributes){if(!s.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[m]===void 0&&(o[m]=[]),o[m].push(u.morphAttributes[m])}if(e){let m;if(t)m=u.index.count;else if(u.attributes.position!==void 0)m=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,m,h),c+=m}}if(t){let h=0,u=[];for(let f=0;f<i.length;++f){let m=i[f].index;for(let g=0;g<m.count;++g)u.push(m.getX(g)+h);h+=i[f].attributes.position.count}l.setIndex(u)}for(let h in r){let u=dm(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){let m=[];for(let x=0;x<o[h].length;++x)m.push(o[h][x][f]);let g=dm(m);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function dm(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new Wt(o,t,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let f=0,m=h.count;f<m;f++)for(let g=0;g<t;g++){let x=h.getComponent(f,g);a.setComponent(f+u,g,x)}}else o.set(h.array,l);l+=h.count*t}return s!==void 0&&(a.gpuType=s),a}function Tf(i,e){if(e===ef)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===uo||e===Ga){let t=i.getIndex();if(t===null){let o=[],a=i.getAttribute("position");if(a!==void 0){for(let l=0;l<a.count;l++)o.push(l);i.setIndex(o),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===uo)for(let o=1;o<=n;o++)s.push(t.getX(0)),s.push(t.getX(o)),s.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(s.push(t.getX(o)),s.push(t.getX(o+1)),s.push(t.getX(o+2))):(s.push(t.getX(o+2)),s.push(t.getX(o+1)),s.push(t.getX(o)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}var _h=class extends Xi{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Df(t)}),this.register(function(t){return new Nf(t)}),this.register(function(t){return new Gf(t)}),this.register(function(t){return new Wf(t)}),this.register(function(t){return new Xf(t)}),this.register(function(t){return new Ff(t)}),this.register(function(t){return new Of(t)}),this.register(function(t){return new Bf(t)}),this.register(function(t){return new kf(t)}),this.register(function(t){return new Lf(t)}),this.register(function(t){return new zf(t)}),this.register(function(t){return new Uf(t)}),this.register(function(t){return new Vf(t)}),this.register(function(t){return new Hf(t)}),this.register(function(t){return new If(t)}),this.register(function(t){return new qf(t)}),this.register(function(t){return new Yf(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=ps.extractUrlBase(e);o=ps.resolveURL(c,this.path)}else o=ps.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new so(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===ym){try{o[St.KHR_BINARY_GLTF]=new Zf(e)}catch(u){s&&s(u);return}r=JSON.parse(o[St.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new td(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case St.KHR_MATERIALS_UNLIT:o[u]=new Pf;break;case St.KHR_DRACO_MESH_COMPRESSION:o[u]=new Kf(r,this.dracoLoader);break;case St.KHR_TEXTURE_TRANSFORM:o[u]=new Jf;break;case St.KHR_MESH_QUANTIZATION:o[u]=new $f;break;default:f.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function cM(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}var St={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},If=class{constructor(e){this.parser=e,this.name=St.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new He(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],In);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new or(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Ua(h),c.distance=u;break;case"spot":c=new Na(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),_s(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},Pf=class{constructor(){this.name=St.KHR_MATERIALS_UNLIT}getMaterialType(){return An}extendParams(e,t,n){let s=[];e.color=new He(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],In),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,on))}return Promise.all(s)}},Lf=class{constructor(e){this.parser=e,this.name=St.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},Df=class{constructor(e){this.parser=e,this.name=St.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let a=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Pe(a,a)}return Promise.all(r)}},Nf=class{constructor(e){this.parser=e,this.name=St.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},Uf=class{constructor(e){this.parser=e,this.name=St.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},Ff=class{constructor(e){this.parser=e,this.name=St.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new He(0,0,0),t.sheenRoughness=0,t.sheen=1;let o=s.extensions[this.name];if(o.sheenColorFactor!==void 0){let a=o.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],In)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,on)),o.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},Of=class{constructor(e){this.parser=e,this.name=St.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},Bf=class{constructor(e){this.parser=e,this.name=St.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;let a=o.attenuationColor||[1,1,1];return t.attenuationColor=new He().setRGB(a[0],a[1],a[2],In),Promise.all(r)}},kf=class{constructor(e){this.parser=e,this.name=St.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},zf=class{constructor(e){this.parser=e,this.name=St.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));let a=o.specularColorFactor||[1,1,1];return t.specularColor=new He().setRGB(a[0],a[1],a[2],In),o.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,on)),Promise.all(r)}},Hf=class{constructor(e){this.parser=e,this.name=St.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(r)}},Vf=class{constructor(e){this.parser=e,this.name=St.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},Gf=class{constructor(e){this.parser=e,this.name=St.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Wf=class{constructor(e){this.parser=e,this.name=St.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,o.source,l);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},Xf=class{constructor(e){this.parser=e,this.name=St.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,o.source,l);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},qf=class{constructor(e){this.name=St.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=s.byteOffset||0,c=s.byteLength||0,h=s.count,u=s.byteStride,f=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,f,s.mode,s.filter).then(function(m){return m.buffer}):o.ready.then(function(){let m=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(m),h,u,f,s.mode,s.filter),m})})}else return null}},Yf=class{constructor(e){this.name=St.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let c of s.primitives)if(c.mode!==gi.TRIANGLES&&c.mode!==gi.TRIANGLE_STRIP&&c.mode!==gi.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(h=>(l[c]=h,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],f=c[0].count,m=[];for(let g of u){let x=new at,d=new F,p=new di,y=new F(1,1,1),v=new Ns(g.geometry,g.material,f);for(let _=0;_<f;_++)l.TRANSLATION&&d.fromBufferAttribute(l.TRANSLATION,_),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,_),l.SCALE&&y.fromBufferAttribute(l.SCALE,_),v.setMatrixAt(_,x.compose(d,p,y));for(let _ in l)if(_==="_COLOR_0"){let A=l[_];v.instanceColor=new Ds(A.array,A.itemSize,A.normalized)}else _!=="TRANSLATION"&&_!=="ROTATION"&&_!=="SCALE"&&g.geometry.setAttribute(_,l[_]);Zt.prototype.copy.call(v,g),this.parser.assignFinalMaterial(v),m.push(v)}return h.isGroup?(h.clear(),h.add(...m),h):m[0]}))}},ym="glTF",Ya=12,mm={JSON:1313821514,BIN:5130562},Zf=class{constructor(e){this.name=St.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Ya),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==ym)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Ya,r=new DataView(e,Ya),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===mm.JSON){let c=new Uint8Array(e,Ya+o,a);this.content=n.decode(c)}else if(l===mm.BIN){let c=Ya+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Kf=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=St.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let h in o){let u=Qf[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=Qf[h]||h.toLowerCase();if(o[h]!==void 0){let f=n.accessors[e.attributes[h]],m=xo[f.componentType];c[u]=m.name,l[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){s.decodeDracoFile(h,function(m){for(let g in m.attributes){let x=m.attributes[g],d=l[g];d!==void 0&&(x.normalized=d)}u(m)},a,c,In,f)})})}},Jf=class{constructor(){this.name=St.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},$f=class{constructor(){this.name=St.KHR_MESH_QUANTIZATION}},yh=class extends us{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,h=s-t,u=(n-t)/h,f=u*u,m=f*u,g=e*c,x=g-c,d=-2*m+3*f,p=m-f,y=1-d,v=p-f+u;for(let _=0;_!==a;_++){let A=o[x+_+a],S=o[x+_+l]*h,T=o[g+_+a],C=o[g+_]*h;r[_]=y*A+v*S+d*T+p*C}return r}},hM=new di,jf=class extends yh{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return hM.fromArray(r).normalize().toArray(r),r}},gi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},xo={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},gm={9728:Cn,9729:kn,9984:Pc,9985:oo,9986:cr,9987:Pi},xm={33071:Bi,33648:Wr,10497:zi},Ef={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Qf={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Os={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},uM={CUBICSPLINE:void 0,LINEAR:Js,STEP:Ks},Rf={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function fM(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new nr({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Ri})),i.DefaultMaterial}function mr(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function _s(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function dM(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;o.push(f)}if(s){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;a.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;l.push(f)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],f=c[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=f),i.morphTargetsRelative=!0,i})}function pM(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function mM(i){let e,t=i.extensions&&i.extensions[St.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Cf(t.attributes):e=i.indices+":"+Cf(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+Cf(i.targets[n]);return e}function Cf(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function ed(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function gM(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var xM=new at,td=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new cM,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?this.textureLoader=new ir(this.options.manager):this.textureLoader=new Fa(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new so(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return mr(r,a,s),_s(a,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,h]of o.children.entries())r(h,a.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[St.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(ps.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=Ef[s.type],a=xo[s.componentType],l=s.normalized===!0,c=new a(s.count*o);return Promise.resolve(new Wt(c,o,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=Ef[s.type],c=xo[s.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,f=s.byteOffset||0,m=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0,x,d;if(m&&m!==u){let p=Math.floor(f/m),y="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count,v=t.cache.get(y);v||(x=new c(a,p*m,s.count*m/h),v=new Kr(x,m/h),t.cache.add(y,v)),d=new Jr(v,l,f%m/h,g)}else a===null?x=new c(s.count*l):x=new c(a,f,s.count*l),d=new Wt(x,l,g);if(s.sparse!==void 0){let p=Ef.SCALAR,y=xo[s.sparse.indices.componentType],v=s.sparse.indices.byteOffset||0,_=s.sparse.values.byteOffset||0,A=new y(o[1],v,s.sparse.count*p),S=new c(o[2],_,s.sparse.count*l);a!==null&&(d=new Wt(d.array.slice(),d.itemSize,d.normalized)),d.normalized=!1;for(let T=0,C=A.length;T<C;T++){let w=A[T];if(d.setX(w,S[T*l]),l>=2&&d.setY(w,S[T*l+1]),l>=3&&d.setZ(w,S[T*l+2]),l>=4&&d.setW(w,S[T*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}d.normalized=g}return d})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let f=(r.samplers||{})[o.sampler]||{};return h.magFilter=gm[f.magFilter]||kn,h.minFilter=gm[f.minFilter]||Pi,h.wrapS=xm[f.wrapS]||zi,h.wrapT=xm[f.wrapT]||zi,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Cn&&h.minFilter!==kn,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let o=s.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1;if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(u){c=!0;let f=new Blob([u],{type:o.mimeType});return l=a.createObjectURL(f),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(l).then(function(u){return new Promise(function(f,m){let g=f;t.isImageBitmapLoader===!0&&(g=function(x){let d=new _n(x);d.needsUpdate=!0,f(d)}),t.load(ps.resolveURL(u,r.path),g,void 0,m)})}).then(function(u){return c===!0&&a.revokeObjectURL(l),_s(u,o),u.userData.mimeType=o.mimeType||gM(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[St.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[St.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[St.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Qr,zn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new jr,zn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return nr}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},l=r.extensions||{},c=[];if(l[St.KHR_MATERIALS_UNLIT]){let u=s[St.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),c.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new He(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;a.color.setRGB(f[0],f[1],f[2],In),a.opacity=f[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",u.baseColorTexture,on)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=wn);let h=r.alphaMode||Rf.OPAQUE;if(h===Rf.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===Rf.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==An&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Pe(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==An&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==An){let u=r.emissiveFactor;a.emissive=new He().setRGB(u[0],u[1],u[2],In)}return r.emissiveTexture!==void 0&&o!==An&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,on)),Promise.all(c).then(function(){let u=new o(a);return r.name&&(u.name=r.name),_s(u,r),t.associations.set(u,{materials:e}),r.extensions&&mr(s,u,r),u})}createUniqueName(e){let t=Yt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[St.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return _m(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],h=mM(c),u=s[h];if(u)o.push(u.promise);else{let f;c.extensions&&c.extensions[St.KHR_DRACO_MESH_COMPRESSION]?f=r(c):f=_m(new sn,c,t),s[h]={primitive:c,promise:f},o.push(f)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let h=o[l].material===void 0?fM(this.cache):this.getDependency("material",o[l].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let m=0,g=h.length;m<g;m++){let x=h[m],d=o[m],p,y=c[m];if(d.mode===gi.TRIANGLES||d.mode===gi.TRIANGLE_STRIP||d.mode===gi.TRIANGLE_FAN||d.mode===void 0)p=r.isSkinnedMesh===!0?new ha(x,y):new yn(x,y),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),d.mode===gi.TRIANGLE_STRIP?p.geometry=Tf(p.geometry,Ga):d.mode===gi.TRIANGLE_FAN&&(p.geometry=Tf(p.geometry,uo));else if(d.mode===gi.LINES)p=new da(x,y);else if(d.mode===gi.LINE_STRIP)p=new Qs(x,y);else if(d.mode===gi.LINE_LOOP)p=new pa(x,y);else if(d.mode===gi.POINTS)p=new ma(x,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+d.mode);Object.keys(p.geometry.morphAttributes).length>0&&pM(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),_s(p,r),d.extensions&&mr(s,p,d),t.assignFinalMaterial(p),u.push(p)}for(let m=0,g=u.length;m<g;m++)t.associations.set(u[m],{meshes:e,primitives:m});if(u.length===1)return r.extensions&&mr(s,u[0],r),u[0];let f=new xn;r.extensions&&mr(s,f,r),t.associations.set(f,{meshes:e});for(let m=0,g=u.length;m<g;m++)f.add(u[m]);return f})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new dn(Wa.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new rr(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),_s(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],l=[];for(let c=0,h=o.length;c<h;c++){let u=o[c];if(u){a.push(u);let f=new at;r!==null&&f.fromArray(r.array,c*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new fa(a,l)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],l=[],c=[],h=[];for(let u=0,f=s.channels.length;u<f;u++){let m=s.channels[u],g=s.samplers[m.sampler],x=m.target,d=x.node,p=s.parameters!==void 0?s.parameters[g.input]:g.input,y=s.parameters!==void 0?s.parameters[g.output]:g.output;x.node!==void 0&&(o.push(this.getDependency("node",d)),a.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",y)),c.push(g),h.push(x))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let f=u[0],m=u[1],g=u[2],x=u[3],d=u[4],p=[];for(let y=0,v=f.length;y<v;y++){let _=f[y],A=m[y],S=g[y],T=x[y],C=d[y];if(_===void 0)continue;_.updateMatrix&&_.updateMatrix();let w=n._createAnimationTracks(_,A,S,T,C);if(w)for(let M=0;M<w.length;M++)p.push(w[M])}return new Pa(r,void 0,p)})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=s.weights.length;l<c;l++)a.morphTargetInfluences[l]=s.weights[l]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let c=0,h=a.length;c<h;c++)o.push(n.getDependency("node",a[c]));let l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let h=c[0],u=c[1],f=c[2];f!==null&&h.traverse(function(m){m.isSkinnedMesh&&m.bind(f,xM)});for(let m=0,g=u.length;m<g;m++)h.add(u[m]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let h;if(r.isBone===!0?h=new $r:c.length>1?h=new xn:c.length===1?h=c[0]:h=new Zt,h!==c[0])for(let u=0,f=c.length;u<f;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=o),_s(h,r),r.extensions&&mr(n,h,r),r.matrix!==void 0){let u=new at;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);return s.associations.has(h)||s.associations.set(h,{}),s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new xn;n.name&&(r.name=s.createUniqueName(n.name)),_s(r,n),n.extensions&&mr(t,r,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(s.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let h=0,u=l.length;h<u;h++)r.add(l[h]);let c=h=>{let u=new Map;for(let[f,m]of s.associations)(f instanceof zn||f instanceof _n)&&u.set(f,m);return h.traverse(f=>{let m=s.associations.get(f);m!=null&&u.set(f,m)}),u};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,l=[];Os[r.path]===Os.weights?e.traverse(function(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}):l.push(a);let c;switch(Os[r.path]){case Os.weights:c=Vi;break;case Os.rotation:c=Gi;break;case Os.translation:case Os.scale:c=Wi;break;default:n.itemSize===1?c=Vi:c=Wi;break}let h=s.interpolation!==void 0?uM[s.interpolation]:Js,u=this._getArrayFromAccessor(n);for(let f=0,m=l.length;f<m;f++){let g=new c(l[f]+"."+Os[r.path],t.array,u,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),o.push(g)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=ed(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Gi?jf:yh;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function _M(i,e,t){let n=e.attributes,s=new ii;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(s.set(new F(l[0],l[1],l[2]),new F(c[0],c[1],c[2])),a.normalized){let h=ed(xo[a.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new F,l=new F;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],m=f.min,g=f.max;if(m!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(m[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(m[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(m[2]),Math.abs(g[2]))),f.normalized){let x=ed(xo[f.componentType]);l.multiplyScalar(x)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new Nn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function _m(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){i.setAttribute(a,l)})}for(let o in n){let a=Qf[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return Tt.workingColorSpace!==In&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Tt.workingColorSpace}" not supported.`),_s(i,e),_M(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?dM(i,e.targets,t):i})}var{PI:Jt,abs:nd,cos:_o,hypot:ai,max:$n,min:ys,sin:Za,sqrt:vh}=Math,pn=(i,e,t)=>$n(e,ys(t,i)),ut=(i,e,t)=>i+(e-i)*t,Mo=(i,e,t)=>{let n=pn((t-i)/(e-i),0,1);return n*n*(3-2*n)};function Ji(i){let e=[...i].sort((r,o)=>r[0]-o[0]),t=e.length;if(t===1)return()=>e[0][1];let n=[],s=new Array(t);for(let r=0;r<t-1;r++)n.push((e[r+1][1]-e[r][1])/(e[r+1][0]-e[r][0]));s[0]=n[0],s[t-1]=n[t-2];for(let r=1;r<t-1;r++)s[r]=n[r-1]*n[r]<=0?0:2*n[r-1]*n[r]/(n[r-1]+n[r]);return r=>{if(r<=e[0][0])return e[0][1];if(r>=e[t-1][0])return e[t-1][1];let o=0;for(;e[o+1][0]<r;)o++;let a=e[o+1][0]-e[o][0],l=(r-e[o][0])/a,c=l*l,h=c*l;return e[o][1]*(2*h-3*c+1)+s[o]*a*(h-2*c+l)+e[o+1][1]*(3*c-2*h)+s[o+1]*a*(h-c)}}function an(i,e,t){if(i<=-t||e<=-t)return $n(i,e);let n=(i+t)/t,s=(e+t)/t;return t*((n*n*vh($n(n,0))+s*s*vh($n(s,0)))**.4-1)}function id(i,e=0){let t=[],n=i.length;for(let s=0;s<n;s++){let[r,o]=i[(s+n-1)%n],[a,l,c]=i[s],[h,u]=i[(s+1)%n],f=r-a,m=o-l,g=h-a,x=u-l,d=ai(f,m),p=ai(g,x);f/=d,m/=d,g/=p,x/=p;let y=Math.acos(pn(f*g+m*x,-1,1))/2,v=ys((c??e)/Math.tan(y),d*.49,p*.49);if(!(v>1e-4)){t.push([a,l]);continue}let _=$n(2,Math.ceil((Jt-2*y)/.35));for(let A=0;A<=_;A++){let S=A/_,T=1-S;t.push([a+f*v*T*T+g*v*S*S,l+m*v*T*T+x*v*S*S])}}return t}function sd(i){let e=1/0,t=-1/0,n=1/0,s=-1/0;for(let[a,l]of i)e=ys(e,a),t=$n(t,a),n=ys(n,l),s=$n(s,l);let r=new Float64Array(i.flatMap(([a,l])=>[a,l])),o=r.length;return(a,l)=>{let c=$n(e-a,a-t,n-l,l-s);if(c>.12)return c;let h=1/0,u=!1;for(let f=0,m=o-2;f<o;m=f,f+=2){let g=r[m],x=r[m+1],d=r[f],p=r[f+1],y=d-g,v=p-x,_=a-g,A=l-x,S=pn((_*y+A*v)/(y*y+v*v||1),0,1);h=ys(h,(_-y*S)**2+(A-v*S)**2),x>l!=p>l&&a<y*(l-x)/v+g&&(u=!u)}return u?-vh(h):vh(h)}}var xi=(i,e)=>sd(id(i,e));function yo(i,e,t,n,s=[0,0,0]){let o=i(e+.001,t+.001,n+.001),a=i(e-.001,t-.001,n+.001),l=i(e+.001,t-.001,n-.001),c=i(e-.001,t+.001,n-.001),h=o-a+l-c,u=o-a-l+c,f=o+a-l-c,m=ai(h,u,f)||1;return s[0]=h/m,s[1]=u/m,s[2]=f/m,s}var vo=class i{constructor(e){this.f=e,this.P=[],this.T=[],this.R=[],this.N=[]}normal(e){return this.N[e]??=yo(this.f,this.P[e*3],this.P[e*3+1],this.P[e*3+2])}copy(){let e=new i(this.f);return e.P=this.P.slice(),e.T=this.T.slice(),e.R=this.R.slice(),e.N=this.N.slice(),e}hit(e,t,n,s,r,o){let{f:a}=this,l=0,c=4,h=a(e,t,n),u=a(e+s*c,t+r*c,n+o*c);for(let f=0;f<40&&c-l>1e-5;f++){let m=f%3===2?(l+c)/2:l+(c-l)*-h/(u-h);m>l&&m<c||(m=(l+c)/2);let g=a(e+s*m,t+r*m,n+o*m);g<0?(l=m,h=g):(c=m,u=g),nd(g)<1e-6&&(l=c=m)}return[e+s*c,t+r*c,n+o*c]}sheet(e,t,n){let{P:s,T:r,R:o}=this,a=s.length/3;for(let l=0;l<=t;l++)for(let c=0;c<=e;c++){let[h,u,f,m,g,x]=n(c/e,l/t);s.push(...this.hit(h,u,f,m,g,x))}for(let l=0;l<t;l++)for(let c=0;c<e;c++){let h=a+l*(e+1)+c,u=h+1,f=h+e+1,m=f+1,g=(d,p)=>ai(s[d*3]-s[p*3],s[d*3+1]-s[p*3+1],s[d*3+2]-s[p*3+2]),x=g(h,m)<g(u,f)?[h,u,m,h,m,f]:[h,u,f,u,m,f];for(let d=0;d<6;d+=3)g(x[d],x[d+1])<1e-5||g(x[d+1],x[d+2])<1e-5||g(x[d],x[d+2])<1e-5||(r.push(x[d],x[d+1],x[d+2]),o.push(0))}return this}weld(){let e=new Map,t=[],n=[];for(let a=0;a<this.P.length;a+=3){let l=`${Math.round(this.P[a]*5e3)},${Math.round(this.P[a+1]*5e3)},${Math.round(this.P[a+2]*5e3)}`,c=e.get(l);c===void 0&&(e.set(l,c=n.length/3),n.push(this.P[a],this.P[a+1],this.P[a+2])),t.push(c)}let s=[],r=[],o=[0,0,0];for(let a=0;a<this.T.length;a+=3){let l=t[this.T[a]],c=t[this.T[a+1]],h=t[this.T[a+2]];if(l===c||c===h||l===h)continue;let[u,f,m,g,x,d,p,y,v]=[l,c,h].flatMap(T=>[n[T*3],n[T*3+1],n[T*3+2]]),_=(x-f)*(v-m)-(d-m)*(y-f),A=(d-m)*(p-u)-(g-u)*(v-m),S=(g-u)*(y-f)-(x-f)*(p-u);yo(this.f,(u+g+p)/3,(f+x+y)/3,(m+d+v)/3,o),_*o[0]+A*o[1]+S*o[2]>=0?s.push(l,c,h):s.push(l,h,c),r.push(this.R[a/3])}return this.P=n,this.T=s,this.R=r,this.N=[],this}split(e,t,n,s=.5){let r=t<n?t*1e6+n:n*1e6+t,o=e.get(r);if(o===void 0){let{P:a,f:l}=this;t>n&&([t,n]=[n,t],s=1-s);let c=ut(a[t*3],a[n*3],s),h=ut(a[t*3+1],a[n*3+1],s),u=ut(a[t*3+2],a[n*3+2],s);for(let f=0;f<4;f++){let m=pn(l(c,h,u),-.08,.08);if(nd(m)<2e-4)break;let g=yo(l,c,h,u,yM);c>1e-6&&(c-=g[0]*m),h-=g[1]*m,u-=g[2]*m}o=a.length/3,a.push(c,h,u),e.set(r,o)}return o}refine(e,t=4,{bend:n=0,least:s=.01}={}){let r=_o(n),o=new Map;for(let a=0;a<t;a++){let{P:l,T:c,R:h}=this,u=new Map,f=(p,y)=>{let v=p<y?p*1e6+y:y*1e6+p,_=o.get(v);if(_===void 0){let A=ai(l[p*3]-l[y*3],l[p*3+1]-l[y*3+1],l[p*3+2]-l[y*3+2]);if(_=A>e((l[p*3]+l[y*3])/2,(l[p*3+1]+l[y*3+1])/2,(l[p*3+2]+l[y*3+2])/2,A),!_&&n&&A>s){let S=this.normal(p),T=this.normal(y);_=S[0]*T[0]+S[1]*T[1]+S[2]*T[2]<r}o.set(v,_)}return _},m=[],g=[],x=(p,y,v,_)=>{m.push(p,y,v),g.push(_)},d=!1;for(let p=0;p<c.length;p+=3){let y=c[p],v=c[p+1],_=c[p+2],A=h[p/3],S=f(y,v),T=f(v,_),C=f(_,y),w=S+T+C;if(!w){x(y,v,_,A);continue}for(d=!0;!(w===3||w===1&&S||w===2&&!C);)[y,v,_]=[v,_,y],[S,T,C]=[T,C,S];let M=this.split(u,y,v);if(w===1){x(y,M,_,A),x(M,v,_,A);continue}let P=this.split(u,v,_);if(w===2){x(M,v,P,A),x(y,M,P,A),x(y,P,_,A);continue}let B=this.split(u,_,y);x(y,M,B,A),x(M,v,P,A),x(B,P,_,A),x(M,P,B,A)}if(this.T=m,this.R=g,!d)break}return this}cut(e,t,n=null){let{P:s,T:r,R:o}=this,a=new Map,l=[],c=f=>{let m=l[f];return m===void 0&&(m=e(s[f*3],s[f*3+1],s[f*3+2]),l[f]=m=nd(m)<2e-4?0:m),m},h=(f,m)=>this.split(a,f,m,c(f)/(c(f)-c(m))),u=r.length;for(let f=0;f<u;f+=3){let m=o[f/3];if(m===null||n&&!n.includes(m))continue;let g=r[f],x=r[f+1],d=r[f+2],p=!0,y=c(g),v=c(x),_=c(d);if(y>=0&&v>=0&&_>=0)continue;if(y<=0&&v<=0&&_<=0){o[f/3]=t??m;continue}let A=(T,C,w,M)=>{p?(r[f]=T,r[f+1]=C,r[f+2]=w,o[f/3]=M?t??m:m,p=!1):(r.push(T,C,w),o.push(M?t??m:m))},S=T=>Math.sign(c(T));for(;!(S(g)===0&&S(x)*S(d)<0||S(g)!==0&&S(x)!==S(g)&&S(d)!==S(g));)[g,x,d]=[x,d,g];if(S(g)===0){let T=h(x,d);A(g,x,T,S(x)<0),A(g,T,d,S(d)<0)}else{let T=S(x)===0?x:h(g,x),C=S(d)===0?d:h(g,d);A(g,T,C,S(g)<0),T!==x&&A(T,x,C,S(g)>0),C!==d&&A(x,d,C,S(g)>0)}}return this}},yM=[0,0,0],vM=i=>i<=.04045?i/12.92:((i+.055)/1.055)**2.4;function lt(i,e,{metal:t=0,paint:n=0,glow:s=0,power:r=1}={}){return{tint:[...[i>>16&255,i>>8&255,i&255].map(a=>vM(a/255)),n],finish:[e,t,s/15,r]}}var rn={HEAD:1,RUN:2,TURN:3,TAIL:4,BRAKE:5,REVERSE:6,SIGN:7,RED:8,BLUE:9,DASH:10,WHITE:11,LIT:12,SEAM:13},Ki=class{constructor(){this.position=[],this.normal=[],this.tint=[],this.finish=[],this.uv=[],this.index=[]}get triangles(){return this.index.length/3}vertex(e,t,n,s,r,o,a,l=0,c=0){this.position.push(e,t,n),this.normal.push(s,r,o);let{tint:h,finish:u}=a;return this.tint.push(h[0],h[1],h[2],h[3]),this.finish.push(u[0],u[1],u[2],u[3]),this.uv.push(l,c),this.position.length/3-1}mirror([e,t]){let n=this.position.length/3,s=this.index.length;for(let r=e;r<n;r++){this.position.push(-this.position[r*3],this.position[r*3+1],this.position[r*3+2]),this.normal.push(-this.normal[r*3],this.normal[r*3+1],this.normal[r*3+2]);for(let o=0;o<4;o++)this.tint.push(this.tint[r*4+o]),this.finish.push(this.finish[r*4+o]);this.uv.push(this.uv[r*2],this.uv[r*2+1])}for(let r=t;r<s;r+=3){let[o,a,l]=[this.index[r],this.index[r+1],this.index[r+2]].map(c=>c>=e?c-e+n:c);this.index.push(o,l,a)}}turnOver([e,t]){for(let n=e;n<this.position.length/3;n++)this.position[n*3]*=-1,this.normal[n*3]*=-1;for(let n=t;n<this.index.length;n+=3)[this.index[n],this.index[n+1]]=[this.index[n+1],this.index[n]]}mark(){return[this.position.length/3,this.index.length]}move([e],t){let n=[0,0,0],s=[0,0,0];for(let r=e;r<this.position.length/3;r++){for(let c=0;c<3;c++)n[c]=this.position[r*3+c],s[c]=this.normal[r*3+c];let[o,a]=t(n,s),l=ai(...a)||1;for(let c=0;c<3;c++)this.position[r*3+c]=o[c],this.normal[r*3+c]=a[c]/l}}surface(e,t,{inside:n=!1}={}){let{P:s,T:r,R:o}=e,a=this.mark(),l=n?-1:1,c=d=>e.normal(d),h=new Map,u=(d,p,y)=>{let v=h.get(p);v||h.set(p,v=new Map);let _=v.get(d);if(_===void 0){let A=c(d),S=y.sink?typeof y.sink=="function"?y.sink(s[d*3],s[d*3+1],s[d*3+2]):y.sink:0,T=s[d*3],C=s[d*3+1],w=s[d*3+2],M=typeof y.m=="function"?y.m(T,C,w,A):y.m;v.set(d,_=this.vertex(T-A[0]*S,C-A[1]*S,w-A[2]*S,A[0]*l,A[1]*l,A[2]*l,M))}return _},f=(d,p)=>{let y=t[d];return y?y.open||!y.sink?y.open||0:typeof y.sink=="function"?y.sink(s[p*3],s[p*3+1],s[p*3+2]):y.sink:0},m=[],g=[];for(let d=0;d<r.length;d++){let p=r[d],y=o[d/3|0];m[p]===void 0?m[p]=y:m[p]!==y&&(g[p]=!0)}let x=new Map;for(let d=0;d<r.length;d+=3){let p=o[d/3],y=t[p];y&&!y.open&&this.index.push(u(r[d],p,y),u(r[d+1],p,y),u(r[d+2],p,y));for(let v=0;v<3;v++){let _=r[d+v],A=r[d+(v+1)%3];if(!g[_]||!g[A])continue;let S=_<A?_*1e6+A:A*1e6+_,T=x.get(S);T===void 0?x.set(S,[p,_,A]):T[0]!==p&&this.wall(e,t,T,[p,_,A],c,f)}}if(n)for(let d=a[1];d<this.index.length;d+=3)[this.index[d],this.index[d+1]]=[this.index[d+1],this.index[d]]}wall({P:e},t,n,s,r,o){let a=o(n[0],n[1])<=o(s[0],n[1])?n:s,l=a===n?s:n,[c,h,u]=a,f=t[l[0]];if(!f||!f.sink&&!f.open||f.noWall)return;let m=f.wall??f.m,g=P=>[e[P*3],e[P*3+1],e[P*3+2]],x=g(h),d=g(u),p=r(h),y=r(u),v=[d[0]-x[0],d[1]-x[1],d[2]-x[2]],_=[v[1]*p[2]-v[2]*p[1],v[2]*p[0]-v[0]*p[2],v[0]*p[1]-v[1]*p[0]],A=ai(..._)||1;for(let P=0;P<3;P++)_[P]/=A;let S=(P,B,V)=>this.vertex(P[0]-B[0]*V,P[1]-B[1]*V,P[2]-B[2]*V,..._,typeof m=="function"?m(P[0],P[1],P[2],B):m),T=S(x,p,o(c,h)),C=S(d,y,o(c,u)),w=S(d,y,o(l[0],u)),M=S(x,p,o(l[0],h));this.index.push(C,T,M,C,M,w)}grid(e,t,{closeU:n=!1,closeV:s=!1,flip:r=!1,flat:o=!1,uv:a=null}={}){let l=e.length,c=e[0].length;if(o){for(let u=0;u<l-(s?0:1);u++)for(let f=0;f<c-(n?0:1);f++){let m=e[u][f],g=e[u][(f+1)%c],x=e[(u+1)%l][(f+1)%c],d=e[(u+1)%l][f];this.quad(r?[d,x,g,m]:[m,g,x,d],t)}return this}let h=[];for(let u=0;u<l;u++){let f=[];for(let m=0;m<c;m++){let[g,x]=n?[e[u][(m+c-1)%c],e[u][(m+1)%c]]:[e[u][$n(m-1,0)],e[u][ys(m+1,c-1)]],[d,p]=s?[e[(u+l-1)%l][m],e[(u+1)%l][m]]:[e[$n(u-1,0)][m],e[ys(u+1,l-1)][m]],y=x[0]-g[0],v=x[1]-g[1],_=x[2]-g[2],A=p[0]-d[0],S=p[1]-d[1],T=p[2]-d[2];if(ai(y,v,_)<1e-7){let K=e[u===0?1:l-2],se=c>>1,q=K[(m+(c>>2))%c],pe=K[(m+se+(c>>2))%c];y=q[0]-pe[0],v=q[1]-pe[1],_=q[2]-pe[2]}let C=v*T-_*S,w=_*A-y*T,M=y*S-v*A,P=(ai(C,w,M)||1)*(r?-1:1);C/=P,w/=P,M/=P;let B=e[u][m],V=a?a(m/(c-1),u/(l-1)):[0,0];f.push(this.vertex(B[0],B[1],B[2],C,w,M,typeof t=="function"?t(B,u,m):t,V[0],V[1]))}h.push(f)}for(let u=0;u<l-(s?0:1);u++)for(let f=0;f<c-(n?0:1);f++){let m=h[u][f],g=h[u][(f+1)%c],x=h[(u+1)%l][(f+1)%c],d=h[(u+1)%l][f];r?this.index.push(m,x,g,m,d,x):this.index.push(m,g,x,m,x,d)}return this}quad([e,t,n,s],r,o=null){let a=(t[1]-e[1])*(s[2]-e[2])-(t[2]-e[2])*(s[1]-e[1]),l=(t[2]-e[2])*(s[0]-e[0])-(t[0]-e[0])*(s[2]-e[2]),c=(t[0]-e[0])*(s[1]-e[1])-(t[1]-e[1])*(s[0]-e[0]),h=ai(a,l,c);if(h<1e-12)return this;a/=h,l/=h,c/=h;let[u,f,m,g]=[e,t,n,s].map((x,d)=>this.vertex(x[0],x[1],x[2],a,l,c,r,o?o[d][0]:0,o?o[d][1]:0));return this.index.push(u,f,m,u,m,g),this}box([e,t,n],[s,r,o],a,l=0,c=1){if(l<=0){let g=(x,d,p)=>[e+x*s,t+d*r,n+p*o];return this.quad([g(-1,-1,1),g(1,-1,1),g(1,1,1),g(-1,1,1)],a),this.quad([g(1,-1,-1),g(-1,-1,-1),g(-1,1,-1),g(1,1,-1)],a),this.quad([g(1,-1,1),g(1,-1,-1),g(1,1,-1),g(1,1,1)],a),this.quad([g(-1,-1,-1),g(-1,-1,1),g(-1,1,1),g(-1,1,-1)],a),this.quad([g(-1,1,1),g(1,1,1),g(1,1,-1),g(-1,1,-1)],a),this.quad([g(-1,-1,-1),g(1,-1,-1),g(1,-1,1),g(-1,-1,1)],a),this}l=ys(l,s,r,o);let h=c+1,u=[],f=(g,x)=>{let d=[],p=$n(l-g,1e-5);for(let[y,v,_]of[[1,1,0],[-1,1,Jt/2],[-1,-1,Jt],[1,-1,Jt*1.5]])for(let A=0;A<=h;A++){let S=_+A/h*(Jt/2);d.push([e+y*(s-l)+_o(S)*p,t+v*(r-l)+Za(S)*p,n+x])}return d};u.push(f(l,-o));for(let g=0;g<=c;g++){let x=g/$n(c,1)*(Jt/2);u.push(f(l*(1-Za(x)),-o+l*(1-_o(x))))}for(let g=c;g>=0;g--){let x=g/$n(c,1)*(Jt/2);u.push(f(l*(1-Za(x)),o-l*(1-_o(x))))}u.push(f(l,o));let m=this.mark();this.grid(u.slice(1,-1),a,{closeU:!0});for(let[g,x]of[[u[1],-1],[u[u.length-2],1]]){let d=this.vertex(e,t,n+x*o,0,0,x,a),p=g.map(y=>this.vertex(y[0],y[1],y[2],0,0,x,a));for(let y=0;y<p.length;y++){let v=p[y],_=p[(y+1)%p.length];this.index.push(d,...x>0?[v,_]:[_,v])}}return m&&this}lathe(e,t,n,{at:s=[0,0,0],axis:r="x",flip:o=!1,from:a=0,arc:l=Jt*2}={}){let c=l>Jt*2-1e-6,h=e.map(([u,f])=>Array.from({length:c?t:t+1},(m,g)=>{let x=a+g/t*l,d=_o(x)*u,p=Za(x)*u,y=r==="x"?[f,p,d]:r==="y"?[d,f,p]:[p,d,f];return[y[0]+s[0],y[1]+s[1],y[2]+s[2]]}));return this.grid(h,n,{closeU:c,flip:o})}tube(e,t,n,s,{up:r=[0,1,0],caps:o=!0,close:a=!1}={}){let l=e.length,c=e.map((h,u)=>{let f=e[a?(u+l-1)%l:$n(u-1,0)],m=e[a?(u+1)%l:ys(u+1,l-1)],g=[m[0]-f[0],m[1]-f[1],m[2]-f[2]],x=ai(...g)||1;g=g.map(S=>S/x);let d=[g[1]*r[2]-g[2]*r[1],g[2]*r[0]-g[0]*r[2],g[0]*r[1]-g[1]*r[0]],p=ai(...d);d=p<1e-5?[1,0,0]:d.map(S=>S/p);let y=[d[1]*g[2]-d[2]*g[1],d[2]*g[0]-d[0]*g[2],d[0]*g[1]-d[1]*g[0]],v=typeof t=="function"?t(u/(l-1)):t,[_,A]=Array.isArray(v)?v:[v,v];return Array.from({length:n},(S,T)=>{let C=T/n*Jt*2+(n===4?Jt/4:0),w=n===4?Math.SQRT2:1;return[0,1,2].map(M=>h[M]+d[M]*_o(C)*_*w+y[M]*Za(C)*A*w)})});if(this.grid(c,s,{closeU:!0,closeV:a,flat:n===4,flip:!0}),o&&!a)for(let h of[0,l-1]){let u=e[h],f=e[h?l-2:1],m=[u[0]-f[0],u[1]-f[1],u[2]-f[2]],g=ai(...m)||1,x=m.map(y=>y/g),d=this.vertex(...u,...x,s),p=c[h].map(y=>this.vertex(...y,...x,s));for(let y=0;y<n;y++)this.index.push(d,...h?[p[(y+1)%n],p[y]]:[p[y],p[(y+1)%n]])}return this}};var _i={sedan:{name:"sedan",wheel:{rim:.225,width:.215,spokes:5,twin:!0,wide:.03},zFront:2.36,zRear:-2.46,wheelRadius:.35,wheelZ:1.4,wheelX:.8,archGap:.036,archFlare:.022,tuck:.07,halfWidth:[[2.36,.9],[1.4,.918],[0,.926],[-1.4,.922],[-2.46,.908]],sill:[[2.36,.265],[1.2,.245],[-1.2,.245],[-2.46,.285]],shoulder:[[2.36,.68],[1.81,.76],[1.4,.772],[0,.782],[-1.4,.795],[-2.46,.77]],edge:[[2.2,.81],[1.58,.865],[.82,.948],[.3,.97],[-.4,.985],[-1.2,1],[-1.62,.995],[-1.98,.968],[-2.27,.94]],crown:[[2.22,.04],[.95,.035],[.68,.004],[-1.71,.004],[-2.03,.018],[-2.46,.014]],tumble:[[2.36,.12],[.9,.1],[-1.64,.1],[-2.46,.115]],nose:{halfWidth:[.32,.68,2.8],edge:[.14,.74,2.6],crown:[.14,.012,2],sill:[.16,.31,2],shoulder:[.22,.62,2.6]},tail:{halfWidth:[.3,.72,2.8],edge:[.1,.91,3],crown:[.1,.008,2],sill:[.16,.36,2],shoulder:[.22,.7,2.6]},noseRake:{length:.55,y:[[.25,.045],[.36,0],[.54,0],[.68,.03],[.78,.1],[.86,.14]],plan:.085},tailRake:{length:.42,y:[[.27,.075],[.42,0],[.62,0],[.7,.012],[.9,0],[.95,.012]],plan:.065},cabin:{cowl:.82,roofFront:.04,roofRear:-1.16,deck:-1.96,roofY:[[.04,1.415],[-.55,1.45],[-1.16,1.41]],rail:[.62,.595],inset:.03,bulge:.014,roofEdge:.05,roofCrown:.035,pillars:[-.36],glassEnd:-1.56},doors:[.79,-.36,-.98],handles:[-.2,-.86],front:{lamp:{inner:[.42,.64,.755],outer:[.98,.66,.765],round:.03,drl:"none",projectors:[.28]},hood:.792,grille:{outline:[[0,.6],[.4,.6],[.41,.74],[0,.74]],round:.03,mesh:"bars",frame:.018},intake:{outline:[[0,.36],[.42,.36],[.46,.5],[0,.5]],round:.04},fogs:[.7,.42,.045,.03]},rear:{lamp:{inner:[.44,.8,.9],outer:[1.06,.752,.892],points:[[.44,.808],[.53,.774],[1.06,.752],[1.06,.892],[.44,.902]],round:.018},shelf:[.648,.045],lid:[.62,.676],strip:[.27,.876],emblem:.918,badge:[.5,.735],valance:[[0,.24],[.72,.24],[.62,.45],[0,.45]],crease:.525,reflector:[.76,.5,.055,.011],tips:[.46,.375]},plates:[.46,.775],chrome:!0,cladding:0,sign:!1,rails:!1,rearWiper:!1,interior:{seats:[-.46,-1.1]}},suv:{name:"suv",liftgate:!0,wheel:{rim:.24,width:.235,spokes:5,wide:.062,dish:.035},zFront:2.32,zRear:-2.35,wheelRadius:.38,wheelZ:1.45,wheelX:.845,archGap:.05,archFlare:.032,tuck:.065,halfWidth:[[2.32,.935],[1.45,.964],[0,.97],[-1.45,.966],[-2.35,.945]],sill:[[2.32,.38],[1.2,.335],[-1.2,.335],[-2.35,.415]],shoulder:[[2.32,.81],[1.75,.885],[1.45,.9],[0,.925],[-1.45,.955],[-2.35,.94]],edge:[[2.16,.985],[1.65,1.085],[1.1,1.12],[.82,1.125],[0,1.135],[-.95,1.15],[-1.55,1.185],[-1.9,1.2],[-2.2,1.195],[-2.35,1.17]],crown:[[2.16,.048],[.95,.042],[.68,.004],[-2.35,.004]],tumble:[[2.32,.125],[.9,.105],[-1.6,.11],[-2.35,.125]],nose:{halfWidth:[.34,.72,2.8],edge:[.14,.91,2.6],crown:[.14,.015,2],sill:[.16,.43,2],shoulder:[.22,.7,2.6]},tail:{halfWidth:[.28,.76,2.8],edge:[.06,1.15,3],crown:[.06,.004,2],sill:[.16,.46,2],shoulder:[.2,.86,2.6]},noseRake:{length:.62,y:[[.35,.085],[.5,0],[.76,.012],[.92,.075],[1.04,.145]],plan:.075},tailRake:{length:.42,y:[[.38,.085],[.52,0],[.7,0],[.8,.012],[1.06,0],[1.19,.02]],plan:.045},cabin:{cowl:.98,roofFront:.2,roofRear:-1.85,deck:-2.24,roofY:[[.2,1.73],[-.5,1.765],[-1.8,1.71]],rail:[.7,.67],inset:.035,bulge:.014,roofEdge:.055,roofCrown:.032,pillars:[-.38,-1.2],glassEnd:-1.96},doors:[.86,-.38,-1.04],handles:[-.2,-.92],front:{lamp:{inner:[.44,.83,.925],outer:[1.06,.815,.965],round:.016,drl:"l",projectors:[.36,.56]},hood:.968,grille:{outline:[[0,.625],[.5,.625],[.575,.705],[.41,.905],[0,.905]],round:.03,mesh:"bars",frame:.022},intake:{outline:[[0,.47],[.5,.47],[.53,.585],[0,.585]],round:.025},fogs:[.74,.545,.075,.045],skid:[[0,.37],[.36,.37],[.42,.455],[0,.455]]},rear:{lamp:{inner:[.5,.97,1.07],outer:[1.12,.875,1.092],points:[[.5,1],[.68,.945],[.74,.875],[1.12,.88],[1.12,1.095],[.5,1.07]],round:.016},shelf:[.735,.05],lid:[.6,.77],strip:[.27,.996],emblem:1.055,badge:[.44,.8],valance:[[0,.3],[.9,.3],[.78,.6],[0,.6]],tips:[.55,.5],spoiler:.6,reflector:[.84,.65,.05,.012],skid:[[0,.38],[.36,.38],[.4,.5],[0,.5]]},plates:[.528,.892],chrome:!1,cladding:.5,sign:!1,rails:!0,rearWiper:!0,interior:{seats:[-.42,-1.3]},privacyGlass:!0}};_i.taxi=Object.assign({},_i.sedan,{name:"taxi",moulding:.56,wheel:{rim:.212,width:.225,cap:!0},zFront:2.65,zRear:-2.91,wheelZ:1.533,wheelX:.86,halfWidth:[[2.65,.973],[1.533,.989],[0,.995],[-1.533,.993],[-2.91,.987]],sill:[[2.65,.275],[1.31,.25],[-1.31,.25],[-2.91,.3]],shoulder:[[2.65,.66],[2.01,.74],[1.533,.755],[0,.77],[-1.533,.78],[-2.91,.74]],edge:[[2.46,.835],[1.74,.885],[.9,.945],[.33,.968],[-.44,.982],[-1.31,.998],[-1.85,1],[-2.28,.99],[-2.66,.975]],crown:[[2.49,.03],[1.04,.028],[.79,.004],[-1.63,.004],[-1.85,.012],[-2.91,.01]],tumble:[[2.65,.12],[.99,.1],[-1.85,.1],[-2.91,.115]],nose:{halfWidth:[.32,.74,2.8],edge:[.13,.79,2.6],crown:[.13,.012,2],sill:[.16,.32,2],shoulder:[.22,.6,2.6]},tail:{halfWidth:[.3,.775,2.8],edge:[.1,.93,3],crown:[.1,.008,2],sill:[.16,.36,2],shoulder:[.22,.64,2.6]},noseRake:{length:.55,y:[[.25,.05],[.36,0],[.55,0],[.65,.018],[.75,.05],[.83,.1]],plan:.085},tailRake:{length:.42,y:[[.3,.075],[.44,0],[.58,0],[.66,.02],[.74,.032],[.9,.045],[.96,.075]],plan:.065},cabin:{cowl:.92,roofFront:.12,roofRear:-1.28,deck:-1.98,roofY:[[.12,1.44],[-.6,1.475],[-1.28,1.435]],rail:[.69,.665],inset:.03,bulge:.014,roofEdge:.05,roofCrown:.035,pillars:[-.38],glassEnd:-1.46},doors:[.88,-.38,-1.13],handles:[-.22,-.98],front:{lamp:{inner:[.473,.668,.772],outer:[1.064,.668,.772],round:.016,drl:"none",projectors:[.4,.7],bowls:!0,turn:"inner"},hood:.786,grille:{outline:[[0,.6],[.398,.6],[.435,.635],[.435,.758],[.398,.782],[0,.782]],round:.03,frame:.016,blackFrame:!0},intake:{outline:[[0,.35],[.645,.35],[.677,.42],[0,.42]],round:.025},crease:.57},rear:{lamp:{inner:[.602,.694,.905],outer:[1.075,.694,.915],slant:.17,round:.012,turn:"amber"},lid:[.785,.694],applique:[[0,.697],[.592,.697],[.727,.85],[0,.85]],reverse:[[.185,.706],[.271,.706],[.333,.842],[.185,.842]],crease:[.6,.44],exhaust:[.71,.39,.034,.02]},plates:[.485,.772],sign:!0,interior:{seats:[-.5,-1.24]}});_i.pickup={name:"pickup",seatY:.98,wheel:{rim:.245,width:.27,spokes:6,wide:.06,dish:.02},zFront:2.74,zRear:-2.94,wheelRadius:.435,wheelZ:1.92,wheelX:.91,archGap:.058,archPower:3.2,archFlare:.042,tuck:.065,halfWidth:[[2.74,.99],[1.92,1.02],[0,1.025],[-1.92,1.02],[-2.94,1]],sill:[[2.74,.51],[1.4,.48],[-1.4,.48],[-2.94,.52]],shoulder:[[2.74,1.12],[2.15,1.18],[1.92,1.19],[0,1.195],[-1.92,1.195],[-2.94,1.18]],edge:[[2.62,1.25],[2.15,1.29],[1.4,1.305],[1.14,1.31],[.1,1.31],[-.96,1.315],[-1.92,1.315],[-2.82,1.305]],crown:[[2.62,.042],[1.35,.038],[1.02,.005],[-2.94,.004]],tumble:[[2.74,.1],[1.14,.085],[-.96,.085],[-2.94,.09]],nose:{halfWidth:[.28,.82,3.2],edge:[.12,1.22,3.2],crown:[.12,.015,2],sill:[.18,.55,2.2],shoulder:[.18,1.04,2.8]},tail:{halfWidth:[.22,.86,3.2],edge:[.06,1.28,3],crown:[.06,.004,2],sill:[.18,.56,2.2],shoulder:[.16,1.1,2.8]},noseRake:{length:.34,y:[[.5,.045],[.62,0],[1.18,0],[1.26,.018],[1.34,.045]],plan:.038},tailRake:{length:.3,y:[[.52,.055],[.64,0],[.8,0],[.9,.018],[1.3,.022]],plan:.03},cabin:{cowl:1.2,roofFront:.52,roofRear:-.98,deck:-1.1,roofY:[[.52,1.95],[-.16,1.985],[-.98,1.96]],rail:[.79,.78],inset:.035,bulge:.012,roofEdge:.055,roofCrown:.028,pillars:[.1],glassEnd:-.98},doors:[1.1,.08,-.93],handles:[.24,-.72],front:{lamp:{inner:[.585,.995,1.19],outer:[1.02,1.01,1.18],round:.02,drl:"clamp",projectors:[.42,.62]},hood:1.215,grille:{outline:[[0,.81],[.56,.81],[.57,1.2],[0,1.2]],round:.03,mesh:"honeycomb",frame:.03,bars:[.94,1.07]},bumper:[.55,.795],fogs:[.76,.665,.04,.032],lip:.56},rear:{lamp:{inner:[.77,.86,1.23],outer:[.965,.86,1.23],round:.014},shelf:[.79,.07],lid:[.75,.822],brakeLight:1.905,press:[[0,.91],[.55,.91],[.55,1.12],[0,1.12]],handle:[0,1.175,.075],badge:[.42,.875],lettering:[1.04,.42,.045],bumper:[.5,.802]},plates:[.672,.64],mirrorScale:[1.28,1.32,1.12],chrome:!0,cladding:.55,sign:!1,rails:!1,rearWiper:!1,bed:[.8,-1.16,-2.79,.5],interior:{seats:[0,-.72]}};_i.van={name:"van",seatY:1,glassTop:2,backRound:.08,backBow:.016,hoodRound:.05,deckRound:.015,spine:1.15,glassTopRear:.56,backGlassLow:1.4,backPane:[.13,.68,1.4,2],backGlassTop:.62,backGlassWide:[.7,.68],mirrorBack:.6,mirrorDark:!0,liftgate:!0,wheel:{rim:.21,width:.225,steel:!0},zFront:2.8,zRear:-3.15,wheelRadius:.38,wheelZ:1.8,wheelX:.86,archGap:.05,archFlare:.012,tuck:.05,halfWidth:[[2.8,.95],[1.8,.99],[.8,1],[-3.08,1]],sill:[[2.8,.36],[2.1,.42],[1.2,.45],[-3.08,.48]],shoulder:[[2.8,.66],[2.2,.82],[1.6,.9],[-3.08,.92]],edge:[[2.64,.97],[2.2,1.08],[1.75,1.18],[1,1.21],[.4,1.22],[-3.08,1.22]],crown:[[2.64,.03],[1.9,.025],[1.6,.004],[-3.08,0]],tumble:[[2.8,.1],[2,.06],[1.3,.015],[-3.08,.015]],nose:{halfWidth:[.38,.74,2.6],edge:[.16,.95,2.4],crown:[.16,.01,2],sill:[.18,.4,2],shoulder:[.24,.62,2.4]},tail:{halfWidth:[.09,.93,3.2],edge:[.03,1.2,3],crown:[.03,0,2],sill:[.08,.5,2],shoulder:[.08,.9,3]},noseRake:{length:.55,y:[[.32,.06],[.45,0],[.7,0],[.85,.05],[1,.12]],plan:.09},tailRake:{length:.3,y:[[.42,.03],[.55,0],[1.16,0],[1.18,.02],[2.6,.03]],plan:.015},cabin:{cowl:1.86,roofFront:1.12,roofRear:-3.02,deck:-3.079,roofY:[[1.12,2.24],[.75,2.4],[.2,2.5],[-1,2.54],[-3.02,2.52]],rail:[.92,.94],inset:0,bulge:.006,roofEdge:.06,roofCrown:.03,pillars:[],glassEnd:.44},doors:[1.32,.42,.33,-.97],handles:[.55,.22],front:{lamp:{inner:[.48,.79,.9],outer:[1.1,.81,.92],round:.04,drl:"under",projectors:[.3]},hood:.93,grille:{outline:[[0,.555],[.4,.555],[.435,.85],[0,.85]],round:.04,mesh:"honeycomb",frame:.022,bars:[.635,.712,.789]},fogs:[.72,.47,.06,.035]},rear:{lamp:{inner:[.835,.64,1.18],outer:[1.02,.64,1.18],round:.01,turn:"amber"},shelf:[.6,.07],bumper:[.3,.612],lid:[.8,.625],press:[[.07,.95],[.68,.95],[.68,1.12],[.07,1.12]],handle:[.075,1.03,.014,.06],brakeLight:2.36,hinges:[.8,[1.3,2.05]]},plates:[.47,.78],chrome:!1,cladding:.56,mirrorScale:[1.3,2.6,1.1],sign:!1,rails:!1,rearWiper:!1,barnDoors:!0,interior:{seats:[.62]}};_i.minivan={name:"minivan",liftgate:!0,wheel:{rim:.225,width:.225,spokes:7,wide:.04},zFront:2.5,zRear:-2.67,wheelRadius:.37,wheelZ:1.515,wheelX:.845,archGap:.045,archFlare:.02,tuck:.06,halfWidth:[[2.5,.93],[1.515,.975],[0,.985],[-1.515,.98],[-2.67,.955]],sill:[[2.5,.33],[1.2,.31],[-1.2,.31],[-2.67,.38]],shoulder:[[2.5,.72],[1.5,.8],[0,.82],[-1.5,.84],[-2.67,.84]],edge:[[2.36,.88],[1.9,.95],[1.55,1],[.8,1.04],[-.5,1.07],[-1.6,1.11],[-2.3,1.13],[-2.6,1.11]],crown:[[2.36,.035],[1.6,.03],[1.4,.004],[-2.67,.004]],tumble:[[2.5,.12],[1.5,.1],[-1.5,.1],[-2.67,.12]],nose:{halfWidth:[.36,.7,2.7],edge:[.16,.86,2.5],crown:[.16,.012,2],sill:[.18,.36,2],shoulder:[.24,.62,2.5]},tail:{halfWidth:[.26,.8,2.8],edge:[.07,1.06,3],crown:[.07,.004,2],sill:[.16,.44,2],shoulder:[.2,.84,2.6]},noseRake:{length:.6,y:[[.3,.08],[.45,0],[.62,0],[.75,.04],[.9,.11]],plan:.08},tailRake:{length:.42,y:[[.38,.08],[.5,0],[.7,0],[.8,.012],[1.08,.004],[1.18,.03]],plan:.05},cabin:{cowl:1.55,roofFront:.42,roofRear:-2.2,deck:-2.55,roofY:[[.42,1.72],[-.6,1.765],[-1.6,1.755],[-2.2,1.715]],rail:[.76,.72],inset:.03,bulge:.012,roofEdge:.06,roofCrown:.03,pillars:[.28,-.98],glassEnd:-1.98},doors:[1.05,.28,-.98],handles:[.42,.15],front:{lamp:{inner:[.42,.75,.83],outer:[1.08,.765,.832],round:.035,drl:"under",projectors:[.36]},hood:.84,grille:{outline:[[0,.4],[.4,.4],[.47,.62],[0,.62]],round:.07,mesh:"bars",frame:.014},fogs:[.7,.47,.05,.035],lip:.345},rear:{lamp:{inner:[.42,.97,1.05],outer:[1.15,.9,1.08],points:[[.42,.995],[.62,.955],[.74,.895],[1.15,.905],[1.15,1.08],[.42,1.055]],round:.016},shelf:[.72,.05],lid:[.64,.755],strip:[.27,1],emblem:1.055,badge:[.5,.79],valance:[[0,.28],[.8,.28],[.7,.54],[0,.54]],tips:[.5,.45],spoiler:.62,reflector:[.8,.6,.055,.012],crease:.6},plates:[.49,.89],chrome:!1,cladding:0,sign:!1,rails:!1,rearWiper:!0,interior:{seats:[.14,-.86,-1.86]},privacyGlass:!0};_i.police={..._i.suv,name:"police",wheel:{rim:.235,width:.245,steel:!0,dark:!0},rails:!1,police:!0,person:"officer"};for(let i of Object.values(_i))i.skin=i.police?"suv":i.name;var Mh=[512,1024],$i=(i,e,t,n)=>[i/Mh[0],1-(e+n)/Mh[1],(i+t)/Mh[0],1-e/Mh[1]],Vn={ad:$i(8,256,504,64),route:$i(8,512,504,64),number:$i(256,66,128,48),taxi:$i(0,66,256,108),nypd:$i(0,176,256,78),courtesy:$i(256,176,256,78),plateTaxi:$i(0,0,127,64),plate0:$i(128,0,128,64),plate1:$i(256,0,128,64),plate2:$i(384,0,128,64)};var ud={};ig(ud,{AMBER:()=>bo,BOWL:()=>$a,BRAKE:()=>yr,CHROME:()=>Wn,DARK_GLASS:()=>ld,DETAIL:()=>hd,FAR_HEAD:()=>xr,GAP:()=>Ah,GLOSS:()=>$t,HEAD:()=>ja,LENS:()=>bM,PAINT:()=>Tn,PLASTIC:()=>ln,REVERSE:()=>cd,RUBBER:()=>So,RUN:()=>_r,SATIN:()=>li,SEAM:()=>Ka,STEEL:()=>Ja,TAIL:()=>SM,TAIL_BAR:()=>wh,UNDER:()=>ji,bodyShape:()=>Qa,cutSkin:()=>Rh,cutter:()=>Eh,lamp:()=>mn,lampOutline:()=>ad,mirrored:()=>bh,onEnd:()=>el,sideGlass:()=>Th});var{abs:gr,cos:vm,exp:MM,hypot:Sh,max:Gn,min:yi,sin:Mm}=Math,Tn=lt(16777215,.075,{paint:1,metal:.004}),Ah=lt(328966,.9),Ka=lt(328966,.4,{glow:rn.SEAM}),ln=lt(1513498,.62),ji=lt(657931,.95),So=lt(723724,.75),$t=lt(460809,.06,{metal:.004}),Wn=lt(13949148,.12,{metal:1}),li=lt(10133155,.35,{metal:1}),Ja=lt(5593180,.5,{metal:1}),$a=lt(12106946,.18,{metal:1}),ld=lt(395274,.04,{metal:.004}),mn=(i,e,t=1,n=.12)=>lt(i,n,{metal:.004,glow:e,power:t}),ja=mn(15265524,rn.HEAD),xr=mn(10133928,rn.HEAD),_r=mn(15265524,rn.RUN),bo=mn(13130248,rn.TURN),SM=mn(6948104,rn.TAIL,.35),wh=mn(10094090,rn.TAIL,1),bM=mn(4850438,rn.BRAKE,.4),yr=mn(7996680,rn.BRAKE),cd=mn(13225682,rn.REVERSE);function Qa(i,e=!1){let t=Ji(i.halfWidth),n=Ji(i.sill),s=Ji(i.shoulder),r=Ji(i.edge),o=Ji(i.crown),a=Ji(i.tumble),l=Ji(i.noseRake.y),c=Ji(i.tailRake.y),h=i.cabin,u=Ji(h.roofY),f=r(h.cowl),m=r(h.deck),g=u(h.roofFront)-.01,x=u(h.roofRear)-.01,d=Sh(h.cowl-h.roofFront,g-f),p=Sh(h.deck-h.roofRear,x-m),y=(g-f)/d,v=(h.cowl-h.roofFront)/d,_=(x-m)/p,A=(h.roofRear-h.deck)/p,S=i.wheelRadius+i.archGap,T=i.crease??.006,[C,w]=!e&&i.rear.shelf||[9,0],M=i.corner?.[0]??.26,P=i.corner?.[1]??.2,B=i.hoodRound??.05,V=le=>ut(h.rail[1],h.rail[0],pn((le-h.roofRear)/(h.roofFront-h.roofRear),0,1)),K=NaN,se,q,pe,$,ve,j,ie,ge,Ie,Y=(le,ue,fe)=>{fe!==K&&(K=fe,se=t(fe),q=n(fe),pe=s(fe),$=r(fe),ve=o(fe),j=a(fe),ie=u(fe),ge=V(fe),Ie=se-j-h.inset);let Te=(pe-ue)/(pe-q),je=(ue-pe)/($-pe),Ce=se;Te>0?Ce-=i.tuck*yi(Te,1.4)**2.2+(i.hollow??.009)*MM(-(((Te-.62)/.2)**2)):Ce-=j*yi(je,1.5)**1.6+T*Mo(0,.12,je);let rt=Sh(ue-i.wheelRadius,gr(fe)-i.wheelZ)-S;rt<.12&&(Ce+=i.archFlare*(1-Mo(.02,.12,rt))*(1-Mo(.5,1,je)));let ft=le/se,ct=fe<0?-9:fe-(i.zFront-l(ue)-i.noseRake.plan*ft*ft),U=fe>0?-9:i.zRear+c(ue)+w*Mo(C-.008,C+.012,ue)+i.tailRake.plan*ft*ft-fe,Xt=an(an(le-Ce,ct,M),U,P);if(Xt=an(Xt,ue-$-ve*(1-ft*ft),fe>h.cowl?B:i.deckRound??.035),Xt=an(Xt,q-ue,.05),ue<$-.1)return Xt;let ht=(ue-$)/(ie-$),Ye=(le-ut(Ie,ge,ht)-h.bulge*4*ht*(1-ht))*.96,Fe=le*le;return Ye=an(Ye,(fe-h.cowl+(i.bow??.14)*Fe)*y+(ue-f)*v,.09),Ye=an(Ye,(h.deck+(i.backBow??.1)*Fe-fe)*_+(ue-m)*A,i.backRound??.07),Ye=an(Ye,ue-ie+h.roofCrown*(Fe/(ge*ge)),h.roofEdge*1.6),Ye=Gn(Ye,$-.05-ue),-an(-Xt,-Ye,.018)};return Object.assign(Y,{W:t,sill:n,shoulder:s,edge:r,roofY:u,rail:V,side:(le,ue)=>AM(Y,le,ue),archR:S})}function el(i,e,t,n,s){let r=t>0?i.zFront-.2:-i.zRear-.17,o=n,a=t>0?i.zFront:-i.zRear;for(let l=0;l<30;l++){o=n-Gn(0,r-a);let c=e(o,s,a*t);if(gr(c)<5e-4)break;a-=c}return[o,s,a*t]}var AM=(i,e,t)=>{let n=0,s=1.6;for(let r=0;r<26;r++){let o=(n+s)/2;i(o,e,t)<0?n=o:s=o}return s};function Th(i,e){let t=i.cabin,n=u=>e.edge(u)+(i.beltRise??.028),s=u=>yi(i.glassTop??9,e.roofY(u)-t.roofCrown-(i.railDrop??.062)),r=t.cowl-.12,o=t.glassEnd,a=[],l=9,c=t.roofFront-.055,h=i.glassTopRear??yi(t.roofRear+.1,o+.28);for(let u=0;u<=l;u++){let f=ut(r,o,u/l);a.push([f,n(f),u===0?.012:u===l?.05:0])}for(let u=0;u<=l;u++){let f=ut(h,c,u/l);a.push([f,s(f),u===l?.05:u===0?.09:0])}return{outline:id(a.reverse()),bottom:n,top:s}}var ad=({inner:[i,e,t],outer:[n,s,r],points:o,round:a,slant:l=0})=>xi(o??[[i,e],[n,s],[n,r],[i+l,t]],a),bh=i=>[...i,...i.filter(([e])=>e>1e-6).map(([e,t])=>[-e,t]).reverse()],hd=[{nu:24,nv:40,bend:.28,least:.028,rounds:3,cut:.1},{nu:14,nv:24,bend:.4,least:.09,rounds:3,cut:.16},{nu:11,nv:20,bend:.4,least:.12,rounds:2,cut:.22}];function Eh(i){let e=[],t=[];return{fine:(n,s,r=!1)=>e.push([n,s,r]),cut:(...n)=>t.push(n),make(){i.refine((n,s,r,o)=>{for(let[a,l,c]of e){if(o<=l)continue;let h=a(n,s,r);if(h<o*.6&&(c||h>o*-.6))return l}return 9},3);for(let n of t)i.cut(...n);return i}}}var rd=new Map;function wM(i,e,t){let n=`${i.skin}${t}`;if(rd.has(n))return rd.get(n).copy();let s=hd[t],r=new vo(i.rear.shelf?Qa(i,!0):e),o=i.spine??(e.sill(0)+e.edge(0))/2,a=i.zFront-.5,l=i.zRear+.45,c=.2;return r.sheet(s.nu,s.nv,(h,u)=>{let f=(h-.5)*Jt,m=u<c?u/c-1:u>1-c?(u-1+c)/c:0,g=m*Jt/2,x=ut(l,a,pn((u-c)/(1-2*c),0,1)),d=gr(m)===1?0:vm(g);return[0,o,x,h===0||h===1?0:vm(f)*d,Mm(f)*d,Mm(g)]}).weld(),r.refine(()=>9,s.rounds,{bend:s.bend,least:s.least}),i.rear.shelf&&TM(r,e,i,t<2?[-.008,.002,.012]:[0,.012]),rd.set(n,r),r.copy()}function TM(i,e,t,n){let[s,r]=t.rear.shelf,o=n.map(c=>s+c),a=t.zRear+.6;for(let c of o)i.cut((h,u,f)=>f<a?u-c:1);let{P:l}=i;i.f=e,i.N=[];for(let c=0;c<l.length;c+=3){if(l[c+2]>a)continue;let h=l[c+1];if(h>o[0]&&h<o.at(-1)&&(h=l[c+1]=o.reduce((m,g)=>gr(g-h)<gr(m-h)?g:m)),h<=o[0])continue;let u=l[c+2]-.02,f=u+r+.04;if(!(e(l[c],h,u)<0||e(l[c],h,f)>0)){for(let m=0;m<14;m++){let g=(u+f)/2;e(l[c],h,g)>0?u=g:f=g}l[c+2]=f}}}function Rh(i,e,t,n=!1){let s=hd[t],r=i.cabin,o=wM(i,e,t),a=Eh(o),{outline:l}=Th(i,e),c=sd(l),h=e.edge(r.cowl),u=e.roofY(r.roofFront)-r.roofCrown,f=e.roofY(r.roofRear)-r.roofCrown-(i.backGlassTop??.075),m=i.backGlassLow??e.edge(r.deck)+.04,g=xi(bh([[0,h-.03],[e.W(r.cowl)-.24,h-.03],[r.rail[0]-.045,u-.045],[0,u-.03]]),.05),x=i.backGlassWide??[e.W(r.deck)-.27,r.rail[1]-.075],d=i.backPane,p=i.noBackGlass?()=>1:d?xi([[d[0],d[2]],[d[1],d[2]],[d[1],d[3]],[d[0],d[3]]],.05):xi(bh([[0,m],[x[0],m],[x[1],f],[0,f+.01]]),.06),y=(r.cowl+r.roofRear)/2,v={side:(j,ie,ge)=>j<.3?1:c(ge,ie),front:(j,ie,ge)=>ge<r.roofFront-.15||ge>r.cowl+.12?1:g(j,ie),back:(j,ie,ge)=>ge>yi(y,r.roofRear+.1)?1:p(j,ie)};for(let j of Object.values(v))a.fine(j,s.cut);d&&t<2&&a.fine(v.back,.035);let _=t<2?.014:0;if(n||(a.cut(v.side,"frame"),a.cut(v.front,"frit",[0]),i.noBackGlass||a.cut(v.back,"frit2",[0])),t<3){let j=[9,...r.pillars,-9];for(let ie=0;ie+1<j.length;ie++){let ge=j[ie]-.045,Ie=j[ie+1]+.045;a.cut((Y,le,ue)=>Gn(Y<.3?1:c(ue,le)+_,ue-ge,Ie-ue),`side${ie}`,[n?0:"frame"])}a.cut((ie,ge,Ie)=>v.front(ie,ge,Ie)+_*1.6,"front",[n?0:"frit"]),a.cut((ie,ge,Ie)=>v.back(ie,ge,Ie)+_*1.6,"back",[n?0:"frit2"])}if(n)return{skin:a.make()};for(let[j,ie]of[["arch",i.wheelZ],["arch2",-i.wheelZ]]){let ge=i.archPower??2,Ie=(Y,le,ue)=>Y<.45?1:(gr((le-i.wheelRadius)/e.archR)**ge+gr((ue-ie)/e.archR)**ge)**(1/ge)*e.archR-e.archR;a.fine(Ie,s.cut),a.cut(Ie,j),i.cladding&&a.cut((Y,le,ue)=>Ie(Y,le,ue)-.05,"clad",[0])}let A=(j,ie,ge)=>ie-e.sill(ge)-.012;if(t===2&&a.fine(A,s.cut),a.cut(A,"under",[0]),i.cladding&&a.cut((j,ie)=>ie-i.cladding,"clad",[0]),i.bed){let[j,ie,ge]=i.bed,Ie=(Y,le,ue)=>le<e.edge(ue)-.1?1:an(an(Y-j,ue-ie,.05),ge-ue,.05);a.fine(Ie,s.cut*1.5),a.cut(Ie,"bed",[0])}let{front:S,rear:T}=i,C=(j,ie)=>j+Gn(0,i.zFront-.2-ie),w=(j,ie)=>j+Gn(0,ie-i.zRear-.17),M=(j,ie=.8)=>j>i.zFront-ie,P=(j,ie=.7)=>j<i.zRear+ie,B=(j,ie)=>a.fine(j,ie*[1,2,3][t],!0),V=ad(S.lamp),K=ad(T.lamp),se=(j,ie,ge)=>M(ge)?V(C(j,ge),ie):1,q=(j,ie,ge)=>P(ge)?K(w(j,ge),ie):1;B(se,.045),B(q,T.shelf&&t>1?.09:.045),a.cut(se,"head",[0]),T.shelf&&t<2&&a.cut((j,ie,ge)=>q(j,ie,ge)-.007,"bezel",[0]),a.cut(q,"tail",[0,"bezel"]);let pe=(j,ie,ge,Ie=M,Y=.06,le=[0,"clad"])=>{let ue=xi(bh(j),ie),fe=(je,Ce,rt)=>Ie(rt,.5)?ue(je,Ce):1,Te=j.map(je=>je[1]);return B(fe,yi(Y,(Gn(...Te)-yi(...Te))/3)),a.cut(fe,ge,le),ue},$=(j,ie,ge,Ie,Y=M)=>a.cut((le,ue,fe)=>Y(fe,.5)?ie(le,ue)+ge:1,Ie,[j]),ve=(j,ie,ge,Ie,Y,le)=>{for(let ue=le;ue>ge;ue-=Ie)a.cut((fe,Te)=>Te-ue-Y,ie,[j]),a.cut((fe,Te)=>Te-ue+Y,j,[ie])};if(S.grille){let{outline:j,round:ie,frame:ge}=S.grille,Ie=pe(j,ie,"grilleFrame");if($("grilleFrame",Ie,ge,"grille"),t<2&&!S.grille.solid){let Y=yi(...j.map(Te=>Te[1])),le=Gn(...j.map(Te=>Te[1])),ue=S.grille.count??5,fe=(le-Y-ge*2)/ue;ve("grille","bar",Y+ge,fe,fe*(S.grille.weight??.2),le-ge-fe/2)}}if(S.intake&&pe(S.intake.outline,S.intake.round,"intake"),t<2&&S.fogs){let[j,ie,ge,Ie]=S.fogs,Y=xi([[j-ge,ie-Ie],[j+ge,ie-Ie],[j+ge,ie+Ie],[j-ge,ie+Ie]],yi(ge,Ie)*.6);B((le,ue,fe)=>M(fe,.6)?Y(C(le,fe),ue):1,.03),a.cut((le,ue,fe)=>M(fe,.6)?Y(C(le,fe),ue):1,"fog",[0,"clad"])}if(S.skid&&pe(S.skid,.02,"skid"),T.valance&&pe(T.valance,.02,"valance",P),T.skid&&t<2&&pe(T.skid,.02,"skid",P,.06,[0,"clad","valance"]),T.applique&&pe(T.applique,.02,"applique",P,.06,[0]),T.reverse&&od(a,T.reverse,"reverse",P,["applique",0],B),t<2){let[,j]=i.plates;T.press&&od(a,T.press,"press",P,[0],B,.06),T.shelf&&od(a,[[-.18,j-.095],[.18,j-.095],[.18,j+.1],[-.18,j+.1]],"well",P,[0,"bumper2"],B,.05)}for(let[j,ie,ge,Ie]of[["bumper",...S.bumper??[0,0],M],["bumper2",...T.bumper??[0,0],P]])ge&&a.cut((Y,le,ue)=>Ie(ue,.6)?Gn(ie-le,le-ge):1,j,[0,"clad"]);if(t<3){let{inner:[j,ie,ge],outer:[Ie]}=T.lamp,Y=ge-ie>(yi(Ie,1.1)-j)*.7,le=T.reverse?"brake":"reverse",ue=ut(ie,ge,.36),fe=ut(ie,ge,.18);a.cut((Ce,rt,ft)=>K(w(Ce,ft),rt)+.012,"lens",["tail"]);let Te=(Ce,rt,ft,ct)=>{for(let U=rt;U>ft;U-=ct)a.cut((Xt,ht,Ye)=>Ce(Xt,ht,Ye)-U-.007,"rib",["lens"]),a.cut((Xt,ht,Ye)=>Ce(Xt,ht,Ye)-U+.007,"lens",["rib"])};T.shelf&&!t&&(Y?Te((Ce,rt)=>rt,ge-.03,ue,.034):Te((Ce,rt,ft)=>w(Ce,ft),1,j,.038));let je=["lens","rib"];if(Y)a.cut((Ce,rt)=>rt-ue,"turn",je),a.cut((Ce,rt)=>rt-fe,le,["turn"]);else{let Ce=ut(j,Ie,.36),rt=ut(ie,ge,.46);a.cut((ft,ct)=>ct-rt,"turn",je),a.cut((ft,ct,U)=>w(ft,U)-Ce,le,["turn"])}}return t<2&&EM(i,e,a,c,{near:M,far:P,uf:C,ur:w,level:t,fine:B}),{skin:a.make()}}function od(i,e,t,n,s,r,o=.04){let a=xi(e,.012),l=(c,h,u)=>n(u,.5)?a(c,h):1;r(l,o),i.cut(l,t,s)}function EM(i,e,t,n,{near:s,far:r,level:o}){let a=i.cabin,l=o?.0035:.0024,c=[0,"clad"],h=(_,A,S=c)=>{t.fine(_,o?.2:.11),t.cut((T,C,w)=>_(T,C,w)-l,"gap",S),t.cut((T,C,w)=>_(T,C,w)+l,A,["gap"])},[u,...f]=i.doors,m=_=>e.sill(_)+.075,g=u;f.forEach((_,A)=>{let S=e.archR+.035,T=_<0?-i.wheelZ:i.wheelZ;h((w,M,P)=>{if(w<.4)return 1;let B=.06,V=an(an(P-g,_-P,B),m(P)-M,B),K=Gn(V,M-e.edge(P)),se=Gn(n(P,M)-.03,_-P,A?P-g:-1);return Gn(yi(K,se),A===f.length-1?S-Sh(M-i.wheelRadius,P-T):-1)},`door${A}`),g=_});let x=i.front.hood,d=i.hoodWide??.1;if(h((_,A,S)=>S<a.cowl-.2?1:an(an(_-(e.W(S)-d-(i.hoodTaper??.12)*Mo(a.cowl,i.zFront,S)),a.cowl-.02-S+.14*_*_,.03),x-A,.03),"hood"),i.rear.lid){let[_,A]=i.rear.lid,S=i.liftgate?e.roofY(a.roofRear)-.075:9,T=i.liftgate?i.zRear+.75:a.deck-.02;h((C,w,M)=>an(an(C-_,M-T-(i.liftgate?0:.1*C*C),.03),Gn(A-w,w-S),.03),"lid"),i.barnDoors&&h((C,w,M)=>M<i.zRear+.4?Gn(C-.0025,A-w,w-S):1,"lid2",["lid"])}h((_,A,S)=>s(S,.95)?Gn(A-i.front.lamp.outer[1]+.02-.12*(i.zFront-S),i.wheelZ+.25-S):1,"bumperF"),i.rear.shelf||h((_,A,S)=>r(S,.95)?Gn(A-yi(i.rear.lamp.outer[1],i.rear.lid?.[1]??9)+.012,S+i.wheelZ+.25):1,"bumperR");let p=i.fuel??-i.wheelZ-.05,y=e.shoulder(p)-.02,v=xi([[p-.09,y-.075],[p+.09,y-.075],[p+.09,y+.075],[p-.09,y+.075]],.03);o||h((_,A,S)=>_<.5?1:v(S,A),"fuel")}var{abs:tl,cos:vi,hypot:RM,max:dd,min:nl,sin:ci}=Math,vr=lt(1842464,.55),Am=lt(3355962,.9),sA=lt(6250596,.8),Mr=lt(2303016,.7),fd=lt(1052947,1),pd=lt(6117973,.95),Sm=mn(660512,rn.DASH,.6,.1),Sr=(i,e,t,n,s)=>{let r=vi(t),o=ci(t);i.move(e,([a,l,c],[h,u,f])=>[[a,n+(l-n)*r-(c-s)*o,s+(c-s)*r+(l-n)*o],[h,u*r-f*o,f*r+u*o]])};function Ih(i,e,{rim:t,width:n,spokes:s=5,twin:r=!1,wide:o=.05,dish:a=.03,finish:l=li,steel:c=!1,cap:h=!1,dark:u=!1},f){u&&(l=lt(1710877,.45));let m=[36,20,12,8][f],g=n/2,x=e-t;if(f===3){let v=g*.8+.06;i.lathe([[0,v],[t,v]],m,h||c?l:{...l,tint:l.tint.map((_,A)=>A<3?_*.55:_)}),i.lathe([[t,v],[e,v],[e,-g]],m,So);return}let d=[[t-.004,g*.8],[t+.012,g*.93],[t+x*.45,g*1.03],[e-.022,g*.95],[e-.006,g*.82]];if(f===0)for(let v of[.5,.17,-.17,-.5])d.push([e,g*v+.012],[e-.008,g*v+.005],[e-.008,g*v-.005],[e,g*v-.012]);else d.push([e,g*.6],[e,-g*.6]);d.push([e-.006,-g*.82],[e-.022,-g*.95],[t,-g*.9]),i.lathe(d,m,So);let p=g*.8,y=lt(1052947,.6);if(i.lathe([[t,p],[t-.008,p+.006],[t-.018,p+.002],[t-.024,p-.03],[t-.034,-g*.5]],m,l,{flip:!0}),f<2&&(i.lathe([[.05,0],[t*.78,0],[t*.78,-.02]],m,Ja),i.box([-.005,0,-t*.62],[.035,.07,.035],lt(3816512,.6,{metal:1}),.012)),i.lathe([[0,-.03],[t,-.03]],m,y),c||h){let v=t-.02;i.lathe([[0,p-.002],[.03,p-.002],[.045,p-.012],[.07,p-.016],[v*.6,p-.004],[v*.8,p-.006],[v,p-.026]],m,l);let _=f<2?h?18:8:0;for(let A=0;A<_;A++){let S=A/_*Jt*2,T=h?.012:.022,C=(w,M,P)=>[P,ci(S)*w+vi(S)*M,vi(S)*w-ci(S)*M];i.quad([C(v*.68,-T*.7,p-.0035),C(v*.68,T*.7,p-.0035),C(v*.9,T,p-.0125),C(v*.9,-T,p-.0125)],y)}}else{let _=r?s*2:s;for(let A=0;A<_;A++){let S=r?(A%2?1:-1)*.17:0,T=(r?Math.floor(A/2):A)/s*Jt*2+Jt/2,C=T+S,w=T+S*.55,M=[],P=f===0?5:2;for(let B=0;B<=P;B++){let V=B/P,K=ut(.062*.8,t-.018,V),se=ut(w,C,V),q=ut(o*.62,o*.5,V)*(1+.5*(2*V-1)**4),pe=p-a*(1-V)**1.5-.004,$=ut(.03,.018,V),ve=(j,ie)=>[pe+ie,ci(se)*K+vi(se)*j,vi(se)*K-ci(se)*j];M.push([ve(q,-$),ve(q*.86,-.004),ve(q*.62,0),ve(-q*.62,0),ve(-q*.86,-.004),ve(-q,-$)])}i.grid(M,l,{flip:!0})}if(i.lathe([[0,p-a+.004],[.028,p-a+.004],[.034,p-a],[.062,p-a-.002],[.062+.012,p-a-.03]],dd(m>>1,8),l),f===0)for(let A=0;A<5;A++){let S=A/5*Jt*2+.3;i.lathe([[0,p-a+.003],[.008,p-a+.003],[.009,p-a-.004]],6,Ja,{at:[0,ci(S)*.047,vi(S)*.047]})}}}function Ph(i,e,t,n){let s=t.archR+.012,r=[16,12,8,5][n];for(let o of[e.wheelZ,-e.wheelZ]){let a=t.W(o)-.012,l=a-.42,c=[0,e.wheelRadius,o],h=Math.asin(pn((t.sill(o)+.03-e.wheelRadius)/s,-.5,.5));i.lathe([[s,l],[s,a]],r,ji,{at:c,from:h,arc:Jt-2*h}),i.lathe([[.02,l],[s,l]],r,ji,{at:c,from:h,arc:Jt-2*h})}}function wm(i,e,t){let n=e.cabin,s=e.zRear,r=e.zFront,o=(d,p,y,v)=>{let _=0,A=1,S=RM(p,v-d),T=p/S*4,C=(v-d)/S*4;for(let w=0;w<18;w++){let M=(_+A)/2;t(T*M,y,d+C*M)<0?_=M:A=M}return[T*_,y,d+C*_]},a=(d,p)=>{for(let y=0;y+1<d.length;y++)for(let v=0;v+1<d[y].length;v++){let _=[d[y][v],d[y][v+1],d[y+1][v+1],d[y+1][v]],A=p(y,(_[0][2]+_[1][2])/2),S=_.map(T=>{let C=yo(t,dd(T[0],.001),T[1],T[2]);return i.vertex(...T,T[0]?C[0]:0,C[1],C[2],A)});i.index.push(S[0],S[2],S[1],S[0],S[3],S[2])}},l=d=>{let p=t.sill(d)+.2,y=3.2;for(let v=0;v<16;v++){let _=(p+y)/2;t(0,_,d)<0?p=_:y=_}return[0,p,d]},c=d=>[[0,r],[.6,r],[.9,r-.12],[1,r-.5],[1,e.wheelZ-.6],[1,0],[1,.6-e.wheelZ],[1,s+.45],[.9,s+.12],[.6,s],[0,s]].map(([p,y])=>o(pn(y,s+.6,r-.6),p,d(y),y)),h=c(d=>t.edge(d)-.035),u=c(d=>t.sill(d)+.05);a([h.map(([,,d])=>l(pn(d,s+.1,r-.1))).map(d=>d[2]<n.cowl&&d[2]>n.deck?[0,t.edge(d[2]),d[2]]:d),h,c(d=>ut(t.sill(d),t.edge(d),.45)),u,u.map(([,d,p])=>[0,d,p])],(d,p)=>d===3?ji:!d&&e.bed&&p<e.bed[1]?ln:Tn);let f=(d,p,y)=>[[0,1],[.75,1],[1,.9],[1,.6],[1,.35],[1,.1],[.7,0],[0,0]].map(([v,_])=>{let A=ut(p,y,_);return o(pn(A,n.roofRear+.15,n.roofFront-.15),v,d(pn(A,p,y)),A)}),m=f(d=>t.roofY(pn(d,n.roofRear,n.roofFront))-.1,n.roofRear,n.roofFront),g=f(d=>t.edge(d)+.05,n.deck,n.cowl),x=e.blindFrom?n.pillars[e.blindFrom-1]:-9;a([m.map(([,,d])=>l(pn(d,n.roofRear,n.roofFront))),m,g,g.map(([d,p,y])=>[d,p-.12,y])],(d,p)=>d===1&&p>x?ld:Tn);for(let d of[e.wheelZ,-e.wheelZ]){let p=t.side(t.shoulder(d),d)+.012,y=(A,S)=>i.vertex(p,e.wheelRadius+ci(S)*A,d+vi(S)*A,1,0,0,ji),v=y(0,0),_=Array.from({length:7},(A,S)=>y(t.archR,S/6*(Jt+.4)-.2));for(let A=0;A<6;A++)i.index.push(v,_[A+1],_[A])}for(let[{inner:[d,p,y],outer:[v,_,A]},S,T]of[[e.front.lamp,1,xr],[e.rear.lamp,-1,yr]]){let C=(P,B)=>{let V=0,K=S*4;for(let se=0;se<16;se++){let q=(V+K)/2;t(P,B,q)<0?V=q:K=q}return[P,B,V+S*.03]},w=nl(v,t.W(S*2.2)-.12),M=[C(d,p),C(w,_),C(w,A),C(d,y)];i.quad(S>0?M:M.reverse(),T),S>0&&i.quad([C(0,p-.06),C(d-.08,p-.06),C(d-.05,y),C(0,y)],$t)}}function il(i,e,t,n,s,r,o=0,[a,l]=[.152,.076],c=!0){let h=s;for(let d=0,p=s,y=s+n*1.2;d<22;d++)h=(p+y)/2,e(0,t-l*.5,h)<0?p=h:y=h;h+=n*(.012-o),c&&i.box([0,t,h-n*.007],[a+.007,l+.007,.006],$t,.004);let u=(d,p)=>[d*a*n,t+p*l,h],[f,m,g,x]=r;i.quad([u(-1,-1),u(1,-1),u(1,1),u(-1,1)],lt(16777215,.45),[[f,m],[g,m],[g,x],[f,x]])}function Tm(i,e,t,n){let s=e.cabin,[r,o,a]=e.mirrorScale??[1,1,1],l=s.cowl-(e.mirrorBack??.42),c=t.edge(l)+.1*o+(e.mirrorUp??.01),h=t.side(t.edge(l)+.02,l);if(n<3){let u=h+.06+.11*r,f=i.mark();i.box([u,c,l],[.098*r,.062*o,.05*a],e.mirrorDark?ln:Tn,.048,[4,2,1][n]);let m=l-.018*a;if(n<2&&i.move(f,([g,x,d],p)=>[[g,x,dd(d,m)],d<m?[0,0,-1]:p]),i.move(f,([g,x,d],p)=>[[g,c+(x-c)*(1-.25*(g-u)/(.1*r)*.5),d-.25*(g-u)],p]),n<2){i.tube([[h-.03,c-.075*o,l+.02],[h+.04,c-.06*o,l+.015],[u-.04,c-.045*o,l+.01]],[.03,.012],8,ln);let g=lt(10134702,.03,{metal:1}),x=Array.from({length:24},(v,_)=>{let A=_/24*Jt*2,S=(tl(vi(A))**5+tl(ci(A))**5)**-.2;return[vi(A)*S*.084*r,ci(A)*S*.05*o]}),d=([v,_])=>i.vertex(u+v,c+_*(1-1.25*v/r),m-.25*v-.002,-.24,0,-.97,g),p=d([0,0]),y=x.map(d);y.forEach((v,_)=>i.index.push(p,y[(_+1)%24],v))}}if(n<2){for(let m of e.handles){let g=t.edge(m)-(e.handleDrop??.105),x=(p,y)=>[t.side(g,m+p)+y,g,m+p];i.tube([x(.1,0),x(.085,.026),x(0,.032),x(-.085,.026),x(-.1,0)],[.007,.014],8,e.chrome?Wn:Tn);let d=(p,y)=>[t.side(g+y,m+p)+.0015,g+y,m+p];i.quad([d(.07,-.022),d(-.07,-.022),d(-.07,.022),d(.07,.022)],lt(789517,.5))}let{bottom:u}=Th(e,t),f=Array.from({length:n?6:14},(m,g)=>{let x=ut(s.cowl-.12,s.glassEnd,g/(n?5:13)),d=u(x)-.004;return[t.side(d,x)+.002,d,x]});i.tube(f,[.007,.007],5,e.chrome?Wn:$t)}if(e.rails&&n<3){let u=Array.from({length:9},(f,m)=>{let g=m/8,x=ut(s.roofFront-.12,s.roofRear+.12,g);return[t.rail(x)-.07,t.roofY(x)+(m%8?.024:-.03),x]});i.tube(u,[.014,.014],n<1?8:4,e.railDark?$t:li)}n<1&&CM(i,e,t)}function CM(i,e,t){let{inner:[n,s,r],outer:[o,a,l],projectors:c=[.4],bowls:h,drl:u}=e.front.lamp,f=(x,d,p)=>{let[y,,v]=el(e,t,1,x,d),_=yo(t,y,d,v,[0,0,0]);return[[y-_[0]*p,d,v-_[2]*p],_]};for(let x of c){let d=ut(n,nl(o,1.05),x),p=ut((s+r)/2,(a+l)/2,x),y=nl((r-s)*(h?.46:.36),.052),[[v,,_]]=f(d,p,.045);i.lathe([[0,.012],[y*.5,.009],[y*.8,0]],18,ja,{at:[v,p,_],axis:"z"}),i.lathe([[y*.8,.002],[y,.024],[y*1.08,.022],[y*1.08,-.01]],18,h?$a:Wn,{at:[v,p,_],axis:"z"})}let m=(x,d,p)=>{let y=[];for(let v=0;v<=10;v++){let _=v/10,[A]=f(ut(x[0],d[0],_),ut(x[1],d[1],_),.016);y.push(A)}i.tube(y,[.004,.005],6,p)},g=.013;(u==="under"||u==="l"||u==="clamp")&&m([n+.02,s+g],[o-.02,a+g],_r),(u==="l"||u==="clamp")&&m([n+.018,s+g],[n+.022,r-g],_r),u==="clamp"&&m([n+.02,r-g],[o-.02,l-g],_r),m([ut(n,o,.86),a+.02],[ut(n,o,.86),l-.02],bo)}function Em(i,e,t,n){let s=e.cabin;if(n>1)return;let r=(o,a)=>{let l=ut(t.edge(s.cowl),t.roofY(s.roofFront),a),c=s.roofFront-.3,h=s.cowl+.4;for(let u=0;u<22;u++){let f=(c+h)/2;t(tl(o),l,f)<0?c=f:h=f}return[o,l+.008,c+.012]};for(let[o,a]of[[-.1,.52],[-.68,-.06]])i.tube([r(o,.03),r((o+a)/2,.045),r(a,.075)],[.006,.006],5,ln),i.tube([r(o-.02,.005),r((o+a)/2,.05)],[.008,.005],5,ln);if(e.rearWiper){let o=e.zRear,a=e.backGlassLow??t.edge(s.deck)+.04,l=(c,h)=>{let u=o+1.6,f=o-.3;for(let m=0;m<22;m++){let g=(u+f)/2;t(tl(c),h,g)<0?u=g:f=g}return[c,h,u-.012]};i.tube([l(0,a-.01),l(-.17,a+.045),l(-.36,a+.06)],[.007,.007],5,ln)}PM(i,e,t,n);for(let[o,a,l=.034]of[e.rear.exhaust].filter(Boolean))for(let c of e.twinPipes?[o,-o]:[o])i.lathe([[l-.004,.2],[l,.2],[l,0],[l-.004,0],[l-.006,.1],[0,.1]],14,Ja,{at:[c,a-.03,e.zRear+.05],axis:"z"})}var IM=lt(6948104,.12,{metal:.004});function PM(i,e,t,n){let s=e.rear,r=n?0:2,o=(l,c,h=0,u=e.zRear)=>{let f=u+.7,m=u-.2;for(let g=0;g<20;g++){let x=(f+m)/2;t(tl(l),c,x)<0?f=x:m=x}return[l,c,f-h]},a=(l,c,h,u,f,m=12)=>i.tube(Array.from({length:m+1},(g,x)=>o(ut(-l,l,x/m),c,h)),u,n?4:8,f,{up:[0,1,0]});if(s.strip&&a(s.strip[0],s.strip[1],.003,[.008,.009],Wn),s.trim&&a(t.W(e.zRear+.2)-.2,s.trim,.001,[.008,.011],Wn,18),s.emblem){let l=o(0,s.emblem);i.lathe([[0,-.006],[.022,-.005],[.024,0]],n?10:20,$t,{at:l,axis:"z",flip:!0}),i.lathe([[.022,-.004],[.026,-.01],[.031,-.006],[.032,.004]],n?10:24,Wn,{at:l,axis:"z",flip:!0}),i.box([0,l[1],l[2]-.007],[.024,.004,.002],Wn)}if(s.badge&&!n)for(let l=0;l<7;l++)i.box(o(-s.badge[0]-(l-3)*.018,s.badge[1],.001),[l%3?.0062:.004,.0075,.002],Wn);if(s.handle){let[l,c,h,u=.016]=s.handle;i.box(o(l,c,.004),[h,u,.012],$t,.008,r)}if(s.hinges)for(let l of s.hinges[1])for(let c of[-1,1])i.box(o(c*s.hinges[0],l,.006),[.022,.032,.014],ln,.006,n?0:1);if(s.brakeLight&&i.box(o(0,s.brakeLight,.004,e.cabin.deck),[.15,.016,.012],yr,.006),s.reflector)for(let l of[-1,1]){let[c,h,u,f]=s.reflector;i.tube([o(l*(c-u),h),o(l*c,h),o(l*(c+u),h)],[.004,f],4,IM,{up:[0,1,0]})}if(s.tips)for(let l of[-1,1]){let[c,h,u]=o(l*s.tips[0],s.tips[1],n?0:-.012);i.box([c,h,u],[.074,.023,.03],Wn,.016,r),i.box([c,h,u-.003],[.062,.013,.029],ji,.01,n?0:1)}if(s.spoiler){let l=e.cabin,c=l.roofRear-.02,h=t.roofY(l.roofRear)-.018,u=s.spoiler,f=i.mark();i.box([0,h,c-.05],[u,.016,.11],Tn,.015,n?1:3),i.move(f,([m,g,x],d)=>[[m,g-.06*(m/u)**2,x+.05*(m/u)**2],d]),i.box([0,h-.003,c-.158],[.17,.008,.006],yr,.003),Sr(i,f,-.1,h,c)}}function bm(i,e,t,n,s,r,{fabric:o=Am,tall:a=.6,heads:l=[0]}={}){let c=[3,1,0][r]??0;i.box([e,n-.07,t+.27],[s,.075,.27],o,.05,c);let h=i.mark();if(i.box([e,n+a/2-.02,t],[s*.96,a/2,.065],o,.055,c),r<1)for(let u of[-1,1])i.box([e+u*s*.84,n+a*.42,t+.045],[.04,a*.36,.05],o,.04,2),i.box([e+u*s*.86,n+0,t+.27],[.045,.04,.22],o,.035,2);for(let u of l)if(i.box([e+u,n+a+.095,t+.012],[.115,.075,.042],o,.04,c),r<1)for(let f of[-.05,.05])i.tube([[e+u+f,n+a-.03,t],[e+u+f,n+a+.06,t]],.006,6,Wn);Sr(i,h,-.3,n-.05,t)}function md(i,e,t,n,s){let r=i.mark(),o=s?14:32,a=Array.from({length:o},(l,c)=>{let h=c/o*Jt*2;return[e+vi(h)*.185,t+ci(h)*.185,n]});i.tube(a,.0155,s?5:8,vr,{up:[0,0,1],close:!0}),i.box([e,t-.01,n+.02],[.075,.055,.03],vr,.025,2);for(let[l,c]of[[.17,0],[-.17,0],[0,-.17]])i.tube([[e,t-.01,n+.015],[e+l,t+c,n]],[.018,.008],6,vr,{up:[0,0,1]});i.tube([[e,t,n+.03],[e,t,n+.3]],.035,8,Mr),Sr(i,r,.42,t,n)}function LM(i,e,t,n,s){let r=e.cabin,o=e.interior.seats[0],a=r.cowl-.08,l=t.edge(r.cowl)-.015,c=nl(o+.86,a-.3),h=[[a,l-.03],[ut(a,c,.45),l+.012],[c+.09,l+0],[c+.03,l-.03],[c+.02,l-.08],[c+.05,l-.2],[c+.16,l-.33],[c+.3,s]],u=t.W(c)-.07,f=n?6:14;i.grid(h.map(([x,d])=>Array.from({length:f+1},(p,y)=>{let v=y/f*2-1;return[v*u,d-.02*v*v,x+.05*v**4]})),(x,d)=>d<4?vr:Mr),i.quad([[-u,s,c+.3],[u,s,c+.3],[u,l,c+.3],[-u,l,c+.3]].reverse(),fd);let m=e.driverX??.38;i.box([m,l+.02,c+.1],[.19,.045,.08],vr,.03,n?1:3);let g=(x,d,p,y,v,_=c+.017)=>i.quad([[x+p,d-y,_],[x-p,d-y,_],[x-p,d+y,_],[x+p,d+y,_]],v);if(g(m,l+.02,.15,.032,Sm,c+.019),n<2){i.box([0,l-.075,c+.04],[.125,.085,.035],Mr,.012,1),g(0,l-.055,.1,.05,Sm,c+.004);for(let x of[-.62,-.2,.2,.62])if(!(x>u-.08)&&(i.box([x,l-.055,c+.028],[.055,.026,.016],$t,.008,1),!n))for(let d=-1;d<2;d++)i.box([x,l-.055+d*.014,c+.012],[.048,.0025,.004],li);if(!n)for(let x of[-.05,0,.05])i.lathe([[0,0],[.013,0],[.015,.02]],12,li,{at:[x,l-.135,c+0],axis:"z",flip:!0});i.box([0,s+.13,(c+o)/2+.06],[.1,.13,(c-o)/2+.06],Mr,.03,1),i.tube([[0,s+.24,c-.16],[0,s+.34,c-.19]],.012,6,Wn),i.box([0,s+.36,c-.195],[.022,.028,.026],vr,.02,2)}md(i,m,l-.04,c-.1,n)}function gd(i,e,t,n,s,{shirt:r,skin:o,hair:a,drives:l=!0,wheel:c}){let h=s?1:2,u=s?8:14,f=i.mark();i.box([e,n+.27,t+.13],[.2,.28,.105],r,.1,h),i.lathe([[.056,.48],[.046,.68]],u,o,{at:[e,n,t+.12],axis:"y",flip:!0}),Sr(i,f,-.2,n,t+.13);let m=n+.72,g=t+.03,x=(d,p,y,v,_,A,S=0,T=Jt)=>i.grid(Array.from({length:u/2+1},(C,w)=>Array.from({length:u},(M,P)=>{let B=ut(S,T,w/(u/2)),V=P/u*Jt*2;return[e+ci(B)*vi(V)*d,v+vi(B)*p,_+ci(B)*ci(V)*y]})),A,{closeU:!0,flip:!1});if(x(.076,.112,.094,m,g,o),x(.084,.115,.1,m+.012,g-.012,a,0,1.45),l&&s<2)for(let d of[-1,1])i.tube([[e+d*.21,n+.46,t+.07],[e+d*.25,n+.22,t+.24],[e+d*.17,c[0],c[1]-.02]],p=>ut(.052,.034,p),s?5:8,r);for(let d of[-.1,.1])s<2&&i.tube([[e+d,n+.07,t+.16],[e+d,n+.1,t+.6]],.075,7,lt(2106414,.9))}function Rm(i,e,t,n,{driver:s=!0}={}){let r=e.cabin,o=e.interior.seats,a=t.sill(0)+.07,l=e.seatY??t.edge(0)-.4,c=e.seatTall??.58,h=e.leather?vr:Am,u=o[o.length-1]-.25,f=t.W(0)-.09;i.quad([[-f,a,r.cowl-.1],[f,a,r.cowl-.1],[f,a,u],[-f,a,u]],fd),n<2&&LM(i,e,t,n,a),o.forEach((g,x)=>{if(x===0)for(let d of[-1,1])bm(i,d*.38,g,l,.255,n,{fabric:h,tall:c});else bm(i,0,g,l+.02,f-.09,n,{fabric:h,tall:c-.03,heads:[-.38,.38]})});let m=o[o.length-1];if(e.liftgate?i.quad([[-f,a+.25,m-.1],[f,a+.25,m-.1],[f,a+.25,e.zRear+.12],[-f,a+.25,e.zRear+.12]],fd):i.quad([[-f+.06,t.edge(m)-.02,m-.12],[f-.06,t.edge(m)-.02,m-.12],[f-.1,t.edge(r.deck)-.03,r.deck+.03],[-f+.1,t.edge(r.deck)-.03,r.deck+.03]],Mr),n<1){let g=r.roofFront+.12,x=t.roofY(r.roofFront)-.15;i.box([0,x,g],[.11,.032,.012],$t,.012,2),i.quad([[.1,x-.026,g-.0125],[-.1,x-.026,g-.0125],[-.1,x+.026,g-.0125],[.1,x+.026,g-.0125]],lt(10134702,.03,{metal:1})),i.tube([[0,x+.02,g+.01],[0,x+.1,g+.02]],.008,6,$t);for(let d of[-1,1]){let p=i.mark(),y=r.roofFront-.02,v=t.roofY(y)-.06;i.box([d*.37,v,y],[.2,.01,.075],pd,.01,1),Sr(i,p,-.12,v,y)}}if(s){let g=nl(o[0]+.86,r.cowl-.38),x=e.person==="officer"?{shirt:lt(791588,.9),skin:lt(9067072,.6),hair:lt(658968,.7)}:{shirt:lt(3753564,.9),skin:lt(11106394,.6),hair:lt(1511951,.9)};gd(i,e.driverX??.38,o[0]+.06,l-.02,n,{...x,wheel:[t.edge(r.cowl)-.02,g-.12]})}}function Ch(i,e,t,n,s,r,[o,a,l,c],h,u,f=!0){for(let m of f?[1,-1]:[1]){let g=m>0?[0,1]:[1,0];i.grid(Array.from({length:9},(x,d)=>Array.from({length:h+1},(p,y)=>{let v=ut(s,r,d/8),_=ut(t,n,y/h);return[m*(e.side(v,_)+.0018),v,_]})),u,{flip:!(m>0),uv:(x,d)=>[ut(o,l,ut(g[0],g[1],x)),ut(a,c,d)]})}}function Cm(i,e,t,n){let s=t.roofY(-.55),r=mn(16777215,rn.SIGN,1,.3),o=(g,x,d=r)=>{let[p,y,v,_]=x;i.quad(g,d,[[p,y],[v,y],[v,_],[p,_]])};n<3&&i.box([.06,s+.04,-.05],[.11,.065,.045],lt(14209728,.4),.02,n?0:2);let a=-1.15,l=-.25,c=s+.035,h=s+.36,u=.17,f=.07;if(i.quad([[u,c,l],[u,c,a],[f,h,a],[f,h,l]],$t),i.quad([[0,h,l],[f,h,l],[f,h,a],[0,h,a]].map(g=>g),$t),i.quad([[0,c,l],[u,c,l],[f,h,l],[0,h,l]],$t),i.quad([[u,c,a],[0,c,a],[0,h,a],[f,h,a]],$t),n<2)for(let g of[-.45,-.95])i.box([.12,s+.015,g],[.03,.03,.03],ln);if(n<2&&e.moulding){let g=e.moulding,x=[e.wheelZ-t.archR-.03,-e.wheelZ+t.archR+.03],d=n?6:16;i.tube(Array.from({length:d+1},(p,y)=>{let v=ut(x[0],x[1],y/d);return[t.side(g,v),g,v]}),[.009,.022],6,Tn)}(i.later??=[]).push(()=>{let x=S=>[ut(u,f,S)+.004,ut(c,h,S)],[d,p]=x(.08),[y,v]=x(.94),_=a+.03,A=l-.03;if(o([[d,p,A],[d,p,_],[y,v,_],[y,v,A]],Vn.ad),o([[-d,p,_],[-d,p,A],[-y,v,A],[-y,v,_]],Vn.ad),n<3)for(let S of[1,-1]){let T=-.05+S*.0455,C=.135*S;o([[-C,s-.005,T],[C,s-.005,T],[C,s+.09,T],[-C,s+.09,T]],Vn.number)}n<2&&Ch(i,t,-.46,-1,.61,.82,Vn.taxi,n?3:10,Tn)})}function Im(i,e,t,n){let s=t.roofY(-.2)+.075,r=-.2,o=$t,a=mn(5899528,rn.RED),l=mn(530522,rn.BLUE),c=mn(13159632,rn.WHITE,.4);if(i.box([.3,s-.03,r],[.31,.014,.14],o),[c,l,a,l].forEach((h,u)=>i.box([.075+u*.15,s+.012,r],[.071,.032,.13-(u===3?.02:0)],h,n?0:.02,1)),n<2){i.box([.5,s-.055,r],[.02,.02,.05],ln);let h=e.zFront+.07;i.tube([[.3,.42,h-.06],[.3,.55,h],[.29,.84,h],[.24,.9,h],[0,.9,h]],.022,n?5:8,$t,{up:[1,0,.01]}),i.box([.15,.6,h],[.15,.035,.012],$t),(i.later??=[]).push(()=>{let u=e.doors;Ch(i,t,u[0]-.03,u[1]+.02,.69,.92,Vn.nypd,n?3:10,Tn),Ch(i,t,u[1]-.02,u[2]+.1,.69,.92,Vn.courtesy,n?3:10,Tn)})}else(i.later??=[]).push(()=>Ch(i,t,e.doors[0],e.doors[2],.69,.92,Vn.nypd,3,Tn))}var{PI:_d,abs:xd,max:Bs,cos:Pm,sin:Lm}=Math,sl={name:"bus",headlight:[.98,.81,5.72],taillight:[1.03,1.25,-6.16],zFront:5.9,zRear:-6.22,wheelRadius:.5,wheelZ:3.6,wheelX:1.12,halfWidth:[[0,1.295]],archFlare:0,wheel:{rim:.29,width:.28,steel:!0},window:[1.24,2.42],doors:[[4.4,5.42],[-2.06,-.98]]},DM=lt(15902976,.12,{metal:.004}),NM=lt(4889558,.12,{metal:.004}),Ao=(i,e=.8,t=.6)=>lt(i,e,{glow:rn.LIT,power:t}),Fm=Ao(12172736),Dm=Ao(3816770,.9,.4),Nm=Ao(2051996,.6),Um=lt(14266426,.3),UM=mn(16054008,rn.WHITE,.7,.5),FM=lt(1711392,.05,{metal:.004,glow:rn.LIT,power:1});function OM(){let i=sl,e=(t,n,s)=>{let r=Bs(0,n-1.1),o=1.295-.022*r-.03*Bs(0,.9-n)**1.5,a=s-(i.zFront-.1*r**1.4-.1*t*t-.05*Bs(0,.95-n)),l=i.zRear+.03*r+.03*t*t-s,c=an(an(t-o,a,.32),l,.2);return c=an(c,n-3+.05*t*t,.2),an(c,.34-n,.05)};return Object.assign(e,{archR:.585,W:()=>1.295,sill:()=>.34,side:(t,n)=>{let s=0,r=1.6;for(let o=0;o<22;o++){let a=(s+r)/2;e(a,t,n)<0?s=a:r=a}return r}})}var vs=(i,e,t,n,s=.03)=>xi([[i,t],[e,t],[e,n],[i,n]],s),BM=[[4.42,5.36],[2.9,4.32],[1.4,2.8],[-.1,1.3],[-1.6,-.2],[-3.1,-1.7],[-4.6,-3.2]],kM=[[2.9,4.25],[1.4,2.8],[-.1,1.3],[-.9,-.2],[-3.5,-2.16],[-4.6,-3.6]];function zM(i,e,t){let n=sl,s=[{n:[26,60],cut:.11,bend:.3,rounds:2},{n:[18,44],cut:.2,bend:.35,rounds:1},{n:[10,26],cut:.4,bend:.5,rounds:1},{n:[5,12],cut:0,bend:.9,rounds:1}][t],r=new vo(i),o=.16;r.sheet(...s.n,(d,p)=>{let y=(d-.5)*_d,v=p<o?p/o-1:p>1-o?(p-1+o)/o:0,_=v*_d/2,A=xd(v)===1?0:Pm(_);return[0,1.6,ut(n.zRear+1.2,n.zFront-1.2,pn((p-o)/(1-2*o),0,1)),d===0||d===1?0:Pm(y)*A,Lm(y)*A,Lm(_)]}).weld(),r.refine(()=>9,s.rounds,{bend:s.bend,least:.04});let a=Eh(r),l=d=>(p,y,v)=>p<.9?1:d(v,y),c=d=>(p,y,v)=>v<4.9?1:d(p,y),h=d=>(p,y,v)=>v>-5.7?1:d(p,y),u=(d,p,y=[0],v=s.cut)=>{v&&a.fine(d,v),a.cut(d,p,y)},[f,m]=n.window;if(u(l(vs(-5,e>0?5.42:4.33,f-.05,m+.06,.05)),"band"),u(c(vs(-9,1.13,1.02,2.9,.12)),"mask"),u(c(vs(-9,1.07,1.16,2.44,.1)),"front",["mask"]),u(h(vs(-9,.95,2.12,2.78,.06)),"mask"),t<3&&(e>0?BM:kM).forEach(([d,p])=>a.cut(l(vs(d,p,f,m,.05)),"pane",["band"])),e<0)for(let[d,p]of n.doors){let y=(d+p)/2;if(u(l(vs(d,p,.4,2.56,.04)),"door",[0,"band"]),t<3)for(let[v,_]of[[d,y],[y,p]])a.cut(l(vs(v+.05,_-.05,.52,2.42,.05)),"pane",["door"]);t<2&&a.cut(l(v=>xd(v-y)-.006),"slit",["door"])}for(let d of[n.wheelZ,-n.wheelZ])u((p,y,v)=>p<.6?1:Math.hypot(y-n.wheelRadius,v-d)-i.archR,d>0?"arch":"arch2");u((d,p,y)=>Bs(p-.66,5-y),"bumper"),u((d,p,y)=>Bs(p-.62,y+5.7),"bumper");let g=(d,p)=>d+Bs(0,n.zFront-.24-p),x=xi([[.66,.71],[1.24,.75],[1.24,.9],[.7,.86]],.04);if(u((d,p,y)=>y<4.9?1:x(g(d,y),p),"head",[0],s.cut*.6),t<3){if(u(h(vs(-9,.86,.72,1.72,.05)),"louvre"),t<2)for(let d=1.62;d>.78;d-=.09)a.cut((p,y)=>y-d-.026,"slat",["louvre"]),a.cut((p,y)=>y-d+.026,"louvre",["slat"]);for(let[d,p,y]of[["brake",1.36,1.5],["turn",1.18,1.32],["tail",1,1.14],["reverse",.82,.96]])u(h(vs(.95,1.1,p,y,.03)),d,[0],s.cut*.5)}if(t<3){let d=y=>.36+.86*pn((y-.4)/4.6,0,1)**1.7,p=[0];a.cut((y,v,_)=>_<.4||_>5.75?1:v-d(_),"gold",p),a.cut((y,v,_)=>_<.4?1:v-d(_)+.1,"sky",["gold"]),a.cut((y,v,_)=>_<.4?1:v-d(_)+.2,"body",["sky"])}if(t<1)for(let d of[2.6,1.3,0,-1.3,-2.6,-4.6])for(let p of[0,"gold","sky","body"])a.cut((y,v,_)=>y<1?1:Bs(xd(_-d)-.003,v-f+.05),"gap",[p]);return a.make()}var HM=i=>{let e=i===0?1:0,n=i<2?{open:.05,m:$t}:{m:FM};return{0:{m:(s,r,o,a)=>a[1]<-.6?ji:Tn},body:{m:Tn},gold:{m:DM},sky:{m:NM},gap:{m:Ka},slit:{m:Ah},band:{m:$t},mask:{m:$t},front:n,pane:n,door:{m:$t,sink:.02*e},...Object.fromEntries(["arch","arch2"].map(s=>[s,i<3?{open:.05,m:Tn}:{m:ji,sink:.2,noWall:!0}])),bumper:{m:ln},head:{m:i?xr:$a,sink:.05*e,wall:ln},louvre:{m:Ah,sink:.05*e},slat:{m:ln,sink:.012*e},brake:{m:yr},tail:{m:wh},turn:{m:bo},reverse:{m:cd}}};function Om(i){let e=sl,t=OM(),n=new Ki,s=new Ki,r=new Ki,o=i<2,a=HM(i),l={m:{tint:[0,0,0,.15],finish:[.03,0,0,1]},sink:.008,noWall:!0};for(let c of[1,-1]){let h=n.mark(),u=s.mark(),f=zM(t,c,i);n.surface(f,a),i<3&&Ph(n,e,t,i),i<3&&VM(n,t,c,i),o&&(s.surface(f,{pane:l,front:l,...i?{}:{head:{...l,sink:.001}}}),n.surface(f,Object.fromEntries([0,"body","gold","sky","band","mask","door"].map(m=>[m,{m:Fm,sink:.05,noWall:!0}])),{inside:!0})),c<0&&(n.turnOver(h),s.turnOver(u))}return GM(n,t,i),o&&WM(n,i),Ih(r,e.wheelRadius,e.wheel,i),{spec:e,f:t,body:n,glass:o?s:null,wheel:r}}function VM(i,e,t,n){let s=n?1:3;if(i.tube([[1.05,2.5,5.6],[1.24,2.52,5.95],[1.36,2.42,6.02],[1.36,2.2,6.02]],.018,n?4:8,ln),i.box([1.36,2,6.02],[.11,.2,.06],ln,.05,s),n<2&&i.quad([[1.45,1.83,5.957],[1.27,1.83,5.957],[1.27,2.17,5.957],[1.45,2.17,5.957]],lt(10134702,.03,{metal:1})),n<1){for(let r of[.8,.98]){let o=5.83-.1*r*r-(r>.9?.05:0);i.lathe([[0,.012],[.035,.008],[.05,0]],16,ja,{at:[r,.81,o],axis:"z"}),i.lathe([[.05,.002],[.062,.02],[.066,.018],[.066,-.01]],16,Wn,{at:[r,.81,o],axis:"z"})}i.tube([[.7,.735,5.79],[.9,.75,5.75],[1.06,.76,5.66]],.007,6,_r);for(let r of[5.1,.6,-5.4])i.box([e.side(.98,r),.98,r],[.006,.018,.045],r<-3?wh:bo,.005)}if(t<0){let[r,o,a,l]=Vn.route,c=2.62,h=.09,u=e.side(c,3.4)+.004;i.quad([[u,c-h,4.25],[u,c-h,2.75],[u,c+h,2.75],[u,c+h,4.25]],mn(16777215,rn.SIGN),[[a,o],[r,o],[r,l],[a,l]])}}function GM(i,e,t){let n=[3,1,0][t]??0;if(i.box([0,3.09,1.6],[.98,.115,2.7],Tn,.12,n),i.box([0,3.085,-3.9],[.92,.11,1.5],Tn,.1,n),t<2){for(let f of[-3.3,-4.4])i.lathe([[0,0],[.3,0],[.33,-.03]],20,ln,{at:[0,3.2,f],axis:"y"});for(let f of[-1.6,4.6])i.box([0,3.02,f],[.32,.03,.3],li,.02,1)}let[s,r,o,a]=Vn.route,l=mn(16777215,rn.SIGN),c=(f,m,g,x,d)=>{let p=v=>{let _=0,A=x*7;for(let S=0;S<24;S++){let T=(_+A)/2;e(0,v,T)<0?_=T:A=T}return _+x*d},y=(v,_)=>[v*g*x,_,p(_)];i.quad([y(-1,f),y(1,f),y(1,m),y(-1,m)],l,[[s,r],[o,r],[o,a],[s,a]])};if(c(2.52,2.8,.88,1,.012),t<3&&c(2.36,2.56,.55,-1,.012),t>1)return;let h=t?5:8,u=.72;i.box([0,1.72,5.86],[.012,.62,.012],$t);for(let f of[1,-1])i.tube([[f*.5,1.12,5.92],[f*.2,1.5,5.89],[f*.12,2,5.83]],.011,h,ln),i.tube([[f*.3,u-.12,5.86],[f*.32,u-.1,6.02],[f*.34,u+.62,6.06],[0,u+.64,6.06]],.017,h,li,{up:[1,0,.01]}),i.tube([[f*.16,u-.06,6.03],[f*.16,u+.62,6.06]],.011,h,li,{up:[1,0,0]});i.tube([[-.8,u-.02,6.04],[.8,u-.02,6.04]],.02,h,li),i.tube([[-.8,u+.2,6.06],[.8,u+.2,6.06]],.014,h,li),il(i,e,.5,-1,-5,Vn.plate1)}function WM(i,e){let n=e?0:2;i.quad([[-1.2,.42,5.6],[1.2,.42,5.6],[1.2,.42,-2.3],[-1.2,.42,-2.3]],Dm),i.box([0,.55,-4.2],[1.2,.2,1.9],Dm);for(let l of[1,-1]){i.quad([[l*.62+.09,2.86,5],[l*.62-.09,2.86,5],[l*.62-.09,2.86,-5.6],[l*.62+.09,2.86,-5.6]].reverse(),UM);for(let c of[3.6,-3.6])i.lathe([[.02,l*.78],[.68,l*.78],[.68,l*1.24]],e?8:16,Fm,{at:[0,.5,c],from:-.1,arc:_d+.2,flip:l>0});i.tube([[l*.5,2.15,4.2],[l*.5,2.15,-5]],.018,e?4:7,Um);for(let c=3.6;c>-5;c-=1.45)i.tube([[l*.5,.42,c],[l*.5,2.8,c]],.018,e?4:7,Um);for(let c=2.5;c>-5.3;c-=.76){if(l<0&&c<-.7&&c>-2.3)continue;let h=c<-2.4?.42+.78:.42+.42;for(let u of[.72,1.06]){i.box([l*u,h,c],[.16,.035,.2],Nm,.03,n);let f=i.mark();i.box([l*u,h+.32,c-.21],[.16,.3,.03],Nm,.028,n),Sr(i,f,-.12,h,c-.2)}e||i.box([l*.9,h-.2,c],[.03,.17,.12],li)}}let s=[[.72,1.7,0],[-1.06,.98,1],[1.06,-.54,2],[-.72,-3.58,3],[.72,-2.82,4],[1.06,.98,5]],r=[4017254,8007477,2961462,9080726,4942671,13214314],o=[11106394,13803907,6964272,12618342,9198143,14726296],a=([l,c,h],u)=>gd(i,l,c,c<-2.4?1.2:.84,Bs(e,1),{shirt:Ao(r[h],.9,.5),skin:Ao(o[h],.6,.5),hair:lt(1511951,.9),drives:u,wheel:[1.32,4.95]});for(let l of s.slice(1))a(l,!1);a([.72,4.42,0],!0),i.box([.72,.95,4.45],[.24,.05,.24],ln,.04,n),i.box([.72,1.3,4.22],[.23,.36,.05],ln,.04,n),i.box([.72,1.15,4],[.46,.72,.02],$t),i.box([.6,.95,5.45],[.62,.22,.24],ln,.08,n),md(i,.72,1.3,5.02,e),i.box([-.35,.92,4.9],[.09,.5,.1],Ao(10133155),.03,n)}var{PAINT:jn,GAP:Lh,PLASTIC:Li,UNDER:yd,GLOSS:wo,CHROME:vd,SATIN:XM,BOWL:Bm,DARK_GLASS:qM,RUN:YM,TAIL:ks,LENS:ZM,TAIL_BAR:km,BRAKE:zm,AMBER:KM,REVERSE:JM}=ud;function $M(i,e){let t=e<2,n=e===0?1:0,s=i.front,r=s.grille??{},o=r.dark?wo:vd,a={0:{m:jn},under:{m:yd},bumperF:{m:jn},bumperR:{m:jn},hood:{m:jn},lid:{m:jn},lid2:{m:jn},fuel:{m:jn},gap:{m:Ka},frame:{m:wo,sink:.002*n},frit:{m:wo,sink:.004*n},frit2:{m:wo,sink:.004*n},arch:{open:.035,m:yd,wall:jn},arch2:{open:.035,m:yd,wall:jn},clad:{m:Li},bumper:{m:i.chrome?vd:Li},bumper2:{m:Li},head:{m:e?xr:Bm,sink:.05*n,wall:Li},...i.rear.shelf?{bezel:{m:Lh,sink:.004*n,wall:jn},tail:{m:km,sink:.001*n},lens:{m:ZM,sink:.007*n,wall:ks},rib:{m:ks,sink:.007*n,wall:ks}}:{tail:{m:ks,sink:.003*n,wall:Lh},lens:{m:km,sink:.006*n,wall:ks}},brake:{m:zm,sink:.006*n,wall:ks},turn:{m:i.rear.lamp.turn==="amber"?KM:zm,sink:.006*n,wall:ks},reverse:{m:JM,sink:.006*n,wall:ks},grilleFrame:{m:r.blackFrame?wo:vd},grille:{m:Lh,sink:.05*n,wall:Li},bar:{m:o,sink:.012*n},intake:{m:Lh,sink:.05*n,wall:Li},fog:{m:e?YM:Bm,sink:.03*n,wall:Li},bed:{open:i.bed?.[3]??.1,m:Li},valance:{m:Li,sink:.012*n},press:{m:jn,sink:.014*n},well:{m:i.bed?Li:jn,sink:.02*n},skid:{m:XM},applique:{m:wo,sink:.004*n}};for(let l=0;l<4;l++){a[`door${l}`]={m:jn};for(let c of[`side${l}`,"front","back"])a[c]=t?{open:.036,m:So}:{m:qM}}if(t&&i.blindFrom)for(let l=i.blindFrom;l<4;l++)a[`side${l}`]={m:jn};return a}var Md={tint:[0,0,0,0],finish:[.03,0,0,1]},jM={tint:[0,0,0,1],finish:[.03,0,0,1]},Dh=new Map,Sd=new Map,Hm=(i,e)=>(Sd.has(i)||Sd.set(i,e()),Sd.get(i));for(let i of Object.values(_i)){let e=Qa(i),t=({inner:[n,s,r],outer:[o,a,l]},c,h,u)=>el(i,e,c,n+(Math.min(o,h)-n)*u,(s+r+(a+l-s-r)*u)/2);i.headlight=t(i.front.lamp,1,1.05,(i.front.lamp.projectors??[.4]).at(-1)),i.taillight=t(i.rear.lamp,-1,1,.5)}_i.bus=sl;function QM(i,e,{driver:t=!0}={}){let n=`${i}${e}${t}`;if(Dh.has(n))return Dh.get(n);if(i==="bus"){let u=Om(e);return Dh.set(n,u),u}let s=_i[i],r=Qa(s),o=new Ki,a=new Ki,l=new Ki,c=e<3&&Hm(`${s.skin}${e}`,()=>Rh(s,r,e).skin);if(c?o.surface(c,$M(s,e)):wm(o,s,r),e<2){let u=s.cabin,f=Hm(`${s.skin}lining`,()=>{let{skin:g}=Rh(s,r,1,!0),x=[[],[]];return g.R.forEach((d,p)=>{let y=[0,1,2].reduce((_,A)=>_+g.P[g.T[p*3+A]*3+2]/3,0),v=[0,1,2].reduce((_,A)=>_+g.P[g.T[p*3+A]*3+1]/3,0);y>u.cowl-.05&&v<r.edge(y)+.03||y<(s.liftgate?s.zRear:u.deck)||v<r.sill(y)+.05||(x[0].push(...g.T.slice(p*3,p*3+3)),x[1].push(d))}),[g.T,g.R]=x,g}),m=(g,x,d)=>x>r.edge(pn(d,u.deck,u.cowl))+.05?pd:Mr;o.surface(f,{0:{m,sink:.035,noWall:!0}},{inside:!0}),a.surface(c,{...Object.fromEntries(["front","side0",...s.privacyGlass?[]:["side1","side2","back"]].map(g=>[g,{m:Md,sink:.006,noWall:!0}])),...s.privacyGlass?Object.fromEntries(["side1","side2","back"].map(g=>[g,{m:jM,sink:.006,noWall:!0}])):{},...e===0?{head:{m:Md,sink:.001,noWall:!0},fog:{m:Md,sink:.001,noWall:!0}}:{}})}if(c&&Ph(o,s,r,e),s.bed){let[u,f,m,g]=s.bed,x=r.edge(-2)-g+.03;o.quad([[0,x,f],[u+.1,x,f],[u+.1,x,m],[0,x,m]],Li)}Tm(o,s,r,e),s.sign&&Cm(o,s,r,e),s.police&&Im(o,s,r,e),o.mirror([0,0]),a.mirror([0,0]);for(let u of o.later??[])u();Em(o,s,r,e),e<2&&(Rm(o,s,r,e,{driver:t}),il(o,r,s.plates[0],1,s.zFront-.8,Vn[i==="taxi"?"plateTaxi":"plate0"]),il(o,r,s.plates[1],-1,s.zRear+.8,Vn[i==="taxi"?"plateTaxi":"plate0"],e||!s.rear.shelf?0:.018)),Ih(l,s.wheelRadius,s.wheel,e);let h={spec:s,f:r,body:o,glass:a.triangles?a:null,wheel:l};return Dh.set(n,h),h}function Nh(i){let e=i.reduce((h,[u])=>h+u.position.length/3,0),t=new Float32Array(e*3),n=new Int8Array(e*4),s=new Uint8Array(e*4),r=new Uint8Array(e*4),o=new Uint16Array(e*2),a=new(e>65535?Uint32Array:Uint16Array)(i.reduce((h,[u])=>h+u.index.length,0)),l=0,c=0;for(let[h,{wheel:u=0,x:f=0,y:m=0,z:g=0,turned:x=!1}={}]of i){let d=x?-1:1;for(let p of h.index)a[c++]=p+l;for(let p=0;p<h.position.length/3;p++,l++){t[l*3]=h.position[p*3]*d+f,t[l*3+1]=h.position[p*3+1]+m,t[l*3+2]=h.position[p*3+2]*d+g,n[l*4]=Math.round(h.normal[p*3]*127*d),n[l*4+1]=Math.round(h.normal[p*3+1]*127),n[l*4+2]=Math.round(h.normal[p*3+2]*127*d),n[l*4+3]=u*127;for(let y=0;y<3;y++)s[l*4+y]=Math.round(Math.sqrt(h.tint[p*4+y])*255);s[l*4+3]=Math.round(h.tint[p*4+3]*255);for(let y=0;y<4;y++)r[l*4+y]=Math.round(h.finish[p*4+y]*255);o[l*2]=h.uv[p*2]*65535,o[l*2+1]=h.uv[p*2+1]*65535}}return{position:t,normal:n,tint:s,finish:r,uv:o,index:a}}function Vm(i,e,t){let{body:n,glass:s,wheel:r,spec:o}=QM(i,e,{driver:t!=="body"});if(t==="glass")return s&&Nh([[s]]);if(t==="body")return Nh([[n]]);if(t!=="whole")return Nh([[r,{turned:t==="right"}]]);let a=[[n]];for(let l of[1,-1])for(let c of[1,-1])a.push([r,{turned:l<0,x:l*o.wheelX,y:o.wheelRadius,z:c*o.wheelZ,wheel:c}]);return Nh(a)}function Uh(i,e,t=0,n=i.length-1,s=eS){for(;n>t;){if(n-t>600){let l=n-t+1,c=e-t+1,h=Math.log(l),u=.5*Math.exp(2*h/3),f=.5*Math.sqrt(h*u*(l-u)/l)*(c-l/2<0?-1:1),m=Math.max(t,Math.floor(e-c*u/l+f)),g=Math.min(n,Math.floor(e+(l-c)*u/l+f));Uh(i,e,m,g,s)}let r=i[e],o=t,a=n;for(rl(i,t,e),s(i[n],r)>0&&rl(i,t,n);o<a;){for(rl(i,o,a),o++,a--;s(i[o],r)<0;)o++;for(;s(i[a],r)>0;)a--}s(i[t],r)===0?rl(i,t,a):(a++,rl(i,a,n)),a<=e&&(t=a+1),e<=a&&(n=a-1)}}function rl(i,e,t){let n=i[e];i[e]=i[t],i[t]=n}function eS(i,e){return i<e?-1:i>e?1:0}var ll=class{constructor(e=9){this._maxEntries=Math.max(4,e),this._minEntries=Math.max(2,Math.ceil(this._maxEntries*.4)),this.clear()}all(){return this._all(this.data,[])}search(e){let t=this.data,n=[];if(!Oh(e,t))return n;let s=this.toBBox,r=[];for(;t;){for(let o=0;o<t.children.length;o++){let a=t.children[o],l=t.leaf?s(a):a;Oh(e,l)&&(t.leaf?n.push(a):Ad(e,l)?this._all(a,n):r.push(a))}t=r.pop()}return n}collides(e){let t=this.data;if(!Oh(e,t))return!1;let n=[];for(;t;){for(let s=0;s<t.children.length;s++){let r=t.children[s],o=t.leaf?this.toBBox(r):r;if(Oh(e,o)){if(t.leaf||Ad(e,o))return!0;n.push(r)}}t=n.pop()}return!1}load(e){if(!(e&&e.length))return this;if(e.length<this._minEntries){for(let n=0;n<e.length;n++)this.insert(e[n]);return this}let t=this._build(e.slice(),0,e.length-1,0);if(!this.data.children.length)this.data=t;else if(this.data.height===t.height)this._splitRoot(this.data,t);else{if(this.data.height<t.height){let n=this.data;this.data=t,t=n}this._insert(t,this.data.height-t.height-1,!0)}return this}insert(e){return e&&this._insert(e,this.data.height-1),this}clear(){return this.data=Eo([]),this}remove(e,t){if(!e)return this;let n=this.data,s=this.toBBox(e),r=[],o=[],a,l,c;for(;n||r.length;){if(n||(n=r.pop(),l=r[r.length-1],a=o.pop(),c=!0),n.leaf){let h=tS(e,n.children,t);if(h!==-1)return n.children.splice(h,1),r.push(n),this._condense(r),this}!c&&!n.leaf&&Ad(n,s)?(r.push(n),o.push(a),a=0,l=n,n=n.children[0]):l?(a++,n=l.children[a],c=!1):n=null}return this}toBBox(e){return e}compareMinX(e,t){return e.minX-t.minX}compareMinY(e,t){return e.minY-t.minY}toJSON(){return this.data}fromJSON(e){return this.data=e,this}_all(e,t){let n=[];for(;e;)e.leaf?t.push(...e.children):n.push(...e.children),e=n.pop();return t}_build(e,t,n,s){let r=n-t+1,o=this._maxEntries,a;if(r<=o)return a=Eo(e.slice(t,n+1)),To(a,this.toBBox),a;s||(s=Math.ceil(Math.log(r)/Math.log(o)),o=Math.ceil(r/Math.pow(o,s-1))),a=Eo([]),a.leaf=!1,a.height=s;let l=Math.ceil(r/o),c=l*Math.ceil(Math.sqrt(o));Gm(e,t,n,c,this.compareMinX);for(let h=t;h<=n;h+=c){let u=Math.min(h+c-1,n);Gm(e,h,u,l,this.compareMinY);for(let f=h;f<=u;f+=l){let m=Math.min(f+l-1,u);a.children.push(this._build(e,f,m,s-1))}}return To(a,this.toBBox),a}_chooseSubtree(e,t,n,s){for(;s.push(t),!(t.leaf||s.length-1===n);){let r=1/0,o=1/0,a;for(let l=0;l<t.children.length;l++){let c=t.children[l],h=bd(c),u=sS(e,c)-h;u<o?(o=u,r=h<r?h:r,a=c):u===o&&h<r&&(r=h,a=c)}t=a||t.children[0]}return t}_insert(e,t,n){let s=n?e:this.toBBox(e),r=[],o=this._chooseSubtree(s,this.data,t,r);for(o.children.push(e),al(o,s);t>=0&&r[t].children.length>this._maxEntries;)this._split(r,t),t--;this._adjustParentBBoxes(s,r,t)}_split(e,t){let n=e[t],s=n.children.length,r=this._minEntries;this._chooseSplitAxis(n,r,s);let o=this._chooseSplitIndex(n,r,s),a=Eo(n.children.splice(o,n.children.length-o));a.height=n.height,a.leaf=n.leaf,To(n,this.toBBox),To(a,this.toBBox),t?e[t-1].children.push(a):this._splitRoot(n,a)}_splitRoot(e,t){this.data=Eo([e,t]),this.data.height=e.height+1,this.data.leaf=!1,To(this.data,this.toBBox)}_chooseSplitIndex(e,t,n){let s,r=1/0,o=1/0;for(let a=t;a<=n-t;a++){let l=ol(e,0,a,this.toBBox),c=ol(e,a,n,this.toBBox),h=rS(l,c),u=bd(l)+bd(c);h<r?(r=h,s=a,o=u<o?u:o):h===r&&u<o&&(o=u,s=a)}return s||n-t}_chooseSplitAxis(e,t,n){let s=e.leaf?this.compareMinX:nS,r=e.leaf?this.compareMinY:iS,o=this._allDistMargin(e,t,n,s),a=this._allDistMargin(e,t,n,r);o<a&&e.children.sort(s)}_allDistMargin(e,t,n,s){e.children.sort(s);let r=this.toBBox,o=ol(e,0,t,r),a=ol(e,n-t,n,r),l=Fh(o)+Fh(a);for(let c=t;c<n-t;c++){let h=e.children[c];al(o,e.leaf?r(h):h),l+=Fh(o)}for(let c=n-t-1;c>=t;c--){let h=e.children[c];al(a,e.leaf?r(h):h),l+=Fh(a)}return l}_adjustParentBBoxes(e,t,n){for(let s=n;s>=0;s--)al(t[s],e)}_condense(e){for(let t=e.length-1,n;t>=0;t--)e[t].children.length===0?t>0?(n=e[t-1].children,n.splice(n.indexOf(e[t]),1)):this.clear():To(e[t],this.toBBox)}};function tS(i,e,t){if(!t)return e.indexOf(i);for(let n=0;n<e.length;n++)if(t(i,e[n]))return n;return-1}function To(i,e){ol(i,0,i.children.length,e,i)}function ol(i,e,t,n,s){s||(s=Eo(null)),s.minX=1/0,s.minY=1/0,s.maxX=-1/0,s.maxY=-1/0;for(let r=e;r<t;r++){let o=i.children[r];al(s,i.leaf?n(o):o)}return s}function al(i,e){return i.minX=Math.min(i.minX,e.minX),i.minY=Math.min(i.minY,e.minY),i.maxX=Math.max(i.maxX,e.maxX),i.maxY=Math.max(i.maxY,e.maxY),i}function nS(i,e){return i.minX-e.minX}function iS(i,e){return i.minY-e.minY}function bd(i){return(i.maxX-i.minX)*(i.maxY-i.minY)}function Fh(i){return i.maxX-i.minX+(i.maxY-i.minY)}function sS(i,e){return(Math.max(e.maxX,i.maxX)-Math.min(e.minX,i.minX))*(Math.max(e.maxY,i.maxY)-Math.min(e.minY,i.minY))}function rS(i,e){let t=Math.max(i.minX,e.minX),n=Math.max(i.minY,e.minY),s=Math.min(i.maxX,e.maxX),r=Math.min(i.maxY,e.maxY);return Math.max(0,s-t)*Math.max(0,r-n)}function Ad(i,e){return i.minX<=e.minX&&i.minY<=e.minY&&e.maxX<=i.maxX&&e.maxY<=i.maxY}function Oh(i,e){return e.minX<=i.maxX&&e.minY<=i.maxY&&e.maxX>=i.minX&&e.maxY>=i.minY}function Eo(i){return{children:i,height:1,leaf:!0,minX:1/0,minY:1/0,maxX:-1/0,maxY:-1/0}}function Gm(i,e,t,n,s){let r=[e,t];for(;r.length;){if(t=r.pop(),e=r.pop(),t-e<=n)continue;let o=e+Math.ceil((t-e)/n/2)*n;Uh(i,o,e,t,s),r.push(e,o,o,t)}}var We=i=>document.querySelector(i),{sin:Ve,cos:Ge,abs:It,min:Xn,max:Di,PI:tn,hypot:jt,atan2:oS}=Math,cl=Wa.clamp,wd=899,Mi=()=>(wd=wd*16807%2147483647)/2147483647,Ni=i=>i[Math.floor(Mi()*i.length)],Bh=[["kia","Kia Sorento","SUV","Obsidian black","#14181b",32,5.8,.218],["alto","Suzuki Alto","Hatchback","Cherry red","#ee2725",25,4.7,.279],["bike","Street Bike","Motorcycle","Cobalt blue","#1b88e1",36,7,.32],["tuk","Tuk Tuk","Three-wheeler","Classic red","#ee422d",18,4.6,.29]],Qt=+sessionStorage.car||0,hl,Wm=[];function Td(i){Qt=i;let[e,t,n,s,r]=Bh[i];We("#model").textContent=t,We("#vehicle").src=e+"Front.webp",We("#type span").textContent=n+"  \xB7  "+s,We("#type i").style.background=r,Wm.forEach((o,a)=>o.setAttribute("aria-pressed",i===a))}Bh.forEach(([i,e],t)=>{let n=document.createElement("button");n.innerHTML='<img src="'+i+'Front.webp" alt="">'+e,n.onclick=()=>Td(t),Wm.push(n),We("#go").before(n)});Td(Qt);var aS=fetch("atlas.json").then(i=>i.json()).then(i=>{hl=i,i.starts.forEach(([e],t)=>We("#area").add(new Option(e,t))),We("#area").value=sessionStorage.place||0});We("#return").onclick=()=>location.reload();We("#go").onclick=async()=>{We("#load").hidden=!1;try{await aS,sessionStorage.car=Qt,sessionStorage.place=We("#area").value,We("#garage").hidden=!0,await lS()}catch(i){We("#load span").textContent=i.message,console.error(i)}};window.onkeydown=i=>{i.target.tagName!="SELECT"&&((i.key=="ArrowRight"||i.key=="ArrowLeft")&&Td((Qt+(i.key=="ArrowLeft"?3:1))%4),i.key=="Enter"&&i.target===document.body&&We("#go").click())};async function lS(){let i=We("#view").getContext("webgl2",{antialias:!0,powerPreference:"high-performance"}),e=!!i,t=e?new gh({context:i,canvas:We("#view"),antialias:!0,powerPreference:"high-performance"}):{shadowMap:{},setPixelRatio(){},setSize(b,I){We("#view").width=b*o,We("#view").height=I*o,We("#view").style.width=b+"px",We("#view").style.height=I+"px"},render:Jm},n=new ca,s=new dn(59,1,.14,3500),r=e?Xn(devicePixelRatio,1.35):.75,o=r;function a(){s.aspect=innerWidth/innerHeight,s.updateProjectionMatrix(),t.setPixelRatio(o),t.setSize(innerWidth,innerHeight)}onresize=a,a();let[l,c,,,,h,u,f]=Bh[Qt],m=hl.starts[+We("#area").value],g,x,d,p,y,v,_=0,A={},S=!1,T=0,C,w=!0,M=Jh(),P=Zh(),B=Kh(P,_,Qt),V,K,se,q,pe=!1,$=0,ve=Yd(eg);function j(){return!pe||S||document.hidden?0:ve.advance(performance.now())}function ie(){M=Jh();let[,b,I,N]=m;d=v=N,g=b-2.35*Ge(N),x=I+2.35*Ve(N),p=y=0,P=Zh(),V=g,K=x,se=q=N,ve.reset(performance.now())}ie();let ge=new Worker("stream.js"),Ie=new Map,Y=[],le=[],ue=[],fe=[],Te=[],je=!1,Ce,rt,ft=!0,ct={},U,Xt,ht=new Promise((b,I)=>{U=b,Xt=I});function Ye(){if(je||Te.length)return;let b=Math.floor(g/160),I=Math.floor(x/160);b===Ce&&I===rt||(je=!0,ge.postMessage({cx:b,cz:I,keep:[...Ie.keys()],keys:ft?hl.keys:null}),ft=!1)}ge.onerror=()=>Xt(Error("Map worker could not start")),ge.onmessage=({data:b})=>{if(je=!1,b.error){Ie.size?(We("#status").hidden=!1,We("#status").textContent="Retrying road download\u2026",je=!0,setTimeout(()=>je=!1,1800)):Xt(Error(b.error));return}We("#status").hidden=!0,Ce=b.cx,rt=b.cz,ct=b;for(let[N,O]of Ie)(It(O.i-Ce)>2||It(O.j-rt)>2)&&(n.remove(O.root),O.root.traverse(D=>{D.isInstancedMesh&&D.dispose(),D.custom&&D.geometry.dispose()}),Ie.delete(N));for(let N of b.cells)N.root=new xn,Ie.set(N.key,N);let I=[...Ie.values()].flatMap(N=>N.items);Y=I.filter(N=>N.k=="r"),le=I.filter(N=>N.k=="t"),fe=I.filter(N=>N.k=="g"||N.k=="w"),zt.clear().load(Y.map(N=>({minX:Xn(N.x,N.u)-10,maxX:Di(N.x,N.u)+10,minY:Xn(N.z,N.v)-10,maxY:Di(N.z,N.v)+10,t:N}))),Te=b.cells.sort((N,O)=>jt(N.i-Ce,N.j-rt)-jt(O.i-Ce,O.j-rt)),U()},Ye();function Fe(b){let I=Math.floor(b/20),N=hl.shore[I]??-6800,O=hl.shore[I+1]??N;return N+(O-N)*(b/20-I)}let zt=new ll;function Be(b,I){let N=1e6,O,D,z;for(let{t:W}of zt.search({minX:b-4,minY:I-4,maxX:b+4,maxY:I+4})){let te=cl(((b-W.x)*(W.u-W.x)+(I-W.z)*(W.v-W.z))/W.d**2,0,1),re=W.x+te*(W.u-W.x),oe=W.z+te*(W.v-W.z),Q=jt(b-re,I-oe)-W.w/2;Q<N&&(N=Q,O=W,D=re,z=oe)}return{best:N,R:O,X:D,Z:z}}let L=new Image;L.src=l+"Rear.webp";let[E,X]=await Promise.all([e?new _h().loadAsync(l+".glb"):Promise.resolve({scene:new xn}),new ir().loadAsync("sky.jpg"),ht,L.decode(),Promise.allSettled([document.fonts.load("32px LocalSI"),document.fonts.load("32px LocalTA")])]);X.colorSpace=on,X.mapping=ro,n.environment=X,n.environmentIntensity=.58,n.background=X,n.backgroundRotation.y=2.65,n.fog=new la(12772854,.00415);let ce=new or(16773077,2.68);n.add(new La(12836351,16764560,1.47),ce,ce.target),t.shadowMap.enabled=!0,t.shadowMap.type=Mc,ce.castShadow=!0,ce.shadow.mapSize.set(1024,1024),Object.assign(ce.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:170}),ce.shadow.normalBias=.035,ce.shadow.bias=-25e-5;function de(b,I,N){let O=document.createElement("canvas");O.width=b,O.height=I,N(O.getContext("2d"));let D=new ga(O);return D.colorSpace=on,D.wrapS=D.wrapT=zi,D.anisotropy=4,D}let ee=await Promise.all(["asphalt_02","concrete_wall_004","grass_path_2","plaster","veranda","tower","glass","weathered","glazing","kiosk","arcade","ballast"].map(async b=>{let I=new Image;I.src=b+".webp";try{return await I.decode(),I}catch{return null}})),ze=de(512,512,b=>{b.fillStyle="#515660",b.fillRect(0,0,512,512),ee[0]&&(b.globalAlpha=.78,b.drawImage(ee[0],0,0),b.globalAlpha=1);for(let I of[.12,.36,.64,.88]){let N=b.createLinearGradient(I*512-24,0,I*512+24,0);N.addColorStop(0,"#15191e00"),N.addColorStop(.5,"#15191e32"),N.addColorStop(1,"#15191e00"),b.fillStyle=N,b.fillRect(I*512-24,0,48,512)}}),be=de(512,512,b=>{b.fillStyle="#96a969",b.fillRect(0,0,512,512),ee[2]&&(b.globalAlpha=.76,b.drawImage(ee[2],0,0))});be.repeat.set(110,110);let Oe=de(512,512,b=>{b.fillStyle="#faf6ec",b.fillRect(0,0,512,512),ee[1]&&(b.globalAlpha=.52,b.drawImage(ee[1],0,0),b.globalAlpha=1);for(let I=0;I<512;I+=256)for(let N=0;N<512;N+=256){b.save(),b.translate(N,I);let O=b.createLinearGradient(0,40,0,204);O.addColorStop(0,"#182a3c"),O.addColorStop(.3,"#7698b1"),O.addColorStop(.75,"#bad8df"),O.addColorStop(.77,"#577180"),O.addColorStop(1,"#273743"),b.fillStyle="#233342",b.fillRect(24,43,208,153),b.fillStyle=O,b.fillRect(29,48,198,142),b.fillStyle="#e4dac988",b.fillRect(N===0?30:175,50,51,138),b.fillStyle="#273342";for(let D of[90,162])b.fillRect(D,48,5,145);b.fillStyle="#18202955",b.fillRect(14,202,225,18),b.fillStyle="white",b.fillRect(10,195,228,9),b.fillStyle="#252d3533",b.fillRect(0,0,256,15),b.restore()}}),gt=de(1024,1024,b=>{let I=(O,D,z,W,te)=>{b.fillStyle=te,b.fillRect(O,D,z,W)},N=(O,D,...z)=>{let W=b.createLinearGradient(0,O,0,O+D);return z.forEach((te,re)=>W.addColorStop(re/(z.length-1),te)),W};I(0,0,1024,1024,"#fffaf2"),ee[3]&&(b.globalAlpha=.72,b.drawImage(ee[3],0,0,1024,1024),b.globalAlpha=1);for(let O=0;O<4;O++)for(let D=0;D<4;D++){b.save(),b.translate(D*256,O*256);let z=O===2,W=O===3,te=O===1,re=z?0:W?9:te?20:38,oe=z?8:W?52:37,Q=W?256:z?217:te?235:177;I(re-4,oe-5,264-re*2,Q-oe+11,"#38454a");let xe=N(oe,Q-oe,"#203743","#577a8b","#a4c9d4","#718f98","#2c4147","#1b282b");for(let ae=0;ae<3;ae++){let Ae=(256-2*re)/3,ot=re+ae*Ae;if(I(ot,oe,Ae-3,Q-oe,xe),I(ot,oe,Ae-3,Q-oe,"rgba(8,26,36,"+(W?.56:(D*7+ae*3+O)%5*.09)+")"),!z&&!W&&(ae+D)%3===0)for(let Je=0;Je<32;Je+=4)I(ot+Je,oe,4,Q-oe,Je%8?"#efdfc99c":"#c7baa9a1");I(ot,oe,1.5,Q-oe,"#fff9")}if(I(0,0,256,68,N(0,68,"#10192393","#10192300")),te){I(0,156,256,77,"#32596380");for(let ae=0;ae<256;ae+=32)I(ae,155,3,80,"#32444a");I(0,152,256,6,"#283a42"),I(0,152,256,2,"#fff"),I(0,231,256,25,"#e9e5da")}else if(W){I(0,0,256,50,["#184b53","#184b53","#953f2f","#953f2f"][D]),I(0,50,256,30,N(50,30,"#10151ee6","#10151e00")),I(0,245,256,11,"#777a77"),I(87,141,4,28,"#eee");for(let ae=22;ae<240;ae+=83)I(ae,90,32,3,"#ffe7ad")}else if(z)I(0,220,256,36,"#415f6a");else if(I(26,186,205,24,N(186,24,"#1b223c70","#1110")),I(26,178,205,9,"#fffcf3"),D===2){I(141,197,88,52,"#5556"),I(137,193,88,50,"#eeeae0");for(let ae=199;ae<239;ae+=4)I(144,ae,74,2,"#757e80")}I(0,0,256,3,"#fff9"),b.restore()}});for(let b=0;b<3;b++)if(ee[4+b]){let I=gt.image.getContext("2d");I.drawImage(ee[4+b],0,b*256,1024,256),I.fillStyle="#1c324346",I.fillRect(0,b*256,1024,12)}let ye=new Ls,Le=(b=null)=>new ri({map:b}),ke=Le(),et=Le(ze),Ne=Le(Oe),bt=new An({side:wn}),tt=new Map,Lt=new Zt,k=de(1024,2048,b=>{b.drawImage(gt.image,0,0);for(let[I,N]of[ee[7],ee[8],ee[9],ee[10]].entries()){let O=1024+I*256;if(!N){b.drawImage(gt.image,0,I*256,1024,256,0,O,1024,256);continue}for(let z=0;z<2;z++)b.drawImage(N,z*512,O,512,256);let D=b.createLinearGradient(0,O,0,O+256);D.addColorStop(0,"#0e192986"),D.addColorStop(.22,"#10254200"),D.addColorStop(.87,"#07121e00"),D.addColorStop(1,"#1722355c"),b.fillStyle=D,b.fillRect(0,O,1024,256)}}),Ee=de(256,256,b=>{b.fillStyle="#a0937b",b.fillRect(0,0,256,256),ee[11]&&b.drawImage(ee[11],0,0)}),ne=new ri({map:Ee}),he=new Ii().rotateX(-tn/2),Re=he.clone(),Me=he.clone(),Ze=ye.clone();Re.attributes.uv.setY(0,6),Re.attributes.uv.setY(1,6);let Kt=new Aa(1,0),cn=new Ra(1),Dt=new ri({flatShading:!0});function Qn(b){if(b.j<-12||b.j>33)return;let I=(Math.abs(b.j)*733+21)%2147483647,N=()=>(I=I*16807%2147483647)/2147483647;for(let O=0;O<100;O++){let D=b.j*160+O*1.6,z=Fe(D)+.5+N()*1.25;if(Math.floor(z/160)!==b.i)continue;let W=.68+N()*.47;Nt(z,.03,D,W*1.45,W*.87,W*1.2,[5457982,7693393,4605256,9468768][O%4],N()*tn,Dt,N()*.55,N()*.6,Kt)}}let ei=Le(k),Ro=new Us,ul=new at,Si=new Nn,hi={mid:320,props:155,traffic:22};function fl(b,I){if(!(I===Lo||I===Io||I===Kt||I===Po||I===Me||I===Ze||I===cn))return;let O=I===Lo?5:I===Io?4:I===Po?3:I===Ze?33:2.5,D=I===cn?60:I===Kt?135:I===Me?92:I===Ze?165:300;b.userData.batch={matrix:b.instanceMatrix.array.slice(),color:b.instanceColor.array.slice(),radius:O,reach:D},b.frustumCulled=!1}function dl(){s.updateMatrixWorld(),Ro.setFromProjectionMatrix(ul.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse));for(let b of Ie.values()){let I=Di(0,It((b.i+.5)*160-g)-80),N=Di(0,It((b.j+.5)*160-x)-80),O=I*I+N*N;if(b.root.visible=O<hi.mid**2,!!b.root.visible)for(let D of b.root.children){let z=D.userData.batch;if(!z)continue;let{matrix:W,color:te,radius:re,reach:oe}=z,Q=Xn(oe,oe>=300?hi.mid:hi.props),xe=0,ae=!1;Si.radius=re+5;let Ae=D.instanceMatrix.array,ot=D.instanceColor.array;for(let Je=0,Bt=0;Je<W.length;Je+=16,Bt+=3){let nt=W[Je+12],Mt=W[Je+14],vt=(nt-g)**2+(Mt-x)**2;if(vt>Q*Q||(Si.center.set(nt,W[Je+13],Mt),vt>3025&&!Ro.intersectsSphere(Si)))continue;let st=xe*16;if(Ae[st+12]!==nt||Ae[st+14]!==Mt||Ae[st+13]!==W[Je+13]||Ae[st]!==W[Je]){for(let wt=0;wt<16;wt++)Ae[st+wt]=W[Je+wt];for(let wt=0;wt<3;wt++)ot[xe*3+wt]=te[Bt+wt];ae=!0}xe++}D.visible=xe>0,D.count=xe,ae&&(D.instanceMatrix.needsUpdate=D.instanceColor.needsUpdate=!0)}}}function Nt(b,I,N,O,D,z,W,te=0,re=ke,oe=0,Q=0,xe=ye){Lt.position.set(b,I,N),Lt.scale.set(O,D,z),Lt.rotation.set(oe,te,Q,"YXZ"),Lt.updateMatrix();let ae=[re.id,xe.id].join("/");tt.has(ae)||tt.set(ae,{m:re,g:xe,a:[]}),tt.get(ae).a.push([Lt.matrix.clone(),W])}function Pn(b,I,N=n){let O=new yn(b,I);return N.add(O),O}function br(b,I,N,O,D,z,W,te,re=0,oe=n){let Q=de(512,128,ae=>{ae.fillStyle=I,ae.fillRect(0,0,512,128),ae.fillStyle=N,ae.font="900 80px Arial",ae.textAlign="center",ae.fillText(b,256,94,476)}),xe=Pn(new Ii(W,te),new An({map:Q}),oe);return xe.position.set(O,D,z),xe.rotation.y=re,xe}let Co=he.clone(),zs=Co.attributes.uv;for(let b=0;b<zs.count;b++)zs.setXY(b,zs.getX(b),zs.getY(b)*2.5);let Io=new io(1,5,3),Po=new er(.66,1,1,7),Lo=(()=>{let b=[],I=[];function N(D,z,W,te){b.push(...D,...z,...W);for(let re=0;re<3;re++)I.push(...te.toArray())}for(let D=0;D<14;D++){let re=function(Q,xe=0){let ae=Q*te;return[ae*Ve(z)+xe*Ge(z),Q*W*2.1-1.85*Q*Q-It(xe)*.62,ae*Ge(z)-xe*Ve(z)]},z=D*2.4,W=1.44-D*.165,te=2.6+D*.113,oe=new He([6326323,7575863,3765297,4616999][D%4]);for(let Q=0;Q<12;Q++){let xe=Q/12,ae=.55*Math.pow(Ve(tn*(.04+xe*.92)),.62);for(let Ae of[-1,1]){let ot=re(xe),Je=re(xe+.087),Bt=re(xe+.118,ae*Ae),nt=re(xe+.165,ae*Ae*.8);N(ot,Je,Bt,oe),N(Bt,Je,nt,oe)}}}let O=new sn;return O.setAttribute("position",new kt(b,3)),O.setAttribute("color",new kt(I,3)),O.computeVertexNormals(),O})(),pl=new ri({vertexColors:!0,side:wn});function kh(b,I){let N=6+Mi()*4,O=Mi()*.3-.15;for(let D=0;D<3;D++){let z=(D+.5)/3;Nt(b-O*N*z*z*.5,N*z,I,.24-z*.085,N/3+.1,.24-z*.085,9598044,0,ke,0,O*z,Po)}b-=O*N*.5,Nt(b,N,I,1,1,1,16777215,Mi()*6,pl,0,0,Lo);for(let D=0;D<4;D++)Nt(b+.24*Ve(D*2),N-.31-D*.07,I+.24*Ge(D*2),.16,.22,.16,8615730,0,ke,0,0,cn)}let Ar=["CEYLON TEA","ISLAND MART","KOTTU HOUSE","COLOMBO 04","LANKA MOTORS","RICE & CURRY","CITY PHARMACY","OCEAN VIEW"],R=["\u0DC3\u0DD2\u0DBD\u0DDD\u0DB1\u0DCA \u0DAD\u0DDA     \u0B87\u0BB2\u0B99\u0BCD\u0B95\u0BC8 \u0BA4\u0BC7\u0BA8\u0BC0\u0BB0\u0BCD","\u0DC0\u0DD9\u0DC5\u0DB3\u0DC3\u0DD0\u0DBD     \u0B95\u0B9F\u0BC8","\u0D9A\u0DDC\u0DAD\u0DCA\u0DAD\u0DD4     \u0B95\u0BCA\u0BA4\u0BCD\u0BA4\u0BC1","\u0D9A\u0DDC\u0DC5\u0DB9     \u0B95\u0BCA\u0BB4\u0BC1\u0BAE\u0BCD\u0BAA\u0BC1","\u0DB8\u0DDD\u0DA7\u0DBB\u0DCA\u0DC3\u0DCA     \u0BAE\u0BCB\u0B9F\u0BCD\u0B9F\u0BBE\u0BB0\u0BCD\u0BB8\u0BCD","\u0DB6\u0DAD\u0DCA \u0DC3\u0DC4 \u0D9A\u0DBB\u0DD2     \u0B9A\u0BCB\u0BB1\u0BC1\u0BAE\u0BCD \u0B95\u0BB1\u0BBF\u0BAF\u0BC1\u0BAE\u0BCD","\u0D94\u0DC3\u0DD4\u0DC3\u0DBD     \u0BAE\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0B95\u0BAE\u0BCD","\u0DB8\u0DD4\u0DC4\u0DD4\u0DAF\u0DD4 \u0DAF\u0DC3\u0DD4\u0DB1     \u0B95\u0B9F\u0BB2\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9A\u0BBF"],H=Ar.map((b,I)=>new An({map:de(512,128,N=>{N.fillStyle=["#126970","#d84b31","#214878","#147f54"][I%4],N.fillRect(0,0,512,128),N.fillStyle="white",N.textAlign="center",N.font="bold 58px Arial",N.fillText(b,256,58,475),N.font="36px LocalSI, LocalTA, Arial",N.fillText(R[I],256,106,475)})})),Z=new Ii,J=new ri({color:3447466,side:wn}),G=new ri({color:9351776,side:wn}),_e=Pn(new Ii(1500,1500),new ri({color:16777215,map:be}));_e.rotation.x=-tn/2,_e.receiveShadow=!0,_e.renderOrder=3;let Se=new An({color:16777215}),De={value:0};Se.onBeforeCompile=b=>{b.uniforms.waveTime=De,b.vertexShader=`varying vec2 coast;
`+b.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 coast=vec2((.5-position.x)*1100.,(instanceMatrix*vec4(position,1.)).z);`),b.fragmentShader=`varying vec2 coast;uniform float waveTime;
`+b.fragmentShader.replace("#include <color_fragment>",`
 float d=coast.x,z=coast.y,t=waveTime;
 float swell=sin(d*.81+sin(z*.7+t)+t*1.5);
 float wave=sin(d*3.4+z*1.5+sin(z*3.1+t)*1.3+t*2.3)*swell;
 vec3 water=mix(vec3(.057,.265,.269),vec3(.018,.118,.205),smoothstep(0.,65.,d));
 float surf=(1.-smoothstep(1.,9.,d)) * smoothstep(.27,.95,swell+.44*wave);
 diffuseColor.rgb=water*(1.+.19*wave)+vec3(.65,.81,.83)*(surf*.84+smoothstep(.86,1.,wave)*.24);
 `)};let Ue=[["CARGILLS FOOD CITY",97,386,"#b12928"],["CHAIWALA COLOMBO",145,606,"#176052"],["STREET BURGER",41,83,"#242832"],["JADE DRAGON",-192,-785,"#92272a"],["AL MAAS",285,1115,"#235137"],["THE FAT CRAB",2,-110,"#b9442f"],["KAWALEO WINE STORES",129,540,"#632f3b"],["HAZARI\u2019S",-312,-1222,"#2a495d"]],Ke=Ue.map(([b,,,I])=>new An({map:de(512,96,N=>{N.fillStyle=I,N.fillRect(0,0,512,96),N.fillStyle="#fff9e8",N.font="bold 49px Arial",N.textAlign="center",N.fillText(b,256,66,480)})}));function Qe(b){for(let[I,[N,O,D]]of Ue.entries()){if(Math.floor(O/160)!==b.i||Math.floor(D/160)!==b.j)continue;let z=1/0,W,te,re;for(let ae of Y){if(ae.n!=="Marine Drive")continue;let Ae=cl(((O-ae.x)*(ae.u-ae.x)+(D-ae.z)*(ae.v-ae.z))/ae.d**2,0,1),ot=ae.x+Ae*(ae.u-ae.x),Je=ae.z+Ae*(ae.v-ae.z),Bt=jt(ot-O,Je-D);Bt>=z||(z=Bt,re=ae.a+(Ge(ae.a)>0?-tn/2:tn/2),W=ot-8.75*Ve(re),te=Je-8.75*Ge(re))}if(z>85)continue;if(!e){b.sprites.push([W,te,0,2,"#fff",N]);continue}let oe=Pn(Z,Ke[I],b.root),Q=Pn(Z,Ke[I],b.root),xe=Pn(Z,Ke[I],b.root);xe.position.set(W,4.6,te),xe.scale.set(2.8,.8,1),xe.rotation.y=re-tn/2,Q.position.set(W,4.6,te),Q.scale.set(2.8,.8,1),Q.rotation.y=re+tn/2,Nt(W,4.15,te,.1,1,.1,4277316),oe.scale.set(7.8,1.35,1),oe.position.set(W,3.05,te),oe.rotation.y=re;for(let ae of[-3.7,3.7])Nt(W+ae*Ge(re),1.3,te-ae*Ve(re),.09,2.6,.09,3290424);Nt(W-.5*Ve(re),3.8,te-.5*Ge(re),8,.15,1.6,16378839,re)}}function Xe(b){let{items:I,root:N}=b;b.sprites=[],Qe(b),wd=1+It(131*b.i+7919*b.j);for(let D of I){if(D.k=="b"){let[xe,ae]=D.p[0];D.levels=cl(parseInt(D.n)||Ni(jt(xe,ae+3100)<2500?[2,3,4,5,6,9]:[1,1,2,2,2,3,4]),1,46),!e&&Be(xe,ae).best>4&&b.sprites.push([xe,ae,0,Xn(19,D.levels),Ni(["#ffdeae","#d8d6ca","#aad5db","#f7f1e5"]),Mi()<.24?Ni(Ar):null])}if(D.k=="g"||D.k=="w"){if(!e)continue;let xe=new Ca(new to(D.p.map(([Ae,ot])=>new Pe(Ae,-ot)))),ae=Pn(xe,D.k=="g"?G:J,N);ae.custom=!0,ae.rotation.x=-tn/2,ae.position.y=-.046}if(D.k=="t"){let{x:xe,z:ae,u:Ae,v:ot,a:Je,d:Bt}=D;for(let nt=0;nt<Bt;nt+=24){let Mt=Xn(24,Bt-nt),vt=nt+Mt*.5;Nt(xe+Ve(Je)*vt,-.064,ae+Ge(Je)*vt,4.5,1,Mt+.18,12562071,Je,ne,0,0,Re)}for(let nt of[-1,1])Nt((xe+Ae)*.5+nt*.8*Ge(Je),-.025,(ae+ot)*.5-nt*.8*Ve(Je),.12,.06,Bt+.2,5196099,Je);for(let nt=.4;nt<Bt;nt+=1.15)Nt(xe+Ve(Je)*nt,-.042,ae+Ge(Je)*nt,2.5,.056,.24,6572348,Je,ke,0,0,Me)}if(D.k!="r"||D.d<9)continue;let{x:z,z:W,a:te,d:re,w:oe,n:Q}=D;for(let xe=re*.45;xe<re;xe+=22){let ae=Q=="Marine Drive"||Q.includes("Galle Face")?Ge(te)>0?-1:1:Ni([-1,1]),Ae=ae*(oe/2+2.1),ot=z+Ve(te)*xe+Ge(te)*Ae,Je=W+Ge(te)*xe-Ve(te)*Ae;if(Be(ot,Je).best<1.2)continue;if(e)if(Q=="Marine Drive"||Q.includes("Galle Face")||Mi()<.17)kh(ot,Je);else{Nt(ot,2.6,Je,.39,5.2,.39,7361601);for(let Mt=0;Mt<4;Mt++)Nt(ot+Mi()*3-1.5,5+Mi()*3,Je+Mi()*3-1.5,2.65,2.54,2.51,Ni([5801028,6523714,4354376]),0,ke,0,0,Io)}else{b.sprites.push([ot,Je,1,7+Mi()*3]);let Mt=ot-2.4*Ae*Ge(te),vt=Je+2.4*Ae*Ve(te);oe>=9&&Be(Mt,vt).best>4&&b.sprites.push([Mt,vt,0,2+Math.floor(Mi()*4),Ni(["#ece3ca","#c5d5d4","#e6b783"]),Ni(Ar)])}if(!e||oe<9)continue;let Bt=ot-2*Ae*Ge(te),nt=Je+2*Ae*Ve(te);if(!(Be(Bt,nt).best<1)&&(Nt(Bt,3.6,nt,.105,7.2,.105,5331297),Nt(Bt+ae*Ge(te),7.24,nt-ae*Ve(te),2.1,.13,.13,5001557,te),Nt(Bt+ae*2*Ge(te),7.22,nt-ae*2*Ve(te),.83,.19,.38,14869727,te),Q!=="Marine Drive"&&Mi()<.55&&Be(Bt-ae*4*Ge(te),nt+ae*4*Ve(te)).best>3)){let Mt=Bt-ae*2.8*Ge(te),vt=nt+ae*2.8*Ve(te);Nt(Mt,1.8,vt,3.25,3.72,8.5,15721166,te),Nt(Mt+ae*1.63*Ge(te),1.42,vt-ae*1.63*Ve(te),.12,2.8,7.94,3166301,te);let st=Pn(Z,Ni(H),N);st.scale.set(8.35,1.38,1),st.rotation.y=te+ae*tn/2,st.position.set(Mt+ae*1.72*Ge(te),3.28,vt-ae*1.72*Ve(te))}}}if(!e){tt.clear(),ue=[...Ie.values()].flatMap(D=>D.sprites||[]);return}Qn(b);for(let D=b.j*160;D<(b.j+1)*160;D+=10){let z=Fe(D+5);(Math.floor(z/160)==b.i||b.i==Ce-2&&z<b.i*160)&&Nt(z-550,-.115,D+5,1100,.16,10.08,16777215,0,Se)}for(let{k:D,x:z,z:W,u:te,v:re,a:oe,d:Q,w:xe,n:ae}of I){let Bt=function(nt,Mt,vt,st,wt=.11){Nt(Ae+nt*Ge(oe)+vt*Ve(oe),Je+.009,ot-nt*Ve(oe)+vt*Ge(oe),wt,.014,Mt,st,oe,ke,0,0,he)};if(D!="r")continue;let Ae=(z+te)/2,ot=(W+re)/2,Je=xe*.001;if(Nt(Ae,-.09,ot,xe+3,.154,Q+1,13090219,oe),Nt(Ae,Je,ot,xe,.1,Q+.75,16777215,oe,et,0,0,Co),!(xe<9)){for(let nt of[-1,1])if(Bt(nt*(xe/2-.32),Q,0,15646810,.16),xe>=14){Bt(nt*.13,Q,0,16773567);for(let Mt=1;Mt<Q-1;Mt+=7)Bt(nt*xe/4,2.8,Mt-Q/2,16777215)}if(xe>=9&&xe<14)for(let nt=1;nt<Q;nt+=6)Bt(0,2,nt-Q/2,16777215)}}let O={};for(let{k:D,p:z,levels:W,n:te}of I){let vt=function(st,wt,Zn,On){nt.v.push(Mt[st].x,wt,Mt[st].y),nt.u.push(ae?Zn*.25:Zn*.5,ae?On:On*.5),nt.c.push(...xe.toArray())};if(D!="b"||z.length<3)continue;let[re,oe]=z[0],Q=W*3.25,xe=new He(Ni([16773079,16774886,16776180,12571614,15643794,11061962,15654042]));if(Be(re,oe).best<-.4)continue;let ae=oe>-1800&&oe<5200&&It(re-Fe(oe))<265,Ae=Math.abs(Math.round(re*31+oe*19)),ot=[0,5,2,4,5,1,0][Ae%7],Je=ae&&It(re-Fe(oe))<85,Bt=Je&&W>=2&&Ae%13===0;Je&&!te&&W<3&&(Q=3.25*(2+(Ae%5===1?4:Ae%3))),Je&&!te&&Ae%23===1&&(Q=3.25*(9+Ae%7),ot=5),ot===4&&Q>10&&(ot=5),ae&&xe.lerp(new He(16776442),.58);let nt=O[ae?"front":"all"]??={v:[],c:[],u:[],material:ae?ei:Ne},Mt=z.map(([st,wt])=>new Pe(st,wt));for(let st=0;st<Mt.length;st++){let wt=(st+1)%Mt.length,Zn=Di(1,Math.round(Mt[st].distanceTo(Mt[wt])/3)),On=Math.round(Q/3.25);if(Je&&Zn>1){let un=Mt[st],me=Mt[wt],$e=un.distanceTo(me),it=oS(me.x-un.x,me.y-un.y),_t=(un.x+me.x)*.5,Pt=(un.y+me.y)*.5;if(It(Ge(it))>.68&&$e<65){Nt(_t,-.031,Pt,7.5,1,$e+.45,11380633,it,ke,0,0,he),Nt(_t,.14,Pt,.44,.28,$e,6250590,it,ke,0,0,Ze);for(let Ft=0;Ft<$e;Ft+=5.6)Nt(un.x+Ve(it)*Ft,1.61,un.y+Ge(it)*Ft,.56,3.22,.27,13946039,it,ke,0,0,Ze);if(Nt(_t,Q+.13,Pt,.79,.26,$e+.2,14801866,it,ke,0,0,Ze),!Bt&&(Nt(_t,3.22,Pt,1.85,.19,$e+.25,[7051674,13022609,14866114,10704704][Ae%4],it,ke,0,0,Ze),ot===0||ot===1))for(let Ft=2;Ft<Q/3.25;Ft++)Nt(_t,Ft*3.25,Pt,1.45,.22,$e,14999508,it,ke,0,0,Ze)}}if(ae&&Zn>1){for(let un=0;un<On;un++){let me=un*3.25,$e=me+3.25,it=un===0?[3,5,6,3,5][Ae%5]:ot;un>0&&ot===5&&un%4===0&&(it=2),Bt&&un===0&&($e=6.5,it=7,un++);let _t=(7-it)*.125+.0015,Pt=_t+.122;vt(st,me,0,_t),vt(st,$e,0,Pt),vt(wt,$e,Zn,Pt),vt(st,me,0,_t),vt(wt,$e,Zn,Pt),vt(wt,me,Zn,_t)}continue}if(ae){vt(st,0,.04,.255),vt(st,Q,.04,.26),vt(wt,Q,.05,.26),vt(st,0,.04,.255),vt(wt,Q,.05,.26),vt(wt,0,.05,.255);continue}vt(st,0,0,0),vt(st,Q,0,On),vt(wt,Q,Zn,On),vt(st,0,0,0),vt(wt,Q,Zn,On),vt(wt,0,Zn,0)}xe.multiplyScalar(.7);for(let st of Is.triangulateShape(Mt,[]))for(let wt of st)vt(wt,Q,0,0)}Ne.vertexColors=ei.vertexColors=!0,Ne.side=ei.side=wn;for(let{v:D,c:z,u:W,material:te}of Object.values(O)){let re=new sn;for(let[Q,xe,ae]of[["position",D,3],["color",z,3],["uv",W,2]])re.setAttribute(Q,new kt(xe,ae));re.computeVertexNormals();let oe=Pn(re,te,N);oe.custom=!0,oe.castShadow=oe.receiveShadow=!0}for(let{m:D,g:z,a:W}of tt.values()){let te=new Ns(z,D,W.length);W.forEach(([re,oe],Q)=>{te.setMatrixAt(Q,re),te.setColorAt(Q,new He(oe))}),te.castShadow=D===ke&&z!==he&&z!==Me&&z!==cn||D===pl,te.receiveShadow=D!==bt&&D!==Se&&D!==Dt,fl(te,z),N.add(te)}tt.clear(),N.traverse(D=>{D.updateMatrix(),D.matrixAutoUpdate=!1}),n.add(N)}function At(){Ye(),Te.length&&Xe(Te.shift()),_e.position.set(g,-.09,x),be.offset.set(g*110/1500,-x*110/1500)}let Et=new xn;n.add(Et);function Rt(b,I,N,O,D,z,W,te=ye,re=0){let oe=Pn(te,new ri({color:W,fog:!1}),Et);return oe.scale.set(O,D,z),oe.position.set(b,I,N),oe.rotation.z=re,oe}let Ht=new er(1,1,1,20),Ct=new io(1,22,16);Rt(437,112,-4083,8,224,8,4561011,Ht),Rt(437,280,-4083,1.8,142,1.8,14802124,Ht),Rt(437,236,-4083,23,29,23,15489698,Ct);for(let b=0;b<12;b++){let I=b*tn/6;Rt(437+16*Ve(I),235,-4083+16*Ge(I),6.7,24,10,14825344,Ct).rotation.set(.245,I,0,"YXZ")}for(let b of[222,245,253])Rt(437,b,-4083,24,2,24,16761490,Ht);for(let b of[-1160,-1087]){Rt(b,77,-4674,29,154,29,4944784,Ht);for(let I=8;I<155;I+=6)Rt(b,I,-4674,29.7,1.2,29.7,10861245,Ht)}for(let b of[-1,1])Rt(-994+b*38,90,-4015,44,180,44,6985124);Rt(110,114,-3188,46,228,38,7375506),Rt(60,99,-3175,32,206,33,6718862,ye,-.23);function qe(b,I,N){Rt(b,2,I,N,4,28,14930104),Rt(b,14,I,N,2,28,14662792);for(let O=-N/2+3;O<N/2;O+=5)for(let D of[-1,1])Rt(b+O,9,I+D*12,1.12,10,1.12,15719102,Ht);Rt(b,18,I,N*.74,8,22,10180678,new er(.36,1,1,4,1,!1,Math.PI/4))}qe(1473,-1578,60),qe(-1195,-4517,90);let Sn=new He;Et.children.forEach(b=>b.userData.tint=b.material.color.clone());let xt=new xn,En=new xn,Ui=new xn;n.add(xt),xt.add(En,Ui),E.scene.updateMatrixWorld(!0);let Rn=new Map,Qi=new Map;function qt(b,I,N){b.has(I)||b.set(I,[]),b.get(I).push(N)}E.scene.traverse(b=>{if(!b.isMesh)return;let I=b.geometry.clone().applyMatrix4(b.matrixWorld),N=b.material;if(Qt<2&&N.name==="91959a"&&I.index){let W=[[],[]],te=I.attributes.position,re=I.index.array,oe=Qt===0?.38:.37*.86;for(let Q=0;Q<re.length;Q+=3){let xe=re[Q],ae=te.getZ(xe),Ae=Qt===0?1.45:1.515*(ae>0?.68:.73),ot=jt(It(ae)-Ae,te.getY(xe)-oe)<oe*.8;W[Number(ot)].push(re[Q],re[Q+1],re[Q+2])}for(let Q=0;Q<2;Q++)W[Q].length&&qt(Q?Qi:Rn,N,I.clone().setIndex(W[Q]));return}I.computeBoundingBox();let O=I.boundingBox,D=O.getCenter(new F),z=Qt<2?["0f0f0f","121315"].includes(N.name):Qt===2?O.max.y<.66&&It(It(D.z)-.69)<.24:O.max.y<.54&&It(It(D.z)-1.02)<.09;qt(z?Qi:Rn,N,I)});for(let[b,I]of[[Rn,En],[Qi,Ui]])for(let[N,O]of b){let D=O.length>1?pm(O):O[0];if(D)Pn(D,N,I);else for(let z of O)Pn(z,N,I)}xt.traverse(b=>{b.isMesh&&(b.castShadow=!0,b.receiveShadow=!0)}),Qt==3&&br("WP  ABJ  0427","#ffc331","#151922",0,.605,1.389,.495,.136,0,En);let qn=new An({transparent:!0,depthWrite:!1,map:de(64,64,b=>{let I=b.createRadialGradient(32,32,6,32,32,32);I.addColorStop(0,"#080a16cc"),I.addColorStop(1,"#080a1600"),b.fillStyle=I,b.fillRect(0,0,64,64)})});function Fn(b,I,N){let O=Pn(new Ii(I,N),qn,b);O.rotation.x=-tn/2,O.position.y=.05}Fn(xt,Qt==2?1.35:3.4,Qt<2?6:3.4);let hn=[],gn=[];for(let b=0;b<5;b++){let I=new xn;if(e){let{position:N,normal:O,tint:D,index:z}=Vm(["sedan","suv","minivan","van","bus"][b],3,"whole"),W=new sn,te=new He([15526364,1472140,15381817,9645088,12331045][b]).toArray(),re=[],oe=[];for(let Q=0;Q<D.length;Q+=4)for(let xe=0;xe<3;xe++)re.push(D[Q+3]?te[xe]:(D[Q+xe]/255)**2),oe.push(O[Q+xe]/127);W.setIndex(new Wt(z,1)),W.setAttribute("position",new Wt(N,3)),W.setAttribute("color",new kt(re,3)),W.setAttribute("normal",new kt(oe,3)),Pn(W,new ri({vertexColors:!0}),I).castShadow=!0,Fn(I,3.4,b===4?13:6)}gn.push(I)}for(let b=0;b<16;b++){let I=gn[b%5].clone();I.visible=!1,n.add(I),hn.push({m:I,slot:b})}let Hs=[],es=gn.map(b=>b.children[0]?.geometry);if(e){let b=new Worker("nearby.js");b.onmessage=({data:{i:I,position:N,normal:O,colors:D,index:z}})=>{let W=new sn;W.setIndex(new Wt(z,1)),W.setAttribute("position",new Wt(N,3)),W.setAttribute("normal",new Wt(O,3,!0)),W.setAttribute("color",new Wt(D,3,!0)),Hs[I]=W,I<4?b.postMessage(I+1):b.terminate()},b.postMessage(0)}let Ed=e?Array.from({length:14},(b,I)=>{let N=gn[I%4].clone();return N.visible=!1,n.add(N),N}):[],Fi=new Ns(ye,ke,1800),Do=new Zt,Xm=new He;Fi.frustumCulled=!1,Fi.castShadow=Fi.receiveShadow=!0,e&&n.add(Fi);let wr=[],ml=[],No=[],Uo=[],Yn=[],Rd=0,Cd=b=>{let I=(T+(It(Ve(b))>.71?10:0))%20;return I<8?2:I<10?1:0};function qm(){ml=[],No=[],Uo=[];let b=new Map;for(let I of Y)for(let[N,O]of[[I.x,I.z],[I.u,I.v]]){let D=N+","+O;b.has(D)||b.set(D,[]),b.get(D).push(I)}for(let I of b.values()){if(I.length<3||!I.some(W=>W.w>=10))continue;let N=I[0],O=I.some(W=>W!==N&&(W.x===N.x&&W.z===N.z||W.u===N.x&&W.v===N.z)),D=O?N.x:N.u,z=O?N.z:N.v;jt(g-D,x-z)>190||No.some(W=>jt(W.X-D,W.Z-z)<30)||No.push({X:D,Z:z,list:I})}for(let I of Y.filter(N=>N.d>17&&N.w>=8).sort((N,O)=>jt(N.x-g,N.z-x)-jt(O.x-g,O.z-x))){if(jt(I.x-g,I.z-x)>170)break;let N=I.i%2?1:-1,O=I.w/2+1.1;for(let te of[-1,1])ml.length<28&&ml.push({t:I,n:te,q:O});let D=N*(O+1.8),z=I.x+Ve(I.a)*I.d*.48+Ge(I.a)*D,W=I.z+Ge(I.a)*I.d*.48-Ve(I.a)*D;Uo.length<14&&Be(z,W).best>1.2&&!(I.n==="Marine Drive"&&z<I.x+Ve(I.a)*I.d*.48)&&Uo.push({X:z,Z:W,t:I})}}function Ym(){T>=Rd&&(qm(),Rd=T+1.2);let b=0;wr=[];function I(N,O,D,z,W,te,re,oe,Q=0){!e||b>=1800||(Do.position.set(N,O,D),Do.scale.set(z,W,te),Do.rotation.set(Q,re,0,"YXZ"),Do.updateMatrix(),Fi.setMatrixAt(b,Do.matrix),Fi.setColorAt(b++,Xm.set(oe)))}for(let N=0;N<Ed.length;N++){let O=Ed[N],D=Uo[N];O.visible=!!D&&jt(D.X-g,D.Z-x)<hi.props,O.visible&&(O.position.set(D.X,.035,D.Z),O.rotation.y=D.t.a,O.children[1].visible=jt(D.X-g,D.Z-x)<70)}if(!e)for(let{X:N,Z:O,t:D}of Uo)wr.push([N,O,2,-1,"#777",D.i]);for(let{t:N,n:O,q:D}of ml){if(jt(N.x-g,N.z-x)>hi.props+N.d)continue;let z=N.a,W=3+(N.d-6)*(.5+.5*Ve(T*2.55/(N.d-6)+N.id+O)),te=N.x+W*Ve(z)+O*D*Ge(z),re=N.z+W*Ge(z)-O*D*Ve(z),oe=["#cf5340","#f1bc4c","#317989","#eee2d7"][N.i%4],Q=.47*Ve(T*5+N.i);wr.push([te,re,5,Q,oe]),I(te,1.15,re,.44,.65,.27,z,oe),I(te,1.62,re,.25,.29,.26,z,9983795),I(te,1.77,re,.27,.11,.29,z,2365978);for(let xe of[-1,1])I(te+xe*.11*Ge(z)+xe*Q*.35*Ve(z),.43,re-xe*.11*Ve(z)+xe*Q*.35*Ge(z),.155,.85,.19,z,2175304,-xe*Q),I(te+xe*.27*Ge(z),1.11,re-xe*.27*Ve(z),.12,.6,.15,z,9785651,xe*Q)}for(let{X:N,Z:O,list:D}of No)for(let z of D){let W=z.a+(N===z.x&&O===z.z?tn:0),te=N-6*Ve(W)+(z.w/2+.5)*Ge(W),re=O-6*Ge(W)-(z.w/2+.5)*Ve(W),oe=Cd(W);wr.push([te,re,6,oe]),I(te,2,re,.12,4,.12,W,3225408),I(te,3.7,re,.55,1.38,.32,W,1515047);for(let Q=0;Q<3;Q++)I(te-.18*Ve(W),4.12-Q*.42,re-.18*Ge(W),.32,.32,.06,W,Q==oe?[16720932,16759061,2485878][Q]:3752004);for(let Q=-3;Q<=3;Q++)I(N-8*Ve(W)+Q*.86*Ge(W),.038,O-8*Ge(W)-Q*.86*Ve(W),.48,.012,2.5,W,15196362)}if(le.length&&(!Yn.length||T>Yn.end)){Yn=[le.reduce((O,D)=>jt(O.x-g,O.z-x)<jt(D.x-g,D.z-x)?O:D)],Yn.start=T;for(let O of[!0,!1])for(let D=0;D<40;D++){let z=O?Yn[0]:Yn.at(-1),W=le.find(te=>!Yn.includes(te)&&(O?te.u===z.x&&te.v===z.z:te.x===z.u&&te.z===z.v));if(!W)break;O?Yn.unshift(W):Yn.push(W)}Yn.end=T+6+Yn.reduce((O,D)=>O+D.d,0)/17}if(Yn.length)for(let N=0;N<5;N++){let O=(T-Yn.start)*17-N*15;if(!(O<0))for(let D of Yn){if(O>D.d){O-=D.d;continue}let z=D.a,W=D.x+O*Ve(z),te=D.z+O*Ge(z);wr.push([W,te,7,z]),I(W,1.98,te,3,3.07,14.72,z,9251110),I(W,3.59,te,3.05,.21,14.9,z,11250591),I(W,2.47,te,3.04,1.15,14.78,z,16242580);for(let re=-6;re<=6;re+=1.5)I(W+re*Ve(z),2.5,te+re*Ge(z),3.08,.88,1.2,z,2309448);for(let re of[-5,5])I(W+re*Ve(z),.36,te+re*Ge(z),2.3,.7,2.6,z,1909028);break}}Fi.count=b,Fi.instanceMatrix.needsUpdate=!0,Fi.instanceColor&&(Fi.instanceColor.needsUpdate=!0)}function Zm(b){for(let I of hn){let{m:N,slot:O}=I;if(!I.t||jt(N.position.x-g,N.position.z-x)>220){if(T<(I.retry||0))continue;I.retry=T+.5;let re=Y.filter(Q=>Q.w>=9&&Q.d>10&&jt(g-Q.x,x-Q.z)>27&&jt(g-Q.x,x-Q.z)<185),oe=Ni(re);if(!oe||hn.some(Q=>Q.t===oe))continue;I.t=oe,I.dir=oe.one=="yes"?1:Ni([1,-1]),I.f=oe.d*.5}let{t:D,dir:z}=I;if(!No.some(re=>re.list.includes(D)&&(z>0?re.X===D.u&&re.Z===D.v:re.X===D.x&&re.Z===D.z)&&Cd(D.a)!==2&&(z>0?D.d-I.f:I.f)<Xn(D.d*.65,O%5===4?16:11))&&(jt(N.position.x-g,N.position.z-x)>(O%5===4?8:5)||!N.visible||(N.position.x-g)*Ve(D.a)*z+(N.position.z-x)*Ge(D.a)*z>0)&&(I.f+=z*b*(O%5===4?7:10)),I.f>D.d||I.f<0){let re=z>0?D.u:D.x,oe=z>0?D.v:D.z,Q=null,xe=-2;for(let{t:ae}of zt.search({minX:re,minY:oe,maxX:re,maxY:oe})){if(ae===D||ae.w<8)continue;let Ae=ae.x===re&&ae.z===oe?1:ae.u===re&&ae.v===oe&&ae.one!="yes"?-1:0;if(!Ae)continue;let ot=Ge(ae.a-D.a)*z*Ae+(D.n===ae.n?.3:0);ot>xe&&(xe=ot,Q=ae,I.dir=Ae)}if(!Q){I.t=null,N.visible=!1;continue}I.t=D=Q,z=I.dir,I.f=z>0?0:D.d}let te=z*Xn(2.4,D.w/4);if(N.position.set(D.x+Ve(D.a)*I.f+te*Ge(D.a),.025,D.z+Ge(D.a)*I.f-te*Ve(D.a)),N.rotation.y=D.a+(z<0?tn:0),N.visible=!0,e){let re=O%5,oe=jt(g-N.position.x,x-N.position.z),Q=Hs[re]&&oe<hi.traffic+(I.close?4:0);I.close=!!Q,N.children[0].geometry=Q?Hs[re]:es[re],N.children[1].visible=oe<75}}}function Id(){C||(C=Jd(new AudioContext)),w=!w,C.enable(!w),We("#sound").setAttribute("aria-pressed",String(!w)),We("#wave").setAttribute("d",w?"M17 10L22 15M22 10L17 15":"M17 9Q20 12 17 15M20 6Q25 12 20 18")}let Tr=We("dialog");function Fo(){We("#bench").textContent=ko>2?Ms+" FPS \xB7 "+Vh():"Measuring frame time\u2026",bi.stop(),S=!0,A={},C?.enable(!1),Tr.showModal()}Tr.onclose=()=>{S=!1,Bo=0,Oo=Ss=performance.now(),ve.reset(Ss),w||C?.enable(!0)},document.addEventListener("visibilitychange",()=>{document.hidden&&!S&&pe&&Fo()}),We("#pause").onclick=Fo,We("#resume").onclick=()=>Tr.close(),We("#reset").onclick=()=>{if(jt(g-m[1],x-m[2])>220){location.reload();return}ie(),Tr.close()},We("#cam").onclick=()=>{_=(_+1)%3,We("#cam").title=["Chase","Wide chase","Cockpit"][_]},We("#sound").onclick=Id,onkeydown=b=>{S||(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(b.code)&&b.preventDefault(),j(),A[b.code]=1,!b.repeat&&((b.code=="Escape"||b.code=="KeyP")&&(b.preventDefault(),Fo()),b.code=="KeyF"&&Ld(),b.code=="KeyR"&&ie(),b.code=="KeyC"&&We("#cam").click(),b.code=="KeyM"&&Id()))},onkeyup=b=>{j(),delete A[b.code]},onblur=()=>{A={},!S&&pe&&Fo()};for(let b of document.querySelectorAll("[data-key]"))b.onpointerdown=I=>{j(),b.setPointerCapture(I.pointerId),A[b.dataset.key]=1},b.onlostpointercapture=()=>{j(),delete A[b.dataset.key]};We("#change").onclick=()=>location.reload(),We("#mode").textContent=c+" \xB7 "+m[0]+" \xB7 "+(e?"3D":"Lightweight");let Pd=Bh.map(([b])=>{let I=new Image;return I.src=b+"Rear.webp",I}),zh=new Map;function Km(b,I){let N=b+I;if(!zh.has(N)){let O=document.createElement("canvas");O.width=160,O.height=48*I;let D=O.getContext("2d");D.fillStyle=b,D.fillRect(0,0,160,48*I),ee[1]&&(D.globalAlpha=.32,D.drawImage(ee[1],0,0,160,48*I),D.globalAlpha=1),D.fillStyle="#1112",D.fillRect(126,0,34,48*I);for(let z=0;z<I;z++)for(let W=0;W<4;W++){let te=13+32*W,re=48*z+7;D.fillStyle="#26384b",D.fillRect(te,re,26,32),D.fillStyle="#7fa2af",D.fillRect(te+2,re+3,22,19),D.fillStyle="#a3c3cd",D.fillRect(te+2,re+4,22,7),D.fillStyle="#516677",D.fillRect(te+12,re,2,31),D.fillStyle="#0003",D.fillRect(te-2,re+32,30,3)}if(gt.image)for(let z=0;z<I;z++){let W=z===I-1?3:b.charCodeAt(2)%3;D.drawImage(gt.image,0,W*256,1024,256,0,z*48,160,48)}zh.set(N,O)}return zh.get(N)}let gl=document.createElement("canvas");if(gl.width=260,gl.height=380,!e){let b=gl.getContext("2d");b.translate(130,95),b.fillStyle="#755439",b.fillRect(-5,0,10,285);for(let I=0;I<17;I++){let N=I%2?1:-1;b.save(),b.scale(N,1),b.rotate(I%8*.246-.92);let O=78+25*Ve(I*3);b.fillStyle=["#1e5e36","#478b3e","#629b39"][I%3],b.beginPath(),b.moveTo(0,0),b.quadraticCurveTo(O*.6,-38,O,39),b.quadraticCurveTo(O*.58,-7,0,0),b.fill();for(let D=1;D<9;D++){let z=D/10;b.fillRect(O*z,62*z*z-25*z,2,11*(1-z))}b.restore()}}let Hh,cS;function Jm(){let b=We("#view").getContext("2d",{alpha:!1,desynchronized:!0}),I=innerWidth,N=innerHeight,O=N/(2*Math.tan(B.fov*tn/360)),D=N*(.345+P.pitch*.18),z=Ge(v),W=Ve(v),te=B.height,re=B.distance,oe=g+W*re,Q=x+z*re;b.setTransform(b.canvas.width/I,0,0,b.canvas.height/N,0,0);let xe=O*tn*2,ae=(v/tn/2%1+1)%1*xe;for(let me=-1;me<=1;me++){let $e=ae+me*xe,it=Di(0,$e),_t=Xn(I,$e+xe);_t>it&&b.drawImage(X.image,(it-$e)/xe*X.image.width,X.image.height*(.5-D*2/xe),(_t-it)/xe*X.image.width,D*2/xe*X.image.height,it,0,_t-it+.4,D+1)}function Ae(me,$e,it,_t,Pt){b.fillStyle=Pt,b.fillRect(me,$e,it,_t)}if(!Hh){let me=document.createElement("canvas");me.width=256,me.height=128;let $e=me.getContext("2d");$e.fillStyle="#545b62",$e.fillRect(0,0,256,128),$e.globalAlpha=.6,$e.drawImage(ze.image,0,0,256,128),Hh=b.createPattern(me,"repeat")}Ae(0,D,I,N,"#99ad70");function ot(me,$e){return[(me-oe)*z-($e-Q)*W,(oe-me)*W+(Q-$e)*z]}function Je(me,$e){let it=me.map(Pt=>ot(...Pt)),_t=[];for(let Pt=0;Pt<it.length;Pt++){let[Ft,en]=it[Pt],[pt,ts]=it[(Pt+1)%it.length];en>=.6&&_t.push([Ft,en]),en>=.6!=ts>=.6&&_t.push([Ft+(pt-Ft)*(.6-en)/(ts-en),.6])}if(_t.length){b.fillStyle=$e,b.beginPath();for(let[Pt,Ft]of _t)b.lineTo(I/2+Pt*O/Ft,D+te*O/Ft);b.closePath(),b.fill()}}if(Fe(x)>g-500)for(let me=Math.floor(x/10)*10-260;me<x+260;me+=10)Je([[Fe(me)+4,me],[-9e3,me],[-9e3,me+10],[Fe(me+10)+4,me+10]],"#19a9bc");for(let me of fe)Je(me.p,me.k=="g"?"#689948":"#28969f");for(let me of le)for(let $e of[-1,1])Je([[me.x+$e,me.z],[me.x+$e+.16,me.z],[me.u+$e+.16,me.v],[me.u+$e,me.v]],"#544739");for(let me of Y){let Pt=function(Ft,en,pt,ts,tg){let Ml=(Xd,qd)=>[me.x+it*Xd+_t*qd,me.z-_t*Xd+it*qd];Je([Ml(en-Ft/2,pt),Ml(en+Ft/2,pt),Ml(en+Ft/2,pt+ts),Ml(en-Ft/2,pt+ts)],tg)},$e=(oe-me.x)*W+(Q-me.z)*z;if($e<-me.d-12||$e>164+me.d||It((oe-me.x)*z-(Q-me.z)*W)>Di(0,$e)*I/O*.5+2*me.d+16||Xn(me.z,me.v)>x+260||Di(me.z,me.v)<x-260||Xn(me.x,me.u)>g+260||Di(me.x,me.u)<g-260)continue;let it=Ge(me.a),_t=Ve(me.a);if(Pt(me.w+3,0,0,me.d,"#cfbfa5"),Pt(me.w,0,-.35,me.d+.7,$e<45?Hh:"#575d61"),me.w>8){for(let Ft of[-1,1])if(Pt(.13,Ft*(me.w/2-.3),0,me.d,"#ffd259"),Pt(.09,Ft*.12,0,me.d,"#fff4ce"),me.w>12)for(let en=0;en<me.d;en+=7)Pt(.13,Ft*me.w*.25,en,Xn(3,me.d-en),"#fff")}}let Bt=[];function nt([me,$e,it,_t,Pt,Ft]){let[en,pt]=ot(me,$e);pt>1&&pt<(it>=3&&it<5?2900:180)&&It(en)<pt*I/O*.5+12&&Bt.push([pt,I/2+en*O/pt,it,_t,Pt,Ft])}wr.forEach(nt);for(let me of ue)It(me[0]-g)<195&&It(me[1]-x)<195&&nt(me);nt([437,-4083,3,350]),nt([-1160,-4674,4,154]),nt([-1087,-4674,4,154]),hn.forEach(({m:me,dir:$e},it)=>me.visible&&nt([me.position.x,me.position.z,2,Ge(me.rotation.y-v)>0?1:-1,["#ecc457","#b93333","#dfe2e3","#2d76a7"][it%4],it]));for(let[me,$e,it,_t,Pt,Ft]of Bt.sort((en,pt)=>pt[0]-en[0])){let en=O/me;if(b.save(),b.translate($e,D+te*en),b.scale(en,en),b.globalAlpha=it>=3?cl(1-me/3400,.15,1):cl((185-me)/105,.07,1),!it)b.drawImage(Km(Pt,_t),-5,-_t*3,10,_t*3),Ft&&b.drawImage((H[Ar.indexOf(Ft)]||Ke[Ue.findIndex(pt=>pt[0]===Ft)]).map.image,-5,-4.4,10,2.15);else if(it==1)b.fillStyle="#15223944",b.beginPath(),b.ellipse(2.4,0,3.8,.27,-.045,0,tn*2),b.fill(),b.drawImage(gl,-4.2,-_t-2.6,8.4,_t+2.6);else if(it===5){Ae(-.22,-1.44,.44,.7,Pt),Ae(-.14,-1.76,.28,.34,"#81462d"),Ae(-.15,-1.81,.3,.12,"#202029");for(let pt of[-1,1])Ae(pt*(.12+_t*.13)-.075,-.78,.15,.79,"#213145")}else if(it===6){Ae(-.06,-4,.12,4,"#32373a"),Ae(-.3,-4.42,.6,1.45,"#171a20");for(let pt=0;pt<3;pt++)b.fillStyle=pt===_t?["#ff2929","#ffc01c","#19ff78"][pt]:"#383838",b.beginPath(),b.arc(0,-4.18+pt*.45,.177,0,7),b.fill()}else if(it===7){let pt=3+12*It(Ve(_t-v));Ae(-pt/2,-3.58,pt,3.15,"#943326"),Ae(-pt/2,-3,pt,1.18,"#f1cf91");for(let ts=0;ts<7;ts++)Ae(-pt/2+(ts+.1)*pt/7,-2.9,pt*.115,.93,"#273944");Ae(-pt/2,-.49,pt,.41,"#262629")}else if(it==3)Ae(-8,-282,16,282,"#42a385"),Ae(-2,-350,4,90,"#c6cccc"),b.fillStyle="#e75094",b.beginPath(),b.ellipse(0,-237,25,30,0,0,7),b.fill(),Ae(-24,-248,48,4,"#ffbc7c");else if(it==4){Ae(-29,-154,58,154,"#486998");for(let pt=0;pt<40;pt++)Ae(-29,-154+3.85*pt,58,1,"#92aaba")}else if(_t<0&&Pd[Ft%2].naturalWidth)b.drawImage(Pd[Ft%2],-1,-1.65,2,1.65);else{Ae(-1,-.32,2,.32,"#242734"),Ae(-1,-1,2,.78,Pt),Ae(-.8,-1.55,1.6,.64,Pt),Ae(-.73,-1.48,1.46,.48,"#283644");for(let pt of[-.9,.5])Ae(pt,-.84,.4,.18,_t==1?"#fff":"#ff3322")}b.restore()}let Mt=b.createLinearGradient(0,D-55,0,D+75);if(Mt.addColorStop(0,"#e5f7ff00"),Mt.addColorStop(.42,"#d5efff9a"),Mt.addColorStop(1,"#ffffff00"),Ae(0,D-55,I,130,Mt),_!==2&&L.naturalWidth){let me=N*(_?.225:.32),$e=me*L.naturalWidth/L.naturalHeight;b.save(),b.translate(I/2,N*.87),b.rotate(-P.bank),b.fillStyle="#10102195",b.beginPath(),b.ellipse(0,-me*.028,$e*.61,me*.086,0,0,7),b.fill(),b.drawImage(L,-$e/2,-me,$e,me),b.restore()}let vt=matchMedia("(pointer:coarse),(max-width:900px)").matches,st=vt?67:86,wt=N-st-(vt?125:34),Zn=30+st,On=I-Zn;b.save();function un(me,$e,it=0,_t=tn*2){b.beginPath(),b.arc(me,wt,$e,it,_t)}un(Zn,st),b.clip(),b.drawImage(_l,30,wt-st,st*2,st*2),b.strokeStyle="#fff",b.lineWidth=7,b.stroke(),b.restore(),b.save(),un(On,st),b.fillStyle="#0d1c2dee",b.fill(),b.strokeStyle="#596573",b.lineWidth=7,b.lineCap="round",un(On,st-10,tn*.75,tn*2.25),b.stroke(),b.strokeStyle="#ffd047",un(On,st-10,tn*.75,tn*(.75+1.5*It(p)/h+.002)),b.stroke(),b.fillStyle="white",b.textAlign="center",b.font="bold italic "+st*.68+"px Arial",b.fillText(Math.round(It(p)*3.6),On,wt+6),b.font="bold 13px Arial",b.fillText("KM/H",On,wt+25),Ae(On-17,wt+st*.44,34,22,"#ffd047"),b.fillStyle="#102030",b.fillText(Gh,On,wt+st*.44+16),b.restore()}function Ld(){let b=We("#perf");b.hidden=!b.hidden,b.hidden||(b.textContent=ko>2?Ms+" FPS \xB7 "+Vh():"Measuring frame time\u2026"),We("#fps").textContent=b.hidden?"Show performance":"Hide performance"}We("#fps").onclick=()=>{Ld(),Tr.close()};let Oo=0,Bo=0,Ms=0,xl=new Float32Array(240),ko=0,Dd=0,Nd=0;function Vh(){let b=xl.slice(0,Math.min(ko,xl.length)).sort();return"P95 "+Math.round(b[Math.max(0,Math.ceil(b.length*.95)-1)]||0)+" ms \xB7 "+(e?Dd+" draws \xB7 "+Math.round(Nd/1e3)+"k triangles":"Canvas")}let Ss=performance.now(),Ud=-1,hS=0,uS=0,_l=e?We("#map"):document.createElement("canvas");_l.width=_l.height=380;let Ut=_l.getContext("2d",{alpha:!1,willReadFrequently:!0}),Fd=1/0,Od=1/0,Bd=1/0,kd=-1,Gh="";if(!e)for(let b of["#shade","#map",".meter"])We(b).style.display="none";function $m(){let b=Math.round(It(p)*3.6),I=p<-.1?"R":p>.1?"D":"N";if(e&&b!==kd&&(We("#speed").textContent=b,We("#bar").setAttribute("stroke-dasharray",1+It(p)*258/h+" 346"),kd=b),I!==Gh&&(e&&(We("#gear").textContent=I),Gh=I),jt(g-Fd,x-Od)<1.1&&It(d-Bd)<.025)return;Fd=g,Od=x,Bd=d;let N=Be(g,x).R?.n||m[0];We("#name").textContent!==N&&(We("#name").textContent=N),Ut.save(),Ut.fillStyle="#283c46",Ut.fillRect(0,0,380,380),Ut.translate(190,190),Ut.rotate(d),Ut.scale(1.23,1.23),Ut.translate(-g,-x),Ut.fillStyle="#168bae",Ut.beginPath(),Ut.moveTo(g-1300,x-350);for(let D=x-350;D<=x+350;D+=10)Ut.lineTo(Fe(D),D);Ut.lineTo(g-1300,x+350),Ut.fill();let O=Be(g,x).R?.n;Ut.lineCap="round";for(let D of Y)It(D.x-g)>250||It(D.z-x)>250||(Ut.strokeStyle=D.n===O?"#ffd344":"#93a4a9",Ut.lineWidth=D.w,Ut.beginPath(),Ut.moveTo(D.x,D.z),Ut.lineTo(D.u,D.v),Ut.stroke());Ut.restore(),Ut.fillStyle="white",Ut.strokeStyle="#13202e",Ut.lineWidth=6,Ut.beginPath(),Ut.moveTo(190,155),Ut.lineTo(215,216),Ut.lineTo(190,205),Ut.lineTo(165,216),Ut.closePath(),Ut.fill(),Ut.stroke()}let Er=document.createElement("canvas");Er.style.cssText="position:fixed;pointer-events:none;bottom:0;left:0;width:100%;height:34%;display:none",We("#shade").before(Er),Er.width=1440,Er.height=330;let jm=Er.getContext("2d"),zd="";function Qm(){let b=_===2;if(xt.visible=!b,Er.style.display=b?"block":"none",!b)return;let I=Math.round(It(p)*3.6),N=[I,Math.round(y*24),M.gear,Math.sign(p)].join();if(zd===N)return;zd=N;let O=jm;O.clearRect(0,0,1440,330);function D(oe,Q,xe){O.lineCap="round",O.strokeStyle=xe,O.lineWidth=Q,O.beginPath();for(let[ae,Ae]of oe)O.lineTo(ae,Ae);O.stroke()}function z(oe,Q,xe,ae,Ae,ot){O.beginPath(),O.roundRect(oe,Q,xe,ae,Ae),O.fillStyle=ot,O.fill()}function W(oe,Q,xe,ae,Ae){O.fillStyle=Ae,O.textAlign="center",O.font="bold "+ae+"px Arial",O.fillText(oe,Q,xe)}let te=["#77c9ff","#ff7359","#65e9fb","#ffce64"][Qt],re=O.createLinearGradient(0,115,0,315);if(re.addColorStop(0,"#53616b"),re.addColorStop(.12,"#21272d"),re.addColorStop(1,"#090c11"),Qt<2){z(-140,125,1720,320,158,re),D([[0,185],[480,205],[1250,205],[1440,184]],5,"#9da4a6");for(let oe of[-1,1])D([[720+oe*580,170],[720+oe*714,0]],52,"#252b34");z(380,160,160,91,14,"#16191d");for(let oe=0;oe<6;oe++)D([[390,173+oe*12],[530,173+oe*12]],4,"#616974")}else{Qt===3&&(z(-10,188,1470,202,55,"#941f18"),D([[5,177],[1435,177]],23,"#202226"));for(let oe of[-1,1])D([[720,318],[720+oe*260,220],[720+oe*386,223]],26,"#202226"),D([[720+oe*280,220],[720+oe*352,75]],10,"#404550"),z(720+oe*370-68,25,136,72,31,"#151a23"),z(720+oe*370-61,32,122,58,25,"#85a4b3"),D([[720+oe*315,220],[720+oe*406,221]],37,"#101215")}z(574,126,292,177,50,re),z(587,141,266,136,41,"#0b131b"),W(I,702,218,69,"white"),W("KM/H",701,247,15,te),W(p<0?"R":I?"D"+M.gear:"N",796,215,25,te),Qt<2&&(O.save(),O.translate(720,320),O.rotate(-y*1.1),O.beginPath(),O.arc(0,0,212,0,tn*2),O.strokeStyle="#10141a",O.lineWidth=38,O.stroke(),D([[-202,-18],[0,9],[202,-18]],40,"#2d343b"),z(-82,-52,164,112,38,"#15191d"),W(Qt?"SUZUKI":"KIA",0,-12,21,"#dbdfe3"),O.restore())}let bi=$d({pause:()=>S?Tr.close():Fo(),paused:()=>S,camera:()=>We("#cam").click(),reset:ie});function eg(b){V=g,K=x,se=d,q=v;let I=p;T+=b,++$%2===0&&Zm(b*2);let N=A.KeyW||A.ArrowUp||bi.gas,O=A.KeyS||A.ArrowDown||bi.brake,D=(A.KeyA||A.ArrowLeft||0)-(A.KeyD||A.ArrowRight||0),z=jd(M,b,p,y,N,O,D||bi.steer,A.Space||bi.hand,h,u,f,Qt);p=z.v,y=z.turn,d+=z.rate*b;let W=g-Ve(d-M.slip)*p*b,te=x-Ge(d-M.slip)*p*b,re=Be(W,te);if(!re.R||re.best>4)bi.hit(p),p*=-.28,d+=Math.sign(y||1)*b*.9;else if(re.best>.52){let oe=W-re.X,Q=te-re.Z,xe=(re.best-.49)/jt(oe,Q);g=W-oe*xe,x=te-Q*xe,p*=Math.exp(-b*4)}else g=W,x=te;for(let oe of hn)if(oe.m.visible){let Q=g-oe.m.position.x,xe=x-oe.m.position.z,ae=oe.m.rotation.y;It(Q*Ge(ae)-xe*Ve(ae))<(Qt==2?1.17:1.64)&&It(Q*Ve(ae)+xe*Ge(ae))<(oe.slot%5==4?5.7:3.5)&&(Q*Ve(d)+xe*Ge(d))*p>0&&(g+=Ve(d)*p*b,x+=Ge(d)*p*b,bi.hit(p),p*=-.28)}Zd(P,b,p,(p-I)/b,z.rate,O||A.Space||bi.hand?0:N,Qt),v+=(d-v)*(1-Math.exp(-b*(_===2?24:8))),C&&!w&&$%4===0&&C.update(Qt,p,h,M,P.load,_)}for(;Te.length;){let b=performance.now()+6;do At();while(Te.length&&performance.now()<b);Te.length&&e&&await new Promise(I=>requestAnimationFrame(I))}let Wh=0,Hd=99,Vd=-1,Xh=0,yl=0,Rr=0,zo=!1,vl=We("#quality"),Cr=e;Cr&&(vl.textContent="Graphics \xB7 Full"),vl.hidden=!e;function Gd(){zo=!1,t.shadowMap.enabled=!0,n.fog.density=.00415,Object.assign(hi,{mid:320,props:155,traffic:22}),yl=Rr=0,Wh=0}vl.onclick=()=>{Cr=!Cr,vl.textContent=Cr?"Graphics \xB7 Full":"Graphics \xB7 Auto",Gd(),o=r,a(),ko=0};function Wd(b){let I=performance.now();if(requestAnimationFrame(Wd),document.hidden)return;let N=j();if(bi.read(),S)return;b>Ss&&(xl[ko++%xl.length]=b-Ss),Ss=b,De.value=T,bi.feedback(b,It(p)/h,M.delay>0,It(M.slip)>.09),It(p)>1&&!We("#hint").style.opacity&&(We("#hint").style.opacity=0);let O=V+(g-V)*N,D=K+(x-K)*N,z=q+(v-q)*N;if(xt.position.set(O,.014,D),xt.rotation.y=se+(d-se)*N,En.rotation.set(P.pitch,0,P.bank,"YXZ"),En.position.y=P.lift,Ui.rotation.z=Qt===2?P.bank:0,xt.visible=_!==2,At(),Ym(),Qm(),B=Kh(P,_,Qt),It(s.fov-B.fov)>.01&&(s.fov=B.fov,s.updateProjectionMatrix()),s.position.set(O+B.distance*Ve(z),B.height,D+B.distance*Ge(z)),s.lookAt(O-8*Ve(z),B.aim,D-8*Ge(z)),s.rotateZ(P.bank*(_===2?.22:.05)),e&&(T>=Wh||It(Hd-v)>.08||Vd!==_)&&(dl(),Wh=T+.1,Hd=v,Vd=_),ce.target.position.set(g,0,x),ce.position.set(g-45,62,x+28),T-Ud>.125&&($m(),Ud=T,e))for(let W of Et.children){let te=jt(W.position.x-g,W.position.z-x);W.visible=te<2950,W.visible&&W.material.color.copy(W.userData.tint).lerp(n.fog.color,Xn(.86,te/3e3))}if(b-Oo>=1e3){Ms=Math.round(Bo*1e3/(b-Oo));let W=Math.round(Xh/Di(1,Bo));Xh=0,Bo=0,Oo=b,We("#perf").hidden||(We("#perf").textContent=Ms+" FPS  \xB7  "+W+" ms JS  \xB7  "+ct.downloads+" map files  \xB7  "+Vh()),e&&!Cr&&(yl=Ms<20&&o<=.74?yl+1:0,Rr=Ms>48?Rr+1:0,yl>=2&&!zo?(zo=!0,t.shadowMap.enabled=!1,n.fog.density=.006,Object.assign(hi,{mid:270,props:116,traffic:14}),o=.62,a()):zo&&Rr>=6?(Gd(),o=Xn(r,.78),a()):!zo&&Rr>=6&&o<r&&(o=Xn(r,o+.1),a(),Rr=0)),!Cr&&Ms>0&&Ms<31&&o>(e?.74:.51)&&(o=Di(e?.7:.5,o*.78),a())}Bo++,t.render(n,s),e&&(Dd=t.info.render.calls,Nd=t.info.render.triangles),Xh+=performance.now()-I}Oo=Ss=performance.now(),ve.reset(Ss),pe=!0,setInterval(()=>{!S&&!document.hidden&&(j(),bi.read())},1e3/60),Wd(Ss),We("#load").hidden=!0}})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
