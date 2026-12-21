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
  /** a limb along points [{p, r}], in ink and in wash */
  const limb = (pts, tone, seed) => {
    for (const kind of [LEAF.limbInk, LEAF.limb]) {
      const L = lists[kind];
      let along = 0, was = null;
      pts.forEach(({ p, r }, i) => {
        if (i) along += Math.hypot(...add(p, pts[i - 1].p, -1));
        const t = unit(add(pts[Math.min(i + 1, pts.length - 1)].p, pts[Math.max(i - 1, 0)].p, -1));
        const v = [-1, 1].map((x) => vert(L, p, t, [x, along * 40, r, kind], [tone, seed, SPECIES.bark]));
        if (was) L.idx.push(was[0], was[1], v[1], was[0], v[1], v[0]);
        was = v;
      });
    }
  };
  const body = (pts, tris, tone, species) => {
    const L = lists[LEAF.body];
    const v = pts.map(({ p, n }) => vert(L, p, n, [0, 0, 0.01, LEAF.body], [tone(p, n), 0, species]));
    for (const t of tris) L.idx.push(v[t[0]], v[t[1]], v[t[2]]);
  };
  const finish = () => {
    const order = [LEAF.limbInk, LEAF.ink, LEAF.limb, LEAF.body, LEAF.wash, LEAF.mark].map((k) => lists[k]);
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
  return { card, limb, body, finish };
}

/**
 * Dress a crown: the body, its clumps in ink and in wash, and the pen marks on them.
 * o: field, centre, reach (longest ray), size (clump radius), gap (between clumps, in radii), net [rings, sides] of the body,
 *    axis: [y0, y1] of a tall crown whose clumps are found level from its axis, tone(p, n) 0..1, marks(tone, p): the chance of a
 *    leaf mark on a clump, sink: how far the clumps sit inside the skin (big far ones, so the outline stays the near one's), species
 */
function dressCrown(B, o, rand) {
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
  B.body(pts, tris, o.tone, o.species);
  // clumps: walk many directions, keep a point when it is far enough from those kept
  const tries = o.tries ?? 5000, kept = [];
  for (let i = 0; i < tries; i++) {
    const y = 1 - 2 * rand(), a = rand() * 6.283, h = Math.sqrt(1 - y * y);
    const dir = o.axis ? unit([Math.cos(a), 0.25, Math.sin(a)]) : unit([Math.cos(a) * h * (o.flat ?? 1), y, Math.sin(a) * h * (o.flat ?? 1)]);
    const p = surfaceAt(o.field, o.axis ? [0, o.axis[0] + (o.axis[1] - o.axis[0]) * (i ? rand() : 1), 0] : o.centre, dir, o.axis ? 0.2 : o.reach);
    const r = o.size * (0.65 + 0.8 * rand() * rand() + 0.15 * rand());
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
  return kept.length;
}

const curve = (a, c, b, r0, r1, n) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  return { p: [0, 1, 2].map((k) => (1 - t) * (1 - t) * a[k] + 2 * (1 - t) * t * c[k] + t * t * b[k]), r: r0 + (r1 - r0) * t };
});

/** An umbrella pine. seed: its own crown, fork and lean. far: fewer, bigger clumps and no marks. */
export function pineGeometry(seed = 0, far = false) {
  const rand = seeded(4242 + seed * 101);
  const B = plantBuilder();
  const R = 0.44 + 0.04 * rand(), cy = 0.80, lean = 0.03 * (rand() - 0.5);
  // the umbrella: one broad flat ball, a ring of balls that droops at the rim, a few on the top
  const balls = [{ c: [lean, cy, 0], r: [R * 0.72, 0.07, R * 0.72] }];
  const n = 8, a0 = rand() * 6.283;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i + 0.35 * (rand() - 0.5)) / n * 6.283, d = R * (0.58 + 0.12 * rand());
    balls.push({ c: [lean + Math.cos(a) * d, cy - 0.05 - 0.025 * rand(), Math.sin(a) * d], r: [R * 0.33, 0.045 + 0.02 * rand(), R * 0.33] });
  }
  for (let i = 0; i < 4; i++) {
    const a = a0 + i * 1.7 + rand(), d = R * 0.38 * rand();
    balls.push({ c: [lean + Math.cos(a) * d, cy + 0.042, Math.sin(a) * d], r: [R * 0.32, 0.045, R * 0.34] });
  }
  const union = crownField(balls, 0.014), centre = [lean, cy, 0];
  // the underside is hollow: it arches up from the drooping rim to the middle, so the boughs show
  const under = (p) => cy - 0.02 - 0.085 * Math.pow(Math.hypot(p[0] - lean, p[2]) / R, 2) + 0.016 * Math.sin(p[0] * 23 + seed) * Math.sin(p[2] * 21 + 2 * seed) - p[1];
  const field = (p) => { const a = union(p), b = under(p), h = Math.max(0, 0.03 - Math.abs(a - b)) / 0.03; return Math.max(a, b) + h * h * 0.0075; };
  const hi = cy + 0.115;
  const tone = (p, nr) => {
    const lo = cy - 0.03 - 0.085 * Math.pow(Math.hypot(p[0] - lean, p[2]) / R, 2);
    const h = Math.max(0, (p[1] - lo) / (hi - lo));
    return Math.max(0, Math.min(1, 0.22 + 0.76 * Math.pow(h, 0.8) + 0.12 * nr[1]));
  };
  dressCrown(B, { field, centre, reach: 0.6, size: far ? 0.044 : 0.031, sink: far ? 0.012 : 0, gap: far ? 1.05 : 0.95, net: far ? [6, 10] : [10, 20], tone, species: SPECIES.pine, tries: far ? 1500 : 5000, flat: 3,
    marks: far ? null : (t, p) => (Math.sin(p[0] * 19 + seed) * Math.sin(p[2] * 17 + p[1] * 40) > 0.15 ? 0.75 : 0.12) }, rand);
  // trunk and branches: one stem that forks, or two stems, each ending in a fan of boughs that bend out low and then up
  // into the crown. A limb is one ribbon from foot to end, so no joint shows.
  const wood = seeded(9001 + seed * 37), ta = wood() * 6.283, two = seed % 2 === 1;      // the same limbs near and far
  for (const s of [-1, 1]) {
    const c = Math.cos(ta) * s, z = Math.sin(ta) * s, top = 0.6 + 0.025 * s;
    const foot = two ? [c * 0.05, -0.03, z * 0.05] : [0, -0.03, 0];
    const bend = [foot[0] + c * 0.012 + 0.02, 0.26, foot[2] + z * 0.012];
    const crook = two ? [foot[0] + c * 0.02 + 0.012, 0.45, foot[2] + z * 0.02] : [0.018, 0.44 + 0.02 * s, 0];
    const at = [crook[0] + c * 0.075, top, crook[2] + z * 0.075];
    const r0 = two ? 0.018 : 0.021;
    const stem = [...curve(foot, bend, crook, r0 * 1.12, r0 * 0.84, 6), ...curve(crook, [crook[0] + c * 0.025, 0.52, crook[2] + z * 0.02], at, r0 * 0.8, 0.0100, 6).slice(1),
      ...curve(at, [at[0] + c * 0.03, 0.7, at[2] + z * 0.03], [at[0] + c * 0.13, cy + 0.01, at[2] + z * 0.13], 0.0095, 0.0022, 5).slice(1)];
    B.limb(stem.map(({ p, r }) => ({ p: add(p, [wood() - 0.5, 0, wood() - 0.5], 0.006), r: r * (0.94 + 0.12 * wood()) })), 0.62, wood());
    const boughs = 4;
    for (let i = 0; i < boughs; i++) {
      const from = stem[8 + Math.floor((i + 0.6 * wood()) * 6 / boughs)];
      const a = Math.atan2(z, c) + ((i * 0.618 + 0.13) % 1 - 0.5) * 3.6, d = R * (0.8 - 0.4 * i / boughs + 0.1 * wood());
      const tip = [lean + Math.cos(a) * d, cy + 0.01, Math.sin(a) * d];
      const m = mix(from.p, tip, 0.62), side = 0.14 * (wood() - 0.5);
      const via = [m[0] - Math.sin(a) * side, from.p[1] + (0.035 + 0.05 * wood()), m[2] + Math.cos(a) * side];
      const pts = curve(from.p, via, tip, Math.min(from.r * 0.7, 0.0072), 0.0016, 7).map(({ p, r }, q) => ({ p: q ? add(p, [wood() - 0.5, wood() - 0.5, wood() - 0.5], 0.009) : p, r }));
      B.limb(far ? pts.filter((_, q) => q % 3 === 0 || q === 7) : pts, 0.5, wood());
      if (far) continue;
      for (const [q, w] of [[3, 1], [5, -1]]) {                    // twigs off the bough, up into the leaves
        const o = pts[q], b = a + w * (0.5 + 0.5 * rand()), l = 0.05 + 0.06 * rand();
        const e = [o.p[0] + Math.cos(b) * l, cy + 0.01, o.p[2] + Math.sin(b) * l];
        B.limb(curve(o.p, [mix(o.p, e, 0.6)[0], mix(o.p, e, 0.35)[1], mix(o.p, e, 0.6)[2]], e, o.r * 0.7, 0.0013, 4), 0.45, rand());
      }
    }
  }
  return B.finish();
}

/** A cypress: a slim flame of tufts, drawn to a point. */
export function cypressGeometry(seed = 0, far = false) {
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
  dressCrown(B, { field, centre: [0, 0.5, 0], axis: [0.05, 0.93], reach: 0.55, size: far ? 0.05 : 0.036, gap: far ? 0.85 : 0.72, net: far ? [6, 5] : [14, 9], inset: 0.35, tone, species: SPECIES.cypress, tries: far ? 500 : 3000, marks: () => (far ? 0 : 0.12) }, rand);
  B.limb([{ p: [0, -0.03, 0], r: 0.014 }, { p: [0, 0.09, 0], r: 0.012 }], 0.4, rand());
  return B.finish();
}

/** A garden bush, 1 m tall and about as wide; tree: a small tree, its crown on a forked stem. */
export function bushGeometry(seed = 0, tree = false) {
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
  dressCrown(B, { field, centre: [0, y0 + H * 0.45, 0], reach: 1.1, size: tree ? 0.075 : 0.12, gap: 0.95, net: [8, 12], tone, species: SPECIES.bush, tries: 1800, marks: () => 1 }, rand);
  if (tree) for (let i = 0; i < 4; i++) {
    const a = a0 + i * 1.6, c = [0.01, 0.3, 0];
    B.limb(i ? curve(c, [Math.cos(a) * 0.09, 0.36, Math.sin(a) * 0.09], [Math.cos(a) * 0.15, y0 + H * 0.3, Math.sin(a) * 0.15], 0.012, 0.004, 4)
      : curve([0, -0.03, 0], [0.015, 0.15, 0], [0.0, y0 + H * 0.4, 0], 0.018, 0.009, 4), 0.55, rand());
  }
  return B.finish();
}
