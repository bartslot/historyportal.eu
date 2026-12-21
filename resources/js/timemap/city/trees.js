import * as THREE from 'three';
import { TREE_CROWN, TREE_TRUNK, TREE_CROWN_LIGHT as TREE_CROWN_LIGHT_HEX, TREE_CROWN_DARK as TREE_CROWN_DARK_HEX } from './palette.js';
import { createCityUniforms, createWashMaterial } from './wash-material.js';
import { seeded } from './house-kit.js';

// Low-poly trees of the Roman street: the umbrella pine (flat wide crown on a tall bare trunk) and
// the cypress (tall narrow spindle). Unit height 1 (y 0..1); an instance scales by height_m.
// Three crown variants per species, each its own geometry and its own InstancedMesh (up to six draw
// calls), so only the crowns that show are submitted. No ink, wash colours.

const NOMINAL_M = 14;   // heights fed to the wash for pooling assume a tree about this tall

/** Triangles of one variant of a species, for the stats. */
export const TREE_TRIANGLES = { pine: 0, cypress: 0 };

function builder() {
  const pos = [], nor = [], col = [], hgt = [], vid = [];
  let tris = 0;
  const tri = (a, b, c, colour, id, hint) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (nr[0] * hint[0] + nr[1] * hint[1] + nr[2] * hint[2] < 0) { [b, c] = [c, b]; nr = nr.map((x) => -x); }
    const l = Math.hypot(...nr) || 1;
    for (const p of [a, b, c]) {
      pos.push(...p); nor.push(nr[0] / l, nr[1] / l, nr[2] / l);
      col.push(colour.r, colour.g, colour.b); hgt.push(p[1] * NOMINAL_M); vid.push(id);
    }
    tris++;
  };
  // a band between two rings of equal vertex count
  const band = (r0, r1, colour, id) => {
    const n = r0.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const mid = [(r0[i][0] + r1[j][0]) / 2, 0, (r0[i][2] + r1[j][2]) / 2];
      tri(r0[i], r0[j], r1[j], colour, id, mid);
      tri(r0[i], r1[j], r1[i], colour, id, mid);
    }
  };
  const ring = (n, r, y, phase, jitter, rand) =>
    Array.from({ length: n }, (_, i) => {
      const a = phase + (i / n) * Math.PI * 2;
      const rr = r * (1 + (rand() - 0.5) * jitter);
      return [Math.cos(a) * rr, y, Math.sin(a) * rr];
    });
  const fan = (ringPts, apex, colour, id) => {
    const n = ringPts.length;
    for (let i = 0; i < n; i++) tri(ringPts[i], ringPts[(i + 1) % n], apex, colour, id, [apex[0] - ringPts[i][0], apex[1] - ringPts[i][1], apex[2] - ringPts[i][2]]);
  };
  const finish = () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('height', new THREE.BufferAttribute(new Float32Array(hgt), 1));
    g.setAttribute('vid', new THREE.BufferAttribute(new Float32Array(vid), 1));
    return { geometry: g, triangles: tris };
  };
  return { tri, band, ring, fan, finish, count: () => tris };
}

/** Add one crown variant of a species to a builder. */
function addVariant(b, species, variant) {
  const rand = seeded(1000 + variant * 77 + (species === 'pine' ? 0 : 500));
  const crown = new THREE.Color(TREE_CROWN[variant % TREE_CROWN.length]);
  const crownLit = crown.clone().multiplyScalar(1.08);
  const trunk = new THREE.Color(TREE_TRUNK);
  if (species === 'pine') {
    const spread = [0.34, 0.42, 0.29][variant % 3];       // crown radius / height
    const lift = [0.74, 0.7, 0.8][variant % 3];           // where the crown starts
    const t0 = b.ring(5, 0.035, 0, 0, 0, rand), t1 = b.ring(5, 0.022, lift, 0, 0, rand);
    b.band(t0, t1, trunk, variant);                        // 10 triangles
    const under = b.ring(8, spread * 0.55, lift + 0.01, 0.2, 0.25, rand);
    const mid = b.ring(8, spread, lift + 0.07, 0.2, 0.3, rand);
    const top = b.ring(8, spread * 0.62, lift + 0.12 + variant * 0.01, 0.2, 0.25, rand);
    b.fan(under, [0, lift - 0.03, 0], crown, variant);     // underside, 8
    b.band(under, mid, crown, variant);                    // 16
    b.band(mid, top, crownLit, variant);                   // 16
    b.fan(top, [0, lift + 0.15 + variant * 0.01, 0], crownLit, variant);   // 8
  } else {
    const w = [0.07, 0.085, 0.06][variant % 3];           // body radius / height
    const rs = [0.5, 0.85, 1.0, 0.7, 0.3];
    const ys = [0.03, 0.2, 0.45, 0.72, 0.9];
    const rings = rs.map((r, i) => b.ring(6, w * r * (1 + (variant - 1) * 0.06), ys[i], i * 0.3 + variant, 0.18, rand));
    b.fan(rings[0], [0, 0, 0], trunk, variant);            // base, 6
    for (let i = 0; i < rings.length - 1; i++) b.band(rings[i], rings[i + 1], i < 1 ? trunk : crown, variant);   // 4 x 12
    b.fan(rings[rings.length - 1], [0, 1, 0], crownLit, variant);   // tip, 6
  }
}

/**
 * Geometry for one species. With `variant` (0..2) only that crown; without, all three in one buffer
 * (vertex attribute `vid` tells them apart). `triangles` is per variant either way.
 * @param {'pine'|'cypress'} species
 * @param {number} [variant]
 */
export function buildTreeGeometry(species, variant) {
  const b = builder();
  const list = Number.isInteger(variant) ? [variant] : [0, 1, 2];
  for (const v of list) addVariant(b, species, v);
  const { geometry, triangles } = b.finish();
  if (list.length === 1) geometry.deleteAttribute('vid');
  return { geometry, triangles: triangles / list.length };
}

/**
 * One InstancedMesh per species and crown variant that occurs, from tree records placed in local metres.
 * @param {Array<{x:number, y:number, z:number, species:string, height_m:number, variant?:number, rot?:number}>} trees
 * @param {ReturnType<typeof createCityUniforms>} uniforms shared with houses and ink
 * @returns {{meshes: THREE.InstancedMesh[], triangles: number}}
 */
export function createTreeMeshes(trees, uniforms = createCityUniforms()) {
  const material = createWashMaterial(uniforms);
  const meshes = [];
  let triangles = 0;
  for (const [species, variant] of [['pine', 0], ['pine', 1], ['pine', 2], ['cypress', 0], ['cypress', 1], ['cypress', 2]]) {
    const list = trees.filter((t) => (t.species === 'cypress' ? 'cypress' : 'pine') === species && (t.variant ?? 0) % 3 === variant);
    if (!list.length) continue;
    const { geometry, triangles: per } = buildTreeGeometry(species, variant);
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    list.forEach((t, i) => {
      const h = Math.max(1, t.height_m || 10);
      q.setFromAxisAngle(up, t.rot ?? (i * 2.399963));
      m.compose(p.set(t.x, t.y, t.z), q, s.set(h, h, h));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    mesh.name = `trees-${species}-${variant}`;
    meshes.push(mesh);
    triangles += per * list.length;
  }
  return { meshes, triangles };
}

// ---- drawn trees for the near ring and the town (they replace the kit's pine and cypress, whose crowns read
// as one angular lump: Astra's review of step 2). Built in metres for a tree of 1 m, scaled per instance.
// Umbrella pine: a leaning, tapering trunk that forks twice under a crown of rounded lobes clustered into an
// umbrella, lit tops light olive, sides olive, undersides deep olive; the pen goes round every lobe, up the
// trunk and along the forks. Cypress: a dark flame, bulging low and drawn to a point, with a few tuft lines of the pen.

// x, z, y (middle), radius of each lobe of an umbrella pine's crown, for a tree 1 m tall: a domed middle, a ring
// round it a little lower, and an outer ring of smaller tufts lower still, broken on one side
const PINE_LOBES = [
  [0.0, 0.0, 0.9, 0.13], [0.04, 0.09, 0.92, 0.1],
  [0.17, 0.03, 0.86, 0.12], [-0.15, 0.1, 0.87, 0.12], [0.06, -0.17, 0.86, 0.11], [-0.07, 0.18, 0.85, 0.11], [0.13, 0.15, 0.87, 0.1], [-0.13, -0.11, 0.86, 0.11],
  [0.3, -0.06, 0.81, 0.09], [-0.29, 0.02, 0.82, 0.09], [0.08, 0.29, 0.8, 0.085], [-0.04, -0.3, 0.81, 0.09], [0.24, 0.21, 0.8, 0.08], [-0.24, -0.2, 0.8, 0.08],
  // step 10: a few tufts further out on one side, lower, so the umbrella is broad, shallow and lopsided
  [0.38, 0.1, 0.78, 0.07], [0.33, -0.2, 0.79, 0.065], [-0.2, 0.28, 0.79, 0.07],
];
const PINE_LOBES_FAR = [[0.0, 0.0, 0.89, 0.16], [0.2, 0.04, 0.84, 0.14], [-0.19, 0.08, 0.85, 0.14], [0.04, -0.2, 0.84, 0.13], [-0.03, 0.21, 0.83, 0.13]];

function drawnBuilder() {
  const pos = [], col = [], hgt = [], ink = [], nrm = [];
  // colour: a THREE.Color, or a function of the vertex (a wash that runs over a lobe). round: a function giving the
  // vertex's normal (a lobe shaded as a ball, step 7), else the face's own.
  const tri = (a, b, c, colour, hint, round = null) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (nr[0] * hint[0] + nr[1] * hint[1] + nr[2] * hint[2] < 0) { [b, c] = [c, b]; nr = nr.map((x) => -x); }
    const l = Math.hypot(...nr) || 1;
    for (const p of [a, b, c]) {
      const cc = typeof colour === 'function' ? colour(p) : colour;
      const n = round ? round(p) : [nr[0] / l, nr[1] / l, nr[2] / l];
      pos.push(...p); col.push(cc.r, cc.g, cc.b); hgt.push(p[1] * NOMINAL_M); nrm.push(...n);
    }
  };
  const line = (a, b, w) => ink.push([...a, ...b, w]);
  const finish = () => {
    const g = new THREE.BufferGeometry();
    const n = pos.length / 3;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
    g.setAttribute('height', new THREE.BufferAttribute(new Float32Array(hgt), 1));
    g.setAttribute('mat', new THREE.BufferAttribute(new Float32Array(n).fill(4), 1));
    g.setAttribute('ruv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    g.computeBoundingBox();
    g.userData.triangles = n / 3;
    g.userData.height = g.boundingBox.max.y;
    g.userData.ink = ink;
    return g;
  };
  return { tri, line, finish };
}

// a tapering limb from a to b, k sides, radii r0 -> r1
function limb(B, a, b, r0, r1, colour, k, inkW) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1;
  const t = d.map((x) => x / l);
  let s = Math.abs(t[1]) < 0.9 ? [t[2], 0, -t[0]] : [1, 0, 0];
  const sl = Math.hypot(...s); s = s.map((x) => x / sl);
  const w = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const ringAt = (c, r) => Array.from({ length: k }, (_, i) => {
    const an = (i / k) * Math.PI * 2;
    return [c[0] + (s[0] * Math.cos(an) + w[0] * Math.sin(an)) * r, c[1] + (s[1] * Math.cos(an) + w[1] * Math.sin(an)) * r, c[2] + (s[2] * Math.cos(an) + w[2] * Math.sin(an)) * r];
  });
  const A = ringAt(a, r0), C = ringAt(b, r1);
  for (let i = 0; i < k; i++) {
    const j = (i + 1) % k, out = [A[i][0] + A[j][0] - 2 * a[0], A[i][1] + A[j][1] - 2 * a[1], A[i][2] + A[j][2] - 2 * a[2]];
    B.tri(A[i], A[j], C[j], colour, out);
    B.tri(A[i], C[j], C[i], colour, out);
  }
  if (inkW) { B.line(A[0], C[0], inkW); B.line(A[Math.floor(k / 2)], C[Math.floor(k / 2)], inkW); }
}

// step 10: a curved limb: a tapering chain along a quadratic curve from a through the pull point c to b (a pine's
// branches bend up and out, Mac step 9: "straight rod branches")
function curvedLimb(B, a, c, b, r0, r1, colour, k, inkW, n = 3) {
  const at = (t) => [0, 1, 2].map((i) => (1 - t) * (1 - t) * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i]);
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n;
    limb(B, at(t0), at(t1), r0 + (r1 - r0) * t0, r0 + (r1 - r0) * t1, colour, k, inkW);
  }
}

/**
 * An umbrella pine, 1 m tall. lod 0: fourteen lobes of seven sides, the pen round each; lod 2: five lobes of five sides.
 * @returns {THREE.BufferGeometry} a wash geometry for a piece pool; userData.ink: segments [ax,ay,az,bx,by,bz,weight]
 */
export function drawnPine(lod = 0) {
  const B = drawnBuilder();
  const rand = seeded(4242 + lod);
  const bark = new THREE.Color(TREE_TRUNK), barkDark = bark.clone().multiplyScalar(0.8);
  const light = new THREE.Color(TREE_CROWN_LIGHT_HEX), mid = new THREE.Color(TREE_CROWN[0]), dark = new THREE.Color(TREE_CROWN_DARK_HEX);
  const lightMid = light.clone().lerp(mid, 0.45);
  const k = lod ? 4 : 5;
  // trunk: a slight lean and a bend, then two forks, each forking once more under the pads
  const base = [0, 0, 0], bend = [0.03, 0.32, 0.01], fork = [0.05, 0.6, 0.0];
  if (lod) limb(B, base, fork, 0.03, 0.02, bark, 3, 0);
  else {
    limb(B, base, bend, 0.03, 0.025, bark, k, 0.8);
    limb(B, bend, fork, 0.025, 0.02, bark, k, 0.8);
  }
  const arms = [[0.2, 0.75, 0.05], [-0.16, 0.77, 0.08], [0.03, 0.74, -0.19]];
  for (const [i, a] of arms.entries()) {
    if (lod && i === 2) continue;
    // near: each arm bends, out low and then up under the crown, and forks again into two curved twigs
    if (lod) limb(B, fork, a, 0.017, 0.011, barkDark, 3, 0);
    else curvedLimb(B, fork, [fork[0] + (a[0] - fork[0]) * 0.75, fork[1] + (a[1] - fork[1]) * 0.25, fork[2] + (a[2] - fork[2]) * 0.75], a, 0.018, 0.011, barkDark, 4, 0.7);
    if (!lod) for (const tip of [[a[0] * 1.45 + 0.05, 0.8, a[2] * 1.3 - 0.04], [a[0] * 0.75 - 0.05, 0.81, a[2] * 1.25 + 0.06]]) {
      curvedLimb(B, a, [(a[0] + tip[0]) / 2 + (tip[0] - a[0]) * 0.25, a[1] + 0.005, (a[2] + tip[2]) / 2 + (tip[2] - a[2]) * 0.25], tip, 0.01, 0.005, barkDark, 3, 0.5, 2);
    }
  }
  // The crown: clusters of rounded lobes, as a pen draws an umbrella pine (step 5: the flat pads read as
  // platforms). Each lobe a squashed ball: deep olive underneath, olive round the waist, light on top, and
  // near, the pen goes round its waist, so the crown reads as many tufts and not one disc.
  // step 9: near, ten sides and a smooth wave round each lobe instead of seven random corners (the crowns read as
  // polygons in the hero)
  const sides = lod ? 5 : 10;
  const lobes = lod ? PINE_LOBES_FAR : PINE_LOBES;
  for (const [x, z, y, r] of lobes) {
    const sq = lod ? 0.62 : 0.55;                      // lobes are wider than tall (step 10: flatter near, a broad shallow umbrella)
    const ph = rand() * 6.283, ph2 = rand() * 6.283;
    // step 10: near, a scalloped edge (two waves over each other, the deeper one irregular), so a lobe reads as a tuft of
    // needles and the crown's outline as the target's broken umbrella, not a ring of smooth cushions
    const wob = Array.from({ length: sides }, (_, i) => lod ? 0.85 + rand() * 0.3
      : 1 + 0.09 * Math.sin(2 * (i / sides) * Math.PI * 2 + ph) + 0.07 * Math.sin(5 * (i / sides) * Math.PI * 2 + ph2) + 0.06 * (rand() - 0.5));
    const ringAt = (f, dy) => Array.from({ length: sides }, (_, i) => {
      const an = (i / sides) * Math.PI * 2 + x * 7.0;
      return [x + Math.cos(an) * r * f * wob[i], y + dy * r * sq, z + Math.sin(an) * r * f * wob[i]];
    });
    const low = [x, y - r * sq * 0.85, z], apex = [x, y + r * sq * 1.05, z];
    // shaded as a ball (squashed as the lobe is), and washed deep olive under to light on the cap, vertex by vertex
    const round = (p) => { const d = [(p[0] - x) * sq, (p[1] - y) / sq, (p[2] - z) * sq], l = Math.hypot(...d) || 1; return d.map((q) => q / l); };
    const wash = (p) => {
      const t = Math.min(1, Math.max(0, ((p[1] - y) / (r * sq) + 0.9) / 1.95));
      return t < 0.45 ? dark.clone().lerp(mid, t / 0.45) : t < 0.8 ? mid.clone().lerp(lightMid, (t - 0.45) / 0.35) : lightMid.clone().lerp(light, (t - 0.8) / 0.2);
    };
    const waist = ringAt(1.0, 0.05), upper = lod ? ringAt(0.7, 0.62) : ringAt(0.86, 0.5), crownTop = lod ? null : ringAt(0.5, 0.88);
    const under = lod ? null : ringAt(0.72, -0.55);
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const out = [waist[i][0] + waist[j][0] - 2 * x, 0, waist[i][2] + waist[j][2] - 2 * z];
      if (lod) B.tri(waist[i], waist[j], low, wash, [out[0], -1, out[2]], round);
      else {
        B.tri(under[i], under[j], low, wash, [0, -1, 0], round);
        B.tri(under[i], under[j], waist[j], wash, [out[0], -0.5, out[2]], round);
        B.tri(under[i], waist[j], waist[i], wash, [out[0], -0.5, out[2]], round);
      }
      B.tri(waist[i], waist[j], upper[j], wash, [out[0], 0.6, out[2]], round);
      B.tri(waist[i], upper[j], upper[i], wash, [out[0], 0.6, out[2]], round);
      if (lod) B.tri(upper[i], upper[j], apex, wash, [0, 1, 0], round);
      else {
        // a rounder top in two steps: the shoulder between olive and light, then the lit cap
        B.tri(upper[i], upper[j], crownTop[j], wash, [out[0], 1.4, out[2]], round);
        B.tri(upper[i], crownTop[j], crownTop[i], wash, [out[0], 1.4, out[2]], round);
        B.tri(crownTop[i], crownTop[j], apex, wash, [0, 1, 0], round);
      }
      // step 7: no pen round each lobe's waist (strokes across the leaves); the wash draws the outline where the crown
      // turns from the eye (wash-material.js, foliage)
    }
  }
  return B.finish();
}

/** A cypress, 1 m tall: a dark flame. lod 0 with tuft lines of the pen. */
export function drawnCypress(lod = 0) {
  const B = drawnBuilder();
  const rand = seeded(777 + lod);
  const darkC = new THREE.Color(TREE_CROWN_DARK_HEX).multiplyScalar(0.72), midC = new THREE.Color(TREE_CROWN_DARK_HEX).multiplyScalar(0.9);
  // step 9: slimmer (the look target's cypresses are tall narrow flames, about a seventh as wide as tall) and, near,
  // ten sides with a smooth wobble, so the flame does not read as a faceted spindle
  const sides = lod ? 5 : 10;
  const prof = lod ? [[0.0, 0.042], [0.25, 0.088], [0.55, 0.067], [0.84, 0.03]]
    : [[0.0, 0.025], [0.04, 0.062], [0.2, 0.086], [0.38, 0.083], [0.56, 0.067], [0.74, 0.046], [0.88, 0.025]];
  const ph = rand() * 6.283;
  const rings = prof.map(([y, r], q) => Array.from({ length: sides }, (_, i) => {
    const an = (i / sides) * Math.PI * 2, rr = r * (lod ? 0.85 + rand() * 0.3 : 1 + 0.07 * Math.sin(2 * an + ph + q * 1.3));
    return [Math.cos(an) * rr, y, Math.sin(an) * rr];
  }));
  // shaded round about its axis, a little upward (step 7), so the flame is soft and the wash outlines its silhouette
  const roundC = (p) => { const l = Math.hypot(p[0], 0.25 * 0.1, p[2]) || 1; const d = [p[0] / l, 0.25, p[2] / l], m = Math.hypot(...d); return d.map((q) => q / m); };
  for (let q = 0; q < rings.length - 1; q++) {
    const A = rings[q], C = rings[q + 1];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides, out = [A[i][0] + A[j][0], 0, A[i][2] + A[j][2]];
      const c = q % 2 ? midC : darkC;
      B.tri(A[i], A[j], C[j], c, out, roundC);
      B.tri(A[i], C[j], C[i], c, out, roundC);
      if (!lod && q >= 1 && q % 2 === 0 && (i % 2 === 0)) B.line(A[i], A[j], 0.55);
    }
  }
  const tip = [0.004, 1.0, 0.0], top = rings[rings.length - 1];
  for (let i = 0; i < sides; i++) B.tri(top[i], top[(i + 1) % sides], tip, midC, [top[i][0], 0.3, top[i][2]], roundC);
  if (!lod) for (let i = 0; i < sides; i += 2) B.line(top[i], tip, 0.6);
  return B.finish();
}
