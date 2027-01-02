# The player's vehicles of the photo look as the pictures of the selection screen show them: the same build as cars-blender.py, cut much
# finer, with real blocks on the tyres and nobody in them. Run by garage.mjs; nothing here reaches the game.
# usage: blender -b --disable-autoexec -P photo/garage-models.py -- suv|hatch|bike|tuk <file to write>
import sys,os,json,struct
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));WHAT,FILE=sys.argv[sys.argv.index('--')+1:][:2]
def text(f):return open(os.path.join(HERE,f),encoding='utf8').read()
def once(s,a,b):
 assert s.count(a)==1,(s.count(a),a);return s.replace(a,b)
start=text('cars-blender.py');exec(start[:start.index("exec(open(os.path.join(HERE,'cars-'+WHAT")])
Plain,coarse=Model,dict(grid=Model.grid,box=Model.box)

# ------------------------------------------------------------ rows of points, filled in
def spread(G,crisp=False):
 # Where to put more rows, and the rows: curved where neighbours meet gently, straight with a narrow edge where they do not.
 n=len(G);D=np.diff(G,axis=0);L=np.linalg.norm(D,axis=2);d=D/np.maximum(L,1e-9)[:,:,None];long=L.max(1)
 turn=np.ones((n,G.shape[1]));turn[1:-1]=np.where((L[:-1]>1e-7)&(L[1:]>1e-7),(d[:-1]*d[1:]).sum(2),1);bend=np.degrees(np.arccos(np.clip(turn,-1,1)));t=np.clip((bend-(12 if crisp else 44))/(8 if crisp else 20),0,1);hard=t*t*(3-2*t);corner=hard>.5
 before=np.concatenate([d[:1],d]);after=np.concatenate([d,d[-1:]]);a=np.concatenate([L[:1],L])[:,:,None];b=np.concatenate([L,L[-1:]])[:,:,None];soft=(before*b+after*a)/np.maximum(a+b,1e-9);c=hard[:,:,None]
 leave=soft+(after-soft)*c;arrive=soft+(before-soft)*c;out=[G[:1]];at=[0.]
 for i in range(n-1):
  if long[i]<1e-7:out.append(G[i+1:i+2]);at.append(i+1.);continue
  most=max(np.where(corner[i],0,bend[i]).max(),np.where(corner[i+1],0,bend[i+1]).max());k=int(np.clip(math.ceil(most/4),1,max(1,min(12,long[i]/.0015))));t=set(np.arange(1,k+1)/k);e=min(.0016/long[i],.3)
  if corner[i].any():t.add(e)
  if corner[i+1].any():t.add(1-e)
  t=np.array(sorted(t))[:,None,None];l=L[i][None,:,None];h=t*t*(3-2*t);out.append(G[i]*(1-h)+G[i+1]*h+leave[i]*l*(t**3-2*t*t+t)+arrive[i+1]*l*(t**3-t*t));at+=list(i+t[:,0,0])
 return np.concatenate(out),np.array(at)
def round_(G):
 # The same for rings: the row goes on past its ends.
 n=len(G);W=np.concatenate([G[-3:],G,G[:4]]);R,at=spread(W);k=(at>=3-1e-9)&(at<3+n-1e-9);return R[k]
turned_=lambda G:np.swapaxes(G,0,1)
class Model(Plain):
 busy=False
 def add(s,P,N,T,mat,group='body',open=None):
  if group!='shade':Plain.add(s,P,N,T,mat,group,open)
 def grid(s,G,mat,group='body',closeU=False,closeV=False,flip=False,sharp=False,both=False,whole=False):
  # (Two sides of one sheet are one sheet here: light is followed through either.)
  G=np.asarray(G,float);both=False
  if group=='shade':return
  if not s.busy:G=(round_ if closeV else lambda g:spread(g)[0])(G);G=turned_((round_ if closeU else lambda g:spread(g,group=='wheel' and mat in ('rim','rimdark','cover'))[0])(turned_(G)))
  coarse['grid'](s,G,mat,group,closeU,closeV,flip,sharp,both,whole)
 def tube(s,path,r,mat,seg=8,group='body',caps=True,up=(0,1,0),closed=False):
  if group=='shade':return
  path=np.asarray(path,float);n=len(path);R=np.array([[v,v] if np.ndim(v)==0 else list(v) for v in (r if isinstance(r,list) else [r]*n)],float)
  if closed:W=np.concatenate([path[-3:],path,path[:4]]);q=np.concatenate([R[-3:],R,R[:4]]);P,at=spread(W[:,None]);k=(at>=3-1e-9)&(at<3+n-1e-9);P,at=P[k],at[k]
  else:P,at=spread(path[:,None]);q=R
  R=np.stack([np.interp(at,np.arange(len(q)),q[:,e]) for e in (0,1)],1);P=P[:,0];m=len(P);k=int(np.clip(2*pi*R.max()/.0022,14,56));flat=(abs(R[:,0]-R[:,1])>1e-5).any();rows=[];a=None
  for i in range(m):
   # Each ring is carried over from the one before, so that a bend does not wring the tube. A flat one keeps its lying side.
   t=unit(P[(i+1)%m]-P[i-1]) if closed or 0<i<m-1 else unit(P[min(i+1,m-1)]-P[max(i-1,0)]);w=np.cross(np.array(up,float),t)
   if a is None or flat and np.linalg.norm(w)>.12:
    if np.linalg.norm(w)<1e-3:w=np.cross(np.array([0,0,1.]),t)
    a=w if a is None or w@a>=0 else -w
   a=unit(a-t*(a@t));b=np.cross(t,a);g=(np.arange(k)/k*2*pi)[:,None];rows.append(P[i]+a*np.cos(g)*R[i,0]+b*np.sin(g)*R[i,1])
  if closed and not flat:
   # Where a round one closes, the last ring has to meet the first.
   w=rows[0]-P[0];d=np.argmin([np.linalg.norm(np.roll(rows[-1]-P[-1],-j,0)-w) for j in range(k)]);rows=[P[i]+np.roll(r-P[i],-round(d*i/(m-1)) if d<=k/2 else round((k-d)*i/(m-1)),0) for i,r in enumerate(rows)]
  s.busy=True;s.grid(rows,mat,group,closeU=True,closeV=closed);s.busy=False
  if caps and not closed:
   for i,j,f in ((0,1,True),(-1,-2,False)):t=unit(P[i]-P[j]);T=[(q,(q+1)%k,k) for q in range(k)];s.add(np.vstack([rows[i],P[i]]),np.tile(t,(k+1,1)),[x[::-1] for x in T] if f else T,mat,group)
 def lathe(s,prof,at,axis,mat,seg=32,group='body',a0=0,arc=2*pi,flip=False):
  if group=='shade':return
  if mat=='tyre':return tread(s,np.asarray(prof,float),seg,group)
  prof=np.asarray(prof,float);runs=[];i=0
  for j in range(1,len(prof)+1):
   if j==len(prof) or np.allclose(prof[j],prof[j-1]):runs.append(spread(prof[i:j][:,None])[0][:,0] if j-i>1 else prof[i:j]);i=j
  s.busy=True
  try:Plain.lathe(s,np.concatenate(runs),at,axis,mat,int(np.clip(2*pi*prof[:,0].max()/.0035,20,192)),group,a0,arc,flip)
  finally:s.busy=False
 def box(s,at,half,mat,r=.01,seg=2,group='body',turn=None,shape=None):
  if group!='shade':s.busy=True;Plain.box(s,at,half,mat,r if seg else min(.0015,min(half)*.3),8 if r>.006 else 4,group,turn,shape);s.busy=False
# The tread the game paints on, cut for real: the same blocks and grooves, and the two ribs on each side wall.
def tread(M,prof,seg,group):
 R=prof[:,0].max();half=abs(prof[:,1]).max()/1.06;rim=prof[:,0].min();P=spread(prof[:,None])[0][:,0];long=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];f=np.linspace(0,long[-1],int(long[-1]/.0016));P=np.stack([np.interp(f,long,P[:,k]) for k in (0,1)],1)
 step=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1));n=11*6*12 if R>.25 else 11*6*9;g=np.arange(n)/n*2*pi;r,o=P[:,:1],P[:,1:];side=np.abs(o);k=(r-rim)/(R-rim);turns=round(11*2*pi)
 b=(g[None]/2/pi*turns+side*26*np.sign(o))%1;b=np.minimum(b,1-b)*2;z=.35+.65*step(.36*half,.46*half,side);crown=step(R-.020,R-.011,r)
 cut=np.maximum((1-step(.16,.30,b))*z,1-step(.0026,.0046,np.minimum(abs(side-.42*half),side)))*.0055*min(1,R/.3)*crown
 rib=(1-step(.012,.030,abs(k-.16)))+(1-step(.012,.026,abs(k-.86)));r=r-cut;o=o+np.sign(o)*rib*.0011*(1-crown)
 M.busy=True;M.grid([np.stack([np.broadcast_to(o[i],n),np.sin(g)*r[i],np.cos(g)*r[i]],1) for i in range(len(P))],'tyre',group,closeU=True,flip=True);M.busy=False
# The skin: twice as fine, and no corner is taken out again.
class Skin(Skin):
 def __init__(s,verts,faces,crease={},level=2,fine=5):super().__init__(verts,faces,crease,level+1,fine)
 def refine(s,f,size,within=None,band=.6,rounds=9,tol=.0012,least=.012):super().refine(f,size*.4,within,band,rounds+2,.0003,.004)
def thin(S,**_):S.P=S.near(S.P)[0]
blunt=outline
def outline(points,r=0,steps=5):return blunt(points,r,14)
def person(*a,**k):pass

# ------------------------------------------------------------ the file: every triangle on its own
LEAN=(.985,.17)
def finish(M,name,places,meta,**_):
 P,N,A,names=[],[],[],[]
 for g in ('body','wheel','glass'):
  for p,n,T,mat,_o in M.g[g]:
   for o in (places if g=='wheel' else [None]):
    if o is not None:
     f=np.array([-1,1,-1]) if o[3] else 1;q,m=p*f+np.array(o[:3]),n*f
    else:q,m=p,n
    if mat not in names:names.append(mat)
    P.append(q[T.ravel()]);N.append(m[T.ravel()]);A.append(np.full(len(T),names.index(mat)))
 P,N,A=np.concatenate(P),np.concatenate(N),np.concatenate(A)
 if name=='bike': # parked: it leans on its stand
  c,s=LEAN
  for v in (P,N):x,y=v[:,0].copy(),v[:,1].copy();v[:,0]=x*c+y*s;v[:,1]=y*c-x*s
  P[:,1]-=min(0,P[:,1].min())
 F=np.cross(P[1::3]-P[::3],P[2::3]-P[::3]);ok=np.linalg.norm(F,axis=1)>1e-11;k=np.repeat(ok,3);P,N,A=P[k],N[k],A[ok]
 # Pieces that meet gently share their direction there, so that no seam shows in a highlight.
 hard=np.array([MAT[m]['alpha']==0 for m in names])[np.repeat(A,3)];_,to=np.unique(np.c_[np.round(P[hard]*8000).astype(np.int64),np.repeat(A,3)[hard]],axis=0,return_inverse=True);to=to.ravel();Q=unit(N[hard]);S_=np.stack([np.bincount(to,Q[:,e]) for e in range(3)],1);V=unit(S_)[to];Q=np.where((V*Q).sum(1,keepdims=True)>.82,V,Q);N[hard]=Q
 head=json.dumps(dict(triangles=len(A),radius=meta['radius'],front=meta['front'],rear=meta['rear'],stuffs=[dict(name=m,glass=m in {x[3] for x in M.g['glass']},tint=list(MAT[m]['tint']),**{e:float(MAT[m][e]) for e in ('rough','metal','code','paint','alpha')}) for m in names])).encode();head+=b' '*(-len(head)%4)
 with open(FILE,'wb') as f:f.write(struct.pack('<I',len(head))+head+P.astype('<f4').tobytes()+N.astype('<f4').tobytes()+A.astype('<i4').tobytes())
 say(name,len(A),'triangles',P.min(0).round(3),P.max(0).round(3))
body=text('cars-'+WHAT+'.py')
if WHAT in ('suv','hatch'):
 # The doors: their upper line runs on under the windows, their rear edge follows the wheel arch, and their handles get a hollow.
 big=WHAT=='suv';body=once(body,"(X(P)>.6)&(P[:,1]<(1.64 if a=='dlo' else 1.19))" if big else "(X(P)>.44)&(P[:,1]<(1.335 if a=='dlo' else .90))","(X(P)>.6)&(P[:,1]<(1.64 if a=='dlo' else 1.30))" if big else "(X(P)>.44)&(P[:,1]<(1.335 if a=='dlo' else 1.0))")
 body=once(body,"S.cut(away(lambda P:f(P[:,2],P[:,1]),","S.cut(away(lambda P:np.maximum(f(P[:,2],P[:,1]),-9 if a=='dlo' else P[:,1]-"+("1.19-.05*np.clip((.8-P[:,2])/.5,0,1)" if big else ".905-.04*np.clip((.60-P[:,2])/.5,0,1)")+"),")
 body=once(body,"np.radians([2,14,26,38,48])" if big else "np.radians([2,14,26,38,50])","np.radians(np.linspace(2,48,24))")
 if big:body=once(body,"ring=[(-WZ+math.cos(a)*(AR+.05),AY+math.sin(a)*(AR+.05))","ring=[(-WZ+math.cos(a)*(AR+.061),AY+math.sin(a)*(AR+.061))")
 places=((-.23,.985,'doorF'),(-1.03,1.0,'doorR')) if big else ((-.155,.738,'doorF'),(-.845,.750,'doorR'))
 body=once(body,"import copy\n","".join(f"S.cut(away(lambda P:(np.hypot((P[:,2]-({z}))/.0435,(P[:,1]-({y}))/.022)-1)*.022,SI),'cup',['{n}'],size=.03)\n" for z,y,n in places)+"S.drop('cup')\nimport copy\n")
 # The mirrors' shells close in front without a dent.
 body=once(body,"(.012 if math.cos(a)*1<0 else 0)*abs(math.cos(a)),-d+e*0+.018*math.cos(a)*-1","(.012 if math.cos(a)<0 else 0)*abs(math.cos(a))*w/.1,-d-.018*math.cos(a)*w/.1")
 body=once(body,"((0,.03,.02,-.085),(.1,.085,.062,-.078),(.3,.108,.084,-.045)" if big else "((0,.025,.018,-.070),(.1,.066,.048,-.064),(.3,.084,.064,-.037)","((0,.004,.003,-.088),(.1,.070,.052,-.076),(.3,.104,.081,-.045)" if big else "((0,.004,.003,-.072),(.1,.054,.040,-.062),(.3,.081,.062,-.037)")
 body=once(body,"n*(-.0 - .012*(1-k*k)+.0012)","n*(-.017*(1-k**4)+.0008)")
if WHAT=='bike':
 # The side stand, down: from its hinge to the road on the side it leans to.
 body=once(body,"M.tube([(.095,.255,-.10),(.140,.190,-.30)],.008,'enginedark',6);M.box((.143,.184,-.315),(.012,.004,.022),'steel',.003,1)","M.tube([(.085,.262,-.085),(.110,.245,-.095)],.013,'steel',8);M.tube(smooth([(.100,.252,-.09),(.165,.150,-.065),(.232,.052,-.030)],3),[.0105,.0100,.0098,.0095,.0092,.0090,.0088],'enginedark',8);M.box((.240,.043,-.024),(.026,.0035,.020),'steel',.003,1,turn=rot('z',9.8))")
exec(body)
