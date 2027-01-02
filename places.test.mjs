// The search list: its address lines, what it holds, what typing finds and whether found places can be driven to.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {plain,addressLine,suburbOf,decodePlaces,search,detail,placeAt} from './places.js'
import {decode,graph,snap,roadName} from './route.js'

// Address lines are made only from what is known.
assert.equal(addressLine({number:'12',street:'Galle Road',area:'Dehiwala',postcode:'10350'}),'12 Galle Road, Dehiwala 10350')
assert.equal(addressLine({street:'Galle Road',area:'Dehiwala'}),'Galle Road, Dehiwala')
assert.equal(addressLine({number:'12',area:'Dehiwala'}),'Dehiwala','a house number never goes without its own street')
assert.equal(addressLine({street:'Temple Lane, Kalubowila',area:'Kalubowila'}),'Temple Lane, Kalubowila')
assert.equal(addressLine({}),'')
assert.equal(plain("St. Joseph's  Road"),'st josephs road')
assert.equal(plain('Wellawatta'),'wellawatte')
assert.equal(suburbOf([['Far',2000,0,1],['Near',900,0,1],['Tiny',10,0,0]],0,0),'Near')
assert.equal(suburbOf([['Tiny',3000,0,0]],0,0),'Tiny')
assert.equal(suburbOf([],0,0),'')

// The file.
const file=fs.readFileSync('docs/places.dat'),atlas=JSON.parse(fs.readFileSync('docs/atlas.json')),starts=JSON.parse(fs.readFileSync('docs/places-start.json'))
assert.ok(file.length<1e6,'search file too large: '+file.length)
const {list,hubs}=decodePlaces(file),covered=new Set(atlas.keys)
assert.ok(list.length>15000&&hubs.length>300)
atlas.starts.forEach(([name,,,,road],i)=>{
 assert.equal(list[i].name,name,'main places come first')
 assert.equal(list[i].line,starts[name])
 assert.ok(starts[name].startsWith(road),name)
})
for(const p of list){
 assert.ok(p.name&&!/[<>\n]/.test(p.name+p.line),p.name)
 assert.ok(covered.has(Math.floor(p.x/1000)+'_'+Math.floor(p.z/1000)),p.name+' is off the map')
}

// What typing finds.
const near={x:106,z:479},first=q=>search(list,q,near)[0]
assert.equal(first('dehiwala').rank,0,'the main place comes before others of the same name')
const hospital=first('national hospital'),station=first('wellawatte station')
assert.equal(hospital.label,'Hospital');assert.ok(hospital.line.length>5,detail(hospital))
assert.equal(station.label,'Railway station');assert.match(detail(station),/Wellawatte/)
const street=first('galle road dehiwala')
assert.equal(street.name,'Galle Road');assert.equal(detail(street),'Dehiwala')
const temples=search(list,'temple road',near).filter(p=>p.name==='Temple Road')
assert.ok(temples.length>5);assert.equal(new Set(temples.map(p=>p.line)).size,temples.length,'one entry for each suburb')
for(let i=1;i<temples.length;i++)assert.ok(Math.hypot(temples[i].x-near.x,temples[i].z-near.z)>=Math.hypot(temples[i-1].x-near.x,temples[i-1].z-near.z),'nearer streets first')
assert.equal(first('දෙහිවල').name,'Dehiwala','Sinhala names are found')
assert.equal(first('st josephs').name.startsWith('St. Joseph'),true)
assert.deepEqual(search(list,'galle road qqqq',near),[])
assert.deepEqual(search(list,'   ',near),[])
assert.ok(search(list,'a',near).length===40,'the list is cut to what can be shown')
assert.equal(placeAt(list,hospital.x+5,hospital.z).rank>0,true)
assert.equal(placeAt(list,-20000,0),null)

// Found places snap to a road with the code the game uses.
const net=gunzipSync(fs.readFileSync('docs/map/net.dat')),g=graph(decode(net))
for(const p of [hospital,station,street,...temples.slice(0,3)])assert.ok(snap(g,p.x,p.z),p.name+' has no road')
// Some corners of the map have buildings but no roads. Picking a place there says it cannot be reached.
// A tapped lane with no name is described by the nearest named road.
const lanes=g.edges.filter(e=>e.ok&&!g.net.names[e.road.name]&&Math.hypot(e.road.p[e.from*2],e.road.p[e.from*2+1])<3000).slice(0,200)
const lent=lanes.map(e=>{const spot=snap(g,e.road.p[e.from*2],e.road.p[e.from*2+1]);return roadName(g,spot)})
assert.ok(lanes.length>100&&lent.filter(Boolean).length>lanes.length*.95,'unnamed lanes borrow a road name')
assert.equal(roadName(g,{name:'Galle Road',x:0,z:0}),'Galle Road')
const stranded=list.filter(p=>!snap(g,p.x,p.z)),blank=list.filter(p=>!p.line&&p.rank!==4)
assert.ok(stranded.length<list.length/25,'too many places with no road near: '+stranded.length)
assert.ok(blank.length<list.length/200,'too many places with no address: '+blank.length)
console.log({places:list.length,bytes:file.length,withoutARoad:stranded.length,withoutAnAddress:blank.length})
console.log('places tests passed')
