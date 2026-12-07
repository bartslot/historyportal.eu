"""Bake the board for the web server (no Pillow or numpy there): roads with their lands, town positions, road lines.
Run after any change to places.py:  python3 bake.py   (writes boarddata.json)"""
import json
from pathlib import Path

import build
import polosim
from play import road_lines

xy = build.town_xy()
lines = [[a, b, k, [[round(x, 1), round(y, 1)] for x, y in line]] for (a, b, k), line in road_lines().items()]
out = {'edges': polosim.EDGES, 'xy': {k: [round(x, 2), round(y, 2)] for k, (x, y) in xy.items()}, 'lines': lines}
Path(__file__).with_name('boarddata.json').write_text(json.dumps(out, separators=(',', ':')))
print('boarddata.json:', len(out['edges']), 'towns,', len(lines), 'lines')
