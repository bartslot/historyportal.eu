# parts by colour, hair locks, pen strokes along the hair, new hands, mouth inside -> model.bin / model.json / tex.webp
import numpy as np, json, cv2, os
CFG=json.load(open(os.environ['CHARACTER']));SP=CFG['split'];HY,HZ=SP['hands']['beyond'],SP['hands']['below']
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
FC=np.load('face.npz');d=FC;v,t,uv=d['v'].astype('f8'),d['t'],d['uv'];T=cv2.imread('tex.png')[:,:,::-1].astype('f4');Tb=cv2.medianBlur(T.astype('u1'),9).astype('f4')
H,W=T.shape[:2];N=len(v)
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def samp(c):return Tb[np.clip(((1-c[:,1])*H).astype(int),0,H-1),np.clip((c[:,0]*W).astype(int),0,W-1)]
col=np.median([samp(uv.mean(1))]+[samp((uv.mean(1)+uv[:,k])/2) for k in range(3)],0)
c=v[t].mean(1);mx=col.max(1);sat=(mx-col.min(1))/np.maximum(mx,1)
E=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]];F=np.tile(np.arange(len(t)),3);Es=np.sort(E,1);o=np.lexsort((Es[:,1],Es[:,0]));Es,F=Es[o],F[o]
same=(Es[1:]==Es[:-1]).all(1);A,B=F[:-1][same],F[1:][same]
cls=np.full(len(t),-1);zc=c[:,2]
for q in SP['rules']:
    h=cls<0
    for val,k in((sat,'sat'),(mx,'light'),(zc,'z')):
        if k in q:h&=(val>=q[k][0])&(val<q[k][1])
    cls[h]={'cloth':0,'skin':1,'hair':2,'belt':3,'leather':4}[q['part']]
cls[cls<0]=0
def comps(mask):
    m=mask[A]&mask[B];n,l=connected_components(coo_matrix((np.ones(m.sum()),(A[m],B[m])),shape=(len(t),)*2),directed=False);return l
def vote(cls,it):
    for _ in range(it):
        O=np.eye(6)[cls]*1.01;np.add.at(O,A,np.eye(6)[cls[B]]);np.add.at(O,B,np.eye(6)[cls[A]]);cls=O.argmax(1)
    return cls
cls[(np.abs(c[:,1])>HY)&(cls>1)]=1
cls=vote(cls,14)
# hair is the big brown piece on the head; the rest up there is brow, eye or lace: skin above the collar, tunic below
l=comps(cls==2);sz=np.bincount(l[cls==2],minlength=l.max()+1);big=sz.argmax();small=(cls==2)&(l!=big)
print('hair',sz[big],'other bits',np.sort(sz)[::-1][1:8]);cls[small]=np.where(zc[small]>SP['collar'],1,0)
for k in range(5):  # specks take the class around them
    l=comps(cls==k);sz=np.bincount(l,minlength=l.max()+1);sp=(cls==k)&(sz[l]<60)
    if sp.any():
        O=np.zeros((len(t),6));
        for a,b in((A,B),(B,A)):
            m=~sp[b];np.add.at(O,a[m],np.eye(6)[cls[b[m]]])
        for _ in range(12):
            P=O.copy()
            for a,b in((A,B),(B,A)):np.add.at(P,a,.2*O[b])
            O=P/np.maximum(P.sum(1,keepdims=True),1e-9)
        cls[sp]=O[sp].argmax(1)
print('classes',np.bincount(cls,minlength=6))
col3=(cls==2)&(zc<SP['hair_ends'])&(c[:,0]>.0);cls[col3]=0
vz=np.clip((zc-.246)/.054,0,1);lc=SP['lacing']&(np.abs(c[:,1])<.022)&(zc<.300)&(zc>.240)&(c[:,0]>.0);cls[lc]=np.where((c[lc,1]>.0012-.0107*vz[lc])&(c[lc,1]<.0012+.0108*vz[lc])&(zc[lc]>.2465),1,0)
if SP.get('front_lock'):                               # a lock that stands off the forehead is laid closer to it
    q=SP['front_lock'];k=np.clip((v[:,2]-q['above'])/.012,0,1)*(1-q['keep']);v=v.copy();v[:,0]-=np.maximum(v[:,0]-q['from'],0)*k
if SP.get('sideburn'):                                 # the hair before the ear ends in a point instead of a block
    q=np.array(SP['sideburn']);c_=v[t].mean(1);sbn=((cls==2)&(c_[:,0]>q[0][0])&(c_[:,0]<q[1][0]+.004)&(np.abs(c_[:,1])<.042)&(c_[:,2]>q[0][1]-.008)&(c_[:,2]<np.interp(c_[:,0],q[:,0],q[:,1])));cls[sbn]=1
if 'height' in (CFG['face'].get('ear') or {}):         # bits of hair before the ear are cheek, bits of skin behind it are hair
    q=CFG['face']['ear'];c_=v[t].mean(1);y_=np.abs(c_[:,1]);h_=q['height'];cls[(cls==2)&(c_[:,0]>q['x']-.1*h_)&(np.abs(c_[:,2]-q['z']+.12*h_)<.42*h_)&(y_<q['y']+.25*h_)]=1;cls[(cls==1)&(c_[:,0]<q['x']-.3*h_)&(c_[:,2]>q['z']-.4*h_)&(c_[:,2]<q['z']+h_)&(y_>.03)]=2
rag=(cls==2)&(zc<.3385-.35*np.maximum(.012-c[:,0],0))&(c[:,0]>-.012);from scipy.spatial import cKDTree as KT_
lum_=col.mean(1);oth=(cls<2)&(zc>.29)&(zc<.37);ni_=np.where(oth&~rag&(lum_>150))[0];ni_=ni_[KT_(c[ni_]).query(c[rag])[1]];cls[rag]=cls[ni_];uv=uv.copy();uv[rag]=uv[ni_];print('collar',rag.sum())
# Tripo raised the drawn outline into a rim: relax cloth and hands (Taubin, keeps the volume)
def relax(sel,it):
    global v
    vs=np.zeros(N,bool);vs[t[sel].ravel()]=1;ot=np.zeros(N,bool);ot[t[~sel].ravel()]=1;vs&=~ot
    ee=np.unique(Es,axis=0);M=coo_matrix((np.ones(2*len(ee)),(np.r_[ee[:,0],ee[:,1]],np.r_[ee[:,1],ee[:,0]])),shape=(N,N)).tocsr();dg=np.asarray(M.sum(1)).ravel()[:,None]
    for _ in range(it):
        for lam in(.6,-.62):
            q=v+lam*((M@v)/np.maximum(dg,1)-v);v=np.where(vs[:,None],q,v)
if SP.get('sideburn'):                                 # what was hair there lies flat on the cheek
    ee=np.unique(Es,axis=0);M=coo_matrix((np.ones(2*len(ee)),(np.r_[ee[:,0],ee[:,1]],np.r_[ee[:,1],ee[:,0]])),shape=(N,N)).tocsr();dg=np.asarray(M.sum(1)).ravel()[:,None]
    sk=np.zeros(N,bool);sk[t[cls==1].ravel()]=1;sk[t[cls!=1].ravel()]=0;wb=np.zeros(N);wb[t[sbn].ravel()]=1
    for _ in range(6):wb=np.maximum(wb,.85*(M@wb)/dg[:,0])
    wb=(np.clip(wb*2.2,0,1)*sk)[:,None]
    for _ in range(60):v=v+.7*wb*((M@v)/np.maximum(dg,1)-v)
if SP.get('temple'):                                   # skin that flares out beside the eye, under the hair, is laid flat
    sk=np.zeros(N,bool);sk[t[cls==1].ravel()]=1;q=SP['temple'];y_=np.abs(v[:,1]);k=ss((.024-v[:,0])/.006)*ss((v[:,2]-.402)/.006)*ss((.432-v[:,2])/.006)*sk;v=v.copy();v[:,1]-=np.sign(v[:,1])*np.maximum(y_-q,0)*.85*k
if SP.get('hair_fuller'):                              # more hair at the sides and at the back, as far as it stands off the head
    hh=np.zeros(N,bool);hh[t[cls==2].ravel()]=1;hh[t[cls!=2].ravel()]=0;q=SP['hair_fuller'];k=ss((np.abs(v[:,1])-.038)/.022)*ss((v[:,2]-.345)/.03)*ss((.468-v[:,2])/.03);b_=ss((-.030-v[:,0])/.03)*ss((.450-v[:,2])/.035);v=v.copy();v[hh,1]+=(np.sign(v[:,1])*k*q['sides'])[hh];v[hh,0]-=(b_*q['back'])[hh]
relax(cls==0,40)
eA=Es[1:][same];be=eA[(cls[A]!=cls[B])&((cls[A]==2)|(cls[B]==2)|((np.minimum(cls[A],cls[B])==0)&(np.maximum(cls[A],cls[B])==1)&(v[eA[:,0],2]>.30)))]
bs=np.zeros(N,bool);bs[be.ravel()]=1;v0=v.copy();M_=coo_matrix((np.ones(2*len(be)),(np.r_[be[:,0],be[:,1]],np.r_[be[:,1],be[:,0]])),shape=(N,N)).tocsr();g_=np.asarray(M_.sum(1)).ravel()
for _ in range(14):
    for lam in(.6,-.5):q=v+lam*((M_@v)/np.maximum(g_,1)[:,None]-v);v=np.where((bs&(g_>1))[:,None],q,v)
dv=v-v0;eu=np.unique(Es,axis=0);M_=coo_matrix((np.ones(2*len(eu)),(np.r_[eu[:,0],eu[:,1]],np.r_[eu[:,1],eu[:,0]])),shape=(N,N)).tocsr();g_=np.asarray(M_.sum(1)).ravel()[:,None];d0=dv.copy()
for _ in range(10):dv=np.where(bs[:,None],d0,.9*(M_@dv)/np.maximum(g_,1))
sm_=FC['seam'].ravel();dv[sm_]=0;v=v0+dv;print('edge moved',np.abs(dv).max())
# hair graph
hf=cls==2;hv=np.zeros(N,bool);hv[t[hf].ravel()]=1;sv=np.zeros(N,bool);sv[t[~hf].ravel()]=1
e=np.unique(Es,axis=0);L=np.linalg.norm(v[e[:,0]]-v[e[:,1]],axis=1);m=hv[e].all(1)
G=coo_matrix((L[m],(e[m,0],e[m,1])),shape=(N,N)).tocsr()
hz=v[hv];print('hair box',hz.min(0),hz.max(0))
# crown: hair near the parting on top
top=np.where(hv&(v[:,2]>hz[:,2].max()-.035))[0]
g,pred,_=dijkstra(G,directed=False,indices=top,min_only=True,return_predecessors=True)
g[~hv]=np.inf;ok=np.isfinite(g);print('unreached',(hv&~ok).sum(),'max',g[ok].max())
edge=np.where(hv&sv&(v[:,2]>SP.get('loose_below',.385)))[0];ge=dijkstra(G,directed=False,indices=edge,min_only=True)
# lock tips = far points, spread out
cand=np.where(ok&(v[:,2]<hz[:,2].max()-.06))[0];cand=cand[np.argsort(-(g[cand]+ .0))]
nb=[None]*0;tips=[]
adj=G.tocsr()
ismax=np.ones(N,bool);
for a,b in((e[m,0],e[m,1]),(e[m,1],e[m,0])):ismax[a[g[a]<g[b]]]=False
cand=[i for i in cand if ismax[i] and g[i]>.07]
for i in cand:
    if all(np.linalg.norm(v[i]-v[j])>.016 for j in tips):tips.append(i)
print('tips',len(tips))
J=5;chains=[];paths=[]
for i in tips:
    p=[i]
    while pred[p[-1]]>=0:p.append(pred[p[-1]])
    P=v[p[::-1]];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    qf=np.linspace(0,s[-1],24);paths.append(np.stack([np.interp(qf,s,P[:,k]) for k in range(3)],1))
    s0=max(.03,s[-1]-.13);q=np.linspace(s0,s[-1],J);C=np.stack([np.interp(q,s,P[:,k]) for k in range(3)],1)
    chains.append(C)
chains=np.array(chains);paths=np.array(paths)
for _ in range(3):paths[:,1:-1]=.5*paths[:,1:-1]+.25*(paths[:,2:]+paths[:,:-2])
print('chains',chains.shape)
D2=np.stack([dijkstra(G,directed=False,indices=np.array([i]),min_only=True) for i in tips],1)
hd=np.where(hv)[0]
dl=np.linalg.norm(v[hd][:,None,None]-(lambda A,B,q:A[None]+(B-A)[None]*q[...,None])(chains[:,:-1],chains[:,1:],np.clip(((v[hd][:,None,None]-chains[:,:-1][None])*(chains[:,1:]-chains[:,:-1])[None]).sum(-1)/((chains[:,1:]-chains[:,:-1])**2).sum(-1)[None],0,1)),axis=-1).min(-1)
q2=np.sort(dl,1);border=np.full(N,1.);border[hd]=np.where(g[hd]>.085,(q2[:,1]-q2[:,0]),1.)
# strands: where a point lies across its lock (-1..1) and along it (0..1)
Q=v[hd];A_,B_=paths[:,:-1],paths[:,1:];dv_=B_-A_;tt=np.clip(((Q[:,None,None]-A_[None])*dv_[None]).sum(-1)/((dv_**2).sum(-1)[None]+1e-12),0,1);dd_=np.linalg.norm(Q[:,None,None]-(A_[None]+dv_[None]*tt[...,None]),axis=-1)
lk=dl.argmin(1);ds=dd_[np.arange(len(Q)),lk];sg_=ds.argmin(1);ta=tt[np.arange(len(Q)),lk,sg_];T_=dv_[lk,sg_];T_/=np.linalg.norm(T_,axis=1)[:,None]+1e-12
pp=A_[lk,sg_]+dv_[lk,sg_]*ta[:,None];O_=pp-np.array([-.02,0,.385]);O_-=T_*(O_*T_).sum(1)[:,None];O_/=np.linalg.norm(O_,axis=1)[:,None]+1e-9;Bn=np.cross(T_,O_);off=((Q-pp)*Bn).sum(1);al=(sg_+ta)/23
# pen strokes that follow the hair: they run along the bottom of the grooves between the locks, so they can only go where the shape goes
from scipy.sparse import csr_matrix
loc_=-np.ones(N,int);loc_[hd]=np.arange(len(hd));he=e[hv[e[:,0]]&hv[e[:,1]]];a_,b_=loc_[he[:,0]],loc_[he[:,1]];nh=len(hd)
W=csr_matrix((np.ones(2*len(a_)),(np.r_[a_,b_],np.r_[b_,a_])),shape=(nh,nh));dg=np.maximum(np.asarray(W.sum(1)).ravel(),1)
fn_=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);vn_=np.zeros((N,3));[np.add.at(vn_,t[:,k],fn_) for k in range(3)];Nh=vn_[hd];Nh/=np.linalg.norm(Nh,axis=1)[:,None]+1e-15;Tt=T_.copy()
# which way the hair runs is read off its own shape: a lock is a ridge, bent across and straight along
S_=Q.copy()                                          # how deep a point lies in the groove between two locks
for _ in range(22):S_=.3*S_+.7*(W@S_)/dg[:,None]
cav_=((S_-Q)*Nh).sum(1)
for _ in range(2):cav_=.5*cav_+.5*(W@cav_)/dg
Ns=Nh.copy()
for _ in range(3):Ns=.5*Ns+.5*(W@Ns)/dg[:,None]
Ns/=np.linalg.norm(Ns,axis=1)[:,None]+1e-12;ed_=Q[b_]-Q[a_];el_=np.linalg.norm(ed_,axis=1)+1e-9;ed_/=el_[:,None];kp=((Ns[b_]-Ns[a_])*ed_).sum(1)/el_
Kt=np.zeros((nh,3,3));o3=(ed_[:,:,None]*ed_[:,None])*kp[:,None,None];np.add.at(Kt,a_,o3);np.add.at(Kt,b_,o3);Kt/=dg[:,None,None]
sm=lambda X,n:[X:=.4*X+.6*(W@X.reshape(nh,-1)).reshape(X.shape)/dg.reshape(-1,*[1]*(X.ndim-1)) for _ in range(n)][-1]
Kt=sm(Kt,3);X1=np.cross(Ns,T_);X1/=np.linalg.norm(X1,axis=1)[:,None]+1e-9;X2=np.cross(Ns,X1)
ka=np.einsum('ni,nij,nj->n',X1,Kt,X1);kb=np.einsum('ni,nij,nj->n',X1,Kt,X2);kc=np.einsum('ni,nij,nj->n',X2,Kt,X2);th=.5*np.arctan2(2*kb,ka-kc);h_=np.sqrt(((ka-kc)/2)**2+kb**2);m_=(ka+kc)/2
al_=np.where(np.abs(m_+h_)>=np.abs(m_-h_),th+np.pi/2,th);run=X1*np.cos(al_)[:,None]+X2*np.sin(al_)[:,None];cf=np.clip(np.abs(np.abs(m_+h_)-np.abs(m_-h_))/40,0,1)
St=(run[:,:,None]*run[:,None])*cf[:,None,None]+(T_[:,:,None]*T_[:,None])*.05;St=sm(St,10);_,ev_=np.linalg.eigh(St);Tt=ev_[:,:,2];Tt-=Ns*(Tt*Ns).sum(1)[:,None];Tt/=np.linalg.norm(Tt,axis=1)[:,None]+1e-9
Xa=np.cross(Ns,Tt)                                   # across the lock
for _ in range(11):cav_=.5*cav_+.5*(W@cav_)/dg
dc=(cav_[b_]-cav_[a_])*1000/el_;gr=np.zeros((nh,3));np.add.at(gr,a_,ed_*dc[:,None]);np.add.at(gr,b_,ed_*dc[:,None]);gr*=2/dg[:,None]
gr=Xa*(gr*Xa).sum(1)[:,None];gr=sm(gr,5)*.01        # points to the groove from both sides, nothing at its bottom
from scipy.spatial import cKDTree
border[~hv]=np.minimum(1,cKDTree(v[hd]).query(v[~hv])[0])
print('groove',np.round(np.percentile(cav_,[5,25,50,75,90,97])*1000,2))
kt_=cKDTree(v);vh_=Nh;oc_=np.mean([kt_.query(v[hd]+vh_*r_)[0]<.5*r_ for r_ in(.007,.011,.016,.023)],0)      # how deep a spot lies under other hair
m_=coo_matrix((np.ones(2*len(eu)),(np.r_[eu[:,0],eu[:,1]],np.r_[eu[:,1],eu[:,0]])),shape=(N,N)).tocsr()[hd][:,hd];g_=np.maximum(np.asarray(m_.sum(1)).ravel(),1)
for _ in range(12):oc_=.4*oc_+.6*(m_@oc_)/g_
print('under other hair',np.percentile(oc_,[25,50,75,90,97]).round(2))
strand=np.zeros((N,3));strand[hd]=gr;border[hd]=cav_*1000+1.7*ss((oc_-.45)/.4)
# skin each hair vertex to the four nearest lock segments; roots and the skin edge stay put
idx=np.zeros((N,4),int);w=np.zeros((N,4));hid=np.where(hv)[0];P=v[hid]
S=chains[:,:-1].reshape(-1,3);D=(chains[:,1:]-chains[:,:-1]).reshape(-1,3)
u=np.clip(((P[:,None]-S)*D).sum(2)/(D**2).sum(1),0,1);dist=np.linalg.norm(P[:,None]-(S+u[...,None]*D),axis=2)
near=np.argsort(dist,1)[:,:4];dd=np.take_along_axis(dist,near,1);ww=1/(dd+.004)**3;ww/=ww.sum(1,keepdims=True)
gg=np.where(np.isfinite(g[hid]),g[hid],0);free=ss((gg-.035)/.09)*ss(ge[hid]/.012+.0)
idx[hid]=near;w[hid]=ww*free[:,None]
# smooth weights over the surface so locks do not tear
nsg=len(S);Wm=np.zeros((len(hid),nsg),'f4');np.put_along_axis(Wm,near,(ww*free[:,None]).astype('f4'),1)
inv=-np.ones(N,int);inv[hid]=np.arange(len(hid));a,b=inv[e[m,0]],inv[e[m,1]];deg=np.bincount(np.r_[a,b],minlength=len(hid))
M=coo_matrix((np.ones(2*len(a)),(np.r_[a,b],np.r_[b,a])),shape=(len(hid),)*2).tocsr()
pin=ge[hid]<1e-6
for _ in range(12):
    Wm=.5*Wm+.5*(M@Wm)/np.maximum(deg,1)[:,None];Wm[pin]=0
near=np.argsort(-Wm,1)[:,:4];ww=np.take_along_axis(Wm,near,1);tot=Wm.sum(1);ww=ww/np.maximum(ww.sum(1),1e-9)[:,None]*tot[:,None]
idx[hid]=near;w[hid]=ww
fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);vn=np.zeros((N,3));[np.add.at(vn,t[:,k],fn) for k in range(3)];vn/=np.maximum(np.linalg.norm(vn,axis=1),1e-12)[:,None]
# new hands instead of the grown-together ones, and the inside of the mouth
HN=np.load('hand.npz');kp=~((cls==1)&(np.abs(c[:,1])>HY)&(zc<HZ));t,uv,cls=t[kp],uv[kp],cls[kp]
ed=np.sort(np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],1);ue,cn=np.unique(ed,axis=0,return_counts=True);be=ue[cn==1];be=be[(np.abs(v[be,1])>HY).all(1)&(v[be,2]<HZ).all(1)]
def lap(E_,it,sel):
    global v
    M_=coo_matrix((np.ones(2*len(E_)),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),shape=(N,N)).tocsr();g_=np.asarray(M_.sum(1)).ravel();on=(g_>0)&sel
    for _ in range(it):v=np.where(on[:,None],.5*v+.5*(M_@v)/np.maximum(g_,1)[:,None],v)
bs=np.zeros(N,bool);bs[be.ravel()]=1;lap(be,25,bs)
from scipy.spatial import cKDTree
dn=cKDTree(v[bs]).query(v)[0];ring=(dn<.006)&~bs;lap(ue,12,ring);print('cuff edge',bs.sum(),ring.sum())
base=len(v);seam=FC['seam'];R=5;ns=len(seam)
u0,l0=v[seam[:,0]],v[seam[:,1]];k=np.linspace(0,1,R);cav=[];cvn=[];ct=[]
for r in range(R):cav.append(u0*(1-k[r])+l0*k[r]-np.array([1,0,0])*(.0006+.004*np.sin(np.pi*k[r])))
cav=np.concatenate(cav);cvn=np.tile([[1.,0,0]],(len(cav),1))
for r in range(R-1):
    for i in range(ns-1):
        a0,b0=base+r*ns+i,base+(r+1)*ns+i;ct+=[[a0,b0,a0+1],[a0+1,b0,b0+1]]
hv0,ht=HN['v'],HN['t'];hR=hv0*[1,-1,1];hn=np.zeros_like(hv0);q=np.cross(hv0[ht[:,1]]-hv0[ht[:,0]],hv0[ht[:,2]]-hv0[ht[:,0]]);[np.add.at(hn,ht[:,k_],q) for k_ in range(3)];hn/=np.maximum(np.linalg.norm(hn,axis=1),1e-12)[:,None]
b1=base+len(cav);b2=b1+len(hv0)
# a neck under the hair, so the hair can lift off it. It takes over the skin where Tripo's neck stops at the hair:
# same width, same surface, so no edge shows
nz,na=np.linspace(.322,.402,21),64;ang=np.arange(na)*2*np.pi/na;rad=lambda p:np.hypot(p[:,0]+.02,p[:,1]);th_=lambda p:np.arctan2(p[:,1],p[:,0]+.02)
si=np.unique(t[cls==1]);hi_=np.unique(t[cls==2]);ci=np.unique(t[cls==0]);rim=np.intersect1d(si,hi_);rim=rim[v[rim,2]<.385];dr=cKDTree(v[rim]).query(v[si])[0]
inn=v[si[dr>.009]];ins=v[np.r_[ci,hi_]];nr=np.zeros((len(nz),na));back=np.interp(nz,[.322,.34,.37,.402],[.036,.032,.031,.030])*CFG["sculpt"].get("neck_width",1)
near=lambda p,z_,a_,da,dz=.004:(np.abs(p[:,2]-z_)<dz)&(np.abs((th_(p)-a_+np.pi)%(2*np.pi)-np.pi)<da)
for i_,z_ in enumerate(nz):
    kn=[(np.pi,back[i_])]
    for a_ in ang:
        q_=near(inn,z_,a_,.09)
        if q_.any() and z_<.366:kn.append((a_,np.median(rad(inn[q_]))))
    kn=np.array(sorted(kn));nr[i_]=np.interp(ang,kn[:,0],kn[:,1],period=2*np.pi) if z_<.366 else back[i_]
for _ in range(6):
    nr=.5*nr+.25*(np.roll(nr,1,1)+np.roll(nr,-1,1));nr[1:-1]=.5*nr[1:-1]+.25*(nr[2:]+nr[:-2])
for i_,z_ in enumerate(nz):
    for k_,a_ in enumerate(ang):
        q_=near(ins,z_,a_,.07) if z_>.338 else near(ins,z_,a_,.17,.007)
        if q_.any():nr[i_,k_]=min(nr[i_,k_],max(.024 if z_>.338 else .012,rad(ins[q_]).min()-(.0008 if z_>.338 else .0025)))
from scipy.interpolate import RegularGridInterpolator
NR=RegularGridInterpolator((nz,np.r_[ang,2*np.pi]),np.c_[nr,nr[:,:1]],bounds_error=False,fill_value=None)
sv=v[si];aw=ss((.020-dr)/.014)*ss((.368-sv[:,2])/.010)*ss((sv[:,2]-.318)/.006);r0=rad(sv);r1=NR(np.c_[np.clip(sv[:,2],nz[0],nz[-1]),th_(sv)%(2*np.pi)])+.0003
zw=ss((.372-sv[:,2])/.010)*ss((sv[:,2]-.318)/.006)*ss((.022-sv[:,0])/.010);q_=np.clip(r1-r0,-.016,.0015)*aw;q_=np.where(r1-r0-q_>0,q_+(r1-r0-q_)*zw*(r1-r0<.012),q_);aw=np.maximum(aw,zw*ss(1.5-np.abs(r1-r0-q_)/.004));ur=np.c_[np.cos(th_(sv)),np.sin(th_(sv)),0*r0];v=v.copy();v[si]=sv+ur*q_[:,None];vn=vn.copy();vn[si]=vn[si]*(1-aw[:,None])+ur*aw[:,None];vn[si]/=np.linalg.norm(vn[si],axis=1)[:,None]
nk=np.zeros(N,bool);nk[si]=1;nw=np.zeros(N);nw[si]=np.maximum(ss((.366-sv[:,2])/.012)*ss((sv[:,2]-.316)/.01),ss((sv[:,2]-.366)/.008)*ss((.43-sv[:,2])/.008)*ss((np.abs(sv[:,1])-.021)/.006)*ss((sv[:,0]-.004)/.006));Mn=coo_matrix((np.ones(2*len(eu)),(np.r_[eu[:,0],eu[:,1]],np.r_[eu[:,1],eu[:,0]])),shape=(N,N)).tocsr().multiply(nk[None]).tocsr();gn=np.maximum(np.asarray(Mn.sum(1)).ravel(),1)
for _ in range(70):                                      # one calm wash over the joined neck
    q0=vn*(1-.7*nw[:,None])+.7*nw[:,None]*(Mn@vn)/gn[:,None];vn=q0/np.maximum(np.linalg.norm(q0,axis=1),1e-9)[:,None]
vn[si]=vn[si]*(1-aw[:,None])+ur*aw[:,None];vn[si]/=np.linalg.norm(vn[si],axis=1)[:,None]
print('neck joined',int((aw>.5).sum()),'moved at most',round(float(np.abs(q_).max()),4))
nv=np.stack([-.02+nr*np.cos(ang),nr*np.sin(ang),np.repeat(nz[:,None],na,1)],-1).reshape(-1,3);nn=np.stack([np.cos(ang),np.sin(ang),0*ang],1);nn=np.tile(nn,(len(nz),1))
q0=(np.arange(len(nz)-1)[:,None]*na+np.arange(na)).ravel();q1=(np.arange(len(nz)-1)[:,None]*na+(np.arange(na)+1)%na).ravel();ntk=np.r_[np.c_[q0,q1,q1+na],np.c_[q0,q1+na,q0+na]]
# ears: Tripo's are half hair. They are pressed flat and a well formed pair (MakeHuman, CC0) takes their place
ER=CFG['face'].get('ear') or {};ev=np.zeros((0,3));en=ev;et_=np.zeros((0,3),int)
if 'height' in ER:
    h_=ER['height'];o_=np.hypot((v[:,0]-ER['x']+.001)/(h_*.46),(v[:,2]-ER['z'])/(h_*.58));m_=np.zeros(N,bool);m_[np.r_[si,hi_]]=1;flat=ER['y']-.004+.16*(v[:,0]-ER['x']);y_=np.abs(v[:,1])
    sk_=np.isin(np.arange(N),si);m_&=(y_>flat)&(y_<ER['y']+.45*h_)&(o_<1.5);k_=ss((1.5-o_)/.35)*m_*np.where(sk_,1,o_<1.05);v=v.copy();v[:,1]-=np.sign(v[:,1])*(y_-flat)*k_;print('old ear pressed flat',int((k_>.5).sum()))
    Q=np.load('ear.npz');q=Q['v']*h_*[ER.get('wide',1),1,1];fl=np.radians(ER.get('flare',20));hx=.30*h_*ER.get('wide',1);x_=q[:,0]-hx;q=np.stack([hx+x_*np.cos(fl)+q[:,1]*np.sin(fl),q[:,1]*np.cos(fl)-x_*np.sin(fl),q[:,2]],1)+[ER['x'],ER['y'],ER['z']];rm_=Q['rim']**2;q[:,1]=q[:,1]*(1-rm_)+rm_*(ER['y']-.008)
    et_=Q['t'];en=np.zeros_like(q);g_=np.cross(q[et_[:,1]]-q[et_[:,0]],q[et_[:,2]]-q[et_[:,0]]);[np.add.at(en,et_[:,k_],g_) for k_ in range(3)];en/=np.maximum(np.linalg.norm(en,axis=1),1e-12)[:,None]
    ev=np.r_[q,q*[1,-1,1]];en=np.r_[en,en*[1,-1,1]];et_=np.r_[et_,et_[:,::-1]+len(q)]
# two loose eyeballs behind the lids; the skin round the opening is laid over the ball
E=CFG['face']['eye'];EB=np.load('eyeball.npz');Rb=E['radius'];zone=np.zeros(N);ec=[]
for s_ in(1,-1):
    u_,z_=v[:,1]*s_-E['y'],v[:,2]-E['z'];el=np.hypot(u_/E['half'],z_/.0062);face_=np.isin(np.arange(N),si)&(v[:,0]>.01)
    # first a calm surface where Tripo modelled an eye, then the lids on the ball
    fit_=face_&(el>1.15)&(el<2.1)&(u_>-.0125);B_=lambda a,b:np.stack([a*0+1,a,b,a*a,a*b,b*b,a**3,b**3],1);co=np.linalg.lstsq(B_(u_[fit_]*100,z_[fit_]*100),v[fit_,0],rcond=None)[0]
    calm=face_&(el<1.5);xf=B_(u_[calm]*100,z_[calm]*100)@co;v=v.copy();q=ss((1.5-el[calm])/.45);dx=(xf-v[calm,0])*q;v[calm,0]+=dx
    on=face_&(el<1.9);rim_=on&(el>.8)&(el<1.1);cx=np.percentile(v[rim_,0]-np.sqrt(np.maximum(Rb**2-u_[rim_]**2-z_[rim_]**2,0)),E.get('seat',50))-E.get('deep',.0006);ce=np.array([cx,E['y']*s_,E['z']]);ec.append(ce)
    print('calm',np.abs(dx).max().round(4),end=' ');dv=v-ce;dl=np.linalg.norm(dv,axis=1);ww=np.where(on,ss((1.9-el)/.8),0);lid_=Rb+.0005;out_=np.where(on,np.maximum(dl,lid_),dl);nl=np.where(on,np.maximum(out_+np.clip(lid_-out_,-.007,0)*ww,lid_),dl)
    v=ce+dv/dl[:,None]*nl[:,None];vn=vn*(1-.8*ww[:,None])+.8*ww[:,None]*dv/dl[:,None];zone=np.maximum(zone,ww);print('eye',s_,'centre',ce.round(4),'lids moved at most',round(float(np.abs(nl-dl).max()),4))
vn/=np.maximum(np.linalg.norm(vn,axis=1),1e-9)[:,None];FD=FC['D']*(1-zone[FC['fi']])[None,:,None] if len(FC['fi'])<=N else FC['D']
bv=np.concatenate([EB['v']*Rb+c_ for c_ in ec]);bn_=np.concatenate([EB['v']]*2);bt=np.r_[EB['t'],EB['t']+len(EB['v'])]
v=np.r_[v,cav,hv0,hR,bv,nv,ev];vn=np.r_[vn,cvn,hn,hn*[1,-1,1],bn_,nn,en];b5=len(v)-len(ev);b3=b5-len(nv);b4=b3-len(bv);n2=len(v)-N
nt=np.r_[np.array(ct),ht+b1,ht[:,::-1]+b2,bt+b4,et_+b5,ntk+b3];ncl=np.r_[np.full(len(ct),6),np.full(2*len(ht),5),np.full(len(bt),7),np.full(len(et_),1),np.full(len(ntk),1)]
t=np.r_[t,nt];cls=np.r_[cls,ncl];uv=np.r_[uv,np.full((len(nt),3,2),.0)];ct_=(cls==1)&(np.abs(v[t].mean(1)[:,2]-.345)<.02);uv[-len(ntk)-len(et_):]=uv[np.where(ct_)[0][0]].mean(0)
idx=np.r_[idx,np.zeros((n2,4),int)];w=np.r_[w,np.zeros((n2,4))];border=np.r_[border,np.ones(n2)];border[b5:]=9;ce_=np.unique(t[:len(t)-len(nt)][cls[:len(t)-len(nt)]==0]);rb_=np.intersect1d(ce_,np.unique(t[:len(t)-len(nt)][cls[:len(t)-len(nt)]==1]));rb_=rb_[(v[rb_,2]>.262)&(np.abs(v[rb_,1])<.09)];border[ce_]=np.minimum(1,cKDTree(v[rb_]).query(v[ce_])[0])*(1 if len(rb_) else 9);      # for cloth: the way to the neckline
border[base:b1]=np.repeat(k,ns);strand=np.r_[strand,np.zeros((n2,3))]
fi0,Dm=FC['fi'],FD;loc=-np.ones(len(v),int);loc[fi0]=np.arange(len(fi0));mu,ml=Dm[:,loc[seam[:,0]]],Dm[:,loc[seam[:,1]]]
Dm=np.concatenate([Dm]+[mu*(1-x)+ml*x for x in k],1);loc[base:b1]=len(fi0)+np.arange(b1-base)
# unindex by (vertex, uv, class)
key=np.c_[t.ravel(),np.round(uv.reshape(-1,2)*8192).astype(int),np.repeat(cls,3)];_,fi,ii=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=t.ravel()[fi]
pos=v[vi].astype('<f4');out=dict(n=len(fi),tris=len(t),chains=np.round(chains,5).tolist(),J=J)
bufs=[('position',pos),('normal',vn[vi].astype('<f4')),('uv',uv.reshape(-1,2)[fi].astype('<f4')),('cls',np.repeat(cls,3)[fi].astype('u1')),('skin',idx[vi].astype('<u2')),('weight',np.round(w[vi]*65535).astype('<u2')),('border',border[vi].astype('<f4')),('strand',strand[vi].astype('<f4')),('index',ii.reshape(-1).astype('<u4'))]
ml_=loc[vi];act=np.abs(Dm).max((0,2))>2e-5;mm=np.where((ml_>=0)&act[np.maximum(ml_,0)])[0];sc=float(np.abs(Dm).max()/32767)
bufs+=[('mid',mm.astype('<u4')),('morph',np.round(Dm[:,ml_[mm]]/sc).astype('<i2'))];out['shapes']=[str(x) for x in FC['names']];out['mscale']=sc
cvv=np.where(np.isin(vi,np.arange(base,b1)))[0];rr=(vi[cvv]-base);u2=np.full(b1-base,-1);u2[rr]=cvv;out['cav']=dict(rows=R,n=ns);bufs+=[('cavi',u2.astype('<u4'))]
ftri=np.isin(ii.reshape(-1,3),mm).any(1);out['ftri']=int(ftri.sum());ix=ii.reshape(-1,3);ix=np.r_[ix[ftri],ix[~ftri]];bufs=[b if b[0]!='index' else ('index',ix.ravel().astype('<u4')) for b in bufs]
gid=np.unique(vi,return_inverse=True)[1];bufs+=[('weld',vi.astype('<u4'))]
print('morph verts',len(mm),'tris',int(ftri.sum()))
blob=b'';out['at']={}
for n,a in bufs:
    blob+=b'\0'*(-len(blob)%4);out['at'][n]=[len(blob),int(a.size)];blob+=a.tobytes()
open('model.bin','wb').write(blob);out.update(name=CFG['name'],paint=CFG['paint'],face=CFG['face'],views=CFG['views'],eyes=dict(c=np.round(ec,5).tolist(),r=Rb),lacing=SP['lacing'],bytes=len(blob));json.dump(out,open('model.json','w'));print(out['n'],len(blob)/1e6)
import os
cv2.imwrite('tex.webp',T[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,88]);print(os.path.getsize('tex.webp')/1e6)
