# The tall, flat-sided traffic: the town bus, the passenger van, the little box van and the lorry's cab. Run through
# traffic-models.py, which hands over the measures in B and the weight in LEVEL (1 beside the player, 4 far off).
near,far=LEVEL<2,LEVEL>2
stuff('wine','6d2c30',.9);stuff('navy','2b4468',.9);stuff('sand','b99a5a',.9);stuff('pale','d3d5d3',.4);stuff('vinylseat','27406b',.6);stuff('sign','ffffff',.3,code='sign')
W,ZF,ZR=B['half'],B['front'],B['rear'];RF,RR=B.get('corner',(.16,.12));BOW=B.get('bow',.06);ROWS=B['rows'] # a row: height, how far the side, the nose and the tail lean in
def cage():
 R=[]
 for y,dx,df,dr in ROWS:
  w=W-dx;f=ZF-df;r=ZR+dr;s=[];a=w-RF;b=w-RR
  for u in (0,.36,.72,1):s.append((a*u,f-BOW*(a*u/W)**2))
  e=f-BOW*(a/W)**2;s.append((w-RF*.26,e-RF*.26))
  z0,z1=e-RF,r+RR+.02
  for k in range(8):s.append((w,z0+(z1-z0)*k/7))
  s.append((w-RR*.26,r+.02+RR*.26))
  for u in (1,.72,.36,0):s.append((b*u,r+.02*(b*u/W)**2))
  R.append([np.array([x,y,z]) for x,z in s])
 return R
def shell(level,fine):
 C=cage();R=len(C);V=[];F=[];key={};cr={}
 def v(p):
  k=tuple(np.round(p,4)+0.)
  if k not in key:key[k]=len(V);V.append(k)
  return key[k]
 T=C[-1];U=(0,.36,.72,.9,1);K=[]
 for k in range(10):
  if k==0:K.append([T[a] for a in range(5)]);continue
  if k==9:K.append([T[17-a] for a in range(5)]);continue
  p=T[k+4];K.append([np.array([p[0]*u if a<4 else p[0],p[1]+B['crown']*(1-u**4)*(1 if 1<k<8 else .8),p[2]+(-.05 if k==1 else .05 if k==8 else 0)*(1-u)]) for a,u in enumerate(U)])
 for m in (1,-1):
  q=np.array([m,1,1]);f=(lambda *p:F.append(p)) if m>0 else (lambda *p:F.append(p[::-1]));I=[[v(p*q) for p in r] for r in C];J=[[v(p*q) for p in r] for r in K]
  for j in range(R-1):
   for i in range(17):f(I[j][i],I[j][i+1],I[j+1][i+1],I[j+1][i])
  for k in range(9):
   for a in range(4):f(J[k][a],J[k][a+1],J[k+1][a+1],J[k+1][a])
  for j,w in B.get('crease',{}).items():
   for i in range(17):cr[(I[j][i],I[j][i+1])]=w
 return Skin(V,F,cr,level,fine)
S=shell(2,3);say('skin',len(S.T),S.P.min(0).round(3),S.P.max(0).round(3));M=Model();hit=probe(S)
back=lambda x,y:hit((x,y,ZR-3),(0,0,1))
ahead=lambda x,y:hit((x,y,ZF+3),(0,0,-1))
side=lambda z,y,e=1:hit((e*5,y,z),(-e,0,0))
top=lambda x,z:hit((x,6,z),(0,-1,0))
NO=lambda P:P[:,2]>ZF-B.get('nosed',.75);TA=lambda P:P[:,2]<ZR+.45;SI=lambda P:X(P)>W-.28
WZF,WZR,WR,WX=B['wheels'];AR=B['arch'];size=.16 if W>1 else .12
# ------------------------------------------------------------ where the parts meet
S.cut(away(lambda P:np.minimum(np.hypot(P[:,2]-WZF,P[:,1]-WR),np.hypot(P[:,2]-WZR,P[:,1]-WR))-AR,SI),'hole',size=size);S.drop('hole')
def on(where,what,e=None): # an outline on a side (along, up), on the nose or on the tail (across, up)
 if where=='side':return away(lambda P:what(P[:,2],P[:,1]),(lambda P:SI(P)) if e is None else (lambda P:SI(P)&(P[:,0]*e>0)))
 return away(lambda P:what(X(P),P[:,1]),NO if where=='nose' else TA)
rect=lambda a,c,y0,y1,r=.05:outline([(a,y0),(c,y0),(c,y1),(a,y1)],r,3 if near else 1)
def put(part,mat,**k):panel(M,S,part,mat,**k)
def look(part,mat='dark'):panel(M,S,part,mat,lift=-.008,gap=0,roll=0,group='glass')
paints=['paint'];glass=[]
def window(f,n,within,frame='black',rim=.024,mat='dark'):
 # A frame that stays black, or bright, round a pane. Far off there is only the pane.
 if far:S.cut(f,'g'+n,within,size=size);glass.append(('g'+n,mat));return
 S.cut(f,'f'+n,within,size=size);S.cut(lambda P:f(P)+rim,'g'+n,['f'+n],size=size);glass.append(('g'+n,mat));frames.append(('f'+n,frame))
frames=[]
exec(B['cuts'])
thin(S);say('thinned',len(S.T))
for n in S.names:
 if n in('hole',) or n in dict(frames) or n in dict(glass):continue
 if not len(S.part(n)):continue
 m=B['mats'].get(n,'paint')
 if isinstance(m,tuple):bucket(M,S,[n],m[0],m[1],m[2])
 else:put(n,m)
for n,m in frames:put(n,m)
for n,m in glass:look(n,m)
# ------------------------------------------------------------ what stands off the skin
def across(y0,y1,out,mat,w,end='nose',bulge=.03,n=6):
 # A bumper: a rounded bar that follows the nose or the tail and turns back at its ends.
 d=1 if end=='nose' else -1;xs=np.linspace(-1,1,n if near else 4)*(w-.05);q=lambda x:(ahead if d>0 else back)(min(abs(x),W-RF-.02 if d>0 else W-RR-.02),(y0+y1)/2)[0][2]
 L=[(x,q(x)) for x in xs];e=.30;L=[(-w,L[0][1]-d*e),(-w,L[0][1]-d*.05)]+L+[(w,L[-1][1]-d*.05),(w,L[-1][1]-d*e)]
 rows=[];prof=[(0,y0),(out,y0),(out+bulge*.6,y0+(y1-y0)*.18),(out+bulge*.6,y1-(y1-y0)*.18),(out,y1),(0,y1)] if near else [(0,y0),(out+bulge*.5,y0),(out+bulge*.5,y1),(0,y1)]
 for x,z in L:
  s=abs(x)>=w-1e-6;rows.append([np.array([x+(np.sign(x)*(o-out) if s else 0),y,z+d*(o if not s or abs(z-L[1][1])<1e-6 or abs(z-L[-2][1])<1e-6 else 0)]) for o,y in prof])
 G=np.array(rows);face(G,mat,('from',np.array([0,(y0+y1)/2,(ZF if d>0 else ZR)-d*.9])))
def lamp(x,y,r,end='nose',mat='head'):
 # A round lamp: a bright rim, a bowl, and glass over it.
 P,N=(ahead if end=='nose' else back)(x,y);d=1 if end=='nose' else -1;c=P+np.array([0,0,d*.012])
 turn=lambda prof,n:[[c+[math.cos(a)*q,math.sin(a)*q,d*l] for a in np.arange(n)/n*2*pi] for q,l in prof]
 if near:face(turn([(r+.014,-.03),(r+.014,.010),(r+.002,.016),(r,.004)],14),'chrome',('to',(0,0,d)),closeU=True);face(turn([(r,.002),(r*.6,.012),(.001,.016)],12),mat,('to',(0,0,d)),closeU=True)
 else:M.box(c,(r,r,.012),mat,0,0)
def block(hip,cloth,tall=.50,lean=-.04,skinny=1): # the upper half of someone seated, seen through a window
 h=np.asarray(hip,float);n=h+[0,tall,lean];M.tube([h,(h+n)/2+[0,.02,0],n],[(.17*skinny,.12),(.19*skinny,.13),(.15*skinny,.09)],cloth,6);M.tube([n+[0,0,.01],n+[0,.10,.02],n+[0,.20,.02],n+[0,.27,.01]],[.05,.078,.085,.05],'skin',6);M.tube([n+[0,.13,-.018],n+[0,.21,-.014],n+[0,.285,.0]],[.078,.090,.05],'hair',6)
exec(B['parts'])
meta=dict(name=WHAT,radius=WR,rim=B['rim'],tread=B['tread'],height=float(S.P[:,1].max()))
finish(M,WHAT,[[WX,WR,WZF,0],[-WX,WR,WZF,1],[WX,WR,WZR,0],[-WX,WR,WZR,1],*([[WX-B['twin'],WR,WZR,0],[-WX+B['twin'],WR,WZR,1]] if 'twin' in B and not far else [])],meta)
