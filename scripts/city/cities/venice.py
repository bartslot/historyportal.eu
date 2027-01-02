"""Venice about 1500: the Grand Canal at the wooden Rialto bridge, and Saint Mark's.

Canals and lanes are today's (they have hardly moved since Jacopo de' Barbari drew the city from above in 1500), from
OpenStreetMap. The wooden bridge with its lifting middle and two rows of shops is after de' Barbari's view and Carpaccio's
painting of about 1496; the campanile carries the low roof it had between the lightning of 1489 and the new belfry of 1513;
the clock tower was finished in 1499. Houses are invented by rule on the real lanes. Not there yet: the stone Rialto (1591),
the Library (from 1537), the Salute (from 1631)."""
import math

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from common import City, basilica, church, colonnade, court_palace, lines, polys, rect

C = City('venice', 'Venice', 1500, (12.3368, 45.4361), pad=(0.021, 0.0145), seed=41)
C.terrain = dict(level=1.6, keep=0.0, smooth_m=60)
C.credits = "Houses and bridge after Jacopo de' Barbari's view of 1500. Canals and lanes © OpenStreetMap contributors, Overture Maps. Ground: Mapzen Terrain Tiles."
C.source = dict(basis="de' Barbari 1500, standing buildings", certain="canals, lanes, San Marco, the Doge's palace, the campanile", invented='the single houses')
STONE, PINK, BRICK, LEAD, TILE, WOOD = '#fbf3e4', '#f6cdb8', '#eab496', '#a9b8c4', '#dd8f6c', '#c39a6b'
wat = C.osm_water(min_area=60)
C.sea = wat
C.sea = unary_union(polys(wat, 60)).buffer(0)
GC = max((g for g, p in C.features('water') if 'Polygon' in g.geom_type and 'Canal Grande' in (p.get('names') or '')), key=lambda g: g.area, default=None)
if GC is not None:
    # the canal's edge without today's landing slips and steps: they drew it as a zigzag
    side = C.sea.difference(GC.buffer(0.3))
    smooth = GC.buffer(-8).buffer(14).buffer(-6)
    C.sea = unary_union([side.difference(GC.buffer(5).difference(smooth).difference(side.buffer(-1.5).buffer(1.6))), smooth, side.buffer(-1.5).buffer(8).intersection(GC.buffer(4))]).buffer(0)
    GC = smooth

# ---- Saint Mark's: the square and what stands on it
(px0, py0), PL, PW, PB = C.find('^Procuratie Vecchie')
t = math.radians(PB)
F = lambda a, b: (px0 + math.sin(t) * a + math.cos(t) * b, py0 + math.cos(t) * a - math.sin(t) * b)   # a east along the arcade, b south
hw = PW / 2
C.mark('Procuratie Vecchie', F(0, 0), PB, [dict(t='arcade', a0=-PL / 2, b0=hw - 1.2, a1=PL / 2, b1=hw - 1.2, y0=0, y1=6.5, bays=40, d=2.4, c=STONE), dict(t='box', b=-1.2, la=PL, lb=PW - 2.4, y0=0, y1=6.5, c=PINK), dict(t='box', la=PL, lb=PW, y0=6.5, y1=13, c=PINK, merlon='step', roof='gable', rise=2.4, rc=TILE, win=dict(w=1.0, h=2.8, step=2.0, y=8.2, shape='round', frame=STONE))], 15, c=PINK, on='low')
(bx, by), BL, BW, BB = C.find('^Basilica di San Marco')
BB = PB
dm = lambda a, b, r, y: [dict(t='cyl', a=a, b=b, r=r, n=16, y0=y - 4, y1=y, c=STONE, win=dict(w=0.9, h=2, step=9, y=y - 3)), dict(t='dome', a=a, b=b, r=r * 1.06, y0=y, h=r * 1.35, n=16, m=5, shape='bulb', ribs=8, c=LEAD, finial=3.4)]
bas = [dict(t='box', la=70, lb=36, y0=0, y1=20, c=STONE, rc=LEAD, win=dict(w=2.4, h=4, step=7, y=13)), dict(t='box', a=6, la=28, lb=62, y0=0, y1=20, c=STONE, rc=LEAD, win=dict(w=2.4, h=4, step=7, y=13)),
       dict(t='box', a=-31, la=8, lb=52, y0=0, y1=13, c=STONE), dict(t='box', a=-31.4, la=5, lb=50, y0=13, y1=21.4, c=STONE)]
# the front as Gentile Bellini painted it in 1496 and as it stands: five deep porches between two rows of dark marble columns, gold mosaic in every arch, over the terrace the four bronze
# horses before the great window, and over each upper arch a gilded crest that ends in a point with a statue on it, slender canopies between them
GOLDEN, GILT, MARBLE = '#eec25c', '#dcae4a', ('#8fa79b', '#c98f7c', '#e9dfc8')


SKIN, HAIRS = '#f2cda4', ('#8a6242', '#c9bda8', '#5d4433')


def disc(r, v, n=12, u=0.0):
    return [[round(u + r * math.cos(2 * math.pi * k / n), 3), round(v + r * math.sin(2 * math.pi * k / n), 3)] for k in range(n)]


def saint(a, b, y, h, robe, mantle, pose=0, hair=0, beard=True, veil=False):
    """A figure of the gold mosaics, laid of flat pieces as they are: halo, long robe with a mantle over one shoulder, a face, and in the hands a book, a staff or a blessing."""
    k, sg = h / 10.0, -1 if pose % 2 else 1
    def pl(d, c, pts, pen='hair'):
        return dict(t='plate', a=round(a - d, 3), b=b, y=y, turn=90, d=0.05, c=c, pts=[[round(sg * u * k, 3), round(v * k, 3)] for u, v in (pts if sg > 0 else pts[::-1])], pen=pen)
    out = [pl(0.02, '#fff4d2', disc(1.36, 8.7), False), pl(0.05, '#d9a23f', disc(1.12, 8.7)),
           pl(0.09, robe, [[1.35, 0.25], [1.5, 2.6], [1.25, 5.2], [1.45, 6.6], [0.75, 7.6], [-0.75, 7.6], [-1.45, 6.6], [-1.25, 5.2], [-1.5, 2.6], [-1.25, 0.25]]),
           pl(0.13, mantle, [[1.6, 1.6], [1.75, 4.4], [1.55, 6.8], [0.8, 7.65], [0.25, 7.5], [0.35, 6], [-0.7, 4.6], [-1.6, 3.9], [-1.5, 3.1], [-0.2, 2.8]]),
           pl(0.12, SKIN, [[0.9, 0], [0.8, 0.35], [0.15, 0.35], [0.1, 0]], False), pl(0.12, SKIN, [[-0.1, 0], [-0.15, 0.35], [-0.8, 0.35], [-0.9, 0]], False),
           pl(0.15, HAIRS[hair], disc(0.84, 8.85), False), pl(0.19, SKIN, [[0.5, 8.15], [0.62, 8.75], [0.45, 9.25], [-0.45, 9.25], [-0.62, 8.75], [-0.5, 8.15], [-0.22, 7.7], [0.22, 7.7]], False)]
    if beard:
        out.append(pl(0.22, HAIRS[hair], [[0.6, 8.5], [0.36, 8.3], [0.3, 8.28], [-0.3, 8.28], [-0.36, 8.3], [-0.6, 8.5], [-0.45, 7.7], [0, (7.1, 7.45, 6.7)[hair]], [0.45, 7.7]], False))
    if veil:                                                # Mary: her mantle drawn over her head
        out.insert(6, pl(0.145, mantle, [[1.25, 7.2], [1.0, 8.6], [0.72, 9.6], [0, 10.0], [-0.72, 9.6], [-1.0, 8.6], [-1.25, 7.2]]))
    # large eyes under one line of brows, a long nose, a small mouth, as the mosaic makers laid them
    dark = '#4a342b'
    for u in (-0.27, 0.27):
        out += [pl(0.24, '#fffaf0', [[u + 0.19, 8.72], [u, 8.84], [u - 0.19, 8.72], [u, 8.62]], False), pl(0.27, dark, [[u + 0.08, 8.65], [u + 0.08, 8.82], [u - 0.08, 8.82], [u - 0.08, 8.65]], False),
                pl(0.24, dark, [[u + 0.24, 8.88], [u, 9.0], [u - 0.24, 8.88], [u - 0.24, 8.93], [u, 9.07], [u + 0.24, 8.93]], False)]
    out += [pl(0.24, '#cf9a72', [[0.05, 8.9], [0.12, 8.36], [-0.1, 8.36], [-0.03, 8.9]], False), pl(0.25, '#b0574a', [[0.17, 8.14], [0.17, 8.22], [-0.17, 8.22], [-0.17, 8.14]], False)]
    if pose < 2:
        out += [pl(0.18, '#fbeed2', [[-0.1, 4.7], [-0.1, 6.1], [-1.15, 6.1], [-1.15, 4.7]]), pl(0.21, SKIN, disc(0.27, 4.9, 6, -0.6), False)]
    elif pose < 4:
        out += [pl(0.18, '#8a5f3e', [[-1.75, 0.2], [-1.75, 9.6], [-1.95, 9.6], [-1.95, 0.2]]), pl(0.2, robe, [[-1.0, 6.2], [-1.85, 6.0], [-1.85, 5.4], [-0.9, 5.2]]), pl(0.23, SKIN, disc(0.3, 5.7, 6, -1.85), False)]
    else:
        out += [pl(0.18, robe, [[-0.9, 5.4], [-1.0, 6.6], [-1.9, 7.4], [-2.1, 6.9]]), pl(0.21, SKIN, [[-1.8, 7.0], [-1.75, 7.9], [-1.95, 8.2], [-2.2, 7.9], [-2.15, 7.0]], False)]
    return out


ROBES = (('#6f8fb0', '#c4796a'), ('#efe2c6', '#6f8fb0'), ('#7f9a7c', '#e8c9a0'), ('#c4796a', '#7f9a7c'), ('#b8a0b4', '#f1e3c4'))
who = 0
bays = [(-20.6, 7.2), (-10.9, 7.2), (0, 9.4), (10.9, 7.2), (20.6, 7.2)]
for q, w in bays:
    big = w > 8
    H_ = 13 if not big else 14.2
    bas += [dict(t='arch', a0=-37.2, b0=q - w / 2 - 1.2, a1=-37.2, b1=q + w / 2 + 1.2, y1=H_, w=w, hs=H_ - w / 2 - 1.7, d=4.4, c='#fdf3e2', oc=GOLDEN)]
    top = H_ - 1.9
    bas += [dict(t='box', a=-35.3, b=q, la=0.6, lb=w, y0=0, y1=6.2, c='#e3cfae', win=dict(w=2.4, h=4.4, step=9, y=0.1, n=1, c='#7a5a40', edge=0.3)), dict(t='plate', a=-35.4, b=q, y=6.2, turn=90, d=0.5, c=GOLDEN, pts=[[w / 2, 0], [w / 2, round(top - 6.2, 2)], [-w / 2, round(top - 6.2, 2)], [-w / 2, 0]])]
    # the saints of the mosaics, flat on their gold (which stood where is only known from Bellini's picture: ours are just figures)
    for front, y, hs, spread in ((-35.9, 6.4, (3.7, 2.9), 0.25),) + (() if big else ((-36.15, 13.5, (4.6, 3.4), 0.28),)):
        for e, h in ((0, hs[0]), (-w * spread, hs[1]), (w * spread, hs[1])):
            who += 1
            bas += saint(front, round(q + e, 2), y, h, *ROBES[who * 3 % 5], pose=(who * 7 + who // 5) % 6, hair=who % 3, beard=who % 4 != 0 and who % 5 != 1, veil=who % 5 == 1)
    # the upper arch: a gold mosaic (the great window in the middle), its crest a curve that sweeps up into a point
    r, y = w / 2 + 0.6, 14.2 if big else 13.2
    ux = -35.6
    arc = [[round(r * math.cos(math.pi * k / 10), 2), round(3.4 + r * math.sin(math.pi * k / 10), 2)] for k in range(11)]
    bas += [dict(t='plate', a=ux - 0.45, b=q, y=y, turn=90, d=0.5, c='#7f8f96' if big else GOLDEN, pts=[[r * 1.0, 0]] + arc + [[-r * 1.0, 0]], pen='side')]
    tip = 3.4 + r * 1.62
    crest = [[r + 0.7, 3.2], [r + 0.75, 4.2], [r * 0.86, 3.4 + r * 0.72], [r * 0.45, 3.4 + r * 1.08], [r * 0.14, 3.4 + r * 1.3], [0, tip], [-r * 0.14, 3.4 + r * 1.3], [-r * 0.45, 3.4 + r * 1.08], [-r * 0.86, 3.4 + r * 0.72], [-r - 0.7, 4.2], [-r - 0.7, 3.2]]
    bas += [dict(t='plate', a=ux, b=q, y=y, turn=90, d=0.5, c=GILT, pts=[[round(u, 2), round(v, 2)] for u, v in crest], pen='side')]
    bas += [dict(t='model', m='driver' if big else 'goddess', a=ux, b=q, y0=round(y + tip - 0.15, 2), k=1.5 if big else 1.15, turn=180, c='#f6ecd6')]
    if big:                                             # panes of the window
        bas += [dict(t='box', a=ux - 0.75, b=q + u, la=0.12, lb=0.3, y0=y, y1=round(y + 3.2 + math.sqrt(max(0, r * r - u * u)), 2), c=STONE, marks=False, noCorner=True) for u in (-3, -1, 1, 3)]
for q in (-25.6, -15.8, -5.7, 5.7, 15.8, 25.6):         # the piers: columns of coloured marble in two rows, over them a canopy with its spire
    for k, e in enumerate((-0.75, 0.75)):
        for y0, y1 in ((0.7, 5.4), (6.1, 10.2)):
            bas += [dict(t='turned', a=-39.7, b=q + e, n=8, c=MARBLE[(k + int(y0)) % 3], p=[[0.42, y0], [0.42, y0 + 0.25, 1], [0.3, y0 + 0.35], [0.28, y1 - 0.5], [0.44, y1 - 0.1, 1], [0.44, y1]])]
    bas += [dict(t='box', a=-39.5, b=q, la=1.6, lb=2.9, y0=y, y1=y + 0.7, c='#fdf3e2', marks=False) for y in (0, 5.4, 10.2)]
    bas += [dict(t='box', a=-36, b=q, la=1.7, lb=1.7, y0=13, y1=18.4, c='#fdf3e2', marks=False, win=dict(w=0.9, h=3.4, step=3, y=14, n=1, edge=0.2, shape='pointed')), dict(t='cone', a=-36, b=q, r=1.25, y0=18.4, h=6.4, n=6, c='#f3e4c4'), dict(t='model', m='goddess', a=-36, b=q, y0=24.6, k=0.8, turn=180, c='#f6ecd6')]
bas += [dict(t='box', a=-39.1, b=e * 15.2, la=0.3, lb=21, y0=13, y1=14.1, c='#fdf3e2', marks=False) for e in (-1, 1)]
bas += [dict(t='box', a=-38, la=2.6, lb=8.4, y0=14.2, y1=14.8, c='#fdf3e2', marks=False)]
bas += [dict(t='model', m='horse', a=-38.2, b=q, y0=14.8, k=1.05, turn=180, c='#c99b45') for q in (-3.1, -1.1, 1.1, 3.1)]
for a, b, r, y in ((6, 0, 6.8, 25), (-17, 0, 6.6, 24.4), (27, 0, 6, 23.6), (6, -21, 5.8, 23.6), (6, 21, 5.8, 23.6)):
    bas += dm(a, b, r, y)
C.mark("Saint Mark's Basilica", (bx, by), BB, bas, 43, c=STONE, on='low')
(tx, ty), *_ = C.find('^Campanile di San Marco')
camp = [dict(t='box', la=12.8, lb=12.8, y0=0, y1=50, c=BRICK, pilasters=dict(step=3.2, w=0.9, d=0.35)), dict(t='box', la=13.8, lb=13.8, y0=50, y1=51, c=STONE), dict(t='box', la=12.6, lb=12.6, y0=51, y1=58.5, c=STONE, win=dict(w=1.7, h=5, step=2.6, y=52)), dict(t='box', la=13.6, lb=13.6, y0=58.5, y1=59.3, c=STONE, roof='pyramid', rise=5, rc=TILE, over=0.4)]
C.mark("Campanile of Saint Mark's", (tx, ty), 162, camp, 64, c=BRICK, on='low')
dx, dy = C.m(12.34047, 45.43368)
W2 = dict(w=2.3, h=5.2, step=7.4, y=15.6, shape='pointed', frame=STONE, c='#93806f')
PD, H2 = '#f7d5c2', 23.5
doge = []
for (a, b, la, lb) in ((0, 29, 76, 17), (-30, -4, 17, 50), (31, -4, 14, 50)):
    doge.append(dict(t='box', a=a, b=b, la=la - 1, lb=lb - 1, y0=0, y1=12.5, c=STONE))
    doge.append(dict(t='box', a=a, b=b, la=la, lb=lb, y0=12.5, y1=H2, c=PD, merlon='step', win=W2, rc='#d8c3ac'))
doge += [dict(t='arcade', a0=-38, b0=37.2, a1=38, b1=37.2, y0=0, y1=6.4, bays=17, d=1.4, shape='pointed', oh=5.2, c=STONE), dict(t='arcade', a0=-38, b0=37.2, a1=38, b1=37.2, y0=6.4, y1=12.5, bays=34, d=1.4, shape='pointed', oh=4.6, c=STONE),
         dict(t='arcade', a0=-38.2, b0=-29, a1=-38.2, b1=38, y0=0, y1=6.4, bays=15, d=1.4, shape='pointed', oh=5.2, c=STONE), dict(t='arcade', a0=-38.2, b0=-29, a1=-38.2, b1=38, y0=6.4, y1=12.5, bays=30, d=1.4, shape='pointed', oh=4.6, c=STONE)]
C.mark("Doge's Palace", (dx, dy), PB + 2, doge, 26, c=STONE, on='low')
(ox, oy), *_ = C.find("^Torre dell'Orologio")
C.mark('Clock tower', F(PL / 2 + 6, 0), PB, [dict(t='iwan', la=9, lb=10, y0=0, y1=22, w=4, h=6.5, shape='round', turn=0, face=[2, 0], c=STONE, frame='#d9b765', fw=0.4), dict(t='box', b=0.3, la=6.4, lb=10.2, y0=8, y1=14, c='#6f97bd', win=dict(w=5, h=5, step=9, y=8.5, shape='round', c='#d9b765')), dict(t='box', la=4, lb=4, y0=22, y1=23)], 24, c=STONE, on='low')
for k, (lng, lat) in enumerate(((12.33991, 45.43335), (12.33954, 45.43327))):
    # shafts of granite from the east, on them the winged lion of Saint Mark (nearest the palace) and Saint Theodore with spear and shield over his crocodile
    top = [dict(t='turned', n=14, c='#d9b8a2' if k else '#c9c2ba', p=[[1.3, 1.9, 1], [1.3, 2.3, 1], [1.02, 2.6], [0.9, 12.2], [1.0, 12.4, 1], [1.35, 13.3], [1.5, 13.6, 1], [1.5, 13.7]]), dict(t='box', la=2.7, lb=2.7, y0=13.7, y1=14.3, marks=False)]
    if k == 0:
        for side in (-1, 1):
            top += [dict(t='plate', a=0, b=side * 0.42, y=14.3, d=0.1, c='#c79a4e', pts=[[-0.5, 1.35], [-0.1, 1.5], [0.3, 1.45], [0.25, 1.9], [-0.35, 2.5], [-1.2, 2.95], [-1.75, 2.9], [-1.5, 2.6], [-1.65, 2.4], [-1.25, 2.2], [-1.3, 1.95], [-0.9, 1.8]])]
        top += [dict(t='plate', a=0, b=0, y=14.3, d=0.62, c='#b7863f', pts=[[-1.35, 0], [-0.95, 0], [-0.9, 0.35], [-0.65, 0.75], [0.35, 0.72], [0.45, 0], [0.85, 0], [0.8, 0.8], [1.25, 0.55], [1.6, 0.6], [1.5, 0.85], [1.05, 1.15], [1.35, 1.3], [1.72, 1.4], [1.78, 1.62], [1.5, 1.85], [1.35, 2.12], [0.95, 2.15], [0.6, 1.85], [0.45, 1.45], [-0.8, 1.38], [-1.3, 1.25], [-1.6, 0.9], [-1.95, 1.0], [-2.2, 1.5], [-2.1, 1.85], [-2.3, 1.9], [-2.4, 1.5], [-2.1, 0.8], [-1.6, 0.65], [-1.5, 0.4]]),
                dict(t='box', a=1.35, la=0.7, lb=0.5, y0=14.3, y1=14.85, c='#efe2c6', marks=False)]
    else:
        top += [dict(t='plate', y=14.3, d=0.7, c='#8f9a7c', pts=[[-1.3, 0], [1.2, 0], [1.5, 0.22], [1.1, 0.42], [-0.9, 0.42], [-1.5, 0.12]]), dict(t='model', m='driver', y0=14.7, k=1.35, turn=180, c='#efe2c6'), dict(t='turned', a=-0.55, b=0.5, n=10, c='#e6d3b0', p=[[0.3, 14.7], [0.34, 15.5, 1], [0.1, 15.7]])]
    C.mark(f'Column on the Molo {k + 1}', C.m(lng, lat), PB, [dict(t='box', la=4.4, lb=4.4, y0=0, y1=0.5, marks=False), dict(t='box', la=3.6, lb=3.6, y0=0.5, y1=1, marks=False), dict(t='box', la=2.9, lb=2.9, y0=1, y1=1.9, marks=False)] + top, 17, c=STONE, on='low', cast=[[2.2, 0, 1.9], [1, 1.9, 13.7], [1.5, 13.7, 17]])
# the quay of the Molo is one straight edge there, without the jetties of today
molo = Polygon([(dx - 92, dy - 95), (dx + 48, dy - 70), (dx + 48, dy - 25), (dx - 92, dy - 25)])
C.sea = C.sea.difference(molo.intersection(molo.difference(C.sea).buffer(9, join_style=2).buffer(-9, join_style=2))).buffer(0)
sq = Polygon([F(-PL / 2 + 1, hw + 0.8), F(PL / 2 + 26, hw + 0.8), F(PL / 2 + 30, hw + 81), F(-PL / 2 + 1, hw + 57)])
mo = C.m(12.33958, 45.43322)
pt = math.radians(PB + 2)
west = lambda b: (dx - math.sin(pt) * 41 + math.cos(pt) * b, dy - math.cos(pt) * 41 - math.sin(pt) * b)   # along the palace's west front, to the water
piazzetta = Polygon([F(PL / 2 - 18, hw + 60), F(PL / 2 + 30, hw + 60), west(-24), west(56), (dx - 96, dy - 72)])
C.square(unary_union([sq, piazzetta.buffer(0)]).buffer(0.5).buffer(-0.5).difference(C.sea.buffer(1)), 'Piazza San Marco')
C.mark('San Geminiano', F(-PL / 2 - 14, hw + 28), PB, church(24, 18, 13, STONE, TILE, (26, 1, 'pyramid', -0.2), apse=False), 28, c=STONE, on='low')
C.mark('Pilgrims hospice', F(-6, hw + 68), PB + 6, [dict(t='box', la=120, lb=11, y0=0, y1=11, c=PINK, roof='gable', rise=2.6, rc=TILE, win=dict(w=1, h=2.4, step=3, y=[1.2, 6.4], shape='pointed', frame=STONE))], 14, c=PINK, on='low')
C.mark('Bakers row by the Molo', ((dx - 100), (dy + 6)), PB + 92, [dict(t='box', la=74, lb=12, y0=0, y1=9.5, c=PINK, roof='gable', rise=2.4, rc=TILE, win=dict(w=1, h=2.2, step=3.2, y=[1, 5.6], shape='pointed', frame=STONE))], 12, c=PINK, on='low')

# ---- the wooden Rialto: two ramps of shops and a lifting middle hung from posts
R0, R1 = C.span(C.m(12.33632, 45.43786), C.m(12.33566, 45.43818), wat, 3)   # from bank to bank
rm, rb = ((R0[0] + R1[0]) / 2, (R0[1] + R1[1]) / 2), math.degrees(math.atan2(R1[0] - R0[0], R1[1] - R0[1]))
RL = math.dist(R0, R1) + 2
ria = [dict(t='bridge', a0=-RL / 2, b0=0, a1=RL / 2, b1=0, w=17, y=8.2, low=1.2, hump=0.75, spans=5, leaves=52, pier=0.9, foot=3, parapet=0.9, thick=0.5, shape='beam', piles=5, kerb=6.3, c=WOOD, road='#d9b98d')]
# the shops, added in 1458: a row along each side of both ramps, each under one long tiled roof that climbs with the ramp (Carpaccio, de' Barbari)
rdeck = lambda s: 1.2 + 7.0 * math.sin(math.pi * min(max(s / RL, 0), 1)) ** 0.75
for e in (-1, 1):
    for side in (-1, 1):
        s0, s1 = 1.3, RL * 0.4 - 0.9
        ria.append(dict(t='gallery', a0=round(e * (s0 - RL / 2), 2), b0=side * 5.95, a1=round(e * (s1 - RL / 2), 2), b1=side * 5.95, d=4.7, y0=round(rdeck(s0), 2), y1=round(rdeck(s1), 2),
                        bow=round(rdeck((s0 + s1) / 2) - (rdeck(s0) + rdeck(s1)) / 2, 2), yt=round(rdeck(s0) + 3.3, 2), yt1=round(rdeck(s1) + 3.1, 2), rise=1.4, rc=['#efb088', '#e9a47a'][(e * side + 1) // 2], over=0.5, street=-side * e, seed=14 + side + e * 7, c=WOOD, cloth=['#faf3e4', '#f4ead2', '#efdcb8', '#cf8a78']))
for a in (-5.6, 5.6):
    for b in (-7.6, 7.6):
        ria.append(dict(t='box', a=a, b=b, la=0.7, lb=0.7, y0=6, y1=15.5, c='#a97f55'))
    ria.append(dict(t='box', a=a, la=0.7, lb=16, y0=15, y1=15.7, c='#a97f55'))
    for b in (-7.6, 7.6):
        ria.append(dict(t='rope', a0=a, b0=b, y0=15.5, a1=a * 0.45, b1=b * 0.85, y1=12.2))
C.mark('Rialto bridge', rm, rb, ria, 16, c=WOOD, on='low', outline=rect(*rm, RL, 17, rb))
C.street([R1, C.m(12.33530, 45.43838), C.m(12.33470, 45.43860)], 'main', 9)
C.street([R0, C.m(12.33655, 45.43768)], 'main', 9)
# the Riva del Ferro and del Carbon: the wharf where iron and coal were landed, from the bridge along the east bank
east = LineString([C.m(*p) for p in ((12.336039, 45.4379), (12.335859, 45.4377), (12.335646, 45.4375), (12.335447, 45.4373), (12.335279, 45.4372), (12.335160, 45.4371), (12.33500, 45.4370))])
wharf = east.parallel_offset(5.2, 'left')
# its edge is that line: the open data kept a landing step by the bridge, which ran out over the water as a loose piece of paving
C.sea = C.sea.difference(east.buffer(6, single_sided=True)).union(east.buffer(-6, single_sided=True)).buffer(0.4).buffer(-0.8).buffer(0.4)
C.street(wharf, 'main', 10)
fx, fy = C.m(12.33676, 45.43812)
C.mark('Fondaco dei Tedeschi', (fx, fy), rb + 180, court_palace(50, 42, 15, 1, 1, 12, PINK, 'step', dict(w=1.1, h=2.4, step=3.4, y=[1.4, 6, 10.4], shape='pointed', frame=STONE)), 17, c=PINK, on='low')

# ---- churches, placed by the ones that stand
for name, h, tw, c in (('San Bartolomeo', 13, (30, 1, 'pyramid', -0.3), PINK), ('Santi Giovanni e Paolo', 30, None, BRICK), ("^(Chiesa di )?Santa Maria dei Miracoli", 15, None, STONE), ('Santa Maria Formosa', 14, (32, 1, 'pyramid', 0.1), STONE),
                       ('San Salvador', 15, (30, -1, 'pyramid', -0.3), PINK), ('San Giacomo di Rialto', 11, None, STONE), ("Santo Stefano", 22, (50, 1, 'pyramid', -0.4), BRICK), ('San Polo', 14, (38, -1, 'spire', 0.4), BRICK), ('Santa Maria Gloriosa dei Frari', 30, (68, 1, 'pyramid', -0.3), BRICK), ('San Zaccaria', 22, (30, 1, 'pyramid', 0.2), STONE), ('San Silvestro', 13, (34, -1, 'pyramid', 0), PINK), ('San Giovanni Elemosinario', 12, (32, 1, 'pyramid', 0.2), BRICK), ("Santi Apostoli", 13, (34, 1, 'pyramid', 0.3), PINK)):
    try:
        (x, y), L, W, b = C.find(name)
    except SystemExit as e:
        print(e)
        continue
    W = min(W, L * 0.62)
    C.mark(name.strip('^').replace('(Chiesa di )?', ''), (x, y), b, church(L, W, h, c, TILE, tw), h + 6, c=c, on='low')
(sx, sy), *_ = C.find('^Basilica di San Giorgio Maggiore')
C.mark('San Giorgio Maggiore', (sx, sy), 109, church(56, 26, 17, BRICK, TILE, (44, 1, 'spire', -0.3)), 55, c=BRICK, on='low')

# ---- lanes, quays and small bridges
town = box(-560, -520, 560, 480).intersection(Point(20, -20).buffer(560))
K = dict(pedestrian=('street', 3.4), footway=('alley', 2.4), steps=('alley', 2.4), residential=('street', 3.4), unclassified=('street', 3.4))
for l in lines(GC.buffer(9).buffer(-7).boundary.intersection(town), 20):   # the palaces rise from the water: a ledge for their fronts
    C.street(l.simplify(1.5), 'alley', 1.2)
C.osm_streets(town.buffer(20).difference(GC.buffer(9)), K, min_len=16, gap=4)
nb = C.bridges(C.sea.difference(GC.buffer(4)), 15, 3.0, '#f6ead6', 70, town)
print('bridges', nb)
C.quarters(town, 1900, w=2.2, tilt=6, dead_ends=0.2)
ext = town.difference(C.sea.buffer(1.2))
C.add(ext, kind='extent')
C.block(wharf.buffer(22, cap_style=2), floors_min=2, floors_max=3, shops=True)   # shops under the houses of the wharf
if GC is not None:
    C.block(GC.buffer(26), floors_min=3, floors_max=4, shops=False)
C.block(ext, floors_min=2, floors_max=4, shops=False)
C.lot_scale = [0.95, 0.8, 0.25]
C.add(GC.buffer(22), kind='no_trees')
C.trees = dict(broadleaf=3, cypress=1)
gp = lambda lng, lat, b, m='gondola': dict(model=m, at=[lng, lat], bearing=b)
C.ships = [gp(12.33612, 45.43838, 150), gp(12.33592, 45.43862, 330), gp(12.33622, 45.43872, 160), gp(12.33570, 45.43905, 140), gp(12.33560, 45.43770, 215), gp(12.33520, 45.43725, 35), gp(12.33490, 45.43690, 210),
           gp(12.33975, 45.43285, 80), gp(12.34040, 45.43290, 75), gp(12.33930, 45.43268, 260), gp(12.34110, 45.43300, 60), gp(12.34040, 45.43215, 70, 'galley-lateen'), gp(12.34280, 45.43170, 285, 'galley-lateen'), gp(12.33800, 45.43170, 250, 'galley-lateen'), gp(12.34560, 45.43220, 95, 'galley-lateen')]
# boats tied up along the wharf: gondolas and a few of the lagoon's cargo boats
for k, (f, m, off, turn) in enumerate(((16, 'gondola', 3, 0), (24, 'gondola', 2.6, 186), (33, 'river-boat', 4, 4), (44, 'gondola', 3, 183), (52, 'gondola', 6.2, 172), (64, 'gondola', 2.8, 8), (78, 'river-boat', 7.5, 176), (82, 'river-barge-sail', 26, 30), (90, 'gondola', 3.2, 0))):
    q, n = east.interpolate(f), east.interpolate(f + 1)
    b = math.atan2(n.x - q.x, n.y - q.y)
    C.ships.append(dict(model=m, at=C.ll((q.x + math.cos(b) * off, q.y - math.sin(b) * off)), bearing=round((math.degrees(b) + turn) % 360, 1)))
C.eye(C.m(12.335258, 45.437269), 13.1, 50, pitch=80, fov=56, name='hero')   # from the edge of the water along the shops of the east wharf, to the open bridge; the bell tower whole in the frame
C.view(C.m(12.33604, 45.43848), rm, zoom=19.6, pitch=77.5, name='canal')
C.view(C.m(12.33950, 45.43345), None, bearing=5, zoom=18.4, pitch=68, name='sanmarco')
C.view(C.m(12.33800, 45.43560), None, bearing=150, zoom=16.2, pitch=60)
C.sign('venice-rialto', 'The wooden Rialto bridge', rm, rb, [dict(p) for p in ria], RL, 1444, 1524, from_zoom=12.5, c=WOOD, tall=1.4, note="After Jacopo de' Barbari (1500) and Vittore Carpaccio (about 1496).")
C.sign('venice-san-marco', "Saint Mark's", (tx, ty), 162, camp, 14, 1489, 1511, c=BRICK, view=C.views[1][1], tall=1.0, note='The campanile with the low roof it had between 1489 and 1513.')
C.stands = (1489, 1590)
C.write()
