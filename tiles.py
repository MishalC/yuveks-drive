import json,math,gzip,os,collections
from math import floor,ceil,hypot
os.makedirs('docs/map',exist_ok=True)
data=json.load(open('../greater.json'))
tiles=collections.defaultdict(list)
coast=collections.defaultdict(list)
starts=[['Marine Drive',100,470,'Marine Drive'],['Galle Face',-1080,-4010,'Galle'],['Fort',-1200,-4870,''],['Pettah',-122,-5030,''],['Lotus Tower',570,-4120,''],['Cinnamon Gardens',1430,-1780,''],['Wellawatte',530,2390,'Marine Drive'],['Borella',3350,-2650,''],['Dehiwala',1250,4740,'Galle'],['Mount Lavinia',1400,6680,'Galle'],['Moratuwa',3050,13230,'Galle'],['Panadura',5930,19610,'Galle'],['Nugegoda',5050,2570,'High Level'],['Kotte',6870,0,''],['Battaramulla',7610,-900,''],['Maharagama',8230,4880,'High Level'],['Kottawa',11970,5580,'High Level'],['Homagama',16440,5210,'High Level'],['Rajagiriya',4990,-2290,''],['Kaduwela',14450,-4940,''],['Kelaniya',7100,-7450,''],['Wattala',3900,-11170,''],['Ja-Ela',4200,-20440,'']]
best=[(1e8,None)]*len(starts)
total=0
for i,(k,p,*a) in enumerate(data):
 if k=='c':
  for (x,z),(u,v) in zip(p,p[1:]):
   for h in range(ceil(min(z,v)/20),ceil(max(z,v)/20)):
    coast[h].append(round(x+(u-x)*(h*20-z)/(v-z)))
 if k in 'rt':
  if k=='r':
   total+=sum(hypot(u-x,v-z) for (x,z),(u,v) in zip(p,p[1:]))
   if a[1] in ['primary','secondary','trunk','tertiary']:
    for j,(title,X,Z,match) in enumerate(starts):
     if abs(X-p[0][0])>3500 or abs(Z-p[0][1])>3500:continue
     for (x,z),(u,v) in zip(p,p[1:]):
      d=hypot(u-x,v-z)
      if d<5:continue
      f=min(.9,max(.1,((X-x)*(u-x)+(Z-z)*(v-z))/d**2))
      m=x+(u-x)*f;n=z+(v-z)*f
      score=hypot(m-X,n-Z)+(0 if match in a[0] else 600)+(0 if a[0] else 60)
      if score<best[j][0]:
       ang=math.atan2(x-u,z-v)
       if a[2]!='yes' and math.cos(ang)<0:ang+=math.pi
       best[j]=(score,[title,round(m,1),round(n,1),round(ang,4),a[0]])
  new=[p[0]]
  for (x,z),(u,v) in zip(p,p[1:]):
   num=ceil(hypot(u-x,v-z)/55)
   for m in range(1,num+1):new.append([round(x+(u-x)*m/num,1),round(z+(v-z)*m/num,1)])
  p=new
 if len(p)<2 or k=='c':continue
 xs,zs=zip(*p)
 if k=='b':
  p=[[round(x),round(z)] for x,z in p]
  if len(set(map(tuple,p)))<3:continue
  if a[0]=='':a=[]
 record=[i,k,p,*a]
 for ix in range(floor(min(xs)/1000),floor(max(xs)/1000)+1):
  for iz in range(floor(min(zs)/1000),floor(max(zs)/1000)+1):
   tiles[f'{ix}_{iz}'].append(record)
print(len(tiles),total/1000,best,flush=True)
for key,q in tiles.items():
 with gzip.open('docs/map/'+key+'.bin','wb',compresslevel=5) as f:f.write(json.dumps(q,separators=(',',':'),ensure_ascii=False).encode())
json.dump(dict(keys=list(tiles),shore={h:min(v) for h,v in coast.items()},starts=[item for _,item in best]),open('docs/atlas.json','w'),ensure_ascii=False,separators=(',',':'))
