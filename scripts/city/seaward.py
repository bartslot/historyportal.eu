#!/usr/bin/env python3
"""The sea beyond a town's own piece of map: plan.json `seaward`, where country.js lays no fields.

The town's water ends at the edge of its box; past that the fields lay on over the Sea of Marmara, up to the horizon (cloud
picture after Mac check 68). Where open water reaches the edge of the box it is taken to run on straight out: right for these
towns as far as the eye can tell fields from haze, not a map.

    python3 scripts/city/seaward.py constantinople carthage
"""
import json
import math
import os
import sys

from shapely.geometry import LineString, Point, box, mapping, shape
from shapely.ops import unary_union

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'map-cities')
OUT_M, LEAST_M = 12000, 300     # how far out; narrower water at the edge is a river's mouth or a pool


def seaward(water, bbox):
    """@param water: water.geojson as a dict @param bbox: W S E N of the town's box @returns a geometry in lng/lat, or None"""
    w, s, e, n = bbox
    ky = 110574.0
    kx = 111320.0 * math.cos(math.radians((s + n) / 2))
    wet = unary_union([shape(f['geometry']).buffer(0) for f in water['features'] if f['properties'].get('kind') == 'area'])
    if wet.is_empty:
        return None
    dx, dy = OUT_M / kx, OUT_M / ky
    near = wet.buffer(4 / ky)
    parts = []
    for a, b, (ox, oy) in (((w, s), (e, s), (0, -dy)), ((w, n), (e, n), (0, dy)), ((w, s), (w, n), (-dx, 0)), ((e, s), (e, n), (dx, 0))):
        g = LineString([a, b]).intersection(near)
        for line in getattr(g, 'geoms', [g]):
            if line.is_empty or line.geom_type != 'LineString' or math.hypot((line.bounds[2] - line.bounds[0]) * kx, (line.bounds[3] - line.bounds[1]) * ky) < LEAST_M:
                continue
            x0, y0, x1, y1 = line.bounds
            parts.append(box(min(x0, x0 + ox), min(y0, y0 + oy), max(x1, x1 + ox), max(y1, y1 + oy)))
    for x, y, sx, sy in ((w, s, -1, -1), (e, s, 1, -1), (w, n, -1, 1), (e, n, 1, 1)):
        if parts and near.contains(Point(x, y)):
            parts.append(box(min(x, x + sx * dx), min(y, y + sy * dy), max(x, x + sx * dx), max(y, y + sy * dy)))
    return unary_union(parts) if parts else None


def put(city, plan):
    """Sets or takes away plan['seaward']; True if there is sea."""
    water = json.load(open(os.path.join(BASE, city, 'water.geojson'), encoding='utf-8'))
    bbox = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cities', 'out', f'{city}.json'), encoding='utf-8'))['bbox']
    g = seaward(water, bbox)
    plan.pop('seaward', None)
    if g is not None:
        m = mapping(g)
        plan['seaward'] = json.loads(json.dumps(m), parse_float=lambda v: round(float(v), 6))
    return g is not None


if __name__ == '__main__':
    for city in sys.argv[1:]:
        path = os.path.join(BASE, city, 'plan.json')
        plan = json.load(open(path, encoding='utf-8'))
        print(city, 'sea beyond its box' if put(city, plan) else 'no open sea at its edge')
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(plan, f, separators=(',', ':'), ensure_ascii=False)
