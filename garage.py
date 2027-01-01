import bpy as b,json,math,os,sys
from mathutils import Vector
from math import sin,cos,pi
kind=sys.argv[-1]
if kind!='tuk':b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
mats={}
def mat(c,metal=.18,r=.29):
 key=(c,metal,r)
 if key not in mats:
  m=mats[key]=b.data.materials.new(c);m.use_nodes=True
  sh=m.node_tree.nodes.get('Principled BSDF')
  sh.inputs['Base Color'].default_value=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
  sh.inputs['Metallic'].default_value=metal;sh.inputs['Roughness'].default_value=r
 return mats[key]
def obj(c):
 o=b.context.object;o.data.materials.append(mat(c));return o
def box(p,size,c,r=.02):
 b.ops.mesh.primitive_cube_add(location=p);a=obj(c);a.dimensions=size;b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  m=a.modifiers.new('edge','BEVEL');m.width=r;m.segments=3;a.modifiers.new('n','WEIGHTED_NORMAL')
 return a
def oval(p,size,c):
 b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=p);a=obj(c);a.scale=size;b.ops.object.shade_smooth();return a
def rod(p,q,r,c):
 v=Vector(q)-Vector(p);b.ops.mesh.primitive_cylinder_add(vertices=14,radius=r,depth=v.length,location=(Vector(p)+Vector(q))/2);a=obj(c);a.rotation_euler=v.to_track_quat('Z','Y').to_euler();return a
dark='17191c';silver='bfc4cd';red='f12a10';light='f9ffff';blue='126cb9'
def text(t,p,size,c,front=False):
 b.ops.object.text_add(location=p,rotation=(pi/2,0,pi if front else 0));a=obj(c);a.data.body=t;a.data.size=size;a.data.align_x='CENTER';a.data.align_y='CENTER';a.data.extrude=.001
if kind in ['kia','alto']:
 suv=kind=='kia';a=json.load(open('../'+('suv' if suv else 'minivan')+'.json'))
 P=a['position'];I=a['index'];C=a['tint'];F=a['finish'];vs=[];faces=[];normals=[]
 for i in range(len(P)//3):
  x,y,z=P[i*3:i*3+3]
  if not suv:
   z=z*.68 if z<0 else z*.73
   x*=.78;y*=.86
  vs.append((x,z,y))
  nx,ny,nz=a['normal'][i*4:i*4+3];normals.append(Vector((nx,nz,ny)).normalized())
 for j in range(0,len(I),3):faces.append(I[j:j+3][::-1])
 m=b.data.meshes.new(kind);m.from_pydata(vs,[],faces);m.update()
 ob=b.data.objects.new(kind,m);s.collection.objects.link(ob)
 ids={}
 for i,f in enumerate(m.polygons):
  j=4*I[i*3];r,g,h,w=C[j:j+4];rough,metal,glow,_=F[j:j+4]
  code='%02x%02x%02x'%(r,g,h)
  if w>100:code='20232b' if suv else 'e81716'
  elif glow and r>g*2:code='ff2136'
  elif glow:code='eeffff'
  elif rough==10:code='152536'
  mt=mat(code,.58 if w else metal/255,max(.115,rough/255))
  if mt not in ids:ids[mt]=len(ids);m.materials.append(mt)
  f.material_index=ids[mt];f.use_smooth=True
 m.normals_split_custom_set_from_vertices(normals)
 back=-2.36 if suv else -2.02
 box((0,back,.68 if suv else .56),(.51,.055,.139),'ffbb25')
 text('WP   CBL  4271' if suv else 'WP   CAH  0924',(0,back-.032,.68 if suv else .56),.061,dark)
 text('S O R E N T O' if suv else 'A L T O',(0,back-.013,.91 if suv else .82),.063,silver)
 if suv:
  for j in [-1,1]:
   box((j*.55,-.55,1.775),(.04,1.41,.039),dark)
   for x in [.68,.785]:box((j*x,-2.256,.91),(.055,.055,.28),'f32422')
  text('K I A',(0,2.342,.813),.086,silver,True)
 else:text('S',(0,2.057,.64),.105,silver,True)
if kind=='bike':
 for y in [-.69,.69]:
  b.ops.mesh.primitive_torus_add(location=(0,y,.321),rotation=(0,pi/2,0),major_radius=.25,minor_radius=.073,major_segments=36,minor_segments=12);obj('13151b');b.ops.object.shade_smooth()
  rod((-.083,y,.32),(.083,y,.32),.052,silver)
  for side in [-1,1]:
   x=.045*side
   b.ops.mesh.primitive_torus_add(location=(x,y,.32),rotation=(0,pi/2,0),major_radius=.204,minor_radius=.012,major_segments=36,minor_segments=6);obj('419fe3')
   for j in range(8):rod((x,y,.32),(x,y+.205*cos(j*pi/4),.32+.205*sin(j*pi/4)),.012,'656a71')
   rod((x,y,.32),(x*1.3,y,.32),.128,'898f90')
 for j in [-1,1]:
  x=j*.094
  rod((x,.69,.32),(x,.39,1.03),.035,'cca352')
  rod((x,-.69,.32),(x,0,.41),.046,dark)
  rod((x,-.66,.85),(x,.23,.49),.04,silver)
  rod((x,-.08,.38),(x,.36,.88),.036,blue)
  rod((0,.38,1),(j*.343,.26,1.05),.026,dark)
  rod((j*.26,.33,1.03),(j*.34,.38,1.19),.012,silver)
  oval((j*.34,.38,1.19),(.068,.028,.046),dark)
  oval((x,.14,.835),(.113,.26,.16),blue)
  oval((x,.14,.6),(.08,.165,.165),dark)
  rod((x,-.07,.49),(x*2,-.07,.49),.11,'45454b')
 box((0,0,.503),(.338,.455,.44),dark,.075)
 for j in range(6):box((0,.095,.53+j*.025),(.355,.23,.011),'727279')
 rod((.17,.12,.297),(.2,-.56,.51),.061,silver)
 box((0,-.396,.797),(.32,.74,.119),dark,.055).rotation_euler.x=-.14
 box((0,-.661,.793),(.29,.32,.135),blue,.056)
 box((0,-.827,.808),(.256,.02,.061),red)
 box((0,-.834,.688),(.22,.022,.105),'ffbd25')
 oval((0,.481,.901),(.169,.121,.151),dark);oval((0,.564,.916),(.136,.057,.09),light)
if kind!='tuk':
 for a in list(s.objects):
  if a.type=='FONT':
   b.context.view_layer.objects.active=a;b.ops.object.select_all(action='DESELECT');a.select_set(True);b.ops.object.convert(target='MESH')
 b.ops.wm.save_as_mainfile(filepath=os.path.abspath(kind+'.blend'),compress=True)
def rider():
 for j in [-1,1]:
  x=j*.17
  rod((x,-.28,.911),(x,.025,.702),.092,'21283a');rod((x,.025,.702),(x,-.09,.452),.076,'21283a')
  oval((x,-.06,.445),(.077,.132,.06),dark);rod((x,.006,1.317),(x*1.57,.069,1.078),.069,dark);rod((x*1.57,.069,1.078),(x*1.85,.28,1.063),.056,dark)
 oval((0,-.113,1.137),(.224,.157,.312),dark).rotation_euler.x=-.363
 oval((0,.044,1.539),(.156,.177,.168),'272c33');oval((0,.114,1.558),(.154,.145,.093),'456579')
 box((0,-.129,1.523),(.159,.016,.027),red)
if kind=='bike':rider()
if kind!='tuk':b.ops.export_scene.gltf(filepath=os.path.abspath('docs/'+kind+'.glb'),export_apply=True)
s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=False;s.render.film_transparent=True
s.world=b.data.worlds.new('Sunset');s.world.use_nodes=True
n=s.world.node_tree.nodes;bg=n.get('Background');env=n.new('ShaderNodeTexEnvironment');env.image=b.data.images.load(os.path.abspath('../sky.hdr'));s.world.node_tree.links.new(env.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.49
def lamp(p,energy,col,sz):
 b.ops.object.light_add(type='AREA',location=p);a=b.context.object;a.data.energy=energy;a.data.color=col;a.data.shape='RECTANGLE';a.data.size=sz;a.data.size_y=.94;a.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
lamp((3,-4,4),1300,(1,.45,.21),6);lamp((-3,3,4),740,(.65,.85,1),5);lamp((0,2,6),420,(1,1,1),6)
b.ops.object.camera_add();s.camera=c=b.context.object;c.data.lens=59
def render(front):
 car=kind in ['kia','alto'];w={'kia':4.85,'alto':4.16,'bike':2.13,'tuk':3.06}[kind]
 if front:
  c.location=(-1.19*w,1.22*w,w*.46);target=(0,0,w*.191 if car else .87)
 else:
  c.location=(0,-(6.85 if car else 4.75),1.88);target=(0,-.83 if car else -.37,.84)
 c.rotation_euler=(Vector(target)-c.location).to_track_quat('-Z','Y').to_euler()
 s.render.resolution_percentage=100;s.render.resolution_x=980 if front else 540;s.render.resolution_y=600 if front and car else 950 if front else 540
 c.data.lens=54 if front and car else 49 if front else 51
 s.render.filepath=os.path.abspath('docs/'+kind+('Front' if front else 'Rear')+'.png')
 b.ops.render.render(write_still=True)
render(True);render(False)
