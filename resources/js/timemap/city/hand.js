// Look army round 1, lever SHAPE (Bart 12-23: "the 3D look looks a bit like sketchup"). SketchUp's look is perfect
// geometry: plumb walls, dead-level eaves and ridges, sharp identical boxes, openings punched to a grid. A pen-drawn house
// leans a little, its eaves and ridge are not quite level, its corners not quite square, its windows not all one size.
// This file adds that, seeded and subtle, to every building the town builds (house-kit.js, vernacular.js, monuments.js):
//
//  1. bendBuilding(): a smooth displacement FIELD in town-local metres applied to a built record (its triangles, its ink, its
//     instanced pieces), after it is built. Because it is one field over the whole town, two houses that share a corner move
//     that corner the same way: nothing opens between neighbours, and a house stays watertight. Two parts:
//       lean  horizontal, (y - groundY) x L(x, z), L a slow field (wavelength LEAN_WAVE): zero at the ground (grounded), a
//             few centimetres at the eaves. Slow enough that a wall stays flat to well under the 4 cm a painted window
//             stands off it (the error over a 10 m wall is about 1.5 cm).
//       sag   vertical only, G(x, z) ramped in over the first floors: eaves and ridges that are not level, wall tops at
//             slightly different heights. Moving points up and down never moves them out of a vertical wall.
//  2. jitterLot(): exposed corners of a lot (both its walls free of a neighbour) pulled a few centimetres inwards, so a
//     corner is not quite square. Inwards only: never into a neighbour.
//  3. overK() / openingJitter(): how far each eave overhangs, and each window's size and height, varied a little.
//
// Every effect is behind LOOK.shape; LOOK.shape.on = 0 gives back the town as it was, vertex for vertex.

export const LOOK = {
  shape: {
    on: 1,
    lean: 0.012,       // most lean, metres per metre of height (0.012: 12 cm at 10 m)
    leanWave: 55,      // metres; the lean field's wavelength
    sag: 0.24,         // most vertical offset at the top, metres
    sagWave: 8,        // metres; the sag field's wavelength (about one house: each eave tilts its own way)
    sagRamp: 7,        // metres above the ground over which the sag comes in (the ground floor stays level at its foot)
    corner: 0.35,      // most pull of an exposed corner, metres
    overhang: 0.35,    // eave overhang varies from 1 - this share to 1.12
    openings: 1,       // 1: windows vary in size and height
  },
};

const S = () => LOOK.shape;

// ---- hashing and a smooth value noise ------------------------------------------------------------------------------------
const hash2 = (ix, iz, salt) => {
  let h = (Math.imul(ix | 0, 374761393) + Math.imul(iz | 0, 668265263) + Math.imul(salt | 0, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return ((h >>> 0) / 4294967296) * 2 - 1;        // -1..1
};
/** A hash of anything numeric, 0..1. */
export const hash01 = (a, b = 0, c = 0) => (hash2(Math.round(a * 97) ^ Math.imul(c | 0, 40503), Math.round(b * 89), 77) + 1) / 2;

// a lattice of 256 x 256 values, -1..1, repeating every 256 cells (over 2 km at the shortest wavelength): a table look-up
// is several times cheaper than hashing every corner
const PERM = new Uint8Array(512), VAL = new Float32Array(256);
for (let i = 0; i < 256; i++) { PERM[i] = i; VAL[i] = hash2(i, 0, 5); }
for (let i = 255; i > 0; i--) { const j = Math.floor(((hash2(i, 1, 7) + 1) / 2) * (i + 1)) % (i + 1); const t = PERM[i]; PERM[i] = PERM[j]; PERM[j] = t; }
for (let i = 0; i < 256; i++) PERM[i + 256] = PERM[i];

/** Smooth 2D value noise, -1..1, cell size 1. salt: which of the fields. */
function vnoise(x, z, salt) {
  const fx0 = Math.floor(x), fz0 = Math.floor(z), fx = x - fx0, fz = z - fz0;
  const ix = (fx0 + salt * 57) & 255, iz = (fz0 + salt * 101) & 255;
  const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const p0 = PERM[ix], p1 = PERM[ix + 1];
  const a = VAL[PERM[p0 + iz]], b = VAL[PERM[p1 + iz]], c = VAL[PERM[p0 + iz + 1]], d = VAL[PERM[p1 + iz + 1]];
  const ab = a + (b - a) * sx;
  return ab + ((c + (d - c) * sx) - ab) * sz;
}

const D = [0, 0, 0], ROOFS = new Set([1]);   // MAT.roof (wash-material.js, not imported: this file stays plain numbers)
/** The displacement at a point, into `out` ([dx, dy, dz]). groundY: the building's ground. */
export function handField(x, y, z, groundY, out = [0, 0, 0]) {
  const s = S();
  const h = y - groundY;
  const lw = 1 / s.leanWave, sw = 1 / s.sagWave;
  const lx = vnoise(x * lw, z * lw, 11) * s.lean, lz = vnoise(x * lw + 31.7, z * lw - 17.3, 23) * s.lean;
  const ramp = h <= 0 ? 0 : h >= s.sagRamp ? 1 : h / s.sagRamp;
  const g = (vnoise(x * sw, z * sw, 37) * 0.75 + vnoise(x * sw * 2.3 + 5.1, z * sw * 2.3, 41) * 0.25) * s.sag;
  out[0] = h * lx; out[1] = ramp * g; out[2] = h * lz;
  return out;
}

/**
 * The same field for one building, cheaper: the slow lean field taken as a plane over the building (its value and slope at
 * the building's middle; over 10 m that differs from the field itself by millimetres, so neighbours still meet).
 */
function fieldFor(P, groundY) {
  const s = S();
  let cx = 0, cz = 0;
  const n = P.length / 3;
  for (let i = 0; i < P.length; i += 3) { cx += P[i]; cz += P[i + 2]; }
  cx /= n || 1; cz /= n || 1;
  const lw = 1 / s.leanWave, sw = 1 / s.sagWave, e = 1;
  const LX = (x, z) => vnoise(x * lw, z * lw, 11) * s.lean, LZ = (x, z) => vnoise(x * lw + 31.7, z * lw - 17.3, 23) * s.lean;
  const lx0 = LX(cx, cz), lxX = (LX(cx + e, cz) - LX(cx - e, cz)) / (2 * e), lxZ = (LX(cx, cz + e) - LX(cx, cz - e)) / (2 * e);
  const lz0 = LZ(cx, cz), lzX = (LZ(cx + e, cz) - LZ(cx - e, cz)) / (2 * e), lzZ = (LZ(cx, cz + e) - LZ(cx, cz - e)) / (2 * e);
  const ramp = 1 / s.sagRamp, sag = s.sag;
  return (x, y, z, out) => {
    const h = y - groundY, dx = x - cx, dz = z - cz;
    out[0] = h * (lx0 + lxX * dx + lxZ * dz);
    out[2] = h * (lz0 + lzX * dx + lzZ * dz);
    if (h <= 0) { out[1] = 0; return out; }
    const r = h * ramp;
    out[1] = (r >= 1 ? 1 : r) * (vnoise(x * sw, z * sw, 37) * 0.75 + vnoise(x * sw * 2.3 + 5.1, z * sw * 2.3, 41) * 0.25) * sag;
    return out;
  };
}

/**
 * Bend a built record in place (positions, normals, ink edges, instanced pieces). Pure function of position: the far and the
 * near house bend alike, and neighbours meet.
 * @param {{positions:Float32Array, normals:Float32Array, edges:Array, pieces:Object}} rec
 * @param {number} groundY
 * @returns {typeof rec}
 */
export function bendBuilding(rec, groundY) {
  if (!S().on || !rec?.positions?.length) return rec;
  const P = rec.positions, N = rec.normals, H = rec.heights, M = rec.mats, f = fieldFor(P, groundY), d = D;
  for (let i = 0; i < P.length; i += 3) {
    f(P[i], P[i + 1], P[i + 2], d);
    P[i] += d[0]; P[i + 1] += d[1]; P[i + 2] += d[2];
    if (H && H[i / 3] > 0) H[i / 3] = Math.max(0, H[i / 3] + d[1]);   // still metres over the ground: a string course painted by it runs on over the wall's pieces
  }
  // (a face turned by under two degrees keeps the one it had, which all the pieces of a wall share: what the wash lays along
  // a wall is measured by it, and jumped from piece to piece)
  // fresh face normals, so a slope that now folds a little shades a little differently on each side of the fold
  if (N) {
    for (let i = 0; i + 8 < P.length; i += 9) {
      const ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2];
      const bx = P[i + 6] - P[i], by = P[i + 7] - P[i + 1], bz = P[i + 8] - P[i + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (l < 1e-9) continue;
      if (nx * N[i] + ny * N[i + 1] + nz * N[i + 2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      if (M && ROOFS.has(M[i / 3])) continue;   // round 4: a roof slope that dips keeps the normal it was laid with: it is one wash, and the shader tells slopes apart by it
      nx /= l; ny /= l; nz /= l;
      if (nx * N[i] + ny * N[i + 1] + nz * N[i + 2] > 0.9994) continue;
      for (let k = 0; k < 9; k += 3) { N[i + k] = nx; N[i + k + 1] = ny; N[i + k + 2] = nz; }
    }
  }
  for (const e of rec.edges ?? []) {
    f(e[0], e[1], e[2], d); e[0] += d[0]; e[1] += d[1]; e[2] += d[2];
    f(e[3], e[4], e[5], d); e[3] += d[0]; e[4] += d[1]; e[5] += d[2];
  }
  // instanced pieces: records of 19 floats, the matrix's translation at 12..14
  for (const list of Object.values(rec.pieces ?? {})) {
    if (!Array.isArray(list)) continue;
    for (let r = 0; r + 18 < list.length; r += 19) {
      f(list[r + 12], list[r + 13], list[r + 14], d);
      list[r + 12] += d[0]; list[r + 13] += d[1]; list[r + 14] += d[2];
    }
  }
  for (const o of rec.openings ?? []) if (Array.isArray(o.center)) {
    f(o.center[0], o.center[1], o.center[2], d);
    o.center = [o.center[0] + d[0], o.center[1] + d[1], o.center[2] + d[2]];
  }
  return rec;
}

/**
 * A lot's ring with each exposed convex corner (neither wall at it shared nor tight) pulled inwards by up to LOOK.shape.corner,
 * along a direction a little off its bisector: the corner is no longer square, and the house only shrinks, so it never
 * reaches a neighbour. Seeded by the corner's position.
 * @param {number[][]} ring [x, z], town-local metres
 * @param {{shared?:number[], tight?:number[]}} lot
 * @returns {number[][]}
 */
export function jitterLot(ring, lot) {
  const s = S();
  if (!s.on || !s.corner || ring.length < 3) return ring;
  const n = ring.length, busy = new Set([...(lot.shared ?? []), ...(lot.tight ?? [])]);
  let area = 0;
  for (let i = 0; i < n; i++) area += ring[i][0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * ring[i][1];
  const sg = Math.sign(area) || 1;
  return ring.map((p, i) => {
    const prev = (i + n - 1) % n;
    if (busy.has(i) || busy.has(prev)) return p;
    const a = ring[prev], c = ring[(i + 1) % n];
    const e1 = [p[0] - a[0], p[1] - a[1]], e2 = [c[0] - p[0], c[1] - p[1]];
    const l1 = Math.hypot(...e1), l2 = Math.hypot(...e2);
    if (l1 < 2 || l2 < 2) return p;                                         // a short wall keeps its corner
    if ((e1[0] * e2[1] - e1[1] * e2[0]) * sg <= 0) return p;                  // reflex or straight: left alone
    // pull along one of the two walls (so the corner's angle changes, the walls stay straight), by a share of the shorter wall
    const t = hash01(p[0], p[1], 3), k = s.corner * (0.35 + 0.65 * hash01(p[0], p[1], 5)) * Math.min(1, Math.min(l1, l2) / 8);
    const along = t < 0.5 ? [-e1[0] / l1, -e1[1] / l1] : [e2[0] / l2, e2[1] / l2];
    return [p[0] + along[0] * k, p[1] + along[1] * k];
  });
}

/** A factor for an eave's overhang, 1 - LOOK.shape.overhang .. 1.12, seeded by the lot and the edge (a little more at most: a
 *  neighbour within the plain overhang is already marked tight, and gets none). */
export const overK = (seed, edge) => (S().on ? 1 - S().overhang + hash01(seed ?? 1, edge, 9) * (S().overhang + 0.12) : 1);

/**
 * A window's small differences, seeded by where it stands: [dWidth, dHeight, dFoot] in metres.
 * @param {number} x @param {number} y @param {number} z @param {number} w nominal width @param {number} h nominal height
 */
export function openingJitter(x, y, z, w, h) {
  if (!S().on || !S().openings) return [0, 0, 0];
  return [
    (hash01(x, z, 13 + Math.round(y)) * 2 - 1) * 0.09 * w,
    (hash01(x, z, 17 + Math.round(y)) * 2 - 1) * 0.1 * h,
    (hash01(x, z, 19 + Math.round(y)) * 2 - 1) * 0.17,
  ];
}

// ---- round 4: no two neighbours alike ----------------------------------------------------------------------------------
/** A seeded stream of a house's own, apart from the ones its other choices come from: () => 0..1. */
export const ownStream = (seed, salt) => {
  let s = (((seed ?? 1) >>> 0) ^ (Math.imul(salt, 2654435761) >>> 0)) >>> 0 || 1;
  const next = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  next(); next();
  return next;
};

const mix3 = (c, t, k) => { const o = c.clone(); o.r += (t[0] - o.r) * k; o.g += (t[1] - o.g) * k; o.b += (t[2] - o.b) * k; return o; };
/**
 * A tiled roof's age, by its house: as fired, weathered and brown, bleached pale, or laid anew and stronger in colour. A slate
 * roof only goes lighter or darker. Linear colours in and out.
 * @param {import('three').Color} c @param {number} r 0..1
 */
export function agedRoof(c, r) {
  if (!S().on) return c;
  if (c.b > c.r) return c.clone().multiplyScalar(0.82 + 0.36 * r);
  // (check 60, Astra on Paris, Rome and Constantinople: roof after roof of one orange, where an illustrator treats each apart)
  if (r < 0.15) return mix3(c, [0.36, 0.165, 0.095], 0.50 + 1.2 * r);        // old and burnt: brown
  if (r < 0.28) return mix3(c, [0.42, 0.30, 0.17], 0.42 + (r - 0.15));       // moss and soot in it: a greyed olive brown
  if (r < 0.46) return mix3(c, [0.90, 0.66, 0.45], 0.45 + (r - 0.28));       // bleached
  if (r < 0.60) return mix3(c, [0.78, 0.22, 0.09], 0.42);                    // new tiles
  return c.clone().multiplyScalar(0.88 + (r - 0.60) * 0.5);
}

/** How many straight pieces a long level edge of a near roof is laid in, so that it can dip and rise (bendBuilding). */
export const sagPieces = (len) => (S().on && len > 5 ? Math.min(6, Math.ceil(len / 3.6)) : 1);
/** The points between a and b (any arrays or {x, z, d} records are the caller's: this gives the shares 0..1). */
export const sagShares = (len) => { const k = sagPieces(len); return Array.from({ length: k - 1 }, (_, i) => (i + 1) / k); };

/**
 * The covered walks along a street (plan.json, a row of columns under a lean-to roof): the plan gives them all one pitch, one
 * height and one colour. Each gets its own, by its number: the slope of its roof, a hand's breadth of height, the age of its tiles.
 */
export function variedPortico(mon, seed) {
  if (!S().on || !mon?.parts || !mon.parts.some((p) => p.t === 'cols') || !mon.parts.some((p) => p.roof === 'lean' && p.la > 15)) return mon;
  const r = ownStream(seed, 61), rise = 0.78 + 0.6 * r(), dy = (r() - 0.5) * 0.7, k = r();
  const tone = (hex) => {
    const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255], t = k < 0.35 ? [150, 108, 78] : k < 0.65 ? [226, 178, 128] : c, m = 0.45;
    return `#${c.map((v, i) => Math.round(v + (t[i] - v) * m).toString(16).padStart(2, '0')).join('')}`;
  };
  return { ...mon, parts: mon.parts.map((p) => (p.t === 'cols' && p.y0 < 0.5 ? { ...p, y1: p.y1 + dy }
    : p.roof === 'lean' && p.la > 15 ? { ...p, y0: p.y0 + dy, y1: p.y1 + dy, rise: p.rise * rise, over: (p.over ?? 0.3) * (1 + 0.6 * k), rc: p.rc ? tone(p.rc) : p.rc } : p)) };
}
