// Boundary walls, railings and gates. The map does not hold them, so they come from rules: only along a plot that has a mapped
// building, and only where that building stands back from the road. Empty plots stay open.
// Everything solid is written into the cell's own mesh. Railings are boxes, because their gaps have to show what is behind.
import {hex,GROUND,SKIN,plane,crate,panel} from './pen.js'
const {hypot,sin,abs,min,max,floor,round,ceil}=Math
const PLASTER=0,BLOCK=1,STONE=2,SHEETS=3,TWO=4,BRICK=5,BARS=6
// What people build, by place. Each number is a weight.
const KINDS={
 grand:[STONE,46,PLASTER,30,BARS,24],leafy:[PLASTER,66,TWO,10,BARS,18,STONE,6],town:[PLASTER,44,TWO,16,BARS,22,BLOCK,10,SHEETS,8],
 yard:[SHEETS,46,BLOCK,28,PLASTER,20,BRICK,6],home:[PLASTER,50,TWO,13,BLOCK,15,BARS,10,SHEETS,6,BRICK,6]}

export function createFences({near,occupied,street,rails,verge,inPark,large,paints,tools}){
 const claims=new Map(),key=(i,j)=>i*100003+j,{rnd,pick,odds}=tools
 // No wall stands on a railway track.
 const tracked=(list,x,z)=>list.some(t=>{const f=min(t.d,max(0,(x-t.x)*sin(t.a)+(z-t.z)*Math.cos(t.a)));return hypot(x-t.x-sin(t.a)*f,z-t.z-Math.cos(t.a)*f)<2.1})
 // One run of wall along the road in front of one side of a building.
 function run(h,f,X,Z,cell,kind,look){
  const big=h.size>500,R=f.R,o=R.w/2+verge(R.w)+.1+(kind===STONE?.5:0),mx=(f.A[0]+f.B[0])/2,mz=(f.A[1]+f.B[1])/2,dx=(R.u-R.x)/R.d,dz=(R.v-R.z)/R.d,flip=dx*f.ux+dz*f.uz<0?-1:1,ux=dx*flip,uz=dz*flip
  for(let t=3;t<f.gap-2;t+=4)if(occupied(mx+f.nx*t,mz+f.nz*t,h))return // another building stands between this one and the road
  const half=min(46,f.L/2+(big?7+rnd()*9:2.5+rnd()*3.5)),N=ceil(half*2/2),at=f.gap>4.4?floor(N*(.25+rnd()*.5)):-9,wide=2,line=[],{tall,tint,cope,metal,age}=look
  const reach=half+f.gap+4,close=[];for(const list of [cell.parks,large])for(const g of list)if(mx>g.x0-reach&&mx<g.x1+reach&&mz>g.z0-reach&&mz<g.z1+reach)close.push(g)
  const lines=(rails?.()||[]).filter(t=>abs((t.x+t.u)/2-mx)<reach+45&&abs((t.z+t.v)/2-mz)<reach+45)
  for(let i=0;i<=N;i++){
   const t=-half+i*half*2/N,x=mx+ux*t,z=mz+uz*t;let p=null;const s=((x-R.x)*(R.u-R.x)+(z-R.z)*(R.v-R.z))/(R.d*R.d),k=s>=0&&s<=1?{R,X:R.x+s*(R.u-R.x),Z:R.z+s*(R.v-R.z)}:near(x+f.nx*(f.gap-3),z+f.nz*(f.gap-3)) // on the road's own straight piece no search is needed
   if(k.R&&abs(sin(k.R.a-R.a))<.5){const a=x-k.X,b=z-k.Z,d=hypot(a,b)||1,q=[k.X+a/d*o,k.Z+b/d*o],id=key(round(q[0]/1.7),round(q[1]/1.7)),own=claims.get(id);let n
    if((own===undefined||own===h)&&!occupied(q[0],q[1],null)&&!occupied(q[0]-f.nx*3.5,q[1]-f.nz*3.5,h)&&!(abs(t)>f.L/2+1&&occupied(q[0]-f.nx*7,q[1]-f.nz*7,h))&&(n=near(q[0],q[1])).best>=verge(n.R?.w??R.w)-.25&&!street?.covers(q[0],q[1])&&!(close.length&&inPark(q[0],q[1],1,[close]))&&!(lines.length&&tracked(lines,q[0],q[1]))){claims.set(id,h);cell.claims.push(id);p=q}}
   line.push(p)
  }
  // Where the wall ends it turns in towards the house, so it never stands about like a screen.
  const turn=min(f.gap-1.2,big?16:7),ends=turn>1.6&&kind!==BARS?[line.findIndex(Boolean),N-[...line].reverse().findIndex(Boolean)]:[];if(ends[0]>=0&&ends[1]-ends[0]>1)for(const i of ends){
   const a=line[i],q=[a[0]-f.nx*turn,a[1]-f.nz*turn],m=[(a[0]+q[0])/2,(a[1]+q[1])/2];if(occupied(q[0],q[1],null)||occupied(m[0],m[1],null)||near(m[0],m[1]).best<1.5||near(q[0],q[1]).best<1.5||lines.length&&[0,.2,.4,.6,.8,1].some(t=>tracked(lines,a[0]+(q[0]-a[0])*t,a[1]+(q[1]-a[1])*t)))continue
   panel(SKIN.fence,tint,h.S,age,kind,m[0]-X,m[1]-Z,f.nx,f.nz,turn,kind===SHEETS?.04:.16,tall);if(kind!==SHEETS)crate(SKIN.plain,cope,h.S,age,m[0]-X,m[1]-Z,f.nx,f.nz,turn,.26,tall,tall+.075)
  }
  for(let i=0;i<N;){
   const a=line[i];if(!a){i++;continue}
   const g=i===at&&line.slice(i,i+wide+1).every(Boolean)&&i+wide<=N;let j=g?i+wide:i+1;if(!line[j]){i=j;continue}
   if(!g)while(j<N&&j!==at&&line[j+1]&&abs((line[j][0]-a[0])*(line[j+1][1]-a[1])-(line[j][1]-a[1])*(line[j+1][0]-a[0]))<.12)j++
   const b=line[j],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.6||l>60){i=j;continue}
   const vx=(b[0]-a[0])/l,vz=(b[1]-a[1])/l,x=(a[0]+b[0])/2-X,z=(a[1]+b[1])/2-Z,s1=vx*f.nz-vz*f.nx,wall=kind===BARS?PLASTER:kind,S=h.S
   // The side that faces the road, as the boxes need it: along x the wall, out towards the road.
   const side=s1>0?-1:1,bars=(len,c,y,high,k)=>(h.rails??=[]).push({A:[a[0]+(side<0?0:vx*l),a[1]+(side<0?0:vz*l)],ux:-side*vx,uz:-side*vz,l:len,c,y,high,k})
   if(g){
    const d=p=>(p[0]-f.A[0])*f.nx+(p[1]-f.A[1])*f.nz,o=(p,t)=>[p[0]+f.nx*t,p[1]+f.nz*t],[e,w]=s1>0?[a,b]:[b,a];if(d(a)>.5&&d(b)>.5)tools.paved(h,o(e,.9),o(w,.9),o(w,-min(d(w),26)),o(e,-min(d(e),26)),X,Z)
    if(look.open)bars(l-.5,l/2,.06,min(tall+.1,1.9),metal);else panel(SKIN.gate,metal,S,age,0,x,z,vx,vz,l-.5,.05,min(tall+.1,1.95))
    for(const p of [a,b]){crate(SKIN.fence,tint,S,age,p[0]-X,p[1]-Z,vx,vz,.44,.44,-.1,tall+.28);crate(SKIN.plain,cope,S,age,p[0]-X,p[1]-Z,vx,vz,.58,.58,tall+.28,tall+.38)}
   }else if(kind===SHEETS){panel(SKIN.fence,tint,S,age,SHEETS,x,z,vx,vz,l,.04,tall);for(let t=.1;t<l;t+=2.35)crate(SKIN.cement,hex('#6d5a45'),S,age,a[0]+vx*t-X-vz*.07*side,a[1]+vz*t-Z+vx*.07*side,vx,vz,.09,.09,-.1,tall+.08)}
   else{
    const top=kind===BARS?.5:tall,thick=kind===STONE?.42:.16;panel(SKIN.fence,tint,S,age,wall,x,z,vx,vz,l,thick,top)
    if(kind===STONE)crate(SKIN.cement,tint,S,age,x,z,vx,vz,l,thick+.07,top,top+.17);else crate(SKIN.plain,cope,S,age,x,z,vx,vz,l+.04,thick+.1,top,top+.075)
    // Pillars stand a little proud of the wall, on the side people see.
    if(kind!==STONE&&kind!==BLOCK){const step_=max(1.8,l/max(1,round(l/3))),e=thick/2+.05;for(let t=0;t<=l+.1;t+=step_){const u=min(l-.13,max(.13,t)),px=a[0]+vx*u-X,pz=a[1]+vz*u-Z,nx=-vz*side*-1,nz=vx*side*-1,q=(s,o)=>[px+vx*s*.13+nx*o,pz+vz*s*.13+nz*o],H=kind===BARS?tall+.05:top,m=side>0?-1:1,A=q(-m,e),B=q(m,e),C=q(m,.02),D=q(-m,.02),up=(p,r)=>plane(SKIN.plain,tint,S,age,p[0],-.1,p[1],r[0],-.1,r[1],r[0],H,r[1],p[0],H,p[1]);up(A,B);up(B,C);up(D,A)}}
    if(kind===BARS)bars(l,l/2,top+.06,tall-top-.05,metal)
   }
   i=j
  }
 }
 return {
  claims,
  // Walls round one plot: along the road in front, and along a second road where the plot has one.
  around(h,X,Z,cell){
   h.rails=null;if(h.ground===GROUND.shops||h.ground===GROUND.arcade||h.kind==='shop'||h.kind==='office'&&h.front.gap<6)return
   const big=h.size>500,Z_=h.zone,limit=big?Z_==='garden'?62:42:h.kind==='shed'?26:16;if(h.kind==='house'&&rnd()<.1||h.kind==='hut'&&rnd()<.5)return
   const kind=odds(...KINDS[Z_==='garden'&&(big||h.kind==='public')?'grand':Z_==='garden'?'leafy':h.kind==='shed'||h.kind==='hut'?'yard':Z_==='fort'||Z_==='pettah'||big?'town':'home'].map((v,i)=>i&1?v/100:v))
   const look={tall:kind===STONE?1.75:kind===SHEETS?odds(1.9,.5,2.2,.5):kind===BARS?1.75:odds(1.45,.2,1.7,.4,1.95,.4),age:min(255,90+floor(rnd()*150)),metal:pick(paints.gate),open:rnd()<.42,...paints.wall(h,kind)}
   const roads=[];for(const f of [h.front,...h.faces]){if(!f.R||f.gap<2.4||f.gap>limit||f.hidden||f.L<3&&f!==h.front||roads.some(a=>abs(sin(a-f.R.a))<.6))continue;roads.push(f.R.a);run(h,f,X,Z,cell,kind,look);if(roads.length>1)break}
  },
  forget(c){for(const k of c.claims)claims.delete(k)}
 }
}
