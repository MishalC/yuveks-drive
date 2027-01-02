// Who sits where, and what they press. A seat is a controller or one side of the keyboard. Nothing is drawn here.
import {controller} from '../pad.js'
// Player 1 has the left side of the keyboard, player 2 the right side.
export const KEYS=[
 {gas:'KeyW',brake:'KeyS',left:'KeyA',right:'KeyD',hand:'Space',back:'KeyR',camera:'KeyC',ok:'Space'},
 {gas:'ArrowUp',brake:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',hand:'ShiftRight',back:'Backspace',camera:'Slash',ok:'Enter'}
]
const MENU={KeyW:[0,'up'],KeyS:[0,'down'],KeyA:[0,'left'],KeyD:[0,'right'],Space:[0,'ok'],KeyR:[0,'back'],ArrowUp:[1,'up'],ArrowDown:[1,'down'],ArrowLeft:[1,'left'],ArrowRight:[1,'right'],Enter:[1,'ok'],NumpadEnter:[1,'ok'],Backspace:[1,'back'],Escape:[-1,'escape'],KeyP:[-1,'escape']}
const PAD={0:'ok',1:'back',12:'up',13:'down',14:'left',15:'right',9:'escape'}

// actions: pause(player), camera(player), back(player). paused(): true while nobody drives.
export function createInput({pause=()=>{},camera=()=>{},back=()=>{},paused=()=>false}={}){
 const seats=[null,null],down={},queue=[],before=new Map();let asked=false
 const list=()=>{try{return [...navigator.getGamepads?.()||[]].filter(p=>p?.connected&&p.mapping==='standard')}catch{return []}}
 const find=i=>{const s=seats[i];return s?.kind==='pad'?list().find(p=>p.index===s.index):undefined}
 const silent=()=>({textContent:'',hidden:true,onclick:null})
 // The normal game's own controller code, once for each player.
 const pads=[0,1].map(i=>controller({which:()=>find(i),pause:()=>pause(i),camera:()=>camera(i),reset:()=>back(i),recentre:()=>camera(i,true),paused,button:silent(),status:silent()}))

 // Trigger feel. The browser does not say which USB device is which controller, so they are paired by who presses X.
 const usb=[]
 async function open(d){
  if(usb.some(u=>u.d===d)||!d.collections.some(c=>c.outputReports?.some(r=>r.reportId===2)))return
  try{if(!d.opened)await d.open()}catch{return}
  const u={d,cross:false,seat:null};usb.push(u);d.addEventListener?.('inputreport',e=>{if(e.reportId===1&&e.data.byteLength>8)u.cross=!!(e.data.getUint8(7)&32)})
 }
 globalThis.navigator?.hid?.getDevices?.().then(l=>l.filter(d=>d.vendorId===0x54c&&d.productId===0xce6).forEach(open)).catch(()=>{})
 globalThis.navigator?.hid?.addEventListener?.('disconnect',e=>{const i=usb.findIndex(u=>u.d===e.device);if(i<0)return;const u=usb.splice(i,1)[0];if(u.seat!==null)pads[u.seat].use(null)})
 function pair(i){const s=seats[i];if(s?.kind!=='pad'||usb.some(u=>u.seat===i))return;const l=usb.filter(u=>u.cross&&u.seat===null);if(l.length===1){l[0].seat=i;pads[i].use(l[0].d)}}
 const part=i=>{pads[i].stop();for(const u of usb)if(u.seat===i)u.seat=null;pads[i].use(null)}

 addEventListener('keydown',e=>{
  if(MENU[e.code]||Object.values(KEYS[0]).includes(e.code)||Object.values(KEYS[1]).includes(e.code))e.preventDefault()
  if(e.repeat)return
  down[e.code]=1;const m=MENU[e.code];if(m)queue.push({from:m[0]<0?'keys':'keys'+m[0],key:m[1]})
  if(paused())return
  for(const i of [0,1])if(seats[i]?.kind==='keys'){if(e.code===KEYS[i].back)back(i);if(e.code===KEYS[i].camera)camera(i)}
 })
 addEventListener('keyup',e=>{delete down[e.code]})
 addEventListener('blur',()=>{for(const k in down)delete down[k]})

 const input={seats,pads,
  // Every press since the last call: {from,key}. from: 'pad0', 'keys0', 'keys1', or 'keys' for Escape.
  events(){
   if(document.hasFocus())for(const p of list()){
    const now={},x=p.axes[0]||0,y=p.axes[1]||0,was=before.get(p.index)||(asked?{}:{all:true});for(const [b,k] of Object.entries(PAD))if(p.buttons[b]?.pressed)now[k]=true
    if(Math.abs(x)>.6&&Math.abs(x)>Math.abs(y))now[x<0?'left':'right']=true;else if(Math.abs(y)>.6)now[y<0?'up':'down']=true
    if(!was.all)for(const k in now)if(!was[k])queue.push({from:'pad'+p.index,key:k})
    before.set(p.index,now)
   }
   // Browsers show a controller only once a button goes down on it, so that first press has to count. Only what is held while the page opens does not.
   asked=true
   const out=queue.splice(0);for(const e of out){e.player=input.player(e.from);if(e.key==='ok'&&e.player>=0)pair(e.player)}return out
  },
  // Which player a press belongs to, or -1.
  player(from){return seats.findIndex(s=>s&&s.from===from)},
  // Takes a seat. Controllers take the first free one. The left keys always mean player 1, the right ones player 2.
  sit(from){
   if(input.player(from)>=0)return -1
   if(from.startsWith('pad')){const i=seats.indexOf(null);if(i<0)return -1;const index=+from.slice(3),p=list().find(q=>q.index===index);seats[i]={kind:'pad',from,index,id:p?.id||''};pair(i);return i}
   const i=+from.slice(4),o=1-i;if(!(i>=0))return -1
   if(seats[i]){if(seats[o])return -1;part(i);seats[o]=seats[i]} // a controller that came first moves over
   seats[i]={kind:'keys',from};return i
  },
  leave(i){if(seats[i])part(i);seats[i]=null},
  // The player whose controller is gone, or -1. A controller that comes back under another number is taken again if it is the same kind.
  missing(){
   for(const i of [0,1])if(seats[i]?.kind==='pad'&&!find(i)){
    const other=seats[1-i],free=list().find(p=>p.id===seats[i].id&&!(other?.kind==='pad'&&other.index===p.index));if(free){seats[i].index=free.index;seats[i].from='pad'+free.index;continue}
    return i
   }
   return -1
  },
  read(){for(const i of [0,1])if(seats[i]?.kind==='pad')pads[i].read()},
  // What a player asks of the vehicle now.
  drive(i){
   const s=seats[i];if(s?.kind!=='keys')return pads[i]
   const k=KEYS[i];return {gas:down[k.gas]||0,brake:down[k.brake]||0,steer:(down[k.left]||0)-(down[k.right]||0),hand:!!down[k.hand],lookX:0,lookY:0}
  },
  quiet(){for(const p of pads)p.stop()},
  get canFeel(){return !!navigator.hid},
  async feel(){const l=await navigator.hid.requestDevice({filters:[{vendorId:0x54c,productId:0xce6}]});for(const d of l)await open(d);return usb.length}
 }
 return input
}
