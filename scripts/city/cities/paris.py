"""Paris about 1380, under Charles V: the Ile de la Cite with Notre-Dame, the Palais and the bridges full of houses.

Notre-Dame, the Sainte-Chapelle and the towers of the Conciergerie stand where they stand; the two Chatelets, the Louvre of
Charles V, the houses on the bridges and the crossing spire of about 1250 are put back after the plans of J.-B. Lassus,
Viollet-le-Duc and A. Berty (Topographie historique du vieux Paris). Streets: the small ones that outlived Haussmann, from
OpenStreetMap, the rest by rule. The Seine keeps today's banks, which are straighter than the old ones. The Pont Saint-Michel
was being built (decided 1378, finished 1387): it is shown as a building site, without houses. The Grand-Pont is of stone, as the
Centre des monuments nationaux and the Atlas historique de Paris have it; single houses, on land and on the bridges, are invented."""
import math
import random

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from common import City, basilica, church, court_palace, footprint, polys, rect

C = City('paris', 'Paris', 1380, (2.3468, 48.8550), pad=(0.0195, 0.0125), seed=37)
C.terrain = dict(smooth_m=90, bank_m=5)
C.credits = 'Monuments after Viollet-le-Duc, Lassus and Berty; streets and river © OpenStreetMap contributors, Overture Maps. Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='standing buildings, plans of the 19th century', certain='Notre-Dame, Sainte-Chapelle, Palais towers, bridge sites', invented='the single houses, most lanes')
STONE, PALE, LEAD, SLATE, TILE = '#f3e6cc', '#fbf3e2', '#a9b4c0', '#8f98a6', '#c9826a'
C.river = unary_union([p for p in polys(C.osm_water(subtypes=('river',))) if p.area > 20000]).buffer(0)

(nx, ny), NL, NW, NB = C.find('^Cathédrale Notre-Dame de Paris')
F = NB + 180 if NB < 180 and math.sin(math.radians(NB)) > 0 else NB          # +a towards the west front
OLD = '#e3cfa8'                                     # its stone a tone deeper than the town's: over 700 m the air takes the rest
nd = [dict(t='box', a=-4, la=104, lb=13.4, y0=0, y1=33, c=OLD, roof='gable', rise=10.5, rc=LEAD, over=0.4, win=dict(w=2.6, h=8, step=6, y=22, shape='pointed')),
      dict(t='box', a=-6, b=11.6, la=100, lb=10, y0=0, y1=20, c=OLD, roof='flat', rc=LEAD, win=dict(w=2.2, h=5, step=6, y=12.4, shape='pointed')), dict(t='box', a=-6, b=-11.6, la=100, lb=10, y0=0, y1=20, c=OLD, rc=LEAD, win=dict(w=2.2, h=5, step=6, y=12.4, shape='pointed')),
      dict(t='box', a=-6, b=19.5, la=98, lb=6, y0=0, y1=10.5, c=OLD, rc=LEAD, win=dict(w=2.6, h=6, step=6, y=3, shape='pointed')), dict(t='box', a=-6, b=-19.5, la=98, lb=6, y0=0, y1=10.5, c=OLD, rc=LEAD, win=dict(w=2.6, h=6, step=6, y=3, shape='pointed')),
      dict(t='box', a=-8, la=14, lb=48, y0=0, y1=33, c=OLD, roof='gableb', rise=10.5, rc=LEAD, over=0.2),
      dict(t='cyl', a=-56, r=6.8, n=12, y0=0, y1=33, c=OLD, win=dict(w=1.8, h=8, step=9, y=22, shape='pointed')), dict(t='cone', a=-56, r=7.2, y0=33, h=10.5, n=12, c=LEAD),
      dict(t='cyl', a=-56, r=16, n=14, y0=0, y1=20, c=OLD, win=dict(w=2, h=5, step=9, y=12, shape='pointed')), dict(t='cyl', a=-56, r=22, n=14, y0=0, y1=10.5, c=OLD, win=dict(w=2.4, h=5.4, step=9, y=3, shape='pointed')),
      dict(t='cyl', a=-8, r=2.2, n=8, y0=42, y1=52, c=LEAD), dict(t='cone', a=-8, r=2.5, y0=52, h=26, n=8, c=LEAD)]
for s in (-1, 1):
    nd += [dict(t='box', a=54, b=s * 13.6, la=13, lb=14, y0=0, y1=43, c=OLD),
           dict(t='box', a=54, b=s * 13.6, la=10.6, lb=11.4, y0=43, y1=68, c=OLD, win=dict(w=2.9, h=18, step=4.6, n=2, y=46, shape='pointed', c='#4d4038', frame=PALE)), dict(t='box', a=54, b=s * 13.6, la=11.6, lb=12.4, y0=68, y1=69.4, c=PALE)]   # the belfries stand back a little from the front below them: two towers, with sky between
    for k in range(9):                                # flying buttresses: a pier outside and the arch as two pen lines and a thin web
        a = 40 - k * 11
        nd += [dict(t='box', a=a, b=s * 23.4, la=1.5, lb=3.2, y0=0, y1=20, c=OLD), dict(t='cone', a=a, b=s * 23.4, r=1.3, y0=20, h=4, n=4, c=OLD), dict(t='rope', a0=a, b0=s * 22, y0=18.5, a1=a, b1=s * 6.8, y1=29, cls='corner'), dict(t='rope', a0=a, b0=s * 22, y0=16.5, a1=a, b1=s * 6.8, y1=27, cls='corner')]
nd += [dict(t='box', a=54, la=12.6, lb=13.4, y0=0, y1=43, c=OLD),
       dict(t='arcade', a0=61.4, b0=-20.6, a1=61.4, b1=20.6, y0=33.5, y1=43, bays=18, d=1, shape='pointed', oh=7, c=PALE)]
# the west front as it still stands: three deep doors, the gallery of 28 kings, the rose between two pairs of windows, buttresses that divide it in three
nd += [dict(t='box', a=54 + x * 5.3, b=e * 13.6 + z * 5.7, la=1.6, lb=1.6, y0=43, y1=67.5, c=OLD, plain=True) for e in (-1, 1) for x in (-1, 1) for z in (-1, 1)]
GLASS, SHADE = '#6f7f9f', '#cdb48a'


def pointed(w, hs, h, n=6):
    """A pointed opening as an outline: w wide, straight to hs, its point at h: two arcs that meet (the rise over half the width)."""
    r = max(h - hs, w * 0.56)
    c = (r * r - w * w / 4) / w                 # each arc's middle lies this far past the middle line, on the other side
    R, e = w / 2 + c, math.asin(min(1, r / (w / 2 + c)))
    side = [(R * math.cos(e * k / n) - c, hs + R * math.sin(e * k / n)) for k in range(n + 1)]
    return [[round(x, 2), round(y, 2)] for x, y in [(w / 2, 0)] + side + [(-x, y) for x, y in side[-2::-1]] + [(-w / 2, 0)]]


def rose(at, turn, y, r):
    """A rose window: a pale ring, dark glass, its stone petals in two rings."""
    ring = lambda q, n: [[round(q * math.cos(2 * math.pi * k / n), 2), round(q * math.sin(2 * math.pi * k / n), 2)] for k in range(n)]
    out = [dict(t='plate', **at(0.12), y=y, turn=turn, d=0.5, c=PALE, pts=ring(r * 1.12, 28)), dict(t='plate', **at(0.4), y=y, turn=turn, d=0.05, c='#efdfbd', pts=ring(r, 28))]
    for n, r0, r1 in ((12, 0.27, 0.6), (24, 0.66, 0.95)):
        for k in range(n):
            t, half = 2 * math.pi * (k + 0.5) / n, math.pi / n * 0.74
            petal = [(r0, -half * 0.7), (r0 + (r1 - r0) * 0.65, -half), (r1, 0), (r0 + (r1 - r0) * 0.65, half), (r0, half * 0.7)]
            out.append(dict(t='plate', **at(0.46), y=y, turn=turn, d=0.03, c=GLASS if (k + n // 12) % 3 else '#8d6f86', pen='hair', pts=[[round(r * q * math.cos(t + e), 2), round(r * q * math.sin(t + e), 2)] for q, e in petal]))
    return out + [dict(t='plate', **at(0.46), y=y, turn=turn, d=0.03, c=GLASS, pen='hair', pts=ring(r * 0.2, 12))]


west = lambda b: lambda out: dict(a=round(60.5 + out, 3), b=b)
nd += [dict(t='box', a=61, b=b, la=2.2, lb=2.6, y0=0, y1=43, c=OLD, plain=True) for b in (-19.4, -6.9, 6.9, 19.4)]
# carved figures as they stand on the front, cut flat and drawn: robes to the ground, a head, some with a crown, a staff, a book or a hand raised
FIGURES = [
    [[0.13, 0], [0.12, 0.4], [0.15, 0.68], [0.12, 0.78], [0.05, 0.81], [0.075, 0.87], [0.07, 0.93], [0.1, 1.0], [0.04, 0.96], [0, 1.01], [-0.04, 0.96], [-0.1, 1.0], [-0.07, 0.93], [-0.075, 0.87], [-0.05, 0.81], [-0.13, 0.77], [-0.16, 0.6], [-0.1, 0.5], [-0.14, 0]],
    [[0.15, 0], [0.11, 0.45], [0.14, 0.62], [0.2, 0.7], [0.21, 0.92], [0.17, 0.92], [0.15, 0.76], [0.1, 0.79], [0.05, 0.81], [0.07, 0.9], [0.03, 0.96], [-0.03, 0.96], [-0.07, 0.9], [-0.05, 0.81], [-0.13, 0.77], [-0.15, 0.55], [-0.11, 0.3], [-0.12, 0]],
    [[0.12, 0], [0.13, 0.5], [0.15, 0.74], [0.05, 0.8], [0.08, 0.85], [0.06, 0.93], [0.09, 0.99], [0, 0.97], [-0.09, 0.99], [-0.06, 0.93], [-0.06, 0.84], [-0.04, 0.8], [-0.14, 0.75], [-0.19, 0.62], [-0.17, 0.98], [-0.2, 0.98], [-0.21, 0.02], [-0.18, 0.02], [-0.18, 0.5], [-0.12, 0.45], [-0.14, 0]],
    [[0.14, 0], [0.12, 0.35], [0.17, 0.5], [0.16, 0.72], [0.05, 0.8], [0.06, 0.84], [0.075, 0.9], [0.04, 0.97], [-0.04, 0.97], [-0.08, 0.88], [-0.04, 0.8], [-0.15, 0.74], [-0.14, 0.58], [-0.1, 0.4], [-0.13, 0]],
]


def figure(k, a, b, y, h, c, flip=False, folds=True, wide=1.0):
    """One of them, h high, before a wall that looks along +a; its folds are two pen lines, its arms a third."""
    g = -1 if flip else 1
    pts = [[round(g * x * h * wide, 2), round(v * h, 2)] for x, v in FIGURES[k % 4]]
    line = lambda x0, y0, x1, y1: dict(t='rope', a0=a + 0.1, b0=round(b + g * x0 * h * wide, 2), y0=round(y + y0 * h, 2), a1=a + 0.1, b1=round(b + g * x1 * h * wide, 2), y1=round(y + y1 * h, 2), cls='hair')
    return [dict(t='plate', a=a, b=b, y=y, turn=90, d=0.14, c=c, pen='fine', pts=pts[::g])] + ([line(0.03, 0.03, 0.05, 0.5), line(-0.05, 0.03, -0.02, 0.45), line(-0.1, 0.62, 0.09, 0.56)] if folds else [])


STONES = (PALE, '#efdcb4', '#f7ecd4', '#e8d3a8')
for b, w, h in ((-13.1, 8.6, 12.4), (0, 10.2, 13.8), (13.1, 8.6, 12.4)):          # the doors: arch in arch, a judge and his court over them, saints in the jambs, two leaves and the post between
    hs, F0 = h * 0.45, lambda k: round(60.72 + 0.09 * k, 3)
    for k, (f, c) in enumerate(((1, PALE), (0.92, SHADE), (0.86, PALE), (0.78, SHADE), (0.72, PALE), (0.64, SHADE), (0.58, '#f7ecd4'))):
        nd.append(dict(t='plate', a=F0(k), b=b, y=0, turn=90, d=0.3, c=c, pts=pointed(w * f, hs, hs + (h - hs) * f)))
        if k in (1, 3):                        # the small carved figures of the arch, as strokes across its ring
            o, i = ([p for p in pointed(w * q, hs, hs + (h - hs) * q, 9)[2:-2]] for q in (f, f - 0.055))
            nd += [dict(t='rope', a0=F0(k) + 0.17, b0=round(b + p[0], 2), y0=p[1], a1=F0(k) + 0.17, b1=round(b + q[0], 2), y1=q[1], cls='hair') for p, q in zip(o, i)]
    at_ = F0(6) + 0.24
    lintel = h * 0.44
    nd += [dict(t='plate', a=at_ - 0.02, b=b, y=lintel, turn=90, d=0.12, c=SHADE, pen='fine', pts=[[w * 0.285, 0], [w * 0.285, h * 0.1], [-w * 0.285, h * 0.1], [-w * 0.285, 0]])]
    for k in range(9):
        nd += figure(k * 3 + int(b), at_ + 0.08, round(b + (k - 4) * w * 0.06, 2), round(lintel + 0.06, 2), h * 0.088, STONES[k % 3], flip=k % 2 == 1, folds=False, wide=1.2)
    y1 = lintel + h * 0.105
    nd += [dict(t='plate', a=at_, b=b, y=y1, turn=90, d=0.1, c='#e3cda0', pen='fine', pts=[[round(w * 0.088 * math.sin(q), 2), round(h * 0.125 * (1 - math.cos(q)), 2)] for q in [2 * math.pi * j / 14 for j in range(14)]])]
    nd += figure(1, at_ + 0.12, b, round(y1 + h * 0.02, 2), h * 0.2, '#fbf3e2', wide=1.35)
    for e in (-1, 1):
        nd += figure(0, at_ + 0.06, round(b + e * w * 0.135, 2), round(y1, 2), h * 0.14, PALE, flip=e < 0, wide=1.3) + figure(3, at_ + 0.06, round(b + e * w * 0.205, 2), round(y1, 2), h * 0.095, '#efdcb4', flip=e > 0, folds=False, wide=1.4)
        lw, lh, c0 = w * 0.125, lintel - 0.12, round(b + e * w * 0.147, 2)          # a leaf: boards, and the iron scrolls of its hinges
        nd.append(dict(t='plate', a=at_, b=c0, y=0, turn=90, d=0.1, c='#8a6446', pts=[[round(lw, 2), 0], [round(lw, 2), round(lh, 2)], [round(-lw, 2), round(lh, 2)], [round(-lw, 2), 0]]))
        nd += [dict(t='rope', a0=at_ + 0.07, b0=round(c0 + q * lw, 2), y0=0.1, a1=at_ + 0.07, b1=round(c0 + q * lw, 2), y1=round(lh, 2), cls='hair') for q in (-0.6, -0.2, 0.2, 0.6)]
        for y in (0.2, 0.52, 0.84):
            nd.append(dict(t='plate', a=at_ + 0.06, b=c0, y=round(lh * y, 2), turn=90, d=0.05, c='#4d4038', pen=False, pts=[[round(e * p * lw, 2), q] for p, q in [(0.98, -0.07), (0.98, 0.07), (0.2, 0.06), (-0.1, 0.32), (-0.42, 0.42), (-0.62, 0.28), (-0.4, 0.27), (-0.22, 0.05), (-0.86, 0.03), (-0.86, -0.03), (-0.22, -0.05), (-0.4, -0.27), (-0.62, -0.28), (-0.42, -0.42), (-0.1, -0.32), (0.2, -0.06)][::e]]))
        for k in range(3):                     # the saints in the jamb, each on its own small column
            s_ = round(b + e * w * (0.335 + 0.066 * k), 2)
            nd += [dict(t='plate', a=F0(6 - 2 * k) + 0.2, b=s_, y=0, turn=90, d=0.16, c=SHADE, pen='fine', pts=[[0.2, 0], [0.2, 1.5], [0.27, 1.62], [-0.27, 1.62], [-0.2, 1.5], [-0.2, 0]])]
            nd += figure(k + (2 if e > 0 else 0) + int(abs(b)), F0(6 - 2 * k) + 0.3, s_, 1.62, h * 0.24, STONES[(k + 1) % 3], flip=e > 0, wide=0.85)
    nd += figure(1, at_ + 0.2, b, 1.5, h * 0.23, PALE, wide=0.8)            # on the post
nd += [dict(t='box', a=61, la=2.4, lb=41.4, y0=14.1, y1=14.6, c=PALE, plain=True), dict(t='box', a=61, la=2.6, lb=41.6, y0=19.4, y1=20.6, c=PALE, plain=True), dict(t='plate', **west(0)(1.5), y=14.6, turn=90, d=0.1, c='#a98f69', pen=False, pts=[[20.4, 0], [20.4, 4.8], [-20.4, 4.8], [-20.4, 0]])]
for k in range(28):
    b = round(-19.6 + 39.2 * k / 27, 2)
    nd += figure((k * 7) % 5, 62.25, b, 14.6, 4.15, STONES[(k * 3) % 4], flip=k % 3 == 1, wide=0.95)
nd += [dict(t='rope', a0=62.35, b0=round(-20.3 + 39.2 * k / 27, 2), y0=14.6, a1=62.35, b1=round(-20.3 + 39.2 * k / 27, 2), y1=19.4, cls='fine') for k in range(29)]
nd += rose(west(0), 90, 27, 4.8)
for b in (-13.1, 13.1):                         # two lights and a small round one under one arch
    nd += [dict(t='plate', **west(b)(0.14), y=21, turn=90, d=0.3, c=PALE, pts=pointed(8.4, 6.2, 11.6)), dict(t='plate', **west(b)(0.3), y=21.2, turn=90, d=0.06, c='#ecd9b2', pts=pointed(7.3, 5.8, 10.6))]
    nd += [dict(t='plate', **west(b + e * 1.7)(0.36), y=21.4, turn=90, d=0.05, c='#5d6680', pts=pointed(2.5, 4.4, 6.6)) for e in (-1, 1)] + [dict(t='plate', **west(b)(0.36), y=29.2, turn=90, d=0.05, c='#5d6680', pts=[[round(0.95 * math.cos(k * math.pi / 6), 2), round(0.95 * math.sin(k * math.pi / 6), 2)] for k in range(12)])]
for e in (-1, 1):                               # the great roses of the transept
    nd += rose(lambda out, e=e: dict(a=-8, b=round(e * (24 + out), 3)), 0, 24.5, 6)
C.mark('Notre-Dame', (nx, ny), F, nd, 78, c=STONE, on='low')
u = (math.sin(math.radians(F)), math.cos(math.radians(F)))
C.square(rect(nx + u[0] * 81, ny + u[1] * 81, 37, 37, F), 'Parvis Notre-Dame')     # 35 m a side in the Middle Ages (city-plans.md, round 43)

# behind the choir the island ended in an open mound, the Motte-aux-Papelards, of rubble from the building of the cathedral (13th century); on the
# river side stood the bishop's palace of about 1170, joined to the church by a gallery. Its form and place along the water, and the garden, are a guess
nd_ = lambda a, b: (nx + u[0] * a + math.cos(math.radians(F)) * b, ny + u[1] * a - math.sin(math.radians(F)) * b)
C.mark("Bishop's palace", nd_(-8, -42), F, [dict(t='box', a=0, la=46, lb=11, y0=0, y1=9.5, c=STONE, roof='gable', rise=6, rc=SLATE, over=0.3, win=dict(w=1.4, h=3.4, step=5, y=[1.6, 5.4], shape='pointed')), dict(t='box', a=25, la=9, lb=13, y0=0, y1=13, c=STONE, merlon='step', win=dict(w=1.1, h=2.4, step=4, y=[2, 8], shape='pointed')), dict(t='box', a=6, b=12, la=5, lb=13, y0=0, y1=7.5, c=OLD, roof='gableb', rise=3, rc=SLATE, over=0.2)], 16, c=STONE, on='low')
NEUVE = (nd_(99, 0), nd_(205, 0))
C.street(list(NEUVE), 'main', 6)     # the Rue Neuve Notre-Dame, straight and 6 m wide, cut by the bishop who began the cathedral
C.mark('Hotel-Dieu', nd_(84, -32), F, [dict(t='box', a=0, la=44, lb=13, y0=0, y1=8, c=STONE, roof='gable', rise=8, rc=SLATE, over=0.3, win=dict(w=1.5, h=3.6, step=4.6, y=3, shape='pointed')), dict(t='box', a=25.5, la=8, lb=11, y0=0, y1=11, c=PALE, roof='gableb', rise=7, rc=SLATE, over=0.2, win=dict(w=2, h=5, step=5, y=3.5, shape='pointed'))], 18, c=STONE, on='low')
C.mark('Stones before the cathedral', nd_(65.5, 0), F, [dict(t='turned', a=0, b=b, n=8, c=STONE, p=[[0.26, 0], [0.24, 0.8, 1], [0.16, 0.95], [0.02, 1.0]]) for b in range(-16, 17, 4) if b], 1, c=STONE, on='low', loose=True)
C.mark('Fountain of the parvis', nd_(72, 13), F, [dict(t='cyl', a=0, b=0, r=1.7, n=8, y0=0, y1=0.9, c=PALE), dict(t='cyl', a=0, b=0, r=1.4, n=8, y0=0.8, y1=0.93, c='#8fc0cc'), dict(t='turned', a=0, b=0, n=10, c=PALE, p=[[0.45, 0.9, 1], [0.3, 1.15, 1], [0.27, 2.3, 1], [0.62, 2.55, 1], [0.62, 2.7, 1], [0.24, 2.95, 1], [0.2, 3.2], [0.02, 3.5]])], 3.4, c=PALE, on='low')
C.square(Polygon([nd_(-84, -52), nd_(-84, 30), nd_(-205, 40), nd_(-205, -40)]).intersection(C.frame.difference(C.river.buffer(4))), 'Motte-aux-Papelards', garden=True)
C.square(Polygon([nd_(-80, -54), nd_(-80, -26), nd_(-34, -26), nd_(-34, -54)]).difference(C.river.buffer(4)), "The bishop's garden", garden=True)
for a_, b_, h_ in ((-92, -28, 8), (-104, 8, 9), (-122, -22, 7), (-140, 14, 8), (-66, -42, 6), (-52, -38, 6)):
    C.tree(*nd_(a_, b_), 'broadleaf', h_)

# ---- the Palais
(sx, sy), SL, SW, SB = C.find('Sainte-Chapelle')
SB = F
ch = [dict(t='box', la=30, lb=12.5, y0=0, y1=29, c=STONE, roof='gable', rise=11, rc=SLATE, over=0.3, win=[dict(w=3.2, h=14, step=5.8, y=11, shape='pointed', c='#7d86a8'), dict(w=2.4, h=3, step=5.8, y=2.5, shape='pointed')]), dict(t='cyl', a=-15, r=6.2, n=10, y0=0, y1=29, c=STONE, win=dict(w=2, h=14, step=9, y=11, shape='pointed', c='#7d86a8')), dict(t='cone', a=-15, r=6.5, y0=29, h=11, n=10, c=SLATE), dict(t='cone', a=-2, r=1.5, y0=39, h=35, n=8, c=LEAD)]
ch += [dict(t='box', a=-13 + k * 5.7, b=s * 7.3, la=1.3, lb=2, y0=0, y1=29, c=PALE, roof='pyramid', rise=5, rc=PALE, over=0) for k in range(6) for s in (-1, 1)]
C.mark('Sainte-Chapelle', (sx, sy), SB, ch, 75, c=STONE, on='low')
hx, hy = C.m(2.34580, 48.85605)
C.mark('Great Hall of the Palais', (hx, hy), F + 90, [dict(t='box', b=s * 7.2, la=66, lb=14.4, y0=0, y1=17, c=STONE, roof='gable', rise=12, rc=SLATE, win=dict(w=2.4, h=7, step=8, y=7, shape='pointed')) for s in (-1, 1)], 29, c=STONE, on='low')
for k, (lng, lat, r, h, cone) in enumerate(((2.34515, 48.85665, 6, 26, 15), (2.34545, 48.85660, 5.4, 26, 15), (2.34440, 48.85655, 5.6, 22, 13))):
    C.mark(f'Tower of the Palais {k + 1}', C.m(lng, lat), 0, [dict(t='cyl', r=r, n=14, y0=0, y1=h, c=PALE, merlon=None, win=dict(w=0.9, h=1.8, step=9, y=[10, 18])), dict(t='cone', r=r + 0.7, y0=h, h=cone, n=14, c=SLATE)], h + cone, c=PALE, on='low')
C.mark('Clock tower of the Palais', C.m(2.34635, 48.85625), F, [dict(t='box', la=8.4, lb=8.4, y0=0, y1=33, c=STONE, win=dict(w=1.2, h=3, step=9, y=[14, 24], shape='pointed')), dict(t='box', la=9.6, lb=9.6, y0=33, y1=37, c=PALE, roof='pyramid', rise=10, rc=SLATE)], 47, c=STONE, on='low')

# ---- the two Chatelets and the Louvre
def castle(L, W, h, r, th, c=STONE, keep=None, gate=None):
    p = court_palace(L, W, h, 1, 1, max(6, min(L, W) * 0.24), c, 'square', dict(w=1.1, h=2.2, step=8, y=h * 0.55, shape='pointed'))
    for sa in (-1, 1):
        for sb in (-1, 1):
            if sb == gate:      # this side's towers stand close by its gate, not at the corners
                R = r + 0.8
                p += [dict(t='cyl', a=sa * (6.6 + R), b=sb * (W / 2 + 1.5), r=R, n=16, y0=0, y1=th - 2.2, c=c, win=dict(w=0.7, h=2, step=7, y=[7, 13], shape='rect')),
                      dict(t='cyl', a=sa * (6.6 + R), b=sb * (W / 2 + 1.5), r=R + 0.55, n=16, y0=th - 2.2, y1=th + 0.8, c=c, merlon='square'), dict(t='cone', a=sa * (6.6 + R), b=sb * (W / 2 + 1.5), r=R - 0.1, y0=th + 0.8, h=r * 2.4, n=16, c=SLATE)]
                continue
            p += [dict(t='cyl', a=sa * (L / 2 - 1), b=sb * (W / 2 - 1), r=r, n=12, y0=0, y1=th, c=c, win=dict(w=0.8, h=2, step=9, y=th * 0.6)), dict(t='cone', a=sa * (L / 2 - 1), b=sb * (W / 2 - 1), r=r + 0.6, y0=th, h=r * 2.3, n=12, c=SLATE)]
    if keep:
        p += [dict(t='cyl', r=keep[0], n=16, y0=0, y1=keep[1], c=PALE, merlon='square', win=dict(w=1, h=2.4, step=9, y=[12, 22])), dict(t='cone', r=keep[0] - 1.6, y0=keep[1], h=10, n=16, c=SLATE)]
    return p


# its gate stands across the end of the Rue Saint-Denis, a tower on each side of it
end, D = C.m(2.34722, 48.85785), 283
gate = (end[0] - math.sin(math.radians(13)) * 21, end[1] - math.cos(math.radians(13)) * 21)
C.mark('Grand Chatelet', gate, D, castle(34, 32, 17, 4.6, 24, gate=1) + [q for s, f in ((1, 2), (-1, 0)) for q in (
    # the gate: a pointed way through with its grating half down, slits and a barred window over it, a gallery on small arches under the teeth
    dict(t='iwan', b=s * 16.5, la=13, lb=5, y0=0, y1=16.4, w=5.4, h=8.6, face=[f], frame=PALE, fw=0.7, oc='#4d4038', grate='#a98258', marks=False, c=STONE, win=[dict(n=2, w=0.55, h=1.9, y=3.4, step=9, edge=1.6, shape='rect'), dict(n=3, w=1.05, h=2.3, y=10.6, step=4, edge=1.4, shape='pointed', frame=PALE, fw=0.3)]),
    dict(t='box', b=s * 16.5, la=14.4, lb=6.4, y0=16.4, y1=19.4, c=STONE, merlon='square', win=dict(w=0.5, h=1.1, y=17.3, step=2.9, shape='rect')))], 34, c=STONE, on='low',
       outline=footprint(castle(34, 32, 17, 4.6, 24, gate=1) + [dict(t='box', b=s * 16.5, la=13, lb=5) for s in (1, -1)], gate, D).buffer(0.6, join_style=2))
C.mark('Petit Chatelet', C.m(2.34636, 48.85215), F, castle(24, 22, 19, 4.6, 23), 33, c=STONE, on='low')
C.mark('The Louvre', C.m(2.33830, 48.86010), F, castle(78, 72, 22, 6, 32, PALE, (7.8, 33)), 46, c=PALE, on='low')

# ---- churches and the pillared house
for name, h, tw, fr in (('^Église Saint-Séverin', 20, (38, 1, 'spire', 0.3), 1), ('Saint-Julien-le-Pauvre', 13, None, 1), ('Saint-Merr[iy]', 19, (32, 1, 'pyramid', 0.3), 1), ('Saint-Germain.*Auxerrois', 21, (40, 1, 'spire', -0.1), 1), ('^Église Saint-Eustache', 14, None, 1), ('Saint-Gervais', 19, (36, 1, 'pyramid', -0.2), 1), ('Abbaye de Saint-Germain|Saint-Germain-des-Prés', 19, (44, 0.2, 'spire', 0.42), 1), ('Blancs-Manteaux', 15, None, 1)):
    try:
        (x, y), L, W, b = C.find(name)
    except SystemExit as e:
        print(e)
        continue
    L, W = min(L, 72), min(W, 30)
    C.mark(name.strip('^').split('|')[0].replace('Église ', '').replace('.', "'").replace('[iy]', 'i'), (x, y), b if math.sin(math.radians(b)) < 0 else b + 180, church(L, W, h, STONE, SLATE if h > 18 else TILE, tw, front=fr, rise=W * 0.32), h + 8, c=STONE, on='low')
gx, gy = C.m(2.35165, 48.85650)
C.square(Polygon([(gx - 40, gy - 45), (gx + 38, gy - 32), (gx + 30, gy + 34), (gx - 36, gy + 28)]), 'Place de Greve')
# the square ran down open to the river: the strand where the boats were unloaded, the town's chief port. How wide it was is a guess
C.square(Polygon([(gx - 40, gy - 43), (gx + 38, gy - 31), (gx + 34, gy - 50), (gx + 26, gy - 130), (gx - 74, gy - 118), (gx - 46, gy - 62)]).difference(C.river.buffer(3)), 'Port de Greve')
# the left bank's strand below the Tournelle, where the start view stands: carts and boats, no quay wall yet. Its width is a guess
TX, TY = C.m(2.3520, 48.8510)                         # where one stands
bank = LineString([C.m(2.3527, 48.8505), C.m(2.3520, 48.8510), C.m(2.3505, 48.8517), C.m(2.3496, 48.8521)])
bank = max(polys(bank.buffer(55).difference(C.river)), key=lambda p: -p.distance(Point(TX - 40, TY - 60)))
C.square(bank.intersection(C.river.buffer(33).union(Point(TX + 4, TY - 6).buffer(48))).difference(C.river.buffer(3)), 'Strand of the Tournelle')
C.mark('House of the pillars', (gx + 52, gy + 6), F, [dict(t='arcade', a0=8, b0=-16, a1=8, b1=16, y0=0, y1=5, bays=7, d=2)] + [dict(t='box', b=k * 8.2, la=16, lb=16, y0=0, y1=12, c=PALE, roof='gable', rise=9, rc=SLATE, win=dict(w=1.4, h=2.4, step=3.4, y=[6.4], shape='rect')) for k in (-1, 1)], 21, c=PALE, on='low')

# ---- the bridges, streets of houses over the water
def on_bridge(rng, k):
    """What differs from house to house on a bridge: three storeys, now and then two, the gable to the street and the river or the eaves, the pitch."""
    r, t = rng.random(), rng.random()
    floors = 2 if r < 0.12 else 3   # one height, nearly: the ends of high and low roofs behind each other made the heap
    ridge = 'side' if rng.random() < 0.88 else 'street'   # (12-24: four gables in ten made a heap of slopes of it, seen along the bridge from the gate)
    return dict(floors=floors, look=dict(floorH=round(2.6 + 0.2 * t, 2), roof=dict(gable=ridge, pitch=[44, 47] if ridge == 'side' else [48, 54], hip=0.3 if ridge == 'side' else 0), jetty=0.3, base=dict(share=0.35), extras=dict(stack=0.7)))


def bridge(name, a, b, n, w=17, houses=None, c=STONE, extra=0, wood=False):
    p, q = C.span(C.m(*a), C.m(*b), C.river)
    m, br, L = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), math.degrees(math.atan2(q[0] - p[0], q[1] - p[1])), math.dist(p, q) + extra
    part = dict(t='bridge', a0=-L / 2, b0=0, a1=L / 2, b1=0, w=w, y=7.6, low=5.6, hump=0.5, spans=n, pier=1.2 if wood else 5.5, foot=5, parapet=0.9, thick=0.9, spring=0.4, shape='beam' if wood else 'round', cut=not wood, cuty=3.4, c='#b0804f' if wood else c, road='#efe4d0', **(dict(piles=3) if wood else dict(paved=1.6)))
    more = {}
    if houses:
        part['kerb'] = 5.9     # metres of each side that the houses take, jetties and stalls with them (walks.py)
        more['houses'] = C.bridge_houses(m, br, part, dict(deep=5.0, wide=(5.4, 8.8), out=0.07, set_back=(0.35, 0.5)), ends=(1.2, 1.2), gaps=houses(L), seed=len(name) * 7 + 5, pick=on_bridge)
    C.mark(name, m, br, [part], 17 if houses else 9, c=c, on='low', outline=rect(*m, L, w + 1, br), **more)
    C.street([m, q], 'main', 8)
    return m, br, L


PP, ppb, _ = bridge('Petit-Pont', (2.34645, 48.85238), (2.34690, 48.85300), 3, houses=lambda L: [(L * 0.45, L * 0.45 + 3.4, 1)])
bridge('Pont au Change', (2.34655, 48.85615), (2.34722, 48.85722), 8, houses=lambda L: [(L * 0.3, L * 0.3 + 3.2, 1), (L * 0.66, L * 0.66 + 2.6, 1), (L * 0.52, L * 0.52 + 3.6, -1)])


def building_site(name, a, b, n, w=13):
    """The new stone bridge in its second or third year: one arch closed at the south bank, then piers of falling height in their
    timber staging. How far the work was in 1380 is not known; only its first and last year are."""
    p, q = C.span(C.m(*a), C.m(*b), C.river)
    m, br, L = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), math.degrees(math.atan2(q[0] - p[0], q[1] - p[1])), math.dist(p, q)
    span, wood, parts = L / n, '#b0804f', []
    parts.append(dict(t='box', a=-L / 2 + 1.5, la=5, lb=w, y0=0, y1=6.6, c=STONE))
    parts.append(dict(t='arch', a0=-L / 2 + 2, b0=0, a1=-L / 2 + span, b1=0, y1=6.6, w=span - 5, hs=1.0, d=w, shape='round', c=STONE))
    for i in range(1, n):
        s, h = -L / 2 + i * span, [6.6, 5.0, 3.4, 2.0][min(i - 1, 3)]
        parts.append(dict(t='box', a=s, la=4.6, lb=w, y0=0, y1=h, c=STONE))
        parts += [dict(t='cyl', a=s, b=e * w / 2, r=2.7, n=4, turn=0, y0=0, y1=min(h, 3.2), c=PALE) for e in (-1, 1)]
        if i < 3:      # the centring of the next arch: a trestle in the stream, beams from pier to pier, the staging's deck
            parts += [dict(t='box', a=s + span / 2 + j * 2.4, b=v, la=0.45, lb=0.45, y0=0, y1=h - 0.3, c=wood) for j in (-1, 1) for v in (-w / 2 + 1.2, 0, w / 2 - 1.2)]
            parts += [dict(t='box', a=s + span / 2, b=v, la=span - 4.4, lb=0.5, y0=h - 0.9, y1=h - 0.4, c=wood) for v in (-w / 2 + 1.2, 0, w / 2 - 1.2)]
            parts.append(dict(t='box', a=s + span / 2, la=span - 4.4, lb=w * 0.7, y0=h - 0.4, y1=h - 0.15, c=wood))
    C.mark(name, m, br, parts, 6, c=STONE, on='low', outline=rect(*m, L, 18, br))
    C.street([m, q], 'main', 8)     # the lane that will lead to it


building_site('Pont Saint-Michel, being built', (2.34434, 48.85375), (2.34480, 48.85430), 4)
bridge('Planks of Mibray', (2.34840, 48.85560), (2.34925, 48.85735), 14, 6, wood=True)

# ---- streets
town = Point(30, -10).buffer(520).difference(Point(1200, -300).buffer(690))
ile = max((p for p in polys(C.frame.difference(C.river)) if p.contains(Point(nx, ny))), key=lambda p: p.area)
K = dict(residential=('street', 4.6), pedestrian=('street', 4.6), living_street=('street', 4.2), unclassified=('street', 4.4))
C.street([C.m(2.34690, 48.85300), C.m(2.34790, 48.85460), C.m(2.34840, 48.85556)], 'main', 6.5)
C.street([C.m(2.34636, 48.85195), C.m(2.34560, 48.85040), C.m(2.34480, 48.84900)], 'main', 7)
DENIS = (C.m(2.34722, 48.85785), C.m(2.34800, 48.86000))
C.street(list(DENIS), 'main', 8)     # one of the great arteries, narrow to our eyes [S4]; no width found, 8 m is a guess
C.street([C.m(2.34928, 48.85745), C.m(2.35040, 48.86010)], 'main', 7)
C.osm_streets(town.difference(C.river.buffer(7)).difference(ile), K, min_len=30, gap=10)
# paved streets sank to a gutter down the middle [S1, S2], Saint-Denis paved first [S3]; that the other three had one too is a guess
for l in (DENIS, [C.m(2.34690, 48.85300), C.m(2.34790, 48.85460), C.m(2.34840, 48.85556)], [C.m(2.34636, 48.85195), C.m(2.34560, 48.85040), C.m(2.34480, 48.84900)], [C.m(2.34928, 48.85745), C.m(2.35040, 48.86010)]):
    C.gutter(l)
C.one_line(DENIS, 15)     # today's street runs a little askew of the old line: not a second street beside it
C.quarters(town.difference(box(-520, 60, -205, 320)), 1900, w=3.4, tilt=9, dead_ends=0.15)
# the Grand-Rue Saint-Denis, whose fronts carry the start view: narrow gabled houses, most of three storeys and a few of four or two [7, 8, 9]
C.street_row(DENIS, 8, seed=11)
C.street_row(NEUVE, 6, seed=5, floors=(2, 3, 2, 2, 3))
ext = town.difference(C.river.buffer(4)).difference(C.river.buffer(15).difference(ile.buffer(6)))   # open banks on both shores, houses to the water only on the island
ext = ext.difference(Polygon([C.m(2.3400, 48.8590), C.m(2.3438, 48.8561), C.m(2.3434, 48.8553), C.m(2.3400, 48.8570)]))
C.keep(Point(*nd_(547, 414)).buffer(3))     # a yard: here two crooked houses' roofs cut into each other (roofs-apart.test.js)
C.add(ext, kind='extent')
C.block(ext, floors_min=3, floors_max=5, shops=True)
west = ile.buffer(-4).intersection(box(-460, -100, -205, 300))
C.grove(west, 15, 'broadleaf', 10, 3)
isl = [p for p in polys(C.frame.difference(C.river)) if p.contains(Point(*C.m(2.3565, 48.8517)))]
if isl:
    C.grove(isl[0].buffer(-6), 34, 'poplar', 14, 8)
C.lot_scale = [0.72, 1.0, 0.4]
C.trees = dict(broadleaf=7, poplar=3)
ship = lambda lng, lat, b, m: dict(model=m, at=[lng, lat], bearing=b)
C.ships = [ship(2.3485, 48.8568, 118, 'river-boat'), ship(2.3500, 48.8564, 115, 'river-barge-sail'), ship(2.3520, 48.8556, 300, 'river-boat'), ship(2.3452, 48.8570, 112, 'river-boat'), ship(2.3530, 48.8509, 130, 'river-barge-sail'), ship(2.3474, 48.85235, 110, 'river-boat'), ship(2.3455, 48.8533, 120, 'river-boat'), ship(2.3427, 48.8577, 300, 'river-barge-sail')]
vw = lambda f, r: dict(at=C.ll((PP[0] - 14 + math.sin(math.radians(97)) * f + math.cos(math.radians(97)) * r, PP[1] + 8 + math.cos(math.radians(97)) * f - math.sin(math.radians(97)) * r)))
C.ships += [dict(vw(-18, -4), model='river-boat', bearing=118), dict(vw(8, 5), model='river-boat', bearing=95), dict(vw(14, -13), model='river-barge-sail', bearing=110)]
EYE = (gx - 4, gy + 5)
off = lambda b, r: C.ll((EYE[0] + math.sin(math.radians(b)) * r, EYE[1] + math.cos(math.radians(b)) * r))
C.ships += [dict(ship(*off(206, 94), 105, 'river-boat'), dry=True), dict(ship(*off(193, 104), 268, 'river-boat'), dry=True), ship(*off(200, 134), 285, 'river-boat'), ship(*off(184, 132), 110, 'river-boat'), ship(*off(196, 160), 296, 'river-barge-sail'), ship(*off(179, 176), 112, 'river-boat')]
tv = lambda f, r: C.ll((TX + math.sin(math.radians(314)) * f + math.cos(math.radians(314)) * r, TY + math.cos(math.radians(314)) * f - math.sin(math.radians(314)) * r))
C.ships += [dict(at=tv(24, 29), model='river-boat', bearing=306), dict(at=tv(37, 25), model='river-boat', bearing=318), dict(at=tv(47, 21), model='river-boat', bearing=128),
            dict(at=tv(72, 14), model='river-barge-sail', bearing=136), dict(at=tv(62, 40), model='river-boat', bearing=310), dict(at=tv(104, 10), model='river-boat', bearing=322), dict(at=tv(128, 14), model='river-barge-sail', bearing=318)]
dice = random.Random(1380)
C.cargo([Point(TX - dice.uniform(-25, 95), TY + dice.uniform(-20, 80)) for _ in range(900)], C.river, 14, clear=C.m(2.35155, 48.8513), kinds=('cask', 'cask', 'bale', 'basket'), near=(8, 19))
C.eye(nd_(200, 0), 20, (F + 180) % 360, pitch=80, fov=62, name='hero')   # down the Rue Neuve to the front of Notre-Dame
C.eye(nd_(98, 4), 6, (F + 176) % 360, pitch=80, fov=62, name='doors')   # on the square before Notre-Dame: its three doors and the kings over them
C.eye(C.m(2.35155, 48.8513), 13, 316, pitch=80, fov=62, name='river')   # over the strand of the left bank: houses, boats, the small arm of the Seine and Notre-Dame, its choir, its spire and both towers
C.eye(EYE, 19, 201, pitch=80, fov=42, name='greve')   # over the Place de Greve and its strand: the boats, the Seine and Notre-Dame over the houses of the island
C.eye(C.m(2.34756, 48.85879), 27, 191, pitch=80, fov=40, name='saint-denis')   # over the gables of the Rue Saint-Denis: the gate of the Chatelet, Notre-Dame and the Sainte-Chapelle on the island behind it
C.view((PP[0] - 14, PP[1] + 8), None, bearing=97, zoom=18.95, pitch=79.6, fov=58, name='petit-pont', wide=1.04)
C.view((60, 10), None, bearing=60, zoom=16.4, pitch=60)
C.sign('paris-notre-dame', 'Notre-Dame of Paris', (nx, ny), F, [p for p in nd if p['t'] not in ('rope', 'plate')], 128, 1250, None, c=STONE, tall=1.0)
C.stands = (1345, 1560)
C.write()
