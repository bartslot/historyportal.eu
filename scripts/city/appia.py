"""The Via Appia out of Rome (Bart 12-22: "via appia"), laid by build_plan.py after the town, so nothing of the town moves.

A plan-src street with `type: 'appia'` is not one of the town's streets (no lots front on it): it becomes plan.json `appia`
(its paved road: carriageway of basalt blocks between kerbs, a footway each side). Its course and its `tomb` points come from
open map data (scripts/city/rome_appia_data.py: the line of today's roads that keep it and the standing monuments' own
footprints), so both stand on the data and neither is moved to clear the other: where a monument reaches into the road, the
footway on its side gives way (the road's edge, `kerb_m`), and where it would reach the carriageway the line itself is pushed off
it locally (`shift_m`). Generic tombs (tower tombs, drums, aediculae, altars, tumuli, pyramids) fill the gaps on both sides from a
random stream of their own, with umbrella pines and cypresses behind them. Every footprint is checked by the no-overlap rule
(no_overlap.py): no tomb in the road, in another tomb, in a house or a landmark; no tree in any of them.
The map builds the tombs with resources/js/timemap/city/tombs.js.
"""
import math

from shapely.affinity import rotate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import nearest_points, unary_union
from shapely.strtree import STRtree

import no_overlap as no

CARRIAGE = 4.2        # metres: 14 Roman feet of basalt blocks between the kerbs
GEN_FROM = 700.0      # metres from the road's start: generic tombs and trees from here (the town and the baths before it)
KERB = 0.25           # the kerb stones beside the carriageway
GIVE = 0.3            # a monument keeps the road (footway, kerb) this far off its walls
FORMS = [('tower', 0.26), ('aedicula', 0.22), ('altar', 0.2), ('drum', 0.18), ('tumulus', 0.07), ('pyramid', 0.07)]


def chaikin(coords, n=2):
    pts = list(coords)
    for _ in range(n):
        out = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            out.append((0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]))
            out.append((0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]))
        out.append(pts[-1])
        pts = out
    return pts


def smooth(ln):
    """The data's line (vertices 1 m apart at most where it bends, hundreds on a straight) eased at its bends by a few metres:
    cut into 10 m pieces before chaikin, so a corner is rounded over metres, not over half a straight."""
    return LineString(chaikin(ln.segmentize(10.0).coords)).simplify(0.25)


def push_off(ln, polys, need):
    """The line moved off every footprint that comes nearer than `need` to it, by what is missing, eased in and out over 30 m
    beyond the footprint's ends. Returns the line and each footprint's push (metres)."""
    pushes = [0.0] * len(polys)
    for _ in range(6):
        hit = [(i, p) for i, p in enumerate(polys) if p.distance(ln) < need - 0.01]
        if not hit:
            break
        pts = [tuple(c) for c in ln.segmentize(2.0).coords]
        for i, p in hit:
            lack = need - p.distance(ln) + 0.05
            pushes[i] += lack
            # away from the footprint: from its nearest point to the line's
            a, b = nearest_points(p, ln)
            dx, dy = b.x - a.x, b.y - a.y
            dl = math.hypot(dx, dy)
            if dl < 1e-6:                      # on the line: away from its middle
                c = p.centroid
                dx, dy = b.x - c.x, b.y - c.y
                dl = math.hypot(dx, dy) or 1.0
            ux, uy = dx / dl, dy / dl
            s0 = ln.project(b)
            ends = [ln.project(Point(c)) for c in p.exterior.coords]
            half = (max(ends) - min(ends)) / 2 + 30.0
            out, acc = [], 0.0
            for k, q in enumerate(pts):
                if k:
                    acc += math.hypot(q[0] - pts[k - 1][0], q[1] - pts[k - 1][1])
                t = abs(acc - s0) / half
                w = math.cos(t * math.pi / 2) ** 2 if t < 1 else 0.0
                out.append((q[0] + ux * lack * w, q[1] + uy * lack * w))
            pts = out
        ln = LineString(pts).simplify(0.1)
    return ln, pushes


def footprint(form, cx, cy, size, rot, base=None):
    """A tomb's outline on the ground (metres). rot: the bearing its width runs along (the road's), degrees."""
    if form in ('drum', 'tumulus'):
        if base:
            return rotate(box(cx - base / 2, cy - base / 2, cx + base / 2, cy + base / 2), 90 - rot, origin=(cx, cy))
        return Point(cx, cy).buffer(size[0] / 2, resolution=8)
    w, d = size[0], size[1] if len(size) > 1 else size[0]
    # the width along the bearing rot (x east, y north): a box w by d turned so its width runs that way
    return rotate(box(cx - w / 2, cy - d / 2, cx + w / 2, cy + d / 2), 90 - rot, origin=(cx, cy))


def generic(rng, form):
    """Size, height and extras of a generic tomb of a form."""
    u = lambda a, b: float(a + (b - a) * rng.random())  # noqa: E731
    if form == 'tower':
        s = u(4.5, 8.0)
        return dict(size=[round(s, 2), round(s * u(0.9, 1.2), 2)], height_m=round(u(7, 13), 1), top=('pyramid' if rng.random() < 0.35 else 'flat'))
    if form == 'aedicula':
        return dict(size=[round(u(4, 6.5), 2), round(u(5, 8), 2)], height_m=round(u(5, 8), 1))
    if form == 'altar':
        return dict(size=[round(u(3, 5), 2), round(u(2.4, 4), 2)], height_m=round(u(2.5, 4), 1))
    if form == 'drum':
        dia = u(6, 14)
        b = dia * u(1.05, 1.2) if rng.random() < 0.55 else None
        return dict(size=[round(dia, 2)], height_m=round(u(4, 8), 1), **({'base': round(b, 2), 'base_h': round(u(1.5, 3.5), 1)} if b else {}))
    if form == 'tumulus':
        return dict(size=[round(u(9, 16), 2)], height_m=round(u(5, 7.5), 1))
    s = u(5, 8)
    return dict(size=[round(s, 2), round(s, 2)], height_m=round(s * u(1.1, 1.5), 1))


def build(lines, tomb_feats, town_street, houses, marks, rng):
    """lines: [(width, LineString m)]; tomb_feats: [(Point m, props)]; marks: [(Polygon, props)] of the town.
    Returns dict(line, street, carriage, sidewalk, kerb, tombs, trees, width); trees as build_plan's, without variant."""
    width, ln = lines[0]
    half = width / 2
    town = unary_union([houses, unary_union([p for p, _ in marks]) if marks else Polygon()])

    # the named monuments at their places from the data: they never move
    placed, tombs = [], []
    for pt, pr in tomb_feats:
        size, rot = pr['size'], float(pr.get('rot', 0))
        fp = footprint(pr['form'], pt.x, pt.y, size, rot, pr.get('base'))
        if no.overlap_area(fp, town) > 0 or any(fp.distance(q) < 0.5 for q in placed):
            raise SystemExit(f"appia: {pr['name']} overlaps the town or another tomb")
        placed.append(fp)
        tombs.append(dict(name=pr['name'], form=pr['form'], x=pt.x, y=pt.y, poly=fp, size=size, rot=rot, height_m=float(pr['height_m']),
                          **{k: pr[k] for k in ('base', 'base_h', 'cone', 'face', 'frieze', 'conjectural', 'note', 'source') if k in pr}))
    named = [(t, t['poly']) for t in tombs if t['form'] != 'site']

    # the road gives way to them: the line off any that would reach the carriageway, then the footway cut back round them
    ln, pushes = push_off(smooth(ln), [p for _, p in named], CARRIAGE / 2 + KERB + GIVE)
    for (t, _), d in zip(named, pushes):
        if d > 0:
            t['shift_m'] = round(d, 1)
    road = ln.buffer(half, cap_style=2, join_style=1, resolution=6)
    carriage = ln.buffer(CARRIAGE / 2, cap_style=2, join_style=1, resolution=6)
    hard = unary_union([p.buffer(GIVE) for _, p in named]) if named else Polygon()
    for t, p in named:
        if p.buffer(GIVE).intersects(road):
            t['kerb_m'] = round(half + GIVE - p.distance(ln), 1)
    cut = town_street.buffer(0.05) if not town_street.is_empty else Polygon()
    road_d = road.difference(cut).difference(houses.buffer(0.3)).difference(hard).buffer(0)
    carriage_d = carriage.intersection(road_d).buffer(0)
    sidewalk = road_d.difference(carriage_d.buffer(0.01)).buffer(0)
    kerb = carriage_d.buffer(KERB, join_style=1).boundary.intersection(sidewalk.buffer(0.02))

    keep_clear = unary_union([road.buffer(0.8), town.buffer(2.0)])

    def clear(poly, gap=1.0):
        if poly.intersects(keep_clear):
            return False
        return not any(poly.distance(q) < gap for q in placed[-40:]) and not any(poly.distance(q) < gap for q in placed[:len(tomb_feats)])

    # generic tombs, both sides, from GEN_FROM to the end
    forms, weights = zip(*FORMS)
    cum = [sum(weights[:i + 1]) / sum(weights) for i in range(len(weights))]
    L = ln.length
    for side in (-1, 1):
        s = GEN_FROM + 10 * rng.random()
        while s < L - 15:
            p0, p1 = ln.interpolate(s - 2), ln.interpolate(s + 2)
            tx, ty = p1.x - p0.x, p1.y - p0.y
            tl = math.hypot(tx, ty) or 1.0
            tx, ty = tx / tl, ty / tl
            nx, ny = ty * side, -tx * side                      # out of the road, to one side
            bearing = math.degrees(math.atan2(tx, ty)) % 360
            r = rng.random()
            form = forms[next(i for i, c in enumerate(cum) if r <= c)]
            g = generic(rng, form)
            depth = (g.get('base') or g['size'][0]) if form in ('drum', 'tumulus') else g['size'][1]
            off = half + 1.2 + 6.0 * rng.random() ** 2 + depth / 2
            c = ln.interpolate(s)
            cx, cy = c.x + nx * off, c.y + ny * off
            fp = footprint(form, cx, cy, g['size'], bearing, g.get('base'))
            if clear(fp):
                placed.append(fp)
                tombs.append(dict(name='', form=form, x=cx, y=cy, poly=fp, rot=round(bearing, 1), **g))
            span = g['size'][0] if form not in ('drum', 'tumulus') else (g.get('base') or g['size'][0])
            s += span + 5.0 + 34.0 * rng.random() ** 1.5

    # umbrella pines and cypresses along it, behind the tombs and between them
    tomb_tree = STRtree(placed)
    near_road, near_town = road.buffer(1.5), town.buffer(2.5)
    own, trees = [], []
    for side in (-1, 1):
        s = GEN_FROM + 20 * rng.random()
        while s < L - 10:
            p0, p1 = ln.interpolate(s - 2), ln.interpolate(s + 2)
            tx, ty = p1.x - p0.x, p1.y - p0.y
            tl = math.hypot(tx, ty) or 1.0
            nx, ny = ty / tl * side, -tx / tl * side
            off = half + 7.0 + 14.0 * rng.random()
            c = ln.interpolate(s)
            x, y = c.x + nx * off, c.y + ny * off
            pine = rng.random() < 0.58
            h = float(12 + 7 * rng.random()) if pine else float(10 + 7 * rng.random())
            spot = Point(x, y)
            hit = [placed[k] for k in tomb_tree.query(spot.buffer(1.3))]
            if not any(q.distance(spot) < 1.2 for q in hit) and near_road.distance(spot) > 1.2 and near_town.distance(spot) > 1.2 \
                    and not any(math.hypot(x - o[0], y - o[1]) < 4.0 for o in own[-12:]):
                trees.append(dict(x=x, y=y, species='pine' if pine else 'cypress', height_m=round(h, 1), r=3.0))
                own.append((x, y))
            s += (18.0 if not pine else 28.0) + 50.0 * rng.random() ** 2

    # the no-overlap rule over all of it: tombs against each other, the town and the road; trees in none of them
    bad = []
    for i, a in enumerate(placed):
        for b in placed[i + 1:]:
            if no.overlap_area(a, b) > 0:
                bad.append('tomb/tomb')
        if no.overlap_area(a, town) > 0 or a.intersects(road_d):
            bad.append('tomb/town or road')
    for t in trees:
        if any(q.contains(Point(t['x'], t['y'])) for q in placed):
            bad.append('tree in a tomb')
    if bad:
        raise SystemExit(f'appia: no-overlap: {bad[:6]}')
    return dict(line=ln, street=road_d, carriage=carriage_d, sidewalk=sidewalk, kerb=kerb, tombs=tombs, width=width, trees=trees, road=road)
