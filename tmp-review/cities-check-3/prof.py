import json,collections,sys
def load(n,k):
  P=json.load(open(f'prof/{n}-{k}.json'));N={x['id']:x for x in P['nodes']};self=collections.Counter()
  for s,d in zip(P['samples'],P['timeDeltas']):self[s]+=d/1000
  par={c:x['id'] for x in P['nodes'] for c in x.get('children',[])}
  F=collections.Counter();I=collections.Counter()
  for i,ms in self.items():
    c=N[i]['callFrame'];f=c['url'].split('?')[0].split('/')[-1] or '('+c['functionName']+')';F[f]+=ms
    seen=set();j=i
    while j:
      c=N[j]['callFrame'];key=c['functionName']+' '+c['url'].split('?')[0].split('/')[-1]
      if key not in seen and '/city/' in c['url'] or 'map-landmarks' in c['url'] and key not in seen:I[key]+=ms;seen.add(key)
      j=par.get(j)
  return F,I
for k in('first','repeat'):
  D={n:load(n,k) for n in('r1','r2','r3')}
  for w,t in((0,'self by file'),(1,'inclusive by function')):
    print('==',k,t);keys=set().union(*[D[n][w] for n in D]);
    for q in sorted(keys,key=lambda q:-max(D[n][w][q] for n in D))[:26 if w else 16]:print(q[:48].ljust(50),*[f'{D[n][w][q]:7.0f}' for n in D])
