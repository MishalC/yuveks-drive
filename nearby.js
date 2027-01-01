// Generate detailed traffic off the frame thread. Send one transferable mesh at a time.
import {carArrays} from './ny/car-models.js'
self.onmessage=({data:i})=>{
 const {position,normal,tint,index}=carArrays(['sedan','suv','minivan','van','bus'][i],2,'whole')
 const colors=new Uint8Array(tint.length/4*3)
 const hex=[0xece9dc,0x16768c,0xeab539,0x932c20,0xbc2825][i]
 for(let j=0;j<tint.length;j+=4)for(let k=0;k<3;k++){
  const srgb=(tint[j+3]?(hex>>(16-k*8))&255:tint[j+k])/255
  colors[j/4*3+k]=Math.round(255*(srgb<=.04045?srgb/12.92:((srgb+.055)/1.055)**2.4))
 }
 postMessage({i,position,normal,colors,index},[position.buffer,normal.buffer,colors.buffer,index.buffer])
}
