# The street bike: a 150 cc machine of the sort that fills Colombo's roads, with its rider. Run through cars-blender.py.
WR=.30;WZ=.66
stuff('fork','1d1e20',.34,.5);stuff('alloy','8b8f92',.38,.85);stuff('enginecase','3a3c3f',.5,.7);stuff('enginedark','17181a',.55,.4);stuff('fin','5d6165',.48,.8);stuff('seatvinyl','141416',.5,code='cloth');stuff('spring','a3121a',.35);stuff('chain','4d4a44',.5,.8);stuff('jacket','20242b',.8,code='cloth');stuff('jeans','26324a',.9,code='cloth');stuff('exhaust','17181a',.45,.5);stuff('wheelpaint','151618',.34,.4);stuff('muffler','8d9194',.3,1);stuff('dial','0a0c0e',.1);stuff('graphite','16181b',.28)
M=Model();H=np.hypot
def rings(rows,mat,n=24,group='body',ends=True,p=.8,flip=False):
 # A body made of closed cross sections along its length: (z, centre y, half width, half height above, below).
 R=[[np.array([math.copysign(abs(math.cos(a))**p,math.cos(a))*w,y+(math.copysign(abs(math.sin(a))**p,math.sin(a)))*(u if math.sin(a)>0 else d),z]) for a in np.arange(n)/n*2*pi] for z,y,w,u,d in rows]
 M.grid(R,mat,group,closeU=True,flip=flip)
 if ends:
  for r,s in ((R[0],1),(R[-1],-1)):
   s=s*(1 if R[0][0][2]>R[-1][0][2] else -1);q=np.array(r);F=[(i,(i+1)%n,n) for i in range(n)];M.add(np.vstack([q,q.mean(0)]),np.tile([0,0,float(s)],(n+1,1)),F if s>0 else [f[::-1] for f in F],mat,group)
 return R
def face(rows,mat,want,group='body',closeU=False):
 # A grid that is turned so that it looks the way asked for: a direction, or away from a point.
 G=np.asarray(rows,float);n,m=G.shape[:2];A=G[:-1,:-1];B=G[:-1,1:];C=G[1:,1:];k=np.cross(B-A,C-A).reshape(-1,3);mid=((A+C)/2).reshape(-1,3);w=np.asarray(want[1],float);d=np.tile(w,(len(mid),1)) if want[0]=='to' else mid-w
 M.grid(G,mat,group,closeU=closeU,flip=bool((k*d).sum()<0))
def more(rows,n=4):return [tuple(r) for r in smooth(rows,n)]
def shell(upper,lower,out,bulge,mat,th=.006,m=7,n=3,e=1):
 # A curved cover between an upper and a lower line, with a rounded rim all the way round.
 A,B=smooth(upper,n),smooth(lower,n);out=np.asarray(out,float);k=len(A);R=[]
 for i in range(k):
  f=min(1,4*min(i,k-1-i)/(k-1)+.15);row=[]
  for s in np.linspace(0,1,m):row.append(A[i]*(1-s)+B[i]*s+out*bulge*(4*s*(1-s))**.8*f)
  row=[row[0]-out*th]+row+[row[-1]-out*th];R.append([U4(q,e) for q in row])
 R=[[q-U4(out,e)*th for q in R[0]]]+R+[[q-U4(out,e)*th for q in R[-1]]];R=np.array(R);o=np.asarray(U4(out,e),float);face(R,mat,('to',o));face(R[1:-1,1:-1]-o*th*1.2,'liner',('to',-o))
# ------------------------------------------------------------ wheels: five forked spokes, brake disc on one side
def wheel(R_,rim,half,seg=40):
 prof=[(rim+.003,-half*.62),(rim+.014,-half*.80),(rim+.032,-half*.97),(R_-.030,-half*1.0),(R_-.014,-half*.86),(R_-.005,-half*.55),(R_,-half*.18)];prof+=[(a,-b) for a,b in prof[::-1]]
 M.lathe(prof,(0,0,0),'x','tyre',seg,'wheel',flip=True);o=half*.66
 for s in (1,-1):M.lathe([(rim+.006,s*(o+.003)),(rim+.001,s*(o+.006)),(rim-.008,s*(o+.002)),(rim-.014,s*(o-.010)),(rim-.018,0)],(0,0,0),'x','wheelpaint',seg,'wheel',flip=s>0)
 for i in range(5):
  A=i/5*2*pi+.3
  for q in (-1,1):
   rows=[]
   for r,w,d,off in ((.030,.014,.022,.0),(.085,.011,.017,.004),(.135,.0095,.014,.020),(rim-.030,.0095,.013,.040),(rim-.010,.014,.014,.046)):
    c=np.array([0,math.sin(A)*r+math.cos(A)*off*q,math.cos(A)*r-math.sin(A)*off*q]);t=np.array([0,math.cos(A),-math.sin(A)]);x=np.array([1,0,0.]);rows.append([c+x*d*math.cos(g)+t*w*math.sin(g) for g in np.arange(8)/8*2*pi])
   M.grid(rows,'wheelpaint','wheel',closeU=True)
 for s in (1,-1):M.lathe([(0,s*.044),(.013,s*.044),(.016,s*.034),(.034,s*.030),(.040,s*.010),(.040,0)],(0,0,0),'x','alloy',16,'wheel',flip=s>0)
 # the disc, with its carrier and a ring of holes
 x=.050;M.lathe([(.078,x-.002),(.118,x-.002),(.118,x-.002),(.118,x+.002),(.118,x+.002),(.078,x+.002),(.078,x+.002),(.078,x-.002)],(0,0,0),'x','disc',32,'wheel',flip=True)
 for i in range(6):A=i/6*2*pi;M.tube([(x-.006,math.sin(A)*.036,math.cos(A)*.036),(x,math.sin(A+.25)*.082,math.cos(A+.25)*.082)],[(.0035,.009),(.003,.008)],'enginedark',5,'wheel')
 for i in range(18):
  A=i/18*2*pi;r=.092+.014*(i%2)
  M.lathe([(0,.0004),(.0045,.0003)],(x+.002,math.sin(A)*r,math.cos(A)*r),'x','gap',6,'wheel',flip=True)
wheel(WR,.214,.056);PLACES=[[0,WR,WZ,0],[0,WR,-WZ,1]]
# ------------------------------------------------------------ front: fork, mudguard, lamp, bars
AX=np.array([0,WR,WZ]);TOP_=np.array([0,.895,.392]);fd=unit(TOP_-AX)
for e in (1,-1):
 a=AX+[e*.083,0,0];M.tube([a-fd*.02,a+fd*.03,a+fd*.30],[.024,.027,.0265],'fork',12);M.tube([a+fd*.30,a+fd*.64],.0185,'chrome',10);M.tube([a+fd*.29,a+fd*.315],.030,'rubber',12);M.lathe([(0,.012*e),(.012,.011*e),(.014,0)],a+[e*.024,0,0],'x','steel',8,flip=e>0)
 M.tube([a+fd*.47,a+fd*.50],.031,'enginedark',12);M.tube([a+fd*.615,a+fd*.645],.031,'alloy',12)
M.tube([(-.055,WR,WZ),(.055,WR,WZ)],.012,'steel',8)
for k,w in ((.485,.016),(.63,.014)):
 c=AX+fd*k;M.box(c+np.array([0,0,-.012]),(.085,.016,.036),'alloy' if k>.6 else 'enginedark',.012,2,turn=rot('x',25))
M.tube([AX+fd*.46+[0,0,-.035],AX+fd*.66+[0,0,-.035]],.026,'enginedark',12)
M.box(AX+np.array([.072,.030,-.100]),(.020,.046,.028),'enginecase',.010,2,turn=rot('x',-20));M.tube(smooth([(.075,.38,.575),(.095,.55,.52),(.09,.72,.46),(.16,.92,.38)],3),.004,'black',5)
G=[]
for a in np.radians(np.linspace(36,160,17)):
 t=(math.degrees(a)-36)/124;w=.058+.010*math.sin(t*pi);r=WR+.016
 G.append([np.array([x*w,WR+math.sin(a)*(r+d),WZ+math.cos(a)*(r+d)]) for x,d in ((-1,-.032),(-1.02,-.014),(-.90,.004),(-.45,.016),(0,.020),(.45,.016),(.90,.004),(1.02,-.014),(1,-.032))])
M.grid(G,'paint');M.grid([[p*[.94,1,1]-unit(p-np.array([p[0],WR,WZ]))*.005 for p in g] for g in G],'liner',flip=True)
for e in (1,-1):M.tube([(e*.068,WR+.27,WZ-.10),(e*.085,WR+.14,WZ-.075),(e*.090,WR+.03,WZ-.01)],(.0045,.011),'fork',6)
# the lamp: a lens over a bowl, in a painted cowl with a small dark screen over it
lc=np.array([0,.862,.535])
def lampring(k,z,dy=0):
 out=[]
 for a in np.arange(28)/28*2*pi:
  c,s=math.cos(a),math.sin(a);w=.098*(1+.10*max(0,s)) ;h=.066 if s>0 else .078;out.append(lc+np.array([math.copysign(abs(c)**.72,c)*w*k,math.copysign(abs(s)**.80,s)*h*k+dy,z]))
 return out
face([lampring(.72,-.085,.01),lampring(1.03,-.055,.006),lampring(1.14,-.020,.002),lampring(1.13,.004),lampring(1.09,.012),lampring(1.02,.010),lampring(.99,.0)],'paint',('from',lc+np.array([0,0,-.03])),closeU=True)
face([lampring(.99,.002),lampring(.80,-.030),lampring(.40,-.058),lampring(.02,-.062)],'bowl',('to',(0,0,1)),closeU=True);face([lampring(1.0,.008),lampring(.80,.020),lampring(.45,.030),lampring(.01,.033)],'whitelens',('to',(0,0,1)),'glass',closeU=True)
M.lathe([(.022,-.05),(.022,-.022),(.014,-.012),(0,-.010)],lc,'z','head',14);M.tube([lc+np.array([x,-.046-.010*(1-(x/.06)**2),-.004]) for x in np.linspace(-.060,.060,7)],.0045,'run',6)
M.grid([[lc+np.array([x*w,y,z-.030*x*x]) for x in np.linspace(-1,1,9)] for y,z,w in ((.062,.000,.098),(.095,-.022,.096),(.130,-.055,.084),(.158,-.090,.066))],'visor','body',both=True,flip=False)
M.box((0,.985,.452),(.070,.038,.022),'enginedark',.016,2,turn=rot('x',-38));M.box((0,.998,.438),(.056,.028,.006),'dial',.004,1,turn=rot('x',-38))
# handlebar, grips, levers, switches, mirrors, cables
BAR=smooth([(-.415,.982,.225),(-.30,.992,.262),(-.17,.985,.335),(-.07,.945,.372),(.07,.945,.372),(.17,.985,.335),(.30,.992,.262),(.415,.982,.225)],4);M.tube(BAR,.0115,'enginedark',10)
GR=[(np.array([e*.348,.988,.246]),unit(np.array([-e*.95,.06,.30])),.0165) for e in (1,-1)]
for (c,a,r),e in zip(GR,(1,-1)):
 M.tube([c-a*.062,c-a*.058,c+a*.060],[.015,r,r],'rubber',10);M.tube([c-a*.085,c-a*.064],[.014,.0155],'alloy',10);q=c+a*.090;M.box(q,(.024,.021,.020),'enginedark',.010,2,turn=rot('y',e*17));M.tube(smooth([q+[0,0,.022],q+np.array([e*.035,-.003,.052]),c+np.array([e*.01,-.006,.062]),c-a*.055+np.array([0,-.006,.050])],3),(.0045,.008),'alloy',6)
 if e<0:M.box(q+np.array([e*-.012,.028,.018]),(.024,.014,.018),'enginedark',.006,1);M.box(q+np.array([e*-.012,.043,.018]),(.025,.003,.019),'black',.002,1)
 M.tube(smooth([q+np.array([0,.018,.006]),q+np.array([e*.012,.090,.022]),q+np.array([e*.055,.150,.018])],3),.0055,'enginedark',6);m=q+np.array([e*.098,.168,.012]);T=rot('y',-e*8)@rot('x',6)
 rr=lambda k,z:[m+T@np.array([math.copysign(abs(math.cos(a))**.6,math.cos(a))*.056*k,math.copysign(abs(math.sin(a))**.7,math.sin(a))*.034*k,z]) for a in np.arange(18)/18*2*pi]
 face([rr(.01,.024),rr(.30,.022),rr(.80,.016),rr(1,.0),rr(1,-.009),rr(.93,-.010)],'enginedark',('from',m),closeU=True);face([rr(.93,-.0085),rr(.5,-.0085),rr(.01,-.0085)],'mirror',('to',T@np.array([0,0,-1.])),closeU=True)
for L in ([(.27,.985,.30),(.20,.93,.43),(.08,.86,.47),(.05,.78,.36)],[(-.27,.985,.30),(-.19,.90,.44),(-.07,.84,.46),(-.06,.75,.34)],[(-.25,.97,.29),(-.16,.88,.40),(-.05,.80,.38),(-.06,.66,.20)],[(.25,.97,.29),(.15,.90,.42),(.04,.83,.45),(.03,.62,.36)]):M.tube(smooth(L,4),.0038,'black',5)
# ------------------------------------------------------------ frame, tank, covers, seat
M.tube([(0,.845,.372),(0,.765,.10),(0,.735,-.12)],[(.030,.036),(.026,.034),(.024,.03)],'enginedark',8);M.tube(smooth([(0,.80,.372),(0,.58,.305),(0,.36,.255),(0,.285,.17)],3),.021,'enginedark',10)
for e in (1,-1):
 M.tube(smooth([(0,.30,.20),(e*.085,.245,.10),(e*.095,.240,-.10),(e*.10,.34,-.19),(e*.10,.60,-.17),(e*.09,.735,-.14)],3),.014,'enginedark',8);M.tube([(e*.09,.725,-.12),(e*.088,.760,-.40),(e*.080,.805,-.74)],.0125,'enginedark',8);M.tube([(e*.10,.46,-.20),(e*.088,.755,-.46)],.011,'enginedark',8)
TK=more([(.345,.862,.050,.030,.030),(.335,.866,.092,.062,.052),(.29,.868,.128,.092,.075),(.20,.868,.150,.112,.105),(.09,.856,.152,.112,.105),(-.01,.834,.132,.098,.085),(-.09,.808,.098,.072,.055),(-.135,.792,.070,.040,.030),(-.145,.790,.040,.016,.014)],4);rings(TK,'paint',32,p=.74,flip=True)
M.lathe([(.034,0),(.034,.005),(.030,.009),(.012,.010),(0,.010)],(0,.976,.175),'y','alloy',20,flip=True);M.lathe([(.010,.0101),(0,.0115)],(0,.976,.175),'y','black',10,flip=True)
for e in (1,-1):
 # wings each side of the tank, side covers under the seat, the tail
 shell([(.120,.915,.255),(.150,.875,.330),(.168,.800,.430),(.172,.735,.475)],[(.140,.775,.150),(.166,.735,.250),(.176,.700,.350),(.172,.690,.440)],(1,.1,0),.010,'paint',e=e);shell([(.138,.772,.170),(.160,.725,.265),(.168,.690,.370)],[(.118,.690,.130),(.142,.640,.230),(.150,.620,.320)],(1,-.1,0),.006,'plastic',e=e)
 st=lambda A,B,f,g,o:[tuple(np.array(a_)*(1-f)+np.array(b_)*f+[o,0,0]) for a_,b_ in zip(A,B)]
 A_,B_=[(.120,.915,.255),(.150,.875,.330),(.168,.800,.430),(.172,.735,.475)],[(.140,.775,.150),(.166,.735,.250),(.176,.700,.350),(.172,.690,.440)];shell(st(A_,B_,.50,0,.0105)[:3],st(A_,B_,.72,0,.0095)[:3],(1,.1,0),.0015,'graphite',th=.002,m=4,e=e)
 shell([(.112,.765,-.10),(.122,.765,-.22),(.112,.775,-.36)],[(.106,.560,-.13),(.124,.575,-.24),(.112,.660,-.37)],(1,0,0),.012,'paint',e=e)
 shell([(.112,.800,-.34),(.118,.840,-.50),(.100,.872,-.68),(.064,.885,-.835)],[(.108,.745,-.35),(.112,.775,-.50),(.094,.812,-.68),(.058,.838,-.840)],(1,.05,0),.008,'paint',e=e)
 M.tube(smooth([(e*.118,.800,-.44),(e*.132,.850,-.52),(e*.128,.895,-.66),(e*.092,.915,-.80),(e*.045,.918,-.845)],4),(.0105,.0085),'enginedark',8)
M.tube([(-.05,.918,-.845),(.05,.918,-.845)],(.0105,.0085),'enginedark',8)
SE=more([(-.100,.812,.060,.014,.030),(-.125,.820,.092,.026,.035),(-.20,.818,.125,.028,.040),(-.30,.815,.140,.028,.040),(-.39,.828,.132,.032,.040),(-.43,.850,.118,.036,.040),(-.52,.874,.108,.030,.040),(-.66,.890,.092,.028,.040),(-.755,.897,.066,.018,.030),(-.768,.897,.045,.008,.012)],4);rings(SE,'seatvinyl',22,p=.62,flip=True)
for z,y,w in ((-.405,.872,.118),):M.tube([(x,y-.016*(x/w)**4,z) for x in np.linspace(-w,w,9)],.0035,'black',5)
# tail lamp, mudguard with the plate, indicators, reflector
def tl(k,z):return [np.array([math.copysign(abs(math.cos(a))**.6,math.cos(a))*.060*k,.862+math.copysign(abs(math.sin(a))**.8,math.sin(a))*.026*k,z]) for a in np.arange(20)/20*2*pi]
face([tl(1.12,-.80),tl(1.14,-.850),tl(1.02,-.856)],'black',('from',(0,.862,-.83)),closeU=True);face([tl(1.02,-.848),tl(.9,-.824),tl(.02,-.822)],'redback',('to',(0,0,-1)),closeU=True);face([tl(1.0,-.854),tl(.8,-.866),tl(.02,-.872)],'redlens',('to',(0,0,-1)),'glass',closeU=True)
M.tube([(x,.874-.006*(x/.05)**2,-.842+.3*x*x) for x in np.linspace(-.048,.048,9)],.0042,'tail',6)
for i in range(4):M.box(((i-1.5)*.022,.857,-.838),(.0085,.0075,.005),'brake',.002,1)
FE=[(.070,.800,-.60,.10),(.070,.795,-.78,.06),(.072,.755,-.865,.035),(.078,.680,-.905,.02),(.082,.590,-.935,.012),(.080,.500,-.955,.006),(.074,.455,-.962,.004)]
M.grid([[np.array([x*w,y+.006*(1-x*x),z-.012*(1-x*x)]) for x in np.linspace(-1,1,7)] for w,y,z,_ in smooth(FE,3)],'plastic',both=True)
px=np.array([0,.600,-.962]);pt=rot('x',14);PW,PH=.105,.060;M.box(px,(PW+.006,PH+.006,.0035),'plastic',.003,1,turn=pt);M.add([px+pt@np.array([a*PW,b*PH,-.0046]) for b in (-1,1) for a in (-1,1)],[pt@np.array([0,0,-1.])]*4,[(0,3,1),(0,2,3)],'plateR')
REARPLATE=[0,float(px[1]),PW*2,PH*2*math.cos(math.radians(14))];M.box(px+np.array([0,.080,.004]),(.030,.010,.016),'black',.006,1);M.box((0,.497,-.966),(.030,.014,.005),'reflect',.003,1,turn=pt)
def blink(c,d,e):
 M.tube([c-np.array([e*.075,0,0]),c-np.array([e*.022,0,0])],[.0075,.006],'rubber',6);T=rot('y',0);k=lambda r,z:[c+np.array([math.cos(a)*.030*r,math.sin(a)*.017*r,z*d]) for a in np.arange(14)/14*2*pi]
 face([k(.02,-.031),k(.25,-.030),k(.8,-.018),k(1,.0),k(1,.008)],'enginedark',('from',c),closeU=True);face([k(.96,.002),k(.6,-.006),k(.02,-.008)],'amber',('to',(0,0,d)),closeU=True);face([k(.98,.006),k(.85,.016),k(.5,.021),k(.02,.022)],'amberlens',('to',(0,0,d)),'glass',closeU=True)
for e in (1,-1):blink(np.array([e*.160,.752,-.868]),-1,e);blink(np.array([e*.200,.800,.470]),1,e)
# ------------------------------------------------------------ rear: swing arm, springs, chain
for e in (1,-1):
 M.tube([(e*.092,.345,-.17),(e*.098,.325,-.42),(e*.100,WR,-.69)],[(.020,.028),(.016,.024),(.015,.022)],'enginedark',8);M.lathe([(0,.014*e),(.015,.012*e),(.017,0)],(e*.112,WR,-WZ),'x','steel',8,flip=e>0);M.box((e*.106,WR,-.70),(.005,.018,.026),'alloy',.003,1)
 a,b=np.array([e*.128,.345,-.575]),np.array([e*.118,.745,-.430]);d=unit(b-a);u=unit(np.cross(d,[1,0,0]));v=np.cross(d,u);L=np.linalg.norm(b-a);M.tube([a,a+d*L*.45],.018,'enginedark',10);M.tube([a+d*L*.4,b],.009,'chrome',8);M.tube([a+d*.012,a+d*.030],.030,'alloy',12);M.tube([b-d*.060,b-d*.020],[.030,.026],'enginedark',12)
 k=np.linspace(0,1,72);M.tube([a+d*(.035+(L-.095)*t)+(u*math.cos(t*7.5*2*pi)+v*math.sin(t*7.5*2*pi))*.0275 for t in k],.0052,'spring',5)
M.tube([(-.10,.335,-.19),(.10,.335,-.19)],.018,'enginedark',8);M.tube([(-.10,WR,-WZ),(.10,WR,-WZ)],.011,'steel',8)
cx=.078;r1,r2=.034,.082;a,b=np.array([cx,.345,-.135]),np.array([cx,WR,-WZ]);chain=[a+np.array([0,math.cos(t)*r1,math.sin(t)*r1]) for t in np.linspace(pi,0,7)]+[b+np.array([0,math.cos(t)*r2,-math.sin(t)*r2]) for t in np.linspace(0,pi,13)]
M.tube(chain,[(.0035,.0075)]*len(chain),'chain',6,closed=True,caps=False,up=(1,0,0));M.lathe([(.030,-.0025),(r2+.002,-.0025),(r2+.002,.0025),(.030,.0025)],b,'x','steel',30,flip=True);M.lathe([(.030,.0025),(.030,-.0025),(r2+.002,-.0025)],b,'x','steel',30,flip=False)
M.grid([[np.array([x,y+.010*math.sin(s*pi)+o,z]) for x,o in ((.060,0),(.068,.010),(.090,.010),(.098,0),(.098,-.022))] for s,y,z in ((0,.395,-.20),(.3,.395,-.32),(.6,.395,-.46),(.85,.400,-.60),(1,.392,-.72))],'plastic',both=True)
# ------------------------------------------------------------ engine
M.box((0,.335,.045),(.085,.085,.155),'enginecase',.030,2);M.box((0,.300,.05),(.075,.055,.16),'enginedark',.03,2);M.box((0,.395,-.07),(.078,.060,.080),'enginecase',.025,2)
for e in (1,-1):
 r=.088 if e<0 else .076;c=(e*.080,.330,.070 if e<0 else .085);M.lathe([(r+.006,0),(r+.006,e*.010),(r,e*.020),(r-.012,e*.032),(r-.030,e*.038),(r*.45,e*.040),(r*.42,e*.036),(0,e*.036)],c,'x','enginecase' if e>0 else 'alloy',28,flip=e>0)
 for i in range(7):A=i/7*2*pi;M.lathe([(0,e*.0265),(.005,e*.026),(.0055,e*.014)],(c[0],c[1]+math.sin(A)*(r+.001),c[2]+math.cos(A)*(r+.001)),'x','steel',6,flip=e>0)
 M.lathe([(.046,0),(.046,e*.014),(.038,e*.022),(0,e*.024)],(e*.078,.345,-.100),'x','enginedark',20,flip=e>0)
tilt=rot('x',14);o=np.array([0,.405,.115]);at=lambda x,y,z:o+tilt@np.array([x,y,z])
for i in range(8):M.box(at(0,.030+i*.0165,0),(.068-.002*(i>5),.0035,.066),'fin',.0032,1,turn=tilt)
M.box(at(0,.085,0),(.050,.075,.048),'enginedark',.012,1,turn=tilt)
for i in range(4):M.box(at(0,.170+i*.014,0),(.062,.003,.060),'fin',.0028,1,turn=tilt)
M.box(at(0,.190,0),(.050,.032,.048),'enginecase',.012,1,turn=tilt);M.box(at(0,.236,0),(.046,.020,.052),'enginecase',.014,2,turn=tilt)
for e in (1,-1):M.lathe([(.026,0),(.026,e*.008),(.020,e*.012),(0,e*.012)],at(e*.050,.205,0),'x','alloy',16,flip=e>0)
M.tube([at(.052,.185,.03),at(.085,.195,.05),(.060,.70,.10)],.0045,'black',5);M.box((0,.600,-.030),(.040,.045,.060),'enginedark',.015,2);M.box((0,.610,-.150),(.080,.075,.070),'plastic',.02,2);M.tube([(0,.60,.06),(0,.60,-.10)],.024,'rubber',10)
# exhaust: down in front, under the engine, up along the right
EX=smooth([at(-.005,.180,.060),(-.010,.600,.245),(-.020,.480,.272),(-.045,.330,.235),(-.085,.232,.120),(-.108,.222,-.060),(-.118,.262,-.220),(-.140,.312,-.330)],4);M.tube(EX,.0175,'muffler',12)
MU=[(-.145,.320,-.345),(-.150,.335,-.385),(-.158,.362,-.47),(-.166,.396,-.60),(-.172,.428,-.72),(-.174,.440,-.765)];M.tube(MU,[(.022,.022),(.036,.044),(.041,.054),(.041,.055),(.038,.050),(.030,.040)],'exhaust',16);M.tube([(-.174,.440,-.760),(-.175,.445,-.785)],[(.033,.043),(.030,.040)],'muffler',16);M.tube([(-.176,.452,-.780),(-.177,.455,-.800)],.014,'muffler',10);M.tube([(-.177,.455,-.799),(-.1771,.4552,-.8005)],.0115,'gap',10)
shell([(-.200,.395,-.42),(-.208,.425,-.53),(-.214,.452,-.66)],[(-.200,.345,-.42),(-.208,.375,-.53),(-.214,.405,-.66)],(-1,.0,0),.006,'muffler',th=.004);M.tube([(-.12,.46,-.50),(-.165,.43,-.56)],(.005,.012),'enginedark',6)
# pegs, pedals, stand
for e in (1,-1):
 M.box((e*.110,.370,-.205),(.010,.060,.045),'alloy',.008,1);M.tube([(e*.115,.345,-.200),(e*.205,.345,-.205)],[(.011,.011),(.013,.010)],'rubber',8);M.tube([(e*.110,.440,-.47),(e*.185,.445,-.475)],.010,'rubber',8)
M.tube(smooth([(.108,.345,-.13),(.120,.325,-.02),(.130,.335,.03),(.170,.340,.035)],3),.0055,'steel',6);M.tube([(.150,.339,.034),(.182,.340,.035)],.009,'rubber',8);M.tube(smooth([(-.112,.335,-.18),(-.135,.300,-.06),(-.140,.305,.02)],3),.006,'steel',6);M.box((-.146,.310,.030),(.018,.004,.022),'steel',.003,1)
M.tube([(.095,.255,-.10),(.140,.190,-.30)],.008,'enginedark',6);M.box((.143,.184,-.315),(.012,.004,.022),'steel',.003,1);M.tube([(-.08,.25,-.06),(-.11,.165,-.24),(.11,.165,-.24),(.08,.25,-.06)],.010,'enginedark',6)
shell([(.075,.300,.235),(.088,.290,.10),(.084,.285,-.02)],[(.030,.215,.215),(.040,.200,.10),(.038,.205,-.02)],(1,-.5,0),.008,'plastic');shell([(.075,.300,.235),(.088,.290,.10),(.084,.285,-.02)],[(.030,.215,.215),(.040,.200,.10),(.038,.205,-.02)],(1,-.5,0),.008,'plastic',e=-1)
# ------------------------------------------------------------ the rider
person(M,(0,.875,-.255),(0,1.365,-.050),[(c,a,r) for c,a,r in GR],[(.158,.438,-.255),(-.158,.438,-.255)],top='jacket',legs='jeans',bare=False,hat='graphite',knee=(.185,.735,.085),elbow=(.085,-.20),wide=.97,look=-4)
say('parts')
# The shape that throws the shadow.
for x,y,z,_ in PLACES:M.lathe([(0,-.045),(WR-.004,-.045),(WR-.004,.045),(0,.045)],(0,y,z),'x','black',20,'shade',flip=True)
rings([TK[0]]+TK[4:-4:6]+[TK[-1]],'black',10,'shade',p=.74,flip=True);rings([SE[0]]+SE[4:-4:6]+[SE[-1]],'black',8,'shade',flip=True);M.box((0,.40,.05),(.09,.20,.17),'black',0,0,'shade');M.box((0,.66,-.20),(.11,.10,.15),'black',0,0,'shade')
for e in (1,-1):M.tube([(e*.083,.30,.66),(e*.083,.89,.39)],.026,'black',6,'shade')
M.tube(BAR,.013,'black',6,'shade');M.tube([(0,.87,-.25),(0,1.10,-.17),(0,1.28,-.08)],[(.16,.12),(.175,.12),(.19,.10)],'black',10,'shade');M.tube([(0,1.38,-.01),(0,1.54,0),(0,1.68,0)],[.11,.15,.09],'black',10,'shade');M.tube([(-.15,.438,-.70),(-.17,.438,-.76)],.05,'black',8,'shade');M.tube([(0,.80,-.80),(0,.47,-.96)],[(.07,.02),(.08,.02)],'black',6,'shade')
for e in (1,-1):M.tube([(e*.19,1.26,-.09),(e*.33,1.08,.02),(e*.345,.99,.24)],[.06,.05,.035],'black',6,'shade');M.tube([(e*.10,.88,-.24),(e*.185,.735,.085),(e*.158,.40,-.25)],[.09,.075,.05],'black',6,'shade')
finish(M,'bike',PLACES,dict(radius=WR,axle=WZ,rim=.214,tread=.056,dust=.45,middle=0,rear=REARPLATE,front=[0,-5,1,1]),w=.85,l=1.5,nx=34,nz=60)
