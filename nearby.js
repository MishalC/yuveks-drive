// Generate detailed traffic off the frame thread. Send one transferable mesh at a time.
import {carArrays} from './ny/car-models.js'
import {shape,models} from './photo/traffic-shapes.js'
const buffers=a=>Object.values(a).map(v=>v.buffer);let ready
self.onmessage=async({data:i})=>{
 if(i.models){ // first the models from Blender; whatever is not among them is made below
  ready=models('photo/traffic.bin').then(list=>{for(const [i,level,body,wheel] of list)postMessage({i,level,body,wheel},buffers(body));return new Set(list.map(([i])=>i))},()=>new Set)
  return
 }
 if(i.photo){ // the photo look asks for several detail levels, with glass as a separate piece
  if(ready&&(await ready).has(i.i))return postMessage({done:true})
  const body=shape(i.i,i.level),glass=i.level<2?shape(i.i,i.level,'glass'):null
  return postMessage({...i,body,glass},[body,glass].flatMap(a=>a?Object.values(a).map(v=>v.buffer):[]))
 }
 const {position,normal,tint,finish,index}=carArrays(['sedan','suv','minivan','van','bus'][i],2,'whole')
 const colors=new Uint8Array(tint.length/4*3)
 const hex=[0xece9dc,0x16768c,0xeab539,0x932c20,0xbc2825][i]
 for(let j=0;j<tint.length;j+=4)for(let k=0;k<3;k++){
  const srgb=(tint[j+3]?(hex>>(16-k*8))&255:tint[j+k])/255
  colors[j/4*3+k]=Math.round(255*(srgb<=.04045?srgb/12.92:((srgb+.055)/1.055)**2.4))
 }
 postMessage({i,position,normal,colors,finish,index},[position.buffer,normal.buffer,colors.buffer,finish.buffer,index.buffer])
}
