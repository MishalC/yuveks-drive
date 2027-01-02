import RBush from 'rbush'
import QuickLRU from 'quick-lru'
import PQueue from 'p-queue'
import {gunzipSync,strFromU8} from 'fflate'
import {cut} from './photo/levels.js'
import {setBack} from './photo/setback.js'
const tiles=new QuickLRU({maxSize:6}),queue=new PQueue({concurrency:2}),busy=new Map()
let atlas,more,tall,lifts,bytes=0,downloads=0
const ranges=fetch('map/ranges.json').then(r=>r.json())
const bundles=new QuickLRU({maxSize:6})
async function readSection([n,start,length],name){
 n=name+n
 let url='map/'+n+'.dat'
 if(bundles.has(n))return bundles.get(n).subarray(start,start+length)
 let res=await fetch(url,{headers:{Range:'bytes='+start+'-'+(start+length-1)}})
 if(!res.ok)throw Error('Map section unavailable')
 let buf=new Uint8Array(await res.arrayBuffer());bytes+=buf.length;downloads++
 if(res.status===206)return buf
 bundles.set(n,buf);return buf.subarray(start,start+length)
}
function tile(k){
 if(tiles.has(k))return tiles.get(k)
 if(!busy.has(k))busy.set(k,queue.add(async()=>{
  // Real buildings missing from the map come from their own files. Without them the street still works.
  let extra=(await more)?.[k],high=(await tall)?.[k],[data,add,half]=await Promise.all([ranges.then(r=>readSection(r[k],'area')),extra&&readSection(extra,'more').catch(()=>null),high&&readSection(high,'tall').then(gunzipSync).catch(()=>null)]),nth=0
  let parse=d=>JSON.parse(strFromU8(gunzipSync(d))),rows=parse(data),tree=new RBush(),items=[],lines=[],up=await lifts
  if(add)rows=rows.concat(parse(add))
  for(let [id,k,p,n='',type,one] of rows){
   if(k=='r'||k=='t'){
    let w=n=='Marine Drive'?15:n=='Galle Road'?14:['primary','trunk','motorway'].includes(type)?12:type=='secondary'?10:type=='tertiary'?9:type=='service'?5.2:6.7
    // Raised roads come in short pieces that know their height. Only the photo look asks for them.
    if(up&&k=='r'){for(let t of cut({k,w,n,one,id,type},p,up[id])){items.push({minX:(t.x+t.u)/2,minY:(t.z+t.v)/2,id:id+'.'+t.i,t});if(t.h0===undefined)lines.push({minX:Math.min(t.x,t.u),minY:Math.min(t.z,t.v),maxX:Math.max(t.x,t.u),maxY:Math.max(t.z,t.v),t})}continue}
    for(let i=1;i<p.length;i++){
     let [x,z]=p[i-1],[u,v]=p[i],a=Math.atan2(u-x,v-z),d=Math.hypot(u-x,v-z)
     if(d>.05)items.push({minX:(x+u)/2,minY:(z+v)/2,id:id+'.'+i,t:{k,x,z,u,v,a,d,w,n,one,id,i}})
    }
   }else{
    let [minX,minY]=p[0],high=k=='b'&&half?half[nth++]:0,fit=k=='b'&&up?.b?.[id]
    // A house that a raised road would run through: gone, lower, or cut back to the edge of the road.
    if(fit===0)continue;if(fit?.length===1)n=fit[0]+'';else if(fit)p=Array.from({length:fit.length/2},(_,i)=>[fit[i*2],fit[i*2+1]])
    items.push({minX,minY,id,t:{id,k,p,n,tall:high}}) // tall: measured height in half metres, 0 where unknown
   }
  }
  for(let it of items){it.maxX=it.minX;it.maxY=it.minY}
  tree.load(items);if(up)tree.streets=new RBush().load(lines);tiles.set(k,tree);return tree
 }).finally(()=>busy.delete(k)))
 return busy.get(k)
}
// Keeps a building off the streets, those of the next map tile included. The result stays with the building.
function clearOf(t,trees){
 if(t.clear)return !t.gone
 t.clear=true;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,z] of t.p){a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);d=Math.max(d,z)}
 const at=(x,z,X,Z)=>trees.flatMap(q=>q.streets?q.streets.search({minX:x,minY:z,maxX:X,maxY:Z}).map(q=>q.t):[]),near=at(a-7.6,b-7.6,c+7.6,d+7.6);if(!near.length)return true
 const p=setBack(t.p,near,(s,last)=>{const x=last?s.u:s.x,z=last?s.v:s.z;return !at(x-.1,z-.1,x+.1,z+.1).some(q=>q.id+'.'+q.i!==s.id+'.'+s.i)})
 if(!p){t.gone=true;return false}
 if(p!==t.p)t.p=p
 return true
}
self.onmessage=async({data:{cx,cz,keep,keys,full}})=>{
 try{
 if(keys){atlas=new Set(keys);more=full?fetch('map/more.json').then(r=>r.json()).catch(()=>null):null;tall=full?fetch('map/tall.json').then(r=>r.json()).catch(()=>null):null;lifts=full?fetch('map/raised.json').then(r=>r.json()).catch(()=>({})):null}
 let req=[]
 for(let i=Math.floor((cx-2)*.16);i<=Math.floor((cx+3)*.16);i++)for(let j=Math.floor((cz-2)*.16);j<=Math.floor((cz+3)*.16);j++){let key=i+'_'+j;if(atlas.has(key))req.push(tile(key))}
 let trees=await Promise.all(req),cells=[]
 for(let i=cx-2;i<=cx+2;i++)for(let j=cz-2;j<=cz+2;j++){
 let key=i+':'+j
 if(keep.includes(key))continue
 let rows=new Map()
 for(let tree of trees)for(let it of tree.search({minX:i*160,minY:j*160,maxX:(i+1)*160,maxY:(j+1)*160})){
 if(Math.floor(it.minX/160)==i&&Math.floor(it.minY/160)==j&&(it.t.k!='b'||!tree.streets||it.t.p.length<3||clearOf(it.t,trees)))rows.set(it.id,it.t)}
 cells.push({key,i,j,items:[...rows.values()]})
 }
 self.postMessage({cx,cz,cells,downloads,bytes})
 }catch(err){self.postMessage({error:err.message})}
}
