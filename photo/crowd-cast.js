// Who the people are and what they wear. Everything follows from one number, so the same person always looks the same.
import {hash} from './people-places.js'
const {min,max,floor,round}=Math
// Skin of people in Colombo, from light brown to very dark. Nothing lighter than the first is ever used (people.test.mjs checks it).
export const SKIN=['#a3765a','#97694d','#8c6146','#82583f','#775039','#6b4732','#5f3e2c','#543627']
const SHIRT=['#e4e2dc','#dfe3e6','#a9bfd2','#8fa9c4','#c9d5dd','#d8cdb6','#b7c6b4','#c7a9a4','#5d7f9f','#39506b','#7c3a3c','#4c6a54','#9b8d79','#e2dcc8'],TROUSER=['#22252b','#2f3540','#4a4438','#191a1d','#55554f','#27364a','#6b6252','#3a3532'],JEAN=['#2c3c55','#3b4f6c','#22304a','#596b82'],SAREE=['#8c2438','#1d6460','#a8641f','#4b3a78','#2d6a45','#9c3f63','#28497c','#b58b2e','#7d8c96','#6a2c5c'],KURTA=['#a33c56','#2f7f86','#c28a37','#5a4a8c','#4f8a5b','#c46a4e','#34608f','#8d5a7e','#d2c6ae','#6f2b3b']
export const SETS={shirt:{who:'man',heads:['moustache'],walk:['walk','walk2','slow'],rest:['idle','idle2','look']},saree:{who:'woman',heads:['tied'],walk:['short'],rest:['idle','idle2']}}
const hex=h=>parseInt(h.slice(1),16)
export function cast(p,asked,made){
 let h=p.key>>>0;const r=()=>{h=Math.imul(h^h>>>15,2246822519)+0x9e3779b9>>>0;return (h>>>7)/33554432},pick=a=>a[floor(r()*a.length)],body=asked??(r()<.6?'shirt':'saree'),set=SETS[body],man=set.who==='man'
 const c={body,who:set.who,head:pick(set.heads),walk:pick(set.walk),rest:pick(set.rest),seed:r(),tall:man?.9+.085*r():.87+.075*r(),wide:.96+.1*r()},old=r(),grey=old>.8?.4+.6*r():old>.65?.2*r():0
 const cloth=body==='saree'?0:pick([0,0,1,2,2,3]),wrap=body==='saree'?5:0;c.tones=[pick(SKIN),pick(body==='saree'?r()<.5?SAREE:KURTA:SHIRT),pick(body==='saree'?SAREE:r()<.5?JEAN:TROUSER),'#333333'].map(hex);c.code=round(grey*15)+16*cloth+128*wrap
 const walk=made?.takes[c.who][c.walk];if(walk&&p.mode==='walk')p.speed=walk.far*c.tall/walk.sec*(.94+.14*r()) // at their own natural pace
 return c
}
