// Who the people are and what they wear. Everything follows from one number, so the same person always looks the same.
const {min,max,floor,round}=Math
// Skin as seen in Colombo: most people medium brown, some lighter, some darker. Nothing lighter than the first is ever used (people.test.mjs checks it).
// Chosen by measuring the finished picture in full sun, where the first comes out as a clear light brown. When the light in look.js changes, measure again.
export const SKIN=['#6d4835','#674432','#62412e','#5c3d2c','#563a2a','#503627','#4a3124','#432d20','#3c281d','#35241a']
const HOW_MANY=[3,5,8,10,10,9,7,5,3,1]
const LIGHT=['#dcd9d1','#d3d7da','#b3c0cb','#9fafc0','#c3ccd1','#cbc2af','#b3bca9','#bda9a2','#d6cfbd','#a8b8b5'],DEEP=['#5f7488','#45566b','#744a49','#556a58','#877b6b','#6a6f78','#7d6a52','#4f4a56'],TEE=['#3b4757','#6e4240','#2c2e33','#bfbab0','#566d61','#94794a','#7f868b','#4d6372','#80584a','#5d6150']
const TROUSER=['#26282c','#33373d','#1f2023','#4b4e52','#3d3a36','#2c333d','#5d5b56','#46423a','#6b6a66','#34302d'],JEAN=['#4a5462','#5b6570','#3c444f','#6a737c'],WRAP=['#5b3238','#3a5453','#6b5038','#45415c','#46594a','#686d70','#6a4a3e','#8d8a82']
const SAREE=['#80505a','#55736f','#9a7656','#665e7b','#667a62','#8f6675','#5a6c84','#a0905f','#8d9194','#77596a','#b1a08f','#a27c80','#6f7f92','#8a6a52'],KANDYAN=['#d4cbb9','#c9b9a6','#a9b6b4','#c7a9a5','#b8b49c','#a3a9bb'],KURTA=['#945a67','#527a7f','#a98458','#6b6184','#647f66','#a87562','#57708a','#8a6a7f','#b9b09f','#75525a'],BLOUSE=['#d3cdc2','#b7a7a0','#a9b3b6','#8f6a72','#6c7f86','#b9a987','#857a92','#7c8a74'],PALE=['#ddd9cf','#cfcabd','#d8d3c9'],SCARF=['#2a2b30','#4d535c','#6f5a60','#b9b1a2','#4a5a5f','#77706c','#8d7c76','#303a44'],ROBE=['#1e1f23','#26272b','#2f2d33','#3a3f49','#514a4f'],BROLLY=['#212328','#212328','#26282d','#3c4a63','#6e4a54','#56695f','#7d6a80','#8f7a5a'],BAG=['#2b2a2b','#3c3029','#5a4434','#4a3a3c','#39424d'],SHOP=['#cfccc5','#c4a3a6','#3a3a3e','#a9b7ab','#b9bfc8','#c9b98f']
const MEN=[['shirt',.2],['slippers',.2],['office',.17],['tee',.14],['loose',.09],['shorts',.05],['sarong',.06],['sarongtee',.03],['kurta',.06]],WOMEN=[['saree',.17],['osariya',.05],['skirt',.17],['frock',.07],['trousers',.17],['kameez',.17],['scarf',.12],['dress',.08]],SITS={man:[['shirt',.4],['slippers',.4],['tee',.2]],woman:[['trousers',.6],['scarf',.4]]}
export const FACES={shirt:['moustache','short','neat','old','goatee','bearded'],slippers:['moustache','old','short','neat','cap','beard','goatee'],office:['neat','moustache','short','old','goatee'],tee:['cap','short','neat','goatee','bearded'],loose:['short','goatee','moustache','bearded','neat','beard'],shorts:['cap','short','neat','goatee'],sarong:['old','moustache','neat','goatee'],sarongtee:['old','moustache','short'],frock:['tied','tied2'],kurta:['beard'],saree:['tied','tied2'],osariya:['tied','tied2'],skirt:['tied','tied2'],trousers:['tied2','tied'],kameez:['tied2','tied'],scarf:['scarf'],dress:['scarf'],schoolboy:['boy'],schoolgirl:['plaits','plaits','girlscarf']}
const CLOTHED=new Set(['saree','osariya','sarong','sarongtee']),hex=h=>parseInt(h.slice(1),16)
// Ground covered by one round of steps, in metres. A person drawn broader also steps further, because width and depth grow together.
export const stride=(take,c)=>take.far*c.tall*c.wide
// asked: one outfit for everybody, to look at it from the console. p.kind: set where only a school child fits.
export function cast(p,asked,made){
 let h=p.key>>>0;const r=()=>{h=Math.imul(h^h>>>15,2246822519)+0x9e3779b9>>>0;return (h>>>7)/33554432},pick=a=>a[floor(r()*a.length)],draw=list=>{let v=r();for(const [n,w] of list)if((v-=w)<0)return n;return list[0][0]},shade=()=>{let v=r()*HOW_MANY.reduce((a,b)=>a+b),i=0;while((v-=HOW_MANY[i])>=0)i++;return SKIN[i]}
 const sits=p.mode==='sit',child=p.kind?.startsWith('school'),sex=r()<.58?'man':'woman',kind=asked??p.kind??draw(sits?SITS[sex]:sex==='man'?MEN:WOMEN),body=kind in FACES?kind:draw(MEN),head=pick(FACES[body])
 const who=body.startsWith('school')?'child':FACES[body].some(f=>['tied','scarf'].includes(f))?'woman':'man',man=who==='man',age=body.startsWith('sarong')?.35+.65*r():r(),hard=r()
 const c={body,head,who,seed:r(),age,tall:who==='child'?.84+.2*r():man?.895+.09*r():.865+.085*r(),face:(r()-.5)*.13,thing:null,belly:0}
 c.wide=who==='child'?.94+.08*r():.94+.07*r()+.09*age*r();if(man)c.belly=max(0,(age-.3)*.075*(r()+.25))
 const grey=who==='child'?0:age>(man?.84:.9)?.45+.45*r():age>.66?.35*r():0,bald=man&&age>.55&&!['cap','beard'].includes(head)&&r()<.42,shaved=['moustache','goatee'].includes(head)&&r()<.6||head==='neat'&&r()<.6
 let upper,lower,extra='#2b2a2b',top=0,wrap=0,hem=0
 if(['shirt','slippers','office','loose'].includes(body)){upper=pick(r()<.72?LIGHT:DEEP);top=body==='office'?pick([0,0,0,1]):pick([0,0,1,2,2,2,3]);lower=pick(body!=='office'&&r()<.28?JEAN:TROUSER);extra=body==='office'?'#1f1c1a':extra;if(head==='beard')extra=pick(PALE)}
 if(['tee','shorts','sarongtee'].includes(body)){upper=pick(TEE);top=pick([0,0,0,0,6]);lower=pick(r()<.5?JEAN:TROUSER);extra=pick(['#2b2e34','#5f3b38','#3c4a59','#4b5347','#8b8577'])}
 if(body==='sarong'){upper=pick(r()<.7?PALE:LIGHT);top=pick([0,0,0,2])}
 if(body.startsWith('sarong')){lower=pick(WRAP);wrap=4}
 if(body==='frock'){lower=upper=pick(r()<.6?KURTA:SAREE);top=pick([0,3,3,2])}
 if(body==='kurta'){upper=lower=pick(r()<.7?PALE:LIGHT);extra=pick(PALE)}
 if(body==='saree'||body==='osariya'){lower=pick(body==='osariya'&&r()<.6?KANDYAN:SAREE);upper=r()<.35?lower:pick(BLOUSE);wrap=r()<.55?3:0;hem=r()<.7?1:0}
 if(body==='skirt'){upper=pick(r()<.6?BLOUSE:LIGHT);top=pick([0,3,0]);lower=pick(r()<.6?TROUSER:SAREE);wrap=pick([0,0,3])}
 if(body==='trousers'){upper=pick(r()<.6?KURTA:BLOUSE);top=pick([0,3,3,1]);lower=pick(r()<.4?JEAN:TROUSER)}
 if(body==='kameez'||body==='scarf'){upper=pick(KURTA);top=pick([0,3,3]);lower=r()<.45?upper:pick([...PALE,'#2a2b2f','#3d3a3c']);extra=body==='scarf'?pick(SCARF):r()<.4?lower:pick(SCARF)}
 if(body==='dress'){upper=lower=pick(r()<.65?ROBE:KURTA);top=ROBE.includes(upper)?0:pick([0,3]);extra=r()<.5?upper:pick(SCARF)}
 if(body==='schoolboy'){upper='#dedcd6';lower=r()<.8?'#27324a':'#dedcd6';extra='#1d1d1f'}
 if(body==='schoolgirl'){upper='#dedcd6';lower='#1d1d1f';extra=head==='girlscarf'?'#dedcd6':pick(['#2b3a5a','#6b2f33','#2f4a3c'])}
 // What they carry, and how they stand. Bags, hats and scarves share one colour, so nobody has two that would not match.
 const plain=!['cap','beard','scarf','girlscarf'].includes(head)&&body!=='kameez'&&body!=='office',v=r();let stand=null,walk=null
 if(sits){c.thing=p.wall?'seat':null;stand='sit'}
 else if(who==='child'){if(body==='schoolboy'||head==='plaits')c.thing='smallpack'}
 else if(who==='woman'&&plain){if(v<.3){c.thing='umbrella';extra=pick(BROLLY);walk='shade';stand='wait'}else if(v<.62){c.thing='handbag';extra=pick(BAG);stand=r()<.4?'hold':null}else if(v<.75){c.thing='carrier';extra=pick(SHOP)}}
 else if(man&&(plain||body==='office'||head==='cap')){if(v<.2&&!body.startsWith('sarong')){c.thing='pack';if(plain)extra=pick(BAG)}else if(v<.38&&plain){c.thing='carrier';extra=pick(SHOP)}}
 const calls=!sits&&who!=='child'&&!c.thing&&['stand','wait'].includes(p.mode)&&r()<.35;if(calls){stand='phone';c.thing='phone'}
 if(!sits&&who!=='child'&&!c.thing){const h=r();if(man&&age>.6&&h<.4){stand='behind';if(!CLOTHED.has(body))walk='stroll'}else if(h>.8&&['stand','wait'].includes(p.mode)&&!stand)stand='fold';else if(h<.1&&!walk&&!CLOTHED.has(body)&&body!=='dress'){walk='read';c.thing='phone'}}
 if(man&&!c.thing&&age>.4&&r()<.4)c.thing='glasses'
 if(p.mode==='talk'&&!c.thing&&(p.turn===0||r()<.4))stand='talk'
 if(p.mode==='cross'){if(['umbrella','phone','phonew'].includes(c.thing))c.thing=null;stand=['wait','fold','behind'].includes(stand)?stand==='wait'?null:stand:stand==='phone'?null:stand;walk=who==='woman'?CLOTHED.has(body)||body==='dress'?'slow':'walk':CLOTHED.has(body)?'slow':'walk2'} // brisk, long steps: the road is crossed at a set speed
 c.walk=walk??(CLOTHED.has(body)||body==='dress'?'short':pick(who==='man'?age>.75?['slow']:['walk','walk2','slow']:who==='child'?['walk','walk2']:['walk','slow']));c.rest=stand??pick(man?['idle','idle2','look']:who==='child'?['idle','look']:['idle','idle2'])
 if(who==='woman'&&['phone','carrier'].includes(c.thing))c.thing+='w' // shaped for a shorter arm
 c.tones=[shade(),upper,lower,extra].map(hex);c.code=round(grey*15)+16*top+128*wrap+1024*hem+2048*bald+4096*shaved
 const go=made?.takes[c.who][c.walk];if(go&&(p.mode==='walk'||p.mode==='cross'))p.speed=stride(go,c)/go.sec*({short:1.32,shade:1.22,slow:1.18}[c.walk]??1)*(.95+.13*hard) // at their own natural pace, with quicker steps where they are short
 return c
}
