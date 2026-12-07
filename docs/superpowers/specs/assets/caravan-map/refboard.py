"""Reference board for Caravan v3: terrain areas (desert, steppe, mountains, oases), water, roads, boats, river paths
and their camps, cities, villages, market rates, goods sources. Board data from compact.py, camps, paths and goods
sources from CaravanBoard. Usage: refboard.py OUT.svg"""
import os, sys
here = os.path.dirname(os.path.abspath(__file__))
ns = {}
src = open(os.path.join(here, 'compact.py')).read()
exec(src[:src.index('LAND = ')], ns)
CITIES, VILLAGES, ROADS, WATER, START = ns['CITIES'], ns['VILLAGES'], ns['ROADS'], ns['WATER'], ns['START']
RATES = {'saraichuk': '3:1', 'derbent': '3:1', 'mangyshlak': '3:1', 'baku': '2:1', 'tabriz': '2:1', 'astarabad': '2:1',
         'urgench': '2:1', 'jend': '2:1', 'bukhara': '1:1', 'chach': '1:1', 'otrar': '1:2', 'merv': '1:2', 'samarkand': '1:2', 'kashgar': '1:2'}
# CaravanBoard::PATHS and the camps on them. A camp is drawn a little off its board point where that point sits on
# Otrar's label or the Amu boat, so the reference stays readable; the river path still runs city, camp, city.
CAMPS = {'syr-camp': ('Syr Darya camp', 905, 290, 'above'), 'amu-camp': ('Amu Darya camp', 752, 512, 'right')}  # right: two lines, clear of the Bukhara road
PATHS = [('jend', 'syr-camp', None), ('syr-camp', 'chach', (1000, 372)), ('urgench', 'amu-camp', None), ('amu-camp', 'bukhara', None)]
BOAT_CURVE = {('urgench', 'bukhara'): (815, 450)}  # bow the Amu boat away from its camp
GOOD_SOURCES = {'glass': ['astrakhan'], 'silk': ['kashgar', 'samarkand', 'bukhara'], 'spices': ['tabriz', 'merv']}
GOOD_MARK_AT = {'astrakhan': (24, -22), 'kashgar': (28, 2), 'samarkand': (28, 8), 'bukhara': (26, -16), 'tabriz': (-26, -14), 'merv': (-26, -6)}
NODES = {**CITIES, **VILLAGES, **{k: v[:3] for k, v in CAMPS.items()}}
xy = lambda k: NODES[k][1:]
M, BW, BH = 40, 1260, 900
W, H = BW + 2 * M, BH + 2 * M + 104

def blob(pts):
    n = len(pts)
    mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    d = 'M%.0f,%.0f' % mid(pts[-1], pts[0])
    for i in range(n):
        m = mid(pts[i], pts[(i + 1) % n])
        d += ' Q%.0f,%.0f %.0f,%.0f' % (pts[i][0], pts[i][1], m[0], m[1])
    return d + 'Z'

C = {'paper': '#efe3c2', 'steppe': '#d9cf9a', 'desert': '#e7c07a', 'dune': '#c99a4e', 'mount': '#b39a7c', 'ridge': '#7b5b45',
     'oasis': '#a9bf7a', 'water': '#a9cde0', 'wave': '#7fb0cc', 'river': '#7fb0cc', 'ink': '#2b2118'}
LANDC = {'steppe': '#9c8448', 'desert': '#c56f22', 'mountains': '#6b4a35'}
s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Georgia, serif">',
     '<defs>',
     f'<pattern id="dunes" width="34" height="22" patternUnits="userSpaceOnUse"><path d="M3,15 q7,-7 14,0 M19,6 q6,-6 12,0" fill="none" stroke="{C["dune"]}" stroke-width="1.6" stroke-linecap="round"/></pattern>',
     f'<pattern id="grass" width="30" height="26" patternUnits="userSpaceOnUse"><path d="M6,18 l2,-6 M9,18 l0,-7 M12,18 l-2,-6 M21,8 l1,-4 M23,8 l0,-5 M25,8 l-1,-4" stroke="#a6995f" stroke-width="1.2" stroke-linecap="round"/></pattern>',
     f'<pattern id="peaks" width="40" height="30" patternUnits="userSpaceOnUse"><path d="M4,24 L13,9 L22,24 M20,24 L28,12 L36,24" fill="none" stroke="{C["ridge"]}" stroke-width="1.6" stroke-linejoin="round"/><path d="M13,9 L11,13 L15,13Z M28,12 L26.5,15 L29.5,15Z" fill="#f4ecd8"/></pattern>',
     f'<pattern id="waves" width="40" height="18" patternUnits="userSpaceOnUse"><path d="M4,10 q4,-4 8,0 q4,4 8,0" fill="none" stroke="{C["wave"]}" stroke-width="1.2"/></pattern>',
     f'<pattern id="palms" width="26" height="22" patternUnits="userSpaceOnUse"><circle cx="7" cy="8" r="2.6" fill="#7f9a55"/><circle cx="18" cy="16" r="2.2" fill="#7f9a55"/></pattern>',
     '</defs>',
     f'<rect width="{W}" height="{H}" fill="#d9c9a3"/>',
     f'<rect x="{M-14}" y="{M-14}" width="{BW+28}" height="{BH+28}" fill="none" stroke="{C["ink"]}" stroke-width="3"/>',
     f'<rect x="{M-6}" y="{M-6}" width="{BW+12}" height="{BH+12}" fill="none" stroke="{C["ink"]}" stroke-width="1"/>',
     f'<g transform="translate({M},{M})">',
     f'<rect width="{BW}" height="{BH}" fill="{C["steppe"]}"/>', f'<rect width="{BW}" height="{BH}" fill="url(#grass)"/>']

DESERTS = {
    'USTYURT': [(470, 165), (560, 135), (640, 190), (650, 300), (655, 385), (625, 425), (560, 410), (490, 355), (455, 290)],
    'KYZYLKUM': [(705, 375), (790, 345), (795, 245), (880, 240), (965, 325), (925, 445), (880, 515), (790, 520), (705, 470)],
    'KARAKUM': [(470, 600), (530, 505), (630, 470), (720, 505), (790, 600), (760, 665), (690, 655), (610, 640), (530, 665)]}
MOUNTAINS = {
    'CAUCASUS': [(20, 250), (150, 240), (180, 300), (165, 380), (110, 470), (90, 560), (20, 570)],
    'ELBURZ': [(20, 590), (100, 585), (180, 632), (248, 705), (300, 748), (460, 765), (580, 800), (600, 900), (20, 900)],
    'KOPET DAG': [(560, 735), (640, 720), (720, 735), (780, 790), (700, 830), (590, 815)],
    'TIAN SHAN': [(1105, 250), (1260, 220), (1260, 720), (1120, 710), (1040, 575), (1095, 455), (1100, 330)]}
OASES = [('Khwarazm', [(640, 410), (700, 395), (730, 440), (700, 480), (645, 475)]),
         ('Merv oasis', [(615, 685), (660, 670), (690, 700), (655, 730), (615, 720)]),
         ('Zeravshan', [(820, 545), (900, 560), (990, 590), (1000, 635), (930, 630), (840, 595)]),
         ('', [(1040, 360), (1100, 365), (1105, 410), (1050, 410)])]
for name, pts in DESERTS.items():
    s.append(f'<path d="{blob(pts)}" fill="{C["desert"]}"/><path d="{blob(pts)}" fill="url(#dunes)"/>')
for name, pts in MOUNTAINS.items():
    s.append(f'<path d="{blob(pts)}" fill="{C["mount"]}"/><path d="{blob(pts)}" fill="url(#peaks)"/>')
for name, pts in OASES:
    s.append(f'<path d="{blob(pts)}" fill="{C["oasis"]}" opacity=".9"/><path d="{blob(pts)}" fill="url(#palms)"/>')
# water
CASPIAN = [(285, 145), (360, 128), (440, 165), (462, 250), (440, 330), (420, 400), (445, 500), (470, 590), (440, 675), (360, 700), (290, 680), (282, 590), (262, 480), (255, 380), (252, 270), (262, 185)]
ARAL = [(660, 262), (720, 238), (782, 262), (792, 318), (750, 355), (690, 352), (652, 315)]
for pts in (CASPIAN, ARAL):
    s.append(f'<path d="{blob(pts)}" fill="{C["water"]}" stroke="#6f9fbd" stroke-width="2"/><path d="{blob(pts)}" fill="url(#waves)"/>')
for d in ['M150,-2 C220,40 255,75 290,112', 'M565,-2 C548,30 540,55 530,80', 'M980,902 C900,770 805,705 765,640 C730,580 700,505 682,445 C672,405 690,372 702,352',
          'M1080,385 C1040,330 1010,300 990,280 C960,250 940,215 920,205 C880,190 850,195 820,195 C800,202 788,232 782,268', 'M40,190 C110,198 165,205 215,210']:
    s.append(f'<path d="{d}" fill="none" stroke="{C["river"]}" stroke-width="6" stroke-linecap="round"/>')
for t, x, y in [('Volga', 205, 40), ('Ural', 575, 40), ('Amu Darya', 880, 770), ('Syr Darya', 1045, 300), ('Terek', 95, 186)]:
    s.append(f'<text x="{x}" y="{y}" font-size="13" fill="#3d6f8e" font-style="italic" text-anchor="middle">{t}</text>')
# roads: dark casing + land colour + stops dots like a board track
for a, b, land in ROADS:
    (x1, y1), (x2, y2) = xy(a), xy(b)
    s.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{C["ink"]}" stroke-width="8" stroke-linecap="round"/>')
    s.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{LANDC[land]}" stroke-width="5" stroke-linecap="round"/>')
    s.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#f4ecd8" stroke-width="1.4" stroke-dasharray="2 10" stroke-linecap="round"/>')
LABELS = [('KIPCHAK STEPPE', 760, 70, '#8a7a45'), ('USTYURT', 600, 262, '#8a5a1e'), ('KYZYLKUM', 925, 475, '#8a5a1e'),
          ('KARAKUM', 640, 545, '#8a5a1e'), ('CAUCASUS', 75, 300, '#4e3626'), ('ELBURZ', 330, 840, '#4e3626'),
          ('KOPET DAG', 670, 790, '#4e3626'), ('TIAN SHAN', 1200, 300, '#4e3626'), ('CASPIAN SEA', 360, 470, '#3d6f8e'),
          ('ARAL', 690, 300, '#3d6f8e')]
for t, x, y, c in LABELS:
    halo = C['water'] if c == '#3d6f8e' else C['desert'] if c == '#8a5a1e' else C['mount'] if c == '#4e3626' else C['steppe']
    s.append(f'<text x="{x}" y="{y}" font-size="15" fill="{c}" text-anchor="middle" letter-spacing="4" font-weight="bold" paint-order="stroke" stroke="{halo}" stroke-width="5">{t}</text>')
def ship(x, y):
    return (f'<g transform="translate({x:.0f},{y:.0f})"><path d="M-11,2 L11,2 L7,8 L-7,8Z" fill="{C["ink"]}"/>'
            f'<path d="M0,1 L0,-14 M0,-13 L9,-3 L0,-3Z" stroke="{C["ink"]}" stroke-width="1.5" fill="#f4ecd8"/></g>')
def path_d(a, b, ctrl):
    (x1, y1), (x2, y2) = xy(a), xy(b)
    return f'M{x1},{y1} Q{ctrl[0]},{ctrl[1]} {x2},{y2}' if ctrl else f'M{x1},{y1} L{x2},{y2}'
# river paths: a walking track of round dots on a pale halo, under the boats
for a, b, ctrl in PATHS:
    s.append(f'<path d="{path_d(a, b, ctrl)}" fill="none" stroke="#f4ecd8" stroke-width="7" stroke-linecap="round" opacity=".85"/>')
    s.append(f'<path d="{path_d(a, b, ctrl)}" fill="none" stroke="#5a3d24" stroke-width="4.2" stroke-dasharray="0.1 9" stroke-linecap="round"/>')
for a, b, what, (cx, cy) in WATER:
    cx, cy = BOAT_CURVE.get((a, b), (cx, cy))
    (x1, y1), (x2, y2) = xy(a), xy(b)
    s.append(f'<path d="M{x1},{y1} Q{cx},{cy} {x2},{y2}" fill="none" stroke="#1f5f8b" stroke-width="3.5" stroke-dasharray="10 7"/>')
    mx, my = 0.25 * x1 + 0.5 * cx + 0.25 * x2, 0.25 * y1 + 0.5 * cy + 0.25 * y2
    s.append(ship(mx, my))
for k, (name, x, y) in VILLAGES.items():
    s.append(f'<circle cx="{x}" cy="{y}" r="8" fill="#f4ecd8" stroke="{C["ink"]}" stroke-width="2.5"/>')
    s.append(f'<text x="{x}" y="{y-14}" font-size="12.5" fill="#3b2f22" text-anchor="middle" font-style="italic" paint-order="stroke" stroke="#f4ecd8" stroke-width="3.5">{name}</text>')
def camp(x, y):
    return (f'<g transform="translate({x},{y})"><circle r="10" fill="#f4ecd8" stroke="{C["ink"]}" stroke-width="2.5"/>'
            f'<path d="M-6,4 L-6,0 Q0,-8 6,0 L6,4Z" fill="#e8d9b5" stroke="{C["ink"]}" stroke-width="1.6" stroke-linejoin="round"/>'
            f'<path d="M-1.6,4 L-1.6,0.5 L1.6,0.5 L1.6,4" fill="{C["ink"]}"/></g>')
for k, (name, x, y, side) in CAMPS.items():
    s.append(camp(x, y))
    lines = [name] if side == 'above' else name.rsplit(' ', 1)
    tx, ty, anchor = (x, y - 15, 'middle') if side == 'above' else (x + 14, y - 3, 'start')
    for i, line in enumerate(lines):
        s.append(f'<text x="{tx}" y="{ty + 14 * i}" font-size="12.5" fill="#3b2f22" text-anchor="{anchor}" font-style="italic" paint-order="stroke" stroke="#f4ecd8" stroke-width="3.5">{line}</text>')
def good_icon(good):
    if good == 'glass':   # a beaker and a bead
        return (f'<path d="M-5,-6 L3,-6 L2.2,6 L-4.2,6Z" fill="#cfe8ea" stroke="{C["ink"]}" stroke-width="1.3" stroke-linejoin="round"/>'
                f'<circle cx="5.2" cy="3.5" r="2.4" fill="#7fc0c4" stroke="{C["ink"]}" stroke-width="1"/>')
    if good == 'silk':    # a bolt of cloth
        return (f'<rect x="-7" y="-5" width="14" height="10" rx="2" fill="#e9a59b" stroke="{C["ink"]}" stroke-width="1.3"/>'
                f'<path d="M-7,-1.5 L7,-1.5 M-7,1.8 L7,1.8" stroke="#fbeee9" stroke-width="1.2"/>')
    return (f'<path d="M-6,7 Q-8.5,-1 -3,-4.5 L-4,-7.5 L4,-7.5 L3,-4.5 Q8.5,-1 6,7Z" fill="#d9a35f" stroke="{C["ink"]}" stroke-width="1.3" stroke-linejoin="round"/>'
            f'<path d="M-3,-4.5 L3,-4.5" stroke="{C["ink"]}" stroke-width="1.2"/>')
def good_mark(x, y, good):
    return f'<g transform="translate({x},{y})"><circle r="11.5" fill="#fbf8f1" stroke="{C["ink"]}" stroke-width="1.6"/>{good_icon(good)}</g>'
def castle(x, y, start):
    fill = '#c0392b' if start else C['ink']
    return (f'<g transform="translate({x},{y})"><path d="M-13,10 L-13,-6 L-9,-6 L-9,-11 L-5,-11 L-5,-6 L-2,-6 L-2,-11 L2,-11 L2,-6 L5,-6 L5,-11 L9,-11 L9,-6 L13,-6 L13,10Z" '
            f'fill="{fill}" stroke="#f4ecd8" stroke-width="2"/><path d="M-3,10 L-3,3 Q0,-1 3,3 L3,10Z" fill="#f4ecd8"/></g>')
for k, (name, x, y) in CITIES.items():
    s.append(castle(x, y, k == START))
    s.append(f'<text x="{x}" y="{y+30}" font-size="16" font-weight="bold" fill="{C["ink"]}" text-anchor="middle" paint-order="stroke" stroke="#f4ecd8" stroke-width="4">{name}</text>')
    if k in RATES:
        s.append(f'<rect x="{x-17}" y="{y+35}" width="34" height="17" rx="8" fill="#f4ecd8" stroke="{C["ink"]}" stroke-width="1.2"/>')
        s.append(f'<text x="{x}" y="{y+48}" font-size="11.5" fill="{C["ink"]}" text-anchor="middle" font-weight="bold">{RATES[k]}</text>')
    else:
        s.append(f'<text x="{x}" y="{y+48}" font-size="12" fill="#c0392b" text-anchor="middle" font-weight="bold">START</text>')
for good, towns in GOOD_SOURCES.items():
    for k in towns:
        (x, y), (dx, dy) = xy(k), GOOD_MARK_AT[k]
        s.append(good_mark(x + dx, y + dy, good))
# compass
cx, cy = 1190, 110
s.append(f'<g transform="translate({cx},{cy})"><circle r="34" fill="#f4ecd8" stroke="{C["ink"]}" stroke-width="1.5"/>'
         f'<path d="M0,-30 L6,0 L0,30 L-6,0Z" fill="{C["ink"]}"/><path d="M-30,0 L0,6 L30,0 L0,-6Z" fill="#8c7a5e"/>'
         f'<text y="-38" font-size="13" text-anchor="middle" font-weight="bold" fill="{C["ink"]}">N</text></g>')
s.append('</g>')
# legend
leg = [[('castle', 'city: seal + market (rate)'), ('village', 'village: a stop'), ('camp', 'camp: a stop on the river path'), ('line', LANDC['steppe'], 'steppe road'),
        ('line', LANDC['desert'], 'desert road: camels'), ('line', LANDC['mountains'], 'mountain road: donkeys')],
       [('boat', 'boat: one Boat card, one team a round'), ('path', 'river path: free, no die, two rounds'), ('goods', 'buy glass, silk or spices here')]]
for row, items in enumerate(leg):
  x, y = M, H - 62 + row * 32
  for item in items:
    kind, t, w = item[0], item[-1], 36
    if kind == 'castle':
        s.append(castle(x + 12, y - 6, False))
    elif kind == 'village':
        s.append(f'<circle cx="{x+10}" cy="{y-6}" r="7" fill="#f4ecd8" stroke="{C["ink"]}" stroke-width="2.5"/>')
    elif kind == 'camp':
        s.append(camp(x + 11, y - 6))
    elif kind == 'line':
        s.append(f'<line x1="{x}" y1="{y-6}" x2="{x+26}" y2="{y-6}" stroke="{C["ink"]}" stroke-width="8"/><line x1="{x}" y1="{y-6}" x2="{x+26}" y2="{y-6}" stroke="{item[1]}" stroke-width="5"/>')
    elif kind == 'path':
        s.append(f'<line x1="{x+2}" y1="{y-6}" x2="{x+28}" y2="{y-6}" stroke="#5a3d24" stroke-width="4.2" stroke-dasharray="0.1 9" stroke-linecap="round"/>')
    elif kind == 'goods':
        s.append(''.join(good_mark(x + 11 + 27 * i, y - 6, g) for i, g in enumerate(GOOD_SOURCES))); w = 90
    else:
        s.append(f'<line x1="{x}" y1="{y-6}" x2="{x+30}" y2="{y-6}" stroke="#1f5f8b" stroke-width="3.5" stroke-dasharray="8 5"/>')
    s.append(f'<text x="{x+w}" y="{y-1}" font-size="14" fill="{C["ink"]}">{t}</text>')
    x += w + 14 + len(t) * 7.2
s.append('</svg>')
open(sys.argv[1], 'w').write('\n'.join(s))
