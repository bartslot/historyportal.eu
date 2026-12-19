#!/usr/bin/env python3
"""
build-detail-coast.py — the real coastline for close-ups on the lesson map (resources/js/map-detail-coast.js).

Bart, 2026-12-19: "We can't zoom in too much. I need a bit more detail in for example Constantinople, where the
chain was." The chart's coast is Natural Earth 1:50m smoothed to ~3 km (build-chart-data.py): no Golden Horn.
This builds OpenStreetMap's coastline, as Overture Maps publishes it (base theme, type=land, subtype=land: the
land polygons cut from OSM's coastline; ODbL), into ONE PMTiles file, so the server holds one file and not the
quarter of a million tiles a world at zoom 10 would be.

Steps (each writes into --work, and skips what is already there):

  fetch   Overture's land polygons, one 30-degree band at a time (anonymous S3, ~2.3 GB of parquet in all), and
          its lakes, lagoons and wide rivers (WATER_SUBTYPES), cut out of the land: the Venetian lagoon
  cells   per 2-degree cell and per level: the land tidied (piers and docks narrower than 2 r closed and opened
          away), its coast as lines that run land-on-the-left (the chart's dashed line is offset to the right),
          and the water of every cell near land (drawn over the chart's land wash, which lies across straits)
  tiles   tippecanoe -> public/map-detail/coast.pmtiles (zoom 6-10; MapLibre overzooms past 10)
  wash    public/map-chart/wash-land-full/4: the chart's land wash with its colour carried a little out to sea
          and no coastline in its alpha, for under the real coast (otherwise the old z4 coast shows as a seam)

  python3 scripts/build-detail-coast.py --work /tmp/coast all
  python3 scripts/build-detail-coast.py --work /tmp/coast wash

Needs: pyarrow, shapely, numpy, scipy, pillow; tippecanoe (github.com/felt/tippecanoe) on PATH or --tippecanoe.
The pmtiles is media, git-ignored: rsync it on its own (docs/detail-coast.md). wash-land-full is small and in git.
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OVERTURE = 'overturemaps-us-west-2/release/2026-12-16.0/theme=base/type=land/'
OVERTURE_WATER = 'overturemaps-us-west-2/release/2026-12-16.0/theme=base/type=water/'
# Inland water cut out of the land: OSM's coastline runs along the Lido, so without this the Venetian lagoon
# was land. Lakes, lagoons and wide rivers only; ponds, pools and ditches would be specks at any lesson zoom.
# Not 'canal' or 'water': round Venice those are the fish farms' dykes, a scribble of ink at zoom 11.
WATER_SUBTYPES = ['lake', 'river', 'reservoir']
WATER_MIN_KM2 = 0.2                 # fetched; drawn from LAKE_KM2_NEAR (z10+) and LAKE_KM2_FAR (z6-9)
LAKE_KM2_NEAR = 2.0
LAKE_KM2_FAR = 20.0
BANDS = list(range(-180, 180, 30))
LAT_MIN, LAT_MAX = -60, 84          # Antarctica's ice shelves are not a lesson's coast
CELL = 2.0
MARGIN = 0.03                       # cells are tidied with this much around them, so no seam shows at their edge
MAX_COORDS = 100_000             # a cell with more coast points than this is cut in four (memory)
NEAR_LAND = 0.2                     # a cell this close to land gets its water as polygons (the land wash spills ~8 km)
# (minzoom, maxzoom, opening/closing radius m, simplify m): far views keep a calmer line, z10 is what overzooms
LEVELS = [(6, 9, 300, 80), (10, 10, 40, 0)]
M = 1 / 111320.0                    # degrees per metre of latitude
SMOOTH_PASSES = 2


def fetch(work: Path) -> None:
    import pyarrow.compute as pc
    import pyarrow.dataset as ds
    import pyarrow.fs as pfs
    import pyarrow.parquet as pq
    (work / 'raw').mkdir(parents=True, exist_ok=True)
    fs = pfs.S3FileSystem(anonymous=True, region='us-west-2')
    data = ds.dataset(OVERTURE, filesystem=fs, format='parquet')
    for x0 in BANDS:
        out = work / 'raw' / f'{x0}.parquet'
        if out.exists():
            continue
        t = time.time()
        f = ((pc.field('subtype') == 'land') & (pc.field('bbox', 'xmax') > x0) & (pc.field('bbox', 'xmin') < x0 + 30)
             & (pc.field('bbox', 'ymax') > LAT_MIN))
        table = data.to_table(columns=['geometry', 'bbox'], filter=f)
        pq.write_table(table, out)
        print(f'fetch {x0}: {table.num_rows} pieces, {time.time() - t:.0f} s', flush=True)


def fetch_water(work: Path, jobs: int = 4) -> None:
    """Per 2-degree strip straight from S3 (a band of Europe's ponds did not fit in memory), big ones only."""
    (work / 'strips-water').mkdir(parents=True, exist_ok=True)
    todo = [x for x in range(-180, 180, int(CELL)) if not (work / 'strips-water' / f'{x}.parquet').exists()]
    with ProcessPoolExecutor(jobs) as pool:
        for msg in pool.map(_fetch_water_strip, [(work, x) for x in todo]):
            print(msg, flush=True)


def _fetch_water_strip(args: tuple) -> str:
    work, x = args
    import numpy as np
    import pyarrow as pa
    import pyarrow.compute as pc
    import pyarrow.dataset as ds
    import pyarrow.fs as pfs
    import pyarrow.parquet as pq
    import shapely
    t = time.time()
    data = ds.dataset(OVERTURE_WATER, filesystem=pfs.S3FileSystem(anonymous=True, region='us-west-2'), format='parquet')
    # its box must hold WATER_MIN_KM2 before it is worth decoding (at the pole a degree of longitude is nothing; 0.2 of a degree is safe)
    span = (pc.field('bbox', 'xmax') - pc.field('bbox', 'xmin')) * (pc.field('bbox', 'ymax') - pc.field('bbox', 'ymin'))
    f = (pc.field('subtype').isin(WATER_SUBTYPES) & (pc.field('bbox', 'xmax') > x - 0.3) & (pc.field('bbox', 'xmin') < x + CELL + 0.3)
         & (pc.field('bbox', 'ymax') > LAT_MIN) & (span > WATER_MIN_KM2 / 111.32 ** 2))
    table = data.to_table(columns=['geometry', 'bbox'], filter=f)
    g = shapely.from_wkb(table['geometry'].to_numpy(zero_copy_only=False))
    lat = np.radians(shapely.get_y(shapely.centroid(g))) if len(g) else np.array([])
    keep = np.isin(shapely.get_type_id(g), [3, 6]) & (shapely.area(g) * 111.32 ** 2 * np.cos(lat) >= WATER_MIN_KM2)
    table = table.filter(pa.array(keep, type=pa.bool_()))
    pq.write_table(table, work / 'strips-water' / f'{x}.parquet')
    return f'water {x}: {table.num_rows} lakes and rivers, {time.time() - t:.0f} s'


def _cells(args: tuple) -> str:
    """One strip of cells (x0..x1, all latitudes) -> GeoJSONSeq. A strip, not a band: a band of Europe is 10 GB in memory."""
    raw, raw_water, coarse_path, x0, x1, out = args
    import numpy as np
    import pyarrow.compute as pc
    import shapely
    from shapely import affinity
    from shapely.geometry.polygon import orient
    from shapely.ops import unary_union

    import pyarrow.parquet as pq
    table = pq.read_table(raw)   # the strip's own file (split_strips): a whole band of Canada is 4 GB in memory
    geoms = shapely.from_wkb(table['geometry'].to_numpy(zero_copy_only=False))
    lakes = shapely.from_wkb(pq.read_table(raw_water)['geometry'].to_numpy(zero_copy_only=False)) if raw_water.exists() else np.array([])
    ltree = shapely.STRtree(lakes)
    lake_km2 = shapely.area(lakes) * 111.32 ** 2 * np.cos(np.radians(shapely.get_y(shapely.centroid(lakes)))) if len(lakes) else np.array([])
    del table   # and make_valid per cell, not here: a whole strip of Chile's fjords twice over was 5 GB
    tree = shapely.STRtree(geoms)
    coarse = np.array([g for g in (shapely.make_valid(shapely.geometry.shape(f['geometry']))
                                   for f in json.load(open(coarse_path))['features']) if not g.is_empty])
    ctree = shapely.STRtree(coarse)

    def polys(g):
        return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and not p.is_empty]

    def tidy(g, r_m, simp_m, k):
        """Opening then closing, in a frame where a metre is a metre both ways: piers and docks narrower than 2 r go."""
        g = affinity.scale(g, xfact=k, yfact=1, origin=(0, 0))
        r = r_m * M
        # thinned first: OSM puts a point every few metres, and buffering them all was most of an hour (and 5 GB)
        g = g.simplify(r / 5)
        g = g.buffer(-r, quad_segs=4).buffer(2 * r, quad_segs=4).buffer(-r, quad_segs=4)
        if simp_m:
            g = g.simplify(simp_m * M)
        # corner cutting, as the chart's own coast (build-chart-data.py chaikin): the buffers leave chamfers and
        # OSM's survey corners, which read as a ruler at zoom 12. Done before the cut to the cell, so cell edges stay straight.
        g = shapely.make_valid(shapely.MultiPolygon([smooth(p) for p in polys(g)])).simplify(2 * M)
        return affinity.scale(g, xfact=1 / k, yfact=1, origin=(0, 0))

    def chaikin(ring):
        pts = np.asarray(ring.coords)[:-1]
        for _ in range(SMOOTH_PASSES):
            nxt = np.roll(pts, -1, axis=0)
            pts = np.stack([0.75 * pts + 0.25 * nxt, 0.25 * pts + 0.75 * nxt], axis=1).reshape(-1, 2)
        return pts

    def smooth(p):
        if len(p.exterior.coords) < 4:
            return p
        holes = [chaikin(h) for h in p.interiors if len(h.coords) >= 4]
        return shapely.Polygon(chaikin(p.exterior), holes)

    n = 0
    part = out.with_suffix('.part')   # renamed when whole: a strip killed halfway is done again, not skipped
    with open(part, 'w') as fo:
        def emit(g, props, zmin, zmax):
            nonlocal n
            n += 1
            fo.write(json.dumps({'type': 'Feature', 'tippecanoe': {'minzoom': zmin, 'maxzoom': zmax}, 'properties': props,
                                 'geometry': shapely.geometry.mapping(g)}) + '\n')
        def do_cell(cell):
            around = cell.buffer(NEAR_LAND)
            if not len(tree.query(around, predicate='intersects')) and not len(ctree.query(around, predicate='intersects')):
                return   # open ocean: the world-wide sea fill (detail-sea) covers it
            idx = tree.query(cell.buffer(MARGIN, join_style='mitre'), predicate='intersects')
            # a fjord coast (Norway, Alaska, Chile) in one 2-degree cell took 5 GB to buffer: split it until it is small
            x0_, y0_, x1_, y1_ = cell.bounds
            big = cell.buffer(MARGIN, join_style='mitre')
            # cut first: one OSM piece can be all of Ellesmere Island (220 000 points) and meets dozens of cells
            pieces = shapely.clip_by_rect(geoms[idx], *big.bounds) if len(idx) else geoms[idx]
            if len(idx) and x1_ - x0_ > 0.125 and shapely.get_num_coordinates(pieces).sum() > MAX_COORDS:
                xm, ym = (x0_ + x1_) / 2, (y0_ + y1_) / 2
                for q in (shapely.box(x0_, y0_, xm, ym), shapely.box(xm, y0_, x1_, ym), shapely.box(x0_, ym, xm, y1_), shapely.box(xm, ym, x1_, y1_)):
                    do_cell(q)
                return
            k = math.cos(math.radians(cell.centroid.y))
            real = shapely.intersection(unary_union(shapely.make_valid(pieces)), big) if len(idx) else shapely.Polygon()
            lidx = ltree.query(big, predicate='intersects') if len(lakes) and len(idx) else []
            # lakes are cut from the TIDIED land: buffering a Canadian cell with thousands of lake holes took minutes
            wet_all = shapely.clip_by_rect(lakes[lidx], *big.bounds) if len(lidx) else None
            wet_km2 = lake_km2[lidx] if len(lidx) else None   # the whole lake's, so one cut by a cell edge stays whole
            edge = cell.exterior.buffer(1e-7)
            for zmin, zmax, r_m, simp in LEVELS:
                land = shapely.make_valid(shapely.intersection(tidy(real, r_m, simp, k), cell)) if not real.is_empty else shapely.Polygon()
                if wet_all is not None and not land.is_empty:
                    # a far view keeps only lakes wider than its tidy radius would leave anyway
                    # each lake thinned on its own (one simplify over a union of thousands took minutes); a far view
                    # keeps the lakes of a square kilometre and up
                    wet = shapely.make_valid(shapely.simplify(wet_all, r_m * M / 5, preserve_topology=False))
                    # the lakes a view can show: the first world build with every lake over 0.2 km2 was 500 MB,
                    # nearly all of it Canada's and Finland's ponds
                    wet = wet[wet_km2 >= (LAKE_KM2_FAR if r_m > 100 else LAKE_KM2_NEAR)]
                    if len(wet):
                        land = shapely.make_valid(shapely.difference(land, unary_union(wet)))
                for p in polys(land):
                    p = orient(p, 1.0)   # land on the left, as the chart's own coast rings
                    a = round(abs(p.area) * 111.32 ** 2 * k, 2)
                    emit(p, {'a': a}, zmin, zmax)
                    line = shapely.difference(p.boundary, edge)   # the cell's own cut is not coast
                    if line.geom_type == 'MultiLineString':
                        line = shapely.line_merge(line)
                    if not line.is_empty:
                        emit(line, {'a': a, 'c': 1}, zmin, zmax)
                for p in polys(shapely.make_valid(shapely.difference(cell, land))):
                    if p.area * 111.32 ** 2 * k > 0.0005:
                        emit(p, {'w': 1}, zmin, zmax)

        for j in range(math.ceil((LAT_MAX - LAT_MIN) / CELL)):
            cy0 = LAT_MIN + j * CELL
            do_cell(shapely.box(x0, cy0, x1, min(LAT_MAX, cy0 + CELL)))
    part.rename(out)
    return f'{out.name}: {n} features'


def split_strips(work: Path) -> None:
    """Each band's pieces into one parquet per 2-degree strip (with what overlaps it), one band in memory at a time."""
    import pyarrow.compute as pc
    import pyarrow.parquet as pq
    (work / 'strips').mkdir(parents=True, exist_ok=True)
    for x0 in BANDS:
        xs = [x for x in range(x0, x0 + 30, int(CELL)) if not (work / 'strips' / f'{x}.parquet').exists()]
        if not xs:
            continue
        table = pq.read_table(work / 'raw' / f'{x0}.parquet')
        bb = table['bbox']
        for x in xs:
            keep = pc.and_(pc.greater(pc.struct_field(bb, 'xmax'), x - 0.3), pc.less(pc.struct_field(bb, 'xmin'), x + CELL + 0.3))
            pq.write_table(table.filter(keep), work / 'strips' / f'{x}.parquet')
        del table, bb


def cells(work: Path, jobs: int) -> None:
    split_strips(work)
    (work / 'cells').mkdir(parents=True, exist_ok=True)
    todo = []
    for x0 in BANDS:
        for x in range(x0, x0 + 30, int(CELL)):
            out = work / 'cells' / f'{x}.geojsonl'
            if not out.exists():
                todo.append((work / 'strips' / f'{x}.parquet', work / 'strips-water' / f'{x}.parquet', ROOT / 'public/map-chart/land.geojson', x, x + CELL, out))
    with ProcessPoolExecutor(jobs) as pool:
        for msg in pool.map(_cells, todo):
            print('cells', msg, flush=True)


def tiles(work: Path, tippecanoe: str) -> None:
    out = ROOT / 'public/map-detail/coast.pmtiles'
    out.parent.mkdir(parents=True, exist_ok=True)
    parts = sorted((work / 'cells').glob('*.geojsonl'))
    subprocess.run([tippecanoe, '-q', '-f', '-o', str(out), '-l', 'coast', '-Z6', '-z10', '--no-feature-limit',
                    '--no-tile-size-limit', '--simplification=2', '--simplification-at-maximum-zoom=1', '-P',
                    '--attribution=© OpenStreetMap contributors (ODbL), via Overture Maps', *map(str, parts)], check=True)
    print('tiles', out, f'{out.stat().st_size / 1e6:.1f} MB')


def wash() -> None:
    """The land wash's colour, carried out to sea by nearest pixel, alpha by distance to the old coast only."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage
    src, dst, z = ROOT / 'public/map-chart/wash-land', ROOT / 'public/map-chart/wash-land-full', 4
    n = 2 ** z
    mosaic = np.zeros((256 * n, 256 * n, 4), np.uint8)
    for x in range(n):
        for y in range(n):
            mosaic[y * 256:(y + 1) * 256, x * 256:(x + 1) * 256] = np.asarray(Image.open(src / str(z) / str(x) / f'{y}.webp').convert('RGBA'))
    land = mosaic[..., 3] > 0
    # nearest land pixel's colour everywhere (wrapping at the date line)
    pad = 64
    wrapped = np.pad(land, ((0, 0), (pad, pad)), mode='wrap')
    _, (iy, ix) = ndimage.distance_transform_edt(~wrapped, return_indices=True)
    rgb = np.pad(mosaic[..., :3], ((0, 0), (pad, pad), (0, 0)), mode='wrap')[iy, ix][:, pad:-pad]
    # opaque on the land and two pixels (~15 km) beyond, so the real coast never meets the wash's edge; then a
    # pixel's feather. Open ocean stays clear: there the close-up's own sea fill shows.
    dist = ndimage.distance_transform_edt(~wrapped)[:, pad:-pad]
    alpha = np.clip(3 - dist, 0, 1) * 255
    out = np.dstack([rgb, alpha]).astype(np.uint8)
    count = 0
    for x in range(n):
        for y in range(n):
            tile = out[y * 256:(y + 1) * 256, x * 256:(x + 1) * 256]
            path = dst / str(z) / str(x) / f'{y}.webp'
            path.parent.mkdir(parents=True, exist_ok=True)
            Image.fromarray(tile, 'RGBA').save(path, quality=88, alpha_quality=80, method=6)
            count += 1
    print('wash', count, 'tiles')


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('step', choices=['fetch', 'cells', 'tiles', 'wash', 'all'])
    ap.add_argument('--work', type=Path, default=Path('/tmp/detail-coast'))
    ap.add_argument('--jobs', type=int, default=2)   # a strip of Alaska or Norway can take 5 GB
    ap.add_argument('--tippecanoe', default='tippecanoe')
    a = ap.parse_args()
    if a.step in ('fetch', 'all'):
        fetch(a.work)
        fetch_water(a.work)
    if a.step in ('cells', 'all'):
        cells(a.work, a.jobs)
    if a.step in ('tiles', 'all'):
        tiles(a.work, a.tippecanoe)
    if a.step in ('wash', 'all'):
        wash()


if __name__ == '__main__':
    sys.exit(main())
