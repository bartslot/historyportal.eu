# the MakeHuman body (CC0): hands, bones and 66 face shapes. Needed once, for every character.
import bpy,sys,os,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=sys.argv[1]);bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('mpfb.blend'))
h=bpy.data.objects['Human'];a=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];m=h.data
MW=np.array(h.matrix_world);V=np.empty(len(m.vertices)*3,'f');K=m.shape_keys.key_blocks
def key(k):
    k.data.foreach_get('co',V);return V.reshape(-1,3)@MW[:3,:3].T+MW[:3,3]
b=key(K[0]).copy();D=np.stack([key(k)-b for k in K[1:]]);m.calc_loop_triangles();T=np.array([t.vertices[:] for t in m.loop_triangles])
W=np.zeros((len(b),len(a.data.bones)),'f');bn=[x.name for x in a.data.bones];gn=[g.name for g in h.vertex_groups]
for v in m.vertices:
    for g in v.groups:
        if gn[g.group] in bn:W[v.index,bn.index(gn[g.group])]=g.weight
AM=a.matrix_world;B=np.array([[*(AM@x.head_local),*(AM@x.tail_local)] for x in a.data.bones])
# eyebrows shapes too
np.savez('mpfb.npz',v=b,t=T,d=D,names=[k.name for k in K][1:],w=W,bones=B,bn=bn);print(b.min(0),b.max(0),np.abs(D).max((1,2)).round(4))
