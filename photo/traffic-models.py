# Builds the other vehicles on the road: docs/photo/traffic.bin. Each comes in four weights: 1 beside the player, 2 and 3 down the
# street, 4 far away. The shapes are the ones in cars-*.py, which make the player's own vehicles, drawn here with far fewer corners: flush panels
# with a dark line for a gap, no small fittings, and plainer wheels. Some are changed into other kinds of vehicle on the way.
# usage: blender -b --disable-autoexec -P photo/traffic-models.py -- [tuk hatch ...] [quick] (the parts come from CARS, or this folder)
import sys,os,math,time,json,struct,gzip,types
HERE=os.path.dirname(os.path.abspath(__file__));CARS=os.environ.get('CARS',HERE);sys.dont_write_bytecode=True
import bpy
import numpy as np
ARG=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];QUICK='quick' in ARG
import tempfile;SHELF=os.environ.get('SHELF') or os.path.join(tempfile.gettempdir(),'traffic-models')
os.makedirs(SHELF,exist_ok=True)
text=lambda n:open(os.path.join(CARS,n),encoding='utf8').read()
HEAD=text('cars-blender.py').split('\nt0=')[0].split("OUT=",1)[1].split('\n',1)[1]
t0=time.time();say=lambda *a:print('   ',round(time.time()-t0,1),*a)
pi=math.pi
# The codes the game knows, from the ones in cars-kit.py. Lamps that only shine behind a lens there are the lens here.
LAMP={1:1,3:3,4:4,5:5,6:6,14:4,15:0,16:7} # 16: the lit board of a bus
SOFT={'skin','shirt','trousers','hair','shoe','canvas'}
AWAY={2:{'mat'},3:{'hem','mirror','reflect','rust','seal','mat','vinyl'},4:{'hem','mirror','reflect','rust','seal','mat','vinyl','cast','liner','plastic','grey','steel','chrome','rubber','gap','roofcloth','cabin','dash','bowl'}}
# Seen only through dark glass or from below, so they may be rough.
ROUGH={'cabin','roofcloth','seat','dash','liner','cast','rust','plastic','steel'}
INSIDE={'cabin','roofcloth','seat','dash','skin','shirt','trousers','hair','scarf','shoe'}

def build(what,level,change=None,edit=(),after=None,wheels=None,fine=None,rider=True,lean=0,narrow=1,sizes=None,name_=''):
 # How far a shape may move: along a skin, along a cut line, and how sharply it may turn.
 tol,line,turn,small,pipe={1:(.007,.004,34,.018,.0065),2:(.014,.007,60,.05,.0085),3:(.028,.015,100,.1,.014),4:(.06,.035,140,.2,.03)}[level]
 kit=text('cars-kit.py') # thinning there spares narrow triangles for the sake of the lacquer, which costs too many here
 for a,b in (('.0035','.0008'),('.0006','.0003'),('/A<.6','/A<%s'%(.55 if level==1 else .35 if level==2 else .1))):
  if a not in kit:raise ValueError('not in cars-kit: '+a)
  kit=kit.replace(a,b)
 e={'__name__':'model'};exec(kit,e)
 def stuff(name,h,rough=.5,metal=0,code='plain',paint=0,alpha=0):
  if name in('shirt','jacket'):h,rough,paint='f4f2ee',.9,.36 # the second colour
  e['MAT'][name]=dict(tint=e['srgb'](h),rough=rough,metal=metal,code=e['CODE'].get(code,0),paint=paint,alpha=alpha,name=name);return name
 e['CODE']['sign']=16;e['stuff']=stuff;bpy.ops.wm.read_factory_settings(use_empty=True);exec(HEAD,e)
 stuff('trim','ffffff',.3,paint=.36);stuff('pane','06080a',.04);stuff('paint','ffffff',.16,paint=1);stuff('gap','060607',.95);stuff('bowl','c6cacd',.25,.35);stuff('rimdark','5d6165',.3,.35);stuff('liner','0b0b0c',.92)
 unit,normals=e['unit'],e['normals'];M=e['Model'];out={}
 def sparse(G,t,closed):
  # Which columns are needed so that none of the others lies further than t from the straight line between its neighbours.
  n=G.shape[1];kept_={0,n-1} if not closed else {0,n//2};H=np.concatenate([G,G[:,:1]],1) if closed else G;stack=[(0,n-1)] if not closed else [(0,n//2),(n//2,n)]
  while stack:
   a,b=stack.pop()
   if b-a<2:continue
   A,B=H[:,a:a+1],H[:,b:b+1];P=H[:,a+1:b];d=B-A;k=np.clip(((P-A)*d).sum(2)/np.maximum((d*d).sum(2),1e-12),0,1);q=np.linalg.norm(P-A-d*k[:,:,None],axis=2).max(0);i=int(q.argmax())
   if q[i]>t:kept_.add(a+1+i);stack+=[(a,a+1+i),(a+1+i,b)]
  kept_=sorted(kept_)
  if closed and len(kept_)<3:kept_=sorted({0,n//3,2*n//3})
  return kept_
 def grid(s,G,mat,group='body',closeU=False,closeV=False,flip=False,sharp=False,both=False,whole=False):
  G=np.asarray(G,float)
  if group in('wheel','shade') or np.ptp(G.reshape(-1,3),0).max()<small:return
  n,m=G.shape[:2];T=[(j*m+i,j*m+(i+1)%m,((j+1)%n)*m+(i+1)%m,((j+1)%n)*m+i) for j in range(n if closeV else n-1) for i in range(m if closeU else m-1)];T=np.array([t for a,b,c,d in T for t in ((a,b,c),(a,c,d))])
  if flip:T=T[:,::-1]
  N=normals(G.reshape(-1,3),T).reshape(G.shape);t=tol*(3 if closed and mat in ROUGH else 1.5 if mat in SOFT else .9);u=sparse(G,t,closeU);v=sparse(G.transpose(1,0,2),t,closeV);G,N=G[v][:,u],N[v][:,u];n,m=G.shape[:2]
  T=[(j*m+i,j*m+(i+1)%m,((j+1)%n)*m+(i+1)%m,((j+1)%n)*m+i) for j in range(n if closeV else n-1) for i in range(m if closeU else m-1)];T=np.array([t for a,b,c,d in T for t in ((a,b,c),(a,c,d))])
  if flip:T=T[:,::-1]
  s.add(G.reshape(-1,3),N.reshape(-1,3),T,mat,group)
  if both:s.add(G.reshape(-1,3),-N.reshape(-1,3),T[:,::-1],mat,group)
 closed=what not in('tuk','bike');tube0,box0,thin0=M.tube,M.box,e['thin']
 def tube(s,path,r,mat,seg=8,group='body',caps=True,up=(0,1,0),closed=False):
  thick=max(np.max(v) for v in (r if isinstance(r,list) else [r]))
  if thick<pipe:return
  if level==4 and thick<.03 and mat in('black','steel','hem','rubber','chrome'):return
  tube0(s,path,r,mat,min(seg,{1:3 if thick<.012 else 4 if thick<.022 else 5 if thick<.04 else 8,2:3 if thick<.03 else 5 if thick<.06 else 6,3:3 if thick<.03 else 5,4:3 if thick<.06 else 5}[level]),group,caps and thick>.02 and level<4,up,closed)
 def box(s,at,half,mat,r=.01,seg=2,group='body',turn=None,shape=None):
  h=max(half)
  if h<small or group=='shade':return
  box0(s,at,half,mat,r,1 if level==1 and min(half)>.03 and h>.14 and r>.012 and not(closed and mat in ROUGH) else 0,group,turn,shape)
 M.grid,M.tube,M.box=grid,tube,box
 # Panels lie flush. Doors, bonnet and tailgate get a dark line round them, and only beside the player.
 KEEP={'doorF','doorR','hood','gate','lid','door','flap'} if level==2 else set()
 JOIN={'doorF':'paint','doorR':'paint','hood':'paint','lid':'paint','gate':'paint','door':'paint','vent':'paint','flap':'paint','flare':'paint','recess':'paint','bumperR':'paint','bumperF':'paint','cladF':'clad','cladR':'clad','dloF':'dlo','dloR':'dlo','lampG':'lampQ'}
 if level==4:JOIN.update(clad='paint',fog='paint',slot='paint',intake='paint',bezel='paint')
 def thin(S,tol_=.0012,line_=.0005,turn_=11,longest=.3,**k):
  if level>1:
   at=np.arange(len(S.names))
   for i,n in enumerate(S.names):
    to=JOIN.get(n)
    if to and n not in KEEP:at[i]=S.name(to)
   S.L=at[S.L] if len(S.L) else S.L
  thin0(S,tol=max(tol,k.get('tol',0)),line=max(line,k.get('line',0)),turn=max(turn,k.get('turn',0)),longest=.6 if level<2 else 1.2,**({'fine':fine} if fine else {}))
 GAPS={'doorF','doorR','hood','gate','lid','door','flap'}
 def panel(M_,S,name,mat,gap=.002,roll=.003,deep=.016,lift=0,group='body',wall='gap',floor=False,each=None,bend=None):
  T=S.part(name)
  if not len(T) or group=='glass' and e['MAT'][mat]['code']==13:return
  V,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);P,N=S.near(S.P[V])
  if bend is not None:P,N=bend(P,N)
  Q=P.copy()
  if level<3 and name in GAPS:
   E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);have={(int(a),int(b)) for a,b in E};nb={}
   for a,b in have:
    if (b,a) in have:continue
    i=np.cross(unit(N[a]+N[b]),unit(P[b]-P[a]))
    for v in (a,b):nb.setdefault(v,[]).append((i,a,b))
   w=.0085 if level<2 else .011;rim={v:unit(sum(i for i,_,_ in l))/max(.6,float(np.mean([unit(sum(i for i,_,_ in l))@i for i,_,_ in l]))) for v,l in nb.items()}
   for v,m in rim.items():Q[v]=P[v]+m*w
   at=sorted(rim);k={v:i for i,v in enumerate(at)};n=len(at);t=[];done=set()
   for l in nb.values():
    for _,a,b in l:
     if (a,b) in done:continue
     done.add((a,b));i,j=k[a],k[b];t+=[(i,j,j+n),(i,j+n,i+n)]
   M_.add(np.array([P[v]-N[v]*.0015-rim[v]*.001 for v in at]+[Q[v]-N[v]*.0015+rim[v]*.001 for v in at]),np.array([N[v] for v in at]*2),t,'gap',group)
  M_.add(Q+N*(lift if group=='glass' else 0),N,T,mat,group)
 e['thin'],e['panel']=thin,panel
 exec(text('cars-parts.py').replace("else 'scarf'","else 'skin'"),e)
 bucket0=e['bucket']
 def bucket(M_,S,names,mat,deep,wall):
  names=[n for n in names if n in S.names and len(S.part(n))]
  if not names:return
  if level==1:bucket0(M_,S,names,mat,min(deep,.03),wall);return
  T=np.concatenate([S.part(n) for n in names]);V,inv=np.unique(T,return_inverse=True);P,N=S.near(S.P[V]);M_.add(P,N,inv.reshape(-1,3),'lens' if mat in('redback',) else 'lit' if mat in('bowl','rimdark') else mat)
 e['bucket']=bucket;stuff('lens','8a0a0c',.12,code='brake');stuff('lit','8b9399',.1,.4)
 def hand(M_,c,a,w,bar,mat,seg=6):
  if level<3:box0(M_,c,(.032,.030,.045),mat,.02,1)
 e['hand']=hand
 def helmet(M_,c,turn=None,shell='paint',scale=1):
  c=np.asarray(c,float);B=lambda k,a0,a1,v0,v1,rows,cols:[[c+np.array([math.cos(u)*math.sin(v)*.128,math.cos(v)*.150+.012,math.sin(u)*math.sin(v)*.155])*k for u in np.linspace(a0,a1,cols)] for v in np.linspace(v0,v1,rows)]
  grid(M_,B(1,0,2*pi,.02,2.25,8,15),shell)
  if level<3:grid(M_,B(1.02,.4,pi-.4,1.12,1.88,4,9),'visor')
 e['helmet']=helmet
 if change:
  person0=e['person']
  def person(M_,hip,neck,hands,feet,**k):M_.sit=(hip,neck,hands,feet,k)
  e['person']=person
 if level>1 and closed or not rider:e['person']=lambda *a,**k:None
 if level>2 and rider and not closed:
  def block(M_,hip,neck,hands,feet,hat=None,**k):
   hip,neck=np.asarray(hip,float),np.asarray(neck,float);tube0(M_,[hip-[0,.05,0],(hip+neck)/2,neck],[(.15,.11),(.17,.12),(.15,.09)],k.get('top','shirt'),5,caps=True);tube0(M_,[neck+[0,.02,.02],neck+[0,.15,.04],neck+[0,.32,.03]],[.06,.10 if hat else .08,.06],hat or 'hair',5,caps=True)
   if level==3: # arms to the bars, legs to the pegs
    for (c,*_),s in zip(hands,(1,-1)):c=np.asarray(c,float);a=neck+[s*.17,-.08,0];tube0(M_,[a,(a+c)/2+[s*.06,-.10,-.02],c],[.055,.048,.035],k.get('top','shirt'),4,caps=False)
   for f,s in zip(feet or (),(1,-1)):f=np.asarray(f,float);h0=hip+[s*.09,0,.03];q=np.asarray(k['knee'],float)*[s,1,1] if k.get('knee') is not None else (h0+f)/2+[s*.03,.16,.16];tube0(M_,[h0,q,f+[0,-.07,0]],[.085,.075,.05],k.get('legs','trousers'),4,caps=False)
  e['person']=block
 def finish(M_,name,places,meta,**k):out.update(M=M_,places=[[float(v) for v in p] for p in places],meta=meta)
 e['finish']=finish;e['say']=say;e['QUICK']=True;e['ARG']=[what]
 e.update(LEVEL=level,B=sizes,WHAT=what);code=(open(os.path.join(HERE,'traffic-box.py'),encoding='utf8').read() if sizes else text('cars-'+what+'.py')).replace('\ndef inside(','\ndef inside_(').replace('inside(','nothing(').replace('inside_(','inside(');e['nothing']=lambda *a,**k:None # the back of a panel is drawn dark instead
 for a,b in edit:
  if a not in code:raise ValueError('not in cars-'+what+': '+a)
  code=code.replace(a,b)
 exec(code,e);m,places,meta=out['M'],out['places'],out['meta']
 places=[[p[0]*narrow,*p[1:]] for p in places]
 if change:
  for g in m.g:
   new=[]
   for P,N,T,mat,o in m.g[g]:Q=change(P);d=1e-4;J=np.stack([(change(P+np.eye(3)[i]*d)-change(P-np.eye(3)[i]*d))/(2*d) for i in range(3)],2);new.append((Q,unit(np.einsum('nij,nj->ni',np.linalg.inv(J).transpose(0,2,1),N)),T,mat,o))
   m.g[g]=new
  if getattr(m,'sit',None) and level==1:
   hip,neck,hands,feet,k=m.sit;f=lambda p:np.asarray(p,float)+(after or {}).get('seat',np.zeros(3));person0(m,f(hip),f(neck),[(change(np.asarray(c,float)[None])[0],a,b) for c,a,b in hands],[f(p) for p in feet] if feet else feet,**k)
 m.g['body']=[b for b in m.g['body'] if b[3] not in AWAY.get(level,()) and not(b[3]=='roofcloth' or b[3]=='cabin' and len(b[2])>90)]
 if level>2 or closed and not sizes:m.g['body']=[(P-[0,0,.055 if name_=='saloon' else .03],*q) if q[2]=='plateR' else (P,*q) for P,*q in m.g['body']] # its hollow is not there, so it would be behind the skin
 # wheels: a tyre, a pressed disc with a few dark slots, and a cap
 R_,rim,half=meta['radius'],meta['rim'],meta['tread']*(.8 if what=='bike' else 1);seg=({1:20,2:14,3:10,4:6} if what=='bike' else {1:16,2:12,3:8,4:6})[level];m.g['wheel']=[];ring=lambda r,x:[[x,math.sin(a)*r,math.cos(a)*r] for a in np.arange(seg)/seg*2*pi]
 def turned(prof,mat):
  G=np.array([ring(r,x) for r,x in prof]);n=len(G);T=np.array([t for j in range(n-1) for i in range(seg) for t in ((j*seg+i,(j+1)*seg+i,(j+1)*seg+(i+1)%seg),(j*seg+i,(j+1)*seg+(i+1)%seg,j*seg+(i+1)%seg))]);m.add(G.reshape(-1,3),normals(G.reshape(-1,3),T),T,mat,'wheel')
 both=places[0][0]==0 or what=='bike';k=half*.95
 turned([(rim,-half*.8),(R_*.97,-half),(R_,-half*.55),(R_,half*.55),(R_*.97,half),(rim,half*.8)] if level==1 else [(rim,-half),(R_,-half),(R_,half),(rim,half)] if level<4 else [(rim*.8,-half),(R_,-half),(R_,half),(rim*.8,half)],'tyre')
 style=wheels or 'steelrim'
 if style=='spokes':
  n,mat=5,'wheelpaint' if 'wheelpaint' in e['MAT'] else 'black'
  if level<4:
   for s in (1,-1):turned([(rim*1.02,s*half*.5),(rim*.9,s*half*.45)][::s],mat)
  for i in range(n):
   A=i/n*2*pi+.3;u,v=np.array([0,math.sin(A),math.cos(A)]),np.array([0,math.cos(A),-math.sin(A)]);w=rim*(.10 if level<3 else .15)
   for s in ((1,-1) if level<3 else (1,)):
    c=np.array([s*half*.35,0,0]);q=[c-v*w*.7,c+v*w*.7,c+u*rim*.97+v*w*1.3,c+u*rim*.97-v*w*1.3];k_=np.cross(q[1]-q[0],q[2]-q[0])[0]*s>0;m.add(q,[[s,0,0]]*4,[(0,1,2),(0,2,3)] if k_ else [(0,2,1),(0,3,2)],mat,'wheel')
  if level<3:turned([(.045,-half*.9),(.045,half*.9)],'chrome')
 for s in () if style=='spokes' else (1,-1) if both else (1,):
  pr=[(rim,half*.8),(rim*.88,half*.6),(rim*.34,half*.9),(.001,half*.95)] if level==1 else [(rim,half*.8),(.001,half*.6)];pr=[(r,x*s) for r,x in pr];turned(pr if s>0 else pr[::-1],style)
  if level==1:
   for i in range(6):
    A=i/6*2*pi;c=lambda r,a:[s*(half*.72+.003+(half*.0)),math.sin(a)*r,math.cos(a)*r];q=[c(rim*.60,A-.13),c(rim*.84,A-.15),c(rim*.84,A+.15),c(rim*.60,A+.13)];t=[(0,1,2),(0,2,3)];n=np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0]))[0]*s;m.add(q,[[s,0,0]]*4,t if n>0 else [x[::-1] for x in t],'gap','wheel')
 if not both:turned([(.001,-half*.3),(rim,-half*.5)],'liner')
 if lean:c,s=math.cos(lean),math.sin(lean);m.lean=np.array([[c,s,0],[-s,c,0],[0,0,1]])
 return m,places,meta,e

def weld(e,L,glass=False):
 # One list of corners from many pieces, each corner once, and no triangle twice.
 if not L:return None
 P=np.concatenate([p[0] for p in L]);N=np.concatenate([p[1] for p in L]);off=np.cumsum([0]+[len(p[0]) for p in L]);T=np.concatenate([np.asarray(p[2])+off[i] for i,p in enumerate(L)]);tint=np.zeros((len(P),4));fin=np.zeros((len(P),4));uv=np.zeros((len(P),2),int);axle=np.zeros(len(P),int)
 for i,(p,_,t,mat,o,*w) in enumerate(L):
  m=e['MAT'][mat];q=slice(off[i],off[i+1]);tint[q,:3]=np.sqrt(m['tint']);tint[q,3]=(.5 if m['alpha']>.5 else 0) if glass else m['paint'];fin[q]=np.stack([np.full(len(p),v) for v in (m['rough'],m['metal'],LAMP.get(m['code'],0)/15,1)],1)
  if o is not None:fin[q,3]=o
  if w:axle[q]=w[0]
  if m['code']==16:x,y=p[:,0],p[:,1];uv[q]=np.stack([(1-(x-x.min())/np.ptp(x)*.984)*65535,(.4375+(y-y.min())/np.ptp(y)*.0625)*65535],1)
  if m['code'] in(7,8): # a plate: its picture, by where each corner lies on it
   x,y=p[:,0],p[:,1];x=(x-x.min())/np.ptp(x);y=(y-y.min())/np.ptp(y);x=x if m['code']==7 else 1-x;uv[q]=np.stack([np.clip((1-x)*.25,.003,.247)*65535,(.9375+np.clip(y,.02,.98)*.0625)*65535],1)
 ip=np.round(P*5000).astype('<i4');n_=np.round(e['unit'](N)*120).astype('<i2');it=np.round(np.clip(tint,0,1)*255).astype('u1');jf=np.round(np.clip(fin,0,1)*255).astype('u1');jo=(jf[:,3:]//12)
 key=np.concatenate([ip,n_//10,it,jf[:,:3],jo,uv,axle[:,None]],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);T=inv.ravel()[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])];_,k=np.unique(np.sort(T,1)*1.,axis=0,return_index=True);T=T[np.sort(k)]
 flat=T.ravel();_,fi=np.unique(flat,return_index=True);use=flat[np.sort(fi)];seen=np.full(len(first),-1);seen[use]=np.arange(len(use));T=seen[T];k=first[use]
 return dict(position=ip[k].astype('<i2'),normal=n_[k].astype('i1'),tint=it[k],finish=jf[k],uv=uv[k].astype('<u2'),axle=axle[k].astype('i1'),index=T.ravel().astype('<u2'))

def model(name,what,**o):
 made={}
 for level in (1,2,3,4):
  m,places,meta,e=build(what,level,name_=name,**o)
  if not QUICK or level==1:
   L=[];e['bake'](m,places,rays=14 if QUICK else 40,reach=.8)
  body=[(P,N,T,mat,a) for P,N,T,mat,a in m.g['body']]
  rolling=[(e['place'](P,p),N*np.array([-1,1,-1] if p[3] else [1,1,1]),T,mat,a,1 if p[2]>0 else -1) for p in places for P,N,T,mat,a in m.g['wheel']]
  if hasattr(m,'lean'):body,rolling=([(b[0]@m.lean.T,b[1]@m.lean.T,*b[2:]) for b in l] for l in (body,rolling))
  glass=[g for g in m.g['glass'] if e['MAT'][g[3]]['code']!=13];opened=what in('tuk','bike')
  dark=[(P,N,T,'pane',a) for P,N,T,mat,a in glass]
  hidden=[b for b in body if b[3] in INSIDE and not opened];shown=[b for b in body if not(b[3] in INSIDE and not opened)]
  if level==1:
   made['1']=weld(e,shown+hidden+rolling);made['0']=weld(e,glass,True)
  else:made[str(level)]=weld(e,shown+rolling+([] if opened and level<4 else dark))
  say(name,level,{k:len(made[k]['index'])//3 for k in (('0','1') if level==1 else (str(level),)) if made.get(k)})
  if os.environ.get('COUNT'):
   from collections import Counter
   c=Counter()
   for P,N,T,mat,*_ in body+rolling:c[mat]+=len(T)
   say(dict(c.most_common(24)))
 import pickle;pickle.dump(dict(parts=made,wheel=[float(meta['radius']),float(places[0][2])],size=[float(v) for v in (m.g['body'][0][0].max(0))]),open(os.path.join(SHELF,name+'.pkl'),'wb'))

KINDS={}
# One round lamp in the middle of the nose, and the plate under it.
KINDS['tuk']=dict(what='tuk',edit=[('LX,LY,LR=.268,.715,.083','LX,LY,LR=0,.800,.088'),('P,q=ahead(LX,LY);c=','P,q=ahead(LX,LY-.055);c='),('[(LR+.012,-.035),','[(LR+.014,-.16),'),("LID=outline([(-.5,.60),(.145,.60),(.165,.90),(-.5,.90)],.03)","LID=outline([(-.5,.60),(.145,.60),(.155,.68),(-.5,.68)],.03)")])
KINDS['hatch']=dict(what='hatch')
KINDS['bike']=dict(what='bike',wheels='spokes',edit=[("top='jacket',legs='jeans',bare=False,hat='graphite'","top='shirt',legs='jeans',bare=True,sleeve=.5,hat='paint'")]) # short sleeves, as riders here wear
KINDS['stood']=dict(what='bike',wheels='spokes',rider=False,lean=.16) # parked, on its side stand

# Other bodies come from the hatch and the SUV by moving every point: `S(a,b,v)` runs smoothly from 0 at a to 1 at b.
def S(a,b,v):t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
def curve(*pts):
 # A smooth line through the points that never turns back, so nothing folds.
 x,y=np.array(pts,float).T;h=np.diff(x);d=np.diff(y)/h;m=np.zeros(len(x));m[0],m[-1]=d[0],d[-1]
 for i in range(1,len(h)):
  if d[i-1]*d[i]>0:a,b=h[i-1]+2*h[i],2*h[i-1]+h[i];m[i]=(a+b)/(a/d[i-1]+b/d[i])
 def f(v):
  i=np.clip(np.searchsorted(x,v)-1,0,len(h)-1);t=(v-x[i])/h[i];inside=(1+2*t)*(1-t)**2*y[i]+t*(1-t)**2*h[i]*m[i]+t*t*(3-2*t)*y[i+1]+t*t*(t-1)*h[i]*m[i+1]
  return np.where(v<x[0],y[0]+(v-x[0])*m[0],np.where(v>x[-1],y[-1]+(v-x[-1])*m[-1],inside))
 return f
def kei(P):
 # The tall, narrow little car that fills the side streets: upright windscreen and tail, high bonnet, hardly any nose.
 x,y,z=P.T;up=S(.80,1.30,y);z=z+.26*up*S(-.75,.35,z)-.115*S(.90,1.32,y)*S(-.9,-1.5,z)-.05*S(1.45,1.75,z)
 return np.stack([x*(.965+.03*up),y+.075*S(.60,.80,y)*S(.2,1.0,z)+.195*S(.62,1.40,y),z],1)
KINDS['kei']=dict(what='hatch',change=kei,narrow=.965,after=dict(seat=np.array([0,.06,.02])))
def saloon(P):
 # A boot behind a sloping rear window.
 x,y,z=P.T;b=S(.842,.930,y);z=(z-.46*S(-1.50,-1.74,z))*(1-b)+b*(z+(.10+.44*S(.93,1.32,y))*S(-.45,-1.45,z))
 return np.stack([x,y+.13*S(-1.30,-1.80,z)*S(.52,.84,y)*(1-b)+b*.085*S(-.85,-1.45,z)*(1-S(.98,1.25,y))-.045*S(-.35,-1.05,z)*S(1.22,1.40,y),z+.06*S(1.5,1.75,z)],1)
cut=lambda t,a,b:t[t.index(a):t.index(b)]
H=text('cars-hatch.py')
KINDS['saloon']=dict(what='hatch',change=saloon,fine=lambda p:.35 if p[2]<-1.2 and .78<p[1]<1.0 else 1,edit=[
 (cut(H,'# wiper, parked','# a rod for the radio'),''),('(.508,.70),(.508,.86),(.492,.935),(.452,1.290),(.432,1.338),(-.5,1.346)],.03)','(.508,.70),(.508,.80),(.500,.838),(-.5,.846)],.03)'),
 ("S.cut(gb,'fritB',['gate']","S.cut(gb,'fritB',['paint','gate']"),('(.820,.84,.04),(.760,.905,.04),(.560,.915),(.528,.88)','(.820,.77,.04),(.760,.815,.04),(.560,.825),(.528,.80)'),('(.556,.872),(.60,.890),(.74,.882),(.795,.82)','(.556,.792),(.60,.802),(.74,.800),(.795,.78)')])
KINDS['suv']=dict(what='suv')
def minivan(P):
 # A family carrier: a long sloping windscreen that runs into a short bonnet.
 x,y,z=P.T;h=S(.90,1.16,y);hi=S(1.12,1.70,y);a=curve((-2.4,-2.4),(-1.2,-1.2),(-.38,-.28),(.20,.66),(1.0,1.60),(2.1,2.13),(2.4,2.36))
 return np.stack([x*(.91+.03*hi),y-.03*S(1.3,1.7,y)+.05*S(.95,1.12,y)*S(1.0,1.7,z),z*(1-h)+h*a(z)-.10*S(1.18,1.60,y)*S(-1.4,-2.0,z)],1)
KINDS['minivan']=dict(what='suv',change=minivan,narrow=.91,after=dict(seat=np.array([.03,0,.25])),fine=lambda p:.5 if p[1]>.9 and p[2]>-.4 else 1)
# The vans and the bus are boxes: their own script, and their own measures here.
VANCUTS='''
a_=lambda l:[(p[0]*KZ,p[1]*KY,*p[2:]) for p in l];c_=lambda l:[(p[0]*KX,p[1]*KY,*p[2:]) for p in l]
if not far:S.cut(lambda P:P[:,1]-.37*KY,'clad',['paint'],size=size)
S.cut(on('nose',outline(c_([(-.5,-1),(1.2,-1),(1.2,.60),(-.5,.60)]))),'bumperF',['paint','clad'],size=size)
S.cut(on('tail',outline(c_([(-.5,-1),(1.2,-1),(1.2,.60),(-.5,.60)]))),'bumperR',['paint','clad'],size=size)
gl=dict(gF=[(1.62,1.13),(1.07,1.70),(.62,1.715),(.62,1.13)],gR=[(.50,1.13),(.50,1.715),(-.76,1.715),(-.76,1.13)],gQ=[(-.88,1.13),(-.88,1.715),(-2.02,1.70),(-2.08,1.13)])
if not far:S.cut(on('side',outline(a_([(1.75,1.085),(1.10,1.755),(-2.10,1.745),(-2.16,1.085)]),.03)),'dlo',['paint'],size=size)
for n,l in gl.items():S.cut(on('side',outline(a_(l),.045,3 if near else 1)),n,['paint' if far else 'dlo'],size=size);glass.append((n,'clear' if n=='gF' else 'dark'))
window(on('nose',outline(c_([(-.5,1.075),(.715,1.075),(.655,1.69),(-.5,1.735)]),.05,3)),'W',['paint'],mat='clear')
if not far:S.cut(on('tail',outline(c_([(-.5,.63),(.735,.63),(.75,1.08),(.66,1.80),(-.5,1.81)]),.05)),'gate',['paint'],size=size)
window(on('tail',outline(c_([(-.5,1.13),(.675,1.13),(.605,1.70),(-.5,1.715)]),.05,3)),'B',['paint','gate'])
if near:
 S.cut(on('side',outline(a_([(1.72,1.05),(1.74,.90),(1.66,.40),(.56,.40),(.56,1.79),(1.04,1.79)]),.05)),'doorF',['paint'],size=size)
 S.cut(on('side',rect(-.82*KZ,.53*KZ,.40*KY,1.80*KY),1),'doorR',['paint'],size=size);S.cut(on('side',rect(-1.62*KZ,-1.44*KZ,.82*KY,.96*KY,.02),-1),'flap',['paint'],size=size)
S.cut(on('nose',outline(c_([(.50,.755),(.56,.735),(.845,.755),(.862,.93),(.80,.935),(.55,.885)]),.02,2)),'lampF',['paint'],size=size*.7)
S.cut(on('nose',outline(c_([(-.5,.765),(.43,.765),(.465,.815),(.45,.875),(-.5,.895)]),.02,2)),'grille',['paint'],size=size*.7)
if not far:S.cut(on('nose',outline(c_([(-.5,.415),(.44,.415),(.50,.47),(.44,.535),(-.5,.545)]),.02,2)),'intake',['bumperF','clad'],size=size*.7)
S.cut(on('tail',outline(c_([(.735,.68),(.875,.68),(.875,1.09),(.765,1.09)]),.02,2)),'lampQ',['paint'],size=size*.7)
if not far:S.cut(on('tail',lambda x,y:np.maximum(np.abs(y-.80*KY)-.05*KY,.70*KX-np.asarray(x))),'lampA',['lampQ'],size=size*.7)
'''
VANPARTS='''
PX=.40*KX;yf=.60*KY
def plate(y,end):
 d=1 if end=='nose' else -1;z=(ahead if d>0 else back)(0,y)[0][2]+d*.022;M.add([[-.17*s*d,y+b*.045,z] for s,b in ((-1,-1),(1,-1),(1,1),(-1,1))],[[0,0,d]]*4,[(0,2,1),(0,3,2)],'plateF' if d>0 else 'plateR')
plate(.50*KY,'nose');plate(.72*KY,'tail')
if not far:
 for e in (1,-1):
  x,y,z=side(1.50*KZ,1.16*KY,e)[0];c=np.array([x+e*.13,y+.05,z+.10]);M.tube([[x-e*.01,y-.03,z],[x+e*.06,y-.01,z+.05],c-[e*.03,.05,0]],[(.028,.016)]*3,'black',5);M.box(c,(.075,.115,.035),'paint' if B.get('smart') else 'black',.025,2,turn=rot('y',e*-12));M.add(c+np.array([[-.06,-.095,-.041],[.06,-.095,-.041],[.06,.095,-.041],[-.06,.095,-.041]]),[[0,0,-1]]*4,[(0,2,1),(0,3,2)],'mirror')
  for z0 in ((.66,-.72) if e>0 else (.66,)):q=side(z0*KZ,1.0*KY,e)[0];M.box(q+[e*.012,0,0],(.010,.014,.075),'paint' if B.get('smart') else 'black',.006,1)
 for s in (-.38,.30):q=[ahead(s*KX+t*.42*KX,(1.085+t*.30)*KY)[0]+[0,.004,.012] for t in (0,.5,1)];M.tube(q,.0065,'black',3)
 if near:M.box(side(-1.5*KZ,1.02*KY,1)[0]+[.002,0,0],(.006,.010,.60*KZ),'gap',0,0)
 q=back(0,.86*KY)[0];M.box(q+[0,0,-.016],(.25,.018,.014),'chrome' if B.get('smart') else 'paint',.006,1)
 for e in (1,-1):M.box([e*.66*KX,.27,WZF-WR-.14],(.11,.11,.006),'rubber',0,0);M.box([e*.66*KX,.27,WZR-WR-.14],(.11,.11,.006),'rubber',0,0)
for e in (1,-1):P=ahead(e*.70*KX,.835*KY)[0];lamp(e*.69*KX,.830*KY,.052*KY)
M.box([0,.30,0],(W*.86,.06,(ZF-ZR)*.46),'liner',0,0)
if near:
 M.box([0,.44*KY,-.1],(W-.06,.02,(ZF-ZR)*.43),'cabin',0,0);M.box([0,1.0*KY,1.50*KZ],(W-.14,.07,.16),'dash',.03,1)
 for e in (1,-1):M.box([e*PX,.72*KY,.62*KZ],(.22,.07,.22),'seat',.03,1);M.box([e*PX,1.02*KY,.38*KZ],(.21,.30,.05),'seat',.03,1);M.box([e*PX,1.42*KY,.36*KZ],(.11,.08,.035),'seat',0,0)
 for z in B['benches']:M.box([0,.72*KY,z],(W-.16,.07,.20),'seat',0,0);M.box([0,1.02*KY,z-.22],(W-.16,.28,.05),'seat',0,0)
 w=np.array([-PX,1.03*KY,1.16*KZ]);A=np.arange(14)/14*2*pi;M.tube([w+np.array([math.cos(a)*.18,math.sin(a)*.18*.75,math.sin(a)*-.10]) for a in A],.013,'black',4,closed=True,caps=False)
 person(M,(-PX,.80*KY,.60*KZ),(-PX,1.34*KY,.50*KZ),[(w+[.17,.02,-.01],(0,1,0),.013),(w+[-.17,.02,-.01],(0,1,0),.013)],None)
 for x,z,c in B['riders']:block((x*KX,.80*KY,z),c,tall=.52*KY)
'''
VANMATS=dict(paint='paint',bumperF='paint',bumperR='paint',clad='plastic',dlo='black',gate='paint',doorF='paint',doorR='paint',flap='paint',lampF=('bowl',.03,'black'),grille=('mesh',.02,'black'),intake=('mesh',.03,'plastic'),lampQ=('redback',.012,'black'),lampA=('amber',.012,'black'))
def vanlike(kx,ky,kz,radius,arch,wheels,**k):
 rows=[(.27,.035,.08,.03),(.40,.0,.0,.0),(.60,0,-.01,-.01),(.80,0,.02,.0),(.965,.0,.07,.0),(1.065,.012,.19,.005),(1.40,.045,.52,.03),(1.71,.095,.84,.06),(1.86,.145,1.02,.10),(1.935,.235,1.18,.19)]
 return dict(half=.86*kx,front=2.33*kz,rear=-2.35*kz,corner=(.20*kx,.13*kx),bow=.10,nosed=1.5*kz,crown=.05,crease={5:.35},rows=[(y*ky,x*kx,f*kz,r*kz) for y,x,f,r in rows],wheels=(*wheels,radius,.86*kx-.125),arch=arch,rim=radius*.64,tread=.088,cuts='KX,KY,KZ=%r,%r,%r\n'%(kx,ky,kz)+VANCUTS,parts=VANPARTS,mats=VANMATS,**k)
KINDS['van']=dict(what='box',sizes=vanlike(1,1,1,.315,.365,(1.32,-1.32),benches=[-.42,-1.16,-1.84],riders=[(.36,-.40,'shirt'),(-.45,-1.14,'navy'),(.40,-1.14,'wine')]))
KINDS['micro']=dict(what='box',sizes=vanlike(.845,.955,.735,.272,.315,(1.08,-1.08),benches=[-.38,-.98],riders=[(.38,-.36,'navy')]))
# The town bus: flat high front with two panes, a wide grille, twin round lamps, sliding windows in bright frames, and a
# board on the roof. The lower half and the roof take the first colour; the window band and the stripes take the second.
BUSCUTS='''
N=3 if near else 1
bays=lambda a,c,n:[(a+(c-a)*i/n+.035,a+(c-a)*(i+1)/n-.035) for i in range(n)]
LEFT=bays(-3.66,3.58,6);RIGHT=bays(-4.60,3.50,7)+[(3.60,4.32)];DOOR=[(3.68,4.40),(-4.50,-3.78)] # doors on the left
S.cut(on('side',outline([(4.52,1.60),(4.40,2.46),(-4.76,2.46),(-4.80,1.60)],.05,N)),'band',['paint'],size=size)
S.cut(on('side',rect(-4.84,4.62,1.28,1.43,0)),'stripe',['paint'],size=size*1.5)
for e,l in ((1,LEFT),(-1,RIGHT)):
 for i,(a,c) in enumerate(l):window(on('side',rect(a,c,1.68,2.38,.05),e),'s%d%d'%(e+1,i),['band'],'satin',.022,'clear' if e<0 and a>3.5 else 'dark')
for i,(a,c) in enumerate(DOOR):
 S.cut(on('side',rect(a,c,.50,2.42,.03),1),'door'+str(i),['paint','band','stripe'],size=size)
 if far:S.cut(on('side',rect(a+.06,c-.06,.80,2.30,0),1),'d%d'%i,['door'+str(i)],size=size);glass.append(('d%d'%i,'dark'))
 else:
  m=(a+c)/2
  for k,(p,q) in enumerate(((a+.05,m-.03),(m+.03,c-.05))):S.cut(on('side',rect(p,q,.72,2.30,.03),1),'d%d%d'%(i,k),['door'+str(i)],size=size);glass.append(('d%d%d'%(i,k),'dark'))
S.cut(on('nose',outline([(-.5,1.44),(1.13,1.44),(1.08,2.50),(-.5,2.50)],.10,N)),'mask',['paint','band','stripe'],size=size)
window(on('nose',outline([(.035,1.50),(1.055,1.50),(1.01,2.43),(.035,2.43)],.10,N+1)),'W',['mask'],'black',.022,'clear')
S.cut(on('nose',outline([(-.5,1.20),(.90,1.20),(.90,1.31),(-.5,1.31)],0)),'plaque',['paint','stripe'],size=size)
S.cut(on('nose',outline([(-.5,.82),(.60,.82),(.60,1.14),(-.5,1.14)],.02,N)),'grille',['paint'],size=size)
S.cut(on('nose',outline([(.66,.84),(1.08,.84),(1.08,1.12),(.66,1.12)],.02,N)),'lampF',['paint'],size=size)
window(on('tail',outline([(-.5,1.74),(.98,1.74),(.93,2.38),(-.5,2.38)],.10,N+1)),'B',['paint','band'])
S.cut(on('tail',rect(.88,1.05,.84,1.26,.02)),'lampQ',['paint','stripe'],size=size)
if not far:
 S.cut(on('tail',lambda x,y:np.maximum(np.abs(y-.99)-.05,.9-np.asarray(x))),'lampA',['lampQ'],size=size);S.cut(on('tail',rect(-.5,.62,.80,1.30,.03)),'gate',['paint','stripe'],size=size)
 for i,(a,c) in enumerate(((1.0,1.7),(.2,.9),(-1.5,-.8))):S.cut(on('side',rect(a,c,.56,1.08,.03),-1 if i else None),'flap',['paint'],size=size)
'''
BUSPARTS='''
y=lambda t:t
across(.42,.66,.10,'trim' ,W+.01);across(.44,.62,.06,'steel',W,'tail')
if not far:
 for k in range(5):q=ahead(0,.855+k*.062)[0];xs=np.linspace(-.58,.58,5);face([[ahead(abs(x),.855+k*.062)[0]*np.array([0,1,1])+[x,dy,dz] for x in xs] for dy,dz in ((-.018,-.01),(-.012,.018),(.012,.018),(.018,-.01))],'pale',('to',(0,0,1)))
 for x in (-.60,.60,0):q=ahead(abs(x),.98)[0];M.box([x,.98,q[2]+.008],(.018,.17,.012),'pale',0,0)
for e in (1,-1):
 for x in (.77,.97):lamp(e*x,.98,.082)
 P=ahead(e*1.0,.74)[0];M.box(P,(.07,.035,.02),'amber',0,0)
M.add([[x,yy,ahead(0,.53)[0][2]+.135] for x,yy in ((-.20,.48),(.20,.48),(.20,.59),(-.20,.59))],[[0,0,1]]*4,[(0,1,2),(0,2,3)],'plateF');M.add([[x,yy,back(0,.72)[0][2]-.02] for x,yy in ((-.17,.68),(.17,.68),(.17,.80),(-.17,.80))],[[0,0,-1]]*4,[(0,2,1),(0,3,2)],'plateR')
# the board over the windscreen: where the bus goes, behind glass
q=top(0,ZF-.55)[0];c=np.array([0,q[1]+.03,ZF-.52]);M.box(c,(.66,.15,.20),'trim',.05,1);M.add([[x,c[1]+yy,c[2]+.206] for x,yy in ((-.56,-.09),(.56,-.09),(.56,.10),(-.56,.10))],[[0,0,1]]*4,[(0,1,2),(0,2,3)],'sign')
if not far:
 for e in (1,-1):
  a=ahead(e*1.0,2.30)[0];b_=np.array([e*(W+.20),2.16,ZF+.24]);M.tube([a,a*[1,1,0]+[e*.20,.03,ZF+.20],b_],.014,'black',4,caps=False);M.tube([ahead(e*1.02,1.55)[0],[e*(W+.16),1.62,ZF+.20],b_-[0,.42,0]],.012,'black',4,caps=False);M.box(b_-[0,.21,0],(.095,.20,.035),'black',.02,1);M.add(b_-[0,.21,.037]+np.array([[-.08,-.18,0],[.08,-.18,0],[.08,.18,0],[-.08,.18,0]]),[[0,0,-1]]*4,[(0,2,1),(0,3,2)],'mirror')
  M.tube([ahead(e*(.10+t*.72) if e>0 else -(.20+t*.72),1.47+t*.40)[0]+[0,0,.02] for t in (0,.5,1)],.010,'black',3)
  for z0 in (ZF-.25,ZR+.25):q=side(z0,2.70,e)[0];M.box(q,(.03,.03,.05),'amber' if z0>0 else 'redback',0,0)
  M.box([e*.92,.34,WZF-.68],(.17,.20,.008),'rubber',0,0);M.box([e*.92,.34,WZR-.68],(.17,.20,.008),'rubber',0,0)
  M.tube([side(z,2.53,e)[0] for z in np.linspace(ZR+.5,ZF-.6,6)],(.012,.016),'satin',4) # gutter
 for e,l in ((1,LEFT),(-1,RIGHT)): # the middle bars of the sliding panes, and some panes pushed open
  for i,(a,c) in enumerate(l):
   m=(a+c)/2;k=(i*7+(3 if e>0 else 5))%4;s=.16 if k==0 else -.12 if k==1 else 0;p,r=side(m+s,1.70,e)[0],side(m+s,2.36,e)[0];M.box((p+r)/2+[e*.002,0,0],(.008,.34,.018),'satin',0,0)
   if near:
    for yy in (1.80,1.92):M.tube([side(a+.02,yy,e)[0]-[e*.03,0,0],side(c-.02,yy,e)[0]-[e*.03,0,0]],.0085,'satin',3,caps=False)
 for x in (-.60,-.14):M.tube([[x,.75,ZR-.07],[x,2.55,ZR-.05],[x,2.86,ZR+.22]],.014,'satin',4,caps=False)
 for i in range(6):M.tube([[-.60,.90+i*.30,ZR-.065],[-.14,.90+i*.30,ZR-.065]],.011,'satin',3,caps=False)
 for z in (-2.5,1.4):M.box(top(0,z)[0]+[0,.02,0],(.34,.035,.34),'paint',.02,1)
M.box([0,.66,-.1],(W*.80,.16,4.5),'liner',0,0)
if not far:
 for e,a,c in ((1,-3.72,3.62),(-1,-4.62,4.50)):
  for y0,y1 in ((1.20,1.235),(1.47,1.49)):face([[side(z,(y0+y1)/2,e)[0]*[1,0,1]+[e*.005,yy,0] for z in np.linspace(a,c,7)] for yy in (y0,y1)],'trim',('to',(e,0,0))) # thin lines over and under the stripe
if near:
 M.box([0,.93,0],(W-.06,.02,4.6),'cabin',0,0);M.box([0,1.30,ZF-.50],(W-.16,.13,.18),'dash',.03,1);M.box([.35,1.12,ZF-1.15],(.40,.18,.42),'steel',.06,1) # the engine cover beside the driver
 rows=[z for z in np.arange(-4.15,3.2,.86)]
 for i,z in enumerate(rows):
  for e in (1,-1):
   if e>0 and (z<-3.5):continue
   x=e*.68;M.box([x,1.36,z],(.42,.05,.20),'vinylseat',0,0);M.box([x,1.68,z-.22],(.42,.30,.035),'vinylseat',0,0)
   h=(i*5+(2 if e>0 else 0))%7
   if h<4:block((x+(.20 if h%2 else -.18)*1,1.42,z+.02),('shirt','navy','wine','sand','navy')[h],tall=.47)
 for e in (1,-1):M.tube([[e*.34,2.50,-4.2],[e*.34,2.50,3.6]],.014,'satin',4,caps=False)
 w=np.array([-.58,1.60,ZF-.86]);A=np.arange(14)/14*2*pi;M.tube([w+np.array([math.cos(a)*.24,math.sin(a)*.24*.45,math.sin(a)*-.21]) for a in A],.016,'black',4,closed=True,caps=False)
 M.box([-.58,1.28,ZF-1.42],(.24,.06,.22),'seat',0,0);M.box([-.58,1.62,ZF-1.66],(.23,.32,.04),'seat',0,0);person(M,(-.58,1.38,ZF-1.44),(-.58,1.90,ZF-1.50),[(w+[.22,.03,-.02],(0,0,1),.016),(w+[-.22,.03,-.02],(0,0,1),.016)],None)
'''
KINDS['bus']=dict(what='box',wheels='disc',sizes=dict(half=1.19,front=4.86,rear=-4.90,corner=(.20,.16),bow=.10,nosed=.75,crown=.06,crease={6:.2},
 rows=[(.46,.03,.03,.0),(.62,.0,.0,.0),(1.0,.0,.0,.0),(1.38,.0,.01,.0),(1.72,.006,.05,.01),(2.10,.018,.10,.03),(2.46,.035,.15,.05),(2.62,.055,.18,.07),(2.76,.11,.24,.13),(2.85,.22,.36,.25)],
 wheels=(2.70,-2.70,.48,.98),arch=.57,rim=.29,tread=.13,cuts=BUSCUTS,parts=BUSPARTS,
 mats=dict(paint='paint',band='trim',stripe='trim',door0='trim',door1='trim',mask='trim',plaque='black',flap='paint',gate='paint',grille=('mesh',.03,'black'),lampF=('rimdark',.01,'pale'),lampQ=('redback',.012,'black'),lampA=('amber',.012,'black'))))
# The small lorry: a tilting cab, and behind it a bed with boards in the second colour and a sheet tied over the load.
LORRYCUTS='''
N=3 if near else 1
S.cut(on('side',outline([(2.30,1.34),(2.06,1.98),(1.20,1.98),(1.20,1.34)],.05,N)),'dlo',['paint'],size=size)
window(on('side',outline([(2.24,1.38),(2.02,1.94),(1.26,1.94),(1.26,1.38)],.05,N)),'S',['dlo'],'black',.012,'clear')
window(on('nose',outline([(-.5,1.33),(.80,1.33),(.755,1.96),(-.5,1.98)],.07,N)),'W',['paint'],'black',.028,'clear')
S.cut(on('nose',outline([(-.5,1.18),(.78,1.18),(.78,1.27),(-.5,1.27)],.02,N)),'vent',['paint'],size=size)
S.cut(on('nose',outline([(-.5,.80),(.46,.80),(.46,1.02),(-.5,1.02)],.03,N)),'grille',['paint'],size=size)
S.cut(on('nose',outline([(.54,.80),(.86,.80),(.86,1.02),(.54,1.02)],.03,N)),'lampF',['paint'],size=size)
if near:S.cut(on('side',outline([(2.34,1.30),(2.34,.95),(2.24,.60),(1.18,.60),(1.18,2.04),(2.08,2.04)],.05)),'doorF',['paint','dlo'],size=size)
'''
LORRYPARTS='''
stuff('sheet','2c4a33',.8);stuff('tank','3b3d3f',.5,.6);stuff('wood','6b5338',.9)
across(.44,.66,.09,'pale',W+.02)
for e in (1,-1):
 lamp(e*.70,.91,.080);P=ahead(e*.80,.72)[0];M.box([e*.83,.74,P[2]-.02],(.06,.035,.03),'amber',0,0)
 if not far:
  M.tube([side(2.20,1.90,e)[0],[e*(W+.17),1.92,2.42],[e*(W+.19),1.84,2.44]],.011,'black',4,caps=False);M.tube([side(2.28,1.30,e)[0],[e*(W+.17),1.36,2.42],[e*(W+.19),1.44,2.44]],.010,'black',4,caps=False);M.box([e*(W+.19),1.64,2.45],(.08,.17,.03),'black',.02,1);M.add([[e*(W+.19)+a*.068,1.64+b*.15,2.417] for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],[[0,0,-1]]*4,[(0,2,1),(0,3,2)],'mirror')
  M.tube([ahead(e*.12+(t*.50 if e>0 else t*.50),1.34+t*.34)[0]+[0,.004,.016] for t in (0,.5,1)],.008,'black',3);q=side(1.36,1.20,e)[0];M.box(q+[e*.012,0,0],(.010,.014,.07),'black',0,0)
M.add([[x,yy,ahead(0,.55)[0][2]+.125] for x,yy in ((-.19,.50),(.19,.50),(.19,.60),(-.19,.60))],[[0,0,1]]*4,[(0,1,2),(0,2,3)],'plateF')
# chassis, tank, spare wheel, mudguards
for e in (1,-1):M.box([e*.36,.62,-.55],(.05,.09,2.10),'liner',0,0)
M.box([0,.52,1.5],(.60,.10,.60),'liner',0,0);M.box([0,.46,-1.8],(.70,.06,.06),'liner',0,0)
A0,A1,BY=-2.72,.94,.92;L=W+.01
M.box([0,BY-.035,(A0+A1)/2],(L,.035,(A1-A0)/2),'wood',0,0)
if not far:
 M.box([.62,.58,.10],(.17,.15,.34),'tank',.05,1);M.box([-.62,.60,.20],(.15,.13,.22),'liner',0,0);M.lathe([(.37,-.08),(.37,.08),(.22,.06)],(0,.60,-.75),'y','tyre',12,flip=False)
 for e in (1,-1):M.box([e*.70,.42,WZR-.58],(.19,.20,.008),'rubber',0,0);M.box([e*.74,.36,WZF-.56],(.13,.15,.008),'rubber',0,0)
# boards: each one by itself beside the player
n=5 if near else 1;H=.92;h=H/n
for i in range(n):
 y0=BY+.01+h*(i+.5);k=h/2-(.011 if near else 0)
 for e in (1,-1):M.box([e*(L-.02),y0,(A0+A1)/2],(.016,k,(A1-A0)/2),'trim',0,0)
 M.box([0,y0,A0+.02],(L-.04,k,.016),'trim',0,0);M.box([0,y0,A1-.02],(L-.04,k,.016),'trim',0,0)
if not far:
 for e in (1,-1):
  for z in np.linspace(A0+.04,A1-.04,6):M.box([e*(L+.006),BY+H/2-.04,z],(.014,H/2+.08,.028),'steel',0,0)
 for x in (-L+.10,0,L-.10):M.box([x,BY+H/2,A0-.006],(.028,H/2+.03,.014),'steel',0,0)
# the sheet: higher along the middle, pulled down between the hoops, its edge lapped over the boards
nu,nv=(10,13) if near else (6,5) if not far else (4,2);G=[]
for i in range(nu+1):
 u=i/nu*2-1;row=[]
 for j in range(nv+1):
  v=j/nv;lap=max(0,abs(u)-.80)/.20;sag=.035*(1-abs(math.cos(v*pi*3)))*(1-lap);row.append([u*(L+.02) if lap<1 else np.sign(u)*(L+.035),BY+H+.05+.30*(1-abs(u)**2.6)-sag-lap*.16-(.03*math.sin(v*23+u*2) if near and lap>.5 else 0),A0-.02+(A1-A0+.04)*v])
 G.append(row)
G=np.array(G);face(G,'sheet',('from',np.array([0,BY,(A0+A1)/2])))
for j,d in ((0,-1),(-1,1)): # its ends hang down
 r=G[:,j];k=[[p,[p[0]*.98,BY+H-.06,p[2]+d*.012]] for p in r];face(np.array(k),'sheet',('to',(0,0,d)))
if near:
 for z in np.linspace(A0+.3,A1-.3,5):M.tube([[L+.045,BY+H-.10,z],[L+.05,BY+H-.45,z+.10]],.006,'pale',3);M.tube([[-L-.045,BY+H-.10,z],[-L-.05,BY+H-.45,z+.10]],.006,'pale',3)
for e in (1,-1):
 M.box([e*.72,.74,A0-.03],(.13,.055,.02),'redback' if near else 'lens',0,0);M.box([e*.93*.56,.74,A0-.032],(.035,.050,.02),'amber',0,0)
M.add([[x,yy,A0-.04] for x,yy in ((-.17,.68),(.17,.68),(.17,.80),(-.17,.80))],[[0,0,-1]]*4,[(0,2,1),(0,3,2)],'plateR')
if near:
 M.box([0,.80,1.75],(W-.06,.02,.62),'cabin',0,0);M.box([0,1.24,2.34],(W-.14,.08,.12),'dash',.03,1);M.box([0,1.02,1.42],(W-.14,.08,.24),'seat',0,0);M.box([0,1.36,1.18],(W-.14,.30,.05),'seat',0,0)
 w=np.array([-.40,1.34,2.10]);A=np.arange(14)/14*2*pi;M.tube([w+np.array([math.cos(a)*.20,math.sin(a)*.20*.6,math.sin(a)*-.15]) for a in A],.014,'black',4,closed=True,caps=False)
 person(M,(-.40,1.08,1.42),(-.40,1.60,1.36),[(w+[.18,.03,-.02],(0,0,1),.014),(w+[-.18,.03,-.02],(0,0,1),.014)],None);block((.40,1.10,1.42),'sand',tall=.50)
'''
KINDS['lorry']=dict(what='box',wheels='disc',sizes=dict(half=.90,front=2.66,rear=1.06,corner=(.16,.07),bow=.09,nosed=.62,crown=.04,crease={4:.2},
 rows=[(.50,.03,.03,.0),(.62,.0,.0,.0),(.92,.0,.0,.0),(1.16,.0,.02,.0),(1.32,.006,.06,.0),(1.66,.035,.19,.01),(1.98,.065,.32,.02),(2.08,.10,.40,.04),(2.15,.18,.52,.09)],
 wheels=(1.80,-1.80,.395,.735),twin=.25,arch=.47,rim=.24,tread=.10,cuts=LORRYCUTS,parts=LORRYPARTS,
 mats=dict(paint='paint',dlo='black',vent='black',doorF='paint',grille=('mesh',.02,'black'),lampF=('rimdark',.01,'pale'))))
if __name__=='__main__':
 for n in [a for a in ARG if a in KINDS] or KINDS:print('==',n);model(n,**KINDS[n])
 # everything that is on the shelf goes into one file
 import pickle
 head={};blob=b''
 for f in sorted(os.listdir(SHELF)):
  if not f.endswith('.pkl'):continue
  d=pickle.load(open(os.path.join(SHELF,f),'rb'));h=head[f[:-4]]=dict(wheel=d['wheel'],parts={})
  for l,a in d['parts'].items():
   if a is None:continue
   n=len(a['position']);h['parts'][l]=[len(blob),n,len(a['index'])]
   for k in ('position','normal','tint','finish','uv','axle','index'):
    v=a[k].reshape(-1,1) if a[k].ndim==1 else a[k];v=np.diff(v.astype(int),axis=0,prepend=0);wide=a[k].dtype.itemsize==2;v=(v&(65535 if wide else 255)).astype('<u2' if wide else 'u1').T.reshape(-1);blob+=(v.view('u1').reshape(-1,2).T.tobytes() if wide else v.tobytes())
 j=json.dumps(head).encode();j+=b' '*(-len(j)%4);o=gzip.compress(struct.pack('<I',len(j))+j+blob,9,mtime=0);p=os.path.join(HERE,'..','docs','photo','traffic.bin');open(p,'wb').write(o);print('saved',os.path.abspath(p),round(len(o)/1024),'KB',list(head))
