"""Clear terrain boards, Venice to Hormuz (Bart, 2026-12-06: "It must be very clear that the route goes through a
specific terrain ... clarity is important .. zoom in to venice - hormuz").

The land is read from the painting with the same rule the roads use (build.land_at), so the zones and the road costs
always agree. Every road then gets a corridor of its own land, so a road is never drawn through land it does not pay
for. A road takes the colour of its land: steppe green (horse), mountains grey (donkey), desert orange (camel), sea
blue (boat). Each card a road costs is one segment with a small card on it, as in Ticket to Ride.

Run: python3 terrain_maps.py [style ...]   styles: flat symbols painted corridors (default: all)
     python3 terrain_maps.py print     the printed board: ChatGPT's painting, big pawn spots, 6 landscape A4
Writes OUT/terrain-<style>.svg and .webp. The flat style is the board (Bart, 2026-12-06) and also writes index.html
next to this file, background inlined so the page opens anywhere."""
import base64
import io
import itertools
import math
import random
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

from build import BIG, HERE, LAND, along, land_at, links, marker, road_cost, spaces_on, town_xy
from places import LAND_FIX, RIVER, ROADS, SEA, TOWNS

OUT = Path.home() / 'BartsMedia/historyportal/topics/caravan-game/v4/board'
VIEW = (188, 92, 772, 436)            # x y w h on map.webp, Venice to Hormuz with a margin
SCALE = 4                              # raster pixels per map pixel
CLASSES = ('water', 'mountains', 'desert', 'steppe')
CORRIDOR = 6                           # map pixels each side of a road painted with its land
ROUTE = {land: colour for land, (colour, _) in LAND.items()}
CARD = {land: card for land, (_, card) in LAND.items()}
ZONE = {   # land fill per style
    'flat': {'water': '#9fd0e6', 'mountains': '#c4c1bc', 'desert': '#f2c98a', 'steppe': '#bcd98a'},
    'symbols': {'water': '#b4dcec', 'mountains': '#d6d3cf', 'desert': '#f6d9a8', 'steppe': '#d0e6a8'},
    'corridors': {'water': '#b4dcec', 'mountains': '#efe9de', 'desert': '#efe9de', 'steppe': '#efe9de'},
}
STYLES = ('flat', 'symbols', 'painted', 'corridors')   # and 'gpt': ChatGPT's painting of terrain-flat-bare.png


def hexrgb(h: str) -> tuple:
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def read_land() -> np.ndarray:
    """Class index (CLASSES) for every map pixel in VIEW, by land_at's rule: water if over half the disc is blue,
    mountains if a third is rock or snow, else desert or steppe, whichever covers more."""
    x0, y0, w, h = VIEW
    pad = 6
    im = Image.open(HERE / 'map.webp').convert('RGB').crop((x0 - pad, y0 - pad, x0 + w + pad, y0 + h + pad))
    rgb = np.asarray(im, dtype=int)
    hsv = np.asarray(im.convert('HSV'), dtype=int)
    red, blue = rgb[..., 0], rgb[..., 2]
    hue, sat, val = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    water = (blue > red + 30) & (blue > 100)
    rock = ~water & (((sat < 70) & (val > 160)) | (val < 110))
    desert = ~water & ~rock & (hue >= 8) & (hue <= 27)
    steppe = ~water & ~rock & ~desert
    yy, xx = np.mgrid[-4:5, -4:5]
    disc = (xx * xx + yy * yy <= 16).astype(float)
    disc /= disc.sum()
    f = {k: ndimage.convolve(m.astype(float), disc, mode='nearest')
         for k, m in (('water', water), ('rock', rock), ('desert', desert), ('steppe', steppe))}
    out = np.where(f['desert'] > f['steppe'], 2, 3)
    out = np.where(f['rock'] >= 0.3, 1, out)
    out = np.where(f['water'] > 0.5, 0, out)
    return out[pad:-pad, pad:-pad]


def road_lands(roads: list) -> list:
    im = Image.open(HERE / 'map.webp').convert('RGB')
    hsv = im.convert('HSV')
    out = []
    for (a, b, _), (_, line) in zip(ROADS, roads):
        lands = LAND_FIX.get((a, b)) or [land_at(im, hsv, x, y) for x, y in spaces_on(line)]
        out.append(road_cost(lands))
    return out


def paint_corridors(land: np.ndarray, roads: list, costs: list) -> np.ndarray:
    """Every road runs through its own land: paint a band of it along the road (never over the sea)."""
    x0, y0, w, h = VIEW
    out = land.copy()
    for (_, line), cost in zip(roads, costs):
        mask = Image.new('L', (w, h), 0)
        ImageDraw.Draw(mask).line([(x - x0, y - y0) for x, y in line], fill=255, width=2 * CORRIDOR, joint='curve')
        m = (np.asarray(mask) > 0) & (out != 0)
        out[m] = CLASSES.index(cost[0])
    return out


def smooth_upscale(land: np.ndarray) -> np.ndarray:
    """Clean speckles, then scale up with smooth borders: blur each class's mask and keep the strongest."""
    land = np.argmax(np.stack([ndimage.uniform_filter((land == i).astype(float), 5) for i in range(len(CLASSES))]), axis=0)
    stack = []
    for i in range(len(CLASSES)):
        m = ndimage.zoom((land == i).astype(np.float32), SCALE, order=1)
        stack.append(ndimage.gaussian_filter(m, SCALE * 0.9))
    return np.argmax(np.stack(stack), axis=0)


def fill(lab: np.ndarray, colours: dict) -> Image.Image:
    rgb = np.zeros((*lab.shape, 3), np.uint8)
    for i, k in enumerate(CLASSES):
        rgb[lab == i] = hexrgb(colours[k])
    return Image.fromarray(rgb)


def coast(img: Image.Image, lab: np.ndarray, colour: str = '#2f5f7f', width: int = 2) -> Image.Image:
    water = lab == 0
    edge = water & ~ndimage.binary_erosion(water, iterations=width)
    arr = np.asarray(img).copy()
    arr[edge] = hexrgb(colour)
    return Image.fromarray(arr)


def borders(img: Image.Image, lab: np.ndarray) -> Image.Image:
    """A soft darker line where one land meets another, so the zones read as zones."""
    land = lab != 0
    edge = land & (ndimage.maximum_filter(lab, 3) != ndimage.minimum_filter(lab, 3)) & ndimage.binary_erosion(land, iterations=2)
    arr = np.asarray(img).astype(int)
    arr[edge] = (arr[edge] * 0.72).astype(int)
    return Image.fromarray(arr.astype(np.uint8))


def symbols(img: Image.Image, lab: np.ndarray, keep_clear: np.ndarray) -> Image.Image:
    """Small drawn signs on a jittered grid: peaks on mountains, dunes on desert, grass on steppe, waves on the sea.
    Drawn at twice the size and scaled down for clean edges."""
    k = 2
    big = img.resize((img.width * k, img.height * k))
    d = ImageDraw.Draw(big)
    rng = random.Random(3)
    step = 14 * SCALE
    ink = {'mountains': (92, 86, 80), 'desert': (190, 120, 45), 'steppe': (80, 135, 45), 'water': (70, 135, 175)}
    for gy in range(step // 2, lab.shape[0], step):
        for gx in range(step // 2, lab.shape[1], step):
            x = gx + rng.randint(-step // 3, step // 3) + (step // 2 if (gy // step) % 2 else 0)
            y = gy + rng.randint(-step // 3, step // 3)
            if not (0 <= x < lab.shape[1] and 0 <= y < lab.shape[0]) or keep_clear[y, x]:
                continue
            cls = CLASSES[lab[y, x]]
            win = lab[max(0, y - 4 * SCALE):y + 4 * SCALE, max(0, x - 5 * SCALE):x + 5 * SCALE]
            if (win != lab[y, x]).any():
                continue
            X, Y, s, c = x * k, y * k, 3.6 * SCALE * k, ink[cls]
            lw = max(2, int(0.6 * SCALE * k))
            if cls == 'mountains':
                d.line([(X - s, Y + s * 0.6), (X, Y - s * 0.7), (X + s, Y + s * 0.6)], fill=c, width=lw, joint='curve')
                d.line([(X - s * 0.35, Y - s * 0.2), (X, Y - s * 0.7), (X + s * 0.3, Y - s * 0.25)], fill=(255, 255, 255), width=lw)
            elif cls == 'desert':
                d.arc([X - s, Y - s * 0.5, X + s * 0.4, Y + s * 0.5], 200, 340, fill=c, width=lw)
                d.arc([X - s * 0.2, Y - s * 0.2, X + s * 1.2, Y + s * 0.8], 200, 340, fill=c, width=lw)
            elif cls == 'steppe':
                for dx, tilt in ((-0.5, -0.5), (0, 0), (0.5, 0.5)):
                    d.line([(X + dx * s * 0.6, Y + s * 0.4), (X + dx * s * 0.6 + tilt * s * 0.5, Y - s * 0.5)], fill=c, width=lw)
            else:
                d.arc([X - s, Y - s * 0.3, X, Y + s * 0.5], 200, 340, fill=c, width=lw)
                d.arc([X, Y - s * 0.3, X + s, Y + s * 0.5], 200, 340, fill=c, width=lw)
    return big.resize(img.size, Image.LANCZOS)


def painted(lab: np.ndarray) -> Image.Image:
    """The painting, washed out, with each zone tinted, so the relief stays and the land is clear."""
    x0, y0, w, h = VIEW
    paint = Image.open(HERE / 'map.webp').convert('RGB').crop((x0, y0, x0 + w, y0 + h)).resize(lab.shape[::-1], Image.LANCZOS)
    tint = np.asarray(fill(lab, ZONE['flat'])).astype(float)
    p = np.asarray(paint).astype(float)
    lum = p.mean(axis=2, keepdims=True) / 255
    out = tint * (0.55 + 0.45 * lum)   # relief as light and shade over the flat colour
    return coast(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)), lab)


def gpt_painting(lab: np.ndarray) -> Image.Image:
    """ChatGPT's painting over the bare flat layout (OUT/terrain-gpt-paint.png), scaled to the board. Prints how well its sea
    matches ours (intersection over union): below about 0.9 the coasts drifted and ports may sit inland."""
    img = Image.open(OUT / 'terrain-gpt-paint.png').convert('RGB').resize(lab.shape[::-1], Image.LANCZOS)
    a = np.asarray(img).astype(int)
    sea = (a[..., 2] > a[..., 0] + 25) & (a[..., 2] > 110)
    ours = lab == 0
    print(f'sea match (IoU): {(sea & ours).sum() / (sea | ours).sum():.3f}')
    return img


def clear_mask(lab: np.ndarray, roads: list, at: dict) -> np.ndarray:
    """Raster pixels near roads, sea lanes and towns: no symbols there."""
    x0, y0, _, _ = VIEW
    m = Image.new('L', lab.shape[::-1], 0)
    d = ImageDraw.Draw(m)
    for _, line in roads:
        d.line([((x - x0) * SCALE, (y - y0) * SCALE) for x, y in line], fill=255, width=7 * SCALE)
    for x, y in at.values():
        r = 14 * SCALE
        d.ellipse([(x - x0) * SCALE - r, (y - y0) * SCALE - r, (x - x0) * SCALE + r, (y - y0) * SCALE + r], fill=255)
    return np.asarray(m) > 0


def card(x: float, y: float, land: str) -> str:
    w, h = 3.4 * BIG, 4.6 * BIG
    return (f'<rect class="card" x="{x - w / 2:.1f}" y="{y - h / 2:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{0.4 * BIG:.1f}" '
            f'stroke="{ROUTE[land]}"><title>{land}: {CARD[land]}</title></rect>')


def route_layer(roads: list, sea: list, river: list, costs: list, wide: bool) -> str:
    out = []
    if wide:   # corridors style: a broad soft band of the land's colour under each road
        out += [f'<path d="{d.split(chr(34))[3]}" class="halo" stroke="{ROUTE[c[0]]}"/>' for (d, _), c in zip(roads, costs)]
    for (d, _), c in zip(roads, costs):
        path = d.split('"')[3]
        dash = '' if len(c) == 1 else ' pathLength="100" stroke-dasharray="48.5 3"'
        out.append(f'<path d="{path}" class="casing"/>')
        out.append(f'<path d="{path}" class="band" stroke="{ROUTE[c[0]]}"{dash}/>')
    for d, _ in sea:
        path = d.split('"')[3]
        out.append(f'<path d="{path}" class="sea-casing"/><path d="{path}" class="sea"/>')
    for d, _ in river:
        out.append(f'<path d="{d.split(chr(34))[3]}" class="river"/>')
    for (_, line), c in zip(roads, costs):
        fracs = (0.5,) if len(c) == 1 else (0.25, 0.75)
        out += [card(*along(line, f), c[0]) for f in fracs]
    out += [card(*along(line, 0.5), 'water') for _, line in sea]
    return '\n'.join(out)


def legend() -> str:
    x, y = VIEW[0] + 112, VIEW[1] + VIEW[3] - 70
    rows = [('steppe', 'Steppe: horse'), ('mountains', 'Mountains: donkey'), ('desert', 'Desert: camel'), ('water', 'Sea: boat')]
    out = [f'<rect x="{x - 6}" y="{y - 10}" width="112" height="{len(rows) * 13 + 8}" rx="3" class="legend-box"/>']
    for i, (land, text) in enumerate(rows):
        yy = y + i * 13
        out.append(f'<line x1="{x}" y1="{yy}" x2="{x + 22}" y2="{yy}" class="casing"/>'
                   f'<line x1="{x}" y1="{yy}" x2="{x + 22}" y2="{yy}" class="band" stroke="{ROUTE[land]}"/>'
                   f'<text x="{x + 30}" y="{yy + 3.5}" class="legend">{text}</text>')
    return ''.join(out)


CSS = f'''
  .casing {{ fill: none; stroke: #2b2118; stroke-width: 5.2; stroke-linecap: round; }}
  .band {{ fill: none; stroke-width: 3.4; stroke-linecap: butt; }}
  .halo {{ fill: none; stroke-width: 16; stroke-opacity: 0.35; stroke-linecap: round; }}
  .sea-casing {{ fill: none; stroke: #ffffff; stroke-width: 3.4; stroke-linecap: round; }}
  .sea {{ fill: none; stroke: #1d5fa3; stroke-width: 2; stroke-dasharray: 5 3; }}
  .river {{ fill: none; stroke: #1d5fa3; stroke-width: 1.6; stroke-dasharray: 1.2 2.4; stroke-linecap: round; }}
  .card {{ fill: #ffffff; stroke-width: 2.2; }}
  .city {{ fill: #fbf6ea; stroke: #2b1d10; stroke-width: {1.6 * BIG:.1f}; }}
  .village {{ fill: #fbf6ea; stroke: #2b1d10; stroke-width: {1.3 * BIG:.1f}; }}
  .port {{ fill: #fbf6ea; stroke: #1d5fa3; stroke-width: {1.6 * BIG:.1f}; }}
  .label {{ font-family: Georgia, serif; fill: #1d140a; paint-order: stroke; stroke: #fbf6ea; stroke-width: {2.4 * BIG:.1f};
            stroke-linejoin: round; }}
  .city-label {{ font-size: {8.5 * BIG:.1f}px; font-weight: bold; }}
  .village-label, .port-label {{ font-size: {6.5 * BIG:.1f}px; }}
  .good {{ font-family: Georgia, serif; font-size: {5.5 * BIG:.1f}px; font-style: italic; font-weight: bold; paint-order: stroke;
           stroke: #fbf6ea; stroke-width: {1.8 * BIG:.1f}; stroke-linejoin: round; }}
  .legend-box {{ fill: #fbf6ea; stroke: #2b2118; stroke-width: 0.6; }}
  .legend {{ font-family: Georgia, serif; font-size: 8px; fill: #1d140a; }}
'''


def svg(background: Image.Image, layer: str, towns: str, fmt: str = 'PNG') -> str:
    """PNG for rsvg-convert (no webp there), WEBP for the page."""
    x0, y0, w, h = VIEW
    buf = io.BytesIO()
    background.save(buf, fmt, **({'quality': 90} if fmt == 'WEBP' else {'optimize': True}))
    img = base64.b64encode(buf.getvalue()).decode()
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="{x0} {y0} {w} {h}" '
            f'width="{w * SCALE}" height="{h * SCALE}"><style>{CSS}</style>'
            f'<image xlink:href="data:image/{fmt.lower()};base64,{img}" x="{x0}" y="{y0}" width="{w}" height="{h}"/>'
            f'<g>{layer}</g><g>{towns}</g><g>{legend()}</g></svg>')


def write_index(board: str) -> None:
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Caravan board: Venice to Hormuz</title>
<style>
  html, body {{ margin: 0; height: 100%; background: #0f172a; }}
  body {{ display: flex; align-items: center; justify-content: center; }}
  svg {{ width: 100%; height: 100%; }}
</style>
</head>
<body>
{board.replace('<svg ', '<svg preserveAspectRatio="xMidYMid meet" ', 1)}
</body>
</html>
"""
    out = HERE / 'index.html'
    out.write_text(page)
    print('wrote', out, f'({out.stat().st_size // 1024} KB)')


PRINT_W = 8114                         # px across: 6 landscape A4 at 300 dpi, a board of about 687 x 388 mm
MM = PRINT_W / 300 * 25.4 / VIEW[2]    # printed mm per map pixel
PAWN_MM = 20                           # a pawn is a bit larger than a die (Bart, 2026-12-06): every spot holds one
GAP_MM = 32                            # town centres at least this far apart, so two pawns and a road card fit
FONT = 0.85                            # print labels a little smaller than the classroom screen's: read on a table


def spread(at: dict, gap: float) -> dict:
    """Push towns closer than gap (map pixels) apart. Ports barely move: they sit on the coast."""
    pos = {k: list(v) for k, v in at.items()}
    weight = {k: 0.2 if TOWNS[k][3] == 'port' else 1.0 for k in pos}
    for _ in range(60):
        for a, b in itertools.combinations(pos, 2):
            vx, vy = pos[b][0] - pos[a][0], pos[b][1] - pos[a][1]
            d = math.hypot(vx, vy)
            if d >= gap:
                continue
            push = (gap - d) / d / (weight[a] + weight[b])
            pos[a][0] -= vx * push * weight[a]
            pos[a][1] -= vy * push * weight[a]
            pos[b][0] += vx * push * weight[b]
            pos[b][1] += vy * push * weight[b]
    return {k: (x, y) for k, (x, y) in pos.items()}


def place_labels(at: dict, spot: tuple, lines: list, font: float = 1.0) -> dict:
    """Each town's label beside its spot, on its free side: clear of other spots (so it never reads as their label),
    other labels, routes, the legend and the edge. Eight sides per town, then a few rounds where every label moves
    to its best side given all the others. Returns {town: (dx, dy, anchor)} for build.marker."""
    h, r = spot
    x0, y0, w, hh = VIEW
    size = {k: (h if TOWNS[k][3] == 'city' else r) for k in at}
    lx, ly = x0 + 106, y0 + hh - 80
    legend_box = (lx, ly, lx + 112, ly + 60)
    route = [p for line in lines for p in line[::2]]

    def overlap(a, b):
        return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))

    def near(rect, ox, oy):
        return math.hypot(max(rect[0] - ox, 0, ox - rect[2]), max(rect[1] - oy, 0, oy - rect[3]))

    cands = {}
    for k, (x, y) in at.items():
        name, _, _, kind, sells = TOWNS[k]
        fs = (8.5 if kind == 'city' else 6.5) * BIG * font
        tw = len(name) * fs * (0.64 if kind == 'city' else 0.54) + 5
        if sells:
            tw = max(tw, len(sells) * 5.5 * BIG * font * 0.6 + 5)
        th = fs * 1.05 + ((5.5 if kind == 'city' else 5) * BIG + 3 if sells else 0)
        s, d = size[k] + 3, (size[k] + 3) * 0.75
        sides = [(x + s, y - fs * 0.45, 'start', 0), (x - s - tw, y - fs * 0.45, 'end', 0.3),
                 (x - tw / 2, y - s - th, 'middle', 0.2), (x - tw / 2, y + s, 'middle', 0.2),
                 (x - tw * 0.2, y - s - th, 'middle', 0.4), (x - tw * 0.2, y + s, 'middle', 0.4),
                 (x - tw * 0.8, y - s - th, 'middle', 0.4), (x - tw * 0.8, y + s, 'middle', 0.4),
                 (x + d, y - d - th, 'start', 0.6), (x + d, y + d, 'start', 0.6),
                 (x - d - tw, y - d - th, 'end', 0.8), (x - d - tw, y + d, 'end', 0.8)]
        cands[k] = []
        for rx, ry, anchor, pref in sides:
            rect = (rx, ry, rx + tw, ry + th)
            cost = pref + overlap(rect, legend_box)
            cost += 100 * (rect[0] < x0 + 3 or rect[1] < y0 + 3 or rect[2] > x0 + w - 3 or rect[3] > y0 + hh - 3)
            cost += 0.15 * sum(rect[0] <= px <= rect[2] and rect[1] <= py <= rect[3] for px, py in route)
            own = near(rect, x, y) - size[k]
            for o, (ox, oy) in at.items():
                if o != k:
                    gap = near(rect, ox, oy) - size[o]
                    cost += max(0, 24 - gap) * 2 + 40 * (gap < own + 4) + 300 * (gap < 2)   # 300: never on a spot
            cands[k].append((cost, rect, anchor, fs))

    n = len(sides)
    pick = {k: min(range(n), key=lambda i: cands[k][i][0]) for k in at}
    for _ in range(6):
        for k in at:
            others = [cands[o][pick[o]][1] for o in at if o != k]
            pick[k] = min(range(n), key=lambda i: cands[k][i][0] + sum(overlap(cands[k][i][1], b) for b in others) / 2)
    out = {}
    for k, (x, y) in at.items():
        _, rect, anchor, fs = cands[k][pick[k]]
        tx = {'start': rect[0] + 2, 'end': rect[2] - 2, 'middle': (rect[0] + rect[2]) / 2}[anchor]
        out[k] = (tx - x, rect[1] + fs * 0.82 - y, anchor)
    return out


def print_board(paint: Path) -> Path:
    """Vectors (routes, towns, legend) rendered at print size over the upscaled painting."""
    real = town_xy()
    at = spread(real, GAP_MM / MM)
    print('moved (mm):', {k: round(math.dist(at[k], real[k]) * MM, 1) for k in at if math.dist(at[k], real[k]) > 0.1})
    roads, sea, river = links(ROADS, at, 'road'), links(SEA, at, 'sea', pixels=True), links(RIVER, at, 'river')
    costs = road_lands(links(ROADS, real, 'road'))     # lands from the real places: the game's, and the painting's
    spot = (PAWN_MM * 1.1 / 2 / MM, PAWN_MM / 2 / MM)   # cities a little bigger than villages and ports
    place = place_labels(at, spot, [line for _, line in roads + sea], FONT)
    towns = '\n'.join(marker(k, *at[k], spot, place[k]) for k in sorted(TOWNS, key=lambda k: TOWNS[k][3] == 'city'))
    path = OUT / 'board-print.svg'
    board = svg(Image.new('RGBA', (1, 1), (0, 0, 0, 0)), route_layer(roads, sea, river, costs, False), towns)
    small = (f'<style>.city-label {{ font-size: {8.5 * BIG * FONT:.1f}px; }} .village-label, .port-label {{ font-size: '
             f'{6.5 * BIG * FONT:.1f}px; }} .good {{ font-size: {5.5 * BIG * FONT:.1f}px; }}</style>')
    path.write_text(board.replace('</style>', '</style>' + small, 1))
    over = OUT / 'board-print-overlay.png'
    subprocess.run(['rsvg-convert', '-w', str(PRINT_W), '-o', str(over), str(path)], check=True)
    top = Image.open(over).convert('RGBA')
    bg = Image.open(paint).convert('RGBA').resize(top.size, Image.LANCZOS)
    out = OUT / 'board-print.png'
    Image.alpha_composite(bg, top).convert('RGB').save(out)
    over.unlink()
    print('wrote', out, top.size)
    return out


def web_board() -> None:
    """Merchants & Bandits online (Bart, 2026-12-07): the page draws the towns itself, so this is only the painting (webp)
    and the routes (svg), both on the game's own town positions."""
    Image.MAX_IMAGE_PIXELS = None
    at = town_xy()
    roads, sea, river = links(ROADS, at, 'road'), links(SEA, at, 'sea', pixels=True), links(RIVER, at, 'river')
    x0, y0, w, h = VIEW
    paint = Image.open(OUT / 'terrain-gpt2-paint-4x.png').convert('RGB').resize((w * 3, h * 3), Image.LANCZOS)
    paint.save(OUT / 'board-web.webp', quality=80)
    (OUT / 'board-routes.svg').write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {w} {h}"><style>{CSS}</style>'
        f'<g>{route_layer(roads, sea, river, road_lands(roads), False)}</g></svg>')
    print('wrote board-web.webp + board-routes.svg')


def main(styles: list) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    if styles == ['web']:
        return web_board()
    if styles == ['print']:
        Image.MAX_IMAGE_PIXELS = None
        print_board(OUT / 'terrain-gpt2-paint-4x.png')
        return
    at = town_xy()
    roads, sea, river = links(ROADS, at, 'road'), links(SEA, at, 'sea', pixels=True), links(RIVER, at, 'river')
    costs = road_lands(roads)
    lab = smooth_upscale(paint_corridors(read_land(), roads, costs))
    towns = '\n'.join(marker(k, *at[k]) for k in sorted(TOWNS, key=lambda k: TOWNS[k][3] == 'city'))
    for style in styles:
        if style == 'flat':
            bg = coast(borders(fill(lab, ZONE['flat']), lab), lab)
        elif style == 'symbols':
            bg = coast(symbols(fill(lab, ZONE['symbols']), lab, clear_mask(lab, roads, at)), lab)
        elif style == 'painted':
            bg = painted(lab)
        elif style == 'gpt':
            bg = gpt_painting(lab)
        else:
            bg = coast(fill(lab, ZONE['corridors']), lab)
        layer = route_layer(roads, sea, river, costs, style == 'corridors')
        path = OUT / f'terrain-{style}.svg'
        path.write_text(svg(bg, layer, towns))
        if style == 'flat':
            write_index(svg(bg, layer, towns, 'WEBP'))
            bg.save(OUT / 'terrain-flat-bare.png')   # terrain only: the layout ChatGPT paints over
        png = path.with_suffix('.png')
        subprocess.run(['rsvg-convert', '-o', str(png), str(path)], check=True)
        Image.open(png).convert('RGB').save(path.with_suffix('.webp'), quality=86)
        png.unlink()
        print('wrote', path.with_suffix('.webp'))


if __name__ == '__main__':
    main(sys.argv[1:] or list(STYLES))
