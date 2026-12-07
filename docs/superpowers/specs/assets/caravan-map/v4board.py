"""Caravan v4 board draft: Bart's playtest map (2026-12-05) redrawn on the real 1340 map. A ring of lands around the
Caspian; between each two neighbouring lands three routes (inland road, coast road, sea). Every road space has one land
and costs one card of it: steppe = horse, desert = camel, mountains = donkey, water = boat. Towns are free to enter.
Rivers carry a ferry downstream only. Usage: v4board.py OUT.svg  (prints trip lengths for the objectives)"""
import json, math, sys
from collections import deque

# Towns: name, kind (city = walled square: animals, protection, sells goods; village = walled round: animals,
# protection), lon, lat, goods bought here. Coordinates from realmap.py (real places of 1340).
TOWNS = {
    'astrakhan': ('Astrakhan', 'city', 48.03, 46.35, 'glass'), 'saray': ('Saray', 'village', 46.75, 47.85, 'glass'),
    'saraichuk': ('Saraichuk', 'village', 51.73, 47.47, None), 'derbent': ('Derbent', 'city', 48.29, 42.06, None),
    'shamakhi': ('Shamakhi', 'village', 48.64, 40.63, 'silk'), 'baku': ('Baku', 'village', 49.87, 40.41, None),
    'tabriz': ('Tabriz', 'city', 46.29, 38.08, 'spices'), 'ardabil': ('Ardabil', 'village', 48.29, 38.25, None),
    'rasht': ('Rasht', 'village', 49.58, 37.28, 'silk'), 'sultaniya': ('Sultaniya', 'village', 48.79, 36.43, 'spices'),
    'astarabad': ('Astarabad', 'village', 54.43, 36.84, None), 'urgench': ('Urgench', 'city', 59.16, 42.33, None),
    'mangyshlak': ('Mangyshlak', 'village', 51.05, 44.25, None)}
START = 'astrakhan'  # only for the report: how long the trips are when everyone starts in Astrakhan instead
SEA = {'north-sea': (49.6, 45.4), 'middle-sea': (50.3, 42.4), 'south-sea': (51.2, 38.9)}
# Routes: a, b, one character per road space between them ('.' a road space: its land is the land it stands on on the
# map; 'r' a river space with the ferry, a -> b only), and a bend (perpendicular offset in px of the curve's middle) where straight lines would cross.
ROUTES = [
    # 1 Kipchak steppe
    ('saray', 'astrakhan', '.', -30), ('saray', 'astrakhan', 'r', 30), ('astrakhan', 'saraichuk', '.', 0),
    # steppe -> Caucasus: coast road, inland road, sea
    ('astrakhan', 'derbent', '..', 210), ('saray', 'shamakhi', '...', 300),
    # 2 Caucasus
    ('derbent', 'shamakhi', '.', 0), ('derbent', 'baku', '.', 10), ('shamakhi', 'baku', '.', 0),
    # Caucasus -> Persia: mountains, the Mughan steppe, sea
    ('shamakhi', 'tabriz', '..', 0), ('baku', 'ardabil', '.', -20),
    # 3 Persia
    ('tabriz', 'ardabil', '.', 0), ('ardabil', 'rasht', '.', 0), ('tabriz', 'sultaniya', '.', 30), ('rasht', 'sultaniya', '.', 0),
    # Persia -> the desert: Elburz coast, the Khorasan road, sea
    ('rasht', 'astarabad', '..', 100), ('sultaniya', 'astarabad', '..', 105),
    # 4 the desert (Ustyurt, Karakum, Khwarazm): the Dehistan road from Astarabad to Khwarazm, the Ustyurt road
    ('astarabad', 'urgench', '...', 0),
    ('urgench', 'mangyshlak', '..', 0),
    # desert -> steppe: the caravan road (Pegolotti's Saraichuk - Urgench), the coast, sea
    ('urgench', 'saraichuk', '...', 70), ('mangyshlak', 'saraichuk', '..', 240),
    # 5 Caspian Sea: every lane is one water space away from the next
    ('astrakhan', 'north-sea', '', 0), ('saraichuk', 'north-sea', '', 0), ('mangyshlak', 'north-sea', '', 0),
    ('north-sea', 'middle-sea', '', 0), ('derbent', 'middle-sea', '', 0), ('baku', 'middle-sea', '', 0),
    ('mangyshlak', 'middle-sea', '', 0), ('middle-sea', 'south-sea', '', 0), ('baku', 'south-sea', '', 0),
    ('rasht', 'south-sea', '', 0), ('astarabad', 'south-sea', '', 0)]
# Objectives: buy the good at X, deliver it to the city Y on the other side of the sea.
# Each team sets out from its X (draft). Every Y is a far market (6 or more moves from the good's nearest source), so
# every objective pays the same; X -> Y is 7 to 11 moves by land, 4 to 7 with boats.
OBJECTIVES = [('silk', 'rasht', 'urgench'), ('silk', 'shamakhi', 'urgench'), ('spices', 'tabriz', 'urgench'),
              ('spices', 'tabriz', 'astrakhan'), ('spices', 'sultaniya', 'urgench'), ('spices', 'sultaniya', 'astrakhan'),
              ('glass', 'saray', 'tabriz'), ('glass', 'astrakhan', 'tabriz')]
CARD = {'s': 'horse', 'd': 'camel', 'm': 'donkey', 'w': 'boat', 'r': 'ferry'}
# Bandit regions, numbered for the die (Bart, 2026-12-05: bandits block a region, so its routes close and teams go
# round). Each region holds the land routes of one stretch of the ring. Whichever region the bandits hold, every town can
# still be reached another way: through another region or by sea. No bandits on the sea or the ferry.
REGIONS = {1: ('VOLGA', [('saray', 'astrakhan'), ('astrakhan', 'saraichuk')]),
           2: ('TEREK', [('astrakhan', 'derbent'), ('saray', 'shamakhi'), ('derbent', 'shamakhi')]),
           3: ('SHIRVAN', [('derbent', 'baku'), ('shamakhi', 'baku'), ('shamakhi', 'tabriz'), ('baku', 'ardabil')]),
           4: ('AZERBAIJAN', [('tabriz', 'ardabil'), ('ardabil', 'rasht'), ('tabriz', 'sultaniya'), ('rasht', 'sultaniya')]),
           5: ('MAZANDARAN', [('rasht', 'astarabad'), ('sultaniya', 'astarabad'), ('astarabad', 'urgench')]),
           6: ('USTYURT', [('urgench', 'mangyshlak'), ('urgench', 'saraichuk'), ('mangyshlak', 'saraichuk')])}
REGION_LABEL = {1: (49.4, 48.05), 2: (44.15, 42.95), 3: (44.4, 40.25), 4: (43.9, 36.9), 5: (57.0, 37.6), 6: (56.4, 46.3)}
REGION_COL = {1: '#7b4fa0', 2: '#d2691e', 3: '#1f8a7a', 4: '#5d4037', 5: '#c0392b', 6: '#4a5a6a'}


def inside(pt, poly):
    x, y, hit = pt[0], pt[1], False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
            hit = not hit
    return hit


def land_at(pt):
    for l in ('m', 'd'):
        if any(inside(pt, [P(*q) for q in poly]) for poly in AREAS[l]):
            return l
    return 's'


def layout():
    """Every route as its chain of nodes, with the position and land of each road space."""
    xy = {k: P(*v[2:4]) for k, v in TOWNS.items()} | {k: P(*v) for k, v in SEA.items()}
    land, chains = {k: None for k in TOWNS} | {k: 'w' for k in SEA}, []
    for i, (a, b, lands, bend) in enumerate(ROUTES):
        c = curve(xy[a], xy[b], bend)
        chain = [a] + [f'{a}-{b}-{i}-{j}' for j in range(len(lands))] + [b]
        for j, l in enumerate(lands):
            xy[chain[j + 1]] = on(xy[a], c, xy[b], (j + 1) / (len(lands) + 1))
            land[chain[j + 1]] = 'r' if l == 'r' else land_at(xy[chain[j + 1]])
        chains.append((chain, c, lands))
    return xy, land, chains


def regions():
    """The region number of every road space (sea, ferry and towns have none)."""
    _, _, chains = layout()
    by_route = {pair: r for r, (_, pairs) in REGIONS.items() for pair in pairs}
    out = {}
    for chain, _, lands in chains:
        r = by_route.get((chain[0], chain[-1]))
        for n, l in zip(chain[1:-1], lands):
            if r and l != 'r':
                out[n] = r
    return out


def graph():
    """Nodes: towns, sea spaces and one node per road space. Edges a -> b; rivers one way."""
    _, land, chains = layout()
    edges = {}
    add = lambda a, b: edges.setdefault(a, []).append(b)
    for chain, _, lands in chains:
        for x, y in zip(chain, chain[1:]):
            add(x, y)
            if 'r' not in lands:
                add(y, x)
    return land, edges


def path(edges, a, b):
    prev, q = {a: None}, deque([a])
    while q:
        n = q.popleft()
        for m in edges.get(n, []):
            if m not in prev:
                prev[m] = n
                q.append(m)
    out = [b]
    while prev[out[-1]] is not None:
        out.append(prev[out[-1]])
    return out[::-1]


def report():
    land, edges = graph()
    print('road spaces:', sum(1 for n, l in land.items() if l and n not in SEA), 'sea spaces:', len(SEA), 'towns:', len(TOWNS))
    xy, _, _ = layout()
    shores = [[[P(*q[:2]) for q in r] for r in p] for f in json.load(open(NE + 'ne_50m_land.geojson'))['features'] for p in polys(f) if near(p[0])]
    dry = lambda pt: any(inside(pt, sh[0]) and not any(inside(pt, hole) for hole in sh[1:]) for sh in shores)
    wet = [n for n, l in land.items() if l in ('s', 'd', 'm') and not dry(xy[n])]
    print('road spaces in the water:', wet or 'none')
    for good, x, y in OBJECTIVES:
        p = path(edges, START, x)[:-1] + path(edges, x, y)
        cards = {}
        for n in p[1:]:
            if land[n]:
                cards[CARD[land[n]]] = cards.get(CARD[land[n]], 0) + 1
        land_only = {k: v for k, v in land.items() if v != 'w'}
        e2 = {n: [m for m in ms if land.get(m) != 'w'] for n, ms in edges.items() if land.get(n) != 'w'}
        dry = len(path(e2, START, x)) - 1 + len(path(e2, x, y)) - 1
        xy_dry = len(path(e2, x, y)) - 1
        print(f'{good:7} {x:>9}->{y:<9} from start {len(p) - 1:2} moves ({dry:2} without boats); X->Y alone {len(path(edges, x, y)) - 1:2} ({xy_dry:2} without boats) {cards}')


# --- drawing ---------------------------------------------------------------------------------------------------
NE = '/Users/bartslot/BartsAutomation/BartsDev/apps/historyportal.eu/storage/app/naturalearth/'
GEO = '/private/tmp/claude-501/-Users-bartslot-BartsAutomation-BartsDev-apps-historyportal-eu/d37835db-f3db-40d8-ba1d-ce7cff75621a/scratchpad/geo/'  # 10m rivers, historic Aral (realmap.py)
L0, L1, B0, B1, K = 43.6, 61.6, 35.7, 48.4, 80.0
CX = math.cos(math.radians(42))
W, H = round((L1 - L0) * CX * K), round((B1 - B0) * K)
P = lambda lng, lat: ((lng - L0) * CX * K, (B1 - lat) * K)
COL = {'s': '#5f9e4a', 'd': '#d9a520', 'm': '#c9567d', 'w': '#3f7fbf', 'r': '#3f7fbf'}   # Bart's colours: green, yellow, pink, blue
TINT = {'s': '#dfeccf', 'd': '#f6e7a8', 'm': '#f1d0dc', 'w': '#bcd7ee'}
GLYPH = {'s': 'H', 'd': 'C', 'm': 'D', 'w': 'B', 'r': '>'}
# Land areas as lon/lat outlines (rough, after the real map); the rest of the land is steppe.
AREAS = {
    'm': [[(43.6, 43.3), (45.5, 43.1), (46.8, 43.0), (47.6, 42.9), (48.2, 42.3), (48.7, 41.6), (49.2, 41.0), (49.4, 40.7), (48.2, 40.4), (46.8, 40.6), (45.2, 40.9), (43.6, 41.2)],
          [(43.6, 39.6), (45.6, 39.2), (47.2, 39.0), (48.6, 38.9), (48.9, 38.4), (49.3, 37.4), (50.4, 36.9), (52.0, 36.7), (53.9, 36.75),
           (54.8, 37.2), (56.5, 37.9), (58.4, 38.4), (60.4, 37.4), (60.8, 36.6), (60.8, 35.7), (43.6, 35.7)]],
    'd': [[(51.0, 43.5), (52.6, 42.6), (53.6, 41.5), (53.7, 40.2), (53.2, 39.2), (54.0, 37.5), (56.0, 38.5), (58.2, 38.9), (60.3, 38.0),
           (61.5, 36.6), (63.2, 37.4), (64.8, 38.6), (65.2, 40.0), (65.2, 43.6), (62.4, 44.6), (60.6, 43.1), (59.2, 43.4), (58.4, 45.4),
           (56.4, 46.0), (54.0, 45.6), (52.6, 45.3), (51.4, 44.9)]]}
OASES = [[(58.4, 41.2), (59.9, 41.0), (61.0, 41.8), (60.4, 42.9), (59.0, 42.9), (58.2, 42.1)], [(61.3, 37.2), (62.4, 37.3), (62.4, 38.0), (61.4, 38.0)]]
LABELS = [('KIPCHAK STEPPE', 55.0, 47.6, '#3e6b30'), ('CAUCASUS', 45.1, 41.6, '#8e2f52'), ('PERSIA', 47.2, 36.1, '#8e2f52'),
          ('Karakum', 59.4, 38.9, '#8a6a10'), ('USTYURT', 55.9, 42.6, '#8a6a10'), ('CASPIAN SEA', 51.2, 41.0, '#2c5f8f'), ('ARAL SEA', 59.9, 45.0, '#2c5f8f'),
          ('Mughan steppe', 46.6, 39.75, '#3e6b30'), ('Khwarazm', 60.3, 41.4, '#3e6b30')]


def polys(f):
    g = f['geometry']
    return g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]


def ring(pts, close=True):
    return 'M' + 'L'.join('%.1f,%.1f' % P(*p[:2]) for p in pts) + ('Z' if close else '')


def near(pts, m=4):
    return any(L0 - m <= p[0] <= L1 + m and B0 - m <= p[1] <= B1 + m for p in pts)


def convex_hull(pts):
    pts = sorted(set(pts))
    cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lower, upper = [], []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def curve(a, b, bend):
    (x1, y1), (x2, y2) = a, b
    dx, dy = x2 - x1, y2 - y1
    n = math.hypot(dx, dy) or 1
    return (x1 + x2) / 2 - dy / n * bend, (y1 + y2) / 2 + dx / n * bend


def on(a, c, b, t):
    return ((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1])


def draw(out):
    xy, land, chains = layout()
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H + 200}" width="{W}" height="{H + 200}" font-family="Georgia, serif">',
         f'<defs><clipPath id="c"><rect width="{W}" height="{H}"/></clipPath></defs>',
         f'<rect width="{W}" height="{H + 200}" fill="#fbf8f1"/><g clip-path="url(#c)"><rect width="{W}" height="{H}" fill="{TINT["w"]}"/>']
    land_paths = []
    for f in json.load(open(NE + 'ne_50m_land.geojson'))['features']:
        for p in polys(f):
            if near(p[0]):
                land_paths.append(' '.join(ring(r) for r in p))
    s.append(f'<clipPath id="land"><path d="{" ".join(land_paths)}"/></clipPath>')
    s.append(f'<g clip-path="url(#land)"><rect width="{W}" height="{H}" fill="{TINT["s"]}"/>')
    for l, shapes in AREAS.items():
        for sh in shapes:
            s.append(f'<path d="{ring(sh)}" fill="{TINT[l]}"/>')
    for sh in OASES:
        s.append(f'<path d="{ring(sh)}" fill="#cfe5b8"/>')
    s.append('</g>')
    s.append(f'<path d="{" ".join(land_paths)}" fill="none" stroke="#7aa3c4" stroke-width="1.4"/>')
    for f in json.load(open(NE + 'ne_50m_lakes.geojson'))['features']:
        if f['properties'].get('name') in ('Lake Urmia', 'Lake Sevan'):
            for p in polys(f):
                s.append(f'<path d="{" ".join(ring(r) for r in p)}" fill="{TINT["w"]}" stroke="#7aa3c4"/>')
    for f in json.load(open(GEO + 'ne_10m_lakes_historic.geojson'))['features']:
        if f['properties'].get('name') == 'Aral Sea':
            for p in polys(f):
                s.append(f'<path d="{" ".join(ring(r) for r in p)}" fill="{TINT["w"]}" stroke="#7aa3c4"/>')
    for f in json.load(open(GEO + 'ne_10m_rivers_lake_centerlines.geojson'))['features']:
        g = f['geometry']
        if g and f['properties'].get('name') in ('Volga', 'Ural', 'Amu  Darya', 'Kura', 'Aras', 'Atrek', 'Sefid'):
            for line in (g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]):
                if near(line, 1):
                    s.append(f'<path d="{ring(line, False)}" fill="none" stroke="#5b93c4" stroke-width="2"/>')
    for t, lng, lat, c in LABELS:
        x, y = P(lng, lat)
        big = t.isupper()
        s.append(f'<text x="{x:.0f}" y="{y:.0f}" font-size="{20 if big else 14}" fill="{c}" font-style="italic" letter-spacing="{3 if big else 1}" text-anchor="middle" opacity=".9">{t}</text>')
    # Bandit regions: a broad band in the region's colour under each of its roads, and its die number.
    by_route = {pair: r for r, (_, pairs) in REGIONS.items() for pair in pairs}
    for chain, c, lands in chains:
        r = by_route.get((chain[0], chain[-1]))
        if r and 'r' not in lands:
            (x1, y1), (x2, y2) = xy[chain[0]], xy[chain[-1]]
            s.append(f'<path d="M{x1:.1f},{y1:.1f} Q{c[0]:.1f},{c[1]:.1f} {x2:.1f},{y2:.1f}" fill="none" stroke="{REGION_COL[r]}" stroke-width="22" stroke-linecap="round" opacity=".38"/>')
    for r, (name, _) in REGIONS.items():
        lx, ly = P(*REGION_LABEL[r])
        s.append(f'<circle cx="{lx:.1f}" cy="{ly:.1f}" r="15" fill="{REGION_COL[r]}"/><text x="{lx:.1f}" y="{ly + 6:.1f}" font-size="17" font-weight="bold" fill="#fff" text-anchor="middle">{r}</text>')
        s.append(f'<text x="{lx + 22:.1f}" y="{ly + 6:.1f}" font-size="15" font-weight="bold" letter-spacing="2" fill="{REGION_COL[r]}" paint-order="stroke" stroke="#fbf8f1" stroke-width="4">{name}</text>')
    # Routes and their spaces.
    spaces = []
    for chain, c, lands in chains:
        a, b = chain[0], chain[-1]
        sea = not lands
        river = 'r' in lands
        stroke = '#3f7fbf' if (sea or river) else '#3b2f25'
        dash = 'stroke-dasharray="8 6"' if sea else ''
        s.append(f'<path d="M{xy[a][0]:.1f},{xy[a][1]:.1f} Q{c[0]:.1f},{c[1]:.1f} {xy[b][0]:.1f},{xy[b][1]:.1f}" fill="none" stroke="{stroke}" stroke-width="{3 if river else 2.4}" {dash} opacity=".85"/>')
        spaces += [(xy[n], land[n]) for n in chain[1:-1]]
    for (x, y), l in spaces:
        if l == 'r':
            s.append(f'<path d="M{x - 12:.1f},{y:.1f}L{x:.1f},{y - 12:.1f}L{x + 12:.1f},{y:.1f}L{x:.1f},{y + 12:.1f}Z" fill="#fff" stroke="{COL[l]}" stroke-width="3"/>')
            s.append(f'<text x="{x:.1f}" y="{y + 5:.1f}" font-size="13" font-weight="bold" fill="{COL[l]}" text-anchor="middle">F</text>')
            continue
        s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="13" fill="{COL[l]}" stroke="#fff" stroke-width="2.5"/>')
        s.append(f'<text x="{x:.1f}" y="{y + 5:.1f}" font-size="13" font-weight="bold" fill="#fff" text-anchor="middle">{GLYPH[l]}</text>')
    for k, (x, y) in ((k, xy[k]) for k in SEA):
        s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="16" fill="{COL["w"]}" stroke="#fff" stroke-width="3"/>')
        s.append(f'<text x="{x:.1f}" y="{y + 5:.1f}" font-size="14" font-weight="bold" fill="#fff" text-anchor="middle">B</text>')
    # Towns: cities walled and square, villages walled and round.
    GOOD_RIGHT = {'rasht'}
    NAME_AT = {'sultaniya': (-20, 5, 'end')}
    GOODC = {'silk': '#7b3fa0', 'spices': '#c0392b', 'glass': '#1f8a8a'}
    for k, (name, kind, lng, lat, good) in TOWNS.items():
        x, y = xy[k]
        if kind == 'city':
            s.append(f'<rect x="{x - 17:.1f}" y="{y - 17:.1f}" width="34" height="34" fill="#fbf8f1" stroke="#2b2118" stroke-width="5" stroke-dasharray="7 3"/>')
        else:
            s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="13" fill="#fbf8f1" stroke="#2b2118" stroke-width="4" stroke-dasharray="5 2.5"/>')
        dx, dy, anchor = NAME_AT.get(k, (0, -26 if kind == 'city' else -21, 'middle'))
        s.append(f'<text x="{x + dx:.1f}" y="{y + dy:.1f}" font-size="{17 if kind == "city" else 14}" font-weight="{"bold" if kind == "city" else "normal"}" fill="#2b2118" text-anchor="{anchor}" paint-order="stroke" stroke="#fbf8f1" stroke-width="4">{name}</text>')
        if good:
            gx, gy = (x + 44, y + 16) if k in GOOD_RIGHT else (x, y + (36 if kind == 'city' else 30))
            s.append(f'<text x="{gx:.1f}" y="{gy:.1f}" font-size="12" font-style="italic" fill="{GOODC[good]}" text-anchor="middle" paint-order="stroke" stroke="#fbf8f1" stroke-width="4">sells {good}</text>')
    s.append('</g>')
    # Legend.
    y0 = H + 34
    items = [('s', 'steppe: horse'), ('d', 'desert: camel'), ('m', 'mountains: donkey'), ('w', 'water: boat')]
    x = 24
    for l, t in items:
        s.append(f'<circle cx="{x + 12}" cy="{y0}" r="12" fill="{COL[l]}"/><text x="{x + 12}" y="{y0 + 5}" font-size="12" font-weight="bold" fill="#fff" text-anchor="middle">{GLYPH[l]}</text>')
        s.append(f'<text x="{x + 32}" y="{y0 + 5}" font-size="15" fill="#2b2118">{t}</text>')
        x += 60 + len(t) * 8
    s.append(f'<path d="M{x},{y0}L{x + 12},{y0 - 12}L{x + 24},{y0}L{x + 12},{y0 + 12}Z" fill="#fff" stroke="#3f7fbf" stroke-width="3"/><text x="{x + 12}" y="{y0 + 5}" font-size="12" font-weight="bold" fill="#3f7fbf" text-anchor="middle">F</text>')
    s.append(f'<text x="{x + 34}" y="{y0 + 5}" font-size="15" fill="#2b2118">ferry, downstream only</text>')
    y1 = y0 + 44
    s.append(f'<rect x="24" y="{y1 - 14}" width="28" height="28" fill="#fbf8f1" stroke="#2b2118" stroke-width="4" stroke-dasharray="6 3"/><text x="62" y="{y1 + 5}" font-size="15" fill="#2b2118">walled city: animals, protection, buys goods</text>')
    s.append(f'<circle cx="430" cy="{y1}" r="12" fill="#fbf8f1" stroke="#2b2118" stroke-width="4" stroke-dasharray="5 2.5"/><text x="452" y="{y1 + 5}" font-size="15" fill="#2b2118">walled village: animals, protection</text>')
    s.append(f'<text x="24" y="{y1 + 40}" font-size="15" fill="#2b2118">Every space costs one card of its land; towns are free. Each team sets out from the X on its objective card.</text>')
    s.append(f'<circle cx="38" cy="{y1 + 70}" r="13" fill="#1f8a7a"/><text x="38" y="{y1 + 76}" font-size="15" font-weight="bold" fill="#fbf8f1" text-anchor="middle">3</text><text x="62" y="{y1 + 75}" font-size="15" fill="#2b2118">bandit region (roads in its colour): while the bandits hold it, its roads are closed. No bandits at sea or on the ferry.</text>')
    s.append(f'<text x="24" y="{y1 + 108}" font-size="13" fill="#6b5d4f">Draft for Caravan v4, after Bart\'s playtest map. Real coasts, rivers and towns of 1340 (Natural Earth, public domain). Three routes between neighbouring lands: inland, coast, sea.</text>')
    s.append('</svg>')
    open(out, 'w').write('\n'.join(s))


if __name__ == '__main__':
    report()
    if len(sys.argv) > 1:
        draw(sys.argv[1])
        print(sys.argv[1], W, H)
