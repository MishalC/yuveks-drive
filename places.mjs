// Builds docs/places.dat, the search list of the whole map, and docs/places-start.json.
// usage: node places.mjs <folder for the raw download, outside the repo>
// The download is one Overpass request. It is kept, so a later run needs no network. It is data from outside: only parsed.
import fs from 'node:fs'
import path from 'node:path'
import {gzipSync,gunzipSync} from 'node:zlib'
import {decode} from './route.js'
import {plain,addressLine,suburbOf} from './places.js'

const QUERY=`[out:json][timeout:180][maxsize:268435456][bbox:6.664,79.818,7.170,80.080];
(
 nwr[place][name];
 nwr[name][amenity];
 nwr[name][shop];
 nwr[name][tourism];
 nwr[name][leisure];
 nwr[name][office];
 nwr[name][historic];
 nwr[name][healthcare];
 nwr[name][railway~"^(station|halt)$"];
 nwr[name][public_transport=station];
 nwr[name][man_made];
 nwr[name][natural~"^(beach|peak|water)$"];
 nwr[name][landuse~"^(cemetery|religious|retail|commercial|industrial|recreation_ground|education|military)$"];
 nwr[name][aeroway];
 nwr[name][building];
);
out tags center qt;
way[highway][name][~"^name:(si|ta)$"~"."];
out tags qt;`

const folder=process.argv[2]
if(!folder)throw Error('usage: node places.mjs <folder for the raw download>')
const raw=path.join(folder,'osm.json')
if(!fs.existsSync(raw)){
 fs.mkdirSync(folder,{recursive:true})
 const res=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'User-Agent':'map-search-build/1.0'},body:new URLSearchParams({data:QUERY})})
 if(!res.ok)throw Error('Overpass answered '+res.status+': '+(await res.text()).slice(0,400))
 const text=await res.text(),got=JSON.parse(text)
 if(got.remark)throw Error('Overpass stopped early: '+got.remark)
 fs.writeFileSync(raw,text)
}
const {elements,osm3s}=JSON.parse(fs.readFileSync(raw,'utf8'))
console.log('raw elements',elements.length,'data from',osm3s?.timestamp_osm_base)

// ---- what kind of place: [label shown, extra words that find it, rank: 1 area, 2 big, 3 useful, 5 eating, 6 other]
const K={
 main:['','',0],city:['City','town area',1],town:['Town','area',1],suburb:['Suburb','area',1],village:['Village','area',1],hood:['Neighbourhood','area',1],junction:['Junction','area',1],
 station:['Railway station','train',2],airport:['Airport','',2],hospital:['Hospital','',2],university:['University','campus',2],mall:['Shopping mall','mall centre',2],stadium:['Stadium','ground',2],
 museum:['Museum','gallery',2],sight:['Attraction','sight',2],beach:['Beach','sea',2],park:['Park','garden',2],market:['Market','pola',2],
 school:['School','vidyalaya college',3],college:['College','institute',3],temple:['Temple','buddhist vihara viharaya',3],kovil:['Kovil','hindu temple',3],church:['Church','christian',3],mosque:['Mosque','masjid',3],worship:['Place of worship','',3],
 government:['Government office','',3],police:['Police station','',3],post:['Post office','',3],fuel:['Fuel station','petrol filling shed',3],super:['Supermarket','grocery',3],hotel:['Hotel','',3],guest:['Guest house','hotel hostel',3],
 bank:['Bank','',3],bus:['Bus station','bus stand',3],library:['Library','',3],cinema:['Cinema','film theatre',3],theatre:['Theatre','',3],hall:['Hall','centre convention',3],embassy:['Embassy','high commission',3],water:['Lake','water',3],
 street:['','street road',4],
 restaurant:['Restaurant','food',5],cafe:['Café','cafe coffee',5],fastfood:['Fast food','restaurant',5],
 clinic:['Clinic','doctor medical',6],pharmacy:['Pharmacy','medical',6],cemetery:['Cemetery','',6],historic:['Historic place','',6],tower:['Tower','',6],office:['Office','',6],shop:['Shop','store',6],industry:['Industrial area','',6],sports:['Sports','playground pool gym',6],building:['Building','',6],other:['','',6]
}
const FAITH={buddhist:'temple',hindu:'kovil',christian:'church',muslim:'mosque'}
const AREA={city:'city',town:'town',suburb:'suburb',quarter:'suburb',village:'village',neighbourhood:'hood',hamlet:'hood',locality:'hood',isolated_dwelling:'other',junction:'junction'}
// Not places to drive to.
const SKIP=/^(atm|parking|parking_entrance|parking_space|toilets|bench|waste_basket|waste_disposal|drinking_water|telephone|post_box|vending_machine|bicycle_parking|motorcycle_parking|shelter|letter_box|water_point|clock)$/

function kindOf(t){
 const a=t.amenity
 if(t.place)return AREA[t.place]
 if(a&&SKIP.test(a))return
 if(t.railway==='station'||t.railway==='halt'||t.building==='train_station')return 'station'
 if(t.aeroway)return t.aeroway==='aerodrome'||t.aeroway==='terminal'?'airport':undefined
 if(a==='bus_station')return 'bus'
 if(t.public_transport==='station')return t.train==='yes'||/railway/i.test(t.name)?'station':'bus'
 if(a==='hospital'||t.healthcare==='hospital'||t.building==='hospital')return 'hospital'
 if(a==='university'||t.building==='university')return 'university'
 if(t.shop==='mall')return 'mall'
 if(t.leisure==='stadium')return 'stadium'
 if(t.tourism==='museum'||t.tourism==='gallery')return 'museum'
 if(t.tourism==='attraction'||t.tourism==='zoo'||t.tourism==='theme_park'||t.tourism==='viewpoint'||t.tourism==='aquarium')return 'sight'
 if(t.natural==='beach')return 'beach'
 if(t.leisure==='park'||t.leisure==='garden'||t.leisure==='nature_reserve')return 'park'
 if(a==='marketplace')return 'market'
 if(a==='school'||a==='kindergarten'||t.building==='school')return 'school'
 if(a==='college')return 'college'
 if(a==='place_of_worship'||t.building==='temple'||t.building==='church'||t.building==='mosque')return FAITH[t.religion]||(t.building==='church'?'church':t.building==='mosque'?'mosque':t.building==='temple'?'temple':'worship')
 if(a==='police')return 'police'
 if(a==='post_office')return 'post'
 if(t.office==='diplomatic'||a==='embassy')return 'embassy'
 if(t.office==='government'||a==='townhall'||a==='courthouse'||t.building==='government')return 'government'
 if(a==='fuel')return 'fuel'
 if(t.shop==='supermarket')return 'super'
 if(t.tourism==='hotel'||t.tourism==='resort'||t.building==='hotel'&&!a&&!t.shop)return 'hotel'
 if(t.tourism==='guest_house'||t.tourism==='hostel'||t.tourism==='motel'||t.tourism==='apartment')return 'guest'
 if(a==='bank')return 'bank'
 if(a==='library')return 'library'
 if(a==='cinema')return 'cinema'
 if(a==='theatre')return 'theatre'
 if(a==='community_centre'||a==='conference_centre'||a==='events_venue'||a==='exhibition_centre')return 'hall'
 if(a==='restaurant'||a==='food_court')return 'restaurant'
 if(a==='cafe'||a==='ice_cream')return 'cafe'
 if(a==='fast_food')return 'fastfood'
 if(a==='pharmacy'||t.healthcare==='pharmacy'||t.shop==='chemist')return 'pharmacy'
 if(a==='clinic'||a==='doctors'||a==='dentist'||t.healthcare)return 'clinic'
 if(a==='grave_yard'||t.landuse==='cemetery')return 'cemetery'
 if(t.natural==='water')return 'water'
 if(t.historic)return 'historic'
 if(t.man_made==='tower'||t.man_made==='lighthouse')return 'tower'
 if(t.shop)return 'shop'
 if(t.office)return 'office'
 if(t.leisure)return 'sports'
 if(t.landuse==='industrial'||t.man_made==='works')return 'industry'
 if(t.building)return 'building'
 return 'other'
}

// ---- names and addresses, only ever treated as text
const clean=s=>String(s??'').replace(/[\u0000-\u001f\u007f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,90)
const latin=s=>/[A-Za-z]/.test(s)
const title=s=>s.replace(/(^|\s)([a-z])(?=[a-z])/g,(m,a,b)=>a+b.toUpperCase())
const street=s=>title(clean(s).replace(/,?\s*Sri Lanka\.?$/i,'').replace(/[,.;\s]+$/,''))

const atlas=JSON.parse(fs.readFileSync('docs/atlas.json'))
const covered=new Set(atlas.keys),onMap=(x,z)=>covered.has(Math.floor(x/1000)+'_'+Math.floor(z/1000))
const metres=q=>{const {lat,lon}=q.center??q;return [Math.round((lon-79.854)*110500),Math.round((6.89-lat)*110600)]}

// Suburbs, towns and villages that an address can end with.
const hubs=[]
for(const q of elements){
 const t=q.tags,name=clean(t?.['name:en']||t?.name)
 if(!t?.place||!latin(name)||name==='Colombo')continue
 const major=/^(city|town|suburb|village)$/.test(t.place),minor=/^(quarter|neighbourhood|hamlet)$/.test(t.place)
 if(major||minor){const [x,z]=metres(q);hubs.push([name,x,z,major?1:0])}
}

// OpenStreetMap has no suburb point for some places, such as Mount Lavinia and Panadura, though many addresses there name them.
// Such a name goes in the middle of the addresses that use it, unless it is only another spelling of a suburb next to it.
const localities=new Set(hubs.map(h=>plain(h[0])))
{
 const named=new Map(),skeleton=s=>plain(s).replace(/[aeiouh ]/g,'')
 for(const q of elements){
  const t=q.tags,name=clean(t?.['addr:suburb']||t?.['addr:city'])
  if(!name)continue
  localities.add(plain(name))
  if(!/^[A-Za-z][A-Za-z -]+$/.test(name)||/colombo|kotte|\bwp$/i.test(name))continue
  const k=plain(name);if(!named.has(k))named.set(k,{name:title(name),at:[]});named.get(k).at.push(metres(q))
 }
 const middle=list=>list.sort((a,b)=>a-b)[list.length>>1]
 for(const [k,{name,at}] of [...named].sort()){
  if(at.length<12||hubs.some(h=>plain(h[0])===k))continue
  const x=middle(at.map(p=>p[0])),z=middle(at.map(p=>p[1]))
  if(!hubs.some(h=>skeleton(h[0])===skeleton(name)&&Math.hypot(h[1]-x,h[2]-z)<3000))hubs.push([name,x,z,1])
 }
}

// Every named stretch of road in the network, in 200 m cells.
const net=decode(gunzipSync(fs.readFileSync('docs/map/net.dat'))),cells=new Map(),C=200
for(const road of net.roads){
 const name=clean(net.names[road.name]);if(!name)continue
 for(let i=2;i<road.p.length;i+=2){
  const s=[road.p[i-2],road.p[i-1],road.p[i],road.p[i+1],name]
  for(let I=Math.floor(Math.min(s[0],s[2])/C);I<=Math.floor(Math.max(s[0],s[2])/C);I++)for(let J=Math.floor(Math.min(s[1],s[3])/C);J<=Math.floor(Math.max(s[1],s[3])/C);J++){const k=I+'_'+J;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(s)}
 }
}
function nearestRoad(x,z,reach=250){
 let name='',far=reach
 for(let I=Math.floor((x-reach)/C);I<=Math.floor((x+reach)/C);I++)for(let J=Math.floor((z-reach)/C);J<=Math.floor((z+reach)/C);J++)for(const [ax,az,bx,bz,n] of cells.get(I+'_'+J)||[]){
  if(/Expressway/i.test(n))continue
  const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-ax-dx*t,z-az-dz*t)
  if(d<far){far=d;name=n}
 }
 return name
}

// ---- the places. Each: name, kind, x, z, street, area, number, postcode, other spellings.
const found=[]
for(const q of elements){
 const t=q.tags;if(!t||t.highway&&!t.amenity&&!t.place)continue
 const kind=kindOf(t),name=clean(t['name:en']||t.name)
 if(!kind||name.replace(/[^\p{L}]/gu,'').length<2||/^(block|ward|building|wing|unit|shop|room|gate|house|toilet)\b.{0,5}$/i.test(name)||name==='Colombo'&&!t.place)continue
 const [x,z]=metres(q);if(!onMap(x,z))continue
 const tagged=street(t['addr:street']),full=clean(t['addr:full']),city=clean(t['addr:city']).replace(/\s+WP$/,'')
 // Failing a street tag, a short written out address is used as it stands, and failing that the nearest named road.
 const written=!tagged&&full.length<=60&&!/\d{6}/.test(full)?street(full):''
 const road=tagged||written||nearestRoad(x,z)
 const area=clean(t['addr:suburb'])||(city&&city!=='Colombo'?title(city):'')||suburbOf(hubs,x,z)
 const number=tagged?clean(t['addr:housenumber']).replace(/^No[.:\s]+/i,'').slice(0,14):''
 const postcode=/^\d{5}$/.test(t['addr:postcode'])?t['addr:postcode']:''
 const alias=[...new Set([t.name,t['name:si'],t['name:ta'],t.alt_name,t.short_name,t.old_name].map(clean))].filter(s=>s&&s!==name).join(' ')
 const tags=(number?2:0)+(tagged?2:0)+(t['addr:city']?1:0)
 found.push({name,kind,x,z,road,area:written?'':area,number,postcode,alias,tags})
}

// The same name twice close by is one place, unless they are two different things such as a suburb and its station.
{
 const byName=new Map()
 for(const p of found){const k=plain(p.name);if(!byName.has(k))byName.set(k,[]);byName.get(k).push(p)}
 found.length=0
 for(const group of byName.values()){
  const kept=[]
  for(const p of group.sort((a,b)=>K[a.kind][2]-K[b.kind][2]||b.tags-a.tags||a.x-b.x||a.z-b.z)){
   const same=kept.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<(K[p.kind][2]===1&&K[q.kind][2]===1?1500:200)&&(p.kind===q.kind||K[p.kind][2]===6||K[p.kind][2]===K[q.kind][2]&&K[p.kind][2]!==3))
   if(!same)kept.push(p)
   else{if(p.tags>same.tags)Object.assign(same,{road:p.road,area:p.area,number:p.number,postcode:p.postcode,tags:p.tags});if(p.alias&&!same.alias.includes(p.alias))same.alias=(same.alias+' '+p.alias).trim()}
  }
  found.push(...kept)
 }
}

// ---- streets: one entry for each street name in each suburb, on the road itself.
const spellings=new Map()
for(const {tags:t} of elements)if(t?.highway){
 const name=clean(t['name:en']||t.name),also=[t.name,t['name:si'],t['name:ta']].map(clean).filter(s=>s&&s!==name)
 if(!spellings.has(name))spellings.set(name,new Set());also.forEach(s=>spellings.get(name).add(s))
}
const streets=new Map()
for(const road of net.roads){
 const name=clean(net.names[road.name]);if(name.replace(/[^\p{L}]/gu,'').length<2)continue
 for(let i=2;i<road.p.length;i+=2){
  const ax=road.p[i-2],az=road.p[i-1],bx=road.p[i],bz=road.p[i+1],len=Math.hypot(bx-ax,bz-az),x=(ax+bx)/2,z=(az+bz)/2,area=suburbOf(hubs,x,z)
  if(!streets.has(name))streets.set(name,new Map())
  const byArea=streets.get(name);if(!byArea.has(area))byArea.set(area,{len:0,x:0,z:0,mids:[]})
  const g=byArea.get(area);g.len+=len;g.x+=x*len;g.z+=z*len;g.mids.push([x,z])
 }
}
let streetCount=0
for(const [name,byArea] of streets){
 const groups=[...byArea].sort((a,b)=>b[1].len-a[1].len||a[0].localeCompare(b[0]))
 groups.forEach(([area,g],i)=>{
  // A few metres over a suburb edge is not a second street.
  if(i&&g.len<150)return
  const cx=g.x/g.len,cz=g.z/g.len;let at=g.mids[0],far=1e9
  for(const [x,z] of g.mids){const d=Math.hypot(x-cx,z-cz);if(d<far){far=d;at=[x,z]}}
  const x=Math.round(at[0]),z=Math.round(at[1]);if(!onMap(x,z))return
  streetCount++
  found.push({name,kind:'street',x,z,road:'',area,number:'',postcode:'',alias:[...spellings.get(name)??[]].join(' ')})
 })
}

// ---- the main places of the atlas come first, with the road they stand on and their suburb.
const main=atlas.starts.map(([name,x,z,,road])=>({name,kind:'main',x:Math.round(x),z:Math.round(z),road,area:localities.has(plain(name))?name:suburbOf(hubs,x,z),number:'',postcode:'',alias:''}))
// A suburb with the same name as a main place next to it would only repeat it. The main place keeps its other spellings.
const rest=found.filter(p=>{
 const twin=K[p.kind][2]===1&&main.find(m=>plain(m.name)===plain(p.name)&&Math.hypot(m.x-p.x,m.z-p.z)<2000)
 if(twin&&!twin.alias.includes(p.alias))twin.alias=(twin.alias+' '+p.alias).trim()
 return !twin
})

// ---- writing. Neighbours sit together so the file packs smaller. Roads and suburbs are stored once and pointed at.
const morton=p=>{const x=Math.floor((p.x+4000)/200),z=Math.floor((p.z+27000)/200);let m=0;for(let i=0;i<9;i++)m+=((x>>i&1)+(z>>i&1)*2)*4**i;return m}
rest.sort((a,b)=>morton(a)-morton(b)||a.x-b.x||a.z-b.z||a.name.localeCompare(b.name)||a.kind.localeCompare(b.kind))
const table=()=>{const list=[],at=new Map();return {list,id:s=>{if(!s)return -1;if(!at.has(s)){at.set(s,list.length);list.push(s)}return at.get(s)}}}
const roads=table(),areas=table(),kinds=Object.keys(K)
let x=0,z=0
const rows=[...main,...rest].map(p=>{
 const row=[p.name,kinds.indexOf(p.kind),p.x-x,p.z-z,roads.id(p.road),areas.id(p.area),p.number,p.postcode,p.alias]
 x=p.x;z=p.z
 while(row.length>4&&(row.at(-1)===''||row.at(-1)===-1))row.pop()
 return row.map((v,i)=>i>3&&i<6&&v===undefined?-1:v)
})
const hubRows=hubs.map(([name,u,v,major])=>[areas.id(name),u,v,major])
const packed=gzipSync(JSON.stringify({kinds:Object.values(K),roads:roads.list,areas:areas.list,hubs:hubRows,rows}),{level:9})
fs.writeFileSync('docs/places.dat',packed)
const starts=Object.fromEntries(main.map(p=>[p.name,addressLine({street:p.road,area:p.area})]))
fs.writeFileSync('docs/places-start.json',JSON.stringify(starts))
const count={};for(const p of rest)count[p.kind]=(count[p.kind]||0)+1
console.log(count)
console.log(rows.length,'places to search,',streetCount,'of them streets,',packed.length,'bytes')
console.log(starts)
