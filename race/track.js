// The race track: 2 km of Marine Drive, northwards, past the game's own start there. No drawing here, so the tests share it.
// LINE is the middle of the road, exactly as the map has it. race.test.mjs compares the two.
const {hypot,sin,cos,atan2,min,max}=Math
export const LINE=[[121.8,554.6],[111.9,507.3],[102.1,460],[95.4,430.5],[88.7,401],[82.2,373.8],[75.8,346.5],[67.2,310.8],[58.7,275.1],[52.3,243.9],[43.5,204.9],[34.8,166],[27.8,129.7],[20.8,93.4],[12.7,48.4],[6.4,16.1],[.1,-16.1],[-7,-50.1],[-14.3,-80.4],[-21.7,-110.7],[-32.6,-157.6],[-42.5,-204.7],[-52.4,-251.8],[-65,-303.8],[-77.5,-355.7],[-88.4,-396.8],[-101.7,-437.7],[-115,-478.6],[-126.4,-511.9],[-143.7,-559],[-157.6,-599.8],[-171.4,-640.6],[-180,-675.5],[-188.6,-710.3],[-194.3,-737.6],[-200,-765],[-212.8,-815.5],[-225.5,-866],[-239.8,-914.8],[-254.1,-963.5],[-268.4,-1012.2],[-282.7,-1061],[-296.8,-1110.8],[-310.8,-1160.7],[-324.9,-1210.5],[-334.7,-1254.2],[-344.5,-1298],[-356.7,-1347.4],[-368.8,-1393.4],[-380.8,-1439.3],[-392.9,-1485.3],[-405.7,-1529.7],[-415.7,-1567.5],[-425.7,-1605.3],[-438.5,-1650.7],[-451.4,-1696.1],[-464.2,-1741.5]]
// The vehicles wait 14 m before the game's own start, so that both players see the banner that hangs there.
export const LENGTH=2000,WIDE=15,GATE=14
const FIRST=77.33-GATE // metres from the first point of LINE to the line the vehicles wait at
const S=[0];for(let i=1;i<LINE.length;i++)S.push(S[i-1]+hypot(LINE[i][0]-LINE[i-1][0],LINE[i][1]-LINE[i-1][1]))
// How far past the finish the track still runs, to roll out on.
export const ROLL=S.at(-1)-FIRST-LENGTH
// A point s metres after the start line and o metres to the right of the middle. yaw is the way the road runs, as the game counts it.
export function at(s,o=0){
 const d=min(S.at(-1),max(0,s+FIRST));let i=1;while(i<S.length-1&&S[i]<d)i++
 const [x,z]=LINE[i-1],[u,v]=LINE[i],l=S[i]-S[i-1],f=(d-S[i-1])/l,yaw=atan2(x-u,z-v)
 return {x:x+(u-x)*f+cos(yaw)*o,z:z+(v-z)*f-sin(yaw)*o,yaw}
}
// Where a point lies along the track: s as above, o to the right of the middle, d how far from it.
export function locate(x,z){
 let d=1e9,s=0,o=0
 for(let i=1;i<LINE.length;i++){const [a,b]=LINE[i-1],u=LINE[i][0]-a,v=LINE[i][1]-b,l=S[i]-S[i-1],t=((x-a)*u+(z-b)*v)/l,f=min(l,max(0,t)),e=hypot(x-a-u*f/l,z-b-v*f/l);if(e<d){d=e;s=S[i-1]+f-FIRST;o=((x-a)*-v+(z-b)*u)/l}}
 return {s,o,d}
}
