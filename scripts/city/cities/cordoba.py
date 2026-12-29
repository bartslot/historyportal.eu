"""Cordoba about 1000, capital of al-Andalus: the Great Mosque just after al-Mansur's last widening, and the Roman bridge.

The mosque stands on its own footprint (without the cathedral built into its middle after 1523 and with the square minaret of
Abd al-Rahman III, 951, about 47 m, after F. Hernandez). The bridge keeps its Roman line and sixteen arches. The lanes of the
old town are largely still those of the Muslim city (OpenStreetMap). The caliphs' Alcazar west of the mosque is a guess at
its form. Single houses are invented by rule. The river mill (Albolafia, 1136) and the Calahorra tower's present shape (1369)
are later."""
import math
import random

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from common import City, court_palace, minaret, polys, rect

C = City('cordoba', 'Córdoba', 1000, (-4.7788, 37.8797), pad=(0.0175, 0.014), seed=59)
C.terrain = dict(smooth_m=80, bank_m=5)
C.credits = 'Mosque and bridge on their footprints; minaret after F. Hernandez; streets and river © OpenStreetMap contributors, Overture Maps. Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='standing buildings, excavations', certain='mosque, minaret, bridge, main lanes', invented='the single houses, the form of the Alcazar')
STONE, PALE, WHITE, TILE, RED = '#f0d9ac', '#f8ead0', '#fffaf0', '#dda27a', '#d98a6a'
C.river = unary_union([p for p in polys(C.osm_water(subtypes=('river',))) if p.area > 8000]).buffer(0)

(mx, my), L, W, B = C.find('^Mezquita|Mosque-Cathedral|Mezquita-Catedral')
B = 151.0                                             # +a towards the river and the prayer wall
at = lambda a, b: (mx + math.sin(math.radians(B)) * a + math.cos(math.radians(B)) * b, my + math.cos(math.radians(B)) * a - math.sin(math.radians(B)) * b)
hall, court = 114, 60
n = 19
aw = (W - 4) / n
ho = L / 2 - hall / 2
mq = [dict(t='box', a=ho, la=hall, lb=W, y0=0, y1=9.4, c=STONE, pilasters=dict(step=14, w=3, d=1.5), merlon='step', win=dict(w=2.4, h=4.4, step=14, y=1, shape='horseshoe', c='#8f6a4c', frame=RED, stripe=PALE, fw=1.0))]
mq += [dict(t='box', a=ho, b=round(-W / 2 + 2 + aw * (k + 0.5), 2), la=hall - 3, lb=round(aw - 1.1, 2), y0=9.2, y1=10, c=PALE, roof='gable', rise=2.3, rc=TILE, over=0.1) for k in range(n)]
mq += [dict(t='box', a=ho + hall / 2 - 7, b=-W / 2 + 2 + aw * 7.5 + s, la=9, lb=9, y0=10, y1=14, c=PALE, roof='pyramid', rise=3, rc=TILE, over=0.2, win=dict(w=0.9, h=1.8, step=2.4, y=11.2, shape='horseshoe')) for s in (-10, 0, 10)]
mq += [dict(t='box', a=ho - 4, b=-W / 2 + 2 + aw * 7.5, la=10, lb=9, y0=10, y1=14.5, c=PALE, roof='pyramid', rise=3, rc=TILE, over=0.2, win=dict(w=0.9, h=1.8, step=2.4, y=11.6, shape='horseshoe'))]
ca = -L / 2 + court / 2
# the galleries round the court: low tiled ridges behind the teeth, like the hall's
mq += [dict(t='box', a=ca + 3, b=s * (W / 2 - 4), la=court - 8, lb=5.6, y0=8.8, y1=9.3, c=PALE, roof='gable', rise=1.5, rc=TILE, over=0.1) for s in (-1, 1)]
mq += [dict(t='box', a=-L / 2 + 4, b=s * (W / 4 + 1), la=5.6, lb=W / 2 - 22, y0=8.8, y1=9.3, c=PALE, roof='gableb', rise=1.5, rc=TILE, over=0.1) for s in (-1, 1)]
mq += [dict(t='box', a=ca, b=s * (W / 2 - 4), la=court, lb=8, y0=0, y1=9, c=STONE, merlon='step', win=dict(w=2.6, h=4.8, step=11, y=0.6, shape='horseshoe', c='#8f6a4c', frame=RED, stripe=PALE, fw=1.1)) for s in (-1, 1)]
mq += [dict(t='box', a=-L / 2 + 4, la=8, lb=W - 16, y0=0, y1=9, c=STONE, merlon='step', win=dict(w=2.6, h=4.8, step=11, y=0.6, shape='horseshoe', c='#8f6a4c', frame=RED, stripe=PALE, fw=1.1)),
       dict(t='arcade', a0=ho - hall / 2 - 0.8, b0=-W / 2 + 9, a1=ho - hall / 2 - 0.8, b1=W / 2 - 9, y0=0, y1=9, bays=17, d=1.4, shape='horseshoe', oh=6.6, frame=RED, stripe=PALE, c=PALE)]
mt = minaret(47, 8.6, PALE, -L / 2 + 5, 4, 'square')
mt[0]['bands'] = dict(step=6.4, h=0.7, c='#e6b48e')
# its ground, the court left open (a slit in the side keeps it one outline), so the orange trees can stand in it
poly = lambda a0, a1, b0, b1: Polygon([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)])
plan = poly(-L / 2 - 1, L / 2 + 2, -W / 2 - 2, W / 2 + 2).difference(poly(-L / 2 + 9, ho - hall / 2 - 2, -W / 2 + 9, W / 2 - 9)).difference(poly(ca - 0.4, ca + 0.4, -W / 2 - 3, 0))
# on the ground at its middle: the hill drops 10 m along it, and from its lowest corner the street buried the court's walls
C.mark('Great Mosque', (mx, my), B, mq + mt, 48, c=STONE, outline=plan)
C.add(poly(-L / 2 + 9, ho - hall / 2 - 2, -W / 2 + 9, W / 2 - 9), kind='keep_out')   # no houses in the court
for i in range(3):                                    # the orange court, set trees
    for j in range(9):
        p = at(-L / 2 + 18 + i * 14, -W / 2 + 18 + j * (W - 36) / 8)
        C.tree(p[0], p[1], 'palm' if (i + j) % 4 == 0 else 'orange', 10 if (i + j) % 4 == 0 else 5)

# ---- the bridge and its gate
b0, b1 = C.m(-4.77880, 37.87735), C.m(-4.77690, 37.87590)
if math.dist(b0, at(L / 2, 0)) > math.dist(b1, at(L / 2, 0)):
    b0, b1 = b1, b0
m, br, BL = ((b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2), math.degrees(math.atan2(b1[0] - b0[0], b1[1] - b0[1])), math.dist(b0, b1)
C.mark('Roman bridge', m, br, [dict(t='bridge', a0=-BL / 2, b0=0, a1=BL / 2, b1=0, w=9, y=8.4, low=7.2, flat=True, spans=16, pier=4.6, foot=5, parapet=1, thick=0.9, spring=1.2, cut=True, cuty=4, c=STONE, road='#efe2c6')], 9.5, c=STONE, on='low', outline=rect(*m, BL, 9.5, br))
u = ((b1[0] - b0[0]) / BL, (b1[1] - b0[1]) / BL)
C.mark('Gate of the bridge', (b0[0] - u[0] * 14, b0[1] - u[1] * 14), br, [dict(t='iwan', la=9, lb=13, y0=0, y1=13, w=5, h=8, shape='horseshoe', face=[1, 3], frame=RED, fw=0.8, merlon='step')] + [dict(t='box', b=s * 9.5, la=9, lb=7, y0=0, y1=15, merlon='step') for s in (-1, 1)], 16, c=STONE, on='low')
C.mark('Tower at the far end', (b1[0] + u[0] * 14, b1[1] + u[1] * 14), br, [dict(t='iwan', la=8, lb=10, y0=0, y1=12, w=4, h=7, shape='horseshoe', face=[1, 3], frame=RED, fw=0.7, merlon='step')] + [dict(t='box', b=s * 8.5, la=11, lb=9, y0=0, y1=17, merlon='step') for s in (-1, 1)], 18, c=STONE, on='low')
C.street([(b0[0] - u[0] * 20, b0[1] - u[1] * 20), (b0[0] - u[0] * 30, b0[1] - u[1] * 30), at(L / 2 + 9, -W / 2 - 9)], 'street', 7)

# ---- the Alcazar and the walls
C.mark('Alcazar of the caliphs', at(24, W / 2 + 92), B, court_palace(150, 132, 11, 2, 2, 14, PALE, 'step', dict(w=1.4, h=2.6, step=6, y=5.5, shape='horseshoe')) + [dict(t='box', a=sa * 70, b=sb * 61, la=17, lb=17, y0=0, y1=17, c=STONE, merlon='step') for sa in (-1, 1) for sb in (-1, 1)], 18, c=PALE)
bank = C.river.buffer(16).boundary
near = max(polys(C.frame.difference(C.river.buffer(1)).intersection(Point(mx, my).buffer(700))), key=lambda p: p.contains(Point(mx, my)) * p.area)
line = bank.intersection(near.buffer(-4)).difference(Point(b0).buffer(26)).intersection(box(-560, -700, 640, 700))
C.wall_line('River wall', line.simplify(9), 10, 4, dict(every=44, size=9, h=13), 'step', seg=170, c=STONE)

# ---- lanes
town = Point(60, 40).buffer(430).intersection(near).difference(C.river.buffer(23)).difference(rect(*at(20, W / 2 + 92), 176, 156, B))
K = dict(residential=('street', 3.6), pedestrian=('street', 3.6), living_street=('street', 3.4), unclassified=('street', 3.6), footway=('alley', 2.4), service=('alley', 2.4))
C.osm_streets(town, K, min_len=26, gap=8)
# where three lanes meet: a well and an orange tree, as in the picture (ours: no source names a well here)
wx, wy = C.m(-4.7790425, 37.8806576)
C.square(LineString([(wx, wy), C.m(-4.77887, 37.88081)]).buffer(8.5), 'Square with a well')   # wide enough for a little market, as the start view looks down on it
C.mark('Well', (wx, wy), B, [dict(t='cyl', r=1.0, n=12, y0=0, y1=1.0, c='#e0c99b'), dict(t='cyl', r=0.72, n=12, y0=1.0, y1=1.03, c='#4a4038', plain=True)] + [dict(t='box', b=q * 0.95, la=0.16, lb=0.16, y0=0, y1=2.3, c='#8a6844') for q in (-1, 1)] + [dict(t='box', la=0.18, lb=2.3, y0=2.3, y1=2.48, c='#8a6844')], 2.5, c=STONE, on='low')
C.tree(wx - 2.4, wy + 1.6, 'orange', 5)
# the open ground before the mosque's north-east corner, where the start view stands. The square, its width, its market and its trees are a guess: no source found
C.square(Polygon([at(-L / 2 - 58, -W / 2 - 34), at(-L / 2 - 58, -W / 2 + 6), at(-L / 2 - 36, 26), at(-L / 2 - 0.9, 26), at(-L / 2 - 0.9, -W / 2 - 1.9), at(L / 2 - 60, -W / 2 - 1.9), at(L / 2 - 60, -W / 2 - 22), at(-L / 2 - 20, -W / 2 - 34)]), 'Square before the mosque')
for a_, b_, kind in ((-9, -W / 2 + 20, 'orange'), (-9, -W / 2 + 34, 'orange'), (-9, -W / 2 + 48, 'orange'), (-27, 2, 'palm'), (-33, -W / 2 + 2, 'orange'), (-38, -W / 2 + 22, 'orange'), (8, -W / 2 - 16, 'orange'), (24, -W / 2 - 16, 'orange')):
    C.tree(*at(-L / 2 + a_, b_), kind, 9 if kind == 'palm' else 5)
C.quarters(town, 2600, w=2.8, tilt=10, dead_ends=0.45)
C.add(town, kind='extent')
C.block(rect(mx, my, L + 60, W + 60, B), floors_min=1, floors_max=2, shops=True)
C.block(town, floors_min=1, floors_max=2, shops=False)
C.grove(Polygon([C.m(-4.7802, 37.8742), C.m(-4.7735, 37.8752), C.m(-4.7728, 37.8730), C.m(-4.7800, 37.8722)]).difference(C.river.buffer(12)), 24, 'olive', 6, 5)
C.lot_scale = [1.35, 1.1, 0.4]
C.trees = dict(orange=4, palm=3, cypress=3, olive=2)
C.ships = [dict(model='river-boat', at=C.ll(p), bearing=b) for p, b in (((m[0] - 60, m[1] + 6), 250), ((m[0] + 66, m[1] - 20), 70))]
dice, eye = random.Random(987), C.m(-4.77930, 37.88040)
C.cargo([Point(at(dice.uniform(-L / 2 - 46, -L / 2 - 8), dice.uniform(-W / 2 - 24, 10))) for _ in range(300)], None, 9, clear=eye, near=(0, 0))
C.eye(eye, 16, 215, pitch=79.5, fov=54, name='hero')   # over the square: the mosque's long walls with their red doors, the oranges of its court, the tower
C.eye(C.m(-4.77885, 37.88085), 10, 201, pitch=79, fov=56, name='well')   # from an upper window over the little square with its well, down the lane to the tower
C.eye(at(-L / 2 - 60, -W / 2 - 20), 24, 190, pitch=79, fov=50, name='roofs')   # over the roofs to the mosque: its orange court, the tower, the ridges of the hall, the river's country behind
C.view((m[0] - 34, m[1] - 6), None, bearing=(br + 180 + 14) % 360, zoom=18.3, pitch=77, name='bridge')
C.view(at(0, 0), None, bearing=170, zoom=16.6, pitch=60)
C.sign('cordoba-mosque', 'The Great Mosque of Córdoba', (mx, my), B, [p for p in mq if p.get('roof') not in ('gable', 'pyramid')] + [dict(t='box', a=ho, b=round(-W / 2 + W / 6 * (k + 0.5), 1), la=hall, lb=round(W / 6, 1), y0=9, y1=11, c=PALE, roof='gable', rise=9, rc=TILE, tiled=False) for k in range(6)] + mt, 178, 987, None, c=STONE, tall=1.5)
C.stands = (987, 1236)
C.write()
