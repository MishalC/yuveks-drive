# Parts that more than one vehicle has: the person at the wheel, what lies behind a lens, wheels, and the last steps of a build.
import base64
U4=lambda p,e:np.asarray(p,float)*np.array([e,1,1])
def pair(f):f(1);f(-1)
X=lambda P:np.abs(P[:,0])
away=lambda f,where:(lambda P:np.where(where(P),f(P),1.))
smax=lambda a,b,k=.02:np.maximum(a,b)+np.maximum(k-abs(a-b),0)**2/(4*k)
def probe(S):
 def hit(o,d):
  p,n,i,_=S.tree.ray_cast(Vector(o),Vector(d),9)
  if p is None:raise ValueError((o,d))
  P,N_=S.near(np.array([p]));return P[0],N_[0]
 return hit
def facing(q):a=unit(np.cross([0,1,0],q));return np.stack([a,np.cross(q,a),q],1)
# Behind a lens or a grille: the same piece set back, and walls down to it.
def bucket(M,S,names,mat,deep,wall):
 if LOW:
  if mat in ('redback','bowl'):return
  deep=.001
 T=np.concatenate([S.part(n) for n in names]);V,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);P,N_=S.near(S.P[V]);M.add(P-N_*deep,N_,T,mat)
 if LOW:return
 E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);have={(int(a),int(b)) for a,b in E};B=[(a,b) for a,b in have if (b,a) not in have];Q=[];H=[];t=[]
 for a,b in B:i=np.cross(unit(N_[a]+N_[b]),unit(P[b]-P[a]));k=len(Q);Q+=[P[a],P[b],P[b]-N_[b]*deep,P[a]-N_[a]*deep];H+=[i]*4;t+=[(k,k+2,k+1),(k,k+3,k+2)]
 M.add(Q,H,t,wall)

def face(rows,mat,want,group='body',closeU=False):
 # A grid that is turned so that it looks the way asked for: a direction, or away from a point.
 G=np.asarray(rows,float);n,m=G.shape[:2];A=G[:-1,:-1];B=G[:-1,1:];C=G[1:,1:];k=np.cross(B-A,C-A).reshape(-1,3);mid=((A+C)/2).reshape(-1,3);w=np.asarray(want[1],float);d=np.tile(w,(len(mid),1)) if want[0]=='to' else mid-w
 M.grid(G,mat,group,closeU=closeU,flip=bool((k*d).sum()<0))

# ------------------------------------------------------------ people
# A hand closed round a bar: `c` the middle of the grip, `a` the way the bar runs towards the thumb, `w` the wrist.
def hand(M,c,a,w,bar,mat,seg=6):
 c,a,w=(np.asarray(v,float) for v in (c,a,w));a=unit(a);u=w-c;u-=a*(u@a);u=unit(u);v=np.cross(a,u)
 if v[1]<0:v=-v
 R=bar+.0085;at=lambda g,r,o:c+a*o+u*math.cos(g)*r+v*math.sin(g)*r
 for k,(o,f,l) in enumerate(((.030,.0092,3.9),(.010,.0098,4.1),(-.010,.0095,4.05),(-.029,.0082,3.8))):
  G=np.linspace(.25,l,7);M.tube([at(g,R+.004*(1-abs(i-2)/4),o) for i,g in enumerate(G)],[f*1.05,f*1.08,f,f*1.04,f*.95,f*.9,f*.7],mat,seg)
 M.tube([at(-.3,R+.012,.034),at(-.75,R+.008,.050),at(-1.5,R+.004,.054),at(-2.2,R+.003,.046)],[.0125,.0115,.0098,.0075],mat,seg)
 # the back of the hand, narrowing to the wrist
 rows=[]
 for s,wide,thick,lift in ((0,.040,.012,.010),(.35,.043,.0155,.012),(.7,.038,.017,.008),(1.0,.0285,.022,.0),(1.3,.030,.027,.0)):
  m=at(.35,R+.006,0)*(1-s)+w*s+v*lift;d=unit(w-at(.35,R+.006,0));t=np.cross(a,d);rows.append([m+a*math.cos(g)*wide+t*math.sin(g)*thick for g in np.arange(12)/12*2*pi])
 rows=np.array(rows);n=normals(rows.reshape(-1,3),np.array([(i,i+1,i+13) for i in range(11)]+[(i+12,i+13,i+25) for i in range(11)]));out=((rows.reshape(-1,3)-np.repeat(rows.mean(1),12,0))*n).sum()>0
 M.grid(rows,mat,closeU=True,flip=not out);q=rows[0];M.add(np.vstack([q,q.mean(0)]),np.tile(-unit(w-c),(13,1)),[(i,(i+1)%12,12)[::-1 if out else 1] for i in range(12)],mat)
def head(M,c,mat='skin',hair='hair',scale=1,turn=None,fine=14):
 # A head facing ahead: brow, cheeks, jaw and chin, nose, ears, eyes and cut hair.
 T=np.eye(3) if turn is None else np.array(turn);U=np.arange(fine+6)/(fine+6)*2*pi;c=np.asarray(c,float)
 rows=[]
 for y,w,f,b in ((-.125,.022,.050,-.005),(-.116,.040,.074,.012),(-.095,.053,.082,.040),(-.065,.062,.082,.066),(-.030,.068,.082,.084),(.005,.072,.083,.094),(.030,.074,.085,.099),(.060,.074,.083,.099),(.090,.066,.070,.088),(.112,.047,.046,.063),(.122,.022,.020,.030),(.124,.001,.001,.001)):
  rows.append([c+T@np.array([math.cos(u)*w,y,(math.sin(u)*f if math.sin(u)>0 else math.sin(u)*b)])*scale for u in U])
 M.grid(rows,mat,closeU=True,flip=True)
 h=[]
 for y,k in ((-.060,.80),(-.045,1.03),(.0,1.045),(.045,1.06),(.085,1.09),(.112,1.16),(.128,1.12),(.134,.02)):
  i=min(11,max(0,np.searchsorted([-.125,-.116,-.095,-.065,-.030,.005,.030,.060,.090,.112,.122,.124],y)));w,f,b=[(.022,.050,-.005),(.040,.074,.012),(.053,.082,.040),(.062,.082,.066),(.068,.082,.084),(.072,.083,.094),(.074,.085,.099),(.074,.083,.099),(.066,.070,.088),(.047,.046,.063),(.022,.020,.030),(.01,.01,.01)][i];row=[]
  for u in U:s=math.sin(u);front=max(0,min(1,(s-.15)/.25))*(1 if y<.07 else max(0,(.10-y)/.03) if y<.10 else 0);q=k-front*.16;row.append(c+T@np.array([math.cos(u)*w*q,y+.004,(s*f if s>0 else s*b)*q-.003])*scale)
  h.append(row)
 if hair:M.grid(h,hair,closeU=True,flip=True)
 M.grid([[c+T@np.array([x*w,y,z])*scale for x in (-1,-.5,0,.5,1)] for y,w,z in ((.022,.006,.084),(-.005,.010,.096),(-.026,.016,.102),(-.034,.013,.084))] if False else [[c+T@np.array([x*w,y,.080+(z-.080)*(1-abs(x)**1.5)])*scale for x in (-1,-.5,0,.5,1)] for y,w,z in ((.022,.008,.087),(-.005,.011,.099),(-.026,.017,.107),(-.036,.014,.082))],mat,flip=True)
 for s in (1,-1):M.box(c+T@np.array([s*.0735,-.006,-.010])*scale,(.0055*scale,.026*scale,.014*scale),mat,.005,2,turn=T@rot('y',s*-20)@rot('x',-8));M.box(c+T@np.array([s*.029,.012,.079])*scale,(.013,.0055,.004),'hair',.003,1,turn=T)
def helmet(M,c,turn=None,shell='paint',scale=1):
 T=np.eye(3) if turn is None else np.array(turn);c=np.asarray(c,float);U=np.arange(28)/28*2*pi;S=(.128,.150,.155)
 def at(u,v,k=1):return c+T@(np.array([math.cos(u)*math.sin(v)*S[0],math.cos(v)*S[1],math.sin(u)*math.sin(v)*S[2]*(1. if math.sin(u)>0 else 1.03)])*k+np.array([0,.012,-.004]))*scale
 V=np.linspace(.01,2.28,13);open_=lambda u,v:math.sin(u)>.42 and 1.15<v<1.86;P=np.array([at(u,v) for v in V for u in U]);F=[]
 for j in range(12):
  for i in range(28):
   if open_(U[i]+pi/28,(V[j]+V[j+1])/2):continue
   a,b,d,e=j*28+i,j*28+(i+1)%28,(j+1)*28+(i+1)%28,(j+1)*28+i;F+=[(a,b,d),(a,d,e)]
 F=np.array(F);n=unit(np.array([T@((T.T@(p-c))/np.array(S)**2) for p in P]))
 if (np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])*n[F[:,0]]).sum()<0:F=F[:,::-1]
 M.add(P,n,F,shell);M.tube([at(u,2.28) for u in U],.008*scale,'rubber',6,closed=True,caps=False);M.add(P-n*.014,-n,F[:,::-1],'rubber')
 g=[u for u in np.linspace(.36,pi-.36,13)];rows=[[at(u,v,1.015) for u in g] for v in np.linspace(1.10,1.92,6)];q=np.array(rows);k=np.cross(q[1,0]-q[0,0],q[0,1]-q[0,0])@(q[0,0]-c)>0;M.grid(rows,'visor',flip=bool(k))
 for s in (1,-1):M.lathe([(0,.010*s),(.020,.008*s),(.024,0)],at(0 if s>0 else pi,1.45)*1.,'x','black',12,flip=s>0)
# Someone seated. `hip` and `neck` are places; `hands` [(grip, bar direction towards the thumb, bar radius)], `feet` the ankles; None leaves the legs out.
def person(M,hip,neck,hands,feet,top='shirt',legs='trousers',bare=True,hat=None,glove=None,wide=1,look=0,elbow=(.07,-.24),knee=None,sleeve=.62,boots='shoe'):
 hip,neck=np.asarray(hip,float),np.asarray(neck,float);up=unit(neck-hip);ahead_=unit(np.cross([1,0,0],up));L=np.linalg.norm(neck-hip)
 tr=[(-.06,.150,.120,.01),(0,.165,.125,.01),(.14,.160,.118,.012),(.32,.168,.122,.004),(.52,.186,.126,-.004),(.70,.203,.116,-.010),(.82,.205,.098,-.012),(.90,.165,.078,-.008),(.955,.095,.066,0),(1.0,.060,.058,.004)]
 R=[];n=24;q_=smooth([np.array(v,float) for v in tr],3)
 for s,w,d,o in q_:
  # folds: cloth gathers over the belt and pulls from the shoulders
  lo=max(0,1-abs(s-.10)/.24);hi=max(0,1-abs(s-.66)/.26);fold=lambda a:lo*(.0055*math.sin(s*58+2.2*math.sin(a*2+.6))+.003*math.sin(a*7+s*20))+hi*.0045*math.sin(a*5+s*16+1.1)
  R.append([hip+up*L*s+ahead_*(o+math.sin(a)*(d*(1 if math.sin(a)>0 else .86)+fold(a)))+np.array([math.copysign(abs(math.cos(a))**.85,math.cos(a))*(w*wide+fold(a)),0,0]) for a in np.arange(n)/n*2*pi])
 if hat:M.tube([hip+up*L*-.035+ahead_*(.01+math.sin(a)*(.124 if math.sin(a)>0 else .108))+np.array([math.copysign(abs(math.cos(a))**.85,math.cos(a))*.154*wide,0,0]) for a in np.arange(20)/20*2*pi],(.007,.022),top,6,closed=True,caps=False,up=up)
 M.grid(R,top,closeU=True,flip=True)
 h=neck+up*.012;base=neck+np.array([0,.205,.040] if hat is None else [0,.152,.050]);M.tube([h-up*.02,neck+np.array([0,.055,.010]),neck+np.array([0,.115,.018])],[.056,.051,.052],'skin' if hat is None else 'scarf',12,caps=False);M.tube([h+up*(-.006-.016*max(0,math.sin(a)))+np.array([math.cos(a)*.066,0,0])+ahead_*(math.sin(a)*.060+.006) for a in np.arange(16)/16*2*pi],[(.006,.015)]*16,top,6,closed=True,caps=False)
 turn=rot('x',look)
 if hat:helmet(M,base-np.array([0,.0,0]),turn,hat)
 else:head(M,base-np.array([0,.0,.005]),turn=turn)
 for (c,a,bar),s in zip(hands,(1,-1)):
  c=np.asarray(c,float);sh=hip+up*L*.83+np.array([s*.185*wide,0,0])+ahead_*-.012;mid=(sh+c)/2;el=mid+np.array([s*elbow[0],elbow[1]*.5,-.02]);d=unit(el-c);w=c+d*.088+np.array([0,.012,0])
  P=smooth([sh,el,w],5);r=[.058,.056,.053,.050,.046,.043,.041,.037,.032,.028,.0265];cut=max(2,round(10*sleeve*.8)) if bare else 10
  S_=smooth([sh-np.array([s*.118,-.052,0]),sh-np.array([s*.048,-.016,0]),P[1],P[cut//2+1],P[cut]],3);M.tube(S_,[.040,.048,.056]+[v+(.012 if bare else .010) for v in np.interp(np.linspace(0,cut,len(S_)-3),range(11),r)],top,12)
  if bare:M.tube(P[max(0,cut-1):],r[max(0,cut-1):],'skin',10)
  hand(M,c,a,w,bar,glove or 'skin')
 if feet:
  for f,s in zip(feet,(1,-1)):
   f=np.asarray(f,float);h0=hip+np.array([s*.095*wide,.015,.03]);k=np.asarray(knee,float)*[s,1,1] if knee is not None else (h0+f)/2+np.array([s*.03,.16,.16]);M.tube(smooth([h0,(h0+k)/2+np.array([0,.012,0]),k,(k+f)/2+np.array([0,0,-.02]),f],3),[.090,.088,.085,.082,.077,.071,.064,.060,.058,.054,.048,.044,.042],legs,12)
   M.box(f+np.array([0,-.055,.055]),(.042,.034,.125),boots,.028,2);M.box(f+np.array([0,-.090,.055]),(.043,.008,.128),'rubber',.006,1)

# ------------------------------------------------------------ the last steps
# The low version for the traffic: every material's triangles are merged down together until the body has about `target` of them.
def fewer(M,target):
 LOWNAME=WHAT
 by={}
 for P,N_,T,m,o in M.g['body']:
  if m=='seal' or LOWNAME=='hatch' and m in ('roofcloth','cabin') or LOWNAME=='tuk' and m=='hem':continue
  if LOWNAME=='hatch' and m=='plateR':P=P-[0,0,.030]
  by.setdefault(m,[]).append((P,T))
 total=sum(len(T) for l in by.values() for _,T in l);keep={'paint':1.5,'cabin':.5,'rubber':.6,'skin':.8,'liner':.5,'black':.9,'graphite':.35,'hem':.6};w=lambda m:keep.get(m,1)
 k=target/sum(len(T)*w(m) for m,l in by.items() for _,T in l);M.g['body']=[]
 for m,l in by.items():
  off=np.cumsum([0]+[len(P) for P,_ in l]);P=np.concatenate([p for p,_ in l]);T=np.concatenate([t+off[i] for i,(_,t) in enumerate(l)]);_,f,inv=np.unique(np.round(P*4000).astype(int),axis=0,return_index=True,return_inverse=True);P=P[f];T=inv.ravel()[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])];r=min(1,k*w(m))
  if r<.98 and len(T)>24:
   me=bpy.data.meshes.new(m);me.from_pydata(P.tolist(),[],T.tolist());ob=bpy.data.objects.new(m,me);bpy.context.scene.collection.objects.link(ob);d=ob.modifiers.new('d','DECIMATE');d.ratio=r;d.use_collapse_triangulate=True;e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();P=np.array([v.co[:] for v in e.vertices]);T=np.array([q.vertices[:] for q in e.polygons])
  if not len(T):continue
  # normals: smooth where faces meet gently, hard where they do not
  F=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);U=unit(F);of={}
  for i,q in enumerate(T):
   for v in q:of.setdefault(int(v),[]).append(i)
  N_=np.array([unit(sum(F[j] for j in of[int(v)] if U[j]@U[i]>.62)+1e-12) for i,q in enumerate(T) for v in q]);M.add(P[T.ravel()],N_,np.arange(len(T)*3).reshape(-1,3),m)
def finish(M,name,places,meta,w=1.5,l=3,nx=48,nz=96):
 from collections import Counter
 c=Counter()
 for P,N_,T,m,_ in M.g['body']:c[m]+=len(T)
 say(dict(c))
 if not QUICK and not LOW:bake(M,places);say('baked')
 if os.environ.get('CAR_DUMP'):import pickle;pickle.dump(M.g,open(os.environ['CAR_DUMP'],'wb'))
 if LOW:fewer(M,dict(tuk=2250,hatch=1950,bike=2050)[name]);bake(M,places,rays=32);M.g['shade']=[];save(M,os.path.join(OUT,f'own-{name}-low.bin'),dict(meta,wheels=places));say('done');return
 U=under(M,places,w=w,l=l,nx=nx,nz=nz) if not QUICK else np.zeros((nz,nx));j,i=np.mgrid[0:nz,0:nx];U=np.clip((U-.05)/.95,0,1)**1.5*np.clip(np.minimum(np.minimum(i,nx-1-i)/8,np.minimum(j,nz-1-j)/10),0,1)
 save(M,os.path.join(OUT,f'own-{name}.bin'),dict(meta,wheels=places,under=[w,l,nx,nz,base64.b64encode(np.round(np.clip(U,0,1)*255).astype('u1').tobytes()).decode()]));say('done')
