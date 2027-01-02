"""Isfahan about 1650, under Shah Abbas II: the Maidan-i Shah with the Shah Mosque at its far end.

The square (about 560 by 160 m), its two-storey arcade of shops, the Shah Mosque turned to Mecca behind its portal (1611-1638),
the Lotfollah dome, the Ali Qapu gate and the bazaar portal stand where they were built and are placed on their footprints. The
square was bare sand then, with a water channel, a row of plane trees and stone goal posts, not a lawn. Chardin and Kaempfer
describe the Chahar Bagh avenue. Lanes: those of today that are not avenues (OpenStreetMap) and lanes by rule; single houses
are invented."""
import math
import random

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from common import City, colonnade, court_palace, minaret, polys, rect

C = City('isfahan', 'Isfahan', 1650, (51.6776, 32.6572), pad=(0.0185, 0.0165), seed=67)
C.terrain = dict(smooth_m=120)
C.rng2 = random.Random(1650)                          # its own numbers, so the tents stand where they stood
C.credits = 'Square and monuments on their footprints; streets © OpenStreetMap contributors, Overture Maps. Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='standing buildings, Chardin, Kaempfer', certain='the square, mosques, gate, palace', invented='the single houses, most lanes')
MUD, PALE, BLUE, TURQ, CREAM = '#f0d6a8', '#f8e9cc', '#3d80bf', '#78afd6', '#efd9a8'
B = 169.0                                             # +a down the square to the Shah Mosque, +b west... towards the gate
t = math.radians(B)
at = lambda a, b: (math.sin(t) * a + math.cos(t) * b, math.cos(t) * a - math.sin(t) * b)
inv = lambda p: (p[0] * math.sin(t) + p[1] * math.cos(t), p[0] * math.cos(t) - p[1] * math.sin(t))
(qx, qy), *_ = C.find('عالی قاپو')
(lx, ly), *_ = C.find('شیخ لطف الله')
(sx, sy), SL, SW, SB0 = C.find('^مسجد جامع عباسی')
(kx, ky), *_ = C.find('^بازار قیصریه')
bw, be = inv((qx, qy))[1] - 14, inv((lx, ly))[1] + 21                   # the two long sides (b)
if bw < be:
    bw, be = be, bw
mid, wide = (bw + be) / 2, abs(bw - be)
a1 = inv((sx, sy))[0] - 74
a0 = a1 - 560
sq = Polygon([at(a0, bw), at(a1, bw), at(a1, be), at(a0, be)])
C.square(sq, 'Maidan-i Shah')
qa, la_ = inv((qx, qy))[0], inv((lx, ly))[0]
bay = dict(w=3.0, h=3.6, step=5.2, y=[0.3, 5.2], shape='pointed', c='#a08a72', frame=PALE, fw=0.3)
k = 0


def row(p, q, side):
    """The arcade of the square between two points of its edge, two storeys of blind arches with shops below."""
    global k
    L = math.dist(p, q)
    n = max(1, round(L / 92))
    for i in range(n):
        u0, u1 = i / n, (i + 1) / n
        m = (p[0] + (q[0] - p[0]) * (u0 + u1) / 2, p[1] + (q[1] - p[1]) * (u0 + u1) / 2)
        br = math.degrees(math.atan2(q[0] - p[0], q[1] - p[1]))
        nx, ny = math.cos(math.radians(br)) * side, -math.sin(math.radians(br)) * side
        k += 1
        C.mark(f'Arcade of the square {k}', (m[0] + nx * 5.5, m[1] + ny * 5.5), br, [dict(t='box', la=L / n, lb=11, y0=0, y1=10, c=MUD, win=bay), dict(t='box', b=-side * 5.3, la=L / n, lb=0.5, y0=10, y1=10.6, c=PALE)], 10.6, c=MUD, on='low')


row(at(a0, bw), at(qa - 18, bw), 1); row(at(qa + 18, bw), at(a1, bw), 1)
row(at(a0, be), at(la_ - 16, be), -1); row(at(la_ + 16, be), at(a1, be), -1)
row(at(a0, be), at(a0, mid - 22), 1); row(at(a0, mid + 22), at(a0, bw), 1)
row(at(a1, be), at(a1, mid - 24), -1); row(at(a1, mid + 24), at(a1, bw), -1)

# ---- the Shah Mosque: the portal on the square, the rest turned to Mecca
MB = 212.0
TILE, DEEP = '#4c93cd', '#27599f'                    # the two blues of the glaze
WALL = dict(w=3.4, h=7, step=7, y=2, shape='pointed', c='#2f6aa3', frame=BLUE, fw=0.5)


def spire(h, base, y0, b, a=0.0):
    """One of the mosque's minarets: a glazed lattice up the shaft, writing under the balcony."""
    r, r1 = base * 0.5, base * 0.36
    k = y0 + h * 0.8
    return [dict(t='cyl', a=a, b=b, r=r, r1=r1, n=10, y0=y0, y1=k, c=TILE, tile=True), dict(t='cyl', a=a, b=b, r=r1 + 0.12, n=10, y0=k - h * 0.09, y1=k, c=DEEP, frieze=[dict(y=k - h * 0.085, h=h * 0.05, c=DEEP)]),
            dict(t='cyl', a=a, b=b, r=base * 0.62, n=10, y0=k, y1=k + 1.3, c=PALE), dict(t='cyl', a=a, b=b, r=base * 0.3, n=8, y0=k + 1.3, y1=y0 + h * 0.92, c=TILE, tile=True),
            dict(t='cyl', a=a, b=b, r=base * 0.42, n=8, y0=y0 + h * 0.92, y1=y0 + h * 0.93, c=PALE), dict(t='dome', a=a, b=b, r=base * 0.36, y0=y0 + h * 0.93, h=h * 0.07, n=8, m=3, shape='bulb', ribs=4, c=BLUE, finial=1.4)]


# the entrance on the square: 27 m high, a deep recess under rows of little arches, white writing on dark blue all round it [13]
por = [dict(t='pishtaq', a=9, b=0, la=16, lb=32, y0=0, y1=27, w=15, h=20.5, d=8.5, c=TILE, oc=DEEP)]
for s in (-1, 1):
    por += [dict(t='box', a=10, b=s * 25, la=13, lb=18, y0=0, y1=13, c=MUD, win=WALL, frieze=[dict(y=10.9, h=1.7, c=DEEP)])] + spire(42, 4.6, 0, s * 14.4)
C.mark('Portal of the Shah Mosque', at(a1, mid), B, por, 43, c=MUD, on='low')
iw = lambda a, b, la, lb, h, f: dict(t='iwan', a=a, b=b, la=la, lb=lb, y0=0, y1=h, w=min(la if f in (0, 2) else lb, 99) * 0.6, h=h * 0.78, face=[f], frame=BLUE, fw=1.4, c=MUD, oc='#264f86')
sh = [dict(t='box', a=44, la=30, lb=112, y0=0, y1=13, c=MUD, win=dict(w=3, h=6, step=8, y=2, shape='pointed')), dict(t='box', a=-40, la=18, lb=112, y0=0, y1=12, c=MUD, win=WALL, frieze=[dict(y=10, h=1.6, c=DEEP)]), dict(t='box', a=0, b=46, la=62, lb=20, y0=0, y1=12, c=MUD), dict(t='box', a=0, b=-46, la=62, lb=20, y0=0, y1=12, c=MUD),
      dict(t='flat', a=0, b=0, la=60, lb=71, y=0.45, c='#f1e2c2', inked=False), dict(t='box', a=0, b=0, la=17, lb=17, y0=0, y1=0.8, c=PALE), dict(t='flat', a=0, b=0, la=15, lb=15, y=0.86, c='#6fb3c4'),   # the court is paved, a basin in the middle
      dict(t='arcade', a0=-30, b0=35.4, a1=30, b1=35.4, y0=0, y1=11, bays=9, d=1, shape='pointed', oc='#2f6aa3', frame=BLUE, c=MUD), dict(t='arcade', a0=-30, b0=-35.4, a1=30, b1=-35.4, y0=0, y1=11, bays=9, d=1, shape='pointed', oc='#2f6aa3', frame=BLUE, c=MUD), dict(t='arcade', a0=29.4, b0=-35, a1=29.4, b1=35, y0=0, y1=11, bays=11, d=1, shape='pointed', oc='#2f6aa3', frame=BLUE, c=MUD),
      dict(t='pishtaq', a=35, b=0, la=14, lb=28, y0=0, y1=33, w=14, h=25, d=8, c=TILE, oc=DEEP), iw(-34, 0, 10, 20, 20, 1), iw(0, 41, 20, 10, 20, 0), iw(0, -41, 20, 10, 20, 2),
      dict(t='box', a=56, la=28, lb=28, y0=0, y1=23, c=MUD, frieze=[dict(y=20.4, h=2.0, c=DEEP)]),
      dict(t='cyl', a=56, r=12.6, n=24, y0=23, y1=33, c=TILE, tile='scrolls', win=dict(w=1.5, h=3.6, step=9, y=25, shape='pointed', c='#33415c', frame=PALE, fw=0.3), frieze=[dict(y=30, h=2.6, c=DEEP)]), dict(t='dome', a=56, r=13.2, y0=33, h=20, n=30, m=9, shape='bulb', ribs=0, c='#4590cb', tile=True, finial=3.6)]
for s in (-1, 1):
    sh += spire(19, 4.4, 29, s * 13.2, 34) + [dict(t='box', a=34, b=s * 13.2, la=4.6, lb=4.6, y0=0, y1=29, c=MUD)]
off = 26
mc = (sx + math.sin(math.radians(MB)) * off * 0.4, sy + math.cos(math.radians(MB)) * off * 0.4)
C.mark('Shah Mosque', mc, MB, sh, 57, c=MUD, on='low')

# ---- Lotfollah, Ali Qapu, the bazaar portal
C.mark('Mosque of Sheikh Lotfollah', (lx, ly), B, [dict(t='box', b=-2, a=2, la=27, lb=27, turn=45, y0=0, y1=14, c=MUD), dict(t='cyl', a=2, b=-2, r=10.6, n=20, y0=14, y1=20.5, c=TILE, tile='scrolls', win=dict(w=1.5, h=2.6, step=9, y=14.6, shape='pointed', c='#33415c', frame=PALE, fw=0.3), frieze=[dict(y=18, h=2.2, c=DEEP)]), dict(t='dome', a=2, b=-2, r=11, y0=20.5, h=12.5, n=24, m=8, shape='pointed', ribs=0, c=CREAM, tile=True, finial=2.4)], 34, c=MUD, on='low')
C.mark('Portal of Sheikh Lotfollah', (lx + math.cos(t) * 20, ly - math.sin(t) * 20), B - 90, [dict(t='pishtaq', a=0, b=0, la=7, lb=24, y0=0, y1=15, w=9, h=11.5, d=4, c=TILE, oc=DEEP)], 15, c=MUD, on='low')
C.mark('Ali Qapu', (qx, qy), B, [dict(t='box', b=6, la=22, lb=20, y0=0, y1=36, c=MUD, win=[dict(w=2.6, h=4.4, step=5, y=[13, 20, 27], shape='pointed', frame=PALE)]), dict(t='box', b=-9, la=32, lb=17, y0=0, y1=13, c=MUD, win=[dict(w=3, h=4, step=6, y=[7.6], shape='pointed', frame=PALE), dict(w=5.4, h=6.4, step=40, y=0.1, shape='pointed', c='#6b5846', frame=TURQ, fw=0.7)]),
       *[colonnade(-14, -16 + j * 7, 14, -16 + j * 7, 25, 6, '#b98a5c', 0.42, 13, 0.6) for j in range(3)], dict(t='box', b=-9, la=33, lb=18.4, y0=25.6, y1=27.4, c='#c99b6a')], 36, c=MUD, on='low')
C.mark('Portal of the imperial bazaar', at(a0 - 6, mid), B, [dict(t='iwan', la=12, lb=30, y0=0, y1=19, w=11, h=14.5, face=[1], frame=BLUE, fw=1.5, c=MUD, oc='#7a6654'), dict(t='iwan', a=-6.5, la=2, lb=17, y0=0, y1=16, w=8, h=10.5, face=[3], frame=PALE, fw=0.9, c=MUD, oc='#7a6654'), dict(t='dome', a=-3, r=6, y0=19, h=6.0, n=20, m=6, ribs=0, courses=True, c='#f2dcb4')] + [dict(t='box', a=0, b=s * 21, la=11, lb=12, y0=0, y1=12, c=MUD, win=dict(w=3, h=3.8, step=5, y=[0.4, 6.6], shape='pointed', frame=PALE)) for s in (-1, 1)], 19, c=MUD, on='low')
bz, d = [], 0.0                                       # brick vaults, no two alike, a light hole on each; over the crossing of two lanes a raised one [11]
for i in range(20):
    big, w = i == 6, C.rng2.uniform(7.4, 9.2)
    w = 13.5 if big else w
    r, y, b = w * 0.485, 6.2 + (2.6 if big else C.rng2.uniform(0, 0.35)), 0 if big else C.rng2.uniform(-0.35, 0.35)
    if big:
        bz.append(dict(t='cyl', a=-d - w / 2, b=0, r=r + 0.3, n=8, y0=0, y1=y, c=MUD))
    bz += [dict(t='dome', a=-d - w / 2, b=b, r=r, y0=y, h=r * C.rng2.uniform(0.6, 0.78), n=14, m=5, ribs=0, courses=True, c=C.rng2.choice([PALE, '#f2dcb4', '#f6e4c3'])), dict(t='cyl', a=-d - w / 2, b=b, r=0.55 if not big else 0.9, n=6, y0=y + r * 0.5, y1=y + r * (0.86 if not big else 0.95), c='#e3c594')]
    d += w
C.mark('Vaulted bazaar', at(a0 - 20, mid), B, [dict(t='box', a=-d / 2, la=d, lb=10, y0=0, y1=6.4, c=MUD, win=dict(w=1.5, h=2.6, step=6.5, y=0.2, shape='pointed', c='#6b5846', frame=PALE, fw=0.25))] + bz, 12, c=MUD, on='low')
(fx, fy), FL, FW, FB = C.find('^مسجد جامع اصفهان')
C.mark('Friday Mosque', (fx, fy), 216, court_palace(124, 108, 11, 1, 1, 24, MUD, None, dict(w=2.4, h=5, step=7, y=2, shape='pointed')) + [iw(28, 0, 12, 22, 23, 3), iw(-28, 0, 10, 18, 19, 1), dict(t='cyl', a=50, r=10, n=16, y0=11, y1=19, c=MUD), dict(t='dome', a=50, r=10.2, y0=19, h=10, n=16, m=5, shape='pointed', ribs=8, c=PALE)], 30, c=MUD, on='low')
cx, cy = C.find('^چهل ستون')[0]
C.mark('Palace of forty columns', (cx, cy), 80, [dict(t='box', a=-10, la=34, lb=37, y0=0, y1=13, c=PALE, win=dict(w=2.4, h=5, step=6, y=3, shape='pointed')), *[colonnade(9 + 5.6 * j, -15, 9 + 5.6 * j, 15, 13, 6, '#b98a5c', 0.42, 1, 0.6) for j in range(3)], dict(t='box', a=14, la=18, lb=37, y0=13.6, y1=15.2, c='#c99b6a')], 15, c=PALE, on='low')
pool = rect(cx + 78, cy + 13, 100, 16, 80)
C.river = pool
C.garden(rect(cx + 40, cy + 8, 250, 170, 80).difference(pool.buffer(5)).difference(rect(cx, cy, 72, 52, 80)), 'garden of the forty columns')

# ---- lanes; planes along the square and the Chahar Bagh
town = sq.buffer(215, join_style=2).difference(rect(cx + 40, cy + 8, 254, 174, 80))
K = dict(residential=('street', 3.6), pedestrian=('street', 3.6), living_street=('street', 3.6), unclassified=('street', 3.6))
C.osm_streets(town.difference(sq.buffer(16)), K, min_len=26, gap=8)
# along the bazaar a lane with its people, and by it a walled garden with poplars, as in the picture (both a guess)
C.street([at(a0 - 13, mid + 9.5), at(a0 - 70, mid + 10.5), at(a0 - 130, mid + 9.5), at(a0 - 205, mid + 13)], 'street', 5)
plot = Polygon([at(a0 - 64, mid + 16), at(a0 - 64, mid + 40), at(a0 - 134, mid + 40), at(a0 - 134, mid + 16)])
C.square(plot, 'garden by the bazaar', garden=True)
C.wall_line('Garden wall', plot.exterior, 2.7, 0.6, None, None, seg=24)
for a, b, h in ((-68, 21, 14), (-66, 32.5, 12), (-86, 37, 13), (-96, 19.5, 12)):
    C.tree(*at(a0 + a, mid + b), 'poplar', h)
for a, b, h in ((-72, 28.5, 5), (-82, 25, 6), (-92, 30, 5), (-104, 26, 5.5), (-116, 31, 5.5)):
    C.tree(*at(a0 + a, mid + b), 'orange', h)
for i in range(5):       # a rill of water along its wall
    C.mark(f'Garden rill {i + 1}', at(a0 - 71 - i * 14, mid + 14.3), B, [dict(t='box', b=q * 0.75, la=14, lb=0.4, y0=0, y1=0.4, c=PALE, pen='hair', marks=False) for q in (-1, 1)] + [dict(t='flat', la=14, lb=1.2, y=0.3, c='#6fb3c4', inked=False)], 1, c=PALE, on='high', grow=0.1, wet=True)
C.quarters(town, 2900, w=2.8, tilt=8, dead_ends=0.45)
C.add(town, kind='extent')
C.block(town, floors_min=1, floors_max=2, shops=False)
for b, s in ((bw - 9, -1), (be + 9, 1)):
    C.row([at(a0 + 14, b), at(a1 - 14, b)], 15, 'plane', 11, 0.8, uneven=1.0, gap=9)
# the square as Chardin saw it: a stone water channel before the trees, traders' tents, the marble polo goals and the tall mast
n = 22   # short, so each lies level on the sloping ground
for b, s in ((bw, -1), (be, 1)):
    for i in range(n):
        u0, u1 = a0 + 18 + (a1 - a0 - 36) * i / n, a0 + 18 + (a1 - a0 - 36) * (i + 1) / n
        L = u1 - u0
        C.mark(f'Channel of the square {b > mid} {i + 1}', at((u0 + u1) / 2, b + s * 15.5), B, [dict(t='box', b=q * 1.6, la=L, lb=0.7, y0=0, y1=0.95, c=PALE) for q in (-1, 1)] + [dict(t='flat', la=L, lb=2.6, y=0.8, c='#6fb3c4', inked=False)], 1, c=PALE, on='high', grow=0.1, wet=True)
tents = ['#f6e9cd', '#efd3a0', '#d99a7c', '#f8efdc', '#8fb4b8', '#c9836a']


def goods(rng, la, lb):
    """What lies for sale: a low board under a cloth, bales, jars and baskets on it."""
    out = [dict(t='box', la=round(la, 2), lb=round(lb, 2), y0=0, y1=0.45, marks=False, pen='hair', noCorner=True, c=rng.choice(['#c9836a', '#e8d6ae', '#7fa3ab', '#b9604f']))]
    for _ in range(rng.randint(4, 7)):
        a, b = rng.uniform(-la / 2 + 0.4, la / 2 - 0.4), rng.uniform(-lb / 2 + 0.4, lb / 2 - 0.4)
        out.append(dict(t='cyl', a=round(a, 2), b=round(b, 2), r=0.34, r1=0.24, n=6, pen='hair', y0=0.45, y1=round(rng.uniform(0.95, 1.45), 2), c=rng.choice(['#c98f62', '#d8b27c', '#a9774f'])) if rng.random() < 0.55
                   else dict(t='box', a=round(a, 2), b=round(b, 2), la=0.7, lb=0.5, turn=round(rng.uniform(0, 90)), y0=0.45, y1=round(rng.uniform(0.8, 1.15), 2), c=rng.choice(['#e6cf9f', '#c98f62', '#d9b98a']), marks=False, pen='hair', noCorner=True))
    return out


def stall(i, a, b):
    p = Point(*at(a, b))
    if any(p.distance(g) < 5.5 for g in C.taken) :
        return
    r, c, z = C.rng.uniform(2.0, 3.0), C.rng.choice(tents), C.rng.random()
    if z < 0.4:       # a round tent, its wall of cloth
        kind = [dict(t='cyl', r=r * 0.94, n=8, y0=0, y1=1.75, c=c, plain=True), dict(t='cone', r=r * 1.14, n=8, y0=1.75, h=r * 0.85, c=c, cloth=C.rng2.choice([0, 1, 3, 4]))]
    elif z < 0.85:    # a cloth on poles, the goods under it
        la, lb = r * 2.0, r * 1.5
        kind = [dict(t='awning', la=la, lb=lb, y=2.2, c=c, kind=C.rng2.choice([0, 1, 3, 4]))] + goods(C.rng2, la * 0.8, lb * 0.8)
    else:             # only a cloth on the sand
        kind = goods(C.rng2, r * 1.5, r)
    C.mark(f'Tent {i}', (p.x, p.y), B + C.rng.uniform(-14, 14), kind, 4, c=c, on='low')


# by day the square "was all but filled with booths or tents balanced on poles", cleared away for the games (Curzon, after the travellers)
# [17]; how many, and where, is a guess: rows along the sides, loose groups further in, the middle left open for riders
for i in range(60):
    stall(i + 1, a0 + 60 + C.rng.random() * (a1 - a0 - 130), mid + C.rng.choice([-1, 1]) * (wide / 2 - 24 - abs(C.rng.gauss(0, 6))))
groups = [(at_, side) for at_, side in ((140, 38), (148, 6), (166, -22), (182, 30), (205, -4), (222, -38), (238, 26), (262, 2), (290, -30), (330, 22))]
groups += [(b_, wide / 2 - s_) for b_, s_ in ((52, 34), (70, 42), (94, 33), (118, 44))]   # and some where the start view looks
for k, (a, b) in enumerate(groups):
    for j in range(5):
        stall(61 + k * 5 + j, a0 + a + C.rng2.gauss(0, 6.5), mid + b + C.rng2.gauss(0, 7.5))
EA, EB = a0 + 222, bw - 40                             # where the start view stands: a street of tents from there to the mosque
for i in range(9):
    for s in (-1, 1):
        stall(200 + i * 2 + (s > 0), EA + 17 + i * 9.5 + C.rng2.uniform(-1.5, 1.5) + (4 if s > 0 else 0), EB - i * 2.6 + s * (8.5 + C.rng2.uniform(0, 2.2)))
for a in (a0 + 42, a1 - 42):
    for s in (-1, 1):
        C.mark(f'Polo goal {a > a0 + 99} {s}', at(a, mid + s * 3.7), B, [dict(t='cyl', r=0.75, r1=0.6, n=8, y0=0, y1=3.2, c=PALE)], 3.2, c=PALE, on='low')
# the qabaq pole: a mast 25 feet high in the middle of the square, a gold cup (or an apple, a melon) on it for the archers, who shot at it
# as they rode past at full gallop (Curzon [17]; Tavernier, who saw it, calls it "a kind of a May-Pole, or Mast of a Ship" [18]). It stood 26 m high here
C.mark('Mast of the archers', at((a0 + a1) / 2, mid), B, [dict(t='box', la=1.6, lb=1.6, y0=0, y1=0.5, c=PALE), dict(t='cyl', r=0.24, r1=0.14, n=8, y0=0.5, y1=7.6, c='#a97f55'), dict(t='cyl', r=0.14, r1=0.34, n=8, y0=7.6, y1=8.1, c='#d9a63c')], 8, c=PALE, on='low')
C.lot_scale = [1.5, 1.25, 0.4]
C.trees = dict(plane=6, poplar=5, cypress=2)
C.eye(at(EA + 8, EB), 11.5, B - 6, pitch=80.3, fov=43, name='hero')   # among the tents of the square: the blue mosque at its end, the palace gate with its columns on the right
C.eye(at(a0 - 140, mid + 30), 30, B - 2.5, pitch=78.5, fov=34, name='bazaar')   # over the vaults of the bazaar to its gate, the square and the blue mosque at the end, as in the picture
C.eye(at(a0 + 26, bw - 20), 10, B - 1.5, pitch=79, fov=46, name='channel')   # low beside the water channel and its planes
C.view(at(a0 + 250, mid), None, bearing=B, zoom=18.5, pitch=78.5, name='square')
C.view(at((a0 + a1) / 2, mid), None, bearing=B, zoom=16.2, pitch=60)
C.sign('isfahan-shah-mosque', 'The Shah Mosque', mc, MB, sh, 130, 1630, None, c=MUD, tall=1.4)
C.stands = (1647, 1722)
C.write()
