import * as THREE from 'three';
import { noiseGlsl, noiseUniform } from './noise-table.js';
import { INK, HAZE } from './palette.js';
import { fill, splat, polysOf, ringsOf, hollow } from './street-mesh.js';

// The water of a town and its edges, drawn by hand (look army round 3): one mesh (two where it is walled) over the map's own water, close by.
// The water is a sheet of quads whose shader lays the washes, the ripples, the glints of bare paper and the houses' broken
// reflections; the same sheet runs a little up the land, where a bank of earth has its shingle, its grass and its tufts.
// Where the bank is walled (styles.js banks) a ribbon stands along it: the wall's face down to the water, its edge of long
// stones, the ground behind it, and in Venice the mooring poles. One texture holds the distances, as for the streets.

/** Metres: how far the distance to the shore reaches, how far a bank is drawn up the land, how far the sheet goes past the plan. */
const REACH = 16, BANK = 15, PAST = 90;
const BLOCK = 4;   // cells to a side where the ground is level
const QUAD = 8, STEP = 4, SHADOW_REACH = 4, H_MAX = 32;

const hash = (x, y, k = 0) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const toLine = (p, line) => {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz));
  }
  return best;
};

const inside = ([x, z], ring) => {
  let is = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if ((ring[i][1] > z) !== (ring[j][1] > z) && x < ((ring[j][0] - ring[i][0]) * (z - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) is = !is;
  return is;
};

/**
 * Where a town's bank is walled: a question to ask of a point of its shore (local metres).
 * @param {object} [banks] styles.js banks: {kind: 'quay' | 'bank', walls: [{line: [lng, lat][], r}]}: `kind` everywhere, and walls along the lines
 */
export function walledAt(banks, local) {
  const lines = (banks?.walls ?? []).map((w) => ({ line: w.line.map(local), r: w.r ?? 40 }));
  return (x, z) => banks?.kind === 'quay' || lines.some((l) => toLine([x, z], l.line) < l.r);
}

/**
 * The distances round a town's water over the plan's box, a texel a metre (more for a wide town).
 * Red: to the shore, over half on the water. Green: to a painted shadow's edge, over half in it. Blue: how high the house on
 * this spot stands, H_MAX metres at 255. Alpha: 255 on a bank of earth, 0 at a wall.
 * @returns {Generator<undefined, {data: Uint8Array, W: number, H: number, x0: number, z0: number, texel: number, sd: (x: number, z: number) => number, shores: number[][][]}|null>}
 */
export function* shoreFieldSteps(plan, water, local, walled = () => false, beyond = []) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const g of [plan.street, plan.squares]) for (const r of ringsOf(g)) for (const p of r) { const [x, z] = local(p); x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  if (!Number.isFinite(x0)) return null;
  for (const p of beyond) { const [x, z] = local(p); x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  yield;
  x0 = Math.floor((x0 - PAST) / QUAD) * QUAD; z0 = Math.floor((z0 - PAST) / QUAD) * QUAD; x1 += PAST; z1 += PAST;
  const texel = Math.max(1, Math.ceil(Math.max(x1 - x0, z1 - z0) / 1500)), W = Math.ceil((x1 - x0) / QUAD) * QUAD / texel | 0, H = Math.ceil((z1 - z0) / QUAD) * QUAD / texel | 0;
  const T = (rings) => rings.map((r) => r.map(([x, z]) => [(x - x0) / texel, (z - z0) / texel]));
  const wet = new Uint8Array(W * H), rings = [];
  for (const f of water?.features ?? []) for (const poly of f.properties?.kind === 'area' ? polysOf(f.geometry) : []) {
    const m = poly.map((r) => r.map(local)).filter((r) => r.length > 2);
    if (!m.length || !m[0].some(([x, z]) => x > x0 - 4000 && x < x1 + 4000 && z > z0 - 4000 && z < z1 + 4000)) continue;
    yield* fill(wet, W, H, T(m));
    rings.push(...m);
    yield;
  }
  if (!wet.includes(1)) return null;
  const isWet = (x, z) => { const i = Math.floor((x - x0) / texel), j = Math.floor((z - z0) / texel); return i >= 0 && j >= 0 && i < W && j < H ? wet[j * W + i] : 0; };
  // the shore: the outlines where one side is water and the other is not (two waters that touch have no shore between them)
  const shores = [];
  let n = 0;
  for (const r of rings) {
    let run = null;
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.05) continue;
      const parts = Math.max(1, Math.ceil(L / STEP)), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
      for (let k = 0; k < parts; k++) {
        const p = [a[0] + ((b[0] - a[0]) * k) / parts, a[1] + ((b[1] - a[1]) * k) / parts], q = [a[0] + ((b[0] - a[0]) * (k + 1)) / parts, a[1] + ((b[1] - a[1]) * (k + 1)) / parts];
        const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, off = 1.3 * texel, left = isWet(mx + nx * off, mz + nz * off), right = isWet(mx - nx * off, mz - nz * off);
        const inBox = mx > x0 + 2 && mz > z0 + 2 && mx < x1 - 2 && mz < z1 - 2;
        if (!inBox || !!left === !!right) { run = null; continue; }
        const side = left ? 1 : -1;
        if (!run || run.side !== side) { run = Object.assign([p], { side }); shores.push(run); }
        run.push(q);
      }
      if (++n % 200 === 0) yield;
    }
  }
  const far = new Uint8Array(W * H).fill(255);
  yield* splat(far, W, H, T(shores), REACH / texel, false, null);
  const dark = new Uint8Array(W * H), gloom = new Uint8Array(W * H).fill(255);
  const D = T(ringsOf(plan.shadows).map((r) => r.map(local)));
  yield;
  yield* fill(dark, W, H, D);
  const lines = plan.shadow_edge ? (plan.shadow_edge.type === 'LineString' ? [plan.shadow_edge.coordinates] : plan.shadow_edge.type === 'MultiLineString' ? plan.shadow_edge.coordinates : ringsOf(plan.shadow_edge)) : [];
  yield;
  yield* splat(gloom, W, H, T(lines.map((r) => r.map(local))), SHADOW_REACH / texel, false, null);
  const tall = new Uint8Array(W * H), one = new Uint8Array(W * H);
  for (const [k, l] of [...(plan.lots ?? []), ...(plan.landmarks ?? [])].entries()) {
    if (k % 100 === 99) yield;
    if (!l.polygon || l.parts?.some((p) => p.t === 'bridge')) continue;
    const [r] = T([l.polygon.map(local)]);
    let ax = W, az = H, bx = 0, bz = 0;
    for (const [x, z] of r) { ax = Math.min(ax, x); bx = Math.max(bx, x); az = Math.min(az, z); bz = Math.max(bz, z); }
    ax = Math.max(0, Math.floor(ax)); az = Math.max(0, Math.floor(az)); bx = Math.min(W - 1, Math.ceil(bx)); bz = Math.min(H - 1, Math.ceil(bz));
    if (ax > bx || az > bz) continue;
    let any = false;
    for (let j = az; j <= bz && !any; j += 4) for (let i = ax; i <= bx; i += 4) if (far[j * W + i] < 255) { any = true; break; }
    if (!any && far[Math.min(H - 1, Math.round((az + bz) / 2)) * W + Math.min(W - 1, Math.round((ax + bx) / 2))] === 255) continue;   // far from any water
    const h = Math.min(255, Math.round(((l.height_m ?? (l.floors ?? 2) * 3.2 + 2) / H_MAX) * 255));
    yield* fill(one, W, H, [r]);
    for (let j = az; j <= bz; j++) for (let i = ax; i <= bx; i++) { const o = j * W + i; if (one[o]) { tall[o] = h; one[o] = 0; } }
  }
  // which bank each spot belongs to: asked every 4 m, near the shore only
  const earth = new Uint8Array(W * H).fill(255), C = 4;
  for (let j = 0; j < H; j += C) {
    if (j % 64 === 0) yield;
    for (let i = 0; i < W; i += C) {
      if (!walled(x0 + (i + C / 2) * texel, z0 + (j + C / 2) * texel)) continue;
      for (let y = j; y < Math.min(H, j + C); y++) for (let x = i; x < Math.min(W, i + C); x++) earth[y * W + x] = 0;
    }
  }
  // nor is there any bank where a street comes down to the water: from high up its own stones are not drawn, and the landing of
  // Baghdad's bridge lay under the grass (Mac, check 51)
  const road = new Uint8Array(W * H);
  for (const g of [plan.street, plan.squares]) for (const poly of polysOf(g)) yield* fill(road, W, H, T(poly.map((r) => r.map(local))));
  for (let k = 0; k < W * H; k++) if (road[k] && !wet[k]) earth[k] = 0;
  yield;
  const data = new Uint8Array(W * H * 4), sign = (d, inside) => (inside ? 128 + d * 0.498 : 127 - d * 0.498);
  for (let k = 0; k < W * H; k++) {
    if (k % 200000 === 199999) yield;
    data[k * 4] = sign(far[k], wet[k]); data[k * 4 + 1] = sign(gloom[k], dark[k]); data[k * 4 + 2] = tall[k]; data[k * 4 + 3] = earth[k];
  }
  const sd = (x, z) => {   // metres to the shore, over nought on the water
    const i = Math.min(W - 1, Math.max(0, Math.floor((x - x0) / texel))), j = Math.min(H - 1, Math.max(0, Math.floor((z - z0) / texel)));
    return ((data[(j * W + i) * 4] - 127.5) / 127.5) * REACH;
  };
  return { data, W, H, x0, z0, texel, sd, shores };
}

/** Growing lists for the mesh. part: 0 the sheet, 1 a wall's face, 2 its top, 3 a pole */
function lists() {
  const pos = [], uv = [], part = [], high = [], index = [];
  const put = (p, u, k, h = 0) => { pos.push(p[0], p[1], p[2]); uv.push(u[0], u[1]); part.push(k); high.push(h); return part.length - 1; };
  return { pos, uv, part, high, index, put, quad: (a, b, c, d) => index.push(a, b, c, a, c, d) };
}

/**
 * The walls along the water: a face, an edge of long stones and `deck` metres of ground behind it, on the shores where walled() says so.
 * Their top is level with the ground a few steps inland, `least` metres over the water or more.
 */
export function quayRibbon(out, shores, walled, yOf, { deck = 0.7, inland = 4, least = 0.9, most = 6, smooth = 3, bridges = [] } = {}) {
  const posts = [];
  for (const line of shores) {
    const n = line.length;
    if (n < 2) continue;
    const s = line.side, normal = [];   // towards the land
    for (let i = 0; i < n; i++) {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      normal.push([(s * (b[1] - a[1])) / L, (-s * (b[0] - a[0])) / L]);
    }
    const on = line.map((p) => walled(p[0], p[1]));
    const water = line.map((p, i) => yOf.water(p[0] - normal[i][0] * 6, p[1] - normal[i][1] * 6));
    let top = line.map((p, i) => Math.min(water[i] + most, Math.max(water[i] + least, yOf.land(p[0] + normal[i][0] * inland, p[1] + normal[i][1] * inland))));
    for (let k = 0; k < smooth; k++) top = top.map((v, i) => (top[Math.max(0, i - 1)] + v * 2 + top[Math.min(n - 1, i + 1)]) / 4);
    let along = 0, was = null, crossed = false;
    for (let i = 0; i < n; i++) {
      if (i) along += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
      if (!on[i]) { was = null; continue; }
      const under = bridges.some((b) => inside(line[i], b));   // where a bridge comes ashore its road runs on: no kerb and no grass across it
      const p = line[i], q = normal[i], h = top[i] - water[i], at = (d, y) => [p[0] + q[0] * d, y, p[1] + q[1] * d];
      const row = [out.put(at(0, water[i] - 0.4), [along, -0.4], 1, h), out.put(at(0, top[i]), [along, h], 1, h), out.put(at(-0.12, top[i] + 0.02), [along, 0], 2, h), out.put(at(deck, top[i] + 0.02), [along, deck + 0.12], 2, h)];
      if (was) { out.quad(was[0], row[0], row[1], was[1]); if (deck < 1 || (!crossed && !under)) out.quad(was[2], row[2], row[3], was[3]); }
      was = row; crossed = under;
      posts.push({ p, q, water: water[i], top: top[i], along });
    }
  }
  return posts;
}

/** In a boat of 14 by 3 metres, bow at `bearing`, and a hand's room round it? The larger ships lie out on open water. */
const inBoat = (dx, dz, bearing) => { const b = (bearing * Math.PI) / 180, s = Math.sin(b), c = -Math.cos(b); return Math.abs(dx * s + dz * c) < 7.5 && Math.abs(dx * c - dz * s) < 1.9; };

/** Mooring poles off a quay, singly and in twos and threes, in water wide enough for a boat; none in a ship (ships: [x, z, bearing]). */
export function mooringPoles(out, posts, sd, { every = 11, ships = [] } = {}) {
  let next = 4, last = -1, many = 0;
  for (const [n, { p, q, water, along }] of posts.entries()) {
    if (along < last) next = 5 * hash(n, 1);
    last = along;
    if (along < next) continue;
    next = along + every * (0.5 + 1.3 * hash(n, 2));
    if (sd(p[0] - q[0] * 9, p[1] - q[1] * 9) < 6) continue;   // a narrow canal
    const group = 1 + Math.floor(2.4 * hash(n, 3) ** 2);
    for (let k = 0; k < group; k++) {
      const off = 1.5 + 0.9 * hash(n, 4 + k), side = (k - (group - 1) / 2) * 0.62, r = 0.12 + 0.04 * hash(n, 7 + k), H = 1.9 + 1.3 * hash(n, 10 + k), lean = 0.12 * (hash(n, 13 + k) - 0.5);
      const cx = p[0] - q[0] * off - q[1] * side, cz = p[1] - q[1] * off + q[0] * side;
      if (sd(cx, cz) < 0.8 || ships.some(([x, z, b]) => inBoat(cx - x, cz - z, b))) continue;
      const lo = [], hi = [];
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
        lo.push(out.put([cx + c * r, water - 0.3, cz + s * r], [a, 0], 3, H)); hi.push(out.put([cx + c * r * 0.86 + lean * H, water + H, cz + s * r * 0.86], [a, H], 3, H));
      }
      for (let j = 0; j < 6; j++) out.quad(lo[j], lo[(j + 1) % 6], hi[(j + 1) % 6], hi[j]);
      const cap = out.put([cx + lean * H, water + H + 0.1, cz], [0, H + 0.4], 3, H);
      for (let j = 0; j < 6; j++) out.index.push(hi[j], hi[(j + 1) % 6], cap);
      many++;
    }
  }
  return many;
}

const VERT = /* glsl */`
uniform vec3 uEye;
attribute vec2 aUv;
attribute float aPart;
attribute float aHigh;
varying vec3 vP;
varying vec2 vUv;
varying float vPart;
varying float vHigh;
varying float vW;
void main() {
  vP = position; vUv = aUv; vPart = aPart; vHigh = aHigh;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vW = gl_Position.w;
  // the depth taken nearer the eye, as the streets' is (street-mesh.js); on the sheet aHigh is how far the map's coarser hills may stand over it
  vec3 to = uEye - position; float d = length(to);
  float pull = aPart < 0.5 ? 0.22 + 0.007 * d + 2.0 * aHigh : aPart < 2.5 ? 0.32 + 0.008 * d : 0.05;
  vec4 q = projectionMatrix * modelViewMatrix * vec4(position + to / d * min(pull, 0.5 * d), 1.0);
  gl_Position.z = q.z / q.w * gl_Position.w;
}`;

const FRAG = /* glsl */`
precision highp float;
uniform sampler2D uField;
uniform vec4 uBox;       // the field's corner and size, metres
uniform vec3 uEye;
uniform vec3 uSunDir;
uniform vec3 uHazeCol;
uniform vec2 uHaze;
uniform float uMPerW;
uniform float uStreet;
uniform vec3 uInk;
uniform vec3 uWater;
uniform vec3 uStone;
uniform vec3 uWall;
uniform vec3 uRoof;
uniform vec3 uSand;
uniform vec3 uGrass;
uniform vec3 uDirt;
uniform vec2 uLook;      // the way the view looks, on the ground, in steps of LOOK_STEP from the town's first view
uniform vec2 uLookTo;    // the next one, coming in
uniform float uTurn;     // how far it has, 0..1
uniform vec2 uBank;      // how wide its shingle lies, metres; how much grass grows over it, 0..1
varying vec3 vP;
varying vec2 vUv;
varying float vPart;
varying float vHigh;
varying float vW;

uint hash1(uvec2 q) { q *= uvec2(1597334677u, 3812015801u); uint n = (q.x ^ q.y) * 1597334677u; n ^= n >> 15; n *= 2246822519u; return n ^ (n >> 13); }
float h1(vec2 c) { return float(hash1(uvec2(ivec2(floor(c)) + 40000)) & 65535u) / 65535.0; }
vec2 h2(vec2 c) { uint n = hash1(uvec2(ivec2(floor(c)) + 40000)); return vec2(float(n & 65535u), float(n >> 16)) / 65535.0; }
${noiseGlsl('vn')}
float fbm(vec2 p) { return 0.55 * vn(p) + 0.3 * vn(p * 2.17 + 7.3) + 0.15 * vn(p * 4.9 + 3.1); }
vec4 field(vec2 p) { vec4 t = texture2D(uField, (p - uBox.xy) / uBox.zw); return vec4((t.x * 255.0 - 127.5) / 127.5 * ${REACH.toFixed(1)}, (t.y * 255.0 - 127.5) / 127.5 * ${SHADOW_REACH.toFixed(1)}, t.z * ${H_MAX.toFixed(1)}, t.w); }
float line(float d, float w, float px) { return 1.0 - smoothstep(max(w, 0.5 * px) - 0.5 * px, max(w, 0.5 * px) + 0.5 * px, d); }
float under(float d, float e, float px) { return 1.0 - smoothstep(e - 0.5 * px, e + 0.5 * px, d); }
// a wash: 1 inside its edge, and the rim where it dried in y
vec2 wash(float f, float at) { float a = max(fwidth(f), 1e-4), i = smoothstep(at - a, at + a, f); return vec2(i, i * (1.0 - smoothstep(at + a, at + 0.018 + 3.0 * a, f))); }

void main() {
  vec2 p = vP.xz;
  float px = max(length(dFdx(vP)), 0.001), py = max(length(dFdy(vP)), 0.001), fine = sqrt(px * py);
  float air = uMPerW > 0.0 ? vW * uMPerW : length(uEye - vP);
  float pen = 1.0 - 0.45 * smoothstep(45.0, 160.0, air) - 0.5 * smoothstep(160.0, 520.0, air);
  vec3 paper = vec3(0.992, 0.978, 0.945), ink = uInk, col;
  float inked = 0.0, alpha = uStreet;

  if ((vPart > 2.5 && vUv.y < 0.28) || (vPart > 0.5 && vPart < 1.5 && vUv.y < 0.0)) discard;   // under the water
  if (vPart > 2.5) {                                   // a mooring pole: lit from the left, dark at its wet foot, a line down each side
    vec3 to = normalize(uEye - vP);
    vec2 n = vec2(cos(vUv.x), sin(vUv.x)), e = normalize(to.xz);
    float side = abs(n.x * e.y - n.y * e.x), lit = n.x * e.y - n.y * e.x;
    col = mix(vec3(0.72, 0.555, 0.40), vec3(0.545, 0.40, 0.29), step(0.05, lit * 0.8 + 0.25 * (vn(vUv * vec2(3.0, 1.2) + p * 5.0) - 0.5)));
    col = mix(col, vec3(0.33, 0.33, 0.27), step(vUv.y, 0.42 + 0.16 * vn(vec2(vUv.x * 2.0, p.x))));
    inked = max(smoothstep(0.80, 0.97, side), max(line(abs(vUv.y - vHigh), 0.025, fine), step(0.62, vn(vec2(vUv.x * 5.0, vUv.y * 0.7) + p * 9.0)) * 0.35));
    col = mix(col, ink, inked * 0.85);
  } else if (vPart > 1.5) {                            // the top of a wall: its edge of long pale stones, then trodden ground
    float d = vUv.y, wob = 0.03 * (vn(p * 1.7) - 0.5), W = 0.62;
    float len = 1.9, c = floor(vUv.x / len), j = (c + 0.3 * (h1(vec2(c, 3.0)) - 0.5)) * len, k = (c + 1.0 + 0.3 * (h1(vec2(c + 1.0, 3.0)) - 0.5)) * len;
    if (vUv.x < j) { k = j; c -= 1.0; j = (c + 0.3 * (h1(vec2(c, 3.0)) - 0.5)) * len; } else if (vUv.x > k) { j = k; c += 1.0; k = (c + 1.0 + 0.3 * (h1(vec2(c + 1.0, 3.0)) - 0.5)) * len; }
    if (d < W + wob) {
      float t = h1(vec2(c, 11.0));
      col = mix(paper, uStone, 0.25 + 0.65 * step(0.45, t) * (0.5 + t));
      col = mix(col, uStone * vec3(0.93, 0.915, 0.90), step(0.62, vn(p * 1.9 + 5.0)) * 0.7);
      inked = max(line(min(vUv.x - j, k - vUv.x), 0.014, fine) * 0.75 * pen, max(line(abs(d - W - wob), 0.017, fine) * 0.7 * pen * step(0.2, vn(p * 1.1)), line(d - 0.02, 0.026, fine) * 0.95));
    } else {
      #ifdef DECK
        // the ground along the wall: pale trodden earth in two washes, a few stones and strokes, thin grass at its far side
        vec2 a = wash(fbm(p * 0.21), 0.5), b = wash(fbm(p * 0.33 + 30.0) + 0.05 * (d - 2.0), 0.6);
        col = mix(mix(uSand, paper, 0.45), uDirt, 0.55 * a.x) * (1.0 - 0.06 * a.y);
        col = mix(col, uGrass, 0.7 * b.x) * (1.0 - 0.07 * b.y);
        vec2 g = p / 1.3, f = (fract(g) - 0.5 - 0.6 * (h2(floor(g)) - 0.5)) * 1.3; float who = h1(floor(g) + 3.0), r = 0.04 + 0.07 * fract(who * 7.0), dd = length(f * vec2(0.8, 1.25));
        inked = step(0.6, who) * line(abs(dd - r), 0.01, fine) * 0.6 * pen;
        if (d > float(DECK) - 0.35 + 0.8 * (vn(p * 0.9) - 0.5)) discard;
      #else
        discard;
      #endif
    }
    vec4 f = field(p);
    col = mix(col, col * vec3(0.815, 0.795, 0.855), under(-f.y - 0.12 * (vn(p * 1.6) - 0.5), 0.0, fine));
    col = mix(col, ink, inked);
  } else if (vPart > 0.5) {                            // its face: courses of blocks, darker and green at the waterline
    float y = vUv.y, x = vUv.x, course = vHigh > 1.8 ? 0.46 : max(0.3, vHigh / 3.0), row = floor((vHigh - y) / course), in_ = fract((vHigh - y) / course) * course;
    float len = 1.15, off = h1(vec2(row, 7.0)) * 3.0, c = floor(x / len + off), t = h1(vec2(c, row)), jx = (fract(x / len + off) - 0.12 * (t - 0.5)) * len;
    vec3 nf = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(nf, uEye - vP) < 0.0) nf = -nf;
    float lit = step(0.0, dot(nf.xz, uSunDir.xz));
    col = mix(paper, uStone, 0.35 + 0.6 * step(0.5, t) * t);
    col = mix(col, uStone * vec3(0.90, 0.86, 0.80), 0.8 * wash(fbm(vec2(x * 0.22, y * 0.5) + row * 0.07), 0.52).x);
    col = mix(col * vec3(0.875, 0.86, 0.90), col, lit);
    float tide = y - 0.34 - 0.28 * vn(vec2(x * 0.7, 2.0)) - 0.1 * vn(vec2(x * 3.1, 5.0));
    col = mix(col, vec3(0.50, 0.56, 0.47), 0.62 * step(tide, 0.0));
    float gap = step(0.3, vn(vec2(x * 0.8, row * 3.0)));
    inked = max(max(line(min(in_, course - in_), 0.013, py), line(min(jx, len - jx), 0.013, px)) * 0.55 * gap * pen, max(line(abs(y - vHigh), 0.03, py) * 0.9, line(abs(y), 0.05 + 0.05 * vn(vec2(x * 1.3, 1.0)), py) * 0.9));
    inked = max(inked, line(abs(tide), 0.012, py) * 0.35 * pen);
    col = mix(col, ink, inked);
  } else {
    vec4 f = field(p);
    vec2 side = min(p - uBox.xy, uBox.xy + uBox.zw - p);
    alpha *= smoothstep(4.0, 60.0, min(side.x, side.y));          // where the sheet ends it runs out into the map's own water
    float wob = 0.5 * (vn(p * 0.45) - 0.5) + 0.2 * (vn(p * 1.9 + 9.0) - 0.5), shore = f.x + (f.w > 0.5 ? wob : 0.0);
    // the map turned: the strokes are laid anew, spot by spot, or they ran at the viewer (Mac, check 66)
    vec2 look = uTurn > 0.0 && 0.65 * vn(p * 0.31 + 51.0) + 0.35 * vn(p * 1.9 + 7.0) < uTurn ? uLookTo : uLook;
    vec2 q = vec2(dot(p, vec2(-look.y, look.x)), dot(p, look));   // across the view and away from it: everything on the water lies level
    if (shore < 0.0) {
      // ---- the bank
      if (f.w < 0.5) discard;
      float d = -shore, rag = 3.4 * (fbm(p * 0.16) - 0.5) + 0.9 * (vn(p * 1.1) - 0.5), end = ${BANK.toFixed(1)} - 1.5 + min(rag, 0.9);   // (never as far as the mesh's own end, that showed as steps)
      if (d > end) discard;
      float beach = uBank.x * (0.7 + 0.8 * vn(p * 0.07 + 3.0)) + rag * 0.5;
      // shingle: pale, a damper wash near the water with a dried edge, small stones
      vec2 damp = wash(-d + 0.7 * (vn(p * 0.8) - 0.5), -0.95), second = wash(fbm(p * vec2(0.2) + 11.0), 0.52);
      col = mix(mix(uSand, paper, 0.5), uSand, 0.75 * second.x) * (1.0 - 0.05 * second.y);
      col = mix(col, uSand * vec3(0.80, 0.765, 0.70), 0.85 * damp.x) * (1.0 - 0.10 * damp.y);
      vec2 g = p / 0.95, o = (fract(g) - 0.5 - 0.6 * (h2(floor(g)) - 0.5)) * 0.95; float who = h1(floor(g) + 3.0), r = 0.05 + 0.13 * fract(who * 7.0) * fract(who * 7.0), dd = length(o * vec2(0.8, 1.2));
      // (in drifts, as on the squares: street-mesh.js, check 59)
      vec2 lies = (floor(g) + 0.5) * 0.95;
      float is = step(0.94 - 0.64 * smoothstep(0.42, 0.62, fbm(lies * 0.085 + 57.0) + 0.24 * (vn(lies * 0.4 + 8.0) - 0.5)), who) * step(d, beach + 1.0);
      col = mix(col, mix(paper, vec3(0.80, 0.77, 0.73), step(0.0, o.x + o.y)), is * under(dd, r, fine) * 0.9);
      inked = is * line(abs(dd - r), 0.011, fine) * 0.75 * pen;
      // grass above it: a first wash, a second in the hollows, each with the rim where it dried; tufts of a few blades
      float sward = (d - beach) * 0.10 + 0.55 * (fbm(p * 0.19 + 50.0) - 0.5) + 0.02;
      // (in a dry town it dries up before the bank ends: at the strip's own end it was cut off in steps, on Carthage's round island; Mac, check 65)
      float last = end - d;
      sward -= (1.0 - uBank.y) * 0.55 * (1.0 - smoothstep(1.0, 6.0, last));
      vec2 g1 = wash(sward, 0.12 - 0.12 * uBank.y), g2 = wash(sward + 0.5 * (fbm(p * 0.34 + 80.0) - 0.5), 0.22);
      float green = g1.x * step(0.01, uBank.y);
      alpha *= smoothstep(0.0, mix(2.2, max(0.12, 1.5 * fine), green), last);     // sand runs out softly, grass ends in the edge it dried in
      col = mix(col, mix(uGrass, paper, 0.18), 0.9 * green) * (1.0 - 0.09 * g1.y * green);
      col = mix(col, uGrass * vec3(0.84, 0.90, 0.74), 0.8 * g2.x * green) * (1.0 - 0.08 * g2.y * green);
      // a path trodden along it
      float path = abs(d - 8.2 - 2.4 * (vn(p * 0.05 + 8.0) - 0.5) - 0.5 * (vn(p * 0.6) - 0.5));
      col = mix(col, mix(uDirt, paper, 0.4), under(path, 0.62 + 0.25 * (vn(p * 1.7) - 0.5), fine) * 0.95);
      inked = max(inked, line(abs(path - 0.66), 0.014, fine) * step(0.52, vn(p * 0.7 + 3.0)) * 0.4 * pen);
      vec2 tg = q / vec2(1.5, 1.7), ti = floor(tg), tf = (fract(tg) - 0.5 - 0.5 * (h2(ti + 9.0) - 0.5)) * vec2(1.5, 1.7);
      float tw = h1(ti + 21.0), th = 0.32 + 0.35 * fract(tw * 9.0), up = clamp((tf.y + 0.2) / th, 0.0, 1.0);
      float blade = min(abs(tf.x), min(abs(tf.x - 0.17 * up * up - 0.03), abs(tf.x + 0.19 * up * up + 0.03)));
      float stand = step(0.5, tw) * green * step(-0.2, tf.y) * step(tf.y, th - 0.2) * step(0.7, path);
      col = mix(col, uGrass * vec3(0.62, 0.68, 0.46), stand * line(blade, 0.05 * (1.0 - up), px) * 0.8);
      inked = max(inked, stand * line(blade, 0.014, px) * 0.6 * pen);
      float sh = f.y + 0.12 * (vn(p * 1.3 + 12.0) - 0.5), dim = under(-sh, 0.0, fine);
      col = mix(col, col * vec3(0.815, 0.795, 0.855), dim);
      col = mix(col, ink, max(inked, line(d, 0.045 + 0.04 * vn(p * 1.3), fine) * step(0.22, vn(p * 0.6 + 4.0)) * 0.8));
    } else {
      // ---- the water: a pale graded wash, darker ones pooled over it with the edges they dried in, level in the view
      vec2 w = q * vec2(0.012, 0.045);
      float tide = fbm(w + 0.35 * vec2(vn(q * 0.03), vn(q * vec2(0.02, 0.06) + 40.0)));
      float grade = smoothstep(20.0, 420.0, air);
      vec2 a = wash(tide, 0.46), b = wash(tide + 0.35 * (fbm(q * vec2(0.03, 0.12) + 70.0) - 0.5), 0.60), c = wash(fbm(q * vec2(0.022, 0.085) + 21.0), 0.60);
      vec3 base = uWater, deep = uWater * uWater * vec3(0.93, 0.95, 0.99) + vec3(0.02, 0.06, 0.06);
      col = mix(base, paper, 0.24 - 0.10 * grade);
      col = mix(col, base, 0.85 * a.x) * (1.0 - 0.045 * a.y);
      col = mix(col, mix(base, deep, 0.62), 0.8 * b.x) * (1.0 - 0.05 * b.y);
      col = mix(col, paper, 0.24 * c.x * (1.0 - b.x));
      // it pools darker along the bank, in a band with a torn edge
      float bank = f.x - 0.6 - 1.3 * vn(q * vec2(0.16, 0.4)) - 0.5 * vn(q * vec2(0.7, 1.4));
      col = mix(col, mix(base, deep, 0.75), 0.62 * under(bank, 0.0, fine));
      col = mix(col, mix(base, deep, 1.0) * 0.86, 0.6 * under(f.x - 0.25 - 0.5 * vn(q * vec2(0.4, 1.0) + 5.0), 0.0, fine));
      // what stands over the far bank, mirrored: followed from the eye over the water to the shore and up the front there
      vec2 way = p - uEye.xz; float dist = length(way), t = 0.4; way /= max(dist, 0.01);
      bool hit = false;
      for (int i = 0; i < 9 && !hit; i++) { float s = field(p + way * t).x; if (s < 0.25) hit = true; else t += max(0.7, s); }
      if (hit && t < 75.0) {
        vec2 land = p + way * t;
        float el = (uEye.y - vP.y) / max(dist, 1.0), az = atan(way.y, way.x) * dist, H = 0.0, back = 1.5;
        for (int i = 0; i < 5; i++) { float o = i == 0 ? 1.2 : i == 1 ? 3.0 : i == 2 ? 6.0 : i == 3 ? 10.0 : 18.0, hh = field(land + way * o).z; if (hh > 1.0) { H = hh; back = o; break; } }
        // looked down on, the water shows its own colour and little of the bank (round 6: the mirrored towers of Paris lay on the
        // river from above as rows of dark and brown dashes): the strokes stay whole there, and thin out to nothing
        float down = smoothstep(0.16, 0.42, el);
        float wave = mix(0.55 * (vn(vec2(q.x * 0.22, q.y * 1.5)) - 0.5) * (1.0 + 0.012 * dist), 0.7 * (vn(vec2(q.x * 0.1, q.y * 0.35)) - 0.5), down);
        float y = (t + back) * el, up = y / max(H, 0.1);
        // upright strokes, each its own length and weight, cut across by the water's own movement
        float sx = az / 1.15 + wave, id = floor(sx), k = h1(vec2(id, 5.0)), k2 = h1(vec2(id, 17.0));
        float wide = abs(fract(sx) - 0.5) * 1.15, body = under(wide, 0.18 + 0.36 * k, px) * step(0.34, k2);
        // round 5: whole from the bank down, broken only where it ends (scattered bits read as grey specks)
        float cut = step(up, 0.34 + 0.5 * k) * step(0.62 * smoothstep(0.16, 0.6, up), vn(vec2(id * 3.1, q.y * (0.3 + 0.25 * k))));
        vec3 tint = up > 0.72 && down < 0.5 ? uRoof : k2 > 0.8 ? vec3(0.45, 0.42, 0.40) : uWall;
        if (H > 1.0) col = mix(col, col * 0.52 + tint * 0.42, body * cut * (0.72 - 0.5 * min(up, 1.0)) * (1.0 - 0.45 * down) * (1.0 - smoothstep(0.5, 0.95, el)));
      }
      // the painted shade of the houses: the water's own blue, deeper, its edge drawn out level
      float sh = f.y + 1.5 * (vn(q * vec2(0.22, 0.9)) - 0.5) + 0.8 * (vn(q * vec2(0.6, 2.3) + 3.0) - 0.5), dim = under(-sh, 0.0, fine);
      col = mix(col, col * vec3(0.76, 0.83, 0.90), dim);
      col = mix(col, col * 0.93, dim * under(sh, 0.12, fine));
      // ripples: short level strokes in little groups; and glints, the paper left bare
      // (their rows bend and close up and open out, and no two strokes lie quite level: evenly spaced and all alike they gave the water away; check 58)
      vec2 qw = q + vec2(0.0, 3.4 * (vn(q * vec2(0.040, 0.075) + 90.0) - 0.5) + 1.5 * (vn(q * vec2(0.11, 0.19) + 17.0) - 0.5));
      for (int k = 0; k < 2; k++) {
        if (k == 0 && air > 170.0) continue;                         // far off only the long ones
        float kf = float(k); vec2 cell = k == 0 ? vec2(9.5, 1.9) : vec2(19.0, 4.1), g = qw / cell + kf * 9.3, i = floor(g), aside = 0.4 * (h2(i + 5.0) - 0.5), o = (g - i - 0.5 - aside) * cell;
        float who = h1(i + 41.0 + kf * 60.0), len_ = fract(who * 13.0), L = cell.x * min(0.5 - abs(aside.x), 0.13 + 0.29 * len_ * len_) * (1.0 - 0.45 * smoothstep(60.0, 320.0, air)), s = o.x / L, bend = o.x * 0.055 * (h1(i + 77.0) - 0.5) + cell.y * (0.022 * sin(s * 2.2 + who * 20.0) + 0.05 * fract(who * 7.0) * (vn(vec2(q.x * 0.45, i.y * 5.0 + kf)) - 0.5)), press = max(0.0, 1.0 - s * s), over2 = max(0.0, 1.0 - (s + 0.2) * (s + 0.2) / 0.49);
        // (Astra, check 57: even water, the same ripples over and over): wide stretches lie still, in others the strokes crowd; a brush
        // presses and lifts along its stroke, and no two are of a length (asked stroke by stroke, or the edge of a still stretch cuts one through)
        float busy = fbm((i + 0.5 - kf * 9.3) * cell * vec2(0.021, 0.060) + 33.0), calm = step(0.42, vn(i * 0.35 + kf * 7.0)) * step(0.37, busy), many = smoothstep(0.37, 0.62, busy);
        float brush = smoothstep(0.18, 0.46, vn(vec2(q.x * 0.55 + who * 40.0, i.y * 3.0)));
        inked = max(inked, step(who, 0.18 + 0.26 * many) * calm * line(abs(o.y - bend), 0.035 * press, py) * step(abs(s), 1.0) * 0.62 * press * pen);
        inked = max(inked, step(who, 0.10 + 0.16 * many) * calm * line(abs(o.y - bend - 0.32), 0.03 * over2, py) * step(abs(s + 0.2), 0.7) * 0.5 * over2 * pen);
        float g2 = step(0.80 - 0.24 * many, who) * step(abs(s), 1.0) * under(abs(o.y - bend), (0.055 + 0.10 * fract(who * 31.0)) * cell.y * 0.55 * press * brush, py) * step(0.02, brush);
        // between them dabs of the water's own blue, laid wet: a stroke without a pen
        float dab = step(0.42, who) * step(who, 0.42 + 0.13 * many) * step(abs(s), 1.0) * under(abs(o.y + bend), 0.085 * cell.y * press * (0.5 + 0.8 * brush), py);
        col = mix(col, mix(base, deep, 0.75), 0.5 * dab);
        col = mix(col, paper, g2 * (0.86 - 0.35 * dim));
      }
      float rim = f.w > 0.5 ? line(shore, 0.05, fine) * step(0.25, vn(p * 0.6 + 4.0)) * 0.5 : 0.0;
      col = mix(col, ink * 0.75 + base * 0.25, max(inked, rim));
    }
  }
  col *= 1.0 + 0.04 * (vn(gl_FragCoord.xy * 0.42) * 0.55 + vn(gl_FragCoord.xy * 0.19 + 7.0) * 0.45 - 0.5);   // the paper's tooth, fixed to the sheet
  gl_FragColor = vec4(mix(col, uHazeCol, smoothstep(uHaze.x, uHaze.y, air) * 0.85), alpha);
}`;

/**
 * The water of a town and its edges as one mesh, in steps (street-scene.js); null where none lies by its streets.
 * @param {object} plan plan.json @param {object} water water.geojson @param {(p: number[]) => number[]} local lng/lat to local metres
 * @param {(x: number, z: number) => number} heightAt the ground, local metres @param {object} uniforms the town's @param {object} style its profile (styles.js)
 */
export function* shoreMeshSteps(plan, water, local, heightAt, uniforms, style, ships = []) {
  const d = yield* shoreDataSteps(plan, water, local, heightAt, style, ships);
  return d && shoreMesh(d, plan, uniforms, style);
}
/** The water's strokes lie level in the view: one laying of them for every LOOK_STEP degrees, the next once the view is LOOK_KEEP from the last, in LOOK_S seconds. */
export const LOOK_STEP = 45, LOOK_KEEP = 30, LOOK_S = 1.6;
/**
 * @param {number} first the first view's bearing, radians @param {object} u the uniforms uLook, uLookTo, uTurn
 * @returns {(bearing: number, now: number, unseen: boolean) => boolean} asked every frame (radians, seconds); true while it is under way. unseen: at once
 */
export function lookTurner(first, u) {
  const step = (LOOK_STEP * Math.PI) / 180, off = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  let at = 0, to = null, since = 0;
  const way = (v, k) => v.value.set(Math.sin(first + k * step), -Math.cos(first + k * step));
  return (bearing, now, unseen) => {
    if (to === null && Math.abs(off(bearing - first - at * step)) > (LOOK_KEEP * Math.PI) / 180) { to = Math.round(off(bearing - first) / step); since = now; way(u.uLookTo, to); }
    if (to === null) return false;
    const k = unseen ? 1 : Math.max(0, (now - since) / LOOK_S);
    if (k < 1) { u.uTurn.value = k; return true; }
    at = to; to = null; way(u.uLook, at); u.uTurn.value = 0;
    return false;
  };
}
/** Its arrays alone (town-work.js works them out in a worker), and the mesh made of them. */
/** Is the ground level over a whole block of cells and one cell round it (a corner's height looks at its neighbours')? */
const flat = (at, x, z) => {
  const h = at(x, z);
  for (let b = -1; b <= BLOCK + 1; b++) for (let a = -1; a <= BLOCK + 1; a++) if (Math.abs(at(x + a * QUAD, z + b * QUAD) - h) > 0.01) return false;
  return true;
};

export function* shoreDataSteps(plan, water, local, heightAt, style, ships = []) {
  const banks = style.banks ?? {}, walled = walledAt(banks, local);
  const f = yield* shoreFieldSteps(plan, water, local, walled, banks.beyond);
  if (!f) return null;
  const heights = new Map(), at = (x, z) => { const k = `${x},${z}`; let h = heights.get(k); if (h === undefined) heights.set(k, h = heightAt(x, z)); return h; };
  // by the shore the ground runs on under the water: the sheet lies on the lowest round about
  const level = (x, z) => { const h = at(x, z); return f.sd(x, z) > -1 ? Math.min(h, at(x + QUAD, z), at(x - QUAD, z), at(x, z + QUAD), at(x, z - QUAD)) : h; };
  const out = lists(), spot = new Map();
  const vertex = (x, z) => {
    const k = `${x},${z}`;
    let v = spot.get(k);
    if (v === undefined) { const y = level(x, z); spot.set(k, v = out.put([x, y + 0.04, z], [0, 0], 0, Math.min(2.5, Math.max(hollow(at, x, z), at(x, z) - y, 0)))); }
    return v;
  };
  const nx = Math.floor((f.W * f.texel) / QUAD), nz = Math.floor((f.H * f.texel) / QUAD), reach = QUAD * 0.75;
  // where the ground lies level (most of a river does) sixteen cells are one: the picture is made per pixel, not per corner
  const drawn = (i, j) => { const x = f.x0 + (i + 0.5) * QUAD, z = f.z0 + (j + 0.5) * QUAD, d = f.sd(x, z); return !(d < -BANK - reach + 0.1 || (d < -reach && walled(x, z))); };
  const cell = (i, j, n) => { const x = f.x0 + i * QUAD, z = f.z0 + j * QUAD, w = n * QUAD; out.quad(vertex(x, z), vertex(x, z + w), vertex(x + w, z + w), vertex(x + w, z)); };
  for (let j = 0; j < nz; j += BLOCK) {
    if (j) yield;
    for (let i = 0; i < nx; i += BLOCK) {
      const cells = [];
      for (let b = j; b < Math.min(nz, j + BLOCK); b++) for (let a = i; a < Math.min(nx, i + BLOCK); a++) if (drawn(a, b)) cells.push([a, b]);
      if (cells.length === BLOCK * BLOCK && flat(at, f.x0 + i * QUAD, f.z0 + j * QUAD)) cell(i, j, BLOCK);
      else for (const [a, b] of cells) cell(a, b, 1);
    }
  }
  yield;
  const sheet = out.index.splice(0);
  const bridges = (plan.landmarks ?? []).filter((l) => l.polygon && l.parts?.some((p) => p.t === 'bridge')).map((l) => l.polygon.map(local));
  const posts = quayRibbon(out, f.shores, walled, { water: level, land: at }, { ...banks, bridges });
  yield;
  const poles = banks.poles ? mooringPoles(out, posts, f.sd, { ...(banks.poles === true ? {} : banks.poles), ships: ships.map((s) => [...local(s.at), s.bearing ?? 0]) }) : 0;
  return { f: { data: f.data, W: f.W, H: f.H, x0: f.x0, z0: f.z0, texel: f.texel }, poles, pos: new Float32Array(out.pos), uv: new Float32Array(out.uv),
    part: new Float32Array(out.part), high: new Float32Array(out.high), sheet: new Uint32Array(sheet), solids: new Uint32Array(out.index) };
}
export function shoreMesh({ f, poles, pos, uv, part, high, sheet, solids }, plan, uniforms, style) {
  const banks = style.banks ?? {};
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('aPart', new THREE.BufferAttribute(part, 1));
  g.setAttribute('aHigh', new THREE.BufferAttribute(high, 1));
  g.setIndex(new THREE.BufferAttribute(sheet, 1));
  const tex = new THREE.DataTexture(f.data, f.W, f.H, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  const seen = (hex) => { const c = new THREE.Color(hex).convertLinearToSRGB(); return new THREE.Vector3(c.r, c.g, c.b); };   // mixed as seen, like the streets
  const v = plan.views?.start ?? plan.views?.hero ?? plan.view, b = ((v?.bearing ?? 0) * Math.PI) / 180, G = style.ground ?? {};
  const material = new THREE.ShaderMaterial({
    uniforms: { uNoise: noiseUniform(), ...uniforms, uField: { value: tex }, uBox: { value: new THREE.Vector4(f.x0, f.z0, f.W * f.texel, f.H * f.texel) }, uStreet: { value: 1 },
      uInk: { value: seen(INK) }, uHazeCol: { value: seen(HAZE) }, uWater: { value: seen(style.water ?? '#6babbc') }, uStone: { value: seen(banks.stone ?? '#ecdcc0') },
      uWall: { value: seen(style.walls?.[0] ?? '#f5ead2') }, uRoof: { value: seen(style.roof?.c?.[0] ?? '#d98d66') },
      uSand: { value: seen(banks.sand ?? '#ecdcbb') }, uGrass: { value: seen(banks.grass ?? '#c3cf94') }, uDirt: { value: seen(G.dirt ?? '#ecdcbc') },
      uLook: { value: new THREE.Vector2(Math.sin(b), -Math.cos(b)) }, uLookTo: { value: new THREE.Vector2(Math.sin(b), -Math.cos(b)) }, uTurn: { value: 0 }, uBank: { value: new THREE.Vector2(banks.beach ?? 4, banks.green ?? 0.5) } },
    vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
    // the ships float in it, and its depth is taken nearer than it lies: so it is laid first, before the houses and the ships
    // (blended, yet not in three's list of see-through things, which come last), and leaves no depth to hide them
    transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, depthWrite: false,
    defines: banks.deck > 1 ? { DECK: banks.deck.toFixed(1) } : {},
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'shore';
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  mesh.userData = { triangles: (sheet.length + solids.length) / 3, calls: 1, poles, dispose: () => tex.dispose(), look: lookTurner(b, material.uniforms) };
  if (solids.length) {     // the walls and the poles stand in the round, so they are a mesh of their own over the same points
    const w = new THREE.BufferGeometry(), solid = material.clone();
    for (const [k, a] of Object.entries(g.attributes)) w.setAttribute(k, a);
    w.setIndex(new THREE.BufferAttribute(solids, 1));
    solid.uniforms = material.uniforms; solid.transparent = true; solid.blending = THREE.NormalBlending; solid.depthWrite = true;
    const walls = new THREE.Mesh(w, solid);
    walls.name = 'quays'; walls.frustumCulled = false; walls.renderOrder = 0.45;   // after the houses, before the streets, which run over the banks
    mesh.add(walls);
    mesh.userData.calls = 2;
  }
  return mesh;
}
