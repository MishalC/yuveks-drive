// Decides how sharp the picture is, once a second, from the frame rate. Softer only when softer really is faster:
// an iPad in Low Power Mode is held at 30 by the browser, and a busy processor is not helped by fewer pixels.
// set(scale) changes the sharpness. floor: the softest allowed. busy(): graphics time in ms, or 0 when the browser does not tell.
export function createPace({scale=1,floor=.64,set,busy=()=>0}){
 let slow=0,quick=0,stay=0,rest=0,fails=0,tried=null
 const to=k=>{k=Math.round(Math.min(1,Math.max(floor,k))*1000)/1000;if(k===scale)return false;scale=k;set(k);return true}
 return {
  get scale(){return scale},
  reset(k,low=floor){floor=low;scale=k;slow=quick=stay=rest=fails=0;tried=null},
  tick(fps){
   stay=Math.max(0,stay-1);rest=Math.max(0,rest-1)
   if(tried){ // a softer picture was tried: did it help?
    tried.sum+=tried.wait<3?fps:0;if(--tried.wait)return
    const now=tried.sum/2;if(now<tried.fps*1.05){to(tried.scale);rest=45*2**Math.min(4,fails++)}else{fails=0;stay=20}
    tried=null;slow=0;return
   }
   slow=fps<56?slow+1:0;quick=fps>=58&&busy()<11?quick+1:0
   if(slow>=2&&!rest&&scale>floor){const was=scale;if(to(scale-.1))tried={scale:was,fps,wait:3,sum:0};slow=0}
   else if(quick>=4&&scale<1&&!stay){to(scale+.06);quick=0}
  }
 }
}
