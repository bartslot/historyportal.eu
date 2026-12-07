"""Board geometry for the Venice to Hormuz board: towns, roads and sea lanes on map.webp's pixels, the land under a road
and what a road costs. The board itself (index.html) is drawn by terrain_maps.py (flat style, Bart 2026-12-06)."""
import math
from collections import Counter
from pathlib import Path

from PIL import Image

from georef import project
from places import GOODS, LAND_FIX, RIVER, ROADS, SEA, TOWNS

HERE = Path(__file__).parent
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


CITY_HALF, TOWN_R = 4.5 * BIG, 3.2 * BIG   # marker sizes in map pixels


def marker(key: str, x: float, y: float, spot: tuple | None = None, place: tuple | None = None) -> str:
    """spot = (city half side, village/port radius) in map pixels; the label moves out with the marker.
    place = (dx, dy, anchor) in map pixels overrides LABEL (the print board places its own labels)."""
    name, _, _, kind, sells = TOWNS[key]
    dx, dy, anchor = LABEL.get(key, (6, 2, 'start'))
    h, r = spot or (CITY_HALF, TOWN_R)
    grow = h / CITY_HALF if kind == 'city' else r / TOWN_R
    dx, dy = dx * BIG * grow, dy * BIG * grow
    if place:
        dx, dy, anchor = place
    if kind == 'city':
        shape = f'<rect class="city" x="{x - h:.1f}" y="{y - h:.1f}" width="{2 * h:.1f}" height="{2 * h:.1f}"/>'
    else:
        shape = f'<circle class="{kind}" cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}"/>'
    label = f'<text class="label {kind}-label" x="{x + dx:.1f}" y="{y + dy:.1f}" text-anchor="{anchor}">{name}</text>'
    good = ''
    if sells:
        gy = y + dy + (5.5 if kind == 'city' else 5) * BIG
        good = (f'<text class="good" x="{x + dx:.1f}" y="{gy:.1f}" text-anchor="{anchor}" '
                f'fill="{GOODS[sells]}">{sells}</text>')
    return f'<g class="town" data-key="{key}">{shape}{label}{good}</g>'
