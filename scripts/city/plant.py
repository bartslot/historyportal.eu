#!/usr/bin/env python3
"""More green in a historic city: trees sown into plan.json by rule (look army round 3), after build_plan.py.

  python3 scripts/city/plant.py [<city> ...]       (none: every city in RULES)

The town's own species (its source, C.trees) on the town's open ground, thickest where its first view looks, on its open river banks
and loosely in the country round it. Which tree stood where is not known: every one is invented, as the houses are. The rule
of no-overlap.js holds: no crown over a roof, no trunk in a building, a street, a square or the water. Sown trees carry
`sown: 1`; a second run takes them out and sows them again, the same ones (seeded). Needs shapely.
"""
import json
import math
import os
import random
import sys

from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon, shape
from shapely.ops import unary_union
from shapely.prepared import prep

import seaward

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
# plants.js CROWN_REACH: the crown's reach as a share of the height (broadleaf: the widest of those it is drawn as)
REACH = dict(palm=0.2, sycamore=0.26, cypress=0.08, olive=0.2, broadleaf=0.22, poplar=0.06, plane=0.2, orange=0.18, tamarisk=0.18, pine=0.2)
HEIGHT = dict(palm=(9, 15), sycamore=(8, 11.5), cypress=(10, 15), olive=(4.5, 6.5), broadleaf=(7.5, 12.5), poplar=(13, 18), plane=(11, 16), orange=(3.6, 5), tamarisk=(4, 6), pine=(10, 15))
# yard: weights on the open ground; seen / rest: how readily they stand in the first view's reach and elsewhere; bank: weights on
# the open banks, every so many metres; walls: the walled bank (styles.js banks), left bare; land: trees in the country round it
RULES = {
    'cairo': dict(yard=dict(palm=6, sycamore=4), seen=1.0, rest=0.12, land=(dict(palm=8, sycamore=1), 120)),
    'florence': dict(yard=dict(cypress=5, olive=3, broadleaf=4), seen=1.0, rest=0.12, bank=(dict(broadleaf=5, poplar=0, olive=1), 21), land=(dict(cypress=5, olive=5), 140),
                     walls=[[(11.2607, 43.7660), (11.25885, 43.76685), (11.25345, 43.76844), (11.2511, 43.76955), (11.24795, 43.77045), (11.2465, 43.7710)]]),
    'paris': dict(yard=dict(broadleaf=7, poplar=2), seen=0.7, rest=0.12, bank=(dict(broadleaf=5, poplar=3), 24), land=(dict(broadleaf=6, poplar=3), 90),
                  walls=[[(2.3466, 48.85745), (2.3440, 48.8583), (2.3412, 48.8591)], [(2.3436, 48.8540), (2.3418, 48.8552), (2.3402, 48.8563)]]),
    'constantinople': dict(yard=dict(cypress=5, broadleaf=4), seen=0.7, rest=0.08, land=(dict(cypress=4, olive=2, broadleaf=3), 60)),
    'cordoba': dict(yard=dict(orange=4, palm=3, cypress=3), seen=0.7, rest=0.08, bank=(dict(broadleaf=1, poplar=2), 26)),
    'alexandria': dict(yard=dict(palm=6, sycamore=2), seen=0.7, rest=0.1),
    'baghdad': dict(yard=dict(palm=9, broadleaf=1), seen=0.7, rest=0.08, bank=(dict(palm=1), 14)),
    'babylon': dict(yard=dict(palm=8, tamarisk=2), seen=0.6, rest=0.06, bank=(dict(palm=3, tamarisk=2), 14)),
}
NEAR_EYE, SEEN, GAP = 24, 320, 5.0
TALL = 0.4             # and none as high as this share of its distance: Alexandria's palm, 26 m off, took a third of the picture
BEHIND = 0.045        # radians: two trees nearer than 110 m that lie closer than this from the eye read as one
OPEN = (130, 17)      # the first view's own street: this far ahead and to each side no tree is sown into it


def start_eye(plan):
    """Where the start view is seen from: metres east and north of the plan's origin, the way it looks, and the metres of a degree."""
    ox, oy = plan['origin']
    kx, ky = 111320 * math.cos(math.radians(oy)), 110574
    v = plan.get('views', {}).get('start') or plan.get('views', {}).get('hero') or plan['view']
    d = 360 / math.tan(math.radians(v.get('fov', 36.87)) / 2) * 40075016 * math.cos(math.radians(v['center'][1])) / (512 * 2 ** v['zoom'])   # views are made for a map 720 pixels high
    b, back = math.radians(v['bearing']), d * math.sin(math.radians(v['pitch']))
    fx, fy = math.sin(b), math.cos(b)
    return (v['center'][0] - ox) * kx - fx * back, (v['center'][1] - oy) * ky - fy * back, fx, fy, kx, ky


def clear_view(plan, by_hand):
    """The plan's trees without those its streets and yards were given that spoil the start view: one right before the eye (a palm
    over a third of Alexandria's picture) and one behind another. Trees set by hand (their places: by_hand) stay."""
    ex, ey, fx, fy, kx, ky = start_eye(plan)
    ox, oy = plan['origin']
    seen, out = [], []
    for t in plan['trees']:
        x, y = (t['lng'] - ox) * kx - ex, (t['lat'] - oy) * ky - ey
        a, r = x * fx + y * fy, math.hypot(x, y)
        seen.append((r if a > 0 else math.inf, math.atan2(x * fy - y * fx, a), t))
    kept = []
    for r, turn, t in sorted(seen, key=lambda q: q[0]):
        hand = (round(t['lng'], 5), round(t['lat'], 5)) in by_hand
        if r < 110 and not hand and (r < NEAR_EYE or t.get('height_m', 8) > TALL * r or any(abs(turn - o) < BEHIND for o in kept)):
            out.append(id(t))
        elif r < 110:
            kept.append(turn)
    return [t for t in plan['trees'] if id(t) not in out]


def pick(rng, w):
    return rng.choices(list(w), list(w.values()))[0]


def sow(plan, water, rule, seed=5):
    """The trees to add: [{lng, lat, species, height_m, variant, sown}]."""
    ox, oy = plan['origin']
    kx, ky = 111320 * math.cos(math.radians(oy)), 110574
    loc = lambda p: ((p[0] - ox) * kx, (p[1] - oy) * ky)
    rings = lambda g: [] if not g else [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    geo = lambda g: unary_union([Polygon([loc(p) for p in r[0]], [[loc(p) for p in h] for h in r[1:]]).buffer(0) for r in rings(g) if r and len(r[0]) > 3])
    solid = [Polygon([loc(p) for p in b['polygon']]).buffer(0) for b in plan['lots'] + plan.get('landmarks', []) if len(b.get('polygon') or []) > 2]
    tree = STRtree(solid)
    paved = unary_union([geo(plan.get('street')), geo(plan.get('squares'))]).buffer(1.0)
    parts = [Polygon([loc(p) for p in r[0]], [[loc(p) for p in h] for h in r[1:]]).buffer(0) for f in water['features'] if f['properties'].get('kind') == 'area' for r in rings(f['geometry'])]
    wet = unary_union(parts) if parts else Polygon()
    off = prep(unary_union([paved, wet.buffer(3)]))
    ex, ey, fx, fy, *_ = start_eye(plan)
    rng, out, cells = random.Random(seed), [], {}
    near = lambda x, y, r: any(math.hypot(x - a, y - c) < r for i in (-1, 0, 1) for j in (-1, 0, 1) for a, c in cells.get((int(x // 10) + i, int(y // 10) + j), ()))
    note = lambda x, y: cells.setdefault((int(x // 10), int(y // 10)), []).append((x, y))
    for t in plan['trees']:
        note(*loc((t['lng'], t['lat'])))
    lined = []                                            # the trees near that eye, by the way they lie from it
    for t in plan['trees']:
        x, y = loc((t['lng'], t['lat']))
        a = (x - ex) * fx + (y - ey) * fy
        if a > 0 and math.hypot(x - ex, y - ey) < 110:
            lined.append(math.atan2((x - ex) * fy - (y - ey) * fx, a))

    def plant(x, y, sp, gap=GAP):
        h = round(rng.uniform(*HEIGHT[sp]), 1)
        p = Point(x, y)
        ahead_m, side_m = (x - ex) * fx + (y - ey) * fy, abs((x - ex) * fy - (y - ey) * fx)
        if (ahead_m < OPEN[0] and side_m < OPEN[1]) or math.hypot(x - ex, y - ey) < max(NEAR_EYE, h / TALL if ahead_m > 0 else 0) or near(x, y, gap) or off.contains(p):
            return False
        # nor right behind or before another close to the start view's eye: a palm behind a cypress read as growing out of it
        if ahead_m > 0 and math.hypot(x - ex, y - ey) < 110:
            turn = math.atan2((x - ex) * fy - (y - ey) * fx, ahead_m)
            if any(abs(turn - o) < BEHIND for o in lined):
                return False
        crown = p.buffer(h * REACH[sp] + 0.35)
        if any(solid[i].intersects(crown) for i in tree.query(crown)):
            return False
        if ahead_m > 0 and math.hypot(x - ex, y - ey) < 110:
            lined.append(math.atan2((x - ex) * fy - (y - ey) * fx, ahead_m))
        note(x, y)
        out.append(dict(lng=round(ox + x / kx, 6), lat=round(oy + y / ky, 6), species=sp, height_m=h, variant=rng.randrange(3), sown=1))
        return True

    def ahead(x, y):
        dx, dy = x - ex, y - ey
        r = math.hypot(dx, dy)
        return r < SEEN and dx * fx + dy * fy > 0.72 * r

    # all the ground the town leaves open, not only the yards the plan names: the strips along a bank and a lane's wide corners too
    yards = unary_union(solid).buffer(14).buffer(-9).union(geo(plan.get('yards'))).difference(unary_union([paved, wet.buffer(4)] + solid))
    for g in getattr(yards, 'geoms', [yards]):
        if g.is_empty:
            continue
        x0, y0, x1, y1 = g.bounds
        inside = prep(g)
        for _ in range(int((x1 - x0) * (y1 - y0) / 6) + 1):       # tries spread over its box; how many take is up to the rule
            x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
            if rng.random() < (rule['seen'] if ahead(x, y) else rule['rest']) * 0.35 and inside.contains(Point(x, y)):
                plant(x, y, pick(rng, rule['yard']))
    if rule.get('bank') and parts:
        weights, step = rule['bank']
        walls = [LineString([loc(p) for p in w]) for w in rule.get('walls', [])]
        for g in getattr(wet, 'geoms', [wet]):
            shore = g.buffer(9).exterior
            s = 0
            while s < shore.length:
                s += step * rng.uniform(0.3, 1.8)
                p = shore.interpolate(s)
                x, y = p.x + rng.uniform(-3.5, 3.5), p.y + rng.uniform(-3.5, 3.5)
                if math.hypot(x, y) < 700 and wet.distance(Point(x, y)) > 5 and not any(w.distance(p) < 52 for w in walls):
                    plant(x, y, pick(rng, weights), 7)
    if rule.get('land'):
        weights, many = rule['land']
        town = unary_union(solid + [paved]).buffer(18).buffer(-8)
        x0, y0, x1, y1 = town.bounds
        n = 0
        for _ in range(many * 12):
            if n >= many:
                break
            x, y = rng.uniform(x0 - 380, x1 + 380), rng.uniform(y0 - 380, y1 + 380)
            if town.contains(Point(x, y)):
                continue
            sp = pick(rng, weights)
            for _k in range(rng.choice((1, 2, 3, 5))):          # they stand in little groups of one kind
                n += plant(x + rng.uniform(-11, 11), y + rng.uniform(-11, 11), sp)
    return out


def dry(trees, water):
    """The trees that do not stand in the water or on its very edge (a town's own trees too: one stood in the Seine)."""
    if not trees:
        return trees
    lat0 = trees[0]['lat']
    kx, ky = 111320 * math.cos(math.radians(lat0)), 110574
    rings = lambda g: [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    wet = prep(unary_union([Polygon([(p[0] * kx, p[1] * ky) for p in r[0]], [[(p[0] * kx, p[1] * ky) for p in h] for h in r[1:]]).buffer(0) for f in water['features'] if f['properties'].get('kind') == 'area' for r in rings(f['geometry'])]).buffer(1.5))
    return [t for t in trees if not wet.contains(Point(t['lng'] * kx, t['lat'] * ky))]


def build(city):
    base = os.path.join(ROOT, 'public', 'map-cities', city)
    path = os.path.join(base, 'plan.json')
    plan = json.load(open(path, encoding='utf-8'))
    plan['trees'] = [t for t in plan['trees'] if not t.get('sown')]
    src = json.load(open(os.path.join(base, 'plan-src.geojson'), encoding='utf-8'))
    plan['trees'] = clear_view(plan, {tuple(round(c, 5) for c in f['geometry']['coordinates'][:2]) for f in src['features'] if f['properties'].get('kind') == 'tree'})
    water = json.load(open(os.path.join(base, 'water.geojson'), encoding='utf-8'))
    plan['trees'] = dry(plan['trees'], water)
    new = sow(plan, water, RULES[city])
    before = len(plan['trees'])
    plan['trees'] += new
    seaward.put(city, plan)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(json.dumps(plan, separators=(',', ':')))
    print(f'{city}: {before} trees, {len(new)} sown')


if __name__ == '__main__':
    for c in sys.argv[1:] or RULES:
        if c in RULES:
            build(c)
        elif c != 'rome':       # a town without sown trees (Venice): its own ones out of the water all the same
            base = os.path.join(ROOT, 'public', 'map-cities', c)
            plan = json.load(open(os.path.join(base, 'plan.json'), encoding='utf-8'))
            kept = dry(plan['trees'], json.load(open(os.path.join(base, 'water.geojson'), encoding='utf-8')))
            print(f"{c}: {len(plan['trees']) - len(kept)} trees stood in the water, left out")
            if len(kept) < len(plan['trees']):
                plan['trees'] = kept
                with open(os.path.join(base, 'plan.json'), 'w', encoding='utf-8') as f:
                    f.write(json.dumps(plan, separators=(',', ':')))
