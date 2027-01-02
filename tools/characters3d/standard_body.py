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
# one eyeball, a loose piece of the same body: its own centre at 0, radius 1, looking along x
q=bpy.data.objects['Human.high-poly'] if 'Human.high-poly' in bpy.data.objects else [o for o in bpy.data.objects if 'high-poly' in o.name][0]
m=q.data;m.calc_loop_triangles();ev=np.array([q.matrix_world@x.co for x in m.vertices]);et=np.array([t.vertices[:] for t in m.loop_triangles])
_,wl=np.unique(ev.round(5),axis=0,return_inverse=True);wl=wl.ravel();pv=np.zeros((wl.max()+1,3));pv[wl]=ev;et=wl[et];lab=np.arange(len(pv))
while True:
    l2=lab.copy();np.minimum.at(l2,et.ravel(),np.repeat(lab[et].min(1),3));l2=l2[l2]
    if (l2==lab).all():break
    lab=l2
side=[k for k in np.unique(lab[et[:,0]]) if pv[lab==k].mean(0)[0]>0];k=min(side,key=lambda k:-np.ptp(pv[lab==k][:,0]) or 0);k=min(side,key=lambda k:np.ptp(pv[lab==k][:,1]))   # the ball, not the clear shell over it
on=lab==k;q0=pv[on];c=(q0.min(0)+q0.max(0))/2;r=np.ptp(q0[:,0])/2;q0=(q0-c)/r;q0/=np.linalg.norm(q0,axis=1)[:,None];ix=np.cumsum(on)-1;et=ix[et[on[et[:,0]]]]
np.savez('eyeball.npz',v=np.stack([-q0[:,1],q0[:,0],q0[:,2]],1),t=et);print('eyeball',len(q0),len(et))
# eyebrows shapes too
np.savez('mpfb.npz',v=b,t=T,d=D,names=[k.name for k in K][1:],w=W,bones=B,bn=bn);print(b.min(0),b.max(0),np.abs(D).max((1,2)).round(4))
# one ear (the left): x forwards, y out of the head, z up, height 1, with a rim that sinks into the head
V0=b.astype('f8');_,wl=np.unique(V0.round(5),axis=0,return_inverse=True);wl=wl.ravel();pv=np.zeros((wl.max()+1,3));pv[wl]=V0;et=wl[T]
q=np.stack([-(pv[:,1]+.0445),pv[:,0]-.0775,pv[:,2]-1.6275],1)/.0555;a_=.22;el=np.hypot((q[:,0]*np.cos(a_)+q[:,2]*np.sin(a_))/.47,(q[:,2]*np.cos(a_)-q[:,0]*np.sin(a_))/.65)
et=et[((el[et]<1.)&(q[et][:,:,1]>-.4)).all(1)];us=np.unique(et);ix=np.zeros(len(pv),int);ix[us]=np.arange(len(us));q=q[us];el=el[us];et=ix[et]
E2,ei=np.unique(np.sort(np.r_[et[:,[0,1]],et[:,[1,2]],et[:,[2,0]]],1),axis=0,return_inverse=True);ei=ei.ravel().reshape(3,-1)+len(q);et=np.r_[np.c_[et[:,0],ei[0],ei[2]],np.c_[et[:,1],ei[1],ei[0]],np.c_[et[:,2],ei[2],ei[1]],ei.T]
q=np.r_[q,q[E2].mean(1)];el=np.r_[el,el[E2].mean(1)];E3=np.unique(np.sort(np.r_[et[:,[0,1]],et[:,[1,2]],et[:,[2,0]]],1),axis=0)      # twice as fine, then smoothed without shrinking
for lam in(.5,-.52)*4:
    s=np.zeros_like(q);g=np.zeros(len(q));np.add.at(s,E3[:,0],q[E3[:,1]]);np.add.at(s,E3[:,1],q[E3[:,0]]);np.add.at(g,E3.ravel(),1);q=q+lam*(s/g[:,None]-q)
us=q;np.savez('ear.npz',v=q,t=et,rim=np.clip((.075-q[:,1])/.05,0,1)*np.clip((el-.5)/.15,0,1));print('ear',len(us),len(et),q.min(0).round(2),q.max(0).round(2))
