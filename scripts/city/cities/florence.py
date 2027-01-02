"""Florence about 1480, seen from the far bank over the Ponte Vecchio to Brunelleschi's dome.

The streets inside the walls are largely the old ones (OpenStreetMap); the market quarter torn down after 1880 is put back as a
square with lanes round it by rule. Monuments stand on their own footprints: the cathedral with its lantern (1471) and the
bare front it kept until 1887, the campanile, the baptistery, the Palazzo Vecchio, Orsanmichele, the Bargello, Santa Croce,
Santa Maria Novella, San Lorenzo, the Medici palace. Look of the city after the "Catena" view of about 1480. Not there yet:
the Uffizi (1560), Vasari's corridor on the bridge (1565). Single houses are invented by rule."""
import math

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from common import City, basilica, church, colonnade, court_palace, lines, polys, rect

C = City('florence', 'Florence', 1480, (11.2550, 43.7706), pad=(0.021, 0.0155), seed=29)
C.terrain = dict(smooth_m=75, bank_m=5)
C.credits = 'Monuments on their footprints; streets © OpenStreetMap contributors, Overture Maps. Houses after the Catena view (about 1480). Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='standing buildings, the Catena view', certain='monuments, river, bridges, main streets', invented='the single houses, the old market quarter in part')
STONE, PALE, OCHRE, BROWN, TILE, WHITE, GREEN = '#ecd6ae', '#f6e8cc', '#efd09a', '#dfbf92', '#d98d66', '#fbf5ea', '#b9c9b4'
C.river = unary_union([p for p in polys(C.osm_water(subtypes=('river',))) if p.area > 5000]).buffer(0)

# ---- the cathedral
(dx, dy), DL, DW, DB = C.find('^Cattedrale di Santa Maria del Fiore')
DB = 91.5
W = dict(w=2.2, h=9, step=17, y=12, shape='pointed', frame=GREEN)
band = dict(step=5.2, h=0.8, c=GREEN)
A = 46                                                # the crossing: towards the east end (+a)
duo = [dict(t='box', a=-33, la=86, lb=20, y0=0, y1=41, c=WHITE, bands=band, roof='gable', rise=4.5, rc=TILE, win=dict(w=3.4, h=3.4, step=19, y=33, c='#8a7a6c')),
       dict(t='box', a=-33, b=16, la=86, lb=12, turn=0, y0=0, y1=26, c=WHITE, bands=band, rc=TILE, win=W), dict(t='box', a=-33, b=-16, la=86, lb=12, y0=0, y1=26, c=WHITE, bands=band, rc=TILE, win=W),
       dict(t='box', a=-76.6, la=1.6, lb=43, y0=0, y1=27, c=BROWN, win=[dict(w=4, h=8, step=14, y=0.1, shape='pointed', c='#7a5c44')]), dict(t='box', a=-76.6, la=1.6, lb=20.6, y0=27, y1=42, c=BROWN, win=dict(w=5, h=5, step=20, y=32)),
       dict(t='cyl', a=A, r=29, n=8, y0=0, y1=40, c=WHITE), dict(t='cyl', a=A, r=27.4, n=8, y0=40, y1=55, c=WHITE, win=dict(w=5.4, h=5.4, step=30, y=45.5, c='#8a7a6c', frame=GREEN, fw=0.8)),
       dict(t='cyl', a=A, r=28.6, n=8, y0=55, y1=56.4, c=BROWN),
       dict(t='dome', a=A, r=27.6, y0=56.4, h=34, n=8, m=7, turn=22.5, shape='pointed', ribs=8, ribc=WHITE, ribw=1.7, c=TILE),
       dict(t='cyl', a=A, r=4.6, n=8, y0=88.4, y1=101, c=WHITE, win=dict(w=1.2, h=7, step=9, y=91)), dict(t='cone', a=A, r=4.8, y0=101, h=9, n=8, c=WHITE), dict(t='cyl', a=A, r=1.1, n=8, y0=109.6, y1=111.8, c='#e3b95a')]
for turn, a, b in ((0, A + 27, 0), (90, A, 27), (-90, A, -27)):
    duo += [dict(t='cyl', a=a, b=b, r=17, n=10, y0=0, y1=23, c=WHITE, bands=band, win=dict(w=1.8, h=8, step=14, y=9, shape='pointed')), dict(t='cyl', a=a * 1.0 + (0 if b else -4), b=b * 0.86, r=11.5, n=10, y0=23, y1=34, c=WHITE, win=dict(w=2, h=2, step=12, y=28)),
            dict(t='dome', a=a + (0 if b else -4), b=b * 0.86, r=11.8, y0=34, h=9, n=10, m=4, ribs=5, c=TILE)]
C.mark('Santa Maria del Fiore', (dx - 6, dy), DB, duo, 112, c=WHITE, on='low')
(gx, gy), *_ = C.find('^Campanile di Giotto')
gio = [dict(t='box', la=14.4, lb=14.4, y0=0, y1=82, c='#fbeee0', bands=dict(step=5.1, h=0.9, c='#e6b7a2'), win=[dict(w=1.5, h=6, step=4.2, y=[26, 42], shape='pointed', frame=GREEN), dict(w=4.6, h=13, step=12, y=62, shape='pointed', frame=GREEN)])]
gio += [dict(t='cyl', a=a, b=b, r=2, n=8, y0=0, y1=82, c=WHITE) for a in (-7, 7) for b in (-7, 7)] + [dict(t='box', la=17.6, lb=17.6, y0=82, y1=84.7, c=WHITE)]
C.mark("Giotto's campanile", (gx, gy), DB, gio, 85, c=WHITE, on='low')
(bx, by), *_ = C.find('^Battistero di San Giovanni')
C.mark('Baptistery', (bx, by), DB, [dict(t='cyl', r=17, n=8, y0=0, y1=22, c=WHITE, bands=band, win=[dict(w=3, h=6, step=4.4, y=9.5, frame=GREEN), dict(w=1, h=1.8, step=4.4, y=17.6)]), dict(t='cone', r=17.4, y0=22, h=10, n=8, c='#f1ead9'), dict(t='cyl', r=2, n=8, y0=31, y1=35, c=WHITE), dict(t='cone', r=2.2, y0=35, h=2.4, n=8, c=WHITE)], 37, c=WHITE, on='low')

# ---- the towers of the city's government
(vx, vy), *_ = C.find('^Palazzo Vecchio')
vx, vy = C.m(11.25614, 43.76934)
VB = 25
WV = dict(w=2, h=4, step=7, y=[14, 24], shape='round', frame=PALE)
C.mark('Palazzo Vecchio', (vx, vy), VB, [dict(t='box', la=46, lb=34, y0=0, y1=36, c=STONE, win=[WV, dict(w=1.2, h=1.8, step=7, y=5, shape='rect')]), dict(t='box', la=49.4, lb=37.4, y0=36, y1=43, c=STONE, merlon='big', win=dict(w=1.2, h=1.8, step=4, y=38.4, shape='rect')),
       dict(t='box', a=5, b=-14.5, la=8, lb=8, y0=36, y1=74, c=STONE), dict(t='box', a=5, b=-14.5, la=11, lb=11, y0=74, y1=80, c=STONE, merlon='swallow', win=dict(w=1, h=1.6, step=3.4, y=76, shape='rect')), dict(t='cols', a0=2, b0=-17.5, a1=8, b1=-17.5, y0=80, y1=87, n=2, r=1, beam=1), dict(t='cols', a0=2, b0=-11.5, a1=8, b1=-11.5, y0=80, y1=87, n=2, r=1, beam=1),
       dict(t='box', a=5, b=-14.5, la=8.4, lb=8.4, y0=87, y1=89, c=STONE, merlon='swallow', roof='pyramid', rise=5, rc=TILE)], 94, c=STONE, on='low')
(lx, ly), LL, LW, LB = C.find('^Loggia dei Lanzi')
C.mark('Loggia of the Signoria', (lx, ly), LB, [dict(t='arcade', a0=-LL / 2, b0=-LW / 2 + 1, a1=LL / 2, b1=-LW / 2 + 1, y0=0, y1=17, bays=3, d=2, oh=13, c=PALE), dict(t='box', b=1, la=LL, lb=LW - 2, y0=0, y1=17, c=PALE), dict(t='box', la=LL, lb=LW, y0=17, y1=20, c=PALE)], 20, c=PALE, on='low')
sg = Polygon([(vx - 86, vy + 34), (vx - 30, vy + 62), (vx + 14, vy + 40), (vx - 12, vy + 24), (vx - 27, vy - 16), (lx + 14, ly + 10), (lx - 26, ly + 18)]).buffer(0)
C.square(sg, 'Piazza della Signoria')
C.square(Polygon([(bx - 34, by - 32), (dx - 86, by - 36), (dx - 86, by + 36), (bx - 30, by + 34)]), 'Piazza del Duomo')
(ux, uy), UL, UW, UB = C.find('^(Chiesa di )?Orsanmichele')
C.mark('Orsanmichele', (ux, uy), UB, [dict(t='box', la=UL, lb=UW, y0=0, y1=40, c=OCHRE, win=[dict(w=5, h=10, step=9.6, y=1.5, shape='round', frame=PALE), dict(w=2.6, h=6, step=9.6, y=[18, 29], shape='round', frame=PALE)], roof='hip', rise=3, rc=TILE)], 43, c=OCHRE, on='low')
(qx, qy), QL, QW, QB = C.m(11.25808, 43.77037), 50, 34, 115
C.mark('Bargello', (qx, qy), QB, court_palace(QL, QW, 24, 1, 1, 11, STONE, 'square', dict(w=1.8, h=3.4, step=7, y=[9, 17], shape='round')) + [dict(t='box', a=-QL / 2 + 4, b=-QW / 2 + 4, la=7.4, lb=7.4, y0=0, y1=57, c=STONE, merlon='square', win=dict(w=1.6, h=5, step=9, y=48))], 58, c=STONE, on='low')
(ax, ay), AL, AW, AB = C.find('^Badia Fiorentina')
C.mark('Badia', (ax, ay), AB, [dict(t='box', la=AL, lb=AW * 0.7, y0=0, y1=19, c=STONE, roof='gable', rise=4, rc=TILE, over=0.6, win=dict(w=1.4, h=4, step=8, y=11)), dict(t='cyl', a=AL * 0.3, b=-AW * 0.32, r=4.4, n=6, y0=0, y1=48, c=STONE, win=dict(w=1.4, h=4, step=9, y=[32, 41])), dict(t='cone', a=AL * 0.3, b=-AW * 0.32, r=4.6, y0=48, h=20, n=6, c=TILE)], 68, c=STONE, on='low')

# ---- churches and palaces on their own ground
for name, h, tw, c, fr in (('^Basilica di Santa Croce', 28, None, BROWN, -1), ('^Basilica di Santa Maria Novella', 27, (66, 1, 'spire', -0.32), PALE, 1), ('^Basilica di San Lorenzo', 24, None, BROWN, 1), ('^Basilica di Santa Maria del Santo Spirito', 23, None, PALE, 1), ('^Basilica di Santa Trinita', 20, (32, 1, 'pyramid', -0.3), STONE, 1),
                          ('^Basilica di Santa Maria del Carmine', 21, None, BROWN, 1), ('^Ognissanti', 17, (36, 1, 'spire', -0.2), STONE, 1), ('^Basilica della Santissima Annunziata', 20, None, PALE, 1), ('^Basilica di San Marco', 16, None, PALE, 1)):
    try:
        (x, y), L, Wd, b = C.find(name)
    except SystemExit as e:
        print(e)
        continue
    parts = church(L, min(Wd, L * 0.42), h, c, TILE, tw, front=fr)
    if 'Lorenzo' in name or 'Spirito' in name:
        parts += [dict(t='cyl', a=-fr * L * 0.22, r=8, n=12, y0=h - 1, y1=h + 8, c=PALE, win=dict(w=1.6, h=1.6, step=9, y=h + 3)), dict(t='cone', a=-fr * L * 0.22, r=8.6, y0=h + 8, h=5.5, n=12, c=TILE)]
    C.mark(name.replace('^Basilica di ', '').replace('^Basilica della ', '').strip('^'), (x, y), b, parts, h + 6, c=c, on='low')
WP = dict(w=2.0, h=3.6, step=5.4, y=[11, 18], shape='round', frame=PALE)
for name, L, Wd, h in (('^Palazzo Medici', 40, 38, 24), ('^Palazzo Pitti$', 58, 30, 30)):
    try:
        (x, y), l0, w0, b = C.find(name)
    except SystemExit as e:
        print(e)
        continue
    C.mark(name.strip('^$'), (x, y), b, court_palace(L, Wd, h, 1, 1, 12, OCHRE, None, [WP, dict(w=1.4, h=1.8, step=5.4, y=5, shape='rect')]) + [dict(t='box', la=L + 3, lb=Wd + 3, y0=h, y1=h + 1.2, c=BROWN)][:0], h, c=OCHRE, on='low')

# ---- the bridges
P0, P1 = C.span(C.m(11.25273, 43.76747), C.m(11.25345, 43.76844), C.river)
pm, pb, PLn = ((P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2), math.degrees(math.atan2(P1[0] - P0[0], P1[1] - P0[1])), math.dist(P0, P1) + 2
pv = [dict(t='bridge', a0=-PLn / 2, b0=0, a1=PLn / 2, b1=0, w=19, y=7.2, low=3.4, hump=0.8, spans=3, pier=7, foot=5, parapet=1, thick=1.1, spring=0.5, cut=True, cuty=4.5, c=PALE, road='#dfd3c0', paved=1.8, kerb=5.4)]
# the shops of the bridge of 1345: one storey, side by side in four blocks round an open square in the middle, 8 braccia (4.67 m) to
# a shop and 16 to the street, and on the river side of each block a wall with square teeth, flush with the bridge
# (smarthistory.org, Ponte Vecchio). The town let them out until 1495, so they still stood so in 1480; their roofs are a guess.
def shop(rng, k):
    return dict(floors=1, blind=[2], look=dict(floorH=round(3.25 + 0.75 * rng.random(), 2), base=dict(share=0.3), roof=dict(over=0.75, gable='side' if rng.random() < 0.7 else 'street', pitch=[15, 21], hip=0, brackets=None), extras=dict(tower=0, loggia=0, stack=0.12),
                                               shop=dict(w=2.5, h=2.65, awnings=0.45)))


pvs = C.bridge_houses(pm, pb, pv[0], dict(deep=4.67, wide=(4.25, 5.1), out=-0.45, set_back=(0.3, 0)), ends=(1.5, 1.5), gaps=[(PLn / 2 - 5.2, PLn / 2 + 5.2)], seed=1345, pick=shop)
pdeck = lambda s: 3.4 + 3.8 * math.sin(math.pi * s / PLn) ** 0.8
for e in (-1, 1):
    edge = [1.5, 1.5 + (PLn / 2 - 6.7) / 3, 1.5 + (PLn / 2 - 6.7) * 2 / 3, PLn / 2 - 5.2]
    for s0, s1 in zip(edge, edge[1:]):       # the river wall, stepping up with the bridge
        for side in (-1, 1):
            f0, f1 = (0, 2) if side < 0 else (2, 0)
            pv.append(dict(t='box', a=e * ((s0 + s1) / 2 - PLn / 2), b=side * 9.27, la=s1 - s0, lb=0.52, y0=pdeck(s0) - 0.2, y1=pdeck(s1) + 4.55, c='#f0d9ae', merlon='square', merlonOn=[f0], faces=[f0], noCorner=True, win=dict(w=0.7, h=0.95, step=3.6, y=pdeck(s1) + 1.5, shape='rect', frame='#fbf1dc', fw=0.14)))
C.mark('Ponte Vecchio', pm, pb, pv, 13, c=PALE, on='low', outline=rect(*pm, PLn, 20, pb), houses=pvs)
for name, a, b, n in (('Ponte alle Grazie', (11.25815, 43.76565), (11.25885, 43.76685), 7), ('Ponte Santa Trinita', (11.25035, 43.76855), (11.25110, 43.76955), 5), ('Ponte alla Carraia', (11.24745, 43.76935), (11.24795, 43.77045), 5)):
    p, q = C.span(C.m(*a), C.m(*b), C.river)
    m, br, L = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), math.degrees(math.atan2(q[0] - p[0], q[1] - p[1])), math.dist(p, q)
    C.mark(name, m, br, [dict(t='bridge', a0=-L / 2, b0=0, a1=L / 2, b1=0, w=10, y=8, low=6.2, spans=n, pier=5, foot=5, parapet=1, thick=0.9, spring=0.3, cut=True, cuty=4, c=PALE)], 9, c=PALE, on='low', outline=rect(*m, L, 10, br))

# ---- streets
town = Polygon([C.m(*p) for p in ((11.2492, 43.7722), (11.2512, 43.7758), (11.2562, 43.7764), (11.2608, 43.7742), (11.2624, 43.7702), (11.2606, 43.7664), (11.2560, 43.7664), (11.2532, 43.7655), (11.2494, 43.7664), (11.2472, 43.7690))])
K = dict(residential=('street', 5), pedestrian=('street', 5), living_street=('street', 5), unclassified=('street', 5), tertiary=('street', 6), primary=('street', 6), secondary=('street', 6), footway=('alley', 2.8), service=('alley', 3))
market = C.m(11.25405, 43.77145)
old = rect(*market, 200, 200, 91)
C.osm_streets(town.difference(old).difference(C.river.buffer(9)), K, min_len=26, gap=9, skip=("Lungarno degli Acciaiuoli", "Piazzale degli Uffizi", "Lungarno Anna Maria Luisa de' Medici"))
C.square(rect(*market, 58, 44, 91), 'Mercato Vecchio')
# the market's column with Donatello's Abundance on it (about 1430, https://en.wikipedia.org/wiki/Colonna_dell%27Abbondanza,_Florence); its height and exact spot here are a guess
C.mark('Steps of the column', (market[0] + 3, market[1] - 3), 0, [dict(t='box', la=3.4, lb=3.4, y0=0, y1=0.4, c=PALE), dict(t='box', la=2.6, lb=2.6, y0=0.4, y1=0.8, c=PALE)], 0.8, c=PALE, on='low')
C.mark('Column of Abundance', (market[0] + 3, market[1] - 3), 0, [dict(t='box', la=1.7, lb=1.7, y0=0.8, y1=2.2, c=PALE), dict(t='cyl', r=0.52, r1=0.44, n=10, y0=2.2, y1=9.4, c='#d9c6b0'), dict(t='box', la=1.3, lb=1.3, y0=9.4, y1=9.9, c=PALE),
       dict(t='cyl', r=0.44, r1=0.2, n=8, y0=9.9, y1=11.6, c=STONE, pen='hair', marks=False), dict(t='cyl', b=0.36, r=0.09, r1=0.17, n=6, y0=10.8, y1=11.5, c=BROWN, pen='hair', marks=False), dict(t='cyl', r=0.17, r1=0.15, n=8, y0=11.6, y1=12, c=STONE, pen='hair', marks=False)],
       12, c=PALE, on='low', outline=rect(market[0] + 3, market[1] - 3, 1.1, 1.1, 0))   # a robed woman with a horn of plenty on her arm; thin outline: a thin shadow
for (x, y), e in ((P0, -1), (P1, 1)):                     # the paving runs on to the bridge's own stones
    C.square(rect(x + e * math.sin(math.radians(pb)) * 7, y + e * math.cos(math.radians(pb)) * 7, 15, 13 if e > 0 else 30, pb), 'Ponte Vecchio head')
C.street([pm, (P1[0] + 4, P1[1] + 9), C.m(11.25390, 43.76935), C.m(11.25415, 43.77090), C.m(11.25440, 43.77270)], 'main', 7)
C.street([pm, (P0[0] - math.sin(math.radians(pb)) * 75, P0[1] - math.cos(math.radians(pb)) * 75), C.m(11.25210, 43.76680), C.m(11.25135, 43.76590)], 'main', 7)
C.quarters(town.difference(C.river.buffer(7)), 3000, w=3.6, tilt=7, dead_ends=0.1)
ext = town.difference(C.river.buffer(5))
C.add(ext, kind='extent')
ahead = lambda f, r: (P0[0] - math.sin(math.radians(pb)) * (66 - f) + math.cos(math.radians(pb)) * r, P0[1] - math.cos(math.radians(pb)) * (66 - f) - math.sin(math.radians(pb)) * r)
C.block(Polygon([ahead(*q) for q in ((6, -46), (6, 46), (62, 60), (62, -60))]), floors_min=2, floors_max=2, shops=True, plain=True)     # a tall one by the eye was a plain wall across a third of the picture
C.block(Point(P0).buffer(46), floors_min=2, floors_max=2, shops=True)     # low at the bridge's foot: the river shows on both sides
C.block(LineString([(market[0] + 24, market[1] + 18), (dx - 20, dy - 40)]).buffer(34), floors_min=2, floors_max=2, shops=True)     # low between the Old Market and the cathedral, so the dome stands over them
C.block(LineString([(pm[0], pm[1] - 200), pm, C.m(11.25390, 43.76935), C.m(11.25440, 43.77270)]).buffer(34), floors_min=3, floors_max=5, shops=True)
C.block(ext, floors_min=2, floors_max=4, shops=False)
C.lot_scale = [1.22, 1.14, 0.5]
C.trees = dict(cypress=5, olive=4, broadleaf=1)
C.ships = [dict(model='river-boat', at=C.ll(p), bearing=b) for p, b in (((pm[0] - 60, pm[1] + 22), 295), ((pm[0] + 70, pm[1] - 40), 300), ((pm[0] - 140, pm[1] + 60), 120))]
b0 = math.radians(pb)
C.eye((market[0] - 27, market[1] - 19), 14, 50, pitch=82.8, fov=56, name='hero')   # over the Old Market and its column, with the whole dome and the bell tower over the roofs
C.eye(ahead(40, -1), 21, pb - 0.5, pitch=80.4, fov=40, name='bridge')   # over the last roofs before the river, down the bridge of shops, to the dome
C.view((10, 60), None, bearing=20, zoom=16.3, pitch=60)
C.sign('florence-duomo', 'The dome of Florence', (dx - 6, dy), DB, duo, 153, 1471, None, c=WHITE, tall=1.0)
C.stands = (1471, 1560)
C.write()
