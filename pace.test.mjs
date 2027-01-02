import assert from 'node:assert/strict';import {createPace} from './photo/pace.js'
// speed(scale, second) gives the frame rate a device reaches.
function play(speed,seconds,{scale=1,floor=.64,busy}={}){let now=scale,soft=0;const p=createPace({scale,floor,set:k=>{now=k},busy});const seen=[];for(let t=0;t<seconds;t++){p.tick(Math.round(speed(now,t)));seen.push(now);if(now<scale-.01)soft++}return {now,soft,seen}}
const capped=play(()=>30,600);assert(capped.soft<30,'held at 30 by the browser: soft for '+capped.soft+' of 600 s');assert.equal(capped.now,1)
const pixels=play(k=>Math.min(60,40/(k*k)),60);assert(pixels.now>.75&&pixels.now<.9,'a slow graphics chip settles where it reaches the rate: '+pixels.now)
const processor=play(()=>48,300);assert(processor.soft<20,'a slow processor keeps the sharp picture')
const fine=play(()=>60,60,{scale:.75,floor:.6});assert.equal(fine.now,1,'a fast device rises to full sharpness')
const weak=play(k=>Math.min(60,15/(k*k)),60);assert.equal(weak.now,.64,'never softer than the floor')
const passing=play((k,t)=>t>10&&t<14?35:60,80);assert.equal(passing.now,1,'a short hitch leaves the picture sharp')
console.log('pace fine')
