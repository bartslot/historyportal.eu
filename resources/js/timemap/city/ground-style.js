// The M0 street's ground, drawn by MapLibre so it drapes on the hills for free: paving, a worn band
// down the middle, earth along the wall feet, then the painted shadows (one sun, baked offline).
import { oneSource } from './one-source.js';
import { keepField, planFieldSteps } from './plan-field.js';
import { waterShadeSteps } from './water-shade.js';
import { fieldsSteps } from './country.js';
import { patchesSteps, tornRing, yardMarksSteps, kitchenBedsSteps, treeKey, treeShade } from './yard-marks.js';
import { addAppiaGroundNear, appiaShadowsSteps, appiaBands, basoliPatternSteps, keepAppiaShadows, washPatternSteps } from './appia-ground.js';
import { FAR_GROUND, GARDEN, GARDEN_DEEP, YARD, PAVING, PAVING_WORN, DIRT, SHADOW_TINT, SHADOW_HATCH, INK, PLASTER, ROOF, PAINT_LIGHT } from './palette.js';

const hex = (c) => (typeof c === 'string' ? c : `#${c.getHexString()}`);
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/**
 * The street paving as a tile that repeats: polygonal basalt blocks, pale grey-brown, their joints in ink
 * (the look target's street). Cells of a jittered grid that wraps round, so the tile has no seam.
 * @param {number} [size] pixels each way @param {number} [cells] stones each way
 * @returns {{width:number, height:number, data:Uint8Array}} RGBA, opaque
 */
export function* pavingPatternSteps(size = 512, cells = 20, colour = PAVING) {   // step 8: 20 stones a tile (was 28): the target's big irregular blocks
  let s = 20261220;
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  const step = size / cells;
  const px = new Float32Array(cells * cells), py = new Float32Array(cells * cells), tone = new Float32Array(cells * cells), warm = new Float32Array(cells * cells);
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) {
    const k = j * cells + i;
    px[k] = (i + 0.5 + (rand() - 0.5) * 0.9) * step;      // step 8: more irregular
    py[k] = (j + 0.5 + (rand() - 0.5) * 0.9) * step;
    tone[k] = 0.94 + rand() * 0.06;
    warm[k] = rand();
  }
  const stone = rgb(colour), ink = rgb(INK);
  // step 8: each stone is drawn lit on its north-west rim and darker on its south-east one (the sun's side, palette SUN),
  // a warm grey that varies stone to stone, the joint a fine pen line
  const sx0 = Math.SQRT1_2, sy0 = Math.SQRT1_2;   // towards the shadow side, in the tile's x east, y south
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) { if (y % 32 === 31) yield; for (let x = 0; x < size; x++) {
    const ci = Math.floor(x / step), cj = Math.floor(y / step);
    let d1 = 1e9, d2 = 1e9, best = 0, bx = 0, by = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const i = (ci + di + cells) % cells, j = (cj + dj + cells) % cells, k = j * cells + i;
      const sx = px[k] + (ci + di - i) * step, sy = py[k] + (cj + dj - j) * step;
      const ex = x + 0.5 - sx, ey = y + 0.5 - sy;
      const d = Math.sqrt(ex * ex + ey * ey);   // not Math.hypot: three times slower here, the same bytes
      if (d < d1) { d2 = d1; d1 = d; best = k; bx = sx; by = sy; } else if (d < d2) d2 = d;
    }
    const edge = (d2 - d1) * 0.5;                              // about the distance to the joint, in pixels
    const joint = Math.max(0, 1 - edge / 0.8) * 0.36;          // the pen (step 10: finer and paler: the joints read thick and dark, Astra)
    const rimK = Math.max(0, 1 - edge / 5.0);
    const toward = ((x + 0.5 - bx) * sx0 + (y + 0.5 - by) * sy0) / (d1 || 1);   // -1 on the lit rim, +1 on the shadow rim
    const rim = rimK * (toward > 0 ? -0.06 * toward : -0.03 * toward);   // step 10: flatter stones (they read inflated)
    const t = tone[best] * (1 + rim);
    const w = warm[best] < 0.45 ? [1.0, 0.975, 0.935] : warm[best] > 0.85 ? [0.965, 0.965, 0.96] : [0.995, 0.985, 0.965];   // warm, grey, between
    const o = (y * size + x) * 4;
    for (let c = 0; c < 3; c++) data[o + c] = Math.max(0, Math.min(255, Math.round(stone[c] * t * w[c] * (1 - joint) + ink[c] * joint)));
    data[o + 3] = 255;
  } }
  return { width: size, height: size, data };
}
/** pavingPatternSteps made at once. */
export function pavingPattern(...a) { return drain(pavingPatternSteps(...a)); }
/**
 * Step 9: the kitchen gardens of the block interiors as a patchwork of beds: plots of rows, each plot its own green and
 * its rows one way or the other, a pale path between plots, the furrows a fine darker line. Seen from the mid view the
 * empty middles of the blocks then read as worked ground, not as blank wash. Opaque, wraps round.
 * @param {number} [size] pixels each way @param {number} [plots] plots each way
 * @returns {{width:number, height:number, data:Uint8Array}}
 */
/**
 * 12-21 (Astra, "draw the shadows"): pen hatching for the painted shadows, so a shadow reads drawn rather than a flat grey
 * shape: fine diagonal strokes on transparency, each a little uneven in weight. 45 degrees so the tile repeats seamlessly.
 */
export function hatchPattern(size = 128, pitch = 8) {
  // Astra round 4: "perfectly parallel, evenly spaced hatch lines look mechanically printed": each stroke now wanders a
  // little sideways, swells and thins, and some break off, as a hand's strokes do (seeded, so the tile is the same each load)
  let s = 4211;
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  const n = (2 * size) / pitch, strokes = Array.from({ length: n }, () => ({
    shift: (rand() - 0.5) * 2.4, wave: 0.6 + rand() * 0.9, ph: rand() * 6.283, w: 0.6 + rand() * 0.55,
    gap: rand() < 0.45 ? rand() * size : -1, gapLen: 6 + rand() * 14,
  }));
  const ink = rgb(INK), data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const d = (x + y) % (2 * size), k = Math.floor(d / pitch) % n, st = strokes[k];
    const along = (x - y + size) % size;   // position along the stroke, periodic in the tile
    const off = st.shift + 0.9 * Math.sin((along / size) * 6.283 * 2 + st.ph) * st.wave;
    const u = (d % pitch) - 1 - off;
    const broken = st.gap >= 0 && ((along - st.gap + size) % size) < st.gapLen;
    const weight = st.w * (0.75 + 0.25 * Math.sin((along / size) * 6.283 * 3 + st.ph * 2));
    const a = broken ? 0 : Math.max(0, 1 - Math.abs(u) / 1.1) * weight;
    const o = (y * size + x) * 4;
    for (let c = 0; c < 3; c++) data[o + c] = ink[c];
    data[o + 3] = Math.round(255 * Math.min(1, a));
  }
  return { width: size, height: size, data };
}

export function* gardenPatternSteps(size = 256, plots = 4, garden = GARDEN, gardenDeep = GARDEN_DEEP, yard = YARD) {
  let s = 9071;
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  const base = rgb(garden), deep = rgb(gardenDeep), path = rgb(yard), ink = rgb(INK);
  const step = size / plots;
  const plot = Array.from({ length: plots * plots }, () => ({ dir: rand() < 0.5, tone: rand(), pitch: 5 + Math.floor(rand() * 3) }));
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) { if (y % 32 === 31) yield; for (let x = 0; x < size; x++) {
    const i = Math.floor(x / step), j = Math.floor(y / step), p = plot[j * plots + i];
    const lx = x - i * step, ly = y - j * step;
    const edge = Math.min(lx, ly, step - 1 - lx, step - 1 - ly);
    let c;
    if (edge < 2) c = path;
    else {
      const u = (p.dir ? lx : ly) % p.pitch;
      const furrow = u < 1 ? 0.35 : 0;
      const g = base.map((v, k) => v + (deep[k] - v) * (0.25 + 0.6 * p.tone));
      c = g.map((v, k) => v * (1 - furrow) + ink[k] * furrow * 0.25 + v * furrow * 0.75);
    }
    const o = (y * size + x) * 4;
    for (let k = 0; k < 3; k++) data[o + k] = Math.max(0, Math.min(255, Math.round(c[k])));
    data[o + 3] = 255;
  } }
  return { width: size, height: size, data };
}
/** gardenPatternSteps made at once. */
export function gardenPattern(...a) { return drain(gardenPatternSteps(...a)); }
/**
 * Trodden earth, one repeating tile: slow patches of a damper and a drier tone, small stones with a pen edge on one side,
 * and short dry-brush strokes. For the towns whose streets were never laid with stone (styles.js ground.earth).
 */
export function* earthPatternSteps(size = 512, colour = '#e8d0a0', worn = '#f3e2bd') {
  let s = 40503;
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  const base = rgb(hex(colour)), pale = rgb(hex(worn)), ink = rgb(INK);
  const waves = Array.from({ length: 7 }, () => [Math.round(1 + rand() * 4) * (rand() < 0.5 ? -1 : 1), Math.round(1 + rand() * 4), rand() * 6.28, 0.5 + rand() * 0.5]);
  const total = waves.reduce((a, w) => a + w[3], 0);
  const mix = new Float32Array(size * size), pen = new Float32Array(size * size);
  const k = (2 * Math.PI) / size;
  for (let y = 0; y < size; y++) { if (y % 32 === 31) yield; for (let x = 0; x < size; x++) {
    let v = 0;
    for (const w of waves) v += w[3] * Math.sin((x * w[0] + y * w[1]) * k + w[2]);
    mix[y * size + x] = 0.5 + (0.9 * v) / total;
  } }
  const at = (x, y) => (((Math.round(y) % size) + size) % size) * size + (((Math.round(x) % size) + size) % size);
  for (let i = 0; i < 150; i++) {   // stones: a pale dot, its lower edge drawn
    const cx = rand() * size, cy = rand() * size, r = 1 + rand() * 2.4;
    for (let a = 0; a < 16; a++) {
      const q = (a / 16) * 2 * Math.PI;
      if (Math.sin(q) > -0.2) pen[at(cx + Math.cos(q) * r * 1.3, cy + Math.sin(q) * r)] = 0.4;
      mix[at(cx + Math.cos(q) * r * 0.5, cy + Math.sin(q) * r * 0.4)] = 1.2;
    }
  }
  for (let i = 0; i < 46; i++) {    // dry-brush strokes
    const cx = rand() * size, cy = rand() * size, L = 10 + rand() * 26, d = (rand() - 0.5) * 0.5, o = 0.08 + rand() * 0.1;
    for (let t = 0; t < L; t++) if (rand() > 0.25) pen[at(cx + t, cy + t * d)] = Math.max(pen[at(cx + t, cy + t * d)], o);
  }
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const m = Math.max(0, Math.min(1.2, mix[i]));
    for (let c = 0; c < 3; c++) { const v = base[c] + (pale[c] - base[c]) * m; data[i * 4 + c] = Math.max(0, Math.min(255, Math.round(v + (ink[c] - v) * pen[i]))); }
    data[i * 4 + 3] = 255;
  }
  return { width: size, height: size, data };
}
/** earthPatternSteps made at once. */
export function earthPattern(...a) { return drain(earthPatternSteps(...a)); }

/**
 * Large marble slabs in rows, one repeating tile: rows of one height, each stone its own length and tone, fine joints
 * (styles.js ground.slabs: the colonnaded streets of the late Roman east, not Rome's rough basalt).
 */
export function slabPattern(size = 512, colour = PAVING, rows = 14, pen = 0.34) {
  let s = 90001;
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  const base = rgb(hex(colour)), ink = rgb(INK), data = new Uint8Array(size * size * 4);
  for (let r = 0; r < rows; r++) {
    const y0 = Math.round((r * size) / rows), y1 = Math.round(((r + 1) * size) / rows), H = y1 - y0;
    const start = Math.floor(rand() * size), ends = [];
    for (let x = 0; x < size;) { const w = H * (1.3 + rand() * 1.3); x = size - x - w < H * 1.2 ? size : x + w; ends.push(Math.round(x)); }
    let k = 0, tone = rand();
    for (let x = 0; x < size; x++) {
      if (x >= ends[k]) { k++; tone = rand(); }
      const left = x - (ends[k - 1] ?? 0);
      for (let y = y0; y < y1; y++) {
        const wob = Math.sin((x * 2 * Math.PI * 5) / size + r * 1.7) * 0.8;
        const joint = left < 1.6 || y - y0 < 1.6 + wob ? pen : left < 4 || y - y0 < 4 ? 0.05 : 0;
        const i = (y * size + ((x + start) % size)) * 4, m = 0.965 + tone * 0.05;
        for (let c = 0; c < 3; c++) { const v = Math.min(255, base[c] * m); data[i + c] = Math.round(v + (ink[c] - v) * joint); }
        data[i + 3] = 255;
      }
    }
  }
  return { width: size, height: size, data };
}

/**
 * Worn paving seen from above, one repeating tile: the stone's own pale colour, washes of dirt and of grey over it with a dried rim,
 * and here and there a patch of stones in thin pen. What the drawn streets (street-mesh.js) look like from the height at which they
 * give way to the map's ground: its rows of slabs, five metres each, were another square altogether (Florence; Mac, check 51).
 */
export function* wornPatternSteps(size = 512, colour = PAVING, worn = PAVING_WORN, dirt = DIRT) {
  let s = 77003;
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  // smooth noise that repeats: n cells to the tile
  const noise = (n) => {
    const v = Float32Array.from({ length: n * n }, rand), S = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
      const u = (x / size) * n, w = (y / size) * n, i = Math.floor(u), j = Math.floor(w), a = S(u - i), b = S(w - j), g = (p, q) => v[(q % n) * n + (p % n)];
      return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b;
    };
  };
  const rough = (n) => { const a = noise(n), b = noise(n * 2 + 1), c = noise(n * 5), d = noise(n * 11); return (x, y) => 0.5 * a(x, y) + 0.27 * b(x, y) + 0.15 * c(x, y) + 0.08 * d(x, y); };
  const paper = [253, 248, 237], base = rgb(hex(colour)).map((v, q) => v + (paper[q] - v) * 0.5), pale = rgb(hex(worn)).map((v, q) => v + (paper[q] - v) * 0.5), earth = rgb(hex(dirt)), grey = [226, 220, 220], ink = rgb(INK), data = new Uint8Array(size * size * 4);
  const washes = [[rough(9), 0.5, pale, 0.85, 0], [rough(13), 0.6, earth, 0.3, 0.2], [rough(17), 0.68, grey, 0.4, 0.14]];
  const pen = new Float32Array(size * size), at = (x, y) => (((y % size) + size) % size) * size + (((x % size) + size) % size);
  for (let i = 0; i < 26; i++) {   // a patch of whole stones, a few rows of a few
    const cx = Math.floor(rand() * size), cy = Math.floor(rand() * size), rows = 1 + Math.floor(rand() * 3), o = 0.08 + 0.08 * rand();
    for (let r = 0; r < rows; r++) {
      let x = cx + Math.floor(rand() * 7);
      for (let k = 0, n = 1 + Math.floor(rand() * 4); k < n; k++) {
        const w = 6 + Math.floor(rand() * 5), y = cy + r * 5;
        for (let q = 0; q <= w; q++) for (const p of [at(x + q, y), at(x + q, y + 5)]) pen[p] = o;
        for (let q = 0; q <= 5; q++) for (const p of [at(x, y + q), at(x + w, y + q)]) pen[p] = o;
        x += w;
      }
    }
  }
  for (let y = 0; y < size; y++) {
    if (y % 16 === 15) yield;
    for (let x = 0; x < size; x++) {
      const i = y * size + x, c = [...base];
      for (const [f, from, tint, much, rim] of washes) {
        const v = f(x, y) - from;
        if (v <= 0) continue;
        const k = much * Math.min(1, v / 0.008) + rim * Math.max(0, 1 - v / 0.018);
        for (let q = 0; q < 3; q++) c[q] += (tint[q] * (1 - 0.25 * (k > much ? 1 : 0)) - c[q]) * Math.min(1, k);
      }
      for (let q = 0; q < 3; q++) data[i * 4 + q] = Math.round(c[q] + (ink[q] - c[q]) * pen[i]);
      data[i * 4 + 3] = 255;
    }
  }
  return { width: size, height: size, data };
}

/** The pen on open water: short curved strokes in little groups and pale brushed glints, a clear repeating tile.
 *  upright: drawn down the tile, for a town first seen looking east or west, so the waves lie across its view. */
export function wavePattern(size = 512, upright = false) {
  let s = 77003;
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  const ink = rgb(INK), data = new Uint8Array(size * size * 4);
  const dab = (x0, y0, c, a) => {
    const [x, y] = upright ? [y0, x0] : [x0, y0];
    const i = ((((Math.round(y) % size) + size) % size) * size + (((Math.round(x) % size) + size) % size)) * 4;
    if (data[i + 3] >= a * 255) return;
    for (let k = 0; k < 3; k++) data[i + k] = c[k];
    data[i + 3] = Math.round(a * 255);
  };
  const stroke = (cx, cy, L, h, c, a, thick) => { for (let t = 0; t <= L; t += 0.5) { const q = t / L, press = Math.sin(q * Math.PI); for (let d = 0; d < thick; d++) dab(cx + t, cy - h * Math.sin(q * Math.PI * 2) + d, c, a * press); } };
  for (let i = 0; i < 26; i++) stroke(rand() * size, rand() * size, 40 + rand() * 90, 1.5 + rand() * 2, [255, 255, 255], 0.2 + rand() * 0.14, 3 + Math.floor(rand() * 3));
  for (let i = 0; i < 20; i++) {
    const x = rand() * size, y = rand() * size, n = 1 + Math.floor(rand() * 3);
    for (let k = 0; k < n; k++) stroke(x + (rand() - 0.5) * 26, y + k * 9, 16 + rand() * 26, 1.6 + rand() * 1.4, ink, 0.42, 1.4);
  }
  return { width: size, height: size, data };
}
const feature = (geometry) => ({ type: 'Feature', properties: {}, geometry });
/** Run steps (a generator that yields now and then) to its end, and give back what it returns. */
export function drain(steps) { let r; do r = steps.next(); while (!r.done); return r.value; }

/**
 * Feathered rings round a town: its lots' hull pushed out from its middle by 0..700 m, its edge wobbling, as lng/lat
 * rings. Stacked at a low opacity each, they paint a ground that is fullest over the town and fades out past it.
 * @param {object} data plan.json (lots, origin) @param {number} [count] @param {number} [reach] metres
 * @returns {number[][][]}
 */
export function townRings(data, count = 16, reach = 700) {
  const [ox, oy] = data.origin;
  const kx = 111320 * Math.cos((oy * Math.PI) / 180), ky = 110574;
  const pts = (data.lots ?? []).map((l) => [(l.polygon[0][0] - ox) * kx, (l.polygon[0][1] - oy) * ky]);
  if (pts.length < 3) pts.push([-250, -250], [250, -250], [0, 250]);
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  const hull = lo.slice(0, -1).concat(up.slice(0, -1));
  const c = hull.reduce((a, q) => [a[0] + q[0] / hull.length, a[1] + q[1] / hull.length], [0, 0]);
  // the hull's radius by angle, so a ring can be drawn round it at any offset
  const radius = (a) => {
    let best = 0;
    for (let i = 0; i < hull.length; i++) {
      const A = hull[i], B = hull[(i + 1) % hull.length];
      const dx = Math.cos(a), dy = Math.sin(a), ex = B[0] - A[0], ey = B[1] - A[1];
      const den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((A[0] - c[0]) * ey - (A[1] - c[1]) * ex) / den, u = ((A[0] - c[0]) * dy - (A[1] - c[1]) * dx) / den;
      if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.max(best, t);
    }
    return best;
  };
  const rings = [];
  for (let k = 0; k < count; k++) {
    const d = -60 + ((reach + 60) * k) / (count - 1);
    const ring = [];
    for (let i = 0; i <= 96; i++) {
      const a = ((i % 96) / 96) * Math.PI * 2;
      const r = Math.max(30, radius(a) + d * (1 + 0.18 * Math.sin(a * 3 + 1.3 + k * 0.4) + 0.1 * Math.sin(a * 7 + k)));
      ring.push([ox + (c[0] + r * Math.cos(a)) / kx, oy + (c[1] + r * Math.sin(a)) / ky]);
    }
    rings.push(ring);
  }
  return rings;
}

/**
 * The town's two ground washes as images over the plan's distance field (step 11): the warm paper, fullest over the
 * plan and fading out 750 m past its edge, and the roof-tone wash, fading out by 420 m. Each a single smooth fade whose
 * reach wobbles slowly round the town, so its edge is no offset copy of the plan's outline.
 * @param {object} data plan.json
 * @returns {Array<{url: string, corners: number[][]}|null>|null} [paper, roofwash], each an image data URL and its corners
 *   (top-left, top-right, bottom-right, bottom-left) as lng/lat; null without a canvas
 */
export function townWashImages(data, roofColour = ROOF[0]) {
  return drain(townWashImagesSteps(data, roofColour));
}
/** townWashImages in steps (a yield every few dozen rows). */
export function* townWashImagesSteps(data, roofColour = ROOF[0]) {
  if (typeof document === 'undefined') return null;
  return yield* washImagesSteps(yield* townWashPixelsSteps(data, roofColour));
}
/** The washes' pixels as pictures with an address, a yield after each. */
function* washImagesSteps(washes) {
  const out = [];
  for (const { width, height, data, corners } of washes) {
    const cv = document.createElement('canvas');
    cv.width = width; cv.height = height;
    const ctx = cv.getContext('2d');
    if (!ctx) return null;
    const img = ctx.createImageData(width, height);
    img.data.set(data);
    ctx.putImageData(img, 0, 0);
    yield;
    out.push({ url: cv.toDataURL('image/png'), corners });
    yield;
  }
  return out;
}
/** The two washes as plain pixels, without a canvas (town-worker.js): {width, height, data, corners} each. */
export function* townWashPixelsSteps(data, roofColour = ROOF[0]) {
  const f = yield* planFieldSteps(data);
  // 12-23: a pixel every two of the field's cells (16 m): the fades run over 420-750 m, and the two pictures, 506 x 531 at
  // a cell each, took some 50 ms to premultiply and upload in the frame they came in (headless), and as long to encode
  const S = 2, cell = f.cell * S, w = Math.ceil(f.w / S), h = Math.ceil(f.h / S), { x0, z0 } = f;
  const hsh = (x, y, k) => {
    let q = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k, 2147483647)) | 0;
    q = Math.imul(q ^ (q >>> 13), 1274126177);
    return ((q ^ (q >>> 16)) >>> 0) / 4294967296;
  };
  const vn = (x, y, k) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    let fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hsh(ix, iy, k), b = hsh(ix + 1, iy, k), c = hsh(ix, iy + 1, k), d = hsh(ix + 1, iy + 1, k);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const out = [];
  for (const [colour, peak, reach] of [[FAR_GROUND, 0.76, 750], [hex(roofColour), 0.46, 420]]) {
    const px = new Uint8ClampedArray(w * h * 4);
    const [r, g, b] = rgb(colour);
    for (let j = 0; j < h; j++) {
      if (j % 48 === 47) yield;
      for (let i = 0; i < w; i++) {
        const x = x0 + (i + 0.5) * cell, z = z0 + (j + 0.5) * cell;
        const wob = 1 + 0.35 * (vn(x / 420, z / 420, 3) - 0.5) + 0.15 * (vn(x / 140, z / 140, 4) - 0.5);
        const t = 1 - sstep(-30, reach * wob, f.at(x, z));
        const o = (j * w + i) * 4;
        px[o] = r; px[o + 1] = g; px[o + 2] = b;
        px[o + 3] = Math.round(255 * peak * Math.pow(t, 1.3));
      }
    }
    const x1 = x0 + w * cell, z1 = z0 + h * cell;
    out.push({ width: w, height: h, data: px, corners: [f.toLngLat(x0, z0), f.toLngLat(x1, z0), f.toLngLat(x1, z1), f.toLngLat(x0, z1)] });
  }
  return out;
}

/** The ground's repeating pictures by name, so that a worker can be asked for one (town-work.js). */
export const PICTURES = {
  paving: pavingPatternSteps, earth: earthPatternSteps, worn: wornPatternSteps, slabs: function* (...a) { return slabPattern(...a); },
  yard: yardMarksSteps, beds: kitchenBedsSteps, hatch: function* () { return hatchPattern(); }, basoli: basoliPatternSteps, wash: washPatternSteps,
};

/**
 * The map's one resolver of missing pictures (setMissingStyleImageResolver), shared by the towns on it: each adds its own
 * and takes it away again. Without that call (an older map, the tests) the styleimagemissing event, answered at once.
 * @returns {() => void} take it away
 */
const resolversOf = new WeakMap();
function missingImages(map, resolve) {
  if (typeof map.setMissingStyleImageResolver !== 'function') {
    const on = (ev) => { resolve(ev.id, true); };
    map.on?.('styleimagemissing', on);
    return () => map.off?.('styleimagemissing', on);
  }
  let set = resolversOf.get(map);
  if (!set) {
    set = new Set();
    resolversOf.set(map, set);
    map.setMissingStyleImageResolver((id) => { for (const r of set) { const p = r(id); if (p) return p; } return undefined; });
  }
  set.add(resolve);
  return () => set.delete(resolve);
}

/**
 * A town's ground is cut into tiles once, at zoom 14, and those tiles serve every closer view. MapLibre copies each
 * pattern (1 MB for the paving) into every tile it cuts and cuts them all again at each whole zoom level: the way in
 * uploaded 100 MB in one go and stuttered. At zoom 14 a tile unit is still under 0.3 m. What such a source needs of its
 * layers: they start by zoom 14 (groundLayer; their own opacity keeps them out of sight until later), and no paint
 * property depends on both the zoom and the feature.
 */
export const GROUND_TILE_ZOOM = 14;
export function addGroundSource(map, id, options) {
  map.addSource(id, { maxzoom: GROUND_TILE_ZOOM, ...options });
  cutOnce(map.getSource(id));
}
/** One cut of a source's tiles for every zoom closer than `maxzoom` (its own when left out): see above. */
export function cutOnce(source, maxzoom = source?.maxzoom) {
  if (source) Object.assign(source, { reparseOverscaled: false, maxzoom });
}
export const groundLayer = (layer) => (layer.minzoom > GROUND_TILE_ZOOM ? { ...layer, minzoom: GROUND_TILE_ZOOM } : layer);

/** A shadow on the water: the water's own blue-green, deeper (a lavender one lay on it like paper). */
const WET_SHADE = '#3d7288';
const washesOf = new WeakMap();   // a plan's painted washes, kept for when its ground is laid again

/** What a town's ground fills in after the rest went up: apart, so its coming does not cut the whole ground again. */
const LATER = new Set(['m0-fields', 'm0-shadows', 'm0-shadow_edge', 'm0-water-strokes']);
/** The shared source each of the ground's own goes into (one-source.js). m0-edge-fade stays apart: its paint depends on
 *  the zoom and the feature both, so its tiles cannot be cut once. */
const groundGroup = (id) => (id === 'm0-edge-fade' ? null : LATER.has(id) ? 'm0-ground-later' : id.startsWith('m0-appia-') ? 'm0-ground-appia' : 'm0-ground');

/**
 * MapLibre draws a pattern twice as large on the ground each whole zoom step out, and with hills on the map each piece of ground is
 * a kept picture that changes at once: Rome's meadows jumped to other tufts at zoom 17, 225 m up (Mac, check 51), and at 18. Up to
 * zoom 19 a ground pattern keeps the size on the ground it has at 18, and only pales, by its own opacity, on the way out. Closer in
 * it is the map's own again (it would be a blur), and the drawn streets lie over most of it.
 */
export const HOLD_AT = 18;
export function holdPattern(map, id) {
  const layer = map.getLayer?.(id);
  if (typeof layer?.getCrossfadeParameters !== 'function') return;
  const own = layer.getCrossfadeParameters.bind(layer);
  layer.getCrossfadeParameters = () => {
    const step = Math.floor(map.getZoom()), o = own();
    if (step > HOLD_AT || (step === HOLD_AT && o.fromScale < 1)) return o;   // (from closer in it fades to this size)
    const k = 2 ** (step - HOLD_AT);
    return { fromScale: k, toScale: k, t: 1 };
  };
}

/** Under this zoom the ground comes over in small parts: its first layers show from 12.5. Closer in it comes at once. */
const PARTS_UNDER_ZOOM = 12;
/** The map with every 'm0-' id written as another prefix, so several towns can lie on it at once, and the shapes of the
 *  ground in as few sources as can be (one-source.js). */
function renamed(map, prefix) {
  const id = (v) => (typeof v === 'string' && v.startsWith('m0-') ? prefix + v.slice(3) : v);
  const paint = (p) => (p ? Object.fromEntries(Object.entries(p).map(([k, v]) => [k, k.endsWith('-pattern') ? id(v) : v])) : p);
  const shapes = oneSource({
    getSource: (l) => map.getSource(id(l)), removeSource: (l) => map.removeSource(id(l)), addSource: (l, o) => (o.type === 'geojson' && l !== 'm0-edge-fade' ? addGroundSource(map, id(l), o) : map.addSource(id(l), o)),
    addLayer: (l, before) => { map.addLayer({ ...(l.source === 'm0-edge-fade' ? l : groundLayer(l)), id: id(l.id), ...(typeof l.source === 'string' ? { source: id(l.source) } : {}), ...(l.paint ? { paint: paint(l.paint) } : {}) }, id(before)); if (l.paint?.['fill-pattern']) holdPattern(map, id(l.id)); },
  }, groundGroup, { inParts: () => (map.getZoom?.() ?? 99) < PARTS_UNDER_ZOOM });
  return {
    ...shapes,
    name: id,
    getStyle: () => map.getStyle(),
    getLayer: (l) => map.getLayer(id(l)), removeLayer: (l) => map.removeLayer(id(l)),
    hasImage: (l) => map.hasImage(id(l)), addImage: (l, ...a) => map.addImage(id(l), ...a), removeImage: (l) => map.removeImage(id(l)),
  };
}

/**
 * @param {import('maplibre-gl').Map} map
 * @param {object} data m0-street.json
 * @param {string} [beforeId]
 * @param {{referenceUrl?: string, show?: boolean}} [opts] referenceUrl: reference.json of the city (an old plan laid
 *   on the map at its real position); drawn at 0.6 opacity under the plan, only when show is true (?ref=1). The file
 *   may be absent: a 404 is ignored quietly. work: (what, args) => Promise of town-work.js GROUND_WORK[what], done elsewhere;
 *   without it, or when it is refused, the same is made here in slices between the frames.
 *   standing: the trees that stand in the scene, where it is up already
 * @returns {(() => void) & {standing: (placed: object[]) => void}} remove
 */
export function addStreetGround(realMap, data, beforeId, opts = {}) {
  // every city its own layers and pictures: the ids below, written m0-*, become m0-<city>-* on the map
  const map = renamed(realMap, opts.city ? `m0-${opts.city}-` : 'm0-');
  const G = opts.colours ?? {};
  const paving = G.paving ?? PAVING, pavingWorn = G.worn ?? PAVING_WORN, dirt = G.dirt ?? DIRT, garden = G.garden ?? GARDEN, yard = G.yard ?? YARD;
  const ids = [];
  const before = beforeId && map.getLayer(beforeId) ? beforeId : undefined;
  // 12-23 (Bart: zooming into Rome 8-12 % slower, its longest hitch at zoom 10.6, where the plan comes in and this runs):
  // the pattern tiles (the paving alone 140-200 ms on the headless profile) and the two wash pictures (160 ms) were made
  // in the one task that laid the ground, the whole of it 480-570 ms there. Their layers still go up now, in order, but
  // they show from zoom 16 (the patterns) and 12.5 (the washes): each picture is made in a task of its own after this one,
  // or at once if the map asks for one first (styleimagemissing).
  let gone = false;
  const realId = map.name;
  // a job is a function; one that gives back steps (a generator) is run on in slices of SLICE_MS, a task each
  const later = [], SLICE_MS = 8;
  let running = false, cur = null;
  const run = () => {
    const t0 = performance.now();
    try {
      while (!gone && (cur || later.length) && performance.now() - t0 < SLICE_MS) {
        if (cur) { if (cur.next().done) cur = null; continue; }
        const r = later.shift()();
        if (r && typeof r.next === 'function') cur = r;
      }
    } catch (_) { cur = null; /* no picture: the plain wash stays */ }
    if (!gone && (cur || later.length)) setTimeout(run, 0); else running = false;
  };
  const schedule = () => { if (!running && later.length) { running = true; setTimeout(run, 0); } };
  // something made elsewhere if it can be, here in steps if not, and used in a task of its own
  const made = (what, args, here, use) => {
    const local = () => { if (!gone) { later.push(function* () { use(yield* here()); }); schedule(); } };
    if (!opts.work) { local(); return; }
    opts.work(what, args).then((r) => { if (!gone) { later.push(() => { const u = use(r); return u && typeof u.next === 'function' ? u : null; }); schedule(); } }, local);
  };
  const pending = new Map();   // real image id -> { steps(): its steps, started once, finish(img), done: a promise of it }
  const image = (id, name, args, o) => {
    if (map.hasImage(id) || pending.has(realId(id))) return;
    let it = null, settle;
    const e = {
      steps: () => (it ??= PICTURES[name](...args)),
      finish: (img) => { if (!pending.delete(realId(id))) return; if (!gone && img && !map.hasImage(id)) map.addImage(id, img, o); settle(); },
      done: new Promise((r) => { settle = r; }),
    };
    e.job = function* () { const s = e.steps(); let r; while (!(r = s.next()).done) yield; e.finish(r.value); };
    pending.set(realId(id), e);
    const local = () => { if (!gone && pending.has(realId(id))) { later.push(e.job); schedule(); } };
    if (opts.work) opts.work('picture', { name, args }).then((img) => { if (!gone) { later.push(() => { e.finish(img); }); schedule(); } }, local); else local();
  };
  // asked for one before its turn (a tile at zoom 16 and over): it goes first, and the map waits for it
  // (MapLibre 6: a styleimagemissing listener can no longer answer the request in hand)
  const resolve = (id, now = false) => {
    const e = pending.get(id);
    if (!e) return undefined;
    if (now) { e.finish(drain(e.steps())); return e.done; }
    const k = later.indexOf(e.job);
    if (k > 0) {
      later.splice(k, 1);
      if (cur) { const c = cur; cur = null; later.unshift(e.job, () => c); }   // the job under way goes on after it
      else later.unshift(e.job);
    }
    schedule();
    return e.done;
  };
  const unresolve = missingImages(realMap, resolve);
  const add = (key, layer) => {
    if (!data[key]) return;
    const src = `m0-${key}`;
    if (!map.getSource(src)) map.addSource(src, { type: 'geojson', data: feature(data[key]) });
    for (const l of [].concat(layer)) {
      const id = `${src}-${l.type}`;
      map.addLayer({ id, source: src, minzoom: 12.8, ...l }, before);
      ids.push(id);
    }
  };
  const fadeIn = (o) => ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, o];
  // Warm paper under the town (the chart's green wash is for the countryside), feathered out in
  // stacked rings so it has no hard edge. Below the hillshade, so the hills still read.
  // Step 8: the rings follow the town's own outline (the hull of its lots) and reach 700 m past it, so from high up the
  // town's ground runs out softly into the country (with the roofs beyond the plan, street-scene.js) instead of ending
  // at the straight edges of the plan's extent.
  // Step 11: one smooth fade each, painted into an image from the plan's own distance field (plan-field.js): the 16 and
  // 10 stacked rings showed their edges from high up as overlapping bands (Mac step 10), and following the hull they
  // left the plan's concave sides bare.
  // looked up when it is used: a hillshade seen now can be the last town's, and gone when the washes are painted (Mac check 45)
  const anchorWash = () => map.getStyle().layers.find((l) => l.type === 'hillshade')?.id || ids.find((id) => map.getLayer(id)) || before;   // where it would have gone, had it gone up first
  const layWashes = (washes) => {
    if (!washes || gone) return;
    washesOf.set(data, washes);   // painted once per plan, kept for when its ground is laid again
    const [paper, roofwash] = washes, under = anchorWash();
    for (const [key, img, opacity] of [
      ['paper', paper, ['interpolate', ['linear'], ['zoom'], 12.5, 0, 14, 1, 16, 1, 17.5, G.paved ? 0.12 : 0.62]],
      ['roofwash', roofwash, ['interpolate', ['linear'], ['zoom'], 12.5, 0, 13.5, 1, 15.5, 1, 16.8, 0]],
    ]) {
      if (!img) continue;
      const src = `m0-${key}`;
      if (!map.getSource(src)) map.addSource(src, { type: 'image', url: img.url, coordinates: img.corners });
      map.addLayer({ id: `${src}-fill`, source: src, type: 'raster', minzoom: 12.5,
        paint: { 'raster-opacity': opacity, 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }, under);
      ids.push(`${src}-fill`);
    }
  };
  const roof = G.roof ?? ROOF[0];
  if (data.origin && washesOf.has(data)) later.unshift(() => { layWashes(washesOf.get(data)); });
  else if (data.origin && typeof document !== 'undefined') made('washes', { roof }, () => townWashImagesSteps(data, roof), (w) => (w?.[0]?.url || !w ? layWashes(w) : (function* () { layWashes(yield* washImagesSteps(w)); })()));
  // the block interiors no house took (step 6): trodden yards, the bigger ones kitchen gardens
  // step 9: from high up (the far view, zoom 14.5) they are only a breath of colour: at full strength they made a pale
  // plate under the plan whose straight outer edge (the plan's extent) showed against the country round it
  // look army round 2: under all of it, where no water of its own runs through the town, the bare ground between the plan's
  // pieces (strips along a wall, corners no yard took) in the yards' own washes, or it stays the map's flat paper
  // (round 3: with a water too, under it: Florence's and Venice's edges lay bare)
  const waterId = `city-water-${opts.city ?? data.city}-area`, underWater = map.getLayer(waterId) ? waterId : before;
  const patchy = {};   // where the ground's own shapes come (patchesSteps)
  const washLayers = (src, below, much = 1) => {   // washes that nowhere repeat, the stones and the strokes of the pen over them
    map.addSource(src, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    const o = (v) => ['interpolate', ['linear'], ['zoom'], 16, 0, 17, v];
    // one layer a colour: an opacity by zoom and by shape at once drew nothing on the ground's kept pictures
    for (const [k, colour, v] of [['brown', '#c79a66', 0.3 * much], ['pale', '#fbf0d8', 0.5]]) map.addLayer({ id: `${src}-${k}`, source: src, type: 'fill', minzoom: 16, filter: ['==', ['get', 'k'], k], paint: { 'fill-color': colour, 'fill-opacity': o(v), 'fill-antialias': false } }, below);
    map.addLayer({ id: `${src}-rim`, source: src, type: 'line', minzoom: 16, filter: ['!=', ['get', 'k'], 'ground'], paint: { 'line-color': '#b1875a', 'line-opacity': o(0.25 * much), 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 16, 0.4, 19, 1.4, 21, 3] } }, below);
    image('m0-ink-marks', 'yard', [512, garden, dirt, yard, 0, 'ink'], { pixelRatio: 2 });
    map.addLayer({ id: `${src}-ink`, source: src, type: 'fill', minzoom: 16, filter: ['==', ['get', 'k'], 'ground'], paint: { 'fill-pattern': 'm0-ink-marks', 'fill-opacity': o(0.8), 'fill-antialias': false } }, below);
    ids.push(`${src}-brown`, `${src}-pale`, `${src}-rim`, `${src}-ink`);
  };
  if (data.yards && data.origin) {
    const ring = townRings(data, 2, 15)[1];
    map.addSource('m0-bare', { type: 'geojson', data: feature({ type: 'Polygon', coordinates: [tornRing(ring, data.origin)] }) });
    const marks = G.patches ? 'm0-earth-marks' : 'm0-yard-marks';
    image(marks, 'yard', [512, garden, dirt, yard, G.patches ? 0 : G.grass ?? 1, !!G.patches], { pixelRatio: 2 });
    map.addLayer({ id: 'm0-bare-marks', source: 'm0-bare', type: 'fill', minzoom: 16, paint: { 'fill-pattern': marks, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 16, 0, 17, 1], 'fill-antialias': false } }, underWater);
    ids.push('m0-bare-marks');
    // dry ground, the grass on it in shapes that nowhere repeat (one sheet with both showed its rows from 50 m; Mac, check 68), and none in the courts of the palaces
    if (G.patches && !map.getSource('m0-patches')) {   // (worked out in the helper: 0.2 s; see below)
      patchy.ring = ring; patchy.grass = G.patches;
      map.addSource('m0-patches', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      const is = (k) => ['==', ['get', 'k'], k], to = (v) => ['interpolate', ['linear'], ['zoom'], 16, 0, 17, v];
      for (const [k, colour, o] of [['brown', '#c79a66', 0.36], ['pale', '#fbf0d8', 0.55]]) {
        map.addLayer({ id: `m0-patches-${k}`, source: 'm0-patches', type: 'fill', minzoom: 16, filter: is(k), paint: { 'fill-color': colour, 'fill-opacity': to(o), 'fill-antialias': false } }, underWater);
        map.addLayer({ id: `m0-patches-${k}-rim`, source: 'm0-patches', type: 'line', minzoom: 16, filter: is(k), paint: { 'line-color': '#b1875a', 'line-opacity': to(k === 'brown' ? 0.38 : 0.2), 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 16, 0.4, 19, 1.4, 21, 3] } }, underWater);
        ids.push(`m0-patches-${k}`, `m0-patches-${k}-rim`);
      }
      // the stones and the strokes of the pen once more, on top: under the washes the courts looked smooth from close by (Mac, check 69)
      image('m0-ink-marks', 'yard', [512, garden, dirt, yard, 0, 'ink'], { pixelRatio: 2 });
      map.addLayer({ id: 'm0-patches-ink', source: 'm0-bare', type: 'fill', minzoom: 16, paint: { 'fill-pattern': 'm0-ink-marks', 'fill-opacity': to(0.9), 'fill-antialias': false } }, underWater);
      ids.push('m0-patches-ink');
      image('m0-grass-marks', 'yard', [512, garden, dirt, yard, 1, true], { pixelRatio: 2 });
      map.addLayer({ id: 'm0-patches-grass', source: 'm0-patches', type: 'fill', minzoom: 16, filter: is('grass'), paint: { 'fill-pattern': 'm0-grass-marks', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 16, 0, 17, 1], 'fill-antialias': false } }, underWater);
      ids.push('m0-patches-grass');
    }
  }
  // open ground inside the town where nothing grows (plan.json trodden: round Baghdad's palace), over those marks: they are
  // laid over the hull of the plan's houses, whose straight edges crossed the round court as a green wedge
  if (data.trodden && !map.getSource('m0-trodden')) {
    map.addSource('m0-trodden', { type: 'geojson', data: feature(data.trodden) });
    map.addLayer({ id: 'm0-trodden-fill', source: 'm0-trodden', type: 'fill', minzoom: 12.8, paint: { 'fill-color': yard, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 14.5, 1], 'fill-antialias': false } }, underWater);
    ids.push('m0-trodden-fill');
    // earth worn in patches, stones, no grass: it was one flat colour from wall to wall (Mac, check 67)
    image('m0-earth-marks', 'yard', [512, garden, dirt, yard, 0, true], { pixelRatio: 2 });
    map.addLayer({ id: 'm0-trodden-wear', source: 'm0-trodden', type: 'fill', minzoom: 16, paint: { 'fill-pattern': 'm0-earth-marks', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 16, 0, 17, 0.7], 'fill-antialias': false } }, underWater);
    ids.push('m0-trodden-wear');
    // the washes as shapes: seen from the first view the sheet lay in rows round the palace
    if (data.origin) { patchy.open = data.trodden; washLayers('m0-court', underWater, 0.55); }
  }
  // the country round the town (country.js): fields in flat washes, where it was one pale strip from the last roofs to the hills
  if (data.origin && G.fields !== 0) {
    map.addSource('m0-fields', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    const from = map.getLayer('m0-bare-marks') ? 'm0-bare-marks' : underWater, show = (o) => ['interpolate', ['linear'], ['zoom'], 14.5, 0, 16.5, o];
    if (G.fields) {   // worn earth on past the last houses, thinner ring by ring: from above it was one flat colour round the palaces of Babylon (Rome has its own country)
      const marks = G.lush ? 'm0-lush-marks' : 'm0-earth-marks', rings = townRings(data, 5, 900);   // lush: a northern town, grass in it (round Paris it looked dry; Mac, check 68)
      image(marks, 'yard', [512, garden, dirt, yard, G.lush ?? 0, !G.lush], { pixelRatio: 2 });
      map.addSource('m0-wear', { type: 'geojson', data: { type: 'FeatureCollection', features: rings.slice(1).map((ring) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } })) } });
      map.addLayer({ id: 'm0-wear-marks', source: 'm0-wear', type: 'fill', minzoom: 16, paint: { 'fill-pattern': marks, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 16, 0, 17, 0.45], 'fill-antialias': false } }, from);
      ids.push('m0-wear-marks');
      if (!G.lush) {   // its washes as shapes too: inside Constantinople's sea wall the sheet showed its rows (Mac, check 69)
        patchy.wide = rings[2];
        washLayers('m0-washes', from);
      }
    }
    // (minzoom 12: the map lays far ground in tiles of a lower zoom, and leaves out of those what starts above it: behind Baghdad lay bare sand)
    map.addLayer({ id: 'm0-fields-fill', source: 'm0-fields', type: 'fill', minzoom: 12, filter: ['has', 'c'], paint: { 'fill-color': ['get', 'c'], 'fill-opacity': show(0.8), 'fill-antialias': false } }, from);
    map.addLayer({ id: 'm0-fields-line', source: 'm0-fields', type: 'line', minzoom: 14.5, filter: ['!', ['has', 'c']], paint: { 'line-color': ['match', ['get', 'k'], 'rim', '#8b8a5e', INK], 'line-opacity': show(0.42), 'line-width': ['interpolate', ['linear'], ['zoom'], 15, 0.4, 19, 1.1] } }, from);
    ids.push('m0-fields-fill', 'm0-fields-line');
    const look = { garden, dirt: hex(dirt), yard, green: G.fields };
    // (the fields first: they show from furthest off, and flying in one came out of the clouds over bare sand)
    made('fields', look, () => fieldsSteps(data, look), (f) => { if (!gone) map.getSource('m0-fields')?.setData(f); });
    if (patchy.ring || patchy.wide || patchy.open) made('patches', patchy, () => patchesSteps(data, patchy), (p) => { if (gone || !p) return; if (patchy.ring) map.getSource('m0-patches')?.setData(p.ring); if (patchy.wide) map.getSource('m0-washes')?.setData(p.wide); if (patchy.open) map.getSource('m0-court')?.setData(p.open); });
  }
  const yardFade = (o) => ['interpolate', ['linear'], ['zoom'], 12.8, 0, 14.0, o * 0.2, 15.8, o];
  add('yards', { type: 'fill', paint: { 'fill-color': yard, 'fill-opacity': yardFade(0.85), 'fill-antialias': false } });
  // step 10: the gardens' straight edges were the plan's polygon edges, hard against the yards and the country (Mac step 9,
  // "exposed parcel masks"); a wide blurred stroke of the same wash along each outline feathers the edge half in, half out
  const feather = (o) => ({ type: 'line', paint: { 'line-color': garden, 'line-opacity': yardFade(o),
    'line-width': ['interpolate', ['exponential', 2], ['zoom'], 14, 3, 16.5, 16, 18, 40], 'line-blur': ['interpolate', ['exponential', 2], ['zoom'], 14, 3, 16.5, 16, 18, 40] } });
  add('yard_gardens', [{ type: 'fill', paint: { 'fill-color': garden, 'fill-opacity': yardFade(0.5), 'fill-antialias': false } }, feather(0.3)]);
  // step 9: over them, from the mid view in, their beds (gardenPattern), fading out again close to the ground
  try {
    if (data.yard_gardens) image('m0-beds', 'beds', [512, garden, G.garden_deep ?? (G.garden ? G.garden : GARDEN_DEEP), yard], { pixelRatio: 2 });
    if (map.getSource('m0-yard_gardens')) {
      map.addLayer({ id: 'm0-yard_gardens-beds', source: 'm0-yard_gardens', type: 'fill', minzoom: 16.6, paint: { 'fill-pattern': 'm0-beds',
        'fill-opacity': ['interpolate', ['linear'], ['zoom'], 16.6, 0, 17.4, 0.95], 'fill-antialias': false } }, before);   // step 10: from 16.6 (the stripes read as a grid in the mid view)
      ids.push('m0-yard_gardens-beds');
    }
  } catch (_) { /* no pattern: the plain wash stays */ }
  // step 8: near the plan's edge they come in bands that pale outward (plan.json edge_fade: {key, fade, geometry})
  if (data.edge_fade?.length && !map.getSource('m0-edge-fade')) {
    map.addSource('m0-edge-fade', { type: 'geojson', data: { type: 'FeatureCollection', features: data.edge_fade.map((e) => ({ type: 'Feature', properties: { key: e.key, fade: e.fade }, geometry: e.geometry })) } });
    for (const [key, colour, o] of [['yards', yard, 0.85], ['yard_gardens', garden, 0.6]]) {
      const id = `m0-edge-fade-${key}`;
      map.addLayer({ id, source: 'm0-edge-fade', type: 'fill', minzoom: 12.8, filter: ['==', ['get', 'key'], key],
        paint: { 'fill-color': colour, 'fill-antialias': false, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 14.0, ['*', o * 0.2, ['get', 'fade']], 15.8, ['*', o, ['get', 'fade']]] } }, before);
      ids.push(id);
    }
  }
  add('street', { type: 'fill', paint: { 'fill-color': hex(paving), 'fill-opacity': fadeIn(0.96) } });
  add('gardens', [{ type: 'fill', paint: { 'fill-color': garden, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, 0.32, 16.5, 0.4, 18, 0.7] } }, feather(0.3)]);
  // step 12: a drawn garden is a walled one: its straight edges read as the plan's polygon (Mac step 10, mid view), so a
  // pale wall top with a fine pen line along it explains them, from the mid view in
  if (map.getSource('m0-gardens')) {
    for (const [id, paint] of [
      ['m0-gardens-wall', { 'line-color': hex(PLASTER[0]), 'line-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 0, 15.5, 0.9], 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 15, 1, 17, 2.6, 19, 7] }],
      ['m0-gardens-wall-ink', { 'line-color': INK, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 0, 15.5, 0.45], 'line-width': ['interpolate', ['linear'], ['zoom'], 15, 0.4, 17, 0.8, 19, 1.1],
        'line-offset': ['interpolate', ['exponential', 2], ['zoom'], 15, 0.5, 17, 1.3, 19, 3.5] }],
    ]) { map.addLayer({ id, source: 'm0-gardens', type: 'line', minzoom: 14.5, paint }, before); ids.push(id); }
  }
  // step 12: the ground the plan keeps free (scarps, unknown ground: plan.json rough) grown over, in the gardens' wash and
  // as softly edged; bare, the pale paper showed through as a white patch among the yards (Mac step 10, mid view)
  add('rough', [{ type: 'fill', paint: { 'fill-color': garden, 'fill-opacity': yardFade(0.85), 'fill-antialias': false } }, feather(0.3)]);
  // the crowded city beyond the plan (plan.json dense: between Rome's hills and the river, in the ring of Baghdad): trodden town ground under its houses, not fields
  if (data.dense && !map.getSource('m0-dense')) { map.addSource('m0-dense', { type: 'geojson', data: feature(data.dense) }); map.addLayer({ id: 'm0-dense-fill', source: 'm0-dense', type: 'fill', minzoom: 12.8, paint: { 'fill-color': yard, 'fill-opacity': yardFade(0.85), 'fill-antialias': false } }, before); map.addLayer({ id: 'm0-dense-edge', source: 'm0-dense', type: 'line', minzoom: 12.8, paint: { ...feather(0.6).paint, 'line-color': yard } }, before); ids.push('m0-dense-fill', 'm0-dense-edge'); }
  // the open ground round Rome's great buildings (plan.json open_ground, rome_circus.py): the Palatine's gardens; the Forum, the
  // imperial fora and the Capitoline precinct paved, kept free of invented houses until they are built
  if ((data.open_ground?.length || data.quarter) && !map.getSource('m0-open')) {
    map.addSource('m0-open', { type: 'geojson', data: { type: 'FeatureCollection', features: [...(data.open_ground ?? []).map((o) => ({ type: 'Feature', properties: { look: o.look }, geometry: o.geometry })), ...quarterGround(data.quarter)] } });
    const on = (k) => ['==', ['get', 'look'], k], lay = (id, type, filter, paint, minzoom = 12.8) => { map.addLayer({ id: `m0-open-${id}`, source: 'm0-open', type, minzoom, filter, paint }, before); ids.push(`m0-open-${id}`); };
    if (data.quarter) {   // look6: the crowded streets round the Circus: the shade of their courts, and the paved lanes between the rows
      const W = (add) => ['interpolate', ['exponential', 2], ['zoom'], 12.8, ['*', 0.122, ['+', add, ['get', 'w']]], 19, ['*', 9, ['+', add, ['get', 'w']]]], round = { 'line-cap': 'round', 'line-join': 'round' };
      lay('quarter', 'fill', on('quarter'), { 'fill-color': G.court ?? '#d9bf98', 'fill-opacity': yardFade(0.8), 'fill-antialias': false });
      for (const [id, colour, opacity, width] of [['lane-ink', INK, 0.4, W(0.9)], ['lane', hex(paving), 0.98, W(0)]]) {
        map.addLayer({ id: `m0-open-${id}`, source: 'm0-open', type: 'line', minzoom: 12.8, filter: on('lane'), layout: round, paint: { 'line-color': colour, 'line-opacity': fadeIn(opacity), 'line-width': width } }, before); ids.push(`m0-open-${id}`);
      }
    }
    lay('garden', 'fill', on('garden'), { 'fill-color': garden, 'fill-opacity': yardFade(0.7), 'fill-antialias': false });
    lay('garden-edge', 'line', on('garden'), feather(0.3).paint);
    lay('paved', 'fill', on('paved'), { 'fill-color': hex(paving), 'fill-opacity': fadeIn(0.96) });
    lay('paved-ink', 'line', on('paved'), { 'line-color': INK, 'line-opacity': fadeIn(0.3), 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 17, 1] });
  }
  // step 12: the roads out of town, the plan's streets carried on past its edge to the farms and hamlets round it
  // (plan.json roads); without them the outer houses stood in the fields cut off from the city (Mac step 10). A dusty
  // track about 6 m wide with a faint pen line along each side, under the far roofs
  if (data.roads) {
    const W = (m) => ['interpolate', ['exponential', 2], ['zoom'], 12.8, m * 0.122, 19, m * 9];
    add('roads', [
      { type: 'line', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': INK, 'line-opacity': fadeIn(0.22), 'line-width': W(7.2), 'line-blur': 0.4 } },
    ]);
    if (map.getSource('m0-roads')) {
      map.addLayer({ id: 'm0-roads-dust', source: 'm0-roads', type: 'line', minzoom: 12.8, layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': hex(dirt), 'line-opacity': fadeIn(0.9), 'line-width': W(6), 'line-blur': 0.3 } }, before);
      ids.push('m0-roads-dust');
    }
  }
  add('squares', [
    { type: 'fill', paint: { 'fill-color': hex(paving), 'fill-opacity': fadeIn(0.96) } },
    { type: 'line', paint: { 'line-color': INK, 'line-opacity': fadeIn(0.3), 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 17, 1] } },
  ]);
  add('worn', { type: 'fill', paint: { 'fill-color': hex(pavingWorn), 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, 0.55, 16.6, 0.55, 17.4, 0] } });
  if (!data.sidewalk) add('dirt', { type: 'fill', paint: { 'fill-color': hex(dirt), 'fill-opacity': fadeIn(0.45) } });
  // Close in, the paving shows its stones (one repeating tile), the footways their long kerb stones.
  try {
    image('m0-paving', ...(G.earth ? ['earth', [512, dirt, paving]] : G.kind === 'brick' ? ['slabs', [512, paving, G.rows, 0.22]]   /* (small bricks: at 0.34 their joints flickered from high up; Mac, check 53) */ : G.slabs ? ['worn', [512, paving, pavingWorn, dirt]] : ['paving', [512, G.kind === 'setts' ? 38 : 20, paving]]), { pixelRatio: 2 });
    const stones = ['interpolate', ['linear'], ['zoom'], 16.4, 0, 17.4, 1];
    if (map.getSource('m0-open')) { map.addLayer({ id: 'm0-open-stones', source: 'm0-open', type: 'fill', minzoom: 16.4, filter: ['==', ['get', 'look'], 'paved'], paint: { 'fill-pattern': 'm0-paving', 'fill-opacity': stones } }, before); ids.push('m0-open-stones'); }
    for (const key of ['street', 'squares']) {
      if (!map.getSource(`m0-${key}`)) continue;
      map.addLayer({ id: `m0-${key}-stones`, source: `m0-${key}`, type: 'fill', minzoom: 16.4, paint: { 'fill-pattern': 'm0-paving', 'fill-opacity': stones } }, before);
      ids.push(`m0-${key}-stones`);
    }
  } catch (_) { /* no pattern: the plain paving stays */ }
  const level = G.earth || G.slabs || G.kind;
  // (no kerbs and no raised footways where the streets are level: every town but Rome, see docs/city-plans.md, street sources)
  if (!level) add('sidewalk', [
    { type: 'fill', minzoom: 15, paint: { 'fill-color': hex(pavingWorn), 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 16.5, 1] } },
  ]);
  if (!level) add('carriageway', [
    // step 10: a lighter kerb line, in step with the lighter pen (it was 2.6 px and read as a black cable along the kerb)
    { type: 'line', minzoom: 15, paint: { 'line-color': INK, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 17, 0.45, 19, 0.6],
      'line-width': ['interpolate', ['linear'], ['zoom'], 16, 0.5, 19, 1.2, 20.5, 1.7] } },
  ]);
  // The kerb's long stones: strokes across the footway, a dashed line as wide as the footway (1 m, in
  // metres at every zoom) laid along the outside of the carriageway.
  // A plan with a `kerb` line (step 7: the kerb's middle, only where a footway is) carries the joints on it; an older
  // one lays them along the carriageway's outline, which also ran across lane mouths onto bare ground.
  const kerbSrc = data.kerb?.coordinates?.length ? 'm0-kerb' : 'm0-carriageway';
  if (!level && kerbSrc === 'm0-kerb' && !map.getSource('m0-kerb')) map.addSource('m0-kerb', { type: 'geojson', data: feature(data.kerb) });
  if (!level && map.getSource(kerbSrc)) {
    const metres = (m) => ['interpolate', ['exponential', 2], ['zoom'], 15, m * 0.5624, 22, m * 72];
    map.addLayer({ id: 'm0-kerb-joints', source: kerbSrc, type: 'line', minzoom: 17.5, layout: { 'line-cap': 'butt' }, paint: {
      'line-color': INK, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 17.5, 0, 18.5, 0.6],
      'line-width': metres(0.95), ...(kerbSrc === 'm0-kerb' ? {} : { 'line-offset': metres(-0.5) }), 'line-dasharray': [0.12, 1.6] } }, before);
    ids.push('m0-kerb-joints');
  }
  // the shadows' fill comes cut in squares (plan.json since step 8), their soft edge from the whole outline (shadow_edge)
  // look army LIGHT (palette.js PAINT_LIGHT): a cast shadow is a cool lavender wash. Round 2: its edge is where the wash
  // dried, a thin crisp line a shade darker (it was a blurred band 0.9 m wide, and the target has no blur anywhere)
  const paintEdge = (m) => ['interpolate', ['exponential', 2], ['zoom'], 15, m * 0.5624, 22, m * 72];
  const shadowTint = G.shade ?? (PAINT_LIGHT.on ? '#77779f' : hex(SHADOW_TINT));   // G.shade: on pale sand the lavender reads as a grey plate
  const shadowEdge = PAINT_LIGHT.on
    ? { type: 'line', paint: { 'line-color': shadowTint, 'line-opacity': fadeIn(0.3), 'line-width': paintEdge(0.14) } }
    : { type: 'line', paint: { 'line-color': hex(SHADOW_TINT), 'line-opacity': fadeIn(0.26), 'line-width': 2, 'line-blur': 2 } };
  // look army round 2: where the town has a water, its shadows wait for it, and those on it get a brushed edge and level
  // broken strokes (water-shade.js); a town without, or whose water does not come, keeps the plan's own
  const wetShade = !!(opts.water && data.shadows);
  if (wetShade) for (const k of ['shadows', 'shadow_edge', 'water-strokes']) if (!map.getSource(`m0-${k}`)) map.addSource(`m0-${k}`, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  add('shadows', [
    { type: 'fill', paint: { 'fill-color': wetShade ? ['match', ['get', 'wet'], 1, WET_SHADE, shadowTint] : shadowTint, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, 0.38, 16, 0.38, 17, 0.28], 'fill-antialias': false } },   // 12-21: lighter where the hatching draws it
    ...(data.shadow_edge ? [] : [shadowEdge]),
  ]);
  const shadeOf = (placed) => treeShade(data.trees, placed ? new Set(placed.map(treeKey)) : null);
  const palms = data.style ? shadeOf(opts.standing) : null;
  if (palms) {
    map.addSource('m0-palm-shade', { type: 'geojson', data: feature(palms) });
    map.addLayer({ id: 'm0-palm-shade-fill', source: 'm0-palm-shade', type: 'fill', minzoom: 15.5, paint: { 'fill-color': shadowTint, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 15.5, 0, 17, 0.34] } }, before);
    ids.push('m0-palm-shade-fill');
  }
  add('shadow_edge', wetShade ? { ...shadowEdge, filter: ['!=', ['get', 'wet'], 1] } : shadowEdge);
  if (wetShade) {
    const layer = (id, source, type, filter, paint) => { map.addLayer({ id, source, type, minzoom: 14.5, filter, paint }, before); ids.push(id); };
    // the wash's dried rim on the water, a hair darker and crisp, then the strokes that break the shade up
    layer('m0-shadow_edge-wet', 'm0-shadow_edge', 'line', ['==', ['get', 'wet'], 1], { 'line-color': '#4f6a86', 'line-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 0, 16.5, 0.2], 'line-width': paintEdge(0.2) });
    layer('m0-water-strokes-dark', 'm0-water-strokes', 'fill', ['==', ['get', 'dark'], 1], { 'fill-color': WET_SHADE, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 0, 16.5, 0.22] });
    layer('m0-water-strokes-light', 'm0-water-strokes', 'fill', ['==', ['get', 'dark'], 0], { 'fill-color': opts.waterColour ?? '#8cc0b8', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 0, 16.5, 0.85] });
    const lay = (r) => {
      if (gone) return;
      map.getSource('m0-shadows')?.setData(r?.shadows ?? feature(data.shadows));
      if (data.shadow_edge) map.getSource('m0-shadow_edge')?.setData(r?.edge ?? feature(data.shadow_edge));
      if (r) map.getSource('m0-water-strokes')?.setData(r.strokes);
    };
    const v = data.views?.start ?? data.views?.hero ?? data.view;
    opts.water.catch(() => null).then((w) => { if (gone) return;
      if (!w) { lay(null); return; }
      made('wet', { bearing: v?.bearing ?? 0 }, () => waterShadeSteps(data, w, v?.bearing ?? 0), lay);
    });
  }
  if (data.shadows) {   // 12-21: the shadow wash lighter, and hatched over it in pen (from the street views; far it would be grain)
    image('m0-hatch', 'hatch', [], { pixelRatio: 2 });
    map.addLayer({ id: 'm0-shadows-hatch', source: 'm0-shadows', type: 'fill', minzoom: 16, ...(wetShade ? { filter: ['!=', ['get', 'wet'], 1] } : {}), paint: { 'fill-pattern': 'm0-hatch',
      'fill-opacity': ['interpolate', ['linear'], ['zoom'], 16, 0, 17, SHADOW_HATCH], 'fill-antialias': false } }, before);
    ids.push('m0-shadows-hatch');
  }
  // look army round 2: the yards worked over: earth and grass washes with dried edges, tufts, a few stones, over the shadows'
  // wash as an artist would touch them in last (they were one flat beige, and in the shade a hatched grey)
  try {
    if (data.yards && map.getSource('m0-yards')) {
      if (map.getSource('m0-open')) { map.addLayer({ id: 'm0-open-marks', source: 'm0-open', type: 'fill', minzoom: 16, filter: ['==', ['get', 'look'], 'garden'], paint: { 'fill-pattern': 'm0-yard-marks', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 16, 0, 17, 1], 'fill-antialias': false } }, before); ids.push('m0-open-marks'); }
      image('m0-yard-marks', 'yard', [512, garden, dirt, yard, G.grass ?? 1], { pixelRatio: 2 });
      for (const k of ['yards', 'rough']) {
        if (!map.getSource(`m0-${k}`)) continue;
        map.addLayer({ id: `m0-${k}-marks`, source: `m0-${k}`, type: 'fill', minzoom: 16, paint: { 'fill-pattern': 'm0-yard-marks', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 16, 0, 17, 1], 'fill-antialias': false } }, before);
        ids.push(`m0-${k}-marks`);
      }
    }
  } catch (_) { /* no pattern: the plain yards stay */ }
  // the Via Appia out of town (plan.json appia: its basalt road, footways, kerbs; the shadows of its tombs and trees), on
  // the map only while the view is near the road (appia-ground.js addAppiaGroundNear), under the 2D plan's lots
  let field = !opts.work;   // the plan's field, which the road's fields are cut from: made elsewhere first, not in the frame that needs it
  const appia = data.appia ? addAppiaGroundNear(map, realMap, data, () => (map.getLayer('m0-lots-fill') ? 'm0-lots-fill' : before), image, () => field) : null;
  if (data.appia) {   // made ahead, for the first time it goes on
    if (opts.work) made('field', null, () => planFieldSteps(data), (f) => { if (f && !f.at) keepField(data, f); field = true; if (!gone) later.push(() => { appiaBands(data); }, () => appia.update()); });
    else later.push(() => { appiaBands(data); });
    made('shadows', null, () => appiaShadowsSteps(data), (fc) => { keepAppiaShadows(data, fc); });
  }
  // The 2D town plan: block outlines in ink with a plaster wash, as on a drawn city plan. It is what the
  // class sees from zoom 13, and the 3D houses rise out of it from 14.3 (map-landmarks.js), so it fades
  // as they stand up.
  if (!map.getSource('m0-lots')) {
    map.addSource('m0-lots', { type: 'geojson', data: { type: 'FeatureCollection', features: (data.lots ?? []).map((l) => ({
      type: 'Feature', properties: { id: l.id }, geometry: { type: 'Polygon', coordinates: [[...l.polygon, l.polygon[0]]] },
    })) } });
  }
  const planFade = (o) => ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, o, 15.2, o, 16.2, 0];
  map.addLayer({ id: 'm0-lots-fill', source: 'm0-lots', type: 'fill', minzoom: 12.8, maxzoom: 16.5,
    paint: { 'fill-color': ROOF[0], 'fill-opacity': planFade(0.55), 'fill-antialias': false } }, before);
  map.addLayer({ id: 'm0-lots-ink', source: 'm0-lots', type: 'line', minzoom: 12.8, maxzoom: 16.5,
    paint: { 'line-color': INK, 'line-opacity': planFade(0.7), 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 15, 0.9] } }, before);
  ids.push('m0-lots-fill', 'm0-lots-ink');
  if (data.street) {
    if (data.street_ink && !map.getSource('m0-street_ink')) map.addSource('m0-street_ink', { type: 'geojson', data: feature(data.street_ink) });
    map.addLayer({ id: 'm0-street-ink', source: data.street_ink ? 'm0-street_ink' : 'm0-street', type: 'line', minzoom: 12.8,
      paint: { 'line-color': INK, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, 0.6, 16, 0.35], 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.5, 17, 1.2] } }, before);
    ids.push('m0-street-ink');
  }

  schedule();   // the pictures, one task each, the washes first (they show from 12.5, the patterns from 16)

  // The reference picture (old plan, drawing) at its real position, under everything of the plan.
  if (opts.show && opts.referenceUrl) {
    fetch(opts.referenceUrl).then((r) => (r.ok ? r.json() : null)).then((ref) => {
      if (gone || !ref?.image || ref.corners?.length !== 4 || map.getSource('m0-reference')) return;
      map.addSource('m0-reference', { type: 'image', url: ref.image, coordinates: ref.corners });
      const first = ['m0-gardens-fill', 'm0-street-fill', 'm0-lots-fill'].find((id) => map.getLayer(id)) ?? before;
      map.addLayer({ id: 'm0-reference-raster', source: 'm0-reference', type: 'raster', paint: { 'raster-opacity': 0.6, 'raster-fade-duration': 0 } }, first);
      ids.push('m0-reference-raster');
    }).catch(() => { /* no reference for this city: fine */ });
  }

  const remove = () => {
    gone = true;
    for (const id of ids) if (map.getLayer(id)) map.removeLayer(id);
    for (const k of ['open', 'dense', 'trodden', 'court', 'patches', 'wear', 'washes', 'roads', 'lots', 'paper', 'roofwash', 'edge-fade', 'street', 'street_ink', 'rough', 'yards', 'yard_gardens', 'gardens', 'squares', 'worn', 'dirt', 'sidewalk', 'carriageway', 'kerb', 'shadows', 'shadow_edge', 'water-strokes', 'palm-shade', 'bare', 'fields', 'reference']) if (map.getSource(`m0-${k}`)) map.removeSource(`m0-${k}`);
    appia?.remove();
    unresolve();
    for (const e of pending.values()) e.finish(null);   // no one waits on a picture that will not come
  };
  /** The town stands: only the trees that do throw a shade. */
  remove.standing = (placed) => { if (palms && !gone) map.getSource('m0-palm-shade')?.setData(feature(shadeOf(placed) ?? { type: 'MultiPolygon', coordinates: [] })); };
  return remove;
}

/** The ground of plan.json quarter as features: its courts, and its lanes gathered by width. */
function quarterGround(q) {
  if (!q) return [];
  const by = new Map();
  q.lanes.coordinates.forEach((l, i) => { const w = q.widths?.[i] ?? 4.6; if (!by.has(w)) by.set(w, []); by.get(w).push(l); });
  return [{ type: 'Feature', properties: { look: 'quarter' }, geometry: q.area }, ...[...by].map(([w, coordinates]) => ({ type: 'Feature', properties: { look: 'lane', w }, geometry: { type: 'MultiLineString', coordinates } }))];
}
