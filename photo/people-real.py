# Builds the people for the photo look from Microsoft Rocketbox (MIT licence, see docs/licenses.txt): docs/photo/crowd.bin, crowd.webp and crowd-n.jpg.
# usage: python photo/people-real.py <rocketbox/Assets> <blender.exe> <folder for temporary files>
# Rocketbox gives the bodies, faces, folds and movements. Their own colours are taken out here and given back by photo/crowd.js, person by
# person. Sarongs, sarees, skirts, hair without a hat, short sleeves, umbrellas and bags are made here.
import sys,os,subprocess,pickle,importlib.util
sys.dont_write_bytecode=True # compiled copies hold the path of this computer, and the repo is public
here=os.path.dirname(os.path.abspath(__file__));spec=importlib.util.spec_from_file_location('kit',here+'/people-kit.py');kit=importlib.util.module_from_spec(spec);spec.loader.exec_module(kit)
from importlib import import_module
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
globals().update({k:v for k,v in vars(kit).items() if not k.startswith('__')})
ASSETS,BLENDER,TEMP=sys.argv[1:4];OUT=here+'/../docs/photo/';os.makedirs(TEMP,exist_ok=True)
def blender(*a):
 r=subprocess.run([BLENDER,'-b','--disable-autoexec','-P',here+'/people-blender.py','--',*a],capture_output=True,text=True)
 if 'Traceback' in r.stdout+r.stderr:raise SystemExit(r.stdout+r.stderr)
if not os.path.exists(TEMP+'/read.pkl'):blender('read',ASSETS,TEMP+'/read.pkl')
raw=pickle.load(open(TEMP+'/read.pkl','rb'));moves=raw['moves']
idle=lambda n:moves['f_idle_neutral_01' if n.startswith(('Female','Pilot','Business_F')) else 'm_idle_neutral_01']
av={n:Avatar(r,n).curl(idle(n)) for n,r in raw['people'].items()}
MAN,WOMAN,CHILD=av['Male_Adult_12'],av['Female_Adult_06'],av['Male_Child_02'] # the three skeletons
WORK,BOY,KURTA,PILOT,KAMEEZ=av['Wood_Male_01'],av['Male_Child_02'],av['Male_Adult_15'],av['Pilot_Female_02'],av['Female_Adult_06']
sheet=Sheet()

def blur(a,r):
 k=np.exp(-.5*(np.arange(-int(3*r)-1,int(3*r)+2)/r)**2);k/=k.sum();a=np.asarray(a,np.float32);h=len(k)//2
 for ax in (0,1):b=np.pad(a,[(h,h) if i==ax else (0,0) for i in (0,1)],'edge');a=sum(w*np.take(b,np.arange(a.shape[ax])+i,ax) for i,w in enumerate(k))
 return a
# ---- pictures: every piece loses its own colour and keeps only how much lighter or darker, or how much redder, each spot is
TILE={'m110':(0,2),'cm012':(1,2),'m204':(2,2),'f169':(3,2),'f202':(0,3),'made':(1,3)}
def lay(a,part,tile,rows,plain=None):
 n=sheet.n;name=a.r['pictures']+('_body' if part==0 else '_head');c=linear(picture(name+'_color.tga',n));d=picture(name+'_normal.tga',n)[...,:2];y,x=sheet.area(tile);ink=np.full((n,n,3),.4,np.float32);lie=np.zeros((n,n,2),np.float32)+.5;taken=np.zeros((n,n),bool)
 for which,mode,strength in rows:
  own,wide=shape_of(a,part,which,n);put=wide&~taken;grey=c@GREY;taken|=own
  if mode=='raw':v=c*strength
  else:
   mean=c[own].mean(0);lum=(grey/(mean@GREY))[...,None]
   if mode=='skin':v=np.clip(lum**strength*(.45+.55*np.clip(c/mean/np.maximum(lum,1e-3),.6,1.6)),0,1.5)*.4
   else:
    w_=own.astype(np.float32);broad=blur(lum[...,0]*w_,22)/np.maximum(blur(w_,22),.02);lum=np.where(wide[...,None],lum/np.maximum(broad,.2)[...,None]**.85,lum);v=np.clip(np.repeat(lum,3,2)**strength,0,2.2)*.4
  ink[put]=v[put];lie[put]=d[put]
 if plain: # covers a print with plain cloth from elsewhere on the same garment
  (x0,y0,x1,y1),(fx,fy)=[[int(v*n) for v in q] for q in plain];w,h=x1-x0,y1-y0;u=np.minimum(np.minimum(np.arange(w),np.arange(w)[::-1])[None],np.minimum(np.arange(h),np.arange(h)[::-1])[:,None])/(.025*n);u=np.clip(u,0,1)[...,None]
  for a_ in (ink,lie):a_[y0:y1,x0:x1]=a_[y0:y1,x0:x1]*(1-u)+a_[fy:fy+h,fx:fx+w].copy()*u
 sheet.ink[y,x]=ink;sheet.lie[y,x,:2]=lie
lay(WORK,0,TILE['m110'],[([2,3,4,6],'cloth',.75),([5,7],'cloth',.8),([0,1],'skin',.9),([8,9,11,12],'raw',1),([10],'raw',1)])
lay(BOY,0,TILE['cm012'],[([2,3,4,5,16],'cloth',1),([6,7],'cloth',1),([0,1,8,9]+list(range(10,27)),'skin',.8)],plain=((.375,.535,.625,.75),(.375,.06)))
lay(KURTA,0,TILE['m204'],[([2,5,6,9,10,11,12,15,16],'cloth',1),([7,8],'cloth',1),([0,1],'skin',.9),([3,4,13,14],'raw',1)])
lay(KAMEEZ,0,TILE['f202'],[([2,5,6,7,10,11],'cloth',1),([3,4],'cloth',1),([0,1],'skin',.9),([8,9,12,13],'raw',1)])
lay(PILOT,0,TILE['f169'],[([0,7],'cloth',1),([3,4],'cloth',.8),([1,2,5,6],'skin',.9),([8,9,10,11,12,13,14,15],'raw',1)])

# The lining of the blouse collar is almost black in the source: lifted to the brightness of the cloth round it.
y_,x_=sheet.area(TILE['f169']);yy,xx=np.mgrid[0:sheet.n,0:sheet.n]/sheet.n;k_=step(1.,.75,np.hypot((xx-.5)/.2,(1-yy-.535)/.15))[...,None];a_=sheet.ink[y_,x_];sheet.ink[y_,x_]=a_*(1-k_)+np.maximum(a_,.36)*k_
# ---- cutting and adding
ARM=lambda s,body:(body.head[B[s+' UpperArm']],body.head[B[s+' Forearm']])
def along(m,s,body):a,b=ARM(s,body);d=b-a;return (m.P-a)@d/(d@d)
def short(m,s,body,at):return cut(m,at-along(m,s,body))
# Lets a shirt hang over the trousers: cut level, then carried down to the hem in the shape of the longer garment, with the picture mirrored.
def hang(m,level,hem,like,rows=5,loose=1.,cloth=None,thigh=.45):
 m=cut(m,m.P[:,1]-level);e={}
 for t in m.tri.tolist():
  for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):e[(a,b)]=1
 rim=[(a,b) for a,b in e if (b,a) not in e and abs(m.P[a,1]-level)<1e-4 and abs(m.P[b,1]-level)<1e-4];c=np.array([0,0,m.P[np.array(rim)[:,0],2].mean()])
 L=like.P;ang=lambda p:np.arctan2(p[...,0],p[...,2]-c[2]);far=lambda p:np.hypot(p[...,0],p[...,2]-c[2])
 def reach(a,y):w=np.exp(-((L[:,1]-y)/.03)**2-((np.angle(np.exp(1j*(ang(L)-a))))/.16)**2);return (w*far(L)).sum()/max(w.sum(),1e-9)
 ids=np.unique(rim);at={v:i for i,v in enumerate(ids)};P,N,uv,q,W=[],[],[],[],[];n=len(ids);a0,r0=ang(m.P[ids]),far(m.P[ids])
 # How the picture runs up the garment at each edge point.
 up=m.P[:,1]>level+.02;src=np.flatnonzero(up)
 for j in range(0 if cloth else 1,rows+1):
  y=level-(level-hem)*j/rows
  r=np.array([max(mix_(r0[i],reach(a0[i],y)*loose,step(0,.55,j/rows)),r0[i]*.97) for i in range(n)]);p=np.stack([np.sin(a0)*r,np.full(n,y),np.cos(a0)*r+c[2]],1)
  # mirrored place in the picture: the point as far above the cut, on the same side
  want=np.stack([m.P[ids,0],np.full(n,level+.045-abs((level-y)%.09-.045)),m.P[ids,2]],1);same=[]
  for i in range(n):
   d=((m.P-want[i])**2).sum(1)+np.where(np.linalg.norm(m.uv-m.uv[ids[i]],axis=1)>.12,9,0);k=np.argsort(d)[:4];w=1/(d[k]+1e-6);w/=w.sum();same.append((w@m.uv[k],w@m.q[k]))
  s_=np.array([s[0] for s in same]);P.append(p);uv.append(np.stack([m.uv[ids,0]*.7+s_[:,0]*.3,s_[:,1]],1));q.append(np.stack([m.q[ids,0],m.q[ids,1]-np.sign(m.q[src,1].mean()-m.q[ids,1])*(level-y)],1));w=m.W[ids].copy();W.append(w)
 P,uv,q,W=map(np.concatenate,(P,uv,q,W));base=len(m.P);tri=[]
 if cloth:
  # Cloth from another garment: front and back are looked up apart, so that no triangle jumps across the picture.
  f_,b_,_=closest(P,cloth.P,cloth.tri);uv=mixed(cloth.uv,cloth.tri,f_,b_)
 idx=(lambda j,v:base+j*n+at[v]) if cloth else (lambda j,v:v if j==0 else base+(j-1)*n+at[v])
 for j in range(rows):
  for a,b in rim:tri+=[[idx(j,b),idx(j,a),idx(j+1,a)],[idx(j,b),idx(j+1,a),idx(j+1,b)]]
 if cloth:
  far=lambda t:max(np.abs(uv[t[i]-base]-uv[t[j]-base]).max() for i,j in ((0,1),(1,2),(2,0)));more_=[]
  for t in tri:
   if far(t)>.03:
    a_=uv[t[0]-base];new=[]
    for v in t[1:]:
     d=uv[v-base];k=np.clip(d-a_,-.012,.012);new.append(len(P)+len(more_)+base);more_.append((v-base,a_+k))
    t[1:]=new
  if more_:i_=[v for v,_ in more_];P,q,W=(np.concatenate([x_,x_[i_]]) for x_ in (P,q,W));uv=np.concatenate([uv,np.array([u for _,u in more_])])
 # The hem follows the thighs a little.
 k=step(level,hem-.1,P[:,1])[:,None];side=step(-.09,.09,P[:,0])[:,None];W=W*(1-k);W[:,B['Pelvis']]+=(1-thigh)*k[:,0];W[:,B['L Thigh']]+=thigh*k[:,0]*side[:,0];W[:,B['R Thigh']]+=thigh*k[:,0]*(1-side[:,0])
 out=Mesh(np.concatenate([m.P,P]),np.concatenate([m.N,P*0]),np.concatenate([m.uv,uv]),np.concatenate([m.q,q]),np.concatenate([m.W,W]),np.concatenate([m.tint,np.full(len(P),m.tint[0])]),np.concatenate([m.tri,np.array(tri)]))
 fresh=smooth_normals(out.P,out.tri);t=step(level+.05,level,out.P[:,1])[:,None];out.N=unit(out.N*(1-t)+fresh*t);return out
mix_=lambda a,b,t:a*(1-t)+b*t

# ---- heads
def painted_places(a,part,which,n):
 f=np.concatenate([a.split(part)[i] for i in which]);uv=a.r['uv'][f]*n;uv[...,1]=n-uv[...,1];P=a.P[a.r['tri'][f]];out=np.full((n,n,3),np.nan,np.float32)
 for t,p in zip(uv,P):
  lo=np.maximum(np.floor(t.min(0)).astype(int)-1,0);hi=np.minimum(np.ceil(t.max(0)).astype(int)+2,n);x,y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5);a_,b_,c_=t;d=(b_[1]-c_[1])*(a_[0]-c_[0])+(c_[0]-b_[0])*(a_[1]-c_[1])
  if abs(d)<1e-9:continue
  u=((b_[1]-c_[1])*(x-c_[0])+(c_[0]-b_[0])*(y-c_[1]))/d;v=((c_[1]-a_[1])*(x-c_[0])+(a_[0]-c_[0])*(y-c_[1]))/d;w=1-u-v;k=(u>-.06)&(v>-.06)&(w>-.06);out[lo[1]:hi[1],lo[0]:hi[0]][k]=(u[...,None]*p[0]+v[...,None]*p[1]+w[...,None]*p[2])[k]
 return out
rng=np.random.default_rng(5)
def spread(img,known,times=14): # carries the edge of a piece outwards, so that nothing else shines through at its seams
 img,known=img.copy(),known.copy()
 for _ in range(times):
  total=np.zeros_like(img);n_=np.zeros(known.shape,np.float32)
  for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):q=np.roll(known,(dy,dx),(0,1));total+=np.roll(img,(dy,dx),(0,1))*q[...,None];n_+=q
  new=~known&(n_>0);img[new]=total[new]/n_[new][:,None];known|=new
 return img,known
# Skin keeps its marks, hair its strands. Hair is found by how dark it is, or by where it must be, and is told apart in the third channel.
def lay_head(a,tile,hats=(),line=None,low=.34,beard=True,donor=None,jaw=True,patch=(.05,.07,.24,.26)):
 n=sheet.n;name=a.r['pictures']+'_head';c=linear(picture(name+'_color.tga',n));d=picture(name+'_normal.tga',n)[...,:2];isl=a.split(1);eyes=[i for i,f in enumerate(isl) if len(f)==126]
 rest=[i for i,f in enumerate(isl) if i not in eyes and i!=0 and i not in hats and not (a.r['uv'][f].mean((0,1))<[.205,.42]).all()]
 own,wide=shape_of(a,1,[0],n,24);P=painted_places(a,1,[0],n);grey=c@GREY;eye=a.P[a.r['tri'][isl[eyes[0]]]][...,1].mean();front=(P[...,2]>P[...,2][own&~np.isnan(P[...,2])].mean()+.03)&(np.abs(P[...,1]-eye)<.06);mean=np.median(c[own&front],0);lum=grey/(mean@GREY)
 near=np.nan_to_num(P,nan=-9);dark=blur(lum,1.6);hair=step(low+.16,low-.13,dark)*(step(eye-.13,eye-.09,near[...,1]) if beard else np.maximum(step(eye-.05,eye-.02,near[...,1]),step(.02,-.02,near[...,2]-np.median(P[...,2][own&~np.isnan(P[...,2])]))));yes=own.copy()
 away=np.degrees(np.abs(np.arctan2(near[...,0],near[...,2]-np.median(near[own][:,2])+.02)))
 hair=hair*(1-step(.017,.011,np.abs(near[...,1]-eye+.001))*step(.008,.013,np.abs(near[...,0]))*step(.056,.05,np.abs(near[...,0]))*step(-.02,.02,near[...,2]-np.median(near[own][:,2])))
 if not jaw:
  k=step(eye-.02,eye-.04,near[...,1])*step(.045,.055,np.abs(near[...,0]))*step(-.05,-.02,near[...,2]-np.median(near[own][:,2]));hair=hair*(1-k);lum=lum*(1-k)+np.maximum(lum,.72)*k;c=c*(1-k[...,None])+np.maximum(c,mean*.72)*k[...,None]
 if line:
  noise=blur(rng.normal(size=(n,n)),2.);noise/=noise.std();at=np.interp(away,*zip(*line))+eye+noise*.0022;cover=step(-.005,.007,near[...,1]-at)*yes;x0,y0,w,h=[int(v*n) for v in patch];yy,xx=np.mgrid[0:n,0:n];tri=lambda v,k:np.abs((v%(2*k))-k).clip(0,k-1);strands=(lum if donor is None else donor)[y0+tri(yy,h),x0+tri(xx,w)];lum=lum*(1-cover)+strands*cover;hair=np.maximum(hair,cover)
 hm=max(float(np.median(lum[(hair>.8)&own])) if ((hair>.8)&own).any() else .1,.02);ratio=c/np.maximum(mean,1e-3);chroma=np.clip(ratio/np.maximum((ratio@GREY)[...,None],1e-3),.65,1.5);skin=np.clip(lum,0,1.45)[...,None]*(.35+.65*chroma);k=hair[...,None];full=(1-k)+k*hm;v=np.clip(np.where(k>.98,np.clip(lum/hm,.25,2.4)[...,None],skin/full),0,2.4)*.4;y,x=sheet.area(tile);ink=np.full((n,n,3),.4,np.float32);lie=np.zeros((n,n,3),np.float32)+[.5,.5,1]
 core=own&~(np.roll(~own,1,0)|np.roll(~own,-1,0)|np.roll(~own,1,1)|np.roll(~own,-1,1));both,known=spread(np.concatenate([v,d,1-hair[...,None]],2).astype(np.float32),core);ink[known]=both[known][:,:3];lie[known]=both[known][:,3:]
 whole=own.copy()
 for w_ in (rest,hats,eyes):
  if len(w_):whole|=shape_of(a,1,w_,n,0)[0]
 for which,mode in ((rest,'hair'),(list(hats),'cloth'),(eyes,'raw')):
  if not len(which):continue
  o,w=shape_of(a,1,which,n,8);w&=~(whole&~o);m=np.median(grey[o]);q=np.clip(np.repeat((grey/m)[...,None],3,2),0,2.3)*.4 if mode!='raw' else c*.8;ink[w]=q[w];lie[w,:2]=d[w];lie[w,2]=0 if mode=='hair' else 1
 sheet.ink[y,x]=ink;sheet.lie[y,x]=lie;return dict(lum=lum,av=a,tile=tile,eyes=eyes,rest=rest,hats=list(hats),hair=hair*own)
def head(h,lift=0,hat=True,line=None,slim=0):
 a,tile=h['av'],h['tile'];m=a.take(1,[0],tile,SKIN);eye=a.P[a.r['tri'][a.split(1)[h['eyes'][0]]]][...,1].mean()
 if lift:up=m.P[:,1]-eye;away=np.degrees(np.abs(np.arctan2(m.P[:,0],m.P[:,2]-np.median(m.P[:,2])+.02)));k=step(.002,.018,up-np.interp(away,*zip(*line)))*(1-.35*step(70,110,away)*step(.06,.0,up));m.P=m.P+m.N*(k*lift*(.5+.5*step(.02,.09,up)))[:,None]
 if slim:k=step(-.115,-.1,m.P[:,1]-eye)*step(-.01,-.03,m.P[:,1]-eye)*step(.05,.03,np.abs(m.P[:,0]))*step(.045,.065,m.P[:,2]-np.median(m.P[:,2]));m.P[:,0]*=1-slim*k;m.P[:,2]-=slim*.022*k*step(-.05,-.06,m.P[:,1]-eye)
 parts=[m]
 parts.append(a.take(1,h['eyes'],tile,RAW))
 if h['rest']:parts.append(a.take(1,h['rest'],tile,SKIN))
 if h['hats'] and hat:parts.append(a.take(1,h['hats'],tile,EXTRA))
 return Mesh.join(parts)
LINE=[(0,.066),(18,.066),(34,.072),(48,.058),(60,.035),(74,.022),(180,.0)]
faces={'moustache':lay_head(av['Police_Male_01'],(0,0),hats=(4,6,7,9,13,14,15),line=LINE,jaw=False)}
faces['tied']=lay_head(PILOT,(2,1),beard=False,low=.4)
heads={'moustache':(head(faces['moustache'],.011,False,LINE),MAN),'tied':(head(faces['tied']),WOMAN)}

# ---- hung cloth. Folds are heights in metres, by turn (front is 0, growing towards the left arm) and height; the picture keeps the fine ones.
waves=[(rng.uniform(.6,1.4),rng.uniform(0,6.28),rng.uniform(-1,1)) for _ in range(40)]
def soft(a,y,k,tall,seed=0):
 v=0
 for i in range(6):f,p,t=waves[(i+seed*6)%40];v=v+np.sin(np.round(k*f*(1+.5*i))*a+p+y*tall*t*(1+i*.6)+1.3*np.sin(y*tall*.7+p*2))/(1+i*.5)
 return v/2.6
def ridge(x):return 1-np.abs(np.sin(x))
def saree_folds(a,y):
 front=step(.62,.3,np.abs(a-.08))*step(1.02,.55,y);pleats=.017*(np.abs(((a-.08)*9.5/np.pi)%1*2-1)**.8-.5)*front;drape=.008*soft(a+1.1*(y-.5),y,7,5,1)*(1-front)*step(1.03,.8,y);return pleats+drape+.0035*soft(a+2.2*y,y,16,9,2)*step(1.05,.9,y)
def sarong_folds(a,y):
 d=a-.12;tuck=.03*np.exp(-(d/.07)**2)-.012*np.exp(-((d-.17)/.07)**2)+.016*np.exp(-((d-.32)/.08)**2);return tuck*step(.82,.74,y)+.009*soft(a,y,6,4,3)*step(1.0,.6,y)+.004*soft(a+1.5*y,y,15,8,4)*step(1.05,.9,y)
def skirt_folds(a,y):return (.017*(ridge(a*8)-.5)+.008*soft(a,y,9,3,5))*step(1.0,.62,y)+.002*soft(a,y,20,8,2)
CLOTH={'saree':(0,.38,.5,.62),'sarong':(.5,.38,.5,.62),'skirt':(0,0,.42,.38),'fall':(.42,0,.28,.38),'strands':(.7,0,.3,.38)} # in the square called made
def cloth_place(name,u,v):x,y,w,h=CLOTH[name];g=.012;return place(TILE['made'],np.stack([x+g+u*(w-2*g),y+g+(1-v)*(h-2*g)],-1))
def cloth_picture(name,height,wide,tall,deep=42.):
 x,y,w,h=CLOTH[name];n=sheet.n;X,Y=round(x*n),round((1-y-h)*n);W,H=round(w*n),round(h*n);g=.012;u=((np.arange(W)+.5)/n-g)/(w-2*g);v=((np.arange(H)+.5)/n-g)/(h-2*g);U,V=np.meshgrid(u.clip(0,1),v.clip(0,1));z=height(U,V)
 dx=np.gradient(z,axis=1)/(wide/W);dy=np.gradient(z,axis=0)/(tall/H);l=np.sqrt(1+dx*dx+dy*dy);ys,xs=sheet.area(TILE['made']);a=(slice(ys.start+Y,ys.start+Y+H),slice(xs.start+X,xs.start+X+W))
 sheet.lie[a]=np.stack([.5-.5*dx/l,.5-.5*dy/l,np.ones_like(l)],-1);flat=z-blur(z,9);sheet.ink[a]=np.clip(.4*(1+deep*flat),.12,.75)[...,None]
def radial(mesh_points,axis_z):
 L=mesh_points;la=np.arctan2(L[:,0],L[:,2]-axis_z);lr=np.hypot(L[:,0],L[:,2]-axis_z)
 return lambda a,y:(lambda w:(w*lr).sum(-1)/np.maximum(w.sum(-1),1e-9))(np.exp(-((L[:,1]-y[...,None])/.03)**2-(np.angle(np.exp(1j*(la-a[...,None])))/.2)**2))
def outline_at(ring_discs,length):
 k=np.linspace(0,2*np.pi,160,endpoint=False);pts=belt_outline(ring_discs,length);mid=pts.mean(0);a=np.arctan2(pts[:,0]-mid[0],pts[:,1]-mid[1]);o=np.argsort(a);return mid,lambda q:np.interp(np.angle(np.exp(1j*q)),a[o],np.hypot(*(pts-mid).T)[o],period=2*np.pi)
def belt_outline(discs,length):
 pts=lambda g:np.concatenate([np.array([c])+(r+g)*np.stack([np.cos(ROUND),np.sin(ROUND)],1) for c,r in discs]);h=outline(pts(0));P=np.linalg.norm(np.roll(h,-1,0)-h,axis=1).sum();h=outline(pts((length-P)/(2*np.pi)));h=np.concatenate([h,h[:1]]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(h,axis=0),axis=1))];t=np.linspace(0,d[-1],200,endpoint=False);return np.stack([np.interp(t,d,h[:,0]),np.interp(t,d,h[:,1])],1)
# A tube of cloth from the waist down. knee and hem are its lengths round, in metres.
def tube(name,body,form,folds,top,low,knee,hem,rest,tint,across=52,down=20,gap=.008,hips=.84,picture=True):
 kd,hd=legs(body.head,body,1.);mk,rk=outline_at(kd,knee);mh,rh=outline_at(hd,hem);cz=form[:,2].mean();rt=radial(form,cz)
 def at(u,v):
  a=(u-.5)*2*np.pi;y=top+(low-top)*v;t=step(hips+.08,KNEE,y);b=np.clip((KNEE-y)/(KNEE-HEM),0,1.25);k=.5;fa,ba=np.abs(a)<k,np.abs(a)>np.pi-k;ry=np.maximum(y,hips-.02);ro=rt(a,ry);zf=(rt(0*a+k,ry)+rt(0*a-k,ry))*.5*np.cos(k);zb=(rt(0*a+np.pi-k,ry)+rt(0*a-np.pi+k,ry))*.5*np.cos(k);soft_=step(1.03,.95,y);ro=np.where(fa,ro*(1-soft_)+np.minimum(zf/np.maximum(np.cos(a),.5),zf*1.12)*soft_,ro);ro=np.where(ba,ro*(1-soft_)+np.minimum(zb/np.maximum(-np.cos(a),.5),zb*1.12)*soft_,ro);r=(ro+gap)*(1-t)+t*(rk(a)*(1-b)+rh(a)*b);z=cz*(1-t)+t*(mk[1]*(1-b)+mh[1]*b);return a,y,r,z
 wide=knee*1.05
 if picture:cloth_picture(name,lambda U,V:folds((U-.5)*2*np.pi,top+(low-top)*V),wide,top-low)
 u,v=np.meshgrid(np.linspace(0,1,across+1),np.linspace(0,1,down+1));a,y,r,z=at(u.ravel(),v.ravel());r=r+folds(a,y);P=np.stack([np.sin(a)*r,y,np.cos(a)*r+z],1);i=np.arange((down)*(across+1)).reshape(down,across+1)[:,:-1].ravel();n=across+1
 tri=np.concatenate([np.stack([i,i+n,i+1],1),np.stack([i+1,i+n,i+n+1],1)]);q=np.stack([a*.2,y-low],1);uv=cloth_place(name,u.ravel(),v.ravel());W=ring_weights(P,body,rest);return Mesh(P,smooth_normals(P,tri),uv,q,W,np.full(len(P),tint),tri)
# A length of cloth laid over the body along a path. Every point is kept off the body by gap.
def laid(name,path,side,width,over,gap,tint,across=10,down=34,folds=None,picture=True):
 t=np.linspace(0,1,down+1);k=np.linspace(0,1,len(path));curve=lambda A:np.stack([np.interp(t,k,np.array(A,float)[:,c]) for c in range(3)],1)
 def smooth(A,n=2):
  A=A.copy()
  for _ in range(n):A[1:-1]=(A[:-2]+2*A[1:-1]+A[2:])/4
  return A
 C,D,w=smooth(curve(path),3),unit(smooth(curve(side),3)),np.interp(t,k,width);u=np.linspace(0,1,across+1);P=(C[:,None]+D[:,None]*((u[None,:,None]-.5)*w[:,None,None]));S=P.shape
 def off(P):
  f,b,d=closest(P.reshape(-1,3),over.P,over.tri);c=mixed(over.P,over.tri,f,b);n=unit(mixed(over.N,over.tri,f,b));h=((P.reshape(-1,3)-c)*n).sum(1);far=np.linalg.norm(P.reshape(-1,3)-c,axis=1);push=np.where((h<gap)&(far<.2),gap-h,0);return (P.reshape(-1,3)+n*push[:,None]).reshape(S),f,b
 for _ in range(10):
  P,f,b=off(P);P[1:-1]=P[1:-1]*.5+(P[:-2]+P[2:])*.25;P[:,1:-1]=P[:,1:-1]*.6+(P[:,:-2]+P[:,2:])*.2
 P[...,0]=np.where(P[...,1]>1.33,np.clip(P[...,0],-.158,.158),P[...,0]);P,f,b=off(P);P[...,0]=np.where(P[...,1]>1.36,np.clip(P[...,0],-.165,.165),P[...,0]);i=np.arange(down*(across+1)).reshape(down,across+1)[:,:-1].ravel();n=across+1;tri=np.concatenate([np.stack([i,i+1,i+n],1),np.stack([i+1,i+n+1,i+n],1)]);U,V=np.meshgrid(u,t);long_=np.linalg.norm(np.diff(C,axis=0),axis=1).sum()
 P=P.reshape(-1,3);N=smooth_normals(P,tri);edge=np.minimum(np.minimum(U,1-U)*.9,(1-V)*long_*.35).ravel();W=mixed(over.W,over.tri,f,b)
 if folds and picture:cloth_picture(name,folds,.5,long_,60.)
 if folds:P=P+N*(folds(U,V).ravel()*.8)[:,None];N=smooth_normals(P,tri)
 return Mesh(P,N,cloth_place(name,U.ravel(),V.ravel()),np.stack([V.ravel()*long_,edge],1),W,np.full(len(P),tint),tri)
def ground(m,body): # soles at nought
 m.P[:,1]-=m.P[:,1].min();return m
def bare_feet(body,to=.15):
 m=refit(BOY.take(0,[8,9]+list(range(10,27)),TILE['cm012'],SKIN),BOY,body,.98);m.P[:,1]-=m.P[:,1].min();return cut(m,to-m.P[:,1])
RINGS={'woman':(1.08,1.34),'man':(1.16,1.36)}
REST={k:[belt(legs(b.head,b,1.)[0],RINGS[k][0])[0],belt(legs(b.head,b,1.)[1],RINGS[k][1])[0]] for k,b in (('woman',WOMAN),('man',MAN))}
def spot(m,avatar_tile,uv,tint):m=m.copy();m.uv=place(avatar_tile,np.tile(uv,(len(m.P),1))+(m.q-m.q.mean(0))*.05);return m.paint(tint)
def blouse_(torso,low,neck=.122):
 m=cut(torso,torso.P[:,1]-low);m=cut(m,np.linalg.norm((m.P-[0,1.49,.006])*[1.22,.95,1.05],axis=1)-neck);uv=inside(m.uv);front=uv[:,1]<.535;uv[front,1]=2*.535-uv[front,1];d=np.linalg.norm((m.P-[0,1.49,.006])*[1.22,.95,1.05],axis=1);edge=d<neck+.045;good=np.flatnonzero(~edge&(m.P[:,1]>1.25)) # the lining of the old collar is dark, so the edge takes its cloth from further out
 for i in np.flatnonzero(edge):uv[i]=uv[good[((m.P[good]-m.P[i]-unit(m.P[i]-[0,1.47,.006])*.03)**2).sum(1).argmin()]]
 m.uv=place(TILE['f169'],uv);return m
def no_sleeve(m): # cloth over the shoulder follows the shoulder, not the arm
 for s_ in 'LR':m.W[:,B[s_+' Clavicle']]+=m.W[:,B[s_+' UpperArm']];m.W[:,B[s_+' UpperArm']]=0
 return m
def ribs(n):return lambda U,V:.006*(np.abs((U*n)%1*2-1)-.5)*(.45+.55*np.exp(-((V-.45)/.22)**2))+.003*np.sin(V*23+U*5+2*np.sin(U*9))
def saree(kandy=False):
 T=TILE['f169'];torso=PILOT.take(0,[0],T,UPPER);form=PILOT.take(0,[0,3,4],T,UPPER);blouse=blouse_(torso,1.065)
 skirt=tube('saree',WOMAN,form.P[form.P[:,1]<1.1],saree_folds,1.085,.022,*RINGS['woman'],REST['woman'],LOWER);over=[cut(torso,torso.P[:,1]-1.0),skirt];extra=[]
 if kandy: # the frill round the waist of the osariya
  frill=lambda a,y:(.004+.02*step(1.05,.93,y))*(ridge(a*17+.5*np.sin(a*3))-.35)+.03*step(1.06,.92,y);f=tube('skirt',WOMAN,form.P[form.P[:,1]<1.1],frill,1.095,.925,*RINGS['woman'],REST['woman'],LOWER,72,4,.014,picture=False);f.W[:]=0;f.W[:,B['Pelvis']]=.65;f.W[:,B['Spine']]=.35;extra=[f];over.append(f)
 body=Mesh.join(over);body.N=smooth_normals(body.P,body.tri)
 path=[[-.17,1.0,-.04],[-.15,1.04,.09],[-.04,1.12,.14],[.03,1.23,.15],[.078,1.35,.08],[.1,1.475,-.03],[.105,1.42,-.12],[.1,1.27,-.15],[.1,1.08,-.14],[.09,.9,-.17],[.08,.72,-.2],[.075,.6,-.2]]
 side=[[-.15,-1,0],[-.3,-.95,0],[-.5,-.85,0],[-.72,-.7,0],[-.9,-.35,-.1],[-1,0,0],[-1,.05,0],[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0]];width=[.16,.26,.27,.21,.14,.1,.11,.13,.15,.17,.18,.19] if kandy else [.24,.4,.54,.48,.26,.12,.14,.22,.3,.34,.36,.37]
 fall=no_sleeve(laid('fall',path,side,width,body,.011,LOWER,folds=ribs(5)));return Mesh.join([blouse,under(blouse),skirt,fall,*extra,woman_arms(),bare_feet(WOMAN)])

# ---- everybody else
SHOES=lambda body,tint=RAW:ground(WORK.take(0,[8,9,11,12],TILE['m110'],tint) if body is MAN else refit(WORK.take(0,[8,9,11,12],TILE['m110'],tint),MAN,body,.97),body)
def bare_arms(body):m=BOY.take(0,[0,1],TILE['cm012'],SKIN);return m if body is BOY else refit(m,BOY,body,.98)
def long_legs(a,which,tile,top):m=a.take(0,which,TILE[tile],LOWER);return cut(m,top-m.P[:,1])
def button_band(top,hem): # the strip with the buttons runs on down to the hem
 y=np.linspace(1.125,hem,8);x=np.array([-.024,.004]);P=np.array([[x_,y_,.3] for y_ in y for x_ in x]);A,C_,D_=(top.P[top.tri[:,i]] for i in range(3))
 for p in P: # the cloth straight behind each point
  d=(C_[:,0]-A[:,0])*(D_[:,1]-A[:,1])-(D_[:,0]-A[:,0])*(C_[:,1]-A[:,1]);ok=np.abs(d)>1e-12;d=np.where(ok,d,1);u=((p[0]-A[:,0])*(D_[:,1]-A[:,1])-(D_[:,0]-A[:,0])*(p[1]-A[:,1]))/d;v=((C_[:,0]-A[:,0])*(p[1]-A[:,1])-(p[0]-A[:,0])*(C_[:,1]-A[:,1]))/d;q=ok&(u>-.01)&(v>-.01)&(u+v<1.01);z=A[:,2]*(1-u-v)+C_[:,2]*u+D_[:,2]*v;p[2]=z[q].max() if q.any() else .15
 src=WORK.take(0,[2],TILE['m110'],UPPER);back=P.copy();back[:,1]=1.13+(1.125-P[:,1])*.62;f_,b_,_=closest(back+[0,0,.01],src.P,src.tri);uv=mixed(src.uv,src.tri,f_,b_);q=mixed(src.q,src.tri,f_,b_);i=np.arange(0,14,2);tri=np.concatenate([np.stack([i,i+2,i+1],1),np.stack([i+1,i+2,i+3],1)]);f_,b_,_=closest(P,top.P,top.tri);P[:,2]+=.004;return Mesh(P,mixed(top.N,top.tri,f_,b_),uv,q,mixed(top.W,top.tri,f_,b_),np.full(len(P),UPPER),tri)
def shirt_top(hem=.83,at=.72,thigh=.45):
 T=TILE['m110'];top=hang(WORK.take(0,[2],T,UPPER),1.1,hem,KURTA.take(0,[2,11,12],T,UPPER),6,1.05,thigh=thigh,cloth=KURTA.take(0,[2],TILE['m204'],UPPER));return [top,button_band(top,hem),WORK.take(0,[6],T,UPPER)]+[short(WORK.take(0,[i],T,UPPER),s,WORK,at) for s,i in (('R',3),('L',4))]
def man_shirt():return Mesh.join([*shirt_top(),long_legs(WORK,[5,7],'m110',.9),SHOES(MAN),bare_arms(MAN)])
def man_slippers():return Mesh.join([*shirt_top(.8,.8),long_legs(KURTA,[7,8],'m204',.87),bare_arms(MAN),bare_feet(MAN)])
def man_office():
 T=TILE['m110'];t=WORK.take(0,[5,7],T,LOWER);top=cut(t,t.P[:,1]-.9);belt_=inside(top.uv)[:,1]>.968;top=top.pick(belt_[top.tri].all(1)).paint(EXTRA);top.P=top.P+top.N*.004
 return Mesh.join([WORK.take(0,[2,3,4,6],T,UPPER),long_legs(KURTA,[7,8],'m204',1.02),top,WORK.take(0,[0,1],T,SKIN),SHOES(MAN)])
def man_loose(): # a long-sleeved shirt worn over the trousers, its sleeves turned up
 T=TILE['m110'];body_=shirt_top(.82)[:2];arms=[]
 for s_,i in (('R',3),('L',4)):
  m=WORK.take(0,[i],T,UPPER);a,b_,c_=(MAN.head[B[s_+k]] for k in (' UpperArm',' Forearm',' Hand'));t=((m.P-b_)@(c_-b_))/((c_-b_)@(c_-b_));arms.append(cut(m,.34-t))
 return Mesh.join([*body_,*arms,long_legs(WORK,[5,7],'m110',.88),bare_arms(MAN),bare_feet(MAN)])
def man_shorts():
 pants=refit(BOY.take(0,[6,7],TILE['cm012'],LOWER),BOY,MAN,1.04);calf=refit(BOY.take(0,[8,9],TILE['cm012'],SKIN),BOY,MAN,1.);return Mesh.join([tee(MAN),chest_skin(MAN),cut(pants,.86-pants.P[:,1]),cut(calf,calf.P[:,1]-.14),bare_arms(MAN),bare_feet(MAN)])
def tee(body):m=BOY.take(0,[2,3,4,5,16],TILE['cm012'],UPPER);return m if body is BOY else refit(m,BOY,body)
def chest_skin(body):m=BOY.take(1,[0],faces['boy']['tile'],BARE);m=cut(m,1.235-m.P[:,1]);m.P=m.P-m.N*.002;return refit(m,BOY,body)
def under(top): # the skin that shows inside a neckline, kept just below the cloth
 m=chest_skin(WOMAN);m=cut(m,.175-np.linalg.norm((m.P-[0,1.49,.006])*[1.22,.95,1.05],axis=1));f_,b_,_=closest(m.P,top.P,top.tri);on=mixed(top.P,top.tri,f_,b_);n_=unit(mixed(top.N,top.tri,f_,b_));h_=((m.P-on)*n_).sum(1);near_=step(.09,.05,np.linalg.norm(m.P-on,axis=1))*step(.085,.115,np.linalg.norm((m.P-[0,1.49,.006])*[1.22,.95,1.05],axis=1));m.P=m.P-n_*((h_+.005)*near_)[:,None];return m
def man_tee():return Mesh.join([tee(MAN),chest_skin(MAN),long_legs(WORK,[5,7],'m110',.85),bare_arms(MAN),bare_feet(MAN)])
def man_sarong_cloth(top=.9,gap=.012):form=WORK.take(0,[2,5,7],TILE['m110'],UPPER);return tube('sarong',MAN,form.P[form.P[:,1]<1.1],sarong_folds,top,.07,*RINGS['man'],REST['man'],LOWER,48,18,gap)
def man_sarong():
 return Mesh.join([*shirt_top(thigh=.08),man_sarong_cloth(),bare_arms(MAN),bare_feet(MAN,.2)])
def man_sarong_tee():
 s=man_sarong_cloth(1.0,.02);t=tee(MAN);k=step(.93,.995,s.P[:,1]);f_,b_,_=closest(s.P,t.P,t.tri);on=mixed(t.P,t.tri,f_,b_)+mixed(t.N,t.tri,f_,b_)*.006;s.P=s.P*(1-k[:,None])+on*k[:,None] # knotted tight at the waist
 return Mesh.join([cut(t,np.where(np.abs(t.P[:,0])>.24,1,t.P[:,1]-.955)),chest_skin(MAN),s,bare_arms(MAN),bare_feet(MAN,.2)])
def man_kurta():T=TILE['m204'];return Mesh.join([KURTA.take(0,[2,5,6,9,10,11,12,15,16],T,UPPER),KURTA.take(0,[7,8],T,LOWER),KURTA.take(0,[0,1],T,SKIN),KURTA.take(0,[3,4,13,14],T,RAW)])
def collar(body):m=refit(WORK.take(0,[6],TILE['m110'],UPPER),MAN,body);c=m.P.mean(0);m.P=c+(m.P-c)*[1.34,.9,1.3];m.P[:,1]+=1.14-m.P[:,1].min();return m
def socks():calf=BOY.take(0,[8,9],TILE['cm012'],SKIN);k=cut(calf,.2-calf.P[:,1]);k.P=k.P+k.N*.004;return [cut(calf,calf.P[:,1]-.19),spot(k,TILE['cm012'],(.5,.8),UPPER)]
def boy_school():return Mesh.join([tee(BOY),collar(BOY),BOY.take(0,[6,7],TILE['cm012'],LOWER),*socks(),bare_arms(BOY),SHOES(BOY,EXTRA)])
class Shape: # a made-up outline for a hem: height, half width, half depth and middle
 def __init__(s,rows):
  h=[q[0] for q in rows][::-1];ys=np.linspace(rows[0][0],rows[-1][0],14);y=np.repeat(ys,40);a=np.tile(np.linspace(-np.pi,np.pi,40,endpoint=False),14);f=lambda i:np.interp(y,h,[q[i] for q in rows][::-1]);s.P=np.stack([np.sin(a)*f(1),y,np.cos(a)*f(2)+f(3)],1)
def girl_school():
 dress=hang(BOY.take(0,[2,3],TILE['cm012'],UPPER),.79,.36,Shape([(.82,.155,.115,.012),(.7,.185,.15,.008),(.55,.22,.19,.005),(.34,.26,.225,.0)]),7);turn=np.arctan2(dress.P[:,0],dress.P[:,2]);f=step(.78,.5,dress.P[:,1]);dress.P=dress.P+dress.N*(f*.012*np.sin(turn*12))[:,None];dress.N=unit(dress.N*(1-f[:,None])+smooth_normals(dress.P,dress.tri)*f[:,None])
 tie=laid('fall',[[0,1.172,.06],[0,1.12,.1],[0,1.0,.12],[0,.88,.12]],[[-1,0,0]]*4,[.03,.035,.045,.055],BOY.take(0,[2],TILE['cm012'],UPPER),.01,EXTRA,2,8);return Mesh.join([dress,BOY.take(0,[4,5,16],TILE['cm012'],UPPER),collar(BOY),*socks(),bare_arms(BOY),SHOES(BOY,LOWER),tie])
def plain_cloth():return KAMEEZ.take(0,[2,5],TILE['f202'],UPPER)
def woman_top():return blouse_(PILOT.take(0,[0],TILE['f169'],UPPER),.5,.12)
def woman_arms():return PILOT.take(0,[5,6,1,2],TILE['f169'],SKIN)
def woman_skirt():
 form=PILOT.take(0,[0,3,4],TILE['f169'],UPPER);rest=[belt(legs(WOMAN.head,WOMAN,1.)[0],RINGS['woman'][0])[0],REST['woman'][1]];skirt=tube('skirt',WOMAN,form.P[form.P[:,1]<1.1],skirt_folds,.97,.33,1.34,1.9,rest,LOWER,48,12,.01)
 top=hang(woman_top(),1.13,.935,Shape([(1.13,.148,.116,0),(1.0,.182,.142,-.015),(.91,.2,.16,-.02)]),3,cloth=plain_cloth(),thigh=.05);return Mesh.join([top,under(top),skirt,woman_arms(),bare_feet(WOMAN,.44)])
def woman_trousers():
 top=hang(woman_top(),1.13,.84,Shape([(1.13,.148,.116,0),(1.0,.182,.145,-.015),(.82,.205,.168,-.025)]),6,cloth=plain_cloth());T=TILE['f169'];return Mesh.join([top,under(top),long_legs(PILOT,[3,4],'f169',.9),woman_arms(),bare_feet(WOMAN)])
def woman_frock(): # a plain short-sleeved dress to below the knee
 top=hang(woman_top(),1.13,.4,Shape([(1.13,.148,.118,0),(1.0,.185,.15,-.015),(.85,.215,.185,-.02),(.38,.275,.25,-.01)]),10,cloth=plain_cloth(),thigh=.2);low=top.P[:,1]<.95;top.W[low]=ring_weights(top.P[low],WOMAN,REST['woman'],.95);a=np.arctan2(top.P[:,0],top.P[:,2]);k=step(.95,.6,top.P[:,1]);top.P=top.P+top.N*(k*.011*np.sin(a*9+1.5*np.sin(a*2)))[:,None];top.N=unit(top.N*(1-k[:,None])+smooth_normals(top.P,top.tri)*k[:,None]);return Mesh.join([top,under(top),woman_arms(),bare_feet(WOMAN,.5)])
def woman_kameez():
 T=TILE['f202'];torso=hang(woman_top(),1.13,.46,KAMEEZ.take(0,[2,5,10,11],T,UPPER),9,cloth=plain_cloth());low=torso.P[:,1]<.92;torso.W[low]=ring_weights(torso.P[low],WOMAN,REST['woman'],.92);over=torso.copy();over.N=smooth_normals(over.P,over.tri)
 path=[[-.085,.95,-.17],[-.09,1.15,-.15],[-.1,1.38,-.12],[-.11,1.47,-.04],[-.085,1.4,.06],[-.045,1.325,.115],[0,1.30,.13],[.045,1.325,.115],[.085,1.4,.06],[.11,1.47,-.04],[.1,1.38,-.12],[.09,1.15,-.15],[.085,.95,-.17]]
 side=[[1,0,0],[1,0,0],[1,0,0],[.9,.1,.3],[.6,.65,.3],[.35,.9,0],[0,1,0],[-.35,.9,0],[-.6,.65,.3],[-.9,.1,.3],[-1,0,0],[-1,0,0],[-1,0,0]];scarf=no_sleeve(laid('fall',path,side,[.14,.13,.11,.09,.09,.11,.13,.11,.09,.09,.11,.13,.14],over,.012,EXTRA,6,40,folds=ribs(4),picture=False))
 return Mesh.join([torso,under(torso),scarf,long_legs(KAMEEZ,[3,4],'f202',.56),woman_arms(),bare_feet(WOMAN)])
def woman_scarf():T=TILE['f202'];return Mesh.join([KAMEEZ.take(0,[2,5,6,7,10,11],T,UPPER),long_legs(KAMEEZ,[3,4],'f202',.5),KAMEEZ.take(0,[0,1],T,SKIN),KAMEEZ.take(0,[8,9,12,13],T,RAW)])
def woman_dress():
 T=TILE['f202'];up=KAMEEZ.take(0,[2,5,6,7],T,UPPER);up=cut(up,np.where(np.abs(up.P[:,0])>.3,1,up.P[:,1]-.86));form=KAMEEZ.take(0,[2,5,10,11],T,UPPER);plain=lambda a,y:.010*soft(a,y,8,3,1)*step(.9,.45,y)+.003*soft(a+y,y,15,8,2)
 return Mesh.join([up,tube('sarong',WOMAN,form.P,plain,.9,.03,1.2,1.5,REST['woman'],UPPER,46,16,.002,.86,picture=False),KAMEEZ.take(0,[0,1],T,SKIN),KAMEEZ.take(0,[8,9,12,13],T,RAW)])

def hats_of(a):return tuple(i for i,f in enumerate(a.split(1)) if i and len(f)!=126 and not (a.r['uv'][f].mean((0,1))<[.205,.42]).all())
GIRL=av['Female_Child_02']
BOYLINE=[(0,.058),(28,.06),(46,.05),(60,.03),(78,.004),(110,-.004),(140,-.045),(180,-.055)]
faces.update(short=lay_head(av['Construction_Male_08'],(1,0),low=.5),old=lay_head(av['Male_Adult_12'],(2,0),low=.3),neat=lay_head(av['Business_Male_05'],(3,0),low=.5),beard=lay_head(KURTA,(0,1),hats=(4,6,10)),cap=lay_head(av['Male_Adult_17'],(1,1),hats=(1,6,10,12)),
 scarf=lay_head(KAMEEZ,(3,1),hats=(1,2,7,8,13,14,15,18),beard=False,low=.28),boy=lay_head(BOY,(2,3),beard=False,low=.3,line=BOYLINE,donor=faces['moustache']['lum']),girl=lay_head(GIRL,(3,3),hats=hats_of(GIRL),beard=False,low=.28))
def graft(skull,donor,tile,wide=.058,down=.105,up=.05,soft=.016,fit=None):
 """fit moves the giver's face to the skeleton of the head that receives it"""
 a,g=skull['av'],donor['av'];n=sheet.n;m=a.take(1,[0],tile,SKIN);d=g.take(1,[0],donor['tile'],SKIN);d=fit(d) if fit else d;eyes=lambda h,f=lambda q:q:f(h['av'].take(1,h['eyes'],h['tile'],RAW)).P.mean(0);e=eyes(skull);d.P=d.P+e-eyes(donor,fit or (lambda q:q))
 back=np.median(a.take(1,[0],tile,SKIN).P[:,2]);oval=lambda P:(lambda q:step(1+soft/wide,1-soft/wide,q))(np.hypot(P[:,0]/wide,(P[:,1]-e[1]+(down-up)/2)/((down+up)/2)))*step(back-.005,back+.02,P[:,2])
 f=np.concatenate([d.tri]);half=painted_places(a,1,[0],n)[::2,::2].reshape(-1,3);ok=~np.isnan(half[:,0]);w=np.zeros(len(half));w[ok]=oval(half[ok]);i=np.flatnonzero(w>.002);tri_,bary,_=closest(half[i],d.P,f);uv=inside(mixed(d.uv,f,tri_,bary))
 ys,xs=sheet.area(skull['tile']);Y,X=sheet.area(donor['tile']);ty,tx=sheet.area(tile);full=lambda v:np.asarray(v,np.float32).reshape(n//2,n//2)
 def up_(v,fill):o=np.full(len(half),fill,np.float32);o[i]=v;return np.repeat(np.repeat(blur(full(o),.01) if False else full(o),2,0),2,1)
 U,V,M=up_(uv[:,0],-1),up_(1-uv[:,1],-1),blur(up_(w[i],0),1.2);known=U>=0
 # The places are smooth inside the face, so blocks of two by two are evened out again.
 wt=known.astype(np.float32);sm=blur(wt,1.);U=np.where(known,blur(U*wt,1.)/np.maximum(sm,1e-3),0)*n-.5;V=np.where(known,blur(V*wt,1.)/np.maximum(sm,1e-3),0)*n-.5;M=(M*known)[...,None]
 def read(img):x0=np.clip(np.floor(U).astype(int),0,n-2);y0=np.clip(np.floor(V).astype(int),0,n-2);fx=(U-x0).clip(0,1)[...,None];fy=(V-y0).clip(0,1)[...,None];return (img[y0,x0]*(1-fx)+img[y0,x0+1]*fx)*(1-fy)+(img[y0+1,x0]*(1-fx)+img[y0+1,x0+1]*fx)*fy
 for im in (sheet.ink,sheet.lie):im[ty,tx]=im[ys,xs]*(1-M)+read(im[Y,X])*M
 tri_,bary,_=closest(m.P,d.P,f);k=oval(m.P)[:,None];return dict(skull,tile=tile,moved=(mixed(d.P,f,tri_,bary)-m.P)*k)
def whole(h,slim=0):m=head(h,slim=slim);m.P[:len(h['moved'])]+=h['moved'];return m
def bare(m):m.tint[m.tint==SKIN]=BARE;return m
def open_neck(m,low):return cut(m,np.where(m.tint==SKIN,m.P[:,1]-low,1))
def plaits():
 parts=[];t=np.linspace(0,1,13);n=8;a=np.linspace(0,2*np.pi,n);k=[0,.25,.6,1]
 for s_ in (1,-1):
  line=np.stack([np.interp(t,k,[.062,.072,.076,.07])*s_,np.interp(t,k,[1.285,1.2,1.1,.97]),np.interp(t,k,[-.085,-.105,-.125,-.12])],1);P=np.concatenate([l+np.stack([np.cos(a)*q,0*a,np.sin(a)*q],1) for l,q in zip(line,(.016-.006*t)*(1+.22*np.cos(t*12*np.pi)))])
  i=np.arange(12*n).reshape(12,n)[:,:-1].ravel();tri=np.concatenate([np.stack([i,i+1,i+n],1),np.stack([i+1,i+n+1,i+n],1)]);W=np.zeros((len(P),ALL));w=np.repeat(step(.1,.5,t),n);W[:,B['Head']]=1-w;W[:,B['Spine2']]=w
  parts.append(Mesh(P,smooth_normals(P,tri),place(faces['tied']['tile'],np.stack([.12+.06*np.tile(a/6.3,13),.72+.2*np.repeat(t,n)],1)),P[:,:2]*0,W,np.full(len(P),SKIN),tri))
 return Mesh.join(parts)
heads.update(short=(head(faces['short']),MAN),old=(head(faces['old'],slim=.2),MAN),neat=(head(faces['neat']),MAN),beard=(head(faces['beard']),MAN),cap=(head(faces['cap']),MAN),scarf=(bare(head(faces['scarf'])),WOMAN),boy=(head(faces['boy'],slim=.2),CHILD))
grown=lambda q:refit(q,GIRL,WOMAN)
faces.update(tied2=graft(faces['tied'],faces['scarf'],(0,4)),plaits=graft(faces['tied'],faces['girl'],(1,4),fit=grown),bearded=graft(faces['short'],faces['beard'],(2,4),wide=.074,down=.15,up=.045),goatee=graft(faces['neat'],faces['cap'],(3,4),wide=.066,down=.135,up=.045))
heads.update(tied2=(whole(faces['tied2']),WOMAN),bearded=(whole(faces['bearded']),MAN),goatee=(whole(faces['goatee']),MAN))
heads['girlscarf']=(bare(refit(head(faces['girl']),GIRL,CHILD)),CHILD);heads['plaits']=(Mesh.join([refit(whole(faces['plaits']),WOMAN,CHILD),plaits()]),CHILD)
MAKE=dict(shirt=(man_shirt,MAN),slippers=(man_slippers,MAN),office=(man_office,MAN),tee=(man_tee,MAN),loose=(man_loose,MAN),shorts=(man_shorts,MAN),sarong=(man_sarong,MAN),sarongtee=(man_sarong_tee,MAN),kurta=(man_kurta,MAN),saree=(saree,WOMAN),osariya=(lambda:saree(True),WOMAN),skirt=(woman_skirt,WOMAN),frock=(woman_frock,WOMAN),trousers=(woman_trousers,WOMAN),kameez=(woman_kameez,WOMAN),scarf=(woman_scarf,WOMAN),dress=(woman_dress,WOMAN),schoolboy=(boy_school,CHILD),schoolgirl=(girl_school,CHILD))
bodies={k:(f(),body) for k,(f,body) in MAKE.items()}
# ---- things people carry. Shaped round the body in the pose that goes with them, then tied to a hand, the back or the hips.
PLAIN={'black':(.72,.03,.02),'metal':(.80,.03,.32),'stone':(.88,.03,.27),'white':(.96,.03,.62)} # flat colours in a corner of the shared picture
for x_,y_,v_ in PLAIN.values():
 a_=sheet.area(TILE['made']);px,py=int(x_*sheet.n),int((1-y_)*sheet.n);i_=(slice(a_[0].start+py-14,a_[0].start+py+15),slice(a_[1].start+px-19,a_[1].start+px+19));sheet.ink[i_]=v_;sheet.lie[i_]=[.5,.5,1]
a_=sheet.area(TILE['made']);i_=(slice(a_[0].start+int(.64*sheet.n),a_[0].start+int(.93*sheet.n)),slice(a_[1].start+int(.71*sheet.n),a_[1].start+int(.99*sheet.n)));sheet.ink[i_]=.4;sheet.lie[i_]=[.5,.5,1]
def flat(P,tri,tint,colour=None):
 P=np.asarray(P,float);tri=np.asarray(tri);N=smooth_normals(P,tri);uv=place(TILE['made'],np.tile(PLAIN[colour][:2] if colour else (.85,.2),(len(P),1)));return Mesh(P,N,uv,P[:,[0,1]]*1.,np.zeros((len(P),ALL)),np.full(len(P),tint),tri)
def grid(f,a,d,around=True):
 u,v=np.meshgrid(np.linspace(0,1,a+1),np.linspace(0,1,d+1));P=f(u.ravel(),v.ravel());i=np.arange(d*(a+1)).reshape(d,a+1)[:,:-1].ravel();n=a+1;return P,np.concatenate([np.stack([i,i+n,i+1],1),np.stack([i+1,i+n,i+n+1],1)])
def rod(a,b,r_,tint,colour=None,sides=5):
 a,b=np.array(a,float),np.array(b,float);d=unit(b-a);x=unit(np.cross(d,[.3,.1,1]));z=np.cross(x,d);return flat(*grid(lambda u,v:a+(b-a)*v[:,None]+r_*(np.cos(u*2*np.pi)[:,None]*x+np.sin(u*2*np.pi)[:,None]*z),sides,1),tint,colour)
def box(c,size,tint,colour=None,power=.35,a=14,d=8):
 s_=lambda v:np.sign(v)*np.abs(v)**power;return flat(*grid(lambda u,v:np.array(c)+np.array(size)/2*np.stack([s_(np.sin(u*2*np.pi))*s_(np.sin(v*np.pi)),s_(np.cos(v*np.pi)),s_(np.cos(u*2*np.pi))*s_(np.sin(v*np.pi))],1),a,d),tint,colour)
def still(src,body,n=1):
 T,H=turns_of(moves['f_idle_neutral_01' if src is WOMAN else 'm_idle_neutral_01'],src,None);return T[:n].copy(),H[:n,0]*body.head[0,1]/src.head[0,1]
HOLD=dict(umbrella=lambda T,b:arm(T,b,'R',(-.14,-.97,.08),(.14,.86,.44)),phone=lambda T,b:(arm(T,b,'R',(-.12,-.96,.2),(.34,.42,.82)),nod(T,.34)),talk=lambda T,b:(arm(T,b,'R',lambda t:(-.2,-.95,.2+.1*np.sin(6.283*3*t)),lambda t:(.1+.18*np.sin(6.283*3*t+1),-.05+.42*np.sin(6.283*3*t),.85)),nod(T,.05)))
HOLD['behind']=lambda T,b:[arm(T,b,s_,(k*.2,-.93,-.3),(-k*.62,-.62,-.5)) for s_,k in (('L',1),('R',-1))]
HOLD['fold']=lambda T,b:[arm(T,b,'L',(.16,-.95,.3),(-.86,.1,.55)),arm(T,b,'R',(-.16,-.95,.26),(.84,.3,.5))]
def nod(T,a):q=axis((1,0,0),a*.4);T[:,B['Neck']]=T[:,B['Neck']]@q;T[:,B['Head']]=T[:,B['Head']]@axis((1,0,0),a)
def palm(T,J,body,s_):return J[0,B[s_+' Hand']]+T[0,B[s_+' Hand']]@((body.head[B[s_+' Hand']]-body.head[B[s_+' Forearm']])*.42)
def umbrella():
 b=WOMAN;T,h=still(WOMAN,b);HOLD['umbrella'](T,b);J=chain(T,h,b);G=palm(T,J,b,'R');A=unit(np.array([.10,.95,-.26]));X=unit(np.cross(A,[0,0,1]));Z=np.cross(X,A);top=G+A*.80
 def canopy(u,v):q=u*8;f=q-np.floor(q);a=u*2*np.pi;r_=.48*v*(np.cos(np.pi/8)/np.cos((f-.5)*np.pi/4)*.75*v+1-.75*v);y=.17*(1-v*v*.95)-.17+.012*v*np.abs(f-.5)*-2;return top+A*y[:,None]+np.cos(a)[:,None]*X*r_[:,None]+np.sin(a)[:,None]*Z*r_[:,None]
 return tied(Mesh.join([flat(*grid(canopy,32,5),EXTRA),rod(G-A*.09,top+A*.04,.005,RAW,'metal'),rod(G-A*.1,G+A*.05,.013,RAW,'black')]),T[0],J[0],b,'R Hand')
def carrier(b=MAN): # a thin shop bag with its two ears
 T,h=still(b,b);J=chain(T,h,b);G=palm(T,J,b,'L')-[0,.03,0];bag=lambda u,v:np.stack([G[0]+np.sin(u*6.283)*(.028+.045*np.sin(np.clip(v*1.1,0,1)*np.pi)**.6)*(1+.12*np.sin(u*25+v*9)),G[1]-.13-.27*v+.03*np.cos(u*12.57)*(1-v),G[2]+np.cos(u*6.283)*(.075+.045*np.sin(np.clip(v*1.05,0,1)*np.pi)**.6)*(1+.07*np.sin(u*19-v*7))*np.where(v>.97,.3,1)],1)
 return tied(Mesh.join([flat(*grid(bag,16,7),EXTRA)]+[rod(G+[0,0,0],G+[0,-.13,k],.006,EXTRA) for k in (-.07,.07)]),T[0],J[0],b,'L Hand')
def handbag():
 b=WOMAN;T,h=still(WOMAN,b);J=chain(T,h,b);c=J[0,B['Pelvis']]+[-.215,.06,-.035];shoulder=J[0,B['R Clavicle']]+[-.05,.022,-.012];parts=[box(c,(.085,.2,.27),EXTRA,power=.45)]
 for k in (-.1,.1):parts+=[rod(c+[0,.09,k],shoulder+[-.055,-.03,k*.6],.008,EXTRA),rod(shoulder+[-.055,-.03,k*.6],shoulder+[0,.015,0],.008,EXTRA)]
 return tied(Mesh.join(parts),T[0],J[0],b,'Spine1')
def pack(b,top):
 size=(.29,.4,.15) if b is MAN else (.26,.34,.15);back=b.head[B['Spine2']];parts=[box((0,top-size[1]/2,back[2]-(.19 if b is MAN else .155)),size,EXTRA,power=.42,a=18,d=9),box((0,top-size[1]*.7,back[2]-(.265 if b is MAN else .23)),(size[0]*.75,size[1]*.4,.05),EXTRA,power=.42,a=12,d=6)]
 over=tee(b) if b is BOY else Mesh.join(shirt_top());x=.085 if b is MAN else .07
 for k in (1,-1):parts.append(laid('fall',[[k*x,top-.02,back[2]-.1],[k*x*1.1,top+.045,back[2]-.02],[k*x*1.15,top-.02,back[2]+.05],[k*x*1.3,top-.16,back[2]+.06],[k*x*1.75,top-.29,back[2]+.03]],[[-1,0,0]]*4+[[-.6,0,.8]],[.045,.05,.05,.04,.03],over,.012,EXTRA,2,14,picture=False))
 m=Mesh.join(parts);m.uv[:]=place(TILE['made'],np.tile((.85,.2),(len(m.P),1)));m.W[:]=0;m.W[:,B['Spine2']]=1;return m
def sit(T,body):
 for s_,k in (('L',1),('R',-1)):
  point(T,body,s_+' Thigh',s_+' Calf',(k*.14,-.13,1),'Pelvis');point(T,body,s_+' Calf',s_+' Foot',(k*.02,-1,-.02),'Pelvis');T[:,B[s_+' Foot']]=np.eye(3);T[:,B[s_+' Toe0']]=np.eye(3);arm(T,body,s_,(k*.2,-.95,.22),(-k*.16,-.42,.9))
HOLD['sit']=sit
def seat(): # a low cement wall to sit on, long enough for two
 b=MAN;T,h=still(MAN,b);sit(T,b);J=plant(T,h,b);y=J[0,0,1]-.105;m=Mesh.join([box((0,y-.035,-.1),(1.9,.07,.4),RAW,'stone',.12,20,8),box((0,y/2-.035,-.1),(1.84,y-.07,.32),RAW,'stone',.12,16,6)]);return tied(m,T[0],J[0],b,'Pelvis')
def handset(b=MAN):T,h=still(b,b);HOLD['phone'](T,b);J=chain(T,h,b);G=palm(T,J,b,'R');m=box((0,0,0),(.07,.145,.01),RAW,'black',.2,8,4);a=axis((1,0,0),-.75);m.P=m.P@a.T+G+[0,.012,-.012];m.N=m.N@a.T;return tied(m,T[0],J[0],b,'R Hand')
def glasses():
 parts=[];eye=np.array([0,1.683,.122])
 for k in (1,-1):
  c=eye+[k*.0335,0,0];a=np.linspace(0,2*np.pi,11);ring=np.stack([c[0]+.0235*np.cos(a)*(1+.08*np.cos(2*a)),c[1]+.0175*np.sin(a),c[2]-.35*np.abs(c[0]+.0235*np.cos(a))**1.6],1);parts+=[rod(p,q_,.0016,RAW,'black',4) for p,q_ in zip(ring,ring[1:])];parts.append(rod(c+[k*.0235,.004,-.012],[k*.078,1.688,.015],.0016,RAW,'black',4))
 parts.append(rod(eye+[-.011,.003,.0],eye+[.011,.003,.0],.0016,RAW,'black',4));m=Mesh.join(parts);m.W[:]=0;m.W[:,B['Head']]=1;return m
things={'glasses':glasses(),'umbrella':umbrella(),'carrier':carrier(),'handbag':handbag(),'pack':pack(MAN,1.44),'smallpack':pack(BOY,1.14),'seat':seat(),'phone':handset(),'phonew':handset(WOMAN),'carrierw':carrier(WOMAN)}

# ---- movements: name, file, rounds stored, shorter steps or 0 for standing still, and a pose laid over it
WALKS=[('walk','m_walk_neutral_01',24,1,None),('walk2','m_walk_neutral_02',24,1,None),('slow','m_walk_slow_01',24,1,None),('short','m_walk_slow_01',24,.84,None)]
TAKES={'man':(MAN,MAN,WALKS+[('idle','m_idle_neutral_01',58,0,None),('idle2','m_idle_neutral_02',70,0,None),('look','m_idle_look_around_01',34,0,None),('phone','m_idle_neutral_01',40,0,'phone'),('talk','m_idle_neutral_02',70,0,'talk'),('sit','m_idle_neutral_01',30,0,'sit'),('behind','m_idle_neutral_02',40,0,'behind'),('stroll','m_walk_slow_01',24,1,'behind'),('fold','m_idle_neutral_01',40,0,'fold'),('read','m_walk_slow_01',24,1,'phone')]),
 'woman':(WOMAN,WOMAN,[('walk','f_walk_neutral_01',24,1,None),('slow','f_walk_stroll_01',24,1,None),('short','f_walk_stroll_01',24,.8,None),('shade','f_walk_stroll_01',24,.9,'umbrella'),('idle','f_idle_neutral_01',70,0,None),('idle2','f_idle_neutral_02',56,0,None),('hold','f_hold_bag_idle_01',90,0,None),('wait','f_idle_neutral_01',50,0,'umbrella'),('phone','f_idle_neutral_02',40,0,'phone'),('talk','f_idle_neutral_02',70,0,'talk'),('sit','f_idle_neutral_01',30,0,'sit'),('fold','f_idle_neutral_02',40,0,'fold'),('read','f_walk_stroll_01',24,1,'phone')]),
 'child':(CHILD,MAN,[('walk','m_walk_neutral_01',24,1,None),('walk2','m_walk_neutral_02',24,1,None),('idle','m_idle_neutral_01',58,0,None),('look','m_idle_look_around_01',34,0,None),('talk','m_idle_neutral_02',70,0,'talk')])}
SOLES={}
def movement(body,source,ring,file,n,small,pose):
 mv=moves[file];st=turns_of(moves['f_idle_neutral_01' if source is WOMAN else 'm_idle_neutral_01'],source,None)[0][0]
 if small:T,hip,far=steps(mv,source,body,n,small,st)
 else:T,H=turns_of(mv,source,None);k=body.head[0,1]/source.head[0,1];T,hip=resample(T,H[:,0]*k,np.linspace(0,1,len(T)),n);far=0
 if pose:HOLD[pose](T,body)
 J=plant(T,hip,body) if pose=='sit' else chain(T,hip,body)
 if small: # the real soles decide how high a walker is: where a heel or a toe would dip, the whole body rises a little
  sole=SOLES.setdefault(ring,bare_feet(body,.05));dip=np.array([min(0,posed(sole,T[f],J[f],body)[0][:,1].min()) for f in range(n)]);hip[:n,1]-=np.minimum(dip,(np.roll(dip,1)+2*dip+np.roll(dip,-1))/4);hip[n]=hip[0];J=chain(T,hip,body)
 q,_=rings_for(J,body,*RINGS['man' if ring!='woman' else 'woman'],True);return T,hip,q,far,(len(mv['turns'])-1)/mv['fps']
# ---- the files
kinds=[(heads,(1500,300,72),lambda v:v[0]),(bodies,(2700,700,200),lambda v:v[0]),(things,(420,130,40),lambda v:v)];names=[n for k,_,_ in kinds for n in k];meshes=[g(k[n]) for k,_,g in kinds for n in k];counts=[c for k,c,_ in kinds for n in k]
# Further off, heads end at the neck: the skin below it is hidden, and would be pulled into long dark slivers.
low=[cut(m,m.P[:,1]-{'man':1.47,'woman':1.425,'child':1.17}[next(k for k,t in TAKES.items() if t[0] is b)]) for m,b in heads.values()];k=len(heads);made=lighten(meshes+low,[c[:1] if i<k else c for i,c in enumerate(counts)]+[(300,96)]*k,blender,TEMP,pickle);light=[made[i]+made[len(meshes)+i] for i in range(k)]+made[k:len(meshes)];flat_=[l for levels in zip(*light) for l in levels];data,info=streams(flat_);blocks=sum(-(-n//128) for _,n in info);longest=max(n for _,n in info);print('blocks',blocks,'of 2048, longest strip',longest,'of 8191');assert blocks<2048 and longest<8192,'too many points for the numbers in crowd.js';takes=[];cols=[]
for c,(body,source,list_) in TAKES.items():
 for name,file,n,small,pose in list_:
  T,hip,q_,far,sec=movement(body,source,c,file,n,small,pose);takes.append([c,name,n,round(far,4),round(sec,3)]);q=quat(T)
  for f in range(1,len(q)):q[f]=np.where((q[f]*q[f-1]).sum(-1,keepdims=True)<0,-q[f],q[f])
  cols.append(np.concatenate([np.round(q.reshape(len(q),-1)*32000),np.round(hip*16000),np.round(q_.reshape(len(q_),-1)*16000)],1))
motion=steps_of(np.concatenate(cols).T.ravel());who=lambda b:next(k for k,t in TAKES.items() if t[0] is b)
head_=dict(heads=[[n,who(v[1])] for n,v in heads.items()],bodies=[[n,who(v[1])] for n,v in bodies.items()],things=[*things],points=info,takes=takes,parents=PARENT,rest={c:np.round(t[0].head,4).tolist() for c,t in TAKES.items()},ring=RING)
text=json.dumps(head_,separators=(',',':')).encode();text+=b' '*(-len(text)%4);open(OUT+'crowd.bin','wb').write(gzip.compress(struct.pack('<I',len(text))+text+data+motion,9,mtime=0))
Image.fromarray((np.clip(srgb(sheet.ink),0,1)*255+.5).astype(np.uint8)).save(OUT+'crowd.webp',quality=80,method=6);Image.fromarray((np.clip(sheet.lie,0,1)*255+.5).astype(np.uint8)).save(OUT+'crowd-n.jpg',quality=78,subsampling=0)
for n,l in zip(names,light):print(n.ljust(12),[(len(m.P),len(m.tri),len(strip(m.tri))) for m in l])
size=[os.path.getsize(OUT+f) for f in ('crowd.bin','crowd.webp','crowd-n.jpg')];print('files',*[v//1024 for v in size],'KB');assert sum(size)<3e6,'over 3 MB'
