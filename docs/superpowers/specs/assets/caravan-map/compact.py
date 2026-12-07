"""Compact caravan board draft: cities, villages between them, water routes city to city. Usage: compact.py OUT.svg"""
import sys
CITIES = {  # id: (name, x, y)
    'astrakhan': ('Astrakhan', 290, 110), 'saraichuk': ('Saraichuk', 530, 80), 'derbent': ('Derbent', 200, 330),
    'baku': ('Baku', 235, 500), 'tabriz': ('Tabriz', 70, 600), 'mangyshlak': ('Mangyshlak', 470, 300),
    'astarabad': ('Astarabad', 450, 725), 'urgench': ('Urgench', 680, 440), 'jend': ('Jend', 820, 195),
    'otrar': ('Otrar', 990, 280), 'merv': ('Merv', 650, 700), 'bukhara': ('Bukhara', 850, 565),
    'samarkand': ('Samarkand', 985, 615), 'chach': ('Chach', 1080, 385), 'kashgar': ('Kashgar', 1190, 575)}
VILLAGES = {
    'terek': ('Terek ford', 215, 210), 'shamakhi': ('Shamakhi', 120, 430), 'gilan': ('Gilan', 255, 690),
    'emba': ('Emba well', 525, 195), 'ustyurt': ('Ustyurt', 585, 330), 'irgiz': ('Irgiz', 690, 115),
    'kyzylkum': ('Kyzylkum well', 835, 385), 'sauran': ('Sauran', 920, 205), 'dehistan': ('Dehistan', 560, 600),
    'amul': ('Amul', 765, 640), 'jizzakh': ('Jizzakh', 1030, 490), 'osh': ('Osh', 1135, 470), 'naryn': ('Naryn', 1185, 330)}
ROADS = [  # (a, b, land)
    ('astrakhan', 'saraichuk', 'steppe'), ('derbent', 'baku', 'steppe'), ('bukhara', 'samarkand', 'steppe'), ('otrar', 'chach', 'steppe'),
    ('astrakhan', 'terek', 'steppe'), ('terek', 'derbent', 'steppe'),
    ('derbent', 'shamakhi', 'mountains'), ('baku', 'shamakhi', 'steppe'), ('shamakhi', 'tabriz', 'mountains'),
    ('tabriz', 'gilan', 'mountains'), ('gilan', 'baku', 'steppe'), ('gilan', 'astarabad', 'steppe'),
    ('saraichuk', 'emba', 'steppe'), ('emba', 'mangyshlak', 'desert'),
    ('mangyshlak', 'ustyurt', 'desert'), ('saraichuk', 'ustyurt', 'desert'), ('ustyurt', 'urgench', 'desert'),
    ('saraichuk', 'irgiz', 'steppe'), ('irgiz', 'jend', 'steppe'),
    ('urgench', 'kyzylkum', 'desert'), ('jend', 'kyzylkum', 'desert'), ('kyzylkum', 'otrar', 'desert'), ('kyzylkum', 'bukhara', 'desert'),
    ('jend', 'sauran', 'steppe'), ('sauran', 'otrar', 'steppe'),
    ('astarabad', 'dehistan', 'desert'), ('dehistan', 'urgench', 'desert'), ('dehistan', 'merv', 'steppe'),
    ('merv', 'amul', 'desert'), ('amul', 'bukhara', 'steppe'), ('amul', 'urgench', 'desert'),
    ('samarkand', 'jizzakh', 'steppe'), ('jizzakh', 'chach', 'steppe'),
    ('chach', 'osh', 'mountains'), ('samarkand', 'osh', 'mountains'), ('osh', 'kashgar', 'mountains'),
    ('chach', 'naryn', 'mountains'), ('naryn', 'kashgar', 'mountains')]
WATER = [  # (a, b, what, control point for the curve)
    ('astrakhan', 'derbent', 'Caspian', (300, 240)), ('derbent', 'baku', 'Caspian', (270, 410)),
    ('astrakhan', 'mangyshlak', 'Caspian', (400, 180)), ('baku', 'mangyshlak', 'Caspian', (360, 380)),
    ('baku', 'astarabad', 'Caspian', (370, 600)), ('urgench', 'jend', 'Aral Sea', (720, 300)),
    ('jend', 'chach', 'Syr Darya', (1010, 210)), ('urgench', 'bukhara', 'Amu Darya', (800, 470))]
START = 'astrakhan'
LAND = {'steppe': '#b49a5e', 'desert': '#d88b3a', 'mountains': '#7b5b45'}
W, H = 1260, 900
NODES = {**CITIES, **VILLAGES}
xy = lambda k: NODES[k][1:]
s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Georgia, serif">',
     f'<rect width="{W}" height="{H}" fill="#efe6cc"/>']
# water bodies
s.append('<path d="M285,150 C340,130 420,150 445,210 C470,270 440,330 420,380 C405,440 430,520 460,580 C480,640 430,690 360,690 C300,690 270,640 285,580 C300,520 265,470 260,410 C255,350 250,290 255,230 C258,185 262,160 285,150Z" fill="#b9d5e6"/>')
s.append('<path d="M660,260 C700,235 770,245 785,285 C795,320 760,355 715,352 C680,350 650,320 652,290 Z" fill="#b9d5e6"/>')
for d in ['M180,0 C230,40 260,70 290,110', 'M560,0 C545,30 540,55 530,80', 'M960,900 C900,760 800,700 765,640 C730,580 700,500 680,440 C670,400 690,370 700,352',
          'M1080,385 C1040,330 1010,300 990,280 C960,250 940,215 920,205 C880,190 850,195 820,195 C800,200 785,230 778,270', 'M60,190 C120,200 170,205 215,210']:
    s.append(f'<path d="{d}" fill="none" stroke="#8fb8d3" stroke-width="5" stroke-linecap="round"/>')
for t, x, y in [('CASPIAN SEA', 360, 470), ('ARAL', 718, 305), ('Volga', 215, 40), ('Ural', 565, 40), ('Amu Darya', 885, 760), ('Syr Darya', 1050, 300)]:
    s.append(f'<text x="{x}" y="{y}" font-size="13" fill="#4f7d99" font-style="italic" text-anchor="middle" letter-spacing="2">{t}</text>')
for x, y in [(110, 330), (140, 360), (85, 360), (330, 790), (380, 785), (430, 790), (590, 665), (630, 655), (1160, 420), (1210, 470), (1225, 380), (1110, 560), (1240, 620)]:
    s.append(f'<path d="M{x-11},{y+8}L{x},{y-12}L{x+11},{y+8}Z" fill="#a08c72" opacity=".7"/>')
for t, x, y in [('CAUCASUS', 110, 300), ('ELBURZ', 380, 820), ('KOPET DAG', 610, 640), ('KARAKUM', 640, 560), ('KYZYLKUM', 900, 450), ('USTYURT', 580, 380), ('KIPCHAK STEPPE', 700, 60), ('TIAN SHAN', 1180, 280)]:
    s.append(f'<text x="{x}" y="{y}" font-size="13" fill="#7a6650" text-anchor="middle" letter-spacing="3">{t}</text>')
for a, b, land in ROADS:
    (x1, y1), (x2, y2) = xy(a), xy(b)
    s.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{LAND[land]}" stroke-width="5" stroke-linecap="round"/>')
for a, b, what, (cx, cy) in WATER:
    (x1, y1), (x2, y2) = xy(a), xy(b)
    s.append(f'<path d="M{x1},{y1} Q{cx},{cy} {x2},{y2}" fill="none" stroke="#1f5f8b" stroke-width="3.5" stroke-dasharray="9 6"/>')
for k, (name, x, y) in VILLAGES.items():
    s.append(f'<circle cx="{x}" cy="{y}" r="7" fill="#fbf8f1" stroke="#2b2118" stroke-width="2.5"/>')
    s.append(f'<text x="{x}" y="{y-13}" font-size="12" fill="#5a4a3a" text-anchor="middle" font-style="italic" paint-order="stroke" stroke="#efe6cc" stroke-width="3">{name}</text>')
for k, (name, x, y) in CITIES.items():
    fill = '#c0392b' if k == START else '#2b2118'
    s.append(f'<rect x="{x-11}" y="{y-11}" width="22" height="22" rx="3" fill="{fill}" stroke="#fbf8f1" stroke-width="2"/>')
    s.append(f'<text x="{x}" y="{y+29}" font-size="15" font-weight="bold" fill="#2b2118" text-anchor="middle" paint-order="stroke" stroke="#efe6cc" stroke-width="4">{name}</text>')
leg = [('rect', '#c0392b', 'start city'), ('rect', '#2b2118', 'city: seal + market'), ('circle', '#fbf8f1', 'village: a stop, no seal'),
       ('line', LAND['steppe'], 'steppe road'), ('line', LAND['desert'], 'desert road'), ('line', LAND['mountains'], 'mountain road'),
       ('dash', '#1f5f8b', 'boat: city to city, free, one team a round')]
x = 20
for kind, c, t in leg:
    y = H - 22
    if kind == 'rect': s.append(f'<rect x="{x}" y="{y-14}" width="14" height="14" rx="2" fill="{c}"/>')
    elif kind == 'circle': s.append(f'<circle cx="{x+7}" cy="{y-7}" r="6" fill="{c}" stroke="#2b2118" stroke-width="2"/>')
    else: s.append(f'<line x1="{x}" y1="{y-7}" x2="{x+24}" y2="{y-7}" stroke="{c}" stroke-width="4" {"stroke-dasharray=\"8 5\"" if kind == "dash" else ""}/>')
    s.append(f'<text x="{x+30}" y="{y-2}" font-size="13" fill="#333">{t}</text>')
    x += 44 + len(t) * 7
s.append('</svg>')
open(sys.argv[1], 'w').write('\n'.join(s))

# graph check
adj = {k: set() for k in NODES}
for a, b, *_ in ROADS + WATER:
    adj[a].add(b); adj[b].add(a)
print('cities', len(CITIES), 'villages', len(VILLAGES), 'roads', len(ROADS), 'water', len(WATER))
print('dead ends', [k for k, v in adj.items() if len(v) < 2])
print('degree', sorted(((len(v), k) for k, v in adj.items()), reverse=True)[:6])
from collections import deque
def dist(src, edges):
    a = {k: set() for k in NODES}
    for e in edges: a[e[0]].add(e[1]); a[e[1]].add(e[0])
    d = {src: 0}; q = deque([src])
    while q:
        u = q.popleft()
        for v in a[u]:
            if v not in d: d[v] = d[u] + 1; q.append(v)
    return d
land_only = dist(START, ROADS); with_water = dist(START, ROADS + WATER)
print('journeys from start to each city: land only / with boats')
print({c: (land_only.get(c), with_water.get(c)) for c in CITIES})
