// Where each leaf picture lies on the sheet docs/photo/leaves.webp. leaf-draw.mjs draws the sheet, leaves.py packs it.
export const SIZE=1024,WIDE=2048
// Each piece of the sheet as [left, bottom, width, height] from 0 to 1.
const q=(x,y,w,h)=>[x/8,y/4,w/8,h/4]
export const SHEET={mango:q(0,0,2,2),fine:q(2,0,2,2),small:q(0,2,1,1),petals:q(1,2,1,1),grass:q(2,2,1,1),weed:q(3,2,1,1),long:q(0,3,.5,1),flower:q(.5,3,.5,.5),plain:q(.5,3.5,.25,.5),blade:q(.75,3.5,.25,.5),banana:q(1,3,1,1),frond:q(2,3,2,1),mass:q(4,0,2,2),plume:q(6,0,2,2),hang:q(4,2,1,2),thick:q(5,2,1,1),broad:q(5,3,1,1),sprig:q(6,2,2,2)}
