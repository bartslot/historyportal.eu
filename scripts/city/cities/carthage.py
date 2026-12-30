"""Carthage about 150 BC, on the eve of the last war with Rome: from the slope of the Byrsa down to the round war harbour.

The two harbours are the lagoons that are still there; their old size (the round basin about 325 m across, the Admiral's island
about 125 m, ship sheds for some 170 ships round it and 30 on the island) is after H. Hurst's excavation and Appian (Libyca 96),
who also gives the houses of up to six storeys on the streets up to the Byrsa. The temple of Eshmun with its long stair stood on
that hill; its form is a guess in a Punic manner. Street grid by the sea after F. Rakob. Houses are invented by rule. Nothing
Roman: no baths, no arena, no tiled roofs."""
import math
import random

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from common import City, column, circle, colonnade, court_palace, polys, rect, shifted

C = City('carthage', 'Carthage', -150, (10.3252, 36.8495), pad=(0.0215, 0.0165), seed=61)
C.terrain = dict(smooth_m=75)
C.credits = 'Harbours after H. Hurst and Appian, streets after F. Rakob; houses invented. Coast © OpenStreetMap contributors, Overture Maps. Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='excavations, Appian', certain='the two harbours, the Byrsa, the shore grid', invented='houses, the temple, wall towers')
WHITE, PALE, OCHRE, RED, ROOF = '#fdf6e8', '#fbeed6', '#f1d6a4', '#d99477', '#f3dfbb'
sea = unary_union([p for p in polys(C.osm_water()) if p.area > 90000])
hx, hy = C.m(10.32585, 36.84545)
R, RI = 162, 62
HB = 196.0                                            # the way out: from the round basin to the long one and the sea
d = lambda r, b: (hx + math.sin(math.radians(b)) * r, hy + math.cos(math.radians(b)) * r)
lx, ly = d(R + 34 + 200, HB)
long_ = rect(*d(R + 34 + 210, HB), 380, 132, HB)      # it begins outside the ring's wall, whose ends stood in its water (Mac, check 68)
ways = [LineString([d(R - 6, HB), d(R + 60, HB)]).buffer(11, cap_style=2), LineString([d(R + 34 + 330, HB), d(R + 34 + 400, HB), (d(R + 470, HB)[0] + 60, d(R + 470, HB)[1] - 6), (d(R + 470, HB)[0] + 420, d(R + 470, HB)[1] - 60)]).buffer(11, cap_style=2)]
basin = circle(hx, hy, R, 90).difference(circle(hx, hy, RI, 60))
C.sea = unary_union([sea.difference(circle(hx, hy, R + 58, 90)), basin, long_] + ways).buffer(0)   # today's lagoon covers half of the island, and showed between the sheds and the ring's wall
C.sea = C.sea.difference(LineString([d(RI - 40, HB + 180), d(R + 8, HB + 180)]).buffer(6, cap_style=2))   # the causeway to the island: 12 m wide, on its north side (docs/city-plans.md, round 45)

# ---- the war harbour: sheds round the ring and on the island, two columns before each
def sheds(name, r0, r1, a0, a1, n, out):
    parts, m = [], (r0 + r1) / 2
    for k in range(n):
        t = a0 + (a1 - a0) * (k + 0.5) / n
        w = math.radians((a1 - a0) / n) * min(r0, r1)
        x, y = math.cos(math.radians(t)), math.sin(math.radians(t))
        parts.append(dict(t='box', a=round(m * x, 2), b=round(m * y, 2), la=round(abs(r1 - r0), 2), lb=round(w * 0.97, 2), turn=round(t, 2), y0=4.4, y1=5.2, c=PALE, roof='gable', rise=1.9, rc=ROOF, tiled=False, over=0.1))
        e = r0 if out else r1                         # the open end is towards the water
        for s in (-1, 1):
            q = math.radians(t) + s * w * 0.4 / e
            parts.append(dict(t='cyl', a=round((e + (1 if out else -1)) * math.cos(q), 2), b=round((e + (1 if out else -1)) * math.sin(q), 2), r=0.75, r1=0.6, n=7, y0=0, y1=4.4, c=WHITE))
        q = t + (a1 - a0) / n * 0.5                       # the stone wall between two bays, and the timber slip down into the water
        parts.append(dict(t='box', a=round(m * math.cos(math.radians(q)), 2), b=round(m * math.sin(math.radians(q)), 2), la=round(abs(r1 - r0) - 1.5, 2), lb=0.9, turn=round(q, 2), y0=0, y1=4.5, c=OCHRE, marks=False))
        parts.append(dict(t='ramp', a=round((e + (-4 if out else 4)) * x, 2), b=round((e + (-4 if out else 4)) * y, 2), la=13, lb=round(w * 0.42, 2), turn=round(t + (0 if out else 180), 2), y0=-0.6, y1=0.55, c='#b98f66'))
        b = r1 if out else r0 + 1
        parts.append(dict(t='box', a=round((b - 0.6) * x, 2), b=round((b - 0.6) * y, 2), la=1.2, lb=round(math.radians((a1 - a0) / n) * b, 2), turn=round(t, 2), y0=0, y1=4.6, c=OCHRE))
    ring = lambda r, x0, x1, z=14: [(hx + math.sin(math.radians(x0 + (x1 - x0) * i / z)) * r, hy + math.cos(math.radians(x0 + (x1 - x0) * i / z)) * r) for i in range(z + 1)]
    lo, hi = min(r0, r1) - 0.5, max(r0, r1) + 0.5
    C.mark(name, (hx, hy), 0, parts, 8, c=PALE, on='zero', outline=Polygon(ring(lo, a0, a1) + ring(hi, a0, a1)[::-1]))


gap = 6
span = (360 - 2 * gap) / 8
for k in range(8):                                    # 160 sheds round the basin, drawn two ships to a roof
    g = HB + gap + span * k + (0 if k < 4 else 0)
    a, b = g + 0.4, g + span - 0.4
    if a - HB < 180 < b - HB:                         # leave the causeway open
        sheds(f'Ship sheds {k + 1}a', R + 2, R + 36, a, HB + 178, max(2, round(10 * (HB + 178 - a) / span)), True)
        sheds(f'Ship sheds {k + 1}b', R + 2, R + 36, HB + 182, b, max(2, round(10 * (b - HB - 182) / span)), True)
    else:
        sheds(f'Ship sheds {k + 1}', R + 2, R + 36, a, b, 10, True)
for k, (a, b) in enumerate(((HB + 14, HB + 166), (HB + 194, HB + 346))):
    sheds(f'Island sheds {k + 1}', RI - 32, RI - 3, a, b, 8, False)
C.add(circle(hx, hy, R + 38), kind='clear')   # no far house on the island or among the sheds
C.mark("The Admiral's house", (hx, hy), HB, [dict(t='cyl', r=16, n=8, y0=0, y1=10, c=WHITE, win=dict(w=1.4, h=2.4, step=5, y=[2, 6], shape='rect')), dict(t='cyl', r=9, n=8, y0=10, y1=17, c=PALE, win=dict(w=1.2, h=2.2, step=5, y=12, shape='rect')), dict(t='cyl', r=9.8, n=8, y0=17, y1=18.4, c=WHITE, merlon='step')], 19, c=WHITE, on='zero')
wall = LineString([d(R + 44, HB + 6 + 348 * i / 36) for i in range(37)])
C.wall_line('Harbour wall', wall, 8, 3, None, 'step', seg=180, c=OCHRE)
for s in (-1, 1):
    x, y = lx + math.cos(math.radians(HB)) * s * 82, ly - math.sin(math.radians(HB)) * s * 82
    C.mark(f'Merchant quay store {(s + 3) // 2}', (x, y), HB, [dict(t='box', a=-138 + 46 * k, la=42, lb=16, y0=0, y1=7 + k % 2, c=WHITE if k % 2 else OCHRE, win=dict(w=1.4, h=2.2, step=5, y=0.2, shape='rect')) for k in range(7)], 9, c=WHITE, on='zero')

# ---- the Byrsa: the temple of Eshmun over its stair, the citadel wall
bx, by = C.m(10.32335, 36.85330)
BB = math.degrees(math.atan2(hx - bx, hy - by)) % 360
# Appian (Punic Wars 130) gives the stair of sixty steps up to the precinct, and nothing of how the temple looked. Its form is a guess after Punic and Phoenician shrines: a court with
# porticoes, a cella behind a columned porch, two pillars standing free before it, a hollow Egyptian cornice with a winged sun, stepped teeth along the roof
SUN = '#e2b458'
em = [dict(t='box', la=74, lb=54, y0=0, y1=10, c=PALE, pilasters=dict(step=9, w=2, d=0.5)), dict(t='box', a=47, b=-13.5, la=20, lb=3, y0=0, y1=6, c=PALE), dict(t='box', a=47, b=13.5, la=20, lb=3, y0=0, y1=6, c=PALE),
      dict(t='stairs', a=48, la=-22, lb=24, y0=0, y1=10, n=30, c=WHITE)]
for sg in (-1, 1):                                      # the porticoes down both sides and behind, a low wall at their back
    em += [colonnade(-33, sg * 20.5, 35, sg * 20.5, 15.4, 15, WHITE, 0.42, 10, 0.8), dict(t='box', b=sg * 26.4, la=74, lb=1, y0=10, y1=17.2, c=WHITE, merlon='step'), dict(t='box', a=1, b=sg * 23.1, la=70, lb=6, y0=16.2, y1=16.6, c=RED, marks=False)]
    em += [dict(t='box', a=33.6, b=sg * 23.4, la=6.8, lb=7.2, y0=10, y1=19.4, c=WHITE, merlon='step'), dict(t='box', a=33.6, b=sg * 23.4, la=7.6, lb=8, y0=17.4, y1=18.2, c=RED, marks=False)]
em += [colonnade(-31, -20.5, -31, 20.5, 15.4, 9, WHITE, 0.42, 10, 0.8), dict(t='box', a=-36.4, la=1, lb=52, y0=10, y1=17.2, c=WHITE, merlon='step'), dict(t='box', a=-33.4, la=6, lb=46, y0=16.2, y1=16.6, c=RED, marks=False)]
em += [dict(t='box', a=-5, la=42, lb=24, y0=10, y1=11.4, c=PALE), dict(t='stairs', a=18.4, la=-4.8, lb=13, y0=10, y1=11.4, n=5, c=WHITE)]
em += [dict(t='box', a=-9, la=32, lb=19, y0=11.4, y1=23, c=WHITE, pilasters=dict(step=5.2, w=1.1, d=0.3)), dict(t='iwan', a=7.3, la=0.8, lb=9, y0=11.4, y1=22, w=4.4, h=8.2, shape='rect', face=[1], frame=SUN, fw=0.7, c=WHITE)]
for q in (-7.6, -2.9, 2.9, 7.6):
    em += column(13.4, q, 0.72, 11.4, 22, WHITE, RED)
em += [dict(t='box', a=-5, la=41, lb=20.4, y0=22, y1=23.2, c=WHITE, marks=False), dict(t='box', a=-5, la=41.6, lb=21, y0=23.2, y1=23.7, c=RED, marks=False), dict(t='box', a=-5, la=42.4, lb=21.8, y0=23.7, y1=24.4, c='#8fb0b4', marks=False), dict(t='box', a=-5, la=43.4, lb=22.8, y0=24.4, y1=25.1, c=WHITE, merlon='step')]
em += [dict(t='plate', a=15.7, y=22.6, turn=90, d=0.3, c=SUN, pts=[[0, 0.1], [0.55, 0.5], [2.6, 0.35], [5.2, 1.05], [4.6, 1.45], [0.6, 1.5], [0, 1.9], [-0.6, 1.5], [-4.6, 1.45], [-5.2, 1.05], [-2.6, 0.35], [-0.55, 0.5]])]
for sg in (-1, 1):                                      # the two pillars, and the altar with its fire between them
    em += [dict(t='box', a=25, b=sg * 8, la=2.6, lb=2.6, y0=10, y1=11.6, c=PALE, marks=False), dict(t='turned', a=25, b=sg * 8, n=14, c=SUN, p=[[1.05, 11.6], [1.05, 12, 1], [0.8, 12.3], [0.72, 21.4], [1.2, 22.4, 1], [1.2, 22.9, 1], [0.5, 23.2], [0.05, 24.6]])]
em += [dict(t='box', a=26, la=3, lb=3, y0=10, y1=12.2, c=PALE, marks=False), dict(t='box', a=26, la=3.6, lb=3.6, y0=12.2, y1=12.6, c=RED, marks=False)]
C.mark('Temple of Eshmun', (bx, by), BB, em, 26, c=WHITE, on='low')
C.wall_line('Byrsa wall', LineString([(bx + 128 * math.cos(math.radians(q)), by + 92 * math.sin(math.radians(q))) for q in range(-62, 243, 12)]), 11, 5, dict(every=44, size=11, h=16), 'step', seg=170, c=OCHRE)

# ---- the sea wall
shore = sea.buffer(15).boundary.simplify(8).intersection(box(-120, -560, 900, 900))
main = max(polys(C.frame.difference(C.sea)), key=lambda p: p.area)
C.wall_line('Sea wall', shore.intersection(main.buffer(-3)).difference(circle(hx, hy, R + 60, 60)), 12, 5, dict(every=55, size=11, h=16), 'step', seg=220, c=OCHRE)

# ---- streets
gb = 31.0                                             # the shore grid of the Punic town
town = Polygon([(bx - 270, by - 20), (bx - 150, by + 190), (bx + 190, by + 190), (620, 330), (520, -20), (330, -330), (240, -520), (-20, -520), (-190, -330), (bx - 240, by - 260)])
town = town.intersection(main).difference(C.sea.buffer(22)).difference(circle(hx, hy, R + 50)).difference(long_.buffer(26)).difference(Polygon([(bx + 120 * math.cos(math.radians(q)), by + 84 * math.sin(math.radians(q))) for q in range(0, 360, 15)]))
foot = (hx + math.sin(math.radians(BB + 180)) * (R + 58), hy + math.cos(math.radians(BB + 180)) * (R + 58))
top = (bx + math.sin(math.radians(BB)) * 76, by + math.cos(math.radians(BB)) * 76)
C.street([top, foot], 'main', 9)
beside = lambda r, off: (d(r, HB + 180)[0] + math.cos(math.radians(HB)) * off, d(r, HB + 180)[1] - math.sin(math.radians(HB)) * off)
C.street([beside(R + 40 - k * 9, -2.4 + w) for k, w in enumerate((0, 0.5, -0.3, 0.7, 0.1, -0.5, 0.6, 0.9, -0.2, 0.3, -0.6, 0.4, 0.8, 0)) if R + 40 - k * 9 > RI - 14] + [beside(RI - 14, -2.4)], 'street', 5.4)     # the cart way along the causeway to the admiral's island, on its one side; goods are put down on the other
sq = rect(foot[0] - 20, foot[1] + 34, 70, 62, BB)
C.square(sq.difference(circle(hx, hy, R + 48)), 'Agora')
# its market: the stalls are walks.py's; between them what the carts brought up from the harbour, a lane kept free down the middle to its gate
ux, uy = math.sin(math.radians(BB)), math.cos(math.radians(BB))
dice, lane = random.Random(146), LineString([top, (foot[0] + ux * 90, foot[1] + uy * 90)])
heaps = [Point(foot[0] - 20 + dice.uniform(-42, 42), foot[1] + 34 + dice.uniform(-42, 42)) for _ in range(300)]
C.cargo([p for p in heaps if sq.buffer(-7).contains(p) and p.distance(Point(hx, hy)) > R + 56 and p.distance(lane) > 5], None, 9, clear=top)
C.cargo([Point(beside(r, 2.2)) for r in (143, 131, 116, 103, 87, 76)], None, 6, clear=d(R + 3, HB + 181), kinds=('bale', 'jar'))     # naval stores (what lay there is a guess)
ring = sq.buffer(-4.5).exterior                        # olives and pomegranates round its edge
for i in range(int(ring.length / 12)):
    p = ring.interpolate(i * 12 + 4)
    if p.distance(Point(hx, hy)) > R + 60 and p.distance(LineString([top, foot])) > 9 and all(p.distance(g) > 4 for g in C.taken):
        C.tree(p.x, p.y, 'olive' if i % 3 else 'orange', 6.5)
for s in (-1, 1):
    C.street([(top[0] + s * 26, top[1] - 14), ((top[0] + foot[0]) / 2 + s * 105, (top[1] + foot[1]) / 2 + 20), (foot[0] + s * 150, foot[1] + 66)], 'street', 6)
low = town.intersection(box(60, -700, 900, 260))
C.grid(low, gb, 78, 52, w=5.2, off=(200, 0), jitter=3)
C.quarters(town, 2300, w=3.4, tilt=6, dead_ends=0.1)
C.add(town, kind='extent')
half = ((top[0] + foot[0]) / 2, (top[1] + foot[1]) / 2)
C.block(LineString([top, half]).buffer(90), floors_min=3, floors_max=6, shops=True)   # Appian's six storeys: on the streets up to the Byrsa
C.block(LineString([half, foot]).buffer(110), floors_min=1, floors_max=3, shops=True)
C.block(town, floors_min=1, floors_max=3, shops=False)
C.lot_scale = [1.05, 0.95, 0.4]
C.trees = dict(olive=5, palm=2, pine=3)
# the orchards of the Megara: walled plots of olives, figs and pomegranates round the edge of the houses (Appian, Diodorus)
edge = town.convex_hull.buffer(120).intersection(main).difference(town.buffer(14)).difference(C.sea.buffer(60)).difference(circle(hx, hy, R + 90)).difference(long_.buffer(60)).difference(circle(bx, by, 150))
for i in range(-14, 15):
    for j in range(-14, 15):
        plot = rect(150 + i * 74, -120 + j * 58, 66, 50, gb).intersection(edge)
        if plot.area < 1500 or C.rng.random() < 0.35:
            continue
        for q in polys(plot, 1500):
            C.garden(q, 'Megara orchards')
            C.grove(q.buffer(-6), 23, C.rng.choice(['olive', 'olive', 'sycamore', 'orange', 'palm']), 6.5, jitter=2)
g = lambda r, b, brg: dict(model='galley-square-sail', at=C.ll(d(r, b)), bearing=brg % 360)
C.ships = [g(126, HB + 180 + 15, HB + 186), g(104, HB + 180 - 21, HB + 8), g(128, HB + 180 - 40, HB + 100), g(112, HB + 180 + 47, HB + 70), g(114, HB + 60, HB + 150), g(114, HB - 62, HB + 170), g(92, HB + 180 + 78, HB + 20), g(132, HB + 180 + 100, HB + 95), g(130, HB + 180 - 78, HB + 70), g(96, HB + 180 - 118, HB + 200), g(R + 160, HB, HB), g(R + 300, HB - 3, HB + 180), g(700, 100, 60), g(900, 80, 200), g(760, 128, 330)]
mid = lambda t: (top[0] + (foot[0] - top[0]) * t, top[1] + (foot[1] - top[1]) * t)
C.eye(d(150, HB + 181), 30, (HB - 9.7) % 360, pitch=74, fov=60, name='hero')   # over the causeway to the admiral's island: large ships on both sides, the ring of sheds behind
C.eye(d(202, HB + 200), 43, HB + 14.5, pitch=71.5, fov=62, name='ring')   # over the roofs of the sheds: the whole ring round the water, the round island in it, the causeway between
C.eye(d(R + 3, HB + 180 + 1), 14, (HB - 2) % 360, pitch=79.5, fov=60, name='causeway')   # from the head of the causeway: the admiral's island, galleys on both sides, the ring of ship sheds with their columns
C.eye(mid(.85), 25, BB, pitch=78.7, fov=46, name='street')   # over the street down from the Byrsa: the market at its foot, the round harbour behind
C.eye(d(R + 142, BB + 180), 22, BB + 4, pitch=78, fov=48, name='market')   # over the market before the harbour gate; from here one looks over the wall, onto the water of the round harbour
C.eye(d(R + 40, BB + 178), 30, BB + 180, pitch=80, fov=46, name='byrsa')
C.view((hx, hy), None, bearing=BB, zoom=16.4, pitch=58)
C.sign('carthage-harbour', 'The round war harbour', (hx, hy), HB, [dict(t='wall', pts=[[60 * math.cos(k * math.pi / 8), 60 * math.sin(k * math.pi / 8)] for k in range(1, 16)], h=14, w=16), dict(t='cyl', r=24, n=12, y0=0, y1=10), dict(t='cyl', r=10, n=8, y0=10, y1=34, merlon='step')], 136, -200, -146, c=WHITE, view=None, tall=1.0, note='A sign, not to scale.')
C.stands = (-200, -146)
C.write()
