import * as THREE from 'three';
import { noiseGlsl, noiseUniform } from './noise-table.js';
import { INK, HAZE } from './palette.js';

// The streets close by, drawn by hand (look army round 2: the pavement was Astra's lowest score). One merged mesh over the
// streets and squares, a sheet of small quads on the houses' own ground heights, and over it, in Rome, a second sheet KERB_M
// higher: the raised footways. The sheets carry no outline of their own. A texture holds, per half metre, how far that
// spot lies from the kerb, from the street's edge, from a wall and from a painted shadow, and the shader cuts and inks
// along those distances. So every edge is crisp at any zoom, and wavers as a pen does, where the map's own layers
// (ground-style.js, still there underneath and further out) blur with their tiles.
//
// The kerb's face is no geometry: what the eye sees of the lower sheet under the edge of the upper one is exactly where
// the face stands, so the shader draws the face there.

/** From this zoom the drawn streets fade in over the map's own (map-landmarks.js CLEAR_UNDER: the hills are in depth then). */
export const STREET_FADE = [16.3, 17];
/** The kerb's height: 30 to 50 cm at Pompeii (docs/city-plans.md, street sources); the low end, for a street with doors on it. */
export const KERB_M = 0.32;
/** Metres per texel of the distances, texels and metres per patch, and how far the distances reach (metres). */
const TEXEL = 0.5, PATCH = 32, PATCH_M = PATCH * TEXEL, QUADS = 2, REACH = 4;
/** The paving is carried on this far past the street's edge, up to walls that stand back from it (the houses hide the rest). */
const VERGE = 0.7;
const LIFT = 0.05;
const KINDS = { basalt: 0, slabs: 1, setts: 2, brick: 3, gravel: 4, earth: 5 };

export const ringsOf = (g) => (!g ? [] : g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : []);
export const polysOf = (g) => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
const linesOf = (g) => (!g ? [] : g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : ringsOf(g));

/** Which paving a town's streets have (styles.js ground), and whether they have a raised footway. */
export const pavingOf = (ground) => ({ kind: KINDS[ground?.kind] ?? (ground?.earth ? KINDS.earth : ground?.slabs ? KINDS.slabs : KINDS.basalt), raised: !ground });

/** Even-odd fill of rings into a mask of texels (1 inside), rings in texel units. */
export function* fill(mask, W, H, rings) {
  const rows = new Map();
  let work = 0;
  for (const r of rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      let [x0, y0] = r[j], [x1, y1] = r[i];
      if (y0 === y1) continue;
      if (y0 > y1) [x0, y0, x1, y1] = [x1, y1, x0, y0];
      const k = (x1 - x0) / (y1 - y0);
      for (let y = Math.max(0, Math.ceil(y0 - 0.5)); y + 0.5 < y1 && y < H; y++) {
        if (y + 0.5 < y0) continue;
        let row = rows.get(y);
        if (!row) rows.set(y, row = []);
        row.push(x0 + (y + 0.5 - y0) * k);
      }
      if (++work % 1500 === 0) yield;
    }
  }
  for (const [y, xs] of rows) {
    if (++work % 150 === 0) yield;
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x + 0.5 < xs[i + 1] && x < W; x++) mask[y * W + x] = 1;
    }
  }
}

/** The distance (texels x 255 / reach) to the nearest of some lines, kept where smaller; `skip(mx, my, nx, ny)` leaves a piece out. */
export function* splat(dist, W, H, lines, reach, closed, skip) {
  let n = 0;
  const Q = 255 / reach;
  for (const l of lines) {
    for (let i = closed ? 0 : 1, m = l.length; i < m; i++) {
      const a = l[(i + m - 1) % m], b = l[i], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
      if (L2 < 1e-6) continue;
      const L = Math.sqrt(L2);
      if (skip && skip((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dy / L, dx / L)) continue;
      const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - reach)), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1]) + reach));
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - reach)), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0]) + reach));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5 - a[0], py = y + 0.5 - a[1];
          let t = (px * dx + py * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, d2 = ex * ex + ey * ey;
          if (d2 >= reach * reach) continue;
          const q = Math.sqrt(d2) * Q, k = y * W + x;
          if (q < dist[k]) dist[k] = q;
        }
      }
      if ((n += (y1 - y0 + 1) * (x1 - x0 + 1)) > 60000) { n = 0; yield; }
    }
  }
}

/** The direction most walls of the street run in, 0 to 90 degrees (radians): straight-laid slabs and bricks follow it. */
export function mainWay(rings) {
  let c = 0, s = 0;
  for (const r of rings) for (let i = 1; i < r.length; i++) {
    const dx = r[i][0] - r[i - 1][0], dy = r[i][1] - r[i - 1][1], L = Math.hypot(dx, dy), a = 4 * Math.atan2(dy, dx);
    c += L * Math.cos(a); s += L * Math.sin(a);
  }
  return Math.atan2(s, c) / 4;
}

/**
 * The distances round a town's streets, in patches of 16 m packed into one texture; steps (a generator), as the town's build.
 * Red: to the kerb, over half on the carriageway; without a raised walk to the gutter down the street, where the plan has one. Green: to the street's edge, over half inside. Blue: to a painted
 * shadow's edge, over half in it. Alpha: to the nearest wall, none at 0.
 * water: the town's water.geojson; the paving stops at it (its verge would hang out over the canal).
 * @returns {Generator<undefined, {data: Uint8Array, width: number, height: number, patches: Array<{x: number, z: number, u: number, v: number, quads: number[]}>, way: number}|null>}
 */
export function* streetFieldSteps(plan, local, raised, water = null) {
  const m = (rings) => rings.map((r) => r.map(local)).filter((r) => r.length > 2);
  const street = m(ringsOf(plan.street));
  yield;
  const squares = m(ringsOf(plan.squares));
  if (!street.length && !squares.length) return null;
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const r of [...street, ...squares]) for (const [x, z] of r) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  x0 = Math.floor(x0 / PATCH_M - 0.25) * PATCH_M; z0 = Math.floor(z0 / PATCH_M - 0.25) * PATCH_M;
  const nx = Math.ceil((x1 - x0) / PATCH_M + 0.25), nz = Math.ceil((z1 - z0) / PATCH_M + 0.25), W = nx * PATCH, H = nz * PATCH;
  const T = (rings) => rings.map((r) => r.map(([x, z]) => [(x - x0) / TEXEL, (z - z0) / TEXEL]));
  const reach = REACH / TEXEL;
  // a line that divides two pieces of the same ground (a street's end in a square, the cuts in the shadows) is no edge
  const inner = (mask) => (mx, my, ax, ay) => {
    const at = (x, y) => { const i = Math.floor(x), j = Math.floor(y); return i >= 0 && j >= 0 && i < W && j < H && mask[j * W + i]; };
    return at(mx + ax * 1.1, my + ay * 1.1) && at(mx - ax * 1.1, my - ay * 1.1);
  };
  const S = T(street), Q = T(squares);
  const ground = new Uint8Array(W * H);
  yield* fill(ground, W, H, S); yield* fill(ground, W, H, Q);
  yield;
  const edge = new Uint8Array(W * H).fill(255);
  yield* splat(edge, W, H, [...S, ...Q], reach, true, inner(ground));
  let road = ground, kerb = edge;
  if (raised && plan.carriageway) {
    const C = T(m(ringsOf(plan.carriageway)));
    yield;
    road = new Uint8Array(W * H);
    yield* fill(road, W, H, C); yield* fill(road, W, H, Q);
    yield;
    kerb = new Uint8Array(W * H).fill(255);
    yield* splat(kerb, W, H, [...C, ...Q], reach, true, inner(road));
  }
  // no raised walk, so no kerb: its channel holds the way to the gutter down the middle of the paved streets (plan.gutter)
  if (!raised && plan.gutter) {
    kerb = new Uint8Array(W * H).fill(255);
    yield* splat(kerb, W, H, T(linesOf(plan.gutter).map((l) => l.map(local))), reach, false, null);
  }
  if (water) {
    const wet = new Uint8Array(W * H);
    for (const f of water.features ?? []) for (const poly of f.properties?.kind === 'area' ? polysOf(f.geometry) : []) { yield* fill(wet, W, H, T(m(poly))); yield; }
    for (let k = 0; k < wet.length; k++) if (wet[k]) { ground[k] = 0; edge[k] = 255; }
  }
  // a channel built on the ground (a landmark marked wet, Isfahan's): no paving under it. The sheet's depth is taken nearer the eye
  // than it is (VERT), by more than the water stands over it, and seen from above it covered the water
  const wetMarks = (plan.landmarks ?? []).filter((l) => l.wet && l.polygon?.length > 2);
  if (wetMarks.length) {
    const wet = new Uint8Array(W * H);
    for (const l of wetMarks) yield* fill(wet, W, H, T(m([l.polygon])));
    for (let k = 0; k < wet.length; k++) if (wet[k]) { ground[k] = 0; edge[k] = 255; }
  }
  const dark = new Uint8Array(W * H), gloom = new Uint8Array(W * H).fill(255);
  const D = T(m(ringsOf(plan.shadows)));
  yield;
  yield* fill(dark, W, H, D);
  yield;
  const E = T(linesOf(plan.shadow_edge ?? plan.shadows).map((r) => r.map(local)));
  yield;
  yield* splat(gloom, W, H, E, 4, !plan.shadow_edge, plan.shadow_edge ? null : inner(dark));
  const wall = new Uint8Array(W * H).fill(255);
  const walls = [...(plan.lots ?? []), ...(plan.landmarks ?? []).filter((l) => !l.loose)].map((l) => l.polygon?.map(local)).filter((r) => r?.length > 2);
  yield;
  yield* splat(wall, W, H, T(walls), 4, true, null);
  // which patches, and which quads of them, hold any street
  const patches = [], near = 255 * (VERGE + TEXEL) / REACH, step = PATCH / QUADS;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const quads = [];
      for (let q = 0; q < QUADS * QUADS; q++) {
        const ax = i * PATCH + (q % QUADS) * step, ay = j * PATCH + Math.floor(q / QUADS) * step;
        let on = false;
        for (let y = ay; y < ay + step && !on; y++) for (let x = ax; x < ax + step; x++) { const k = y * W + x; if (ground[k] || edge[k] < near) { on = true; break; } }
        if (on) quads.push(q);
      }
      if (quads.length) patches.push({ i, j, x: x0 + i * PATCH_M, z: z0 + j * PATCH_M, quads });
    }
    if (j % 4 === 3) yield;
  }
  // packed with a border of one texel, so a patch blends into its neighbour without a seam
  const B = PATCH + 2, width = 2048, across = Math.floor(width / B), height = Math.max(B, Math.ceil(patches.length / across) * B);
  const data = new Uint8Array(width * height * 4);
  const signed = (d, inside) => (inside ? 128 + d * 0.498 : 127 - d * 0.498);
  for (const [n, p] of patches.entries()) {
    const u = (n % across) * B, v = Math.floor(n / across) * B;
    p.u = u + 1; p.v = v + 1;
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
      const gx = Math.min(W - 1, Math.max(0, p.i * PATCH + x - 1)), gy = Math.min(H - 1, Math.max(0, p.j * PATCH + y - 1)), k = gy * W + gx, o = ((v + y) * width + u + x) * 4;
      data[o] = signed(kerb[k], road[k]);
      data[o + 1] = signed(edge[k], ground[k]);
      data[o + 2] = signed(gloom[k], dark[k]);
      data[o + 3] = wall[k];
    }
    if (n % 30 === 29) yield;
  }
  return { data, width, height, patches, x0, z0, gutter: !raised && !!plan.gutter, way: mainWay([...street, ...squares]) };
}

const VERT = /* glsl */`
uniform vec3 uEye;
attribute vec2 aUv;
attribute float aTop;
attribute float aOver;
varying vec3 vP;
varying vec2 vUv;
varying float vTop;
varying float vW;
void main() {
  vP = position; vUv = aUv; vTop = aTop;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vW = gl_Position.w;
  // the map drapes its hills from coarser cells than these heights, up to a few decimetres over them close by and more further
  // off: the depth is taken a little nearer the eye, 0.3 m and 0.8 % of the way, less than any house is deep; and more at the
  // foot of a step in the ground (a quay), where the map's cells cut the corner and stood over the paving in patches (aOver)
  vec3 to = uEye - position; float d = length(to);
  vec4 q = projectionMatrix * modelViewMatrix * vec4(position + to / d * min(0.3 + 0.008 * d + 2.0 * aOver, 0.5 * d), 1.0);
  gl_Position.z = q.z / q.w * gl_Position.w;
}`;

const FRAG = /* glsl */`
precision highp float;
uniform sampler2D uField;
uniform vec2 uFieldSize;
uniform vec3 uEye;
uniform vec3 uSunDir;
uniform vec3 uHazeCol;
uniform vec2 uHaze;
uniform float uMPerW;
uniform float uStreet;
uniform vec3 uInk;
uniform vec3 uBase;
uniform vec3 uWorn;
uniform vec3 uDirt;
uniform vec3 uShade;    // what a shadow leaves of the ground's colour: violet as a rule, warm over sand (styles.js ground.shadow)
uniform vec2 uWay;
varying vec3 vP;
varying vec2 vUv;
varying float vTop;
varying float vW;

uint hash1(uvec2 q) { q *= uvec2(1597334677u, 3812015801u); uint n = (q.x ^ q.y) * 1597334677u; n ^= n >> 15; n *= 2246822519u; return n ^ (n >> 13); }
float h1(vec2 c) { return float(hash1(uvec2(ivec2(floor(c)) + 40000)) & 65535u) / 65535.0; }
vec2 h2(vec2 c) { uint n = hash1(uvec2(ivec2(floor(c)) + 40000)); return vec2(float(n & 65535u), float(n >> 16)) / 65535.0; }
${noiseGlsl('vn')}
float fbm(vec2 p) { return 0.55 * vn(p) + 0.3 * vn(p * 2.17 + 7.3) + 0.15 * vn(p * 4.9 + 3.1); }

// the field: metres to the kerb (+ on the road), to the street's edge (+ inside), to a shadow's edge (+ in it), to a wall
vec4 field(vec2 uv) {
  vec4 t = texture2D(uField, uv / uFieldSize);
  return vec4((t.x * 255.0 - 127.5) / 127.5 * ${REACH.toFixed(1)}, (t.y * 255.0 - 127.5) / 127.5 * ${REACH.toFixed(1)}, (t.z * 255.0 - 127.5) / 127.5 * 2.0, t.w * 2.0);
}
float line(float d, float w, float px) { return 1.0 - smoothstep(max(w, 0.5 * px) - 0.5 * px, max(w, 0.5 * px) + 0.5 * px, d); }   // a stroke w to each side, never thinner than a pixel
float under(float d, float e, float px) { return 1.0 - smoothstep(e - 0.5 * px, e + 0.5 * px, d); }

// a floor of irregular many-sided stones: x the distance to the nearest joint, y z the stone's own place, w the joint's own number
vec2 seam;     // which way the nearest joint faces
vec2 across;   // the stone on its other side
vec4 stones(vec2 p, float loose) {
  vec2 n = floor(p), f = p - n, mg = vec2(0.0), mr = vec2(0.0);
  float md = 8.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)), r = g + 0.5 + loose * (h2(n + g) - 0.5) - f;
    float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  md = 8.0; float who = 0.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(float(i), float(j)), r = g + 0.5 + loose * (h2(n + g) - 0.5) - f, e = r - mr;
    if (dot(e, e) > 1e-5) { float d = dot(0.5 * (mr + r), normalize(e)); if (d < md) { md = d; seam = normalize(e); across = n + g; who = h1(n + g + n + mg + 91.0); } }
  }
  return vec4(md, n + mg, who);
}
// the same stones met along a line that runs the way t: x is then the way to go along it to the next joint
vec4 stonesAlong(vec2 p, vec2 t) { vec4 s = stones(p, 0.8); s.x /= max(0.12, abs(dot(seam, t))); return s; }
// courses of oblong stones, each course its own offsets: the same four numbers. s: a stone's length and depth
vec4 courses(vec2 p, vec2 s, float loose) {
  float row = floor(p.y / s.y), y = p.y - row * s.y, x = p.x / s.x + h1(vec2(row, 5.0)) * 3.0, c = floor(x);
  float a = c + loose * (h1(vec2(c, row)) - 0.5), b = c + 1.0 + loose * (h1(vec2(c + 1.0, row)) - 0.5);
  if (x < a) { b = a; c -= 1.0; a = c + loose * (h1(vec2(c, row)) - 0.5); } else if (x > b) { a = b; c += 1.0; b = c + 1.0 + loose * (h1(vec2(c + 1.0, row)) - 0.5); }
  float side = min(x - a, b - x) * s.x, ends = min(y, s.y - y);
  seam = side < ends ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  if (side < ends) across = vec2(c + (b - x < x - a ? 1.0 : -1.0), row);
  else {
    float r2 = row + (y > s.y * 0.5 ? 1.0 : -1.0), x2 = p.x / s.x + h1(vec2(r2, 5.0)) * 3.0, c2 = floor(x2);
    if (x2 < c2 + loose * (h1(vec2(c2, r2)) - 0.5)) c2 -= 1.0; else if (x2 > c2 + 1.0 + loose * (h1(vec2(c2 + 1.0, r2)) - 0.5)) c2 += 1.0;
    across = vec2(c2, r2);
  }
  return vec4(min(side, ends), c, row, side < ends ? h1(vec2(c + step(b - x, x - a), row) + 31.0) : h1(vec2(floor(x), row + step(s.y * 0.5, y)) + 77.0));
}
// bricks on their side, in herringbone
vec4 herring(vec2 p, float b) {
  vec2 q = p / b, i = floor(q), f = q - i;
  float k = mod(i.x - i.y, 4.0);   // two along the row, two up the column
  vec4 d = vec4(f.x, 1.0 - f.x, f.y, 1.0 - f.y); vec2 id = i;
  if (k < 0.5) d.y = 9.0; else if (k < 1.5) { d.x = 9.0; id.x -= 1.0; } else if (k < 2.5) { d.z = 9.0; id.y -= 1.0; } else d.w = 9.0;
  return vec4(min(min(d.x, d.y), min(d.z, d.w)) * b, id, h1(id + 13.0));
}

// round 29 (Astra: the paving falls apart into loose strokes): the pen draws whole stones, in patches, and leaves the ground between
// them empty. Told stone by stone, so that a joint is there when a stone on either side of it is. at: the stone's place in metres
float laid(vec2 at, float air) {
  float far = smoothstep(26.0, 110.0, air + 60.0 * (fbm(at * 0.11 + 23.0) - 0.5));
  return step(mix(0.555, 0.72, far), 0.68 * vn(at * 0.27 + 71.0) + 0.32 * vn(at * 0.8 + 11.0));
}

void main() {
  float px = max(length(dFdx(vP.xz)), 0.001), py = max(length(dFdy(vP.xz)), 0.001);
  float fine = sqrt(px * py);                       // metres of ground to a pixel, across and away together
  vec4 f = field(vUv);
  float e = 0.75;                                   // which way the kerb runs here
  vec2 n = vec2(field(vUv + vec2(e, 0.0)).x - field(vUv - vec2(e, 0.0)).x, field(vUv + vec2(0.0, e)).x - field(vUv - vec2(0.0, e)).x);
  n = length(n) > 0.02 ? normalize(n) : vec2(0.0, 1.0);   // towards the road
  vec2 p = vP.xz;
  float wob = (vn(p * 0.9) - 0.5) * 0.07 + (vn(p * 4.3 + 11.0) - 0.5) * 0.018;   // the hand
  float kerb = f.x + wob, edge = f.y + ${VERGE.toFixed(2)};
  // where no wall stands along it, bare earth runs out into the ground beside it, now further and now less far: along Carthage's causeway it ended in a ruled seam (Mac, check 66)
  #if KIND == 5
    edge -= smoothstep(1.2, 1.9, f.w) * (2.6 * max(0.0, fbm(p * 0.34 + 90.0) - 0.22) + 0.3 * vn(p * 1.9 + 33.0));
  #endif
  if (edge + wob < 0.0) discard;
  float air = uMPerW > 0.0 ? vW * uMPerW : length(uEye - vP);
  float pen = 1.0 - 0.55 * smoothstep(28.0, 90.0, air) - 0.45 * smoothstep(90.0, 300.0, air);   // the joints thin out with the distance
  vec3 paper = vec3(0.992, 0.972, 0.93), ink = uInk, col;
  float inked = 0.0, wash = fbm(p * 0.35);
  bool walk = false;
  #ifdef RAISED
    walk = kerb < 0.0;
    if (vTop > 0.5 && !walk) discard;
    if (vTop < 0.5 && walk) {
      // under the edge of the raised walk: the kerb's face. How high up it the ray to the eye comes out
      vec3 up = uEye - vP;
      float away = dot(up.xz, n), y = away > 0.001 ? up.y * (-kerb / away) : 9.0;
      if (y > KERB * 1.6) discard;
      vec2 q = p + up.xz * (-kerb / max(away, 0.001));
      vec4 s = stonesAlong(q / 1.35, vec2(-n.y, n.x));
      float lit = clamp(dot(vec3(n.x, 0.0, n.y), uSunDir) * 0.9 + 0.5, 0.0, 1.0);
      col = mix(vec3(0.70, 0.655, 0.665), vec3(0.905, 0.86, 0.785), lit) * (0.95 + 0.09 * h1(s.yz));
      col *= mix(0.8, 1.0, step(0.09 + 0.05 * vn(q * 3.0), y));                    // the wet foot of the stone
      inked = max(line(s.x * 1.35, 0.018, fine) * 0.8, line(y, 0.03 + 0.02 * vn(q * 2.3), py * 0.7) * 0.95) * step(0.16, vn(q * 1.9 + 4.0));
      col = mix(col, ink, inked * mix(0.5, 1.0, pen));
      gl_FragColor = vec4(mix(col, uHazeCol, smoothstep(uHaze.x, uHaze.y, air) * 0.85), uStreet);
      return;
    }
  #endif

  if (walk) {
    // the raised walk: a row of long kerb stones, their backs lit, then worn slabs in rows along it
    // (look5: a mason's row, not a ruler's: it wanders a hand's breadth every few metres, a slab stands out of it here and there)
    float d = -kerb;
    d += smoothstep(0.42, 0.9, d) * (0.30 * (vn(p * 0.42 + 71.0) - 0.5) + 0.13 * (vn(p * 1.9 + 15.0) - 0.5));
    float row = d < 0.42 ? 0.0 : 1.0 + floor((d - 0.42) / 0.62);
    vec2 q = p + n * d;                              // the nearest point on the kerb: a stone is the same all across its row
    float size = row < 0.5 ? 1.35 : 0.95;
    vec4 s = stonesAlong((q + row * vec2(13.7, 5.1)) / size, vec2(-n.y, n.x));
    float across = row < 0.5 ? min(d, 0.42 - d) : min(d - 0.42 - (row - 1.0) * 0.62, 0.42 + row * 0.62 - d);
    float t = h1(s.yz + row * 7.0);
    col = mix(vec3(0.985, 0.955, 0.90), vec3(0.95, 0.895, 0.815), smoothstep(0.35, 0.95, t));
    if (row < 0.5) col = mix(vec3(1.0, 0.985, 0.95), vec3(0.965, 0.93, 0.875), t);   // the kerb: the palest stones in the street
    col = mix(col, vec3(0.93, 0.865, 0.76), 0.55 * step(0.62, wash + 0.12 * (vn(p * 3.1) - 0.5)));
    float gap = step(0.2 + 0.18 * step(0.5, row), vn(q * 1.3 + row * 3.0 + 9.0));                 // joints the pen left out
    inked = max(line(s.x * size, 0.014, fine) * 0.62, (row < 0.5 ? line(0.42 - d, 0.016, fine) * 0.72 : line(across, 0.01, fine) * 0.42)) * gap * pen;
    inked = max(inked, line(d, 0.014 + 0.014 * vn(p * 2.0), fine) * 0.75);                        // the edge of the raised stone, a firm line
  } else {
    // the road
    float t, joint, size;
    vec4 s;
    vec2 w = vec2(dot(p, uWay), dot(p, vec2(-uWay.y, uWay.x)));
    #if KIND == 0
      vec2 b = p + (vec2(vn(p * 0.9), vn(p * 0.9 + 31.0)) - 0.5) * 0.35;
      size = 0.80; s = stones(b / size, 0.86); joint = 0.0135;
    #elif KIND == 1
      size = 1.0; s = courses(w + (vn(p * 0.8) - 0.5) * 0.07, vec2(1.25, 0.72), 0.5); joint = 0.012;
    #elif KIND == 2
      size = 0.42; s = stones(w / size, 0.42); joint = 0.012;
    #elif KIND == 3
      // as an inker draws a floor of small bricks: further off he draws fewer and larger ones, two sizes going over into each other
      // (at one size they were gone from 60 to 95 m, where the map's own ground takes over with large ones; Mac, check 53)
      float lv = clamp(log2(max(fine, 0.001) * 7.0 / 0.24), 0.0, 2.0), l0 = min(floor(lv), 1.0), k2 = smoothstep(0.3, 0.7, lv - l0), bs = 0.24 * exp2(l0);
      vec4 sB = herring(w + 3.7, bs * 2.0);
      size = 1.0; s = herring(w + 3.7 * l0, bs); joint = 0.007 * exp2(l0);
    #else
      size = 1.0; s = vec4(9.0, floor(w / 2.0), 1.0); joint = 0.0;
    #endif
    t = h1(s.yz);
    float t2 = h1(s.yz + 57.0);
    col = mix(paper, uBase, 0.55);
    #if KIND == 0
      // most stones bare paper, some with an ochre, a rose or a grey wash of their own, as the target's
      vec3 own = t2 < 0.4 ? vec3(0.955, 0.885, 0.76) : t2 < 0.62 ? vec3(0.955, 0.865, 0.80) : vec3(0.875, 0.865, 0.875);
      col = mix(col, own, t < 0.5 ? 0.12 : t < 0.8 ? 0.5 : 0.95);
      // the wash of a stone stops short of its joint here and there: a rim of paper
      col = mix(col, paper, 0.7 * step(0.5, t) * under(s.x * size, 0.03 + 0.07 * vn(p * 4.0 + t * 20.0), fine));
      // look6: down the street the washes thin out to paper, stone by stone, as the target pales towards the Colosseum
      col = mix(col, paper, 0.75 * smoothstep(30.0, 130.0, air + 26.0 * (t - 0.5)));
    #elif KIND == 1 || KIND == 2
      col = mix(col, t2 < 0.5 ? uDirt : vec3(0.88, 0.865, 0.85), t < 0.45 ? 0.05 : t < 0.8 ? 0.28 : 0.6);
    #elif KIND == 3
      col = mix(vec3(0.955, 0.835, 0.745), t2 < 0.5 ? vec3(0.90, 0.72, 0.61) : vec3(0.965, 0.885, 0.80), t < 0.5 ? 0.2 : 0.75);
      if (k2 > 0.0) col = mix(col, mix(vec3(0.955, 0.835, 0.745), h1(sB.yz + 57.0) < 0.5 ? vec3(0.90, 0.72, 0.61) : vec3(0.965, 0.885, 0.80), h1(sB.yz) < 0.5 ? 0.2 : 0.75), k2);
      col = mix(col, vec3(0.965, 0.885, 0.81), 0.25 + 0.3 * smoothstep(0.02, 0.09, fine) + 0.3 * smoothstep(0.09, 0.16, fine));
    #else
      col = mix(uDirt, uBase, 0.35 + 0.5 * step(0.5, wash + 0.1 * (vn(p * 2.3) - 0.5)));
      // out on a wide open ground (Isfahan's square) the paths people and horses trod: pale, winding, crossing,
      // hoof marks on them; and between them the sand in broad patches with a dried rim
      float open_ = step(3.9, f.y);
      if (open_ > 0.5) {
        vec2 bend = p + 9.0 * (vec2(vn(p * 0.045), vn(p * 0.045 + 50.0)) - 0.5) + 1.1 * (vec2(vn(p * 0.4 + 9.0), vn(p * 0.4 + 70.0)) - 0.5);
        float trod = 0.0;
        for (int k = 0; k < 3; k++) {
          float g = vn(bend * (k == 0 ? 0.0115 : k == 1 ? 0.0135 : 0.019) + (k == 0 ? 12.0 : k == 1 ? 45.0 : 83.0)), slope = max(length(vec2(dFdx(g), dFdy(g))) / fine, 1e-4);
          float dm = abs(g - 0.5) / slope, half_ = (k == 0 ? 2.0 : 1.2) + 0.8 * (vn(p * 0.7 + float(k) * 9.0) - 0.5);   // metres from the middle of the path
          trod = max(trod, under(dm, half_, fine));
        }
        float bank = fbm(bend * 0.028 + 30.0), fb = max(length(vec2(dFdx(bank), dFdy(bank))), 1e-5), eb = (bank - 0.53) / fb;
        col = mix(col, uDirt * vec3(0.97, 0.93, 0.86), 0.55 * smoothstep(-0.6, 0.6, eb) + 0.3 * smoothstep(-0.6, 0.6, eb) * (1.0 - smoothstep(1.0, 3.0, eb)));
        col = mix(col, mix(uWorn, paper, 0.45), 0.9 * trod);
      }
    #endif
    // where the wheels and the feet went: two pale tracks along the street, torn at the edges
    float ragged = 0.5 * (fbm(p * 0.8 + 5.0) - 0.5) + 0.22 * (vn(p * 5.0) - 0.5);
    #if KIND == 0
      float rut = abs(f.x + ragged - 1.25), track = under(rut, 0.24, 0.05);
      col = mix(col, paper, track * 0.62);
    #elif KIND >= 4
      float rut = abs(f.y + ragged * 1.3 - 1.75), track = under(rut, 0.3, 0.05);
      col = mix(col, mix(uWorn, paper, 0.3), 0.85 * max(track, step(3.0, f.y + ragged * 2.0) * 0.7));
      inked = max(inked, line(abs(rut - 0.3), 0.012, fine) * 0.42 * step(0.55, vn(p * 1.1 + 17.0)) * pen);
    #else
      float track = step(1.5, f.y + ragged * 1.6);
      col = mix(col, uWorn, track * 0.55);
    #endif
    #ifdef GUTTER
      // a gutter down the middle, laid with its own row of longer stones and wet at the bottom, and on both sides of it the strip
      // where the wheels ran: worn pale, its edge a broken stroke. Neither runs by a ruler
      float g0 = f.x + 0.16 * (vn(p * 0.45 + 9.0) - 0.5) + 0.07 * (vn(p * 2.3 + 41.0) - 0.5), inG = under(g0, 0.3, fine) * step(0.0, f.y);
      col = mix(col, col * vec3(0.87, 0.85, 0.84), inG);
      col = mix(col, col * vec3(0.90, 0.90, 0.94), under(g0 + 0.1 * (vn(p * 3.1 + 5.0) - 0.5), 0.13, fine) * step(0.0, f.y) * (1.0 - smoothstep(18.0, 60.0, air)));
      float rutG = abs(f.x + 0.45 * (fbm(p * 0.5 + 8.0) - 0.5) + 0.1 * (vn(p * 4.0) - 0.5) - 0.95), drawnG = step(0.0, f.y) * step(f.x, 3.0);
      col = mix(col, mix(uWorn, paper, 0.4), 0.42 * drawnG * under(rutG, 0.17, fine) * step(0.3, vn(p * 0.55 + 27.0)));
      float gutterInk = max(line(abs(g0 - 0.3), 0.014, fine) * step(0.22, vn(p * 1.2 + 61.0)) * 0.8, line(abs(rutG - 0.17), 0.009, fine) * step(0.56, vn(p * 0.9 + 37.0)) * 0.55 * drawnG) * pen * step(0.0, f.y) * (1.0 - 0.85 * smoothstep(12.0, 40.0, air));   // far off its two lines close up to one dark band
    #endif
    // round 11 (Astra: every stone outlined, to the edge of the street): the pen lays stones along the kerb and in clumps, and
    // rests between them: there only the odd joint is drawn, and the wash tells the rest
    float rest = smoothstep(0.42, 0.54, fbm(p * 0.19 + 71.0)) * smoothstep(0.5, 1.6, f.x);
    // round 21: and the further off, the more of the joints are left out, whole patches first: a hand draws the paving at its feet
    // (and what is left there is light: a lone dark dash that comes and goes reads as a scratch, not as a joint; Mac, check 21)
    float gone = smoothstep(26.0, 110.0, air + 60.0 * (fbm(p * 0.11 + 23.0) - 0.5));
    rest = max(rest, gone); pen *= 1.0 - 0.6 * gone;
    // (off there a joint is drawn whole or not at all: half of one reads as a scratch as well; Mac, check 22)
    float gap = step(0.13 + 0.70 * rest, s.w) * max(step(0.24 + 0.24 * rest, vn(p * 1.6 + 23.0)), step(0.35, gone));
    #if KIND == 0 || KIND == 2
      gap = max(laid(s.yz * size, air), laid(across * size, air)) * step(0.18, vn(p * 1.6 + 23.0));
    #elif KIND == 1
      gap = max(laid(vec2(s.y - 3.0 * h1(vec2(s.z, 5.0)), s.z) * vec2(1.25, 0.72), air), laid(vec2(across.x - 3.0 * h1(vec2(across.y, 5.0)), across.y) * vec2(1.25, 0.72), air)) * step(0.18, vn(p * 1.6 + 23.0));
    #endif
    #if KIND < 4
      // how much ground a pixel spans square to this very joint: one that ran level over the picture was thinner than a pixel is
      // high there and broke up into dots (Florence's market)
      float to = fine;
      #if KIND == 0
        to = max(length(vec2(dot(dFdx(p), seam), dot(dFdy(p), seam))), 0.001);
      #elif KIND < 3
        to = max(length(vec2(dot(dFdx(w), seam), dot(dFdy(w), seam))), 0.001);
      #endif
      #if KIND == 3
        float pen3 = 1.0 - 0.30 * smoothstep(28.0, 90.0, air), slack = 0.13 + 0.42 * rest, hand3 = 0.7 + 0.7 * vn(p * 2.7);
        inked = mix(line(s.x, joint * hand3, to) * step(slack, s.w) * mix(1.0, 0.8, l0), k2 < 0.001 ? 0.0 : 0.8 * line(sB.x, joint * 2.0 * hand3, to) * step(slack, sB.w), k2)
          * 0.34 * step(0.20, vn(p * 1.6 + 23.0)) * pen3 * (1.0 - 0.35 * smoothstep(0.08, 0.17, fine)) * (1.0 - smoothstep(0.24, 0.36, fine));   // (less ink on the smallest: they shimmered as the view moved; Mac, check 55)
      #else
      inked = line(s.x * size, joint * (0.7 + 0.7 * vn(p * 2.7)), to) * 0.5 * gap * pen * (1.0 - smoothstep(size * 0.16, size * 0.42, max(fine, 0.6 * to)));
      #endif
    #else
      // small stones and short dry strokes
      // (check 59, Astra: the same detail over and over, evenly: a square strewn with pebbles from wall to wall): they lie in drifts, thick
      // in the middle and thinning out, more of them along the walls, with bare ground between; most are small and a few are not
      const float PEB = KIND == 4 ? 0.42 : 1.15;
      vec2 pi_ = floor(p / PEB), at = (pi_ + 0.5) * PEB;
      float who = h1(pi_ + 3.0), big = fract(who * 7.0), r = 0.026 + 0.034 * big + 0.075 * big * big * big * big * big * big;
      vec2 c = p - at - (h2(pi_) - 0.5) * min(0.6 * PEB, PEB - 2.7 * r);   // (a big one stays inside its cell)
      float dd = length(c * vec2(0.8, 1.2));
      float drift = fbm(at * 0.105 + 57.0) + 0.22 * (vn(at * 0.55 + 8.0) - 0.5) + 0.10 * (1.0 - smoothstep(0.6, 3.2, f.x));
      float is = step(1.0 - (KIND == 4 ? 0.80 : 0.58) * smoothstep(0.47, 0.68, drift) - 0.035, who);
      col = mix(col, paper, is * under(dd, r, fine) * 0.8);
      inked = max(inked, is * line(abs(dd - r), 0.008, fine) * step(-0.3 * r, c.y) * 0.6 * pen);
      vec2 sc = vec2(2.3, 0.55), sq = w / sc, si = floor(sq), sf = (sq - si - 0.5) * sc;
      float sl = h1(si + 71.0);
      inked = max(inked, step(0.90 - 0.22 * smoothstep(0.40, 0.30, fbm((si + 0.5) * sc * 0.09 + 21.0)), sl) * line(abs(sf.y + 0.05 * sin(sf.x * 3.0 + sl * 9.0) + (sl - 0.85)), 0.009, fine) * step(abs(sf.x), 0.3 + 0.6 * fract(sl * 13.0)) * 0.4 * pen * pen * step(0.35, vn(p * 4.0)));
    #endif
    #ifdef GUTTER
      inked = max(inked * (1.0 - 0.75 * under(rutG, 0.17, fine) * drawnG), gutterInk);
    #endif
    #ifdef RAISED
      // the kerb's own shadow on the road, and the damp strip along it, torn along its edge
      float reach = KERB * 0.84 * max(0.0, -dot(n, uSunDir.xz) * 1.45);
      float damp = under(f.x + 0.35 * (fbm(p * 1.3 + 40.0) - 0.5) + 0.12 * (vn(p * 7.0) - 0.5), 0.3, 0.04);
      col = mix(col, col * vec3(0.87, 0.835, 0.80), damp);
      col = mix(col, col * vec3(0.80, 0.78, 0.85), under(kerb, reach, fine) * step(0.02, reach));
      inked = max(inked, line(kerb, 0.022 + 0.026 * vn(p * 1.9), fine) * step(0.2, vn(p * 1.4 + 3.0)) * 0.9);
    #endif
  }

  // look5/drawn: a wash or two over the stones, as the brush ran over them and not stone by stone: thin, warm or cool, each with
  // the rim it dried to and paler inside, and bare paper left between
  {
    vec2 bent = p + 1.4 * vec2(vn(p * 0.5 + 3.0), vn(p * 0.5 + 19.0));
    for (int k = 0; k < 2; k++) {
      float g = fbm(bent * (k == 0 ? 0.17 : 0.29) + (k == 0 ? 90.0 : 140.0)) + 0.05 * (vn(p * 3.3) - 0.5), a = max(length(vec2(dFdx(g), dFdy(g))), 1e-5), e = (g - (k == 0 ? 0.545 : 0.60)) / a;
      float in5 = smoothstep(-0.6, 0.6, e) * (1.0 - smoothstep(0.06, 0.16, a)), rim5 = in5 * (1.0 - smoothstep(0.8, 2.4, e)) * step(0.35, vn(p * 0.6 + 33.0));
      vec3 t5 = k == 0 ? vec3(0.955, 0.895, 0.80) : vec3(0.93, 0.915, 0.945);
      col *= mix(vec3(1.0), t5, 0.62 * in5 * (0.85 - 0.5 * smoothstep(0.02, 0.12, g - (k == 0 ? 0.545 : 0.60))) + 0.5 * rim5);
    }
  }
  // dirt where the walls meet the ground: a wash torn along its edge, darkest at the wall, and a few flecks of the brush
  float foot = f.w + 0.55 * (fbm(p * 1.1 + 60.0) - 0.5) + 0.16 * (vn(p * 6.0 + 2.0) - 0.5);
  float rim = f.w < 1.99 ? 1.0 : 0.0;
  col = mix(col, col * (KIND == 1 || KIND == 2 ? vec3(0.955, 0.92, 0.86) : vec3(0.915, 0.85, 0.745)), rim * under(foot, 0.5, 0.04));
  col = mix(col, col * (KIND == 1 || KIND == 2 ? vec3(0.93, 0.895, 0.85) : vec3(0.85, 0.785, 0.70)), rim * under(foot, 0.2, 0.04));
  #if KIND == 2
    // under tall houses the foot of a wall is dark: a narrow cool shade that ends crisply
    col = mix(col, col * vec3(0.80, 0.775, 0.80), rim * under(f.w + 0.10 * (vn(p * 2.6 + 14.0) - 0.5) + 0.05 * (vn(p * 9.0) - 0.5), 0.26, fine));
  #endif
  // where no wall stands along it, the street ends in a loose, broken line
  inked = max(inked, (1.0 - smoothstep(1.2, 1.9, f.w)) < 0.5 ? line(edge + wob, 0.022, fine) * step(0.35, vn(p * 0.8 + 50.0)) * (KIND >= 4 ? 0.0 : 0.6) : 0.0);   // (bare earth ends in its colour only)
  col = mix(col, uDirt * 0.9, rim * under(foot, 1.0, 0.05) * step(0.80, vn(p * 5.0 + 80.0)) * 0.6);

  col = mix(col, ink, inked);
  // a painted shadow: a flat lavender glaze, its edge stepped and crisp, a shade darker where the wash dried along it
  float sh = f.z + 0.10 * (vn(p * 1.3 + 12.0) - 0.5) + 0.05 * (vn(p * 6.1) - 0.5);
  float in_ = under(-sh, 0.0, fine);
  col = mix(col, col * uShade * (1.0 + 0.05 * (step(0.5, wash) - 0.5)), in_);
  col = mix(col, col * vec3(0.89, 0.88, 0.92), in_ * under(sh, 0.05 + 0.05 * vn(p * 2.0), fine) * pen);
  // the paper's grain
  col *= 1.0 + 0.035 * (vn(p * 38.0) - 0.5) * (1.0 - smoothstep(0.01, 0.05, fine));

  gl_FragColor = vec4(mix(col, uHazeCol, smoothstep(uHaze.x, uHaze.y, air) * 0.85), uStreet);
}`;

/**
 * How far the map's own hills may stand over a point of the ground, metres: they are drawn from cells of up to CELL_M, so in a
 * hollow or at the foot of a step the straight cell runs over it. None on an even slope, however steep.
 */
const CELL_M = 8;
export function hollow(at, x, z) {
  const h = at(x, z), c = CELL_M;
  const over = Math.max((at(x - c, z) + at(x + c, z)) / 2, (at(x, z - c) + at(x, z + c)) / 2, (at(x - c, z - c) + at(x + c, z + c)) / 2, (at(x - c, z + c) + at(x + c, z - c)) / 2) - h;
  return over > 0.05 ? Math.min(over, 1.5) : 0;
}

/**
 * The drawn streets of a town as one mesh, in steps (street-scene.js buildStreetSceneSteps); null where the plan has none.
 * @param {object} plan plan.json @param {(p: number[]) => number[]} local lng/lat to local metres
 * @param {(x: number, z: number) => number} heightAt the ground, local metres @param {object} uniforms the town's
 * @param {object|null} ground its style's ground (styles.js), null for Rome
 */
export function* streetMeshSteps(plan, local, heightAt, uniforms, ground = null, water = null) {
  const d = yield* streetDataSteps(plan, local, heightAt, ground, water);
  return d && streetMesh(d, uniforms, ground);
}
/** Its arrays alone (town-work.js works them out in a worker), and the mesh made of them. */
export function* streetDataSteps(plan, local, heightAt, ground = null, water = null) {
  const { raised } = pavingOf(ground);
  const f = yield* streetFieldSteps(plan, local, raised, water);
  if (!f) return null;
  yield;
  const quads = f.patches.reduce((s, p) => s + p.quads.length, 0), sheets = raised ? 2 : 1;
  const position = new Float32Array(quads * sheets * 12), uv = new Float32Array(quads * sheets * 8), top = new Float32Array(quads * sheets * 4), over = new Float32Array(quads * sheets * 4), index = new Uint32Array(quads * sheets * 6);
  const heights = new Map(), overs = new Map(), QM = PATCH_M / QUADS;
  const at = (x, z) => { const k = `${x},${z}`; let h = heights.get(k); if (h === undefined) heights.set(k, h = heightAt(x, z)); return h; };
  let v = 0, t = 0, n = 0;
  for (let sheet = 0; sheet < sheets; sheet++) for (const p of f.patches) {
    for (const q of p.quads) {
      const x = p.x + (q % QUADS) * QM, z = p.z + Math.floor(q / QUADS) * QM;
      for (const [k, [i, j]] of [[0, 0], [1, 0], [1, 1], [0, 1]].entries()) {
        const X = x + i * QM, Z = z + j * QM;
        position.set([X, at(X, Z) + LIFT + (sheet ? KERB_M : 0), Z], (v + k) * 3);
        uv.set([p.u + (X - p.x) / TEXEL, p.v + (Z - p.z) / TEXEL], (v + k) * 2);
        top[v + k] = sheet;
        const key = `${X},${Z}`;
        if (!overs.has(key)) overs.set(key, hollow(at, X, Z));
        over[v + k] = overs.get(key);
      }
      index.set([v, v + 3, v + 2, v, v + 2, v + 1], t);
      v += 4; t += 6;
    }
    if (++n % 100 === 0) yield;
  }
  return { f, position, uv, top, over, index };
}
export function streetMesh({ f, position, uv, top, over, index }, uniforms, ground = null) {
  const { kind, raised } = pavingOf(ground);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('aTop', new THREE.BufferAttribute(top, 1));
  g.setAttribute('aOver', new THREE.BufferAttribute(over, 1));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  const tex = new THREE.DataTexture(f.data, f.width, f.height, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  // the marks are mixed as they are seen (sRGB), like a wash on paper; the shader turns nothing round
  const seen = (hex) => { const c = new THREE.Color(hex).convertLinearToSRGB(); return new THREE.Vector3(c.r, c.g, c.b); };
  const material = new THREE.ShaderMaterial({
    uniforms: { uNoise: noiseUniform(), ...uniforms, uField: { value: tex }, uFieldSize: { value: new THREE.Vector2(f.width, f.height) }, uStreet: { value: 1 },
      uInk: { value: seen(INK) }, uHazeCol: { value: seen(HAZE) }, uBase: { value: seen(ground?.paving ?? '#fbf3e6') }, uWorn: { value: seen(ground?.worn ?? '#fff8ef') }, uDirt: { value: seen(ground?.dirt ?? '#ecdcbc') }, uShade: { value: new THREE.Vector3(...(ground?.shadow ?? [0.815, 0.795, 0.855])) },
      uWay: { value: new THREE.Vector2(Math.cos(f.way), Math.sin(f.way)) } },
    vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: raised,   // raised: the pen of a wall's foot goes no further than the walk
    defines: { KIND: kind, KERB: KERB_M.toFixed(3), ...(raised ? { RAISED: '' } : {}), ...(f.gutter ? { GUTTER: '' } : {}) },
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'streets';
  mesh.frustumCulled = false;
  mesh.renderOrder = 0.5;     // after the houses (what they hide is not shaded), before the people and the plants
  const patchAt = new Map(f.patches.map((p) => [`${p.i},${p.j}`, p]));
  const stepUp = (x, z) => {
    const i = Math.floor((x - f.x0) / PATCH_M), j = Math.floor((z - f.z0) / PATCH_M), p = patchAt.get(`${i},${j}`);
    if (!p) return 0;
    const o = ((p.v + Math.floor((z - p.z) / TEXEL)) * f.width + p.u + Math.floor((x - p.x) / TEXEL)) * 4;
    if (f.data[o + 1] < 127.5 - (127.5 * VERGE) / REACH) return 0;
    return LIFT + (raised && f.data[o] < 128 ? KERB_M : 0);
  };
  mesh.userData = { stepUp, triangles: index.length / 3, bytes: f.data.length, dispose: () => tex.dispose() };
  return mesh;
}
