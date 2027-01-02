# face shapes from the MakeHuman head (CC0) carried over to the character; mouth cut open along the drawn mouth line
import bpy,os,json
C_=json.load(open(os.environ['CHARACTER']))['landmarks'];S_=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'standard-head.json')))
import numpy as np
from scipy.interpolate import RBFInterpolator,LinearNDInterpolator
from scipy.spatial import cKDTree
from mathutils import Vector
from mathutils.bvhtree import BVHTree
d=np.load('mesh.npz');v=d['v'].astype('f8');t=d['t'].astype(int);uv=d['uv'].astype('f8')
M=np.load('mpfb.npz');mv=M['v'];mt=M['t'];md=M['d'];nm=list(M['names'])
s1,s2=.08/1200,.137/1200
A=lambda p:np.array([[(x-600)*s1,.392-(y-450)*s1] for x,y in p])
B=lambda p:np.array([[(x-600)*s2,1.647-(y-450)*s2] for x,y in p])
C=lambda p:np.array([[(x-248)*.24/496,1.6429-(y-248)*.24/496] for x,y in p])
CA=lambda p:np.array([[(x-248)*.14/496,.385-(y-248)*.14/496] for x,y in p])
eye1=C_['eye']
eye2=S_['eye']
mir=lambda p:[(1200-x,y) for x,y in p]
L1=np.r_[A(eye1),A(mir(eye1)),A(C_['middle']),CA(C_['outline'])]
L2=np.r_[B(eye2),B(mir(eye2)),B(S_['nose']),C(S_['mouth']),C(S_['outline'])]
W=RBFInterpolator(L2,L1,kernel='thin_plate_spline',smoothing=1e-9)
f2=lambda p:np.c_[p[:,0],p[:,2]]
# visible from the front
bvh=BVHTree.FromPolygons([Vector(x) for x in mv],mt.tolist())
head=np.where((mv[:,2]>1.50)&(mv[:,1]<.0)&(np.abs(mv[:,0])<.09))[0]
vis=[]
for i in head:
    h=bvh.ray_cast(Vector((mv[i,0],-2,mv[i,2])),Vector((0,1,0)));vis.append(h[0] is not None and abs(h[0].y-mv[i,1])<.0012)
vis=np.array(vis);H=head[vis];print('head',len(head),'front',len(H))
p2=W(f2(mv[head]));dep=lambda q:-q[:,1]*s1/s2
# Marco's front surface depth, so both faces lie on each other
cl=(v[:,2]>.33)&(v[:,2]<.45)&(np.abs(v[:,1])<.06)&(v[:,0]>-.02);fv=np.where(cl)[0]
mb=BVHTree.FromPolygons([Vector(x) for x in v],t.tolist())
def front(yz):
    o=[]
    for y,z in yz:
        h=mb.ray_cast(Vector((3,y,z)),Vector((-1,0,0)));o.append(h[0].x if h[0] else np.nan)
    return np.array(o)
pf=p2[vis];df=front(pf);ok=np.isfinite(df);off=RBFInterpolator(pf[ok][::3],(df-dep(mv[H]))[ok][::3],kernel='thin_plate_spline',smoothing=1e-5,neighbors=60)
Q=np.c_[dep(mv[head])+off(p2),p2]
def move(dd):
    q=W(f2(mv[head]+dd[head]))-p2;return np.c_[-dd[head][:,1]*s1/s2,q]
# cut along the mouth line
ML=A(C_['mouth_line']);yl,yr=ML[0,0],ML[-1,0]
zc=lambda y:np.interp(y,ML[:,0],ML[:,1])
near=(v[:,0]>v[fv,0].max()-.035)&(v[:,2]>.36)&(v[:,2]<.40)&(np.abs(v[:,1])<.03)
fval=np.where(near,v[:,2]-zc(v[:,1]),9.);inr=(v[:,1]>yl)&(v[:,1]<yr)
fval[near&(np.abs(fval)<2e-5)]=2e-5
nv=[*v];nt=[];nu=[];src=[];cut={}
ntri=fval[t];cr=(ntri.min(1)<0)&(ntri.max(1)>0)&(ntri.max(1)<1)&inr[t].any(1)
def cp(a,b):
    k=(min(a,b),max(a,b))
    if k not in cut:
        w=fval[k[0]]/(fval[k[0]]-fval[k[1]]);p=v[k[0]]*(1-w)+v[k[1]]*w
        i=len(nv);nv.append(p);j=i
        if yl<p[1]<yr:j=len(nv);nv.append(p.copy())
        cut[k]=(i,j,w)
    return cut[k],k
for ti in np.where(cr)[0]:
    T=t[ti];U=uv[ti];f=fval[T];up=f>0
    o=[k for k in range(3) if up[k]!=up[(k+1)%3] and up[k]!=up[(k+2)%3]][0];a,b,c=T[o],T[(o+1)%3],T[(o+2)%3];ua,ub,uc=U[o],U[(o+1)%3],U[(o+2)%3]
    def P(x,y,ux,uy):
        (i,j,w),k=cp(x,y);w=w if x==k[0] else 1-w;return i,j,ux*(1-w)+uy*w
    i1,j1,u1=P(a,b,ua,ub);i2,j2,u2=P(a,c,ua,uc)
    if up[o]:lo,hi=(j1,j2),(i1,i2)
    else:lo,hi=(i1,i2),(j1,j2)
    nt+=[[a,hi[0],hi[1]],[lo[0],b,c],[lo[0],c,lo[1]]];nu+=[[ua,u1,u2],[u1,ub,uc],[u1,uc,u2]];src+=[ti]*3
v2=np.array(nv);keep=~cr;t2=np.r_[t[keep],np.array(nt)];uv2=np.r_[uv[keep],np.array(nu)]
seam=[(i,j) for i,j,w in cut.values() if i!=j];seam=np.array(sorted(seam,key=lambda s:v2[s[0],1]));print('cut tris',cr.sum(),'seam',len(seam))
low=np.zeros(len(v2),bool);low[:len(v)]=(fval<0);low[seam[:,1]]=1
for i,j,w in cut.values():
    if i==j:low[i]=0
side=np.full(len(v2),0);R=(v2[:,2]>.33)&(v2[:,2]<.455)&(np.abs(v2[:,1])<.06)&(v2[:,0]>-.03);fi=np.where(R)[0];X=v2[fi]
below=np.where(np.isin(np.arange(len(v2)),seam[:,1]),True,X.shape[0]>0)
isl=(X[:,2]<zc(X[:,1]));isl=np.where(fi<len(v),np.where(near[np.minimum(fi,len(v)-1)],fval[np.minimum(fi,len(v)-1)]<0,isl),isl);isl[np.isin(fi,seam[:,1])]=1;isl[np.isin(fi,seam[:,0])]=0
# source sides from how the jaw moves them
jo=np.linalg.norm(md[nm.index('jawOpen')][head],axis=1);jl=jo>.45*jo.max();lip=np.abs(p2[:,1]-zc(p2[:,0]))<.012;inm=(p2[:,0]>yl)&(p2[:,0]<yr)
print('jaw lower',jl.sum())
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
x2=X[:,1:];fr=front(x2);fr=np.where(np.isfinite(fr),fr,-9);onf=ss(1-(fr-X[:,0]-.002)/.004)
tree=cKDTree(Q);dk,nk=tree.query(X,12);wk=1/(dk+.0015)**2;wk/=wk.sum(1,keepdims=True)
lipU=vis&~(jl&inm)&(p2[:,1]>zc(p2[:,0])-.004);lipL=vis&~(~jl&inm&(p2[:,1]>zc(p2[:,0])-.006))&(p2[:,1]<zc(p2[:,0])+.004)
from scipy.spatial import Delaunay
def lin(mask,pts):
    D=Delaunay(p2[mask]);ix=np.where(mask)[0]
    s=D.find_simplex(pts);T=D.transform[s];b=np.einsum('nij,nj->ni',T[:,:2],pts-T[:,2]);b=np.c_[b,1-b.sum(1)];vv=ix[D.simplices[s]];out=s<0
    _,n1=cKDTree(p2[mask]).query(pts[out]);vv[out]=ix[n1][:,None];b[out]=[1,0,0];return vv,b
g1,b1=lin(lipU,x2);g2,b2=lin(lipL,x2)
mz=ss((X[:,1]-yl+.004)/.004)*ss((yr+.004-X[:,1])/.004)*0+1
E=np.r_[t2[:,[0,1]],t2[:,[1,2]],t2[:,[2,0]]];inv=-np.ones(len(v2),int);inv[fi]=np.arange(len(fi));e=inv[E];e=e[(e>=0).all(1)]
from scipy.sparse import coo_matrix
G=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(fi),)*2).tocsr();G.data[:]=1;dg=np.maximum(np.asarray(G.sum(1)).ravel(),1)[:,None]
fall=ss((X[:,0]+.012)/.03)*ss((.447-X[:,2])/.012)*ss((.054-np.abs(X[:,1]))/.012)
eyeb=np.zeros(len(X));
for sy in(-1,1):eyeb=np.maximum(eyeb,ss(1.6-np.hypot((X[:,1]-sy*.0193)/.0105,(X[:,2]-.4155)/.0065)))
lipb=ss(1.9-np.hypot((X[:,1])/.0145,(X[:,2]-zc(X[:,1]))/.006))*onf
fine=np.maximum(eyeb,lipb)[:,None]*onf[:,None]
def carry(dd):
    m=move(dd);a=(m[nk]*wk[...,None]).sum(1)
    lu=(m[g1]*b1[...,None]).sum(1);ll=(m[g2]*b2[...,None]).sum(1);f=np.where(isl[:,None],ll,lu)
    o=a*(1-fine)+f*fine
    for _ in range(6):o=o+.5*(1-fine)*((G@o)/dg-o)
    o=o+.25*((G@o)/dg-o)
    return o*fall[:,None]
S={n:carry(md[i]) for i,n in enumerate(nm)}
for k_,(a_,b_) in {'browTilt':(1,-.75)}.items():
    q_=np.abs(X[:,1]);t_=ss((q_-.006)/.024);bm=np.exp(-((X[:,2]-.4262)/.0068)**2)*np.exp(-(np.maximum(q_-.031,0)/.006)**2)*ss((X[:,0]-.0)/.02)
    S[k_]=np.c_[0*t_,0*t_,.0042*bm*(a_*(1-t_)+b_*t_)*fall]
lidm=1-ss((X[:,2]-.4212)/.0032)
for sy,n in((1,'eyeBlinkLeft'),(-1,'eyeBlinkRight')):S[n][:,0]=np.maximum(S[n][:,0],0)+.0*np.clip(-S[n][:,2]/.009,0,1)
for n in S:
    if n[:4]=='eyeB' or n[:4]=='eyeS' or n[:4]=='eyeL':S[n]=S[n]*lidm[:,None]
# lips stay smooth along the cut
ls=-np.ones(len(v2),int);ls[fi]=np.arange(len(fi));yy=v2[seam[:,0],1];KW=np.exp(-((yy[:,None]-yy[None])/.0016)**2);KW/=KW.sum(1,keepdims=True)
bl=ss(1-(np.abs(X[:,2]-zc(X[:,1])))/.0035)*ss((X[:,1]-yl+.001)/.001)*ss((yr+.001-X[:,1])/.001)*onf;bl[ls[seam.ravel()]]=1
KP=np.exp(-((X[:,1:2]-yy[None])/.0016)**2);KP/=np.maximum(KP.sum(1,keepdims=True),1e-9)
for n in S:
    d0=S[n].copy()
    for sd,c_ in((~isl,0),(isl,1)):
        q=KP[sd]@d0[ls[seam[:,c_]]];S[n][sd]=d0[sd]*(1-bl[sd,None])+q*bl[sd,None]
    # both lips meet in the corners
    a_,b_=ls[seam[:,0]],ls[seam[:,1]];e_=ss(np.minimum(yy-yl,yr-yy)/.0022)[:,None];m_=(S[n][a_]+S[n][b_])/2;S[n][a_]=S[n][a_]*e_+m_*(1-e_);S[n][b_]=S[n][b_]*e_+m_*(1-e_)
names=[str(x) for x in S];D=np.stack([S[n] for n in names]);print(len(names),{n:round(float(np.abs(S[n]).max()),4) for n in names})
np.savez('face.npz',v=v2,t=t2,uv=uv2,fi=fi,D=D.astype('f'),names=names,seam=seam)
