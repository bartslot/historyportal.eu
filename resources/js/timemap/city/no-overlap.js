import earcut from 'earcut';

// No building inside another (Bart 12-22: "can we create rules in our script that we can't have buildings inside of each
// other?"). The one rule every source of buildings follows when it places one; scripts/city/no_overlap.py is the same
// rule for build_plan.py (same names, same numbers), which lays out the plan's lots before the map ever sees them.
//
// - A footprint is a building's outline on the ground (its walls, not its roof): a ring of [x, z] in metres.
// - Two footprints overlap when one reaches more than TOL (5 cm) into the other. Houses that share a party wall touch;
//   they do not overlap. Containment is the worst overlap.
// - Roofs are tested apart: a roof may stand out over a party wall by PARTY_OVER, over a free wall by OVERHANG, never
//   further into a neighbour.
// - Who gives way is fixed (PRIORITY, the first wins): a candidate that overlaps anything placed before it is shrunk
//   to a smaller variant that fits, or not placed. What already stands never moves.
//
// Sources: the plan's landmarks and halls (plan.json, build_plan.py), its lots, courts and back houses (build_plan.py),
// the Colosseum (amphitheatre.js, footprint from landmarks.json), the town beyond the plan (far-roofs.js), the things
// hung on the walls (balconies, awnings: house-kit.js, cleared by street-scene.js), the trees (street-scene.js), and
// any scene laid in the town (the Rome market: assertNoOverlap).

/** Metres one footprint may reach into another: a shared party wall, rounding. */
export const TOL = 0.05;
/** A roof over a party wall (house-kit.js PARTY_OVER) and over a free wall (OVERHANG). */
export const PARTY_OVER = 0.25;
export const OVERHANG = 0.45;
/** Less than this many square metres in common is no overlap. */
export const AREA_EPS = 1e-3;
/** Who gives way to whom: the first wins. */
export const PRIORITY = ['landmark', 'hall', 'lot', 'court', 'back', 'far', 'tree'];
export const rank = (source) => { const k = PRIORITY.indexOf(source); return k < 0 ? PRIORITY.length : k; };

/** Signed area of a ring (positive counter-clockwise in x, y read as x, z). */
export function ringArea(r) {
  let a = 0;
  for (let i = 0, n = r.length; i < n; i++) { const p = r[i], q = r[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}

/** The ring open (no repeated closing point) and wound positive. */
export function normRing(r) {
  let p = r.map((q) => [q[0], q[1]]);
  if (p.length > 1 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p = p.slice(0, -1);
  return ringArea(p) < 0 ? p.reverse() : p;
}

export function isConvex(r) {
  let sign = 0;
  for (let i = 0, n = r.length; i < n; i++) {
    const a = r[i], b = r[(i + 1) % n], c = r[(i + 2) % n];
    const t = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(t) < 1e-12) continue;
    if (sign && Math.sign(t) !== sign) return false;
    sign = Math.sign(t);
  }
  return true;
}

/** Clip any ring by a convex positive ring (Sutherland-Hodgman); the area of the result is exact. */
export function clipConvex(subject, clip) {
  let out = subject;
  for (let i = 0, n = clip.length; i < n && out.length; i++) {
    const a = clip[i], b = clip[(i + 1) % n];
    const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const inp = out;
    out = [];
    for (let k = 0, m = inp.length; k < m; k++) {
      const p = inp[k], q = inp[(k + 1) % m], sp = side(p), sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) {
        const t = sp / (sp - sq);
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
  }
  return out;
}

const convexCache = new WeakMap();
/** A positive ring as convex pieces: itself, or its triangles. */
function convexParts(r) {
  let parts = convexCache.get(r);
  if (parts) return parts;
  if (isConvex(r)) parts = [r];
  else {
    const idx = earcut(r.flat());
    parts = [];
    for (let i = 0; i < idx.length; i += 3) parts.push([r[idx[i]], r[idx[i + 1]], r[idx[i + 2]]]);
  }
  convexCache.set(r, parts);
  return parts;
}

/** Area two footprints (positive rings) have in common. */
export function intersectionArea(a, b) {
  let s = 0;
  for (const p of convexParts(b)) { const c = clipConvex(a, p); if (c.length > 2) s += Math.abs(ringArea(c)); }
  return s;
}

/** The ring moved in by d metres along every edge (mitred, the mitre held to 4 d); exact for a convex ring. */
export function inset(r, d) {
  const n = r.length, out = [];
  for (let i = 0; i < n; i++) {
    const p = r[(i - 1 + n) % n], q = r[i], s = r[(i + 1) % n];
    const e1 = [q[0] - p[0], q[1] - p[1]], e2 = [s[0] - q[0], s[1] - q[1]];
    const l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1;
    const n1 = [-e1[1] / l1, e1[0] / l1], n2 = [-e2[1] / l2, e2[0] / l2];   // inward for a positive ring
    const bx = n1[0] + n2[0], bz = n1[1] + n2[1], bl = Math.hypot(bx, bz);
    if (bl < 1e-9) { out.push([q[0] + n1[0] * d, q[1] + n1[1] * d]); continue; }
    const k = Math.min(d / ((bx * n1[0] + bz * n1[1]) / bl), 4 * d);
    out.push([q[0] + (bx / bl) * k, q[1] + (bz / bl) * k]);
  }
  return out;
}

/** How much of b lies deeper than tol inside a, and the other way round (the larger): 0 for neighbours on a wall. */
export function overlapArea(a, b, tol = TOL) {
  return Math.max(intersectionArea(inset(a, tol), b), intersectionArea(inset(b, tol), a));
}

/** a holds all of b, but for tol. */
export function contains(a, b, tol = TOL) {
  return intersectionArea(a, b) >= Math.abs(ringArea(b)) - tol * perimeter(b) - AREA_EPS;
}

export function perimeter(r) {
  let s = 0;
  for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; s += Math.hypot(q[0] - p[0], q[1] - p[1]); }
  return s;
}

export function pointIn(r, x, z) {
  let c = false;
  for (let a = 0, b = r.length - 1; a < r.length; b = a++) {
    const [ax, az] = r[a], [bx, bz] = r[b];
    if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) c = !c;
  }
  return c;
}

const bboxOf = (r) => {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of r) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  return [x0, z0, x1, z1];
};

/**
 * The footprints placed so far, in a grid of `cell` metres. Each entry: {source, id, ring (positive), box, ...meta}.
 * meta.open: a walled ground (a precinct, a terrace, an arena) that keeps houses out but where trees may stand.
 * meta.court: a court house (its trees stand in its court).
 */
export class FootprintIndex {
  constructor(cell = 32) { this.cell = cell; this.grid = new Map(); this.items = []; }

  add(source, id, ring, meta = {}) {
    const r = normRing(ring);
    const item = { source, id, ring: r, box: bboxOf(r), ...meta };
    const k = this.items.push(item) - 1;
    this.#cells(item.box, (key) => { let l = this.grid.get(key); if (!l) this.grid.set(key, (l = [])); l.push(k); });
    return item;
  }

  #cells([x0, z0, x1, z1], fn) {
    const c = this.cell;
    for (let gx = Math.floor(x0 / c); gx <= Math.floor(x1 / c); gx++) for (let gz = Math.floor(z0 / c); gz <= Math.floor(z1 / c); gz++) fn(`${gx},${gz}`);
  }

  /** Entries whose box meets the box (with pad metres round it). */
  near(box, pad = 0) {
    const b = [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad];
    const seen = new Set(), out = [];
    this.#cells(b, (key) => {
      for (const k of this.grid.get(key) ?? []) {
        if (seen.has(k)) continue;
        seen.add(k);
        const it = this.items[k];
        if (it.box[0] <= b[2] && it.box[2] >= b[0] && it.box[1] <= b[3] && it.box[3] >= b[1]) out.push(it);
      }
    });
    return out;
  }

  /** Every entry `ring` overlaps by more than tol: [{item, area}]. filter(item) false skips an entry. */
  hits(ring, tol = TOL, filter = null) {
    const r = normRing(ring), out = [];
    for (const it of this.near(bboxOf(r))) {
      if (filter && !filter(it)) continue;
      const a = overlapArea(it.ring, r, tol);
      if (a > AREA_EPS) out.push({ item: it, area: a });
    }
    return out;
  }

  overlaps(ring, tol = TOL, filter = null) { return this.hits(ring, tol, filter).length > 0; }

  /** The entries a point stands in. */
  at(x, z, filter = null) {
    return this.near([x, z, x, z]).filter((it) => (!filter || filter(it)) && pointIn(it.ring, x, z));
  }

  /** How far a point stands from the nearest entry, metres: 0 in one, `reach` where none is so near. */
  clearance(x, z, reach, filter = null) {
    let d = reach;
    for (const { ring } of this.near([x, z, x, z], reach).filter((it) => !filter || filter(it))) {
      if (pointIn(ring, x, z)) return 0;
      for (let i = 0; i < ring.length; i++) {
        const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], dx = bx - ax, dz = bz - az;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        d = Math.min(d, Math.hypot(x - ax - t * dx, z - az - t * dz));
      }
    }
    return d;
  }

  /**
   * The rule at a generator: the first of `candidates` (rings, the wanted one first, then smaller ones) that overlaps
   * nothing placed is placed and returned; null when none fits (the candidate is not built). Entries that rank after
   * `source` are not in the way (they were placed by a later pass and give way themselves).
   */
  place(source, id, candidates, meta = {}, tol = TOL) {
    const r0 = rank(source);
    for (const ring of candidates) {
      if (!this.overlaps(ring, tol, (it) => rank(it.source) <= r0)) return this.add(source, id, ring, meta);
    }
    return null;
  }
}

/** How far out of a wall a balcony or an awning may hang (house-kit.js: 1.3 m at most). */
export const HANG_REACH = 1.35;

/**
 * Which walls of a lot have a building within HANG_REACH in front of them, and how high it stands: {wall: height}, or
 * null. house-kit.js hangs a balcony or an awning on such a wall only above that height (lot.clear).
 * @param {{id:string, polygon:number[][], shared?:number[]}} lot local metres
 * @param {FootprintIndex} index
 * @param {(item: object) => number} topOf the height the top of an index entry stands at (Infinity: never over it)
 */
export function wallClearance(lot, index, topOf, reach = HANG_REACH) {
  const poly = lot.polygon, n = poly.length, shared = new Set(lot.shared ?? []);
  const s = Math.sign(ringArea(poly)) || 1;
  const clear = {};
  let any = false;
  for (let i = 0; i < n; i++) {
    if (shared.has(i)) continue;
    const a = poly[i], b = poly[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 2) continue;
    const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
    const ox = dz * s, oz = -dx * s;     // outward: the right of the edge on a positive ring
    const e = Math.min(0.3, L / 4);
    const p0 = [a[0] + dx * e, a[1] + dz * e], p1 = [b[0] - dx * e, b[1] - dz * e];
    const strip = [p0, p1, [p1[0] + ox * reach, p1[1] + oz * reach], [p0[0] + ox * reach, p0[1] + oz * reach]];
    let top = -Infinity;
    for (const h of index.hits(strip, TOL, (it) => it.id !== lot.id && !it.open)) top = Math.max(top, topOf(h.item));
    if (top > -Infinity) { clear[i] = top; any = true; }
  }
  return any ? clear : null;
}

// Roofs of neighbours never run through one another (Bart 12-24: roofs "run into each other"). Footprints kept apart did not see to
// that: in a lane both sides stepped their floors out until the roofs met in the middle, and an eave stood out over a neighbour at a
// skew corner. Two rules, for every town built by vernacular.js: a front steps out only as far as the lane in front of it has room for
// both sides (jutRoom), and a roof ends at the line between its house and the next (roofWalls).

/** The air two jettied fronts leave between their eaves, metres. */
export const LANE_AIR = 0.7;
/** The furthest a front with its eave is ever looked for across a lane, metres. */
const LANE_REACH = 4.8;
/**
 * How far the street wall of a lot, its floors and its eave together, may stand out: half of what the lane in front leaves, less
 * LANE_AIR; Infinity where nothing stands within reach, 0 where the wall is a party wall.
 * @param {{id:string, polygon:number[][], shared?:number[]}} lot local metres  @param {number} street the index of its street wall
 */
export function jutRoom(lot, street, index) {
  if (lot.shared?.includes(street)) return 0;
  const poly = lot.polygon, a = poly[street], b = poly[(street + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 1) return 0;
  const s = Math.sign(ringArea(poly)) || 1, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, ox = dz * s, oz = -dx * s, e = Math.min(0.1, L / 8);
  const strip = (r) => [[a[0] + dx * e, a[1] + dz * e], [b[0] - dx * e, b[1] - dz * e], [b[0] - dx * e + ox * r, b[1] - dz * e + oz * r], [a[0] + dx * e + ox * r, a[1] + dz * e + oz * r]];
  const hit = (r) => index.hits(strip(r), TOL, (it) => it.id !== lot.id && !it.open).length > 0;
  if (!hit(LANE_REACH)) return Infinity;
  let lo = 0, hi = LANE_REACH;
  while (hi - lo > 0.15) { const m = (lo + hi) / 2; if (hit(m)) hi = m; else lo = m; }
  return Math.max(0, (lo - LANE_AIR) / 2);
}

/** How near two houses of a style must stand for their eaves to meet, metres (their overhang varies by a third: hand.js overK). */
export const roofReach = (style) => 0.4 + 2.7 * Math.max(style?.roof?.over ?? 0.25, style?.roof?.verge ?? 0);

/** The outlines of the buildings that stand within `reach` of a lot: what its roof must stay clear of (lot.beside). */
export function besideOf(lot, index, reach = 0.9) {
  const r = normRing(lot.polygon);
  return index.near(bboxOf(r), reach).filter((it) => it.id !== lot.id && !it.open).map((it) => it.ring);
}

/**
 * The lines a roof over the convex ring `pts` may not cross: for each neighbour closer than `reach` the line half way between the two,
 * along an edge of the one or the other (two convex outlines that do not overlap always have one).
 * @param {number[][]} pts positive convex ring  @param {number[][][]} rings the neighbours (besideOf)
 * @returns {Array<{a:number[], n:number[], edge:number}>} n points into the ring (roof-plan.js roofFaces `walls`)
 */
export function roofWalls(pts, rings, reach = 0.9) {
  const out = [], n = pts.length;
  const lines = (r) => r.map((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return l < 0.3 ? null : { a: p, n: [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] }; });
  const least = (r, { a, n: m }) => Math.min(...r.map((p) => (p[0] - a[0]) * m[0] + (p[1] - a[1]) * m[1]));
  for (const ring of rings) for (const part of convexParts(ring)) {
    let best = null;
    for (const l of lines(pts)) if (l) { const gap = least(part, { a: l.a, n: [-l.n[0], -l.n[1]] }); if (!best || gap > best.gap) best = { gap, a: l.a, n: l.n, own: true }; }
    for (const l of lines(part)) if (l) { const m = [-l.n[0], -l.n[1]], gap = least(pts, { a: l.a, n: m }); if (!best || gap > best.gap) best = { gap, a: l.a, n: m, own: false }; }
    if (!best || best.gap > reach || best.gap < -0.5) continue;
    const move = (best.own ? -1 : 1) * Math.max(0, best.gap) / 2, a = [best.a[0] + best.n[0] * move, best.a[1] + best.n[1] * move];
    // the edge of the roof this line cuts back: the one that faces it most squarely
    let edge = 0, face = -2;
    lines(pts).forEach((l, i) => { const c = l ? l.n[0] * best.n[0] + l.n[1] * best.n[1] : -2; if (c > face) { face = c; edge = i % n; } });
    out.push({ a, n: best.n, edge });
  }
  return out;
}

/** For lot.hang (house-kit.js): a piece hung on the lot's wall (its footprint ring, its lowest point y) is clear of
 * every building of the index but the lot itself, or stands above it (topOf). */
export function hangCheck(lot, index, topOf) {
  return (ring, y) => !index.hits(ring, TOL, (it) => it.id !== lot.id && !it.open).some((h) => topOf(h.item) > y);
}

/** The footprint of an amphitheatre landmark (landmarks.json, city_look.kind 'amphitheatre') as a lng/lat ring. */
export function amphitheatreFootprint(lm, n = 96) {
  const a = (Number(lm.length_m) || 188) / 2, b = (Number(lm.city_look?.width_m) || 156) / 2;
  const br = ((Number(lm.bearing) || 0) * Math.PI) / 180;
  const kx = 111320 * Math.cos((lm.lat * Math.PI) / 180), ky = 110574;
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, u = a * Math.cos(t), v = b * Math.sin(t);   // u along the long axis
    const east = u * Math.sin(br) + v * Math.cos(br), north = u * Math.cos(br) - v * Math.sin(br);
    out.push([lm.lng + east / kx, lm.lat + north / ky]);
  }
  return out;
}

/** plan.json's local metres (street-scene.js): x east, z south of its origin. */
export function planLocal(origin) {
  const [lng0, lat0] = origin;
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110574;
  return ([lng, lat]) => [(lng - lng0) * kx, -(lat - lat0) * ky];
}

/**
 * Local metres as the map draws the street scene (map/maplibre-compat.js modelMatrix: web mercator about the plan's
 * origin, MapLibre's earth radius), and back. planLocal's flat degrees (110574 m a degree of latitude) put a point 0.5 %
 * nearer the origin to the north and south than the map's ground does: 2-3 m at the town's edge, but 22 m at the tomb
 * of Caecilia Metella, 4 km out (Via Appia, 12-22). What stands far out (tombs.js) is drawn with this.
 * @returns {{to: (ll:number[]) => number[], from: (xz:number[]) => number[]}}
 */
export function mapLocal(origin) {
  const [lng0, lat0] = origin, R = 6371008.8, D = Math.PI / 180;
  const k = R * Math.cos(lat0 * D), my = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * D) / 2)), y0 = my(lat0);
  return {
    to: ([lng, lat]) => [(lng - lng0) * D * k, -(my(lat) - y0) * k],
    from: ([x, z]) => [lng0 + x / (D * k), (2 * Math.atan(Math.exp(y0 - z / k)) - Math.PI / 2) / D],
  };
}

export const lotSource = (lot) => (lot.back ? 'back' : lot.hall ? 'hall' : String(lot.id).startsWith('C') ? 'court' : 'lot');

/**
 * Every building of a plan in one index, in local metres of its origin: the landmarks (a walled ground, one a hall
 * stands in or that holds a square or garden, or one the plan calls open for the garden in its court, marked open), the halls, the lots, and `monuments` (lng/lat rings of
 * buildings drawn by code, e.g. amphitheatreFootprint of the Colosseum).
 * @param {object} plan plan.json
 * @param {{monuments?: Array<{id:string, ring:number[][]}>, far?: Array<{corners:number[][]}>}} [opts]
 */
export function cityIndex(plan, opts = {}) {
  const local = planLocal(plan.origin);
  const index = new FootprintIndex();
  index.local = local;
  index.origin = plan.origin;
  const marks = (plan.landmarks ?? []).filter((l) => l.polygon?.length >= 3);
  const halls = marks.filter((l) => l.build === 'hall').map((l) => normRing(l.polygon.map(local)));
  const openRings = [plan.squares, plan.gardens].flatMap((g) => (!g ? [] : g.type === 'Polygon' ? [g.coordinates[0]] : g.type === 'MultiPolygon' ? g.coordinates.map((p) => p[0]) : []))
    .filter((r) => r?.length >= 3).map((r) => normRing(r.map(local)));   // a town without squares has an empty polygon
  for (const m of opts.monuments ?? []) index.add('landmark', m.id, m.ring.map(local), { monument: true });
  for (const l of marks) {
    const ring = normRing(l.polygon.map(local));
    if (l.build === 'hall') { index.add('hall', l.name, ring); continue; }
    const area = Math.abs(ringArea(ring));
    const holdsHall = halls.some((h) => { const c = h.reduce((s, p) => [s[0] + p[0] / h.length, s[1] + p[1] / h.length], [0, 0]); return pointIn(ring, c[0], c[1]); });
    const openShare = openRings.reduce((s, o) => s + intersectionArea(o, ring), 0) / (area || 1);
    index.add('landmark', l.name, ring, { open: !!l.open || holdsHall || openShare > 0.2 });
  }
  for (const lot of plan.lots ?? []) index.add(lotSource(lot), lot.id, lot.polygon.map(local), { court: !!lot.court });
  // the monuments of the Via Appia (plan.json tombs): buildings, a tree or a far block gives way to them
  for (const t of plan.tombs ?? []) index.add('landmark', t.name || t.id, normRing(tombFootprint(t, local)));
  for (const [k, b] of (opts.far ?? []).entries()) index.add('far', `far${k}`, b.corners);
  return index;
}

/**
 * Footprints that overlap the city's buildings: [{id, other, source, area}]. A scene laid in the town (the Rome
 * market's stalls) calls this, or assertNoOverlap, before it builds.
 * @param {Array<{id:string, footprint:number[][]}>} footprints rings in the scene's own metres (+x east, +z south of
 *   opts.origin) or, without opts.origin, in the index's local metres
 * @param {FootprintIndex} index cityIndex(plan)
 * @param {{origin?: [number, number], tol?: number, allowOpen?: boolean}} [opts] allowOpen (default true): a walled
 *   ground (index entry `open`) is no building
 */
export function findOverlaps(footprints, index, opts = {}) {
  const tol = opts.tol ?? TOL;
  let shift = (p) => p;
  if (opts.origin && index.origin) {
    const to = planLocal(index.origin), o = to(opts.origin);
    shift = ([x, z]) => [x + o[0], z + o[1]];
  }
  // a walled ground (a precinct, a terrace, an arena) keeps houses out, but a stall or a tree may stand in it
  const filter = opts.allowOpen === false ? null : (it) => !it.open;
  const out = [];
  for (const f of footprints) {
    for (const h of index.hits(f.footprint.map(shift), tol, filter)) out.push({ id: f.id, other: h.item.id, source: h.item.source, area: +h.area.toFixed(3) });
  }
  return out;
}

/** findOverlaps, thrown as one error that names every overlap; returns [] when there is none. */
export function assertNoOverlap(footprints, index, opts = {}) {
  const bad = findOverlaps(footprints, index, opts);
  if (bad.length) throw new Error(`no-overlap: ${bad.length} footprints overlap the city's buildings: ${bad.map((b) => `${b.id} in ${b.source} ${b.other} (${b.area} m2)`).join('; ')}`);
  return bad;
}

/**
 * The outline on the ground of a tomb of the road (plan.json `tombs`, scripts/city/appia.py footprint): a drum or a tumulus
 * is round (on a square base when it has one), every other form a box `size` [width along the bearing rot, depth].
 * @param {{form:string, center:number[], size:number[], rot?:number, base?:number}} t
 * @param {(ll:number[]) => number[]} local lng/lat -> local metres [x east, z south]
 * @returns {number[][]} ring in local metres
 */
export function tombFootprint(t, local) {
  const [cx, cz] = local(t.center);
  const b = ((t.rot ?? 0) * Math.PI) / 180, ux = Math.sin(b), uz = -Math.cos(b), vx = -uz, vz = ux;   // along the bearing, and across it
  if ((t.form === 'drum' || t.form === 'tumulus') && !t.base) {
    const r = t.size[0] / 2;
    return Array.from({ length: 24 }, (_, i) => [cx + r * Math.cos((i / 24) * 2 * Math.PI), cz + r * Math.sin((i / 24) * 2 * Math.PI)]);
  }
  const w = t.base ?? t.size[0], d = t.base ?? t.size[1] ?? t.size[0];
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => [cx + (ux * w * a + vx * d * c) / 2, cz + (uz * w * a + vz * d * c) / 2]);
}
