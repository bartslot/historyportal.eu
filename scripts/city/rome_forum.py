#!/usr/bin/env python3
"""
The Forum Romanum, the imperial fora and the great temple on the Capitoline, about AD 210.

rome_circus.py adds monuments() to its palaces (plan-src.geojson, then plan.json `palaces`, marked part: 'fora'), so
rome_lanciani_trace.py and build_plan.py rome make them. Every figure, its source and how sure it is: docs/city-plans.md,
"The Forum, the imperial fora and the Capitoline".

Positions are pixels of public/map-cities/rome/reference.webp (Lanciani), with today's ruins (Overture buildings, release
2026-12-16.0, OpenStreetMap) laid over it; where a ruin stands, its outline there is followed. Each building has its own frame: a
metres along its bearing (a temple's front is at the far end), b metres to the right of it. The imperial fora share one direction.
Left out, because they came later: the Basilica of Maxentius and the temple of "Romulus" (about 307-312), the column of Phocas (608),
the seven honorary columns and the five-column monument on the rostra (about 303), the base of Constantius.
"""
import functools
import io
import math
import os

import numpy as np
from shapely.geometry import Point, Polygon, box as sbox
from shapely.affinity import rotate
from shapely.ops import unary_union

from rome_circus import (DARK, GREEN, MARBLE, PALE, PAVED, PLASTER, BRICK, STONE, TILE, TILE2, WATER, at, box, flat, frame, porch, win)

BRONZE, GILT = '#a98a52', '#e6bb62'
FORA_O, FORA_B = (71.0, 193.0), 139.2        # Trajan's column (OpenStreetMap); the axis of all the imperial fora, off the columns that stand


# ── parts ──────────────────────────────────────────────────────────────────────────────────────────────────────────
def lean(a0, a1, b0, b1, y, rise, high, rc=TILE, c=PLASTER):
    """A sloping roof over a rectangle, its high side towards 'a+', 'a-', 'b+' or 'b-'."""
    turn = {'b+': 0, 'b-': 180, 'a+': -90, 'a-': 90}[high]
    la, lb = (abs(a1 - a0), abs(b1 - b0)) if high[0] == 'b' else (abs(b1 - b0), abs(a1 - a0))
    return dict(t='box', a=round((a0 + a1) / 2, 2), b=round((b0 + b1) / 2, 2), la=round(la, 2), lb=round(lb, 2), turn=turn, y0=y, y1=y + 0.4, c=c, roof='lean', rise=rise, rc=rc, over=0.3, marks=False, noCorner=True)


def cols(a0, b0, a1, b1, y0, h, n, r, **k):
    return dict(t='cols', a0=round(a0, 2), b0=round(b0, 2), a1=round(a1, 2), b1=round(b1, 2), y0=y0, y1=round(y0 + h, 2), n=n, r=round(r, 2), c=MARBLE, **k)


def temple(a0, a1, w, podium, col, cella_to, n_front, n_side=0, b=0.0, rows=2, rc=TILE, rise=None, stairs=None, cella=1.0):
    """A temple from its back a0 to its front a1: podium, cella, columns (n_side: along the flanks too), gable, stairs."""
    h, r = podium + col, col / 19.5
    hw, e = w / 2, 1.5 * r + 0.3
    ch = hw - (e + 2.4 * r + 1.2 if n_side else e) * cella
    ps = [box(a0, a1, b - hw, b + hw, 0, podium, MARBLE),
          box(a0 + (1.0 if not n_side else 0.6), cella_to, b - ch, b + ch, podium, h, MARBLE, pilasters=dict(step=col * 0.3, w=r * 2, d=0.3), hole=None),
          box(a0, a1, b - hw + 0.4, b + hw - 0.4, h, round(h + col * 0.14, 2), MARBLE, roof='gable', rise=rise or round(w * 0.2, 2), rc=rc, gc=MARBLE, over=0.6, marks=False)]
    step = (a1 - e - cella_to) / max(rows, 1)
    for k in range(rows):
        ps.append(cols(a1 - e - k * step, b - hw + e, a1 - e - k * step, b + hw - e, podium, col, n_front if k == 0 else max(2, n_front // 2 if not n_side else n_front // 2), r))
    if n_side:
        for s in (-1, 1):
            ps.append(cols(a1 - e - (a1 - a0) / n_side, b + s * (hw - e), a0 + e, b + s * (hw - e), podium, col, n_side - 1, r))
    # the door of the cella, on its front
    ps.append(box(cella_to, cella_to + 0.15, b - col * 0.13, b + col * 0.13, podium, podium + col * 0.55, DARK, marks=False, noCorner=True))
    la = stairs or podium * 1.5
    ps.append(dict(t='stairs', a=round(a1 + la / 2, 2), b=b, la=round(la, 2), lb=round(w * 0.84, 2), y0=podium, y1=0, n=8, c=MARBLE))
    return ps


def ring(ca, cb, r0, r1, t0, t1, n, y0, y1, c, **k):
    """A curved wall or range in n straight pieces, from angle t0 to t1 (degrees, from a towards b)."""
    out = []
    for i in range(n):
        u, v = math.radians(t0 + (t1 - t0) * i / n), math.radians(t0 + (t1 - t0) * (i + 1) / n)
        p = [(r0, u), (r0, v), (r1, v), (r1, u)]
        out.append(dict(t='poly', pts=[[round(ca + r * math.cos(t), 2), round(cb + r * math.sin(t), 2)] for r, t in p], y0=y0, y1=y1, c=c, **k))
    return out


def stoa(a0, b0, a1, b1, depth, y0, h, n, side, attic=0.0, wall=None):
    """A colonnade with its lean-to roof, a wall at its back, and (attic) a high parapet over the columns that hides the roof."""
    ps = porch(a0, b0, a1, b1, depth, y0, h, n, side, r=h / 19)
    L = math.hypot(a1 - a0, b1 - b0)
    ua, ub = (a1 - a0) / L, (b1 - b0) / L
    turn = round(math.degrees(math.atan2(ub, ua)), 2)
    off = lambda d: (round((a0 + a1) / 2 - ub * side * d, 2), round((b0 + b1) / 2 + ua * side * d, 2))  # noqa: E731
    if wall is not None:
        a, b = off(depth + 0.7)
        ps.append(dict(t='box', a=a, b=b, la=round(L + 1, 2), lb=1.4, turn=turn, y0=0, y1=wall, c=STONE))
    if attic:
        a, b = off(0)
        ps.append(dict(t='box', a=a, b=b, la=round(L + 1, 2), lb=1.2, turn=turn, y0=round(y0 + h, 2), y1=round(y0 + h + attic, 2), c=MARBLE, noCorner=True,
                       win=win(1.5, attic * 0.42, 4.6, round(y0 + h + attic * 0.34, 2), 'round')))
    return ps


def basilica(L, W, nave_l, nave_w, base, h1, h2, top, rise, step, rc=TILE, bay=None):
    """A basilica about 0, 0: two storeys of arches round it, the roofs of the aisles, the nave with its windows over them."""
    hl, hw, nl, nw = L / 2, W / 2, nave_l / 2, nave_w / 2
    w = bay or step * 0.6
    ps = [box(-hl - 1.2, hl + 1.2, -hw - 1.2, hw + 1.2, 0, base, PALE, marks=False),
          box(-hl, hl, -hw, hw, base, h2, MARBLE, win=[win(w, (h1 - base) * 0.78, step, base + 0.02, edge=0.8), win(w, (h2 - h1) * 0.72, step, h1 + 0.9, edge=0.8)]),
          box(-hl - 0.35, hl + 0.35, -hw - 0.35, hw + 0.35, h1 - 0.5, h1 + 0.1, MARBLE, marks=False, noCorner=True),
          lean(-hl, hl, -hw, -nw, h2, rise, 'b+', rc), lean(-hl, hl, nw, hw, h2, rise, 'b-', rc),
          lean(-hl, -nl, -nw, nw, h2, rise, 'a+', rc), lean(nl, hl, -nw, nw, h2, rise, 'a-', rc),
          box(-nl, nl, -nw, nw, h2, top, PLASTER, roof='gable', rise=round(nave_w * 0.24, 2), rc=rc, win=win(step * 0.42, (top - h2 - rise) * 0.62, step, round(h2 + rise + 0.5, 2)))]
    return ps


def arch3(W, d, h, ph, mid, side, wm, attic=True):
    """A triumphal arch across b, three ways through along a, with four columns on each face. mid, side: (width, springing)."""
    ps = []
    for b0, b1, (w, hs) in ((-W / 2, -wm / 2, side), (-wm / 2, wm / 2, mid), (wm / 2, W / 2, side)):
        ps.append(dict(t='arch', a0=0, b0=b0, a1=0, b1=b1, y1=ph, w=w, hs=hs, d=d, c=MARBLE))
    ps += [box(-d / 2 - 0.4, d / 2 + 0.4, -W / 2 - 0.4, W / 2 + 0.4, ph, ph + 0.9, MARBLE, marks=False), box(-d / 2 + 0.2, d / 2 - 0.2, -W / 2 + 0.2, W / 2 - 0.2, ph + 0.9, h, MARBLE),
           box(-d / 2 - 0.2, d / 2 + 0.2, -W / 2 - 0.2, W / 2 + 0.2, h - 0.5, h, MARBLE, marks=False)]
    for e in (-1, 1):
        for b in (-W / 2 + 0.7, -wm / 2, wm / 2, W / 2 - 0.7):
            a = e * (d / 2 + 0.7)
            ps += [box(a - 0.75, a + 0.75, b - 0.75, b + 0.75, 0, ph * 0.2, MARBLE, marks=False), dict(t='cyl', a=a, b=b, r=0.55, r1=0.48, n=8, y0=ph * 0.2, y1=ph - 0.8, c=MARBLE), box(a - 0.8, a + 0.8, b - 0.8, b + 0.8, ph - 0.8, ph + 0.9, MARBLE, marks=False)]
        if attic:
            ps.append(box(e * (d / 2 - 0.26) - 0.06, e * (d / 2 - 0.26) + 0.06, -W * 0.36, W * 0.36, ph + 1.8, h - 1.1, '#f1e4c8', marks=False))
    return ps


def chariot(a, b, y, s=1.0, team=4, c=BRONZE):
    """Horses abreast and a chariot behind them, looking along a."""
    ps = [box(a - 2.6 * s, a - 1.0 * s, b - 0.9 * s, b + 0.9 * s, y + 0.5 * s, y + 1.7 * s, c, marks=False), box(a - 2.0 * s, a - 1.4 * s, b - 0.35 * s, b + 0.35 * s, y + 1.7 * s, y + 3.6 * s, c, marks=False)]
    for i in range(team):
        z = b + (i - (team - 1) / 2) * 1.25 * s
        ps += [box(a - 0.6 * s, a + 1.6 * s, z - 0.35 * s, z + 0.35 * s, y + 1.2 * s, y + 2.1 * s, c, marks=False), box(a + 1.4 * s, a + 2.2 * s, z - 0.22 * s, z + 0.22 * s, y + 1.9 * s, y + 3.2 * s, c, marks=False),
               box(a - 0.5 * s, a - 0.2 * s, z - 0.25 * s, z + 0.25 * s, y, y + 1.3 * s, c, marks=False), box(a + 1.2 * s, a + 1.5 * s, z - 0.25 * s, z + 0.25 * s, y, y + 1.3 * s, c, marks=False)]
    return ps


def rider(a, b, base, s=1.0, c=GILT):
    """An emperor on his horse on a stone base, looking along a."""
    B = lambda x0, x1, z, y0, y1: box(a + x0 * s, a + x1 * s, b - z * s, b + z * s, round(base + y0 * s, 2), round(base + y1 * s, 2), c, marks=False, noCorner=True)  # noqa: E731
    R = lambda x, r, r1, y0, y1, t='cyl', **k: dict(t=t, a=round(a + x * s, 2), b=b, r=round(r * s, 2), n=8, y0=round(base + y0 * s, 2), c=c, **(dict(r1=round(r1 * s, 2), y1=round(base + y1 * s, 2)) if t == 'cyl' else dict(h=round((y1 - y0) * s, 2), m=3, ribs=0.1)))  # noqa: E731
    legs = [box(a + x * s, a + (x + 0.24) * s, b + z * s - 0.13 * s, b + z * s + 0.13 * s, base, round(base + 1.5 * s, 2), c, marks=False, noCorner=True) for x in (-1.3, 0.8) for z in (-0.28, 0.28)]
    return [box(a - 2.6 * s, a + 2.6 * s, b - 1.4 * s, b + 1.4 * s, 0, base, MARBLE), *legs, B(-1.3, 1.05, 0.4, 1.4, 2.2), R(-0.95, 0.5, 0.42, 1.5, 2.25), R(0.85, 0.5, 0.34, 1.45, 2.4),
            B(0.95, 1.45, 0.2, 2.2, 2.9), B(1.2, 1.65, 0.17, 2.7, 3.4), B(1.5, 2.15, 0.15, 2.95, 3.3), B(-1.65, -1.4, 0.09, 1.1, 2.1),   # neck, head, tail
            B(-0.35, 0.05, 0.5, 1.5, 2.45), R(-0.15, 0.3, 0.36, 2.3, 3.45), R(-0.15, 0.2, 0, 3.5, 4.0, 'dome'), box(a, a + 0.8 * s, b + 0.3 * s, b + 0.44 * s, round(base + 3.05 * s, 2), round(base + 3.2 * s, 2), c, marks=False, noCorner=True)]


# ── the ground ─────────────────────────────────────────────────────────────────────────────────────────────────────
@functools.lru_cache(None)
def _archive():
    from pmtiles.reader import MmapSource, Reader
    return Reader(MmapSource(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'map-cities', 'rome', 'terrain.pmtiles'), 'rb')))


@functools.lru_cache(None)
def _tile(x, y, z=14):
    from PIL import Image
    a = np.asarray(Image.open(io.BytesIO(_archive().get(z, x, y))).convert('RGB')).astype(float)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def ground(lng, lat, z=14):
    """Metres of the map's ground at a point (today's: a wide hollow of the ancient level is not in it)."""
    x, y = (lng + 180) / 360 * 2 ** z, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** z
    a = _tile(int(x), int(y))
    return float(a[int(y % 1 * a.shape[0]), int(x % 1 * a.shape[1])])


def footprint(parts, grow=0.4):
    """The outline round a list of parts, in the frame's metres."""
    gs = []
    for p in parts:
        t = p['t']
        if t in ('box', 'stairs'):
            gs.append(rotate(sbox(p['a'] - p['la'] / 2, p['b'] - p['lb'] / 2, p['a'] + p['la'] / 2, p['b'] + p['lb'] / 2), p.get('turn', 0), origin='center'))
        elif t == 'poly':
            gs.append(Polygon(p['pts']).buffer(0))
        elif t in ('cyl', 'dome', 'cone') and 'half' not in p:
            gs.append(Point(p['a'], p['b']).buffer(p['r'], 4))
    g = unary_union([x.buffer(0.35, join_style=2) for x in gs]).buffer(grow - 0.35, join_style=2)
    if g.geom_type != 'Polygon':
        g = max(g.buffer(3, join_style=2).buffer(-3, join_style=2).geoms, key=lambda q: q.area) if g.buffer(3, join_style=2).buffer(-3, join_style=2).geom_type != 'Polygon' else g.buffer(3, join_style=2).buffer(-3, join_style=2)
    return [tuple(round(v, 2) for v in q) for q in list(Polygon(g.exterior).simplify(0.4).exterior.coords)[:-1]]


# ── the buildings ──────────────────────────────────────────────────────────────────────────────────────────────────
def monuments(ll):
    """[(name, frame origin (px), bearing, stand (a, b), outline [(a, b)], parts, height)], as rome_circus.palaces(). ll: pixel -> lng/lat.

    height: how high a building counts for its shadow on the plan (a forum: its porticoes, not its temple). q (add): which of the heights under a building its floor lies at, 0 the lowest, 1 the highest; court: (a0, a1, b0, b1) of its open square."""
    out = []

    def add(name, o, bearing, parts, height, q=0.6, outline=None, court=None):
        line = outline or footprint(parts)
        g = Polygon(line)
        x0, y0, x1, y1 = g.bounds
        step = max(2.0, min(x1 - x0, y1 - y0) / 9)
        spots = [(a, b) for a in np.arange(x0 + step / 2, x1, step) for b in np.arange(y0 + step / 2, y1, step) if g.contains(Point(a, b))]
        if court:   # an open square: its floor lies over nearly all the ground in it, or today's slope would come up through the paving
            spots, q = [(a, b) for a in np.arange(court[0], court[1], 3) for b in np.arange(court[2], court[3], 3)], 0.94
        spots.sort(key=lambda p: ground(*ll(*at(o, bearing, *p))[:2]))
        stand = tuple(round(float(v), 2) for v in spots[min(len(spots) - 1, int(q * len(spots)))])
        out.append(dict(name=name, o=o, bearing=bearing, stand=stand, outline=line, parts=parts, height=height, note=None, part='fora'))

    fpx = lambda a, b: at(FORA_O, FORA_B, a, b)   # noqa: E731  a point of the fora's frame -> pixel
    SW = FORA_B + 90                               # what looks south-west: the temples of Mars and Minerva, the Curia

    # ---- the forum of Trajan ------------------------------------------------------------------------------------------
    # the temple of the deified Trajan and Plotina: whether it stood here is disputed
    add('Temple of the deified Trajan', FORA_O, FORA_B, temple(-72, -29, 40, 4, 17.7, -44, 8, 9, stairs=7), 34, 0.65)
    # the column between the two libraries
    P = [box(-14, 14, -44, 44, 0, 0.6, PALE, marks=False),
         box(-13.5, 13.5, -43.5, -15, 0.6, 14, PLASTER, roof='gableb', rise=4.6, rc=TILE, win=[win(1.8, 3.2, 4.4, 9)]), box(-13.5, 13.5, 15, 43.5, 0.6, 14, PLASTER, roof='gableb', rise=4.6, rc=TILE, win=[win(1.8, 3.2, 4.4, 9)])]
    P += [cols(-12.5, -12.5, 12.5, -12.5, 0.6, 8, 8, 0.45, beam=1.1), cols(-12.5, 12.5, 12.5, 12.5, 0.6, 8, 8, 0.45, beam=1.1)]
    P += [box(-3, 3, -3, 3, 0.6, 6.2, MARBLE), box(-3.4, 3.4, -3.4, 3.4, 5.7, 6.2, MARBLE, marks=False), dict(t='cyl', a=0, b=0, r=2.3, n=12, y0=6.2, y1=7.4, c=MARBLE), dict(t='cyl', a=0, b=0, r=1.85, r1=1.66, n=12, y0=7.4, y1=35.6, c=MARBLE),
          box(-2.5, 2.5, -2.5, 2.5, 35.6, 36.9, MARBLE, marks=False), dict(t='cyl', a=0, b=0, r=1.5, n=10, y0=36.9, y1=38.6, c=MARBLE), box(-0.6, 0.6, -0.75, 0.75, 38.6, 42, GILT, marks=False), box(-0.35, 0.35, -0.35, 0.35, 42, 43, GILT, marks=False)]
    n = 23 * 6
    for i in range(n):   # the band of carved scenes, 23 turns
        t0, t1 = 2 * math.pi * i / 6, 2 * math.pi * (i + 1) / 6
        y0, y1 = 7.6 + 27.6 * i / n, 7.6 + 27.6 * (i + 1) / n
        r = (1.85 - 0.19 * i / n) * 1.13
        P.append(dict(t='rope', a0=round(r * math.cos(t0), 2), b0=round(r * math.sin(t0), 2), y0=round(y0, 2), a1=round(r * math.cos(t1), 2), b1=round(r * math.sin(t1), 2), y1=round(y1, 2)))
    for i in range(6):   # the shaft's sides, drawn: pale on pale it is lost from afar
        t = math.radians(60 * i + 20)
        P.append(dict(t='rope', a0=round(1.87 * math.cos(t), 2), b0=round(1.87 * math.sin(t), 2), y0=7.4, a1=round(1.68 * math.cos(t), 2), b1=round(1.68 * math.sin(t), 2), y1=35.6, cls='side'))
    add('Column and libraries of Trajan', FORA_O, FORA_B, P, 16, court=(-12, 12, -12, 12))

    # the Basilica Ulpia, its long side to the square, an apse at each end
    c = 43.5
    P = basilica(124, 55, 104, 25, 1.0, 11, 18, 29, 4.0, 5.6, rc=GILT)
    P = [dict(p) for p in P]
    for s in (-1, 1):
        P += ring(s * 62, 0, 16, 18, -90 if s > 0 else 90, 90 if s > 0 else 270, 7, 0, 16, PLASTER, win=win(2, 4, 5, 8)) + [dict(t='dome', a=s * 62, b=0, r=17.5, y0=16, h=8, n=16, m=4, half=180 if s > 0 else 0, c=TILE2, ribs=4)]
    # the front to the square (b-): a porch of columns with an attic, and three gates standing out
    P += [cols(-60, -30.4, 60, -30.4, 1.0, 9.6, 23, 0.52, beam=1.5), box(-61, 61, -31.4, -27.4, 12.1, 15.2, MARBLE, win=win(1.6, 1.7, 5.3, 12.8))]
    for x, w in ((-36, 9), (0, 14), (36, 9)):
        P += [cols(x - w / 2, -35, x + w / 2, -35, 1.0, 9.6, 4, 0.55), box(x - w / 2 - 1, x + w / 2 + 1, -36, -31.2, 10.6, 15.8, MARBLE, marks=False), box(x - w / 2 - 1.4, x + w / 2 + 1.4, -36.4, -27.4, 0, 1.0, PALE, marks=False)]
        P += [dict(p) for p in _turn_all(chariot(0, 0, 15.8, 1.1, 4 if x == 0 else 2, GILT), -90, x, -33.4)]
    add('Basilica Ulpia', fpx(c, 0), SW, P, 35, 0.55, outline=None)

    # the square: porticoes with an attic of captive Dacians, a hollow court behind each, the emperor on his horse in the middle
    P = [box(80.8, 176, -59.8, 59.8, 0, 0.6, PAVED, marks=False)]
    for s in (-1, 1):
        P += stoa(82, s * 45.5, 167, s * 45.5, 13.5, 0.6, 10.5, 20, s, attic=4.2)
        # the wall at its back, open where the hollow court lies
        P += [box(81, 106.5, s * 59.2 - 0.7, s * 59.2 + 0.7, 0, 15, STONE), box(151, 176, s * 59.2 - 0.7, s * 59.2 + 0.7, 0, 15, STONE), cols(109, s * 59.4, 148.4, s * 59.4, 0.6, 10.5, 9, 0.5, beam=1.4)]
        P += ring(128.7, s * 60.2, 13.6, 20.6, 0, s * 180, 9, 0.6, 11.5, MARBLE, rc=TILE, marks=False, faces=[0], win=win(2.8, 6.4, 4.2, 1.2)) + ring(128.7, s * 60.2, 20.6, 21.8, 0, s * 180, 9, 0, 14, STONE)
    P += stoa(168, 44, 168, -44, 6.6, 0.6, 10.5, 19, -1, wall=16.5)
    P += [dict(p) for p in _turn_all(arch3(22, 6, 17.5, 11.5, (5, 5.6), (3, 4), 8), 0, 171.5, 0)] + chariot(171.5, 0, 17.5, 1.3, 6, GILT)
    P += _turn_all(rider(0, 0, 4.2, 2.0), 0, 146.4, 0)
    add('Forum of Trajan', FORA_O, FORA_B, P, 14, court=(82, 167, -45, 45))

    # the markets above it: a half circle of shops in steps up the hill, and the great hall on top
    P = ring(128.7, -62.0, 26.5, 36, -4, -176, 13, 0, 12.5, BRICK, noCorner=True, faces=[0], win=[win(2.6, 4.2, 4.2, 0.3, 'rect'), win(1.7, 2.6, 2.9, 7.6)])
    P += ring(128.7, -62.0, 36, 45, -8, -172, 11, 0, 21, BRICK, noCorner=True, faces=[0], rc=TILE, win=[win(2.4, 3.4, 4.2, 13.2, 'rect'), win(1.2, 1.5, 4.2, 18)])
    add('Markets of Trajan', FORA_O, FORA_B, P, 21, 0.35)
    P = [box(-30, 30, -12.5, -5, 0, 11, BRICK, roof='lean', rise=2, rc=TILE, win=[win(2.4, 3.6, 5.2, 0.6, 'rect'), win(1.6, 2.2, 5.2, 6.4)]), box(-30, 30, 5, 12.5, 0, 11, BRICK, win=[win(2.4, 3.6, 5.2, 0.6, 'rect'), win(1.6, 2.2, 5.2, 6.4)]), lean(-30, 30, 5, 12.5, 11, 1.8, 'b-'),
         box(-18, 18, -5, 5, 0, 16, BRICK, roof='gable', rise=3, rc=TILE2, win=win(3, 2.6, 6, 12.6))]
    add('Great hall of the Markets', (447, 231), 146.9, P, 19, 0.6)

    # ---- the forum of Caesar ------------------------------------------------------------------------------------------
    P = [box(204, 312.5, 67, 119, 0, 0.5, PAVED, marks=False)] + temple(210, 250, 24.5, 5.2, 12.5, 233, 8, 8, b=92.4, stairs=9)
    P += stoa(205, 77, 311, 77, 9, 0.5, 7.8, 24, -1, wall=12) + stoa(205, 108.5, 311, 108.5, 9.5, 0.5, 7.8, 24, 1) + stoa(302.5, 107, 302.5, 78.5, 9, 0.5, 7.8, 8, -1)
    P += [box(205, 284, 119.2, 128, 0, 13, PLASTER, roof='lean', rise=2.4, rc=TILE2, win=[win(3, 4.2, 5.2, 0.6, 'rect'), win(1.6, 2.4, 5.2, 7)])] + _turn_all(rider(0, 0, 2.6, 1.3, BRONZE), 0, 279, 92.4)
    add('Forum of Caesar', FORA_O, FORA_B, P, 11, court=(212, 302, 77, 108))
    P = [box(140, 200, 89, 109, 0, 9.5, BRICK, win=[win(3.2, 6, 4.8, 0.3)]), lean(140, 200, 89, 99, 9.5, 2.6, 'b+'), lean(140, 200, 99, 109, 9.5, 2.6, 'b-')]
    add('Portico of pillars (Basilica Argentaria)', FORA_O, FORA_B, P, 12, 0.6)

    # ---- the forum of Augustus ----------------------------------------------------------------------------------------
    o = fpx(268, -72)
    P = [box(6, 131, -44, 44, 0, 0.6, PAVED, marks=False)] + temple(6, 44, 38, 3.8, 17.8, 27, 8, 8, stairs=8, rows=3) + ring(9, 0, 0.1, 9, 100, 260, 4, 3.8, 18, MARBLE, marks=False)
    P += [dict(t='poly', pts=[[-8.4, 47], [2.6, -45], [5.4, -45], [-5.6, 47]], y0=0, y1=33, c=STONE, bands=dict(step=11, h=0.7, c=MARBLE))]
    for s in (-1, 1):
        P += ring(27, s * 41, 19.5, 21.5, 0 if s > 0 else -180, 180 if s > 0 else 0, 9, 0, 21, STONE, faces=[0], win=[win(2.4, 4, 4.6, 2.4), win(2.4, 4, 4.6, 12)])
        P += stoa(44, s * 32, 130, s * 32, 11.5, 0.6, 9.5, 22, s, attic=5.2) + [cols(8, s * 40, 44, s * 40, 0.6, 9.5, 8, 0.5, beam=1.4)]
        P += [box(47, 131, s * 44.2 - 0.6, s * 44.2 + 0.6, 0, 17, STONE)]
    P += [box(130, 131.2, -44, 44, 0, 12, STONE, win=win(4, 6.5, 12, 0.6))] + _turn_all(chariot(0, 0, 2.6, 1.3, 4, GILT), 0, 90, 0) + [box(86.5, 93, -3.4, 3.4, 0.6, 2.6, MARBLE)]
    add('Forum of Augustus', o, SW, P, 17, court=(44, 130, -32, 32))

    # ---- the forum of Nerva -------------------------------------------------------------------------------------------
    o = fpx(337.6, -36)
    P = [box(16, 134, -19.6, 19.6, 0, 0.5, PAVED, marks=False)] + temple(2, 27, 17, 3.4, 10.6, 14, 6, 0, b=-3.2, stairs=6)
    for s in (-1, 1):
        P += [box(16, 134, s * 19.6 - 0.8, s * 19.6 + 0.8, 0, 16.4, STONE), cols(35, s * 17.4, 132, s * 17.4, 0.5, 9.6, 19, 0.52), box(34, 133, s * 18.2 - 1.3, s * 18.2 + 1.3, 10.1, 11.6, MARBLE, marks=False), box(34, 133, s * 18.6 - 0.6, s * 18.6 + 0.6, 11.6, 16, MARBLE, win=win(1.7, 2.4, 5.2, 12.4, 'rect'))]
    P += [box(133, 134.6, -19.6, -4.4, 0, 13, STONE), box(133, 134.6, 4.4, 19.6, 0, 13, STONE), dict(t='arch', a0=133.8, b0=-4.4, a1=133.8, b1=4.4, y1=13, w=5.4, hs=6, d=2.4, c=MARBLE)]
    add('Forum of Nerva', o, SW, P, 14, court=(27, 132, -17, 17))

    # ---- the temple of Peace: a garden with porticoes, the hall of the goddess in the middle of the far side -------------------
    P = [box(360, 459, -61, 86, 0, 0.5, PAVED, marks=False)]
    P += stoa(363, -47, 458, -47, 13, 0.5, 9.6, 21, -1, wall=14.5) + stoa(363, 73, 458, 73, 12, 0.5, 9.6, 21, 1, wall=14.5) + [box(359.6, 361, -61, 86, 0, 14, STONE)]
    P += [cols(364.5, -46, 364.5, 73, 0.5, 9.6, 22, 0.5, beam=1.4)]
    P += stoa(459, 73, 459, 33, 10, 0.5, 9.6, 9, -1) + stoa(459, -6, 459, -46, 10, 0.5, 9.6, 9, -1)
    P += [cols(458, -4, 458, 31, 0.5, 17.6, 6, 0.9), box(456.4, 470, -5.6, 32.6, 18.1, 20.6, MARBLE, roof='gable', rise=7.6, rc=TILE, gc=MARBLE, marks=False), box(469.5, 502, -4.6, 31.6, 0, 20.6, PLASTER, roof='gable', rise=7.4, rc=TILE, win=win(2.6, 4.4, 7, 13))]
    P += [box(469.5, 499, -46, -5, 0, 14, PLASTER, roof='gableb', rise=5.4, rc=TILE2, win=win(2, 3.4, 6, 8.6)), box(469.5, 499, 32, 47, 0, 13, PLASTER, roof='gable', rise=3.4, rc=TILE2, win=win(2, 3.4, 6, 8))]
    P += [box(469.5, 501, 47.4, 86, 0, 15.5, PLASTER, roof='gableb', rise=5.6, rc=TILE, win=win(2, 3.6, 6, 9))]
    for b in (-34, -22, -10, 37, 49, 61):   # the long water channels between their beds
        P += [box(376, 446, b - 2.6, b + 2.6, 0.5, 1.0, STONE, marks=False), flat(376.6, 445.4, b - 2.2, b + 2.2, 1.06, GREEN), flat(377, 445, b - 0.7, b + 0.7, 1.14, WATER)]
    P += [box(436, 443, 9, 18, 0.5, 2.4, MARBLE)]
    add('Temple of Peace', FORA_O, FORA_B, P, 13, court=(363, 458, -47, 73))

    # ---- the Forum's west end, under the Capitoline -----------------------------------------------------------------------
    T, TB = (-8.5, 904.0), 123.4
    P = [box(-44, 0, -36, 36, 0, 15, STONE, win=win(0.9, 1.6, 9, 9.5, 'rect')), box(-44, 0, -36, 36, 15, 24, STONE, win=win(3.4, 6.4, 6.4, 15.8)), box(-44.3, 0.3, -36.3, 36.3, 14.6, 15.2, MARBLE, marks=False), box(-44.3, 0.3, -36.3, 36.3, 23.6, 24.2, MARBLE, marks=False),
         cols(-1.2, -34.5, -1.2, 34.5, 24.2, 7.2, 19, 0.42), box(-8, 0, -36, 36, 31.4, 32.4, MARBLE, marks=False), lean(-8, 0, -36, 36, 32.4, 1.8, 'a-'), box(-44, -8, -36, 36, 24.2, 32.4, PLASTER, roof='gableb', rise=6, rc=TILE, win=win(1.6, 3, 5.6, 26.5))]
    add('Tabularium', T, TB, P, 38, 0.28)
    add('Temple of Vespasian and Titus', at(T, TB, 1.7, -5.0), TB, temple(0, 25, 22, 3.6, 13.2, 14, 6, 0, stairs=5), 26, 0.45)
    P = [box(0.6, 25, -21.5, 21.5, 0, 3.6, MARBLE), box(1.4, 24, -20.7, 20.7, 3.6, 17.4, MARBLE, roof='gableb', rise=5.4, rc=TILE, gc=MARBLE, pilasters=dict(step=4.6, w=1.2, d=0.3), win=win(2.4, 4.2, 7, 9)),
         box(25, 38, -17, 17, 0, 3.6, MARBLE), cols(36.6, -15.6, 36.6, 15.6, 3.6, 12, 6, 0.65), cols(30.6, -15.6, 30.6, 15.6, 3.6, 12, 2, 0.65), box(23, 38, -16.6, 16.6, 15.6, 17.4, MARBLE, roof='gable', rise=6.2, rc=TILE, gc=MARBLE, marks=False), dict(t='stairs', a=41, b=0, la=6, lb=27, y0=3.6, y1=0, n=8, c=MARBLE)]
    add('Temple of Concord', at(T, TB, 0.6, -39.5), TB, P, 24, 0.5)
    P = [box(-5, 1, -11.6, 11.6, 0, 1.6, STONE), box(-5.4, -4.6, -11.6, 11.6, 0, 8, BRICK)] + porch(0.2, 11, 0.2, -11, 4.6, 1.6, 4.8, 9, 1, r=0.3)
    add('Portico of the Harmonious Gods', at(T, TB, 7.1, 24.5), TB, P, 9, 0.6)
    add('Temple of Saturn', (21.7, 1032.0), 36.0, temple(0, 32, 22.5, 5.4, 11, 19, 6, 3, stairs=8, cella=0.4), 24, 0.5)
    add('Carcer', (127, 828), 94.4, [box(-5.5, 5.5, -6, 6, 0, 8.5, STONE, roof='gable', rise=2, rc=TILE2, win=win(1.2, 2.2, 8, 0.5, 'rect'))], 10, 0.5)
    # the arch of Septimius Severus, seven years old
    P = arch3(23.3, 9.6, 20.9, 14.2, (6.8, 8.9), (3.0, 6.2), 9.6) + chariot(0.6, 0, 20.9, 1.25, 6, GILT)
    add('Arch of Septimius Severus', (155, 901), 126.0, P, 21, 0.5)
    P = [box(-5.5, 5.5, -12, 12, 0, 3.2, MARBLE), box(5.2, 5.5, -12, 12, 3.2, 4.1, MARBLE, marks=False)] + [dict(t='poly', pts=[[round(-5.5 + 9.2 * math.cos(math.radians(t)), 2), round(9.2 * math.sin(math.radians(t)), 2)] for t in range(90, 271, 18)], y0=0, y1=3.0, c=MARBLE, marks=False)]
    for b in (-9, -5.4, -1.8, 1.8, 5.4, 9):   # the bronze beaks of ships on its front
        P.append(box(5.5, 7.0, b - 0.3, b + 0.3, 1.2, 2.0, BRONZE, marks=False))
    add('Rostra', (149, 957), 118.0, P, 4, 0.5)
    add('Golden Milestone', (92, 962), 118.0, [dict(t='cyl', a=0, b=0, r=1.4, n=12, y0=0, y1=0.7, c=MARBLE), dict(t='cyl', a=0, b=0, r=0.58, n=10, y0=0.7, y1=3.8, c=GILT)], 4, 0.5)

    # ---- round the square ---------------------------------------------------------------------------------------------
    o = at((190, 1095), 113.8, -1, 11.5)
    P = basilica(101, 49, 82, 17, 1.2, 9.2, 16.4, 23.5, 3.4, 5.6)
    P += [box(-49, 49, -25.6 - 0.8 * k, -24, 0, round(1.2 - 0.3 * k, 1), PALE, marks=False, noCorner=True) for k in (1, 2, 3)]   # its steps
    add('Basilica Julia', o, 115.4, P, 28, 0.55)
    o = at((390, 955), 122.5, 2, 0)
    P = [box(-47, 47, -18, 32.5, 0, 0.8, PALE, marks=False), box(-46, 46, -17, 10, 0.8, 13, PLASTER, win=[win(2, 3.4, 5.4, 8)]), lean(-46, 46, -17, -10, 13, 2.8, 'b+'), lean(-46, 46, 1.6, 10, 13, 2.8, 'b-'), box(-46, 46, -10, 1.6, 13, 21, PLASTER, roof='gable', rise=3.4, rc=TILE, win=win(2, 3, 5.4, 16.6)),
         # the row of shops towards the square, before it the two-storeyed portico of Gaius and Lucius
         box(-46, 46, 10, 24, 0.8, 14.6, PLASTER, marks=False), box(-46, 46, 24, 31.5, 0.8, 14.6, MARBLE, win=[win(3.6, 5.8, 5.9, 0.9, edge=0.6), win(3, 4, 5.9, 8.4, edge=0.6)]), box(-46.4, 46.4, 23.8, 31.9, 7.4, 8, MARBLE, marks=False, noCorner=True), lean(-46, 46, 10, 31.5, 14.6, 2.6, 'b-', TILE2)]
    add('Basilica Aemilia', o, 121.8, P, 25, 0.55)
    P = [box(0, 28.5, -12.6, 12.6, 0, 20.5, PLASTER, roof='gable', rise=5.2, rc=TILE, gc=PLASTER, win=win(2.4, 4.4, 7.4, 12.2, 'rect')), box(28.4, 30.2, -12.6, -10.2, 0, 20.5, PLASTER), box(28.4, 30.2, 10.2, 12.6, 0, 20.5, PLASTER), box(28.4, 28.7, -2, 2, 1.4, 8, BRONZE, marks=False), box(28.5, 33, -8, 8, 0, 1.3, MARBLE)]
    add('Curia', fpx(300.6, 121.2), SW, P, 26, 0.5)
    P = temple(0, 27, 25, 5.5, 12, 14, 6, 0, stairs=0.2, rows=2) + [box(27.4, 32.4, -12, 12, 0, 3.5, MARBLE)]
    P = [p for p in P if p['t'] != 'stairs'] + [box(32.4, 33.4, b - 0.3, b + 0.3, 1.2, 2, BRONZE, marks=False) for b in (-9, -4.5, 0, 4.5, 9)]
    add('Temple of the deified Julius', (417, 1110), 304.0, P, 24, 0.6)
    add('Arch of Augustus', (360.5, 1122), 292.0, arch3(11.6, 3.0, 12.4, 8.6, (3.8, 4.8), (2.0, 3.6), 5.0) + chariot(0, 0, 12.6, 1.0, 4, GILT), 13, 0.5)
    add('Temple of Castor and Pollux', (297, 1212), 24.7, temple(0, 39, 31, 6.6, 14.8, 28, 8, 11, stairs=5, rows=3), 31, 0.5)
    P = [dict(t='cyl', a=0, b=0, r=7.4, n=20, y0=0, y1=2.2, c=MARBLE), dict(t='cyl', a=0, b=0, r=4.4, n=16, y0=2.2, y1=9.6, c=MARBLE), dict(t='cyl', a=0, b=0, r=6.8, n=20, y0=8.7, y1=9.8, c=MARBLE), dict(t='cone', a=0, b=0, r=7.1, y0=9.8, h=3.6, n=20, c=GILT), dict(t='stairs', a=8.3, b=0, la=2, lb=4.6, y0=2.2, y1=0, n=6, c=MARBLE)]
    for i in range(18):
        t = 2 * math.pi * i / 18
        P.append(cols(6.1 * math.cos(t), 6.1 * math.sin(t), 6.1 * math.cos(t) + 0.01, 6.1 * math.sin(t), 2.2, 6.5, 1, 0.3, order=False))
    add('Temple of Vesta', (414, 1169), 90.0, P, 14, 0.5)
    P = [box(-11, 9, 0, 8, 0, 6.5, MARBLE, roof='gable', rise=2, rc=TILE, win=win(1.2, 2, 5, 2.6, 'rect')), box(-11, 9, -7.5, 0, 0, 3.6, MARBLE)]
    add('Regia', (450, 1130), 97.0, P, 9, 0.5)
    # the house of the Vestals: two and three storeys round a long court with its pools
    V = [win(1.4, 2.2, 4.6, [2, 6.4, 10.6], 'rect')]
    P = [box(-36, 53, -15.8, 32, 0, 0.5, PALE, marks=False), box(-31, 36, -25, -16, 0.5, 11, BRICK, roof='gable', rise=2.6, rc=TILE, win=V), box(-36, 53, 16, 31.5, 0.5, 14.5, BRICK, roof='gable', rise=3.8, rc=TILE2, win=V), box(37, 53, -25, 15.6, 0.5, 13, BRICK, roof='gableb', rise=3.8, rc=TILE, win=V), box(-51, -36.4, -5, 15, 0.5, 9, BRICK, roof='gableb', rise=3, rc=TILE2, win=V),
         flat(-32, 32, -9.6, 9.6, 0.62, GREEN), flat(-26, -12, -2.4, 2.4, 0.75, WATER), flat(-6, 6, -2.4, 2.4, 0.75, WATER), flat(14, 28, -2.4, 2.4, 0.75, WATER)]
    P += porch(-34, -11.4, 34, -11.4, 4.4, 0.5, 5.2, 17, -1) + porch(-34, 11.4, 34, 11.4, 4.4, 0.5, 5.2, 17, 1) + porch(33.4, -11, 33.4, 11, 3.6, 0.5, 5.2, 6, -1) + porch(-33.4, -11, -33.4, 11, 3.6, 0.5, 5.2, 6, 1)
    add('House of the Vestals', (487, 1241), 111.3, P, 18, court=(-33, 33, -11, 11))
    add('Temple of Antoninus and Faustina', (522, 1019), 211.0, temple(0, 34, 21, 5, 17, 24, 6, 0, stairs=8), 32, 0.5)
    # the hall of Domitian at the foot of the Palatine, and the lower halls beside it
    P = [box(-16, 16, -16, 16, 0, 27, BRICK, roof='hip', rise=5, rc=TILE, win=[win(3, 5.5, 7.6, 2), win(3, 5.5, 7.6, 11), win(3, 5, 7.6, 19.5)]), box(16.2, 23, -16, 16, 0, 11, BRICK, win=win(3.2, 7, 5.4, 0.4)), lean(16.2, 23, -16, 16, 11, 2.4, 'a-')]
    add('Hall of Domitian', (255, 1290), 26.0, P, 32, 0.6)

    # ---- along the Sacred Way ------------------------------------------------------------------------------------------
    P = [box(-40, 40, -25, 25, 0, 0.5, PALE, marks=False)]
    for b0, b1, r in ((-25, -16, TILE), (-8, 4, TILE2), (12, 25, TILE)):
        P.append(box(-39.5, 39.5, b0, b1, 0.5, 8.4, BRICK, roof='gable', rise=2.8, rc=r, win=[win(2.2, 3.2, 5, 0.6, 'rect'), win(1, 1, 5, 5.4, 'rect')]))
    P += [box(-39.5, -34, -15.8, 11.8, 0.5, 8, BRICK, marks=False), box(34, 39.5, -15.8, 11.8, 0.5, 8, BRICK, marks=False)]
    add('Spice stores (Horrea Piperataria)', (783, 1157), 110.0, P, 11, 0.6)
    P = [box(-43, 37.2, -16.8, 24, 0, 0.5, PALE, marks=False), box(-43, 37.2, -16.8, -8, 0.5, 9.4, MARBLE, roof='gable', rise=2.6, rc=TILE, win=win(3.4, 6.2, 5.35, 0.6, edge=0.6))]
    for k in range(4):
        a = -43 + k * 21.4
        P.append(box(a, a + 16, -6, 24, 0.5, 9.4, BRICK, roof='gableb', rise=3.4, rc=[TILE2, TILE][k % 2], win=[win(2.2, 3.2, 4.8, 0.6, 'rect'), win(1, 1, 4.8, 6, 'rect')]))
    add('Stores of Vespasian (Horrea Vespasiani)', (704, 1321), 110.5, P, 13, 0.6)

    # ---- the square itself: the emperor's horse (Herodian saw a great bronze of Severus in the Forum; where is ours) -------------
    add('Horse of Septimius Severus', (238, 1004), 298.0, rider(0, 0, 3.0, 1.7, BRONZE), 11, 0.5)

    # ---- the Capitoline ------------------------------------------------------------------------------------------------
    o, B = (-345.0, 1030.0), 154.0
    P = [box(-32, 32, -29.5, 29.5, 0, 2.4, STONE)] + [dict(p, **{k: round(p[k] + 2.4, 2) for k in ('y0', 'y1') if k in p}) for p in temple(-28, 20, 33, 3.6, 20.5, 2, 6, 7, rows=3, stairs=8, rc=GILT)]
    P += chariot(18, 0, 38, 1.5, 4, GILT)
    add('Temple of Jupiter Optimus Maximus', o, B, P, 20, 0.7)
    return out


def _turn_all(parts, deg, a, b):
    from rome_circus import turned
    return turned([{k: v for k, v in p.items()} for p in parts], deg, a, b)
