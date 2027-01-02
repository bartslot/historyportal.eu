"""Baghdad about 800: al-Mansur's Round City (begun 762), seen from the suburb before the Kufa Gate.

Nothing of it stands. Measures and order of the parts after the medieval descriptions as put together by Guy Le Strange,
Baghdad during the Abbasid Caliphate (1900): four gates on the diagonals, a moat, an outer and a main wall, a ring of houses,
an inner wall, and in the open middle the Golden Gate palace (its Green Dome with a horseman) with the mosque against it.
Diameter about 2.6 km. Its middle lies near today's 33.3475 N 44.335 E; the exact spot is not known.
Houses, lanes and the suburb are invented by rule."""
import math
import random

from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union

from common import City, circle, colonnade, rect

C = City('baghdad', 'Baghdad', 800, (44.335, 33.3475), pad=(0.034, 0.026), seed=23)
C.terrain = dict(level=True, keep=0.06, smooth_m=120, bank_m=2.6)
C.credits = 'Plan after Guy Le Strange, Baghdad during the Abbasid Caliphate (1900); houses and lanes invented. Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='written descriptions', certain='order of walls, gates, palace and mosque', invented='houses, lanes, the suburb, wall heights in part')
BRICK, PALE, DARK = '#efc9a0', '#f4e0b9', '#e4c08c'
R_OUT, R_MAIN, R_IN = 1290, 1225, 850
KUFA = 225                                            # the gate towards the south-west


def pol(r, brg):
    t = math.radians(brg)
    return r * math.sin(t), r * math.cos(t)


def arc(r, a, b, step=2.0):
    n = max(2, round(abs(b - a) / step))
    return [pol(r, a + (b - a) * k / n) for k in range(n + 1)]


def ring_part(r0, r1, a, b):
    return Polygon(arc(r1, a, b) + arc(r0, a, b)[::-1])


# (the mats on posts for the watch, on some of the towers, are a guess)
# the battlements were great and round (al-Ya'qubi; Le Strange: 'circular'), here on the side of the enemy, a walk behind them
def wall_arc(name, r, a, b, h, w, tower=None, merlon='round'):
    pts = arc(r, a, b)
    x, y = pol(r, (a + b) / 2)
    C.mark(name, (x, y), 0, [dict(t='wall', pts=[[round(q - y, 2), round(p - x, 2)] for p, q in pts], h=h, w=w, merlon=merlon, merlonSide=-1, **({'tower': tower} if tower else {}))], h, c=BRICK, on='low')


gates = {'Kufa Gate': 225, 'Basra Gate': 135, 'Khorasan Gate': 45, 'Sham Gate': 315}
half_at = lambda r, w: math.degrees(w / r)             # degrees each side of a gate the walls leave open: up to its flanks
for name, g in gates.items():
    for k in range(3):
        ends = lambda h: (g + h + (90 - 2 * h) * k / 3, g + h + (90 - 2 * h) * (k + 1) / 3)
        a, b = ends(half_at(R_OUT, 35.5))
        a2, b2 = ends(half_at(R_MAIN, 24.5))
        near = min(abs((a + b) / 2 - KUFA) % 360, 360 - abs((a + b) / 2 - KUFA) % 360) < 40
        wall_arc(f'Outer wall {name} {k + 1}', R_OUT, a, b, 13, 9, dict(every=46, joints=True, size=21, h=16.5, round=True, n=16, side=-1, shed=0.4), merlon='round' if near else 'round-far')
        wall_arc(f'Main wall {name} {k + 1}', R_MAIN, a2, b2, 21, 12, merlon='round' if near else 'round-far')
        wall_arc(f'Inner wall {name} {k + 1}', R_IN, g + 1.6 + (90 - 3.2) * k / 3, g + 1.6 + (90 - 3.2) * (k + 1) / 3, 9, 4, merlon=None)
    # the gate: an outer gatehouse and, behind a small court, the main one under its cupola
    x, y = pol(R_MAIN + 6, g)
    dome = '#ecd6ac'
    C.mark(name, (x, y), g, [
        dict(t='gateway', a=62, la=16, lb=46, y0=0, y1=17, w=10, h=13, frame=DARK, fw=1.3, merlon='round'),
        dict(t='box', a=62, b=-29, la=14, lb=14, y0=0, y1=15, merlon='round'), dict(t='box', a=62, b=29, la=14, lb=14, y0=0, y1=15, merlon='round'),
        dict(t='box', a=32, b=-20, la=46, lb=4, y0=0, y1=11), dict(t='box', a=32, b=20, la=46, lb=4, y0=0, y1=11),
        dict(t='gateway', la=30, lb=54, y0=0, y1=24, w=11, h=16.5, frame=DARK, fw=1.4, merlon='round'),
        dict(t='box', a=0, b=0, la=24, lb=26, y0=24, y1=27, merlon='step'),
        dict(t='cyl', r=10, n=16, y0=27, y1=31, win=dict(w=1.5, h=2.6, step=7, y=27.8, shape='pointed'), c=PALE),
        dict(t='dome', r=10.3, y0=31, h=11, n=16, m=6, shape='pointed', ribs=8, c=dome, finial=3),
    ], 45, c=BRICK, on='low')
# the palace, the mosque and the guards' halls in the open middle
b = 30
half_p = 100
# The medieval writers give the green dome (48 m to its top), the domed room of 30 feet square and before it an arched hall 30 feet wide and 45 high (Le Strange 1900). Four such halls in a
# cross round the room, as K. Creswell read it after the governor's house at Merv; the courts, their arcades and the half towers are guesses after the palaces of the time (Ukhaidir)
wn = dict(w=1.6, h=3, step=9, y=6, shape='pointed')
GREEN, GLAZE = '#5fa57a', '#7fb8a4'
parts = [dict(t='box', b=s * 92, la=200, lb=16, y0=0, y1=13, merlon='step', win=wn) for s in (-1, 1)] + [dict(t='box', a=s * 92, la=16, lb=168, y0=0, y1=13, merlon='step', win=wn) for s in (-1, 1)]
for s in (-1, 1):                                       # an arcade along every side of the court, half towers along the outside
    parts += [dict(t='arcade', a0=-83, b0=s * 82, a1=83, b1=s * 82, y0=0, y1=9.6, bays=26, d=3, oh=6.8, shape='pointed', c=PALE), dict(t='arcade', a0=s * 82, b0=-80, a1=s * 82, b1=80, y0=0, y1=9.6, bays=25, d=3, oh=6.8, shape='pointed', c=PALE)]
    for k in range(-4, 5):
        parts += [dict(t='cyl', a=k * 24.6, b=s * 100, r=2.6, n=10, y0=0, y1=14.4, merlon='step')] + ([dict(t='cyl', a=s * 100, b=k * 24.6, r=2.6, n=10, y0=0, y1=14.4, merlon='step')] if k or s < 0 else [])
parts += [dict(t='iwan', a=94, la=20, lb=34, y0=0, y1=22, w=14, h=17, face=[1, 3], frame=GLAZE, fw=1.4, merlon='step')] + [dict(t='cyl', a=104, b=q * 17, r=3.2, n=12, y0=0, y1=24, merlon='step') for q in (-1, 1)]
ring, parts = parts, []                                 # the court's outer range is a mark of its own, so that its garden can lie inside it
parts += [dict(t='box', la=70, lb=70, y0=0, y1=1.6, c=PALE), dict(t='box', la=52, lb=52, y0=1.6, y1=14, merlon='step', win=dict(w=1.5, h=3, step=6, y=[3.4, 9], shape='pointed'), pilasters=dict(step=8.4, w=1.4, d=0.5))]
for g in range(4):                                      # the four halls
    ca, cb_ = round(math.cos(g * math.pi / 2)), round(math.sin(g * math.pi / 2))
    parts += [dict(t='iwan', a=ca * 26, b=cb_ * 26, turn=g * 90, la=12, lb=19, y0=1.6, y1=21, w=9.2, h=14, face=[1], frame=GLAZE, fw=1.3, merlon='step', c=PALE)]
    parts += [dict(t='stairs', a=ca * 37.4, b=0, la=-ca * 4.8, lb=14, y0=0, y1=1.6, n=6, c=PALE)] if ca else []
parts += [dict(t='box', la=36, lb=36, y0=14, y1=25, c=PALE, merlon='step', win=dict(w=1.8, h=4, step=6, y=17.6, shape='pointed')), dict(t='cyl', r=16.4, n=20, y0=25, y1=30.4, c=PALE, win=dict(w=1.6, h=3, step=9, y=26, shape='pointed')),
          dict(t='cyl', r=17, n=20, y0=30.4, y1=31, c=GLAZE), dict(t='dome', r=16.8, y0=31, h=15, n=20, m=7, ribs=20, c=GREEN),
          # the horseman on top, with his lance: the tale has him turn by himself, so he stands sideways to the road from the Kufa Gate, where one sees what he is
          dict(t='cyl', r=1.5, n=10, y0=45.6, y1=46.6, c=GREEN), dict(t='model', m='horse', a=0, b=0, y0=46.6, k=2.6, turn=90, c='#8a6a45'), dict(t='model', m='rider', a=0, b=-0.32, y0=50.43, k=2.6, turn=90, c='#8a6a45'),
          dict(t='rope', a0=-0.8, b0=-0.6, y0=50.2, a1=-0.8, b1=1.7, y1=56.5, cls='eave')]
C.mark('Golden Gate palace', (0, 0), 45, parts, 52, c=BRICK, on='low')
pat = lambda a, b: tuple(pol(a, 45)[k] + pol(b, 135)[k] for k in (0, 1))
ring_g = rect(0, 0, 206, 206, 45).union(rect(*pat(104, 0), 10, 42, 45)).difference(rect(0, 0, 160, 160, 45)).difference(rect(*pat(-92, 60), 40, 0.8, 45))
C.mark('Palace court', (0, 0), 45, ring, 14, c=BRICK, on='low', outline=ring_g)
C.add(rect(0, 0, 162, 162, 45), kind='keep_out')
# the garden in the court: four beds between paved ways from hall to gate, a round-ended pool in each, date palms along the edges (that the palaces had gardens is told, this plan is a guess)
yard = rect(0, 0, 158, 158, 45)
for i in (-1, 1):
    for j in (-1, 1):
        bed = rect(*pat(i * 42, j * 42), 62, 62, 45).difference(rect(0, 0, 82, 82, 45))
        yard = yard.difference(bed)
        C.garden(bed, 'palace garden')
        C.mark(f'Garden pool {(i + 3) // 2 + (j + 1)}', pat(i * 57, j * 57), 45, [dict(t='box', la=15, lb=9, y0=0, y1=0.5, c=PALE, marks=False), dict(t='flat', la=13.6, lb=7.6, y=0.52, c='#8fc0c8')], 1, c=PALE, on='low')
        C.row([pat(i * 16, j * 70), pat(i * 70, j * 70), pat(i * 70, j * 16)], 13, 'palm', 10, 0.8)
C.square(yard.difference(rect(0, 0, 71, 71, 45)), 'Palace court')
mq = [dict(t='box', a=-46, la=9, lb=100, y0=0, y1=11, merlon='step'), dict(t='box', a=22, la=57, lb=100, y0=0, y1=11, merlon='step', win=dict(w=1.6, h=3.4, step=8, y=5, shape='pointed')),
      dict(t='box', a=-24, b=-46, la=36, lb=8, y0=0, y1=11), dict(t='box', a=-24, b=46, la=36, lb=8, y0=0, y1=11),
      dict(t='arcade', a0=-41, b0=-42, a1=-41, b1=42, y0=0, y1=10, bays=12, shape='pointed'), dict(t='arcade', a0=-7, b0=-42, a1=-7, b1=42, y0=0, y1=10, bays=12, shape='pointed')]
C.mark('Mosque of al-Mansur', pol(156, 225), 225, mq, 11, c=PALE, on='low')
for k, g in enumerate((90, 0, 270)):
    C.mark(f'Guards hall {k + 1}', pol(330, g), g, [dict(t='box', la=24, lb=120, y0=0, y1=9, merlon='step', win=dict(w=2.4, h=4.4, step=6, y=0.1, shape='pointed'))], 9, c=BRICK, on='low')

moat = Polygon(circle(0, 0, R_OUT + 70, 160).exterior, [circle(0, 0, R_OUT + 26, 160).exterior.coords])
C.river = moat
canal = LineString([pol(R_OUT + 40, 201), pol(1560, 203), pol(1700, 214), pol(1830, 226), pol(2100, 236), pol(2400, 238), pol(3600, 243)]).buffer(6.5)
C.river = unary_union([moat, canal])

# the way in: a street up to the gate, over the moat, and on to the middle
def way(d, turn=24):
    # out of the gate the road bends off to the west, so that the palace dome shows beside the gatehouse
    (x, y), t = pol(1352, 225), math.radians(225 + turn)
    return x + math.sin(t) * d, y + math.cos(t) * d


ax = [way(700, 17), way(480, 20), way(300), way(150), way(0)]
C.street(ax, 'main', 15)
C.street([pol(1332, 225), pol(1296, 225)], 'main', 10)
# before the bridge a market along the bank: from 773 the markets lay outside the walls, in al-Karkh to the south-west (Bosworth, Historic Cities of the Islamic World, p. 32); one right here is a guess
bank = Polygon([pol(1349, a) for a in (223.1, 224, 225, 226, 227)] + [pol(r, a) for r, a in ((1381, 227), (1391, 225.8), (1394, 224.6), (1388, 223.6), (1376, 223.1))])
C.square(bank.union(circle(*way(3), 13)), 'Market before the bridge')
C.street([pol(1206, 225), pol(860, 225)], 'main', 14)
C.street([pol(845, 225), pol(240, 225)], 'main', 14)
# piers with a cutwater on pointed arches, after the brick bridge at Harba (1228), later than our year: a guess
C.mark('Moat bridge', pol(R_OUT + 48, 225), 225, [dict(t='bridge', a0=-26, b0=0, a1=26, b1=0, w=11, y=3.3, spans=5, foot=3, parapet=1, low=1.7, spring=0.2, shape='pointed', cut=1, cuty=1.5, worn='#dcc39c')], 3, c=BRICK, outline=rect(*pol(R_OUT + 48, 225), 52, 11, 225), on='low')
sector = Polygon([pol(1346, a) for a in range(207, 244)] + [pol(1660, a) for a in range(243, 206, -3)])
ring = Polygon([pol(1204, a) for a in range(205, 246, 2)] + [pol(856, a) for a in range(245, 204, -2)])
C.street(arc(1194, 198, 252), 'street', 6)
C.street(arc(1030, 199, 251), 'street', 5)
C.street(arc(868, 198, 252), 'street', 6)
C.street(arc(1356, 204, 247), 'street', 6)
C.quarters(ring, 2600, w=3.4, tilt=5, dead_ends=0.35)
C.quarters(sector, 2600, w=4.2, tilt=14, dead_ends=0.3)
C.add(unary_union([sector, ring]), kind='extent')
C.block(LineString(ax).buffer(26), floors_min=1, floors_max=1, shops=True)
C.block(unary_union([sector, ring]), floors_min=1, floors_max=1, shops=False)
# the open middle: the road from the Khorasan Gate to the palace, kept clear of houses as the writers say
C.street([pol(840, 45), pol(168, 45)], 'main', 16)
C.square(rect(*pol(137, 45), 66, 176, 45), 'Before the palace')
# 'Beyond the space kept clear all round the palace and mosque' stood the palaces of the caliph's younger children and the public offices, as the
# treasury and the armoury (Le Strange, chapter 3, after al-Ya'qubi). How many, where and how they looked is a guess: courts behind plain walls, a hall on the court
CLEAR = 425
court = random.Random(12)
houses = []
for q, g0 in enumerate((45, 135, 225, 315)):
    for k, off in enumerate((11.5, 25, 38.5, 52, 65.5, 78.5)):
        g, rr = (g0 + off + court.uniform(-0.8, 0.8)) % 360, 505 + court.uniform(-14, 22)
        la, lb, h, c = court.uniform(74, 100), court.uniform(78, 98), court.choice((6, 7, 8)), court.choice((BRICK, PALE, '#f2d3a8', '#f6e3c2'))
        at = pol(rr, g)
        office = (q * 6 + k) % 4 == 2
        wn2 = dict(w=1.5, h=2.6, step=court.choice((7, 8.5)), y=3, shape='pointed')
        m = 'step' if (q + k) % 3 == 0 else None
        d = 11
        parts = [dict(t='box', b=s_ * (lb - d) / 2, la=la, lb=d, y0=0, y1=h, merlon=m, win=wn2) for s_ in (-1, 1)] + [dict(t='box', a=s_ * (la - d) / 2, la=d, lb=lb - 2 * d, y0=0, y1=h, merlon=m, win=wn2) for s_ in (-1, 1)]
        if office:                                      # a long hall across the court, a row of small domes over it
            parts += [dict(t='box', la=13, lb=lb - 2 * d, y0=0, y1=h + 1.5)] + [dict(t='dome', a=0, b=(u - 2) * (lb - 2 * d) / 5, r=5, y0=h + 1.5, h=4.2, n=10, m=4, shape='pointed', c='#ecd6ac') for u in range(5)]
        else:                                           # the hall of state on the side of the caliph's palace, its dome behind it
            parts += [dict(t='iwan', a=-(la - d) / 2 + 3, la=16, lb=19, y0=0, y1=h + 6, w=9, h=h + 2, face=[1], frame=DARK, fw=1, merlon='step')]
            if court.random() < 0.6:
                parts += [dict(t='cyl', a=-(la - d) / 2 + 3, r=6.6, n=12, y0=h + 6, y1=h + 8, c=PALE), dict(t='dome', a=-(la - d) / 2 + 3, r=6.8, y0=h + 8, h=6.5, n=12, m=4, shape='pointed', c=court.choice(('#ecd6ac', '#ecd6ac', '#8fb9a0')))]
        parts += [dict(t='iwan', a=(la - d) / 2 + 1.5, la=12, lb=15, y0=0, y1=h + 2.5, w=5, h=6.4, face=[1], frame=DARK, fw=0.8, merlon='step')]
        at2 = lambda a, b_: (at[0] + pol(a, g)[0] + pol(b_, g + 90)[0], at[1] + pol(a, g)[1] + pol(b_, g + 90)[1])
        outer = rect(*at, la, lb, g).union(rect(*at2((la - d) / 2 + 1.5, 0), 12, 15, g)) if not office else rect(*at, la, lb, g)
        line = outer if office else outer.difference(rect(*at, la - 2 * d - 1, lb - 2 * d - 1, g)).difference(rect(*at2(la * 0.2, lb / 2), 0.8, 2.4 * d, g))
        C.mark(f'{"Office of state" if office else "House of a prince"} {q * 6 + k + 1}', at, g, parts, h + 8, c=c, on='low', outline=line)
        houses.append(rect(*at, la + 16, lb + 12, g))
        if not office:
            C.garden(rect(*at2(6, 0), (la - 2 * d) * 0.36, (lb - 2 * d) * 0.5, g), 'court of a prince')   # (small beds: full ones held 870 trees, a fifth of a frame)
            for s_ in (-1, 1):
                C.row([at2(-la / 2 + d + 16, s_ * (lb / 2 - d - 6)), at2(la / 2 - d - 5, s_ * (lb / 2 - d - 6))], 17, 'palm', 9, 1.2)
houses = unary_union(houses)
# between them and the inner wall the households and servants: close rows of houses, the four great roads left open
axes = unary_union([LineString([pol(150, g), pol(R_IN, g)]).buffer(15) for g in (45, 135, 225, 315)])
served = Polygon(circle(0, 0, R_IN - 14, 120).exterior, [circle(0, 0, 590, 120).exterior.coords]).difference(axes).difference(houses)
for p in served.geoms if hasattr(served, 'geoms') else [served]:
    if p.area > 400:
        C.add(p, kind='quarter')
for a0, a1 in ((138, 222), (228, 312), (48, 132), (318, 402)):
    r = 604
    while r < R_IN - 24:                                # lanes round the court, and others across them
        C.add(LineString([pol(r + 2.2 * math.sin(k * 0.7 + r), a0 + (a1 - a0) * k / 40) for k in range(41)]), kind='road', quarter=True, width_m=court.choice((3.4, 4, 5)))
        r += court.uniform(29, 36)
    t = a0 + 4
    while t < a1 - 2:
        C.add(LineString([pol(594, t), pol(715, t + court.uniform(-0.9, 0.9)), pol(R_IN - 16, t + court.uniform(-0.9, 0.9))]), kind='road', quarter=True, width_m=court.choice((3, 4, 5)))
        t += court.uniform(5.5, 9)
for g in (135, 315):
    C.street([pol(840, g), pol(190, g)], 'main', 14)
for r in range(190, 460, 22):
    for s in (-1, 1):
        if (r // 22 + s) % 3:
            x, y = pol(r, 45)
            C.tree(x + s * 10 * math.cos(math.radians(45)), y - s * 10 * math.sin(math.radians(45)), 'palm', 11 + r % 3)
C.add(circle(0, 0, 592), kind='clear')
# the ring between the walls was built over all round: beyond the planned houses rows of them along lanes (far-roofs.js insulaRows), on the far side looser ones
near_ring = [ring_part(R_IN + 6, R_MAIN - 15, a, b) for a, b in ((143, 204.4), (245.6, 307))]
for q in near_ring:
    C.add(q, kind='quarter')
r_lane, wide = [], random.Random(8)
r = 885
while r < R_MAIN - 30:                                  # lanes along the walls, two houses deep between them
    r_lane.append(r)
    r += wide.uniform(29, 35)
for a, b in ((143, 204.4), (245.6, 307)):
    for r in r_lane:
        C.add(LineString([pol(r + 1.6 * math.sin(k * 0.9 + r), a + (b - a) * k / 40) for k in range(41)]), kind='road', quarter=True, width_m=3.6)
    t = a + 3
    while t < b - 1:                                    # and lanes across, not one behind the other all the way
        c = wide.uniform(-0.6, 0.6)
        C.add(LineString([pol(R_IN + 8, t), pol(1030, t + c), pol(R_MAIN - 17, t - c)]), kind='road', quarter=True, width_m=wide.choice((3, 4, 6)))
        t += wide.uniform(4.2, 6.4)
C.add(ring_part(R_IN + 8, R_MAIN - 18, 309, 501), kind='dense')
C.add(Polygon(circle(0, 0, R_OUT + 26, 120).exterior, [circle(0, 0, R_MAIN - 14, 120).exterior.coords]), kind='clear')
C.add(circle(0, 0, R_IN + 4).difference(served), kind='trodden')   # the open ground round the palace: bare earth
C.add(Polygon(circle(0, 0, R_OUT - 5, 120).exterior, [circle(0, 0, R_MAIN + 7, 120).exterior.coords]), kind='trodden')   # and between the two walls
for d, s in ((1500, -1), (1515, -1), (1531, -1), (1560, -1), (1640, 1), (1395, -1), (1405, -1), (1385, 1), (1450, 1), (1700, 1), (1725, 1)):
    x, y = way(d - 1352)
    C.tree(x + s * 33 * math.cos(math.radians(58)), y - s * 33 * math.sin(math.radians(58)), 'palm', 13)
C.row([pol(1555, 204.4), pol(1700, 215.2), pol(1830, 227.4)], 24, 'palm', 13, 3)
for g0, g1 in ((214, 223.4), (226.6, 236)):            # date palms along the bank, in loose groups
    C.row([pol(R_OUT + 78, g0 + (g1 - g0) * k / 6) for k in range(7)], 11, 'palm', 13, 4, uneven=1.0, gap=4)
C.lot_scale = [1.25, 1.1]
C.trees = dict(palm=8, broadleaf=2)
C.ships = [dict(model='river-boat', at=C.ll(pol(r, g)), bearing=(g + t) % 360, size=[1.2] * 3) for r, g, t in ((1337, 220.4, 88), (1326, 227.6, 268), (1346, 231, 80), (1330, 240, 95), (1337, 205, 90), (1322, 218.9, 262), (1343, 223.3, 90), (1328, 229.6, 86), (1338, 235, 270))]   # boats on the moat: a guess
C.eye(way(106), 64, 49, pitch=70.5, fov=60, name='hero')   # over the shop street to the market at the bridge, the gate with its dome and both walls bending away
C.eye(pol(1520, 223), 170, 45.5, pitch=63, fov=68, name='high')   # high enough to see it is a round city: both walls bend away to either side, the ring of houses inside
C.eye(pol(1360, 217.5), 30, 326, pitch=76, fov=63, name='moat')   # over the last roofs on the bank: the moat and the double wall bend away together, the gate with its dome, the round town behind it
C.eye((way(64)[0] + 5, way(64)[1] - 5), 16, 53, pitch=79, fov=54, name='bridge')   # where the shop street comes to the water: the bridge, the gate with its dome, the double wall
C.eye(way(110), 38, 42, pitch=78, fov=50, name='roofs')   # over the last roofs of the suburb to the gate
C.eye(pol(318, 45.6), 18, 225.5, pitch=79.5, fov=46, name='palace')   # down the road to the palace: the green dome with its horseman
C.eye(pat(71, 1), 9, 226, pitch=77, fov=58, name='court')   # in the palace garden
C.view(pol(1200, 225), (0, 0), zoom=15.6, pitch=58)
C.sign('baghdad-round-city', 'Round City of Baghdad', (0, 0), 45, [
    dict(t='wall', pts=[[90 * math.cos(k * math.pi / 8), 90 * math.sin(k * math.pi / 8)] for k in range(16)], closed=True, h=24, w=14, tower=dict(every=70, size=26, h=32, round=True, n=8)),
    dict(t='box', la=62, lb=62, y0=0, y1=30), dict(t='cyl', r=24, n=12, y0=30, y1=40), dict(t='dome', r=26, y0=40, h=30, n=14, m=5, ribs=7, c='#8fae86', finial=12)],
    200, 766, None, c=BRICK, note='A sign, not to scale: the round wall and the Green Dome.')
C.stands = (766, 935)
C.write()
