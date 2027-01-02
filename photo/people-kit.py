# Tools for people-real.py: pieces of clothed bodies as plain lists of points, moving them from one skeleton to another, cutting,
# hanging cloth, lighter copies, shade pictures and the packed file. Needs numpy and Pillow.
import numpy as np,json,gzip,struct
from PIL import Image,ImageDraw,ImageFilter
BONES=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','L Toe0','R Thigh','R Calf','R Foot','R Toe0']
PARENT=[-1,0,1,2,3,4,4,6,7,8,4,10,11,12,1,14,15,16,1,18,19,20]
NB=len(BONES);RING=16;ALL=NB+RING # 16 more for the hem and the knee height of long clothes, eight round each
B={n:i for i,n in enumerate(BONES)}
KNEE,HEM=.5,.1
SKIN,UPPER,LOWER,EXTRA,RAW,BARE=range(6) # BARE is skin where the picture has hair that must not show
unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
step=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))

class Mesh:
 # P points, N directions, uv place in the shared picture, q place on the cloth in metres, W pull of each bone, tint which colour it takes
 def __init__(s,P,N,uv,q,W,tint,tri):s.P,s.N,s.uv,s.q,s.W,s.tint,s.tri=P,N,uv,q,W,tint,tri
 def copy(s):return Mesh(*[a.copy() for a in (s.P,s.N,s.uv,s.q,s.W,s.tint,s.tri)])
 def pick(s,faces):
  t=s.tri[faces];u,i=np.unique(t,return_inverse=True);return Mesh(s.P[u],s.N[u],s.uv[u],s.q[u],s.W[u],s.tint[u],i.reshape(-1,3))
 def paint(s,t):s.tint[:]=t;return s
 @staticmethod
 def join(list_):
  at=0;tris=[]
  for m in list_:tris.append(m.tri+at);at+=len(m.P)
  return Mesh(*[np.concatenate([getattr(m,k) for m in list_]) for k in ('P','N','uv','q','W','tint')],np.concatenate(tris))

def groups_of(keys,tri):
 _,inv=np.unique(keys,axis=0,return_inverse=True);inv=inv.ravel()[tri] if tri is not None else inv.reshape(-1,3);p=list(range(inv.max()+1))
 def find(a):
  while p[a]!=a:p[a]=p[p[a]];a=p[a]
  return a
 for a,b,c in inv.tolist():
  a,b,c=find(a),find(b),find(c);p[b]=a;p[find(c)]=find(a)
 return np.array([find(x) for x in inv[:,0]])

class Avatar:
 def __init__(s,r,name):
  s.name=name;s.r=r;s.pictures=r['pictures'];s.head=np.array([r['bones'][b]['head'] for b in BONES]);s.turn=np.array([r['bones'][b]['turn'] for b in BONES])
  owner={}
  for n,b in r['bones'].items():
   k=n
   while k not in B:k=r['bones'][k]['parent']
   owner[n]=B[k]
  s.fold=np.array([owner[g] for g in r['groups']]);s.islands={}
 # Curls the fingers as in the given frame of a movement, so that they can be drawn as one piece with the hand.
 def curl(s,move,frame=0):
  r=s.r;at={n:i for i,n in enumerate(move['names'])};P=r['P'].copy();new=np.zeros_like(P);rest=r['bones'];done={}
  def pose(n):
   if n in done:return done[n]
   b=rest[n]
   if 'Finger' not in n:done[n]=(np.eye(3),np.zeros(3));return done[n]
   hand=n[:2]+'Hand';H=move['turns'][frame,at[hand]]@rest[hand]['turn'].T;own=H.T@move['turns'][frame,at[n]]@b['turn'].T;pr,pt=pose(b['parent']);joint=pr@b['head']+pt
   done[n]=(own,joint-own@b['head']);return done[n]
  for i,n in enumerate(r['groups']):
   a,t=pose(n);new+=r['w'][:,i:i+1]*(P@a.T+t)
  s.P=new/np.maximum(r['w'].sum(1),1e-9)[:,None]
  W=np.zeros((len(P),ALL))
  for i,b in enumerate(s.fold):W[:,b]+=r['w'][:,i]
  s.W=W/np.maximum(W.sum(1),1e-9)[:,None];return s
 def split(s,part):
  if part not in s.islands:
   f=np.flatnonzero(s.r['part']==part);tri=s.r['tri'][f];uv=s.r['uv'][f];g=groups_of(np.concatenate([tri.reshape(-1,1),np.round(uv.reshape(-1,2)*4096)],1),None);k,c=np.unique(g,return_counts=True)
   s.islands[part]=[f[g==x] for x in k[np.argsort(-c,kind='stable')]]
  return s.islands[part]
 # part 0 body, 1 head. which: numbers of the pieces of its picture, largest first. tile: column and row in the shared picture.
 def take(s,part,which,tile,tint,where=None):
  pieces=s.split(part);f=np.concatenate([pieces[i] for i in which]);r=s.r;tri=r['tri'][f].ravel();uv=r['uv'][f].reshape(-1,2);N=r['N'][f].reshape(-1,3);P=s.P[tri]
  key=np.concatenate([tri[:,None],np.round(uv*8192),np.round(N*50)],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
  e1,e2=P[1::3]-P[0::3],P[2::3]-P[0::3];area=np.linalg.norm(np.cross(e1,e2),axis=1).sum();a,b=uv[1::3]-uv[0::3],uv[2::3]-uv[0::3];flat=np.abs(a[:,0]*b[:,1]-a[:,1]*b[:,0]).sum();k=(area/flat)**.5
  v=uv[first];m=Mesh(P[first],N[first],place(tile,v),v*k,s.W[tri[first]].copy(),np.full(len(first),tint),inv.reshape(-1,3));return m

def place(tile,uv):uv=np.clip(uv,.001,.999);return np.stack([(tile[0]+uv[:,0])/4,(tile[1]+1-uv[:,1])/ROWS],1)
ROWS=5 # the shared picture is four squares wide and five high
def inside(uv):return np.stack([uv[:,0]*4%1,1-uv[:,1]*ROWS%1],1) # back to the place in its own square

# Moves a piece from the skeleton it was made for to another one, bone by bone.
def refit(m,a,b,wide=1.,only=None):
 m=m.copy();P=np.zeros_like(m.P);N=np.zeros_like(m.N)
 child={6:7,7:8,8:9,10:11,11:12,12:13,14:15,15:16,18:19,19:20,0:3,1:3,2:4,3:4,4:5};size=lambda s,i:np.linalg.norm(s.head[child[i]]-s.head[i])
 for i in range(NB):
  w=m.W[:,i:i+1]
  if not w.any():continue
  k=size(b,i)/size(a,i) if i in child else None
  if k is None:p=PARENT[i];k=size(b,p)/size(a,p) if p in child else 1.
  if i in (9,13):k=size(b,i-1)/size(a,i-1)*.96
  if i in (16,17,20,21):k=size(b,15)/size(a,15)*.97
  T=b.turn[i]@a.turn[i].T;v=m.P-a.head[i];q=v*k
  if wide!=1 and i in child:d=unit(a.head[child[i]]-a.head[i]);al=(q@d)[:,None]*d;q=al+(q-al)*wide
  P+=w*(q@T.T+b.head[i]);N+=w*(m.N@T.T)
 m.P,m.N=P,unit(N);return m

# Keeps the side where f (one number per point) is at least nought, with a clean edge.
def cut(m,f):
 keep=[];P=[m.P];extra={k:[getattr(m,k)] for k in ('N','uv','q','W','tint')};n=len(m.P);made={};new=[]
 def mid(a,b):
  key=(min(a,b),max(a,b))
  if key not in made:made[key]=n+len(new);t=f[a]/(f[a]-f[b]);new.append((a,b,t))
  return made[key]
 for t in m.tri.tolist():
  s=[f[i]>=0 for i in t];c=sum(s)
  if c==3:keep.append(t)
  elif c:
   while not (s[0] and not s[2]) if c==2 else not s[0]:t=t[1:]+t[:1];s=s[1:]+s[:1]
   if c==1:keep.append([t[0],mid(t[0],t[1]),mid(t[2],t[0])] if f[t[2]]<f[t[0]] else [t[0],mid(t[0],t[1]),mid(t[0],t[2])])
   else:x,y,z=t;p=mid(y,z);q=mid(x,z);keep+= [[x,y,p],[x,p,q]]
 if new:
  a,b,t=(np.array(v) for v in zip(*new));t=t[:,None]
  for k in ('P','N','uv','q','W'):
   v=getattr(m,k);setattr(m,'_'+k,np.concatenate([v,v[a]*(1-t)+v[b]*t]))
  m=Mesh(m._P,unit(m._N),m._uv,m._q,m._W,np.concatenate([m.tint,m.tint[a]]),np.array(keep))
 else:m=Mesh(m.P,m.N,m.uv,m.q,m.W,m.tint,np.array(keep).reshape(-1,3))
 return m.pick(np.arange(len(m.tri)))

def smooth_normals(P,tri):
 _,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel();n=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]);a=np.zeros((inv.max()+1,3))
 for c in range(3):np.add.at(a,inv[tri[:,c]],n)
 return unit(a)[inv]

# Closest place on a surface for every point: which triangle and how much of each corner.
def closest(Q,P,tri,chunk=400):
 Q,P=Q.astype(np.float32),P.astype(np.float32);A,Bp,C=P[tri[:,0]],P[tri[:,1]],P[tri[:,2]];ab,ac=Bp-A,C-A;d00,d01,d11=(ab*ab).sum(1),(ab*ac).sum(1),(ac*ac).sum(1);den=np.maximum(d00*d11-d01*d01,1e-18);face=np.zeros(len(Q),int);bary=np.zeros((len(Q),3));dist=np.zeros(len(Q))
 for s in range(0,len(Q),chunk):
  q=Q[s:s+chunk,None]-A[None];d1=(q*ab).sum(2);d2=(q*ac).sum(2);v=(d11*d1-d01*d2)/den;w=(d00*d2-d01*d1)/den
  inside=(v>=0)&(w>=0)&(v+w<=1)
  # Nearest on each edge where the foot of the line falls outside.
  t1=np.clip(d1/np.maximum(d00,1e-18),0,1);t2=np.clip(d2/np.maximum(d11,1e-18),0,1);bc=ac-ab;qb=q-ab;t3=np.clip((qb*bc).sum(2)/np.maximum((bc*bc).sum(1),1e-18),0,1)
  cand=[(t1,0*t1),(0*t2,t2),(1-t3,t3)];best=np.full(v.shape,1e9);V,W=v.copy(),w.copy()
  for a,b in cand:
   e=((q-a[...,None]*ab-b[...,None]*ac)**2).sum(2);z=(~inside)&(e<best);V[z]=a[z];W[z]=b[z];best[z]=e[z]
  e=((q-V[...,None]*ab-W[...,None]*ac)**2).sum(2);f=e.argmin(1);i=np.arange(len(f));face[s:s+chunk]=f;bary[s:s+chunk,1]=V[i,f];bary[s:s+chunk,2]=W[i,f];bary[s:s+chunk,0]=1-V[i,f]-W[i,f];dist[s:s+chunk]=e[i,f]**.5
 return face,bary,dist
def mixed(v,tri,face,bary):return (v[tri[face]]*bary[...,None]).sum(1)

# ---- movement
def turns_of(move,body,frames):
 at=[move['names'].index(b) for b in BONES];T=move['turns'][:,at]@np.transpose(body.turn,(0,2,1));H=move['heads'][:,at]
 return T,H
def quat(M):
 M=np.asarray(M);q=np.zeros(M.shape[:-2]+(4,));K=np.zeros(M.shape[:-2]+(4,4));m=lambda i,j:M[...,i,j]
 K[...,0,0]=m(0,0)-m(1,1)-m(2,2);K[...,1,1]=m(1,1)-m(0,0)-m(2,2);K[...,2,2]=m(2,2)-m(0,0)-m(1,1);K[...,3,3]=m(0,0)+m(1,1)+m(2,2)
 K[...,0,1]=K[...,1,0]=m(0,1)+m(1,0);K[...,0,2]=K[...,2,0]=m(0,2)+m(2,0);K[...,1,2]=K[...,2,1]=m(1,2)+m(2,1);K[...,0,3]=K[...,3,0]=m(2,1)-m(1,2);K[...,1,3]=K[...,3,1]=m(0,2)-m(2,0);K[...,2,3]=K[...,3,2]=m(1,0)-m(0,1)
 w,v=np.linalg.eigh(K/3);q=v[...,-1];return q*np.where(q[...,3:]<0,-1,1)
def matrix(q):
 x,y,z,w=np.moveaxis(unit(q),-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def axis(a,angle):
 a=unit(np.array(a,float));s=np.sin(angle/2);return matrix(np.array([*(a*s),np.cos(angle/2)]))
# Where every joint goes: T turns away from the resting pose, hip the place of the pelvis.
def chain(T,hip,body):
 H=np.zeros(T.shape[:-2]+(3,));H[...,0,:]=hip
 for i in range(1,NB):p=PARENT[i];H[...,i,:]=H[...,p,:]+(T[...,p,:,:]@(body.head[i]-body.head[p]))
 return H
def posed(m,T,H,body,rings=None):
 P=np.zeros_like(m.P);N=np.zeros_like(m.N)
 for i in range(NB):
  w=m.W[:,i:i+1]
  if w.any():P+=w*((m.P-body.head[i])@T[i].T+H[i]);N+=w*(m.N@T[i].T)
 for k in range(RING):
  w=m.W[:,NB+k:NB+k+1]
  if w.any():P+=w*(m.P+rings[k]);N+=w*m.N
 return P,unit(N)

# A movement ready for the game: one round of steps (or a standing loop), measured so that equal parts of it cover equal ground and the
# standing foot never slides. small below 1 gives shorter steps, for long narrow clothes. Returns turns, pelvis places, metres covered.
def slerp(a,b,t):
 d=(a*b).sum(-1,keepdims=True);b=np.where(d<0,-b,b);d=np.clip(np.abs(d),-1,1);w=np.arccos(d);s=np.sin(w);k=s<1e-5;s=np.where(k,1,s);return unit(np.where(k,a*(1-t)+b*t,a*np.sin((1-t)*w)/s+b*np.sin(t*w)/s))
# Lowers or lifts the pelvis until the lower sole stands on the ground.
def plant(T,hip,body):
 J=chain(T,hip,body);hip[:,1]-=np.stack([np.minimum(J[:,i,1]+(T[:,i]@np.array([0,-body.head[i,1],.0]))[:,1],J[:,i+1,1]-body.head[i+1,1]) for i in (16,20)],1).min(1);return chain(T,hip,body)
LEGS=[14,15,16,17,18,19,20,21]
def steps(move,source,body,n,small=1.,stand=None):
 T,H=turns_of(move,source,None);hip=H[:,0].copy();k=body.head[0,1]/source.head[0,1];T=T.copy()
 if small<1:
  q=quat(T);rest=quat(stand)
  for i in LEGS:q[:,i]=slerp(np.repeat(rest[None,i],len(q),0),q[:,i],small)
  T=matrix(q)
 hip=np.stack([hip[:,0]*k,hip[:,1]*k,hip[:,2]*0],1);J=plant(T,hip,body);low=np.stack([J[:,17,1],J[:,21,1]],1);foot=np.stack([J[:,17,2],J[:,21,2]],1);d=[0]
 for f in range(len(T)-1):w=np.exp(-low[f:f+2].mean(0)/.006);w/=w.sum();d.append(d[-1]+max(1e-4,-(w*(foot[f+1]-foot[f])).sum()))
 d=np.array(d);return resample(T,hip,d/d[-1],n)+(d[-1],)
def resample(T,hip,at,n):
 q=quat(T)
 for f in range(1,len(q)):q[f]=np.where((q[f]*q[f-1]).sum(-1,keepdims=True)<0,-q[f],q[f])
 u=np.linspace(0,1,n+1);i=np.clip(np.searchsorted(at,u,side='right')-1,0,len(at)-2);t=((u-at[i])/np.maximum(at[i+1]-at[i],1e-9))[:,None];q=slerp(q[i],q[i+1],t[...,None]);h=hip[i]*(1-t)+hip[i+1]*t;q[n]=q[0];h[n]=h[0];return matrix(q),h

# ---- long clothes: a ring of eight places at the knee and eight at the hem that keep their length and go round both legs
def outline(points):
 p=sorted(map(tuple,points));half=lambda s:_half(s);a,b=half(p),half(p[::-1]);return np.array(a[:-1]+b[:-1])
def _half(s):
 o=[]
 for q in s:
  while len(o)>1 and (o[-1][0]-o[-2][0])*(q[1]-o[-2][1])-(o[-1][1]-o[-2][1])*(q[0]-o[-2][0])<=0:o.pop()
  o.append(q)
 return o
ROUND=np.linspace(0,2*np.pi,24,endpoint=False)
def belt(discs,length,least=.015):
 pts=np.concatenate([np.array([c])+r*np.stack([np.cos(ROUND),np.sin(ROUND)],1) for c,r in discs]);h=outline(pts);e=np.roll(h,-1,0)-h;P=np.linalg.norm(e,axis=1).sum();grow=max(least,(length-P)/(2*np.pi))
 pts=np.concatenate([np.array([c])+(r+grow)*np.stack([np.cos(ROUND),np.sin(ROUND)],1) for c,r in discs]);h=outline(pts)
 # Goes round from the front, the way the angle grows (towards +x).
 mid=np.mean([c for c,_ in discs],0);a=np.arctan2(h[:,0]-mid[0],h[:,1]-mid[1]);h=h[np.argsort(a)];h=np.concatenate([h,h[:1]]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(h,axis=0),axis=1))]
 a=np.unwrap(np.arctan2(h[:,0]-mid[0],h[:,1]-mid[1]));s0=np.interp(0,a,d) if a[0]<=0<=a[-1] else 0;k=(s0+np.arange(8)/8*d[-1])%d[-1]
 return np.stack([np.interp(k,d,h[:,0]),np.interp(k,d,h[:,1])],1),d[-1]
def legs(H,body,scale):
 f=lambda b:H[B[b]][[0,2]];toe=lambda s:(f(s+' Foot')*.45+f(s+' Toe0')*.55)
 heel=lambda s:f(s+' Foot')*1.3-f(s+' Toe0')*.3
 return [(f('L Calf'),.07*scale),(f('R Calf'),.07*scale)],[(f('L Foot'),.062*scale),(f('R Foot'),.062*scale),(heel('L'),.045*scale),(heel('R'),.045*scale),(toe('L'),.035*scale),(toe('R'),.035*scale)]
def rings_for(Hs,body,knee,hem,loop,scale=1.):
 k0,h0=legs(body.head,body,scale);rest=[belt(k0,knee)[0],belt(h0,hem)[0]];out=np.zeros((len(Hs),RING,3))
 for i,H in enumerate(Hs):
  a,b=legs(H,body,scale);out[i,:8,[0,2]]=(belt(a,knee)[0]-rest[0]).T;out[i,8:,[0,2]]=(belt(b,hem)[0]-rest[1]).T;out[i,:8,1]=(H[0,1]-body.head[0,1])*.4
 if loop: # cloth follows a little late and softly
  n=len(Hs)-1;q=out[:n];out[:n]=(q*5+np.roll(q,1,0)*2+np.roll(q,2,0)*.7+np.roll(q,-1,0)*.8)/8.5;out[n]=out[0]
 return out,rest
def ring_weights(P,body,rest,top=.86,hip=('Pelvis','L Thigh','R Thigh')):
 n=len(P);W=np.zeros((n,ALL));y=P[:,1];hem=step(KNEE,HEM,y)*0+np.clip((KNEE-y)/(KNEE-HEM),0,1);low=np.clip((top-y)/(top-KNEE),0,1)**1.3
 for lev,(r,amount) in enumerate(zip(rest,(low*(1-hem),low*hem))):
  mid=r.mean(0);own=np.unwrap(np.arctan2(r[:,0]-mid[0],r[:,1]-mid[1]));own=own-own[0]*0;a=np.arctan2(P[:,0]-mid[0],P[:,2]-mid[1]);full=np.r_[own,own[0]+2*np.pi];a=np.where(a<full[0],a+2*np.pi,a);a=np.where(a>full[-1],a-2*np.pi,a);k=np.interp(a,full,np.arange(9));i=np.floor(k).astype(int)%8;t=k-np.floor(k)
  W[np.arange(n),NB+lev*8+i]+=amount*(1-t);W[np.arange(n),NB+lev*8+(i+1)%8]+=amount*t
 W[:,0]+=1-low;return W

# ---- the shared picture: one square of 512 points for each source
class Sheet:
 def __init__(s,size=2048):s.n=size//4;s.ink=np.full((s.n*ROWS,size,3),.4,np.float32);s.lie=np.zeros((s.n*ROWS,size,3),np.float32);s.lie[...,2]=1
 def area(s,tile):x,y=tile[0]*s.n,tile[1]*s.n;return slice(y,y+s.n),slice(x,x+s.n)
linear=lambda v:np.where(v<.04045,v/12.92,((v+.055)/1.055)**2.4)
srgb=lambda v:np.where(v<.0031308,v*12.92,1.055*np.clip(v,0,None)**(1/2.4)-.055)
def picture(path,n,mode='RGB'):return np.asarray(Image.open(path).convert(mode).resize((n,n),Image.LANCZOS),np.float32)/255
def shape_of(av,part,which,n,grow=10):
 im=Image.new('L',(n*2,n*2));d=ImageDraw.Draw(im);f=np.concatenate([av.split(part)[i] for i in which])
 for u in av.r['uv'][f]:d.polygon([(a[0]*n*2,(1-a[1])*n*2) for a in u],fill=255,outline=255)
 im=im.resize((n,n),Image.BOX);own=np.asarray(im)>100
 for _ in range(grow//2):im=im.filter(ImageFilter.MaxFilter(5))
 return own,np.asarray(im)>0
GREY=np.array([.2126,.7152,.0722])

# ---- drawing order: one long strip of triangles, with points repeated where it has to jump
def strip(tri):
 tri=[tuple(t) for t in tri.tolist() if len(set(t))==3];edges={}
 for i,t in enumerate(tri):
  for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):edges.setdefault((a,b),[]).append(i)
 used=[False]*len(tri);around=[[j for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])) for j in edges.get((b,a),())] for t in tri];degree=[len(a) for a in around];out=[]
 def run(i,k):
  t=tri[i];s=[t[k],t[(k+1)%3],t[(k+2)%3]];mine=[i];seen={i}
  while True:
   found=None # every second triangle runs the other way round
   for j in edges.get((s[-1],s[-2]) if len(s)%2 else (s[-2],s[-1]),()):
    if not used[j] and j not in seen:found=j;break
   if found is None:break
   seen.add(found);mine.append(found);s.append(next(v for v in tri[found] if v not in (s[-1],s[-2])))
  return s,mine
 import heapq
 heap=[(d,i) for i,d in enumerate(degree)];heapq.heapify(heap)
 while heap:
  d,i=heapq.heappop(heap)
  if used[i] or d!=degree[i]:continue
  # Start from a lonely triangle; of the three ways to go, take the one that uses up the most lonely ones for its jumps.
  s,mine=max((run(i,k) for k in range(3)),key=lambda r:len(r[0]))
  for j in mine:used[j]=True
  for j in mine:
   for n in around[j]:
    if not used[n]:degree[n]-=1;heapq.heappush(heap,(degree[n],n))
  if out:
   if len(out)%2==0 and out[-1]==s[0]:pass
   else:
    out+=[out[-1],s[0]]
    if len(out)%2:out.append(s[0])
  out+=s
 return np.array(out)
def unstrip(s):
 a=np.stack([s[:-2],s[1:-1],s[2:]],1);a[1::2]=a[1::2][:,[1,0,2]];return a[(a[:,0]!=a[:,1])&(a[:,1]!=a[:,2])&(a[:,0]!=a[:,2])]

# ---- lighter copies. Blender takes points away; directions and pulls are read again from the full mesh.
def lighten(meshes,counts,blender,temp,pickle):
 items=[]
 for m,c in zip(meshes,counts):
  _,first,inv=np.unique(np.round(m.P,5),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();t=inv[m.tri];ok=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]);_,one=np.unique(np.sort(t,1),axis=0,return_index=True);z=np.zeros(len(t),bool);z[one]=True;ok&=z
  items.append(dict(P=m.P[first],tri=t[ok],uv=np.concatenate([m.uv,m.q],1)[m.tri[ok]],tint=m.tint[m.tri[ok][:,0]],counts=c))
 pickle.dump(items,open(temp+'/heavy.pkl','wb'));blender('lighten',temp+'/heavy.pkl',temp+'/light.pkl');out=[]
 for m,made in zip(meshes,pickle.load(open(temp+'/light.pkl','rb'))):
  levels=[]
  for d in made:
   tri=d['tri'];P=d['P'][tri].reshape(-1,3);uv=d['uv'].reshape(-1,4);tint=np.repeat(d['tint'],3);flat=np.repeat(unit(np.cross(P[1::3]-P[0::3],P[2::3]-P[0::3])),3,0);mid=np.repeat(P.reshape(-1,3,3).mean(1),3,0)
   key=np.concatenate([np.round(P*20000),np.round(uv[:,:2]*4096),tint[:,None]],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();n=len(first)
   def even(v):
    o=np.zeros((n,v.shape[1]))
    for c in range(v.shape[1]):o[:,c]=np.bincount(inv,v[:,c],n)
    return o/np.bincount(inv,minlength=n)[:,None]
   near=even(P*.96+mid*.04);kind=tint[first];N=np.zeros((n,3));W=np.zeros((n,ALL))
   for t in np.unique(kind):k=kind==t;f=m.tri[m.tint[m.tri[:,0]]==t];a,b,_=closest(near[k],m.P,f);N[k]=mixed(m.N,f,a,b);W[k]=mixed(m.W,f,a,b)
   N=unit(N);face=unit(even(flat));along=np.clip((N*face).sum(1,keepdims=True),0,1);N=unit(N*step(.3,.75,along)+face*(1-step(.3,.75,along)));levels.append(Mesh(P[first],N,uv[first,:2],uv[first,2:],W,kind,inv.reshape(-1,3)))
  out.append(levels)
 return out

# ---- the packed file: numbers as steps from the one before, high and low bytes apart, then squeezed
def steps_of(a):a=np.asarray(a).astype(np.int64);d=np.diff(a,prepend=0)&65535;return bytes((d&255).astype(np.uint8))+bytes((d>>8).astype(np.uint8))
def octant(N):
 n=N/np.abs(N).sum(1,keepdims=True);x,y,z=n.T;u=np.where(z<0,(1-np.abs(y))*np.where(x<0,-1,1),x);v=np.where(z<0,(1-np.abs(x))*np.where(y<0,-1,1),y);return np.round((u*.5+.5)*255).astype(int)+256*np.round((v*.5+.5)*255).astype(int)
def four(W):
 i=np.argsort(-W,axis=1)[:,:4];w=np.take_along_axis(W,i,1);w=np.where(w<.012,0,w);w/=w.sum(1,keepdims=True);b=np.floor(w*255).astype(int);b[:,0]+=255-b.sum(1);i=np.where(b==0,0,i);return i,b
def streams(meshes):
 cols=[[] for _ in range(14)];info=[]
 for m in meshes:
  s=strip(m.tri);_,first=np.unique(s,return_index=True);order=s[np.sort(first)];new=np.zeros(len(m.P),int);new[order]=np.arange(len(order));s=new[s];i,w=four(m.W[order]);r=lambda v,k:np.round(v*k).astype(int)
  P,uv,q=m.P[order],m.uv[order],m.q[order];vals=[r(P[:,0],8192),r(P[:,1],8192),r(P[:,2],8192),r(uv[:,0],65535),r(uv[:,1],65535),octant(m.N[order]),r(q[:,0],8192),r(q[:,1],8192),i[:,0]+256*i[:,1],i[:,2]+256*i[:,3],w[:,0]+256*w[:,1],w[:,2]+256*w[:,3],m.tint[order]]
  top=np.maximum.accumulate(s);top=np.r_[-1,top[:-1]];vals.append(np.diff(top+1-s,prepend=0) if False else top+1-s)
  for c,v in zip(cols,vals):c.append(v)
  info.append((len(order),len(s)))
 return b''.join(steps_of(np.concatenate(c)) if k<13 else (lambda a:bytes((a&255).astype(np.uint8))+bytes((a>>8).astype(np.uint8)))(np.concatenate(c)) for k,c in enumerate(cols)),info

# ---- poses made by us: the way a limb should point, told in the frame of the chest (arms) or of the hips (legs)
def turn_to(a,b):
 a,b=unit(np.array(a,float)),unit(np.array(b,float));v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def point(T,body,bone,child,way,base):
 b=B[bone];rest=body.head[B[child]]-body.head[b]
 for f in range(len(T)):T[f,b]=T[f,B[base]]@turn_to(rest,way(f/max(1,len(T)-1)) if callable(way) else way)
def arm(T,body,s,up,low):point(T,body,s+' UpperArm',s+' Forearm',up,'Spine2');point(T,body,s+' Forearm',s+' Hand',low,'Spine2');T[:,B[s+' Hand']]=T[:,B[s+' Forearm']]
# Puts a thing that was shaped in a given pose back into the resting pose, tied to one bone.
def tied(m,T,H,body,bone):b=B[bone];m.P=(m.P-H[b])@T[b]+body.head[b];m.N=m.N@T[b];m.W[:]=0;m.W[:,b]=1;return m
