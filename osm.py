import xml.etree.ElementTree as E,json,sys
root=E.parse(sys.argv[1])
nodes={n.get('id'):[round((float(n.get('lon'))-79.854)*110500,2),round((6.89-float(n.get('lat')))*110600,2)] for n in root.findall('node')}
ways=[]
for w in root.findall('way'):
 t={a.get('k'):a.get('v') for a in w.findall('tag')}
 p=[nodes[a.get('ref')] for a in w.findall('nd')]
 n=t.get('name:en',t.get('name',''))
 if t.get('highway') in ['primary','secondary','tertiary','trunk','residential','unclassified','living_street','primary_link','secondary_link']:k='road'
 elif t.get('railway')=='rail':k='rail'
 elif t.get('natural')=='coastline':k='sea'
 elif 'building' in t:k='b'
 else:continue
 ways.append([k,p,n,t.get('building:levels',''),t.get('highway')])
 if k in ['sea','rail'] or k=='road' and (t['highway'] in ['primary','secondary','trunk'] or 'Marine' in n):print(k,n,p[0],p[-1])
json.dump(ways,open('dist/colombo.json','w'),separators=(',',':'))
