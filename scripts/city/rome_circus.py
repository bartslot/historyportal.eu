#!/usr/bin/env python3
"""
The Circus Maximus, the palaces on the Palatine, the Septizodium and the ground kept open round them, about AD 210.

rome_lanciani_trace.py imports this and adds features() to plan-src.geojson and CIRCUS to its `circus` member; run that script,
then build_plan.py rome. Every figure, its source and how sure it is: docs/city-plans.md, "The Circus Maximus and the Palatine".

Two frames, both read off Lanciani's plan (pixels of public/map-cities/rome/reference.webp, 2.1406 px a metre) with today's
ruins (Overture buildings, release 2026-12-16.0, OpenStreetMap) laid over it:
  circus   a metres along the axis (bearing 128.2, from the starting gates to the curve), b metres to the right of it
           (the Aventine side); 0, 0 is the middle of the curve's half circle
  palace   a metres along 221 degrees (from the Forum side down to the Circus), b metres to the right of that (north-west)
The parts are those of resources/js/timemap/city/monuments.js, their y counted from the ground at the monument's `stand`.
"""
import math

import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

PX_M = 2.1406
CIRCUS_O, CIRCUS_B = (728.8, 2810.7), 128.2
PALACE_O, PALACE_B = (560.0, 2000.0), 221.0

# ── the Circus: metres in its own frame ────────────────────────────────────────────────────────────────────────────
CIRCUS = dict(
    bearing=CIRCUS_B,
    a0=-524.0,             # the outer face of the starting gates: 600 m in all to the outside of the curve
    half=76.0,             # half its width outside (Lanciani: 151 m between the two streets) and the curve's outer radius
    arena=[[-508.0, 37.5], [-360.0, 42.0], [0.0, 43.5]],   # half the arena's width at the gates, at the start of the barrier, at the curve (75, 84 and 87 m)
    height=28.0,           # the seats' height at the outside
    spina=dict(a0=-360.0, a1=-16.0, b=7.2, width=9.0),     # 344 m long; b and its south-east end from Lanciani
    obelisk=dict(a=-179.4, height=23.7),                   # Augustus's, on the spot Lanciani marks
    gates=12,
    arch=dict(width=17.0, depth=15.0, height=21.0),
    pulvinar=dict(a=-214.0, width=20.0),
    sol=dict(a=-150.0, width=15.0),
)


def at(o, bearing, a, b):
    """A frame's point -> pixel."""
    t = math.radians(bearing)
    return (o[0] + PX_M * (math.sin(t) * a + math.cos(t) * b), o[1] + PX_M * (-math.cos(t) * a + math.sin(t) * b))


def frame(p, o, bearing):
    """Pixel -> a frame's (a, b)."""
    t = math.radians(bearing)
    x, y = (p[0] - o[0]) / PX_M, (p[1] - o[1]) / PX_M
    return (math.sin(t) * x - math.cos(t) * y, math.cos(t) * x + math.sin(t) * y)


def cpx(a, b):
    return at(CIRCUS_O, CIRCUS_B, a, b)


def ppx(a, b):
    return at(PALACE_O, PALACE_B, a, b)


def circus_outline(grow=0.0, n=24):
    """Its outline on the ground in its own frame: straight sides, the half circle, the front of the gates."""
    R, a0 = CIRCUS['half'] + grow, CIRCUS['a0'] - grow
    return [(a0, -R)] + [(R * math.sin(t), -R * math.cos(t)) for t in (math.pi * i / n for i in range(n + 1))] + [(a0, R)]


# ── the palaces: parts ─────────────────────────────────────────────────────────────────────────────────────────────
STONE, MARBLE, PLASTER, BRICK, PALE = '#faebd3', '#fbf6ec', '#f9ecd2', '#e9bf9b', '#f3e2c4'
TILE, TILE2, DARK = '#efac7e', '#f3b68a', '#8a6f58'
GREEN, WATER, PAVED = '#cfdcae', '#a9cbd0', '#f4e9d2'


def box(a0, a1, b0, b1, y0, y1, c=PLASTER, **k):
    return dict(t='box', a=round((a0 + a1) / 2, 2), b=round((b0 + b1) / 2, 2), la=round(abs(a1 - a0), 2), lb=round(abs(b1 - b0), 2), y0=y0, y1=y1, c=c, **k)


def flat(a0, a1, b0, b1, y, c):
    return dict(t='flat', a=round((a0 + a1) / 2, 2), b=round((b0 + b1) / 2, 2), la=round(abs(a1 - a0), 2), lb=round(abs(b1 - b0), 2), y=y, c=c)


def win(w, h, step, y, shape='round', **k):
    return dict(w=w, h=h, step=step, y=y, shape=shape, c=DARK, **k)


def porch(a0, b0, a1, b1, depth, y0, h, n, side, c=MARBLE, r=0.45, rc=TILE):
    """A colonnade from (a0, b0) to (a1, b1) under a tiled lean-to `depth` deep behind it (side: +1 to its right)."""
    L = math.hypot(a1 - a0, b1 - b0)
    ua, ub = (a1 - a0) / L, (b1 - b0) / L
    ma, mb = (a0 + a1) / 2 - ub * side * depth / 2, (b0 + b1) / 2 + ua * side * depth / 2
    turn = math.degrees(math.atan2(ub, ua))
    return [dict(t='cols', a0=a0, b0=b0, a1=a1, b1=b1, y0=y0, y1=y0 + h, n=n, r=r, c=c, order=False),
            dict(t='box', a=round(ma, 2), b=round(mb, 2), la=round(L + 1, 2), lb=round(depth + 1, 2), turn=round(turn if side > 0 else turn + 180, 2),
                 y0=y0 + h, y1=y0 + h + 0.9, c=c, roof='lean', rise=round(depth * 0.28, 2), rc=rc, over=0.3, marks=False, noCorner=True)]


def temple(a0, a1, b, w, podium, col, cella_from, n_front, front=1, c=MARBLE, rise=None, rc=TILE):
    """A temple along a from a0 to a1, its porch at the a1 end (front=1): podium, cella from its back to cella_from, columns, gable."""
    r = col / 20
    h = podium + col
    ps = [box(a0, a1, b - w / 2, b + w / 2, 0, podium, c),
          box(a0 + 1.5, cella_from, b - w / 2 + 1.6, b + w / 2 - 1.6, podium, h, c, pilasters=dict(step=col * 0.3, w=1.0, d=0.35)),
          box(a0, a1, b - w / 2, b + w / 2, h, h + 1.8, c, roof='gable', rise=rise or w * 0.2, rc=rc, gc=c, over=0.6, marks=False)]
    for k, a in enumerate((a1 - 1.6, (a1 + cella_from) / 2)):
        ps.append(dict(t='cols', a0=a, b0=b - w / 2 + 1.6, a1=a, b1=b + w / 2 - 1.6, y0=podium, y1=h, n=n_front if not k else 2, r=round(r, 2), c=c))
    ps.append(dict(t='stairs', a=a1 + podium * 0.7, b=b, la=podium * 1.4, lb=w * 0.8, y0=podium, y1=0, n=7, c=c))
    return ps


def turned(parts, deg, a, b):
    """Parts laid out about 0, 0 turned by deg and moved to a, b (boxes, columns and stairs)."""
    t = math.radians(deg)
    out = []
    for p in parts:
        p = dict(p)
        for x, y in (('a', 'b'), ('a0', 'b0'), ('a1', 'b1')):
            if x in p:
                u, v = p[x], p[y]
                p[x], p[y] = round(a + u * math.cos(t) - v * math.sin(t), 2), round(b + u * math.sin(t) + v * math.cos(t), 2)
        if p['t'] in ('box', 'stairs', 'flat', 'model'):
            p['turn'] = p.get('turn', 0) + deg
        out.append(p)
    return out


def ring_of(a0, a1, b0, b1):
    return [(a0, b0), (a1, b0), (a1, b1), (a0, b1)]


def palaces():
    """[(name, frame origin (px), bearing, stand (a, b), outline [(a, b)], parts, height)]"""
    out = []

    def add(name, stand, outline, parts, height, o=PALACE_O, bearing=PALACE_B, note=None):
        out.append(dict(name=name, o=o, bearing=bearing, stand=stand, outline=outline, parts=parts, height=height, note=note))

    clere = win(2.6, 5.0, 6.5, 16.5)
    # Domus Flavia: the state rooms round the great peristyle
    P = [box(-101, 12, 22, 112, 0, 1.2, PALE, marks=False),
         box(-94, -48, 47, 80, 1.2, 26, PLASTER, roof='gable', rise=6.5, rc=TILE, win=[clere, win(2.4, 5, 7.5, 3, 'rect')]),
         box(-94, -58, 82, 103, 1.2, 16, PLASTER, roof='gable', rise=4.5, rc=TILE2, win=win(2, 3.6, 6, 9.5)),
         box(-94, -60, 35, 46, 1.2, 13, PLASTER, roof='gable', rise=2.6, rc=TILE2, win=win(1.6, 2.6, 5, 8.5)),
         box(-48, 10, 90, 106, 1.2, 11.5, PLASTER, roof='gable', rise=3.4, rc=TILE2, win=win(1.5, 2.4, 4.6, 7)),
         box(-48, 10, 24, 40, 1.2, 11.5, PLASTER, roof='gable', rise=3.4, rc=TILE, win=win(1.5, 2.4, 4.6, 7)),
         flat(-40, 2, 48, 82, 1.35, GREEN),
         dict(t='cyl', a=-19, b=65, r=9, n=8, y0=1.2, y1=1.9, c=MARBLE), dict(t='cyl', a=-19, b=65, r=3, n=8, y0=1.9, y1=2.9, c=GREEN)]
    P += porch(-101, 22, -101, 112, 6, 1.2, 8.5, 23, -1)
    P += porch(-40, 48, -40, 82, 7, 1.2, 8, 9, 1) + porch(2, 48, 2, 82, 7, 1.2, 8, 9, -1)
    P += porch(-40, 82, 2, 82, 6.5, 1.2, 8, 11, 1) + porch(-40, 48, 2, 48, 6.5, 1.2, 8, 11, -1)
    P += [box(10, 44, 51, 82, 0, 22, PLASTER, roof='gable', rise=6, rc=TILE, win=[win(2.6, 6, 6.5, 12.5), win(3.2, 7, 7.5, 2, 'rect')]),
          box(12, 44, 84, 102, 0, 8.5, PLASTER, roof='hip', rise=3.2, rc=TILE2, win=win(2.2, 4, 5.5, 2)),
          box(12, 44, 33, 49, 0, 8.5, PLASTER, roof='hip', rise=3, rc=TILE2, win=win(2.2, 4, 5.5, 2))]
    add('Domus Flavia', (-60, 60), [(-107, 21), (12.2, 21), (12.2, 32.2), (45, 32.2), (45, 111), (4.4, 111), (4.4, 113), (-107, 113)], P, 30)

    # the two halls behind the Cenatio, taken for the libraries by the temple of Apollo
    add('Libraries of Apollo', (62, 70), ring_of(56, 100, 56, 86),
        [box(58, 98, 58, 70.5, 0, 12, PLASTER, roof='gable', rise=3, rc=TILE2, win=win(1.8, 3.2, 5.5, 7)), box(58, 98, 72, 84.5, 0, 12, PLASTER, roof='gable', rise=3, rc=TILE, win=win(1.8, 3.2, 5.5, 7))], 15)

    # Domus Augustana: the upper court with its pool, the rooms round the sunken court, the curved front towards the Circus
    P = [box(-60, -48, -46, 20, 0, 10, PLASTER, roof='hip', rise=2.8, rc=TILE2, win=win(1.5, 2.6, 4.6, 5.8)),
         box(-48, 4, -47, -37, 0, 10, PLASTER, roof='gable', rise=2.6, rc=TILE, win=win(1.5, 2.6, 4.6, 5.8)),
         flat(-46, 2, -30, 14, 0.25, GREEN), box(-31, 1, -20.5, 5.5, 0, 0.7, MARBLE, marks=False), flat(-30, 0, -19.5, 4.5, 0.8, WATER)]
    P += porch(-46, -30, 2, -30, 6.5, 0, 7.5, 13, -1) + porch(-46, 14, 2, 14, 6, 0, 7.5, 13, 1) + porch(-46, -30, -46, 14, 1.5, 0, 7.5, 12, 1)
    up = [win(1.6, 2.8, 4.8, 7.6), win(2.0, 3.6, 4.8, 1.4)]
    P += [box(4, 26, -47, -20, 0, 13, PLASTER, roof='hip', rise=4, rc=TILE, win=up), box(4, 26, -20, 6, 0, 16, PLASTER, roof='gable', rise=4.4, rc=TILE2, win=up),
          box(12.8, 26, 6, 31, 0, 13, PLASTER, roof='hip', rise=4, rc=TILE, win=up),
          box(26, 52, -47, -26, 0, 12, PLASTER, roof='hip', rise=3.6, rc=TILE2, win=up), box(26, 52, 12, 31, 0, 12, PLASTER, roof='hip', rise=3.4, rc=TILE2, win=up),
          box(26, 52, -26, 12, 0, 8, PALE, win=win(1.8, 3.2, 5, 2.5), merlon=None), dict(t='dome', a=39, b=-7, r=8, y0=8, h=5.5, n=16, c=PALE),
          box(52, 86, -47, -25, 0, 11, PLASTER, roof='gable', rise=3.6, rc=TILE, win=up), box(52, 86, 12, 31, 0, 11, PLASTER, roof='gable', rise=3.4, rc=TILE, win=up),
          box(82, 100, -25, 12, 0, 11, PLASTER, roof='gableb', rise=3.4, rc=TILE2, win=up),
          flat(52, 82, -25, 12, 0.3, PAVED), box(60, 77, -17, 4, 0, 0.8, MARBLE, marks=False), flat(61, 76, -16, 3, 0.95, WATER)]
    P += porch(56, -21, 56, 8, 4, 0, 7, 9, 1) + porch(78, -21, 78, 8, 4, 0, 7, 9, -1) + porch(56, 8, 78, 8, 4, 0, 7, 7, 1) + porch(56, -21, 78, -21, 4, 0, 7, 7, -1)
    # the exedra: a hollow front 88 m across, three storeys towards the Circus
    n, half, sag, ca, cb = 12, 44.0, 15.0, 119.0, -6.0
    R = (half * half + sag * sag) / (2 * sag)
    A = math.asin(half / R)
    arc = [(ca + R * math.cos(A) - R * math.cos(-A + 2 * A * i / n), cb + R * math.sin(-A + 2 * A * i / n)) for i in range(n + 1)]
    for (a1, b1), (a2, b2) in zip(arc, arc[1:]):
        P.append(dict(t='poly', pts=[[round(a1, 2), round(b1, 2)], [round(a2, 2), round(b2, 2)], [100, round(b2, 2)], [100, round(b1, 2)]], y0=0, y1=9.5, c=PLASTER, faces=[0], roofless=True,
                      win=[win(3.6, 6.2, 7.4, -9.6, n=1), win(3.2, 5.2, 7.4, -2.2, n=1), win(2.2, 3.6, 3.7, 4.8, n=2)]))
    P += [box(100, 119, 38, 45, 0, 11, PLASTER, win=[win(2, 4, 5, -8), win(2, 3.4, 5, -1), win(1.6, 2.6, 4.5, 6)], roof='gable', rise=2, rc=TILE), box(103, 119, -56.4, -49, 0, 11, PLASTER, win=[win(2, 4, 5, -8), win(2, 3.4, 5, -1), win(1.6, 2.6, 4.5, 6)], roof='gable', rise=2, rc=TILE)]
    add('Domus Augustana', (10, -10), [(-61, -48), (56, -48), (100, -48.5), (102.5, -57), (120, -57), (120, -49), (104, -6), (120, 38), (120, 45.5), (100, 45.5), (100, 31.5), (12.5, 31.5), (12.5, 20.5), (-61, 20.5)], P, 20)

    # the stadium: a garden 160 x 48 m inside a portico of two storeys, the great exedra on its east side
    T2 = [win(2.4, 3.8, 4.4, 0.4), win(2.0, 3.0, 4.4, 6)]
    P = [box(-56, 88, -57, -50, 0, 11, PLASTER, roof='lean', rise=1.8, rc=TILE2, win=T2), box(-56, 88, -98, -91, 0, 11, PLASTER, roof='gable', rise=1.6, rc=TILE2, win=T2),
         box(-56, -48, -91, -57, 0, 11, PLASTER, roof='gableb', rise=1.8, rc=TILE, win=T2), flat(-48, 88, -91, -57, 0.25, GREEN),
         box(-40, -34, -80, -68, 0, 0.9, MARBLE, marks=False), box(76, 82, -80, -68, 0, 0.9, MARBLE, marks=False), flat(-39, -35, -79, -69, 1.0, WATER), flat(77, 81, -79, -69, 1.0, WATER)]
    for i in range(6):
        t0, t1 = math.pi * i / 6, math.pi * (i + 1) / 6
        q = [(88 + r * math.sin(t) * 0.86, -74 + r * math.cos(t)) for r, t in ((24, t0), (24, t1), (17, t1), (17, t0))]
        P.append(dict(t='poly', pts=[[round(x, 2), round(y, 2)] for x, y in q], y0=0, y1=11, c=PLASTER, win=[win(2.4, 3.8, 5.2, 0.4), win(2, 3, 5.2, 6)]))
    for i in range(6):   # the exedra's round wall, its half dome
        t0, t1 = math.pi * i / 6, math.pi * (i + 1) / 6
        q = [(24 + r * math.cos(t), -98 - r * math.sin(t)) for r, t in ((18.5, t0), (18.5, t1), (15.5, t1), (15.5, t0))]
        P.append(dict(t='poly', pts=[[round(x, 2), round(y, 2)] for x, y in q], y0=0, y1=17, c=BRICK, win=[win(2.6, 4.4, 7, 3), win(2.2, 3.6, 7, 11)]))
    P.append(dict(t='dome', a=24, b=-98, r=18, y0=17, h=10, n=20, m=5, half=90, c=PALE))
    add('Stadium of the palace', (20, -74), [(-57, -99), (5, -99), (8, -112), (24, -117), (40, -112), (43, -99), (88, -98.5), (108.6, -86), (108.6, -62), (88, -49.6), (-57, -49.6)], P, 27)

    # the Severan wing: baths behind, and a palace on a platform raised on arches to the hill's level
    P = [box(44, 60.5, -132, -103, 0, 13, BRICK, roof='gable', rise=4, rc=TILE, win=[win(3.2, 5, 7, 6.5), win(2, 3.2, 7, 1.5)]), box(30, 58, -168, -133, 0, 16, BRICK, roof='gableb', rise=4.6, rc=TILE2, win=[win(3.6, 6, 8, 8.5), win(2.2, 3.6, 8, 2)]),
         box(61, 88, -168, -103, 0, 11, BRICK, roof='gableb', rise=4, rc=TILE, win=[win(2.6, 4.2, 6, 5.5)])]
    A2 = [win(4.6, 8.2, 7.6, -20.5, edge=1.2), win(4.6, 8.0, 7.6, -10, edge=1.2)]
    P += [box(90, 122, -213, -104, 0, 0.6, BRICK, win=A2), box(122.1, 143, -142, -104, 0, -8, BRICK, win=[win(4.6, 8.6, 7.4, -19, edge=1.2)])]
    P += [box(92, 108, -208, -140, 0.6, 11.5, PLASTER, roof='gableb', rise=3.4, rc=TILE2, win=[win(1.8, 3.2, 5, 7), win(2.4, 4.4, 5, 1.4)]), box(92, 112, -138, -110, 0.6, 14.5, PLASTER, roof='hip', rise=4, rc=TILE, win=[win(1.8, 3.2, 5, 9.4), win(2.4, 4.8, 5, 1.6)])]
    P += porch(119.5, -211, 119.5, -140, 11.5, 0.6, 7.5, 18, 1)
    add('Severan palace and baths', (60, -120), [(29, -169), (29, -132.5), (43.6, -132.5), (43.6, -102.5), (143.5, -102.5), (143.5, -142.5), (122.6, -142.5), (122.6, -213.5), (89.5, -213.5), (89.5, -169)], P, 19)

    # Temple of Apollo, on the podium that still stands, its front to the Circus; the terrace before it
    P = temple(5.6, 44.4, 123.2, 22.4, 4.7, 14, 31.6, 6)
    P += [box(52, 78, 112, 153, 0, 1, PALE, marks=False)] + porch(76, 113, 76, 152, 5, 1, 6, 11, -1) + porch(53, 152, 76, 152, 5, 1, 6, 7, 1)
    add('Temple of Apollo on the Palatine', (18, 123), [(4.6, 111.4), (79, 111.4), (79, 158), (51, 158), (51, 135), (4.6, 135)], P, 24)

    # Domus Tiberiana: a platform with ranges round a garden, arches down to the Forum
    r2 = [win(1.6, 2.8, 5, 6), win(1.8, 3, 5, 1.6)]
    P = [box(-168, -28, 150, 257, 0, 0.8, PALE, marks=False), box(-168, -156, 150, 257, 0.8, 10.5, PLASTER, roof='gableb', rise=3, rc=TILE, win=r2), box(-40, -28, 150, 257, 0.8, 10.5, PLASTER, roof='gableb', rise=3, rc=TILE2, win=r2),
         box(-156, -40, 150, 162, 0.8, 10.5, PLASTER, roof='gable', rise=3, rc=TILE2, win=r2), box(-156, -40, 245, 257, 0.8, 10.5, PLASTER, roof='gable', rise=3, rc=TILE, win=r2),
         flat(-150, -46, 168, 239, 1.0, GREEN), box(-116, -80, 194, 214, 0.8, 9, PLASTER, roof='hip', rise=3.4, rc=TILE, win=r2),
         box(-196, -168, 134, 257, 0, 0.8, BRICK, win=[win(4.4, 8, 7.2, -19, edge=1.2), win(4.4, 7, 7.2, -8.6, edge=1.2)])]
    add('Domus Tiberiana', (-100, 200), [(-196.5, 133.5), (-168, 133.5), (-168, 149.5), (-27.5, 149.5), (-27.5, 257.5), (-196.5, 257.5)], P, 14)

    # Temple of the Great Mother
    P = turned(temple(-16.5, 16.5, 0, 17, 3.5, 11, 5.5, 6), -8, 6, 219)
    add('Temple of Magna Mater', (6, 219), [(-13, 208), (28, 202), (31, 220), (-9, 231)], P, 19)

    # the terrace of the Vigna Barberini: a garden inside porticoes (the temple of Elagabal came about 220)
    q = [frame(p, PALACE_O, PALACE_B) for p in ((851, 1508), (1028, 1582), (922, 1842), (708, 1770))]
    ca, cb = sum(p[0] for p in q) / 4, sum(p[1] for p in q) / 4
    ins = [(p[0] + (ca - p[0]) * 0.13, p[1] + (cb - p[1]) * 0.13) for p in q]
    rr = lambda ps: [[round(x, 2), round(y, 2)] for x, y in ps]  # noqa: E731
    P = [dict(t='poly', pts=rr(q), y0=0, y1=0.6, c=PALE, marks=False), dict(t='poly', pts=rr(ins), y0=0.6, y1=0.75, c=GREEN, marks=False, roofless=True)]
    for i in range(4):
        (a1, b1), (a2, b2) = ins[i], ins[(i + 1) % 4]
        L = math.hypot(a2 - a1, b2 - b1)
        side = 1 if (-(b2 - b1) * (ca - a1) + (a2 - a1) * (cb - b1)) < 0 else -1
        P += porch(round(a1, 2), round(b1, 2), round(a2, 2), round(b2, 2), 6, 0.6, 6.5, max(6, int(L / 5)), side)
    add('Terrace of the Vigna Barberini', (ca, cb), q, P, 9)

    # Septizodium: three storeys of columns before a wall with three hollow half rounds, towards who comes up the Via Appia (front: b-).
    # 93 m long and 21 m deep as Lanciani draws it, a basin before it (34.1 m deep in all, Iacopi and Tedone)
    P = []
    A0, A1, C, R0, LV = -38.0, 55.0, (-12.0, 9.0, 30.0), 8.4, ((0.8, 9.0), (11.2, 8.0), (20.6, 7.0))
    tall = [win(2.6, 4.6, 5, [2.4, 12.6, 21.8])]
    for a0, a1 in ((A0, C[0] - R0), (C[0] + R0, C[1] - R0), (C[1] + R0, C[2] - R0), (C[2] + R0, A1)):
        P.append(box(a0, a1, -0.6, 14.6, 0, 29, MARBLE, win=tall))
    for c in C:
        for k in range(6):
            t0, t1 = math.pi * k / 6, math.pi * (k + 1) / 6
            q = [(c + R0 * math.cos(t), -0.6 + R0 * math.sin(t)) for t in (t0, t1)]
            P.append(dict(t='poly', pts=[[round(q[0][0], 2), round(q[0][1], 2)], [round(q[1][0], 2), round(q[1][1], 2)], [round(q[1][0], 2), 14.6], [round(q[0][0], 2), 14.6]], y0=0, y1=29, c=MARBLE, faces=[0], noCorner=True, win=[win(2, 4.6, 5, [2.4, 12.6, 21.8], n=1)]))
    for y0, h in LV:
        r = round(h / 20, 2)
        P += [box(A0 - 0.5, A1 + 0.5, -6.2, -0.4, y0 - 0.8 if y0 > 1 else 0, y0, MARBLE, marks=False), dict(t='cols', a0=A0 + 0.6, b0=-5.2, a1=A1 - 0.6, b1=-5.2, y0=y0, y1=y0 + h, n=26, r=r, c=MARBLE, beam=1.2)]
        for c in C:   # the columns follow the hollows
            for k in range(1, 6):
                t = math.pi * k / 6
                x, y = round(c + 6 * math.cos(t), 2), round(-0.6 + 6 * math.sin(t), 2)
                P.append(dict(t='cols', a0=x, b0=y, a1=x + 0.01, b1=y, y0=y0, y1=y0 + h, n=1, r=r, c=MARBLE, order=False))
    P += [box(A0 - 0.5, A1 + 0.5, -6.2, 14.6, 28.9, 30, MARBLE, marks=False), box(-10, A1, -19, -9, 0, 0.7, MARBLE, marks=False), flat(-9.2, A1 - 0.8, -18.2, -9.8, 0.78, WATER)]   # (the basin as far as the street bends in)
    add('Septizodium', (9, -7.5), [(A0 - 0.8, -6.4), (-10.2, -6.4), (-10.2, -19.2), (A1 + 0.8, -19.2), (A1 + 0.8, 14.9), (A0 - 0.8, 14.9)], P, 30, o=(928, 2607), bearing=218.0)

    # the south-east side of the hill, where Lanciani draws walls: baths by the stadium, rooms along the terrace's edge, the arches that
    # brought the Aqua Claudia over from the Caelian, stores by the street under the hill. The plan is his, the heights are ours
    B2 = [win(1.8, 3, 5, 1.2), win(1.3, 2, 5, 6.2)]
    add('Baths by the stadium', (0, 0), ring_of(-21.5, 21.5, -11.5, 11.5), [box(-21, 21, -11, -1, 0, 9.5, BRICK, roof='gable', rise=3, rc=TILE, win=B2), box(-21, -4, 0, 11, 0, 8.4, PLASTER, roof='hip', rise=3, rc=TILE2, win=B2), box(3, 21, 0, 11, 0, 9.4, BRICK, roof='gableb', rise=3, rc=TILE, win=B2)], 13, o=(806, 1928), bearing=115.0)
    T3 = [win(3.4, 5.4, 5.2, 0.4)]
    add('Rooms along the east terrace', (0, 0), ring_of(-41.5, 41.5, -6.5, 6.5), [box(-41, -3, -6, 1.5, 0, 7.5, BRICK, roof='lean', rise=1.8, rc=TILE, win=T3), box(-3, 41, -2, 6, 0, 8.8, BRICK, roof='lean', rise=1.8, rc=TILE2, win=T3)], 11, o=(954, 2020), bearing=200.0)
    add('Aqua Claudia, arches on the Palatine', (0, 0), ring_of(-28.5, 23.5, -1.9, 1.9), [box(-28, 23, -1.5, 1.5, 0, 20, BRICK, win=[win(4.2, 14, 6.9, 0.2, edge=1.2)])], 20, o=(982, 2256), bearing=105.0)
    add('Stores under the hill', (0, 0), ring_of(-28.5, 28.5, -8.5, 8.5), [box(-28, 28, -8, 8, 0, 8.6, BRICK, roof='gable', rise=3.2, rc=TILE, win=[win(2.6, 3.4, 5.2, 0.3), win(1, 1.4, 5.2, 5.6, 'rect')])], 12, o=(925, 2455), bearing=178.0)

    # the shops and stores between the Circus's street and the hill, where Lanciani draws their walls
    rng = np.random.default_rng(210)
    for name, spans, v0, v1 in (('Insula under Sant\'Anastasia', [(-462, -392)], -116, -92), ('Shops by the Circus, west', [(-318, -262), (-256, -206)], -114, -92),
                                ('Shops by the Circus, middle', [(-158, -98)], -115.5, -92), ('Shops by the Circus, east', [(-88, -46), (-42, -6)], -115.5, -92)):
        P = []
        for s0, s1 in spans:
            s = s0
            while s < s1 - 6:
                w = min(s1 - s, float(rng.uniform(13, 22)))
                w = s1 - s if s1 - s - w < 9 else w
                f = int(rng.integers(2, 5))
                P.append(box(s, s + w, v0 + float(rng.uniform(0, 4)), v1, 0, 1.2 + 3.3 * f, [PLASTER, PALE, BRICK, '#f8e8c8'][int(rng.integers(0, 4))], roof='gable' if rng.random() < 0.6 else 'hip', rise=2.8,
                             rc=[TILE, TILE2][int(rng.integers(0, 2))], win=[win(2.6, 3.2, 4.4, 0.1), win(1, 1.6, 3.2, [round(1.8 + 3.3 * k, 1) for k in range(1, f)], 'rect')]))
                s += w
        a0, a1 = spans[0][0], spans[-1][1]
        add(name, ((a0 + a1) / 2, v1 + 2), ring_of(a0 - 0.5, a1 + 0.5, v0 - 0.5, v1 + 0.5), P, 14, o=CIRCUS_O, bearing=CIRCUS_B)
    return out


# the palaces with a garden in their court: trees may stand in them (resources/js/timemap/city/no-overlap.js cityIndex)
# built after the hill's trees were set out: those that stood there go, no other moves
LATER = ('Baths by the stadium', 'Rooms along the east terrace', 'Aqua Claudia, arches on the Palatine', 'Stores under the hill')
GARDEN_COURTS = ('Domus Flavia', 'Stadium of the palace', 'Domus Tiberiana', 'Terrace of the Vigna Barberini')

# ── open ground, roads, trees ──────────────────────────────────────────────────────────────────────────────────────
# in lng/lat: the ground round the great buildings (rome_forum.py builds those of the fora and the Capitoline), kept open and paved: no
# invented house on a real monument's place. Nothing is built yet on the Forum Boarium and the Forum Holitorium
FORUM = [(12.48355, 41.89265), (12.48455, 41.89345), (12.48560, 41.89325), (12.48660, 41.89255), (12.48745, 41.89195), (12.48785, 41.89130), (12.48790, 41.89085),
         (12.48755, 41.89080), (12.48640, 41.89105), (12.48540, 41.89110), (12.48470, 41.89085), (12.48395, 41.89135), (12.48340, 41.89190)]
FORA = [(12.48400, 41.89640), (12.48500, 41.89655), (12.48620, 41.89595), (12.48720, 41.89505), (12.48790, 41.89400), (12.48812, 41.89295), (12.48785, 41.89232),
        (12.48745, 41.89200), (12.48660, 41.89260), (12.48560, 41.89330), (12.48470, 41.89352), (12.48400, 41.89480), (12.48372, 41.89580)]
CAPITOL = [(12.48180, 41.89262), (12.48232, 41.89290), (12.48305, 41.89222), (12.48298, 41.89170), (12.48240, 41.89150), (12.48172, 41.89205)]
BOARIUM = [(12.48085, 41.88945), (12.48165, 41.88968), (12.48225, 41.88915), (12.48205, 41.88862), (12.48150, 41.88838), (12.48095, 41.88862)]
HOLITORIUM = [(12.47985, 41.89125), (12.48050, 41.89150), (12.48090, 41.89085), (12.48030, 41.89055)]
# the crowded city between the hills and the river, and across it: the town round the plan stands closer here
CROWDED = [(12.4712, 41.8985), (12.4790, 41.9010), (12.4870, 41.9000), (12.4885, 41.8955), (12.4893, 41.8918), (12.4880, 41.8905), (12.4850, 41.8902), (12.4842, 41.8880),
           (12.4850, 41.8868), (12.4885, 41.8862), (12.4925, 41.8853), (12.4938, 41.8838), (12.4905, 41.8815), (12.4850, 41.8800), (12.4775, 41.8785), (12.4735, 41.8820), (12.4700, 41.8870), (12.4695, 41.8930)]


def features(ll, back, to_m, taken=()):
    """The features rome_lanciani_trace.py adds. ll: pixel -> [lng, lat]; back: metres -> GeoJSON; to_m: lng/lat -> metres.
    taken: ground of the plan (metres) no lane of ours crosses."""
    out = []

    def feat(geom, **pr):
        out.append(dict(type='Feature', properties=pr, geometry=geom))

    def poly(pts):
        return Polygon([to_m(p) for p in pts]).buffer(0)

    M = lambda px: to_m(ll(*px))  # noqa: E731
    circ = Polygon([M(cpx(*p)) for p in circus_outline()])
    feat(back(circ), kind='landmark', late=True, name='Circus Maximus', height_m=CIRCUS['height'], build='circus')
    marks, added = [circ], []
    import rome_forum
    fora_sites = {'Forum Romanum': [], 'Imperial fora': [], 'Temple of Jupiter on the Capitoline': []}
    for p in palaces() + rome_forum.monuments(ll):
        g = Polygon([M(at(p['o'], p['bearing'], *q)) for q in p['outline']])
        assert g.is_valid, p['name']
        (added if p['name'] in LATER or p.get('part') == 'fora' else marks).append(g)
        if p.get('part') == 'fora':
            fora_sites['Temple of Jupiter on the Capitoline' if 'Jupiter' in p['name'] else 'Imperial fora' if p['o'] == rome_forum.FORA_O or p['bearing'] == rome_forum.FORA_B + 90 or 'Markets' in p['name'] else 'Forum Romanum'].append(g.buffer(2.5, join_style=2))
        feat(back(g), kind='landmark', late=True, name=p['name'], height_m=float(p['height']), build='near', **({'open': True} if p['name'] in GARDEN_COURTS else {}), parts=p['parts'], bearing=p['bearing'], **({'part': p['part']} if p.get('part') else {}),
             at=ll(*p['o'])[:2], stand=ll(*at(p['o'], p['bearing'], *p['stand']))[:2])
    # open ground: paved round the great buildings, green on the hill
    built = unary_union(marks)
    opened = {'Forum Romanum': FORUM, 'Imperial fora': FORA, 'Temple of Jupiter on the Capitoline': CAPITOL, 'Forum Boarium': BOARIUM, 'Forum Holitorium': HOLITORIUM}
    fora = []
    for name, pts in opened.items():
        g = unary_union([poly(pts)] + fora_sites.get(name, []))
        for f in fora:
            g = g.difference(f.buffer(0.5))
        fora.append(g)
        feat(back(g), kind='open', look='paved', name=name, site=name in ('Forum Romanum', 'Imperial fora', 'Temple of Jupiter on the Capitoline'))
    # the hill: from the foot of the Domus Tiberiana's arches to the Circus's street, and to the street under the Caelian
    hill = Polygon([M(ppx(*q)) for q in ((-200, 262), (-60, 272), (60, 262), (110, 190), (150, 150))] + [M(cpx(-395, -88)), M(cpx(-4, -88)), M((850, 2640))] +
                   [M(q) for q in ((985, 2480), (1020, 2340), (1068, 2130), (1095, 1990), (1120, 1870), (1130, 1790), (1080, 1690), (1010, 1545), (840, 1475), (700, 1440), (520, 1390), (330, 1330))]).buffer(0)
    feat(back(hill), kind='open', look='garden', name='Palatine')
    # a paved band round the Circus: the street Lanciani draws on both sides, and the open ground before the gates
    band = Polygon([M(cpx(*p)) for p in circus_outline(11.0)]).buffer(0)
    front = Polygon([M(cpx(*p)) for p in ((-524, -70), (-524, 70), (-560, 60), (-560, -60))])
    feat(back(unary_union([band, front]).buffer(0)), kind='open', look='paved', name='Streets round the Circus Maximus')
    # the Clivus Argentarius, out of the Forum between the Capitoline and Caesar's forum, on to the Porta Fontinalis and the
    # Via Lata (docs/city-plans.md, the Forum Romanum). Its line is ours, drawn along today's street of that name
    clivus = [(12.48462, 41.89322), (12.48450, 41.89355), (12.48432, 41.89383), (12.48410, 41.89420), (12.48372, 41.89470), (12.48322, 41.89520), (12.48270, 41.89570), (12.48235, 41.89640)]
    kx = 111320 * math.cos(math.radians(41.894)) / 110574
    strip = LineString([((x - 0.0001) * kx, y) for x, y in clivus]).buffer(11 / 110574, cap_style='flat')   # to the foot of the houses under the hill
    strip = Polygon([(x / kx, y) for x, y in strip.exterior.coords])
    feat(dict(type='Polygon', coordinates=[[list(q) for q in strip.exterior.coords]]), kind='open', look='paved', name='Clivus Argentarius')
    for g in [hill, band, front] + fora:
        feat(back(g), kind='clear')
    feat(back(poly(CROWDED).difference(hill)), kind='dense', name='The crowded city by the Tiber')

    def road(name, trace, pts):
        feat(dict(type='LineString', coordinates=[ll(*p)[:2] for p in pts]), kind='road', name=name, trace=trace)
    # (the two streets along the Circus are the paved band above; these carry them on to the street under the Caelian and the Via Appia)
    road('Street from the Circus to the Septizodium', 'paving', [cpx(83 * math.sin(t), -83 * math.cos(t)) for t in (0.75, 0.95)] + [(985, 2590)])
    road('Street from the Circus to the Porta Capena', 'line', [cpx(83 * math.sin(t), -83 * math.cos(t)) for t in (1.7, 1.55)] + [(960, 2790)])
    road('Clivus Palatinus', 'paving', [(838, 1430), (790, 1500), (755, 1600), (735, 1700)])
    # the lanes the rows of insulae round the Circus stand along, the Vicus Tuscus among them
    import rome_quarter
    out.extend(rome_quarter.features(ll, back, to_m, unary_union([hill, band, front, *fora, *taken]), cpx))
    # trees on the hill and in the palace gardens: ours, as every tree is
    rng = np.random.default_rng(211)
    trees = [(ppx(a, b), s, h) for a, b, s, h in ((-24, -63, 'cypress', 11), (-24, -86, 'cypress', 11), (0, -64, 'pine', 12), (8, -84, 'cypress', 12), (34, -64, 'cypress', 11), (50, -84, 'pine', 11), (66, -65, 'cypress', 12),
             (-34, 53, 'cypress', 9), (-34, 77, 'cypress', 9), (-4, 53, 'cypress', 9), (-4, 77, 'cypress', 9), (-140, 178, 'pine', 14), (-134, 230, 'pine', 15), (-60, 180, 'cypress', 13), (-58, 226, 'pine', 14), (-98, 178, 'cypress', 13), (-104, 232, 'cypress', 14))]
    free = hill.difference(built.buffer(7)).buffer(-5)
    x0, y0, x1, y1 = free.bounds
    placed = []
    while len(trees) + len(placed) < 66:
        q = Point(rng.uniform(x0, x1), rng.uniform(y0, y1))
        if free.contains(q) and all(q.distance(o) > 13 for o, _, _ in placed):
            placed.append((q, 'pine' if rng.random() < 0.55 else 'cypress', round(float(rng.uniform(9, 15)), 1)))
    later = unary_union(added).buffer(2.5)
    placed = [q for q in placed if not later.contains(q[0])]
    # the sliver of a house left beside the Septizodium, and three trees by the Sacred Way that the blocks of the town beyond the plan
    # used to stand on: drawn now, they would shift the number, and so the shape, of every tree of the town after them
    sept = next(p for p in palaces() if p['name'] == 'Septizodium')
    bare = [Polygon([at(sept['o'], sept['bearing'], a, b) for a, b in ring_of(-46, -40, -2, 4)])]
    feat(dict(type='Polygon', coordinates=[[ll(*q)[:2] for q in bare[0].exterior.coords]]), kind='bare')
    for lng, lat in ((12.488237, 41.891412), (12.488181, 41.891442), (12.488163, 41.891765)):
        d = 0.00002
        feat(dict(type='Polygon', coordinates=[[[lng - d, lat - d], [lng + d, lat - d], [lng + d, lat + d], [lng - d, lat + d], [lng - d, lat - d]]]), kind='bare')
    for p, s, h in trees:
        feat(dict(type='Point', coordinates=ll(*p)[:2]), kind='tree', after=True, species=s, height_m=float(h))
    for q, s, h in placed:
        feat(back(q), kind='tree', after=True, species=s, height_m=h)
    return out


# The Forum from over the temple of the deified Julius, along the square to the Capitoline: the eye by the Sacred Way
FORUM_EYE, FORUM_BEARING = (437.0, 1086.0), 302.0


def circus_json(ll):
    """plan.json `circus`: what resources/js/timemap/city/circus.js builds it from."""
    return dict(CIRCUS, origin=ll(*CIRCUS_O)[:2], outline=[ll(*cpx(*p))[:2] for p in circus_outline()])


# The view over the whole Circus from above the Aventine to the palaces: the eye 512 m south-west of its axis (metres of the Circus's frame).
VIEW_EYE, VIEW_BEARING = (-262.0, 512.0), 41.0


def view_eye(ll, to_m, colosseum):
    """The eye in metres east and north of the Colosseum's middle (hero_view)."""
    e, c = to_m(ll(*cpx(*VIEW_EYE))), to_m(colosseum)
    return e[0] - c[0], e[1] - c[1]
