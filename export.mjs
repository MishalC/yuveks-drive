import {carArrays} from './ny/car-models.js'
import fs from 'node:fs'
for(let k of ['suv','minivan']){
 let a=carArrays(k,2,'whole')
 fs.writeFileSync('../'+k+'.json',JSON.stringify(a,(key,value)=>ArrayBuffer.isView(value)?[...value]:value))
}
