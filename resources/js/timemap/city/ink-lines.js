import * as THREE from 'three';
import { INK } from './palette.js';
import { createCityUniforms } from './wash-material.js';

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
attribute float aWeight;
#ifdef HIDE_NEAR
attribute float aHid;      // index of the house an edge belongs to
uniform sampler2D uNearFlags;
uniform sampler2D uGroundY;
uniform float uRise;
#endif
uniform float uMPerW;
uniform vec2 uInkFade;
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
varying float vWob;      // how far the line may wander, pixels (near only)
void main() {
  vAcross = 0.0; vHalf = 1.0; vT = 0.0; vLenW = 1.0; vLenPx = 1.0; vSeed = 0.0; vWob = 0.0;
  #ifdef HIDE_NEAR
    if (texelFetch(uNearFlags, ivec2(int(aHid + 0.5), 0), 0).r > 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vFade = 0.0; vW = 1.0; return; }
  #endif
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
  if (a.w < eps) a = mix(a, b, (eps - a.w) / (b.w - a.w));
  if (b.w < eps) b = mix(b, a, (eps - b.w) / (a.w - b.w));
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
  float width = aWeight * uPx * clamp(pow(uCenterW / w, w > uCenterW ? 0.85 : 0.6), 0.3, 1.15);
  // step 8: a drawn line, not a ruled one: the quad is a little wider than the pen, and the fragment lays the stroke in it
  // with a pressure that swells and thins along the edge, thin ends, a slight wander and, near, a short overshoot at the
  // corners, as a hand draws (all laid along the edge in metres, so a line holds still as the eye moves)
  float nearK = 1.0 - smoothstep(60.0, 220.0, uMPerW > 0.0 ? w * uMPerW : 1e4);
  float wob = 0.55 * nearK * clamp(width, 0.6, 2.2);
  float halfQ = width * 0.5 + wob + 1.0;
  float over = nearK * 1.6;
  vec2 off = nrm * position.y * halfQ + dir * (t * 2.0 - 1.0) * (width * 0.5 + over);
  vAcross = position.y * halfQ; vHalf = width * 0.5; vT = t; vLenW = length(s1 - s0); vLenPx = len + 2.0 * over; vWob = wob;
  vSeed = fract(sin(dot(s0.xz + s1.zx * 0.37 + s0.y, vec2(12.9898, 78.233))) * 43758.5453);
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
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;
  float ph = vT * vLenW;                                   // metres along the edge
  float pr = 0.85 + 0.13 * sin(ph * 1.7 + vSeed * 6.283) + 0.05 * sin(ph * 4.3 + vSeed * 19.0);   // the pen's pressure (step 10: half the swell; 12-21 Astra round 3: 0.08 -> 0.13, a pen's hand)
  float endPx = min(vT, 1.0 - vT) * vLenPx;
  float taper = mix(0.5, 1.0, smoothstep(0.0, 5.0, endPx));
  float hw = max(0.4, vHalf * pr * taper);
  float wander = vWob * (0.7 * sin(ph * 0.8 + vSeed * 31.0) + 0.3 * sin(ph * 2.3 + vSeed * 7.0));
  float cov = 1.0 - smoothstep(hw - 0.55, hw + 0.55, abs(vAcross - wander));
  float a = uOpacity * vFade * cov * (0.86 + 0.14 * pr);
  if (a <= 0.003) discard;
  gl_FragColor = vec4(uInk, a);
  #include <colorspace_fragment>
}`;

/**
 * @param {Array<[number,number,number,number,number,number,number]>|Float32Array} segments
 *        ax,ay,az,bx,by,bz,weight per edge (flat Float32Array of 7 per edge also accepted)
 * @param {Float32Array|Uint16Array} [hids] one house index per edge, for a mesh that hides near houses
 * @returns {THREE.InstancedBufferGeometry}
 */
export function buildInkGeometry(segments, hids) {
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
  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...uniforms,
      uInk: { value: new THREE.Color(INK) },
      uOpacity: { value: opts.opacity ?? 0.85 },
      uDepthBias: { value: opts.depthBias ?? 3e-3 },   // 0.3% of the distance to the line
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  if (opts.hids) material.defines = { HIDE_NEAR: '' };
  const mesh = new THREE.Mesh(buildInkGeometry(segments, opts.hids), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}
