"""
No building inside another (Bart 12-22: "can we create rules in our script that we can't have buildings inside of each
other?"). The one rule every source of buildings follows, in Python for build_plan.py; the same rule for what the map
builds at run time is resources/js/timemap/city/no-overlap.js (same names, same numbers).

- A footprint is a building's outline on the ground (walls, not roof), in metres.
- Two footprints overlap when one reaches more than TOL (5 cm) into the other: houses that share a party wall touch,
  they do not overlap. Containment is the worst overlap.
- Roofs are tested apart: a roof may stand out over a party wall by PARTY_OVER (0.25 m) and over a free wall by its
  overhang, never further into a neighbour (citygen.find_tight already takes the overhang off where it would).
- Who gives way is fixed: PRIORITY, the first wins. A candidate that overlaps something already placed is cut back to
  its largest part clear of it, or dropped when that part is too small; the others are never touched, so their ids and
  shapes stay as they were.
"""
from shapely.geometry import Point, Polygon
from shapely.geometry.polygon import orient
from shapely.strtree import STRtree

TOL = 0.05              # metres one footprint may reach into another (a shared party wall, rounding)
PARTY_OVER = 0.25       # a roof over a party wall (house-kit.js PARTY_OVER)
OVERHANG = 0.45         # a roof over a free wall (house-kit.js OVERHANG)
AREA_EPS = 1e-3         # m2: less than this in common is no overlap
MIN_KEEP = 12.0         # m2: a cut-back house smaller than this is dropped
PRIORITY = ('landmark', 'hall', 'lot', 'court', 'back', 'far', 'tree')


def rank(source):
    return PRIORITY.index(source)


def footprint(ring):
    """A valid polygon from a ring of [x, y] points."""
    g = Polygon(ring)
    return g if g.is_valid else g.buffer(0)


def intersection_area(a, b):
    return a.intersection(b).area


def overlap_area(a, b, tol=TOL):
    """How much of b lies deeper than tol inside a (0 for neighbours that only share a wall)."""
    inner = a.buffer(-tol, join_style=2)
    return 0.0 if inner.is_empty else inner.intersection(b).area


def contains(a, b, tol=TOL):
    """a holds all of b (but for tol)."""
    return a.buffer(tol, join_style=2).contains(b)


class Index:
    """Footprints already placed, each with its source and id, and a spatial index over them."""

    def __init__(self):
        self.items = []           # (source, id, polygon, meta)
        self._tree = None

    def add(self, source, id_, poly, **meta):
        self.items.append((source, id_, poly, meta))
        self._tree = None

    def tree(self):
        if self._tree is None:
            self._tree = STRtree([it[2] for it in self.items]) if self.items else None
        return self._tree

    def near(self, poly, pad=0.0):
        t = self.tree()
        if t is None:
            return []
        return [self.items[k] for k in t.query(poly.buffer(pad) if pad else poly)]

    def hits(self, poly, tol=TOL, skip=None, test=None):
        """Every placed footprint `poly` overlaps by more than tol: [(source, id, area)]."""
        out = []
        for src, id_, g, meta in self.near(poly):
            if skip is not None and id_ == skip:
                continue
            if test is not None and not test(src, id_, meta):
                continue
            a = max(overlap_area(g, poly, tol), overlap_area(poly, g, tol))
            if a > AREA_EPS:
                out.append((src, id_, a))
        return out

    def overlaps(self, poly, tol=TOL, **kw):
        return bool(self.hits(poly, tol, **kw))

    def at(self, x, y, test=None):
        """The footprints a point stands in."""
        p = Point(x, y)
        return [(s, i) for s, i, g, m in self.near(p) if g.contains(p) and (test is None or test(s, i, m))]


def give_way(index, source, id_, poly, tol=TOL, min_keep=MIN_KEEP):
    """Place a candidate: cut back to its largest part clear of every footprint placed before it, or None to drop it.
    Returns (polygon or None, changed)."""
    hits = [h for h in index.near(poly) if max(overlap_area(h[2], poly, tol), overlap_area(poly, h[2], tol)) > AREA_EPS]
    if not hits:
        return poly, False
    g = poly
    for _, _, h, _ in hits:
        g = g.difference(h)
    parts = [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and not q.is_empty]
    if not parts:
        return None, True
    q = max(parts, key=lambda q: q.area)
    # a strip under 2 m thick left along what it gave way to is no house (as citygen.late_courts)
    op = q.buffer(-1.0, join_style=2).buffer(1.0, join_style=2).intersection(q)
    ops = [r for r in getattr(op, 'geoms', [op]) if r.geom_type == 'Polygon' and not r.is_empty]
    if ops:
        q = max(ops, key=lambda r: r.area)
    q = orient(q.simplify(0.02), 1.0)
    if q.area < min_keep:
        return None, True
    return q, True


def lot_source(lot):
    if lot.get('back'):
        return 'back'
    if str(lot.get('id', '')).startswith('C'):
        return 'court'
    return 'lot'


def enforce(lots, landmarks, tol=TOL):
    """The rule over a plan: landmarks, then halls (landmarks with build: 'hall'), then the lots in PRIORITY order (in
    list order within a class). A lot that overlaps anything before it is cut back, or dropped when too little is
    left; nothing else moves. landmarks: [(polygon, props)]. Returns (index, report) where report lists
    (source, id, 'cut'|'dropped', [(other source, other id, area)])."""
    index = Index()
    report = []
    for poly, pr in landmarks:
        src = 'hall' if pr.get('build') == 'hall' else 'landmark'
        index.add(src, pr.get('name', ''), poly)
    # halls may stand on a landmark's platform or in its precinct (drawn so); a landmark only keeps the houses out
    order = sorted(range(len(lots)), key=lambda k: (rank(lot_source(lots[k])), k))
    drop = set()
    for k in order:
        lot = lots[k]
        src = lot_source(lot)
        g = footprint(lot['ring'])
        hits = index.hits(g, tol)
        if hits:
            q, _ = give_way(index, src, lot['id'], g, tol)
            if q is None:
                drop.add(k)
                report.append((src, lot['id'], 'dropped', hits))
                continue
            lot['ring'] = [(round(x, 3), round(y, 3)) for x, y in list(q.exterior.coords)[:-1]]
            lot.pop('jog', None)
            g = q
            report.append((src, lot['id'], 'cut', hits))
        index.add(src, lot['id'], g, court=bool(lot.get('court')))
    if drop:
        lots[:] = [l for k, l in enumerate(lots) if k not in drop]
        # the index's lots are in place order: rebuild it so its items match the plan's lots again
        kept = {l['id'] for l in lots}
        index.items = [it for it in index.items if it[0] in ('landmark', 'hall') or it[1] in kept]
        index._tree = None
    return index, report


def enclosures(landmarks, open_ground):
    """The landmarks that are walled grounds rather than buildings (a precinct, a terrace, a platform, an arena): a hall
    stands in them, or a square or garden fills a fifth of them. Trees may stand in them."""
    halls = [p for p, pr in landmarks if pr.get('build') == 'hall']
    out = set()
    for p, pr in landmarks:
        if pr.get('build') == 'hall':
            continue
        if any(p.buffer(0.5).contains(h.representative_point()) for h in halls) or \
                (not open_ground.is_empty and p.intersection(open_ground).area > 0.2 * p.area):
            out.add(pr.get('name', ''))
    return out


def tree_blocked(index, x, y, r=0.6, open_names=()):
    """A tree's trunk (r metres round) stands in a building: a lot (not in the open court of a court house), a hall, a
    landmark that is not a walled ground (open_names)."""
    p = Point(x, y).buffer(r, 8)
    for src, id_, g, meta in index.near(p):
        if src == 'landmark' and id_ in open_names:
            continue
        if src in ('lot', 'court', 'back') and meta.get('court') and g.buffer(-1.5).contains(Point(x, y)):
            continue
        if g.intersection(p).area > 0.05 * p.area:
            return (src, id_)
    return None


def check(lots, landmarks, tol=TOL):
    """Every pair of footprints that overlaps, by source pair: [(source a, id a, source b, id b, area)]. Halls on their
    landmark's platform or in its precinct are drawn so and not counted."""
    index = Index()
    for poly, pr in landmarks:
        index.add('hall' if pr.get('build') == 'hall' else 'landmark', pr.get('name', ''), poly)
    for lot in lots:
        index.add(lot_source(lot), lot['id'], footprint(lot['ring']))
    out = []
    items = index.items
    tree = index.tree()
    for i, (s, id_, g, _) in enumerate(items):
        for j in tree.query(g):
            if j <= i:
                continue
            s2, id2, g2, _ = items[j]
            if 'landmark' in (s, s2) and {s, s2} <= {'landmark', 'hall'}:
                continue
            a = max(overlap_area(g, g2, tol), overlap_area(g2, g, tol))
            if a > AREA_EPS:
                out.append((s, id_, s2, id2, round(a, 3)))
    return out
