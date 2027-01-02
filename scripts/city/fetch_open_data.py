#!/usr/bin/env python3
"""Fetch a city's open map data once, for its source in scripts/city/cities/: today's streets, waters and building outlines from
Overture Maps (OpenStreetMap among its sources), read straight from the public release, no account needed.

    python3 scripts/city/fetch_open_data.py venice 12.305 45.420 12.365 45.450        west south east north

Writes <city>-{roads,water,bld}.json into the cache folder that cities/common.py reads (CITY_DATA, default /tmp/w). They are not
kept in git: a few MB each and easy to fetch again. Needs pyarrow and shapely. The release is named so the same call gives the
same data; see https://docs.overturemaps.org/release/latest/ for a newer one."""
import argparse
import json
import os

import pyarrow.compute as pc
import pyarrow.dataset as ds
import pyarrow.fs as pfs
from shapely import wkb
from shapely.geometry import mapping

RELEASE = '2026-12-16.0'
WHAT = (('roads', 'theme=transportation/type=segment/', ['names', 'class', 'subtype']),
        ('water', 'theme=base/type=water/', ['names', 'subtype', 'class']),
        ('bld', 'theme=buildings/type=building/', ['names', 'class', 'height']))


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('city')
    a.add_argument('bbox', nargs=4, type=float, metavar='DEG', help='west south east north')
    a.add_argument('--release', default=RELEASE)
    o = a.parse_args()
    w, s, e, n = o.bbox
    out = os.environ.get('CITY_DATA', '/tmp/w')
    os.makedirs(out, exist_ok=True)
    fs = pfs.S3FileSystem(anonymous=True, region='us-west-2')
    box = (pc.field('bbox', 'xmax') > w) & (pc.field('bbox', 'xmin') < e) & (pc.field('bbox', 'ymax') > s) & (pc.field('bbox', 'ymin') < n)
    for name, path, cols in WHAT:
        table = ds.dataset(f'overturemaps-us-west-2/release/{o.release}/{path}', filesystem=fs, format='parquet').to_table(filter=box, columns=cols + ['geometry'])
        features = []
        for r in table.to_pylist():
            g = wkb.loads(r.pop('geometry'))
            r['names'] = (r.get('names') or {}).get('primary')
            features.append(dict(type='Feature', properties={k: v for k, v in r.items() if v is not None}, geometry=mapping(g)))
        with open(os.path.join(out, f'{o.city}-{name}.json'), 'w') as f:
            json.dump(dict(type='FeatureCollection', features=features), f)
        print(o.city, name, len(features), flush=True)


if __name__ == '__main__':
    main()
