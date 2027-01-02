"""Nobody walks through a wall: every step of every walk of every town keeps clear of the houses. pytest scripts/city"""
import glob, json, math, os
import pytest
from shapely import STRtree
from shapely.geometry import Point, Polygon

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'map-cities'))
TOWNS = sorted(os.path.basename(os.path.dirname(p)) for p in glob.glob(os.path.join(ROOT, '*', 'walks.json')))


@pytest.mark.parametrize('town', TOWNS)
def test_clear_of_the_houses(town):
    plan, walks = (json.load(open(os.path.join(ROOT, town, n))) for n in ('plan.json', 'walks.json'))
    lng0, lat0 = plan['origin']
    kx, ky = 111320 * math.cos(math.radians(lat0)), 110574
    solid = [l['polygon'] for l in plan['lots']] + [m['polygon'] for m in plan['landmarks'] if m.get('polygon')]
    tree = STRtree([Polygon([((x - lng0) * kx, -(y - lat0) * ky) for x, y in p]).buffer(0) for p in solid])
    spots = []
    for w in walks['walks']:
        p = [(w['p'][i] / 10, w['p'][i + 1] / 10) for i in range(0, len(w['p']), 2)]
        spots += p + [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(p, p[1:])]
    spots += [(walks['stands'][i] / 10, walks['stands'][i + 1] / 10) for i in range(0, len(walks['stands']), 3)]
    t = walks['things']         # and no stall, cart or animal stands in a house, nor in the way of who walks
    things = [(t[i], t[i + 1] / 10, t[i + 2] / 10) for i in range(0, len(t), 4)]
    spots += [(x, z) for _, x, z in things]
    paths = STRtree([Point(s) for w in walks['walks'] for s in [(w['p'][i] / 10, w['p'][i + 1] / 10) for i in range(0, len(w['p']), 2)]])
    assert not [(x, z) for k, x, z in things if len(paths.query(Point(x, z), 'dwithin', distance=0.4))]
    hit = {i for i in tree.query([Point(s) for s in spots], 'within')[0]}
    assert len(spots) > 5000
    assert not hit, [spots[i] for i in sorted(hit)[:5]]
    # nor does a cart, an animal or a stall stand under a market roof of the plan
    roofs = STRtree([Polygon([((x - lng0) * kx, -(y - lat0) * ky) for x, y in m['polygon']]).buffer(0.3) for m in plan['landmarks'] if m.get('polygon') and any(o['t'] == 'box' and o.get('y0', 0) > 1.8 for o in m.get('parts') or [])])
    assert not len(roofs.query([Point(x, z) for _, x, z in things], 'within')[0])
