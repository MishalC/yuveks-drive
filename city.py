import osmium as o,json,math,sys
from shapely.geometry import LineString,Polygon,box
out=[];poi=[];bound=box(-6500,-25600,22100,22500)
def coord(loc):return (round((loc.lon-79.854)*110500,1),round((6.89-loc.lat)*110600,1))
for w in o.FileProcessor(sys.argv[1]).with_locations().with_filter(o.filter.EntityFilter(o.osm.WAY)).with_filter(o.filter.KeyFilter('building','railway','natural','water','leisure','highway','landuse','name','man_made')):
 if len(w.nodes)<2 or not w.nodes[0].location.valid():continue
 x,z=coord(w.nodes[0].location)
 if not(-8000<x<24000 and -27600<z<24500):continue
 t=w.tags;name=t.get('name:en',t.get('name',''));road=t.get('highway','');h=t.get('building:levels','')
 if name and any(v in name.lower() for v in ['lotus tower','world trade','independence memorial','galle face','viharamahadevi','red mosque','jami ul','town hall','nelum pokuna','old parliament','one galle','lighthouse','beira lake','independence square','altair','port city','gangaramaya']):poi.append((name,x,z))
 if road in ['motorway','motorway_link','trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','unclassified','living_street','road'] or (road=='service' and name and t.get('access')!='private'):k='r'
 elif t.get('railway')=='rail':k='t'
 elif t.get('natural')=='coastline':k='c'
 elif t.get('natural')=='water' or 'water' in t:k='w'
 elif t.get('leisure') in ['park','pitch','garden','golf_course','stadium'] or t.get('landuse') in ['grass','recreation_ground','forest']:k='g'
 elif 'building' in t:k='b'
 else:continue
 pts=[coord(q.location) for q in w.nodes if q.location.valid()]
 if len(pts)<2:continue
 if k in 'bgw':
  if len(pts)<4 or pts[0]!=pts[-1]:continue
  geom=Polygon(pts)
  if geom.area<20:continue
  pts=list(geom.simplify(.9).exterior.coords)[:-1]
  try:h=int(float(t.get('height','').split(' ')[0])/3.25) or h
  except:pass
  out.append([k,pts,h if k=='b' else ''])
 else:
  geom=LineString(pts).simplify(.24).intersection(bound)
  if geom.is_empty:continue
  for g in getattr(geom,'geoms',[geom]):
   if g.geom_type!='LineString':continue
   arr=[k,[(round(a,1),round(b,1)) for a,b in g.coords]]
   if k=='r':arr.extend([name,road,t.get('oneway','')])
   out.append(arr)
print(*sorted(poi),sep='\n')
from collections import Counter
print(Counter(w[0] for w in out))
json.dump(out,open('../greater.json','w'),separators=(',',':'),ensure_ascii=False)
