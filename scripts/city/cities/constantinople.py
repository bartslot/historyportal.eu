"""Constantinople about 565, at Justinian's death, seen down the Mese to the Milion, Hagia Sophia and the Hippodrome.

What stands or was dug up lies where it lies: Hagia Sophia with its second dome (562), Hagia Eirene, the obelisks and the
line of the Hippodrome, Constantine's column, Saints Sergius and Bacchus. The Mese follows today's Divanyolu. The Augustaion,
the Milion, the Great Palace and the baths are placed after the descriptions put together by W. Müller-Wiener (1977) and
R. Janin (1964); their forms are guesses. Houses and lanes are invented by rule. Coast: today's, from OpenStreetMap."""
import math

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from common import City, basilica, circle, colonnade, court_palace, polys, portico, rect

C = City('constantinople', 'Constantinople', 565, (28.9775, 41.0083), pad=(0.021, 0.0165), seed=17)
C.terrain = dict(smooth_m=70)
C.credits = 'Monuments after W. Müller-Wiener, Bildlexikon zur Topographie Istanbuls (1977); houses invented. Coast © OpenStreetMap contributors, Overture Maps. Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='standing monuments and descriptions', certain='Hagia Sophia, Hagia Eirene, Hippodrome, the columns, the Mese', invented='houses, lanes, form of the palace and the porticoes')
STONE, PALE, BRICK, LEAD, TILE = '#f8ead2', '#fdf4e3', '#efcdaa', '#a8bccb', '#e8a07c'
C.sea = unary_union([p for p in polys(C.osm_water()) if p.area > 60000]).buffer(0)

# ---- Hagia Sophia: the square church, two great half domes, the dome on its ring of forty windows
W1 = dict(w=1.8, h=3.6, step=4.6, y=[6, 14], shape='round')
hs = [dict(t='box', la=74, lb=70, y0=0, y1=21, c=STONE, rc=LEAD, win=W1),
      dict(t='box', a=0, la=70, lb=34, y0=21, y1=27, c=STONE, rc=LEAD, win=dict(w=1.6, h=2.8, step=5, y=22.4)),
      dict(t='box', la=40, lb=40, y0=21, y1=41, c=PALE, rc=LEAD, faces=[1, 3], win=dict(w=2, h=3.4, step=5, y=[27, 33])),
      dict(t='dome', a=17, r=16.4, y0=25, h=14.5, n=16, m=5, half=180, ribs=5, c=LEAD), dict(t='dome', a=-17, r=16.4, y0=25, h=14.5, n=16, m=5, half=0, ribs=5, c=LEAD),
      dict(t='cyl', r=17.6, n=20, y0=41, y1=45.4, c=PALE, win=dict(w=1.2, h=3, step=2.7, y=41.7)),
      dict(t='dome', r=17, y0=45.4, h=11.2, n=20, m=6, ribs=10, c=LEAD, finial=3)]
for sa in (-1, 1):
    for sb in (-1, 1):
        hs += [dict(t='box', a=sa * 15.5, b=sb * 27, la=7, lb=15, y0=21, y1=34, c=STONE, roof='gableb', rise=2.6, rc=LEAD, over=0.2),
               dict(t='dome', a=sa * 28, b=sb * 13, r=8, y0=21, h=8, n=12, m=4, ribs=4, c=LEAD)]
hs += [dict(t='cyl', a=37, r=7.5, n=10, y0=0, y1=21, c=STONE, win=dict(w=1.6, h=4, step=9, y=[8, 14])), dict(t='dome', a=36, r=7.5, y0=21, h=6.5, n=12, m=4, half=180, ribs=4, c=LEAD),
       dict(t='box', a=-43, la=13, lb=66, y0=0, y1=14, c=STONE, roof='gableb', rise=3, rc=LEAD, over=0.3, win=dict(w=2, h=4, step=6, y=[1, 8])),
       dict(t='arcade', a0=-80, b0=-32, a1=-50, b1=-32, y0=0, y1=8, bays=7, d=5), dict(t='arcade', a0=-80, b0=32, a1=-50, b1=32, y0=0, y1=8, bays=7, d=5), dict(t='arcade', a0=-81, b0=-34, a1=-81, b1=34, y0=0, y1=8, bays=14, d=5),
       dict(t='cyl', a=30, b=-46, r=8, n=8, y0=0, y1=12, c=STONE, win=dict(w=1.4, h=3, step=9, y=6)), dict(t='cone', a=30, b=-46, r=8.6, y0=12, h=4, n=8, c=LEAD),
       dict(t='cyl', a=-24, b=48, r=9, n=8, y0=0, y1=12, c=STONE, win=dict(w=1.4, h=3, step=9, y=6)), dict(t='dome', a=-24, b=48, r=8.6, y0=12, h=6, n=8, m=4, ribs=4, c=LEAD)]
HS = C.m(28.98000, 41.00852)
C.mark('Hagia Sophia', HS, 123, hs, 57, c=STONE, on='low')
he = basilica(58, 32, 19, 0, STONE, LEAD, win=dict(w=2, h=4, step=6, y=[5, 12]), apse=True, front=-1, rise=4)
he += [dict(t='box', a=8, la=22, lb=22, y0=19, y1=26, c=STONE), dict(t='cyl', a=8, r=9.5, n=16, y0=26, y1=30, c=PALE, win=dict(w=1.4, h=2.8, step=9, y=26.6)), dict(t='dome', a=8, r=9.4, y0=30, h=6, n=16, m=5, ribs=8, c=LEAD, finial=2)]
C.mark('Hagia Eirene', C.m(28.98105, 41.00975), 131, he, 38, c=STONE, on='low')

# ---- the two great columns: a shaft with garlands at its joints, on a base of rolls, under a Corinthian head
PORPHYRY, WREATH, BRONZE, BRASS = '#b0696c', '#c98f86', '#a9853f', '#d2a85a'


def steps(k, wide, rise, tread):
    return [dict(t='box', la=round(wide - 2 * tread * i, 2), lb=round(wide - 2 * tread * i, 2), y0=round(rise * i, 2), y1=round(rise * (i + 1), 2), noCorner=True) for i in range(k)]


def pedestal(w, y0, y1):
    """A square pedestal: a plinth, the die, a cornice that steps out twice."""
    return [dict(t='box', la=w + 0.9, lb=w + 0.9, y0=y0, y1=y0 + 0.7, marks=False), dict(t='box', la=w + 0.45, lb=w + 0.45, y0=y0 + 0.7, y1=y0 + 1.0, marks=False), dict(t='box', la=w, lb=w, y0=y0 + 1.0, y1=y1 - 0.8, c=PALE, marks=False),
            dict(t='box', la=w + 0.6, lb=w + 0.6, y0=y1 - 0.8, y1=y1 - 0.4, marks=False), dict(t='box', la=w + 1.2, lb=w + 1.2, y0=y1 - 0.4, y1=y1, marks=False)]


def shaft(r, r1, y0, y1, drums, c, cw, base=PALE, head=PALE, cap=3.2):
    """An Attic base, the shaft in its drums with a garland over every joint, and the head: from y0 to y1 (the head's top)."""
    b, t = y0 + r * 0.95, y1 - cap
    roll = [[1.42, 0, 1], [1.5, 0.12], [1.5, 0.3], [1.42, 0.42, 1], [1.2, 0.5], [1.16, 0.62], [1.24, 0.7, 1], [1.3, 0.78], [1.3, 0.88], [1.22, 0.95, 1], [1.08, 1.0]]
    at = lambda y: r + (r1 - r) * (y - b) / (t - b)  # noqa: E731
    ys = [b + (t - b) * k / drums for k in range(drums + 1)]
    return [dict(t='box', la=round(r * 3.1, 2), lb=round(r * 3.1, 2), y0=y0 - 0.02, y1=y0 + 0.35, c=base, marks=False)] + [
        dict(t='turned', c=base, p=[[round(q[0] * r, 2), round(y0 + 0.35 + q[1] * (r * 0.95 - 0.35), 2)] + q[2:] for q in roll]),
        dict(t='turned', c=c, p=[[round(at(y), 2), round(y, 2)] for y in ys])] + [
        dict(t='wreath', r=round(at(y), 2), y=round(y, 2), h=0.8, c=cw) for y in ys[1:-1]] + [dict(t='capital', r=r1, y0=t, y1=y1, c=head)]


# ---- the Augustaion, Justinian's column with the rider, the Milion
# Procopius (Buildings 1.2): seven steps, a shaft of stone cased in brass panels and garlands, the emperor in bronze looking east; three kings kneel before him
col = steps(7, 15.4, 0.42, 0.62) + pedestal(5.2, 2.94, 9.2) + shaft(2.05, 1.8, 9.2, 34.6, 6, BRASS, '#b98d3f', cap=3.4)
col += [dict(t='box', la=6.6, lb=3.4, y0=34.6, y1=35.5, marks=False)]
jx, jy = C.m(28.97868, 41.00798)
# the emperor on his horse, in bronze: the free models Rome's statues use (statues/build_statues.py)
col += [dict(t='model', m='horse', a=0, b=0, y0=35.5, k=2.8, turn=0, c=BRONZE), dict(t='model', m='emperor', a=-0.34, b=0, y0=39.62, k=2.8, turn=0, c=BRONZE)]
for q in (-5.2, 0, 5.2):   # the kings on their own low pedestals (Buondelmonti and the Russian pilgrims saw them), their size a guess
    col += [dict(t='box', a=11.6, b=q, la=2.2, lb=2.2, y0=0, y1=2.4, c=PALE, marks=False), dict(t='box', a=11.6, b=q, la=2.6, lb=2.6, y0=2.4, y1=2.7, c=PALE, marks=False), dict(t='model', m='king', a=11.6, b=q, y0=2.7, k=1.7, turn=180, c=BRONZE)]
C.mark("Justinian's column", (jx, jy), 105, col, 43, c=PALE, on='low', outline=rect(jx, jy, 28, 16, 105), cast=[[7, 0, 2.9], [3, 2.9, 9.2], [2, 9.2, 31], [2.6, 31, 35.5], [2, 35.5, 42]])
MX, MY = C.m(28.97797, 41.00808)
mil = [dict(t='arch', a0=-8.3, b0=q * 7.1, a1=8.3, b1=q * 7.1, y1=12.5, w=8, hs=5.6, d=2.4, c=STONE) for q in (-1, 1)]
mil += [dict(t='arch', a0=s * 7.1, b0=-5.9, a1=s * 7.1, b1=5.9, y1=12.5, w=8, hs=5.6, d=2.4, c=STONE) for s in (-1, 1)]
mil += [dict(t='box', la=15, lb=15, y0=12.5, y1=13.2, c=PALE, roof='pyramid', rise=3.4, rc=TILE, over=0.7)]
C.mark('Milion', (MX, MY), 95, mil, 17, c=STONE, on='low')
aug = Polygon([(MX + 14, MY + 6), (MX + 130, MY - 16), (MX + 122, MY - 74), (MX + 8, MY - 52)])
C.square(aug, 'Augustaion')
C.keep(aug.buffer(13).difference(aug))                # the square breathes: no house against the column
C.mark('Augustaion portico', (MX + 72, MY - 74), 101, portico(104, 1, PALE, TILE, 6, 6.4), 9, c=PALE, on='low')
C.mark('Senate house', (MX + 152, MY - 52), 101, basilica(34, 20, 13, 0, STONE, TILE, apse=False), 20, c=STONE, on='low')

# ---- the Hippodrome: long banks on arches, the round end over the slope, the starting gates, the spina
HB, HC = 25.0, C.m(28.97520, 41.00574)
R, HL = 59, 150
arc = [[-HL + R * math.cos(t) * -1 * 1.0, R * math.sin(t)] for t in [math.pi * (-0.5 + k / 12) for k in range(13)]]
hip = []
for d, h0, y in ((0, 13, 0),):
    for s in (-1, 1):
        hip.append(dict(t='arcade', a0=-HL, b0=s * R, a1=HL + 20, b1=s * R, y0=0, y1=16, bays=40, d=6, oh=11, frame=BRICK, c=STONE))
        hip += [dict(t='box', a=10, b=s * (R - 6), la=2 * HL + 20, lb=6, y0=0, y1=11.5, c=PALE), dict(t='box', a=10, b=s * (R - 11), la=2 * HL + 20, lb=5, y0=0, y1=7, c=PALE), dict(t='box', a=10, b=s * (R - 15), la=2 * HL + 20, lb=4, y0=0, y1=3.5, c=PALE)]
for p, q in zip(arc, arc[1:]):
    hip.append(dict(t='arcade', a0=p[0], b0=p[1], a1=q[0], b1=q[1], y0=0, y1=16, bays=3, d=6, oh=11, frame=BRICK, c=STONE))
hip.append(dict(t='arcade', a0=HL + 26, b0=-R, a1=HL + 26, b1=R, y0=0, y1=11, bays=12, d=9, oh=7, c=STONE))
hip += [dict(t='box', a=HL + 26, la=9, lb=14, y0=0, y1=17, c=PALE)]
hip += [dict(t='box', la=190, lb=6, y0=0, y1=1.4, c=PALE), dict(t='box', a=28, la=4, lb=4, y0=0, y1=6, c=PALE), dict(t='cone', a=28, r=2.3, y0=6, h=20, n=4, c='#e9b79a'),
        dict(t='box', a=-56, la=4, lb=4, y0=0, y1=3, c=PALE), dict(t='cone', a=-56, r=3, y0=3, h=29, n=4, c='#d8b98f'), dict(t='cyl', a=-12, r=0.7, n=6, y0=1.4, y1=9, c='#9fb09a')]
hippo = Polygon([(HC[0] + math.sin(math.radians(HB)) * a + math.cos(math.radians(HB)) * b, HC[1] + math.cos(math.radians(HB)) * a - math.sin(math.radians(HB)) * b)
                 for a, b in [(HL + 31, -R - 4), (HL + 31, R + 4)] + [(p[0] * 1.0 - (4 if abs(p[1]) < 50 else 0), p[1] * 1.07) for p in reversed(arc)]])
C.mark('Hippodrome', HC, HB, hip, 17, c=STONE, on='low', outline=hippo)

# ---- the Great Palace on its terraces, the baths, the palaces by the Mese
gp = C.m(28.97835, 41.00545)
C.mark('Great Palace', gp, 38, court_palace(150, 96, 12, 2, 1, 15, STONE, None, dict(w=1.8, h=3.4, step=4.6, y=[2.2, 7])) + [dict(t='cyl', a=0, r=15, n=8, y0=0, y1=17, c=PALE, win=dict(w=2, h=4, step=9, y=11.5)), dict(t='dome', r=15, y0=17, h=9, n=16, m=5, ribs=8, c=LEAD, finial=2)], 27, c=STONE, on='low')
C.mark('Palace hall of the nineteen couches', C.m(28.97700, 41.00462), 38, basilica(62, 22, 14, 6, STONE, TILE, front=-1), 21, c=STONE, on='low')
C.mark('Palace peristyle', C.m(28.97720, 41.00385), 128, court_palace(66, 56, 8, 1, 1, 9, PALE, None, dict(w=1.5, h=3, step=3.4, y=2)), 8, c=PALE, on='low')
C.mark('Baths of Zeuxippus', C.m(28.97818, 41.00690), 101, [dict(t='box', la=64, lb=38, y0=0, y1=13, rc=LEAD, win=dict(w=2.6, h=5, step=6, y=5)), dict(t='dome', a=-18, r=11, y0=13, h=8, n=14, m=5, ribs=7, c=LEAD), dict(t='dome', a=14, r=13, y0=13, h=9.5, n=16, m=5, ribs=8, c=LEAD)], 23, c=BRICK, on='low')
C.mark('Basilica stoa', (MX - 62, MY + 66), 95, court_palace(92, 60, 11, 1, 1, 13, STONE, None, dict(w=1.8, h=3.6, step=4.4, y=[1, 6.4])), 11, c=STONE, on='low')
C.mark('Palace of Lausus', C.m(28.97605, 41.00742), 95, [dict(t='cyl', a=-22, r=11, n=16, y0=0, y1=13, win=dict(w=1.8, h=3.4, step=9, y=7)), dict(t='dome', a=-22, r=11, y0=13, h=7, n=16, m=5, ribs=8, c=LEAD)] + basilica(44, 14, 11, 0, STONE, TILE, apse=False, turn=0), 20, c=STONE, on='low')
sb = [dict(t='box', la=30, lb=27, y0=0, y1=11, rc=TILE, win=dict(w=1.6, h=3, step=5, y=[2, 7])), dict(t='cyl', r=10, n=8, y0=11, y1=16, win=dict(w=1.8, h=3.2, step=9, y=12)), dict(t='dome', r=9.8, y0=16, h=6.5, n=16, m=5, ribs=16, c=LEAD, finial=1.6), dict(t='cyl', a=15, r=4.5, n=8, y0=0, y1=10), dict(t='box', a=-18, la=7, lb=28, y0=0, y1=8, roof='gableb', rise=2, rc=TILE)]
C.mark('Saints Sergius and Bacchus', C.m(28.97186, 41.00278), 112, sb, 24, c=BRICK, on='low')

# ---- the Mese and Constantine's forum
FX, FY = C.m(28.97128, 41.00855)
way = LineString([(MX - 11, MY + 1), (FX + 72, FY - 6)])
BR = math.degrees(math.atan2(way.coords[0][0] - way.coords[1][0], way.coords[0][1] - way.coords[1][1]))
C.street([(MX + 16, MY - 1), (MX - 11, MY + 1), (FX + 72, FY - 6), (FX, FY)], 'main', 15)
C.street([(FX - 72, FY + 6), C.m(28.96780, 41.00930), C.m(28.96500, 41.01000)], 'main', 15)
u = (math.sin(math.radians(BR)), math.cos(math.radians(BR)))
n = (u[1], -u[0])
seg, gap, L = 46, 3, way.length
k = 0
d = L - 10
while d - seg > 6:
    for s in (-1, 1):
        if s > 0 and L - d < 40:                      # the way into the Hippodrome's yard
            pass
        p = way.interpolate(L - d + seg / 2)
        C.mark(f'Mese portico {k + 1}', (p.x + n[0] * s * 11.2, p.y + n[1] * s * 11.2), BR, portico(seg, s, PALE, TILE, 5.4, 5.4, r=0.48, shops='#f0d9b8'), 8.5, c=PALE, on='low')
        C.square(rect(p.x + n[0] * s * 10.8, p.y + n[1] * s * 10.8, seg + gap + 0.4, 7.4, BR), 'Mese walk')   # the paving goes on under the roof: grass came up there
        k += 1
    d -= seg + gap
forum = circle(FX, FY, 76)   # its paving runs on under the porticoes and the arches
C.square(forum, 'Forum of Constantine')
# The column (Mango; thebyzantinelegacy.com/constantine-column): five steps 11.25 m wide, a marble pedestal with Victories (as M. Lorck drew it in 1561), seven drums of
# porphyry 2.9 m thick with garlands over their joints, some 37 m to the top of its head; on it the emperor as the sun god in bronze, a crown of rays, a globe in
# his left hand, looking east. His spear fell in the earthquake of 557, so he has none. The arches round the pedestal are of the 12th century: left out.
cc = steps(5, 11.25, 0.4, 0.62) + pedestal(4.7, 2.0, 9.4) + shaft(1.45, 1.32, 9.4, 36.4, 7, PORPHYRY, WREATH) + [dict(t='turned', c=PALE, p=[[1.35, 36.4], [1.35, 37.1, 1], [1.2, 37.3]])]
cc += [dict(t='model', m='sun', y0=37.3, k=3.5, c='#dcab4c')]
ring = lambda r, t: (FX + r * math.sin(math.radians(t)), FY + r * math.cos(math.radians(t)))  # noqa: E731
def victory(q, e):
    """One of the winged Victories of the pedestal, cut in low relief: wings, a long dress blown back in folds, a wreath held up to the middle. In layers, 4 to 6 cm each."""
    t, k = math.radians(q * 90), 0.36
    def pl(d, c, pts, pen='hair'):
        pts = pts if e > 0 else [[-u, v] for u, v in pts[::-1]]
        r = 2.35 + d
        return dict(t='plate', a=round(r * math.cos(t) - e * 1.12 * math.sin(t), 3), b=round(r * math.sin(t) + e * 1.12 * math.cos(t), 3), y=3.5, turn=q * 90 + 90, d=0.08, c=c, pts=[[round(u * k, 3), round(v * k, 3)] for u, v in pts], pen=pen)
    LIT, MID, LOW = '#fff6e4', '#ecd9ba', '#d9bf9a'
    return [pl(0.04, MID, [[0.3, 6.6], [1.2, 7.6], [2.0, 9.2], [2.5, 10.4], [2.75, 8.6], [2.7, 6.6], [2.35, 4.6], [1.9, 3.2], [1.5, 4.4], [0.9, 5.4]]),
            pl(0.06, LOW, [[1.2, 6.6], [2.2, 8.6], [2.2, 8.2], [1.4, 6.3]], False), pl(0.06, LOW, [[1.25, 5.9], [2.3, 7.2], [2.3, 6.8], [1.4, 5.6]], False), pl(0.06, LOW, [[1.45, 5.2], [2.15, 5.8], [2.1, 5.4], [1.55, 4.9]], False),
            pl(0.08, LIT, [[-0.9, 0.2], [-0.95, 1.6], [-0.75, 3.8], [-0.5, 5.2], [-0.85, 6.4], [-0.4, 7.3], [0.35, 7.3], [0.8, 6.4], [0.55, 5.2], [0.95, 3.6], [1.5, 1.8], [2.2, 0.9], [1.4, 0.7], [0.9, 0.1]]),
            pl(0.1, LOW, [[-0.45, 0.3], [-0.35, 4.4], [-0.2, 4.4], [-0.2, 0.3]], False), pl(0.1, LOW, [[0.2, 0.3], [0.05, 4.4], [0.2, 4.4], [0.5, 0.3]], False), pl(0.1, LOW, [[0.95, 0.9], [0.35, 4.2], [0.5, 4.2], [1.3, 1.1]], False),
            pl(0.12, MID, [[-0.62, 5.0], [-0.6, 5.35], [0.6, 5.35], [0.62, 5.0]], False),
            pl(0.12, LIT, [[-0.5, 6.9], [-1.5, 7.7], [-2.35, 8.7], [-2.05, 9.0], [-1.2, 8.1], [-0.3, 7.4]]),
            pl(0.12, '#cdb08a', [[round(0.62 * math.cos(math.pi * i / 6), 2), round(8.2 + 0.72 * math.sin(math.pi * i / 6), 2)] for i in range(12)]),
            pl(0.15, LIT, [[-0.62, 8.05], [-0.5, 8.55], [0.1, 8.65], [0.25, 8.0], [0.0, 7.5], [-0.4, 7.55]], False),
            *(pl(0.17, '#8d7355', q, False) for q in ([[-0.44, 8.14], [-0.44, 8.24], [-0.24, 8.24], [-0.24, 8.14]], [[-0.1, 8.14], [-0.1, 8.24], [0.08, 8.24], [0.08, 8.14]], [[-0.32, 7.9], [-0.24, 8.12], [-0.18, 7.9]], [[-0.36, 7.73], [-0.36, 7.79], [-0.08, 7.79], [-0.08, 7.73]])),
            *([] if e < 0 else [pl(0.1, '#c9c08a', [[round(-3.11 + 0.95 * math.cos(math.pi * i / 6), 2), round(9.2 + 0.95 * math.sin(math.pi * i / 6), 2)] for i in range(12)]),
            pl(0.12, MID, [[round(-3.11 + 0.55 * math.cos(math.pi * i / 4), 2), round(9.2 + 0.55 * math.sin(math.pi * i / 4), 2)] for i in range(8)], False)])]


for q in range(4):   # two Victories on each face, carved in the marble
    for e in (-1, 1):
        cc += victory(q, e)
C.mark('Column of Constantine', (FX, FY), 90, cc, 44, c=PALE, on='low', cast=[[5, 0, 2], [2.8, 2, 9.4], [1.45, 9.4, 33.5], [2, 33.5, 37.3], [0.9, 37.3, 43]])
# old statues of bronze and marble stood all round it (Kaldellis): which, and where, is our guess
for k, t in enumerate((24, 38, 52, 66, 114, 130, 146, 162, 198, 214, 230, 246, 294, 308, 322, 336)):
    (sx, sy), m, bz = ring(62.5, t), ('sun', 'goddess', 'driver')[(k * 7) % 3], k % 5 not in (1, 3)
    C.mark(f'Statue on the forum {k + 1}', (sx, sy), (t + 180) % 360, [dict(t='box', la=1.9, lb=1.9, y0=0, y1=0.4, c=PALE, marks=False), dict(t='box', la=1.35, lb=1.35, y0=0.4, y1=2.0, c=PALE, marks=False), dict(t='box', la=1.7, lb=1.7, y0=2.0, y1=2.3, c=PALE, marks=False),
           dict(t='model', m=m, y0=2.3, k=1.45, c=BRONZE if bz else '#f1e2c8')], 5, c=PALE, on='low')
# Round the square a colonnade of two storeys (Zosimos 2.30), white columns before a wall; it opens in two arches of white marble for the Mese (Kaldellis, GRBS 56, 2016)
# and to the north for the Senate house. How wide the square was is not known: 140 m is a guess.
ab = lambda p: (round(p[1] - FY, 2), round(p[0] - FX, 2))  # noqa: E731
for h, (a0, a1, n) in enumerate(((17, 80.5, 6), (99.5, 180, 7), (180, 260.5, 7), (279.5, 343, 6))):
    parts = []
    for i in range(n):
        t0, t1 = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
        (p0, q0), (p1, q1), (w0, v0), (w1, v1) = ab(ring(68, t0)), ab(ring(68, t1)), ab(ring(74, t0)), ab(ring(74, t1))
        parts += [colonnade(p0, q0, p1, q1, 6.8, 5, '#fffaf0', 0.46, 0.0, 0.9), colonnade(p0, q0, p1, q1, 12.4, 5, '#fffaf0', 0.36, 7.7, 0.8),
                  dict(t='arcade', a0=w0, b0=v0, a1=w1, b1=v1, y0=0, y1=13.2, bays=4, d=0.8, w=1.9, oh=3.4, c='#f3dfc0')]
        (g0, k0), (g1, k1), (e0, f0), (e1, f1), (s0, z0), (s1, z1) = (ab(ring(r, t)) for r in (67.2, 74.2, 66.9) for t in (t0, t1))
        parts += [dict(t='poly', pts=[(g0, k0), (g1, k1), (e1, f1), (e0, f0)], y0=6.85, y1=7.7, c=PALE, noCorner=True, marks=False), dict(t='poly', pts=[(g0, k0), (g1, k1), (e1, f1), (e0, f0)], y0=13.2, y1=13.5, c=PALE, noCorner=True, marks=False),
                  dict(t='pane', pts=[(s0, z0, 13.45), (s1, z1, 13.45), (e1, f1, 15.6), (e0, f0, 15.6)], c=TILE)]
    C.mark(f'Forum portico {h + 1}', (FX, FY), 0, parts, 15.5, c=PALE, on='low', outline=LineString([ring(71, a0 + (a1 - a0) * i / 14) for i in range(15)]).buffer(3.6, cap_style=2))
for side, x in (('east', 1), ('west', -1)):
    g = [dict(t='arch', a0=0, b0=-9.6, a1=0, b1=9.6, y1=13.4, w=7.4, hs=6.6, d=5, c='#fffaf0'), dict(t='box', la=6.2, lb=20.6, y0=13.4, y1=14.3, c=PALE, marks=False), dict(t='box', la=4.8, lb=18.6, y0=14.3, y1=17.4, c='#fffaf0'), dict(t='box', la=5.6, lb=19.4, y0=17.4, y1=18.0, c=PALE, marks=False)]
    for e in (-1, 1):
        for q in (-8.4, -5.1, 5.1, 8.4):
            g += [dict(t='box', a=e * 3.3, b=q, la=1.5, lb=1.5, y0=0, y1=1.7, c=PALE, marks=False), dict(t='turned', a=e * 3.3, b=q, n=10, c='#fffaf0', flutes=9, p=[[0.68, 1.7], [0.68, 1.95, 1], [0.52, 2.1], [0.44, 11.9]]), dict(t='capital', a=e * 3.3, b=q, r=0.44, y0=11.9, y1=13.4, n=8, c=PALE)]
    C.mark(f'Arch of the forum, {side}', ring(70, 90 * x), 90, g, 18, c=PALE, on='low')
# the Senate house (burnt in 465, its later form not known): a porch of four porphyry columns to the south, the bronze Athena some 9 m high to the left of it
SX, SY = ring(88, 0)
sen = [dict(t='box', a=-3, la=28, lb=27, y0=0.9, y1=14, c=STONE, roof='gable', rise=5.4, rc=TILE, over=0.5, win=dict(w=1.6, h=3.4, step=5.4, y=8.4)), dict(t='box', a=0, la=36, lb=29, y0=0, y1=0.9, c=PALE), dict(t='box', a=14.6, la=8, lb=20, y0=12.0, y1=13.0, c=PALE, roof='gable', rise=3.4, rc=TILE, over=0.4)]
for q in (-8.4, -2.8, 2.8, 8.4):
    sen += [dict(t='box', a=17, b=q, la=2, lb=2, y0=0.9, y1=1.3, c=PALE, marks=False), dict(t='turned', a=17, b=q, n=12, c=PORPHYRY, p=[[0.9, 1.3], [0.9, 1.6, 1], [0.72, 1.8], [0.62, 10.6]]), dict(t='capital', a=17, b=q, r=0.62, y0=10.6, y1=12.0, n=10, c=PALE)]
C.mark('Senate house on the forum', (SX, SY), 180, sen, 22, c=STONE, on='low')
C.mark('Athena in bronze', (FX - 21, FY + 58), 180, [dict(t='box', la=4.2, lb=4.2, y0=0, y1=0.6, c=PALE, marks=False), dict(t='box', la=3, lb=3, y0=0.6, y1=3, c=PALE, marks=False), dict(t='box', la=3.6, lb=3.6, y0=3, y1=3.4, c=PALE, marks=False), dict(t='model', m='athena', y0=3.4, k=4.6, c=BRONZE)], 12.5, c=PALE, on='low')

# ---- the sea walls
land = C.frame.difference(C.sea.buffer(1))
main_land = max(polys(land.intersection(box(-900, -1200, 900, 1000))), key=lambda p: p.area)
line = C.sea.buffer(26, join_style=2).boundary.simplify(14).intersection(main_land.buffer(-6)).intersection(box(-760, -900, 640, -60))
C.wall_line('Sea wall', line, 11, 5, dict(every=62, size=11, h=15.5), 'big', seg=250, c=STONE)

# ---- the quarters
inside = main_land.difference(C.sea.buffer(40))
ext = inside.intersection(Polygon([(-690, -600), (-300, -620), (-150, -560), (200, -420), (330, -160), (330, 60), (240, 260), (40, 380), (-420, 400), (-690, 300), (-690, -500)]))
C.street([C.m(28.97560, 41.00915), C.m(28.97600, 41.01130), C.m(28.97500, 41.01330)], 'street', 6)
C.street([C.m(28.97370, 41.00850), C.m(28.97330, 41.00600), C.m(28.97250, 41.00350)], 'street', 6)
C.street([C.m(28.97215, 41.00930), C.m(28.97160, 41.01150), C.m(28.97080, 41.01350)], 'street', 6)
C.quarters(ext, 3000, w=4.0, tilt=8, dead_ends=0.15)
C.add(ext, kind='extent')
C.block(way.buffer(34), floors_min=2, floors_max=4, shops=True)
C.block(ext, floors_min=1, floors_max=3, shops=False)
C.garden(rect(*C.m(28.97905, 41.00480), 120, 60, 38), 'palace garden')
for a in range(3):
    C.tree(HS[0] - 78 + a * 9, HS[1] + 62 + a * 5, 'cypress', 17)
C.tree(MX - 150, MY + 36, 'cypress', 19)
C.tree(MX - 143, MY + 40, 'cypress', 16)
C.tree(MX - 118, MY - 26, 'plane', 15)
C.lot_scale = [1.5, 1.15]
C.trees = dict(cypress=5, broadleaf=4, plane=1)
C.ships = [dict(model='dromon', at=C.ll(p), bearing=b) for p, b in (((330, -640), 215), ((560, -330), 30), ((-240, -860), 262), ((640, 420), 340), ((130, 900), 300))]
p = way.interpolate(88)
C.view((p.x, p.y), None, bearing=round(BR, 1) % 360, zoom=19.35, pitch=78.5, name='hero')
C.eye((FX - 54, FY - 35), 17, 58, pitch=80, fov=67, name='constantine')   # in Constantine's forum: the column, the Senate house to the left, the way to Hagia Sophia behind it
C.view((60, -90), None, bearing=60, zoom=16.4, pitch=60)
C.sign('constantinople-hagia-sophia', 'Hagia Sophia', HS, 123, [p for p in hs if p['t'] not in ('arcade',) and abs(p.get('b', 0)) < 40], 80, 537, None, c=STONE)
C.stands = (548, 1204)
C.write()
