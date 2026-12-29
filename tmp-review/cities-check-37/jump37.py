# jump37.py <film>: trees whose drawn share jumps in one frame (>0.2), people that appear or go at full strength, and picture blocks that jump far more than in the frames round them
import json,sys,subprocess,math,numpy as np,collections
o=sys.argv[1];city=sys.argv[2] if len(sys.argv)>2 else 'constantinople';J=json.load(open(o+'.json'));L=J['log'];c0=J['c0']
P=json.load(open(f'/private/tmp/colosseum-preview/public/map-cities/{city}/plan.json'))['origin'];foc=394/math.tan(math.radians(c0['f']/2))
def pos(x,z,e,i):
  la=math.radians(e[1]);back=foc/(512*2**e[2]/(40075016*math.cos(la)))*math.sin(math.radians(c0['p']));b=math.radians(c0['b']+(180*min(1,i/30) if 'turn' in o else 0))
  X=(e[0]-P[0])*111320*math.cos(math.radians(P[1]));Z=-(e[1]-P[1])*110574;dx=x-X+back*math.sin(b);dz=z-Z-back*math.cos(b);return math.hypot(dx,dz),dx*math.sin(b)-dz*math.cos(b),dx*math.cos(b)+dz*math.sin(b)
for q in L:
  if 'p' in q:q['p']=q['p'][:len(q['p'])-q['m'].get('people+++',0)]
def low(ah,e):   # degrees below the horizon of the feet: over 31 is under the picture
  la=math.radians(e[1]);return math.degrees(math.atan2(foc/(512*2**e[2]/(40075016*math.cos(la)))*math.cos(math.radians(c0['p'])),ah))
T=collections.Counter();worst=[];per=[]
for i in range(1,len(L)):
  a,b=L[i-1]['t'],L[i]['t'];n=0
  for k in set(a)|set(b):
    x,z=map(float,k.replace('shrub:','').split(','));d,ah,s=pos(x,z,L[i]['eye'],i)
    if ah<=5 or abs(s)/ah>.70:continue
    A=a.get(k,[0,0,0]);B=b.get(k,[0,0,0]);sa=A[2] if len(A)>2 else 1;sb=B[2] if len(B)>2 else 1
    if abs(sb-sa)>.2:n+=1;worst.append((round(max(A[1],B[1])*foc/d),i,k,round(sa,2),round(sb,2),round(d)))
    elif abs(sb-sa)>.005:T['blending']+=1
  if n:per.append((i,n))
  pa=np.array([q[:2] for q in L[i-1].get('p',[])] or [[1e9,1e9]]);pb=np.array([q[:2] for q in L[i].get('p',[])] or [[1e9,1e9]])
  if 'turn' in o:continue
  for nm,S,O in(('people in',L[i].get('p',[]),pa),('people out',L[i-1].get('p',[]),pb)):
    for x,z,c in S:
      d,ah,s=pos(x,z,L[i]['eye'],i)
      if c==0 and ah>5 and abs(s)/ah<.64 and low(ah,L[i]['eye'])<90-c0['p']+c0['f']/2-2 and np.min(np.hypot(O[:,0]-x,O[:,1]-z))>.6:T[nm]+=1;worst.append((round(1.7*foc/d),i,nm,0,0,round(d)))
worst.sort(reverse=True);print(o,'TREES jumping in one frame:',sum(n for _,n in per),'at',per[:12]);print('  people at once in/out:',T['people in'],T['people out'],'| tree-steps blending:',T['blending'],'| people drawn at start',len(L[0].get('p',[])));print('  largest:',worst[:6])
if 'turn' in o:sys.exit()
W,H,B=700,392,14
F=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',o+'/%03d.jpg','-vf',f'scale={W}:{H}','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W).astype(int)
D=np.array([(abs(F[i+1]-F[i])>28).reshape(H//B,B,W//B,B).mean((1,3))*100 for i in range(len(F)-1)]);out=[]
for i in range(len(D)):
  r=D[max(0,i-5):i+6];md=np.maximum(np.median(r,0),np.sort(r,0)[-3] if len(r)>2 else 0);h=(D[i]>22)&(D[i]>2.2*md+8);n=int(h.sum())
  if n>=2:ys,xs=np.nonzero(h);out.append((n,i+1,[(int(x*B*2),int(y*B*2)) for x,y in list(zip(xs,ys))[:4]]))
out.sort(reverse=True);print('  picture blocks (28 px) that jump:',sum(x[0] for x in out),'in',len(out),'frames; worst',out[:6])
