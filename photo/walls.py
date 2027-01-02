# Packs three plaster scans into one picture for all walls: each is kept as light and dark only, because the paint brings the colour.
# usage: python -I photo/walls.py <folder of scans>
#  plaster.webp    red: old house paint with scuffs, green: rough cement render, blue: render with mould. One half is their mean. 2.7 m, tiles
#  plaster-n.jpg   slopes of the painted and the rough one in red to blue: x and y of the render, then its roughness
import sys,os
import cv2
import numpy as np
from PIL import Image
src=sys.argv[1].rstrip('/\\')+'/';out=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/docs/photo/';N=1024
scan=lambda n,k:np.asarray(Image.open(f'{src}{n}/{n}-{k}.jpg').convert('RGB')).astype(np.float32)/255;small=lambda a:cv2.resize(a,(N,N),interpolation=cv2.INTER_AREA)
def level(a,wide,gain):
    # Slow changes are weakened, so the repeat does not show along a long wall.
    b=np.pad(a,N//2,'wrap');b=cv2.GaussianBlur(b,(0,0),wide)[N//2:-N//2,N//2:-N//2];a=a/b**.65;return np.clip(.5*(a/a.mean())**gain,0,1)
light=[level(small(scan(n,'Diffuse')**2.2@np.array([.2126,.7152,.0722],np.float32)),90,g) for n,g in (('yellow_plaster',1.25),('white_plaster_02',.95),('grey_plaster',.85))]
Image.fromarray((np.stack(light,-1)*255+.5).astype(np.uint8)).save(out+'plaster.webp',quality=72,method=6)
n=small(scan('white_plaster_02','nor_gl')*2-1)*.7+small(scan('grey_plaster','nor_gl')*2-1)*.35;n/=np.linalg.norm(n,axis=-1,keepdims=True);r=small(scan('white_plaster_02','Rough')[...,0])
Image.fromarray((np.stack([n[...,0]*.5+.5,n[...,1]*.5+.5,r],-1)*255+.5).clip(0,255).astype(np.uint8)).save(out+'plaster-n.jpg',quality=66,subsampling=0)
print('spread',[round(float(a.std()/a.mean()),3) for a in light],'KB',[os.path.getsize(out+f)//1000 for f in ('plaster.webp','plaster-n.jpg')])
