# The sport utility vehicle: 4.68 m long, 1.94 m wide, seven seats. Run through cars-blender.py.
# Columns run from the middle of the nose along the side to the middle of the tail, rows from the sill up to the roof's edge.
PLAN=[(0,2.345),(.33,2.34),(.62,2.295),(.815,2.20),(.93,2.03),(.95,1.80),(.967,1.45),(.971,1.0),(.975,.35),(.975,-.38),(.973,-1.04),(.97,-1.5),(.962,-1.94),(.935,-2.20),(.81,-2.30),(.61,-2.335),(.33,-2.355),(0,-2.36)]
R=12 # rows: 0 turned under, 1 sill, 2 low door, 3 mid, 4 bumper edge, 5 above it, 6 hollow, 7 shoulder, 8 belt, 9 glass foot, 10 glass head, 11 roof edge
SIDE=[(-.17,.35),(-.075,.335),(-.036,.46),(-.014,.60),(-.003,.72),(0,.79),(-.002,.87),(-.011,.965),(-.035,1.085),(-.062,1.15),(-.222,1.60),(-.292,1.705)]
NOSE=[(-.16,.40),(-.07,.385),(-.01,.47),(0,.60),(-.006,.70),(-.014,.76),(-.03,.84),(-.045,.935),(-.08,1.015),(-.145,1.055),(-.28,1.082),(-.47,1.102)]
TAIL=[(.16,.43),(.05,.415),(.008,.52),(0,.63),(.004,.738),(.07,.766),(.066,.86),(.06,.985),(.082,1.11),(.112,1.18),(.30,1.60),(.375,1.708)]
# The top of the front wing and bonnet, by column: [row] -> x, y, z
TOP={4:{8:(.91,1.03,2.0),9:(.86,1.066,1.94),10:(.79,1.086,1.85),11:(.72,1.10,1.74)},
 5:{7:(.95,.955,1.79),8:(.93,1.06,1.77),9:(.89,1.095,1.74),10:(.83,1.112,1.70),11:(.755,1.122,1.62)},
 6:{7:(.967,.965,1.45),8:(.945,1.076,1.44),9:(.907,1.115,1.42),10:(.85,1.132,1.40),11:(.775,1.143,1.34)},
 7:{8:(.95,1.085,1.0),9:(.912,1.13,.97),10:(.865,1.152,.95),11:(.795,1.17,.93)},
 8:{9:(.912,1.15,.40),10:(.768,1.575,.30),11:(.69,1.69,.19)},
 9:{9:(.913,1.155,-.38),10:(.752,1.628,-.38),11:(.683,1.742,-.38)},10:{9:(.911,1.165,-1.04),10:(.748,1.625,-1.04),11:(.679,1.742,-1.04)},
 11:{9:(.908,1.18,-1.48),10:(.744,1.61,-1.43),11:(.674,1.73,-1.42)},12:{8:(.942,1.115,-1.93),9:(.895,1.195,-1.89),10:(.735,1.59,-1.84),11:(.668,1.706,-1.80)},
 13:{7:(.92,.985,-2.135),8:(.895,1.12,-2.105),9:(.845,1.20,-2.05),10:(.695,1.60,-1.955),11:(.625,1.703,-1.89)}}
def cage():
 B=[[None]*18 for _ in range(R)]
 for i,(x,z) in enumerate(PLAN):
  for j in range(R):
   if 5<=i<=12:p=(x+SIDE[j][0],SIDE[j][1],z)
   elif i<4:
    d,y=NOSE[j];k=1+SIDE[j][0]*(.5 if j<9 else .35)/.97;p=(x*k,y,z+d)
   elif i>13:
    d,y=TAIL[j];k=1+SIDE[j][0]*(.9 if j>7 else .5)/.97;p=(x*k,y-(.012*(x/.81)**2 if j==11 else 0),z+d)
   elif i==4:p=(x+SIDE[j][0]*.9,(SIDE[j][1]+NOSE[j][1])/2,z+NOSE[j][0]*.6)
   else:p=(x+SIDE[j][0]*.9,(SIDE[j][1]+TAIL[j][1])/2,z+TAIL[j][0]*.55)
   if i in TOP and j in TOP[i]:p=TOP[i][j]
   B[j][i]=np.array(p,float)
 return B
def skin(level,fine):
 B=cage();V=[];F=[];key={};cr={}
 def v(p):
  k=tuple(np.round(p,4)+0.)
  if k not in key:key[k]=len(V);V.append(k)
  return key[k]
 U=[0,.37,.68,.89,1];crown=[0,.032,.036,.036,.03,.034,.035,.033,.026,0];bow=[0,.10,.10,.13,.10,0,0,-.03,-.07,0]
 C=[[None]*5 for _ in range(10)]
 for k in range(10):
  e=B[R-1][k+4]
  for a in range(5):
   u=U[a];C[k][a]=e*np.array([u,1,1])+np.array([0,crown[k]*(1-u*u),bow[k]*(1-u*u)])
 C[0]=[B[R-1][a] for a in range(5)];C[9]=[B[R-1][17-a] for a in range(5)]
 for m in (1,-1):
  q=np.array([m,1,1]);f=(lambda *p:F.append(p)) if m>0 else (lambda *p:F.append(p[::-1]))
  I=[[v(p*q) for p in row] for row in B];K=[[v(p*q) for p in row] for row in C]
  for j in range(R-1):
   for i in range(17):f(I[j][i],I[j][i+1],I[j+1][i+1],I[j+1][i])
  for k in range(9):
   for a in range(4):f(K[k][a],K[k][a+1],K[k+1][a+1],K[k+1][a])
  for a in range(4):cr[(K[3][a],K[3][a+1])]=.75;cr[(K[4][a],K[4][a+1])]=.35;cr[(K[8][a],K[8][a+1])]=.2
  for i in range(17):
   if i>12:cr[(I[4][i],I[4][i+1])]=.55;cr[(I[5][i],I[5][i+1])]=.55
   if 5<=i<13:cr[(I[7][i],I[7][i+1])]=.4
   if i>12:cr[(I[7][i],I[7][i+1])]=.35;cr[(I[9][i],I[9][i+1])]=.25
   if i>7:cr[(I[11][i],I[11][i+1])]=.2
   cr[(I[1][i],I[1][i+1])]=.5
 return Skin(V,F,cr,level,fine)
S=skin(2,4);say('skin',len(S.T),S.P.min(0).round(3),S.P.max(0).round(3))
M=Model()
WZ=1.45;WR=.38;WX=.845
if 'clay' in ARG:
 V=np.unique(S.T);M.add(S.P,S.near(S.P)[1],S.T,'paint')
 save(M,os.path.join(OUT,'own-suv.bin'),dict(wheels=[],radius=WR,axle=WZ));sys.exit()

# ------------------------------------------------------------ places on the skin
def hit(o,d):
 p,n,i,_=S.tree.ray_cast(Vector(o),Vector(d),9)
 if p is None:raise ValueError((o,d))
 P,N_=S.near(np.array([p]));return P[0],N_[0]
back=lambda x,y:hit((x,y,-5),(0,0,1))
ahead=lambda x,y:hit((x,y,5),(0,0,-1))
side=lambda z,y,e=1:hit((e*5,y,z),(-e,0,0))
top=lambda x,z:hit((x,5,z),(0,-1,0))
ys=np.linspace(.45,1.68,42);zt=table([(y,back(.45,y)[0][2]) for y in ys]);zf=table([(y,ahead(.45,y)[0][2]) for y in np.linspace(.45,1.0,22)])
X=lambda P:np.abs(P[:,0])
pr=lambda P:X(P)+np.maximum(0,P[:,2]-zt(P[:,1])-.02)   # distance from the middle of the tail, on round the corner
pf=lambda P:X(P)+np.maximum(0,zf(P[:,1])-.05-P[:,2])   # the same round the nose
def tail(p,y,e=1,c=(.60,-1.90)):
 lo,hi=0.,pi*.5;f=lambda a:hit((c[0],y,c[1]),(math.sin(a),0,-math.cos(a)))
 if p<=c[0]-.01:P,n=back(p,y)
 else:
  for _ in range(18):
   a=(lo+hi)/2;P,n=f(a)
   if pr(P[None])[0]<p:lo=a
   else:hi=a
 return P*np.array([e,1,1]),n*np.array([e,1,1])
def nose(p,y,e=1,c=(.55,1.75)):
 lo,hi=0.,pi*.5;f=lambda a:hit((c[0],y,c[1]),(math.sin(a),0,math.cos(a)))
 if p<=c[0]-.01:P,n=ahead(p,y)
 else:
  for _ in range(18):
   a=(lo+hi)/2;P,n=f(a)
   if pf(P[None])[0]<p:lo=a
   else:hi=a
 return P*np.array([e,1,1]),n*np.array([e,1,1])
def pair(f):f(1);f(-1)
away=lambda f,where:(lambda P:np.where(where(P),f(P),1.))
smax=lambda a,b,k=.02:np.maximum(a,b)+np.maximum(k-abs(a-b),0)**2/(4*k)
RE=lambda P:P[:,2]<-1.3
FR=lambda P:P[:,2]>1.2
SI=lambda P:X(P)>.5

# ------------------------------------------------------------ where the parts meet
AR=.437;AY=.385
arch=lambda P:np.hypot(abs(P[:,2])-WZ,P[:,1]-AY)
S.cut(away(lambda P:arch(P)-AR,SI),'hole',size=.16)
S.drop('hole')
rb=table([(0,.60),(.60,.60),(.74,.655),(.93,.655),(1.10,.60),(1.5,.55)]);fb=table([(0,.47),(.5,.47),(.8,.52),(1.1,.55),(1.5,.55)])
def clad(P):
 z=P[:,2];s=np.minimum(P[:,1]-np.interp(abs(z),[0,.9,1.2],[.475,.485,.50]),np.hypot(abs(z)-WZ,P[:,1]-AY)-(AR+.052));s=np.where(X(P)>.55,s,1.);s=np.where(abs(z)>WZ+.2,np.minimum(s,np.where(z<0,P[:,1]-rb(pr(P)),P[:,1]-fb(pf(P)))),s);return s
S.cut(clad,'clad',['paint'],size=.16)
yb=table([(0,.752),(.76,.752),(.83,.80),(.93,.853),(1.02,.853),(1.3,.80),(1.6,.765)])
S.cut(away(lambda P:P[:,1]-yb(pr(P)),lambda P:P[:,2]<-1.45),'bumperR',['paint'],size=.16)
yf=table([(0,.86),(.5,.86),(.62,.80),(1.0,.80),(1.5,.74)])
S.cut(away(lambda P:P[:,1]-yf(pf(P)),lambda P:P[:,2]>1.45),'bumperF',['paint'],size=.16)
DLO=outline([(.845,1.178),(.20,1.578),(-.25,1.632),(-.95,1.634),(-1.50,1.605),(-1.79,1.548,.05),(-1.975,1.335,.03),(-1.88,1.262,.05),(-1.25,1.222)],.03)
dlo=away(lambda P:DLO(P[:,2],P[:,1]),lambda P:X(P)>.6)
S.cut(dlo,'dlo',['paint'],size=.16)
lean=lambda P,a,b:P[:,2]-(a+(b-a)*(P[:,1]-1.2)/.4)
S.cut(lambda P:smax(dlo(P)+.02,-lean(P,-.335,-.345)),'gF',['dlo'],size=.16)
S.cut(lambda P:smax(smax(dlo(P)+.02,lean(P,-.425,-.415)),-lean(P,-1.15,-1.13)),'gR',['dlo'],size=.16)
S.cut(lambda P:smax(dlo(P)+.02,lean(P,-1.235,-1.20)),'gQ',['dlo'],size=.16)
DF=outline([(.915,1.30),(.895,.92),(.855,.64),(.80,.30),(-.38,.30),(-.38,1.85),(.915,1.85)],.05)
ring=[(-WZ+math.cos(a)*(AR+.05),AY+math.sin(a)*(AR+.05)) for a in np.radians([2,14,26,38,48])]
DR=outline([(-.38,1.85),(-.38,.30),(-.955,.30)]+ring+[(-1.185,1.0,.08),(-1.19,1.85)],.03)
for f,n in ((DF,'F'),(DR,'R')):
 for a,b in (('paint','door'),('clad','clad'),('dlo','dlo')):S.cut(away(lambda P:f(P[:,2],P[:,1]),lambda P:(X(P)>.6)&(P[:,1]<(1.64 if a=='dlo' else 1.19))),b+n,[a],size=.16)
LT=outline([(.455,1.028),(.462,.975),(.60,.935),(.745,.880,.03),(1.00,.866,.03),(1.19,.93,.03),(1.285,1.03),(1.255,1.083),(.96,1.094,.05),(.70,1.066,.05)],.014)
lampT=away(lambda P:LT(pr(P),P[:,1]),RE)
GATE=outline([(-.5,.770),(.765,.770),(.782,1.0),(.778,1.14),(.752,1.25),(.682,1.60),(.66,1.648),(-.5,1.656)],.035)
gate=away(lambda P:GATE(pr(P),P[:,1]),RE)
S.cut(lampT,'lampQ',['paint'],size=.16)
S.cut(gate,'gate',['paint'],size=.16);S.cut(gate,'lampG',['lampQ'],size=.08)
LW=outline([(.40,.99),(.765,.955),(.765,.80),(.40,.80)],.01);S.cut(away(lambda P:LW(pr(P),P[:,1]),RE),'lampW',['lampG'],size=.16)
GB=outline([(-.5,1.200),(.668,1.214),(.588,1.598),(-.5,1.612)],.07)
gb=away(lambda P:GB(X(P),P[:,1]),RE)
S.cut(gb,'fritB',['gate'],size=.16);S.cut(lambda P:gb(P)+.034,'gB',['fritB'],size=.16)
RECESS=outline([(-.5,.812),(.262,.812),(.292,.985),(-.5,.985)],.03)
S.cut(away(lambda P:RECESS(X(P),P[:,1]),RE),'recess',['gate'],size=.09)
S.cut(away(lambda P:outline([(-1.655,.91),(-1.655,1.065),(-1.815,1.065),(-1.815,.91)],.03)(P[:,2],P[:,1]),lambda P:P[:,0]>.6),'flap',['paint'],size=.16)
# the front: bonnet, windscreen, lamps, grille
HOOD=outline([(-.5,1.005),(.80,1.005),(.80,1.62),(.70,2.02),(.50,2.16),(-.5,2.20)],.05)
S.cut(away(lambda P:HOOD(X(P),P[:,2]),lambda P:(P[:,1]>.84)&(P[:,2]>.9)),'hood',['paint'],size=.16)
WS=outline([(-.5,1.0),(.755,.955),(.70,.55),(.612,.215),(-.5,.175)],.05);ws=away(lambda P:WS(X(P),P[:,2]),lambda P:(P[:,1]>1.1)&(P[:,2]>.1))
S.cut(ws,'fritW',['paint','hood'],size=.16);S.cut(lambda P:ws(P)+.03,'gW',['fritW'],size=.16)
LF=outline([(.47,.905),(.52,.832),(.84,.812),(1.14,.90),(1.34,.985),(1.10,.972),(.78,.935)],.02)
S.cut(away(lambda P:LF(pf(P),P[:,1]),FR),'lampF',['paint','bumperF','hood'],size=.09)
GR=outline([(-.5,.63),(.40,.63),(.50,.70),(.44,.85),(.34,.885),(-.5,.895)],.03);S.cut(away(lambda P:GR(pf(P),P[:,1]),FR),'grille',['paint','bumperF','hood'],size=.12)
IN=outline([(-.5,.49),(.50,.49),(.56,.575),(-.5,.59)],.02);S.cut(away(lambda P:IN(pf(P),P[:,1]),FR),'intake',['bumperF','clad'],size=.12)
FG=outline([(.68,.53),(.88,.55),(.90,.66),(.72,.64)],.02);S.cut(away(lambda P:FG(pf(P),P[:,1]),FR),'fog',['bumperF','clad'],size=.09)
say('cut',len(S.T),{n:int((S.L==i).sum()) for i,n in enumerate(S.names)})

import copy
S3=copy.copy(S);S3.L=S.L.copy();S3.L[np.isin(S.L,[S.names.index(n) for n in ('gF','gR','gQ','gB','gW','fritB','fritW')])]=1;S3.L[S3.L!=1]=0;S3.names=['solid','open'];thin(S3,tol=.02,line=.01,turn=35,longest=.5)
thin(S,tol=.003,turn=6.5,line=.0009);say('thinned',len(S.T),{n:int((S.L==i).sum()) for i,n in enumerate(S.names)})

# ------------------------------------------------------------ pressed panels
for n in ('doorF','doorR','flap','hood'):panel(M,S,n,'paint',gap=.0022,roll=.0035,deep=.02,floor=True)
panel(M,S,'paint','paint',gap=.0012,roll=.003,deep=.02)
panel(M,S,'gate','paint',gap=.0028,roll=.004,deep=.03,floor=True)
for n in ('bumperR','bumperF'):panel(M,S,n,'paint',gap=.0012,roll=.004,deep=.022)
for n in ('clad','cladF','cladR'):panel(M,S,n,'plastic',gap=.0008 if n=='clad' else .0022,roll=.004,deep=.022,lift=.005,wall='plastic')
for n in ('dlo','dloF','dloR'):panel(M,S,n,'black',gap=.001,roll=.002,deep=.016,lift=-.004)
panel(M,S,'fritB','black',gap=.0015,roll=.002,deep=.014,lift=-.003);panel(M,S,'fritW','black',gap=.0015,roll=.002,deep=.014,lift=-.003)
panel(M,S,'recess','paint',gap=0,roll=.003,deep=.004,lift=-.024)
for n in ('gF','gR'):panel(M,S,n,'clear' if n=='gF' else 'dark',lift=-.006,gap=-.002,roll=0,group='glass')
panel(M,S,'gQ','dark',lift=-.006,gap=-.002,roll=0,group='glass');panel(M,S,'gB','dark',lift=-.005,gap=-.002,roll=0,group='glass');panel(M,S,'gW','clear',lift=-.005,gap=-.002,roll=0,group='glass')
for n in ('lampQ','lampG'):panel(M,S,n,'redlens',gap=.001,roll=0,group='glass')
panel(M,S,'lampW','whitelens',gap=0,roll=0,group='glass');panel(M,S,'lampF','whitelens',gap=.001,roll=0,group='glass')
# Behind a lens or a grille: the same piece set back, and walls down to it.
def bucket(names,mat,deep,wall):
 T=np.concatenate([S.part(n) for n in names]);V,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);P,N_=S.near(S.P[V]);M.add(P-N_*deep,N_,T,mat)
 E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);have={(int(a),int(b)) for a,b in E};B=[(a,b) for a,b in have if (b,a) not in have];Q=[];H=[];t=[]
 for a,b in B:
  i=np.cross(unit(N_[a]+N_[b]),unit(P[b]-P[a]));k=len(Q);Q+=[P[a],P[b],P[b]-N_[b]*deep,P[a]-N_[a]*deep];H+=[i]*4;t+=[(k,k+2,k+1),(k,k+3,k+2)]
 M.add(Q,H,t,wall)
bucket(['lampQ'],'redback',.05,'redback');bucket(['lampG','lampW'],'redback',.05,'redback')
bucket(['lampF'],'rimdark',.07,'black');bucket(['grille'],'mesh',.03,'black');bucket(['intake'],'mesh',.03,'plastic');bucket(['fog'],'plastic',.02,'plastic')

# ------------------------------------------------------------ rear lamps, behind the lens
def line(points,deep,e=1,f=tail,n=5):
 L=smooth(points,n);out=[]
 for p,y in L:P,q=f(p,y,e);out.append(P-q*deep)
 return np.array(out)
def block(p,y,hp,hy,hd,deep,mat,e,f=tail,r=.003,seg=0):
 P,q=f(p,y,e);a=unit(np.cross([0,1,0],q));b=np.cross(q,a);M.box(P-q*deep,(hp,hy,hd),mat,r,seg,turn=np.stack([a,b,q],1))
def lamps(e):
 # a light guide that runs round the lamp like a hook, and a second one inside it
 M.tube(line([(.795,1.070),(.95,1.076),(1.10,1.070),(1.205,1.055),(1.225,1.03),(1.16,.965),(1.05,.905),(.97,.886),(.80,.893)],.016,e),.0075,'tail',seg=6)
 M.tube(line([(.49,1.018),(.60,1.032),(.765,1.057)],.016,e),.0075,'tail',seg=6)
 M.tube(line([(.805,1.040),(.95,1.046),(1.08,1.040),(1.14,1.02),(1.09,.965),(1.0,.922),(.81,.926)],.03,e,n=4),.005,'redback',seg=5)
 for i in range(5):
  for j in range(2):block(.835+i*.052,.962+j*.040,.0215,.0155,.006,.032,'brake',e)
 for i in range(3):block(.50+i*.056,1.0+i*.007,.022,.010,.006,.034,'brake',e)
 # the clear part low on the tailgate: reversing lamp and indicator, each in its own bowl
 block(.535,.968,.055,.012,.006,.034,'reverse',e,r=.005);block(.69,.935,.062,.019,.006,.034,'amber',e,r=.006);block(.612,.95,.004,.03,.018,.026,'black',e,r=.001)
pair(lamps)
# ------------------------------------------------------------ tailgate: plate, handle bar, wiper, third lamp
py=.893;P,q=back(0,py);up_=unit(np.array([0,1,0])-q*q[1]);tilt=np.stack([[1,0,0],np.cross(q,[1,0,0])*(1 if np.cross(q,[1,0,0])[1]>0 else -1),q],1)
if np.linalg.det(tilt)<0:tilt[:,0]*=-1
pz=P-q*.015;W_,H_=.158,.072
M.box(pz,(W_+.008,H_+.008,.005),'plastic',.004,1,turn=tilt)
g=[pz+q*.0062+np.array([1,0,0])*a*W_+tilt[:,1]*b*H_ for b in (-1,1) for a in (-1,1)];M.add(g,[q]*4,[(0,1,3),(0,3,2)] if np.dot(np.cross(g[1]-g[0],g[3]-g[0]),q)>0 else [(0,3,1),(0,2,3)],'plateR')
REARPLATE=[float(pz[0]),float(pz[1]),W_*2,H_*2*float(tilt[1,1])]
for a in (-1,1):M.lathe([(0,.0035),(.006,.0025),(.007,0)],pz+q*.0062+np.array([a*.118,0,0])+tilt[:,1]*.048,'z','steel',8,flip=True) if False else M.box(pz+q*.008+np.array([a*.118,0,0])+tilt[:,1]*.05,(.005,.005,.003),'steel',.0025,1,turn=tilt)
# the bar over the plate: bright strip, a dark hollow for the hand below it, two small lamps
bar=[];
for x in np.linspace(-.415,.415,17):P,q=back(x,1.0);bar.append((P,q,1-.35*abs(x/.415)**4))
M.grid([[P+q*o+np.array([0,y*k,0]) for y,o in ((-.017,-.002),(-.016,.012),(-.010,.017),(.004,.016),(.013,.010),(.016,-.002))] for P,q,k in bar],'satin',flip=False)
M.box(back(0,.972)[0]+np.array([0,0,.004]),(.24,.014,.012),'black',.004,1)
for a in (-1,1):M.box(back(a*.13,.966)[0]+np.array([0,-.004,.0]),(.022,.006,.012),'whitelamp' if 'whitelamp' in MAT else 'bowl',.003,1)
# wiper, parked along the foot of the glass
c,q=back(.0,1.222);M.box(c+q*.004,(.026,.018,.012),'rubber',.008,1)
arm=[back(x,y)[0]+back(x,y)[1]*o for x,y,o in ((0,1.222,.016),(-.06,1.240,.022),(-.16,1.262,.022),(-.25,1.276,.016))];M.tube(smooth(arm,3),[(.0085,.0045)]*len(smooth(arm,3)),'rubber',6)
bl=[back(x,y)[0]+back(x,y)[1]*.008 for x,y in ((-.44,1.262),(-.34,1.272),(-.22,1.28),(-.10,1.282),(.02,1.276))];M.tube(smooth(bl,3),(.004,.009),'rubber',5)
# spoiler, with the high brake lamp in its edge
SP=[(-1.86,.003),(-1.94,.001),(-2.03,-.009),(-2.105,-.025),(-2.145,-.040),(-2.153,-.048),(-2.148,-.057),(-2.09,-.060),(-2.03,-.066),(-1.99,-.064)]
xs=np.array([-1,-.985,-.95,-.88,-.7,-.45,-.25,0,.25,.45,.7,.88,.95,.985,1])*.655;rows=[]
for x in xs:
 u=abs(x)/.655;yt=top(x*.97,-1.90)[0][1];k=1-.55*max(0,(u-.9)/.1)**2;rows.append([np.array([x,top(x*.97,max(z,-1.94))[0][1]+(yt-top(x*.97,-1.94)[0][1])*min(1,max(0,(-1.90-z)/.08))+d*k-.014*u**8*min(1,max(0,(-1.86-z)/.1))-max(0,-1.90-z)*.10*u**4,-1.9+(z+1.9)*(1-.07*u*u-.30*max(0,(u-.9)/.1)**2)]) for z,d in SP])
rows=np.array(rows);M.grid(rows,'paint',flip=True);
for i,f in ((0,False),(-1,True)):r_=rows[i];M.add(np.vstack([r_,r_.mean(0)]),np.tile([-1. if i==0 else 1,0,0],(len(r_)+1,1)),[(k,k+1,len(r_))[::1 if f else -1] for k in range(len(r_)-1)],'paint')
yt=top(0,-1.9)[0][1];M.box((0,yt-.049,-2.146),(.150,.0065,.012),'redback',.003,1);M.box((0,yt-.049,-2.1485),(.142,.004,.0115),'brake',.002,1)
# roof rails on three feet, and the fin
def rail(e):
 L=[(.598,1.60-1.4),(.604,-.1),(.606,-.7),(.602,-1.3),(.588,-1.72)];zs=[.02,-.45,-.95,-1.45,-1.75];pts=[]
 for (x,_),z,h in zip(L,zs,(.0,.032,.034,.032,.0)):P,_n=top(x*e,z);pts.append(P+np.array([0,h+.006,0]))
 M.tube(smooth(pts,5),(.016,.0125),'satin',8)
 for z in (-.05,-.86,-1.68):P,_n=top(.600*e,z);M.box(P+np.array([0,.012,0]),(.015,.02,.055),'black',.01,2)
pair(rail)
P,_=top(0,-1.66);M.grid([[P+np.array([math.cos(a)*w,h,z+math.sin(a)*l]) for a in np.arange(10)/10*2*pi] for w,h,z,l in ((.036,-.004,0,.085),(.03,.012,-.004,.075),(.014,.036,-.022,.045),(.005,.054,-.038,.018),(.0005,.057,-.042,.004))],'black',closeU=True,flip=True)
# bumper: reflectors, step pad, sensors, tow cover, pipes, skid plate
def rear(e):
 block(.70,.628,.115,.011,.006,-.008,'reflect',e,r=.003)
 for p in (.30,.68):
  P,q=tail(p,.682,e);M.box(P+q*.0005,(.0105,.0105,.0025),'plastic',.002,1,turn=np.stack([unit(np.cross([0,1,0],q)),np.cross(q,unit(np.cross([0,1,0],q))),q],1))
 x=e*.565;z0=back(.565,.47)[0][2]
 # a flattened bright tip with a dark inside
 R=[(.062,.036,.16),(.062,.036,-.018),(.060,.034,-.022),(.055,.029,-.022),(.052,.026,-.010),(.050,.024,.13)];rows=[[np.array([x+w*np.sign(math.cos(a))*abs(math.cos(a))**.6,.452+h*np.sign(math.sin(a))*abs(math.sin(a))**.6,z0+d]) for a in np.arange(20)/20*2*pi] for w,h,d in R];M.grid(rows[:5],'chrome',closeU=True,flip=True);M.grid(rows[4:],'liner',closeU=True,flip=True);r_=np.array(rows[5]);M.add(r_,[[0,0,-1.]]*20,[(0,k,k+1) for k in range(1,19)][::1],'liner')
pair(rear)
sk=[];
for x in np.linspace(-.40,.40,13):
 P,q=back(x,.50);sk.append([P+np.array([0,y-.50,d]) for y,d in ((.535,-.006),(.528,-.018),(.50,-.018),(.465,-.008),(.440,.012),(.43,.04))])
M.grid(sk,'skid',flip=True)
pad=[]
for p in np.linspace(-.60,.60,13):
 P,q=back(p,.742);pad.append([P+np.array([0,y,d]) for y,d in ((.0155,.030),(.0165,.012),(.012,.000),(.004,-.0035))])
M.grid(pad,'plastic',flip=False)
# ------------------------------------------------------------ sides: handles, mirrors, trim
def handle(z,y,e):
 P,q=side(z,y,e);n=np.array([e,0,0.]);rows=[]
 dish=[[P+np.array([0,math.sin(a)*.030*k,math.cos(a)*.052*k])+n*(-.0 - .012*(1-k*k)+.0012) for a in np.arange(16)/16*2*pi] for k in (1,.8,.5,.02)];M.grid(dish,'paint',closeU=True,flip=e>0)
 for u in np.linspace(0,1,11):
  c=P+np.array([0,.004,.105-.21*u])+n*(.004+.028*min(1,4*u*(1-u)*1.6)**.7);h=.0155-.004*u;rows.append([c+n*math.cos(a)*.0075+np.array([0,math.sin(a)*h,0]) for a in np.arange(8)/8*2*pi])
 M.grid(rows,'paint',closeU=True,flip=e>0)
def flank(e):
 handle(-.23,.985,e);handle(-1.03,1.0,e)
 # mirror: painted shell, black foot, glass, a strip of indicator
 c=np.array([e*.985,1.215,.70])
 sh=[]
 for t,w,h,d in ((0,.03,.02,-.085),(.1,.085,.062,-.078),(.3,.108,.084,-.045),(.6,.110,.087,.0),(.85,.108,.085,.030),(1,.104,.081,.040)):
  sh.append([c+np.array([e*(w*np.sign(math.cos(a))*abs(math.cos(a))**.72),h*np.sign(math.sin(a))*abs(math.sin(a))**.72-(.012 if math.cos(a)*1<0 else 0)*abs(math.cos(a)),-d+e*0+.018*math.cos(a)*-1]) for a in np.arange(22)/22*2*pi])
 M.grid(sh[:5],'paint',closeU=True,flip=e>0);M.grid(sh[4:],'black',closeU=True,flip=e>0)
 cap=np.array(sh[0]);M.add(np.vstack([cap,cap.mean(0)]),[[0,0,1.]]*23,[(k,(k+1)%22,22)[::1 if e>0 else -1] for k in range(22)],'paint')
 gl=(np.array(sh[5])-c)*[.93,.93,1]+c+[0,0,.004];M.add(np.vstack([gl,gl.mean(0)]),[[e*.12,0,-1.]]*23,[(k,(k+1)%22,22)[::-1 if e>0 else 1] for k in range(22)],'mirror')
 M.tube([(e*.86,1.155,.70),(e*.90,1.158,.705),(e*.945,1.165,.71)],[(.05,.022),(.042,.018),(.038,.016)],'black',10,up=(0,1,0))
 M.box(c+np.array([e*.088,-.008,.052]),(.022,.005,.02),'amber',.003,1,turn=rot('y',-38*e))
 # bright strip under the windows, and a shade over them that many drivers here fit
 L=[(.86,1.170),(.3,1.190),(-.4,1.2005),(-1.25,1.2115),(-1.86,1.250),(-1.955,1.312)];st=[]
 for z,y in smooth(L,4):P,q=side(z,y,e);st.append([P+q*.001+np.array([0,-.006,0]),P+q*.006+np.array([0,-.005,0]),P+q*.007,P+q*.006+np.array([0,.005,0]),P-q*.002+np.array([0,.0065,0])])
 M.grid(st,'satin',flip=e>0)
pair(flank)
# ------------------------------------------------------------ nose
def face(e):
 f=nose
 for p,y in ((.66,.873),(.84,.882)):
  P,q=f(p,y,e);o=P-q*.045;M.grid([[o+np.array([math.cos(a)*r,math.sin(a)*r,0])+np.array([0,0,d]) for a in np.arange(18)/18*2*pi] for r,d in ((.040,-.01),(.040,.014),(.034,.016),(.032,.006))],'bowl',closeU=True);M.grid([[o+np.array([math.cos(a)*r,math.sin(a)*r,d]) for a in np.arange(18)/18*2*pi] for r,d in ((.032,.006),(.026,.018),(.014,.026),(.0005,.028))],'head',closeU=True)
 M.tube(line([(.52,.905),(.70,.922),(.90,.945),(1.08,.965),(1.20,.972)],.02,e,f),.005,'run',seg=6);block(1.06,.915,.05,.014,.006,.03,'amber',e,f)
 block(.80,.60,.040,.011,.004,.014,'bowl',e,f)
pair(face)
fr=[]
for p,y in [(0,.895),(.17,.894),(.33,.886),(.43,.853),(.478,.77),(.492,.70),(.44,.655),(.395,.632),(.2,.63),(0,.63)]:fr.append((p,y))
L=[ahead(p,y)[0]+ahead(p,y)[1]*.003 for p,y in smooth(fr,2)];M.tube(np.array(L+[p*[-1,1,1] for p in L[::-1][1:-1]]),(.008,.008),'chrome',6,closed=True,caps=False)
for y in (.685,.74,.795,.845):
 s_=[ahead(x,y)[0]-ahead(x,y)[1]*.018 for x in np.linspace(-.43,.43,11)];M.tube(s_,(.012,.0045),'black',6)
P,q=ahead(0,.545);pf_=P+np.array([0,0,.012]);M.box(pf_,(.168,.062,.005),'plastic',.004,1);M.add([pf_+np.array([a*.158,b*.054,.0062]) for b in (-1,1) for a in (-1,1)],[[0,0,1.]]*4,[(0,1,3),(0,3,2)],'plateF');FRONTPLATE=[0,float(pf_[1]),.316,.108]
# wipers and the dark panel under the windscreen
M.grid([[top(x,z)[0]+np.array([0,.002,0]) for z in (1.005,.975)] for x in np.linspace(-.74,.74,13)],'plastic',flip=True)
for x0,x1 in ((-.52,.06),(.02,.56)):
 a=[top(x,z)[0]+top(x,z)[1]*o for x,z,o in ((x0,.985,.012),((x0*.6+x1*.4),.955,.016),(x1,.925,.010))];M.tube(smooth(a,3),(.006,.004),'rubber',5);a=[top(x,z)[0]+top(x,z)[1]*.006 for x,z in ((x0+.03,.945),((x0+x1)/2,.925),(x1+.06,.90))];M.tube(smooth(a,3),(.004,.008),'rubber',5)
# ------------------------------------------------------------ underneath, and the linings of the wheel arches
def arches(e):
 for w in (WZ,-WZ):
  a=np.linspace(-.18,pi+.18,15);x1=min(.962,side(w,AY+AR+.01,1)[0][0]-.004)
  M.grid([[np.array([e*x,AY+math.sin(t)*r,w+math.cos(t)*r]) for t in a] for x,r in ((x1,AR-.001),(x1-.03,AR+.014),(.60,AR+.014),(.58,AR-.05))],'liner',flip=e>0)
  M.add([(e*.585,AY-.2,w-.48),(e*.585,AY-.2,w+.48),(e*.585,AY+.47,w+.48),(e*.585,AY+.47,w-.48)],[[e,0,0]]*4,[(0,1,2),(0,2,3)][::1] if e<0 else [(0,2,1),(0,3,2)],'liner')
  M.box((e*.845,.275,w-.462),(.112,.085,.004),'rubber',.003,1)
pair(arches)
M.box((0,.345,0),(.60,.03,1.95),'liner',.01,1);M.box((0,.43,-1.9),(.72,.03,.33),'liner',.01,1);M.box((0,.43,1.85),(.70,.03,.30),'liner',.01,1);M.box((.0,.38,-.1),(.90,.03,.98),'liner',.01,1)
M.tube([(-.62,.33,-1.45),(-.2,.30,-1.47),(.2,.30,-1.47),(.62,.33,-1.45)],.035,'cast',8);M.grid([[np.array([math.cos(a)*r,.315+math.sin(a)*r*.8,-1.45+d]) for a in np.arange(10)/10*2*pi] for r,d in ((.02,-.15),(.10,-.11),(.115,0),(.08,.12),(.02,.2))],'cast',closeU=True)
M.tube([(-.34,.35,-2.0),(.34,.35,-2.0)],(.075,.11),'rust',12);
for e in (1,-1):M.tube([(e*.32,.36,-2.02),(e*.46,.38,-2.06),(e*.56,.44,-2.16)],.024,'rust',8)
M.tube([(.12,.31,1.2),(.12,.29,-.9),(.05,.32,-1.75)],.03,'rust',8)
for e in (1,-1):
 for w in (WZ,-WZ):M.tube([(e*.60,.33,w),(e*.74,.37,w)],.03,'cast',8);M.tube([(e*.62,.75,w-.05),(e*.70,.38,w-.04)],.028,'liner',8)
# ------------------------------------------------------------ inside
for P,h in (((0,.52,-.3),(.84,.02,1.9)),):M.box(P,h,'cabin',.005,1)
for e in (1,-1):M.grid([[np.array([e*x,y,z]) for z in np.linspace(.9,-2.0,8)] for x,y in ((.80,.52),(.84,.8),(.82,1.10),(.79,1.16))],'cabin',flip=e<0)
M.grid([[np.array([x,y,z]) for x in (-.68,0,.68)] for y,z in ((.9,-2.14),(1.19,-2.12))],'cabin',flip=False)
ins=S3.part('solid');ins=ins[S3.P[ins].mean(1)[:,1]>1.16];V=np.unique(ins);r_=np.zeros(len(S3.P),int);r_[V]=np.arange(len(V));P,q=S.near(S3.P[V]);M.add(P-q*.035,-q,r_[ins][:,::-1],'roofcloth')
def seat(x,z,h,w,top_,pillow=True):
 bend=lambda P:P*[1,1,1]+np.stack([0*P[:,0],0*P[:,0],.05*(P[:,0]/w)**2],1)
 M.box((x,(.72+h)/2,z-.10),(w,(h-.72)/2,.055),'seat',.05,2,turn=rot('x',-14),shape=bend);M.box((x,.70,z+.22),(w,.075,.26),'seat',.05,2)
 if pillow:
  for a in (-.05,.05):M.tube([(x+a,h-.02,z-.17),(x+a,h+.07,z-.185)],.006,'steel',5,caps=False)
  M.box((x,h+.115,z-.19),(.135,.085,.045),'seat',.04,2,turn=rot('x',-8))
for e in (1,-1):seat(e*.38,-.50,1.25,.25,0)
seat(.44,-1.38,1.23,.22,0);seat(0,-1.38,1.19,.20,0);seat(-.44,-1.38,1.23,.22,0);M.box((0,.93,-1.98),(.78,.02,.20),'cabin',.01,1)
D=[(.52,.90,.80),(.62,1.02,.74),(.66,1.11,.66),(.76,1.145,.62),(.95,1.15,.62)];M.grid([[np.array([x,y,z]) for x in (-.80,-.3,.3,.80)] for z,y,_ in D],'dash',flip=True);M.box((-.38,1.13,.58),(.17,.05,.10),'dash',.03,2);M.box((0,1.14,.56),(.13,.075,.02),'black',.01,1);M.box((0,.72,.1),(.11,.16,.6),'dash',.03,1)
M.box((0,1.60,.16),(.11,.032,.014),'dash',.012,2)
def driver(x,hy,hz,wheel):
 wc,wr,wt=wheel
 T=rot('x',wt);M.tube([np.array(wc)+T@np.array([math.cos(a)*wr,math.sin(a)*wr,0]) for a in np.arange(20)/20*2*pi],.014,'dash',6,closed=True,caps=False);M.box(wc,(.06,.05,.02),'dash',.02,1,turn=T);M.tube([wc,np.array(wc)+np.array([0,-.12,.25])],.03,'dash',6)
 for s_ in (1,-1):M.tube([np.array(wc),np.array(wc)+T@np.array([s_*wr,.01,0])],(.02,.01),'dash',5,caps=False)
 tr=[(0,.15,.11,.0),(.12,.165,.12,.0),(.30,.17,.12,-.01),(.44,.20,.115,-.02),(.51,.19,.09,-.025),(.555,.11,.07,-.02),(.58,.06,.055,-.01)]
 M.grid([[np.array([x+math.cos(a)*w,hy+y,hz-.10*(y/.55)+o+math.sin(a)*d]) for a in np.arange(14)/14*2*pi] for y,w,d,o in tr],'shirt',closeU=True,flip=True)
 n_=np.array([x,hy+.58,hz-.11]);M.tube([n_,n_+[0,.09,.02]],.052,'skin',10);c=n_+np.array([0,.185,.035]);B=lambda s,a,b:[[c+np.array([math.sin(v)*math.cos(u)*s[0],math.cos(v)*s[1],math.sin(v)*math.sin(u)*s[2]])+np.array([0,a,b]) for u in np.arange(14)/14*2*pi] for v in np.linspace(.01,pi-.01,9)]
 M.grid(B((.074,.118,.095),0,0),'skin',closeU=True);M.grid(B((.082,.112,.103),.018,-.014)[:6],'hair',closeU=True)
 for s_ in (1,-1):
  sh_=np.array([x+s_*.185,hy+.50,hz-.11]);hand=np.array(wc)+T@np.array([s_*wr*.97,.05,0]);el=np.array([x+s_*.25,hy+.24,hz+.12]);M.tube(smooth([sh_,el,hand],4),[.055,.053,.05,.047,.043,.040,.036,.032,.030],'skin',8);M.tube(smooth([sh_,(sh_+el)/2,sh_*.3+el*.7],2),[.062,.061,.06,.058,.056],'shirt',9)
  M.tube([(x+s_*.1,hy+.06,hz+.05),(x+s_*.14,hy+.12,hz+.42),(x+s_*.12,hy-.25,hz+.62)],[.085,.07,.05],'dash',8)
driver(-.38,.80,-.46,((-.38,1.06,.24),.185,-22))
# ------------------------------------------------------------ wheels: tyre with grooves, ten-spoke alloy rim, disc and caliper
def wheel(R_,rim,half,spokes=5,seg=36):
 prof=[(rim+.004,-half*.80),(rim+.018,-half*.96),(rim+.055,-half*1.06),(R_-.045,-half*1.05),(R_-.018,-half*.965),(R_-.005,-half*.84),(R_,-half*.5)]
 prof+=[(a,-b) for a,b in prof[::-1]]
 M.lathe([(r,x) for r,x in prof],(0,0,0),'x','tyre',seg,'wheel',flip=True)
 o=half*.80
 M.lathe([(rim+.006,o+.004),(rim+.002,o+.009),(rim-.010,o+.007),(rim-.016,o-.010),(rim-.022,o-.030),(rim-.03,o-.085),(rim-.03,-o)],(0,0,0),'x','rim',seg,'wheel',flip=True)
 # spokes in pairs, widest at the edge, dished towards the middle
 for i in range(spokes):
  for s_ in (-1,1):
   A=i/spokes*2*pi+.0;rows=[]
   for r,w,f,d in ((.050,.022,-.006,.045),(.085,.0175,-.002,.042),(.145,.0155,.004,.036),(rim-.05,.0165,.006,.030),(rim-.018,.021,-.002,.030)):
    off=s_*(.018+(.060-.018)*((r-.05)/(rim-.068))**1.2);c=np.array([0,math.sin(A)*r+math.cos(A)*off,math.cos(A)*r-math.sin(A)*off]);t=np.array([0,math.cos(A),-math.sin(A)]);x=np.array([1,0,0.]);F=o-.012+f
    rows.append([c+t*-w+x*(F-d),c+t*-w+x*(F-.006),c+t*(-w+.005)+x*F,c+t*(w-.005)+x*F,c+t*w+x*(F-.006),c+t*w+x*(F-d)])
   rows=np.array(rows);M.grid(rows[:,1:5],'rim','wheel');M.grid(rows[:,0:2],'rimdark','wheel');M.grid(rows[:,4:6],'rimdark','wheel')
 M.lathe([(0,o-.004),(.026,o-.005),(.030,o-.010),(.030,o-.016)],(0,0,0),'x','black',16,'wheel',flip=True);M.lathe([(.030,o-.016),(.064,o-.018),(.072,o-.028),(.072,o-.07)],(0,0,0),'x','rim',20,'wheel',flip=True)
 for i in range(5):A=(i+.5)/5*2*pi;M.lathe([(0,.010),(.007,.009),(.009,0)],(o-.020,math.sin(A)*.048,math.cos(A)*.048),'x','steel',6,'wheel',flip=True)
 M.lathe([(.07,-.008),(.155,-.008),(.155,-.008),(.155,-.03)],(0,0,0),'x','disc',28,'wheel',flip=True);M.lathe([(rim-.03,-.045),(0,-.045)],(0,0,0),'x','liner',20,'wheel',flip=True)
wheel(WR,.256,.112)
PLACES=[[WX,WR,WZ,0],[WX,WR,-WZ,0],[-WX,WR,WZ,1],[-WX,WR,-WZ,1]]
say('parts')
# The shape that throws the shadow: the skin with closed windows, a little inside itself, and plain discs for wheels.
S2=skin(1,3);P=S2.P-S2.near(S2.P)[1]*.02;M.add(P,S2.near(S2.P)[1],S2.T,'black','shade')
for x,y,z,_ in PLACES:M.lathe([(0,-.1),(WR-.006,-.1),(WR-.006,.1),(0,.1)],(x,y,z),'x','black',18,'shade',flip=True)
pair(lambda e:M.box((e*.985,1.215,.70),(.09,.07,.03),'black',.01,1,'shade'))
from collections import Counter
c=Counter()
for P,N_,T,m,_ in M.g['body']:c[m]+=len(T)
say(dict(c))
if not QUICK:bake(M,PLACES);say('baked')
import base64
if os.environ.get('CAR_DUMP'):import pickle;pickle.dump(M.g,open(os.environ['CAR_DUMP'],'wb'))
U=under(M,PLACES) if not QUICK else np.zeros((96,48))
j_,i_=np.mgrid[0:96,0:48];U=np.clip((U-.05)/.95,0,1)**1.5*np.clip(np.minimum(np.minimum(i_,47-i_)/8,np.minimum(j_,95-j_)/10),0,1)
save(M,os.path.join(OUT,'own-suv.bin'),dict(wheels=PLACES,radius=WR,axle=WZ,rim=.256,tread=.112,middle=WX,rear=REARPLATE,front=FRONTPLATE,under=[1.5,3,48,96,base64.b64encode(np.round(np.clip(U,0,1)*255).astype('u1').tobytes()).decode()]));say('done')
