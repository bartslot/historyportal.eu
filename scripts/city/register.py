#!/usr/bin/env python3
"""Write every city of scripts/city/cities/out/*.json into resources/js/timemap/landmarks.json: the city's packs, its view and
its markers. Rome's own entries are left as they are. Run after the city sources: python3 scripts/city/register.py"""
import glob
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
P = os.path.join(ROOT, 'resources', 'js', 'timemap', 'landmarks.json')


def main():
    d = json.load(open(P))
    infos = [json.load(open(f)) for f in sorted(glob.glob(os.path.join(HERE, 'cities', 'out', '*.json')))]
    ids = {i['id'] for i in infos}
    d['cities'] = [c for c in d['cities'] if c['id'] not in ids]
    signs = {s['id'] for i in infos for s in i['signs']}
    d['landmarks'] = [m for m in d['landmarks'] if m['id'] not in signs and m.get('city') not in ids]
    for i in infos:
        base = f"/map-cities/{i['id']}"
        have = lambda n: os.path.exists(os.path.join(ROOT, 'public', 'map-cities', i['id'], n))
        if not have('plan.json') or not have('terrain.pmtiles'):
            print('left out, not built yet:', i['id'])
            continue
        d['cities'].append(dict(id=i['id'], name=i['name'], year=i['year'], **dict(zip(('from', 'to'), i['stands'])), bbox=[round(v, 5) for v in i['bbox']], terrain=f'{base}/terrain.pmtiles', terrain_maxzoom=14,
                                water=f'{base}/water.geojson', plan=f'{base}/plan.json', view=i['view'], **({'ships': i['ships']} if i['ships'] else {}),
                                attribution='Elevation: Mapzen Terrain Tiles (SRTM and others)'))
        for s in i['signs']:
            d['landmarks'].append(dict(s, city=i['id']))
    json.dump(d, open(P, 'w'), indent=1, ensure_ascii=False)
    open(P, 'a').write('\n')
    print('cities:', [c['id'] for c in d['cities']], 'markers:', len(d['landmarks']))


if __name__ == '__main__':
    main()
