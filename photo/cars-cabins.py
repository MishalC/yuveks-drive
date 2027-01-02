# What the driver sees from the seat: dashboard, wheel or bars, doors, housings of the mirrors, and a forearm with its hand.
# usage: cars-blender.py -- cabins suv|hatch|bike|tuk [quick]. Makes docs/photo/own-cab-<name>.bin
# The eye is at [0, E, 0], looking along z, with x to the left. The driver sits on the right, so a car's cabin reaches to the left.
# The looking glasses, the clock face and the places of the hands stay as vehicle-data.js gives them: the numbers below agree with it.
NAME=ARG[1];SEL=dict(suv=0,hatch=1,bike=2,tuk=3)[NAME];E=[1.58,1.34,1.57,1.52][SEL];CAR=SEL<2
stuff('pad','16171a',.72,code='grain');stuff('lower','26272b',.78,code='grain');stuff('leather','131416',.52,code='grain');stuff('piano','060607',.10);stuff('glassy','030405',.06);stuff('pillar','6f6b64',.95,code='cloth');stuff('thread','6b6d70',.8);stuff('button','202226',.5);stuff('mark','b9bcbf',.6);stuff('nail','9c6a54',.34);stuff('sleeve','8a95a0',.9,code='cloth');stuff('jacket','20242b',.8,code='cloth');stuff('carpet','121214',.98,code='cloth');stuff('castgrey','4b4e52',.5,.7);stuff('red','8c0f0c',.4);stuff('skin','68462f',.64,code='tyre');stuff('barpaint','0d0e0f',.38);stuff('steelcowl','5f5c55',.8);stuff('canvasin','2f3033',.92,code='cloth');stuff('tintscreen','0d1013',.08)
M=Model();M.g['turning']=[];M.g['arm']=[];sg=lambda v,p:math.copysign(abs(v)**p,v);Y=lambda y:E+y
def oval(c,w,h,z=None,square=2,n=28,tx=(1,0,0),ty=(0,1,0)):
 # a rounded rectangle round c; square 2 is an ellipse, more is boxier
 p=2/square;c=np.asarray(c,float);tx,ty=np.asarray(tx,float),np.asarray(ty,float);return [c+tx*w*sg(math.cos(a),p)+ty*h*sg(math.sin(a),p) for a in np.arange(n)/n*2*pi]
def loft(rows,mat,square=2,n=24,sub=3,group='body',caps=True,up=(0,1,0)):
 # A body along a line of [x, y, z, half width, half height].
 R=np.array([r[:5] for r in rows],float);R=smooth(R,sub) if sub>1 and len(R)>2 else R;G=[];up=np.asarray(up,float)
 for i in range(len(R)):
  t=unit(R[min(i+1,len(R)-1),:3]-R[max(i-1,0),:3]);a=unit(np.cross(up,t));b=np.cross(t,a);G.append(oval(R[i,:3],max(R[i,3],1e-4),max(R[i,4],1e-4),None,square,n,a,b))
 mid=R[:,:3].mean(0);G=np.array(G);A=G[:-1,:-1];k=np.cross(G[:-1,1:]-A,G[1:,1:]-A);o=A-G[:-1].mean(1)[:,None];M.grid(G,mat,group,closeU=True,flip=bool((k*o).sum()<0))
 if caps:
  for q,d in ((G[0],unit(R[0,:3]-R[1,:3])),(G[-1],unit(R[-1,:3]-R[-2,:3]))):c=q.mean(0);face([q,(q+c*3)/4,(q*.02+c*.98)],mat,('to',d),group,closeU=True)
def mouth(x,y,rings,mat,square=3,n=40,group='body'):face([oval((x,y,z),w,h,None,square,n) for w,h,z in rings],mat,('to',(0,0,-1)),group,closeU=True)
def line_(P,w,mat,group='body',seg=4):M.tube(np.asarray(P,float),w,mat,seg,group,caps=False)
def stitch(P,N_,mat='thread',long=.0052,gap=.0042,group='body',thick=.0009):
 # a row of stitches along a line that lies on a surface
 P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=int(d[-1]/(long+gap));at=lambda s:np.array([np.interp(s,d,P[:,k]) for k in range(3)])
 for i in range(n):
  s=(i+.5)*(long+gap);a,b=at(s-long/2),at(s+long/2);nn=unit(N_(s/d[-1]) if callable(N_) else np.asarray(N_,float));t=unit(b-a);u=np.cross(nn,t);q=[a-u*thick,a+u*thick,b+u*thick,b-u*thick];m=(a+b)/2+nn*.0011;M.add(q+[m],[unit(nn-u),unit(nn+u),unit(nn+u),unit(nn-u),nn],[(0,4,1),(1,4,2),(2,4,3),(3,4,0)] if np.cross(q[1]-q[0],m-q[0])@nn<0 else [(0,1,4),(1,2,4),(2,3,4),(3,0,4)],mat,group)
def dial(c,r,d,axis,mat,rim='satin',n=22,group='body'):
 # a knob whose face looks along -axis (towards the driver)
 M.lathe([(r*.96,d),(r,d*.8),(r,0),(r,0),(r*.93,-d*.12),(r*.93,-d*.12),(0,-d*.14)],c,axis,mat,n,group,flip=axis!='x')
# ------------------------------------------------------------ a forearm and its hand, lying along z, fingers round a bar at z .365
def forearm(bare,bar=.0165):
 L=.365;n=22;R=bar+.0088;rows=[(-.34,-.040,.060,.060),(-.25,-.030,.057,.057),(-.14,-.016,.054,.053),(-.04,-.006,.0505,.049),(.06,-.001,.0455,.0435),(.14,.002,.039,.0365),(.205,.004,.0325,.029),(.245,.006,.0295,.0235),(.272,.010,.0305,.0205),(.298,.0165,.0355,.0185),(.322,.0225,.0395,.0170),(.345,.0265,.0410,.0155),(.362,.0275,.0395,.0130),(.374,.0265,.034,.0095)]
 R_=smooth(np.array(rows,float),3);G=[]
 for z,y,w,h in R_:
  row=[];k=max(0,min(1,(z-.29)/.05));wr=math.exp(-((z-.243)/.010)**2)*.0008
  for a in np.arange(n)/n*2*pi:
   c,s=math.cos(a),math.sin(a);x=w*sg(c,.86);b=(h+wr)*sg(s,.86)
   if s>0:b+=k*.0024*math.cos((x/.0205)*2*pi-.0+pi)*(1-abs(x/w)**4)*math.sin(a)+k*.001  # knuckles and the hollows between them
   row.append([x,y+b,z])
  G.append(row)
 cut=0 if bare else int(np.searchsorted(R_[:,0],.235));face(G[cut:],'skin',('from',(0,0,.15)),'arm',closeU=True);q=np.array(G[-1]);face([q,(q+q.mean(0))/2,q*.02+q.mean(0)*.98],'skin',('to',(0,0,1)),'arm',closeU=True);q=np.array(G[cut]);face([q,q*.02+q.mean(0)*.98],'skin',('to',(0,0,-1)),'arm',closeU=True)
 at=lambda g,r,o:np.array([o,math.sin(g)*r,L-math.cos(g)*r])
 for o,f,l in ((.0305,.0098,3.95),(.0100,.0104,4.15),(-.0105,.0101,4.05),(-.0300,.0087,3.75)):
  g=np.linspace(.55,l,19);rad=[]
  for v in (g-.55)/(l-.55):rad.append(f*(1.08-.20*v+.085*math.exp(-((v-.36)/.055)**2)+.06*math.exp(-((v-.70)/.05)**2)-(.0 if v<.93 else (v-.93)*5)))
  M.tube([at(v,R+.0035-.002*i/18,o*(1-.05*i/18)) for i,v in enumerate(g)],rad,'skin',12,'arm')
 # the thumb comes round the near side of the bar and lies along it
 T_=smooth([(.004,.003,.222),(.013,.003,.246),(.025,.003,.272),(.0375,.0025,.298),(.0475,.0045,.320),(.0535,.0095,.3355),(.0560,.0170,.347),(.0555,.0215,.354)],4);nT=len(T_);v_=np.linspace(0,1,nT);rad=list(np.interp(v_,[0,.15,.38,.55,.66,.74,.84,.95,1],[.004,.0105,.0165,.0146,.0120,.0124,.0112,.0098,.0060]));M.tube(T_,rad,'skin',12,'arm')
 t=unit(T_[-1]-T_[-4]);c=T_[-3];out=unit(np.array([.55,.35,-.75])-t*(np.array([.55,.35,-.75])@t));s=np.cross(t,out);face([[c+t*u*.0068+s*math.sin(v)*.0062+out*(.0098*math.cos(v*.9)+.0006-.001*u*u) for v in np.linspace(-.95,.95,7)] for u in np.linspace(-1,1,5)],'nail',('to',out),'arm')
 if bare:
  # a short sleeve with its hem
  sl=smooth(np.array([(-.36,-.044,.079,.078),(-.24,-.030,.074,.073),(-.15,-.018,.071,.069),(-.085,-.010,.0705,.068)]),4);G=[[[w*math.cos(a)*(1+.014*math.sin(a*3+z*40)),y+h*math.sin(a)*(1+.02*math.sin(a*2+z*55)),z] for a in np.arange(26)/26*2*pi] for z,y,w,h in sl];face(G,'sleeve',('from',(0,-.02,-.2)),'arm',closeU=True);e=np.array(G[-1]);c=e.mean(0);face([e,c+(e-c)*.97+[0,0,.002],c+(e-c)*.93,c+(e-c)*.80-[0,0,.03]],'sleeve',('to',(0,0,1)),'arm',closeU=True);line_([c+(v-c)*1.004-[0,0,.014] for v in np.vstack([e,e[:1]])],.0009,'gap','arm')
 else:
  sl=smooth(np.array([(-.36,-.044,.072,.072),(-.20,-.024,.067,.066),(-.05,-.008,.061,.060),(.08,0,.054,.053),(.17,.003,.046,.044),(.222,.005,.0405,.037),(.252,.007,.0385,.033)]),5);G=[[[w*math.cos(a)*(1+.022*math.sin(a*2+z*60)+.012*math.sin(a*5-z*90)),y+h*math.sin(a)*(1+.030*math.sin(z*74+a*1.7)),z] for a in np.arange(26)/26*2*pi] for z,y,w,h in sl];face(G,'jacket',('from',(0,-.02,-.05)),'arm',closeU=True);e=np.array(G[-1]);c=e.mean(0);face([e,c+(e-c)*.96+[0,0,.002],c+(e-c)*.90,c+(e-c)*.78-[0,0,.03]],'jacket',('to',(0,0,1)),'arm',closeU=True);line_([c+(v-c)*1.01-[0,0,.022] for v in np.vstack([e,e[:1]])],.0012,'gap','arm')
forearm(SEL!=2,.0165 if CAR else .0195)
def oneskin(voxel=.0013,want=5200):
 # palm, fingers and thumb become one skin, with soft webs where they meet
 import bpy
 P_=[];F=[];n=0;rest=[]
 for g in M.g['arm']:
  if g[3]!='skin':rest.append(g);continue
  key={};idx=np.zeros(len(g[0]),int)
  for i,v in enumerate(np.round(g[0]*2e5).astype(int)):idx[i]=key.setdefault(tuple(v),len(key))
  q=np.zeros((len(key),3));q[idx]=g[0];tri=[t for t in idx[g[2]] if len(set(t))==3];P_.append(q);F+=[[int(a)+n for a in t] for t in tri];n+=len(q)
 me=bpy.data.meshes.new('hand');me.from_pydata(np.concatenate(P_).tolist(),[],F);ob=bpy.data.objects.new('hand',me);bpy.context.scene.collection.objects.link(ob)
 m=ob.modifiers.new('one','REMESH');m.mode='VOXEL';m.voxel_size=voxel;m.adaptivity=0;s=ob.modifiers.new('soft','SMOOTH');s.factor=.5;s.iterations=5
 dg=bpy.context.evaluated_depsgraph_get();e=ob.evaluated_get(dg).to_mesh();e.calc_loop_triangles();count=len(e.loop_triangles);d=ob.modifiers.new('fewer','DECIMATE');d.ratio=min(1,want/count)
 dg=bpy.context.evaluated_depsgraph_get();e=ob.evaluated_get(dg).to_mesh();e.calc_loop_triangles();V=np.array([v.co[:] for v in e.vertices]);N_=np.array([v.normal[:] for v in e.vertices]);T=np.array([t.vertices[:] for t in e.loop_triangles]);say(f'one skin: {count} to {len(T)} triangles, {V.min(0).round(3)} {V.max(0).round(3)}')
 M.g['arm']=rest;M.add(V,N_,T,'skin','arm')
oneskin()
M.g['arm']=[(P*[-1,1,1],N_*[-1,1,1],T[:,::-1],m,o) for P,N_,T,m,o in M.g['arm']] # the thumb points to the middle of the vehicle
OCC=[]  # what keeps the light out but is never drawn: roof, back, floor, far doors
slab=lambda *q:OCC.append((np.array(q,float),np.array([[0,1,2],[0,2,3]])))
if CAR:
 suv=SEL==0;mid,half=.34,.81;span=lambda u:mid+u*half;bow=lambda u:.035*abs(u)**3;rx=-.47
 # ---------------------------------------------------------- dashboard
 PAD=smooth([(1.345,-.458),(1.20,-.442),(1.05,-.422),(.90,-.398),(.80,-.386),(.752,-.388),(.726,-.400),(.716,-.418),(.722,-.434)],4);LOW_=smooth([(.724,-.468),(.716,-.476),(.716,-.50),(.728,-.56),(.765,-.64),(.86,-.88)],3)
 U=np.linspace(-1,1,45);at=lambda z,y,u:np.array([span(u),Y(y-.012*u*u),z-bow(u)*(z<1 and 1 or max(.4,1-(z-1)*2))])
 face([[at(z,y,u) for u in U] for z,y in PAD],'pad',('to',(0,1,-.4)));face([[at(z,y,u) for u in U] for z,y in LOW_],'lower',('to',(0,.1,-1)))
 face([[at(z,y,u) for u in U] for z,y in ((.727,-.434),(.7205,-.438),(.7195,-.445),(.7195,-.458),(.7205,-.464),(.727,-.468))],'satin' if suv else 'piano',('to',(0,0,-1)))
 zs,ys=PAD[:,0][::-1],PAD[:,1][::-1]
 def on(x,z,o=0):  # a point on the top of the dashboard
  u=(x-mid)/half;zz=z+bow(u)*(1 if z<1 else max(.4,1-(z-1)*2));return np.array([x,Y(np.interp(zz,zs[3:],ys[3:])-.012*u*u)+o,z])
 front=lambda x,y,o=0:np.array([x,Y(y),float(np.interp(-y,-LOW_[:,1],LOW_[:,0]))-bow((x-mid)/half)-o])
 # the seam of the pad with two rows of stitches, the lid of the airbag, air slots under the windscreen, a light sensor, a grille at each end
 for z_ in (.787,.781):stitch([on(x,z_) for x in np.linspace(span(-.985),span(.985),60)],(0,1,-.25))
 line_([on(x,.784,.0002) for x in np.linspace(span(-.99),span(.99),60)],.0011,'gap')
 ab=outline([(.60,.845),(1.03,.845),(1.03,1.045),(.60,1.045)],.025) if 0 else None
 q=[(.60+.022*(1-math.cos(a)),1.045-.022*(1-math.sin(a))) for a in np.linspace(0,pi/2,5)]+[(1.03-.022*(1-math.sin(a)),1.045-.022*(1-math.cos(a))) for a in np.linspace(0,pi/2,5)]+[(1.03-.022*(1-math.cos(a)),.845+.022*(1-math.sin(a))) for a in np.linspace(0,pi/2,5)]+[(.60+.022*(1-math.sin(a)),.845+.022*(1-math.cos(a))) for a in np.linspace(0,pi/2,5)];q.append(q[0]);line_([on(x,z,.0003) for x,z in np.array([np.array(a)*(1-t)+np.array(b)*t for a,b in zip(q,q[1:]) for t in (0,.34,.67)]+[q[-1]])],.0012,'gap')
 for x0,x1 in ((-.36,.18),(.24,.44),(.50,1.04)):
  face([[on(x,z,.0006) for x in np.linspace(x0,x1,16)] for z in (1.165,1.195)],'gap',('to',(0,1,0)))
  for x in np.arange(x0+.006,x1,.0125):M.box(on(x,1.180,.0008),(.0013,.0014,.0155),'plastic',0,0)
  line_([on(x0,1.163,.001),on((x0+x1)/2,1.163,.001),on(x1,1.163,.001),on(x1,1.197,.001),on((x0+x1)/2,1.197,.001),on(x0,1.197,.001),on(x0,1.163,.001)],.0016,'plastic')
 M.lathe([(0,.0085),(.007,.006),(.010,.0)],on(.34,1.09),'y','piano',16,flip=True)
 for x in (1.02,-.34):
  c=on(x,1.06,.0012);M.lathe([(0,.0012),(.033,.0008)],c,'y','mesh',24,flip=True);M.lathe([(.032,.0005),(.0345,.0016),(.037,-.0005)],c,'y','plastic',24,flip=True)
 # hood over the clocks: sewn leather, a frame and the deep black inside
 loft([(0,Y(-.335),1.0,.125,.026),(0,Y(-.327),.90,.172,.054),(0,Y(-.322),.78,.191,.073),(0,Y(-.322),.664,.195,.078)],'pad',3.2,44,4,caps=False)
 mouth(0,Y(-.322),[(.195,.078,.664),(.1935,.0765,.6605),(.190,.073,.6595),(.1865,.0695,.6615),(.1845,.0675,.667)],'pad',3.2,52);mouth(0,Y(-.322),[(.1845,.0675,.667),(.1805,.0635,.6665),(.1795,.0625,.670)],'satin' if suv else 'piano',3.4,52);mouth(0,Y(-.3225),[(.1795,.0625,.670),(.168,.056,.684),(.160,.052,.6875),(.10,.02,.6885),(.001,.001,.6885)],'glassy',3.6,52)
 for g in (.7225,.716):
  p_=oval((0,Y(-.322),g),.1948,.0778,None,3.2,120);p_=[v for v in p_ if v[1]>Y(-.365)];p_.sort(key=lambda v:math.atan2(v[1]-Y(-.40),v[0]));stitch(p_,lambda s:(math.cos(s*pi),math.sin(s*pi)+.4,0))
 # ---------------------------------------------------------- screen, vents, switches
 def vent(x,y,w,h,round_=False):
  c=front(x,y)
  if round_:
   M.lathe([(w+.006,.006),(w+.006,-.004),(w+.002,-.008),(w-.003,-.005),(w-.004,.022),(0,.022)],c,'z','piano',30);M.lathe([(w-.003,-.0052),(w-.001,-.0085),(w+.002,-.0083)],c,'z','satin',30)
   for k in (-.55,-.18,.18,.55):M.box(c+np.array([0,w*k,.004]),(w*math.sqrt(1-k*k)*.97,.0012,.0085),'plastic',.001,1,turn=rot('x',18))
   M.box(c+np.array([0,0,-.003]),(.006,.006,.004),'satin',.002,1);return
  mouth(x,c[1],[(w+.007,h+.007,c[2]+.004),(w+.007,h+.007,c[2]-.004),(w+.004,h+.004,c[2]-.007),(w,h,c[2]-.0055),(w-.001,h-.001,c[2]+.022),(.002,.002,c[2]+.022)],'piano',6,36)
  for k in np.linspace(-.72,.72,4):M.box((x,c[1]+h*k,c[2]+.004),(w*.985,.0013,.0095),'plastic',.001,1,turn=rot('x',14))
  for k in np.linspace(-.8,.8,7):M.box((x+w*k,c[1],c[2]+.016),(.0010,h*.97,.005),'black',0,0)
  M.box((x+w*.1,c[1]-h*.1,c[2]-.0045),(.0055,.0065,.004),'satin',.002,1)
 if suv:
  sx,sy,sz=.42,-.352,.742;loft([(sx,Y(sy),sz+.010,.150,.068),(sx,Y(sy),sz+.006,.1575,.0755),(sx,Y(sy),sz-.003,.1585,.0765),(sx,Y(sy),sz-.006,.1565,.0745)],'satin',9,44,1,up=(0,1,0));g_=np.array(oval((sx,Y(sy),sz-.0066),.1548,.0728,None,9,44));M.add(np.vstack([g_,g_.mean(0)]),np.tile([0,0,-1.],(45,1)),[(k,44,(k+1)%44) for k in range(44)] if np.cross(g_[0]-g_[44//4],g_.mean(0)-g_[0])[2]>1e9 else [(k,(k+1)%44,44)[::-1] for k in range(44)],'glassy');[M.box((sx+.02*q_,Y(sy-.0695),sz-.0068),(.0035,.0012,.0003),'mark',0,0) for q_ in (-2,-1,0,1,2)]
  loft([(sx,Y(-.415),.800,.055,.016),(sx,Y(-.400),.785,.060,.018),(sx,Y(-.380),.775,.060,.016)],'plastic',4,20,2)
  for x in (.655,.185):vent(x,-.505,.060,.020)
  vent(.42,-.500,.145,.0165);vent(1.045,-.495,.058,.021);vent(-.40,-.495,.050,.021)
  for i in range(8):M.box(front(.295+i*.0355,-.548)+np.array([0,0,-.004]),(.0155,.0075,.005),'button',.002,1);M.box(front(.295+i*.0355,-.548)+np.array([0,0,-.0093]),(.005,.0008,.0003),'mark',0,0)
  for x in (.255,.585):dial(front(x,-.595)+np.array([0,0,-.006]),.0225,.016,'z','leather');M.lathe([(.0228,-.004),(.0238,-.002),(.0228,.0)],front(x,-.595)+np.array([0,0,-.006]),'z','satin',26)
 else:
  mouth(.34,Y(-.498),[(.196,.052,.724),(.196,.052,.711),(.192,.048,.708),(.15,.03,.7075),(.001,.001,.7075)],'piano',5,44)
  for x in (.235,.445):vent(x,-.478,.072,.019)
  vent(1.045,-.492,.033,.033,True);vent(-.395,-.492,.033,.033,True)
  c=front(.34,-.532);M.box((.34,Y(-.527),.7065),(.085,.0135,.002),'glassy',.002,1);[dial((.34+e*.118,Y(-.527),.705),.012,.010,'z','leather') for e in (1,-1)];M.box((.34,Y(-.480),.7055),(.011,.0085,.003),'red',.003,1)
  for i in range(6):M.box((.272+i*.0272,Y(-.5495),.7055),(.0115,.0045,.003),'button',.0015,1)
  for x in (.24,.34,.44):dial(front(x,-.620)+np.array([0,0,-.006]),.0235,.016,'z','leather');M.lathe([(.0238,-.004),(.0248,-.002),(.0238,.0)],front(x,-.620)+np.array([0,0,-.006]),'z','satin',26);M.box(front(x,-.620)+np.array([0,.013,-.0092]),(.0012,.006,.0006),'mark',0,0)
 # glove box, its catch, a seam each side of the middle, switches by the driver's knee
 gl=[(.66,-.545),(1.10,-.545),(1.10,-.76),(.66,-.76),(.66,-.545)];line_([front(x,y,.0004) for x,y in np.array([np.array(a)*(1-t)+np.array(b)*t for a,b in zip(gl,gl[1:]) for t in np.linspace(0,.9,8)])],.0014,'gap');M.box(front(.88,-.566)+np.array([0,0,-.004]),(.032,.008,.005),'leather',.004,2)
 for x in (.625,.12):line_([front(x,y,.0004) for y in np.linspace(-.47,-.80,10)],.0013,'gap')
 for i in range(3):M.box(front(-.33-.034*i,-.56)+np.array([0,0,-.003]),(.0145,.0095,.005),'button',.002,1)
 # ---------------------------------------------------------- between the seats
 loft([(.34,Y(-.86),.86,.115,.20),(.34,Y(-.84),.60,.112,.115),(.34,Y(-.86),.30,.105,.085),(.34,Y(-.83),-.05,.10,.11),(.34,Y(-.80),-.34,.10,.13)],'lower',5,28,3);face([[np.array([x,Y(-.775+.045*(z>.5)*(z-.5)*3),z]) for x in (.275,.34,.405)] for z in (.17,.3,.45,.62)],'piano',('to',(0,1,0)))
 loft([(.34,Y(-.78),.40,.026,.030),(.34,Y(-.755),.40,.020,.022)],'leather',2,18,1,up=(0,0,1));M.tube([(.34,Y(-.77),.40),(.34,Y(-.66),.385)],.0065,'satin',10);loft([(.34,Y(-.675),.387,.013,.014),(.34,Y(-.655),.385,.021,.024),(.34,Y(-.625),.381,.024,.029),(.34,Y(-.606),.378,.017,.021),(.34,Y(-.601),.377,.004,.005)],'leather',2.3,20,3,up=(0,0,1))
 face([[np.array([x,Y(-1.02+.22*max(0,(z-.9)/.5)),z]) for x in np.linspace(-.56,1.24,8)] for z in (-.4,.3,.9,1.4)],'carpet',('to',(0,1,0)))
 # the seat beside the driver: cushion, side rolls, backrest, sewn lines
 sx_=.72;cu=lambda x,z:np.array([x,Y(-.655-.022*math.exp(-((x-sx_)/.13)**2)-.06*max(0,(z-.30)/.14)**2+.03*math.exp(-((abs(x-sx_)-.205)/.045)**2)),z])
 face([[cu(x,z) for x in np.linspace(sx_-.245,sx_+.245,25)] for z in np.linspace(-.20,.44,12)],'leather',('to',(0,1,0)));face([[cu(x,.44)+[0,-d,f] for x in np.linspace(sx_-.245,sx_+.245,25)] for d,f in ((0,0),(.03,.016),(.09,.010),(.20,-.03))],'leather',('to',(0,0,1)))
 for e in (1,-1):face([[cu(sx_+e*.245,z)+[e*o,-d,0] for z in np.linspace(-.20,.44,12)] for d,o in ((0,0),(.03,.010),(.10,.010),(.24,-.01))],'leather',('to',(e,0,0)));line_([cu(sx_+e*.150,z)+[0,.0006,0] for z in np.linspace(-.18,.42,14)],.0013,'gap');stitch([cu(sx_+e*.142,z) for z in np.linspace(-.18,.42,30)],(0,1,0))
 for z in (.02,.17,.30):line_([cu(x,z)+[0,.0006,0] for x in np.linspace(sx_-.15,sx_+.15,12)],.0013,'gap')
 loft([(sx_,Y(-.68),-.19,.215,.055),(sx_,Y(-.45),-.26,.235,.062),(sx_,Y(-.22),-.33,.225,.058),(sx_,Y(-.10),-.37,.175,.045),(sx_,Y(-.075),-.38,.08,.02)],'leather',3.2,32,4,up=(0,0,1));loft([(sx_,Y(-.02),-.395,.07,.02),(sx_,Y(.02),-.40,.125,.045),(sx_,Y(.10),-.41,.125,.045),(sx_,Y(.15),-.415,.07,.02)],'leather',3,24,3,up=(0,0,1))
 for x in (-.16,.01):M.box((x,Y(-.90),.98),(.026,.042,.006),'rubber',.005,1,turn=rot('x',-28))
 # ---------------------------------------------------------- doors, pillars, the edge of the roof, the mirrors' housings
 for e in (1,-1):
  W=lambda x:mid+e*(x-mid) if e>0 else x   # right-hand numbers, mirrored for the left door
  X=(lambda x:2*mid-x) if e>0 else (lambda x:x);o=1 if e>0 else -1  # o points out of the car
  zz=np.linspace(-.42,1.18,17);prof=[(-.030,-1.0),(-.018,-.86),(-.010,-.74),(-.030,-.705),(-.045,-.690),(-.046,-.668),(-.030,-.655),(-.002,-.640),(.006,-.58),(.008,-.52),(.000,-.475),(-.006,-.458),(.006,-.447),(.035,-.445),(.060,-.447)]
  arm_=lambda z:max(0,min(1,(z+.40)/.12))*max(0,min(1,(.62-z)/.16))
  face([[np.array([X(rx)+o*(dx+(.034 if -.72<y<-.645 else 0)*(1-arm_(z))),Y(y),z]) for z in zz] for dx,y in smooth(prof,2)],'pad',('to',(-o,.3,0)))
  face([[np.array([X(rx)+o*dx,Y(y),z]) for z in zz] for dx,y in ((.012,-.446),(.014,-.434),(.021,-.431),(.028,-.436),(.030,-.450))],'rubber',('to',(0,1,0)));line_([(X(rx)+o*.0055,Y(-.60),z) for z in zz],.0013,'gap')
  stitch([(X(rx)+o*(-.0455),Y(-.680),z) for z in np.linspace(-.30,.44,40)],(-o,.3,0))
  # the pull, and the window switches on the arm rest
  M.tube(smooth([(X(rx)+o*.004,Y(-.555),.60),(X(rx)-o*.016,Y(-.556),.575),(X(rx)-o*.018,Y(-.558),.50),(X(rx)+o*.0,Y(-.560),.47)],3),(.0095,.0065),'satin',8);mouth_=oval((X(rx)+o*.004,Y(-.556),.535),.085,.026,None,4,24,(0,0,1),(0,1,0));face([mouth_,[np.array([X(rx)+o*.0095,Y(-.556),.535])+(v-np.array([X(rx)+o*.004,Y(-.556),.535]))*.9 for v in mouth_],[np.array([X(rx)+o*.0095,Y(-.556),.535])+(v-np.array([X(rx)+o*.004,Y(-.556),.535]))*.02 for v in mouth_]],'black',('to',(-o,0,0)),closeU=True)
  M.box((X(rx)-o*.018,Y(-.651),.36),(.030,.004,.085),'piano',.004,1,turn=rot('x',-3))
  for i in range(4 if e<0 else 1):M.box((X(rx)-o*(.006+.024*(i%2)),Y(-.6455),.335+.055*(i//2)),(.0085,.005,.018),'button',.003,2,turn=rot('x',-9))
  # the pillar: cloth inside, a rubber seal, the painted outside
  for mat,w,h,sq,P in (('pillar',.028,.046,3.4,[(.005,-.50,1.25),(.000,-.41,1.17),(-.045,-.04,.84),(-.115,.34,.47),(-.15,.52,.28)]),('paint',.028,.046,3.4,[(.032,-.50,1.290),(.024,-.40,1.205),(-.020,-.03,.875),(-.090,.35,.505),(-.120,.53,.308)])):loft([(X(rx)+o*dx,Y(y),z,w,h) for dx,y,z in P],mat,sq,20,5,up=(o,0,0))
  line_(smooth([(X(rx)-o*.022,Y(y),z) for y,z in ((-.47,1.265),(-.40,1.205),(-.03,.875),(.35,.505))],5)+np.array([-o*.004,0,0]),.0065,'seal')
  # the housing outside the window
  c=(X(-.694),Y(-.305));s=-o
  loft([(X(-.520),Y(-.420),.985,.022,.030),(X(-.560),Y(-.392),.990,.017,.024),(X(-.600),Y(-.362),1.0,.020,.026)],'plastic',2.6,18,3,up=(0,0,1))
  loft([(X(-.588),Y(-.307),1.012,.022,.030),(X(-.598),Y(-.306),1.016,.044,.052),(X(-.640),Y(-.304),1.030,.060,.068),(X(-.700),Y(-.303),1.034,.062,.071),(X(-.760),Y(-.302),1.026,.053,.066),(X(-.790),Y(-.302),1.014,.034,.049),(X(-.800),Y(-.302),1.008,.008,.014)],'paint',2.9,30,4,up=(0,1,0))
  mouth(c[0],c[1],[(.103,.067,.985),(.1045,.0685,.966),(.1035,.0675,.957),(.1005,.0645,.953),(.0965,.0605,.9515),(.0935,.0585,.9555),(.0925,.0575,.960)],'plastic',4,48)
  # roof edge, visor, grab handle
  loft([(mid+(X(rx)-mid)*t,Y(.395-.012*t*t),.455-.03*t*t,.016,.030) for t in np.linspace(0,1,6)],'pillar',3,16,1,up=(0,1,0));M.box((mid+e*.36,Y(.372),.35),(.20,.0075,.085),'pillar',.0065,2,turn=rot('x',16));M.tube([(mid+e*.36-.19,Y(.387),.435),(mid+e*.36+.19,Y(.387),.435)],.006,'pillar',8)
  slab((X(rx)+o*.06,Y(-1.05),-1.3),(X(rx)+o*.06,Y(-1.05),1.3),(X(rx)+o*.06,Y(-.45),1.3),(X(rx)+o*.06,Y(-.45),-1.3))
 face([[np.array([x,Y(.40+.012*(1-((x-mid)/.75)**2)),z]) for x in np.linspace(-.42,1.10,9)] for z in (.47,.2,-.3,-.9)],'pillar',('to',(0,-1,0)))
 slab((-.55,Y(-.46),-1.1),(1.25,Y(-.46),-1.1),(1.25,Y(-1.1),-1.1),(-.55,Y(-1.1),-1.1));slab((-.55,Y(-.05),-.35),(1.25,Y(-.05),-.35),(1.25,Y(-.95),-.25),(-.55,Y(-.95),-.25))
 # the mirror on the windscreen
 mx,my=.35,.17;loft([(mx-.126,Y(my),.630,.008,.014),(mx-.116,Y(my),.634,.017,.032),(mx-.07,Y(my+.001),.640,.022,.040),(mx,Y(my+.002),.644,.025,.043),(mx+.07,Y(my+.001),.640,.022,.040),(mx+.116,Y(my),.634,.017,.032),(mx+.126,Y(my),.630,.008,.014)],'leather',3,24,4,up=(0,1,0))
 mouth(mx,Y(my),[(.1185,.0375,.622),(.1200,.0392,.612),(.1190,.0382,.6055),(.1160,.0355,.6035),(.1125,.0325,.606),(.1115,.0315,.609)],'piano',4,48);M.tube(smooth([(mx,Y(my+.004),.658),(mx,Y(my+.028),.672),(mx,Y(my+.062),.668)],3),[.010]*4+[.008]*3,'plastic',12) if 0 else M.tube([(mx,Y(my+.004),.655),(mx,Y(my+.030),.672),(mx,Y(my+.070),.662)],[.010,.008,.012],'plastic',12);M.box((mx,Y(my+.082),.650),(.030,.036,.016),'plastic',.012,2,turn=rot('x',44));M.box((mx,Y(my-.040),.612),(.010,.005,.007),'plastic',.003,1)
 # ---------------------------------------------------------- bonnet, the black strip before it, wipers
 nose=[(1.235,-.488),(1.45,-.492),(1.75,-.520),(2.0,-.562),(2.16,-.62),(2.24,-.70)] if suv else [(1.195,-.470),(1.30,-.480),(1.46,-.507),(1.60,-.555),(1.69,-.62),(1.73,-.70)]
 hz=lambda u,z,y,o=0:np.array([mid+u*half*1.04,Y(y-.030*u*u-.10*abs(u)**9+math.exp(-(((abs(u)-.60)/.06)**2))*.008-math.exp(-((abs(u)-.44)/.05)**2)*.003)+o,z-.10*u*u*(z-1.1)]);NS=smooth(nose,5)
 face([[hz(u,z,y) for u in np.linspace(-1,1,45)] for z,y in NS],'paint',('to',(0,1,0)))
 for e in (1,-1):line_([hz(e*(.90-.05*i/20),z,y,.0008) for i,(z,y) in enumerate(NS[:22])],.0022,'gap')
 face([[np.array([mid+u*half*1.02,Y(y-.030*u*u),z]) for u in np.linspace(-1,1,25)] for z,y in ((1.150,-.480),(1.195,-.468),(1.225,-.474),(nose[0][0]+.012,-.500))],'plastic',('to',(0,1,-.2)))
 for x in (.02,.70):
  a=smooth([(x-.06,Y(-.462),1.245),(x+.12,Y(-.443),1.262),(x+.30,Y(-.440),1.252)],4);M.tube(a,[(.0055,.0045)]*len(a),'rubber',6);b=smooth([(x-.12,Y(-.449),1.225),(x+.12,Y(-.437),1.238),(x+.36,Y(-.442),1.222)],4);M.tube(b,(.0022,.0065),'rubber',5);M.lathe([(0,.012),(.011,.010),(.013,0)],(x-.06,Y(-.474),1.245),'y','plastic',14,flip=True)
 # ---------------------------------------------------------- column and stalks (fixed), then the wheel
 hub=np.array([0,-.372,.545]);lean=.42;loft([(0,Y(-.395),.585,.046,.040),(0,Y(-.412),.66,.058,.052),(0,Y(-.45),.80,.062,.060)],'plastic',3,24,3)
 for e,l in ((1,.150),(-1,.150)):
  a=np.array([e*.040,Y(-.385),.612]);d=unit(np.array([e*1,.20,-.10]));M.tube([a,a+d*l*.55,a+d*l*.58,a+d*l*.97,a+d*l],[.0055,.0068,.0092,.0098,.0075],'plastic',12);M.tube([a+d*l*.70,a+d*l*.715],.0101,'mark',12)
 R=.185;T_='turning';n=72;G=[]
 for i in range(n):
  g=i/n*2*pi;f=.0148+.0024*max(0,1-abs(abs(math.cos(g))-.80)/.10)*(math.sin(g)>0);G.append([[math.cos(g)*(R+math.cos(q)*f),math.sin(g)*(R*.975+math.cos(q)*f),math.sin(q)*f*1.08] for q in np.arange(14)/14*2*pi])
 G=np.array(G);A=G;k=np.cross(np.roll(A,-1,1)-A,np.roll(A,-1,0)-A);M.grid(G,'leather',T_,closeU=True,closeV=True,flip=bool((k*(A-A.mean(1)[:,None])).sum()<0))
 stitch([[math.cos(g)*(R-.0152),math.sin(g)*(R*.975-.0152),-.0012] for g in np.linspace(.15,2*pi-.05,150)],lambda s:(-math.cos(.15+s*6.08),-math.sin(.15+s*6.08),0),group=T_,long=.0042,gap=.0030)
 for a0 in (.05,pi-.05,-pi/2-.42,-pi/2+.42):line_([[math.cos(a0)*(R+math.cos(q)*.0151),math.sin(a0)*(R*.975+math.cos(q)*.0151),math.sin(q)*.0162] for q in np.linspace(0,2*pi,15)],.0009,'gap',T_)
 loft([(0,-.004,.034,.050,.040),(0,-.004,.014,.076,.060),(0,-.004,-.008,.083,.066),(0,-.004,-.020,.079,.062),(0,-.004,-.0275,.060,.045),(0,-.004,-.0290,.02,.015)],'leather',2.7,36,4,T_,up=(0,1,0))
 line_([v for v in oval((0,-.004,-.0215),.0735,.0565,None,2.7,49)]+[oval((0,-.004,-.0215),.0735,.0565,None,2.7,49)[0]],.0010,'gap',T_);M.lathe([(0,-.0315),(.0150,-.0312),(.0178,-.0298),(.0184,-.0280)],(0,-.002,0),'z','satin',26,T_)
 for g,w in ((.03,.021),(pi-.03,.021),(-pi/2,.024)):
  c,s=math.cos(g),math.sin(g);P=[(c*.062,s*.048-.004,-.004),(c*.10,s*.09,-.001),(c*.14,s*.135,.001),(c*(R-.004),s*(R*.975-.004),0)];M.tube(smooth(P,3),[(w*(1+.25*(1-t)),.0095-.002*t) for t in np.linspace(0,1,10)],'satin' if g<0 else 'leather',10,T_,up=(0,0,1))
  if g>=0:
   M.box((c*.113,s*.10+.002,-.0095),(.027,.0165,.0045),'piano',.004,2,T_)
   for i in range(4):M.box((c*.113+(-1 if i%2 else 1)*.0125,.0045+(-1 if i>1 else 1)*.0076,-.0148),(.0105,.0058,.0025),'button',.002,1,T_);M.box((c*.113+(-1 if i%2 else 1)*.0125,.0045+(-1 if i>1 else 1)*.0076,-.0176),(.0032,.0006,.0003),'mark',0,0,T_)
else:
 # ---------------------------------------------------------- bars, grips, levers, switches: the three-wheeler and the bike
 tuk=SEL==3;hub=np.array([0,-.33,.58] if tuk else [0,-.335,.56]);lean=-.35;T_='turning'
 bar=[(-.37,.03,-.085),(-.24,.035,-.03),(-.1,0,0),(.1,0,0),(.24,.035,-.03),(.37,.03,-.085)] if tuk else [(-.4,.02,-.11),(-.26,.045,-.03),(-.12,0,0),(.12,0,0),(.26,.045,-.03),(.4,.02,-.11)]
 M.tube(smooth(bar,6),.0128,'barpaint',18,T_)
 gr=((.25,.0345,-.034),(.38,.0295,-.089)) if tuk else ((.275,.0425,-.037),(.415,.018,-.118));r=.0192
 for e in (1,-1):
  a,b=(np.array(v)*[e,1,1] for v in gr);d=unit(b-a);L=np.linalg.norm(b-a);prof=[a-d*.006,a-d*.002,a+d*.004,a+d*.006]+[a+d*(.006+(L-.012)*t) for t in np.linspace(.02,.98,26)]+[b,b+d*.003]
  M.tube(prof,[r*1.30,r*1.34,r*1.30,r]+[r*(1+.035*(i%2)) for i in range(26)]+[r*1.10,r*.85],'rubber',18,T_);M.tube([b+d*.003,b+d*.007,b+d*.017,b+d*.020],[.011,.0135,.0135,.010],'satin' if not tuk else 'rubber',14,T_)
  c=a-d*.030;M.tube([c-d*.020,c-d*.018,c+d*.018,c+d*.020],[(.018,.020),(.021,.0235),(.021,.0235),(.018,.020)],'plastic',16,T_);line_([c+np.array([0,math.sin(g)*.0238,math.cos(g)*.0214])+0*d for g in np.linspace(0,2*pi,19)],.0008,'gap',T_)
  # lever with its perch and pivot
  p=a-d*.014+np.array([0,-.004,.026]);M.box(p,(.016,.011,.014),'castgrey' if not tuk else 'plastic',.005,2,T_,turn=rot('y',-e*18));M.lathe([(0,.0135),(.006,.013),(.0065,.010)],p+np.array([e*.004,0,.006]),'y','steel',12,T_,flip=True)
  lv=smooth([p+np.array([e*.004,0,.008]),a+d*.02+np.array([0,-.006,.050]),a+d*.07+np.array([0,-.009,.056]),a+d*(L-.02)+np.array([0,-.008,.046]),a+d*(L+.006)+np.array([0,-.006,.040])],5);M.tube(lv,[(.0085-.0025*t,.0048) for t in np.linspace(0,1,len(lv)-1)]+[(.0072,.0072)],'satin',10,T_,up=(0,1,0))
  # switches that face the rider
  for k,(dx,dy,w_,h_,m_) in enumerate(((-.008,.010,.0075,.0045,'red' if e<0 else 'button'),(.008,.009,.0055,.0045,'button'),(0,-.004,.0085,.0040,'button'),(0,-.014,.0065,.0045,'mark' if e>0 else 'button'))):q=c+d*dx+np.array([0,dy,-.0205+abs(dy)*.25]);M.box(q,(w_,h_,.005),m_,.002,1,T_,turn=rot('y',-e*18))
  # cables leave the levers and fall behind the clocks
  w0=p+np.array([-e*.012,0,.006]);M.tube(smooth([w0,w0+np.array([-e*.05,.020,.030]),np.array([e*.15,.012,.085]),np.array([e*.085,-.055,.12]),np.array([e*.05,-.15,.14])],5),.0034,'rubber',6,T_);M.tube([w0+np.array([e*.004,0,-.001]),w0+np.array([-e*.012,.005,.008])],.0052,'steel',8,T_)
 if tuk:
  loft([(0,-.14,.06,.040,.040),(0,-.05,.02,.050,.045),(0,.008,0,.060,.034),(0,.030,-.005,.034,.020),(0,.034,-.006,.006,.004)],'plastic',2.6,26,4,T_,up=(0,0,1))
  # ------------------------------------------------ the steel cowl with a shelf behind it
  def cowl(y,w,z,m=45):return [np.array([math.sin(g)*(abs(math.sin(g))**2.7+abs(math.cos(g))**2.7)**(-1/2.7)*w,Y(y),.42+math.cos(g)*(abs(math.sin(g))**2.7+abs(math.cos(g))**2.7)**(-1/2.7)*(z-.42)]) for g in np.linspace(-1.5,1.5,m)]
  face([cowl(-.98,.40,1.20),cowl(-.85,.47,1.2),cowl(-.72,.52,1.19),cowl(-.60,.557,1.155),cowl(-.52,.575,1.12),cowl(-.465,.581,1.078),cowl(-.440,.577,1.055),cowl(-.430,.570,1.040)],'paint',('from',(0,Y(-.7),.6)));face([cowl(-.430,.570,1.040),cowl(-.427,.560,1.026),cowl(-.436,.549,1.010),cowl(-.46,.545,1.004),cowl(-.64,.540,1.0)],'steelcowl',('to',(0,.25,-1)));line_(cowl(-.424,.566,1.034),.0115,'rubber',seg=8)
  sh=smooth([(-.446,.992),(-.452,.92),(-.458,.84),(-.466,.802),(-.485,.786),(-.53,.785),(-.66,.80)],3);face([[np.array([u*.53,Y(y),z-.05*u*u]) for u in np.linspace(-1,1,25)] for y,z in sh],'lower',('to',(0,1,-.6)))
  # a mat on the shelf, a lidded box, a fuse cover, switches with a lamp, a cigarette-lighter hole, the key
  face([[np.array([x,Y(-.4515-.010*((.98-z)/.2)),z]) for x in np.linspace(-.47,-.17,6)] for z in (.965,.90,.84)],'rubber',('to',(0,1,0)));line_([(x,Y(-.452),z) for x,z in ((.17,.965),(.17,.85),(.47,.835),(.47,.945),(.17,.965))],.0013,'gap');M.box((.32,Y(-.453),.842),(.028,.005,.006),'plastic',.003,1)
  fr=lambda x,y:np.array([x,Y(y),.785-.05*(x/.53)**2])
  for i,x in enumerate((.34,.28,.22)):M.box(fr(x,-.505),(.0155,.0115,.006),'plastic',.002,1);M.box(fr(x,-.5045)+np.array([0,0,-.007]),(.0105,.0075,.004),'button' if i else 'red',.002,1,turn=rot('x',-10))
  M.lathe([(0,-.008),(.011,-.0075),(.0135,-.003),(.0135,.002)],fr(-.24,-.505),'z','steel',18);M.box(fr(-.24,-.505)+np.array([0,-.004,-.018]),(.0012,.011,.011),'satin',.001,1);M.tube([fr(-.24,-.515)+np.array([0,0,-.022]),fr(-.24,-.545)+np.array([0,0,-.016])],.0016,'steel',6)
  M.lathe([(0,.006),(.0085,.006),(.010,-.002),(.013,-.004),(.0145,0)],fr(-.32,-.505),'z','piano',18)
  # the clock pod
  loft([(0,Y(-.43),.865,.096,.022),(0,Y(-.365),.805,.106,.056),(0,Y(-.325),.748,.111,.073),(0,Y(-.322),.716,.1095,.0715)],'plastic',2.3,36,5);mouth(0,Y(-.322),[(.1095,.0715,.716),(.1085,.0705,.7075),(.1040,.0665,.7045),(.0985,.0620,.7065)],'plastic',2.3,44);mouth(0,Y(-.322),[(.0985,.0620,.7065),(.0955,.0595,.7055),(.0930,.0575,.7085)],'chrome',2.3,44);mouth(0,Y(-.322),[(.0930,.0575,.7085),(.088,.054,.7142),(.04,.025,.7146),(.001,.001,.7146)],'glassy',2.3,44)
  # ------------------------------------------------ windscreen frame, hood's edge, wiper, mirror housings
  for e in (1,-1):
   M.tube(smooth([(e*.557,Y(-.62),1.06),(e*.545,Y(-.36),.965),(e*.530,Y(-.10),.860),(e*.514,Y(.15),.737),(e*.500,Y(.335),.635)],4),.0165,'barpaint',16);line_(smooth([(e*.536,Y(-.40),.985),(e*.518,Y(-.10),.862),(e*.489,Y(.32),.640)],5),.0075,'rubber',seg=8);M.box((e*.535,Y(-.13),.874),(.021,.026,.021),'plastic',.006,2)
   M.tube(smooth([(e*.535,Y(-.13),.875),(e*.585,Y(-.112),.858),(e*.622,Y(-.10),.825),(e*.626,Y(-.10),.805)],4),.0075,'barpaint',12)
   loft([(e*.626,Y(-.205),.795,.012,.006),(e*.626,Y(-.196),.797,.040,.013),(e*.626,Y(-.15),.800,.054,.018),(e*.626,Y(-.05),.800,.054,.018),(e*.626,Y(-.004),.797,.040,.013),(e*.626,Y(.005),.795,.012,.006)],'plastic',3,26,4,up=(0,0,1));mouth(e*.626,Y(-.1),[(.0565,.0985,.792),(.0575,.0995,.779),(.0565,.0985,.772),(.0535,.0955,.7695),(.0505,.0925,.772),(.0495,.0915,.776)],'plastic',4,44)
  M.tube([(x,Y(.335-.015*(x/.5)**2),.665-.03*(x/.5)**2) for x in np.linspace(-.5,.5,11)],.0165,'barpaint',14)
  hoodz=smooth([(.352,.725),(.356,.70),(.362,.60),(.385,.35),(.400,0),(.40,-.5)],2);face([[np.array([u*.63,Y(y-.030*u*u+.0022*math.sin(u*15)*max(0,1-abs(z-.68)*6)),z]) for u in np.linspace(-1,1,31)] for y,z in hoodz],'canvasin',('to',(0,-1,0)));line_([(u*.63,Y(.349-.030*u*u+.0022*math.sin(u*15)),.727) for u in np.linspace(-1,1,31)],.0062,'canvasin',seg=6)
  for z in (.35,-.05):M.tube([(x,Y(.383-.035*(x/.6)**2),z) for x in np.linspace(-.6,.6,11)],.0105,'black',8)
  pv=np.array([0,Y(-.395),1.005]);M.lathe([(0,-.010),(.010,-.009),(.012,.004)],pv,'z','plastic',14);M.tube(smooth([pv,(.10,Y(-.37),.990),(.24,Y(-.355),.968)],3),(.0045,.0035),'rubber',6);M.tube([(.06,Y(-.366),.985),(.24,Y(-.342),.955),(.42,Y(-.338),.925)],(.0025,.0065),'rubber',5)
  face([[np.array([u*.53,Y(y),z-.05*u*u]) for u in np.linspace(-1,1,13)] for y,z in ((-.655,.80),(-.70,.93),(-.84,1.06),(-.93,1.06))],'steelcowl',('to',(0,.1,-1)));M.box((0,Y(-.94),.45),(.52,.010,.62),'rubber',.004,1)
  for k in range(14):M.box((0,Y(-.929),-.10+k*.08),(.50,.0022,.006),'rubber',0,0)
  M.box((-.20,Y(-.885),.72),(.045,.008,.085),'rubber',.005,1,turn=rot('x',-24));M.tube([(-.20,Y(-.93),.83),(-.20,Y(-.875),.76)],.008,'steel',8)
  slab((-.66,Y(.43),.72),(.66,Y(.43),.72),(.66,Y(.43),-1.4),(-.66,Y(.43),-1.4));slab((-.6,Y(-.2),-.3),(.6,Y(-.2),-.3),(.6,Y(-1),-.25),(-.6,Y(-1),-.25))
 else:
  # ------------------------------------------------ the yoke with its bolts and the key, and the clocks with their bracket
  for e in (1,-1):
   M.box((e*.045,-.004,.002),(.020,.0165,.022),'castgrey',.007,2,T_);M.box((e*.045,.018,.002),(.0195,.007,.0215),'castgrey',.005,2,T_);line_([(e*.045-.0198,.0095,.002),(e*.045-.0198,.0095,-.0198),(e*.045+.0198,.0095,-.0198),(e*.045+.0198,.0095,.002)],.0008,'gap',T_)
   for z in (-.0115,.0155):M.lathe([(0,.0325),(.0032,.0325),(.0032,.0305),(.0058,.0305),(.0062,.024)],(e*.045,-.0045,z),'y','steel',12,T_,flip=True)
   M.lathe([(0,-.010),(.010,-.0105),(.0185,-.012),(.0195,-.030)],(e*.100,-.018,.045),'y','steel',18,T_,flip=True);M.lathe([(.0245,-.026),(.0265,-.030),(.0265,-.05)],(e*.100,-.018,.045),'y','castgrey',22,T_,flip=True)
  face([[np.array([x,-.040-.006*(z>.06),z*(1-.25*(x/.13)**2)]) for x in np.linspace(-.132,.132,15)] for z in (-.018,-.016,.03,.065,.070)],'castgrey',('to',(0,1,0)),T_);face([[np.array([x,y,-.018*(1-.25*(x/.13)**2)]) for x in np.linspace(-.132,.132,15)] for y in (-.040,-.062)],'castgrey',('to',(0,0,-1)),T_);M.lathe([(0,-.030),(.013,-.030),(.0145,-.032),(.0145,-.040)],(0,0,.012),'y','steel',20,T_,flip=True);M.box((0,-.016,.012),(.0125,.016,.0016),'satin',.0015,1,T_);M.box((0,.002,.012),(.0165,.0105,.0035),'plastic',.003,1,T_)
  loft([(0,Y(-.43),.830,.106,.022),(0,Y(-.365),.775,.129,.050),(0,Y(-.329),.716,.1345,.0665),(0,Y(-.325),.681,.1315,.0645)],'plastic',2.6,40,5);mouth(0,Y(-.325),[(.1315,.0645,.681),(.1305,.0635,.6735),(.1265,.0600,.6705),(.1205,.0550,.6725)],'plastic',2.6,48);mouth(0,Y(-.325),[(.1205,.0550,.6725),(.1180,.0530,.6715),(.1160,.0515,.6745)],'satin',2.8,48);mouth(0,Y(-.325),[(.1160,.0515,.6745),(.111,.0485,.6792),(.05,.02,.6797),(.001,.001,.6797)],'glassy',3,48)
  for i,m_ in enumerate(('mark','red','button','button')):M.lathe([(0,-.0016),(.0038,-.0012),(.0044,.0006)],(-.036+.024*i,Y(-.2745),.6735),'z',m_,10)
  # the cowl round the lamp, a low tinted screen, fork tubes, the front of the tank with its cap
  loft([(0,Y(-.50),1.06,.085,.038),(0,Y(-.452),1.02,.128,.060),(0,Y(-.418),.92,.145,.058),(0,Y(-.425),.83,.136,.044),(0,Y(-.447),.775,.06,.022)],'paint',2.6,34,5)
  face([[np.array([u*w,Y(y),z-.045*u*u]) for u in np.linspace(-1,1,17)] for y,z,w in ((-.375,.955,.118),(-.33,.925,.116),(-.285,.885,.104),(-.262,.858,.086))],'tintscreen',('to',(0,.3,-1)));line_([np.array([u*w,Y(y),z-.045*u*u-.0]) for u,y,z,w in [(-1,-.375,.955,.118),(-1,-.33,.925,.116),(-1,-.285,.885,.104)]+[(u,-.262,.858,.086) for u in np.linspace(-.97,.97,11)]+[(1,-.285,.885,.104),(1,-.33,.925,.116),(1,-.375,.955,.118)]],.0024,'rubber')
  for e in (1,-1):M.tube([(e*.1,Y(-.74),.796),(e*.1,Y(-.40),.66)],.0185,'chrome',16);M.tube([(e*.1,Y(-1.27),1.008),(e*.1,Y(-.77),.808),(e*.1,Y(-.735),.794)],[.027,.027,.030],'barpaint',14);M.tube(smooth([(e*.05,Y(-.44),.66),(e*.03,Y(-.50),.80),(e*.1,Y(-.70),.90)],5),.0048,'rubber',8);M.tube(smooth([(e*.085,Y(-.43),.74),(e*.15,Y(-.40),.90),(e*.17,Y(-.41),.99)],4),.008,'plastic',8)
  TK=[(0,Y(-.745),.615,.030,.028),(0,Y(-.722),.585,.092,.062),(0,Y(-.708),.52,.132,.088),(0,Y(-.700),.42,.153,.104),(0,Y(-.708),.30,.150,.100),(0,Y(-.735),.16,.118,.078),(0,Y(-.768),.05,.085,.050)];loft(TK,'paint',2.5,40,5);c=np.array([0,Y(-.5985),.415]);M.lathe([(0,.0055),(.016,.0055),(.018,.0035),(.018,.0035),(.029,.0035),(.033,.0015),(.035,-.004)],c,'y','satin',30,flip=True);M.lathe([(.0105,.0062),(0,.0066)],c,'y','piano',14,flip=True)
  w_=np.array([0,Y(-1.27),1.02]);gd=np.radians(np.linspace(40,168,19));face([[w_+np.array([x*.066,math.sin(a)*(.318+d),math.cos(a)*(.318+d)]) for x,d in ((-1,-.030),(-1.02,-.012),(-.9,.004),(-.45,.016),(0,.020),(.45,.016),(.9,.004),(1.02,-.012),(1,-.030))] for a in gd],'paint',('from',w_));M.lathe([(.20,-.030),(.262,-.053),(.285,-.045),(.298,-.022),(.300,0),(.298,.022),(.285,.045),(.262,.053),(.20,.030)],w_,'x','rubber',36,flip=True)
  M.box((0,Y(-.575),.735),(.082,.014,.040),'castgrey',.008,2,turn=rot('x',22));M.tube([(0,Y(-.43),.655),(0,Y(-.60),.72)],.029,'barpaint',16);M.tube([(0,Y(-.52),.67),(0,Y(-.66),.52),(0,Y(-.72),.40)],[(.030,.045),(.030,.045),(.028,.04)],'barpaint',10)
  for k in range(5):M.tube(smooth([(-.045+.018*k,Y(-.42),.715),(-.055+.022*k,Y(-.52),.755-.01*(k%2)),(-.05+.02*k,Y(-.62),.70),(-.04+.02*k,Y(-.68),.62)],4),.0042+.0012*(k%3==0),'rubber',7)
  for e in (1,-1):loft([(e*.118,Y(-.715),.42,.022,.050),(e*.126,Y(-.715),.50,.026,.064),(e*.124,Y(-.722),.58,.022,.074),(e*.128,Y(-.745),.66,.015,.072),(e*.134,Y(-.785),.74,.007,.040)],'paint',2.6,22,4,up=(0,1,0))
  for i in range(5):g=i/5*2*pi;M.lathe([(0,.0052),(.0026,.005),(.0029,.0032)],c+np.array([math.cos(g)*.0235,0,math.sin(g)*.0235]),'y','steel',8,flip=True)
  line_([(0,Y(-.5965-.0005),.455),(0,Y(-.604),.52),(0,Y(-.634),.58)],.0011,'gap')
  # mirrors on their stalks: these turn with the bars
  for e in (1,-1):
   M.tube(smooth([(e*.2,.05,.01),(e*.215,.095,.022),(e*.25,.14,.030),(e*.31,.172,.030),(e*.345,.18,.03)],5),.0058,'barpaint',12,T_);M.box((e*.2,.036,-.004),(.0135,.0165,.0225),'castgrey',.005,2,T_,turn=rot('y',-e*18));M.tube([(e*.2,.050,.010),(e*.2,.060,.010),(e*.2015,.070,.0115)],[.0105,.0095,.0062],'steel',6,T_)
   loft([(e*.302,.190,.030,.006,.012),(e*.318,.191,.034,.012,.030),(e*.345,.192,.036,.0165,.0365),(e*.378,.192,.037,.0185,.0385),(e*.411,.193,.036,.0165,.0365),(e*.438,.193,.034,.012,.030),(e*.454,.194,.030,.006,.012)],'plastic',2.8,26,4,T_,up=(0,1,0));mouth(e*.378,.192,[(.0735,.0405,.027),(.0745,.0415,.017),(.0735,.0405,.0105),(.0705,.0375,.0085),(.0665,.0345,.0115),(.0655,.0335,.0145)],'plastic',3,44,T_)
   if e<0:M.box((e*.225,.078,.018),(.019,.0145,.016),'castgrey',.004,2,T_);M.box((e*.225,.095,.018),(.020,.0035,.017),'plastic',.002,1,T_);M.lathe([(0,-.0168),(.0062,-.0166),(.0068,-.0155)],(e*.225,.077,.018),'z','piano',14,T_)
  slab((-.3,Y(-.35),-.06),(.3,Y(-.35),-.06),(.3,Y(-1),0),(-.3,Y(-1),0))
say('parts')
# the wheel or bars lean about their hub
c_,s_=math.cos(lean),math.sin(lean);Q_=np.array([[1,0,0],[0,c_,-s_],[0,s_,c_]]);M.g['turning']=[(P@Q_.T,N_@Q_.T,T,m,o) for P,N_,T,m,o in M.g['turning']];OFF=np.array([0,E+hub[1],hub[2]])
def bakein(rays):
 pts=[];tri=[];n=0
 for g,o in (('body',0),('turning',OFF)):
  for P,N_,T,m,_ in M.g[g]:
   if m=='tintscreen':continue
   pts.append(P+o);tri.append(T+n);n+=len(P)
 for P,T in OCC:pts.append(P);tri.append(T+n);n+=len(P)
 room=BVHTree.FromPolygons(np.concatenate(pts).tolist(),np.concatenate(tri).tolist());pts=[];tri=[];n=0
 for P,N_,T,m,_ in M.g['arm']:pts.append(P);tri.append(T+n);n+=len(P)
 alone=BVHTree.FromPolygons(np.concatenate(pts).tolist(),np.concatenate(tri).tolist());k=np.arange(rays)+.5;r=np.sqrt(k/rays);a=k*2.39996323;D=np.stack([r*np.cos(a),r*np.sin(a),np.sqrt(1-k/rays)],1)
 for g,o,tree,reach in (('body',0,room,1.6),('turning',OFF,room,1.6),('arm',0,alone,.25)):
  for i,(P,N_,T,m,_) in enumerate(M.g[g]):
   O=np.zeros(len(P));key={}
   for v in range(len(P)):
    nn=N_[v];kk=tuple(np.round(np.r_[P[v]*700,nn*6]).astype(int))
    if kk in key:O[v]=key[kk];continue
    t=unit(np.cross(nn,[0,1,0] if abs(nn[1])<.9 else [1,0,0]));b=np.cross(nn,t);p=Vector(P[v]+o+nn*.0012);s=0
    for d in D:
     w=t*d[0]+b*d[1]+nn*d[2];hit=tree.ray_cast(p,Vector(w),reach);s+=(1 if w[1]>-.25 else .45) if hit[0] is None else .15+.45*min(1,hit[3]/reach)
    O[v]=key[kk]=max(.06,min(1,s/rays*1.04))
   M.g[g][i]=(P,N_,T,m,O)
if not QUICK:bakein(40);say('baked')
else:
 for g in ('body','turning','arm'):M.g[g]=[(P,N_,T,m,np.full(len(P),.7)) for P,N_,T,m,_ in M.g[g]]
save(M,os.path.join(OUT,f'own-cab-{NAME}.bin'),dict(hub=OFF.tolist()));say('done')
