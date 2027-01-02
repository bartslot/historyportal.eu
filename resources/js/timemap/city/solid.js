import * as THREE from 'three';
import { MAT } from './wash-material.js';
import { openingJitter, sagPieces, sagShares } from './hand.js';
import { wallRuv } from './wash-look.js';
import { grainUv } from './piece-look.js';

// The triangle and ink collector behind every building that is not a Roman house: the vernacular houses (vernacular.js) and
// the monuments made of parts (monuments.js). finish() hands back the record buildHouse gives (house-kit.js), so
// street-scene.js packs, culls, inks and dresses them all the same way.
//
// Frame: local metres, x east, y up, z south; y = groundY at the building's door.

export const UP = [0, 1, 0], DOWN = [0, -1, 0];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const colours = new Map();
/** A hex colour in linear space, one object per hex: never change it, clone it. */
export const ink3 = (hex) => {
  if (typeof hex !== 'string') return hex;
  let c = colours.get(hex);
  if (!c) colours.set(hex, c = new THREE.Color(hex));
  return c;
};
export const dim = (c, k) => ink3(c).clone().multiplyScalar(k);

export const emptyPieces = () => ({ eave: [], imbrex: [], antefix: [], box: [], amphora: [], dolium: [], bowl: [], bushA: [], bushB: [], smallTree: [] });

/**
 * @param {number} groundY
 * @param {{podium?: number, deep?: number, skirt?: number}} [foot] how far the walls run on under the ground (house-kit.js podium, deep)
 */
export function createSolid(groundY, { podium = 0, deep = 0, skirt = 1.5 } = {}) {
  const pos = [], nor = [], col = [], hgt = [], shd = [], mts = [], ruv = [], edges = [];
  const yFoot = groundY - skirt - podium, y0 = yFoot - deep;
  // on a slope the heights the wash reads count from the lowest ground: counted from the middle, the courses of a wall whose foot lies
  // 10 m lower were drawn out over it, stones taller than wide (Cairo's citadel; Mac, check 70)
  const level = podium > 2 ? groundY - podium : groundY;
  let tris = 0;
  const tri = (a, b, c, hint, colour, shade = 0, mat = MAT.plaster, uv = null, round = null) => {   // round: (p) => the normal at a corner, for what turns (a dome)
    let n = cross(sub(b, a), sub(c, a));
    let [ua, ub, uc] = uv ?? [null, null, null];
    if (dot(n, hint) < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; n = [-n[0], -n[1], -n[2]]; }
    const l = Math.hypot(...n);
    if (l < 1e-9) return;
    n = n.map((v) => v / l);
    // round 2: a face that lies square to its hint takes the hint itself for its normal. Worked out per triangle it differed in the
    // last digits, which 8 bits rounded one way here and the other there, and the patterns laid along a wall jumped at its seams
    if (dot(n, hint) > 0.99999 && dot(hint, hint) < 1.00001) n = hint;
    const k = ink3(colour);
    if (!uv && (mat === MAT.plaster || mat === MAT.stone || mat === MAT.ashlar)) [ua, ub, uc] = wallRuv(a, b, c, n) ?? [null, null, null];   // look/wash: the face's ends
    for (const [p, t] of [[a, ua], [b, ub], [c, uc]]) {
      pos.push(p[0], p[1], p[2]);
      const q = round ? round(p) : n;
      nor.push(q[0], q[1], q[2]);
      col.push(k.r, k.g, k.b);
      hgt.push(deep > 0 && p[1] < yFoot - 1e-4 ? p[1] - yFoot : Math.max(0, p[1] - level));
      shd.push(shade);
      mts.push(mat);
      ruv.push(t ? t[0] : 0, t ? t[1] : 0);
    }
    tris++;
  };
  const quad = (a, b, c, d, hint, colour, shade = 0, mat = MAT.plaster, uv = mat === MAT.timber ? grainUv(a, b, c) : null, round = null) => {
    // a wall that runs on deep under the ground (negative heights) is cut at its foot: the height the courses are laid by is nought all the way
    // down there, and over one face from foot to top they came out four times as tall (Cairo's citadel on its spur; Mac, check 70)
    if (deep > 0 && !uv && !round && a[1] < yFoot - 0.5 && b[1] === a[1] && c[1] === d[1] && c[1] > yFoot + 0.5 && a[0] === d[0] && a[2] === d[2] && b[0] === c[0] && b[2] === c[2]) {
      const p = [a[0], yFoot, a[2]], q = [b[0], yFoot, b[2]];
      quad(a, b, q, p, hint, colour, shade, mat); quad(p, q, c, d, hint, colour, shade, mat);
      return;
    }
    tri(a, b, c, hint, colour, shade, mat, uv && [uv[0], uv[1], uv[2]], round);
    tri(a, c, d, hint, colour, shade, mat, uv && [uv[0], uv[2], uv[3]], round);
  };
  /** A fan over a convex ring of points. */
  const fan = (ring, hint, colour, shade = 0, mat = MAT.plaster, uvs = null) => {
    for (let i = 1; i < ring.length - 1; i++) tri(ring[0], ring[i], ring[i + 1], hint, colour, shade, mat, uvs && [uvs[0], uvs[i], uvs[i + 1]]);
  };
  const ink = (a, b, cls = 'side', joint = 0) => { edges.push([a[0], a[1], a[2], b[0], b[1], b[2], cls, joint]); };
  /** A long level line of a near house, in pieces that dip and rise (hand.js sagPieces); the pen does not lift between them. */
  const inkLong = (a, b, cls = 'side') => {
    const k = Math.abs(a[1] - b[1]) < 0.06 ? sagPieces(Math.hypot(b[0] - a[0], b[2] - a[2])) : 1, at = (t) => a.map((v, i) => v + (b[i] - v) * t);
    for (let j = 0; j < k; j++) ink(at(j / k), at((j + 1) / k), cls, (j ? 1 : 0) + (j < k - 1 ? 2 : 0));
  };
  /** A fan over a convex ring whose long level edges are laid in such pieces, from its middle; uv: the wash's metres of a point. */
  const fanLong = (ring, hint, colour, shade = 0, mat = MAT.plaster, uv = null) => {
    const m = ring.length, R = ring.flatMap((p, i) => {
      const q = ring[(i + 1) % m];
      return [p, ...(Math.abs(p[1] - q[1]) < 0.06 ? sagShares(Math.hypot(q[0] - p[0], q[2] - p[2])).map((t) => p.map((v, k) => v + (q[k] - v) * t)) : [])];
    });
    if (R.length === m) { fan(ring, hint, colour, shade, mat, uv && ring.map(uv)); return; }
    const mid = ring.reduce((s, p) => s.map((v, k) => v + p[k] / m), [0, 0, 0]);
    for (let i = 0; i < R.length; i++) { const q = R[(i + 1) % R.length]; tri(mid, R[i], q, hint, colour, shade, mat, uv && [uv(mid), uv(R[i]), uv(q)]); }
  };
  const loop = (ring, cls, closed = true) => { for (let i = 0; i < ring.length - (closed ? 0 : 1); i++) ink(ring[i], ring[(i + 1) % ring.length], cls); };
  const finish = (more = {}) => ({
    positions: new Float32Array(pos), normals: new Float32Array(nor), colors: new Float32Array(col), heights: new Float32Array(hgt),
    shades: new Float32Array(shd), mats: new Float32Array(mts), ruvs: new Float32Array(ruv), edges, triangles: tris,
    type: 'solid', openings: [], features: [], protrusions: [], windows: 0, shutters: 0, sides: null, pieces: emptyPieces(), ...more,
  });
  return { groundY, yFoot, y0, tri, quad, fan, fanLong, ink, inkLong, loop, finish, count: () => tris, edges, lines: () => edges.length };
}

/**
 * A wall from a to b ([x, z]) as a drawing surface: at(s, y, o) is s metres along it, y up, o metres out of it.
 * out: which side is outside, [x, z]; or `inside`, a point the wall turns its back to.
 */
export function wallFrame(a, b, inside, shade = 0) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[0] - a[0]) / (len || 1), dz = (b[1] - a[1]) / (len || 1);
  let nx = dz, nz = -dx;
  if ((inside[0] - (a[0] + b[0]) / 2) * nx + (inside[1] - (a[1] + b[1]) / 2) * nz > 0) { nx = -nx; nz = -nz; }
  return { len, out: [nx, 0, nz], dir: [dx, 0, dz], sh: shade, at: (s, y, o = 0) => [a[0] + dx * s + nx * o, y, a[1] + dz * s + nz * o] };
}

/**
 * A crack in old plaster, in wall space: a kinked hairline from (s, y) heading `dir` (radians, 0 along the wall, PI/2 up),
 * sometimes with a fork. It starts where plaster cracks, at an opening's corner or the wall's edge, so the caller says where.
 * @returns {number[][][]} pen strokes [[s, y], [s, y]]
 */
export function crackLines(rand, s, y, dir, size = 1) {
  const out = [], k = 3 + Math.floor(rand() * 3);
  let p = [s, y], fork = null;
  for (let i = 0; i < k; i++) {
    const a = dir + (i % 2 ? 1 : -1) * (0.25 + rand() * 0.65), l = size * (0.16 + rand() * 0.24), q = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
    out.push([p, q]);
    if (i === 1) fork = [q, a];
    p = q;
  }
  if (fork && rand() < 0.45) { const a = fork[1] + (rand() < 0.5 ? 1 : -1) * 1.1, l = size * (0.12 + rand() * 0.16); out.push([fork[0], [fork[0][0] + Math.cos(a) * l, fork[0][1] + Math.sin(a) * l]]); }
  return out;
}

/** Rain off a sill between s0 and s1 at y: two to four short upright strokes, near its ends. */
export function dripLines(rand, s0, s1, y) {
  const out = [], left = rand() < 0.5, k = 2 + Math.floor(rand() * 3);
  for (let i = 0; i < k; i++) { const s = left ? s0 + 0.05 + i * (0.06 + rand() * 0.05) : s1 - 0.05 - i * (0.06 + rand() * 0.05); out.push([[s, y - 0.03], [s + (rand() - 0.5) * 0.03, y - 0.15 - rand() * 0.5]]); }
  return out;
}

/** The outline of an opening w wide and h high with its foot in the middle at (0, 0): [u, v] up the left, round the head, down the right. */
export function openingShape(shape, w, h, seg = 6) {
  const r = w / 2, out = [[-r, 0]];
  if (shape === 'round' || shape === 'horseshoe') {
    const k = Math.min(r, h * 0.6), spring = h - k, bulge = shape === 'horseshoe' ? 1.13 : 1;
    if (bulge > 1) out[0][0] = -r * 0.9;
    for (let i = 0; i <= seg; i++) { const t = Math.PI - (i / seg) * Math.PI; out.push([Math.cos(t) * r * (i === 0 || i === seg ? (bulge > 1 ? 0.98 : 1) : 1), spring + Math.sin(t) * k]); }
    if (bulge > 1) { out.push([r * 0.9, spring * 0.92]); out.splice(1, 0, [-r * 0.9, spring * 0.92]); }
  } else if (shape === 'pointed') {
    // two arcs struck from the far springing points, flattened to the height there is
    const rise = Math.min(r * 1.73, h * 0.62), spring = h - rise;
    const n = Math.max(2, Math.floor(seg / 2));
    for (let i = 0; i <= n; i++) { const t = (i / n) * (Math.PI / 3); out.push([r - 2 * r * Math.cos(t), spring + (Math.sin(t) / Math.sin(Math.PI / 3)) * rise]); }
    for (let i = n - 1; i >= 0; i--) { const t = (i / n) * (Math.PI / 3); out.push([2 * r * Math.cos(t) - r, spring + (Math.sin(t) / Math.sin(Math.PI / 3)) * rise]); }
  } else out.push([-r, h], [r, h]);
  out.push([shape === 'horseshoe' ? r * 0.9 : r, 0]);
  return out;
}

/**
 * Paint an opening on a wall, its foot's middle at s, y: the dark of it a little proud of the wall, a surround behind it
 * when `frame` is a colour, the pen round it. Rectangles go down as MAT.window (the wash draws frame and bars by size).
 */
export function paintOpening(S, w, s, y, o) {
  const { shape = 'rect', colour, frame = null, frameW = 0.14, cls = 'fine', lift = 0.05, door = false, inked = true } = o;
  // look army r1, shape (hand.js): no two openings quite alike; a door keeps its foot on the step
  let { width, height } = o;
  if (width < 4) {
    const p = w.at(s, 0), [dw, dh, dy] = openingJitter(p[0], y, p[2], width, height);
    width += dw; height += dh;
    if (!door) y += dy;
  }
  if (shape === 'rect' && !door) {
    const a = w.at(s - width / 2, y, lift), b = w.at(s + width / 2, y, lift), c = w.at(s + width / 2, y + height, lift), d = w.at(s - width / 2, y + height, lift);
    if (frame) {
      const f = frameW;
      S.quad(w.at(s - width / 2 - f, y - f, lift / 2), w.at(s + width / 2 + f, y - f, lift / 2), w.at(s + width / 2 + f, y + height + f, lift / 2), w.at(s - width / 2 - f, y + height + f, lift / 2), w.out, frame, w.sh);
    }
    S.quad(a, b, c, d, w.out, colour, w.sh, MAT.window, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    if (inked) S.loop([a, b, c, d], cls);
    return;
  }
  if (!inked) {   // a far house: the arch as five corners, three triangles
    const five = (h, vh, l) => { const spring = shape === 'rect' ? vh : Math.max(vh * 0.45, vh - h * 0.62); return [[-h, 0], [h, 0], [h, spring], [0, vh], [-h, spring]].map(([u, v]) => w.at(s + u, y + v, l)); };
    if (frame) S.fan(five(width / 2 + frameW, height + frameW, lift / 2), w.out, frame, w.sh);
    if (shape === 'rect') S.quad(w.at(s - width / 2, y, lift), w.at(s + width / 2, y, lift), w.at(s + width / 2, y + height, lift), w.at(s - width / 2, y + height, lift), w.out, colour, 1, MAT.opening);
    else S.fan(five(width / 2, height, lift), w.out, colour, 1, MAT.opening);
    return;
  }
  const ring = openingShape(shape, width, height).map(([u, v]) => w.at(s + u, y + v, lift));
  if (frame) {
    const k = (width + 2 * frameW) / width, kh = (height + frameW) / height;
    const outer = openingShape(shape, width * k, height * kh).map(([u, v]) => w.at(s + u, y + v, lift / 2));
    S.fan([w.at(s, y, lift / 2), ...outer], w.out, frame, w.sh);
    if (o.stripe) for (let i = 1; i + 2 < ring.length; i += 2) S.quad(ring[i], ring[i + 1], outer[i + 1], outer[i], w.out, o.stripe, w.sh);   // the arch in stones of two colours by turns (Cordoba)
    if (inked) S.loop(outer, 'fine', false);
  }
  S.fan([w.at(s, y, lift), ...ring], w.out, colour, 1, MAT.opening);
  if (inked) S.loop(ring, cls, false);
}
