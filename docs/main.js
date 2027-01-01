(()=>{var v1=Object.defineProperty;var y1=(i,e)=>{for(var t in e)v1(i,t,{get:e[t],enumerable:!0})};function Kp({pause:i,camera:e,reset:t,paused:n}){let s=document.querySelector("#adaptive"),r=document.querySelector("#padStatus"),o=null,a=null,c=0,l=0,h="",u=!1,f=null,m=0,g={gas:0,brake:0,steer:0,hand:!1,read:_,feedback:y,stop:d,hit:v=>m=Math.max(m,Math.min(1,Math.abs(v)/13))};s.hidden=!navigator.hid;function x(){g.gas=g.brake=g.steer=0,g.hand=!1}function d(){x(),m=0,h="",a?.vibrationActuator?.reset?.()?.catch(()=>{}),p(0,0)}async function p(v,S){if(!o?.opened)return;let M=new Uint8Array(47);if(M[0]=12,v&&M.set([1,40,v],10),S&&M.set([1,55,S],21),f=M,!u){u=!0;try{for(;f&&o?.opened;){let R=f;f=null,await o.sendReport(2,R)}}catch{r.textContent="Trigger output unavailable. Disconnect and reconnect the pad.",o=null,s.textContent="Enable USB triggers"}finally{u=!1}}}s.onclick=async()=>{if(o){await p(0,0),await o?.close().catch(()=>{}),o=null,s.textContent="Enable USB triggers",r.textContent="Adaptive triggers off";return}try{let[v]=await navigator.hid.requestDevice({filters:[{vendorId:1356,productId:3302}]});if(!v)return;if(!v.collections.some(S=>S.outputReports?.some(M=>M.reportId===2)))throw Error();await v.open(),o=v,h="",s.textContent="Disable USB triggers",r.textContent="USB triggers connected. Resume to feel resistance."}catch{r.textContent="USB triggers unavailable. Try a wired DualSense in desktop Chrome or Edge."}},navigator.hid?.addEventListener("disconnect",v=>{v.device===o&&(o=null,s.textContent="Enable USB triggers",r.textContent="USB disconnected")}),window.addEventListener("pagehide",d),window.addEventListener("blur",d),document.addEventListener?.("visibilitychange",()=>{document.hidden&&d()});function _(){let v;try{let b=navigator.getGamepads?.();for(let P=0;P<(b?.length||0);P++)if(b[P]?.connected&&b[P].mapping==="standard"){v=b[P];break}}catch{a&&d(),a=null;return}if(!v||!document.hasFocus()||document.hidden){a&&d(),a=null,c=0;return}a=v;let S=b=>v.buttons[b]?.pressed,M=b=>Math.max(0,Math.min(1,((v.buttons[b]?.value||0)-.04)/.96)),R=(S(9)?1:0)|(S(3)?2:0)|(S(2)?4:0),C=R&~c;if(c=R,C&1){i();return}if(n())return;C&2&&e(),C&4&&t();let w=v.axes[0]||0;g.steer=-Math.sign(w)*Math.pow(Math.max(0,(Math.abs(w)-.12)/.88),1.35),g.gas=M(7),g.brake=M(6),g.hand=S(5)||S(0)}function y(v,S,M,R){if(!a||v<l)return;if(l=v+95,o&&/054c|dualsense|wireless controller/i.test(a.id)){let b=M?68:18+Math.round(S*5)*5,P=38+Math.round(g.brake*4)*13,F=b+":"+P;h!==F&&(h=F,p(b,P))}let C=Math.max(m,M?.28:0,R?.34:0,g.brake*S*.24),w=a.vibrationActuator;if(w?.playEffect&&C>.05)try{w.playEffect("dual-rumble",{duration:m?155:92,startDelay:0,strongMagnitude:C,weakMagnitude:Math.min(1,C*1.3)})?.catch(()=>{})}catch{}m=0}return g}function Zu(){return{gear:1,delay:0,spring:0,slip:0,roll:0}}function jp(i,e,t,n,s,r,o,a,c,l,h,u){let f=Math.abs(t),m=[0,.255,.46,.66,.85,1.05],g=[6,7,10,8][u];i.delay=Math.max(0,i.delay-e);let x=(c*m[i.gear]-t)/(c*(m[i.gear]-m[i.gear-1]));i.delay||(x<.1&&i.gear<5?(i.gear++,i.delay=.13):x>1.18&&i.gear>1&&(i.gear--,i.delay=.09));let d=a&&t>5&&u!==2;i.spring+=((o-n)*210-i.spring*25)*e,n+=i.spring*e;let p=d?n*.52:0;i.slip+=(p-i.slip)*(1-Math.exp(-e*(d?4:g))),a||!s&&!r?t=Math.sign(t)*Math.max(0,f-e*(a?d&&Math.abs(n)>.2?5:11:.95+.004*t*t)):r?t=Math.max(-5,t-e*r*(t>0?10:3)):t=Math.min(c,t+e*s*(t<0?10:i.delay?0:l*(.68+.42*Math.max(0,x))/(1+.12*(i.gear-1))));let _=(n*(d?1.4:1)-.52*i.slip)*t*h/(1+.165*f+.006*f*f);return i.roll+=(_*(u===2?.38:-.065)-i.roll)*(1-Math.exp(-e*6)),{v:t,turn:n,rate:_}}var O0=0,Of=1,k0=2;var kf=1,Xo=2,Rs=3,as=0,jn=1,En=2,ir=0,Lr=1,zf=2,Vf=3,Gf=4,uh=5,vr=100,z0=101,V0=102,G0=103,H0=104,W0=200,fh=201,X0=202,q0=203,Gl=204,Co=205,Y0=206,Z0=207,K0=208,j0=209,$0=210,J0=211,Q0=212,em=213,tm=214,dh=0,ph=1,mh=2,Dr=3,gh=4,xh=5,_h=6,vh=7,yh=0,nm=1,im=2,us=0,sm=1,rm=2,om=3,am=4,cm=5,lm=6,hm=7,wf="attached",um="detached",Hf=300,qr=301,Yr=302,qo=303,bh=304,bc=306,pi=1e3,Gi=1001,Io=1002,yn=1003,Mh=1004;var Zr=1005;var xn=1006,Yo=1007;var Yi=1008;var Cs=1009,Wf=1010,Xf=1011,Zo=1012,Sh=1013,Is=1014,Zn=1015,Ii=1016,wh=1017,Th=1018,Ko=1020,qf=35902,Yf=1021,Mc=1022,Pi=1023,Zf=1024,Kf=1025,Po=1026,jo=1027,Ah=1028,Eh=1029,Sc=1030,Rh=1031;var Ch=1033,wc=33776,Tc=33777,Ac=33778,Ec=33779,Ih=35840,Ph=35841,Lh=35842,Dh=35843,Nh=36196,Uh=37492,Fh=37496,Bh=37808,Oh=37809,kh=37810,zh=37811,Vh=37812,Gh=37813,Hh=37814,Wh=37815,Xh=37816,qh=37817,Yh=37818,Zh=37819,Kh=37820,jh=37821,Rc=36492,$h=36494,Jh=36495,jf=36283,Qh=36284,eu=36285,tu=36286;var Nr=2300,Ur=2301,Vl=2302,Tf=2400,Af=2401,Ef=2402,fm=2500;var $f=0,Cc=1,$o=2,dm=3200,nu=3201;var iu=0,pm=1,Li="",cn="srgb",On="srgb-linear",ka="linear",nn="srgb";var Pr=7680;var Rf=519,mm=512,gm=513,xm=514,Jf=515,_m=516,vm=517,ym=518,bm=519,Hl=35044,Qf=35048;var Ic="300 es",ys=2e3,za=2001;var js=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Qn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],$p=1234567,Ua=Math.PI/180,Fr=180/Math.PI;function Hi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Qn[i&255]+Qn[i>>8&255]+Qn[i>>16&255]+Qn[i>>24&255]+"-"+Qn[e&255]+Qn[e>>8&255]+"-"+Qn[e>>16&15|64]+Qn[e>>24&255]+"-"+Qn[t&63|128]+Qn[t>>8&255]+"-"+Qn[t>>16&255]+Qn[t>>24&255]+Qn[n&255]+Qn[n>>8&255]+Qn[n>>16&255]+Qn[n>>24&255]).toLowerCase()}function Pt(i,e,t){return Math.max(e,Math.min(t,i))}function ed(i,e){return(i%e+e)%e}function b1(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function M1(i,e,t){return i!==e?(t-i)/(e-i):0}function Fa(i,e,t){return(1-t)*i+t*e}function S1(i,e,t,n){return Fa(i,e,1-Math.exp(-t*n))}function w1(i,e=1){return e-Math.abs(ed(i,e*2)-e)}function T1(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function A1(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function E1(i,e){return i+Math.floor(Math.random()*(e-i+1))}function R1(i,e){return i+Math.random()*(e-i)}function C1(i){return i*(.5-Math.random())}function I1(i){i!==void 0&&($p=i);let e=$p+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function P1(i){return i*Ua}function L1(i){return i*Fr}function D1(i){return(i&i-1)===0&&i!==0}function N1(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function U1(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function F1(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),f=o((e-n)/2),m=r((n-e)/2),g=o((n-e)/2);switch(s){case"XYX":i.set(a*h,c*u,c*f,a*l);break;case"YZY":i.set(c*f,a*h,c*u,a*l);break;case"ZXZ":i.set(c*u,c*f,a*h,a*l);break;case"XZX":i.set(a*h,c*g,c*m,a*l);break;case"YXY":i.set(c*m,a*h,c*g,a*l);break;case"ZYZ":i.set(c*g,c*m,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function os(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function tn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Pc={DEG2RAD:Ua,RAD2DEG:Fr,generateUUID:Hi,clamp:Pt,euclideanModulo:ed,mapLinear:b1,inverseLerp:M1,lerp:Fa,damp:S1,pingpong:w1,smoothstep:T1,smootherstep:A1,randInt:E1,randFloat:R1,randFloatSpread:C1,seededRandom:I1,degToRad:P1,radToDeg:L1,isPowerOfTwo:D1,ceilPowerOfTwo:N1,floorPowerOfTwo:U1,setQuaternionFromProperEuler:F1,normalize:tn,denormalize:os},Xe=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Pt(this.x,e.x,t.x),this.y=Pt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Pt(this.x,e,t),this.y=Pt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Pt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Pt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Et=class i{constructor(e,t,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],m=n[5],g=n[8],x=s[0],d=s[3],p=s[6],_=s[1],y=s[4],v=s[7],S=s[2],M=s[5],R=s[8];return r[0]=o*x+a*_+c*S,r[3]=o*d+a*y+c*M,r[6]=o*p+a*v+c*R,r[1]=l*x+h*_+u*S,r[4]=l*d+h*y+u*M,r[7]=l*p+h*v+u*R,r[2]=f*x+m*_+g*S,r[5]=f*d+m*y+g*M,r[8]=f*p+m*v+g*R,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=h*o-a*l,f=a*c-h*r,m=l*r-o*c,g=t*u+n*f+s*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=u*x,e[1]=(s*l-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=f*x,e[4]=(h*t-s*c)*x,e[5]=(s*r-a*t)*x,e[6]=m*x,e[7]=(n*c-l*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Ku.makeScale(e,t)),this}rotate(e){return this.premultiply(Ku.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ku.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ku=new Et;function td(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Lo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Mm(){let i=Lo("canvas");return i.style.display="block",i}var Jp={};function Lc(i){i in Jp||(Jp[i]=!0,console.warn(i))}function Sm(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function wm(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Tm(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var Qp=new Et().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),e0=new Et().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function B1(){let i={enabled:!0,workingColorSpace:On,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===nn&&(s.r=Ks(s.r),s.g=Ks(s.g),s.b=Ks(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===nn&&(s.r=Ro(s.r),s.g=Ro(s.g),s.b=Ro(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Li?ka:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[On]:{primaries:e,whitePoint:n,transfer:ka,toXYZ:Qp,fromXYZ:e0,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:cn},outputColorSpaceConfig:{drawingBufferColorSpace:cn}},[cn]:{primaries:e,whitePoint:n,transfer:nn,toXYZ:Qp,fromXYZ:e0,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:cn}}}),i}var Ot=B1();function Ks(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ro(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var mo,Wl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{mo===void 0&&(mo=Lo("canvas")),mo.width=e.width,mo.height=e.height;let s=mo.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=mo}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Lo("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ks(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ks(t[n]/255)*255):t[n]=Ks(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},O1=0,Do=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:O1++}),this.uuid=Hi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(ju(s[o].image)):r.push(ju(s[o]))}else r=ju(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function ju(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Wl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var k1=0,kn=class i extends js{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Gi,s=Gi,r=xn,o=Yi,a=Pi,c=Cs,l=i.DEFAULT_ANISOTROPY,h=Li){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:k1++}),this.uuid=Hi(),this.name="",this.source=new Do(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Xe(0,0),this.repeat=new Xe(1,1),this.center=new Xe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Et,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Hf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case pi:e.x=e.x-Math.floor(e.x);break;case Gi:e.x=e.x<0?0:1;break;case Io:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case pi:e.y=e.y-Math.floor(e.y);break;case Gi:e.y=e.y<0?0:1;break;case Io:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};kn.DEFAULT_IMAGE=null;kn.DEFAULT_MAPPING=Hf;kn.DEFAULT_ANISOTROPY=1;var Gt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],f=c[1],m=c[5],g=c[9],x=c[2],d=c[6],p=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(g-d)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(g+d)<.1&&Math.abs(l+m+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(l+1)/2,v=(m+1)/2,S=(p+1)/2,M=(h+f)/4,R=(u+x)/4,C=(g+d)/4;return y>v&&y>S?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=M/n,r=R/n):v>S?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=M/s,r=C/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=R/r,s=C/r),this.set(n,s,r,t),this}let _=Math.sqrt((d-g)*(d-g)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(d-g)/_,this.y=(u-x)/_,this.z=(f-h)/_,this.w=Math.acos((l+m+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Pt(this.x,e.x,t.x),this.y=Pt(this.y,e.y,t.y),this.z=Pt(this.z,e.z,t.z),this.w=Pt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Pt(this.x,e,t),this.y=Pt(this.y,e,t),this.z=Pt(this.z,e,t),this.w=Pt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Pt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Xl=class extends js{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Gt(0,0,e,t),this.scissorTest=!1,this.viewport=new Gt(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new kn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Do(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},mi=class extends Xl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Va=class extends kn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=yn,this.minFilter=yn,this.wrapR=Gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ql=class extends kn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=yn,this.minFilter=yn,this.wrapR=Gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Xi=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],m=r[o+1],g=r[o+2],x=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=f,e[t+1]=m,e[t+2]=g,e[t+3]=x;return}if(u!==x||c!==f||l!==m||h!==g){let d=1-a,p=c*f+l*m+h*g+u*x,_=p>=0?1:-1,y=1-p*p;if(y>Number.EPSILON){let S=Math.sqrt(y),M=Math.atan2(S,p*_);d=Math.sin(d*M)/S,a=Math.sin(a*M)/S}let v=a*_;if(c=c*d+f*v,l=l*d+m*v,h=h*d+g*v,u=u*d+x*v,d===1-a){let S=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=S,l*=S,h*=S,u*=S}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],f=r[o+1],m=r[o+2],g=r[o+3];return e[t]=a*g+h*u+c*m-l*f,e[t+1]=c*g+h*f+l*u-a*m,e[t+2]=l*g+h*m+a*f-c*u,e[t+3]=h*g-a*u-c*f-l*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),f=c(n/2),m=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*m*g,this._y=l*m*u-f*h*g,this._z=l*h*g+f*m*u,this._w=l*h*u-f*m*g;break;case"YXZ":this._x=f*h*u+l*m*g,this._y=l*m*u-f*h*g,this._z=l*h*g-f*m*u,this._w=l*h*u+f*m*g;break;case"ZXY":this._x=f*h*u-l*m*g,this._y=l*m*u+f*h*g,this._z=l*h*g+f*m*u,this._w=l*h*u-f*m*g;break;case"ZYX":this._x=f*h*u-l*m*g,this._y=l*m*u+f*h*g,this._z=l*h*g-f*m*u,this._w=l*h*u+f*m*g;break;case"YZX":this._x=f*h*u+l*m*g,this._y=l*m*u+f*h*g,this._z=l*h*g-f*m*u,this._w=l*h*u-f*m*g;break;case"XZY":this._x=f*h*u-l*m*g,this._y=l*m*u-f*h*g,this._z=l*h*g+f*m*u,this._w=l*h*u+f*m*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],u=t[10],f=n+a+u;if(f>0){let m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(h-c)*m,this._y=(r-l)*m,this._z=(o-s)*m}else if(n>a&&n>u){let m=2*Math.sqrt(1+n-a-u);this._w=(h-c)/m,this._x=.25*m,this._y=(s+o)/m,this._z=(r+l)/m}else if(a>u){let m=2*Math.sqrt(1+a-n-u);this._w=(r-l)/m,this._x=(s+o)/m,this._y=.25*m,this._z=(c+h)/m}else{let m=2*Math.sqrt(1+u-n-a);this._w=(o-s)/m,this._x=(r+l)/m,this._y=(c+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Pt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let m=1-t;return this._w=m*o+t*this._w,this._x=m*n+t*this._x,this._y=m*s+t*this._y,this._z=m*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-t)*h)/l,f=Math.sin(t*h)/l;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},X=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(t0.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(t0.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Pt(this.x,e.x,t.x),this.y=Pt(this.y,e.y,t.y),this.z=Pt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Pt(this.x,e,t),this.y=Pt(this.y,e,t),this.z=Pt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Pt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return $u.copy(this).projectOnVector(e),this.sub($u)}reflect(e){return this.sub($u.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Pt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},$u=new X,t0=new Xi,An=class{constructor(e=new X(1/0,1/0,1/0),t=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(is.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(is.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=is.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,is):is.fromBufferAttribute(r,o),is.applyMatrix4(e.matrixWorld),this.expandByPoint(is);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),pl.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),pl.copy(n.boundingBox)),pl.applyMatrix4(e.matrixWorld),this.union(pl)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,is),is.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Aa),ml.subVectors(this.max,Aa),go.subVectors(e.a,Aa),xo.subVectors(e.b,Aa),_o.subVectors(e.c,Aa),fr.subVectors(xo,go),dr.subVectors(_o,xo),Er.subVectors(go,_o);let t=[0,-fr.z,fr.y,0,-dr.z,dr.y,0,-Er.z,Er.y,fr.z,0,-fr.x,dr.z,0,-dr.x,Er.z,0,-Er.x,-fr.y,fr.x,0,-dr.y,dr.x,0,-Er.y,Er.x,0];return!Ju(t,go,xo,_o,ml)||(t=[1,0,0,0,1,0,0,0,1],!Ju(t,go,xo,_o,ml))?!1:(gl.crossVectors(fr,dr),t=[gl.x,gl.y,gl.z],Ju(t,go,xo,_o,ml))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,is).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(is).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Vs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Vs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Vs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Vs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Vs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Vs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Vs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Vs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Vs),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Vs=[new X,new X,new X,new X,new X,new X,new X,new X],is=new X,pl=new An,go=new X,xo=new X,_o=new X,fr=new X,dr=new X,Er=new X,Aa=new X,ml=new X,gl=new X,Rr=new X;function Ju(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Rr.fromArray(i,r);let a=s.x*Math.abs(Rr.x)+s.y*Math.abs(Rr.y)+s.z*Math.abs(Rr.z),c=e.dot(Rr),l=t.dot(Rr),h=n.dot(Rr);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var z1=new An,Ea=new X,Qu=new X,Pn=class{constructor(e=new X,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):z1.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ea.subVectors(e,this.center);let t=Ea.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Ea,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Qu.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ea.copy(e.center).add(Qu)),this.expandByPoint(Ea.copy(e.center).sub(Qu))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Gs=new X,ef=new X,xl=new X,pr=new X,tf=new X,_l=new X,nf=new X,Br=class{constructor(e=new X,t=new X(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Gs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Gs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Gs.copy(this.origin).addScaledVector(this.direction,t),Gs.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){ef.copy(e).add(t).multiplyScalar(.5),xl.copy(t).sub(e).normalize(),pr.copy(this.origin).sub(ef);let r=e.distanceTo(t)*.5,o=-this.direction.dot(xl),a=pr.dot(this.direction),c=-pr.dot(xl),l=pr.lengthSq(),h=Math.abs(1-o*o),u,f,m,g;if(h>0)if(u=o*c-a,f=o*a-c,g=r*h,u>=0)if(f>=-g)if(f<=g){let x=1/h;u*=x,f*=x,m=u*(u+o*f+2*a)+f*(o*u+f+2*c)+l}else f=r,u=Math.max(0,-(o*f+a)),m=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(o*f+a)),m=-u*u+f*(f+2*c)+l;else f<=-g?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-c),r),m=-u*u+f*(f+2*c)+l):f<=g?(u=0,f=Math.min(Math.max(-r,-c),r),m=f*(f+2*c)+l):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-c),r),m=-u*u+f*(f+2*c)+l);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),m=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ef).addScaledVector(xl,f),m}intersectSphere(e,t){Gs.subVectors(e.center,this.origin);let n=Gs.dot(this.direction),s=Gs.dot(Gs)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-f.z)*u,c=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,c=(e.min.z-f.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Gs)!==null}intersectTriangle(e,t,n,s,r){tf.subVectors(t,e),_l.subVectors(n,e),nf.crossVectors(tf,_l);let o=this.direction.dot(nf),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;pr.subVectors(this.origin,e);let c=a*this.direction.dot(_l.crossVectors(pr,_l));if(c<0)return null;let l=a*this.direction.dot(tf.cross(pr));if(l<0||c+l>o)return null;let h=-a*pr.dot(nf);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},st=class i{constructor(e,t,n,s,r,o,a,c,l,h,u,f,m,g,x,d){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,h,u,f,m,g,x,d)}set(e,t,n,s,r,o,a,c,l,h,u,f,m,g,x,d){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=f,p[3]=m,p[7]=g,p[11]=x,p[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/vo.setFromMatrixColumn(e,0).length(),r=1/vo.setFromMatrixColumn(e,1).length(),o=1/vo.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=o*h,m=o*u,g=a*h,x=a*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=m+g*l,t[5]=f-x*l,t[9]=-a*c,t[2]=x-f*l,t[6]=g+m*l,t[10]=o*c}else if(e.order==="YXZ"){let f=c*h,m=c*u,g=l*h,x=l*u;t[0]=f+x*a,t[4]=g*a-m,t[8]=o*l,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=m*a-g,t[6]=x+f*a,t[10]=o*c}else if(e.order==="ZXY"){let f=c*h,m=c*u,g=l*h,x=l*u;t[0]=f-x*a,t[4]=-o*u,t[8]=g+m*a,t[1]=m+g*a,t[5]=o*h,t[9]=x-f*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let f=o*h,m=o*u,g=a*h,x=a*u;t[0]=c*h,t[4]=g*l-m,t[8]=f*l+x,t[1]=c*u,t[5]=x*l+f,t[9]=m*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let f=o*c,m=o*l,g=a*c,x=a*l;t[0]=c*h,t[4]=x-f*u,t[8]=g*u+m,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=m*u+g,t[10]=f-x*u}else if(e.order==="XZY"){let f=o*c,m=o*l,g=a*c,x=a*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=f*u+x,t[5]=o*h,t[9]=m*u-g,t[2]=g*u-m,t[6]=a*h,t[10]=x*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(V1,e,G1)}lookAt(e,t,n){let s=this.elements;return Ei.subVectors(e,t),Ei.lengthSq()===0&&(Ei.z=1),Ei.normalize(),mr.crossVectors(n,Ei),mr.lengthSq()===0&&(Math.abs(n.z)===1?Ei.x+=1e-4:Ei.z+=1e-4,Ei.normalize(),mr.crossVectors(n,Ei)),mr.normalize(),vl.crossVectors(Ei,mr),s[0]=mr.x,s[4]=vl.x,s[8]=Ei.x,s[1]=mr.y,s[5]=vl.y,s[9]=Ei.y,s[2]=mr.z,s[6]=vl.z,s[10]=Ei.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],m=n[13],g=n[2],x=n[6],d=n[10],p=n[14],_=n[3],y=n[7],v=n[11],S=n[15],M=s[0],R=s[4],C=s[8],w=s[12],b=s[1],P=s[5],F=s[9],L=s[13],B=s[2],Y=s[6],k=s[10],ne=s[14],Z=s[3],pe=s[7],J=s[11],he=s[15];return r[0]=o*M+a*b+c*B+l*Z,r[4]=o*R+a*P+c*Y+l*pe,r[8]=o*C+a*F+c*k+l*J,r[12]=o*w+a*L+c*ne+l*he,r[1]=h*M+u*b+f*B+m*Z,r[5]=h*R+u*P+f*Y+m*pe,r[9]=h*C+u*F+f*k+m*J,r[13]=h*w+u*L+f*ne+m*he,r[2]=g*M+x*b+d*B+p*Z,r[6]=g*R+x*P+d*Y+p*pe,r[10]=g*C+x*F+d*k+p*J,r[14]=g*w+x*L+d*ne+p*he,r[3]=_*M+y*b+v*B+S*Z,r[7]=_*R+y*P+v*Y+S*pe,r[11]=_*C+y*F+v*k+S*J,r[15]=_*w+y*L+v*ne+S*he,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],u=e[6],f=e[10],m=e[14],g=e[3],x=e[7],d=e[11],p=e[15];return g*(+r*c*u-s*l*u-r*a*f+n*l*f+s*a*m-n*c*m)+x*(+t*c*m-t*l*f+r*o*f-s*o*m+s*l*h-r*c*h)+d*(+t*l*u-t*a*m-r*o*u+n*o*m+r*a*h-n*l*h)+p*(-s*a*h-t*c*u+t*a*f+s*o*u-n*o*f+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=e[9],f=e[10],m=e[11],g=e[12],x=e[13],d=e[14],p=e[15],_=u*d*l-x*f*l+x*c*m-a*d*m-u*c*p+a*f*p,y=g*f*l-h*d*l-g*c*m+o*d*m+h*c*p-o*f*p,v=h*x*l-g*u*l+g*a*m-o*x*m-h*a*p+o*u*p,S=g*u*c-h*x*c-g*a*f+o*x*f+h*a*d-o*u*d,M=t*_+n*y+s*v+r*S;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/M;return e[0]=_*R,e[1]=(x*f*r-u*d*r-x*s*m+n*d*m+u*s*p-n*f*p)*R,e[2]=(a*d*r-x*c*r+x*s*l-n*d*l-a*s*p+n*c*p)*R,e[3]=(u*c*r-a*f*r-u*s*l+n*f*l+a*s*m-n*c*m)*R,e[4]=y*R,e[5]=(h*d*r-g*f*r+g*s*m-t*d*m-h*s*p+t*f*p)*R,e[6]=(g*c*r-o*d*r-g*s*l+t*d*l+o*s*p-t*c*p)*R,e[7]=(o*f*r-h*c*r+h*s*l-t*f*l-o*s*m+t*c*m)*R,e[8]=v*R,e[9]=(g*u*r-h*x*r-g*n*m+t*x*m+h*n*p-t*u*p)*R,e[10]=(o*x*r-g*a*r+g*n*l-t*x*l-o*n*p+t*a*p)*R,e[11]=(h*a*r-o*u*r-h*n*l+t*u*l+o*n*m-t*a*m)*R,e[12]=S*R,e[13]=(h*x*s-g*u*s+g*n*f-t*x*f-h*n*d+t*u*d)*R,e[14]=(g*a*s-o*x*s-g*n*c+t*x*c+o*n*d-t*a*d)*R,e[15]=(o*u*s-h*a*s+h*n*c-t*u*c-o*n*f+t*a*f)*R,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,u=a+a,f=r*l,m=r*h,g=r*u,x=o*h,d=o*u,p=a*u,_=c*l,y=c*h,v=c*u,S=n.x,M=n.y,R=n.z;return s[0]=(1-(x+p))*S,s[1]=(m+v)*S,s[2]=(g-y)*S,s[3]=0,s[4]=(m-v)*M,s[5]=(1-(f+p))*M,s[6]=(d+_)*M,s[7]=0,s[8]=(g+y)*R,s[9]=(d-_)*R,s[10]=(1-(f+x))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=vo.set(s[0],s[1],s[2]).length(),o=vo.set(s[4],s[5],s[6]).length(),a=vo.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],ss.copy(this);let l=1/r,h=1/o,u=1/a;return ss.elements[0]*=l,ss.elements[1]*=l,ss.elements[2]*=l,ss.elements[4]*=h,ss.elements[5]*=h,ss.elements[6]*=h,ss.elements[8]*=u,ss.elements[9]*=u,ss.elements[10]*=u,t.setFromRotationMatrix(ss),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=ys){let c=this.elements,l=2*r/(t-e),h=2*r/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s),m,g;if(a===ys)m=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===za)m=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=ys){let c=this.elements,l=1/(t-e),h=1/(n-s),u=1/(o-r),f=(t+e)*l,m=(n+s)*h,g,x;if(a===ys)g=(o+r)*u,x=-2*u;else if(a===za)g=r*u,x=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-m,c[2]=0,c[6]=0,c[10]=x,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},vo=new X,ss=new st,V1=new X(0,0,0),G1=new X(1,1,1),mr=new X,vl=new X,Ei=new X,n0=new st,i0=new Xi,qi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(Pt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Pt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Pt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,m),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Pt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Pt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-Pt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return n0.makeRotationFromQuaternion(e),this.setFromRotationMatrix(n0,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return i0.setFromEuler(this),this.setFromQuaternion(i0,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};qi.DEFAULT_ORDER="XYZ";var Ga=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},H1=0,s0=new X,yo=new Xi,Hs=new st,yl=new X,Ra=new X,W1=new X,X1=new Xi,r0=new X(1,0,0),o0=new X(0,1,0),a0=new X(0,0,1),c0={type:"added"},q1={type:"removed"},bo={type:"childadded",child:null},sf={type:"childremoved",child:null},sn=class i extends js{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:H1++}),this.uuid=Hi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new X,t=new qi,n=new Xi,s=new X(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new st},normalMatrix:{value:new Et}}),this.matrix=new st,this.matrixWorld=new st,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ga,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return yo.setFromAxisAngle(e,t),this.quaternion.multiply(yo),this}rotateOnWorldAxis(e,t){return yo.setFromAxisAngle(e,t),this.quaternion.premultiply(yo),this}rotateX(e){return this.rotateOnAxis(r0,e)}rotateY(e){return this.rotateOnAxis(o0,e)}rotateZ(e){return this.rotateOnAxis(a0,e)}translateOnAxis(e,t){return s0.copy(e).applyQuaternion(this.quaternion),this.position.add(s0.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(r0,e)}translateY(e){return this.translateOnAxis(o0,e)}translateZ(e){return this.translateOnAxis(a0,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hs.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?yl.copy(e):yl.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ra.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hs.lookAt(Ra,yl,this.up):Hs.lookAt(yl,Ra,this.up),this.quaternion.setFromRotationMatrix(Hs),s&&(Hs.extractRotation(s.matrixWorld),yo.setFromRotationMatrix(Hs),this.quaternion.premultiply(yo.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(c0),bo.child=e,this.dispatchEvent(bo),bo.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(q1),sf.child=e,this.dispatchEvent(sf),sf.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Hs.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Hs.multiply(e.parent.matrixWorld)),e.applyMatrix4(Hs),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(c0),bo.child=e,this.dispatchEvent(bo),bo.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ra,e,W1),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ra,X1,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),m=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};sn.DEFAULT_UP=new X(0,1,0);sn.DEFAULT_MATRIX_AUTO_UPDATE=!0;sn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var rs=new X,Ws=new X,rf=new X,Xs=new X,Mo=new X,So=new X,l0=new X,of=new X,af=new X,cf=new X,lf=new Gt,hf=new Gt,uf=new Gt,_r=class i{constructor(e=new X,t=new X,n=new X){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),rs.subVectors(e,t),s.cross(rs);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){rs.subVectors(s,t),Ws.subVectors(n,t),rf.subVectors(e,t);let o=rs.dot(rs),a=rs.dot(Ws),c=rs.dot(rf),l=Ws.dot(Ws),h=Ws.dot(rf),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,m=(l*c-a*h)*f,g=(o*h-a*c)*f;return r.set(1-m-g,g,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Xs)===null?!1:Xs.x>=0&&Xs.y>=0&&Xs.x+Xs.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,Xs)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Xs.x),c.addScaledVector(o,Xs.y),c.addScaledVector(a,Xs.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return lf.setScalar(0),hf.setScalar(0),uf.setScalar(0),lf.fromBufferAttribute(e,t),hf.fromBufferAttribute(e,n),uf.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(lf,r.x),o.addScaledVector(hf,r.y),o.addScaledVector(uf,r.z),o}static isFrontFacing(e,t,n,s){return rs.subVectors(n,t),Ws.subVectors(e,t),rs.cross(Ws).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return rs.subVectors(this.c,this.b),Ws.subVectors(this.a,this.b),rs.cross(Ws).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Mo.subVectors(s,n),So.subVectors(r,n),of.subVectors(e,n);let c=Mo.dot(of),l=So.dot(of);if(c<=0&&l<=0)return t.copy(n);af.subVectors(e,s);let h=Mo.dot(af),u=So.dot(af);if(h>=0&&u<=h)return t.copy(s);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(Mo,o);cf.subVectors(e,r);let m=Mo.dot(cf),g=So.dot(cf);if(g>=0&&m<=g)return t.copy(r);let x=m*l-c*g;if(x<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(n).addScaledVector(So,a);let d=h*g-m*u;if(d<=0&&u-h>=0&&m-g>=0)return l0.subVectors(r,s),a=(u-h)/(u-h+(m-g)),t.copy(s).addScaledVector(l0,a);let p=1/(d+x+f);return o=x*p,a=f*p,t.copy(n).addScaledVector(Mo,o).addScaledVector(So,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Am={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},gr={h:0,s:0,l:0},bl={h:0,s:0,l:0};function ff(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var je=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=cn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ot.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=Ot.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ot.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=Ot.workingColorSpace){if(e=ed(e,1),t=Pt(t,0,1),n=Pt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=ff(o,r,e+1/3),this.g=ff(o,r,e),this.b=ff(o,r,e-1/3)}return Ot.toWorkingColorSpace(this,s),this}setStyle(e,t=cn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=cn){let n=Am[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ks(e.r),this.g=Ks(e.g),this.b=Ks(e.b),this}copyLinearToSRGB(e){return this.r=Ro(e.r),this.g=Ro(e.g),this.b=Ro(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=cn){return Ot.fromWorkingColorSpace(ei.copy(this),e),Math.round(Pt(ei.r*255,0,255))*65536+Math.round(Pt(ei.g*255,0,255))*256+Math.round(Pt(ei.b*255,0,255))}getHexString(e=cn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ot.workingColorSpace){Ot.fromWorkingColorSpace(ei.copy(this),t);let n=ei.r,s=ei.g,r=ei.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Ot.workingColorSpace){return Ot.fromWorkingColorSpace(ei.copy(this),t),e.r=ei.r,e.g=ei.g,e.b=ei.b,e}getStyle(e=cn){Ot.fromWorkingColorSpace(ei.copy(this),e);let t=ei.r,n=ei.g,s=ei.b;return e!==cn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(gr),this.setHSL(gr.h+e,gr.s+t,gr.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(gr),e.getHSL(bl);let n=Fa(gr.h,bl.h,t),s=Fa(gr.s,bl.s,t),r=Fa(gr.l,bl.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ei=new je;je.NAMES=Am;var Y1=0,ri=class extends js{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Y1++}),this.uuid=Hi(),this.name="",this.type="Material",this.blending=Lr,this.side=as,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Gl,this.blendDst=Co,this.blendEquation=vr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new je(0,0,0),this.blendAlpha=0,this.depthFunc=Dr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Rf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Pr,this.stencilZFail=Pr,this.stencilZPass=Pr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Lr&&(n.blending=this.blending),this.side!==as&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Gl&&(n.blendSrc=this.blendSrc),this.blendDst!==Co&&(n.blendDst=this.blendDst),this.blendEquation!==vr&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Dr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Rf&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Pr&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Pr&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Pr&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Yn=class extends ri{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qi,this.combine=yh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ys=Z1();function Z1(){let i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let c=0;c<256;++c){let l=c-127;l<-27?(n[c]=0,n[c|256]=32768,s[c]=24,s[c|256]=24):l<-14?(n[c]=1024>>-l-14,n[c|256]=1024>>-l-14|32768,s[c]=-l-1,s[c|256]=-l-1):l<=15?(n[c]=l+15<<10,n[c|256]=l+15<<10|32768,s[c]=13,s[c|256]=13):l<128?(n[c]=31744,n[c|256]=64512,s[c]=24,s[c|256]=24):(n[c]=31744,n[c|256]=64512,s[c]=13,s[c|256]=13)}let r=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,h=0;for(;(l&8388608)===0;)l<<=1,h-=8388608;l&=-8388609,h+=947912704,r[c]=l|h}for(let c=1024;c<2048;++c)r[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)o[c]=c<<23;o[31]=1199570944,o[32]=2147483648;for(let c=33;c<63;++c)o[c]=2147483648+(c-32<<23);o[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(a[c]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:o,offsetTable:a}}function K1(i){Math.abs(i)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),i=Pt(i,-65504,65504),Ys.floatView[0]=i;let e=Ys.uint32View[0],t=e>>23&511;return Ys.baseTable[t]+((e&8388607)>>Ys.shiftTable[t])}function j1(i){let e=i>>10;return Ys.uint32View[0]=Ys.mantissaTable[Ys.offsetTable[e]+(i&1023)]+Ys.exponentTable[e],Ys.floatView[0]}var yr=class{static toHalfFloat(e){return K1(e)}static fromHalfFloat(e){return j1(e)}},Cn=new X,Ml=new Xe,$1=0,At=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:$1++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Hl,this.updateRanges=[],this.gpuType=Zn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ml.fromBufferAttribute(this,t),Ml.applyMatrix3(e),this.setXY(t,Ml.x,Ml.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Cn.fromBufferAttribute(this,t),Cn.applyMatrix3(e),this.setXYZ(t,Cn.x,Cn.y,Cn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Cn.fromBufferAttribute(this,t),Cn.applyMatrix4(e),this.setXYZ(t,Cn.x,Cn.y,Cn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Cn.fromBufferAttribute(this,t),Cn.applyNormalMatrix(e),this.setXYZ(t,Cn.x,Cn.y,Cn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Cn.fromBufferAttribute(this,t),Cn.transformDirection(e),this.setXYZ(t,Cn.x,Cn.y,Cn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=os(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=tn(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=os(t,this.array)),t}setX(e,t){return this.normalized&&(t=tn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=os(t,this.array)),t}setY(e,t){return this.normalized&&(t=tn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=os(t,this.array)),t}setZ(e,t){return this.normalized&&(t=tn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=os(t,this.array)),t}setW(e,t){return this.normalized&&(t=tn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=tn(t,this.array),n=tn(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=tn(t,this.array),n=tn(n,this.array),s=tn(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=tn(t,this.array),n=tn(n,this.array),s=tn(s,this.array),r=tn(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Hl&&(e.usage=this.usage),e}};var Ha=class extends At{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Wa=class extends At{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var St=class extends At{constructor(e,t,n){super(new Float32Array(e),t,n)}},J1=0,Vi=new st,df=new sn,wo=new X,Ri=new An,Ca=new An,qn=new X,kt=class i extends js{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:J1++}),this.uuid=Hi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(td(e)?Wa:Ha)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Et().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Vi.makeRotationFromQuaternion(e),this.applyMatrix4(Vi),this}rotateX(e){return Vi.makeRotationX(e),this.applyMatrix4(Vi),this}rotateY(e){return Vi.makeRotationY(e),this.applyMatrix4(Vi),this}rotateZ(e){return Vi.makeRotationZ(e),this.applyMatrix4(Vi),this}translate(e,t,n){return Vi.makeTranslation(e,t,n),this.applyMatrix4(Vi),this}scale(e,t,n){return Vi.makeScale(e,t,n),this.applyMatrix4(Vi),this}lookAt(e){return df.lookAt(e),df.updateMatrix(),this.applyMatrix4(df.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(wo).negate(),this.translate(wo.x,wo.y,wo.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new St(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new An);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Ri.setFromBufferAttribute(r),this.morphTargetsRelative?(qn.addVectors(this.boundingBox.min,Ri.min),this.boundingBox.expandByPoint(qn),qn.addVectors(this.boundingBox.max,Ri.max),this.boundingBox.expandByPoint(qn)):(this.boundingBox.expandByPoint(Ri.min),this.boundingBox.expandByPoint(Ri.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Pn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new X,1/0);return}if(e){let n=this.boundingSphere.center;if(Ri.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Ca.setFromBufferAttribute(a),this.morphTargetsRelative?(qn.addVectors(Ri.min,Ca.min),Ri.expandByPoint(qn),qn.addVectors(Ri.max,Ca.max),Ri.expandByPoint(qn)):(Ri.expandByPoint(Ca.min),Ri.expandByPoint(Ca.max))}Ri.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)qn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(qn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)qn.fromBufferAttribute(a,l),c&&(wo.fromBufferAttribute(e,l),qn.add(wo)),s=Math.max(s,n.distanceToSquared(qn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new At(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let C=0;C<n.count;C++)a[C]=new X,c[C]=new X;let l=new X,h=new X,u=new X,f=new Xe,m=new Xe,g=new Xe,x=new X,d=new X;function p(C,w,b){l.fromBufferAttribute(n,C),h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,b),f.fromBufferAttribute(r,C),m.fromBufferAttribute(r,w),g.fromBufferAttribute(r,b),h.sub(l),u.sub(l),m.sub(f),g.sub(f);let P=1/(m.x*g.y-g.x*m.y);isFinite(P)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(u,-m.y).multiplyScalar(P),d.copy(u).multiplyScalar(m.x).addScaledVector(h,-g.x).multiplyScalar(P),a[C].add(x),a[w].add(x),a[b].add(x),c[C].add(d),c[w].add(d),c[b].add(d))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let C=0,w=_.length;C<w;++C){let b=_[C],P=b.start,F=b.count;for(let L=P,B=P+F;L<B;L+=3)p(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let y=new X,v=new X,S=new X,M=new X;function R(C){S.fromBufferAttribute(s,C),M.copy(S);let w=a[C];y.copy(w),y.sub(S.multiplyScalar(S.dot(w))).normalize(),v.crossVectors(M,w);let P=v.dot(c[C])<0?-1:1;o.setXYZW(C,y.x,y.y,y.z,P)}for(let C=0,w=_.length;C<w;++C){let b=_[C],P=b.start,F=b.count;for(let L=P,B=P+F;L<B;L+=3)R(e.getX(L+0)),R(e.getX(L+1)),R(e.getX(L+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new At(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);let s=new X,r=new X,o=new X,a=new X,c=new X,l=new X,h=new X,u=new X;if(e)for(let f=0,m=e.count;f<m;f+=3){let g=e.getX(f+0),x=e.getX(f+1),d=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,d),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,d),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(d,l.x,l.y,l.z)}else for(let f=0,m=t.count;f<m;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)qn.fromBufferAttribute(e,t),qn.normalize(),e.setXYZ(t,qn.x,qn.y,qn.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h),m=0,g=0;for(let x=0,d=c.length;x<d;x++){a.isInterleavedBufferAttribute?m=c[x]*a.data.stride+a.offset:m=c[x]*h;for(let p=0;p<h;p++)f[g++]=l[m++]}return new At(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){let f=l[h],m=e(f,n);c.push(m)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let m=l[u];h.push(m.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let f=0,m=u.length;f<m;f++)h.push(u[f].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},h0=new st,Cr=new Br,Sl=new Pn,u0=new X,wl=new X,Tl=new X,Al=new X,pf=new X,El=new X,f0=new X,Rl=new X,Jt=class extends sn{constructor(e=new kt,t=new Yn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){El.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],u=r[c];h!==0&&(pf.fromBufferAttribute(u,e),o?El.addScaledVector(pf,h):El.addScaledVector(pf.sub(t),h))}t.add(El)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Sl.copy(n.boundingSphere),Sl.applyMatrix4(r),Cr.copy(e.ray).recast(e.near),!(Sl.containsPoint(Cr.origin)===!1&&(Cr.intersectSphere(Sl,u0)===null||Cr.origin.distanceToSquared(u0)>(e.far-e.near)**2))&&(h0.copy(r).invert(),Cr.copy(e.ray).applyMatrix4(h0),!(n.boundingBox!==null&&Cr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Cr)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,m=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let d=f[g],p=o[d.materialIndex],_=Math.max(d.start,m.start),y=Math.min(a.count,Math.min(d.start+d.count,m.start+m.count));for(let v=_,S=y;v<S;v+=3){let M=a.getX(v),R=a.getX(v+1),C=a.getX(v+2);s=Cl(this,p,e,n,l,h,u,M,R,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=d.materialIndex,t.push(s))}}else{let g=Math.max(0,m.start),x=Math.min(a.count,m.start+m.count);for(let d=g,p=x;d<p;d+=3){let _=a.getX(d),y=a.getX(d+1),v=a.getX(d+2);s=Cl(this,o,e,n,l,h,u,_,y,v),s&&(s.faceIndex=Math.floor(d/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let d=f[g],p=o[d.materialIndex],_=Math.max(d.start,m.start),y=Math.min(c.count,Math.min(d.start+d.count,m.start+m.count));for(let v=_,S=y;v<S;v+=3){let M=v,R=v+1,C=v+2;s=Cl(this,p,e,n,l,h,u,M,R,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=d.materialIndex,t.push(s))}}else{let g=Math.max(0,m.start),x=Math.min(c.count,m.start+m.count);for(let d=g,p=x;d<p;d+=3){let _=d,y=d+1,v=d+2;s=Cl(this,o,e,n,l,h,u,_,y,v),s&&(s.faceIndex=Math.floor(d/3),t.push(s))}}}};function Q1(i,e,t,n,s,r,o,a){let c;if(e.side===jn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===as,a),c===null)return null;Rl.copy(a),Rl.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Rl);return l<t.near||l>t.far?null:{distance:l,point:Rl.clone(),object:i}}function Cl(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,wl),i.getVertexPosition(c,Tl),i.getVertexPosition(l,Al);let h=Q1(i,e,t,n,wl,Tl,Al,f0);if(h){let u=new X;_r.getBarycoord(f0,wl,Tl,Al,u),s&&(h.uv=_r.getInterpolatedAttribute(s,a,c,l,u,new Xe)),r&&(h.uv1=_r.getInterpolatedAttribute(r,a,c,l,u,new Xe)),o&&(h.normal=_r.getInterpolatedAttribute(o,a,c,l,u,new X),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new X,materialIndex:0};_r.getNormal(wl,Tl,Al,f.normal),h.face=f,h.barycoord=u}return h}var bs=class i extends kt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],u=[],f=0,m=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new St(l,3)),this.setAttribute("normal",new St(h,3)),this.setAttribute("uv",new St(u,2));function g(x,d,p,_,y,v,S,M,R,C,w){let b=v/R,P=S/C,F=v/2,L=S/2,B=M/2,Y=R+1,k=C+1,ne=0,Z=0,pe=new X;for(let J=0;J<k;J++){let he=J*P-L;for(let Me=0;Me<Y;Me++){let Be=Me*b-F;pe[x]=Be*_,pe[d]=he*y,pe[p]=B,l.push(pe.x,pe.y,pe.z),pe[x]=0,pe[d]=0,pe[p]=M>0?1:-1,h.push(pe.x,pe.y,pe.z),u.push(Me/R),u.push(1-J/C),ne+=1}}for(let J=0;J<C;J++)for(let he=0;he<R;he++){let Me=f+he+Y*J,Be=f+he+Y*(J+1),le=f+(he+1)+Y*(J+1),Te=f+(he+1)+Y*J;c.push(Me,Be,Te),c.push(Be,le,Te),Z+=6}a.addGroup(m,Z,w),m+=Z,f+=ne}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Kr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function ti(i){let e={};for(let t=0;t<i.length;t++){let n=Kr(i[t]);for(let s in n)e[s]=n[s]}return e}function ex(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function nd(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ot.workingColorSpace}var Em={clone:Kr,merge:ti},tx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,nx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,gi=class extends ri{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=tx,this.fragmentShader=nx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Kr(e.uniforms),this.uniformsGroups=ex(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Xa=class extends sn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new st,this.projectionMatrix=new st,this.projectionMatrixInverse=new st,this.coordinateSystem=ys}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},xr=new X,d0=new Xe,p0=new Xe,In=class extends Xa{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Fr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Ua*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Fr*2*Math.atan(Math.tan(Ua*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){xr.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(xr.x,xr.y).multiplyScalar(-e/xr.z),xr.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(xr.x,xr.y).multiplyScalar(-e/xr.z)}getViewSize(e,t){return this.getViewBounds(e,d0,p0),t.subVectors(p0,d0)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Ua*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},To=-90,Ao=1,Yl=class extends sn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new In(To,Ao,e,t);s.layers=this.layers,this.add(s);let r=new In(To,Ao,e,t);r.layers=this.layers,this.add(r);let o=new In(To,Ao,e,t);o.layers=this.layers,this.add(o);let a=new In(To,Ao,e,t);a.layers=this.layers,this.add(a);let c=new In(To,Ao,e,t);c.layers=this.layers,this.add(c);let l=new In(To,Ao,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===ys)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===za)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,f,m),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},qa=class extends kn{constructor(e=[],t=qr,n,s,r,o,a,c,l,h){super(e,t,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Zl=class extends mi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new qa(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:xn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new bs(5,5,5),r=new gi({name:"CubemapFromEquirect",uniforms:Kr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:jn,blending:ir});r.uniforms.tEquirect.value=t;let o=new Jt(s,r),a=t.minFilter;return t.minFilter===Yi&&(t.minFilter=xn),new Yl(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},Bn=class extends sn{constructor(){super(),this.isGroup=!0,this.type="Group"}},ix={type:"move"},No=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Bn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Bn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Bn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let x of e.hand.values()){let d=t.getJointPose(x,n),p=this._getHandJoint(l,x);d!==null&&(p.matrix.fromArray(d.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=d.radius),p.visible=d!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),m=.02,g=.005;l.inputState.pinching&&f>m+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=m-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ix)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Bn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Ya=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new je(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Or=class extends sn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new qi,this.environmentIntensity=1,this.environmentRotation=new qi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Uo=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Hl,this.updateRanges=[],this.version=0,this.uuid=Hi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Hi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Hi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},si=new X,Fo=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)si.fromBufferAttribute(this,t),si.applyMatrix4(e),this.setXYZ(t,si.x,si.y,si.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)si.fromBufferAttribute(this,t),si.applyNormalMatrix(e),this.setXYZ(t,si.x,si.y,si.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)si.fromBufferAttribute(this,t),si.transformDirection(e),this.setXYZ(t,si.x,si.y,si.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=os(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=tn(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=tn(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=tn(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=tn(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=tn(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=os(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=os(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=os(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=os(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=tn(t,this.array),n=tn(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=tn(t,this.array),n=tn(n,this.array),s=tn(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=tn(t,this.array),n=tn(n,this.array),s=tn(s,this.array),r=tn(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new At(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var m0=new X,g0=new Gt,x0=new Gt,sx=new X,_0=new st,Il=new X,mf=new Pn,v0=new st,gf=new Br,Za=class extends Jt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=wf,this.bindMatrix=new st,this.bindMatrixInverse=new st,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new An),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Il),this.boundingBox.expandByPoint(Il)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Pn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Il),this.boundingSphere.expandByPoint(Il)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),mf.copy(this.boundingSphere),mf.applyMatrix4(s),e.ray.intersectsSphere(mf)!==!1&&(v0.copy(s).invert(),gf.copy(e.ray).applyMatrix4(v0),!(this.boundingBox!==null&&gf.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,gf)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Gt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===wf?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===um?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;g0.fromBufferAttribute(s.attributes.skinIndex,e),x0.fromBufferAttribute(s.attributes.skinWeight,e),m0.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let o=x0.getComponent(r);if(o!==0){let a=g0.getComponent(r);_0.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(sx.copy(m0).applyMatrix4(_0),o)}}return t.applyMatrix4(this.bindMatrixInverse)}},Bo=class extends sn{constructor(){super(),this.isBone=!0,this.type="Bone"}},Oo=class extends kn{constructor(e=null,t=1,n=1,s,r,o,a,c,l=yn,h=yn,u,f){super(null,o,a,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},y0=new st,rx=new st,Ka=class i{constructor(e=[],t=[]){this.uuid=Hi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new st)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new st;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:rx;y0.multiplyMatrices(a,t[r]),y0.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Oo(t,e,e,Pi,Zn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new Bo),this.bones.push(o),this.boneInverses.push(new st().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},Ms=class extends At{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Eo=new st,b0=new st,Pl=[],M0=new An,ox=new st,Ia=new Jt,Pa=new Pn,Ss=class extends Jt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ms(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,ox)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new An),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Eo),M0.copy(e.boundingBox).applyMatrix4(Eo),this.boundingBox.union(M0)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Pn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Eo),Pa.copy(e.boundingSphere).applyMatrix4(Eo),this.boundingSphere.union(Pa)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Ia.geometry=this.geometry,Ia.material=this.material,Ia.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Pa.copy(this.boundingSphere),Pa.applyMatrix4(n),e.ray.intersectsSphere(Pa)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Eo),b0.multiplyMatrices(n,Eo),Ia.matrixWorld=b0,Ia.raycast(e,Pl);for(let o=0,a=Pl.length;o<a;o++){let c=Pl[o];c.instanceId=r,c.object=this,t.push(c)}Pl.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ms(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Oo(new Float32Array(s*this.count),s,this.count,Ah,Zn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},xf=new X,ax=new X,cx=new Et,vs=class{constructor(e=new X(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=xf.subVectors(n,t).cross(ax.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(xf),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||cx.getNormalMatrix(e),s=this.coplanarPoint(xf).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ir=new Pn,Ll=new X,ws=class{constructor(e=new vs,t=new vs,n=new vs,s=new vs,r=new vs,o=new vs){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ys){let n=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],u=s[6],f=s[7],m=s[8],g=s[9],x=s[10],d=s[11],p=s[12],_=s[13],y=s[14],v=s[15];if(n[0].setComponents(c-r,f-l,d-m,v-p).normalize(),n[1].setComponents(c+r,f+l,d+m,v+p).normalize(),n[2].setComponents(c+o,f+h,d+g,v+_).normalize(),n[3].setComponents(c-o,f-h,d-g,v-_).normalize(),n[4].setComponents(c-a,f-u,d-x,v-y).normalize(),t===ys)n[5].setComponents(c+a,f+u,d+x,v+y).normalize();else if(t===za)n[5].setComponents(a,u,x,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ir.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ir.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ir)}intersectsSprite(e){return Ir.center.set(0,0,0),Ir.radius=.7071067811865476,Ir.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ir)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Ll.x=s.normal.x>0?e.max.x:e.min.x,Ll.y=s.normal.y>0?e.max.y:e.min.y,Ll.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ll)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ko=class extends ri{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new je(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Kl=new X,jl=new X,S0=new st,La=new Br,Dl=new Pn,_f=new X,w0=new X,kr=class extends sn{constructor(e=new kt,t=new ko){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Kl.fromBufferAttribute(t,s-1),jl.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Kl.distanceTo(jl);e.setAttribute("lineDistance",new St(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Dl.copy(n.boundingSphere),Dl.applyMatrix4(s),Dl.radius+=r,e.ray.intersectsSphere(Dl)===!1)return;S0.copy(s).invert(),La.copy(e.ray).applyMatrix4(S0);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let m=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let x=m,d=g-1;x<d;x+=l){let p=h.getX(x),_=h.getX(x+1),y=Nl(this,e,La,c,p,_,x);y&&t.push(y)}if(this.isLineLoop){let x=h.getX(g-1),d=h.getX(m),p=Nl(this,e,La,c,x,d,g-1);p&&t.push(p)}}else{let m=Math.max(0,o.start),g=Math.min(f.count,o.start+o.count);for(let x=m,d=g-1;x<d;x+=l){let p=Nl(this,e,La,c,x,x+1,x);p&&t.push(p)}if(this.isLineLoop){let x=Nl(this,e,La,c,g-1,m,g-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Nl(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(Kl.fromBufferAttribute(a,s),jl.fromBufferAttribute(a,r),t.distanceSqToSegment(Kl,jl,_f,w0)>n)return;_f.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(_f);if(!(l<e.near||l>e.far))return{distance:l,point:w0.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var T0=new X,A0=new X,ja=class extends kr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)T0.fromBufferAttribute(t,s),A0.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+T0.distanceTo(A0);e.setAttribute("lineDistance",new St(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},$a=class extends kr{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},zo=class extends ri{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new je(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},E0=new st,Cf=new Br,Ul=new Pn,Fl=new X,Ja=class extends sn{constructor(e=new kt,t=new zo){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ul.copy(n.boundingSphere),Ul.applyMatrix4(s),Ul.radius+=r,e.ray.intersectsSphere(Ul)===!1)return;E0.copy(s).invert(),Cf.copy(e.ray).applyMatrix4(E0);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){let f=Math.max(0,o.start),m=Math.min(l.count,o.start+o.count);for(let g=f,x=m;g<x;g++){let d=l.getX(g);Fl.fromBufferAttribute(u,d),R0(Fl,d,c,s,e,t,this)}}else{let f=Math.max(0,o.start),m=Math.min(u.count,o.start+o.count);for(let g=f,x=m;g<x;g++)Fl.fromBufferAttribute(u,g),R0(Fl,g,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function R0(i,e,t,n,s,r,o){let a=Cf.distanceSqToPoint(i);if(a<t){let c=new X;Cf.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var $s=class extends kn{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},zr=class extends kn{constructor(e,t,n=Is,s,r,o,a=yn,c=yn,l,h=Po){if(h!==Po&&h!==jo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super(null,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Do(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Ci=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let h=n[s],f=n[s+1]-h,m=(o-h)/f;return(s+m)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new Xe:new X);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new X,s=[],r=[],o=[],a=new X,c=new st;for(let m=0;m<=e;m++){let g=m/e;s[m]=this.getTangentAt(g,new X)}r[0]=new X,o[0]=new X;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let m=1;m<=e;m++){if(r[m]=r[m-1].clone(),o[m]=o[m-1].clone(),a.crossVectors(s[m-1],s[m]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(Pt(s[m-1].dot(s[m]),-1,1));r[m].applyMatrix4(c.makeRotationAxis(a,g))}o[m].crossVectors(s[m],r[m])}if(t===!0){let m=Math.acos(Pt(r[0].dot(r[e]),-1,1));m/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(m=-m);for(let g=1;g<=e;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],m*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Vo=class extends Ci{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new Xe){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=c-this.aX,m=l-this.aY;c=f*h-m*u+this.aX,l=f*u+m*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},$l=class extends Vo{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function id(){let i=0,e=0,t=0,n=0;function s(r,o,a,c){i=r,e=a,t=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,u){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,m=(a-o)/h-(c-o)/(h+u)+(c-a)/u;f*=h,m*=h,s(o,a,f,m)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var Bl=new X,vf=new id,yf=new id,bf=new id,Jl=class extends Ci{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new X){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Bl.subVectors(s[0],s[1]).add(s[0]),l=Bl);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Bl.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Bl),this.curveType==="centripetal"||this.curveType==="chordal"){let m=this.curveType==="chordal"?.5:.25,g=Math.pow(l.distanceToSquared(u),m),x=Math.pow(u.distanceToSquared(f),m),d=Math.pow(f.distanceToSquared(h),m);x<1e-4&&(x=1),g<1e-4&&(g=x),d<1e-4&&(d=x),vf.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,g,x,d),yf.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,g,x,d),bf.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,g,x,d)}else this.curveType==="catmullrom"&&(vf.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),yf.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),bf.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(vf.calc(c),yf.calc(c),bf.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new X().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function C0(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,c=i*a;return(2*t-2*n+r+o)*c+(-3*t+3*n-2*r-o)*a+r*i+t}function lx(i,e){let t=1-i;return t*t*e}function hx(i,e){return 2*(1-i)*i*e}function ux(i,e){return i*i*e}function Ba(i,e,t,n){return lx(i,e)+hx(i,t)+ux(i,n)}function fx(i,e){let t=1-i;return t*t*t*e}function dx(i,e){let t=1-i;return 3*t*t*i*e}function px(i,e){return 3*(1-i)*i*i*e}function mx(i,e){return i*i*i*e}function Oa(i,e,t,n,s){return fx(i,e)+dx(i,t)+px(i,n)+mx(i,s)}var Qa=class extends Ci{constructor(e=new Xe,t=new Xe,n=new Xe,s=new Xe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Xe){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Oa(e,s.x,r.x,o.x,a.x),Oa(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ql=class extends Ci{constructor(e=new X,t=new X,n=new X,s=new X){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new X){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Oa(e,s.x,r.x,o.x,a.x),Oa(e,s.y,r.y,o.y,a.y),Oa(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ec=class extends Ci{constructor(e=new Xe,t=new Xe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Xe){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Xe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},eh=class extends Ci{constructor(e=new X,t=new X){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new X){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new X){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},tc=class extends Ci{constructor(e=new Xe,t=new Xe,n=new Xe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Xe){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Ba(e,s.x,r.x,o.x),Ba(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},th=class extends Ci{constructor(e=new X,t=new X,n=new X){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new X){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Ba(e,s.x,r.x,o.x),Ba(e,s.y,r.y,o.y),Ba(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},nc=class extends Ci{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Xe){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(C0(a,c.x,l.x,h.x,u.x),C0(a,c.y,l.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new Xe().fromArray(s))}return this}},I0=Object.freeze({__proto__:null,ArcCurve:$l,CatmullRomCurve3:Jl,CubicBezierCurve:Qa,CubicBezierCurve3:Ql,EllipseCurve:Vo,LineCurve:ec,LineCurve3:eh,QuadraticBezierCurve:tc,QuadraticBezierCurve3:th,SplineCurve:nc}),nh=class extends Ci{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new I0[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new I0[s.type]().fromJSON(s))}return this}},ic=class extends nh{constructor(e){super(),this.type="Path",this.currentPoint=new Xe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new ec(this.currentPoint.clone(),new Xe(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new tc(this.currentPoint.clone(),new Xe(e,t),new Xe(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,o){let a=new Qa(this.currentPoint.clone(),new Xe(e,t),new Xe(n,s),new Xe(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new nc(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,n,s,r,o),this}absarc(e,t,n,s,r,o){return this.absellipse(e,t,n,n,s,r,o),this}ellipse(e,t,n,s,r,o,a,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,s,r,o,a,c),this}absellipse(e,t,n,s,r,o,a,c){let l=new Vo(e,t,n,s,r,o,a,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}};var Vr=class i extends kt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],m=[],g=0,x=[],d=n/2,p=0;_(),o===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new St(u,3)),this.setAttribute("normal",new St(f,3)),this.setAttribute("uv",new St(m,2));function _(){let v=new X,S=new X,M=0,R=(t-e)/n;for(let C=0;C<=r;C++){let w=[],b=C/r,P=b*(t-e)+e;for(let F=0;F<=s;F++){let L=F/s,B=L*c+a,Y=Math.sin(B),k=Math.cos(B);S.x=P*Y,S.y=-b*n+d,S.z=P*k,u.push(S.x,S.y,S.z),v.set(Y,R,k).normalize(),f.push(v.x,v.y,v.z),m.push(L,1-b),w.push(g++)}x.push(w)}for(let C=0;C<s;C++)for(let w=0;w<r;w++){let b=x[w][C],P=x[w+1][C],F=x[w+1][C+1],L=x[w][C+1];(e>0||w!==0)&&(h.push(b,P,L),M+=3),(t>0||w!==r-1)&&(h.push(P,F,L),M+=3)}l.addGroup(p,M,0),p+=M}function y(v){let S=g,M=new Xe,R=new X,C=0,w=v===!0?e:t,b=v===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,d*b,0),f.push(0,b,0),m.push(.5,.5),g++;let P=g;for(let F=0;F<=s;F++){let B=F/s*c+a,Y=Math.cos(B),k=Math.sin(B);R.x=w*k,R.y=d*b,R.z=w*Y,u.push(R.x,R.y,R.z),f.push(0,b,0),M.x=Y*.5+.5,M.y=k*.5*b+.5,m.push(M.x,M.y),g++}for(let F=0;F<s;F++){let L=S+F,B=P+F;v===!0?h.push(B,B+1,L):h.push(B+1,B,L),C+=3}l.addGroup(p,C,v===!0?1:2),p+=C}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var sc=class i extends kt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new St(r,3)),this.setAttribute("normal",new St(r.slice(),3)),this.setAttribute("uv",new St(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(_){let y=new X,v=new X,S=new X;for(let M=0;M<t.length;M+=3)m(t[M+0],y),m(t[M+1],v),m(t[M+2],S),c(y,v,S,_)}function c(_,y,v,S){let M=S+1,R=[];for(let C=0;C<=M;C++){R[C]=[];let w=_.clone().lerp(v,C/M),b=y.clone().lerp(v,C/M),P=M-C;for(let F=0;F<=P;F++)F===0&&C===M?R[C][F]=w:R[C][F]=w.clone().lerp(b,F/P)}for(let C=0;C<M;C++)for(let w=0;w<2*(M-C)-1;w++){let b=Math.floor(w/2);w%2===0?(f(R[C][b+1]),f(R[C+1][b]),f(R[C][b])):(f(R[C][b+1]),f(R[C+1][b+1]),f(R[C+1][b]))}}function l(_){let y=new X;for(let v=0;v<r.length;v+=3)y.x=r[v+0],y.y=r[v+1],y.z=r[v+2],y.normalize().multiplyScalar(_),r[v+0]=y.x,r[v+1]=y.y,r[v+2]=y.z}function h(){let _=new X;for(let y=0;y<r.length;y+=3){_.x=r[y+0],_.y=r[y+1],_.z=r[y+2];let v=d(_)/2/Math.PI+.5,S=p(_)/Math.PI+.5;o.push(v,1-S)}g(),u()}function u(){for(let _=0;_<o.length;_+=6){let y=o[_+0],v=o[_+2],S=o[_+4],M=Math.max(y,v,S),R=Math.min(y,v,S);M>.9&&R<.1&&(y<.2&&(o[_+0]+=1),v<.2&&(o[_+2]+=1),S<.2&&(o[_+4]+=1))}}function f(_){r.push(_.x,_.y,_.z)}function m(_,y){let v=_*3;y.x=e[v+0],y.y=e[v+1],y.z=e[v+2]}function g(){let _=new X,y=new X,v=new X,S=new X,M=new Xe,R=new Xe,C=new Xe;for(let w=0,b=0;w<r.length;w+=9,b+=6){_.set(r[w+0],r[w+1],r[w+2]),y.set(r[w+3],r[w+4],r[w+5]),v.set(r[w+6],r[w+7],r[w+8]),M.set(o[b+0],o[b+1]),R.set(o[b+2],o[b+3]),C.set(o[b+4],o[b+5]),S.copy(_).add(y).add(v).divideScalar(3);let P=d(S);x(M,b+0,_,P),x(R,b+2,y,P),x(C,b+4,v,P)}}function x(_,y,v,S){S<0&&_.x===1&&(o[y]=_.x-1),v.x===0&&v.z===0&&(o[y]=S/2/Math.PI+.5)}function d(_){return Math.atan2(_.z,-_.x)}function p(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}},rc=class i extends sc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Go=class extends ic{constructor(e){super(e),this.uuid=Hi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new ic().fromJSON(s))}return this}};function gx(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=Rm(i,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=bx(i,e,r,t)),i.length>80*t){a=1/0,c=1/0;let h=-1/0,u=-1/0;for(let f=t;f<s;f+=t){let m=i[f],g=i[f+1];m<a&&(a=m),g<c&&(c=g),m>h&&(h=m),g>u&&(u=g)}l=Math.max(h-a,u-c),l=l!==0?32767/l:0}return oc(r,o,t,a,c,l,0),o}function Rm(i,e,t,n,s){let r;if(s===Lx(i,e,t,n)>0)for(let o=e;o<t;o+=n)r=P0(o/n|0,i[o],i[o+1],r);else for(let o=t-n;o>=e;o-=n)r=P0(o/n|0,i[o],i[o+1],r);return r&&Ho(r,r.next)&&(cc(r),r=r.next),r}function Gr(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Ho(t,t.next)||Mn(t.prev,t,t.next)===0)){if(cc(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function oc(i,e,t,n,s,r,o){if(!i)return;!o&&r&&Ax(i,n,s,r);let a=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(r?_x(i,n,s,r):xx(i)){e.push(c.i,i.i,l.i),cc(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=vx(Gr(i),e),oc(i,e,t,n,s,r,2)):o===2&&yx(i,e,t,n,s,r):oc(Gr(i),e,t,n,s,r,1);break}}}function xx(i){let e=i.prev,t=i,n=i.next;if(Mn(e,t,n)>=0)return!1;let s=e.x,r=t.x,o=n.x,a=e.y,c=t.y,l=n.y,h=Math.min(s,r,o),u=Math.min(a,c,l),f=Math.max(s,r,o),m=Math.max(a,c,l),g=n.next;for(;g!==e;){if(g.x>=h&&g.x<=f&&g.y>=u&&g.y<=m&&Na(s,a,r,c,o,l,g.x,g.y)&&Mn(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function _x(i,e,t,n){let s=i.prev,r=i,o=i.next;if(Mn(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,h=s.y,u=r.y,f=o.y,m=Math.min(a,c,l),g=Math.min(h,u,f),x=Math.max(a,c,l),d=Math.max(h,u,f),p=If(m,g,e,t,n),_=If(x,d,e,t,n),y=i.prevZ,v=i.nextZ;for(;y&&y.z>=p&&v&&v.z<=_;){if(y.x>=m&&y.x<=x&&y.y>=g&&y.y<=d&&y!==s&&y!==o&&Na(a,h,c,u,l,f,y.x,y.y)&&Mn(y.prev,y,y.next)>=0||(y=y.prevZ,v.x>=m&&v.x<=x&&v.y>=g&&v.y<=d&&v!==s&&v!==o&&Na(a,h,c,u,l,f,v.x,v.y)&&Mn(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;y&&y.z>=p;){if(y.x>=m&&y.x<=x&&y.y>=g&&y.y<=d&&y!==s&&y!==o&&Na(a,h,c,u,l,f,y.x,y.y)&&Mn(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;v&&v.z<=_;){if(v.x>=m&&v.x<=x&&v.y>=g&&v.y<=d&&v!==s&&v!==o&&Na(a,h,c,u,l,f,v.x,v.y)&&Mn(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function vx(i,e){let t=i;do{let n=t.prev,s=t.next.next;!Ho(n,s)&&Im(n,t,t.next,s)&&ac(n,s)&&ac(s,n)&&(e.push(n.i,t.i,s.i),cc(t),cc(t.next),t=i=s),t=t.next}while(t!==i);return Gr(t)}function yx(i,e,t,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Cx(o,a)){let c=Pm(o,a);o=Gr(o,o.next),c=Gr(c,c.next),oc(o,e,t,n,s,r,0),oc(c,e,t,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function bx(i,e,t,n){let s=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,c=r<o-1?e[r+1]*n:i.length,l=Rm(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(Rx(l))}s.sort(Mx);for(let r=0;r<s.length;r++)t=Sx(s[r],t);return t}function Mx(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function Sx(i,e){let t=wx(i,e);if(!t)return e;let n=Pm(t,i);return Gr(n,n.next),Gr(t,t.next)}function wx(i,e){let t=e,n=i.x,s=i.y,r=-1/0,o;if(Ho(i,t))return t;do{if(Ho(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,c=o.x,l=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=c&&n!==t.x&&Cm(s<l?n:r,s,c,l,s<l?r:n,s,t.x,t.y)){let u=Math.abs(s-t.y)/(n-t.x);ac(t,i)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&Tx(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function Tx(i,e){return Mn(i.prev,i,e.prev)<0&&Mn(e.next,i,i.next)<0}function Ax(i,e,t,n){let s=i;do s.z===0&&(s.z=If(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Ex(s)}function Ex(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let l=0;l<t&&(a++,o=o.nextZ,!!o);l++);let c=t;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,t*=2}while(e>1);return i}function If(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function Rx(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Cm(i,e,t,n,s,r,o,a){return(s-o)*(e-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(n-a)}function Na(i,e,t,n,s,r,o,a){return!(i===o&&e===a)&&Cm(i,e,t,n,s,r,o,a)}function Cx(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!Ix(i,e)&&(ac(i,e)&&ac(e,i)&&Px(i,e)&&(Mn(i.prev,i,e.prev)||Mn(i,e.prev,e))||Ho(i,e)&&Mn(i.prev,i,i.next)>0&&Mn(e.prev,e,e.next)>0)}function Mn(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Ho(i,e){return i.x===e.x&&i.y===e.y}function Im(i,e,t,n){let s=kl(Mn(i,e,t)),r=kl(Mn(i,e,n)),o=kl(Mn(t,n,i)),a=kl(Mn(t,n,e));return!!(s!==r&&o!==a||s===0&&Ol(i,t,e)||r===0&&Ol(i,n,e)||o===0&&Ol(t,i,n)||a===0&&Ol(t,e,n))}function Ol(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function kl(i){return i>0?1:i<0?-1:0}function Ix(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Im(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function ac(i,e){return Mn(i.prev,i,i.next)<0?Mn(i,e,i.next)>=0&&Mn(i,i.prev,e)>=0:Mn(i,e,i.prev)<0||Mn(i,i.next,e)<0}function Px(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Pm(i,e){let t=Pf(i.i,i.x,i.y),n=Pf(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function P0(i,e,t,n){let s=Pf(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function cc(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Pf(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Lx(i,e,t,n){let s=0;for(let r=e,o=t-n;r<t;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var Lf=class{static triangulate(e,t,n=2){return gx(e,t,n)}},Wi=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];L0(e),D0(n,e);let o=e.length;t.forEach(L0);for(let c=0;c<t.length;c++)s.push(o),o+=t[c].length,D0(n,t[c]);let a=Lf.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function L0(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function D0(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var lc=class i extends sc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var cs=class i extends kt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=e/a,f=t/c,m=[],g=[],x=[],d=[];for(let p=0;p<h;p++){let _=p*f-o;for(let y=0;y<l;y++){let v=y*u-r;g.push(v,-_,0),x.push(0,0,1),d.push(y/a),d.push(1-p/c)}}for(let p=0;p<c;p++)for(let _=0;_<a;_++){let y=_+l*p,v=_+l*(p+1),S=_+1+l*(p+1),M=_+1+l*p;m.push(y,v,M),m.push(v,S,M)}this.setIndex(m),this.setAttribute("position",new St(g,3)),this.setAttribute("normal",new St(x,3)),this.setAttribute("uv",new St(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var hc=class i extends kt{constructor(e=new Go([new Xe(0,.5),new Xe(-.5,-.5),new Xe(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],s=[],r=[],o=[],a=0,c=0;if(Array.isArray(e)===!1)l(e);else for(let h=0;h<e.length;h++)l(e[h]),this.addGroup(a,c,h),a+=c,c=0;this.setIndex(n),this.setAttribute("position",new St(s,3)),this.setAttribute("normal",new St(r,3)),this.setAttribute("uv",new St(o,2));function l(h){let u=s.length/3,f=h.extractPoints(t),m=f.shape,g=f.holes;Wi.isClockWise(m)===!1&&(m=m.reverse());for(let d=0,p=g.length;d<p;d++){let _=g[d];Wi.isClockWise(_)===!0&&(g[d]=_.reverse())}let x=Wi.triangulateShape(m,g);for(let d=0,p=g.length;d<p;d++){let _=g[d];m=m.concat(_)}for(let d=0,p=m.length;d<p;d++){let _=m[d];s.push(_.x,_.y,0),r.push(0,0,1),o.push(_.x,_.y)}for(let d=0,p=x.length;d<p;d++){let _=x[d],y=_[0]+u,v=_[1]+u,S=_[2]+u;n.push(y,v,S),c+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Dx(t,e)}static fromJSON(e,t){let n=[];for(let s=0,r=e.shapes.length;s<r;s++){let o=t[e.shapes[s]];n.push(o)}return new i(n,e.curveSegments)}};function Dx(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){let s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}var br=class i extends kt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],u=new X,f=new X,m=[],g=[],x=[],d=[];for(let p=0;p<=n;p++){let _=[],y=p/n,v=0;p===0&&o===0?v=.5/t:p===n&&c===Math.PI&&(v=-.5/t);for(let S=0;S<=t;S++){let M=S/t;u.x=-e*Math.cos(s+M*r)*Math.sin(o+y*a),u.y=e*Math.cos(o+y*a),u.z=e*Math.sin(s+M*r)*Math.sin(o+y*a),g.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),d.push(M+v,1-y),_.push(l++)}h.push(_)}for(let p=0;p<n;p++)for(let _=0;_<t;_++){let y=h[p][_+1],v=h[p][_],S=h[p+1][_],M=h[p+1][_+1];(p!==0||o>0)&&m.push(y,v,M),(p!==n-1||c<Math.PI)&&m.push(v,S,M)}this.setIndex(m),this.setAttribute("position",new St(g,3)),this.setAttribute("normal",new St(x,3)),this.setAttribute("uv",new St(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var uc=class extends gi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Sn=class extends ri{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new je(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new je(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=iu,this.normalScale=new Xe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},xi=class extends Sn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Xe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Pt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new je(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new je(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new je(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var fc=class extends ri{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new je(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=iu,this.normalScale=new Xe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qi,this.combine=yh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Wo=class extends ri{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=dm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ih=class extends ri{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function zl(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Nx(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ux(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function N0(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let c=0;c!==e;++c)s[o++]=i[a+c]}return s}function Lm(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var Js=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},sh=class extends Js{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Tf,endingEnd:Tf}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Af:r=e,a=2*t-n;break;case Ef:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Af:o=e,c=2*n-t;break;case Ef:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,m=this._weightNext,g=(n-t)/(s-t),x=g*g,d=x*g,p=-f*d+2*f*x-f*g,_=(1+f)*d+(-1.5-2*f)*x+(-.5+f)*g+1,y=(-1-m)*d+(1.5+m)*x+.5*g,v=m*d-m*x;for(let S=0;S!==a;++S)r[S]=p*o[h+S]+_*o[l+S]+y*o[c+S]+v*o[u+S];return r}},rh=class extends Js{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(s-t),u=1-h;for(let f=0;f!==a;++f)r[f]=o[l+f]*u+o[c+f]*h;return r}},oh=class extends Js{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},_i=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=zl(t,this.TimeBufferType),this.values=zl(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:zl(e.times,Array),values:zl(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new oh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new rh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new sh(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Nr:t=this.InterpolantFactoryMethodDiscrete;break;case Ur:t=this.InterpolantFactoryMethodLinear;break;case Vl:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Nr;case this.InterpolantFactoryMethodLinear:return Ur;case this.InterpolantFactoryMethodSmooth:return Vl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&Nx(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Vl,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(s)c=!0;else{let u=a*n,f=u-n,m=u+n;for(let g=0;g!==n;++g){let x=t[u+g];if(x!==t[f+g]||x!==t[m+g]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let u=a*n,f=o*n;for(let m=0;m!==n;++m)t[f+m]=t[u+m]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};_i.prototype.ValueTypeName="";_i.prototype.TimeBufferType=Float32Array;_i.prototype.ValueBufferType=Float32Array;_i.prototype.DefaultInterpolation=Ur;var Qs=class extends _i{constructor(e,t,n){super(e,t,n)}};Qs.prototype.ValueTypeName="bool";Qs.prototype.ValueBufferType=Array;Qs.prototype.DefaultInterpolation=Nr;Qs.prototype.InterpolantFactoryMethodLinear=void 0;Qs.prototype.InterpolantFactoryMethodSmooth=void 0;var dc=class extends _i{constructor(e,t,n,s){super(e,t,n,s)}};dc.prototype.ValueTypeName="color";var Ts=class extends _i{constructor(e,t,n,s){super(e,t,n,s)}};Ts.prototype.ValueTypeName="number";var ah=class extends Js{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),l=e*a;for(let h=l+a;l!==h;l+=4)Xi.slerpFlat(r,0,o,l-a,o,l,c);return r}},As=class extends _i{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new ah(this.times,this.values,this.getValueSize(),e)}};As.prototype.ValueTypeName="quaternion";As.prototype.InterpolantFactoryMethodSmooth=void 0;var er=class extends _i{constructor(e,t,n){super(e,t,n)}};er.prototype.ValueTypeName="string";er.prototype.ValueBufferType=Array;er.prototype.DefaultInterpolation=Nr;er.prototype.InterpolantFactoryMethodLinear=void 0;er.prototype.InterpolantFactoryMethodSmooth=void 0;var Es=class extends _i{constructor(e,t,n,s){super(e,t,n,s)}};Es.prototype.ValueTypeName="vector";var pc=class{constructor(e="",t=-1,n=[],s=fm){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Hi(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(Bx(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,o=n.length;r!==o;++r)t.push(_i.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let c=[],l=[];c.push((a+r-1)%r,a,(a+1)%r),l.push(0,1,0);let h=Ux(c);c=N0(c,1,h),l=N0(l,1,h),!s&&c[0]===0&&(c.push(r),l.push(l[0])),o.push(new Ts(".morphTargetInfluences["+t[a].name+"]",c,l).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,c=e.length;a<c;a++){let l=e[a],h=l.name.match(r);if(h&&h.length>1){let u=h[1],f=s[u];f||(s[u]=f=[]),f.push(l)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,f,m,g,x){if(m.length!==0){let d=[],p=[];Lm(m,d,p,g),d.length!==0&&x.push(new u(f,d,p))}},s=[],r=e.name||"default",o=e.fps||30,a=e.blendMode,c=e.length||-1,l=e.hierarchy||[];for(let u=0;u<l.length;u++){let f=l[u].keys;if(!(!f||f.length===0))if(f[0].morphTargets){let m={},g;for(g=0;g<f.length;g++)if(f[g].morphTargets)for(let x=0;x<f[g].morphTargets.length;x++)m[f[g].morphTargets[x]]=-1;for(let x in m){let d=[],p=[];for(let _=0;_!==f[g].morphTargets.length;++_){let y=f[g];d.push(y.time),p.push(y.morphTarget===x?1:0)}s.push(new Ts(".morphTargetInfluence["+x+"]",d,p))}c=m.length*o}else{let m=".bones["+t[u].name+"]";n(Es,m+".position",f,"pos",s),n(As,m+".quaternion",f,"rot",s),n(Es,m+".scale",f,"scl",s)}}return s.length===0?null:new this(r,c,s,a)}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function Fx(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ts;case"vector":case"vector2":case"vector3":case"vector4":return Es;case"color":return dc;case"quaternion":return As;case"bool":case"boolean":return Qs;case"string":return er}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Bx(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Fx(i.type);if(i.times===void 0){let t=[],n=[];Lm(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var Zs={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},ch=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let m=l[u],g=l[u+1];if(m.global&&(m.lastIndex=0),m.test(h))return g}return null}}},Dm=new ch,ls=class{constructor(e){this.manager=e!==void 0?e:Dm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};ls.DEFAULT_MATERIAL_NAME="__DEFAULT";var qs={},Df=class extends Error{constructor(e,t){super(e),this.response=t}},Hr=class extends ls{constructor(e){super(e),this.mimeType="",this.responseType=""}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Zs.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(qs[e]!==void 0){qs[e].push({onLoad:t,onProgress:n,onError:s});return}qs[e]=[],qs[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=qs[e],u=l.body.getReader(),f=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),m=f?parseInt(f):0,g=m!==0,x=0,d=new ReadableStream({start(p){_();function _(){u.read().then(({done:y,value:v})=>{if(y)p.close();else{x+=v.byteLength;let S=new ProgressEvent("progress",{lengthComputable:g,loaded:x,total:m});for(let M=0,R=h.length;M<R;M++){let C=h[M];C.onProgress&&C.onProgress(S)}p.enqueue(v),_()}},y=>{p.error(y)})}}});return new Response(d)}else throw new Df(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return l.json();default:if(a==="")return l.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),f=u&&u[1]?u[1].toLowerCase():void 0,m=new TextDecoder(f);return l.arrayBuffer().then(g=>m.decode(g))}}}).then(l=>{Zs.add(e,l);let h=qs[e];delete qs[e];for(let u=0,f=h.length;u<f;u++){let m=h[u];m.onLoad&&m.onLoad(l)}}).catch(l=>{let h=qs[e];if(h===void 0)throw this.manager.itemError(e),l;delete qs[e];for(let u=0,f=h.length;u<f;u++){let m=h[u];m.onError&&m.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var lh=class extends ls{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Zs.get(e);if(o!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o;let a=Lo("img");function c(){h(),Zs.add(e,this),t&&t(this),r.manager.itemEnd(e)}function l(u){h(),s&&s(u),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(e),a.src=e,a}};var mc=class extends ls{constructor(e){super(e)}load(e,t,n,s){let r=this,o=new Oo,a=new Hr(this.manager);return a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setPath(this.path),a.setWithCredentials(r.withCredentials),a.load(e,function(c){let l;try{l=r.parse(c)}catch(h){if(s!==void 0)s(h);else{console.error(h);return}}l.image!==void 0?o.image=l.image:l.data!==void 0&&(o.image.width=l.width,o.image.height=l.height,o.image.data=l.data),o.wrapS=l.wrapS!==void 0?l.wrapS:Gi,o.wrapT=l.wrapT!==void 0?l.wrapT:Gi,o.magFilter=l.magFilter!==void 0?l.magFilter:xn,o.minFilter=l.minFilter!==void 0?l.minFilter:xn,o.anisotropy=l.anisotropy!==void 0?l.anisotropy:1,l.colorSpace!==void 0&&(o.colorSpace=l.colorSpace),l.flipY!==void 0&&(o.flipY=l.flipY),l.format!==void 0&&(o.format=l.format),l.type!==void 0&&(o.type=l.type),l.mipmaps!==void 0&&(o.mipmaps=l.mipmaps,o.minFilter=Yi),l.mipmapCount===1&&(o.minFilter=xn),l.generateMipmaps!==void 0&&(o.generateMipmaps=l.generateMipmaps),o.needsUpdate=!0,t&&t(o,l)},n,s),o}},hs=class extends ls{constructor(e){super(e)}load(e,t,n,s){let r=new kn,o=new lh(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Wr=class extends sn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new je(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},gc=class extends Wr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new je(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Mf=new st,U0=new X,F0=new X,xc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Xe(512,512),this.map=null,this.mapPass=null,this.matrix=new st,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ws,this._frameExtents=new Xe(1,1),this._viewportCount=1,this._viewports=[new Gt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;U0.setFromMatrixPosition(e.matrixWorld),t.position.copy(U0),F0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(F0),t.updateMatrixWorld(),Mf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Mf),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Mf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Nf=class extends xc{constructor(){super(new In(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=Fr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},_c=class extends Wr{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.target=new sn,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Nf}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},B0=new st,Da=new X,Sf=new X,Uf=class extends xc{constructor(){super(new In(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Xe(4,2),this._viewportCount=6,this._viewports=[new Gt(2,1,1,1),new Gt(0,1,1,1),new Gt(3,1,1,1),new Gt(1,1,1,1),new Gt(3,0,1,1),new Gt(1,0,1,1)],this._cubeDirections=[new X(1,0,0),new X(-1,0,0),new X(0,0,1),new X(0,0,-1),new X(0,1,0),new X(0,-1,0)],this._cubeUps=[new X(0,1,0),new X(0,1,0),new X(0,1,0),new X(0,1,0),new X(0,0,1),new X(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Da.setFromMatrixPosition(e.matrixWorld),n.position.copy(Da),Sf.copy(n.position),Sf.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Sf),n.updateMatrixWorld(),s.makeTranslation(-Da.x,-Da.y,-Da.z),B0.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(B0)}},vc=class extends Wr{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Uf}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},tr=class extends Xa{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ff=class extends xc{constructor(){super(new tr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Xr=class extends Wr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.target=new sn,this.shadow=new Ff}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var nr=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var yc=class extends ls{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Zs.get(e);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(l=>{t&&t(l),r.manager.itemEnd(e)}).catch(l=>{s&&s(l)});return}return setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o}let a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader;let c=fetch(e,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(l){return Zs.add(e,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){s&&s(l),Zs.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});Zs.add(e,c),r.manager.itemStart(e)}};var hh=class extends In{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}};var sd="\\[\\]\\.:\\/",Ox=new RegExp("["+sd+"]","g"),rd="[^"+sd+"]",kx="[^"+sd.replace("\\.","")+"]",zx=/((?:WC+[\/:])*)/.source.replace("WC",rd),Vx=/(WCOD+)?/.source.replace("WCOD",kx),Gx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",rd),Hx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",rd),Wx=new RegExp("^"+zx+Vx+Gx+Hx+"$"),Xx=["material","materials","bones","map"],Bf=class{constructor(e,t,n){let s=n||un.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},un=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ox,"")}static parseTrackName(e){let t=Wx.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Xx.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};un.Composite=Bf;un.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};un.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};un.prototype.GetterByBindingType=[un.prototype._getValue_direct,un.prototype._getValue_array,un.prototype._getValue_arrayElement,un.prototype._getValue_toArray];un.prototype.SetterByBindingTypeAndVersioning=[[un.prototype._setValue_direct,un.prototype._setValue_direct_setNeedsUpdate,un.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[un.prototype._setValue_array,un.prototype._setValue_array_setNeedsUpdate,un.prototype._setValue_array_setMatrixWorldNeedsUpdate],[un.prototype._setValue_arrayElement,un.prototype._setValue_arrayElement_setNeedsUpdate,un.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[un.prototype._setValue_fromArray,un.prototype._setValue_fromArray_setNeedsUpdate,un.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var tS=new Float32Array(1);function od(i,e,t,n){let s=qx(n);switch(t){case Yf:return i*e;case Zf:return i*e;case Kf:return i*e*2;case Ah:return i*e/s.components*s.byteLength;case Eh:return i*e/s.components*s.byteLength;case Sc:return i*e*2/s.components*s.byteLength;case Rh:return i*e*2/s.components*s.byteLength;case Mc:return i*e*3/s.components*s.byteLength;case Pi:return i*e*4/s.components*s.byteLength;case Ch:return i*e*4/s.components*s.byteLength;case wc:case Tc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ac:case Ec:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ph:case Dh:return Math.max(i,16)*Math.max(e,8)/4;case Ih:case Lh:return Math.max(i,8)*Math.max(e,8)/2;case Nh:case Uh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Fh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Bh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Oh:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case kh:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case zh:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Vh:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Gh:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Hh:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Wh:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Xh:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case qh:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Yh:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Zh:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Kh:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case jh:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Rc:case $h:case Jh:return Math.ceil(i/4)*Math.ceil(e/4)*16;case jf:case Qh:return Math.ceil(i/4)*Math.ceil(e/4)*8;case eu:case tu:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function qx(i){switch(i){case Cs:case Wf:return{byteLength:1,components:1};case Zo:case Xf:case Ii:return{byteLength:2,components:1};case wh:case Th:return{byteLength:2,components:4};case Is:case Sh:case Zn:return{byteLength:4,components:1};case qf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"175"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="175");function ig(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Zx(i){let e=new WeakMap;function t(a,c){let l=a.array,h=a.usage,u=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,h),a.onUploadCallback();let m;if(l instanceof Float32Array)m=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)m=i.SHORT;else if(l instanceof Uint32Array)m=i.UNSIGNED_INT;else if(l instanceof Int32Array)m=i.INT;else if(l instanceof Int8Array)m=i.BYTE;else if(l instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:m,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((m,g)=>m.start-g.start);let f=0;for(let m=1;m<u.length;m++){let g=u[f],x=u[m];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++f,u[f]=x)}u.length=f+1;for(let m=0,g=u.length;m<g;m++){let x=u[m];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var Kx=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,jx=`#ifdef USE_ALPHAHASH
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
#endif`,$x=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Jx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Qx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,e_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,t_=`#ifdef USE_AOMAP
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
#endif`,n_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,i_=`#ifdef USE_BATCHING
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
#endif`,s_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,r_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,o_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,a_=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,c_=`#ifdef USE_IRIDESCENCE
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
#endif`,l_=`#ifdef USE_BUMPMAP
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
#endif`,h_=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,u_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,f_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,d_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,p_=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,m_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,g_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,x_=`#if defined( USE_COLOR_ALPHA )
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
#endif`,__=`#define PI 3.141592653589793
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
} // validated`,v_=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,y_=`vec3 transformedNormal = objectNormal;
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
#endif`,b_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,M_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,S_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,w_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,T_="gl_FragColor = linearToOutputTexel( gl_FragColor );",A_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,E_=`#ifdef USE_ENVMAP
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
#endif`,R_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,C_=`#ifdef USE_ENVMAP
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
#endif`,I_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,P_=`#ifdef USE_ENVMAP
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
#endif`,L_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,D_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,N_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,U_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,F_=`#ifdef USE_GRADIENTMAP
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
}`,B_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,O_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,k_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,z_=`uniform bool receiveShadow;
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
#endif`,V_=`#ifdef USE_ENVMAP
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
#endif`,G_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,H_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,W_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,X_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,q_=`PhysicalMaterial material;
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
#endif`,Y_=`struct PhysicalMaterial {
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
}`,Z_=`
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
#endif`,K_=`#if defined( RE_IndirectDiffuse )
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
#endif`,j_=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,$_=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,J_=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Q_=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ev=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,tv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,nv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,iv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,sv=`#if defined( USE_POINTS_UV )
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
#endif`,rv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ov=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,av=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,cv=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,lv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hv=`#ifdef USE_MORPHTARGETS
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
#endif`,uv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,dv=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,pv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,mv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,xv=`#ifdef USE_NORMALMAP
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
#endif`,_v=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,vv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,yv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,bv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Mv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Sv=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,wv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Tv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Av=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ev=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Rv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Cv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Iv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Pv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Lv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Dv=`float getShadowMask() {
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
}`,Nv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Uv=`#ifdef USE_SKINNING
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
#endif`,Fv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Bv=`#ifdef USE_SKINNING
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
#endif`,Ov=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,kv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,zv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Vv=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Gv=`#ifdef USE_TRANSMISSION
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
#endif`,Hv=`#ifdef USE_TRANSMISSION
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
#endif`,Wv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Xv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,qv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Yv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Zv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Kv=`uniform sampler2D t2D;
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
}`,jv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$v=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Jv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Qv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ey=`#include <common>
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
}`,ty=`#if DEPTH_PACKING == 3200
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
}`,ny=`#define DISTANCE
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
}`,iy=`#define DISTANCE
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
}`,sy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ry=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,oy=`uniform float scale;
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
}`,ay=`uniform vec3 diffuse;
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
}`,cy=`#include <common>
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
}`,ly=`uniform vec3 diffuse;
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
}`,hy=`#define LAMBERT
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
}`,uy=`#define LAMBERT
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
}`,fy=`#define MATCAP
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
}`,dy=`#define MATCAP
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
}`,py=`#define NORMAL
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
}`,my=`#define NORMAL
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
}`,gy=`#define PHONG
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
}`,xy=`#define PHONG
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
}`,_y=`#define STANDARD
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
}`,vy=`#define STANDARD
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
}`,yy=`#define TOON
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
}`,by=`#define TOON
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
}`,My=`uniform float size;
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
}`,Sy=`uniform vec3 diffuse;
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
}`,wy=`#include <common>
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
}`,Ty=`uniform vec3 color;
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
}`,Ay=`uniform float rotation;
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
}`,Ey=`uniform vec3 diffuse;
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
}`,xt={alphahash_fragment:Kx,alphahash_pars_fragment:jx,alphamap_fragment:$x,alphamap_pars_fragment:Jx,alphatest_fragment:Qx,alphatest_pars_fragment:e_,aomap_fragment:t_,aomap_pars_fragment:n_,batching_pars_vertex:i_,batching_vertex:s_,begin_vertex:r_,beginnormal_vertex:o_,bsdfs:a_,iridescence_fragment:c_,bumpmap_pars_fragment:l_,clipping_planes_fragment:h_,clipping_planes_pars_fragment:u_,clipping_planes_pars_vertex:f_,clipping_planes_vertex:d_,color_fragment:p_,color_pars_fragment:m_,color_pars_vertex:g_,color_vertex:x_,common:__,cube_uv_reflection_fragment:v_,defaultnormal_vertex:y_,displacementmap_pars_vertex:b_,displacementmap_vertex:M_,emissivemap_fragment:S_,emissivemap_pars_fragment:w_,colorspace_fragment:T_,colorspace_pars_fragment:A_,envmap_fragment:E_,envmap_common_pars_fragment:R_,envmap_pars_fragment:C_,envmap_pars_vertex:I_,envmap_physical_pars_fragment:V_,envmap_vertex:P_,fog_vertex:L_,fog_pars_vertex:D_,fog_fragment:N_,fog_pars_fragment:U_,gradientmap_pars_fragment:F_,lightmap_pars_fragment:B_,lights_lambert_fragment:O_,lights_lambert_pars_fragment:k_,lights_pars_begin:z_,lights_toon_fragment:G_,lights_toon_pars_fragment:H_,lights_phong_fragment:W_,lights_phong_pars_fragment:X_,lights_physical_fragment:q_,lights_physical_pars_fragment:Y_,lights_fragment_begin:Z_,lights_fragment_maps:K_,lights_fragment_end:j_,logdepthbuf_fragment:$_,logdepthbuf_pars_fragment:J_,logdepthbuf_pars_vertex:Q_,logdepthbuf_vertex:ev,map_fragment:tv,map_pars_fragment:nv,map_particle_fragment:iv,map_particle_pars_fragment:sv,metalnessmap_fragment:rv,metalnessmap_pars_fragment:ov,morphinstance_vertex:av,morphcolor_vertex:cv,morphnormal_vertex:lv,morphtarget_pars_vertex:hv,morphtarget_vertex:uv,normal_fragment_begin:fv,normal_fragment_maps:dv,normal_pars_fragment:pv,normal_pars_vertex:mv,normal_vertex:gv,normalmap_pars_fragment:xv,clearcoat_normal_fragment_begin:_v,clearcoat_normal_fragment_maps:vv,clearcoat_pars_fragment:yv,iridescence_pars_fragment:bv,opaque_fragment:Mv,packing:Sv,premultiplied_alpha_fragment:wv,project_vertex:Tv,dithering_fragment:Av,dithering_pars_fragment:Ev,roughnessmap_fragment:Rv,roughnessmap_pars_fragment:Cv,shadowmap_pars_fragment:Iv,shadowmap_pars_vertex:Pv,shadowmap_vertex:Lv,shadowmask_pars_fragment:Dv,skinbase_vertex:Nv,skinning_pars_vertex:Uv,skinning_vertex:Fv,skinnormal_vertex:Bv,specularmap_fragment:Ov,specularmap_pars_fragment:kv,tonemapping_fragment:zv,tonemapping_pars_fragment:Vv,transmission_fragment:Gv,transmission_pars_fragment:Hv,uv_pars_fragment:Wv,uv_pars_vertex:Xv,uv_vertex:qv,worldpos_vertex:Yv,background_vert:Zv,background_frag:Kv,backgroundCube_vert:jv,backgroundCube_frag:$v,cube_vert:Jv,cube_frag:Qv,depth_vert:ey,depth_frag:ty,distanceRGBA_vert:ny,distanceRGBA_frag:iy,equirect_vert:sy,equirect_frag:ry,linedashed_vert:oy,linedashed_frag:ay,meshbasic_vert:cy,meshbasic_frag:ly,meshlambert_vert:hy,meshlambert_frag:uy,meshmatcap_vert:fy,meshmatcap_frag:dy,meshnormal_vert:py,meshnormal_frag:my,meshphong_vert:gy,meshphong_frag:xy,meshphysical_vert:_y,meshphysical_frag:vy,meshtoon_vert:yy,meshtoon_frag:by,points_vert:My,points_frag:Sy,shadow_vert:wy,shadow_frag:Ty,sprite_vert:Ay,sprite_frag:Ey},Ke={common:{diffuse:{value:new je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Et},alphaMap:{value:null},alphaMapTransform:{value:new Et},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Et}},envmap:{envMap:{value:null},envMapRotation:{value:new Et},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Et}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Et}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Et},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Et},normalScale:{value:new Xe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Et},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Et}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Et}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Et}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new je(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Et},alphaTest:{value:0},uvTransform:{value:new Et}},sprite:{diffuse:{value:new je(16777215)},opacity:{value:1},center:{value:new Xe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Et},alphaMap:{value:null},alphaMapTransform:{value:new Et},alphaTest:{value:0}}},Ps={basic:{uniforms:ti([Ke.common,Ke.specularmap,Ke.envmap,Ke.aomap,Ke.lightmap,Ke.fog]),vertexShader:xt.meshbasic_vert,fragmentShader:xt.meshbasic_frag},lambert:{uniforms:ti([Ke.common,Ke.specularmap,Ke.envmap,Ke.aomap,Ke.lightmap,Ke.emissivemap,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,Ke.fog,Ke.lights,{emissive:{value:new je(0)}}]),vertexShader:xt.meshlambert_vert,fragmentShader:xt.meshlambert_frag},phong:{uniforms:ti([Ke.common,Ke.specularmap,Ke.envmap,Ke.aomap,Ke.lightmap,Ke.emissivemap,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,Ke.fog,Ke.lights,{emissive:{value:new je(0)},specular:{value:new je(1118481)},shininess:{value:30}}]),vertexShader:xt.meshphong_vert,fragmentShader:xt.meshphong_frag},standard:{uniforms:ti([Ke.common,Ke.envmap,Ke.aomap,Ke.lightmap,Ke.emissivemap,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,Ke.roughnessmap,Ke.metalnessmap,Ke.fog,Ke.lights,{emissive:{value:new je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:xt.meshphysical_vert,fragmentShader:xt.meshphysical_frag},toon:{uniforms:ti([Ke.common,Ke.aomap,Ke.lightmap,Ke.emissivemap,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,Ke.gradientmap,Ke.fog,Ke.lights,{emissive:{value:new je(0)}}]),vertexShader:xt.meshtoon_vert,fragmentShader:xt.meshtoon_frag},matcap:{uniforms:ti([Ke.common,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,Ke.fog,{matcap:{value:null}}]),vertexShader:xt.meshmatcap_vert,fragmentShader:xt.meshmatcap_frag},points:{uniforms:ti([Ke.points,Ke.fog]),vertexShader:xt.points_vert,fragmentShader:xt.points_frag},dashed:{uniforms:ti([Ke.common,Ke.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:xt.linedashed_vert,fragmentShader:xt.linedashed_frag},depth:{uniforms:ti([Ke.common,Ke.displacementmap]),vertexShader:xt.depth_vert,fragmentShader:xt.depth_frag},normal:{uniforms:ti([Ke.common,Ke.bumpmap,Ke.normalmap,Ke.displacementmap,{opacity:{value:1}}]),vertexShader:xt.meshnormal_vert,fragmentShader:xt.meshnormal_frag},sprite:{uniforms:ti([Ke.sprite,Ke.fog]),vertexShader:xt.sprite_vert,fragmentShader:xt.sprite_frag},background:{uniforms:{uvTransform:{value:new Et},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:xt.background_vert,fragmentShader:xt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Et}},vertexShader:xt.backgroundCube_vert,fragmentShader:xt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:xt.cube_vert,fragmentShader:xt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:xt.equirect_vert,fragmentShader:xt.equirect_frag},distanceRGBA:{uniforms:ti([Ke.common,Ke.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:xt.distanceRGBA_vert,fragmentShader:xt.distanceRGBA_frag},shadow:{uniforms:ti([Ke.lights,Ke.fog,{color:{value:new je(0)},opacity:{value:1}}]),vertexShader:xt.shadow_vert,fragmentShader:xt.shadow_frag}};Ps.physical={uniforms:ti([Ps.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Et},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Et},clearcoatNormalScale:{value:new Xe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Et},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Et},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Et},sheen:{value:0},sheenColor:{value:new je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Et},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Et},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Et},transmissionSamplerSize:{value:new Xe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Et},attenuationDistance:{value:0},attenuationColor:{value:new je(0)},specularColor:{value:new je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Et},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Et},anisotropyVector:{value:new Xe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Et}}]),vertexShader:xt.meshphysical_vert,fragmentShader:xt.meshphysical_frag};var su={r:0,b:0,g:0},jr=new qi,Ry=new st;function Cy(i,e,t,n,s,r,o){let a=new je(0),c=r===!0?0:1,l,h,u=null,f=0,m=null;function g(y){let v=y.isScene===!0?y.background:null;return v&&v.isTexture&&(v=(y.backgroundBlurriness>0?t:e).get(v)),v}function x(y){let v=!1,S=g(y);S===null?p(a,c):S&&S.isColor&&(p(S,1),v=!0);let M=i.xr.getEnvironmentBlendMode();M==="additive"?n.buffers.color.setClear(0,0,0,1,o):M==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function d(y,v){let S=g(v);S&&(S.isCubeTexture||S.mapping===bc)?(h===void 0&&(h=new Jt(new bs(1,1,1),new gi({name:"BackgroundCubeMaterial",uniforms:Kr(Ps.backgroundCube.uniforms),vertexShader:Ps.backgroundCube.vertexShader,fragmentShader:Ps.backgroundCube.fragmentShader,side:jn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(M,R,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),jr.copy(v.backgroundRotation),jr.x*=-1,jr.y*=-1,jr.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(jr.y*=-1,jr.z*=-1),h.material.uniforms.envMap.value=S,h.material.uniforms.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Ry.makeRotationFromEuler(jr)),h.material.toneMapped=Ot.getTransfer(S.colorSpace)!==nn,(u!==S||f!==S.version||m!==i.toneMapping)&&(h.material.needsUpdate=!0,u=S,f=S.version,m=i.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new Jt(new cs(2,2),new gi({name:"BackgroundMaterial",uniforms:Kr(Ps.background.uniforms),vertexShader:Ps.background.vertexShader,fragmentShader:Ps.background.fragmentShader,side:as,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=Ot.getTransfer(S.colorSpace)!==nn,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(u!==S||f!==S.version||m!==i.toneMapping)&&(l.material.needsUpdate=!0,u=S,f=S.version,m=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function p(y,v){y.getRGB(su,nd(i)),n.buffers.color.setClear(su.r,su.g,su.b,v,o)}function _(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,v=1){a.set(y),c=v,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(y){c=y,p(a,c)},render:x,addToRenderList:d,dispose:_}}function Iy(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(b,P,F,L,B){let Y=!1,k=u(L,F,P);r!==k&&(r=k,l(r.object)),Y=m(b,L,F,B),Y&&g(b,L,F,B),B!==null&&e.update(B,i.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,v(b,P,F,L),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(B).buffer))}function c(){return i.createVertexArray()}function l(b){return i.bindVertexArray(b)}function h(b){return i.deleteVertexArray(b)}function u(b,P,F){let L=F.wireframe===!0,B=n[b.id];B===void 0&&(B={},n[b.id]=B);let Y=B[P.id];Y===void 0&&(Y={},B[P.id]=Y);let k=Y[L];return k===void 0&&(k=f(c()),Y[L]=k),k}function f(b){let P=[],F=[],L=[];for(let B=0;B<t;B++)P[B]=0,F[B]=0,L[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:F,attributeDivisors:L,object:b,attributes:{},index:null}}function m(b,P,F,L){let B=r.attributes,Y=P.attributes,k=0,ne=F.getAttributes();for(let Z in ne)if(ne[Z].location>=0){let J=B[Z],he=Y[Z];if(he===void 0&&(Z==="instanceMatrix"&&b.instanceMatrix&&(he=b.instanceMatrix),Z==="instanceColor"&&b.instanceColor&&(he=b.instanceColor)),J===void 0||J.attribute!==he||he&&J.data!==he.data)return!0;k++}return r.attributesNum!==k||r.index!==L}function g(b,P,F,L){let B={},Y=P.attributes,k=0,ne=F.getAttributes();for(let Z in ne)if(ne[Z].location>=0){let J=Y[Z];J===void 0&&(Z==="instanceMatrix"&&b.instanceMatrix&&(J=b.instanceMatrix),Z==="instanceColor"&&b.instanceColor&&(J=b.instanceColor));let he={};he.attribute=J,J&&J.data&&(he.data=J.data),B[Z]=he,k++}r.attributes=B,r.attributesNum=k,r.index=L}function x(){let b=r.newAttributes;for(let P=0,F=b.length;P<F;P++)b[P]=0}function d(b){p(b,0)}function p(b,P){let F=r.newAttributes,L=r.enabledAttributes,B=r.attributeDivisors;F[b]=1,L[b]===0&&(i.enableVertexAttribArray(b),L[b]=1),B[b]!==P&&(i.vertexAttribDivisor(b,P),B[b]=P)}function _(){let b=r.newAttributes,P=r.enabledAttributes;for(let F=0,L=P.length;F<L;F++)P[F]!==b[F]&&(i.disableVertexAttribArray(F),P[F]=0)}function y(b,P,F,L,B,Y,k){k===!0?i.vertexAttribIPointer(b,P,F,B,Y):i.vertexAttribPointer(b,P,F,L,B,Y)}function v(b,P,F,L){x();let B=L.attributes,Y=F.getAttributes(),k=P.defaultAttributeValues;for(let ne in Y){let Z=Y[ne];if(Z.location>=0){let pe=B[ne];if(pe===void 0&&(ne==="instanceMatrix"&&b.instanceMatrix&&(pe=b.instanceMatrix),ne==="instanceColor"&&b.instanceColor&&(pe=b.instanceColor)),pe!==void 0){let J=pe.normalized,he=pe.itemSize,Me=e.get(pe);if(Me===void 0)continue;let Be=Me.buffer,le=Me.type,Te=Me.bytesPerElement,Ae=le===i.INT||le===i.UNSIGNED_INT||pe.gpuType===Sh;if(pe.isInterleavedBufferAttribute){let Ee=pe.data,ke=Ee.stride,Je=pe.offset;if(Ee.isInstancedInterleavedBuffer){for(let He=0;He<Z.locationSize;He++)p(Z.location+He,Ee.meshPerAttribute);b.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Ee.meshPerAttribute*Ee.count)}else for(let He=0;He<Z.locationSize;He++)d(Z.location+He);i.bindBuffer(i.ARRAY_BUFFER,Be);for(let He=0;He<Z.locationSize;He++)y(Z.location+He,he/Z.locationSize,le,J,ke*Te,(Je+he/Z.locationSize*He)*Te,Ae)}else{if(pe.isInstancedBufferAttribute){for(let Ee=0;Ee<Z.locationSize;Ee++)p(Z.location+Ee,pe.meshPerAttribute);b.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=pe.meshPerAttribute*pe.count)}else for(let Ee=0;Ee<Z.locationSize;Ee++)d(Z.location+Ee);i.bindBuffer(i.ARRAY_BUFFER,Be);for(let Ee=0;Ee<Z.locationSize;Ee++)y(Z.location+Ee,he/Z.locationSize,le,J,he*Te,he/Z.locationSize*Ee*Te,Ae)}}else if(k!==void 0){let J=k[ne];if(J!==void 0)switch(J.length){case 2:i.vertexAttrib2fv(Z.location,J);break;case 3:i.vertexAttrib3fv(Z.location,J);break;case 4:i.vertexAttrib4fv(Z.location,J);break;default:i.vertexAttrib1fv(Z.location,J)}}}}_()}function S(){C();for(let b in n){let P=n[b];for(let F in P){let L=P[F];for(let B in L)h(L[B].object),delete L[B];delete P[F]}delete n[b]}}function M(b){if(n[b.id]===void 0)return;let P=n[b.id];for(let F in P){let L=P[F];for(let B in L)h(L[B].object),delete L[B];delete P[F]}delete n[b.id]}function R(b){for(let P in n){let F=n[P];if(F[b.id]===void 0)continue;let L=F[b.id];for(let B in L)h(L[B].object),delete L[B];delete F[b.id]}}function C(){w(),o=!0,r!==s&&(r=s,l(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:w,dispose:S,releaseStatesOfGeometry:M,releaseStatesOfProgram:R,initAttributes:x,enableAttribute:d,disableUnusedAttributes:_}}function Py(i,e,t){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function o(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function a(l,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let m=0;for(let g=0;g<u;g++)m+=h[g];t.update(m,n,1)}function c(l,h,u,f){if(u===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let g=0;g<l.length;g++)o(l[g],h[g],f[g]);else{m.multiDrawArraysInstancedWEBGL(n,l,0,h,0,f,0,u);let g=0;for(let x=0;x<u;x++)g+=h[x]*f[x];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function Ly(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let R=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(R){return!(R!==Pi&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(R){let C=R===Ii&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==Cs&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Zn&&!C)}function c(R){if(R==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.logarithmicDepthBuffer===!0,f=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=g>0,M=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:m,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:d,maxAttributes:p,maxVertexUniforms:_,maxVaryings:y,maxFragmentUniforms:v,vertexTextures:S,maxSamples:M}}function Dy(i){let e=this,t=null,n=0,s=!1,r=!1,o=new vs,a=new Et,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let m=u.length!==0||f||n!==0||s;return s=f,n=u.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,m){let g=u.clippingPlanes,x=u.clipIntersection,d=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!d)r?h(null):l();else{let _=r?0:n,y=_*4,v=p.clippingState||null;c.value=v,v=h(g,f,y,m);for(let S=0;S!==y;++S)v[S]=t[S];p.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,m,g){let x=u!==null?u.length:0,d=null;if(x!==0){if(d=c.value,g!==!0||d===null){let p=m+x*4,_=f.matrixWorldInverse;a.getNormalMatrix(_),(d===null||d.length<p)&&(d=new Float32Array(p));for(let y=0,v=m;y!==x;++y,v+=4)o.copy(u[y]).applyMatrix4(_,a),o.normal.toArray(d,v),d[v+3]=o.constant}c.value=d,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,d}}function Ny(i){let e=new WeakMap;function t(o,a){return a===qo?o.mapping=qr:a===bh&&(o.mapping=Yr),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===qo||a===bh)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new Zl(c.height);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var Qo=4,Nm=[.125,.215,.35,.446,.526,.582],Qr=20,ad=new tr,Um=new je,cd=null,ld=0,hd=0,ud=!1,Jr=(1+Math.sqrt(5))/2,Jo=1/Jr,Fm=[new X(-Jr,Jo,0),new X(Jr,Jo,0),new X(-Jo,0,Jr),new X(Jo,0,Jr),new X(0,Jr,-Jo),new X(0,Jr,Jo),new X(-1,1,-1),new X(1,1,-1),new X(-1,1,1),new X(1,1,1)],Uy=new X,ta=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=Uy}=r;cd=this._renderer.getRenderTarget(),ld=this._renderer.getActiveCubeFace(),hd=this._renderer.getActiveMipmapLevel(),ud=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,a),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=km(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Om(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(cd,ld,hd),this._renderer.xr.enabled=ud,e.scissorTest=!1,ru(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===qr||e.mapping===Yr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),cd=this._renderer.getRenderTarget(),ld=this._renderer.getActiveCubeFace(),hd=this._renderer.getActiveMipmapLevel(),ud=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:xn,minFilter:xn,generateMipmaps:!1,type:Ii,format:Pi,colorSpace:On,depthBuffer:!1},s=Bm(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Bm(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Fy(r)),this._blurMaterial=By(r,e,t)}return s}_compileMaterial(e){let t=new Jt(this._lodPlanes[0],e);this._renderer.compile(t,ad)}_sceneToCubeUV(e,t,n,s,r){let c=new In(90,1,t,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,m=u.toneMapping;u.getClearColor(Um),u.toneMapping=us,u.autoClear=!1;let g=new Yn({name:"PMREM.Background",side:jn,depthWrite:!1,depthTest:!1}),x=new Jt(new bs,g),d=!1,p=e.background;p?p.isColor&&(g.color.copy(p),e.background=null,d=!0):(g.color.copy(Um),d=!0);for(let _=0;_<6;_++){let y=_%3;y===0?(c.up.set(0,l[_],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[_],r.y,r.z)):y===1?(c.up.set(0,0,l[_]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[_],r.z)):(c.up.set(0,l[_],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[_]));let v=this._cubeSize;ru(s,y*v,_>2?v:0,v,v),u.setRenderTarget(s),d&&u.render(x,c),u.render(e,c)}x.geometry.dispose(),x.material.dispose(),u.toneMapping=m,u.autoClear=f,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===qr||e.mapping===Yr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=km()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Om());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Jt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let c=this._cubeSize;ru(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,ad)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Fm[(s-r-1)%Fm.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Jt(this._lodPlanes[s],l),f=l.uniforms,m=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*Qr-1),x=r/g,d=isFinite(r)?1+Math.floor(h*x):Qr;d>Qr&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${Qr}`);let p=[],_=0;for(let R=0;R<Qr;++R){let C=R/x,w=Math.exp(-C*C/2);p.push(w),R===0?_+=w:R<d&&(_+=2*w)}for(let R=0;R<p.length;R++)p[R]=p[R]/_;f.envMap.value=e.texture,f.samples.value=d,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:y}=this;f.dTheta.value=g,f.mipInt.value=y-n;let v=this._sizeLods[s],S=3*v*(s>y-Qo?s-y+Qo:0),M=4*(this._cubeSize-v);ru(t,S,M,3*v,2*v),c.setRenderTarget(t),c.render(u,ad)}};function Fy(i){let e=[],t=[],n=[],s=i,r=i-Qo+1+Nm.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let c=1/a;o>i-Qo?c=Nm[o-i+Qo-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),h=-l,u=1+l,f=[h,h,u,h,u,u,h,h,u,u,h,u],m=6,g=6,x=3,d=2,p=1,_=new Float32Array(x*g*m),y=new Float32Array(d*g*m),v=new Float32Array(p*g*m);for(let M=0;M<m;M++){let R=M%3*2/3-1,C=M>2?0:-1,w=[R,C,0,R+2/3,C,0,R+2/3,C+1,0,R,C,0,R+2/3,C+1,0,R,C+1,0];_.set(w,x*g*M),y.set(f,d*g*M);let b=[M,M,M,M,M,M];v.set(b,p*g*M)}let S=new kt;S.setAttribute("position",new At(_,x)),S.setAttribute("uv",new At(y,d)),S.setAttribute("faceIndex",new At(v,p)),e.push(S),s>Qo&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Bm(i,e,t){let n=new mi(i,e,t);return n.texture.mapping=bc,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ru(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function By(i,e,t){let n=new Float32Array(Qr),s=new X(0,1,0);return new gi({name:"SphericalGaussianBlur",defines:{n:Qr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:bd(),fragmentShader:`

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
		`,blending:ir,depthTest:!1,depthWrite:!1})}function Om(){return new gi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:bd(),fragmentShader:`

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
		`,blending:ir,depthTest:!1,depthWrite:!1})}function km(){return new gi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:bd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ir,depthTest:!1,depthWrite:!1})}function bd(){return`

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
	`}function Oy(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===qo||c===bh,h=c===qr||c===Yr;if(l||h){let u=e.get(a),f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return t===null&&(t=new ta(i)),u=l?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let m=a.image;return l&&m&&m.height>0||h&&m&&s(m)?(t===null&&(t=new ta(i)),u=l?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let c=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function ky(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Lc("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function zy(i,e,t,n){let s={},r=new WeakMap;function o(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",o),delete s[f.id];let m=r.get(f);m&&(e.remove(m),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function c(u){let f=u.attributes;for(let m in f)e.update(f[m],i.ARRAY_BUFFER)}function l(u){let f=[],m=u.index,g=u.attributes.position,x=0;if(m!==null){let _=m.array;x=m.version;for(let y=0,v=_.length;y<v;y+=3){let S=_[y+0],M=_[y+1],R=_[y+2];f.push(S,M,M,R,R,S)}}else if(g!==void 0){let _=g.array;x=g.version;for(let y=0,v=_.length/3-1;y<v;y+=3){let S=y+0,M=y+1,R=y+2;f.push(S,M,M,R,R,S)}}else return;let d=new(td(f)?Wa:Ha)(f,1);d.version=x;let p=r.get(u);p&&e.remove(p),r.set(u,d)}function h(u){let f=r.get(u);if(f){let m=u.index;m!==null&&f.version<m.version&&l(u)}else l(u);return r.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function Vy(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,m){i.drawElements(n,m,r,f*o),t.update(m,n,1)}function l(f,m,g){g!==0&&(i.drawElementsInstanced(n,m,r,f*o,g),t.update(m,n,g))}function h(f,m,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,m,0,r,f,0,g);let d=0;for(let p=0;p<g;p++)d+=m[p];t.update(d,n,1)}function u(f,m,g,x){if(g===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<f.length;p++)l(f[p]/o,m[p],x[p]);else{d.multiDrawElementsInstancedWEBGL(n,m,0,r,f,0,x,0,g);let p=0;for(let _=0;_<g;_++)p+=m[_]*x[_];t.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Gy(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Hy(i,e,t){let n=new WeakMap,s=new Gt;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let w=function(){R.dispose(),n.delete(a),a.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let m=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,d=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],y=0;m===!0&&(y=1),g===!0&&(y=2),x===!0&&(y=3);let v=a.attributes.position.count*y,S=1;v>e.maxTextureSize&&(S=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let M=new Float32Array(v*S*4*u),R=new Va(M,v,S,u);R.type=Zn,R.needsUpdate=!0;let C=y*4;for(let b=0;b<u;b++){let P=d[b],F=p[b],L=_[b],B=v*S*4*b;for(let Y=0;Y<P.count;Y++){let k=Y*C;m===!0&&(s.fromBufferAttribute(P,Y),M[B+k+0]=s.x,M[B+k+1]=s.y,M[B+k+2]=s.z,M[B+k+3]=0),g===!0&&(s.fromBufferAttribute(F,Y),M[B+k+4]=s.x,M[B+k+5]=s.y,M[B+k+6]=s.z,M[B+k+7]=0),x===!0&&(s.fromBufferAttribute(L,Y),M[B+k+8]=s.x,M[B+k+9]=s.y,M[B+k+10]=s.z,M[B+k+11]=L.itemSize===4?s.w:1)}}f={count:u,texture:R,size:new Xe(v,S)},n.set(a,f),a.addEventListener("dispose",w)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let m=0;for(let x=0;x<l.length;x++)m+=l[x];let g=a.morphTargetsRelative?1:1-m;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function Wy(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==l&&(e.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return u}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}var sg=new kn,zm=new zr(1,1),rg=new Va,og=new ql,ag=new qa,Vm=[],Gm=[],Hm=new Float32Array(16),Wm=new Float32Array(9),Xm=new Float32Array(4);function na(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Vm[s];if(r===void 0&&(r=new Float32Array(s),Vm[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function zn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Vn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function cu(i,e){let t=Gm[e];t===void 0&&(t=new Int32Array(e),Gm[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Xy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function qy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zn(t,e))return;i.uniform2fv(this.addr,e),Vn(t,e)}}function Yy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(zn(t,e))return;i.uniform3fv(this.addr,e),Vn(t,e)}}function Zy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zn(t,e))return;i.uniform4fv(this.addr,e),Vn(t,e)}}function Ky(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Vn(t,e)}else{if(zn(t,n))return;Xm.set(n),i.uniformMatrix2fv(this.addr,!1,Xm),Vn(t,n)}}function jy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Vn(t,e)}else{if(zn(t,n))return;Wm.set(n),i.uniformMatrix3fv(this.addr,!1,Wm),Vn(t,n)}}function $y(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Vn(t,e)}else{if(zn(t,n))return;Hm.set(n),i.uniformMatrix4fv(this.addr,!1,Hm),Vn(t,n)}}function Jy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Qy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zn(t,e))return;i.uniform2iv(this.addr,e),Vn(t,e)}}function e2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zn(t,e))return;i.uniform3iv(this.addr,e),Vn(t,e)}}function t2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zn(t,e))return;i.uniform4iv(this.addr,e),Vn(t,e)}}function n2(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function i2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zn(t,e))return;i.uniform2uiv(this.addr,e),Vn(t,e)}}function s2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zn(t,e))return;i.uniform3uiv(this.addr,e),Vn(t,e)}}function r2(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zn(t,e))return;i.uniform4uiv(this.addr,e),Vn(t,e)}}function o2(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(zm.compareFunction=Jf,r=zm):r=sg,t.setTexture2D(e||r,s)}function a2(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||og,s)}function c2(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||ag,s)}function l2(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||rg,s)}function h2(i){switch(i){case 5126:return Xy;case 35664:return qy;case 35665:return Yy;case 35666:return Zy;case 35674:return Ky;case 35675:return jy;case 35676:return $y;case 5124:case 35670:return Jy;case 35667:case 35671:return Qy;case 35668:case 35672:return e2;case 35669:case 35673:return t2;case 5125:return n2;case 36294:return i2;case 36295:return s2;case 36296:return r2;case 35678:case 36198:case 36298:case 36306:case 35682:return o2;case 35679:case 36299:case 36307:return a2;case 35680:case 36300:case 36308:case 36293:return c2;case 36289:case 36303:case 36311:case 36292:return l2}}function u2(i,e){i.uniform1fv(this.addr,e)}function f2(i,e){let t=na(e,this.size,2);i.uniform2fv(this.addr,t)}function d2(i,e){let t=na(e,this.size,3);i.uniform3fv(this.addr,t)}function p2(i,e){let t=na(e,this.size,4);i.uniform4fv(this.addr,t)}function m2(i,e){let t=na(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function g2(i,e){let t=na(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function x2(i,e){let t=na(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function _2(i,e){i.uniform1iv(this.addr,e)}function v2(i,e){i.uniform2iv(this.addr,e)}function y2(i,e){i.uniform3iv(this.addr,e)}function b2(i,e){i.uniform4iv(this.addr,e)}function M2(i,e){i.uniform1uiv(this.addr,e)}function S2(i,e){i.uniform2uiv(this.addr,e)}function w2(i,e){i.uniform3uiv(this.addr,e)}function T2(i,e){i.uniform4uiv(this.addr,e)}function A2(i,e,t){let n=this.cache,s=e.length,r=cu(t,s);zn(n,r)||(i.uniform1iv(this.addr,r),Vn(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||sg,r[o])}function E2(i,e,t){let n=this.cache,s=e.length,r=cu(t,s);zn(n,r)||(i.uniform1iv(this.addr,r),Vn(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||og,r[o])}function R2(i,e,t){let n=this.cache,s=e.length,r=cu(t,s);zn(n,r)||(i.uniform1iv(this.addr,r),Vn(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||ag,r[o])}function C2(i,e,t){let n=this.cache,s=e.length,r=cu(t,s);zn(n,r)||(i.uniform1iv(this.addr,r),Vn(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||rg,r[o])}function I2(i){switch(i){case 5126:return u2;case 35664:return f2;case 35665:return d2;case 35666:return p2;case 35674:return m2;case 35675:return g2;case 35676:return x2;case 5124:case 35670:return _2;case 35667:case 35671:return v2;case 35668:case 35672:return y2;case 35669:case 35673:return b2;case 5125:return M2;case 36294:return S2;case 36295:return w2;case 36296:return T2;case 35678:case 36198:case 36298:case 36306:case 35682:return A2;case 35679:case 36299:case 36307:return E2;case 35680:case 36300:case 36308:case 36293:return R2;case 36289:case 36303:case 36311:case 36292:return C2}}var dd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=h2(t.type)}},pd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=I2(t.type)}},md=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},fd=/(\w+)(\])?(\[|\.)?/g;function qm(i,e){i.seq.push(e),i.map[e.id]=e}function P2(i,e,t){let n=i.name,s=n.length;for(fd.lastIndex=0;;){let r=fd.exec(n),o=fd.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){qm(t,l===void 0?new dd(a,i,e):new pd(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new md(a),qm(t,u)),t=u}}}var ea=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);P2(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function Ym(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var L2=37297,D2=0;function N2(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Zm=new Et;function U2(i){Ot._getMatrix(Zm,Ot.workingColorSpace,i);let e=`mat3( ${Zm.elements.map(t=>t.toFixed(4))} )`;switch(Ot.getTransfer(i)){case ka:return[e,"LinearTransferOETF"];case nn:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Km(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+N2(i.getShaderSource(e),o)}else return s}function F2(i,e){let t=U2(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function B2(i,e){let t;switch(e){case sm:t="Linear";break;case rm:t="Reinhard";break;case om:t="Cineon";break;case am:t="ACESFilmic";break;case lm:t="AgX";break;case hm:t="Neutral";break;case cm:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var ou=new X;function O2(){Ot.getLuminanceCoefficients(ou);let i=ou.x.toFixed(4),e=ou.y.toFixed(4),t=ou.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function k2(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Dc).join(`
`)}function z2(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function V2(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Dc(i){return i!==""}function jm(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function $m(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var G2=/^[ \t]*#include +<([\w\d./]+)>/gm;function gd(i){return i.replace(G2,W2)}var H2=new Map;function W2(i,e){let t=xt[e];if(t===void 0){let n=H2.get(e);if(n!==void 0)t=xt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return gd(t)}var X2=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Jm(i){return i.replace(X2,q2)}function q2(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Qm(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function Y2(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===kf?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Xo?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Rs&&(e="SHADOWMAP_TYPE_VSM"),e}function Z2(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case qr:case Yr:e="ENVMAP_TYPE_CUBE";break;case bc:e="ENVMAP_TYPE_CUBE_UV";break}return e}function K2(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Yr&&(e="ENVMAP_MODE_REFRACTION"),e}function j2(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case yh:e="ENVMAP_BLENDING_MULTIPLY";break;case nm:e="ENVMAP_BLENDING_MIX";break;case im:e="ENVMAP_BLENDING_ADD";break}return e}function $2(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function J2(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=Y2(t),l=Z2(t),h=K2(t),u=j2(t),f=$2(t),m=k2(t),g=z2(r),x=s.createProgram(),d,p,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Dc).join(`
`),d.length>0&&(d+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Dc).join(`
`),p.length>0&&(p+=`
`)):(d=[Qm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Dc).join(`
`),p=[Qm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==us?"#define TONE_MAPPING":"",t.toneMapping!==us?xt.tonemapping_pars_fragment:"",t.toneMapping!==us?B2("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",xt.colorspace_pars_fragment,F2("linearToOutputTexel",t.outputColorSpace),O2(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Dc).join(`
`)),o=gd(o),o=jm(o,t),o=$m(o,t),a=gd(a),a=jm(a,t),a=$m(a,t),o=Jm(o),a=Jm(a),t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,d=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,p=["#define varying in",t.glslVersion===Ic?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ic?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=_+d+o,v=_+p+a,S=Ym(s,s.VERTEX_SHADER,y),M=Ym(s,s.FRAGMENT_SHADER,v);s.attachShader(x,S),s.attachShader(x,M),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function R(P){if(i.debug.checkShaderErrors){let F=s.getProgramInfoLog(x).trim(),L=s.getShaderInfoLog(S).trim(),B=s.getShaderInfoLog(M).trim(),Y=!0,k=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(Y=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,S,M);else{let ne=Km(s,S,"vertex"),Z=Km(s,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+F+`
`+ne+`
`+Z)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(L===""||B==="")&&(k=!1);k&&(P.diagnostics={runnable:Y,programLog:F,vertexShader:{log:L,prefix:d},fragmentShader:{log:B,prefix:p}})}s.deleteShader(S),s.deleteShader(M),C=new ea(s,x),w=V2(s,x)}let C;this.getUniforms=function(){return C===void 0&&R(this),C};let w;this.getAttributes=function(){return w===void 0&&R(this),w};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(x,L2)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=D2++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=S,this.fragmentShader=M,this}var Q2=0,xd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new _d(e),t.set(e,n)),n}},_d=class{constructor(e){this.id=Q2++,this.code=e,this.usedTimes=0}};function eb(i,e,t,n,s,r,o){let a=new Ga,c=new xd,l=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,m=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(w){return l.add(w),w===0?"uv":`uv${w}`}function d(w,b,P,F,L){let B=F.fog,Y=L.geometry,k=w.isMeshStandardMaterial?F.environment:null,ne=(w.isMeshStandardMaterial?t:e).get(w.envMap||k),Z=ne&&ne.mapping===bc?ne.image.height:null,pe=g[w.type];w.precision!==null&&(m=s.getMaxPrecision(w.precision),m!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",m,"instead."));let J=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,he=J!==void 0?J.length:0,Me=0;Y.morphAttributes.position!==void 0&&(Me=1),Y.morphAttributes.normal!==void 0&&(Me=2),Y.morphAttributes.color!==void 0&&(Me=3);let Be,le,Te,Ae;if(pe){let Ge=Ps[pe];Be=Ge.vertexShader,le=Ge.fragmentShader}else Be=w.vertexShader,le=w.fragmentShader,c.update(w),Te=c.getVertexShaderID(w),Ae=c.getFragmentShaderID(w);let Ee=i.getRenderTarget(),ke=i.state.buffers.depth.getReversed(),Je=L.isInstancedMesh===!0,He=L.isBatchedMesh===!0,N=!!w.map,q=!!w.matcap,G=!!ne,A=!!w.aoMap,ue=!!w.lightMap,H=!!w.bumpMap,K=!!w.normalMap,W=!!w.displacementMap,ve=!!w.emissiveMap,$=!!w.metalnessMap,I=!!w.roughnessMap,T=w.anisotropy>0,z=w.clearcoat>0,ee=w.dispersion>0,oe=w.iridescence>0,ie=w.sheen>0,fe=w.transmission>0,ye=T&&!!w.anisotropyMap,te=z&&!!w.clearcoatMap,me=z&&!!w.clearcoatNormalMap,ce=z&&!!w.clearcoatRoughnessMap,Re=oe&&!!w.iridescenceMap,Ze=oe&&!!w.iridescenceThicknessMap,We=ie&&!!w.sheenColorMap,ze=ie&&!!w.sheenRoughnessMap,et=!!w.specularMap,tt=!!w.specularColorMap,bt=!!w.specularIntensityMap,j=fe&&!!w.transmissionMap,Ue=fe&&!!w.thicknessMap,ge=!!w.gradientMap,Se=!!w.alphaMap,Pe=w.alphaTest>0,Oe=!!w.alphaHash,ct=!!w.extensions,Ht=us;w.toneMapped&&(Ee===null||Ee.isXRRenderTarget===!0)&&(Ht=i.toneMapping);let Le={shaderID:pe,shaderType:w.type,shaderName:w.name,vertexShader:Be,fragmentShader:le,defines:w.defines,customVertexShaderID:Te,customFragmentShaderID:Ae,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:m,batching:He,batchingColor:He&&L._colorsTexture!==null,instancing:Je,instancingColor:Je&&L.instanceColor!==null,instancingMorph:Je&&L.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:Ee===null?i.outputColorSpace:Ee.isXRRenderTarget===!0?Ee.texture.colorSpace:On,alphaToCoverage:!!w.alphaToCoverage,map:N,matcap:q,envMap:G,envMapMode:G&&ne.mapping,envMapCubeUVHeight:Z,aoMap:A,lightMap:ue,bumpMap:H,normalMap:K,displacementMap:f&&W,emissiveMap:ve,normalMapObjectSpace:K&&w.normalMapType===pm,normalMapTangentSpace:K&&w.normalMapType===iu,metalnessMap:$,roughnessMap:I,anisotropy:T,anisotropyMap:ye,clearcoat:z,clearcoatMap:te,clearcoatNormalMap:me,clearcoatRoughnessMap:ce,dispersion:ee,iridescence:oe,iridescenceMap:Re,iridescenceThicknessMap:Ze,sheen:ie,sheenColorMap:We,sheenRoughnessMap:ze,specularMap:et,specularColorMap:tt,specularIntensityMap:bt,transmission:fe,transmissionMap:j,thicknessMap:Ue,gradientMap:ge,opaque:w.transparent===!1&&w.blending===Lr&&w.alphaToCoverage===!1,alphaMap:Se,alphaTest:Pe,alphaHash:Oe,combine:w.combine,mapUv:N&&x(w.map.channel),aoMapUv:A&&x(w.aoMap.channel),lightMapUv:ue&&x(w.lightMap.channel),bumpMapUv:H&&x(w.bumpMap.channel),normalMapUv:K&&x(w.normalMap.channel),displacementMapUv:W&&x(w.displacementMap.channel),emissiveMapUv:ve&&x(w.emissiveMap.channel),metalnessMapUv:$&&x(w.metalnessMap.channel),roughnessMapUv:I&&x(w.roughnessMap.channel),anisotropyMapUv:ye&&x(w.anisotropyMap.channel),clearcoatMapUv:te&&x(w.clearcoatMap.channel),clearcoatNormalMapUv:me&&x(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ce&&x(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Re&&x(w.iridescenceMap.channel),iridescenceThicknessMapUv:Ze&&x(w.iridescenceThicknessMap.channel),sheenColorMapUv:We&&x(w.sheenColorMap.channel),sheenRoughnessMapUv:ze&&x(w.sheenRoughnessMap.channel),specularMapUv:et&&x(w.specularMap.channel),specularColorMapUv:tt&&x(w.specularColorMap.channel),specularIntensityMapUv:bt&&x(w.specularIntensityMap.channel),transmissionMapUv:j&&x(w.transmissionMap.channel),thicknessMapUv:Ue&&x(w.thicknessMap.channel),alphaMapUv:Se&&x(w.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(K||T),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!Y.attributes.uv&&(N||Se),fog:!!B,useFog:w.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:ke,skinning:L.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:he,morphTextureStride:Me,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ht,decodeVideoTexture:N&&w.map.isVideoTexture===!0&&Ot.getTransfer(w.map.colorSpace)===nn,decodeVideoTextureEmissive:ve&&w.emissiveMap.isVideoTexture===!0&&Ot.getTransfer(w.emissiveMap.colorSpace)===nn,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===En,flipSided:w.side===jn,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:ct&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ct&&w.extensions.multiDraw===!0||He)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return Le.vertexUv1s=l.has(1),Le.vertexUv2s=l.has(2),Le.vertexUv3s=l.has(3),l.clear(),Le}function p(w){let b=[];if(w.shaderID?b.push(w.shaderID):(b.push(w.customVertexShaderID),b.push(w.customFragmentShaderID)),w.defines!==void 0)for(let P in w.defines)b.push(P),b.push(w.defines[P]);return w.isRawShaderMaterial===!1&&(_(b,w),y(b,w),b.push(i.outputColorSpace)),b.push(w.customProgramCacheKey),b.join()}function _(w,b){w.push(b.precision),w.push(b.outputColorSpace),w.push(b.envMapMode),w.push(b.envMapCubeUVHeight),w.push(b.mapUv),w.push(b.alphaMapUv),w.push(b.lightMapUv),w.push(b.aoMapUv),w.push(b.bumpMapUv),w.push(b.normalMapUv),w.push(b.displacementMapUv),w.push(b.emissiveMapUv),w.push(b.metalnessMapUv),w.push(b.roughnessMapUv),w.push(b.anisotropyMapUv),w.push(b.clearcoatMapUv),w.push(b.clearcoatNormalMapUv),w.push(b.clearcoatRoughnessMapUv),w.push(b.iridescenceMapUv),w.push(b.iridescenceThicknessMapUv),w.push(b.sheenColorMapUv),w.push(b.sheenRoughnessMapUv),w.push(b.specularMapUv),w.push(b.specularColorMapUv),w.push(b.specularIntensityMapUv),w.push(b.transmissionMapUv),w.push(b.thicknessMapUv),w.push(b.combine),w.push(b.fogExp2),w.push(b.sizeAttenuation),w.push(b.morphTargetsCount),w.push(b.morphAttributeCount),w.push(b.numDirLights),w.push(b.numPointLights),w.push(b.numSpotLights),w.push(b.numSpotLightMaps),w.push(b.numHemiLights),w.push(b.numRectAreaLights),w.push(b.numDirLightShadows),w.push(b.numPointLightShadows),w.push(b.numSpotLightShadows),w.push(b.numSpotLightShadowsWithMaps),w.push(b.numLightProbes),w.push(b.shadowMapType),w.push(b.toneMapping),w.push(b.numClippingPlanes),w.push(b.numClipIntersection),w.push(b.depthPacking)}function y(w,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),w.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reverseDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),w.push(a.mask)}function v(w){let b=g[w.type],P;if(b){let F=Ps[b];P=Em.clone(F.uniforms)}else P=w.uniforms;return P}function S(w,b){let P;for(let F=0,L=h.length;F<L;F++){let B=h[F];if(B.cacheKey===b){P=B,++P.usedTimes;break}}return P===void 0&&(P=new J2(i,b,w,r),h.push(P)),P}function M(w){if(--w.usedTimes===0){let b=h.indexOf(w);h[b]=h[h.length-1],h.pop(),w.destroy()}}function R(w){c.remove(w)}function C(){c.dispose()}return{getParameters:d,getProgramCacheKey:p,getUniforms:v,acquireProgram:S,releaseProgram:M,releaseShaderCache:R,programs:h,dispose:C}}function tb(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function nb(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function eg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function tg(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u,f,m,g,x,d){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:f,material:m,groupOrder:g,renderOrder:u.renderOrder,z:x,group:d},i[e]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=m,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=x,p.group=d),e++,p}function a(u,f,m,g,x,d){let p=o(u,f,m,g,x,d);m.transmission>0?n.push(p):m.transparent===!0?s.push(p):t.push(p)}function c(u,f,m,g,x,d){let p=o(u,f,m,g,x,d);m.transmission>0?n.unshift(p):m.transparent===!0?s.unshift(p):t.unshift(p)}function l(u,f){t.length>1&&t.sort(u||nb),n.length>1&&n.sort(f||eg),s.length>1&&s.sort(f||eg)}function h(){for(let u=e,f=i.length;u<f;u++){let m=i[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function ib(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new tg,i.set(n,[o])):s>=r.length?(o=new tg,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function sb(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new X,color:new je};break;case"SpotLight":t={position:new X,direction:new X,color:new je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new X,color:new je,distance:0,decay:0};break;case"HemisphereLight":t={direction:new X,skyColor:new je,groundColor:new je};break;case"RectAreaLight":t={color:new je,position:new X,halfWidth:new X,halfHeight:new X};break}return i[e.id]=t,t}}}function rb(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var ob=0;function ab(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function cb(i){let e=new sb,t=rb(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new X);let s=new X,r=new st,o=new st;function a(l){let h=0,u=0,f=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let m=0,g=0,x=0,d=0,p=0,_=0,y=0,v=0,S=0,M=0,R=0;l.sort(ab);for(let w=0,b=l.length;w<b;w++){let P=l[w],F=P.color,L=P.intensity,B=P.distance,Y=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=F.r*L,u+=F.g*L,f+=F.b*L;else if(P.isLightProbe){for(let k=0;k<9;k++)n.probe[k].addScaledVector(P.sh.coefficients[k],L);R++}else if(P.isDirectionalLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let ne=P.shadow,Z=t.get(P);Z.shadowIntensity=ne.intensity,Z.shadowBias=ne.bias,Z.shadowNormalBias=ne.normalBias,Z.shadowRadius=ne.radius,Z.shadowMapSize=ne.mapSize,n.directionalShadow[m]=Z,n.directionalShadowMap[m]=Y,n.directionalShadowMatrix[m]=P.shadow.matrix,_++}n.directional[m]=k,m++}else if(P.isSpotLight){let k=e.get(P);k.position.setFromMatrixPosition(P.matrixWorld),k.color.copy(F).multiplyScalar(L),k.distance=B,k.coneCos=Math.cos(P.angle),k.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),k.decay=P.decay,n.spot[x]=k;let ne=P.shadow;if(P.map&&(n.spotLightMap[S]=P.map,S++,ne.updateMatrices(P),P.castShadow&&M++),n.spotLightMatrix[x]=ne.matrix,P.castShadow){let Z=t.get(P);Z.shadowIntensity=ne.intensity,Z.shadowBias=ne.bias,Z.shadowNormalBias=ne.normalBias,Z.shadowRadius=ne.radius,Z.shadowMapSize=ne.mapSize,n.spotShadow[x]=Z,n.spotShadowMap[x]=Y,v++}x++}else if(P.isRectAreaLight){let k=e.get(P);k.color.copy(F).multiplyScalar(L),k.halfWidth.set(P.width*.5,0,0),k.halfHeight.set(0,P.height*.5,0),n.rectArea[d]=k,d++}else if(P.isPointLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),k.distance=P.distance,k.decay=P.decay,P.castShadow){let ne=P.shadow,Z=t.get(P);Z.shadowIntensity=ne.intensity,Z.shadowBias=ne.bias,Z.shadowNormalBias=ne.normalBias,Z.shadowRadius=ne.radius,Z.shadowMapSize=ne.mapSize,Z.shadowCameraNear=ne.camera.near,Z.shadowCameraFar=ne.camera.far,n.pointShadow[g]=Z,n.pointShadowMap[g]=Y,n.pointShadowMatrix[g]=P.shadow.matrix,y++}n.point[g]=k,g++}else if(P.isHemisphereLight){let k=e.get(P);k.skyColor.copy(P.color).multiplyScalar(L),k.groundColor.copy(P.groundColor).multiplyScalar(L),n.hemi[p]=k,p++}}d>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ke.LTC_FLOAT_1,n.rectAreaLTC2=Ke.LTC_FLOAT_2):(n.rectAreaLTC1=Ke.LTC_HALF_1,n.rectAreaLTC2=Ke.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let C=n.hash;(C.directionalLength!==m||C.pointLength!==g||C.spotLength!==x||C.rectAreaLength!==d||C.hemiLength!==p||C.numDirectionalShadows!==_||C.numPointShadows!==y||C.numSpotShadows!==v||C.numSpotMaps!==S||C.numLightProbes!==R)&&(n.directional.length=m,n.spot.length=x,n.rectArea.length=d,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=v+S-M,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=M,n.numLightProbes=R,C.directionalLength=m,C.pointLength=g,C.spotLength=x,C.rectAreaLength=d,C.hemiLength=p,C.numDirectionalShadows=_,C.numPointShadows=y,C.numSpotShadows=v,C.numSpotMaps=S,C.numLightProbes=R,n.version=ob++)}function c(l,h){let u=0,f=0,m=0,g=0,x=0,d=h.matrixWorldInverse;for(let p=0,_=l.length;p<_;p++){let y=l[p];if(y.isDirectionalLight){let v=n.directional[u];v.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(d),u++}else if(y.isSpotLight){let v=n.spot[m];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(d),v.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(d),m++}else if(y.isRectAreaLight){let v=n.rectArea[g];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(d),o.identity(),r.copy(y.matrixWorld),r.premultiply(d),o.extractRotation(r),v.halfWidth.set(y.width*.5,0,0),v.halfHeight.set(0,y.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),g++}else if(y.isPointLight){let v=n.point[f];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(d),f++}else if(y.isHemisphereLight){let v=n.hemi[x];v.direction.setFromMatrixPosition(y.matrixWorld),v.direction.transformDirection(d),x++}}}return{setup:a,setupView:c,state:n}}function ng(i){let e=new cb(i),t=[],n=[];function s(h){l.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function lb(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new ng(i),e.set(s,[a])):r>=o.length?(a=new ng(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var hb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ub=`uniform sampler2D shadow_pass;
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
}`;function fb(i,e,t){let n=new ws,s=new Xe,r=new Xe,o=new Gt,a=new Wo({depthPacking:nu}),c=new ih,l={},h=t.maxTextureSize,u={[as]:jn,[jn]:as,[En]:En},f=new gi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Xe},radius:{value:4}},vertexShader:hb,fragmentShader:ub}),m=f.clone();m.defines.HORIZONTAL_PASS=1;let g=new kt;g.setAttribute("position",new At(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Jt(g,f),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=kf;let p=this.type;this.render=function(M,R,C){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||M.length===0)return;let w=i.getRenderTarget(),b=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),F=i.state;F.setBlending(ir),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let L=p!==Rs&&this.type===Rs,B=p===Rs&&this.type!==Rs;for(let Y=0,k=M.length;Y<k;Y++){let ne=M[Y],Z=ne.shadow;if(Z===void 0){console.warn("THREE.WebGLShadowMap:",ne,"has no shadow.");continue}if(Z.autoUpdate===!1&&Z.needsUpdate===!1)continue;s.copy(Z.mapSize);let pe=Z.getFrameExtents();if(s.multiply(pe),r.copy(Z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/pe.x),s.x=r.x*pe.x,Z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/pe.y),s.y=r.y*pe.y,Z.mapSize.y=r.y)),Z.map===null||L===!0||B===!0){let he=this.type!==Rs?{minFilter:yn,magFilter:yn}:{};Z.map!==null&&Z.map.dispose(),Z.map=new mi(s.x,s.y,he),Z.map.texture.name=ne.name+".shadowMap",Z.camera.updateProjectionMatrix()}i.setRenderTarget(Z.map),i.clear();let J=Z.getViewportCount();for(let he=0;he<J;he++){let Me=Z.getViewport(he);o.set(r.x*Me.x,r.y*Me.y,r.x*Me.z,r.y*Me.w),F.viewport(o),Z.updateMatrices(ne,he),n=Z.getFrustum(),v(R,C,Z.camera,ne,this.type)}Z.isPointLightShadow!==!0&&this.type===Rs&&_(Z,C),Z.needsUpdate=!1}p=this.type,d.needsUpdate=!1,i.setRenderTarget(w,b,P)};function _(M,R){let C=e.update(x);f.defines.VSM_SAMPLES!==M.blurSamples&&(f.defines.VSM_SAMPLES=M.blurSamples,m.defines.VSM_SAMPLES=M.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new mi(s.x,s.y)),f.uniforms.shadow_pass.value=M.map.texture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(R,null,C,f,x,null),m.uniforms.shadow_pass.value=M.mapPass.texture,m.uniforms.resolution.value=M.mapSize,m.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(R,null,C,m,x,null)}function y(M,R,C,w){let b=null,P=C.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)b=P;else if(b=C.isPointLight===!0?c:a,i.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){let F=b.uuid,L=R.uuid,B=l[F];B===void 0&&(B={},l[F]=B);let Y=B[L];Y===void 0&&(Y=b.clone(),B[L]=Y,R.addEventListener("dispose",S)),b=Y}if(b.visible=R.visible,b.wireframe=R.wireframe,w===Rs?b.side=R.shadowSide!==null?R.shadowSide:R.side:b.side=R.shadowSide!==null?R.shadowSide:u[R.side],b.alphaMap=R.alphaMap,b.alphaTest=R.alphaTest,b.map=R.map,b.clipShadows=R.clipShadows,b.clippingPlanes=R.clippingPlanes,b.clipIntersection=R.clipIntersection,b.displacementMap=R.displacementMap,b.displacementScale=R.displacementScale,b.displacementBias=R.displacementBias,b.wireframeLinewidth=R.wireframeLinewidth,b.linewidth=R.linewidth,C.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let F=i.properties.get(b);F.light=C}return b}function v(M,R,C,w,b){if(M.visible===!1)return;if(M.layers.test(R.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&b===Rs)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,M.matrixWorld);let L=e.update(M),B=M.material;if(Array.isArray(B)){let Y=L.groups;for(let k=0,ne=Y.length;k<ne;k++){let Z=Y[k],pe=B[Z.materialIndex];if(pe&&pe.visible){let J=y(M,pe,w,b);M.onBeforeShadow(i,M,R,C,L,J,Z),i.renderBufferDirect(C,null,L,J,M,Z),M.onAfterShadow(i,M,R,C,L,J,Z)}}}else if(B.visible){let Y=y(M,B,w,b);M.onBeforeShadow(i,M,R,C,L,Y,null),i.renderBufferDirect(C,null,L,Y,M,null),M.onAfterShadow(i,M,R,C,L,Y,null)}}let F=M.children;for(let L=0,B=F.length;L<B;L++)v(F[L],R,C,w,b)}function S(M){M.target.removeEventListener("dispose",S);for(let C in l){let w=l[C],b=M.target.uuid;b in w&&(w[b].dispose(),delete w[b])}}}var db={[dh]:ph,[mh]:_h,[gh]:vh,[Dr]:xh,[ph]:dh,[_h]:mh,[vh]:gh,[xh]:Dr};function pb(i,e){function t(){let j=!1,Ue=new Gt,ge=null,Se=new Gt(0,0,0,0);return{setMask:function(Pe){ge!==Pe&&!j&&(i.colorMask(Pe,Pe,Pe,Pe),ge=Pe)},setLocked:function(Pe){j=Pe},setClear:function(Pe,Oe,ct,Ht,Le){Le===!0&&(Pe*=Ht,Oe*=Ht,ct*=Ht),Ue.set(Pe,Oe,ct,Ht),Se.equals(Ue)===!1&&(i.clearColor(Pe,Oe,ct,Ht),Se.copy(Ue))},reset:function(){j=!1,ge=null,Se.set(-1,0,0,0)}}}function n(){let j=!1,Ue=!1,ge=null,Se=null,Pe=null;return{setReversed:function(Oe){if(Ue!==Oe){let ct=e.get("EXT_clip_control");Oe?ct.clipControlEXT(ct.LOWER_LEFT_EXT,ct.ZERO_TO_ONE_EXT):ct.clipControlEXT(ct.LOWER_LEFT_EXT,ct.NEGATIVE_ONE_TO_ONE_EXT),Ue=Oe;let Ht=Pe;Pe=null,this.setClear(Ht)}},getReversed:function(){return Ue},setTest:function(Oe){Oe?Ee(i.DEPTH_TEST):ke(i.DEPTH_TEST)},setMask:function(Oe){ge!==Oe&&!j&&(i.depthMask(Oe),ge=Oe)},setFunc:function(Oe){if(Ue&&(Oe=db[Oe]),Se!==Oe){switch(Oe){case dh:i.depthFunc(i.NEVER);break;case ph:i.depthFunc(i.ALWAYS);break;case mh:i.depthFunc(i.LESS);break;case Dr:i.depthFunc(i.LEQUAL);break;case gh:i.depthFunc(i.EQUAL);break;case xh:i.depthFunc(i.GEQUAL);break;case _h:i.depthFunc(i.GREATER);break;case vh:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Se=Oe}},setLocked:function(Oe){j=Oe},setClear:function(Oe){Pe!==Oe&&(Ue&&(Oe=1-Oe),i.clearDepth(Oe),Pe=Oe)},reset:function(){j=!1,ge=null,Se=null,Pe=null,Ue=!1}}}function s(){let j=!1,Ue=null,ge=null,Se=null,Pe=null,Oe=null,ct=null,Ht=null,Le=null;return{setTest:function(Ge){j||(Ge?Ee(i.STENCIL_TEST):ke(i.STENCIL_TEST))},setMask:function(Ge){Ue!==Ge&&!j&&(i.stencilMask(Ge),Ue=Ge)},setFunc:function(Ge,dt,at){(ge!==Ge||Se!==dt||Pe!==at)&&(i.stencilFunc(Ge,dt,at),ge=Ge,Se=dt,Pe=at)},setOp:function(Ge,dt,at){(Oe!==Ge||ct!==dt||Ht!==at)&&(i.stencilOp(Ge,dt,at),Oe=Ge,ct=dt,Ht=at)},setLocked:function(Ge){j=Ge},setClear:function(Ge){Le!==Ge&&(i.clearStencil(Ge),Le=Ge)},reset:function(){j=!1,Ue=null,ge=null,Se=null,Pe=null,Oe=null,ct=null,Ht=null,Le=null}}}let r=new t,o=new n,a=new s,c=new WeakMap,l=new WeakMap,h={},u={},f=new WeakMap,m=[],g=null,x=!1,d=null,p=null,_=null,y=null,v=null,S=null,M=null,R=new je(0,0,0),C=0,w=!1,b=null,P=null,F=null,L=null,B=null,Y=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,ne=0,Z=i.getParameter(i.VERSION);Z.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(Z)[1]),k=ne>=1):Z.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),k=ne>=2);let pe=null,J={},he=i.getParameter(i.SCISSOR_BOX),Me=i.getParameter(i.VIEWPORT),Be=new Gt().fromArray(he),le=new Gt().fromArray(Me);function Te(j,Ue,ge,Se){let Pe=new Uint8Array(4),Oe=i.createTexture();i.bindTexture(j,Oe),i.texParameteri(j,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(j,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ct=0;ct<ge;ct++)j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?i.texImage3D(Ue,0,i.RGBA,1,1,Se,0,i.RGBA,i.UNSIGNED_BYTE,Pe):i.texImage2D(Ue+ct,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Pe);return Oe}let Ae={};Ae[i.TEXTURE_2D]=Te(i.TEXTURE_2D,i.TEXTURE_2D,1),Ae[i.TEXTURE_CUBE_MAP]=Te(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ae[i.TEXTURE_2D_ARRAY]=Te(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ae[i.TEXTURE_3D]=Te(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Ee(i.DEPTH_TEST),o.setFunc(Dr),H(!1),K(Of),Ee(i.CULL_FACE),A(ir);function Ee(j){h[j]!==!0&&(i.enable(j),h[j]=!0)}function ke(j){h[j]!==!1&&(i.disable(j),h[j]=!1)}function Je(j,Ue){return u[j]!==Ue?(i.bindFramebuffer(j,Ue),u[j]=Ue,j===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Ue),j===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Ue),!0):!1}function He(j,Ue){let ge=m,Se=!1;if(j){ge=f.get(Ue),ge===void 0&&(ge=[],f.set(Ue,ge));let Pe=j.textures;if(ge.length!==Pe.length||ge[0]!==i.COLOR_ATTACHMENT0){for(let Oe=0,ct=Pe.length;Oe<ct;Oe++)ge[Oe]=i.COLOR_ATTACHMENT0+Oe;ge.length=Pe.length,Se=!0}}else ge[0]!==i.BACK&&(ge[0]=i.BACK,Se=!0);Se&&i.drawBuffers(ge)}function N(j){return g!==j?(i.useProgram(j),g=j,!0):!1}let q={[vr]:i.FUNC_ADD,[z0]:i.FUNC_SUBTRACT,[V0]:i.FUNC_REVERSE_SUBTRACT};q[G0]=i.MIN,q[H0]=i.MAX;let G={[W0]:i.ZERO,[fh]:i.ONE,[X0]:i.SRC_COLOR,[Gl]:i.SRC_ALPHA,[$0]:i.SRC_ALPHA_SATURATE,[K0]:i.DST_COLOR,[Y0]:i.DST_ALPHA,[q0]:i.ONE_MINUS_SRC_COLOR,[Co]:i.ONE_MINUS_SRC_ALPHA,[j0]:i.ONE_MINUS_DST_COLOR,[Z0]:i.ONE_MINUS_DST_ALPHA,[J0]:i.CONSTANT_COLOR,[Q0]:i.ONE_MINUS_CONSTANT_COLOR,[em]:i.CONSTANT_ALPHA,[tm]:i.ONE_MINUS_CONSTANT_ALPHA};function A(j,Ue,ge,Se,Pe,Oe,ct,Ht,Le,Ge){if(j===ir){x===!0&&(ke(i.BLEND),x=!1);return}if(x===!1&&(Ee(i.BLEND),x=!0),j!==uh){if(j!==d||Ge!==w){if((p!==vr||v!==vr)&&(i.blendEquation(i.FUNC_ADD),p=vr,v=vr),Ge)switch(j){case Lr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case zf:i.blendFunc(i.ONE,i.ONE);break;case Vf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Gf:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",j);break}else switch(j){case Lr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case zf:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Vf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Gf:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",j);break}_=null,y=null,S=null,M=null,R.set(0,0,0),C=0,d=j,w=Ge}return}Pe=Pe||Ue,Oe=Oe||ge,ct=ct||Se,(Ue!==p||Pe!==v)&&(i.blendEquationSeparate(q[Ue],q[Pe]),p=Ue,v=Pe),(ge!==_||Se!==y||Oe!==S||ct!==M)&&(i.blendFuncSeparate(G[ge],G[Se],G[Oe],G[ct]),_=ge,y=Se,S=Oe,M=ct),(Ht.equals(R)===!1||Le!==C)&&(i.blendColor(Ht.r,Ht.g,Ht.b,Le),R.copy(Ht),C=Le),d=j,w=!1}function ue(j,Ue){j.side===En?ke(i.CULL_FACE):Ee(i.CULL_FACE);let ge=j.side===jn;Ue&&(ge=!ge),H(ge),j.blending===Lr&&j.transparent===!1?A(ir):A(j.blending,j.blendEquation,j.blendSrc,j.blendDst,j.blendEquationAlpha,j.blendSrcAlpha,j.blendDstAlpha,j.blendColor,j.blendAlpha,j.premultipliedAlpha),o.setFunc(j.depthFunc),o.setTest(j.depthTest),o.setMask(j.depthWrite),r.setMask(j.colorWrite);let Se=j.stencilWrite;a.setTest(Se),Se&&(a.setMask(j.stencilWriteMask),a.setFunc(j.stencilFunc,j.stencilRef,j.stencilFuncMask),a.setOp(j.stencilFail,j.stencilZFail,j.stencilZPass)),ve(j.polygonOffset,j.polygonOffsetFactor,j.polygonOffsetUnits),j.alphaToCoverage===!0?Ee(i.SAMPLE_ALPHA_TO_COVERAGE):ke(i.SAMPLE_ALPHA_TO_COVERAGE)}function H(j){b!==j&&(j?i.frontFace(i.CW):i.frontFace(i.CCW),b=j)}function K(j){j!==O0?(Ee(i.CULL_FACE),j!==P&&(j===Of?i.cullFace(i.BACK):j===k0?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ke(i.CULL_FACE),P=j}function W(j){j!==F&&(k&&i.lineWidth(j),F=j)}function ve(j,Ue,ge){j?(Ee(i.POLYGON_OFFSET_FILL),(L!==Ue||B!==ge)&&(i.polygonOffset(Ue,ge),L=Ue,B=ge)):ke(i.POLYGON_OFFSET_FILL)}function $(j){j?Ee(i.SCISSOR_TEST):ke(i.SCISSOR_TEST)}function I(j){j===void 0&&(j=i.TEXTURE0+Y-1),pe!==j&&(i.activeTexture(j),pe=j)}function T(j,Ue,ge){ge===void 0&&(pe===null?ge=i.TEXTURE0+Y-1:ge=pe);let Se=J[ge];Se===void 0&&(Se={type:void 0,texture:void 0},J[ge]=Se),(Se.type!==j||Se.texture!==Ue)&&(pe!==ge&&(i.activeTexture(ge),pe=ge),i.bindTexture(j,Ue||Ae[j]),Se.type=j,Se.texture=Ue)}function z(){let j=J[pe];j!==void 0&&j.type!==void 0&&(i.bindTexture(j.type,null),j.type=void 0,j.texture=void 0)}function ee(){try{i.compressedTexImage2D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function oe(){try{i.compressedTexImage3D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function ie(){try{i.texSubImage2D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function fe(){try{i.texSubImage3D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function ye(){try{i.compressedTexSubImage2D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function te(){try{i.compressedTexSubImage3D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function me(){try{i.texStorage2D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function ce(){try{i.texStorage3D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function Re(){try{i.texImage2D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function Ze(){try{i.texImage3D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function We(j){Be.equals(j)===!1&&(i.scissor(j.x,j.y,j.z,j.w),Be.copy(j))}function ze(j){le.equals(j)===!1&&(i.viewport(j.x,j.y,j.z,j.w),le.copy(j))}function et(j,Ue){let ge=l.get(Ue);ge===void 0&&(ge=new WeakMap,l.set(Ue,ge));let Se=ge.get(j);Se===void 0&&(Se=i.getUniformBlockIndex(Ue,j.name),ge.set(j,Se))}function tt(j,Ue){let Se=l.get(Ue).get(j);c.get(Ue)!==Se&&(i.uniformBlockBinding(Ue,Se,j.__bindingPointIndex),c.set(Ue,Se))}function bt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},pe=null,J={},u={},f=new WeakMap,m=[],g=null,x=!1,d=null,p=null,_=null,y=null,v=null,S=null,M=null,R=new je(0,0,0),C=0,w=!1,b=null,P=null,F=null,L=null,B=null,Be.set(0,0,i.canvas.width,i.canvas.height),le.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Ee,disable:ke,bindFramebuffer:Je,drawBuffers:He,useProgram:N,setBlending:A,setMaterial:ue,setFlipSided:H,setCullFace:K,setLineWidth:W,setPolygonOffset:ve,setScissorTest:$,activeTexture:I,bindTexture:T,unbindTexture:z,compressedTexImage2D:ee,compressedTexImage3D:oe,texImage2D:Re,texImage3D:Ze,updateUBOMapping:et,uniformBlockBinding:tt,texStorage2D:me,texStorage3D:ce,texSubImage2D:ie,texSubImage3D:fe,compressedTexSubImage2D:ye,compressedTexSubImage3D:te,scissor:We,viewport:ze,reset:bt}}function mb(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Xe,h=new WeakMap,u,f=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,T){return m?new OffscreenCanvas(I,T):Lo("canvas")}function x(I,T,z){let ee=1,oe=$(I);if((oe.width>z||oe.height>z)&&(ee=z/Math.max(oe.width,oe.height)),ee<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let ie=Math.floor(ee*oe.width),fe=Math.floor(ee*oe.height);u===void 0&&(u=g(ie,fe));let ye=T?g(ie,fe):u;return ye.width=ie,ye.height=fe,ye.getContext("2d").drawImage(I,0,0,ie,fe),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+oe.width+"x"+oe.height+") to ("+ie+"x"+fe+")."),ye}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+oe.width+"x"+oe.height+")."),I;return I}function d(I){return I.generateMipmaps}function p(I){i.generateMipmap(I)}function _(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(I,T,z,ee,oe=!1){if(I!==null){if(i[I]!==void 0)return i[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let ie=T;if(T===i.RED&&(z===i.FLOAT&&(ie=i.R32F),z===i.HALF_FLOAT&&(ie=i.R16F),z===i.UNSIGNED_BYTE&&(ie=i.R8)),T===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(ie=i.R8UI),z===i.UNSIGNED_SHORT&&(ie=i.R16UI),z===i.UNSIGNED_INT&&(ie=i.R32UI),z===i.BYTE&&(ie=i.R8I),z===i.SHORT&&(ie=i.R16I),z===i.INT&&(ie=i.R32I)),T===i.RG&&(z===i.FLOAT&&(ie=i.RG32F),z===i.HALF_FLOAT&&(ie=i.RG16F),z===i.UNSIGNED_BYTE&&(ie=i.RG8)),T===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(ie=i.RG8UI),z===i.UNSIGNED_SHORT&&(ie=i.RG16UI),z===i.UNSIGNED_INT&&(ie=i.RG32UI),z===i.BYTE&&(ie=i.RG8I),z===i.SHORT&&(ie=i.RG16I),z===i.INT&&(ie=i.RG32I)),T===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(ie=i.RGB8UI),z===i.UNSIGNED_SHORT&&(ie=i.RGB16UI),z===i.UNSIGNED_INT&&(ie=i.RGB32UI),z===i.BYTE&&(ie=i.RGB8I),z===i.SHORT&&(ie=i.RGB16I),z===i.INT&&(ie=i.RGB32I)),T===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(ie=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(ie=i.RGBA16UI),z===i.UNSIGNED_INT&&(ie=i.RGBA32UI),z===i.BYTE&&(ie=i.RGBA8I),z===i.SHORT&&(ie=i.RGBA16I),z===i.INT&&(ie=i.RGBA32I)),T===i.RGB&&z===i.UNSIGNED_INT_5_9_9_9_REV&&(ie=i.RGB9_E5),T===i.RGBA){let fe=oe?ka:Ot.getTransfer(ee);z===i.FLOAT&&(ie=i.RGBA32F),z===i.HALF_FLOAT&&(ie=i.RGBA16F),z===i.UNSIGNED_BYTE&&(ie=fe===nn?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT_4_4_4_4&&(ie=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(ie=i.RGB5_A1)}return(ie===i.R16F||ie===i.R32F||ie===i.RG16F||ie===i.RG32F||ie===i.RGBA16F||ie===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ie}function v(I,T){let z;return I?T===null||T===Is||T===Ko?z=i.DEPTH24_STENCIL8:T===Zn?z=i.DEPTH32F_STENCIL8:T===Zo&&(z=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Is||T===Ko?z=i.DEPTH_COMPONENT24:T===Zn?z=i.DEPTH_COMPONENT32F:T===Zo&&(z=i.DEPTH_COMPONENT16),z}function S(I,T){return d(I)===!0||I.isFramebufferTexture&&I.minFilter!==yn&&I.minFilter!==xn?Math.log2(Math.max(T.width,T.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?T.mipmaps.length:1}function M(I){let T=I.target;T.removeEventListener("dispose",M),C(T),T.isVideoTexture&&h.delete(T)}function R(I){let T=I.target;T.removeEventListener("dispose",R),b(T)}function C(I){let T=n.get(I);if(T.__webglInit===void 0)return;let z=I.source,ee=f.get(z);if(ee){let oe=ee[T.__cacheKey];oe.usedTimes--,oe.usedTimes===0&&w(I),Object.keys(ee).length===0&&f.delete(z)}n.remove(I)}function w(I){let T=n.get(I);i.deleteTexture(T.__webglTexture);let z=I.source,ee=f.get(z);delete ee[T.__cacheKey],o.memory.textures--}function b(I){let T=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let ee=0;ee<6;ee++){if(Array.isArray(T.__webglFramebuffer[ee]))for(let oe=0;oe<T.__webglFramebuffer[ee].length;oe++)i.deleteFramebuffer(T.__webglFramebuffer[ee][oe]);else i.deleteFramebuffer(T.__webglFramebuffer[ee]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[ee])}else{if(Array.isArray(T.__webglFramebuffer))for(let ee=0;ee<T.__webglFramebuffer.length;ee++)i.deleteFramebuffer(T.__webglFramebuffer[ee]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let ee=0;ee<T.__webglColorRenderbuffer.length;ee++)T.__webglColorRenderbuffer[ee]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[ee]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let z=I.textures;for(let ee=0,oe=z.length;ee<oe;ee++){let ie=n.get(z[ee]);ie.__webglTexture&&(i.deleteTexture(ie.__webglTexture),o.memory.textures--),n.remove(z[ee])}n.remove(I)}let P=0;function F(){P=0}function L(){let I=P;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),P+=1,I}function B(I){let T=[];return T.push(I.wrapS),T.push(I.wrapT),T.push(I.wrapR||0),T.push(I.magFilter),T.push(I.minFilter),T.push(I.anisotropy),T.push(I.internalFormat),T.push(I.format),T.push(I.type),T.push(I.generateMipmaps),T.push(I.premultiplyAlpha),T.push(I.flipY),T.push(I.unpackAlignment),T.push(I.colorSpace),T.join()}function Y(I,T){let z=n.get(I);if(I.isVideoTexture&&W(I),I.isRenderTargetTexture===!1&&I.version>0&&z.__version!==I.version){let ee=I.image;if(ee===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{le(z,I,T);return}}t.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+T)}function k(I,T){let z=n.get(I);if(I.version>0&&z.__version!==I.version){le(z,I,T);return}t.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+T)}function ne(I,T){let z=n.get(I);if(I.version>0&&z.__version!==I.version){le(z,I,T);return}t.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+T)}function Z(I,T){let z=n.get(I);if(I.version>0&&z.__version!==I.version){Te(z,I,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+T)}let pe={[pi]:i.REPEAT,[Gi]:i.CLAMP_TO_EDGE,[Io]:i.MIRRORED_REPEAT},J={[yn]:i.NEAREST,[Mh]:i.NEAREST_MIPMAP_NEAREST,[Zr]:i.NEAREST_MIPMAP_LINEAR,[xn]:i.LINEAR,[Yo]:i.LINEAR_MIPMAP_NEAREST,[Yi]:i.LINEAR_MIPMAP_LINEAR},he={[mm]:i.NEVER,[bm]:i.ALWAYS,[gm]:i.LESS,[Jf]:i.LEQUAL,[xm]:i.EQUAL,[ym]:i.GEQUAL,[_m]:i.GREATER,[vm]:i.NOTEQUAL};function Me(I,T){if(T.type===Zn&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===xn||T.magFilter===Yo||T.magFilter===Zr||T.magFilter===Yi||T.minFilter===xn||T.minFilter===Yo||T.minFilter===Zr||T.minFilter===Yi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,pe[T.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,pe[T.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,pe[T.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,J[T.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,J[T.minFilter]),T.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,he[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===yn||T.minFilter!==Zr&&T.minFilter!==Yi||T.type===Zn&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");i.texParameterf(I,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function Be(I,T){let z=!1;I.__webglInit===void 0&&(I.__webglInit=!0,T.addEventListener("dispose",M));let ee=T.source,oe=f.get(ee);oe===void 0&&(oe={},f.set(ee,oe));let ie=B(T);if(ie!==I.__cacheKey){oe[ie]===void 0&&(oe[ie]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,z=!0),oe[ie].usedTimes++;let fe=oe[I.__cacheKey];fe!==void 0&&(oe[I.__cacheKey].usedTimes--,fe.usedTimes===0&&w(T)),I.__cacheKey=ie,I.__webglTexture=oe[ie].texture}return z}function le(I,T,z){let ee=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(ee=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(ee=i.TEXTURE_3D);let oe=Be(I,T),ie=T.source;t.bindTexture(ee,I.__webglTexture,i.TEXTURE0+z);let fe=n.get(ie);if(ie.version!==fe.__version||oe===!0){t.activeTexture(i.TEXTURE0+z);let ye=Ot.getPrimaries(Ot.workingColorSpace),te=T.colorSpace===Li?null:Ot.getPrimaries(T.colorSpace),me=T.colorSpace===Li||ye===te?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,me);let ce=x(T.image,!1,s.maxTextureSize);ce=ve(T,ce);let Re=r.convert(T.format,T.colorSpace),Ze=r.convert(T.type),We=y(T.internalFormat,Re,Ze,T.colorSpace,T.isVideoTexture);Me(ee,T);let ze,et=T.mipmaps,tt=T.isVideoTexture!==!0,bt=fe.__version===void 0||oe===!0,j=ie.dataReady,Ue=S(T,ce);if(T.isDepthTexture)We=v(T.format===jo,T.type),bt&&(tt?t.texStorage2D(i.TEXTURE_2D,1,We,ce.width,ce.height):t.texImage2D(i.TEXTURE_2D,0,We,ce.width,ce.height,0,Re,Ze,null));else if(T.isDataTexture)if(et.length>0){tt&&bt&&t.texStorage2D(i.TEXTURE_2D,Ue,We,et[0].width,et[0].height);for(let ge=0,Se=et.length;ge<Se;ge++)ze=et[ge],tt?j&&t.texSubImage2D(i.TEXTURE_2D,ge,0,0,ze.width,ze.height,Re,Ze,ze.data):t.texImage2D(i.TEXTURE_2D,ge,We,ze.width,ze.height,0,Re,Ze,ze.data);T.generateMipmaps=!1}else tt?(bt&&t.texStorage2D(i.TEXTURE_2D,Ue,We,ce.width,ce.height),j&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ce.width,ce.height,Re,Ze,ce.data)):t.texImage2D(i.TEXTURE_2D,0,We,ce.width,ce.height,0,Re,Ze,ce.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){tt&&bt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ue,We,et[0].width,et[0].height,ce.depth);for(let ge=0,Se=et.length;ge<Se;ge++)if(ze=et[ge],T.format!==Pi)if(Re!==null)if(tt){if(j)if(T.layerUpdates.size>0){let Pe=od(ze.width,ze.height,T.format,T.type);for(let Oe of T.layerUpdates){let ct=ze.data.subarray(Oe*Pe/ze.data.BYTES_PER_ELEMENT,(Oe+1)*Pe/ze.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ge,0,0,Oe,ze.width,ze.height,1,Re,ct)}T.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ge,0,0,0,ze.width,ze.height,ce.depth,Re,ze.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ge,We,ze.width,ze.height,ce.depth,0,ze.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else tt?j&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ge,0,0,0,ze.width,ze.height,ce.depth,Re,Ze,ze.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ge,We,ze.width,ze.height,ce.depth,0,Re,Ze,ze.data)}else{tt&&bt&&t.texStorage2D(i.TEXTURE_2D,Ue,We,et[0].width,et[0].height);for(let ge=0,Se=et.length;ge<Se;ge++)ze=et[ge],T.format!==Pi?Re!==null?tt?j&&t.compressedTexSubImage2D(i.TEXTURE_2D,ge,0,0,ze.width,ze.height,Re,ze.data):t.compressedTexImage2D(i.TEXTURE_2D,ge,We,ze.width,ze.height,0,ze.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):tt?j&&t.texSubImage2D(i.TEXTURE_2D,ge,0,0,ze.width,ze.height,Re,Ze,ze.data):t.texImage2D(i.TEXTURE_2D,ge,We,ze.width,ze.height,0,Re,Ze,ze.data)}else if(T.isDataArrayTexture)if(tt){if(bt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ue,We,ce.width,ce.height,ce.depth),j)if(T.layerUpdates.size>0){let ge=od(ce.width,ce.height,T.format,T.type);for(let Se of T.layerUpdates){let Pe=ce.data.subarray(Se*ge/ce.data.BYTES_PER_ELEMENT,(Se+1)*ge/ce.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Se,ce.width,ce.height,1,Re,Ze,Pe)}T.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ce.width,ce.height,ce.depth,Re,Ze,ce.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,We,ce.width,ce.height,ce.depth,0,Re,Ze,ce.data);else if(T.isData3DTexture)tt?(bt&&t.texStorage3D(i.TEXTURE_3D,Ue,We,ce.width,ce.height,ce.depth),j&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ce.width,ce.height,ce.depth,Re,Ze,ce.data)):t.texImage3D(i.TEXTURE_3D,0,We,ce.width,ce.height,ce.depth,0,Re,Ze,ce.data);else if(T.isFramebufferTexture){if(bt)if(tt)t.texStorage2D(i.TEXTURE_2D,Ue,We,ce.width,ce.height);else{let ge=ce.width,Se=ce.height;for(let Pe=0;Pe<Ue;Pe++)t.texImage2D(i.TEXTURE_2D,Pe,We,ge,Se,0,Re,Ze,null),ge>>=1,Se>>=1}}else if(et.length>0){if(tt&&bt){let ge=$(et[0]);t.texStorage2D(i.TEXTURE_2D,Ue,We,ge.width,ge.height)}for(let ge=0,Se=et.length;ge<Se;ge++)ze=et[ge],tt?j&&t.texSubImage2D(i.TEXTURE_2D,ge,0,0,Re,Ze,ze):t.texImage2D(i.TEXTURE_2D,ge,We,Re,Ze,ze);T.generateMipmaps=!1}else if(tt){if(bt){let ge=$(ce);t.texStorage2D(i.TEXTURE_2D,Ue,We,ge.width,ge.height)}j&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Re,Ze,ce)}else t.texImage2D(i.TEXTURE_2D,0,We,Re,Ze,ce);d(T)&&p(ee),fe.__version=ie.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function Te(I,T,z){if(T.image.length!==6)return;let ee=Be(I,T),oe=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+z);let ie=n.get(oe);if(oe.version!==ie.__version||ee===!0){t.activeTexture(i.TEXTURE0+z);let fe=Ot.getPrimaries(Ot.workingColorSpace),ye=T.colorSpace===Li?null:Ot.getPrimaries(T.colorSpace),te=T.colorSpace===Li||fe===ye?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let me=T.isCompressedTexture||T.image[0].isCompressedTexture,ce=T.image[0]&&T.image[0].isDataTexture,Re=[];for(let Se=0;Se<6;Se++)!me&&!ce?Re[Se]=x(T.image[Se],!0,s.maxCubemapSize):Re[Se]=ce?T.image[Se].image:T.image[Se],Re[Se]=ve(T,Re[Se]);let Ze=Re[0],We=r.convert(T.format,T.colorSpace),ze=r.convert(T.type),et=y(T.internalFormat,We,ze,T.colorSpace),tt=T.isVideoTexture!==!0,bt=ie.__version===void 0||ee===!0,j=oe.dataReady,Ue=S(T,Ze);Me(i.TEXTURE_CUBE_MAP,T);let ge;if(me){tt&&bt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ue,et,Ze.width,Ze.height);for(let Se=0;Se<6;Se++){ge=Re[Se].mipmaps;for(let Pe=0;Pe<ge.length;Pe++){let Oe=ge[Pe];T.format!==Pi?We!==null?tt?j&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Pe,0,0,Oe.width,Oe.height,We,Oe.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Pe,et,Oe.width,Oe.height,0,Oe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):tt?j&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Pe,0,0,Oe.width,Oe.height,We,ze,Oe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Pe,et,Oe.width,Oe.height,0,We,ze,Oe.data)}}}else{if(ge=T.mipmaps,tt&&bt){ge.length>0&&Ue++;let Se=$(Re[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ue,et,Se.width,Se.height)}for(let Se=0;Se<6;Se++)if(ce){tt?j&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,Re[Se].width,Re[Se].height,We,ze,Re[Se].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,et,Re[Se].width,Re[Se].height,0,We,ze,Re[Se].data);for(let Pe=0;Pe<ge.length;Pe++){let ct=ge[Pe].image[Se].image;tt?j&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Pe+1,0,0,ct.width,ct.height,We,ze,ct.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Pe+1,et,ct.width,ct.height,0,We,ze,ct.data)}}else{tt?j&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,We,ze,Re[Se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,et,We,ze,Re[Se]);for(let Pe=0;Pe<ge.length;Pe++){let Oe=ge[Pe];tt?j&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Pe+1,0,0,We,ze,Oe.image[Se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Pe+1,et,We,ze,Oe.image[Se])}}}d(T)&&p(i.TEXTURE_CUBE_MAP),ie.__version=oe.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function Ae(I,T,z,ee,oe,ie){let fe=r.convert(z.format,z.colorSpace),ye=r.convert(z.type),te=y(z.internalFormat,fe,ye,z.colorSpace),me=n.get(T),ce=n.get(z);if(ce.__renderTarget=T,!me.__hasExternalTextures){let Re=Math.max(1,T.width>>ie),Ze=Math.max(1,T.height>>ie);oe===i.TEXTURE_3D||oe===i.TEXTURE_2D_ARRAY?t.texImage3D(oe,ie,te,Re,Ze,T.depth,0,fe,ye,null):t.texImage2D(oe,ie,te,Re,Ze,0,fe,ye,null)}t.bindFramebuffer(i.FRAMEBUFFER,I),K(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ee,oe,ce.__webglTexture,0,H(T)):(oe===i.TEXTURE_2D||oe>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&oe<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ee,oe,ce.__webglTexture,ie),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ee(I,T,z){if(i.bindRenderbuffer(i.RENDERBUFFER,I),T.depthBuffer){let ee=T.depthTexture,oe=ee&&ee.isDepthTexture?ee.type:null,ie=v(T.stencilBuffer,oe),fe=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ye=H(T);K(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ye,ie,T.width,T.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,ye,ie,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,ie,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,fe,i.RENDERBUFFER,I)}else{let ee=T.textures;for(let oe=0;oe<ee.length;oe++){let ie=ee[oe],fe=r.convert(ie.format,ie.colorSpace),ye=r.convert(ie.type),te=y(ie.internalFormat,fe,ye,ie.colorSpace),me=H(T);z&&K(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,me,te,T.width,T.height):K(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,me,te,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,te,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ke(I,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,I),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let ee=n.get(T.depthTexture);ee.__renderTarget=T,(!ee.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),Y(T.depthTexture,0);let oe=ee.__webglTexture,ie=H(T);if(T.depthTexture.format===Po)K(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,oe,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,oe,0);else if(T.depthTexture.format===jo)K(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,oe,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,oe,0);else throw new Error("Unknown depthTexture format")}function Je(I){let T=n.get(I),z=I.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==I.depthTexture){let ee=I.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),ee){let oe=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,ee.removeEventListener("dispose",oe)};ee.addEventListener("dispose",oe),T.__depthDisposeCallback=oe}T.__boundDepthTexture=ee}if(I.depthTexture&&!T.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");ke(T.__webglFramebuffer,I)}else if(z){T.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[ee]),T.__webglDepthbuffer[ee]===void 0)T.__webglDepthbuffer[ee]=i.createRenderbuffer(),Ee(T.__webglDepthbuffer[ee],I,!1);else{let oe=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=T.__webglDepthbuffer[ee];i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,oe,i.RENDERBUFFER,ie)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),Ee(T.__webglDepthbuffer,I,!1);else{let ee=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,oe=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,oe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ee,i.RENDERBUFFER,oe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function He(I,T,z){let ee=n.get(I);T!==void 0&&Ae(ee.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&Je(I)}function N(I){let T=I.texture,z=n.get(I),ee=n.get(T);I.addEventListener("dispose",R);let oe=I.textures,ie=I.isWebGLCubeRenderTarget===!0,fe=oe.length>1;if(fe||(ee.__webglTexture===void 0&&(ee.__webglTexture=i.createTexture()),ee.__version=T.version,o.memory.textures++),ie){z.__webglFramebuffer=[];for(let ye=0;ye<6;ye++)if(T.mipmaps&&T.mipmaps.length>0){z.__webglFramebuffer[ye]=[];for(let te=0;te<T.mipmaps.length;te++)z.__webglFramebuffer[ye][te]=i.createFramebuffer()}else z.__webglFramebuffer[ye]=i.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){z.__webglFramebuffer=[];for(let ye=0;ye<T.mipmaps.length;ye++)z.__webglFramebuffer[ye]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(fe)for(let ye=0,te=oe.length;ye<te;ye++){let me=n.get(oe[ye]);me.__webglTexture===void 0&&(me.__webglTexture=i.createTexture(),o.memory.textures++)}if(I.samples>0&&K(I)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let ye=0;ye<oe.length;ye++){let te=oe[ye];z.__webglColorRenderbuffer[ye]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[ye]);let me=r.convert(te.format,te.colorSpace),ce=r.convert(te.type),Re=y(te.internalFormat,me,ce,te.colorSpace,I.isXRRenderTarget===!0),Ze=H(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ze,Re,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ye,i.RENDERBUFFER,z.__webglColorRenderbuffer[ye])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),Ee(z.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ie){t.bindTexture(i.TEXTURE_CUBE_MAP,ee.__webglTexture),Me(i.TEXTURE_CUBE_MAP,T);for(let ye=0;ye<6;ye++)if(T.mipmaps&&T.mipmaps.length>0)for(let te=0;te<T.mipmaps.length;te++)Ae(z.__webglFramebuffer[ye][te],I,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,te);else Ae(z.__webglFramebuffer[ye],I,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0);d(T)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(fe){for(let ye=0,te=oe.length;ye<te;ye++){let me=oe[ye],ce=n.get(me);t.bindTexture(i.TEXTURE_2D,ce.__webglTexture),Me(i.TEXTURE_2D,me),Ae(z.__webglFramebuffer,I,me,i.COLOR_ATTACHMENT0+ye,i.TEXTURE_2D,0),d(me)&&p(i.TEXTURE_2D)}t.unbindTexture()}else{let ye=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(ye=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ye,ee.__webglTexture),Me(ye,T),T.mipmaps&&T.mipmaps.length>0)for(let te=0;te<T.mipmaps.length;te++)Ae(z.__webglFramebuffer[te],I,T,i.COLOR_ATTACHMENT0,ye,te);else Ae(z.__webglFramebuffer,I,T,i.COLOR_ATTACHMENT0,ye,0);d(T)&&p(ye),t.unbindTexture()}I.depthBuffer&&Je(I)}function q(I){let T=I.textures;for(let z=0,ee=T.length;z<ee;z++){let oe=T[z];if(d(oe)){let ie=_(I),fe=n.get(oe).__webglTexture;t.bindTexture(ie,fe),p(ie),t.unbindTexture()}}}let G=[],A=[];function ue(I){if(I.samples>0){if(K(I)===!1){let T=I.textures,z=I.width,ee=I.height,oe=i.COLOR_BUFFER_BIT,ie=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=n.get(I),ye=T.length>1;if(ye)for(let te=0;te<T.length;te++)t.bindFramebuffer(i.FRAMEBUFFER,fe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,fe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,fe.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,fe.__webglFramebuffer);for(let te=0;te<T.length;te++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(oe|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(oe|=i.STENCIL_BUFFER_BIT)),ye){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,fe.__webglColorRenderbuffer[te]);let me=n.get(T[te]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,me,0)}i.blitFramebuffer(0,0,z,ee,0,0,z,ee,oe,i.NEAREST),c===!0&&(G.length=0,A.length=0,G.push(i.COLOR_ATTACHMENT0+te),I.depthBuffer&&I.resolveDepthBuffer===!1&&(G.push(ie),A.push(ie),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,A)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,G))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ye)for(let te=0;te<T.length;te++){t.bindFramebuffer(i.FRAMEBUFFER,fe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.RENDERBUFFER,fe.__webglColorRenderbuffer[te]);let me=n.get(T[te]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,fe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.TEXTURE_2D,me,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,fe.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&c){let T=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function H(I){return Math.min(s.maxSamples,I.samples)}function K(I){let T=n.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function W(I){let T=o.render.frame;h.get(I)!==T&&(h.set(I,T),I.update())}function ve(I,T){let z=I.colorSpace,ee=I.format,oe=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||z!==On&&z!==Li&&(Ot.getTransfer(z)===nn?(ee!==Pi||oe!==Cs)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),T}function $(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=L,this.resetTextureUnits=F,this.setTexture2D=Y,this.setTexture2DArray=k,this.setTexture3D=ne,this.setTextureCube=Z,this.rebindTextures=He,this.setupRenderTarget=N,this.updateRenderTargetMipmap=q,this.updateMultisampleRenderTarget=ue,this.setupDepthRenderbuffer=Je,this.setupFrameBufferTexture=Ae,this.useMultisampledRTT=K}function gb(i,e){function t(n,s=Li){let r,o=Ot.getTransfer(s);if(n===Cs)return i.UNSIGNED_BYTE;if(n===wh)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Th)return i.UNSIGNED_SHORT_5_5_5_1;if(n===qf)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Wf)return i.BYTE;if(n===Xf)return i.SHORT;if(n===Zo)return i.UNSIGNED_SHORT;if(n===Sh)return i.INT;if(n===Is)return i.UNSIGNED_INT;if(n===Zn)return i.FLOAT;if(n===Ii)return i.HALF_FLOAT;if(n===Yf)return i.ALPHA;if(n===Mc)return i.RGB;if(n===Pi)return i.RGBA;if(n===Zf)return i.LUMINANCE;if(n===Kf)return i.LUMINANCE_ALPHA;if(n===Po)return i.DEPTH_COMPONENT;if(n===jo)return i.DEPTH_STENCIL;if(n===Ah)return i.RED;if(n===Eh)return i.RED_INTEGER;if(n===Sc)return i.RG;if(n===Rh)return i.RG_INTEGER;if(n===Ch)return i.RGBA_INTEGER;if(n===wc||n===Tc||n===Ac||n===Ec)if(o===nn)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===wc)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Tc)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ac)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ec)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===wc)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Tc)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ac)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ec)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ih||n===Ph||n===Lh||n===Dh)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ih)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ph)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Lh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Dh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Nh||n===Uh||n===Fh)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Nh||n===Uh)return o===nn?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Fh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Bh||n===Oh||n===kh||n===zh||n===Vh||n===Gh||n===Hh||n===Wh||n===Xh||n===qh||n===Yh||n===Zh||n===Kh||n===jh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Bh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Oh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===kh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===zh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Vh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Gh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Hh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Wh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Xh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===qh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Yh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Zh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Kh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===jh)return o===nn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Rc||n===$h||n===Jh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Rc)return o===nn?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===$h)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Jh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===jf||n===Qh||n===eu||n===tu)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Rc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Qh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===eu)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===tu)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ko?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var xb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_b=`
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

}`,vd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new kn,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new gi({vertexShader:xb,fragmentShader:_b,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Jt(new cs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},yd=class extends js{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,f=null,m=null,g=null,x=new vd,d=t.getContextAttributes(),p=null,_=null,y=[],v=[],S=new Xe,M=null,R=new In;R.viewport=new Gt;let C=new In;C.viewport=new Gt;let w=[R,C],b=new hh,P=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(le){let Te=y[le];return Te===void 0&&(Te=new No,y[le]=Te),Te.getTargetRaySpace()},this.getControllerGrip=function(le){let Te=y[le];return Te===void 0&&(Te=new No,y[le]=Te),Te.getGripSpace()},this.getHand=function(le){let Te=y[le];return Te===void 0&&(Te=new No,y[le]=Te),Te.getHandSpace()};function L(le){let Te=v.indexOf(le.inputSource);if(Te===-1)return;let Ae=y[Te];Ae!==void 0&&(Ae.update(le.inputSource,le.frame,l||o),Ae.dispatchEvent({type:le.type,data:le.inputSource}))}function B(){s.removeEventListener("select",L),s.removeEventListener("selectstart",L),s.removeEventListener("selectend",L),s.removeEventListener("squeeze",L),s.removeEventListener("squeezestart",L),s.removeEventListener("squeezeend",L),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",Y);for(let le=0;le<y.length;le++){let Te=v[le];Te!==null&&(v[le]=null,y[le].disconnect(Te))}P=null,F=null,x.reset(),e.setRenderTarget(p),m=null,f=null,u=null,s=null,_=null,Be.stop(),n.isPresenting=!1,e.setPixelRatio(M),e.setSize(S.width,S.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(le){r=le,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(le){a=le,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(le){l=le},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(le){if(s=le,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",L),s.addEventListener("selectstart",L),s.addEventListener("selectend",L),s.addEventListener("squeeze",L),s.addEventListener("squeezestart",L),s.addEventListener("squeezeend",L),s.addEventListener("end",B),s.addEventListener("inputsourceschange",Y),d.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(S),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ae=null,Ee=null,ke=null;d.depth&&(ke=d.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ae=d.stencil?jo:Po,Ee=d.stencil?Ko:Is);let Je={colorFormat:t.RGBA8,depthFormat:ke,scaleFactor:r};u=new XRWebGLBinding(s,t),f=u.createProjectionLayer(Je),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),_=new mi(f.textureWidth,f.textureHeight,{format:Pi,type:Cs,depthTexture:new zr(f.textureWidth,f.textureHeight,Ee,void 0,void 0,void 0,void 0,void 0,void 0,Ae),stencilBuffer:d.stencil,colorSpace:e.outputColorSpace,samples:d.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let Ae={antialias:d.antialias,alpha:!0,depth:d.depth,stencil:d.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,Ae),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),_=new mi(m.framebufferWidth,m.framebufferHeight,{format:Pi,type:Cs,colorSpace:e.outputColorSpace,stencilBuffer:d.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),Be.setContext(s),Be.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function Y(le){for(let Te=0;Te<le.removed.length;Te++){let Ae=le.removed[Te],Ee=v.indexOf(Ae);Ee>=0&&(v[Ee]=null,y[Ee].disconnect(Ae))}for(let Te=0;Te<le.added.length;Te++){let Ae=le.added[Te],Ee=v.indexOf(Ae);if(Ee===-1){for(let Je=0;Je<y.length;Je++)if(Je>=v.length){v.push(Ae),Ee=Je;break}else if(v[Je]===null){v[Je]=Ae,Ee=Je;break}if(Ee===-1)break}let ke=y[Ee];ke&&ke.connect(Ae)}}let k=new X,ne=new X;function Z(le,Te,Ae){k.setFromMatrixPosition(Te.matrixWorld),ne.setFromMatrixPosition(Ae.matrixWorld);let Ee=k.distanceTo(ne),ke=Te.projectionMatrix.elements,Je=Ae.projectionMatrix.elements,He=ke[14]/(ke[10]-1),N=ke[14]/(ke[10]+1),q=(ke[9]+1)/ke[5],G=(ke[9]-1)/ke[5],A=(ke[8]-1)/ke[0],ue=(Je[8]+1)/Je[0],H=He*A,K=He*ue,W=Ee/(-A+ue),ve=W*-A;if(Te.matrixWorld.decompose(le.position,le.quaternion,le.scale),le.translateX(ve),le.translateZ(W),le.matrixWorld.compose(le.position,le.quaternion,le.scale),le.matrixWorldInverse.copy(le.matrixWorld).invert(),ke[10]===-1)le.projectionMatrix.copy(Te.projectionMatrix),le.projectionMatrixInverse.copy(Te.projectionMatrixInverse);else{let $=He+W,I=N+W,T=H-ve,z=K+(Ee-ve),ee=q*N/I*$,oe=G*N/I*$;le.projectionMatrix.makePerspective(T,z,ee,oe,$,I),le.projectionMatrixInverse.copy(le.projectionMatrix).invert()}}function pe(le,Te){Te===null?le.matrixWorld.copy(le.matrix):le.matrixWorld.multiplyMatrices(Te.matrixWorld,le.matrix),le.matrixWorldInverse.copy(le.matrixWorld).invert()}this.updateCamera=function(le){if(s===null)return;let Te=le.near,Ae=le.far;x.texture!==null&&(x.depthNear>0&&(Te=x.depthNear),x.depthFar>0&&(Ae=x.depthFar)),b.near=C.near=R.near=Te,b.far=C.far=R.far=Ae,(P!==b.near||F!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),P=b.near,F=b.far),R.layers.mask=le.layers.mask|2,C.layers.mask=le.layers.mask|4,b.layers.mask=R.layers.mask|C.layers.mask;let Ee=le.parent,ke=b.cameras;pe(b,Ee);for(let Je=0;Je<ke.length;Je++)pe(ke[Je],Ee);ke.length===2?Z(b,R,C):b.projectionMatrix.copy(R.projectionMatrix),J(le,b,Ee)};function J(le,Te,Ae){Ae===null?le.matrix.copy(Te.matrixWorld):(le.matrix.copy(Ae.matrixWorld),le.matrix.invert(),le.matrix.multiply(Te.matrixWorld)),le.matrix.decompose(le.position,le.quaternion,le.scale),le.updateMatrixWorld(!0),le.projectionMatrix.copy(Te.projectionMatrix),le.projectionMatrixInverse.copy(Te.projectionMatrixInverse),le.isPerspectiveCamera&&(le.fov=Fr*2*Math.atan(1/le.projectionMatrix.elements[5]),le.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(f===null&&m===null))return c},this.setFoveation=function(le){c=le,f!==null&&(f.fixedFoveation=le),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=le)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(b)};let he=null;function Me(le,Te){if(h=Te.getViewerPose(l||o),g=Te,h!==null){let Ae=h.views;m!==null&&(e.setRenderTargetFramebuffer(_,m.framebuffer),e.setRenderTarget(_));let Ee=!1;Ae.length!==b.cameras.length&&(b.cameras.length=0,Ee=!0);for(let He=0;He<Ae.length;He++){let N=Ae[He],q=null;if(m!==null)q=m.getViewport(N);else{let A=u.getViewSubImage(f,N);q=A.viewport,He===0&&(e.setRenderTargetTextures(_,A.colorTexture,A.depthStencilTexture),e.setRenderTarget(_))}let G=w[He];G===void 0&&(G=new In,G.layers.enable(He),G.viewport=new Gt,w[He]=G),G.matrix.fromArray(N.transform.matrix),G.matrix.decompose(G.position,G.quaternion,G.scale),G.projectionMatrix.fromArray(N.projectionMatrix),G.projectionMatrixInverse.copy(G.projectionMatrix).invert(),G.viewport.set(q.x,q.y,q.width,q.height),He===0&&(b.matrix.copy(G.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),Ee===!0&&b.cameras.push(G)}let ke=s.enabledFeatures;if(ke&&ke.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&u){let He=u.getDepthInformation(Ae[0]);He&&He.isValid&&He.texture&&x.init(e,He,s.renderState)}}for(let Ae=0;Ae<y.length;Ae++){let Ee=v[Ae],ke=y[Ae];Ee!==null&&ke!==void 0&&ke.update(Ee,Te,l||o)}he&&he(le,Te),Te.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Te}),g=null}let Be=new ig;Be.setAnimationLoop(Me),this.setAnimationLoop=function(le){he=le},this.dispose=function(){}}},$r=new qi,vb=new st;function yb(i,e){function t(d,p){d.matrixAutoUpdate===!0&&d.updateMatrix(),p.value.copy(d.matrix)}function n(d,p){p.color.getRGB(d.fogColor.value,nd(i)),p.isFog?(d.fogNear.value=p.near,d.fogFar.value=p.far):p.isFogExp2&&(d.fogDensity.value=p.density)}function s(d,p,_,y,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(d,p):p.isMeshToonMaterial?(r(d,p),u(d,p)):p.isMeshPhongMaterial?(r(d,p),h(d,p)):p.isMeshStandardMaterial?(r(d,p),f(d,p),p.isMeshPhysicalMaterial&&m(d,p,v)):p.isMeshMatcapMaterial?(r(d,p),g(d,p)):p.isMeshDepthMaterial?r(d,p):p.isMeshDistanceMaterial?(r(d,p),x(d,p)):p.isMeshNormalMaterial?r(d,p):p.isLineBasicMaterial?(o(d,p),p.isLineDashedMaterial&&a(d,p)):p.isPointsMaterial?c(d,p,_,y):p.isSpriteMaterial?l(d,p):p.isShadowMaterial?(d.color.value.copy(p.color),d.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(d,p){d.opacity.value=p.opacity,p.color&&d.diffuse.value.copy(p.color),p.emissive&&d.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(d.map.value=p.map,t(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,t(p.alphaMap,d.alphaMapTransform)),p.bumpMap&&(d.bumpMap.value=p.bumpMap,t(p.bumpMap,d.bumpMapTransform),d.bumpScale.value=p.bumpScale,p.side===jn&&(d.bumpScale.value*=-1)),p.normalMap&&(d.normalMap.value=p.normalMap,t(p.normalMap,d.normalMapTransform),d.normalScale.value.copy(p.normalScale),p.side===jn&&d.normalScale.value.negate()),p.displacementMap&&(d.displacementMap.value=p.displacementMap,t(p.displacementMap,d.displacementMapTransform),d.displacementScale.value=p.displacementScale,d.displacementBias.value=p.displacementBias),p.emissiveMap&&(d.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,d.emissiveMapTransform)),p.specularMap&&(d.specularMap.value=p.specularMap,t(p.specularMap,d.specularMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest);let _=e.get(p),y=_.envMap,v=_.envMapRotation;y&&(d.envMap.value=y,$r.copy(v),$r.x*=-1,$r.y*=-1,$r.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&($r.y*=-1,$r.z*=-1),d.envMapRotation.value.setFromMatrix4(vb.makeRotationFromEuler($r)),d.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,d.reflectivity.value=p.reflectivity,d.ior.value=p.ior,d.refractionRatio.value=p.refractionRatio),p.lightMap&&(d.lightMap.value=p.lightMap,d.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,d.lightMapTransform)),p.aoMap&&(d.aoMap.value=p.aoMap,d.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,d.aoMapTransform))}function o(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,p.map&&(d.map.value=p.map,t(p.map,d.mapTransform))}function a(d,p){d.dashSize.value=p.dashSize,d.totalSize.value=p.dashSize+p.gapSize,d.scale.value=p.scale}function c(d,p,_,y){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.size.value=p.size*_,d.scale.value=y*.5,p.map&&(d.map.value=p.map,t(p.map,d.uvTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,t(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function l(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.rotation.value=p.rotation,p.map&&(d.map.value=p.map,t(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,t(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function h(d,p){d.specular.value.copy(p.specular),d.shininess.value=Math.max(p.shininess,1e-4)}function u(d,p){p.gradientMap&&(d.gradientMap.value=p.gradientMap)}function f(d,p){d.metalness.value=p.metalness,p.metalnessMap&&(d.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,d.metalnessMapTransform)),d.roughness.value=p.roughness,p.roughnessMap&&(d.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,d.roughnessMapTransform)),p.envMap&&(d.envMapIntensity.value=p.envMapIntensity)}function m(d,p,_){d.ior.value=p.ior,p.sheen>0&&(d.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),d.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(d.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,d.sheenColorMapTransform)),p.sheenRoughnessMap&&(d.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,d.sheenRoughnessMapTransform))),p.clearcoat>0&&(d.clearcoat.value=p.clearcoat,d.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(d.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,d.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(d.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===jn&&d.clearcoatNormalScale.value.negate())),p.dispersion>0&&(d.dispersion.value=p.dispersion),p.iridescence>0&&(d.iridescence.value=p.iridescence,d.iridescenceIOR.value=p.iridescenceIOR,d.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(d.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,d.iridescenceMapTransform)),p.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),p.transmission>0&&(d.transmission.value=p.transmission,d.transmissionSamplerMap.value=_.texture,d.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(d.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,d.transmissionMapTransform)),d.thickness.value=p.thickness,p.thicknessMap&&(d.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=p.attenuationDistance,d.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(d.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(d.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=p.specularIntensity,d.specularColor.value.copy(p.specularColor),p.specularColorMap&&(d.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,d.specularColorMapTransform)),p.specularIntensityMap&&(d.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,d.specularIntensityMapTransform))}function g(d,p){p.matcap&&(d.matcap.value=p.matcap)}function x(d,p){let _=e.get(p).light;d.referencePosition.value.setFromMatrixPosition(_.matrixWorld),d.nearDistance.value=_.shadow.camera.near,d.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function bb(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(_,y){let v=y.program;n.uniformBlockBinding(_,v)}function l(_,y){let v=s[_.id];v===void 0&&(g(_),v=h(_),s[_.id]=v,_.addEventListener("dispose",d));let S=y.program;n.updateUBOMapping(_,S);let M=e.render.frame;r[_.id]!==M&&(f(_),r[_.id]=M)}function h(_){let y=u();_.__bindingPointIndex=y;let v=i.createBuffer(),S=_.__size,M=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,S,M),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,v),v}function u(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(_){let y=s[_.id],v=_.uniforms,S=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let M=0,R=v.length;M<R;M++){let C=Array.isArray(v[M])?v[M]:[v[M]];for(let w=0,b=C.length;w<b;w++){let P=C[w];if(m(P,M,w,S)===!0){let F=P.__offset,L=Array.isArray(P.value)?P.value:[P.value],B=0;for(let Y=0;Y<L.length;Y++){let k=L[Y],ne=x(k);typeof k=="number"||typeof k=="boolean"?(P.__data[0]=k,i.bufferSubData(i.UNIFORM_BUFFER,F+B,P.__data)):k.isMatrix3?(P.__data[0]=k.elements[0],P.__data[1]=k.elements[1],P.__data[2]=k.elements[2],P.__data[3]=0,P.__data[4]=k.elements[3],P.__data[5]=k.elements[4],P.__data[6]=k.elements[5],P.__data[7]=0,P.__data[8]=k.elements[6],P.__data[9]=k.elements[7],P.__data[10]=k.elements[8],P.__data[11]=0):(k.toArray(P.__data,B),B+=ne.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,F,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(_,y,v,S){let M=_.value,R=y+"_"+v;if(S[R]===void 0)return typeof M=="number"||typeof M=="boolean"?S[R]=M:S[R]=M.clone(),!0;{let C=S[R];if(typeof M=="number"||typeof M=="boolean"){if(C!==M)return S[R]=M,!0}else if(C.equals(M)===!1)return C.copy(M),!0}return!1}function g(_){let y=_.uniforms,v=0,S=16;for(let R=0,C=y.length;R<C;R++){let w=Array.isArray(y[R])?y[R]:[y[R]];for(let b=0,P=w.length;b<P;b++){let F=w[b],L=Array.isArray(F.value)?F.value:[F.value];for(let B=0,Y=L.length;B<Y;B++){let k=L[B],ne=x(k),Z=v%S,pe=Z%ne.boundary,J=Z+pe;v+=pe,J!==0&&S-J<ne.storage&&(v+=S-J),F.__data=new Float32Array(ne.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=v,v+=ne.storage}}}let M=v%S;return M>0&&(v+=S-M),_.__size=v,_.__cache={},this}function x(_){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=48,y.storage=48):_.isMatrix4?(y.boundary=64,y.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),y}function d(_){let y=_.target;y.removeEventListener("dispose",d);let v=o.indexOf(y.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function p(){for(let _ in s)i.deleteBuffer(s[_]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}var au=class{constructor(e={}){let{canvas:t=Mm(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=o;let g=new Uint32Array(4),x=new Int32Array(4),d=null,p=null,_=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=us,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let v=this,S=!1;this._outputColorSpace=cn;let M=0,R=0,C=null,w=-1,b=null,P=new Gt,F=new Gt,L=null,B=new je(0),Y=0,k=t.width,ne=t.height,Z=1,pe=null,J=null,he=new Gt(0,0,k,ne),Me=new Gt(0,0,k,ne),Be=!1,le=new ws,Te=!1,Ae=!1,Ee=new st,ke=new st,Je=new X,He=new Gt,N={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},q=!1;function G(){return C===null?Z:1}let A=n;function ue(D,re){return t.getContext(D,re)}try{let D={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"175"}`),t.addEventListener("webglcontextlost",Se,!1),t.addEventListener("webglcontextrestored",Pe,!1),t.addEventListener("webglcontextcreationerror",Oe,!1),A===null){let re="webgl2";if(A=ue(re,D),A===null)throw ue(re)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(D){throw console.error("THREE.WebGLRenderer: "+D.message),D}let H,K,W,ve,$,I,T,z,ee,oe,ie,fe,ye,te,me,ce,Re,Ze,We,ze,et,tt,bt,j;function Ue(){H=new ky(A),H.init(),tt=new gb(A,H),K=new Ly(A,H,e,tt),W=new pb(A,H),K.reverseDepthBuffer&&f&&W.buffers.depth.setReversed(!0),ve=new Gy(A),$=new tb,I=new mb(A,H,W,$,K,tt,ve),T=new Ny(v),z=new Oy(v),ee=new Zx(A),bt=new Iy(A,ee),oe=new zy(A,ee,ve,bt),ie=new Wy(A,oe,ee,ve),We=new Hy(A,K,I),ce=new Dy($),fe=new eb(v,T,z,H,K,bt,ce),ye=new yb(v,$),te=new ib,me=new lb(H),Ze=new Cy(v,T,z,W,ie,m,c),Re=new fb(v,ie,K),j=new bb(A,ve,K,W),ze=new Py(A,H,ve),et=new Vy(A,H,ve),ve.programs=fe.programs,v.capabilities=K,v.extensions=H,v.properties=$,v.renderLists=te,v.shadowMap=Re,v.state=W,v.info=ve}Ue();let ge=new yd(v,A);this.xr=ge,this.getContext=function(){return A},this.getContextAttributes=function(){return A.getContextAttributes()},this.forceContextLoss=function(){let D=H.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){let D=H.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return Z},this.setPixelRatio=function(D){D!==void 0&&(Z=D,this.setSize(k,ne,!1))},this.getSize=function(D){return D.set(k,ne)},this.setSize=function(D,re,xe=!0){if(ge.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=D,ne=re,t.width=Math.floor(D*Z),t.height=Math.floor(re*Z),xe===!0&&(t.style.width=D+"px",t.style.height=re+"px"),this.setViewport(0,0,D,re)},this.getDrawingBufferSize=function(D){return D.set(k*Z,ne*Z).floor()},this.setDrawingBufferSize=function(D,re,xe){k=D,ne=re,Z=xe,t.width=Math.floor(D*xe),t.height=Math.floor(re*xe),this.setViewport(0,0,D,re)},this.getCurrentViewport=function(D){return D.copy(P)},this.getViewport=function(D){return D.copy(he)},this.setViewport=function(D,re,xe,be){D.isVector4?he.set(D.x,D.y,D.z,D.w):he.set(D,re,xe,be),W.viewport(P.copy(he).multiplyScalar(Z).round())},this.getScissor=function(D){return D.copy(Me)},this.setScissor=function(D,re,xe,be){D.isVector4?Me.set(D.x,D.y,D.z,D.w):Me.set(D,re,xe,be),W.scissor(F.copy(Me).multiplyScalar(Z).round())},this.getScissorTest=function(){return Be},this.setScissorTest=function(D){W.setScissorTest(Be=D)},this.setOpaqueSort=function(D){pe=D},this.setTransparentSort=function(D){J=D},this.getClearColor=function(D){return D.copy(Ze.getClearColor())},this.setClearColor=function(){Ze.setClearColor(...arguments)},this.getClearAlpha=function(){return Ze.getClearAlpha()},this.setClearAlpha=function(){Ze.setClearAlpha(...arguments)},this.clear=function(D=!0,re=!0,xe=!0){let be=0;if(D){let ae=!1;if(C!==null){let Ve=C.texture.format;ae=Ve===Ch||Ve===Rh||Ve===Eh}if(ae){let Ve=C.texture.type,qe=Ve===Cs||Ve===Is||Ve===Zo||Ve===Ko||Ve===wh||Ve===Th,$e=Ze.getClearColor(),Qe=Ze.getClearAlpha(),gt=$e.r,pt=$e.g,ht=$e.b;qe?(g[0]=gt,g[1]=pt,g[2]=ht,g[3]=Qe,A.clearBufferuiv(A.COLOR,0,g)):(x[0]=gt,x[1]=pt,x[2]=ht,x[3]=Qe,A.clearBufferiv(A.COLOR,0,x))}else be|=A.COLOR_BUFFER_BIT}re&&(be|=A.DEPTH_BUFFER_BIT),xe&&(be|=A.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),A.clear(be)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Se,!1),t.removeEventListener("webglcontextrestored",Pe,!1),t.removeEventListener("webglcontextcreationerror",Oe,!1),Ze.dispose(),te.dispose(),me.dispose(),$.dispose(),T.dispose(),z.dispose(),ie.dispose(),bt.dispose(),j.dispose(),fe.dispose(),ge.dispose(),ge.removeEventListener("sessionstart",on),ge.removeEventListener("sessionend",hn),lt.stop()};function Se(D){D.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),S=!0}function Pe(){console.log("THREE.WebGLRenderer: Context Restored."),S=!1;let D=ve.autoReset,re=Re.enabled,xe=Re.autoUpdate,be=Re.needsUpdate,ae=Re.type;Ue(),ve.autoReset=D,Re.enabled=re,Re.autoUpdate=xe,Re.needsUpdate=be,Re.type=ae}function Oe(D){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function ct(D){let re=D.target;re.removeEventListener("dispose",ct),Ht(re)}function Ht(D){Le(D),$.remove(D)}function Le(D){let re=$.get(D).programs;re!==void 0&&(re.forEach(function(xe){fe.releaseProgram(xe)}),D.isShaderMaterial&&fe.releaseShaderCache(D))}this.renderBufferDirect=function(D,re,xe,be,ae,Ve){re===null&&(re=N);let qe=ae.isMesh&&ae.matrixWorld.determinant()<0,$e=Oi(D,re,xe,be,ae);W.setMaterial(be,qe);let Qe=xe.index,gt=1;if(be.wireframe===!0){if(Qe=oe.getWireframeAttribute(xe),Qe===void 0)return;gt=2}let pt=xe.drawRange,ht=xe.attributes.position,zt=pt.start*gt,Wt=(pt.start+pt.count)*gt;Ve!==null&&(zt=Math.max(zt,Ve.start*gt),Wt=Math.min(Wt,(Ve.start+Ve.count)*gt)),Qe!==null?(zt=Math.max(zt,0),Wt=Math.min(Wt,Qe.count)):ht!=null&&(zt=Math.max(zt,0),Wt=Math.min(Wt,ht.count));let gn=Wt-zt;if(gn<0||gn===1/0)return;bt.setup(ae,be,$e,xe,Qe);let Nt,Lt=ze;if(Qe!==null&&(Nt=ee.get(Qe),Lt=et,Lt.setIndex(Nt)),ae.isMesh)be.wireframe===!0?(W.setLineWidth(be.wireframeLinewidth*G()),Lt.setMode(A.LINES)):Lt.setMode(A.TRIANGLES);else if(ae.isLine){let ut=be.linewidth;ut===void 0&&(ut=1),W.setLineWidth(ut*G()),ae.isLineSegments?Lt.setMode(A.LINES):ae.isLineLoop?Lt.setMode(A.LINE_LOOP):Lt.setMode(A.LINE_STRIP)}else ae.isPoints?Lt.setMode(A.POINTS):ae.isSprite&&Lt.setMode(A.TRIANGLES);if(ae.isBatchedMesh)if(ae._multiDrawInstances!==null)Lc("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Lt.renderMultiDrawInstances(ae._multiDrawStarts,ae._multiDrawCounts,ae._multiDrawCount,ae._multiDrawInstances);else if(H.get("WEBGL_multi_draw"))Lt.renderMultiDraw(ae._multiDrawStarts,ae._multiDrawCounts,ae._multiDrawCount);else{let ut=ae._multiDrawStarts,Rn=ae._multiDrawCounts,$t=ae._multiDrawCount,pn=Qe?ee.get(Qe).bytesPerElement:1,ts=$.get(be).currentProgram.getUniforms();for(let ii=0;ii<$t;ii++)ts.setValue(A,"_gl_DrawID",ii),Lt.render(ut[ii]/pn,Rn[ii])}else if(ae.isInstancedMesh)Lt.renderInstances(zt,gn,ae.count);else if(xe.isInstancedBufferGeometry){let ut=xe._maxInstanceCount!==void 0?xe._maxInstanceCount:1/0,Rn=Math.min(xe.instanceCount,ut);Lt.renderInstances(zt,gn,Rn)}else Lt.render(zt,gn)};function Ge(D,re,xe){D.transparent===!0&&D.side===En&&D.forceSinglePass===!1?(D.side=jn,D.needsUpdate=!0,Jn(D,re,xe),D.side=as,D.needsUpdate=!0,Jn(D,re,xe),D.side=En):Jn(D,re,xe)}this.compile=function(D,re,xe=null){xe===null&&(xe=D),p=me.get(xe),p.init(re),y.push(p),xe.traverseVisible(function(ae){ae.isLight&&ae.layers.test(re.layers)&&(p.pushLight(ae),ae.castShadow&&p.pushShadow(ae))}),D!==xe&&D.traverseVisible(function(ae){ae.isLight&&ae.layers.test(re.layers)&&(p.pushLight(ae),ae.castShadow&&p.pushShadow(ae))}),p.setupLights();let be=new Set;return D.traverse(function(ae){if(!(ae.isMesh||ae.isPoints||ae.isLine||ae.isSprite))return;let Ve=ae.material;if(Ve)if(Array.isArray(Ve))for(let qe=0;qe<Ve.length;qe++){let $e=Ve[qe];Ge($e,xe,ae),be.add($e)}else Ge(Ve,xe,ae),be.add(Ve)}),p=y.pop(),be},this.compileAsync=function(D,re,xe=null){let be=this.compile(D,re,xe);return new Promise(ae=>{function Ve(){if(be.forEach(function(qe){$.get(qe).currentProgram.isReady()&&be.delete(qe)}),be.size===0){ae(D);return}setTimeout(Ve,10)}H.get("KHR_parallel_shader_compile")!==null?Ve():setTimeout(Ve,10)})};let dt=null;function at(D){dt&&dt(D)}function on(){lt.stop()}function hn(){lt.start()}let lt=new ig;lt.setAnimationLoop(at),typeof self<"u"&&lt.setContext(self),this.setAnimationLoop=function(D){dt=D,ge.setAnimationLoop(D),D===null?lt.stop():lt.start()},ge.addEventListener("sessionstart",on),ge.addEventListener("sessionend",hn),this.render=function(D,re){if(re!==void 0&&re.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),re.parent===null&&re.matrixWorldAutoUpdate===!0&&re.updateMatrixWorld(),ge.enabled===!0&&ge.isPresenting===!0&&(ge.cameraAutoUpdate===!0&&ge.updateCamera(re),re=ge.getCamera()),D.isScene===!0&&D.onBeforeRender(v,D,re,C),p=me.get(D,y.length),p.init(re),y.push(p),ke.multiplyMatrices(re.projectionMatrix,re.matrixWorldInverse),le.setFromProjectionMatrix(ke),Ae=this.localClippingEnabled,Te=ce.init(this.clippingPlanes,Ae),d=te.get(D,_.length),d.init(),_.push(d),ge.enabled===!0&&ge.isPresenting===!0){let Ve=v.xr.getDepthSensingMesh();Ve!==null&&Dt(Ve,re,-1/0,v.sortObjects)}Dt(D,re,0,v.sortObjects),d.finish(),v.sortObjects===!0&&d.sort(pe,J),q=ge.enabled===!1||ge.isPresenting===!1||ge.hasDepthSensing()===!1,q&&Ze.addToRenderList(d,D),this.info.render.frame++,Te===!0&&ce.beginShadows();let xe=p.state.shadowsArray;Re.render(xe,D,re),Te===!0&&ce.endShadows(),this.info.autoReset===!0&&this.info.reset();let be=d.opaque,ae=d.transmissive;if(p.setupLights(),re.isArrayCamera){let Ve=re.cameras;if(ae.length>0)for(let qe=0,$e=Ve.length;qe<$e;qe++){let Qe=Ve[qe];vt(be,ae,D,Qe)}q&&Ze.render(D);for(let qe=0,$e=Ve.length;qe<$e;qe++){let Qe=Ve[qe];Qt(d,D,Qe,Qe.viewport)}}else ae.length>0&&vt(be,ae,D,re),q&&Ze.render(D),Qt(d,D,re);C!==null&&R===0&&(I.updateMultisampleRenderTarget(C),I.updateRenderTargetMipmap(C)),D.isScene===!0&&D.onAfterRender(v,D,re),bt.resetDefaultState(),w=-1,b=null,y.pop(),y.length>0?(p=y[y.length-1],Te===!0&&ce.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,_.pop(),_.length>0?d=_[_.length-1]:d=null};function Dt(D,re,xe,be){if(D.visible===!1)return;if(D.layers.test(re.layers)){if(D.isGroup)xe=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(re);else if(D.isLight)p.pushLight(D),D.castShadow&&p.pushShadow(D);else if(D.isSprite){if(!D.frustumCulled||le.intersectsSprite(D)){be&&He.setFromMatrixPosition(D.matrixWorld).applyMatrix4(ke);let qe=ie.update(D),$e=D.material;$e.visible&&d.push(D,qe,$e,xe,He.z,null)}}else if((D.isMesh||D.isLine||D.isPoints)&&(!D.frustumCulled||le.intersectsObject(D))){let qe=ie.update(D),$e=D.material;if(be&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),He.copy(D.boundingSphere.center)):(qe.boundingSphere===null&&qe.computeBoundingSphere(),He.copy(qe.boundingSphere.center)),He.applyMatrix4(D.matrixWorld).applyMatrix4(ke)),Array.isArray($e)){let Qe=qe.groups;for(let gt=0,pt=Qe.length;gt<pt;gt++){let ht=Qe[gt],zt=$e[ht.materialIndex];zt&&zt.visible&&d.push(D,qe,zt,xe,He.z,ht)}}else $e.visible&&d.push(D,qe,$e,xe,He.z,null)}}let Ve=D.children;for(let qe=0,$e=Ve.length;qe<$e;qe++)Dt(Ve[qe],re,xe,be)}function Qt(D,re,xe,be){let ae=D.opaque,Ve=D.transmissive,qe=D.transparent;p.setupLightsView(xe),Te===!0&&ce.setGlobalState(v.clippingPlanes,xe),be&&W.viewport(P.copy(be)),ae.length>0&&dn(ae,re,xe),Ve.length>0&&dn(Ve,re,xe),qe.length>0&&dn(qe,re,xe),W.buffers.depth.setTest(!0),W.buffers.depth.setMask(!0),W.buffers.color.setMask(!0),W.setPolygonOffset(!1)}function vt(D,re,xe,be){if((xe.isScene===!0?xe.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[be.id]===void 0&&(p.state.transmissionRenderTarget[be.id]=new mi(1,1,{generateMipmaps:!0,type:H.has("EXT_color_buffer_half_float")||H.has("EXT_color_buffer_float")?Ii:Cs,minFilter:Yi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ot.workingColorSpace}));let Ve=p.state.transmissionRenderTarget[be.id],qe=be.viewport||P;Ve.setSize(qe.z*v.transmissionResolutionScale,qe.w*v.transmissionResolutionScale);let $e=v.getRenderTarget();v.setRenderTarget(Ve),v.getClearColor(B),Y=v.getClearAlpha(),Y<1&&v.setClearColor(16777215,.5),v.clear(),q&&Ze.render(xe);let Qe=v.toneMapping;v.toneMapping=us;let gt=be.viewport;if(be.viewport!==void 0&&(be.viewport=void 0),p.setupLightsView(be),Te===!0&&ce.setGlobalState(v.clippingPlanes,be),dn(D,xe,be),I.updateMultisampleRenderTarget(Ve),I.updateRenderTargetMipmap(Ve),H.has("WEBGL_multisampled_render_to_texture")===!1){let pt=!1;for(let ht=0,zt=re.length;ht<zt;ht++){let Wt=re[ht],gn=Wt.object,Nt=Wt.geometry,Lt=Wt.material,ut=Wt.group;if(Lt.side===En&&gn.layers.test(be.layers)){let Rn=Lt.side;Lt.side=jn,Lt.needsUpdate=!0,ni(gn,xe,be,Nt,Lt,ut),Lt.side=Rn,Lt.needsUpdate=!0,pt=!0}}pt===!0&&(I.updateMultisampleRenderTarget(Ve),I.updateRenderTargetMipmap(Ve))}v.setRenderTarget($e),v.setClearColor(B,Y),gt!==void 0&&(be.viewport=gt),v.toneMapping=Qe}function dn(D,re,xe){let be=re.isScene===!0?re.overrideMaterial:null;for(let ae=0,Ve=D.length;ae<Ve;ae++){let qe=D[ae],$e=qe.object,Qe=qe.geometry,gt=qe.group,pt=qe.material;pt.allowOverride===!0&&be!==null&&(pt=be),$e.layers.test(xe.layers)&&ni($e,re,xe,Qe,pt,gt)}}function ni(D,re,xe,be,ae,Ve){D.onBeforeRender(v,re,xe,be,ae,Ve),D.modelViewMatrix.multiplyMatrices(xe.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),ae.onBeforeRender(v,re,xe,be,D,Ve),ae.transparent===!0&&ae.side===En&&ae.forceSinglePass===!1?(ae.side=jn,ae.needsUpdate=!0,v.renderBufferDirect(xe,re,be,ae,D,Ve),ae.side=as,ae.needsUpdate=!0,v.renderBufferDirect(xe,re,be,ae,D,Ve),ae.side=En):v.renderBufferDirect(xe,re,be,ae,D,Ve),D.onAfterRender(v,re,xe,be,ae,Ve)}function Jn(D,re,xe){re.isScene!==!0&&(re=N);let be=$.get(D),ae=p.state.lights,Ve=p.state.shadowsArray,qe=ae.state.version,$e=fe.getParameters(D,ae.state,Ve,re,xe),Qe=fe.getProgramCacheKey($e),gt=be.programs;be.environment=D.isMeshStandardMaterial?re.environment:null,be.fog=re.fog,be.envMap=(D.isMeshStandardMaterial?z:T).get(D.envMap||be.environment),be.envMapRotation=be.environment!==null&&D.envMap===null?re.environmentRotation:D.envMapRotation,gt===void 0&&(D.addEventListener("dispose",ct),gt=new Map,be.programs=gt);let pt=gt.get(Qe);if(pt!==void 0){if(be.currentProgram===pt&&be.lightsStateVersion===qe)return Ai(D,$e),pt}else $e.uniforms=fe.getUniforms(D),D.onBeforeCompile($e,v),pt=fe.acquireProgram($e,Qe),gt.set(Qe,pt),be.uniforms=$e.uniforms;let ht=be.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(ht.clippingPlanes=ce.uniform),Ai(D,$e),be.needsLights=es(D),be.lightsStateVersion=qe,be.needsLights&&(ht.ambientLightColor.value=ae.state.ambient,ht.lightProbe.value=ae.state.probe,ht.directionalLights.value=ae.state.directional,ht.directionalLightShadows.value=ae.state.directionalShadow,ht.spotLights.value=ae.state.spot,ht.spotLightShadows.value=ae.state.spotShadow,ht.rectAreaLights.value=ae.state.rectArea,ht.ltc_1.value=ae.state.rectAreaLTC1,ht.ltc_2.value=ae.state.rectAreaLTC2,ht.pointLights.value=ae.state.point,ht.pointLightShadows.value=ae.state.pointShadow,ht.hemisphereLights.value=ae.state.hemi,ht.directionalShadowMap.value=ae.state.directionalShadowMap,ht.directionalShadowMatrix.value=ae.state.directionalShadowMatrix,ht.spotShadowMap.value=ae.state.spotShadowMap,ht.spotLightMatrix.value=ae.state.spotLightMatrix,ht.spotLightMap.value=ae.state.spotLightMap,ht.pointShadowMap.value=ae.state.pointShadowMap,ht.pointShadowMatrix.value=ae.state.pointShadowMatrix),be.currentProgram=pt,be.uniformsList=null,pt}function fi(D){if(D.uniformsList===null){let re=D.currentProgram.getUniforms();D.uniformsList=ea.seqWithValue(re.seq,D.uniforms)}return D.uniformsList}function Ai(D,re){let xe=$.get(D);xe.outputColorSpace=re.outputColorSpace,xe.batching=re.batching,xe.batchingColor=re.batchingColor,xe.instancing=re.instancing,xe.instancingColor=re.instancingColor,xe.instancingMorph=re.instancingMorph,xe.skinning=re.skinning,xe.morphTargets=re.morphTargets,xe.morphNormals=re.morphNormals,xe.morphColors=re.morphColors,xe.morphTargetsCount=re.morphTargetsCount,xe.numClippingPlanes=re.numClippingPlanes,xe.numIntersection=re.numClipIntersection,xe.vertexAlphas=re.vertexAlphas,xe.vertexTangents=re.vertexTangents,xe.toneMapping=re.toneMapping}function Oi(D,re,xe,be,ae){re.isScene!==!0&&(re=N),I.resetTextureUnits();let Ve=re.fog,qe=be.isMeshStandardMaterial?re.environment:null,$e=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:On,Qe=(be.isMeshStandardMaterial?z:T).get(be.envMap||qe),gt=be.vertexColors===!0&&!!xe.attributes.color&&xe.attributes.color.itemSize===4,pt=!!xe.attributes.tangent&&(!!be.normalMap||be.anisotropy>0),ht=!!xe.morphAttributes.position,zt=!!xe.morphAttributes.normal,Wt=!!xe.morphAttributes.color,gn=us;be.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(gn=v.toneMapping);let Nt=xe.morphAttributes.position||xe.morphAttributes.normal||xe.morphAttributes.color,Lt=Nt!==void 0?Nt.length:0,ut=$.get(be),Rn=p.state.lights;if(Te===!0&&(Ae===!0||D!==b)){let Xn=D===b&&be.id===w;ce.setState(be,D,Xn)}let $t=!1;be.version===ut.__version?(ut.needsLights&&ut.lightsStateVersion!==Rn.state.version||ut.outputColorSpace!==$e||ae.isBatchedMesh&&ut.batching===!1||!ae.isBatchedMesh&&ut.batching===!0||ae.isBatchedMesh&&ut.batchingColor===!0&&ae.colorTexture===null||ae.isBatchedMesh&&ut.batchingColor===!1&&ae.colorTexture!==null||ae.isInstancedMesh&&ut.instancing===!1||!ae.isInstancedMesh&&ut.instancing===!0||ae.isSkinnedMesh&&ut.skinning===!1||!ae.isSkinnedMesh&&ut.skinning===!0||ae.isInstancedMesh&&ut.instancingColor===!0&&ae.instanceColor===null||ae.isInstancedMesh&&ut.instancingColor===!1&&ae.instanceColor!==null||ae.isInstancedMesh&&ut.instancingMorph===!0&&ae.morphTexture===null||ae.isInstancedMesh&&ut.instancingMorph===!1&&ae.morphTexture!==null||ut.envMap!==Qe||be.fog===!0&&ut.fog!==Ve||ut.numClippingPlanes!==void 0&&(ut.numClippingPlanes!==ce.numPlanes||ut.numIntersection!==ce.numIntersection)||ut.vertexAlphas!==gt||ut.vertexTangents!==pt||ut.morphTargets!==ht||ut.morphNormals!==zt||ut.morphColors!==Wt||ut.toneMapping!==gn||ut.morphTargetsCount!==Lt)&&($t=!0):($t=!0,ut.__version=be.version);let pn=ut.currentProgram;$t===!0&&(pn=Jn(be,re,ae));let ts=!1,ii=!1,Bs=!1,an=pn.getUniforms(),vn=ut.uniforms;if(W.useProgram(pn.program)&&(ts=!0,ii=!0,Bs=!0),be.id!==w&&(w=be.id,ii=!0),ts||b!==D){W.buffers.depth.getReversed()?(Ee.copy(D.projectionMatrix),wm(Ee),Tm(Ee),an.setValue(A,"projectionMatrix",Ee)):an.setValue(A,"projectionMatrix",D.projectionMatrix),an.setValue(A,"viewMatrix",D.matrixWorldInverse);let Un=an.map.cameraPosition;Un!==void 0&&Un.setValue(A,Je.setFromMatrixPosition(D.matrixWorld)),K.logarithmicDepthBuffer&&an.setValue(A,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(be.isMeshPhongMaterial||be.isMeshToonMaterial||be.isMeshLambertMaterial||be.isMeshBasicMaterial||be.isMeshStandardMaterial||be.isShaderMaterial)&&an.setValue(A,"isOrthographic",D.isOrthographicCamera===!0),b!==D&&(b=D,ii=!0,Bs=!0)}if(ae.isSkinnedMesh){an.setOptional(A,ae,"bindMatrix"),an.setOptional(A,ae,"bindMatrixInverse");let Xn=ae.skeleton;Xn&&(Xn.boneTexture===null&&Xn.computeBoneTexture(),an.setValue(A,"boneTexture",Xn.boneTexture,I))}ae.isBatchedMesh&&(an.setOptional(A,ae,"batchingTexture"),an.setValue(A,"batchingTexture",ae._matricesTexture,I),an.setOptional(A,ae,"batchingIdTexture"),an.setValue(A,"batchingIdTexture",ae._indirectTexture,I),an.setOptional(A,ae,"batchingColorTexture"),ae._colorsTexture!==null&&an.setValue(A,"batchingColorTexture",ae._colorsTexture,I));let Wn=xe.morphAttributes;if((Wn.position!==void 0||Wn.normal!==void 0||Wn.color!==void 0)&&We.update(ae,xe,pn),(ii||ut.receiveShadow!==ae.receiveShadow)&&(ut.receiveShadow=ae.receiveShadow,an.setValue(A,"receiveShadow",ae.receiveShadow)),be.isMeshGouraudMaterial&&be.envMap!==null&&(vn.envMap.value=Qe,vn.flipEnvMap.value=Qe.isCubeTexture&&Qe.isRenderTargetTexture===!1?-1:1),be.isMeshStandardMaterial&&be.envMap===null&&re.environment!==null&&(vn.envMapIntensity.value=re.environmentIntensity),ii&&(an.setValue(A,"toneMappingExposure",v.toneMappingExposure),ut.needsLights&&Fs(vn,Bs),Ve&&be.fog===!0&&ye.refreshFogUniforms(vn,Ve),ye.refreshMaterialUniforms(vn,be,Z,ne,p.state.transmissionRenderTarget[D.id]),ea.upload(A,fi(ut),vn,I)),be.isShaderMaterial&&be.uniformsNeedUpdate===!0&&(ea.upload(A,fi(ut),vn,I),be.uniformsNeedUpdate=!1),be.isSpriteMaterial&&an.setValue(A,"center",ae.center),an.setValue(A,"modelViewMatrix",ae.modelViewMatrix),an.setValue(A,"normalMatrix",ae.normalMatrix),an.setValue(A,"modelMatrix",ae.matrixWorld),be.isShaderMaterial||be.isRawShaderMaterial){let Xn=be.uniformsGroups;for(let Un=0,_s=Xn.length;Un<_s;Un++){let ki=Xn[Un];j.update(ki,pn),j.bind(ki,pn)}}return pn}function Fs(D,re){D.ambientLightColor.needsUpdate=re,D.lightProbe.needsUpdate=re,D.directionalLights.needsUpdate=re,D.directionalLightShadows.needsUpdate=re,D.pointLights.needsUpdate=re,D.pointLightShadows.needsUpdate=re,D.spotLights.needsUpdate=re,D.spotLightShadows.needsUpdate=re,D.rectAreaLights.needsUpdate=re,D.hemisphereLights.needsUpdate=re}function es(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(D,re,xe){let be=$.get(D);be.__autoAllocateDepthBuffer=D.resolveDepthBuffer===!1,be.__autoAllocateDepthBuffer===!1&&(be.__useRenderToTexture=!1),$.get(D.texture).__webglTexture=re,$.get(D.depthTexture).__webglTexture=be.__autoAllocateDepthBuffer?void 0:xe,be.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(D,re){let xe=$.get(D);xe.__webglFramebuffer=re,xe.__useDefaultFramebuffer=re===void 0};let gs=A.createFramebuffer();this.setRenderTarget=function(D,re=0,xe=0){C=D,M=re,R=xe;let be=!0,ae=null,Ve=!1,qe=!1;if(D){let Qe=$.get(D);if(Qe.__useDefaultFramebuffer!==void 0)W.bindFramebuffer(A.FRAMEBUFFER,null),be=!1;else if(Qe.__webglFramebuffer===void 0)I.setupRenderTarget(D);else if(Qe.__hasExternalTextures)I.rebindTextures(D,$.get(D.texture).__webglTexture,$.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){let ht=D.depthTexture;if(Qe.__boundDepthTexture!==ht){if(ht!==null&&$.has(ht)&&(D.width!==ht.image.width||D.height!==ht.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");I.setupDepthRenderbuffer(D)}}let gt=D.texture;(gt.isData3DTexture||gt.isDataArrayTexture||gt.isCompressedArrayTexture)&&(qe=!0);let pt=$.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(pt[re])?ae=pt[re][xe]:ae=pt[re],Ve=!0):D.samples>0&&I.useMultisampledRTT(D)===!1?ae=$.get(D).__webglMultisampledFramebuffer:Array.isArray(pt)?ae=pt[xe]:ae=pt,P.copy(D.viewport),F.copy(D.scissor),L=D.scissorTest}else P.copy(he).multiplyScalar(Z).floor(),F.copy(Me).multiplyScalar(Z).floor(),L=Be;if(xe!==0&&(ae=gs),W.bindFramebuffer(A.FRAMEBUFFER,ae)&&be&&W.drawBuffers(D,ae),W.viewport(P),W.scissor(F),W.setScissorTest(L),Ve){let Qe=$.get(D.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+re,Qe.__webglTexture,xe)}else if(qe){let Qe=$.get(D.texture),gt=re;A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,Qe.__webglTexture,xe,gt)}else if(D!==null&&xe!==0){let Qe=$.get(D.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,Qe.__webglTexture,xe)}w=-1},this.readRenderTargetPixels=function(D,re,xe,be,ae,Ve,qe){if(!(D&&D.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let $e=$.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&qe!==void 0&&($e=$e[qe]),$e){W.bindFramebuffer(A.FRAMEBUFFER,$e);try{let Qe=D.texture,gt=Qe.format,pt=Qe.type;if(!K.textureFormatReadable(gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!K.textureTypeReadable(pt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}re>=0&&re<=D.width-be&&xe>=0&&xe<=D.height-ae&&A.readPixels(re,xe,be,ae,tt.convert(gt),tt.convert(pt),Ve)}finally{let Qe=C!==null?$.get(C).__webglFramebuffer:null;W.bindFramebuffer(A.FRAMEBUFFER,Qe)}}},this.readRenderTargetPixelsAsync=async function(D,re,xe,be,ae,Ve,qe){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let $e=$.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&qe!==void 0&&($e=$e[qe]),$e)if(re>=0&&re<=D.width-be&&xe>=0&&xe<=D.height-ae){W.bindFramebuffer(A.FRAMEBUFFER,$e);let Qe=D.texture,gt=Qe.format,pt=Qe.type;if(!K.textureFormatReadable(gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!K.textureTypeReadable(pt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ht=A.createBuffer();A.bindBuffer(A.PIXEL_PACK_BUFFER,ht),A.bufferData(A.PIXEL_PACK_BUFFER,Ve.byteLength,A.STREAM_READ),A.readPixels(re,xe,be,ae,tt.convert(gt),tt.convert(pt),0);let zt=C!==null?$.get(C).__webglFramebuffer:null;W.bindFramebuffer(A.FRAMEBUFFER,zt);let Wt=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);return A.flush(),await Sm(A,Wt,4),A.bindBuffer(A.PIXEL_PACK_BUFFER,ht),A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,Ve),A.deleteBuffer(ht),A.deleteSync(Wt),Ve}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(D,re=null,xe=0){let be=Math.pow(2,-xe),ae=Math.floor(D.image.width*be),Ve=Math.floor(D.image.height*be),qe=re!==null?re.x:0,$e=re!==null?re.y:0;I.setTexture2D(D,0),A.copyTexSubImage2D(A.TEXTURE_2D,xe,0,0,qe,$e,ae,Ve),W.unbindTexture()};let xs=A.createFramebuffer(),va=A.createFramebuffer();this.copyTextureToTexture=function(D,re,xe=null,be=null,ae=0,Ve=null){Ve===null&&(ae!==0?(Lc("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Ve=ae,ae=0):Ve=0);let qe,$e,Qe,gt,pt,ht,zt,Wt,gn,Nt=D.isCompressedTexture?D.mipmaps[Ve]:D.image;if(xe!==null)qe=xe.max.x-xe.min.x,$e=xe.max.y-xe.min.y,Qe=xe.isBox3?xe.max.z-xe.min.z:1,gt=xe.min.x,pt=xe.min.y,ht=xe.isBox3?xe.min.z:0;else{let Wn=Math.pow(2,-ae);qe=Math.floor(Nt.width*Wn),$e=Math.floor(Nt.height*Wn),D.isDataArrayTexture?Qe=Nt.depth:D.isData3DTexture?Qe=Math.floor(Nt.depth*Wn):Qe=1,gt=0,pt=0,ht=0}be!==null?(zt=be.x,Wt=be.y,gn=be.z):(zt=0,Wt=0,gn=0);let Lt=tt.convert(re.format),ut=tt.convert(re.type),Rn;re.isData3DTexture?(I.setTexture3D(re,0),Rn=A.TEXTURE_3D):re.isDataArrayTexture||re.isCompressedArrayTexture?(I.setTexture2DArray(re,0),Rn=A.TEXTURE_2D_ARRAY):(I.setTexture2D(re,0),Rn=A.TEXTURE_2D),A.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,re.flipY),A.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,re.premultiplyAlpha),A.pixelStorei(A.UNPACK_ALIGNMENT,re.unpackAlignment);let $t=A.getParameter(A.UNPACK_ROW_LENGTH),pn=A.getParameter(A.UNPACK_IMAGE_HEIGHT),ts=A.getParameter(A.UNPACK_SKIP_PIXELS),ii=A.getParameter(A.UNPACK_SKIP_ROWS),Bs=A.getParameter(A.UNPACK_SKIP_IMAGES);A.pixelStorei(A.UNPACK_ROW_LENGTH,Nt.width),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,Nt.height),A.pixelStorei(A.UNPACK_SKIP_PIXELS,gt),A.pixelStorei(A.UNPACK_SKIP_ROWS,pt),A.pixelStorei(A.UNPACK_SKIP_IMAGES,ht);let an=D.isDataArrayTexture||D.isData3DTexture,vn=re.isDataArrayTexture||re.isData3DTexture;if(D.isDepthTexture){let Wn=$.get(D),Xn=$.get(re),Un=$.get(Wn.__renderTarget),_s=$.get(Xn.__renderTarget);W.bindFramebuffer(A.READ_FRAMEBUFFER,Un.__webglFramebuffer),W.bindFramebuffer(A.DRAW_FRAMEBUFFER,_s.__webglFramebuffer);for(let ki=0;ki<Qe;ki++)an&&(A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,$.get(D).__webglTexture,ae,ht+ki),A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,$.get(re).__webglTexture,Ve,gn+ki)),A.blitFramebuffer(gt,pt,qe,$e,zt,Wt,qe,$e,A.DEPTH_BUFFER_BIT,A.NEAREST);W.bindFramebuffer(A.READ_FRAMEBUFFER,null),W.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else if(ae!==0||D.isRenderTargetTexture||$.has(D)){let Wn=$.get(D),Xn=$.get(re);W.bindFramebuffer(A.READ_FRAMEBUFFER,xs),W.bindFramebuffer(A.DRAW_FRAMEBUFFER,va);for(let Un=0;Un<Qe;Un++)an?A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Wn.__webglTexture,ae,ht+Un):A.framebufferTexture2D(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,Wn.__webglTexture,ae),vn?A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Xn.__webglTexture,Ve,gn+Un):A.framebufferTexture2D(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,Xn.__webglTexture,Ve),ae!==0?A.blitFramebuffer(gt,pt,qe,$e,zt,Wt,qe,$e,A.COLOR_BUFFER_BIT,A.NEAREST):vn?A.copyTexSubImage3D(Rn,Ve,zt,Wt,gn+Un,gt,pt,qe,$e):A.copyTexSubImage2D(Rn,Ve,zt,Wt,gt,pt,qe,$e);W.bindFramebuffer(A.READ_FRAMEBUFFER,null),W.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else vn?D.isDataTexture||D.isData3DTexture?A.texSubImage3D(Rn,Ve,zt,Wt,gn,qe,$e,Qe,Lt,ut,Nt.data):re.isCompressedArrayTexture?A.compressedTexSubImage3D(Rn,Ve,zt,Wt,gn,qe,$e,Qe,Lt,Nt.data):A.texSubImage3D(Rn,Ve,zt,Wt,gn,qe,$e,Qe,Lt,ut,Nt):D.isDataTexture?A.texSubImage2D(A.TEXTURE_2D,Ve,zt,Wt,qe,$e,Lt,ut,Nt.data):D.isCompressedTexture?A.compressedTexSubImage2D(A.TEXTURE_2D,Ve,zt,Wt,Nt.width,Nt.height,Lt,Nt.data):A.texSubImage2D(A.TEXTURE_2D,Ve,zt,Wt,qe,$e,Lt,ut,Nt);A.pixelStorei(A.UNPACK_ROW_LENGTH,$t),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,pn),A.pixelStorei(A.UNPACK_SKIP_PIXELS,ts),A.pixelStorei(A.UNPACK_SKIP_ROWS,ii),A.pixelStorei(A.UNPACK_SKIP_IMAGES,Bs),Ve===0&&re.generateMipmaps&&A.generateMipmap(Rn),W.unbindTexture()},this.copyTextureToTexture3D=function(D,re,xe=null,be=null,ae=0){return Lc('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(D,re,xe,be,ae)},this.initRenderTarget=function(D){$.get(D).__webglFramebuffer===void 0&&I.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?I.setTextureCube(D,0):D.isData3DTexture?I.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?I.setTexture2DArray(D,0):I.setTexture2D(D,0),W.unbindTexture()},this.resetState=function(){M=0,R=0,C=null,W.reset(),bt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ys}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ot._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ot._getUnpackColorSpace()}};function Nc(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,c=new kt,l=0;for(let h=0;h<i.length;++h){let u=i[h],f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let m in u.attributes){if(!n.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+m+'" attribute exists among all geometries, or in none of them.'),null;r[m]===void 0&&(r[m]=[]),r[m].push(u.attributes[m]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let m in u.morphAttributes){if(!s.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[m]===void 0&&(o[m]=[]),o[m].push(u.morphAttributes[m])}if(e){let m;if(t)m=u.index.count;else if(u.attributes.position!==void 0)m=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,m,h),l+=m}}if(t){let h=0,u=[];for(let f=0;f<i.length;++f){let m=i[f].index;for(let g=0;g<m.count;++g)u.push(m.getX(g)+h);h+=i[f].attributes.position.count}c.setIndex(u)}for(let h in r){let u=cg(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let f=0;f<u;++f){let m=[];for(let x=0;x<o[h].length;++x)m.push(o[h][x][f]);let g=cg(m);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(g)}}return c}function cg(i){let e,t,n,s=-1,r=0;for(let l=0;l<i.length;++l){let h=i[l];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new At(o,t,n),c=0;for(let l=0;l<i.length;++l){let h=i[l];if(h.isInterleavedBufferAttribute){let u=c/t;for(let f=0,m=h.count;f<m;f++)for(let g=0;g<t;g++){let x=h.getComponent(f,g);a.setComponent(f+u,g,x)}}else o.set(h.array,c);c+=h.count*t}return s!==void 0&&(a.gpuType=s),a}function Md(i,e){if(e===$f)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===$o||e===Cc){let t=i.getIndex();if(t===null){let o=[],a=i.getAttribute("position");if(a!==void 0){for(let c=0;c<a.count;c++)o.push(c);i.setIndex(o),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===$o)for(let o=1;o<=n;o++)s.push(t.getX(0)),s.push(t.getX(o)),s.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(s.push(t.getX(o)),s.push(t.getX(o+1)),s.push(t.getX(o+2))):(s.push(t.getX(o+2)),s.push(t.getX(o+1)),s.push(t.getX(o)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}var lu=class extends ls{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Cd(t)}),this.register(function(t){return new Id(t)}),this.register(function(t){return new kd(t)}),this.register(function(t){return new zd(t)}),this.register(function(t){return new Vd(t)}),this.register(function(t){return new Ld(t)}),this.register(function(t){return new Dd(t)}),this.register(function(t){return new Nd(t)}),this.register(function(t){return new Ud(t)}),this.register(function(t){return new Rd(t)}),this.register(function(t){return new Fd(t)}),this.register(function(t){return new Pd(t)}),this.register(function(t){return new Od(t)}),this.register(function(t){return new Bd(t)}),this.register(function(t){return new Ad(t)}),this.register(function(t){return new Gd(t)}),this.register(function(t){return new Hd(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let l=nr.extractUrlBase(e);o=nr.resolveURL(l,this.path)}else o=nr.extractUrlBase(e);this.manager.itemStart(e);let a=function(l){s?s(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new Hr(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===dg){try{o[Ut.KHR_BINARY_GLTF]=new Wd(e)}catch(u){s&&s(u);return}r=JSON.parse(o[Ut.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new $d(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](l);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case Ut.KHR_MATERIALS_UNLIT:o[u]=new Ed;break;case Ut.KHR_DRACO_MESH_COMPRESSION:o[u]=new Xd(r,this.dracoLoader);break;case Ut.KHR_TEXTURE_TRANSFORM:o[u]=new qd;break;case Ut.KHR_MESH_QUANTIZATION:o[u]=new Yd;break;default:f.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}l.setExtensions(o),l.setPlugins(a),l.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function Mb(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}var Ut={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Ad=class{constructor(e){this.parser=e,this.name=Ut.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,h=new je(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],On);let u=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new Xr(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new vc(h),l.distance=u;break;case"spot":l=new _c(h),l.distance=u,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),sr(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(l),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(c){return n._getNodeRef(t.cache,a,c)})}},Ed=class{constructor(){this.name=Ut.KHR_MATERIALS_UNLIT}getMaterialType(){return Yn}extendParams(e,t,n){let s=[];e.color=new je(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],On),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,cn))}return Promise.all(s)}},Rd=class{constructor(e){this.parser=e,this.name=Ut.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},Cd=class{constructor(e){this.parser=e,this.name=Ut.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:xi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let a=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Xe(a,a)}return Promise.all(r)}},Id=class{constructor(e){this.parser=e,this.name=Ut.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:xi}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},Pd=class{constructor(e){this.parser=e,this.name=Ut.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:xi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},Ld=class{constructor(e){this.parser=e,this.name=Ut.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:xi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new je(0,0,0),t.sheenRoughness=0,t.sheen=1;let o=s.extensions[this.name];if(o.sheenColorFactor!==void 0){let a=o.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],On)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,cn)),o.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},Dd=class{constructor(e){this.parser=e,this.name=Ut.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:xi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},Nd=class{constructor(e){this.parser=e,this.name=Ut.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:xi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;let a=o.attenuationColor||[1,1,1];return t.attenuationColor=new je().setRGB(a[0],a[1],a[2],On),Promise.all(r)}},Ud=class{constructor(e){this.parser=e,this.name=Ut.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:xi}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},Fd=class{constructor(e){this.parser=e,this.name=Ut.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:xi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));let a=o.specularColorFactor||[1,1,1];return t.specularColor=new je().setRGB(a[0],a[1],a[2],On),o.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,cn)),Promise.all(r)}},Bd=class{constructor(e){this.parser=e,this.name=Ut.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:xi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(r)}},Od=class{constructor(e){this.parser=e,this.name=Ut.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:xi}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},kd=class{constructor(e){this.parser=e,this.name=Ut.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},zd=class{constructor(e){this.parser=e,this.name=Ut.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(e,o.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},Vd=class{constructor(e){this.parser=e,this.name=Ut.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(e,o.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},Gd=class{constructor(e){this.name=Ut.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let c=s.byteOffset||0,l=s.byteLength||0,h=s.count,u=s.byteStride,f=new Uint8Array(a,c,l);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,f,s.mode,s.filter).then(function(m){return m.buffer}):o.ready.then(function(){let m=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(m),h,u,f,s.mode,s.filter),m})})}else return null}},Hd=class{constructor(e){this.name=Ut.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==Zi.TRIANGLES&&l.mode!==Zi.TRIANGLE_STRIP&&l.mode!==Zi.TRIANGLE_FAN&&l.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],c={};for(let l in o)a.push(this.parser.getDependency("accessor",o[l]).then(h=>(c[l]=h,c[l])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(l=>{let h=l.pop(),u=h.isGroup?h.children:[h],f=l[0].count,m=[];for(let g of u){let x=new st,d=new X,p=new Xi,_=new X(1,1,1),y=new Ss(g.geometry,g.material,f);for(let v=0;v<f;v++)c.TRANSLATION&&d.fromBufferAttribute(c.TRANSLATION,v),c.ROTATION&&p.fromBufferAttribute(c.ROTATION,v),c.SCALE&&_.fromBufferAttribute(c.SCALE,v),y.setMatrixAt(v,x.compose(d,p,_));for(let v in c)if(v==="_COLOR_0"){let S=c[v];y.instanceColor=new Ms(S.array,S.itemSize,S.normalized)}else v!=="TRANSLATION"&&v!=="ROTATION"&&v!=="SCALE"&&g.geometry.setAttribute(v,c[v]);sn.prototype.copy.call(y,g),this.parser.assignFinalMaterial(y),m.push(y)}return h.isGroup?(h.clear(),h.add(...m),h):m[0]}))}},dg="glTF",Uc=12,lg={JSON:1313821514,BIN:5130562},Wd=class{constructor(e){this.name=Ut.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Uc),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==dg)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Uc,r=new DataView(e,Uc),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let c=r.getUint32(o,!0);if(o+=4,c===lg.JSON){let l=new Uint8Array(e,Uc+o,a);this.content=n.decode(l)}else if(c===lg.BIN){let l=Uc+o;this.body=e.slice(l,l+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Xd=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Ut.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},c={},l={};for(let h in o){let u=Kd[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=Kd[h]||h.toLowerCase();if(o[h]!==void 0){let f=n.accessors[e.attributes[h]],m=sa[f.componentType];l[u]=m.name,c[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){s.decodeDracoFile(h,function(m){for(let g in m.attributes){let x=m.attributes[g],d=c[g];d!==void 0&&(x.normalized=d)}u(m)},a,l,On,f)})})}},qd=class{constructor(){this.name=Ut.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},Yd=class{constructor(){this.name=Ut.KHR_MESH_QUANTIZATION}},hu=class extends Js{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=a*2,l=a*3,h=s-t,u=(n-t)/h,f=u*u,m=f*u,g=e*l,x=g-l,d=-2*m+3*f,p=m-f,_=1-d,y=p-f+u;for(let v=0;v!==a;v++){let S=o[x+v+a],M=o[x+v+c]*h,R=o[g+v+a],C=o[g+v]*h;r[v]=_*S+y*M+d*R+p*C}return r}},Sb=new Xi,Zd=class extends hu{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return Sb.fromArray(r).normalize().toArray(r),r}},Zi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},sa={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},hg={9728:yn,9729:xn,9984:Mh,9985:Yo,9986:Zr,9987:Yi},ug={33071:Gi,33648:Io,10497:pi},Sd={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Kd={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Mr={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},wb={CUBICSPLINE:void 0,LINEAR:Ur,STEP:Nr},wd={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Tb(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Sn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:as})),i.DefaultMaterial}function eo(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function sr(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Ab(i,e,t){let n=!1,s=!1,r=!1;for(let l=0,h=e.length;l<h;l++){let u=e[l];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],c=[];for(let l=0,h=e.length;l<h;l++){let u=e[l];if(n){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;o.push(f)}if(s){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;a.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;c.push(f)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c)]).then(function(l){let h=l[0],u=l[1],f=l[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=f),i.morphTargetsRelative=!0,i})}function Eb(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Rb(i){let e,t=i.extensions&&i.extensions[Ut.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Td(t.attributes):e=i.indices+":"+Td(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+Td(i.targets[n]);return e}function Td(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function jd(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Cb(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Ib=new st,$d=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Mb,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let c=a.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?this.textureLoader=new hs(this.options.manager):this.textureLoader=new yc(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Hr(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return eo(r,a,s),sr(a,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(a)})).then(function(){for(let c of a.scenes)c.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,c=o.length;a<c;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let c=this.associations.get(o);c!=null&&this.associations.set(a,c);for(let[l,h]of o.children.entries())r(h,a.children[l])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Ut.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(nr.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=Sd[s.type],a=sa[s.componentType],c=s.normalized===!0,l=new a(s.count*o);return Promise.resolve(new At(l,o,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],c=Sd[s.type],l=sa[s.componentType],h=l.BYTES_PER_ELEMENT,u=h*c,f=s.byteOffset||0,m=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0,x,d;if(m&&m!==u){let p=Math.floor(f/m),_="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count,y=t.cache.get(_);y||(x=new l(a,p*m,s.count*m/h),y=new Uo(x,m/h),t.cache.add(_,y)),d=new Fo(y,c,f%m/h,g)}else a===null?x=new l(s.count*c):x=new l(a,f,s.count*c),d=new At(x,c,g);if(s.sparse!==void 0){let p=Sd.SCALAR,_=sa[s.sparse.indices.componentType],y=s.sparse.indices.byteOffset||0,v=s.sparse.values.byteOffset||0,S=new _(o[1],y,s.sparse.count*p),M=new l(o[2],v,s.sparse.count*c);a!==null&&(d=new At(d.array.slice(),d.itemSize,d.normalized)),d.normalized=!1;for(let R=0,C=S.length;R<C;R++){let w=S[R];if(d.setX(w,M[R*c]),c>=2&&d.setY(w,M[R*c+1]),c>=3&&d.setZ(w,M[R*c+2]),c>=4&&d.setW(w,M[R*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}d.normalized=g}return d})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let c=n.manager.getHandler(o.uri);c!==null&&(a=c)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],c=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let f=(r.samplers||{})[o.sampler]||{};return h.magFilter=hg[f.magFilter]||xn,h.minFilter=hg[f.minFilter]||Yi,h.wrapS=ug[f.wrapS]||pi,h.wrapT=ug[f.wrapT]||pi,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==yn&&h.minFilter!==xn,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let o=s.images[e],a=self.URL||self.webkitURL,c=o.uri||"",l=!1;if(o.bufferView!==void 0)c=n.getDependency("bufferView",o.bufferView).then(function(u){l=!0;let f=new Blob([u],{type:o.mimeType});return c=a.createObjectURL(f),c});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(c).then(function(u){return new Promise(function(f,m){let g=f;t.isImageBitmapLoader===!0&&(g=function(x){let d=new kn(x);d.needsUpdate=!0,f(d)}),t.load(nr.resolveURL(u,r.path),g,void 0,m)})}).then(function(u){return l===!0&&a.revokeObjectURL(c),sr(u,o),u.userData.mimeType=o.mimeType||Cb(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[Ut.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[Ut.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let c=r.associations.get(o);o=r.extensions[Ut.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,c)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new zo,ri.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(a,c)),n=c}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new ko,ri.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(a,c)),n=c}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let c=this.cache.get(a);c||(c=n.clone(),r&&(c.vertexColors=!0),o&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(a,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Sn}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},c=r.extensions||{},l=[];if(c[Ut.KHR_MATERIALS_UNLIT]){let u=s[Ut.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),l.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new je(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;a.color.setRGB(f[0],f[1],f[2],On),a.opacity=f[3]}u.baseColorTexture!==void 0&&l.push(t.assignTexture(a,"map",u.baseColorTexture,cn)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),l.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=En);let h=r.alphaMode||wd.OPAQUE;if(h===wd.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===wd.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Yn&&(l.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Xe(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==Yn&&(l.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Yn){let u=r.emissiveFactor;a.emissive=new je().setRGB(u[0],u[1],u[2],On)}return r.emissiveTexture!==void 0&&o!==Yn&&l.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,cn)),Promise.all(l).then(function(){let u=new o(a);return r.name&&(u.name=r.name),sr(u,r),t.associations.set(u,{materials:e}),r.extensions&&eo(s,u,r),u})}createUniqueName(e){let t=un.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[Ut.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(c){return fg(c,a,t)})}let o=[];for(let a=0,c=e.length;a<c;a++){let l=e[a],h=Rb(l),u=s[h];if(u)o.push(u.promise);else{let f;l.extensions&&l.extensions[Ut.KHR_DRACO_MESH_COMPRESSION]?f=r(l):f=fg(new kt,l,t),s[h]={primitive:l,promise:f},o.push(f)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let c=0,l=o.length;c<l;c++){let h=o[c].material===void 0?Tb(this.cache):this.getDependency("material",o[c].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],u=[];for(let m=0,g=h.length;m<g;m++){let x=h[m],d=o[m],p,_=l[m];if(d.mode===Zi.TRIANGLES||d.mode===Zi.TRIANGLE_STRIP||d.mode===Zi.TRIANGLE_FAN||d.mode===void 0)p=r.isSkinnedMesh===!0?new Za(x,_):new Jt(x,_),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),d.mode===Zi.TRIANGLE_STRIP?p.geometry=Md(p.geometry,Cc):d.mode===Zi.TRIANGLE_FAN&&(p.geometry=Md(p.geometry,$o));else if(d.mode===Zi.LINES)p=new ja(x,_);else if(d.mode===Zi.LINE_STRIP)p=new kr(x,_);else if(d.mode===Zi.LINE_LOOP)p=new $a(x,_);else if(d.mode===Zi.POINTS)p=new Ja(x,_);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+d.mode);Object.keys(p.geometry.morphAttributes).length>0&&Eb(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),sr(p,r),d.extensions&&eo(s,p,d),t.assignFinalMaterial(p),u.push(p)}for(let m=0,g=u.length;m<g;m++)t.associations.set(u[m],{meshes:e,primitives:m});if(u.length===1)return r.extensions&&eo(s,u[0],r),u[0];let f=new Bn;r.extensions&&eo(s,f,r),t.associations.set(f,{meshes:e});for(let m=0,g=u.length;m<g;m++)f.add(u[m]);return f})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new In(Pc.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new tr(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),sr(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],c=[];for(let l=0,h=o.length;l<h;l++){let u=o[l];if(u){a.push(u);let f=new st;r!==null&&f.fromArray(r.array,l*16),c.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Ka(a,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],c=[],l=[],h=[];for(let u=0,f=s.channels.length;u<f;u++){let m=s.channels[u],g=s.samplers[m.sampler],x=m.target,d=x.node,p=s.parameters!==void 0?s.parameters[g.input]:g.input,_=s.parameters!==void 0?s.parameters[g.output]:g.output;x.node!==void 0&&(o.push(this.getDependency("node",d)),a.push(this.getDependency("accessor",p)),c.push(this.getDependency("accessor",_)),l.push(g),h.push(x))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(u){let f=u[0],m=u[1],g=u[2],x=u[3],d=u[4],p=[];for(let _=0,y=f.length;_<y;_++){let v=f[_],S=m[_],M=g[_],R=x[_],C=d[_];if(v===void 0)continue;v.updateMatrix&&v.updateMatrix();let w=n._createAnimationTracks(v,S,M,R,C);if(w)for(let b=0;b<w.length;b++)p.push(w[b])}return new pc(r,void 0,p)})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let c=0,l=s.weights.length;c<l;c++)a.morphTargetInfluences[c]=s.weights[c]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let l=0,h=a.length;l<h;l++)o.push(n.getDependency("node",a[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),c]).then(function(l){let h=l[0],u=l[1],f=l[2];f!==null&&h.traverse(function(m){m.isSkinnedMesh&&m.bind(f,Ib)});for(let m=0,g=u.length;m<g;m++)h.add(u[m]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&a.push(c),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){a.push(l)}),this.nodeCache[e]=Promise.all(a).then(function(l){let h;if(r.isBone===!0?h=new Bo:l.length>1?h=new Bn:l.length===1?h=l[0]:h=new sn,h!==l[0])for(let u=0,f=l.length;u<f;u++)h.add(l[u]);if(r.name&&(h.userData.name=r.name,h.name=o),sr(h,r),r.extensions&&eo(n,h,r),r.matrix!==void 0){let u=new st;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);return s.associations.has(h)||s.associations.set(h,{}),s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new Bn;n.name&&(r.name=s.createUniqueName(n.name)),sr(r,n),n.extensions&&eo(t,r,n);let o=n.nodes||[],a=[];for(let c=0,l=o.length;c<l;c++)a.push(s.getDependency("node",o[c]));return Promise.all(a).then(function(c){for(let h=0,u=c.length;h<u;h++)r.add(c[h]);let l=h=>{let u=new Map;for(let[f,m]of s.associations)(f instanceof ri||f instanceof kn)&&u.set(f,m);return h.traverse(f=>{let m=s.associations.get(f);m!=null&&u.set(f,m)}),u};return s.associations=l(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,c=[];Mr[r.path]===Mr.weights?e.traverse(function(f){f.morphTargetInfluences&&c.push(f.name?f.name:f.uuid)}):c.push(a);let l;switch(Mr[r.path]){case Mr.weights:l=Ts;break;case Mr.rotation:l=As;break;case Mr.translation:case Mr.scale:l=Es;break;default:n.itemSize===1?l=Ts:l=Es;break}let h=s.interpolation!==void 0?wb[s.interpolation]:Ur,u=this._getArrayFromAccessor(n);for(let f=0,m=c.length;f<m;f++){let g=new l(c[f]+"."+Mr[r.path],t.array,u,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),o.push(g)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=jd(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof As?Zd:hu;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Pb(i,e,t){let n=e.attributes,s=new An;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],c=a.min,l=a.max;if(c!==void 0&&l!==void 0){if(s.set(new X(c[0],c[1],c[2]),new X(l[0],l[1],l[2])),a.normalized){let h=jd(sa[a.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new X,c=new X;for(let l=0,h=r.length;l<h;l++){let u=r[l];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],m=f.min,g=f.max;if(m!==void 0&&g!==void 0){if(c.setX(Math.max(Math.abs(m[0]),Math.abs(g[0]))),c.setY(Math.max(Math.abs(m[1]),Math.abs(g[1]))),c.setZ(Math.max(Math.abs(m[2]),Math.abs(g[2]))),f.normalized){let x=jd(sa[f.componentType]);c.multiplyScalar(x)}a.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new Pn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function fg(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(c){i.setAttribute(a,c)})}for(let o in n){let a=Kd[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return Ot.workingColorSpace!==On&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ot.workingColorSpace}" not supported.`),sr(i,e),Pb(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?Ab(i,e.targets,t):i})}var{PI:mn,abs:Jd,cos:ra,hypot:Di,max:vi,min:rr,sin:Fc,sqrt:uu}=Math,Ln=(i,e,t)=>vi(e,rr(t,i)),ft=(i,e,t)=>i+(e-i)*t,ca=(i,e,t)=>{let n=Ln((t-i)/(e-i),0,1);return n*n*(3-2*n)};function Ls(i){let e=[...i].sort((r,o)=>r[0]-o[0]),t=e.length;if(t===1)return()=>e[0][1];let n=[],s=new Array(t);for(let r=0;r<t-1;r++)n.push((e[r+1][1]-e[r][1])/(e[r+1][0]-e[r][0]));s[0]=n[0],s[t-1]=n[t-2];for(let r=1;r<t-1;r++)s[r]=n[r-1]*n[r]<=0?0:2*n[r-1]*n[r]/(n[r-1]+n[r]);return r=>{if(r<=e[0][0])return e[0][1];if(r>=e[t-1][0])return e[t-1][1];let o=0;for(;e[o+1][0]<r;)o++;let a=e[o+1][0]-e[o][0],c=(r-e[o][0])/a,l=c*c,h=l*c;return e[o][1]*(2*h-3*l+1)+s[o]*a*(h-2*l+c)+e[o+1][1]*(3*l-2*h)+s[o+1]*a*(h-l)}}function wn(i,e,t){if(i<=-t||e<=-t)return vi(i,e);let n=(i+t)/t,s=(e+t)/t;return t*((n*n*uu(vi(n,0))+s*s*uu(vi(s,0)))**.4-1)}function Qd(i,e=0){let t=[],n=i.length;for(let s=0;s<n;s++){let[r,o]=i[(s+n-1)%n],[a,c,l]=i[s],[h,u]=i[(s+1)%n],f=r-a,m=o-c,g=h-a,x=u-c,d=Di(f,m),p=Di(g,x);f/=d,m/=d,g/=p,x/=p;let _=Math.acos(Ln(f*g+m*x,-1,1))/2,y=rr((l??e)/Math.tan(_),d*.49,p*.49);if(!(y>1e-4)){t.push([a,c]);continue}let v=vi(2,Math.ceil((mn-2*_)/.35));for(let S=0;S<=v;S++){let M=S/v,R=1-M;t.push([a+f*y*R*R+g*y*M*M,c+m*y*R*R+x*y*M*M])}}return t}function ep(i){let e=1/0,t=-1/0,n=1/0,s=-1/0;for(let[a,c]of i)e=rr(e,a),t=vi(t,a),n=rr(n,c),s=vi(s,c);let r=new Float64Array(i.flatMap(([a,c])=>[a,c])),o=r.length;return(a,c)=>{let l=vi(e-a,a-t,n-c,c-s);if(l>.12)return l;let h=1/0,u=!1;for(let f=0,m=o-2;f<o;m=f,f+=2){let g=r[m],x=r[m+1],d=r[f],p=r[f+1],_=d-g,y=p-x,v=a-g,S=c-x,M=Ln((v*_+S*y)/(_*_+y*y||1),0,1);h=rr(h,(v-_*M)**2+(S-y*M)**2),x>c!=p>c&&a<_*(c-x)/y+g&&(u=!u)}return u?-uu(h):uu(h)}}var Ki=(i,e)=>ep(Qd(i,e));function oa(i,e,t,n,s=[0,0,0]){let o=i(e+.001,t+.001,n+.001),a=i(e-.001,t-.001,n+.001),c=i(e+.001,t-.001,n-.001),l=i(e-.001,t+.001,n-.001),h=o-a+c-l,u=o-a-c+l,f=o+a-c-l,m=Di(h,u,f)||1;return s[0]=h/m,s[1]=u/m,s[2]=f/m,s}var aa=class i{constructor(e){this.f=e,this.P=[],this.T=[],this.R=[],this.N=[]}normal(e){return this.N[e]??=oa(this.f,this.P[e*3],this.P[e*3+1],this.P[e*3+2])}copy(){let e=new i(this.f);return e.P=this.P.slice(),e.T=this.T.slice(),e.R=this.R.slice(),e.N=this.N.slice(),e}hit(e,t,n,s,r,o){let{f:a}=this,c=0,l=4,h=a(e,t,n),u=a(e+s*l,t+r*l,n+o*l);for(let f=0;f<40&&l-c>1e-5;f++){let m=f%3===2?(c+l)/2:c+(l-c)*-h/(u-h);m>c&&m<l||(m=(c+l)/2);let g=a(e+s*m,t+r*m,n+o*m);g<0?(c=m,h=g):(l=m,u=g),Jd(g)<1e-6&&(c=l=m)}return[e+s*l,t+r*l,n+o*l]}sheet(e,t,n){let{P:s,T:r,R:o}=this,a=s.length/3;for(let c=0;c<=t;c++)for(let l=0;l<=e;l++){let[h,u,f,m,g,x]=n(l/e,c/t);s.push(...this.hit(h,u,f,m,g,x))}for(let c=0;c<t;c++)for(let l=0;l<e;l++){let h=a+c*(e+1)+l,u=h+1,f=h+e+1,m=f+1,g=(d,p)=>Di(s[d*3]-s[p*3],s[d*3+1]-s[p*3+1],s[d*3+2]-s[p*3+2]),x=g(h,m)<g(u,f)?[h,u,m,h,m,f]:[h,u,f,u,m,f];for(let d=0;d<6;d+=3)g(x[d],x[d+1])<1e-5||g(x[d+1],x[d+2])<1e-5||g(x[d],x[d+2])<1e-5||(r.push(x[d],x[d+1],x[d+2]),o.push(0))}return this}weld(){let e=new Map,t=[],n=[];for(let a=0;a<this.P.length;a+=3){let c=`${Math.round(this.P[a]*5e3)},${Math.round(this.P[a+1]*5e3)},${Math.round(this.P[a+2]*5e3)}`,l=e.get(c);l===void 0&&(e.set(c,l=n.length/3),n.push(this.P[a],this.P[a+1],this.P[a+2])),t.push(l)}let s=[],r=[],o=[0,0,0];for(let a=0;a<this.T.length;a+=3){let c=t[this.T[a]],l=t[this.T[a+1]],h=t[this.T[a+2]];if(c===l||l===h||c===h)continue;let[u,f,m,g,x,d,p,_,y]=[c,l,h].flatMap(R=>[n[R*3],n[R*3+1],n[R*3+2]]),v=(x-f)*(y-m)-(d-m)*(_-f),S=(d-m)*(p-u)-(g-u)*(y-m),M=(g-u)*(_-f)-(x-f)*(p-u);oa(this.f,(u+g+p)/3,(f+x+_)/3,(m+d+y)/3,o),v*o[0]+S*o[1]+M*o[2]>=0?s.push(c,l,h):s.push(c,h,l),r.push(this.R[a/3])}return this.P=n,this.T=s,this.R=r,this.N=[],this}split(e,t,n,s=.5){let r=t<n?t*1e6+n:n*1e6+t,o=e.get(r);if(o===void 0){let{P:a,f:c}=this;t>n&&([t,n]=[n,t],s=1-s);let l=ft(a[t*3],a[n*3],s),h=ft(a[t*3+1],a[n*3+1],s),u=ft(a[t*3+2],a[n*3+2],s);for(let f=0;f<4;f++){let m=Ln(c(l,h,u),-.08,.08);if(Jd(m)<2e-4)break;let g=oa(c,l,h,u,Lb);l>1e-6&&(l-=g[0]*m),h-=g[1]*m,u-=g[2]*m}o=a.length/3,a.push(l,h,u),e.set(r,o)}return o}refine(e,t=4,{bend:n=0,least:s=.01}={}){let r=ra(n),o=new Map;for(let a=0;a<t;a++){let{P:c,T:l,R:h}=this,u=new Map,f=(p,_)=>{let y=p<_?p*1e6+_:_*1e6+p,v=o.get(y);if(v===void 0){let S=Di(c[p*3]-c[_*3],c[p*3+1]-c[_*3+1],c[p*3+2]-c[_*3+2]);if(v=S>e((c[p*3]+c[_*3])/2,(c[p*3+1]+c[_*3+1])/2,(c[p*3+2]+c[_*3+2])/2,S),!v&&n&&S>s){let M=this.normal(p),R=this.normal(_);v=M[0]*R[0]+M[1]*R[1]+M[2]*R[2]<r}o.set(y,v)}return v},m=[],g=[],x=(p,_,y,v)=>{m.push(p,_,y),g.push(v)},d=!1;for(let p=0;p<l.length;p+=3){let _=l[p],y=l[p+1],v=l[p+2],S=h[p/3],M=f(_,y),R=f(y,v),C=f(v,_),w=M+R+C;if(!w){x(_,y,v,S);continue}for(d=!0;!(w===3||w===1&&M||w===2&&!C);)[_,y,v]=[y,v,_],[M,R,C]=[R,C,M];let b=this.split(u,_,y);if(w===1){x(_,b,v,S),x(b,y,v,S);continue}let P=this.split(u,y,v);if(w===2){x(b,y,P,S),x(_,b,P,S),x(_,P,v,S);continue}let F=this.split(u,v,_);x(_,b,F,S),x(b,y,P,S),x(F,P,v,S),x(b,P,F,S)}if(this.T=m,this.R=g,!d)break}return this}cut(e,t,n=null){let{P:s,T:r,R:o}=this,a=new Map,c=[],l=f=>{let m=c[f];return m===void 0&&(m=e(s[f*3],s[f*3+1],s[f*3+2]),c[f]=m=Jd(m)<2e-4?0:m),m},h=(f,m)=>this.split(a,f,m,l(f)/(l(f)-l(m))),u=r.length;for(let f=0;f<u;f+=3){let m=o[f/3];if(m===null||n&&!n.includes(m))continue;let g=r[f],x=r[f+1],d=r[f+2],p=!0,_=l(g),y=l(x),v=l(d);if(_>=0&&y>=0&&v>=0)continue;if(_<=0&&y<=0&&v<=0){o[f/3]=t??m;continue}let S=(R,C,w,b)=>{p?(r[f]=R,r[f+1]=C,r[f+2]=w,o[f/3]=b?t??m:m,p=!1):(r.push(R,C,w),o.push(b?t??m:m))},M=R=>Math.sign(l(R));for(;!(M(g)===0&&M(x)*M(d)<0||M(g)!==0&&M(x)!==M(g)&&M(d)!==M(g));)[g,x,d]=[x,d,g];if(M(g)===0){let R=h(x,d);S(g,x,R,M(x)<0),S(g,R,d,M(d)<0)}else{let R=M(x)===0?x:h(g,x),C=M(d)===0?d:h(g,d);S(g,R,C,M(g)<0),R!==x&&S(R,x,C,M(g)>0),C!==d&&S(x,d,C,M(g)>0)}}return this}},Lb=[0,0,0],Db=i=>i<=.04045?i/12.92:((i+.055)/1.055)**2.4;function nt(i,e,{metal:t=0,paint:n=0,glow:s=0,power:r=1}={}){return{tint:[...[i>>16&255,i>>8&255,i&255].map(a=>Db(a/255)),n],finish:[e,t,s/15,r]}}var rn={HEAD:1,RUN:2,TURN:3,TAIL:4,BRAKE:5,REVERSE:6,SIGN:7,RED:8,BLUE:9,DASH:10,WHITE:11,LIT:12,SEAM:13},yi=class{constructor(){this.position=[],this.normal=[],this.tint=[],this.finish=[],this.uv=[],this.index=[]}get triangles(){return this.index.length/3}vertex(e,t,n,s,r,o,a,c=0,l=0){this.position.push(e,t,n),this.normal.push(s,r,o);let{tint:h,finish:u}=a;return this.tint.push(h[0],h[1],h[2],h[3]),this.finish.push(u[0],u[1],u[2],u[3]),this.uv.push(c,l),this.position.length/3-1}mirror([e,t]){let n=this.position.length/3,s=this.index.length;for(let r=e;r<n;r++){this.position.push(-this.position[r*3],this.position[r*3+1],this.position[r*3+2]),this.normal.push(-this.normal[r*3],this.normal[r*3+1],this.normal[r*3+2]);for(let o=0;o<4;o++)this.tint.push(this.tint[r*4+o]),this.finish.push(this.finish[r*4+o]);this.uv.push(this.uv[r*2],this.uv[r*2+1])}for(let r=t;r<s;r+=3){let[o,a,c]=[this.index[r],this.index[r+1],this.index[r+2]].map(l=>l>=e?l-e+n:l);this.index.push(o,c,a)}}turnOver([e,t]){for(let n=e;n<this.position.length/3;n++)this.position[n*3]*=-1,this.normal[n*3]*=-1;for(let n=t;n<this.index.length;n+=3)[this.index[n],this.index[n+1]]=[this.index[n+1],this.index[n]]}mark(){return[this.position.length/3,this.index.length]}move([e],t){let n=[0,0,0],s=[0,0,0];for(let r=e;r<this.position.length/3;r++){for(let l=0;l<3;l++)n[l]=this.position[r*3+l],s[l]=this.normal[r*3+l];let[o,a]=t(n,s),c=Di(...a)||1;for(let l=0;l<3;l++)this.position[r*3+l]=o[l],this.normal[r*3+l]=a[l]/c}}surface(e,t,{inside:n=!1}={}){let{P:s,T:r,R:o}=e,a=this.mark(),c=n?-1:1,l=d=>e.normal(d),h=new Map,u=(d,p,_)=>{let y=h.get(p);y||h.set(p,y=new Map);let v=y.get(d);if(v===void 0){let S=l(d),M=_.sink?typeof _.sink=="function"?_.sink(s[d*3],s[d*3+1],s[d*3+2]):_.sink:0,R=s[d*3],C=s[d*3+1],w=s[d*3+2],b=typeof _.m=="function"?_.m(R,C,w,S):_.m;y.set(d,v=this.vertex(R-S[0]*M,C-S[1]*M,w-S[2]*M,S[0]*c,S[1]*c,S[2]*c,b))}return v},f=(d,p)=>{let _=t[d];return _?_.open||!_.sink?_.open||0:typeof _.sink=="function"?_.sink(s[p*3],s[p*3+1],s[p*3+2]):_.sink:0},m=[],g=[];for(let d=0;d<r.length;d++){let p=r[d],_=o[d/3|0];m[p]===void 0?m[p]=_:m[p]!==_&&(g[p]=!0)}let x=new Map;for(let d=0;d<r.length;d+=3){let p=o[d/3],_=t[p];_&&!_.open&&this.index.push(u(r[d],p,_),u(r[d+1],p,_),u(r[d+2],p,_));for(let y=0;y<3;y++){let v=r[d+y],S=r[d+(y+1)%3];if(!g[v]||!g[S])continue;let M=v<S?v*1e6+S:S*1e6+v,R=x.get(M);R===void 0?x.set(M,[p,v,S]):R[0]!==p&&this.wall(e,t,R,[p,v,S],l,f)}}if(n)for(let d=a[1];d<this.index.length;d+=3)[this.index[d],this.index[d+1]]=[this.index[d+1],this.index[d]]}wall({P:e},t,n,s,r,o){let a=o(n[0],n[1])<=o(s[0],n[1])?n:s,c=a===n?s:n,[l,h,u]=a,f=t[c[0]];if(!f||!f.sink&&!f.open||f.noWall)return;let m=f.wall??f.m,g=P=>[e[P*3],e[P*3+1],e[P*3+2]],x=g(h),d=g(u),p=r(h),_=r(u),y=[d[0]-x[0],d[1]-x[1],d[2]-x[2]],v=[y[1]*p[2]-y[2]*p[1],y[2]*p[0]-y[0]*p[2],y[0]*p[1]-y[1]*p[0]],S=Di(...v)||1;for(let P=0;P<3;P++)v[P]/=S;let M=(P,F,L)=>this.vertex(P[0]-F[0]*L,P[1]-F[1]*L,P[2]-F[2]*L,...v,typeof m=="function"?m(P[0],P[1],P[2],F):m),R=M(x,p,o(l,h)),C=M(d,_,o(l,u)),w=M(d,_,o(c[0],u)),b=M(x,p,o(c[0],h));this.index.push(C,R,b,C,b,w)}grid(e,t,{closeU:n=!1,closeV:s=!1,flip:r=!1,flat:o=!1,uv:a=null}={}){let c=e.length,l=e[0].length;if(o){for(let u=0;u<c-(s?0:1);u++)for(let f=0;f<l-(n?0:1);f++){let m=e[u][f],g=e[u][(f+1)%l],x=e[(u+1)%c][(f+1)%l],d=e[(u+1)%c][f];this.quad(r?[d,x,g,m]:[m,g,x,d],t)}return this}let h=[];for(let u=0;u<c;u++){let f=[];for(let m=0;m<l;m++){let[g,x]=n?[e[u][(m+l-1)%l],e[u][(m+1)%l]]:[e[u][vi(m-1,0)],e[u][rr(m+1,l-1)]],[d,p]=s?[e[(u+c-1)%c][m],e[(u+1)%c][m]]:[e[vi(u-1,0)][m],e[rr(u+1,c-1)][m]],_=x[0]-g[0],y=x[1]-g[1],v=x[2]-g[2],S=p[0]-d[0],M=p[1]-d[1],R=p[2]-d[2];if(Di(_,y,v)<1e-7){let B=e[u===0?1:c-2],Y=l>>1,k=B[(m+(l>>2))%l],ne=B[(m+Y+(l>>2))%l];_=k[0]-ne[0],y=k[1]-ne[1],v=k[2]-ne[2]}let C=y*R-v*M,w=v*S-_*R,b=_*M-y*S,P=(Di(C,w,b)||1)*(r?-1:1);C/=P,w/=P,b/=P;let F=e[u][m],L=a?a(m/(l-1),u/(c-1)):[0,0];f.push(this.vertex(F[0],F[1],F[2],C,w,b,typeof t=="function"?t(F,u,m):t,L[0],L[1]))}h.push(f)}for(let u=0;u<c-(s?0:1);u++)for(let f=0;f<l-(n?0:1);f++){let m=h[u][f],g=h[u][(f+1)%l],x=h[(u+1)%c][(f+1)%l],d=h[(u+1)%c][f];r?this.index.push(m,x,g,m,d,x):this.index.push(m,g,x,m,x,d)}return this}quad([e,t,n,s],r,o=null){let a=(t[1]-e[1])*(s[2]-e[2])-(t[2]-e[2])*(s[1]-e[1]),c=(t[2]-e[2])*(s[0]-e[0])-(t[0]-e[0])*(s[2]-e[2]),l=(t[0]-e[0])*(s[1]-e[1])-(t[1]-e[1])*(s[0]-e[0]),h=Di(a,c,l);if(h<1e-12)return this;a/=h,c/=h,l/=h;let[u,f,m,g]=[e,t,n,s].map((x,d)=>this.vertex(x[0],x[1],x[2],a,c,l,r,o?o[d][0]:0,o?o[d][1]:0));return this.index.push(u,f,m,u,m,g),this}box([e,t,n],[s,r,o],a,c=0,l=1){if(c<=0){let g=(x,d,p)=>[e+x*s,t+d*r,n+p*o];return this.quad([g(-1,-1,1),g(1,-1,1),g(1,1,1),g(-1,1,1)],a),this.quad([g(1,-1,-1),g(-1,-1,-1),g(-1,1,-1),g(1,1,-1)],a),this.quad([g(1,-1,1),g(1,-1,-1),g(1,1,-1),g(1,1,1)],a),this.quad([g(-1,-1,-1),g(-1,-1,1),g(-1,1,1),g(-1,1,-1)],a),this.quad([g(-1,1,1),g(1,1,1),g(1,1,-1),g(-1,1,-1)],a),this.quad([g(-1,-1,-1),g(1,-1,-1),g(1,-1,1),g(-1,-1,1)],a),this}c=rr(c,s,r,o);let h=l+1,u=[],f=(g,x)=>{let d=[],p=vi(c-g,1e-5);for(let[_,y,v]of[[1,1,0],[-1,1,mn/2],[-1,-1,mn],[1,-1,mn*1.5]])for(let S=0;S<=h;S++){let M=v+S/h*(mn/2);d.push([e+_*(s-c)+ra(M)*p,t+y*(r-c)+Fc(M)*p,n+x])}return d};u.push(f(c,-o));for(let g=0;g<=l;g++){let x=g/vi(l,1)*(mn/2);u.push(f(c*(1-Fc(x)),-o+c*(1-ra(x))))}for(let g=l;g>=0;g--){let x=g/vi(l,1)*(mn/2);u.push(f(c*(1-Fc(x)),o-c*(1-ra(x))))}u.push(f(c,o));let m=this.mark();this.grid(u.slice(1,-1),a,{closeU:!0});for(let[g,x]of[[u[1],-1],[u[u.length-2],1]]){let d=this.vertex(e,t,n+x*o,0,0,x,a),p=g.map(_=>this.vertex(_[0],_[1],_[2],0,0,x,a));for(let _=0;_<p.length;_++){let y=p[_],v=p[(_+1)%p.length];this.index.push(d,...x>0?[y,v]:[v,y])}}return m&&this}lathe(e,t,n,{at:s=[0,0,0],axis:r="x",flip:o=!1,from:a=0,arc:c=mn*2}={}){let l=c>mn*2-1e-6,h=e.map(([u,f])=>Array.from({length:l?t:t+1},(m,g)=>{let x=a+g/t*c,d=ra(x)*u,p=Fc(x)*u,_=r==="x"?[f,p,d]:r==="y"?[d,f,p]:[p,d,f];return[_[0]+s[0],_[1]+s[1],_[2]+s[2]]}));return this.grid(h,n,{closeU:l,flip:o})}tube(e,t,n,s,{up:r=[0,1,0],caps:o=!0,close:a=!1}={}){let c=e.length,l=e.map((h,u)=>{let f=e[a?(u+c-1)%c:vi(u-1,0)],m=e[a?(u+1)%c:rr(u+1,c-1)],g=[m[0]-f[0],m[1]-f[1],m[2]-f[2]],x=Di(...g)||1;g=g.map(M=>M/x);let d=[g[1]*r[2]-g[2]*r[1],g[2]*r[0]-g[0]*r[2],g[0]*r[1]-g[1]*r[0]],p=Di(...d);d=p<1e-5?[1,0,0]:d.map(M=>M/p);let _=[d[1]*g[2]-d[2]*g[1],d[2]*g[0]-d[0]*g[2],d[0]*g[1]-d[1]*g[0]],y=typeof t=="function"?t(u/(c-1)):t,[v,S]=Array.isArray(y)?y:[y,y];return Array.from({length:n},(M,R)=>{let C=R/n*mn*2+(n===4?mn/4:0),w=n===4?Math.SQRT2:1;return[0,1,2].map(b=>h[b]+d[b]*ra(C)*v*w+_[b]*Fc(C)*S*w)})});if(this.grid(l,s,{closeU:!0,closeV:a,flat:n===4,flip:!0}),o&&!a)for(let h of[0,c-1]){let u=e[h],f=e[h?c-2:1],m=[u[0]-f[0],u[1]-f[1],u[2]-f[2]],g=Di(...m)||1,x=m.map(_=>_/g),d=this.vertex(...u,...x,s),p=l[h].map(_=>this.vertex(..._,...x,s));for(let _=0;_<n;_++)this.index.push(d,...h?[p[(_+1)%n],p[_]]:[p[_],p[(_+1)%n]])}return this}};var bi={sedan:{name:"sedan",wheel:{rim:.225,width:.215,spokes:5,twin:!0,wide:.03},zFront:2.36,zRear:-2.46,wheelRadius:.35,wheelZ:1.4,wheelX:.8,archGap:.036,archFlare:.022,tuck:.07,halfWidth:[[2.36,.9],[1.4,.918],[0,.926],[-1.4,.922],[-2.46,.908]],sill:[[2.36,.265],[1.2,.245],[-1.2,.245],[-2.46,.285]],shoulder:[[2.36,.68],[1.81,.76],[1.4,.772],[0,.782],[-1.4,.795],[-2.46,.77]],edge:[[2.2,.81],[1.58,.865],[.82,.948],[.3,.97],[-.4,.985],[-1.2,1],[-1.62,.995],[-1.98,.968],[-2.27,.94]],crown:[[2.22,.04],[.95,.035],[.68,.004],[-1.71,.004],[-2.03,.018],[-2.46,.014]],tumble:[[2.36,.12],[.9,.1],[-1.64,.1],[-2.46,.115]],nose:{halfWidth:[.32,.68,2.8],edge:[.14,.74,2.6],crown:[.14,.012,2],sill:[.16,.31,2],shoulder:[.22,.62,2.6]},tail:{halfWidth:[.3,.72,2.8],edge:[.1,.91,3],crown:[.1,.008,2],sill:[.16,.36,2],shoulder:[.22,.7,2.6]},noseRake:{length:.55,y:[[.25,.045],[.36,0],[.54,0],[.68,.03],[.78,.1],[.86,.14]],plan:.085},tailRake:{length:.42,y:[[.27,.075],[.42,0],[.62,0],[.7,.012],[.9,0],[.95,.012]],plan:.065},cabin:{cowl:.82,roofFront:.04,roofRear:-1.16,deck:-1.96,roofY:[[.04,1.415],[-.55,1.45],[-1.16,1.41]],rail:[.62,.595],inset:.03,bulge:.014,roofEdge:.05,roofCrown:.035,pillars:[-.36],glassEnd:-1.56},doors:[.79,-.36,-.98],handles:[-.2,-.86],front:{lamp:{inner:[.42,.64,.755],outer:[.98,.66,.765],round:.03,drl:"none",projectors:[.28]},hood:.792,grille:{outline:[[0,.6],[.4,.6],[.41,.74],[0,.74]],round:.03,mesh:"bars",frame:.018},intake:{outline:[[0,.36],[.42,.36],[.46,.5],[0,.5]],round:.04},fogs:[.7,.42,.045,.03]},rear:{lamp:{inner:[.44,.8,.9],outer:[1.06,.752,.892],points:[[.44,.808],[.53,.774],[1.06,.752],[1.06,.892],[.44,.902]],round:.018},shelf:[.648,.045],lid:[.62,.676],strip:[.27,.876],emblem:.918,badge:[.5,.735],valance:[[0,.24],[.72,.24],[.62,.45],[0,.45]],crease:.525,reflector:[.76,.5,.055,.011],tips:[.46,.375]},plates:[.46,.775],chrome:!0,cladding:0,sign:!1,rails:!1,rearWiper:!1,interior:{seats:[-.46,-1.1]}},suv:{name:"suv",liftgate:!0,wheel:{rim:.24,width:.235,spokes:5,wide:.062,dish:.035},zFront:2.32,zRear:-2.35,wheelRadius:.38,wheelZ:1.45,wheelX:.845,archGap:.05,archFlare:.032,tuck:.065,halfWidth:[[2.32,.935],[1.45,.964],[0,.97],[-1.45,.966],[-2.35,.945]],sill:[[2.32,.38],[1.2,.335],[-1.2,.335],[-2.35,.415]],shoulder:[[2.32,.81],[1.75,.885],[1.45,.9],[0,.925],[-1.45,.955],[-2.35,.94]],edge:[[2.16,.985],[1.65,1.085],[1.1,1.12],[.82,1.125],[0,1.135],[-.95,1.15],[-1.55,1.185],[-1.9,1.2],[-2.2,1.195],[-2.35,1.17]],crown:[[2.16,.048],[.95,.042],[.68,.004],[-2.35,.004]],tumble:[[2.32,.125],[.9,.105],[-1.6,.11],[-2.35,.125]],nose:{halfWidth:[.34,.72,2.8],edge:[.14,.91,2.6],crown:[.14,.015,2],sill:[.16,.43,2],shoulder:[.22,.7,2.6]},tail:{halfWidth:[.28,.76,2.8],edge:[.06,1.15,3],crown:[.06,.004,2],sill:[.16,.46,2],shoulder:[.2,.86,2.6]},noseRake:{length:.62,y:[[.35,.085],[.5,0],[.76,.012],[.92,.075],[1.04,.145]],plan:.075},tailRake:{length:.42,y:[[.38,.085],[.52,0],[.7,0],[.8,.012],[1.06,0],[1.19,.02]],plan:.045},cabin:{cowl:.98,roofFront:.2,roofRear:-1.85,deck:-2.24,roofY:[[.2,1.73],[-.5,1.765],[-1.8,1.71]],rail:[.7,.67],inset:.035,bulge:.014,roofEdge:.055,roofCrown:.032,pillars:[-.38,-1.2],glassEnd:-1.96},doors:[.86,-.38,-1.04],handles:[-.2,-.92],front:{lamp:{inner:[.44,.83,.925],outer:[1.06,.815,.965],round:.016,drl:"l",projectors:[.36,.56]},hood:.968,grille:{outline:[[0,.625],[.5,.625],[.575,.705],[.41,.905],[0,.905]],round:.03,mesh:"bars",frame:.022},intake:{outline:[[0,.47],[.5,.47],[.53,.585],[0,.585]],round:.025},fogs:[.74,.545,.075,.045],skid:[[0,.37],[.36,.37],[.42,.455],[0,.455]]},rear:{lamp:{inner:[.5,.97,1.07],outer:[1.12,.875,1.092],points:[[.5,1],[.68,.945],[.74,.875],[1.12,.88],[1.12,1.095],[.5,1.07]],round:.016},shelf:[.735,.05],lid:[.6,.77],strip:[.27,.996],emblem:1.055,badge:[.44,.8],valance:[[0,.3],[.9,.3],[.78,.6],[0,.6]],tips:[.55,.5],spoiler:.6,reflector:[.84,.65,.05,.012],skid:[[0,.38],[.36,.38],[.4,.5],[0,.5]]},plates:[.528,.892],chrome:!1,cladding:.5,sign:!1,rails:!0,rearWiper:!0,interior:{seats:[-.42,-1.3]},privacyGlass:!0}};bi.taxi=Object.assign({},bi.sedan,{name:"taxi",moulding:.56,wheel:{rim:.212,width:.225,cap:!0},zFront:2.65,zRear:-2.91,wheelZ:1.533,wheelX:.86,halfWidth:[[2.65,.973],[1.533,.989],[0,.995],[-1.533,.993],[-2.91,.987]],sill:[[2.65,.275],[1.31,.25],[-1.31,.25],[-2.91,.3]],shoulder:[[2.65,.66],[2.01,.74],[1.533,.755],[0,.77],[-1.533,.78],[-2.91,.74]],edge:[[2.46,.835],[1.74,.885],[.9,.945],[.33,.968],[-.44,.982],[-1.31,.998],[-1.85,1],[-2.28,.99],[-2.66,.975]],crown:[[2.49,.03],[1.04,.028],[.79,.004],[-1.63,.004],[-1.85,.012],[-2.91,.01]],tumble:[[2.65,.12],[.99,.1],[-1.85,.1],[-2.91,.115]],nose:{halfWidth:[.32,.74,2.8],edge:[.13,.79,2.6],crown:[.13,.012,2],sill:[.16,.32,2],shoulder:[.22,.6,2.6]},tail:{halfWidth:[.3,.775,2.8],edge:[.1,.93,3],crown:[.1,.008,2],sill:[.16,.36,2],shoulder:[.22,.64,2.6]},noseRake:{length:.55,y:[[.25,.05],[.36,0],[.55,0],[.65,.018],[.75,.05],[.83,.1]],plan:.085},tailRake:{length:.42,y:[[.3,.075],[.44,0],[.58,0],[.66,.02],[.74,.032],[.9,.045],[.96,.075]],plan:.065},cabin:{cowl:.92,roofFront:.12,roofRear:-1.28,deck:-1.98,roofY:[[.12,1.44],[-.6,1.475],[-1.28,1.435]],rail:[.69,.665],inset:.03,bulge:.014,roofEdge:.05,roofCrown:.035,pillars:[-.38],glassEnd:-1.46},doors:[.88,-.38,-1.13],handles:[-.22,-.98],front:{lamp:{inner:[.473,.668,.772],outer:[1.064,.668,.772],round:.016,drl:"none",projectors:[.4,.7],bowls:!0,turn:"inner"},hood:.786,grille:{outline:[[0,.6],[.398,.6],[.435,.635],[.435,.758],[.398,.782],[0,.782]],round:.03,frame:.016,blackFrame:!0},intake:{outline:[[0,.35],[.645,.35],[.677,.42],[0,.42]],round:.025},crease:.57},rear:{lamp:{inner:[.602,.694,.905],outer:[1.075,.694,.915],slant:.17,round:.012,turn:"amber"},lid:[.785,.694],applique:[[0,.697],[.592,.697],[.727,.85],[0,.85]],reverse:[[.185,.706],[.271,.706],[.333,.842],[.185,.842]],crease:[.6,.44],exhaust:[.71,.39,.034,.02]},plates:[.485,.772],sign:!0,interior:{seats:[-.5,-1.24]}});bi.pickup={name:"pickup",seatY:.98,wheel:{rim:.245,width:.27,spokes:6,wide:.06,dish:.02},zFront:2.74,zRear:-2.94,wheelRadius:.435,wheelZ:1.92,wheelX:.91,archGap:.058,archPower:3.2,archFlare:.042,tuck:.065,halfWidth:[[2.74,.99],[1.92,1.02],[0,1.025],[-1.92,1.02],[-2.94,1]],sill:[[2.74,.51],[1.4,.48],[-1.4,.48],[-2.94,.52]],shoulder:[[2.74,1.12],[2.15,1.18],[1.92,1.19],[0,1.195],[-1.92,1.195],[-2.94,1.18]],edge:[[2.62,1.25],[2.15,1.29],[1.4,1.305],[1.14,1.31],[.1,1.31],[-.96,1.315],[-1.92,1.315],[-2.82,1.305]],crown:[[2.62,.042],[1.35,.038],[1.02,.005],[-2.94,.004]],tumble:[[2.74,.1],[1.14,.085],[-.96,.085],[-2.94,.09]],nose:{halfWidth:[.28,.82,3.2],edge:[.12,1.22,3.2],crown:[.12,.015,2],sill:[.18,.55,2.2],shoulder:[.18,1.04,2.8]},tail:{halfWidth:[.22,.86,3.2],edge:[.06,1.28,3],crown:[.06,.004,2],sill:[.18,.56,2.2],shoulder:[.16,1.1,2.8]},noseRake:{length:.34,y:[[.5,.045],[.62,0],[1.18,0],[1.26,.018],[1.34,.045]],plan:.038},tailRake:{length:.3,y:[[.52,.055],[.64,0],[.8,0],[.9,.018],[1.3,.022]],plan:.03},cabin:{cowl:1.2,roofFront:.52,roofRear:-.98,deck:-1.1,roofY:[[.52,1.95],[-.16,1.985],[-.98,1.96]],rail:[.79,.78],inset:.035,bulge:.012,roofEdge:.055,roofCrown:.028,pillars:[.1],glassEnd:-.98},doors:[1.1,.08,-.93],handles:[.24,-.72],front:{lamp:{inner:[.585,.995,1.19],outer:[1.02,1.01,1.18],round:.02,drl:"clamp",projectors:[.42,.62]},hood:1.215,grille:{outline:[[0,.81],[.56,.81],[.57,1.2],[0,1.2]],round:.03,mesh:"honeycomb",frame:.03,bars:[.94,1.07]},bumper:[.55,.795],fogs:[.76,.665,.04,.032],lip:.56},rear:{lamp:{inner:[.77,.86,1.23],outer:[.965,.86,1.23],round:.014},shelf:[.79,.07],lid:[.75,.822],brakeLight:1.905,press:[[0,.91],[.55,.91],[.55,1.12],[0,1.12]],handle:[0,1.175,.075],badge:[.42,.875],lettering:[1.04,.42,.045],bumper:[.5,.802]},plates:[.672,.64],mirrorScale:[1.28,1.32,1.12],chrome:!0,cladding:.55,sign:!1,rails:!1,rearWiper:!1,bed:[.8,-1.16,-2.79,.5],interior:{seats:[0,-.72]}};bi.van={name:"van",seatY:1,glassTop:2,backRound:.08,backBow:.016,hoodRound:.05,deckRound:.015,spine:1.15,glassTopRear:.56,backGlassLow:1.4,backPane:[.13,.68,1.4,2],backGlassTop:.62,backGlassWide:[.7,.68],mirrorBack:.6,mirrorDark:!0,liftgate:!0,wheel:{rim:.21,width:.225,steel:!0},zFront:2.8,zRear:-3.15,wheelRadius:.38,wheelZ:1.8,wheelX:.86,archGap:.05,archFlare:.012,tuck:.05,halfWidth:[[2.8,.95],[1.8,.99],[.8,1],[-3.08,1]],sill:[[2.8,.36],[2.1,.42],[1.2,.45],[-3.08,.48]],shoulder:[[2.8,.66],[2.2,.82],[1.6,.9],[-3.08,.92]],edge:[[2.64,.97],[2.2,1.08],[1.75,1.18],[1,1.21],[.4,1.22],[-3.08,1.22]],crown:[[2.64,.03],[1.9,.025],[1.6,.004],[-3.08,0]],tumble:[[2.8,.1],[2,.06],[1.3,.015],[-3.08,.015]],nose:{halfWidth:[.38,.74,2.6],edge:[.16,.95,2.4],crown:[.16,.01,2],sill:[.18,.4,2],shoulder:[.24,.62,2.4]},tail:{halfWidth:[.09,.93,3.2],edge:[.03,1.2,3],crown:[.03,0,2],sill:[.08,.5,2],shoulder:[.08,.9,3]},noseRake:{length:.55,y:[[.32,.06],[.45,0],[.7,0],[.85,.05],[1,.12]],plan:.09},tailRake:{length:.3,y:[[.42,.03],[.55,0],[1.16,0],[1.18,.02],[2.6,.03]],plan:.015},cabin:{cowl:1.86,roofFront:1.12,roofRear:-3.02,deck:-3.079,roofY:[[1.12,2.24],[.75,2.4],[.2,2.5],[-1,2.54],[-3.02,2.52]],rail:[.92,.94],inset:0,bulge:.006,roofEdge:.06,roofCrown:.03,pillars:[],glassEnd:.44},doors:[1.32,.42,.33,-.97],handles:[.55,.22],front:{lamp:{inner:[.48,.79,.9],outer:[1.1,.81,.92],round:.04,drl:"under",projectors:[.3]},hood:.93,grille:{outline:[[0,.555],[.4,.555],[.435,.85],[0,.85]],round:.04,mesh:"honeycomb",frame:.022,bars:[.635,.712,.789]},fogs:[.72,.47,.06,.035]},rear:{lamp:{inner:[.835,.64,1.18],outer:[1.02,.64,1.18],round:.01,turn:"amber"},shelf:[.6,.07],bumper:[.3,.612],lid:[.8,.625],press:[[.07,.95],[.68,.95],[.68,1.12],[.07,1.12]],handle:[.075,1.03,.014,.06],brakeLight:2.36,hinges:[.8,[1.3,2.05]]},plates:[.47,.78],chrome:!1,cladding:.56,mirrorScale:[1.3,2.6,1.1],sign:!1,rails:!1,rearWiper:!1,barnDoors:!0,interior:{seats:[.62]}};bi.minivan={name:"minivan",liftgate:!0,wheel:{rim:.225,width:.225,spokes:7,wide:.04},zFront:2.5,zRear:-2.67,wheelRadius:.37,wheelZ:1.515,wheelX:.845,archGap:.045,archFlare:.02,tuck:.06,halfWidth:[[2.5,.93],[1.515,.975],[0,.985],[-1.515,.98],[-2.67,.955]],sill:[[2.5,.33],[1.2,.31],[-1.2,.31],[-2.67,.38]],shoulder:[[2.5,.72],[1.5,.8],[0,.82],[-1.5,.84],[-2.67,.84]],edge:[[2.36,.88],[1.9,.95],[1.55,1],[.8,1.04],[-.5,1.07],[-1.6,1.11],[-2.3,1.13],[-2.6,1.11]],crown:[[2.36,.035],[1.6,.03],[1.4,.004],[-2.67,.004]],tumble:[[2.5,.12],[1.5,.1],[-1.5,.1],[-2.67,.12]],nose:{halfWidth:[.36,.7,2.7],edge:[.16,.86,2.5],crown:[.16,.012,2],sill:[.18,.36,2],shoulder:[.24,.62,2.5]},tail:{halfWidth:[.26,.8,2.8],edge:[.07,1.06,3],crown:[.07,.004,2],sill:[.16,.44,2],shoulder:[.2,.84,2.6]},noseRake:{length:.6,y:[[.3,.08],[.45,0],[.62,0],[.75,.04],[.9,.11]],plan:.08},tailRake:{length:.42,y:[[.38,.08],[.5,0],[.7,0],[.8,.012],[1.08,.004],[1.18,.03]],plan:.05},cabin:{cowl:1.55,roofFront:.42,roofRear:-2.2,deck:-2.55,roofY:[[.42,1.72],[-.6,1.765],[-1.6,1.755],[-2.2,1.715]],rail:[.76,.72],inset:.03,bulge:.012,roofEdge:.06,roofCrown:.03,pillars:[.28,-.98],glassEnd:-1.98},doors:[1.05,.28,-.98],handles:[.42,.15],front:{lamp:{inner:[.42,.75,.83],outer:[1.08,.765,.832],round:.035,drl:"under",projectors:[.36]},hood:.84,grille:{outline:[[0,.4],[.4,.4],[.47,.62],[0,.62]],round:.07,mesh:"bars",frame:.014},fogs:[.7,.47,.05,.035],lip:.345},rear:{lamp:{inner:[.42,.97,1.05],outer:[1.15,.9,1.08],points:[[.42,.995],[.62,.955],[.74,.895],[1.15,.905],[1.15,1.08],[.42,1.055]],round:.016},shelf:[.72,.05],lid:[.64,.755],strip:[.27,1],emblem:1.055,badge:[.5,.79],valance:[[0,.28],[.8,.28],[.7,.54],[0,.54]],tips:[.5,.45],spoiler:.62,reflector:[.8,.6,.055,.012],crease:.6},plates:[.49,.89],chrome:!1,cladding:0,sign:!1,rails:!1,rearWiper:!0,interior:{seats:[.14,-.86,-1.86]},privacyGlass:!0};bi.police={...bi.suv,name:"police",wheel:{rim:.235,width:.245,steel:!0,dark:!0},rails:!1,police:!0,person:"officer"};for(let i of Object.values(bi))i.skin=i.police?"suv":i.name;var fu=[512,1024],Ds=(i,e,t,n)=>[i/fu[0],1-(e+n)/fu[1],(i+t)/fu[0],1-e/fu[1]],oi={ad:Ds(8,256,504,64),route:Ds(8,512,504,64),number:Ds(256,66,128,48),taxi:Ds(0,66,256,108),nypd:Ds(0,176,256,78),courtesy:Ds(256,176,256,78),plateTaxi:Ds(0,0,127,64),plate0:Ds(128,0,128,64),plate1:Ds(256,0,128,64),plate2:Ds(384,0,128,64)};var ap={};y1(ap,{AMBER:()=>ha,BOWL:()=>kc,BRAKE:()=>so,CHROME:()=>ci,DARK_GLASS:()=>sp,DETAIL:()=>op,FAR_HEAD:()=>no,GAP:()=>mu,GLOSS:()=>_n,HEAD:()=>zc,LENS:()=>Fb,PAINT:()=>Kn,PLASTIC:()=>Tn,REVERSE:()=>rp,RUBBER:()=>la,RUN:()=>io,SATIN:()=>Ni,SEAM:()=>Bc,STEEL:()=>Oc,TAIL:()=>Ub,TAIL_BAR:()=>gu,UNDER:()=>Ns,bodyShape:()=>Vc,cutSkin:()=>vu,cutter:()=>_u,lamp:()=>Dn,lampOutline:()=>ip,mirrored:()=>pu,onEnd:()=>Gc,sideGlass:()=>xu});var{abs:to,cos:pg,exp:Nb,hypot:du,max:ai,min:ji,sin:mg}=Math,Kn=nt(16777215,.075,{paint:1,metal:.004}),mu=nt(328966,.9),Bc=nt(328966,.4,{glow:rn.SEAM}),Tn=nt(1513498,.62),Ns=nt(657931,.95),la=nt(723724,.75),_n=nt(460809,.06,{metal:.004}),ci=nt(13949148,.12,{metal:1}),Ni=nt(10133155,.35,{metal:1}),Oc=nt(5593180,.5,{metal:1}),kc=nt(12106946,.18,{metal:1}),sp=nt(395274,.04,{metal:.004}),Dn=(i,e,t=1,n=.12)=>nt(i,n,{metal:.004,glow:e,power:t}),zc=Dn(15265524,rn.HEAD),no=Dn(10133928,rn.HEAD),io=Dn(15265524,rn.RUN),ha=Dn(13130248,rn.TURN),Ub=Dn(6948104,rn.TAIL,.35),gu=Dn(10094090,rn.TAIL,1),Fb=Dn(4850438,rn.BRAKE,.4),so=Dn(7996680,rn.BRAKE),rp=Dn(13225682,rn.REVERSE);function Vc(i,e=!1){let t=Ls(i.halfWidth),n=Ls(i.sill),s=Ls(i.shoulder),r=Ls(i.edge),o=Ls(i.crown),a=Ls(i.tumble),c=Ls(i.noseRake.y),l=Ls(i.tailRake.y),h=i.cabin,u=Ls(h.roofY),f=r(h.cowl),m=r(h.deck),g=u(h.roofFront)-.01,x=u(h.roofRear)-.01,d=du(h.cowl-h.roofFront,g-f),p=du(h.deck-h.roofRear,x-m),_=(g-f)/d,y=(h.cowl-h.roofFront)/d,v=(x-m)/p,S=(h.roofRear-h.deck)/p,M=i.wheelRadius+i.archGap,R=i.crease??.006,[C,w]=!e&&i.rear.shelf||[9,0],b=i.corner?.[0]??.26,P=i.corner?.[1]??.2,F=i.hoodRound??.05,L=Te=>ft(h.rail[1],h.rail[0],Ln((Te-h.roofRear)/(h.roofFront-h.roofRear),0,1)),B=NaN,Y,k,ne,Z,pe,J,he,Me,Be,le=(Te,Ae,Ee)=>{Ee!==B&&(B=Ee,Y=t(Ee),k=n(Ee),ne=s(Ee),Z=r(Ee),pe=o(Ee),J=a(Ee),he=u(Ee),Me=L(Ee),Be=Y-J-h.inset);let ke=(ne-Ae)/(ne-k),Je=(Ae-ne)/(Z-ne),He=Y;ke>0?He-=i.tuck*ji(ke,1.4)**2.2+(i.hollow??.009)*Nb(-(((ke-.62)/.2)**2)):He-=J*ji(Je,1.5)**1.6+R*ca(0,.12,Je);let N=du(Ae-i.wheelRadius,to(Ee)-i.wheelZ)-M;N<.12&&(He+=i.archFlare*(1-ca(.02,.12,N))*(1-ca(.5,1,Je)));let q=Te/Y,G=Ee<0?-9:Ee-(i.zFront-c(Ae)-i.noseRake.plan*q*q),A=Ee>0?-9:i.zRear+l(Ae)+w*ca(C-.008,C+.012,Ae)+i.tailRake.plan*q*q-Ee,ue=wn(wn(Te-He,G,b),A,P);if(ue=wn(ue,Ae-Z-pe*(1-q*q),Ee>h.cowl?F:i.deckRound??.035),ue=wn(ue,k-Ae,.05),Ae<Z-.1)return ue;let H=(Ae-Z)/(he-Z),K=(Te-ft(Be,Me,H)-h.bulge*4*H*(1-H))*.96,W=Te*Te;return K=wn(K,(Ee-h.cowl+(i.bow??.14)*W)*_+(Ae-f)*y,.09),K=wn(K,(h.deck+(i.backBow??.1)*W-Ee)*v+(Ae-m)*S,i.backRound??.07),K=wn(K,Ae-he+h.roofCrown*(W/(Me*Me)),h.roofEdge*1.6),K=ai(K,Z-.05-Ae),-wn(-ue,-K,.018)};return Object.assign(le,{W:t,sill:n,shoulder:s,edge:r,roofY:u,rail:L,side:(Te,Ae)=>Bb(le,Te,Ae),archR:M})}function Gc(i,e,t,n,s){let r=t>0?i.zFront-.2:-i.zRear-.17,o=n,a=t>0?i.zFront:-i.zRear;for(let c=0;c<30;c++){o=n-ai(0,r-a);let l=e(o,s,a*t);if(to(l)<5e-4)break;a-=l}return[o,s,a*t]}var Bb=(i,e,t)=>{let n=0,s=1.6;for(let r=0;r<26;r++){let o=(n+s)/2;i(o,e,t)<0?n=o:s=o}return s};function xu(i,e){let t=i.cabin,n=u=>e.edge(u)+(i.beltRise??.028),s=u=>ji(i.glassTop??9,e.roofY(u)-t.roofCrown-(i.railDrop??.062)),r=t.cowl-.12,o=t.glassEnd,a=[],c=9,l=t.roofFront-.055,h=i.glassTopRear??ji(t.roofRear+.1,o+.28);for(let u=0;u<=c;u++){let f=ft(r,o,u/c);a.push([f,n(f),u===0?.012:u===c?.05:0])}for(let u=0;u<=c;u++){let f=ft(h,l,u/c);a.push([f,s(f),u===c?.05:u===0?.09:0])}return{outline:Qd(a.reverse()),bottom:n,top:s}}var ip=({inner:[i,e,t],outer:[n,s,r],points:o,round:a,slant:c=0})=>Ki(o??[[i,e],[n,s],[n,r],[i+c,t]],a),pu=i=>[...i,...i.filter(([e])=>e>1e-6).map(([e,t])=>[-e,t]).reverse()],op=[{nu:24,nv:40,bend:.28,least:.028,rounds:3,cut:.1},{nu:14,nv:24,bend:.4,least:.09,rounds:3,cut:.16},{nu:11,nv:20,bend:.4,least:.12,rounds:2,cut:.22}];function _u(i){let e=[],t=[];return{fine:(n,s,r=!1)=>e.push([n,s,r]),cut:(...n)=>t.push(n),make(){i.refine((n,s,r,o)=>{for(let[a,c,l]of e){if(o<=c)continue;let h=a(n,s,r);if(h<o*.6&&(l||h>o*-.6))return c}return 9},3);for(let n of t)i.cut(...n);return i}}}var tp=new Map;function Ob(i,e,t){let n=`${i.skin}${t}`;if(tp.has(n))return tp.get(n).copy();let s=op[t],r=new aa(i.rear.shelf?Vc(i,!0):e),o=i.spine??(e.sill(0)+e.edge(0))/2,a=i.zFront-.5,c=i.zRear+.45,l=.2;return r.sheet(s.nu,s.nv,(h,u)=>{let f=(h-.5)*mn,m=u<l?u/l-1:u>1-l?(u-1+l)/l:0,g=m*mn/2,x=ft(c,a,Ln((u-l)/(1-2*l),0,1)),d=to(m)===1?0:pg(g);return[0,o,x,h===0||h===1?0:pg(f)*d,mg(f)*d,mg(g)]}).weld(),r.refine(()=>9,s.rounds,{bend:s.bend,least:s.least}),i.rear.shelf&&kb(r,e,i,t<2?[-.008,.002,.012]:[0,.012]),tp.set(n,r),r.copy()}function kb(i,e,t,n){let[s,r]=t.rear.shelf,o=n.map(l=>s+l),a=t.zRear+.6;for(let l of o)i.cut((h,u,f)=>f<a?u-l:1);let{P:c}=i;i.f=e,i.N=[];for(let l=0;l<c.length;l+=3){if(c[l+2]>a)continue;let h=c[l+1];if(h>o[0]&&h<o.at(-1)&&(h=c[l+1]=o.reduce((m,g)=>to(g-h)<to(m-h)?g:m)),h<=o[0])continue;let u=c[l+2]-.02,f=u+r+.04;if(!(e(c[l],h,u)<0||e(c[l],h,f)>0)){for(let m=0;m<14;m++){let g=(u+f)/2;e(c[l],h,g)>0?u=g:f=g}c[l+2]=f}}}function vu(i,e,t,n=!1){let s=op[t],r=i.cabin,o=Ob(i,e,t),a=_u(o),{outline:c}=xu(i,e),l=ep(c),h=e.edge(r.cowl),u=e.roofY(r.roofFront)-r.roofCrown,f=e.roofY(r.roofRear)-r.roofCrown-(i.backGlassTop??.075),m=i.backGlassLow??e.edge(r.deck)+.04,g=Ki(pu([[0,h-.03],[e.W(r.cowl)-.24,h-.03],[r.rail[0]-.045,u-.045],[0,u-.03]]),.05),x=i.backGlassWide??[e.W(r.deck)-.27,r.rail[1]-.075],d=i.backPane,p=i.noBackGlass?()=>1:d?Ki([[d[0],d[2]],[d[1],d[2]],[d[1],d[3]],[d[0],d[3]]],.05):Ki(pu([[0,m],[x[0],m],[x[1],f],[0,f+.01]]),.06),_=(r.cowl+r.roofRear)/2,y={side:(J,he,Me)=>J<.3?1:l(Me,he),front:(J,he,Me)=>Me<r.roofFront-.15||Me>r.cowl+.12?1:g(J,he),back:(J,he,Me)=>Me>ji(_,r.roofRear+.1)?1:p(J,he)};for(let J of Object.values(y))a.fine(J,s.cut);d&&t<2&&a.fine(y.back,.035);let v=t<2?.014:0;if(n||(a.cut(y.side,"frame"),a.cut(y.front,"frit",[0]),i.noBackGlass||a.cut(y.back,"frit2",[0])),t<3){let J=[9,...r.pillars,-9];for(let he=0;he+1<J.length;he++){let Me=J[he]-.045,Be=J[he+1]+.045;a.cut((le,Te,Ae)=>ai(le<.3?1:l(Ae,Te)+v,Ae-Me,Be-Ae),`side${he}`,[n?0:"frame"])}a.cut((he,Me,Be)=>y.front(he,Me,Be)+v*1.6,"front",[n?0:"frit"]),a.cut((he,Me,Be)=>y.back(he,Me,Be)+v*1.6,"back",[n?0:"frit2"])}if(n)return{skin:a.make()};for(let[J,he]of[["arch",i.wheelZ],["arch2",-i.wheelZ]]){let Me=i.archPower??2,Be=(le,Te,Ae)=>le<.45?1:(to((Te-i.wheelRadius)/e.archR)**Me+to((Ae-he)/e.archR)**Me)**(1/Me)*e.archR-e.archR;a.fine(Be,s.cut),a.cut(Be,J),i.cladding&&a.cut((le,Te,Ae)=>Be(le,Te,Ae)-.05,"clad",[0])}let S=(J,he,Me)=>he-e.sill(Me)-.012;if(t===2&&a.fine(S,s.cut),a.cut(S,"under",[0]),i.cladding&&a.cut((J,he)=>he-i.cladding,"clad",[0]),i.bed){let[J,he,Me]=i.bed,Be=(le,Te,Ae)=>Te<e.edge(Ae)-.1?1:wn(wn(le-J,Ae-he,.05),Me-Ae,.05);a.fine(Be,s.cut*1.5),a.cut(Be,"bed",[0])}let{front:M,rear:R}=i,C=(J,he)=>J+ai(0,i.zFront-.2-he),w=(J,he)=>J+ai(0,he-i.zRear-.17),b=(J,he=.8)=>J>i.zFront-he,P=(J,he=.7)=>J<i.zRear+he,F=(J,he)=>a.fine(J,he*[1,2,3][t],!0),L=ip(M.lamp),B=ip(R.lamp),Y=(J,he,Me)=>b(Me)?L(C(J,Me),he):1,k=(J,he,Me)=>P(Me)?B(w(J,Me),he):1;F(Y,.045),F(k,R.shelf&&t>1?.09:.045),a.cut(Y,"head",[0]),R.shelf&&t<2&&a.cut((J,he,Me)=>k(J,he,Me)-.007,"bezel",[0]),a.cut(k,"tail",[0,"bezel"]);let ne=(J,he,Me,Be=b,le=.06,Te=[0,"clad"])=>{let Ae=Ki(pu(J),he),Ee=(Je,He,N)=>Be(N,.5)?Ae(Je,He):1,ke=J.map(Je=>Je[1]);return F(Ee,ji(le,(ai(...ke)-ji(...ke))/3)),a.cut(Ee,Me,Te),Ae},Z=(J,he,Me,Be,le=b)=>a.cut((Te,Ae,Ee)=>le(Ee,.5)?he(Te,Ae)+Me:1,Be,[J]),pe=(J,he,Me,Be,le,Te)=>{for(let Ae=Te;Ae>Me;Ae-=Be)a.cut((Ee,ke)=>ke-Ae-le,he,[J]),a.cut((Ee,ke)=>ke-Ae+le,J,[he])};if(M.grille){let{outline:J,round:he,frame:Me}=M.grille,Be=ne(J,he,"grilleFrame");if(Z("grilleFrame",Be,Me,"grille"),t<2&&!M.grille.solid){let le=ji(...J.map(ke=>ke[1])),Te=ai(...J.map(ke=>ke[1])),Ae=M.grille.count??5,Ee=(Te-le-Me*2)/Ae;pe("grille","bar",le+Me,Ee,Ee*(M.grille.weight??.2),Te-Me-Ee/2)}}if(M.intake&&ne(M.intake.outline,M.intake.round,"intake"),t<2&&M.fogs){let[J,he,Me,Be]=M.fogs,le=Ki([[J-Me,he-Be],[J+Me,he-Be],[J+Me,he+Be],[J-Me,he+Be]],ji(Me,Be)*.6);F((Te,Ae,Ee)=>b(Ee,.6)?le(C(Te,Ee),Ae):1,.03),a.cut((Te,Ae,Ee)=>b(Ee,.6)?le(C(Te,Ee),Ae):1,"fog",[0,"clad"])}if(M.skid&&ne(M.skid,.02,"skid"),R.valance&&ne(R.valance,.02,"valance",P),R.skid&&t<2&&ne(R.skid,.02,"skid",P,.06,[0,"clad","valance"]),R.applique&&ne(R.applique,.02,"applique",P,.06,[0]),R.reverse&&np(a,R.reverse,"reverse",P,["applique",0],F),t<2){let[,J]=i.plates;R.press&&np(a,R.press,"press",P,[0],F,.06),R.shelf&&np(a,[[-.18,J-.095],[.18,J-.095],[.18,J+.1],[-.18,J+.1]],"well",P,[0,"bumper2"],F,.05)}for(let[J,he,Me,Be]of[["bumper",...M.bumper??[0,0],b],["bumper2",...R.bumper??[0,0],P]])Me&&a.cut((le,Te,Ae)=>Be(Ae,.6)?ai(he-Te,Te-Me):1,J,[0,"clad"]);if(t<3){let{inner:[J,he,Me],outer:[Be]}=R.lamp,le=Me-he>(ji(Be,1.1)-J)*.7,Te=R.reverse?"brake":"reverse",Ae=ft(he,Me,.36),Ee=ft(he,Me,.18);a.cut((He,N,q)=>B(w(He,q),N)+.012,"lens",["tail"]);let ke=(He,N,q,G)=>{for(let A=N;A>q;A-=G)a.cut((ue,H,K)=>He(ue,H,K)-A-.007,"rib",["lens"]),a.cut((ue,H,K)=>He(ue,H,K)-A+.007,"lens",["rib"])};R.shelf&&!t&&(le?ke((He,N)=>N,Me-.03,Ae,.034):ke((He,N,q)=>w(He,q),1,J,.038));let Je=["lens","rib"];if(le)a.cut((He,N)=>N-Ae,"turn",Je),a.cut((He,N)=>N-Ee,Te,["turn"]);else{let He=ft(J,Be,.36),N=ft(he,Me,.46);a.cut((q,G)=>G-N,"turn",Je),a.cut((q,G,A)=>w(q,A)-He,Te,["turn"])}}return t<2&&zb(i,e,a,l,{near:b,far:P,uf:C,ur:w,level:t,fine:F}),{skin:a.make()}}function np(i,e,t,n,s,r,o=.04){let a=Ki(e,.012),c=(l,h,u)=>n(u,.5)?a(l,h):1;r(c,o),i.cut(c,t,s)}function zb(i,e,t,n,{near:s,far:r,level:o}){let a=i.cabin,c=o?.0035:.0024,l=[0,"clad"],h=(v,S,M=l)=>{t.fine(v,o?.2:.11),t.cut((R,C,w)=>v(R,C,w)-c,"gap",M),t.cut((R,C,w)=>v(R,C,w)+c,S,["gap"])},[u,...f]=i.doors,m=v=>e.sill(v)+.075,g=u;f.forEach((v,S)=>{let M=e.archR+.035,R=v<0?-i.wheelZ:i.wheelZ;h((w,b,P)=>{if(w<.4)return 1;let F=.06,L=wn(wn(P-g,v-P,F),m(P)-b,F),B=ai(L,b-e.edge(P)),Y=ai(n(P,b)-.03,v-P,S?P-g:-1);return ai(ji(B,Y),S===f.length-1?M-du(b-i.wheelRadius,P-R):-1)},`door${S}`),g=v});let x=i.front.hood,d=i.hoodWide??.1;if(h((v,S,M)=>M<a.cowl-.2?1:wn(wn(v-(e.W(M)-d-(i.hoodTaper??.12)*ca(a.cowl,i.zFront,M)),a.cowl-.02-M+.14*v*v,.03),x-S,.03),"hood"),i.rear.lid){let[v,S]=i.rear.lid,M=i.liftgate?e.roofY(a.roofRear)-.075:9,R=i.liftgate?i.zRear+.75:a.deck-.02;h((C,w,b)=>wn(wn(C-v,b-R-(i.liftgate?0:.1*C*C),.03),ai(S-w,w-M),.03),"lid"),i.barnDoors&&h((C,w,b)=>b<i.zRear+.4?ai(C-.0025,S-w,w-M):1,"lid2",["lid"])}h((v,S,M)=>s(M,.95)?ai(S-i.front.lamp.outer[1]+.02-.12*(i.zFront-M),i.wheelZ+.25-M):1,"bumperF"),i.rear.shelf||h((v,S,M)=>r(M,.95)?ai(S-ji(i.rear.lamp.outer[1],i.rear.lid?.[1]??9)+.012,M+i.wheelZ+.25):1,"bumperR");let p=i.fuel??-i.wheelZ-.05,_=e.shoulder(p)-.02,y=Ki([[p-.09,_-.075],[p+.09,_-.075],[p+.09,_+.075],[p-.09,_+.075]],.03);o||h((v,S,M)=>v<.5?1:y(M,S),"fuel")}var{abs:Hc,cos:$i,hypot:Vb,max:lp,min:Wc,sin:Ui}=Math,ro=nt(1842464,.55),_g=nt(3355962,.9),OT=nt(6250596,.8),oo=nt(2303016,.7),cp=nt(1052947,1),hp=nt(6117973,.95),gg=Dn(660512,rn.DASH,.6,.1),ao=(i,e,t,n,s)=>{let r=$i(t),o=Ui(t);i.move(e,([a,c,l],[h,u,f])=>[[a,n+(c-n)*r-(l-s)*o,s+(l-s)*r+(c-n)*o],[h,u*r-f*o,f*r+u*o]])};function ua(i,e,{rim:t,width:n,spokes:s=5,twin:r=!1,wide:o=.05,dish:a=.03,finish:c=Ni,steel:l=!1,cap:h=!1,dark:u=!1},f){u&&(c=nt(1710877,.45));let m=[36,20,12,8][f],g=n/2,x=e-t;if(f===3){let y=g*.8+.06;i.lathe([[0,y],[t,y]],m,h||l?c:{...c,tint:c.tint.map((v,S)=>S<3?v*.55:v)}),i.lathe([[t,y],[e,y],[e,-g]],m,la);return}let d=[[t-.004,g*.8],[t+.012,g*.93],[t+x*.45,g*1.03],[e-.022,g*.95],[e-.006,g*.82]];if(f===0)for(let y of[.5,.17,-.17,-.5])d.push([e,g*y+.012],[e-.008,g*y+.005],[e-.008,g*y-.005],[e,g*y-.012]);else d.push([e,g*.6],[e,-g*.6]);d.push([e-.006,-g*.82],[e-.022,-g*.95],[t,-g*.9]),i.lathe(d,m,la);let p=g*.8,_=nt(1052947,.6);if(i.lathe([[t,p],[t-.008,p+.006],[t-.018,p+.002],[t-.024,p-.03],[t-.034,-g*.5]],m,c,{flip:!0}),f<2&&(i.lathe([[.05,0],[t*.78,0],[t*.78,-.02]],m,Oc),i.box([-.005,0,-t*.62],[.035,.07,.035],nt(3816512,.6,{metal:1}),.012)),i.lathe([[0,-.03],[t,-.03]],m,_),l||h){let y=t-.02;i.lathe([[0,p-.002],[.03,p-.002],[.045,p-.012],[.07,p-.016],[y*.6,p-.004],[y*.8,p-.006],[y,p-.026]],m,c);let v=f<2?h?18:8:0;for(let S=0;S<v;S++){let M=S/v*mn*2,R=h?.012:.022,C=(w,b,P)=>[P,Ui(M)*w+$i(M)*b,$i(M)*w-Ui(M)*b];i.quad([C(y*.68,-R*.7,p-.0035),C(y*.68,R*.7,p-.0035),C(y*.9,R,p-.0125),C(y*.9,-R,p-.0125)],_)}}else{let v=r?s*2:s;for(let S=0;S<v;S++){let M=r?(S%2?1:-1)*.17:0,R=(r?Math.floor(S/2):S)/s*mn*2+mn/2,C=R+M,w=R+M*.55,b=[],P=f===0?5:2;for(let F=0;F<=P;F++){let L=F/P,B=ft(.062*.8,t-.018,L),Y=ft(w,C,L),k=ft(o*.62,o*.5,L)*(1+.5*(2*L-1)**4),ne=p-a*(1-L)**1.5-.004,Z=ft(.03,.018,L),pe=(J,he)=>[ne+he,Ui(Y)*B+$i(Y)*J,$i(Y)*B-Ui(Y)*J];b.push([pe(k,-Z),pe(k*.86,-.004),pe(k*.62,0),pe(-k*.62,0),pe(-k*.86,-.004),pe(-k,-Z)])}i.grid(b,c,{flip:!0})}if(i.lathe([[0,p-a+.004],[.028,p-a+.004],[.034,p-a],[.062,p-a-.002],[.062+.012,p-a-.03]],lp(m>>1,8),c),f===0)for(let S=0;S<5;S++){let M=S/5*mn*2+.3;i.lathe([[0,p-a+.003],[.008,p-a+.003],[.009,p-a-.004]],6,Oc,{at:[0,Ui(M)*.047,$i(M)*.047]})}}}function bu(i,e,t,n){let s=t.archR+.012,r=[16,12,8,5][n];for(let o of[e.wheelZ,-e.wheelZ]){let a=t.W(o)-.012,c=a-.42,l=[0,e.wheelRadius,o],h=Math.asin(Ln((t.sill(o)+.03-e.wheelRadius)/s,-.5,.5));i.lathe([[s,c],[s,a]],r,Ns,{at:l,from:h,arc:mn-2*h}),i.lathe([[.02,c],[s,c]],r,Ns,{at:l,from:h,arc:mn-2*h})}}function vg(i,e,t){let n=e.cabin,s=e.zRear,r=e.zFront,o=(d,p,_,y)=>{let v=0,S=1,M=Vb(p,y-d),R=p/M*4,C=(y-d)/M*4;for(let w=0;w<18;w++){let b=(v+S)/2;t(R*b,_,d+C*b)<0?v=b:S=b}return[R*v,_,d+C*v]},a=(d,p)=>{for(let _=0;_+1<d.length;_++)for(let y=0;y+1<d[_].length;y++){let v=[d[_][y],d[_][y+1],d[_+1][y+1],d[_+1][y]],S=p(_,(v[0][2]+v[1][2])/2),M=v.map(R=>{let C=oa(t,lp(R[0],.001),R[1],R[2]);return i.vertex(...R,R[0]?C[0]:0,C[1],C[2],S)});i.index.push(M[0],M[2],M[1],M[0],M[3],M[2])}},c=d=>{let p=t.sill(d)+.2,_=3.2;for(let y=0;y<16;y++){let v=(p+_)/2;t(0,v,d)<0?p=v:_=v}return[0,p,d]},l=d=>[[0,r],[.6,r],[.9,r-.12],[1,r-.5],[1,e.wheelZ-.6],[1,0],[1,.6-e.wheelZ],[1,s+.45],[.9,s+.12],[.6,s],[0,s]].map(([p,_])=>o(Ln(_,s+.6,r-.6),p,d(_),_)),h=l(d=>t.edge(d)-.035),u=l(d=>t.sill(d)+.05);a([h.map(([,,d])=>c(Ln(d,s+.1,r-.1))).map(d=>d[2]<n.cowl&&d[2]>n.deck?[0,t.edge(d[2]),d[2]]:d),h,l(d=>ft(t.sill(d),t.edge(d),.45)),u,u.map(([,d,p])=>[0,d,p])],(d,p)=>d===3?Ns:!d&&e.bed&&p<e.bed[1]?Tn:Kn);let f=(d,p,_)=>[[0,1],[.75,1],[1,.9],[1,.6],[1,.35],[1,.1],[.7,0],[0,0]].map(([y,v])=>{let S=ft(p,_,v);return o(Ln(S,n.roofRear+.15,n.roofFront-.15),y,d(Ln(S,p,_)),S)}),m=f(d=>t.roofY(Ln(d,n.roofRear,n.roofFront))-.1,n.roofRear,n.roofFront),g=f(d=>t.edge(d)+.05,n.deck,n.cowl),x=e.blindFrom?n.pillars[e.blindFrom-1]:-9;a([m.map(([,,d])=>c(Ln(d,n.roofRear,n.roofFront))),m,g,g.map(([d,p,_])=>[d,p-.12,_])],(d,p)=>d===1&&p>x?sp:Kn);for(let d of[e.wheelZ,-e.wheelZ]){let p=t.side(t.shoulder(d),d)+.012,_=(S,M)=>i.vertex(p,e.wheelRadius+Ui(M)*S,d+$i(M)*S,1,0,0,Ns),y=_(0,0),v=Array.from({length:7},(S,M)=>_(t.archR,M/6*(mn+.4)-.2));for(let S=0;S<6;S++)i.index.push(y,v[S+1],v[S])}for(let[{inner:[d,p,_],outer:[y,v,S]},M,R]of[[e.front.lamp,1,no],[e.rear.lamp,-1,so]]){let C=(P,F)=>{let L=0,B=M*4;for(let Y=0;Y<16;Y++){let k=(L+B)/2;t(P,F,k)<0?L=k:B=k}return[P,F,L+M*.03]},w=Wc(y,t.W(M*2.2)-.12),b=[C(d,p),C(w,v),C(w,S),C(d,_)];i.quad(M>0?b:b.reverse(),R),M>0&&i.quad([C(0,p-.06),C(d-.08,p-.06),C(d-.05,_),C(0,_)],_n)}}function Xc(i,e,t,n,s,r,o=0,[a,c]=[.152,.076],l=!0){let h=s;for(let d=0,p=s,_=s+n*1.2;d<22;d++)h=(p+_)/2,e(0,t-c*.5,h)<0?p=h:_=h;h+=n*(.012-o),l&&i.box([0,t,h-n*.007],[a+.007,c+.007,.006],_n,.004);let u=(d,p)=>[d*a*n,t+p*c,h],[f,m,g,x]=r;i.quad([u(-1,-1),u(1,-1),u(1,1),u(-1,1)],nt(16777215,.45),[[f,m],[g,m],[g,x],[f,x]])}function yg(i,e,t,n){let s=e.cabin,[r,o,a]=e.mirrorScale??[1,1,1],c=s.cowl-(e.mirrorBack??.42),l=t.edge(c)+.1*o+(e.mirrorUp??.01),h=t.side(t.edge(c)+.02,c);if(n<3){let u=h+.06+.11*r,f=i.mark();i.box([u,l,c],[.098*r,.062*o,.05*a],e.mirrorDark?Tn:Kn,.048,[4,2,1][n]);let m=c-.018*a;if(n<2&&i.move(f,([g,x,d],p)=>[[g,x,lp(d,m)],d<m?[0,0,-1]:p]),i.move(f,([g,x,d],p)=>[[g,l+(x-l)*(1-.25*(g-u)/(.1*r)*.5),d-.25*(g-u)],p]),n<2){i.tube([[h-.03,l-.075*o,c+.02],[h+.04,l-.06*o,c+.015],[u-.04,l-.045*o,c+.01]],[.03,.012],8,Tn);let g=nt(10134702,.03,{metal:1}),x=Array.from({length:24},(y,v)=>{let S=v/24*mn*2,M=(Hc($i(S))**5+Hc(Ui(S))**5)**-.2;return[$i(S)*M*.084*r,Ui(S)*M*.05*o]}),d=([y,v])=>i.vertex(u+y,l+v*(1-1.25*y/r),m-.25*y-.002,-.24,0,-.97,g),p=d([0,0]),_=x.map(d);_.forEach((y,v)=>i.index.push(p,_[(v+1)%24],y))}}if(n<2){for(let m of e.handles){let g=t.edge(m)-(e.handleDrop??.105),x=(p,_)=>[t.side(g,m+p)+_,g,m+p];i.tube([x(.1,0),x(.085,.026),x(0,.032),x(-.085,.026),x(-.1,0)],[.007,.014],8,e.chrome?ci:Kn);let d=(p,_)=>[t.side(g+_,m+p)+.0015,g+_,m+p];i.quad([d(.07,-.022),d(-.07,-.022),d(-.07,.022),d(.07,.022)],nt(789517,.5))}let{bottom:u}=xu(e,t),f=Array.from({length:n?6:14},(m,g)=>{let x=ft(s.cowl-.12,s.glassEnd,g/(n?5:13)),d=u(x)-.004;return[t.side(d,x)+.002,d,x]});i.tube(f,[.007,.007],5,e.chrome?ci:_n)}if(e.rails&&n<3){let u=Array.from({length:9},(f,m)=>{let g=m/8,x=ft(s.roofFront-.12,s.roofRear+.12,g);return[t.rail(x)-.07,t.roofY(x)+(m%8?.024:-.03),x]});i.tube(u,[.014,.014],n<1?8:4,e.railDark?_n:Ni)}n<1&&Gb(i,e,t)}function Gb(i,e,t){let{inner:[n,s,r],outer:[o,a,c],projectors:l=[.4],bowls:h,drl:u}=e.front.lamp,f=(x,d,p)=>{let[_,,y]=Gc(e,t,1,x,d),v=oa(t,_,d,y,[0,0,0]);return[[_-v[0]*p,d,y-v[2]*p],v]};for(let x of l){let d=ft(n,Wc(o,1.05),x),p=ft((s+r)/2,(a+c)/2,x),_=Wc((r-s)*(h?.46:.36),.052),[[y,,v]]=f(d,p,.045);i.lathe([[0,.012],[_*.5,.009],[_*.8,0]],18,zc,{at:[y,p,v],axis:"z"}),i.lathe([[_*.8,.002],[_,.024],[_*1.08,.022],[_*1.08,-.01]],18,h?kc:ci,{at:[y,p,v],axis:"z"})}let m=(x,d,p)=>{let _=[];for(let y=0;y<=10;y++){let v=y/10,[S]=f(ft(x[0],d[0],v),ft(x[1],d[1],v),.016);_.push(S)}i.tube(_,[.004,.005],6,p)},g=.013;(u==="under"||u==="l"||u==="clamp")&&m([n+.02,s+g],[o-.02,a+g],io),(u==="l"||u==="clamp")&&m([n+.018,s+g],[n+.022,r-g],io),u==="clamp"&&m([n+.02,r-g],[o-.02,c-g],io),m([ft(n,o,.86),a+.02],[ft(n,o,.86),c-.02],ha)}function bg(i,e,t,n){let s=e.cabin;if(n>1)return;let r=(o,a)=>{let c=ft(t.edge(s.cowl),t.roofY(s.roofFront),a),l=s.roofFront-.3,h=s.cowl+.4;for(let u=0;u<22;u++){let f=(l+h)/2;t(Hc(o),c,f)<0?l=f:h=f}return[o,c+.008,l+.012]};for(let[o,a]of[[-.1,.52],[-.68,-.06]])i.tube([r(o,.03),r((o+a)/2,.045),r(a,.075)],[.006,.006],5,Tn),i.tube([r(o-.02,.005),r((o+a)/2,.05)],[.008,.005],5,Tn);if(e.rearWiper){let o=e.zRear,a=e.backGlassLow??t.edge(s.deck)+.04,c=(l,h)=>{let u=o+1.6,f=o-.3;for(let m=0;m<22;m++){let g=(u+f)/2;t(Hc(l),h,g)<0?u=g:f=g}return[l,h,u-.012]};i.tube([c(0,a-.01),c(-.17,a+.045),c(-.36,a+.06)],[.007,.007],5,Tn)}Wb(i,e,t,n);for(let[o,a,c=.034]of[e.rear.exhaust].filter(Boolean))for(let l of e.twinPipes?[o,-o]:[o])i.lathe([[c-.004,.2],[c,.2],[c,0],[c-.004,0],[c-.006,.1],[0,.1]],14,Oc,{at:[l,a-.03,e.zRear+.05],axis:"z"})}var Hb=nt(6948104,.12,{metal:.004});function Wb(i,e,t,n){let s=e.rear,r=n?0:2,o=(c,l,h=0,u=e.zRear)=>{let f=u+.7,m=u-.2;for(let g=0;g<20;g++){let x=(f+m)/2;t(Hc(c),l,x)<0?f=x:m=x}return[c,l,f-h]},a=(c,l,h,u,f,m=12)=>i.tube(Array.from({length:m+1},(g,x)=>o(ft(-c,c,x/m),l,h)),u,n?4:8,f,{up:[0,1,0]});if(s.strip&&a(s.strip[0],s.strip[1],.003,[.008,.009],ci),s.trim&&a(t.W(e.zRear+.2)-.2,s.trim,.001,[.008,.011],ci,18),s.emblem){let c=o(0,s.emblem);i.lathe([[0,-.006],[.022,-.005],[.024,0]],n?10:20,_n,{at:c,axis:"z",flip:!0}),i.lathe([[.022,-.004],[.026,-.01],[.031,-.006],[.032,.004]],n?10:24,ci,{at:c,axis:"z",flip:!0}),i.box([0,c[1],c[2]-.007],[.024,.004,.002],ci)}if(s.badge&&!n)for(let c=0;c<7;c++)i.box(o(-s.badge[0]-(c-3)*.018,s.badge[1],.001),[c%3?.0062:.004,.0075,.002],ci);if(s.handle){let[c,l,h,u=.016]=s.handle;i.box(o(c,l,.004),[h,u,.012],_n,.008,r)}if(s.hinges)for(let c of s.hinges[1])for(let l of[-1,1])i.box(o(l*s.hinges[0],c,.006),[.022,.032,.014],Tn,.006,n?0:1);if(s.brakeLight&&i.box(o(0,s.brakeLight,.004,e.cabin.deck),[.15,.016,.012],so,.006),s.reflector)for(let c of[-1,1]){let[l,h,u,f]=s.reflector;i.tube([o(c*(l-u),h),o(c*l,h),o(c*(l+u),h)],[.004,f],4,Hb,{up:[0,1,0]})}if(s.tips)for(let c of[-1,1]){let[l,h,u]=o(c*s.tips[0],s.tips[1],n?0:-.012);i.box([l,h,u],[.074,.023,.03],ci,.016,r),i.box([l,h,u-.003],[.062,.013,.029],Ns,.01,n?0:1)}if(s.spoiler){let c=e.cabin,l=c.roofRear-.02,h=t.roofY(c.roofRear)-.018,u=s.spoiler,f=i.mark();i.box([0,h,l-.05],[u,.016,.11],Kn,.015,n?1:3),i.move(f,([m,g,x],d)=>[[m,g-.06*(m/u)**2,x+.05*(m/u)**2],d]),i.box([0,h-.003,l-.158],[.17,.008,.006],so,.003),ao(i,f,-.1,h,l)}}function xg(i,e,t,n,s,r,{fabric:o=_g,tall:a=.6,heads:c=[0]}={}){let l=[3,1,0][r]??0;i.box([e,n-.07,t+.27],[s,.075,.27],o,.05,l);let h=i.mark();if(i.box([e,n+a/2-.02,t],[s*.96,a/2,.065],o,.055,l),r<1)for(let u of[-1,1])i.box([e+u*s*.84,n+a*.42,t+.045],[.04,a*.36,.05],o,.04,2),i.box([e+u*s*.86,n+0,t+.27],[.045,.04,.22],o,.035,2);for(let u of c)if(i.box([e+u,n+a+.095,t+.012],[.115,.075,.042],o,.04,l),r<1)for(let f of[-.05,.05])i.tube([[e+u+f,n+a-.03,t],[e+u+f,n+a+.06,t]],.006,6,ci);ao(i,h,-.3,n-.05,t)}function up(i,e,t,n,s){let r=i.mark(),o=s?14:32,a=Array.from({length:o},(c,l)=>{let h=l/o*mn*2;return[e+$i(h)*.185,t+Ui(h)*.185,n]});i.tube(a,.0155,s?5:8,ro,{up:[0,0,1],close:!0}),i.box([e,t-.01,n+.02],[.075,.055,.03],ro,.025,2);for(let[c,l]of[[.17,0],[-.17,0],[0,-.17]])i.tube([[e,t-.01,n+.015],[e+c,t+l,n]],[.018,.008],6,ro,{up:[0,0,1]});i.tube([[e,t,n+.03],[e,t,n+.3]],.035,8,oo),ao(i,r,.42,t,n)}function Xb(i,e,t,n,s){let r=e.cabin,o=e.interior.seats[0],a=r.cowl-.08,c=t.edge(r.cowl)-.015,l=Wc(o+.86,a-.3),h=[[a,c-.03],[ft(a,l,.45),c+.012],[l+.09,c+0],[l+.03,c-.03],[l+.02,c-.08],[l+.05,c-.2],[l+.16,c-.33],[l+.3,s]],u=t.W(l)-.07,f=n?6:14;i.grid(h.map(([x,d])=>Array.from({length:f+1},(p,_)=>{let y=_/f*2-1;return[y*u,d-.02*y*y,x+.05*y**4]})),(x,d)=>d<4?ro:oo),i.quad([[-u,s,l+.3],[u,s,l+.3],[u,c,l+.3],[-u,c,l+.3]].reverse(),cp);let m=e.driverX??.38;i.box([m,c+.02,l+.1],[.19,.045,.08],ro,.03,n?1:3);let g=(x,d,p,_,y,v=l+.017)=>i.quad([[x+p,d-_,v],[x-p,d-_,v],[x-p,d+_,v],[x+p,d+_,v]],y);if(g(m,c+.02,.15,.032,gg,l+.019),n<2){i.box([0,c-.075,l+.04],[.125,.085,.035],oo,.012,1),g(0,c-.055,.1,.05,gg,l+.004);for(let x of[-.62,-.2,.2,.62])if(!(x>u-.08)&&(i.box([x,c-.055,l+.028],[.055,.026,.016],_n,.008,1),!n))for(let d=-1;d<2;d++)i.box([x,c-.055+d*.014,l+.012],[.048,.0025,.004],Ni);if(!n)for(let x of[-.05,0,.05])i.lathe([[0,0],[.013,0],[.015,.02]],12,Ni,{at:[x,c-.135,l+0],axis:"z",flip:!0});i.box([0,s+.13,(l+o)/2+.06],[.1,.13,(l-o)/2+.06],oo,.03,1),i.tube([[0,s+.24,l-.16],[0,s+.34,l-.19]],.012,6,ci),i.box([0,s+.36,l-.195],[.022,.028,.026],ro,.02,2)}up(i,m,c-.04,l-.1,n)}function qc(i,e,t,n,s,{shirt:r,skin:o,hair:a,drives:c=!0,wheel:l}){let h=s?1:2,u=s?8:14,f=i.mark();i.box([e,n+.27,t+.13],[.2,.28,.105],r,.1,h),i.lathe([[.056,.48],[.046,.68]],u,o,{at:[e,n,t+.12],axis:"y",flip:!0}),ao(i,f,-.2,n,t+.13);let m=n+.72,g=t+.03,x=(d,p,_,y,v,S,M=0,R=mn)=>i.grid(Array.from({length:u/2+1},(C,w)=>Array.from({length:u},(b,P)=>{let F=ft(M,R,w/(u/2)),L=P/u*mn*2;return[e+Ui(F)*$i(L)*d,y+$i(F)*p,v+Ui(F)*Ui(L)*_]})),S,{closeU:!0,flip:!1});if(x(.076,.112,.094,m,g,o),x(.084,.115,.1,m+.012,g-.012,a,0,1.45),c&&s<2)for(let d of[-1,1])i.tube([[e+d*.21,n+.46,t+.07],[e+d*.25,n+.22,t+.24],[e+d*.17,l[0],l[1]-.02]],p=>ft(.052,.034,p),s?5:8,r);for(let d of[-.1,.1])s<2&&i.tube([[e+d,n+.07,t+.16],[e+d,n+.1,t+.6]],.075,7,nt(2106414,.9))}function Mg(i,e,t,n,{driver:s=!0}={}){let r=e.cabin,o=e.interior.seats,a=t.sill(0)+.07,c=e.seatY??t.edge(0)-.4,l=e.seatTall??.58,h=e.leather?ro:_g,u=o[o.length-1]-.25,f=t.W(0)-.09;i.quad([[-f,a,r.cowl-.1],[f,a,r.cowl-.1],[f,a,u],[-f,a,u]],cp),n<2&&Xb(i,e,t,n,a),o.forEach((g,x)=>{if(x===0)for(let d of[-1,1])xg(i,d*.38,g,c,.255,n,{fabric:h,tall:l});else xg(i,0,g,c+.02,f-.09,n,{fabric:h,tall:l-.03,heads:[-.38,.38]})});let m=o[o.length-1];if(e.liftgate?i.quad([[-f,a+.25,m-.1],[f,a+.25,m-.1],[f,a+.25,e.zRear+.12],[-f,a+.25,e.zRear+.12]],cp):i.quad([[-f+.06,t.edge(m)-.02,m-.12],[f-.06,t.edge(m)-.02,m-.12],[f-.1,t.edge(r.deck)-.03,r.deck+.03],[-f+.1,t.edge(r.deck)-.03,r.deck+.03]],oo),n<1){let g=r.roofFront+.12,x=t.roofY(r.roofFront)-.15;i.box([0,x,g],[.11,.032,.012],_n,.012,2),i.quad([[.1,x-.026,g-.0125],[-.1,x-.026,g-.0125],[-.1,x+.026,g-.0125],[.1,x+.026,g-.0125]],nt(10134702,.03,{metal:1})),i.tube([[0,x+.02,g+.01],[0,x+.1,g+.02]],.008,6,_n);for(let d of[-1,1]){let p=i.mark(),_=r.roofFront-.02,y=t.roofY(_)-.06;i.box([d*.37,y,_],[.2,.01,.075],hp,.01,1),ao(i,p,-.12,y,_)}}if(s){let g=Wc(o[0]+.86,r.cowl-.38),x=e.person==="officer"?{shirt:nt(791588,.9),skin:nt(9067072,.6),hair:nt(658968,.7)}:{shirt:nt(3753564,.9),skin:nt(11106394,.6),hair:nt(1511951,.9)};qc(i,e.driverX??.38,o[0]+.06,c-.02,n,{...x,wheel:[t.edge(r.cowl)-.02,g-.12]})}}function yu(i,e,t,n,s,r,[o,a,c,l],h,u,f=!0){for(let m of f?[1,-1]:[1]){let g=m>0?[0,1]:[1,0];i.grid(Array.from({length:9},(x,d)=>Array.from({length:h+1},(p,_)=>{let y=ft(s,r,d/8),v=ft(t,n,_/h);return[m*(e.side(y,v)+.0018),y,v]})),u,{flip:!(m>0),uv:(x,d)=>[ft(o,c,ft(g[0],g[1],x)),ft(a,l,d)]})}}function Sg(i,e,t,n){let s=t.roofY(-.55),r=Dn(16777215,rn.SIGN,1,.3),o=(g,x,d=r)=>{let[p,_,y,v]=x;i.quad(g,d,[[p,_],[y,_],[y,v],[p,v]])};n<3&&i.box([.06,s+.04,-.05],[.11,.065,.045],nt(14209728,.4),.02,n?0:2);let a=-1.15,c=-.25,l=s+.035,h=s+.36,u=.17,f=.07;if(i.quad([[u,l,c],[u,l,a],[f,h,a],[f,h,c]],_n),i.quad([[0,h,c],[f,h,c],[f,h,a],[0,h,a]].map(g=>g),_n),i.quad([[0,l,c],[u,l,c],[f,h,c],[0,h,c]],_n),i.quad([[u,l,a],[0,l,a],[0,h,a],[f,h,a]],_n),n<2)for(let g of[-.45,-.95])i.box([.12,s+.015,g],[.03,.03,.03],Tn);if(n<2&&e.moulding){let g=e.moulding,x=[e.wheelZ-t.archR-.03,-e.wheelZ+t.archR+.03],d=n?6:16;i.tube(Array.from({length:d+1},(p,_)=>{let y=ft(x[0],x[1],_/d);return[t.side(g,y),g,y]}),[.009,.022],6,Kn)}(i.later??=[]).push(()=>{let x=M=>[ft(u,f,M)+.004,ft(l,h,M)],[d,p]=x(.08),[_,y]=x(.94),v=a+.03,S=c-.03;if(o([[d,p,S],[d,p,v],[_,y,v],[_,y,S]],oi.ad),o([[-d,p,v],[-d,p,S],[-_,y,S],[-_,y,v]],oi.ad),n<3)for(let M of[1,-1]){let R=-.05+M*.0455,C=.135*M;o([[-C,s-.005,R],[C,s-.005,R],[C,s+.09,R],[-C,s+.09,R]],oi.number)}n<2&&yu(i,t,-.46,-1,.61,.82,oi.taxi,n?3:10,Kn)})}function wg(i,e,t,n){let s=t.roofY(-.2)+.075,r=-.2,o=_n,a=Dn(5899528,rn.RED),c=Dn(530522,rn.BLUE),l=Dn(13159632,rn.WHITE,.4);if(i.box([.3,s-.03,r],[.31,.014,.14],o),[l,c,a,c].forEach((h,u)=>i.box([.075+u*.15,s+.012,r],[.071,.032,.13-(u===3?.02:0)],h,n?0:.02,1)),n<2){i.box([.5,s-.055,r],[.02,.02,.05],Tn);let h=e.zFront+.07;i.tube([[.3,.42,h-.06],[.3,.55,h],[.29,.84,h],[.24,.9,h],[0,.9,h]],.022,n?5:8,_n,{up:[1,0,.01]}),i.box([.15,.6,h],[.15,.035,.012],_n),(i.later??=[]).push(()=>{let u=e.doors;yu(i,t,u[0]-.03,u[1]+.02,.69,.92,oi.nypd,n?3:10,Kn),yu(i,t,u[1]-.02,u[2]+.1,.69,.92,oi.courtesy,n?3:10,Kn)})}else(i.later??=[]).push(()=>yu(i,t,e.doors[0],e.doors[2],.69,.92,oi.nypd,3,Kn))}var{PI:dp,abs:fp,max:Sr,cos:Tg,sin:Ag}=Math,Yc={name:"bus",headlight:[.98,.81,5.72],taillight:[1.03,1.25,-6.16],zFront:5.9,zRear:-6.22,wheelRadius:.5,wheelZ:3.6,wheelX:1.12,halfWidth:[[0,1.295]],archFlare:0,wheel:{rim:.29,width:.28,steel:!0},window:[1.24,2.42],doors:[[4.4,5.42],[-2.06,-.98]]},qb=nt(15902976,.12,{metal:.004}),Yb=nt(4889558,.12,{metal:.004}),fa=(i,e=.8,t=.6)=>nt(i,e,{glow:rn.LIT,power:t}),Ig=fa(12172736),Eg=fa(3816770,.9,.4),Rg=fa(2051996,.6),Cg=nt(14266426,.3),Zb=Dn(16054008,rn.WHITE,.7,.5),Kb=nt(1711392,.05,{metal:.004,glow:rn.LIT,power:1});function jb(){let i=Yc,e=(t,n,s)=>{let r=Sr(0,n-1.1),o=1.295-.022*r-.03*Sr(0,.9-n)**1.5,a=s-(i.zFront-.1*r**1.4-.1*t*t-.05*Sr(0,.95-n)),c=i.zRear+.03*r+.03*t*t-s,l=wn(wn(t-o,a,.32),c,.2);return l=wn(l,n-3+.05*t*t,.2),wn(l,.34-n,.05)};return Object.assign(e,{archR:.585,W:()=>1.295,sill:()=>.34,side:(t,n)=>{let s=0,r=1.6;for(let o=0;o<22;o++){let a=(s+r)/2;e(a,t,n)<0?s=a:r=a}return r}})}var or=(i,e,t,n,s=.03)=>Ki([[i,t],[e,t],[e,n],[i,n]],s),$b=[[4.42,5.36],[2.9,4.32],[1.4,2.8],[-.1,1.3],[-1.6,-.2],[-3.1,-1.7],[-4.6,-3.2]],Jb=[[2.9,4.25],[1.4,2.8],[-.1,1.3],[-.9,-.2],[-3.5,-2.16],[-4.6,-3.6]];function Qb(i,e,t){let n=Yc,s=[{n:[26,60],cut:.11,bend:.3,rounds:2},{n:[18,44],cut:.2,bend:.35,rounds:1},{n:[10,26],cut:.4,bend:.5,rounds:1},{n:[5,12],cut:0,bend:.9,rounds:1}][t],r=new aa(i),o=.16;r.sheet(...s.n,(d,p)=>{let _=(d-.5)*dp,y=p<o?p/o-1:p>1-o?(p-1+o)/o:0,v=y*dp/2,S=fp(y)===1?0:Tg(v);return[0,1.6,ft(n.zRear+1.2,n.zFront-1.2,Ln((p-o)/(1-2*o),0,1)),d===0||d===1?0:Tg(_)*S,Ag(_)*S,Ag(v)]}).weld(),r.refine(()=>9,s.rounds,{bend:s.bend,least:.04});let a=_u(r),c=d=>(p,_,y)=>p<.9?1:d(y,_),l=d=>(p,_,y)=>y<4.9?1:d(p,_),h=d=>(p,_,y)=>y>-5.7?1:d(p,_),u=(d,p,_=[0],y=s.cut)=>{y&&a.fine(d,y),a.cut(d,p,_)},[f,m]=n.window;if(u(c(or(-5,e>0?5.42:4.33,f-.05,m+.06,.05)),"band"),u(l(or(-9,1.13,1.02,2.9,.12)),"mask"),u(l(or(-9,1.07,1.16,2.44,.1)),"front",["mask"]),u(h(or(-9,.95,2.12,2.78,.06)),"mask"),t<3&&(e>0?$b:Jb).forEach(([d,p])=>a.cut(c(or(d,p,f,m,.05)),"pane",["band"])),e<0)for(let[d,p]of n.doors){let _=(d+p)/2;if(u(c(or(d,p,.4,2.56,.04)),"door",[0,"band"]),t<3)for(let[y,v]of[[d,_],[_,p]])a.cut(c(or(y+.05,v-.05,.52,2.42,.05)),"pane",["door"]);t<2&&a.cut(c(y=>fp(y-_)-.006),"slit",["door"])}for(let d of[n.wheelZ,-n.wheelZ])u((p,_,y)=>p<.6?1:Math.hypot(_-n.wheelRadius,y-d)-i.archR,d>0?"arch":"arch2");u((d,p,_)=>Sr(p-.66,5-_),"bumper"),u((d,p,_)=>Sr(p-.62,_+5.7),"bumper");let g=(d,p)=>d+Sr(0,n.zFront-.24-p),x=Ki([[.66,.71],[1.24,.75],[1.24,.9],[.7,.86]],.04);if(u((d,p,_)=>_<4.9?1:x(g(d,_),p),"head",[0],s.cut*.6),t<3){if(u(h(or(-9,.86,.72,1.72,.05)),"louvre"),t<2)for(let d=1.62;d>.78;d-=.09)a.cut((p,_)=>_-d-.026,"slat",["louvre"]),a.cut((p,_)=>_-d+.026,"louvre",["slat"]);for(let[d,p,_]of[["brake",1.36,1.5],["turn",1.18,1.32],["tail",1,1.14],["reverse",.82,.96]])u(h(or(.95,1.1,p,_,.03)),d,[0],s.cut*.5)}if(t<3){let d=_=>.36+.86*Ln((_-.4)/4.6,0,1)**1.7,p=[0];a.cut((_,y,v)=>v<.4||v>5.75?1:y-d(v),"gold",p),a.cut((_,y,v)=>v<.4?1:y-d(v)+.1,"sky",["gold"]),a.cut((_,y,v)=>v<.4?1:y-d(v)+.2,"body",["sky"])}if(t<1)for(let d of[2.6,1.3,0,-1.3,-2.6,-4.6])for(let p of[0,"gold","sky","body"])a.cut((_,y,v)=>_<1?1:Sr(fp(v-d)-.003,y-f+.05),"gap",[p]);return a.make()}var eM=i=>{let e=i===0?1:0,n=i<2?{open:.05,m:_n}:{m:Kb};return{0:{m:(s,r,o,a)=>a[1]<-.6?Ns:Kn},body:{m:Kn},gold:{m:qb},sky:{m:Yb},gap:{m:Bc},slit:{m:mu},band:{m:_n},mask:{m:_n},front:n,pane:n,door:{m:_n,sink:.02*e},...Object.fromEntries(["arch","arch2"].map(s=>[s,i<3?{open:.05,m:Kn}:{m:Ns,sink:.2,noWall:!0}])),bumper:{m:Tn},head:{m:i?no:kc,sink:.05*e,wall:Tn},louvre:{m:mu,sink:.05*e},slat:{m:Tn,sink:.012*e},brake:{m:so},tail:{m:gu},turn:{m:ha},reverse:{m:rp}}};function Pg(i){let e=Yc,t=jb(),n=new yi,s=new yi,r=new yi,o=i<2,a=eM(i),c={m:{tint:[0,0,0,.15],finish:[.03,0,0,1]},sink:.008,noWall:!0};for(let l of[1,-1]){let h=n.mark(),u=s.mark(),f=Qb(t,l,i);n.surface(f,a),i<3&&bu(n,e,t,i),i<3&&tM(n,t,l,i),o&&(s.surface(f,{pane:c,front:c,...i?{}:{head:{...c,sink:.001}}}),n.surface(f,Object.fromEntries([0,"body","gold","sky","band","mask","door"].map(m=>[m,{m:Ig,sink:.05,noWall:!0}])),{inside:!0})),l<0&&(n.turnOver(h),s.turnOver(u))}return nM(n,t,i),o&&iM(n,i),ua(r,e.wheelRadius,e.wheel,i),{spec:e,f:t,body:n,glass:o?s:null,wheel:r}}function tM(i,e,t,n){let s=n?1:3;if(i.tube([[1.05,2.5,5.6],[1.24,2.52,5.95],[1.36,2.42,6.02],[1.36,2.2,6.02]],.018,n?4:8,Tn),i.box([1.36,2,6.02],[.11,.2,.06],Tn,.05,s),n<2&&i.quad([[1.45,1.83,5.957],[1.27,1.83,5.957],[1.27,2.17,5.957],[1.45,2.17,5.957]],nt(10134702,.03,{metal:1})),n<1){for(let r of[.8,.98]){let o=5.83-.1*r*r-(r>.9?.05:0);i.lathe([[0,.012],[.035,.008],[.05,0]],16,zc,{at:[r,.81,o],axis:"z"}),i.lathe([[.05,.002],[.062,.02],[.066,.018],[.066,-.01]],16,ci,{at:[r,.81,o],axis:"z"})}i.tube([[.7,.735,5.79],[.9,.75,5.75],[1.06,.76,5.66]],.007,6,io);for(let r of[5.1,.6,-5.4])i.box([e.side(.98,r),.98,r],[.006,.018,.045],r<-3?gu:ha,.005)}if(t<0){let[r,o,a,c]=oi.route,l=2.62,h=.09,u=e.side(l,3.4)+.004;i.quad([[u,l-h,4.25],[u,l-h,2.75],[u,l+h,2.75],[u,l+h,4.25]],Dn(16777215,rn.SIGN),[[a,o],[r,o],[r,c],[a,c]])}}function nM(i,e,t){let n=[3,1,0][t]??0;if(i.box([0,3.09,1.6],[.98,.115,2.7],Kn,.12,n),i.box([0,3.085,-3.9],[.92,.11,1.5],Kn,.1,n),t<2){for(let f of[-3.3,-4.4])i.lathe([[0,0],[.3,0],[.33,-.03]],20,Tn,{at:[0,3.2,f],axis:"y"});for(let f of[-1.6,4.6])i.box([0,3.02,f],[.32,.03,.3],Ni,.02,1)}let[s,r,o,a]=oi.route,c=Dn(16777215,rn.SIGN),l=(f,m,g,x,d)=>{let p=y=>{let v=0,S=x*7;for(let M=0;M<24;M++){let R=(v+S)/2;e(0,y,R)<0?v=R:S=R}return v+x*d},_=(y,v)=>[y*g*x,v,p(v)];i.quad([_(-1,f),_(1,f),_(1,m),_(-1,m)],c,[[s,r],[o,r],[o,a],[s,a]])};if(l(2.52,2.8,.88,1,.012),t<3&&l(2.36,2.56,.55,-1,.012),t>1)return;let h=t?5:8,u=.72;i.box([0,1.72,5.86],[.012,.62,.012],_n);for(let f of[1,-1])i.tube([[f*.5,1.12,5.92],[f*.2,1.5,5.89],[f*.12,2,5.83]],.011,h,Tn),i.tube([[f*.3,u-.12,5.86],[f*.32,u-.1,6.02],[f*.34,u+.62,6.06],[0,u+.64,6.06]],.017,h,Ni,{up:[1,0,.01]}),i.tube([[f*.16,u-.06,6.03],[f*.16,u+.62,6.06]],.011,h,Ni,{up:[1,0,0]});i.tube([[-.8,u-.02,6.04],[.8,u-.02,6.04]],.02,h,Ni),i.tube([[-.8,u+.2,6.06],[.8,u+.2,6.06]],.014,h,Ni),Xc(i,e,.5,-1,-5,oi.plate1)}function iM(i,e){let n=e?0:2;i.quad([[-1.2,.42,5.6],[1.2,.42,5.6],[1.2,.42,-2.3],[-1.2,.42,-2.3]],Eg),i.box([0,.55,-4.2],[1.2,.2,1.9],Eg);for(let c of[1,-1]){i.quad([[c*.62+.09,2.86,5],[c*.62-.09,2.86,5],[c*.62-.09,2.86,-5.6],[c*.62+.09,2.86,-5.6]].reverse(),Zb);for(let l of[3.6,-3.6])i.lathe([[.02,c*.78],[.68,c*.78],[.68,c*1.24]],e?8:16,Ig,{at:[0,.5,l],from:-.1,arc:dp+.2,flip:c>0});i.tube([[c*.5,2.15,4.2],[c*.5,2.15,-5]],.018,e?4:7,Cg);for(let l=3.6;l>-5;l-=1.45)i.tube([[c*.5,.42,l],[c*.5,2.8,l]],.018,e?4:7,Cg);for(let l=2.5;l>-5.3;l-=.76){if(c<0&&l<-.7&&l>-2.3)continue;let h=l<-2.4?.42+.78:.42+.42;for(let u of[.72,1.06]){i.box([c*u,h,l],[.16,.035,.2],Rg,.03,n);let f=i.mark();i.box([c*u,h+.32,l-.21],[.16,.3,.03],Rg,.028,n),ao(i,f,-.12,h,l-.2)}e||i.box([c*.9,h-.2,l],[.03,.17,.12],Ni)}}let s=[[.72,1.7,0],[-1.06,.98,1],[1.06,-.54,2],[-.72,-3.58,3],[.72,-2.82,4],[1.06,.98,5]],r=[4017254,8007477,2961462,9080726,4942671,13214314],o=[11106394,13803907,6964272,12618342,9198143,14726296],a=([c,l,h],u)=>qc(i,c,l,l<-2.4?1.2:.84,Sr(e,1),{shirt:fa(r[h],.9,.5),skin:fa(o[h],.6,.5),hair:nt(1511951,.9),drives:u,wheel:[1.32,4.95]});for(let c of s.slice(1))a(c,!1);a([.72,4.42,0],!0),i.box([.72,.95,4.45],[.24,.05,.24],Tn,.04,n),i.box([.72,1.3,4.22],[.23,.36,.05],Tn,.04,n),i.box([.72,1.15,4],[.46,.72,.02],_n),i.box([.6,.95,5.45],[.62,.22,.24],Tn,.08,n),up(i,.72,1.3,5.02,e),i.box([-.35,.92,4.9],[.09,.5,.1],fa(10133155),.03,n)}var{PAINT:Mi,GAP:Mu,PLASTIC:fs,UNDER:pp,GLOSS:da,CHROME:mp,SATIN:sM,BOWL:Lg,DARK_GLASS:rM,RUN:oM,TAIL:wr,LENS:aM,TAIL_BAR:Dg,BRAKE:Ng,AMBER:cM,REVERSE:lM}=ap;function hM(i,e){let t=e<2,n=e===0?1:0,s=i.front,r=s.grille??{},o=r.dark?da:mp,a={0:{m:Mi},under:{m:pp},bumperF:{m:Mi},bumperR:{m:Mi},hood:{m:Mi},lid:{m:Mi},lid2:{m:Mi},fuel:{m:Mi},gap:{m:Bc},frame:{m:da,sink:.002*n},frit:{m:da,sink:.004*n},frit2:{m:da,sink:.004*n},arch:{open:.035,m:pp,wall:Mi},arch2:{open:.035,m:pp,wall:Mi},clad:{m:fs},bumper:{m:i.chrome?mp:fs},bumper2:{m:fs},head:{m:e?no:Lg,sink:.05*n,wall:fs},...i.rear.shelf?{bezel:{m:Mu,sink:.004*n,wall:Mi},tail:{m:Dg,sink:.001*n},lens:{m:aM,sink:.007*n,wall:wr},rib:{m:wr,sink:.007*n,wall:wr}}:{tail:{m:wr,sink:.003*n,wall:Mu},lens:{m:Dg,sink:.006*n,wall:wr}},brake:{m:Ng,sink:.006*n,wall:wr},turn:{m:i.rear.lamp.turn==="amber"?cM:Ng,sink:.006*n,wall:wr},reverse:{m:lM,sink:.006*n,wall:wr},grilleFrame:{m:r.blackFrame?da:mp},grille:{m:Mu,sink:.05*n,wall:fs},bar:{m:o,sink:.012*n},intake:{m:Mu,sink:.05*n,wall:fs},fog:{m:e?oM:Lg,sink:.03*n,wall:fs},bed:{open:i.bed?.[3]??.1,m:fs},valance:{m:fs,sink:.012*n},press:{m:Mi,sink:.014*n},well:{m:i.bed?fs:Mi,sink:.02*n},skid:{m:sM},applique:{m:da,sink:.004*n}};for(let c=0;c<4;c++){a[`door${c}`]={m:Mi};for(let l of[`side${c}`,"front","back"])a[l]=t?{open:.036,m:la}:{m:rM}}if(t&&i.blindFrom)for(let c=i.blindFrom;c<4;c++)a[`side${c}`]={m:Mi};return a}var gp={tint:[0,0,0,0],finish:[.03,0,0,1]},uM={tint:[0,0,0,1],finish:[.03,0,0,1]},Su=new Map,xp=new Map,Ug=(i,e)=>(xp.has(i)||xp.set(i,e()),xp.get(i));for(let i of Object.values(bi)){let e=Vc(i),t=({inner:[n,s,r],outer:[o,a,c]},l,h,u)=>Gc(i,e,l,n+(Math.min(o,h)-n)*u,(s+r+(a+c-s-r)*u)/2);i.headlight=t(i.front.lamp,1,1.05,(i.front.lamp.projectors??[.4]).at(-1)),i.taillight=t(i.rear.lamp,-1,1,.5)}bi.bus=Yc;function fM(i,e,{driver:t=!0}={}){let n=`${i}${e}${t}`;if(Su.has(n))return Su.get(n);if(i==="bus"){let u=Pg(e);return Su.set(n,u),u}let s=bi[i],r=Vc(s),o=new yi,a=new yi,c=new yi,l=e<3&&Ug(`${s.skin}${e}`,()=>vu(s,r,e).skin);if(l?o.surface(l,hM(s,e)):vg(o,s,r),e<2){let u=s.cabin,f=Ug(`${s.skin}lining`,()=>{let{skin:g}=vu(s,r,1,!0),x=[[],[]];return g.R.forEach((d,p)=>{let _=[0,1,2].reduce((v,S)=>v+g.P[g.T[p*3+S]*3+2]/3,0),y=[0,1,2].reduce((v,S)=>v+g.P[g.T[p*3+S]*3+1]/3,0);_>u.cowl-.05&&y<r.edge(_)+.03||_<(s.liftgate?s.zRear:u.deck)||y<r.sill(_)+.05||(x[0].push(...g.T.slice(p*3,p*3+3)),x[1].push(d))}),[g.T,g.R]=x,g}),m=(g,x,d)=>x>r.edge(Ln(d,u.deck,u.cowl))+.05?hp:oo;o.surface(f,{0:{m,sink:.035,noWall:!0}},{inside:!0}),a.surface(l,{...Object.fromEntries(["front","side0",...s.privacyGlass?[]:["side1","side2","back"]].map(g=>[g,{m:gp,sink:.006,noWall:!0}])),...s.privacyGlass?Object.fromEntries(["side1","side2","back"].map(g=>[g,{m:uM,sink:.006,noWall:!0}])):{},...e===0?{head:{m:gp,sink:.001,noWall:!0},fog:{m:gp,sink:.001,noWall:!0}}:{}})}if(l&&bu(o,s,r,e),s.bed){let[u,f,m,g]=s.bed,x=r.edge(-2)-g+.03;o.quad([[0,x,f],[u+.1,x,f],[u+.1,x,m],[0,x,m]],fs)}yg(o,s,r,e),s.sign&&Sg(o,s,r,e),s.police&&wg(o,s,r,e),o.mirror([0,0]),a.mirror([0,0]);for(let u of o.later??[])u();bg(o,s,r,e),e<2&&(Mg(o,s,r,e,{driver:t}),Xc(o,r,s.plates[0],1,s.zFront-.8,oi[i==="taxi"?"plateTaxi":"plate0"]),Xc(o,r,s.plates[1],-1,s.zRear+.8,oi[i==="taxi"?"plateTaxi":"plate0"],e||!s.rear.shelf?0:.018)),ua(c,s.wheelRadius,s.wheel,e);let h={spec:s,f:r,body:o,glass:a.triangles?a:null,wheel:c};return Su.set(n,h),h}function co(i){let e=i.reduce((h,[u])=>h+u.position.length/3,0),t=new Float32Array(e*3),n=new Int8Array(e*4),s=new Uint8Array(e*4),r=new Uint8Array(e*4),o=new Uint16Array(e*2),a=new(e>65535?Uint32Array:Uint16Array)(i.reduce((h,[u])=>h+u.index.length,0)),c=0,l=0;for(let[h,{wheel:u=0,x:f=0,y:m=0,z:g=0,turned:x=!1}={}]of i){let d=x?-1:1;for(let p of h.index)a[l++]=p+c;for(let p=0;p<h.position.length/3;p++,c++){t[c*3]=h.position[p*3]*d+f,t[c*3+1]=h.position[p*3+1]+m,t[c*3+2]=h.position[p*3+2]*d+g,n[c*4]=Math.round(h.normal[p*3]*127*d),n[c*4+1]=Math.round(h.normal[p*3+1]*127),n[c*4+2]=Math.round(h.normal[p*3+2]*127*d),n[c*4+3]=u*127;for(let _=0;_<3;_++)s[c*4+_]=Math.round(Math.sqrt(h.tint[p*4+_])*255);s[c*4+3]=Math.round(h.tint[p*4+3]*255);for(let _=0;_<4;_++)r[c*4+_]=Math.round(h.finish[p*4+_]*255);o[c*2]=h.uv[p*2]*65535,o[c*2+1]=h.uv[p*2+1]*65535}}return{position:t,normal:n,tint:s,finish:r,uv:o,index:a}}function wu(i,e,t){let{body:n,glass:s,wheel:r,spec:o}=fM(i,e,{driver:t!=="body"});if(t==="glass")return s&&co([[s]]);if(t==="body")return co([[n]]);if(t!=="whole")return co([[r,{turned:t==="right"}]]);let a=[[n]];for(let c of[1,-1])for(let l of[1,-1])a.push([r,{turned:c<0,x:c*o.wheelX,y:o.wheelRadius,z:l*o.wheelZ,wheel:l}]);return co(a)}var Tu=class extends mc{constructor(e){super(e),this.type=Ii}parse(e){let o=function(C,w){switch(C){case 1:throw new Error("THREE.RGBELoader: Read Error: "+(w||""));case 2:throw new Error("THREE.RGBELoader: Write Error: "+(w||""));case 3:throw new Error("THREE.RGBELoader: Bad File Format: "+(w||""));default:case 4:throw new Error("THREE.RGBELoader: Memory Error: "+(w||""))}},u=function(C,w,b){w=w||1024;let F=C.pos,L=-1,B=0,Y="",k=String.fromCharCode.apply(null,new Uint16Array(C.subarray(F,F+128)));for(;0>(L=k.indexOf(`
`))&&B<w&&F<C.byteLength;)Y+=k,B+=k.length,F+=128,k+=String.fromCharCode.apply(null,new Uint16Array(C.subarray(F,F+128)));return-1<L?(b!==!1&&(C.pos+=B+L+1),Y+k.slice(0,L)):!1},f=function(C){let w=/^#\?(\S+)/,b=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,P=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,F=/^\s*FORMAT=(\S+)\s*$/,L=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,B={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},Y,k;for((C.pos>=C.byteLength||!(Y=u(C)))&&o(1,"no header found"),(k=Y.match(w))||o(3,"bad initial token"),B.valid|=1,B.programtype=k[1],B.string+=Y+`
`;Y=u(C),Y!==!1;){if(B.string+=Y+`
`,Y.charAt(0)==="#"){B.comments+=Y+`
`;continue}if((k=Y.match(b))&&(B.gamma=parseFloat(k[1])),(k=Y.match(P))&&(B.exposure=parseFloat(k[1])),(k=Y.match(F))&&(B.valid|=2,B.format=k[1]),(k=Y.match(L))&&(B.valid|=4,B.height=parseInt(k[1],10),B.width=parseInt(k[2],10)),B.valid&2&&B.valid&4)break}return B.valid&2||o(3,"missing format specifier"),B.valid&4||o(3,"missing image size specifier"),B},m=function(C,w,b){let P=w;if(P<8||P>32767||C[0]!==2||C[1]!==2||C[2]&128)return new Uint8Array(C);P!==(C[2]<<8|C[3])&&o(3,"wrong scanline width");let F=new Uint8Array(4*w*b);F.length||o(4,"unable to allocate buffer space");let L=0,B=0,Y=4*P,k=new Uint8Array(4),ne=new Uint8Array(Y),Z=b;for(;Z>0&&B<C.byteLength;){B+4>C.byteLength&&o(1),k[0]=C[B++],k[1]=C[B++],k[2]=C[B++],k[3]=C[B++],(k[0]!=2||k[1]!=2||(k[2]<<8|k[3])!=P)&&o(3,"bad rgbe scanline format");let pe=0,J;for(;pe<Y&&B<C.byteLength;){J=C[B++];let Me=J>128;if(Me&&(J-=128),(J===0||pe+J>Y)&&o(3,"bad scanline data"),Me){let Be=C[B++];for(let le=0;le<J;le++)ne[pe++]=Be}else ne.set(C.subarray(B,B+J),pe),pe+=J,B+=J}let he=P;for(let Me=0;Me<he;Me++){let Be=0;F[L]=ne[Me+Be],Be+=P,F[L+1]=ne[Me+Be],Be+=P,F[L+2]=ne[Me+Be],Be+=P,F[L+3]=ne[Me+Be],L+=4}Z--}return F},g=function(C,w,b,P){let F=C[w+3],L=Math.pow(2,F-128)/255;b[P+0]=C[w+0]*L,b[P+1]=C[w+1]*L,b[P+2]=C[w+2]*L,b[P+3]=1},x=function(C,w,b,P){let F=C[w+3],L=Math.pow(2,F-128)/255;b[P+0]=yr.toHalfFloat(Math.min(C[w+0]*L,65504)),b[P+1]=yr.toHalfFloat(Math.min(C[w+1]*L,65504)),b[P+2]=yr.toHalfFloat(Math.min(C[w+2]*L,65504)),b[P+3]=yr.toHalfFloat(1)},d=new Uint8Array(e);d.pos=0;let p=f(d),_=p.width,y=p.height,v=m(d.subarray(d.pos),_,y),S,M,R;switch(this.type){case Zn:R=v.length/4;let C=new Float32Array(R*4);for(let b=0;b<R;b++)g(v,b*4,C,b*4);S=C,M=Zn;break;case Ii:R=v.length/4;let w=new Uint16Array(R*4);for(let b=0;b<R;b++)x(v,b*4,w,b*4);S=w,M=Ii;break;default:throw new Error("THREE.RGBELoader: Unsupported type: "+this.type)}return{width:_,height:y,data:S,header:p.string,gamma:p.gamma,exposure:p.exposure,type:M}}setDataType(e){return this.type=e,this}load(e,t,n,s){function r(o,a){switch(o.type){case Zn:case Ii:o.colorSpace=On,o.minFilter=xn,o.magFilter=xn,o.generateMipmaps=!1,o.flipY=!0;break}t&&t(o,a)}return super.load(e,r,n,s)}};var dM=new tr(-1,1,1,-1,0,1),_p=class extends kt{constructor(){super(),this.setAttribute("position",new St([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new St([0,2,0,0,2,0],2))}},pM=new _p,Au=class{constructor(e){this._mesh=new Jt(pM,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,dM)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Fg=-160*Math.PI/180,vp=12.835*Math.PI/180,mM=(49.488+160)/360,pa=new X(Math.cos(vp)*Math.cos(Fg),Math.sin(vp),Math.cos(vp)*Math.sin(Fg)),Bg=[4.2,3.76,2.43],yp=`
uniform sampler2D skyBase,skyDetail;
vec2 skyAt(vec3 d){return vec2(fract(atan(d.z,d.x)*.15915494+${(mM+.5).toFixed(6)}),.5-asin(clamp(d.y,-1.,1.))*.31830989);}
vec3 horizon(vec3 d){float u=skyAt(d).x;return .5*(textureLod(skyBase,vec2(u,.474),0.).rgb+textureLod(skyBase,vec2(u,.489),0.).rgb);}
vec3 skyColor(vec3 d){
 vec2 q=skyAt(d);q.y=min(q.y,.5);
 vec3 k=textureLod(skyDetail,vec2(q.x,q.y*${(2048/1040).toFixed(6)}),0.).rgb;
 return textureLod(skyBase,q,0.).rgb*k*k*4.;
}`,gM="in vec3 position;in vec2 uv;out vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}",Zc="precision highp float;precision highp int;precision highp sampler2D;in vec2 at;out vec4 color;",kg=`
uniform vec4 lens; // tangent of the half angles, near, far
float metres(float d){return 2.*lens.z*lens.w/(lens.w+lens.z-(d*2.-1.)*(lens.w-lens.z));}
float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`,xM=Zc+kg+`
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
}`,_M=Zc+kg+yp+`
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
}`,vM=Zc+`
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
}`,yM=Zc+`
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
}`,Og=(i,e)=>{let t=1,n=0;for(;i>0;)t/=e,n+=t*(i%e),i=Math.floor(i/e);return n};function bM(){let i="shadowmap_pars_fragment",e="#elif defined( SHADOWMAP_TYPE_PCF_SOFT )",t=xt[i],n=t.indexOf(e),s=t.indexOf("#elif defined( SHADOWMAP_TYPE_VSM )",n);n>0&&s>n&&(xt[i]=t.slice(0,n+e.length)+`
			float turn=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy+shadowRadius*5.588238,vec2(.06711056,.00583715))));shadow=0.;
			for(int i=0;i<6;i++){float q=turn+float(i)*2.3999632;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(q),sin(q))*sqrt((float(i)+.5)/6.)*1.75/shadowMapSize,shadowCoord.z);}
			shadow/=6.;
		`+t.slice(s));let r="shadowmap_pars_fragment",o="return mix( 1.0, shadow, shadowIntensity );";xt[r].includes(o)&&(xt[r]=xt[r].replace(o,`vec2 rim = abs( shadowCoord.xy - .5 ) * 2.;
		return mix( 1.0, shadow, shadowIntensity * ( 1. - smoothstep( .82, 1., max( rim.x, rim.y ) ) ) );`))}async function zg({r:i,s:e,cam:t,sun:n}){let s=i.getContext(),r=s.getExtension("EXT_disjoint_timer_query_webgl2"),[o,a]=await Promise.all([new Tu().loadAsync("photo/sky-base.hdr"),new hs().loadAsync("photo/sky-detail.jpg")]);o.flipY=a.flipY=!1,o.wrapS=a.wrapS=pi,a.generateMipmaps=!1,a.minFilter=xn,a.colorSpace=Li,o.needsUpdate=a.needsUpdate=!0;let c={skyBase:{value:o},skyDetail:{value:a}},l=`vec3 around(vec3 e){
   vec3 up=textureLod(skyBase,skyAt(vec3(e.x,max(e.y,.02),e.z)),0.).rgb;
   vec3 down=mix(vec3(.105,.092,.066),vec3(.035,.06,.066),smoothstep(-.1,.5,-e.x));
   return mix(down,up,smoothstep(-.06,.02,e.y));}`;function h(Le){let at=new mi(96,48,{type:Zn,depthBuffer:!1,minFilter:yn,magFilter:yn}),on=Le(Zc+yp+l+"void main(){float a=at.x*6.2831853,b=at.y*3.1415927;color=vec4(around(vec3(sin(b)*cos(a),cos(b),sin(b)*sin(a))),1.);}",c),hn=new Float32Array(4608*4);i.setRenderTarget(at),on.quad.render(i),i.readRenderTargetPixels(at,0,0,96,48,hn),i.setRenderTarget(null),at.dispose(),on.quad.dispose();let lt=Array.from({length:9},()=>[0,0,0]);for(let fi=0;fi<48;fi++)for(let Ai=0;Ai<96;Ai++){let Oi=(fi+.5)/48*Math.PI,Fs=(Ai+.5)/96*Math.PI*2,es=Math.sin(Oi)*Math.cos(Fs),gs=Math.cos(Oi),xs=Math.sin(Oi)*Math.sin(Fs),va=Math.sin(Oi)*Math.PI/48*2*Math.PI/96,D=[.282095,.488603*gs,.488603*xs,.488603*es,1.092548*es*gs,1.092548*gs*xs,.315392*(3*xs*xs-1),1.092548*es*xs,.546274*(es*es-gs*gs)];for(let re=0;re<9;re++)for(let xe=0;xe<3;xe++)lt[re][xe]+=hn[(fi*96+Ai)*4+xe]*D[re]*va}let Dt=(fi,Ai)=>`vec3(${lt[fi].map(Oi=>(Oi*Ai).toFixed(6)).join()})`,Qt="envmap_physical_pars_fragment",vt=`#ifdef USE_ENVMAP
   vec3 skyGlow(vec3 n){return max(${Dt(0,.886227)}+${Dt(1,1.023328)}*n.y+${Dt(2,1.023328)}*n.z+${Dt(3,1.023328)}*n.x+${Dt(4,.858086)}*n.x*n.y+${Dt(5,.858086)}*n.y*n.z+${Dt(6,1)}*(.743125*n.z*n.z-.247708)+${Dt(7,.858086)}*n.x*n.z+${Dt(8,.429043)}*(n.x*n.x-n.y*n.y),vec3(0.));}
`,dn="vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );",ni="vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );",Jn=xt[Qt];!Jn.includes(dn)||!Jn.includes(ni)||Jn.includes("skyGlow")||(xt[Qt]=Jn.replace("#ifdef USE_ENVMAP",vt).replace(dn,"vec4 envMapColor=vec4(skyGlow(worldNormal)*RECIPROCAL_PI,1.);").replace(ni,`float dull=smoothstep(.58,.7,roughness);vec4 envMapColor=vec4(0.);
   if(dull<1.)envMapColor=textureCubeUV(envMap,envMapRotation*reflectVec,roughness);if(dull>0.)envMapColor=mix(envMapColor,vec4(skyGlow(reflectVec)*RECIPROCAL_PI,1.),dull);`))}let u=new Or,f=new Jt(new br(10,48,24),new gi({side:jn,depthWrite:!1,uniforms:c,vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 d;"+yp+l+"void main(){gl_FragColor=vec4(around(normalize(d)),1.);}"}));u.add(f);let m=new ta(i),g=m.fromScene(u,0,1,30).texture;m.dispose(),f.geometry.dispose(),f.material.dispose(),e.environment=g,e.environmentIntensity=1,e.background=null,e.fog=null;let x=Math.max(...Bg);n.color.setRGB(...Bg.map(Le=>Le/x)),n.intensity=x,i.toneMapping=us,i.info.autoReset=!1;let d=(Le,Ge)=>({quad:new Au(new uc({glslVersion:Ic,vertexShader:gM,fragmentShader:Le,uniforms:Ge,depthTest:!1,depthWrite:!1})),u:Ge});h(d);let p={value:new Gt},_={value:0},y=Le=>({value:Le}),v=()=>y(new Xe),S=()=>y(new X),M=()=>y(new st),R=d(xM,{lens:p,frame:_,depthMap:y(null),size:v()}),C=d(_M,{...c,lens:p,scene:y(null),depthMap:y(null),shade:y(null),half_:v(),right:S(),up:S(),ahead:S(),sun:y(pa),eye:y(2),density:y(.00118)}),w=d(vM,{frame:_,now:y(null),past:y(null),depthMap:y(null),size:v(),outSize:v(),jitter:v(),back:M(),ago:M(),inside:M(),outside:M(),boxA:S(),boxB:S(),fresh:y(1),body:y(0)}),b=d(yM,{photo:y(null),step_:v(),frame:_,sharp:y(.16),toneMappingExposure:y(2.5)}),P=(Le,Ge,dt={})=>new mi(Le,Ge,{type:Ii,depthBuffer:!1,minFilter:xn,magFilter:xn,generateMipmaps:!1,...dt}),F=!0,L,B,Y,k=[],ne=0,Z=0,pe=0,J=0,he=1,Me=0,Be=Le=>(F&&(Le.texture.internalFormat="R11F_G11F_B10F"),Le),le=()=>F?{format:Mc}:{},Te=()=>{L?.depthTexture?.dispose();for(let Le of[L,B,Y])Le?.dispose()};function Ae(){Te(),pe=Math.max(2,Math.round(ne*he)),J=Math.max(2,Math.round(Z*he)),L=Be(P(pe,J,{...le(),depthBuffer:!0,depthTexture:new zr(pe,J,Is)})),B=P(Math.ceil(pe/2),Math.ceil(J/2),{format:Sc,minFilter:yn,magFilter:yn}),Y=Be(P(pe,J,le())),R.u.size.value.set(pe,J),C.u.half_.value.set(B.width,B.height),w.u.size.value.set(pe,J),R.u.depthMap.value=C.u.depthMap.value=w.u.depthMap.value=L.depthTexture,C.u.scene.value=L.texture,C.u.shade.value=B.texture,w.u.now.value=Y.texture}function Ee(){let Le=i.getDrawingBufferSize(new Xe);if(!(Le.x===ne&&Le.y===Z)){ne=Le.x,Z=Le.y;for(let Ge of k)Ge.dispose();k=[0,1].map(()=>{let Ge=P(ne,Z,{type:"UNSIGNED_INT_2_10_10_10_REV"});return Ge.texture.internalFormat="RGB10_A2",Ge}),w.u.outSize.value.set(ne,Z),b.u.step_.value.set(1/ne,1/Z),w.u.fresh.value=1,Ae()}}let ke=58;i.shadowMap.type=Xo,n.shadow.mapSize.set(2048,2048),Object.assign(n.shadow.camera,{left:-ke,right:ke,top:ke*.62,bottom:-ke*.62,near:1,far:330}),n.shadow.normalBias=.045,n.shadow.bias=-3e-4,n.shadow.camera.updateProjectionMatrix();let Je=new X().crossVectors(new X(0,1,0),pa).normalize(),He=new X().crossVectors(pa,Je),N=2048,q=32,G=new Uint8Array(q*q),A=new X,ue=new st,H={x:1e9,z:0,yaw:0,time:0},K=[],W=!0,ve=null;function $(Le,Ge){let dt=Le.x-n.target.position.x,at=Le.y-n.target.position.y,on=Le.z-n.target.position.z,hn=(dt*Je.x+at*Je.y+on*Je.z)/ke*.5+.5,lt=(dt*He.x+at*He.y+on*He.z)/(ke*.62)*.5+.5,Dt=Ge/ke*.5,Qt=Dt/.62,vt=ni=>Math.max(0,Math.floor(ni*q)),dn=ni=>Math.min(q-1,Math.floor(ni*q));for(let ni=vt(lt-Qt);ni<=dn(lt+Qt);ni++)for(let Jn=vt(hn-Dt);Jn<=dn(hn+Dt);Jn++)G[ni*q+Jn]=1}function I(){for(let Le of K){if(!Le.visible)continue;if(!Le.isInstancedMesh){$(Le.position,Le.userData.reach||(Le.userData.reach=new An().setFromObject(Le).getSize(A).length()*.5+1.5));continue}let Ge=Le.instanceMatrix.array;for(let dt=0;dt<Le.count;dt++){let at=dt*16;A.set(Ge[at+12],Ge[at+13],Ge[at+14]),$(A,.1+.5*(Math.hypot(Ge[at],Ge[at+1],Ge[at+2])+Math.hypot(Ge[at+4],Ge[at+5],Ge[at+6])+Math.hypot(Ge[at+8],Ge[at+9],Ge[at+10])))}}}let T=i.shadowMap.render.bind(i.shadowMap),z=(Le,Ge)=>{let dt=e.children.filter(at=>at.visible&&K.includes(at)!==Le);for(let at of dt)at.visible=!1;try{Ge()}finally{for(let at of dt)at.visible=!0}};function ee(Le,Ge,dt){let at=lt=>i.properties.get(lt).__webglFramebuffer,on=N/q;i.state.bindFramebuffer(s.READ_FRAMEBUFFER,at(Le)),i.state.bindFramebuffer(s.DRAW_FRAMEBUFFER,at(Ge));let hn=(lt,Dt,Qt,vt)=>s.blitFramebuffer(lt,Dt,Qt,vt,lt,Dt,Qt,vt,s.COLOR_BUFFER_BIT|s.DEPTH_BUFFER_BIT,s.NEAREST);if(dt)hn(0,0,N,N);else for(let lt=0;lt<q;lt++)for(let Dt=0;Dt<q;Dt++){if(!G[lt*q+Dt])continue;let Qt=Dt;for(;Qt<q&&G[lt*q+Qt];)Qt++;hn(Dt*on,lt*on,Qt*on,(lt+1)*on),Dt=Qt}i.state.bindFramebuffer(s.READ_FRAMEBUFFER,null)}i.shadowMap.render=(Le,Ge,dt)=>{if(!(!i.shadowMap.enabled||!Le.length)){dt.layers.enable(1);try{oe(Le,Ge,dt)}finally{dt.layers.disable(1)}}};let oe=(Le,Ge,dt)=>{let at=i.clear,on=()=>n.shadow.map;if(W||!on()){z(!1,()=>T(Le,Ge,dt)),ve||(ve=new mi(N,N,{minFilter:yn,magFilter:yn}),i.initRenderTarget(ve));let hn=i.getRenderTarget();ee(on(),ve,!0),i.setRenderTarget(hn),W=!1}else{let hn=i.getRenderTarget();ee(ve,on(),!1),i.setRenderTarget(hn)}G.fill(0),I(),i.clear=()=>{};try{z(!0,()=>T(Le,Ge,dt))}finally{i.clear=at}};function ie(Le,Ge,dt){let at=performance.now();if(Math.hypot(Le-H.x,Ge-H.z)<5&&Math.abs(dt-H.yaw)<.12&&at-H.time<500)return;Object.assign(H,{x:Le,z:Ge,yaw:dt,time:at}),W=!0;let on=new X(Le-Math.sin(dt)*34,0,Ge-Math.cos(dt)*34),hn=ke*2/2048,lt=on.dot(Je),Dt=on.dot(He);on.addScaledVector(Je,Math.round(lt/hn)*hn-lt).addScaledVector(He,Math.round(Dt/hn)*hn-Dt),n.target.position.copy(on),n.position.copy(on).addScaledVector(pa,170)}let fe=new st,ye=new st,te=new st,me=new st,ce=new st,Re=new st,Ze=new je(0),We=!1,ze=[],et=0,tt=0,bt=0,j=0,Ue=null,ge="all",Se=Le=>{ge===Le&&r&&ze.length<6&&(Ue=s.createQuery(),s.beginQuery(r.TIME_ELAPSED_EXT,Ue))},Pe=Le=>{ge===Le&&Ue&&(s.endQuery(r.TIME_ELAPSED_EXT),ze.push(Ue),Ue=null)};function Oe(Le){Ee(),i.info.reset(),Me++,_.value=Me%1024,n.shadow.radius=Me%64,Se("all"),t.updateMatrixWorld(),fe.copy(t.projectionMatrix),ye.copy(t.matrixWorldInverse);let Ge=Me%16+1,dt=Og(Ge,2)-.5,at=Og(Ge,3)-.5,on=t.projectionMatrix.elements;on[8]-=2*dt/pe,on[9]-=2*at/J,t.projectionMatrixInverse.copy(t.projectionMatrix).invert();let hn=Math.tan(t.fov*Math.PI/360);p.value.set(hn*t.aspect,hn,t.near,t.far),i.setClearColor(Ze,1),i.setRenderTarget(L),Se("scene"),i.render(e,t),Pe("scene"),t.projectionMatrix.copy(fe),t.projectionMatrixInverse.copy(fe).invert(),i.setRenderTarget(B),Se("ao"),R.quad.render(i),Pe("ao");let lt=t.matrixWorld.elements,Dt=C.u;Dt.right.value.set(lt[0],lt[1],lt[2]),Dt.up.value.set(lt[4],lt[5],lt[6]),Dt.ahead.value.set(-lt[8],-lt[9],-lt[10]),Dt.eye.value=lt[13],i.setRenderTarget(Y),Se("mix"),C.quad.render(i),Pe("mix");let Qt=w.u;for(me.makeTranslation(lt[12],lt[13],lt[14]),Qt.back.value.copy(fe).multiply(ye).multiply(me).invert(),Qt.ago.value.copy(We?te:fe.clone().multiply(ye)).multiply(me),Qt.jitter.value.set(dt,at),Qt.body.value=Le?1:0,Le&&(Le.object.updateMatrixWorld(),ce.copy(Le.object.matrixWorld),Qt.inside.value.copy(ce).invert().multiply(me),Qt.outside.value.makeTranslation(-lt[12],-lt[13],-lt[14]).multiply(We?Re:ce),Qt.boxA.value.copy(Le.min),Qt.boxB.value.copy(Le.max),Re.copy(ce)),Qt.past.value=k[0].texture,i.setRenderTarget(k[1]),Se("taa"),w.quad.render(i),Pe("taa"),Qt.fresh.value=0,k.reverse(),te.copy(fe).multiply(ye),We=!0,b.u.photo.value=k[0].texture,i.setRenderTarget(null),Se("film"),b.quad.render(i),Pe("film"),Pe("all");ze.length&&s.getQueryParameter(ze[0],s.QUERY_RESULT_AVAILABLE);){let vt=ze.shift();if(!s.getParameter(r.GPU_DISJOINT_EXT)){let dn=s.getQueryParameter(vt,s.QUERY_RESULT)/1e6;et+=(dn-et)*.06}s.deleteQuery(vt)}}function ct(Le){tt=Le<56?tt+1:0,bt=Le>=58&&(!et||et<11)?bt+1:0,j=Math.max(0,j-1),tt>=2&&he>.56?(he=Math.max(.55,he-.09),tt=0,j=20,Ae()):bt>=4&&he<1&&!j&&(he=Math.min(1,he+.06),bt=0,Ae())}bM();async function Ht(){Ee(),i.debug.checkShaderErrors=!1,i.setRenderTarget(L);let Le=i.compileAsync(e,t);i.setRenderTarget(null),await Le}return{warm:Ht,render:Oe,aim:ie,pace:ct,set movers(Le){K=Le},set watch(Le){ge=Le,et=0},reset(){w.u.fresh.value=1,We=!1},setScale(Le){he=Le,Ae()},get scale(){return he},get gpu(){return et},passes:{ao:R,mixed:C,taa:w,film:b},set light(Le){F=Le,Ae()},uniforms:{film:b.u,mixed:C.u,taa:w.u}}}var Hg=["sedan","suv","minivan","van","bus"],li=5,Wg=i=>{if(i===li)return[.205,.98];let e=bi[Hg[i]];return[e.wheelRadius,e.wheelZ]},{sin:Kc,cos:Vg,abs:cr,sign:MM,pow:ar,PI:Eu}=Math,Gg=i=>[16,8,0].map(e=>{let t=(i>>e&255)/255;return Math.round(255*Math.sqrt(t<=.04045?t/12.92:((t+.055)/1.055)**2.4))});function SM(i){let e=new yi,t=i>1?1:3,n=i>1?8:14,s=nt(16777215,.1,{paint:1,metal:.004}),r=nt(723724,.9),o=nt(1052689,.8),a=nt(1447706,.78),c=nt(9409689,.32,{metal:1}),l=nt(13949148,.14,{metal:1}),h=nt(14263850,.3),u=nt(2759191,.6),f=nt(3947840,.7),m=nt(460809,.07,{metal:.004}),g=(L,B)=>nt(L,.1,{metal:.004,glow:B}),x=[[.34,.17,.9],[.42,.26,1],[.52,.35,1.06],[.64,.43,1.075],[.76,.485,1.05],[.87,.52,1],[.95,.535,.95],[.985,.53,.915]],d=i>1?10:22,p=L=>x.map(([B,Y,k])=>Array.from({length:d+1},(ne,Z)=>{let pe=ft(-Eu/2,Eu/2,Z/d),J=ar(ar(cr(Kc(pe)),2.7)+ar(cr(Vg(pe)),2.7),-1/2.7);return[Kc(pe)*J*(Y-L),B,.5+Vg(pe)*J*(k-.5-L)]}));e.grid(p(0),s),e.grid(p(.014),f,{flip:!0});let _=(L,B,Y=0)=>{let k=1;for(;k<x.length-1&&x[k][0]<B;)k++;let ne=(B-x[k-1][0])/(x[k][0]-x[k-1][0]),Z=ft(x[k-1][1],x[k][1],ne);return .5+(ft(x[k-1][2],x[k][2],ne)-.5)*ar(Math.max(0,1-ar(Math.min(.999,cr(L)/Z),2.7)),1/2.7)+Y};for(let[L,B,Y]of[[.6,h,.008],[.965,m,.012]])e.tube(Array.from({length:d+1},(k,ne)=>{let Z=ft(-1.25,1.25,ne/d),pe=Kc(Z)*(L>.9?.53:.395);return[pe,L,_(pe,L,.004)]}),[.006,Y],4,B);let y=(L,B,Y,k=.15,ne=.07)=>{e.box([0,L,B-Y*.008],[k+.008,ne+.008,.007],m,.004);let Z=(pe,J)=>[pe*k*Y,L+J*ne,B];e.quad([Z(-1,-1),Z(1,-1),Z(1,1),Z(-1,1)],nt(16777215,.45),[[0,.9375],[.25,.9375],[.25,1],[0,1]])};y(.505,1.085,1,.14,.055),e.box([0,.3,-.05],[.5,.035,.9],r),e.box([0,.345,.3],[.47,.012,.5],o),e.box([0,.5,-.86],[.625,.155,.415],s,.05,t);for(let L of[1,-1]){e.box([L*.6,.74,-.86],[.026,.16,.41],s,.024,t),e.box([L*.606,.905,-.86],[.03,.014,.415],m,.01,1),e.box([L*.628,.66,-.86],[.004,.012,.39],h),e.box([L*.56,.36,.02],[.06,.02,.47],s,.018,1),e.lathe([[.2,L*.634],[.255,L*.634],[.262,L*.62]],n*2,r,{at:[0,.235,-.98],from:0,arc:Eu,flip:L<0}),e.box([L*.53,.2,-1.245],[.085,.12,.006],o),e.box([L*.53,.7,-1.282],[.062,.118,.016],m,.012,1),e.box([L*.53,.762,-1.298],[.046,.034,.008],g(9045256,rn.BRAKE),.008,1),e.box([L*.53,.69,-1.298],[.046,.026,.008],g(13129226,rn.TURN),.008,1),e.box([L*.53,.626,-1.298],[.046,.024,.008],g(12172479,rn.REVERSE),.008,1);let B=L*.285,Y=.79,k=_(B,Y)-.028;e.lathe([[.088,-.03],[.092,.03],[.082,.044],[.074,.036]],n*2,l,{at:[B,Y,k],axis:"z"}),e.lathe([[0,.03],[.02,.028],[.026,.016]],n,g(13226198,rn.HEAD),{at:[B,Y,k],axis:"z"}),e.lathe([[.026,.012],[.05,.02],[.076,.036]],n*2,nt(9278104,.2,{metal:1}),{at:[B,Y,k],axis:"z",flip:!0}),e.box([L*.425,.8,_(.425,.8)-.005],[.028,.03,.03],g(14184968,rn.TURN),.012,1),e.tube([[L*.525,.97,.9],[L*.53,1.3,.78],[L*.525,1.63,.635]],.017,6,m),e.tube([[L*.53,1.24,.8],[L*.66,1.27,.83],[L*.69,1.26,.83]],.008,6,m),e.box([L*.7,1.2,.83],[.05,.08,.018],m,.018,t),e.quad([[L*.7+.04,1.13,.811],[L*.7-.04,1.13,.811],[L*.7-.04,1.27,.811],[L*.7+.04,1.27,.811]],nt(10134702,.05,{metal:1})),e.tube([[L*.6,.9,-.46],[L*.605,1.3,-.44],[L*.59,1.66,-.4]],.014,6,m),e.tube([[L*.6,.9,-.46],[L*.585,.72,-.36],[L*.56,.38,-.32]],.014,6,c),e.tube([[L*.53,.9,.5],[L*.545,.62,.45],[L*.55,.37,.4]],.014,6,m)}e.tube([[-.525,1.63,.635],[0,1.645,.65],[.525,1.63,.635]],.017,6,m),e.box([0,.74,-1.25],[.6,.19,.026],s,.022,t);for(let L=0;L<5;L++)e.box([0,.5+L*.035,-1.279],[.25,.009,.008],r);y(.77,-1.284,-1,.14,.065),e.tube([[-.56,.4,-1.28],[-.5,.38,-1.32],[.5,.38,-1.32],[.56,.4,-1.28]],.018,6,c),e.tube([[.3,.27,-1.1],[.32,.25,-1.3]],.022,8,c);let v=.655,S=[[.73,1.6],[.72,1.665],[.6,1.7],[.3,1.715],[-.05,1.722],[-.42,1.728],[-.8,1.715],[-1.05,1.68],[-1.19,1.58],[-1.245,1.4],[-1.265,1.15],[-1.27,.92]],M=i>1?8:20,R=(L,B,Y,k)=>Array.from({length:M+1},(ne,Z)=>{let pe=Z/M*2-1,J=Y<8,he=ar(cr(pe),6),Me=J?-.035*pe*pe-.1*he+.006*Kc(Y*2.1)*(1-he):0;return[pe*(v-(J?0:.02))*(1-0*he),B+Me-k,L+(J?0:.045*he)+(J?0:k)]});e.grid(S.map(([L,B],Y)=>R(L,B,Y,0)),a,{flip:!1}),e.grid(S.map(([L,B],Y)=>R(L,B,Y,.012)),f,{flip:!0});for(let L of[1,-1]){let B=Array.from({length:7},(Y,k)=>Array.from({length:7},(ne,Z)=>{let pe=k/6,J=Z/6,he=ft(-.52-.1*pe,-1.18-.08*Math.min(1,pe*2.5),J),Me=ft(1.63-.13*ar(J,4),.92,pe);return[L*(ft(.65,.625,pe)+.006*Kc(J*9+pe*5)),Me,he]}));e.grid(B,a,{flip:L<0}),e.grid(B.map(Y=>Y.map(([k,ne,Z])=>[k-L*.01,ne,Z])),f,{flip:L>0}),e.tube([[L*.657,1.65,-.5],[L*.648,1.3,-.56],[L*.632,.93,-.62]],.008,5,a)}for(let L of[.3,-.42,-1])e.tube(Array.from({length:9},(B,Y)=>{let k=Y/4-1;return[k*v*.99,1.727-.035*k*k-.1*ar(cr(k),6)-(L<-.9?.033:0),L]}),[.012,.005],4,a);e.quad([[.3,1.14,-1.284],[-.3,1.14,-1.284],[-.28,1.44,-1.256],[.28,1.44,-1.256]],m),e.box([0,.6,-.02],[.3,.05,.17],u,.04,t),e.box([0,.47,-.02],[.26,.1,.15],f),e.box([0,.9,-.2],[.27,.07,.025],u,.02,t);for(let L of[1,-1])e.tube([[L*.22,.6,-.18],[L*.22,.92,-.21]],.012,6,m);e.box([0,.69,-.82],[.56,.06,.23],u,.05,t),e.box([0,.98,-1.1],[.56,.22,.06],u,.05,t),e.box([0,.9,.74],[.46,.05,.12],f,.03,1),e.tube([[0,.45,.72],[0,.96,.56]],.022,8,m),e.tube([[-.33,.99,.44],[-.2,.985,.52],[0,.97,.55],[.2,.985,.52],[.33,.99,.44]],.015,8,m),e.lathe([[.235,-.075],[.255,-.06],[.262,0],[.255,.06],[.235,.075]],n*2,s,{at:[0,.205,.98],from:-.25,arc:Eu*.86,flip:!0});for(let L of[1,-1])e.tube([[L*.075,.205,.98],[L*.08,.42,.9]],.016,6,m);qc(e,0,-.03,.64,Math.max(i,1),{shirt:nt(8161428,.9),skin:nt(7030320,.6),hair:nt(789001,.8),wheel:[1,.42]});let C=new yi;ua(C,.205,{rim:.115,width:.1,steel:!0},i);let w=co([[e],[C,{x:0,y:.205,z:.98,wheel:1}],[C,{turned:!0,x:0,y:.205,z:.98,wheel:1}],[C,{x:.56,y:.205,z:-.98,wheel:-1}],[C,{turned:!0,x:-.56,y:.205,z:-.98,wheel:-1}]]),b=new yi,P={tint:[0,0,0,0],finish:[.03,0,0,1]},F=(L,B)=>{let Y=(B-.97)/.66;return[L,B,ft(.905,.64,Y)-.03*ar(L/.52,2)+.02]};return b.grid([.975,1.2,1.42,1.63].map(L=>Array.from({length:9},(B,Y)=>F((Y/4-1)*.515,L))),P),{body:w,glass:co([[b]])}}var wM={};function Xg(i,e,t="whole"){let n=i===li?(wM[e]??=SM(e))[t==="glass"?"glass":"body"]:wu(Hg[i],e,t);if(!n)return null;let{position:s,normal:r,tint:o,finish:a,uv:c}=n,l=s.length/3,h=new Float32Array(l),u=n.index;if(i!==li){let f=Gg(11106394),m=Gg(7030320);for(let g=0;g<l*4;g+=4)if(cr(o[g]-f[0])<2&&cr(o[g+1]-f[1])<2&&cr(o[g+2]-f[2])<2)for(let x=0;x<3;x++)o[g+x]=m[x];i===4&&(u=u.filter((g,x)=>{let d=n.index[x-x%3];return!(s[d*3+2]>5.84&&s[d*3+1]<1.5&&a[d*4+1]>250&&cr(a[d*4]-89)<2)}))}for(let f=0;f<l;f++)h[f]=MM(r[f*4+3]),r[f*4+3]=0,s[f*3]*=-1,r[f*4]*=-1;for(let f=0;f<u.length;f+=3){let m=u[f+1];u[f+1]=u[f+2],u[f+2]=m}return{position:s,normal:r,tint:o,finish:a,uv:c,axle:h,index:u}}var TM=[.93,.92,.92,.93,.93,1],qg=[0,li,3,1,4,li,0,2,li,1,0,4,li,0,3,1],AM=["#eceae4","#eceae4","#b9bdc1","#8b9094","#2a2d31","#111214","#7d1a1c","#1f3a63","#d8d4c6","#5d6b62","#93825f","#a7332a"],EM=["#b3201a","#1c5a9c","#1e7a44","#d9a514","#b3201a","#17806f"],RM=["#b3241f","#e6e3da","#b3241f","#d9d2bd"],Yg=["CAB-4821","KX-7306","CBF-1947","PH-5520","CAR-8813","AAE-3072","QY-2645","CBB-9108","KI-0436","ABH-6259","NC-7714","CAD-1380"];function CM(){let i=document.createElement("canvas");i.width=i.height=1024;let e=i.getContext("2d");e.textAlign="center",e.textBaseline="middle",Yg.forEach((n,s)=>{for(let r of[0,1]){let o=s*2+r,a=o%4*256,c=(o>>2)*128;e.fillStyle=r?"#f0b90f":"#eeeeea",e.fillRect(a,c,256,128),e.strokeStyle="#15161a",e.lineWidth=6,e.strokeRect(a+6,c+6,244,116),e.fillStyle="#15161a",e.font="bold 34px Arial",e.fillText("WP",a+36,c+66),e.font='900 58px "Arial Narrow",Arial',e.fillText(n,a+150,c+68,182)}}),[["100","\u0DB4\u0DCF\u0DB1\u0DAF\u0DD4\u0DBB  PANADURA"],["155","MATTAKKULIYA  \u0DB8\u0DA7\u0DCA\u0DA7\u0D9A\u0DCA\u0D9A\u0DD4\u0DBD\u0DD2\u0DBA"]].forEach(([n,s],r)=>{let o=768+r*128;e.fillStyle="#f4f1e6",e.fillRect(0,o,1024,128),e.fillStyle="#b3161a",e.fillRect(0,o,210,128),e.fillStyle="#fff",e.font="900 92px Arial",e.fillText(n,105,o+68),e.fillStyle="#15161a",e.font="900 66px Arial, LocalSI",e.fillText(s,617,o+68,780)});let t=new $s(i);return t.colorSpace=cn,t.anisotropy=8,t}function Zg({wear:i}){let e=CM(),t=new Yn,n=x=>{x.vertexShader=`attribute vec4 tint,finish;attribute float axle;uniform vec3 wheel;varying vec4 vTint,vFinish;varying vec3 vP;varying vec2 vMark;
  vec2 turn(vec2 p){float c=cos(wheel.z),s=sin(wheel.z);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
`+x.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
if(axle!=0.)objectNormal.yz=turn(objectNormal.yz);`).replace("#include <begin_vertex>",`#include <begin_vertex>
vTint=tint;vFinish=finish;vMark=uv;if(axle!=0.)transformed.yz=turn(transformed.yz-vec2(wheel.x,axle*wheel.y))+vec2(wheel.x,axle*wheel.y);vP=transformed;`)};function s(){let x={paint:{value:new je},plate:{value:0},wheel:{value:new X},brake:{value:0}},d=new Sn({roughness:1,metalness:1});return d.userData.own=x,d.onBeforeCompile=p=>{Object.assign(p.uniforms,x,{marks:{value:e},pWear:{value:i}}),n(p),p.fragmentShader=`uniform vec3 paint;uniform float plate,brake;uniform sampler2D marks,pWear;varying vec4 vTint,vFinish;varying vec3 vP;varying vec2 vMark;
`+p.fragmentShader.replace("#include <map_fragment>",`vec3 base=vTint.rgb*vTint.rgb;float painted=step(.5,vTint.a),rough=vFinish.x,lamp=floor(vFinish.z*15.+.5);base*=mix(vec3(1.),paint,painted);
    if(max(vMark.x,vMark.y)>.004){vec2 q;
     if(vMark.y>.9){float k=plate*2.+step(vP.z,0.);q=vec2((mod(k,4.)+1.-fract(vMark.x*4.))*.25,1.-(floor(k/4.)+1.-clamp((vMark.y-.9375)*16.,.02,.98))*.125);}
     else q=vec2(1.-(vMark.x-.0156)/.9844,(clamp((vMark.y-.4375)*16.,.02,.98)+mod(plate,2.))*.125);
     base*=texture2D(marks,q).rgb;}
    // Dust settles low on the body and as a thin film on top. It dulls the shine where it lies.
    float mottle=texture2D(pWear,vP.zy*.31+plate*.17).g,streak=texture2D(pWear,vP.zx*.23+plate*.11).g,glassy=step(rough,.05);
    float low=smoothstep(.85,.1,vP.y)*(.08+.55*mottle*mottle)*(1.-.75*step(rough,.8)*step(.7,rough)),film=.035*streak*step(.2,vP.y);float dust=(low+film)*(1.-.6*glassy)*(1.-.5*step(.5,lamp));
    base=mix(base,vec3(.2,.168,.125),dust*.6);rough=mix(rough+.02*mottle,.88,smoothstep(.04,.9,dust)*.8);
    diffuseColor.rgb=base;`).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(rough,.05,1.);").replace("#include <metalnessmap_fragment>","float metalnessFactor=mix(vFinish.y,.34*(1.-smoothstep(.45,.8,min(paint.r,min(paint.g,paint.b)))*.75),painted)*(1.-dust*.7);").replace("#include <emissivemap_fragment>","if(lamp==5.)totalEmissiveRadiance+=vec3(1.9,.05,.03)*brake;else if(lamp==4.)totalEmissiveRadiance+=vec3(.5,.012,.01)*brake;else if(lamp==2.)totalEmissiveRadiance+=vec3(.9);else if(lamp==7.)totalEmissiveRadiance+=base*.5;")},d.customProgramCacheKey=()=>"photo-traffic",d}let r=new Sn({color:0,roughness:.05,metalness:0,transparent:!0,depthWrite:!1,blending:uh,blendSrc:fh,blendDst:Co});r.onBeforeCompile=x=>{x.uniforms.wheel={value:new X},n(x),x.fragmentShader=`varying vec4 vTint;
`+x.fragmentShader.replace("#include <opaque_fragment>","gl_FragColor=vec4(outgoingLight,mix(.38,.88,step(.1,vTint.a)));")};let o=x=>{let d=new kt;return d.setAttribute("position",new At(x.position,3)),d.setAttribute("normal",new At(x.normal,4,!0)),d.setAttribute("tint",new At(x.tint,4,!0)),d.setAttribute("finish",new At(x.finish,4,!0)),d.setAttribute("uv",new At(x.uv,2,!0)),d.setAttribute("axle",new At(x.axle,1)),d.setIndex(new At(x.index,1)),d.computeBoundingSphere(),d},a=[0,1,2,3,4].map(x=>({3:o(Xg(x,3))})),c=[],l=[0,1,2,3,4,li].map(Wg),h=(x,d,p,_,y=0)=>{let v=x.attributes.position.count,S=R=>new Float32Array(v*4).map((C,w)=>R[w%4]),M=new kt;return M.setAttribute("position",x.attributes.position),M.setAttribute("normal",x.attributes.normal),M.setAttribute("uv",new At(new Float32Array(v*2),2)),M.setAttribute("axle",new At(new Float32Array(v),1)),M.setAttribute("tint",new At(S([Math.sqrt(d.r),Math.sqrt(d.g),Math.sqrt(d.b),p]),4)),M.setAttribute("finish",new At(S([_,y,0,1]),4)),M.setIndex(x.index),M},u=(x,d,p,_,y,v,S,M=0,R=.6)=>h(new bs(x,d,p).translate(_,y,v),new je(S),M,R);a[li]={3:Nc([u(1.25,.62,1.7,0,.62,-.35,"#fff",1,.25),u(.8,.7,.6,0,.68,.75,"#fff",1,.25),u(1.28,.1,2,0,1.72,-.15,"#17181c"),u(1.2,.5,.1,0,1.3,-1.1,"#17181c"),u(.95,.5,.05,0,1.3,.85,"#0b1216",0,.05),u(.06,.9,.06,.58,1.25,-.1,"#17181c"),u(.06,.9,.06,-.58,1.25,-.1,"#17181c"),u(.14,.46,.46,.55,.24,-.85,"#0c0c0d",0,.9),u(.14,.46,.46,-.55,.24,-.85,"#0c0c0d",0,.9),u(.12,.44,.44,0,.24,.95,"#0c0c0d",0,.9)])};let f=new Worker("nearby.js"),m=[2,1].flatMap(x=>[0,li,1,2,3,4].map(d=>({photo:!0,i:d,level:x})));f.onmessage=({data:{i:x,level:d,body:p,glass:_}})=>{a[x][d]=o(p),_&&(c[x]=o(_)),m.length?f.postMessage(m.shift()):f.terminate()},f.postMessage(m.shift());let g={shade(x){let d=x.children.filter(_=>_.isMesh&&_.castShadow).map(_=>{_.castShadow=!1;let y=new kt;return y.setAttribute("position",_.geometry.attributes.position),y.setIndex(_.geometry.index||[...Array(y.attributes.position.count).keys()]),y.clone().applyMatrix4(_.matrix)}),p=new Jt(Nc(d),t);p.castShadow=!0,p.layers.set(1),x.add(p)},dust(x){x.updateMatrixWorld(!0);let d=new An().setFromObject(x),p=d.min.y,_=new st().copy(x.matrixWorld).invert();x.traverse(y=>{if(!y.isMesh||!y.material.isMeshStandardMaterial||y.material.map||y.material.transparent||y.material.emissiveIntensity>1)return;let v=y.material=y.material.clone(),S=new st().multiplyMatrices(_,y.matrixWorld);v.onBeforeCompile=M=>{Object.assign(M.uniforms,{pWear:{value:i},place:{value:S},foot:{value:p-x.position.y}}),M.vertexShader=`uniform mat4 place;varying vec3 vP;
`+M.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vP=(place*vec4(position,1.)).xyz;`),M.fragmentShader=`uniform sampler2D pWear;uniform float foot;varying vec3 vP;float dust;
`+M.fragmentShader.replace("#include <map_fragment>","{float h=vP.y-foot,mottle=texture2D(pWear,vP.zy*.31+.37).g;dust=smoothstep(.75,.08,h)*(.05+.4*mottle*mottle)+.03*texture2D(pWear,vP.zx*.23).g*step(.2,h);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.168,.125),dust*.5);}").replace("#include <roughnessmap_fragment>","float roughnessFactor=mix(roughness,.88,smoothstep(.04,.9,dust)*.8);").replace("#include <metalnessmap_fragment>","float metalnessFactor=metalness*(1.-dust*.7);")},v.customProgramCacheKey=()=>"photo-own"})},isBus:x=>qg[x%16]===4,make(x){let d=new Bn,p=new Jt(a[0][3],s()),_=new Jt(a[0][3],r);return shade=new Jt(a[0][3],t),p.receiveShadow=shade.castShadow=!0,shade.layers.set(1),_.visible=!1,_.renderOrder=5,d.add(p),x(d),d.add(_,shade),d.visible=!1,d.userData={level:3,kind:-1,own:p.material.userData.own},d},dress(x,d,p){let _=x.userData,y=_.own;if(_.kind===d&&_.seed===p)return;_.kind=d,_.seed=p,_.level=0,x.scale.setScalar(TM[d]);let v=d===li?EM:d===4?RM:AM;y.paint.value.set(v[p%v.length]),y.plate.value=p*7%Yg.length,y.wheel.value.set(...l[d],0),x.children[1].scale.set(d===li?.5:.8,d===4?2.1:d===li?.55:.95,1)},slot(x,d){g.dress(x,qg[d%16],d*5+3)},parked(x,d,p){let _=Math.abs(Math.round(d*13+p*7));g.dress(x,[0,1,0,3,li,2,0][_%7],_)},detail(x,d){let p=x.userData,_=a[p.kind],y=p.level,v=d<(y===1?19:16)?1:d<(y&&y<3?50:45)?2:3;for(;v<3&&!_[v];)v++;(v!==y||x.children[0].geometry!==_[v])&&(p.level=v,x.children[0].geometry=_[v],x.children[3].geometry=v===1&&_[2]||_[3]);let S=x.children[2];S.visible=v===1&&!!c[p.kind],S.visible&&(S.geometry=c[p.kind]),x.children[1].visible=d<75},roll(x,d){let p=x.userData,_=p.own,y=x.position,v=p.was?Math.hypot(y.x-p.was.x,y.z-p.was.z):0;(p.was||=new X).copy(y),v<3&&(_.wheel.value.z=(_.wheel.value.z+v/(_.wheel.value.x*x.scale.x))%6.28318),_.brake.value+=((v<.01?1:0)-_.brake.value)*Math.min(1,d*8)}};return g}var{sin:Ru,cos:bp,abs:Us,min:$c,max:Si,PI:Cu,pow:lr,sign:Kg,exp:IM}=Math,PM=["#5a3a26","#6e4730","#4a2e1f","#7d543a","#62402b"],LM=["#dedad0","#8aa6bd","#9c3a30","#2c465f","#b98a34","#5b7656","#b87f92","#34363b","#c9d2d8","#6b4a6e","#7d8a91","#a69a80"],DM=["#23262d","#38404d","#564b3d","#1c1d20","#60605c","#2b3c4e"],NM=["#74202f","#1f5557","#b06f24","#45366f","#2d6340","#7f868b","#93502f","#a8456a"],Ji=(i,e)=>IM(-(i/e)*(i/e)),jc=(i,e,t)=>{let n=$c(1,Si(0,(t-i)/(e-i)));return n*n*(3-2*n)};function UM(i){let e=i===2,t=(g,x)=>e?g:Si(x,Math.round(g*(i?.5:.3))),n=[],s=[],r=[],o=[],a=(g,x,d,p,_,y,v,S,M)=>(n.push(g,x,d),s.push(p,_,y),r.push(v,S,M),n.length/3-1);function c(g,x){let d=new Map,p=_=>n[_*3].toFixed(4)+n[_*3+1].toFixed(4)+n[_*3+2].toFixed(4);for(let _=x;_<o.length;_+=3){let[y,v,S]=[o[_],o[_+1],o[_+2]],M=[0,1,2].map(w=>n[v*3+w]-n[y*3+w]),R=[0,1,2].map(w=>n[S*3+w]-n[y*3+w]),C=[M[1]*R[2]-M[2]*R[1],M[2]*R[0]-M[0]*R[2],M[0]*R[1]-M[1]*R[0]];for(let w of[y,v,S]){let b=p(w),P=d.get(b)||[0,0,0];for(let F=0;F<3;F++)P[F]+=C[F];d.set(b,P)}}for(let _=g;_<n.length/3;_++){let y=d.get(p(_));if(!y)continue;let v=Math.hypot(...y)||1;for(let S=0;S<3;S++)s[_*3+S]=y[S]/v}}function l(g,x,d,p,_=2){i||(g=g.filter((S,M)=>M===0||M===g.length-1||M%3===1));let y=t(x,5),v=g.map(([S,M,R,C,w,b],P)=>{let F=g[Si(0,P-1)],L=g[$c(g.length-1,P+1)],B=(F[3]+F[4]-(L[3]+L[4]))/2/(L[0]-F[0]||.001);return Array.from({length:y+1},(Y,k)=>{let ne=k/y*Cu*2,Z=bp(ne),pe=Ru(ne),J=lr(lr(Us(Z),_)+lr(Us(pe),_),-1/_),he=Z*J,Me=pe*J,Be=Kg(he)*lr(Us(he),_-1)/C,le=Kg(Me)*lr(Us(Me),_-1)/w,Te=Math.hypot(Be,le)||1,Ae=Math.hypot(1,B);return a(M+he*C,S,R+Me*w,Be/Te/Ae,B/Ae,le/Te/Ae,d,b,p)})});for(let S=1;S<v.length;S++)for(let M=0;M<y;M++){let R=v[S-1][M],C=v[S-1][M+1],w=v[S][M],b=v[S][M+1];g[S][0]>g[S-1][0]?o.push(R,w,C,C,w,b):o.push(R,C,w,C,b,w)}}function h(g,x,d,p,_,y,v,S,M,R,C,w=(b,P,F)=>[b,P,F]){v=t(v,6),S=t(S,4);let b=n.length/3,P=o.length,F=[];for(let L=0;L<=S;L++){F.push([]);for(let B=0;B<=v;B++){let Y=B/v*2-1,k=Cu/2+Cu*Y*(.5+.5*Y*Y),ne=L/S*Cu,Z=w(Ru(ne)*bp(k),bp(ne),Ru(ne)*Ru(k));F[L].push(a(g+Z[0]*p,x+Z[1]*_,d+Z[2]*y,0,1,0,M,R,C))}}for(let L=0;L<S;L++)for(let B=0;B<v;B++){let Y=F[L][B],k=F[L][B+1],ne=F[L+1][B],Z=F[L+1][B+1];L&&o.push(Y,k,ne),L<S-1&&o.push(k,Z,ne)}c(b,P)}{let g=[[.84,.182,.136,0],[.93,.172,.126,0],[1.03,.157,.111,.004],[1.13,.157,.112,.008],[1.23,.166,.117,.01],[1.31,.168,.113,.005],[1.37,.155,.099,-.004],[1.41,.12,.08,-.01],[1.44,.075,.064,-.012],[1.5,.057,.057,-.006]],x=(b,P,F)=>{let L=1;for(;L<g.length-1&&g[L][0]<P;)L++;let B=g[L-1],Y=g[L],k=$c(1,Si(0,(P-B[0])/(Y[0]-B[0]))),ne=B[1]+(Y[1]-B[1])*k,Z=B[2]+(Y[2]-B[2])*k,pe=B[3]+(Y[3]-B[3])*k;return(lr(lr(Us(b)/ne,2.3)+lr(Us(F-pe)/Z,2.3),1/2.3)-1)*Z*.95},d=(b,P,F)=>{let Z=-.2280000000000002,pe=$c(1,Si(0,((Us(b)-.15)*.066+(P-1.368)*Z)/(.066*.066+Z*Z)));return Math.hypot(Us(b)-.15-.066*pe,P-1.368-Z*pe,(F+.007)*.93)-.047-.01*pe},p=(b,P,F)=>{let L=x(b,P,F),B=Si(d(b,P,F),1.172-P),Y=Si(.05-Us(L-B),0)/.05;return Si($c(L,B)-Y*Y*.0125,.85-P,P-1.468)},_=[.06,.032,.0135][i],y=[-.36,.72,-.22],v=[.72,.84,.44].map(b=>Math.ceil(b/_)+1),[S,M]=v,R=(b,P,F)=>b+S*(P+M*F),C=new Float32Array(S*M*v[2]),w=new Map;for(let b=0;b<v[2];b++)for(let P=0;P<M;P++)for(let F=0;F<S;F++)C[R(F,P,b)]=p(y[0]+F*_,y[1]+P*_,y[2]+b*_);for(let b=0;b<v[2]-1;b++)for(let P=0;P<M-1;P++)for(let F=0;F<S-1;F++){let L=0,B=0,Y=0,k=0;for(let Te=0;Te<12;Te++){let Ae=Te>>2,Ee=Te&1,ke=Te>>1&1,Je=[0,0,0];Je[(Ae+1)%3]=Ee,Je[(Ae+2)%3]=ke;let He=Je.slice();He[Ae]=1;let N=C[R(F+Je[0],P+Je[1],b+Je[2])],q=C[R(F+He[0],P+He[1],b+He[2])];if(N<0==q<0)continue;let G=N/(N-q);L++,B+=Je[0]+(He[0]-Je[0])*G,Y+=Je[1]+(He[1]-Je[1])*G,k+=Je[2]+(He[2]-Je[2])*G}if(!L)continue;let ne=y[0]+(F+B/L)*_,Z=y[1]+(P+Y/L)*_,pe=y[2]+(b+k/L)*_,J=.004,he=p(ne+J,Z,pe)-p(ne-J,Z,pe),Me=p(ne,Z+J,pe)-p(ne,Z-J,pe),Be=p(ne,Z,pe+J)-p(ne,Z,pe-J),le=Math.hypot(he,Me,Be)||1;w.set(R(F,P,b),a(ne,Z,pe,he/le,Me/le,Be/le,(ne<0?-1:1)*(4+.98*jc(-.015,.035,x(ne,Z,pe)-d(ne,Z,pe))),1,0))}for(let b=1;b<v[2]-1;b++)for(let P=1;P<M-1;P++)for(let F=1;F<S-1;F++)for(let L=0;L<3;L++){let B=[0,0,0];B[L]=1;let Y=C[R(F,P,b)],k=C[R(F+B[0],P+B[1],b+B[2])];if(Y<0==k<0)continue;let ne=[[1,1],[0,1],[0,0],[1,0]].map(([Z,pe])=>{let J=[F,P,b];return J[(L+1)%3]-=Z,J[(L+2)%3]-=pe,w.get(R(...J))});ne.includes(void 0)||(Y<0?o.push(ne[0],ne[1],ne[2],ne[0],ne[2],ne[3]):o.push(ne[0],ne[2],ne[1],ne[0],ne[3],ne[2]))}}l([[1.42,0,-.014,.056,.055,0],[1.47,0,-.008,.051,.052,0],[1.53,0,0,.05,.053,0],[1.57,0,.004,.052,.056,0]],14,0,0);let u=(g,x,d)=>{let p=Si(0,-x),_=Si(0,-d);return[g*(1-.34*lr(p,1.7)-.04*Si(0,x-.4)),x,d*(1-.16*_*p)+(d<0?-.05*Si(0,x):0)]};h(0,1.605,.012,.073,.115,.094,36,28,0,0,0,(g,x,d)=>{let p=u(g,x,d);if(d>.15){let _=jc(.15,.5,d),y=Us(p[0]);p[2]+=_*(.235*Ji(g,.15)*jc(.14,-.27,x)*(1-jc(-.27,-.4,x))+.06*Ji(g,.26)*Ji(x+.3,.07)-.085*Ji(y-.37,.17)*Ji(x-.02,.12)+.04*Ji(x-.2,.08)*(1-jc(.45,.7,y))+.055*Ji(g,.27)*Ji(x+.52,.085)+.07*Ji(g,.3)*Ji(x+.84,.14)+.03*Ji(y-.5,.18)*Ji(x+.16,.17))}return p});for(let g of[-1,1])h(g*.0745,1.597,-.002,.009,.03,.018,8,8,0,0,0,(x,d,p)=>[x+p*-.35*g,d,p]);h(0,1.61,.003,.0805,.1215,.1025,30,20,0,3,0,u),l([[1.67,0,-.078,.066,.042,3],[1.58,0,-.096,.076,.042,3],[1.5,0,-.104,.072,.036,3],[1.42,0,-.112,.066,.03,3],[1.32,0,-.122,.058,.024,3],[1.22,0,-.124,.042,.018,3],[1.16,0,-.12,.01,.008,3]],14,0,3);for(let g of[-1,1])l([[1.24,g*.19,-.006,.04,.044,0],[1.17,g*.208,-.006,.042,.046,0],[1.1,g*.214,-.006,.038,.041,0],[1.03,g*.219,0,.037,.039,0],[.93,g*.223,.006,.03,.032,0],[.86,g*.225,.01,.0235,.029,0],[.825,g*.226,.013,.022,.037,0],[.77,g*.225,.017,.021,.042,0],[.72,g*.222,.022,.0175,.035,0],[.67,g*.217,.026,.012,.024,0],[.655,g*.215,.027,.004,.01,0]],14,g*2,0),l([[.82,g*.212,.045,.012,.012,0],[.78,g*.203,.062,.0115,.0125,0],[.745,g*.198,.07,.009,.01,0],[.735,g*.197,.072,.003,.004,0]],8,g*2,0),l([[.9,g*.078,0,.08,.094,2],[.8,g*.086,0,.086,.1,2],[.66,g*.09,.004,.074,.086,2],[.5,g*.092,.008,.064,.074,2],[.36,g*.093,-.003,.061,.07,2],[.2,g*.094,-.006,.057,.066,2],[.09,g*.094,-.004,.058,.07,2],[.045,g*.094,0,.06,.074,2],[.044,g*.094,0,.045,.056,2]],16,g,1,2.15),l([[.56,g*.08,0,.06,.065,0],[.45,g*.082,.004,.05,.055,0],[.33,g*.084,-.01,.05,.056,0],[.18,g*.086,-.006,.035,.04,0],[.06,g*.088,-.004,.034,.042,0]],12,g,2),h(g*.094,.034,.046,.044,.046,.132,14,10,g,4,0,(x,d,p)=>[x*(p<0?.8:1-.15*Si(0,p-.6)),Si(d*(p>0?1-.35*p:1),-.74),p]);l([[1,0,.004,.163,.118,2],[.9,0,0,.176,.132,2],[.78,0,0,.18,.14,2],[.62,0,0,.172,.14,2],[.45,0,0,.168,.142,2],[.28,0,0,.174,.15,2],[.13,0,0,.184,.162,2],[.11,0,0,.184,.162,2],[.109,0,0,.165,.145,2]],30,3,2,2.25);let m=new kt;return m.setAttribute("position",new St(n,3)),m.setAttribute("normal",new St(s,3)),m.setAttribute("part",new St(r,3)),m.setIndex(o),m}var jg=`attribute vec3 part;attribute vec4 gait;attribute vec3 skin,upper,lower;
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
`;function $g({wear:i,limit:e=32}){let t=new Sn({roughness:.85});t.onBeforeCompile=_=>{_.uniforms.pWear={value:i},_.vertexShader=jg+`varying vec3 vSkin,vUpper,vLower,vPart,vRest;varying vec2 vStyle;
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
   {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;vec3 lean=(dFdx(fold)*r1+dFdy(fold)*r2)/(abs(det)<1e-12?1e-12:det);normal=normalize(normal-lean*(1.-smoothstep(.8,1.2,length(lean))));}`)};let n=new Wo({depthPacking:nu});n.onBeforeCompile=_=>{_.vertexShader=jg+_.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position,bent=vec3(0.,1.,0.);pose(transformed,bent);")};let s=[0,1,2].map(UM),r=new ws,o=new st,a=new Pn(new X,1.3),c=(_,y)=>{let v=new kt().copy(s[_]),S=(C,w)=>{let b=new Ms(new Float32Array(e*w),w);return b.setUsage(Qf),v.setAttribute(C,b),b},M=[S("gait",4),S("skin",3),S("upper",3),S("lower",3)],R=new Ss(v,t,e);return R.customDepthMaterial=n,R.frustumCulled=!1,R.castShadow=y,R.receiveShadow=!y,y&&R.layers.set(1),R.count=0,{crowd:R,lists:M}},l=[c(0),c(1),c(2)],h=[c(0,!0),c(1,!0)],u=[...l,...h],f=new sn,m=new je,g=new Map,x,d=_=>{let y=g.get(_);if(y===void 0){y=2166136261;for(let v of _)y=Math.imul(y^v.charCodeAt(0),16777619);y^=y>>>15,y=Math.imul(y,2246822519),y^=y>>>13,y>>>=0,g.size>4e3&&g.clear(),g.set(_,y)}return y};return{crowds:u.map(_=>_.crowd),shades:h.map(_=>_.crowd),begin(_){for(let y of u)y.crowd.count=0;x=_,_.updateMatrixWorld(),r.setFromProjectionMatrix(o.multiplyMatrices(_.projectionMatrix,_.matrixWorldInverse))},add(_,y,v,S,M,R,C){let w=Math.hypot(_-x.position.x,v-x.position.z);a.center.set(_,y+.9,v),r.intersectsSphere(a)&&p(l[w<13?2:w<38?1:0],_,y,v,S,M,R,C),w<60&&p(h[w<20?1:0],_,y,v,S,M,R,C)},end(){for(let{crowd:_,lists:y}of u){_.instanceMatrix.needsUpdate=!0;for(let v of y)v.needsUpdate=!0}}};function p({crowd:_,lists:[y,v,S,M]},R,C,w,b,P,F,L){let B=_.count;if(B>=e)return;let Y=d(P),k=(pe,J)=>pe[(Y>>>J)%pe.length],ne=(Y>>>3)%20,Z=ne<12?0:ne<15?1:2;f.position.set(R,C,w),f.rotation.set(0,b,0),f.scale.setScalar((Z===2?.93:.985)+(Y>>>9)%10*.008),f.updateMatrix(),_.setMatrixAt(B,f.matrix),y.setXYZW(B,F*4.4,L,Z,(Y>>>5)%20/20),m.set(k(PM,7)).toArray(v.array,B*3),m.set(k(LM,11)).toArray(S.array,B*3),m.set(k(Z?NM:DM,13)).toArray(M.array,B*3),_.count=B+1}}var FM=`
varying vec2 vM;varying vec3 vW;uniform sampler2D pCol,pNor,pWear;
vec3 bend(vec3 N,vec3 P,vec2 m,vec2 n){
 vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(m),s1=dFdy(m);vec3 a=cross(q1,N),b=cross(N,q0),U=a*s0.x+b*s1.x,W=a*s0.y+b*s1.y;
 float d=max(dot(U,U),dot(W,W)),k=d==0.?0.:inversesqrt(d);return normalize(U*(n.x*k)+W*(n.y*k)+N*sqrt(max(.05,1.-dot(n,n))));
}`,BM=`vec3 toSun=normalize((viewMatrix*vec4(${pa.toArray().map(i=>i.toFixed(5)).join()},0.)).xyz);`;async function Jg(i){let e=new hs,t=Math.min(8,i.capabilities.getMaxAnisotropy()),n=async(k,ne)=>{let Z=await e.loadAsync(k);return Z.wrapS=Z.wrapT=pi,Z.anisotropy=t,Z.colorSpace=ne?cn:Li,Z},s=["road","paver","plaster","concrete","shutter","bark"],[r,o,a,c,l,h,...u]=await Promise.all([n("photo/wear.jpg"),n("photo/water-n.jpg"),n("photo/grass-n.jpg"),n("photo/ballast-n.jpg"),n("grass_path_2.webp",!0),n("ballast.webp",!0),...s.flatMap(k=>[n("photo/"+k+".webp",!0),n("photo/"+k+"-n.jpg")])]),f=Object.fromEntries(s.map((k,ne)=>[k,[u[ne*2],u[ne*2+1]]]));f.grass=[l,a],f.ballast=[h,c],f.water=[null,o];let m={value:0},g={value:[-99,-99,-99,-99]};function x(k,ne,{options:Z={},attributes:pe="",pass:J="",uniforms:he={},normal:Me="normal=bend(normal,-vViewPosition,vM,tilt);",light:Be="",metres:le="uv",extra:Te=""}={}){let Ae=new Sn({roughness:1,metalness:0,...Z});return Ae.onBeforeCompile=Ee=>{Object.assign(Ee.uniforms,{pCol:{value:f[k]?.[0]},pNor:{value:f[k]?.[1]},pWear:{value:r},clock:m,crossings:g},he),Ee.vertexShader="varying vec2 vM;varying vec3 vW;"+pe+`
`+Ee.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   vM=${le};vec4 wq=vec4(position,1.);
   #ifdef USE_INSTANCING
   wq=instanceMatrix*wq;
   #endif
   vW=(modelMatrix*wq).xyz;${J}`),Ee.fragmentShader=pe.replace(/attribute[^;]*;/g,"")+"uniform float clock;"+FM+Te+`
`+Ee.fragmentShader.replace("#include <map_fragment>",`float rough=.8;vec2 tilt=vec2(0.);{${ne}}`).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(rough,.03,1.);").replace("#include <normal_fragment_maps>",Me).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+Be)},Ae.customProgramCacheKey=()=>"photo-"+k+ne.length+Be.length,Ae}let d=x("road",`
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
  tilt=(texture2D(pWear,vW.xy*.19+vW.z*.11+seed).gb-.5)*.035;`,{attributes:"attribute vec4 pane;varying vec4 vPane;varying vec3 vN;",pass:"vPane=pane;vN=normal;",extra:"vec3 glow;",light:"totalEmissiveRadiance+=glow;",options:{metalness:.32,color:10465460}});b.customProgramCacheKey=()=>"photo-glass";let P=k=>BM+`reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(4.2,3.76,2.43)*max(0.,dot(-normal,toSun))*${k};`,F=new Sn({vertexColors:!0,side:En,roughness:.72});F.onBeforeCompile=k=>{k.fragmentShader=k.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+P(".16"))};let L=new Sn({vertexColors:!0,side:En,roughness:.95});L.onBeforeCompile=k=>{k.fragmentShader=k.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+P(".12"))};let B=new Sn({vertexColors:!0,roughness:.48,metalness:.35}),Y=new Sn({vertexColors:!0,roughness:1,metalness:1});return Y.onBeforeCompile=k=>{k.vertexShader=`attribute vec4 finish;varying vec4 vFinish;
`+k.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vFinish=finish;`),k.fragmentShader=`varying vec4 vFinish;
`+k.fragmentShader.replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(vFinish.x,.06,1.);").replace("#include <metalnessmap_fragment>","float metalnessFactor=vFinish.y;")},{road:d,paver:p,plaster:_,concrete:y,shutter:v,bark:S,earth:M,gravel:R,rock:C,sea:w,glass:b,leaf:F,cloth:L,metal:B,car:Y,clock:m,crossings:g,wear:r}}var{hypot:Ti,sin:Nn,cos:Gn,abs:ma,min:ps,max:hi,floor:Jc,round:hr,sqrt:Qg,PI:ga}=Math;function Du(i){let e=[0];for(let s=1;s<i.length;s++)e.push(e[s-1]+Ti(i[s][0]-i[s-1][0],i[s][1]-i[s-1][1]));let t=s=>{let r=i[s],o=i[s+1],a=Ti(o[0]-r[0],o[1]-r[1]);return[-(o[1]-r[1])/a,(o[0]-r[0])/a]},n=i.map((s,r)=>{let o=t(hi(0,r-1)),a=t(ps(i.length-2,r)),c=o[0]+a[0],l=o[1]+a[1],h=Ti(c,l),u=(c*o[0]+l*o[1])/h;return[c/h/u,l/h/u]});return{P:i,S:e,end:e.at(-1),at(s,r){let o=0;for(;o<i.length-2&&s>e[o+1];)o++;let a=(s-e[o])/(e[o+1]-e[o]);return[i[o][0]+(i[o+1][0]-i[o][0])*a+(n[o][0]+(n[o+1][0]-n[o][0])*a)*r,i[o][1]+(i[o+1][1]-i[o][1])*a+(n[o][1]+(n[o+1][1]-n[o][1])*a)*r]},locate(s,r){let o={d:1e9};for(let a=0;a<i.length-1;a++){let[c,l]=i[a],h=i[a+1][0]-c,u=i[a+1][1]-l,f=h*h+u*u,m=ps(1,hi(0,((s-c)*h+(r-l)*u)/f)),g=Ti(s-c-h*m,r-l-u*m);g<o.d&&(o={d:g,s:e[a]+Qg(f)*m,o:g*Math.sign((s-c)*-u+(r-l)*h)})}return o}}}var fn=Du([[131.6,601.9],[121.8,554.6],[111.9,507.3],[102.1,460],[95.4,430.5],[88.7,401],[82.2,373.8],[75.8,346.5],[67.2,310.8],[58.7,275.1],[52.3,243.9]]),Iu=Du([[116.9,531.7],[151.8,520.8]]),Pu=Du([[102.1,460],[153.3,445.6]]),Lu=Du([[88.7,401],[115.7,392.9],[142.6,384.8]]),en=7.5,wi=3.35,Qi=4,ds=.165,wp=i=>fn.locate(...i.P[0]).s,Sp=wp(Iu),Qc=wp(Pu),el=wp(Lu),OM=[{cell:"0:3",from:null,to:Iu,a:0,b:Sp},{cell:"0:3",from:Iu,to:Pu,a:Sp,b:Qc},{cell:"0:2",from:Pu,to:Lu,a:Qc,b:el},{cell:"0:2",from:Lu,to:null,a:el,b:fn.end}],e1=(i,e,t,n)=>[i+","+e,t+","+n].sort().join(),t1=new Set;for(let i of[fn,Iu,Pu,Lu])for(let e=1;e<i.P.length;e++)t1.add(e1(...i.P[e-1],...i.P[e]));var Tr="#e9e4d8",Mp={361101:{floors:5,plan:"balcony",ground:"lobby",tint:"#e6dcc6",trim:"#a9573c",rail:"solid",bay:4.1},360975:{floors:3,plan:"window",ground:"shops",tint:"#d8b583",trim:"#efe6d2",bay:3.1,signs:[0,4,2]},360976:{floors:2,plan:"window",roof:"hip",tint:"#e7e2d4",trim:"#8d4a35",bay:3.5},360977:{floors:4,plan:"window",ground:"shops",tint:"#b9c9c4",trim:"#e8e3d6",bay:3.2,signs:[6,1,5,3]},360979:{floors:2,plan:"strip",ground:"super",tint:"#e8e2d5",trim:"#b12928",bay:3.1},360978:{floors:6,plan:"balcony",tint:"#dfd3bd",trim:"#6d7f84",rail:"bars",bay:3.8},360980:{floors:7,plan:"loggia",ground:"shops",tint:"#ece8dd",trim:"#7f6a55",rail:"bars",bay:4.3,signs:[7,8,9,10]},303517:{floors:4,plan:"window",tint:"#cfd6d2",trim:Tr,bay:3.4},360981:{floors:3,plan:"balcony",ground:"shops",tint:"#dba489",trim:"#f0e9dc",rail:"solid",bay:3.3,signs:[11,2,0]},360986:{floors:9,plan:"loggia",ground:"lobby",tint:"#e3e3dd",trim:"#4f6f78",rail:"bars",bay:4.5},360987:{floors:3,plan:"window",ground:"shops",tint:"#e5d6ae",trim:"#77604a",bay:3.4,signs:[3,5,1,6,4,0,2,8]},360985:{floors:5,plan:"balcony",ground:"shops",tint:"#d5dcd9",trim:Tr,rail:"bars",bay:3.8,signs:[9,7,2]},361100:{floors:3,plan:"window",tint:"#dccfb6",trim:"#9b5a43",bay:3.3},361099:{floors:4,plan:"balcony",tint:"#e4ddcf",trim:"#83908f",rail:"solid",bay:3.9},361098:{floors:3,plan:"window",ground:"shops",tint:"#c9b48d",trim:Tr,bay:3.5,signs:[5,0,3,6]},574681:{floors:3,plan:"window",tint:"#dac8a4",trim:Tr,bay:3.4},574682:{floors:5,plan:"balcony",tint:"#dde0da",trim:"#8b5f49",rail:"bars",bay:3.8},574685:{floors:5,plan:"window",tint:"#e6d9c3",trim:"#7c8688",bay:3.6},574686:{floors:4,plan:"window",tint:"#cbb9a0",trim:Tr,bay:3.4},303529:{floors:4,plan:"window",tint:"#e2e0d8",trim:"#8a5a42",bay:3.4},303490:{floors:3,plan:"window",tint:"#d6c19b",trim:Tr,bay:3.4},303486:{floors:5,plan:"balcony",tint:"#dbd8cf",trim:"#7b8b8d",rail:"solid",bay:3.9},360982:{floors:4,plan:"window",tint:"#e0d2b5",trim:Tr,bay:3.6},360983:{floors:5,plan:"window",tint:"#d3d8d4",trim:Tr,bay:3.6}},kM=[["CEYLON TEA","\u0DC3\u0DD2\u0DBD\u0DDD\u0DB1\u0DCA \u0DAD\u0DDA     \u0B87\u0BB2\u0B99\u0BCD\u0B95\u0BC8 \u0BA4\u0BC7\u0BA8\u0BC0\u0BB0\u0BCD","#0f5a50","#fff4d6","bold 62px Georgia"],["ISLAND MART","\u0DC0\u0DD9\u0DC5\u0DB3\u0DC3\u0DD0\u0DBD     \u0B95\u0B9F\u0BC8","#f2efe6","#c5261d","900 64px Arial"],["KOTTU HOUSE","\u0D9A\u0DDC\u0DAD\u0DCA\u0DAD\u0DD4     \u0B95\u0BCA\u0BA4\u0BCD\u0BA4\u0BC1","#d8371f","#fff1b8","900 62px Arial"],["COLOMBO 04 PRINTERS","\u0D9A\u0DDC\u0DC5\u0DB9     \u0B95\u0BCA\u0BB4\u0BC1\u0BAE\u0BCD\u0BAA\u0BC1","#16386b","#ffffff","bold 48px Arial"],["LANKA MOTORS","\u0DB8\u0DDD\u0DA7\u0DBB\u0DCA\u0DC3\u0DCA     \u0BAE\u0BCB\u0B9F\u0BCD\u0B9F\u0BBE\u0BB0\u0BCD\u0BB8\u0BCD","#f4c21d","#15181c","900 60px Arial"],["RICE & CURRY","\u0DB6\u0DAD\u0DCA \u0DC3\u0DC4 \u0D9A\u0DBB\u0DD2     \u0B9A\u0BCB\u0BB1\u0BC1\u0BAE\u0BCD \u0B95\u0BB1\u0BBF\u0BAF\u0BC1\u0BAE\u0BCD","#f6f2e7","#14683c","bold 60px Georgia"],["CITY PHARMACY","\u0D94\u0DC3\u0DD4\u0DC3\u0DBD     \u0BAE\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0B95\u0BAE\u0BCD","#118043","#ffffff","bold 58px Arial"],["OCEAN VIEW CAFE","\u0DB8\u0DD4\u0DC4\u0DD4\u0DAF\u0DD4 \u0DAF\u0DC3\u0DD4\u0DB1     \u0B95\u0B9F\u0BB2\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9A\u0BBF","#20323a","#e9dcc0","56px Georgia"],["SALON NEW LOOK","\u0DBB\u0DD6\u0DB4\u0DBD\u0DCF\u0DC0\u0DAB\u0DCA\u200D\u0DBA     \u0B85\u0BB4\u0B95\u0BC1 \u0BA8\u0BBF\u0BB2\u0BC8\u0BAF\u0BAE\u0BCD","#54204a","#f7d9ec","56px Georgia"],["MOBILE & REPAIR","\u0DAF\u0DD4\u0DBB\u0D9A\u0DAE\u0DB1     \u0B95\u0BC8\u0BAA\u0BC7\u0B9A\u0BBF","#0e1f4d","#5fd0ff","900 54px Arial"],["FRESH BAKERY","\u0DB6\u0DDA\u0D9A\u0DBB\u0DD2\u0DBA     \u0BAA\u0BC7\u0B95\u0BCD\u0B95\u0BB0\u0BBF","#8a4a1f","#ffe9c4","bold 60px Georgia"],["HARDWARE STORES","\u0DAF\u0DD8\u0DA9\u0DCF\u0D82\u0D9C     \u0BB5\u0BA9\u0BCD\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD","#1d4f8f","#ffe04a","900 52px Arial"],["CARGILLS FOOD CITY","","#b12928","#fff9e8","900 58px Arial"],["TO LET","\u0D9A\u0DD4\u0DBD\u0DD2\u0DBA\u0DA7     \u0BB5\u0BBE\u0B9F\u0B95\u0BC8\u0B95\u0BCD\u0B95\u0BC1","#f3f0e8","#a81f1a","900 70px Arial"]],Fi=class{constructor(e){this.p=[],this.n=[],this.m=[],this.c=[],this.e=[],this.i=[],this.extra=e}face(e,t,n,s,r){let[o,a,c]=e,l=a[0]-o[0],h=a[1]-o[1],u=a[2]-o[2],f=c[0]-o[0],m=c[1]-o[1],g=c[2]-o[2],x=this.p.length/3,d=(h*g-u*m)*t[0]+(u*f-l*g)*t[1]+(l*m-h*f)*t[2]>0;e.forEach((p,_)=>{this.p.push(...p),this.n.push(...t),this.m.push(...n[_]),s&&this.c.push(s.r,s.g,s.b),r&&this.e.push(...r)});for(let p=2;p<e.length;p++)d?this.i.push(x,x+p-1,x+p):this.i.push(x,x+p,x+p-1)}mesh(e,t){let n=new kt,s=(o,a,c)=>n.setAttribute(o,new St(a,c));s("position",this.p,3),s("normal",this.n,3),s("uv",this.m,2),this.c.length&&s("color",this.c,3),this.e.length&&s(this.extra[0],this.e,this.extra[1]),n.setIndex(this.i);let r=new Jt(n,e);return r.custom=!0,r.castShadow=t,r.receiveShadow=!0,r}};function n1(){let i=11,e=()=>(i=i*16807%2147483647)/2147483647,t=(a,c,l,h)=>{let u=new kt;return u.setAttribute("position",new St(a,3)),l&&u.setAttribute("color",new St(l,3)),h&&u.setAttribute("uv",new St(h,2)),c?u.setAttribute("normal",new St(c,3)):u.computeVertexNormals(),u},n=a=>{let c=[],l=[],h=new je,u=a?10:32,f=a?.2:.05;i=11;for(let g=0;g<19;g++){let x=g/18,d=g*2.399+e()*.3,p=3.5+e()*.9-.5*hi(0,.3-x),_=1.25-x*1.75+e()*.2,y=(e()-.5)*.5,v=w=>{let b=w*p,P=b*Gn(_*.75),F=b*Nn(_*.75)-(.1+.105*(1-hi(0,_)*.35))*b*b;return[P*Nn(d),F,P*Gn(d)]},S=x>.93?[.095,.38,.27]:[.22+e()*.05,.62,.2+.1*(1-x)],M=Gn(d),R=-Nn(d),C=(w,b,P,F)=>{c.push(...w,...b,...P);for(let L of[0,1,1.25])h.setHSL(S[0],S[1],F*(.8+L*.28)),l.push(h.r,h.g,h.b)};for(let w=0;w<6;w+=a?2:1){let b=v(w/6),P=v((w+(a?2:1))/6),F=.045*(1-w/6)+.008;C([b[0]-M*F,b[1],b[2]-R*F],[b[0]+M*F,b[1],b[2]+R*F],P,.3)}for(let w=0;w<u;w++){let b=.12+.88*w/u,P=v(b),F=v(ps(1,b+.02)),L=v(ps(1.04,b+.1)),B=.95*Math.pow(Nn(ga*(.1+b*.86)),.7)*(.85+e()*.3),Y=(L[0]-P[0])/.1/p,k=(L[1]-P[1])/.1/p,ne=(L[2]-P[2])/.1/p;for(let Z of[-1,1]){let pe=.28+.42*x+e()*.14+y*Z*.3,J=.62,he=[P[0]+(M*Z*(1-pe*.35)+Y*J)*B,P[1]+(k*J-pe)*B,P[2]+(R*Z*(1-pe*.35)+ne*J)*B],Me=[(P[0]+he[0])/2+Y*.05,(P[1]+he[1])/2+.07*B,(P[2]+he[2])/2+ne*.05],Be=F[0]-P[0],le=F[1]-P[1],Te=F[2]-P[2];if(a){let Ae=[Y*f,k*f,ne*f];C(P.map((Ee,ke)=>Ee-Ae[ke]),P.map((Ee,ke)=>Ee+Ae[ke]),he,.19);continue}C([P[0]-Be*.5,P[1]-le*.5,P[2]-Te*.5],[P[0]+Be*.5,P[1]+le*.5,P[2]+Te*.5],Me,.17+.03*e()),C([Me[0]-Y*.05,Me[1]-k*.05,Me[2]-ne*.05],[Me[0]+Y*.05,Me[1]+k*.05,Me[2]+ne*.05],he,.2+.04*e())}}}let m=t(c,null,l);return m.userData=a?{from:48,reach:320}:{reach:48},m},s=(()=>{let a=[],c=[],l=[],f=m=>{let g=m/26,x=(.135+.1*Math.exp(-g*13)+.03*(1-g))*(m%2?1:.93);return[g*g*.95,g,x]};for(let m=0;m<26;m++)for(let g=0;g<9;g++){let x=[[g,m],[g+1,m],[g+1,m+1],[g,m],[g+1,m+1],[g,m+1]];for(let[d,p]of x){let[_,y,v]=f(p),S=d/9*ga*2;a.push(_+Gn(S)*v,y,Nn(S)*-v),c.push(Gn(S),0,-Nn(S)),l.push(d/9,p/26*3.3)}}return t(a,c,null,l)})(),r=a=>{let c=[],l=[],h=[],u=new je,f=a?13:84,m=a?2.2:1;i=77;for(let x=0;x<34;x++){let d=x*2.4,p=1-2*(x+.5)/34,_=Qg(1-p*p)*(.72+e()*.3),y=[_*Gn(d)*2.5,p*1.55+(e()-.5)*.5,_*Nn(d)*2.5];for(let v=0;v<f;v++){let S=[e()-.5,e()-.42,e()-.5],M=Ti(...S)||1,R=.45+.55*e(),C=y.map((L,B)=>L+S[B]/M*R*.82*(B===1?.7:1)),w=new X(e()-.5,e()-.5,e()-.5).normalize(),b=new X(...C).multiplyScalar(.35).add(new X(S[0]/M,S[1]/M+.5,S[2]/M)).normalize(),P=new X().crossVectors(b,w).normalize().multiplyScalar((.11+e()*.06)*m);w.crossVectors(P,b).normalize().multiplyScalar((.056+e()*.03)*m);let F=(L,B)=>c.push(C[0]+P.x*L+w.x*B,C[1]+P.y*L+w.y*B,C[2]+P.z*L+w.z*B);F(-1,0),F(0,-1),F(1,0),F(-1,0),F(1,0),F(0,1),u.setHSL(.24+e()*.05,.5,.1+.09*e()+.03*p);for(let L=0;L<6;L++)l.push(b.x,b.y,b.z),h.push(u.r,u.g,u.b)}}let g=t(c,l,h);return g.userData=a?{from:42,reach:320}:{reach:42},g},o=(()=>{let a=[],c=[],l=[],h=(u,f,m,g)=>{let x=new X(...f).sub(new X(...u)),d=new X(1,0,.3).cross(x).normalize(),p=new X().crossVectors(x,d).normalize(),_=(y,v)=>{let S=y/7*ga*2,M=d.clone().multiplyScalar(Gn(S)).addScaledVector(p,Nn(S)),R=m+(g-m)*v;a.push(u[0]+x.x*v+M.x*R,u[1]+x.y*v+M.y*R,u[2]+x.z*v+M.z*R),c.push(M.x,M.y,M.z),l.push(y/7*.8,v*x.length()/2.6)};for(let y=0;y<7;y++)_(y,0),_(y+1,0),_(y+1,1),_(y,0),_(y+1,1),_(y,1)};h([0,0,0],[.12,2.3,0],.2,.14);for(let u=0;u<5;u++){let f=u*1.3;h([.12,2.2,0],[1.5*Gn(f),3.9+.3*(u%2),1.5*Nn(f)],.1,.035)}return t(a,c,null,l)})();return{crown:n(!1),crownFar:n(!0),trunk:s,canopy:r(!1),canopyFar:r(!0),stem:o}}function i1({surf:i,near:e,trees:t}){let n=1,s=()=>(n=n*16807%2147483647)/2147483647,r=N=>N[Jc(s()*N.length)],o=new Map,a=N=>(o.has(N)||o.set(N,new je(N)),o.get(N)),c=document.createElement("canvas");c.width=1280,c.height=1024;let l=c.getContext("2d");l.textAlign="center",kM.forEach(([N,q,G,A,ue],H)=>{let K=H%2*640,W=Jc(H/2)*128;l.save(),l.beginPath(),l.rect(K,W,640,128),l.clip(),l.fillStyle=G,l.fillRect(K,W,640,128),l.fillStyle=A,l.font=ue,l.fillText(N,K+320,q?W+66:W+84,600),l.font="34px LocalSI, LocalTA, Arial",q&&l.fillText(q,K+320,W+110,590);let ve=l.createLinearGradient(0,W,0,W+128);ve.addColorStop(0,"#fff3"),ve.addColorStop(.3,"#fff0"),ve.addColorStop(1,"#3a2c1a40"),l.fillStyle=ve,l.fillRect(K,W,640,128);for(let $=0;$<26;$++){l.fillStyle="#2a221810";let I=2+s()*9;l.fillRect(K+s()*640,W,I,40+s()*88)}l.restore()});let h=new $s(c);h.colorSpace=cn,h.anisotropy=8;let u=new Sn({map:h,roughness:.42}),f,m=()=>{f={road:new Fi(["lane",2]),paver:new Fi,concrete:new Fi,plaster:new Fi(["top",1]),shutter:new Fi,glass:new Fi(["pane",4]),metal:new Fi,steel:new Fi,cloth:new Fi,signs:new Fi,earth:new Fi}},g=N=>{if(f.metal.i.length){let q=f.metal.mesh(i.metal,!1),{position:G,...A}=q.geometry.attributes,ue=new Map,H=G.array,K=f.metal.i;f.metal.i=[];for(let W=0;W<K.length;W+=3){let ve=Math.floor(H[K[W]*3+2]/26);ue.has(ve)||ue.set(ve,[]),ue.get(ve).push(K[W],K[W+1],K[W+2])}for(let W of ue.values()){let ve=new kt,$=new An,I=new X;ve.setAttribute("position",G);for(let[z,ee]of Object.entries(A))ve.setAttribute(z,ee);ve.setIndex(W);for(let z of W)$.expandByPoint(I.fromArray(H,z*3));ve.boundingBox=$,ve.boundingSphere=$.getBoundingSphere(new Pn);let T=new Jt(ve,i.metal);T.custom=!0,T.receiveShadow=!0,T.userData.far=85,N.add(T)}}for(let[q,G]of Object.entries(f))G.i.length&&N.add(G.mesh(q==="signs"?u:i[q==="steel"?"metal":q],!["road","paver","glass","signs","earth","metal"].includes(q)))},x=(N,q,G)=>{let A=Ti(q[0]-N[0],q[1]-N[1]),ue=(q[0]-N[0])/A,H=(q[1]-N[1])/A,K=H,W=-ue;return K*G[0]+W*G[1]<0&&(K=-K,W=-W),{L:A,N:[K,0,W],U:[ue,0,H],M:[-K,0,-W],W:[-ue,0,-H],at:(ve,$,I)=>[N[0]+ue*ve+K*I,$,N[1]+H*ve+W*I]}},d=[0,1,0],p=[0,-1,0],_=(N,q,G,A,ue,H,K,W,ve)=>N.face([q.at(G,ue,K),q.at(A,ue,K),q.at(A,H,K),q.at(G,H,K)],q.N,[[G,ue],[A,ue],[A,H],[G,H]],W,ve),y=(N,q,G,A,ue,H,K,W,ve,$)=>N.face([q.at(G,A,H),q.at(G,A,K),q.at(G,ue,K),q.at(G,ue,H)],W>0?q.U:q.W,[[H+G,A],[K+G,A],[K+G,ue],[H+G,ue]],ve,$),v=(N,q,G,A,ue,H,K,W,ve,$)=>N.face([q.at(G,K,ue),q.at(A,K,ue),q.at(A,K,H),q.at(G,K,H)],W>0?d:p,[[G,ue+K],[A,ue+K],[A,H+K],[G,H+K]],ve,$),S=(N,q,G,A,ue,H,K,W,ve,$,I="")=>{_(N,q,G,A,ue,H,W,ve,$),y(N,q,G,ue,H,K,W,-1,ve,$),y(N,q,A,ue,H,K,W,1,ve,$),I.includes("t")||v(N,q,G,A,K,W,H,1,ve,$),I.includes("b")||v(N,q,G,A,K,W,ue,-1,ve,$)},M=(N,q,G,A,ue,H=6,K=A)=>{let W=new X(G[0]-q[0],G[1]-q[1],G[2]-q[2]),ve=W.length();W.normalize();let $=new X(ma(W.y)>.9?1:0,ma(W.y)>.9?0:1,0).cross(W).normalize(),I=new X().crossVectors(W,$);for(let T=0;T<H;T++){let z=T/H*ga*2,ee=(T+1)/H*ga*2,oe=(z+ee)/2,ie=(fe,ye,te)=>[ye[0]+($.x*Gn(fe)+I.x*Nn(fe))*te,ye[1]+($.y*Gn(fe)+I.y*Nn(fe))*te,ye[2]+($.z*Gn(fe)+I.z*Nn(fe))*te];N.face([ie(z,q,A),ie(ee,q,A),ie(ee,G,K),ie(z,G,K)],[$.x*Gn(oe)+I.x*Nn(oe),$.y*Gn(oe)+I.y*Nn(oe),$.z*Gn(oe)+I.z*Nn(oe)],[[z*A,0],[ee*A,0],[ee*A,ve],[z*A,ve]],ue)}},R=(N,q,G,A,ue,H,K,W=10)=>{let ve=[],$=[];for(let I=0;I<W;I++){let T=I/W*ga*2;ve.push(q.at(G+Gn(T)*H,A+Nn(T)*H,ue)),$.push([Gn(T)*H,Nn(T)*H])}N.face(ve,q.N,$,K)},C=(N,q,G,A,ue,H,K)=>{let W=K%2/2,ve=1-Jc(K/2)/8,$=N.N[2]*N.U[0]-N.N[0]*N.U[2]<0,I=$?W+.5:W,T=$?W:W+.5;f.signs.face([N.at(q,A,H),N.at(G,A,H),N.at(G,ue,H),N.at(q,ue,H)],N.N,[[I,ve-.125],[T,ve-.125],[T,ve],[I,ve]])};function w(N,q,G,A,ue,H,{cols:K=2,rows:W=1,color:ve="#d9d6cc",shop:$=0,bar:I=.05}={}){let T=a(ve),z=G-q,ee=N.N[2]*N.U[0]-N.N[0]*N.U[2]<0;f.glass.face([N.at(q,A,H),N.at(G,A,H),N.at(G,ue,H),N.at(q,ue,H)],N.N,ee?[[z,0],[0,0],[0,ue-A],[z,ue-A]]:[[0,0],[z,0],[z,ue-A],[0,ue-A]],null,[z,ue-A,s(),$]);let oe=H+.045,ie=f.metal;for(let[fe,ye,te,me]of[[q,G,A,A+I],[q,G,ue-I,ue]])S(ie,N,fe,ye,te,me,H,oe,T);for(let fe=0;fe<=K;fe++){let ye=q+(z-I)*fe/K;S(ie,N,ye,ye+I,A+I,ue-I,H,oe,T,null,"tb")}for(let fe=1;fe<W;fe++){let ye=A+(ue-A)*(W===2?.74:fe/W);S(ie,N,q+I,G-I,ye,ye+I,H,oe-.01,T)}}function b(N,q,G,A,ue,H,K,W,ve,$,I,T,z=!0){let ee=f.plaster;H>q&&_(ee,N,q,H,A,ue,0,I,T),K<G&&_(ee,N,K,G,A,ue,0,I,T),W>A&&_(ee,N,H,K,A,W,0,I,T),ve<ue&&_(ee,N,H,K,ve,ue,0,I,T),y(ee,N,H,W,ve,-$,0,1,I,T),y(ee,N,K,W,ve,-$,0,-1,I,T),v(ee,N,H,K,-$,0,ve,-1,I,T),z&&v(ee,N,H,K,-$,0,W,1,I,T)}function P(N,q,G,A=.08){let ue=a(r(["#d6d4cb","#c9c7bb","#dedcd4"]));S(f.steel,N,q,q+.82,G,G+.56,A,A+.3,ue),R(f.metal,N,q+.31,G+.28,A+.304,.215,a("#26292b")),R(f.metal,N,q+.31,G+.28,A+.308,.06,ue,6);for(let H=-2;H<=2;H++)S(f.metal,N,q+.1,q+.52,G+.275+H*.08,G+.285+H*.08,A+.3,A+.315,ue,null,"tb");for(let H of[.1,.66])S(f.metal,N,q+H,q+H+.05,G-.06,G,0,A+.32,a("#55504a"));M(f.metal,N.at(q+.8,G+.15,.03),N.at(q+.8,G+1.5,.03),.018,a("#d8d3c4"),4)}function F(N,q,G,A,ue,H,K,W,ve,$){let I=[[N,q,G]];if($)for(let[T,z]of[[q,N.W],[G,N.U]]){let ee=N.at(T,0,0),oe=N.at(T,0,ue);I.push([x([ee[0],ee[2]],[oe[0],oe[2]],[z[0],z[2]]),0,ue])}for(let[T,[z,ee,oe]]of I.entries()){let ie=T?0:ue;if(H==="solid")S(f.plaster,z,ee,oe,A,A+.86,ie-.09,ie,ve,W),_(f.plaster,{...z,N:z.M},ee,oe,A,A+.86,ie-.09,ve,W),S(f.plaster,z,ee-.02,oe+.02,A+.86,A+.93,ie-.12,ie+.03,K,W);else{let fe=a(H==="bars"?"#3b4144":H);S(f.metal,z,ee,oe,A+.95,A+1,ie-.05,ie,fe),S(f.metal,z,ee,oe,A+.08,A+.11,ie-.04,ie-.01,fe);let ye=hi(2,hr((oe-ee)/.13));for(let te=0;te<=ye;te++){let me=ee+(oe-ee-.018)*te/ye;_(f.metal,z,me,me+.018,A+.02,A+.95,ie-.015,fe),y(f.metal,z,me,A+.02,A+.95,ie-.033,ie-.015,-1,fe),y(f.metal,z,me+.018,A+.02,A+.95,ie-.033,ie-.015,1,fe)}}}}let L=(N,q,G,A,ue)=>{M(f.metal,N.at(q,A+1.55,ue),N.at(G,A+1.55,ue),.008,a("#d8d8d8"),3);for(let H=q+.1;H<G-.5;H+=.15+s()*.3){let K=.3+s()*.35,W=.5+s()*.5,ve=a(r(["#d9d5cc","#a33b32","#31597d","#d7a63a","#e8e6df","#3d6b56","#c78fa0"]));f.cloth.face([N.at(H,A+1.55,ue),N.at(H+K,A+1.55,ue),N.at(H+K*.96,A+1.55-W,ue+.05),N.at(H+.02,A+1.53-W,ue+.02)],N.N,[[0,0],[1,0],[1,1],[0,1]],ve),H+=K}};function B(N,q,G,A,ue,H,K,W,ve,$,I){let T=ue-A;if(G==="window"){let z=ps(T-1,1.9)/2,ee=(A+ue)/2,oe=H+.95,ie=H+2.35;if(I&&s()<.35||z<.35)return _(f.plaster,N,A,ue,H,K,0,ve,W);if(b(N,A,ue,H,K,ee-z,ee+z,oe,ie,.2,ve,W),w(N,ee-z,ee+z,oe,ie,-.17,{cols:z>.7?3:2,rows:s()<.5?2:1,color:q.frame}),S(f.plaster,N,ee-z-.08,ee+z+.08,oe-.08,oe,0,.09,$,W),I||S(f.plaster,N,ee-z-.22,ee+z+.22,ie+.1,ie+.19,0,.58,$,W),q.grille)for(let fe=ee-z+.12;fe<ee+z;fe+=.14)S(f.metal,N,fe,fe+.016,oe,ie,-.05,-.03,a("#ded9cc"),null,"tb");s()<(I?.22:.34)&&P(N,s()<.5?ee-.41:ps(ue-.9,ee+z+.02),H+.18)}else if(G==="balcony"){let z=ps(T-1,2.5)/2,ee=(A+ue)/2,oe=H+2.3;b(N,A,ue,H,K,ee-z,ee+z,H+.06,oe,.2,ve,W),w(N,ee-z,ee+z,H+.06,oe,-.17,{cols:3,rows:2,color:q.frame}),S(f.concrete,N,A+.2,ue-.2,H-.15,H+.05,0,1.3,$),F(N,A+.22,ue-.22,H+.05,1.27,q.rail,$,W,ve,!0),s()<.3&&L(N,A+.4,ue-.4,H,.95),s()<.35&&P(N,ee+z-.1,H+.06+.35*(s()<.5),.1),s()<.45&&Y(N,s()<.5?A+.5:ue-.5,H+.05,.95)}else if(G==="loggia"){let z=A+.16,ee=ue-.16,oe=H+.02,ie=K-.42,fe=-1.45,ye=(A+ue)/2,te=ps(1.3,(ee-z)/2-.3);b(N,A,ue,H,K,z,ee,oe,ie,1.45,ve,W);let me=q.accent??$;_(f.plaster,N,z,ye-te,oe,ie,fe,me,W),_(f.plaster,N,ye+te,ee,oe,ie,fe,me,W),ie>H+2.25&&_(f.plaster,N,ye-te,ye+te,H+2.25,ie,fe,me,W),w(N,ye-te,ye+te,oe,H+2.25,fe-.02,{cols:3,rows:1,color:"#3d4447"}),S(f.concrete,N,A,ue,H-.16,H+.02,0,.14,a("#cfcabd")),F(N,z,ee,H+.02,-.03,q.rail,$,W,ve,!1),s()<.25&&L(N,z+.3,ee-.3,H,-.7),s()<.35&&P(N,z+.1,H+.05,fe+.06),s()<.4&&Y(N,ee-.5,H+.02,-.5)}else b(N,A,ue,H,K,A,ue,H+.95,K-.5,.22,ve,W),w(N,A,ue,H+.95,K-.5,-.19,{cols:2,rows:1,color:"#4b5356",bar:.06}),S(f.plaster,N,A,ue,K-.5,K-.36,0,.42,$,W)}function Y(N,q,G,A){M(f.concrete,N.at(q,G,A),N.at(q,G+.34,A),.14,a("#a5583a"),7,.19);for(let ue=0;ue<22;ue++){let H=ue*2.4,K=.05+s()*.16,W=.4+s()*.5,ve=a(r(["#4c7a2f","#3b6526","#6c9440","#8d3a5a"]));f.cloth.face([N.at(q,G+.34,A),N.at(q+Gn(H)*K+.05,G+W,A+Nn(H)*K),N.at(q+Gn(H)*(K+.1),G+W-.05,A+Nn(H)*(K+.1)),N.at(q+Gn(H)*K-.04,G+W*.92,A+Nn(H)*K+.05)],[N.N[0]*.6,.8,N.N[2]*.6],[[0,0],[1,0],[1,1],[0,1]],ve)}}function k(N,q,G,A,ue){let H=hi(1,hr(N.L/4.6)),K=N.L/H,W=3.9;for(let ve=0;ve<H;ve++){let $=ve*K,I=$+K,T=$+.22,z=I-.22,ee=s(),oe=q.signs[ve%q.signs.length];if(b(N,$,I,ds-.1,W,T,z,.3,2.95,.5,A,G,!1),_(f.concrete,N,T,z,0,.3,-.02,a("#9c978b")),v(f.concrete,N,T,z,-.5,-.02,.3,1,a("#a7a195")),ee<.3)_(f.shutter,N,T,z,.3,2.95,-.2,a(r(["#a8b0ae","#54789a","#8d9a8a","#b0a48a","#9a4a3a"]))),S(f.metal,N,T,z,2.72,2.95,-.2,-.02,a("#777b7a"));else{let ie=T+(z-T)*.36;if(w(N,T,ie,.3,2.95,-.42,{cols:1,rows:2,color:"#33383a",shop:1}),w(N,ie,z,.3,2.95,-.42,{cols:hi(2,hr((z-ie)/1.3)),rows:1,color:"#33383a",shop:1}),S(f.metal,N,ie-.22,ie-.18,1.05,1.5,-.4,-.32,a("#c8c8c4")),ee>.72)for(let fe=0;fe<3;fe++)S(f.cloth,N,T+.3+fe*.62,T+.78+fe*.62,.17,.55+.16*(fe%2),.25,.66,a(r(["#b38a55","#4b6f8c","#a8452f","#c9b48a"])))}if(S(f.steel,N,$+.1,I-.1,3.02,3.84,0,.16,a("#3a3d3e")),C(N,$+.13,I-.13,3.05,3.81,.166,oe),s()<.45){let ie=a(r(["#9b2f27","#27604f","#2b4f7d","#b98a35","#d8d2c2"])),fe=7,ye=1.65,te=me=>T-.05+(z-T+.1)*me/fe;for(let me=0;me<fe;me++){let ce=(me+(me%2,0))%2?ie:a("#e4dfd1"),Re=[N.N[0]*.38,.92,N.N[2]*.38];f.cloth.face([N.at(te(me),2.95,.17),N.at(te(me+1),2.95,.17),N.at(te(me+1),2.4,ye),N.at(te(me),2.4,ye)],Re,[[0,0],[1,0],[1,1],[0,1]],ce),_(f.cloth,N,te(me),te(me+1),2.2,2.4,ye,ce)}for(let me of[T,z])M(f.steel,N.at(me,2.1,.02),N.at(me,2.4,ye),.016,a("#8a8c8a"),4)}else if(s()<.5){let ie=N.at(0,0,0),fe=$+.06,ye=x([N.at(fe,0,.1)[0],N.at(fe,0,.1)[2]],[N.at(fe,0,1)[0],N.at(fe,0,1)[2]],[N.W[0],N.W[2]]),te={...ye,N:ye.M},me=r(q.signs);S(f.metal,ye,.05,.95,4.15,4.95,-.1,0,a("#3a3d3e")),C(ye,.07,.93,4.17,4.93,.006,me),C(te,.07,.93,4.17,4.93,-.106,me)}}return S(f.concrete,N,-.02,N.L+.02,W,W+.15,0,1.15,a("#c3beb1")),W+.15}function ne(N,q,G,A,ue){let H=hi(2,hr(N.L/4)),K=N.L/H,W=5.1;for(let $=0;$<H;$++){let I=$*K,T=I+K,z=$===Jc(H/2);if(b(N,I,T,0,W,I+.14,T-.14,.22,3.5,.3,A,G),w(N,I+.14,T-.14,.22,3.5,-.26,{cols:z?2:3,rows:z?1:2,color:"#d4d6d3",shop:1}),!z){let ee=r([12,1,5]);C(N,I+.5,T-.5,1.05,1.65,-.205,ee)}}S(f.steel,N,.1,N.L-.1,3.62,5,0,.24,a("#a82523"));let ve=N.L/2;return C(N,ve-3.7,ve+3.7,3.66,4.96,.246,12),S(f.concrete,N,0,N.L,3.5,3.62,0,1.9,a("#d2cdc1")),W}function Z(N,q,G,A,ue){let H=hi(2,hr(N.L/4.4)),K=N.L/H,W=3.7;for(let ve=0;ve<H;ve++){let $=ve*K,I=$+K,T=ve===Jc(H/2)?2:ve%3;if(T===2)b(N,$,I,0,W,$+.5,I-.5,.2,2.9,.6,A,G),w(N,$+.5,I-.5,.2,2.9,-.55,{cols:3,rows:2,color:"#3d4245",shop:1}),S(f.concrete,N,$+.1,I-.1,3,3.16,0,1.7,ue),S(f.concrete,N,$+.3,I-.3,0,.2,-.02,.7,a("#aaa497"));else if(T)b(N,$,I,0,W,$+.35,I-.35,.1,2.7,.3,A,G),_(f.shutter,N,$+.35,I-.35,.1,2.7,-.2,a(r(["#9aa4a6","#7c8c86","#a39a86"])));else{b(N,$,I,0,W,$+.7,I-.7,1.3,2.5,.2,A,G),w(N,$+.7,I-.7,1.3,2.5,-.17,{cols:3,rows:1,color:"#d8d4c8"});for(let z=$+.8;z<I-.7;z+=.15)S(f.metal,N,z,z+.018,1.3,2.5,-.06,-.04,a("#42474a"),null,"tb")}}return W}function pe(N,q){let G=Mp[N];n=N%99991+7,G.frame??=r(["#e2ded2","#5b4636","#d3d2cc","#7a5a40"]),G.grille??=G.floors<5&&s()<.5;let A=q.map(([fe,ye])=>{for(let te=0;te<4;te++){let me=e(fe,ye),ce=me.R?.n==="Marine Drive"?3.1:1.55;if(me.best>=ce)break;let Re=Ti(fe-me.X,ye-me.Z)||1;fe+=(fe-me.X)/Re*(ce-me.best),ye+=(ye-me.Z)/Re*(ce-me.best)}return[fe,ye]}),ue=0;A.forEach(([fe,ye],te)=>{let[me,ce]=A[(te+1)%A.length];ue+=fe*ce-me*ye});let H=Math.sign(ue),K=a(G.tint),W=a(G.trim),ve=G.ground==="super"?5.1:G.ground==="shops"?4.05:3.7,$=(G.ground?ve:3.2)+(G.floors-1)*3.1,I=[$+.9],T={shops:k,super:ne,lobby:Z}[G.ground];A.forEach((fe,ye)=>{let te=A[(ye+1)%A.length],me=Ti(te[0]-fe[0],te[1]-fe[1]);if(me<.6)return;let ce=x(fe,te,[(te[1]-fe[1])*H,-(te[0]-fe[0])*H]),Re=ce.N[0]<-.55?"front":ce.N[0]>.55?"back":"side";if(Re==="back")_(f.plaster,ce,0,me,0,$,0,K,I);else{let Ze=0,We=Re==="front";We&&T&&(Ze=T(ce,G,I,K,W));let ze=hi(1,hr(me/(We?G.bay:G.bay+.7))),et=me/ze,tt=We?G.plan:"window",bt=($-Ze)/hi(1,hr(($-Ze)/3.1));for(let j=Ze;j<$-.5;j+=bt){We&&G.plan==="window"&&j>0&&S(f.plaster,ce,0,me,j-.07,j+.07,0,.07,W,I);for(let Ue=0;Ue<ze;Ue++)B(ce,G,tt,Ue*et,Ue*et+et,j,j+bt,I,K,W,!We)}for(let j of We?[.18,me-.18]:[me*.5])M(f.metal,ce.at(j,.1,.07),ce.at(j,$+.1,.07),.05,a(r(["#b9b7ae","#8c8f8c","#cfcabb"])),5)}G.roof!=="hip"&&(S(f.plaster,ce,0,me,$,$+.82,-.16,0,K,I,"tb"),_(f.plaster,{...ce,N:ce.M},0,me,$,$+.82,-.16,K,I),S(f.concrete,ce,-.04,me+.04,$+.82,$+.92,-.2,.06,W))});let z=A.map(([fe,ye])=>new Xe(fe,ye)),ee=(fe,ye,te,me=z)=>{for(let ce of Wi.triangulateShape(me,[]))fe.face(ce.map(Re=>[me[Re].x,ye,me[Re].y]),d,ce.map(Re=>[me[Re].x,me[Re].y]),te)},oe=A.reduce((fe,ye)=>fe+ye[0],0)/A.length,ie=A.reduce((fe,ye)=>fe+ye[1],0)/A.length;if(G.roof==="hip"&&A.length===4){let fe=A.map(([Se,Pe])=>{let Oe=Ti(Se-oe,Pe-ie);return[Se+(Se-oe)/Oe*.9,Pe+(Pe-ie)/Oe*.9]}),ye=(Se,Pe)=>Ti(Se[0]-Pe[0],Se[1]-Pe[1]),te=ye(fe[0],fe[1])>ye(fe[1],fe[2])?fe:[fe[1],fe[2],fe[3],fe[0]],me=(Se,Pe)=>[(Se[0]+Pe[0])/2,(Se[1]+Pe[1])/2],ce=me(te[1],te[2]),Re=me(te[3],te[0]),Ze=ye(ce,Re),We=ye(te[1],te[2])/2,ze=[ce[0]+(Re[0]-ce[0])*We/Ze,ce[1]+(Re[1]-ce[1])*We/Ze],et=[Re[0]+(ce[0]-Re[0])*We/Ze,Re[1]+(ce[1]-Re[1])*We/Ze],tt=$+2.2,bt=a("#a4583f"),j=Se=>{let Pe=Se.map(([Le,Ge,dt])=>new X(Le,dt,Ge)),Oe=new X().crossVectors(Pe[1].clone().sub(Pe[0]),Pe[2].clone().sub(Pe[0])).normalize();Oe.y<0&&Oe.negate();let ct=Pe[1].clone().sub(Pe[0]).normalize(),Ht=new X().crossVectors(Oe,ct);f.shutter.face(Pe.map(Le=>Le.toArray()),Oe.toArray(),Pe.map(Le=>[Le.dot(Ht),Le.dot(ct)*1.6]),bt)},Ue=Se=>[...Se,$-.12],ge=Se=>[...Se,tt];j([Ue(te[0]),Ue(te[1]),ge(ze),ge(et)]),j([Ue(te[2]),Ue(te[3]),ge(et),ge(ze)]),j([Ue(te[1]),Ue(te[2]),ge(ze)]),j([Ue(te[3]),Ue(te[0]),ge(et)]);for(let Se of Wi.triangulateShape(fe.map(Pe=>new Xe(...Pe)),[]))f.concrete.face(Se.map(Pe=>[fe[Pe][0],$-.13,fe[Pe][1]]),p,Se.map(Pe=>fe[Pe]),W)}else{ee(f.concrete,$+.02,a("#8f8a7f"));let fe=x([oe-2,ie],[oe+2,ie],[0,1]);S(f.plaster,fe,0,3.2,$,$+2.5,-1.4,1.4,K,I),v(f.concrete,fe,-.2,3.4,-1.6,1.6,$+2.62,1,W),S(f.concrete,fe,-.2,3.4,$+2.5,$+2.62,-1.6,1.6,W);for(let ye=0;ye<(G.floors>4?3:2);ye++){let te=A[0][0]*.45+oe*.55+ye*1.7,me=A[0][1]*.45+ie*.55,ce=a(G.floors%2?"#1d2023":"#2c5f95");M(f.metal,[te,$+.9,me],[te,$+2.1,me],.66,ce,12),M(f.metal,[te,$+2.1,me],[te,$+2.45,me],.66,ce,12,.24),M(f.metal,[te,$,me],[te,$+.9,me],.5,a("#77736a"),4)}}}let J=[];function he(N,q,G,A,ue,H,K,W,ve=[]){let $=[q];for(;$.at(-1)<G-.01;){let I=$.at(-1),T=ve.some(z=>ma(I-z)<9);$.push(ps(G,I+(T?1:4)))}for(let I=1;I<$.length;I++){let T=$[I-1],z=$[I],ee=(T+z)/2,oe=W?ve.some(fe=>ma(ee-fe)<wi+Qi)?1:2:0,ie=(fe,ye)=>{let[te,me]=N.at(fe,ye);return[te,K,me]};f.road.face([ie(T,A),ie(z,A),ie(z,ue),ie(T,ue)],d,[[A,T],[A,z],[ue,z],[ue,T]],null,[H,oe])}}function Me(N,q,G){let A=N.map((W,ve)=>{let $=N[hi(0,ve-1)],I=N[ps(N.length-1,ve+1)],T=Ti(I[0]-$[0],I[1]-$[1])||1;return[-(I[1]-$[1])/T,(I[0]-$[0])/T]}),ue=[],H=0,K=(W,ve,$)=>[N[W][0]+A[W][0]*ve,$,N[W][1]+A[W][1]*ve];for(let W=0;W<N.length;W++){let ve=N[W][2]??q;if(ue.push([K(W,ve,0)[0],K(W,ve,0)[2]]),!W)continue;let $=Ti(N[W][0]-N[W-1][0],N[W][1]-N[W-1][1]),I=H+$,T=W-1,z=[-(A[W][0]+A[T][0])/2,0,-(A[W][1]+A[T][1])/2],ee=N[T][2]??q,oe=a(G(N[T])?W%2?"#d9d6cb":"#2b2b2b":"#b3ada0"),ie=ds+.008;f.concrete.face([K(T,0,-.05),K(W,0,-.05),K(W,0,ie-.03),K(T,0,ie-.03)],z,[[H,0],[I,0],[I,.2],[H,.2]],oe),f.concrete.face([K(T,0,ie-.03),K(W,0,ie-.03),K(W,.035,ie),K(T,.035,ie)],[z[0]*.7,.7,z[2]*.7],[[H,.2],[I,.2],[I,.25],[H,.25]],oe),f.concrete.face([K(T,.035,ie),K(W,.035,ie),K(W,.16,ie),K(T,.16,ie)],d,[[H,.25],[I,.25],[I,.38],[H,.38]],oe),f.concrete.face([K(T,-.38,.024),K(W,-.38,.024),K(W,0,.03),K(T,0,.03)],d,[[H,1],[I,1],[I,1.38],[H,1.38]],a("#7d796f")),f.paver.face([K(T,.16,ds),K(W,.16,ds),K(W,ve,ds),K(T,ee,ds)],d,[[H,.16],[I,.16],[I,ve],[H,ee]]),H=I}return ue}let Be=(N,q,G)=>{let[A,ue]=fn.at(q+G*(wi+Qi),en),[H,K]=fn.at(q+G*(wi+Qi+2),en),[W,ve]=N.at(en+Qi,-G*wi),[$,I]=N.at(en+Qi+2,-G*wi),T=H-A,z=K-ue,ee=$-W,oe=I-ve,ie=((W-A)*oe-(ve-ue)*ee)/(T*oe-z*ee),fe=A+T*ie,ye=ue+z*ie,te=[];for(let me=0;me<=8;me++){let ce=me/8,Re=(1-ce)**2,Ze=2*ce*(1-ce),We=ce*ce;te.push([A*Re+fe*Ze+W*We,ue*Re+ye*Ze+ve*We,2.7-1.35*ce])}return te};function le(N,q,G,A){for(let ue=1;ue<N.length;ue++){let H=N[ue-1],K=N[ue],W=x(H,K,[-1,0]),ve=[q+ds],$=a(G);if(A===ue){Te(W,q);continue}_(f.plaster,W,0,W.L,0,q,0,$,ve),_(f.plaster,{...W,N:W.M},0,W.L,0,q,-.15,$,ve),S(f.concrete,W,-.03,W.L+.03,q,q+.08,-.19,.04,a("#c9c3b5"));for(let I=0;I<=W.L+.01;I+=hi(1.6,W.L/hi(1,hr(W.L/3.2))))S(f.plaster,W,hi(-.02,I-.15),ps(W.L+.02,I+.15),0,q+.16,-.19,.05,$,ve)}}function Te(N,q){for(let[G,A]of[[.05,N.L/2-.02],[N.L/2+.02,N.L-.05]]){let ue=a("#2e3a3c");for(let H of[.28,1,q-.05])S(f.metal,N,G,A,H,H+.05,-.1,-.05,ue);for(let H=G;H<A;H+=.13)S(f.metal,N,H,H+.022,.25,q+.08,-.09,-.06,ue,null,"tb")}}let Ae=(N,q,G,A,ue="#17181a")=>{let H=N;for(let K=1;K<=9;K++){let W=K/9,ve=[N[0]+(q[0]-N[0])*W,N[1]+(q[1]-N[1])*W-G*4*W*(1-W),N[2]+(q[2]-N[2])*W];M(f.metal,H,ve,A,a(ue),3),H=ve}};function Ee({from:N,to:q,a:G,b:A},ue){n=hr(G*7)+3,he(fn,G,A,-en-.35,en+Qi+.3,en,.02,!0,[Sp,Qc,el]);let H=[],K=(te,me)=>{let[ce,Re]=fn.at(te,me);H.push([ce,Re,2.7])};if(N){for(let te=N.end;te>en+Qi+.6;te-=1.5)H.push([...N.at(te,-wi),1.35]);H.push(...Be(N,G,1).reverse())}else K(G,en);let W=N?G+wi+Qi:G,ve=q?A-wi-Qi:A,$=Math.ceil((ve-W)/1);for(let te=1;te<$;te++)K(W+(ve-W)*te/$,en);if(q){H.push(...Be(q,A,-1));for(let te=en+Qi+.9;te<q.end;te+=1.5)H.push([...q.at(te,wi),1.35])}else K(A,en);let T=Me(H,2.7,te=>[G,A].some((me,ce)=>(ce?q:N)&&Ti(te[0]-fn.at(me,en)[0],te[1]-fn.at(me,en)[1])<15)),z=[q?null:fn.at(A,48),N?null:fn.at(G,48)].filter(Boolean),ee=[...T,...z].map(te=>new Xe(...te));for(let te of Wi.triangulateShape(ee,[]))f.concrete.face(te.map(me=>[ee[me].x,ds-.006,ee[me].y]),d,te.map(me=>[ee[me].x,ee[me].y]),a("#a49c8c"));let oe=[],ie=Math.ceil(A-G);for(let te=0;te<=ie;te++)oe.push(fn.at(A-(A-G)*te/ie,-en));let fe=Me(oe,1.75,()=>!1);for(let te=1;te<fe.length;te++){let me=fe[te-1],ce=fe[te],Re=ze=>{let et=A-(A-G)*ze/ie,[tt,bt]=fn.at(et,-en-3.2);return[tt,-.1,bt]},Ze=ds+.01;f.concrete.face([[me[0],Ze,me[1]],[ce[0],Ze,ce[1]],...[te,te-1].map(ze=>{let[et,tt]=fn.at(A-(A-G)*ze/ie,-en-1.9);return[et,Ze,tt]})],d,[[0,te],[0,te+1],[.15,te+1],[.15,te]],a("#a8a295"));let We=ze=>{let[et,tt]=fn.at(A-(A-G)*ze/ie,-en-1.9);return[et,ds+.01,tt]};f.earth.face([We(te-1),We(te),Re(te),Re(te-1)],[-.2,.98,0],[[0,0],[0,0],[0,0],[0,0]])}N&&he(N,en-1,N.end,-wi-.1,wi+.1,wi,.016,!1);for(let te=G+5;te<A-4;te+=12+s()*6){let[me,ce]=fn.at(te,-en-2.55);ue.palm(me,ce)}let ye=null;for(let te=G+(N?13:4);te<A-(q?10:0);te+=33+s()*4){let[me,ce]=fn.at(te,en+.62),[Re,Ze]=fn.at(te,en-2.1),[We,ze]=fn.at(te+1,en+.62),et=a("#a7a298"),tt=Ti(We-me,ze-ce),bt=(We-me)/tt,j=(ze-ce)/tt,Ue=-j,ge=bt;M(f.concrete,[me,0,ce],[me,9.2,ce],.17,et,8,.1);let Se=[[8.75,.9],[8.1,.75]];for(let[Le,Ge]of Se)M(f.steel,[me-Ue*Ge,Le,ce-ge*Ge],[me+Ue*Ge,Le,ce+ge*Ge],.045,a("#5d5a54"),4);M(f.steel,[me,7.5,ce],[me+(Re-me)*.55,8.25,ce+(Ze-ce)*.55],.035,a("#8b8f90"),5),M(f.metal,[me+(Re-me)*.55,8.25,ce+(Ze-ce)*.55],[Re,8.3,Ze],.035,a("#8b8f90"),5);let Pe=x([Re-bt*.14,Ze-j*.14],[Re+bt*.14,Ze+j*.14],[-Ue,-ge]);S(f.metal,Pe,0,.28,8.22,8.34,-.35,.4,a("#b9bcbb")),v(f.metal,Pe,.03,.25,-.3,.35,8.215,-1,a("#f4f1e2"));let Oe=[];for(let[Le,Ge]of Se)for(let dt of Le>8.5?[-1,0,1]:[-1,1]){let at=[me+Ue*Ge*dt*.95,Le+.14,ce+ge*Ge*dt*.95];M(f.metal,[at[0],Le+.02,at[2]],at,.03,a("#6b3a2a"),5),Oe.push(at)}Oe.push([me+Ue*.12,6.9,ce+ge*.12],[me+Ue*.12,6.6,ce+ge*.12]),M(f.metal,[me,6.4,ce],[me,7.1,ce],.14,a("#34383a"),6),ye&&Oe.forEach((Le,Ge)=>Ae(ye[Ge],Le,Ge<5?.45+.05*Ge:.8+.12*Ge,Ge<5?.013:.026)),ye=Oe;let ct=fn.at(te+3,en+4.2);if(e(...ct).best>2.5&&Ae([me,6.7,ce],[ct[0],5.6,ct[1]],.3,.012),s()<.4){let Le=x([me-bt*.3,ce-j*.3],[me+bt*.3,ce+j*.3],[-Ue,-ge]);S(f.metal,Le,.05,.55,1.7,2.3,.14,.32,a("#8c9391"))}}for(let te=G+10;te<A;te+=24){let[me,ce]=fn.at(te,-en+.2),[Re,Ze]=fn.at(te+.6,-en+.2),We=x([me,ce],[Re,Ze],[1,0]);v(f.metal,We,0,.6,-.14,.16,.036,1,a("#26282a"));for(let ze=0;ze<5;ze++)v(f.metal,We,.05+ze*.11,.1+ze*.11,-.12,.14,.04,1,a("#5d5f5e"))}}let ke=(N,q,G,A=1)=>N.tree(q,G,A*(.85+s()*.35));function Je(N,q){let G=(A,ue)=>{let H=fn.locate(fn.P.reduce((K,W)=>ma(W[1]-A)<ma(K[1]-A)?W:K)[0],A).s;return fn.at(H,ue)};if(N==="0:2"){le([G(449,11.6),G(444.5,11.6),G(440.5,11.6),G(429,11.6)],1.75,"#dcd3bd",2);for(let[A,ue,H]of[[447,15,1],[434,16,1.25],[430.5,19.5,1],[448,22,1.1],[439,27,.9]])ke(q,...G(A,ue),H);for(let A of[445,441.6,437.5,433])q.bush(...G(A,12.9));J.push({z:442,x:G(442.4,20)[0],Z:442.4,a:1.35},{z:438,x:G(438.6,19)[0],Z:438.6,a:1.4}),le([G(369,10.8),G(365.6,10.8)],2,"#cbbfa6"),ke(q,...G(367.5,16),1),le([G(343,10.6),G(340.4,10.6),G(337.6,10.6)],1.9,"#d6cdb9",2),ke(q,...G(339,17),1.15),ke(q,...G(341,26),1),le([G(322,11),G(318.5,11),G(315.5,11)],1.8,"#c9c6b9",1),ke(q,...G(317.5,18),1.2),ke(q,...G(320,27),1)}else{le([G(488,12),G(483,12),G(479,12),G(473.5,12)],1.9,"#d3c6a8",2);for(let[A,ue,H]of[[485.5,15.5,1.2],[476.5,17,1.1],[481,24,1.3],[474,27,1]])ke(q,...G(A,ue),H);for(let A of[486.5,476,474.4])q.bush(...G(A,13.3));J.push({z:481,x:G(480.6,18)[0],Z:480.6,a:1.35}),ke(q,...G(523,14),1)}}let He=(N,q)=>N>20&&N<170&&q>240&&q<605;return i.crossings.value=[Qc-8,Qc+8,el-8,el+8],{signal:N=>N?[wi+Qi+2,en+.85]:[en+Qi+1.5,wi+.75],spots:J,ownsRoad:N=>t1.has(e1(N.x,N.z,N.u,N.v)),ownsHouse:N=>!!Mp[N.id],covers(N,q){if(!He(N,q))return!1;let G=fn.locate(N,q);return G.o>-en-4&&G.o<46},height(N,q){return this.covers(N,q)&&e(N,q).best>.05&&fn.locate(N,q).o>-en-1.9?ds:0},build(N,q,G){let A=N.items.filter(H=>H.k==="b"&&Mp[H.id]),ue=OM.filter(H=>H.cell===N.key);if(!(!A.length&&!ue.length)){m();for(let H of A)pe(H.id,H.p);for(let H of ue)Ee(H,G);if(ue.length){for(let K=J.length;K--;)J[K].cell===N.key&&J.splice(K,1);let H=J.length;Je(N.key,G);for(let K=H;K<J.length;K++)J[K].cell=N.key}g(q)}}}}function Nu(i,e,t=0,n=i.length-1,s=zM){for(;n>t;){if(n-t>600){let c=n-t+1,l=e-t+1,h=Math.log(c),u=.5*Math.exp(2*h/3),f=.5*Math.sqrt(h*u*(c-u)/c)*(l-c/2<0?-1:1),m=Math.max(t,Math.floor(e-l*u/c+f)),g=Math.min(n,Math.floor(e+(c-l)*u/c+f));Nu(i,e,m,g,s)}let r=i[e],o=t,a=n;for(tl(i,t,e),s(i[n],r)>0&&tl(i,t,n);o<a;){for(tl(i,o,a),o++,a--;s(i[o],r)<0;)o++;for(;s(i[a],r)>0;)a--}s(i[t],r)===0?tl(i,t,a):(a++,tl(i,a,n)),a<=e&&(t=a+1),e<=a&&(n=a-1)}}function tl(i,e,t){let n=i[e];i[e]=i[t],i[t]=n}function zM(i,e){return i<e?-1:i>e?1:0}var sl=class{constructor(e=9){this._maxEntries=Math.max(4,e),this._minEntries=Math.max(2,Math.ceil(this._maxEntries*.4)),this.clear()}all(){return this._all(this.data,[])}search(e){let t=this.data,n=[];if(!Fu(e,t))return n;let s=this.toBBox,r=[];for(;t;){for(let o=0;o<t.children.length;o++){let a=t.children[o],c=t.leaf?s(a):a;Fu(e,c)&&(t.leaf?n.push(a):Ap(e,c)?this._all(a,n):r.push(a))}t=r.pop()}return n}collides(e){let t=this.data;if(!Fu(e,t))return!1;let n=[];for(;t;){for(let s=0;s<t.children.length;s++){let r=t.children[s],o=t.leaf?this.toBBox(r):r;if(Fu(e,o)){if(t.leaf||Ap(e,o))return!0;n.push(r)}}t=n.pop()}return!1}load(e){if(!(e&&e.length))return this;if(e.length<this._minEntries){for(let n=0;n<e.length;n++)this.insert(e[n]);return this}let t=this._build(e.slice(),0,e.length-1,0);if(!this.data.children.length)this.data=t;else if(this.data.height===t.height)this._splitRoot(this.data,t);else{if(this.data.height<t.height){let n=this.data;this.data=t,t=n}this._insert(t,this.data.height-t.height-1,!0)}return this}insert(e){return e&&this._insert(e,this.data.height-1),this}clear(){return this.data=_a([]),this}remove(e,t){if(!e)return this;let n=this.data,s=this.toBBox(e),r=[],o=[],a,c,l;for(;n||r.length;){if(n||(n=r.pop(),c=r[r.length-1],a=o.pop(),l=!0),n.leaf){let h=VM(e,n.children,t);if(h!==-1)return n.children.splice(h,1),r.push(n),this._condense(r),this}!l&&!n.leaf&&Ap(n,s)?(r.push(n),o.push(a),a=0,c=n,n=n.children[0]):c?(a++,n=c.children[a],l=!1):n=null}return this}toBBox(e){return e}compareMinX(e,t){return e.minX-t.minX}compareMinY(e,t){return e.minY-t.minY}toJSON(){return this.data}fromJSON(e){return this.data=e,this}_all(e,t){let n=[];for(;e;)e.leaf?t.push(...e.children):n.push(...e.children),e=n.pop();return t}_build(e,t,n,s){let r=n-t+1,o=this._maxEntries,a;if(r<=o)return a=_a(e.slice(t,n+1)),xa(a,this.toBBox),a;s||(s=Math.ceil(Math.log(r)/Math.log(o)),o=Math.ceil(r/Math.pow(o,s-1))),a=_a([]),a.leaf=!1,a.height=s;let c=Math.ceil(r/o),l=c*Math.ceil(Math.sqrt(o));s1(e,t,n,l,this.compareMinX);for(let h=t;h<=n;h+=l){let u=Math.min(h+l-1,n);s1(e,h,u,c,this.compareMinY);for(let f=h;f<=u;f+=c){let m=Math.min(f+c-1,u);a.children.push(this._build(e,f,m,s-1))}}return xa(a,this.toBBox),a}_chooseSubtree(e,t,n,s){for(;s.push(t),!(t.leaf||s.length-1===n);){let r=1/0,o=1/0,a;for(let c=0;c<t.children.length;c++){let l=t.children[c],h=Tp(l),u=WM(e,l)-h;u<o?(o=u,r=h<r?h:r,a=l):u===o&&h<r&&(r=h,a=l)}t=a||t.children[0]}return t}_insert(e,t,n){let s=n?e:this.toBBox(e),r=[],o=this._chooseSubtree(s,this.data,t,r);for(o.children.push(e),il(o,s);t>=0&&r[t].children.length>this._maxEntries;)this._split(r,t),t--;this._adjustParentBBoxes(s,r,t)}_split(e,t){let n=e[t],s=n.children.length,r=this._minEntries;this._chooseSplitAxis(n,r,s);let o=this._chooseSplitIndex(n,r,s),a=_a(n.children.splice(o,n.children.length-o));a.height=n.height,a.leaf=n.leaf,xa(n,this.toBBox),xa(a,this.toBBox),t?e[t-1].children.push(a):this._splitRoot(n,a)}_splitRoot(e,t){this.data=_a([e,t]),this.data.height=e.height+1,this.data.leaf=!1,xa(this.data,this.toBBox)}_chooseSplitIndex(e,t,n){let s,r=1/0,o=1/0;for(let a=t;a<=n-t;a++){let c=nl(e,0,a,this.toBBox),l=nl(e,a,n,this.toBBox),h=XM(c,l),u=Tp(c)+Tp(l);h<r?(r=h,s=a,o=u<o?u:o):h===r&&u<o&&(o=u,s=a)}return s||n-t}_chooseSplitAxis(e,t,n){let s=e.leaf?this.compareMinX:GM,r=e.leaf?this.compareMinY:HM,o=this._allDistMargin(e,t,n,s),a=this._allDistMargin(e,t,n,r);o<a&&e.children.sort(s)}_allDistMargin(e,t,n,s){e.children.sort(s);let r=this.toBBox,o=nl(e,0,t,r),a=nl(e,n-t,n,r),c=Uu(o)+Uu(a);for(let l=t;l<n-t;l++){let h=e.children[l];il(o,e.leaf?r(h):h),c+=Uu(o)}for(let l=n-t-1;l>=t;l--){let h=e.children[l];il(a,e.leaf?r(h):h),c+=Uu(a)}return c}_adjustParentBBoxes(e,t,n){for(let s=n;s>=0;s--)il(t[s],e)}_condense(e){for(let t=e.length-1,n;t>=0;t--)e[t].children.length===0?t>0?(n=e[t-1].children,n.splice(n.indexOf(e[t]),1)):this.clear():xa(e[t],this.toBBox)}};function VM(i,e,t){if(!t)return e.indexOf(i);for(let n=0;n<e.length;n++)if(t(i,e[n]))return n;return-1}function xa(i,e){nl(i,0,i.children.length,e,i)}function nl(i,e,t,n,s){s||(s=_a(null)),s.minX=1/0,s.minY=1/0,s.maxX=-1/0,s.maxY=-1/0;for(let r=e;r<t;r++){let o=i.children[r];il(s,i.leaf?n(o):o)}return s}function il(i,e){return i.minX=Math.min(i.minX,e.minX),i.minY=Math.min(i.minY,e.minY),i.maxX=Math.max(i.maxX,e.maxX),i.maxY=Math.max(i.maxY,e.maxY),i}function GM(i,e){return i.minX-e.minX}function HM(i,e){return i.minY-e.minY}function Tp(i){return(i.maxX-i.minX)*(i.maxY-i.minY)}function Uu(i){return i.maxX-i.minX+(i.maxY-i.minY)}function WM(i,e){return(Math.max(e.maxX,i.maxX)-Math.min(e.minX,i.minX))*(Math.max(e.maxY,i.maxY)-Math.min(e.minY,i.minY))}function XM(i,e){let t=Math.max(i.minX,e.minX),n=Math.max(i.minY,e.minY),s=Math.min(i.maxX,e.maxX),r=Math.min(i.maxY,e.maxY);return Math.max(0,s-t)*Math.max(0,r-n)}function Ap(i,e){return i.minX<=e.minX&&i.minY<=e.minY&&e.maxX<=i.maxX&&e.maxY<=i.maxY}function Fu(i,e){return e.minX<=i.maxX&&e.minY<=i.maxY&&e.maxX>=i.minX&&e.maxY>=i.minY}function _a(i){return{children:i,height:1,leaf:!0,minX:1/0,minY:1/0,maxX:-1/0,maxY:-1/0}}function s1(i,e,t,n,s){let r=[e,t];for(;r.length;){if(t=r.pop(),e=r.pop(),t-e<=n)continue;let o=e+Math.ceil((t-e)/n/2)*n;Nu(i,o,e,t,s),r.push(e,o,o,t)}}var Bu=new URLSearchParams(location.search).get("look")!=="old",ot=i=>document.querySelector(i),{sin:it,cos:rt,abs:jt,min:Hn,max:Bi,floor:r1,PI:bn,hypot:ln,atan2:qM}=Math,rl=Pc.clamp,Ep=899,ui=()=>(Ep=Ep*16807%2147483647)/2147483647,ms=i=>i[Math.floor(ui()*i.length)],Ou=[["kia","Kia Sorento","SUV","Obsidian black","#14181b",32,5.8,.218],["alto","Suzuki Alto","Hatchback","Cherry red","#ee2725",25,4.7,.279],["bike","Street Bike","Motorcycle","Cobalt blue","#1b88e1",36,7,.32],["tuk","Tuk Tuk","Three-wheeler","Classic red","#ee422d",18,4.6,.29]],$n=+sessionStorage.car||0,ol,o1=[];function Rp(i){$n=i;let[e,t,n,s,r]=Ou[i];ot("#model").textContent=t,ot("#vehicle").src=e+"Front.webp",ot("#type span").textContent=n+"  \xB7  "+s,ot("#type i").style.background=r,o1.forEach((o,a)=>o.setAttribute("aria-pressed",i===a))}Ou.forEach(([i,e],t)=>{let n=document.createElement("button");n.innerHTML='<img src="'+i+'Front.webp" alt="">'+e,n.onclick=()=>Rp(t),o1.push(n),ot("#go").before(n)});Rp($n);var YM=fetch("atlas.json").then(i=>i.json()).then(i=>{ol=i,i.starts.forEach(([e],t)=>ot("#area").add(new Option(e,t))),ot("#area").value=sessionStorage.place||0});ot("#return").onclick=()=>location.reload();ot("#go").onclick=async()=>{ot("#load").hidden=!1;try{await YM,sessionStorage.car=$n,sessionStorage.place=ot("#area").value,ot("#garage").hidden=!0,await ZM()}catch(i){ot("#load span").textContent=i.message,console.error(i)}};window.onkeydown=i=>{i.target.tagName!="SELECT"&&((i.key=="ArrowRight"||i.key=="ArrowLeft")&&Rp(($n+(i.key=="ArrowLeft"?3:1))%4),i.key=="Enter"&&i.target===document.body&&ot("#go").click())};async function ZM(){let i=ot("#view").getContext("webgl2",{antialias:!Bu,...Bu&&{alpha:!1,depth:!1},powerPreference:"high-performance"}),e=!!i,t=e?new au({context:i,canvas:ot("#view"),antialias:!Bu,powerPreference:"high-performance"}):{shadowMap:{},setPixelRatio(){},setSize(E,U){ot("#view").width=E*a,ot("#view").height=U*a,ot("#view").style.width=E+"px",ot("#view").style.height=U+"px"},render:d1},n=new Or,s=e&&Bu&&!!i.getExtension("EXT_color_buffer_float"),r=new In(59,1,s?.25:.14,3500),o=e?Hn(devicePixelRatio,1.35):.75,a=o;function c(){r.aspect=innerWidth/innerHeight,r.updateProjectionMatrix(),t.setPixelRatio(a),t.setSize(innerWidth,innerHeight)}onresize=c,c();let[l,h,,,,u,f,m]=Ou[$n],g=ol.starts[+ot("#area").value],x,d,p,_,y,v,S=0,M={},R=!1,C=0,w,b,P,F=!0,L=Zu();function B(){L=Zu();let[,E,U,V]=g;p=v=V,x=E-2.35*rt(V),d=U+2.35*it(V),_=y=0}B();let Y=new Worker("stream.js"),k=new Map,ne=[],Z=[],pe=[],J=[],he=[],Me=!1,Be,le,Te=!0,Ae={},Ee,ke,Je=new Promise((E,U)=>{Ee=E,ke=U});function He(){if(Me||he.length)return;let E=Math.floor(x/160),U=Math.floor(d/160);E===Be&&U===le||(Me=!0,Y.postMessage({cx:E,cz:U,keep:[...k.keys()],keys:Te?ol.keys:null}),Te=!1)}Y.onerror=()=>ke(Error("Map worker could not start")),Y.onmessage=({data:E})=>{if(Me=!1,E.error){k.size?(ot("#status").hidden=!1,ot("#status").textContent="Retrying road download\u2026",Me=!0,setTimeout(()=>Me=!1,1800)):ke(Error(E.error));return}ot("#status").hidden=!0,Be=E.cx,le=E.cz,Ae=E;for(let[V,Q]of k)(jt(Q.i-Be)>2||jt(Q.j-le)>2)&&(n.remove(Q.root),Q.root.traverse(O=>{O.isInstancedMesh&&O.dispose(),O.custom&&O.geometry.dispose()}),k.delete(V));for(let V of E.cells)V.root=new Bn,k.set(V.key,V);let U=[...k.values()].flatMap(V=>V.items);ne=U.filter(V=>V.k=="r"),Z=U.filter(V=>V.k=="t"),J=U.filter(V=>V.k=="g"||V.k=="w"),q.clear().load(ne.map(V=>({minX:Hn(V.x,V.u)-10,maxX:Bi(V.x,V.u)+10,minY:Hn(V.z,V.v)-10,maxY:Bi(V.z,V.v)+10,t:V}))),he=E.cells.sort((V,Q)=>ln(V.i-Be,V.j-le)-ln(Q.i-Be,Q.j-le)),Ee()},He();function N(E){let U=Math.floor(E/20),V=ol.shore[U]??-6800,Q=ol.shore[U+1]??V;return V+(Q-V)*(E/20-U)}let q=new sl;function G(E,U){let V=1e6,Q,O,se;for(let{t:de}of q.search({minX:E-4,minY:U-4,maxX:E+4,maxY:U+4})){let we=rl(((E-de.x)*(de.u-de.x)+(U-de.z)*(de.v-de.z))/de.d**2,0,1),Ce=de.x+we*(de.u-de.x),Ie=de.z+we*(de.v-de.z),Ne=ln(E-Ce,U-Ie)-de.w/2;Ne<V&&(V=Ne,Q=de,O=Ce,se=Ie)}return{best:V,R:Q,X:O,Z:se}}let A=new Image;A.src=l+"Rear.webp";let[ue,H]=await Promise.all([e?new lu().loadAsync(l+".glb"):Promise.resolve({scene:new Bn}),s?null:new hs().loadAsync("sky.jpg"),Je,A.decode(),Promise.allSettled([document.fonts.load("32px LocalSI"),document.fonts.load("32px LocalTA")])]),K=new Xr(16773077,2.68);n.add(K,K.target),s||(H.colorSpace=cn,H.mapping=qo,n.environment=H,n.environmentIntensity=.58,n.background=H,n.backgroundRotation.y=2.65,n.fog=new Ya(12772854,.00415),n.add(new gc(12836351,16764560,1.47))),t.shadowMap.enabled=!0,t.shadowMap.type=Xo,K.castShadow=!0,K.shadow.mapSize.set(1024,1024),Object.assign(K.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:170}),K.shadow.normalBias=.035,K.shadow.bias=-25e-5;let W=s&&n1(),[ve,$]=s?await Promise.all([zg({r:t,s:n,cam:r,sun:K}),Jg(t)]):[];s&&(ot("#shade").style.background="linear-gradient(#0a162433,transparent 18%)");let I=E=>s?new Sn({roughness:.85,...E}):new fc(E),T=E=>s?new Sn({map:E,roughness:.5}):new Yn({map:E}),z=s?i1({surf:$,near:G}):null;function ee(E,U,V){let Q=document.createElement("canvas");Q.width=E,Q.height=U,V(Q.getContext("2d"));let O=new $s(Q);return O.colorSpace=cn,O.wrapS=O.wrapT=pi,O.anisotropy=4,O}let oe=await Promise.all(["asphalt_02","concrete_wall_004","grass_path_2","plaster","veranda","tower","glass","weathered","glazing","kiosk","arcade","ballast"].map(async E=>{let U=new Image;U.src=E+".webp";try{return await U.decode(),U}catch{return null}})),ie=ee(512,512,E=>{E.fillStyle="#515660",E.fillRect(0,0,512,512),oe[0]&&(E.globalAlpha=.78,E.drawImage(oe[0],0,0),E.globalAlpha=1);for(let U of[.12,.36,.64,.88]){let V=E.createLinearGradient(U*512-24,0,U*512+24,0);V.addColorStop(0,"#15191e00"),V.addColorStop(.5,"#15191e32"),V.addColorStop(1,"#15191e00"),E.fillStyle=V,E.fillRect(U*512-24,0,48,512)}}),fe=ee(512,512,E=>{E.fillStyle="#96a969",E.fillRect(0,0,512,512),oe[2]&&(E.globalAlpha=.76,E.drawImage(oe[2],0,0))});fe.repeat.set(110,110);let ye=ee(512,512,E=>{E.fillStyle="#faf6ec",E.fillRect(0,0,512,512),oe[1]&&(E.globalAlpha=.52,E.drawImage(oe[1],0,0),E.globalAlpha=1);for(let U=0;U<512;U+=256)for(let V=0;V<512;V+=256){E.save(),E.translate(V,U);let Q=E.createLinearGradient(0,40,0,204);Q.addColorStop(0,"#182a3c"),Q.addColorStop(.3,"#7698b1"),Q.addColorStop(.75,"#bad8df"),Q.addColorStop(.77,"#577180"),Q.addColorStop(1,"#273743"),E.fillStyle="#233342",E.fillRect(24,43,208,153),E.fillStyle=Q,E.fillRect(29,48,198,142),E.fillStyle="#e4dac988",E.fillRect(V===0?30:175,50,51,138),E.fillStyle="#273342";for(let O of[90,162])E.fillRect(O,48,5,145);E.fillStyle="#18202955",E.fillRect(14,202,225,18),E.fillStyle="white",E.fillRect(10,195,228,9),E.fillStyle="#252d3533",E.fillRect(0,0,256,15),E.restore()}}),te=ee(1024,1024,E=>{let U=(Q,O,se,de,we)=>{E.fillStyle=we,E.fillRect(Q,O,se,de)},V=(Q,O,...se)=>{let de=E.createLinearGradient(0,Q,0,Q+O);return se.forEach((we,Ce)=>de.addColorStop(Ce/(se.length-1),we)),de};U(0,0,1024,1024,"#fffaf2"),oe[3]&&(E.globalAlpha=.72,E.drawImage(oe[3],0,0,1024,1024),E.globalAlpha=1);for(let Q=0;Q<4;Q++)for(let O=0;O<4;O++){E.save(),E.translate(O*256,Q*256);let se=Q===2,de=Q===3,we=Q===1,Ce=se?0:de?9:we?20:38,Ie=se?8:de?52:37,Ne=de?256:se?217:we?235:177;U(Ce-4,Ie-5,264-Ce*2,Ne-Ie+11,"#38454a");let Fe=V(Ie,Ne-Ie,"#203743","#577a8b","#a4c9d4","#718f98","#2c4147","#1b282b");for(let _e=0;_e<3;_e++){let Ye=(256-2*Ce)/3,mt=Ce+_e*Ye;if(U(mt,Ie,Ye-3,Ne-Ie,Fe),U(mt,Ie,Ye-3,Ne-Ie,"rgba(8,26,36,"+(de?.56:(O*7+_e*3+Q)%5*.09)+")"),!se&&!de&&(_e+O)%3===0)for(let _t=0;_t<32;_t+=4)U(mt+_t,Ie,4,Ne-Ie,_t%8?"#efdfc99c":"#c7baa9a1");U(mt,Ie,1.5,Ne-Ie,"#fff9")}if(U(0,0,256,68,V(0,68,"#10192393","#10192300")),we){U(0,156,256,77,"#32596380");for(let _e=0;_e<256;_e+=32)U(_e,155,3,80,"#32444a");U(0,152,256,6,"#283a42"),U(0,152,256,2,"#fff"),U(0,231,256,25,"#e9e5da")}else if(de){U(0,0,256,50,["#184b53","#184b53","#953f2f","#953f2f"][O]),U(0,50,256,30,V(50,30,"#10151ee6","#10151e00")),U(0,245,256,11,"#777a77"),U(87,141,4,28,"#eee");for(let _e=22;_e<240;_e+=83)U(_e,90,32,3,"#ffe7ad")}else if(se)U(0,220,256,36,"#415f6a");else if(U(26,186,205,24,V(186,24,"#1b223c70","#1110")),U(26,178,205,9,"#fffcf3"),O===2){U(141,197,88,52,"#5556"),U(137,193,88,50,"#eeeae0");for(let _e=199;_e<239;_e+=4)U(144,_e,74,2,"#757e80")}U(0,0,256,3,"#fff9"),E.restore()}});for(let E=0;E<3;E++)if(oe[4+E]){let U=te.image.getContext("2d");U.drawImage(oe[4+E],0,E*256,1024,256),U.fillStyle="#1c324346",U.fillRect(0,E*256,1024,12)}let me=new bs,ce=(E=null)=>I({map:E}),Re=ce(),Ze=ce(ie),We=ce(ye),ze=new Yn({side:En}),et=new Map,tt=new sn,bt=ee(1024,2048,E=>{E.drawImage(te.image,0,0);for(let[U,V]of[oe[7],oe[8],oe[9],oe[10]].entries()){let Q=1024+U*256;if(!V){E.drawImage(te.image,0,U*256,1024,256,0,Q,1024,256);continue}for(let se=0;se<2;se++)E.drawImage(V,se*512,Q,512,256);let O=E.createLinearGradient(0,Q,0,Q+256);O.addColorStop(0,"#0e192986"),O.addColorStop(.22,"#10254200"),O.addColorStop(.87,"#07121e00"),O.addColorStop(1,"#1722355c"),E.fillStyle=O,E.fillRect(0,Q,1024,256)}}),j=ee(256,256,E=>{E.fillStyle="#a0937b",E.fillRect(0,0,256,256),oe[11]&&E.drawImage(oe[11],0,0)}),Ue=s?$.gravel:I({map:j}),ge=new cs().rotateX(-bn/2),Se=ge.clone(),Pe=ge.clone(),Oe=me.clone();Se.attributes.uv.setY(0,6),Se.attributes.uv.setY(1,6);let ct=new rc(1,0),Ht=new lc(1),Le=s?$.rock:I({flatShading:!0});function Ge(E){if(E.j<-12||E.j>33)return;let U=(Math.abs(E.j)*733+21)%2147483647,V=()=>(U=U*16807%2147483647)/2147483647;for(let Q=0;Q<100;Q++){let O=E.j*160+Q*1.6,se=N(O)+.5+V()*1.25;if(Math.floor(se/160)!==E.i)continue;let de=.68+V()*.47;vt(se,.03,O,de*1.45,de*.87,de*1.2,[5457982,7693393,4605256,9468768][Q%4],V()*bn,Le,V()*.55,V()*.6,ct)}}let dt=ce(bt),at=new ws,on=new st,hn=new Pn,lt={mid:320,props:155,traffic:22};function Dt(E,U){let V=U.userData;if(!(V.reach||s&&(U===W.trunk||U===W.stem)||U===Fs||U===Ai||U===ct||U===Oi||U===Pe||U===Oe||U===Ht))return;let O=U===Fs?5:U===Ai?4:U===Oi?3:U===Oe?33:2.5,se=V.reach??U===Ht?V.reach??60:U===ct?135:U===Pe?92:U===Oe?165:300;E.userData.batch={matrix:E.instanceMatrix.array.slice(),color:E.instanceColor.array.slice(),radius:O,reach:se,from:V.from??0},E.frustumCulled=!1}function Qt(){r.updateMatrixWorld(),at.setFromProjectionMatrix(on.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse));for(let E of k.values()){let U=Bi(0,jt((E.i+.5)*160-x)-80),V=Bi(0,jt((E.j+.5)*160-d)-80),Q=U*U+V*V;if(E.root.visible=Q<lt.mid**2,!!E.root.visible)for(let O of E.root.children){let se=O.userData.batch;if(O.userData.far){let{center:Ct,radius:Rt}=O.geometry.boundingSphere;O.visible=ln(Ct.x-r.position.x,Ct.z-r.position.z)-Rt<O.userData.far}if(!se)continue;let{matrix:de,color:we,radius:Ce,reach:Ie,from:Ne}=se,Fe=Hn(Ie,Ie>=300?lt.mid:lt.props),_e=0,Ye=!1;hn.radius=Ce+5;let mt=O.instanceMatrix.array,_t=O.instanceColor.array;for(let Ct=0,Rt=0;Ct<de.length;Ct+=16,Rt+=3){let Ft=de[Ct+12],Zt=de[Ct+14],wt=(Ft-x)**2+(Zt-d)**2;if(wt>Fe*Fe||wt<Ne*Ne||(hn.center.set(Ft,de[Ct+13],Zt),wt>3025&&!at.intersectsSphere(hn)))continue;let Bt=_e*16;if(mt[Bt+12]!==Ft||mt[Bt+14]!==Zt||mt[Bt+13]!==de[Ct+13]||mt[Bt]!==de[Ct]){for(let Kt=0;Kt<16;Kt++)mt[Bt+Kt]=de[Ct+Kt];for(let Kt=0;Kt<3;Kt++)_t[_e*3+Kt]=we[Rt+Kt];Ye=!0}_e++}O.visible=_e>0,O.count=_e,Ye&&(O.instanceMatrix.needsUpdate=O.instanceColor.needsUpdate=!0)}}}function vt(E,U,V,Q,O,se,de,we=0,Ce=Re,Ie=0,Ne=0,Fe=me){tt.position.set(E,U,V),tt.scale.set(Q,O,se),tt.rotation.set(Ie,we,Ne,"YXZ"),tt.updateMatrix();let _e=[Ce.id,Fe.id].join("/");et.has(_e)||et.set(_e,{m:Ce,g:Fe,a:[]}),et.get(_e).a.push([tt.matrix.clone(),de])}function dn(E,U,V=n){let Q=new Jt(E,U);return V.add(Q),Q}function ni(E,U,V,Q,O,se,de,we,Ce=0,Ie=n){let Ne=ee(512,128,_e=>{_e.fillStyle=U,_e.fillRect(0,0,512,128),_e.fillStyle=V,_e.font="900 80px Arial",_e.textAlign="center",_e.fillText(E,256,94,476)}),Fe=dn(new cs(de,we),T(Ne),Ie);return Fe.position.set(Q,O,se),Fe.rotation.y=Ce,Fe}let Jn=ge.clone(),fi=Jn.attributes.uv;for(let E=0;E<fi.count;E++)fi.setXY(E,fi.getX(E),fi.getY(E)*2.5);let Ai=new br(1,5,3),Oi=new Vr(.66,1,1,7),Fs=s?W.crown:(()=>{let E=[],U=[];function V(O,se,de,we){E.push(...O,...se,...de);for(let Ce=0;Ce<3;Ce++)U.push(...we.toArray())}for(let O=0;O<14;O++){let Ce=function(Ne,Fe=0){let _e=Ne*we;return[_e*it(se)+Fe*rt(se),Ne*de*2.1-1.85*Ne*Ne-jt(Fe)*.62,_e*rt(se)-Fe*it(se)]},se=O*2.4,de=1.44-O*.165,we=2.6+O*.113,Ie=new je([6326323,7575863,3765297,4616999][O%4]);for(let Ne=0;Ne<12;Ne++){let Fe=Ne/12,_e=.55*Math.pow(it(bn*(.04+Fe*.92)),.62);for(let Ye of[-1,1]){let mt=Ce(Fe),_t=Ce(Fe+.087),Ct=Ce(Fe+.118,_e*Ye),Rt=Ce(Fe+.165,_e*Ye*.8);V(mt,_t,Ct,Ie),V(Ct,_t,Rt,Ie)}}}let Q=new kt;return Q.setAttribute("position",new St(E,3)),Q.setAttribute("color",new St(U,3)),Q.computeVertexNormals(),Q})(),es=s?$.leaf:I({vertexColors:!0,side:En});function gs(E,U){let V=6+ui()*4,Q=ui()*.3-.15;if(s){let O=ui()*6.3,se=.8+ui()*.5;vt(E,-.1,U,se,V,se,16777215,O,$.bark,0,0,W.trunk),E+=.95*se*rt(O),U-=.95*se*it(O);for(let de of[Fs,W.crownFar])vt(E,V-.15,U,1,1,1,16777215,O*3,es,0,0,de);for(let de=0;de<7;de++)vt(E+.25*it(de*.9),V-.36-de%3*.1,U+.25*rt(de*.9),.13,.17,.13,[7109164,9136687,8358456][de%3],0,Re,0,0,Ht);return}for(let O=0;O<3;O++){let se=(O+.5)/3;vt(E-Q*V*se*se*.5,V*se,U,.24-se*.085,V/3+.1,.24-se*.085,9598044,0,Re,0,Q*se,Oi)}E-=Q*V*.5,vt(E,V,U,1,1,1,16777215,ui()*6,es,0,0,Fs);for(let O=0;O<4;O++)vt(E+.24*it(O*2),V-.31-O*.07,U+.24*rt(O*2),.16,.22,.16,8615730,0,Re,0,0,Ht)}function xs(E,U,V){vt(E,0,U,V,V,V,16777215,E+U,$.bark,0,0,W.stem);for(let Q of[W.canopy,W.canopyFar])vt(E,4.3*V,U,V,V,V,[16777215,15134928,14221280][r1(E+U)%3],E*3,$.leaf,0,0,Q)}function va(E,U){vt(E,1.45,U,.42,.6,.42,[new je(4.5,.7,2.6),16777215,new je(5,1.7,.5)][r1(U)%3],U,$.leaf,0,0,W.canopy)}let D=["CEYLON TEA","ISLAND MART","KOTTU HOUSE","COLOMBO 04","LANKA MOTORS","RICE & CURRY","CITY PHARMACY","OCEAN VIEW"],re=["\u0DC3\u0DD2\u0DBD\u0DDD\u0DB1\u0DCA \u0DAD\u0DDA     \u0B87\u0BB2\u0B99\u0BCD\u0B95\u0BC8 \u0BA4\u0BC7\u0BA8\u0BC0\u0BB0\u0BCD","\u0DC0\u0DD9\u0DC5\u0DB3\u0DC3\u0DD0\u0DBD     \u0B95\u0B9F\u0BC8","\u0D9A\u0DDC\u0DAD\u0DCA\u0DAD\u0DD4     \u0B95\u0BCA\u0BA4\u0BCD\u0BA4\u0BC1","\u0D9A\u0DDC\u0DC5\u0DB9     \u0B95\u0BCA\u0BB4\u0BC1\u0BAE\u0BCD\u0BAA\u0BC1","\u0DB8\u0DDD\u0DA7\u0DBB\u0DCA\u0DC3\u0DCA     \u0BAE\u0BCB\u0B9F\u0BCD\u0B9F\u0BBE\u0BB0\u0BCD\u0BB8\u0BCD","\u0DB6\u0DAD\u0DCA \u0DC3\u0DC4 \u0D9A\u0DBB\u0DD2     \u0B9A\u0BCB\u0BB1\u0BC1\u0BAE\u0BCD \u0B95\u0BB1\u0BBF\u0BAF\u0BC1\u0BAE\u0BCD","\u0D94\u0DC3\u0DD4\u0DC3\u0DBD     \u0BAE\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0B95\u0BAE\u0BCD","\u0DB8\u0DD4\u0DC4\u0DD4\u0DAF\u0DD4 \u0DAF\u0DC3\u0DD4\u0DB1     \u0B95\u0B9F\u0BB2\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9A\u0BBF"],xe=D.map((E,U)=>T(ee(512,128,V=>{V.fillStyle=["#126970","#d84b31","#214878","#147f54"][U%4],V.fillRect(0,0,512,128),V.fillStyle="white",V.textAlign="center",V.font="bold 58px Arial",V.fillText(E,256,58,475),V.font="36px LocalSI, LocalTA, Arial",V.fillText(re[U],256,106,475)}))),be=new cs,ae=I({color:3447466,side:En,...s&&{roughness:.12}}),Ve=s?$.earth:I({color:9351776,side:En}),qe=dn(new cs(1500,1500),s?$.earth:I({color:16777215,map:fe}));qe.rotation.x=-bn/2,qe.receiveShadow=!0,qe.renderOrder=3;let $e=s?$.sea:new Yn({color:16777215}),Qe=s?$.clock:{value:0};s||($e.onBeforeCompile=E=>{E.uniforms.waveTime=Qe,E.vertexShader=`varying vec2 coast;
`+E.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 coast=vec2((.5-position.x)*1100.,(instanceMatrix*vec4(position,1.)).z);`),E.fragmentShader=`varying vec2 coast;uniform float waveTime;
`+E.fragmentShader.replace("#include <color_fragment>",`
 float d=coast.x,z=coast.y,t=waveTime;
 float swell=sin(d*.81+sin(z*.7+t)+t*1.5);
 float wave=sin(d*3.4+z*1.5+sin(z*3.1+t)*1.3+t*2.3)*swell;
 vec3 water=mix(vec3(.057,.265,.269),vec3(.018,.118,.205),smoothstep(0.,65.,d));
 float surf=(1.-smoothstep(1.,9.,d)) * smoothstep(.27,.95,swell+.44*wave);
 diffuseColor.rgb=water*(1.+.19*wave)+vec3(.65,.81,.83)*(surf*.84+smoothstep(.86,1.,wave)*.24);
 `)});let gt=[["CARGILLS FOOD CITY",97,386,"#b12928"],["CHAIWALA COLOMBO",145,606,"#176052"],["STREET BURGER",41,83,"#242832"],["JADE DRAGON",-192,-785,"#92272a"],["AL MAAS",285,1115,"#235137"],["THE FAT CRAB",2,-110,"#b9442f"],["KAWALEO WINE STORES",129,540,"#632f3b"],["HAZARI\u2019S",-312,-1222,"#2a495d"]],pt=gt.map(([E,,,U])=>T(ee(512,96,V=>{V.fillStyle=U,V.fillRect(0,0,512,96),V.fillStyle="#fff9e8",V.font="bold 49px Arial",V.textAlign="center",V.fillText(E,256,66,480)})));function ht(E){for(let[U,[V,Q,O]]of gt.entries()){if(Math.floor(Q/160)!==E.i||Math.floor(O/160)!==E.j||z?.covers(Q,O))continue;let se=1/0,de,we,Ce;for(let _e of ne){if(_e.n!=="Marine Drive")continue;let Ye=rl(((Q-_e.x)*(_e.u-_e.x)+(O-_e.z)*(_e.v-_e.z))/_e.d**2,0,1),mt=_e.x+Ye*(_e.u-_e.x),_t=_e.z+Ye*(_e.v-_e.z),Ct=ln(mt-Q,_t-O);Ct>=se||(se=Ct,Ce=_e.a+(rt(_e.a)>0?-bn/2:bn/2),de=mt-8.75*it(Ce),we=_t-8.75*rt(Ce))}if(se>85)continue;if(!e){E.sprites.push([de,we,0,2,"#fff",V]);continue}let Ie=dn(be,pt[U],E.root),Ne=dn(be,pt[U],E.root),Fe=dn(be,pt[U],E.root);Fe.position.set(de,4.6,we),Fe.scale.set(2.8,.8,1),Fe.rotation.y=Ce-bn/2,Ne.position.set(de,4.6,we),Ne.scale.set(2.8,.8,1),Ne.rotation.y=Ce+bn/2,vt(de,4.15,we,.1,1,.1,4277316),Ie.scale.set(7.8,1.35,1),Ie.position.set(de,3.05,we),Ie.rotation.y=Ce;for(let _e of[-3.7,3.7])vt(de+_e*rt(Ce),1.3,we-_e*it(Ce),.09,2.6,.09,3290424);vt(de-.5*it(Ce),3.8,we-.5*rt(Ce),8,.15,1.6,16378839,Ce)}}function zt(E){let{items:U,root:V}=E;E.sprites=[],ht(E),Ep=1+jt(131*E.i+7919*E.j);for(let O of U){if(O.k=="b"){let[Fe,_e]=O.p[0];O.levels=rl(parseInt(O.n)||ms(ln(Fe,_e+3100)<2500?[2,3,4,5,6,9]:[1,1,2,2,2,3,4]),1,46),!e&&G(Fe,_e).best>4&&E.sprites.push([Fe,_e,0,Hn(19,O.levels),ms(["#ffdeae","#d8d6ca","#aad5db","#f7f1e5"]),ui()<.24?ms(D):null])}if(O.k=="g"||O.k=="w"){if(!e)continue;let Fe=new hc(new Go(O.p.map(([Ye,mt])=>new Xe(Ye,-mt)))),_e=dn(Fe,O.k=="g"?Ve:ae,V);_e.custom=!0,_e.rotation.x=-bn/2,_e.position.y=-.046}if(O.k=="t"){let{x:Fe,z:_e,u:Ye,v:mt,a:_t,d:Ct}=O;for(let Rt=0;Rt<Ct;Rt+=24){let Ft=Hn(24,Ct-Rt),Zt=Rt+Ft*.5;vt(Fe+it(_t)*Zt,-.064,_e+rt(_t)*Zt,4.5,1,Ft+.18,12562071,_t,Ue,0,0,Se)}for(let Rt of[-1,1])vt((Fe+Ye)*.5+Rt*.8*rt(_t),-.025,(_e+mt)*.5-Rt*.8*it(_t),.12,.06,Ct+.2,5196099,_t);for(let Rt=.4;Rt<Ct;Rt+=1.15)vt(Fe+it(_t)*Rt,-.042,_e+rt(_t)*Rt,2.5,.056,.24,6572348,_t,Re,0,0,Pe)}if(O.k!="r"||O.d<9||z?.ownsRoad(O))continue;let{x:se,z:de,a:we,d:Ce,w:Ie,n:Ne}=O;for(let Fe=Ce*.45;Fe<Ce;Fe+=22){let _e=Ne=="Marine Drive"||Ne.includes("Galle Face")?rt(we)>0?-1:1:ms([-1,1]),Ye=_e*(Ie/2+2.1),mt=se+it(we)*Fe+rt(we)*Ye,_t=de+rt(we)*Fe-it(we)*Ye;if(G(mt,_t).best<1.2)continue;if(e)if(Ne=="Marine Drive"||Ne.includes("Galle Face")||ui()<.17)gs(mt,_t);else if(s)xs(mt,_t,.85+ui()*.5);else{vt(mt,2.6,_t,.39,5.2,.39,7361601);for(let Ft=0;Ft<4;Ft++)vt(mt+ui()*3-1.5,5+ui()*3,_t+ui()*3-1.5,2.65,2.54,2.51,ms([5801028,6523714,4354376]),0,Re,0,0,Ai)}else{E.sprites.push([mt,_t,1,7+ui()*3]);let Ft=mt-2.4*Ye*rt(we),Zt=_t+2.4*Ye*it(we);Ie>=9&&G(Ft,Zt).best>4&&E.sprites.push([Ft,Zt,0,2+Math.floor(ui()*4),ms(["#ece3ca","#c5d5d4","#e6b783"]),ms(D)])}if(!e||Ie<9)continue;let Ct=mt-2*Ye*rt(we),Rt=_t+2*Ye*it(we);if(!(G(Ct,Rt).best<1)&&(vt(Ct,3.6,Rt,.105,7.2,.105,5331297),vt(Ct+_e*rt(we),7.24,Rt-_e*it(we),2.1,.13,.13,5001557,we),vt(Ct+_e*2*rt(we),7.22,Rt-_e*2*it(we),.83,.19,.38,14869727,we),Ne!=="Marine Drive"&&ui()<.55&&G(Ct-_e*4*rt(we),Rt+_e*4*it(we)).best>3)){let Ft=Ct-_e*2.8*rt(we),Zt=Rt+_e*2.8*it(we);vt(Ft,1.8,Zt,3.25,3.72,8.5,15721166,we),vt(Ft+_e*1.63*rt(we),1.42,Zt-_e*1.63*it(we),.12,2.8,7.94,3166301,we);let wt=dn(be,ms(xe),V);wt.scale.set(8.35,1.38,1),wt.rotation.y=we+_e*bn/2,wt.position.set(Ft+_e*1.72*rt(we),3.28,Zt-_e*1.72*it(we))}}}if(!e){et.clear(),pe=[...k.values()].flatMap(O=>O.sprites||[]);return}Ge(E);for(let O=E.j*160;O<(E.j+1)*160;O+=10){let se=N(O+5);(Math.floor(se/160)==E.i||E.i==Be-2&&se<E.i*160)&&vt(se-550,-.115,O+5,1100,.16,10.08,16777215,0,$e)}for(let O of U){let Rt=function(Ft,Zt,wt,Bt,Kt=.11){vt(mt+Ft*rt(Ne)+wt*it(Ne),Ct+.009,_t-Ft*it(Ne)+wt*rt(Ne),Kt,.014,Zt,Bt,Ne,Re,0,0,ge)},{k:se,x:de,z:we,u:Ce,v:Ie,a:Ne,d:Fe,w:_e,n:Ye}=O;if(se!="r"||z?.ownsRoad(O))continue;let mt=(de+Ce)/2,_t=(we+Ie)/2,Ct=_e*.001;if(vt(mt,-.09,_t,_e+3,.154,Fe+1,13090219,Ne),vt(mt,Ct,_t,_e,.1,Fe+.75,16777215,Ne,Ze,0,0,Jn),!(_e<9)){for(let Ft of[-1,1])if(Rt(Ft*(_e/2-.32),Fe,0,15646810,.16),_e>=14){Rt(Ft*.13,Fe,0,16773567);for(let Zt=1;Zt<Fe-1;Zt+=7)Rt(Ft*_e/4,2.8,Zt-Fe/2,16777215)}if(_e>=9&&_e<14)for(let Ft=1;Ft<Fe;Ft+=6)Rt(0,2,Ft-Fe/2,16777215)}}let Q={};for(let O of U){let wt=function(Bt,Kt,Fn,zi){Ft.v.push(Zt[Bt].x,Kt,Zt[Bt].y),Ft.u.push(Ye?Fn*.25:Fn*.5,Ye?zi:zi*.5),Ft.c.push(..._e.toArray())},{k:se,p:de,levels:we,n:Ce}=O;if(se!="b"||de.length<3||z?.ownsHouse(O))continue;let[Ie,Ne]=de[0],Fe=we*3.25,_e=new je(ms([16773079,16774886,16776180,12571614,15643794,11061962,15654042]));if(G(Ie,Ne).best<-.4)continue;let Ye=Ne>-1800&&Ne<5200&&jt(Ie-N(Ne))<265,mt=Math.abs(Math.round(Ie*31+Ne*19)),_t=[0,5,2,4,5,1,0][mt%7],Ct=Ye&&jt(Ie-N(Ne))<85,Rt=Ct&&we>=2&&mt%13===0;Ct&&!Ce&&we<3&&(Fe=3.25*(2+(mt%5===1?4:mt%3))),Ct&&!Ce&&mt%23===1&&(Fe=3.25*(9+mt%7),_t=5),_t===4&&Fe>10&&(_t=5),Ye&&_e.lerp(new je(16776442),.58);let Ft=Q[Ye?"front":"all"]??={v:[],c:[],u:[],material:Ye?dt:We},Zt=de.map(([Bt,Kt])=>new Xe(Bt,Kt));for(let Bt=0;Bt<Zt.length;Bt++){let Kt=(Bt+1)%Zt.length,Fn=Bi(1,Math.round(Zt[Bt].distanceTo(Zt[Kt])/3)),zi=Math.round(Fe/3.25);if(Ct&&Fn>1){let De=Zt[Bt],yt=Zt[Kt],Mt=De.distanceTo(yt),Tt=qM(yt.x-De.x,yt.y-De.y),Vt=(De.x+yt.x)*.5,Xt=(De.y+yt.y)*.5;if(jt(rt(Tt))>.68&&Mt<65){vt(Vt,-.031,Xt,7.5,1,Mt+.45,11380633,Tt,Re,0,0,ge),vt(Vt,.14,Xt,.44,.28,Mt,6250590,Tt,Re,0,0,Oe);for(let qt=0;qt<Mt;qt+=5.6)vt(De.x+it(Tt)*qt,1.61,De.y+rt(Tt)*qt,.56,3.22,.27,13946039,Tt,Re,0,0,Oe);if(vt(Vt,Fe+.13,Xt,.79,.26,Mt+.2,14801866,Tt,Re,0,0,Oe),!Rt&&(vt(Vt,3.22,Xt,1.85,.19,Mt+.25,[7051674,13022609,14866114,10704704][mt%4],Tt,Re,0,0,Oe),_t===0||_t===1))for(let qt=2;qt<Fe/3.25;qt++)vt(Vt,qt*3.25,Xt,1.45,.22,Mt,14999508,Tt,Re,0,0,Oe)}}if(Ye&&Fn>1){for(let De=0;De<zi;De++){let yt=De*3.25,Mt=yt+3.25,Tt=De===0?[3,5,6,3,5][mt%5]:_t;De>0&&_t===5&&De%4===0&&(Tt=2),Rt&&De===0&&(Mt=6.5,Tt=7,De++);let Vt=(7-Tt)*.125+.0015,Xt=Vt+.122;wt(Bt,yt,0,Vt),wt(Bt,Mt,0,Xt),wt(Kt,Mt,Fn,Xt),wt(Bt,yt,0,Vt),wt(Kt,Mt,Fn,Xt),wt(Kt,yt,Fn,Vt)}continue}if(Ye){wt(Bt,0,.04,.255),wt(Bt,Fe,.04,.26),wt(Kt,Fe,.05,.26),wt(Bt,0,.04,.255),wt(Kt,Fe,.05,.26),wt(Kt,0,.05,.255);continue}wt(Bt,0,0,0),wt(Bt,Fe,0,zi),wt(Kt,Fe,Fn,zi),wt(Bt,0,0,0),wt(Kt,Fe,Fn,zi),wt(Kt,0,Fn,0)}_e.multiplyScalar(.7);for(let Bt of Wi.triangulateShape(Zt,[]))for(let Kt of Bt)wt(Kt,Fe,0,0)}We.vertexColors=dt.vertexColors=!0,We.side=dt.side=En;for(let{v:O,c:se,u:de,material:we}of Object.values(Q)){let Ce=new kt;for(let[Ne,Fe,_e]of[["position",O,3],["color",se,3],["uv",de,2]])Ce.setAttribute(Ne,new St(Fe,_e));Ce.computeVertexNormals();let Ie=dn(Ce,we,V);Ie.custom=!0,Ie.castShadow=Ie.receiveShadow=!0}z?.build(E,V,{palm:gs,tree:xs,bush:va});for(let{m:O,g:se,a:de}of et.values()){let we=new Ss(se,O,de.length);de.forEach(([Ce,Ie],Ne)=>{we.setMatrixAt(Ne,Ce),we.setColorAt(Ne,new je(Ie))}),we.castShadow=O===Re&&se!==ge&&se!==Pe&&se!==Ht||O===es&&!se.userData.from||s&&O===$.bark,we.receiveShadow=O!==ze&&O!==$e&&O!==Le,Dt(we,se),V.add(we)}et.clear(),V.traverse(O=>{O.updateMatrix(),O.matrixAutoUpdate=!1}),n.add(V)}function Wt(){He(),he.length&&zt(he.shift()),qe.position.set(x,-.09,d),fe.offset.set(x*110/1500,-d*110/1500)}let gn=new Bn;n.add(gn);function Nt(E,U,V,Q,O,se,de,we=me,Ce=0){let Ie=dn(we,I({color:de,fog:!1}),gn);return Ie.scale.set(Q,O,se),Ie.position.set(E,U,V),Ie.rotation.z=Ce,Ie}let Lt=new Vr(1,1,1,20),ut=new br(1,22,16);Nt(437,112,-4083,8,224,8,4561011,Lt),Nt(437,280,-4083,1.8,142,1.8,14802124,Lt),Nt(437,236,-4083,23,29,23,15489698,ut);for(let E=0;E<12;E++){let U=E*bn/6;Nt(437+16*it(U),235,-4083+16*rt(U),6.7,24,10,14825344,ut).rotation.set(.245,U,0,"YXZ")}for(let E of[222,245,253])Nt(437,E,-4083,24,2,24,16761490,Lt);for(let E of[-1160,-1087]){Nt(E,77,-4674,29,154,29,4944784,Lt);for(let U=8;U<155;U+=6)Nt(E,U,-4674,29.7,1.2,29.7,10861245,Lt)}for(let E of[-1,1])Nt(-994+E*38,90,-4015,44,180,44,6985124);Nt(110,114,-3188,46,228,38,7375506),Nt(60,99,-3175,32,206,33,6718862,me,-.23);function Rn(E,U,V){Nt(E,2,U,V,4,28,14930104),Nt(E,14,U,V,2,28,14662792);for(let Q=-V/2+3;Q<V/2;Q+=5)for(let O of[-1,1])Nt(E+Q,9,U+O*12,1.12,10,1.12,15719102,Lt);Nt(E,18,U,V*.74,8,22,10180678,new Vr(.36,1,1,4,1,!1,Math.PI/4))}Rn(1473,-1578,60),Rn(-1195,-4517,90);let $t=new je;gn.children.forEach(E=>E.userData.tint=E.material.color.clone());let pn=new Bn;n.add(pn),ue.scene.updateMatrixWorld(!0);let ts=new Map;ue.scene.traverse(E=>{if(!E.isMesh)return;let U=E.geometry.clone().applyMatrix4(E.matrixWorld);ts.has(E.material)||ts.set(E.material,[]),ts.get(E.material).push(U)});for(let[E,U]of ts){let V=U.length>1?Nc(U):U[0];if(V)dn(V,E,pn);else for(let Q of U)dn(Q,E,pn)}pn.traverse(E=>{E.isMesh&&(E.castShadow=!0,E.receiveShadow=!0)}),$n==3&&ni("WP  ABJ  0427","#ffc331","#151922",0,.605,1.389,.495,.136,0,pn);let ii=new Yn({transparent:!0,opacity:s?.5:1,depthWrite:!1,map:ee(64,64,E=>{let U=E.createRadialGradient(32,32,6,32,32,32);U.addColorStop(0,"#080a16cc"),U.addColorStop(1,"#080a1600"),E.fillStyle=U,E.fillRect(0,0,64,64)})}),Bs={object:pn};if(s){let E=new An().setFromObject(pn).expandByScalar(.06);Bs.min=E.min,Bs.max=E.max}function an(E,U,V){let Q=dn(new cs(U,V),ii,E);Q.rotation.x=-bn/2,Q.position.y=.05}an(pn,$n==2?1.35:3.4,$n<2?6:3.4);let vn=s&&Zg($),Wn=s&&$g($),Xn=E=>an(E,3.4,6),Un=E=>vn?vn.isBus(E):E%5===4;s&&(n.add(...Wn.crowds),vn.dust(pn),vn.shade(pn));let _s=[],ki=[];for(let E=0;E<5&&!s;E++){let U=new Bn;if(e){let{position:V,normal:Q,tint:O,finish:se,index:de}=wu(["sedan","suv","minivan","van","bus"][E],3,"whole"),we=new kt,Ce=new je([15526364,1472140,15381817,9645088,12331045][E]).toArray(),Ie=[],Ne=[];for(let _e=0;_e<O.length;_e+=4)for(let Ye=0;Ye<3;Ye++)Ie.push(O[_e+3]?Ce[Ye]:(O[_e+Ye]/255)**2),Ne.push(Q[_e+Ye]/127);we.setIndex(new At(de,1)),we.setAttribute("position",new At(V,3)),we.setAttribute("color",new St(Ie,3)),we.setAttribute("normal",new St(Ne,3)),we.setAttribute("finish",new At(se,4,!0));let Fe=dn(we,s?$.car:I({vertexColors:!0}),U);Fe.castShadow=!0,Fe.receiveShadow=s,an(U,3.4,E===4?13:6)}ki.push(U)}for(let E=0;E<16;E++){let U=s?vn.make(Xn):ki[E%5].clone();U.visible=!1,s&&vn.slot(U,E),n.add(U),_s.push({m:U,slot:E})}let ku=[],a1=ki.map(E=>E.children[0]?.geometry);if(e&&!s){let E=new Worker("nearby.js");E.onmessage=({data:{i:U,position:V,normal:Q,colors:O,finish:se,index:de}})=>{let we=new kt;we.setIndex(new At(de,1)),we.setAttribute("position",new At(V,3)),we.setAttribute("normal",new At(Q,4,!0)),we.setAttribute("finish",new At(se,4,!0)),we.setAttribute("color",new At(O,3,!0)),ku[U]=we,U<4?E.postMessage(U+1):E.terminate()},E.postMessage(0)}let zu=e?Array.from({length:14},(E,U)=>{let V=s?vn.make(Xn):ki[U%4].clone();return V.visible=!1,n.add(V),V}):[],ns=new Ss(me,Re,1800),ya=new sn,c1=new je;ns.frustumCulled=!1,ns.castShadow=ns.receiveShadow=!0,e&&n.add(ns);let lo=[],al=[],ba=[],ur=[],di=[],Cp=0,Ip=E=>{let U=(C+(jt(it(E))>.71?10:0))%20;return U<8?2:U<10?1:0};function l1(){al=[],ba=[],ur=[];let E=new Map;for(let U of ne)for(let[V,Q]of[[U.x,U.z],[U.u,U.v]]){let O=V+","+Q;E.has(O)||E.set(O,[]),E.get(O).push(U)}for(let U of E.values()){if(U.length<3||!U.some(de=>de.w>=10))continue;let V=U[0],Q=U.some(de=>de!==V&&(de.x===V.x&&de.z===V.z||de.u===V.x&&de.v===V.z)),O=Q?V.x:V.u,se=Q?V.z:V.v;ln(x-O,d-se)>190||ba.some(de=>ln(de.X-O,de.Z-se)<30)||ba.push({X:O,Z:se,list:U})}for(let U of ne.filter(V=>V.d>17&&V.w>=8).sort((V,Q)=>ln(V.x-x,V.z-d)-ln(Q.x-x,Q.z-d))){if(ln(U.x-x,U.z-d)>170)break;let V=U.i%2?1:-1,Q=U.w/2+1.1;for(let we of[-1,1])al.length<28&&al.push({t:U,n:we,q:Q});let O=V*(Q+1.8),se=U.x+it(U.a)*U.d*.48+rt(U.a)*O,de=U.z+rt(U.a)*U.d*.48-it(U.a)*O;ur.length<14&&G(se,de).best>1.2&&!(U.n==="Marine Drive"&&se<U.x+it(U.a)*U.d*.48)&&!z?.covers(se,de)&&ur.push({X:se,Z:de,t:U})}if(z)for(let{x:U,Z:V,a:Q}of z.spots)ln(U-x,V-d)<170&&(ur.length>=14&&ur.pop(),ur.unshift({X:U,Z:V,t:{a:Q,i:0}}))}let Pp=(E,U)=>z?z.height(E,U):0;function h1(){C>=Cp&&(l1(),Cp=C+1.2);let E=0;lo=[];function U(V,Q,O,se,de,we,Ce,Ie,Ne=0){!e||E>=1800||(ya.position.set(V,Q,O),ya.scale.set(se,de,we),ya.rotation.set(Ne,Ce,0,"YXZ"),ya.updateMatrix(),ns.setMatrixAt(E,ya.matrix),ns.setColorAt(E++,c1.set(Ie)))}for(let V=0;V<zu.length;V++){let Q=zu[V],O=ur[V];Q.visible=!!O&&ln(O.X-x,O.Z-d)<lt.props,Q.visible&&(Q.position.set(O.X,.035+Pp(O.X,O.Z),O.Z),Q.rotation.y=O.t.a,s?(vn.parked(Q,O.X,O.Z),vn.detail(Q,ln(O.X-r.position.x,O.Z-r.position.z))):Q.children[1].visible=ln(O.X-x,O.Z-d)<70)}if(!e)for(let{X:V,Z:Q,t:O}of ur)lo.push([V,Q,2,-1,"#777",O.i]);s&&Wn.begin(r);for(let{t:V,n:Q,q:O}of al){if(ln(V.x-x,V.z-d)>lt.props+V.d)continue;let se=V.a,de=3+(V.d-6)*(.5+.5*it(C*2.55/(V.d-6)+V.id+Q+(s?V.i*1.7:0))),we=V.x+de*it(se)+Q*O*rt(se),Ce=V.z+de*rt(se)-Q*O*it(se),Ie=["#cf5340","#f1bc4c","#317989","#eee2d7"][V.i%4],Ne=.47*it(C*5+V.i);lo.push([we,Ce,5,Ne,Ie]);let Fe=Pp(we,Ce);if(s){let _e=C*2.55/(V.d-6)+V.id+Q+V.i*1.7,Ye=rt(_e),mt=Hn(1,Bi(0,.5-Ye*4));Wn.add(we,Fe+.005,Ce,se+bn*mt,V.id+"/"+V.i+"/"+Q,de*(Ye<0?-1:1),Hn(1,jt(Ye)*1.15));continue}U(we,1.15+Fe,Ce,.44,.65,.27,se,Ie),U(we,1.62+Fe,Ce,.25,.29,.26,se,9983795),U(we,1.77+Fe,Ce,.27,.11,.29,se,2365978);for(let _e of[-1,1])U(we+_e*.11*rt(se)+_e*Ne*.35*it(se),.43+Fe,Ce-_e*.11*it(se)+_e*Ne*.35*rt(se),.155,.85,.19,se,2175304,-_e*Ne),U(we+_e*.27*rt(se),1.11+Fe,Ce-_e*.27*it(se),.12,.6,.15,se,9785651,_e*Ne)}s&&Wn.end();for(let{X:V,Z:Q,list:O}of ba)for(let se of O){let de=se.a+(V===se.x&&Q===se.z?bn:0),[we,Ce]=z?.ownsRoad(se)?z.signal(se.n==="Marine Drive"):[6,se.w/2+.5],Ie=V-we*it(de)+Ce*rt(de),Ne=Q-we*rt(de)-Ce*it(de),Fe=Ip(de);lo.push([Ie,Ne,6,Fe]),U(Ie,2,Ne,.12,4,.12,de,3225408),U(Ie,3.7,Ne,.55,1.38,.32,de,1515047);for(let _e=0;_e<3;_e++)U(Ie-.18*it(de),4.12-_e*.42,Ne-.18*rt(de),.32,.32,.06,de,_e==Fe?[16720932,16759061,2485878][_e]:3752004);if(!z?.ownsRoad(se))for(let _e=-3;_e<=3;_e++)U(V-8*it(de)+_e*.86*rt(de),.038,Q-8*rt(de)-_e*.86*it(de),.48,.012,2.5,de,15196362)}if(Z.length&&(!di.length||C>di.end)){di=[Z.reduce((Q,O)=>ln(Q.x-x,Q.z-d)<ln(O.x-x,O.z-d)?Q:O)],di.start=C;for(let Q of[!0,!1])for(let O=0;O<40;O++){let se=Q?di[0]:di.at(-1),de=Z.find(we=>!di.includes(we)&&(Q?we.u===se.x&&we.v===se.z:we.x===se.u&&we.z===se.v));if(!de)break;Q?di.unshift(de):di.push(de)}di.end=C+6+di.reduce((Q,O)=>Q+O.d,0)/17}if(di.length)for(let V=0;V<5;V++){let Q=(C-di.start)*17-V*15;if(!(Q<0))for(let O of di){if(Q>O.d){Q-=O.d;continue}let se=O.a,de=O.x+Q*it(se),we=O.z+Q*rt(se);lo.push([de,we,7,se]),U(de,1.98,we,3,3.07,14.72,se,9251110),U(de,3.59,we,3.05,.21,14.9,se,11250591),U(de,2.47,we,3.04,1.15,14.78,se,16242580);for(let Ce=-6;Ce<=6;Ce+=1.5)U(de+Ce*it(se),2.5,we+Ce*rt(se),3.08,.88,1.2,se,2309448);for(let Ce of[-5,5])U(de+Ce*it(se),.36,we+Ce*rt(se),2.3,.7,2.6,se,1909028);break}}ns.count=E,ns.instanceMatrix.needsUpdate=!0,ns.instanceColor&&(ns.instanceColor.needsUpdate=!0)}function u1(E){for(let U of _s){let{m:V,slot:Q}=U;if(!U.t||ln(V.position.x-x,V.position.z-d)>220){if(C<(U.retry||0))continue;U.retry=C+.5;let Ce=ne.filter(Ne=>Ne.w>=9&&Ne.d>10&&ln(x-Ne.x,d-Ne.z)>27&&ln(x-Ne.x,d-Ne.z)<185),Ie=ms(Ce);if(!Ie||_s.some(Ne=>Ne.t===Ie))continue;U.t=Ie,U.dir=Ie.one=="yes"?1:ms([1,-1]),U.f=Ie.d*.5}let{t:O,dir:se}=U;if(!ba.some(Ce=>Ce.list.includes(O)&&(se>0?Ce.X===O.u&&Ce.Z===O.v:Ce.X===O.x&&Ce.Z===O.z)&&Ip(O.a)!==2&&(se>0?O.d-U.f:U.f)<Hn(O.d*.65,Un(Q)?16:11))&&(ln(V.position.x-x,V.position.z-d)>(Un(Q)?8:5)||!V.visible||(V.position.x-x)*it(O.a)*se+(V.position.z-d)*rt(O.a)*se>0)&&(U.f+=se*E*(Un(Q)?7:10)),U.f>O.d||U.f<0){let Ce=se>0?O.u:O.x,Ie=se>0?O.v:O.z,Ne=null,Fe=-2;for(let{t:_e}of q.search({minX:Ce,minY:Ie,maxX:Ce,maxY:Ie})){if(_e===O||_e.w<8)continue;let Ye=_e.x===Ce&&_e.z===Ie?1:_e.u===Ce&&_e.v===Ie&&_e.one!="yes"?-1:0;if(!Ye)continue;let mt=rt(_e.a-O.a)*se*Ye+(O.n===_e.n?.3:0);mt>Fe&&(Fe=mt,Ne=_e,U.dir=Ye)}if(!Ne){U.t=null,V.visible=!1;continue}U.t=O=Ne,se=U.dir,U.f=se>0?0:O.d}let we=se*Hn(2.4,O.w/4);if(V.position.set(O.x+it(O.a)*U.f+we*rt(O.a),.025,O.z+rt(O.a)*U.f-we*it(O.a)),V.rotation.y=O.a+(se<0?bn:0),V.visible=!0,s)vn.detail(V,ln(r.position.x-V.position.x,r.position.z-V.position.z)),vn.roll(V,E);else if(e){let Ce=Q%5,Ie=ln(x-V.position.x,d-V.position.z),Ne=ku[Ce]&&Ie<lt.traffic+(U.close?4:0);U.close=!!Ne,V.children[0].geometry=Ne?ku[Ce]:a1[Ce],V.children[1].visible=Ie<75}}}function Lp(){w||(w=new AudioContext,b=w.createOscillator(),P=w.createGain(),b.type="triangle",b.connect(P).connect(w.destination),b.start()),w.resume(),F=!F,ot("#wave").setAttribute("d",F?"M17 10L22 15M22 10L17 15":"M17 9Q20 12 17 15M20 6Q25 12 20 18")}let ho=ot("dialog");function cl(){ot("#bench").textContent=wa>2?Os+" FPS \xB7 "+Hu():"Measuring frame time\u2026",ks.stop(),R=!0,M={},P&&(P.gain.value=0),ho.showModal()}ho.onclose=()=>{R=!1,Sa=0,Ma=Ar=performance.now()},ot("#pause").onclick=cl,ot("#resume").onclick=()=>ho.close(),ot("#reset").onclick=()=>{if(ln(x-g[1],d-g[2])>220){location.reload();return}B(),ho.close()},ot("#cam").onclick=()=>{S=(S+1)%3,ot("#cam").title=["Chase","Wide chase","Cockpit"][S]},ot("#sound").onclick=Lp,onkeydown=E=>{R||(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(E.code)&&E.preventDefault(),M[E.code]=1,!E.repeat&&((E.code=="Escape"||E.code=="KeyP")&&(E.preventDefault(),cl()),E.code=="KeyF"&&Np(),E.code=="KeyR"&&B(),E.code=="KeyC"&&ot("#cam").click(),E.code=="KeyM"&&Lp()))},onkeyup=E=>delete M[E.code],onblur=()=>{M={},!R&&jt(_)>.1&&cl()};for(let E of document.querySelectorAll("[data-key]"))E.onpointerdown=U=>{E.setPointerCapture(U.pointerId),M[E.dataset.key]=1},E.onlostpointercapture=()=>delete M[E.dataset.key];ot("#change").onclick=()=>location.reload(),ot("#mode").textContent=h+" \xB7 "+g[0]+" \xB7 "+(e?"3D":"Lightweight");let Dp=Ou.map(([E])=>{let U=new Image;return U.src=E+"Rear.webp",U}),Vu=new Map;function f1(E,U){let V=E+U;if(!Vu.has(V)){let Q=document.createElement("canvas");Q.width=160,Q.height=48*U;let O=Q.getContext("2d");O.fillStyle=E,O.fillRect(0,0,160,48*U),oe[1]&&(O.globalAlpha=.32,O.drawImage(oe[1],0,0,160,48*U),O.globalAlpha=1),O.fillStyle="#1112",O.fillRect(126,0,34,48*U);for(let se=0;se<U;se++)for(let de=0;de<4;de++){let we=13+32*de,Ce=48*se+7;O.fillStyle="#26384b",O.fillRect(we,Ce,26,32),O.fillStyle="#7fa2af",O.fillRect(we+2,Ce+3,22,19),O.fillStyle="#a3c3cd",O.fillRect(we+2,Ce+4,22,7),O.fillStyle="#516677",O.fillRect(we+12,Ce,2,31),O.fillStyle="#0003",O.fillRect(we-2,Ce+32,30,3)}if(te.image)for(let se=0;se<U;se++){let de=se===U-1?3:E.charCodeAt(2)%3;O.drawImage(te.image,0,de*256,1024,256,0,se*48,160,48)}Vu.set(V,Q)}return Vu.get(V)}let ll=document.createElement("canvas");if(ll.width=260,ll.height=380,!e){let E=ll.getContext("2d");E.translate(130,95),E.fillStyle="#755439",E.fillRect(-5,0,10,285);for(let U=0;U<17;U++){let V=U%2?1:-1;E.save(),E.scale(V,1),E.rotate(U%8*.246-.92);let Q=78+25*it(U*3);E.fillStyle=["#1e5e36","#478b3e","#629b39"][U%3],E.beginPath(),E.moveTo(0,0),E.quadraticCurveTo(Q*.6,-38,Q,39),E.quadraticCurveTo(Q*.58,-7,0,0),E.fill();for(let O=1;O<9;O++){let se=O/10;E.fillRect(Q*se,62*se*se-25*se,2,11*(1-se))}E.restore()}}let Gu,KM;function d1(){let E=ot("#view").getContext("2d",{alpha:!1,desynchronized:!0}),U=innerWidth,V=innerHeight,Q=V*.86,O=V*.32,se=rt(v),de=it(v),we=[3.4,6,1.9][S],Ce=[6.8,10,-.45][S],Ie=x+de*Ce,Ne=d+se*Ce;E.setTransform(E.canvas.width/U,0,0,E.canvas.height/V,0,0);let Fe=Q*bn*2,_e=(v/bn/2%1+1)%1*Fe;for(let De=-1;De<=1;De++){let yt=_e+De*Fe,Mt=Bi(0,yt),Tt=Hn(U,yt+Fe);Tt>Mt&&E.drawImage(H.image,(Mt-yt)/Fe*H.image.width,H.image.height*(.5-O*2/Fe),(Tt-Mt)/Fe*H.image.width,O*2/Fe*H.image.height,Mt,0,Tt-Mt+.4,O+1)}function Ye(De,yt,Mt,Tt,Vt){E.fillStyle=Vt,E.fillRect(De,yt,Mt,Tt)}if(!Gu){let De=document.createElement("canvas");De.width=256,De.height=128;let yt=De.getContext("2d");yt.fillStyle="#545b62",yt.fillRect(0,0,256,128),yt.globalAlpha=.6,yt.drawImage(ie.image,0,0,256,128),Gu=E.createPattern(De,"repeat")}Ye(0,O,U,V,"#99ad70");function mt(De,yt){return[(De-Ie)*se-(yt-Ne)*de,(Ie-De)*de+(Ne-yt)*se]}function _t(De,yt){let Mt=De.map(Vt=>mt(...Vt)),Tt=[];for(let Vt=0;Vt<Mt.length;Vt++){let[Xt,qt]=Mt[Vt],[It,zs]=Mt[(Vt+1)%Mt.length];qt>=.6&&Tt.push([Xt,qt]),qt>=.6!=zs>=.6&&Tt.push([Xt+(It-Xt)*(.6-qt)/(zs-qt),.6])}if(Tt.length){E.fillStyle=yt,E.beginPath();for(let[Vt,Xt]of Tt)E.lineTo(U/2+Vt*Q/Xt,O+we*Q/Xt);E.closePath(),E.fill()}}if(N(d)>x-500)for(let De=Math.floor(d/10)*10-260;De<d+260;De+=10)_t([[N(De)+4,De],[-9e3,De],[-9e3,De+10],[N(De+10)+4,De+10]],"#19a9bc");for(let De of J)_t(De.p,De.k=="g"?"#689948":"#28969f");for(let De of Z)for(let yt of[-1,1])_t([[De.x+yt,De.z],[De.x+yt+.16,De.z],[De.u+yt+.16,De.v],[De.u+yt,De.v]],"#544739");for(let De of ne){let Vt=function(Xt,qt,It,zs,_1){let dl=(Yp,Zp)=>[De.x+Mt*Yp+Tt*Zp,De.z-Tt*Yp+Mt*Zp];_t([dl(qt-Xt/2,It),dl(qt+Xt/2,It),dl(qt+Xt/2,It+zs),dl(qt-Xt/2,It+zs)],_1)},yt=(Ie-De.x)*de+(Ne-De.z)*se;if(yt<-De.d-12||yt>164+De.d||jt((Ie-De.x)*se-(Ne-De.z)*de)>Bi(0,yt)*U/Q*.5+2*De.d+16||Hn(De.z,De.v)>d+260||Bi(De.z,De.v)<d-260||Hn(De.x,De.u)>x+260||Bi(De.x,De.u)<x-260)continue;let Mt=rt(De.a),Tt=it(De.a);if(Vt(De.w+3,0,0,De.d,"#cfbfa5"),Vt(De.w,0,-.35,De.d+.7,yt<45?Gu:"#575d61"),De.w>8){for(let Xt of[-1,1])if(Vt(.13,Xt*(De.w/2-.3),0,De.d,"#ffd259"),Vt(.09,Xt*.12,0,De.d,"#fff4ce"),De.w>12)for(let qt=0;qt<De.d;qt+=7)Vt(.13,Xt*De.w*.25,qt,Hn(3,De.d-qt),"#fff")}}let Ct=[];function Rt([De,yt,Mt,Tt,Vt,Xt]){let[qt,It]=mt(De,yt);It>1&&It<(Mt>=3&&Mt<5?2900:180)&&jt(qt)<It*U/Q*.5+12&&Ct.push([It,U/2+qt*Q/It,Mt,Tt,Vt,Xt])}lo.forEach(Rt);for(let De of pe)jt(De[0]-x)<195&&jt(De[1]-d)<195&&Rt(De);Rt([437,-4083,3,350]),Rt([-1160,-4674,4,154]),Rt([-1087,-4674,4,154]),_s.forEach(({m:De,dir:yt},Mt)=>De.visible&&Rt([De.position.x,De.position.z,2,rt(De.rotation.y-v)>0?1:-1,["#ecc457","#b93333","#dfe2e3","#2d76a7"][Mt%4],Mt]));for(let[De,yt,Mt,Tt,Vt,Xt]of Ct.sort((qt,It)=>It[0]-qt[0])){let qt=Q/De;if(E.save(),E.translate(yt,O+we*qt),E.scale(qt,qt),E.globalAlpha=Mt>=3?rl(1-De/3400,.15,1):rl((185-De)/105,.07,1),!Mt)E.drawImage(f1(Vt,Tt),-5,-Tt*3,10,Tt*3),Xt&&E.drawImage((xe[D.indexOf(Xt)]||pt[gt.findIndex(It=>It[0]===Xt)]).map.image,-5,-4.4,10,2.15);else if(Mt==1)E.fillStyle="#15223944",E.beginPath(),E.ellipse(2.4,0,3.8,.27,-.045,0,bn*2),E.fill(),E.drawImage(ll,-4.2,-Tt-2.6,8.4,Tt+2.6);else if(Mt===5){Ye(-.22,-1.44,.44,.7,Vt),Ye(-.14,-1.76,.28,.34,"#81462d"),Ye(-.15,-1.81,.3,.12,"#202029");for(let It of[-1,1])Ye(It*(.12+Tt*.13)-.075,-.78,.15,.79,"#213145")}else if(Mt===6){Ye(-.06,-4,.12,4,"#32373a"),Ye(-.3,-4.42,.6,1.45,"#171a20");for(let It=0;It<3;It++)E.fillStyle=It===Tt?["#ff2929","#ffc01c","#19ff78"][It]:"#383838",E.beginPath(),E.arc(0,-4.18+It*.45,.177,0,7),E.fill()}else if(Mt===7){let It=3+12*jt(it(Tt-v));Ye(-It/2,-3.58,It,3.15,"#943326"),Ye(-It/2,-3,It,1.18,"#f1cf91");for(let zs=0;zs<7;zs++)Ye(-It/2+(zs+.1)*It/7,-2.9,It*.115,.93,"#273944");Ye(-It/2,-.49,It,.41,"#262629")}else if(Mt==3)Ye(-8,-282,16,282,"#42a385"),Ye(-2,-350,4,90,"#c6cccc"),E.fillStyle="#e75094",E.beginPath(),E.ellipse(0,-237,25,30,0,0,7),E.fill(),Ye(-24,-248,48,4,"#ffbc7c");else if(Mt==4){Ye(-29,-154,58,154,"#486998");for(let It=0;It<40;It++)Ye(-29,-154+3.85*It,58,1,"#92aaba")}else if(Tt<0&&Dp[Xt%2].naturalWidth)E.drawImage(Dp[Xt%2],-1,-1.65,2,1.65);else{Ye(-1,-.32,2,.32,"#242734"),Ye(-1,-1,2,.78,Vt),Ye(-.8,-1.55,1.6,.64,Vt),Ye(-.73,-1.48,1.46,.48,"#283644");for(let It of[-.9,.5])Ye(It,-.84,.4,.18,Tt==1?"#fff":"#ff3322")}E.restore()}let Ft=E.createLinearGradient(0,O-55,0,O+75);if(Ft.addColorStop(0,"#e5f7ff00"),Ft.addColorStop(.42,"#d5efff9a"),Ft.addColorStop(1,"#ffffff00"),Ye(0,O-55,U,130,Ft),S!==2&&A.naturalWidth){let De=V*(S?.225:.32),yt=De*A.naturalWidth/A.naturalHeight;E.save(),E.translate(U/2,V*.87),E.rotate(y*_*($n===2?.017:.004)),E.fillStyle="#10102195",E.beginPath(),E.ellipse(0,-De*.028,yt*.61,De*.086,0,0,7),E.fill(),E.drawImage(A,-yt/2,-De,yt,De),E.restore()}let Zt=matchMedia("(pointer:coarse),(max-width:900px)").matches,wt=Zt?67:86,Bt=V-wt-(Zt?125:34),Kt=30+wt,Fn=U-Kt;E.save();function zi(De,yt,Mt=0,Tt=bn*2){E.beginPath(),E.arc(De,Bt,yt,Mt,Tt)}zi(Kt,wt),E.clip(),E.drawImage(ul,30,Bt-wt,wt*2,wt*2),E.strokeStyle="#fff",E.lineWidth=7,E.stroke(),E.restore(),E.save(),zi(Fn,wt),E.fillStyle="#0d1c2dee",E.fill(),E.strokeStyle="#596573",E.lineWidth=7,E.lineCap="round",zi(Fn,wt-10,bn*.75,bn*2.25),E.stroke(),E.strokeStyle="#ffd047",zi(Fn,wt-10,bn*.75,bn*(.75+1.5*jt(_)/u+.002)),E.stroke(),E.fillStyle="white",E.textAlign="center",E.font="bold italic "+wt*.68+"px Arial",E.fillText(Math.round(jt(_)*3.6),Fn,Bt+6),E.font="bold 13px Arial",E.fillText("KM/H",Fn,Bt+25),Ye(Fn-17,Bt+wt*.44,34,22,"#ffd047"),E.fillStyle="#102030",E.fillText(Wu,Fn,Bt+wt*.44+16),E.restore()}function Np(){let E=ot("#perf");E.hidden=!E.hidden,E.hidden||(E.textContent=wa>2?Os+" FPS \xB7 "+Hu():"Measuring frame time\u2026"),ot("#fps").textContent=E.hidden?"Show performance":"Hide performance"}ot("#fps").onclick=()=>{Np(),ho.close()};let Ma=0,Sa=0,Os=0,hl=new Float32Array(240),wa=0,Up=0,Fp=0;function Hu(){let E=hl.slice(0,Math.min(wa,hl.length)).sort();return"P95 "+Math.round(E[Math.max(0,Math.ceil(E.length*.95)-1)]||0)+" ms \xB7 "+(e?Up+" draws \xB7 "+Math.round(Fp/1e3)+"k triangles":"Canvas")}let Ar=performance.now(),Bp=-1,jM=0,$M=0,ul=e?ot("#map"):document.createElement("canvas");ul.width=ul.height=380;let Yt=ul.getContext("2d",{alpha:!1,willReadFrequently:!0}),Op=1/0,kp=1/0,zp=1/0,Vp=-1,Wu="";if(!e)for(let E of["#shade","#map",".meter"])ot(E).style.display="none";function p1(){let E=Math.round(jt(_)*3.6),U=_<-.1?"R":_>.1?"D":"N";if(e&&E!==Vp&&(ot("#speed").textContent=E,ot("#bar").setAttribute("stroke-dasharray",1+jt(_)*258/u+" 346"),Vp=E),U!==Wu&&(e&&(ot("#gear").textContent=U),Wu=U),ln(x-Op,d-kp)<1.1&&jt(p-zp)<.025)return;Op=x,kp=d,zp=p;let V=G(x,d).R?.n||g[0];ot("#name").textContent!==V&&(ot("#name").textContent=V),Yt.save(),Yt.fillStyle="#283c46",Yt.fillRect(0,0,380,380),Yt.translate(190,190),Yt.rotate(p),Yt.scale(1.23,1.23),Yt.translate(-x,-d),Yt.fillStyle="#168bae",Yt.beginPath(),Yt.moveTo(x-1300,d-350);for(let O=d-350;O<=d+350;O+=10)Yt.lineTo(N(O),O);Yt.lineTo(x-1300,d+350),Yt.fill();let Q=G(x,d).R?.n;Yt.lineCap="round";for(let O of ne)jt(O.x-x)>250||jt(O.z-d)>250||(Yt.strokeStyle=O.n===Q?"#ffd344":"#93a4a9",Yt.lineWidth=O.w,Yt.beginPath(),Yt.moveTo(O.x,O.z),Yt.lineTo(O.u,O.v),Yt.stroke());Yt.restore(),Yt.fillStyle="white",Yt.strokeStyle="#13202e",Yt.lineWidth=6,Yt.beginPath(),Yt.moveTo(190,155),Yt.lineTo(215,216),Yt.lineTo(190,205),Yt.lineTo(165,216),Yt.closePath(),Yt.fill(),Yt.stroke()}let uo=document.createElement("canvas");uo.style.cssText="position:fixed;pointer-events:none;bottom:0;left:0;width:100%;height:34%;display:none",ot("#shade").before(uo),uo.width=1440,uo.height=330;let m1=uo.getContext("2d"),Gp="";function g1(){let E=S===2;if(pn.visible=!E,uo.style.display=E?"block":"none",!E)return;let U=Math.round(jt(_)*3.6),V=[U,Math.round(y*24),L.gear,Math.sign(_)].join();if(Gp===V)return;Gp=V;let Q=m1;Q.clearRect(0,0,1440,330);function O(Ie,Ne,Fe){Q.lineCap="round",Q.strokeStyle=Fe,Q.lineWidth=Ne,Q.beginPath();for(let[_e,Ye]of Ie)Q.lineTo(_e,Ye);Q.stroke()}function se(Ie,Ne,Fe,_e,Ye,mt){Q.beginPath(),Q.roundRect(Ie,Ne,Fe,_e,Ye),Q.fillStyle=mt,Q.fill()}function de(Ie,Ne,Fe,_e,Ye){Q.fillStyle=Ye,Q.textAlign="center",Q.font="bold "+_e+"px Arial",Q.fillText(Ie,Ne,Fe)}let we=["#77c9ff","#ff7359","#65e9fb","#ffce64"][$n],Ce=Q.createLinearGradient(0,115,0,315);if(Ce.addColorStop(0,"#53616b"),Ce.addColorStop(.12,"#21272d"),Ce.addColorStop(1,"#090c11"),$n<2){se(-140,125,1720,320,158,Ce),O([[0,185],[480,205],[1250,205],[1440,184]],5,"#9da4a6");for(let Ie of[-1,1])O([[720+Ie*580,170],[720+Ie*714,0]],52,"#252b34");se(380,160,160,91,14,"#16191d");for(let Ie=0;Ie<6;Ie++)O([[390,173+Ie*12],[530,173+Ie*12]],4,"#616974")}else{$n===3&&(se(-10,188,1470,202,55,"#941f18"),O([[5,177],[1435,177]],23,"#202226"));for(let Ie of[-1,1])O([[720,318],[720+Ie*260,220],[720+Ie*386,223]],26,"#202226"),O([[720+Ie*280,220],[720+Ie*352,75]],10,"#404550"),se(720+Ie*370-68,25,136,72,31,"#151a23"),se(720+Ie*370-61,32,122,58,25,"#85a4b3"),O([[720+Ie*315,220],[720+Ie*406,221]],37,"#101215")}se(574,126,292,177,50,Ce),se(587,141,266,136,41,"#0b131b"),de(U,702,218,69,"white"),de("KM/H",701,247,15,we),de(_<0?"R":U?"D"+L.gear:"N",796,215,25,we),$n<2&&(Q.save(),Q.translate(720,320),Q.rotate(-y*1.1),Q.beginPath(),Q.arc(0,0,212,0,bn*2),Q.strokeStyle="#10141a",Q.lineWidth=38,Q.stroke(),O([[-202,-18],[0,9],[202,-18]],40,"#2d343b"),se(-82,-52,164,112,38,"#15191d"),de($n?"SUZUKI":"KIA",0,-12,21,"#dbdfe3"),Q.restore())}let ks=Kp({pause:()=>R?ho.close():cl(),paused:()=>R,camera:()=>ot("#cam").click(),reset:B});function x1(E){let U=M.KeyW||M.ArrowUp||ks.gas,V=M.KeyS||M.ArrowDown||ks.brake,Q=(M.KeyA||M.ArrowLeft||0)-(M.KeyD||M.ArrowRight||0),O=jp(L,E,_,y,U,V,Q||ks.steer,M.Space||ks.hand,u,f,m,$n);_=O.v,y=O.turn,p+=O.rate*E;let se=x-it(p-L.slip)*_*E,de=d-rt(p-L.slip)*_*E,we=G(se,de);if(!we.R||we.best>4)ks.hit(_),_*=-.28,p+=Math.sign(y||1)*E*.9;else if(we.best>.52){let Ce=se-we.X,Ie=de-we.Z,Ne=(we.best-.49)/ln(Ce,Ie);x=se-Ce*Ne,d=de-Ie*Ne,_*=Math.exp(-E*4)}else x=se,d=de;for(let Ce of _s)if(Ce.m.visible){let Ie=x-Ce.m.position.x,Ne=d-Ce.m.position.z,Fe=Ce.m.rotation.y;jt(Ie*rt(Fe)-Ne*it(Fe))<($n==2?1.17:1.64)&&jt(Ie*it(Fe)+Ne*rt(Fe))<(Un(Ce.slot)?5.7:3.5)&&(Ie*it(p)+Ne*rt(p))*_>0&&(x+=it(p)*_*E,d+=rt(p)*_*E,ks.hit(_),_*=-.28)}v+=(p-v)*(1-Math.exp(-E*(S===2?21:6)))}for(;he.length;){let E=performance.now()+6;do Wt();while(he.length&&performance.now()<E);he.length&&e&&await new Promise(U=>requestAnimationFrame(U))}s&&(ve.movers=[pn,ns,...Wn.shades,..._s.map(E=>E.m),...zu],await ve.warm());let Xu=0,Hp=99,Wp=-1,qu=0,fl=0,fo=0,Ta=!1,Yu=ot("#quality"),po=!1;Yu.hidden=!e;function Xp(){Ta=!1,t.shadowMap.enabled=!0,s||(n.fog.density=.00415),Object.assign(lt,{mid:320,props:155,traffic:22}),fl=fo=0,Xu=0}Yu.onclick=()=>{po=!po,Yu.textContent=po?"Graphics \xB7 Full":"Graphics \xB7 Auto",Xp(),a=o,c(),ve?.setScale(1),wa=0};function qp(E){let U=performance.now();if(requestAnimationFrame(qp),ks.read(),R)return;E>Ar&&(hl[wa++%hl.length]=E-Ar);let V=Hn(.25,Bi(0,(E-Ar)/1e3));Ar=E,C+=V,Qe.value=C;for(let se=V;se>0;se-=1/90)x1(Hn(se,1/90));ks.feedback(E,jt(_)/u,L.delay>0,jt(L.slip)>.09),jt(_)>1&&!ot("#hint").style.opacity&&(ot("#hint").style.opacity=0),w&&(b.frequency.value=55+jt(_)*10/(1+.31*(L.gear-1)),P.gain.value=F?0:.042),pn.position.set(x,.025,d),pn.rotation.set(0,p,L.roll,"YXZ"),Wt(),h1(),u1(V),g1();let Q=[$n<2?7.4:5.75,10,-.45][S],O=[3.02,5.1,1.75][S];if(r.position.set(x+Q*it(v),O,d+Q*rt(v)),r.lookAt(x-8*it(v),[.03,-1.2,1.22][S],d-8*rt(v)),e&&(C>=Xu||jt(Hp-v)>.08||Wp!==S)&&(Qt(),Xu=C+.1,Hp=v,Wp=S),s?ve.aim(x,d,v):(K.target.position.set(x,0,d),K.position.set(x-45,62,d+28)),C-Bp>.125&&(p1(),Bp=C,e&&!s))for(let se of gn.children){let de=ln(se.position.x-x,se.position.z-d);se.visible=de<2950,se.visible&&se.material.color.copy(se.userData.tint).lerp(n.fog.color,Hn(.86,de/3e3))}if(E-Ma>=1e3){Os=Math.round(Sa*1e3/(E-Ma));let se=Math.round(qu/Bi(1,Sa));qu=0,Sa=0,Ma=E,ot("#perf").hidden||(ot("#perf").textContent=Os+" FPS  \xB7  "+se+" ms JS  \xB7  "+Ae.downloads+" map files  \xB7  "+Hu()),s?!po&&!document.hidden&&ve.pace(Os):e&&!po&&(fl=Os<20&&a<=.74?fl+1:0,fo=Os>48?fo+1:0,fl>=2&&!Ta?(Ta=!0,t.shadowMap.enabled=!1,n.fog.density=.006,Object.assign(lt,{mid:270,props:116,traffic:14}),a=.62,c()):Ta&&fo>=6?(Xp(),a=Hn(o,.78),c()):!Ta&&fo>=6&&a<o&&(a=Hn(o,a+.1),c(),fo=0)),!s&&!po&&Os>0&&Os<31&&a>(e?.74:.51)&&(a=Bi(e?.7:.5,a*.78),c())}Sa++,s?ve.render(S===2?null:Bs):t.render(n,r),e&&(Up=t.info.render.calls,Fp=t.info.render.triangles),qu+=performance.now()-U}Ma=Ar=performance.now(),qp(Ar),ot("#load").hidden=!0}})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
