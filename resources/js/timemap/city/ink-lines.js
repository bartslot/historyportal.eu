import * as THREE from 'three';
import { INK } from './palette.js';
import { FADE_S } from './lod-fade.js';
import { createCityUniforms } from './wash-material.js';
import { HAND_FRAG_DECL, HAND_FRAG_MAIN, HAND_VERT_DECL, HAND_VERT_MAIN, INK_HAND_UNIFORM } from './ink-hand.js';

// Ink for the generated city: one instanced mesh, one instance per edge, a screen-space-width quad.
// It fades out by distance in metres (uInkFade, with uMPerW turning clip w into metres), so fine lines
// stop before they would shimmer, and never before the houses in front of the eye.
// The vertex shader projects both ends, offsets the quad sideways in pixels (so a line stays thin
// at any zoom), thins it with distance (weight x uPx x clamp(uCenterW / w, 0.35, 1)), nudges it
// towards the camera so it sits on the wall rather than inside it, and passes a fade. The nudge is a
// fraction of the distance (uDepthBias), not a fixed step in depth: a fixed step is metres wide far from
// the camera, and the corners of houses behind a roof then show through it as stray strokes.
// Depth tested, not depth written. Edges behind the near plane are clipped.

const VERT = /* glsl */`
attribute vec3 aStart;
attribute vec3 aEnd;
attribute float aWeight;   // the class's weight, and over it 4 x (1: it runs on from the piece before, 2: into the next)
#ifdef HIDE_NEAR
attribute float aHid;      // index of the house an edge belongs to
attribute float aSince;    // 0: there for good; t: it comes since then, -t: it goes (seconds, lod-fade.js clock): a near house drawn again with more in it
uniform float uNow;
uniform sampler2D uNearFlags;
uniform sampler2D uGroundY;
uniform float uRise;
uniform float uNearSide;
#endif
uniform float uShare;     // how much of the mesh is drawn (lod-fade.js)
uniform float uMPerW;
uniform vec2 uInkFade;
uniform vec3 uInkAir;     // the pen goes finer and paler with distance: from, to (metres), how much
uniform float uPx;
uniform float uCenterW;
uniform vec2 uResolution;
uniform float uDepthBias;
varying float vFade;
varying float vW;
varying float vAcross;   // pixels from the line's middle, across it
varying float vHalf;     // half the pen's width, pixels
varying float vT;        // 0..1 along the edge
varying float vLenW;     // the edge's length in metres (the pen's pressure and wobble are laid along it, so they hold still)
varying float vLenPx;    // its length on screen
varying float vSeed;
varying float vWob;      // how far the line may wander, pixels
varying vec3 vJoin;      // a line laid in pieces: where in the world (x, z), and 1
varying vec3 vBreak;     // round 17, the broken outline: where in the world the pen is (on a plane), and how freely it lifts there
varying float vWt;       // the edge class's weight (INK_WEIGHTS): under 1, a secondary stroke the pen may lift off
${HAND_VERT_DECL}
void main() {
  vAcross = 0.0; vHalf = 1.0; vT = 0.0; vLenW = 1.0; vLenPx = 1.0; vSeed = 0.0; vWob = 0.0;
  float joints = floor(aWeight * 0.25 + 0.01), wt = aWeight - 4.0 * joints;
  // round 4: a landmark's lines run round it in many short pieces: with ends cut or pieces dropped far off they read as dashes
  bool landmark = joints > 3.5, whole = landmark;
  joints = mod(joints, 4.0);
#ifdef HIDE_NEAR
  if (uNearSide > 0.5) whole = true;
#else
  whole = true;
#endif
  float mine = abs(uShare);
  vWt = wt; vJoin = vec3(0.0); vBreak = vec3(0.0);
  #ifdef HIDE_NEAR
    float taken = texelFetch(uNearFlags, ivec2(int(aHid + 0.5), 0), 0).r;
    mine *= uNearSide > 0.5 ? taken : 1.0 - taken;      // the pen of the one pales as that of the other firms up
    if (aSince != 0.0) { float k = clamp((uNow - abs(aSince)) / ${FADE_S.toFixed(2)}, 0.0, 1.0); mine *= aSince > 0.0 ? k : 1.0 - k; }
  #endif
  if (mine < 0.003) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vFade = 0.0; vW = 1.0; return; }
  vec3 s0 = aStart, s1 = aEnd;
  #ifdef HIDE_NEAR
    // the house rises from its ground as its wash does (wash-material.js, uRise)
    if (uRise < 0.9999) {
      float g0 = texelFetch(uGroundY, ivec2(int(aHid + 0.5), 0), 0).r;
      s0.y = g0 + (s0.y - g0) * uRise;
      s1.y = g0 + (s1.y - g0) * uRise;
    }
  #endif
  vec4 a = projectionMatrix * modelViewMatrix * vec4(s0, 1.0);
  vec4 b = projectionMatrix * modelViewMatrix * vec4(s1, 1.0);
  float eps = 1e-3;
  if (a.w < eps && b.w < eps) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vFade = 0.0; vW = 1.0; return; }
  // cut where the picture begins (the near plane), not right at the eye: there an end came out a hundred thousand pixels away, and
  // the line that passes one by was not drawn at all (the top of Babylon's street walls; Mac, check 70)
  float da = a.z + a.w, db = b.z + b.w;
  if (da < 0.0 && db < 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vFade = 0.0; vW = 1.0; return; }
  if (da < 0.0) a = mix(a, b, da / (da - db));
  if (db < 0.0) b = mix(b, a, db / (db - da));
  if (a.w < eps || b.w < eps) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vFade = 0.0; vW = 1.0; return; }
  vec2 sa = a.xy / a.w * 0.5 * uResolution;
  vec2 sb = b.xy / b.w * 0.5 * uResolution;
  vec2 dir = sb - sa;
  float len = length(dir);
  dir = len > 1e-4 ? dir / len : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);

  float t = position.x;                      // 0 at start, 1 at end
  vec4 p = mix(a, b, t);
  float w = p.w;
  // a firmer pen in front of the focus, as the target's, and a finer one behind it (step 10: capped at 1.15 in front, it was
  // 1.5 and the near corners swelled to 5-6 px; behind, it thins faster, so far windows stay crisp instead of blots)
  float width = wt * uPx * clamp(pow(uCenterW / w, w > uCenterW ? 0.85 : 0.6), 0.3, 1.15);
  float air = uMPerW > 0.0 ? uInkAir.z * smoothstep(uInkAir.x, uInkAir.y, w * uMPerW) : 0.0;
  width *= 1.0 - 0.4 * air;
  // step 8: a drawn line, not a ruled one: the quad is a little wider than the pen, and the fragment lays the stroke in it
  // with a pressure that swells and thins along the edge, thin ends, a slight wander and, near, a short overshoot at the
  // corners, as a hand draws (all laid along the edge in metres, so a line holds still as the eye moves)
  float nearK = 1.0 - smoothstep(60.0, 220.0, uMPerW > 0.0 ? w * uMPerW : 1e4);
  // 12-21 (Ink Lab pen, InkDrawEngine.js: wobble 0.8-1.4 px): about a pixel of wander at every distance (was near only)
  // Astra round 5: on small buildings far off the wobble serrated the roofs: it now goes with the edge's length on screen
  // (0.2 px on a short one, about 0.9 px on a long one)
  // round 4: how near the front of the picture it is, whatever the town's scale: against the distance of the view's middle
  float frontK = 1.0 - smoothstep(0.55, 1.45, w / max(uCenterW, 1.0));
  if (uMPerW > 0.0) frontK = max(frontK, 1.0 - smoothstep(18.0, 55.0, w * uMPerW));
  float lenFull = joints > 0.5 ? 200.0 : len;   // a piece of a long line is drawn as the long line
  float wob = mix(0.15, 0.7, smoothstep(15.0, 120.0, lenFull)) * mix(0.8, 1.0, nearK) + 0.7 * frontK * smoothstep(60.0, 220.0, lenFull) * step(0.9, wt);
  float halfQ;
  float over = nearK * 1.6;
  vSeed = fract(sin(dot(s0.xz + s1.zx * 0.37 + s0.y, vec2(12.9898, 78.233))) * 43758.5453);
  // look army "ink" (ink-hand.js): weight by meaning, the pen's own ends, lost edges in the light, fewer lines far off
  ${HAND_VERT_MAIN}
  // round 31 (bart: the biggest lines half as thick): up to 0.8 of the pen a stroke stays as it is, above that it
  // gains only a fifth of what it did: a near house's corner (1.8 pens) and eaves (2.8) come to about half, still the firmest lines there
  width = min(width, uPx * 0.8 + 0.2 * (width - uPx * 0.8));
  float reachA = uInkHand.y > 0.0 ? max(0.0, handExtA) + 1.0 : width * 0.5 + over;
  float reachB = uInkHand.y > 0.0 ? max(0.0, handExtB) + 1.0 : width * 0.5 + over;
  halfQ = width * 1.5 * 0.5 + wob + 1.0;   // room for the pen's swell (+50 %)
  vec2 off = nrm * position.y * halfQ + dir * (t > 0.5 ? reachB : -reachA);
  vAcross = position.y * halfQ; vHalf = width * 0.5; vT = t; vLenW = length(s1 - s0); vLenPx = len + reachA + reachB - width; vWob = wob;
  if (joints > 0.5) vJoin = vec3(mix(s0.xz, s1.xz, t), 1.0);
  // the big shapes in the front of the picture: their eaves and ridges, not the upright corners, where the wall's edge showed as a white crack (Astra, eight pictures of ten: "a broken outline")
  vec3 here = mix(s0, s1, t);
  vBreak = vec3(here.xz * 0.5 + here.y * vec2(0.41, -0.29), landmark ? 0.0 : uInkHand.z * (1.0 - step(0.7, abs(s1.y - s0.y) / max(length(s1 - s0), 0.01))) * smoothstep(0.25, 0.7, frontK) * step(0.85, wt) * (joints > 0.5 ? 1.0 : smoothstep(60.0, 110.0, len)));
  vec2 ndc = p.xy / p.w + off * 2.0 / uResolution;
  // Along a view ray clip z = k * w + c (c from the matrix below), so depth = k + c / w, and standing
  // uDepthBias * w nearer changes the depth by c * uDepthBias / w.
  mat4 m = projectionMatrix * modelViewMatrix;
  vec3 r3 = vec3(m[0][2], m[1][2], m[2][2]);
  vec3 r4 = vec3(m[0][3], m[1][3], m[2][3]);
  float c = m[3][2] - dot(r3, r4) / max(dot(r4, r4), 1e-20) * m[3][3];
  float z = p.z / p.w - abs(c) * uDepthBias / w;
  gl_Position = vec4(ndc * w, z * w, w);
  vW = w;
  vFade = uMPerW > 0.0 ? 1.0 - smoothstep(uInkFade.x, uInkFade.y, w * uMPerW) : 1.0;
  vFade *= (1.0 - 0.6 * air) * handKeep * mine;
  if (handKeep < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vFade = 0.0; }
}`;

const FRAG = /* glsl */`
uniform vec3 uInk;
uniform float uOpacity;
uniform float uFade;
varying float vFade;
varying float vW;
varying float vAcross;
varying float vHalf;
varying float vT;
varying float vLenW;
varying float vLenPx;
varying float vSeed;
varying float vWob;
varying float vWt;
varying vec3 vJoin;
varying vec3 vBreak;
${HAND_FRAG_DECL}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float place(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;
  ${HAND_FRAG_MAIN}
  float ph = vT * vLenW;                                   // metres along the edge
  // 12-21, the Ink Lab pen (InkDrawEngine.js _makeStroke) laid along the edge in metres, so it holds still as the eye moves:
  // the width jitters +-35 % (two waves, as its nW), the pen comes down firm and lifts lighter (startW 90 %, endW 55 %; which
  // end is the start is the stroke's own), the ends taper to a point, and a secondary stroke sometimes lifts off mid-way
  float nW = (sin(ph * 1.7 + vSeed * 6.283) + 0.5 * sin(ph * 4.3 + vSeed * 19.0)) / 1.5;
  // round 4: a line laid in pieces (a long eave that dips): pressure and wander go by where in the world it is, so they run on
  if (vJoin.z > 0.5) nW = (sin(vJoin.x * 0.93 + 1.3) * 0.6 + sin(vJoin.y * 1.07 + 4.0) * 0.6 + 0.5 * sin(vJoin.x * 2.3 + vJoin.y * 2.9)) / 1.5;
  float pr = 1.0 + mix(0.08, vWt > 0.99 ? 0.38 : 0.22, smoothstep(15.0, 120.0, vJoin.z > 0.5 ? 200.0 : vLenPx)) * nW;   // jitter +-10 % short, +-30 % long (Astra round 5)
  float dirT = vSeed > 0.5 ? vT : 1.0 - vT;
  float prof = mix(0.95, vWt < 0.99 ? 0.62 : 0.82, smoothstep(0.0, 1.0, dirT));
  if (vJoin.z > 0.5) prof = 0.92;   // the silhouettes keep more of their weight (a roof sits on its wall)
  float endPx = min(vT, 1.0 - vT) * vLenPx;
  if (uInkHand.y > 0.0) endPx = handEndPx;   // the pen's own ends (ink-hand.js)
  float taper = mix(0.4, 1.0, smoothstep(0.0, clamp(vLenPx * 0.12, 1.0, 6.0), endPx));   // round 2: a short stroke hardly thins: a row of them read as dots
  float hw = max(0.35, vHalf * pr * prof * taper);
  // the pen lifts for a metre or so and comes down again, thinning to the gap from both sides; by where in the world it is, so an
  // eave laid in pieces breaks where it likes and holds still. A stroke's own two ends stay: corners are joined
  // (round 18: its last metre and a half stays: in Baghdad a roof's two edges and its corner went at once, and roof and wall ran together)
  if (vBreak.z > 0.0 && (vJoin.z > 0.5 || (endPx > 9.0 && min(vT, 1.0 - vT) * vLenW > 1.4))) {
    float up = 0.76 - place(vBreak.xy);
    if (up < 0.0 && vBreak.z > 0.5) discard;
    hw = max(0.35, hw * mix(1.0, smoothstep(-0.02, 0.16, up), vBreak.z));
  }
  float wander = vJoin.z > 0.5 ? vWob * (0.5 * sin(vJoin.x * 0.71) + 0.5 * sin(vJoin.y * 0.83 + 2.0) + 0.25 * sin(vJoin.x * 1.9 - vJoin.y * 2.3)) : vWob * (0.7 * sin(ph * 0.8 + vSeed * 31.0) + 0.3 * sin(ph * 2.3 + vSeed * 7.0));
  // a pen lift: on about one in eight of the longer secondary strokes, a short gap (5-7 % of their length) away from the ends, so
  // corners stay joined (Astra round 4: "randomly interrupt 4-7 % of secondary strokes, keep corners connected")
  if (vWt < 0.99 && fract(vSeed * 7.31) < 0.12 && vLenPx > 90.0) {
    float gc = fract(vSeed * 3.77) * 0.5 + 0.25;
    if (abs(vT - gc) < 0.02 && endPx > 6.0) discard;
  }
  float cov = 1.0 - smoothstep(hw - 0.55, hw + 0.55, abs(vAcross - wander));
  float a = uOpacity * vFade * cov * (0.86 + 0.14 * clamp(pr, 0.0, 1.0));
  if (vWt < 0.4) a *= 0.8;   // the wall's own strokes (hair): a lighter hand
  if (a <= 0.003) discard;
  gl_FragColor = vec4(uInk, a);
  #include <colorspace_fragment>
}`;

/**
 * @param {Array<[number,number,number,number,number,number,number]>|Float32Array} segments
 *        ax,ay,az,bx,by,bz,weight per edge (flat Float32Array of 7 per edge also accepted)
 * @param {Float32Array|Uint16Array} [hids] one house index per edge, for a mesh that hides near houses
 * @param {Float32Array|null} [since] per edge since when it comes or goes (aSince); none: all are there
 * @returns {THREE.InstancedBufferGeometry}
 */
export function buildInkGeometry(segments, hids, since = null) {
  const flat = segments instanceof Float32Array ? segments : Float32Array.from(segments.flat());
  const count = Math.floor(flat.length / 7);
  const g = new THREE.InstancedBufferGeometry();
  // a unit quad: x along the line (0..1), y across (-1..1)
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const buf = new THREE.InstancedInterleavedBuffer(flat, 7);
  g.setAttribute('aStart', new THREE.InterleavedBufferAttribute(buf, 3, 0));
  g.setAttribute('aEnd', new THREE.InterleavedBufferAttribute(buf, 3, 3));
  g.setAttribute('aWeight', new THREE.InterleavedBufferAttribute(buf, 1, 6));
  if (hids) g.setAttribute('aHid', new THREE.InstancedBufferAttribute(hids, 1));
  if (since) g.setAttribute('aSince', new THREE.InstancedBufferAttribute(since, 1));
  g.instanceCount = count;
  return g;
}

/**
 * @param {Array|Float32Array} segments see buildInkGeometry
 * @param {ReturnType<typeof createCityUniforms>} [uniforms] shared with the wash material
 * @param {{opacity?: number, depthBias?: number, hids?: Float32Array|Uint16Array}} [opts] depthBias: fraction of the
 *   distance the ink is pulled forward. hids: house index per edge; edges of a house flagged in uNearFlags are not drawn
 * @returns {THREE.Mesh} one draw call
 */
export function createInkMesh(segments, uniforms = createCityUniforms(), opts = {}) {
  uniforms.uShare ??= { value: 1 };
  uniforms.uNearSide ??= { value: 0 };
  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...uniforms,
      uInk: { value: new THREE.Color(INK) },
      uOpacity: { value: opts.opacity ?? 0.85 },
      uDepthBias: { value: opts.depthBias ?? 3e-3 },   // 0.3% of the distance to the line
      uInkHand: INK_HAND_UNIFORM,   // look army "ink" (ink-hand.js LOOK_INK)
      uSunDir: uniforms.uSunDir ?? { value: new THREE.Vector3(0.5, 0.7, 0.5).normalize() },
      uEye: uniforms.uEye ?? { value: new THREE.Vector3(0, 1e6, 0) },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  if (opts.hids) { material.defines = { HIDE_NEAR: '' }; material.defaultAttributeValues.aSince = [0]; }
  const mesh = new THREE.Mesh(buildInkGeometry(segments, opts.hids), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}
