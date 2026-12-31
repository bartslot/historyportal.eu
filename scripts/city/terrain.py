#!/usr/bin/env python3
"""The ground of a historic city: public/map-cities/<city>/terrain.pmtiles (Terrarium webp, zoom 6 to 14).

  python3 scripts/city/terrain.py <city> [<city> ...]

Mapzen Terrain Tiles are a surface model of TODAY: modern buildings stand in them as bumps, and the coast is today's. So
each pack is smoothed over a block or two, levelled where the city's source says so (a town that stood on flat ground),
its sea put at 0, everything that was land in its year at least LAND_MIN above it (the map reads 0 as 'no height yet'), and
its rivers dug under their banks. Written from scripts/city/cities/out/<city>.json. Needs pmtiles (pip), pillow, numpy, shapely, scipy.
"""
import concurrent.futures as cf
import importlib.util
import io
import json
import math
import os
import sys
import urllib.request

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, label
from shapely.geometry import shape

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('pack', os.path.join(ROOT, 'scripts', 'build-city-pack.py'))
pack = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pack)
LAND_MIN = 1.4
ZC = 14


def px(lng, lat, z):
    n = 2 ** z * 256
    return (lng + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n


def fetch(job):
    z, x, y = job
    for k in range(5):
        try:
            return job, pack._decode(urllib.request.urlopen(pack.TERRAIN_URL.format(z=z, x=x, y=y), timeout=60).read())
        except Exception:
            if k == 4:
                raise


def mask(g, x0, y0, w, h, z):
    im = Image.new('L', (w, h), 0)
    if g is None:
        return np.zeros((h, w), bool)
    d = ImageDraw.Draw(im)
    for p in ([g] if g.geom_type == 'Polygon' else g.geoms):
        d.polygon([(a - x0, b - y0) for a, b in (px(*c[:2], z) for c in p.exterior.coords)], fill=1)
        for r in p.interiors:
            d.polygon([(a - x0, b - y0) for a, b in (px(*c[:2], z) for c in r.coords)], fill=0)
    return np.asarray(im) > 0


def seaward(m, low, box):
    """The sea past the town's own box, where the source draws none: all that lies low in one piece with the sea inside it.
    Left at LAND_MIN it stood 1.4 m over that sea, and the hill shade drew the edge of the box as a line through the water
    (Constantinople; Mac, check 70). @param m the sea, bool @param low bool @param box the town's own, (x0, y0, x1, y1) in cells"""
    out = np.ones_like(m)
    out[box[1]:box[3], box[0]:box[2]] = False
    parts, _ = label(m | (out & low))
    return m | (out & np.isin(parts, np.unique(parts[m])) & (parts > 0))


def build(city):
    info = json.load(open(os.path.join(HERE, 'cities', 'out', f'{city}.json')))
    w, s, e, n = info['bbox']
    t = info.get('terrain') or {}
    x0, y1 = pack.tile_of(w, s, ZC)
    x1, y0 = pack.tile_of(e, n, ZC)
    # one mosaic at the close zoom, with a tile round it so the smoothing has something to lean on
    X0, Y0, X1, Y1 = x0 - 1, y0 - 1, x1 + 1, y1 + 1
    jobs = [(ZC, x, y) for x in range(X0, X1 + 1) for y in range(Y0, Y1 + 1)]
    with cf.ThreadPoolExecutor(16) as ex:
        raw = dict(ex.map(fetch, jobs))
    H = np.zeros(((Y1 - Y0 + 1) * 256, (X1 - X0 + 1) * 256))
    for (_, x, y), el in raw.items():
        H[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = el
    mpp = 40075016 * math.cos(math.radians((s + n) / 2)) / (256 * 2 ** ZC)
    sig = t.get('smooth_m', 45) / mpp
    lo = gaussian_filter(np.minimum(H, gaussian_filter(H, sig)), sig)      # the ground under the bumps, not their mean
    h = lo
    if 'level' in t:                                                         # flat country: only a share of what is left
        base = t['level'] if t['level'] is not True else float(np.median(lo))
        h = base + (lo - base) * t.get('keep', 0.15)
    h = h * t.get('gain', 1.0)
    ox, oy, W, Ht = X0 * 256, Y0 * 256, H.shape[1], H.shape[0]
    for a in t.get('raise', []):                                             # [{center, r, h, edge}]: a hill that was cut or built over
        cx, cy = px(*a['center'], ZC)
        yy, xx = np.mgrid[0:Ht, 0:W]
        d = np.hypot(xx + ox - cx, yy + oy - cy) * mpp
        k = np.clip((a['r'] + a['edge'] - d) / a['edge'], 0, 1)
        k = k * k * (3 - 2 * k)
        h = h * (1 - k) + a['h'] * k
    sea = shape(info['sea']) if info.get('sea') else None
    river = shape(info['river']) if info.get('river') else None
    if sea is not None:
        m = mask(sea, ox, oy, W, Ht, ZC)
        (bx0, by0), (bx1, by1) = px(w, n, ZC), px(e, s, ZC)
        m = seaward(m, lo <= 0.5, (int(bx0 - ox), int(by0 - oy), int(math.ceil(bx1 - ox)), int(math.ceil(by1 - oy))))
        soft = np.clip(gaussian_filter((~m).astype(float), 10 / mpp) * 2 - 1, 0, 1)      # the shore eases up from the water in some 20 m
        h = np.where(m, 0.0, np.maximum(h, LAND_MIN) * soft + LAND_MIN * (1 - soft))
    h = np.maximum(h, LAND_MIN) if sea is None else np.where(m, 0.0, np.maximum(h, LAND_MIN))
    if river is not None:
        r = mask(river, ox, oy, W, Ht, ZC)
        bed = np.maximum(LAND_MIN, h - t.get('bank_m', 3.0))
        k = np.clip(gaussian_filter(r.astype(float), 5 / mpp) * 2, 0, 1)
        h = h * (1 - k) + bed * k
    for ring in t.get('low', []):                                            # [[lng, lat], ...]: built up out of the water, level and low
        k = mask(shape(dict(type='Polygon', coordinates=[ring])), ox, oy, W, Ht, ZC)
        h = np.where(k & (h > 0), LAND_MIN, h)
    h = np.round(h * 8) / 8
    tiles = {}
    level = h
    for z in range(ZC, 5, -1):
        # coarser zooms are halved from this one, so every zoom tells the same ground
        ax0, ay1 = pack.tile_of(w, s, z)
        ax1, ay0 = pack.tile_of(e, n, z)
        gx, gy = ox / 2 ** (ZC - z), oy / 2 ** (ZC - z)
        for x in range(ax0, ax1 + 1):
            for y in range(ay0, ay1 + 1):
                el = np.zeros((256, 256))
                sx, sy = int(round(x * 256 - gx)), int(round(y * 256 - gy))
                a0, b0, a1, b1 = max(0, sx), max(0, sy), min(level.shape[1], sx + 256), min(level.shape[0], sy + 256)
                if a1 > a0 and b1 > b0:   # what lies past the mosaic goes on as its edge is
                    el = np.pad(level[b0:b1, a0:a1], ((b0 - sy, sy + 256 - b1), (a0 - sx, sx + 256 - a1)), mode='edge')
                buf = io.BytesIO()
                pack._encode(el).save(buf, 'webp', lossless=True, method=6)
                tiles[(z, x, y)] = buf.getvalue()
        if z > 6:
            q = level[:level.shape[0] // 2 * 2, :level.shape[1] // 2 * 2]
            if ox / 2 ** (ZC - z) % 2 or oy / 2 ** (ZC - z) % 2:
                q = level
                q = np.pad(q, ((int(oy / 2 ** (ZC - z)) % 2, 0), (int(ox / 2 ** (ZC - z)) % 2, 0)), mode='edge')
                q = q[:q.shape[0] // 2 * 2, :q.shape[1] // 2 * 2]
            level = (q[::2, ::2] + q[1::2, ::2] + q[::2, 1::2] + q[1::2, 1::2]) / 4
    out = os.path.join(ROOT, 'public', 'map-cities', city, 'terrain.pmtiles')
    meta = dict(name='terrain', format='webp', minzoom='6', maxzoom=str(ZC), attribution=pack.ATTRIBUTION, encoding='terrarium')
    pack._write_pmtiles(tiles, out, 'pmtiles', meta, (w, s, e, n))
    print(f'{city}: {len(tiles)} tiles, {os.path.getsize(out) / 1e6:.2f} MB, ground {h.min():.1f}..{h.max():.1f} m', flush=True)


if __name__ == '__main__':
    for c in sys.argv[1:]:
        build(c)
