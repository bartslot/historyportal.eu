import json,sys,collections
d=json.load(open(sys.argv[1]));p=d['profile'];N={n['id']:n for n in p['nodes']};par={}
for n in p['nodes']:
  for c in n.get('children',[]): par[c]=n['id']
t=p['startTime'];T=[]
for s,dt in zip(p['samples'],p['timeDeltas']): t+=dt; T.append((( t-p['startTime'])/1000+d['pt0'],s,dt/1000))
def nm(i): c=N[i]['callFrame'];return f"{c['functionName'] or 'anon'} {c['url'].split('/')[-1].split('?')[0]}:{c['lineNumber']+1}"
f=d['f'];g=[(f[i+1][0]-f[i][0],f[i][0],f[i+1][0],f[i+1][1]) for i in range(len(f)-1)]
for dur,a,b,z in sorted(g,reverse=True)[:5]:
  S=[x for x in T if a<=x[0]<=b];self_=collections.Counter();tot=collections.Counter()
  for _,s,dt in S:
    self_[nm(s)]+=dt;seen=set();i=s
    while i:
      k=nm(i)
      if k not in seen: seen.add(k);tot[k]+=dt
      i=par.get(i)
  print(f'--- {dur:.0f} ms at z{z:.1f} t={a-d["t0"]:.0f}');print('  self:',', '.join(f'{k} {v:.0f}' for k,v in self_.most_common(9)));print('  total:',', '.join(f'{k} {v:.0f}' for k,v in tot.most_common(28)[2:]))
