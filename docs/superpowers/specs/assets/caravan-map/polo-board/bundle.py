"""Merchants & Bandits web bundle: the static files the online game loads, small enough for a school network.

    python3 bundle.py            writes ~/BartsMedia/historyportal/topics/caravan-game/v4/web/

The dev server (play.py) serves that folder; deploy copies it to public/merchants/ with merchants.html as index.html.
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
MEDIA = Path.home() / 'BartsMedia/historyportal/topics/caravan-game/v4'
MARCO = Path.home() / 'BartsMedia/historyportal/topics/marco-polo'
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


def avatars(sheet: Path, out: Path, size: int = 192) -> int:
    """Bart 2026-12-07: the merchants a player picks from, cut from his sheet of figures on plain paper and masked round:
    ava/0.webp, ava/1.webp ... row by row, left to right. Their colours are AVATARS in play.py. Returns how many."""
    import numpy as np
    from PIL import ImageDraw
    from scipy import ndimage
    im = Image.open(sheet).convert('RGB')
    a = np.asarray(im).astype(int)
    edge = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    paper = np.median(edge, 0)
    ink = (np.abs(a - paper).sum(2) > 70) | (a.mean(2) < 140)          # anything that is not the paper
    blobs, n = ndimage.label(ndimage.binary_fill_holes(ndimage.binary_closing(ink, iterations=4)))
    sizes = ndimage.sum(ink, blobs, range(1, n + 1))
    figures = [i + 1 for i in range(n) if sizes[i] > sizes.max() * .3]  # specks of paper texture drop out
    boxes = {f: ndimage.find_objects((blobs == f).astype(int))[0] for f in figures}
    rows = sorted({round(boxes[f][0].start / (im.height / 4)) for f in figures})
    order = sorted(figures, key=lambda f: (rows.index(round(boxes[f][0].start / (im.height / 4))), boxes[f][1].start))
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob('*.webp'):
        old.unlink()
    big = size * 4                                  # mask at 4x, then shrink: a smooth edge
    mask = Image.new('L', (big, big), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, big - 1, big - 1), fill=255)
    clean = a.copy()
    for n, f in enumerate(order):
        ys, xs = boxes[f]
        side = max(xs.stop - xs.start, ys.stop - ys.start) + 8
        x0, y0 = (xs.start + xs.stop) // 2 - side // 2, ys.start - 6                 # head at the top, shoulders cut by the round
        cell = clean.copy()
        cell[(blobs != f) & (blobs > 0)] = paper.astype(int)                         # a neighbour's elbow is not in my picture
        pic = Image.fromarray(cell.astype('uint8')).crop((x0, y0, x0 + side, y0 + side))
        pic = Image.new('RGB', pic.size, tuple(int(c) for c in paper)) if pic.getbbox() is None else pic
        pic = pic.resize((big, big), Image.LANCZOS).convert('RGBA')
        pic.putalpha(mask)
        pic.resize((size, size), Image.LANCZOS).save(out / f'{n}.webp', 'WEBP', quality=82)
    return len(order)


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
    # Bart 2026-12-07: delivery coins fly into an open bag by your seat. ChatGPT drew the bag on #00FF00 (keyed here, never its
    # own alpha); the flying coin is the single coin of his card template.
    green_key(MEDIA / 'ui/bag-open-green-silver.png', OUT / 'ui/bag.webp', 220)
    coin = Image.open(tpl / 'coins1.png').convert('RGBA')
    coin = coin.crop(coin.getchannel('A').getbbox())
    coin.resize((64, round(coin.height * 64 / coin.width)), Image.LANCZOS).save(OUT / 'ui/coin.webp', 'WEBP', quality=86)
    avatars(MEDIA / 'avatars/sheet.webp', OUT / 'ava')
    intro = MARCO / 'v3/clips/higgsfield/intro-hormuz-market/hormuz-loop-v3-mixed.mp4'   # Bart 2026-12-07
    if intro.exists() and not (OUT / 'intro.mp4').exists():     # the start screen's backdrop: 540p, no sound track
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(intro), '-an', '-vf', 'scale=960:-2,fps=24', '-c:v', 'libx264',
                        '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT / 'intro.mp4')],
                       check=True)
        poster = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '1', '-i', str(OUT / 'intro.mp4'), '-frames:v', '1', '-f', 'image2pipe',
                                 '-c:v', 'png', '-'], check=True, capture_output=True).stdout
        webp(Image.open(io.BytesIO(poster)), OUT / 'intro.webp', 960, quality=70)
    (OUT / 'lib').mkdir(exist_ok=True)       # not 'vendor': the deploy's rsync excludes every vendor/ folder
    for f in (HERE / 'vendor').glob('*.js'):
        shutil.copy(f, OUT / 'lib' / f.name)
    size = sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file())
    print(f'wrote {OUT} ({size // 1024} KB)')


if __name__ == '__main__':
    main()
