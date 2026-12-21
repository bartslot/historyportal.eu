import * as THREE from 'three';
import { PLASTER, ROOF, SHADOW_TINT } from './palette.js';
import { MAT } from './wash-material.js';

// The town beyond the plan: roofs that carry on to the horizon, as in the look target, where the traced
// district would otherwise end in bare ground. Not a plan and not history: plain low blocks under hipped
// roofs, sown by a hash on a loose grid round the district, thinner the further out, each standing on the
// real ground. They are cheap (14 triangles a block, no ink lines, no windows) and lie in the haze; the wash pens
// their outlines from per-face coordinates (MAT.outline), so they read drawn as the target's far town, at no cost.

/** Blocks are sown this far beyond the district's hull, in metres. */
export const FAR_REACH = 1200;
const CELL = 30;
/** The walls go this far into the ground at each corner. Little: from high up the town is drawn over the land, and what is under it shows. */
const FOOT = 0.25;
/** The painted shadows' sun, as the plan's (plan.json sun): from the north-west, 50 degrees up. */
const SHADOW_RUN = Math.SQRT1_2 / Math.tan((50 * Math.PI) / 180);
const SHADOW_LIFT = 0.12;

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

/** Smooth value noise over the plane, 0..1, for the neighbourhoods. */
const vnoise = (x, z, k) => {
  const ix = Math.floor(x), iz = Math.floor(z);
  let fx = x - ix, fz = z - iz;
  fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iz, k), b = hash(ix + 1, iz, k), c = hash(ix, iz + 1, k), d = hash(ix + 1, iz + 1, k);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
};

/** Districts of the town beyond the plan are squares this many metres across, each with its own street grid. */
const DISTRICT = 160;

/**
 * Step 10: the houses beyond the plan stand in rows along streets, in neighbourhoods. Each district square has its
 * own street direction and a grid of lanes (a lane every 30-40 m one way, a cross lane every 50-80 m the other); the
 * houses stand shoulder to shoulder along both sides of every lane, back to back between two lanes. Whole stretches
 * of the grid are left to the country by a slow noise, the more the further out, so the town breaks up into quarters
 * and hamlets along its roads instead of a confetti of loose boxes (Mac step 9). Nothing is sown where opts.keepOut
 * answers true at any corner of a house or its middle (the river and its banks).
 * @param {number[][]} centres the plan's houses, local metres [x, z]
 * @param {(x: number, z: number) => number|null} groundY height of the ground at a local point relative to the
 *   scene's base, or null where it is not known (no block is sown there)
 * @param {{reach?: number, keepOut?: (x: number, z: number) => boolean, field?: ReturnType<import('./plan-field.js').planField>}} [opts]
 *   field: the plan's distance field (plan-field.js); without it the distance to the hull of `centres`
 * @returns {Array<{positions:Float32Array, normals:Float32Array, colors:Float32Array, heights:Float32Array,
 *   shades:Float32Array, mats:Float32Array, ruvs:Float32Array, triangles:number, cx:number, cz:number, d:number}>} one per block
 *   (d: its distance from the plan),
 *   in the shape street-scene.js packs
 */
export function buildFarRoofs(centres, groundY, opts = {}) {
  if (centres.length < 3) return [];
  const reach = opts.reach ?? FAR_REACH;
  const hull = convexHull(centres);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of hull) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const plaster = PLASTER.map((c) => new THREE.Color(c)), roofs = ROOF.map((c) => new THREE.Color(c));
  // step 11: the distance to the plan itself (plan-field.js) where it is known, so the town starts right at the plan's
  // ragged edge; the hull's distance left an empty ring wherever the plan is concave (Mac step 10)
  const field = opts.field ?? null;
  const distTo = field ? (x, z) => field.at(x, z) : (x, z) => hullDistance(hull, x, z);
  let mx = 0, mz = 0;
  for (const [x, z] of hull) { mx += x / hull.length; mz += z / hull.length; }
  const out = [];
  const H = DISTRICT / 2;
  for (let gx = Math.floor((x0 - reach) / DISTRICT); gx <= Math.ceil((x1 + reach) / DISTRICT); gx++) {
    for (let gz = Math.floor((z0 - reach) / DISTRICT); gz <= Math.ceil((z1 + reach) / DISTRICT); gz++) {
      const dcx = (gx + 0.5) * DISTRICT, dcz = (gz + 0.5) * DISTRICT;
      const dd = field ? distTo(dcx, dcz) - H * 1.42 : hullDistance(hull, dcx, dcz);
      if (dd < -H * 1.5 || dd > reach + H * 1.5) continue;
      // the district's streets: a direction, a lane spacing across it and a cross-lane spacing along it
      // step 11: by the plan the lanes run out from the town (its roads leaving it), further off any way
      // (a loose bias only: lanes all strictly radial put their cross lanes on rings round the town)
      const radial = Math.atan2(dcz - mz, dcx - mx) + (hash(gx, gz, 18) - 0.5) * 1.3;
      const a = dd < 200 ? radial : hash(gx, gz, 4) * Math.PI;
      const ux = Math.cos(a), uz = Math.sin(a);
      const spV = 30 + 10 * hash(gx, gz, 12), spU = 50 + 30 * hash(gx, gz, 13);
      const offV = hash(gx, gz, 14) * spV, offU = hash(gx, gz, 15) * spU;
      const R = H * 1.42;
      for (let lane = Math.floor((-R - offV) / spV); lane * spV + offV <= R; lane++) {
        const vLane = lane * spV + offV;
        for (const side of [-1, 1]) {
          let u = -R;
          let k = 0;
          while (u < R) {
            k++;
            const seed = gx * 7919 + gz * 104729 + lane * 31 + side * 17;
            const w = 8 + 6 * hash(seed, k, 5), dp = 9 + 4 * hash(seed, k, 6);
            const uc = u + w / 2;
            u += w + (hash(seed, k, 16) < 0.25 ? 0.8 + 2.5 * hash(seed, k, 17) : 0.15);
            // a cross lane: leave it open
            const cu = ((uc - offU) % spU + spU) % spU;
            if (cu < 3.5 + w / 2 || cu > spU - 3.5 - w / 2) continue;
            const vc = vLane + side * (2.6 + dp / 2);
            const cx = dcx + ux * uc - uz * vc, cz = dcz + uz * uc + ux * vc;
            // the footprint inside the district square (the seams between two districts read as their streets)
            const hw0 = w / 2, hd0 = dp / 2;
            const corners = [[-hw0, -hd0], [hw0, -hd0], [hw0, hd0], [-hw0, hd0]].map(([p, q]) => [cx + ux * p - uz * q, cz + uz * p + ux * q]);
            if (corners.some(([px, pz]) => Math.abs(px - dcx) > H - 2 || Math.abs(pz - dcz) > H - 2)) continue;
            const d = distTo(cx, cz);
            // step 11: from a few metres off the plan's edge; in a pocket inside the plan's hull only where it is wide
            // (a quarter of its own, not a crude box beside the plan's detailed houses)
            const clear = field ? 3 + Math.max(w, dp) / 2 : 14;
            if (d < clear || d > reach) continue;
            // (the plan-field leaves the bare yards out, so the town may run on into the wide yards along the plan's edge,
            // never into those in its middle)
            if (field) { const hd = hullDistance(hull, cx, cz); if (hd < 0 && (d < 26 || hd < -160)) continue; }
            // the neighbourhoods: a slow noise, cut higher the further out (a close town by the plan, hamlets far off);
            // step 11: the first 180 m or so nearly whole, so the plan's streets run on into a town
            const f = d / reach;
            const nb = 0.7 * vnoise(cx / 260, cz / 260, 21) + 0.3 * vnoise(cx / 90, cz / 90, 22);
            const cut = 0.38 + 0.42 * f;
            if (nb < (f < 0.15 ? cut * (f / 0.15) ** 2 : cut)) continue;
            if (hash(seed, k, 3) < 0.06 + 0.25 * f) continue;           // the odd gap in a row
            if (opts.keepOut && (opts.keepOut(cx, cz) || corners.some(([px, pz]) => opts.keepOut(px, pz)))) continue;
            const g = groundY(cx, cz);
            if (g === null || !Number.isFinite(g)) continue;
            const blk = farBlock(cx, cz, g, ux, uz, w, dp, hash(seed, k, 7), hash(seed, k, 8), hash(seed, k, 9), hash(seed, k, 10), hash(seed, k, 11), plaster, roofs, groundY);
            blk.d = d;
            out.push(blk);
          }
        }
      }
    }
  }
  return out;
}

/** The blocks' shadows on the ground, one see-through mesh; a child of the blocks' mesh, so it shows only with them. */
export function createFarShadows(blocks, uRise) {
  const pos = blocks.flatMap((b) => b.shadow);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const material = new THREE.MeshBasicMaterial({ color: SHADOW_TINT, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'far-shadows';
  mesh.frustumCulled = false;
  mesh.onBeforeRender = () => { material.opacity = 0.34 * uRise.value; };
  return mesh;
}

/** One block: plain walls under a hipped roof, 14 triangles, its faces inked by the wash (MAT.outline). Every corner stands on its own ground. */
function farBlock(cx, cz, g, ux, uz, w, dp, rh, rr, rw, rc, rs, plaster, roofs, groundY) {
  const h = 3.2 * (1 + Math.floor(rh * 2.4)), rise = 2.4 + 1.2 * rr;   // step 6: lower walls, more roof
  const wall = plaster[Math.floor(rw * plaster.length)];
  const roof = roofs[Math.floor(rc * roofs.length)].clone().multiplyScalar(0.94 + 0.1 * rs);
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
  const land = (x, z) => groundY(x, z) ?? g;
  const foot = c4.map(([u, v]) => land(cx + ux * u - uz * v, cz + uz * u + ux * v) - g - FOOT);
  // the shadow: the footprint swept away from the sun by the height of the eaves
  const run = (h + rise / 2) * SHADOW_RUN;
  const cast = convexHull(c4.map(([u, v]) => { const t = P(u, v, 0); return [t[0], t[2]]; }).flatMap(([x, z]) => [[x, z], [x + run, z + run]]))
    .map(([x, z]) => [x, land(x, z) + SHADOW_LIFT, z]);
  const shadow = cast.slice(2).flatMap((p, i) => [...cast[0], ...cast[i + 1], ...p]);
  for (let i = 0; i < 4; i++) {
    const [p, q] = [c4[i], c4[(i + 1) % 4]], [fp, fq] = [foot[i], foot[(i + 1) % 4]];
    tri(P(p[0], p[1], fp), P(q[0], q[1], fq), P(q[0], q[1], h), wall, MAT.outline, [[0, 0], [1, 0], [1, 1]]);
    tri(P(p[0], p[1], fp), P(q[0], q[1], h), P(p[0], p[1], h), wall, MAT.outline, [[0, 0], [1, 1], [0, 1]]);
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
  return {
    positions: new Float32Array(pos), normals: new Float32Array(nor), colors: new Float32Array(col), heights: new Float32Array(hgt),
    shades: new Float32Array(n), mats: new Float32Array(mts), ruvs: new Float32Array(uvs), triangles: n / 3, cx, cz, shadow,
  };
}
