#!/usr/bin/env python3
"""
Build a city's close-up pack for the lesson map: its hills and its water.

    python3 scripts/build-city-pack.py rome 12.25 41.70 12.75 42.05

Writes public/map-cities/<city>/terrain.pmtiles and water.geojson, then add the city to `cities` in
resources/js/timemap/landmarks.json (map-landmarks.js reads it).

- terrain: Mapzen Terrain Tiles (Terrarium PNG, AWS open data, s3.amazonaws.com/elevation-tiles-prod),
  zoom 6-12, re-encoded as lossless webp in one PMTiles file (Rome with its close patch: 10.0 MB, 142 tiles; then scripts/city/slim_terrain.py rome: 3.7).
- water: Overture base/water (OpenStreetMap). The close-up coast keeps only water areas of 2 km2 and up
  (docs/detail-coast.md), and OSM draws the Tiber's banks as many small polygons, so the Tiber was missing.
  Here: every river line, the water polygons that touch a river (its banks), and lakes of 0.05 km2 and up.
  Pools, fountains, basins and ponds are left out.

Close-up patch (M0 look test): --close-bbox W S E N --close-maxzoom 14 adds zoom 13-14 tiles for that box
(the whole box at both zooms, since MapLibre may not fall back to the zoom-12 parent) and flattens the
Colosseum's bump to the median ground just outside it (the DEM is a surface model with the building in it):

    python3 scripts/build-city-pack.py rome 12.25 41.70 12.75 42.05 --only terrain \
        --close-bbox 12.4795 41.805 12.578 41.9083 --close-maxzoom 14

Rome's box (2026-12-23) reaches from the town down the Via Appia to Casal Rotondo: with the town's box alone (12.4795 41.8722
12.5052 41.9083) the road south of about 41.869 had no zoom 13-14 tiles, so its tombs and trees stood on no height of their own.

Needs: pyarrow, shapely, pillow, numpy; the pmtiles CLI (github.com/protomaps/go-pmtiles) on PATH or --pmtiles,
or else the python `pmtiles` package (pip install pmtiles), which is used as a fallback.
"""
import argparse
import concurrent.futures as cf
import io
import json
import math
import os
import re
import shutil
import sqlite3
import subprocess
import tempfile
import urllib.request

OVERTURE_WATER = 'overturemaps-us-west-2/release/2026-12-16.0/theme=base/type=water/'
TERRAIN_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
MIN_ZOOM, MAX_ZOOM = 6, 12
ATTRIBUTION = 'Elevation: Mapzen Terrain Tiles (SRTM and others)'
CLOSE_MIN_ZOOM = 13
COLOSSEUM = dict(lon=12.492346, lat=41.890267, long_m=188.0, short_m=156.0, bearing=115.7)


def tile_of(lon, lat, z):
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    return x, y


def _decode(png):
    import numpy as np
    from PIL import Image
    a = np.asarray(Image.open(io.BytesIO(png)).convert('RGB')).astype('float64')
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def _encode(elev):
    import numpy as np
    from PIL import Image
    v = np.clip(elev + 32768, 0, 65535.99)
    r = np.floor(v / 256)
    g = np.floor(v - r * 256)
    b = np.floor((v - np.floor(v)) * 256)
    return Image.fromarray(np.stack([r, g, b], -1).astype('uint8'), 'RGB')


def _ellipse_scale(z, x, y, c=COLOSSEUM):
    """For each pixel centre of tile z/x/y: the normalised ellipse radius around the Colosseum (1 = its edge)."""
    import numpy as np
    n = 2 ** z * 256
    px = (x * 256 + np.arange(256) + 0.5)[None, :] * np.ones((256, 1))
    py = (y * 256 + np.arange(256) + 0.5)[:, None] * np.ones((1, 256))
    lon = px / n * 360 - 180
    lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * py / n))))
    ex = (lon - c['lon']) * 111320 * math.cos(math.radians(c['lat']))
    ny = (lat - c['lat']) * 110574
    t = math.radians(c['bearing'])      # long axis points along this compass bearing
    along = ex * math.sin(t) + ny * math.cos(t)
    across = ex * math.cos(t) - ny * math.sin(t)
    return np.hypot(along / (c['long_m'] / 2), across / (c['short_m'] / 2))


def _write_pmtiles(tiles, out, pmtiles, meta, bounds):
    """tiles: {(z,x,y): webp bytes}. Uses the go-pmtiles CLI when present, else the python package."""
    w, s, e, n = bounds
    if shutil.which(pmtiles):
        with tempfile.TemporaryDirectory() as tmp:
            mb = os.path.join(tmp, 'terrain.mbtiles')
            db = sqlite3.connect(mb)
            db.execute('create table metadata (name text, value text)')
            db.execute('create table tiles (zoom_level integer, tile_column integer, tile_row integer, tile_data blob)')
            db.executemany('insert into metadata values (?,?)', dict(meta, bounds=f'{w},{s},{e},{n}', type='baselayer').items())
            for (z, x, y), data in tiles.items():
                db.execute('insert into tiles values (?,?,?,?)', (z, x, 2 ** z - 1 - y, data))
            db.commit()
            db.close()
            if os.path.exists(out):
                os.remove(out)
            subprocess.run([pmtiles, 'convert', mb, out], check=True)
        return
    from pmtiles.tile import Compression, TileType, zxy_to_tileid
    from pmtiles.writer import write
    if os.path.exists(out):
        os.remove(out)
    zs = [z for z, _, _ in tiles]
    with write(out) as wr:
        for (z, x, y), data in sorted(tiles.items(), key=lambda kv: zxy_to_tileid(*kv[0])):
            wr.write_tile(zxy_to_tileid(z, x, y), data)
        wr.finalize({
            'tile_type': TileType.WEBP, 'tile_compression': Compression.NONE,
            'min_zoom': min(zs), 'max_zoom': max(zs),
            'min_lon_e7': int(w * 1e7), 'min_lat_e7': int(s * 1e7), 'max_lon_e7': int(e * 1e7), 'max_lat_e7': int(n * 1e7),
            'center_zoom': MIN_ZOOM, 'center_lon_e7': int((w + e) / 2 * 1e7), 'center_lat_e7': int((s + n) / 2 * 1e7),
        }, dict(meta, name='rome-terrain', type='baselayer'))


def build_terrain(bbox, out, pmtiles, close_bbox=None, close_maxzoom=None):
    import numpy as np
    w, s, e, n = bbox
    jobs = []
    for z in range(MIN_ZOOM, MAX_ZOOM + 1):
        x0, y1 = tile_of(w, s, z)
        x1, y0 = tile_of(e, n, z)
        jobs += [(z, x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    if close_bbox:
        cw, cs, ce, cn = close_bbox
        for z in range(CLOSE_MIN_ZOOM, (close_maxzoom or CLOSE_MIN_ZOOM) + 1):
            x0, y1 = tile_of(cw, cs, z)
            x1, y0 = tile_of(ce, cn, z)
            jobs += [(z, x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    jobs = sorted(set(jobs))

    def fetch(job):
        z, x, y = job
        for attempt in range(4):
            try:
                return job, urllib.request.urlopen(TERRAIN_URL.format(z=z, x=x, y=y), timeout=60).read()
            except Exception:
                if attempt == 3:
                    raise

    with cf.ThreadPoolExecutor(16) as ex:
        raw = dict(ex.map(fetch, jobs))

    # Colosseum: the DEM has the building in it. Flatten to the median of a ring just outside (1.12-1.35 x).
    level = None
    if close_bbox:
        zc = close_maxzoom or CLOSE_MIN_ZOOM
        ring = []
        for (z, x, y), png in raw.items():
            if z == zc:
                el, sc = _decode(png), _ellipse_scale(z, x, y)
                ring.append(el[(sc > 1.12) & (sc < 1.35)])
        ring = np.concatenate(ring)
        level = float(np.median(ring))
        print(f'colosseum: ring median {level:.1f} m, ring range {ring.min():.1f}..{ring.max():.1f}')

    tiles = {}
    for (z, x, y), png in raw.items():
        if level is not None and z >= CLOSE_MIN_ZOOM:
            el, sc = _decode(png), _ellipse_scale(z, x, y)
            if (sc < 1.3).any():
                before = el[sc < 1.0].max() if (sc < 1.0).any() else None
                k = np.clip((1.3 - sc) / 0.3, 0, 1)          # 1 inside the edge, easing to 0 at 1.3 x
                k = np.where(sc <= 1.0, 1.0, k * k * (3 - 2 * k))
                el = el * (1 - k) + level * k
                if before is not None:
                    print(f'  flattened {z}/{x}/{y}: peak inside was {before:.1f} m')
                png = None
                img = _encode(el)
        if png is not None:
            from PIL import Image
            img = Image.open(io.BytesIO(png)).convert('RGB')
        buf = io.BytesIO()
        img.save(buf, 'webp', lossless=True, method=6)
        tiles[(z, x, y)] = buf.getvalue()

    meta = dict(name='terrain', format='webp', minzoom=str(MIN_ZOOM), maxzoom=str(max(z for z, _, _ in tiles)),
                attribution=ATTRIBUTION, encoding='terrarium')
    _write_pmtiles(tiles, out, pmtiles, meta, bbox)
    print(f'terrain: {len(jobs)} tiles, {os.path.getsize(out) / 1e6:.2f} MB')


def water_and_shore(water, bbox):
    """The water, and where it meets land: the edge of the cut-out is no coast, and drew a straight pen line through the sea south of Ostia."""
    from shapely.geometry import box, mapping
    w, s, e, n = bbox
    shore = water.boundary.difference(box(w, s, e, n).boundary.buffer(1e-5))
    return [{'type': 'Feature', 'properties': {'kind': 'area', 'noink': True}, 'geometry': mapping(water)},
            {'type': 'Feature', 'properties': {'kind': 'shore'}, 'geometry': mapping(shore)}]


def build_water(bbox, out):
    import pyarrow.compute as pc
    import pyarrow.dataset as ds
    import pyarrow.fs as pfs
    from shapely import ops, wkb
    from shapely.geometry import box, mapping

    w, s, e, n = bbox
    data = ds.dataset(OVERTURE_WATER, filesystem=pfs.S3FileSystem(anonymous=True, region='us-west-2'), format='parquet')
    f = (pc.field('bbox', 'xmax') > w) & (pc.field('bbox', 'xmin') < e) & (pc.field('bbox', 'ymax') > s) & (pc.field('bbox', 'ymin') < n)
    rows = data.to_table(filter=f, columns=['names', 'subtype', 'class', 'geometry']).to_pylist()
    clip = box(w, s, e, n)
    lines, polys = [], []
    for r in rows:
        g = wkb.loads(r['geometry']).intersection(clip)
        if g.is_empty:
            continue
        if r['subtype'] == 'river' and 'Line' in g.geom_type:
            lines.append((g, (r['names'] or {}).get('primary')))
        elif r['subtype'] in ('river', 'lake', 'canal', 'water', 'ocean') and 'Polygon' in g.geom_type \
                and r['class'] not in ('swimming_pool', 'reflecting_pool', 'fountain', 'basin', 'pond'):
            polys.append(g)
    m2 = 111e3 * 111e3 * math.cos(math.radians((s + n) / 2))   # square degrees to m2, near enough
    near_river = ops.unary_union([l.buffer(0.0008) for l, _ in lines]) if lines else None
    keep = [p for p in polys if (near_river is not None and p.intersects(near_river)) or p.area * m2 > 5e4]
    feats = []
    if keep:
        feats.extend(water_and_shore(ops.unary_union(keep).simplify(0.00003), bbox))
    for l, name in lines:
        feats.append({'type': 'Feature', 'properties': {'kind': 'river', 'name': name}, 'geometry': mapping(l.simplify(0.00003))})
    text = json.dumps({'type': 'FeatureCollection', 'features': feats}, separators=(',', ':'))
    text = re.sub(r'(\d+\.\d{6})\d+', r'\1', text)
    with open(out, 'w') as fh:
        fh.write(text)
    print(f'water: {len(lines)} river lines, {len(keep)} areas, {len(text) // 1024} KB')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('city')
    ap.add_argument('bbox', nargs=4, type=float, metavar=('W', 'S', 'E', 'N'))
    ap.add_argument('--pmtiles', default='pmtiles')
    ap.add_argument('--only', choices=['terrain', 'water'])
    ap.add_argument('--close-bbox', nargs=4, type=float, metavar=('W', 'S', 'E', 'N'), help='extra zoom 13..--close-maxzoom tiles for this box')
    ap.add_argument('--close-maxzoom', type=int, default=14)
    a = ap.parse_args()
    root = os.path.join(os.path.dirname(__file__), '..', 'public', 'map-cities', a.city)
    os.makedirs(root, exist_ok=True)
    if a.only in (None, 'terrain'):
        build_terrain(a.bbox, os.path.join(root, 'terrain.pmtiles'), a.pmtiles, a.close_bbox, a.close_maxzoom)
    if a.only in (None, 'water'):
        build_water(a.bbox, os.path.join(root, 'water.geojson'))


if __name__ == '__main__':
    main()
