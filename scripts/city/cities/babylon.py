"""Babylon about 570 BC, under Nebuchadnezzar II, seen from the west bank of the Euphrates.

Places and measures after Robert Koldewey, The Excavations at Babylon (1914): the Southern Palace, the Ishtar Gate, the
Processional Way, the precinct of Etemenanki, Esagila, the bridge with its boat-shaped piers and the straight streets of
Merkes. The tower's seven stages follow the Esagila tablet (91.5 m square, about 91 m high); its true height is argued over.
The Euphrates is put back in its old bed west of the tower. The houses and the west bank are invented by rule. The Hanging
Gardens are left out: nobody has found them."""
import math

from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union

from common import City, colonnade, court_palace, rect

C = City('babylon', 'Babylon', -570, (44.4211, 32.5364), pad=(0.024, 0.019), seed=31)
C.terrain = dict(level=True, keep=0.05, smooth_m=140, bank_m=3.0)
C.credits = 'Plan after Robert Koldewey, The Excavations at Babylon (1914); houses invented. Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='excavation plans', certain='palace, gate, street, precinct, temple, bridge', invented='houses, the west bank, wall heights')
T = -4.0                                              # the town's own north, in degrees from true
BRICK, PALE, BLUE, GOLD = '#f3d9b0', '#f8e6c8', '#5b93c4', '#e9c06a'


def at(u, v):
    t = math.radians(T)
    return u * math.cos(t) + v * math.sin(t), -u * math.sin(t) + v * math.cos(t)


def poly(*uv):
    return Polygon([at(*p) for p in uv])


def bar(u0, v0, u1, v1):
    return poly((u0, v0), (u1, v0), (u1, v1), (u0, v1))


# ---- the river in its old bed
WB, EB = -392, -252
C.river = Polygon([at(EB + 6 * math.sin(v / 170), v) for v in range(-2300, 2301, 60)] + [at(WB + 7 * math.sin(v / 210 + 1), v) for v in range(2300, -2301, -60)])

# ---- the tower
stages = [(91.5, 0, 33), (78, 33, 51), (60, 51, 57), (51, 57, 63), (42, 63, 69), (33, 69, 75)]
pil = lambda s: dict(step=s, w=s * 0.4, d=0.9)
tower = [dict(t='box', la=s, lb=s, y0=y0, y1=y1, c=BRICK if k % 2 == 0 else PALE, bands=dict(step=3, h=0.16, c='#d9a97c'), **(dict(pilasters=dict(step=18, w=5, d=0.5)) if k < 2 else {})) for k, (s, y0, y1) in enumerate(stages)]
tower += [dict(t='box', la=25, lb=22, y0=75, y1=91, c=BLUE, merlon='step', win=dict(w=3, h=8, step=30, y=75.2, shape='rect', c='#5c4a3c')),
          dict(t='stairs', a=-74, la=56, lb=9, y0=0, y1=33, n=22), dict(t='stairs', a=-33.5, la=11, lb=9, y0=33, y1=51, n=10),
          dict(t='box', a=-48, b=-30, la=7, lb=34, y0=0, y1=17), dict(t='box', a=-48, b=30, la=7, lb=34, y0=0, y1=17)]
C.mark('Etemenanki', at(0, 0), T, tower, 91, c=BRICK, on='low')
# its walled precinct
TW = dict(every=30, size=11, h=14)
P = [(-226, -150), (187, -150), (187, 306), (-226, 306)]
for i, (p, q) in enumerate(zip(P, P[1:] + P[:1])):
    ln = LineString([at(*p), at(*q)])
    if i == 1:                                        # the great gate on the Processional Way
        ln = ln.difference(rect(*at(187, 40), 26, 30, T))
    C.wall_line(f'Precinct wall {i + 1}', ln, 11, 8, TW, 'step', seg=230, c=BRICK)
C.mark('Precinct gate', at(187, 40), T + 90, [dict(t='iwan', la=22, lb=26, y0=0, y1=17, w=6, h=11, shape='round', face=[1, 3], frame=PALE, fw=0.8, merlon='step')], 17, c=BRICK, on='low')
for k in range(3):
    C.mark(f'Precinct store {k + 1}', at(150, 100 + k * 74), T, court_palace(62, 44, 8, 2, 1, 9, PALE), 8, c=PALE, on='low')
C.grove(bar(-205, 90, -80, 285), 30, 'palm', 12, 6)

# ---- Esagila, Marduk's temple
C.mark('Esagila', at(-20, -292), T + 90, court_palace(86, 79, 19, 1, 1, 24, PALE, pilasters=dict(step=6, w=2.2, d=0.8)) + [dict(t='iwan', a=43, la=5, lb=22, y0=0, y1=25, w=8, h=16, shape='round', face=[1], frame=GOLD, fw=0.8, merlon='step')], 25, c=PALE, on='low')
C.mark('Esagila east court', at(84, -292), T + 90, court_palace(90, 104, 10, 1, 1, 12, PALE), 10, c=PALE, on='low')

# ---- the bridge: boat-shaped piers of brick and stone, a timber deck
C.mark('Bridge', at((WB + EB) / 2, -172), T + 90, [dict(t='bridge', a0=-76, b0=0, a1=76, b1=0, w=11, y=6.2, low=1.9, flat=True, spans=8, pier=8.6, foot=3, parapet=0.9, thick=0.7, shape='beam', cut=True, cuty=3.6, c=BRICK, road='#ecd6ae')], 7, c=BRICK, outline=rect(*at((WB + EB) / 2, -172), 152, 11, T + 90), on='low')

# ---- the palace, the gate and the walls
C.mark('Southern Palace', at(36, 650), T + 90, court_palace(306, 184, 17, 5, 2, 17, BRICK) + [dict(t='iwan', a=20, b=60, la=52, lb=18, y0=0, y1=24, w=9, h=14, shape='round', face=[0, 2], frame=BLUE, fw=1.4, merlon='step', c=PALE)], 24, c=BRICK, on='low')
band = [dict(step=5.5, h=0.7, c=GOLD)]
ish = []
for a, h, s, bb in ((16, 20, 9, 9.5), (-10, 29, 12, 12)):
    for sg in (-1, 1):
        ish.append(dict(t='box', a=a, b=sg * bb, la=s, lb=s, y0=0, y1=h, c=BLUE, merlon='step', bands=band[0]))
    ish.append(dict(t='iwan', a=a, la=s * 0.7, lb=2 * bb - s + 0.2, y0=0, y1=h * 0.78, w=5, h=h * 0.5, shape='round', face=[1, 3], frame=GOLD, fw=0.6, oc='#4a4038', c=BLUE, merlon='step'))
ish += [dict(t='box', a=3, b=sg * 11, la=17, lb=4, y0=0, y1=15, c=BLUE, merlon='step') for sg in (-1, 1)]
# Koldewey: rows of bulls and dragons by turns, one over the other, in white and yellow on the blue, each some 1.1 m high; five of the rows are drawn on the low gate and
# those that rise over it on the high one, half as large again and fewer to a row, or they were lost from the street (our choice)
def soft(pts, times=1):
    """An outline cut with a knife, its corners taken off (Chaikin)."""
    for _ in range(times):
        pts = [q for (a, b), (c, d) in zip(pts, pts[1:] + pts[:1]) for q in ((a * 0.8 + c * 0.2, b * 0.8 + d * 0.2), (a * 0.2 + c * 0.8, b * 0.2 + d * 0.8))]
    return [[round(a, 3), round(b, 3)] for a, b in pts]


# the dragon of Marduk: a scaled body on a lion's forelegs and an eagle's hind legs, a long neck, a snake's head with an upright horn, a tail that ends in a sting
DRAGON = soft([[-0.82, 0], [-0.5, 0], [-0.62, 0.14], [-0.52, 0.36], [-0.42, 0.34], [-0.44, 0.12], [-0.48, 0], [-0.16, 0], [-0.3, 0.14], [-0.24, 0.46], [0.2, 0.46], [0.22, 0], [0.44, 0], [0.34, 0.14], [0.38, 0.44], [0.5, 0.4], [0.56, 0], [0.8, 0], [0.7, 0.14], [0.64, 0.62], [0.74, 1.02], [0.84, 1.22],
        [1.2, 1.2], [1.26, 1.29], [0.98, 1.44], [0.96, 1.78], [0.86, 1.76], [0.82, 1.5], [0.64, 1.38], [0.5, 1.02], [0.38, 0.8], [-0.2, 0.68], [-0.6, 0.74], [-0.86, 0.52], [-1.02, 0.6], [-1.12, 0.95], [-1.02, 1.22], [-0.82, 1.24], [-0.92, 1.42], [-1.16, 1.38], [-1.3, 0.95], [-1.18, 0.46], [-0.84, 0.28]])
BULL = [[-0.62, 0], [-0.5, 0], [-0.42, 0.3], [-0.3, 0.42], [-0.34, 0], [-0.22, 0], [-0.14, 0.42], [0.18, 0.4], [0.14, 0], [0.26, 0], [0.34, 0.4], [0.42, 0.4], [0.46, 0], [0.58, 0], [0.56, 0.46], [0.66, 0.6], [0.84, 0.62], [0.9, 0.72], [0.84, 0.9], [0.98, 1.08], [0.92, 1.2], [0.86, 1.02], [0.7, 1.02], [0.52, 1.0],
        [0.3, 0.92], [-0.1, 0.84], [-0.5, 0.88], [-0.66, 0.8], [-0.74, 0.4], [-0.7, 0.12], [-0.64, 0.14], [-0.64, 0.42], [-0.58, 0.5]]
WHITE_, YEL = '#fdf3da', '#efc566'


def beasts(a, b, turn, along, ys, face, k=1.65):
    """Rows of beasts on a wall: its middle, the way they walk, where they stand along it, the rows' feet."""
    t = math.radians(turn)
    for i, y in enumerate(ys):
        for s in along:
            x, z = round(a + math.cos(t) * s, 2), round(b + math.sin(t) * s, 2)
            if i % 2:
                ish.append(dict(t='plate', a=x, b=z, y=y, turn=turn, d=0.12, c=WHITE_ if face else YEL, pts=[[round(p * k * 0.77, 2), round(q * k * 0.77, 2)] for p, q in DRAGON]))
            else:
                ish.append(dict(t='plate', a=x, b=z, y=y, turn=turn, d=0.12, c=YEL if face else WHITE_, pts=[[round(p * k, 2), round(q * k, 2)] for p, q in BULL]))


rows = [0.9, 3.2, 6.45, 8.75, 11.95]   # two rows between every pair of yellow bands (5.5 m apart)
for sg in (-1, 1):
    beasts(20.6, sg * 9.5, -sg * 90, (-2.4, 2.4), rows, 1)                       # the low gate's front, walking to the way through
    beasts(-3.9, sg * 12, -sg * 90, (-3.6, 0, 3.6), [25.2], 0)             # the high gate over it, above the low gate's teeth
    beasts(-16.1, sg * 12, -sg * 90, (-3.6, 0, 3.6), rows + [14.25, 17.45, 19.75], 0)     # and the side to the town
C.mark('Ishtar Gate', at(207, 800), T, ish, 29, c=BLUE, on='low')
for sg in (-1, 1):
    C.wall_line('Processional wall', LineString([at(207 + sg * 13, 828), at(207 + sg * 13, 1010)]), 8.5, 5, dict(every=26, size=7, h=10.5), 'step', seg=200, c=BLUE, bands=dict(step=3.4, h=0.5, c=GOLD))
# the striding lions along the way, some sixty to a side (Koldewey), yellow and white by turns, walking out of the town to meet whoever comes; ours stand a little larger, one row
LION = soft([[-1.45, 0], [-0.95, 0], [-1.05, 0.2], [-0.72, 0.72], [0.25, 0.7], [0.3, 0.2], [0.12, 0], [0.62, 0], [0.6, 0.6], [0.95, 0.62], [1.15, 0.2], [1.1, 0], [1.6, 0], [1.42, 0.25], [1.3, 0.95], [1.5, 1.2], [1.3, 2.0], [0.6, 1.75], [0.2, 1.5],
        [-0.8, 1.42], [-1.3, 1.36], [-1.8, 1.0], [-2.25, 0.7], [-2.5, 0.78], [-2.55, 0.62], [-2.2, 0.5], [-1.7, 0.75], [-1.45, 0.8], [-1.6, 0.45], [-1.35, 0.2]])
MANE = soft([[0.3, 1.5], [0.1, 1.15], [0.35, 0.8], [0.7, 0.62], [1.0, 0.7], [1.3, 0.95], [1.5, 1.3], [1.45, 1.95], [1.2, 2.2], [0.8, 2.12], [0.5, 1.85]])
FACE = soft([[1.12, 1.95], [1.02, 1.6], [1.12, 1.3], [1.4, 1.12], [1.8, 1.16], [1.92, 1.34], [1.9, 1.55], [1.62, 1.72], [1.42, 1.98], [1.25, 2.06]])
EYE, JAW = [[1.42, 1.62], [1.42, 1.72], [1.56, 1.72], [1.56, 1.62]], [[1.5, 1.27], [1.5, 1.33], [1.88, 1.36], [1.86, 1.29]]
TUFT = soft([[-2.45, 0.86], [-2.72, 0.92], [-2.9, 0.72], [-2.72, 0.52], [-2.45, 0.56]])
for sg in (-1, 1):
    lions = []
    for k in range(34):
        fur, mane = ((YEL, '#c4813a'), (WHITE_, YEL))[(k + sg) % 2]
        for d, c, shape, pen in ((0.04, fur, LION, 'fine'), (0.06, mane, MANE, 'hair'), (0.06, mane, TUFT, False), (0.08, fur, FACE, 'hair'), (0.1, '#4a3a30', EYE, False), (0.1, '#4a3a30', JAW, False)):
            lions.append(dict(t='plate', a=round(-88 + 5.2 * k, 2), b=0, y=0.75, d=d, face=-sg, c=c, pen=pen, pts=[[round(p * 0.95, 2), round(q * 0.95, 2)] for p, q in shape]))
    C.mark(f'Lions of the Processional Way {(sg + 3) // 2}', at(207 + sg * 10.49, 919), T, lions, 3, c=BLUE, outline=rect(*at(207 + sg * 11.4, 919), 180, 1.6, T), on='low')
WT = dict(every=40, size=13, h=19)
C.wall_line('Inner town wall', LineString([at(-244, 782), at(186, 782)]), 14, 8, WT, 'step', seg=220, c=BRICK)
C.wall_line('Inner town wall east', LineString([at(228, 796), at(1050, 770)]), 14, 8, WT, 'step', seg=210, c=BRICK)
C.wall_line('River wall', LineString([at(-240, 775), at(-240, 330)]), 9, 6, dict(every=38, size=10, h=12), 'step', seg=230, c=BRICK)
C.wall_line('River wall south', LineString([at(-238, -205), at(-238, -620)]), 9, 6, dict(every=38, size=10, h=12), 'step', seg=210, c=BRICK)
C.mark('Northern Palace', at(70, 900), T + 90, court_palace(190, 120, 18, 3, 1, 18, BRICK), 18, c=BRICK, on='low')
C.mark('Temple of Ninmah', at(275, 742), T + 90, court_palace(53, 36, 11, 1, 1, 11, PALE, pilasters=dict(step=5, w=1.8, d=0.6)), 11, c=PALE, on='low')
C.mark('Temple of Ishtar', at(420, 260), T + 90, court_palace(37, 31, 11, 1, 1, 9, PALE, pilasters=dict(step=5, w=1.8, d=0.6)), 11, c=PALE, on='low')

# ---- streets
C.street([at(207, 1010), at(207, 832)], 'main', 19)
C.street([at(207, 772), at(207, -150), at(210, -420)], 'main', 17)
C.street([at(207, -172), at(EB + 12, -172)], 'main', 18)
C.street([at(WB - 10, -172), at(-560, -178), at(-800, -196)], 'main', 11)
C.street([at(WB - 24, -480), at(WB - 26, -178), at(WB - 22, 300)], 'street', 7)
east = bar(222, -400, 560, 700)
west = Polygon([at(WB - 18, -470), at(-790, -470), at(-790, 250), at(WB - 18, 250)])
south = bar(-226, -560, 196, -372)
C.grid(east, T, 118, 84, w=5, off=at(300, 0), jitter=14)
C.grid(west, T, 104, 76, w=4.4, off=at(-450, -60), jitter=16)
C.grid(south, T, 100, 80, w=4.4, off=at(0, -480), jitter=14)
for a in (east, west, south):
    C.quarters(a, 2300, w=2.8, tilt=5, dead_ends=0.45)
ext = unary_union([east, west, south])
C.add(ext, kind='extent')
C.block(ext, floors_min=1, floors_max=1, shops=False)
C.add(bar(-226, -150, 187, 306), kind='clear')
C.add(bar(-240, 420, 230, 1010), kind='clear')
C.add(bar(-240, -380, 200, -150), kind='clear')
# palms on the banks and in the gardens north of the west town
for v0, v1, u in ((-460, 240, WB - 9), (330, 760, EB + 7), (-620, -210, EB + 7)):
    C.row([at(u, v) for v in range(v0, v1 + 1, 20)], 23, 'palm', 13, 4)
C.grove(bar(-790, 265, WB - 14, 600), 27, 'palm', 13, 6)
C.lot_scale = [1.25, 1.1]
C.trees = dict(palm=8, tamarisk=2)
C.eye(at(203, 892), 9, (T + 180) % 360, pitch=79, fov=50, name='hero')   # on the Processional Way, before the Ishtar Gate
C.eye(at(-473, -174), 15, 71, pitch=79, fov=52, name='bridge')   # over the street of the west bank, to the bridge and the tower beyond the river
C.view(at(60, 200), None, bearing=20, zoom=16.0, pitch=58)
C.sign('babylon-etemenanki', 'The Tower of Babylon', at(0, 0), T, [dict(p) for p in tower if p['t'] == 'box' and p.get('la') == p.get('lb') or p.get('c') == BLUE], 100, -600, -480, c=BRICK, note='Etemenanki after the Esagila tablet; its height is argued over.')
C.stands = (-590, -480)
C.write()
