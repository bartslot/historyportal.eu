"""
Shared town-fill code for the city plan tools (m0_street.py, build_plan.py). Pure geometry in metres.

Rules kept from the Rome look test: lots are filled frontage-first (a row of lots standing against each street, then
a back-to-back infill pass), houses 2-5 floors with a type (insula, domus, shop, warehouse) and a gable, hip or lean roof, one sun (azimuth 315, altitude 50)
that throws painted shadows to the south-east, and trees placed in yards, gaps and gardens.
"""
import math
import zlib

import numpy as np
from shapely import affinity
from shapely.geometry import LineString, MultiPoint, MultiPolygon, Point, Polygon, mapping
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree

KERB = 0.5              # gap between the roadway and the house fronts
SHADOW_DIR = (math.sin(math.radians(135)), math.cos(math.radians(135)))   # towards the south-east (x east, y north)
SHADOW_K = 0.84         # 1 / tan(50 deg)
TO_LIGHT = (-SHADOW_DIR[0], -SHADOW_DIR[1])
ROOF_H = {'gable': 2.6, 'hip': 2.2, 'lean': 1.3}
ROOFS = ['gable', 'hip', 'lean']


class Proj:
    """Metres per degree at one latitude (the same flat projection the look test used)."""

    def __init__(self, lat0):
        self.lat0 = lat0
        self.kx = 111320 * math.cos(math.radians(lat0))
        self.ky = 110574

    def to_m(self, p):
        return (p[0] * self.kx, p[1] * self.ky)

    def ll(self, p, places=6):
        return [round(p[0] / self.kx, places), round(p[1] / self.ky, places)]

    def geom_ll(self, g):
        if g.is_empty:
            return {'type': 'Polygon', 'coordinates': []}
        # step 8: shells counter-clockwise, holes clockwise. The map tells a hole from a new polygon by its winding, and a
        # hole wound as its shell was filled: whole yards went grey under the shadows once the back houses closed them in
        if g.geom_type == 'Polygon':
            g = orient(g, 1.0)
        elif g.geom_type == 'MultiPolygon':
            g = MultiPolygon([orient(p, 1.0) for p in g.geoms])
        m = mapping(g)

        def conv(c):
            if isinstance(c[0], (int, float)):
                return self.ll(c)
            return [conv(x) for x in c]
        return {'type': m['type'], 'coordinates': conv(m['coordinates'])}


def poly_only(g, min_area=0.3):
    polys = [g] if g.geom_type == 'Polygon' else [x for x in getattr(g, 'geoms', []) if x.geom_type == 'Polygon']
    polys = [p for p in polys if p.area > min_area]
    return polys[0] if len(polys) == 1 else MultiPolygon(polys)


def ellipse(cx, cy, long_m, short_m, bearing, n=72):
    t = math.radians(bearing)
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        u, v = long_m / 2 * math.cos(a), short_m / 2 * math.sin(a)       # along the long axis, across it
        pts.append((cx + u * math.sin(t) + v * math.cos(t), cy + u * math.cos(t) - v * math.sin(t)))
    return Polygon(pts)


def sweep(poly, h):
    """Shadow of a prism of height h standing on poly: poly swept by h*0.84 to the south-east."""
    dx, dy = SHADOW_DIR[0] * h * SHADOW_K, SHADOW_DIR[1] * h * SHADOW_K
    parts = [poly, affinity.translate(poly, dx, dy)]
    pts = list(poly.exterior.coords)
    for a, b in zip(pts, pts[1:]):
        parts.append(Polygon([a, b, (b[0] + dx, b[1] + dy), (a[0] + dx, a[1] + dy)]).buffer(0))
    return unary_union(parts)


def seed_of(lot_id):
    return zlib.crc32(lot_id.encode()) & 0x7fffffff


def tangent_normal(line, s):
    L = line.length
    a, b = line.interpolate(max(0, s - 1.5)), line.interpolate(min(L, s + 1.5))
    tx, ty = b.x - a.x, b.y - a.y
    t = math.hypot(tx, ty) or 1
    return (tx / t, ty / t), (-ty / t, tx / t)        # normal = left of travel


def _polys(g, min_area=0.0):
    return [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and p.area > min_area]


def runs_of(co, fr):
    """Runs of consecutive frontage edges around a ring: edge i runs from co[i] to co[i+1]."""
    n = len(co)
    if not any(fr):
        return []
    if all(fr):
        return [co + [co[0]]]
    i = next(k for k in range(n) if fr[k] and not fr[k - 1])
    out, cnt = [], 0
    while cnt < n:
        if fr[i % n]:
            run = [co[i % n]]
            while cnt < n and fr[i % n]:
                run.append(co[(i + 1) % n])
                i += 1
                cnt += 1
            out.append(run)
        else:
            i += 1
            cnt += 1
    return out


LOT_SCALE = [1.0, 1.0, 1.0]   # another town's lots: how much wider and deeper than Rome's, and how many gaps between (plan-src `lot_scale`)


def fill_blocks(land, street, rng, placed):
    """Fill the land frontage-first. `placed` holds polygons already standing (modified in place).
    Returns (lots, yards): lots are dicts {ring, pts, d, pass_no}, yards are open spots for trees."""
    land_polys = [g for g in _polys(land, 60)]
    near_street = prep(street.buffer(KERB + 0.35))
    ptree = STRtree(placed)
    blk_yards, bl = [], []
    for pass_no in (1, 2):
        if pass_no == 1:
            near_pass, yard_p, dr, wr = near_street, 1 / 7, (11, 22), (6, 14)
        else:      # infill: back-to-back lots against the first-pass lots so the blocks read as dense
            rest = land.difference(unary_union(placed[len(placed) - len(bl):] if bl else []).buffer(0.3)) if bl else land
            land_polys = _polys(rest, 60)
            near_pass = prep(unary_union(placed).buffer(0.35).difference(street.buffer(KERB + 0.35)))
            yard_p, dr, wr = 1 / 12, (8, 16), (6, 12)
        for blk in land_polys:
            blk = orient(blk.simplify(0.3), 1.0)
            if blk.is_empty or blk.geom_type != 'Polygon':
                continue
            blk_in = blk.buffer(0.15)
            for rg in [blk.exterior] + list(blk.interiors):
                co = list(rg.coords)[:-1]
                n_ = len(co)
                fr = [near_pass.contains(Point((co[i][0] + co[(i + 1) % n_][0]) / 2, (co[i][1] + co[(i + 1) % n_][1]) / 2)) for i in range(n_)]
                for run in runs_of(co, fr):
                    rl = LineString(run)
                    if rl.length < 8:
                        continue
                    Lr, s = rl.length, float(rng.uniform(1, 4))
                    prev, chain = None, []
                    while s < Lr - 3:
                        w = float(rng.uniform(*wr)) * LOT_SCALE[0]
                        if s + w > Lr:
                            break
                        if rng.random() < yard_p * LOT_SCALE[2]:
                            (_, _), (nx, ny) = tangent_normal(rl, s + w / 2)
                            q = rl.interpolate(s + w / 2)
                            blk_yards.append((q.x + nx * 8, q.y + ny * 8))
                            s += w
                            prev = None
                            continue
                        d0 = float(rng.uniform(*dr)) * LOT_SCALE[1]
                        got = None
                        for d in (d0, d0 * 0.85, d0 * 0.7, d0 * 0.55, d0 * 0.4):
                            if d < 7:
                                break
                            pts = {}
                            for tag, ss in (('0', s), ('1', s + w)):
                                (_, _), (nx, ny) = tangent_normal(rl, ss)
                                q = rl.interpolate(ss)
                                pts['F' + tag] = (q.x, q.y)
                                pts['B' + tag] = (q.x + nx * d, q.y + ny * d)
                                pts['N' + tag] = (nx, ny)
                            poly = Polygon([pts['F0'], pts['F1'], pts['B1'], pts['B0']])
                            if not poly.is_valid or poly.area < 40 or not blk_in.contains(poly):
                                continue
                            if any(placed[i].intersection(poly).area > 0.05 for i in ptree.query(poly)):
                                continue
                            got = (pts, poly, d)
                            break
                        if got is None:
                            s += 2.0
                            prev = None
                            continue
                        pts, poly, d = got
                        lot = dict(pts=pts, d=d, prev=prev, pass_no=pass_no)
                        if prev is not None:
                            prev['next'] = lot
                        chain.append(lot)
                        placed.append(poly)
                        ptree = STRtree(placed)
                        prev = lot
                        s += w
                    for lot in chain:
                        p_ = lot['pts']
                        ring = [p_['F0'], p_['F1']]
                        nxt, prv = lot.get('next'), lot['prev']
                        if nxt is not None and nxt['d'] < lot['d']:
                            ring.append((p_['F1'][0] + p_['N1'][0] * nxt['d'], p_['F1'][1] + p_['N1'][1] * nxt['d']))
                        ring += [p_['B1'], p_['B0']]
                        if prv is not None and prv['d'] < lot['d']:
                            ring.append((p_['F0'][0] + p_['N0'][0] * prv['d'], p_['F0'][1] + p_['N0'][1] * prv['d']))
                        if not Polygon(ring).exterior.is_ccw:
                            ring = ring[::-1]
                        lot['ring'] = ring
                        bl.append(lot)
    return bl, blk_yards


def jog_fronts(bl, seed=0, out_max=0.45):
    """Step 11: the street walls are no ruled lines. Each street-front lot's front corners move along the lot's own
    normal by a slow drift laid over the plane (so a long row bows and turns a little) plus a jog of its own (0.2-0.6 m,
    on a little over half the lots), out towards the street by 0 to `out_max` (inside the KERB strip, never onto the
    paving; never back, so the strip between paving and wall never widens). Two neighbours share the drift at their
    shared corner and differ by their jogs, so the row steps there: their party wall stays on its line, only its length
    at the front changes, so no gap or overlap opens. Its own stream (a hash of the lot's corners and `seed`), so no
    other draw of the plan moves. This only records the moves on each lot (`jog`); apply_jogs makes them once the
    plan's yards, back houses and trees are laid out on the lots as they were."""
    def drift(p):
        x, y = p
        return 0.2 * math.sin(x / 23.0 + 1.3 + seed * 0.7) * math.cos(y / 29.0 + 0.4) + 0.12 * math.sin((x + y) / 41.0 + seed)
    for lot in bl:
        if lot.get('pass_no') != 1:
            continue
        p_ = lot['pts']
        key = f"{seed}:{p_['F0'][0]:.2f},{p_['F0'][1]:.2f},{p_['F1'][0]:.2f},{p_['F1'][1]:.2f}"
        h = zlib.crc32(key.encode()) & 0xffffffff
        u1, u2, u3 = (h & 0x3ff) / 1023.0, ((h >> 10) & 0x3ff) / 1023.0, ((h >> 20) & 0x3ff) / 1023.0
        jog = (0.2 + 0.4 * u2) * (-1.0 if u3 < 0.5 else 1.0) if u1 < 0.58 else 0.0
        lot['jog'] = [(p_['F' + t], p_['N' + t], -max(0.0, min(out_max, 0.2 + drift(p_['F' + t]) + jog))) for t in ('0', '1')]


def apply_jogs(lots, tol=0.05):
    """Move each lot's front corners as jog_fronts recorded (`jog` on the lot, removed here). A corner is found by
    position (the ring may have been snapped or cleaned since); a move that would make the ring invalid is skipped.
    Returns the number of lots moved."""
    moved = 0
    for lot in lots:
        jg = lot.pop('jog', None)
        if not jg:
            continue
        ring = list(lot['ring'])
        hit = False
        for f, nrm, d in jg:
            for k, r in enumerate(ring):
                if abs(r[0] - f[0]) < tol and abs(r[1] - f[1]) < tol:
                    ring[k] = (r[0] + nrm[0] * d, r[1] + nrm[1] * d)
                    hit = True
        if hit and Polygon(ring).is_valid:
            lot['ring'] = ring
            moved += 1
    return moved


def finish_lots(bl, rng, near_main, prefix='B', start=0, blocks=()):
    """Floors, roof, shops and ids for filled lots. near_main(point) is the distance to the main street (near it the
    houses are taller). blocks: [(prepared polygon, props)] with floors_min, floors_max, shops overriding the rule,
    and `type` (insula | domus | shop | warehouse) setting the kind of house outright."""
    lots = []
    for i, lot in enumerate(bl):
        nm = near_main(Point(lot['pts']['F0']))
        fl = [0.15, 0.35, 0.3, 0.2] if nm < 60 else [0.4, 0.4, 0.15, 0.05]
        floors = int(rng.choice([2, 3, 4, 5], p=fl))
        roof = str(rng.choice(ROOFS, p=[0.45, 0.35, 0.2]))
        a_, b_ = lot['pts']['F0'], lot['pts']['F1']
        shops = bool(lot['pass_no'] == 1 and rng.random() < 0.30)
        fixed = False                      # a drawn block that sets the floors keeps them
        forced = None
        court = None
        balcony = None
        plain = False
        if blocks:
            c = Polygon(lot['ring']).representative_point()
            tag = None
            for pp, props in blocks:
                if props.get('late'):
                    continue                   # step 12: laid out after everything else (late_courts)
                if pp.contains(c):
                    if not any(k in props for k in ('floors_min', 'floors_max', 'shops')):
                        # a tag: it only sets a type or a court, and the block under it still has its say (and its draws)
                        tag = tag or props
                        continue
                    lo = int(props.get('floors_min', floors))
                    hi = int(props.get('floors_max', max(lo, floors)))
                    floors = int(rng.integers(lo, max(lo, hi) + 1))
                    fixed = 'floors_min' in props or 'floors_max' in props
                    if 'shops' in props:
                        sh = props['shops']
                        shops = bool(rng.random() < sh) if isinstance(sh, (int, float)) and not isinstance(sh, bool) else bool(sh)
                    forced = props.get('type')
                    plain = bool(props.get('plain'))
                    court = props.get('court')
                    break
            if tag:
                forced = tag.get('type', forced)
                court = tag.get('court', court)
                balcony = tag.get('balcony')
        lot_id = f'{prefix}{start + i + 1:03d}' if prefix == 'B' else f'{prefix}{start + i + 1:02d}'
        kind, floors = house_type(lot_id, lot['ring'], (a_, b_), floors, shops, fixed)
        if forced == 'domus':
            # a house round a court needs a lot that is roomy and fills its rectangle; any other lot keeps the rule's kind
            pg = Polygon(lot['ring'])
            box = pg.minimum_rotated_rectangle
            short = min(math.dist(*box.exterior.coords[0:2]), math.dist(*box.exterior.coords[1:3]))
            if pg.area < 0.9 * box.area or (pg.area < 110 and not (court == 'peristyle' and short >= 8)):
                forced = None
        if forced in ('insula', 'domus', 'shop', 'warehouse'):
            kind, floors = forced, (min(floors, 2) if forced == 'domus' else max(floors, 3) if forced == 'insula' else floors)
        lots.append(dict(id=lot_id, ring=lot['ring'], type=kind,
                         floors=floors, roof=roof, shops=shops, front=((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2),
                         shared=[], h=floors * 3.2 + ROOF_H[roof], court=court if kind == 'domus' else None,
                         **({'balcony': balcony} if balcony and kind == 'insula' else {}),
                         **({'plain': True} if plain else {}),
                         **({'jog': lot['jog']} if lot.get('jog') else {})))
    return lots


def merge_courts(lots, blocks, land, street):
    """A block drawn with merge: true becomes ONE house round a court: every lot whose middle falls inside it makes
    way, and a domus fills the drawn rectangle (clipped to the land), placed first so its neighbours give way to it
    (resolve_overlaps). For a court the traced lots are too small to carry. The block's `court` (default
    peristyle), floors_min (default 2) and its name are kept; the house fronts the street nearest to it. A block that only
    tags (no floors_min/max or shops, so it takes no draws from the shared stream and moves no other lot) gives the
    house's floors as court_floors and its tabernae on the street as court_shops."""
    out = list(lots)
    added = []
    for k, (pp, props) in enumerate(blocks):
        if not props.get('merge') or props.get('late'):
            continue
        box = pp.context
        ring = box.intersection(land).buffer(0)
        if ring.is_empty:
            continue
        if ring.geom_type != 'Polygon':
            ring = max(ring.geoms, key=lambda q: q.area)
        ring = orient(ring.simplify(0.05), 1.0)
        out = [l for l in out if not ring.contains(Polygon(l['ring']).representative_point())]
        co = list(ring.exterior.coords)[:-1]
        edges = [(co[i], co[(i + 1) % len(co)]) for i in range(len(co))]
        a_, b_ = min(edges, key=lambda e: street.distance(LineString(e)))
        floors = int(props.get('floors_min', props.get('court_floors', 2)))
        added.append(dict(id=f'C{k + 1:02d}', ring=[(round(x, 3), round(y, 3)) for x, y in co], type='domus', floors=floors,
                          roof='hip', shops=bool(props.get('court_shops', False)), front=((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2), shared=[],
                          h=floors * 3.2 + ROOF_H['hip'], court=props.get('court', 'peristyle')))
    lots[:] = added + out


def late_courts(lots, blocks, land, street):
    """Step 12: the courts drawn with late: true, laid out after everything else (lots, yards, back houses, trees, jogs),
    so that no other lot id, draw or tree moves. As merge_courts: every lot whose middle falls in the rectangle makes way
    and a domus fills it (clipped to the land); the neighbours that reach into it are cut back to it (their largest part
    kept). Returns the new courts' rings (shapely), for the trees."""
    rings = []
    for k, (pp, props) in enumerate(blocks):
        if not (props.get('merge') and props.get('late')):
            continue
        ring = pp.context.intersection(land).buffer(0)
        if ring.is_empty:
            continue
        if ring.geom_type != 'Polygon':
            ring = max(ring.geoms, key=lambda q: q.area)
        ring = orient(ring.simplify(0.05), 1.0)
        lots[:] = [l for l in lots if not ring.contains(Polygon(l['ring']).representative_point())]
        for l in lots:
            g = Polygon(l['ring']).buffer(0)
            if g.intersection(ring).area <= 1e-4:
                continue
            g = g.difference(ring)
            parts = [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and q.area > 1.0]
            if parts:
                q = max(parts, key=lambda q: q.area)
                # step 13: a strip under 2 m thick left along the court's edge goes (a four-floor slab 0.4 m deep stood in the
                # hero's right front where the street cuts the court's corner); mitred, so the corners stay square
                op = q.buffer(-1.0, join_style=2).buffer(1.0, join_style=2).intersection(q)
                if not op.is_empty and op.area < q.area - 0.5:
                    ops = [r for r in (op.geoms if hasattr(op, 'geoms') else [op]) if r.geom_type == 'Polygon' and r.area > 1.0]
                    if ops:
                        q = max(ops, key=lambda r: r.area)
                q = orient(q.simplify(0.02), 1.0)
                l['ring'] = [(round(x, 3), round(y, 3)) for x, y in list(q.exterior.coords)[:-1]]
                l['h'] = l['floors'] * 3.2 + ROOF_H[l['roof']]
                l.pop('jog', None)
        co = list(ring.exterior.coords)[:-1]
        edges = [(co[i], co[(i + 1) % len(co)]) for i in range(len(co))]
        a_, b_ = min(edges, key=lambda e: street.distance(LineString(e)))
        floors = int(props.get('court_floors', 1))
        lots.insert(0, dict(id=f'C{k + 1:02d}', ring=[(round(x, 3), round(y, 3)) for x, y in co], type='domus', floors=floors,
                            roof='hip', shops=bool(props.get('court_shops', False)), front=((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2), shared=[],
                            h=floors * 3.2 + ROOF_H['hip'], court=props.get('court', 'peristyle')))
        rings.append(ring)
    lots[:] = [l for l in lots if len(l['ring']) >= 3]
    # a late block with late_floors only sets the floors of the lots whose middle falls in it (after the courts above);
    # step 13: late_balcony_at (a point, metres) gives the big balcony of a lot marked balcony 'big' to its wall nearest that
    # point as well (house-kit.js), when that is not its street wall
    for pp, props in blocks:
        if props.get('late') and not props.get('merge') and ('late_floors' in props or 'late_balcony_at' in props):
            for l in lots:
                if pp.contains(Polygon(l['ring']).representative_point()):
                    if 'late_floors' in props:
                        l['floors'] = int(props['late_floors'])
                        l['h'] = l['floors'] * 3.2 + ROOF_H[l['roof']]
                    if 'late_balcony_at' in props:
                        l['balcony_at'] = tuple(props['late_balcony_at'])
    return rings


def late_splits(lots, blocks, street):
    """Step 12: a merged court drawn with late_split: [d1, d2, ...] is cut, after the layout, across its depth from the
    street into houses: the first on the street (split_floors[0] floors, its shops if the court had them), the others
    behind it without shops (split_court_last: the last keeps the court); ids C03a, C03b, ... (the court's id and a
    letter). Nothing else moves."""
    for k, (pp, props) in enumerate(blocks):
        if not props.get('late_split') or props.get('late'):
            continue
        cid = f'C{k + 1:02d}'
        i = next((j for j, l in enumerate(lots) if l['id'] == cid), None)
        if i is None:
            continue
        c = lots[i]
        g = Polygon(c['ring'])
        fx, fy = c['front']
        if props.get('split_from'):            # the side to cut from (the street the first house fronts), as a point near it
            sx, sy = props['split_from']
            co = list(g.exterior.coords)[:-1]
            e = min(((co[j], co[(j + 1) % len(co)]) for j in range(len(co))), key=lambda e: LineString(e).distance(Point(sx, sy)))
            fx, fy = (e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2
        # the street side: the unit normal from the front's middle into the lot
        cx, cy = g.centroid.x, g.centroid.y
        co = list(g.exterior.coords)[:-1]
        edges = [(co[j], co[(j + 1) % len(co)]) for j in range(len(co))]
        a_, b_ = min(edges, key=lambda e: math.dist(((e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2), (fx, fy)))
        ux, uy = b_[0] - a_[0], b_[1] - a_[1]
        L = math.hypot(ux, uy) or 1.0
        nx, ny = -uy / L, ux / L
        if (cx - fx) * nx + (cy - fy) * ny < 0:
            nx, ny = -nx, -ny
        cuts = [0.0] + [float(d) for d in props['late_split']] + [1e4]
        fls = props.get('split_floors', [2] + [1] * (len(cuts) - 2))
        new = []
        for j in range(len(cuts) - 1):
            d0, d1 = cuts[j], cuts[j + 1]
            band = Polygon([(fx - ux * 50 + nx * d0, fy - uy * 50 + ny * d0), (fx + ux * 50 + nx * d0, fy + uy * 50 + ny * d0),
                            (fx + ux * 50 + nx * d1, fy + uy * 50 + ny * d1), (fx - ux * 50 + nx * d1, fy - uy * 50 + ny * d1)])
            q = g.intersection(band).buffer(0)
            if q.is_empty or q.geom_type != 'Polygon' or q.area < 4:
                continue
            q = orient(q.simplify(0.02), 1.0)
            fl = int(fls[min(j, len(fls) - 1)])
            last = j == len(cuts) - 2
            keep_court = last and props.get('split_court_last')     # the last part stays a house round its court
            roof = 'hip' if j == 0 or keep_court else 'gable'
            fr = (fx + nx * d0, fy + ny * d0) if j else (fx, fy)
            new.append(dict(id=f'{cid}{chr(97 + j)}', ring=[(round(x, 3), round(y, 3)) for x, y in list(q.exterior.coords)[:-1]],
                            type='shop' if j == 0 and c['shops'] else 'domus', floors=fl, roof=roof, shops=bool(c['shops'] and j == 0),
                            front=fr, shared=[], h=fl * 3.2 + ROOF_H[roof], court=c['court'] if keep_court else None))
        lots[i:i + 1] = new


def house_type(lot_id, ring, frontage, floors, shops, fixed=False):
    """The kind of house on a lot (resources/js/timemap/city/house-kit.js builds each differently) and its floors.
    Roughly two in three are insulae (3-5 floors, shops below), one in five a domus (low, round an atrium or a
    garden), the rest small shop-houses and a few warehouses. Decided from the lot and a hash of its id, never from
    the shared random stream, so adding types leaves the layout, the trees and the seeds as they were.
    A domus is never taller than two floors: a three-floor lot that becomes one loses a floor."""
    pick = (zlib.crc32(('type:' + lot_id).encode()) & 0xffff) / 65536
    area = Polygon(ring).area
    depth = area / (math.dist(*frontage) or 1)
    roomy = area >= 95 and depth >= 9
    if floors >= 4 or (floors == 3 and (fixed or shops or not roomy or pick >= 0.42)):
        return 'insula', floors
    if floors == 3:
        return 'domus', 2
    if shops:
        return 'shop', floors
    if area >= 150 and pick < 0.22:
        return 'warehouse', floors
    if roomy:
        return 'domus', floors
    return 'shop', floors


def find_shared(lots):
    """Shared edges, found by geometry: an edge that lies along other lots for most of its length has no wall of its
    own to show (a neighbour stands against it)."""
    polys_ = [Polygon(l['ring']) for l in lots]
    stree_ = STRtree(polys_)
    for li, lot in enumerate(lots):
        ring = lot['ring']
        lot['shared'] = []
        lot.pop('lower', None)
        nb = [k for k in stree_.query(polys_[li].buffer(0.5)) if k != li]
        if not nb:
            continue
        others = unary_union([polys_[k] for k in nb]).buffer(0.45)     # 0.45: the narrow gap (ambitus) the infill leaves counts as none
        for j in range(len(ring)):
            a, b = ring[j], ring[(j + 1) % len(ring)]
            ln = math.dist(a, b)
            if ln < 0.05:
                continue
            if LineString([a, b]).intersection(others).length >= 0.6 * ln:
                lot['shared'].append(j)
                # a party wall that stands at least a floor above every neighbour along it shows its upper floors:
                # record the neighbours' floors, so the house can give that part of the wall windows
                edge = LineString([a, b]).buffer(0.5, cap_style=2)
                along = [lots[k] for k in nb if polys_[k].intersects(edge)]
                if along:
                    top = max(int(o.get('floors', 2)) for o in along)
                    if top < int(lot.get('floors', 2)):
                        lot.setdefault('lower', {})[str(j)] = top


def clean_rings(lots):
    """A lot with a spike (a corner sharper than 25 degrees) loses it: nothing can be built in a spike, and a roof over one
    pokes into the neighbours."""
    for lot in lots:
        r = lot['ring']
        n = len(r)
        sharp = False
        for i in range(n):
            a, b, c = r[i - 1], r[i], r[(i + 1) % n]
            v1, v2 = (a[0] - b[0], a[1] - b[1]), (c[0] - b[0], c[1] - b[1])
            l = math.hypot(*v1) * math.hypot(*v2)
            if l < 1e-9 or math.degrees(math.acos(max(-1.0, min(1.0, (v1[0] * v2[0] + v1[1] * v2[1]) / l)))) < 25:
                sharp = True
                break
        if not sharp:
            continue
        g0 = Polygon(r).buffer(0)
        g = g0.buffer(-0.6, join_style=2).buffer(0.6, join_style=2).intersection(g0).simplify(0.05)
        parts = [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if not q.is_empty and q.geom_type == 'Polygon']
        if not parts:
            continue
        g = orient(max(parts, key=lambda q: q.area), 1.0)
        if g.area > 20:
            lot['ring'] = [(round(x, 3), round(y, 3)) for x, y in list(g.exterior.coords)[:-1]]


def resolve_overlaps(lots):
    """Lots never overlap: where two do (the block filler leaves a few slivers), the later one gives way."""
    polys_ = [Polygon(l['ring']).buffer(0) for l in lots]
    stree_ = STRtree(polys_)
    for li in range(len(lots)):
        g = polys_[li]
        cut = False
        for k in stree_.query(g):
            if k >= li or polys_[k].is_empty:
                continue
            if g.intersection(polys_[k]).area > 1e-4:
                g = g.difference(polys_[k])
                cut = True
        if not cut:
            continue
        parts = [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and not q.is_empty]
        if not parts:
            continue
        q = max(parts, key=lambda q: q.area).simplify(0.02)
        for k in stree_.query(q):             # simplifying may step back over a neighbour by a hair: take that off again
            if k < li and not polys_[k].is_empty and q.intersection(polys_[k]).area > 0:
                q = q.difference(polys_[k])
                if q.geom_type != 'Polygon':
                    q = max([r for r in getattr(q, 'geoms', [q]) if r.geom_type == 'Polygon'], key=lambda r: r.area)
        q = orient(q, 1.0)
        polys_[li] = q
        lots[li]['ring'] = [(round(x, 3), round(y, 3)) for x, y in list(q.exterior.coords)[:-1]]


def _roof_outline(ring, over, pins):
    """The outline of a roof over `ring` as resources/js/timemap/city/roof-plan.js roofFaces finds it: every corner pushed
    out by the overhangs of its two edges (the mitre, cut short at a sharp corner), a pinned corner kept on the lot."""
    n = len(ring)
    out, lens = [], []
    for j in range(n):
        a, b = ring[j], ring[(j + 1) % n]
        ln = math.dist(a, b) or 1.0
        lens.append(ln)
        out.append(((b[1] - a[1]) / ln, -(b[0] - a[0]) / ln))            # outward normal of a counter-clockwise ring
    o = [0.0 if lens[j] < 1.0 else over[j] for j in range(n)]
    pts = []
    for j in range(n):
        i = (j - 1) % n
        v = ring[j]
        if j in pins or (o[i] == 0 and o[j] == 0):
            pts.append(v)
            continue
        det = out[i][0] * out[j][1] - out[i][1] * out[j][0]
        if abs(det) < 0.2:
            m = (out[i][0] + out[j][0], out[i][1] + out[j][1])
            ml = math.hypot(*m) or 1.0
            q = (m[0] / ml * min(o[i], o[j]), m[1] / ml * min(o[i], o[j]))
        else:
            q = ((o[i] * out[j][1] - o[j] * out[i][1]) / det, (o[j] * out[i][0] - o[i] * out[j][0]) / det)
            far, cap = math.hypot(*q), 1.5 * max(o[i], o[j], 0.01)
            if far > cap:
                q = (q[0] * cap / far, q[1] * cap / far)
        pts.append((v[0] + q[0], v[1] + q[1]))
    return pts


def find_tight(lots, reach=0.5, overhang=0.45, depth=0.02):
    """Where a roof may not stand out over its wall, because another lot is closer than the overhang.
    `tight`: edges that are not shared whose overhang would reach a neighbour.
    `pins`: corners whose pushed-out roof corner would land on a neighbour.
    The roof's footprint (the lot and the band its outline adds round it) is checked against the neighbours, and the
    edge or corner nearest each overlap deeper than `depth` gives up its overhang, until none is left."""
    polys_ = [Polygon(l['ring']) for l in lots]
    stree_ = STRtree(polys_)
    for li, lot in enumerate(lots):
        ring = lot['ring']
        n = len(ring)
        lot['tight'], lot['pins'] = [], []
        nb = [k for k in stree_.query(polys_[li].buffer(reach * 3)) if k != li]
        if not nb:
            continue
        others = unary_union([polys_[k] for k in nb])
        own = polys_[li].buffer(0)
        shared = set(lot['shared'])
        tight, pins = set(), set()
        for _ in range(4 * n):
            over = [0.0 if (j in shared or j in tight) else overhang for j in range(n)]
            ol = _roof_outline(ring, over, pins)
            band = [Polygon([ring[j], ring[(j + 1) % n], ol[(j + 1) % n], ol[j]]).buffer(0) for j in range(n)]
            foot = unary_union([own] + [b for b in band if not b.is_empty])
            bad = foot.difference(own).intersection(others).buffer(-depth)
            if bad.is_empty:
                break
            pt = bad.representative_point()
            pt = (pt.x, pt.y)
            # the nearest piece of the lot's outline: a corner (pin it) or the inside of an edge (no overhang there)
            best = None
            for j in range(n):
                a, b = ring[j], ring[(j + 1) % n]
                dx, dy = b[0] - a[0], b[1] - a[1]
                L2 = dx * dx + dy * dy or 1.0
                t = ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / L2
                tc = min(1.0, max(0.0, t))
                d = math.hypot(pt[0] - a[0] - dx * tc, pt[1] - a[1] - dy * tc)
                if best is None or d < best[0]:
                    best = (d, j, t)
            _, j, t = best
            ln = math.dist(ring[j], ring[(j + 1) % n])
            end = 0.6 / max(ln, 0.6)
            corner = j if t < end else (j + 1) % n if t > 1 - end else None
            if corner is not None and corner not in pins:
                pins.add(corner)
            elif j not in tight and j not in shared:
                tight.add(j)
            else:
                # everything near is already given up: take the overhang off both edges at that corner
                c = corner if corner is not None else j
                if c not in pins:
                    pins.add(c)
                elif (c - 1) % n not in tight and (c - 1) % n not in shared:
                    tight.add((c - 1) % n)
                else:
                    break
        lot['tight'], lot['pins'] = sorted(tight), sorted(pins)


def _tree(rng, x, y, species=None):
    sp = species or ('pine' if rng.random() < 0.55 else 'cypress')
    h = float(rng.uniform(11, 16)) if sp == 'pine' else float(rng.uniform(9, 15))
    return dict(x=x, y=y, species=sp, height_m=round(h, 1), variant=int(rng.integers(0, 3)))


def place_trees(rng, yards, blocked_geom, houses, near, free_zone, center, spread=400, want=(10, 13), extra=(25, 41)):
    """Trees in the yards first, then in the gaps near the street; not on the street, in a lot, on a square.
    near: geometry the first group stays within 55 m of. free_zone: where the extra groups may stand."""
    houses_b = houses.buffer(1.5)
    blocked_b = blocked_geom.buffer(0)
    trees = []

    def free(x, y):
        p = Point(x, y)
        return (not blocked_b.intersects(p.buffer(2.0)) and not houses_b.intersects(p)
                and all(math.hypot(x - t['x'], y - t['y']) > 6 for t in trees) and near.distance(p) < 55)
    cand = list(yards)
    b = near.bounds
    for _ in range(400):
        cand.append((float(rng.uniform(b[0] - 40, b[2] + 40)), float(rng.uniform(b[1] - 40, b[3] + 40))))
    n_want = int(rng.integers(*want))
    for x, y in cand:
        if len(trees) >= n_want:
            break
        if free(x, y):
            trees.append(_tree(rng, x, y))
    # extra trees in open ground between the background houses, mostly in small groups
    n_extra, target = 0, int(rng.integers(*extra))
    bx0, by0 = center
    for _ in range(4000):
        if n_extra >= target:
            break
        gx, gy = float(rng.uniform(bx0 - spread, bx0 + spread)), float(rng.uniform(by0 - spread, by0 + spread))
        if not free_zone.contains(Point(gx, gy)):
            continue
        size = int(rng.choice([1, 2, 3, 4], p=[0.2, 0.3, 0.3, 0.2]))
        for _k in range(size * 4):
            if size <= 0 or n_extra >= target:
                break
            x, y = gx + float(rng.uniform(-9, 9)), gy + float(rng.uniform(-9, 9))
            p = Point(x, y)
            if not free_zone.contains(p) or houses_b.intersects(p.buffer(1.5)) or blocked_geom.intersects(p.buffer(2.5)) \
                    or any(math.hypot(x - t['x'], y - t['y']) < 5 for t in trees):
                continue
            trees.append(_tree(rng, x, y))
            n_extra += 1
            size -= 1
    return trees


def garden_trees(rng, gardens, trees, houses_b, blocked_geom, spacing=7.0):
    """Gardens get trees: roughly one per spacing x spacing, jittered, a little in from the edge."""
    for g in gardens:
        inner = g.buffer(-2.0)
        if inner.is_empty:
            continue
        x0, y0, x1, y1 = inner.bounds
        n = int(max(1, inner.area / (spacing * spacing)))
        for _ in range(n * 6):
            if n <= 0:
                break
            x, y = float(rng.uniform(x0, x1)), float(rng.uniform(y0, y1))
            p = Point(x, y)
            if not inner.contains(p) or any(math.hypot(x - t['x'], y - t['y']) < 5 for t in trees):
                continue
            trees.append(_tree(rng, x, y))
            n -= 1
    return trees


def infill_yards(yard_parts, lots, trees, rng, houses, min_area=220.0, share=0.28):
    """Step 8: the back houses of the blocks. Along the edges of a yard that lie against the backs of the lots, small
    houses and lean-tos of one or two floors (workshops, stores, the back rooms of a house), with gaps between, so a block
    seen from above is built up to its middle with a yard or a garden left in it, not a ring of fronts round bare ground.
    Invented by rule, as every house here. Clear of the trees already set (they keep their places). Appends lots Y001..
    and returns how many."""
    added = []
    placed = []
    tree_pts = [(t['x'], t['y'], 3.2 if t['species'] == 'pine' else 1.8) for t in trees]
    hb = houses.buffer(1.3)
    for p in sorted(yard_parts, key=lambda q: (round(q.centroid.x, 1), round(q.centroid.y, 1))):
        if p.area < min_area or p.buffer(-2.5).is_empty:
            continue
        room = p.buffer(0.45)
        budget = p.area * share
        bx0, by0, bx1, by1 = p.bounds
        near_trees = [q for q in tree_pts if bx0 - 6 < q[0] < bx1 + 6 and by0 - 6 < q[1] < by1 + 6]
        near_placed = [q for q in placed if q.bounds[0] < bx1 + 3 and q.bounds[2] > bx0 - 3 and q.bounds[1] < by1 + 3 and q.bounds[3] > by0 - 3]
        co = list(orient(p, 1.0).exterior.coords)
        for a, b in zip(co[:-1], co[1:]):
            L = math.dist(a, b)
            if L < 5.0 or budget <= 0:
                continue
            ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            nx, ny = -uy, ux                                    # counter-clockwise ring: the inside is on the left
            t = 0.4 + float(rng.uniform(0, 2.0))
            while t < L - 4.0 and budget > 0:
                w = float(rng.uniform(4.5, 8.0))
                d = float(rng.uniform(3.5, 6.0))
                gap = float(rng.uniform(1.5, 5.0))
                keep = rng.random() < 0.72
                w = min(w, L - 0.4 - t)
                if w < 4.0:
                    break
                mx, my = a[0] + ux * (t + w / 2), a[1] + uy * (t + w / 2)
                if keep and hb.contains(Point(mx, my)):
                    o = -0.35                                   # against the back wall of the lot behind it
                    r = [(a[0] + ux * t + nx * o, a[1] + uy * t + ny * o), (a[0] + ux * (t + w) + nx * o, a[1] + uy * (t + w) + ny * o),
                         (a[0] + ux * (t + w) + nx * (o + d), a[1] + uy * (t + w) + ny * (o + d)), (a[0] + ux * t + nx * (o + d), a[1] + uy * t + ny * (o + d))]
                    rp = Polygon(r)
                    if (room.contains(rp) and not any(q.intersects(rp.buffer(0.6)) for q in near_placed)
                            and not any(rp.buffer(r_).contains(Point(x, y)) for x, y, r_ in near_trees)):
                        placed.append(rp)
                        near_placed.append(rp)
                        budget -= rp.area
                        floors = 2 if rng.random() < 0.3 else 1
                        roof = 'lean' if rng.random() < 0.6 else 'gable'
                        fr = ((r[2][0] + r[3][0]) / 2, (r[2][1] + r[3][1]) / 2)   # its door looks into the yard
                        added.append(dict(id=f'Y{len(added) + 1:03d}', ring=[(round(x, 3), round(y, 3)) for x, y in orient(rp, 1.0).exterior.coords[:-1]],
                                          type='domus', floors=floors, roof=roof, shops=False, front=fr, shared=[], back=True,
                                          h=floors * 3.2 + ROOF_H[roof], court=None))
                t += w + gap
    lots.extend(added)
    return len(added)


def make_shadows(lots, trees, landmarks, street, houses, open_under=(), water=None, casts=None):
    """Ground shadows of lots, landmarks [(polygon, height_m)] and trees, footprints cut out (not those of `open_under`:
    a bridge on piles, whose shadow lies on the water under it). casts {landmark: (x, y, [[r, y0, y1]..])}: a column's shadow, stage by
    stage (r half its width there): swept from its steps' outline it was a plate as wide as the steps and as long as the column."""
    parts = [sweep(Polygon(l['ring']), l['h']) for l in lots]
    for i, (poly, h) in enumerate(landmarks):
        if casts and i in casts:
            x, y, stages = casts[i]
            s = unary_union([affinity.translate(sweep(Point(x, y).buffer(r, 6), y1 - y0), SHADOW_DIR[0] * y0 * SHADOW_K, SHADOW_DIR[1] * y0 * SHADOW_K) for r, y0, y1 in stages])
        else:
            s = sweep(poly, h)
        parts.append(s.intersection(water) if i in open_under and water is not None else s)   # and none on the shore at its foot, where it lies on the ground
    for t in trees:
        o = t['height_m'] * SHADOW_K
        if t['species'] == 'pine':          # umbrella crown high up, radius about a third of the height
            rad = t['height_m'] * 0.32
            parts.append(Point(t['x'] + SHADOW_DIR[0] * o * 0.9, t['y'] + SHADOW_DIR[1] * o * 0.9).buffer(rad, 12))
            parts.append(LineString([(t['x'], t['y']), (t['x'] + SHADOW_DIR[0] * o * 0.9, t['y'] + SHADOW_DIR[1] * o * 0.9)]).buffer(0.3))
        else:                               # a thin ellipse along the ground
            parts.append(ellipse(t['x'] + SHADOW_DIR[0] * o / 2, t['y'] + SHADOW_DIR[1] * o / 2, o + 2, 3.0, 135, 20))
    cut = unary_union([Polygon(l['ring']) for l in lots] + [p for i, (p, _) in enumerate(landmarks) if i not in open_under])
    shadow = unary_union(parts).difference(cut).intersection(unary_union([street.buffer(60), houses.buffer(25)]))
    return polys(shadow.simplify(0.29))   # step 11: 0.26 (was 0.2): the stepped street fronts gave the outline more corners; step 12: 0.29, for the footways cut in squares


def polys(g, least=0.5):
    """The areas of a shape worth keeping."""
    return MultiPolygon([p for p in _polys(g) if p.area > least])


def split_cells(g, cell=80.0):
    """Step 8: a polygon cut into squares of `cell` metres. With the back houses the shadows of a block close into big
    rings round its yard, with many holes, and the map's tiler fills such a polygon wrongly from high up (whole yards
    went grey): the fill is drawn from the pieces, the soft edge from the whole outline."""
    if g.is_empty:
        return MultiPolygon()
    x0, y0, x1, y1 = g.bounds
    out = []
    for gx in range(int(math.floor(x0 / cell)), int(math.ceil(x1 / cell))):
        for gy in range(int(math.floor(y0 / cell)), int(math.ceil(y1 / cell))):
            sq = Polygon([(gx * cell, gy * cell), ((gx + 1) * cell, gy * cell), ((gx + 1) * cell, (gy + 1) * cell), (gx * cell, (gy + 1) * cell)])
            if not g.intersects(sq):
                continue
            out += [q for q in _polys(g.intersection(sq).buffer(0)) if q.area > 0.3]
    return MultiPolygon(out)


def wall_shade(lots, shadow):
    """Three points along each wall, 0.3 m outside, tested against the shadows: {lot id: [0..1 per edge]}."""
    sp = prep(shadow)
    out_ = {}
    for lot in lots:
        ring, vals = lot['ring'], []
        for j in range(len(ring)):
            a, b = ring[j], ring[(j + 1) % len(ring)]
            ex, ey = b[0] - a[0], b[1] - a[1]
            ln = math.hypot(ex, ey) or 1
            out = (ey / ln, -ex / ln)                       # outward normal for a counter-clockwise ring
            if j in lot['shared']:
                vals.append(0.0)
                continue
            if out[0] * TO_LIGHT[0] + out[1] * TO_LIGHT[1] <= 0.02:
                vals.append(1.0)                            # faces away from the sun
                continue
            hit = 0
            for f in (1 / 6, 1 / 2, 5 / 6):
                q = (a[0] + ex * f + out[0] * 0.3, a[1] + ey * f + out[1] * 0.3)
                hit += sp.contains(Point(q))
            vals.append(round(hit / 3, 2))
        out_[lot['id']] = vals
    return out_
