// A vehicle for a distance: points closer together than a few centimetres become one. It uses the same points, only fewer triangles.
import * as T from 'three'
export function thin(g,cell=.05){
 const {position:p,normal:n,finish:f}=g.attributes,at=g.index.array,first=new Map(),to=new Uint32Array(p.count),out=[]
 for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)/cell)+','+Math.round(p.getY(i)/cell)+','+Math.round(p.getZ(i)/cell)+','+(n.getY(i)>.5?1:0)+(f?Math.round(f.getZ(i)*15):'');if(!first.has(k))first.set(k,i);to[i]=first.get(k)}
 const seen=new Set();for(let i=0;i<at.length;i+=3){const a=to[at[i]],b=to[at[i+1]],c=to[at[i+2]];if(a===b||b===c||a===c)continue;const k=a<b&&a<c?a+','+b+','+c:b<c?b+','+c+','+a:c+','+a+','+b;if(!seen.has(k)){seen.add(k);out.push(a,b,c)}}
 const o=new T.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(new T.BufferAttribute(new (p.count>65535?Uint32Array:Uint16Array)(out),1));o.boundingSphere=g.boundingSphere;return o
}
