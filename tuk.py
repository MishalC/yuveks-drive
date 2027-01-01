import bpy as b,os,math
b.ops.wm.read_factory_settings(use_empty=True)
mats={}
def box(x,y,z,w,l,h,c,r=.02,wheel=False):
 if wheel:b.ops.mesh.primitive_cylinder_add(vertices=24,rotation=(0,1.570796,0))
 else:b.ops.mesh.primitive_cube_add()
 o=b.context.object;o.location=x,y,z;o.dimensions=(h,l,w) if wheel else (w,l,h)
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  mod=o.modifiers.new("Radius","BEVEL");mod.width=r;mod.segments=4
  o.modifiers.new("Normals","WEIGHTED_NORMAL")
 if c not in mats:
  m=mats[c]=b.data.materials.new(c);m.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(c)]+[1];m.roughness=.46
 o.data.materials.append(mats[c])
 return o
red='e52c20';black='20212b';rub='11121b';gold='ffbf31';steel='c9d4d7';glass='30495a'
box(0,0,.31,1.32,2.35,.15,rub,.07)
box(0,-.71,.68,1.42,1.17,.8,red,.13)
box(0,-.91,1.39,1.43,.78,.84,black,.14)
box(0,-.08,1.81,1.49,2.43,.24,black,.12)
box(0,-1.303,1.425,1.07,.04,.41,rub,.02)
box(0,-1.328,1.425,.99,.02,.34,glass)
box(0,-1.342,1.54,.93,.01,.04,'577888')
box(0,-1.312,.714,1.03,.07,.5,'bc2017',.035)
box(0,-1.35,.72,.95,.03,.43,red)
box(0,-1.306,1.01,1.31,.032,.038,gold)
box(0,-1.34,.326,1.44,.14,.125,rub,.05)
box(0,-1.415,.345,1.37,.018,.038,steel)
box(0,-1.37,.604,.51,.03,.145,gold)
box(0,.85,.72,1.29,.72,.84,red,.21)
box(0,.945,1.4,1.25,.1,.69,glass,.04).rotation_euler.x=.27
box(0,.21,.75,.56,.55,.15,rub)
box(0,.01,1,.54,.11,.53,rub)
box(0,1.214,.778,.34,.08,.3,'fff1ca',.04)
for x,y in [(0,1.02),(-.629,-1.02),(.629,-1.02)]:
 box(x,y,.264,.202,.52,.52,rub,.04,True)
 box(x,y,.264,.212,.31,.31,steel,.01,True)
for s in [-1,1]:
 box(s*.604,.935,1.4,.07,.14,.71,red).rotation_euler.x=.27
 box(s*.735,.86,1.29,.32,.03,.03,steel)
 box(s*.86,.86,1.36,.16,.095,.24,rub,.047)
 box(s*.86,.81,1.36,.127,.01,.2,steel)
 box(s*.61,-1.284,.665,.164,.084,.412,rub,.04)
 for i,c in enumerate([steel,'ff1421','ff9020']):box(s*.61,-1.329,.545+i*.12,.119,.033,.103,c)
 box(s*.645,-1.17,.189,.19,.09,.31,black)
 box(s*.699,-.72,1,.04,1,.044,gold)
 box(s*.687,-1.24,1.39,.035,.038,.595,'41414b')
 for i in range(4):box(s*.333,-1.37,.798+i*.036,.225,.022,.017,rub)
for i in range(3):box(0,-.8+i*.72,1.93,1.25,.023,.018,'33343c')
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Tuk.blend'),compress=True)
b.ops.export_scene.gltf(filepath=os.path.abspath('docs/tuk.glb'),export_apply=True)
