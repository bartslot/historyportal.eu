#!/usr/bin/env python3
"""The real hills round each city, for its horizon: resources/js/timemap/city/skyline.js.

  python3 scripts/city/skyline.py

From the eye of a city's first view (plan.json views.hero, or view) it walks out along every whole degree of the compass over
Mapzen Terrain Tiles (terrarium, the source of the cities' own terrain; today's surface) and keeps the highest angle above the
level of the eye in each of three ranges: 2.5-8 km, 8-25 km and 25-150 km. The earth's curve is taken off, with the air's
refraction in it (a radius 1.15 times the earth's). Nearer ground is the map's own terrain. Needs pillow and numpy.
"""
import concurrent.futures as cf
import io
import json
import math
import os
import re
import urllib.request

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
PLANS = os.path.join(ROOT, 'public', 'map-cities')
OUT = os.path.join(ROOT, 'resources', 'js', 'timemap', 'city', 'skyline.js')
URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
CITIES = 'rome constantinople cordoba paris alexandria cairo carthage baghdad babylon isfahan venice florence hormuz'.split()
BANDS = [(25, 150), (8, 25), (2.5, 8)]   # km
CODE = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_.~!*+=@#%^&'
STEP = 0.05   # degrees


def tile(job):
    z, x, y = job
    for k in range(5):
        try:
            a = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(URL.format(z=z, x=x, y=y), timeout=60).read())).convert('RGB')).astype(float)
            return job, a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        except Exception:
            if k == 4:
                raise


def px(lng, lat, z):
    n = 2 ** z * 256
    return (lng + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n


def mosaic(lng, lat, z, km):
    d = km / 111
    dl = d / math.cos(math.radians(lat))
    x0, y0 = (int(v // 256) for v in px(lng - dl, lat + d, z))
    x1, y1 = (int(v // 256) for v in px(lng + dl, lat - d, z))
    m = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256))
    with cf.ThreadPoolExecutor(12) as ex:
        for (_, x, y), a in ex.map(tile, [(z, x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]):
            m[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a
    return np.maximum(m, 0), x0 * 256, y0 * 256


def smooth(m, s=1.6):
    """A blur of some 200 m: today's buildings stand in the tiles as bumps."""
    k = np.exp(-np.arange(-5, 6) ** 2 / (2 * s * s))
    k /= k.sum()
    for ax in (0, 1):
        m = sum(w * np.roll(m, o, ax) for w, o in zip(k, range(-5, 6)))
    return m


def height(layer, z, lat, lng):
    m, x0, y0 = layer
    n = 2 ** z * 256
    x = np.clip((lng + 180) / 360 * n - x0 - 0.5, 0, m.shape[1] - 1.001)
    y = np.clip((1 - np.arcsinh(np.tan(np.radians(lat))) / np.pi) / 2 * n - y0 - 0.5, 0, m.shape[0] - 1.001)
    i, j = y.astype(int), x.astype(int)
    f, g = y - i, x - j
    return (m[i, j] * (1 - g) + m[i, j + 1] * g) * (1 - f) + (m[i + 1, j] * (1 - g) + m[i + 1, j + 1] * g) * f


def profile(city):
    with open(os.path.join(PLANS, city, 'plan.json')) as fh:
        plan = json.load(fh)
    v = (plan.get('views') or {}).get('hero') or plan['view']
    lng, lat = v['center']
    mpp = 40075000 * math.cos(math.radians(lat)) / (512 * 2 ** v['zoom'])
    away = 0.5 * 941 / math.tan(math.radians(v.get('fov', 36.87) / 2)) * mpp
    near, far = mosaic(lng, lat, 10, 27), mosaic(lng, lat, 8, 155)
    near = (smooth(near[0]), *near[1:])
    eye = float(height(near, 10, np.array([lat]), np.array([lng]))[0]) + away * math.cos(math.radians(v['pitch']))
    az, out = np.radians(np.arange(360)), []
    for a, b in BANDS:
        layer, z, step = (near, 10, 0.08) if b <= 25 else (far, 8, 0.4)
        d_az, d = np.meshgrid(az, np.arange(a, b, step), indexing='ij')
        la = lat + d * np.cos(d_az) / 111.2
        lo = lng + d * np.sin(d_az) / (111.2 * np.cos(np.radians((la + lat) / 2)))
        ang = np.degrees(np.arctan((height(layer, z, la, lo) - eye - d ** 2 / (2 * 6371 * 1.15) * 1000) / (d * 1000)))
        out.append(np.maximum(ang.max(1), 0))
    print(city, f'eye {eye:.0f} m', 'highest', [round(float(q.max()), 2) for q in out], flush=True)
    return out


def coded(row):
    s = ''.join(CODE[min(len(CODE) - 1, int(round(v / STEP)))] for v in row)
    return re.sub(r'(.)\1{3,}', lambda m: f'{m[1]}({len(m[0])})', s)


def main():
    lines = []
    for c in CITIES:
        lines += [f'  {c}: ['] + [f"    '{coded(q)}'," for q in profile(c)] + ['  ],']
    with open(OUT) as fh:
        text = fh.read()
    head, rest = text.split('export const SKYLINES = {\n')
    tail = rest.split('\n};\n', 1)[1]
    with open(OUT, 'w') as fh:
        fh.write(head + 'export const SKYLINES = {\n' + '\n'.join(lines) + '\n};\n' + tail)


if __name__ == '__main__':
    main()
