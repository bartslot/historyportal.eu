"""
The no-overlap rule of build_plan.py (scripts/city/no_overlap.py) on its own and on every plan it wrote.

    python3 -m pytest scripts/city/test_no_overlap.py      (or: python3 scripts/city/test_no_overlap.py)
"""
import glob
import json
import math
import os
import sys

import pytest
from shapely.geometry import Point, Polygon, shape
from shapely.ops import unary_union

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import no_overlap as no  # noqa: E402

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')


def sq(x, y, w, d=None):
    d = w if d is None else d
    return [(x, y), (x + w, y), (x + w, y + d), (x, y + d)]


def test_party_wall_is_no_overlap():
    a, b = Polygon(sq(0, 0, 10)), Polygon(sq(10, 0, 10))
    assert no.overlap_area(a, b) == 0
    assert no.overlap_area(a, Polygon(sq(9.96, 0, 10))) == 0
    assert no.overlap_area(a, Polygon(sq(9.7, 0, 10))) > 1


def test_enforce_cuts_the_later_and_lower_and_moves_nothing_else():
    hall = (Polygon(sq(0, 0, 20)), {'name': 'H', 'build': 'hall'})
    lots = [
        dict(id='B001', ring=sq(18, 0, 10)),                 # 2 m into the hall: cut back to x >= 20
        dict(id='B002', ring=sq(28, 0, 10)),                 # wall to wall with B001: untouched
        dict(id='Y001', ring=sq(30, 2, 4), back=True),       # a back house inside B002: dropped
        dict(id='B003', ring=sq(5, 5, 3)),                   # inside the hall: dropped
    ]
    before = {l['id']: list(l['ring']) for l in lots}
    _, report = no.enforce(lots, [hall])
    ids = [l['id'] for l in lots]
    assert ids == ['B001', 'B002']
    assert {(r[1], r[2]) for r in report} == {('B001', 'cut'), ('Y001', 'dropped'), ('B003', 'dropped')}
    assert Polygon(lots[0]['ring']).bounds[0] >= 20 - 1e-6
    assert lots[1]['ring'] == before['B002']
    assert no.check(lots, [hall]) == []


CITIES = sorted(os.path.basename(os.path.dirname(f)) for f in glob.glob(os.path.join(ROOT, 'public', 'map-cities', '*', 'plan.json')))


def _plan(city):
    d = json.load(open(os.path.join(ROOT, 'public', 'map-cities', city, 'plan.json')))
    lng0, lat0 = d['origin']
    kx, ky = 111320 * math.cos(math.radians(lat0)), 110574
    loc = lambda p: ((p[0] - lng0) * kx, (p[1] - lat0) * ky)  # noqa: E731
    lots = [dict(l, ring=[loc(p) for p in l['polygon']]) for l in d['lots']]
    marks = [(Polygon([loc(p) for p in l['polygon']]).buffer(0), l) for l in d['landmarks']]
    return d, loc, lots, marks


@pytest.mark.parametrize('city', CITIES)
def test_plan_has_no_overlapping_footprints(city):
    _, _, lots, marks = _plan(city)
    assert len(lots) > (2500 if city == 'rome' else 900)
    assert no.check(lots, marks) == []


@pytest.mark.parametrize('city', CITIES)
def test_plan_trees_stand_in_no_building(city):
    d, loc, lots, marks = _plan(city)
    index = no.Index()
    for p, pr in marks:
        index.add('hall' if pr.get('build') == 'hall' else 'landmark', pr.get('name', ''), p)
    for l in lots:
        index.add(no.lot_source(l), l['id'], no.footprint(l['ring']), court=bool(l.get('court')))

    def geo(key):
        g = d.get(key) or {}
        polys = [g['coordinates']] if g.get('type') == 'Polygon' else g.get('coordinates', [])
        return unary_union([Polygon([loc(p) for p in poly[0]]).buffer(0) for poly in polys if poly])
    open_names = no.enclosures(marks, unary_union([geo('squares'), geo('gardens')]))
    bad = [(t['lng'], t['lat'], no.tree_blocked(index, *loc((t['lng'], t['lat'])), open_names=open_names))
           for t in d['trees'] if not t.get('set')]
    assert [b for b in bad if b[2]] == []
    # a set tree may stand in a court's garden, never in a house or a hall
    for t in d['trees']:
        if t.get('set'):
            x, y = loc((t['lng'], t['lat']))
            hosts = index.at(x, y, test=lambda s, i, m: s != 'landmark' and not m.get('court'))
            assert hosts == [], (t, hosts)


@pytest.mark.parametrize('city', [c for c in CITIES if c != 'rome'])
def test_houses_stand_dry_and_ships_float(city):
    d, loc, lots, _ = _plan(city)
    f = os.path.join(ROOT, 'public', 'map-cities', city, 'water.geojson')
    parts = [shape(x['geometry']) for x in json.load(open(f))['features'] if x['properties']['kind'] == 'area']
    wet = unary_union([Polygon([loc(p) for p in g.exterior.coords], [[loc(p) for p in r.coords] for r in g.interiors]).buffer(0)
                       for w in parts for g in getattr(w, 'geoms', [w])]) if parts else Polygon()
    if not wet.is_empty:
        from shapely import STRtree
        polys = [no.footprint(l['ring']) for l in lots]
        deep = wet.buffer(-1.5)
        drowned = [lots[i]['id'] for i in STRtree(polys).query(deep, predicate='intersects') if polys[i].intersection(deep).area > 2]
        assert drowned == []
    cat = json.load(open(os.path.join(ROOT, 'resources', 'js', 'timemap', 'landmarks.json')))
    for s in next(c for c in cat['cities'] if c['id'] == city).get('ships', []):
        assert wet.contains(Point(loc(s['at']))) != bool(s.get('dry')), s   # `dry`: drawn up on the sand, so off the water


if __name__ == '__main__':
    sys.exit(pytest.main([__file__, '-q']))
