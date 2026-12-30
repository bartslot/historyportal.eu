# Blender: bring the face to the drawn sheet. Saved as shape key "sheet", so it can be dialled back.
import bpy,numpy as np,os,json
C=json.load(open(os.environ['CHARACTER']))['sculpt']
bpy.ops.wm.open_mainfile(filepath='model.blend')
o=[o for o in bpy.data.objects if o.type=='MESH'][0];m=o.data;d=dict(np.load('mesh0.npz'));v=d['v'].astype('f8');x,y,z=v.T
ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
# profile read off the drawing, forward of the bridge of the nose (z, x)
P=np.array(C['profile'])
O=[];Z=np.arange(.353,.446,.0015)
for q in Z:
    s=(np.abs(y)<.004)&(np.abs(z-q)<.0012)&(x>.03);O.append(x[s].max() if s.any() else np.nan)
O=np.array(O);ok=np.isfinite(O);O=np.interp(Z,Z[ok],O[ok]);nas=np.interp(C['nose_bridge'],Z,O);want=nas+np.interp(Z,P[:,0],P[:,1]);dx=np.clip(want-O,-.004,.0062)
K=np.exp(-((Z[:,None]-Z[None])/.0016)**2);K/=K.sum(1,keepdims=True);dx=K@dx;print('profile change mm-ish',np.round(dx[::4]*1000,1))
f=np.interp(z,Z,dx)*ss((z-.346)/.010)*ss((.443-z)/.008)
broad=C['forward']*ss((.392-z)/.012)*ss((z-.346)/.012)                       # jaw and mouth come forward together
front=ss((x-.018)/.030)
w1=np.exp(-(y/.027)**2);sg=np.interp(z,[.36,.372,.386,.392,.41,.425],[.016,.013,.0125,.0065,.006,.018]);w2=np.exp(-(y/sg)**2)
D=np.zeros_like(v);D[:,0]=front*(broad*w1+(f-broad)*w2)
D[:,2]-=C['chin_down']*ss((.366-z)/.010)*ss((z-.340)/.008)*ss((x-.028)/.02)*np.exp(-(y/.03)**2)   # chin longer or shorter
# width of the jaw, read off the front drawing (z, half width)
J=np.array(C['jaw'])
hw=[]
for q in Z:
    s=(np.abs(z-q)<.0012)&(x>np.interp(q,[.352,.362,.372,.39],[.036,.028,.012,.0]))&(np.abs(y)<.045);hw.append(np.percentile(np.abs(y[s]),99.5) if s.any() else np.nan)
hw=np.array(hw);ok=np.isfinite(hw);hw=np.interp(Z,Z[ok],hw[ok]);rt=np.clip(np.interp(Z,J[:,0],J[:,1])/hw,1,np.interp(Z,[.352,.366],C['jaw_limit']));rt=K@rt;print('jaw',np.round(rt[::3],2))
D[:,1]=y*(np.interp(z,Z,rt)-1)*ss((z-.344)/.008)*ss((.396-z)/.026)*ss((x+.002-np.interp(z,[.35,.362,.375],[.008,.000,-.010]))/.014)*ss((.043-np.abs(y))/.006)
D[(z<.33)|(z>.45)]=0
D[:,2]-=C['hairline_down']*ss((z-.428)/.022)*ss((x+.01)/.04)      # hairline down, as on the sheet
b=o.shape_key_add(name='Basis');k=o.shape_key_add(name='sheet');inv=np.linalg.inv(np.array(o.matrix_world))[:3,:3];k.data.foreach_set('co',((np.array([a.co for a in m.vertices]))+D@inv.T).astype('f').ravel());k.value=1
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('sculpted.blend'),compress=True)
d['v']=(v+D).astype('f');np.savez('mesh.npz',**d);print('max',np.abs(D).max(0))
