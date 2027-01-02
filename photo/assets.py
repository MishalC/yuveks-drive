# Builds docs/photo from CC0 Poly Haven downloads. usage: python photo/assets.py <folder of downloads>
# Needs numpy and Pillow. The sources are listed in docs/licenses.txt.
import sys,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
src=sys.argv[1]+'/';root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=root+'/docs/photo/'
rng=np.random.default_rng(7)

def read_hdr(path):
    b=open(path,'rb').read();i=b.index(b'\n\n')+2;j=b.index(b'\n',i);p=b[i:j].split();h,w=int(p[1]),int(p[3])
    d=np.frombuffer(b,np.uint8,offset=j+1);px=np.empty((h,4,w),np.uint8);k=0
    for y in range(h):
        k+=4
        for c in range(4):
            x=0;row=px[y,c]
            while x<w:
                n=int(d[k]);k+=1
                if n>128:n-=128;row[x:x+n]=d[k];k+=1
                else:row[x:x+n]=d[k:k+n];k+=n
                x+=n
    e=px[:,3].astype(int);f=np.where(e>0,np.ldexp(1.0,e-136),0)
    return np.stack([px[:,c]*f for c in range(3)],-1).astype(np.float32)

def write_hdr(path,a):
    m=a.max(-1);f,e=np.frexp(np.maximum(m,1e-32));s=np.where(m>1e-32,f*256/np.maximum(m,1e-32),0)[...,None]
    px=np.concatenate([np.clip(a*s,0,255).astype(np.uint8),np.where(m>1e-32,e+128,0)[...,None].astype(np.uint8)],-1)
    open(path,'wb').write(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n'%a.shape[:2]+px.tobytes())

def shrink(a,k):
    h,w=a.shape[:2];return a.reshape(h//k,k,w//k,k,-1).mean((1,3))

def grow(a,h,w):
    # Bilinear with wrapped sides, the same way the shader reads it.
    H,W=a.shape[:2];y=(np.arange(h)+.5)*H/h-.5;x=(np.arange(w)+.5)*W/w-.5
    y0=np.clip(np.floor(y).astype(int),0,H-1);y1=np.clip(y0+1,0,H-1);fy=np.clip(y-y0,0,1)[:,None,None]
    x0=np.floor(x).astype(int);fx=(x-x0)[None,:,None];x1=(x0+1)%W;x0=x0%W
    return (a[y0][:,x0]*(1-fx)+a[y0][:,x1]*fx)*(1-fy)+(a[y1][:,x0]*(1-fx)+a[y1][:,x1]*fx)*fy

def noise(n,power,sx=1,sy=1):
    f=np.fft.fftfreq(n)*n;fx,fy=np.meshgrid(f*sx,f*sy);r=np.hypot(fx,fy);r[0,0]=1
    z=np.fft.ifft2(np.fft.fft2(rng.standard_normal((n,n)))*r**-power).real
    z-=z.mean();return np.clip(.5+z/z.std()*.18,0,1)

def normal(height,strength):
    dx=(np.roll(height,-1,1)-np.roll(height,1,1))*strength;dy=(np.roll(height,-1,0)-np.roll(height,1,0))*strength
    n=np.stack([-dx,dy,np.ones_like(dx)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True)

def save_pack(name,n,third,q=86):
    Image.fromarray(np.clip(np.stack([n[...,0]*127.5+127.5,n[...,1]*127.5+127.5,third*255],-1),0,255).astype(np.uint8)).save(out+name+'-n.jpg',quality=q,subsampling=0)

# Sky. The sun is found and its disc removed here, because the game's sun light replaces it.
if os.path.exists(src+'sky48-4k.hdr'):
    a=read_hdr(src+'sky48-4k.hdr').astype(np.float64);h,w=a.shape[:2];lum=a@np.array([.2126,.7152,.0722])
    el=(.5-(np.arange(h)+.5)/h)*np.pi;ph=((np.arange(w)+.5)/w-.5)*2*np.pi;E,P=np.meshgrid(el,ph,indexing='ij')
    d=np.stack([np.cos(E)*np.cos(P),np.sin(E),np.cos(E)*np.sin(P)],-1);hot=np.where(lum>lum.max()*.5,lum,0);S=(d*hot[...,None]).sum((0,1));S/=np.linalg.norm(S)
    print('sun: across %.3f up %.3f degrees, peak %.0f'%(np.degrees(np.arctan2(S[2],S[0])),np.degrees(np.arcsin(S[1])),lum.max()))
    ang=np.degrees(np.arccos(np.clip(d@S,-1,1)));area=np.cos(E)*(np.pi/h)*(2*np.pi/w);disc=ang<3;print('sunlight in the picture',((a*area[...,None])[disc].sum(0)).round(3))
    ring=(ang>3)&(ang<4);t=np.clip((3.6-ang)/1.2,0,1)[...,None];t=t*t*(3-2*t);a=a*(1-t)+np.minimum(a[ring].mean(0),4)*t;a=np.minimum(a,6)
    top=el>0;print('skylight on flat ground',(a*(area*np.sin(np.maximum(E,0)))[...,None]).sum((0,1)).round(3))
    base=shrink(a,16);k=np.array([1,4,6,4,1])/16
    for _ in range(3):
        base=sum(np.roll(base,i-2,1)*k[i] for i in range(5));pad=np.pad(base,((2,2),(0,0),(0,0)),'edge');base=sum(pad[i:i+base.shape[0]]*k[i] for i in range(5))
    write_hdr(out+'sky-base.hdr',base)
    top=h//2+16;ratio=a[:top]/np.maximum(grow(base,h,w)[:top],1e-4)
    Image.fromarray((np.sqrt(np.clip(ratio/4,0,1))*255+.5).astype(np.uint8)).save(out+'sky-detail.jpg',quality=84,subsampling=0)

# Materials matched to the real streets, 2 Jan 2027. Same layout as the surfaces below.
for name,key,size in [('asphalt','clean_asphalt',1024),('brick','brick_pavement_04',1024),('laterite','red_dirt_mud_01',1024),('painted','painted_plaster_wall',1024),('stained','worn_mossy_plasterwall',1024),('clay','clay_roof_tiles_02',1024),('tin','worn_corrugated_iron',512),('roller','rusty_metal_shutter',512)]:
    if not os.path.exists(src+key+'-col.jpg'):continue
    col=Image.open(src+key+'-col.jpg').convert('RGB');col.resize((size,size),Image.LANCZOS).save(out+name+'.webp',quality=80,method=6)
    n=np.asarray(Image.open(src+key+'-nor.jpg').convert('RGB').resize((size,size),Image.LANCZOS)).copy();g=np.asarray(Image.open(src+key+'-rough.jpg').convert('L').resize((size,size),Image.LANCZOS))
    n[...,2]=g;Image.fromarray(n).save(out+name+'-n.jpg',quality=80,subsampling=0)
    print(name,'mean linear colour',np.round(((np.asarray(col)/255.)**2.2).mean((0,1)),3).tolist(),'rough',round(float(g.mean()/255),2),'KB',os.path.getsize(out+name+'.webp')//1000,os.path.getsize(out+name+'-n.jpg')//1000)
if not os.path.exists(src+'asphalt_04-col.jpg'):sys.exit() # the first round's downloads are not here

# Surfaces. Normal x and y in red and green, roughness in blue.
for name,key,size in [('road','asphalt_04',1024),('paver','patterned_concrete_pavers',1024),('plaster','white_plaster_02',1024),('concrete','concrete_wall_008',1024),('shutter','painted_metal_shutter',512),('bark','palm_tree_bark',512)]:
    col=Image.open(src+key+'-col.jpg').convert('RGB');H=size*col.height//col.width
    col.resize((size,H),Image.LANCZOS).save(out+name+'.webp',quality=82,method=6)
    n=np.asarray(Image.open(src+key+'-nor.jpg').convert('RGB').resize((size,H),Image.LANCZOS)).copy();arm=np.asarray(Image.open(src+key+'-arm.jpg').convert('RGB').resize((size,H),Image.LANCZOS))
    n[...,2]=arm[...,1];Image.fromarray(n).save(out+name+'-n.jpg',quality=84,subsampling=0)
    print(name,'mean linear colour',np.round(((np.asarray(col)/255.)**2.2).mean((0,1)),3).tolist(),'rough',round(float(arm[...,1].mean()/255),2))

# Grass and ballast already ship as colour only. Their relief comes from brightness.
for name,key,s in [('grass','grass_path_2',5),('ballast','ballast',4)]:
    im=Image.open(root+'/docs/'+key+'.webp').convert('L').resize((512,512),Image.LANCZOS);L=np.asarray(im)/255.
    save_pack(name,normal(L,s),np.clip(1-.25*L,0,1),82)
    print(name,'mean linear colour',np.round(((np.asarray(Image.open(root+'/docs/'+key+'.webp').convert('RGB'))/255.)**2.2).mean((0,1)),3).tolist())

# Wear map made here: cracks, blotches, vertical streaks. It tiles.
N=1024;im=Image.new('L',(N,N),0);dr=ImageDraw.Draw(im)
def crack(x,y,a,length,width,depth=0):
    for _ in range(length):
        a+=rng.normal(0,.34);u,v=x+np.cos(a)*7,y+np.sin(a)*7
        for ox in (-N,0,N):
            for oy in (-N,0,N):dr.line([(x+ox,y+oy),(u+ox,v+oy)],fill=255,width=width)
        x,y=u%N,v%N
        if depth<2 and rng.random()<.035:crack(x,y,a+rng.choice([-1,1])*rng.uniform(.5,1.3),length//3,max(1,width-1),depth+1)
for i in range(7):crack(*rng.uniform(0,N,2),rng.choice([0,np.pi/2])+rng.normal(0,.3),int(rng.integers(40,120)),int(rng.integers(1,4)))
cracks=np.asarray(im.filter(ImageFilter.GaussianBlur(.9)))/255.
Image.fromarray((np.stack([np.clip(cracks*1.3,0,1),noise(N,1.55),noise(N,1.1,1,7)],-1)*255).astype(np.uint8)).save(out+'wear.jpg',quality=84,subsampling=0)

# Sea ripples from a wind spectrum, height in blue. It tiles.
n=512;f=np.fft.fftfreq(n)*n;fx,fy=np.meshgrid(f,f);r=np.hypot(fx,fy);r[0,0]=1
spec=np.exp(-(4/r)**2)*r**-1.9*(.25+np.abs((fx*.94+fy*.34)/r)**2);spec[0,0]=0
z=np.fft.ifft2(np.fft.fft2(rng.standard_normal((n,n)))*spec).real;z/=z.std()
save_pack('water',normal(z,1.15),np.clip(.5+z*.17,0,1),88)
print('total MB',round(sum(os.path.getsize(out+x) for x in os.listdir(out))/1e6,2));[print(x,os.path.getsize(out+x)//1000,'KB') for x in sorted(os.listdir(out))]
