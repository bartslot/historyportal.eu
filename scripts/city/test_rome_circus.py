"""
Rome's Circus Maximus, Palatine and open ground as rome_circus.py puts them in the plan: their size against the sources, the Circus
against what stands of it today, and no invented house on the site of a real building.

    python3 -m pytest scripts/city/test_rome_circus.py
"""
import json
import math
import os
import sys

import pytest
from shapely.geometry import LineString, Point, Polygon, shape
from shapely.ops import unary_union

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rome_circus as rc  # noqa: E402
import rome_lanciani_trace as rl  # noqa: E402

PLAN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'map-cities', 'rome', 'plan.json')))
M = rl.PROJ.to_m

# The outer edge of the ruins of the curve (the row of rooms by the street): vertices of their OpenStreetMap footprint (ODbL), read
# from Overture's buildings, release 2026-12-16.0.
RUIN_EDGE = [(12.4883695, 41.8841785), (12.4884262, 41.8841768), (12.4885238, 41.8842387), (12.4885427, 41.8842512), (12.4886277, 41.8843216),
             (12.4886368, 41.8843305), (12.4887077, 41.8843999), (12.4887832, 41.8844966), (12.4888341, 41.8845839)]


def mark(name):
    return next(Polygon([M(p) for p in l['polygon']]) for l in PLAN['landmarks'] if l['name'] == name)


def geom(g):
    t = lambda r: [M(p) for p in r]  # noqa: E731
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    return unary_union([Polygon(t(p[0]), [t(h) for h in p[1:]]).buffer(0) for p in polys if p])


def test_the_size_the_sources_give():
    r = mark('Circus Maximus').minimum_rotated_rectangle.exterior.coords
    sides = sorted(math.dist(r[i], r[i + 1]) for i in (0, 1))
    assert sides[1] == pytest.approx(600, abs=6)       # Platner and Ashby: 600 m in all
    assert sides[0] == pytest.approx(152, abs=4)       # Lanciani: 151 m between its streets
    c = PLAN['circus']
    assert 2 * c['arena'][0][1] == 75 and 2 * c['arena'][1][1] == 84 and 2 * c['arena'][2][1] == 87
    assert c['spina']['a1'] - c['spina']['a0'] == 344
    assert c['gates'] == 12


def test_the_curve_stands_on_its_ruins():
    edge = LineString(list(mark('Circus Maximus').exterior.coords))
    off = [edge.distance(Point(M(p))) for p in RUIN_EDGE]
    assert sum(off) / len(off) < 2.5 and max(off) < 4.5, off


def test_no_house_on_a_real_buildings_place():
    lots = [Polygon([M(p) for p in l['polygon']]) for l in PLAN['lots']]
    sites = [mark('Circus Maximus')] + [geom(o['geometry']) for o in PLAN['open_ground']]
    sites += [Polygon([M(p) for p in q['polygon']]) for q in PLAN['palaces']]
    for s in sites:
        s = s.buffer(-0.3)
        assert not [1 for l in lots if l.intersects(s) and l.intersection(s).area > 0.5]
    names = {o['name'] for o in PLAN['open_ground'] if o.get('site')}
    assert names == {'Forum Romanum', 'Imperial fora', 'Temple of Jupiter on the Capitoline'}


def test_the_town_round_the_plan_keeps_off_them():
    clear = geom(PLAN['clear'])
    for s in [mark('Circus Maximus')] + [Polygon([M(p) for p in q['polygon']]) for q in PLAN['palaces'] if q['name'] != 'Septizodium'] + [geom(o['geometry']) for o in PLAN['open_ground'] if o['name'] == 'Forum Romanum']:
        assert s.difference(clear.buffer(1.0)).area < 0.02 * s.area


def test_no_palace_stands_in_another():
    ps = [(q['name'], Polygon([M(p) for p in q['polygon']])) for q in PLAN['palaces']] + [('Circus Maximus', mark('Circus Maximus'))]
    for i, (a, p) in enumerate(ps):
        for b, q in ps[i + 1:]:
            assert p.intersection(q).area < 3, (a, b)


def test_the_parts_stay_on_their_outline():
    for p in rc.palaces():
        g = Polygon(p['outline']).buffer(2.5)
        for q in p['parts']:
            if q['t'] == 'box' and not q.get('turn'):
                a, b, x, y = q['a'], q['b'], q['la'] / 2, q['lb'] / 2
                box = Polygon([(a - x, b - y), (a + x, b - y), (a + x, b + y), (a - x, b + y)])
                assert box.difference(g).area < 0.05 * box.area, (p['name'], q)


def test_no_view_ends_on_the_horizon():
    """pitch + fov / 2 = 90 hangs MapLibre (docs/city-plans.md)."""
    for name, v in PLAN['views'].items():
        assert abs(v['pitch'] + v.get('fov', 36.87) / 2 - 90) > 0.3, name
