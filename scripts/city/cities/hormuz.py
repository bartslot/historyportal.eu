"""New Hormuz about 1500, the island city of Jarun, before the Portuguese came in 1507.

The town lay on the flat northern point of the island, on the sheltered side, with its back to bare hills of salt and red
earth. Barbosa, Ma Huan's companions and later travellers describe tall houses of stone and white plaster, wind towers, mats
hung over the streets, the kings' palace by the shore and the great mosque with a minaret; there was no spring, so rain was
kept in domed cisterns and water came by boat. Of all this only cisterns and the stump of a minaret are left, so the plan is by
rule (sources: Encyclopaedia Iranica, "Hormuz ii"). The Portuguese fort (1507/1515) is not there yet. Marco Polo's Hormuz of
1272 was the older town on the mainland near Minab, not this one."""
import math

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import nearest_points, unary_union

from common import City, court_palace, minaret, polys, rect

C = City('hormuz', 'Hormuz', 1500, (56.4600, 27.0940), pad=(0.030, 0.0265), seed=71)
C.terrain = dict(smooth_m=40)
C.credits = 'Plan by rule after Encyclopaedia Iranica and travellers (Barbosa and others). Coast © OpenStreetMap contributors, Overture Maps. Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='descriptions', certain='the island, the site of the town, the harbour side', invented='streets, houses, form of palace and mosque')
WHITE, PALE, CORAL, WOOD = '#fffaf1', '#fbf1dd', '#efdcbd', '#b98a5c'
C.sea = unary_union([p for p in polys(C.osm_water(subtypes=('ocean',))) if p.area > 90000]).buffer(0)
isl = max(polys(C.frame.difference(C.sea).buffer(-32).buffer(32).intersection(C.frame.difference(C.sea))), key=lambda p: p.area)   # without today's harbour moles
C.sea = C.frame.difference(isl)
shore = isl.exterior
S = nearest_points(shore, Point(*C.m(56.4640, 27.0985)))[0]             # the landing on the eastern, sheltered side
s0 = shore.project(S)
sm = isl.buffer(-30).buffer(30).exterior
p0, p1 = (shore.interpolate((s0 + q) % shore.length) for q in (-120, 120))
V = math.degrees(math.atan2(p1.x - p0.x, p1.y - p0.y)) % 360                # along the shore
IN = V + 90                                                               # inland
if not isl.contains(Point(S.x + 60 * math.sin(math.radians(IN)), S.y + 60 * math.cos(math.radians(IN)))):
    IN = V - 90
IN %= 360
d = lambda a, b: (S.x + math.sin(math.radians(IN)) * a + math.sin(math.radians(V)) * b, S.y + math.cos(math.radians(IN)) * a + math.cos(math.radians(V)) * b)
side = 1 if abs((IN - V) % 360 - 90) < 1 else -1
badgir = lambda a, b, y, h: [dict(t='box', a=a, b=b, la=4, lb=4, y0=y, y1=y + h, c=PALE, win=dict(w=0.6, h=h * 0.42, step=1.0, y=y + h * 0.5, shape='rect'), merlon=None)]

wp = dict(w=1.3, h=2.8, step=3.8, y=[4.2, 9.2], shape='pointed', frame=WHITE)
pal = court_palace(78, 62, 14, 2, 1, 12, WHITE, 'step', wp) + [dict(t='iwan', a=-39, la=6, lb=20, y0=0, y1=18, w=6, h=11, face=[3], frame=CORAL, fw=0.8, merlon='step')]
for a, b in ((-30, 25), (-30, -25), (6, 25), (32, -25), (32, 25)):
    pal += badgir(a, b, 14, 10)
C.mark("The kings' palace", d(76, -74), IN, pal, 24, c=WHITE, on='low')
QB = 215.0
mo = court_palace(66, 56, 9, 1, 1, 13, PALE, 'step', dict(w=1.4, h=3.2, step=4.6, y=2, shape='pointed', frame=WHITE)) + [dict(t='box', a=30, la=16, lb=18, y0=0, y1=13, c=WHITE), dict(t='dome', a=30, r=8.2, y0=13, h=9.5, n=16, m=6, shape='pointed', ribs=8, c=PALE, finial=2)]
mo += [dict(t='box', a=-28, b=24, la=8, lb=8, y0=0, y1=11, c=WHITE), dict(t='cyl', a=-28, b=24, r=3.6, r1=2.5, n=12, y0=11, y1=40, c=WHITE, win=None), dict(t='cyl', a=-28, b=24, r=3.7, n=12, y0=40, y1=41, c='#8fbcc4'), dict(t='cyl', a=-28, b=24, r=2.0, n=10, y0=41, y1=47, c=WHITE), dict(t='dome', a=-28, b=24, r=2.2, y0=47, h=3, n=10, m=4, ribs=5, c='#8fbcc4', finial=1.6)]
C.mark('The great mosque', d(128, 66), QB, mo, 51, c=PALE, on='low')
C.mark('Custom house', d(46, 34), V, [dict(t='arcade', a0=-26, b0=-7, a1=26, b1=-7, y0=0, y1=6, bays=9, d=2, shape='pointed'), dict(t='arcade', a0=-26, b0=7, a1=26, b1=7, y0=0, y1=6, bays=9, d=2, shape='pointed'), dict(t='box', la=54, lb=16, y0=6, y1=11, c=WHITE, merlon='step', win=dict(w=1.2, h=2.4, step=4, y=7, shape='pointed'))] + badgir(12, 0, 11, 7), 18, c=WHITE, on='low')
for k, (a, b) in enumerate(((118, -20), (196, 40), (236, -120), (300, 60), (210, 170), (150, -190), (330, -60))):
    C.mark(f'Cistern {k + 1}', d(a, b), V, [dict(t='cyl', r=8, n=14, y0=0, y1=2.4, c=CORAL), dict(t='dome', r=7.8, y0=2.4, h=5.4, n=14, m=5, ribs=7, c=PALE), dict(t='box', a=9, la=8, lb=4, y0=0, y1=3.4, c=CORAL, win=dict(w=1.6, h=2.4, step=9, y=0.1, shape='pointed'))], 8, c=PALE, on='low')

town = Polygon([d(16, -330), d(16, 300), d(300, 270), d(430, 60), d(420, -220), d(250, -340)]).intersection(isl.buffer(-15))
C.street([d(20, -330), d(20, -110)], 'street', 9)
C.street([d(14, -104), d(14, 300)], 'street', 9)
C.street([d(12, -2), d(130, 4), d(250, -10), d(420, -40)], 'main', 7)
C.street([d(118, -330), d(124, -90), d(108, 10), d(170, 120), d(190, 290)], 'street', 5)
C.quarters(town, 2300, w=3.2, tilt=10, dead_ends=0.35)
C.add(town, kind='extent')
C.block(LineString([d(12, -330), d(12, 300)]).buffer(44), floors_min=2, floors_max=3, shops=True)
C.block(town, floors_min=1, floors_max=3, shops=False)
for a, b in ((22, -20), (25, -27), (24, 92), (27, 100), (23, 190), (60, -118)):
    C.tree(*d(a, b), 'palm', 11)
C.lot_scale = [1.15, 1.05, 0.4]
C.trees = dict(palm=1)
sh = lambda a, b, r: dict(model='dhow', at=C.ll(d(-a, b)), bearing=round((V + r) % 360, 1))
C.ships = [sh(26, -40, 70), sh(34, 12, 60), sh(30, 60, 75), sh(62, -14, 20), sh(80, 80, 200), sh(120, -90, 150), sh(150, 30, 10), sh(210, 120, 240), sh(260, -60, 330), sh(380, 40, 80), sh(520, -160, 190)]
C.view(d(16, 0), None, bearing=(IN + side * 48) % 360, zoom=18.8, pitch=78, name='hero')
C.view(d(120, 0), None, bearing=IN, zoom=16.4, pitch=62)
C.sign('hormuz-minaret', 'The island city of Hormuz', d(128, 66), QB, mo, 70, 1300, 1622, c=PALE, tall=1.2, note='The form of the mosque is a guess; travellers describe its tall minaret.')
C.stands = (1350, 1507)
C.write()
