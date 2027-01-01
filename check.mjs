import fs from 'node:fs'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
let atlas=JSON.parse(fs.readFileSync('docs/atlas.json'))
let ranges=JSON.parse(fs.readFileSync("docs/map/ranges.json"));let max=0,min=1e9,total=0
for(let k of atlas.keys){let [n,start,len]=ranges[k],b=fs.readFileSync('docs/map/area'+n+'.dat').subarray(start,start+len);total+=b.length;assert.ok(JSON.parse(gunzipSync(b)).length)}
globalThis.self={}
let bytes=0,count=0,answer
globalThis.fetch=async (path,opt)=>{let b=fs.readFileSync('docs/'+path);if(!opt)return new Response(b);let [u,v]=opt.headers.Range.slice(6).split('-').map(Number);b=b.subarray(u,v+1);bytes+=b.length;count++;return new Response(b,{status:206})}
self.postMessage=v=>{answer=v}
for(let [name,u,w,a,street] of atlas.starts){
 await import('./stream.js?'+encodeURIComponent(name))
 bytes=count=0
 let x=u-2.35*Math.cos(a),z=w+2.35*Math.sin(a)
 let cx=Math.floor(x/160),cz=Math.floor(z/160)
 await self.onmessage({data:{cx,cz,keep:[],keys:atlas.keys}})
 assert.ok(!answer.error,answer.error)
 assert.equal(answer.cells.length,25)
 let roads=answer.cells.flatMap(q=>q.items).filter(t=>t.k=='r')
 let distance=Math.min(...roads.map(t=>{let f=Math.min(t.d,Math.max(0,(x-t.x)*Math.sin(t.a)+(z-t.z)*Math.cos(t.a)));return Math.hypot(x-t.x-Math.sin(t.a)*f,z-t.z-Math.cos(t.a)*f)-t.w/2}))
 assert.ok(distance<0,name+' spawn')
 min=Math.min(min,bytes);max=Math.max(max,bytes)
 console.log(name,count,bytes,roads.length)
 await self.onmessage({data:{cx:cx+1,cz,keep:answer.cells.map(q=>q.key)}})
 assert.equal(answer.cells.length,5)
}
console.log({total,min,max})
for(let k of ['kia','alto','bike','tuk']){
 let b=fs.readFileSync('docs/'+k+'.glb')
 let {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 let bounds=new Box3().setFromObject(scene)
 console.log(k,bounds.getSize(new Vector3()).toArray(),bounds.min.y)
}
