// Standard Gamepad input. USB trigger output is opt-in and separate from rumble.
// which: for the two-player race, a function that picks this player's controller from the list. Without it the first one drives.
export function controller({pause,camera,reset,paused,recentre=()=>{},which,button=document.querySelector('#adaptive'),status=document.querySelector('#padStatus')}){
 let device=null,active=null,last=0,next=0,prevForce='',busy=false,pending=null,impact=0,beat=0
 const pad={gas:0,brake:0,steer:0,hand:false,lookX:0,lookY:0,read,feedback,stop,use(d){device=d;prevForce=''},hit:s=>impact=Math.max(impact,Math.min(1,Math.abs(s)/13))}
 button.hidden=!navigator.hid
 function clear(){pad.gas=pad.brake=pad.steer=pad.lookX=pad.lookY=0;pad.hand=false}
 function stop(){clear();impact=0;prevForce='';active?.vibrationActuator?.reset?.()?.catch(()=>{});output(0,0)}
 async function output(gas,brake){
  if(!device?.opened)return
  // USB output 0x02. Only the two trigger fields are enabled.
  const data=new Uint8Array(47)
  data[0]=12
  if(gas)data.set([1,40,gas],10)
  if(brake)data.set([1,55,brake],21)
  pending=data
  if(busy)return
  busy=true
  try{while(pending&&device?.opened){const packet=pending;pending=null;await device.sendReport(2,packet)}}
  catch{status.textContent='Trigger output unavailable. Disconnect and reconnect the pad.';device=null;button.textContent='Enable USB triggers'}
  finally{busy=false}
 }
 button.onclick=async()=>{
  if(device){
   await output(0,0)
   await device?.close().catch(()=>{})
   device=null;button.textContent='Enable USB triggers';status.textContent='Adaptive triggers off';return
  }
  try{
   const [d]=await navigator.hid.requestDevice({filters:[{vendorId:0x054c,productId:0x0ce6}]})
   if(!d)return
   if(!d.collections.some(c=>c.outputReports?.some(r=>r.reportId===2)))throw Error()
   await d.open();device=d;prevForce=''
   button.textContent='Disable USB triggers';status.textContent='USB triggers connected. Resume to feel resistance.'
  }catch{status.textContent='USB triggers unavailable. Try a wired DualSense in desktop Chrome or Edge.'}
 }
 navigator.hid?.addEventListener('disconnect',e=>{if(e.device===device){device=null;button.textContent='Enable USB triggers';status.textContent='USB disconnected'}})
 window.addEventListener('pagehide',stop)
 window.addEventListener('blur',stop)
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)stop()})
 function read(){
  let p
  try{
   const list=navigator.getGamepads?.()
   if(which)p=which(list);else for(let i=0;i<(list?.length||0);i++)if(list[i]?.connected&&list[i].mapping==='standard'){p=list[i];break}
  }catch{if(active)stop();active=null;return}
  if(!p||!document.hasFocus()||document.hidden){if(active)stop();active=null;last=0;return}
  active=p
  const down=i=>p.buttons[i]?.pressed,val=i=>Math.max(0,Math.min(1,((p.buttons[i]?.value||0)-.04)/.96))
  const bits=(down(9)?1:0)|(down(3)?2:0)|(down(2)?4:0)|(down(11)?8:0),press=bits&~last;last=bits
  if(press&1){pause();return}
  if(paused())return
  if(press&2)camera()
  if(press&4)reset()
  if(press&8)recentre()
  // Right stick looks round: x is positive to the right, y positive downwards.
  const rx=p.axes[2]||0,ry=p.axes[3]||0,push=Math.hypot(rx,ry),gain=push>.14?Math.pow(Math.min(1,(push-.14)/.86),1.5)/push:0
  pad.lookX=rx*gain||0;pad.lookY=ry*gain||0
  const x=p.axes[0]||0
  pad.steer=-Math.sign(x)*Math.pow(Math.max(0,(Math.abs(x)-.12)/.88),1.35)
  pad.gas=val(7);pad.brake=val(6);pad.hand=down(5)||down(0)
 }
 // v is the speed in metres a second, forwards positive. ground runs from 0, smooth, to 1, off the edge of the road.
 function feedback(now,speed,shift,slide,{v=0,ground=0}={}){
  if(!active||now<next)return
  // Anti-lock brakes: a hard stop pulses about ten times a second and fades as the car slows.
  const lock=pad.brake>.8&&v>3?Math.min(1,(v-3)/14):0,triggers=device?.opened&&/054c|dualsense|wireless controller/i.test(active.id)
  next=now+(lock?48:95);beat=lock?1-beat:0
  if(triggers){
   const gas=shift?68:18+Math.round(speed*5)*5,brake=Math.round((38+Math.round(pad.brake*4)*13)*(lock?beat?1+lock:1-.8*lock:1)/5)*5
   const code=gas+':'+brake
   if(prevForce!==code){prevForce=code;output(gas,brake)}
  }
  // Rough ground is felt in the slow, heavy motor and never repeats evenly. The pulse goes there too when the trigger cannot do it.
  const pulse=lock&&!triggers&&beat?.2+.4*lock:0,rough=ground*Math.min(1,Math.abs(v)/16)*(.3+.3*Math.random())
  const strength=Math.max(impact,shift?.28:0,slide?.34:0,pad.brake*speed*(lock?.1:.24),pulse,rough),light=strength===rough?rough*.5:strength*1.3
  const a=active.vibrationActuator
  if(a?.playEffect&&strength>.05){
   try{a.playEffect('dual-rumble',{duration:impact?155:lock?46:92,startDelay:0,strongMagnitude:strength,weakMagnitude:Math.min(1,light)})?.catch(()=>{})}catch{}
  }
  impact=0
 }
 return pad
}
