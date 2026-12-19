#!/usr/bin/env python3
"""
Build a city's close-up pack for the lesson map: its hills and its water.

    python3 scripts/build-city-pack.py rome 12.25 41.70 12.75 42.05

Writes public/map-cities/<city>/terrain.pmtiles and water.geojson, then add the city to `cities` in
resources/js/timemap/landmarks.json (map-landmarks.js reads it).

- terrain: Mapzen Terrain Tiles (Terrarium PNG, AWS open data, s3.amazonaws.com/elevation-tiles-prod),
  zoom 6-12, re-encoded as lossless webp in one PMTiles file. Rome is 6.7 MB.
- water: Overture base/water (OpenStreetMap). The close-up coast keeps only water areas of 2 km2 and up
  (docs/detail-coast.md), and OSM draws the Tiber's banks as many small polygons, so the Tiber was missing.
  Here: every river line, the water polygons that touch a river (its banks), and lakes of 0.05 km2 and up.
  Pools, fountains, basins and ponds are left out.

Needs: pyarrow, shapely, pillow; the pmtiles CLI (github.com/protomaps/go-pmtiles) on PATH or --pmtiles.
"""
import argparse
import concurrent.futures as cf
import io
import json
import math
import os
import re
import sqlite3
import subprocess
import tempfile
import urllib.request

OVERTURE_WATER = 'overturemaps-us-west-2/release/2026-12-16.0/theme=base/type=water/'
TERRAIN_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
MIN_ZOOM, MAX_ZOOM = 6, 12
ATTRIBUTION = 'Elevation: Mapzen Terrain Tiles (SRTM and others)'


def tile_of(lon, lat, z):
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    return x, y


def build_terrain(bbox, out, pmtiles):
    from PIL import Image
    w, s, e, n = bbox
    jobs = []
    for z in range(MIN_ZOOM, MAX_ZOOM + 1):
        x0, y1 = tile_of(w, s, z)
        x1, y0 = tile_of(e, n, z)
        jobs += [(z, x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]

    def fetch(job):
        z, x, y = job
        png = urllib.request.urlopen(TERRAIN_URL.format(z=z, x=x, y=y), timeout=60).read()
        buf = io.BytesIO()
        Image.open(io.BytesIO(png)).convert('RGB').save(buf, 'webp', lossless=True, method=6)
        return job, buf.getvalue()

    with tempfile.TemporaryDirectory() as tmp:
        mb = os.path.join(tmp, 'terrain.mbtiles')
        db = sqlite3.connect(mb)
        db.execute('create table metadata (name text, value text)')
        db.execute('create table tiles (zoom_level integer, tile_column integer, tile_row integer, tile_data blob)')
        meta = dict(name='terrain', format='webp', minzoom=str(MIN_ZOOM), maxzoom=str(MAX_ZOOM),
                    bounds=f'{w},{s},{e},{n}', type='baselayer', attribution=ATTRIBUTION, encoding='terrarium')
        db.executemany('insert into metadata values (?,?)', meta.items())
        with cf.ThreadPoolExecutor(16) as ex:
            for (z, x, y), data in ex.map(fetch, jobs):
                db.execute('insert into tiles values (?,?,?,?)', (z, x, 2 ** z - 1 - y, data))
        db.commit()
        db.close()
        if os.path.exists(out):
            os.remove(out)
        subprocess.run([pmtiles, 'convert', mb, out], check=True)
    print(f'terrain: {len(jobs)} tiles, {os.path.getsize(out) / 1e6:.1f} MB')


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
        feats.append({'type': 'Feature', 'properties': {'kind': 'area'}, 'geometry': mapping(ops.unary_union(keep).simplify(0.00003))})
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
    a = ap.parse_args()
    root = os.path.join(os.path.dirname(__file__), '..', 'public', 'map-cities', a.city)
    os.makedirs(root, exist_ok=True)
    if a.only in (None, 'terrain'):
        build_terrain(a.bbox, os.path.join(root, 'terrain.pmtiles'), a.pmtiles)
    if a.only in (None, 'water'):
        build_water(a.bbox, os.path.join(root, 'water.geojson'))


if __name__ == '__main__':
    main()
