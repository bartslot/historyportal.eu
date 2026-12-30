"""Shared tools for the city sources (one file per city beside this one).

A source file draws a town in local metres (x east, y north of its `origin`) and writes three things:
  public/map-cities/<city>/plan-src.geojson   streets, blocks, gardens, monuments (docs/city-plans.md), for build_plan.py
  public/map-cities/<city>/water.geojson      sea, rivers and canals of its year (kinds area, shore, land)
  scripts/city/cities/out/<city>.json         what terrain.py and register.py need (bbox, coast rules, view, sign)

Real streets that still lie where they lay come from OpenStreetMap through Overture (scripts/city/fetch_open_data.py puts
them in a cache folder); vanished towns are laid out by rule on what was measured (grid, subdivide). Each city says which.
"""
import json
import math
import os
import random

from shapely import affinity
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box, mapping, shape
from shapely.ops import linemerge, split, unary_union

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
CACHE = os.environ.get('CITY_DATA', '/tmp/w')
KY = 110574.0


def polys(g, area=0.0):
    if g is None or g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g] if g.area > area else []
    return [p for q in getattr(g, 'geoms', []) for p in polys(q, area)]


def lines(g, length=0.0):
    if g is None or g.is_empty:
        return []
    if g.geom_type in ('LineString', 'LinearRing'):
        return [LineString(g.coords)] if g.length > length else []
    return [p for q in getattr(g, 'geoms', []) for p in lines(q, length)]


def rect(cx, cy, la, lb, bearing=0.0):
    """A rectangle la long along `bearing` (degrees from north, clockwise) and lb wide."""
    r = box(-lb / 2, -la / 2, lb / 2, la / 2)
    return affinity.translate(affinity.rotate(r, -bearing, origin=(0, 0)), cx, cy)


def circle(x, y, r, n=64):
    return Polygon([(x + r * math.sin(2 * math.pi * k / n), y + r * math.cos(2 * math.pi * k / n)) for k in range(n)])


class City:
    def __init__(self, cid, name, year, origin, style=None, seed=11, pad=(0.026, 0.020)):
        self.id, self.name, self.year, self.style, self.seed = cid, name, year, style or cid, seed
        self.lng0, self.lat0 = origin
        self.kx = 111320.0 * math.cos(math.radians(self.lat0))
        w, h = pad
        self.bbox = (self.lng0 - w, self.lat0 - h, self.lng0 + w, self.lat0 + h)
        self.f, self.streets, self.open, self.taken = [], [], [], []
        self.sea = Polygon()          # drawn as water, dug to 0
        self.river = Polygon()        # drawn as water, dug below its banks
        self.rng = random.Random(seed)
        self.signs, self.ships, self.credits, self.source = [], [], '', {}
        self.stands = None                            # the first and last year this plan is right for
        self.terrain = {}
        self.views = []

    # ---- coordinates
    def m(self, lng, lat):
        return ((lng - self.lng0) * self.kx, (lat - self.lat0) * KY)

    def ll(self, p):
        return [round(self.lng0 + p[0] / self.kx, 7), round(self.lat0 + p[1] / KY, 7)]

    def to_m(self, g):
        return affinity.affine_transform(g, [self.kx, 0, 0, KY, -self.lng0 * self.kx, -self.lat0 * KY])

    def to_ll(self, g):
        return affinity.affine_transform(g, [1 / self.kx, 0, 0, 1 / KY, self.lng0, self.lat0])

    @property
    def frame(self):
        w, s, e, n = self.bbox
        return box(*self.m(w, s), *self.m(e, n))

    # ---- drawing
    def add(self, g, **props):
        self.f.append((g, props))
        return g

    def street(self, pts, kind='street', w=None):
        ln = pts if hasattr(pts, 'geom_type') else LineString(pts)
        w = w or {'main': 7, 'street': 4.5, 'alley': 2.5}[kind]
        for l in lines(ln, 3):
            self.streets.append((l, kind, w))
        return ln

    def gutter(self, pts):
        """The open drain down the middle of a paved street."""
        return self.add(LineString(pts), kind='gutter')

    def square(self, g, name='', garden=False):
        self.open.append(g)
        for p in polys(g):
            self.add(p, kind='square', name=name, **({'look': 'garden'} if garden else {}))
        return g

    def garden(self, g, name=''):
        self.open.append(g)
        for p in polys(g, 30):
            self.add(p, kind='garden', name=name)
        return g

    def keep(self, g):
        self.open.append(g)
        for p in polys(g, 5):
            self.add(p, kind='keep_out')
        return g

    def block(self, g, **props):
        for p in polys(g, 5):
            self.add(p, kind='block', **props)

    def tree(self, x, y, species, h=None):
        self.add(Point(x, y), kind='tree', species=species, height_m=h or 11)

    def row(self, pts, step, species, h=None, jitter=0.6, uneven=0.0, gap=0):
        """Trees along a line. uneven: young ones among the old (1: heights 30 % either way of h, and steps that differ as much);
        gap: about one in so many died and was not planted again. A row all of a size reads as copied (Astra, check 60)."""
        ln, d, i = LineString(pts), step / 2, 0
        while d < ln.length:
            i += 1
            p, u = ln.interpolate(min(ln.length, d + uneven * 0.3 * step * math.sin(i * 2.4))), [self.rng.uniform(-jitter, jitter), self.rng.uniform(-jitter, jitter), self.rng.uniform(0.85, 1.15)]
            if not (gap and i % gap == gap // 2):
                self.tree(p.x + u[0], p.y + u[1], species, (h or 11) * (1 + (u[2] - 1) * (1 + uneven)))
            d += step

    def grove(self, area, step, species, h=None, jitter=3.0):
        """Trees in loose rows over an open ground (a palm garden, an orchard)."""
        for p in polys(area, 50):
            x0, y0, x1, y1 = p.bounds
            y = y0 + step / 2
            while y < y1:
                x = x0 + step / 2
                while x < x1:
                    q = Point(x + self.rng.uniform(-jitter, jitter), y + self.rng.uniform(-jitter, jitter))
                    if p.contains(q):
                        self.tree(q.x, q.y, species, (h or 11) * self.rng.uniform(0.8, 1.2))
                    x += step
                y += step

    def mark(self, name, at, bearing, parts, height, c=None, on=None, outline=None, grow=0.6, **more):
        """A monument of parts (resources/js/timemap/city/monuments.js) standing at `at` with its long axis on `bearing`."""
        g = outline if outline is not None else footprint(parts, at, bearing).buffer(grow, join_style=2)
        g = max(polys(g), key=lambda p: p.area) if g.geom_type != 'Polygon' else g
        g = Polygon(g.exterior).simplify(0.3)
        self.taken.append(g)
        self.add(g, kind='landmark', name=name, height_m=height, build='parts', bearing=bearing, at=self.ll(at), parts=parts,
                 **({'c': c} if c else {}), **({'on': on} if on else {}), **more)
        return g

    def one_line(self, line, near=12.0, turn=25.0):
        """Drop what other streets run beside the straight street `line`, within `near` metres of it and less than `turn` degrees off
        its bearing: the same street, drawn twice."""
        own = LineString(line)
        way = math.atan2(line[1][0] - line[0][0], line[1][1] - line[0][1])
        out = []
        for l, kind, w in self.streets:
            if l.equals(own):
                out.append((l, kind, w))
                continue
            co, run = list(l.coords), []
            for a, b in zip(co, co[1:]):
                off = abs((math.degrees(math.atan2(b[0] - a[0], b[1] - a[1]) - way) + 90) % 180 - 90)
                if off < turn and own.distance(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) < near:
                    if len(run) > 1:
                        out.append((LineString(run), kind, w))
                    run = []
                else:
                    run = (run or [a]) + [b]
            if len(run) > 1:
                out.append((LineString(run), kind, w))
        self.streets[:] = out

    def street_row(self, line, w, wide=(4.6, 7.2), deep=(10, 13), floors=(3, 3, 3, 4, 2), side=(1, -1), gap=0.35, seed=1, skip=1.2, shops=0.75):
        """Narrow houses side by side along a straight street drawn before (`line`: two points, `w` its width): the fronts on one line,
        each its own width, depth and height, with a gap where another street, a square or a monument comes in. Drawn in the source
        (build_plan.py kind `house`), because a start view stands or falls with them; the single houses are invented."""
        (ax, ay), (bx, by) = line
        L, rng = math.dist(*line), random.Random(seed)
        u = ((bx - ax) / L, (by - ay) / L)
        own = LineString(line)
        shut = unary_union([l.difference(own.buffer(w / 2 + 0.05)).buffer(ww / 2 + gap, cap_style=2) for l, _, ww in self.streets] + [g.buffer(1.2) for g in self.taken] + [g.buffer(gap) for g in self.open])
        n = 0
        for sg in side:
            s = rng.uniform(0, 1.5)
            v = (u[1] * sg, -u[0] * sg)       # out from the street
            pt = lambda a, d: (ax + u[0] * a + v[0] * d, ay + u[1] * a + v[1] * d)
            while s < L - wide[0]:
                wd, dp, d0 = rng.uniform(*wide), rng.uniform(*deep), w / 2 + gap
                g = Polygon([pt(s, d0), pt(s + wd, d0), pt(s + wd, d0 + dp), pt(s, d0 + dp)])
                if s + wd > L or g.intersects(shut):
                    s += 0.6
                    continue
                self.add(g, kind='house', floors=rng.choice(floors), shops=rng.random() < shops, front=self.ll(pt(s + wd / 2, d0)))
                n += 1
                s += wd
        return n

    def bridge_houses(self, at, bearing, part, row, ends=(0, 0), gaps=(), seed=1, pick=None):
        """Houses on a bridge, as lots of the town: street-scene.js raises them with the town's own rules (vernacular.js), standing
        on the deck. `row`: {deep, wide: (least, most), out: how far the backs reach past the bridge's side, set_back: (street side,
        water side), the most a house stands back}. `gaps`: (from, to[, side]) metres along the bridge
        kept open, on both sides or on one (1: right of the bearing, -1: left). pick(rng, k) gives each house what differs: floors, look (style keys it overrides), shops.
        They belong to the bridge's landmark (C.mark(..., houses=...)), so no plot of the town is laid out for them."""
        L, hw = part['a1'] - part['a0'], part['w'] / 2
        low, rng = part.get('low', 0.3), random.Random(seed)

        def deck(s):
            t = min(max(s / L, 0), 1)
            return low + (part['y'] - low) * (min(1, min(s, L - s) / (L * 0.12)) if part.get('flat') else math.sin(math.pi * t) ** part.get('hump', 0.6))
        out, k = [], 0
        for sg in (1, -1):
            runs, a = [], ends[0]
            for g0, g1 in sorted(g[:2] for g in gaps if len(g) == 2 or g[2] == sg):
                runs.append((a, g0))
                a = g1
            runs.append((a, L - ends[1]))
            for r0, r1 in runs:
                cut, room = [], r1 - r0
                while sum(cut) < room - row['wide'][0] * 0.5:
                    cut.append(rng.uniform(*row['wide']))
                f, s, line = room / sum(cut), r0, []
                for w in cut:
                    w *= f
                    sb = row.get('set_back', (0, 0))
                    inn, back = sg * (hw + row.get('out', 0) - row['deep'] + rng.random() ** 2 * sb[0]), sg * (hw + row.get('out', 0) - (sb[1] if rng.random() < 0.25 else 0))
                    line.append(dict(s0=s, s1=s + w, inn=inn, back=back, y=min(deck(s), deck(s + w)) * 0.35 + deck(s + w / 2) * 0.65, **pick(rng, k)))
                    s += w
                    k += 1
                for i, h in enumerate(line):
                    # edges: 0 the street, 1 the next house's side, 2 the water, 3 the side before
                    pt = lambda q, v: self.ll(_xy(at, bearing, part['a0'] + q, v))
                    ring = [pt(h['s0'], h['inn']), pt(h['s1'], h['inn']), pt(h['s1'], h['back']), pt(h['s0'], h['back'])]
                    near = {1: line[i + 1] if i + 1 < len(line) else None, 3: line[i - 1] if i else None}
                    top = lambda q: q['y'] + q['floors'] * q.get('look', {}).get('floorH', 3)
                    lower = {e: max(0, math.floor((top(q) - h['y']) / h.get('look', {}).get('floorH', 3) + 0.4)) for e, q in near.items() if q and top(q) < top(h) - 1.6}
                    out.append(dict(polygon=ring, front=pt((h['s0'] + h['s1']) / 2, h['inn']), y=round(h['y'], 2), floors=h['floors'], seed=rng.randrange(1, 10 ** 6), type='house',
                                    shared=[e for e, q in near.items() if q] + h.get('blind', []), shops=h.get('shops', True), **({'lower': lower} if lower else {}), **({'look': h['look']} if h.get('look') else {})))
        return out

    def sign(self, sid, name, at, bearing, parts, length, frm, to=None, c=None, view=None, tall=1.25, note='', from_zoom=None):
        """The city's marker on the map: a few parts, drawn small far out; clicking it flies to `view`."""
        self.signs.append(dict(id=sid, name=name, lng=self.ll(at)[0], lat=self.ll(at)[1], bearing=bearing, length_m=length,
                               **{'from': frm, 'to': to}, city_look=dict(parts=parts, heightScale=tall, **({'c': c} if c else {})),
                               **({'view': view} if view else {}), **({'from_zoom': from_zoom} if from_zoom else {}), accuracy=note))

    def view(self, at, look=None, zoom=18.6, pitch=74, bearing=None, name=None, fov=None, wide=None):
        # wide: a wider lens on the same spot (1.16 for a start view: air over the towers, whatever stands in the corners)
        wide = wide or (1.16 if name == 'hero' else 1)
        if wide != 1:
            f = math.tan(math.radians((fov or 36.87) / 2))
            fov, zoom = round(math.degrees(2 * math.atan(f * wide)), 1), round(zoom - math.log2(wide), 2)
        p = dict(kind='view', zoom=zoom, pitch=pitch)
        if name:
            p['name'] = name
        if bearing is None:
            bearing = math.degrees(math.atan2(look[0] - at[0], look[1] - at[1])) % 360
        p['bearing'] = round(bearing, 1)
        if fov:
            p['fov'] = fov
        self.add(Point(*at), **p)
        v = dict(center=self.ll(at), zoom=zoom, pitch=pitch, bearing=round(bearing, 1), **({'fov': fov} if fov else {}))
        self.views.append((name, v))
        return v

    def eye(self, at, height, bearing, pitch=77, fov=50, name=None):
        """A start view told from where one stands: an eye `height` m over the point `at`, looking along `bearing`."""
        b, d = math.radians(bearing), height * math.tan(math.radians(pitch))
        far, lat = height / math.cos(math.radians(pitch)), self.ll(at)[1]
        zoom = math.log2(360 / math.tan(math.radians(fov / 2)) * 78271.517 * math.cos(math.radians(lat)) / far)
        return self.view((at[0] + math.sin(b) * d, at[1] + math.cos(b) * d), None, zoom=round(zoom, 2), pitch=min(pitch, 80), bearing=bearing, name=name, fov=fov, wide=1)   # the map tips no further than 80 (lesson-map.js maxPitch)

    def cargo(self, spots, water, most, clear, kinds=('jar', 'bale', 'basket'), near=(3.5, 12)):
        """Goods of the ships, put down on the strand at the first `most` of the `spots` that are free, `near` the water (if there is any), and not under the eye at `clear`."""
        r, laid = random.Random(17), []         # (its own dice: the houses fall as they did)
        for p in spots:
            if len(laid) == most:
                break
            if water and not near[0] < p.distance(water) < near[1] or any(p.distance(q) < (4 if len(laid) % 3 else 9) for q in laid) or any(p.distance(g) < 3.2 for g in self.taken) or any(math.dist((p.x, p.y), self.m(*s['at'])) < 8 for s in self.ships) or math.dist((p.x, p.y), clear) < 16:
                continue
            out = []
            for _ in range(r.randint(6, 11)):
                a, b, kind = round(r.gauss(0, 1.1), 2), round(r.gauss(0, 0.75), 2), r.choice(kinds)
                if kind == 'jar':
                    out.append(dict(t='turned', a=a, b=b, n=8, c=r.choice(['#c98f62', '#d8b27c', '#b9774f']), p=[[0.16, 0], [0.33, 0.35], [0.36, 0.62], [0.17, 0.95], [0.21, 1.05, 1]]))
                elif kind == 'cask':
                    out.append(dict(t='turned', a=a, b=b, n=9, c=r.choice(['#b98a5a', '#c99c68', '#a97b4e']), p=[[0.3, 0], [0.38, 0.3], [0.4, 0.5, 1], [0.38, 0.7], [0.3, 1.0, 1]]))
                elif kind == 'bale':
                    out.append(dict(t='box', a=a, b=b, la=1.05, lb=0.62, turn=round(r.uniform(-30, 30)), y0=0, y1=r.choice([0.5, 0.55, 1.05]), c=r.choice(['#b98f5e', '#c9836a', '#7fa3ab', '#c79a5e', '#a8695a']), marks=False, pen='hair', noCorner=True))
                else:
                    out.append(dict(t='turned', a=a, b=b, n=9, c='#c9a063', p=[[0.3, 0], [0.38, 0.25], [0.42, 0.5, 1], [0.34, 0.6]]))
            self.mark(f'Cargo {len(laid) + 1}', (p.x, p.y), r.uniform(0, 180), out, 1.2, c='#c9a27a', loose=True)     # loose: no worn band of earth round it, as round a wall
            laid.append(p)
        print('cargo', len(laid))

    # ---- open data
    def features(self, name, within=None):
        out = []
        for f in json.load(open(os.path.join(CACHE, f'{self.id}-{name}.json')))['features']:
            g = self.to_m(shape(f['geometry']))
            if within is None or g.intersects(within):
                out.append((g, f['properties']))
        return out

    def find(self, name, nth=0):
        """A building of today by its name (a regular expression): ((x, y) of its middle, length, width, bearing of its length)."""
        import re
        hits = []
        for g, p in self.features('bld'):
            if p.get('names') and re.search(name, p['names'], re.I):
                r = g.minimum_rotated_rectangle
                c = list(r.exterior.coords)
                e = sorted(((math.dist(c[i], c[i + 1]), math.degrees(math.atan2(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1])) % 180) for i in (0, 1)), reverse=True)
                hits.append((g.area, (r.centroid.x, r.centroid.y), e[0][0], e[1][0], e[0][1]))
        if not hits:
            raise SystemExit(f'{self.id}: no building named {name}')
        hits.sort(reverse=True)
        return hits[nth][1:]

    def span(self, p, q, water, land=6.0):
        """Where the line through p and q crosses `water`: the two feet of a bridge there, `land` metres up each bank."""
        L = math.dist(p, q)
        u = ((q[0] - p[0]) / L, (q[1] - p[1]) / L)
        ln = LineString([(p[0] - u[0] * 260, p[1] - u[1] * 260), (q[0] + u[0] * 260, q[1] + u[1] * 260)])
        mid = Point((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
        s = min((l for l in lines(ln.intersection(water), 8)), key=lambda l: l.distance(mid))
        a, b = s.coords[0], s.coords[-1]
        return (a[0] - u[0] * land, a[1] - u[1] * land), (b[0] + u[0] * land, b[1] + u[1] * land)

    def bridges(self, water, max_len=22, w=3.0, c='#f3e7d3', most=90, near=None, **kw):
        """A small arched bridge wherever a street drawn so far crosses `water` in one short stretch."""
        done, k = [], 0
        # the raw lines of the open data: a canal's bridge is a few steps there, too short to count as a street of its own
        for ln in (g for g, p in self.features('roads', near) if p.get('class') in ('pedestrian', 'footway', 'steps', 'residential', 'unclassified', 'living_street') and 'LineString' in g.geom_type):
            for s in lines(ln.intersection(water), 2):
                if s.length > max_len or k >= most or min(Point(q).distance(water.boundary) for q in (s.coords[0], s.coords[-1])) > 0.5 or max(Point(q).distance(water.boundary) for q in (s.coords[0], s.coords[-1])) > 0.5:
                    continue
                a, b = s.coords[0], s.coords[-1]
                m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
                if near is not None and not near.contains(Point(m)) or any(math.dist(m, q) < 13 for q in done):
                    continue
                L, brg = math.dist(a, b) + 5, math.degrees(math.atan2(b[0] - a[0], b[1] - a[1]))
                g = rect(*m, L, w, brg)
                if any(g.intersects(t) for t in self.taken):
                    continue
                k += 1
                done.append(m)
                self.mark(f'Bridge {k}', m, brg, [dict(t='bridge', a0=-L / 2, b0=0, a1=L / 2, b1=0, w=w, spans=1, y=kw.get('y', 2.6), low=0.3, pier=3.6, spring=-0.9, thick=0.45, parapet=kw.get('parapet', 0.8), foot=2)], 3, c=c, outline=g, on='low')
        return k

    def osm_water(self, subtypes=('ocean', 'river', 'lake', 'canal', 'water', 'bay'), min_area=400):
        fr = self.frame
        return unary_union([g.intersection(fr).buffer(0) for g, p in self.features('water', fr)
                            if p.get('subtype') in subtypes and 'Polygon' in g.geom_type and p.get('class') not in ('swimming_pool', 'fountain') and g.area > min_area])

    def osm_streets(self, area, kinds, skip=(), min_len=14, simplify=1.0, gap=5.0):
        """The streets of today inside `area` that still follow the old ones. kinds: class -> (kind, width)."""
        taken = []
        rows = []
        for g, p in self.features('roads', area):
            k = kinds.get(p.get('class'))
            if not k or (p.get('names') or '') in skip or 'LineString' not in g.geom_type:
                continue
            rows.append((k, g.intersection(area)))
        rank = {'main': 0, 'street': 1, 'alley': 2}
        out = []
        for key in sorted({r[0] for r in rows}, key=lambda k: (rank[k[0]], -k[1])):
            u = unary_union([g for k, g in rows if k == key])
            merged = linemerge(u) if u.geom_type == 'MultiLineString' else u
            for l in lines(merged, min_len):
                l = l.simplify(simplify)
                if taken:
                    # a footway drawn beside its street is the same street
                    near = unary_union(taken).buffer(gap)
                    for q in lines(l.difference(near), 0):
                        if q.length > min_len:
                            out.append((q, key))
                    continue
                out.append((l, key))
            taken += [l for l, k in out if k == key]
        for l, (kind, w) in out:
            self.street(l, kind, w)
        return out

    # ---- streets by rule
    def grid(self, area, bearing, along, across, kind='street', w=4.5, off=(0, 0), jitter=0.0, mains=()):
        """Straight streets on `bearing` every `across` metres and crossing ones every `along` metres, inside `area`."""
        cx, cy = off
        R = math.hypot(*(area.bounds[2] - area.bounds[0], area.bounds[3] - area.bounds[1]))
        for ang, step, tag in ((bearing, across, 'L'), (bearing + 90, along, 'T')):
            t = math.radians(ang)
            d, nrm = (math.sin(t), math.cos(t)), (math.cos(t), -math.sin(t))
            k = -int(R / step) - 1
            while k * step < R:
                o = k * step + (self.rng.uniform(-jitter, jitter) if k else 0)
                l = LineString([(cx + nrm[0] * o - d[0] * R, cy + nrm[1] * o - d[1] * R), (cx + nrm[0] * o + d[0] * R, cy + nrm[1] * o + d[1] * R)])
                m = (tag, k) in mains
                for s in lines(l.intersection(area), 12):
                    self.street(s, 'main' if m else kind, 9 if m else w)
                k += 1

    def subdivide(self, area, size, w=3.2, tilt=9.0, ratio=(0.38, 0.62), bearing=None, dead_ends=0.0, first=None, depth=0):
        """Grow an unplanned quarter: cut a block across its long side again and again, a lane along each cut."""
        for p in polys(area, 60):
            if p.area <= size * self.rng.uniform(0.75, 1.4):
                continue
            r = p.minimum_rotated_rectangle
            c = list(r.exterior.coords)
            e0, e1 = math.dist(c[0], c[1]), math.dist(c[1], c[2])
            a, b = (c[0], c[1]) if e0 >= e1 else (c[1], c[2])
            L = max(e0, e1)
            u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
            o = c[3] if e0 >= e1 else c[0]
            f = self.rng.uniform(*ratio)
            base = (a[0] + u[0] * L * f, a[1] + u[1] * L * f)
            t = math.radians(self.rng.uniform(-tilt, tilt))
            v = (-u[1], u[0])
            v = (v[0] * math.cos(t) - v[1] * math.sin(t), v[0] * math.sin(t) + v[1] * math.cos(t))
            R = max(e0, e1) * 2
            cut = LineString([(base[0] - v[0] * R, base[1] - v[1] * R), (base[0] + v[0] * R, base[1] + v[1] * R)])
            parts = split(p, cut)
            for s in lines(cut.intersection(p), 10):
                k = 'street' if w >= 4 else 'alley'
                if dead_ends and depth > 1 and self.rng.random() < dead_ends and s.length > 30:
                    s = LineString([s.interpolate(0), s.interpolate(s.length * 0.62)]) if self.rng.random() < 0.5 else LineString([s.interpolate(s.length), s.interpolate(s.length * 0.38)])
                self.street(s, k, w)
            for q in polys(parts, 40):
                self.subdivide(q, size, max(2.4, w * 0.86), tilt, ratio, dead_ends=dead_ends, depth=depth + 1)

    def quarters(self, area, size, **kw):
        """Fill what the streets drawn so far leave of `area` with grown lanes."""
        s = unary_union([l.buffer(wd / 2) for l, _, wd in self.streets] + [g.buffer(1) for g in self.open] + [g.buffer(3) for g in self.taken] + [self.water.buffer(4)])
        for p in polys(area.difference(s), 150):
            self.subdivide(p, size, **kw)

    @property
    def water(self):
        return unary_union([self.sea, self.river])

    # ---- out
    SHIP_M = {'galley-lateen': 45, 'dromon': 32, 'dhow': 18, 'gondola': 11, 'galley-square-sail': 45, 'river-boat': 7, 'river-barge-sail': 16}

    def moor(self):
        """Every ship on open water: moved to the nearest place where its whole length floats, clear of banks, bridges and
        the other ships, turned a little where the water is narrow. One that fits nowhere near is left out."""
        out, free = [], self.water.intersection(self.frame).difference(unary_union([g.buffer(1.5) for g in self.taken]) if self.taken else Polygon())
        for s in self.ships:
            if s.get('dry'):   # drawn up on the sand: it stays where it was put
                out.append(s)
                continue
            n = self.SHIP_M.get(s['model'], 20) * (s.get('size') or [1])[0]
            x, y = self.m(*s['at'])
            best = None
            for r in range(0, 160, 6):
                for k in range(max(1, r // 3)):
                    q = 2 * math.pi * k / max(1, r // 3)
                    for t in (0, 15, -15, 35, -35, 60, -60, 90):
                        b = math.radians(s['bearing'] + t)
                        px, py = x + r * math.cos(q), y + r * math.sin(q)
                        hull = LineString([(px - math.sin(b) * n * 0.55, py - math.cos(b) * n * 0.55), (px + math.sin(b) * n * 0.55, py + math.cos(b) * n * 0.55)]).buffer(n * 0.13)
                        if free.contains(hull):
                            best = (px, py, (s['bearing'] + t) % 360, hull)
                            break
                    if best:
                        break
                if best:
                    break
            if not best:
                print(self.id, 'no water for', s['model'], s['at'])
                continue
            free = free.difference(best[3].buffer(2))
            out.append(dict(s, at=self.ll(best[:2]), bearing=round(best[2], 1)))
        self.ships = out

    def write(self):
        if self.ships and not self.water.is_empty:
            self.moor()
        d = os.path.join(ROOT, 'public', 'map-cities', self.id)
        os.makedirs(d, exist_ok=True)
        fr, water = self.frame, self.water
        blocked = unary_union([g.buffer(1.0) for g in self.taken] + [water.buffer(1.5)])
        feats = []

        def put(g, **props):
            feats.append({'type': 'Feature', 'properties': props, 'geometry': mapping(_round(self.to_ll(g)))})
        for ln, kind, w in self.streets:
            for l in lines(ln.difference(blocked), 7):
                put(l, kind=kind, width_m=w)
        for g, props in self.f:
            put(g, **props)
        if not water.is_empty:
            ext = [g for g, p in self.f if p['kind'] == 'extent']
            for p in polys((water.intersection(ext[0].buffer(60)) if ext else water).simplify(0.5), 30):
                put(p, kind='keep_out', water=True)
        fc = {'type': 'FeatureCollection', 'lat0': self.lat0, 'seed': self.seed, 'style': self.style, 'year': self.year,
              'credits': self.credits, 'source': self.source, 'features': feats}
        if getattr(self, 'lot_scale', None):
            fc['lot_scale'] = self.lot_scale
        if getattr(self, 'trees', None) is not None:
            fc['trees'] = self.trees
        if getattr(self, 'loose_shade', None):
            fc['loose_shade'] = self.loose_shade
        json.dump(fc, open(os.path.join(d, 'plan-src.geojson'), 'w'), separators=(',', ':'), ensure_ascii=False)
        wf = []
        if not water.is_empty:
            w2 = water.intersection(fr).simplify(0.6)
            # by the sea the land of its year goes over the whole pack first (the map's own coast is coarse); inland the map
            # draws no water of its own this close, and a plate of land only showed its edge
            if not self.sea.is_empty:
                wf.append(dict(type='Feature', properties=dict(kind='land'), geometry=mapping(_round(self.to_ll(fr), 6))))
            for p in polys(w2, 20):
                wf.append(dict(type='Feature', properties=dict(kind='area', noink=True), geometry=mapping(_round(self.to_ll(p), 6))))
            shore = w2.boundary.difference(fr.boundary.buffer(2))
            for l in lines(shore, 5):
                wf.append(dict(type='Feature', properties=dict(kind='shore'), geometry=mapping(_round(self.to_ll(l), 6))))
        json.dump(dict(type='FeatureCollection', features=wf), open(os.path.join(d, 'water.geojson'), 'w'), separators=(',', ':'))
        od = os.path.join(os.path.dirname(__file__), 'out')
        os.makedirs(od, exist_ok=True)
        hero = next((v for n, v in self.views if n == 'hero'), self.views[0][1] if self.views else None)
        for s in self.signs:
            s.setdefault('view', hero)
        json.dump(dict(id=self.id, name=self.name, year=self.year, bbox=self.bbox, sea=mapping(_round(self.to_ll(self.sea.simplify(1)), 6)) if not self.sea.is_empty else None,
                       river=mapping(_round(self.to_ll(self.river.simplify(1)), 6)) if not self.river.is_empty else None, terrain=self.terrain, view=hero, signs=self.signs, ships=self.ships, stands=self.stands or (self.year - 60, self.year + 100)),
                  open(os.path.join(od, f'{self.id}.json'), 'w'), indent=1, ensure_ascii=False)
        print(self.id, 'streets', len(self.streets), 'features', len(feats))


def _round(g, n=7):
    from shapely import set_precision
    return set_precision(g, 10 ** -n)


def _xy(at, bearing, a, b):
    t = math.radians(bearing)
    return at[0] + math.sin(t) * a + math.cos(t) * b, at[1] + math.cos(t) * a - math.sin(t) * b


def footprint(parts, at, bearing):
    """The ground a list of parts covers, in the city's metres."""
    gs = []
    for p in parts:
        t = p['t']
        if t in ('box', 'iwan', 'pishtaq', 'awning', 'flat', 'stairs'):
            tr = math.radians(p.get('turn', 0))
            la, lb = abs(p['la']) / 2, p['lb'] / 2
            g = Polygon([(p.get('a', 0) + i * la * math.cos(tr) - j * lb * math.sin(tr), p.get('b', 0) + i * la * math.sin(tr) + j * lb * math.cos(tr)) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        elif t in ('cyl', 'dome', 'cone'):
            g = Point(p.get('a', 0), p.get('b', 0)).buffer(p['r'])
        elif t == 'turned':
            g = Point(p.get('a', 0), p.get('b', 0)).buffer(max(q[0] for q in p['p']))
        elif t == 'poly':
            g = Polygon(p['pts'])
        elif t == 'wall':
            pts = p['pts'] + ([p['pts'][0]] if p.get('closed') else [])
            g = LineString(pts).buffer(max(p['w'], (p.get('tower') or {}).get('size', 0)) / 2, cap_style=2, join_style=2)
        elif t in ('arcade', 'cols', 'bridge'):
            g = LineString([(p['a0'], p['b0']), (p['a1'], p['b1'])]).buffer(p.get('w', 1.4) / 2 if t == 'bridge' else p.get('d', 1.4) / 2, cap_style=2)
        else:
            continue
        gs.append(g.buffer(0))
    u = unary_union(gs)
    if u.geom_type != 'Polygon':
        u = u.buffer(3, join_style=2).buffer(-3, join_style=2)
        if u.geom_type != 'Polygon':
            u = u.convex_hull
    return Polygon([_xy(at, bearing, a, b) for a, b in u.exterior.coords]).buffer(0)


def shifted(parts, a=0.0, b=0.0, y=0.0):
    """The same parts moved in their own frame (no turning)."""
    out = []
    for p in parts:
        q = dict(p)
        for k in ('a', 'a0', 'a1'):
            if k in q:
                q[k] = round(q[k] + a, 2)
        for k in ('b', 'b0', 'b1'):
            if k in q:
                q[k] = round(q[k] + b, 2)
        if q['t'] not in ('bridge',) :
            for k in ('y', 'y0', 'y1'):
                if k in q:
                    q[k] = round(q[k] + y, 2)
        if a and 'a' not in p and p['t'] in ('box', 'iwan', 'pishtaq', 'cyl', 'dome', 'cone', 'stairs', 'flat'):
            q['a'] = a
        if b and 'b' not in p and p['t'] in ('box', 'iwan', 'pishtaq', 'cyl', 'dome', 'cone', 'stairs', 'flat'):
            q['b'] = b
        if 'pts' in q:
            q['pts'] = [[u + a, v + b] for u, v in q['pts']]
        if 'win' in q:
            w = q['win'] if isinstance(q['win'], list) else [q['win']]
            q['win'] = [dict(o, y=[v + y for v in o['y']] if isinstance(o['y'], list) else o['y'] + y) for o in w]
        out.append(q)
    return out


def minaret(h, base, c='#ecd3a6', a=0.0, b=0.0, kind='mamluk', y0=0.0):
    """mamluk: square, octagon, round with a bulb; persian: slim, tapering, tiled; square: Umayyad and Maghribi tower."""
    if kind == 'mamluk':
        s, o, r = h * 0.42, h * 0.33, h * 0.14
        return [dict(t='box', a=a, b=b, la=base, lb=base, y0=y0, y1=y0 + s, c=c, merlon='step', win=dict(w=base * 0.16, h=2.4, step=base, y=[y0 + s * 0.5, y0 + s * 0.78])),
                dict(t='cyl', a=a, b=b, r=base * 0.62, n=8, y0=y0 + s, y1=y0 + s + 0.8, c=c),
                dict(t='cyl', a=a, b=b, r=base * 0.38, n=8, y0=y0 + s, y1=y0 + s + o, c=c, win=dict(w=0.7, h=2.4, step=9, y=y0 + s + o * 0.45)),
                dict(t='cyl', a=a, b=b, r=base * 0.56, n=8, y0=y0 + s + o, y1=y0 + s + o + 0.8, c=c),
                dict(t='cyl', a=a, b=b, r=base * 0.22, n=8, y0=y0 + s + o + 0.8, y1=y0 + s + o + r, c=c),
                dict(t='dome', a=a, b=b, r=base * 0.26, y0=y0 + s + o + r, h=h * 0.1, n=8, m=4, shape='bulb', ribs=4, c=c, finial=1.6)]
    if kind == 'persian':
        return [dict(t='cyl', a=a, b=b, r=base * 0.5, r1=base * 0.36, n=10, y0=y0, y1=y0 + h * 0.8, c=c),
                dict(t='cyl', a=a, b=b, r=base * 0.62, n=10, y0=y0 + h * 0.8, y1=y0 + h * 0.8 + 0.9, c='#efe2c6'),
                dict(t='cyl', a=a, b=b, r=base * 0.3, n=8, y0=y0 + h * 0.8, y1=y0 + h * 0.93, c=c),
                dict(t='dome', a=a, b=b, r=base * 0.34, y0=y0 + h * 0.93, h=h * 0.07, n=8, m=3, ribs=4, c=c)]
    return [dict(t='box', a=a, b=b, la=base, lb=base, y0=y0, y1=y0 + h * 0.72, c=c, merlon='step', win=[dict(w=base * 0.13, h=2.6, step=base * 0.32, y=[y0 + h * 0.3, y0 + h * 0.52], shape='horseshoe')]),
            dict(t='box', a=a, b=b, la=base * 0.58, lb=base * 0.58, y0=y0 + h * 0.72, y1=y0 + h * 0.92, c=c, win=dict(w=1.2, h=2.4, step=9, y=y0 + h * 0.76, shape='horseshoe')),
            dict(t='dome', a=a, b=b, r=base * 0.26, y0=y0 + h * 0.92, h=h * 0.08, n=8, m=3, ribs=4, c=c, finial=1.8)]


def basilica(L, W, h, aisle, c, rc, win=None, apse=True, front=1, over=0.4, rise=None, turn=0):
    """A long church or hall: nave L x W, lower aisles, an apse at the far end (b = 0 its axis, a along it)."""
    wn = win or dict(w=1.4, h=3.2, step=5.2, y=h - 4.6)
    parts = [dict(t='box', la=L, lb=W, y0=0, y1=h, c=c, roof='gable', rise=rise or W * 0.32, rc=rc, over=over, win=wn)]
    if aisle:
        for s in (-1, 1):
            q = dict(wn, y=max(1.6, h * 0.5 - 3.6), h=min(wn['h'], h * 0.3))
            parts.append(dict(t='box', b=s * (W / 2 + aisle / 2), la=aisle, lb=L, turn=90 if s > 0 else -90, y0=0, y1=h * 0.5, c=c, roof='lean', rise=aisle * 0.36, rc=rc, over=0.2, win=q))
    if apse:
        a = -front * L / 2
        parts += [dict(t='cyl', a=a, r=W * 0.36, n=12, y0=0, y1=h * 0.78, c=c, win=dict(w=1.1, h=3, step=9, y=h * 0.35)), dict(t='cone', a=a, r=W * 0.39, y0=h * 0.78, h=W * 0.16, n=12, c=rc)]
    return parts


def colonnade(a0, b0, a1, b1, y1, n, c, r=0.45, y0=0.0, beam=0.9):
    return dict(t='cols', a0=a0, b0=b0, a1=a1, b1=b1, y0=y0, y1=y1, n=n, r=r, beam=beam, c=c)


def church(L, W, h, c, rc, tower=None, aisle=0.0, apse=True, front=1, win=None, rise=None):
    """A parish church L long and W wide over all, its front at +a; tower: (height, side, kind, share of L from the middle)."""
    ai = aisle or W * 0.24
    parts = basilica(L - (W * 0.3 if apse else 0), W - 2 * ai, h, ai, c, rc, win or dict(w=1.1, h=2.6, step=6, y=h - 3.6, shape='pointed'), apse, front, rise=rise)
    if tower:
        th, tb, kind, ta = tower
        s = min(8.5, max(5, W * 0.24))
        a, b = L * ta * front, tb * (W / 2 + s / 2)
        parts.append(dict(t='box', a=a, b=b, la=s, lb=s, y0=0, y1=th, c=c, win=dict(w=1.2, h=3.4, step=s * 0.36, y=[th - 5]), **({'roof': 'pyramid', 'rise': s * (1.6 if kind == 'spire' else 0.45), 'rc': c if kind == 'spire' else rc, 'over': 0.2} if kind != 'flat' else {'merlon': 'square'})))
    return parts


def column(a, b, r, y0, y1, c, head=None, n=12, **kw):
    """One tall column by itself: a square plinth, its base, the shaft, a Corinthian head."""
    k = r * 2.1
    return [dict(t='box', a=a, b=b, la=round(r * 3, 2), lb=round(r * 3, 2), y0=y0, y1=round(y0 + r * 0.5, 2), c=c, marks=False),
            dict(t='turned', a=a, b=b, n=n, c=c, p=[[round(r * 1.35, 2), round(y0 + r * 0.5, 2)], [round(r * 1.35, 2), round(y0 + r * 0.8, 2), 1], [r, round(y0 + r * 1.05, 2)], [round(r * 0.87, 2), round(y1 - k, 2)]], **kw),
            dict(t='capital', a=a, b=b, r=round(r * 0.87, 2), y0=round(y1 - k, 2), y1=y1, n=n, c=head or c)]


def temple(L, W, h, c, rc, base=2.0, n=(6, 11), r=0.7):
    """A columned temple on steps, its front at +a."""
    a, b = L / 2 - r * 1.5, W / 2 - r * 1.5
    t = base + h
    return [dict(t='box', la=L + 3, lb=W + 3, y0=0, y1=base * 0.5, c=c), dict(t='box', la=L, lb=W, y0=0, y1=base, c=c),
            dict(t='box', a=-L * 0.05, la=L * 0.7, lb=W * 0.6, y0=base, y1=t, c=c),
            colonnade(a, -b, a, b, t, n[0], c, r, base), colonnade(-a, -b, -a, b, t, n[0], c, r, base),
            colonnade(-a, -b, a, -b, t, n[1], c, r, base), colonnade(-a, b, a, b, t, n[1], c, r, base),
            dict(t='box', la=L, lb=W, y0=t + 0.9, y1=t + 1.7, c=c, roof='gable', rise=W * 0.17, rc=rc, over=0.4)]


def court_palace(L, W, h, nx, ny, t=14, c=None, merlon='step', win=None, a=0.0, b=0.0, **kw):
    """A palace of nx by ny open courts: wings t deep round and between them, L along a and W along b."""
    k = dict(y0=0, y1=h, merlon=merlon, **({'c': c} if c else {}), **({'win': win} if win else {}), **kw)
    out = [dict(t='box', a=round(a - L / 2 + t / 2 + (L - t) * i / nx, 2), b=b, la=t, lb=W, **k) for i in range(nx + 1)]
    ca = (L - t) / nx - t
    for i in range(nx):
        for j in range(ny + 1):
            out.append(dict(t='box', a=round(a - L / 2 + t + ca / 2 + (L - t) * i / nx, 2), b=round(b - W / 2 + t / 2 + (W - t) * j / ny, 2), la=round(ca, 2), lb=t, **k))
    return out


def portico(L, side, c, rc, deep=5.0, h=5.6, step=3.6, r=0.42, shops=None):
    """A covered walk L long on a street side: columns towards the street (side 1: they stand at -b), a tiled lean-to roof."""
    n = max(2, round(L / step))
    s = side
    return [colonnade(-L / 2, -s * (deep / 2 - 0.6), L / 2, -s * (deep / 2 - 0.6), h, n, c, r, 0.0, 0.7),
            dict(t='box', la=L, lb=deep, turn=0 if s > 0 else 180, y0=h + 0.7, y1=h + 0.95, c=c, roof='lean', rise=1.7, rc=rc, over=0.35)] + (
               [dict(t='box', b=s * (deep / 2 - 0.15), la=L, lb=0.3, y0=0, y1=h + 0.7, c=shops, win=dict(w=2.1, h=3.1, step=step, y=0.05, c='#8f6f55', frame=c))] if shops else [])


def _wall_line(self, name, ln, h, w, tower=None, merlon='big', seg=170, c=None, **kw):
    """A town wall along a line, in stretches short enough to stand on their own ground."""
    for li, l in enumerate(lines(ln, 12)):
        l = l.simplify(1.2)
        n = max(1, round(l.length / seg))
        from shapely.ops import substring
        for k in range(n):
            s = substring(l, l.length * k / n, l.length * (k + 1) / n)
            x, y = s.interpolate(0.5, normalized=True).coords[0]
            pts = [[round(q - y, 2), round(p - x, 2)] for p, q in s.coords]
            self.mark(f'{name} {li + 1}-{k + 1}', (x, y), 0, [dict(t='wall', pts=pts, h=h, w=w, merlon=merlon, **({'tower': tower} if tower else {}), **kw)], h, c=c, on='low',
                      outline=s.buffer(max(w, (tower or {}).get('size', 0)) / 2 + 0.5, cap_style=2, join_style=2))


City.wall_line = _wall_line
