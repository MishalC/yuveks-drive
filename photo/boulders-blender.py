# Makes light versions of scanned boulders for photo/marine.py: a near and a far shape of each, with the fine surface baked
# into pictures on one shared sheet. Each boulder takes a quarter of the sheet.
# usage: blender -b --disable-autoexec --factory-startup -P photo/boulders-blender.py -- <folder of scans> <out folder>
import bpy,bmesh,sys,os,math
import numpy as np
from mathutils import Matrix
src,out=sys.argv[sys.argv.index('--')+1:][:2];NAMES=['namaqualand_boulder_03','namaqualand_boulder_04','namaqualand_boulder_06'];NEAR,FAR,SIZE=440,56,2048
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=24;S.render.bake.margin=10;S.render.bake.use_selected_to_active=True;S.view_settings.view_transform='Standard'
pictures={k:bpy.data.images.new(k,SIZE,SIZE,float_buffer=True) for k in ('color','normal','ao')}
for k,i in pictures.items():i.colorspace_settings.name='Linear Rec.709' if k=='color' else 'Non-Color'
def only(*obs):
 bpy.ops.object.select_all(action='DESELECT')
 for o in obs:o.select_set(True)
 bpy.context.view_layer.objects.active=obs[-1]
def lighter(ob,count,name):
 me=ob.data.copy();o=bpy.data.objects.new(name,me);S.collection.objects.link(o);only(o)
 for _ in range(3):
  n=sum(len(p.vertices)-2 for p in o.data.polygons)
  if n<=count:break
  m=o.modifiers.new('d','DECIMATE');m.ratio=count/n;bpy.ops.object.modifier_apply(modifier=m.name)
 o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));return o
parts={}
for q,name in enumerate(NAMES):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{src}/{name}/{name}.gltf');high=next(o for o in set(bpy.data.objects)-before if o.type=='MESH');only(high);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 P=np.array([v.co for v in high.data.vertices]);lo,hi=P.min(0),P.max(0);k=4/((hi-lo)[0]+(hi-lo)[1]) # two metres across on average, standing on the ground. Blender has z up.
 high.data.transform(Matrix.Scale(k,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])));high.data.update()
 # Loose shells and the scan's rim would upset the lighter shape.
 b=bmesh.new();b.from_mesh(high.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-4);b.to_mesh(high.data);b.free()
 near=lighter(high,NEAR,name+'-near');near.data.materials.clear()
 while near.data.uv_layers:near.data.uv_layers.remove(near.data.uv_layers[0])
 near.data.uv_layers.new(name='uv');only(near);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(72),island_margin=.02,area_weight=.3,scale_to_bounds=False);bpy.ops.uv.pack_islands(margin=.02,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
 uv=near.data.uv_layers[0].data;a=np.zeros(len(uv)*2);uv.foreach_get('uv',a);a=a.reshape(-1,2);a=(a*.97+.015)*.5+[(q%2)*.5,(q//2)*.5];uv.foreach_set('uv',a.ravel())
 mat=bpy.data.materials.new(name);mat.use_nodes=True;near.data.materials.append(mat);tree=mat.node_tree;spot=tree.nodes.new('ShaderNodeTexImage');tree.nodes.active=spot
 # Colour goes out as plain light, so no lamp is needed.
 hm=high.data.materials[0].node_tree;tex=next(n for n in hm.nodes if n.type=='TEX_IMAGE' and '_diff' in n.image.name);outlet=next(n for n in hm.nodes if n.type=='OUTPUT_MATERIAL')
 arm=next(n for n in hm.nodes if n.type=='TEX_IMAGE' and '_rough' in n.image.name)
 for kind,bake in (('normal','NORMAL'),('ao','EMIT'),('color','EMIT')): # ao: shade in the cracks in red, roughness in green
  if bake=='EMIT':e=hm.nodes.new('ShaderNodeEmission');hm.links.new((tex if kind=='color' else arm).outputs['Color'],e.inputs['Color']);hm.links.new(e.outputs[0],outlet.inputs['Surface'])
  spot.image=pictures[kind];only(high,near);S.cycles.samples=8
  bpy.ops.object.bake(type=bake,use_clear=q==0,cage_extrusion=.06,max_ray_distance=.16,margin=10,normal_space='TANGENT')
 far=lighter(near,FAR,name+'-far')
 for kind,o in (('near',near),('far',far)):
  me=o.data;me.calc_loop_triangles();V=np.array([v.co for v in me.vertices]);L=np.array([t.loops for t in me.loop_triangles]);T=np.array([t.vertices for t in me.loop_triangles]);N=np.array([v.normal for v in me.vertices]);U=np.array([d.uv for d in me.uv_layers[0].data])
  turn=np.array([[1,0,0],[0,0,1],[0,-1,0]]);parts[f'{q}{kind}-p']=(V@turn.T)[T].astype(np.float32);parts[f'{q}{kind}-n']=(N@turn.T)[T].astype(np.float32);parts[f'{q}{kind}-u']=U[L].astype(np.float32);print(name,kind,len(T),'triangles, up to',round(float(V[:,2].max()),2),'m')
 bpy.data.objects.remove(high)
os.makedirs(out,exist_ok=True);np.savez(out+'/boulders.npz',**parts)
for k,i in pictures.items():a=np.zeros(SIZE*SIZE*4,np.float32);i.pixels.foreach_get(a);np.save(f'{out}/boulders-{k}.npy',a.reshape(SIZE,SIZE,4)[::-1,:,:3])
