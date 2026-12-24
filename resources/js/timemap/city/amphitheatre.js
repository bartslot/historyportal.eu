import * as THREE from 'three';
import { soup, place, createPiecePool } from './pieces/geometry.js';
import { MAT, createWashMaterial, createCityUniforms } from './wash-material.js';
import { createInkMesh } from './ink-lines.js';
import { STONE, SAND, INK, INK_WEIGHTS } from './palette.js';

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
const WEIGHT = { rim: INK_WEIGHTS.landmark * 1.05, course: INK_WEIGHTS.landmark, band: 1.0, arch: 1.35, column: 0.9, window: 1.2, seat: 0.7 };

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

  const wob = (k) => { const v = Math.sin(k * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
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
      // look5: the crown is no machined edge: the pen presses and lifts along it, bay by bay, and its stones lie a hand off level
      if (cls === 'rim') { A[1] += 0.5 * (wob(i) - 0.5); B[1] += 0.5 * (wob((i + 1) % n) - 0.5); if (xs < 0) [A[1], B[1]] = [B[1], A[1]]; }
      const press = cls === 'rim' ? 0.6 + 0.8 * wob(i + 200) : cls === 'course' || cls === 'band' ? 0.72 + 0.5 * wob(i * 3 + Math.round(u[1]) * 17) : 1;
      segs.push(A[0], A[1], A[2], B[0], B[1], B[2], (WEIGHT[cls] ?? 1) * press);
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
  // the attic's windows, one in every other bay: an upright opening under a lintel, dark with the pen's strokes over it
  // (MAT.opening), its frame drawn in four loose lines, no two of a size (look5: they were all one square)
  const openFrom = pos.length / 3, dark = grey(0.42);
  for (let i = 0; i < n; i += 2) {
    const f = frames[i], r = (k) => wob(i * 7 + k) - 0.5;
    const y = levels[3] + (H - levels[3]) * (0.40 + 0.03 * r(1)), hw = 0.86 + 0.16 * r(2), h2 = 2.5 + 0.5 * r(3), off = 0.3 * r(4);
    const w = (x, yy, o = 0.06) => [f.o[0] + f.x[0] * (x + off) + f.z[0] * o, yy, f.o[2] + f.x[2] * (x + off) + f.z[2] * o];
    const c = [w(-hw, y), w(hw, y), w(hw + 0.06 * r(5), y + h2), w(-hw, y + h2 + 0.12 * r(6))];
    push(c[0], c[1], c[2], dark, f.z);
    push(c[0], c[2], c[3], dark, f.z);
    const line = (p, q, k) => segs.push(...p, ...q, k);
    line(w(-hw - 0.45, y - 0.12, 0.1), w(hw + 0.4, y - 0.05, 0.1), 0.8);                 // the sill, past the opening
    line(w(-hw - 0.4, y + h2 + 0.1, 0.1), w(hw + 0.5, y + h2 + 0.02, 0.1), 1.3);         // the lintel, the heavier
    line(w(-hw - 0.35, y + h2 + 0.6, 0.1), w(hw + 0.4, y + h2 + 0.55, 0.1), 0.6);
    line(w(-hw, y, 0.1), w(-hw, y + h2, 0.1), 0.9); line(w(hw, y, 0.1), w(hw, y + h2, 0.1), 0.6);
  }
  const openTo = pos.length / 3;
  const g = new THREE.BufferGeometry();
  const count = pos.length / 3;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
  g.setAttribute('height', new THREE.BufferAttribute(new Float32Array(hgt), 1));
  g.setAttribute('mat', new THREE.BufferAttribute(new Float32Array(count).fill(MAT.stone).fill(MAT.opening, openFrom, openTo), 1));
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

// ── The far icon ────────────────────────────────────────────────────────────────────────────────────────────
// Far out on the lesson map the Colosseum is a SIGN of Rome, drawn the way the chart draws its mountains: a small
// pen-and-wash picture seen from a little above, a bold dark outline round it. Bart 12-21: the true building held at
// 90 px read as a pale ring from straight above, no ink, covering the coast. This is the same building in few strokes:
// the oval drum with its three arcades (`bays` arches a tier, dark mouths) and the attic, the bowl and the arena seen
// over the rim. It is drawn in screen space by map-landmarks.js (an orthographic camera tilted to a fixed view from
// above), so its outline and arches keep their weight in pixels at any zoom.
//
// Frame as buildAmphitheatre's: metres, y up, the long axis along z, centre at the origin, ground at y = 0. The walls
// are drawn `heightScale` times their real height (a drawn sign stands taller than life, as the chart's peaks do);
// map-landmarks.js scales y back towards 1 as the icon becomes the building near its real size.

/**
 * The far icon's wash fades out on the pixels the building's wash fades in on: both drop a pixel by the same screen hash
 * and uFade, so with the icon's uFade at s and the building's at 1 - s each pixel of the crossing is one or the other.
 * (The pens keep the same pixels as the wash and also cross by their opacity.)
 */
export const invertFade = (material) => {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;', 'if (hash(floor(gl_FragCoord.xy)) < 1.0 - uFade) discard;');
  };
  material.customProgramCacheKey = () => 'far-icon-fade';
  return material;
};

const FAR_DARK = '#a68a6c';     // a step lighter than palette OPENING: at a few pixels a mouth darker than this reads as a hole in the map

/** The bold outline of a far icon: back faces pushed out a few pixels on screen, for any mesh with outward normals. */
export function farOutlineMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms: { uResolution: uniforms.uResolution, uFade: uniforms.uFade, uOpacity: { value: 1 }, uOutlinePx: { value: 2.2 }, uInk: { value: new THREE.Color(INK) } },
    vertexShader: /* glsl */`
      uniform vec2 uResolution;
      uniform float uOutlinePx;
      void main() {
        vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec4 d = projectionMatrix * vec4(mat3(modelViewMatrix) * normal, 0.0);
        vec2 px = d.xy * uResolution;
        if (dot(px, px) > 1e-12) c.xy += normalize(px) * uOutlinePx * 2.0 / uResolution * c.w;
        gl_Position = c;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uInk;
      uniform float uOpacity;
      uniform float uFade;
      // the wash's hash: where the wash leaves a pixel to the building, the hull's far faces behind it must not show
      float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      void main() {
        if (hash(floor(gl_FragCoord.xy)) < 1.0 - uFade) discard;
        gl_FragColor = vec4(uInk, uOpacity);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
  });
}

/** The pen of a far icon. */
export function farInk(segs, uniforms) {
  const ink = createInkMesh(new Float32Array(segs), uniforms, { opacity: 0.92, depthBias: 0.02 });
  // the pen keeps the wash's pixels (so no hidden line shows through a pixel the wash left), and fades by its opacity too
  ink.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;',
      'vec3 p3 = fract(floor(gl_FragCoord.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); if (fract((p3.x + p3.y) * p3.z) < 1.0 - uFade) discard;');
  };
  ink.material.customProgramCacheKey = () => 'far-icon-ink';
  return ink;
}

/**
 * @param {{length_m?: number, width_m?: number, height_m?: number, bays?: number, heightScale?: number}} [size]
 * @param {ReturnType<typeof createCityUniforms>} [uniforms] the icon's own (an orthographic camera: uMPerW 0, uCenterW 1)
 * @returns {THREE.Group} userData: {triangles, edges, heightScale, dispose()}; children 'amphitheatre-far-wash', '-outline', '-ink' (their opacity: uOpacity)
 */
export function buildAmphitheatreFar(size = {}, uniforms = createCityUniforms()) {
  const a = (size.length_m ?? 188) / 2, b = (size.width_m ?? 156) / 2;
  const heightScale = size.heightScale ?? 2.1;
  const H = (size.height_m ?? 48) * heightScale, n = size.bays ?? 16;
  const levels = STOREYS.map((y) => (y * H) / 48);
  const pts = ellipsePoints(a, b, n);
  const stone = new THREE.Color(STONE), sand = new THREE.Color(SAND), dark = new THREE.Color(FAR_DARK);
  const pos = [], nor = [], col = [], hgt = [], segs = [];
  let tris = 0;
  const push = (p, q, r, c, hint) => {
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    let m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (m[0] * hint[0] + m[1] * hint[1] + m[2] * hint[2] < 0) { [q, r] = [r, q]; m = m.map((x) => -x); }
    const l = Math.hypot(...m) || 1;
    for (const t of [p, q, r]) { pos.push(...t); nor.push(m[0] / l, m[1] / l, m[2] / l); col.push(c.r, c.g, c.b); hgt.push(Math.max(0, t[1])); }
    tris++;
  };
  const quad = (p, q, r, s, c, hint) => { push(p, q, r, c, hint); push(p, r, s, c, hint); };
  const line = (p, q, w) => segs.push(p[0], p[1], p[2], q[0], q[1], q[2], w);
  const grey = (g) => stone.clone().multiplyScalar(g);

  // the drum: one flat face a bay, the arches laid on it a little proud, so each mouth is a clean dark shape
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let out = [(q[1] - p[1]) / len, -(q[0] - p[0]) / len];
    if (out[0] * mid[0] + out[1] * mid[1] < 0) out = [-out[0], -out[1]];
    const hint = [out[0], 0, out[1]];
    // a point on this bay's face: u 0..1 from p to q, y up, d metres out of the face
    const at = (u, y, d = 0) => [p[0] + (q[0] - p[0]) * u + out[0] * d, y, p[1] + (q[1] - p[1]) * u + out[1] * d];
    quad(at(0, 0), at(1, 0), at(1, H), at(0, H), stone, hint);
    const INK_OUT = 0.6;
    for (let k = 0; k < 3; k++) {
      const y0 = levels[k], y1 = levels[k + 1], th = y1 - y0;
      const foot = y0 + (k === 0 ? 0 : 0.12 * th), apex = y1 - 0.14 * th;
      const hw = 0.27, r = hw * len, spring = Math.max(foot + 0.2 * th, apex - r);
      const outline = [];
      const lift = 0.35;
      // the mouth: a rectangle to the springing line, then the round head (as a fan from its centre)
      quad(at(0.5 - hw, foot, lift), at(0.5 + hw, foot, lift), at(0.5 + hw, spring, lift), at(0.5 - hw, spring, lift), dark, hint);
      const SEG = 5;
      for (let s = 0; s <= SEG; s++) {
        const t = Math.PI - (s / SEG) * Math.PI;
        outline.push([0.5 + Math.cos(t) * hw, spring + Math.sin(t) * (apex - spring)]);
      }
      for (let s = 0; s < SEG; s++) push(at(0.5, spring, lift), at(outline[s][0], outline[s][1], lift), at(outline[s + 1][0], outline[s + 1][1], lift), dark, hint);
      // ink: up the left jamb, round the head, down the right; the course at the tier's top and the parapet the upper arches stand on
      const ring = [[0.5 - hw, foot], ...outline, [0.5 + hw, foot]];
      for (let s = 0; s + 1 < ring.length; s++) line(at(ring[s][0], ring[s][1], INK_OUT), at(ring[s + 1][0], ring[s + 1][1], INK_OUT), WEIGHT_FAR.arch);
      if (k > 0) line(at(0, foot, INK_OUT), at(1, foot, INK_OUT), WEIGHT_FAR.sill);
      line(at(0, y1, INK_OUT), at(1, y1, INK_OUT), WEIGHT_FAR.course);
    }
    // the attic: a small dark window in every other bay, and the cornice
    if (i % 2 === 0) {
      const y = levels[3] + (H - levels[3]) * 0.38, h2 = (H - levels[3]) * 0.24;
      quad(at(0.42, y, 0.35), at(0.58, y, 0.35), at(0.58, y + h2, 0.35), at(0.42, y + h2, 0.35), dark, hint);
    }
    line(at(0, H, INK_OUT), at(1, H, INK_OUT), WEIGHT_FAR.rim);
    line(at(0, 0, INK_OUT), at(1, 0, INK_OUT), WEIGHT_FAR.rim);
  }

  // the bowl over the rim: the walk on the wall's top, the inner wall in shade, the seats falling to the arena
  const m = n * 2;
  // the bowl is drawn shallow (the arena half way up the wall), so the sand shows over the rim from a sign's low view
  const arenaIn = Math.min(a, b) * 0.69;
  const rings = [
    [0, H, null], [3, H, grey(1.03)], [4.5, H * 0.92, grey(0.78)], [16, H * 0.84, grey(0.95)],
    [arenaIn * 0.6, H * 0.68, grey(0.9)], [arenaIn - 3, H * 0.6, grey(0.86)], [arenaIn, H * 0.56, grey(0.74)],
  ];
  const ringAt = (inset, y) => ellipsePoints(a - inset, b - inset, m).map((p) => [p[0], y, p[1]]);
  let prev = ringAt(rings[0][0], rings[0][1]);
  for (let r = 1; r < rings.length; r++) {
    const cur = ringAt(rings[r][0], rings[r][1]);
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m;
      const flat = Math.abs(rings[r][1] - rings[r - 1][1]) < 1e-6;
      const hint = flat ? [0, 1, 0] : [-prev[i][0], Math.hypot(prev[i][0], prev[i][2]) * 0.3, -prev[i][2]];
      quad(prev[i], prev[j], cur[j], cur[i], rings[r][2], hint);
    }
    if (r === 1 || r === 3 || r === rings.length - 1) for (let i = 0; i < m; i++) line(cur[i], cur[(i + 1) % m], r === 1 ? WEIGHT_FAR.course : WEIGHT_FAR.seat);
    prev = cur;
  }
  for (let i = 0; i < m; i++) push(prev[i], prev[(i + 1) % m], [0, H * 0.56, 0], sand, [0, 1, 0]);

  const g = new THREE.BufferGeometry();
  const count = pos.length / 3;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
  g.setAttribute('height', new THREE.BufferAttribute(new Float32Array(hgt), 1));
  g.setAttribute('mat', new THREE.BufferAttribute(new Float32Array(count).fill(MAT.stone), 1));
  g.setAttribute('ruv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  const material = invertFade(createWashMaterial(uniforms));
  const wash = new THREE.Mesh(g, material);
  wash.name = 'amphitheatre-far-wash';

  // the bold outline: the drum's hull, its back faces pushed out a few pixels on screen (the classic inverted hull), so the
  // whole silhouette carries one firm line whichever way the map is turned
  const hull = ellipsePoints(a, b, m);
  const hp = [], hn = [], hi = [];
  for (const [x, z] of hull) {
    const r = Math.hypot(x / (b * b), z / (a * a)) || 1;   // the ellipse's normal
    const nx = x / (b * b) / r, nz = z / (a * a) / r;
    hp.push(x, 0, z, x, H, z);
    hn.push(nx * 0.7, -0.7, nz * 0.7, nx * 0.7, 0.7, nz * 0.7);
  }
  const top = hp.length / 3, bottom = top + 1;
  hp.push(0, H, 0, 0, 0, 0);
  hn.push(0, 1, 0, 0, -1, 0);
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % m;
    const [b0, t0, b1, t1] = [2 * i, 2 * i + 1, 2 * j, 2 * j + 1];
    hi.push(b0, b1, t1, b0, t1, t0, t0, t1, top, b1, b0, bottom);
  }
  const hg = new THREE.BufferGeometry();
  hg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(hp), 3));
  hg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(hn), 3));
  hg.setIndex(hi);
  // the winding above has to face out for BackSide to keep the far faces: check one wall face and flip if needed
  {
    const v = (k) => new THREE.Vector3(hp[3 * k], hp[3 * k + 1], hp[3 * k + 2]);
    const [A, B, C] = [v(hi[0]), v(hi[1]), v(hi[2])];
    const fn = B.clone().sub(A).cross(C.clone().sub(A));
    const mid = A.clone().add(B).add(C);
    if (fn.x * mid.x + fn.z * mid.z < 0) { for (let k = 0; k < hi.length; k += 3) [hi[k + 1], hi[k + 2]] = [hi[k + 2], hi[k + 1]]; hg.setIndex(hi); }
  }
  const outlineMat = farOutlineMaterial(uniforms);
  const outline = new THREE.Mesh(hg, outlineMat);
  outline.name = 'amphitheatre-far-outline';

  const ink = farInk(segs, uniforms);
  ink.name = 'amphitheatre-far-ink';

  const group = new THREE.Group();
  group.name = 'amphitheatre-far';
  group.add(wash, outline, ink);
  group.traverse((o) => { o.frustumCulled = false; });
  group.userData = {
    triangles: tris + hi.length / 3 + (segs.length / 7) * 2,
    edges: segs.length / 7,
    heightScale,
    dispose() { g.dispose(); material.dispose(); hg.dispose(); outlineMat.dispose(); ink.geometry.dispose(); ink.material.dispose(); },
  };
  return group;
}

/** Ink weights of the far icon, in CSS pixels times its pen (map-landmarks.js sets uPx). */
const WEIGHT_FAR = { rim: 1.5, course: 0.75, sill: 0.5, arch: 0.55, seat: 0.7 };
