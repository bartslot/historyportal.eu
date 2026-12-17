"""Merchants & Bandits web bundle: the static files the online game loads, small enough for a school network.

    python3 bundle.py            writes public/merchants/ (next to the page, index.html, which it never touches)

The dev server (resources/merchants/engine/play.py) serves that folder, and the deploy ships it as it is.
Run terrain_maps.py web first after a board change (board-web.webp, board-routes.svg), and tour_demo.py after a change to the
walkthrough's script or the engine (tour.json and tour/*.mp3 go straight into the bundle).
"""
from __future__ import annotations

import io
import json
import shutil
import subprocess
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
ENGINE = Path(__file__).resolve().parents[6] / 'resources/merchants/engine'   # the game's one copy (deployed)
MEDIA = Path.home() / 'BartsMedia/historyportal/topics/caravan-game/v4'
MARCO = Path.home() / 'BartsMedia/historyportal/topics/marco-polo'
CARDS = MEDIA / 'cards'
OUT = ENGINE.parents[2] / 'public/merchants'
# card key -> picture in cards/final (Bart's art without the card frame or text)
PICTURE = {'horse': '01', 'camel': '02', 'donkey': '03', 'boat': '04a', 'knight': '05', 'fortify': '06',
           'pass_mountains': '07', 'pass_steppe': '08', 'pass_desert': '09', 'bandits': '10',
           'glass': '11', 'silk': '12', 'spices': '13', 'jade': '14'}
# Bart 2026-12-07: the two new cards, from the tall colour art
LATE = {'thief': '15-thief', 'saboteur': '16-saboteur'}


def webp(src: Path | Image.Image, dst: Path, width: int, crop43: bool = False, quality: int = 78) -> None:
    im = (Image.open(src) if isinstance(src, Path) else src).convert('RGB')
    if crop43:                       # a tall picture cut to the card's 4:3 window, a little above the middle
        h = round(im.width * 3 / 4)
        top = max(0, round((im.height - h) * 0.4))
        im = im.crop((0, top, im.width, top + h))
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, 'WEBP', quality=quality)


def green_key(src: Path, dst: Path, width: int) -> None:
    """A picture made on solid #00FF00: the green becomes transparent, green spill on the edges goes grey, cropped and sized."""
    import numpy as np
    px = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
    r, g, b = px[..., 0], px[..., 1], px[..., 2]
    alpha = 1 - np.clip((g - np.maximum(r, b) - 40) / 100, 0, 1)        # how much greener than the other two channels
    px[..., 1] = np.minimum(g, np.maximum(r, b))                            # despill
    im = Image.fromarray(np.dstack([px, alpha * 255]).astype(np.uint8), 'RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(dst, 'WEBP', quality=88)


DROP = .14        # the room above a merchant's head, as a share of the round
JADE = 110        # this far from #00FF00 (largest channel gap) a half-keyed pixel inside a figure is green paint


def avatars(sheet: Path, out: Path, size: int = 192) -> int:
    """Bart 2026-12-07: the merchants a player picks from, cut from his sheet of figures and masked round:
    ava/0.webp, ava/1.webp ... row by row, left to right. Their colours are AVATARS in play.py. Returns how many.
    The sheet is painted on #00FF00 and keyed: on white paper the cut left holes in pale cloth. The page puts the
    player's colour on a paper texture behind them, and they sit a little lower in the round."""
    import sys
    import numpy as np
    from PIL import ImageChops, ImageDraw
    from scipy import ndimage
    sys.path.insert(0, str(ENGINE.parents[2] / 'tools/artkit'))
    from green_key import key
    a = np.asarray(Image.open(sheet).convert('RGB'))
    rgb, alpha = key(a)
    jade = ((alpha > 0) & (alpha < 1) & (np.abs(a.astype(int) - (0, 255, 0)).max(2) > JADE)
            & (ndimage.distance_transform_edt(alpha > 0) > 2))
    rgb[jade], alpha[jade] = a[jade], 1          # a muted green well inside a figure is paint (the jade ring), not spill
    pic = Image.fromarray(np.dstack([rgb, (alpha * 255).round().astype('uint8')]), 'RGBA')
    blobs, n = ndimage.label(ndimage.binary_closing(alpha > .5, iterations=4))
    sizes = ndimage.sum(alpha > .5, blobs, range(1, n + 1))
    figures = [i + 1 for i in range(n) if sizes[i] > sizes.max() * .3]  # loose specks drop out
    boxes = {f: ndimage.find_objects((blobs == f).astype(int))[0] for f in figures}
    rows = sorted({round(boxes[f][0].start / (pic.height / 3)) for f in figures})
    order = sorted(figures, key=lambda f: (rows.index(round(boxes[f][0].start / (pic.height / 3))), boxes[f][1].start))
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob('*.webp'):
        old.unlink()
    big = size * 4                                  # mask at 4x, then shrink: a smooth edge
    mask = Image.new('L', (big, big), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, big - 1, big - 1), fill=255)
    for n, f in enumerate(order):
        ys, xs = boxes[f]
        side = max(xs.stop - xs.start, ys.stop - ys.start) + 8
        x0, y0 = (xs.start + xs.stop) // 2 - side // 2, ys.start - round(side * DROP)  # room above the head, shoulders cut by the round
        one = pic.copy()
        one.putalpha(ImageChops.multiply(pic.getchannel('A'), Image.fromarray(((blobs == f) * 255).astype('uint8'))))  # no neighbour
        one = one.crop((x0, y0, x0 + side, y0 + side)).resize((big, big), Image.LANCZOS)
        one.putalpha(ImageChops.multiply(one.getchannel('A'), mask))
        one.resize((size, size), Image.LANCZOS).save(out / f'{n}.webp', 'WEBP', quality=82)
    return len(order)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for key, num in PICTURE.items():
        webp(next((CARDS / 'final').glob(f'{num}-*.webp')), OUT / 'pic' / f'{key}.webp', 480)
    for key, stem in LATE.items():
        webp(CARDS / f'tall/colour/{stem}-colour-01.png', OUT / f'pic/{key}.webp', 480, crop43=True)
    for f in sorted((CARDS / 'print').glob('[12][0-9]-*.webp')):
        key = f.stem.split('-', 1)[1]
        webp(next((CARDS / 'final').glob(f'{f.stem[:2]}-*.webp')), OUT / 'pic' / f'{key}.webp', 480)
    webp(CARDS / 'print/parts/back.webp', OUT / 'back.webp', 240)
    for f in ('board-web.webp', 'board-routes.svg'):
        shutil.copy(MEDIA / 'board' / f, OUT / f)
    seen, roads = set(), []                 # click areas for the Saboteur and the spot of its tile
    for a, b, kind, line in json.loads((ENGINE / 'boarddata.json').read_text())['lines']:
        if frozenset((a, b)) not in seen:
            seen.add(frozenset((a, b)))
            roads.append([a, b, [[round(x, 1), round(y, 1)] for x, y in line[::3] + line[-1:]]])
    (OUT / 'roads.json').write_text(json.dumps(roads, separators=(',', ':')))
    (OUT / 'ui').mkdir(exist_ok=True)
    (OUT / 'fonts').mkdir(exist_ok=True)                  # Fraunces 600 (OFL) for the start screen titles, Figma 1107-335
    for f in (MEDIA / 'fonts').iterdir():
        shutil.copy(f, OUT / 'fonts' / f.name)
    for f in (MEDIA / 'ui').glob('*.svg'):                # robber track parts from Figma 1095-327
        shutil.copy(f, OUT / 'ui' / f.name)
    for f in (MEDIA / 'ui').glob('*.webp'):
        if f.name != 'coins-full.webp':
            webp(f, OUT / 'ui' / f.name, 160, quality=82)
    # Bart 2026-12-07: "without black background". The goods and coins from his card template (full-canvas layers
    # with alpha) replace the ui/ icons, which sit on black.
    tpl = CARDS / 'print/parts/tpl3'
    for name, part in (('good-glass', 'glass'), ('good-silk', 'silk'), ('good-jade', 'jade'), ('good-spices', 'spices'),
                       ('coins', 'coins3')):
        im = Image.open(tpl / f'{part}.png').convert('RGBA')
        im = im.crop(im.getchannel('A').getbbox())
        im.resize((160, round(im.height * 160 / im.width)), Image.LANCZOS).save(OUT / 'ui' / f'{name}.webp', 'WEBP', quality=86)
    # Bart 12-17: silk red and spices orange sat too close: silk = a purple roll, jade = a dark green cut gem (ChatGPT on
    # #00FF00, keyed from the border only, since a per-pixel key eats a green gem); card pictures recoloured to match.
    for good in ('silk', 'jade'):
        im = Image.open(MEDIA / f'goods-v2/{"jade-gem" if good == "jade" else good}-cut.png').convert('RGBA')
        im.resize((160, round(im.height * 160 / im.width)), Image.LANCZOS).save(OUT / 'ui' / f'good-{good}.webp', 'WEBP', quality=90)
        webp(MEDIA / f'goods-v2/card-{"jade-gem" if good == "jade" else good}.png', OUT / 'pic' / f'{good}.webp', 480)
    # Bart 2026-12-07: delivery coins fly into an open bag by your seat. ChatGPT drew the bag on #00FF00 (keyed here, never its
    # own alpha); the flying coin is the single coin of his card template.
    green_key(MEDIA / 'ui/bag-open-green-silver.png', OUT / 'ui/bag.webp', 220)
    coin = Image.open(tpl / 'coins1.png').convert('RGBA')
    coin = coin.crop(coin.getchannel('A').getbbox())
    coin.resize((64, round(coin.height * 64 / coin.width)), Image.LANCZOS).save(OUT / 'ui/coin.webp', 'WEBP', quality=86)
    avatars(MEDIA / 'avatars/sheet.png', OUT / 'ava')
    webp(MEDIA / 'ui/paper.png', OUT / 'ui/paper.webp', 384, quality=72)   # behind the merchants, under their colour
    webp(MEDIA / 'ui/travel-panel.png', OUT / 'ui/travel-panel.webp', 1152, quality=72)   # the travel card (Figma 1109-417)
    shutil.copy(MEDIA / 'ui/travel-arrow.svg', OUT / 'ui/travel-arrow.svg')
    intro = MARCO / 'v3/clips/higgsfield/intro-hormuz-market/hormuz-loop-v3-mixed.mp4'   # the end screen's harbour still
    if intro.exists() and not (OUT / 'intro.webp').exists():
        poster = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '1', '-i', str(intro), '-frames:v', '1', '-f', 'image2pipe',
                                 '-c:v', 'png', '-'], check=True, capture_output=True).stdout
        webp(Image.open(io.BytesIO(poster)), OUT / 'intro.webp', 960, quality=70)
    (OUT / 'lib').mkdir(exist_ok=True)       # not 'vendor': the deploy's rsync excludes every vendor/ folder
    for f in (HERE / 'vendor').glob('*.js'):
        shutil.copy(f, OUT / 'lib' / f.name)
    size = sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file())
    print(f'wrote {OUT} ({size // 1024} KB)')


if __name__ == '__main__':
    main()
