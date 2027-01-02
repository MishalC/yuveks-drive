// Words on boards, and the picture sheet they are drawn on. English names come from the map. Sinhala and Tamil are added only for
// names in these lists: a local reader should check them. Tamil is left empty where its spelling was not certain.
// A name that is not listed stays in English, or in Sinhala where the map has that.
import * as T from 'three'

// Towns: English, Sinhala, Tamil.
export const TOWNS=Object.fromEntries(`Colombo|කොළඹ|கொழும்பு
Kandy|මහනුවර|கண்டி
Galle|ගාලු|காலி
Negombo|මීගමුව|நீர்கொழும்பு
Horana|හොරණ|ஹொரணை
Avissawella|අවිස්සාවේල්ල|அவிசாவளை
Gampaha|ගම්පහ|கம்பஹா
Ja-Ela|ජා ඇල|ஜா-எல
Piliyandala|පිළියන්දල|பிலியந்தலை
Biyagama|බියගම|பியகம
Pannipitiya|පන්නිපිටිය|
Kaduwela|කඩුවෙල|கடுவெல
Athurugiriya|අතුරුගිරිය|
Kadawatha|කඩවත|
Hanwella|හංවැල්ල|
Malwana|මල්වාන|
Maharagama|මහරගම|மஹரகம
Kottawa|කොට්ටාව|கொட்டாவ
Homagama|හෝමාගම|ஹோமாகம
Malabe|මාලබේ|மாலபே
Talawatugoda|තලවතුගොඩ|தலவத்துகொட
Ragama|රාගම|ராகம
Nawala|නාවල|நாவல
Kotte|කෝට්ටේ|கோட்டே
Dehiwala|දෙහිවල|தெஹிவளை
Pelawatte|පැලවත්ත|பெலவத்த
Kiribathgoda|කිරිබත්ගොඩ|கிரிபத்கொட
Wattala|වත්තල|வத்தளை
Fort|කොටුව|கோட்டை
Pettah|පිටකොටුව|புறக்கோட்டை
Borella|බොරැල්ල|பொரளை
Wellawatte|වැල්ලවත්ත|வெள்ளவத்தை
Mount Lavinia|ගල්කිස්ස|கல்கிசை
Moratuwa|මොරටුව|மொரட்டுவ
Panadura|පානදුර|பாணந்துறை
Nugegoda|නුගේගොඩ|நுகேகொட
Battaramulla|බත්තරමුල්ල|பத்தரமுல்ல
Rajagiriya|රාජගිරිය|ராஜகிரிய
Kelaniya|කැලණිය|களனி`.split('\n').map(l=>{const [e,s,t]=l.split('|');return [e,[s,t]]}))
TOWNS.Dehiwela=TOWNS.Dehiwala;TOWNS.Jaela=TOWNS['Ja-Ela']
const ROADS=Object.fromEntries(`Marine Drive|මැරීන් ඩ්‍රයිව්|மரைன் டிரைவ்
High Level Road|හයිලෙවල් පාර|ஹைலெவல் வீதி
Negombo Road|මීගමු පාර|நீர்கொழும்பு வீதி
Main Street|ප්‍රධාන වීදිය|பிரதான வீதி
York Street|යෝක් වීදිය|யோர்க் வீதி
Station Road|දුම්රියපොළ පාර|புகையிரத நிலைய வீதி
Hospital Road|රෝහල පාර|வைத்தியசாலை வீதி
Parliament Road|පාර්ලිමේන්තු පාර|பாராளுமன்ற வீதி
Baseline Road|බේස්ලයින් පාර|பேஸ்லைன் வீதி
Havelock Road|හැව්ලොක් පාර|ஹெவ்லொக் வீதி
Bauddhaloka Mawatha|බෞද්ධාලෝක මාවත|பௌத்தாலோக மாவத்தை
Olcott Mawatha|ඕල්කට් මාවත|ஓல்கொட் மாவத்தை
Independence Avenue|නිදහස් මාවත|சுதந்திர மாவத்தை
Sri Jayewardenepura Mawatha|ශ්‍රී ජයවර්ධනපුර මාවත|ஸ்ரீ ஜயவர்தனபுர மாவத்தை
Janadhipathi Mawatha|ජනාධිපති මාවත|ஜனாதிபதி மாவத்தை
R. A. de Mel Mawatha|ආර්. ඒ. ද මැල් මාවත|ஆர். ஏ. டி மெல் மாவத்தை
D. R. Wijewardene Mawatha|ඩී. ආර්. විජේවර්ධන මාවත|டி. ஆர். விஜேவர்தன மாவத்தை
Elvitigala Mawatha|ඇල්විටිගල මාවත|எல்விட்டிகல மாவத்தை
Vihara Mawatha|විහාර මාවත|
Samagi Mawatha|සමගි මාවත|
Jayanthi Mawatha|ජයන්ති මාවත|
Suhada Mawatha|සුහද මාවත|
Rajasinghe Mawatha|රාජසිංහ මාවත|ராஜசிங்க மாவத்தை`.split('\n').map(l=>{const [e,s,t]=l.split('|');return [e,[s,t]]}))

// Gives [Sinhala, Tamil, English]. Parts that are not known are empty.
export function wording(name){
 const n=name.replace(/\s*\(.*?\)/g,'').replace(/^.*bus route:/,'').replace(/\broad$/,'Road').replace(/\blane$/,'Lane').trim(),s=/[\u0D80-\u0DFF]/.test(n)
 if(s)return [n.replace(/[A-Za-z]+/g,'').trim(),'',n.replace(/[\u0D80-\u0DFF\u200C\u200D]+/g,'').trim()]
 if(ROADS[n])return [...ROADS[n],n]
 const lane=/^(\d+)(st|nd|rd|th) Lane$/.exec(n);if(lane)return [lane[1]+' වන පටුමග',lane[1]+'ஆம் ஒழுங்கை',n]
 const road=/^(Old |New )?(.+) Road$/.exec(n)
 if(road){const list=road[2].split(/\s*[-–]\s*(?!Ela)/).map(w=>TOWNS[w.trim()]);if(list.every(Boolean))return [(road[1]==='Old '?'පැරණි ':road[1]?'නව ':'')+list.map(w=>w[0]).join(' - ')+' පාර',list.every(w=>w[1])?(road[1]==='Old '?'பழைய ':road[1]?'புதிய ':'')+list.map(w=>w[1]).join(' - ')+' வீதி':'',n]}
 return ['','',n]
}

const FONT='LocalSI, LocalTA, Arial'
const fit=(g,text,x,y,wide,size,weight='bold')=>{g.font=`${weight} ${size}px ${FONT}`;const w=g.measureText(text).width;if(w>wide){g.save();g.translate(x,y);g.scale(Math.max(.62,wide/w),1);g.fillText(text,0,0,wide/Math.max(.62,wide/w));g.restore()}else g.fillText(text,x,y)}
export const NAME=[256,112]
// One name board, blue with a white rim, a line of text at a time.
export function* paintName(g,name){
 const [W,H]=NAME,[s,t,e]=wording(name),rows=[[s,31],[t,27],[e,31]].filter(r=>r[0])
 g.fillStyle='#173a7c';g.fillRect(0,0,W,H);g.strokeStyle='#e9ebe8';g.lineWidth=3;g.strokeRect(5.5,5.5,W-11,H-11);g.fillStyle='#f2f3ef';g.textAlign='center';g.textBaseline='middle'
 const grow=rows.length===1?1.35:rows.length===2?1.15:1,step=(H-20)/rows.length;for(const [i,[v,size]] of rows.entries()){yield;fit(g,v,W/2,11+step*(i+.52),W-26,size*grow*(rows.length===3?.92:1))}
}

// The fixed half of the sheet. Returns the place of each picture as [x, y, width, height] in pixels.
export function paintSheet(g,places){
 const spots={};let X=0,Y=0,row=0
 const tile=(name,w,h,draw)=>{if(X+w>1024){X=0;Y+=row;row=0}spots[name]=[X,Y,w,h];g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,w,h);g.clip();g.textAlign='center';g.textBaseline='middle';draw(w,h);g.restore();X+=w;row=Math.max(row,h)}
 const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},grime=(w,h,k=1)=>{for(let i=0;i<w/9;i++){g.fillStyle=`rgba(40,30,20,${.05*k})`;g.fillRect(Math.abs(Math.sin(i*12.9898)*43758.5)%1*w,0,1+i%5,h*(.3+Math.abs(Math.sin(i*7.1))*.7))}}
 const bus=(x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#173a7c';g.beginPath();g.roundRect(-30,-26,60,46,7);g.fill();fill('#f2f3ef',-25,-20,15,16);fill('#f2f3ef',-7,-20,14,16);fill('#f2f3ef',10,-20,15,16);fill('#f2f3ef',-26,4,52,3);g.fillStyle='#173a7c';for(const q of [-16,16]){g.beginPath();g.arc(q,21,7,0,7);g.fill();g.fillStyle='#f2f3ef';g.beginPath();g.arc(q,21,2.6,0,7);g.fill();g.fillStyle='#173a7c'}g.restore()}
 const round=(name,draw)=>tile(name,128,128,()=>{g.clearRect(0,0,128,128);g.beginPath();g.arc(64,64,61,0,7);g.clip();draw()})
 const arrow=(name,a)=>tile(name,64,64,()=>{fill('#12508f',0,0,64,64);g.translate(32,32);g.rotate(a);g.fillStyle='#f4f4ee';g.beginPath();g.moveTo(0,-25);g.lineTo(19,-3);g.lineTo(7,-3);g.lineTo(7,24);g.lineTo(-7,24);g.lineTo(-7,-3);g.lineTo(-19,-3);g.fill()})
 const board=(name,s,t,e,bg,fg,more)=>tile(name,256,80,(w,h)=>{fill(bg,0,0,w,h);if(more)fill(more,0,h-7,w,7);g.fillStyle=fg;fit(g,s+'   '+t,w/2,25,w-16,27);fit(g,e,w/2,57,w-20,27,'900');grime(w,h,1.4)})
 const poster=(name,top,bg,fg,draw)=>tile(name,160,256,(w,h)=>{fill(bg,0,0,w,h);draw(w,h);g.fillStyle=fg;fit(g,top,w/2,30,w-16,24,'900')})
 tile('stop',192,256,(w,h)=>{fill('#173a7c',0,0,w,h);fill('#f2f3ef',22,18,w-44,116);bus(w/2,76,1.75);g.fillStyle='#f2f3ef';fit(g,'බස් නැවතුම',w/2,160,w-20,30);fit(g,'பஸ் தரிப்பிடம்',w/2,195,w-20,26);fit(g,'BUS STOP',w/2,230,w-20,29)})
 // Posters for shelters and poles. Generic names already used in the game.
 poster('teaPoster','CEYLON TEA','#0f5a50','#fff4d6',(w,h)=>{g.fillStyle='#ecd9a5';g.beginPath();g.ellipse(80,172,52,14,0,0,7);g.fill();g.fillStyle='#f6f1e2';g.beginPath();g.moveTo(42,118);g.lineTo(118,118);g.quadraticCurveTo(114,168,80,170);g.quadraticCurveTo(46,168,42,118);g.fill();g.fillStyle='#8a3f16';g.beginPath();g.ellipse(80,119,37,8,0,0,7);g.fill();g.fillStyle='#fff4d6';fit(g,'සිලෝන් තේ',80,212,140,22);fit(g,'இலங்கை தேநீர்',80,237,140,19)})
 poster('curryPoster','RICE & CURRY','#b6401f','#fff1b8',(w,h)=>{g.fillStyle='#f4efe2';g.beginPath();g.arc(80,136,58,0,7);g.fill();for(const [x,y,r,c] of [[80,136,26,'#fbf7ea'],[46,118,15,'#c8761d'],[110,112,15,'#6b2f17'],[56,166,15,'#4d7a2c'],[106,164,15,'#d9a22e'],[80,98,12,'#a62a1c']]){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.fillStyle='#fff1b8';fit(g,'බත් සහ කරි',80,212,140,22);fit(g,'சோறும் கறியும்',80,237,140,19)})
 // Tickets behind glass: rows of small printed slips.
 tile('tickets',256,128,(w,h)=>{fill('#d9d4c4',0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<8;i++){const c=['#d8402f','#2f79b8','#e8b32c','#3d9152','#a34a97','#e7772b'][(i*2+j*3)%6],x=4+i*31.4,y=4+j*31;fill(c,x,y,28,27);fill('#f7f2df',x+2,y+13,24,11);fill('#33343a',x+4,y+16,13,2);fill('#33343a',x+4,y+20,18,1.5);g.fillStyle='#fff8';g.beginPath();g.arc(x+20,y+7,4.5,0,7);g.fill()}})
 board('coconut','තැඹිලි','செவ்விளநீர்','KING COCONUT','#e3a21f','#1e4a22','#1e6a34')
 tile('fascia',832,64,(w,h)=>{fill('#1c4b86',0,0,w,h);g.fillStyle='#f4f3ec';fit(g,'බස් නැවතුම',w*.17,34,w*.27,34);fit(g,'பஸ் தரிப்பிடம்',w*.5,34,w*.31,31);fit(g,'BUS STOP',w*.83,34,w*.27,34);grime(w,h)})
 tile('post',128,64,(w,h)=>{fill('#a81a16',0,0,w,h);g.fillStyle='#f4e9c9';fit(g,'තැපැල්  தபால்',w/2,20,w-10,22);fit(g,'POST',w/2,46,w-10,24)})
 // Round signs sit on a clear ground, which the shader cuts away.
 round('fifty',()=>{fill('#c01a1e',0,0,128,128);g.fillStyle='#f3f2ec';g.beginPath();g.arc(64,64,46,0,7);g.fill();g.fillStyle='#151515';g.font='bold 58px Arial';g.fillText('50',64,67)})
 round('noPark',()=>{fill('#c01a1e',0,0,128,128);g.fillStyle='#1c4f9c';g.beginPath();g.arc(64,64,48,0,7);g.fill();g.translate(64,64);g.rotate(Math.PI/4);fill('#c01a1e',-50,-7,100,14)})
 round('back',()=>fill('#8b9092',0,0,128,128))
 arrow('ahead',0);arrow('left',-Math.PI/2);arrow('right',Math.PI/2)
 board('fruit','පළතුරු','பழங்கள்','FRUIT','#1f6b3a','#fbf0c4','#e0a52a');board('lottery','ලොතරැයි','லொத்தர்','LOTTERY','#b3201d','#ffe26a','#1b3e86');board('tea','තේ','தேநீர்','TEA','#173f6b','#f6efda','#c99a2e')
 tile('plate',184,128,(w,h)=>{fill('#12508f',0,0,w,h);g.strokeStyle='#eef0ec';g.lineWidth=3;g.strokeRect(5,5,w-10,h-10)})
 // Direction rows: both local scripts above the English name.
 for(const e of places){const [s,t]=TOWNS[e];tile('to '+e,256,64,(w,h)=>{fill('#12508f',0,0,w,h);g.fillStyle='#f4f4ee';g.textAlign='left';g.font=`bold 23px ${FONT}`;g.fillText(s,4,19,122);g.fillText(t,130,19,122);g.font='bold 29px Arial';g.fillText(e,4,47,246)})}
 return spots
}
// Half the width and height again, averaged as light and not as stored numbers, like the graphics card does it.
const LIGHT=Float32Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),STORED=Uint8Array.from({length:4097},(_,i)=>{const v=i/4096;return Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055))})
function halve(a,b){
 const {data:p,width:W}=a,{data:q,width:w,height:h}=b
 for(let y=0,o=0;y<h;y++)for(let x=0;x<w;x++,o+=4){const i=(y*2*W+x*2)*4,j=i+W*4;for(let c=0;c<3;c++)q[o+c]=STORED[(LIGHT[p[i+c]]+LIGHT[p[i+4+c]]+LIGHT[p[j+c]]+LIGHT[p[j+4+c]])*1024+.5|0];q[o+3]=255}
}

// The fixed pictures have a sheet of their own. Road names change as you drive, so they share a second one. A new name is made in
// small steps, one a frame, and only its own rectangle is sent to the graphics card, in five sizes.
export function createSheet(r,places){
 const board=document.createElement('canvas');board.width=board.height=1024
 const spots=paintSheet(board.getContext('2d'),places),map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const rects=Object.fromEntries(Object.entries(spots).map(([k,[x,y,w,h]])=>[k,[(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024]]))
 const [W,H]=NAME,SIZES=5,COLS=4,ROWS=Math.floor(1024/H),slots=Array.from({length:COLS*ROWS},()=>({name:null,used:0}))
 const names=new T.DataTexture(null,1024,1024);names.mipmaps=Array.from({length:SIZES},(_,i)=>{const n=1024>>i,data=new Uint8Array(n*n*4);new Uint32Array(data.buffer).fill(0xff7c3a17);return {data,width:n,height:n}})
 names.colorSpace=T.SRGBColorSpace;names.magFilter=T.LinearFilter;names.minFilter=T.LinearMipmapLinearFilter;names.anisotropy=8;names.needsUpdate=true;r.initTexture(names);for(const m of names.mipmaps)m.data=null
 const small=document.createElement('canvas');small.width=W;small.height=H
 const pen=small.getContext('2d',{willReadFrequently:true}),sizes=Array.from({length:SIZES},(_,i)=>({data:new Uint8Array((W>>i)*(H>>i)*4),width:W>>i,height:H>>i})),wanted=new Map()
 const gl=r.getContext(),card=r.properties.get(names).__webglTexture
 let pass=1,job=null
 // Sends one size of a board. Written out here because copyTextureToTexture waits for answers from the graphics card on every call.
 function send(i,x,y){
  const {data,width,height}=sizes[i];r.state.bindTexture(gl.TEXTURE_2D,card);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)
  gl.texSubImage2D(gl.TEXTURE_2D,i,x>>i,y>>i,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);r.state.unbindTexture()
 }
 function* make(text,slot){
  const k=slots.indexOf(slot),x=k%COLS*W,y=Math.floor(k/COLS)*H
  slot.name=null;yield* paintName(pen,text);yield;sizes[0].data=pen.getImageData(0,0,W,H).data;yield;halve(sizes[0],sizes[1]);yield;for(let i=2;i<SIZES;i++)halve(sizes[i-1],sizes[i])
  for(let i=0;i<SIZES;i++){yield;send(i,x,y)}
  // Top row first, so the height runs backwards. Two is added to the first number to tell the shader which sheet to read.
  slot.name=text;slot.used=pass;slot.rect=[2+(x+1)/1024,(y+H-1)/1024,(W-2)/1024,-(H-2)/1024]
 }
 for(const _ of make('High Level Road',slots[0]));slots[0].name=null;slots[0].used=0 // one practice board while loading, because the first is always slow
 return {map,names,rects,
  // Called before each choice of what to draw. name() gives the place of a name, or null while it is being made.
  fresh(){pass++;wanted.clear()},
  name(text,away,shown){const q=slots.find(q=>q.name===text);if(q){q.used=Math.max(q.used,shown?pass:pass-.5);return q.rect}if(job?.text!==text){const w=wanted.get(text);if(!w||w.away>away)wanted.set(text,{away,shown:shown||!!w?.shown})}return null},
  // One step, or everything that is wanted. True when a name was finished.
  work(all){
   let done=false
   do{
    if(!job){
     let text=null,near=1e9;for(const [t,w] of wanted)if(w.away<near){near=w.away;text=t}if(text===null)break
     let slot=slots[0];for(const q of slots)if(q.used<slot.used)slot=q
     const {shown}=wanted.get(text);wanted.delete(text);if(slot.used>=(shown?pass:pass-.5))continue // every place is in use
     job={text,steps:make(text,slot)}
    }
    if(job.steps.next().done){job=null;done=true}
   }while(all)
   return done
  }}
}
