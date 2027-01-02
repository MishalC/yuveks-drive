# Tools for building the player's vehicles in Blender by code. Used by cars-blender.py.
# Everything is in metres: x to the vehicle's left, y up from the road, z ahead.
import sys,bpy,math,struct,gzip,json
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
pi=math.pi
def unit(v):
 v=np.asarray(v,float);return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def srgb(h):
 c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)]);return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
# What things are made of: colour, roughness, metal, code, and whether the vehicle's own colour goes on it.
CODE=dict(plain=0,head=1,run=2,turn=3,tail=4,brake=5,reverse=6,plateR=7,plateF=8,tyre=9,grain=10,mesh=11,cloth=12,lens=13,prism=14,glint=15)
MAT={}
def stuff(name,h,rough=.5,metal=0,code='plain',paint=0,alpha=0):MAT[name]=dict(tint=srgb(h),rough=rough,metal=metal,code=CODE[code],paint=paint,alpha=alpha);return name

# ------------------------------------------------------------ flat outlines
def fillet(points,r,steps=5):
 out=[];n=len(points)
 for i in range(n):
  a,b,c=(np.array(points[(i+k)%n][:2],float) for k in (-1,0,1));R=points[i][2] if len(points[i])>2 else r
  u,v=a-b,c-b;lu,lv=np.linalg.norm(u),np.linalg.norm(v);u/=lu;v/=lv;half=math.acos(max(-1,min(1,float(u@v))))/2
  if R<=0 or half>pi/2-.02:out.append(b);continue
  t=min(R/math.tan(half),lu*.49,lv*.49);rr=t*math.tan(half);m=unit(u+v);ce=b+m*(rr/math.sin(half));p,q=b+u*t-ce,b+v*t-ce
  A=math.atan2(p[1],p[0]);B=math.atan2(q[1],q[0]);D=(B-A+pi)%(2*pi)-pi
  for k in range(steps+1):g=A+D*k/steps;out.append(ce+rr*np.array([math.cos(g),math.sin(g)]))
 return np.array(out)
def outline(points,r=0,steps=5):
 L=fillet(points,r,steps);A=L;B=np.roll(L,-1,0);D=B-A;dd=np.maximum((D*D).sum(1),1e-12)
 def f(u,v):
  u,v=np.asarray(u,float).ravel(),np.asarray(v,float).ravel();pu=u[:,None]-A[:,0];pv=v[:,None]-A[:,1]
  t=np.clip((pu*D[:,0]+pv*D[:,1])/dd,0,1);d=np.sqrt(((pu-D[:,0]*t)**2+(pv-D[:,1]*t)**2).min(1))
  c=(A[:,1]>v[:,None])!=(B[:,1]>v[:,None]);x=A[:,0]+(v[:,None]-A[:,1])*D[:,0]/np.where(D[:,1]==0,1e-12,D[:,1]);inside=((c&(u[:,None]<x)).sum(1)%2)==1
  return np.where(inside,-d,d)
 f.line=L;return f
def table(rows):
 X=np.array([r[0] for r in rows],float);Y=np.array([r[1] for r in rows],float);o=np.argsort(X);X,Y=X[o],Y[o];return lambda v:np.interp(v,X,Y)

# ------------------------------------------------------------ the smooth skin and its cuts
LOW='low' in sys.argv # fewer segments, no small parts: a few thousand triangles for the traffic
class Skin:
 def __init__(s,verts,faces,crease={},level=2,fine=5):
  me=bpy.data.meshes.new('cage');me.from_pydata([tuple(v) for v in verts],[],faces);me.update()
  at=me.attributes.new('crease_edge','FLOAT','EDGE');key={tuple(sorted(e.vertices)):e.index for e in me.edges}
  for (a,b),w in crease.items():
   i=key.get(tuple(sorted((a,b))))
   if i is not None:at.data[i].value=w
  ob=bpy.data.objects.new('cage',me);bpy.context.collection.objects.link(ob)
  def even(l):
   m=ob.modifiers.new('s','SUBSURF');m.levels=m.render_levels=l;m.use_limit_surface=True;m.quality=5
   g=bpy.context.evaluated_depsgraph_get();e=ob.evaluated_get(g).to_mesh();n=len(e.vertices);P=np.zeros(n*3);e.vertices.foreach_get('co',P);N=np.zeros(n*3);e.vertices.foreach_get('normal',N)
   e.calc_loop_triangles();T=np.zeros(len(e.loop_triangles)*3,int);e.loop_triangles.foreach_get('vertices',T);ob.modifiers.remove(m);return P.reshape(-1,3),N.reshape(-1,3),T.reshape(-1,3)
  s.rp,s.rn,s.rt=even(fine);s.tree=BVHTree.FromPolygons(s.rp.tolist(),s.rt.tolist())
  s.P,_,s.T=even(level);s.L=np.zeros(len(s.T),int);s.names=['paint'];s.P=s.P.copy()
 def name(s,n):
  if n not in s.names:s.names.append(n)
  return s.names.index(n)
 def near(s,P):
  # Nearest place on the exact skin, and which way it faces there.
  Q=np.zeros((len(P),3));N=np.zeros((len(P),3))
  for i,p in enumerate(P):
   c,n,f,_=s.tree.find_nearest(p);a,b,d=s.rt[f];A,B,D=s.rp[a],s.rp[b],s.rp[d];c=np.array(c);e1,e2,v=B-A,D-A,c-A;d11,d12,d22=e1@e1,e1@e2,e2@e2;v1,v2=v@e1,v@e2;k=d11*d22-d12*d12
   u=(d22*v1-d12*v2)/k if k>1e-18 else 0;w=(d11*v2-d12*v1)/k if k>1e-18 else 0;Q[i]=c;N[i]=s.rn[a]*(1-u-w)+s.rn[b]*u+s.rn[d]*w
  return Q,unit(N)
 def edges(s,sel=None):
  T=s.T if sel is None else s.T[sel];E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);return np.unique(np.sort(E,1),axis=0)
 def split(s,E,Q):
  base=len(s.P);s.P=np.concatenate([s.P,Q]);new={(int(a),int(b)):base+i for i,(a,b) in enumerate(E)};hit=np.zeros(base,bool);hit[E.ravel()]=True
  T,L=[],[];keep=hit[s.T].sum(1)<2;rest=np.nonzero(~keep)[0]
  for t in rest:
   a,b,c=(int(v) for v in s.T[t]);l=s.L[t];m=[new.get((min(p,q),max(p,q))) for p,q in ((a,b),(b,c),(c,a))];k=sum(v is not None for v in m)
   if k==0:T.append((a,b,c));L.append(l);continue
   if k==3:T+=[(a,m[0],m[2]),(m[0],b,m[1]),(m[2],m[1],c),(m[0],m[1],m[2])];L+=[l]*4;continue
   if k==1:
    while m[0] is None:a,b,c=b,c,a;m=m[1:]+m[:1]
    T+=[(a,m[0],c),(m[0],b,c)];L+=[l]*2;continue
   while m[1] is not None:a,b,c=b,c,a;m=m[1:]+m[:1]
   # a is the corner between both cut edges
   x,y=m[0],m[2];T.append((a,x,y));d1=np.linalg.norm(s.P[x]-s.P[c]);d2=np.linalg.norm(s.P[b]-s.P[y]);T+=[(x,b,c),(x,c,y)] if d1<d2 else [(x,b,y),(b,c,y)];L+=[l]*3
  s.T=np.concatenate([s.T[keep],np.array(T,int).reshape(-1,3)]);s.L=np.concatenate([s.L[keep],np.array(L,int)])
 def live(s,within):
  return np.ones(len(s.T),bool) if within is None else np.isin(s.L,[s.names.index(n) for n in within if n in s.names])
 def refine(s,f,size,within=None,band=.6,rounds=9,tol=.0012,least=.012):
  # First to `size` near the line, then only where a straight cut across a triangle would miss the line by more than `tol`.
  for turn in range(rounds):
   sel=s.live(within);E=s.edges(sel);d=np.linalg.norm(s.P[E[:,0]]-s.P[E[:,1]],axis=1);v=f(s.P);a,b=v[E[:,0]],v[E[:,1]]
   m=(d>size)&((a*b<0)|(np.minimum(abs(a),abs(b))<band*size))
   T=s.T[sel];w=v[T];x=T[(w.min(1)<0)&(w.max(1)>0)]
   if len(x):
    R=[];H=[]
    for i,j in ((0,1),(1,2),(2,0)):
     p,q=s.P[x[:,i]],s.P[x[:,j]];vp,vq=v[x[:,i]],v[x[:,j]];on=vp*vq<0;lo=np.zeros(len(x));hi=np.ones(len(x))
     for _ in range(9):
      t=(lo+hi)/2;k=f(p+(q-p)*t[:,None])*vp>0;lo=np.where(k,t,lo);hi=np.where(k,hi,t)
     R.append(p+(q-p)*((lo+hi)/2)[:,None]);H.append(on)
    R=np.stack(R,1);H=np.stack(H,1);two=H.sum(1)==2;mid=(R*H[:,:,None]).sum(1)/np.maximum(H.sum(1),1)[:,None];err=np.where(two,abs(f(mid)),0);bad=x[err>tol]
    if len(bad):
     e=np.stack([bad[:,[0,1]],bad[:,[1,2]],bad[:,[2,0]]],1);L=np.linalg.norm(s.P[e[:,:,0]]-s.P[e[:,:,1]],axis=2);k=L.argmax(1);ok=L.max(1)>least;q=np.sort(e[np.arange(len(bad)),k][ok],1);tag={(int(a),int(b)) for a,b in q};m|=np.array([(int(a),int(b)) in tag for a,b in E])
   if not m.any():return
   s.split(E[m],s.near(s.P[E[m]].mean(1))[0])
 def cut(s,f,to,within=None,size=None,snap=.28):
  # Everything where f is negative, within the named parts, becomes the part `to`.
  if size:s.refine(f,size,within)
  sel=s.live(within);V=np.unique(s.T[sel]);v=f(s.P)
  E=s.edges();el=np.linalg.norm(s.P[E[:,0]]-s.P[E[:,1]],axis=1);short=np.full(len(s.P),9.);np.minimum.at(short,E[:,0],el);np.minimum.at(short,E[:,1],el)
  # Corners of triangles close to the line move on to it, unless another line already holds them.
  held=np.zeros(len(s.P),bool);lab={}
  order=np.argsort(s.T.ravel());flat=s.T.ravel()[order];labs=np.repeat(s.L,3)[order];first=np.r_[True,flat[1:]!=flat[:-1]];start=np.nonzero(first)[0];mn=np.minimum.reduceat(labs,start);mx=np.maximum.reduceat(labs,start);held[flat[start]]=mn!=mx
  go=V[(abs(v[V])<snap*short[V])&~held[V]&(abs(v[V])>1e-6)]
  if len(go):
   P=s.P[go];e=1e-4;G=np.stack([(f(P+np.eye(3)[k]*e)-f(P-np.eye(3)[k]*e))/(2*e) for k in range(3)],1);_,N=s.near(P);G-=(G*N).sum(1,keepdims=True)*N;g2=(G*G).sum(1);ok=g2>.09;step=-(v[go]/np.maximum(g2,1e-9))[:,None]*G;ok&=np.linalg.norm(step,axis=1)<.45*short[go]
   if ok.any():s.P[go[ok]]=s.near(P[ok]+step[ok])[0]
   v=f(s.P);done=go[ok];v[done]=np.where(abs(v[done])<1e-3,0,v[done])
  v=np.where(abs(v)<1e-5,0,v);E=s.edges(sel);a,b=v[E[:,0]],v[E[:,1]];m=a*b<0;E=E[m]
  if len(E):
   A,B=s.P[E[:,0]],s.P[E[:,1]];lo=np.zeros(len(E));hi=np.ones(len(E));sa=np.sign(v[E[:,0]])
   for _ in range(16):
    t=(lo+hi)/2;q=np.sign(f(A+(B-A)*t[:,None]))==sa;lo=np.where(q,t,lo);hi=np.where(q,hi,t)
   n=len(s.P);old=s.live(within);tag=s.names.index('paint');s.split(E,s.near(A+(B-A)*((lo+hi)/2)[:,None])[0]);v=np.r_[v,np.zeros(len(E))]
  sel=s.live(within);w=v[s.T];big=np.take_along_axis(w,abs(w).argmax(1)[:,None],1)[:,0];flat0=(w==0).all(1)
  if flat0.any():big[flat0]=f(s.P[s.T[flat0]].mean(1))
  s.L[sel&(big<0)]=s.name(to)
 def drop(s,n):
  k=s.L!=s.names.index(n);s.T=s.T[k];s.L=s.L[k]
 def part(s,n):
  return s.T[s.L==s.names.index(n)] if n in s.names else np.zeros((0,3),int)

# Takes out corners that the eye would not miss: none moves the skin by more than `tol`, a cut line by more than `line`,
# or leaves more than `turn` degrees between the directions at both ends of an edge.
def thin(S,tol=.0012,line=.0005,turn=11,longest=.3,fine=lambda p:1):
 if LOW:tol=max(tol*5,.011);line=max(line*5,.008);turn=max(turn*3,26);longest=1.2
 from math import sqrt,acos
 P=[tuple(p) for p in S.near(S.P)[0]];N=[tuple(n) for n in S.near(S.P)[1]];T=[list(map(int,t)) for t in S.T];L=S.L.tolist();of={}
 for i,t in enumerate(T):
  for v in t:of.setdefault(v,set()).add(i)
 sub=lambda a,b:(a[0]-b[0],a[1]-b[1],a[2]-b[2]);dot=lambda a,b:a[0]*b[0]+a[1]*b[1]+a[2]*b[2];cross=lambda a,b:(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);ln=lambda a:sqrt(dot(a,a));cmax=math.cos(math.radians(turn));close=math.cos(math.radians(max(turn,15)))
 def rim(v):
  # neighbours of v along cut lines or the open edge
  c={}
  for i in of[v]:
   t=T[i]
   for w in t:
    if w!=v:c.setdefault(w,[]).append(L[i])
  return [w for w,l in c.items() if len(l)==1 or l[0]!=l[1]],list(c)
 gone=0
 for _ in range(9):
  before=gone;order=sorted(of,key=lambda v:len(of[v]))
  for v in order:
   if v not in of or not of[v]:continue
   edge,near=rim(v);k=fine(P[v])
   if len(edge) not in (0,2):continue
   best=None
   for u in (edge if edge else near):
    if edge:
     w=edge[0] if u==edge[1] else edge[1];d=sub(P[w],P[u]);l=ln(d)
     if l<1e-6 or ln(cross(sub(P[v],P[u]),d))/l>line*k or dot(sub(P[v],P[u]),d)<0 or dot(sub(P[v],P[w]),d)>0:continue
    ok=True;cost=0;seen=set()
    for i in of[v]:
     t=T[i]
     if u in t:continue
     q=[u if x==v else x for x in t];a,b,c=(P[x] for x in q);n=cross(sub(b,a),sub(c,a));A=ln(n)
     if A<1e-9 or dot(n,N[t[0]])/A<.6:ok=False;break
     e=max(ln(sub(a,b)),ln(sub(b,c)),ln(sub(c,a)))
     if A/e<.0035:
      a,b,c=(P[x] for x in t);o=ln(cross(sub(b,a),sub(c,a)))/max(ln(sub(a,b)),ln(sub(b,c)),ln(sub(c,a)))
      if A/e<min(.0035,o) or A/e<.0006:ok=False;break
     for x in q:
      if x==u or x in seen:continue
      seen.add(x);dd=ln(sub(P[x],P[u]));co=min(1,dot(N[x],N[u]))
      if dd>longest or co<(cmax if dd>.045 else close) or dd*acos(co)/8>tol*k:ok=False;break
      cost=max(cost,dd)
     if not ok:break
    if ok and seen|{u}<=set(near)|{u}:
     # the neighbours both share must be just those of the edge, or the skin would fold
     _,nu=rim(u);both=set(nu)&set(near);faces=sum(u in T[i] for i in of[v])
     if len(both)!=faces:continue
     if best is None or cost<best[0]:best=(cost,u)
   if best:
    u=best[1]
    for i in list(of[v]):
     if u in T[i]:
      for x in T[i]:of[x].discard(i)
      T[i]=None
     else:T[i]=[u if x==v else x for x in T[i]];of[u].add(i)
    del of[v];gone+=1
  if gone-before<12:break
 print('took out',gone,'of',len(P));k=[i for i,t in enumerate(T) if t];S.P=np.array(P);S.T=np.array([T[i] for i in k]);S.L=np.array([L[i] for i in k])

# ------------------------------------------------------------ collecting the finished pieces
class Model:
 def __init__(s):s.g={k:[] for k in ('body','glass','wheel','shade')}
 def add(s,P,N,T,mat,group='body',open=None):
  P=np.asarray(P,float).reshape(-1,3);T=np.asarray(T,int).reshape(-1,3)
  if not len(T):return
  s.g[group].append((P,unit(np.asarray(N,float).reshape(-1,3)),T,mat,open))
 # A grid of points, rows by columns. Normals are worked out from it.
 def grid(s,G,mat,group='body',closeU=False,closeV=False,flip=False,sharp=False,both=False,whole=False):
  G=np.asarray(G,float)
  if LOW and not whole:
   if np.ptp(G.reshape(-1,3),axis=0).max()<.05:return
   n,m=G.shape[:2]
   if not closeV and n>4:G=G[np.unique(np.round(np.linspace(0,n-1,max(3,math.ceil(n/3)+1))).astype(int))]
   if closeV and n>12:G=G[::math.ceil(n/12)]
   if closeU and m>8:G=G[:,::math.ceil(m/8)] if m%math.ceil(m/8)==0 else G[:,np.round(np.arange(8)/8*m).astype(int)]
   if not closeU and m>5:G=G[:,np.unique(np.round(np.linspace(0,m-1,math.ceil(m/3)+1)).astype(int))]
  n,m=G.shape[:2];T=[]
  for j in range(n if closeV else n-1):
   for i in range(m if closeU else m-1):
    a,b,c,d=j*m+i,j*m+(i+1)%m,((j+1)%n)*m+(i+1)%m,((j+1)%n)*m+i;T+=[(a,b,c),(a,c,d)]
  T=np.array(T);P=G.reshape(-1,3)
  if flip:T=T[:,::-1]
  N=normals(P,T);s.add(P,N,T,mat,group)
  if both:s.add(P,-N,T[:,::-1],mat,group)
 def tube(s,path,r,mat,seg=8,group='body',caps=True,up=(0,1,0),closed=False):
  # r is one radius, a pair (flat tube), or a list with one of either for every point
  if LOW:
   v=max(max(x) if np.ndim(x) else x for x in (r if isinstance(r,list) else [r]));q=np.asarray(path,float);long=np.linalg.norm(np.diff(q,axis=0),axis=1).sum()
   if v<.0042 or v*long<.0012:return
   seg=3 if v<.012 else 4 if v<.03 else 6
  path=np.asarray(path,float);n=len(path);R=np.array([[v,v] if np.ndim(v)==0 else list(v) for v in (r if isinstance(r,list) else [r]*n)],float)
  rows=[];u0=np.array(up,float)
  for i in range(n):
   t=unit(path[(i+1)%n]-path[i-1]) if closed or 0<i<n-1 else unit(path[min(i+1,n-1)]-path[max(i-1,0)]);a=np.cross(u0,t)
   if np.linalg.norm(a)<1e-4:a=np.cross(np.array([0,0,1.]),t)
   a=unit(a);b=np.cross(t,a);rows.append([path[i]+a*math.cos(g)*R[i,0]+b*math.sin(g)*R[i,1] for g in np.arange(seg)/seg*2*pi])
  s.grid(rows,mat,group,closeU=True,closeV=closed)
  if caps and not closed:
   for i,f in ((0,True),(n-1,False)):
    t=unit(path[1]-path[0])*-1 if i==0 else unit(path[-1]-path[-2]);ring=np.array(rows[i]);P=np.vstack([ring,path[i]]);T=[(k,(k+1)%seg,seg) for k in range(seg)];T=[x[::-1] for x in T] if f else T;s.add(P,np.tile(t,(seg+1,1)),T,mat,group)
 # Turns a profile of [radius, along] round an axis. Sharp corners in the profile are given as repeated points.
 def lathe(s,prof,at,axis,mat,seg=32,group='body',a0=0,arc=2*pi,flip=False):
  prof=np.asarray(prof,float);full=abs(arc-2*pi)<1e-6
  if LOW:
   if prof[:,0].max()<.024:return
   seg=max(4,min(12,round(seg*.36)))
   if len(prof)>6:prof=prof[np.unique(np.round(np.linspace(0,len(prof)-1,6)).astype(int))]
  g=a0+np.arange(seg if full else seg+1)/seg*arc;c,q=np.cos(g),np.sin(g);runs=[];start=0
  for i in range(1,len(prof)+1):
   if i==len(prof) or np.allclose(prof[i],prof[i-1]):
    if i-start>1:runs.append(prof[start:i])
    start=i
  for run in runs:
   G=[]
   for r,l in run:
    o={'x':np.stack([np.full_like(c,l),q*r,c*r],1),'y':np.stack([c*r,np.full_like(c,l),q*r],1),'z':np.stack([c*r,q*r,np.full_like(c,l)],1)}[axis];G.append(o+np.array(at,float))
   s.grid(G,mat,group,closeU=full,flip=flip,whole=True)
 # A box with rounded edges. turn is a 3 by 3 matrix, taper scales the top.
 def box(s,at,half,mat,r=.01,seg=2,group='body',turn=None,shape=None):
  h=np.array(half,float)
  if LOW:
   if h.max()<.030 or np.sort(h)[1]<.006:return
   seg=0
  r=min(r,h.min()*.98) if seg else 0;P=[];N=[];T=[]
  # each side: a grid that runs over its rounded rim up to 45 degrees
  for ax in range(3):
   for sg in (-1,1):
    u,v=(ax+1)%3,(ax+2)%3;cu=[(-1,0),(1,0)] if not seg else [(-1,t) for t in np.linspace(-45,0,max(1,seg//2+seg%2)+1)]+[(1,t) for t in np.linspace(0,45,max(1,seg//2+seg%2)+1)];m=len(cu);b=sum(len(x) for x in P)
    G=[];H=[]
    for (sv,tv) in cu:
     for (su,tu) in cu:
      d=np.zeros(3);d[ax]=sg;d[u]=math.tan(math.radians(tu));d[v]=math.tan(math.radians(tv));d=unit(d);c=np.zeros(3);c[ax]=sg*(h[ax]-r);c[u]=su*(h[u]-r);c[v]=sv*(h[v]-r);G.append(c+d*r);H.append(d)
    P.append(G);N.append(H)
    for j in range(m-1):
     for i in range(m-1):
      a=b+j*m+i;q=[(a,a+1,a+m+1),(a,a+m+1,a+m)];T+=q if sg>0 else [x[::-1] for x in q]
  P=np.array([p for x in P for p in x]);N=np.array([p for x in N for p in x])
  if shape is not None:P=shape(P);N=normals(P,np.array(T),weld=True)
  if turn is not None:turn=np.array(turn);P=P@turn.T;N=N@turn.T
  s.add(P+np.array(at,float),N,T,mat,group)
def normals(P,T,weld=False):
 P=np.asarray(P,float);T=np.asarray(T,int);a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]];F=np.cross(b-a,c-a);N=np.zeros_like(P)
 for k in range(3):np.add.at(N,T[:,k],F)
 if weld:
  key=np.round(P*2e4).astype(int);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();M=np.zeros((inv.max()+1,3));np.add.at(M,inv,N);N=M[inv]
 return unit(N)
def rot(axis,deg):
 a=math.radians(deg);c,s=math.cos(a),math.sin(a);return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[axis])
def smooth(points,n=4,closed=False):
 p=np.asarray(points,float);m=len(p);out=[];at=(lambda i:p[i%m]) if closed else (lambda i:p[min(max(i,0),m-1)])
 for i in range(m if closed else m-1):
  a,b,c,d=at(i-1),at(i),at(i+1),at(i+2)
  for k in range(n):t=k/n;out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
 if not closed:out.append(p[-1])
 return np.array(out)
# Takes the named part out of the skin as a pressed panel: its edge is rolled over and goes down into the gap.
# gap: half the gap's width, roll: radius of the edge, deep: how far down, lift: how far the whole panel stands off the skin.
def panel(M,S,name,mat,gap=.002,roll=.003,deep=.016,lift=0,group='body',wall='gap',floor=False,each=None,bend=None):
 T=S.part(name)
 if not len(T):print('no part',name);return
 if LOW:
  gap=roll=lift=0;deep=-1;each=None
  if group=='glass' and mat in ('redlens','amberlens','whitelens'):group='body';mat={'redlens':'brake','amberlens':'amber','whitelens':'bowl'}[mat]
 V,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);P,N=S.near(S.P[V])
 if bend is not None:P,N=bend(P,N)
 E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);have={(int(a),int(b)) for a,b in E};B=[(a,b) for a,b in have if (b,a) not in have]
 # inward direction at every corner of the rim
 W=np.zeros_like(P);cnt=np.zeros(len(P));nb={}
 for a,b in B:
  t=unit(P[b]-P[a]);i=np.cross(unit(N[a]+N[b]),t)
  for v in (a,b):nb.setdefault(v,[]).append(i)
 rim={}
 for v,l in nb.items():
  total=sum(l);m=unit(total);k=1/max(.6,float(np.mean([m@i for i in l]))) if np.linalg.norm(total)>.5*len(l) else 0;rim[v]=(m,k)
 Q=P+N*lift;g=(lambda p:gap) if each is None else each
 for v,(m,k) in rim.items():Q[v]=P[v]+N[v]*lift+m*k*(g(P[v])+roll)
 M.add(Q,N,T,mat,group)
 if group=='glass' or not B or LOW:return
 idx={};R0,N0=[],[];R1,N1=[],[];R2=[];R3=[];C=[]
 for v,(m,k) in rim.items():
  idx[v]=len(R0);w=g(P[v]);R0.append(Q[v]);N0.append(N[v]);e=P[v]+m*k*w+N[v]*(lift-roll*.9);R1.append(e);N1.append(unit(-m*.9+N[v]*.35));f=P[v]+m*k*w+N[v]*(lift-deep);R2.append(f);R3.append(P[v]-m*k*w*1.1+N[v]*(lift-deep));C.append(-m)
 n=len(R0);t1=[];t2=[];t3=[]
 for a,b in B:
  i,j=idx[a],idx[b];t1+=[(i,i+n,j),(j,i+n,j+n)];t2+=[(i,i+n,j),(j,i+n,j+n)];t3+=[(i+n,i+2*n,j+n),(j+n,i+2*n,j+2*n)]
 M.add(np.array(R0+R1),np.array(N0+N1),t1,mat,group)
 if deep>roll:
  M.add(np.array(R1+R2),np.array(C+C),t2,wall,group)
  if floor:M.add(np.array(R2+R3),np.array(N0+N0),np.array(t3)-n,wall,group)

# ------------------------------------------------------------ how much of the sky every point can see
def bake(M,wheels,rays=40,reach=1.1,skip=('glass',)):
 tri=[];pts=[];n=0
 for g in ('body','wheel'):
  for P,N,T,mat,_ in M.g[g]:
   for off in (wheels if g=='wheel' else [None]):
    Q=P if off is None else place(P,off);pts.append(Q);tri.append(T+n);n+=len(Q)
 pts.append(np.array([[-9,0,-9],[9,0,-9],[9,0,9],[-9,0,9.]]));tri.append(np.array([[0,2,1],[0,3,2]])+n)
 tree=BVHTree.FromPolygons(np.concatenate(pts).tolist(),np.concatenate(tri).tolist());rng=np.random.default_rng(4);k=np.arange(rays)+.5;r=np.sqrt(k/rays);a=k*2.39996323;D=np.stack([r*np.cos(a),r*np.sin(a),np.sqrt(1-k/rays)],1)
 for g in ('body','wheel'):
  for i,(P,N,T,mat,o) in enumerate(M.g[g]):
   if o is not None:continue
   Q=P if g=='body' else place(P,wheels[0]);O=np.zeros(len(P));key={}
   for v in range(len(P)):
    nn=N[v];kk=tuple(np.round(np.r_[Q[v]*500,nn*6]).astype(int))
    if kk in key:O[v]=key[kk];continue
    t=unit(np.cross(nn,[0,1,0] if abs(nn[1])<.9 else [1,0,0]));b=np.cross(nn,t);o_=Vector(Q[v]+nn*.004);s=0
    for d in D:
     w=t*d[0]+b*d[1]+nn*d[2];hit=tree.ray_cast(o_,Vector(w),reach)
     s+=1 if hit[0] is None else min(1,hit[3]/reach)**1.5*.8
    O[v]=key[kk]=s/rays
   M.g[g][i]=(P,N,T,mat,O)
# The shade the vehicle leaves on the road under it, as a small picture seen from above.
def under(M,wheels,w=1.5,l=3,nx=48,nz=96,rays=64):
 tri=[];pts=[];n=0
 for g in ('body','wheel'):
  for P,N,T,mat,_ in M.g[g]:
   for off in (wheels if g=='wheel' else [None]):Q=P if off is None else place(P,off);pts.append(Q);tri.append(T+n);n+=len(Q)
 tree=BVHTree.FromPolygons(np.concatenate(pts).tolist(),np.concatenate(tri).tolist());k=np.arange(rays)+.5;r=np.sqrt(k/rays);a=k*2.39996323;D=[Vector(d) for d in np.stack([r*np.cos(a),np.sqrt(1-k/rays),r*np.sin(a)],1)];out=np.zeros((nz,nx))
 for j in range(nz):
  for i in range(nx):
   o=Vector(((i+.5)/nx*2*w-w,.004,(j+.5)/nz*2*l-l));out[j,i]=sum(tree.ray_cast(o,d,3)[0] is not None for d in D)/rays
 return out
def place(P,o):
 x,y,z,turned=o;f=-1 if turned else 1;return P*np.array([f,1,f])+np.array([x,y,z])

# ------------------------------------------------------------ the packed file
def octa(N):
 N=N/np.abs(N).sum(1,keepdims=True);x,z=N[:,0].copy(),N[:,2].copy();m=N[:,1]<0;s=lambda v:np.where(v>=0,1,-1);a,b=(1-abs(z))*s(x),(1-abs(x))*s(z);x[m]=a[m];z[m]=b[m];return np.round(np.stack([x,z],1)*32767).astype('<i2')
def save(M,path,meta):
 blob=b'';head={'parts':{},**meta};total=0
 for g,L in M.g.items():
  if not L:continue
  P=np.concatenate([p[0] for p in L]);N=np.concatenate([p[1] for p in L]);off=np.cumsum([0]+[len(p[0]) for p in L]);T=np.concatenate([p[2]+off[i] for i,p in enumerate(L)])
  tint=np.zeros((len(P),4));fin=np.zeros((len(P),4))
  for i,(p,_,_,mat,o) in enumerate(L):
   m=MAT[mat];q=slice(off[i],off[i+1]);tint[q,:3]=np.sqrt(m['tint']);tint[q,3]=m['alpha'] if g=='glass' else m['paint'];fin[q,0]=m['rough'];fin[q,1]=m['metal'];fin[q,2]=m['code']/15;fin[q,3]=1 if o is None else o
  # weld what is the same, then put corners in the order they are used
  ip=np.round(P*10000).astype('<i4');io=octa(N);it=np.round(np.clip(tint,0,1)*255).astype('u1');jf=np.round(np.clip(fin,0,1)*255).astype('u1')
  key=np.concatenate([ip,io//40,it,jf[:,:3]],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);T=inv.ravel()[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
  seen=np.full(len(first),-1);order=[];flat=T.ravel()
  _,fi=np.unique(flat,return_index=True);use=flat[np.sort(fi)];seen[use]=np.arange(len(use));T=seen[T];k=first[use]
  ip,io,it,jf=ip[k].astype('<i2'),io[k],it[k],jf[k];n=len(k);assert n<65536,(g,n)
  d=lambda a:np.diff(a,axis=0,prepend=np.zeros((1,a.shape[1]),a.dtype)).astype(a.dtype)
  planes=lambda a:a.T.reshape(-1).view('u1').reshape(-1,2).T.tobytes() if a.dtype.itemsize==2 else a.T.tobytes()
  ix=T.ravel().astype('<u2');di=(np.diff(ix.astype(int),prepend=0)&0xffff).astype('<u2').astype('<i2').astype(int);di=((di<<1)^(di>>15))&0xffff
  raw=planes(d(ip))+planes(d(io))+d(it).T.tobytes()+d(jf).T.tobytes()+di.astype('<u2').view('u1').reshape(-1,2).T.tobytes();head['parts'][g]=[len(blob),n,len(ix)];blob+=raw;total+=len(ix)//3;print(f'{g}: {n} corners, {len(ix)//3} triangles')
 h=json.dumps(head).encode();h+=b' '*(-len(h)%4);out=gzip.compress(struct.pack('<I',len(h))+h+blob,9,mtime=0);open(path,'wb').write(out);print('saved',path,round(len(out)/1024),'KB')
