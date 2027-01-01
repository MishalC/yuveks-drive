import json,pathlib as pl,shutil
root=pl.Path('docs'); index=json.loads((root/'atlas.json').read_text())
p=root/'map'; pack=bytearray();n=0; offsets={}
def flush():
 (p/f'area{n}.dat').write_bytes(pack)
for key in sorted(index['keys'],key=lambda k:tuple(int(q)//4 for q in k.split('_'))):
 f=p/(key+'.bin');b=f.read_bytes()
 if len(pack)+len(b)>700000:flush();pack.clear();n+=1
 offsets[key]=[n,len(pack),len(b)];pack.extend(b);f.unlink()
flush()
(p/'ranges.json').write_text(json.dumps(offsets,separators=(',',':')))
