// Sends per-instance data to the graphics chip only when it changed, and only the first n entries.
// Windows browsers pay dearly for every upload to a buffer that is being drawn, so an unchanged list must not be sent again.
export function send(a,n){
 const now=a.array,end=n*(a.itemSize||a.stride);let was=a.was,i=0
 if(was?.length===now.length){while(i<end&&now[i]===was[i])i++;if(i===end)return false}else was=a.was=new Float32Array(now.length)
 for(;i<end;i++)was[i]=now[i]
 a.clearUpdateRanges();a.addUpdateRange(0,end);a.needsUpdate=true;return true
}
