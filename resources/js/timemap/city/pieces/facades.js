import { soup, place } from './geometry.js';
import { MAT } from '../wash-material.js';

// Facade pieces of the Roman kit (plan 2.2). Everything of timber or dressed stone on a wall is made of
// one piece, `box`: a unit cube scaled, turned and coloured per placement. From it:
//   shutter.leaf       a board leaf 0.36 x 1.15 x 0.04 m on a hinge angle (not louvres)
//   window.sill        a stone sill under a recessed window
//   balcony.maenianum  deck, joist ends, posts, top and bottom rails, an X brace per panel, two brackets
// Placement works in wall space: s metres along the wall, y up, o metres out of it. A wall hands over
// `at(s, y, o)` and its unit vectors `dir` (along) and `out`.

/** box: a unit cube round the origin, 12 triangles. Its top is a little lighter and its underside darker. */
export function boxGeometry() {
  const s = soup(MAT.timber);
  const h = 0.5;
  const faces = [
    [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h], [0, 0, 1], 1.0],
    [[-h, -h, -h], [h, -h, -h], [h, h, -h], [-h, h, -h], [0, 0, -1], 1.0],
    [[h, -h, -h], [h, -h, h], [h, h, h], [h, h, -h], [1, 0, 0], 1.0],
    [[-h, -h, -h], [-h, -h, h], [-h, h, h], [-h, h, -h], [-1, 0, 0], 1.0],
    [[-h, h, -h], [h, h, -h], [h, h, h], [-h, h, h], [0, 1, 0], 1.04],
    [[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h], [0, -1, 0], 0.78],
  ];
  for (const [a, b, c, d, n, grey] of faces) s.quad(a, b, c, d, n, grey);
  return s.finish();
}

const UP = [0, 1, 0];
const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** A box lying in wall space: centre (s, y, o), size along the wall, up, and out of it. */
export function wallBox(out, w, s, y, o, ls, ly, lo, colour) {
  place(out, w.at(s, y, o), scale(w.dir, ls), scale(UP, ly), scale(w.out, lo), colour);
}

/** A beam between two wall-space points [s, y, o], `t` thick both ways. */
export function wallBeam(out, w, p, q, t, colour) {
  const a = w.at(p[0], p[1], p[2]), b = w.at(q[0], q[1], q[2]);
  const x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(...x);
  if (len < 1e-6) return;
  let z = cross(x, Math.abs(x[1]) / len > 0.99 ? w.out : UP);
  const lz = Math.hypot(...z) || 1;
  z = scale(z, t / lz);
  let y = cross(z, x);
  const ly = Math.hypot(...y) || 1;
  y = scale(y, t / ly);
  place(out, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], x, y, z, colour);
}

export const SHUTTER = { w: 0.36, h: 1.15, t: 0.04 };
/** Hinge angles a shutter leaf can stand at, degrees from shut. Step 7: no leaf stands square out of the wall (90): seen
 * along a street those were broad brown boards in a row over the eaves, with slivers of wall between (Mac review, bug 8). */
export const SHUTTER_ANGLES = [0, 20, 150, 168];

/**
 * shutter.leaf on the jamb of a window. side: -1 the left jamb, +1 the right. Returns the two batten
 * lines and the board joints as ink segments [a, b].
 * @param {number} mid middle of the window along the wall @param {number} yb its sill height
 * @param {number} half half its width @param {number} angle degrees from shut
 */
export function placeShutter(out, w, mid, yb, half, side, angle, colour) {
  const th = (angle * Math.PI) / 180;
  const ds = -side * Math.cos(th), dout = Math.sin(th);          // the leaf's direction away from its hinge
  const hinge = [mid + side * half, 0.03];
  const cs = hinge[0] + ds * SHUTTER.w / 2, co = hinge[1] + dout * SHUTTER.w / 2;
  const x = [w.dir[0] * ds + w.out[0] * dout, 0, w.dir[2] * ds + w.out[2] * dout];
  let z = cross(x, UP);
  if (z[0] * w.out[0] + z[2] * w.out[2] < 0) z = scale(z, -1);   // the face that looks at the street
  place(out, w.at(cs, yb + SHUTTER.h / 2, co), scale(x, SHUTTER.w), scale(UP, SHUTTER.h), scale(z, SHUTTER.t), colour);
  const lines = [];
  for (const f of [0.22, 0.78]) {
    const y = yb + SHUTTER.h * f;
    const p = (k) => {
      const q = w.at(hinge[0] + ds * SHUTTER.w * k, y, hinge[1] + dout * SHUTTER.w * k);
      return [q[0] + z[0] * 0.03, q[1], q[2] + z[2] * 0.03];
    };
    lines.push([p(0.08), p(0.92)]);
  }
  // step 8: the board joints down the leaf, as the target's plank shutters are drawn (round 2: three, four boards)
  const q = (y, k) => { const t = w.at(hinge[0] + ds * SHUTTER.w * k, y, hinge[1] + dout * SHUTTER.w * k); return [t[0] + z[0] * 0.03, t[1], t[2] + z[2] * 0.03]; };
  for (const k of [0.27, 0.52, 0.76]) lines.push([q(yb + 0.04, k), q(yb + SHUTTER.h - 0.04, k)]);
  return lines;
}

/**
 * balcony.maenianum: a timber balcony between s0 and s1, its deck top at yb + 0.14, `depth` out of the
 * wall, a rail `rail` high. About 22-28 boxes. Returns ink segments for the X braces.
 */
export function placeBalcony(out, w, s0, s1, yb, depth, rail, timber, dark) {
  const T = 0.14, top = yb + T, bw = s1 - s0, mid = (s0 + s1) / 2;
  const lines = [];
  // step 12: a big balcony (the hero's, 5 m) is built of real timber: posts every 1.2 m or so, rails and braces of a
  // width that holds at the hero's distance (thin, its X braces under their pen lines read as wire, Mac step 10), a
  // bracket under every post seated on a wall plate (the bracket's foot hung loose over the shop below)
  const big = bw > 3.6;
  const postW = big ? 0.13 : 0.08, railT = big ? 0.12 : 0.08, braceT = big ? 0.085 : 0.05;
  wallBox(out, w, mid, yb + T / 2 + 0.02, depth / 2, bw, 0.1, depth, timber);                        // deck
  const joists = big ? Math.max(5, Math.round(bw / 0.9) + 1) : bw > 2.8 ? 4 : 3;
  for (let i = 0; i < joists; i++) wallBox(out, w, s0 + 0.12 + ((bw - 0.24) * i) / (joists - 1), yb - 0.05, (depth + 0.12) / 2, 0.12, 0.14, depth + 0.12, dark);
  if (big) wallBox(out, w, mid, yb - 0.02, depth + 0.02, bw + 0.1, 0.2, 0.1, dark);                      // the fascia over the joist ends
  const front = depth - 0.05;
  const nP = big ? Math.max(3, Math.round(bw / 1.25)) : 0;
  const posts = big ? Array.from({ length: nP + 1 }, (_, i) => s0 + 0.06 + ((bw - 0.12) * i) / nP) : bw > 2.6 ? [s0 + 0.05, mid, s1 - 0.05] : [s0 + 0.05, s1 - 0.05];
  for (const s of posts) wallBox(out, w, s, top + rail / 2 + (big ? 0.06 : 0), front, postW, rail + (big ? 0.12 : 0), postW, timber);
  for (const s of [s0 + 0.05, s1 - 0.05]) wallBox(out, w, s, top + rail / 2, 0.05, postW, rail, postW, dark);
  for (const [y, t] of [[top + rail, railT], [top + 0.12, big ? 0.09 : 0.06]]) {
    wallBox(out, w, mid, y, front, bw, t, big ? 0.11 : 0.08, timber);                                  // front rails
    for (const s of [s0 + 0.05, s1 - 0.05]) wallBox(out, w, s, y, depth / 2, 0.07, t, depth, dark);   // side rails
  }
  const lo = top + 0.15, hi = top + rail - 0.04;
  for (let i = 0; i < posts.length - 1; i++) {                                                         // X per front panel
    const [a, b] = [posts[i] + postW / 2, posts[i + 1] - postW / 2];
    wallBeam(out, w, [a, lo, front], [b, hi, front], braceT, timber);
    wallBeam(out, w, [a, hi, front], [b, lo, front], braceT, timber);
    if (!big) lines.push([w.at(a, lo, front + 0.04), w.at(b, hi, front + 0.04)], [w.at(a, hi, front + 0.04), w.at(b, lo, front + 0.04)]);
  }
  for (const s of [s0 + 0.05, s1 - 0.05]) {                                                            // X on the ends
    wallBeam(out, w, [s, lo, 0.08], [s, hi, front - 0.04], braceT, dark);
    wallBeam(out, w, [s, hi, 0.08], [s, lo, front - 0.04], braceT, dark);
  }
  if (big) {
    // a bracket under each post but the middle ones of a long run, its foot in a wall plate, its head under a joist
    const under = posts.filter((_, i) => i === 0 || i === posts.length - 1 || i % 2 === 0);
    for (const s of under) {
      const sw = Math.min(Math.max(s, s0 + 0.25), s1 - 0.25);
      wallBox(out, w, sw, yb - 0.55, 0.05, 0.16, 0.95, 0.1, dark);                                   // wall plate
      wallBeam(out, w, [sw, yb - 0.92, 0.1], [sw, yb - 0.1, depth * 0.78], 0.11, dark);              // bracket
      wallBeam(out, w, [sw, yb - 0.13, 0.08], [sw, yb - 0.13, depth * 0.85], 0.1, dark);             // its joist above
    }
  } else for (const s of [s0 + 0.3, s1 - 0.3]) wallBeam(out, w, [s, yb - 0.8, 0.04], [s, yb - 0.1, depth * 0.82], 0.1, dark);   // brackets
  return lines;
}
