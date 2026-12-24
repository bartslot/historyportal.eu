"""Isfahan about 1650, under Shah Abbas II: the Maidan-i Shah with the Shah Mosque at its far end.

The square (about 560 by 160 m), its two-storey arcade of shops, the Shah Mosque turned to Mecca behind its portal (1611-1638),
the Lotfollah dome, the Ali Qapu gate and the bazaar portal stand where they were built and are placed on their footprints. The
square was bare sand then, with a water channel, a row of plane trees and stone goal posts, not a lawn. Chardin and Kaempfer
describe the Chahar Bagh avenue. Lanes: those of today that are not avenues (OpenStreetMap) and lanes by rule; single houses
are invented."""
import math

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from common import City, colonnade, court_palace, minaret, polys, rect

C = City('isfahan', 'Isfahan', 1650, (51.6776, 32.6572), pad=(0.0185, 0.0165), seed=67)
C.terrain = dict(smooth_m=120)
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
por = [dict(t='iwan', a=9, la=16, lb=34, y0=0, y1=27, w=15, h=21, face=[3], frame=BLUE, fw=2.2, c=TURQ, oc='#264f86', win=dict(w=2.6, h=3.6, step=4.2, y=[1.6, 6.4, 11.2, 16, 22.6], shape='pointed', c='#2f6aa3', frame=PALE, fw=0.45))]
for s in (-1, 1):
    por += [dict(t='box', a=10, b=s * 25, la=13, lb=17, y0=0, y1=13, c=MUD, win=dict(w=3.4, h=7, step=7, y=2, shape='pointed', c='#2f6aa3', frame=BLUE, fw=0.5))]
    por += [dict(p, c=TURQ if p['t'] != 'cyl' or p['r'] < 2.4 else PALE) for p in minaret(42, 4.6, TURQ, 6, s * 14.6, 'persian')]
C.mark('Portal of the Shah Mosque', at(a1, mid), B, por, 43, c=MUD, on='low')
iw = lambda a, b, la, lb, h, f: dict(t='iwan', a=a, b=b, la=la, lb=lb, y0=0, y1=h, w=min(la if f in (0, 2) else lb, 99) * 0.6, h=h * 0.78, face=[f], frame=BLUE, fw=1.4, c=TURQ, oc='#264f86')
sh = [dict(t='box', a=44, la=30, lb=112, y0=0, y1=13, c=MUD, win=dict(w=3, h=6, step=8, y=2, shape='pointed')), dict(t='box', a=-40, la=18, lb=112, y0=0, y1=12, c=MUD), dict(t='box', a=0, b=46, la=62, lb=20, y0=0, y1=12, c=MUD), dict(t='box', a=0, b=-46, la=62, lb=20, y0=0, y1=12, c=MUD),
      dict(t='arcade', a0=-30, b0=35.4, a1=30, b1=35.4, y0=0, y1=11, bays=9, d=1, shape='pointed', oc='#2f6aa3', frame=BLUE, c=TURQ), dict(t='arcade', a0=-30, b0=-35.4, a1=30, b1=-35.4, y0=0, y1=11, bays=9, d=1, shape='pointed', oc='#2f6aa3', frame=BLUE, c=TURQ), dict(t='arcade', a0=29.4, b0=-35, a1=29.4, b1=35, y0=0, y1=11, bays=11, d=1, shape='pointed', oc='#2f6aa3', frame=BLUE, c=TURQ),
      iw(34, 0, 12, 26, 30, 3), iw(-34, 0, 10, 20, 20, 1), iw(0, 41, 20, 10, 20, 0), iw(0, -41, 20, 10, 20, 2),
      dict(t='box', a=54, la=28, lb=28, y0=0, y1=23, c=MUD), dict(t='cyl', a=54, r=12.6, n=20, y0=23, y1=33, c=TURQ, win=dict(w=1.5, h=4, step=9, y=26, shape='pointed')), dict(t='dome', a=54, r=13.2, y0=33, h=21, n=20, m=7, shape='bulb', ribs=10, c=BLUE, finial=3.4)]
for s in (-1, 1):
    sh += [dict(p, c=TURQ if p['t'] != 'cyl' or p['r'] < 2.4 else PALE) for p in minaret(48, 4.4, TURQ, 33, s * 15.6, 'persian')]
off = 26
mc = (sx + math.sin(math.radians(MB)) * off * 0.4, sy + math.cos(math.radians(MB)) * off * 0.4)
C.mark('Shah Mosque', mc, MB, sh, 57, c=MUD, on='low')

# ---- Lotfollah, Ali Qapu, the bazaar portal
C.mark('Mosque of Sheikh Lotfollah', (lx, ly), B, [dict(t='iwan', b=20, a=0, la=24, lb=7, y0=0, y1=15, w=9, h=11.5, face=[2], frame=BLUE, fw=1.4, c=TURQ, oc='#264f86'), dict(t='box', b=-2, a=2, la=27, lb=27, turn=45, y0=0, y1=14, c=MUD), dict(t='cyl', a=2, b=-2, r=10.6, n=18, y0=14, y1=19, c=TURQ, win=dict(w=1.5, h=3, step=9, y=15, shape='pointed')), dict(t='dome', a=2, b=-2, r=11, y0=19, h=13, n=18, m=6, shape='pointed', ribs=9, c=CREAM, finial=2.4)], 34, c=MUD, on='low')
C.mark('Ali Qapu', (qx, qy), B, [dict(t='box', b=6, la=22, lb=20, y0=0, y1=36, c=MUD, win=[dict(w=2.6, h=4.4, step=5, y=[13, 20, 27], shape='pointed', frame=PALE)]), dict(t='box', b=-9, la=32, lb=17, y0=0, y1=13, c=MUD, win=[dict(w=3, h=4, step=6, y=[7.6], shape='pointed', frame=PALE), dict(w=5.4, h=6.4, step=40, y=0.1, shape='pointed', c='#6b5846', frame=TURQ, fw=0.7)]),
       *[colonnade(-14, -16 + j * 7, 14, -16 + j * 7, 25, 6, '#b98a5c', 0.42, 13, 0.6) for j in range(3)], dict(t='box', b=-9, la=33, lb=18.4, y0=25.6, y1=27.4, c='#c99b6a')], 36, c=MUD, on='low')
C.mark('Portal of the imperial bazaar', at(a0 - 6, mid), B, [dict(t='iwan', la=12, lb=30, y0=0, y1=19, w=11, h=14.5, face=[1], frame=BLUE, fw=1.5, c=MUD, oc='#7a6654'), dict(t='iwan', a=-6.5, la=2, lb=17, y0=0, y1=16, w=8, h=10.5, face=[3], frame=PALE, fw=0.9, c=MUD, oc='#7a6654'), dict(t='dome', a=-3, r=6, y0=19, h=6.4, n=14, m=5, ribs=7, c=MUD)] + [dict(t='box', a=0, b=s * 21, la=11, lb=12, y0=0, y1=12, c=MUD, win=dict(w=3, h=3.8, step=5, y=[0.4, 6.6], shape='pointed', frame=PALE)) for s in (-1, 1)], 19, c=MUD, on='low')
bz = [dict(t='dome', a=-i * 8.4, r=4.1, y0=6.2, h=2.8, n=10, m=3, ribs=5, c=PALE) for i in range(20)]
C.mark('Vaulted bazaar', at(a0 - 26, mid), B, [dict(t='box', a=-80, la=170, lb=10, y0=0, y1=6.4, c=MUD)] + bz, 10, c=MUD, on='low')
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
C.quarters(town, 2900, w=2.8, tilt=8, dead_ends=0.45)
C.add(town, kind='extent')
C.block(town, floors_min=1, floors_max=2, shops=False)
for b, s in ((bw - 9, -1), (be + 9, 1)):
    C.row([at(a0 + 14, b), at(a1 - 14, b)], 15, 'plane', 11, 0.8)
# the square as Chardin saw it: a stone water channel before the trees, traders' tents, the marble polo goals and the tall mast
n = 22   # short, so each lies level on the sloping ground
for b, s in ((bw, -1), (be, 1)):
    for i in range(n):
        u0, u1 = a0 + 18 + (a1 - a0 - 36) * i / n, a0 + 18 + (a1 - a0 - 36) * (i + 1) / n
        L = u1 - u0
        C.mark(f'Channel of the square {b > mid} {i + 1}', at((u0 + u1) / 2, b + s * 15.5), B, [dict(t='box', b=q * 1.6, la=L, lb=0.7, y0=0, y1=0.95, c=PALE) for q in (-1, 1)] + [dict(t='flat', la=L, lb=2.6, y=0.8, c='#6fb3c4', inked=False)], 1, c=PALE, on='high', grow=0.1)
tents = ['#f6e9cd', '#f1dcb4', '#e2b08c', '#f8efdc', '#a9c3bd']
for i in range(60):
    a = a0 + 60 + C.rng.random() * (a1 - a0 - 130)
    b = mid + C.rng.choice([-1, 1]) * (wide / 2 - 24 - abs(C.rng.gauss(0, 6)))
    p = Point(*at(a, b))
    if any(p.distance(g) < 5.5 for g in C.taken) or abs(b - mid) < 16:
        continue
    r, c = C.rng.uniform(2.0, 3.0), C.rng.choice(tents)
    kind = [dict(t='cyl', r=r * 0.94, n=8, y0=0, y1=1.7, c=c), dict(t='cone', r=r * 1.12, n=8, y0=1.7, h=1.9, c=c)] if C.rng.random() < 0.5 else [dict(t='box', a=x * r * 0.9, b=y * r * 0.7, la=0.18, lb=0.18, y0=0, y1=2.3, c='#9a6f47') for x in (-1, 1) for y in (-1, 1)] + [dict(t='box', la=r * 2.1, lb=r * 1.7, y0=2.25, y1=2.4, c=c), dict(t='box', la=r * 1.5, lb=r * 0.7, y0=0, y1=0.9, c='#c79a6a')]
    C.mark(f'Tent {i + 1}', (p.x, p.y), B + C.rng.uniform(-14, 14), kind, 4, c=c, on='low')
for a in (a0 + 42, a1 - 42):
    for s in (-1, 1):
        C.mark(f'Polo goal {a > a0 + 99} {s}', at(a, mid + s * 3.7), B, [dict(t='cyl', r=0.75, r1=0.6, n=8, y0=0, y1=3.2, c=PALE)], 3.2, c=PALE, on='low')
C.mark('Mast of the archers', at((a0 + a1) / 2 + 30, mid), B, [dict(t='box', la=2, lb=2, y0=0, y1=0.8, c=PALE), dict(t='cyl', r=0.35, r1=0.2, n=8, y0=0.8, y1=26, c='#a97f55')], 26, c=PALE, on='low')
C.lot_scale = [1.5, 1.25, 0.4]
C.trees = dict(plane=6, poplar=5, cypress=2)
C.eye(at(a0 - 135, mid + 20), 45, B - 1, pitch=79.5, fov=35, name='hero')   # over the vaulted bazaar and its lanes, down the length of the square
C.view(at(a0 + 250, mid), None, bearing=B, zoom=18.5, pitch=78.5, name='square')
C.view(at((a0 + a1) / 2, mid), None, bearing=B, zoom=16.2, pitch=60)
C.sign('isfahan-shah-mosque', 'The Shah Mosque', mc, MB, sh, 130, 1630, None, c=MUD, tall=1.4)
C.stands = (1647, 1722)
C.write()
