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
import citygen as cg  # noqa: E402
from citygen import (KERB, SHADOW_DIR, SHADOW_K, TO_LIGHT, ROOF_H, ROOFS, ellipse, sweep, seed_of, tangent_normal, poly_only)  # noqa: E402

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'public', 'map-cities', 'rome', 'm0-street.json')
PROJ = cg.Proj(prof.LAT0)

STREET_W = 7.0          # roadway width
COL_H = 48.0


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

    net, vfun, src_lines = [], {}, []
    for sg in (1, -1):
        v1b = float(rng.uniform(42, 52))
        v2b = v1b + float(rng.uniform(40, 55))
        f1, f2 = noise_fn(3.5), noise_fn(3.5)
        vfun[sg] = (lambda s_, sg=sg, v2b=v2b, f2=f2: sg * (v2b + f2(s_)))
        for vb, fn in ((v1b, f1), (v2b, f2)):
            wpar = float(rng.uniform(4.0, 5.5))
            pts_ = [P(s_, sg * (vb + fn(s_))) for s_ in list(np.arange(0, EL, 8.0)) + [EL]]
            net.append(LineString(pts_).buffer(wpar / 2, cap_style=2, join_style=1, resolution=2))
            src_lines.append(('street', wpar, LineString(pts_)))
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
            src_lines.append(('alley' if alley_ else 'street', wc, LineString(pts_)))
            s_ += float(rng.uniform(50, 75))
    net_keep = disc.difference(colo30).difference(band)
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
    placed = [Polygon(l['ring']) for l in lots]
    bl_raw, blk_yards = cg.fill_blocks(land, street, rng, placed)
    lots = lots + cg.finish_lots(bl_raw, rng, lambda p: full.distance(p))
    bl = bl_raw
    n_bg = len(bl)
    yards = yards + blk_yards
    cg.find_shared(lots)

    houses = unary_union([Polygon(l['ring']) for l in lots])
    free_zone = disc.intersection(street.buffer(45)).difference(colo.buffer(25))
    trees = cg.place_trees(rng, yards, blocked_geom, houses, snapped, free_zone, (bx0, by0))

    shadow = cg.make_shadows(lots, trees, [(colo, COL_H)], street, houses)
    wall_shade = cg.wall_shade(lots, shadow)


    # view: halfway along the snapped street, looking at the Colosseum
    c = snapped.interpolate(snapped.length * 0.5)
    bearing = math.degrees(math.atan2(cx - c.x, cy - c.y)) % 360
    mid = full.interpolate(full.length / 2)
    return dict(key=key, res=res, line=full, snapped=snapped, ids=ids, ways=ways, street=street, apron=apron, colo=colo,
                lots=lots, trees=trees, shadow=shadow, wall_shade=wall_shade, c=c, bearing=bearing, mid=mid, yards=yards,
                n_street_lots=n_street_lots, n_bg=n_bg, src_lines=src_lines, net_keep=net_keep, alley=(p0, side, nx, ny), road=road, worn=full.buffer(1.0, cap_style=2).intersection(road),
                dirt=street.difference(street.buffer(-0.5)).intersection(road.buffer(0.01)).difference(apron_outer))


ll, geom_ll = PROJ.ll, PROJ.geom_ll


def export_src(b, path):
    """Write the street network this run invented as the hand-editable input of build_plan.py."""
    feats = []

    def ls(kind, width, line, name=None):
        pr = {'kind': kind, 'width_m': round(width, 1)}
        if name:
            pr['name'] = name
        feats.append({'type': 'Feature', 'properties': pr, 'geometry': {'type': 'LineString', 'coordinates': [PROJ.ll(c) for c in line.simplify(0.2).coords]}})
    r = b['res'][b['key']]
    ls('main', STREET_W, b['line'], r['name'])
    p0, side, nx, ny = b['alley']
    ls('alley', 3.5, LineString([(p0.x, p0.y), (p0.x + side * nx * 48, p0.y + side * ny * 48)]))
    for kind, w, line in b['src_lines']:
        part = line.intersection(b['net_keep'])
        for g in (part.geoms if hasattr(part, 'geoms') else [part]):
            if g.geom_type == 'LineString' and g.length > 8:
                ls(kind, w, g)
    colo = b['colo']
    feats.append({'type': 'Feature', 'properties': {'kind': 'landmark', 'name': 'Colosseum', 'height_m': COL_H},
                  'geometry': {'type': 'Polygon', 'coordinates': [[PROJ.ll(c) for c in colo.exterior.coords]]}})
    feats.append({'type': 'Feature', 'properties': {'kind': 'square', 'name': 'Colosseum apron'},
                  'geometry': PROJ.geom_ll(colo.buffer(30).difference(colo))})
    c = b['c']
    feats.append({'type': 'Feature', 'properties': {'kind': 'view', 'bearing': round(b['bearing'], 1), 'zoom': 18, 'pitch': 62},
                  'geometry': {'type': 'Point', 'coordinates': PROJ.ll((c.x, c.y))}})
    fc = {'type': 'FeatureCollection', 'name': 'rome', 'lat0': prof.LAT0, 'seed': 7,
          'credits': 'Look test, not history. Street line: OpenStreetMap contributors (ODbL 1.0) via Overture Maps Foundation, release 2026-12-16.0. '
                     'Elevation: Mapzen Terrain Tiles (SRTM and others). Side streets, houses, lots and trees are invented by rule.',
          'features': feats}
    with open(path, 'w') as fh:
        json.dump(fc, fh, indent=1)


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
    ap.add_argument('--export-src', help='also write the street network as a plan-src.geojson (for build_plan.py)')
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
    if a.export_src:
        export_src(b, a.export_src)
    print(f"street {b['key']} {r['name']}; {b['n_street_lots']} street lots, {b['n_bg']} town lots, {len(b['trees'])} trees, shadow polys {len(b['shadow'].geoms)}, "
          f"{len(text) / 1024:.1f} KB; view bearing {b['bearing']:.0f}; ways {b['ways']}")
    plot(b, a.plot)


if __name__ == '__main__':
    main()