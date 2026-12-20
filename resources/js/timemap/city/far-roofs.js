import * as THREE from 'three';
import { PLASTER, ROOF } from './palette.js';
import { MAT } from './wash-material.js';

// The town beyond the plan: roofs that carry on to the horizon, as in the look target, where the traced
// district would otherwise end in bare ground. Not a plan and not history: plain low blocks under hipped
// roofs, sown by a hash on a loose grid round the district, thinner the further out, each standing on the
// real ground. They are cheap (14 triangles a block, no ink lines, no windows) and lie in the haze; the wash pens
// their outlines from per-face coordinates (MAT.outline), so they read drawn as the target's far town, at no cost.

/** Blocks are sown this far beyond the district's hull, in metres. */
export const FAR_REACH = 1200;
const CELL = 30;

const hash = (x, y, k = 0) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Convex hull of points [x, z] (monotone chain), counter-clockwise. */
export function convexHull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [], upper = [];
  for (const q of p) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
  for (const q of p.reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

/** Distance from a point to a convex hull: negative inside. */
export function hullDistance(hull, x, z) {
  let inside = true, best = Infinity;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    if (dx * (z - a[1]) - dz * (x - a[0]) < 0) inside = false;
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz));
  }
  return inside ? -best : best;
}

/**
 * @param {number[][]} centres the plan's houses, local metres [x, z]
 * @param {(x: number, z: number) => number|null} groundY height of the ground at a local point relative to the
 *   scene's base, or null where it is not known (no block is sown there)
 * @param {{reach?: number, keepOut?: (x: number, z: number) => boolean}} [opts]
 * @returns {Array<{positions:Float32Array, normals:Float32Array, colors:Float32Array, heights:Float32Array,
 *   shades:Float32Array, mats:Float32Array, ruvs:Float32Array, triangles:number, cx:number, cz:number}>} one per block,
 *   in the shape street-scene.js packs
 */
export function buildFarRoofs(centres, groundY, opts = {}) {
  if (centres.length < 3) return [];
  const reach = opts.reach ?? FAR_REACH;
  const hull = convexHull(centres);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of hull) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const plaster = PLASTER.map((c) => new THREE.Color(c)), roofs = ROOF.map((c) => new THREE.Color(c));
  const out = [];
  for (let gx = Math.floor((x0 - reach) / CELL); gx <= Math.ceil((x1 + reach) / CELL); gx++) {
    for (let gz = Math.floor((z0 - reach) / CELL); gz <= Math.ceil((z1 + reach) / CELL); gz++) {
      const cx = (gx + 0.2 + 0.6 * hash(gx, gz, 1)) * CELL, cz = (gz + 0.2 + 0.6 * hash(gx, gz, 2)) * CELL;
      const d = hullDistance(hull, cx, cz);
      if (d < 14 || d > reach) continue;
      if (hash(gx, gz, 3) > 0.86 - 0.5 * (d / reach)) continue;           // thinner further out (step 6: a close carpet near the town)
      if (opts.keepOut?.(cx, cz)) continue;
      const g = groundY(cx, cz);
      if (g === null || !Number.isFinite(g)) continue;
      // one street direction per 180 m, so neighbours line up as blocks of a town do
      const a = hash(Math.floor(cx / 180), Math.floor(cz / 180), 4) * Math.PI;
      const ux = Math.cos(a), uz = Math.sin(a);
      const w = 11 + 13 * hash(gx, gz, 5), dp = 9 + 8 * hash(gx, gz, 6);
      const h = 3.2 * (1 + Math.floor(hash(gx, gz, 7) * 2.4)), rise = 2.4 + 1.2 * hash(gx, gz, 8);   // step 6: lower walls, more roof
      const wall = plaster[Math.floor(hash(gx, gz, 9) * plaster.length)];
      const roof = roofs[Math.floor(hash(gx, gz, 10) * roofs.length)].clone().multiplyScalar(0.94 + 0.1 * hash(gx, gz, 11));
      const P = (u, v, y) => [cx + ux * u - uz * v, g + y, cz + uz * u + ux * v];
      const pos = [], nor = [], col = [], hgt = [], mts = [], uvs = [];
      // uv: per corner, for the wash's pen (step 7): MAT.outline faces are 0..1 squares inked round their four sides,
      // MAT.outlineTri faces carry two barycentrics and are inked round their three
      const tri = (p, q, r, c, mat, uv = [[0, 0], [0, 0], [0, 0]]) => {
        const e1 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], e2 = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        // outward: away from the block's axis, or up
        const mx = (p[0] + q[0] + r[0]) / 3 - cx, mz = (p[2] + q[2] + r[2]) / 3 - cz;
        if (n[0] * mx + n[2] * mz + n[1] * 4 < 0) { [q, r] = [r, q]; uv = [uv[0], uv[2], uv[1]]; n = n.map((v) => -v); }
        const l = Math.hypot(...n) || 1;
        [p, q, r].forEach((t, k) => { pos.push(...t); nor.push(n[0] / l, n[1] / l, n[2] / l); col.push(c.r, c.g, c.b); hgt.push(Math.max(0, t[1] - g)); mts.push(mat); uvs.push(...uv[k]); });
      };
      const hw = w / 2, hd = dp / 2, e = 0.4;
      const c4 = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
      for (let i = 0; i < 4; i++) {
        const [p, q] = [c4[i], c4[(i + 1) % 4]];
        tri(P(p[0], p[1], -1.5), P(q[0], q[1], -1.5), P(q[0], q[1], h), wall, MAT.outline, [[0, 0], [1, 0], [1, 1]]);
        tri(P(p[0], p[1], -1.5), P(q[0], q[1], h), P(p[0], p[1], h), wall, MAT.outline, [[0, 0], [1, 1], [0, 1]]);
      }
      const r0 = P(-hw + hd, 0, h + rise), r1 = P(hw - hd, 0, h + rise);
      const E = [P(-hw - e, -hd - e, h - 0.1), P(hw + e, -hd - e, h - 0.1), P(hw + e, hd + e, h - 0.1), P(-hw - e, hd + e, h - 0.1)];
      const dim = roof.clone().multiplyScalar(0.95);
      const Q = [[0, 0], [1, 0], [1, 1]], Q2 = [[0, 0], [1, 1], [0, 1]], T = [[1, 0], [0, 1], [0, 0]];
      tri(E[0], E[1], r1, roof, MAT.outline, Q); tri(E[0], r1, r0, roof, MAT.outline, Q2);
      tri(E[2], E[3], r0, dim, MAT.outline, Q); tri(E[2], r0, r1, dim, MAT.outline, Q2);
      tri(E[1], E[2], r1, dim, MAT.outlineTri, T);
      tri(E[3], E[0], r0, roof, MAT.outlineTri, T);
      const n = pos.length / 3;
      out.push({
        positions: new Float32Array(pos), normals: new Float32Array(nor), colors: new Float32Array(col), heights: new Float32Array(hgt),
        shades: new Float32Array(n), mats: new Float32Array(mts), ruvs: new Float32Array(uvs), triangles: n / 3, cx, cz,
      });
    }
  }
  return out;
}
