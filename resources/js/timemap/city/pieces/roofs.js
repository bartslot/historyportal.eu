import { soup, place } from './geometry.js';
import { MAT, TILE_W, TILE_ROUND, RUV_Q } from '../wash-material.js';

// Roof pieces of the Roman kit (plan 2.1). Rome's roof is tegula and imbrex: flat pans with half-round
// covers over the joints. The pans and the courses are drawn by the wash's roof field; these are the
// parts that stand out of the roof plane and give it its outline:
//   roof.eave.unit  the lower end of one column of tiles, TILE_W wide, repeated along every exposed eave
//   roof.imbrex     a half-round run of covers along a ridge, a hip or a gable verge (stretched; the wash
//                   draws the joint between one cover and the next every half metre)
//   roof.antefix    a palmette plaque standing on a cover end (domus eaves over the street)
// Frames. Eave unit: x along the eave, y out of the roof plane, z down the slope and out over the street,
// origin on the eave edge under the middle of a cover. Imbrex: z along the run (0..1, scaled to its
// length), x and y scaled to its radius, flat side down. Antefix: x along the eave, y up, z outwards.

export const COVER_R = 0.15;      // radius of the covers along a hip or a verge (12-21: near a roof tile's own width, as the target's; 0.09 read as a strip)
export const RIDGE_R = 0.17;

const arc = (r, n) => Array.from({ length: n + 1 }, (_, i) => {
  const a = Math.PI * (1 - i / n);
  return [Math.cos(a) * r, Math.sin(a) * r];
});

/** roof.eave.unit: the open lower end of a column of the relief's barrel tiles (wash-material.js), 14 triangles. */
export function eaveUnitGeometry() {
  const s = soup(MAT.tileEnd);   // look2/roofs: drawn by roof-look.js, its open end (ruv.y = 1) a dark hollow
  // 12-21: as wide and as round as the tiles of the field above it, its crown a hair under the roof plane, so the last
  // course runs on over the eave and its edge is a row of arches (it was a thin cover end lying on top of the field)
  const drop = TILE_ROUND + 0.004, z0 = -0.1, z1 = 0.08;
  const pts = arc(1, 3).map(([x, y]) => [x * TILE_W * 0.47, y * TILE_ROUND - drop]);
  for (let i = 0; i < 3; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const out = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + drop, 0];
    s.quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], out, 1.0);
  }
  // step 13: the open end is a dark hollow under a light rim, as the target draws the mouths of the covers along an eave (it
  // was a flat lid as light as the tile): a fan from the middle of its foot, darkest there; the light rim is the crown above
  // it (seen from over the roofs, the end is a strip a few pixels high: lighter at its rim, it read as tile) (round 4: three facets, as the mouth is a few pixels wide; 11 triangles, was 14)
  const foot = [0, -drop + 0.012, z1];
  for (let i = 0; i < 3; i++) s.tri(foot, [pts[i][0], pts[i][1], z1], [pts[i + 1][0], pts[i + 1][1], z1], [0, 0, 1], [0.12, i === 0 ? 0.3 : 0.38, i === 2 ? 0.3 : 0.38], [[0, RUV_Q], [0, RUV_Q], [0, RUV_Q]]);
  // the pans between two columns, slanted back under the roof's edge, so no wall and none of the eave's pen line shows through between the arches
  const h = TILE_W / 2;
  s.quad([-h, -drop, z1 + 0.01], [h, -drop, z1 + 0.01], [h, -0.004, -0.06], [-h, -0.004, -0.06], [0, 1, 1], 0.92);
  return s.finish();
}

/** roof.imbrex: a unit half-round run with closed ends, 14 triangles. */
export function imbrexGeometry() {
  const s = soup(MAT.cover);
  const pts = arc(1, 4);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const out = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0];
    const u0 = (i / 2 - 1) * RUV_Q, u1 = ((i + 1) / 2 - 1) * RUV_Q;   // round it, -1..1 (times its radius: the pen finds its two edges)
    s.quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], 1], [a[0], a[1], 1], out, 1.0, [[u0, 0], [u1, 0], [u1, RUV_Q], [u0, RUV_Q]]);
  }
  for (const [z, dir] of [[0, -1], [1, 1]]) {
    for (let i = 1; i < 4; i++) s.tri([pts[0][0], pts[0][1], z], [pts[i][0], pts[i][1], z], [pts[i + 1][0], pts[i + 1][1], z], [0, 0, dir], 0.9);   // step 10: 0.9 (0.74: a corner read segmented)
  }
  return s.finish();
}

/** roof.antefix: a palmette outline 0.22 x 0.30 m, 0.05 thick, 20 triangles. */
export function antefixGeometry() {
  const s = soup(MAT.plaster);
  const o = [[-0.07, 0], [-0.11, 0.13], [-0.08, 0.23], [0, 0.3], [0.08, 0.23], [0.11, 0.13], [0.07, 0]];
  const zf = 0.06, zb = 0.01;
  for (let i = 0; i < o.length - 1; i++) {
    s.tri([0, 0, zf], [o[i][0], o[i][1], zf], [o[i + 1][0], o[i + 1][1], zf], [0, 0, 1], 1.0);
    const out = [(o[i][0] + o[i + 1][0]) / 2, (o[i][1] + o[i + 1][1]) / 2 - 0.12, 0];
    s.quad([o[i][0], o[i][1], zb], [o[i + 1][0], o[i + 1][1], zb], [o[i + 1][0], o[i + 1][1], zf], [o[i][0], o[i][1], zf], out, 0.85);
  }
  // back, so it is not hollow from the roof side
  s.tri([o[0][0], 0, zb], [o[3][0], o[3][1], zb], [o[6][0], 0, zb], [0, 0, -1], 0.8);
  s.tri([o[1][0], o[1][1], zb], [o[3][0], o[3][1], zb], [o[5][0], o[5][1], zb], [0, 0, -1], 0.8);
  return s.finish();
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/**
 * The roof-local frame of a slope from its eave a-b and any point `inner` further up it: e along the
 * eave, f up the slope, n out of the roof, and uv(p) = [metres along the eave from its middle, metres up].
 * The roof field's tiles are centred on the middle of the eave, and so are the eave units.
 */
export function slopeFrame(a, b, inner) {
  const d = sub(b, a), len = Math.hypot(...d) || 1;
  const e = [d[0] / len, d[1] / len, d[2] / len];
  const g = sub(inner, a), along = dot(g, e);
  const f = unit([g[0] - e[0] * along, g[1] - e[1] * along, g[2] - e[2] * along]);
  let n = cross(e, f);
  if (n[1] < 0) n = n.map((v) => -v);
  return { e, f, n, len, uv: (p) => { const q = sub(p, a); return [dot(q, e) - len / 2, dot(q, f)]; } };
}

/** How many eave units fit on an eave of this length, centred, the ends kept clear of the corners. */
export const eaveUnitCount = (len) => (len < 0.5 ? 0 : 2 * Math.floor((len / 2 - 0.16) / TILE_W) + 1);

/**
 * Eave units along the eave a-b of a slope, under the roof field's tile rows.
 * @param {number[]} out records (geometry.js)
 * @param {{r,g,b}} colour
 * @param {number[]|null} [antefixes] records for a plaque on every unit, if given
 * @returns {number} units placed
 */
export function placeEaveUnits(out, a, b, inner, colour, antefixes = null, antefixColour = colour) {
  const fr = slopeFrame(a, b, inner);
  const count = eaveUnitCount(fr.len);
  const z = fr.f.map((v) => -v), y = fr.n, x = cross(y, z);
  const up = [0, 1, 0], ax = unit([fr.e[0], 0, fr.e[2]]);
  let az = cross(ax, up);
  if (dot(az, z) < 0) az = az.map((v) => -v);
  for (let k = -(count - 1) / 2; k <= (count - 1) / 2; k++) {
    const s = fr.len / 2 + k * TILE_W;
    const o = [a[0] + fr.e[0] * s, a[1] + fr.e[1] * s, a[2] + fr.e[2] * s];
    place(out, o, x, y, z, colour);
    if (antefixes) place(antefixes, [o[0] + y[0] * 0.02, o[1] + y[1] * 0.02, o[2] + y[2] * 0.02], cross(up, az), up, az, antefixColour);
  }
  return count;
}

/**
 * One run of cover tiles from a to b (a ridge, a hip, a verge), sitting on the line.
 * @param {number[]} out records
 * @param {number} [r] radius
 */
export function placeImbrexRun(out, a, b, colour, r = COVER_R) {
  const l0 = Math.hypot(...sub(b, a));
  if (l0 < 0.3) return;
  // step 10: the run reaches a little past both its ends, so where a hip meets a ridge or another hip the caps overlap
  // into one closed junction instead of two cut ends side by side (Mac: the court's corner cap looked segmented)
  const ext = (0.8 * r) / l0;
  const d0 = sub(b, a);
  a = [a[0] - d0[0] * ext, a[1] - d0[1] * ext, a[2] - d0[2] * ext];
  b = [b[0] + d0[0] * ext, b[1] + d0[1] * ext, b[2] + d0[2] * ext];
  const z = sub(b, a);
  let x = cross([0, 1, 0], z);
  if (Math.hypot(...x) < 1e-6) x = [1, 0, 0];
  x = unit(x);
  const y = unit(cross(z, x));
  const sink = 0.25 * r;
  place(out, [a[0] - y[0] * sink, a[1] - y[1] * sink, a[2] - y[2] * sink], x.map((v) => v * r), y.map((v) => v * r), z, colour);
}
