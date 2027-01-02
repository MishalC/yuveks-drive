# Builds the people for the photo look from Microsoft Rocketbox (MIT licence, see docs/licenses.txt): docs/photo/crowd.bin, crowd.webp and crowd-n.jpg.
# usage: python photo/people-real.py <rocketbox/Assets> <blender.exe> <folder for temporary files> [--view]
# Rocketbox gives the bodies, faces, folds and movements. Their own colours are taken out here and given back by photo/crowd.js, person by
# person. Sarongs, sarees, skirts, hair without a hat, short sleeves, umbrellas and bags are made here.
import sys,os,subprocess,pickle,importlib.util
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

# ---- pictures: every piece loses its own colour and keeps only how much lighter or darker, or how much redder, each spot is
TILE={'m110':(0,2),'cm012':(1,2),'m204':(2,2),'f169':(3,2),'f202':(0,3),'made':(1,3)}
def lay(a,part,tile,rows):
 n=sheet.n;name=a.r['pictures']+('_body' if part==0 else '_head');c=linear(picture(name+'_color.tga',n));d=picture(name+'_normal.tga',n)[...,:2];y,x=sheet.area(tile);ink=np.full((n,n,3),.4,np.float32);lie=np.zeros((n,n,2),np.float32)+.5;taken=np.zeros((n,n),bool)
 for which,mode,strength in rows:
  own,wide=shape_of(a,part,which,n);put=wide&~taken;grey=c@GREY;taken|=own
  if mode=='raw':v=c*strength
  else:
   mean=c[own].mean(0);lum=(grey/(mean@GREY))[...,None]
   if mode=='skin':v=np.clip(lum**strength*(.45+.55*np.clip(c/mean/np.maximum(lum,1e-3),.6,1.6)),0,1.5)*.4
   else:v=np.clip(np.repeat(lum,3,2)**strength,0,2.2)*.4
  ink[put]=v[put];lie[put]=d[put]
 sheet.ink[y,x]=ink;sheet.lie[y,x,:2]=lie
lay(WORK,0,TILE['m110'],[([2,3,4,6],'cloth',.75),([5,7],'cloth',.8),([0,1],'skin',.9),([8,9,11,12],'raw',1),([10],'raw',1)])
lay(BOY,0,TILE['cm012'],[([2,3,4,5,16],'cloth',1),([6,7],'cloth',1),([0,1,8,9]+list(range(10,27)),'skin',.8)])
lay(PILOT,0,TILE['f169'],[([0,7],'cloth',1),([3,4],'cloth',.8),([1,2,5,6],'skin',.9),([8,9,10,11,12,13,14,15],'raw',1)])

# ---- cutting and adding
ARM=lambda s,body:(body.head[B[s+' UpperArm']],body.head[B[s+' Forearm']])
def along(m,s,body):a,b=ARM(s,body);d=b-a;return (m.P-a)@d/(d@d)
def short(m,s,body,at):return cut(m,at-along(m,s,body))
# Lets a shirt hang over the trousers: cut level, then carried down to the hem in the shape of the longer garment, with the picture mirrored.
def hang(m,level,hem,like,rows=5,loose=1.):
 m=cut(m,m.P[:,1]-level);e={}
 for t in m.tri.tolist():
  for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):e[(a,b)]=1
 rim=[(a,b) for a,b in e if (b,a) not in e and abs(m.P[a,1]-level)<1e-4 and abs(m.P[b,1]-level)<1e-4];c=np.array([0,0,m.P[np.array(rim)[:,0],2].mean()])
 L=like.P;ang=lambda p:np.arctan2(p[...,0],p[...,2]-c[2]);far=lambda p:np.hypot(p[...,0],p[...,2]-c[2])
 def reach(a,y):w=np.exp(-((L[:,1]-y)/.03)**2-((np.angle(np.exp(1j*(ang(L)-a))))/.16)**2);return (w*far(L)).sum()/max(w.sum(),1e-9)
 ids=np.unique(rim);at={v:i for i,v in enumerate(ids)};P,N,uv,q,W=[],[],[],[],[];n=len(ids);a0,r0=ang(m.P[ids]),far(m.P[ids])
 # How the picture runs up the garment at each edge point.
 up=m.P[:,1]>level+.02;src=np.flatnonzero(up)
 for j in range(1,rows+1):
  y=level-(level-hem)*j/rows
  r=np.array([max(mix_(r0[i],reach(a0[i],y)*loose,step(0,.55,j/rows)),r0[i]*.97) for i in range(n)]);p=np.stack([np.sin(a0)*r,np.full(n,y),np.cos(a0)*r+c[2]],1)
  # mirrored place in the picture: the point as far above the cut, on the same side
  want=np.stack([m.P[ids,0],np.full(n,2*level-y),m.P[ids,2]],1);same=[]
  for i in range(n):
   d=((m.P-want[i])**2).sum(1)+np.where(np.linalg.norm(m.uv-m.uv[ids[i]],axis=1)>.12,9,0);k=np.argsort(d)[:4];w=1/(d[k]+1e-6);w/=w.sum();same.append((w@m.uv[k],w@m.q[k]))
  s_=np.array([s[0] for s in same]);P.append(p);uv.append(np.stack([m.uv[ids,0]*.7+s_[:,0]*.3,s_[:,1]],1));sq=np.array([s[1] for s in same]);qy=m.q[ids,1];q.append(np.stack([m.q[ids,0],qy-(sq[:,1]-qy)],1));w=m.W[ids].copy();W.append(w)
 P,uv,q,W=map(np.concatenate,(P,uv,q,W));base=len(m.P);tri=[]
 idx=lambda j,v:v if j==0 else base+(j-1)*n+at[v]
 for j in range(rows):
  for a,b in rim:tri+=[[idx(j,b),idx(j,a),idx(j+1,a)],[idx(j,b),idx(j+1,a),idx(j+1,b)]]
 # The hem follows the thighs a little.
 k=step(level,hem-.1,P[:,1])[:,None];side=step(-.09,.09,P[:,0])[:,None];W=W*(1-k);W[:,B['Pelvis']]+=.55*k[:,0];W[:,B['L Thigh']]+=.45*k[:,0]*side[:,0];W[:,B['R Thigh']]+=.45*k[:,0]*(1-side[:,0])
 out=Mesh(np.concatenate([m.P,P]),np.concatenate([m.N,P*0]),np.concatenate([m.uv,uv]),np.concatenate([m.q,q]),np.concatenate([m.W,W]),np.concatenate([m.tint,np.full(len(P),m.tint[0])]),np.concatenate([m.tri,np.array(tri)]))
 fresh=smooth_normals(out.P,out.tri);t=step(level+.05,level,out.P[:,1])[:,None];out.N=unit(out.N*(1-t)+fresh*t);return out
mix_=lambda a,b,t:a*(1-t)+b*t

def man_shirt():
 T=TILE['m110'];torso=WORK.take(0,[2],T,UPPER);long_=KURTA.take(0,[2,11,12],T,UPPER);top=hang(torso,1.1,.83,long_,6,1.05)
 parts=[top,WORK.take(0,[6],T,UPPER)]
 for s,i in (('R',3),('L',4)):parts.append(short(WORK.take(0,[i],T,UPPER),s,WORK,.72))
 legs_=WORK.take(0,[5,7],T,LOWER);parts.append(cut(legs_,1.0-legs_.P[:,1]));parts.append(WORK.take(0,[8,9,11,12],T,RAW))
 arms=refit(BOY.take(0,[0,1],TILE['cm012'],SKIN),BOY,MAN,.98);parts.append(arms)
 return Mesh.join(parts)

# ---- heads
def painted_places(a,part,which,n):
 f=np.concatenate([a.split(part)[i] for i in which]);uv=a.r['uv'][f]*n;uv[...,1]=n-uv[...,1];P=a.P[a.r['tri'][f]];out=np.full((n,n,3),np.nan,np.float32)
 for t,p in zip(uv,P):
  lo=np.maximum(np.floor(t.min(0)).astype(int)-1,0);hi=np.minimum(np.ceil(t.max(0)).astype(int)+2,n);x,y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5);a_,b_,c_=t;d=(b_[1]-c_[1])*(a_[0]-c_[0])+(c_[0]-b_[0])*(a_[1]-c_[1])
  if abs(d)<1e-9:continue
  u=((b_[1]-c_[1])*(x-c_[0])+(c_[0]-b_[0])*(y-c_[1]))/d;v=((c_[1]-a_[1])*(x-c_[0])+(a_[0]-c_[0])*(y-c_[1]))/d;w=1-u-v;k=(u>-.06)&(v>-.06)&(w>-.06);out[lo[1]:hi[1],lo[0]:hi[0]][k]=(u[...,None]*p[0]+v[...,None]*p[1]+w[...,None]*p[2])[k]
 return out
def blur(a,r):
 k=np.exp(-.5*(np.arange(-int(3*r)-1,int(3*r)+2)/r)**2);k/=k.sum();a=np.asarray(a,np.float32);h=len(k)//2
 for ax in (0,1):b=np.pad(a,[(h,h) if i==ax else (0,0) for i in (0,1)],'edge');a=sum(w*np.take(b,np.arange(a.shape[ax])+i,ax) for i,w in enumerate(k))
 return a
rng=np.random.default_rng(5)
# Skin keeps its marks, hair its strands. Hair is found by how dark it is, or by where it must be, and is told apart in the third channel.
def lay_head(a,tile,hats=(),line=None,low=.34,beard=True,patch=(.05,.07,.24,.26)):
 n=sheet.n;name=a.r['pictures']+'_head';c=linear(picture(name+'_color.tga',n));d=picture(name+'_normal.tga',n)[...,:2];isl=a.split(1);eyes=[i for i,f in enumerate(isl) if len(f)==126]
 rest=[i for i,f in enumerate(isl) if i not in eyes and i!=0 and i not in hats and not (a.r['uv'][f].mean((0,1))<[.205,.42]).all()]
 own,wide=shape_of(a,1,[0],n,24);P=painted_places(a,1,[0],n);grey=c@GREY;eye=a.P[a.r['tri'][isl[eyes[0]]]][...,1].mean();front=(P[...,2]>P[...,2][own&~np.isnan(P[...,2])].mean()+.03)&(np.abs(P[...,1]-eye)<.06);mean=np.median(c[own&front],0);lum=grey/(mean@GREY)
 near=np.nan_to_num(P,nan=-9);dark=blur(lum,1.2);hair=step(low+.1,low-.1,dark)*(step(eye-.13,eye-.09,near[...,1]) if beard else np.maximum(step(eye-.05,eye-.02,near[...,1]),step(.02,-.02,near[...,2]-np.median(P[...,2][own&~np.isnan(P[...,2])]))));yes=own.copy()
 away=np.degrees(np.abs(np.arctan2(near[...,0],near[...,2]-np.median(near[own][:,2])+.02)))
 if line:
  noise=blur(rng.normal(size=(n,n)),2.);noise/=noise.std();at=np.interp(away,*zip(*line))+eye+noise*.0022;cover=step(-.003,.004,near[...,1]-at)*yes;x0,y0,w,h=[int(v*n) for v in patch];yy,xx=np.mgrid[0:n,0:n];tri=lambda v,k:np.abs((v%(2*k))-k).clip(0,k-1);strands=lum[y0+tri(yy,h),x0+tri(xx,w)];lum=lum*(1-cover)+strands*cover;hair=np.maximum(hair,cover)
 hm=max(float(np.median(lum[(hair>.8)&own])) if ((hair>.8)&own).any() else .1,.02);ratio=c/np.maximum(mean,1e-3);chroma=np.clip(ratio/np.maximum((ratio@GREY)[...,None],1e-3),.65,1.5);skin=np.clip(lum,0,1.45)[...,None]*(.35+.65*chroma);k=hair[...,None];full=(1-k)+k*hm;v=np.clip(np.where(k>.98,np.clip(lum/hm,.25,2.4)[...,None],skin/full),0,2.4)*.4;y,x=sheet.area(tile);ink=np.full((n,n,3),.4,np.float32);lie=np.zeros((n,n,3),np.float32)+[.5,.5,1]
 ink[wide]=v[wide];lie[wide,:2]=d[wide];lie[wide,2]=1-hair[wide]
 whole=own.copy()
 for w_ in (rest,hats,eyes):
  if len(w_):whole|=shape_of(a,1,w_,n,0)[0]
 for which,mode in ((rest,'hair'),(list(hats),'cloth'),(eyes,'raw')):
  if not len(which):continue
  o,w=shape_of(a,1,which,n,8);w&=~(whole&~o);m=np.median(grey[o]);q=np.clip(np.repeat((grey/m)[...,None],3,2),0,2.3)*.4 if mode!='raw' else c*.8;ink[w]=q[w];lie[w,:2]=d[w];lie[w,2]=0 if mode=='hair' else 1
 sheet.ink[y,x]=ink;sheet.lie[y,x]=lie;return dict(av=a,tile=tile,eyes=eyes,rest=rest,hats=list(hats),hair=hair*own)
def head(h,lift=0,hat=True,line=None):
 a,tile=h['av'],h['tile'];m=a.take(1,[0],tile,SKIN);eye=a.P[a.r['tri'][a.split(1)[h['eyes'][0]]]][...,1].mean()
 if lift:up=m.P[:,1]-eye;away=np.degrees(np.abs(np.arctan2(m.P[:,0],m.P[:,2]-np.median(m.P[:,2])+.02)));k=step(.002,.018,up-np.interp(away,*zip(*line)))*(1-.35*step(70,110,away)*step(.06,.0,up));m.P=m.P+m.N*(k*lift*(.5+.5*step(.02,.09,up)))[:,None]
 parts=[m]
 parts.append(a.take(1,h['eyes'],tile,RAW))
 if h['rest']:parts.append(a.take(1,h['rest'],tile,SKIN))
 if h['hats'] and hat:parts.append(a.take(1,h['hats'],tile,EXTRA))
 return Mesh.join(parts)
LINE=[(0,.066),(18,.066),(34,.072),(48,.058),(60,.035),(74,.022),(180,.0)]
faces={'moustache':lay_head(av['Police_Male_01'],(0,0),hats=(4,6,7,9,13,14,15),line=LINE)}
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
 d=a-.12;tuck=.03*np.exp(-(d/.07)**2)-.012*np.exp(-((d-.17)/.07)**2)+.016*np.exp(-((d-.32)/.08)**2);return tuck*step(1.03,.95,y)+.009*soft(a,y,6,4,3)*step(1.0,.6,y)+.004*soft(a+1.5*y,y,15,8,4)*step(1.05,.9,y)
def skirt_folds(a,y):return (.017*(ridge(a*8)-.5)+.008*soft(a,y,9,3,5))*step(1.0,.62,y)+.002*soft(a,y,20,8,2)
CLOTH={'saree':(0,.38,.5,.62),'sarong':(.5,.38,.5,.62),'skirt':(0,0,.42,.38),'fall':(.42,0,.28,.38),'strands':(.7,0,.3,.38)} # in the square called made
def cloth_place(name,u,v):x,y,w,h=CLOTH[name];g=.012;return place(TILE['made'],np.stack([x+g+u*(w-2*g),y+g+(1-v)*(h-2*g)],-1))
def cloth_picture(name,height,wide,tall,deep=42.):
 x,y,w,h=CLOTH[name];n=sheet.n;X,Y=round(x*n),round((1-y-h)*n);W,H=round(w*n),round(h*n);g=.012;u=((np.arange(W)+.5)/n-g)/(w-2*g);v=((np.arange(H)+.5)/n-g)/(h-2*g);U,V=np.meshgrid(u.clip(0,1),v.clip(0,1));z=height(U,V)
 dx=np.gradient(z,axis=1)/(wide/W);dy=np.gradient(z,axis=0)/(tall/H);l=np.sqrt(1+dx*dx+dy*dy);ys,xs=sheet.area(TILE['made']);a=(slice(ys.start+Y,ys.start+Y+H),slice(xs.start+X,xs.start+X+W))
 sheet.lie[a]=np.stack([.5-.5*dx/l,.5-.5*dy/l,np.ones_like(l)],-1);flat=z-blur(z,9);sheet.ink[a]=np.clip(.4*(1+deep*flat),.12,.75)[...,None]
def radial(mesh_points,axis_z):
 L=mesh_points;la=np.arctan2(L[:,0],L[:,2]-axis_z);lr=np.hypot(L[:,0],L[:,2]-axis_z)
 return lambda a,y:(lambda w:(w*lr).sum(-1)/np.maximum(w.sum(-1),1e-9))(np.exp(-((L[:,1]-y[...,None])/.022)**2-(np.angle(np.exp(1j*(la-a[...,None])))/.2)**2))
def outline_at(ring_discs,length):
 k=np.linspace(0,2*np.pi,160,endpoint=False);pts=belt_outline(ring_discs,length);mid=pts.mean(0);a=np.arctan2(pts[:,0]-mid[0],pts[:,1]-mid[1]);o=np.argsort(a);return mid,lambda q:np.interp(np.angle(np.exp(1j*q)),a[o],np.hypot(*(pts-mid).T)[o],period=2*np.pi)
def belt_outline(discs,length):
 pts=lambda g:np.concatenate([np.array([c])+(r+g)*np.stack([np.cos(ROUND),np.sin(ROUND)],1) for c,r in discs]);h=outline(pts(0));P=np.linalg.norm(np.roll(h,-1,0)-h,axis=1).sum();h=outline(pts((length-P)/(2*np.pi)));h=np.concatenate([h,h[:1]]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(h,axis=0),axis=1))];t=np.linspace(0,d[-1],200,endpoint=False);return np.stack([np.interp(t,d,h[:,0]),np.interp(t,d,h[:,1])],1)
# A tube of cloth from the waist down. knee and hem are its lengths round, in metres.
def tube(name,body,form,folds,top,low,knee,hem,rest,tint,across=52,down=20,gap=.008,hips=.84):
 kd,hd=legs(body.head,body,1.);mk,rk=outline_at(kd,knee);mh,rh=outline_at(hd,hem);cz=form[:,2].mean();rt=radial(form,cz)
 def at(u,v):
  a=(u-.5)*2*np.pi;y=top+(low-top)*v;t=step(hips+.08,KNEE,y);b=np.clip((KNEE-y)/(KNEE-HEM),0,1.25);r=(rt(a,np.maximum(y,hips-.02))+gap)*(1-t)+t*(rk(a)*(1-b)+rh(a)*b);z=cz*(1-t)+t*(mk[1]*(1-b)+mh[1]*b);return a,y,r,z
 wide=knee*1.05
 cloth_picture(name,lambda U,V:folds((U-.5)*2*np.pi,top+(low-top)*V),wide,top-low)
 u,v=np.meshgrid(np.linspace(0,1,across+1),np.linspace(0,1,down+1));a,y,r,z=at(u.ravel(),v.ravel());r=r+folds(a,y);P=np.stack([np.sin(a)*r,y,np.cos(a)*r+z],1);i=np.arange((down)*(across+1)).reshape(down,across+1)[:,:-1].ravel();n=across+1
 tri=np.concatenate([np.stack([i,i+n,i+1],1),np.stack([i+1,i+n,i+n+1],1)]);q=np.stack([a*.2,y-low],1);uv=cloth_place(name,u.ravel(),v.ravel());W=ring_weights(P,body,rest);return Mesh(P,smooth_normals(P,tri),uv,q,W,np.full(len(P),tint),tri)
# A length of cloth laid over the body along a path. Every point is kept off the body by gap.
def laid(name,path,side,width,over,gap,tint,across=10,down=34,folds=None):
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
 P,f,b=off(P);i=np.arange(down*(across+1)).reshape(down,across+1)[:,:-1].ravel();n=across+1;tri=np.concatenate([np.stack([i,i+1,i+n],1),np.stack([i+1,i+n+1,i+n],1)]);U,V=np.meshgrid(u,t);long_=np.linalg.norm(np.diff(C,axis=0),axis=1).sum()
 P=P.reshape(-1,3);N=smooth_normals(P,tri);edge=np.minimum(np.minimum(U,1-U)*.9,(1-V)*long_*.35).ravel();W=mixed(over.W,over.tri,f,b)
 if folds:cloth_picture(name,folds,.5,long_,60.);P=P+N*(folds(U,V).ravel()*.8)[:,None];N=smooth_normals(P,tri)
 return Mesh(P,N,cloth_place(name,U.ravel(),V.ravel()),np.stack([V.ravel()*long_,edge],1),W,np.full(len(P),tint),tri)
def ground(m,body): # soles at nought
 m.P[:,1]-=m.P[:,1].min();return m
def bare_feet(body,to=.15):
 m=refit(BOY.take(0,[8,9]+list(range(10,27)),TILE['cm012'],SKIN),BOY,body,.98);m.P[:,1]-=m.P[:,1].min();return cut(m,to-m.P[:,1])
RINGS={'woman':(1.08,1.34),'man':(1.16,1.36)}
REST={k:[belt(legs(b.head,b,1.)[0],RINGS[k][0])[0],belt(legs(b.head,b,1.)[1],RINGS[k][1])[0]] for k,b in (('woman',WOMAN),('man',MAN))}
def spot(m,avatar_tile,uv,tint):m=m.copy();m.uv=place(avatar_tile,np.tile(uv,(len(m.P),1))+(m.q-m.q.mean(0))*.05);return m.paint(tint)
def blouse_(torso,low,neck=.122):
 m=cut(torso,torso.P[:,1]-low);m=cut(m,np.linalg.norm((m.P-[0,1.49,-.015])*[1,.9,1],axis=1)-neck);uv=m.uv*4-np.array(TILE['f169']);front=uv[:,1]>1-.535;uv[front,1]=2*(1-.535)-uv[front,1];m.uv=(uv+np.array(TILE['f169']))/4;return m
def woman_saree():
 T=TILE['f169'];torso=PILOT.take(0,[0],T,UPPER);form=PILOT.take(0,[0,3,4],T,UPPER);blouse=blouse_(torso,1.115)
 waist=cut(torso,torso.P[:,1]-.99);waist=cut(waist,1.14-waist.P[:,1]);waist.P=waist.P-waist.N*.006;waist=spot(waist,T,(.15,.6),SKIN)
 skirt=tube('saree',WOMAN,form.P[form.P[:,1]<1.1],saree_folds,1.05,.022,*RINGS['woman'],REST['woman'],LOWER)
 body=Mesh.join([cut(torso,torso.P[:,1]-1.0),skirt]);body.N=smooth_normals(body.P,body.tri)
 path=[[-.17,.97,-.03],[-.15,1.0,.09],[-.05,1.09,.14],[.02,1.22,.15],[.085,1.36,.08],[.115,1.475,-.03],[.12,1.42,-.12],[.11,1.27,-.15],[.1,1.08,-.14],[.09,.9,-.17],[.08,.72,-.2],[.075,.6,-.2]]
 side=[[.15,1,0],[.3,.95,0],[.5,.85,0],[.72,.7,0],[.9,.35,.1],[1,.0,.0],[1,-.05,0],[1,0,0],[1,0,0],[1,0,0],[1,0,0],[1,0,0]];width=[.22,.32,.44,.44,.31,.15,.17,.23,.29,.33,.35,.36]
 fall=laid('fall',path,[[-a for a in s_] for s_ in side],width,body,.011,LOWER,folds=lambda U,V:.006*(np.abs((U*6)%1*2-1)-.5)*(.4+.6*np.exp(-((V-.45)/.2)**2))+.004*np.sin(V*23+U*5+2*np.sin(U*9)))
 fall.W[:,B['L Clavicle']]+=fall.W[:,B['L UpperArm']];fall.W[:,B['L UpperArm']]=0
 parts=[blouse,waist,skirt,fall,PILOT.take(0,[5,6,1,2],T,SKIN),bare_feet(WOMAN)];return Mesh.join(parts)
bodies={'shirt':(man_shirt(),MAN),'saree':(woman_saree(),WOMAN)}

# ---- movements: [name, file, rounds stored, shorter steps or 0 for standing still]
TAKES={'man':(MAN,MAN,[('walk','m_walk_neutral_01',24,1),('walk2','m_walk_neutral_02',24,1),('slow','m_walk_slow_01',24,1),('short','m_walk_slow_01',24,.84),('idle','m_idle_neutral_01',58,0),('idle2','m_idle_neutral_02',78,0),('look','m_idle_look_around_01',34,0)]),
 'woman':(WOMAN,WOMAN,[('walk','f_walk_neutral_01',24,1),('slow','f_walk_stroll_01',24,1),('short','f_walk_stroll_01',24,.8),('idle','f_idle_neutral_01',78,0),('idle2','f_idle_neutral_02',56,0),('hold','f_hold_bag_idle_01',110,0)])}
def movement(body,source,ring,file,n,small):
 mv=moves[file];st=turns_of(idle(source.name),source,None)[0][0]
 if small:T,hip,far=steps(mv,source,body,n,small,st)
 else:
  T,H=turns_of(mv,source,None);k=body.head[0,1]/source.head[0,1];T,hip=resample(T,H[:,0]*k,np.linspace(0,1,len(T)),n);far=0
 J=chain(T,hip,body);r,_=rings_for(J,body,*RINGS[ring],True);return T,hip,r,far,(len(mv['turns'])-1)/mv['fps']
if '--view' in sys.argv:
 VIEW=sys.argv[-1];exec(open(TEMP+'/view-now.py').read())

if '--view' not in sys.argv:
 names=[*heads,*bodies];meshes=[heads[n][0] for n in heads]+[bodies[n][0] for n in bodies];counts=[(1500,300,72)]*len(heads)+[(2900,700,190)]*len(bodies)
 light=lighten(meshes,counts,blender,TEMP,pickle);flat=[l for levels in zip(*light) for l in levels];data,info=streams(flat);takes=[];cols=[]
 for c,(body,source,list_) in TAKES.items():
  for name,file,n,small in list_:
   T,hip,r,far,sec=movement(body,source,c,file,n,small);takes.append([c,name,n,round(far,4),round(sec,3)]);q=quat(T)
   for f in range(1,len(q)):q[f]=np.where((q[f]*q[f-1]).sum(-1,keepdims=True)<0,-q[f],q[f])
   cols.append(np.concatenate([np.round(q.reshape(len(q),-1)*32000),np.round(hip*16000),np.round(r.reshape(len(r),-1)*16000)],1))
 motion=steps_of(np.concatenate(cols).T.ravel())
 head_=dict(heads=[*heads],bodies=[[n,next(k for k,t in TAKES.items() if t[0] is bodies[n][1])] for n in bodies],points=info,takes=takes,parents=PARENT,rest={c:np.round(t[0].head,4).tolist() for c,t in TAKES.items()},ring=RING)
 text=json.dumps(head_,separators=(',',':')).encode();text+=b' '*(-len(text)%4);open(OUT+'crowd.bin','wb').write(gzip.compress(struct.pack('<I',len(text))+text+data+motion,9,mtime=0))
 Image.fromarray((np.clip(srgb(sheet.ink),0,1)*255+.5).astype(np.uint8)).save(OUT+'crowd.webp',quality=80,method=6);Image.fromarray((np.clip(sheet.lie,0,1)*255+.5).astype(np.uint8)).save(OUT+'crowd-n.jpg',quality=80,subsampling=0)
 for n,l in zip(names,light):print(n.ljust(12),[(len(m.P),len(m.tri),len(strip(m.tri))) for m in l])
 size=sum(os.path.getsize(OUT+f) for f in ('crowd.bin','crowd.webp','crowd-n.jpg'));print('files',*[os.path.getsize(OUT+f)//1024 for f in ('crowd.bin','crowd.webp','crowd-n.jpg')],'KB');assert size<3e6,'over 3 MB'
