// Chrome and Edge on Windows draw through Direct3D 11. There, writing to a vertex buffer that the graphics chip may still be reading
// makes the processor wait for the chip, every frame: about 10 ms on an Intel Iris Xe. So each changing buffer gets a few copies,
// and every write goes to the copy that was used longest ago. Three.js notices nothing: it still sees one buffer.
// Writes start at the first entry (see send.js). Any other write sends the whole list, because the older copies miss the last changes.
export function ringBuffers(gl,copies=4){
 const raw={};for(const k of ['bindBuffer','bufferData','bufferSubData','vertexAttribPointer','vertexAttribIPointer','bindVertexArray','deleteBuffer','deleteVertexArray'])raw[k]=gl[k].bind(gl)
 const AB=gl.ARRAY_BUFFER,rings=new WeakMap(),slots=new WeakMap(),none={};let bound=null,vao=null // the buffer three.js thinks is bound, and the vertex array
 const now=q=>q.list[q.at],drop=(v,i)=>{const s=slots.get(v||none),q=s?.get(i);if(q){const u=q.users.get(v);u?.delete(i);if(u&&!u.size)q.users.delete(v);s.delete(i)}}
 gl.bindBuffer=(type,b)=>{if(type!==AB)return raw.bindBuffer(type,b);bound=b;const q=b&&rings.get(b);raw.bindBuffer(AB,q?now(q):b)}
 gl.bufferData=(type,data,usage,...x)=>{raw.bufferData(type,data,usage,...x);if(type===AB&&bound&&usage===gl.DYNAMIC_DRAW&&data?.byteLength&&!rings.has(bound))rings.set(bound,{list:[bound],at:0,usage,users:new Map()})}
 const point=name=>(i,...a)=>{raw[name](i,...a);drop(vao,i);const q=bound&&rings.get(bound);if(!q)return;let u=q.users.get(vao);if(!u)q.users.set(vao,u=new Map());u.set(i,[name,a]);let s=slots.get(vao||none);if(!s)slots.set(vao||none,s=new Map());s.set(i,q)}
 gl.vertexAttribPointer=point('vertexAttribPointer');gl.vertexAttribIPointer=point('vertexAttribIPointer')
 gl.bindVertexArray=v=>{vao=v;raw.bindVertexArray(v)}
 gl.bufferSubData=(type,offset,data,...x)=>{
  const q=type===AB&&bound&&rings.get(bound);if(!q)return raw.bufferSubData(type,offset,data,...x)
  const next=(q.at+1)%copies;if(next===q.list.length){const b=gl.createBuffer();q.list.push(b);raw.bindBuffer(AB,b);raw.bufferData(AB,data,q.usage)}
  else{raw.bindBuffer(AB,q.list[next]);if(offset)raw.bufferSubData(AB,0,data);else raw.bufferSubData(AB,0,data,...x)}
  q.at=next
  for(const [v,u] of q.users){if(v!==vao)raw.bindVertexArray(v);for(const [i,[name,a]] of u)raw[name](i,...a);if(v!==vao)raw.bindVertexArray(vao)}
 }
 gl.deleteBuffer=b=>{const q=b&&rings.get(b);if(q){for(const o of q.list)if(o!==b)raw.deleteBuffer(o);rings.delete(b)}raw.deleteBuffer(b)}
 gl.deleteVertexArray=v=>{const s=slots.get(v);if(s){for(const q of s.values())q.users.delete(v);slots.delete(v)}raw.deleteVertexArray(v)}
}
export const onDirect3D=gl=>{const e=gl.getExtension('WEBGL_debug_renderer_info');return /Direct3D ?11/i.test(String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)))}
