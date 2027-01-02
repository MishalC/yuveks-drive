// The mini map, the full trip map and the directions while driving. main.js calls in through a few hooks.
import {turnWords,distanceWords} from './route.js'
import {createPicker,field} from './picker.js'
import {decodePlaces,search,detail,placeAt,suburbOf,addressLine} from './places.js'
const $=s=>document.querySelector(s),{sin,cos,abs,min,max,hypot,atan2,PI,floor,round}=Math
export const MINI={w:480,h:315,car:.68}
const GOLD='#ffd047',LAND='#26343f',SEA='#14607f',PARK='#2c5440',RAIL='#b9a88f'
const TOUCH=matchMedia('(pointer:coarse),(max-width:900px)')
// Where the old drawing without WebGL puts the mini map on its one canvas.
export const miniBox=(W,H)=>{const w=TOUCH.matches?H<500?168:180:300,h=w*MINI.h/MINI.w;return TOUCH.matches?[26,H<500?116:122,w,h]:[30,H-34-h,w,h]}

export function createNav({ready,atlas,slow=()=>false}){
 let game=null,open=false,from=null,to=null,picking=0,plan=null,trip=null,pending=null,ticket=0,dirty=true
 // ---- the worker, started only when a map is opened or a route is wanted
 let worker,shapes=null,waiting=new Map(),serial=0
 function ask(type,data){
  if(!worker){
   worker=new Worker('routeworker.js')
   worker.onmessage=({data})=>{
    if(data.shapes){shapes=data.shapes;tiles=null;draw();return}
    const w=waiting.get(data.id);waiting.delete(data.id)
    if(w)data.error?w[1](Error(data.error)):w[0](data)
   }
   worker.onerror=()=>{for(const w of waiting.values())w[1](Error('Road network unavailable'));waiting.clear();worker=null}
  }
  return new Promise((a,b)=>{const id=++serial;waiting.set(id,[a,b]);worker.postMessage({id,type,...data})})
 }
 // ---- the sea and the lakes and parks too large for the streamed cells
 let wide=null,wideAsked=false
 function loadWide(){
  if(wideAsked)return;wideAsked=true
  Promise.all([fetch('photo/land.json').then(r=>r.json()),ready]).then(([land])=>{
   const sea=new Path2D(),water=new Path2D(),parks=new Path2D(),shore=atlas().shore,{from:top,step,x}=land.coast
   sea.moveTo(-30000,-27000)
   for(const h of Object.keys(shore).map(Number).sort((a,b)=>a-b))if(h*20<top)sea.lineTo(shore[h],h*20)
   x.forEach((u,i)=>sea.lineTo(u,top+i*step));sea.lineTo(-30000,top+(x.length-1)*step);sea.closePath()
   for(const [k,v] of land.areas){
    const path=k==='g'?parks:k==='s'?sea:water;let a=0,b=0
    for(let i=0;i<v.length;i+=2){a+=v[i];b+=v[i+1];i?path.lineTo(a/2,b/2):path.moveTo(a/2,b/2)}
    path.closePath()
   }
   wide={sea,water,parks};dirty=true;draw()
  }).catch(()=>{wideAsked=false})
 }
 function fillWide(c){if(!wide)return;c.fillStyle=PARK;c.fill(wide.parks);c.fillStyle=SEA;c.fill(wide.water);c.fill(wide.sea)}

 // ---- mini map
 let cached={},zoom=1
 function paths(roads,rails,parks){
  const byWidth=new Map(),rail=new Path2D(),green=new Path2D(),water=new Path2D()
  for(const t of roads){let p=byWidth.get(t.w);if(!p)byWidth.set(t.w,p=new Path2D());p.moveTo(t.x,t.z);p.lineTo(t.u,t.v)}
  for(const t of rails){rail.moveTo(t.x,t.z);rail.lineTo(t.u,t.v)}
  for(const a of parks){const p=a.k==='g'?green:water;a.p.forEach(([x,z],i)=>i?p.lineTo(x,z):p.moveTo(x,z));p.closePath()}
  return {roads,byWidth:[...byWidth].sort((a,b)=>a[0]-b[0]),rail,green,water}
 }
 // Everything that stays put is drawn north up into a square kept off screen. Each update only turns and shifts it,
 // and it is drawn again when the car nears its edge or the roads, the street or the route change.
 const SIDE=900,SHARP=1.15,layer=document.createElement('canvas'),under=layer.getContext('2d',{alpha:false})
 layer.width=layer.height=SIDE
 let drawn={}
 function still(x,z,R){
  const c=under;drawn={x,z,roads:cached.roads,street:cached.street,R,wide}
  c.setTransform(1,0,0,1,0,0);c.fillStyle=LAND;c.fillRect(0,0,SIDE,SIDE)
  c.setTransform(SHARP,0,0,SHARP,SIDE/2-x*SHARP,SIDE/2-z*SHARP)
  fillWide(c);c.fillStyle=PARK;c.fill(cached.green);c.fillStyle=SEA;c.fill(cached.water)
  c.lineCap='round';c.lineJoin='round'
  c.strokeStyle=RAIL;c.lineWidth=2.4;c.setLineDash([9,6]);c.stroke(cached.rail);c.setLineDash([])
  for(const [width,p] of cached.byWidth){c.strokeStyle=width>=12?'#e4e9ec':width>=9?'#bac6cc':'#7e8f99';c.lineWidth=max(width,width>=9?9:5);c.stroke(p)}
  if(R){c.strokeStyle='#14202c';c.lineWidth=14/SHARP;c.stroke(trip.path);c.strokeStyle=GOLD;c.lineWidth=9/SHARP;c.stroke(trip.path)}
  else if(cached.street){c.strokeStyle='#fff';c.lineWidth=4;c.stroke(cached.here)}
 }
 function mini(c,{x,z,yaw,v,roads,rails,parks,street}){
  loadWide();dirty=false
  if(cached.roads!==roads)cached=paths(roads,rails,parks)
  if(cached.street!==street){cached.street=street;const p=cached.here=new Path2D();if(street)for(const t of roads)if(t.n===street){p.moveTo(t.x,t.z);p.lineTo(t.u,t.v)}}
  // Zooms out a little with speed, never so far that the corners pass the streamed roads.
  zoom+=(1+.18*min(1,abs(v)/22)-zoom)*.25
  const {w,h}=MINI,k=SHARP/zoom,cy=h*MINI.car,R=trip?.route
  if(drawn.roads!==roads||drawn.street!==street||drawn.R!==R||drawn.wide!==wide||hypot(x-drawn.x,z-drawn.z)>55)still(x,z,R)
  c.setTransform(1,0,0,1,0,0);c.fillStyle=LAND;c.fillRect(0,0,w,h)
  c.translate(w/2,cy);c.rotate(yaw);c.scale(k/SHARP,k/SHARP);c.drawImage(layer,(drawn.x-x)*SHARP-SIDE/2,(drawn.z-z)*SHARP-SIDE/2)
  c.setTransform(1,0,0,1,0,0)
  // The way to a point: rotate it like the map, then keep it inside the frame.
  const onEdge=(dx,dz,pad)=>{const f=min(1,(w/2-pad)/(abs(dx)||1e-9),(dz<0?cy-pad:h-cy-pad)/(abs(dz)||1e-9));return [w/2+dx*f,cy+dz*f]}
  if(trip){
   const a=trip.to.x-x,b=trip.to.z-z,[px,py]=onEdge((a*cos(yaw)-b*sin(yaw))*k,(a*sin(yaw)+b*cos(yaw))*k,20)
   pin(c,px,py,GOLD,'B',13)
  }
  const [nx,ny]=onEdge(sin(yaw)*2000,-cos(yaw)*2000,17)
  c.fillStyle='#0d1c2d';c.beginPath();c.arc(nx,ny,13,0,7);c.fill();c.fillStyle='#fff';c.font='bold 17px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('N',nx,ny+1)
  c.fillStyle='#fff';c.strokeStyle='#13202e';c.lineWidth=5;c.beginPath();c.moveTo(w/2,cy-22);c.lineTo(w/2+15,cy+17);c.lineTo(w/2,cy+9);c.lineTo(w/2-15,cy+17);c.closePath();c.stroke();c.fill()
 }
 function pin(c,x,y,color,letter,r){
  c.fillStyle=color;c.strokeStyle='#13202e';c.lineWidth=r*.28;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke()
  c.fillStyle='#13202e';c.font='bold '+round(r*1.25)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(letter,x,y+r*.08)
 }

 // ---- following the route while driving
 const banner=document.createElement('div');banner.id='turn';banner.hidden=true;banner.setAttribute('role','status')
 banner.innerHTML='<svg viewBox="0 0 24 24"><path/></svg><div><strong></strong><small></small></div>';document.body.append(banner)
 const ARROWS={left:'M18 21V11H6M11 6L6 11L11 16',right:'M6 21V11H18M13 6L18 11L13 16','keep-left':'M14 21V14L7 7M7 13V7H13','keep-right':'M10 21V14L17 7M17 13V7H11',uturn:'M17 21V10A5 5 0 0 0 7 10V16M3 12L7 16L11 12',on:'M12 21V4M6 10L12 4L18 10',done:'M5 13L10 18L19 7'}
 let shown='',hideAt=0
 function say(icon,main,sub=''){
  const key=icon+main+sub;banner.hidden=false
  if(key===shown)return;shown=key
  banner.querySelector('path').setAttribute('d',ARROWS[icon]);banner.querySelector('strong').textContent=main;banner.querySelector('small').textContent=sub
 }
 function quiet(){banner.hidden=true;shown=''}
 function setTrip(route,dest){
  const path=new Path2D();for(let i=0;i<route.pts.length;i+=2)i?path.lineTo(route.pts[i],route.pts[i+1]):path.moveTo(route.pts[0],route.pts[1])
  trip={route,to:dest,path,i:0,far:0,off:0,busy:false,wait:0};dirty=true;hideAt=0
 }
 async function reroute(x,z,yaw){
  const t=trip;t.busy=true;say('on','Finding a new route')
  try{const {route}=await ask('route',{slow:slow(),from:{x,z,yaw},to:t.to});if(trip===t){if(route)setTrip(route,t.to);else{t.busy=false;t.wait=performance.now()+5000}}}
  catch{t.busy=false;t.wait=performance.now()+5000}
 }
 // Nearest segment of the route: close to where the car was last time, or anywhere if that is far off.
 // not: leaves out stretches on another level, such as the flyover above the car.
 function locate(R,x,z,start,end,not){
  const p=R.pts;let best=1e9,at=start,s=0
  for(let i=start;i<end;i++){
   const ax=p[i*2],az=p[i*2+1],dx=p[i*2+2]-ax,dz=p[i*2+3]-az,f=max(0,min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),d=hypot(x-ax-dx*f,z-az-dz*f)
   if(d<best&&!(not&&d<35&&not(ax+dx*f,az+dz*f,dx,dz))){best=d;at=i;s=R.dist[i]+(R.dist[i+1]-R.dist[i])*f}
  }
  return {d:best,i:at,s}
 }
 // road: in the new look, which roads lie on another level than the car, and the middle of the road it is on.
 function tick(x,z,yaw,v,road){
  const now=performance.now()
  if(!trip){if(hideAt&&now>hideAt){hideAt=0;quiet()}return}
  const R=trip.route,last=R.dist.length-1
  let at=locate(R,x,z,max(0,trip.i-8),min(last,trip.i+40),road?.apart)
  if(at.d>30)at=locate(R,x,z,0,last,road?.apart)
  const left=R.length-at.s
  if(hypot(x-trip.to.x,z-trip.to.z)<25||left<20&&at.d<30){say('done','You have arrived',trip.to.name);trip=null;dirty=true;hideAt=now+7000;return}
  if(trip.busy)return
  if(at.d<35){trip.i=at.i;trip.off=0;trip.far=max(trip.far,at.s)}else trip.off||=now
  // Left the route, or driving back along it.
  if(now>trip.wait&&(trip.off&&now-trip.off>1200||at.d<35&&at.s<trip.far-90)){reroute(...road?road.middle():[x,z],yaw);return}
  const turn=R.turns.find(t=>t.s>at.s+4),togo=distanceWords(left)+' to '+trip.to.name
  if(trip.off)say('on','Off the route',togo)
  else if(turn)say(turn.kind,turnWords(turn),'In '+distanceWords(turn.s-at.s)+' · '+togo)
  else say('on','Follow the road',togo)
 }

 // ---- the full map
 const box=document.createElement('div');box.id='tripmap';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','Trip map')
 box.innerHTML='<canvas></canvas><section><div class="tm-head"><h2>Trip map</h2><button id="tm-close" aria-label="Close map">×</button></div>'+
  '<div class="tm-field"><span>From</span></div><div class="tm-field"><span>To</span></div>'+
  '<div class="tm-tap"><span>Tap the map to set</span><button id="tm-set0">Start</button><button id="tm-set1">End</button></div>'+
  '<p id="tm-info" role="status"></p><div class="tm-row"><button id="tm-go">Start drive</button><button id="tm-clear">Clear</button></div></section>'+
  '<a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a>'
 document.body.append(box)
 const canvas=box.querySelector('canvas'),c=canvas.getContext('2d'),fromField=field('tm-from','From'),toField=field('tm-to','To'),info=box.querySelector('#tm-info'),go=box.querySelector('#tm-go')
 box.querySelectorAll('.tm-field').forEach((n,i)=>n.append(i?toField:fromField))
 const view={x:1500,z:0,k:.05};let tiles=null,frame=0
 const placeSpot=i=>{const [name,x,z]=atlas().starts[i];return {type:'place',i,x,z,name,addr:mainLine(i)}}
 const here=()=>{const [x,z,yaw]=game.state();return {type:'here',x,z,yaw,name:'where I am'}}
 function options(){
  if(from)fromField.set(from.type==='here'?'Where I am':from.name,from.addr)
  else fromField.set('Choose where to start')
  if(to)toField.set(to.name,to.addr)
  else toField.set('Tap the map, or search')
 }

 // ---- choosing a place. The address lines of the main places are read at once, the whole map only when first wanted.
 const picker=createPicker()
 let lines={},places=null,loading=null
 const linesReady=fetch('places-start.json').then(r=>r.json()).then(j=>{lines=j}).catch(()=>{})
 const mainLine=i=>{const [name,,,,road]=atlas().starts[i];return lines[name]||road}
 function loadPlaces(){
  return loading||=fetch('places.dat').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
   .then(b=>{places=decodePlaces(new Uint8Array(b));picker.refresh()})
   .catch(()=>{loading=null;picker.refresh()})
 }
 // Before typing: the main places. After: anything on the map that matches, nearest first among equals.
 function rows(query,near,pick){
  if(!query)return {rows:atlas().starts.map(([name],i)=>({name,line:mainLine(i),run:()=>pick(placeSpot(i))}))}
  if(!places)return {rows:[],note:loading?'Loading the places…':'Search is not available right now. The main places still work.'}
  const found=search(places.list,query,near)
  return {rows:found.map(p=>({name:p.name,line:detail(p),run:still=>reach(p,pick,still)})),note:found.length?'':'Nothing found. Try another spelling, a street or an area.'}
 }
 // A place that was searched for becomes the nearest point on a road.
 async function reach(p,pick,still){
  const i=p.rank?-1:atlas().starts.findIndex(q=>q[0]===p.name)
  if(i>=0)return pick(placeSpot(i))
  const {spot}=await ask('snap',{x:p.x,z:p.z})
  if(!still())return
  if(!spot)return p.name+' cannot be reached by road.'
  pick({type:'point',x:spot.x,z:spot.z,face:spot.yaw,name:p.name,addr:detail(p)})
 }
 // The trip map's two fields.
 function askEnd(end){
  loadPlaces()
  const pick=spot=>{if(!end)picking=1;choose(end,spot)}
  const onMap={name:'Choose on map',run:()=>{picking=end;panel();info.textContent='Tap the map where you want to '+(end?'go.':'start.')}}
  const first=end?{name:'No destination',run:()=>clearTo()}:game&&{name:'Where I am',run:()=>pick(here())}
  const near=game?here():from
  picker.show({title:end?'To':'From',typing:true,back:end?toField:fromField,actions:[first,onMap].filter(Boolean),rows:query=>rows(query,near,pick)})
 }
 fromField.onclick=()=>askEnd(0)
 toField.onclick=()=>askEnd(1)
 function panel(){
  for(const i of [0,1])box.querySelector('#tm-set'+i).setAttribute('aria-pressed',picking===i)
  go.disabled=!from||!plan&&(!!to||from.type==='here')
  box.querySelector('#tm-clear').disabled=!to&&!trip
 }
 // Works out the route for the two chosen points and shows its length.
 async function solve(fit){
  const mine=++ticket;plan=null;panel();draw()
  if(!from||!to){info.textContent=to?'Choose where to start.':'Choose where to go.';if(fit)fitTo([from,to]);return}
  info.textContent=shapes?'Finding a route…':'Loading the road map…'
  try{
   const {route}=await ask('route',{slow:slow(),from:{x:from.x,z:from.z,yaw:from.yaw},to:{x:to.x,z:to.z}})
   if(mine!==ticket)return
   plan=route
   info.textContent=route?distanceWords(route.length)+' by road to '+to.name:'No route found between these points.'
   if(route&&fit)fitTo(null,route.pts)
  }catch(err){if(mine===ticket)info.textContent=err.message}
  panel();draw()
 }
 function choose(end,value){
  if(end)to=value;else from=value
  options();solve(true)
 }
 box.querySelector('#tm-set0').onclick=()=>{picking=0;panel()}
 box.querySelector('#tm-set1').onclick=()=>{picking=1;panel()}
 box.querySelector('#tm-close').onclick=()=>close()
 function clearTo(){to=null;trip=null;dirty=true;quiet();picking=1;options();solve(false)}
 box.querySelector('#tm-clear').onclick=clearTo
 go.onclick=()=>{
  if(!from||go.disabled)return
  if(from.type==='here'){setTrip(plan,{x:plan.to.x,z:plan.to.z,name:to.name,addr:to.addr});close();return}
  const dest=to&&plan?{x:plan.to.x,z:plan.to.z,name:to.name,addr:to.addr}:null
  // A listed place keeps its own parking spot unless a route says which way to face.
  const start=dest?[from.name,plan.from.x,plan.from.z,plan.yaw,plan.from.name]:from.type==='place'?atlas().starts[from.i]:[from.name,from.x,from.z,from.face,from.name]
  if(game){sessionStorage.trip=JSON.stringify({start,to:dest});location.reload();return}
  pending={start,to:dest};close();$('#go').click()
 }
 async function tap(x,z){
  const end=picking
  info.textContent=shapes?'Finding the road…':'Loading the road map…'
  try{
   const [{spot}]=await Promise.all([ask('snap',{x,z}),loadPlaces()])
   if(!spot){info.textContent='No road near there.';return}
   if(!end)picking=1
   // The tapped place if there is one there, otherwise the road, with its suburb.
   const near=places&&placeAt(places.list,x,z),suburb=places?suburbOf(places.hubs,spot.x,spot.z):''
   const value={type:'point',x:spot.x,z:spot.z,face:spot.yaw,name:near?.name||spot.name||'Point on map',addr:near?detail(near):addressLine({street:spot.name,area:suburb})||suburb}
   if(end)to=value;else from=value
   options();solve(false)
  }catch(err){info.textContent=err.message}
 }

 // ---- drawing the full map, in 2 km squares so only what is on screen is drawn
 const SQUARE=2000
 function cut(){
  tiles=new Map()
  const add=(kind,set,close)=>{let start=0;for(const end of set.ends){
   const key=floor(set.pts[start]/SQUARE)+':'+floor(set.pts[start+1]/SQUARE);let t=tiles.get(key);if(!t)tiles.set(key,t={box:[1e9,1e9,-1e9,-1e9],paths:[]})
   const p=t.paths[kind]??=new Path2D()
   for(let i=start;i<end;i+=2){const x=set.pts[i],z=set.pts[i+1];i===start?p.moveTo(x,z):p.lineTo(x,z);const b=t.box;b[0]=min(b[0],x);b[1]=min(b[1],z);b[2]=max(b[2],x);b[3]=max(b[3],z)}
   if(close)p.closePath();start=end
  }}
  shapes.roads.forEach((set,i)=>add(i,set));add(6,shapes.rail);add(7,shapes.water,true);add(8,shapes.parks,true)
 }
 // Colour, width in metres, least width on screen, and the zoom from which the class shows.
 const STYLE=[['#f0b95c',16,2,0],['#eef1f3',13,1.7,0],['#ccd6dc',11,1.3,.03],['#a9b8c1',9,1,.05],['#71838f',7,.8,.11],['#5f717d',5,.7,.2]]
 function draw(){if(open&&!frame)frame=requestAnimationFrame(paint)}
 function paint(){
  frame=0;if(!open)return
  const W=box.clientWidth,H=box.clientHeight,d=min(devicePixelRatio,2),k=view.k
  if(canvas.width!==round(W*d)||canvas.height!==round(H*d)){canvas.width=round(W*d);canvas.height=round(H*d)}
  c.setTransform(1,0,0,1,0,0);c.fillStyle=LAND;c.fillRect(0,0,canvas.width,canvas.height)
  c.setTransform(d*k,0,0,d*k,d*(W/2-view.x*k),d*(H/2-view.z*k))
  fillWide(c)
  if(shapes){
   if(!tiles)cut()
   const l=view.x-W/2/k,r=view.x+W/2/k,t=view.z-H/2/k,b=view.z+H/2/k,seen=[...tiles.values()].filter(q=>q.box[2]>l&&q.box[0]<r&&q.box[3]>t&&q.box[1]<b)
   const each=(kind,fn)=>{for(const q of seen)if(q.paths[kind])fn(q.paths[kind])}
   c.fillStyle=PARK;each(8,p=>c.fill(p));c.fillStyle=SEA;each(7,p=>c.fill(p))
   c.lineCap='round';c.lineJoin='round'
   c.strokeStyle=RAIL;c.lineWidth=max(2.5,1/k);c.setLineDash([7/k,5/k]);each(6,p=>c.stroke(p));c.setLineDash([])
   for(let i=5;i>=0;i--){const [color,width,least,from]=STYLE[i];if(k<from)continue;c.strokeStyle=color;c.lineWidth=max(width,least/k);each(i,p=>c.stroke(p))}
  }
  const line=(pts,color,width)=>{c.strokeStyle=color;c.lineWidth=width/k;c.beginPath();for(let i=0;i<pts.length;i+=2)i?c.lineTo(pts[i],pts[i+1]):c.moveTo(pts[0],pts[1]);c.stroke()}
  const R=plan||from?.type==='here'&&!to&&trip?.route
  if(R){line(R.pts,'#14202c',9);line(R.pts,GOLD,5)}
  c.setTransform(d,0,0,d,0,0)
  const sx=x=>W/2+(x-view.x)*k,sy=z=>H/2+(z-view.z)*k
  // Names of the places, skipping any that would sit on another.
  const taken=[];c.font='bold 13px Arial';c.textAlign='left';c.textBaseline='middle';c.lineJoin='round'
  for(const [name,x,z] of atlas().starts){
   const px=sx(x),py=sy(z),w=c.measureText(name).width
   if(px<-50||px>W||py<0||py>H)continue
   c.fillStyle='#fff';c.beginPath();c.arc(px,py,3.5,0,7);c.fill()
   if(taken.some(([a,b,e])=>px+8<a+e&&px+8+w>a&&abs(py-b)<15))continue
   taken.push([px+8,py,w]);c.strokeStyle='#0d1c2d';c.lineWidth=4;c.strokeText(name,px+8,py);c.fillStyle='#fff';c.fillText(name,px+8,py)
  }
  if(game){const [x,z,yaw]=game.state();c.save();c.translate(sx(x),sy(z));c.rotate(-yaw);c.fillStyle='#4ec9ff';c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-13);c.lineTo(9,10);c.lineTo(0,5);c.lineTo(-9,10);c.closePath();c.fill();c.stroke();c.restore()}
  if(from&&from.type!=='here')pin(c,sx(from.x),sy(from.z),'#fff','A',12)
  if(to)pin(c,sx(to.x),sy(to.z),GOLD,'B',12)
 }
 // The part of the map the panel does not cover.
 function clear(){const p=box.querySelector('section').getBoundingClientRect(),W=box.clientWidth,H=box.clientHeight;return W>600?[p.right,0,W-p.right,H]:[0,0,W,p.top]}
 function centre(x,z){const [l,t,w,h]=clear();view.x=x-(l+w/2-box.clientWidth/2)/view.k;view.z=z-(t+h/2-box.clientHeight/2)/view.k}
 function fitTo(spots,pts){
  const list=pts?[]:spots.filter(Boolean).map(q=>[q.x,q.z])
  if(pts)for(let i=0;i<pts.length;i+=2)list.push([pts[i],pts[i+1]])
  if(!list.length)return
  const xs=list.map(p=>p[0]),zs=list.map(p=>p[1]),l=min(...xs),r=max(...xs),t=min(...zs),b=max(...zs),[,,w,h]=clear()
  view.k=max(.012,min(list.length>1?1.2:.22,(w-90)/(r-l||1),(h-90)/(b-t||1)));centre((l+r)/2,(t+b)/2);draw()
 }
 function scaleAt(px,py,by){
  const W=box.clientWidth,H=box.clientHeight,k=max(.012,min(3,view.k*by)),x=view.x+(px-W/2)/view.k,z=view.z+(py-H/2)/view.k
  view.k=k;view.x=x-(px-W/2)/k;view.z=z-(py-H/2)/k;draw()
 }
 const fingers=new Map();let moved=0,many=false
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);if(!fingers.size){moved=0;many=false}else many=true;fingers.set(e.pointerId,[e.clientX,e.clientY])}
 canvas.onpointermove=e=>{
  const old=fingers.get(e.pointerId);if(!old)return
  const now=[e.clientX,e.clientY],other=[...fingers].find(([id])=>id!==e.pointerId)?.[1]
  fingers.set(e.pointerId,now);moved+=hypot(now[0]-old[0],now[1]-old[1])
  const share=other?.5:1;view.x-=(now[0]-old[0])*share/view.k;view.z-=(now[1]-old[1])*share/view.k
  if(other){const was=hypot(old[0]-other[0],old[1]-other[1]),is=hypot(now[0]-other[0],now[1]-other[1]);if(was>10)scaleAt((now[0]+other[0])/2,(now[1]+other[1])/2,is/was)}
  draw()
 }
 canvas.onpointerup=e=>{
  if(!fingers.delete(e.pointerId)||fingers.size||many||moved>8)return
  tap(view.x+(e.clientX-box.clientWidth/2)/view.k,view.z+(e.clientY-box.clientHeight/2)/view.k)
 }
 canvas.onpointercancel=e=>fingers.delete(e.pointerId)
 box.addEventListener('wheel',e=>{if(e.target!==canvas)return;e.preventDefault();scaleAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0016))},{passive:false})
 addEventListener('resize',draw)

 // ---- the starting location and the optional destination on the garage screen. Both are remembered.
 // The starting list stays a real list under its field, because the game reads the choice from it.
 const areaList=$('#area'),startField=field('pick-area','Starting location'),destField=field('dest','Destination')
 areaList.classList.add('pk-hidden');areaList.after(startField);$('label[for=area]').htmlFor=startField.id
 $('#dest').replaceWith(destField)
 const showStart=()=>{const i=+areaList.value||0;startField.set(atlas().starts[i][0],mainLine(i))}
 startField.onclick=()=>{
  if(!atlas())return
  picker.show({title:'Starting location',back:startField,current:+areaList.value,
   rows:()=>({rows:atlas().starts.map(([name],i)=>({name,line:mainLine(i),run:()=>{areaList.value=i;from=null;showStart()}}))})})
 }
 destField.onclick=()=>{
  if(!atlas())return
  loadPlaces()
  const [,x,z]=atlas().starts[+areaList.value||0]
  picker.show({title:'Destination',typing:true,back:destField,
   actions:[{name:'No destination',run:()=>keepDest(null)},{name:'Choose on map',run:()=>{picker.close();show()}}],
   rows:query=>rows(query,{x,z},keepDest)})
 }
 const readDest=()=>{try{return JSON.parse(sessionStorage.dest||'null')}catch{return null}}
 // Stored as a place number or a point from the map. Returns the spot, or null for a free drive.
 function destSpot(){const d=readDest();return typeof d==='number'?placeSpot(d):d}
 function showDest(){
  const spot=destSpot()
  if(spot)destField.set(spot.name,spot.addr)
  else destField.set('No destination','Search any place')
 }
 function keepDest(spot){
  if(!spot)delete sessionStorage.dest
  else sessionStorage.dest=JSON.stringify(spot.type==='place'?spot.i:{type:'point',x:spot.x,z:spot.z,name:spot.name,addr:spot.addr})
  showDest()
 }
 Promise.all([ready,linesReady]).then(()=>{showStart();showDest()})

 // ---- opening and closing
 async function show(){
  if(open)return
  await ready;await linesReady
  if(open||!$('#load').hidden)return
  open=true;game?.pause();box.hidden=false;fingers.clear();loadWide()
  if(game){from=here();to=trip?{type:'point',...trip.to}:null;picking=1}
  else{if(from?.type!=='point')from=placeSpot(+$('#area').value);to=destSpot();picking=1}
  options();view.k=.22;centre(from.x,from.z)
  if(!shapes)ask('load').catch(err=>info.textContent=err.message)
  solve(!!to);box.querySelector('#tm-close').focus()
 }
 function close(){
  if(!open)return
  picker.close();open=false;box.hidden=true;document.activeElement?.blur();game?.resume();dirty=true
  // In the garage the map and the two lists show the same choice.
  if(!game){keepDest(to);if(from?.type==='place'){areaList.value=from.i;showStart()}}
 }
 // While the map is open no key reaches the game. N and Tab open it from the driving hook in main.js.
 addEventListener('keydown',e=>{
  if(picker.key(e))return
  const form=/^(SELECT|BUTTON|A)$/.test(e.target.tagName)
  if(e.code==='KeyN'&&e.target.tagName==='SELECT')return
  if(!open){if(e.code==='KeyN'&&!game&&!e.repeat&&!$('#garage').hidden){e.preventDefault();show()}return}
  if(e.code==='Escape'||(e.code==='KeyN'||e.code==='Tab'&&!form)&&!e.repeat){e.preventDefault();close()}
  e.stopImmediatePropagation()
 },true)
 const mapButton=$('#openmap');if(mapButton)mapButton.onclick=show
 const small=$('#map');small.setAttribute('role','button');small.setAttribute('aria-label','Open the trip map');small.title='Trip map (N)';small.onclick=()=>show()

 // A trip saved just before a reload starts by itself.
 let saved;try{saved=JSON.parse(sessionStorage.trip||'null')}catch{}
 delete sessionStorage.trip
 if(saved){pending=saved;ready.then(()=>$('#go').click())}

 return {
  get open(){return open},get dirty(){return dirty},
  start:()=>pending?.start,
  show,close,mini,tick,
  // Called once the drive has begun.
  drive(hooks){
   const chosen=pending?pending.to:destSpot(),[x,z,yaw]=hooks.state()
   game=hooks;pending=null;from=to=null
   // A destination on top of the start counts as none.
   const dest=chosen&&hypot(chosen.x-x,chosen.z-z)>60?{x:chosen.x,z:chosen.z,name:chosen.name,addr:chosen.addr}:null
   if(dest){ask('route',{slow:slow(),from:{x,z,yaw},to:dest}).then(({route})=>route&&setTrip(route,dest)).catch(err=>say('on',err.message))}
  }
 }
}
