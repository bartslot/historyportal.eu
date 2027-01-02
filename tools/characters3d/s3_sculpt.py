# Blender: bring the face to the drawn sheet. Saved as shape key "sheet", so it can be dialled back.
# Every pass measures the head as it is now, so the curves end up as strong as they are on the drawing.
import bpy,numpy as np,os,json
from scipy.sparse import coo_matrix
C=json.load(open(os.environ['CHARACTER']))['sculpt']
bpy.ops.wm.open_mainfile(filepath='model.blend')
o=[o for o in bpy.data.objects if o.type=='MESH'][0];m=o.data;d=dict(np.load('mesh0.npz'));v=d['v'].astype('f8');T=d['t'];N=len(v)
ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
P=np.array(C['profile']);J=np.array(C['jaw']);Z=np.arange(.3525,.446,.0008);kern=lambda w:(lambda K:K/K.sum(1,keepdims=True))(np.exp(-((Z[:,None]-Z[None])/w)**2))
M=coo_matrix((np.ones(6*len(T)),(T[:,[0,1,2,1,2,0]].ravel(),T[:,[1,2,0,0,1,2]].ravel())),shape=(N,N)).tocsr();M.data[:]=1;g=np.maximum(np.asarray(M.sum(1)).ravel(),1)[:,None]
def holes(a):
    ok=np.isfinite(a);return np.interp(Z,Z[ok],a[ok])
def profile(v):        # x of the middle line, per height
    x,y,z=v.T;s=(np.abs(y)<.003)&(x>.025);return holes(np.array([x[s&(np.abs(z-q)<.0009)].max() if (s&(np.abs(z-q)<.0009)).any() else np.nan for q in Z]))
def width(v):          # half width of the jaw, without the neck behind it
    x,y,z=v.T;s=(x>np.interp(z,[.352,.362,.372,.38,.386],[.036,.028,.012,.009,.014]))&(np.abs(y)<.045);return holes(np.array([np.percentile(np.abs(y[s&(np.abs(z-q)<.001)]),99.5) if (s&(np.abs(z-q)<.001)).any() else np.nan for q in Z]))
x,y,z=v.T;q=v.copy()
# the neck narrower, without the jaw in front of it
jw=ss((x-np.interp(z,[.352,.362,.372,.39],[.036,.028,.012,.0])+.008)/.008);q[:,1]+=np.sign(y)*np.minimum(np.abs(y),.036)*(C.get('neck_width',1)-1)*ss((z-.318)/.014)*ss((.392-z)/.02)*(1-jw)
# the whole face narrower or wider; the hair moves along with its skin
fw=np.sign(y)*np.minimum(np.abs(y),.036)*(C.get('face_width',1)-1)*ss((z-.345)/.02);q[:,1]+=fw
# chin longer or shorter, jaw and mouth forward together
q[:,2]-=C['chin_down']*ss((.366-z)/.010)*ss((z-.340)/.008)*ss((x-.028)/.02)*np.exp(-(y/.03)**2)
q[:,0]+=ss((x-.018)/.030)*C['forward']*ss((.392-z)/.012)*ss((z-.346)/.012)*np.exp(-(y/.027)**2)
# the edge of the jaw rounded off without shrinking it: the corner under the ear melts into the cheek and the chin
w=.6*(ss((z-.340)/.008)*ss((.392-z)/.014)*ss((np.abs(y)-.011)/.008)*ss((x+.008)/.014))[:,None]
for _ in range(C.get('jaw_soft',0)):
    for lam in(1,-1.04):q=q+lam*w*((M@q)/g-q)
for k in range(4):     # width of the jaw (z, half width), read off the front drawing
    x,y,z=q.T;r=kern(.0016)@np.clip(np.interp(Z,J[:,0],J[:,1])/width(q),*C['jaw_limit'])
    q[:,1]=y+y*(np.interp(z,Z,r)-1)*ss((z-.344)/.008)*ss((.392-z)/.016)*ss((x+.002-np.interp(z,[.35,.362,.375],[.008,.000,-.010]))/.014)*ss((.043-np.abs(y))/.006)
for k in range(5):     # profile (z, forward of the bridge of the nose), read off the side drawing
    x,y,z=q.T;O=profile(q);dx=kern(.0009)@np.clip(np.interp(C['nose_bridge'],Z,O)+np.interp(Z,P[:,0],P[:,1])-O,-.005,.007)
    sg=np.interp(z,[.354,.36,.366,.372,.386,.392,.41,.425],[.014,.015,.012,.0125,.0115,.0062,.0055,.018])     # how wide each curve is: chin, lips, nose
    q[:,0]=x+np.interp(z,Z,dx)*ss((z-.346)/.008)*ss((.443-z)/.008)*ss((x-.018)/.030)*np.exp(-(y/sg)**2)
O=profile(q);off=O-np.interp(C['nose_bridge'],Z,O)-np.interp(Z,P[:,0],P[:,1]);print('profile off by at most',np.abs(off[(Z>.356)&(Z<.418)]).max().round(4),'jaw off',np.round((width(q)-np.interp(Z,J[:,0],J[:,1]))[::5],4))
D=q-v;z=v[:,2];D[z<.318]=0
D[:,2]-=C['hairline_down']*ss((z-.428)/.022)*ss((v[:,0]+.01)/.04)      # hairline down, as on the sheet
b=o.shape_key_add(name='Basis');k=o.shape_key_add(name='sheet');inv=np.linalg.inv(np.array(o.matrix_world))[:3,:3];k.data.foreach_set('co',((np.array([a.co for a in m.vertices]))+D@inv.T).astype('f').ravel());k.value=1
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('sculpted.blend'),compress=True)
d['v']=(v+D).astype('f');np.savez('mesh.npz',**d);print('max',np.abs(D).max(0))
