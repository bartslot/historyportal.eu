#!/usr/bin/env python3
"""
Build a city's plan.json (streets, paving, lots, shadows, trees) from a hand-edited plan-src.geojson.

    python3 scripts/city/build_plan.py <city> [--seed N] [--plot /tmp/<city>-plan.png] [--out path]

Reads  public/map-cities/<city>/plan-src.geojson  (see docs/city-plans.md), writes  public/map-cities/<city>/plan.json
in the same schema the Rome look test (m0-street.json) uses, plus `squares`, `gardens` and `landmarks`.

plan-src.geojson is a FeatureCollection in lng/lat. Optional collection-level members: lat0 (projection latitude),
seed, credits, source (object), sun is fixed (azimuth 315, altitude 50). Features, by properties.kind:
  LineString  main | street | alley     width_m (defaults 7 / 4.5 / 2.5)    streets; `main` also gets a worn band
  Polygon     square                    paved open space (gets paving, no houses)
  Polygon     bare                      a late clearing: the house or tree that ended up in it goes, nothing else moves
  Polygon     no_trees                  no tree is sown here (a palace quay)
  Polygon     garden                    pale green wash, no houses, trees
  Polygon     keep_out                  nothing is built here (river, hill, ruins)
  Polygon     landmark  [name, height_m]  a monument drawn separately; no houses, throws a shadow
  Polygon     block     [floors_min, floors_max, shops, type, court, plain (no tower: it would stand before a view)]   overrides the houses whose centre falls inside
                                        (court: 'peristyle' gives a domus there a garden court with columns;
                                        merge: true makes the lots inside ONE domus round a court that fills the block;
                                        balcony: 'big' gives an insula one big timber balcony, step 10)
  Polygon     house      [floors, shops, front]  a house drawn by the source (common.py street_row): stands as given, the
                                        invented lots are laid out round it
  LineString  gutter                    the open drain down the middle of a paved street, drawn in its paving (street-mesh.js)
  Polygon     extent                    optional: fill only inside it (default: 60 m around the streets)
  Point       view      [bearing, zoom, pitch, look_at [lng,lat]]   the camera of the lesson
  Point       tree      [species pine|cypress, height_m]   a tree set by hand; moved to the nearest open ground if it lands on a house
  Point       view      name + the same [+ fov]  further named cameras, written to `views` (e.g. `hero`: among the roofs);
                                        fov: vertical field of view in degrees (MapLibre default 36.87)
"""
import argparse
import json
import math
import os
import sys

import numpy as np
import shapely
import shapely.ops
from shapely.geometry import LineString, MultiLineString, MultiPolygon, Point, Polygon, shape
from shapely.ops import unary_union
from shapely.prepared import prep

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import citygen as cg  # noqa: E402
import no_overlap as no  # noqa: E402
import appia  # noqa: E402
from citygen import KERB, poly_only  # noqa: E402

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
WIDTH = {'main': 7.0, 'street': 4.5, 'alley': 2.5}
LANDMARK_H = 20.0
DEFAULT_CREDITS = 'Plan drawn by hand over a reference picture; houses, lots and trees are invented by rule. Elevation: Mapzen Terrain Tiles (SRTM and others).'


# Bart 2026-12-21: the traced streets were ruler-straight. The paving of each street (carriageway, kerb, footways, worn band) now runs a little round and uneven: corners
# rounded (a few metres), a slow sideways wander of up to WANDER_M (none near a crossing, so junctions stay where the
# plan has them), and a width that swells and narrows by up to WIDTH_VAR. Seeded per street, so a build repeats.
WANDER_M = {'main': 0.6, 'street': 0.45, 'alley': 0.3}
WIDTH_VAR = 0.12
STEP_M = 2.5


def _phases(i, seed, n=4):
    r = np.random.default_rng(seed * 1009 + i)
    return r.uniform(0, 2 * math.pi, n)


def wander(kind, i, ln, others, seed):
    """The street line, densified, its corners rounded and wandering sideways; the ends and crossings stay put."""
    ln = shapely.segmentize(ln, STEP_M)
    c = np.asarray(ln.coords)
    for _ in range(3):   # Chaikin, ends kept: corners rounded over a few metres (the line is already dense)
        q = np.empty((2 * len(c) - 2, 2))
        q[0::2], q[1::2] = 0.75 * c[:-1] + 0.25 * c[1:], 0.25 * c[:-1] + 0.75 * c[1:]
        c = np.vstack([c[:1], q[1:-1], c[-1:]])
    seg = np.diff(c, axis=0)
    s = np.concatenate([[0], np.cumsum(np.hypot(seg[:, 0], seg[:, 1]))])
    tan = np.gradient(c, axis=0)
    tan /= np.maximum(np.hypot(tan[:, 0], tan[:, 1]), 1e-9)[:, None]
    nrm = np.stack([-tan[:, 1], tan[:, 0]], axis=1)
    ph = _phases(i, seed)
    off = WANDER_M[kind] * (0.65 * np.sin(2 * math.pi * s / 95 + ph[0]) + 0.35 * np.sin(2 * math.pi * s / 37 + ph[1]))
    far = np.ones(len(c))
    if not others.is_empty:
        d = shapely.distance(others, shapely.points(c))
        far = np.clip((d - 4.0) / 12.0, 0, 1)
    end = np.clip(np.minimum(s, s[-1] - s) / 12.0, 0, 1)
    k = far * end
    k = k * k * (3 - 2 * k)
    return LineString(c + nrm * (off * k)[:, None]).simplify(0.03)


def width_at(i, seed, s):
    ph = _phases(i, seed)
    return 1.0 + WIDTH_VAR * (0.6 * np.sin(2 * math.pi * s / 41 + ph[2]) + 0.4 * np.sin(2 * math.pi * s / 17 + ph[3]))


def vbuf(item, half_of):
    """A street's area at a width that swells and narrows along it; half_of(kind, w) gives the half width."""
    kind, w, ln, i, seed = item
    h = half_of(kind, w)
    if h <= 0:
        return Polygon()
    n = max(1, int(math.ceil(ln.length / STEP_M)))
    parts = []
    for j in range(n):
        a, b = ln.length * j / n, ln.length * (j + 1) / n
        piece = shapely.ops.substring(ln, a, b)
        parts.append(piece.buffer(h * float(width_at(i, seed, (a + b) / 2)), cap_style=1, resolution=4))
    return unary_union(parts).simplify(0.06)


def _polys_of(g):
    if g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g]
    return [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon']


def _lines_of(g, min_len=0.4):
    """The line parts of a geometry, the short scraps left out, as one MultiLineString."""
    parts = [g] if g.geom_type == 'LineString' else [x for x in getattr(g, 'geoms', []) if x.geom_type == 'LineString']
    return MultiLineString([list(x.simplify(0.08).coords) for x in parts if x.length >= min_len])


def wobble(g, amp=3.2, step=7.0):
    """Step 12: a painted patch's outline made to wander: every corner of a densified outline moved along its normal by
    a smooth noise of where it lies (three waves of 18-60 m, no random stream), up to amp metres in or out, so a kitchen
    garden laid on a block's straight back lines reads as a field's edge, not as the plan's polygon (Mac step 10, mid view)."""
    def n(x, y):
        return (math.sin(x / 23.0 + y / 41.0) * 0.5 + math.sin(y / 17.5 - x / 37.0 + 1.3) * 0.3 + math.sin((x + y) / 61.0 + 2.1) * 0.2)

    def ring(r, sign):
        pts = list(shapely.segmentize(LineString(r.coords), step).coords)[:-1]
        k = len(pts)
        out = []
        for i, (x, y) in enumerate(pts):
            ax, ay = pts[i - 1]
            bx, by = pts[(i + 1) % k]
            tx, ty = bx - ax, by - ay
            L = math.hypot(tx, ty) or 1.0
            d = amp * n(x, y) * sign
            out.append((x + ty / L * d, y - tx / L * d))
        return out

    parts = []
    for p in _polys_of(g):
        q = Polygon(ring(p.exterior, 1.0)).buffer(0)
        for h in p.interiors:
            q = q.difference(Polygon(ring(h, 1.0)).buffer(0))
        parts.append(q)
    return unary_union(parts).buffer(0) if parts else g


SRC_PATH = []   # the source being built (its folder holds the city's water.geojson)


def outer_roads(lines, extent, houses, water=None, length=1100.0, step=20.0, min_gap=70.0):
    """Step 12: roads from the plan out into the town round it. Every main street and street whose end lies near the
    plan's edge, heading out of it, runs on as a country road: on from its end along its last heading, turning slowly by
    a smooth noise of where it is (no random stream: the same plan gives the same roads), for up to `length` metres; it
    stops at water, where it would come back into the plan, or within min_gap of a road already laid (the next joins
    the town by its own way). Not traced: the roads out of the city are on no plan here; they carry the plan's own
    streets on so the town beyond (resources/js/timemap/city/far-roofs.js, which lines them) hangs together with it
    (Astra step 10: \"settlement patches round an isolated centre, continuous roads weak\"). Returns [LineString]."""
    edge = extent.boundary
    roads, ends = [], []
    for kind, w, ln in lines:
        if kind not in ('main', 'street') or ln.length < 40:
            continue
        co = list(ln.coords)
        for a, b in ((co[-2], co[-1]), (co[1], co[0])):
            p = Point(b)
            if edge.distance(p) > 60:
                continue
            dx, dy = b[0] - a[0], b[1] - a[1]
            L = math.hypot(dx, dy) or 1.0
            ends.append((b, math.atan2(dy, dx), kind))
    # mains first, then longer reach out of the plan first
    ends.sort(key=lambda e: (e[2] != 'main', -edge.distance(Point(e[0]))))
    for (x, y), h, kind in ends:
        ahead = Point(x + math.cos(h) * 50, y + math.sin(h) * 50)
        if extent.buffer(-5).contains(ahead):
            continue                                      # an end that turns back into the plan
        pts = [(x, y)]
        travelled = 0.0
        while travelled < length:
            n = math.sin(x / 190.0 + y / 260.0) * 0.6 + math.sin(y / 120.0 - x / 330.0 + 1.7) * 0.4
            h += n * 0.09
            x, y = x + math.cos(h) * step, y + math.sin(h) * step
            q = Point(x, y)
            if travelled > 60 and extent.contains(q):
                break
            if water is not None and water.contains(q):
                break
            if any(r.distance(q) < min_gap for r in roads) and travelled > 40:
                break
            pts.append((x, y))
            travelled += step
        if travelled >= 200:
            roads.append(LineString(pts).simplify(1.0))
    return roads


def walk(c, out):
    if isinstance(c[0], (int, float)):
        out.append(c)
    else:
        for x in c:
            walk(x, out)
    return out


def load(path):
    fc = json.load(open(path))
    if fc.get('type') != 'FeatureCollection':
        sys.exit(f'{path}: not a FeatureCollection')
    pts = [p for f in fc['features'] for p in walk(f['geometry']['coordinates'], [])]
    if not pts:
        sys.exit(f'{path}: no features')
    lat0 = fc.get('lat0') or sum(p[1] for p in pts) / len(pts)
    return fc, cg.Proj(lat0)


def tree_species(name):
    """A tree's species as plan-src gives it (resources/js/timemap/city/plants.js treeSpecies reads it): none is a pine."""
    return str(name).strip().lower() if name else 'pine'


def build(fc, proj, seed, paved=True):
    rng = np.random.default_rng(seed)
    to_m = lambda g: shapely.transform(g, lambda a: a * np.array([proj.kx, proj.ky]))  # noqa: E731
    lines, squares, gardens, keep, marks, blocks, extents, view = [], [], [], [], [], [], [], None
    named, set_trees, look_gardens, no_trees, bare = [], [], [], [], []
    appias, tomb_feats = [], []     # the Via Appia (appia.py): laid after the town
    # late: great buildings added to a plan that is already laid out (rome_circus.py): the lots give way to them, nothing else
    # moves; opened: the open ground round them, clear: where the town beyond the plan sows no house, dense: where it stands closer
    late_marks, opened, clear, dense, late_roads, quarter, lanes = [], [], [], [], [], [], []
    trodden = []    # ground kept free that is bare earth, not grown over (`rough`)
    gutters = []
    drawn = []      # houses the source drew itself (kind `house`)
    for f in fc['features']:
        pr, kind = f.get('properties') or {}, (f.get('properties') or {}).get('kind')
        g = to_m(shape(f['geometry']))
        if kind in WIDTH and pr.get('type') == 'appia' and g.geom_type == 'LineString':
            appias.append((float(pr.get('width_m', 9.4)), g))
        elif kind == 'tomb' and g.geom_type == 'Point':
            tomb_feats.append((g, pr))
        elif kind in WIDTH and g.geom_type in ('LineString', 'MultiLineString'):
            for part in (g.geoms if hasattr(g, 'geoms') else [g]):
                lines.append((kind, float(pr.get('width_m', WIDTH[kind])), part))
        elif kind == 'road' and g.geom_type == 'LineString':
            if pr.get('quarter'):
                lanes.append((float(pr.get('width_m', 4.6)), g))
            else:
                late_roads.append(g)
        elif kind == 'gutter' and g.geom_type == 'LineString':
            gutters.append(g)
        elif kind == 'tree' and g.geom_type == 'Point':
            set_trees.append((g, pr))
        elif kind == 'view' and g.geom_type == 'Point':
            if pr.get('name'):
                named.append((g, pr))
            else:
                view = (g, pr)
        elif g.geom_type in ('Polygon', 'MultiPolygon'):
            for part in (g.geoms if hasattr(g, 'geoms') else [g]):
                part = part.buffer(0)
                if kind == 'square':
                    squares.append(part)
                    if pr.get('look') == 'garden':
                        look_gardens.append(part)
                elif kind == 'garden':
                    gardens.append(part)
                elif kind == 'keep_out':
                    keep.append(part)
                elif kind == 'clear':
                    clear.append(part)
                elif kind == 'open':
                    opened.append((part, pr))
                elif kind == 'trodden':
                    trodden.append(part)
                elif kind == 'dense':
                    dense.append(part)
                elif kind == 'quarter':
                    quarter.append(part)
                elif kind == 'bare':
                    bare.append(part)
                elif kind == 'house':
                    drawn.append((shapely.geometry.polygon.orient(part, 1.0), pr))
                elif kind == 'no_trees':
                    no_trees.append(part)
                elif kind == 'landmark':
                    (late_marks if pr.get('late') else marks).append((part, pr))
                elif kind == 'block':
                    if pr.get('split_from'):
                        pr = dict(pr, split_from=proj.to_m(pr['split_from']))
                    if pr.get('late_balcony_at'):
                        pr = dict(pr, late_balcony_at=proj.to_m(pr['late_balcony_at']))
                    blocks.append((prep(part), pr))
                elif kind == 'extent':
                    extents.append(part)
                else:
                    print(f'ignored polygon with kind {kind!r}', file=sys.stderr)
        else:
            print(f'ignored feature with kind {kind!r}', file=sys.stderr)
    if not lines:
        sys.exit('plan-src has no streets (LineString with kind main|street|alley)')

    road = unary_union([ln.buffer(w / 2, cap_style=2, join_style=1, resolution=4) for _, w, ln in lines])
    # the paving inside the street wanders (Bart 12-21) while the street's outline, and so every lot, house and view, stays
    raw = unary_union([ln for _, _, ln in lines])
    # only the streets within 16 m bear on it (wander), so each line looks at its own surroundings, not at the whole town
    tree = shapely.STRtree([ln for _, _, ln in lines])

    def around(ln):
        x0, y0, x1, y1 = ln.bounds
        return unary_union([lines[j][2] for j in sorted(tree.query(shapely.box(x0 - 17, y0 - 17, x1 + 17, y1 + 17)))]).difference(ln.buffer(0.01))
    items = [(k, w, wander(k, i, ln, around(ln), seed), i, seed) for i, (k, w, ln) in enumerate(lines)]
    street = road.simplify(0.1)
    sq = unary_union(squares) if squares else Polygon()
    gd = unary_union(gardens) if gardens else Polygon()
    kp = unary_union(keep) if keep else Polygon()
    lm = unary_union([p for p, _ in marks]) if marks else Polygon()
    extent = unary_union(extents) if extents else street.buffer(60)
    frontage = unary_union([street, sq])
    blocked_geom = unary_union([street, sq.buffer(2), lm.buffer(2)])

    land = extent.difference(street.buffer(KERB)).difference(sq.buffer(KERB)).difference(gd).difference(kp).difference(lm.buffer(1))
    placed = [p for p, _ in drawn]
    if drawn:
        land = land.difference(unary_union(placed).buffer(0.02))
    bl, blk_yards = cg.fill_blocks(land, frontage, rng, placed)
    cg.jog_fronts(bl, seed)
    mains = [ln for k, _, ln in lines if k == 'main']
    near_main_geom = unary_union(mains) if mains else street
    lots = cg.finish_lots(bl, rng, lambda p: near_main_geom.distance(p), blocks=blocks)
    lots[:0] = [dict(id=f'S{k + 1:03d}', ring=[(round(x, 3), round(y, 3)) for x, y in list(p.exterior.coords)[:-1]], type='insula', floors=int(pr['floors']), roof='gable',
                     shops=bool(pr.get('shops')), front=proj.to_m(pr['front']), shared=[], h=int(pr['floors']) * 3.2 + cg.ROOF_H['gable'], court=None) for k, (p, pr) in enumerate(drawn)]
    cg.merge_courts(lots, blocks, land, street)
    cg.clean_rings(lots)
    cg.resolve_overlaps(lots)
    # snap the lots to the grid plan.json stores them on (1e-7 degree, about a centimetre), so the roof checks below see the lots the map builds
    for l in lots:
        r = [(lng * proj.kx, lat * proj.ky) for lng, lat in (proj.ll(p, 7) for p in l['ring'])]
        l['ring'] = [p for k, p in enumerate(r) if p != r[k - 1]]
    crossed = [k for k, l in enumerate(lots) if not Polygon(l['ring']).is_valid]   # an outline that crosses itself: no house has one, and nothing can be measured against it
    for k in reversed(crossed):
        del lots[k]
    if crossed:
        print(f'{len(crossed)} lots with a crossed outline left out')
    cg.find_shared(lots)
    cg.find_tight(lots)
    houses = unary_union([Polygon(l['ring']) for l in lots]) if lots else Polygon()

    line_geom = unary_union([ln for _, _, ln in lines])
    cx, cy = extent.centroid.x, extent.centroid.y
    x0, y0, x1, y1 = extent.bounds
    n = len(lots)
    free_zone = extent.intersection(street.buffer(45)).difference(lm.buffer(25)).difference(unary_union(no_trees) if no_trees else Polygon())
    trees = cg.place_trees(rng, blk_yards, blocked_geom, houses, line_geom, free_zone, (cx, cy),
                           spread=max(x1 - x0, y1 - y0) / 2, want=(10, 12 + n // 40), extra=(n // 16 + 5, n // 10 + 10))
    if gardens:
        cg.garden_trees(rng, gardens, trees, houses.buffer(1.5), blocked_geom)
    if fc.get('trees') == {}:       # a town that is known to have had none
        trees = []
    if set_trees:
        from shapely.ops import nearest_points
        open_ground = extent.difference(houses.buffer(2.2)).difference(street.buffer(0.8)).difference(lm.buffer(2)).buffer(0)
        courts = [Polygon(l['ring']) for l in lots if l.get('court')]
        for i, (pt, pr) in enumerate(set_trees):
            if pr.get('late') or pr.get('after'):
                continue
            # court: true stands the tree in the garden of the court house it falls in (the middle of its court)
            host = next((c for c in courts if c.contains(pt)), None) if pr.get('court') else None
            if host is not None:
                at = host.centroid
            else:
                at = pt if open_ground.contains(pt) else nearest_points(open_ground, pt)[0]
            trees.append(dict(x=at.x, y=at.y, species=tree_species(pr.get('species')),
                              height_m=round(float(pr.get('height_m', 14.0)), 1), variant=i % 3, r=3.0, set=True))
    # A square drawn with look: garden is open ground like any square (the lots front on it as before), but it is
    # painted as a garden and planted, from its own random stream, so nothing else of the plan moves.
    if look_gardens:
        cg.garden_trees(np.random.default_rng(seed + 101), look_gardens, trees, houses.buffer(1.5), blocked_geom, spacing=24.0)
    lg = unary_union(look_gardens) if look_gardens else Polygon()
    # Step 6: the land inside the extent that no house, street, square or monument took is the town's yards and
    # kitchen gardens (the interiors of the blocks): painted as such, the bigger ones green with a few trees (own random
    # stream again), so from the mid view the district no longer stands in bare ground.
    left = extent.difference(houses.buffer(0.4)).difference(street.buffer(0.2)).difference(sq).difference(gd).difference(kp).difference(lm.buffer(1.0))
    yard_parts = [p for p in _polys_of(left) if p.area >= 60]
    big = [p for p in yard_parts if p.area >= 1500 and p.buffer(-4).area > 400]
    if big:
        cg.garden_trees(np.random.default_rng(seed + 303), big, trees, houses.buffer(2.0), blocked_geom, spacing=34.0)
    # painted UNDER the houses, so they may run under the walls: grown a little and drawn coarse, the file stays small
    yards = unary_union([p.buffer(0.6) for p in yard_parts]).simplify(1.2) if yard_parts else Polygon()
    yard_gardens = wobble(unary_union([p.buffer(-3.0) for p in big]).buffer(0)).simplify(1.6) if big else Polygon()
    # Step 8: back houses along the yards' edges (own random stream: nothing placed before moves), then the neighbours
    # are found again, since a back wall may now have a lean-to against it
    if yard_parts:
        n_in = cg.infill_yards(yard_parts, lots, trees, np.random.default_rng(seed + 505), houses)
        if n_in:
            for l in lots[-n_in:]:
                r = [(lng * proj.kx, lat * proj.ky) for lng, lat in (proj.ll(p, 7) for p in l['ring'])]
                l['ring'] = [p for k, p in enumerate(r) if p != r[k - 1]]
            cg.find_shared(lots)
            cg.find_tight(lots)
            houses = unary_union([Polygon(l['ring']) for l in lots])
    # step 11: the street fronts step and bow a little (cg.jog_fronts recorded the moves); made now, after the yards, the
    # back houses and the trees were laid out on the lots as they were, so none of those moves
    if cg.apply_jogs(lots):
        for l in lots:
            r = [(lng * proj.kx, lat * proj.ky) for lng, lat in (proj.ll(p, 7) for p in l['ring'])]
            l['ring'] = [p for k, p in enumerate(r) if p != r[k - 1]]
        cg.find_shared(lots)
        cg.find_tight(lots)
        houses = unary_union([Polygon(l['ring']) for l in lots])
    # step 12: the courts drawn late (cg.late_courts) and the court cut into houses (cg.late_splits), laid out now, after
    # everything above, so no other lot id, draw or tree moves; the trees that stood where a late court now stands go,
    # a tree drawn with late_at moves there (into the court it falls in), a tree drawn late is set now
    late_rings = cg.late_courts(lots, blocks, land, street)
    n_split = len(lots)
    cg.late_splits(lots, blocks, street)
    if late_rings or len(lots) != n_split:
        for l in lots:
            r = [(lng * proj.kx, lat * proj.ky) for lng, lat in (proj.ll(p, 7) for p in l['ring'])]
            l['ring'] = [p for k, p in enumerate(r) if p != r[k - 1]]
        cg.find_shared(lots)
        cg.find_tight(lots)
        houses = unary_union([Polygon(l['ring']) for l in lots])
    if late_rings:
        lr = unary_union(late_rings)
        late_set = [(pt, pr) for pt, pr in set_trees if pr.get('late_at') or pr.get('late')]
        trees[:] = [t for t in trees if t.get('set') or not lr.buffer(1.0).contains(Point(t['x'], t['y']))]
        set_list = [t for t in trees if t.get('set')]
        for (pt, pr), t in zip([sp for sp in set_trees if not (sp[1].get('late') or sp[1].get('after'))], set_list):
            if pr.get('late_at'):
                to = Point(*proj.to_m(pr['late_at']))
                host = next((c for c in late_rings if c.contains(to)), None)
                at = host.centroid if host is not None and pr.get('court') else to
                t['x'], t['y'] = at.x, at.y
        for i, (pt, pr) in enumerate(set_trees):
            if not pr.get('late'):
                continue
            host = next((c for c in late_rings if c.contains(pt)), None)
            at = host.centroid if host is not None and pr.get('court') else pt
            trees.append(dict(x=at.x, y=at.y, species=tree_species(pr.get('species')),
                              height_m=round(float(pr.get('height_m', 14.0)), 1), variant=i % 3, r=3.0, set=True))
        del late_set
    # Bart 12-22 ("we can't have buildings inside of each other"): the one rule over everything laid out above
    # (scripts/city/no_overlap.py): landmarks > halls > lots > courts > back houses, a lot that overlaps one before it is cut
    # back or dropped, nothing else moves; then no tree stands in a building (the gardens of the terrace and the precinct
    # had planted 114 inside the Temple of Claudius and the Baths of Trajan). A set tree keeps its place (it was put there).
    marks += late_marks
    sites = [(p, pr) for p, pr in opened if pr.get('site')]   # a real building's place kept open: no invented house on it
    n_site = len(lots)
    lots[:] = [l for l in lots if not any(p.intersection(Polygon(l['ring'])).area > 0.5 for p in [q for q, _ in sites] + bare)]
    nidx, nrep = no.enforce(lots, marks)
    if nrep or len(lots) != n_site:
        for l in lots:
            r = [(lng * proj.kx, lat * proj.ky) for lng, lat in (proj.ll(p, 7) for p in l['ring'])]
            l['ring'] = [p for k, p in enumerate(r) if p != r[k - 1]]
        cg.find_shared(lots)
        cg.find_tight(lots)
        houses = unary_union([Polygon(l['ring']) for l in lots])
        for src, lid, what, hits in nrep:
            print(f'no-overlap: {src} {lid} {what} ({", ".join(f"{s} {i} {a:.2f} m2" for s, i, a in hits)})', file=sys.stderr)
    open_names = no.enclosures(marks, unary_union([sq, gd]))
    late_trees = [dict(x=pt.x, y=pt.y, species=tree_species(pr.get('species')), height_m=round(float(pr.get('height_m', 12.0)), 1), variant=i % 3, r=3.0, set=True)
                  for i, (pt, pr) in enumerate(p for p in set_trees if p[1].get('after'))]
    # a tree a late building stands on gives its number to one of the late trees: the map turns and shapes each tree by its number,
    # so without it every tree of the town would change
    late_names = {pr.get('name', '') for _, pr in late_marks}
    for k, t in enumerate(trees):
        hit = late_trees and not t.get('set') and no.tree_blocked(nidx, t['x'], t['y'], r=0.7, open_names=open_names)
        if hit and hit[1] in late_names and not any(p.contains(Point(t['x'], t['y'])) for p in bare):
            trees[k] = late_trees.pop(0)
    n_tree = len(trees)
    trees[:] = [t for t in trees if t.get('set') or not (no.tree_blocked(nidx, t['x'], t['y'], r=0.7, open_names=open_names) or any(p.contains(Point(t['x'], t['y'])) for p in bare))]   # (0.7: the 0.6 m trunk and the rounding of plan.json)
    # no tree in another: a row set outside the town is brought to its edge, and stood there as one clump of hundreds; a set tree goes first
    cells, stands = {}, set()
    for i in sorted(range(len(trees)), key=lambda i: not trees[i].get('set')):
        t = trees[i]
        cx_, cy_ = int(t['x'] // 3), int(t['y'] // 3)
        if all(math.hypot(t['x'] - q['x'], t['y'] - q['y']) >= (2.5 if q['species'] == t['species'] else 3) for a in (-1, 0, 1) for b in (-1, 0, 1) for q in cells.get((cx_ + a, cy_ + b), ())):
            cells.setdefault((cx_, cy_), []).append(t)
            stands.add(i)
    trees[:] = [t for i, t in enumerate(trees) if i in stands]
    if len(trees) != n_tree:
        print(f'no-overlap: {n_tree - len(trees)} trees stood in a building or in another tree, left out', file=sys.stderr)
    # the Via Appia (appia.py): its road, tombs and trees, after everything of the town, from a random stream of its own
    ap = appia.build(appias, tomb_feats, street, houses, marks, np.random.default_rng(seed + 909)) if appias else None
    left_over = no.check(lots, marks)
    if left_over:
        sys.exit(f'no-overlap: {len(left_over)} footprints still overlap: {left_over[:8]}')
    # step 12: the scarps and unknown ground the plan keeps free (keep_out) were left bare, the pale paper showing through
    # as a white patch among the yards (Mac step 10, mid view, the Carinae scarp north of the Colosseum): painted with the
    # gardens' wash, as a grown-over slope, its outline wandering as the kitchen gardens' do
    if trodden:
        bare_g = unary_union(trodden)
        yards, yard_gardens = yards.difference(bare_g), yard_gardens.difference(bare_g)
    kp_paint = wobble((kp.difference(unary_union(trodden)) if trodden else kp).intersection(extent).difference(houses.buffer(1.0)).difference(street.buffer(0.5)).difference(lm.buffer(1.0)).buffer(-1.5)).simplify(1.6) if not kp.is_empty else Polygon()
    # step 12: country roads carrying the plan's streets out into the town round it (outer_roads); the city's water from
    # water.geojson next to the source (its areas and its river lines, 15 m wide)
    water_g = sea_g = None      # sea_g: where there is water in it, islands taken out
    wpath = os.path.join(os.path.dirname(SRC_PATH[0]), 'water.geojson') if SRC_PATH else None
    if wpath and os.path.exists(wpath):
        wparts = []
        for f in json.load(open(wpath)).get('features', []):
            g = to_m(shape(f['geometry']))
            wparts.append(g if g.geom_type in ('Polygon', 'MultiPolygon') else g.buffer(15.0))
        area = lambda dry: unary_union([to_m(shape(f['geometry'])).buffer(0) for f in json.load(open(wpath)).get('features', []) if 'Polygon' in f['geometry']['type'] and (f['properties'].get('kind') == 'land') == dry])
        sea_g = area(False).difference(area(True))
        water_g = unary_union(wparts).buffer(0) if wparts else None
    clear_g = unary_union(clear + [p for p, _ in late_marks]) if clear or late_marks else None
    roads = outer_roads(lines, extent, houses, water_g if clear_g is None else clear_g.union(water_g or Polygon())) if not extent.is_empty else []
    roads += late_roads
    # the open ground lies under and round the plan's own streets, houses and gardens, never on them
    if opened:
        own = unary_union([street, sq, gd, houses.buffer(0.5)] + [p for p, _ in marks[:len(marks) - len(late_marks)]])
        opened = [(p.difference(own).buffer(-0.4, join_style=2).buffer(0.4, join_style=2).simplify(0.2), pr) for p, pr in opened]
    edge_bands = []
    if not extent.is_empty:
        cuts = [extent.buffer(-d) for d in (22.0, 45.0, 70.0)]
        rings_ = [extent.difference(cuts[0]), cuts[0].difference(cuts[1]), cuts[1].difference(cuts[2])]
        for key, g in (('yards', yards), ('yard_gardens', yard_gardens)):
            if g.is_empty:
                continue
            for f, band in zip((0.3, 0.55, 0.8), rings_):
                edge_bands.append((key, f, g.intersection(band).buffer(0).simplify(1.0)))
        yards = yards.intersection(cuts[2]).buffer(0) if not yards.is_empty else yards
        yard_gardens = yard_gardens.intersection(cuts[2]).buffer(0) if not yard_gardens.is_empty else yard_gardens
    landmarks = [(p, float(pr.get('height_m', LANDMARK_H))) for p, pr in marks]
    if late_marks:   # their shadows fall on the open ground too (make_shadows keeps to the streets and the houses)
        houses = unary_union([houses] + [p for p, _ in late_marks] + [p for p, _ in opened])
    shadow = cg.make_shadows(lots, trees + late_trees, [(p, 0.0 if pr.get('loose') else h) for (p, h), (_, pr) in zip(landmarks, marks)], unary_union([street, sq]), houses, {i for i, (_, pr) in enumerate(marks) if any(q.get('piles') for q in pr.get('parts') or [])}, sea_g,
                             {i: (*proj.to_m(pr['at']), pr['cast']) for i, (_, pr) in enumerate(marks) if pr.get('cast')}) if (lots or landmarks) else MultiPolygon()
    if ap:
        # its trees join the plan's after the town's (their variant counts on), so not one of the town's moves; their shadows and
        # the tombs' are drawn by the map (ground-style.js), not stored: as polygons they were 200 KB
        ap['trees_from'] = len(trees)
        for t in ap['trees']:
            trees.append(dict(t, variant=len(trees) % 3))
        ap['trees_to'] = len(trees)
    trees += late_trees   # last, so no other tree's number moves
    if fc.get('loose_shade') and not shadow.is_empty:   # on bare sand a shadow's straight edge reads as a grey plate: a brush's edge
        shadow = cg.polys(wobble(shadow, *fc['loose_shade']).difference(unary_union([cg.Polygon(l['ring']) for l in lots])).simplify(0.2))
    pieces = []                                        # loose goods: each piece its own shadow
    for _, pr in marks:
        if not pr.get('loose'): continue
        (x, y), t = proj.to_m(pr['at']), math.radians(pr.get('bearing') or 0)
        for q in pr['parts']:
            r, h = (max(e[0] for e in q['p']), max(e[1] for e in q['p'])) if q['t'] == 'turned' else (math.sqrt(q['la'] * q['lb']) / 2, q['y1'])
            a, b = q.get('a', 0), q.get('b', 0)
            pieces.append(cg.sweep(cg.Point(x + math.sin(t) * a + math.cos(t) * b, y + math.cos(t) * a - math.sin(t) * b).buffer(r, 3), h))
    if pieces:
        shadow = cg.MultiPolygon(cg._polys(unary_union([shadow.buffer(0), *pieces]).difference(unary_union([cg.Polygon(l['ring']) for l in lots]))))
    wall = cg.wall_shade(lots, shadow)

    mains_road = unary_union([vbuf(it, lambda k, w: w / 2) for it in items if it[0] == 'main']).intersection(street) if mains else Polygon()
    worn = unary_union([it[2].buffer(1.0, cap_style=2) for it in items if it[0] == 'main']).intersection(mains_road).simplify(0.06) if mains else Polygon()
    edge_src = mains_road if mains else street
    dirt = unary_union([street, sq]).difference(unary_union([street, sq]).buffer(-0.5)).intersection(edge_src.buffer(0.01)).difference(sq)

    # Footways: a strip of long stones along both sides of every street wide enough to have one, and the
    # carriageway between them (its outline is the kerb).
    # Rome (12-23, the pavement): with the KERB gap to the fronts 2.1 m and 1.45 m of raised walk, and a carriageway of 3.8 m on
    # the main streets (the Appia's is 4.2 m). Pompeii's walks were 2.5 to 4 m on average, wider than these streets have room
    # for. It is taken from the carriageway, never from a house. The other towns' walks lie level and are not drawn.
    SIDE = {'main': 1.0, 'street': 0.75} if paved else {'main': 1.6, 'street': 0.95}
    walked = [(k, w, ln) for k, w, ln in lines if k in SIDE and w >= 4.5]
    carriage = unary_union([vbuf(it, lambda k, w: w / 2 - SIDE[k]) for it in items if it[0] in SIDE and it[1] >= 4.5]) if walked else Polygon()
    narrow = unary_union([vbuf(it, lambda k, w: w / 2 + 0.05) for it in items if not (it[0] in SIDE and it[1] >= 4.5)] or [Polygon()])
    carriage = unary_union([carriage, narrow.intersection(street), sq.buffer(0.3).intersection(street)]).buffer(0)
    # step 7: where a lane comes into a street the kerb turns the corner on a curve (a closing of the carriageway rounds
    # its inner corners), not in a square notch that broke the footway's end
    carriage = carriage.buffer(1.6, join_style=1, resolution=6).buffer(-1.6, join_style=1, resolution=6).intersection(street).buffer(0)
    sidewalk = street.difference(carriage.buffer(0.01)).difference(sq).buffer(0).simplify(0.05)
    paint, street_ink = street, None
    if paved:
        # the other towns: a sliver of bare ground between two streets is paved over, and the pen draws a street's edge only
        # where a house, a wall or a garden stands along it; a line that ran on into the open read as a loose end
        stands = unary_union([houses, lm, gd]).difference(sq)
        paint = street.union(street.buffer(4, join_style=1).buffer(-4, join_style=1).difference(unary_union([houses.buffer(0.3), lm.buffer(0.3), gd, kp, sq]))).buffer(0).simplify(0.1)
        # and so is a corner between houses that no yard or garden took: it lay in the yards' large flagstones beside the street's own
        # small stones, out of focus from close by (Venice's wharf, Florence's river front; 12-24)
        taken = unary_union([houses.buffer(0.3), lm.buffer(0.3), gd, kp, sq, yards, yard_gardens] + ([sea_g.buffer(0.5)] if sea_g is not None else []))
        nook = street.buffer(9, join_style=1).difference(taken).difference(street).buffer(-0.5, join_style=2).buffer(0.55, join_style=2).difference(taken)
        paint = unary_union([paint] + [g for g in cg.polys(nook).geoms if g.area < 260 and g.distance(street) < 0.2]).buffer(0.05).buffer(-0.05).simplify(0.1)
        carriage = unary_union([carriage, paint.difference(street.buffer(0.05)).buffer(1.2).intersection(paint)]).buffer(0)
        sidewalk = paint.difference(carriage.buffer(0.01)).difference(sq).buffer(0).simplify(0.05)
        street_ink = paint.boundary.intersection(stands.buffer(2.2))
    # the kerb's long stones: a line down the middle of the kerb band (0.5 m out from the carriageway), kept only where it
    # runs over a footway, so its joints never cross a lane mouth onto bare ground
    kerb = carriage.buffer(0.5, join_style=1, resolution=6).boundary.intersection(sidewalk.buffer(0.02)) if not carriage.is_empty else LineString()

    # origin and camera
    first = mains[0] if mains else None
    mid = first.interpolate(first.length / 2) if first else Point(cx, cy)
    target = marks[0][0].centroid if marks else None
    if view:
        vg, vp = view
        c = vg
        if 'bearing' in vp:
            bearing = float(vp['bearing'])
        elif vp.get('look_at'):
            lx, ly = proj.to_m(vp['look_at'])
            bearing = math.degrees(math.atan2(lx - c.x, ly - c.y)) % 360
        elif target is not None:
            bearing = math.degrees(math.atan2(target.x - c.x, target.y - c.y)) % 360
        else:
            bearing = 0.0
        vw = dict(center=proj.ll((c.x, c.y)), zoom=vp.get('zoom', 18), pitch=vp.get('pitch', 62), bearing=round(bearing, 1))
    else:
        c = mid
        bearing = math.degrees(math.atan2(target.x - c.x, target.y - c.y)) % 360 if target is not None else 0.0
        vw = dict(center=proj.ll((c.x, c.y)), zoom=18, pitch=62, bearing=round(bearing, 1))
    # named cameras: centre, zoom and pitch as given, bearing given or towards look_at
    views = {}
    for ng, npr in named:
        if 'bearing' in npr:
            nb = float(npr['bearing'])
        else:
            lx, ly = proj.to_m(npr['look_at']) if npr.get('look_at') else (target.x, target.y)
            nb = math.degrees(math.atan2(lx - ng.x, ly - ng.y)) % 360
        views[npr['name']] = dict(center=[round(v, 7) for v in proj.ll((ng.x, ng.y))], zoom=npr.get('zoom', 19.4), pitch=npr.get('pitch', 76), bearing=round(nb, 1))
        if npr.get('fov'):
            views[npr['name']]['fov'] = float(npr['fov'])
    return dict(gutters=gutters, street=paint, street_ink=street_ink, sidewalk=sidewalk, kerb=kerb, carriage=carriage.intersection(paint).simplify(0.05), squares=sq.difference(lg).buffer(0) if look_gardens else sq,
                gardens=unary_union([gd, lg]) if look_gardens else gd, rough=kp_paint, yards=yards, yard_gardens=yard_gardens, worn=worn, dirt=dirt, lots=lots, trees=trees, shadow=shadow, wall=wall,
                edge_bands=edge_bands, roads=roads, views=views, view=vw, origin=proj.ll((mid.x, mid.y)), marks=marks, landmarks=landmarks, lines=lines, n_main=len(mains),
                extent=extent, c=c, bearing=bearing, appia=ap, opened=opened, clear=clear_g, trodden=trodden, dense=dense, quarter=quarter, lanes=lanes)



def species_mix(trees, mix, seed):
    """Another town's trees (fc['trees']: species -> weight): the sown ones are dealt out by weight, the set ones keep theirs."""
    names, w = list(mix), [mix[k] for k in mix]
    H = dict(palm=(9, 14), cypress=(9, 16), broadleaf=(8, 14), plane=(12, 19), poplar=(13, 20), olive=(4.5, 7), orange=(3.2, 5), sycamore=(9, 13), tamarisk=(4, 7), pine=(9, 14))
    rng = np.random.default_rng(seed + 909)
    for t in trees:
        if t.get('set'):
            continue
        t['species'] = names[int(rng.choice(len(names), p=np.array(w) / sum(w)))]
        lo, hi = H.get(t['species'], (8, 13))
        t['height_m'] = round(float(rng.uniform(lo, hi)), 1)


def quick_plot(b, path, size=1500):
    """The check picture of a big town, with pillow: seconds where matplotlib takes minutes."""
    from PIL import Image, ImageDraw
    x0, y0, x1, y1 = b['extent'].bounds
    for p, _ in b['marks']:
        a = p.bounds
        x0, y0, x1, y1 = min(x0, a[0]), min(y0, a[1]), max(x1, a[2]), max(y1, a[3])
    k = size / max(x1 - x0, y1 - y0)
    im = Image.new('RGB', (int((x1 - x0) * k) + 1, int((y1 - y0) * k) + 1), '#f4eddd')
    d = ImageDraw.Draw(im)

    def P(c):
        return [((x - x0) * k, (y1 - y) * k) for x, y in (q[:2] for q in c)]

    def fill(g, c, hole='#f4eddd', line=None):
        for p in _polys_of(g):
            d.polygon(P(p.exterior.coords), fill=c, outline=line)
            for r in p.interiors:
                d.polygon(P(r.coords), fill=hole)
    fill(b['gardens'], '#cfe0b8'); fill(b['street'], '#d8c9a8'); fill(b['squares'], '#e3d6b8')
    for key, g in WATER_SEEN:
        fill(g, '#9cc7cf')
    for l in b['lots']:
        d.polygon(P(l['ring']), fill='#d9906a' if not l.get('back') else '#e0b48f', outline='#5a3a2a')
    for p, _ in b['marks']:
        d.polygon(P(p.exterior.coords), fill='#b0a090', outline='#000')
    for t in b['trees']:
        x, y = P([(t['x'], t['y'])])[0]
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill='#4f7a3a')
    c = b['c']
    d.line(P([(c.x, c.y), (c.x + 60 * math.sin(math.radians(b['bearing'])), c.y + 60 * math.cos(math.radians(b['bearing'])))]), fill='#c0f', width=3)
    im.save(path)


WATER_SEEN = []


def plot(b, path):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    from matplotlib.patches import PathPatch, Polygon as MP
    from matplotlib.path import Path
    fig, ax = plt.subplots(figsize=(11, 11))

    def draw(g, **kw):
        for p in ([g] if g.geom_type == 'Polygon' else g.geoms):
            if p.is_empty:
                continue
            rings = [p.exterior] + list(p.interiors)
            verts = [pt for r in rings for pt in list(r.coords)]
            codes = [c for r in rings for c in [Path.MOVETO] + [Path.LINETO] * (len(r.coords) - 2) + [Path.CLOSEPOLY]]
            ax.add_patch(PathPatch(Path(verts, codes), **kw))
    draw(b['gardens'], fc='#cfe0b8', ec='none')
    draw(b['street'], fc='#d8c9a8', ec='none')
    draw(b['squares'], fc='#d8c9a8', ec='#8a7a5a', lw=0.5)
    draw(b['worn'], fc='#c9b890', ec='none')
    draw(b['shadow'], fc='#6a5f8a', ec='none', alpha=0.45)
    for p, _ in b['marks']:
        draw(p, fc='#b0a090', ec='k', lw=1)
    for l in b['lots']:
        ax.add_patch(MP(l['ring'], fc={'gable': '#d9906a', 'hip': '#c9795a', 'lean': '#e0a97f'}[l['roof']], ec='k', lw=0.3))
        for j in l['shared']:
            a, c = l['ring'][j], l['ring'][(j + 1) % len(l['ring'])]
            ax.plot([a[0], c[0]], [a[1], c[1]], color='#d9906a', lw=1.0)
    for t in b['trees']:
        ax.add_patch(plt.Circle((t['x'], t['y']), 3 if t['species'] == 'pine' else 1.5, fc='#4f7a3a', ec='k', lw=0.5))
    for k, _, ln in b['lines']:
        ax.plot(*zip(*ln.coords), color='b' if k == 'main' else '#668', lw=0.5, ls='--')
    c = b['c']
    ax.annotate('', xy=(c.x + 40 * math.sin(math.radians(b['bearing'])), c.y + 40 * math.cos(math.radians(b['bearing']))), xytext=(c.x, c.y),
                arrowprops=dict(arrowstyle='->', color='m'))
    x0, y0, x1, y1 = b['extent'].bounds
    ax.set_xlim(x0 - 30, x1 + 30); ax.set_ylim(y0 - 30, y1 + 30)
    ax.set_aspect('equal'); ax.set_title('plan: lots %d trees %d (north up, light from NW)' % (len(b['lots']), len(b['trees'])))
    fig.savefig(path, dpi=90, bbox_inches='tight')


def appia_json(ap, G, proj):
    """plan.json `appia`: the road out of town (appia.py), drawn by ground-style.js as the town's streets are."""
    return dict(name='Via Appia', width_m=ap['width'], line=[proj.ll(p) for p in ap['line'].coords],
                street=G(poly_only(ap['street'], 0.2)), carriageway=G(poly_only(ap['carriage'], 0.2)),
                sidewalk=G(poly_only(ap['sidewalk'], 0.2)), kerb=G(_lines_of(ap['kerb'], 0.4)), trees_from=ap['trees_from'], trees_to=ap['trees_to'])


def tombs_json(ap, proj):
    """plan.json `tombs`: the monuments of the road (resources/js/timemap/city/tombs.js builds them)."""
    out = []
    for i, t in enumerate(ap['tombs']):
        # no outline: the map makes it from form, centre, size and rot (no-overlap.js tombFootprint, as appia.footprint here)
        out.append(dict(id=f'T{i + 1}', **({'name': t['name']} if t['name'] else {}), form=t['form'], center=proj.ll((t['x'], t['y']), 7),
                        rot=round(t['rot'], 1), size=t['size'],
                        height_m=t['height_m'], **{k: t[k] for k in ('base', 'base_h', 'cone', 'top', 'face', 'frieze', 'conjectural', 'kerb_m', 'shift_m', 'source') if k in t}))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('city')
    ap.add_argument('--seed', type=int)
    ap.add_argument('--plot')
    ap.add_argument('--out')
    ap.add_argument('--src')
    a = ap.parse_args()
    d = os.path.join(ROOT, 'public', 'map-cities', a.city)
    src = a.src or os.path.join(d, 'plan-src.geojson')
    if not os.path.exists(src):
        sys.exit(f'missing {src}')
    fc, proj = load(src)
    SRC_PATH[:] = [src]
    seed = a.seed if a.seed is not None else int(fc.get('seed', 7))
    cg.LOT_SCALE[:] = ((fc.get('lot_scale') or []) + [1.0, 1.0, 1.0][len(fc.get('lot_scale') or []):])
    b = build(fc, proj, seed, paved=a.city != 'rome')   # Rome's streets stay as its own thread drew them
    if fc.get('trees'):
        species_mix(b['trees'], fc['trees'], seed)
    ref = os.path.join(d, 'reference.json')
    if os.path.exists(ref):
        r = json.load(open(ref))
        if len(r.get('corners', [])) != 4:
            sys.exit(f'{ref}: corners must be four [lng, lat] points: top-left, top-right, bottom-right, bottom-left')
    G = proj.geom_ll
    data = {
        'city': a.city,
        **({'style': fc['style']} if fc.get('style') else {}), **({'year': fc['year']} if fc.get('year') is not None else {}),
        'generated_by': 'scripts/city/build_plan.py',
        'street': G(poly_only(b['street'])),
        **({'street_ink': G(_lines_of(b['street_ink'], 0.8))} if b['street_ink'] is not None else {}),
        **({'gutter': G(MultiLineString([list(l.coords) for l in b['gutters']]))} if b['gutters'] else {}),
        'worn': G(poly_only(b['worn'])),
        # step 9: the earth band along the wall feet only for a plan without footways (the map paints it only then)
        **({} if not b['sidewalk'].is_empty else {'dirt': G(poly_only(b['dirt'], 0.05))}),
        # step 12: the footways made valid and cut in squares of 300 m: simplified, their outline crossed itself and the map's
        # tiler filled a stray triangle of a block's middle in the footway's pale stone (the white triangle north of the
        # Colosseum, Mac step 10, mid view)
        'sidewalk': G(poly_only(cg.split_cells(shapely.make_valid(b['sidewalk']).buffer(0), 300.0), 0.3)),
        'carriageway': G(poly_only(b['carriage'], 0.3)),
        'kerb': G(_lines_of(b['kerb'], 0.4)),
        'squares': G(poly_only(b['squares'])),
        **({'roads': G(MultiLineString([list(r.coords) for r in b['roads']]))} if b['roads'] else {}),   # step 12: country roads out of the plan
        'gardens': G(poly_only(b['gardens'])),
        'yards': G(poly_only(b['yards'], 0.3)),
        **({} if b['rough'].is_empty else {'rough': G(poly_only(b['rough'], 0.5))}),   # step 12: the keep_out ground, grown over
        'yard_gardens': G(poly_only(b['yard_gardens'], 0.5)),
        # step 8: the yards and kitchen gardens near the extent's edge in bands that the map paints paler outward, so from
        # high up the plan's ground fades into the country instead of ending in a straight edge
        'edge_fade': [dict(key=k, fade=f, geometry=G(poly_only(g, 0.5))) for k, f, g in b['edge_bands'] if not g.is_empty],
        'lots': [dict(id=l['id'], polygon=[proj.ll(p, 7) for p in l['ring']], type=l['type'], floors=l['floors'], roof=l['roof'], **({'shops': True} if l['shops'] else {}),
                      seed=cg.seed_of(l['id']), front=proj.ll(l['front']), shared=l['shared'], **({'tight': l['tight']} if l.get('tight') else {}), **({'pins': l['pins']} if l.get('pins') else {}), **({'plain': True} if l.get('plain') else {}), **({'court': l['court']} if l.get('court') else {}), **({'lower': l['lower']} if l.get('lower') else {}), **({'back': True} if l.get('back') else {}), **({'balcony': l['balcony']} if l.get('balcony') else {}), **({'balcony_at': proj.ll(l['balcony_at'])} if l.get('balcony_at') else {})) for l in b['lots']],
        'shadows': G(cg.split_cells(b['shadow'])),
        'shadow_edge': G(_lines_of(b['shadow'].boundary, 0.2)),
        'wall_shade': b['wall'],
        'trees': [dict(lng=proj.ll((t['x'], t['y']))[0], lat=proj.ll((t['x'], t['y']))[1], species=t['species'], height_m=t['height_m'],
                       variant=t['variant'], **({'set': True} if t.get('set') else {})) for t in b['trees']],
        'view': b['view'],
        'views': b['views'],
        'origin': b['origin'],
        'landmarks': [dict(name=pr.get('name', ''), center=pr.get('at') or proj.ll((p.centroid.x, p.centroid.y)), height_m=h,
                           polygon=[proj.ll(c) for c in p.exterior.coords], **({'build': pr['build']} if pr.get('build') else {}), **({'open': True} if pr.get('open') else {}),
                           **{k: pr[k] for k in ('parts', 'bearing', 'on', 'c', 'houses', 'wet', 'loose') if pr.get(k) is not None and pr.get('build') != 'near'})
                      for (p, pr), (_, h) in zip(b['marks'], b['landmarks'])],
        # (rome_circus.py) the open ground: {look: 'paved' | 'garden', name, geometry}; clear, dense: far-roofs.js; circus, palaces: circus.js
        **({'open_ground': [dict(look=pr.get('look', 'paved'), name=pr.get('name', ''), **({'site': True} if pr.get('site') else {}), geometry=G(poly_only(p, 2.0))) for p, pr in b['opened'] if not p.is_empty]} if b['opened'] else {}),
        **({'clear': G(poly_only(b['clear'].simplify(0.3)))} if b['clear'] is not None else {}), **({'dense': G(poly_only(unary_union(b['dense'])))} if b['dense'] else {}), **({'trodden': G(poly_only(unary_union(b['trodden'])))} if b['trodden'] else {}),
        # (rome_quarter.py) rows of insulae along these lanes in this ground, in place of the loose quarters beyond the plan
        **({'quarter': dict(area=G(poly_only(unary_union(b['quarter']))), lanes=G(MultiLineString([list(r.coords) for _, r in b['lanes']])), widths=[w for w, _ in b['lanes']])} if b['quarter'] else {}),
        **({'circus': fc['circus']} if fc.get('circus') else {}),
        **({'palaces': [dict(name=pr['name'], **({'part': pr['part']} if pr.get('part') else {}), center=pr['at'], bearing=pr['bearing'], stand=pr['stand'], height_m=float(pr['height_m']), polygon=[proj.ll(c) for c in p.exterior.coords][:-1], parts=pr['parts']) for p, pr in b['marks'] if pr.get('build') == 'near']} if any(pr.get('build') == 'near' for _, pr in b['marks']) else {}),
        **({'appia': appia_json(b['appia'], G, proj), 'tombs': tombs_json(b['appia'], proj)} if b.get('appia') else {}),
        'sun': dict(azimuth=315, altitude=50),
        'source': fc.get('source', {}),
        'credits': fc.get('credits', DEFAULT_CREDITS),
    }
    text = json.dumps(data, separators=(',', ':'))
    out = a.out or os.path.join(d, 'plan.json')
    with open(out, 'w') as fh:
        fh.write(text)
    print(f"{a.city}: {len(b['lots'])} lots, {len(b['trees'])} trees, {len(b['lines'])} street lines ({b['n_main']} main), "
          f"{len(b['shadow'].geoms)} shadow polys, {len(text) / 1024:.1f} KB -> {out}")
    (quick_plot if len(b['lots']) > 1200 or fc.get('style') else plot)(b, a.plot or f'/tmp/{a.city}-plan.png')


if __name__ == '__main__':
    main()
