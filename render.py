import bpy as b, mathutils,os
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False
s.world=b.data.worlds.new('Day');s.world.color=(.79,.84,1)
s.render.film_transparent=True;s.render.resolution_x=560;s.render.resolution_y=620;s.render.resolution_percentage=100
b.ops.object.light_add(type='SUN',location=(-4,-4,6))
o=b.context.object;o.data.energy=2.6;o.rotation_euler=(.38,-.55,0)
b.ops.object.camera_add(location=(0,-5.25,2.85))
s.camera=c=b.context.object;c.rotation_euler=(mathutils.Vector((0,-.2,1))-c.location).to_track_quat('-Z','Y').to_euler();c.data.lens=53
s.render.filepath=os.path.abspath('docs/rear.png')
b.ops.render.render(write_still=True)
