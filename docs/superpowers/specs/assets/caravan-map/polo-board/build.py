"""Draw the towns, roads, sea lanes and the Tigris ferry over Bart's painted map as an SVG layer.
Writes index.html next to this file, with map.webp inlined so the page opens anywhere.
Run: python3 build.py"""
import base64
import math
from collections import Counter
from pathlib import Path

from PIL import Image

from georef import project
from places import GOODS, LAND_FIX, RIVER, ROADS, SEA, TOWNS

HERE = Path(__file__).parent
BOARD_VIEW = '170 110 820 450'   # x y w h on map.webp: Venice to Hormuz
WHOLE_VIEW = '0 0 2000 1038'
SPACING = 24      # map pixels between land samples on a road; 3 or more samples make a long road (2 cards)
BIG = 1.8         # towns and their labels, scaled up so the board reads across a classroom
# The painting decides the land of a road, and the land decides the card (v4 rule). A road is paid whole: 1 card, 2 for
# a long road, never stopped on (Bart, 2026-12-06: "Less stops, more choice").
LAND = {'steppe': ('#3f8f2a', 'horse'), 'desert': ('#e07418', 'camel'),     # Bart, 2026-12-06: green, orange,
        'mountains': ('#6e6e6e', 'donkey'), 'water': ('#1d5fa3', 'boat')}  # mountains grey, sea blue

# Label offsets in map pixels (dx, dy, text-anchor); default is right of the marker.
LABEL = {
    'constantinople': (0, -8, 'middle'), 'sinope': (0, -6, 'middle'), 'trebizond': (0, -8, 'middle'),
    'konya': (-8, 3, 'end'), 'kayseri': (-6, -4, 'end'), 'sivas': (0, 11, 'middle'),
    'erzurum': (4, -6, 'start'),
    'ayas': (-7, 7, 'end'), 'aleppo': (6, -2, 'start'), 'damascus': (4, 11, 'start'), 'acre': (-6, 2, 'end'),
    'mosul': (0, -8, 'middle'), 'tabriz': (8, 3, 'start'), 'baghdad': (-8, 3, 'end'), 'basra': (-6, 4, 'end'),
    'hamadan': (0, 10, 'middle'), 'saveh': (6, -2, 'start'), 'kashan': (7, 3, 'start'), 'isfahan': (-8, 3, 'end'),
    'yazd': (6, 2, 'start'), 'kerman': (6, 2, 'start'), 'shiraz': (-6, 3, 'end'), 'kish': (0, 9, 'middle'),
    'hormuz': (8, 3, 'start'), 'venice': (0, -8, 'middle'), 'durazzo': (4, -6, 'start'), 'ragusa': (4, -6, 'start'),
    'thessalonica': (0, 10, 'middle'), 'modon': (-6, 3, 'end'), 'negroponte': (-6, -3, 'end'),
}


def curve(pts: list) -> list:
    """Catmull-Rom through the points, as cubic segments (p1, c1, c2, p2)."""
    p = [pts[0], *pts, pts[-1]]
    segs = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        segs.append((p1, c1, c2, p2))
    return segs


def path_d(segs: list) -> str:
    d = f'M{segs[0][0][0]:.1f},{segs[0][0][1]:.1f}'
    for _, c1, c2, p2 in segs:
        d += f' C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}'
    return d


def polyline(segs: list, steps: int = 24) -> list:
    out = [segs[0][0]]
    for a, b, c, d in segs:
        for i in range(1, steps + 1):
            t = i / steps
            u = 1 - t
            out.append(tuple(u**3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t**3 * d[k] for k in (0, 1)))
    return out


def spaces_on(line: list) -> list:
    """Evenly spaced points along the line, towns excluded: one space per SPACING pixels, at least one."""
    run = [0.0]
    for (x0, y0), (x1, y1) in zip(line, line[1:]):
        run.append(run[-1] + math.hypot(x1 - x0, y1 - y0))
    n = max(1, round(run[-1] / SPACING) - 1)
    out, j = [], 0
    for i in range(1, n + 1):
        target = run[-1] * i / (n + 1)
        while run[j + 1] < target:
            j += 1
        f = (target - run[j]) / (run[j + 1] - run[j])
        out.append((line[j][0] + f * (line[j + 1][0] - line[j][0]), line[j][1] + f * (line[j + 1][1] - line[j][1])))
    return out


def land_at(im: Image.Image, hsv: Image.Image, x: float, y: float, r: int = 4) -> str:
    """Read the painting around (x, y): blue water, rocky dark or snow-light mountains, orange desert, else steppe."""
    n = water = rock = desert = steppe = 0
    for dx in range(-r, r + 1):
        for dy in range(-r, r + 1):
            if dx * dx + dy * dy > r * r:
                continue
            red, _, blue = im.getpixel((int(x) + dx, int(y) + dy))
            h, sat, val = hsv.getpixel((int(x) + dx, int(y) + dy))
            n += 1
            if blue > red + 30 and blue > 100:
                water += 1
            elif (sat < 70 and val > 160) or val < 110:
                rock += 1
            elif 8 <= h <= 27:
                desert += 1
            else:
                steppe += 1
    if water / n > 0.5:
        return 'water'
    if rock / n >= 0.3:
        return 'mountains'
    return 'desert' if desert > steppe else 'steppe'


def town_xy() -> dict:
    keys = list(TOWNS)
    xy = project([(TOWNS[k][1], TOWNS[k][2]) for k in keys])
    return {k: (float(x), float(y)) for k, (x, y) in zip(keys, xy)}


def links(edges: list, at: dict, cls: str, pixels: bool = False) -> list:
    """[(svg path, polyline)] for each edge; waypoints are lng/lat unless pixels."""
    out = []
    for a, b, via in edges:
        mid = [tuple(map(float, q)) for q in (via if pixels else project(via))] if via else []
        segs = curve([at[a], *mid, at[b]])
        out.append((f'<path class="{cls}" d="{path_d(segs)}"/>', polyline(segs)))
    return out


HARD = {'water': 4, 'mountains': 3, 'desert': 2, 'steppe': 1}
PIP_GAP = 5.5 * BIG   # map pixels between the two cards of a long road
PIP_AT = {('hamadan', 'isfahan'): 0.68}   # where along a road its cards sit when the middle is under a label


def road_cost(lands: list) -> list:
    """The cards a whole road costs: its main land (a tie goes to the harder), once, or twice for a long road."""
    main = max(Counter(lands).items(), key=lambda kv: (kv[1], HARD[kv[0]]))[0]
    return [main] * (1 if len(lands) <= 2 else 2)


def along(line: list, frac: float, shift: float = 0.0) -> tuple:
    """The point at frac of the line's length, moved shift pixels further along it."""
    run = [0.0]
    for (x0, y0), (x1, y1) in zip(line, line[1:]):
        run.append(run[-1] + math.hypot(x1 - x0, y1 - y0))
    target = min(max(run[-1] * frac + shift, 0.0), run[-1])
    j = next(i for i in range(len(run) - 1) if run[i + 1] >= target)
    f = (target - run[j]) / ((run[j + 1] - run[j]) or 1)
    return line[j][0] + f * (line[j + 1][0] - line[j][0]), line[j][1] + f * (line[j + 1][1] - line[j][1])


def pip(x: float, y: float, land: str) -> str:
    return (f'<circle class="pip" cx="{x:.1f}" cy="{y:.1f}" r="{2.4 * BIG:.1f}" fill="{LAND[land][0]}">'
            f'<title>{land}: {LAND[land][1]}</title></circle>')


def cost_layer(roads: list, sea: list) -> str:
    """One pip per card a road costs, in the middle of the road."""
    im = Image.open(HERE / 'map.webp').convert('RGB')
    hsv = im.convert('HSV')
    pips = []
    for (a, b, _), (_, line) in zip(ROADS, roads):
        lands = LAND_FIX.get((a, b)) or [land_at(im, hsv, x, y) for x, y in spaces_on(line)]
        cost = road_cost(lands)
        offsets = [0.0] if len(cost) == 1 else [-PIP_GAP / 2, PIP_GAP / 2]
        pips += [pip(*along(line, PIP_AT.get((a, b), 0.5), d), land) for d, land in zip(offsets, cost)]
    pips += [pip(*along(line, 0.5), 'water') for _, line in sea]   # one boat card pays a whole crossing
    return '\n'.join(pips)


def marker(key: str, x: float, y: float) -> str:
    name, _, _, kind, sells = TOWNS[key]
    dx, dy, anchor = LABEL.get(key, (6, 2, 'start'))
    dx, dy = dx * BIG, dy * BIG
    if kind == 'city':
        h = 4.5 * BIG
        shape = f'<rect class="city" x="{x - h:.1f}" y="{y - h:.1f}" width="{2 * h:.1f}" height="{2 * h:.1f}"/>'
    else:
        shape = f'<circle class="{kind}" cx="{x:.1f}" cy="{y:.1f}" r="{3.2 * BIG:.1f}"/>'
    label = f'<text class="label {kind}-label" x="{x + dx:.1f}" y="{y + dy:.1f}" text-anchor="{anchor}">{name}</text>'
    good = ''
    if sells:
        gy = y + dy + (5.5 if kind == 'city' else 5) * BIG
        good = (f'<text class="good" x="{x + dx:.1f}" y="{gy:.1f}" text-anchor="{anchor}" '
                f'fill="{GOODS[sells]}">{sells}</text>')
    return f'<g class="town" data-key="{key}">{shape}{label}{good}</g>'


def page() -> str:
    at = town_xy()
    roads, sea, river = links(ROADS, at, 'road'), links(SEA, at, 'sea', pixels=True), links(RIVER, at, 'river')
    img = base64.b64encode((HERE / 'map.webp').read_bytes()).decode()
    towns = '\n'.join(marker(k, *at[k]) for k in sorted(TOWNS, key=lambda k: TOWNS[k][3] == 'city'))
    legend_land = ''.join(f'<li><span class="sw" style="background:{c};border-radius:50%"></span>{land}: {card}</li>' for land, (c, card) in LAND.items())
    legend_goods = ''.join(f'<li><span class="sw" style="background:{c}"></span>{g}</li>' for g, c in GOODS.items())
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Caravan board: Venice to Hormuz</title>
<style>
  html, body {{ margin: 0; height: 100%; background: #0f172a; color: #e8e2d4; font: 14px/1.4 Georgia, serif; }}
  .wrap {{ display: flex; flex-direction: column; height: 100%; }}
  header {{ display: flex; gap: 12px; align-items: center; padding: 8px 12px; flex-wrap: wrap; }}
  header h1 {{ font-size: 16px; font-weight: normal; margin: 0 12px 0 0; }}
  button {{ height: 32px; padding: 0 12px; border: 1px solid #5b6b85; background: #1e293b; color: inherit;
           font: inherit; border-radius: 4px; cursor: pointer; }}
  button[aria-pressed="true"] {{ background: #e8e2d4; color: #0f172a; }}
  svg {{ flex: 1; width: 100%; min-height: 0; }}
  .road {{ fill: none; stroke: #3a2614; stroke-width: 1.5; stroke-linecap: round; }}
  .sea {{ fill: none; stroke: #173a5e; stroke-width: 1.3; stroke-dasharray: 4 3; }}
  .river {{ fill: none; stroke: #1f5f99; stroke-width: 1.2; stroke-dasharray: 1 2.2; stroke-linecap: round;
            marker-mid: url(#down); marker-end: url(#down); }}
  .pip {{ stroke: #f6efdd; stroke-width: {0.7 * BIG:.1f}; }}
  .city {{ fill: #f4ead2; stroke: #2b1d10; stroke-width: {1.6 * BIG:.1f}; }}
  .village {{ fill: #f4ead2; stroke: #2b1d10; stroke-width: {1.3 * BIG:.1f}; }}
  .port {{ fill: #f4ead2; stroke: #173a5e; stroke-width: {1.6 * BIG:.1f}; }}
  .label {{ font-family: Georgia, serif; fill: #1d140a; paint-order: stroke; stroke: #f6efdd;
            stroke-width: {2.2 * BIG:.1f}; stroke-linejoin: round; }}
  .city-label {{ font-size: {8.5 * BIG:.1f}px; font-weight: bold; }}
  .village-label, .port-label {{ font-size: {6.5 * BIG:.1f}px; }}
  .good {{ font-family: Georgia, serif; font-size: {5.5 * BIG:.1f}px; font-style: italic; paint-order: stroke;
           stroke: #f6efdd; stroke-width: {1.8 * BIG:.1f}; stroke-linejoin: round; }}
  .legend {{ display: flex; gap: 14px; list-style: none; margin: 0; padding: 0; flex-wrap: wrap; font-size: 13px; }}
  .legend li {{ display: flex; align-items: center; gap: 6px; }}
  .sw {{ display: inline-block; width: 12px; height: 12px; border-radius: 2px; }}
  .key {{ display: inline-block; width: 22px; height: 0; border-top: 2px solid #e8e2d4; }}
  .key.sea {{ border-top-style: dashed; }} .key.river {{ border-top-style: dotted; }}
  #layer.off {{ display: none; }}
</style>
</head>
<body>
<div class="wrap">
<header>
  <h1>Venice to Hormuz, around 1290</h1>
  <button id="toggle" aria-pressed="true">Layer</button>
  <button id="zoom" aria-pressed="false">Whole map</button>
  <ul class="legend">
    <li><span class="sw" style="background:#f4ead2;border:2px solid #2b1d10"></span>city</li>
    <li><span class="sw" style="background:#f4ead2;border:2px solid #2b1d10;border-radius:50%"></span>village</li>
    <li><span class="sw" style="background:#f4ead2;border:2px solid #173a5e;border-radius:50%"></span>port</li>
    <li><span class="key"></span>road</li>
    <li><span class="key sea"></span>sea lane</li>
    <li><span class="key river"></span>Tigris ferry, downstream</li>
    {legend_land}
    {legend_goods}
  </ul>
</header>
<svg id="map" viewBox="{BOARD_VIEW}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="down" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M0,0 L6,3 L0,6 z" fill="#1f5f99"/>
    </marker>
  </defs>
  <image href="data:image/webp;base64,{img}" x="0" y="0" width="2000" height="1038"/>
  <g id="layer">
    <g class="sea-lanes">{''.join(d for d, _ in sea)}</g>
    <g class="river-lanes">{''.join(d for d, _ in river)}</g>
    <g class="roads">{''.join(d for d, _ in roads)}</g>
    <g class="costs">{cost_layer(roads, sea)}</g>
    <g class="towns">{towns}</g>
  </g>
</svg>
</div>
<script>
  const layer = document.getElementById('layer');
  const svg = document.getElementById('map');
  const toggle = document.getElementById('toggle');
  const zoom = document.getElementById('zoom');
  toggle.onclick = () => {{
    const on = layer.classList.toggle('off') === false;
    toggle.setAttribute('aria-pressed', on);
  }};
  zoom.onclick = () => {{
    const whole = zoom.getAttribute('aria-pressed') !== 'true';
    svg.setAttribute('viewBox', whole ? '{WHOLE_VIEW}' : '{BOARD_VIEW}');
    zoom.setAttribute('aria-pressed', whole);
  }};
</script>
</body>
</html>
'''


if __name__ == '__main__':
    out = HERE / 'index.html'
    out.write_text(page())
    print(f'wrote {out} ({out.stat().st_size // 1024} KB)')
