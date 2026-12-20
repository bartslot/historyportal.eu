#!/usr/bin/env python3
"""
M0 task 1: pick the look-test street by measured slope.

    python3 scripts/city/m0_profile.py [--segments /tmp/m0/segs.pkl] [--json out.json]

Samples ground height every 10 m along three candidate streets near the Colosseum, from the zoom-14
Terrarium tiles inside public/map-cities/rome/terrain.pmtiles (Mapzen, 7 m a pixel; the Colosseum bump is
already flattened there). The DEM is a surface model (roofs and trees are in it), so each sample is the
LOWEST value across a +-6 m cross-section, then smoothed over 30 m.

Street centrelines are snapped to Overture transportation segments (OpenStreetMap, ODbL) by name.
Rule: first candidate with >= 4 % over some 200 m stretch and the Colosseum within 25 deg of the downhill
direction of travel, otherwise the steepest.
"""
import argparse
import io
import math
import os
import pickle
import sys

import numpy as np
from PIL import Image
from shapely import wkb
from shapely.geometry import LineString, Point
from shapely.ops import linemerge, substring

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
COLOSSEUM = (12.492346, 41.890267)
LAT0 = 41.8895
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110574     # metres per degree here
CANDIDATES = {
    'A': dict(name='Via Claudia', names=['Via Claudia'], a=(12.4952, 41.8862), b=(12.4937, 41.8891)),   # the plan's coordinates were ~100 m west of the real Via Claudia; corrected from Overture
    'B': dict(name='Via di San Giovanni in Laterano', names=['Via di San Giovanni in Laterano'], a=(12.4945, 41.8897), b=(12.4985, 41.8890)),
    # Overture has no named Clivus Scauri; Via di San Paolo della Croce is the Caelian street beside it (stand-in)
    'C': dict(name='Via di San Paolo della Croce (Caelian, stands in for Clivus Scauri)', names=['Via di San Paolo della Croce'], a=(12.4951, 41.8865), b=(12.4907, 41.8856)),
}


def to_m(p):
    return (p[0] * KX, p[1] * KY)


def to_ll(p):
    return (p[0] / KX, p[1] / KY)


class Dem:
    """Zoom-14 Terrarium from the Rome pmtiles, bilinear."""
    Z = 14

    def __init__(self, path=os.path.join(ROOT, 'public', 'map-cities', 'rome', 'terrain.pmtiles')):
        from pmtiles.reader import MmapSource, Reader
        self.r = Reader(MmapSource(open(path, 'rb')))
        self.cache = {}

    def tile(self, x, y):
        if (x, y) not in self.cache:
            a = np.asarray(Image.open(io.BytesIO(self.r.get(self.Z, x, y))).convert('RGB')).astype('float64')
            self.cache[(x, y)] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        return self.cache[(x, y)]

    def px(self, lon, lat):
        n = 2 ** self.Z * 256
        return (lon + 180) / 360 * n - 0.5, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n - 0.5

    def at(self, lon, lat):
        fx, fy = self.px(lon, lat)
        x0, y0 = math.floor(fx), math.floor(fy)
        tx, ty = fx - x0, fy - y0
        v = 0.0
        for dx, wx in ((0, 1 - tx), (1, tx)):
            for dy, wy in ((0, 1 - ty), (1, ty)):
                px, py = x0 + dx, y0 + dy
                v += wx * wy * self.tile(px // 256, py // 256)[py % 256, px % 256]
        return v


def load_segments(path):
    if not os.path.exists(path):
        import pyarrow.compute as pc
        import pyarrow.dataset as ds
        import pyarrow.fs as pfs
        d = ds.dataset('overturemaps-us-west-2/release/2026-12-16.0/theme=transportation/type=segment/',
                       filesystem=pfs.S3FileSystem(anonymous=True, region='us-west-2'), format='parquet')
        w, s, e, n = 12.4778, 41.8794, 12.5069, 41.9012
        f = (pc.field('bbox', 'xmax') > w) & (pc.field('bbox', 'xmin') < e) & (pc.field('bbox', 'ymax') > s) & (pc.field('bbox', 'ymin') < n)
        rows = d.to_table(filter=f, columns=['id', 'names', 'class', 'subtype', 'geometry', 'sources']).to_pylist()
        out = [(r['id'], (r['names'] or {}).get('primary'), r['class'], r['subtype'], r['geometry'],
                [x.get('record_id') for x in (r['sources'] or [])]) for r in rows]
        os.makedirs(os.path.dirname(path), exist_ok=True)
        pickle.dump(out, open(path, 'wb'))
    return pickle.load(open(path, 'rb'))


def snap(cand, segs):
    """Merge the named Overture segments near the candidate chord into one line, cut between the endpoints."""
    chord = LineString([to_m(cand['a']), to_m(cand['b'])])
    parts, ids = [], []
    for sid, name, cls, sub, g, src in segs:
        if name not in cand['names']:
            continue
        line = LineString([to_m(c) for c in wkb.loads(g).coords])
        if line.distance(chord) < 60:
            parts.append(line)
            ids.append(sid)
    if not parts:
        return None, []
    m = linemerge(parts)
    lines = list(m.geoms) if m.geom_type == 'MultiLineString' else [m]
    best = min(lines, key=lambda l: l.distance(Point(chord.coords[0])) + l.distance(Point(chord.coords[1])))
    d0, d1 = best.project(Point(chord.coords[0])), best.project(Point(chord.coords[1]))
    cut = substring(best, d0, d1)
    return cut, ids


def profile(dem, line_m, step=10.0):
    """Per-10 m samples: lowest ground in a +-6 m cross-section, smoothed over 30 m. Returns (dist, z)."""
    L = line_m.length
    ds = np.arange(0, L + 0.01, step)
    z = []
    for d in ds:
        p = line_m.interpolate(d)
        q = line_m.interpolate(min(L, d + 2)); o = line_m.interpolate(max(0, d - 2))
        tx, ty = q.x - o.x, q.y - o.y
        t = math.hypot(tx, ty) or 1
        nx, ny = -ty / t, tx / t
        vals = [dem.at(*to_ll((p.x + nx * k, p.y + ny * k))[::1]) for k in (-6, -3, 0, 3, 6)]
        z.append(min(vals))
    z = np.array(z)
    k = np.array([0.25, 0.5, 0.25])
    zs = z.copy()
    if len(z) > 3:
        zp = np.pad(z, 1, mode='edge')
        zs = np.convolve(zp, k, mode='valid')
    return ds, zs


def best_grade(ds, z, win=200.0):
    """Steepest 200 m stretch, either way: (grade, start index, end index). Positive grade = rising along the line."""
    n = int(win / 10)
    best = (0.0, 0, 0)
    for i in range(0, len(z) - n):
        g = (z[i + n] - z[i]) / win
        if abs(g) > abs(best[0]):
            best = (g, i, i + n)
    return best


def analyse(dem, segs):
    out = {}
    for key, c in CANDIDATES.items():
        line, ids = snap(c, segs)
        if line is None or line.length < 20:
            out[key] = dict(name=c['name'], ok=False)
            continue
        ds, z = profile(dem, line)
        g, i, j = best_grade(ds, z) if len(z) > 21 else (0, 0, len(z) - 1)
        # orient so travel is downhill over the steep stretch
        coords = list(line.coords)
        if z[0] < z[-1]:
            coords = coords[::-1]; z = z[::-1]
            if g:
                g = -g
        line = LineString(coords)
        end = Point(coords[-1]); start = Point(coords[0])
        dirx, diry = coords[-1][0] - coords[-3 if len(coords) > 3 else 0][0], coords[-1][1] - coords[-3 if len(coords) > 3 else 0][1]
        cx, cy = to_m(COLOSSEUM)
        bear_street = math.degrees(math.atan2(dirx, diry)) % 360
        bear_col = math.degrees(math.atan2(cx - end.x, cy - end.y)) % 360
        diff = abs((bear_street - bear_col + 180) % 360 - 180)
        out[key] = dict(name=c['name'], ok=True, line=line, ids=ids, length=line.length, z=z, rise=float(z[0] - z[-1]),
                        grade200=abs(g), end_dist_colosseum=end.distance(Point(cx, cy)),
                        start_dist_colosseum=start.distance(Point(cx, cy)), view_off_deg=diff, bearing_end=bear_street)
    return out


def choose(res):
    for k in 'ABC':
        r = res.get(k)
        if r and r['ok'] and r['grade200'] >= 0.04 and r['view_off_deg'] <= 25:
            return k, 'first with >= 4 % over 200 m and the Colosseum ahead'
    # nothing reaches 4 %. A steep street with no monument behind it is no use for the look test, so take the
    # steepest of those that do look at the Colosseum (within 25 deg); only if none does, the steepest overall.
    seen = [(r['grade200'], k) for k, r in res.items() if r['ok'] and r['view_off_deg'] <= 25]
    if seen:
        return max(seen)[1], 'none reaches 4 %: steepest of those with the Colosseum ahead'
    ok = [(r['grade200'], k) for k, r in res.items() if r['ok']]
    return max(ok)[1], 'none passed both tests: steepest'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--segments', default='/tmp/m0/segs.pkl')
    a = ap.parse_args()
    res = analyse(Dem(), load_segments(a.segments))
    for k, r in res.items():
        if not r['ok']:
            print(k, r['name'], 'no segments found')
            continue
        print(f"{k} {r['name']}: length {r['length']:.0f} m, {len(r['ids'])} segs, rise {r['rise']:+.1f} m (start {r['z'][0]:.1f} -> end {r['z'][-1]:.1f}), "
              f"mean grade {r['rise'] / r['length'] * 100:.1f} %, steepest 200 m {r['grade200'] * 100:.1f} %, "
              f"end {r['end_dist_colosseum']:.0f} m from Colosseum, Colosseum {r['view_off_deg']:.0f} deg off the line of travel")
    k, why = choose(res)
    print('CHOSEN', k, res[k]['name'], '-', why)
    return k, res


if __name__ == '__main__':
    main()
