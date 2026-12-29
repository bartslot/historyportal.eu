"""New Hormuz about 1500, the island city of Jarun, before the Portuguese came in 1507.

The town lay on the flat northern point of the island, on the sheltered side, with its back to bare hills of salt and red
earth. Barbosa, Ma Huan's companions and later travellers describe tall houses of stone and white plaster, wind towers, mats
hung over the streets, the kings' palace by the shore and the great mosque with a minaret; there was no spring, so rain was
kept in domed cisterns and water came by boat. Of all this only cisterns and the stump of a minaret are left, so the plan is by
rule (sources: Encyclopaedia Iranica, "Hormuz ii"). The Portuguese fort (1507/1515) is not there yet. Marco Polo's Hormuz of
1272 was the older town on the mainland near Minab, not this one."""
import math
import random

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import nearest_points, unary_union

from common import City, circle, court_palace, minaret, polys, rect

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
for k, (a, b) in enumerate(((118, -20), (196, 40), (236, -120), (300, 60), (210, 170), (150, -190), (330, -60))):
    C.mark(f'Cistern {k + 1}', d(a, b), V, [dict(t='cyl', r=8, n=14, y0=0, y1=2.4, c=CORAL), dict(t='dome', r=7.8, y0=2.4, h=5.4, n=14, m=5, ribs=7, c=PALE), dict(t='box', a=9, la=8, lb=4, y0=0, y1=3.4, c=CORAL, win=dict(w=1.6, h=2.4, step=9, y=0.1, shape='pointed'))], 8, c=PALE, on='low')

# timber piers from the beach, where goods and people came ashore: one at the end of the main street, with a head across it, one
# before the custom house and one before the palace (their number, place and form are ours: no plan or remains of them are known)
PIER, PLANK, POST, piers = '#b08a60', '#dcc09a', '#7d5d42', {}
def pier(name, b, reach, w, head=0):
    out = LineString([d(60, b), d(-90, b)])
    a0 = 60 - Point(*d(60, b)).distance(out.intersection(C.sea))   # the water's edge there
    top, L = 1.7, reach + 7
    deck = lambda a0, b0, a1, b1, w, n: dict(t='bridge', a0=a0, b0=b0, a1=a1, b1=b1, w=w, y=top, low=top - 0.05, flat=True, spans=n, pier=0.5, foot=3, parapet=0.14, thick=0.35, shape='beam', piles=3 if w < 7 else 4, c=PIER, road=PLANK, planks=0.7)
    parts = [deck(-L / 2, 0, L / 2, 0, w, max(4, round(L / 5)))]
    if head:
        parts.append(deck(L / 2 + 2.6, -head / 2, L / 2 + 2.6, head / 2, 5.2, 4))
    parts += [dict(t='box', a=-L / 2 - 0.5 - k * 0.9, la=0.9, lb=w - 0.6, y0=0, y1=round(top - 0.4 * (k + 1), 2), c=PLANK) for k in range(3)]   # steps up from the sand
    parts += [dict(t='box', a=round(-L / 2 + 9 + k * 9, 1), b=s * (w / 2 + 0.1), la=0.42, lb=0.42, y0=0, y1=2.9, c=POST) for k in range(int((L - 10) / 9) + 1) for s in (-1, 1)]   # posts to tie up to
    mid = a0 + 7 - L / 2
    piers[name] = (a0, mid)
    C.mark(name, d(mid, b), (IN + 180) % 360, parts, 3, c=PIER, on='low')
pier('The long pier', -3, 38, 7, head=20)
pier('The customs pier', 40, 26, 5.4)
pier('The palace pier', -92, 30, 6)

town = Polygon([d(16, -330), d(16, 300), d(300, 270), d(430, 60), d(420, -220), d(250, -340)]).intersection(isl.buffer(-15))
C.street([d(20, -330), d(20, -110)], 'street', 9)
C.street([d(14, -104), d(14, 300)], 'street', 9)
C.street([d(12, -2), d(130, 4), d(250, -10), d(420, -40)], 'main', 7)
C.street([d(118, -330), d(124, -90), d(108, 10), d(170, 120), d(190, 290)], 'street', 5)
# the market on the beach, where the goods come ashore: trodden sand with linen shades over the merchants (the shades are Barbosa's, of 1518; the place is a guess)
C.square(unary_union([circle(*d(q, b), r) for q, b, r in ((15, -64, 7), (17, -52, 9.5), (18, -38, 11), (18, -22, 12), (17, -8, 9))]).difference(C.sea.buffer(5)), 'Beach market')
C.quarters(town, 2300, w=3.2, tilt=10, dead_ends=0.35)
C.add(town, kind='extent')
C.block(LineString([d(12, -330), d(12, 300)]).buffer(44), floors_min=2, floors_max=3, shops=True)
C.block(town, floors_min=1, floors_max=3, shops=False)
# (no palms: in 1507 the island had no green tree and no fresh water)
C.lot_scale = [1.15, 1.05, 0.4]
C.trees = {}
# The fleet. One hull (dhow) and one rowing boat are the models we have for this sea, so each lies here in its own size, beam
# and rig: [length, beam, height] times the model's; at a pier or at anchor the sails are furled on the yard, a small one is up to dry,
# or the cloth is ashore; only those under way have both set.
C.loose_shade = [0.7, 2.2]
BIG, TRADER, COASTER, SMALL, SAMBUK = [1.3, 1.25, 1.12], [1.08, 1.0, 1.0], [0.82, 0.95, 0.84], [0.6, 0.72, 0.62], [1.12, 0.78, 0.94]
def ship(at, bearing, size=TRADER, rig='set', model='dhow'):
    return dict(model=model, at=at, bearing=round(bearing % 360, 1), size=size, **({'rig': rig} if model == 'dhow' else {}))
sh = lambda a, b, r, *how: ship(C.ll(d(-a, b)), V + r, *how)
out = (IN + 180) % 360
tied = lambda name, b, off, a, r, *how: ship(C.ll(d(piers[name][0] - a, b + off)), out + r, *how)
ROW = lambda k: ([1, 1, 1], None, 'river-boat') if k == 0 else ([1.45, 1.2, 1.15], None, 'river-boat') if k == 1 else ([0.75, 0.85, 0.85], None, 'river-boat')
C.ships = [tied('The long pier', -3, 9.6, 24, 0, BIG, 'furled'), tied('The long pier', -3, -8.4, 22, 180, COASTER, 'set'), tied('The palace pier', -92, 8.6, 18, 180, TRADER, 'furled'), tied('The palace pier', -92, -6, 14, 0, *ROW(1)),
           tied('The customs pier', 40, 5.6, 12, 0, *ROW(0)), tied('The customs pier', 40, -5.6, 18, 180, *ROW(1)), tied('The customs pier', 40, 5.6, 22, 180, SMALL, 'bare')]   # lying at the piers
C.ships += [sh(26, -40, 70, TRADER, 'set'), sh(34, 12, 60, COASTER, 'set'), sh(30, 60, 75, SAMBUK, 'set'), sh(80, 80, 200, BIG, 'set'), sh(120, -90, 150, TRADER, 'furled'), sh(150, 30, 10, SAMBUK, 'set'),
            sh(210, 120, 240, COASTER, 'one'), sh(260, -60, 330, BIG, 'furled'), sh(380, 40, 80, TRADER, 'set'), sh(520, -160, 190, COASTER, 'set')]
# Varthema (about 1504) counted three hundred ships of all kinds here: the road before the beach lies full, the small ones in, the big ones out
C.ships += [sh(a, b, r, *HOW_) for a, b, r, HOW_ in ((52, -62, 95, (SMALL, 'furled')), (62, -14, 80, (SAMBUK, 'furled')), (58, 92, 70, (COASTER, 'set')), (74, 38, 255, (TRADER, 'furled')), (96, 4, 60, (COASTER, 'set')), (100, 118, 85, (TRADER, 'set')),
            (118, 58, 100, (SAMBUK, 'furled')), (132, 96, 75, (BIG, 'furled')), (142, 150, 250, (COASTER, 'set')), (160, 78, 65, (TRADER, 'set')), (168, 190, 90, (SAMBUK, 'furled')), (186, 130, 110, (BIG, 'set')), (66, 150, 80, (SMALL, 'set')), (84, 196, 70, (TRADER, 'furled')), (110, 240, 95, (SAMBUK, 'set')), (205, 230, 60, (TRADER, 'furled')))]
C.ships += [sh(a, b, r, *ROW(k % 3)) for k, (a, b, r) in enumerate(((14, 16, 60), (20, 78, 100), (12, 110, 85), (24, 132, 40), (44, -28, 20)))]
ex, ey = C.m(56.45765, 27.09240)                       # and a fleet in the strait beyond the town, as the town view sees it
HOW = [(SAMBUK, 'set'), (SMALL, 'set'), (BIG, 'set'), (TRADER, 'furled'), (COASTER, 'set')]
for k, (f, r, b) in enumerate(((300, 170, 300), (360, 150, 70), (380, 235, 285), (450, 190, 95), (470, 290, 310), (560, 215, 60), (600, 330, 290), (700, 260, 80), (760, 120, 300))):
    q = Point(ex + math.sin(math.radians(326)) * f + math.cos(math.radians(326)) * r, ey + math.cos(math.radians(326)) * f - math.sin(math.radians(326)) * r)
    if C.sea.buffer(-14).contains(q) and all(math.dist((q.x, q.y), C.m(*s['at'])) > 34 for s in C.ships):
        C.ships.append(ship(C.ll((q.x, q.y)), b, *HOW[k % 5]))
C.ships.append(ship((56.45798, 27.09338), 25, SMALL, 'set'))
# the big ships lie off the shore; rowing boats bring the goods through the shallows to the beach by the custom house
C.ships += [ship(a, b, *ROW(k % 3)) for k, (a, b) in enumerate((((56.45764, 27.09369), 318), ((56.4577, 27.093905), 262), ((56.457668, 27.09405), 236), ((56.457245, 27.094425), 212), ((56.4578, 27.09396), 80), ((56.4574, 27.09429), 30)))]
# and some lie drawn up on the sand, as in the picture
C.ships += [dict(ship(C.ll(d(a, b)), V + r, *ROW(k)), dry=True) for k, (a, b, r) in enumerate(((18, -65, 118), (33, -62, 98)))]
print('ships', len(C.ships))
# the goods of the ships put down on the sand: bales, jars and baskets under the eyes of their owners (what the town lived by; where each pile lay is a guess)
dice = random.Random(1507)
C.cargo([Point(*d(dice.uniform(2, 24), dice.uniform(-104, 96))) for _ in range(400)], C.sea, 36, clear=d(7, -84))
C.eye(d(7, -84), 14, V + side * 10, pitch=78.5, fov=54, name='hero')   # over the beach: ships and piers on one side, the houses with their wind towers and the minaret on the other
C.eye(d(-62, 14), 15, IN + 14, pitch=79, fov=52, name='pier')   # as from a masthead at the end of the long pier: ships on both sides, the beach, the custom house, the main street and the minaret
C.eye(C.m(56.45765, 27.09240), 19, 326, pitch=79, fov=52, name='town')   # over a lane between wind towers, past the minaret to the strait
C.view(d(16, 0), None, bearing=(IN + side * 48) % 360, zoom=18.8, pitch=78, name='harbour')
C.view(d(120, 0), None, bearing=IN, zoom=16.4, pitch=62)
C.sign('hormuz-minaret', 'The island city of Hormuz', d(128, 66), QB, mo, 70, 1300, 1622, c=PALE, tall=1.2, note='The form of the mosque is a guess; travellers describe its tall minaret.')
C.stands = (1350, 1507)
C.write()
