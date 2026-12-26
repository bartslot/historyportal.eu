// The plan of a pitched roof that fits its lot exactly (a straight skeleton, the light way).
//
// Over a convex lot, a roof whose slopes all rise at the same pitch from some of the lot's edges (its EAVES)
// stands at height k x min over the eaves of the distance to that eave's line. So the slope that belongs to
// eave i is the lot cut down to where eave i is the nearest: the lot clipped by one half-plane per other
// eave. With every edge an eave that is a hip roof; leave the short ends out and it is a gable (the wall
// under a left-out edge rises to the roof: wallProfile gives its top); leave all but one out and it is a
// lean-to. A lot that is not convex (an L) is first cut into convex parts, each roofed on its own.
//
// Pure 2D geometry in metres [x, z]; no three.js. house-kit.js lifts the result into the house.

const EPS = 1e-9;

const area2 = (ring) => {
  let a = 0;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a;
};

/**
 * Cut a ring into convex parts. Every edge of a part remembers the edge of the lot it lies on (`src`), or -1
 * for a cut through the lot.
 * Cut by default along the edge that arrives at a reflex corner, carried on through the lot. opts.valley cuts along the
 * corner's bisector instead: that is the valley of the whole roof there (a straight skeleton's arc from a reflex corner
 * runs along its bisector), so where the nearest eaves on both sides are the two edges at the corner the two parts'
 * slopes meet along the cut at one height. Carried on, the edge's own slope ran on along the cut at the height of its
 * eave, under the other part's slope: a trough, and a strip of untiled step between them (Rome 12-23, lot B1232 by the
 * start street, the "strip without tiles" of the historic-cities review, round 4).
 * @param {number[][]} ring open ring, either winding
 * @param {{valley?: boolean}} [opts]
 * @returns {Array<{pts:number[][], src:number[], vid:number[]}>} counter-clockwise parts (in x, z read as x, y);
 *   vid: which corner of the lot a corner of the part is, or -1
 */
export function splitConvex(ring, opts = {}) {
  let pts = ring.map((p) => [p[0], p[1]]), src = ring.map((_, i) => i), vid = ring.map((_, i) => i);
  if (area2(pts) < 0) {
    // reversed: edge i of the new ring is edge n-2-i of the old one
    const n = pts.length;
    pts = pts.slice().reverse();
    src = pts.map((_, i) => (2 * n - 2 - i) % n);
    vid = vid.slice().reverse();
  }
  const out = [];
  const work = [{ pts, src, vid }];
  let guard = 0;
  while (work.length && guard++ < 40) {
    const part = work.pop();
    const n = part.pts.length;
    if (n < 3) continue;
    let reflex = -1;
    for (let i = 0; i < n && reflex < 0; i++) {
      const a = part.pts[(i + n - 1) % n], b = part.pts[i], c = part.pts[(i + 1) % n];
      const e1 = [b[0] - a[0], b[1] - a[1]], e2 = [c[0] - b[0], c[1] - b[1]];
      const l = Math.hypot(...e1) * Math.hypot(...e2);
      if (l > EPS && (e1[0] * e2[1] - e1[1] * e2[0]) / l < -0.1) reflex = i;      // more than about 6 degrees inwards
    }
    if (reflex < 0 || n < 4) { out.push(part); continue; }
    // carry the edge that arrives at the reflex corner on through the lot, to the first edge it meets; opts.valley: cut
    // along the corner's bisector instead
    const b = part.pts[reflex], a = part.pts[(reflex + n - 1) % n];
    let d = [b[0] - a[0], b[1] - a[1]];
    if (opts.valley) {
      const c = part.pts[(reflex + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const h = [-((a[0] - b[0]) / la + (c[0] - b[0]) / lc), -((a[1] - b[1]) / la + (c[1] - b[1]) / lc)];
      if (la > EPS && lc > EPS && Math.hypot(...h) > 1e-3) d = h;
    }
    let best = null;
    for (let m = 0; m < n; m++) {
      if (m === reflex || m === (reflex + n - 1) % n) continue;
      const p = part.pts[m], q = part.pts[(m + 1) % n];
      const e = [q[0] - p[0], q[1] - p[1]];
      const den = d[0] * e[1] - d[1] * e[0];
      if (Math.abs(den) < EPS) continue;
      const t = ((p[0] - b[0]) * e[1] - (p[1] - b[1]) * e[0]) / den;
      const s = ((p[0] - b[0]) * d[1] - (p[1] - b[1]) * d[0]) / den;
      if (t > 1e-6 && s >= -1e-6 && s <= 1 + 1e-6 && (!best || t < best.t)) best = { t, m, s, at: [b[0] + d[0] * t, b[1] + d[1] * t] };
    }
    if (!best) { out.push(part); continue; }
    // a cut that ends on a corner ends on that corner (the end of edge m is the start of edge m + 1): no corner twice in a
    // part, and no sliver between the two parts left out
    if (best.s >= 1 - 1e-6) { best.m = (best.m + 1) % n; best.s = 0; }
    const onCorner = best.s <= 1e-6;
    const A = { pts: [], src: [], vid: [] }, B = { pts: [], src: [], vid: [] };
    // A: reflex .. m, then the cut point, closed by the cut back to the reflex corner
    for (let i = reflex; ; i = (i + 1) % n) {
      A.pts.push(part.pts[i]); A.src.push(part.src[i]); A.vid.push(part.vid[i]);
      if (i === best.m) break;
    }
    if (!onCorner) { A.pts.push(best.at); A.src.push(-1); A.vid.push(-1); } else A.src[A.src.length - 1] = -1;
    // B: the cut point .. the corner before the reflex one, the reflex corner, and the cut
    if (!onCorner) { B.pts.push(best.at); B.src.push(part.src[best.m]); B.vid.push(-1); }
    for (let i = onCorner ? best.m : (best.m + 1) % n; i !== reflex; i = (i + 1) % n) { B.pts.push(part.pts[i]); B.src.push(part.src[i]); B.vid.push(part.vid[i]); }
    B.pts.push(b); B.src.push(-1); B.vid.push(part.vid[reflex]);
    work.push(A, B);
  }
  out.push(...work);
  return out.filter((p) => p.pts.length >= 3 && Math.abs(area2(p.pts)) > 0.02);
}

/** Below this (metres) two corners of a ring are one. */
export const SAME_CORNER = 1e-3;

/**
 * A ring with no corner standing twice: of two corners closer than SAME_CORNER the first is dropped (the edge that
 * starts at it has no length; the one that starts at the second keeps its label). A clip whose cut passes through a
 * corner gives such a pair, and a slope whose only piece of eave was that edge got a frame with no direction: its tile
 * rows ran askew, up to 46 degrees off the eave (Rome 12-23: twelve lots, B216 and B777 the worst).
 * @template {{x:number, z:number}} P
 * @param {P[]} ring
 * @returns {P[]}
 */
export function dedupeRing(ring) {
  const out = ring.filter((p, i) => {
    const q = ring[(i + 1) % ring.length];
    return Math.hypot(q.x - p.x, q.z - p.z) >= SAME_CORNER;
  });
  return out.length >= 3 ? out : ring;
}

// Clip a labelled ring by the half-plane f(p) <= 0 (f linear). A new edge along the cut gets `label`.
const clip = (ring, f, label) => {
  const out = [];
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const p = ring[i], q = ring[(i + 1) % n];
    const fp = f(p), fq = f(q);
    const inP = fp <= 1e-9, inQ = fq <= 1e-9;
    if (inP) out.push(p);
    if (inP !== inQ) {
      const t = fp / (fp - fq);
      const x = { x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t, label: inP ? label : p.label };
      out.push(x);
    }
  }
  return out;
};

/**
 * The slopes of a roof over a convex, counter-clockwise ring.
 * @param {number[][]} pts
 * @param {Array<{eave:boolean, over:number}>} edges per edge (edge i runs from pts[i]): is it an eave, and how far
 *   the roof stands out over it (an eave's overhang, a gable's verge; 0 on a party wall)
 * @param {Set<number>|null} [pins] corners of the ring where the roof ends on the corner itself (a neighbour stands there)
 * @param {Array<{a:number[], n:number[], edge:number}>} [walls] more lines the roof may not cross: party walls of the lot that
 *   meet this part only at a corner (a part cut out of an L). a: a point on the line, n: its normal into the lot, edge: the
 *   edge of the ring whose label a new outline edge along the line gets
 * @returns {{faces:Array<{edge:number, group:number[], ring:Array<{x:number,z:number,d:number,label:string}>}>, maxD:number,
 *            dist:(i:number, x:number, z:number) => number, eaves:number[]}}
 *   ring: the slope's outline; d: metres from its eave line (negative out over the overhang); label of the edge
 *   that starts at a point: 'P<k>' on the roof's outline along edge k of the ring, 'F<j>' where it meets the
 *   slope of eave j. group: the edges of the ring that lie on this slope's eave line.
 */
export function roofFaces(pts, edges, pins = null, walls = null) {
  const n = pts.length;
  const E = pts.map((a, i) => {
    const b = pts[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
    return { a, nx: -dz, nz: dx, len: l };          // inward normal of a counter-clockwise ring
  });
  const dist = (i, x, z) => (x - E[i].a[0]) * E[i].nx + (z - E[i].a[1]) * E[i].nz;
  // the outline: every corner pushed out by the overhangs of its two edges. A stub of an edge carries none.
  const over = (i) => (E[i].len < 1 ? 0 : edges[i].over || 0);
  let outline = pts.map((v, j) => {
    const i = (j + n - 1) % n;
    const oi = over(i), oj = over(j);
    if (pins?.has(j)) return { x: v[0], z: v[1], label: `P${j}` };
    const det = E[i].nx * E[j].nz - E[i].nz * E[j].nx;
    if (Math.abs(det) < 0.2) {
      const o = Math.min(oi, oj);                    // nearly one line: no mitre to find
      const mx = E[i].nx + E[j].nx, mz = E[i].nz + E[j].nz, ml = Math.hypot(mx, mz) || 1;
      return { x: v[0] - (mx / ml) * o, z: v[1] - (mz / ml) * o, label: `P${j}` };
    }
    // n_i . q = -oi, n_j . q = -oj
    const qx = (-oi * E[j].nz + oj * E[i].nz) / det, qz = (-oj * E[i].nx + oi * E[j].nx) / det;
    const far = Math.hypot(qx, qz), cap = 1.5 * Math.max(oi, oj, 0.01);
    const s = far > cap ? cap / far : 1;             // a very sharp corner is cut short
    return { x: v[0] + qx * s, z: v[1] + qz * s, label: `P${j}` };
  });
  // nothing of the roof crosses the line of an edge without an overhang (a party wall, a close neighbour)
  for (let i = 0; i < n; i++) {
    if (over(i) > 0 || E[i].len < 0.05) continue;
    outline = clip(outline, (p) => -dist(i, p.x, p.z), `P${i}`);
  }
  for (const w of walls ?? []) outline = clip(outline, (p) => -((p.x - w.a[0]) * w.n[0] + (p.z - w.a[1]) * w.n[1]), `P${w.edge}`);
  // eaves on one line share a slope
  const eaves = [];
  const groupOf = new Map();
  for (let i = 0; i < n; i++) {
    if (!edges[i].eave || E[i].len < 0.05) continue;
    const twin = eaves.find((j) => E[i].nx * E[j].nx + E[i].nz * E[j].nz > 0.9995 && Math.abs(dist(j, E[i].a[0], E[i].a[1])) < 0.05);
    if (twin !== undefined) { groupOf.get(twin).push(i); continue; }
    eaves.push(i);
    groupOf.set(i, [i]);
  }
  const faces = [];
  let maxD = 0;
  for (const i of eaves) {
    let ring = outline;
    for (const j of eaves) {
      if (j === i) continue;
      ring = clip(ring, (p) => dist(i, p.x, p.z) - dist(j, p.x, p.z), `F${j}`);
      if (ring.length < 3) break;
    }
    ring = dedupeRing(ring);
    if (ring.length < 3) continue;
    ring = ring.map((p) => ({ ...p, d: dist(i, p.x, p.z) }));
    for (const p of ring) maxD = Math.max(maxD, p.d);
    faces.push({ edge: i, group: groupOf.get(i), ring });
  }
  return { faces, maxD, dist, eaves };
}

/**
 * The top of the wall under edge i of the ring, where the roof passes over it: points along the edge with the
 * roof's distance value there (times the pitch = metres above the eaves). Zero along an eave.
 * @returns {Array<{t:number, d:number}>} t 0..1 along the edge, at least its two ends
 */
export function wallProfile(pts, i, plan) {
  const n = pts.length, a = pts[i], b = pts[(i + 1) % n];
  if (!plan.eaves.length) return [{ t: 0, d: 0 }, { t: 1, d: 0 }];
  const at = (t) => {
    const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
    let d = Infinity;
    for (const j of plan.eaves) d = Math.min(d, plan.dist(j, x, z));
    return Math.max(0, d);
  };
  const ts = [0, 1];
  const ends = plan.eaves.map((j) => [plan.dist(j, a[0], a[1]), plan.dist(j, b[0], b[1])]);
  for (let p = 0; p < ends.length; p++) {
    for (let q = p + 1; q < ends.length; q++) {
      const da = ends[p][0] - ends[q][0], db = ends[p][1] - ends[q][1];
      if (Math.abs(da - db) < EPS) continue;
      const t = da / (da - db);
      if (t > 1e-4 && t < 1 - 1e-4) ts.push(t);
    }
  }
  ts.sort((p, q) => p - q);
  return ts.filter((t, k) => k === 0 || t - ts[k - 1] > 1e-4).map((t) => ({ t, d: at(t) }));
}
