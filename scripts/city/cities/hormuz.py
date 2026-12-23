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
C.source = dict(basis='descriptions', certain='the island, the site of the town, the harbour side', invented='streets, houses, form of palace and mosque, place and form of the landing')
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

BRICKS, BAND = '#e3b08a', '#8cc3c6'
# the palace: courts behind one long low wall with nine towers and a single gate
wp = dict(w=1.2, h=2.2, step=5.2, y=7.4, shape='pointed', frame=WHITE)
pal = court_palace(112, 64, 14, 1, 2, 9, WHITE, 'step', wp) + [dict(t='iwan', b=33.5, la=20, lb=6, y0=0, y1=18, w=8, h=12.5, face=[0], frame=CORAL, fw=0.8, merlon='step')]
pal += [dict(t='box', a=a, b=b, la=8.5, lb=8.5, y0=0, y1=17.5, c=WHITE, merlon='step', win=dict(w=0.9, h=1.6, step=5, y=13, shape='rect')) for a, b in ((-56, 32), (-20, 32), (20, 32), (56, 32), (-56, -32), (-20, -32), (20, -32), (56, -32), (56, 0))]
C.mark("The kings' palace", d(78, -86), V, pal, 19, c=WHITE, on='low')
QB = 215.0
# the mosque: flat terraces on pointed arcades, a tall gate, and the brick minaret with its two galleries and tile band
mo = court_palace(66, 56, 9, 1, 1, 13, PALE, 'step', dict(w=2.6, h=4.6, step=4.6, y=0.8, shape='pointed', frame=WHITE)) + [dict(t='iwan', a=-31, la=8, lb=16, y0=0, y1=14, w=7, h=10.5, face=[3], frame=CORAL, fw=0.9, merlon='step', c=WHITE)]
mo += [dict(t='box', a=-27, b=23, la=10, lb=10, y0=0, y1=10, c=WHITE)]
for y0, y1, r0, r1, c in ((10, 19, 3.9, 3.5, BRICKS), (19, 22, 3.5, 3.4, BAND), (22, 28, 3.4, 3.1, BRICKS), (28, 29.2, 4.5, 4.5, PALE), (29.2, 39, 2.9, 2.6, BRICKS), (39, 40.1, 3.8, 3.8, PALE), (40.1, 44.5, 2.0, 1.8, BRICKS)):
    mo.append(dict(t='cyl', a=-27, b=23, r=r0, r1=r1, n=14, y0=y0, y1=y1, c=c))
mo += [dict(t='dome', a=-27, b=23, r=2.2, y0=44.5, h=2.8, n=12, m=4, c=WHITE, finial=1.2)]
C.mark('The great mosque', d(128, 66), QB, mo, 49, c=PALE, on='low')
C.mark('Custom house', d(46, 34), V, [dict(t='arcade', a0=-26, b0=-7, a1=26, b1=-7, y0=0, y1=6, bays=9, d=2, shape='pointed'), dict(t='arcade', a0=-26, b0=7, a1=26, b1=7, y0=0, y1=6, bays=9, d=2, shape='pointed'), dict(t='box', la=54, lb=16, y0=6, y1=11, c=WHITE, merlon='step', win=dict(w=1.2, h=2.4, step=4, y=7, shape='pointed'))] + badgir(12, 0, 11, 7), 18, c=WHITE, on='low')
# one long stone landing on the beach: Iranica records traces of a long wharf on the island; its date, place and form here are ours
landing = [dict(t='box', a=-3.75, la=42.5, lb=6, y0=0, y1=1.7, c=CORAL), dict(t='box', a=22, la=9, lb=13, y0=0, y1=1.7, c=CORAL), dict(t='stairs', a=8, b=4.1, la=7, lb=2.2, y0=0, y1=1.7, n=6, c=CORAL)]
landing += [dict(t='cyl', a=a, b=b, r=0.28, r1=0.24, n=7, y0=1.7, y1=2.7, c=WOOD) for a, b in ((-8, -2.5), (4, -2.5), (-2, 2.5), (18.6, -5.8), (25.6, -5.8), (18.6, 5.8), (25.6, 5.8))]
C.mark('Stone landing', C.m(56.4576023, 27.0942327), (IN + 180) % 360, landing, 2.7, c=CORAL, on='low')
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
# (no palms: in 1507 the island had no green tree and no fresh water)
C.lot_scale = [1.15, 1.05, 0.4]
C.trees = {}
sh = lambda a, b, r: dict(model='dhow', at=C.ll(d(-a, b)), bearing=round((V + r) % 360, 1))
C.ships = [sh(26, -40, 70), sh(34, 12, 60), sh(30, 60, 75), sh(80, 80, 200), sh(120, -90, 150), sh(150, 30, 10), sh(210, 120, 240), sh(260, -60, 330), sh(380, 40, 80), sh(520, -160, 190)]
ex, ey = C.m(56.45765, 27.09240)                       # and a fleet in the strait beyond the town, as the town view sees it
for f, r, b in ((300, 170, 300), (360, 150, 70), (380, 235, 285), (450, 190, 95), (470, 290, 310), (560, 215, 60), (600, 330, 290), (700, 260, 80), (760, 120, 300)):
    q = Point(ex + math.sin(math.radians(326)) * f + math.cos(math.radians(326)) * r, ey + math.cos(math.radians(326)) * f - math.sin(math.radians(326)) * r)
    if C.sea.buffer(-14).contains(q) and all(math.dist((q.x, q.y), C.m(*s['at'])) > 34 for s in C.ships):
        C.ships.append(dict(model='dhow', at=C.ll((q.x, q.y)), bearing=b))
C.ships.append(dict(model='dhow', at=(56.45798, 27.09338), bearing=25))
# the big ships lie off the shore; rowing boats bring the goods through the shallows to the beach by the custom house
C.ships += [dict(model='river-boat', at=a, bearing=b) for a, b in (((56.45764, 27.09369), 318), ((56.4577, 27.093905), 262), ((56.457668, 27.09405), 236), ((56.457245, 27.094425), 212), ((56.457679, 27.0942167), 233), ((56.4574, 27.09429), 30))]
print('ships', len(C.ships))
C.eye(C.m(56.4583, 27.0946), 32, 229, pitch=74, fov=46, name='hero')   # from over the anchorage: ships, boats, landing, beach and custom house, with the minaret behind; the middle holds them all, so a phone shows them too
C.eye(C.m(56.45765, 27.09240), 30, 326, pitch=76, fov=46, name='town')   # over a lane, past the minaret to the palace and the strait
C.view(d(16, 0), None, bearing=(IN + side * 48) % 360, zoom=18.8, pitch=78, name='harbour')
C.view(d(120, 0), None, bearing=IN, zoom=16.4, pitch=62)
C.sign('hormuz-minaret', 'The island city of Hormuz', d(128, 66), QB, mo, 70, 1300, 1622, c=PALE, tall=1.2, note='The form of the mosque is a guess; travellers describe its tall minaret.')
C.stands = (1350, 1507)
C.write()
