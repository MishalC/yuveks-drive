# The small hatchback: 3.5 m long, 1.5 m wide, five doors. Run through cars-blender.py. Same way of building as cars-suv.py.
PLAN=[(0,1.752),(.25,1.747),(.46,1.712),(.60,1.64),(.690,1.50),(.718,1.36),(.736,1.18),(.743,.80),(.747,.30),(.748,-.28),(.746,-.78),(.743,-1.18),(.736,-1.46),(.705,-1.635),(.60,-1.692),(.45,-1.708),(.25,-1.716),(0,-1.720)]
R=12 # rows: 0 turned under, 1 sill, 2 low door, 3 mid, 4 bumper edge, 5 above it, 6 hollow, 7 shoulder, 8 belt, 9 glass foot, 10 glass head, 11 roof edge
SIDE=[(-.12,.225),(-.055,.212),(-.022,.30),(-.006,.40),(0,.50),(.001,.56),(-.001,.625),(-.008,.70),(-.026,.81),(-.046,.870),(-.158,1.300),(-.218,1.400)]
NOSE=[(-.11,.25),(-.05,.235),(-.008,.31),(0,.40),(-.004,.475),(-.012,.52),(-.028,.585),(-.046,.655),(-.085,.715),(-.15,.752),(-.28,.784),(-.44,.808)]
TAIL=[(.11,.285),(.030,.27),(.004,.35),(0,.43),(.003,.50),(.026,.522),(.027,.60),(.030,.70),(.044,.815),(.066,.885),(.195,1.290),(.262,1.392)]
TOP={4:{8:(.672,.735,1.46),9:(.637,.765,1.42),10:(.585,.785,1.355),11:(.535,.798,1.28)},
 5:{7:(.702,.682,1.35),8:(.692,.764,1.335),9:(.662,.796,1.315),10:(.615,.814,1.285),11:(.56,.826,1.23)},
 6:{7:(.732,.692,1.18),8:(.716,.785,1.17),9:(.688,.820,1.155),10:(.645,.838,1.14),11:(.585,.850,1.10)},
 7:{8:(.722,.802,.88),9:(.695,.842,.86),10:(.655,.866,.84),11:(.60,.884,.82)},
 8:{9:(.698,.860,.36),10:(.590,1.262,.25),11:(.528,1.368,.155)},
 9:{9:(.700,.868,-.28),10:(.582,1.326,-.28),11:(.526,1.428,-.28)},10:{9:(.699,.880,-.78),10:(.579,1.330,-.78),11:(.523,1.432,-.78)},
 11:{9:(.696,.895,-1.17),10:(.575,1.318,-1.14),11:(.519,1.420,-1.13)},12:{8:(.716,.83,-1.455),9:(.682,.905,-1.43),10:(.568,1.300,-1.395),11:(.514,1.402,-1.365)},
 13:{7:(.697,.715,-1.60),8:(.678,.83,-1.585),9:(.643,.905,-1.55),10:(.538,1.296,-1.475),11:(.484,1.392,-1.425)}}
def cage():
 B=[[None]*18 for _ in range(R)]
 for i,(x,z) in enumerate(PLAN):
  for j in range(R):
   if 5<=i<=12:p=(x+SIDE[j][0],SIDE[j][1],z)
   elif i<4:
    d,y=NOSE[j];k=1+SIDE[j][0]*(.5 if j<9 else .35)/.746;p=(x*k,y,z+d)
   elif i>13:
    d,y=TAIL[j];k=1+SIDE[j][0]*(.9 if j>7 else .5)/.746;p=(x*k,y-(.010*(x/.60)**2 if j==11 else 0),z+d)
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
 U=[0,.37,.68,.89,1];crown=[0,.026,.030,.030,.026,.030,.032,.030,.022,0];bow=[0,.075,.075,.095,.075,0,0,-.02,-.05,0]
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
WZ=1.18;WR=.285;WX=.662
# ------------------------------------------------------------ places on the skin
def hit(o,d):
 p,n,i,_=S.tree.ray_cast(Vector(o),Vector(d),9)
 if p is None:raise ValueError((o,d))
 P,N_=S.near(np.array([p]));return P[0],N_[0]
back=lambda x,y:hit((x,y,-5),(0,0,1))
ahead=lambda x,y:hit((x,y,5),(0,0,-1))
side=lambda z,y,e=1:hit((e*5,y,z),(-e,0,0))
top=lambda x,z:hit((x,5,z),(0,-1,0))
ys=np.linspace(.30,1.37,42);zt=table([(y,back(.34,y)[0][2]) for y in ys]);zf=table([(y,ahead(.34,y)[0][2]) for y in np.linspace(.30,.76,22)])
pr=lambda P:X(P)+np.maximum(0,P[:,2]-zt(P[:,1])-.02)   # distance from the middle of the tail, on round the corner
pf=lambda P:X(P)+np.maximum(0,zf(P[:,1])-.04-P[:,2])   # the same round the nose
def tail(p,y,e=1,c=(.44,-1.38)):
 lo,hi=0.,pi*.5;f=lambda a:hit((c[0],y,c[1]),(math.sin(a),0,-math.cos(a)))
 if p<=c[0]-.01:P,n=back(p,y)
 else:
  for _ in range(18):
   a=(lo+hi)/2;P,n=f(a)
   if pr(P[None])[0]<p:lo=a
   else:hi=a
 return P*np.array([e,1,1]),n*np.array([e,1,1])
def nose(p,y,e=1,c=(.41,1.30)):
 lo,hi=0.,pi*.5;f=lambda a:hit((c[0],y,c[1]),(math.sin(a),0,math.cos(a)))
 if p<=c[0]-.01:P,n=ahead(p,y)
 else:
  for _ in range(18):
   a=(lo+hi)/2;P,n=f(a)
   if pf(P[None])[0]<p:lo=a
   else:hi=a
 return P*np.array([e,1,1]),n*np.array([e,1,1])
RE=lambda P:P[:,2]<-1.05
FR=lambda P:P[:,2]>.95
SI=lambda P:X(P)>.4

# ------------------------------------------------------------ where the parts meet
AR=.330;AY=.292
arch=lambda P:np.hypot(abs(P[:,2])-WZ,P[:,1]-AY)
S.cut(away(lambda P:arch(P)-AR,SI),'hole',size=.12)
S.drop('hole')
# black plastic low down: a strip along the sills and the lower part of both bumpers
rb=table([(0,.385),(.33,.385),(.42,.345),(.60,.325),(1.2,.315)]);fb=table([(0,.30),(.40,.30),(.52,.325),(1.2,.315)])
def clad(P):
 z=P[:,2];s=np.where(X(P)>.42,P[:,1]-.272,1.);return np.where(abs(z)>WZ+.2,np.where(z<0,P[:,1]-rb(pr(P)),P[:,1]-fb(pf(P))),s)
S.cut(clad,'clad',['paint'],size=.12)
yb=table([(0,.512),(.50,.512),(.55,.535),(.66,.545),(.80,.545),(1.2,.535)])
S.cut(away(lambda P:P[:,1]-yb(pr(P)),lambda P:P[:,2]<-1.18),'bumperR',['paint'],size=.12)
yf=table([(0,.665),(.34,.655),(.45,.585),(.78,.575),(1.2,.545)])
S.cut(away(lambda P:P[:,1]-yf(pf(P)),lambda P:P[:,2]>1.18),'bumperF',['paint'],size=.12)
DLO=outline([(.655,.895),(.145,1.262),(-.20,1.322),(-.78,1.326),(-1.04,1.305,.05),(-1.145,1.215,.05),(-1.205,.965,.05),(-.90,.922)],.025)
dlo=away(lambda P:DLO(P[:,2],P[:,1]),lambda P:X(P)>.44)
S.cut(dlo,'dlo',['paint'],size=.12)
lean=lambda P,a,b:P[:,2]-(a+(b-a)*(P[:,1]-.90)/.4)
S.cut(lambda P:smax(dlo(P)+.018,-lean(P,-.242,-.250)),'gF',['dlo'],size=.12)
S.cut(lambda P:smax(smax(dlo(P)+.018,lean(P,-.322,-.314)),-lean(P,-.965,-.945)),'gR',['dlo'],size=.12)
S.cut(lambda P:smax(dlo(P)+.022,lean(P,-1.000,-.975)),'gQ',['dlo'],size=.12)
DF=outline([(.735,.98),(.720,.70),(.690,.45),(.645,.15),(-.28,.15),(-.28,1.55),(.735,1.55)],.04)
ring=[(-WZ+math.cos(a)*(AR+.034),AY+math.sin(a)*(AR+.034)) for a in np.radians([2,14,26,38,50])]
DR=outline([(-.28,1.55),(-.28,.15),(-.800,.15)]+ring+[(-.995,.78,.07),(-1.000,.95,.05),(-.985,1.55)],.025)
for f,n in ((DF,'F'),(DR,'R')):
 for a,b in (('paint','door'),('clad','clad'),('dlo','dlo')):S.cut(away(lambda P:f(P[:,2],P[:,1]),lambda P:(X(P)>.44)&(P[:,1]<(1.335 if a=='dlo' else .90))),b+n,[a],size=.12)
# tall lamps on the rear corners, each in three: red, amber, clear
LT=outline([(.512,.600),(.520,.568),(.66,.556,.03),(.795,.600,.04),(.835,.70,.05),(.820,.84,.04),(.760,.905,.04),(.560,.915),(.528,.88)],.014)
lampT=away(lambda P:LT(pr(P),P[:,1]),RE)
S.cut(lampT,'lampQ',['paint'],size=.10)
S.cut(away(lambda P:np.abs(P[:,1]-.688-.03*(pr(P)-.6))-.031,RE),'lampA',['lampQ'],size=.10);S.cut(away(lambda P:P[:,1]-.657-.03*(pr(P)-.6),RE),'lampW',['lampQ'],size=.10)
GATE=outline([(-.5,.528),(.495,.528),(.508,.70),(.508,.86),(.492,.935),(.452,1.290),(.432,1.338),(-.5,1.346)],.03)
gate=away(lambda P:GATE(pr(P),P[:,1]),RE);S.cut(gate,'gate',['paint'],size=.12)
GB=outline([(-.5,.925),(.462,.938),(.402,1.288),(-.5,1.302)],.055)
gb=away(lambda P:GB(X(P),P[:,1]),RE)
S.cut(gb,'fritB',['gate'],size=.12);S.cut(lambda P:gb(P)+.026,'gB',['fritB'],size=.12)
RECESS=outline([(-.5,.585),(.222,.585),(.246,.745),(-.5,.745)],.025)
S.cut(away(lambda P:RECESS(X(P),P[:,1]),RE),'recess',['gate'],size=.08)
S.cut(away(lambda P:outline([(-1.265,.685),(-1.265,.805),(-1.385,.805),(-1.385,.685)],.025)(P[:,2],P[:,1]),lambda P:P[:,0]>.45),'flap',['paint'],size=.12)
HOOD=outline([(-.5,.825),(.620,.825),(.625,1.28),(.56,1.52),(.42,1.625),(-.5,1.655)],.05)
S.cut(away(lambda P:HOOD(X(P),P[:,2]),lambda P:(P[:,1]>.64)&(P[:,2]>.7)),'hood',['paint'],size=.12)
WS=outline([(-.5,.815),(.585,.770),(.545,.45),(.474,.190),(-.5,.150)],.045);ws=away(lambda P:WS(X(P),P[:,2]),lambda P:(P[:,1]>.84)&(P[:,2]>.1))
S.cut(ws,'fritW',['paint','hood'],size=.12);S.cut(lambda P:ws(P)+.024,'gW',['fritW'],size=.12)
LF=outline([(.335,.628),(.355,.565),(.58,.540),(.80,.610),(1.00,.752),(.82,.752),(.56,.690)],.02)
S.cut(away(lambda P:LF(pf(P),P[:,1]),FR),'lampF',['paint','bumperF','hood'],size=.08)
GR=outline([(-.5,.572),(.255,.572),(.290,.612),(.255,.648),(-.5,.655)],.016);S.cut(away(lambda P:GR(pf(P),P[:,1]),FR),'grille',['paint','bumperF','hood'],size=.08)
IN=outline([(-.5,.330),(.330,.330),(.395,.40),(.335,.485),(-.5,.495)],.022);S.cut(away(lambda P:IN(pf(P),P[:,1]),FR),'intake',['bumperF','clad'],size=.08)
FG=outline([(.50,.365),(.625,.375),(.635,.455),(.52,.450)],.018);S.cut(away(lambda P:FG(pf(P),P[:,1]),FR),'fog',['bumperF','clad'],size=.08)
say('cut',len(S.T),{n:int((S.L==i).sum()) for i,n in enumerate(S.names)})
import copy
S3=copy.copy(S);S3.L=S.L.copy();S3.L[np.isin(S.L,[S.names.index(n) for n in ('gF','gR','gQ','gB','gW','fritB','fritW')])]=1;S3.L[S3.L!=1]=0;S3.names=['solid','open'];thin(S3,tol=.02,line=.01,turn=35,longest=.5)
thin(S,tol=.0022,turn=6.5,line=.0008);say('thinned',len(S.T),{n:int((S.L==i).sum()) for i,n in enumerate(S.names)})

# ------------------------------------------------------------ pressed panels
for n in ('doorF','doorR','flap','hood'):panel(M,S,n,'paint',gap=.0022,roll=.0035,deep=.02,floor=True)
panel(M,S,'paint','paint',gap=.0012,roll=.003,deep=.02)
panel(M,S,'gate','paint',gap=.0028,roll=.004,deep=.03,floor=True)
for n in ('bumperR','bumperF'):panel(M,S,n,'paint',gap=.0012,roll=.004,deep=.022)
for n in ('clad','cladF','cladR'):panel(M,S,n,'plastic',gap=.0008 if n=='clad' else .0022,roll=.004,deep=.018,lift=.003,wall='plastic')
for n in ('dlo','dloF','dloR'):panel(M,S,n,'black',gap=.001,roll=.002,deep=.016,lift=-.004)
panel(M,S,'fritB','black',gap=.0015,roll=.002,deep=.014,lift=-.003);panel(M,S,'fritW','black',gap=.0015,roll=.002,deep=.014,lift=-.003)
panel(M,S,'recess','paint',gap=0,roll=.003,deep=.004,lift=-.024)
for n in ('gF','gR'):panel(M,S,n,'clear' if n=='gF' else 'dark',lift=-.006,gap=-.002,roll=0,group='glass')
panel(M,S,'gQ','dark',lift=-.006,gap=-.002,roll=0,group='glass');panel(M,S,'gB','dark',lift=-.005,gap=-.002,roll=0,group='glass');panel(M,S,'gW','clear',lift=-.005,gap=-.002,roll=0,group='glass')
for n,m in (('lampQ','redlens'),('lampA','amberlens')):panel(M,S,n,m,gap=.001 if n=='lampQ' else 0,roll=0,group='glass')
panel(M,S,'lampW','whitelens',gap=0,roll=0,group='glass');panel(M,S,'lampF','whitelens',gap=.001,roll=0,group='glass')
bucket(M,S,['lampQ'],'redback',.042,'redback');bucket(M,S,['lampA'],'bowl',.040,'bowl');bucket(M,S,['lampW'],'bowl',.040,'bowl')
bucket(M,S,['lampF'],'rimdark',.07,'black');bucket(M,S,['grille'],'mesh',.03,'black');bucket(M,S,['intake'],'mesh',.03,'plastic');bucket(M,S,['fog'],'plastic',.02,'plastic')

# ------------------------------------------------------------ rear lamps, behind the lens
def line(points,deep,e=1,f=tail,n=5):
 L=smooth(points,n);out=[]
 for p,y in L:P,q=f(p,y,e);out.append(P-q*deep)
 return np.array(out)
def block(p,y,hp,hy,hd,deep,mat,e,f=tail,r=.003,seg=0):
 P,q=f(p,y,e);a=unit(np.cross([0,1,0],q));b=np.cross(q,a);M.box(P-q*deep,(hp,hy,hd),mat,r,seg,turn=np.stack([a,b,q],1))
def lamps(e):
 M.tube(line([(.552,.730),(.556,.872),(.60,.890),(.74,.882),(.795,.82),(.805,.735)],.014,e),.006,'tail',seg=6)
 for i in range(3):
  for j in range(3):block(.604+i*.062,.752+j*.040,.0255,.0155,.006,.026,'brake',e)
 for i in range(4):block(.565+i*.066,.686+.03*(i*.066-.035),.030,.019,.006,.024,'amber',e,r=.006)
 for i in range(3):block(.570+i*.070,.606,.030,.022,.006,.024,'reverse',e,r=.006)
pair(lamps)
# ------------------------------------------------------------ tailgate: plate, handle bar, wiper, third lamp
py=.668;P,q=back(0,py);up_=unit(np.array([0,1,0])-q*q[1]);tilt=np.stack([[1,0,0],np.cross(q,[1,0,0])*(1 if np.cross(q,[1,0,0])[1]>0 else -1),q],1)
if np.linalg.det(tilt)<0:tilt[:,0]*=-1
pz=P-q*.015;W_,H_=.152,.062
M.box(pz,(W_+.008,H_+.008,.005),'plastic',.004,1,turn=tilt)
g=[pz+q*.0062+np.array([1,0,0])*a*W_+tilt[:,1]*b*H_ for b in (-1,1) for a in (-1,1)];M.add(g,[q]*4,[(0,1,3),(0,3,2)] if np.dot(np.cross(g[1]-g[0],g[3]-g[0]),q)>0 else [(0,3,1),(0,2,3)],'plateR')
REARPLATE=[float(pz[0]),float(pz[1]),W_*2,H_*2*float(tilt[1,1])]
for a in (-1,1):M.lathe([(0,.0035),(.006,.0025),(.007,0)],pz+q*.0062+np.array([a*.118,0,0])+tilt[:,1]*.048,'z','steel',8,flip=True) if False else M.box(pz+q*.008+np.array([a*.118,0,0])+tilt[:,1]*.05,(.005,.005,.003),'steel',.0025,1,turn=tilt)
# the bar over the plate: painted, with a dark hollow for the hand and two small lamps
bar=[]
for x in np.linspace(-.255,.255,13):P,q=back(x,.762);bar.append((P,q,1-.30*abs(x/.255)**4))
M.grid([[P+q*o+np.array([0,y*k,0]) for y,o in ((-.019,-.002),(-.018,.014),(-.010,.021),(.006,.019),(.016,.010),(.019,-.002))] for P,q,k in bar],'paint',flip=False)
M.box(back(0,.735)[0]+np.array([0,0,.004]),(.20,.010,.012),'black',.004,1)
for a in (-1,1):M.box(back(a*.11,.731)[0]+np.array([0,-.004,.0]),(.018,.005,.010),'bowl',.003,1)
# wiper, parked along the foot of the glass
c,q=back(.0,.945);M.box(c+q*.004,(.022,.015,.011),'rubber',.007,1)
arm=[back(x,y)[0]+back(x,y)[1]*o for x,y,o in ((0,.945,.015),(-.05,.960,.020),(-.12,.978,.020),(-.19,.990,.015))];M.tube(smooth(arm,3),[(.0075,.004)]*len(smooth(arm,3)),'rubber',6)
bl=[back(x,y)[0]+back(x,y)[1]*.008 for x,y in ((-.34,.978),(-.26,.986),(-.17,.993),(-.08,.995),(.02,.990))];M.tube(smooth(bl,3),(.0035,.008),'rubber',5)
# spoiler, with the high brake lamp in its edge
SP=[(-1.425,.003),(-1.480,.003),(-1.535,-.004),(-1.575,-.015),(-1.592,-.024),(-1.594,-.030),(-1.588,-.036),(-1.545,-.040),(-1.50,-.045),(-1.47,-.044)]
xs=np.array([-1,-.985,-.95,-.88,-.7,-.45,-.25,0,.25,.45,.7,.88,.95,.985,1])*.475;rows=[]
for x in xs:
 u=abs(x)/.475;yt=top(x*.97,-1.43)[0][1];k=1-.55*max(0,(u-.9)/.1)**2;rows.append([np.array([x,top(x*.97,max(z,-1.455))[0][1]+(yt-top(x*.97,-1.455)[0][1])*min(1,max(0,(-1.43-z)/.05))+d*k-.010*u**8*min(1,max(0,(-1.42-z)/.06))-max(0,-1.43-z)*.10*u**4,-1.43+(z+1.43)*(1-.07*u*u-.30*max(0,(u-.9)/.1)**2)]) for z,d in SP])
rows=np.array(rows);M.grid(rows,'paint',flip=True)
for i,f in ((0,False),(-1,True)):r_=rows[i];M.add(np.vstack([r_,r_.mean(0)]),np.tile([-1. if i==0 else 1,0,0],(len(r_)+1,1)),[(k,k+1,len(r_))[::1 if f else -1] for k in range(len(r_)-1)],'paint')
yt=top(0,-1.43)[0][1];M.box((0,yt-.030,-1.590),(.110,.0055,.010),'redback',.002,1);M.box((0,yt-.030,-1.593),(.103,.0035,.0095),'brake',.002,1)
# a rod for the radio
P,_=top(0,.02);M.box(P+np.array([0,.006,0]),(.014,.010,.024),'black',.006,2);M.tube([P+np.array([0,.01,0]),P+np.array([0,.075,-.15])],[.004,.0022],'black',6)
# bumper: reflectors, step pad, sensors, tow cover, pipes, skid plate
def rear(e):
 block(.545,.375,.050,.016,.006,-.008,'reflect',e,r=.003)
 for p in (.24,.50):P,q=tail(p,.455,e);M.box(P+q*.0005,(.009,.009,.0025),'plastic',.002,1,turn=facing(q))
pair(rear)
M.lathe([(.017,.10),(.019,-.02),(.016,-.022),(.015,.08)],(.33,.262,-1.66),'z','steel',14)
pad=[]
for p in np.linspace(-.42,.42,13):
 P,q=back(p,.505);pad.append([P+np.array([0,y,d]) for y,d in ((.0105,.018),(.0115,.008),(.008,.000),(.002,-.0025))])
M.grid(pad,'plastic',flip=False)
# ------------------------------------------------------------ sides: handles, mirrors, trim
def handle(z,y,e):
 P,q=side(z,y,e);n=np.array([e,0,0.]);rows=[]
 dish=[[P+np.array([0,math.sin(a)*.030*k,math.cos(a)*.052*k])+n*(-.0 - .012*(1-k*k)+.0012) for a in np.arange(16)/16*2*pi] for k in (1,.8,.5,.02)];M.grid(dish,'paint',closeU=True,flip=e>0)
 for u in np.linspace(0,1,11):
  c=P+np.array([0,.004,.105-.21*u])+n*(.004+.028*min(1,4*u*(1-u)*1.6)**.7);h=.0155-.004*u;rows.append([c+n*math.cos(a)*.0075+np.array([0,math.sin(a)*h,0]) for a in np.arange(8)/8*2*pi])
 M.grid(rows,'paint',closeU=True,flip=e>0)
def flank(e):
 handle(-.155,.738,e);handle(-.845,.750,e)
 # mirror: painted shell, black foot, glass, a strip of indicator
 c=np.array([e*.800,.925,.540])
 sh=[]
 for t,w,h,d in ((0,.025,.018,-.070),(.1,.066,.048,-.064),(.3,.084,.064,-.037),(.6,.086,.066,.0),(.85,.084,.065,.024),(1,.081,.062,.032)):
  sh.append([c+np.array([e*(w*np.sign(math.cos(a))*abs(math.cos(a))**.72),h*np.sign(math.sin(a))*abs(math.sin(a))**.72-(.012 if math.cos(a)*1<0 else 0)*abs(math.cos(a)),-d+e*0+.018*math.cos(a)*-1]) for a in np.arange(22)/22*2*pi])
 M.grid(sh[:5],'paint',closeU=True,flip=e>0);M.grid(sh[4:],'black',closeU=True,flip=e>0)
 cap=np.array(sh[0]);M.add(np.vstack([cap,cap.mean(0)]),[[0,0,1.]]*23,[(k,(k+1)%22,22)[::1 if e>0 else -1] for k in range(22)],'paint')
 gl=(np.array(sh[5])-c)*[.93,.93,1]+c+[0,0,.004];M.add(np.vstack([gl,gl.mean(0)]),[[e*.12,0,-1.]]*23,[(k,(k+1)%22,22)[::-1 if e>0 else 1] for k in range(22)],'mirror')
 M.tube([(e*.688,.885,.545),(e*.725,.886,.545),(e*.765,.890,.548)],[(.042,.018),(.034,.014),(.030,.012)],'black',10,up=(0,1,0))
 M.box(c+np.array([e*.068,-.006,.041]),(.017,.004,.016),'amber',.003,1,turn=rot('y',-38*e))
 # bright strip under the windows, and a shade over them that many drivers here fit
 L=[(.665,.885),(.3,.9005),(-.4,.9075),(-.90,.914),(-1.185,.947)];st=[]
 for z,y in smooth(L,4):P,q=side(z,y,e);st.append([P+q*.001+np.array([0,-.006,0]),P+q*.006+np.array([0,-.005,0]),P+q*.007,P+q*.006+np.array([0,.005,0]),P-q*.002+np.array([0,.0065,0])])
 M.grid(st,'rubber',flip=e>0)
pair(flank)
# ------------------------------------------------------------ nose
# The bowls stay behind the lens: what would stand through it is pushed back under the skin.
def sunk(G):
 Q=np.array(G,float);q=Q.reshape(-1,3);P,N_=S.near(q);return (q-N_*np.maximum(0,((q-P)*N_).sum(1)+.006)[:,None]).reshape(Q.shape)
def face(e):
 f=nose
 P,q=f(.60,.640,e);o=P+np.array([-e*.005,0,-.050]);ci=lambda r,d:[o+np.array([math.cos(a)*r,math.sin(a)*r,d]) for a in np.arange(22)/22*2*pi]
 M.grid(sunk([ci(.056,.030),ci(.050,.006),ci(.034,-.016),ci(.012,-.024)]),'bowl',closeU=True);M.grid([ci(.014,-.022),ci(.014,.004),ci(.008,.012),ci(.0005,.014)],'head',closeU=True);M.grid(sunk([ci(.056,.030),ci(.060,.032),ci(.063,.028)]),'chrome',closeU=True)
 P,q=f(.775,.680,e);o=P-q*.045;M.grid(sunk([ci(.036,.022),ci(.030,.004),ci(.010,-.010)]),'bowl',closeU=True);M.grid([ci(.011,-.008),ci(.009,.006),ci(.0005,.010)],'amber',closeU=True)
 P,q=f(.445,.610,e);o=P-q*.040;M.grid(sunk([ci(.026,.018),ci(.020,.002),ci(.008,-.006)]),'bowl',closeU=True);M.grid([ci(.008,-.005),ci(.006,.006),ci(.0005,.008)],'run',closeU=True)
 P,q=f(.570,.412,e);o=P-q*.016;M.grid([ci(.030,.014),ci(.027,.016),ci(.024,.004),ci(.0005,.0)],'bowl',closeU=True)
pair(face)
for y in (.594,.618,.640):M.tube([ahead(x,y)[0]-ahead(x,y)[1]*.008 for x in np.linspace(-.25,.25,9)],(.010,.004),'black',6)
for y in (.372,.412,.452):M.tube([ahead(x,y)[0]-ahead(x,y)[1]*.014 for x in np.linspace(-.33,.33,9)],(.010,.004),'black',6)
P,q=ahead(0,.425);pf_=P+np.array([0,0,.012]);M.box(pf_,(.160,.058,.005),'plastic',.004,1);M.add([pf_+np.array([a*.150,b*.050,.0062]) for b in (-1,1) for a in (-1,1)],[[0,0,1.]]*4,[(0,1,3),(0,3,2)],'plateF');FRONTPLATE=[0,float(pf_[1]),.300,.100]
# wipers and the dark panel under the windscreen
M.grid([[top(x,z)[0]+np.array([0,.002,0]) for z in (.818,.795)] for x in np.linspace(-.56,.56,13)],'plastic',flip=True)
for x0,x1 in ((-.40,.05),(.02,.43)):
 a=[top(x,z)[0]+top(x,z)[1]*o for x,z,o in ((x0,.800,.010),((x0*.6+x1*.4),.775,.014),(x1,.750,.009))];M.tube(smooth(a,3),(.005,.0035),'rubber',5);a=[top(x,z)[0]+top(x,z)[1]*.005 for x,z in ((x0+.02,.765),((x0+x1)/2,.748),(x1+.05,.725))];M.tube(smooth(a,3),(.0035,.007),'rubber',5)
# ------------------------------------------------------------ underneath, and the linings of the wheel arches
def arches(e):
 for w in (WZ,-WZ):
  a=np.linspace(-.18,pi+.18,15);x1=min(.742,side(w,AY+AR+.01,1)[0][0]-.004)
  M.grid([[np.array([e*x,AY+math.sin(t)*r,w+math.cos(t)*r]) for t in a] for x,r in ((x1,AR-.001),(x1-.025,AR+.010),(.48,AR+.010),(.46,AR-.04))],'liner',flip=e>0)
  M.add([(e*.465,AY-.15,w-.36),(e*.465,AY-.15,w+.36),(e*.465,AY+.355,w+.36),(e*.465,AY+.355,w-.36)],[[e,0,0]]*4,[(0,1,2),(0,2,3)][::1] if e<0 else [(0,2,1),(0,3,2)],'liner')
  M.box((e*.645,.205,w-.342),(.074,.060,.0035),'rubber',.003,1)
pair(arches)
M.box((0,.235,0),(.50,.022,1.50),'liner',.01,1);M.box((0,.315,-1.40),(.55,.025,.22),'liner',.01,1);M.box((0,.315,1.38),(.54,.025,.22),'liner',.01,1);M.box((0,.262,-.05),(.68,.022,.78),'liner',.01,1)
M.tube([(-.50,.26,-WZ),(-.2,.235,-WZ-.02),(.2,.235,-WZ-.02),(.50,.26,-WZ)],.026,'cast',8)
M.tube([(.10,.245,-1.44),(.36,.245,-1.44)],(.055,.075),'rust',12);M.tube([(.33,.250,-1.46),(.33,.262,-1.66)],.016,'rust',8);M.tube([(.10,.225,1.0),(.10,.215,-.9),(.14,.235,-1.40)],.022,'rust',8)
for e in (1,-1):
 for w in (WZ,-WZ):M.tube([(e*.46,.26,w),(e*.58,.285,w)],.022,'cast',8);M.tube([(e*.49,.58,w-.04),(e*.55,.29,w-.03)],.022,'liner',8)
# ------------------------------------------------------------ inside
M.box((0,.36,-.22),(.66,.015,1.42),'cabin',.005,1)
for e in (1,-1):
 M.box((e*.56,.47,-WZ),(.12,.17,.34),'cabin',0,0)
for low,high,mat in ((.885,9,'roofcloth'),(.35,.885,'cabin')):
 ins=S3.part('solid');h_=S3.P[ins].mean(1)[:,1];ins=ins[(h_>low)&(h_<=high)];V=np.unique(ins);r_=np.zeros(len(S3.P),int);r_[V]=np.arange(len(V));P,q=S.near(S3.P[V]);M.add(P-q*(.028 if low>.5 else .055),-q,r_[ins][:,::-1],mat)
def seat(x,z,h,w,base,pillow=True):
 curve=lambda P:P+np.stack([0*P[:,0],0*P[:,0],.045*(P[:,0]/w)**2],1)
 M.box((x,(base+h)/2,z-.085),(w,(h-base)/2,.045),'seat',.04,2,turn=rot('x',-13),shape=curve);M.box((x,base-.02,z+.19),(w,.065,.23),'seat',.045,2)
 if pillow:
  for a in (-.04,.04):M.tube([(x+a,h-.02,z-.145),(x+a,h+.05,z-.157)],.005,'steel',5,caps=False)
  M.box((x,h+.095,z-.162),(.115,.070,.040),'seat',.035,2,turn=rot('x',-8))
for e in (1,-1):seat(e*.32,-.40,1.02,.215,.53)
seat(.30,-1.02,1.00,.25,.53);seat(-.30,-1.02,1.00,.25,.53);M.box((0,.80,-1.30),(.58,.015,.17),'cabin',.01,1)
D=[(.42,.66),(.47,.79),(.52,.855),(.60,.872),(.76,.872)];M.grid([[np.array([x,y,z]) for x in (-.62,-.25,.25,.62)] for z,y in D],'dash',flip=True);M.box((-.32,.872,.46),(.14,.04,.08),'dash',.025,2);M.box((0,.865,.455),(.10,.055,.016),'black',.01,1);M.box((0,.52,.10),(.085,.12,.45),'dash',.025,1)
M.box((0,1.275,.10),(.095,.028,.012),'dash',.010,2)
def wheelhold(wc,wr,wt):
 T=rot('x',wt);wc=np.array(wc);at=lambda a:wc+T@np.array([math.cos(a)*wr,math.sin(a)*wr,0]);M.tube([at(a) for a in np.arange(24)/24*2*pi],.0125,'dash',8,closed=True,caps=False);M.box(wc,(.055,.045,.018),'dash',.018,1,turn=T);M.tube([wc,wc+np.array([0,-.10,.20])],.028,'dash',6)
 for s_ in (1,-1):M.tube([wc,wc+T@np.array([s_*wr,.01,0])],(.018,.009),'dash',5,caps=False)
 return [(at(pi/2-s_*1.25),T@np.array([s_*-math.cos(1.25)*-1*-1,math.sin(1.25),0]),.0125) for s_ in (1,-1)]
person(M,(-.32,.585,-.37),(-.32,1.065,-.50),wheelhold((-.32,.845,.10),.172,-24),[(-.22,.43,.36),(-.41,.43,.36)],elbow=(.06,-.28))
# ------------------------------------------------------------ wheels: tyre with grooves, ten-spoke alloy rim, disc and caliper
def wheel(R_,rim,half,seg=34):
 prof=[(rim+.003,-half*.80),(rim+.014,-half*.96),(rim+.042,-half*1.06),(R_-.034,-half*1.05),(R_-.013,-half*.95),(R_-.004,-half*.80),(R_,-half*.45)];prof+=[(a,-b) for a,b in prof[::-1]]
 M.lathe(prof,(0,0,0),'x','tyre',seg,'wheel',flip=True);o=half*.80
 M.lathe([(rim+.005,o+.004),(rim+.001,o+.008),(rim-.008,o+.006),(rim-.012,o-.008),(rim-.018,o-.028),(rim-.025,o-.07),(rim-.025,-o)],(0,0,0),'x','steelrim',seg,'wheel',flip=True)
 # a plastic wheel cover with seven broad spokes, windows between them
 for i in range(7):
  A=i/7*2*pi;rows=[]
  for r,w,F in ((.040,.0170,o+.010),(.070,.0185,o+.011),(.105,.0205,o+.010),(rim-.030,.0250,o+.006),(rim-.010,.0330,o+.002)):
   c_=np.array([0,math.sin(A)*r,math.cos(A)*r]);t=np.array([0,math.cos(A),-math.sin(A)]);x=np.array([1,0,0.]);rows.append([c_+t*-w+x*(F-.022),c_+t*-w+x*(F-.005),c_+t*(-w+.005)+x*F,c_+t*(w-.005)+x*F,c_+t*w+x*(F-.005),c_+t*w+x*(F-.022)])
  rows=np.array(rows);M.grid(rows[:,1:5],'cover','wheel');M.grid(rows[:,0:2],'rimdark','wheel');M.grid(rows[:,4:6],'rimdark','wheel')
 M.lathe([(0,o+.016),(.024,o+.015),(.040,o+.011),(.046,o+.004),(.046,o-.012)],(0,0,0),'x','cover',20,'wheel',flip=True);M.lathe([(rim-.014,o-.004),(rim-.006,o+.006),(rim+.002,o+.006)],(0,0,0),'x','cover',seg,'wheel',flip=True)
 M.lathe([(.05,o-.040),(rim-.02,o-.040)],(0,0,0),'x','rimdark',20,'wheel',flip=False);M.lathe([(.04,o-.032),(.115,o-.032),(.115,o-.05)],(0,0,0),'x','disc',24,'wheel',flip=True);M.lathe([(rim-.02,-.03),(0,-.03)],(0,0,0),'x','liner',18,'wheel',flip=True)
wheel(WR,.178,.078)
PLACES=[[WX,WR,WZ,0],[WX,WR,-WZ,0],[-WX,WR,WZ,1],[-WX,WR,-WZ,1]]
say('parts')
# The shape that throws the shadow: the skin with closed windows, a little inside itself, and plain discs for wheels.
S2=skin(1,3);P=S2.P-S2.near(S2.P)[1]*.015;M.add(P,S2.near(S2.P)[1],S2.T,'black','shade')
for x,y,z,_ in PLACES:M.lathe([(0,-.07),(WR-.005,-.07),(WR-.005,.07),(0,.07)],(x,y,z),'x','black',18,'shade',flip=True)
pair(lambda e:M.box((e*.800,.925,.540),(.07,.055,.025),'black',.01,1,'shade'))
finish(M,'hatch',PLACES,dict(radius=WR,axle=WZ,rim=.178,tread=.078,middle=WX,rear=REARPLATE,front=FRONTPLATE),w=1.25,l=2.4,nx=44,nz=84)
