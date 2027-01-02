// Shared by the buildings and the landmarks: paints, wall patterns, and the arrays that flat pieces are written into.
import * as T from 'three'
const {hypot,min,max,round}=Math

// Packed colours. The shader squares them, which is close enough to sRGB.
export const hex=h=>{const v=parseInt(h.slice(1),16);return v>>16|(v>>8&255)<<8|(v&255)<<16},list=s=>s.split(' ').map(c=>hex('#'+c))
export const PAINT={
 shop:list('d9c596 c9b184 e2d6bd d8b58a b7c6bd a9bfc4 e0cfae cf9f7e c8cdb0 e4dccb d6a98c b9c4d0 dfd2a2 cabfae'),
 bright:list('d3b673 8fb0a8 c9966f a6b58a cc9c94 8ba5b8 d8c27f b7a6b4 bd8163'),
 house:list('e6dfcd ece7da e3d6b6 dccdaf e8d9c4 d9d9cc d6c6a8 e0d0b4 cfd6c6 dfc7ae e9e3d3 d3cbb9 e5cfa4 c9d2d2'),
 pale:list('e9e5da e2ddd0 eeeae0 dcd8cc e5dcc6 d9d6cd'),stone:list('d8cdb6 cfc4ae e1d9c6 c8bda6 d5cbb9'),
 brick:list('9a5440 a25c46'),bare:list('a5a096 aba69b 9b968c b0aa9d'),
 trim:list('f0ebdf e8e1d0 b9a68a 8d5d45 7f8b8c a98c6a 6d7a70 efe9dc f1ede2'),
 clay:list('a65c41 9a5138 b06a4a 8c4b37 a8644a'),tin:list('9ba3a4 8f9899 7d8b86 5f7d6e 6c87a0 96564a a9a59a 848a8a'),fibre:list('a7a59c 9c9a92 b0aea4'),
 glass:list('9fb4bd 8fa9a8 a7b2b8 8b9fb0 b0b8b4'),tank:list('25282b 1f2224 2d5f94 2b2e31'),gate:list('3a4a4c 6b3f2c 2f3b46 7a7f7e 40503f 54504a')
}
export const WALL={none:0,window:1,balcony:2,loggia:3,strip:4,curtain:5,arch:6,corridor:7},GROUND={same:0,shops:1,lobby:2,house:3,open:4,shutters:5,arcade:6}
export const SKIN={clay:16,tin:17,fibre:18,deck:19,plain:20,fence:21,gate:22,tank:23,cement:24,paving:25},MARK={grille:4,surround:8,sparse:16,ledge:32,patch:64,dado:128}
export const BOX={plaster:0,cooler:1,bars:2,sign:3,awning:4,metal:5,glass:6,crate:7,tin:8,blade:9}

// ---- One shared set of arrays collects a cell, then is cut to length.
const CAP=120000,pos=new Float32Array(CAP*3),span=new Float32Array(CAP*4),turnOf=new Uint32Array(CAP),pack=new Uint32Array(CAP*5)
const reachOf=new Uint8Array(CAP/4) // 0 always drawn, 1 only near the car, 2 only far away
let n=0,sReach=0,sNormal=0,sGrid=0,sOpen=0,sLook=0,sTint=0,sTrim=0
export const bytes=(a,b,c,d)=>(a&255|(b&255)<<8|(c&255)<<16|(d&255)<<24)>>>0,near5=v=>min(255,max(0,round(v*20))),facing=(x,y,z)=>{sNormal=bytes(round(x*127),round(y*127),round(z*127),0)}
export function put(x,y,z,a,b,c,d){
 const p=n*3,q=n*4,k=n*5;pos[p]=x;pos[p+1]=y;pos[p+2]=z;span[q]=a;span[q+1]=b;span[q+2]=c;span[q+3]=d
 turnOf[n]=sNormal;pack[k]=sGrid;pack[k+1]=sOpen;pack[k+2]=sLook;pack[k+3]=sTint;pack[k+4]=sTrim;if(!(n&3))reachOf[n>>2]=sReach;n++
}
export const only=k=>{sReach=k}
// Plain surface. Corners run anticlockwise seen from the front. a to b is the lower edge.
export function plane(kind,tint,seed,age,ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz){
 let ux=bx-ax,uy=by-ay,uz=bz-az,vx=dx-ax,vy=dy-ay,vz=dz-az,l=hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l
 if(hypot(vx,vy,vz)<.01){vx=cx-ax;vy=cy-ay;vz=cz-az}
 let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,m=hypot(nx,ny,nz)||1;nx/=m;ny/=m;nz/=m
 const wx=ny*uz-nz*uy,wy=nz*ux-nx*uz,wz=nx*uy-ny*ux,S=(x,y,z)=>(x-ax)*ux+(y-ay)*uy+(z-az)*uz,R=(x,y,z)=>(x-ax)*wx+(y-ay)*wy+(z-az)*wz,t=max(R(cx,cy,cz),R(dx,dy,dz))
 facing(nx,ny,nz);sGrid=bytes(0,0,kind,0);sOpen=0;sLook=bytes(seed,0,age,0);sTint=tint;sTrim=0
 put(ax,ay,az,0,0,l,t);put(bx,by,bz,l,0,l,t);put(cx,cy,cz,S(cx,cy,cz),R(cx,cy,cz),l,t);put(dx,dy,dz,S(dx,dy,dz),R(dx,dy,dz),l,t)
}
// An upright box without a base. ux,uz runs along its length w, and its depth d is centred on x,z.
export function crate(kind,tint,seed,age,x,z,ux,uz,w,d,y,Y,under){
 const a=ux*w/2,b=uz*w/2,c=-uz*d/2,e=ux*d/2,A=[x-a+c,z-b+e],B=[x+a+c,z+b+e],C=[x+a-c,z+b-e],D=[x-a-c,z-b-e]
 for(const [p,q] of [[A,B],[B,C],[C,D],[D,A]])plane(kind,tint,seed,age,p[0],y,p[1],q[0],y,q[1],q[0],Y,q[1],p[0],Y,p[1])
 plane(kind,tint,seed,age,A[0],Y,A[1],B[0],Y,B[1],C[0],Y,C[1],D[0],Y,D[1]);if(under)plane(kind,tint,seed,age,D[0],y,D[1],C[0],y,C[1],B[0],y,B[1],A[0],y,A[1])
}
// One face of a building: two triangles that carry its window pattern. G is the height of the first floor slab.
export function wallFace(ax,az,bx,bz,foot,top,nx,nz,L,H,G,grid,open,look,tint,trim){
 facing(nx,0,nz);sGrid=grid;sOpen=open;sLook=look;sTint=tint>>>0;sTrim=trim>>>0
 put(ax,foot,az,0,L,H,G);put(bx,foot,bz,L,L,H,G);put(bx,top,bz,L,L,H,G);put(ax,top,az,0,L,H,G)
}
// An upright sheet seen from both sides, such as a garden wall or a gate.
export function panel(kind,tint,S,age,block,x,z,ux,uz,l,thick,tall){
 const post=max(1.8,l/max(1,round(l/3)))
 for(const s of [1,-1]){const a=ux*s,b=uz*s,nx=-b,nz=a;facing(nx,0,nz);sGrid=bytes(0,0,kind,0);sOpen=0;sLook=bytes(S,block,age,0);sTint=tint;sTrim=0;const g=kind===SKIN.gate?l:post,A=[x-a*l/2+nx*thick/2,z-b*l/2+nz*thick/2],B=[x+a*l/2+nx*thick/2,z+b*l/2+nz*thick/2],y=kind===SKIN.gate?.08:-.12;put(A[0],y,A[1],0,0,g,tall);put(B[0],y,B[1],l,0,g,tall);put(B[0],tall,B[1],l,0,g,tall);put(A[0],tall,A[1],0,0,g,tall)}
}
// A curved surface from a grid of points. at(i,j) gives x,y,z and the outward normal.
export function sheet(kind,tint,seed,age,across,up,at){
 for(let j=0;j<up;j++)for(let i=0;i<across;i++)for(const [a,b] of [[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){const [x,y,z,nx,ny,nz]=at(a/across,b/up);facing(nx,ny,nz);sGrid=bytes(0,0,kind,0);sOpen=0;sLook=bytes(seed,0,age,0);sTint=tint;sTrim=0;put(x,y,z,x+z,y,1,99)}
}
export const written=()=>n,full=()=>n>CAP-2500,clear=()=>{n=0}
// The order of drawing: pieces only seen near the car first, then the rest, then stand-ins used far away. Anything thinner than 28 cm counts as near only.
function sorted(v){
 const count=v/4,I=v<=65532?new Uint16Array(count*6):new Uint32Array(count*6),e=(a,b)=>hypot(pos[a*3]-pos[b*3],pos[a*3+1]-pos[b*3+1],pos[a*3+2]-pos[b*3+2]),at=[0,0,0];let k=0
 for(let q=0;q<count;q++)if(!reachOf[q]){const a=q*4;if(min(max(e(a,a+1),e(a+3,a+2)),max(e(a+1,a+2),e(a,a+3)))<.28)reachOf[q]=1}
 for(const r of [1,0,2]){for(let q=0;q<count;q++)if(reachOf[q]===r){const a=q*4;I[k++]=a;I[k++]=a+1;I[k++]=a+2;I[k++]=a;I[k++]=a+2;I[k++]=a+3}at[r]=k}
 return [I,at[1],at[0]]
}
// Cuts what has been written so far to length and hands it over as one shape.
export function cut(){
 const g=new T.BufferGeometry(),v=n,P=pos.slice(0,v*3);let x0=1e9,x1=-1e9,y1=0,z0=1e9,z1=-1e9;for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
 const bits=new T.InterleavedBuffer(new Uint8Array(pack.slice(0,v*5).buffer),20)
 const [I,near,all]=sorted(v);g.setIndex(new T.BufferAttribute(I,1));g.userData.near=[0,all];g.userData.far=[near,I.length-near];g.setDrawRange(0,all);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(turnOf.slice(0,v).buffer),4,true));g.setAttribute('span',new T.BufferAttribute(span.slice(0,v*4),4))
 for(const [i,k] of ['grid','open','look','tint','trim'].entries())g.setAttribute(k,new T.InterleavedBufferAttribute(bits,4,i*4,i>2))
 g.boundingBox=new T.Box3(new T.Vector3(x0,-.2,z0),new T.Vector3(x1,y1,z1));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 return g
}
