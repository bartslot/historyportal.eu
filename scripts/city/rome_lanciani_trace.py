#!/usr/bin/env python3
"""
Rome around 210 AD: the district round the Colosseum, traced over Lanciani's Forma Urbis Romae.

    python3 scripts/city/rome_lanciani_trace.py            # writes public/map-cities/rome/plan-src.geojson
    python3 scripts/city/rome_lanciani_trace.py --overlay /tmp/lanciani/overlay.png   # also draws the check picture

Every coordinate below is a PIXEL of public/map-cities/rome/reference.webp (2988 x 3000, six Lanciani sheets),
read off gridded crops of that picture. Pixels become lng/lat through the four corners in reference.json
(bilinear). To correct a street, change its pixels here and run again, then `build_plan.py rome`.

`trace` on every street says how far Lanciani carries it:
  paving       he draws ancient paving found there (stippled blocks)
  line         he draws or names the street, without paving
  conjectural  not on his plan: added so a block has access (these also carry conjectural: true)
"""
import argparse
import json
import math
import os
import sys

from shapely.geometry import LineString, Point, Polygon, mapping
from shapely.ops import unary_union

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import citygen as cg  # noqa: E402
import rome_circus  # noqa: E402

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
DIR = os.path.join(ROOT, 'public', 'map-cities', 'rome')
REF = json.load(open(os.path.join(DIR, 'reference.json')))
W, H = 2988, 3000
LAT0 = 41.8902
PROJ = cg.Proj(LAT0)
COLOSSEUM = (12.49231, 41.89019)      # centre of the whole building (georeferencing note, 2026-12-20)


def ll(x, y):
    """Pixel of reference.webp -> [lng, lat], bilinear on the four corners (TL, TR, BR, BL)."""
    tl, tr, br, bl = REF['corners']
    u, v = x / W, y / H
    return [round((1 - u) * (1 - v) * tl[i] + u * (1 - v) * tr[i] + u * v * br[i] + (1 - u) * v * bl[i], 7) for i in (0, 1)]


def px(lng, lat):
    """[lng, lat] -> pixel (the corners are almost a rectangle, so two Newton steps are plenty)."""
    x, y = W / 2, H / 2
    for _ in range(6):
        a, b = ll(x, y), (ll(x + 1, y), ll(x, y + 1))
        dxl, dyl = b[0][0] - a[0], b[1][1] - a[1]
        x += (lng - a[0]) / dxl
        y += (lat - a[1]) / dyl
    return x, y


def m(p):
    """pixel -> local metres"""
    return PROJ.to_m(ll(*p))


def back(g):
    """geometry in metres -> GeoJSON geometry in lng/lat"""
    def conv(c):
        if isinstance(c[0], (int, float)):
            return [round(c[0] / PROJ.kx, 6), round(c[1] / PROJ.ky, 6)]
        return [conv(x) for x in c]
    gm = mapping(g)
    return {'type': gm['type'], 'coordinates': conv(gm['coordinates'])}


def poly(pts):
    return Polygon([m(p) for p in pts]).buffer(0)


def disc(p, r_m, n=24):
    return Point(m(p)).buffer(r_m, resolution=n // 4)


def strip(pts, width_m):
    return LineString([m(p) for p in pts]).buffer(width_m / 2, cap_style=2, join_style=2)


def ring_with_slit(outer, inner, towards):
    """A court building as one ring: outer minus inner, cut by a 0.6 m slit so there is no hole (plan.json keeps
    only the outer ring of a landmark)."""
    c = inner.centroid
    slit = LineString([(c.x, c.y), (c.x + towards[0] * 400, c.y + towards[1] * 400)]).buffer(0.3, cap_style=2)
    g = outer.difference(inner).difference(slit)
    return max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g


FEATURES = []


def street(kind, width, name, trace, pts, note=None):
    pr = {'kind': kind, 'width_m': width, 'trace': trace}
    if name:
        pr['name'] = name
    if trace == 'conjectural':
        pr['conjectural'] = True
    if note:
        pr['note'] = note
    FEATURES.append({'type': 'Feature', 'properties': pr, 'geometry': {'type': 'LineString', 'coordinates': [ll(*p)[:2] for p in pts]}})


def area(kind, geom, name=None, **props):
    pr = {'kind': kind}
    if name:
        pr['name'] = name
    pr.update(props)
    FEATURES.append({'type': 'Feature', 'properties': pr, 'geometry': back(geom)})


# ───────────────────────────── streets Lanciani draws (pixels) ─────────────────────────────
# The first `main` gives the plan its origin: keep the street that runs down to the Colosseum from the south-east first.
street('main', 6.0, 'Vicus Capitis Africae', 'paving',
       [(1700, 1655), (1790, 1690), (1887, 1772), (1925, 1875), (1965, 1975), (2000, 2065), (2030, 2140), (2045, 2172)],
       'Paving from px y 1772 south; the last 90 m to the Colosseum square follow his thin line.')
street('street', 5.0, 'Vicus Capitis Africae (towards the Arch of Dolabella)', 'paving',
       [(2045, 2172), (2046, 2300), (2050, 2450), (2054, 2585), (2030, 2606)])
street('main', 8.0, 'Via Labicana', 'paving',
       [(1690, 1432), (1800, 1432), (1900, 1447), (2000, 1478), (2100, 1515), (2200, 1545), (2300, 1572), (2400, 1600), (2500, 1628),
        (2600, 1652), (2700, 1683), (2800, 1705), (2930, 1740)])
street('main', 9.0, 'Via Tusculana (Lanciani: "Tabernola?", under Via di S. Giovanni in Laterano)', 'paving',
       [(1790, 1690), (1890, 1708), (2000, 1735), (2100, 1762), (2200, 1790), (2300, 1820), (2400, 1850), (2512, 1886), (2600, 1960),
        (2700, 2037), (2800, 2098), (2930, 2165)],
       'The name Via Tusculana for this line is a modern convention; Lanciani writes Tabernola with a question mark. '
       'Its width (9 m with footways) is a drawing convention of the look target, not a measurement.')
street('street', 4.5, None, 'paving', [(2545, 1640), (2535, 1750), (2512, 1886)], 'North-south street west of S. Clemente.')
street('street', 4.5, None, 'paving', [(2045, 2172), (2100, 2148), (2200, 2110), (2300, 2070), (2400, 2030), (2478, 1998)],
       'Lanciani: paving towards SS. Quattro Coronati ("S. Agathae in Capite Africae").')
street('street', 4.5, 'Vicus Laci Pastorum', 'line', [(2318, 1578), (2310, 1700), (2302, 1820)],
       'Only a label on the plan, no paving: the line is ours.')
street('main', 7.0, 'Street between Palatine and Caelian (under Via di S. Gregorio)', 'paving',
       [(1205, 1640), (1185, 1700), (1172, 1790), (1150, 1880), (1120, 1975), (1095, 2080), (1068, 2200), (1042, 2345), (1012, 2480),
        (985, 2590)])
street('street', 5.0, 'Clivus Scauri', 'paving',
       [(1042, 2362), (1100, 2385), (1200, 2407), (1300, 2428), (1365, 2448), (1440, 2462), (1540, 2468), (1615, 2472), (1700, 2496),
        (1800, 2527), (1900, 2565), (2000, 2603), (2030, 2606)],
       'East of SS. Giovanni e Paolo Lanciani calls it "via quae pergit usque ad sedem Solis".')
street('street', 4.5, None, 'line', [(1392, 1996), (1440, 2130), (1485, 2260), (1528, 2396), (1540, 2468)],
       'Street with rooms on both sides along the west flank of the Temple of Claudius terrace.')
street('alley', 3.0, 'Vicus (described, Lanciani dotted)', 'line', [(1075, 2272), (1200, 2296), (1320, 2320), (1415, 2338), (1480, 2350)],
       'Dotted on the plan: known from a description, not from paving.')
street('main', 7.0, 'Sacra Via', 'paving',
       [(760, 1296), (800, 1302), (838, 1318), (852, 1360), (846, 1416), (900, 1436), (1000, 1474), (1100, 1516), (1160, 1541)],
       'Through the Arch of Titus (px 841, 1416), then along the south side of the Temple of Venus and Roma to the Meta Sudans.')
street('street', 4.5, None, 'paving', [(852, 1300), (880, 1220), (905, 1150)], 'Paving along the east end of the later Basilica Nova.')
street('main', 6.5, 'Argiletum - Subura - Clivus Suburanus', 'paving',
       [(760, 628), (950, 575), (1100, 540), (1300, 482), (1500, 432), (1560, 412), (1640, 428), (1760, 460), (1900, 462), (2100, 452),
        (2200, 430), (2315, 380), (2425, 322), (2500, 295), (2700, 190), (2735, 166), (2930, 165)],
       'Paving drawn on the Clivus Suburanus (px x 1760-2150) and at the east end; the Argiletum part follows his lines.')
street('main', 6.0, 'Vicus Patricius', 'paving', [(1548, 414), (1615, 300), (1680, 215), (1750, 125)])
street('alley', 3.0, None, 'paving', [(1838, 240), (1840, 330), (1838, 458)])
street('street', 5.0, None, 'paving',
       [(950, 550), (980, 650), (1010, 700), (1055, 802), (1100, 905), (1140, 1010), (1265, 1212), (1300, 1285)],
       'Street from the Argiletum over the Carinae down to the Colosseum valley ("ad Busta Gallica").')
street('street', 5.0, None, 'paving',
       [(735, 1042), (800, 1010), (900, 900), (980, 835), (1055, 802), (1150, 785), (1250, 750), (1400, 700), (1495, 690)],
       'Paving from the Temple of Peace up towards S. Pietro in Vincoli.')
street('alley', 3.0, None, 'paving', [(1165, 522), (1190, 600), (1215, 652)])
street('street', 4.5, None, 'paving', [(1992, 1470), (1995, 1300), (2003, 1100)], 'Between the Baths of Titus and the Baths of Trajan.')
street('street', 4.5, 'Vicus Sabuci', 'line',
       [(2835, 300), (2750, 392), (2665, 485), (2540, 608), (2410, 628), (2340, 675), (2200, 748), (2000, 738), (1900, 708), (1815, 625),
        (1775, 598), (1740, 600)],
       'Lanciani names only the north-east end; the rest follows the lane north of the Baths of Trajan (Via delle Sette Sale / '
       'Via di S. Pietro in Vincoli), drawn in red, so of later date on his plan.')
street('street', 4.5, None, 'paving',
       [(2890, 690), (2885, 935), (2850, 1000), (2820, 1070), (2800, 1250), (2675, 1340), (2650, 1440), (2625, 1525), (2605, 1650)],
       'Paving at both ends (Vicolo delle Sette Sale); the middle follows his line.')
street('alley', 3.0, 'Vicus Mercurii Sobrii (?)', 'line', [(2440, 170), (2438, 318)], 'Lanciani gives the name with a question mark.')
street('main', 6.0, 'Via Caelimontana', 'paving',
       [(2030, 2606), (2075, 2672), (2115, 2738), (2200, 2726), (2300, 2688), (2415, 2640), (2600, 2502), (2725, 2428), (2930, 2362)],
       'Paving drawn east of px x 2415, along the Neronian arches; the west end follows his lines by the Arch of Dolabella.')

# ───────────────────────────── added by us, for access ─────────────────────────────
C = 'conjectural'
street('alley', 3.0, None, C, [(2130, 1525), (2110, 1765), (2095, 1950), (2080, 2158)])
street('alley', 3.0, None, C, [(2700, 1683), (2690, 1860), (2680, 2025)])
street('alley', 3.0, None, C, [(2250, 1805), (2242, 1950), (2235, 2096)])
street('alley', 3.0, None, C, [(2400, 1850), (2395, 1940), (2390, 2034)])
street('street', 4.5, None, C, [(1760, 1690), (1765, 1830), (1830, 2030), (1902, 2245), (1950, 2420), (1975, 2590)],
       'Along the east flank of the Temple of Claudius terrace (the line of Via Claudia).')
street('alley', 3.0, None, C, [(1555, 1705), (1555, 1812)], 'Approach to the north front of the Temple of Claudius terrace.')
street('alley', 3.0, None, C, [(1172, 1790), (1300, 1790), (1420, 1745), (1480, 1712)])
street('street', 4.5, None, C, [(1420, 1345), (1445, 1200), (1470, 1050), (1500, 900), (1495, 690)])
street('alley', 3.0, None, C, [(1195, 1100), (1300, 1120), (1455, 1130), (1618, 1140)])
street('alley', 3.0, None, C, [(1215, 652), (1235, 755)])
street('alley', 3.0, None, C, [(1530, 425), (1520, 560), (1495, 690)], 'A stair is likely here: the Oppian scarp.')
street('alley', 3.0, None, C, [(1712, 462), (1705, 575), (1740, 600)])
street('alley', 3.0, None, C, [(2520, 290), (2530, 450), (2540, 608)])
street('alley', 3.0, None, C, [(905, 1150), (880, 1075), (800, 1010)])
street('alley', 3.0, None, C, [(880, 1075), (1010, 1040), (1140, 1010)])
street('street', 4.5, None, C, [(2300, 2070), (2305, 2230), (2305, 2380), (2300, 2688)])
street('alley', 3.0, None, C, [(2050, 2400), (2305, 2380), (2560, 2345)])
street('alley', 3.0, None, C, [(2600, 1960), (2575, 2150), (2560, 2345), (2600, 2502)])

# ───────────────────────────── monuments ─────────────────────────────
cx, cy = PROJ.to_m(COLOSSEUM)
colosseum = cg.ellipse(cx, cy, 188.0, 156.0, 115.7)
# The Colosseum must stay the first landmark: the ground style centres its paper on landmarks[0].
area('landmark', colosseum, 'Colosseum', height_m=48.0, standing=True)

# Temple of Venus and Roma (Hadrian, 135; rebuilt after 307, so the 210 temple is Hadrian's)
vr_platform = poly([(928, 1205), (1238, 1322), (1152, 1520), (851, 1395)])
vr_temple = poly([(949, 1257), (1176, 1349), (1130, 1468), (895, 1376)])
area('landmark', vr_platform.difference(vr_temple.buffer(1.5)).buffer(0), 'Temple of Venus and Roma, platform with its colonnades', height_m=7.0)
area('landmark', vr_temple, 'Temple of Venus and Roma', height_m=31.0, build='hall')

area('landmark', strip([(843, 1402), (839, 1430)], 4.8), 'Arch of Titus', height_m=15.4, standing=True)
area('landmark', disc((1215, 1553), 3.6), 'Meta Sudans', height_m=17.0)
area('landmark', poly([(1257, 1361), (1280, 1361), (1280, 1384), (1257, 1384)]), 'Colossus of Sol (base)', height_m=3.0, statue_height_m=31.0)

# Temple of Claudius: a terrace about 175 x 200 m. Its four retaining walls are the landmark, the top is a garden.
T = [(1410, 1990), (1745, 1847), (1880, 2250), (1545, 2392)]
terrace = poly(T)
area('landmark', terrace.difference(terrace.buffer(-9)).difference(Point(m((1900, 2330))).buffer(0)).buffer(0).difference(
    LineString([m((1712, 2321)), m((1750, 2420))]).buffer(0.3)), 'Temple of Claudius, terrace walls', height_m=14.0)
area('garden', terrace.buffer(-9.5), 'Temple of Claudius, terrace garden')
area('landmark', poly([(1582, 2032), (1676, 2010), (1745, 2180), (1652, 2202)]), 'Temple of Claudius', height_m=26.0, build='hall')
area('landmark', poly([(1500, 1862), (1572, 1812), (1612, 1880), (1540, 1925)]), 'Temple of Claudius, north front (stairs and fountains)', height_m=9.0)

# Baths of Trajan (109): precinct as an open court, the bath block and the exedrae as buildings.
# build='hall': the city builder raises the footprint as a public building (stone-faced walls with arched windows under
# a tiled roof; step 6), so from the mid and far views it reads as a building, not as an empty white plot.
precinct = poly([(1985, 700), (2010, 625), (2075, 598), (2135, 640), (2118, 708), (2440, 862), (2500, 862), (2524, 930), (2517, 948),
                 (2352, 1250), (2350, 1320), (2290, 1350), (2112, 1246), (2070, 1268), (2000, 1272), (1940, 1235), (1917, 1118), (1737, 1010),
                 (1750, 940), (1800, 925)])
area('square', precinct.buffer(-6), 'Baths of Trajan, precinct court', look='garden')   # step 6: its open ground painted and planted as the gardens it held (a bare white court read as an unfinished blob)
area('landmark', precinct.difference(precinct.buffer(-6)).difference(LineString([m((1860, 860)), m((1700, 760))]).buffer(0.3)).buffer(0),
     'Baths of Trajan, precinct wall', height_m=10.0)
area('landmark', poly([(2103, 703), (2403, 893), (2250, 1140), (1950, 940)]), 'Baths of Trajan', height_m=22.0, build='hall')
area('landmark', poly([(1917, 1118), (1940, 1235), (2000, 1272), (2070, 1268), (2112, 1246), (2060, 1200), (1985, 1170)]),
     'Baths of Trajan, south-west exedra', height_m=16.0, build='hall')
area('landmark', poly([(2440, 862), (2500, 862), (2524, 930), (2490, 925), (2462, 895)]), 'Baths of Trajan, east exedra', height_m=14.0, build='hall')
area('landmark', poly([(2010, 625), (2075, 598), (2135, 640), (2118, 700), (2085, 660), (2040, 650), (2000, 690)]), 'Baths of Trajan, north exedra', height_m=14.0, build='hall')
area('landmark', poly([(1750, 940), (1800, 925), (1830, 975), (1790, 1010), (1745, 1000)]), 'Baths of Trajan, west exedra', height_m=14.0, build='hall')
area('landmark', poly([(2700, 852), (2800, 852), (2822, 900), (2822, 945), (2800, 985), (2700, 985)]),
     'Sette Sale (cistern of the Baths of Trajan)', height_m=9.0, standing=True)

area('landmark', poly([(1625, 1080), (1890, 1075), (1892, 1325), (1800, 1326), (1800, 1398), (1700, 1398), (1700, 1327), (1630, 1328)]),
     'Baths of Titus', height_m=17.0, build='hall')
area('landmark', poly([(2150, 500), (2295, 480), (2385, 635), (2227, 722), (2150, 612)]), 'Porticus of Livia', height_m=10.0)

# Ludus Magnus: NOT on Lanciani's plan (found in 1937). Placed from today's remains between Via Labicana and
# Via di S. Giovanni in Laterano: centre about 12.49490, 41.88992; arena 63 x 42 m.
lx, ly = PROJ.to_m((12.49490, 41.88992))
LUDUS_BEARING = 105.0
t = math.radians(LUDUS_BEARING)
ux, uy, vx, vy = math.sin(t), math.cos(t), math.cos(t), -math.sin(t)
ludus_outer = Polygon([(lx + a * 50 * ux + b * 35 * vx, ly + a * 50 * uy + b * 35 * vy) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
ludus_arena = cg.ellipse(lx, ly, 63.0, 42.0, LUDUS_BEARING, n=40)
area('landmark', ring_with_slit(ludus_outer, ludus_arena.buffer(1.0), (vx, vy)), 'Ludus Magnus', height_m=12.0, not_on_reference=True)
area('square', ludus_arena, 'Ludus Magnus, arena')

# Aqueducts on arches (Nero's branch of the Aqua Claudia, extended to the Palatine by Domitian, repaired under Severus)
area('landmark', strip([(1800, 2446), (1955, 2530)], 3.2), 'Arcus Neroniani (Aqua Claudia)', height_m=18.0)
area('landmark', strip([(2132, 2722), (2290, 2676)], 3.2), 'Arcus Neroniani (Aqua Claudia)', height_m=18.0)
area('landmark', strip([(2318, 2666), (2408, 2628)], 3.2), 'Arcus Neroniani (Aqua Claudia)', height_m=18.0)
area('landmark', strip([(2440, 2606), (2590, 2494)], 3.2), 'Arcus Neroniani (Aqua Claudia)', height_m=18.0)
area('landmark', strip([(2612, 2480), (2722, 2414)], 3.2), 'Arcus Neroniani (Aqua Claudia)', height_m=18.0)
area('landmark', strip([(2740, 2406), (2925, 2346)], 3.2), 'Arcus Neroniani (Aqua Claudia)', height_m=18.0)
area('landmark', strip([(1100, 2262), (1215, 2288)], 3.2), 'Aqua Claudia, arches towards the Palatine', height_m=20.0)

# ───────────────────────────── open ground ─────────────────────────────
valley = poly([(1160, 1335), (1238, 1322), (1300, 1285), (1345, 1330), (1330, 1610), (1260, 1655), (1185, 1648), (1150, 1525)])
area('square', unary_union([colosseum.buffer(27.0), valley]).difference(colosseum.buffer(-0.5)).buffer(0), 'Colosseum square and Meta Sudans')

# Scarps Lanciani hatches, too steep to build on by rule
area('keep_out', poly([(1150, 640), (1260, 650), (1330, 820), (1320, 960), (1210, 990), (1160, 900), (1110, 800)]))      # Carinae scarp
area('keep_out', poly([(1250, 1895), (1400, 1880), (1392, 1996), (1528, 2396), (1420, 2330), (1330, 2200), (1260, 2050)]))   # Claudium, west slope
area('keep_out', poly([(1895, 2130), (2030, 2190), (2040, 2330), (1960, 2360), (1905, 2250)]))                              # Claudium, south-east hollow
area('keep_out', poly([(1560, 500), (2180, 505), (2150, 560), (1900, 580), (1720, 575), (1560, 545)]))                     # Oppian scarp under the Clivus Suburanus
area('keep_out', poly([(2010, 1380), (2800, 1400), (2790, 1470), (2400, 1560), (2100, 1480), (2010, 1445)]))                # Oppian scarp above Via Labicana
area('keep_out', poly([(2420, 1000), (2780, 1000), (2770, 1330), (2640, 1370), (2380, 1340), (2370, 1260)]))                # Oppian top east of the baths: unknown (horti?)

# ───────────────────────────── house rules by place (all invented, as every house is) ─────────────────────────────
# Round the hero camera the houses are set in the camera's own frame: metres ahead of the eye and to its right.
# The camera (HERO below) stands over the Via Tusculana at its bend, 22 m up, and looks down the straight run
# to the Colosseum, about 500 m off (eye 477 m east and 166 m south of its centre, looking 284), with a longer
# lens than the map's (30 degrees high), so the street reads long and the Colosseum stands large, as in the look
# target. Step 4 stood 75 m further east on the run before the bend (EYE_4): the Colosseum came out small and
# the street ran out of the frame to the left.
EYE = (476.7, -166.1, 284.0)
EYE_4 = (543.9, -221.0, 297.0)


def cam_m(ahead, right, eye=EYE):
    ex, ey, bearing = eye
    b = math.radians(bearing)
    return (ex + ahead * math.sin(b) + right * math.cos(b), ey + ahead * math.cos(b) - right * math.sin(b))


def cam_ll(ahead, right, eye=EYE):
    east, north = cam_m(ahead, right, eye)
    lat = 41.889
    return [round(COLOSSEUM[0] + east / (111320 * math.cos(math.radians(lat))), 7), round(COLOSSEUM[1] + north / 110574, 7)]


def cam_box(a0, a1, r0, r1, eye=EYE):
    return Polygon([PROJ.to_m(cam_ll(a, r, eye)) for a, r in ((a0, r0), (a1, r0), (a1, r1), (a0, r1))])


# Two houses round garden courts, as the look target has them: one behind the left-hand row in the foreground,
# one behind the right-hand row further on. The traced lots there are too small to carry a court, so each block
# MERGES the lots inside it into one domus (conjectural, as every house here is: a plausible Roman type, the
# peristyle house, not a find). They are of one floor, behind a row of one-floor shops on the street (as Pompeii's
# big houses stand behind their tabernae), so from the hero camera the garden and its columns show over the roofs.
area('block', cam_box(55, 85, -40, -17), 'Peristyle house (conjectural)', type='domus', court='peristyle', merge=True, floors_min=1, floors_max=1, shops=False)
area('block', cam_box(58, 88, 17, 41), 'Peristyle house (conjectural)', type='domus', court='peristyle', merge=True, floors_min=1, floors_max=1, shops=False)
# Step 8: a third, in the right foreground of the step-7 hero camera (H7, 20 m on and 6 m right of HERO_FRAME, looking 276),
# where the look target has a big near roof over a court with columns and greenery: the lots there (a two-floor and a
# one-floor shop house) were a bare hipped roof in front of the street. One floor, its tabernae on the street.
H7 = (417.2, -132.3, 276.0)
# Step 12: that court filled the bottom right of the step-9 frame as a big flat ring of roof, low in the frame, where the look
# target has the near roofs of street houses. After the layout (so no other lot, yard, back house or tree moves) it is cut
# across into three (late_split, metres from the hero street, split_from): a two-floor shop house on the street and two one-floor
# houses behind it, ids C03a-c, all invented.
area('block', cam_box(22.3, 36.3, -9, 30, H7), 'Peristyle house (conjectural)', type='domus', court='peristyle', merge=True, court_floors=1, court_shops=True,
     late_split=[8.5], split_floors=[1, 1], split_court_last=False, split_from=cam_ll(30, 0, (416.0, -143.6, 277.65)))
# (step 13: split_court_last False: the house behind the street one is a plain house under a gable roof, not a court: the
# hero's bottom right is the near roofs of street houses, as the look target has them, and the court with columns is the
# one further on, higher in the frame, C07)
H9_10 = (416.0, -143.6, 277.65)   # the step-9 hero eye (H9 below)
# Step 10: the look target's front block on the left carries one big timber balcony on its upper floor, and the block
# beyond it a second (the principal balcony at about (550, 505) of the frame, the secondary at (770, 435)): the two street
# houses there (B1229, B1231 in the H9 frame) are marked for one big balcony each instead of the small drawn ones. A tag
# (no floors or shops), so it takes no draws and moves no other lot; set before the blocks that set floors (the first of
# those that holds a lot ends the search for tags).
area('block', cam_box(34, 40, -20, -3, H9_10), 'Front block with a big balcony', balcony='big')
area('block', cam_box(51, 56, -16, -3, H9_10), 'Front block with a big balcony', balcony='big')
# Step 12: the look target's two courts with columns, as the hero frame (H9) shows them: one in the bottom left corner beside
# and below the front apartment block, one higher on the right behind the near roofs (the step-11 courts stood out of the
# frame on the left and big and low in the bottom right). Both laid out LATE (late: true): after the lots, yards, back houses,
# trees and street-front jogs, so no other lot id, draw or tree moves; the lots whose middle falls in the rectangle make way
# (on the left a back house; on the right B1888 and B1240) and the neighbours are cut back to it (the left street houses to
# 12-14 m deep, so their roofs shrink and the court shows beside them; the four-floor corner house B1239 on the right to
# 9 m wide, so the slab facing the camera narrows). Tags (court_floors): no draws. Conjectural, as every house here.
# Step 13: the front block of the left row (B1230, marked for the big balcony in step 10) shows the camera a broad end wall
# over the left court, plain but for its windows, where the look target's front block faces the camera with its big timber
# balcony: that wall gets the big balcony too (a late tag, late_balcony_at: the wall nearest the point; no lot moves). The
# right court reaches 2 m further left (17 -> 15 m right) and 2 m nearer (from 41 m ahead), so the four-floor corner house before it (B1239) is cut to 7 m wide
# and only its narrow end faces the camera, and the court shows beside it, higher in the frame (Astra steps 10-12: "broad
# frontal apartment dominates right"). Conjectural, as every house here.
area('block', cam_box(14, 36, -30, -4, H9_10), 'Peristyle house (conjectural)', type='domus', court='peristyle', merge=True, late=True, court_floors=1, court_shops=True)
area('block', cam_box(41, 67, 15, 38, H9_10), 'Peristyle house (conjectural)', type='domus', court='peristyle', merge=True, late=True, court_floors=1, court_shops=True)
area('block', cam_box(36.5, 42, -20, -6, H9_10), 'Front block, balcony towards the court', late=True, late_balcony_at=cam_ll(35, -14, H9_10))
# Step 13: that corner house three floors, not four (a late tag: late_floors, after the courts; no lot moves)
area('block', cam_box(40, 56, 7, 15, H9_10), 'Corner house, three floors', late=True, late_floors=3)

# Step 6: the left-hand street wall in front of that court is the hero's subject (the look target's tall shop row with
# balconies, seen at an angle from above the right-hand roofs): three and four floors, a taberna in every bay.
area('block', cam_box(20, 110, -17, -3), floors_min=3, floors_max=4, shops=1.0)
area('block', cam_box(25, 95, -60, -3), floors_min=1, floors_max=2, shops=1.0)
area('block', cam_box(50, 96, 3, 17), floors_min=2, floors_max=2, shops=1.0)
area('block', cam_box(45, 96, 17, 60), floors_min=1, floors_max=2, shops=1.0)
# Both sides of the street, from behind the camera to the Colosseum's square: three and four floors, a shop in nearly every bay.
area('block', cam_box(-30, 260, -16, 16), floors_min=3, floors_max=4, shops=0.97)
area('block', cam_box(-40, 170, -16, 16, EYE_4), floors_min=3, floors_max=4, shops=0.97)
# Towards the Colosseum the view passes over single-floor rows of shops by its square, so the ground-floor arcade
# shows from the hero street, then over two-floor houses (an earlier camera's frame: 447 m east, 153 m south, 279).
OLD = (447.0, -153.0, 279.0)
area('block', cam_box(235, 400, 5, 170, OLD), floors_min=1, floors_max=1, shops=0.8)
area('block', cam_box(120, 235, 3, 150, OLD), floors_min=2, floors_max=2, shops=0.8)
# The hero street: a shop street, three and four floors, a taberna in nearly every bay.
HERO_STREET = [(1700, 1655), (1790, 1690), (1890, 1708), (2000, 1735), (2100, 1762), (2200, 1790), (2300, 1820), (2400, 1850), (2512, 1886),
               (2600, 1960), (2700, 2037)]
area('block', strip(HERO_STREET, 44.0), floors_min=3, floors_max=4, shops=0.95)

# Round the Colosseum square the houses stay low, so the building's arcades show over the roofs from the hero street.
area('block', colosseum.buffer(27.0 + 110.0).difference(colosseum.buffer(20.0)), floors_min=2, floors_max=2, shops=0.8)
area('block', colosseum.buffer(27.0 + 230.0).difference(colosseum.buffer(20.0)), floors_min=2, floors_max=3, shops=0.8)
# Trees set by hand round the hero camera (the look target has umbrella pines and cypresses framing the street).
# Given in the camera's own frame: metres ahead of the eye and to its right. build_plan moves a tree that
# lands on a house to the nearest open ground.
def tree(ahead, right, species, height, eye=EYE, court=False, late_at=None, late=False):
    # late_at (ahead, right, eye): where the tree goes after the late courts are laid out (build_plan), its first place
    # kept for the layout before them; late: placed only then (nothing laid out before sees it)
    FEATURES.append({'type': 'Feature', 'properties': {'kind': 'tree', 'species': species, 'height_m': height, **({'court': True} if court else {}),
                                                       **({'late_at': cam_ll(*late_at)} if late_at else {}), **({'late': True} if late else {})},
                     'geometry': {'type': 'Point', 'coordinates': cam_ll(ahead, right, eye)}})


# Step 6: the left-hand street wall is four floors now, so the trees behind it stand taller (umbrella pines reach
# 20-25 m), and each peristyle court gets a pine in its garden: the target's framing pines over the roofs.
tree(62, -44, 'pine', 23.0)
tree(50, -45, 'cypress', 19.0)
tree(80, -44, 'cypress', 18.0)
tree(70, -28, 'pine', 20.0, court=True)
tree(118, -40, 'cypress', 18.0)
tree(128, -42, 'cypress', 17.0)
# framing trees for the step-6 hero camera, given in its own frame (HERO_EYE, looking 275): a pine and two cypresses
# over the left-hand roofs in the middle distance, a pine and a cypress over the right-hand ones
HERO_FRAME = (436.5, -140.4, 275.0)
tree(135, -40, 'pine', 22.0, HERO_FRAME)
tree(118, -32, 'cypress', 18.0, HERO_FRAME)
tree(124, -36, 'cypress', 16.5, HERO_FRAME)
tree(150, 58, 'pine', 21.0, HERO_FRAME)
tree(140, 34, 'cypress', 17.0, HERO_FRAME)
tree(110, 46, 'pine', 18.5)
tree(92, 44, 'cypress', 15.5)
tree(134, 44, 'cypress', 14.0)
tree(30, -30, 'cypress', 12.0)
tree(165, 44, 'pine', 17.0)   # step 6: further right, clear of the Colosseum's arcades from the hero eye
tree(150, -36, 'pine', 17.0)
tree(200, 28, 'cypress', 15.0)
tree(29, 9, 'cypress', 10.5, H7, court=True, late_at=(55, 26, H9_10))   # step 8: the cypress of the court in the hero's right foreground (appended, so no other tree's variant moves); step 12: moved late into the middle of what is left of that court (C03b); step 13: into the right court C07 (C03b has no court now)
# Step 9: the framing trees of the look target for the step-9 hero camera (H9, its own frame): a pair of cypresses over
# the left-hand roofs beyond the umbrella pines already there, and a pair in a yard over the right-hand roofs beyond the court
# (the look target's tall pair at the right edge); appended, so no other tree's variant moves
H9 = H9_10
tree(105, -31, 'cypress', 18.0, H9)
tree(108, -28, 'cypress', 16.5, H9)
tree(75, 44, 'cypress', 22.0, H9)
tree(79, 47, 'cypress', 20.0, H9)
tree(29, -14, 'pine', 8.5, H9, late=True)   # step 12: the left court's tree, in its garden where the hero sees it (the look target's small tree there)

EXTENT = [(760, 1040), (735, 640), (950, 520), (1500, 395), (1720, 110), (1790, 110), (1870, 225), (1880, 395), (2200, 370), (2500, 255),
          (2720, 140), (2885, 140), (2885, 2395), (2620, 2530), (2420, 2670), (2130, 2770), (2060, 2760), (1990, 2640), (1500, 2500),
          (1030, 2520), (990, 2600), (960, 2590), (1010, 2350), (1085, 2000), (1135, 1790), (1165, 1650), (1130, 1560), (1000, 1520),
          (820, 1445), (800, 1330), (750, 1320)]
area('extent', poly(EXTENT))

# The camera: on the Vicus Capitis Africae south-east of the Colosseum, looking down the street towards it.
FEATURES.append({'type': 'Feature', 'properties': {'kind': 'view', 'look_at': list(COLOSSEUM), 'zoom': 17.6, 'pitch': 62},
                 'geometry': {'type': 'Point', 'coordinates': ll(1880, 1765)[:2]}})
# The hero camera of the city builder (plan 1.2): 18 m over the right-hand footway of the Via Tusculana, east of
# its bend, looking through the bend to the Colosseum. Given as the EYE (metres east and north of the Colosseum's
# centre), where it looks, zoom and pitch; the point written out is the map centre that camera looks at, for a
# viewport 941 px high (the look target's size). Chosen by eye over headless frames.
def hero_view(east, north, bearing, zoom, pitch, fov=36.87, viewport_h=941):
    lat = 41.889
    kx, ky = 111320 * math.cos(math.radians(lat)), 110574
    d = 0.5 * viewport_h / math.tan(math.radians(fov / 2)) * (40075000 * math.cos(math.radians(lat))) / (512 * 2 ** zoom) * math.sin(math.radians(pitch))
    b = math.radians(bearing)
    return [round(COLOSSEUM[0] + (east + math.sin(b) * d) / kx, 7), round(COLOSSEUM[1] + (north + math.cos(b) * d) / ky, 7)]


# Step 6: the eye moves 45 m on along the straight run and 16 m to the right, over the right-hand roofs, 24 m up, and
# looks a little left down the street (275) with a wider lens (42 degrees high): the left-hand street wall faces the
# camera at an angle, its shops, balconies and shutters read, and the Colosseum still stands large at the end, as in
# the look target. Chosen over six-camera contact sheets (cam_m(45, 16) in the EYE frame, bearing 283 for the street).
# Step 7: 20 m further on and 6 m further right, a little higher (21 m), looking 276 with a 40-degree lens: the Colosseum
# 315 px in a thousand wide as in the target (step 6: 290) and nearer the street's vanishing point; the street opens wider
# at the foot of the frame. Chosen over a six-camera contact sheet (HEROS in /tmp/step2/shoot.mjs).
# Step 9: 11 m to the left, over the middle of the street rather than its right-hand row (H9), a little higher (21 m) and
# looking 277.65: from over the right-hand roofs the street drifted right behind the four-floor corner house of the
# right-hand row (B1239) and read as ending in its front; from over the street it runs on unbroken to the Colosseum's
# foot, with the right-foreground court in the bottom right corner, as in the look target (its road spans x 595-1040
# at the foot of the frame). No lot or street moves. Chosen over two six-camera contact sheets.
HERO_EYE = (416.0, -143.6)
HERO = dict(east=HERO_EYE[0], north=HERO_EYE[1], bearing=277.65, zoom=19.98, pitch=74.4, fov=40.0)
FEATURES.append({'type': 'Feature', 'properties': {'kind': 'view', 'name': 'hero', 'bearing': HERO['bearing'], 'zoom': HERO['zoom'], 'pitch': HERO['pitch'], 'fov': HERO['fov']},
                 'geometry': {'type': 'Point', 'coordinates': hero_view(**HERO)}})
# The start view (12-23, historic-cities review rounds 4 and 5: "the Colosseum is not in its start view", its top cut off by
# the top of the frame): where a click on Rome lands (views.start, before views.hero). The same eye over the same street,
# looking the same way at the same height (19.6 m), lifted 2.6 degrees (pitch 77, the zoom lowered to keep the height): the
# Colosseum's attic now stands clear of the top edge in a 941 or a 1080 px high window and the street still runs from the foot
# of the frame to its arches. The hero is not moved: the review loop's shots (/tmp/step2/shoot.mjs) are measured from it.
START = dict(HERO, zoom=19.72, pitch=77.0)
FEATURES.append({'type': 'Feature', 'properties': {'kind': 'view', 'name': 'start', 'bearing': START['bearing'], 'zoom': START['zoom'], 'pitch': START['pitch'], 'fov': START['fov']},
                 'geometry': {'type': 'Point', 'coordinates': hero_view(**START)}})

# ───────────────────────────── the Via Appia, AD 210 (Bart 12-22: "via appia") ─────────────────────────────
# Its real course from the Porta Capena out to the sixth mile, with its tombs. Lanciani's sheets here stop at the Porta Capena
# (the bottom edge of reference.webp, lat 41.884): beyond it the course and the monuments come from open map data, fetched by
# scripts/city/rome_appia_data.py into rome_appia_data.json (Overture Maps; streets and footprints from OpenStreetMap): the
# middle of the Viale delle Terme di Caracalla to the Piazzale Numa Pompilio, then the Via di Porta San Sebastiano and the
# Via Appia Antica, which keep the ancient line, segment by segment. Each named monument stands on its own footprint (its centre,
# its least rectangle or, for a drum, the circle of its area) or, where the data has only a place, on that point.
# In 210 there are no Aurelian Walls (271-275): the Porta Appia / Porta San Sebastiano is only a point on the road here,
# and no wall is drawn. The road leaves the Servian wall at the Porta Capena (its gate is not drawn either).
# build_plan.py lays the road, its footways and kerbs (plan.json `appia`), sets the named tombs at their places (the road's
# edge gives way round them, never the reverse), lines both sides with generic tombs (tower tombs, drums, aediculae, altars,
# tumuli) and umbrella pines and cypresses (its own random stream), and writes it all after the town, so nothing of the town moves.
APPIA_DATA = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rome_appia_data.json')))
_appia_m = LineString([PROJ.to_m(p) for p in APPIA_DATA['line']])


def appia_street(name, width, pts, note=None):
    FEATURES.append({'type': 'Feature', 'properties': {'kind': 'main', 'type': 'appia', 'width_m': width, 'trace': 'line', 'name': name, **({'note': note} if note else {})},
                     'geometry': {'type': 'LineString', 'coordinates': [list(p) for p in pts]}})


def tomb(name, form, at, size, height, rot=None, note=None, **props):
    """A named monument of the road at its real place: form (tombs.js), size [w, d] in metres (a drum: [diameter]), height."""
    FEATURES.append({'type': 'Feature', 'properties': {'kind': 'tomb', 'name': name, 'form': form, 'size': list(size), 'height_m': height,
                                                       **({'rot': rot} if rot is not None else {}), **({'note': note} if note else {}), **props},
                     'geometry': {'type': 'Point', 'coordinates': list(at)}})


def road_bearing(p):
    """The road's bearing (degrees from north) at the point nearest p (metres)."""
    s = _appia_m.project(p)
    a, b = _appia_m.interpolate(max(0.0, s - 5)), _appia_m.interpolate(s + 5)
    return math.degrees(math.atan2(b.x - a.x, b.y - a.y)) % 180


def tomb_at(key, name, form, height, note, size=None, least=None, **props):
    """A named monument where the data puts it (rome_appia_data.json `monuments[key]`). A drum takes the circle of its footprint's
    area; any other form its least rectangle, its width along the side nearer the road's line. `size` gives it a size the data has
    not (a place with no footprint). `least` [w, d]: remains smaller than that are grown to it, away from the road, their front kept."""
    d = APPIA_DATA['monuments'][key]
    c = Point(PROJ.to_m(d['centroid']))
    rb = road_bearing(c)
    src = ' / '.join(f'{a} {b}' for a, b in d['records'][:1]) + f' (Overture {d["overture_id"]})'
    if form in ('drum', 'tumulus') and size is None and 'circle_d' in d:
        size, rot = [round(d['circle_d'], 1)], round(rb, 1)
    elif size is None and 'rect' in d:
        (w, dp), rot = d['rect'], d['rect_bearing']
        if abs(((rot + 90) - rb + 90) % 180 - 90) < abs((rot - rb + 90) % 180 - 90):     # its other side lies along the road
            w, dp, rot = dp, w, (rot + 90) % 180
        size, rot = [round(w, 2), round(dp, 2)], round(rot, 1)
        if least and (w < least[0] or dp < least[1]):
            grow = max(0.0, least[1] - dp)
            near = _appia_m.interpolate(_appia_m.project(c))
            ox, oy = c.x - near.x, c.y - near.y
            ol = math.hypot(ox, oy) or 1.0
            c = Point(c.x + ox / ol * grow / 2, c.y + oy / ol * grow / 2)
            size = [round(max(w, least[0]), 2), round(max(dp, least[1]), 2)]
    else:
        rot = round(rb, 1)
    tomb(name, form, PROJ.ll((c.x, c.y), 7), size, height, rot=rot, note=note, source=src, **props)


# the Lanciani point where the street between the Palatine and the Caelian leaves the plan, then the data's line
APPIA = [ll(985, 2590)[:2]] + [tuple(p) for p in APPIA_DATA['line'][1:]]
appia_street('Via Appia', 9.4, APPIA, 'Course: Lanciani to the Porta Capena; beyond, the line of the modern roads that keep it (Viale delle '
             'Terme di Caracalla, Via di Porta San Sebastiano, Via Appia Antica) from Overture Maps / OpenStreetMap. A 4.2 m carriageway '
             'of basalt blocks (basoli) between kerbs, a footway (crepido) of 2.6 m each side.')
tomb_at('scipios', 'Tomb of the Scipios', 'facade', 6.0, 'Rock-cut family tomb (3rd-2nd c. BC); its 2nd-century facade drawn as a low '
        'columned front on a podium. Placed on a place point (no footprint in the data); its size is ours.', size=(16, 11))
tomb_at('hylas', 'Columbarium of Pomponius Hylas', 'aedicula', 3.6, 'Underground columbarium (1st c. AD); only its small entrance shows '
        'above ground. Placed on the place point "Columbarium of the Scipios" (the data has no record by its own name).', size=(3.4, 4.2),
        face='brick')
tomb_at('geta', 'So-called Tomb of Geta', 'tower', 10.0, 'A tomb core by the road, on its OpenStreetMap footprint; the name is the '
        'traditional one.')
tomb_at('priscilla', 'Tomb of Priscilla', 'drum', 9.0, 'Drum tomb (Flavian) by the Almo, the drum of its footprint; faced in '
        'travertine blocks (robbed later; the concrete core stands).', cone=3.0, face='travertine')
tomb_at('servilii', 'Tomb of the Servilii', 'tower', 8.0, 'On its OpenStreetMap footprint.')
tomb_at('metella', 'Tomb of Caecilia Metella', 'drum', 11.0, 'Drum (c. 30 BC) at the third mile, 28.2 m across as its footprint; the '
        'square base under it is ours (the footprint has the drum only); the castle round it is medieval and not drawn.',
        base=30.6, base_h=5.0, cone=6.0, face='travertine', frieze='marble')
for key, name in (('servilius_quartus', 'Tomb of Marcus Servilius Quartus'), ('seneca', 'So-called Tomb of Seneca'),
                  ('hilarus_fuscus', 'Tomb of Hilarus Fuscus'), ('claudius_secundus', 'Tomb of Tiberius Claudius Secundus'),
                  ('rabirii', 'Tomb of the Rabirii'), ('festoni', 'Tomb with the garlands'), ('frontespizio', 'Tomb of the pediment')):
    tomb_at(key, name, 'altar', 3.2, 'At its OpenStreetMap footprint (the relief front that stands today); grown back from the road to an '
            'altar tomb of 3 x 2.5 m, its height ours; its front marble, as the reliefs and inscriptions that survive of it.',
            least=(3.0, 2.5), face='marble')
tomb_at('laterizio_1', 'Brick tomb I', 'tower', 7.0, 'At its OpenStreetMap footprint ("Laterizio I"); its height ours.', face='brick')
tomb_at('laterizio_2', 'Brick tomb II', 'tower', 7.0, 'At its OpenStreetMap footprint ("Laterizio II"); its height ours.', face='brick')
tomb_at('nuclei_a', 'Tower tomb', 'tower', 6.0, 'One of two tower cores at their OpenStreetMap footprints, grown to 3 x 2.5 m.', least=(3.0, 2.5))
tomb_at('nuclei_b', 'Tower tomb', 'tower', 6.0, 'One of two tower cores at their OpenStreetMap footprints, grown to 3 x 2.5 m.', least=(3.0, 2.5))
tomb_at('horatii', 'Tumuli of the Horatii and Curiatii', 'tumulus', 8.0, 'Earth mounds on a stone ring, at the fifth mile. Placed on a '
        'place point (no footprint in the data); the size is ours.', size=(18,), face='peperino')
tomb_at('quintili_nymphaeum', 'Villa of the Quintilii, nymphaeum on the road', 'villa', 9.0, 'The road front of the Quintilii\'s villa '
        '(2nd c. AD; imperial since Commodus, 182), as the least rectangle of its OpenStreetMap footprint.')
tomb_at('quintili_villa', 'Villa of the Quintilii', 'villa', 12.0, 'The residence behind it, as one block (its plan simplified), at the '
        'middle of the villa\'s grounds in OpenStreetMap; its size and place within them are ours.', size=(90, 55))
tomb_at('casal_rotondo', 'Casal Rotondo', 'drum', 11.0, 'Drum tomb at the sixth mile, the drum of its footprint; its height and cone '
        'ours (the farmhouse on it is modern and not drawn); faced in travertine under a marble frieze (the fragments found there).',
        cone=5.0, face='travertine', frieze='marble')
tomb_at('baths_caracalla', 'Baths of Caracalla (being built)', 'site', 14.0, 'Begun under Septimius Severus, opened in 216: in 210 its '
        'walls stand half built, without vaults or roofs; the precinct round it came later (Elagabalus, Severus Alexander) and is not '
        'drawn. The main block as the least rectangle of its OpenStreetMap outline.')
# The camera at the third mile: over the road 275 m before the tomb of Caecilia Metella, looking on along it to the south-east.
_cm_s = _appia_m.project(Point(PROJ.to_m(APPIA_DATA['monuments']['metella']['centroid'])))
_eye = _appia_m.interpolate(_cm_s - 275)
APPIA_EYE = (_eye.x, _eye.y)
APPIA_BEARING = round(road_bearing(_eye) + 180 if road_bearing(_eye) < 90 else road_bearing(_eye), 1) + 3.0
_cm = PROJ.to_m(COLOSSEUM)
APPIA_VIEW = dict(east=APPIA_EYE[0] - _cm[0], north=APPIA_EYE[1] - _cm[1], bearing=APPIA_BEARING, zoom=19.7, pitch=80.0, fov=40.0)
FEATURES.append({'type': 'Feature', 'properties': {'kind': 'view', 'name': 'appia', 'bearing': APPIA_VIEW['bearing'], 'zoom': APPIA_VIEW['zoom'],
                                                   'pitch': APPIA_VIEW['pitch'], 'fov': APPIA_VIEW['fov']},
                 'geometry': {'type': 'Point', 'coordinates': hero_view(**APPIA_VIEW)}})

# The Circus Maximus, the palaces of the Palatine, the Septizodium and the open ground round them (rome_circus.py): laid over the
# finished plan, so not one house, tree or street of it moves but those they stand on.
FEATURES += rome_circus.features(ll, lambda g: {'type': g.geom_type, 'coordinates': PROJ.geom_ll(g)['coordinates']} if g.geom_type != 'Point' else {'type': 'Point', 'coordinates': PROJ.ll((g.x, g.y))}, PROJ.to_m,
                                  taken=[poly(EXTENT)] + [LineString([PROJ.to_m(p) for p in f['geometry']['coordinates']]).buffer(26) for f in FEATURES if f['properties'].get('type') == 'appia'])
_ce, _cn = rome_circus.view_eye(ll, PROJ.to_m, COLOSSEUM)
CIRCUS_VIEW = dict(east=_ce, north=_cn, bearing=rome_circus.VIEW_BEARING, zoom=16.25, pitch=75.5, fov=40.0)   # look6: 242 m up and tilted 4.5 degrees further, so the hills and a strip of sky stand over the town (never pitch + fov / 2 = 90: MapLibre hangs, docs/city-plans.md)
FEATURES.append({'type': 'Feature', 'properties': {'kind': 'view', 'name': 'circus', 'bearing': CIRCUS_VIEW['bearing'], 'zoom': CIRCUS_VIEW['zoom'],
                                                   'pitch': CIRCUS_VIEW['pitch'], 'fov': CIRCUS_VIEW['fov']},
                 'geometry': {'type': 'Point', 'coordinates': hero_view(**CIRCUS_VIEW)}})
# The Forum Romanum from 36 m over the Sacred Way to the Capitoline (rome_circus.py FORUM_EYE)
_fe, _cm2 = PROJ.to_m(ll(*rome_circus.FORUM_EYE)), PROJ.to_m(COLOSSEUM)
FORUM_VIEW = dict(east=_fe[0] - _cm2[0], north=_fe[1] - _cm2[1], bearing=rome_circus.FORUM_BEARING, zoom=18.75, pitch=74.0, fov=44.0)
FEATURES.append({'type': 'Feature', 'properties': {'kind': 'view', 'name': 'forum', 'bearing': FORUM_VIEW['bearing'], 'zoom': FORUM_VIEW['zoom'],
                                                   'pitch': FORUM_VIEW['pitch'], 'fov': FORUM_VIEW['fov']},
                 'geometry': {'type': 'Point', 'coordinates': hero_view(**FORUM_VIEW)}})

SOURCE = {
    'reference': 'Rodolfo Lanciani, Forma Urbis Romae (1893-1901), sheets 22, 23, 29, 30, 35 and 36 (public domain), as joined in '
                 'public/map-cities/rome/reference.webp and georeferenced in reference.json (affine on 11 standing buildings, about 3 m RMS).',
    'method': 'Streets and monuments were read by eye off gridded crops of that picture in pixels and turned into lng/lat through its '
              'four corners (scripts/city/rome_lanciani_trace.py holds every pixel). Expect 5-10 m of error per point.',
    'colours_on_the_plan': 'Black: ancient remains and Lanciani\'s reconstructions (thin outline = reconstructed). Red: medieval and '
                           'later (vineyards, churches, excavation notes). Blue: streets and buildings of the 1890s, and water.',
    'traced': 'Streets with trace "paving" lie on ancient paving Lanciani draws; trace "line" are streets he draws or names without paving. '
              'Monuments traced from his plan: Temple of Venus and Roma, Arch of Titus, Meta Sudans, base of the Colossus, Temple of Claudius '
              'and its terrace, Baths of Trajan, Baths of Titus (his outline follows Palladio), Porticus of Livia, Sette Sale, the Neronian arches.',
    'not_from_the_plan': 'Ludus Magnus (found in 1937; Lanciani leaves its site empty and writes "Ludus Matutinus" further south) is placed '
                         'from today\'s remains. The Colosseum is the 188 x 156 m ellipse at 12.49231, 41.89019.',
    'conjectural': 'Streets with conjectural: true are ours, added so blocks have access. All houses, lots and trees are invented by rule.',
    'appia': 'Via Appia from the Porta Capena to the sixth mile (plan.json appia and tombs). Lanciani covers only its start; beyond, '
             'its line and its monuments come from Overture Maps (release ' + APPIA_DATA['release'] + '; streets and building footprints '
             'from OpenStreetMap, ODbL), read by scripts/city/rome_appia_data.py into rome_appia_data.json: the middle of the Viale delle '
             'Terme di Caracalla to the Piazzale Numa Pompilio, then the Via di Porta San Sebastiano and the Via Appia Antica, which keep '
             'the ancient line, simplified to 1 m. On their OpenStreetMap footprints: the Tomb of Priscilla, the so-called Tomb of Geta, '
             'the Tomb of the Servilii, the Tomb of Caecilia Metella (its drum; the square base under it is ours), the tombs of the fourth '
             'and fifth miles (M. Servilius Quartus, the so-called Seneca, Hilarus Fuscus, T. Claudius Secundus, the Rabirii, the garlands, '
             'the pediment, two brick tombs, two tower cores; the small ones grown back from the road to 3 x 2.5 m), the nymphaeum of the '
             'Villa of the Quintilii and Casal Rotondo. On place points only (Meta, BrightQuery; no footprint, sizes ours): the Tomb of the '
             'Scipios, the Columbarium of Pomponius Hylas (at the point named "Columbarium of the Scipios"), the Tumuli of the Horatii and '
             'Curiatii. The Villa of the Quintilii\'s residence is a block of our size at the middle of its grounds. Where a monument '
             'reaches into the road, the road\'s edge gives way, never the monument. Heights are ours; every other tomb, pine and cypress '
             'along it is ours (their forms are those of the road: tower tombs, drums, aediculae, altars, tumuli, pyramids). State of 210: '
             'no Aurelian Walls (271-275), so no Porta Appia; the Baths of Caracalla half built (opened 216, their precinct later); the '
             'Circus and Tomb of Maxentius (c. 309), the Aqua Antoniniana and the Arch of Drusus over the road (its arch, 212-216) not yet built.',
    'state_210': 'Left out because they came later: Arch of Constantine (315), Basilica of Maxentius (308-312). The Domus Aurea lies buried '
                 'under the Baths of Trajan and is not built. Lanciani\'s outlines of both are ignored.',
}
CREDITS = ('Streets and monuments traced over Rodolfo Lanciani, Forma Urbis Romae (1893-1901, public domain; scans: David Rumsey Map '
           'Collection via Wikimedia Commons). Via Appia beyond the Porta Capena: Overture Maps Foundation, release ' + APPIA_DATA['release'] + ', '
           'with data from OpenStreetMap contributors (ODbL) and places from Meta and BrightQuery (CDLA Permissive 2.0). Houses, lots and '
           'trees are invented by rule. Elevation: Mapzen Terrain Tiles (SRTM and others).')


def overlay(path):
    from PIL import Image, ImageDraw
    im = Image.open(os.path.join(DIR, 'reference.webp')).convert('RGB')
    s = 0.6
    im = im.resize((int(W * s), int(H * s)), Image.LANCZOS)
    d = ImageDraw.Draw(im, 'RGBA')
    for f in FEATURES:
        g, pr = f['geometry'], f['properties']
        if g['type'] == 'LineString':
            pts = [tuple(v * s for v in px(*c)) for c in g['coordinates']]
            col = (30, 90, 255, 255) if pr.get('conjectural') else (230, 0, 0, 255)
            d.line(pts, fill=col, width=4 if pr['kind'] == 'main' else 3 if pr['kind'] == 'street' else 2)
        elif g['type'] in ('Polygon', 'MultiPolygon'):
            fill = {'landmark': (255, 140, 0, 70), 'square': (255, 230, 0, 70), 'garden': (0, 170, 0, 60), 'keep_out': (120, 120, 120, 70)}.get(pr['kind'])
            for rings in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
                pts = [tuple(v * s for v in px(*c)) for c in rings[0]]
                if fill:
                    d.polygon(pts, fill=fill, outline=(200, 90, 0, 255))
                else:
                    d.line(pts + pts[:1], fill=(160, 0, 200, 255), width=3)
        else:
            x, y = (v * s for v in px(*g['coordinates']))
            d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(200, 0, 200, 255))
    im.save(path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--overlay')
    ap.add_argument('--out', default=os.path.join(DIR, 'plan-src.geojson'))
    a = ap.parse_args()
    fc = {'type': 'FeatureCollection', 'name': 'rome', 'lat0': LAT0, 'seed': 7, 'credits': CREDITS, 'source': SOURCE, 'circus': rome_circus.circus_json(ll), 'features': FEATURES}
    with open(a.out, 'w') as fh:
        json.dump(fc, fh, indent=1)
    kinds = {}
    for f in FEATURES:
        k = f['properties']['kind'] + ('/' + f['properties']['trace'] if 'trace' in f['properties'] else '')
        kinds[k] = kinds.get(k, 0) + 1
    print(kinds)
    print('Colosseum control point px (1506.2, 1534.5) ->', ll(1506.2, 1534.5), 'building centre', COLOSSEUM)
    if a.overlay:
        overlay(a.overlay)
        print('overlay ->', a.overlay)


if __name__ == '__main__':
    main()
