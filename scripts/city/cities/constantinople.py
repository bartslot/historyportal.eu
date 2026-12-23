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

# ---- the Augustaion, Justinian's column with the rider, the Milion
horse = [dict(t='box', y0=1.5, y1=3.3, la=3.4, lb=1.5), dict(t='box', a=2, y0=2.8, y1=5, la=0.9, lb=0.8), dict(t='box', a=2.6, y0=4.4, y1=5.2, la=1.3, lb=0.7)]
horse += [dict(t='box', a=a, b=b, y0=0, y1=1.6, la=0.5, lb=0.45) for a in (-1.4, 1.4) for b in (-0.5, 0.5)] + [dict(t='box', a=-1.9, y0=1, y1=3, la=0.4, lb=0.4)]
horse += [dict(t='box', a=-0.2, y0=3.2, y1=5.6, la=1, lb=1.3), dict(t='box', a=-0.2, b=0.95, y0=1.9, y1=3.6, la=0.7, lb=0.4), dict(t='box', a=-0.2, b=-0.95, y0=1.9, y1=3.6, la=0.7, lb=0.4),
          dict(t='cyl', a=-0.2, r=0.45, n=7, y0=5.6, y1=6.5), dict(t='cone', a=-0.2, r=0.7, y0=6.4, h=1.3, n=7), dict(t='box', a=0.5, b=1, y0=5, y1=5.5, la=1.6, lb=0.45), dict(t='box', a=1.2, b=1, y0=5.4, y1=6.8, la=0.4, lb=0.4)]   # the raised right hand, the plumed helmet
col = [dict(t='box', la=16 - 1.7 * k, lb=16 - 1.7 * k, y0=0.6 * k, y1=0.6 * k + 0.6) for k in range(5)]   # seven steps in the sources, five drawn
col += [dict(t='box', la=7, lb=7, y0=3, y1=8.5), dict(t='box', la=7.8, lb=7.8, y0=8.5, y1=9.2), dict(t='cyl', r=2.9, n=10, y0=9.2, y1=10), dict(t='cyl', r=2.3, r1=2.0, n=10, y0=10, y1=33), dict(t='box', la=6, lb=6, y0=33, y1=35.5)]
from common import shifted
jx, jy = C.m(28.97868, 41.00798)
C.mark("Justinian's column", (jx, jy), 105, col + [dict(p, c='#c9a36b') for p in shifted([dict(p, **{k: v * 1.25 for k, v in p.items() if k in ('a', 'b', 'la', 'lb', 'y0', 'y1', 'r', 'h')}) for p in horse], y=35.5)], 42, c=PALE, on='low')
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
        k += 1
    d -= seg + gap
forum = circle(FX, FY, 66)
C.square(forum, 'Forum of Constantine')
C.mark('Column of Constantine', (FX, FY), 0, [dict(t='box', la=9, lb=9, y0=0, y1=2.4), dict(t='box', la=6, lb=6, y0=0, y1=7, c=PALE), dict(t='cyl', r=1.9, r1=1.7, n=10, y0=7, y1=33, c='#d99b86'), dict(t='box', la=4.4, lb=4.4, y0=33, y1=35, c=PALE), dict(t='cyl', r=0.9, n=6, y0=35, y1=40, c='#c9a36b')], 40, c=PALE, on='low')
for h, (a0, a1) in enumerate(((8, 82), (98, 172), (188, 262), (278, 352))):
    pts = [(FX + 70 * math.sin(math.radians(a0 + (a1 - a0) * i / 7)), FY + 70 * math.cos(math.radians(a0 + (a1 - a0) * i / 7))) for i in range(8)]
    parts = [dict(t='arcade', a0=round(p[1] - FY, 2), b0=round(p[0] - FX, 2), a1=round(q[1] - FY, 2), b1=round(q[0] - FX, 2), y0=0, y1=9, bays=3, d=4, oh=6.4) for p, q in zip(pts, pts[1:])]
    C.mark(f'Forum portico {h + 1}', (FX, FY), 0, parts, 9, c=PALE, on='low', outline=LineString(pts).buffer(2.6, cap_style=2))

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
C.view((60, -90), None, bearing=60, zoom=16.4, pitch=60)
C.sign('constantinople-hagia-sophia', 'Hagia Sophia', HS, 123, [p for p in hs if p['t'] not in ('arcade',) and abs(p.get('b', 0)) < 40], 80, 537, None, c=STONE)
C.stands = (548, 1204)
C.write()
