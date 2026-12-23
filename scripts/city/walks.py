#!/usr/bin/env python3
"""Where people walk and stand in a town: python3 scripts/city/walks.py venice cairo ...   (none: every town)

From the streets of plan-src.geojson and what stands in plan.json -> public/map-cities/<city>/walks.json. A walk is a round:
out on the right-hand side of the street, back on the other, so two people never walk through each other. Everything is in
decimetres from the plan's origin, x east and z south (the local metres of street-scene.js)."""
import glob, json, math, os, random, sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageChops, ImageDraw
from scipy.ndimage import distance_transform_edt
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
CITIES = os.path.join(ROOT, 'public', 'map-cities')
CELL = 0.25
KEEP_OFF = 0.55        # metres between the middle of a person and a wall
WALKERS, STANDERS = 700, 320
PAVED = {'venice'}     # paved up to the water, streets or not: people go along the quays too
NEAR_M = 330           # round the places the class looks from there are more of them


# a town too wide for one sheet: the parts where people go, each (west, north, east, south, share of the crowd) in metres from its origin
PARTS = {'rome': [(-560, -640, 660, 560, 0.65), (1700, 3580, 2420, 4400, 0.16)]}   # round the Colosseum; the Via Appia where its view looks


def build(city):
    parts = [part(city, k, *b) for k, b in enumerate(PARTS.get(city, [(-1e6, -1e6, 1e6, 1e6, 1)]))]
    out = {'walks': [w for o in parts for w in o['walks']], 'decks': [d for o in parts for d in o['decks']], 'stands': [v for o in parts for v in o['stands']]}
    json.dump(out, open(os.path.join(CITIES, city, 'walks.json'), 'w'), separators=(',', ':'))
    walking, standing = sum(w['n'] for w in out['walks']), len(out['stands']) // 3
    return f'{city}: {walking} walking on {len(out["walks"])} rounds, {sum(d["n"] for d in out["decks"])} on bridges, {standing} standing, {os.path.getsize(os.path.join(CITIES, city, "walks.json")) // 1024} KB'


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
        for f in sea:
            if f['properties'].get('kind') != 'land': fill(f['geometry'], 0)
    for ring in [l['polygon'] for l in plan['lots']] + [m['polygon'] for m in plan['landmarks'] if m.get('polygon')]: fill({'type': 'Polygon', 'coordinates': [ring]}, 0)
    for m in plan.get('tombs', []):   # along the Via Appia
        (x, z), r = local(m['center']), max(m['size']) / 2 + 0.6
        if here((x, z)): pen.ellipse([(x - r - x0) / CELL, (z - r - z0) / CELL, (x + r - x0) / CELL, (z + r - z0) / CELL], fill=0)
    if plan.get('appia'):
        for k in ('street', 'sidewalk'): fill(plan['appia'][k], 1)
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
    for f in src:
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
        for d in (-1.7, 1.7):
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
    looks = []
    for v in [plan['view'], *plan.get('views', {}).values()]:
        (x, z), b, tilt = local(v['center']), math.radians(v.get('bearing', 0)), math.radians(v.get('pitch', 0))
        off = 470 / math.tan(math.radians(v.get('fov', 36.87)) / 2) * 40075016 * math.cos(math.radians(lat0)) / (512 * 2 ** v['zoom']) * math.sin(tilt)   # the eye stands this far back
        first = max(40, 0.9 * off / math.tan(tilt)) if tilt > 0.1 else off                                                               # and sees the ground from here
        looks += [(x + math.sin(b) * (d - off), z - math.cos(b) * (d - off)) for d in (first, first + 60, first + 130, first + 220)]
    def pull(x, z):
        far = [(x - a) ** 2 + (z - b) ** 2 for a, b in looks]
        return 0.12 + sum(math.exp(-2 * d / NEAR_M ** 2) for d in far) + 9 * sum(math.exp(-2 * d / 75 ** 2) for d in far)
    edges = [(i, j) for (i, j) in width if i < j]
    def weight(e):
        a, b = at[e[0]], at[e[1]]
        return math.dist(a, b) * min(12, width[e]) ** 1.3 * pull((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) * (4 if e in along else 1)
    weights = [weight(e) for e in edges]

    def side(line, d):
        s = line.offset_curve(-d, join_style=1, quad_segs=2)   # to the right in x east, z south, and back again on the other
        return list(s.coords) if s.geom_type == 'LineString' and s.length > line.length * 0.6 else None

    sq = plan.get('squares') or {}
    squares = [Polygon([local(p) for p in q[0]]).buffer(0) for q in ([sq['coordinates']] if sq.get('type') == 'Polygon' else sq.get('coordinates', [])) if q and len(q[0]) > 3]
    def across():
        """A way over a square, from anywhere on it to anywhere else."""
        g = rnd.choices(squares, [q.area for q in squares])[0]
        west, north, east, south = g.bounds
        a, b = ((rnd.uniform(west, east), rnd.uniform(north, south)) for _ in range(2))
        far = math.dist(a, b)
        if not 24 < far < 170 or not g.contains(Point(a)) or not g.contains(Point(b)) or rnd.random() > pull((a[0] + b[0]) / 2, (a[1] + b[1]) / 2): return None
        return LineString([a, b])
    open_ = min(0.45, sum(q.area for q in squares) / 90000) if squares else 0

    more = 1 + 0.9 * (open_ > 0.4)      # a great square swallows a crowd
    walks, walking, tries = [], 0, 0
    while walking < WALKERS * more * crowd and tries < 14000 and edges:
        tries += 1
        e = None
        if rnd.random() < open_:
            line, w = across(), 7
            if line is None: continue
        else:
            e = rnd.choices(range(len(edges)), weights)[0]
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
        out, home = side(line, d), side(line, -d)
        if not out or not home: continue
        if math.dist(home[0], out[0]) < math.dist(home[-1], out[0]): home = home[::-1]
        def steps(c):
            l = LineString(c); n = max(2, round(l.length / 2.5))
            return [l.interpolate(k / n, normalized=True).coords[0] for k in range(n + 1)]
        a, b = steps(out), steps(home)[::-1]
        # the longest stretch with nothing in the way on either side
        n = min(len(a), len(b))
        ok = [free(*a[round(k * (len(a) - 1) / (n - 1))]) and free(*b[round(k * (len(b) - 1) / (n - 1))]) for k in range(n)]
        best, k0 = (0, 0), None
        for k, good in enumerate(ok + [False]):
            if good and k0 is None: k0 = k
            if not good and k0 is not None: best, k0 = max(best, (k - k0, k0)), None
        if best[0] < 9: continue
        lo, hi = best[1] / (n - 1), (best[1] + best[0] - 1) / (n - 1)
        cut = lambda c: c[round(lo * (len(c) - 1)):round(hi * (len(c) - 1)) + 1]
        loop = cut(a) + cut(b)[::-1]
        if not all(free((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) for p, q in zip(loop, loop[1:])): continue   # nor a corner clipped between two steps
        length = LineString(loop + loop[:1]).length
        people = max(1, min(6, round(length / rnd.uniform(28, 60) * min(1.5, 0.5 + w / 8))))
        walks.append({'n': people, 'v': round(rnd.uniform(0.85, 1.3), 2), 'p': [round(c * 10) for p in loop for c in p]})
        walking += people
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
                    decks.append({'on': k, 'n': max(2, min(5, round((b - a) / rnd.uniform(14, 26)))), 'v': round(rnd.uniform(0.8, 1.2), 2),
                                  'p': [round(c * 10) for q, v in way for c in at_(q, v)], 'h': [round(deck(q) * 100) for q, _ in way]})

    # people who stand and talk, in twos and threes, at the side of a street or on a square
    stands, standing, tries, weights = [], 0, 0, [weight(e) for e in edges]
    taken = STRtree([LineString([(q['p'][k] / 10, q['p'][k + 1] / 10) for k in range(0, len(q['p']), 2)]) for q in walks]) if walks else None
    placed = []
    while standing < STANDERS * more * crowd and tries < 30000 and edges:
        tries += 1
        e = None
        if squares and rnd.random() < 0.3 * more:
            s = rnd.choices(squares, [g.area for g in squares])[0]
            west, north, east, south = s.bounds
            x, z = rnd.uniform(west, east), rnd.uniform(north, south)
            if not s.contains(Point(x, z)) or rnd.random() > pull(x, z): continue
        else:
            e = rnd.choices(range(len(edges)), weights)[0]
            i, j = edges[e]
            weights[e] *= 0.93
            t, w = rnd.random(), width[i, j]
            a, b = at[i], at[j]
            l = math.dist(a, b)
            o = rnd.choice((-1, 1)) * rnd.uniform(0.2, 0.42) * w
            x, z = a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * o, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * o
        n = rnd.choices((1, 2, 3, 4), (1, 6, 3, 1))[0]
        r = {1: 0, 2: 0.42, 3: 0.55, 4: 0.7}[n]
        if not free(x, z, r + 0.35) or any(math.dist((x, z), p) < 2.6 for p in placed): continue
        if taken is not None and len(taken.query(Point(x, z), 'dwithin', distance=r + 0.4)): continue
        turn = rnd.uniform(0, 360)
        for k in range(n):
            a = math.radians(turn + 360 * k / n + rnd.uniform(-12, 12))
            stands.append([round((x + math.sin(a) * r) * 10), round((z + math.cos(a) * r) * 10), round((math.degrees(a) + 180) % 360)])
        placed.append((x, z)); standing += n
        if e is not None: weights[e] /= 0.95
    return {'walks': walks, 'decks': decks, 'stands': [v for s in stands for v in s]}


if __name__ == '__main__':
    cities = sys.argv[1:] or [os.path.basename(p)[:-3] for p in sorted(glob.glob(os.path.join(ROOT, 'scripts/city/cities/*.py'))) if not p.endswith('common.py')] + ['rome']
    with ProcessPoolExecutor() as ex:
        for line in ex.map(build, cities): print(line)
