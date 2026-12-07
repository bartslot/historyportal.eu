"""Merchants & Bandits web bundle: the static files the online game loads, small enough for a school network.

    python3 bundle.py            writes ~/BartsMedia/historyportal/topics/caravan-game/v4/web/

The dev server (play.py) serves that folder; deploy copies it to public/merchants/ with merchants.html as index.html.
Run terrain_maps.py web first after a board change (board-web.webp, board-routes.svg).
"""
from __future__ import annotations

import json
import shutil
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
MEDIA = Path.home() / 'BartsMedia/historyportal/topics/caravan-game/v4'
CARDS = MEDIA / 'cards'
OUT = MEDIA / 'web'
# card key -> picture in cards/final (Bart's art without the card frame or text)
PICTURE = {'horse': '01', 'camel': '02', 'donkey': '03', 'boat': '04a', 'knight': '05', 'fortify': '06',
           'pass_mountains': '07', 'pass_steppe': '08', 'pass_desert': '09', 'bandits': '10',
           'glass': '11', 'silk': '12', 'spices': '13', 'jade': '14'}
# Bart 2026-12-07: new cards; until a picture exists the card borrows another one
LATE = {'thief': ('15-thief', 'bandits'), 'saboteur': ('16-saboteur', 'fortify')}


def webp(src: Path | Image.Image, dst: Path, width: int, crop43: bool = False, quality: int = 78) -> None:
    im = (Image.open(src) if isinstance(src, Path) else src).convert('RGB')
    if crop43:                       # a tall picture cut to the card's 4:3 window, a little above the middle
        h = round(im.width * 3 / 4)
        top = max(0, round((im.height - h) * 0.4))
        im = im.crop((0, top, im.width, top + h))
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, 'WEBP', quality=quality)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for key, num in PICTURE.items():
        webp(next((CARDS / 'final').glob(f'{num}-*.webp')), OUT / 'pic' / f'{key}.webp', 480)
    for key, (stem, stand_in) in LATE.items():
        art = CARDS / f'tall/colour/{stem}-colour-01.png'
        if art.exists():
            webp(art, OUT / f'pic/{key}.webp', 480, crop43=True)
        else:
            shutil.copy(OUT / f'pic/{stand_in}.webp', OUT / f'pic/{key}.webp')
    for f in sorted((CARDS / 'print').glob('[12][0-9]-*.webp')):
        key = f.stem.split('-', 1)[1]
        webp(next((CARDS / 'final').glob(f'{f.stem[:2]}-*.webp')), OUT / 'pic' / f'{key}.webp', 480)
        webp(f, OUT / 'city' / f'{key}.webp', 420, quality=80)
    webp(CARDS / 'print/parts/back.webp', OUT / 'back.webp', 240)
    for f in ('board-web.webp', 'board-routes.svg'):
        shutil.copy(MEDIA / 'board' / f, OUT / f)
    seen, roads = set(), []                 # click areas for the Saboteur and the spot of its tile
    for a, b, kind, line in json.loads((HERE / 'boarddata.json').read_text())['lines']:
        if frozenset((a, b)) not in seen:
            seen.add(frozenset((a, b)))
            roads.append([a, b, [[round(x, 1), round(y, 1)] for x, y in line[::3] + line[-1:]]])
    (OUT / 'roads.json').write_text(json.dumps(roads, separators=(',', ':')))
    (OUT / 'ui').mkdir(exist_ok=True)
    for f in (MEDIA / 'ui').glob('*.webp'):
        if f.name != 'coins-full.webp':
            webp(f, OUT / 'ui' / f.name, 160, quality=82)
    (OUT / 'vendor').mkdir(exist_ok=True)
    for f in (HERE / 'vendor').glob('*.js'):
        shutil.copy(f, OUT / 'vendor' / f.name)
    size = sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file())
    print(f'wrote {OUT} ({size // 1024} KB)')


if __name__ == '__main__':
    main()
