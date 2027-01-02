// The panel for choosing a place: a search field with the results under it, each with its address in smaller text.
// The garage fields and the trip map open it. Names come from outside data, so they only ever go on the page as text.
const node=(tag,props={},...children)=>{const n=Object.assign(document.createElement(tag),props);n.append(...children);return n}

// The closed field: the chosen name, its address under it.
export function field(id,label){
 const strong=node('strong'),small=node('small'),button=node('button',{type:'button',id,className:'pk-field'},strong,small)
 button.setAttribute('aria-haspopup','dialog')
 button.set=(name,line='')=>{strong.textContent=name;small.textContent=line;button.setAttribute('aria-label',[label,name,line].filter(Boolean).join(', '))}
 return button
}

export function createPicker(){
 const box=node('div',{id:'picker',hidden:true})
 box.innerHTML='<div class="pk-box" role="dialog" aria-modal="true" aria-labelledby="pk-title" tabindex="-1">'+
  '<div class="pk-head"><h2 id="pk-title"></h2><button class="pk-close" type="button" aria-label="Close">×</button></div>'+
  '<input type="search" placeholder="Search a place or street" aria-label="Search a place or street" role="combobox" aria-expanded="true" aria-controls="pk-list" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go">'+
  '<div class="pk-actions"></div><p class="pk-say" role="status"></p><div class="pk-list" id="pk-list" role="listbox"></div>'+
  '<a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a></div>'
 document.body.append(box)
 const $=s=>box.querySelector(s),panel=$('.pk-box'),input=$('input'),actions=$('.pk-actions'),list=$('.pk-list'),say=$('.pk-say'),title=$('h2')
 let spec=null,items=[],active=-1,busy=false,closed=[]

 // The buttons that can be chosen, in the order shown: the ones above the list, then the places.
 function render(){
  const query=input.value.trim()
  actions.replaceChildren(...(query?[]:spec.actions||[]).map((a,i)=>node('button',{type:'button',id:'pk-a'+i,textContent:a.name,onclick:()=>choose(a)})))
  const {rows,note=''}=spec.rows(query)
  list.replaceChildren(...rows.map((row,i)=>{
   const b=node('button',{type:'button',id:'pk-r'+i,className:'pk-row',onclick:()=>choose(row)},node('strong',{textContent:row.name}),node('small',{textContent:row.line||''}))
   b.setAttribute('role','option')
   return b
  }))
  items=[...actions.children,...list.children];say.textContent=note
  list.scrollTop=0;mark(query&&rows.length?actions.children.length:-1)
 }
 function mark(i){
  active=i
  items.forEach((b,n)=>b.setAttribute('aria-selected',n===i))
  if(i<0)input.removeAttribute('aria-activedescendant')
  else{input.setAttribute('aria-activedescendant',items[i].id);items[i].scrollIntoView({block:'nearest'})}
 }
 function move(by){
  if(!items.length)return
  const at=items.indexOf(document.activeElement)
  const next=Math.max(0,Math.min(items.length-1,(at>=0?at:active)+by))
  mark(next)
  if(document.activeElement!==input)items[next].focus()
 }
 // A row may answer with a message, which keeps the panel open to show it. It is told whether the panel is still waiting.
 async function choose(row){
  if(busy)return
  const mine=spec;busy=true
  const wait=setTimeout(()=>say.textContent='Finding the road…',250)
  let message
  try{message=await row.run(()=>spec===mine)}catch(err){message=err.message}
  clearTimeout(wait);busy=false
  if(spec!==mine)return
  if(message){say.textContent=message;return}
  close()
 }
 function show(next){
  spec=next;busy=false;title.textContent=spec.title;input.value='';input.hidden=!spec.typing
  box.hidden=false
  closed=[...document.querySelectorAll('#garage,#tripmap')].filter(n=>!n.inert);for(const n of closed)n.inert=true
  fit();render()
  // A touch screen would cover half the list with its keyboard, so there the field waits for a tap.
  const touch=matchMedia('(pointer:coarse)').matches
  if(spec.typing&&!touch)input.focus()
  else if(!touch&&items.length){const at=spec.current||0;mark(at);items[at].focus()}
  else panel.focus()
 }
 function close(){
  if(!spec)return
  const back=spec.back;spec=null;box.hidden=true
  for(const n of closed)n.inert=false
  document.activeElement?.blur()
  if(back?.isConnected&&back.offsetParent!==null)back.focus()
 }
 // Called for every key before anything else sees it. While open, no key reaches the map or the game.
 function key(e){
  if(!spec)return false
  e.stopImmediatePropagation()
  if(e.isComposing)return true
  if(e.code==='Escape'||e.key==='Escape'){e.preventDefault();close()}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();move(e.key==='ArrowDown'?1:-1)}
  else if(e.key==='Enter'&&e.target===input){e.preventDefault();items[active]?.click()}
  return true
 }
 input.oninput=()=>render()
 $('.pk-close').onclick=close
 box.onclick=e=>{if(e.target===box)close()}
 // Stay inside what can be seen when an on screen keyboard is up.
 function fit(){const v=window.visualViewport;if(v){box.style.top=v.offsetTop+'px';box.style.height=v.height+'px'}}
 for(const type of ['resize','scroll'])window.visualViewport?.addEventListener(type,()=>{if(spec)fit()})

 return {show,close,key,get open(){return !!spec},refresh(){if(spec){const at=items.indexOf(document.activeElement);render();if(at>=0&&items[at]){mark(at);items[at].focus()}}}}
}
