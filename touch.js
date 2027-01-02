// Touch controls: a steering stick, two pedals, a handbrake and drag-to-look. A mouse drives them too.
const {abs,min,max,pow,sign}=Math,limit=(v,a,b)=>min(b,max(a,v))

// Sideways travel of the thumb, -radius..radius, to steering. Positive steers left, as the gamepad does.
export function steering(dx,radius,dead=.12){
 const x=limit(dx/radius,-1,1),out=pow(max(0,(abs(x)-dead)/(1-dead)),1.35)
 return out?-sign(x)*out:0
}
// A press near the bottom of a pedal is gentle, the top part is full power.
export const pedal=(y,top,height)=>limit(.3+.7*((top+height-y)/height-.15)/.65,.3,1)

export function createTouch({view,zone,ring,knob,gas,brake,hand,changed=()=>{},look=()=>{}}){
 const held=new Map() // pointer id -> what that finger is doing
 const out={steer:0,gas:0,brake:0,hand:false,looking:false,release}
 function apply(){
  let steer=0,g=0,b=0,h=false,l=false
  for(const f of held.values()){
   if(f.kind==='stick')steer=f.value;else if(f.kind==='gas')g=max(g,f.value);else if(f.kind==='brake')b=max(b,f.value);else if(f.kind==='hand')h=true;else l=true
  }
  Object.assign(out,{steer,gas:g,brake:b,hand:h,looking:l})
  for(const [el,on,v] of [[gas,g>0,g],[brake,b>0,b],[hand,h,h]]){el.classList.toggle('held',!!on);el.style.setProperty('--power',+v)}
 }
 function release(){
  if(!held.size)return
  changed();held.clear();rest();apply()
 }
 function rest(){ring.classList.remove('held');ring.style.left=ring.style.top='';knob.style.transform=''}
 function move(f,e){
  if(f.kind==='stick'){
   const dx=limit(e.clientX-f.x,-f.radius,f.radius),dy=limit(e.clientY-f.y,-f.radius,f.radius)
   knob.style.transform=`translate(${dx}px,${dy*.35}px)`
   // A thumb that lands by the screen edge has less room to the left, so full lock comes sooner there.
   f.value=steering(dx,dx<0?min(f.radius,max(30,f.x-4)):f.radius)
  }else if(f.kind==='gas'||f.kind==='brake')f.value=pedal(e.clientY,f.box.top,f.box.height)
  else if(f.kind==='look'){look(e.clientX-f.x,e.clientY-f.y);f.x=e.clientX;f.y=e.clientY}
 }
 function wire(el,kind){
  el.addEventListener('pointerdown',e=>{
   if(e.pointerType==='mouse'&&e.button!==0)return
   // One finger for each control, so a second touch cannot fight the first.
   for(const f of held.values())if(f.kind===kind)return
   e.preventDefault();changed()
   const f={kind,x:e.clientX,y:e.clientY,value:0}
   if(kind==='stick'){
    // The ring appears under the thumb, kept wholly inside the zone.
    const box=zone.getBoundingClientRect(),r=ring.offsetWidth/2
    const x=limit(e.clientX,box.left+r,box.right-r),y=limit(e.clientY,box.top+r,box.bottom-r)
    ring.style.left=x-box.left-r+'px';ring.style.top=y-box.top-r+'px';ring.classList.add('held')
    f.radius=r*.8
   }else if(kind!=='look')f.box=el.getBoundingClientRect()
   held.set(e.pointerId,f)
   try{el.setPointerCapture(e.pointerId)}catch{}
   move(f,e);apply()
  })
  el.addEventListener('pointermove',e=>{const f=held.get(e.pointerId);if(!f||f.kind!==kind)return;changed();move(f,e);apply()})
  const up=e=>{const f=held.get(e.pointerId);if(!f||f.kind!==kind)return;changed();held.delete(e.pointerId);if(kind==='stick')rest();apply()}
  for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,up)
  el.addEventListener('contextmenu',e=>e.preventDefault())
 }
 wire(zone,'stick');wire(gas,'gas');wire(brake,'brake');wire(hand,'hand');wire(view,'look')
 return out
}
