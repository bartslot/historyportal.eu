# a well formed hand (MakeHuman, CC0): bent a little by its own finger bones, set in the character's cuffs
import bpy,numpy as np,math,os,json
C=json.load(open(os.environ['CHARACTER']))['hands']
from mathutils import Matrix,Vector,Quaternion
M=np.load('mpfb.npz');bn=list(M['bn']);B={n:M['bones'][i] for i,n in enumerate(bn)};v=M['v'];w=M['w']
P={n:(Vector(B[n][:3]),Vector(B[n][3:])) for n in B}
wr=P['LeftHand'][0];mid=P['LeftHandMiddle1'][0];tip=P['LeftHandMiddle3'][1]
f=(mid-wr).normalized();across=(P['LeftHandIndex1'][0]-P['LeftHandPinky1'][0]);across=(across-f*across.dot(f)).normalized() # to the thumb side
n=f.cross(across).normalized()
if (tip-mid).normalized().dot(n)<0:n=-n
print('palm',n,'curl now',(tip-mid).normalized().dot(n))
curl={'Index':(4,10,6),'Middle':(9,14,8),'Ring':(10,14,8),'Pinky':(9,14,8),'Thumb':(0,4,8)}
ax=f.cross(n) # turning about this takes f to n
q_=(Matrix.Rotation(.1,3,n)@f).dot(across);SG=1 if q_>0 else -1
X={'LeftHand':Matrix.Identity(4)}
for F,a in curl.items():
    par=Matrix.Identity(4)
    for k in(1,2,3):
        b=f'LeftHand{F}{k}';h=P[b][0]
        sp={'Index':-5,'Middle':-1,'Ring':3,'Pinky':3,'Thumb':-10}[F] if k==1 else 0
        R=Matrix.Translation(h)@Matrix.Rotation(math.radians(a[k-1]),4,ax)@Matrix.Rotation(math.radians(sp)*SG,4,n)@Matrix.Translation(-h);par=par@R;X[b]=par
hi=[i for i,k in enumerate(bn) if k.startswith('LeftHand')];fa=bn.index('LeftForeArm')
along=np.array([(Vector(p)-wr).dot(f) for p in v]);sel=(w[:,hi].sum(1)+w[:,fa]>.6)&(along>-.05)
q=np.array([[*p] for p in v])
out=q.copy();acc=np.zeros_like(q);tw=np.zeros(len(q))
for k,b in enumerate(bn):
    if b in X:m=np.array(X[b])
    else:m=np.eye(4)
    acc+=w[:,k:k+1]*(q@m[:3,:3].T+m[:3,3]);tw+=w[:,k]
out=acc/np.maximum(tw,1e-9)[:,None]
bpy.ops.wm.open_mainfile(filepath='mpfb.blend');me=bpy.data.objects['Human'].data
polys=[tuple(p.vertices) for p in me.polygons if all(sel[i] for i in p.vertices)]
# weld the split uv corners
R=np.round(q[:,:]*1e5).astype(int);_,fi,ii=np.unique(R,axis=0,return_index=True,return_inverse=True);ii=ii.ravel()
pl=[tuple(dict.fromkeys(ii[i] for i in p)) for p in polys];us=sorted({i for p in pl for i in p});mp={u:k for k,u in enumerate(us)}
# frame: hand (f,n,ax) to the character
def frame(d,pn):
    d=Vector(d).normalized();pn=Vector(pn);pn=(pn-d*pn.dot(d)).normalized();return Matrix((d,pn,d.cross(pn))).transposed()
sc=C['scale']
F0=frame(f,n);F1=frame(C['points'],C['palm']);Rm=F1@F0.transposed();wM=Vector(C['wrist'])
co=[wM+sc*(Rm@(Vector(out[fi[u]])-wr)) for u in us]
nm=bpy.data.meshes.new('hand');nm.from_pydata([tuple(c) for c in co],[],[tuple(mp[i] for i in p) for p in pl if len(p)>2]);o=bpy.data.objects.new('hand',nm);bpy.context.scene.collection.objects.link(o)
o.modifiers.new('t','TRIANGULATE').quad_method='BEAUTY'
s=o.modifiers.new('s','SUBSURF');s.levels=1
o.modifiers.new('t2','TRIANGULATE')
e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
V=np.array([x.co[:] for x in e.vertices]);T=np.array([p.vertices[:] for p in e.polygons]);print('hand',len(V),len(T),V.min(0),V.max(0))
np.savez('hand.npz',v=V,t=T)
