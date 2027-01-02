# The three-wheeler: 2.6 m long, 1.3 m wide, a painted steel tub and nose with a black canvas hood. Run through cars-blender.py.
WR=.205;WZ=.98;WX=.56
stuff('canvas','17181a',.68,code='cloth');stuff('hem','0b0b0c',.5);stuff('amberlens','7a3204',.05,code='lens',alpha=.5);stuff('steelrim','8f9396',.34,.85);stuff('mat','1a1a1b',.8,code='grain');stuff('grey','3c3e41',.5,.6);stuff('vinyl','3b1412',.45,code='cloth')
M=Model();U4=lambda p,e:np.asarray(p,float)*np.array([e,1,1])
def pair(f):f(1);f(-1)
def quads(rows,mirror=True,cap=None,crease={}):
 # A cage from rows of points, the first column on the middle line, mirrored to the other side.
 V=[];F=[];key={};cr={}
 def v(p):
  k=tuple(np.round(p,4)+0.)
  if k not in key:key[k]=len(V);V.append(k)
  return key[k]
 for m in (1,-1):
  I=[[v(U4(p,m)) for p in r] for r in rows]
  for j in range(len(rows)-1):
   for i in range(len(rows[0])-1):q=(I[j][i],I[j][i+1],I[j+1][i+1],I[j+1][i]);F.append(q if m>0 else q[::-1])
  for (j,w) in crease.items():
   for i in range(len(rows[0])-1):cr[(I[j][i],I[j][i+1])]=w
  if cap:
   K=[[v(U4(p,m)) for p in r] for r in cap]
   for j in range(len(cap)-1):
    for i in range(len(cap[0])-1):q=(K[j][i],K[j][i+1],K[j+1][i+1],K[j+1][i]);F.append(q if m>0 else q[::-1])
 return V,F,cr
def turned(S,ref):
 # Makes sure the skin faces away from a place inside it.
 c=S.P[S.T].mean(1);n=np.cross(S.P[S.T[:,1]]-S.P[S.T[:,0]],S.P[S.T[:,2]]-S.P[S.T[:,0]]);return ((c-np.array(ref))*n).sum()>0
def build(rows,ref,level,fine,cap=None,crease={}):
 V,F,cr=quads(rows,cap=cap,crease=crease);S=Skin(V,F,cr,level,fine)
 if not turned(S,ref):S=Skin(V,[f[::-1] for f in F],cr,level,fine)
 return S
def probe(S):
 def hit(o,d):
  p,n,i,_=S.tree.ray_cast(Vector(o),Vector(d),9)
  if p is None:raise ValueError((o,d))
  P,N_=S.near(np.array([p]));return P[0],N_[0]
 return hit
X=lambda P:np.abs(P[:,0])
away=lambda f,where:(lambda P:np.where(where(P),f(P),1.))
def inside(S,names,mat,d=.014,bend=None):
 T=np.concatenate([S.part(n) for n in names]);V,inv=np.unique(T,return_inverse=True);P,N_=S.near(S.P[V])
 if bend:P,N_=bend(P,N_)
 M.add(P-N_*d,-N_,inv.reshape(-1,3)[:,::-1],mat)

# ------------------------------------------------------------ the tub behind: back panel, sides, wheel arches
PLAN=[(0,-1.300),(.22,-1.297),(.44,-1.290),(.565,-1.272),(.628,-1.205),(.640,-1.06),(.642,-.80),(.640,-.56),(.630,-.40)]
ROW=[(.295,-.03),(.305,-.004),(.40,.002),(.58,.006),(.78,.004),(.885,-.001),(.905,-.016),(.895,-.035)]
def ring(y,o):
 out=[]
 for i,(x,z) in enumerate(PLAN):a=min(1,max(0,(i-2)/2.5));n=unit(np.array([math.sin(a*pi/2),0,-math.cos(a*pi/2)]));out.append(np.array([x,y,z])+n*o*(1 if x>0 else 1))
 out[0][0]=0;return out
TUB=build([ring(y,o) for y,o in ROW],(0,.6,-.8),2,5,crease={1:.6,5:.5,6:.3})
h1=probe(TUB);back=lambda x,y:h1((x,y,-3),(0,0,1));side=lambda z,y,e=1:h1((e*3,y,z),(-e,0,0))
arch=lambda P:np.hypot(P[:,2]+WZ,P[:,1]-.215);SI=lambda P:X(P)>.5;RE=lambda P:P[:,2]<-1.1
pr=lambda P:X(P)+np.maximum(0,P[:,2]+1.27)
TUB.cut(away(lambda P:arch(P)-.262,lambda P:SI(P)&(P[:,2]>-1.262)),'hole',size=.06);TUB.drop('hole')
TUB.cut(away(lambda P:arch(P)-.298,lambda P:SI(P)&(P[:,2]>-1.27)),'flare',['paint'],size=.06)
DOOR=outline([(-.5,.365),(.405,.365),(.405,.855),(-.5,.855)],.03);TUB.cut(away(lambda P:DOOR(X(P),P[:,1]),RE),'door',['paint'],size=.08)
VENT=outline([(-.5,.455),(.285,.455),(.285,.635),(-.5,.635)],.022);TUB.cut(away(lambda P:VENT(X(P),P[:,1]),RE),'vent',['door'],size=.06)
LAMP=outline([(.455,.50),(.572,.50),(.572,.80),(.455,.80)],.016);TUB.cut(away(lambda P:LAMP(pr(P),P[:,1]),RE),'bezel',['paint'],size=.05)
LENS=outline([(.467,.512),(.560,.512),(.560,.788),(.467,.788)],.01);lens=away(lambda P:LENS(pr(P),P[:,1]),RE);TUB.cut(lens,'lensR',['bezel'],size=.05)
TUB.cut(away(lambda P:np.abs(P[:,1]-.622)-.036,RE),'lensA',['lensR'],size=.05);TUB.cut(away(lambda P:P[:,1]-.586,RE),'lensW',['lensR'],size=.05)
say('tub',len(TUB.T));thin(TUB,tol=.0015,turn=8,line=.0008);say('tub',len(TUB.T))
panel(M,TUB,'paint','paint',gap=.0008,roll=.0025,deep=.012)
panel(M,TUB,'flare','paint',gap=.0005,roll=.005,deep=.03,lift=.011,wall='paint')
panel(M,TUB,'door','paint',gap=.0025,roll=.003,deep=.016,floor=True)
panel(M,TUB,'vent','paint',gap=0,roll=.002,deep=.004,lift=-.012)
panel(M,TUB,'bezel','black',gap=.0006,roll=.003,deep=.016,lift=.006,wall='black')
for n,m in (('lensR','redlens'),('lensA','amberlens'),('lensW','whitelens')):panel(M,TUB,n,m,gap=.0006,roll=0,lift=.006,group='glass')
def bucket(S,names,mat,deep,wall):
 T=np.concatenate([S.part(n) for n in names]);V,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);P,N_=S.near(S.P[V]);M.add(P-N_*deep,N_,T,mat)
 E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);have={(int(a),int(b)) for a,b in E};B=[(a,b) for a,b in have if (b,a) not in have];Q=[];H=[];t=[]
 for a,b in B:i=np.cross(unit(N_[a]+N_[b]),unit(P[b]-P[a]));k=len(Q);Q+=[P[a],P[b],P[b]-N_[b]*deep,P[a]-N_[a]*deep];H+=[i]*4;t+=[(k,k+2,k+1),(k,k+3,k+2)]
 M.add(Q,H,t,wall)
bucket(TUB,['lensR'],'redback',.03,'redback');bucket(TUB,['lensA'],'bowl',.03,'bowl');bucket(TUB,['lensW'],'bowl',.03,'bowl')
def frame(q):a=unit(np.cross([0,1,0],q));return np.stack([a,np.cross(q,a),q],1)
def rear(e):
 for y,m,r in ((.722,'brake',.026),(.622,'amber',.019),(.548,'reverse',.019)):
  P,q=back(.513,y);P=U4(P,e);M.lathe([(0,.014),(r*.6,.011),(r*.95,.0),(r,-.01)],P-np.array([0,0,-.022]),'z',m,12,flip=False)
 # lamp bolts, round reflectors, ribs pressed into the sides
 P,q=back(.36,.405);P=U4(P,e);ring_=lambda r,d:[P+np.array([math.cos(a)*r,math.sin(a)*r,-d]) for a in np.arange(18)/18*2*pi];M.grid([ring_(.030,0),ring_(.030,.006),ring_(.026,.008)],'chrome',closeU=True);M.grid([ring_(.026,.007),ring_(.014,.010),ring_(.0005,.011)],'reflect',closeU=True)
 for y in (.845,.725):
  L=[side(z,y)[0]+side(z,y)[1]*.001 for z in np.linspace(-.44,-1.17,12)];M.tube([U4(p,e) for p in L],[(.0035,.0035)]+[(.005,.011)]*10+[(.0035,.0035)],'paint',8)
 # the edge at the passenger's opening, a grab bar by it, the step
 L=[h1((3,y,-.408),(-1,0,0))[0] for y in np.linspace(.335,.88,7)];M.tube([U4(p,e)+np.array([0,0,.006]) for p in L],.011,'paint',8)
 M.tube([U4(p,e) for p in smooth([(.60,.90,-.43),(.60,.97,-.40),(.60,1.20,-.37),(.60,1.46,-.37),(.58,1.53,-.38)],3)],.0125,'black',8)
 # mudguard inside the arch, rubber flap
 a=np.linspace(-.25,pi+.1,13);M.grid([[np.array([e*x,.215+math.sin(t)*r,-WZ+math.cos(t)*r]) for t in a] for x,r in ((.636,.264),(.60,.268),(.47,.268),(.455,.20))],'liner',flip=e>0)
 M.box((e*.56,.175,-1.262),(.083,.095,.004),'rubber',.003,1);M.box((e*.56,.285,-1.264),(.085,.012,.008),'steel',.003,1)
pair(rear)
for k in range(5):
 y=.483+k*.031;P,q=back(0,y);L=[np.array([0,y,back(x,y)[0][2]+.010])*[0,1,1]+np.array([x,0,0]) for x in np.linspace(-.262,.262,7)]
 M.grid([[p+np.array([0,a,b]) for a,b in ((.012,.000),(.010,-.006),(-.002,-.0155),(-.008,-.0165),(-.009,-.013),(-.004,-.006))] for p in L],'paint',flip=False);M.grid([[p+np.array([0,a,b]) for a,b in ((-.004,-.004),(-.020,.0015))] for p in L],'gap',flip=False)
# plate, its lamp, two hinges and a handle on the engine door
py=.755;P,q=back(0,py);pz=P+np.array([0,0,-.007]);W_,H_=.150,.066;M.box(pz,(W_+.008,H_+.008,.004),'plastic',.003,1);M.add([pz+np.array([a*W_,b*H_,-.0052]) for b in (-1,1) for a in (-1,1)],[[0,0,-1.]]*4,[(0,3,1),(0,2,3)],'plateR');REARPLATE=[0,float(pz[1]),W_*2,H_*2]
M.box(pz+np.array([0,.094,-.018]),(.045,.014,.020),'black',.008,1)
for e in (1,-1):
 for a in (-1,1):M.box(pz+np.array([e*.118,a*.045,-.006]),(.0045,.0045,.003),'steel',.002,1)
 P,q=back(e*.30,.852);M.box(P+np.array([0,0,-.006]),(.028,.014,.005),'paint',.003,1);M.tube([P+np.array([-.028,0,-.012]),P+np.array([.028,0,-.012])],.006,'steel',8)
P,q=back(0,.392);M.box(P+np.array([0,0,-.006]),(.022,.016,.005),'black',.004,1);M.lathe([(0,.014),(.008,.012),(.009,0)],P+np.array([0,0,-.022]),'z','chrome',10)
# the bar at the back
bar=smooth([(-.585,.375,-1.24),(-.60,.352,-1.315),(-.54,.342,-1.352),(-.2,.342,-1.36),(.2,.342,-1.36),(.54,.342,-1.352),(.60,.352,-1.315),(.585,.375,-1.24)],4);M.tube(bar,.0165,'grey',10)
for e in (1,-1):M.tube([(e*.30,.342,-1.358),(e*.30,.40,-1.335),(e*.30,.43,-1.296)],.011,'grey',8)
inside(TUB,['paint','door','vent','bezel','lensR','lensA','lensW'],'cabin',.016)

# ------------------------------------------------------------ the hood: canvas over steel hoops
HP=[(.598,.86),(.612,.50),(.622,.10),(.632,-.40),(.640,-.80),(.642,-1.07),(.622,-1.20),(.540,-1.262),(.37,-1.284),(.19,-1.290),(0,-1.292)]
HR=[(.872,.008,0),(1.0,.006,.006),(1.2,.0,.022),(1.40,-.012,.055),(1.535,-.040,.105),(1.615,-.098,.170)]
def hring(y,o,b):
 out=[]
 for i,(x,z) in enumerate(HP):
  s=min(1,max(0,(8-i)/3)) if i>4 else 1;w=min(1,max(0,(i-4)/3.));d=-.045*max(0,(z-.25)/.61)**1.6*(y-.87)/.75
  out.append(np.array([max(0,x+o*s*(x/.64)),y+d-(.010 if i>7 and y>1.6 else 0),z+b*w]))
 out[-1][0]=0;return out
rows=[hring(*r) for r in HR];U=[0,.31,.60,.84,1];cap=[]
for k in range(6):
 e=rows[-1][k];cap.append([np.array([e[0]*u,e[1]+(.088 if k<5 else .078)*(1-u**2.4),e[2]+(.03 if k==0 else 0)*(1-u*u)]) for u in U])
cap.append([rows[-1][10-a]+np.array([0,.0 ,0]) for a in range(5)])
HOOD=build(rows,(0,1.2,-.3),3,5,cap=cap,crease={0:.8});h2=probe(HOOD);hside=lambda z,y,e=1:h2((e*3,y,z),(-e,0,0));hback=lambda x,y:h2((x,y,-3),(0,0,1));htop=lambda x,z:h2((x,3,z),(0,-1,0))
OPEN=outline([(-.400,.5),(-.400,1.43,.07),(-.33,1.497,.05),(.70,1.468,.04),(1.2,1.44,0),(1.2,.5)],.03)
HOOD.cut(away(lambda P:OPEN(P[:,2],P[:,1]),lambda P:X(P)>.3),'hole',size=.07);HOOD.drop('hole')
WIN=outline([(-.5,1.085),(.245,1.085),(.245,1.345),(-.5,1.345)],.045);win=away(lambda P:WIN(X(P),P[:,1]),lambda P:P[:,2]<-1.0);HOOD.cut(win,'seam',['paint'],size=.06);HOOD.cut(lambda P:win(P)+.016,'pane',['seam'],size=.06)
HZ=[-1.16,-.74,-.36,.08,.50,.86]
def sag(P):
 # The canvas hangs a little between its hoops, and puckers along the hem and at the corners.
 z,y=P[:,2],P[:,1];i=np.clip(np.searchsorted(HZ,z)-1,0,len(HZ)-2);a=np.array(HZ)[i];b=np.array(HZ)[i+1];t=np.clip((z-a)/(b-a),0,1);roof=np.clip((y-1.45)/.16,0,1);wall=(1-roof)*np.clip((X(P)-.5)/.1,0,1)
 d=.011*np.sin(pi*t)**1.4*roof*(1.1-X(P)*.6)+.006*np.sin(pi*t)*wall*np.clip((y-.9)/.2,0,1)
 d+=.0022*np.sin(z*41+np.sin(y*9)*1.6)*np.exp(-np.maximum(0,y-.89)/.10)+.0016*np.sin((X(P)+z)*33+y*7)*roof
 b_=np.clip((-1.15-z)/.05,0,1)*(1-roof);d+=b_*(.0035*np.sin(P[:,0]*7.5+y*14)*np.clip((1.5-y)/.3,0,1)+.0018*np.sin(P[:,0]*31)*np.exp(-np.maximum(0,y-.89)/.07));return d
def bend(P,N_):
 e=.004;d=sag(P);G=np.stack([(sag(P+np.eye(3)[k]*e)-sag(P-np.eye(3)[k]*e))/(2*e) for k in range(3)],1);G-=(G*N_).sum(1,keepdims=True)*N_;return P-N_*d[:,None],unit(N_+G)
HOOD.refine(lambda P:P[:,1]*0,.085,None,band=9) if False else None
say('hood',len(HOOD.T));thin(HOOD,tol=.0022,turn=6,line=.001,longest=.085);say('hood',len(HOOD.T),HOOD.P.min(0).round(3),HOOD.P.max(0).round(3))
panel(M,HOOD,'paint','canvas',gap=0,roll=.003,deep=.008,wall='hem',bend=bend);panel(M,HOOD,'seam','hem',gap=0,roll=.003,deep=.006,lift=.004,wall='hem');panel(M,HOOD,'pane','dark',gap=0,roll=0,group='glass',lift=.001)
inside(HOOD,['paint','seam'],'roofcloth',.010,bend)
# piping over the hoops, along the hem, and the hoops themselves inside
def across(z,o=.0005,n=11):
 L=[]
 for y in np.linspace(1.50,1.60,3):L.append(hside(z,y))
 for x in np.linspace(.50,0,n//2+1):L.append(htop(x,z))
 return [p+n_*o for p,n_ in L]
for z in (-.74,-.36,.08,.50):
 L=across(z);L=L+[p*[-1,1,1] for p in L[::-1][1:]];M.tube(L,(.0065,.0045),'hem',6)
 if z>-.5 or True:M.tube([p-np.array([p[0]*.028,.022,0]) for p in L],.010,'black',6)
def sides(e):
 for z in (-.74,):M.tube([U4(hside(z,y)[0]+hside(z,y)[1]*.0005,e) for y in np.linspace(.885,1.5,7)],(.0045,.0065),'hem',6,up=(1,0,0))
 L=[hside(z,.887)[0]+hside(z,.887)[1]*.003 for z in np.linspace(-.42,-1.15,8)]+[hback(x,.887)[0]+hback(x,.887)[1]*.003 for x in (.56,.4,.2,0)];M.tube([U4(p,e) for p in L],.0055,'hem',6)
 for z in (-.50,-.66,-.84,-1.02,):P,q=hside(z,.905);M.lathe([(0,.005),(.005,.004),(.007,0)],U4(P,e),'x','chrome',8,flip=e<0) if False else M.box(U4(P+q*.003,e),(.003,.006,.006),'steel',.003,2)
 for x in (.14,.34,.52):P,q=hback(x,.905);M.box(U4(P+q*.003,e),(.006,.006,.003),'steel',.003,2)
 # straps that hold the rear corner, and the gutter over the doorway
 M.tube([U4(hside(z,1.49-max(0,z)*.035)[0]+np.array([.004,0,0]),e) for z in np.linspace(-.30,.80,9)],(.006,.010),'black',6)
 M.tube([U4(p,e) for p in [(.592,1.47,-.36),(.585,1.475,.2),(.575,1.455,.62)]],.0125,'black',8)
pair(sides)

# ------------------------------------------------------------ the nose
NR=[(.962,.455,.735,.60),(.968,.490,.775,.575),(.945,.522,.845,.56),(.84,.538,.965,.55),(.70,.522,1.055,.55),(.56,.478,1.095,.555),(.455,.415,1.088,.57),(.385,.350,1.045,.60),(.355,.30,.985,.63)]
ang=np.radians([0,16,33,50,66,80,90]);
nose_=[[np.array([w*math.sin(a)**.78,y,zs+(zf-zs)*math.cos(a)**.72 if a<pi/2-.01 else zs]) for a in ang] for y,w,zf,zs in NR]
NOSE=build(nose_,(0,.65,.5),2,5,crease={1:.35,2:.3,7:.4});h3=probe(NOSE);ahead=lambda x,y:h3((x,y,3),(0,0,-1));nside=lambda z,y,e=1:h3((e*3,y,z),(-e,0,0))
FR=lambda P:P[:,2]>.7;LX,LY,LR=.268,.715,.083
NOSE.cut(away(lambda P:np.hypot(X(P)-LX,P[:,1]-LY)-LR,FR),'hole',size=.05);NOSE.drop('hole')
SL=outline([(-.5,.475),(.175,.475),(.205,.565),(-.5,.565)],.02);NOSE.cut(away(lambda P:SL(X(P),P[:,1]),FR),'slot',['paint'],size=.06)
LID=outline([(-.5,.60),(.145,.60),(.165,.90),(-.5,.90)],.03);NOSE.cut(away(lambda P:LID(X(P),P[:,1]),FR),'lid',['paint'],size=.07)
thin(NOSE,tol=.0015,turn=7,line=.0008);say('nose',len(NOSE.T))
panel(M,NOSE,'paint','paint',gap=.0008,roll=.0025,deep=.012);panel(M,NOSE,'lid','paint',gap=.0022,roll=.003,deep=.014,floor=True);bucket(NOSE,['slot'],'mesh',.02,'black');inside(NOSE,['paint','lid'],'cabin',.014)
for y in (.498,.520,.542):M.tube([ahead(x,y)[0]-np.array([0,0,.006]) for x in np.linspace(-.18,.18,7)],(.010,.0035),'black',6)
def face(e):
 P,q=ahead(LX,LY);c=np.array([e*LX,LY,P[2]-.012])
 M.lathe([(LR+.012,-.035),(LR+.010,.004),(LR+.004,.014),(LR-.006,.014),(LR-.010,.004)],c,'z','chrome',28);M.lathe([(LR-.008,.004),(LR-.02,-.03),(.03,-.07),(.0,-.072)],c,'z','bowl',20);M.lathe([(.018,-.05),(.018,-.018),(.010,-.010),(0,-.008)],c,'z','head',12)
 M.lathe([(LR-.008,.006),(LR-.03,.018),(.03,.027),(.0005,.029)],c,'z','whitelens',24,'glass')
 P,q=ahead(.415,.70) if False else ahead(.43,.745);P=U4(P+q*.008,e);q=U4(q,e);M.box(P,(.026,.018,.012),'black',.008,1,turn=frame(q));M.box(P+q*.011,(.021,.013,.008),'amber',.006,2,turn=frame(q))
 M.tube([U4(p,e) for p in [nside(z,y)[0]+np.array([0,0,-.004]) for z,y in ((.565,.945),(.56,.84),(.56,.70),(.565,.56),(.585,.46))]],.009,'paint',6)
pair(face)
P,q=ahead(0,.640);pf=P+np.array([0,0,.016]);M.box(pf,(.150,.052,.004),'plastic',.003,1);M.box(pf-np.array([0,0,.02]),(.10,.02,.02),'black',0,0);M.add([pf+np.array([a*.142,b*.046,.0052]) for b in (-1,1) for a in (-1,1)],[[0,0,1.]]*4,[(0,1,3),(0,3,2)],'plateF');FRONTPLATE=[0,float(pf[1]),.284,.092]
# dash, bars, windscreen
M.grid([[np.array([x,y,z]) for x in np.linspace(-.47,.47,5)] for y,z in ((.95,.775),(.962,.70),(.95,.60),(.90,.565),(.70,.56),(.40,.57))],'dash',flip=True);M.box((0,.965,.60),(.10,.035,.05),'black',.02,2,turn=rot('x',-25));M.box((.25,.85,.575),(.12,.07,.02),'black',.01,1)
ws=[(.455,.965,.765),(.475,1.05,.752),(.480,1.25,.706),(.470,1.40,.668),(.445,1.478,.648)];L=[np.array(p) for p in smooth(ws,3)];F_=L+[np.array([x,1.483+.006*(1-(x/.44)**2),.655]) for x in np.linspace(.36,-.36,5)]+[p*[-1,1,1] for p in L[::-1]]+[np.array([x,.962,.785]) for x in (-.3,-.1,.1,.3)];M.tube(F_,(.013,.011),'black',8,closed=True,caps=False)
M.grid([[np.array([p[0]*u,p[1],p[2]+.018*(1-u*u)]) for u in np.linspace(-1,1,9)] for p in L[::2]],'clear','glass',flip=True)
M.tube([(-.05,.975,.80),(-.02,1.02,.800),(.10,1.20,.755)],(.005,.004),'rubber',5);M.tube([(.02,1.03,.795),(.13,1.24,.745),(.17,1.33,.722)],(.004,.007),'rubber',5)
def front(e):
 M.tube([U4(p,e) for p in [(.505,.955,.70),(.535,1.10,.665),(.555,1.30,.625),(.565,1.46,.60)]],.0125,'black',8)
 M.tube([U4(p,e) for p in smooth([(.49,1.16,.73),(.58,1.17,.735),(.655,1.185,.74)],3)],.006,'black',6);c=np.array([e*.690,1.20,.742]);M.box(c,(.055,.078,.014),'black',.013,2);M.box(c-np.array([0,0,.0125]),(.048,.071,.003),'mirror',.002,1)
pair(front)
# ------------------------------------------------------------ front wheel: mudguard, arms, spring
G=[]
for a in np.radians(np.linspace(-18,158,15)):
 r=.240;G.append([np.array([x,WR+math.sin(a)*(r+d),WZ+math.cos(a)*(r+d)]) for x,d in ((-.070,-.045),(-.072,-.012),(-.055,.010),(-.022,.018),(.022,.018),(.055,.010),(.072,-.012),(.070,-.045))])
M.grid(G,'paint',flip=False);M.grid([[p-np.array([p[0]*.06,0,0])-unit(p-np.array([p[0],WR,WZ]))*.004 for p in g] for g in G],'liner',flip=True)
for e in (1,-1):M.tube([(e*.085,WR,WZ),(e*.088,.28,WZ-.12),(e*.06,.42,WZ-.13)],[(.016,.012),(.018,.014),(.02,.02)],'grey',8)
M.tube([(0,.40,WZ-.13),(0,.56,WZ-.17),(0,.95,WZ-.28)],.028,'grey',10);M.tube([(.075,.27,WZ-.05),(.07,.45,WZ-.10)],.022,'rubber',8)
# ------------------------------------------------------------ floor, frame, engine
M.box((0,.315,.08),(.575,.012,.50),'mat',.004,1);M.box((0,.325,-.70),(.44,.012,.36),'mat',.004,1);M.box((0,.29,.10),(.56,.016,.48),'liner',.004,1)
for e in (1,-1):M.tube([(e*.60,.305,-.42),(e*.602,.302,.0),(e*.595,.302,.45),(e*.54,.315,.60),(e*.40,.35,.68)],(.020,.024),'paint',8);M.tube([(e*.24,.26,-1.2),(e*.24,.26,.4),(e*.05,.32,.8)],.018,'liner',6)
M.box((-.02,.30,-1.08),(.17,.11,.14),'cast',.03,2);M.lathe([(0,.10),(.085,.10),(.085,.10),(.085,-.10),(.085,-.10),(0,-.10)],(.10,.33,-1.02),'x','cast',16,flip=True);M.box((-.16,.29,-.92),(.06,.06,.10),'rust',.02,1)
for e in (1,-1):M.tube([(e*.12,.245,-1.0),(e*.44,WR,-WZ)],.020,'cast',8);M.tube([(e*.40,.24,-.66),(e*.42,WR,-WZ)],(.024,.03),'liner',8);M.tube([(e*.40,.26,-.92),(e*.39,.50,-.90)],.030,'liner',8)
M.tube(smooth([(.28,.235,-.98),(.28,.225,-1.16),(.275,.225,-1.24)],2),.048,'rust',12);M.tube([(.275,.222,-1.24),(.28,.205,-1.335)],.014,'steel',8)
# ------------------------------------------------------------ seats, rail behind the driver, the driver
bow=lambda P:P+np.stack([0*P[:,0],0*P[:,0],0*P[:,0]],1)
M.box((0,.56,-.80),(.50,.055,.25),'vinyl',.035,2);M.box((0,.84,-1.09),(.50,.20,.05),'vinyl',.035,2,turn=rot('x',-9));M.box((0,.42,-.80),(.52,.10,.24),'cabin',.01,1)
M.box((0,.60,-.06),(.26,.045,.20),'vinyl',.03,2);M.box((0,.44,-.06),(.22,.12,.17),'cabin',.01,1);M.box((0,.86,-.235),(.22,.13,.03),'vinyl',.025,2,turn=rot('x',-8))
M.tube(smooth([(-.56,.33,-.34),(-.56,.90,-.34),(-.50,1.0,-.34),(0,1.0,-.34),(.50,1.0,-.34),(.56,.90,-.34),(.56,.33,-.34)],4),.0125,'black',8);M.tube([(-.56,.68,-.34),(.56,.68,-.34)],.010,'black',8)
M.tube(smooth([(-.33,.985,.40),(-.28,1.0,.45),(-.10,.985,.50),(.10,.985,.50),(.28,1.0,.45),(.33,.985,.40)],3),.012,'steel',8)
for e in (1,-1):M.tube([(e*.335,.984,.395),(e*.25,1.0,.47)],.018,'rubber',8);M.tube([(e*.25,1.0,.49),(e*.33,.99,.44)],.006,'steel',5)
M.box((0,.985,.50),(.09,.035,.04),'black',.02,2)
def person(x,hy,hz):
 tr=[(0,.15,.11,0),(.12,.165,.12,0),(.30,.17,.12,-.01),(.44,.20,.115,-.01),(.51,.19,.09,-.01),(.555,.11,.07,-.005),(.58,.06,.055,0)]
 M.grid([[np.array([x+math.cos(a)*w,hy+y,hz+o+math.sin(a)*d]) for a in np.arange(14)/14*2*pi] for y,w,d,o in tr],'shirt',closeU=True,flip=True)
 n_=np.array([x,hy+.58,hz]);M.tube([n_,n_+[0,.09,.02]],.052,'skin',10);c=n_+np.array([0,.185,.035]);B=lambda s,a,b:[[c+np.array([math.sin(v)*math.cos(u)*s[0],math.cos(v)*s[1],math.sin(v)*math.sin(u)*s[2]])+np.array([0,a,b]) for u in np.arange(14)/14*2*pi] for v in np.linspace(.01,pi-.01,9)]
 M.grid(B((.074,.118,.095),0,0),'skin',closeU=True,flip=False);M.grid(B((.082,.112,.103),.018,-.014)[:6],'hair',closeU=True,flip=False)
 for s in (1,-1):
  sh=np.array([x+s*.185,hy+.50,hz]);hand=np.array([x+s*.30,.995,.43]);el=np.array([x+s*.27,hy+.26,hz+.20]);M.tube(smooth([sh,el,hand],4),[.055,.053,.05,.047,.043,.040,.036,.032,.030],'skin',8);M.tube(smooth([sh,(sh+el)/2,sh*.3+el*.7],2),[.062,.061,.06,.058,.056],'shirt',9)
  M.tube(smooth([(x+s*.09,hy+.05,hz+.02),(x+s*.13,hy+.07,hz+.36),(x+s*.13,hy-.15,hz+.44),(x+s*.13,.36,hz+.46)],3),[.085]*2+[.08,.075,.068,.06,.055,.05,.048,.046],'dash',9);M.box((x+s*.13,.345,hz+.50),(.042,.03,.11),'black',.02,2)
person(0,.64,-.10)
# ------------------------------------------------------------ wheels: small pressed steel rims
def wheel(R_,rim,half,seg=32):
 prof=[(rim+.002,-half*.72),(rim+.012,-half*.92),(rim+.038,-half*1.04),(R_-.028,-half*1.02),(R_-.010,-half*.90),(R_-.002,-half*.66),(R_,-half*.3)];prof+=[(a,-b) for a,b in prof[::-1]]
 M.lathe(prof,(0,0,0),'x','tyre',seg,'wheel',flip=True);o=half*.72
 for s in (1,-1):M.lathe([(rim+.004,s*(o+.004)),(rim,s*(o+.008)),(rim-.008,s*(o+.005)),(rim-.012,s*(o-.012)),(rim-.016,s*.006),(rim-.03,s*.004)],(0,0,0),'x','steelrim',seg,'wheel',flip=s>0);M.lathe([(rim-.03,s*.004),(rim*.62,s*.018),(rim*.42,s*.022),(rim*.30,s*.022),(rim*.28,s*.040),(rim*.16,s*.050),(0,s*.052)],(0,0,0),'x','steelrim',20,'wheel',flip=s>0)
 for s in (1,-1):
  for i in range(4):
   A=(i+.5)/4*2*pi;M.lathe([(0,.010*s),(.006,.009*s),(.007,0)],(s*.020,math.sin(A)*rim*.5,math.cos(A)*rim*.5),'x','steel',6,'wheel',flip=s>0);A+=pi/4;M.lathe([(0,.0016*s),(.0105,.0012*s)],(s*.014,math.sin(A)*rim*.66,math.cos(A)*rim*.66),'x','gap',10,'wheel',flip=s>0)
wheel(WR,.108,.048)
PLACES=[[0,WR,WZ,0],[WX,WR,-WZ,0],[-WX,WR,-WZ,1]];say('parts')
# The shape that throws the shadow.
for S_ in (TUB,HOOD,NOSE):
 P,q=S_.near(S_.P);M.add(P-q*.006,q,S_.T,'black','shade')
M.box((0,.31,.05),(.57,.02,.55),'black',0,0,'shade');M.box((0,.62,-.80),(.5,.3,.3),'black',0,0,'shade');M.tube([(0,.6,-.1),(0,1.2,-.1)],.17,'black',8,'shade');M.tube([(0,1.25,-.07),(0,1.48,-.07)],.10,'black',8,'shade')
for x,y,z,_ in PLACES:M.lathe([(0,-.05),(WR-.004,-.05),(WR-.004,.05),(0,.05)],(x,y,z),'x','black',16,'shade',flip=True)
from collections import Counter
c=Counter()
for P,N_,T,m,_ in M.g['body']:c[m]+=len(T)
say(dict(c))
if not QUICK:bake(M,PLACES);say('baked')
import base64
if os.environ.get('CAR_DUMP'):import pickle;pickle.dump(M.g,open(os.environ['CAR_DUMP'],'wb'))
W2,L2=1.1,1.9;U=under(M,PLACES,w=W2,l=L2,nx=40,nz=68) if not QUICK else np.zeros((68,40));nz,nx=U.shape
j_,i_=np.mgrid[0:nz,0:nx];U=np.clip((U-.05)/.95,0,1)**1.5*np.clip(np.minimum(np.minimum(i_,nx-1-i_)/7,np.minimum(j_,nz-1-j_)/8),0,1)
save(M,os.path.join(OUT,'own-tuk.bin'),dict(wheels=PLACES,radius=WR,axle=WZ,rim=.108,tread=.048,middle=WX,rear=REARPLATE,front=FRONTPLATE,under=[W2,L2,nx,nz,base64.b64encode(np.round(np.clip(U,0,1)*255).astype('u1').tobytes()).decode()]));say('done')
