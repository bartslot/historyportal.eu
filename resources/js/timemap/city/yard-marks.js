// The ground between the houses, drawn (look army round 2): one tile of marks for the trodden yards, laid over their flat
// wash and their shadows, and one of beds for the kitchen gardens. Pure data, made a few rows at a time (ground-style.js).
import { INK } from './palette.js';

const rgb = (c) => { const h = typeof c === 'string' ? c : `#${c.getHexString()}`; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const hash = (x, y, k) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** Value noise that closes after n cells both ways; u, v: 0..1 over the tile. */
const closing = (u, v, n, k) => {
  const x = u * n, y = v * n, ix = Math.floor(x), iy = Math.floor(y), m = (a) => ((a % n) + n) % n;
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(m(ix), m(iy), k), b = hash(m(ix + 1), m(iy), k), c = hash(m(ix), m(iy + 1), k), d = hash(m(ix + 1), m(iy + 1), k);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
};
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

/** A sheet of RGBA that wraps, painted over itself: dab(x, y, colour, alpha) lays colour over what is there. */
function sheet(size) {
  const data = new Uint8Array(size * size * 4), m = (a) => ((a % size) + size) % size;
  const dab = (x, y, c, a) => {
    if (a <= 0) return;
    const o = (m(Math.floor(y)) * size + m(Math.floor(x))) * 4, was = data[o + 3] / 255, all = a + was * (1 - a);
    for (let k = 0; k < 3; k++) data[o + k] = Math.round((c[k] * a + data[o + k] * was * (1 - a)) / all);
    data[o + 3] = Math.round(255 * all);
  };
  /** a pen line from p to q, r half its width in pixels, thinning to its end */
  const line = (p, q, r, c, a, taper = 0) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(L), pad = Math.ceil(r + 1);
    const seen = new Set();
    for (let i = 0; i <= n; i++) {
      const cx = p[0] + ((q[0] - p[0]) * i) / Math.max(1, n), cy = p[1] + ((q[1] - p[1]) * i) / Math.max(1, n);
      for (let y = Math.floor(cy) - pad; y <= cy + pad; y++) for (let x = Math.floor(cx) - pad; x <= cx + pad; x++) {
        const key = x * 65536 + y;
        if (seen.has(key)) continue;
        const dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x + 0.5 - p[0]) * dx + (y + 0.5 - p[1]) * dy) / (L * L || 1)));
        const d = Math.hypot(x + 0.5 - p[0] - dx * t, y + 0.5 - p[1] - dy * t) - r * (1 - taper * t);
        if (d < 0.5) { seen.add(key); dab(x, y, c, a * Math.min(1, 0.5 - d)); }
      }
    }
  };
  return { data, dab, line };
}

/**
 * A yard's marks: patches of a darker, damper earth and of thin grass, each with the crisp darker rim of a wash that dried;
 * tufts of grass, small stones with their shaded side, a few loose strokes of the pen. Clear between them.
 * green: how much grass, 0 where nothing grows.
 */
export function* yardMarksSteps(size = 512, garden = '#d9e3bd', dirt = '#ecdcbc', yard = '#eadcbd', green = 1, even = false) {
  const { data, dab, line } = sheet(size), ink = rgb(INK), earth = lerp(rgb(dirt), [168, 118, 68], 0.42), pale = lerp(rgb(yard), [255, 251, 240], 0.75);
  const grass = lerp(rgb(garden), [140, 158, 84], 0.55), leaf = [112, 128, 62];
  const field = (u, v, k) => closing(u, v, 3, k) * 0.55 + closing(u, v, 7, k + 1) * 0.3 + closing(u, v, 17, k + 2) * 0.15;
  const G = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    if (y % 6 === 5) yield;
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size, e = field(u, v, 11), g = field(u, v, 31), p = field(u, v, 51), tooth = closing(u, v, 128, 71) - 0.5;
      if (even === 'ink') continue;   // the stones and strokes alone, to lay over washes
      if (even) {   // one ground alone, grass or earth, for ground that lies open and wide: its washes are laid over it as shapes that do not repeat (grassPatches)
        G[y * size + x] = green > 0 ? 1 : 0; dab(x, y, green > 0 ? grass : rgb(yard), 1); dab(x, y, green > 0 ? [226, 214, 160] : pale, 0.34 + 0.12 * tooth);
        continue;
      }
      G[y * size + x] = g;
      // each wash flat, its rim (the last hundredth of the field before its edge) darker; the paler one is the worn path
      const wash = (f, at, c, a) => { if (f > at) { const rim = f < at + 0.012 ? 1 : 0; dab(x, y, c, Math.min(1, a * (1 + 0.30 * tooth) + 0.20 * rim)); } };
      wash(p, 0.55, pale, 0.62);
      wash(e, 0.50, earth, 0.36);
      wash(e, 0.60, earth, 0.26);
      if (green > 0) { wash(g, 0.52, grass, 0.56 * green); wash(g, 0.62, grass, 0.42 * green); }
    }
  }
  let n = 0;
  const r = (k) => hash(n, k, 901);
  // tufts: three to six blades from one foot, thick where the grass wash lies, rare on the bare earth
  for (n = 0; n < 420; n++) {
    if (n % 15 === 14) yield;
    const x = r(1) * size, y = r(2) * size, g = G[Math.floor(y) * size + Math.floor(x)];
    if (r(3) > (g > 0.52 ? 0.66 : 0.06) * green) continue;
    const blades = 3 + Math.floor(r(4) * 4), H = 5 + 5.5 * r(5);
    for (let b = 0; b < blades; b++) {
      const a = (b / (blades - 1) - 0.5) * 1.7 + (hash(n, b, 77) - 0.5) * 0.3, h = H * (0.7 + 0.5 * hash(n, b, 78));
      const top = [x + Math.sin(a) * h, y - Math.cos(a) * h];
      line([x + a * 1.5, y], top, 1.1, leaf, 0.85, 0.8);
      line([x + a * 1.5 + 0.8, y], [top[0] + 0.8, top[1]], 0.45, ink, 0.55, 0.5);
    }
  }
  // stones, in little groups: a pale face, a shaded side, a pen line round the lower half
  for (n = 1000; n < 1030; n++) {
    const gx = r(1) * size, gy = r(2) * size, many = 1 + Math.floor(r(3) * 4);
    for (let q = 0; q < many; q++) {
      const cx = gx + (hash(n, q, 5) - 0.5) * 44, cy = gy + (hash(n, q, 6) - 0.5) * 26, R = 3 + 5.5 * hash(n, q, 7) ** 2, ph = hash(n, q, 8) * 6.28;
      for (let y = Math.floor(cy - R - 2); y <= cy + R + 2; y++) for (let x = Math.floor(cx - R * 1.5 - 2); x <= cx + R * 1.5 + 2; x++) {
        const dx = (x + 0.5 - cx) / 1.35, dy = y + 0.5 - cy, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy) - R * (0.85 + 0.15 * Math.cos(a * 3 + ph));
        if (d < 0.5) dab(x, y, dx + dy > R * 0.25 ? [196, 184, 166] : [247, 240, 226], Math.min(1, 0.5 - d) * 0.95);
        const pen = 1 - Math.abs(d) / (dx + dy > 0 ? 1.1 : 0.7);
        if (pen > 0) dab(x, y, ink, pen * (dx + dy > 0 ? 0.8 : 0.45));
      }
    }
    yield;
  }
  // loose strokes: the unevenness of trodden ground
  for (n = 2000; n < 2044; n++) {
    const x = r(1) * size, y = r(2) * size, L = 8 + 22 * r(3), a = (r(4) - 0.5) * 0.5;
    line([x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L], 0.55, ink, 0.34, 0.6);
    if (r(5) < 0.4) line([x + 5, y + 5], [x + 5 + Math.cos(a) * L * 0.6, y + 5 + Math.sin(a) * L * 0.6], 0.5, ink, 0.28, 0.6);
  }
  return { width: size, height: size, data };
}

/**
 * The kitchen gardens: a patchwork of beds, each with its own crop in rows and its own green, dug earth showing between the
 * rows, pale trodden paths between the beds. Every plant a dab with a dried rim and a touch of pen. Opaque.
 */
export function* kitchenBedsSteps(size = 512, garden = '#d9e3bd', deep = '#c3d2a0', yard = '#eadcbd') {
  const { data, dab, line } = sheet(size), ink = rgb(INK), path = lerp(rgb(yard), [255, 250, 238], 0.45), soil = lerp(rgb(yard), [170, 120, 72], 0.34);
  for (let y = 0; y < size; y++) {
    if (y % 32 === 31) yield;
    for (let x = 0; x < size; x++) { const o = (y * size + x) * 4; data[o] = path[0]; data[o + 1] = path[1]; data[o + 2] = path[2]; data[o + 3] = 255; }
  }
  // the beds: strips of land side by side, each cut across where its owner pleased
  const beds = [], wide = [0, 0.29, 0.5, 0.78, 1];
  for (let i = 0; i < 4; i++) {
    const many = 2 + Math.floor(3 * hash(i, 1, 57)), cuts = [0];
    for (let j = 1; j < many; j++) cuts.push((j + 0.55 * (hash(i, j, 58) - 0.5)) / many);
    const off = hash(i, 2, 59);
    cuts.forEach((c, j) => beds.push([wide[i], c + off, wide[i + 1], (cuts[j + 1] ?? 1) + off].map((v) => v * size)));
  }
  const greens = [lerp(rgb(garden), [128, 150, 70], 0.5), lerp(rgb(deep), [104, 132, 66], 0.55), lerp(rgb(garden), [170, 172, 82], 0.5), lerp(rgb(deep), [138, 160, 92], 0.35)];
  for (const [n, [l, t0, r, b]] of beds.entries()) {
    yield;
    const h = (k) => hash(n, k, 407), x0 = l + 6 + 4 * h(1), y0 = t0 + 6 + 4 * h(2), x1 = r - 5 - 5 * h(3), y1 = b - 5 - 5 * h(4);
    const c = greens[Math.floor(h(5) * greens.length)], along = h(6) < 0.5, pitch = 13 + 6 * h(7), fallow = h(8) < 0.12;
    const wob = (t, k) => 2.4 * (closing(t / 64, 0.37, 8, n * 7 + k) - 0.5);
    for (let y = Math.floor(y0) - 2; y <= y1 + 2; y++) {
      if (y % 16 === 0) yield;
      for (let x = Math.floor(x0) - 2; x <= x1 + 2; x++) {
      const d = Math.min(x - x0 - wob(y, 1), x1 - x - wob(y, 2), y - y0 - wob(x, 3), y1 - y - wob(x, 4));
      if (d < 0) continue;
      dab(x, y, soil, 0.85);
      if (d < 1.5) dab(x, y, ink, d < 1 ? 0.42 : 0.18);
      }
    }
    const [a0, a1, b0, b1] = along ? [x0, x1, y0, y1] : [y0, y1, x0, x1];
    for (let row = b0 + pitch * 0.6, q = 0; row < b1 - pitch * 0.4; row += pitch, q++) {
      yield;
      if (fallow) { line(along ? [a0 + 4, row] : [row, a0 + 4], along ? [a1 - 4, row + 1] : [row + 1, a1 - 4], 0.6, ink, 0.4); continue; }
      const gap = 8.5 + 4 * h(9);
      for (let t = a0 + 6, m = 0; t < a1 - 5; t += gap, m++) {
        const e = hash(n * 97 + q, m, 11);
        if (e < 0.07) continue;
        const cx = (along ? t : row) + (e - 0.5) * 3, cy = (along ? row : t) + (hash(n * 97 + q, m, 12) - 0.5) * 3, R = pitch * (0.30 + 0.13 * e), ph = e * 6.28;
        for (let y = Math.floor(cy - R - 2); y <= cy + R + 2; y++) for (let x = Math.floor(cx - R - 2); x <= cx + R + 2; x++) {
          const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy) - R * (0.86 + 0.14 * Math.cos(Math.atan2(dy, dx) * 5 + ph));
          if (d < 0.5) dab(x, y, dx + dy > R * 0.2 ? c.map((v) => v * 0.84) : c, Math.min(1, 0.5 - d));
          const pen = 1 - Math.abs(d) / 0.9;
          if (pen > 0 && dx + dy > -R * 0.3) dab(x, y, ink, pen * 0.55);
        }
      }
    }
  }
  return { width: size, height: size, data };
}

/**
 * The shade a date palm throws on the ground: a thin stroke of its stem and a ragged star of its fronds, to the south-east
 * (palette.js SUN: 315 degrees, 50 high). Without one a palm stood on the page as a cut-out. The trees sown after the plan's
 * own shadows were cut (scripts/city/plant.py) have theirs here too: a scalloped round, a long one under a cypress or a poplar.
 * @param {Array<{lng:number, lat:number, species?:string, height_m?:number}>} trees
 * @param {Set<string>|null} [standing] treeKey of those that stand: the scene leaves out one whose crown has no room, and its shade lay there alone
 * @returns {object|null} a GeoJSON MultiPolygon
 */
export const treeKey = (t) => `${t.lng},${t.lat}`;
export function treeShade(trees = [], standing = null) {
  const out = [];
  trees.forEach((t, n) => {
    const palm = /palm/.test(t.species ?? '');
    if ((!palm && !t.sown) || (standing && !standing.has(treeKey(t)))) return;
    const H = t.height_m ?? 12, kx = 111320 * Math.cos((t.lat * Math.PI) / 180), d = (0.8 * H) / Math.tan((50 * Math.PI) / 180), q = Math.SQRT1_2;
    const at = (x, y) => [t.lng + x / kx, t.lat + y / 110574], c = [d * q, -d * q], w = 0.028 * H * q;
    const stem = [[-w, -w], [w, w], [c[0] + w * 0.7, c[1] + w * 0.7], [c[0] - w * 0.7, c[1] - w * 0.7]], star = [], many = 11 + Math.floor(3 * hash(n, 1, 61));
    for (let i = 0; i < many; i++) {
      const a = ((i + 0.35 * (hash(n, i, 62) - 0.5)) / many) * 6.2832, R = H * (0.24 + 0.12 * hash(n, i, 63)), step = 3.1416 / many;
      // a frond: out along one side, back along the other, a notch down to the heart between it and the next
      star.push([a - step, 0.10 * H], [a - step * 0.55, R * 0.62], [a + step * 0.1, R], [a + step * 0.5, R * 0.55]);
    }
    if (!palm) {
      const slim = /cypress|poplar/.test(t.species ?? ''), R = H * (slim ? 0.09 : 0.24), r = [], n = 14;
      for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.2832, k = R * (i % 2 ? 1.08 : 0.92) * (0.9 + 0.2 * hash(i, 5, 64 + star.length)), u = Math.cos(a) * k, v = Math.sin(a) * k, s = slim ? 5 : 1.25; r.push([c[0] * 0.75 + (u * s - v) * q, -c[0] * 0.75 - (u * s + v) * q]); }
      out.push([[...r, r[0]].map(([x, y]) => at(x, y))]);
      return;
    }
    const ring = (pts) => { const r = pts.map(([x, y]) => at(x, y)); return [[...r, r[0]]]; };
    out.push(ring(stem), ring(star.map(([a, r]) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r])));
  });
  return out.length ? { type: 'MultiPolygon', coordinates: out } : null;
}

/**
 * Grass on dry ground: patches, each its own size and torn outline, that run together in places. On a town's one wide open
 * ground (Babylon) a sheet with grass and earth in it showed its repeat from above (Mac, checks 67 and 68).
 * @param {number[][]} ring lng/lat, the ground they lie on @param {number[]} origin @param {number} share 0..1, how many of the places have one
 * @param {number} [cell] metres between them @param {number} [salt] @param {{type: string, coordinates: any[]}} [bare] (multi)polygon where none grows
 * @returns {number[][][][]} the coordinates of a MultiPolygon
 */
export function grassPatches(ring, origin, share, cell = 46, salt = 0, bare = null) {
  const kx = 111320 * Math.cos((origin[1] * Math.PI) / 180), ky = 110574, at = ring.map(([x, y]) => [(x - origin[0]) * kx, (y - origin[1]) * ky]);
  const local = (r) => r.map(([x, y]) => [(x - origin[0]) * kx, (y - origin[1]) * ky]), courts = !bare ? [] : (bare.type === 'Polygon' ? [bare.coordinates] : bare.coordinates).map((p) => local(p[0]));
  const within = (at, x, y) => { let c = false; for (let i = 0, j = at.length - 1; i < at.length; j = i++) if ((at[i][1] > y) !== (at[j][1] > y) && x < ((at[j][0] - at[i][0]) * (y - at[i][1])) / (at[j][1] - at[i][1]) + at[i][0]) c = !c; return c; }, inside = (x, y) => within(at, x, y) && !courts.some((r) => within(r, x, y));
  const xs = at.map((q) => q[0]), ys = at.map((q) => q[1]), span = (v) => [Math.floor(Math.min(...v) / cell), Math.ceil(Math.max(...v) / cell)], [i0, i1] = span(xs), [j0, j1] = span(ys), out = [];
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    const r = (k) => hash(i, j, 200 + salt + k);
    // they come together in places and leave others green
    if (r(1) > share * (0.4 + 1.2 * hash(Math.floor(i / 3), Math.floor(j / 3), 199 + salt))) continue;
    const x = (i + r(2)) * cell, y = (j + r(3)) * cell, R = cell * (0.3 + 0.45 * r(4)), long = 1 + 0.45 * r(5), turn = r(6) * Math.PI, n = Math.max(26, Math.min(64, Math.round(R * 3))), blot = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * Math.PI, u = k / n, q = R * (0.25 + 1.0 * closing(u, 0, 5, 211 + salt + i * 7 + j * 13) + 0.5 * closing(u, 0, 11, 223 + salt + i * 5 + j * 3) + 0.22 * closing(u, 0, 27, 227 + salt + i + j)) * 0.85;
      const px = Math.cos(a) * q * long, py = (Math.sin(a) * q) / long;
      blot.push([x + px * Math.cos(turn) - py * Math.sin(turn), y + px * Math.sin(turn) + py * Math.cos(turn)]);
    }
    if (!blot.every(([a, b]) => inside(a, b))) continue;
    // its corners cut once: from close by the washes were straight-edged, like cut paper (Mac, check 70)
    const round = blot.flatMap((p, k) => { const q = blot[(k + 1) % n]; return [[p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]]; });
    const back = round.map(([a, b]) => [origin[0] + a / kx, origin[1] + b / ky]);
    out.push([[...back, back[0]]]);
  }
  return out;
}

/**
 * The edge of the grass, torn: a ring pushed outward by its own noise, so that it nowhere ends in a straight line.
 * @param {number[][]} ring lng/lat, closed @param {number[]} origin @param {number} [out] metres, at most @returns {number[][]}
 */
export function tornRing(ring, origin, out = 16) {
  const kx = 111320 * Math.cos((origin[1] * Math.PI) / 180), ky = 110574, at = ring.slice(0, -1).map(([x, y]) => [(x - origin[0]) * kx, (y - origin[1]) * ky]);
  const mid = at.reduce((a, q) => [a[0] + q[0] / at.length, a[1] + q[1] / at.length], [0, 0]), fine = [], legs = at.map((q, i) => { const b = at[(i + 1) % at.length]; return Math.hypot(b[0] - q[0], b[1] - q[1]); }), all = legs.reduce((a, b) => a + b, 0);
  let gone = 0;
  at.forEach((q, i) => {
    const b = at[(i + 1) % at.length], n = Math.max(1, Math.round(legs[i] / 1.5));
    for (let k = 0; k < n; k++) {
      const x = q[0] + ((b[0] - q[0]) * k) / n, y = q[1] + ((b[1] - q[1]) * k) / n, u = (gone + (legs[i] * k) / n) / all, w = (m) => Math.max(4, Math.round(all / m)), far = Math.hypot(x - mid[0], y - mid[1]) || 1;
      const push = out * (0.6 * closing(u, 0, w(26), 241) + 0.28 * closing(u, 0, w(8), 251) + 0.12 * closing(u, 0, w(3), 257));
      fine.push([origin[0] + (x + ((x - mid[0]) / far) * push) / kx, origin[1] + (y + ((y - mid[1]) / far) * push) / ky]);
    }
    gone += legs[i];
  });
  return [...fine, fine[0]];
}

/**
 * The washes of a town's open ground and the grass on it, as shapes.
 * @param {object} data plan.json (origin, clear) @param {{ring?: number[][], grass?: number, wide?: number[][]}} o ring: the ground among
 *   the plan's houses, grass: how much of it is grown over; wide: the ground on past the last houses
 * @returns {Generator<void, {ring: object, wide: object}>} feature collections, k: 'brown' | 'pale' | 'grass' | 'ground' (the whole)
 */
export function* patchesSteps(data, { ring, grass = 0, wide, open } = {}) {
  const out = {};
  const lay = function* (key, on, sorts) {
    const features = [];
    for (const [k, sizes, bare] of sorts) {
      const coordinates = [];
      for (const [cell, salt, share] of sizes) { for (const p of grassPatches(on, data.origin, share, cell, salt, bare)) coordinates.push(p.map((r) => r.map(([x, y]) => [Math.round(x * 1e6) / 1e6, Math.round(y * 1e6) / 1e6]))); yield; }
      features.push({ type: 'Feature', properties: { k }, geometry: { type: 'MultiPolygon', coordinates } });
    }
    out[key] = { type: 'FeatureCollection', features };
  };
  if (ring) yield* lay('ring', ring, [['brown', [[54, 1200, 0.8], [27, 1500, 0.7]]], ['pale', [[44, 1800, 0.38], [22, 2100, 0.3]]], ['grass', [[46, 0, grass], [30, 300, grass * 0.8], [17, 600, grass * 0.5]], data.clear]]);
  if (wide) {
    yield* lay('wide', wide, [['brown', [[70, 2400, 0.8], [38, 2700, 0.55]]], ['pale', [[52, 3000, 0.42]]]]);
    out.wide.features.push({ type: 'Feature', properties: { k: 'ground' }, geometry: { type: 'Polygon', coordinates: [wide] } });
  }
  if (open) {   // bare ground in the town (plan.json trodden): each piece round what stands in its middle
    const features = [{ type: 'Feature', properties: { k: 'ground' }, geometry: open }];
    for (const [ring, hole] of open.type === 'Polygon' ? [open.coordinates] : open.coordinates) {
      const bare = hole ? { type: 'Polygon', coordinates: [hole] } : null;
      yield* lay('open', ring, [['brown', [[54, 3300, 0.75], [23, 3600, 0.6]], bare], ['pale', [[44, 3900, 0.4], [19, 4200, 0.4]], bare]]);
      features.push(...out.open.features);
    }
    out.open.features = features;
  }
  return out;
}
