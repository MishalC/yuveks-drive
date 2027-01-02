# Builds the three files the ground needs from what the repo already holds: the map in docs/map and two surface photos.
# usage: python photo/land.py . Needs numpy, Pillow and opencv-python. Listed in docs/licenses.txt.
#  docs/photo/land.webp   the whole map at 24 m a pixel: how built-up, how green, and where the finished block keeps its own ground
#  docs/photo/soil.jpg    grass blades, earth and worn cement as brightness, one each in red, green and blue. It tiles.
#  docs/photo/land.json   the coast every 10 m, and the lakes, rivers and parks too large for the streamed cells
import gzip,json,os,sys
import cv2
import numpy as np
from PIL import Image
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=root+'/docs/photo/'
rng=np.random.default_rng(5)

ranges=json.load(open(root+'/docs/map/ranges.json'));shore={int(k)*20:v for k,v in json.load(open(root+'/docs/atlas.json'))['shore'].items()};files={};rows={}
for n,a,l in ranges.values():
    if n not in files:files[n]=open(f'{root}/docs/map/area{n}.dat','rb').read()
    for q in json.loads(gzip.decompress(files[n][a:a+l])):rows[(q[1],q[0],tuple(q[2][0]),len(q[2]))]=q
kinds={k:[q for q in rows.values() if q[1]==k] for k in 'rbgwt'}
wide={'primary':12,'trunk':12,'motorway':12,'secondary':10,'tertiary':9,'service':5}
width=lambda q:15 if q[3:4]==['Marine Drive'] else wide.get(q[4] if len(q)>4 else '',7)
area=lambda p:abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2

# Zones. Few buildings are mapped in the old centre, so streets and the distance to Pettah and Fort count as well.
STEP=24;X0,Z0,W,H=-3840,-30240,1200,2288;K=4;S=STEP/K
def raster(step,x0,z0,w,h,kind,line=None):
    a=np.zeros((h,w),np.uint8);P=lambda p:np.round((np.array(p)-[x0,z0])/step*16).astype(np.int32)
    for q in kinds[kind]:
        if kind in 'rt':cv2.polylines(a,[P(q[2])],False,1,max(1,round((line or width(q))/step)),shift=4)
        else:cv2.fillPoly(a,[P(q[2])],1,shift=4)
    return a
big=lambda k,line=None:raster(S,X0,Z0,W*K,H*K,k,line).astype(np.float32)
blur=lambda a,m:cv2.GaussianBlur(a,(0,0),m/S)
houses,roads,parks,water=big('b'),big('r',6),big('g'),big('w')
xs=X0+(np.arange(W*K)+.5)*S;zs=Z0+(np.arange(H*K)+.5)*S;X,Z=np.meshgrid(xs,zs)
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
core=1-ease(900,2900,np.hypot((X+150)*.8,Z+5000));town=1-ease(2500,9500,np.hypot(X-900,(Z+2500)*.7))
busy=blur(houses,55)*1.15+blur(roads,70)*.9
urban=np.clip(core*.62*ease(.02,.16,blur(roads,110)+blur(houses,110))+busy*(.62+.5*town)+.1*town,0,1)
built=urban.copy();urban*=1-.8*blur(np.maximum(parks,water),26)
empty=1-ease(.01,.13,blur(houses,80)+blur(roads,90)*.8)
green=np.clip(.25+.4*(1-town)+.5*empty,0,1)*(1-.65*core)
block=1-ease(0,45,np.maximum(np.maximum(20-X,X-190),np.maximum(225-Z,Z-620)))
small=lambda a:a.reshape(H,K,W,K).mean((1,3))
Image.fromarray((np.clip(np.stack([small(urban),small(green),1-small(block)],-1),0,1)*255+.5).astype(np.uint8)).save(out+'land.webp',quality=88,method=6)
for n,x,z in [('Marine Drive',106,479),('Pettah',-108,-4976),('Cinnamon Gardens',1377,-1742),('Nugegoda',4893,2850),('Battaramulla',7547,-895),('Kaduwela',14471,-4968),('Homagama',16445,5389)]:
    i,j=int((z-Z0)/S),int((x-X0)/S);print(n,'urban',round(float(urban[i,j]),2),'green',round(float(green[i,j]),2))

# Blades of short grass from above, laid over each other until no soil shows. Later blades stand higher and catch more light.
N=1024;lawn=np.full((N,N),.12,np.float32)
for i in range(90000):
    h=i/90000;x,y=rng.uniform(0,N,2);a=rng.uniform(0,2*np.pi);l=rng.uniform(9,24);c=rng.normal(0,.3);p=np.array([[x+np.cos(a+c*t)*l*t,y+np.sin(a+c*t)*l*t] for t in (0,.5,1)])
    v=.2+.34*h**1.3+rng.normal(0,.07);w=1
    for ox in (-N,0,N):
        for oy in (-N,0,N):
            q=p+[ox,oy]
            if q.max(0).min()<-4 or q.min(0).max()>N+4:continue
            cv2.polylines(lawn,[np.round(q*16).astype(np.int32)],False,float(np.clip(v,.04,1)),w,cv2.LINE_AA,shift=4)
bright=lambda f:cv2.resize(((cv2.cvtColor(cv2.imread(root+'/docs/'+f),cv2.COLOR_BGR2RGB)/255.)**2.2@np.array([.2126,.7152,.0722])).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)
def level(a,gain):
    # Even out slow changes, so the repeat is not seen from far away, and centre on one half.
    b=np.pad(a,N//2,'wrap');b=cv2.GaussianBlur(b,(0,0),70)[N//2:-N//2,N//2:-N//2];a=a/np.maximum(b,1e-3);return np.clip(.5*(a/a.mean())**gain,0,1)
Image.fromarray((np.stack([level(lawn,1.),level(bright('grass_path_2.webp'),1.),level(bright('photo/road.webp'),1.5)],-1)*255).astype(np.uint8)).save(out+'soil.jpg',quality=68,subsampling=0)

# The coast. The atlas keeps the westernmost point every 20 m, which skips Galle Face and keeps a groyne as a spike.
from statistics import median
top,end=-9780,22480;raw=lambda z:shore.get(z//20*20,shore.get(z//20*20+20))
bay=[(-4285,-1247),(-4000,-1157),(-3700,-1063),(-3560,-1018)] # the sea wall along the promenade at Galle Face
def line(pts,z):
    for (a,x),(b,u) in zip(pts,pts[1:]):
        if a<=z<=b:return x+(u-x)*(z-a)/(b-a)
coast=[]
for z in range(top,end+1,10):
    x=line(bay,z) if bay[0][0]<=z<=bay[-1][0] else median(raw(min(end-20,max(top,z+d))) for d in range(-60,61,20))
    coast.append(x)
block_=range((-1940-top)//10,(5460-top)//10)
coast=[raw(top+i*10)*.5+raw(min(end-20,top+i*10+10))*.5 if i in block_ and abs(raw(top+i*10)-x)<40 else x for i,x in enumerate(coast)]
# How far land runs inland before a street, track, building or lake: wide enough means a beach.
CS=4;CX,CZ,CW,CH=-3900,-9900,2600,8200;hit=np.zeros((CH,CW),np.uint8)
for k,l in (('r',None),('t',5),('b',None),('w',None)):hit|=raster(CS,CX,CZ,CW,CH,k,l)
kind,room,far=[],[],[]
for i,x in enumerate(coast):
    z=top+i*10;r=int((z-CZ)/CS);a=int((x+4-CX)/CS);row=hit[r-1:r+2,a:a+40].max(0) if a+40<CW else np.ones(1);free=(int(np.argmax(row)) if row.any() else 40)*CS
    if bay[0][0]<=z<=bay[-1][0]:k='w'
    elif -8430<z<bay[0][0]:k='h' # harbour and Port City: no road beside it, drawn as one outline below
    elif -3560<z<5450:k='r'
    else:k='b' if free>=26 else 'r'
    kind.append(k);room.append(min(free,110));far.append(1100)
for i in range(len(kind)): # no beach or rock stretch shorter than 80 m
    a=max(0,i-4);b=kind[a:i+5]
    if kind[i] in 'br' and not -3560<top+i*10<5450:kind[i]=max('br',key=b.count)
city=[(-4285,-1390),(-4262,-1538),(-4160,-1793),(-4112,-1951),(-4072,-2155),(-3990,-2400)] # Port City ends the bay to the north-west
for i,k in enumerate(kind):
    w=line([(a,b) for a,b in city],top+i*10) if k=='w' else None
    if w:far[i]=round(coast[i]-w)
print({k:kind.count(k) for k in 'brwh'})

# Water no mapped shape covers: the open sea around Port City and the harbour basin, found as land far from anything mapped.
B=10;bx,bz,bw,bh=-3700,-8430,520,318
land=np.zeros((bh,bw),np.uint8)
for k in 'rbtgw':land|=raster(B,bx,bz,bw,bh,k,12)
def poly(p,v):cv2.fillPoly(land,[np.round((np.array(p)-[bx,bz])/B).astype(np.int32)],v)
poly([(-3060,-5735),(-1500,-5735),(-1100,-4250),(-1400,-4200),(-1793,-4150),(-2155,-4070),(-2544,-4000),(-2822,-4050),(-3033,-4165),(-3166,-4320),(-3266,-4540),(-3285,-4780),(-3285,-5500)],1)
reach=cv2.dilate(land,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)));sea=1-reach
n,tag,stat,_=cv2.connectedComponentsWithStats(sea,connectivity=4);keep=np.zeros_like(sea)
for i in range(1,n):
    if stat[i,4]>1500:keep|=(tag==i).astype(np.uint8)
keep=cv2.dilate(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)));keep[:, :1]=0
areas=[]
for c in cv2.findContours(keep,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]:
    c=cv2.approxPolyDP(c,1.2,True)[:,0]*B+[bx+B/2,bz+B/2]
    if area(c.tolist())>2e5:areas.append(['s',c.tolist()]);print('sea outline',len(c),round(area(c.tolist())))
areas.append(['s',[[-3290,-5260],[-3281,-4780],[-3262,-4540],[-3162,-4316],[-3029,-4160],[-2818,-4046],[-2544,-3996],[-2400,-3990],[-2400,-3560],[-4400,-3560],[-4400,-5260]]])
for k in 'gw':
    for q in kinds[k]:
        p=np.array(q[2],float)
        if np.abs(p-p[0]).max()<=160:continue
        c=cv2.approxPolyDP(p.astype(np.float32).reshape(-1,1,2),.9 if k=='w' else .7,True)[:,0]
        if len(c)<3:continue
        u=np.mean([built[min(H*K-1,max(0,int((z-Z0)/S))),min(W*K-1,max(0,int((x-X0)/S)))] for x,z in c]);areas.append(['c' if k=='w' and u>.5 and np.abs(p-p[0]).max()<6000 else k,c.round(1).tolist()])
def pack(p):
    q=np.round(np.array(p)*2).astype(int);return np.concatenate([q[:1],np.diff(q,axis=0)]).ravel().tolist()
data={'coast':{'from':top,'step':10,'x':[round(x,1) for x in coast],'kind':''.join(kind),'room':room,'far':far},'areas':[[k,pack(p)] for k,p in areas]}
json.dump(data,open(out+'land.json','w'),separators=(',',':'))
print('areas',{k:sum(a[0]==k for a in areas) for k in 'gwcs'},'points',sum(len(a[1]) for a in areas),'KB',os.path.getsize(out+'land.json')//1000)
