#!/usr/bin/env python3
"""The Via Appia's course and its standing monuments from open map data (Bart 12-23: replace the stretch typed from memory).

    python3 scripts/city/rome_appia_data.py            # fetches once into $CITY_DATA/rome-appia-*.json, writes rome_appia_data.json

Reads Overture Maps (release RELEASE, anonymous S3, no account) in BBOX: transportation segments, buildings (most of them
OpenStreetMap ways), places and base land use. Writes scripts/city/rome_appia_data.json, which rome_lanciani_trace.py reads:

  line       the road, lng/lat, simplified to 1 m: from the Porta Capena along the middle of the Viale delle Terme di Caracalla
             (the boulevard's outermost carriageways, halved every 10 m) to the Piazzale Numa Pompilio, straight across it, then the Via di Porta San
             Sebastiano and the Via Appia Antica, segment by segment, to 60 m past Casal Rotondo (the sixth mile). The modern
             roads keep the ancient line here; the first point, where the street between the Palatine and the Caelian leaves
             Lanciani's plan, is not from this data and is given by the trace script.
  monuments  each named one by key: its record (Overture id, OpenStreetMap way or relation, or the place's own sources), its
             footprint in lng/lat where the data has one, centroid, area, the sides and bearing of its least rectangle, and
             how far it stands from the road's centre line.
Needs pyarrow and shapely. Data: Overture Maps Foundation (ODbL for the OpenStreetMap-derived layers; places CDLA Permissive 2.0).
"""
import heapq
import json
import math
import os

import numpy as np
import shapely
from shapely.geometry import LineString, Point, mapping, shape
from shapely.ops import substring

RELEASE = '2026-12-16.0'
BBOX = (12.48, 41.81, 12.57, 41.89)
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'rome_appia_data.json')
CACHE = os.environ.get('CITY_DATA', '/tmp/w')
LAT0 = 41.8902
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110574.0
LANCIANI_END = (12.4894083, 41.8857281)
VIALE_END_LAT = 41.8803                     # the boulevard's two carriageways part here, at the Piazzale Numa Pompilio
PSS_START = (12.49642, 41.87932)            # where the Via di Porta San Sebastiano leaves the Piazzale Numa Pompilio     # rome_lanciani_trace.ll(985, 2590): where the traced street leaves the plan
FETCH = (('roads', 'theme=transportation/type=segment/', ['id', 'names', 'class', 'subtype', 'sources']),
         ('bld', 'theme=buildings/type=building/', ['id', 'names', 'class', 'height', 'sources']),
         ('places', 'theme=places/type=place/', ['id', 'names', 'basic_category', 'sources']),
         ('land_use', 'theme=base/type=land_use/', ['id', 'names', 'class', 'subtype', 'sources']))

# The monuments, by what the data calls them. `layer` bld: an OpenStreetMap footprint (through Overture buildings);
# places: a point only (Meta / BrightQuery places through Overture, no footprint); land_use: an area's centroid.
MONUMENTS = {
    'baths_caracalla': ('bld', None, 'Terme di Caracalla, the main block (unnamed OSM relation r2723446)'),
    'scipios': ('places', 'Tomb of the Scipios', None),
    'hylas': ('places', 'Columbarium of the Scipios', 'no record named Pomponius Hylas; this place in the Parco degli Scipioni is the only columbarium'),
    'geta': ('bld', 'Sepolcro di Geta', None),
    'priscilla': ('bld', 'Tomba di Priscilla', None),
    'servilii': ('bld', 'Tomba dei Servilii', None),
    'metella': ('bld', 'Mausoleo di Cecilia Metella', None),
    'servilius_quartus': ('bld', 'Sepolcro di M. Servilio Quarto', None),
    'seneca': ('bld', 'Sepolcro di Seneca', None),
    'hilarus_fuscus': ('bld', 'Monumento Funerario Hilarus Fuscus', None),
    'claudius_secundus': ('bld', 'Monumento Funerario T Claudius Secundus', None),
    'rabirii': ('bld', 'Monumento Funerario Rabirii', None),
    'festoni': ('bld', 'Monumento Funerario dei Festoni', None),
    'frontespizio': ('bld', 'Monumento Funerario del Frontespizio', None),
    'laterizio_1': ('bld', 'Monumento Funerario c.d. Laterizio I', None),
    'laterizio_2': ('bld', 'Monumento Funerario c.d. Laterizio II', None),
    'nuclei_a': ('bld', 'Due nuclei a torre', 0),
    'nuclei_b': ('bld', 'Due nuclei a torre', 1),
    'horatii': ('places', 'Tumuli Degli Orazi E Curiazi', 'a BrightQuery place (filed as a public fountain); no OSM record'),
    'quintili_nymphaeum': ('bld', 'Ninfeo Villa dei Quintili', None),
    'quintili_villa': ('land_use', 'Villa dei Quintili', 'centroid of the OSM park round the villa\'s remains'),
    'casal_rotondo': ('bld', 'Casal Rotondo', None),
    'porta_san_sebastiano': ('bld', 'Porta San Sebastiano', 'the later gate (Aurelian Walls, 271-275): not drawn in 210'),
}


def m(c):
    return ((c[0] - 12.49) * KX, (c[1] - 41.88) * KY)


def ll(p, nd=7):
    return [round(p[0] / KX + 12.49, nd), round(p[1] / KY + 41.88, nd)]


def M(g):
    return shapely.transform(g, lambda a: (a - [12.49, 41.88]) * [KX, KY])


def fetch():
    import pyarrow.compute as pc
    import pyarrow.dataset as ds
    import pyarrow.fs as pfs
    from shapely import wkb
    os.makedirs(CACHE, exist_ok=True)
    w, s, e, n = BBOX
    fs = pfs.S3FileSystem(anonymous=True, region='us-west-2')
    box = (pc.field('bbox', 'xmax') > w) & (pc.field('bbox', 'xmin') < e) & (pc.field('bbox', 'ymax') > s) & (pc.field('bbox', 'ymin') < n)
    out = {}
    for name, path, cols in FETCH:
        fn = os.path.join(CACHE, f'rome-appia-{name}-{RELEASE}.json')
        if not os.path.exists(fn):
            t = ds.dataset(f'overturemaps-us-west-2/release/{RELEASE}/{path}', filesystem=fs, format='parquet').to_table(filter=box, columns=cols + ['geometry'])
            feats = []
            for r in t.to_pylist():
                g = wkb.loads(r.pop('geometry'))
                r['name'] = (r.pop('names') or {}).get('primary')
                r['src'] = [[x.get('dataset'), x.get('record_id')] for x in (r.pop('sources') or [])]
                feats.append(dict(type='Feature', properties={k: v for k, v in r.items() if v is not None}, geometry=mapping(g)))
            with open(fn, 'w') as f:
                json.dump(dict(type='FeatureCollection', features=feats), f)
            print(name, len(feats), flush=True)
        out[name] = json.load(open(fn))['features']
    return out


def viale(roads):
    """The middle of the Viale delle Terme di Caracalla from the Porta Capena to the Piazzale Numa Pompilio (metres)."""
    a, b = np.array(m((12.4900, 41.8840))), np.array(m((12.4962, 41.8796)))
    ab = LineString([a, b])
    cw = [M(LineString(shape(f['geometry']).coords)) for f in roads if f['properties'].get('subtype') == 'road'
          and f['properties'].get('name') == 'Viale delle Terme di Caracalla' and f['properties'].get('class') in ('primary', 'secondary', 'tertiary')]
    cw = [g for g in cw if g.distance(ab) < 60 and g.centroid.y > b[1] - 30]
    L = float(np.hypot(*(b - a)))
    u = (b - a) / L
    n = np.array([-u[1], u[0]])
    mid = []
    for s in np.arange(0, L + 1, 10):
        c = a + u * s
        cut = LineString([tuple(c - n * 45), tuple(c + n * 45)])
        hits = [float(np.dot(np.array([p.x, p.y]) - c, n)) for g in cw for x in [g.intersection(cut)]
                for p in getattr(x, 'geoms', [x]) if not p.is_empty and p.geom_type == 'Point']
        if len(hits) >= 2:
            mid.append(tuple(c + n * (min(hits) + max(hits)) / 2))
    # only while the carriageways run side by side: at the Piazzale Numa Pompilio they part round islands and side roads, and
    # the line crosses the square straight to where the Via di Porta San Sebastiano leaves it
    return [p for p in mid if p[1] > m((0, VIALE_END_LAT))[1]]


def chain(roads, start, end):
    """The shortest run of Via di Porta San Sebastiano / Via Appia Antica segments from start to end (lng/lat), merged in order."""
    names = {'Via di Porta San Sebastiano', 'Via Appia Antica', 'Piazzale Numa Pompilio'}
    segs = [(f['properties']['id'], LineString(shape(f['geometry']).coords)) for f in roads
            if f['properties'].get('subtype') == 'road' and f['properties'].get('name') in names]
    key = lambda c: (round(c[0], 6), round(c[1], 6))  # noqa: E731
    adj = {}
    for i, (_, g) in enumerate(segs):
        a, b = key(g.coords[0]), key(g.coords[-1])
        adj.setdefault(a, []).append((b, i))
        adj.setdefault(b, []).append((a, i))
    near = lambda p: min(adj, key=lambda k: (k[0] - p[0]) ** 2 + (k[1] - p[1]) ** 2)  # noqa: E731
    s, t = near(start), near(end)
    D, P, h = {s: 0.0}, {}, [(0.0, s)]
    while h:
        d, u = heapq.heappop(h)
        if u == t:
            break
        if d > D[u]:
            continue
        for v, i in adj[u]:
            nd = d + M(segs[i][1]).length
            if nd < D.get(v, 1e18):
                D[v], P[v] = nd, (u, i)
                heapq.heappush(h, (nd, v))
    order, u = [], t
    while u != s:
        u, i = P[u]
        order.append(i)
    pts, node = [], s
    for i in order[::-1]:
        cs = list(segs[i][1].coords)
        if key(cs[0]) != node:
            cs = cs[::-1]
        pts += cs if not pts else cs[1:]
        node = key(cs[-1])
    return [m(c) for c in pts], [segs[i][0] for i in order[::-1]]


def rect(g):
    r = g.minimum_rotated_rectangle
    cs = list(r.exterior.coords)
    e = [(cs[i + 1][0] - cs[i][0], cs[i + 1][1] - cs[i][1]) for i in range(2)]
    return [round(math.hypot(*v), 2) for v in e], round(math.degrees(math.atan2(*e[0])) % 180, 1)


def main():
    d = fetch()
    mid = viale(d['roads'])
    rest, seg_ids = chain(d['roads'], PSS_START, (12.5575, 41.8195))
    ln = LineString([m(LANCIANI_END)] + mid + rest)
    found = {}
    for key, (layer, name, extra) in MONUMENTS.items():
        if key == 'baths_caracalla':
            cands = [f for f in d['bld'] if any(s[1] and s[1].startswith('r2723446') for s in f['properties'].get('src', []))]
        else:
            cands = [f for f in d[layer] if f['properties'].get('name') == name]
            cands.sort(key=lambda f: shape(f['geometry']).centroid.x)
        if not cands:
            raise SystemExit(f'rome_appia_data: {key}: no {layer} record named {name!r} in release {RELEASE}')
        f = cands[extra if isinstance(extra, int) else 0]
        if len(cands) > 1 and not isinstance(extra, int):
            # the one nearest the road (Overture places repeat a name from several sources)
            f = min(cands, key=lambda f: M(shape(f['geometry'])).distance(ln))
        g = M(shape(f['geometry']))
        pr = f['properties']
        rec = dict(name=pr.get('name') or name, layer=layer, overture_id=pr['id'], records=pr.get('src', []),
                   centroid=ll((g.centroid.x, g.centroid.y)), road_m=round(g.distance(ln), 1), along_m=round(ln.project(g.centroid)))
        if isinstance(extra, str):
            rec['note'] = extra
        if g.geom_type in ('Polygon', 'MultiPolygon') and layer == 'bld':
            sides, bearing = rect(g)
            rec.update(area_m2=round(g.area, 1), rect=sides, rect_bearing=bearing,
                       circle_d=round(2 * math.sqrt(g.area / math.pi), 2), roundness=round(4 * math.pi * g.area / g.length ** 2, 2),
                       footprint=[ll(p) for p in g.simplify(0.2).exterior.coords] if g.geom_type == 'Polygon' else None)
        found[key] = rec
    # end the road 60 m past Casal Rotondo, at the sixth mile
    cr = found['casal_rotondo']
    ln = substring(ln, 0, ln.project(Point(m(cr['centroid']))) + 60)
    line = ln.simplify(1.0)
    out = dict(release=RELEASE, bbox=BBOX, source='Overture Maps Foundation, release ' + RELEASE + ' (transportation, buildings, places, base); '
               'streets and buildings from OpenStreetMap contributors (ODbL), places from Meta and BrightQuery (CDLA Permissive 2.0)',
               line=[ll(p) for p in line.coords], line_m=round(line.length, 1), segments=seg_ids, viale_stations=len(mid), monuments=found)
    with open(OUT, 'w') as f:
        json.dump(out, f, indent=1)
    print(f'line {len(line.coords)} points, {line.length:.0f} m; {len(seg_ids)} segments; {len(found)} monuments -> {OUT}')


if __name__ == '__main__':
    main()
