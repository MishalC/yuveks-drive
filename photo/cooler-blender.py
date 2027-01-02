# Photographs the scanned air conditioner straight from the front and from the side, in even white light, clean and rusted.
# usage: blender -b --disable-autoexec --factory-startup -P photo/cooler-blender.py -- <folder of scans> <out folder>
import bpy,sys,os,math
from mathutils import Vector
src,out=sys.argv[sys.argv.index('--')+1:][:2];os.makedirs(out,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=96;S.view_settings.view_transform='Standard';S.render.film_transparent=True;S.render.image_settings.file_format='PNG'
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=1.1
bpy.ops.import_scene.gltf(filepath=f'{src}/exterior_aircon_unit/exterior_aircon_unit.gltf')
obs=[o for o in bpy.data.objects if o.type=='MESH']
for o in obs:print(o.name,[m.name for m in o.data.materials],tuple(round(v,2) for v in o.dimensions),tuple(round(v,2) for v in o.location))
cam=bpy.data.cameras.new('c');cam.type='ORTHO';C=bpy.data.objects.new('c',cam);S.collection.objects.link(C);S.camera=C
for o in obs:
    for q in obs:q.hide_render=q is not o
    o.location=(0,0,0);bpy.context.view_layer.update();B=[o.matrix_world@Vector(b) for b in o.bound_box];lo=Vector(min(b[i] for b in B) for i in range(3));hi=Vector(max(b[i] for b in B) for i in range(3));print(o.name,'box',lo,hi);mid=(lo+hi)/2
    for name,at,w in (('front',Vector((mid.x,lo.y-3,mid.z)),hi.x-lo.x),('back',Vector((mid.x,hi.y+3,mid.z)),hi.x-lo.x),('left',Vector((lo.x-3,mid.y,mid.z)),hi.y-lo.y),('right',Vector((hi.x+3,mid.y,mid.z)),hi.y-lo.y)):
        h=hi.z-lo.z;S.render.resolution_x=round(900*w);S.render.resolution_y=round(900*h);cam.ortho_scale=max(w,h);C.location=at;C.rotation_euler=(mid-at).to_track_quat('-Z','Y').to_euler();S.render.filepath=f"{out}/cooler-{'rust' if 'rust' in o.name else 'clean'}-{name}.png";bpy.ops.render.render(write_still=True)
