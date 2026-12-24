import * as THREE from 'three';
import { PLASTER, ROOF } from './palette.js';
import { MAT } from './wash-material.js';
import { SKIRT, clampFeet } from './house-kit.js';
import { FootprintIndex, rank } from './no-overlap.js';

// The town beyond the plan: roofs that carry on to the horizon, as in the look target, where the traced
// district would otherwise end in bare ground. Not a plan and not history: plain low blocks under hipped
// roofs, sown by a hash on a loose grid round the district, thinner the further out, each standing on the
// real ground. They are cheap (14 triangles a block, no ink lines, no windows) and lie in the haze; the wash pens
// their outlines from per-face coordinates (MAT.outline), so they read drawn as the target's far town, at no cost.
// Look army round 2: the further from the plan, the paler the paint and the fewer the lines: first the walls lose their
// pen, then all of a roof but its eave, and the blocks thin out, so the town ends in a few roof strokes on pale paper and
// not in a dark band under the horizon.
/** What the far town pales into: warm paper. */
const FAR_PAPER = new THREE.Color('#f3e8d3');

const OLD_ROOF = new THREE.Color('#cfa58a'), FRESH_ROOF = new THREE.Color('#d9774f');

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
 * @param {{reach?: number, keepOut?: (x: number, z: number) => boolean, field?: ReturnType<import('./plan-field.js').planField>, lowY?: (x: number, z: number) => number|null, index?: import('./no-overlap.js').FootprintIndex}} [opts]
 *   index: the buildings already standing (no-overlap.js); the blocks are added to it as they are sown
 *   dense: whether the town stands close at a local point (no neighbourhood left out)
 *   lowY: the lowest the drawn ground may be at a local point (coarser tiles), relative to the scene's base
 *   field: the plan's distance field (plan-field.js); without it the distance to the hull of `centres`
 * @returns {Array<{positions:Float32Array, normals:Float32Array, colors:Float32Array, heights:Float32Array,
 *   shades:Float32Array, mats:Float32Array, ruvs:Float32Array, triangles:number, cx:number, cz:number, d:number}>} one per block
 *   (d: its distance from the plan),
 *   in the shape street-scene.js packs
 */
export function buildFarRoofs(centres, groundY, opts = {}) {
  const steps = buildFarRoofsSteps(centres, groundY, opts);
  let r = steps.next();
  while (!r.done) r = steps.next();
  return r.value;
}

/** Step 15: buildFarRoofs in steps, one yield per district square (street-scene.js buildStreetSceneSteps). */
export function* buildFarRoofsSteps(centres, groundY, opts = {}) {
  if (centres.length < 3) return [];
  const reach = opts.reach ?? FAR_REACH;
  const hull = convexHull(centres);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of hull) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const look = opts.far ?? null;   // styles.js far: {roof: 'flat' | 'tile', walls, roofs, dense}
  const plaster = (look?.walls ?? PLASTER).map((c) => new THREE.Color(c)), roofs = (look?.roofs ?? ROOF).map((c) => new THREE.Color(c));
  // step 11: the distance to the plan itself (plan-field.js) where it is known, so the town starts right at the plan's
  // ragged edge; the hull's distance left an empty ring wherever the plan is concave (Mac step 10)
  const field = opts.field ?? null;
  const distTo = field ? (x, z) => field.at(x, z) : (x, z) => hullDistance(hull, x, z);
  let mx = 0, mz = 0;
  for (const [x, z] of hull) { mx += x / hull.length; mz += z / hull.length; }
  const out = [];
  const H = DISTRICT / 2;
  // the footprints already standing (no-overlap.js cityIndex): a block gives way to all of them and to the blocks before it
  const index = opts.index ?? new FootprintIndex();
  const inWay = (it) => rank(it.source) <= rank('far');
  if (opts.quarter) yield* insulaRows(opts.quarter, groundY, { ...opts, index, inWay, plaster, roofs, distTo }, out);
  for (let gx = Math.floor((x0 - reach) / DISTRICT); gx <= Math.ceil((x1 + reach) / DISTRICT); gx++) {
    for (let gz = Math.floor((z0 - reach) / DISTRICT); gz <= Math.ceil((z1 + reach) / DISTRICT); gz++) {
      const dcx = (gx + 0.5) * DISTRICT, dcz = (gz + 0.5) * DISTRICT;
      const dd = field ? distTo(dcx, dcz) - H * 1.42 : hullDistance(hull, dcx, dcz);
      if (dd < -H * 1.5 || dd > reach + H * 1.5) continue;
      yield;
      // the district's streets: a direction, a lane spacing across it and a cross-lane spacing along it
      // step 11: by the plan the lanes run out from the town (its roads leaving it), further off any way
      // (a loose bias only: lanes all strictly radial put their cross lanes on rings round the town)
      const radial = Math.atan2(dcz - mz, dcx - mx) + (hash(gx, gz, 18) - 0.5) * 1.3;
      const a = dd < 200 ? radial : hash(gx, gz, 4) * Math.PI;
      const ux = Math.cos(a), uz = Math.sin(a);
      const spV = 30 + 10 * hash(gx, gz, 12), spU = 50 + 30 * hash(gx, gz, 13);
      const offV = hash(gx, gz, 14) * spV, offU = hash(gx, gz, 15) * spU;
      const R = H * 1.42, bendAt = 6.283 * hash(gx, gz, 26);
      for (let lane = Math.floor((-R - offV) / spV); lane * spV + offV <= R; lane++) {
        const vLane = lane * spV + offV;
        for (const side of [-1, 1]) {
          let u = -R;
          let k = 0;
          while (u < R) {
            k++;
            const seed = gx * 7919 + gz * 104729 + lane * 31 + side * 17;
            // look5/drawn: narrow houses mostly, now and then a broad one; some stand back from the lane
            const hw_ = hash(seed, k, 5), hd_ = hash(seed, k, 6);
            let w = 7 + 5.2 * hw_ + 8 * hw_ ** 5, dp = 7.5 + 5 * hd_ + (hw_ > 0.86 ? 3 : 0);
            const back = hash(seed, k, 24) < 0.3 ? 2.6 * hash(seed, k, 25) : 0;
            const uc = u + w / 2;
            u += w + (hash(seed, k, 16) < 0.25 ? 0.8 + 5 * hash(seed, k, 17) ** 2 : 0.15);
            // a cross lane: leave it open
            const cu = ((uc - offU) % spU + spU) % spU;
            if (cu < 3.5 + w / 2 || cu > spU - 3.5 - w / 2) continue;
            const at = (ww, dq) => {
              // (look5: no lane is a ruled line: it bends some metres to and fro, and its houses turn with it)
              const bend = 5.5 * Math.sin(uc / 34 + bendAt), turn = Math.atan((5.5 / 34) * Math.cos(uc / 34 + bendAt)), c = Math.cos(turn), s = Math.sin(turn);
              const o = side * (2.6 + back + dq / 2), U = uc - s * o, V = vLane + bend + c * o, X = ux * c - uz * s, Z = uz * c + ux * s;
              const x = dcx + ux * U - uz * V, z = dcz + uz * U + ux * V;
              return { w: ww, dp: dq, X, Z, cx: x, cz: z, corners: [[-ww / 2, -dq / 2], [ww / 2, -dq / 2], [ww / 2, dq / 2], [-ww / 2, dq / 2]].map(([p, q]) => [x + X * p - Z * q, z + Z * p + X * q]) };
            };
            let { cx, cz, corners, X, Z } = at(w, dp);
            // the footprint inside the district square (the seams between two districts read as their streets)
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
            const cut = (0.38 + 0.42 * f) * (1 - (look?.dense ?? 0.12) * (1 - 0.55 * Math.min(1, f * 1.6)));   // dense: a great city filled its walls (0 = Rome's loose edge)
            const close = opts.dense?.(cx, cz);   // (plan.json dense: where the crowded city stood, Rome's side to the Tiber: whole rows, few gaps)
            const gone = nb < (f < 0.15 ? cut * (f / 0.15) ** 2 : cut) || hash(seed, k, 3) < 0.07 + 0.95 * f;           // (or the odd gap in a row)
            if (gone && !(close && hash(seed, k, 3) >= 0.08)) continue;
            if (opts.quarter?.inside(cx, cz)) continue;   // (its rows stand already: insulaRows)
            if (opts.keepOut && (opts.keepOut(cx, cz) || corners.some(([px, pz]) => opts.keepOut(px, pz)))) continue;
            // the rule (no-overlap.js): no block in a building already standing (the plan's houses, halls, landmarks, the
            // Colosseum: opts.index) or in a block sown before it (back to back between two close lanes, 13 m deep
            // blocks met). Shallower, then narrower too, its front kept on its lane; else none
            const fit = [at(w, dp), at(w, dp * 0.8), at(w * 0.85, dp * 0.65)].find((v) => !index.overlaps(v.corners, undefined, inWay));
            if (!fit) continue;
            ({ w, dp, cx, cz, corners, X, Z } = fit);
            const g = groundY(cx, cz);
            if (g === null || !Number.isFinite(g)) continue;
            // step 14: the walls down to the lowest ground round the block (they stood on its middle, 1.5 m under it), and
            // as `deep` on to the lowest the map may drape there from coarser tiles (opts.lowY): a kilometre off a view
            // along the street, rows of these stood over the drawn hills in the haze (Bart 12-21: "houses in mid air")
            const ring = corners.flatMap((c, i) => { const n = corners[(i + 1) % 4]; return [c, [(c[0] + n[0]) / 2, (c[1] + n[1]) / 2]]; });
            const lo = Math.min(g, ...ring.map(([px, pz]) => groundY(px, pz)).filter(Number.isFinite));
            const lows = opts.lowY ? [[cx, cz], ...ring].map(([px, pz]) => opts.lowY(px, pz)).filter(Number.isFinite) : [];
            // step 15: within PODIUM_MAX / DEEP_MAX (house-kit.js clampFeet)
            const ft = clampFeet(g - lo, lows.length ? Math.max(0, lo - Math.min(...lows)) : 0, 'far roof');
            const blk = farBlock(cx, cz, g, X, Z, w, dp, hash(seed, k, 7), hash(seed, k, 8), hash(seed, k, 9), hash(seed, k, 10), hash(seed, k, 11), plaster, roofs, ft.podium, ft.deep, look, Math.min(1, d / 700), hash(seed, k, 23), hash(seed, k, 27));
            blk.d = d;
            blk.extra = gone;   // there for opts.dense alone (street-scene.js draws those only near them or from high up)
            index.add('far', `far${out.length}`, corners);
            out.push(blk);
          }
        }
      }
    }
  }
  return out;
}

/**
 * Look6/rome: the crowded streets round the Circus Maximus (plan.json quarter, scripts/city/rome_quarter.py): insulae shoulder to
 * shoulder along both sides of every lane, three to five floors high, each turned with its lane, a corner house where two meet.
 * They stood as loose boxes on bare sand (Mac check 4), where the city was at its fullest.
 * @param {{lanes: number[][][], widths?: number[], inside: (x:number, z:number) => boolean, keepOut?: (x:number, z:number) => boolean}} quarter lanes in local metres
 */
function* insulaRows(quarter, groundY, o, out) {
  const { lanes, widths = [], inside, keepOut } = quarter, half = lanes.map((_, i) => (widths[i] ?? 4.6) / 2);
  const boxes = lanes.map((l) => [Math.min(...l.map((p) => p[0])), Math.min(...l.map((p) => p[1])), Math.max(...l.map((p) => p[0])), Math.max(...l.map((p) => p[1]))]);
  const onLane = (x, z) => lanes.some((l, k) => {
    const b = boxes[k], r = half[k] - 0.1;
    if (x < b[0] - r || z < b[1] - r || x > b[2] + r || z > b[3] + r) return false;
    for (let i = 1; i < l.length; i++) {
      const p = l[i - 1], dx = l[i][0] - p[0], dz = l[i][1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1)));
      if (Math.hypot(x - p[0] - t * dx, z - p[1] - t * dz) < r) return true;
    }
    return false;
  });
  for (let li = 0; li < lanes.length; li++) {
    yield;
    const l = lanes[li], at = [0];
    for (let i = 1; i < l.length; i++) at.push(at[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
    const L = at.at(-1);
    const point = (s) => { let i = 1; while (i < l.length - 1 && at[i] < s) i++; const t = (s - at[i - 1]) / (at[i] - at[i - 1] || 1); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t]; };
    for (const side of [-1, 1]) {
      let s = 0.4 * hash(li, side, 40);
      for (let k = 0; s < L - 4; k++) {
        const seed = li * 7919 + side * 31, r = (n) => hash(seed, k, n);
        const w0 = 9 + 13 * r(41) ** 1.4, d0 = 12 + 5.5 * r(42), gap = r(43) < 0.05 ? 3.5 : 0.12;
        let set = null;
        for (const [fw, fd] of [[1, 1], [1, 0.78], [0.72, 1], [0.72, 0.7], [0.5, 0.62]]) {
          const w = w0 * fw, dp = d0 * fd;
          if (s + w > L + 3) continue;
          const p = point(s), q = point(Math.min(L, s + w)), len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, X = (q[0] - p[0]) / len, Z = (q[1] - p[1]) / len;
          const off = side * (half[li] + 0.15 + 0.7 * r(44) ** 2 + dp / 2), cx = p[0] + X * w / 2 - Z * off, cz = p[1] + Z * w / 2 + X * off;
          const corners = [[-w / 2, -dp / 2], [w / 2, -dp / 2], [w / 2, dp / 2], [-w / 2, dp / 2]].map(([u, v]) => [cx + X * u - Z * v, cz + Z * u + X * v]);
          const ring = corners.flatMap((c, i) => { const n = corners[(i + 1) % 4]; return [c, [(c[0] + n[0]) / 2, (c[1] + n[1]) / 2]]; });
          if (!inside(cx, cz) || [[cx, cz], ...ring].some(([x, z]) => onLane(x, z) || keepOut?.(x, z)) || o.index.overlaps(corners, undefined, o.inWay)) continue;
          set = { w, dp, cx, cz, X, Z, corners, ring };
          break;
        }
        if (!set) { s += 3; continue; }
        s += set.w + gap;
        const { w, dp, cx, cz, X, Z, corners, ring } = set, g = groundY(cx, cz);
        if (g === null || !Number.isFinite(g)) continue;
        const lo = Math.min(g, ...ring.map(([x, z]) => groundY(x, z)).filter(Number.isFinite));
        const lows = o.lowY ? [[cx, cz], ...ring].map(([x, z]) => o.lowY(x, z)).filter(Number.isFinite) : [];
        const ft = clampFeet(g - lo, lows.length ? Math.max(0, lo - Math.min(...lows)) : 0, 'far roof');
        const floors = Math.min(5, 2 + Math.floor(r(45) * 2.6) + (w * dp > 170 ? 1 : 0));
        // roofs of many ages: a fresh red one here and there, bleached and mossy ones between
        const age = r(51), tone = age < 0.16 ? OLD_ROOF : age < 0.3 ? FRESH_ROOF : null;
        const blk = farBlock(cx, cz, g, X, Z, w, dp, 0, r(46), r(47), r(48), tone ? 0.7 : r(49) * 1.5 - 0.3, o.plaster, tone ? [tone] : o.roofs, ft.podium, ft.deep, null, 0.04, 0.9, r(50) < 0.62 && r(52) < 0.45 ? 0.62 + 0.38 * r(50) : r(50), floors);   // (fewer courts: 26 triangles to a plain roof's 14)
        blk.d = o.distTo(cx, cz);
        blk.quarter = true;
        o.index.add('far', `far${out.length}`, corners);
        out.push(blk);
      }
    }
  }
}

/**
 * One block: plain walls and a roof, some 14 triangles, its faces inked by the wash (MAT.outline). Look5/drawn: they were all one
 * box under one hipped roof, which seen from above read as a pattern pasted over and over. `kind` (0..1) picks: hipped, gabled along
 * the lane or towards it, one slope only, four roofs round a court (a broad house), or a high part with a lower one built on.
 */
function farBlock(cx, cz, g, ux, uz, w, dp, rh, rr, rw, rc, rs, plaster, roofs, podium = 0, deep = 0, look = null, away = 0, pick = 1, kind = 0, floors = 0) {
  const foot = -SKIRT - podium;   // the plain foot under the block's middle; `deep` further down (negative heights, as in house-kit.js)
  const h = floors ? 3.1 * floors + 0.5 : 3.2 * (1 + Math.floor(rh * 2.4)) + 1.1 * (((kind * 7.3) % 1) - 0.5), rise = Math.min(w, dp) * (0.2 + 0.09 * rr) * (look?.steep ? 1.9 : 1);   // step 6: lower walls, more roof
  const pale = 0.12 + 0.58 * away;
  const wall = plaster[Math.floor(rw * plaster.length)].clone().lerp(FAR_PAPER, pale);
  const roof = roofs[Math.floor(rc * roofs.length)].clone().multiplyScalar(0.86 + 0.2 * rs).lerp(FAR_PAPER, pale * 0.8);
  // which lines the pen still draws: all of them by the plan, then the roof's, then its eave alone
  const penWall = pick > away * 2.6, penRoof = pick > away * 1.3 - 0.15;
  const NONE = [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]], eave = (uv) => uv.map(([u, v]) => [0.5, v * 0.5]);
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
    [p, q, r].forEach((t, k) => { pos.push(...t); nor.push(n[0] / l, n[1] / l, n[2] / l); col.push(c.r, c.g, c.b); hgt.push(deep > 0 && t[1] < g + foot - 1e-4 ? t[1] - g - foot : Math.max(0, t[1] - g)); mts.push(mat); uvs.push(...uv[k]); });
  };
  const hw = w / 2, hd = dp / 2;
  const c4 = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
  for (let i = 0; i < 4; i++) {
    const [p, q] = [c4[i], c4[(i + 1) % 4]];
    if (floors) {   // an insula's wall: whole bays across, floors up (wash-material.js pens its windows, and shops at its foot)
      const n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3.1)), v = (y) => y / 3.1, a = P(p[0], p[1], foot - deep), b = P(q[0], q[1], foot - deep), c = P(q[0], q[1], h), d = P(p[0], p[1], h), lo = v(foot - deep), hi = v(h);
      tri(a, b, c, wall, MAT.insula, [[0, lo], [n, lo], [n, hi]]); tri(a, c, d, wall, MAT.insula, [[0, lo], [n, hi], [0, hi]]);
      continue;
    }
    tri(P(p[0], p[1], foot - deep), P(q[0], q[1], foot - deep), P(q[0], q[1], h), wall, MAT.outline, penWall ? [[0, 0], [1, 0], [1, 1]] : NONE);
    tri(P(p[0], p[1], foot - deep), P(q[0], q[1], h), P(p[0], p[1], h), wall, MAT.outline, penWall ? [[0, 0], [1, 1], [0, 1]] : NONE);
  }
  const finish = () => {
    const n = pos.length / 3;
    return {
      positions: new Float32Array(pos), normals: new Float32Array(nor), colors: new Float32Array(col), heights: new Float32Array(hgt),
      shades: new Float32Array(n), mats: new Float32Array(mts), ruvs: new Float32Array(uvs), triangles: n / 3, cx, cz,
      g, foot: g + foot, deep, corners: c4.map(([u, v]) => { const q = P(u, v, 0); return [q[0], q[2]]; }),
    };
  };
  if (look?.roof === 'flat') {
    // a flat roof behind a parapet, and on some a smaller upper room (or, `domes`, a low dome drawn as a cap)
    const Q = penWall ? [[0, 0], [1, 0], [1, 1]] : NONE, Q2 = penWall ? [[0, 0], [1, 1], [0, 1]] : NONE;
    const slab = (a, b, u, y, c) => { const e = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => P(p + u, q, y)); tri(e[0], e[1], e[2], c, MAT.outline, Q); tri(e[0], e[2], e[3], c, MAT.outline, Q2); };
    const plain = [[0, 0], [1, 0], [1, 1]], plain2 = [[0, 0], [1, 1], [0, 1]];
    { const e = c4.map(([p, q]) => P(p, q, h)); tri(e[0], e[1], e[2], roof, MAT.outline, penRoof ? plain : eave(plain)); tri(e[0], e[2], e[3], roof, MAT.outline, penRoof ? plain2 : eave(plain2)); }
    if (rr < 0.45) {
      const a = hw * (0.35 + 0.3 * rs), b = hd * 0.55, u = (rs - 0.5) * hw * 0.6, y = h + (look.domes ? 1.4 : 2.7), k = look.domes ? 0.45 : 1;
      const lo = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => P(p + u, q, h)), hi = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => P(p * k + u, q * k, y));
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tri(lo[i], lo[j], hi[j], wall, MAT.outline, Q); tri(lo[i], hi[j], hi[i], wall, MAT.outline, Q2); }
      slab(a * k, b * k, u, y, roof);
    }
    return finish();
  }
  const e = 0.4, dim = roof.clone().multiplyScalar(0.95), all = [[0, 0], [1, 0], [1, 1]], all2 = [[0, 0], [1, 1], [0, 1]];
  const Q = penRoof ? all : eave(all), Q2 = penRoof ? all2 : eave(all2), T = penRoof ? [[1, 0], [0, 1], [0, 0]] : [[1 / 3, 1 / 3], [1 / 3, 1 / 3], [1 / 3, 1 / 3]];
  const Tw = penWall ? [[1, 0], [0, 1], [0, 0]] : [[1 / 3, 1 / 3], [1 / 3, 1 / 3], [1 / 3, 1 / 3]];
  const slope = (a, b, c, d, colour) => { tri(a, b, c, colour, MAT.outline, Q); tri(a, c, d, colour, MAT.outline, Q2); };
  // two slopes over a part of the house, its ridge along u (or, turned, along v): the ends are wall
  const gable = (u0, u1, v0, v1, y, up, turned) => {
    const m = turned ? (u0 + u1) / 2 : (v0 + v1) / 2, k = 0.25;
    if (turned) {
      const a = P(m, v0 - k, y + up), b = P(m, v1 + k, y + up);
      slope(P(u0 - e, v1 + k, y - 0.1), P(u0 - e, v0 - k, y - 0.1), a, b, roof); slope(P(u1 + e, v0 - k, y - 0.1), P(u1 + e, v1 + k, y - 0.1), b, a, dim);
      tri(P(u0, v0, y), P(u1, v0, y), P(m, v0, y + up), wall, MAT.outlineTri, Tw); tri(P(u0, v1, y), P(u1, v1, y), P(m, v1, y + up), wall, MAT.outlineTri, Tw);
    } else {
      const a = P(u0 - k, m, y + up), b = P(u1 + k, m, y + up);
      slope(P(u0 - k, v0 - e, y - 0.1), P(u1 + k, v0 - e, y - 0.1), b, a, roof); slope(P(u1 + k, v1 + e, y - 0.1), P(u0 - k, v1 + e, y - 0.1), a, b, dim);
      tri(P(u0, v0, y), P(u0, v1, y), P(u0, m, y + up), wall, MAT.outlineTri, Tw); tri(P(u1, v0, y), P(u1, v1, y), P(u1, m, y + up), wall, MAT.outlineTri, Tw);
    }
  };
  // (from some 250 m off a plainer one: 14 triangles, where a court is a dot)
  if (away > 0.36 && kind >= 0.5 && kind < 0.62) kind += 0.12;
  if (away < 0.36 && w > 11.5 && dp > 9.5 && !look?.steep && kind < 0.62) {
    // four roofs that fall to a court
    const cu = hw * 0.36, cv = hd * 0.34, y = h - 0.1, yi = h + 0.2, up = Math.min(hw - cu, hd - cv) * 0.24, mu = (hw + cu) / 2, mv = (hd + cv) / 2;
    const ring = (u, v, yy) => [P(-u, -v, yy), P(u, -v, yy), P(u, v, yy), P(-u, v, yy)];
    const O = ring(hw + e, hd + e, y), M = ring(mu, mv, y + up), I = ring(cu, cv, yi);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; slope(O[i], O[j], M[j], M[i], i % 2 ? dim : roof); slope(I[j], I[i], M[i], M[j], i % 2 ? roof : dim); }
    slope(...ring(cu, cv, yi - 0.05), wall.clone().multiplyScalar(0.8));
    return finish();
  }
  if (kind < 0.34) { gable(-hw, hw, -hd, hd, h, rise, false); return finish(); }
  if (kind < 0.5) { gable(-hw, hw, -hd, hd, h, Math.min(rise, hw * 0.75), true); return finish(); }
  if (kind < 0.62) {
    // a high part, and against its end a lower one under a roof of one slope
    const cut = hw * (0.1 + 0.5 * rr), up = 2.6 + 0.8 * rs, y = h + up, c5 = [[-hw, -hd], [cut, -hd], [cut, hd], [-hw, hd]], low = h + Math.min(up - 0.5, (hw - cut) * 0.4);
    for (let i = 0; i < 4; i++) {
      const [p, q] = [c5[i], c5[(i + 1) % 4]];
      tri(P(p[0], p[1], h - 0.6), P(q[0], q[1], h - 0.6), P(q[0], q[1], y), wall, MAT.outline, penWall ? all : NONE); tri(P(p[0], p[1], h - 0.6), P(q[0], q[1], y), P(p[0], p[1], y), wall, MAT.outline, penWall ? all2 : NONE);
    }
    gable(-hw, cut, -hd, hd, y, Math.min(rise, 2.4 * (look?.steep ? 1.9 : 1)), rs > 0.5);
    slope(P(hw + e, -hd - 0.2, h - 0.1), P(hw + e, hd + 0.2, h - 0.1), P(cut, hd + 0.2, low), P(cut, -hd - 0.2, low), roof);
    return finish();
  }
  if (kind < 0.7) {
    // one slope from a higher back wall
    const up = Math.min(2.2, dp * 0.2);
    slope(P(-hw - 0.2, -hd - e, h - 0.1), P(hw + 0.2, -hd - e, h - 0.1), P(hw + 0.2, hd, h + up), P(-hw - 0.2, hd, h + up), roof);
    slope(P(hw, hd, h), P(-hw, hd, h), P(-hw, hd, h + up), P(hw, hd, h + up), wall);
    tri(P(-hw, -hd, h), P(-hw, hd, h), P(-hw, hd, h + up), wall, MAT.outlineTri, Tw); tri(P(hw, -hd, h), P(hw, hd, h), P(hw, hd, h + up), wall, MAT.outlineTri, Tw);
    return finish();
  }
  // hipped, its ridge along the longer side
  const E = [P(-hw - e, -hd - e, h - 0.1), P(hw + e, -hd - e, h - 0.1), P(hw + e, hd + e, h - 0.1), P(-hw - e, hd + e, h - 0.1)];
  const long = hw >= hd, k = Math.abs(hw - hd) + 0.5, r0 = long ? P(-k, 0, h + rise) : P(0, k, h + rise), r1 = long ? P(k, 0, h + rise) : P(0, -k, h + rise);
  const [A, B, C, D] = long ? E : [E[3], E[0], E[1], E[2]];   // A to B and C to D: the long eaves; r0 by A and D, r1 by B and C
  slope(A, B, r1, r0, roof); slope(C, D, r0, r1, dim); tri(B, C, r1, dim, MAT.outlineTri, T); tri(D, A, r0, roof, MAT.outlineTri, T);
  return finish();
}
