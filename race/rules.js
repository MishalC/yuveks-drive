// The race itself: countdown, clock, who leads, who won. No drawing here.
export const COUNT=3,LOST=1.5 // seconds of countdown, and seconds lost by going back on the road
export function createRules(length){
 const g={state:'wait',left:COUNT,time:0,far:[0,0],was:[0,0],done:[null,null],
  start(far=[0,0]){Object.assign(g,{state:'count',left:COUNT,time:0,far:[...far],was:[...far],done:[null,null]})},
  get held(){return g.state==='wait'||g.state==='count'},
  // far: how many metres past the start line each nose is. Called once a step, after both have moved.
  tick(dt,far){
   if(g.state==='count'){g.left-=dt;if(g.left<=1e-9){g.left=0;g.state='go'}g.was=[...far];g.far=[...far];return}
   if(g.state!=='go')return
   const from=g.time;g.time+=dt;g.was=g.far;g.far=[...far]
   for(const i of [0,1])if(g.done[i]===null&&far[i]>=length){const d=far[i]-g.was[i];g.done[i]=from+dt*(d>0?Math.min(1,Math.max(0,(length-g.was[i])/d)):1)}
   if(g.done[0]!==null&&g.done[1]!==null)g.state='done'
  },
  // 1 or 2. Level at the start line: player 1 is named first.
  place(i){const o=1-i,a=g.done[i],b=g.done[o];if(a!==null||b!==null)return a===null?2:b===null||a<b||a===b&&i===0?1:2;return g.far[i]>g.far[o]||g.far[i]===g.far[o]&&i===0?1:2},
  // Somebody who does not arrive any more: the race ends with one time.
  stop(){if(g.state==='go')g.state='done'},
  result(){const [a,b]=g.done,won=a===null&&b===null?null:b===null||a!==null&&a<b?0:a===null||b<a?1:-1;return {winner:won,times:[a,b],gap:a!==null&&b!==null?Math.abs(a-b):null}}
 }
 return g
}
// 96.84 becomes 1:36.8
export const clock=t=>{const n=Math.floor(t*10+1e-6);return Math.floor(n/600)+':'+String(Math.floor(n/10)%60).padStart(2,'0')+'.'+n%10}
// The same with one more figure, for a finish so close that both would read alike.
export const closely=t=>clock(t)+Math.floor(t*100+1e-6)%10
// The gap in words. Close ones get a second figure after the point, so a win never reads as 0.0.
export const gapText=t=>t<.95?t.toFixed(2):t.toFixed(1)
export const metres=m=>m>=995?(m/1000).toFixed(1)+' km':Math.max(0,Math.round(m/10)*10)+' m'
