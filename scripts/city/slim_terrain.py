#!/usr/bin/env python3
"""Make a town's file of hills smaller without moving its ground: python3 scripts/city/slim_terrain.py rome

Rome's comes straight from Mapzen (scripts/build-city-pack.py), its heights to 4 mm, and what a webp cannot pack is that noise: 10 MB,
where the other towns, smoothed by terrain.py, have under 0.5. On a line of 150 kB a second the camera was there long before the hills
(Mac, check 61). Heights are rounded per zoom, to STEP of a metre: finest where people stand. Run it again after a new build; twice does no harm.
"""
import concurrent.futures as cf
import importlib.util
import io
import os
import sys

import numpy as np
from pmtiles.reader import MmapSource, Reader, all_tiles

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
spec = importlib.util.spec_from_file_location('pack', os.path.join(ROOT, 'scripts', 'build-city-pack.py'))
pack = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pack)
STEP = {14: 1 / 8, 13: 1 / 4, 12: 1 / 2, 11: 1 / 2, 10: 1 / 2}   # metres; the zooms under 10: one


def slim(job):
    (z, x, y), data = job
    buf, step = io.BytesIO(), STEP.get(z, 1)
    pack._encode(np.round(pack._decode(data) / step) * step).save(buf, 'webp', lossless=True, method=6)
    return (z, x, y), min(buf.getvalue(), data, key=len)


def main(city):
    out = os.path.join(ROOT, 'public', 'map-cities', city, 'terrain.pmtiles')
    with open(out, 'rb') as f:
        src = MmapSource(f)
        head, meta, tiles = Reader(src).header(), Reader(src).metadata(), list(all_tiles(src))
        with cf.ProcessPoolExecutor() as ex:
            less = dict(ex.map(slim, tiles))
    was = os.path.getsize(out)
    pack._write_pmtiles(less, out, 'pmtiles', meta, [head[k] / 1e7 for k in ('min_lon_e7', 'min_lat_e7', 'max_lon_e7', 'max_lat_e7')])
    print(f'{city}: {len(less)} tiles, {was / 1e6:.2f} -> {os.path.getsize(out) / 1e6:.2f} MB')


if __name__ == '__main__':
    for c in sys.argv[1:]:
        main(c)
