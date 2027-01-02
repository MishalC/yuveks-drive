# Packs the scans for the sea side of Marine Drive into docs/photo: boulders, track gravel, and one sheet of old wood and rust.
# Run photo/boulders-blender.py first. usage: python -I photo/marine.py <folder of scans> <out folder of the Blender step>
# Every picture leaves here in its final colour, so a better scan can take its place without a change in the game.
#  boulders.webp, boulders-n.jpg  three boulders, each on its quarter. Normal x and y in red and green, roughness in blue
#  boulders.bin                   their shapes: 0 to 2 close, 3 to 5 far
#  gravel.webp, gravel-n.jpg      dark brown track stone, 1.9 m wide. It tiles
#  track.webp, track-n.jpg        upper half old planks, lower half rust. It tiles to the left and right
import sys,os
import cv2
import numpy as np
from PIL import Image
src,bake=(p.rstrip('/\\')+'/' for p in sys.argv[1:3]);out=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/docs/photo/'
LUM=np.array([.2126,.7152,.0722]);linear=lambda a:np.asarray(a,np.float32)**2.2;coded=lambda a:(np.clip(a,0,1)**(1/2.2)*255+.5).astype(np.uint8)
size=lambda a,w,h:cv2.resize(a.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA)
scan=lambda n,k:np.asarray(Image.open(f'{src}{n}/{n}-{k}.jpg').convert('RGB'))/255.
# Keeps the light and dark of a scan, takes most of its colour out, and moves the mean to the colour wanted.
def grade(a,mean,keep,power=1.,weight=None):
    l=(a@LUM)[...,None];m=np.average(l,weights=weight,axis=(0,1)) if weight is not None else l.mean((0,1));hue=a/np.maximum(l,1e-4);base=np.average(hue.reshape(-1,3),axis=0,weights=weight.reshape(-1) if weight is not None else None)
    c=(l/m)**power*(1+(hue/base-1)*keep)*np.array(mean);return c*np.array(mean)/(np.average(c.reshape(-1,3),axis=0,weights=weight.reshape(-1) if weight is not None else None))
def save(name,c,n,rough,q=80,qn=80):
    Image.fromarray(coded(c)).save(out+name+'.webp',quality=q,method=6);l=np.linalg.norm(n,axis=-1,keepdims=True);n=n/np.maximum(l,1e-4);p=np.stack([n[...,0]*.5+.5,n[...,1]*.5+.5,rough],-1)
    Image.fromarray((np.clip(p,0,1)*255+.5).astype(np.uint8)).save(out+name+'-n.jpg',quality=qn,subsampling=0);print(name,c.shape,'mean',np.round(c.mean((0,1)),3).tolist(),'KB',os.path.getsize(out+name+'.webp')//1000,os.path.getsize(out+name+'-n.jpg')//1000)
# Fills the empty places of a sheet with the nearest colour, so nothing black creeps in at a distance.
def spread(a,full):
    _,tag=cv2.distanceTransformWithLabels((~full).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(full);at=np.zeros(tag.max()+1,int);at[tag[ys,xs]]=np.arange(len(ys));k=at[tag];return a[ys[k],xs[k]]

# ---- Boulders. The scans are orange desert rock. The sea wall here is grey-brown gneiss.
N=1024;col,nor,arm=(np.load(f'{bake}boulders-{k}.npy') for k in ('color','normal','ao'));full=col.sum(-1)>.004;full=cv2.erode(full.astype(np.uint8),np.ones((3,3)))>0
c=grade(np.maximum(col,1e-4),[.2,.172,.135],.34,1.12,full.astype(float))*np.clip(arm[...,:1]*1.1,0,1)**1.2;c,nor,arm=(spread(a,full) for a in (c,nor,arm))
save('boulders',size(c,N,N),size(nor*2-1,N,N),size(arm[...,1],N,N),80,80)
shapes=np.load(bake+'boulders.npz');blob=[];head=[]
for k in [f'{q}{d}' for d in ('near','far') for q in range(3)]:
    p,n,u=(shapes[f'{k}-{a}'].reshape(-1,w) for a,w in (('p',3),('n',3),('u',2)));rows=np.concatenate([np.round(p*8000),np.round(n*127),np.round(u*65535)],1).astype(np.int64);own,index=np.unique(rows,axis=0,return_inverse=True);v=len(own);head+=[v,len(rows)]
    wide=lambda a,t,w:np.concatenate([a,np.zeros((v,w-a.shape[1]),np.int64)],1).astype(t).tobytes()
    blob+=[wide(own[:,:3],np.int16,4),wide(own[:,6:8],np.uint16,2),wide(own[:,3:6],np.int8,4),index.reshape(-1).astype(np.uint16).tobytes()+b'\0'*(len(rows)%2*2)]
open(out+'boulders.bin','wb').write(np.array(head,np.uint32).tobytes()+b''.join(blob));print('boulders.bin KB',os.path.getsize(out+'boulders.bin')//1000,head)

# ---- Track stone: dark and rusty brown, with a few paler chips left in.
g=scan('rocky_gravel','Diffuse');K=768;save('gravel',size(grade(linear(g),[.088,.064,.048],.3,.92),K,K),size(scan('rocky_gravel','nor_gl')*2-1,K,K),size(scan('rocky_gravel','Rough')[...,0],K,K),74,66)
# ---- Wood and rust on one sheet. Four planks, then rust.
w,h=1024,256;wood=slice(0,2048//3);a=linear(scan('weathered_brown_planks','Diffuse'))[wood];b=linear(scan('rust_coarse_01','Diffuse'))[:1024]
c=np.concatenate([size(grade(a,[.105,.083,.064],.4),w,h),size(grade(b,[.07,.041,.027],.55),w,h)]);n=np.concatenate([size(scan('weathered_brown_planks','nor_gl')[wood]*2-1,w,h),size(scan('rust_coarse_01','nor_gl')[:1024]*2-1,w,h)]);r=np.concatenate([size(scan('weathered_brown_planks','Rough')[wood][...,0],w,h),size(scan('rust_coarse_01','Rough')[:1024][...,0],w,h)])
save('track',c,n,r,80,78)
