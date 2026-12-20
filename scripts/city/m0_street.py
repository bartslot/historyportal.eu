#!/usr/bin/env python3
"""
M0 task 3: build public/map-cities/rome/m0-street.json, the scene file for the Rome look test.

    python3 scripts/city/m0_street.py [--street A|B|C] [--seed 7] [--plot /tmp/m0-plan.png]

A LOOK TEST, NOT HISTORY: the main street centreline is today's street (Overture transportation segments, i.e.
OpenStreetMap, ODbL); the side streets, blocks, lots, floors, roofs and trees are all INVENTED by rule.

File layout (all lng/lat rounded to 6 decimals; GeoJSON geometries are Polygon or MultiPolygon):
  street      geometry: the roadway (7 m), one side alley and the paved apron ring around the Colosseum
  worn        geometry: a 2 m wear band down the middle of the street
  dirt        geometry: 0.5 m strips along the foot of the walls
  lots        street-side lots L## on the main street and invented town-grain lots B### on the side streets
              [{id, polygon [[lng,lat],...] (open ring, counter-clockwise; edge i runs from point i to point i+1,
              the last edge closes the ring), floors 2-5, roof gable|hip|lean, shops, seed, front [lng,lat],
              shared [edge indices with no wall because a neighbouring lot is on the other side]}]
  shadows     MultiPolygon: ground shadows, sun azimuth 315 (light from the north-west), altitude 50, so a
              height h throws its shadow h*0.84 to the south-east; footprints are cut out
  wall_shade  {lot id: [per edge 0..1]} 0 = lit, 1 = in shadow; 0 on shared edges
  trees       [{lng, lat, species pine|cypress, height_m, variant 0-2}]
  view        {center, zoom 18, pitch 62, bearing}
  origin      [lng, lat] midpoint of the street
  colosseum   {center, long_m, short_m, bearing, height_m}
  source      segment and way ids, licence;  credits: text
"""
import argparse
import json
import math
import os
import sys
import zlib

import numpy as np
from shapely import affinity
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, mapping
from shapely.geometry.polygon import orient
from shapely.ops import substring, unary_union
from shapely.strtree import STRtree
from shapely.prepared import prep

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import m0_profile as prof  # noqa: E402

KX, KY, COL = prof.KX, prof.KY, prof.COLOSSEUM
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'public', 'map-cities', 'rome', 'm0-street.json')

STREET_W = 7.0          # roadway width
KERB = 0.5              # gap between the roadway and the house fronts
SHADOW_DIR = (math.sin(math.radians(135)), math.cos(math.radians(135)))   # towards the south-east (x east, y north)
SHADOW_K = 0.84         # 1 / tan(50 deg)
TO_LIGHT = (-SHADOW_DIR[0], -SHADOW_DIR[1])
ROOF_H = {'gable': 2.6, 'hip': 2.2, 'lean': 1.3}
COL_H = 48.0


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


def build(street_key, seed):
    rng = np.random.default_rng(seed)
    segs = prof.load_segments('/tmp/m0/segs.pkl')
    res = prof.analyse(prof.Dem(), segs)
    key = street_key or prof.choose(res)[0]
    r = res[key]
    line = r['line']                                   # metres, oriented downhill
    ids = r['ids']
    ways = sorted({src for sid, n, c, s, g, srcs in segs if sid in ids for src in srcs if src})
    cx, cy = prof.to_m(COL)
    colo = ellipse(cx, cy, 188, 156, 115.7)
    apron_outer = colo.buffer(18)
    apron = apron_outer.difference(colo)

    # centreline: the snapped street, then straight on to the apron edge towards the Colosseum centre
    end = Point(line.coords[-1])
    ray = LineString([(end.x, end.y), (cx, cy)])
    hit = ray.intersection(apron_outer.exterior)
    px = hit if hit.geom_type == 'Point' else min(hit.geoms, key=lambda p: p.distance(end))
    inside = apron_outer.contains(end)
    full = line if inside else LineString(list(line.coords) + [(px.x, px.y)])
    snapped = line

    half = STREET_W / 2
    road = full.buffer(half, cap_style=2, join_style=1)
    # side alley: perpendicular spur at 38 % along, on the east/right side, 48 m long, 3.5 m wide
    s_al = snapped.length * 0.38
    (tx, ty), (nx, ny) = tangent_normal(snapped, s_al)
    side = -1
    p0 = snapped.interpolate(s_al)
    alley = LineString([(p0.x, p0.y), (p0.x + side * nx * 48, p0.y + side * ny * 48)]).buffer(1.75, cap_style=2)
    # ---- invented town grain: parallel streets and cross streets around the main street ----
    mid0 = full.interpolate(full.length / 2)
    bx0, by0 = (mid0.x + cx) / 2, (mid0.y + cy) / 2
    ph1, ph2 = rng.uniform(0, 2 * math.pi, 2)
    disc = Polygon([((bx0 + math.cos(a) * 380 * (1 + 0.05 * math.sin(3 * a + ph1) + 0.03 * math.sin(5 * a + ph2))),
                     (by0 + math.sin(a) * 380 * (1 + 0.05 * math.sin(3 * a + ph1) + 0.03 * math.sin(5 * a + ph2))))
                    for a in np.linspace(0, 2 * math.pi, 97)[:-1]])
    colo30 = colo.buffer(30)
    band = substring(full, max(0, full.length - 150), full.length).buffer(STREET_W / 2 + 25, cap_style=2)
    c0, c1 = full.coords[0], full.interpolate(10)
    dx_, dy_ = c0[0] - c1.x, c0[1] - c1.y
    dl = math.hypot(dx_, dy_) or 1
    ext = LineString([(c0[0] + dx_ / dl * 450, c0[1] + dy_ / dl * 450)] + list(full.coords))
    EL = ext.length

    def noise_fn(amp):
        p1, p2 = rng.uniform(0, 2 * math.pi, 2)
        l1, l2 = rng.uniform(90, 160), rng.uniform(35, 60)
        return lambda s_: amp * (0.65 * math.sin(2 * math.pi * s_ / l1 + p1) + 0.35 * math.sin(2 * math.pi * s_ / l2 + p2))

    def P(s_, v_):
        sc = min(max(s_, 0.0), EL)
        (_, _), (nx_, ny_) = tangent_normal(ext, sc)
        q = ext.interpolate(sc)
        return (q.x + nx_ * v_, q.y + ny_ * v_)

    net, vfun = [], {}
    for sg in (1, -1):
        v1b = float(rng.uniform(42, 52))
        v2b = v1b + float(rng.uniform(40, 55))
        f1, f2 = noise_fn(3.5), noise_fn(3.5)
        vfun[sg] = (lambda s_, sg=sg, v2b=v2b, f2=f2: sg * (v2b + f2(s_)))
        for vb, fn in ((v1b, f1), (v2b, f2)):
            wpar = float(rng.uniform(4.0, 5.5))
            pts_ = [P(s_, sg * (vb + fn(s_))) for s_ in list(np.arange(0, EL, 8.0)) + [EL]]
            net.append(LineString(pts_).buffer(wpar / 2, cap_style=2, join_style=1, resolution=2))
        s_ = float(rng.uniform(5, 40))
        while s_ < EL - 30:
            alley_ = rng.random() < 0.25
            wc = float(rng.uniform(2.0, 2.5)) if alley_ else float(rng.uniform(3.5, 5.0))
            lean = math.tan(math.radians(float(rng.uniform(-8, 8))))
            pts_ = []
            for t in np.linspace(0, 1, 6):
                st = s_ + float(rng.uniform(-2.5, 2.5)) * (0 < t < 1)
                v_ = vfun[sg](st) * t
                pts_.append(P(st + lean * abs(v_), v_))
            net.append(LineString(pts_).buffer(wc / 2, cap_style=2, join_style=1, resolution=2))
            s_ += float(rng.uniform(50, 75))
    net = unary_union(net).intersection(disc).difference(colo30).difference(band)
    net = unary_union([g for g in (net.geoms if net.geom_type == 'MultiPolygon' else [net]) if g.area > 25]).simplify(0.3)
    street = unary_union([road, alley, apron, net]).simplify(0.1)
    blocked = prep(unary_union([street, apron_outer.buffer(2), colo.buffer(2)]))
    blocked_geom = unary_union([street, apron_outer.buffer(2)])

    # lots: walk each side of the snapped street
    lots, yards = [], []
    n_side = {1: [], -1: []}
    for side in (1, -1):
        s = 6.0 if side == 1 else 4.0
        off = half + KERB
        prev = None
        L = snapped.length - 6
        while s < L:
            w = float(rng.uniform(6, 14))
            if s + w > L:
                break
            if rng.random() < 1 / 7:          # an open yard
                (_, _), (nx, ny) = tangent_normal(snapped, s + w / 2)
                p = snapped.interpolate(s + w / 2)
                yards.append((p.x + side * nx * (off + 8), p.y + side * ny * (off + 8)))
                s += w
                prev = None
                continue
            d = float(rng.uniform(12, 25))
            pts = {}
            for tag, ss in (('0', s), ('1', s + w)):
                (_, _), (nx, ny) = tangent_normal(snapped, ss)
                q = snapped.interpolate(ss)
                pts['F' + tag] = (q.x + side * nx * off, q.y + side * ny * off)
                pts['B' + tag] = (q.x + side * nx * (off + d), q.y + side * ny * (off + d))
                pts['N' + tag] = (side * nx, side * ny)
                pts['P' + tag] = (q.x, q.y)
            poly = Polygon([pts['F0'], pts['F1'], pts['B1'], pts['B0']])
            if not poly.is_valid or poly.area < 40 or blocked.intersects(poly) or any(o['poly'].intersection(poly).area > 0.05 for o in lots):
                s += 3.0                      # something is in the way (alley, apron, bend): slide on
                prev = None
                continue
            lot = dict(s0=s, s1=s + w, d=d, side=side, pts=pts, poly=poly, prev=prev, off=off)
            if prev is not None:
                prev['next'] = lot
            lots.append(lot)
            n_side[side].append(lot)
            prev = lot
            s += w

    # polygons with shared side walls: where depths differ the deeper lot gets a vertex on the shared line
    def on_line(pts, tag, depth):
        nx, ny = pts['N' + tag]
        px_, py_ = pts['P' + tag]
        return (px_ + nx * (lot_off + depth), py_ + ny * (lot_off + depth))
    lot_off = half + KERB
    for i, lot in enumerate(lots):
        p = lot['pts']
        ring = [p['F0'], p['F1']]
        nxt, prv = lot.get('next'), lot['prev']
        if nxt is not None and nxt['d'] < lot['d']:
            ring.append(on_line(p, '1', nxt['d']))
        ring += [p['B1'], p['B0']]
        if prv is not None and prv['d'] < lot['d']:
            ring.append(on_line(p, '0', prv['d']))
        poly = Polygon(ring)
        if poly.exterior.is_ccw is False:
            ring = ring[::-1]
        lot['ring'] = ring
        lot['id'] = f'L{i + 1:02d}'
    # roofs, floors, shops (main street)
    roofs = ['gable', 'hip', 'lean']
    for lot in lots:
        lot['floors'] = int(rng.choice([2, 3, 4, 5], p=[0.3, 0.35, 0.25, 0.1]))
        lot['roof'] = str(rng.choice(roofs, p=[0.5, 0.3, 0.2]))
        lot['shops'] = bool(rng.random() < (0.65 if lot['floors'] <= 3 else 0.4))
        a, b = lot['ring'][0], lot['ring'][1]
        lot['front'] = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        lot['h'] = lot['floors'] * 3.2 + ROOF_H[lot['roof']]

    # town blocks: land between the streets, filled frontage-first with the same lot rule as the main street
    n_street_lots = len(lots)
    main_union = unary_union([Polygon(l['ring']) for l in lots])
    land = disc.difference(street.buffer(KERB)).difference(colo30).difference(band).difference(main_union.buffer(0.3))
    land_polys = [g for g in (land.geoms if land.geom_type == 'MultiPolygon' else [land]) if g.area > 60]
    near_street = prep(street.buffer(KERB + 0.35))
    placed = [Polygon(l['ring']) for l in lots]
    ptree = STRtree(placed)
    blk_yards, bl = [], []

    def runs_of(co, fr):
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

    for pass_no in (1, 2):
        if pass_no == 1:
            near_pass, yard_p, dr, wr = near_street, 1 / 7, (11, 22), (6, 14)
        else:      # infill: back-to-back lots against the first-pass lots so the blocks read as dense
            rest = land.difference(unary_union(placed[len(placed) - len(bl):] if bl else []).buffer(0.3)) if bl else land
            land_polys = [g for g in (rest.geoms if rest.geom_type == 'MultiPolygon' else [rest]) if g.area > 60]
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
                        w = float(rng.uniform(*wr))
                        if s + w > Lr:
                            break
                        if rng.random() < yard_p:
                            (_, _), (nx, ny) = tangent_normal(rl, s + w / 2)
                            q = rl.interpolate(s + w / 2)
                            blk_yards.append((q.x + nx * 8, q.y + ny * 8))
                            s += w
                            prev = None
                            continue
                        d0 = float(rng.uniform(*dr))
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
    for i, lot in enumerate(bl):
        near_main = full.distance(Point(lot['pts']['F0']))
        fl = [0.15, 0.35, 0.3, 0.2] if near_main < 60 else [0.4, 0.4, 0.15, 0.05]
        floors = int(rng.choice([2, 3, 4, 5], p=fl))
        roof = str(rng.choice(roofs, p=[0.45, 0.35, 0.2]))
        a_, b_ = lot['pts']['F0'], lot['pts']['F1']
        lots.append(dict(id=f'B{i + 1:03d}', ring=lot['ring'], floors=floors, roof=roof, shops=bool(lot['pass_no'] == 1 and rng.random() < 0.30),
                         front=((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2), shared=[], h=floors * 3.2 + ROOF_H[roof]))
    n_bg = len(bl)
    yards = yards + blk_yards

    # shared edges, found by geometry: an edge lying along another lot's boundary
    polys_ = [Polygon(l['ring']) for l in lots]
    bds_ = [p_.boundary for p_ in polys_]
    stree_ = STRtree(polys_)
    for li, lot in enumerate(lots):
        ring = lot['ring']
        lot['shared'] = []
        nb = [k for k in stree_.query(polys_[li].buffer(0.05)) if k != li]
        for j in range(len(ring)):
            a, b = ring[j], ring[(j + 1) % len(ring)]
            mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            for k in nb:
                bd = bds_[k]
                if bd.distance(Point(a)) < 0.01 and bd.distance(Point(b)) < 0.01 and bd.distance(Point(mid)) < 0.01 \
                        and Point(a).distance(Point(b)) > 0.5:
                    lot['shared'].append(j)
                    break

    # trees: in the yards first, then in the gaps near the street; not on the street, in a lot, on the apron
    houses = unary_union([Polygon(l['ring']) for l in lots])
    houses_b = houses.buffer(1.5)
    free_zone = disc.intersection(street.buffer(45)).difference(colo.buffer(25))
    trees = []

    def free(x, y):
        p = Point(x, y)
        return (not blocked_geom.buffer(0).intersects(p.buffer(2.0)) and not houses_b.intersects(p)
                and all(math.hypot(x - t['x'], y - t['y']) > 6 for t in trees) and snapped.distance(p) < 55)
    cand = list(yards)
    for _ in range(400):
        cand.append((float(rng.uniform(snapped.bounds[0] - 40, snapped.bounds[2] + 40)), float(rng.uniform(snapped.bounds[1] - 40, snapped.bounds[3] + 40))))
    want = int(rng.integers(10, 13))
    for x, y in cand:
        if len(trees) >= want:
            break
        if free(x, y):
            sp = 'pine' if rng.random() < 0.55 else 'cypress'
            h = float(rng.uniform(11, 16)) if sp == 'pine' else float(rng.uniform(9, 15))
            trees.append(dict(x=x, y=y, species=sp, height_m=round(h, 1), variant=int(rng.integers(0, 3))))

    # extra trees in open ground between the background houses, mostly in small groups
    n_extra, target = 0, int(rng.integers(25, 41))
    for _ in range(4000):
        if n_extra >= target:
            break
        gx, gy = float(rng.uniform(bx0 - 400, bx0 + 400)), float(rng.uniform(by0 - 400, by0 + 400))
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
            sp_ = 'pine' if rng.random() < 0.55 else 'cypress'
            h = float(rng.uniform(11, 16)) if sp_ == 'pine' else float(rng.uniform(9, 15))
            trees.append(dict(x=x, y=y, species=sp_, height_m=round(h, 1), variant=int(rng.integers(0, 3))))
            n_extra += 1
            size -= 1

    # shadows
    parts = [sweep(Polygon(l['ring']), l['h']) for l in lots]
    parts.append(sweep(colo, COL_H))
    for t in trees:
        o = t['height_m'] * SHADOW_K
        if t['species'] == 'pine':          # umbrella crown high up, radius about a third of the height
            rad = t['height_m'] * 0.32
            parts.append(Point(t['x'] + SHADOW_DIR[0] * o * 0.9, t['y'] + SHADOW_DIR[1] * o * 0.9).buffer(rad, 12))
            parts.append(LineString([(t['x'], t['y']), (t['x'] + SHADOW_DIR[0] * o * 0.9, t['y'] + SHADOW_DIR[1] * o * 0.9)]).buffer(0.3))
        else:                               # a thin ellipse along the ground
            parts.append(ellipse(t['x'] + SHADOW_DIR[0] * o / 2, t['y'] + SHADOW_DIR[1] * o / 2, o + 2, 3.0, 135, 20))
    cut = unary_union([Polygon(l['ring']) for l in lots] + [colo])
    shadow = unary_union(parts).difference(cut).intersection(unary_union([street.buffer(60), houses.buffer(25)]))
    shadow = shadow.simplify(0.2)
    if shadow.geom_type == 'Polygon':
        shadow = MultiPolygon([shadow])
    shadow = MultiPolygon([g for g in shadow.geoms if g.area > 0.5])

    # wall shade: three points along each wall, 0.3 m outside, tested against the shadows
    sp = prep(shadow)
    wall_shade = {}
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
        wall_shade[lot['id']] = vals

    # view: halfway along the snapped street, looking at the Colosseum
    c = snapped.interpolate(snapped.length * 0.5)
    bearing = math.degrees(math.atan2(cx - c.x, cy - c.y)) % 360
    mid = full.interpolate(full.length / 2)
    return dict(key=key, res=res, line=full, snapped=snapped, ids=ids, ways=ways, street=street, apron=apron, colo=colo,
                lots=lots, trees=trees, shadow=shadow, wall_shade=wall_shade, c=c, bearing=bearing, mid=mid, yards=yards,
                n_street_lots=n_street_lots, n_bg=n_bg, worn=full.buffer(1.0, cap_style=2).intersection(road),
                dirt=street.difference(street.buffer(-0.5)).intersection(road.buffer(0.01)).difference(apron_outer))


def ll(p):
    return [round(p[0] / KX, 6), round(p[1] / KY, 6)]


def geom_ll(g):
    if g.is_empty:
        return {'type': 'Polygon', 'coordinates': []}
    m = mapping(g)

    def conv(c):
        if isinstance(c[0], (int, float)):
            return ll(c)
        return [conv(x) for x in c]
    return {'type': m['type'], 'coordinates': conv(m['coordinates'])}


def poly_only(g, min_area=0.3):
    polys = [g] if g.geom_type == 'Polygon' else [x for x in getattr(g, 'geoms', []) if x.geom_type == 'Polygon']
    polys = [p for p in polys if p.area > min_area]
    return polys[0] if len(polys) == 1 else MultiPolygon(polys)


def plot(b, path):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    from matplotlib.patches import Polygon as MP
    fig, ax = plt.subplots(figsize=(11, 11))
    def draw(g, **kw):
        from matplotlib.path import Path
        from matplotlib.patches import PathPatch
        for p in ([g] if g.geom_type == 'Polygon' else g.geoms):
            rings = [p.exterior] + list(p.interiors)
            verts = [pt for r in rings for pt in list(r.coords)]
            codes = [c for r in rings for c in [Path.MOVETO] + [Path.LINETO] * (len(r.coords) - 2) + [Path.CLOSEPOLY]]
            ax.add_patch(PathPatch(Path(verts, codes), **kw))
    draw(b['street'], fc='#d8c9a8', ec='none')
    draw(b['worn'], fc='#c9b890', ec='none')
    draw(b['shadow'], fc='#6a5f8a', ec='none', alpha=0.45)
    draw(b['colo'], fc='#b0a090', ec='k', lw=1)
    for l in b['lots']:
        ax.add_patch(MP(l['ring'], fc={'gable': '#d9906a', 'hip': '#c9795a', 'lean': '#e0a97f'}[l['roof']], ec='k', lw=0.7 if l['id'][0] == 'L' else 0.3))
        if l['id'][0] == 'L':
            ax.text(*l['front'], str(l['floors']), fontsize=6, ha='center')
        for j in l['shared']:
            a, c = l['ring'][j], l['ring'][(j + 1) % len(l['ring'])]
            ax.plot([a[0], c[0]], [a[1], c[1]], color='#d9906a', lw=1.2)
    for t in b['trees']:
        ax.add_patch(plt.Circle((t['x'], t['y']), 3 if t['species'] == 'pine' else 1.5, fc='#4f7a3a', ec='k', lw=0.5))
    ax.plot(*zip(*b['line'].coords), color='b', lw=0.6, ls='--')
    ax.plot(*prof.to_m(COL), 'r+')
    cx, cy = b['c'].x, b['c'].y
    ax.annotate('', xy=(cx + 40 * math.sin(math.radians(b['bearing'])), cy + 40 * math.cos(math.radians(b['bearing']))), xytext=(cx, cy),
                arrowprops=dict(arrowstyle='->', color='m'))
    xs = [x for l in b['lots'] for x, _ in l['ring']] + list(b['colo'].exterior.xy[0])
    ys = [y for l in b['lots'] for _, y in l['ring']] + list(b['colo'].exterior.xy[1])
    ax.set_xlim(min(xs) - 30, max(xs) + 30); ax.set_ylim(min(ys) - 30, max(ys) + 30)
    ax.set_aspect('equal'); ax.set_title('M0 plan: lots %d trees %d (north up, light from NW)' % (len(b['lots']), len(b['trees'])))
    fig.savefig(path, dpi=90, bbox_inches='tight')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--street', choices=list('ABC'))
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--plot', default='/tmp/m0-plan.png')
    ap.add_argument('--out', default=OUT)
    a = ap.parse_args()
    b = build(a.street, a.seed)
    r = b['res'][b['key']]
    data = {
        'look_test': True,
        'street_name': r['name'], 'street_key': b['key'],
        'street': geom_ll(poly_only(b['street'])),
        'worn': geom_ll(poly_only(b['worn'])),
        'dirt': geom_ll(poly_only(b['dirt'], 0.05)),
        'lots': [dict(id=l['id'], polygon=[ll(p) for p in l['ring']], floors=l['floors'], roof=l['roof'], shops=l['shops'],
                      seed=seed_of(l['id']), front=ll(l['front']), shared=l['shared']) for l in b['lots']],
        'shadows': geom_ll(b['shadow']),
        'wall_shade': b['wall_shade'],
        'trees': [dict(lng=ll((t['x'], t['y']))[0], lat=ll((t['x'], t['y']))[1], species=t['species'], height_m=t['height_m'], variant=t['variant']) for t in b['trees']],
        'view': dict(center=ll((b['c'].x, b['c'].y)), zoom=18, pitch=62, bearing=round(b['bearing'], 1)),
        'origin': ll((b['mid'].x, b['mid'].y)),
        'colosseum': dict(center=list(prof.COLOSSEUM), long_m=188, short_m=156, bearing=115.7, height_m=COL_H),
        'sun': dict(azimuth=315, altitude=50),
        'source': dict(overture_release='2026-12-16.0', overture_segments=b['ids'], osm_ways=b['ways'], licence='ODbL-1.0',
                       profile=dict(length_m=round(r['length']), rise_m=round(r['rise'], 1), steepest_200m_pct=round(r['grade200'] * 100, 1))),
        'credits': 'Look test, not history. Street line: OpenStreetMap contributors (ODbL 1.0) via Overture Maps Foundation, release 2026-12-16.0. '
                   'Elevation: Mapzen Terrain Tiles (SRTM and others). Houses, lots and trees are invented by rule.',
    }
    text = json.dumps(data, separators=(',', ':'))
    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    with open(a.out, 'w') as fh:
        fh.write(text)
    print(f"street {b['key']} {r['name']}; {b['n_street_lots']} street lots, {b['n_bg']} town lots, {len(b['trees'])} trees, shadow polys {len(b['shadow'].geoms)}, "
          f"{len(text) / 1024:.1f} KB; view bearing {b['bearing']:.0f}; ways {b['ways']}")
    plot(b, a.plot)


if __name__ == '__main__':
    main()
