import * as THREE from 'three';
import { pacer } from './pace.js';
import { INK, SHADOW_TINT } from './palette.js';
import { beastLooks, looksOf } from './dress.js';
import { hollow } from './street-mesh.js';

// The people in a town's streets. Four light bodies (scripts/city/crowd/build_people.py) that walk and talk: every corner's
// place in every frame lies in a texture, so a person is one instance and the graphics card moves the legs. They go round
// the walks of public/map-cities/<city>/walks.json (scripts/city/walks.py), dressed by dress.js, in the town's own wash and
// with a pen line round them. Where somebody is follows from the clock alone: nothing is simulated, nothing piles up.
// The whole crowd is four draw calls: the nearest in full, the next in a light body, the rest as flat drawn figures, and the
// shadows. The bodies share one set of textures, and a corner looks up its own place (gl_VertexID), so one call draws all.
// The pack animals, the carts and the market stalls are bodies like the people's (build_beasts.py), so they cost no call more.

export const PEOPLE_URL = '/map-cities/people';
/** Metres from the eye: the full body up to here, the light one to the second, a flat figure to the third, nobody beyond. */
export const NEAR_M = 32, LIGHT_M = 100, FAR_M = 420;
/** Animals, carts and stalls have no flat figure: they keep their light body this far, and shrink out of sight at the end of it. */
export const BEAST_M = 280;
/** So many at the most of each, the nearest first: with the full crowd in view under 150,000 triangles. Of the light bodies `beasts` are kept for the animals, carts and stalls. */
export const MOST = { near: 13, light: 90, beasts: 36, flat: 600 };
/** What of each is kept free for those who are just going over from one to the next, and are drawn twice. */
const SPARE = { near: 2, light: 9, beasts: 3 };
/** Seconds in which somebody comes into sight, goes out of it, or turns from a flat figure into a body: each pixel is the one or the other, more and more of them the new. */
export const FADE_S = 0.8;
/** So much further than where they came in somebody goes out again: who stood right at the edge flickered. */
const STAY = 1.07;
/** The share of the people drawn at `d` metres by an eye `up` metres high: all of them close by, fewer and fewer down a street, where they closed up into a dark swarm. From above they lie apart, and a square without them looks deserted. */
export const shareAt = (d, up = 0) => Math.min(1, (55 + 3 * Math.max(0, up - 15)) / Math.max(d, 1));
/** Their shadows on the paving, up to here. */
const SHADE_M = 240;
/** Half as wide as their shadow, in metres; a person's is 0.27. */
const SHADE = { stall: 1.05, cart: 0.8, horse: 0.6, mule: 0.5, camel: 0.65 };
const OVER_M = 0.05, LOOKS = 96, LIST_W = 1024;

let stuff = null;          // the bodies, once for all towns

/** people.bin as it lies on the server, gzipped by the script itself: not every server packs a .bin. (One that says so has it unpacked already.) */
export async function unpacked(buffer) {
  const b = new Uint8Array(buffer, 0, 2);
  return b[0] === 0x1f && b[1] === 0x8b ? new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : buffer;
}
/** A body's corners in every frame (frames x verts x 3), out of the steps they are saved as (build_people.py folded). */
export function placesOf(bin, k, frames) {
  const n = k.verts, all = n * frames * 3, b = new Uint8Array(bin, k.pos, all * 2), out = new Int16Array(all);
  for (let f = 0, i = 0; f < frames; f++) for (let j = 0; j < 3; j++) for (let v = 0, step = 0; v < n; v++, i++) {
    step += b[i] | (b[all + i] << 8);
    const o = (f * n + v) * 3 + j;
    out[o] = step + (f ? out[o - n * 3] : 0);
  }
  return out;
}

/** Corners' normals in every frame, 0..255 (x, y, z). */
export function bodyNormals(pos, tri, verts, frames) {
  const it = bodyNormalsSteps(pos, tri, verts, frames);
  let r;
  do r = it.next(); while (!r.done);
  return r.value;
}
/** ... a step every few frames: a whole body took 10 ms at once. */
function* bodyNormalsSteps(pos, tri, verts, frames) {
  const out = new Uint8Array(verts * frames * 4), n = new Float32Array(verts * 3);
  for (let f = 0; f < frames; f++) {
    if (f && f % 8 === 0) yield;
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

async function loadBodies() {
  const [index, bin] = await Promise.all([
    fetch(`${PEOPLE_URL}/people.json`).then((r) => { if (!r.ok) throw new Error(`people.json ${r.status}`); return r.json(); }),
    fetch(`${PEOPLE_URL}/people.bin`, { priority: 'low' }).then((r) => { if (!r.ok) throw new Error(`people.bin ${r.status}`); return r.arrayBuffer().then(unpacked); }),
  ]);
  const frames = index.frames * index.clips, kinds = Object.entries(index.kinds), bodies = {}, u = index.unit_m;
  // all corners side by side, a row a frame; the animals and things, with one way to go and one to stand, in rows of their own below
  const across = (beast) => kinds.reduce((n, [, k]) => n + (!!k.beast === beast ? k.verts : 0), 0), wide = Math.max(across(false), across(true)), rows = frames + index.frames * 2;
  const place = new Uint16Array(wide * rows * 4), normal = new Uint8Array(wide * rows * 4);
  const rest = pacer();
  const corners = { near: [], light: [] };                           // per body: which corner, its part and slot, packed
  const next = [0, 0], tops = [];
  for (const [n, [name, k]] of kinds.entries()) {
    const own_ = k.beast ? index.frames * 2 : frames, top = k.beast ? frames : 0, base = next[+!!k.beast];
    const pos = placesOf(bin, k, own_), tri = new Uint16Array(bin, k.tri, k.near * 3);
    const it = bodyNormalsSteps(pos, tri, k.verts, own_);
    let own;
    for (;;) { const r = it.next(); if (r.done) { own = r.value; break; } await rest(); }
    await rest();
    for (let f = 0; f < own_; f++) {
      for (let v = 0; v < k.verts; v++) for (let j = 0; j < 3; j++) place[((top + f) * wide + base + v) * 4 + j] = THREE.DataUtils.toHalfFloat(pos[(f * k.verts + v) * 3 + j] * u);
      normal.set(own.subarray(f * k.verts * 4, (f + 1) * k.verts * 4), ((top + f) * wide + base) * 4);
    }
    const part = new Uint8Array(bin, k.part, k.verts), slot = new Uint8Array(bin, k.slot, k.verts), from = base;
    const pack = (t) => Uint32Array.from(t, (v) => (from + v) | (part[v] << 16) | (slot[v] << 20));
    corners.near.push(pack(tri)); corners.light.push(pack(new Uint16Array(bin, k.far_tri, k.far * 3)));
    bodies[name] = { ...k, n };
    tops.push(top);
    next[+!!k.beast] += k.verts;
    await rest();
  }
  // the joints the flat figures are drawn by, body beside body
  const people_ = kinds.filter(([, k]) => !k.beast), many = index.joints.length, joints = new Uint16Array(people_.length * many * frames * 4);
  people_.forEach(([, k], b) => {
    const at = new Int16Array(bin, k.joints, many * frames * 3);
    for (let i = 0; i < many * frames; i++) for (let j = 0; j < 3; j++) joints[((Math.floor(i / many) * people_.length + b) * many + (i % many)) * 4 + j] = THREE.DataUtils.toHalfFloat(at[i * 3 + j] * u);
  });
  const tex = (data, w, h, format, type) => { const t = new THREE.DataTexture(data, w, h, format, type); t.needsUpdate = true; return t; };
  const listOf = (lists) => {
    const from = lists.map((_, k) => lists.slice(0, k).reduce((n, l) => n + l.length, 0)), all = lists.reduce((n, l) => n + l.length, 0);
    const data = new Uint32Array(LIST_W * Math.ceil(all / LIST_W));
    lists.forEach((l, k) => data.set(l, from[k]));
    const t = tex(data, LIST_W, data.length / LIST_W, THREE.RedIntegerFormat, THREE.UnsignedIntType);
    t.internalFormat = 'R32UI';
    return { list: t, runs: lists.map((l, k) => new THREE.Vector3(from[k], l.length, tops[k])), longest: Math.max(...lists.map((l) => l.length)) };
  };
  return { index, bodies, joints: tex(joints, people_.length * many, frames, THREE.RGBAFormat, THREE.HalfFloatType), place: tex(place, wide, rows, THREE.RGBAFormat, THREE.HalfFloatType), normal: tex(normal, wide, rows, THREE.RGBAFormat, THREE.UnsignedByteType), near: listOf(corners.near), light: listOf(corners.light) };
}

// How somebody stands, on top of the captured movement (metres of a grown body): the weight on one leg, that hip out and that shoulder
// lower, the head the other way, and the whole turned at the waist, so that the shoulders look aside while the feet stay.
const STANCE = /* glsl */`
float waist(int code, float y) { return (float((code >> 8) & 15) - 8.0) * 0.05 * smoothstep(0.75, 1.45, y); }
vec3 stance(int code, vec3 p) {
  int k = (code >> 8) & 15;
  if (k == 8) return p;
  float leg = (k & 1) == 0 ? 1.0 : -1.0, high = smoothstep(0.95, 1.35, p.y), w = waist(code, p.y), c = cos(w), s = sin(w);
  p.y -= leg * 0.17 * clamp(p.x, -0.35, 0.35) * high;
  p.x += leg * (0.085 * smoothstep(0.1, 0.9, p.y) * (1.0 - high) + 0.015 * high - 0.05 * smoothstep(1.3, 1.6, p.y));
  p.xz = mat2(c, -s, s, c) * p.xz;
  return p;
}
`;
/** Which pixels are somebody's own while they come in (1..126: so many of 127) or go out (128 more: all but those); 0: all. The one and the other never share a pixel, nor leave one bare. */
const MINE = /* glsl */`
flat varying float vThere;
bool notMine() {
  if (vThere < 0.5) return false;
  float n = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))), f = mod(vThere, 128.0) / 127.0;
  return vThere < 128.0 ? n >= f : n < f;
}
`;
/**
 * One stall is not the next. What is the turn at the waist with people is with a stall 4 x how its cloth hangs (dress.js FORM: 0 down to
 * the front, 1 level and slack, 2 a ridge, 3 none, the goods in the open: every other one of those has no table either, but a mat) + 0..3: how wide it is and how far it leans.
 */
const BOOTH = /* glsl */`
float hang(int k, vec2 p) {
  float u = clamp(p.x / 1.08, -1.0, 1.0), v = clamp((p.y + 0.72) / 1.62, 0.0, 1.0), slack = 1.0 - u * u; int one = k & 3, form = k >> 2;
  float lean = u * (one == 0 ? 0.17 : one == 1 ? 0.03 : one == 2 ? 0.1 : -0.07);
  if (form == 1) return lean - 0.12 + 0.34 * v - slack * (0.1 + 0.16 * float(one & 1) + 0.5 * v * (1.0 - v));
  if (form == 2) return 0.4 * lean + 0.3 * v + 0.44 - 0.68 * abs(u);
  return lean - slack * (one == 1 ? 0.17 : 0.03) * (0.4 + 0.6 * v) - (one == 3 ? 0.14 * v : 0.0);
}
void booth(int code, int part, inout vec3 p, inout vec3 n) {
  int k = (code >> 8) & 15, one = k & 3;
  if (k > 13 && p.z < 0.5) p.y = p.y < 0.83 ? p.y * 0.1 : p.y - 0.74;      // (the baskets before it stay as they are)
  float high = smoothstep(1.2, 1.7, p.y);
  p.y += hang(k, p.xz) * high;
  if (part == 4) {
    float e = 0.1, dx = (hang(k, p.xz + vec2(e, 0.0)) - hang(k, p.xz - vec2(e, 0.0))) / (2.0 * e), dz = (hang(k, p.xz + vec2(0.0, e)) - hang(k, p.xz - vec2(0.0, e))) / (2.0 * e);
    n = normalize(n - (n.y < 0.0 ? -1.0 : 1.0) * vec3(dx, 0.0, dz));
  }
  p.x *= one == 0 ? 0.9 : one == 1 ? 1.14 : one == 2 ? 0.74 : 1.0;
}
`;
const VERT = /* glsl */`
precision highp float;
precision highp sampler2D;
precision highp usampler2D;
attribute vec4 iAt;        // x, y, z, the way they face
attribute vec4 iLook;      // clip frame (0..) + uFrames for every OVER_M the paving is drawn nearer the eye here (street-mesh.js aOver), clip (index.walks of them walk, the rest stand) + 16 x body + 128 where it is mirrored + 256 x how far they turn at the waist (0..15, 8: not) + 4096 x how much of them is there (MINE), look + how much broader or slimmer, height
uniform usampler2D uList;  // the corners of every triangle of every body: corner, part, slot
uniform vec3 uRuns[KINDS]; // where a body's begin, how many, and the first row of its frames
uniform int uLongest;
uniform sampler2D uPlace;
uniform sampler2D uNormal;
uniform sampler2D uLooks;
uniform float uFrames;
uniform float uRise;
uniform vec3 uEye;
uniform vec2 uResolution;
uniform float uPenPx;
uniform float uLimb;       // metres an arm's line comes forward: less for the light body, whose arms are flatter
varying float vPen;
varying vec3 vCol;
varying vec3 vN;
varying vec3 vP;
varying float vW;
varying float vPart;
varying vec3 vTrim;
varying vec3 vTo;
varying float vStuff;       // 1: a crate full of small things, 2: a horse or a mule
varying vec2 vCut;         // the pattern of the cloth (dress.js PATTERNS), the height of the hem
${STANCE}
${BOOTH}
flat varying float vThere;
void main() {
  int look = int(iLook.z + 0.5);
  int worn = int(texelFetch(uLooks, ivec2(8, look), 0).r * 255.0 + 0.5) + 256 * int(texelFetch(uLooks, ivec2(8, look), 0).g * 255.0 + 0.5);
  // the body first, then the same once more swollen by a pen's width: only its back faces show, a line round the figure
  int code = int(iLook.y + 0.5), clip = code & 15, body = (code >> 4) & 7;
  vThere = float(code >> 12);
  bool mirror = (code & 128) != 0; vStuff = 0.0;
  int corner = gl_VertexID;
  vPen = corner >= uLongest ? 1.0 : 0.0;
  if (vPen > 0.5) corner -= uLongest;
  vec3 run = uRuns[body];
  vTrim = vec3(0.0); vCut = vec2(0.0);
  if (corner >= int(run.y)) { vPart = 0.0; vCol = vN = vP = vTo = vec3(0.0); vW = 1.0; gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  corner += int(run.x);
  uint packed_ = texelFetch(uList, ivec2(corner & 1023, corner >> 10), 0).r;
  int v = int(packed_ & 65535u), part = int((packed_ >> 16) & 15u), slot = int((packed_ >> 20) & 15u);
  bool limb = (packed_ >> 24) != 0u;
  vPart = float(part); vCol = vec3(0.0); vN = vec3(0.0, 1.0, 0.0); vP = vTo = vec3(0.0); vW = 1.0;
  // a stall's poles are thin: a pen line on both sides made them black beams
  bool stall = body == STALL, bare = stall && ((code >> 10) & 3) == 3 && (part == 1 || part == 4);
  if (((worn >> slot) & 1) == 0 || bare || (vPen > 0.5 && stall && part == 1)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float f = mod(iLook.x, uFrames), f0 = floor(f), t = f - f0, f1 = mod(f0 + 1.0, uFrames);
  int row = int(run.z + 0.5) + clip * int(uFrames + 0.5);
  vec3 p = mix(texelFetch(uPlace, ivec2(v, row + int(f0)), 0).xyz, texelFetch(uPlace, ivec2(v, row + int(f1)), 0).xyz, t) * iLook.w;
  vec3 n = normalize(mix(texelFetch(uNormal, ivec2(v, row + int(f0)), 0).xyz, texelFetch(uNormal, ivec2(v, row + int(f1)), 0).xyz, t) * 2.0 - 1.0);
  if (stall) booth(code, part, p, n);
  if (mirror) { p.x = -p.x; n.x = -n.x; }   // left for right: twice as many poses
  p.xz *= 1.0 + iLook.z - float(look);      // no two are equally broad
  if (!stall) {
    float w = waist(code, p.y / iLook.w), cw = cos(w), sw = sin(w);
    p = stance(code, p / iLook.w) * iLook.w; n.xz = mat2(cw, -sw, sw, cw) * n.xz;
  }
  vP = p;
  float c = cos(iAt.w), s = sin(iAt.w);
  mat3 turn = mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
  p = turn * p; n = turn * n;
  p.y *= uRise;
  vN = n;
  vCol = texelFetch(uLooks, ivec2(part, look), 0).rgb;
  vStuff = body == STALL && slot == CRATES ? 1.0 : body == HORSE ? 2.0 : 0.0;
  vCol *= vCol;              // stored as the square root of the linear colour, for the darks
  vTrim = texelFetch(uLooks, ivec2(9, look), 0).rgb; vTrim *= vTrim;
  vCut = vec2(floor(texelFetch(uLooks, ivec2(8, look), 0).b * 255.0 + 0.5), body == STALL ? -1.0 : body == 0 ? 0.5 : 0.1);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(iAt.xyz + p, 1.0);
  vW = gl_Position.w;
  // as near the eye as the drawn streets are taken, and a hair more (street-mesh.js): else the paving hid their feet. The higher up the
  // body the less of it: the ground behind a head is far off anyway, and brought near whole they showed through the awning over them
  vec3 to = uEye - iAt.xyz - p; float far = length(to); vTo = to;
  vec4 near = projectionMatrix * modelViewMatrix * vec4(iAt.xyz + p + to / far * clamp(0.35 + 0.0085 * far + 2.0 * OVER_M * floor(iLook.x / uFrames) - max(p.y, 0.0), 0.15, 0.5 * far) + (limb && vPen > 0.5 ? to / far * uLimb * (part == 0 ? 0.25 : 1.0) : vec3(0.0)), 1.0);   // an arm's line shows before the body, not only round the figure
  gl_Position.z = near.z / near.w * gl_Position.w;
  if (vPen > 0.5) {
    vec4 q = projectionMatrix * modelViewMatrix * vec4(iAt.xyz + p + n * 0.05, 1.0);
    vec2 d = (q.xy / q.w - gl_Position.xy / gl_Position.w) * uResolution;
    d = length(d) > 1e-5 ? normalize(d) : vec2(0.0);
    gl_Position.xy += d * uPenPx * 2.0 / uResolution * gl_Position.w;
    gl_Position.z += 2e-6 * gl_Position.w;
  }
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
varying float vPen;
varying vec3 vTrim;
varying vec2 vCut;
varying vec3 vTo;
varying float vStuff;
uniform float uEdge;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
${MINE}
void main() {
  if (notMine()) discard;
  // which side of a face one sees, by the face itself and not by gl_FrontFacing: on the Mac's Metal that came out the other way
  // round, and every awning and white dress stood in its own shade
  vec3 face = cross(dFdx(vTo), dFdy(vTo));
  bool front = dot(face, vN) * dot(face, vTo) > 0.0;
  vec3 col = uPen;
  if (vPen > 0.5) { if (front) discard; }
  else {
    vec3 n = normalize(front ? vN : -vN);
    col = vCol;
    float near = uMPerW > 0.0 ? 1.0 - smoothstep(24.0, 55.0, vW * uMPerW) : 1.0, cut = vCut.x;
    bool cloth = vPart > 1.5 && vPart < 4.5;
    if (vPart > 1.5 && vPart < 2.5 || cut > 3.5 && cloth) {
      float up = vP.y - abs(vCut.y), band = 0.0;
      if (cut > 0.5 && cut < 1.5) band = step(0.03, up) * step(up, 0.1);                                      // a border above the hem
      else if (cut > 1.5 && cut < 2.5) band = step(0.075, abs(vP.x)) * step(abs(vP.x), 0.115);                // two stripes from the shoulders down
      else if (cut > 2.5 && cut < 3.5) band = step(0.62, fract(vP.y * 6.5));                                  // stripes round
      else if (cut > 3.5) band = step(0.5, fract(vP.x * 2.3 + 0.25));                                         // stripes down: an awning, a mantle
      col = mix(col, vTrim, band);
    }
    // what lies in a heap on a stall is many small things, not one large one
    if (vStuff > 0.5 && vStuff < 1.5) {
      vec2 q = (vP.xz + vec2(0.3, 0.7) * vP.y) * 17.0, c = floor(q), f = fract(q) - 0.5;
      f += 0.3 * (vec2(hash(c), hash(c + 7.0)) - 0.5);
      col = mix(col * (0.86 + 0.28 * hash(c + 3.0)), col * 0.55, near * smoothstep(0.34, 0.5, length(f)));
    }
    // dark legs under the coat: from behind a horse in one colour was an egg
    if (vStuff > 1.5 && vPart < 0.5) col *= mix(0.42, 1.0, smoothstep(0.5, 0.78, vP.y + 0.08 * vnoise(vP.xz * 9.0)));
    float folds = uMPerW > 0.0 ? 1.0 - smoothstep(38.0, 75.0, vW * uMPerW) : 1.0;
    // the folds of the cloth, a few soft lines down it: without them a white wrap was a plain white shape
    if (cloth && vCut.y > 0.0) {
      float round_ = atan(vP.x, vP.z + 0.03), f = vnoise(vec2(round_ * 3.4, vP.y * 1.1 + 7.0));
      col *= 1.0 - near * 0.1 * smoothstep(0.5, 0.75, f);
      // and some of them drawn with the pen, a line of one width that starts and stops; the paler the cloth, the more it needs them
      float g = vnoise(vec2(round_ * 2.6 + 11.0, vP.y * 0.7)), line_ = min(1.0 - smoothstep(0.5, 1.3, abs(f - 0.5) / max(fwidth(f), 1e-4)) + 1.0 - smoothstep(0.5, 1.3, abs(g - 0.45) / max(fwidth(g), 1e-4)), 1.0);
      line_ *= smoothstep(0.34, 0.46, vnoise(vec2(round_ * 2.0 + 5.0, vP.y * 3.1))) * smoothstep(0.0, 0.2, 1.36 - vP.y);
      col = mix(col, uPen, folds * line_ * mix(0.35, 0.66, smoothstep(0.15, 0.5, dot(col, vec3(0.2126, 0.7152, 0.0722)))));
    }
    float k = dot(n, uSunDir);
    // two washes: the light, and one over it where the body turns away, its edge a little loose
    float shade = 1.0 - smoothstep(-0.02, 0.16, k + 0.16 * (vnoise(vP.xy * 9.0 + vP.z * 5.0) - 0.5));
    vec3 dark = col * vec3(0.66, 0.6, 0.62);
    col = mix(col, dark, shade * (front ? 0.85 : 1.0));
    if (!front) col *= 0.72;
    col *= 1.0 + 0.14 * (vnoise(vP.xy * 5.0 + 3.0 + vP.z * 4.0) - 0.5);      // the wash is not even
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = mix(vec3(lum), col, uFlat.y);
    col += (1.0 - col) * uFlat.x * 0.45 * smoothstep(0.04, 0.35, lum) * (0.35 + 0.65 * smoothstep(0.35, 0.7, lum));
  }
  // round 21 (Astra, four towns: small people as clear as the near ones): further off the pen presses less and the wash is thinner
  // round 22: by the place where they turn into flat figures (uEdge), so that none jumps from a pale dab to an outlined one
  float off = uMPerW > 0.0 ? smoothstep(0.35, 0.95, vW * uMPerW / uEdge) : 0.0;
  col = mix(col, vPen > 0.5 ? mix(vCol, uPen, 0.12) : uHazeCol, off * (vPen > 0.5 ? 0.9 : 0.18));
  float haze = uMPerW > 0.0 ? smoothstep(uHaze.x, uHaze.y, vW * uMPerW) : 0.0;
  gl_FragColor = vec4(mix(col, uHazeCol, haze * 0.85), 1.0);
  #include <colorspace_fragment>
}`;

// Further off a figure is some 5 to 20 pixels tall: one upright quad that faces the class, drawn as the pen would. The places of
// the head, the shoulders, the hands and the feet are those of its own body in that very moment (build_people.py JOINTS), seen from
// where the class is, so that nobody changes their pose where a light body turns flat. The smaller, the fainter its line.
const FLAT_VERT = /* glsl */`
precision highp float;
precision highp sampler2D;
attribute vec4 iAt;
attribute vec4 iLook;
uniform sampler2D uLooks;
uniform sampler2D uJoints;  // across: JOINTS of one body after the other; down: the frames of every clip
uniform float uFrames;
uniform float uRise;
uniform vec3 uEye;
uniform vec3 uSunDir;
uniform vec2 uResolution;
varying vec4 vQ;            // the place on the quad in metres, which way they face as seen from here (0: at the class), how broad that makes them
varying vec4 vHead;         // the middle of the head, the neck
varying vec4 vHips;         // the hips, the knot of cloth on the shoulder
varying vec4 vShould;       // the shoulders, one and the other
varying vec4 vElbow;
varying vec4 vHand;
varying vec4 vFoot;
varying vec4 vSkin;         // w: the metres to the eye, in clip w
varying vec4 vTop;          // w: how hard the pen presses: on one in three hardly half
varying vec4 vGown;         // w: the hem
varying vec4 vOver;         // w: the side in shade
varying vec4 vWicker;       // w: height in pixels
varying vec4 vLegs;         // w: the pattern of the cloth (dress.js PATTERNS)
varying vec4 vTrim;         // w: the hem of the mantle
flat varying int vWorn;     // 1 a mantle, 2 a basket, 4 a sack, 8 under one great cloth without arms, 16 a hood, 32 a veil, 64 and 128 the one hand and the other behind the body, 256 left for right
${STANCE}
flat varying float vThere;
vec3 dye(int part, int look) { vec3 c = texelFetch(uLooks, ivec2(part, look), 0).rgb; return c * c; }
void main() {
  int look = int(iLook.z + 0.5), code = int(iLook.y + 0.5), clip = code & 15, body = (code >> 4) & 7;
  vThere = float(code >> 12);
  float mirror = (code & 128) != 0 ? -1.0 : 1.0;
  vec2 w8 = texelFetch(uLooks, ivec2(8, look), 0).rg * 255.0 + 0.5;
  int worn = int(w8.x) + 256 * int(w8.y);
  vec3 to = uEye - iAt.xyz; float far = length(to);
  // which way they turn to the eye. Under the eye that has no meaning, and they swung round as the view tilted: so from above they all turn to the foot of
  // the picture, by so much that nobody in it (a third of the eye's height behind it at the most) comes to stand where it flips
  mat4 seen = projectionMatrix * modelViewMatrix;
  vec2 here = normalize(to.xz - normalize(vec2(seen[0][1], seen[2][1]) + vec2(1e-9)) * 0.7 * max(to.y, 0.0) + vec2(1e-5)), side = vec2(here.y, -here.x);
  float c = cos(iAt.w), s = sin(iAt.w), broad = 1.0 + iLook.z - float(look);
  vec2 across = vec2(c, -s), ahead = vec2(s, c);
  // their own left and ahead, on the picture and towards the eye
  vec2 toX = vec2(dot(across, side), dot(ahead, side)) * broad, toD = vec2(dot(across, here), dot(ahead, here));
  float f = mod(iLook.x, uFrames), f0 = floor(f), t = f - f0;
  int r0 = clip * int(uFrames + 0.5) + int(f0), r1 = clip * int(uFrames + 0.5) + int(mod(f0 + 1.0, uFrames));
  vec2 at[JOINTS]; float deep[JOINTS];
  for (int k = 0; k < JOINTS; k++) {
    vec3 j = mix(texelFetch(uJoints, ivec2(body * JOINTS + k, r0), 0).xyz, texelFetch(uJoints, ivec2(body * JOINTS + k, r1), 0).xyz, t);
    j.x *= mirror;
    j = stance(code, j);
    at[k] = vec2(dot(j.xz, toX), j.y); deep[k] = dot(j.xz, toD);
  }
  vHead = vec4(at[0], at[1]); vHips = vec4(at[2], mix(at[3], at[1], 0.35)); vShould = vec4(at[3], at[4]); vElbow = vec4(at[5], at[6]); vHand = vec4(at[7], at[8]); vFoot = vec4(at[9], at[10]);
  bool basket = (worn & 1024) != 0, wrap = body == 3;
  vWorn = ((worn & 512) != 0 ? 1 : 0) + (basket ? 2 : 0) + ((worn & 32768) != 0 ? 4 : 0) + (wrap ? 8 : 0) + ((worn & 128) != 0 ? 16 : 0) + ((worn & 256) != 0 ? 32 : 0)
    + (deep[7] - deep[2] < -0.02 ? 64 : 0) + (deep[8] - deep[2] < -0.02 ? 128 : 0) + (mirror < 0.0 ? 256 : 0);
  vLegs = vec4(dye(5, look), wrap ? 0.0 : floor(texelFetch(uLooks, ivec2(8, look), 0).b * 255.0 + 0.5));
  vTrim = vec4(dye(9, look), body == 0 ? 0.45 : 0.28);
  // the quad is as large as the pose asks for
  vec4 xs = vec4(vHead.x, vHips.x, vHand.x, vHand.z), fs = vec4(vFoot.xz, vElbow.xz);
  vec2 lo = min(min(xs.xy, xs.zw), min(fs.xy, fs.zw)), hi = max(max(xs.xy, xs.zw), max(fs.xy, fs.zw));
  float left = min(lo.x, lo.y) - 0.3, right = max(hi.x, hi.y) + 0.3, top = max(vHead.y + (basket ? 0.44 : 0.22), max(vHand.y, vHand.w) + 0.08);
  vQ = vec4(mix(left, right, position.x * 0.5 + 0.5), position.y * top, atan(dot(ahead, side), dot(ahead, here)), mix(0.72, 1.0, abs(dot(across, side))) * broad);
  // from steep above a flat figure is a sliver, or only its shadow: it leans back from the eye, by up to 40 degrees of those past 50
  float lean = clamp(asin(clamp(to.y / far, 0.0, 1.0)) - 0.87, 0.0, 0.7);
  vec3 tall = vec3(-here.x * sin(lean), cos(lean), -here.y * sin(lean)) * uRise;
  vec3 p = iAt.xyz + (vec3(side.x, 0.0, side.y) * vQ.x + tall * vQ.y) * iLook.w;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  vec4 near = projectionMatrix * modelViewMatrix * vec4(p + to / far * clamp(0.35 + 0.0085 * far + 2.0 * OVER_M * floor(iLook.x / uFrames) - (p.y - iAt.y), 0.15, 0.5 * far), 1.0);
  vec4 a = projectionMatrix * modelViewMatrix * vec4(iAt.xyz, 1.0), b = projectionMatrix * modelViewMatrix * vec4(iAt.xyz + tall * 1.8 * iLook.w, 1.0);
  vSkin = vec4(dye(0, look), gl_Position.w);
  gl_Position.z = near.z / near.w * gl_Position.w;
  vTop = vec4((worn & 496) != 0 ? dye(4, look) : dye(1, look), smoothstep(0.25, 0.55, fract(float(look) * 0.7548 + float(clip) * 0.569)));   // turban, cap, hood or veil, else the hair
  vOver = vec4(dye(3, look), dot(side, uSunDir.xz) > 0.0 ? -1.0 : 1.0);
  vGown = vec4(dye(2, look), body == 0 ? 0.42 : 0.08);
  if (wrap) vTop.rgb = dye(4, look);
  vWicker = vec4(dye(7, look), length((b.xy / b.w - a.xy / a.w) * uResolution) * 0.5);
}`;
const FLAT_FRAG = /* glsl */`
precision highp float;
uniform vec3 uHazeCol;
uniform vec2 uHaze;
uniform vec2 uFlat;
uniform float uMPerW;
uniform vec3 uPen;
varying vec4 vQ;
varying vec4 vHead;
varying vec4 vHips;
varying vec4 vShould;
varying vec4 vElbow;
varying vec4 vHand;
varying vec4 vFoot;
varying vec4 vSkin;
varying vec4 vTop;
varying vec4 vGown;
varying vec4 vOver;
varying vec4 vWicker;
varying vec4 vLegs;
varying vec4 vTrim;
flat varying int vWorn;
float limb(vec2 p, vec2 a, vec2 b, float r) { vec2 q = p - a, l = b - a; return length(q - l * clamp(dot(q, l) / max(dot(l, l), 1e-5), 0.0, 1.0)) - r; }
${MINE}
void main() {
  if (notMine()) discard;
  vec2 q = vQ.xy, hips = vHips.xy, up = vHead.zw - hips;
  bool wrap = (vWorn & 8) != 0;
  float hem = vGown.w, ahead = cos(vQ.z), slim = vQ.w, long_ = max(length(up), 0.1);
  // how far outside each shape, in metres
  float head = length((q - vHead.xy) * vec2(1.25, 1.0)) - 0.13;
  // the trunk, from the hips to the neck whichever way they lean, and from the hips down the cloth, out over both feet
  vec2 along = up / long_, o = q - hips;
  float t = dot(o, along) / long_, wide = (wrap ? mix(0.18, 0.15, t) : mix(0.135, 0.18, smoothstep(0.15, 0.75, t))) * slim * sqrt(clamp((1.06 - t) / (wrap ? 0.45 : 0.24), 0.0, 1.0));
  float trunk = max(abs(o.x * along.y - o.y * along.x) - wide, max(-t, t - 1.06) * long_);
  float k = clamp((hips.y + 0.08 - q.y) / max(hips.y + 0.08 - hem, 0.1), 0.0, 1.0), step_ = abs(vFoot.x - vFoot.z) * 0.5;
  float skirt = max(abs(q.x - mix(hips.x, mix(hips.x, 0.5 * (vFoot.x + vFoot.z), 0.6), k)) - mix((wrap ? 0.18 : 0.15) * slim, max((wrap ? 0.24 : hem < 0.3 ? 0.21 : 0.2) * slim, (hem < 0.3 ? 0.75 : 0.45) * step_ + 0.1), k), max(hem - q.y, q.y - hips.y - 0.08));
  float gown = min(trunk, skirt);
  vec2 hipL = vec2(mix(hips.x, vFoot.x, 0.35), hem + 0.1), hipR = vec2(mix(hips.x, vFoot.z, 0.35), hem + 0.1);
  float legs = min(limb(q, hipL, vec2(vFoot.x, max(vFoot.y - 0.03, 0.05)), 0.055), limb(q, hipR, vec2(vFoot.z, max(vFoot.w - 0.03, 0.05)), 0.055));
  float thick = wrap ? 0.08 : 0.058;                                  // the great cloth lies over both arms
  float one = min(limb(q, vShould.xy, vElbow.xy, thick), limb(q, vElbow.xy, vHand.xy, 0.8 * thick)), two = min(limb(q, vShould.zw, vElbow.zw, thick), limb(q, vElbow.zw, vHand.zw, 0.8 * thick));
  float palm = length(q - vHand.xy) - 0.055, palm2 = length(q - vHand.zw) - 0.055;
  // an arm on the far side of the body is behind it
  bool on = gown <= 0.0;
  if ((vWorn & 64) != 0 && on) one = palm = 1.0;
  if ((vWorn & 128) != 0 && on) two = palm2 = 1.0;
  float arms = min(one, two), hands = min(palm, palm2);
  // a mantle hangs from the shoulders behind all that: at the front it shows beside the gown, from the back it covers the arms
  float cape = (vWorn & 1) != 0 ? max(abs(q.x - mix(hips.x, vHead.z, clamp(t, 0.0, 1.0)) + 0.07 * sin(vQ.z)) - mix(0.25, 0.2, clamp(t, 0.0, 1.0)) * slim * sqrt(clamp((1.08 - t) / 0.2, 0.0, 1.0)), max(vTrim.w - q.y, (t - 1.08) * long_)) : 1.0;
  if (cape < 0.0 && ahead < -0.3) { if (arms < 0.0 && q.y > vTrim.w) arms = hands = 1.0; }
  // what they carry: a wide basket on the head with a bundle in it, a sack over the shoulder
  float y = q.y - vHead.y - 0.13;
  float basket = (vWorn & 2) != 0 ? max(abs(q.x - vHead.x) - mix(0.1, 0.17, smoothstep(0.0, 0.14, y)), max(-y, y - 0.15)) : 1.0;
  float bundle = (vWorn & 2) != 0 ? max(length((q - vHead.xy - vec2(0.0, 0.27)) * vec2(0.9, 1.0)) - 0.14, -y) : 1.0;
  float sack = (vWorn & 4) != 0 ? length((q - vHips.zw + vec2(0.0, 0.09)) * vec2(1.25, 0.72)) - 0.17 : 1.0;
  if (sack < 0.0 && ahead > 0.2 && (on || head <= 0.0)) sack = 1.0;   // from the front one sees it only past the shoulder
  float px = 1.8 / max(vWicker.w, 1.0);                                  // a pixel, in metres
  float d = min(min(head, min(min(gown, cape), min(legs, min(arms, hands)))), min(sack, min(basket, bundle)));
  // who sits, sits on a block of wood
  bool block = d > 0.0 && hips.y < 0.7;
  if (block) d = max(abs(q.x - hips.x) - 0.18, max(-q.y, q.y - hips.y + 0.1));
  if (d > 0.0) discard;
  // round the body: how far from its front this spot is. The mantle hangs down the back and over the shoulders, the face is before the hair
  float round_ = asin(clamp(o.x / max(t > 0.0 ? wide : 0.2, 0.05), -1.0, 1.0)) - vQ.z, from = cos(round_);
  bool over = (vWorn & 1) != 0 && from < 0.62 && q.y > vTrim.w, clothed = arms <= 0.0 || on;
  // the cloth's own pattern: a border above the hem, two stripes from the shoulders down, stripes round. Not on who is small: there it is a smear
  // the great cloth falls open aslant, from the hand to the hem, over the gown
  float open_ = (vWorn & 256) != 0 ? -round_ : round_;
  float sleeve = wrap && !on ? min(limb(q, vElbow.xy, vHand.xy, 0.8 * thick), limb(q, vElbow.zw, vHand.zw, 0.8 * thick)) : 1.0;      // what reaches out of it is in the gown's sleeve
  vec3 cloth = wrap && sleeve > 0.0 && (arms <= 0.0 || q.y > 0.16 && (k <= 0.0 || open_ < mix(0.35, -0.66, k) || open_ > mix(0.35, 0.87, k))) ? vOver.rgb : vGown.rgb;
  float beside = abs(sin(round_)) * (t > 0.0 ? wide : 0.2);
  if (vWicker.w > 34.0 && arms > 0.0 && (vLegs.w > 0.5 && vLegs.w < 1.5 && q.y < hem + 0.11 || vLegs.w > 1.5 && vLegs.w < 2.5 && beside > 0.07 && beside < 0.115) || vLegs.w > 2.5 && vLegs.w < 3.5 && fract(q.y * 6.5) > 0.62) cloth = vTrim.rgb;
  // a hood lies round the neck, a veil down over the shoulders
  bool draped = (vWorn & 56) != 0 && clothed && t > (wrap ? 0.72 : (vWorn & 16) != 0 ? 0.8 : ahead > 0.3 && abs(o.x) < 0.09 ? 2.0 : 0.55);
  float face = cos(asin(clamp((q.x - vHead.x) / 0.115, -1.0, 1.0)) - vQ.z);
  vec3 col = basket <= 0.0 ? vWicker.rgb : bundle <= 0.0 || sack <= 0.0 ? vOver.rgb : hands <= 0.0 ? vSkin.rgb : draped ? vTop.rgb : arms <= 0.0 ? cloth
    : head <= 0.0 ? (q.y < vHead.y + 0.045 && face > 0.3 ? vSkin.rgb : vTop.rgb) : on ? (over ? vOver.rgb : cloth) : cape <= 0.0 ? vOver.rgb : q.y < 0.1 ? vWicker.rgb : vLegs.rgb;
  if (block) col = vWicker.rgb * 0.7;
  // the arm before the body, by its own line, where it is large enough to see
  if (arms <= 0.0 && on) col = mix(col, col * 0.62, smoothstep(-0.9 * px, -0.2 * px, arms) * smoothstep(24.0, 44.0, vWicker.w));
  col = mix(col, col * vec3(0.66, 0.6, 0.62), 0.8 * step(0.05, (q.x - mix(hips.x, vHead.x, clamp(t, 0.0, 1.0))) * vOver.w));
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(lum), col, uFlat.y);
  col += (1.0 - col) * uFlat.x * 0.45 * smoothstep(0.04, 0.35, lum) * (0.35 + 0.65 * smoothstep(0.35, 0.7, lum));
  col = mix(col, uPen, smoothstep(-1.1 * px, -0.5 * px, d) * (mix(0.1, 0.34, smoothstep(12.0, 40.0, vWicker.w)) + 0.3 * smoothstep(40.0, 72.0, vWicker.w)) * mix(0.55, 1.0, vTop.w));
  col = mix(col, uHazeCol, 0.16 + 0.16 * smoothstep(100.0, 240.0, uMPerW > 0.0 ? vSkin.w * uMPerW : 0.0));
  float haze = uMPerW > 0.0 ? smoothstep(uHaze.x, uHaze.y, vSkin.w * uMPerW) : 0.0;
  gl_FragColor = vec4(mix(col, uHazeCol, haze * 0.85), 1.0);
  #include <colorspace_fragment>
}`;

const SHADOW_VERT = /* glsl */`
attribute vec4 iAt;
attribute vec4 iLook;
uniform vec3 uSunDir;
uniform vec3 uEye;
uniform float uRise;
varying vec2 vQ;
varying float vDark;       // iLook.z: how much of whoever casts it is there
void main() {
  vDark = iLook.z;
  vec2 away = normalize(-uSunDir.xz + vec2(1e-5));
  float len = clamp(length(uSunDir.xz) / max(uSunDir.y, 0.2), 0.3, 1.8) * iLook.w * 1.6 * uRise;
  vec2 side = vec2(-away.y, away.x);
  vQ = position.xy;
  vec2 p = away * (position.y * 0.5 + 0.5) * (len + 0.2) - away * iLook.x * 0.45 + side * position.x * iLook.x;
  vec3 on = vec3(iAt.x + p.x, iAt.y + 0.05, iAt.z + p.y), to = uEye - on; float far = length(to);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(on, 1.0);
  // a hair before the drawn streets and behind the feet (the pull of the figures above)
  vec4 near = projectionMatrix * modelViewMatrix * vec4(on + to / far * min(0.3 + 0.0083 * far + 2.0 * iLook.y, 0.5 * far), 1.0);
  gl_Position.z = near.z / near.w * gl_Position.w;
}`;
const SHADOW_FRAG = /* glsl */`
uniform vec3 uTint;
varying vec2 vQ;
varying float vDark;
void main() {
  float w = mix(0.75, 0.9, smoothstep(-1.0, 0.2, vQ.y)) * (1.0 - smoothstep(0.55, 1.0, vQ.y) * 0.45);   // the feet, the body, the head
  float a = 1.0 - smoothstep(w - 0.16, w, abs(vQ.x));
  a *= 1.0 - smoothstep(0.86, 1.0, abs(vQ.y));
  a *= vDark;
  if (a < 0.02) discard;
  gl_FragColor = vec4(uTint, a * mix(0.8, 0.4, smoothstep(-0.95, -0.5, vQ.y)));   // darkest under the feet: they stand on it
  #include <colorspace_fragment>
}`;

const seeded = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** The kinds of animals and things, by the number walks.json gives them (walks.py KINDS). */
export const KINDS = ['stall', 'cart', 'horse', 'mule', 'camel'];

/** What somebody may do instead of what walks.py has them do (LISTEN, TELL, HAGGLE, CALL, WAIT), by build_people.py STANDS. */
const INSTEAD = [[0, 0, 4, 9, 6], [1, 1, 8, 7], [2, 2, 8, 1], [3, 7, 8, 6], [4, 4, 9, 0, 6]], ALONE = [4, 0, 6], SEATED = 10;

/** Everyone in a town, and the animals, carts and stalls among them: who they are and which way they go. Local metres; no graphics. `looks`: the people's, then beastLooks. */
export function peopleOf(...given) {
  const steps = peopleSteps(...given);
  let step; do step = steps.next(); while (!step.done);
  return step.value;
}
/** The same in pieces of a millisecond or two: in one go a thousand people took 20 ms out of the flight to their town. */
export function* peopleSteps(walks, looks, rnd, groundAt = () => 0, footOf = () => 0, walkClips = 1, clips = 0) {
  const dressed = looks.filter((l) => !l.kind).length;
  // a round over a bridge brings the deck's height with it, above the ground its landmark stands on (footOf)
  const rounds = [...walks.walks, ...(walks.decks ?? [])].map(({ n, v, p, f, b, on, h, carry }) => {
    const pts = [];
    for (let i = 0; i < p.length; i += 2) pts.push([p[i] / 10, p[i + 1] / 10]);
    const far = [0];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; far.push(far[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    return { b: b ?? [], deck: !!h, pts, far, length: far[pts.length], y: h ? h.map((c) => footOf(on) + c / 100) : pts.map(([x, z]) => groundAt(x, z)), n, v, f, carry };
  });
  const people = [];
  // who is like whom: the same body in nearly the same cloth is a twin, whatever else they wear, and a second basket on the head beside a first
  const rgb = looks.map((l) => l.colours.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255)));
  const near = (a, b, k) => Math.max(0, 1 - 4 * Math.hypot(...rgb[a][k].map((v, j) => v - rgb[b][k][j])));
  const COVER = { wrap: [[3, 1], [4, 0.4]] }, PLAIN = [[2, 1], [4, 0.3], [5, 0.15]];
  const like = new Map();
  const alike = (a, b) => {
    const key = a < b ? a * 4096 + b : b * 4096 + a;
    let n = like.get(key);
    if (n === undefined) {
      const A = looks[a], B = looks[b], same = A.body === B.body;
      n = (a === b ? 3 : 0) + (A.basket && B.basket ? 2 : 0) + (same ? 1 : 0.5) * (COVER[A.body] ?? PLAIN).reduce((s, [k, w]) => s + w * near(a, b, k), 0) + (same && A.worn === B.worn ? 0.3 : 0) - (A.pattern !== B.pattern ? 0.2 : 0);
      like.set(key, n);
    }
    return n;
  };
  const last = [], used = new Uint16Array(looks.length), about = new Map();      // the looks of the five before, how often each is worn, who stands in which square of 12 m
  const TRIES = 10;
  /** A person's own: of ten looks the one least like the people round about, and least worn so far; how tall, how broad; now and then a child. `carries`: one with a basket. */
  const own = (x, z, child = 0, carries = false) => {
    const small = rnd() < child, i = Math.floor(x / 12), j = Math.floor(z / 12), beside = [];
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const l of about.get(`${a},${b}`) ?? []) beside.push(l);
    let look = -1, best = Infinity;
    for (let k = 0, n = 0; n < TRIES && k < 8 * TRIES; k++) {
      const l = Math.floor(rnd() * dressed);
      if (l === last.at(-1) || (small && looks[l].grown) || (carries && !looks[l].basket)) continue;
      n++;
      const s = last.reduce((t, o) => t + alike(o, l), 0) + beside.reduce((t, o) => t + alike(o, l), 0) + 0.7 * used[l];
      if (s < best) { best = s; look = l; }
    }
    if (look < 0) look = Math.max(0, looks.findIndex((l, k) => (!carries || l.basket) && !(small && l.grown) && !l.kind && k !== last.at(-1)));
    last.push(look); if (last.length > 5) last.shift();
    used[look]++;
    const square = `${i},${j}`;
    if (about.has(square)) about.get(square).push(look); else about.set(square, [look]);
    return { look, size: small ? 0.6 + 0.2 * rnd() : 0.88 + 0.12 * (rnd() + rnd()), broad: small ? 0 : 0.36 * (rnd() - 0.42), phase: rnd(), pace: 0.8 + 0.45 * rnd() };
  };
  // `f`: metres along the round and aside of each, people who go together lie close (walks.py bunches)
  const PIECE = 60;
  for (const r of rounds) for (let i = 0; i < r.n; i++) { if (people.length % PIECE === 0) yield; people.push({ round: r, from: r.f ? r.f[i * 2] / 10 : ((i + 0.25 + 0.5 * rnd()) / r.n) * r.length, aside: r.f ? r.f[i * 2 + 1] / 10 : 0, ...own(...r.pts[0], i && !r.carry ? 0.12 : 0, !!r.carry), clip: Math.floor(rnd() * walkClips) }); }
  const s = walks.stands, who = new Map();
  for (let i = 0; i < (walks.who?.length ?? 0); i += 2) who.set(walks.who[i], walks.who[i + 1]);      // walks.py: 1 a child, 2 one who carries
  for (let i = 0; i < s.length; i += 3) { if (people.length % PIECE === 0) yield; people.push({ x: s[i] / 10, z: s[i + 1] / 10, y: groundAt(s[i] / 10, s[i + 1] / 10), way: (s[i + 2] * Math.PI) / 180, ...own(s[i] / 10, s[i + 1] / 10, who.get(i / 3) === 1 ? 1 : walks.acts?.[i / 3] === 0 ? 0.12 : 0, who.get(i / 3) === 2), clip: walkClips + (walks.acts?.[i / 3] ?? 0) }); }
  // the ships' crews (walks.py aboard), on the deck of a ship that lies as high as ships.js lays it: by the highest of bow, middle and stern
  for (const { s: [sx, sz, b, r], m } of walks.aboard ?? []) {
    const water = Math.max(...[-r, 0, r].map((d) => groundAt((sx + Math.sin((b * Math.PI) / 180) * d) / 10, (sz - Math.cos((b * Math.PI) / 180) * d) / 10)));
    for (let i = 0; i < m.length; i += 5) { if (people.length % PIECE === 0) yield; const x = m[i] / 10, z = m[i + 1] / 10; people.push({ x, z, y: water + m[i + 2] / 100, way: (m[i + 3] * Math.PI) / 180, ...own(x, z), clip: walkClips + m[i + 4], aboard: true }); }
  }
  yield;
  // under one great cloth nobody is seen to stoop: it became a low white stump. She waits instead
  for (const p of people) if (!p.round && p.clip === walkClips + 5 && looks[p.look].body === 'wrap') p.clip = walkClips + 4;
  // those beside each other are never at the same moment of the same pose: a golden step on from one to the next, every other one left for right
  people.forEach((p, i) => { p.phase = (i * 0.381966 + 0.15 * p.phase) % 1; p.mirror = i % 2 === 1; });
  // and each turns a little their own way at the waist, those who stand; now and then one points, shades the eyes, holds something out or is busy with the hands
  // `company`: somebody to talk to, or a stall or an animal to be busy with
  const company = people.filter((p) => !p.round);
  for (let i = 0; i < (walks.things?.length ?? 0); i += 4) company.push({ x: walks.things[i + 1] / 10, z: walks.things[i + 2] / 10 });
  people.forEach((p, i) => {
    // who goes looks aside a little, two who go together at each other: with the shoulders square to the road they were tin soldiers
    if (p.round) { p.turn = 8 + (p.aside > 0 || (!p.aside && i % 2) ? -1 : 1) * (2 + Math.floor(((i * 0.7548776662) % 1) * 4)); return; }
    if (p.clip >= walkClips + SEATED) { p.turn = 8; return; }      // who sits or leans does what walks.py says, with a straight back
    p.turn = Math.floor(((i * 0.7548776662) % 1) * 16);
    // who stands alone looks up and about, but for a seller who calls: telling nobody, bent over busy hands or over nothing at all there was nobody to see
    const alone = !company.some((o) => o !== p && Math.abs(o.x - p.x) < 2 && Math.abs(o.z - p.z) < 2);
    const other = alone && p.clip !== walkClips + 3 ? ALONE : INSTEAD[p.clip - walkClips], k = (i * 0.5698402910) % 1;
    if (other && clips > walkClips + 6) p.clip = walkClips + other[Math.floor(k * other.length)];
    // an arm up before a hood or a veil leaves no face at all: they wait, or hold something out
    if (looks[p.look].covered && clips > walkClips + 6) p.clip = { [walkClips + 6]: walkClips + 4, [walkClips + 3]: walkClips + 8 }[p.clip] ?? p.clip;
  });
  people.forEach((p, i) => { p.rare = (i * 0.6180339887) % 1; });   // spread evenly: who is left out where the crowd is thinned
  // what goes on a round goes with its driver: metres along it, as the people
  const sold = [];
  const thing = (kind, more) => {
    const mine = looks.flatMap((l, i) => (l.kind === KINDS[kind] ? [i] : []));
    let look = mine[Math.floor(rnd() * mine.length)];
    if (kind === 0) {      // of the stalls round about none has the same cloth, nor the same goods in the same colours, if it can be helped
      const by = sold.filter((o) => Math.hypot(o.x - more.x, o.z - more.z) < 16), n = Math.floor(rnd() * mine.length), CLOTH = 4;
      const same = (a, b) => (a === b ? 3 : 0) + (looks[a].colours[CLOTH] === looks[b].colours[CLOTH] ? 2 : 0) + (looks[a].worn === looks[b].worn ? 1 : 0);
      let best = Infinity;
      for (let k = 0; k < mine.length; k++) { const l = mine[(n + k) % mine.length], s = by.reduce((t, o) => t + same(l, o.look) * (Math.hypot(o.x - more.x, o.z - more.z) < 7 ? 3 : 1), 0); if (s < best) { best = s; look = l; } }
      sold.push({ x: more.x, z: more.z, look });
    }
    if (look !== undefined) people.push({ beast: KINDS[kind], look, size: looks[look].size, broad: 0, phase: rnd(), pace: 1, aside: 0, rare: 0, ...more, ...(looks[look].forms && { turn: 4 * looks[look].forms[more.turn >> 2] + (more.turn & 3) }) });
  };
  for (const r of rounds) for (let i = 0; i < r.b.length; i += 2) thing(r.b[i], { round: r, from: r.b[i + 1] / 10, clip: 0 });
  const w = walks.things ?? [];
  // a stall's own shape (BOOTH): of two side by side never the same
  const booth = (i) => ({ turn: 4 * Math.floor(((i * 0.7548776662) % 1) * 4) + Math.floor(((i * 0.6180339887) % 1) * 4), mirror: ((i * 0.5698402910) % 1) < 0.5, broad: 0.3 * ((i * 0.3819660113) % 1) - 0.12, size: 0.92 + 0.16 * ((i * 0.2451223338) % 1) });
  for (let i = 0; i < w.length; i += 4) thing(w[i], { ...(KINDS[w[i]] === 'stall' && booth(i / 4)), x: w[i + 1] / 10, z: w[i + 2] / 10, y: groundAt(w[i + 1] / 10, w[i + 2] / 10), way: (w[i + 3] * Math.PI) / 180, clip: 1 });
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
  if (p.aside) { out[0] += Math.cos(out[3]) * p.aside; out[2] -= Math.sin(out[3]) * p.aside; }
  return out;
}

/**
 * Who is drawn for this eye, the nearest first: those ahead of it, and of those further off only a share (shareAt). Who is
 * left out is each one's own (p.rare), so nobody comes and goes while the view stands still. Who was drawn till now and no longer
 * should be is there too, `gone`, for as long as it takes to fade; who is outside the picture has no part in that (`p.hid`).
 * @param {number[]|null} seen the picture's matrix, local metres to the screen: who stands outside the picture is left out. Without it
 *   the full bodies went to the crowd just under its lower edge, and the first people one saw were flat figures
 * @returns {Array<{p: Object, d: number, gone: boolean}>}
 */
export function inView(people, eye, up, forward, now, seen = null) {
  const EDGE_M = 3, m = seen, wide = m && EDGE_M * Math.hypot(m[0], m[4], m[8]), high = m && EDGE_M * Math.hypot(m[1], m[5], m[9]);   // their shadows, and an awning
  const out = [], at = [0, 0, 0, 0];
  for (const p of people) {
    whereIs(p, now, at);
    const dx = at[0] - eye[0], dz = at[2] - eye[1], flat = Math.hypot(dx, dz), d = Math.hypot(flat, up);
    p.hid = flat > up && dx * forward[0] + dz * forward[1] < 0.5 * flat;
    if (p.hid) continue;
    if (m) {
      const x = at[0], y = at[1] + 0.9, z = at[2], w = m[3] * x + m[7] * y + m[11] * z + m[15];
      if (w <= 0 || Math.abs(m[0] * x + m[4] * y + m[8] * z + m[12]) > w + wide || Math.abs(m[1] * x + m[5] * y + m[9] * z + m[13]) > w + high) { p.hid = true; continue; }
    }
    // whole from the first moment, never small: grown into sight, whoever stood at the edge of it was knee-high for as long as the view stood still
    const stay = p.lod ? STAY : 1, gone = d > (p.beast ? BEAST_M : FAR_M) * stay || (!p.beast && p.rare >= shareAt(d, up) * stay);
    if (!gone || p.lod || p.was) out.push({ p, d, gone });
    else p.away = false;      // in the picture and too far to be drawn: coming nearer they blend in, only from outside it they are there at once
  }
  // who has a body already keeps it a little longer than another gets one
  const rank = (o) => o.d * (o.p.lod === 3 ? 1 / STAY / STAY : o.p.lod === 2 ? 1 / STAY : 1);
  return out.sort((a, b) => rank(a) - rank(b));
}

/**
 * From what somebody is drawn as (p.lod: 0 not, 1 flat, 2 a light body, 3 the full one) to what they should be: over FADE_S, and once
 * begun to its end. `at once`: who was outside the picture, or where nothing moves. Returns how much of the new is there, 0..1.
 */
export function goOver(p, want, now, atOnce = false) {
  if (atOnce) { p.lod = p.was = want; p.since = -Infinity; return 1; }
  p.lod ??= 0; p.was ??= 0; p.since ??= -Infinity;
  let f = (now - p.since) / FADE_S;
  if (f >= 1 || f < 0) { p.was = p.lod; f = 1; if (want !== p.lod) { p.lod = want; p.since = now; f = 0; } }
  return f;
}

/**
 * Put a town's people in its streets.
 * @param {THREE.Group} group the town (buildStreetScene)
 * @param {string} city
 * @param {(lng: number, lat: number) => number|null} levelAt metres of elevation
 * @param {object|null} given its walks, where they are not the town's own file
 * @returns {Promise<{update(o: {eye: number[], up: number, forward: number[], now: number, show: boolean, dpr: number}): number, holder: THREE.Group}|null>} up: how high the eye stands
 */
export async function addPeople(group, city, levelAt = () => 0, given = null) {
  const walks = given ?? await fetch(`/map-cities/${city}/walks.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!walks) return null;
  const { index, bodies, joints, place, normal, near, light } = await (stuff ??= loadBodies().catch((e) => { stuff = null; throw e; }));
  const { uniforms, baseElevation, origin } = group.userData;
  const kx = 111320 * Math.cos((origin[1] * Math.PI) / 180), ky = 110574;
  const rnd = seeded([...city].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) | 0);
  const looks = looksOf(city, rnd, LOOKS, index.parts, index.slots);
  if (!looks.length) return null;
  looks.push(...beastLooks(city, rnd, index.parts, index.slots));
  // (between two frames, not at the end of whichever one the bodies came in)
  const breath = () => new Promise((r) => setTimeout(r, 0));
  await breath();
  const feet = new Map(group.userData.grounds().lots.map((l) => [l.id, l.y]));
  const groundAt = (x, z) => Math.max(0, levelAt(origin[0] + x / kx, origin[1] - z / ky) ?? baseElevation) - baseElevation;
  const steps = peopleSteps(walks, looks, rnd, groundAt, (k) => feet.get(`P${k + 1}`) ?? 0, index.walks, index.clips);
  let step; do { step = steps.next(); await breath(); } while (!step.done);
  const people = step.value;

  const dyes = new Uint8Array(10 * looks.length * 4), c = new THREE.Color();
  looks.forEach((l, i) => {
    [...l.colours, null, l.trim].forEach((hex, k) => { if (!hex) return; c.set(hex); dyes.set([Math.sqrt(c.r) * 255, Math.sqrt(c.g) * 255, Math.sqrt(c.b) * 255, 255], (i * 10 + k) * 4); });
    dyes.set([l.worn & 255, l.worn >> 8, l.pattern, 255], (i * 10 + 8) * 4);
  });
  const dyeTex = new THREE.DataTexture(dyes, 10, looks.length, THREE.RGBAFormat, THREE.UnsignedByteType);
  dyeTex.needsUpdate = true;

  const holder = new THREE.Group();
  holder.name = 'people';
  const penPx = { near: { value: 1 }, light: { value: 1 } }, pen = { value: new THREE.Color(INK) };
  const worn = { uLooks: { value: dyeTex }, uFrames: { value: index.frames }, uPen: pen, uEdge: { value: LIGHT_M } };
  /** So many instances of one geometry: where they stand, how they look. */
  const crowd = (most, geometry, material, order) => {
    const at = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(THREE.DynamicDrawUsage), look = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('iAt', at); geometry.setAttribute('iLook', look); geometry.instanceCount = 0;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = order;
    holder.add(mesh);
    return { at, look, most, n: 0, mesh };
  };
  const solid = (name) => {
    const { list, runs, longest } = { near, light }[name], g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Uint8Array(longest * 2 * 4), 4));   // three counts the corners by it; four bytes each, as Metal takes them
    return crowd(MOST[name], g, new THREE.ShaderMaterial({ uniforms: { ...uniforms, ...worn, uPlace: { value: place }, uNormal: { value: normal }, uList: { value: list }, uRuns: { value: runs }, uLongest: { value: longest }, uPenPx: penPx[name], uLimb: { value: name === 'near' ? 0.045 : 0.01 } }, defines: { KINDS: runs.length, OVER_M, STALL: bodies.stall?.n ?? -1, HORSE: bodies.horse?.n ?? -1, CRATES: index.slots.indexOf('load') }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }), 1);
  };
  const quad = (pts) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  const sets = { near: solid('near'), light: solid('light'),
    flat: crowd(MOST.flat, quad([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), new THREE.ShaderMaterial({ uniforms: { ...uniforms, ...worn, uJoints: { value: joints } }, defines: { OVER_M, JOINTS: index.joints.length }, vertexShader: FLAT_VERT, fragmentShader: FLAT_FRAG, side: THREE.DoubleSide }), 1),
    // their shadows on the paving, one quad each, over the drawn streets (street-mesh.js, 0.5)
    shade: crowd(MOST.near + MOST.light + MOST.flat, quad([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), new THREE.ShaderMaterial({ uniforms: { uSunDir: uniforms.uSunDir, uEye: uniforms.uEye, uRise: uniforms.uRise, uTint: { value: new THREE.Color(SHADOW_TINT) } }, vertexShader: SHADOW_VERT, fragmentShader: SHADOW_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 0.75) };
  group.add(holder);

  const p4 = [0, 0, 0, 0], stepUp = group.userData.stepUp ?? (() => 0);
  const put = (set, p, a, b, c, d) => { const o = set.n++ * 4, l = set.look.array; set.at.array.set(p, o); l[o] = a; l[o + 1] = b; l[o + 2] = c; l[o + 3] = d; };
  // in a hollow the paving is drawn nearer the eye than it lies, and hid them to the waist: they come as much nearer (in steps of OVER_M, a square of 4 m
  // at a time, by the most of nine spots in it: by its middle alone the paving beside a quay still lay over their feet and half their shadow)
  let before = null, drawn = 0;
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overs = new Map();
  const overAt = (x, z) => {
    const i = Math.round(x / 4), j = Math.round(z / 4), k = (i + 32768) * 65536 + j + 32768;
    let o = overs.get(k);
    if (o === undefined) { let h = 0; for (let n = 0; n < 9; n++) h = Math.max(h, hollow(groundAt, i * 4 + (n % 3) * 2 - 2, j * 4 + Math.floor(n / 3) * 2 - 2)); overs.set(k, o = h ? Math.ceil((h + 0.1) / OVER_M) : 0); }
    return o;
  };
  /** Everyone's place at `now` (seconds), for this eye. Returns how many are drawn. */
  const update = ({ eye, up = 0, forward, seen = null, now, show = true, dpr = 1 }) => {
    for (const s of Object.values(sets)) s.n = 0;
    penPx.near.value = 0.95 * dpr; penPx.light.value = 0.75 * dpr;
    // where the clock stands still (someone who asked for less movement) nothing fades: it would stay half there
    let near = 0, light = 0, beasts = 0, edge = 0;
    const twice = [];
    const list = show || drawn ? inView(people, eye, up, forward, now, seen) : [];
    for (const p of people) if (p.hid) { p.lod = p.was = 0; p.away = true; }
    for (const { p, d, gone } of list) {
      // what they should be: the nearest in full, the next in a light body, the rest flat
      let want = 0;
      if (show && !gone) {
        if (d < NEAR_M * (p.lod === 3 ? STAY : 1) && near < MOST.near - SPARE.near) { want = 3; near++; }
        else if (p.beast) { if (beasts < MOST.beasts - SPARE.beasts) { want = 2; beasts++; } }
        else if (d < LIGHT_M * (p.lod === 2 ? STAY : 1) && light < MOST.light - MOST.beasts - SPARE.light + SPARE.beasts) { want = 2; light++; edge = d; }
        else want = 1;
      }
      const f = goOver(p, want, now, calm || p.away);
      p.away = false;
      if (!p.lod && (f >= 1 || !p.was)) continue;
      whereIs(p, now, p4);
      p4[1] += stepUp(p4[0], p4[2]);   // onto the drawn street, or up on its raised walk
      const body = bodies[looks[p.look].body];
      const round = p.round ? (now * p.round.v) / (body.round_m[p.clip] * p.size) : (now * p.pace) / body.round_s[p.clip];
      const over = p.round?.deck ? 0 : overAt(p4[0], p4[2]);
      const step = ((round + p.phase) % 1 + over) * index.frames, code = p.clip + 16 * body.n + (p.mirror ? 128 : 0) + 256 * (p.turn ?? 8);
      const part = f < 1 ? 1 + Math.floor(f * 126) : 0;      // 1..126 of 127, see MINE
      const draw = (lod, how) => {
        const set = lod === 3 && sets.near.n < MOST.near ? sets.near : lod > 1 && sets.light.n < MOST.light ? sets.light : p.beast ? null : sets.flat;
        if (set && set.n < set.most) put(set, p4, step, code + 4096 * how, p.look + p.broad, p.size);
      };
      if (p.lod) draw(p.lod, part);
      if (part && p.was) twice.push([p.was, [...p4], step, code + 4096 * (part + 128), p.look + p.broad, p.size, p.beast]);
      const there = part ? (p.lod ? (p.was ? 1 : f) : 1 - f) : 1, dark = there * Math.min(1, (SHADE_M - d) / 40);
      if (dark > 0) put(sets.shade, p4, SHADE[p.beast] ?? 0.27, over * OVER_M, dark, p.beast ? (p.size * body.height_m) / 1.7 : p.size);
    }
    // what they were till now, where there is room left
    for (const [lod, at, step, code, look, size, beast] of twice) {
      const set = lod === 3 ? sets.near : lod === 2 ? sets.light : beast ? null : sets.flat;
      if (set && set.n < set.most) put(set, at, step, code, look, size);
    }
    // where the light bodies end: at LIGHT_M, or nearer in a crowd that has used them up. Not from one moment to the next: everybody's line changes with it
    const ends = light >= MOST.light - MOST.beasts - SPARE.light + SPARE.beasts ? Math.max(40, edge) : LIGHT_M;
    worn.uEdge.value += (ends - worn.uEdge.value) * (calm || before === null ? 1 : Math.min(1, Math.max(0, now - before) / FADE_S));
    before = now;
    for (const s of Object.values(sets)) {
      s.mesh.geometry.instanceCount = s.n; s.mesh.visible = s.n > 0;
      if (s.n) for (const a of [s.at, s.look]) { a.clearUpdateRanges(); a.addUpdateRange(0, s.n * 4); a.needsUpdate = true; }
    }
    return (drawn = sets.near.n + sets.light.n + sets.flat.n);
  };
  return { update, holder, people, credits: index.credits };
}
