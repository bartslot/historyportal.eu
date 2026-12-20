import * as THREE from 'three';
import { INK } from './palette.js';
import { createCityUniforms } from './wash-material.js';

// Ink for the generated city: one instanced mesh, one instance per edge, a screen-space-width quad.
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
uniform float uPx;
uniform float uCenterW;
uniform vec2 uResolution;
uniform float uDepthBias;
varying float vFade;
varying float vW;
void main() {
  vec4 a = projectionMatrix * modelViewMatrix * vec4(aStart, 1.0);
  vec4 b = projectionMatrix * modelViewMatrix * vec4(aEnd, 1.0);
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
  float width = aWeight * uPx * clamp(uCenterW / w, 0.35, 1.0);
  vec2 off = nrm * position.y * width * 0.5 + dir * (t * 2.0 - 1.0) * width * 0.5;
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
  vFade = 1.0 - smoothstep(1.2, 2.6, w / max(uCenterW, 1e-6));
}`;

const FRAG = /* glsl */`
uniform vec3 uInk;
uniform float uOpacity;
uniform float uFade;
varying float vFade;
varying float vW;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;
  float a = uOpacity * vFade;
  if (a <= 0.003) discard;
  gl_FragColor = vec4(uInk, a);
  #include <colorspace_fragment>
}`;

/**
 * @param {Array<[number,number,number,number,number,number,number]>|Float32Array} segments
 *        ax,ay,az,bx,by,bz,weight per edge (flat Float32Array of 7 per edge also accepted)
 * @returns {THREE.InstancedBufferGeometry}
 */
export function buildInkGeometry(segments) {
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
  g.instanceCount = count;
  return g;
}

/**
 * @param {Array|Float32Array} segments see buildInkGeometry
 * @param {ReturnType<typeof createCityUniforms>} [uniforms] shared with the wash material
 * @param {{opacity?: number, depthBias?: number}} [opts] depthBias: fraction of the distance the ink is pulled forward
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
  const mesh = new THREE.Mesh(buildInkGeometry(segments), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}
