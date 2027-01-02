// The search list of the whole map: its address lines, reading docs/places.dat, searching and finding what is at a point.
// No page code here, so places.mjs and places.test.mjs use it in Node. Positions are metres, x east and z south.
import {gunzipSync} from 'fflate'
const {hypot,min}=Math

// Lower case without accents or punctuation, so "St. Joseph's" is found by "st josephs". Sinhala and Tamil signs are kept.
// Watta and watte are the same word spelt two ways, as in Wellawatta station in Wellawatte.
export const plain=s=>{
 s=s.toLowerCase()
 if(/[^\x20-\x7e]/.test(s))s=s.normalize('NFD').replace(/[\u0300-\u036f\u200c\u200d’]/g,'').replace(/[^\p{L}\p{M}\p{N}'`.]+/gu,' ')
 return s.replace(/['`.]/g,'').replace(/[\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g,' ').replace(/watta\b/g,'watte').trim()
}
const SHORT={rd:'road',mw:'mawatha',mwt:'mawatha',stn:'station',ave:'avenue'}

// One line from the parts that are known. A house number only goes with its own tagged street, never with a nearest road.
export function addressLine({number,street,area,postcode}){
 const road=[street&&number,street].filter(Boolean).join(' ')
 const also=area&&!road.toLowerCase().includes(area.toLowerCase())?area:''
 const line=[road,also].filter(Boolean).join(', ')
 return line&&postcode?line+' '+postcode:line
}

// The suburb of a point: the nearest suburb, town or village, or failing that the nearest small neighbourhood.
export function suburbOf(hubs,x,z){
 let main,small,a=2500,b=4000
 for(const [name,u,v,major] of hubs){
  const d=hypot(x-u,z-v)
  if(major&&d<a){a=d;main=name}
  if(d<b){b=d;small=name}
 }
 return main||small||''
}

// What the small second line says: the kind of place, if it has one, and its address.
export const detail=p=>[p.label,p.line].filter(Boolean).join(' · ')


export function decodePlaces(data){
 if(data[0]===31&&data[1]===139)data=gunzipSync(data)
 const file=JSON.parse(new TextDecoder().decode(data)),{kinds,roads,areas}=file
 // The same kinds and addresses come up thousands of times, so each is prepared for searching once.
 const done=new Map(),ready=s=>{let v=done.get(s);if(v===undefined)done.set(s,v=' '+plain(s));return v}
 let x=0,z=0
 const list=file.rows.map(([name,kind,dx,dz,road=-1,area=-1,number,postcode,alias=''])=>{
  x+=dx;z+=dz
  const [label,words,rank]=kinds[kind],line=addressLine({number,street:roads[road],area:areas[area],postcode})
  return {name,label,rank,x,z,line,n:ready(name),a:ready(alias),k:ready(label+' '+words),l:ready(line)}
 })
 return {list,hubs:file.hubs.map(([area,u,v,major])=>[areas[area],u,v,major])}
}

// Every word typed must start a word of the name, another spelling, the kind or the address.
// Better matches first: the whole name, then the words in the name, then what is more often looked for and nearer.
export function search(list,query,near,limit=40){
 const whole=plain(query),words=whole.split(' ').filter(Boolean).map(w=>SHORT[w]||w)
 if(!words.length)return []
 const full=' '+words.join(' '),found=[]
 next:for(const p of list){
  let score=p.n===full?100:p.n.startsWith(full)?20:0
  for(const w of words){
   const t=' '+w,here=p.n.includes(t)?10:p.k.includes(t)?8:p.a.includes(t)?7:p.l.includes(t)?4:0
   if(!here)continue next
   score+=here+(p.k.includes(t)?20:0)
  }
  score-=p.rank*5
  if(near)score-=min(30,hypot(p.x-near.x,p.z-near.z)/1000)*.5
  found.push([score,p])
 }
 return found.sort((a,b)=>b[0]-a[0]||a[1].name.length-b[1].name.length).slice(0,limit).map(f=>f[1])
}

// The named place a tap lands on, if any: not a street and not a whole area.
export function placeAt(list,x,z,reach=40){
 let best=null,far=reach
 for(const p of list){
  if(p.rank===1||p.rank===4)continue
  const d=hypot(p.x-x,p.z-z)
  if(d<far){far=d;best=p}
 }
 return best
}
