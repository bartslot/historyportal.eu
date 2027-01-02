import * as THREE from 'three';
import { seeded } from './house-kit.js';
import { LEAF, SPECIES } from './leaf-material.js';

// Plants for leaf-material.js, made at load from a few numbers and a seed, 1 m tall (an instance scales by its height).
// The crown is a smooth union of ellipsoids (metaballs). It is star-shaped about its middle, so its surface is found by
// walking out along a ray from there: no marching cubes, and the same walk seats the leaf clumps on it.

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };

/** Smooth union of ellipsoids {c, r}: negative inside. Not an exact distance, but its sign and gradient are what is used. */
export function crownField(balls, blend) {
  return (p) => {
    let sum = 0;
    for (const { c, r } of balls) {
      const q = Math.hypot((p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]);
      sum += Math.exp(-(q - 1) * Math.min(r[0], r[1], r[2]) / blend);
    }
    return -Math.log(Math.max(sum, 1e-300)) * blend;
  };
}

/** Where a ray from `o` along `d` leaves the crown (the last crossing out from it), or null. */
export function surfaceAt(field, o, d, far) {
  let lo = 0, hi = far;
  if (field(add(o, d, hi)) < 0) return add(o, d, hi);
  const N = 24;
  for (let i = N - 1; i >= 0; i--) { const t = (far * i) / N; if (field(add(o, d, t)) < 0) { lo = t; break; } hi = t; }
  for (let i = 0; i < 10; i++) { const m = (lo + hi) / 2; if (field(add(o, d, m)) < 0) lo = m; else hi = m; }
  return add(o, d, (lo + hi) / 2);
}

const normalAt = (field, p, e = 0.004) => unit([0, 1, 2].map((i) => {
  const a = [...p], b = [...p]; a[i] += e; b[i] -= e;
  return field(a) - field(b);
}));

function plantBuilder() {
  const lists = Object.fromEntries(Object.values(LEAF).map((k) => [k, { pos: [], nor: [], card: [], tone: [], idx: [] }]));
  const vert = (L, p, n, card, tone) => { L.pos.push(...p); L.nor.push(...n); L.card.push(...card); L.tone.push(...tone); return L.pos.length / 3 - 1; };
  /** a clump (or its ink, or a mark) that faces the eye */
  const card = (kind, p, n, r, tone, seed, species) => {
    const L = lists[kind];
    const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => vert(L, p, n, [x, y, r, kind], [tone, seed, species]));
    L.idx.push(v[0], v[1], v[2], v[0], v[2], v[3]);
  };
  /** a limb along points [{p, r}], in ink and in wash (species: the row that colours it, bark unless said) */
  const limb = (pts, tone, seed, species = SPECIES.bark) => {
    for (const kind of [LEAF.limbInk, LEAF.limb]) {
      const L = lists[kind];
      let along = 0, was = null;
      pts.forEach(({ p, r }, i) => {
        if (i) along += Math.hypot(...add(p, pts[i - 1].p, -1));
        const t = unit(add(pts[Math.min(i + 1, pts.length - 1)].p, pts[Math.max(i - 1, 0)].p, -1));
        const v = [-1, 1].map((x) => vert(L, p, t, [x, along * 40, r, kind], [tone, seed, species]));
        if (was) L.idx.push(was[0], was[1], v[1], was[0], v[1], v[0]);
        was = v;
      });
    }
  };
  /** a twig: one ribbon of pen, that shows through the shaded foot of the crown and fades out in the leaves */
  const twig = (pts, seed) => {
    const L = lists[LEAF.twig];
    let was = null;
    pts.forEach(({ p, r }, i) => {
      const t = unit(add(pts[Math.min(i + 1, pts.length - 1)].p, pts[Math.max(i - 1, 0)].p, -1));
      const v = [-1, 1].map((x) => vert(L, p, t, [x, 0, r, LEAF.twig], [1 - i / (pts.length - 1), seed, SPECIES.bark]));
      if (was) L.idx.push(was[0], was[1], v[1], was[0], v[1], v[0]);
      was = v;
    });
  };
  const body = (pts, tris, tone, species) => {
    const L = lists[LEAF.body];
    const v = pts.map(({ p, n }) => vert(L, p, n, [0, 0, 0.01, LEAF.body], [tone(p, n), 0, species]));
    for (const t of tris) L.idx.push(v[t[0]], v[t[1]], v[t[2]]);
  };
  const finish = () => {
    const order = [LEAF.limbInk, LEAF.ink, LEAF.limb, LEAF.body, LEAF.wash, LEAF.twig, LEAF.mark].map((k) => lists[k]);
    const g = new THREE.BufferGeometry();
    const all = (key) => new Float32Array(order.flatMap((L) => L[key]));
    g.setAttribute('position', new THREE.BufferAttribute(all('pos'), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(all('nor'), 3));
    g.setAttribute('aCard', new THREE.BufferAttribute(all('card'), 4));
    g.setAttribute('aTone', new THREE.BufferAttribute(all('tone'), 3));
    const index = [];
    let base = 0;
    for (const L of order) { for (const i of L.idx) index.push(base + i); base += L.pos.length / 3; }
    g.setIndex(index);
    g.userData.triangles = index.length / 3;
    g.userData.height = 1;
    return g;
  };
  return { card, limb, twig, body, finish };
}

/**
 * Dress a crown: the body, its clumps in ink and in wash, and the pen marks on them.
 * o: field, centre, reach (longest ray), size (clump radius), gap (between clumps, in radii), net [rings, sides] of the body,
 *    axis: [y0, y1] of a tall crown whose clumps are found level from its axis, tone(p, n) 0..1, marks(tone, p): the chance of a
 *    leaf mark on a clump, sink: how far the clumps sit inside the skin (big far ones, so the outline stays the near one's), taper(p): smaller clumps there, species
 */
function dressCrown(B, given, rand) {
  const o = given.speck ? { ...given, size: given.size * 1.55, net: [3, Math.max(4, given.net[1] - 3)], tries: 260 } : given;
  // the body: a net of rings, a little inside the clumps
  const [rows, cols] = o.net, pts = [], tris = [], spread = o.flat ?? 1;
  for (let i = 0; i <= rows; i++) for (let j = 0; j < cols; j++) {
    const h = i / rows, a = (j / cols) * 6.283, up = Math.cos(h * Math.PI), out = Math.sin(h * Math.PI) * spread + 1e-4;
    const s = o.axis ? surfaceAt(o.field, [0, o.axis[1] + (o.axis[0] - o.axis[1]) * h, 0], [Math.cos(a), 0, Math.sin(a)], 0.2)
      : surfaceAt(o.field, o.centre, unit([Math.cos(a) * out, up, Math.sin(a) * out]), o.reach);
    const n = normalAt(o.field, s);
    pts.push({ p: add(s, n, -(o.inset ?? 0.75) * o.size), n });
    if (i) { const k = (i - 1) * cols, l = i * cols, m = (j + 1) % cols; tris.push([k + j, l + j, l + m], [k + j, l + m, k + m]); }
  }
  if (!o.open) B.body(pts, tris, o.tone, o.species);     // an open crown (an olive) has none: the sky shows between its clumps
  // clumps: walk many directions, keep a point when it is far enough from those kept
  const tries = o.tries ?? 5000, kept = [];
  for (let i = 0; i < tries; i++) {
    const y = 1 - 2 * rand(), a = rand() * 6.283, h = Math.sqrt(1 - y * y);
    const dir = o.axis ? unit([Math.cos(a), 0.25, Math.sin(a)]) : unit([Math.cos(a) * h * (o.flat ?? 1), y, Math.sin(a) * h * (o.flat ?? 1)]);
    const p = surfaceAt(o.field, o.axis ? [0, o.axis[0] + (o.axis[1] - o.axis[0]) * (i ? rand() : 1), 0] : o.centre, dir, o.axis ? 0.2 : o.reach);
    const r = o.size * (0.65 + 0.8 * rand() * rand() + 0.15 * rand()) * (o.taper ? o.taper(p) : 1);
    if (kept.some((k) => Math.hypot(k.p[0] - p[0], k.p[1] - p[1], k.p[2] - p[2]) < (k.r + r) * 0.5 * o.gap)) continue;
    const n = normalAt(o.field, p);
    kept.push({ p: add(p, n, -(o.sink ?? 0)), r, n, seed: rand() });
  }
  for (const k of kept) {
    const t = o.tone(k.p, k.n);
    B.card(LEAF.ink, k.p, k.n, k.r, t, k.seed, o.species);
    B.card(LEAF.wash, k.p, k.n, k.r, t, k.seed, o.species);
  }
  // the leaf marks of the pen (the hatching in the shade is drawn by the material)
  if (o.marks) for (const k of kept) {
    const t = o.tone(k.p, k.n);
    if (rand() > o.marks(t, k.p)) continue;
    B.card(LEAF.mark, add(k.p, [rand() - 0.5, rand() - 0.5, rand() - 0.5], k.r), k.n, k.r * (0.25 + 0.4 * rand()), t, rand(), o.species);
  }
  return kept;
}

const curve = (a, c, b, r0, r1, n) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  return { p: [0, 1, 2].map((k) => (1 - t) * (1 - t) * a[k] + 2 * (1 - t) * t * c[k] + t * t * b[k]), r: r0 + (r1 - r0) * t };
});

const turn = (v, k, a) => {                                          // v turned by a about the unit axis k
  const c = Math.cos(a), s = Math.sin(a), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c);
  return [v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d, v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d, v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d];
};
const heading = (azimuth, rise) => [Math.cos(azimuth) * Math.cos(rise), Math.sin(rise), Math.sin(azimuth) * Math.cos(rise)];

/**
 * A bough: from a, leaving along da, to b, arriving along db. One smooth curve, so its turn is spread over all of its length;
 * sway: how far it wanders off that curve, one way and then the other, as a vector.
 */
function bough(a, da, b, db, r0, r1, sway = [0, 0, 0]) {
  const h = 0.36 * Math.hypot(...add(b, a, -1)), p1 = add(a, da, h), p2 = add(b, db, -h);
  return {
    r0, r1,
    at: (t) => { const u = 1 - t; const w = Math.sin(t * 6.283) * (1 - 0.4 * t); return [0, 1, 2].map((i) => u * u * u * a[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * b[i] + w * sway[i]); },
    along: (t) => { const u = 1 - t; return unit([0, 1, 2].map((i) => u * u * (p1[i] - a[i]) + 2 * u * t * (p2[i] - p1[i]) + t * t * (b[i] - p2[i]))); },
    r: (t) => r0 + (r1 - r0) * t,
  };
}
/** Its points, n pieces. */
export const boughPoints = (w, n) => Array.from({ length: n + 1 }, (_, i) => ({ p: w.at(i / n), r: w.r(i / n) }));

/**
 * The wood of an umbrella pine, grown by the rule of our Blender trees (tools/artkit/blender/trees.py, Weber and Penn's
 * model): a stem gives off its branches one at a time, each higher up than the last and turned some 140 degrees round
 * the stem from it, so they come on one side and then the other and never two from one place; a branch leaves at an angle
 * and spreads its bend over its whole length. Three orders: limbs on the stem, boughs on a limb, twigs on a bough.
 * o: R, lean, foot(x, z) the crown's underside, inside(p) a point drawn into the crown, rnd
 * @returns {Array<{order:number, from:object|null, t:number, wood:object}>} from: the branch it grows on, t: where along it
 */
export function pineWood({ R, lean, foot, inside, seed, rnd }) {
  const out = [], v = (x) => 1 + x * (2 * rnd() - 1);
  const sway = (l) => { const a = rnd() * 6.283; return [Math.cos(a) * l, 0.6 * (rnd() - 0.5) * l, Math.sin(a) * l]; };
  const grow = (order, from, t, wood) => { const b = { order, from, t, wood }; out.push(b); return b; };
  const a0 = rnd() * 6.283, two = seed % 2 === 1;
  const stems = two ? [a0, a0 + Math.PI] : [a0];
  for (const [k, sa] of stems.entries()) {
    // the stem leans a little, then runs on up into the crown as its leader
    const top = [lean + Math.cos(sa) * R * (two ? 0.36 : 0.16), 0.775, Math.sin(sa) * R * (two ? 0.36 : 0.16)];
    const base = two ? [Math.cos(sa) * 0.045, -0.03, Math.sin(sa) * 0.045] : [0, -0.03, 0];
    const stem = grow(0, null, 0, bough(base, heading(sa + 2.2, 1.45), top, heading(sa, 1.0), two ? 0.0225 : 0.028, 0.0075, sway(0.022)));
    const n = two ? 4 : 6;
    // the first limb of a pair of stems leaves outwards; every next one some 140 degrees on round the stem
    let a = sa + (two ? 0.5 * (rnd() - 0.5) : rnd() * 6.283);
    for (let i = 0; i < n; i++) {
      const h = i / (n - 1), t = 0.64 + 0.025 * k + (two ? 0.23 : 0.24) * h + 0.014 * rnd();
      const p = stem.wood.at(t), low = Math.sqrt(1 - h);
      // low limbs are long and spread wide under the rim, high ones short and steeper
      const d = R * (0.42 + 0.36 * low) * v(0.08), e = [lean + Math.cos(a) * d + (two ? p[0] - lean : 0) * 0.55, 0, Math.sin(a) * d + (two ? p[2] : 0) * 0.55];
      const reach = Math.hypot(e[0] - lean, e[2]), cap = Math.min(1, (R * 0.8) / reach); e[0] = lean + (e[0] - lean) * cap; e[2] *= cap;
      e[1] = foot(e[0], e[2]) - 0.004;
      const az = Math.atan2(e[2] - p[2], e[0] - p[0]), r = stem.wood.r(t);
      const limb = grow(1, stem, t, bough(p, heading(az + 0.5 * (rnd() - 0.5), 0.72 + 0.25 * h), e, heading(az + 0.5 * (rnd() - 0.5), 0.15 + 0.35 * h), r * (0.86 - 0.12 * h), 0.0042, sway(0.02 * Math.hypot(...add(e, p, -1)))));
      sprout(limb, i < 2 ? 5 : 4);
      a += 2.44 * v(0.12);
    }
    sprout(stem, 3, 0.9);
  }
  // boughs along a limb, now left, now right, each with its twigs in the same way
  function sprout(limb, n, first = 0.4) {
    let side = rnd() < 0.5 ? -1 : 1;
    for (let i = 0; i < n; i++, side = -side) {
      const t = first + (0.97 - first) * (i + 0.25 * rnd()) / (n - 0.4), p = limb.wood.at(t), d = limb.wood.along(t);
      const out2 = unit(turn([d[0], 0, d[2]], [0, 1, 0], side * 0.72 * v(0.2))), len = R * (0.34 - 0.14 * t) * v(0.18);
      const e = add(p, out2, len);
      e[1] = foot(e[0], e[2]) + 0.012;
      const dir = unit([out2[0], 0.55, out2[2]]), end = inside(e);
      const b = grow(2, limb, t, bough(p, unit(mix(d, dir, 0.55)), end, unit(add(unit(add(end, p, -1)), [0, 0.35, 0])), Math.min(limb.wood.r(t) * 0.72, 0.0075), 0.0020));
      twigs(b, 4);
    }
  }
  function twigs(w, n, first = 0.38) {
    let side = rnd() < 0.5 ? -1 : 1;
    for (let i = 0; i < n; i++, side = -side) {
      const t = first + (1 - first) * i / (n - 0.6), p = w.wood.at(t), d = w.wood.along(t);
      const o = unit(turn([d[0], 0, d[2]], [0, 1, 0], side * 0.6 * v(0.3))), e = inside(add(p, [o[0], 1.0 * v(0.3), o[2]], 0.062 * v(0.3)));
      grow(3, w, t, bough(p, unit(mix(d, unit(add(e, p, -1)), 0.6)), e, unit(add(unit(add(e, p, -1)), [0, 0.3, 0])), Math.min(w.wood.r(t) * 0.7, 0.0018), 0.0006));
    }
  }
  return out;
}

/**
 * An umbrella pine. seed: its own crown, fork and lean. level: 0 close by; 1 fewer, bigger clumps and no marks, the same
 * limbs; 2 a sketch for a tree a hundred pixels tall at most: some eighty clumps on the stem and its boughs; 3 a speck for one of
 * forty at most, a third of that (seen from high up the trees took a fifth of the frame: Mac, check 50).
 */
export function pineGeometry(seed = 0, level = 0) {
  const far = level > 0, sketch = level > 1, speck = level > 2;
  const rand = seeded(4242 + seed * 101);
  const B = plantBuilder();
  const R = 0.44 + 0.04 * rand(), cy = 0.80, lean = 0.03 * (rand() - 0.5);
  // the umbrella is a lens: one broad flat ball, a ring of balls at the rim, a few on the top
  const balls = [{ c: [lean, cy, 0], r: [R * 0.72, 0.07, R * 0.72] }];
  const n = 8, a0 = rand() * 6.283;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i + 0.35 * (rand() - 0.5)) / n * 6.283, d = R * (0.58 + 0.12 * rand());
    balls.push({ c: [lean + Math.cos(a) * d, cy - 0.018 - 0.025 * rand(), Math.sin(a) * d], r: [R * 0.33, 0.04 + 0.018 * rand(), R * 0.33] });
  }
  for (let i = 0; i < 4; i++) {
    const a = a0 + i * 1.7 + rand(), d = R * 0.38 * rand();
    balls.push({ c: [lean + Math.cos(a) * d, cy + 0.056, Math.sin(a) * d], r: [R * 0.32, 0.052, R * 0.34] });
  }
  const union = crownField(balls, 0.014), centre = [lean, cy + 0.02, 0];
  // the underside is hollow: it arches up from the rim to the middle, so the boughs and twigs show
  const foot = (x, z) => cy - 0.012 - 0.062 * Math.pow(Math.hypot(x - lean, z) / R, 2);
  const under = (p) => foot(p[0], p[2]) + 0.012 * Math.sin(p[0] * 23 + seed) * Math.sin(p[2] * 21 + 2 * seed) - p[1];
  const field = (p) => { const a = union(p), b = under(p), h = Math.max(0, 0.03 - Math.abs(a - b)) / 0.03; return Math.max(a, b) + h * h * 0.0075; };
  // olive patches run through the yellow-green, over the top as well
  const patch = (p) => Math.sin(p[0] * 15 + seed * 2 + 3 * p[2]) * Math.sin(p[2] * 13 + seed + 4 * p[1]) + 0.6 * Math.sin(p[0] * 31 + 1) * Math.sin(p[2] * 34 + 9 * p[1] + seed);
  const tone = (p, nr) => {
    const h = Math.max(0, (p[1] - foot(p[0], p[2]) + 0.02) / (cy + 0.15 - foot(p[0], p[2])));
    return Math.max(0.05, Math.min(1, 0.30 + 0.52 * Math.pow(h, 0.8) + 0.08 * nr[1] + 0.17 * patch(p)));
  };
  dressCrown(B, { speck, field, centre, reach: 0.6, size: sketch ? 0.095 : far ? 0.044 : 0.031, sink: sketch ? 0.03 : far ? 0.012 : 0, gap: sketch ? 1.2 : far ? 1.05 : 0.95, net: sketch ? [4, 8] : far ? [6, 10] : [10, 20], tone, species: SPECIES.pine, tries: sketch ? 500 : far ? 1500 : 5000, flat: 3,
    marks: far ? null : (t) => 0.3 - 0.2 * t }, rand);

  // an end in the leaves: pulled in until it is well inside the crown
  const inside = (p) => { let q = [p[0], Math.min(p[1], cy + 0.055), p[2]]; for (let k = 0; k < 14 && field(q) > -0.01; k++) q = mix(q, [lean, cy + 0.01, 0], 0.07); return q; };
  // the same wood at every level, so a tree keeps its shape; further off in fewer pieces and without twigs (they broke up into loose strokes on the leaves), and as a sketch without its boughs
  const wood = seeded(9001 + seed * 37), pieces = [[9, 7, 4, 3], [6, 5, 3, 0], [3, 2, 0, 0]][Math.min(level, 2)];
  const grown = pineWood({ R, lean, foot, inside, seed, rnd: wood });
  // where a bough goes up into the leaves (1: nowhere)
  const dips = new Map(grown.filter((b) => b.order === 2).map((b) => {
    let t = 0;
    while (t < 1 && b.wood.at(t)[1] < foot(b.wood.at(t)[0], b.wood.at(t)[2]) - 0.004) t += 0.05;
    return [b, Math.min(1, t)];
  }));
  for (const branch of grown) {
    const { order, wood: w, from } = branch, n = pieces[order], seedOf = (w.r0 * 977) % 1;
    if (!n) continue;
    if (order < 3) B.limb(boughPoints(w, n), order ? 0.54 : 0.58, seedOf);
    // the pen follows a bough on through the shaded leaves, and the twigs that leave it there: never a twig on its own
    if (!far && order === 2 && dips.get(branch) < 0.95) {
      const d = dips.get(branch);
      B.twig(boughPoints({ at: (u) => w.at(d + (1 - d) * u), r: (u) => 0.0024 - 0.0017 * u }, n), seedOf);
    }
    if (order === 3 && from.order === 2) B.twig(boughPoints(w, n), seedOf);
  }
  return B.finish();
}

/** A cypress: a slim flame of tufts, drawn to a point. */
export function cypressGeometry(seed = 0, level = 0) {
  const far = level > 0, sketch = level > 1, speck = level > 2;
  const rand = seeded(777 + seed * 53);
  const B = plantBuilder();
  const W = 0.056 + 0.01 * rand(), balls = [];
  for (let i = 0; i < 9; i++) {
    const h = i / 8, w = W * Math.pow(Math.sin(Math.PI * Math.pow(0.1 + 0.88 * h, 0.55)), 0.8), a = rand() * 6.283;
    balls.push({ c: [Math.cos(a) * w * 0.14, 0.1 + 0.8 * h, Math.sin(a) * w * 0.14], r: [w, 0.1, w] });
  }
  const field = crownField(balls, 0.008);
  const tone = (p, n) => Math.max(0, Math.min(1, 0.3 + 0.3 * p[1] + 0.2 * (n[1] + 0.2) + 0.12 * Math.sin(p[1] * 37 + Math.atan2(p[2], p[0]) * 3)));
  // seated from the axis, not from one middle: each clump walks out level from its own height
  dressCrown(B, { speck, field, centre: [0, 0.5, 0], axis: [0.05, 0.96], reach: 0.55, size: sketch ? 0.075 : far ? 0.05 : 0.033, taper: (p) => 1 - 0.62 * Math.max(0, (p[1] - 0.55) / 0.45), gap: sketch ? 0.95 : far ? 0.74 : 0.72, net: sketch ? [5, 5] : far ? [7, 6] : [14, 9], inset: far ? 0.05 : 0.35, tone, species: SPECIES.cypress, tries: far ? 500 : 3000, marks: () => (far ? 0 : 0.12) }, rand);
  B.limb([{ p: [0, -0.03, 0], r: 0.014 }, { p: [0, 0.09, 0], r: 0.012 }], 0.4, rand());
  return B.finish();
}

/** A garden bush, 1 m tall and about as wide; tree: a small tree, its crown on a forked stem. far: a dozen big clumps. */
export function bushGeometry(seed = 0, tree = false, far = false) {
  const rand = seeded(1777 + seed * 71 + (tree ? 13 : 0));
  const B = plantBuilder();
  const y0 = tree ? 0.42 : 0.0, H = 1 - y0, R = tree ? 0.27 : 0.5, balls = [];
  const n = tree ? 7 : 6, a0 = rand() * 6.283;
  balls.push({ c: [0, y0 + H * 0.45, 0], r: [R * 0.42, H * 0.36, R * 0.42] });
  for (let i = 0; i < n; i++) {                                   // clumps leaning out, each at its own height
    const a = a0 + i * 2.4, d = R * (0.52 + 0.22 * rand()), y = y0 + H * (0.2 + 0.42 * rand());
    balls.push({ c: [Math.cos(a) * d, y, Math.sin(a) * d], r: [R * (0.2 + 0.12 * rand()), H * (0.13 + 0.08 * rand()), R * (0.2 + 0.12 * rand())] });
  }
  balls.push({ c: [R * 0.2 * (rand() - 0.5), y0 + H * 0.82, 0], r: [R * 0.18, H * 0.15, R * 0.18] });
  const field = crownField(balls, 0.012);
  const tone = (p, nr) => Math.max(0, Math.min(1, 0.18 + 0.62 * (p[1] - y0) / H + 0.26 * nr[1]));
  dressCrown(B, { field, centre: [0, y0 + H * 0.45, 0], reach: 1.1, size: (tree ? 0.075 : 0.12) * (far ? 1.75 : 1), gap: far ? 1.1 : 0.95, net: far ? [4, 6] : [8, 12], tone, species: SPECIES.bush, tries: far ? 300 : 1800 }, rand);
  if (tree) for (let i = 0; i < (far ? 1 : 4); i++) {
    const a = a0 + i * 1.6, c = [0.01, 0.3, 0];
    B.limb(i ? curve(c, [Math.cos(a) * 0.09, 0.36, Math.sin(a) * 0.09], [Math.cos(a) * 0.15, y0 + H * 0.3, Math.sin(a) * 0.15], 0.012, 0.004, 4)
      : curve([0, -0.03, 0], [0.015, 0.15, 0], [0.0, y0 + H * 0.4, 0], 0.018, 0.009, 4), 0.55, rand());
  }
  return B.finish();
}

// ---- The trees of the other cities (2026-12-22): Babylon, Baghdad, Cairo and Alexandria want date palms, the towns of
// Europe their planes, limes and oaks, poplars, olives and orange trees; Egypt its sycamore figs and tamarisks. Drawn as the
// pine is: a metaball crown dressed with clumps in ink and wash, the wood grown by the same rule.

/**
 * The wood of a tree with a round crown, by the rule of pineWood (and of tools/artkit/blender/trees.py): each stem gives off
 * its limbs one at a time, each higher than the last and some 140 degrees round the stem from it; a limb gives off its boughs
 * now left, now right; every bough spreads its bend over its whole length.
 * o: stems [{base, top, r0, r1}], limbs (per stem), from, to (where on a stem they leave), end(az, h, stem) the point in the
 *    crown a limb makes for, boughs (per limb), inside(p) a point drawn into the crown, rnd, sway (how far a stem wanders off its line)
 * @returns {Array<{order:number, from:object|null, t:number, wood:object}>} as pineWood
 */
export function crownWood({ stems, limbs, from, to, end, boughs = 2, inside, rnd, sway = 0.015 }) {
  const out = [], v = (x) => 1 + x * (2 * rnd() - 1);
  const swayOf = (l) => { const a = rnd() * 6.283; return [Math.cos(a) * l, 0.4 * (rnd() - 0.5) * l, Math.sin(a) * l]; };
  const grow = (order, src, t, wood) => { const b = { order, from: src, t, wood }; out.push(b); return b; };
  stems.forEach((s, k) => {
    const dir = unit(add(s.top, s.base, -1));
    const stem = grow(0, null, 0, bough(s.base, unit(mix(dir, [0, 1, 0], 0.5)), s.top, dir, s.r0, s.r1, swayOf(sway)));
    let a = (s.az ?? rnd() * 6.283) + (stems.length > 1 ? 0.4 * (rnd() - 0.5) : 0);
    for (let i = 0; i < limbs; i++, a += 2.44 * v(0.1)) {
      const h = limbs > 1 ? i / (limbs - 1) : 0, t = from + (to - from) * h + 0.01 * rnd();
      const p = stem.wood.at(t), d = stem.wood.along(t), e = inside(end(a, h, s, k));
      const len = Math.hypot(...add(e, p, -1)), chord = unit(add(e, p, -1)), az = Math.atan2(chord[2], chord[0]);
      const rise = Math.asin(Math.max(-1, Math.min(1, chord[1])));
      // it leaves between the stem's line and its own, and comes into the leaves a little flatter
      const limb = grow(1, stem, t, bough(p, unit(mix(d, chord, 0.55)), e, heading(az, rise - 0.25), stem.wood.r(t) * 0.72, Math.max(0.002, s.r1 * 0.4), swayOf(0.02 * len)));
      let side = rnd() < 0.5 ? -1 : 1;
      for (let j = 0; j < boughs; j++, side = -side) {
        const u = 0.35 + 0.5 * (j + 0.3 * rnd()) / Math.max(1, boughs - 0.5), q = limb.wood.at(u), dq = limb.wood.along(u);
        const o2 = unit(turn([dq[0], 0, dq[2]], [0, 1, 0], side * 0.7 * v(0.2)));
        const f = inside(add(q, unit([o2[0], 0.7, o2[2]]), len * 0.45 * v(0.2)));
        const ch = unit(add(f, q, -1));
        grow(2, limb, u, bough(q, unit(mix(dq, ch, 0.55)), f, unit(add(ch, [0, 0.2, 0])), limb.wood.r(u) * 0.7, 0.0012));
      }
    }
  });
  return out;
}

/**
 * The trees with a rounded crown, their shape in a tree 1 m tall: crown middle cy, half width R, half height H; balls in a
 * ring round it (ring, their size ball), top (balls on it), point (a lime's pointed top), lumpy (how unevenly they sit),
 * flat (a fig spreads), open (an olive: no body, the sky shows through), stems, limbs (per stem), trunk (radius), size (of a
 * clump close by), gap, sway (a twisted trunk), fruit (the row of its fruit).
 */
export const ROUND_TREES = {
  plane: { row: SPECIES.plane, cy: 0.635, R: 0.36, H: 0.29, ring: 8, ball: 0.44, top: 3, stems: 1, limbs: 5, trunk: 0.026, size: 0.036, gap: 0.95 },
  lime: { row: SPECIES.lime, cy: 0.6, R: 0.28, H: 0.33, ring: 7, ball: 0.44, top: 2, point: 1, stems: 1, limbs: 5, trunk: 0.024, size: 0.034, gap: 0.9 },
  oak: { row: SPECIES.oak, cy: 0.62, R: 0.42, H: 0.28, ring: 9, ball: 0.5, top: 4, lumpy: 1, stems: 1, limbs: 6, trunk: 0.034, size: 0.04, gap: 0.95, sway: 0.03 },
  olive: { row: SPECIES.olive, cy: 0.665, R: 0.46, H: 0.27, ring: 7, ball: 0.42, top: 2, lumpy: 1.5, open: true, stems: 2, limbs: 3, trunk: 0.03, size: 0.05, gap: 1.25, sway: 0.035 },
  orange: { row: SPECIES.orange, cy: 0.58, R: 0.38, H: 0.36, ring: 6, ball: 0.5, top: 2, stems: 1, limbs: 3, trunk: 0.03, size: 0.05, gap: 0.82, fruit: SPECIES.orangeFruit },
  fig: { row: SPECIES.fig, cy: 0.66, R: 0.62, H: 0.27, ring: 10, ball: 0.4, top: 4, flat: 1.4, stems: 3, limbs: 3, trunk: 0.034, size: 0.042, gap: 0.95 },
};

/** A tree with a rounded crown (ROUND_TREES): a plane, lime, oak, olive, orange or sycamore fig. level as the pine's. */
export function roundTreeGeometry(kind = 'plane', seed = 0, level = 0) {
  const o = ROUND_TREES[kind] ?? ROUND_TREES.plane;
  const far = level > 0, sketch = level > 1, speck = level > 2;
  const rand = seeded(5150 + seed * 89 + o.row * 1009);
  const B = plantBuilder();
  const { cy, R, H } = o, lean = 0.03 * (rand() - 0.5), lumpy = o.lumpy ?? 0.6;
  const balls = [{ c: [lean, cy, 0], r: [R * 0.72, H * 0.78, R * 0.72] }];
  const a0 = rand() * 6.283;
  for (let i = 0; i < o.ring; i++) {
    const a = a0 + (i + 0.4 * (rand() - 0.5)) / o.ring * 6.283, d = R * (0.56 + 0.12 * rand());
    const y = cy - H * 0.12 + H * 0.3 * (rand() - 0.5) * lumpy, s = o.ball * (0.85 + 0.3 * rand());
    balls.push({ c: [lean + Math.cos(a) * d, y, Math.sin(a) * d], r: [R * s, H * 0.55, R * s] });
  }
  for (let i = 0; i < o.top; i++) {
    const a = a0 + i * 2.4 + rand(), d = R * 0.32 * rand();
    balls.push({ c: [lean + Math.cos(a) * d, cy + H * 0.42, Math.sin(a) * d], r: [R * 0.36, H * 0.45, R * 0.36] });
  }
  if (o.point) balls.push({ c: [lean, cy + H * 0.8, 0], r: [R * 0.24, H * 0.3, R * 0.24] });
  const field = crownField(balls, o.open ? 0.01 : 0.016), centre = [lean, cy, 0];
  const patch = (p) => Math.sin(p[0] * 13 + seed * 2 + 3 * p[2]) * Math.sin(p[2] * 11 + seed + 4 * p[1]);
  const tone = (p, nr) => Math.max(0.05, Math.min(1, 0.2 + 0.58 * (p[1] - cy + H) / (2 * H) + 0.12 * nr[1] + 0.12 * patch(p)));
  const k = sketch ? Math.max(o.size / 0.036, R / 0.4) : o.size / 0.036;
  const kept = dressCrown(B, { speck, field, centre, reach: 0.9, flat: o.flat ?? 1, size: (sketch ? 0.1 : far ? 0.052 : 0.036) * k, sink: sketch ? 0.03 : far ? 0.012 : 0,
    gap: o.gap * (sketch ? 1.2 : far ? 1.08 : 1), net: sketch ? [4, 8] : far ? [6, 10] : [9, 16], inset: o.open ? 1.4 : 0.75,
    tone, species: o.row, tries: sketch ? 400 : far ? 1200 : 3500, marks: far ? null : (t) => 0.28 - 0.2 * t, open: o.open }, rand);
  if (o.fruit && level < 2) {
    // the fruit, up close: dots in the outer leaves, more on the lit side
    const n = level ? 14 : 36;
    for (const c of kept.filter((c) => c.n[1] > -0.3).sort((a, b) => a.seed - b.seed).slice(0, n)) {
      const t = tone(c.p, c.n);
      const p = add(c.p, c.n, c.r * 0.35), r = c.r * (level ? 0.32 : 0.42);
      B.card(LEAF.ink, p, c.n, r, t, c.seed, o.fruit);
      B.card(LEAF.wash, p, c.n, r, t, c.seed, o.fruit);
    }
  }
  // the wood: the trunk, its limbs into the crown; an end in the leaves is pulled in until it is well inside
  const inside = (p) => { let q = [...p]; for (let i = 0; i < 16 && field(q) > -0.012; i++) q = mix(q, centre, 0.08); return q; };
  const wood = seeded(7001 + seed * 41 + o.row * 13);
  const stems = Array.from({ length: o.stems }, (_, i) => {
    const az = a0 + (i / o.stems) * 6.283 + 0.3 * wood(), out = o.stems > 1 ? R * 0.34 : 0;
    return { base: [Math.cos(az) * 0.012 * (o.stems > 1), -0.03, Math.sin(az) * 0.012 * (o.stems > 1)], top: [lean * 0.6 + Math.cos(az) * out, cy - H * 0.25, Math.sin(az) * out], r0: o.trunk / Math.sqrt(o.stems), r1: o.trunk * 0.32, az };
  });
  const grown = crownWood({ stems, limbs: o.limbs, from: 0.5, to: 0.9, boughs: sketch ? 0 : 2, inside, rnd: wood, sway: o.sway ?? 0.015,
    end: (a, h, s) => [s.top[0] * 0.5 + lean + Math.cos(a) * R * (0.6 - 0.25 * h), cy - H * 0.1 + H * 0.45 * h, s.top[2] * 0.5 + Math.sin(a) * R * (0.6 - 0.25 * h)] });
  const pieces = [[8, 6, 4], [5, 4, 0], [3, 2, 0]][Math.min(level, 2)];
  for (const { order, wood: w } of grown) if (pieces[order]) B.limb(boughPoints(w, pieces[order]), order ? 0.54 : 0.58, (w.r0 * 977) % 1);
  return B.finish();
}

/** A poplar: a narrow column of round clumps, lighter and looser than the cypress, on a short trunk. */
export function poplarGeometry(seed = 0, level = 0) {
  const far = level > 0, sketch = level > 1, speck = level > 2;
  const rand = seeded(3301 + seed * 61);
  const B = plantBuilder();
  const W = 0.068 + 0.012 * rand(), balls = [];
  for (let i = 0; i < 9; i++) {
    const h = i / 8, w = W * Math.pow(Math.sin(Math.PI * (0.12 + 0.86 * Math.pow(h, 0.8))), 0.7), a = rand() * 6.283;
    balls.push({ c: [Math.cos(a) * w * 0.2, 0.24 + 0.66 * h, Math.sin(a) * w * 0.2], r: [w, 0.1, w] });
  }
  const field = crownField(balls, 0.01);
  const tone = (p, n) => Math.max(0, Math.min(1, 0.26 + 0.38 * p[1] + 0.2 * (n[1] + 0.2) + 0.12 * Math.sin(p[1] * 31 + Math.atan2(p[2], p[0]) * 3 + seed)));
  dressCrown(B, { speck, field, centre: [0, 0.55, 0], axis: [0.2, 0.96], reach: 0.6, size: sketch ? 0.08 : far ? 0.052 : 0.034, taper: (p) => 1 - 0.4 * Math.max(0, (p[1] - 0.6) / 0.4),
    gap: sketch ? 1.0 : far ? 0.85 : 0.82, net: sketch ? [5, 6] : far ? [7, 7] : [12, 10], inset: far ? 0.1 : 0.4, tone, species: SPECIES.poplar, tries: far ? 600 : 3000, marks: () => (far ? 0 : 0.15) }, rand);
  B.limb([{ p: [0, -0.03, 0], r: 0.017 }, { p: [0.004, 0.14, 0], r: 0.014 }, { p: [0.006, 0.3, 0], r: 0.01 }], 0.5, rand());
  return B.finish();
}

/** A tamarisk: a soft, feathery crown of plumes on a few thin leaning stems. */
export function tamariskGeometry(seed = 0, level = 0) {
  const far = level > 0, sketch = level > 1, speck = level > 2;
  const rand = seeded(6607 + seed * 43);
  const B = plantBuilder();
  const a0 = rand() * 6.283, n = 3;
  const tops = Array.from({ length: n }, (_, i) => { const a = a0 + i * 2.2 + 0.4 * rand(); return [Math.cos(a) * 0.2, 0.5 + 0.06 * rand(), Math.sin(a) * 0.2]; });
  const balls = [{ c: [0, 0.68, 0], r: [0.24, 0.2, 0.24] }];
  for (const t of tops) {
    balls.push({ c: [t[0] * 1.3, t[1] + 0.16, t[2] * 1.3], r: [0.17, 0.16, 0.17] });
    balls.push({ c: [t[0] * 1.6, t[1] + 0.02, t[2] * 1.6], r: [0.12, 0.1, 0.12] });         // the plumes hang out over the rim
  }
  const field = crownField(balls, 0.02), centre = [0, 0.66, 0];
  const tone = (p, nr) => Math.max(0.05, Math.min(1, 0.2 + 0.7 * (p[1] - 0.45) / 0.5 + 0.15 * nr[1]));
  dressCrown(B, { speck, field, centre, reach: 0.7, size: sketch ? 0.085 : far ? 0.055 : 0.036, gap: sketch ? 1.1 : far ? 0.85 : 0.75, net: sketch ? [4, 6] : far ? [6, 8] : [8, 12],
    inset: 0.9, tone, species: SPECIES.tamarisk, tries: far ? 600 : 3000, marks: far ? null : () => 0.12 }, rand);
  const inside = (p) => { let q = [...p]; for (let i = 0; i < 16 && field(q) > -0.012; i++) q = mix(q, centre, 0.08); return q; };
  const wood = seeded(8807 + seed * 29);
  const stems = tops.map((t, i) => ({ base: [t[0] * 0.08, -0.03, t[2] * 0.08], top: t, r0: 0.011, r1: 0.004, az: a0 + i * 2.2 }));
  const grown = crownWood({ stems, limbs: 2, from: 0.55, to: 0.85, boughs: 0, inside, rnd: wood, sway: 0.02,
    end: (a, h, s) => [s.top[0] * 1.4 + Math.cos(a) * 0.08, s.top[1] + 0.1 + 0.1 * h, s.top[2] * 1.4 + Math.sin(a) * 0.08] });
  const pieces = [[7, 5], [4, 3], [3, 0]][Math.min(level, 2)];
  for (const { order, wood: w } of grown) if (pieces[order]) B.limb(boughPoints(w, pieces[order]), 0.5, (w.r0 * 977) % 1);
  return B.finish();
}

/** A date palm's fronds in a 1 m palm: [{wood, top}] each an arching bough from the crown's heart. */
export function palmFronds(seed = 0, level = 0) {
  const rand = seeded(2203 + seed * 71);
  const lean = [0.06 + 0.05 * rand(), rand() * 6.283];
  const top = [Math.cos(lean[1]) * lean[0], 0.79, Math.sin(lean[1]) * lean[0]];
  const n = [38, 28, 20, 15][level], out = [];   // look army round 2: a full crown (24, 16, 10), uneven: some fronds long, some short, the old ones hanging
  let a = rand() * 6.283;
  // one at a time, round the heart by the golden angle: the young ones stand up, the old ones arch out and hang
  for (let i = 0; i < n; i++, a += 2.399963) {
    const h = (i + 0.5) / n, rise = 1.02 - 1.32 * h + 0.18 * (rand() - 0.5), L = (0.30 + 0.13 * rand()) * (1 - 0.3 * Math.max(0, h - 0.7));
    const az = a + 0.15 * (rand() - 0.5), droop = 0.85 + 0.45 * h + 0.2 * (rand() - 0.5);
    const end = add(top, heading(az, rise - droop * 0.5), L);
    const w = bough(add(top, heading(az, rise), 0.01), heading(az, rise), end, heading(az, rise - droop), 0.03, 0);
    const W = (0.029 + 0.007 * rand()) * [1, 1.05, 1.1, 2.3][level];
    out.push({ wood: { at: w.at, along: w.along, r: (t) => 0.0016 + W * Math.sin(Math.PI * Math.pow(Math.min(1, t), 0.55)) * (1 - 0.25 * t) }, h });
  }
  return { top, fronds: out };
}

/** A date palm: a slightly curved, ringed trunk; a crown of arching fronds; bunches of dates under it, up close. */
export function palmGeometry(seed = 0, level = 0) {
  const far = level > 0, sketch = level > 1, speck = level > 2;
  const rand = seeded(9203 + seed * 37);
  const B = plantBuilder();
  const { top, fronds } = palmFronds(seed, level);
  // the heart: the bases of the fronds, a small crown of its own
  const heart = [{ c: [top[0], top[1] + 0.01, top[2]], r: [0.045, 0.04, 0.045] }, { c: [top[0], top[1] - 0.03, top[2]], r: [0.035, 0.035, 0.035] }];
  const field = crownField(heart, 0.006);
  dressCrown(B, { speck, field, centre: top, reach: 0.15, size: sketch ? 0.04 : far ? 0.026 : 0.018, gap: 1.0, net: [4, 6], inset: 0.6,
    tone: (p, nr) => Math.max(0.05, Math.min(1, 0.35 + 3 * (p[1] - top[1]) + 0.2 * nr[1])), species: SPECIES.palm, tries: sketch ? 100 : 400 }, rand);
  // the trunk: a little curved, a little thicker at its foot
  const bend = [-top[2], 0, top[0]].map((x) => x * 0.6 * (rand() - 0.5));
  const trunk = bough([0, -0.03, 0], [0, 1, 0], [top[0], top[1] - 0.02, top[2]], unit([top[0] * 2, 1, top[2] * 2]), 0.031, 0.024, bend);
  B.limb(boughPoints(trunk, [10, 6, 3, 1][level]), 0.55, rand(), SPECIES.palmTrunk);
  for (const { wood: w, h } of fronds) B.limb(boughPoints(w, [9, 6, 3, 2][level]), 0.86 - 0.62 * h + 0.16 * (rand() - 0.5), rand(), SPECIES.palm);
  if (!far) {
    // dates: three or four bunches hanging under the crown
    const bunches = 3 + Math.floor(rand() * 2);
    for (let b = 0; b < bunches; b++) {
      const a = rand() * 6.283, c = add(top, [Math.cos(a) * 0.05, -0.06, Math.sin(a) * 0.05]);
      for (let i = 0; i < 14; i++) {
        const u = rand(), q = add(c, [Math.cos(a) * 0.03 * u + 0.022 * (rand() - 0.5), -0.07 * u - 0.01 * rand(), Math.sin(a) * 0.03 * u + 0.022 * (rand() - 0.5)]);
        B.card(LEAF.ink, q, unit([Math.cos(a), 0.2, Math.sin(a)]), 0.007, 0.5, rand(), SPECIES.date);
        B.card(LEAF.wash, q, unit([Math.cos(a), 0.2, Math.sin(a)]), 0.007, 0.3 + 0.4 * u, rand(), SPECIES.date);
      }
    }
  }
  return B.finish();
}
