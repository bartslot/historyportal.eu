"""The player's die: one bone d6 with ring-and-dot pips, the way medieval bone dice were cut.

Takes the d6 out of @planarally/dice's example mesh set (examples/meshes/dnd.babylon, MIT) and paints a new
texture on its cross UV layout, so the library's face mapping (which face reads as which number) stays true.

    python3 -I tools/dice/make-d6.py path/to/dnd.babylon public/dice

Writes public/dice/d6.babylon (the d6 mesh and its material only) and public/dice/d6.webp.
"""
import json
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

SIZE = (1024, 763)  # the source texture's aspect (2859 x 2129)
SUPERSAMPLE = 2
BONE = (237, 227, 204)
INK = (42, 31, 23)

# The cross layout of the source texture, measured on its grid lines (fractions of width / height).
COLS = [0.0078, 0.2556, 0.5035, 0.7513, 0.9993]
ROWS = [0.0, 0.3332, 0.6663, 1.0]
# (column, row) -> the number the library reads for that face.
FACES = {(2, 0): 5, (0, 1): 6, (1, 1): 3, (2, 1): 1, (3, 1): 4, (2, 2): 2}

L, M, R = 0.27, 0.5, 0.73
PIPS = {
    1: [(M, M)],
    2: [(L, L), (R, R)],
    3: [(L, L), (M, M), (R, R)],
    4: [(L, L), (R, L), (L, R), (R, R)],
    5: [(L, L), (R, L), (M, M), (L, R), (R, R)],
    6: [(L, L), (R, L), (L, M), (R, M), (L, R), (R, R)],
}
DOT, RING, RING_W = 0.05, 0.1, 0.022  # fractions of a face's side


def paint() -> Image.Image:
    w, h = SIZE[0] * SUPERSAMPLE, SIZE[1] * SUPERSAMPLE
    img = Image.new("RGB", (w, h), BONE)
    # A little grain so the bone does not read as plastic.
    rng = random.Random(1341)
    grain = Image.new("L", (w // 8, h // 8))
    grain.putdata([rng.randint(0, 255) for _ in range(grain.width * grain.height)])
    grain = grain.resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
    img = Image.composite(img, Image.new("RGB", (w, h), (214, 201, 172)), grain.point(lambda v: 170 + v // 4))

    draw = ImageDraw.Draw(img)
    for (col, row), value in FACES.items():
        x0, x1 = COLS[col] * w, COLS[col + 1] * w
        y0, y1 = ROWS[row] * h, ROWS[row + 1] * h
        side = min(x1 - x0, y1 - y0)
        for fx, fy in PIPS[value]:
            cx, cy = x0 + fx * (x1 - x0), y0 + fy * (y1 - y0)
            r, ring = DOT * side, RING * side
            draw.ellipse([cx - ring, cy - ring, cx + ring, cy + ring], outline=INK, width=round(RING_W * side))
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=INK)
    return img.resize(SIZE, Image.LANCZOS)


def d6_only(source: dict) -> dict:
    mesh = next(m for m in source["meshes"] if m["name"] == "d6")
    material = dict(next(m for m in source["materials"] if m["id"] == mesh["materialId"]))
    material["albedoTexture"] = {**material["albedoTexture"], "name": "d6.webp", "hasAlpha": False}
    material["useAlphaFromAlbedoTexture"] = False
    material["roughness"] = 0.6
    return {
        **{k: source[k] for k in ("producer", "autoClear", "clearColor", "gravity")},
        "materials": [material], "multiMaterials": [], "skeletons": [], "meshes": [mesh],
        "morphTargetManagers": [], "cameras": [], "lights": [], "shadowGenerators": [],
    }


def main(src: str, out_dir: str) -> None:
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    with open(src, encoding="utf-8") as f:
        source = json.load(f)
    (out / "d6.babylon").write_text(json.dumps(d6_only(source), separators=(",", ":")), encoding="utf-8")
    paint().save(out / "d6.webp", "WEBP", quality=90)
    print(f"wrote {out / 'd6.babylon'} and {out / 'd6.webp'}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: make-d6.py path/to/dnd.babylon out_dir")
    main(sys.argv[1], sys.argv[2])
