// What the players read: joining, choosing, the two halves while racing, the pause and the result.
import {clock,closely,metres,gapText} from './rules.js'
const el=(tag,cls='',html='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;return e}
const set=(e,v)=>{if(e.now!==v){e.now=v;e.textContent=v}},on=(e,c,v)=>{if(e.classList.contains(c)!==!!v)e.classList.toggle(c,!!v)}
const keys=rows=>'<table>'+rows.map(([k,t])=>'<tr><td>'+k.map(q=>`<kbd>${q}</kbd>`).join('')+'<td>'+t).join('')+'</table>'
const PADS=keys([[['R2','L2'],'Go, and brake or reverse'],[['Left stick'],'Steer'],[['X','R1'],'Handbrake'],[['Square'],'Back on the road'],[['Triangle'],'Change camera']])
const BOARD=[keys([[['W','S'],'Go, and brake or reverse'],[['A','D'],'Steer'],[['Space'],'Handbrake'],[['R'],'Back on the road'],[['C'],'Change camera']]),keys([[['Arrow keys'],'Drive and steer'],[['Right Shift'],'Handbrake'],[['Backspace'],'Back on the road'],[['/'],'Change camera']])]
const JOIN=['Space','Enter'],HOME='../new/'

// choices: the vehicles of main.js. shown(key,size): their pictures. paint(i,picks): name and colour of the paint, and how to tint the picture.
export function createScreens({choices,shown,paint,act}){
 const root=el('div','','');root.id='race';document.body.append(root)
 const top='<a class="brand" href="'+HOME+'">YUVEK’S <em>DRIVE</em></a>',make=(name,html)=>{const e=el('section','bg',top+html);e.id='r-'+name;e.hidden=true;root.append(e);return e},two=[0,1],side=i=>i?'p b':'p'
 const join=make('join','<div class="trackname">Marine Drive · about 2 km</div><h2>2 player race</h2><div class="two">'+two.map(i=>`<div class="${side(i)}"><div class="who">Player ${i+1}</div><p class="state"><span class="pill"></span></p><div class="in"></div><div class="out"><p class="big">Press X on your controller</p><p>No controller? Press <kbd>${JOIN[i]}</kbd> to use the keyboard.</p>${BOARD[i]}</div></div>`).join('')+'</div><p class="foot">Keyboard and controller can race each other: <kbd>Space</kbd> joins as player 1 with W A S D, <kbd>Enter</kbd> as player 2 with the arrow keys.<br><button type="button" id="r-feel" hidden>Turn on trigger feel (PS5 controllers on a cable)</button></p>')
 const choose=make('choose','<div class="trackname">Marine Drive · about 2 km</div><h2>Choose your vehicles</h2><div class="two">'+two.map(i=>`<div class="${side(i)} on"><div class="who">Player ${i+1}</div><span class="pill"></span><img class="ride" alt=""><p class="title"><span></span><small><i></i><b></b></small></p><div class="cards">${choices.map(([k,t])=>`<div class="card"><img src="${shown(k,'Small')}" alt="">${t}</div>`).join('')}</div></div>`).join('')+'</div><p class="foot">Left and right to choose · X when ready · Circle to go back<br><small>Keyboard: A, D and Space for player 1 · arrows and Enter for player 2 · R or Backspace to go back</small></p>')
 const wait=make('wait','<h2>Get ready</h2><p class="foot"><span>Building Marine Drive</span></p>')
 const end=make('end','<h2></h2><p class="by"></p><div class="two">'+two.map(i=>`<div class="${side(i)}"><div class="who">Player ${i+1}</div><p class="took"></p><p class="with"></p><img alt=""></div>`).join('')+'</div><p class="row"></p>')
 const hud=el('section','',two.map(i=>`<div class="half h${i}"><div class="who2"><div class="pos"><span></span><small></small></div><div class="name">Player ${i+1}</div></div><div class="time"><b></b><span></span></div><div class="speed"><b></b><span>KM/H</span></div><div class="say"></div><div class="count"></div></div>`).join('')+'<div class="bar">Start<div><i></i><i class="b"></i></div>Finish</div>');hud.id='r-hud';hud.hidden=true;root.append(hud)
 const stop=el('section','','<div class="box"><h2></h2><p></p><div class="row"></div></div>');stop.id='r-stop';stop.hidden=true;root.append(stop)
 const fps=el('div','','');fps.id='r-fps';fps.hidden=true;root.append(fps)
 const q=(e,s)=>[...e.querySelectorAll(s)],sections={join,choose,wait,end,hud}
 const picks=q(choose,'.p').map(e=>({pill:q(e,'.pill')[0],ride:q(e,'.ride')[0],title:q(e,'.title span')[0],dot:q(e,'.title i')[0],tone:q(e,'.title b')[0],cards:q(e,'.card')}))
 const halves=q(hud,'.half').map(e=>({e,pos:q(e,'.pos span')[0],nd:q(e,'.pos small')[0],time:q(e,'.time b')[0],far:q(e,'.time span')[0],speed:q(e,'.speed b')[0],say:q(e,'.say')[0],count:q(e,'.count')[0]})),dots=q(hud,'.bar i')
 picks.forEach((p,i)=>p.cards.forEach((c,n)=>c.onclick=()=>act.pick(i,n)))
 picks.forEach((p,i)=>p.pill.onclick=()=>act.ready(i))
 // The other large pictures come quietly.
 setTimeout(()=>choices.forEach(([k])=>Object.assign(new Image(),{fetchPriority:'low',src:shown(k,'Front')})),1500)
 const feel=q(join,'#r-feel')[0];feel.onclick=()=>act.feel()

 // A row of buttons that either player moves through. Used by the pause and the result.
 const menu=row=>{let list=[],at=0;const mark=()=>list.forEach((b,i)=>on(b,'on',i===at));return {
  fill(items){row.replaceChildren(...list=items.map(([text,go],i)=>{const b=el('button','btn',text);b.type='button';b.onclick=go;b.onmouseenter=()=>{at=i;mark()};return b}));at=0;mark()},
  move(d){if(list.length){at=(at+d+list.length)%list.length;mark()}},press(){list[at]?.onclick()}}}
 const endMenu=menu(q(end,'.row')[0]),stopMenu=menu(q(stop,'.row')[0])
 const ui={
  show(name){for(const k in sections)sections[k].hidden=k!==name;stop.hidden=true},
  feel(possible,n){feel.hidden=!possible;if(n)feel.textContent=`Trigger feel is on for ${n} controller${n>1?'s':''}. Press X on each to match it.`},
  join(seats,names){q(join,'.p').forEach((e,i)=>{const s=seats[i],pill=q(e,'.pill')[0];on(e,'on',s);on(pill,'no',!s);set(pill,s?'Joined · '+names[i]:'Waiting');q(e,'.out')[0].hidden=!!s;const box=q(e,'.in')[0];box.hidden=!s;if(s)box.innerHTML=s.kind==='pad'?PADS:BOARD[i]})},
  choose(sel,ready){picks.forEach((p,i)=>{const [key,title]=choices[sel[i]],[name,hex,tint,own]=paint(i,sel);on(p.pill,'no',!ready[i]);set(p.pill,ready[i]?'Ready':'X when ready');const src=own||shown(key,'Front');if(p.ride.getAttribute('src')!==src)p.ride.src=src;p.ride.style.filter=tint||'';set(p.title,title);set(p.tone,name);p.dot.style.background=hex;p.cards.forEach((c,n)=>on(c,'on',n===sel[i]))})},
  wait(text){set(q(wait,'.foot span')[0],text)},
  // Ten times a second while racing.
  race(i,{place,time,far,speed,done,part,say,count}){const h=halves[i];set(h.pos,place);set(h.nd,!place?'':place===1?'st':'nd');set(h.time,clock(time));set(h.far,done?'Finished':metres(far)+' to go');set(h.speed,speed);set(h.say,say||'');h.say.hidden=!say;set(h.count,count||'');h.count.hidden=!count
   const t=`translateX(${(part*100).toFixed(1)}%)`;if(dots[i].at!==t){dots[i].at=t;dots[i].style.transform=t}},
  // Either the pause, with buttons, or a lost controller, without.
  stop(title,text,items,player){stop.hidden=false;set(q(stop,'h2')[0],title);q(stop,'p')[0].innerHTML=text;stopMenu.fill(items);on(stop,'b',player===1)},
  go(){stop.hidden=true},get stopped(){return !stop.hidden},
  end({winner,times,gap},sel,items){
   end.className='bg'+(winner===1?' b':'');set(q(end,'h2')[0],winner===null?'No winner':winner<0?'A draw':`Player ${winner+1} wins`);set(q(end,'.by')[0],winner===null?'Nobody reached the finish':winner<0?'Both at the same moment':gap===null?'The other one did not reach the finish':`by ${gapText(gap)} seconds`)
   q(end,'.p').forEach((e,i)=>{const [key,title]=choices[sel[i]];on(e,'on',winner===i);set(q(e,'.took')[0],times[i]===null?'No time':(gap!==null&&gap<.1?closely:clock)(times[i]));set(q(e,'.with')[0],title);const p=q(e,'img')[0];const [,,tint,own]=paint(i,sel);p.src=own||shown(key,'Front');p.style.filter=tint||''});endMenu.fill(items)},
  menu:()=>stop.hidden?end.hidden?null:endMenu:stopMenu,
  fps(text){fps.hidden=!text;if(text)set(fps,text)}
 }
 return ui
}
