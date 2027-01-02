# The two jobs of people-real.py that need Blender: reading the Rocketbox people and movements, and making lighter copies of a mesh.
# usage: blender -b --disable-autoexec -P photo/people-blender.py -- read <rocketbox/Assets> <out.pkl>
#        blender -b --disable-autoexec -P photo/people-blender.py -- lighten <in.pkl> <out.pkl>
import bpy,sys,glob,os,pickle
import numpy as np
job,*args=sys.argv[sys.argv.index('--')+1:]
TURN=np.array([[1,0,0],[0,0,1],[0,-1,0]],float) # the game has y up and people look along +z
plain=lambda s:s.replace('Bip02','Bip01').replace('Bip01 ','')

def read(assets,out):
 people,moves={},{}
 for f in sorted(glob.glob(assets+'/Avatars/*/*/Export/*.fbx')):
  bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.fbx(filepath=f)
  arm=next(o for o in bpy.data.objects if o.type=='ARMATURE');ob=next(o for o in bpy.data.objects if o.type=='MESH');me=ob.data;me.calc_loop_triangles()
  W=np.array(ob.matrix_world);n=len(me.loop_triangles)
  def get(seq,key,each,kind=float):a=np.zeros(len(seq)*each,kind);seq.foreach_get(key,a);return a.reshape(-1,each) if each>1 else a
  P=(get(me.vertices,'co',3)@W[:3,:3].T+W[:3,3])@TURN.T;tri=get(me.loop_triangles,'vertices',3,int);loop=get(me.loop_triangles,'loops',3,int);uv=get(me.uv_layers[0].data,'uv',2)
  N=get(me.corner_normals,'vector',3)@W[:3,:3].T;N=N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]@TURN.T
  w=np.zeros((len(P),len(ob.vertex_groups)))
  for v in me.vertices:
   for g in v.groups:w[v.index,g.group]=g.weight
  bones={plain(b.name):dict(parent=plain(b.parent.name) if b.parent else None,head=TURN@np.array(arm.matrix_world@b.head_local),turn=TURN@np.array((arm.matrix_world@b.matrix_local).to_3x3().normalized())) for b in arm.data.bones}
  name=os.path.basename(f)[:-4]
  people[name]=dict(P=P,tri=tri,uv=uv[loop],N=N[loop],part=get(me.loop_triangles,'material_index',1,int),parts=[m.name for m in me.materials],groups=[plain(g.name) for g in ob.vertex_groups],w=w,bones=bones,pictures=os.path.dirname(os.path.dirname(f))+'/Textures/'+me.materials[0].name.split('_')[0])
 for f in sorted(glob.glob(assets+'/Animations/*/*.fbx')):
  bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.fbx(filepath=f)
  arm=next(o for o in bpy.data.objects if o.type=='ARMATURE');a,b=map(int,arm.animation_data.action.frame_range);keep=[p.name for p in arm.pose.bones if 'Nub' not in p.name];rows=[]
  for k in range(a,b+1):
   bpy.context.scene.frame_set(k);M=arm.matrix_world;rows.append({plain(q):(TURN@np.array(M@arm.pose.bones[q].head),TURN@np.array((M@arm.pose.bones[q].matrix).to_3x3().normalized())) for q in keep})
  names=list(rows[0]);moves[os.path.basename(f).split('.')[0]]=dict(names=names,heads=np.array([[r[q][0] for q in names] for r in rows]),turns=np.array([[r[q][1] for q in names] for r in rows]),fps=bpy.context.scene.render.fps)
 pickle.dump(dict(people=people,moves=moves),open(out,'wb'));print('read',len(people),'people and',len(moves),'movements')

# Each item: P (points), tri, uv (per corner), tint (per triangle) and a list of triangle counts. Gives the same back for every count.
def lighten(source,out):
 items=pickle.load(open(source,'rb'));done=[]
 for it in items:
  P,tri,uv,tint=it['P'],it['tri'],it['uv'],it['tint'];made=[]
  me=bpy.data.meshes.new('m');me.from_pydata(P.tolist(),[],tri.tolist());lay=me.uv_layers.new(name='uv');two=me.uv_layers.new(name='q');lay=me.uv_layers['uv']
  # Degenerate triangles are dropped by Blender, so corners are written by looking each triangle up.
  order={tuple(sorted(t)):i for i,t in enumerate(tri.tolist())};me.calc_loop_triangles()
  for _ in range(max(1,int(tint.max())+1)):me.materials.append(bpy.data.materials.new('t'))
  for p in me.polygons:
   i=order[tuple(sorted(p.vertices))];p.material_index=int(tint[i])
   for l,v in zip(p.loop_indices,p.vertices):k=tri[i].tolist().index(v);lay.data[l].uv=uv[i][k][:2];two.data[l].uv=uv[i][k][2:]
  ob=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(ob)
  if it.get('keep') is not None:
   g=ob.vertex_groups.new(name='keep')
   for i,v in enumerate(it['keep']):g.add([i],float(v),'REPLACE')
  for count in it['counts']:
   mod=ob.modifiers.new('d','DECIMATE');mod.ratio=min(1,count/len(tri));mod.use_collapse_triangulate=True
   if it.get('keep') is not None:mod.vertex_group='keep';mod.vertex_group_factor=it.get('hold',1.);mod.invert_vertex_group=True
   dg=bpy.context.evaluated_depsgraph_get();e=ob.evaluated_get(dg);q=e.to_mesh();q.calc_loop_triangles()
   co=np.zeros(len(q.vertices)*3);q.vertices.foreach_get('co',co);t=np.zeros(len(q.loop_triangles)*3,int);q.loop_triangles.foreach_get('vertices',t);l=np.zeros(len(t),int);q.loop_triangles.foreach_get('loops',l)
   u=np.zeros(len(q.loops)*2);q.uv_layers['uv'].data.foreach_get('uv',u);u2=u.copy();q.uv_layers['q'].data.foreach_get('uv',u2);u=np.concatenate([u.reshape(-1,2),u2.reshape(-1,2)],1);m=np.zeros(len(q.loop_triangles),int);q.loop_triangles.foreach_get('material_index',m)
   made.append(dict(P=co.reshape(-1,3),tri=t.reshape(-1,3),uv=u[l].reshape(-1,3,4),tint=m));e.to_mesh_clear();ob.modifiers.remove(mod)
  done.append(made);bpy.data.objects.remove(ob)
 pickle.dump(done,open(out,'wb'));print('lightened',len(done))
{'read':read,'lighten':lighten}[job](*args)
