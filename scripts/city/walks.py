#!/usr/bin/env python3
"""Where people walk and stand in a town: python3 scripts/city/walks.py venice cairo ...   (none: every town)

From the streets of plan-src.geojson and what stands in plan.json -> public/map-cities/<city>/walks.json. A walk is a round:
out on the right-hand side of the street, back on the other, so two people never walk through each other. Everything is in
decimetres from the plan's origin, x east and z south (the local metres of street-scene.js)."""
import glob, io, json, math, os, random, sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
import numpy as np
from PIL import Image, ImageChops, ImageDraw
from pmtiles.reader import MmapSource, Reader
from scipy.ndimage import distance_transform_edt
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
from register import level

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
CITIES = os.path.join(ROOT, 'public', 'map-cities')
CELL = 0.25
KEEP_OFF = 0.55        # metres between the middle of a person and a wall
WALKERS, STANDERS = 700, 320
APART = 6.5      # metres of empty ground between two knots where a view opens
WIDEST = 1.3      # how much wider than 16 to 9 a window may be before somebody is cut in two at its side
STRANDS = {'paris'}    # a bank one walks along: the strand by the Seine, where the boats land
PAVED = {'venice'}     # paved up to the water, streets or not: people go along the quays too
NEAR_M = 330           # round the places the class looks from there are more of them


# a town too wide for one sheet: the parts where people go, each (west, north, east, south, share of the crowd) in metres from its origin
PARTS = {'rome': [(-560, -640, 660, 560, 0.65), (1700, 3580, 2420, 4400, 0.16), (-895, -545, -650, -345, 0.12)]}   # round the Colosseum; the Via Appia where its view looks; the Forum Romanum
OPEN = {('rome', 2): 'Forum Romanum'}   # a part without streets: its paved open ground (plan.json open_ground), round what stands on it

# what stands and goes among the people (docs/cities/people.md: why). KINDS as people.js numbers them.
KINDS = STALL, CART, HORSE, MULE, CAMEL = range(5)
HALF = {CART: (0.85, 1.2), HORSE: (0.45, 1.2), MULE: (0.38, 0.95), CAMEL: (0.55, 1.4)}      # half as wide, half as long, metres
LONG = {CART: 2.35, HORSE: 2.6, MULE: 2.1, CAMEL: 3.1}                                      # from the middle of one that goes to the next behind it
#          stalls, carts that stand, animals that wait, and the trains that go: each what follows its driver
QUIET = {'baghdad': {'Golden Gate palace': 108}, 'carthage': {"The Admiral's house": 206}}   # where nobody sells: within so many metres of a monument (the caliph's own garden)
FULL = {'baghdad': 18, 'carthage': 15, 'hormuz': 12, 'cordoba': 12, 'cairo': 11}   # how many stalls the start view sees at the least, where its ground lay bare (elsewhere two)
LANES = {'baghdad', 'hormuz'}   # where the stalls of the start view stand as a market does, face to face along a lane or two: one by one over an open square they looked stamped on it
MARKET = {
    'rome': (34, 2, 9, [[MULE]] * 7 + [[HORSE]] * 4 + [[MULE, MULE]] * 2 + [[HORSE, CART]]),
    'constantinople': (34, 4, 8, [[MULE]] * 6 + [[HORSE]] * 4 + [[MULE, MULE]] * 2 + [[HORSE, CART]] * 3),
    'cordoba': (44, 0, 9, [[MULE]] * 9 + [[MULE, MULE]] * 3 + [[HORSE]] * 3),
    'paris': (44, 6, 9, [[HORSE]] * 7 + [[HORSE, CART]] * 7 + [[MULE]] * 3),
    'alexandria': (36, 3, 9, [[MULE]] * 8 + [[CAMEL]] * 2 + [[HORSE, CART]] * 3 + [[MULE, MULE]] * 2),
    'cairo': (66, 0, 14, [[CAMEL]] * 5 + [[CAMEL, CAMEL]] * 4 + [[MULE]] * 8 + [[HORSE]] * 3),
    'carthage': (50, 3, 8, [[MULE]] * 7 + [[MULE, MULE]] * 2 + [[HORSE, CART]] * 3),
    'baghdad': (58, 0, 12, [[CAMEL]] * 4 + [[CAMEL, CAMEL]] * 4 + [[MULE]] * 8 + [[HORSE]] * 3),
    'babylon': (36, 0, 9, [[MULE]] * 10 + [[MULE, MULE]] * 3 + [[CAMEL]] * 2),
    'isfahan': (70, 0, 14, [[CAMEL]] * 4 + [[CAMEL, CAMEL, CAMEL]] * 3 + [[HORSE]] * 6 + [[MULE]] * 6),
    'venice': (36, 0, 0, []),
    'florence': (38, 4, 7, [[MULE]] * 7 + [[HORSE]] * 4 + [[HORSE, CART]] * 3),
    'hormuz': (38, 0, 12, [[HORSE]] * 4 + [[MULE]] * 4 + [[CAMEL]] * 2),
}


# who is aboard, per model of ships.js: [length, [[metres to the bow, to starboard, the deck above the water, which way they look (0 the bow, 90 starboard), what they do], ...]].
# The first is always there where the ship has a crew at all; `idle`: how many ships in ten lie empty.
_L, _T, _H, _C, _W, _S, _SIT, _LEAN = 0, 1, 2, 3, 4, 5, 10, 12
ABOARD = {
    'galley-square-sail': (45.4, 0, [(-16.6, 0.7, 3.2, 20, _C), (-6.4, 1.5, 1.8, 200, _W), (-5.2, 0.3, 1.8, 30, _T), (1.6, -1.5, 1.7, 250, _S), (4.8, 1.3, 1.7, 100, _W), (-8.0, -1.8, 1.8, 290, _SIT), (-1.8, 1.7, 1.75, 95, _SIT)]),
    'galley-lateen': (45, 3, [(-13.3, 1.3, 2.4, 60, _W), (-14.3, -0.9, 2.42, 120, _T)]),
    'dromon': (32, 0, [(-11.3, 1.7, 3.8, 15, _C), (-10.4, -1.4, 3.8, 280, _W), (10.2, 0.9, 3.4, 30, _W), (11.2, -1.0, 3.4, 340, _T)]),
    'dhow': (18, 3, [(-5.4, 1.3, 3.2, 70, _W), (-3.2, -1.2, 3.0, 300, _SIT), (0.6, 1.2, 1.9, 120, _S), (2.8, -1.0, 2.1, 250, _T)]),
    'river-boat': (7, 5, [(-0.6, 0.5, 0.1, 185, _SIT)]),
    'river-barge-sail': (16, 3, [(-6.0, 0.9, 1.0, 20, _W), (4.4, -0.9, 1.0, 210, _S)]),
    'gondola': (11, 5, [(-3.4, 0.1, 0.62, 5, _H)]),
}
SIZES = [[1, 1, 1], [0.93, 1.04, 0.95], [0.98, 0.94, 1.03], [0.9, 0.97, 0.92], [1.02, 1.03, 0.98]]      # ships.js LIKE


def aboard(city):
    """The crews of the ships on the water (landmarks.json), for people.js: [{'s': [x, z, bearing, a third of its length], 'm': [x, z, the deck above the water in cm, way, act, ...]}]."""
    town = next((c for c in json.load(open(os.path.join(ROOT, 'resources/js/timemap/landmarks.json')))['cities'] if c['id'] == city), {})
    lng0, lat0 = json.load(open(os.path.join(CITIES, city, 'plan.json')))['origin']
    rnd, out = random.Random(f'aboard {city}'), []
    for k, s in enumerate(town.get('ships', [])):
        long, idle, men = ABOARD[s['model']]
        if s.get('dry') or rnd.random() * 10 < idle: continue
        x, z, b = (s['at'][0] - lng0) * 111320 * math.cos(math.radians(lat0)), -(s['at'][1] - lat0) * 110574, math.radians(s.get('bearing', 0))
        sl, sb, sh = s.get('size') or SIZES[k % len(SIZES)]
        crew = men[:1] + [m for m in men[1:] if rnd.random() < 0.75]
        mine = []
        for a, r, up, way, act in crew:
            a, r = a * sl + rnd.uniform(-0.3, 0.3), r * sb
            mine += [round((x + math.sin(b) * a + math.cos(b) * r) * 10), round((z - math.cos(b) * a + math.sin(b) * r) * 10), round(up * sh * 100), round(180 - s.get('bearing', 0) - way + rnd.uniform(-15, 15)) % 360, act]
        out.append({'s': [round(x * 10), round(z * 10), round(s.get('bearing', 0)) % 360, round(long * sl * 3.5)], 'm': mine})
    return out


def build(city):
    parts = [part(city, k, *b) for k, b in enumerate(PARTS.get(city, [(-1e6, -1e6, 1e6, 1e6, 1)]))]
    out = {**({'who': parts[0]['who']} if parts[0]['who'] else {}), 'walks': [w for o in parts for w in o['walks']], 'decks': [d for o in parts for d in o['decks']], 'stands': [v for o in parts for v in o['stands']], 'acts': [v for o in parts for v in o['acts']], 'things': [v for o in parts for v in o['things']]}
    if on_ships := aboard(city): out['aboard'] = on_ships
    json.dump(out, open(os.path.join(CITIES, city, 'walks.json'), 'w'), separators=(',', ':'))
    walking, standing = sum(w['n'] for w in out['walks']), len(out['stands']) // 3
    return f'{city}: {walking} walking on {len(out["walks"])} rounds, {sum(d["n"] for d in out["decks"])} on bridges, {standing} standing, {[out['things'][::4].count(k) for k in KINDS]} stalls, carts, horses, mules, camels stand, {[sum(w.get('b', [])[::2].count(k) for w in out['walks']) for k in KINDS]} go, {os.path.getsize(os.path.join(CITIES, city, "walks.json")) // 1024} KB'


def part(city, number, west_, north_, east_, south_, crowd):
    rnd = random.Random(f'walks {city}' + (f' {number}' if number else ''))
    here = lambda p: west_ <= p[0] <= east_ and north_ <= p[1] <= south_
    src = json.load(open(os.path.join(CITIES, city, 'plan-src.geojson')))['features']
    plan = json.load(open(os.path.join(CITIES, city, 'plan.json')))
    lng0, lat0 = plan['origin']
    kx, ky = 111320 * math.cos(math.radians(lat0)), 110574   # as street-scene.js
    local = lambda p: ((p[0] - lng0) * kx, -(p[1] - lat0) * ky)
    # what one may walk on, drawn on a sheet of a quarter metre a square: how far every spot is from a wall, a tree or water
    src_lines = [[local(p) for p in f['geometry']['coordinates']] for f in src if f['geometry']['type'] == 'LineString']
    xs, zs = [p[0] for l in src_lines for p in l if here(p)], [p[1] for l in src_lines for p in l if here(p)]
    if (city, number) in OPEN: xs, zs = [west_, east_], [north_, south_]
    x0, z0 = min(xs) - 15, min(zs) - 15
    size = (int((max(xs) + 15 - x0) / CELL) + 1, int((max(zs) + 15 - z0) / CELL) + 1)
    sheet = Image.new('1', size, 0)
    pen = ImageDraw.Draw(sheet)
    def fill(g, on):
        for part in [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'] if g['type'] == 'MultiPolygon' else []:
            rings = [[((p[0] - x0) / CELL, (p[1] - z0) / CELL) for p in map(local, r)] for r in part if len(r) > 2]
            if not rings: continue
            if len(rings) == 1: pen.polygon(rings[0], fill=on); continue
            own = Image.new('1', size, 0); q = ImageDraw.Draw(own)
            q.polygon(rings[0], fill=1)
            for r in rings[1:]: q.polygon(r, fill=0)
            sheet.paste(on, (0, 0), own.convert('L'))
    for k in ('street', 'carriageway', 'sidewalk', 'squares'):
        if plan.get(k): fill(plan[k], 1)
    for f in src:   # a street is there where it is drawn, also where the plan rounds its edge
        if f['geometry']['type'] == 'LineString' and f['properties'].get('kind') in ('main', 'street', 'alley'):
            pen.line([((p[0] - x0) / CELL, (p[1] - z0) / CELL) for p in map(local, f['geometry']['coordinates'])], fill=1, width=max(1, round(float(f['properties'].get('width_m') or 3) / CELL)))
    water, quays = os.path.join(CITIES, city, 'water.geojson'), []
    if os.path.exists(water):
        sea = [f for f in json.load(open(water))['features'] if f.get('geometry')]
        land = [f for f in sea if f['properties'].get('kind') == 'land']
        if land:   # an island or a coast: only on it
            streets, sheet = sheet, Image.new('1', size, 0); pen = ImageDraw.Draw(sheet)
            for f in land: fill(f['geometry'], 1)
            sheet = sheet if city in PAVED else ImageChops.logical_and(sheet, streets); pen = ImageDraw.Draw(sheet)
        if city in PAVED: quays = [[local(p) for p in f['geometry']['coordinates']] for f in sea if f['properties'].get('kind') == 'shore' and f['geometry']['type'] == 'LineString']
        if city in STRANDS:
            for g in [f['geometry'] for f in sea if f['properties'].get('kind') != 'land' and 'Polygon' in f['geometry']['type']]:
                for part in [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']:
                    line = [local(p) for p in part[0]]
                    pen.line([((x - x0) / CELL, (z - z0) / CELL) for x, z in line], fill=1, width=round(16 / CELL))
                    quays += [line] + [[local(p) for p in q] for q in part[1:]]
        for f in sea:
            if f['properties'].get('kind') != 'land': fill(f['geometry'], 0)
    for m in plan.get('tombs', []):   # along the Via Appia
        (x, z), r = local(m['center']), max(m['size']) / 2 + 0.6
        if here((x, z)): pen.ellipse([(x - r - x0) / CELL, (z - r - z0) / CELL, (x + r - x0) / CELL, (z + r - z0) / CELL], fill=0)
    if plan.get('appia'):
        for k in ('street', 'sidewalk'): fill(plan['appia'][k], 1)
    for ring in [l['polygon'] for l in plan['lots']] + [m['polygon'] for m in plan['landmarks'] if m.get('polygon')]: fill({'type': 'Polygon', 'coordinates': [ring]}, 0)
    if (city, number) in OPEN:   # nothing but the open ground, and not what stands on it
        sheet = Image.new('1', size, 0); pen = ImageDraw.Draw(sheet)
        for o in plan['open_ground']:
            if o['name'] == OPEN[city, number]: fill(o['geometry'], 1)
        for m in plan['palaces']: fill({'type': 'Polygon', 'coordinates': [m['polygon']]}, 0)
    for b in dry_boats(city):        # no stall in a boat on the sand
        (x, z), way = local(b['at']), math.radians(b['bearing'])
        n, w = (5.6 * (b.get('size') or [1])[0], 3.4 * (b.get("size") or [1, 1])[1])
        pen.polygon([((x + math.sin(way) * i * n + math.cos(way) * j * w - x0) / CELL, (z - math.cos(way) * i * n + math.sin(way) * j * w - z0) / CELL) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], fill=0)
    for m in plan['landmarks']:      # the cloth of a tent hangs out over its foot
        if m.get('polygon') and any(o['t'] in ('cone', 'awning') for o in m.get('parts', [])):
            ring = [((x - x0) / CELL, (z - z0) / CELL) for x, z in Polygon([local(p) for p in m['polygon']]).buffer(0.6).exterior.coords]
            pen.polygon(ring, fill=0)
    for t in plan['trees']:
        x, z = local((t['lng'], t['lat']))
        x, z, r = (x - x0) / CELL, (z - z0) / CELL, 0.5 / CELL
        pen.ellipse([x - r, z - r, x + r, z + r], fill=0)
    room = distance_transform_edt(np.asarray(sheet)) * CELL
    def free(x, z, r=KEEP_OFF):
        i, j = int((z - z0) / CELL), int((x - x0) / CELL)
        return 0 <= i < room.shape[0] and 0 <= j < room.shape[1] and room[i, j] >= r

    # the streets as a net: corners shared between lines join them
    net, width = defaultdict(set), {}
    key = lambda p: (round(p[0] * 2), round(p[1] * 2))
    at = {}
    for f in [] if (city, number) in OPEN else src:
        g, pr = f['geometry'], f['properties']
        if g['type'] != 'LineString' or pr.get('kind') not in ('main', 'street', 'alley'): continue
        pts = [local(p) for p in g['coordinates']]
        for a, b in zip(pts, pts[1:]):
            i, j = key(a), key(b)
            if i == j or not here(a) or not here(b): continue
            at.setdefault(i, a); at.setdefault(j, b)
            net[i].add(j); net[j].add(i)
            width[i, j] = width[j, i] = float(pr.get('width_m') or 3)
    along = set()
    for q in quays:   # the way along the water, a few steps in from the edge
        for d in (-4.5, 4.5) if city in STRANDS else (-1.7, 1.7):
            c = LineString(q).simplify(0.6).offset_curve(d, join_style=1, quad_segs=2)
            for l in getattr(c, 'geoms', [c]):
                pts = [l.interpolate(k * l.length / max(1, round(l.length / 12))).coords[0] for k in range(max(1, round(l.length / 12)) + 1)] if l.length > 24 else []
                for a, b in zip(pts, pts[1:]):
                    i, j = key(a), key(b)
                    if i == j or not free(*a) or not free(*b): continue
                    at.setdefault(i, a); at.setdefault(j, b)
                    net[i].add(j); net[j].add(i)
                    width[i, j] = width[j, i] = 3.4
                    along |= {(i, j), (j, i)}
    # what the class looks at: down each view, from its eye on
    looks, eyes, hills = [], [], []
    # the map draws the town in true metres (maplibre-compat.js: 111195 to a degree), its plan counts 110574 of them northward: a kilometre from
    # the middle that is six metres, and whoever stood in the street before Alexandria's view stood beside it
    drawn = lambda p: (local(p)[0] * 111195 / 111320, local(p)[1] * 111195 / 110574)
    for v in [plan['view'], *(v for k, v in plan.get('views', {}).items() if k != 'forum' or (city, number) in OPEN)]:
        (x, z), b, tilt = drawn(v['center']), math.radians(v.get('bearing', 0)), math.radians(min(80, v.get('pitch', 0)))      # lesson-map.js maxPitch: the map tilts no further
        half = math.tan(math.radians(v.get('fov', 36.87)) / 2)
        far = 360 / half * 40075016 * math.cos(math.radians(lat0)) / (512 * 2 ** v['zoom'])      # the eye from the middle of the picture; views are made for a map 720 pixels high
        off, up = far * math.sin(tilt), far * math.cos(tilt)
        first = max(40, 0.9 * off / math.tan(tilt)) if tilt > 0.1 else off                       # and sees the ground from here
        foot = up * math.tan(max(0.05, tilt - math.atan(half)))                                  # the ground at the picture's lower edge
        if up < 60:              # on a slope that edge lies nearer or further than on the flat
            ground = lambda d: level(city, lng0 + (x + math.sin(b) * (d - off)) / kx, lat0 - (z - math.cos(b) * (d - off)) / ky)
            here_, flat_ = ground(off), foot
            foot = next((d for d in np.arange(0.6 * flat_, 1.7 * flat_, 0.5) if (up + here_ - ground(d)) * flat_ <= up * d), flat_)
            if os.environ.get('SAY'): print(city, 'edge', round(flat_), round(foot), file=sys.stderr)
        eyes.append((x - math.sin(b) * off, z + math.cos(b) * off, up, math.sin(b), -math.cos(b), foot, half * 16 / 9, foot / math.tan(max(0.05, tilt - math.atan(half))), math.sin(tilt), math.cos(tilt)))      # and how high it is over the ground at that edge
        hills.append(horizon(city, eyes[-1], lambda q: (lng0 + q[0] / kx, lat0 - q[1] / ky), v['center']))
        looks += [(x + math.sin(b) * (d - off), z - math.cos(b) * (d - off)) for d in (first, first + 60, first + 130, first + 220)]
    # the strip under each picture's lower edge stays empty: who stands there is a head without a body
    for e in eyes:
        x, z, s_, c_ = e[0], e[1], e[3], e[4]
        a, b = edge_strip(e)
        if not b: continue
        pen.polygon([((x + s_ * d - c_ * o * half_at(e, d) * WIDEST - x0) / CELL, (z + c_ * d + s_ * o * half_at(e, d) * WIDEST - z0) / CELL) for d, o in ((a, -1), (a, 1), (b, 1), (b, -1))], fill=0)
    room = distance_transform_edt(np.asarray(sheet)) * CELL
    def tall(m):
        """How high a landmark stands, by its parts: a tent hides less than a palace."""
        tops = [o['y1'] if 'y1' in o else o.get('y0', 0) + o['h'] if 'h' in o else o.get('y', 0) for o in m.get('parts') or []]
        return max(tops) if tops and max(tops) > 1 else 9
    built = [(Polygon([local(p) for p in l['polygon']]), l.get('floors', 2) * 3.2 + 1.5) for l in plan['lots']] + [(Polygon([local(p) for p in m['polygon']]), tall(m)) for m in plan['landmarks'] if m.get('polygon')]
    built = [(p if p.is_valid else p.buffer(0), h) for p, h in built]
    houses = STRtree([p for p, _ in built])
    def from_eye(e, x, z):
        """How far ahead of an eye a spot lies and how far aside, None outside its picture."""
        dx, dz = x - e[0], z - e[1]
        ahead, aside = dx * e[3] + dz * e[4], dz * e[3] - dx * e[4]
        return (ahead, aside) if ahead > max(1, e[5]) and abs(aside) < half_at(e, ahead) else None
    def sunk(k, x, z):
        """How many metres of whoever stands there are behind the ground itself, the edge of a bank or a rise."""
        q = from_eye(eyes[k], x, z)
        if not q or q[0] > 170: return 0
        i, j = min(len(hills[k]) - 1, max(0, int((q[1] / q[0] / eyes[k][6] + 1) / 2 * len(hills[k])))), int(math.hypot(*q) / 2)
        return hills[k][i][j] if j < len(hills[k][i]) else 0
    def seen(e, x, z, high=1.2):
        """No house before it: every one on the way must stay under the line to somebody's chest."""
        if sunk(eyes.index(e), x, z) > 0.4: return False
        way = LineString([(e[0], e[1]), (x, z)])
        for k in houses.query(way, 'intersects'):
            p, h = built[k]
            t = way.project(Point(x, z)) - way.intersection(p).distance(Point(x, z))
            if e[7] + (high - e[7]) * t / max(way.length, 0.1) < h: return False
        return True
    # where a view opens on: ground one really sees from there, the nearer the more of it. Chosen without the roofs, Paris had its people under the eaves and an empty street
    first_look, looks_of = [], []
    for e in eyes:
        spots, tries = [], 0
        while len(spots) < 16 and tries < 1500:
            tries += 1
            d = max(1, e[5]) * 1.1 + 95 * rnd.random() ** 1.6
            o = rnd.uniform(-0.92, 0.92) * half_at(e, d)
            x, z = e[0] + e[3] * d - e[4] * o, e[1] + e[4] * d + e[3] * o
            if here((x, z)) and free(x, z, 0.8) and seen(e, x, z): spots.append((x, z))
        first_look += spots
        looks_of.append(spots)
    def close_to(k, x, z):
        """In the front of the k-th picture, the 70 m one looks at."""
        q = from_eye(eyes[k], x, z)
        return bool(q) and q[0] < max(1, eyes[k][5]) + 70
    def halved(x, z, high=1.6):
        """From some view a roof, the corner of a house or the picture's own side cuts it in two."""
        for e in eyes:
            dx, dz = x - e[0], z - e[1]
            ahead, aside = dx * e[3] + dz * e[4], dz * e[3] - dx * e[4]
            if not max(1, e[5]) < ahead < 90: continue
            if 0.985 * half_at(e, ahead) - 0.6 < abs(aside) < WIDEST * half_at(e, ahead) + 0.6: return True      # (a window may be wider than 16 to 9)
            if abs(aside) < half_at(e, ahead):
                l, r = ((x - e[4] * o, z + e[3] * o) for o in (-0.55, 0.55))
                if len({seen(e, *l, high), seen(e, x, z, high), seen(e, *r, high)}) > 1: return True
        if any(0.25 < sunk(k, x, z) < high + 0.4 for k in range(len(eyes))): return True
        return any(from_eye(e, x, z) and from_eye(e, x, z)[0] < 130 and seen(e, x, z, 0.1) != seen(e, x, z, high) for e in eyes)
    def in_line(a, b, wide=0.44, tall=1.7, over=0.5, deep=0):
        """Two people (or stalls) of whom one hides the other from where a view opens."""
        for e in eyes:
            p, q = from_eye(e, *a), from_eye(e, *b)
            if not p or not q: continue
            (near, l0), (far, l1) = sorted((p, q))
            if far > 130: continue
            if abs(l0 / near - l1 / far) * far < wide and e[7] - (e[7] - tall) * (far - deep) / (near + deep) > over: return True
        return False
    trunks = [local((t['lng'], t['lat'])) for t in plan['trees']]
    trunks = [t for t in trunks if any(q and q[0] < 120 for e in eyes for q in [from_eye(e, *t)])]
    def crowned(x, z):
        """A trunk behind them ends on their head."""
        for e in eyes:
            p = from_eye(e, x, z)
            if not p or p[0] > 70: continue
            for t in trunks:
                q = from_eye(e, *t)
                if q and q[0] > p[0] and abs(p[1] / p[0] - q[1] / q[0]) * p[0] < 0.45 and 1.2 < e[7] * (1 - p[0] / q[0]) < 2.2: return True
        return False
    def pull(x, z):
        far = [(x - a) ** 2 + (z - b) ** 2 for a, b in looks]
        return 0.12 + sum(math.exp(-2 * d / NEAR_M ** 2) for d in far) + 9 * sum(math.exp(-2 * d / 75 ** 2) for d in far)
    # a town is not equally busy everywhere: some corners are full, the next stretch is empty
    mood = {}
    def busy(x, z):
        k = (int(x // 38), int(z // 38))
        if (city, number) in OPEN: return 1.2
        if k not in mood: mood[k] = random.Random(f'{city} {k}').choices((0.04, 0.5, 1.2, 3), (4, 3, 3, 2))[0]
        return max(mood[k], 0.35) if any((x - a) ** 2 + (z - b) ** 2 < 45 ** 2 for a, b in looks) else mood[k]
    edges = [(i, j) for (i, j) in width if i < j]
    def weight(e):
        a, b = at[e[0]], at[e[1]]
        return math.dist(a, b) * min(12, width[e]) ** 1.3 * pull((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) * busy((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) ** 0.5 * (4 if e in along else 1)
    weights = [weight(e) for e in edges]
    close = {q: sorted(range(len(edges)), key=lambda k: math.dist(at[edges[k][0]], q) + math.dist(at[edges[k][1]], q))[:8] for q in first_look}

    def side(line, d):
        s = line.offset_curve(-d, join_style=1, quad_segs=2)   # to the right in x east, z south, and back again on the other
        return list(s.coords) if s.geom_type == 'LineString' and s.length > line.length * 0.6 else None

    sq = plan.get('squares') or {}
    if (city, number) in OPEN: sq = next(o['geometry'] for o in plan['open_ground'] if o['name'] == OPEN[city, number])
    squares = [Polygon([local(p) for p in q[0]]).buffer(0) for q in ([sq['coordinates']] if sq.get('type') == 'Polygon' else sq.get('coordinates', [])) if q and len(q[0]) > 3]
    def across():
        """A way over a square, from anywhere on it to anywhere else."""
        g = rnd.choices(squares, [q.area for q in squares])[0]
        west, north, east, south = g.bounds
        a, b = ((rnd.uniform(west, east), rnd.uniform(north, south)) for _ in range(2))
        far = math.dist(a, b)
        if not 24 < far < 170 or (city, number) in OPEN and not (here(a) and here(b)) or not g.contains(Point(a)) or not g.contains(Point(b)) or rnd.random() > pull((a[0] + b[0]) / 2, (a[1] + b[1]) / 2): return None
        return LineString([a, b])
    open_ = min(0.45, sum(q.area for q in squares) / 90000) if squares else 0
    if (city, number) in OPEN: open_ = 1

    def bunches(n, length, abreast, sizes=(1, 6, 5, 2)):
        """n people along a round of so many metres, alone, in twos and threes, with open road between: [metres along it, metres aside] each."""
        groups, left = [], n
        while left > 0:
            g = min(left, rnd.choices((1, 2, 3, 4), sizes)[0])
            groups.append(g); left -= g
        for _ in range(12):   # some follow close, some far; never through each other
            starts = sorted(rnd.uniform(0, length) for _ in groups)
            if all((b - a) % length > 4.5 for a, b in zip(starts, starts[1:] + starts[:1])) or len(starts) == 1: break
        else: starts = [(k + rnd.uniform(0, 0.5)) * length / len(groups) for k in range(len(groups))]
        out = []
        for g, s in zip(groups, starts):
            for k in range(g):
                row, two = k // 2, abreast and (k % 2 or k + 1 < g)
                back = row * 1.6 + rnd.uniform(-0.22, 0.22) if abreast else k * 1.35 + rnd.uniform(0, 0.25)
                aside = (0.36 if k % 2 else -0.36) if two else rnd.uniform(-0.15, 0.15) if abreast else 0
                out += [round((s - back) % length * 10), round(aside * 10)]
        return out

    more = 1 + 0.4 * (open_ > 0.4)      # a great square swallows a crowd
    lull_ = {}
    def lull(x, z):
        """How many of those who would stand here do: on open ground they come in clumps, with empty ground between."""
        k = (int(x // 13), int(z // 13))
        if k not in lull_: lull_[k] = random.Random(f'lull {city} {k}').choices((0, 0.15, 1), (5, 2, 3))[0]
        return lull_[k] if any(q.contains(Point(x, z)) for q in squares) else max(lull_[k], 0.35)
    # first the stalls, the carts and the animals that wait, each with its keeper: the people go round them
    stalls, carts, waiting, trains = MARKET.get(city, (0, 0, 0, []))
    things, placed, keepers = [], [], []
    def away(x, z):
        """Which way the open ground lies from a spot, radians; None where no wall is near."""
        i, j = int((z - z0) / CELL), int((x - x0) / CELL)
        if not (4 <= i < room.shape[0] - 4 and 4 <= j < room.shape[1] - 4): return None
        gx, gz = room[i, j + 4] - room[i, j - 4], room[i + 4, j] - room[i - 4, j]
        return math.atan2(gx, gz) if math.hypot(gx, gz) > 0.9 else None
    def anywhere(tight=30):
        if first_look and rnd.random() < 0.15:
            q, tight = rnd.choice(first_look), rnd.choice((3, 7, tight))
            return q[0] + rnd.gauss(0, tight), q[1] + rnd.gauss(0, tight)
        if squares and (rnd.random() < 0.4 or not edges):
            g = rnd.choices(squares, [q.area for q in squares])[0]
            west, north, east, south = g.bounds
            x, z = rnd.uniform(west, east), rnd.uniform(north, south)
            return (x, z) if g.contains(Point(x, z)) and rnd.random() < pull(x, z) else None
        if not edges: return None
        i, j = edges[rnd.choices(range(len(edges)), weights)[0]]
        t, w, a, b = rnd.random(), width[i, j], at[i], at[j]
        o = rnd.choice((-1, 1)) * rnd.uniform(0.15, 0.45) * w / math.dist(a, b)
        return a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) * o, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) * o
    turned = lambda x, z, way, side, ahead: (x + math.cos(way) * side + math.sin(way) * ahead, z - math.sin(way) * side + math.cos(way) * ahead)
    clear = lambda x, z, way, hw, back, front, r=0.2: all(free(*turned(x, z, way, a, b), r) for a in np.linspace(-hw, hw, 4) for b in np.linspace(-back, front, 6))
    def thing(kind, x, z, way): things.extend([kind, round(x * 10), round(z * 10), round(math.degrees(way) % 360)])
    def taken_by(x, z, way, hw, back, front):
        placed.append((*turned(x, z, way, 0, (front - back) / 2), math.hypot(hw, (front + back) / 2)))
        pen.polygon([((p - x0) / CELL, (q - z0) / CELL) for p, q in (turned(x, z, way, a, b) for a, b in ((-hw, -back), (hw, -back), (hw, front), (-hw, front)))], fill=0)
    def apart(x, z, r): return all(math.dist((x, z), p[:2]) > r + p[2] for p in placed)
    # nobody sells where people come off a bridge
    mouths = []
    for m in plan['landmarks']:
        turn, (cx, cz) = math.radians(m.get('bearing', 0)), local(m['center'])
        for o in m.get('parts') or []:
            if o['t'] == 'bridge' and o['w'] >= 5:
                mouths += [(cx + math.sin(turn) * a + math.cos(turn) * b, cz - math.cos(turn) * a + math.sin(turn) * b, o['w'] / 2 + 7) for a, b in ((o['a0'], o['b0']), (o['a1'], o['b1']))]
    # the market roofs the plan has of its own (Carthage) are stalls like these
    stood = [(STALL, *local(m['center'])) for m in plan['landmarks'] if any(o['t'] == 'box' and 1.8 < o.get('y0', 0) < 3.5 and max(o['la'], o['lb']) < 7 for o in m.get('parts') or [])]
    def awnings(x, z, wide=3.3, over=0.1):
        """One awning before the other, from where a view opens."""
        return any(math.dist((x, z), q[1:3]) < 25 and in_line((x, z), q[1:3], wide, 2.4, over, 0.9) for q in stood)
    # over a shop hangs an awning of its own (vernacular.js, up to 1.4 m deep): no stall under it where a view opens
    fronts = []
    for l in plan['lots']:
        if not l.get('shops') or city == 'rome': continue      # (there few have one, and higher up)
        ring = [local(p) for p in l['polygon']]
        fronts += [LineString(w).buffer(1.9, cap_style=2) for k, w in enumerate(zip(ring, ring[1:] + ring[:1])) if k not in l.get('shared', []) and math.dist(*w) > 3]
    hung = STRtree([g.buffer(-0.25) for g in fronts])            # 1.6 m deep, and lower than a head at its edge
    def under(x, z): return len(hung.query(Point(x, z), 'dwithin', distance=0.8)) and any(q and q[0] < 70 for e in eyes for q in [from_eye(e, x, z)])
    shades, cloths = STRtree(fronts), [g.centroid.coords[0] for g in fronts]
    cloths = [c for c in cloths if any(math.dist(c, q) < 60 for q in first_look)]
    def edge(x, z):
        """At the lower edge of a picture: of a stall there one sees the awning and nothing under it."""
        for e in eyes:
            dx, dz = x - e[0], z - e[1]
            ahead, aside = dx * e[3] + dz * e[4], dz * e[3] - dx * e[4]
            if min(0.55, 0.94 - 5.5 / e[7]) * e[5] < ahead < 1.13 * e[5] + 1.5 and abs(aside) < half_at(e, ahead) * WIDEST + 1.5: return True
        return False
    n, tries, rows, put_ = 0, 0, [], []
    least, views_ = lambda k: FULL.get(city, 2) if k == min(1, len(eyes) - 1) else 2, [k for k, q in enumerate(looks_of) if len(q) > 7 and stalls]      # a street or a square one looks into has its stalls
    quiet = [(*local(l['center']), QUIET[city][l['name']]) for l in plan['landmarks'] if l['name'] in QUIET.get(city, {})]
    hush = lambda x, z: any(math.dist((x, z), q[:2]) < q[2] for q in quiet)  # noqa: E731
    views_ = [k for k in views_ if not all(hush(*q) for q in looks_of[k])]
    def staged(k):
        """The middle of the open ground in a picture: a sale there, or everybody stands along the edge round nothing."""
        e, best = eyes[k], (0, None)
        for _ in range(500):
            d = max(1, e[5]) * 1.25 + rnd.uniform(0, 42)
            o = rnd.uniform(-0.6, 0.6) * half_at(e, d)
            x, z = e[0] + e[3] * d - e[4] * o, e[1] + e[4] * d + e[3] * o
            if not here((x, z)) or not free(x, z, 5) or not seen(e, x, z): continue
            i, j = int((z - z0) / CELL), int((x - x0) / CELL)
            good = min([room[i, j], 12] + [math.dist((x, z), q[1:3]) for q in stood]) - 0.12 * abs(o) - 0.1 * (d - e[5])
            if good > best[0]: best = (good, (x, z, math.atan2(e[0] - x, e[1] - z) + rnd.choice((-1, 1)) * rnd.uniform(0.7, 1.1)))
        return best[1]
    def cut(x, z, way):
        """From some view a roof or the corner of a house takes a part of the stall away."""
        corners = [turned(x, z, way, a, b) for a in (-1.5, 1.5) for b in (-0.8, 1.2)]
        return any(halved(*c, 2.4) for c in corners) or any(len({seen(e, *c, 1.8) for c in corners}) > 1 for e in eyes if from_eye(e, x, z) and from_eye(e, x, z)[0] < 90)
    def set_up(x, z, way, buyers):
        stood.append((STALL, x, z)); thing(STALL, x, z, way); taken_by(x, z, way, 1.15, 0.72, 1.15)
        keepers.append((*turned(x, z, way, rnd.uniform(-0.3, 0.3), -0.82), math.degrees(way), rnd.choice((2, 3, 1, 12, 12))))
        for side_ in rnd.sample((-0.75, 0.05, 0.8, 1.75, -1.7), buyers): keepers.append((*turned(x, z, way, side_, 1.5 + rnd.uniform(0, 0.3) - 0.25 * (abs(side_) > 1)), math.degrees(way) + 180 - side_ * 14, rnd.choice((2, 0, 4, 5) if abs(side_) < 1 else (0, 4))))
    for k in views_:
        p = staged(k)
        if p and not cut(*p) and not awnings(*p[:2]) and clear(*p, 1.15, 1.3, 2.4): set_up(*p, 2); n += 1
    kinds = [t[0] for t in trains if t[0] != CART] or [HORSE]
    def left(k, x, z, way):
        """A cart with what draws it, or an animal, left waiting, with who minds it."""
        hw, back = HALF[k]
        front = 3.6 if k == CART else back
        thing(k, x, z, way)
        if k == CART: thing(rnd.choice((HORSE, HORSE, MULE)), *turned(x, z, way, 0, 2.35), way)
        taken_by(x, z, way, hw, back, front)
        # beside or before its head, where neither hides the other
        head, side_ = turned(x, z, way, 0, front - 0.15), rnd.choice((-1, 1))
        stand_ = [turned(x, z, way, a * side_, b) for a, b in ((0.5, front + 0.45), (-0.5, front + 0.45), (1.0, front - 0.1), (-1.0, front - 0.1), (0, front + 1.1))]
        by = next((p for p in stand_ if k == CART or not in_line(p, head, 0.75, 1.7, 0.1) and not in_line(p, (x, z), 0.8, 1.7, 0.1)), stand_[0])
        keepers.append((*by, math.degrees(math.atan2(head[0] - by[0], head[1] - by[1])) if k != CART else math.degrees(way) + rnd.uniform(-60, 60), 4))
    # on a square something large in the very front, seen from the side: with people alone that ground stayed bare
    for v in views_ if carts + waiting else []:
        e = eyes[v]
        for _ in range(400):
            k = CART if carts else rnd.choice(kinds)
            d = e[5] * rnd.uniform(1.18, 1.45)
            o = rnd.uniform(-0.35, 0.35) * half_at(e, d)
            x, z = e[0] + e[3] * d - e[4] * o, e[1] + e[4] * d + e[3] * o
            way = math.atan2(e[3], e[4]) + rnd.choice((-1, 1)) * rnd.uniform(1.2, 1.5)
            (hw, back), front = HALF[k], 3.6 if k == CART else HALF[k][1]
            if not here((x, z)) or not free(x, z, 5) or not seen(e, x, z) or not apart(x, z, front + 1) or not clear(x, z, way, hw + 1, back + 1, front + 1.5): continue
            if any(q and q[0] < 90 and abs(math.sin(way) * f[3] + math.cos(way) * f[4]) > 0.75 for f in eyes for q in [from_eye(f, x, z)]) or awnings(*turned(x, z, way, 0, 1.2 if k == CART else 0), 4.2 if k == CART else 2.6): continue
            left(k, x, z, way); break
    known = {}
    def shows(k, x, z):
        """A stall one sees from there, not behind a roof (those counted too: Baghdad's market had two)."""
        if (k, x, z) not in known: known[k, x, z] = close_to(k, x, z) and seen(eyes[k], x, z, 2.4)
        return known[k, x, z]
    lane = []
    def lay_lane(x, z):
        """Two rows of stalls that look at each other over a lane that bends a little, with a gap here and there."""
        on, bend, gap, out = rnd.uniform(0, 2 * math.pi), rnd.uniform(-0.09, 0.09), rnd.uniform(5.2, 6.4), []
        for _ in range(rnd.randint(4, 7)):
            for s in (-1, 1):
                if rnd.random() < 0.16: continue
                q = turned(x, z, on, s * gap / 2 + rnd.uniform(-0.3, 0.3), rnd.uniform(-0.35, 0.35))
                out.append((*q, on - s * math.pi / 2 + rnd.uniform(-0.12, 0.12)))
            x, z = turned(x, z, on, 0, rnd.uniform(2.85, 3.7)); on += bend
        return out
    while n < stalls * crowd and tries < 60000:
        tries += 1
        short = [k for k in views_ if sum(shows(k, *q[1:3]) for q in stood) < least(k)] if tries < 20000 else []
        if short and not lane and city in LANES and tries < 12000: lane = lay_lane(*rnd.choice(looks_of[rnd.choice(short)]))
        laned = bool(lane)
        # a stall draws the next: they stand in rows along a wall, or on a square
        if laned:
            x, z, way = lane.pop(0)
            if not here((x, z)) or not free(x, z, 3.5) or not any(q.contains(Point(x, z)) for q in squares): continue
        elif rows and not short and rnd.random() < 0.2:
            x, z, way = rnd.choice(rows[-4:])
            x, z = turned(x, z, way, rnd.choice((-1, 1)) * rnd.uniform(3.0, 4.2), rnd.uniform(-0.25, 0.25))
            way += rnd.uniform(-0.07, 0.07)
        else:
            p = anywhere()
            if short:
                p, g = rnd.choice(looks_of[rnd.choice(short)]), rnd.choice((2, 6))
                p = (p[0] + rnd.gauss(0, g), p[1] + rnd.gauss(0, g))
            if not p or not here(p): continue
            (x, z), way = p, away(*p)
            if way is None:
                if not any(q.contains(Point(p)) for q in squares) or not free(x, z, 3.5): continue
                way = rnd.randrange(4) * math.pi / 2 + rnd.uniform(-0.2, 0.2)
        if any(math.dist((x, z), q[:2]) < q[2] for q in mouths) or hush(x, z): continue
        near_ = any(math.dist((x, z), q) < 45 for q in first_look)      # the street the class looks into has its sellers, and is a tight squeeze
        # in a street with its back to a wall, and no more than four within 30 m (eight in the towns of the great markets, where no carts go): one must get through
        square = any(q.contains(Point(x, z)) for q in squares) and free(x, z, 3.5)
        if not square and (free(*turned(x, z, way, 0, -3.1 if near_ and not short else -1.9), 0.75) or sum(math.dist((x, z), q[:2]) < 30 for q in put_) >= (8 if stalls > 50 else 4)): continue
        if (awnings(x, z, 2.2, 0.8) if laned else awnings(x, z)) or edge(x, z): continue      # in a lane one stands partly before the next, as in any market
        if near_ and tries > 4500 * bool(short) and len(shades.query(Polygon([turned(x, z, way, a, b) for a, b in ((-1.2, -0.85), (1.2, -0.85), (1.2, 1.2), (-1.2, 1.2))]), 'intersects')): continue
        if near_ and not short and any(math.dist((x, z), c) < 7 and in_line((x, z), c, 2.4, 2.4, 0.1, 0.9) for c in cloths): continue
        if halved(x, z, 2.4) or cut(x, z, way): continue
        # room for who sells behind it, who buys before it, and a way past
        if not apart(x, z, 1.25) or not clear(x, z, way, 1.15, 1.3, 1.2) or not clear(x, z, way, 0.9, -1.4, 2.6 if near_ else 3.4, 0.3): continue
        set_up(x, z, way, rnd.choice((0, 1, 2, 2, 3, 4) if laned else (0, 1, 1, 1, 2)))
        rows.append((x, z, way)); n += 1
        if not square: put_.append((x, z))
        if rnd.random() < 0.25: rows = []        # the row ends
    for k in [CART] * round(carts * crowd) + [rnd.choice(kinds) for _ in range(round(waiting * crowd))]:
        for _ in range(9000):
            p = anywhere(40)
            if not p or not here(p): continue
            (x, z), out_ = p, away(*p)
            if out_ is None: continue
            way = out_ + rnd.choice((-1, 1)) * math.pi / 2 + rnd.uniform(-0.12, 0.12)       # along the wall, as one leaves a cart
            hw, back = HALF[k]
            front = 3.6 if k == CART else back
            # not right at the picture's lower edge, where only its back shows, nor seen from straight behind or before
            if any(q and q[0] < 90 and (q[0] < 1.3 * e[5] or abs(math.sin(way) * e[3] + math.cos(way) * e[4]) > 0.75) for e in eyes for q in [from_eye(e, x, z)]): continue
            if any(halved(*turned(x, z, way, 0, b), 1.5) for b in (-back, front)): continue
            if awnings(*turned(x, z, way, 0, 1.2 if k == CART else 0), 4.2 if k == CART else 2.6): continue      # nor before or behind a stall: it stood in it
            over = lambda a, b: turned(x, z, out_, a, b)
            if not apart(x, z, max(hw, front)) or not clear(x, z, way, hw + 0.1, back, front) or not all(free(*over(a, hw + b), 0.4) for a in (-1.5, 0, 1.5) for b in (1.0, 1.8, 2.6)): continue
            left(k, x, z, way)
            break
    room = distance_transform_edt(np.asarray(sheet)) * CELL
    apart_, keepers = keepers, []
    for q in apart_:
        if free(q[0], q[1], 0.2) and not any(math.dist(q[:2], o[:2]) < 12 and in_line(q[:2], o[:2]) for o in keepers): keepers.append(q)
    # and in the front of every picture some life: one to every 45 square metres one sees there, twenty at the most. Fewer, each with its own
    # outline: forty were a crowd in which no one was anybody
    ask = []
    for k, e in enumerate(eyes):
        f, hits = max(1, e[5]), 0
        for _ in range(250):
            d = rnd.uniform(f, f + 70)
            half_ = half_at(e, d)
            o = rnd.uniform(-1, 1) * half_
            x, z = e[0] + e[3] * d - e[4] * o, e[1] + e[4] * d + e[3] * o
            hits += 2 * half_ * (here((x, z)) and free(x, z) and seen(e, x, z))
        ask.append(min(20, hits / 250 * 70 / 45) if len(looks_of[k]) > 7 else 0)
    # their corners are kept free of the walks: in a narrow street the rounds took every foot of it and nobody could stand
    kept = [[] for _ in eyes]
    # on a square the very front of the picture is a small part of the ground, and by chance alone nobody stood in it: two corners there come first
    fore = []
    for k, e in enumerate(eyes):
        if not ask[k] or not e[5]: continue
        for _ in range(600):
            if sum(from_eye(e, *q) is not None and from_eye(e, *q)[0] < 1.5 * e[5] for q in fore) > 1: break
            d = e[5] * rnd.uniform(1.13, 1.3)
            o = rnd.uniform(-0.6, 0.6) * half_at(e, d)
            x, z = e[0] + e[3] * d - e[4] * o, e[1] + e[4] * d + e[3] * o
            if here((x, z)) and free(x, z, 4) and seen(e, x, z) and all(math.dist((x, z), q) > 9 for q in fore): kept[k].append((x, z)); fore.append((x, z))
    for k, a in enumerate(ask):
        for _ in range(2500):      # a knot, and quiet ground to the next
            if len(kept[k]) + sum(close_to(k, *q) for l in kept[:k] for q in l) >= min(8, a / 2.4): break      # two views down one street share them
            m = len(kept[k]) % 3
            (x, z), g = kept[k][-m] if m else rnd.choice(looks_of[k]) if looks_of[k] else (0, 0), 6 if m else rnd.choice((3, 9))
            x, z = x + rnd.gauss(0, g), z + rnd.gauss(0, g)
            i, j = int((z - z0) / CELL), int((x - x0) / CELL)
            if here((x, z)) and free(x, z, 1.35) and (room[i, j] < 2.3 or room[i, j] > 5) and close_to(k, x, z) and seen(eyes[k], x, z) and not halved(x, z) and all(math.dist((x, z), q) > APART + 1.5 for l in kept for q in l) and (len(kept[k]) % 3 == 0 and all(math.dist((x, z), q) > 12 for l in kept for q in l) or len(kept[k]) % 3 and math.dist((x, z), kept[k][-(len(kept[k]) % 3)]) < 11): kept[k].append((x, z))
    whole = room
    for x, z in (q for l in kept for q in l):
        c, r_ = ((x - x0) / CELL, (z - z0) / CELL), 1.15 / CELL
        pen.ellipse([c[0] - r_, c[1] - r_, c[0] + r_, c[1] + r_], fill=0)
    room = distance_transform_edt(np.asarray(sheet)) * CELL
    trains = [t for t in trains if rnd.random() < 1.5 * crowd] if crowd < 1 else list(trains)
    CLOCK = np.arange(42, 400, 17.0)
    def goes(w):
        """Where everybody of a round is at each moment of CLOCK: moments x people x 2."""
        p = np.array(w['p'], float).reshape(-1, 2) / 10
        p = np.concatenate([p, p[:1]]); far = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
        begin, aside = np.array(w['f'][::2] + w.get('b', [])[1::2]), np.array(w['f'][1::2] + [0] * (len(w.get('b', [])) // 2))      # its animals too
        s = (begin[None] / 10 + CLOCK[:, None] * w['v']) % far[-1]
        at_, on = np.stack([np.interp(s, far, p[:, k]) for k in (0, 1)], -1), np.stack([np.interp((s + 0.5) % far[-1], far, p[:, k]) for k in (0, 1)], -1)
        u = on - at_; u /= np.maximum(np.hypot(u[..., 0], u[..., 1]), 1e-6)[..., None]
        side_ = aside[None] / 10
        return at_ + np.stack([u[..., 1] * side_, -u[..., 0] * side_], -1)
    def hides(own, others):
        """The share of the moments somebody of `own` is seen with another right before or behind them."""
        rest, worst = np.concatenate(others or [own], 1), 0      # without others: those of the round itself
        for e in eyes:
            def rel(a):
                d = a - np.array(e[:2]); return d @ np.array([e[3], e[4]]), d @ np.array([-e[4], e[3]])
            (d0, l0), (d1, l1) = rel(own), rel(rest)
            in0, in1 = (d0 > max(1, e[5])) & (d0 < 110), (d1 > max(1, e[5])) & (d1 < 110)
            a, b, c, d = d0[:, :, None], l0[:, :, None], d1[:, None], l1[:, None]
            with np.errstate(divide='ignore', invalid='ignore'):
                near, far = np.minimum(a, c), np.maximum(a, c)
                hit = in0[:, :, None] & in1[:, None] & (np.abs(b / a - d / c) * far < 0.44) & (e[7] - (e[7] - 1.7) * far / near > np.where(far < 45, 0.3, 0.6))
            if not others: hit &= ~np.eye(own.shape[1], dtype=bool)[None]
            if in0.sum() > 3: worst = max(worst, hit.any(2).sum() / in0.sum())
        return worst
    walks, walking, tries, lanes, led, on_screen = [], 0, 0, [], 0, []
    while walking < WALKERS * more * crowd and tries < 14000 and (edges or open_ == 1):
        tries += 1; led += 1
        if trains and led > 500: trains, led = trains[1:], 0        # no street here is wide enough for this one
        train = trains[0] if trains else None
        wide_ = max(HALF[k][0] for k in train) if train else 0
        e = None
        if rnd.random() < open_:
            line, w = across(), 7
            if line is None: continue
        else:
            e = rnd.choices(range(len(edges)), weights)[0]
            i, j = edges[e] if rnd.random() < 0.5 else edges[e][::-1]
            if rnd.random() < 0.2:    # a street the class looks into is never empty
                q = rnd.choice(first_look)
                e = rnd.choice(close[q])
                i, j = edges[e] if rnd.random() < 0.5 else edges[e][::-1]
            weights[e] *= 0.9          # a street where nobody can go is asked less and less; one that works gets its share back
            want, w = rnd.uniform(60, 190), width[i, j]
            way, long, begin = [i, j], math.dist(at[i], at[j]), rnd.random() * math.dist(at[i], at[j])   # they set out anywhere along it
            while long < begin + want:
                a, b = way[-2], way[-1]
                on_ = [n for n in net[b] if n not in way]
                if not on_: break
                u = (at[b][0] - at[a][0], at[b][1] - at[a][1])
                ahead = lambda n: (u[0] * (at[n][0] - at[b][0]) + u[1] * (at[n][1] - at[b][1])) / (math.hypot(*u) * math.dist(at[n], at[b]))
                n = rnd.choices(on_, [max(0.02, 1.05 + ahead(n)) ** 2 * width[b, n] for n in on_])[0]
                way.append(n); long += math.dist(at[b], at[n]); w = min(w, width[b, n])
            line = LineString([at[k] for k in way])
            begin = max(0, min(begin, line.length - want))
            line = LineString([line.interpolate(begin + k * min(want, line.length) / 40) for k in range(41)]).simplify(0.05)   # straight is straight, or the offset falls apart
        d = rnd.uniform(0.45, max(0.5, min(5.5, w / 2 - 0.7)))
        if train: d = max(d, 2.3 if CART in train else 1.0 if train == [MULE] else 1.5)
        out, home = side(line, d), side(line, -d)
        if not out or not home: continue
        if math.dist(home[0], out[0]) < math.dist(home[-1], out[0]): home = home[::-1]
        def steps(c):
            l = LineString(c); n = max(2, round(l.length / 2.5))
            return [l.interpolate(k / n, normalized=True).coords[0] for k in range(n + 1)]
        a, b = steps(out), steps(home)[::-1]
        # the longest stretch with nothing in the way on either side
        n = min(len(a), len(b))
        berth = max(KEEP_OFF, wide_ + 0.3, 1.15 if train else 0)      # the driver goes beside the animal's head, not before it
        ok = [free(*a[round(k * (len(a) - 1) / (n - 1))], berth) and free(*b[round(k * (len(b) - 1) / (n - 1))], berth) for k in range(n)]
        best, k0 = (0, 0), None
        for k, good in enumerate(ok + [False]):
            if good and k0 is None: k0 = k
            if not good and k0 is not None: best, k0 = max(best, (k - k0, k0)), None
        if best[0] < 9: continue
        lo, hi = best[1] / (n - 1), (best[1] + best[0] - 1) / (n - 1)
        cut = lambda c: c[round(lo * (len(c) - 1)):round(hi * (len(c) - 1)) + 1]
        loop = cut(a) + cut(b)[::-1]
        if train:       # an animal does not turn on its heel: round in a half circle at either end
            def bend(p, q, before):
                m, r, u = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), math.dist(p, q) / 2, math.atan2(p[1] - q[1], p[0] - q[0])
                turn = 1 if math.cos(u + math.pi / 2) * (p[0] - before[0]) + math.sin(u + math.pi / 2) * (p[1] - before[1]) > 0 else -1
                return [(m[0] + math.cos(u + turn * t * math.pi / 7) * r, m[1] + math.sin(u + turn * t * math.pi / 7) * r) for t in range(1, 7)]
            a, b = cut(a), cut(b)[::-1]
            loop = a + bend(a[-1], b[0], a[-2]) + b + bend(b[-1], a[0], b[-2])
        if train and not all(free(*p, berth + 0.3) for p in loop): continue      # its head goes ahead of its middle: into a tent, at a turn
        if not all(free((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, berth - 0.1) and free(*p, berth - 0.1) for p, q in zip(loop, loop[1:] + loop[:1])): continue   # nor a corner clipped between two steps
        length = LineString(loop + loop[:1]).length
        # nobody goes along in the lane of an animal; over it they may
        line, own_ = LineString(loop + loop[:1]), max(wide_, 0.2)
        if any(line.dwithin(l, o + own_ + 0.3) and line.intersection(l.buffer(o + own_ + 0.3, quad_segs=2)).length > (0 if train else 0.14 * length) for l, o in lanes): continue
        if train:
            # close before a view one sees nothing but its back
            if any(q and q[0] < 1.45 * e_[5] for e_ in eyes for p in loop[::3] for q in [from_eye(e_, *p)]): continue
            s, b_ = rnd.uniform(0, length), []
            for k, kind in enumerate(train):
                back = 0.9 + sum(LONG[q] for q in train[:k]) + (LONG[CART] - LONG[HORSE] if kind == CART else 0)
                b_ += [kind, round((s - back) % length * 10)]
            # the driver goes on the side where they hide the animal least
            walks.append({'n': 1, 'f': [round(s * 10), 8], 'b': b_, 'v': round(rnd.uniform(0.85, 1.05), 2), 'p': [round(c * 10) for p in loop for c in p]})
            walks[-1]['f'][1] = min((8, -8), key=lambda o: hides(goes({**walks[-1], 'f': [round(s * 10), o]}), []))
            on_screen.append(goes(walks[-1])); lanes.append((line, wide_)); walking += 1; trains, led = trains[1:], 0
            continue
        people = max(rnd.choice((1, 2, 2, 3)), min(6, round(length / rnd.uniform(28, 60) * min(1.5, 0.5 + w / 8))))
        wide = d > 0.95 and all(free(x, z, KEEP_OFF + 0.36) for x, z in loop)
        if e is None: people = rnd.choice((2, 2, 3, 3, 4, 5))       # over a square they go in a few companies, not strung out evenly
        go = {'n': people, 'f': bunches(people, length, wide, (1, 4, 4, 4) if e is None else (1, 6, 5, 2)), 'v': round(rnd.uniform(0.85, 1.3), 2), 'p': [round(c * 10) for p in loop for c in p]}
        # where a view opens they must not go behind each other all the time: looked at every 17 s of the first six minutes
        if len(eyes) and any(from_eye(e, *p) and from_eye(e, *p)[0] < 110 for e in eyes for p in loop[::4]):
            own = goes(go)
            if people > 1 and hides(own, []) > 0.2:      # in file down the view they are one tall figure: two abreast at most
                people = 2 if wide else 1
                go = {**go, 'n': people, 'f': bunches(people, length, True, (0, 1, 0, 0)) if wide else go['f'][:2]}
                own = goes(go)
            if on_screen and hides(own, on_screen) > 0.17: continue
            # behind a low roof they are heads that sit on it
            if any(len(hung.query(LineString([p, r_]), 'dwithin', distance=0.55 if wide else 0.3)) and any(q and q[0] < 70 for e_ in eyes for q in [from_eye(e_, *p)]) for p, r_ in zip(loop, loop[1:] + loop[:1])): continue
            parts = [p for p in loop[::3] if any(q and q[0] < 60 for e_ in eyes for q in [from_eye(e_, *p)])]
            if sum(halved(*p) for p in parts) > 0.15 * len(parts): continue
            on_screen.append(own)
        walks.append(go); walking += people
        if e is not None: weights[e] /= 0.93

    # over the bridges: the deck's own height goes with every step (monuments.js bridge), above the ground its landmark stands on
    decks = []
    for k, m in enumerate([m for m in plan['landmarks'] if m.get('parts') and len(m.get('polygon') or []) >= 3]):   # as street-scene.js counts them
        for o in m['parts']:
            if o['t'] != 'bridge' or o['w'] < 5: continue
            long, turn, (cx, cz) = math.hypot(o['a1'] - o['a0'], o['b1'] - o['b0']), math.radians(m.get('bearing', 0)), local(m['center'])
            ux, uz = (o['a1'] - o['a0']) / long, (o['b1'] - o['b0']) / long
            low, hw = o.get('low', 0.3), o['w'] / 2
            def deck(q):
                t = min(max(q / long, 0), 1)
                return low + (o['y'] - low) * (min(1, min(q, long - q) / (long * 0.12)) if o.get('flat') else max(0, math.sin(math.pi * t)) ** o.get('hump', 0.6))
            side_ = hw - (o['kerb'] if o.get('kerb') else o['houses']['deep'] - o['houses'].get('out', 0) + 0.7 if o.get('houses') else 1.0)
            # a drawbridge that stands open is no way across: they turn at its foot
            half = long / 2 - long / o['spans'] / 2 - 1.5 if o.get('leaves') else long
            for a, b in ([(0.8, half), (long - half, long - 0.8)] if o.get('leaves') else [(0.8, long - 0.8)]):
                for _ in range(max(2, round((b - a) * side_ / 45))):
                    v = rnd.uniform(0.4, max(0.45, side_))
                    n = max(3, round((b - a) / 2.5))
                    way = [(a + (b - a) * q / n, v) for q in range(n + 1)]
                    way += [(q, -v) for q, _ in way[::-1]]
                    def at_(q, v):
                        a_, b_ = o['a0'] + ux * q - uz * v, o['b0'] + uz * q + ux * v
                        return cx + math.sin(turn) * a_ + math.cos(turn) * b_, cz - math.cos(turn) * a_ + math.sin(turn) * b_
                    n_ = max(2, min(8, round((b - a) / rnd.uniform(8, 17))))
                    decks.append({'on': k, 'n': n_, 'f': bunches(n_, 2 * (b - a), v > 0.95 and v < side_ - 0.4), 'v': round(rnd.uniform(0.8, 1.2), 2),
                                  'p': [round(c * 10) for q, v in way for c in at_(q, v)], 'h': [round(deck(q) * 100) for q, _ in way]})

    room = whole
    # people who stand: knots of two to five that talk, somebody at a wall or a shop with a buyer or two before them, a few who
    # wait alone. Knots draw knots: a spot where some stand gets more, the next stretch none.
    stands, acts, tries, weights = [], [], 0, [weight(e) for e in edges]
    taken = STRtree([LineString([(q['p'][k] / 10, q['p'][k + 1] / 10) for k in range(0, len(q['p']), 2)]) for q in walks]) if walks else None
    for x, z, way, act in keepers: stands.append([round(x * 10), round(z * 10), round(way % 360)]); acts.append(act)
    placed, hot = [q[:2] for q in keepers], []       # the knots, and the spots that draw more
    LISTEN, TELL, HAGGLE, CALL, WAIT, STOOP, *_, SIT, CHIN, LEAN = range(13)      # build_people.py STANDS; between them what people.js puts in their stead
    near_walk = lambda x, z, r: taken is not None and len(taken.query(Point(x, z), 'dwithin', distance=r))
    def spot():
        if first_look and rnd.random() < 0.15:
            (x, z), wide_ = rnd.choice(first_look), rnd.choice((2.5, 12))
            return x + rnd.gauss(0, wide_), z + rnd.gauss(0, wide_)
        if hot and rnd.random() < (0.6 if edges else 0.3):
            (x, z), a, d = rnd.choice(hot), rnd.uniform(0, 2 * math.pi), abs(rnd.gauss(0, 5)) + 1.8
            return x + math.cos(a) * d, z + math.sin(a) * d
        if squares and (rnd.random() < 0.3 * more or open_ == 1):
            s = rnd.choices(squares, [g.area for g in squares])[0]
            west, north, east, south = s.bounds
            x, z = rnd.uniform(west, east), rnd.uniform(north, south)
            return (x, z) if s.contains(Point(x, z)) and rnd.random() < pull(x, z) * busy(x, z) else None
        e = rnd.choices(range(len(edges)), weights)[0]
        i, j = edges[e]
        weights[e] *= 0.97
        t, w, a, b = rnd.random(), width[i, j], at[i], at[j]
        l, o = math.dist(a, b), rnd.choice((-1, 1)) * rnd.uniform(0.2, 0.46) * w
        x, z = a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * o, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * o
        return (x, z) if rnd.random() < busy(x, z) else None
    def wall(x, z):
        """Which way the open street lies from a spot by a wall, degrees; None in the open."""
        i, j = int((z - z0) / CELL), int((x - x0) / CELL)
        if not (3 <= i < room.shape[0] - 3 and 3 <= j < room.shape[1] - 3) or not 0.5 <= room[i, j] <= 1.1: return None
        gx, gz = room[i, j + 3] - room[i, j - 3], room[i + 3, j] - room[i - 3, j]
        return math.degrees(math.atan2(gx, gz)) if math.hypot(gx, gz) > 0.6 else None
    def to_wall(x, z):
        """The foot of the nearest wall, for who sells there; the spot itself where none is near."""
        px, pz = x, z
        for _ in range(24):
            i, j = int((pz - z0) / CELL), int((px - x0) / CELL)
            if not (3 <= i < room.shape[0] - 3 and 3 <= j < room.shape[1] - 3): break
            if room[i, j] <= 0.85: return px, pz
            gx, gz = room[i, j + 3] - room[i, j - 3], room[i + 3, j] - room[i - 3, j]
            l = math.hypot(gx, gz)
            if l < 0.2: break
            px, pz = px - gx / l * 0.3, pz - gz / l * 0.3
        return x, z
    def lacking():
        return [k for k, a in enumerate(ask) if sum(close_to(k, q[0] / 10, q[1] / 10) for q in stands) < a]
    short, enough = lacking(), STANDERS * more * crowd + len(keepers) * 0.5
    while (len(stands) < enough or short and tries < 20000) and tries < 40000 and (edges or open_ == 1):
        tries += 1
        there = bool(short) and tries < 20000 and (len(stands) >= enough or rnd.random() < 0.55)
        if there:
            k = rnd.choice(short)
            corners = [q for q in kept[k] if all(math.dist(q, o) > APART for o in placed[len(keepers):])]      # the corners where nobody stands yet
            first = [q for q in corners if q in fore]
            p, g = (rnd.choice(first if first and rnd.random() < 0.5 else corners), rnd.choice((0.25, 0.6, 1.5))) if corners and rnd.random() < 0.8 else (rnd.choice(looks_of[k]), rnd.choice((2.5, 8)))
            p = (p[0] + rnd.gauss(0, g), p[1] + rnd.gauss(0, g))
        else: p = spot()
        if not p or not here(p) or not there and rnd.random() > lull(*p): continue
        if rnd.random() < 0.35: p = to_wall(*p)
        (x, z), knot, open_way = p, [], wall(*p)      # knot: x, z, the way they face, what they do
        if open_way is not None and rnd.random() < 0.75:
            u = math.radians(open_way)
            knot.append((x, z, open_way + rnd.uniform(-20, 20), rnd.choice((HAGGLE, CALL, TELL, SIT, SIT, CHIN))))
            for k in range(rnd.choices((0, 1, 2, 3), (1, 5, 5, 2))[0]):
                a, d = u + (0, 0.75, -0.7)[k] + rnd.uniform(-0.2, 0.2), rnd.uniform(0.95, 1.25)
                knot.append((x + math.sin(a) * d, z + math.cos(a) * d, math.degrees(a) + 180 + rnd.uniform(-14, 14), rnd.choice((LISTEN, WAIT, LISTEN))))
        else:
            n = rnd.choices((1, 2, 3, 4, 5), (1, 8, 6, 2, 1))[0]
            if n == 1: knot.append((x, z, rnd.uniform(0, 360), rnd.choice((WAIT, CHIN, CHIN, STOOP, LISTEN))))
            else:
                turn, teller, r = rnd.uniform(0, 360), rnd.randrange(n), {2: 0.62, 3: 0.7, 4: 0.88, 5: 1.05}[n]
                # who tells lifts both arms: with somebody right behind them that is one figure with four, so mostly in a larger ring, never by twos where a view opens
                view = min((e for e in eyes for q in [from_eye(e, x, z)] if q and q[0] < 90), key=lambda e: math.dist(e[:2], (x, z)), default=None)
                # two where a view opens stand side by side in the picture, and one of them has something to tell with the hands: a pose one can read
                if n == 2 and view: turn = math.degrees(math.atan2(-view[4], view[3])) + rnd.uniform(-22, 22) + rnd.choice((0, 180))
                lively = rnd.random() < (0.55 if n > 2 else 0.75 if view else 0.25)
                gap = rnd.uniform(0, 70) if n > 2 else 0       # the ring stands open on one side
                # and now and then one of them sits, or two
                low = set(rnd.sample([k for k in range(n) if k != teller or not lively], rnd.choice((1, 1, 2)) if n > 2 else 1)) if rnd.random() < 0.4 else ()
                r += 0.22 * bool(low)
                for k in range(n):
                    a, d = math.radians(turn + (360 - gap) * k / n + rnd.uniform(-13, 13)), r * rnd.uniform(0.88, 1.22)
                    knot.append((x + math.sin(a) * d, z + math.cos(a) * d, math.degrees(a) + 180 + rnd.uniform(-22, 22), SIT if k in low else rnd.choice((TELL, HAGGLE)) if k == teller and lively else (LISTEN, WAIT)[(k + k // 2) % 2]))
        mine = [(q[0], q[1]) for q in knot]
        if not all(free(*q, 0.45) for q in mine) or any(math.dist(q, o) < 1.3 for q in mine for o in placed) or any(near_walk(*q, 0.62) for q in mine) or any(l.dwithin(Point(q), o + 0.35) for q in mine for l, o in lanes): continue
        if any(math.dist(a, b) < 0.78 for k, a in enumerate(mine) for b in mine[:k]): continue
        if any(halved(*q) or under(*q) or crowned(*q) for q in mine): continue
        if any(in_line(a, b, 0.52) for k, a in enumerate(mine) for b in [*mine[:k], *(o for o in placed if math.dist(a, o) < 12)]): continue
        # two knots side by side are one dark lump, and so is a knot others walk past: at most six within a few steps
        middle = (sum(q[0] for q in mine) / len(mine), sum(q[1] for q in mine) / len(mine))
        if any(q and q[0] < 110 for e in eyes for q in [from_eye(e, *p)]):
            if len(mine) + sum(math.dist(middle, o) < 4.2 for o in placed) > 6 or any(math.dist(q, o) < APART for q in mine for o in placed[len(keepers):]): continue
            if on_screen and len(mine) > 2 and np.percentile(sum((np.hypot(*(o - np.array(middle)).transpose(2, 0, 1)) < 2.6).sum(1) for o in on_screen), 85) > 6 - len(mine): continue
        # nor where those who walk are before or behind them half the time
        if on_screen and any(q and q[0] < 60 for e in eyes for q in [from_eye(e, *p)]) and hides(np.repeat(np.array(mine)[None], len(CLOCK), 0), on_screen) > 0.45: continue
        for qx, qz, way, act in knot: stands.append([round(qx * 10), round(qz * 10), round(way % 360)]); acts.append(act)
        placed += mine
        if short: short = lacking()
        if len(hot) < 26 * more * crowd: hot.append((x, z))
    # who lifts both arms with somebody right before or behind them is one figure with four
    for k, act in enumerate(acts):
        a = (stands[k][0] / 10, stands[k][1] / 10)
        if act in (TELL, CALL) and any(j != k and math.dist(a, b) < 9 and in_line(a, b, 1.1, over=0.1) for j, b in enumerate((q[0] / 10, q[1] / 10) for q in stands)): acts[k] = WAIT
        # nor with both arms out straight before or behind the body, as from a pole: that gesture is for who stands sideways
        # and who bends down there has no neck: one sees a back with a head beside it
        elif act in (TELL, HAGGLE, CALL, STOOP):
            way = math.radians(stands[k][2])
            for e in eyes:
                q, (dx, dz) = from_eye(e, *a), (a[0] - e[0], a[1] - e[1])
                if q and q[0] < 80 and (act == STOOP or abs(math.sin(way) * dx + math.cos(way) * dz) > 0.5 * math.hypot(dx, dz)): acts[k] = WAIT if act == STOOP else rnd.choice((WAIT, LISTEN)); break
    who = []
    if not number: beach(city, plan, local, rnd, houses, walks, stands, acts, who, eyes, from_eye, things, in_line)
    return {'walks': walks, 'decks': decks, 'who': who, 'stands': [v for s in stands for v in s], 'acts': acts, 'things': things}


CHILD, CARRIES = 1, 2      # `who`: [the how manieth of those who stand, what they are, ...] for people.js


@lru_cache(None)
def heights(city, tx, ty, z=14):
    """One tile of the city's own elevation archive, metres; None where it has none."""
    with open(os.path.join(CITIES, city, 'terrain.pmtiles'), 'rb') as f: tile = Reader(MmapSource(f)).get(z, tx, ty)
    return np.asarray(Image.open(io.BytesIO(tile)).convert('RGB')).astype(float) @ (256, 1, 1 / 256) - 32768 if tile else None


def horizon(city, e, to_map, centre, rows=72):
    """For each direction in an eye's picture, every two metres outward: how many metres of what stands there the ground before it hides."""
    def ground(p):
        x, y = (p[0] + 180) / 360 * 2 ** 14, (1 - math.asinh(math.tan(math.radians(p[1]))) / math.pi) / 2 * 2 ** 14
        a = heights(city, int(x), int(y))
        if a is None: return 0
        n = len(a); i, j = min(n - 1.001, max(0, y % 1 * n - 0.5)), min(n - 1.001, max(0, x % 1 * n - 0.5))
        k, l, u, v = int(i), int(j), i % 1, j % 1
        return max(0, (a[k, l] * (1 - v) + a[k, l + 1] * v) * (1 - u) + (a[k + 1, l] * (1 - v) + a[k + 1, l + 1] * v) * u)
    high, out = ground(centre) + e[2], []
    for r in range(rows):
        side = ((r + 0.5) / rows * 2 - 1) * e[6]
        l = math.hypot(1, side)
        ux, uz = (e[3] - e[4] * side) / l, (e[4] + e[3] * side) / l
        top, row = -9, []
        for d in range(1, 190, 2):
            g = ground(to_map((e[0] + ux * d, e[1] + uz * d)))
            row.append(max(0, high + top * d - g)); top = max(top, (g - high) / d) if d > 0.6 * e[5] else top
        out.append(row)
    return out


def half_at(e, ahead):
    """Half the width of an eye's picture so far ahead of it, along the ground."""
    return (ahead * e[8] + e[7] * e[9]) * e[6]


def edge_strip(e):
    """From where to where, ahead of an eye, somebody would be cut off by its picture's lower edge: up to a camel or a loaded head."""
    return (e[5] * max(0.3, 0.94 - 4.2 / e[7]), e[5] * 1.07) if e[5] >= 1 and e[2] <= 60 else (0, 0)


def dry_boats(city):
    """The boats drawn up on the sand (landmarks.json ships with `dry`)."""
    town = next((c for c in json.load(open(os.path.join(ROOT, 'resources/js/timemap/landmarks.json')))['cities'] if c['id'] == city), {})
    return [s for s in town.get('ships', []) if s.get('dry')]


def beach(city, plan, local, rnd, houses, walks, stands, acts, who, eyes, from_eye, things, in_line):
    """Where boats lie drawn up on the sand (landmarks.json ships with `dry`): somebody bent over the side, somebody with a basket, a
    family that looks on, and carriers from one boat to the next."""
    boats = [(*local(s['at']), math.radians(s['bearing'])) for s in dry_boats(city)]
    if not boats: return
    near = Point(boats[0][:2]).buffer(400)
    sea, land = [], []
    for f in json.load(open(os.path.join(CITIES, city, 'water.geojson')))['features']:
        g = f.get('geometry') or {}
        for p in [g['coordinates']] if g.get('type') == 'Polygon' else g['coordinates'] if g.get('type') == 'MultiPolygon' else []:
            q = Polygon([local(c) for c in p[0]], [[local(c) for c in h] for h in p[1:]]).buffer(0)
            if q.intersects(near): (land if f['properties'].get('kind') == 'land' else sea).append(q.intersection(near))
    trees = [local((t['lng'], t['lat'])) for t in plan['trees']]
    hulls = [LineString([(x - math.sin(b) * 3.2, z + math.cos(b) * 3.2), (x + math.sin(b) * 3.2, z - math.cos(b) * 3.2)]) for x, z, b in boats]
    taken = [(stands[k][0] / 10, stands[k][1] / 10) for k in range(len(stands))]
    rounds = [LineString([(w['p'][i] / 10, w['p'][i + 1] / 10) for i in range(0, len(w['p']), 2)]) for w in walks]
    def cut_off(p):                            # in the strip under a picture's lower edge, see edge_strip
        for e in eyes:
            d, o = (p[0] - e[0]) * e[3] + (p[1] - e[1]) * e[4], (p[1] - e[1]) * e[3] - (p[0] - e[0]) * e[4]
            a, b = edge_strip(e)
            if a < d < b and abs(o) < half_at(e, d) * WIDEST: return True
        return False
    def ok(p, own=None, off=1.9):
        q = Point(p)
        return not cut_off(p) and (not land or any(g.contains(q.buffer(1)) for g in land)) and not any(g.distance(q) < 1.2 for g in sea) and not len(houses.query(q, 'dwithin', distance=0.9)) \
            and all(math.dist(p, t) > 1 for t in trees) and all(h.distance(q) > (1.35 if h is own else off) for h in hulls)
    def put(people, own=None):
        if not all(ok(p[:2], own) for p in people) or any(math.dist(p[:2], t) < 1.2 for p in people for t in taken) or any(l.distance(Point(p[:2])) < 0.7 for p in people for l in rounds): return False
        if any(math.dist(p[:2], t) < 14 and in_line(p[:2], t) for p in people for t in taken) or any(in_line(p[:2], t, 1.5) for p in people for t in mules): return False
        for x, z, way, act, is_ in people:
            if is_: who.extend([len(stands), is_])
            stands.append([round(x * 10), round(z * 10), round(math.degrees(way) % 360)]); acts.append(act); taken.append((x, z))
        return True
    mules, LISTEN, WAIT, STOOP = [], 0, 4, 5
    to_ = lambda p, q: math.atan2(q[0] - p[0], q[1] - p[1])
    for (x, z, b), hull in zip(boats, hulls):
        ahead, right = (math.sin(b), -math.cos(b)), (math.cos(b), math.sin(b))
        spot = lambda a, s: (x + ahead[0] * a + right[0] * s, z + ahead[1] * a + right[1] * s)
        eye = min(eyes, key=lambda e: math.dist(e[:2], (x, z)), default=None)
        for s in rnd.sample((-1, 1), 2) if not eye or math.dist(eye[:2], (x, z)) > 90 else [min((-1, 1), key=lambda s: math.dist(eye[:2], spot(0, s * 2)))]:       # one bent over the side, one who waits with the basket; behind the hull they seemed to stand in it
            a = rnd.uniform(-1.4, 0.6)
            p, q = spot(a, s * 2.35), spot(a + 1.2, s * 2.7)
            if put([(*p, to_(p, spot(a, 0)), STOOP, 0), (*q, to_(q, p), WAIT, CARRIES)], hull): break
        for _ in range(60):                    # a family that looks on
            m, d = rnd.uniform(0, 2 * math.pi), rnd.uniform(4.6, 8.5)
            c = (x + math.sin(m) * d, z + math.cos(m) * d)
            side = (math.cos(m), -math.sin(m))
            row = [((c[0] + side[0] * o, c[1] + side[1] * o), act, is_) for o, act, is_ in ((-0.75, WAIT, 0), (0.05, LISTEN, CHILD), (0.8, LISTEN, 0))]
            if put([(*p, to_(p, (x, z)) + rnd.uniform(-0.5, 0.5), act, is_) for p, act, is_ in row]): break
    paved = [Polygon([local(c) for c in p[0]]).buffer(0) for k in ('street', 'sidewalk', 'squares') if plan.get(k) for p in ([plan[k]['coordinates']] if plan[k]['type'] == 'Polygon' else plan[k]['coordinates']) if p]
    paved = [p for p in paved if p.intersects(near)]
    for e in eyes:                             # and the sand before the boats, from where a view looks at them: two that talk, a mother and child, one who carries
        if not any(q and q[0] < 90 for b in boats for q in [from_eye(e, *b[:2])]): continue
        done, foot = [], max(1, e[5])
        for _ in range(400):                   # in front a donkey with who leads it, seen from the side
            d, o = foot * rnd.uniform(1.6, 2.2), rnd.uniform(-0.6, 0.2)
            o *= half_at(e, d)
            c, m = (e[0] + e[3] * d - e[4] * o, e[1] + e[4] * d + e[3] * o), math.atan2(e[3], e[4]) + rnd.choice((-1, 1)) * rnd.uniform(1.1, 1.5)
            by = (c[0] + math.sin(m) * 1.75, c[1] + math.cos(m) * 1.75)
            if any(g.distance(Point(q)) < 1.5 for g in paved for q in (c, by)) or not ok(c) or not ok(by) or any(math.dist(c, t) < 2.4 for t in taken) or any(l.distance(Point(c)) < 1.5 for l in rounds): continue
            if put([(*by, m + math.pi, WAIT, 0)]): things.extend([MULE, round(c[0] * 10), round(c[1] * 10), round(math.degrees(m) % 360)]); mules.append(c); done.append(c); break
        for _ in range(1500):
            if len(done) > 5: break
            d = foot * rnd.uniform(1.3, 2.2) if len(done) < 3 else foot * 1.35 + rnd.uniform(0, 30)
            o, m = rnd.uniform(-0.75, 0.65) * half_at(e, d), rnd.uniform(0, 2 * math.pi)
            c = (e[0] + e[3] * d - e[4] * o, e[1] + e[4] * d + e[3] * o)
            if any(math.dist(c, q) < 7.5 for q in done) or any(g.distance(Point(c)) < 1 for g in paved): continue
            p, q = ((c[0] + math.sin(m) * t, c[1] + math.cos(m) * t) for t in (0.62, -0.62))
            kind = len(done) % 3
            if put([(*p, to_(p, q) + 0.4, WAIT, 0), (*q, to_(q, p), LISTEN, CHILD if kind == 1 else 0)] if kind < 2 else [(*c, m, WAIT, CARRIES)]): done.append(c)
    for a, b in zip(boats, boats[1:]):         # to and fro beside the boats, with what was in them
        far, u = math.dist(a[:2], b[:2]), math.atan2(b[0] - a[0], b[1] - a[1])
        for off in (-5.2, 5.2, -7, 7):
            side = (math.cos(u) * off, -math.sin(u) * off)
            p, q = ((c[0] + side[0], c[1] + side[1]) for c in (a, b))
            n = max(3, round(far / 2.5))
            out = [(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n) for k in range(n + 1)]
            w = (math.cos(u) * 0.55, -math.sin(u) * 0.55)
            loop = [(c[0] + w[0], c[1] + w[1]) for c in out] + [(c[0] - w[0], c[1] - w[1]) for c in out[::-1]]
            if far > 60 or not all(ok(c) and all(math.dist(c, t) > 1 for t in taken) and all(math.dist(c, t) > 4 for t in mules) for c in loop): continue
            walks.append({'n': 2, 'carry': 1, 'f': [round(rnd.uniform(0, far) * 10), 0, round(rnd.uniform(far, 2 * far) * 10), 0], 'v': round(rnd.uniform(0.85, 1.05), 2), 'p': [round(v * 10) for c in loop for v in c]})
            break


if __name__ == '__main__':
    cities = sys.argv[1:] or [os.path.basename(p)[:-3] for p in sorted(glob.glob(os.path.join(ROOT, 'scripts/city/cities/*.py'))) if not p.endswith('common.py')] + ['rome']
    with ProcessPoolExecutor() as ex:
        for line in ex.map(build, cities): print(line)
