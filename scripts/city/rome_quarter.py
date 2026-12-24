#!/usr/bin/env python3
"""
The crowded streets round the Circus Maximus, about AD 210: the lanes the rows of insulae stand along (far-roofs.js sows them).

rome_circus.py adds features() to its own (so: rome_lanciani_trace.py, then build_plan.py rome). plan.json gets `quarter`: {area, lanes};
the lanes are drawn in the ground with plan.json `roads`. Which are Lanciani's and which ours: docs/city-plans.md, "The streets round the
Circus". His are held as pixels of public/map-cities/rome/reference.webp. Ours run by rule: long lanes along the slope, some 40 m
apart, bending to and fro, and short ones between two of them that never run straight on over the next (the hills' streets on the
Severan marble plan are like that; no fragment of it is copied here).
"""
import json
import math
import os

import numpy as np
from shapely.geometry import LineString, Polygon, shape
from shapely.ops import unary_union

# Lanciani's, sheet 29: his two lines of paving with the shops along them
TUSCUS = [(238, 1190), (180, 1310), (110, 1440), (20, 1590), (-90, 1700), (-170, 1790)]     # (beyond px x 0, off the sheet, the line is ours)
VICTORIAE = [(292, 1428), (255, 1462), (200, 1514), (130, 1563), (20, 1642)]
STEP, SEED = 40.0, 210


def _wander(rng, amp):
    ph = rng.uniform(0, 2 * math.pi, 3)
    return lambda s: amp * (0.6 * math.sin(s / 41 + ph[0]) + 0.3 * math.sin(s / 17 + ph[1]) + 0.5 * math.sin(s / 97 + ph[2]))


def lanes_in(area, o, bearing, fixed, rng, free):
    """Lanes over an area (metres): the long ones along `bearing` from o, the short ones between two of them. free: where a lane may run."""
    t = math.radians(bearing)
    ua, ub = np.array([math.sin(t), math.cos(t)]), np.array([math.cos(t), -math.sin(t)])
    q = np.array(area.exterior.coords) - o
    a0, a1, b0, b1 = (q @ ua).min(), (q @ ua).max(), (q @ ub).min(), (q @ ub).max()
    at = lambda a, b: tuple(np.array(o) + ua * a + ub * b)  # noqa: E731
    out, rows = [], []
    b = b0 - STEP / 2
    while b < b1 + STEP:
        w, lean = _wander(rng, 7.0), rng.uniform(-0.03, 0.03)
        rows.append(lambda a, b=b, w=w, lean=lean, m=(a0 + a1) / 2: b + w(a) + lean * (a - m))
        b += STEP * rng.uniform(0.92, 1.12)
    for r in rows:
        out.append((LineString([at(a, r(a)) for a in np.arange(a0 - 10, a1 + 20, 9.0)]), 4.6))
    ways, a = [], a0 + rng.uniform(30, 90)
    while a < a1:      # now and then a broader street right through, down the slope: what one sees of a town from over it
        w, lean = _wander(rng, 9.0), rng.uniform(-0.12, 0.12)
        ways.append(lambda b, a=a, w=w, lean=lean: a + w(b) + lean * (b - b0))
        a += rng.uniform(105, 165)
    for f in ways:
        out.append((LineString([at(f(b), b) for b in np.arange(b0 - 10, b1 + 20, 9.0)]), 8.0))
    for lo, hi in zip(rows, rows[1:]):
        a = a0 + rng.uniform(5, 70)
        while a < a1:
            if any(abs(a - f(lo(a))) < 26 for f in ways):
                a += 20
                continue
            skew, bend = rng.uniform(-9, 9), rng.uniform(-3, 3)
            out.append((LineString([at(a + skew * k + bend * math.sin(math.pi * k), lo(a) * (1 - k) + hi(a + skew) * k) for k in (0, 0.25, 0.5, 0.75, 1)]), 3.4))
            a += rng.uniform(46, 92)
    keep = []
    near = unary_union([f.buffer(19) for f in fixed]) if fixed else None
    for ln, w in out:
        g = ln.intersection(free)
        if near is not None:
            g = g.difference(near)
        for p in getattr(g, 'geoms', [g]):
            if p.geom_type == 'LineString' and p.length > 22:
                keep.append((p.simplify(0.4), w))
    return keep


def features(ll, back, to_m, taken, cpx):
    """taken: the ground no lane crosses (metres); cpx: the Circus's frame -> pixel."""
    M = lambda p: to_m(ll(*p))  # noqa: E731
    C = lambda *ab: Polygon([M(cpx(*p)) for p in ab]).buffer(0)  # noqa: E731
    here = os.path.dirname(os.path.abspath(__file__))
    water = json.load(open(os.path.join(here, '..', '..', 'public', 'map-cities', 'rome', 'water.geojson')))
    wet = []
    for f in water['features']:
        g = shape(f['geometry'])
        polys = [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']
        wet += [Polygon([to_m(c[:2]) for c in p.exterior.coords]).buffer(0) for p in polys]
    taken = unary_union([taken.buffer(4)] + [w.buffer(16) for w in wet])
    circus = np.array(M(cpx(0, 0)))
    fixed = [LineString([M(p) for p in TUSCUS]), LineString([M(p) for p in VICTORIAE])]
    parts = [
        # the Aventine's side: along the Circus, down to the river's bank and on round the curve
        (C((-700, 88), (-700, 330), (170, 330), (170, 0), (0, 0), (0, 88)), circus, 128.2),
        # the Velabrum, between the Palatine, the Forum, the Capitol and the cattle market: along the Vicus Tuscus
        (Polygon([M(p) for p in ((330, 1330), (190, 1180), (-60, 960), (-200, 1000), (-200, 1130), (-420, 1290), (-420, 1760), (-250, 1960), (60, 2140), (330, 1800))]).buffer(0), np.array(M((110, 1440))), 217.0),
        # the valley by the Porta Capena and the foot of the Caelian
        # the foot and the north top of the Capitol, over the Tabularium (an insula of five floors still stands at its foot: Santa Rita, second century)
        (Polygon([to_m(p) for p in ((12.4803, 41.8931), (12.4822, 41.8926), (12.4850, 41.8926), (12.4856, 41.8936), (12.4848, 41.8948), (12.4838, 41.8972), (12.4816, 41.8978), (12.4798, 41.8960))]).buffer(0), np.array(to_m((12.4825, 41.8945))), 339.0),
        (C((78, -330), (78, 60), (170, 60), (170, 330), (430, 330), (430, -330)), circus + 1.0, 158.0),
    ]
    rng = np.random.default_rng(SEED)
    out, areas, lanes = [], [], []
    for area, o, bearing in parts:
        for g in areas:
            area = area.difference(g.buffer(1))
        area = area.difference(taken).buffer(-1).buffer(1)
        for piece in sorted(getattr(area, 'geoms', [area]), key=lambda p: -p.area):
            if piece.area > 1500:
                areas.append(piece)
                lanes += [(ln, w, 'conjectural') for ln, w in lanes_in(piece, o, bearing, fixed, rng, piece)]
    for g in areas:
        out.append(dict(type='Feature', properties=dict(kind='quarter', name='The crowded streets round the Circus Maximus'), geometry=back(g)))
    for name, pts in (('Vicus Tuscus', TUSCUS), ('Clivus Victoriae', VICTORIAE)):
        out.append(dict(type='Feature', properties=dict(kind='road', quarter=True, name=name, width_m=6.0, trace='line'), geometry=dict(type='LineString', coordinates=[ll(*p)[:2] for p in pts])))
    for ln, w, trace in lanes:
        out.append(dict(type='Feature', properties=dict(kind='road', quarter=True, width_m=w, trace=trace, conjectural=True), geometry=back(ln)))
    return out
