"""A camera tried in two seconds, before any town is built round it: walls, roofs, trees and squares of plan.json as plain boxes on flat ground.

    python3 scripts/city/sky.py <city> <out.jpg> "name|lng,lat,height,bearing,pitch,fov" ...
"""
import json, math, os, sys
from PIL import Image,ImageDraw
city,out,specs=sys.argv[1],sys.argv[2],sys.argv[3:]
P=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'map-cities', city, 'plan.json')))
W,H=900,530
def ring(g):
    if isinstance(g,dict): c=g['coordinates']; return [c[0]] if g['type']=='Polygon' else [q[0] for q in c]
    return [g]
def boxes(m):
    lng,lat=m['center'];B=math.radians(m.get('bearing') or 0);kx=111195*math.cos(math.radians(lat));o=[]
    ps=[]
    for p in m['parts']:                                  # a wall: a box to every stretch of it
        if p['t']!='wall': ps.append(p);continue
        for (a0,b0),(a1,b1) in zip(p['pts'],p['pts'][1:]): ps.append(dict(t='box',a=(a0+a1)/2,b=(b0+b1)/2,la=math.hypot(a1-a0,b1-b0),lb=p.get('w',3),turn=math.degrees(math.atan2(b1-b0,a1-a0)),y1=p['h']))
    for p in ps:
        a,b=p.get('a',0),p.get('b',0)
        if p['t']=='box': la,lb=p['la'],p.get('lb',p['la'])
        elif p['t']=='turned': la=lb=2*max(q[0] for q in p['p'])
        elif p['t'] in('cyl','cone','iwan','dome'): la=lb=2*(p.get('r') or p.get('la',6)/2 or 3)
        else: continue
        y0=p.get('y0',0);y1=p.get('y1',y0+p.get('h',6))+p.get('rise',0)*.6
        if p['t']=='turned': y1=y0+max(q[1] for q in p['p'])
        t=math.radians(p.get('turn',0));q=[]
        for i,j in((-1,-1),(1,-1),(1,1),(-1,1)):
            x,y=i*la/2,j*lb/2; x,y=x*math.cos(t)-y*math.sin(t)+a,x*math.sin(t)+y*math.cos(t)+b
            q.append((lng+(math.sin(B)*x+math.cos(B)*y)/kx,lat+(math.cos(B)*x-math.sin(B)*y)/111195))
        o.append((q,y0,y1,m.get('c','#eed')))
    return o
S=[]
for l in P['lots']: S.append((l['polygon'],0,l.get('height') or l['floors']*3.3+2.2,'#e08a5a' if l.get('floors') else '#ddd'))
for m in P['landmarks']:
    if m.get('parts'): S+=boxes(m)
for t in P['trees']:
    r=1.6/75000; S.append(([(t['lng']-r,t['lat']-r),(t['lng']+r,t['lat']-r),(t['lng']+r,t['lat']+r),(t['lng']-r,t['lat']+r)],1.5,t.get('height') or t.get('h') or 7,'#7fae5f'))
G=[]
for k,c in(('squares','#e9dcc0'),('carriageway','#d8ccb8'),('gardens','#bcd49a')):
    v=P.get(k)
    for g in ([v] if isinstance(v,dict) and v.get('type')!='FeatureCollection' else (v or {}).get('features',[]) if isinstance(v,dict) else v or []):
        g=g.get('geometry',g) if isinstance(g,dict) else g
        try: G+=[(r,c) for r in ring(g)]
        except Exception: pass
im=Image.new('RGB',(W*2,H*((len(specs)+1)//2)))
for i,s in enumerate(specs):
    n,a=s.split('|');lng,lat,h,b,p,f=map(float,a.split(','))
    kx=111195*math.cos(math.radians(lat));b=math.radians(b);t=math.radians(p-90);F=H/2/math.tan(math.radians(f/2))
    I=Image.new('RGB',(W,H),'#cfe6f5');d=ImageDraw.Draw(I)
    hy=H/2-F*math.tan(-t) ; d.rectangle([0,hy,W,H],fill='#d9e4c4')
    def cam(q,y):
        x,z=(q[0]-lng)*kx,(q[1]-lat)*111195
        r,g=x*math.cos(b)-z*math.sin(b),x*math.sin(b)+z*math.cos(b);u=y-h
        return r,g*math.cos(t)+u*math.sin(t),-g*math.sin(t)+u*math.cos(t)
    def face(pts,**k):
        o=[]
        for j in range(len(pts)):
            A,B=pts[j],pts[(j+1)%len(pts)]
            if A[1]>1: o.append(A)
            if (A[1]>1)!=(B[1]>1): w=(1-A[1])/(B[1]-A[1]);o.append(tuple(A[q]+(B[q]-A[q])*w for q in range(3)))
        if len(o)>2: d.polygon([(W/2+F*q[0]/q[1],H/2-F*q[2]/q[1]) for q in o],**k)
    for r,c in G: face([cam(q,0) for q in r],fill=c)
    L=[]
    for q,y0,y1,c in S:
        q=q[:-1] if tuple(q[0])==tuple(q[-1]) else q
        m=(sum(x[0] for x in q)/len(q),sum(x[1] for x in q)/len(q));D=math.hypot((m[0]-lng)*kx,(m[1]-lat)*111195)
        if D<900 and cam(m,h)[1]>-5: L.append((D,q,y0,y1,c))
    for D,q,y0,y1,c in sorted(L,key=lambda x:-x[0]):
        w=sorted(range(len(q)),key=lambda j:-math.hypot(((q[j][0]+q[(j+1)%len(q)][0])/2-lng)*kx,((q[j][1]+q[(j+1)%len(q)][1])/2-lat)*111195))
        for j in w: A,B=q[j],q[(j+1)%len(q)];face([cam(A,y0),cam(B,y0),cam(B,y1),cam(A,y1)],fill='#f7efdf' if c!='#7fae5f' else c,outline='#555')
        if y1<h or c=='#7fae5f': face([cam(x,y1) for x in q],fill=c,outline='#555')
    d.text((8,8),s,fill='red');im.paste(I,((i%2)*W,(i//2)*H))
im.save(out)
