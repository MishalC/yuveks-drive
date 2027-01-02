# Develops the light that photo/garage.mjs gathered into pictures with a clear background. usage: garage-develop.py <folder> <key> <out> [word for the file names]
import sys,json,numpy as np
from PIL import Image
keep,key,out=sys.argv[1:4];word=''.join(sys.argv[4:5]);i=json.load(open(f'{keep}/{key}.json'));W,H=i['W'],i['H']
def load(h):
    a=np.concatenate([np.fromfile(f'{keep}/{key}.{h*3+k}',np.float32).reshape(H,W,4)[::-1] for k in range(3)],-1);return a/np.maximum(a[...,11:],1)
halves=[load(h) for h in (0,1)]
def near(a,r):
    # Mean over a small square round every point.
    for ax in (0,1):
        q=np.concatenate([np.repeat(a.take([0],ax),r+1,ax),a,np.repeat(a.take([-1],ax),r,ax)],ax);q=np.cumsum(q,ax,dtype=np.float64);m=a.shape[ax];a=((q.take(range(2*r+1,2*r+1+m),ax)-q.take(range(0,m),ax))/(2*r+1)).astype(np.float32)
    return a
def clean(a,b,strength=.4,far=3):
    # Noise differs between the two halves, the picture does not. Each half is averaged with the places that look the same in the other half.
    squeeze=lambda c:np.log1p(np.maximum(c,0)*6)
    A,B=squeeze(a),squeeze(b);noise=near(((A-B)**2)/2,2)+2e-6
    def one(src,guide):
        total=np.zeros_like(src);weight=np.zeros(src.shape[:2]+(1,),np.float32);pad=lambda v:np.pad(v,((far,far),(far,far),(0,0)),'edge');P,G,N=pad(src),pad(guide),pad(noise)
        for dy in range(-far,far+1):
            for dx in range(-far,far+1):
                s=np.s_[far+dy:far+dy+H,far+dx:far+dx+W];g=G[s];v=N[s];d=(((guide-g)**2-(noise+np.minimum(noise,v)))/(1e-5+strength*(noise+v))).mean(-1,keepdims=True);w=np.exp(-np.maximum(near(d,1),0));total+=P[s]*w;weight+=w
        return total/weight
    return [one(a,B),one(b,A)]
whole=(halves[0]+halves[1])/2;alpha=whole[...,[3,4]]
# The vehicle and the road on their own: each is empty where the other is, and nothing would count as alike.
m=np.concatenate([sum(clean(*(h[...,c] for h in halves)))/2 for c in ([0,1,2],[5,6,8,9,10])],-1)
body,ground,wet=np.concatenate([m[...,:3],alpha[...,:1]],-1),np.stack([alpha[...,1],m[...,3],m[...,4],whole[...,7]],-1),m[...,5:]
solid=np.clip(body[...,3],1e-5,1);light=body[...,:3]/solid[...,None]
def film(c):
    # A film-like curve: near straight in the middle, soft shoulder for the lamps and highlights.
    c=np.maximum(c,0)*i.get('exposure',1)
    lum=(c*[.2126,.7152,.0722]).sum(-1,keepdims=True)
    f=lambda x:x*(2.51*x+.03)/(x*(2.43*x+.59)+.14)
    a=f(c*.62);b=c*(f(lum*.62)/np.maximum(lum,1e-6));m=np.clip(a*.65+np.minimum(b,1)*.35,0,1)
    return np.where(m<=.0031308,m*12.92,1.055*np.maximum(m,1e-9)**(1/2.4)-.055)
full=np.clip(1-ground[...,1]/np.maximum(ground[...,2],1e-6),0,1)*ground[...,3]
# The shadow fades before the picture ends, so no edge shows on the road.
x=np.linspace(-1,1,W)[None];y=np.linspace(0,1,H)[:,None];fade=np.clip((1-np.abs(x))/.16,0,1)*np.clip((1-y)/.1,0,1);fade=fade*fade*(3-2*fade)
shadow=full*.92*fade
mirror=film(wet[...,:3]*.9)*fade[...,None]
colour=film(light)*solid[...,None]*(body[...,3:]>0)+mirror*np.clip(1-body[...,3:],0,1)
alpha=np.clip(ground[...,0]*(body[...,3]>0)+shadow,0,1)
alpha=np.clip(np.maximum(alpha,colour.max(-1)),0,1)
straight=np.where(alpha[...,None]>1e-4,colour/np.maximum(alpha[...,None],1e-4),0)
im=Image.fromarray((np.clip(np.dstack([straight,alpha]),0,1)*255+.5).astype(np.uint8),'RGBA')
im.save(f'{keep}/{key}.png');print(' ',key,im.size,'filled',im.getbbox())
if out!='none':
    # The large picture, and a small one for the button: closer in, without the empty road around it.
    def small(a,w):return Image.fromarray(a).convert('RGBa').resize((w,round(w*a.shape[0]/a.shape[1])),Image.LANCZOS).convert('RGBA')
    im.save(f'{out}/{key}{word}Front.webp',quality=86,alpha_quality=88,method=6)
    a=np.asarray(im)[...,3]*(solid>.5);ys,xs=np.where(a>128);w=xs.max()-xs.min();h=ys.max()-ys.min();half=max(w/2*1.03,h/2*1.03*1.6);cx,bottom=(xs.max()+xs.min())/2,ys.max()+h*.05
    size=(round(half*2),round(half*2/1.6));at=(round(half-cx),round(size[1]-bottom));button=Image.new('RGBA',size);button.paste(im,at);car=Image.new('L',size);car.paste(Image.fromarray((np.clip(solid,0,1)*255).astype(np.uint8)),at)
    u=np.linspace(-1,1,size[0])[None];v=np.linspace(0,1,size[1])[:,None];edge=np.clip((1-np.abs(u))/.25,0,1)*np.clip((1-v)/.12,0,1);b=np.array(button);k=np.asarray(car)/255;b[...,3]=b[...,3]*(k+(1-k)*edge)
    small(b,440).save(f'{out}/{key}{word}Small.webp',quality=84,alpha_quality=86,method=6)
    import os;print('  ',*(f'{f} {os.path.getsize(f"{out}/{f}")//1024} KB' for f in (key+word+'Front.webp',key+word+'Small.webp')))
