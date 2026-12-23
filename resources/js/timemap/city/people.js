import * as THREE from 'three';
import { INK, SHADOW_TINT } from './palette.js';
import { looksOf } from './dress.js';

// The people in a town's streets. Four light bodies (scripts/city/crowd/build_people.py) that walk and talk: every corner's
// place in every frame lies in a texture, so a person is one instance and the graphics card moves the legs. They go round
// the walks of public/map-cities/<city>/walks.json (scripts/city/walks.py), dressed by dress.js, in the town's own wash and
// with a pen line round them. Where somebody is follows from the clock alone: nothing is simulated, nothing piles up.

export const PEOPLE_URL = '/map-cities/people';
/** Metres from the eye: the full body up to here, the light one to the second, nobody beyond. */
export const NEAR_M = 45, FAR_M = 420;   // at 45 m a person is some 33 px tall, at 420 m 4; to 150 m the full bodies were half of all triangles on screen
const MOST = 700;          // of one body at once
const LOOKS = 96;

let stuff = null;          // the bodies, once for all towns

/** Corners' normals in every frame, 0..255 (x, y, z). */
export function bodyNormals(pos, tri, verts, frames) {
  const out = new Uint8Array(verts * frames * 4), n = new Float32Array(verts * 3);
  for (let f = 0; f < frames; f++) {
    n.fill(0);
    const o = f * verts * 3;
    for (let i = 0; i < tri.length; i += 3) {
      const a = tri[i] * 3, b = tri[i + 1] * 3, c = tri[i + 2] * 3;
      const ux = pos[o + b] - pos[o + a], uy = pos[o + b + 1] - pos[o + a + 1], uz = pos[o + b + 2] - pos[o + a + 2];
      const vx = pos[o + c] - pos[o + a], vy = pos[o + c + 1] - pos[o + a + 1], vz = pos[o + c + 2] - pos[o + a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b, c]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; }
    }
    for (let v = 0; v < verts; v++) {
      const x = n[v * 3], y = n[v * 3 + 1], z = n[v * 3 + 2], l = Math.hypot(x, y, z) || 1, q = (f * verts + v) * 4;
      out[q] = 127.5 + (127.5 * x) / l; out[q + 1] = 127.5 + (127.5 * y) / l; out[q + 2] = 127.5 + (127.5 * z) / l; out[q + 3] = 255;
    }
  }
  return out;
}

const pause = () => new Promise((r) => { setTimeout(r, 0); });

async function loadBodies() {
  const [index, bin] = await Promise.all([
    fetch(`${PEOPLE_URL}/people.json`).then((r) => { if (!r.ok) throw new Error(`people.json ${r.status}`); return r.json(); }),
    fetch(`${PEOPLE_URL}/people.bin`).then((r) => { if (!r.ok) throw new Error(`people.bin ${r.status}`); return r.arrayBuffer(); }),
  ]);
  const frames = index.frames * 2, bodies = {};
  for (const [name, k] of Object.entries(index.kinds)) {
    const pos = new Int16Array(bin, k.pos, k.verts * frames * 3), tri = new Uint16Array(bin, k.tri, k.near * 3);
    const half = new Uint16Array(k.verts * frames * 4), u = index.unit_m;
    for (let i = 0, n = k.verts * frames; i < n; i++) for (let j = 0; j < 3; j++) half[i * 4 + j] = THREE.DataUtils.toHalfFloat(pos[i * 3 + j] * u);
    await pause();
    const normal = bodyNormals(pos, tri, k.verts, frames);
    const tex = (data, type) => { const t = new THREE.DataTexture(data, k.verts, frames, THREE.RGBAFormat, type); t.needsUpdate = true; return t; };
    const what = new Float32Array(k.verts * 2), part = new Uint8Array(bin, k.part, k.verts), slot = new Uint8Array(bin, k.slot, k.verts);
    for (let i = 0; i < k.verts; i++) { what[i * 2] = part[i]; what[i * 2 + 1] = slot[i]; }
    bodies[name] = { ...k, place: tex(half, THREE.HalfFloatType), normal: tex(normal, THREE.UnsignedByteType), what: new THREE.BufferAttribute(what, 2), nearTri: new THREE.BufferAttribute(tri, 1), farTri: new THREE.BufferAttribute(new Uint16Array(bin, k.far_tri, k.far * 3), 1) };
    await pause();
  }
  return { index, bodies };
}

const VERT = /* glsl */`
precision highp float;
precision highp sampler2D;
attribute vec2 aWhat;      // part, slot
attribute vec4 iAt;        // x, y, z, the way they face
attribute vec4 iLook;      // clip frame (0..), clip (0 walks, 1 stands), look, height
uniform sampler2D uPlace;
uniform sampler2D uNormal;
uniform sampler2D uLooks;
uniform float uFrames;
uniform float uRise;
uniform vec3 uEye;
#ifdef PEN
uniform vec2 uResolution;
uniform float uPenPx;
#endif
varying vec3 vCol;
varying vec3 vN;
varying vec3 vP;
varying float vW;
varying float vPart;
void main() {
  int look = int(iLook.z + 0.5);
  int worn = int(texelFetch(uLooks, ivec2(8, look), 0).r * 255.0 + 0.5) + 256 * int(texelFetch(uLooks, ivec2(8, look), 0).g * 255.0 + 0.5);
  vPart = aWhat.x; vCol = vec3(0.0); vN = vec3(0.0, 1.0, 0.0); vP = vec3(0.0); vW = 1.0;
  if (((worn >> int(aWhat.y + 0.5)) & 1) == 0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float f = mod(iLook.x, uFrames), f0 = floor(f), t = f - f0, f1 = mod(f0 + 1.0, uFrames);
  int row = int(iLook.y * uFrames + 0.5);
  vec3 p = mix(texelFetch(uPlace, ivec2(gl_VertexID, row + int(f0)), 0).xyz, texelFetch(uPlace, ivec2(gl_VertexID, row + int(f1)), 0).xyz, t) * iLook.w;
  vec3 n = normalize(mix(texelFetch(uNormal, ivec2(gl_VertexID, row + int(f0)), 0).xyz, texelFetch(uNormal, ivec2(gl_VertexID, row + int(f1)), 0).xyz, t) * 2.0 - 1.0);
  vP = p;
  float c = cos(iAt.w), s = sin(iAt.w);
  mat3 turn = mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
  p = turn * p; n = turn * n;
  p.y *= uRise;
  vN = n;
  vCol = texelFetch(uLooks, ivec2(int(aWhat.x + 0.5), look), 0).rgb;
  vCol *= vCol;              // stored as the square root of the linear colour, for the darks
  gl_Position = projectionMatrix * modelViewMatrix * vec4(iAt.xyz + p, 1.0);
  vW = gl_Position.w;
  // as near the eye as the drawn streets are taken, and a hair more (street-mesh.js): else the paving hid their feet
  vec3 to = uEye - iAt.xyz - p; float far = length(to);
  vec4 near = projectionMatrix * modelViewMatrix * vec4(iAt.xyz + p + to / far * min(0.35 + 0.0085 * far, 0.5 * far), 1.0);
  gl_Position.z = near.z / near.w * gl_Position.w;
  #ifdef PEN
    vec4 q = projectionMatrix * modelViewMatrix * vec4(iAt.xyz + p + n * 0.05, 1.0);
    vec2 d = (q.xy / q.w - gl_Position.xy / gl_Position.w) * uResolution;
    d = length(d) > 1e-5 ? normalize(d) : vec2(0.0);
    #ifdef FAR
      d *= 0.75;               // a finer pen far off, but still one: a white robe on pale ground has nothing else
    #endif
    gl_Position.xy += d * uPenPx * 2.0 / uResolution * gl_Position.w;
    gl_Position.z += 2e-6 * gl_Position.w;
  #endif
}`;

const FRAG = /* glsl */`
precision highp float;
uniform vec3 uSunDir;
uniform vec3 uHazeCol;
uniform vec2 uHaze;
uniform vec2 uFlat;
uniform float uMPerW;
uniform vec3 uPen;
varying vec3 vCol;
varying vec3 vN;
varying vec3 vP;
varying float vW;
varying float vPart;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main() {
  #ifdef PEN
    vec3 col = uPen;
  #else
    vec3 n = normalize(gl_FrontFacing ? vN : -vN), col = vCol;
    float k = dot(n, uSunDir);
    // two washes: the light, and one over it where the body turns away, its edge a little loose
    float shade = 1.0 - smoothstep(-0.02, 0.16, k + 0.16 * (vnoise(vP.xy * 9.0 + vP.z * 5.0) - 0.5));
    vec3 dark = col * vec3(0.66, 0.6, 0.62);
    col = mix(col, dark, shade * (gl_FrontFacing ? 0.85 : 1.0));
    if (!gl_FrontFacing) col *= 0.72;
    col *= 1.0 + 0.14 * (vnoise(vP.xy * 5.0 + 3.0 + vP.z * 4.0) - 0.5);      // the wash is not even
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = mix(vec3(lum), col, uFlat.y);
    col += (1.0 - col) * uFlat.x * 0.7 * smoothstep(0.04, 0.35, lum) * (0.35 + 0.65 * smoothstep(0.35, 0.7, lum));
  #endif
  float haze = uMPerW > 0.0 ? smoothstep(uHaze.x, uHaze.y, vW * uMPerW) : 0.0;
  gl_FragColor = vec4(mix(col, uHazeCol, haze * 0.85), 1.0);
  #include <colorspace_fragment>
}`;

const SHADOW_VERT = /* glsl */`
attribute vec4 iAt;
attribute vec4 iLook;
uniform vec3 uSunDir;
uniform float uRise;
varying vec2 vQ;
void main() {
  vec2 away = normalize(-uSunDir.xz + vec2(1e-5));
  float len = clamp(length(uSunDir.xz) / max(uSunDir.y, 0.2), 0.3, 1.8) * iLook.w * 1.6 * uRise;
  vec2 side = vec2(-away.y, away.x);
  vQ = position.xy;
  vec2 p = away * (position.y * 0.5 + 0.5) * (len + 0.2) - away * 0.12 + side * position.x * 0.27;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(iAt.x + p.x, iAt.y + 0.05, iAt.z + p.y, 1.0);
  gl_Position.z -= 4e-4 * gl_Position.w * 0.02;
}`;
const SHADOW_FRAG = /* glsl */`
uniform vec3 uTint;
varying vec2 vQ;
void main() {
  float w = mix(0.75, 0.9, smoothstep(-1.0, 0.2, vQ.y)) * (1.0 - smoothstep(0.55, 1.0, vQ.y) * 0.45);   // the feet, the body, the head
  float a = 1.0 - smoothstep(w - 0.16, w, abs(vQ.x));
  a *= 1.0 - smoothstep(0.9, 1.0, abs(vQ.y));
  if (a < 0.02) discard;
  gl_FragColor = vec4(uTint, a * 0.4);
  #include <colorspace_fragment>
}`;

const seeded = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Everyone in a town: who they are and which way they go. Local metres; no graphics. */
export function peopleOf(walks, looks, rnd, groundAt = () => 0, footOf = () => 0) {
  // a round over a bridge brings the deck's height with it, above the ground its landmark stands on (footOf)
  const rounds = [...walks.walks, ...(walks.decks ?? [])].map(({ n, v, p, on, h }) => {
    const pts = [];
    for (let i = 0; i < p.length; i += 2) pts.push([p[i] / 10, p[i + 1] / 10]);
    const far = [0];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; far.push(far[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    return { pts, far, length: far[pts.length], y: h ? h.map((c) => footOf(on) + c / 100) : pts.map(([x, z]) => groundAt(x, z)), n, v };
  });
  const people = [];
  const look = () => Math.floor(rnd() * looks.length);
  for (const r of rounds) for (let i = 0; i < r.n; i++) people.push({ round: r, from: ((i + 0.25 + 0.5 * rnd()) / r.n) * r.length, look: look(), size: 0.95 + 0.1 * rnd(), phase: rnd() });
  const s = walks.stands;
  for (let i = 0; i < s.length; i += 3) people.push({ x: s[i] / 10, z: s[i + 1] / 10, y: groundAt(s[i] / 10, s[i + 1] / 10), way: (s[i + 2] * Math.PI) / 180, look: look(), size: 0.95 + 0.1 * rnd(), phase: rnd() });
  return people;
}

/** Where a person is after `t` seconds: [x, y, z, the way they face]; written into `out`. */
export function whereIs(p, t, out) {
  if (!p.round) { out[0] = p.x; out[1] = p.y; out[2] = p.z; out[3] = p.way; return out; }
  const { pts, far, length, y, v } = p.round;
  const s = (p.from + t * v) % length;
  let lo = 0, hi = pts.length;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] <= s) lo = m; else hi = m; }
  const next = (lo + 1) % pts.length, k = (s - far[lo]) / Math.max(1e-6, far[lo + 1] - far[lo]);
  const a = pts[lo], b = pts[next];
  out[0] = a[0] + (b[0] - a[0]) * k; out[1] = y[lo] + (y[next] - y[lo]) * k; out[2] = a[1] + (b[1] - a[1]) * k;
  // they turn as they go: half a step looks back, half a step ahead
  const c = pts[(next + 1) % pts.length], z = pts[(lo + pts.length - 1) % pts.length];
  const w0 = Math.atan2(b[0] - z[0], b[1] - z[1]), w1 = Math.atan2(c[0] - a[0], c[1] - a[1]);
  out[3] = w0 + (((w1 - w0 + 3 * Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * k;
  return out;
}

/**
 * Put a town's people in its streets.
 * @param {THREE.Group} group the town (buildStreetScene)
 * @param {string} city
 * @param {(lng: number, lat: number) => number|null} levelAt metres of elevation
 * @returns {Promise<{update(o: {eye: number[], up: number, forward: number[], now: number, show: boolean, dpr: number}): number, holder: THREE.Group}|null>} up: how high the eye stands
 */
export async function addPeople(group, city, levelAt = () => 0) {
  const walks = await fetch(`/map-cities/${city}/walks.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!walks) return null;
  const { index, bodies } = await (stuff ??= loadBodies().catch((e) => { stuff = null; throw e; }));
  const { uniforms, baseElevation, origin } = group.userData;
  const kx = 111320 * Math.cos((origin[1] * Math.PI) / 180), ky = 110574;
  const rnd = seeded([...city].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) | 0);
  const looks = looksOf(city, rnd, LOOKS, index.parts, index.slots);
  if (!looks.length) return null;
  const feet = new Map(group.userData.grounds().lots.map((l) => [l.id, l.y]));
  const people = peopleOf(walks, looks, rnd, (x, z) => Math.max(0, levelAt(origin[0] + x / kx, origin[1] - z / ky) ?? baseElevation) - baseElevation, (k) => feet.get(`P${k + 1}`) ?? 0);

  const dyes = new Uint8Array(9 * looks.length * 4), c = new THREE.Color();
  looks.forEach((l, i) => {
    l.colours.forEach((hex, k) => { c.set(hex); dyes.set([Math.sqrt(c.r) * 255, Math.sqrt(c.g) * 255, Math.sqrt(c.b) * 255, 255], (i * 9 + k) * 4); });
    dyes.set([l.worn & 255, l.worn >> 8, 0, 255], (i * 9 + 8) * 4);
  });
  const dyeTex = new THREE.DataTexture(dyes, 9, looks.length, THREE.RGBAFormat, THREE.UnsignedByteType);
  dyeTex.needsUpdate = true;

  const holder = new THREE.Group();
  holder.name = 'people';
  const penPx = { value: 1 }, pen = { value: new THREE.Color(INK) };
  const kinds = Object.fromEntries(Object.entries(bodies).map(([name, b]) => {
    const own = { ...uniforms, uPlace: { value: b.place }, uNormal: { value: b.normal }, uLooks: { value: dyeTex }, uFrames: { value: index.frames }, uPen: pen, uPenPx: penPx };
    const make = (tri, defines, side) => {
      const at = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(THREE.DynamicDrawUsage), look = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(THREE.DynamicDrawUsage);
      const mesh = (d, s) => {
        const g = new THREE.InstancedBufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.verts * 3), 3));   // three counts the corners by it
        g.setAttribute('aWhat', b.what); g.setAttribute('iAt', at); g.setAttribute('iLook', look); g.setIndex(tri);
        g.instanceCount = 0;
        const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: own, vertexShader: VERT, fragmentShader: FRAG, side: s, defines: d }));
        m.frustumCulled = false; m.visible = false; m.renderOrder = 1;
        holder.add(m);
        return m;
      };
      return { at, look, n: 0, meshes: [mesh({}, side), mesh(defines, THREE.BackSide)] };
    };
    return [name, { body: b, near: make(b.nearTri, { PEN: '' }, THREE.DoubleSide), far: make(b.farTri, { PEN: '', FAR: '' }, THREE.DoubleSide) }];
  }));
  // their shadows on the paving, one quad each
  const sg = new THREE.InstancedBufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  sg.setIndex([0, 1, 2, 0, 2, 3]);
  const sAt = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(THREE.DynamicDrawUsage), sLook = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(THREE.DynamicDrawUsage);
  sg.setAttribute('iAt', sAt); sg.setAttribute('iLook', sLook); sg.instanceCount = 0;
  const shadow = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: { uSunDir: uniforms.uSunDir, uRise: uniforms.uRise, uTint: { value: new THREE.Color(SHADOW_TINT) } }, vertexShader: SHADOW_VERT, fragmentShader: SHADOW_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  shadow.frustumCulled = false; shadow.visible = false; shadow.renderOrder = 0.75;   // over the drawn streets (street-mesh.js, 0.5)
  holder.add(shadow);
  group.add(holder);

  const p4 = [0, 0, 0, 0], stepUp = group.userData.stepUp ?? (() => 0);
  /** Everyone's place at `now` (seconds), for this eye. Returns how many are drawn. */
  const update = ({ eye, up = 0, forward, now, show = true, dpr = 1 }) => {
    const sets = Object.values(kinds).flatMap((k) => [k.near, k.far]);
    for (const s of sets) s.n = 0;
    let shades = 0, drawn = 0;
    penPx.value = 0.95 * dpr;
    if (show) for (const p of people) {
      whereIs(p, now, p4);
      const dx = p4[0] - eye[0], dz = p4[2] - eye[1], flat = Math.hypot(dx, dz), d = Math.hypot(flat, up);
      if (d > FAR_M || (flat > up && dx * forward[0] + dz * forward[1] < 0.5 * flat)) continue;
      const look = looks[p.look], k = kinds[look.body], set = d < NEAR_M ? k.near : k.far;
      if (set.n >= MOST) continue;
      const walks_ = !!p.round;
      const frame = walks_ ? (((now * p.round.v) / (k.body.round_m * p.size) + p.phase) % 1) * index.frames : ((now / k.body.round_s[1] + p.phase) % 1) * index.frames;
      p4[1] += stepUp(p4[0], p4[2]);   // onto the drawn street, or up on its raised walk
      set.at.array.set(p4, set.n * 4);
      const o = set.n * 4, a = set.look.array;
      a[o] = frame; a[o + 1] = walks_ ? 0 : 1; a[o + 2] = p.look; a[o + 3] = p.size;
      set.n++; drawn++;
      if (d < NEAR_M * 1.6 && shades < MOST) { sAt.array.set(p4, shades * 4); sLook.array[shades * 4 + 3] = p.size; shades++; }
    }
    const send = (attr, n) => { attr.clearUpdateRanges(); attr.addUpdateRange(0, n * 4); attr.needsUpdate = true; };
    for (const s of sets) {
      for (const m of s.meshes) { m.geometry.instanceCount = s.n; m.visible = s.n > 0; }
      if (s.n) { send(s.at, s.n); send(s.look, s.n); }
    }
    sg.instanceCount = shades; shadow.visible = shades > 0;
    if (shades) { send(sAt, shades); send(sLook, shades); }
    return drawn;
  };
  return { update, holder, people, credits: index.credits };
}
