"""Alexandria about AD 100: a straight street down to the Great Harbour, the Pharos across the water.

Almost nothing of it is above ground. The direction of the streets (the Canopic Way lies at about 65 degrees) and the wide
main streets are after Mahmud el-Falaki's survey (1866); the Pharos stood where the fort of Qaitbay is, its three storeys after
H. Thiersch, Pharos (1909): about 100 m high, how high exactly nobody knows. The island was tied to the town by the
Heptastadion, the causeway that has since silted up into the neck of the modern town, so the two harbours are opened again
here. The Caesareum with its two obelisks (now in London and New York) stood near today's Ramleh station; the hill of Pan is
Kom el-Dikka; the Serapeum stood where "Pompey's Pillar" stands (that column is later, 298). Houses are invented by rule."""
import math

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from common import City, column, basilica, circle, colonnade, court_palace, polys, portico, rect, temple

C = City('alexandria', 'Alexandria', 100, (29.8960, 31.2010), pad=(0.0345, 0.0245), seed=53)
C.terrain = dict(smooth_m=110, level=5, keep=0.55)
C.credits = 'Plan after Mahmud el-Falaki (1866), the Pharos after H. Thiersch (1909); houses invented. Coast © OpenStreetMap contributors, Overture Maps. Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='surveys of 1866, descriptions, finds', certain='the Pharos, the causeway, direction of the streets', invented='houses, forms of most buildings')
STONE, PALE, WARM, TILE = '#fbf0d9', '#fffaf0', '#f3e0ba', '#e79a72'
sea = unary_union([p for p in polys(C.osm_water()) if p.area > 90000])
neck = Polygon([C.m(*p) for p in ((29.8835, 31.1930), (29.8905, 31.1965), (29.9005, 31.2005), (29.9030, 31.2030), (29.8925, 31.2100), (29.8868, 31.2098), (29.8790, 31.2050), (29.8700, 31.2012), (29.8740, 31.1960))])
def lapped(ring, amp=13, wave=95):
    """The edge as water lays it: this water lies over the town of today, and its ruled edge crossed the whole harbour."""
    L, n = ring.length, max(8, round(ring.length / 14))
    out = []
    for i in range(n):
        s, p, q = L * i / n, ring.interpolate(L * i / n), ring.interpolate((L * i / n + 1) % L)
        k = amp * (math.sin(s * 2 * math.pi / wave) + 0.6 * math.sin(s * 2 * math.pi / (wave * 0.43) + 1.7) + 0.7 * math.sin(s * 2 * math.pi / (wave * 2.7)))
        d = math.dist((p.x, p.y), (q.x, q.y)) or 1
        out.append((p.x + (q.y - p.y) / d * k, p.y - (q.x - p.x) / d * k))
    return Polygon(out).buffer(0)


neck = neck.union(lapped(neck.buffer(40).exterior).intersection(sea)).buffer(0)
D = 65.25
h0, h1 = C.m(29.8915, 31.1955), C.m(29.8806, 31.2075)
dyke = LineString([h0, h1]).buffer(17, cap_style=2)
C.terrain['low'] = [[C.ll(c) for c in LineString([h0, h1]).buffer(40, cap_style=2).exterior.coords]]   # the causeway: the hump of today's ground stood over half its paving
C.sea = unary_union([sea, neck]).difference(dyke).buffer(3).buffer(-3)
C.sea = unary_union([p for p in polys(C.sea) if p.area > 90000]).buffer(0)

# ---- the Pharos
F = C.m(29.88542, 31.21375)
pw = dict(w=1.6, h=2.8, step=6, y=[14, 26, 38], shape='rect')
ROCK, LIGHT, DEEP = '#c4a679', '#eecb90', '#e3bb7e'   # stronger than the houses: it stands two kilometres off and has to hold against the sky
pha = [dict(t='cyl', a=4, b=-6, r=88, r1=76, n=13, y0=0, y1=2.2, c=ROCK), dict(t='cyl', a=34, b=30, r=44, r1=34, n=9, y0=0, y1=4, c=ROCK), dict(t='box', la=31, lb=31, y0=7, y1=61, c=LIGHT, win=pw), dict(t='box', la=33, lb=33, y0=61, y1=63, c=DEEP, merlon='square'),
       dict(t='cyl', r=9.4, n=8, y0=63, y1=91, c=LIGHT, win=dict(w=1.3, h=2.6, step=9, y=[72, 82], shape='rect')), dict(t='cyl', r=10, n=8, y0=91, y1=92.4, c=DEEP),
       dict(t='cyl', r=4.8, n=12, y0=92.4, y1=99, c=LIGHT)] + [dict(t='cyl', a=round(4 * math.cos(k * math.pi / 4), 2), b=round(4 * math.sin(k * math.pi / 4), 2), r=0.5, n=5, y0=99, y1=105, c=PALE) for k in range(8)]
pha += [dict(t='cone', a=a, b=b, r=r, y0=99, h=h, n=6, c=c) for a, b, r, h, c in ((0, 0, 2.3, 5.6, '#ef7f2f'), (1.5, 1.2, 1.3, 3.6, '#f6b23c'), (-1.6, 0.6, 1.4, 4.2, '#f2952f'), (0.3, -1.8, 1.2, 3.2, '#f6b23c'))]
pha += [ dict(t='cyl', r=5, n=12, y0=105, y1=106.2, c=PALE), dict(t='cone', r=5, y0=106.2, h=4, n=12, c=WARM), dict(t='model', m='driver', y0=110.2, k=3.2, c='#c9a35c')]   # a saviour god with his sceptre (coins; Zeus Soter most likely)
pha += [dict(t='stairs', a=0, b=0, la=0.1, lb=0.1, y0=0, y1=0.1)][:0]
# boulders of the island's own rock round its foot, thrown there against the waves
for k in range(46):
    q, r, z = k * 2.399963, 76 + (k * 37 % 11), 1.5 + (k * 13 % 7) * 0.5
    pha += [dict(t='turned', a=round(4 + r * math.cos(q), 1), b=round(-6 + r * math.sin(q), 1), n=5 + k % 3, c=(ROCK, '#d6bd92', '#b99a70')[k % 3], p=[[z, 0], [round(z * 0.92, 2), 1.6 + k % 3 * 0.4, 1], [round(z * 0.45, 2), 2.7 + k % 4 * 0.4, 1], [0.05, 2.8 + k % 4 * 0.4]])]
# a dark course under each storey's edge, and the corners in the shade: the pen has faded out at this distance
EDGE = '#9c7c62'
pha += [dict(t='box', la=q, lb=q, y0=y, y1=y + 1.5, c=EDGE) for q, y in ((32.4, 60.6),)]
pha += [dict(t='box', a=i * 15.4, b=j * 15.4, la=1.5, lb=1.5, y0=7, y1=60.6, c=EDGE) for i in (-1, 1) for j in (-1, 1)]
pha += [dict(t='cyl', r=10.1, n=8, y0=89.6, y1=91, c=EDGE)]
# round its foot a court with halls on all sides (Thiersch; how it looked is not known), white stone; the high door in the front, Tritons blowing their horns at the corners of the
# first storey, as on the coins; before the door the king and the queen as giants (their pieces lie in the sea before Qaitbay's fort, J.-Y. Empereur)
foot = [dict(t='box', la=104, lb=104, y0=0, y1=4, c=WARM)]
for q in (-1, 1):
    foot += [dict(t='box', a=q * 47, la=10, lb=104, y0=4, y1=10, c=WARM, merlon='square', win=dict(w=1.4, h=2.2, step=6.5, y=5.6, shape='rect')), dict(t='box', b=q * 47, la=84, lb=10, y0=4, y1=10, c=WARM, merlon='square', win=dict(w=1.4, h=2.2, step=6.5, y=5.6, shape='rect'))]
    foot += [dict(t='box', a=q * 47, b=p, la=13, lb=13, y0=4, y1=14, c=LIGHT, merlon='square') for p in (-47, 47)]
    foot += [colonnade(q * 40.5, -40, q * 40.5, 40, 8.8, 17, PALE, 0.5, 4, 0.9), colonnade(-40, q * 40.5, 40, q * 40.5, 8.8, 17, PALE, 0.5, 4, 0.9)]
    foot += [dict(t='box', a=q * 15.8, la=0.8, lb=8, y0=7, y1=19, c=PALE, win=dict(w=4, h=9.6, step=8, y=8, n=1, shape='rect', edge=1)), dict(t='stairs', a=q * 20.5, la=-q * 8, lb=9, y0=4, y1=8, n=8, c=PALE)]
    foot += [dict(t='box', a=q * 24, b=p * 7.4, la=3.4, lb=3.4, y0=4, y1=6.4, c=PALE, marks=False) for p in (-1, 1)] + [dict(t='model', m=m, a=q * 24, b=p, y0=6.4, k=6.2, turn=0 if q > 0 else 180, c='#e2b39a') for m, p in (('driver', 7.4), ('goddess', -7.4))]
    foot += [dict(t='model', m='driver', a=q * 14, b=p * 14, y0=63, k=3, turn=(0 if q > 0 else 180) + p * q * 45, c='#b08a4c') for p in (-1, 1)]
C.mark('The Pharos', F, D - 90, pha + foot, 116, c=PALE, on='high')

# ---- the harbour front: the Caesareum and its obelisks
cb = D - 90
S = lambda a, b: (math.sin(math.radians(cb)) * a + math.cos(math.radians(cb)) * b, math.cos(math.radians(cb)) * a - math.sin(math.radians(cb)) * b)   # a towards the harbour, b along the shore eastwards
zx, zy = C.m(29.9002, 31.1996)
at = lambda a, b: (zx + S(a, b)[0], zy + S(a, b)[1])
C.mark('Caesareum', at(-62, 60), cb, temple(46, 25, 12, PALE, TILE, 3.2, (6, 11), 0.95), 22, c=PALE, on='low')
C.mark('Caesareum court west', at(-62, 31), cb, portico(86, -1, PALE, TILE, 7, 7), 10, c=PALE, on='low')
C.mark('Caesareum court east', at(-62, 89), cb, portico(86, 1, PALE, TILE, 7, 7), 10, c=PALE, on='low')
for k, b in enumerate((49, 71)):
    C.mark(f'Obelisk {k + 1}', at(-24, b), cb, [dict(t='box', la=4.4, lb=4.4, y0=0, y1=2.4, c=PALE), dict(t='cyl', r=1.65, r1=1.1, n=4, turn=45, y0=2.4, y1=22, c='#e6b392'), dict(t='cone', r=1.1, y0=22, h=1.9, n=4, c='#d9b765')], 24, c='#e6b392', on='low')
C.square(Polygon([at(-22, 20), at(-22, 100), at(-108, 100), at(-108, 20)]), 'Caesareum court')
for k in range(4):
    C.mark(f'Harbour store {k + 1}', at(-22, -190 + k * 42), cb, [dict(t='box', b=s * 9, la=30, lb=18, y0=0, y1=8, c=WARM, roof='gable', rise=3.6, rc=TILE, win=dict(w=1.2, h=1.4, step=5, y=5, shape='rect')) for s in (-1, 1)], 12, c=WARM, on='low')

# ---- the straight streets
town = Polygon([at(-14, -330), at(-14, 330), at(-700, 330), at(-700, -330)]).difference(C.sea.buffer(9))
W0 = 0
C.street([at(20, W0), at(-720, W0)], 'main', 14)
CAN = -420
C.street([at(CAN, -340), at(CAN, 340)], 'main', 24)
for k in range(6):                                    # porticoes on both sides of the Canopic Way
    for s in (-1, 1):
        b = -285 + k * 104 + (14 if k > 2 else 0)
        if abs(b) < 46:
            continue
        C.mark(f'Canopic portico {k * 2 + (s > 0) + 1}', at(CAN + s * 16.5, b), D, portico(88, -s, PALE, TILE, 6, 6.6), 10, c=PALE, on='low')
BOARD = '#b88d62'
for k in range(9):                                    # short porches of boards on columns, gaps at the side lanes and the house doors
    for s in (-1, 1):
        a = -52 - k * 37 + (9 if s > 0 else 0)
        C.mark(f'Harbour street portico {k * 2 + (s > 0) + 1}', at(a, s * 11), cb, portico(20 + (k * 7 + s) % 3 * 3, s, PALE, BOARD, 4.6, 4.6), 7, c=PALE, on='low')
C.mark('Four-way arch', at(CAN, 0), cb, [dict(t='box', a=i * 7, b=j * 7, la=5, lb=5, y0=0, y1=10.4) for i in (-1, 1) for j in (-1, 1)] + [dict(t='box', la=20, lb=20, y0=10.4, y1=15, roof='pyramid', rise=3, rc=TILE)], 18, c=PALE, on='low')
C.mark('Gymnasium', at(CAN - 74, 160), D, court_palace(190, 86, 9, 1, 1, 13, STONE, None, dict(w=1.6, h=3.6, step=4.4, y=3, shape='rect')), 9, c=STONE, on='low')
C.mark('Theatre of the harbour', at(-190, 270), cb, [dict(t='cyl', a=0, r=44, n=20, y0=0, y1=16, c=STONE, win=dict(w=3.2, h=6, step=9, y=[1, 8.6]))], 17, c=STONE, on='low')
px, py = C.m(29.90385, 31.19540)
C.mark('Hill of Pan', (px, py), 0, [dict(t='cone', r=34, y0=0, h=19, n=14, c='#e3d3a4'), dict(t='cyl', r=6, n=12, y0=16, y1=22, c=PALE), dict(t='cone', r=6.6, y0=22, h=3, n=12, c=TILE)], 25, c='#e3d3a4', on='low')
sx, sy = C.m(29.89650, 31.18250)
# The Serapeum in its Roman form (begun after the fire of 181 AD, but its Ptolemaic court stood on the same lines: McKenzie, Gibson and Reyes, JRS 94, 2004): on the town's one hill, a court walled round with
# porticoes, a stair of a hundred steps from the east, a pool inside it, the temple of Serapis to the north. Number of columns and the gate's form are guesses
ser = [dict(t='box', la=164, lb=78, y0=0, y1=10, c=WARM, pilasters=dict(step=11, w=2.2, d=0.5)), dict(t='stairs', a=-30, b=51, la=24, lb=24, turn=0, y0=0, y1=0.1, n=1, c=PALE)][:1]
for q in (-1, 1):
    ser += [colonnade(-78, q * 32.4, 78, q * 32.4, 16.6, 36, PALE, 0.48, 10, 0.9), dict(t='box', b=q * 38.4, la=164, lb=1.2, y0=10, y1=18.4, c=STONE), dict(t='box', b=q * 35.3, la=164, lb=6.6, turn=0 if q > 0 else 180, y0=17.5, y1=17.8, c=PALE, roof='lean', rise=1.9, rc=TILE, over=0.3),
            colonnade(q * 75.4, -32, q * 75.4, 32, 16.6, 15, PALE, 0.48, 10, 0.9), dict(t='box', a=q * 81.4, la=1.2, lb=78, y0=10, y1=18.4, c=STONE), dict(t='box', a=q * 78.4, la=65, lb=6.4, turn=-90 if q > 0 else 90, y0=17.5, y1=17.8, c=PALE, roof='lean', rise=1.9, rc=TILE, over=0.3)]
ser += [dict(dict(q, a=q.get('a', 0) + 38) if q['t'] != 'cols' else dict(q, a0=q['a0'] * -1 + 38, a1=q['a1'] * -1 + 38), y0=q.get('y0', 0) + 10, y1=q['y1'] + 10) for q in temple(50, 30, 14, '#fffaf0', TILE, 3, (6, 10), 1.0)]
ser += [dict(t='stairs', a=8, la=8, lb=20, y0=10, y1=13, n=8, c=PALE)]
# the gate at the head of the stair: four columns under a gable, on a tongue of the platform
ser += [dict(t='box', a=-34, b=43, la=26, lb=10, y0=0, y1=10, c=WARM), dict(t='box', a=-34, b=38.6, la=16, lb=1.6, y0=10, y1=20, c='#fffaf0', win=dict(w=5, h=7.6, step=16, y=10.1, n=1, shape='rect')), dict(t='box', a=-34, b=42.4, la=9.4, lb=19, turn=90, y0=20, y1=21.6, c='#fffaf0', roof='gable', rise=4, rc=TILE, over=0.4)]
for q in (-8.2, -2.9, 2.9, 8.2):
    ser += column(-34 + q, 46.2, 0.72, 10, 20, '#fffaf0')
ser += [dict(t='box', a=-34, b=48 + k * 1.05, la=22, lb=1.05, y0=0, y1=round(10 - (k + 1) * 0.48, 2), c=PALE, noCorner=True, marks=False, pen='hair') for k in range(20)]
ser += [dict(t='flat', a=-34, b=0, la=18, lb=12, y=10.06, c='#8fc0c8'), dict(t='box', a=-34, b=20, la=3, lb=3, y0=10, y1=12.4, c=PALE, marks=False), dict(t='model', m='bull', a=-34, b=20, y0=12.4, k=3.4, turn=90, c='#8d6d58')]   # the Apis bull (one of black stone was found here)
for q in (-1, 1):
    ser += [dict(t='box', a=1, b=q * 14, la=3, lb=3, y0=10, y1=11.6, c=PALE, marks=False), dict(t='cyl', a=1, b=q * 14, r=1.35, r1=0.9, n=4, turn=45, y0=11.6, y1=24, c='#e0a78c'), dict(t='cone', a=1, b=q * 14, r=0.9, y0=24, h=1.7, n=4, c='#e0a78c')]
C.mark('Serapeum', (sx, sy), cb, ser, 34, c=PALE, on='low')
# it stood in Rhakotis, the oldest quarter, not on a bare plain: a square before the stair, lanes and low houses round it (which stood where is invented)
sr = lambda a, b: (sx + S(a, b)[0], sy + S(a, b)[1])
C.square(Polygon([sr(-96, 40), sr(96, 40), sr(96, 101), sr(-96, 101)]), 'Before the Serapeum')
C.street([sr(-34, 101), sr(-34, 250)], 'main', 12)
C.street([sr(-215, 106), sr(-92, 106), sr(60, 106), sr(215, 106)], 'street', 7)
C.street([sr(-101, 106), sr(-101, -60), sr(101, -60), sr(101, 106)], 'street', 7)
rhak = Polygon([sr(-230, -150), sr(230, -150), sr(230, 250), sr(-230, 250)]).difference(Polygon([sr(-98, -57), sr(98, -57), sr(98, 103), sr(-98, 103)]))
C.quarters(rhak, 3000, w=3.6, tilt=7, dead_ends=0.25)
C.add(rhak, kind='extent')
C.block(rhak, floors_min=1, floors_max=2, shops=False)
C.row([sr(-88, 98), sr(-46, 98)], 9, 'palm', 11, 0.8)
C.row([sr(-22, 98), sr(56, 98)], 9, 'palm', 11, 0.8)
C.grid(town, D, 74, 92, w=6.5, off=at(CAN, 0), jitter=0)
C.quarters(town, 3400, w=3.6, tilt=1.5, dead_ends=0)
C.add(town, kind='extent')
C.block(LineString([at(-8, 0), at(-720, 0)]).buffer(40), floors_min=2, floors_max=3, shops=True)
C.block(town, floors_min=1, floors_max=3, shops=False)
# the village on the island and the causeway to it
isle = max((p for p in polys(C.frame.difference(C.sea)) if p.distance(Point(F)) < 60 or p.contains(Point(F))), key=lambda p: p.area)
C.street([h0, h1], 'main', 25)
for s in (-1, 1):
    C.wall_line(f'Causeway parapet {(s + 3) // 2}', LineString([h0, h1]).parallel_offset(14, 'left' if s < 0 else 'right'), 3, 2, None, None, seg=260, c=PALE)
# "a few seamen live near the tower" (Strabo 17.1.6); how many houses, and where, is a guess: low houses along the shore of the island, their boats on the beach
V = lambda x, y: (F[0] + x, F[1] + y)
shore = [h1, V(-390, -560), V(-322, -480), V(-262, -372), V(-212, -262), V(-160, -176), V(-96, -112)]
C.street(shore, 'street', 7)
hamlet = LineString(shore[1:-1]).buffer(62).difference(C.sea.buffer(24)).difference(Point(F).buffer(125)).buffer(0)
C.quarters(hamlet, 2600, w=3.2, tilt=14, dead_ends=0.3)
C.add(hamlet, kind='extent')
C.block(hamlet, floors_min=1, floors_max=1, shops=False)
C.row([at(-13, b) for b in (-320, -10)], 26, 'palm', 12, 2)
C.row([at(-13, b) for b in (14, 320)], 26, 'palm', 12, 2)
C.garden(Polygon([at(CAN - 30, 60), at(CAN - 30, 118), at(CAN - 118, 118), at(CAN - 118, 60)]).buffer(-6), 'garden of the gymnasium')
C.lot_scale = [1.4, 1.15, 0.5]
C.trees = dict(palm=6, sycamore=2, broadleaf=1)
sh = lambda a, b, brg, m='galley-square-sail': dict(model=m, at=C.ll(at(a, b)), bearing=brg)
C.ships = [sh(150, 24, 300), sh(160, -60, 60), sh(240, 90, 330), sh(420, -120, 120), sh(620, 60, 20), sh(128, 118, 65), sh(118, -120, 245), sh(900, -220, 330)]
C.ships += [dict(model='river-boat', at=C.ll(V(x, y)), bearing=b, size=z, rig=r, dry=True) for x, y, b, z, r in ((-254, -404, 20, [0.72] * 3, 'bare'), (-246, -390, 64, [0.85] * 3, 'bare'), (-244, -371, 84, [0.7] * 3, 'bare'), (-236, -350, 70, [0.8] * 3, 'bare'), (-218, -298, 52, [0.62] * 3, 'bare'), (-199, -260, 78, [0.7] * 3, 'bare'))]
# their nets hung out to dry on poles
def net(i, x, y, turn):
    parts = [dict(t='cyl', a=a, r=0.06, r1=0.04, n=5, y0=0, y1=1.6, c='#8a6646', pen='hair') for a in (-2.6, 0, 2.6)] + [dict(t='box', a=0, la=5.4, lb=0.06, y0=1.44, y1=1.5, c='#8a6646', pen='hair', marks=False, noCorner=True)]
    # open mesh, hanging deeper between the poles
    sag = lambda a: 0.62 - 0.22 * math.sin(math.pi * ((a + 2.6) % 2.6) / 2.6)
    for k in range(17):
        a = -2.4 + k * 0.3
        parts.append(dict(t='box', a=round(a, 2), b=0.04, la=0.035, lb=0.03, y0=round(sag(a), 2), y1=1.44, c='#9c8358', pen='hair', marks=False, noCorner=True))
    parts += [dict(t='box', a=0, b=0.04, la=4.9, lb=0.03, y0=y, y1=y + 0.035, c='#9c8358', pen='hair', marks=False, noCorner=True) for y in (0.66, 0.92, 1.18)]
    C.mark(f'Nets drying {i}', V(x, y), turn, parts, 2, c=PALE, on='low')


for i, q in enumerate(((-250, -398, 40), (-240, -347, 24))):
    net(i + 1, *q)
# seamen's houses with their walled yards on the shore side of the street (a guess, as all of the hamlet)
def seaman(i, x, y, turn, la=6.4, lb=5.2, h=3.1, tiled=False, yard=6):
    parts = [dict(t='box', a=0, b=0, la=la, lb=lb, y0=0, y1=h, c=WARM, win=dict(w=0.5, h=0.6, step=3.1, y=1.7, shape='rect'), **(dict(roof='gable', rise=1.2, rc=TILE, over=0.35) if tiled else {}))]
    if not tiled:
        parts += [dict(t='box', a=a, b=b, la=p, lb=q, y0=h, y1=h + 0.4, c=WARM, marks=False) for a, b, p, q in ((0, lb / 2 - 0.15, la, 0.3), (0, 0.15 - lb / 2, la, 0.3), (la / 2 - 0.15, 0, 0.3, lb - 0.6), (0.15 - la / 2, 0, 0.3, lb - 0.6))]
    m = la / 2 + yard / 2
    parts += [dict(t='box', a=a, b=b, la=p, lb=q, y0=0, y1=1.7, c=PALE) for a, b, p, q in ((m, lb / 2 - 0.2, yard, 0.4), (m, 0.2 - lb / 2, yard, 0.4), (la / 2 + yard - 0.2, 0, 0.4, lb - 0.8))]
    C.mark(f"Seaman's house {i}", V(x, y), turn, parts, 4, c=WARM, on='low')


def shoreside(d, off, seg):
    """A point `d` m along a stretch of the hamlet's street, `off` m to its shore side; with the way it runs."""
    (x0, y0), (x1, y1) = shore[seg], shore[seg + 1]
    b = math.atan2(x1 - x0, y1 - y0)
    return x0 - F[0] + math.sin(b) * d + math.cos(b) * off, y0 - F[1] + math.cos(b) * d - math.sin(b) * off, math.degrees(b)


# wall to wall along the paving, some set back a little, the boats behind them
for i, (seg, d, la, lb, h, tiled, yard, back) in enumerate(((2, 99, 7, 5.4, 3.1, True, 5, 0), (2, 111.5, 6.4, 5.0, 3.3, False, 4.5, 0.6), (3, 1.5, 7.2, 5.4, 3.0, True, 4.5, 0.2), (3, 14, 6.4, 5.2, 3.5, False, 5, 0.5), (3, 27, 7, 5.4, 3.1, True, 5, 0), (3, 44, 6.4, 5, 3.3, False, 4, 0.8), (3, 56, 7, 5.4, 3.0, True, 5, 0.2), (3, 74, 6.4, 5.2, 3.4, False, 5, 0))):
    x, y, b = shoreside(d, 3.9 + lb / 2 + back, seg)
    seaman(i + 1, x, y, b, la, lb, h, tiled, yard)
C.eye(V(-279, -404), 12, 33, pitch=79.6, fov=47, name='hero')   # down the seamen's street on the lighthouse's own island, the harbour on the right
C.eye(V(-268, -418), 8, 32, pitch=79.5, fov=54, name='beach')   # by their boats
C.eye(at(-150, -2), 20, cb % 360 - 9, pitch=79.8, fov=32, name='street')   # over the harbour street, with the Pharos across the water
C.eye((h0[0] + 0.71 * (h1[0] - h0[0]), h0[1] + 0.71 * (h1[1] - h0[1])), 13, 346, pitch=79.5, fov=42, name='pharos')   # on the causeway, as near as one comes over land
C.eye(sr(-34, 190), 24, (cb - 90) % 360, pitch=78, fov=50, name='serapeum')   # up the street to the stair of the Serapeum
C.view(at(-200, 0), None, bearing=325, zoom=15.8, pitch=62)
C.sign('alexandria-pharos', 'The Pharos', F, D - 90, [p for p in pha if p.get('la') != 104 and p.get('c') != ROCK and p['t'] != 'turned'], 34, -280, 1303, c=PALE, tall=1.0, note='After Thiersch (1909); its height is an estimate.')
C.stands = (20, 365)
C.write()
