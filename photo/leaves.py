# Packs the leaf sheet drawn by leaf-draw.mjs. usage: python photo/leaves.py
# leaves.webp: light and dark in red, leaf direction in green and blue. leaves-a.webp: the outlines.
import subprocess,os
import numpy as np
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__));out=here+'/../docs/photo/'
W,H=2048,1024
a=np.frombuffer(subprocess.run(['node',here+'/leaf-draw.mjs'],stdout=subprocess.PIPE,check=True).stdout,np.uint8).reshape(H,W,4).astype(np.float32)
# The colour runs on past each outline, so smaller copies of the picture do not pick up empty ground.
def grow(c,m):
    if min(m.shape)<2:return np.where(m[...,None]>0,c/np.maximum(m,1e-6)[...,None],128)
    h,w=m.shape;low=grow(c.reshape(h//2,2,w//2,2,3).sum((1,3)),m.reshape(h//2,2,w//2,2).sum((1,3))).repeat(2,0).repeat(2,1)
    k=np.clip(m,0,1)[...,None];return np.where(m[...,None]>0,c/np.maximum(m,1e-6)[...,None],0)*k+low*(1-k)
m=a[...,3]/255;c=grow(a[...,:3]*m[...,None],m)
Image.fromarray(np.clip(c+.5,0,255).astype(np.uint8)).save(out+'leaves.webp',quality=78,method=6)
Image.fromarray(a[...,3].astype(np.uint8)).save(out+'leaves-a.webp',quality=90,method=6)
print([os.path.getsize(out+n)//1024 for n in ('leaves.webp','leaves-a.webp')],'KB')
