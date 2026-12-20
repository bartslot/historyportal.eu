import * as THREE from 'three';
import { HILL_NEAR, HILL_FAR, SKY_HORIZON, INK, CLOUD_SHADE } from './palette.js';

// A hint of distant hills along the horizon of the hero view, as in the look target: two soft washes
// under the pale sky. Not terrain: one strip drawn in clip space at the far end of the depth range, so
// the sky is behind it and every house and every near hill in front. Its outline is a function of the
// compass direction, so the hills stay where they are when the camera turns.
//
// Each frame set uniforms: uHorizon (ndc y of the horizon), uBearing (radians, clockwise from north),
// uTanHalf (tan of half the horizontal and vertical field of view), uShow (0..1).

const VERT = /* glsl */`
attribute float aTop;     // 0 on the horizon, 1 on the outline
attribute float aLayer;   // 0 the far range, 1 the near one
uniform float uHorizon;
uniform float uBearing;
uniform vec2 uTanHalf;
varying float vTop;
varying float vLayer;
varying float vRise;
varying float vAz;
float outline(float az, float layer) {
  // degrees of elevation: broad rolling hills (step 7: fewer, rounder humps, as the target's), each range its own,
  // the far one higher and smoother, the nearer ones lower and fuller
  float a = az + layer * 2.3;
  float h = 0.5 + 0.4 * sin(a * 8.0 + 0.4) + 0.2 * sin(a * 15.0 + 1.9 + layer) + 0.07 * sin(a * 31.0 + 0.7);
  return mix(2.3 * (0.45 + 0.7 * h), 1.25 * (0.1 + 0.9 * h), layer);
}
void main() {
  float az = uBearing + atan(position.x * uTanHalf.x);
  float axis = atan(uHorizon * uTanHalf.y);                              // the horizon's angle above the view axis
  float deg = aTop * outline(az, aLayer) - (1.0 - aTop) * 1.2;           // the foot dips under the horizon
  float y = tan(axis + radians(deg)) / uTanHalf.y;
  vTop = aTop;
  vAz = az;
  vLayer = aLayer;
  vRise = aTop * outline(az, aLayer);
  gl_Position = vec4(position.x, y, 0.99995, 1.0);
}`;

const FRAG = /* glsl */`
uniform vec3 uNear;
uniform vec3 uFar;
uniform vec3 uFoot;
uniform float uShow;
varying float vTop;
varying float vLayer;
uniform vec3 uInk;
varying float vRise;
varying float vAz;
float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
}
float outline(float az, float layer) {
  float a = az + layer * 2.3;
  float h = 0.5 + 0.4 * sin(a * 8.0 + 0.4) + 0.2 * sin(a * 15.0 + 1.9 + layer) + 0.07 * sin(a * 31.0 + 0.7);
  return mix(2.3 * (0.45 + 0.7 * h), 1.25 * (0.1 + 0.9 * h), layer);
}
void main() {
  vec3 top = mix(uFar, uNear, vLayer);
  // step 7: painted in layers, as the target's hills: each range one soft wash, lit on the slopes that face the
  // afternoon sun (left), a shade side a step darker, the pigment pooling a little along its upper edge, and paling
  // into the haze at its foot; the ranges behind lighter and cooler. No dabs of wood: they read as camouflage.
  float slope = (outline(vAz + 0.01, vLayer) - outline(vAz - 0.01, vLayer)) / 0.02;
  float lit = smoothstep(-6.0, 6.0, -slope);
  float wash = vnoise(vec2(vAz * 18.0 + vLayer * 5.0, vTop * 1.5)) * 0.6 + vnoise(vec2(vAz * 55.0, vTop * 3.0 + vLayer)) * 0.4;
  vec3 body = top * mix(0.9, 1.05, lit) * (0.95 + 0.1 * wash);
  float px = (1.0 - vTop) / max(fwidth(vTop), 1e-5);
  body *= 1.0 - 0.1 * (1.0 - smoothstep(1.0, 7.0, px));                 // the wash's edge, where the pigment dries darker
  vec3 col = mix(mix(uFoot, top, 0.45), body, smoothstep(0.0, 0.6, vTop));
  // a thin pen line along the skyline, lighter on the far range
  float line = (1.0 - smoothstep(0.6, 1.8, px)) * mix(0.16, 0.34, vLayer);
  col = mix(col, uInk, line);
  gl_FragColor = vec4(mix(uFoot, col, uShow), 1.0);
  #include <colorspace_fragment>
}`;

/** @returns {THREE.Mesh} userData.uniforms to set each frame; one draw call, 3 x 2 x `columns` triangles */
export function createHorizonHills(columns = 96) {
  const pos = [], top = [], layer = [], index = [];
  for (const l of [0, 0.5, 1]) {   // three ranges, far to near (step 7: a middle one, for the target's layering)
    const start = pos.length / 3;
    for (let i = 0; i <= columns; i++) {
      const x = -1 + (2 * i) / columns;
      pos.push(x, 0, 0, x, 0, 0);
      top.push(0, 1);
      layer.push(l, l);
    }
    for (let i = 0; i < columns; i++) {
      const a = start + i * 2;
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aTop', new THREE.Float32BufferAttribute(top, 1));
  g.setAttribute('aLayer', new THREE.Float32BufferAttribute(layer, 1));
  g.setIndex(index);
  const uniforms = {
    uHorizon: { value: 0 },
    uBearing: { value: 0 },
    uTanHalf: { value: new THREE.Vector2(0.59, 1 / 3) },
    uShow: { value: 1 },
    uNear: { value: new THREE.Color(HILL_NEAR) },
    uFar: { value: new THREE.Color(HILL_FAR) },
    uFoot: { value: new THREE.Color(SKY_HORIZON) },
    uInk: { value: new THREE.Color(INK) },
  };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.name = 'horizon-hills';
  mesh.userData.uniforms = uniforms;
  return mesh;
}

// A few clouds low in the sky, as the look target has them: white heaps with a flat, faintly blue foot.
// One quad over the whole sky, drawn at the far end of the depth range like the hills; the heaps are a
// function of compass direction and height above the horizon, so they stay put when the camera turns.
const CLOUD_VERT = /* glsl */`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`;

const CLOUD_FRAG = /* glsl */`
uniform float uHorizon;
uniform float uBearing;
uniform vec2 uTanHalf;
uniform float uShow;
uniform vec3 uShade;
varying vec2 vNdc;
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { return 0.55 * vnoise(p) + 0.28 * vnoise(p * 2.1 + 3.7) + 0.17 * vnoise(p * 4.3 + 9.1); }
void main() {
  float az = uBearing + atan(vNdc.x * uTanHalf.x);
  float el = degrees(atan(vNdc.y * uTanHalf.y) - atan(uHorizon * uTanHalf.y));   // degrees above the horizon
  if (el < 1.2 || el > 16.0) discard;
  // heaps: wide in compass direction, low; each stands on a flat foot at the height its cell gives it
  vec2 p = vec2(az * 7.0, el * 0.42);
  float foot = 2.0 + 2.2 * vnoise(vec2(az * 3.5, 4.0));        // changes smoothly from heap to heap: no seam
  float body = fbm(p) + 0.22 * fbm(p * 3.1) - 0.56;
  float rise = smoothstep(foot, foot + 0.5, el) * (1.0 - smoothstep(foot + 1.6, foot + 3.6, el));
  float a = smoothstep(0.0, 0.07, body * rise);
  if (a < 0.01) discard;
  vec3 col = mix(uShade, vec3(1.0), smoothstep(foot, foot + 1.3, el));
  gl_FragColor = vec4(col, a * 0.92 * uShow);
  #include <colorspace_fragment>
}`;

/** @returns {THREE.Mesh} userData.uniforms: uHorizon, uBearing, uTanHalf, uShow as the hills; one draw call, two triangles */
export function createClouds() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const uniforms = {
    uHorizon: { value: 0 },
    uBearing: { value: 0 },
    uTanHalf: { value: new THREE.Vector2(0.59, 1 / 3) },
    uShow: { value: 1 },
    uShade: { value: new THREE.Color(CLOUD_SHADE) },
  };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG, transparent: true, depthTest: true, depthWrite: false }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -11;
  mesh.name = 'clouds';
  mesh.userData.uniforms = uniforms;
  return mesh;
}
