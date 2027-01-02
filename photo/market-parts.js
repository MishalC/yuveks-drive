// What the market of Pettah is made of: one sheet of pictures (shop boards, tall signs, tarpaulin, tin, goods) and the shapes cut from it.
// Everything is written as flat pieces into one shared set of arrays and then cut to length, so a whole map cell is a single draw.
import {CRISP} from './look.js'
import * as T from 'three'
const {sqrt,sin,cos,abs,min,max,floor,round,PI}=Math,hypot=(a,b,c)=>sqrt(a*a+b*b+c*c)

// ---- The sheet. Trades only: no names of real shops.
const WIDE=2048,TALL=2560
const BOARDS=[['NEW FASHION','ඇඳුම්  ·  ஆடைகள்','#c3202c','#ffffff'],['CITY SAREES','සාරි  ·  புடவைகள்','#f2c21a','#8c1230'],['SHOE WORLD','පාවහන්  ·  காலணிகள்','#14418c','#ffffff'],['LUCKY TEXTILES','රෙදිපිළි  ·  துணிக்கடை','#f4f1e6','#c0202a'],
 ['WATCH CENTRE','ඔරලෝසු  ·  கடிகாரம்','#1a1a1c','#f2c84a'],['TOYS & GIFTS','සෙල්ලම් බඩු  ·  பொம்மைகள்','#ef7f1a','#ffffff'],['MOBILE ZONE','ජංගම දුරකථන  ·  கைபேசி','#0d7f8f','#fff36a'],['GOLD HOUSE','රන් ආභරණ  ·  நகைக்கடை','#5a0f1c','#f3cf68'],
 ['BAGS & TRAVEL','ගමන් මලු  ·  பைகள்','#1f7a3c','#ffffff'],['DRESS MATERIAL','රෙදි  ·  துணிகள்','#e85a86','#ffffff'],['ELECTRONICS','විදුලි උපකරණ  ·  மின்சாதனம்','#1c1f3a','#6fd3ff'],['STATIONERY','ලිපි ද්‍රව්‍ය  ·  எழுதுபொருள்','#f6e04a','#1a2a6a'],
 ['CURTAIN HOUSE','තිර රෙදි  ·  திரைச்சீலை','#5b2a78','#ffe9ff'],['SPICE TRADERS','කුළුබඩු  ·  மசாலா','#a8301a','#ffe28a'],['BABY SHOP','ළදරු ඇඳුම්  ·  குழந்தை ஆடை','#7fc4e8','#b0184a'],['HARDWARE','දෘඩාංග  ·  வன்பொருள்','#2a5db0','#ffe14d'],
 ['FANCY GOODS','විසිතුරු බඩු  ·  அலங்காரம்','#d81f6a','#fff6a0'],['WHOLESALE','තොග වෙළඳාම  ·  மொத்த விற்பனை','#ffffff','#1a3f9a'],['TEA & SHORT EATS','තේ කඩේ  ·  தேநீர்','#0f6b4a','#fff3c4'],['KITCHEN WARE','මුළුතැන්ගෙයි බඩු  ·  பாத்திரம்','#c9ccd0','#a01a22'],
 ['BATIK CORNER','බතික්  ·  பத்திக்','#123a5c','#ffb84a'],['SPORTS HOUSE','ක්‍රීඩා භාණ්ඩ  ·  விளையாட்டு','#e02a1a','#ffe84a'],['OPTICAL','ඇස් කණ්ණාඩි  ·  கண்ணாடி','#eaf2f4','#0c5a86'],['CASSETTE & CD','සංගීත  ·  இசை','#28282c','#ff5a3a'],
 ['BEDSHEETS','ඇඳ ඇතිරිලි  ·  படுக்கை விரிப்பு','#3a8fc0','#ffffff'],['COSMETICS','විලවුන්  ·  அழகுப் பொருள்','#f6cfe0','#9a1458'],['PHONE REPAIR','දුරකථන අලුත්වැඩියා  ·  கைபேசி','#0f3fae','#ffffff'],['UMBRELLA SHOP','කුඩ  ·  குடை','#0a5f3a','#ffe34a'],
 ['PHONE CARDS','රීලෝඩ්  ·  ரீலோட்','#1550c8','#ffffff'],['DATES & NUTS','රටඉඳි  ·  பேரீச்சம்','#7a4a1a','#ffeac0'],['LOCK & KEY','ඉබි යතුරු  ·  பூட்டு','#4a5258','#ffd63a'],['SALE SALE','අඩු මිල  ·  தள்ளுபடி','#e4121a','#fff200']]
const UPRIGHT=[['TEXTILES','#e9b41c','#8a1420'],['SAREES','#6b1f86','#ffffff'],['TRADERS','#f2f0e8','#1b3f8a'],['FASHION','#c8202a','#ffffff'],['JEWELS','#16161a','#f0c84a'],['WATCHES','#0f5a8c','#ffffff'],['SHOES','#f08a1a','#1a1a1a'],['FABRICS','#0f6e46','#fff4c0'],
 ['HOTEL','#b01a5a','#ffffff'],['MOBILES','#101c40','#62d8ff'],['GIFTS','#e8e4da','#c0202a'],['TAILORS','#274a86','#ffe14d'],['BOOKS','#f4d01f','#15171a'],['LUGGAGE','#3a3f46','#ffffff'],['TOYS','#1f8fc4','#fff36a'],['SPICES','#8f2a14','#ffe0a0']]
export const COUNT={board:BOARDS.length,upright:UPRIGHT.length,poster:3}
// Places on the sheet in picture points: x, y, width, height.
export const PIC={board:n=>[n%4*512,floor(n/4)*128,512,128],upright:n=>[n*128,1024,128,512],tin:[0,1536,256,256],rust:[256,1536,256,256],stripe:[512,1536,256,256],cloth:[768,1536,256,256],shutter:[1024,1536,256,256],plain:[1280,1536,256,256],crate:[1536,1536,256,256],card:[1792,1536,256,256],
 goods:n=>[n*512,1792,512,256],single:n=>[n%8*96,2048+floor(n/8)*96,96,96],poster:n=>[768+n*320,2048,320,384],fruit:n=>[1728,2048+n*128,320,128],hung:n=>[n*128,2432,128,128],carton:n=>[1793+n%3*80,1537+(n>2?128:0),78,61]}
const shadeOf=(hex,k)=>{const v=parseInt(hex.slice(1),16),f=c=>max(0,min(255,round(k<1?c*k:c+(255-c)*(k-1))));return `rgb(${f(v>>16)},${f(v>>8&255)},${f(v&255)})`}

// Goods have faded, dusty colours. Only signs are bright.
const DUSTY=['#a8383a','#c9a24a','#3d5f8c','#4f7a58','#b0724a','#96527a','#d9d3c4','#3a3b3e','#5a8a90','#8a7a6a','#c9b8a4','#6d5a78']
// stock: the picture of shop goods the buildings already use. Its fronts are laid over each other here, on a dark ground.
// Drawing it takes about a second, mostly the lettering, so it is a list of small jobs. What needs no stock is done in idle moments in the
// garage, and the rest only once buildings of Pettah are near, so a start in another area does not wait for it.
function makeSheet(){
 const jobs=[],late=[];let src=null
 const c=document.createElement('canvas');c.width=WIDE;c.height=TALL;const g=c.getContext('2d');let seed=90210;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[floor(rnd()*a.length)],R=(a,b)=>a+rnd()*(b-a)
 const at=([x,y,w,h],f,list=jobs)=>list.push(()=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(w,h);g.restore()}),rect=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
 const LOUD=['#d2232a','#f2b91c','#1d5fb0','#1f8a46','#e0702a','#c23a82','#f0ece0','#222428','#21a0b0']
 const worn=(w,h,k=1)=>{const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#ffffff22');f.addColorStop(.3,'#ffffff00');f.addColorStop(1,'#3a2c1a50');g.fillStyle=f;g.fillRect(0,0,w,h);for(let i=0;i<26*k;i++)rect(rnd()<.3?'#ffffff14':'#2a22181c',rnd()*w,rnd()*h*.3,R(1,8),R(.3,.8)*h)}
 const fonts=['900 62px Arial','bold 60px Georgia','900 54px Verdana','italic 900 60px Georgia','bold 64px "Arial Narrow",Arial','900 60px Impact,Arial']
 const thing=(x,y,r)=>{g.fillStyle=pick(LOUD);g.beginPath();const q=rnd();if(q<.3)g.rect(x-r*.5,y-r,r,r*2);else if(q<.55)g.ellipse(x,y,r*.8,r,0,0,7);else{g.moveTo(x-r*.9,y-r*.6);g.lineTo(x+r*.9,y-r*.6);g.lineTo(x+r*.6,y+r);g.lineTo(x-r*.6,y+r)}g.fill();rect('#ffffff50',x-r*.3,y-r*.5,r*.2,r)}
 BOARDS.forEach(([a,b,bg,fg],n)=>at(PIC.board(n),(w,h)=>{
  const plan=(n*5+2)%6,f=g.createLinearGradient(0,0,w,h);f.addColorStop(0,shadeOf(bg,1.1));f.addColorStop(1,shadeOf(bg,.84));g.fillStyle=f;g.fillRect(0,0,w,h)
  let x0=12,x1=w-12,strip=false
  if(plan===0){rect(shadeOf(fg,.95),0,h-38,w,38);strip=true}else if(plan===1){rect('#f4f1e8',0,0,110,h);for(let i=0;i<7;i++)thing(R(16,94),R(20,108),R(11,22));x0=120}else if(plan===2){rect('#f4f1e8',w-120,0,120,h);for(let i=0;i<8;i++)thing(w-R(14,106),R(20,108),R(10,21));x1=w-130}
  else if(plan===3){g.fillStyle=fg;g.beginPath();g.ellipse(58,h/2,50,44,0,0,7);g.fill();g.fillStyle=bg;g.font='900 50px Georgia';g.textAlign='center';g.fillText(a[0],58,h/2+18);x0=116}else if(plan===4){g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(7,7,w-14,h-14)}
  const m=(x0+x1)/2,W=x1-x0;g.textAlign='center';g.font=fonts[n%fonts.length];if(n%2){g.fillStyle='#00000070';g.fillText(a,m+3,67,W)}g.fillStyle=fg;g.fillText(a,m,64,W);g.fillStyle=strip?bg:fg;g.font='bold 27px LocalSI, LocalTA, Arial';g.fillText(b,m,strip?h-10:102,W);worn(w,h)
 }))
 UPRIGHT.forEach(([a,bg,fg],n)=>at(PIC.upright(n),(w,h)=>{
  const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,shadeOf(bg,1.12));f.addColorStop(1,shadeOf(bg,.85));g.fillStyle=f;g.fillRect(0,0,w,h);if(n%3===1)for(let i=0;i<8;i++)rect(shadeOf(fg,.9),0,14+i*62,w,3)
  const top=n%4===2?96:24,k=(h-top-(n%2?74:20))/a.length;if(top>40){g.fillStyle=fg;g.beginPath();g.arc(w/2,54,36,0,7);g.fill();g.fillStyle=bg;g.font='900 44px Georgia';g.textAlign='center';g.fillText(a[0],w/2,70)}
  g.textAlign='center';g.fillStyle=fg;g.font=`900 ${floor(min(k*.96,92))}px Arial`;[...a].forEach((ch,i)=>g.fillText(ch,w/2,top+k*(i+.82),w-18))
  if(n%2){rect(fg,8,h-62,w-16,50);g.fillStyle=bg;g.font='900 40px Arial';g.fillText(String(11+(n*37)%230),w/2,h-23)}g.strokeStyle='#00000055';g.lineWidth=5;g.strokeRect(2,2,w-4,h-4);worn(w,h,.4)
 }))
 // Sheets that take their colour from the piece they are used on are drawn in near white.
 const ribs=(w,h,a,b)=>{for(let x=0;x<w;x+=16){const f=g.createLinearGradient(x,0,x+16,0);f.addColorStop(0,a);f.addColorStop(.45,b);f.addColorStop(1,a);g.fillStyle=f;g.fillRect(x,0,16,h)}}
 at(PIC.tin,(w,h)=>{rect('#d2d2d0',0,0,w,h);ribs(w,h,'#00000055','#ffffff50');for(let i=0;i<40;i++)rect(rnd()<.6?'#6a3a1c40':'#00000022',R(0,w),R(0,h),R(3,16),R(20,140))})
 at(PIC.rust,(w,h)=>{rect('#b09a86',0,0,w,h);for(let i=0;i<150;i++){g.fillStyle=pick(['#7a3a1a55','#54280f50','#9a5a3048','#c8c0b438']);g.beginPath();g.ellipse(R(0,w),R(0,h),R(6,40),R(8,60),0,0,7);g.fill()}ribs(w,h,'#00000060','#ffffff38')})
 const folds=(w,h)=>{for(let i=0;i<30;i++){const x=R(0,w),f=g.createLinearGradient(x,0,x+50,0);f.addColorStop(0,'#00000000');f.addColorStop(.5,rnd()<.5?'#00000026':'#ffffff26');f.addColorStop(1,'#00000000');g.fillStyle=f;g.fillRect(x,0,50,h)}for(let i=0;i<14;i++)rect('#3a2c1a1c',R(0,w),R(0,h),R(10,60),R(8,60))}
 at(PIC.stripe,(w,h)=>{rect('#f2f0ea',0,0,w,h);for(let x=0;x<w;x+=64)rect('#77777a',x,0,32,h);folds(w,h)});at(PIC.cloth,(w,h)=>{rect('#e6e6e4',0,0,w,h);folds(w,h)})
 at(PIC.shutter,(w,h)=>{rect('#cfcfcc',0,0,w,h);for(let y=0;y<h;y+=11){rect('#00000060',0,y,w,3);rect('#ffffff50',0,y+4,w,3)}for(let i=0;i<20;i++)rect('#4a2c1428',R(0,w),0,R(3,14),R(60,h))})
 at(PIC.plain,(w,h)=>{rect('#dcdad4',0,0,w,h);for(let i=0;i<120;i++){g.fillStyle=pick(['#4a3c2a14','#00000010','#ffffff18']);g.beginPath();g.ellipse(R(0,w),R(0,h),R(6,50),R(6,40),0,0,7);g.fill()}for(let i=0;i<14;i++)rect('#3a2c1a1e',R(0,w),0,R(2,9),R(40,h))})
 at(PIC.crate,(w,h)=>{rect('#2a2118',0,0,w,h);for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=128){const k=pick(['#a88a5c','#927448','#b89c70']);for(let i=0;i<3;i++)rect(k,x+2,y+3+i*20,124,15);for(const q of [2,58,116])rect(shadeOf(k,.8),x+q,y+2,10,58)}})
 at(PIC.card,(w,h)=>{rect('#a5845a',0,0,w,h);for(let y=0;y<h;y+=64)for(let x=(y/64%2)*-40;x<w;x+=80){rect(pick(['#b08c5e','#96744c','#a07e54','#bfa077','#d8d4c8']),x+1,y+1,78,62);rect('#d8c49a90',x+34,y+1,9,62);rect('#00000050',x,y+60,80,4);rect('#3a2a1a80',x+10,y+14,18,10)}})
 // The full insides of stalls: goods behind goods, darker towards the back and under the roof.
 for(let n=0;n<4;n++)at(PIC.goods(n),(w,h)=>{
  rect('#241f19',0,0,w,h);const W=768,H=384,put=(q,dx,dy,k,flip)=>{if(!src)return;g.save();if(flip){g.translate(w,0);g.scale(-1,1)}g.drawImage(src,q%2*W,floor(q/2)*H,W,H,dx,dy,w*k,h*k);g.restore()}
  put([1,3,2,0][n],-20,-30,1.1,true);rect('#14100c70',0,0,w,h);put([3,1,1,2][n],-60,-8,1.2,false);rect('#14100c48',0,0,w,h);put([1,3,2,1][n],0,0,1,n%2)
  const low=h*.55;rect('#2c241b',0,low,w,h-low)
  if(n%2===0)for(let y=h;y>low+10;y-=38){rect('#5a4630',0,y-4,w,4);for(let x=R(-20,0);x<w;){const k=R(26,42),t=pick(DUSTY),m=rnd()<.5?pick(DUSTY):t,c=floor(R(4,8));for(let i=0;i<c;i++){const q=shadeOf(rnd()<.6?t:m,R(.75,1.12));rect(q,x+R(0,2),y-8-i*4.4,k-R(1,4),4);rect('#00000038',x,y-5-i*4.4,k,1)}x+=k+R(1,5)}}
  else for(let y=h;y>low+6;y-=n===1?17:24){const t=pick(DUSTY);for(let x=R(-20,0);x<w;){const k=n===1?R(30,36):R(20,34),q=n===1?pick(['#d8d2c4','#b49468','#c8c0b0',t]):pick([t,t,pick(DUSTY)]),H=n===1?15:R(15,22);rect(shadeOf(q,R(.78,1.06)),x,y-H,k-1,H);rect('#00000040',x,y-3,k,3);rect('#ffffff40',x+k*.3,y-H*.7,k*.3,H*.3);x+=k}}
  const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#00000078');f.addColorStop(.3,'#00000010');f.addColorStop(1,'#00000030');g.fillStyle=f;g.fillRect(0,0,w,h)
 },late)
 for(let n=0;n<32;n++)at(PIC.single(n),(w,h)=>{const k=pick(['#b08c5e','#d9d4c6','#a58355','#c9b48a','#3d6299','#b8503a','#d8c26a','#6f8f6a']);rect(k,0,0,w,h);rect(shadeOf(k,.7),0,h-7,w,7);rect(shadeOf(k,1.25),0,0,w,4)})
 late.push(()=>{if(src)g.drawImage(src,768,1152,768,384,0,2048,768,384)})
 // Shirts, dresses, folded cloth and bags hanging in a row, each on the dark of the stall behind it.
 for(let n=0;n<16;n++)at(PIC.hung(n),(w,h)=>{
  rect('#1d1814',0,0,w,h);const t=pick(DUSTY),f=g.createLinearGradient(20,0,108,0);f.addColorStop(0,shadeOf(t,.7));f.addColorStop(.35,shadeOf(t,1.15));f.addColorStop(.6,shadeOf(t,.85));f.addColorStop(1,shadeOf(t,.66));g.fillStyle=f;g.strokeStyle='#8a8a86';g.lineWidth=3;g.beginPath();g.moveTo(64,0);g.lineTo(64,10);g.stroke();g.beginPath();const P=(...a)=>{g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
  if(n%4===0)P(48,10,80,10,118,34,108,62,92,52,92,124,36,124,36,52,20,62,10,34);else if(n%4===1)P(50,8,78,8,88,26,80,54,112,126,16,126,48,54,40,26);else if(n%4===2)P(22,8,106,8,104,126,24,126);else{P(18,44,110,44,116,124,12,124);g.strokeStyle=shadeOf(t,.8);g.lineWidth=7;g.beginPath();g.arc(64,46,28,Math.PI,0);g.stroke()}
  const k=pick(DUSTY);if(n%4===2)for(let y=14;y<126;y+=16)rect(shadeOf(k,.9)+'',24,y,80,5);else if(n%4===1)for(let i=0;i<26;i++)rect('#e8dfc880',R(36,92),R(20,120),4,4);else if(n%4===0){rect('#00000040',63,14,2,110);for(let y=24;y<120;y+=20)rect('#e8e4d8',62,y,4,4)}else rect(shadeOf(k,1),22,78,84,9)
  for(let i=0;i<6;i++)rect('#00000022',R(30,96),R(20,60),3,70)})
 for(let n=0;n<3;n++)at(PIC.poster(n),(w,h)=>{const k=LOUD[(n*3+2)%9],k2=LOUD[(n*5+4)%9];rect(k,0,0,w,h);g.fillStyle=k2;g.beginPath();g.ellipse(w*.5,h*.9,w*.7,h*.5,-.3,0,7);g.fill();for(let i=0;i<9;i++)thing(R(40,w-40),R(h*.5,h*.9),R(18,46));g.fillStyle='#ffffff';g.textAlign='center';g.font='900 64px Arial';g.fillText(['BIG SALE','NEW','OFFER'][n],w/2,86,w-30);g.font='bold 36px LocalSI, LocalTA, Arial';g.fillText(['අඩු මිලට','අලුත්','விசேட விலை'][n],w/2,140,w-30);worn(w,h)})
 // Fruit in rows on sloping trays, each kind beside the next.
 for(let n=0;n<3;n++)at(PIC.fruit(n),(w,h)=>{rect('#2a1810',0,0,w,h);const kinds=[['#b3161e','#e07a14','#7a1220','#e8b020'],['#d8641a','#8fa832','#b81e28','#e6c43a'],['#5a9a2a','#d8d0a0','#a01a3a','#e08a1a']][n];for(let y=h+4;y>-8;y-=13)for(let x=-6+(y%2)*6;x<w+8;x+=13){const k=kinds[min(3,floor((x+R(-5,5))/w*4+.001+(y<h*.5?.25:0))%4)]||kinds[0];g.fillStyle=shadeOf(k,R(.8,1.08));g.beginPath();g.arc(x,y,7.4,0,7);g.fill();g.fillStyle='#ffffff38';g.beginPath();g.arc(x-2,y-3,2.4,0,7);g.fill();g.fillStyle='#00000030';g.beginPath();g.arc(x+1,y+4,5,0,7);g.fill()}})
 const run=(list,more)=>{while(list.length){list.shift()();if(!more())break}return !list.length}
 return {canvas:c,early:more=>run(jobs,more),all(more,stock){if(!run(jobs,more))return false;src=stock?.width?stock:null;return run(late,more)}}
}
let sheet=null,resting=false
export const picture=new T.Texture();picture.colorSpace=T.SRGBColorSpace;picture.anisotropy=6 // empty until the sheet is drawn
export const ready=()=>picture.version>0,rest=on=>{resting=on}
// Draws on for as long as more() allows, at least one job. True once the picture is there.
export function draw(more,stock){
 if(ready())return true
 sheet||=makeSheet();if(!sheet.all(more,stock))return false
 picture.image=sheet.canvas;picture.needsUpdate=true;sheet=null;return true
}
export function warm(){
 const idle=window.requestIdleCallback?f=>requestIdleCallback(f):f=>setTimeout(()=>f({timeRemaining:()=>6}),40),go=d=>{if(ready()||!sheet)return;if(resting)return void setTimeout(()=>idle(go),300);if(d.timeRemaining()<3||!sheet.early(()=>d.timeRemaining()>3))idle(go)}
 setTimeout(()=>Promise.allSettled([document.fonts.load('27px LocalSI','ක'),document.fonts.load('27px LocalTA','க')]).then(()=>{if(ready())return;sheet||=makeSheet();idle(go)}),900)
}

// ---- The surface. Colours are packed as square roots, and dirt gathers near the ground.
export function marketSurface(map,wear){
 const m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.78,metalness:0,side:T.FrontSide})
 m.onBeforeCompile=sh=>{
  sh.uniforms.pWear={value:wear}
  sh.vertexShader='varying vec3 vAt;\n'+sh.vertexShader.replace('#include <color_vertex>','vColor=color*color;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=(modelMatrix*vec4(position,1.)).xyz;')
  sh.fragmentShader=CRISP+'varying vec3 vAt;uniform sampler2D pWear;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 wear=texture2D(pWear,vec2(vAt.x+vAt.z,vAt.y*.35)*.23).rgb;
   diffuseColor.rgb*=(.72+.5*wear.g)*(1.-.25*smoothstep(.5,.75,wear.b))*mix(1.,.55,exp(-max(vAt.y,0.)*2.6));`)
 }
 m.customProgramCacheKey=()=>'pettah-market';return m
}

// ---- Writing flat pieces
const CAP=90000,pos=new Float32Array(CAP*3),uvs=new Float32Array(CAP*2),nor=new Int8Array(CAP*4),hue=new Uint8Array(CAP*4);let n=0
export const written=()=>n,clear=()=>{n=0}
const paint=new T.Color(),cache=new Map()
// '#rrggbb' to the packed square root of linear light, made k times as bright.
export const ink=(hex,k=1)=>{const id=hex+k;let v=cache.get(id);if(!v){paint.setStyle(hex);v=[paint.r,paint.g,paint.b].map(c=>round(255*Math.sqrt(min(1,c*k*1.25))));cache.set(id,v)}return v}
const WHITE=ink('#ffffff',.8)
export function quad(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,[px,py,pw,ph],c=WHITE,turn=false){
 if(n>CAP-4)return
 const ux=bx-ax,uy=by-ay,uz=bz-az,vx=dx-ax,vy=dy-ay,vz=dz-az;let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=hypot(nx,ny,nz)||1;nx*=127/l;ny*=127/l;nz*=127/l
 const u0=(px+1.5)/WIDE,u1=(px+pw-1.5)/WIDE,v0=1-(py+ph-1.5)/TALL,v1=1-(py+1.5)/TALL
 for(let i=0;i<4;i++){const p=n*3,q=n*4,a=i===1||i===2,b=i>1;pos[p]=i===0?ax:i===1?bx:i===2?cx:dx;pos[p+1]=i===0?ay:i===1?by:i===2?cy:dy;pos[p+2]=i===0?az:i===1?bz:i===2?cz:dz
  uvs[n*2]=(turn?b:a)?u1:u0;uvs[n*2+1]=(turn?!a:b)?v1:v0;nor[q]=nx;nor[q+1]=ny;nor[q+2]=nz;hue[q]=c[0];hue[q+1]=c[1];hue[q+2]=c[2];n++}
}
// Takes out what is written so far, so a big mesh can be made over several frames.
export function take(){const k=[pos.slice(0,n*3),uvs.slice(0,n*2),nor.slice(0,n*4),hue.slice(0,n*4)];n=0;return k}
export function join(list){for(const k of list){if(n+k[0].length/3>CAP)break;pos.set(k[0],n*3);uvs.set(k[1],n*2);nor.set(k[2],n*4);hue.set(k[3],n*4);n+=k[0].length/3}}
export function cut(){
 const g=new T.BufferGeometry(),q=n/4,I=n<65536?new Uint16Array(q*6):new Uint32Array(q*6);for(let i=0,k=0;i<q;i++){const a=i*4;I[k++]=a;I[k++]=a+1;I[k++]=a+2;I[k++]=a;I[k++]=a+2;I[k++]=a+3}
 g.setIndex(new T.BufferAttribute(I,1));g.setAttribute('position',new T.BufferAttribute(pos.slice(0,n*3),3));g.setAttribute('uv',new T.BufferAttribute(uvs.slice(0,n*2),2));g.setAttribute('normal',new T.BufferAttribute(nor.slice(0,n*4),4,true));g.setAttribute('color',new T.BufferAttribute(hue.slice(0,n*4),4,true))
 g.computeBoundingSphere();n=0;return g
}

// A frame to draw in: u along the front (to the right for someone looking at it), y up, v out towards the road. x and z are relative to the cell.
export function frame(x,z,turn,y=0){
 const c=cos(turn),s=sin(turn),X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v
 const F={
  // Four corners as [u,y,v], anticlockwise seen from the front, starting bottom left.
  face:(a,b,c,d,pic,tint,turn)=>quad(X(a[0],a[2]),y+a[1],Z(a[0],a[2]),X(b[0],b[2]),y+b[1],Z(b[0],b[2]),X(c[0],c[2]),y+c[1],Z(c[0],c[2]),X(d[0],d[2]),y+d[1],Z(d[0],d[2]),pic,tint,turn),
  // A box: front, sides and top, and what the pictures on them are. u,v is the middle of its foot.
  box:(u,Y,v,w,h,d,front,tint,side=PIC.plain,stint=tint,lid=true,back=false)=>{
   const a=u-w/2,b=u+w/2,p=v-d/2,q=v+d/2,t=Y+h;F.face([a,Y,q],[b,Y,q],[b,t,q],[a,t,q],front,tint)
   F.face([b,Y,q],[b,Y,p],[b,t,p],[b,t,q],side,stint);F.face([a,Y,p],[a,Y,q],[a,t,q],[a,t,p],side,stint);if(lid)F.face([a,t,q],[b,t,q],[b,t,p],[a,t,p],side,stint);if(back)F.face([b,Y,p],[a,Y,p],[a,t,p],[b,t,p],side,stint)},
  // A sloping sheet with its underside, from height y0 at v0 to y1 at v1 (out).
  slope:(u,w,y0,v0,y1,v1,pic,tint,under)=>{const a=u-w/2,b=u+w/2;F.face([a,y1,v1],[b,y1,v1],[b,y0,v0],[a,y0,v0],pic,tint);F.face([a,y0-.02,v0],[b,y0-.02,v0],[b,y1-.02,v1],[a,y1-.02,v1],pic,under)},
  // A thin bar seen from every side: two crossed strips.
  rod:(u0,y0,v0,u1,y1,v1,r,tint)=>{const du=u1-u0,dy=y1-y0,dv=v1-v0,l=hypot(du,dy,dv)||1,up=abs(dy)/l>.8,A=up?[r,0,0]:[0,r,0],B=up?[0,0,r]:abs(du)>abs(dv)?[0,0,r]:[r,0,0];for(const [p,q,o] of [A,B])F.face([u0-p,y0-q,v0-o],[u1-p,y1-q,v1-o],[u1+p,y1+q,v1+o],[u0+p,y0+q,v0+o],PIC.plain,tint),F.face([u1-p,y1-q,v1-o],[u0-p,y0-q,v0-o],[u0+p,y0+q,v0+o],[u1+p,y1+q,v1+o],PIC.plain,tint)}
 };return F
}

const STEEL=ink('#5a5c5c'),PALE=ink('#9a9d9c'),DARK=ink('#17150f',.9),WOOD=ink('#6e5236'),TARP=['#1f55a8','#c9261e','#1d7a44','#e0a21a','#2a8fb5','#d9582a','#e9e6da','#3b3f86','#a3245a','#2f6f5a'].map(h=>[ink(h),ink(h,.32)])
const SHADES=['#d85a86','#3f9a78','#c9261e','#e9e6da','#e87aa0','#2a6fb5'].map(h=>[ink(h),ink(h,.32)])
const TIN=['#aab0b0','#8f9899','#6f8f80','#7a98b4','#b0685a','#c4b89a'].map(h=>[ink(h),ink(h,.25)]),WALLS=['#b9ae94','#6a8fa8','#9a6a50','#7f8f78','#c2b8a8','#58707c'].map(h=>[ink(h),ink(h,.5)]),DIM=ink('#ffffff',.62),DIMMER=ink('#ffffff',.4),FULL=ink('#ffffff',.72)
export const CLOTHS=['#a8383a','#c9a24a','#3d5f8c','#4f7a58','#b0724a','#96527a','#d9d3c4','#3a3b3e','#5a8a90','#8a7a6a'].map(h=>ink(h))

// One market stall. r() gives steady numbers from 0 to 1. fine: also write the small things seen only from close by. Returns how high it reaches.
export function stall(F,w,deep,r){
 const H=2.35+r()*.75,back=H-.15-r()*.35,side=WALLS[floor(r()*6)],tin=TIN[floor(r()*6)],rust=r()<.45,sells=floor(r()*4),a=(w-.05)/2
 // Sides and back, seen from both sides. Written last: what stands in front is drawn first, so what it hides costs nothing.
 const behind=()=>{for(const s of [-1,1]){const u=s*a,p=s>0?0:-deep,q=s>0?-deep:0,hp=s>0?H:back,hq=s>0?back:H;F.face([u,0,p],[u,0,q],[u,hq,q],[u,hp,p],PIC.tin,side[0]);F.face([u-s*.03,0,q],[u-s*.03,0,p],[u-s*.03,hp,p],[u-s*.03,hq,q],PIC.goods((sells+(s>0?1:2))%4),DIMMER)}
 F.face([a,0,-deep],[-a,0,-deep],[-a,back,-deep],[a,back,-deep],rust?PIC.rust:PIC.tin,side[0])}
 // Goods to the roof, in two layers, and a counter with more of them.
 const near=-.5-r()*.5,[px,py,pw,ph]=PIC.goods(sells),part=min(1,w/3.9),from=r()*(1-part),rear=()=>F.face([-a,0,-deep*.72],[a,0,-deep*.72],[a,H,-deep*.72],[-a,H,-deep*.72],PIC.goods((sells+1)%4),DIMMER)
 const door=r()<.55?.62+r()*.3:0,hand=r()<.5?-1:1,u0=hand>0?-a:-a+door,u1=hand>0?a-door:a
 const T=.62+r()*.3;F.box((u0+u1)/2,0,near+.38,u1-u0-.05,T,.72,[px+from*pw,py+ph*.55,part*pw,ph*.45],FULL,PIC.plain,WOOD);F.face([u0,0,near],[u1,0,near],[u1,H-.05,near],[u0,H-.05,near],[px+from*pw,py,part*pw,ph],DIM)
 // Roof, and cloth stretched out over the pavement.
 const over=.25+r()*.35,slip=(r()-.5)*.1;F.slope(slip,w+.1,back+.16,-deep-.15,H+.12,over,rust?PIC.rust:PIC.tin,tin[0],DARK);F.face([-a,H+.02,over],[a,H+.02,over],[a,H+.13,over],[-a,H+.13,over],PIC.plain,side[1])
 if(r()<.72){const t=TARP[floor(r()*10)],out=1.05+r()*.75,y=H-.02-r()*.15,y1=max(2.02,y-.25-r()*.4),pic=r()<.35?PIC.stripe:PIC.cloth,k=w*(.9+r()*.16),d=.14+r()*.14;F.slope(slip,k,y,.02,y1,out,pic,t[0],t[1]);F.face([slip-k/2,y1-d,out],[slip+k/2,y1-d,out],[slip+k/2,y1,out],[slip-k/2,y1,out],pic,t[0]);F.face([slip+k/2,y1-d,out-.01],[slip-k/2,y1-d,out-.01],[slip-k/2,y1,out-.01],[slip+k/2,y1,out-.01],pic,t[1]);if(out>1.2&&r()<.6)for(const s of [-1,1])F.rod(s*a*.94,0,.5,s*a*.94,y-(y-y1)*.5/out,.5,.022,STEEL)}
 rear();behind();return {H,near,u0,u1,T}
}
// A shirt, a dress, a folded cloth or a bag, cut along its outline on the sheet. Numbers are picture points: four corners, then the part to show.
const CUTS=[[[36,124,92,124,92,10,36,10,38,14,52,108],[20,62,36,50,40,10,10,34,20,36,16,16],[92,50,108,62,118,34,88,10,92,36,16,16]],[[48,56,80,56,80,10,48,10,50,14,28,38],[16,126,112,126,80,54,48,54,44,60,40,62]],[[24,126,104,126,106,8,22,8,26,10,76,114]],[[12,124,116,124,110,44,18,44,22,50,84,70],[34,46,40,46,46,20,40,20,24,54,20,10],[88,46,94,46,88,20,82,20,24,54,20,10],[40,26,88,26,82,18,46,18,24,54,20,10]]]
function hung(F,u,y,v,k,h,n){const [px,py]=PIC.hung(n),P=(a,b)=>[u+a/128*k,y+h*(1-b/128),v];for(const [a,b,c,d,e,f,g,i,x,z,w,t] of CUTS[n%4])F.face(P(a,b),P(c,d),P(e,f),P(g,i),[px+x,py+z,w,t],FULL)}
// Small goods on the counter and hung along the front edge.
export function trim(F,w,{H,near,u0,u1,T},r){
 const a=w/2-.03;for(let u=u0+.1;u<u1-.3;){const k=.26+r()*.34,h=.14+r()*.34;F.box(u+k/2,T,near+.34+r()*.2,k,h,.36,PIC.single(floor(r()*32)),FULL,PIC.carton(floor(r()*6)),FULL);u+=k+.02+r()*.1}
 for(let u=-a+.08;u<a-.2;){const k=.34+r()*.2,h=k*(1.05+r()*.5),v=-.02+r()*.12,y=H-.1-h-(r()<.3?h*.8:0);if(r()<.72)hung(F,u,y,v,k,h,floor(r()*16));u+=k*(.8+r()*.5)}
}

// Picks a board that is not among the last few, then steps on to one that no shop within 30 m has. shown: the numbers used just before,
// with the spot being worked on (at) and every board put up so far in this map cell (used).
const boards=(r,shown)=>()=>{let n=0;for(let i=0;i<6;i++){n=floor(r()*COUNT.board);if(!shown.includes(n))break}shown.push(n);if(shown.length>8)shown.shift()
 const [x,z]=shown.at,near=new Set();for(const q of shown.used)if((q[1]-x)**2+(q[2]-z)**2<900)near.add(q[0])
 for(let i=0;i<COUNT.board&&near.has(n);i++)n=(n+7)%COUNT.board
 shown.used.push([n,x,z]);return PIC.board(n)}
// The board on the roof of a stall, and now and then a big one on a steel frame above it.
export function hoarding(F,w,H,r,low,shown){
 const B=boards(r,shown),v=.16+r()*.3,h=.55+r()*.6,k=w*(.78+r()*.24);let y=H+.08+r()*.1;if(r()<.9){F.box((w-k)*(r()-.5),y,v,k,h,.07,B(),FULL,PIC.plain,STEEL,true,true);y+=h}
 if(low||r()>.36)return
 const K=min(w*1.35,2.4+r()*2.2),tall=r()<.3,hh=min(K*(tall?1.05:.36+r()*.2),6.9-y);y+=.1+r()*.7;F.box(0,y,v-.1,K,hh,.08,tall?PIC.poster(floor(r()*3)):B(),FULL,PIC.plain,STEEL,true,true)
 for(const s of [-.42,0,.42]){F.rod(s*K,H-.2,v-.2,s*K,y+hh*.95,v-.2,.035,STEEL);F.rod(s*K,H-.1,v-1.2,s*K,y+hh*.6,v-.2,.025,STEEL)}
}

// Goods on the ground: a sheet w wide and d deep with small things in rows, higher towards the back.
export function heap(F,u,v,w,d,r){
 const t=CLOTHS[floor(r()*10)],same=[CLOTHS[floor(r()*10)],CLOTHS[floor(r()*10)],CLOTHS[6]],pic=floor(r()*32),soft=r()<.55,size=.15+r()*.15,a=u-w/2,b=u+w/2,p=v-d/2,q=v+d/2,y=.02,k=r(),rows=max(1,round(d/.3));F.face([a,y,q],[b,y,q],[b,y,p],[a,y,p],PIC.cloth,t)
 for(let i=0;i<rows;i++)for(let x=a+.05;x<b-.14;){const s=size*(.85+r()*.3),c=same[floor(r()*3)],h=(.07+.07*r())*(k<.5?1:1.6)*(1+.7*(rows-1-i));F.box(x+s/2,y,p+(i+.5)*d/rows+(r()-.5)*.06,s,h,d/rows*.86,soft?PIC.cloth:PIC.single(pic),soft?c:FULL,soft?PIC.cloth:PIC.carton(pic%6),soft?c:FULL);x+=s+.01+r()*.04}
}
// Fruit on a sloping tray over crates.
export function tray(F,u,v,w,d,r){
 const a=u-w/2,b=u+w/2,p=v-d/2,q=v+d/2,y=.42+r()*.16,t=y+.34+r()*.14,f=PIC.fruit(floor(r()*3)),s=PIC.crate;F.face([a,0,q],[b,0,q],[b,y,q],[a,y,q],s,FULL);F.face([a,y,q],[b,y,q],[b,t,p],[a,t,p],f,FULL)
 F.face([b,0,q],[b,0,p],[b,t,p],[b,y,q],s,FULL);F.face([a,0,p],[a,0,q],[a,y,q],[a,t,p],s,FULL);F.face([b,0,p],[a,0,p],[a,t,p],[b,t,p],s,FULL)
}
export function drum(F,u,v,r){const k=[ink('#1f4fae'),ink('#1f5fb8'),ink('#2c6a4a'),ink('#35383b')][floor(r()*4)],R=.27,h=.78+r()*.14,n=7,at=i=>[u+cos(i/n*PI*2)*R,v-sin(i/n*PI*2)*R];for(let i=0;i<n;i++){const a=at(i),b=at(i+1);F.face([a[0],0,a[1]],[b[0],0,b[1]],[b[0],h,b[1]],[a[0],h,a[1]],PIC.plain,k);F.face([a[0],h,a[1]],[b[0],h,b[1]],[u,h,v],[u,h,v],PIC.plain,k)}}
export function boxes(F,u,v,r){const k=.34+r()*.16,tall=1+floor(r()*4),one=PIC.carton(floor(r()*6)),two=r()<.5?one:PIC.carton(floor(r()*6));let y=0;for(let i=0;i<tall;i++){const h=.22+r()*.2;F.box(u+(r()-.5)*.08,y,v+(r()-.5)*.05,k,h,.36,r()<.75?one:r()<.5?PIC.crate:PIC.single(floor(r()*32)),FULL,two,FULL);y+=h}}
export function sacks(F,u,v,r){const c=ink(['#b9a987','#cfc6b0','#a8926a','#e4e0d4'][floor(r()*4)]),w=.4;for(let i=0;i<2+r()*2;i++){const x=u+(i-.8)*.42,h=.42+r()*.25;F.face([x-w*.42,0,v+.2],[x+w*.42,0,v+.2],[x+w*.5,h*.55,v+.24],[x-w*.5,h*.55,v+.24],PIC.cloth,c);F.face([x-w*.5,h*.55,v+.24],[x+w*.5,h*.55,v+.24],[x+w*.32,h,v+.1],[x-w*.32,h,v+.1],PIC.cloth,c)
 F.face([x+w*.45,0,v+.2],[x+w*.45,0,v-.2],[x+w*.4,h,v-.1],[x+w*.4,h,v+.1],PIC.cloth,c);F.face([x-w*.45,0,v-.2],[x-w*.45,0,v+.2],[x-w*.4,h,v+.1],[x-w*.4,h,v-.1],PIC.cloth,c);F.face([x-w*.34,h-.03,v+.12],[x+w*.34,h-.03,v+.12],[x+w*.34,h-.03,v-.12],[x-w*.34,h-.03,v-.12],PIC.single([3,11,19,27][floor(r()*4)]),FULL)}}
export function umbrella(F,u,v,r){
 const t=SHADES[floor(r()*6)],white=r()<.45,R=1+r()*.4,y=2.02+r()*.2,lean=(r()-.5)*.24,n=8,top=[u+lean,y+.42,v],at=i=>{const a=i/n*PI*2;return [u+lean+cos(a)*R,y,v-sin(a)*R]};F.rod(u,0,v,u+lean,y+.36,v,.022,PALE)
 for(let i=0;i<n;i++){const a=at(i),b=at(i+1),c=white&&i%2?CLOTHS[6]:t[0];F.face(a,b,top,top,PIC.cloth,c);F.face(b,a,top,top,PIC.cloth,t[1]);F.face([a[0],y-.13,a[2]],[b[0],y-.13,b[2]],b,a,PIC.cloth,c)}
}
export function cart(F,u,v,r,ended){
 const c=ink(['#7a5a34','#5c6a70','#8a4a2c'][floor(r()*3)]),k=ink('#1c1c1c'),W=.3,n=8
 if(ended){F.face([u-.36,.1,v+.14],[u+.36,.1,v+.14],[u+.36,1.55,v-.08],[u-.36,1.55,v-.08],PIC.crate,c);F.face([u+.36,.1,v+.1],[u-.36,.1,v+.1],[u-.36,1.55,v-.12],[u+.36,1.55,v-.12],PIC.crate,c);for(const s of [-1,1])F.rod(u+s*.34,1.5,v-.08,u+s*.34,2,v-.14,.03,c)}
 else{F.box(u,.52,v,1.5,.07,.7,PIC.plain,c,PIC.plain,c,true,true);for(const s of [-1,1]){F.rod(u+.7,.56,v+s*.3,u+1.35,.85,v+s*.3,.025,c);F.rod(u-.55,0,v+s*.3,u-.55,.52,v+s*.3,.03,c)}for(let i=0;i<4;i++)F.box(u-.5+i*.32,.59,v+(r()-.5)*.2,.3,.2+r()*.5,.42,r()<.5?PIC.card:PIC.cloth,r()<.5?FULL:CLOTHS[floor(r()*10)],PIC.card,FULL)}
 for(const s of [-1,1]){const U=ended?u+s*.42:u+.1,V=v+s*.37,P=q=>ended?[U,.3+sin(q)*W,v-cos(q)*W]:[U+cos(q)*W,.3+sin(q)*W,V],M=ended?[U,.3,v]:[U,.3,V];for(let i=0;i<n;i++){const a=i/n*PI*2,b=(i+1)/n*PI*2;F.face(P(a),P(b),M,M,PIC.plain,k);F.face(P(b),P(a),M,M,PIC.plain,k)}}
}
// Steel railing along the kerb. Its bars are only worth drawing from close by.
export function railing(F,w,fine){
 if(!fine){for(const y of [.96,.2])F.rod(-w/2,y,0,w/2,y,0,.022,PALE);for(const u of [-w/2+.02,w/2-.02])F.rod(u,0,0,u,1,0,.028,PALE);return}
 const k=round(w/.15),r=.011;for(let i=1;i<k;i++){const u=-w/2+i*w/k;F.face([u-r,.2,0],[u+r,.2,0],[u+r,.96,0],[u-r,.96,0],PIC.plain,PALE);F.face([u+r,.2,0],[u-r,.2,0],[u-r,.96,0],[u+r,.96,0],PIC.plain,PALE)}
}

// A faded advert painted high on a bare side wall.
export function mural(F,L,H,r){const K=min(L*.8,3.5+r()*4),tall=r()<.35,h=min(H*.5,K*(tall?1.1:.3+r()*.12));F.box((L-K)*(r()-.5)*.6,max(3.4,(H-h)*(.45+r()*.4)),.03,K,h,.03,tall?PIC.poster(floor(r()*3)):PIC.board(floor(r()*COUNT.board)),ink('#e8e0d0',.5),PIC.plain,STEEL)}
// ---- Signs and cloth on the front of a shop building. L: length of the wall, G: height of the first slab, H: height of the building.
// o: {shops, floors, step: height of a floor, main: on a main road, lower: a narrow lane, roof: flat roof, rails: balconies upstairs, which would hide a board on the wall}
export function shopfront(F,L,o,r,shown){
 const {G,H,shops:k,floors,step}=o,w=L/k,B=boards(r,shown)
 for(let i=0;i<k;i++){
  const c=(i+.5)*w-L/2,out=.1+r()*.22,tall=max(.5,G-2.9)*(.84+r()*.16),W=w-.08-r()*.2;F.box(c,2.84,out/2,W,tall,out,B(),FULL,PIC.plain,STEEL,false)
  // Cloth or tin over the door.
  const q=r();if(q<.5){const t=q<.26?TARP[floor(r()*10)]:TIN[floor(r()*6)],far=.9+r()*.7,pic=q<.26?r()<.4?PIC.stripe:PIC.cloth:r()<.4?PIC.rust:PIC.tin,d=.3+r()*.35;F.slope(c,w-.1,2.84,out,2.84-d,out+far,pic,t[0],t[1]);F.face([c-w/2+.05,2.7-d,out+far],[c+w/2-.05,2.7-d,out+far],[c+w/2-.05,2.84-d,out+far],[c-w/2+.05,2.84-d,out+far],pic,t[0])}
  // The business upstairs has a board of its own, and so has the one above it.
  if(!o.rails&&floors>1&&r()<.72){const h=.75+r()*.95,K=w*(.5+r()*.48);F.box(c+(w-K)*(r()-.5),G+.14+r()*.14,.05+r()*.12,K,h,.1,B(),FULL,PIC.plain,STEEL)}
  if(!o.rails&&floors>2&&r()<.34){const K=min(w*.94,1.8+r()*2.4);F.box(c+(w-K)*(r()-.5),G+step*(1+floor(r()*(floors-2)))-.35,.06,K,K*.27+r()*.5,.1,B(),FULL,PIC.plain,STEEL)}
 }
 // Tall signs on brackets, standing out over the pavement.
 const edge=()=>(r()<.5?-1:1)*(L/2-.25-r()*min(.9,L*.15))
 const both=(u,y,v0,d,h,pic)=>{const t=.07;F.face([u+t,y,v0+d],[u+t,y,v0],[u+t,y+h,v0],[u+t,y+h,v0+d],pic,FULL);F.face([u-t,y,v0],[u-t,y,v0+d],[u-t,y+h,v0+d],[u-t,y+h,v0],pic,FULL);F.face([u-t,y,v0+d],[u+t,y,v0+d],[u+t,y+h,v0+d],[u-t,y+h,v0+d],PIC.plain,STEEL);F.face([u+t,y,v0],[u-t,y,v0],[u-t,y,v0+d],[u+t,y,v0+d],PIC.plain,DARK)}
 if(floors>1&&r()<(o.main?.62:.42)){const h=min(H-G+.6,2.4+r()*4.4),d=max(.55,min(o.lower?.7:1.15,h*.24)),u=edge(),y=G+.45+r()*max(0,H-G-h);both(u,y,.35,d,h,PIC.upright(floor(r()*COUNT.upright)));for(let i=0;i<2+(h>4);i++)F.rod(u,y+h*(.15+.35*i),0,u,y+h*(.15+.35*i),.4,.025,STEEL)}
 for(let i=0;i<2;i++)if(r()<(i?.25:.45)){const u=edge(),d=o.lower?.8:1.1+r()*.5,h=.35+r()*.35,y=2.95+i*.9+r()*.8;both(u,y,.25,d,h,B());F.rod(u,y+h+.04,0,u,y+h+.04,.25+d,.02,STEEL)}
 // A board on the roof. Nearly every one-storey shop has one.
 if(o.roof&&L>2.6&&floors<5&&r()<(floors<2?.85:.2)){const K=min(L*.95,3+r()*3),h=K*(.28+r()*.25),y=floors<2?H+.1:H+1.05;F.box(0,y,-.1,K,h,.1,B(),FULL,PIC.plain,STEEL,true,true);for(const s of [-.4,.4])F.rod(s*K,H-.2,-.18,s*K,y+h*.5,-.18,.04,STEEL)}
}
