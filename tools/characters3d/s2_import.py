# Tripo's model -> about 190k triangles, standing in standard units (eyes at the height every other step expects)
import bpy,sys,os,json,math,numpy as np
from mathutils import Matrix
C=json.load(open(os.environ['CHARACTER']));src=sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
ms=[o for o in bpy.data.objects if o.type=='MESH'];assert len(ms)==1,'use the one-piece model, not the parts'
o=ms[0];bpy.context.view_layer.objects.active=o
w=o.modifiers.new('w','WELD');w.merge_threshold=1e-6                     # the exporter splits points at texture seams
d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,C['triangles']/len(o.data.polygons))
dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
o.modifiers.clear();o.data=m
for p in m.polygons:p.use_smooth=True
y,z=C['fit']['eyes'];S=(np.array([.0192,.4155])/[y,z])[0]
if abs(S-1)>1e-9 or abs(z-.4155)>1e-9 or C['fit']['turn']:
    o.matrix_world=Matrix.Translation((0,0,.4155-z*S))@Matrix.Scale(S,4)@Matrix.Rotation(math.radians(C['fit']['turn']),4,'Z')@o.matrix_world
    bpy.context.view_layer.update()
bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('model.blend'))
MW=np.array(o.matrix_world);v=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',v);v=v.reshape(-1,3)@MW[:3,:3].T+MW[:3,3]
m.calc_loop_triangles();n=len(m.loop_triangles)
t=np.empty(n*3,'i');m.loop_triangles.foreach_get('vertices',t);l=np.empty(n*3,'i');m.loop_triangles.foreach_get('loops',l)
uv=np.empty(len(m.loops)*2,'f');m.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
im=[i for i in bpy.data.images if i.size[0]][0];W,H=im.size;px=np.empty(W*H*4,'f');im.pixels.foreach_get(px);px=(px.reshape(H,W,4)[::-1,:,:3]*255+.5).astype('uint8')
from PIL import Image
Image.fromarray(px).save('tex.png');np.savez('mesh0.npz',v=v.astype('f'),t=t.reshape(-1,3),uv=uv[l].reshape(-1,3,2));print('model',len(v),n)
