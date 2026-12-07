"""Real 1340 map of the caravan region from Natural Earth (public domain). Usage: realmap.py OUT.svg [--game]"""
import json, math, sys
NE = '/Users/bartslot/BartsAutomation/BartsDev/apps/historyportal.eu/storage/app/naturalearth/'
GEO = '/private/tmp/claude-501/-Users-bartslot-BartsAutomation-BartsDev-apps-historyportal-eu/d37835db-f3db-40d8-ba1d-ce7cff75621a/scratchpad/geo/'
out, game = sys.argv[1], '--game' in sys.argv
L0, L1, B0, B1, K = 32.0, 84.0, 35.5, 51.0, 46.0
CX = math.cos(math.radians(43))
W, H = round((L1 - L0) * CX * K), round((B1 - B0) * K)
P = lambda lng, lat: ((lng - L0) * CX * K, (B1 - lat) * K)

def ring(pts, close=True):
    d = 'M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in (P(*p[:2]) for p in pts))
    return d + ('Z' if close else '')

def polys(f):
    g = f['geometry']
    return g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]

def near(pts, m=6):
    return any(L0 - m <= p[0] <= L1 + m and B0 - m <= p[1] <= B1 + m for p in pts)

svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H+70}" width="{W}" height="{H+70}" font-family="Georgia, serif">',
       f'<defs><clipPath id="c"><rect width="{W}" height="{H}"/></clipPath></defs>',
       f'<rect width="{W}" height="{H+70}" fill="#fbf8f1"/><g clip-path="url(#c)"><rect width="{W}" height="{H}" fill="#b9d3e2"/>']
land = json.load(open(NE + 'ne_50m_land.geojson'))
for f in land['features']:
    for p in polys(f):
        if near(p[0]):
            svg.append(f'<path d="{" ".join(ring(r) for r in p)}" fill="#efe6cc" fill-rule="evenodd" stroke="#8aa9bb" stroke-width="1"/>')
# Lakes as they were (no Soviet reservoirs, no shrunken Aral, no modern Sarygamysh); the Aral at its historic size.
KEEP = {'Lake Balkhash', 'Issyk-Kul', 'Lake Sevan', 'Lake Urmia', 'Lake Van', 'Alaköl', 'Lake Tuz'}
lakes = [f for f in json.load(open(NE + 'ne_50m_lakes.geojson'))['features'] if f['properties'].get('name') in KEEP]
lakes += [f for f in json.load(open(GEO + 'ne_10m_lakes_historic.geojson'))['features'] if f['properties'].get('name') == 'Aral Sea']
for f in lakes:
    for p in polys(f):
        svg.append(f'<path d="{" ".join(ring(r) for r in p)}" fill="#b9d3e2" fill-rule="evenodd" stroke="#8aa9bb" stroke-width="1"/>')
RIVERS = {'Volga', 'Don', 'Ural', 'Amu  Darya', 'Syr  Darya', 'Zarafshon', 'Kura', 'Aras', 'Kuban', 'Ile', 'Naryn', 'Aksu',
          'Tarim', 'Yarkant', 'Panj', 'Atrek', 'Sefid', 'Dnipro', 'Donets', 'Tobol', 'Kashgar', 'Toxkan'}
for f in json.load(open(GEO + 'ne_10m_rivers_lake_centerlines.geojson'))['features']:
    g = f['geometry']
    if not g or f['properties'].get('name') not in RIVERS:
        continue
    for line in (g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]):
        if near(line, 1):
            svg.append(f'<path d="{ring(line, False)}" fill="none" stroke="#6f9fbf" stroke-width="1.6"/>')
for f in json.load(open(NE + 'ne_10m_geography_regions_elevation_points.geojson'))['features']:
    lng, lat = f['geometry']['coordinates'][:2]
    if L0 <= lng <= L1 and B0 <= lat <= B1 and (f['properties'].get('elevation') or 0) >= 3000:
        x, y = P(lng, lat)
        svg.append(f'<path d="M{x-6:.1f},{y+5:.1f}L{x:.1f},{y-6:.1f}L{x+6:.1f},{y+5:.1f}Z" fill="#a08c72" opacity=".8"/>')

def label(text, lng, lat, size, fill, italic=True, spacing=3):
    x, y = P(lng, lat)
    st = 'italic' if italic else 'normal'
    svg.append(f'<text x="{x:.0f}" y="{y:.0f}" font-size="{size}" fill="{fill}" font-style="{st}" letter-spacing="{spacing}" text-anchor="middle">{text}</text>')

for t, lng, lat in [('BLACK SEA', 34.5, 43.2), ('Sea of Azov', 36.6, 46.0), ('CASPIAN SEA', 50.9, 41.6), ('ARAL SEA', 59.9, 45.0),
                    ('L. Balkhash', 74.5, 46.6), ('Issyk-Kul', 77.4, 42.0)]:
    label(t, lng, lat, 15 if t.isupper() else 12, '#4f7d99')
for t, lng, lat in [('Volga', 46.0, 48.6), ('Ural R.', 51.6, 49.3), ('Amu Darya', 62.4, 40.3), ('Syr Darya', 66.6, 44.0), ('Don', 41.4, 49.3)]:
    label(t, lng, lat, 12, '#4f7d99', spacing=0)
for t, lng, lat in [('CAUCASUS', 44.2, 42.0), ('ELBURZ', 52.3, 35.9), ('KOPET DAG', 58.0, 37.7), ('PAMIR', 73.6, 38.3),
                    ('TIAN SHAN', 78.6, 42.6), ('HINDU KUSH', 69.5, 35.8), ('KARATAU', 69.6, 43.7)]:
    label(t, lng, lat, 13, '#7a6650')
for t, lng, lat in [('KARAKUM', 60.0, 38.8), ('KYZYLKUM', 64.0, 42.4), ('USTYURT PLATEAU', 56.0, 43.3), ('BETPAK-DALA', 70.0, 45.6),
                    ('MOYUNKUM', 72.4, 44.2), ('KIPCHAK STEPPE', 58.0, 48.6), ('TAKLAMAKAN', 82.0, 38.6)]:
    label(t, lng, lat, 13, '#a3824f')
for t, lng, lat in [('Khwarazm oasis', 60.3, 41.0), ('Ferghana valley', 71.6, 40.5)]:
    label(t, lng, lat, 11, '#6d8a4f', spacing=0)

sys.path.insert(0, '')
TOWNS = {  # CaravanBoard::CITIES (game towns, v3 spec M1)
    'caffa': ('Caffa', 35.38, 45.03), 'tana': ('Tana', 39.42, 47.11), 'astrakhan': ('Astrakhan', 48.03, 46.35),
    'saray': ('Saray', 47.40, 47.15), 'saraichuk': ('Saraichuk', 51.73, 47.47), 'urgench': ('Urgench', 59.16, 42.33),
    'otrar': ('Otrar', 68.30, 42.85), 'merv': ('Merv', 61.84, 37.66), 'bukhara': ('Bukhara', 64.42, 39.77),
    'chach': ('Chach', 69.28, 41.31), 'taraz': ('Taraz', 71.37, 42.90), 'samarkand': ('Samarkand', 66.98, 39.67),
    'almaliq': ('Almaliq', 80.85, 44.05), 'kashgar': ('Kashgar', 75.99, 39.47), 'aksu': ('Aksu', 80.26, 41.17),
    'derbent': ('Derbent', 48.29, 42.06), 'baku': ('Baku', 49.87, 40.41), 'mangyshlak': ('Mangyshlak', 51.20, 44.00),
    'astarabad': ('Astarabad', 54.43, 36.84)}
OTHERS = {'shamakhi': ('Shamakhi', 48.64, 40.63), 'tabriz': ('Tabriz', 46.29, 38.08), 'sultaniya': ('Sultaniya', 48.79, 36.43)}
LAND = {'steppe': '#b49a5e', 'desert': '#d88b3a', 'mountains': '#7b5b45'}
if game:
    import re
    src = open('/Users/bartslot/BartsAutomation/BartsDev/apps/historyportal.eu/.claude/worktrees/teacher-results/app/Services/Caravan/V3/CaravanBoard.php').read()
    for a, b, land_ in re.findall(r"'a' => '(\w+)', 'b' => '(\w+)', 'land' => '(\w+)'", src):
        (x1, y1), (x2, y2) = P(*TOWNS[a][1:]), P(*TOWNS[b][1:])
        svg.append(f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{LAND[land_]}" stroke-width="3" opacity=".75"/>')
    for a, b in re.findall(r"\['id' => '[\w-]+', 'a' => '(\w+)', 'b' => '(\w+)'\]", src):
        (x1, y1), (x2, y2) = P(*TOWNS[a][1:]), P(*TOWNS[b][1:])
        svg.append(f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="#1f5f8b" stroke-width="2.5" stroke-dasharray="6 5"/>')
    NEW_ROADS = [('derbent', 'baku', 'steppe'), ('mangyshlak', 'urgench', 'desert'),
                 ('astarabad', 'merv', 'desert'), ('astarabad', 'urgench', 'desert')]
    NEW_BOATS = [('astrakhan', 'derbent'), ('derbent', 'baku'), ('baku', 'mangyshlak'), ('baku', 'astarabad')]
    for a, b, land_ in NEW_ROADS:
        (x1, y1), (x2, y2) = P(*TOWNS[a][1:]), P(*TOWNS[b][1:])
        svg.append(f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="#c0392b" stroke-width="8" opacity=".25"/>')
        svg.append(f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{LAND[land_]}" stroke-width="3.5"/>')
    for a, b in NEW_BOATS:
        (x1, y1), (x2, y2) = P(*TOWNS[a][1:]), P(*TOWNS[b][1:])
        off = 7 if (a, b) == ('derbent', 'baku') else 0
        svg.append(f'<line x1="{x1+off:.0f}" y1="{y1:.0f}" x2="{x2+off:.0f}" y2="{y2:.0f}" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>')
for d, colour, r in [(OTHERS, '#8c8c8c', 4), (TOWNS, '#2b2118', 5)]:
    for key, (name, lng, lat) in d.items():
        x, y = P(lng, lat)
        svg.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r+ (2 if key == "tana" else 0)}" fill="{colour if key != "tana" else "#c0392b"}" stroke="#fbf8f1" stroke-width="1.5"/>')
        dy = 18 if key in ('astrakhan', 'caffa', 'merv', 'samarkand', 'kashgar', 'shamakhi', 'sultaniya', 'baku', 'tana', 'derbent', 'astarabad') else -9
        svg.append(f'<text x="{x:.0f}" y="{y+dy:.0f}" font-size="{13 if d is TOWNS else 12}" fill="{colour}" text-anchor="middle" font-weight="{"bold" if d is TOWNS else "normal"}" paint-order="stroke" stroke="#efe6cc" stroke-width="3">{name}</text>')
svg.append('</g>')
leg = [('#2b2118', 'circle', 'game town (v3 spec)'), ('#8c8c8c', 'circle', 'real town of 1340, not in the game'), ('#a08c72', 'tri', 'peak over 3,000 m')]
if game:
    leg += [('#b49a5e', 'line', 'steppe road'), ('#d88b3a', 'line', 'desert road'), ('#7b5b45', 'line', 'mountain road'),
            ('#1f5f8b', 'dash', 'boat (v3 spec)'), ('#c0392b', 'dash', 'NEW boat'), ('#e8b4ad', 'line', 'NEW road (halo)')]
x = 20
for colour, kind, text in leg:
    y = H + 38
    if kind == 'circle': svg.append(f'<circle cx="{x+6}" cy="{y-5}" r="5" fill="{colour}"/>')
    elif kind == 'tri': svg.append(f'<path d="M{x},{y}L{x+6},{y-11}L{x+12},{y}Z" fill="{colour}"/>')
    else:
        da = {'line': '', 'dash': 'stroke-dasharray="6 5"', 'dot': 'stroke-dasharray="2 6" stroke-linecap="round"'}[kind]
        svg.append(f'<line x1="{x}" y1="{y-5}" x2="{x+22}" y2="{y-5}" stroke="{colour}" stroke-width="3" {da}/>')
    svg.append(f'<text x="{x+28}" y="{y}" font-size="13" fill="#333">{text}</text>')
    x += 40 + len(text) * 7
svg.append(f'<text x="{W-20}" y="{H+60}" font-size="11" fill="#777" text-anchor="end">Natural Earth (public domain). Aral Sea at its historic size; modern reservoirs left out. Equirectangular, 43° N.</text>')
svg.append('</svg>')
open(out, 'w').write('\n'.join(svg))
print(out, W, H)
