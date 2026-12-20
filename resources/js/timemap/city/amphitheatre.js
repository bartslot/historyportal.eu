import * as THREE from 'three';
import { soup, place, createPiecePool } from './pieces/geometry.js';
import { MAT, createWashMaterial, createCityUniforms } from './wash-material.js';
import { createInkMesh } from './ink-lines.js';
import { STONE, SAND, INK_WEIGHTS } from './palette.js';

// An amphitheatre built by code for the city look: the Colosseum as the look target draws it. The facade
// is ONE piece, a bay (pier, arch ring with its dark passage, engaged half-column and entablature band,
// three orders one over the other, then the attic with its pilaster and cornice), placed once per bay
// round the oval by code. The seating bowl, the arena floor and the attic's small windows are one small
// merged mesh. Ink is one instanced mesh. Three draw calls.
//
// Frame: metres, y up, the long axis along z (turn the group to the building's bearing), centre at the
// origin, ground at y = 0. Sizes are the Colosseum's: 188 x 156 m, 48 m high, 80 bays.

/** Storey levels of the Colosseum in metres: three arcades and the attic. */
export const STOREYS = [0, 10.5, 22.3, 33.9, 48];
const ARCH_SEGMENTS = 6;
const RECESS = 1.5;          // depth of the arch passages
const DARK = 0.17;           // the passages, as a share of the stone colour in LINEAR light (step 6: about 45 % in sRGB, the target's dark mouths)
const REVEAL = 0.55;

/** `n` points at equal steps of arc length round an ellipse with half axes `a` (along z) and `b` (along x). */
export function ellipsePoints(a, b, n) {
  const K = 4096, acc = [0];
  const at = (t) => [b * Math.sin(t), a * Math.cos(t)];
  let prev = at(0);
  for (let i = 1; i <= K; i++) {
    const p = at((i / K) * Math.PI * 2);
    acc.push(acc[i - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1]));
    prev = p;
  }
  const total = acc[K], out = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const want = (i / n) * total;
    while (acc[j + 1] < want) j++;
    const f = (want - acc[j]) / (acc[j + 1] - acc[j] || 1);
    out.push(at(((j + f) / K) * Math.PI * 2));
  }
  return out;
}

/**
 * The bay piece: `width` metres wide round x = 0, y up from the ground, z out of the building.
 * @returns {{geometry: THREE.BufferGeometry, edges: Array<[number[], number[], string]>}} edges in the bay's frame
 */
export function bayGeometry(width = 6.7, levels = STOREYS) {
  const s = soup(MAT.stone);
  const edges = [];
  const OUT = [0, 0, 1], UP = [0, 1, 0], DOWN = [0, -1, 0];
  const h = width / 2;
  const ow = width * 0.62 / 2;          // half the arch's width
  const col = 0.48;                     // half the width of the engaged column
  const face = (x0, x1, y0, y1, z = 0, grey = 1) => s.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], OUT, grey);
  for (let k = 0; k < 3; k++) {
    const y0 = levels[k], y1 = levels[k + 1];
    const entab = 1.5;
    const sill = k === 0 ? 0 : 1.1;                   // the upper arcades stand on a parapet
    const top = y1 - entab;
    const spring = Math.min(y0 + sill + (k === 0 ? 4.9 : 4.1), top - ow - 0.7);
    const foot = y0 + sill;
    if (sill) face(-h, h, y0, foot);
    // piers
    face(-h, -ow, foot, spring);
    face(ow, h, foot, spring);
    // the arch: spandrels up to the entablature, the ring's soffit, the dark passage behind
    const arc = [];
    for (let i = 0; i <= ARCH_SEGMENTS; i++) {
      const t = Math.PI - (i / ARCH_SEGMENTS) * Math.PI;
      arc.push([Math.cos(t) * ow, spring + Math.sin(t) * ow]);
    }
    for (let i = 0; i < ARCH_SEGMENTS; i++) {
      const [p, q] = [arc[i], arc[i + 1]];
      s.quad([p[0], p[1], 0], [q[0], q[1], 0], [q[0], top, 0], [p[0], top, 0], OUT);
      s.quad([p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], -RECESS], [p[0], p[1], -RECESS], [-(p[0] + q[0]) / 2, spring - (p[1] + q[1]) / 2, 0], REVEAL * 0.92);
      s.tri([p[0], p[1], -RECESS], [q[0], q[1], -RECESS], [0, spring, -RECESS], OUT, DARK);
      edges.push([[p[0], p[1], 0.03], [q[0], q[1], 0.03], 'arch']);
    }
    face(-h, -ow, spring, top);
    face(ow, h, spring, top);
    s.quad([-ow, foot, -RECESS], [ow, foot, -RECESS], [ow, spring, -RECESS], [-ow, spring, -RECESS], OUT, DARK);
    s.quad([-ow, foot, 0], [-ow, foot, -RECESS], [-ow, spring, -RECESS], [-ow, spring, 0], [1, 0, 0], REVEAL);
    s.quad([ow, foot, 0], [ow, foot, -RECESS], [ow, spring, -RECESS], [ow, spring, 0], [-1, 0, 0], REVEAL);
    s.quad([-ow, foot, 0], [ow, foot, 0], [ow, foot, -RECESS], [-ow, foot, -RECESS], UP, 1.02);
    edges.push([[-ow, foot, 0.03], [-ow, spring, 0.03], 'arch'], [[ow, foot, 0.03], [ow, spring, 0.03], 'arch']);
    if (sill) edges.push([[-ow, foot, 0.03], [ow, foot, 0.03], 'arch']);
    // the impost: a short band where the arch springs
    for (const [a, b] of [[-ow - 0.5, -ow], [ow, ow + 0.5]]) face(a, b, spring - 0.3, spring, 0.12, 1.03);
    // the engaged column on the bay's left edge, with its capital
    const cz = 0.5;
    face(-h - col, -h + col, foot, top - 0.6, cz, 1.03);
    s.quad([-h - col, foot, 0], [-h - col, foot, cz], [-h - col, top - 0.6, cz], [-h - col, top - 0.6, 0], [-1, 0, 0], 0.95);
    s.quad([-h + col, foot, 0], [-h + col, foot, cz], [-h + col, top - 0.6, cz], [-h + col, top - 0.6, 0], [1, 0, 0], 0.95);
    face(-h - col - 0.14, -h + col + 0.14, top - 0.6, top, cz + 0.1, 1.05);
    edges.push([[-h - col, foot, cz], [-h - col, top - 0.6, cz], 'column'], [[-h + col, foot, cz], [-h + col, top - 0.6, cz], 'column']);
    // the entablature band, standing out over the columns
    const ez = 0.62;
    face(-h, h, top, y1, ez, 1.04);
    s.quad([-h, top, 0], [h, top, 0], [h, top, ez], [-h, top, ez], DOWN, 0.8);
    s.quad([-h, y1, 0], [h, y1, 0], [h, y1, ez], [-h, y1, ez], UP, 1.06);
    edges.push([[-h, top, ez], [h, top, ez], 'band'], [[-h, y1, ez], [h, y1, ez], 'course']);
  }
  // the attic: plain wall, a pilaster on the bay's edge, the crowning cornice
  const y0 = levels[3], y1 = levels[4];
  face(-h, h, y0, y1 - 1.4);
  face(-h - 0.42, -h + 0.42, y0 + 1.0, y1 - 1.4, 0.3, 1.03);
  s.quad([-h - 0.42, y0 + 1.0, 0], [-h - 0.42, y0 + 1.0, 0.3], [-h - 0.42, y1 - 1.4, 0.3], [-h - 0.42, y1 - 1.4, 0], [-1, 0, 0], 0.95);
  s.quad([-h + 0.42, y0 + 1.0, 0], [-h + 0.42, y0 + 1.0, 0.3], [-h + 0.42, y1 - 1.4, 0.3], [-h + 0.42, y1 - 1.4, 0], [1, 0, 0], 0.95);
  edges.push([[-h - 0.42, y0 + 1.0, 0.3], [-h - 0.42, y1 - 1.4, 0.3], 'column'], [[-h + 0.42, y0 + 1.0, 0.3], [-h + 0.42, y1 - 1.4, 0.3], 'column']);
  face(-h, h, y0, y0 + 1.0, 0.3, 1.03);                       // the attic's base course
  s.quad([-h, y0 + 1.0, 0], [h, y0 + 1.0, 0], [h, y0 + 1.0, 0.3], [-h, y0 + 1.0, 0.3], UP, 1.06);
  edges.push([[-h, y0 + 1.0, 0.3], [h, y0 + 1.0, 0.3], 'band']);
  face(-h, h, y1 - 1.4, y1, 0.7, 1.05);
  s.quad([-h, y1 - 1.4, 0], [h, y1 - 1.4, 0], [h, y1 - 1.4, 0.7], [-h, y1 - 1.4, 0.7], DOWN, 0.8);
  edges.push([[-h, y1 - 1.4, 0.7], [h, y1 - 1.4, 0.7], 'band'], [[-h, y1, 0.7], [h, y1, 0.7], 'rim']);
  return { geometry: s.finish(), edges };
}

/** Ink weights of the building's edge classes, in the units of palette.js INK_WEIGHTS. */
const WEIGHT = { rim: INK_WEIGHTS.landmark * 1.5, course: INK_WEIGHTS.landmark, band: 1.0, arch: 1.35, column: 0.9, window: 1.2, seat: 0.7 };

/**
 * @param {{length_m?: number, width_m?: number, height_m?: number, bays?: number}} [size]
 * @param {ReturnType<typeof createCityUniforms>} [uniforms] the city's, so it stands in the same light and haze
 * @returns {THREE.Group} userData: {triangles, edges, dispose()}
 */
export function buildAmphitheatre(size = {}, uniforms = createCityUniforms()) {
  const a = (size.length_m ?? 188) / 2, b = (size.width_m ?? 156) / 2, H = size.height_m ?? 48, n = size.bays ?? 80;
  const levels = STOREYS.map((y) => (y * H) / 48);
  const pts = ellipsePoints(a, b, n);
  const width = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
  const { geometry, edges } = bayGeometry(width, levels);
  const material = createWashMaterial(uniforms);
  const stone = new THREE.Color(STONE);
  const group = new THREE.Group();
  group.name = 'amphitheatre';

  // the bays round the oval
  const records = [], segs = [];
  const frames = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const dx = (q[0] - p[0]) / len, dz = (q[1] - p[1]) / len;
    const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let out = [dz, -dx];
    if (out[0] * mid[0] + out[1] * mid[1] < 0) out = [-out[0], -out[1]];
    // keep the frame right-handed whichever way the points turn (x cross y = z, the way out)
    const X = [dx, 0, dz], Z = [out[0], 0, out[1]];
    const handed = X[2] * Z[0] - X[0] * Z[2];       // (X x Y) . Z with Y up, up to sign
    const xs = handed > 0 ? -1 : 1;
    const k = (len / width) * xs;
    const f = { o: [mid[0], 0, mid[1]], x: [X[0] * k, 0, X[2] * k], z: Z };
    frames.push(f);
    place(records, f.o, f.x, [0, 1, 0], f.z, stone);
    for (const [u, v, cls] of edges) {
      const w = (e) => [f.o[0] + f.x[0] * e[0] + f.z[0] * e[2], e[1], f.o[2] + f.x[2] * e[0] + f.z[2] * e[2]];
      const A = w(u), B = w(v);
      segs.push(A[0], A[1], A[2], B[0], B[1], B[2], WEIGHT[cls] ?? 1);
    }
  }
  const pool = createPiecePool(geometry, material, 'arcade.bay', n);
  pool.fill([records]);
  group.add(pool.object);

  // the bowl: rim, inner wall, seating, podium, arena; and the attic's small windows in every other bay
  const pos = [], nor = [], col = [], hgt = [];
  let tris = 0;
  const sand = new THREE.Color(SAND);
  const push = (p, q, r, c, hint) => {
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    let m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (m[0] * hint[0] + m[1] * hint[1] + m[2] * hint[2] < 0) { [q, r] = [r, q]; m = m.map((x) => -x); }
    const l = Math.hypot(...m) || 1;
    for (const t of [p, q, r]) { pos.push(...t); nor.push(m[0] / l, m[1] / l, m[2] / l); col.push(c.r, c.g, c.b); hgt.push(Math.max(0, t[1])); }
    tris++;
  };
  const grey = (g) => stone.clone().multiplyScalar(g);
  // rings as (inset from the outer wall, height, colour of the band that ends there)
  const arenaIn = Math.min(a, b) * 0.69;       // the arena is about 83 x 48 m
  // The sand stands a little over the ground (the floor was timber over the hypogeum): at 0 the terrain, flattened
  // under the building but coarser from afar, came through it in specks.
  const ARENA_Y = 1.5;
  const rings = [
    [0, H, null], [2.6, H, grey(1.03)], [2.6, H * 0.86, grey(0.92)], [13, H * 0.74, grey(0.97)],
    [13, H * 0.66, grey(0.88)], [arenaIn * 0.55, H * 0.36, grey(0.99)], [arenaIn - 4, H * 0.09, grey(0.95)], [arenaIn, H * 0.09, grey(1.0)], [arenaIn, ARENA_Y, grey(0.86)],
  ];
  const ringAt = (inset, y) => ellipsePoints(a - inset, b - inset, n).map((p) => [p[0], y, p[1]]);
  let prev = ringAt(rings[0][0], rings[0][1]);
  for (let r = 1; r < rings.length; r++) {
    const cur = ringAt(rings[r][0], rings[r][1]);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const flat = Math.abs(rings[r][1] - rings[r - 1][1]) < 1e-6;
      const hint = flat ? [0, 1, 0] : [-prev[i][0], Math.abs(rings[r][0] - rings[r - 1][0]) > 0.1 ? Math.hypot(prev[i][0], prev[i][2]) : 0, -prev[i][2]];
      push(prev[i], prev[j], cur[j], rings[r][2], hint);
      push(prev[i], cur[j], cur[i], rings[r][2], hint);
    }
    if (r === 3 || r === 5 || r === 6) for (let i = 0; i < n; i++) { const j = (i + 1) % n; segs.push(...cur[i], ...cur[j], WEIGHT.seat); }
    if (r === 1) for (let i = 0; i < n; i++) { const j = (i + 1) % n; segs.push(...cur[i], ...cur[j], WEIGHT.band); }
    prev = cur;
  }
  for (let i = 0; i < n; i++) push(prev[i], prev[(i + 1) % n], [0, ARENA_Y, 0], sand, [0, 1, 0]);
  const dark = grey(0.5);
  for (let i = 0; i < n; i += 2) {
    const f = frames[i];
    const y = levels[3] + (H - levels[3]) * 0.42, s2 = 0.75;
    const w = (x, yy) => [f.o[0] + f.x[0] * x + f.z[0] * 0.06, yy, f.o[2] + f.x[2] * x + f.z[2] * 0.06];
    const c = [w(-s2, y), w(s2, y), w(s2, y + 1.7), w(-s2, y + 1.7)];
    push(c[0], c[1], c[2], dark, f.z);
    push(c[0], c[2], c[3], dark, f.z);
    for (let k = 0; k < 4; k++) segs.push(...c[k], ...c[(k + 1) % 4], WEIGHT.window);
  }
  const g = new THREE.BufferGeometry();
  const count = pos.length / 3;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
  g.setAttribute('height', new THREE.BufferAttribute(new Float32Array(hgt), 1));
  g.setAttribute('mat', new THREE.BufferAttribute(new Float32Array(count).fill(MAT.stone), 1));
  g.setAttribute('ruv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  const bowl = new THREE.Mesh(g, material);
  bowl.name = 'bowl';
  group.add(bowl);

  // Its ink is read from far across the roofs: it keeps its strength to a kilometre, and from the far view over the
  // whole town (3.5 km off) it still carries its outline as the houses round it do (map-landmarks.js thins it there).
  const ink = createInkMesh(new Float32Array(segs), { ...uniforms, uInkFade: { value: new THREE.Vector2(2600, 7000) } }, { opacity: 0.8 });
  ink.name = 'amphitheatre-ink';
  group.add(ink);
  group.traverse((o) => { o.frustumCulled = false; });

  group.userData = {
    triangles: n * geometry.userData.triangles + tris + (segs.length / 7) * 2,
    edges: segs.length / 7,
    dispose() { pool.dispose(); g.dispose(); material.dispose(); ink.geometry.dispose(); ink.material.dispose(); },
  };
  return group;
}
