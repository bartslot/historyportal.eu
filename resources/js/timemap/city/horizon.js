import * as THREE from 'three';
import { HILL_NEAR, HILL_FAR, SKY_HORIZON, INK, CLOUD_SHADE, CLOUD_WHITE, CLOUD_LINE, SKY, SKY_BLUE } from './palette.js';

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
uniform float uRiseK;    // how high the hills stand: 1 as round Rome, near 0 for a plain or the sea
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
  float deg = aTop * uRiseK * outline(az, aLayer) - (1.0 - aTop) * 1.2;           // the foot dips under the horizon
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
uniform float uTrees;   // 0..1: how many trees stand on the nearer hills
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
// the trees on the hills: slender cypresses and round olives in loose groups. p: degrees round and up; x: how much crown, y: its rim
vec2 hillTree(vec2 p) {
  vec2 cell = vec2(0.42, 0.24), id = floor(p / cell), q = (fract(p / cell) - 0.5) * cell;
  float group = smoothstep(0.42, 0.7, vnoise(p * vec2(0.45, 1.1) + 3.0));
  float k = hash2(id + 5.0);
  if (k > uTrees * group) return vec2(0.0);
  bool slim = hash2(id + 9.0) < 0.35;
  vec2 r = slim ? vec2(0.036, 0.085) : vec2(0.085, 0.05);
  q.x += (hash2(id + 2.0) - 0.5) * 0.2; q.y += (hash2(id + 7.0) - 0.5) * 0.03;
  float d = (length(q / r) - 1.0) * min(r.x, r.y), aa = max(fwidth(p.x), 1e-5);
  return vec2(1.0 - smoothstep(-aa, aa, d), smoothstep(-2.0 * aa, 0.0, d) * (1.0 - smoothstep(0.0, aa, d)));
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
  if (uTrees > 0.0 && vLayer > 0.4) {
    vec2 t = hillTree(vec2(degrees(vAz) + vLayer * 31.0, vRise)) * smoothstep(0.12, 0.35, vTop) * mix(0.45, 0.85, vLayer);
    col = mix(col, body * vec3(0.62, 0.7, 0.58), t.x);
    col = mix(col, uInk, t.y * 0.35);
  }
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
    uRiseK: { value: 1 },
    uTrees: { value: 0 },
    uNear: { value: new THREE.Color(HILL_NEAR) },
    uFar: { value: new THREE.Color(HILL_FAR) },
    uFoot: { value: new THREE.Color(SKY_HORIZON) },
    uInk: { value: new THREE.Color(INK) },
  };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.name = 'horizon-hills';
  mesh.userData.uniforms = uniforms;
  /** The hills round another town (styles.js hills: {near, far, rise}); Rome's without. */
  mesh.userData.paint = (hills) => {
    uniforms.uNear.value.set(hills?.near ?? HILL_NEAR);
    uniforms.uFar.value.set(hills?.far ?? HILL_FAR);
    uniforms.uRiseK.value = hills?.rise ?? 1;
    uniforms.uTrees.value = hills?.trees ?? 0;
    uniforms.uFoot.value.set(hills?.foot ?? SKY_HORIZON);
  };
  return mesh;
}

// The sky over the hills, as the look target paints it: a granulated blue wash with a few deeper blooms, and white heaps
// of round billows standing on flat feet above the hills, a pale blue-grey under them. The heaps are metaballs in two
// dimensions: a row of discs on a foot, big in the middle, their joint edge broken into smaller billows.
// One quad over the whole sky, drawn at the far end of the depth range like the hills; everything is a function of
// compass direction and height above the horizon, so it stays put when the camera turns.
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
uniform vec3 uBlue;
uniform vec3 uPale;
uniform vec3 uWhite;
uniform vec3 uLine;
uniform vec3 uFar;
varying vec2 vNdc;
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
}
const float CELL = 15.0;                                       // degrees of sky to a heap: 24 round the compass, so it closes
// how far outside the clouds a point of the sky lies, degrees (negative inside); foot: the height of the nearest heap's foot
float clouds(vec2 q, out float foot) {
  float d = 1e3, c0 = floor(q.x / CELL);
  foot = 1.9;
  for (int i = -1; i <= 1; i++) {
    float c = c0 + float(i), id = mod(c, 24.0);
    float big = hash2(vec2(id, 3.0));
    if (big < 0.22) continue;                                   // an open stretch of sky
    vec2 at = vec2((c + 0.5 + 0.3 * (hash2(vec2(id, 5.0)) - 0.5)) * CELL, 1.5 + 0.9 * hash2(vec2(id, 7.0)));
    float size = 0.6 + 0.45 * big, body = 1e3, peak = 0.35 * (hash2(vec2(id, 9.0)) - 0.5);
    for (int k = 0; k < 8; k++) {
      float t = (float(k) + 0.5) / 4.0 - 1.0, r1 = hash2(vec2(id, 20.0 + float(k)));
      float hump = max(0.0, 1.0 - 1.15 * abs(t - peak));
      vec2 m = at + size * vec2(t * 6.4, 0.25 + 1.7 * hump * (0.7 + 0.5 * r1));
      float r = size * (0.95 + 1.05 * hump * (0.65 + 0.5 * r1));
      body = min(body, length((q - m) * vec2(0.92, 1.0)) - r);
    }
    body = max(body, at.y - q.y + 0.10 * sin(q.x * 1.7 + id) + 0.05 * sin(q.x * 5.3));     // cut off flat at the foot
    if (body < d) { d = body; foot = at.y; }
  }
  return d;
}
// round billows along the edge: the distance to the nearest of a loose field of points
float billow(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float d = 1.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), o = vec2(hash2(i + g), hash2(i + g + 17.0));
    d = min(d, length(g + o - f));
  }
  return d;
}
void main() {
  float az = degrees(uBearing + atan(vNdc.x * uTanHalf.x));
  float el = degrees(atan(vNdc.y * uTanHalf.y) - atan(uHorizon * uTanHalf.y));   // degrees above the horizon
  if (el < 0.0 || el > 40.0) discard;
  float px = 2.0 * degrees(uTanHalf.y) * fwidth(vNdc.y) * 0.5;                     // degrees to a pixel
  vec2 q = vec2(mod(az, 360.0), el);
  // the wash of the sky: paler to the horizon, run in blooms, the grain of the paper in it
  float bloom = vnoise(q * vec2(0.13, 0.30) + 2.0) * 0.6 + vnoise(q * vec2(0.5, 0.8) + 9.0) * 0.4;
  float grain = vnoise(q * 4.0) * 0.4 + vnoise(q * 9.0) * 0.35 + vnoise(q * 17.0) * 0.25 - 0.5;
  float deep = smoothstep(2.0, 14.0, el) * 0.40 + 1.3 * (bloom - 0.50) + 0.75 * grain;
  vec3 col = mix(mix(uFar, uPale, smoothstep(0.0, 5.0, el)), uBlue, clamp(deep, 0.0, 1.0));
  float foot;
  float edge = 0.50 * (billow(q * 1.0) - 0.45) + 0.14 * (billow(q * 2.6 + 5.0) - 0.45);
  float d = clouds(q, foot) + edge * smoothstep(foot + 0.1, foot + 0.9, el);
  // under a heap the air is a pale blue-grey
  col = mix(col, uShade, 0.75 * smoothstep(0.9, 0.0, d) * (1.0 - smoothstep(foot - 0.1, foot + 0.3, el)));
  float in_ = clamp(0.5 - d / px, 0.0, 1.0);
  vec3 white = mix(uShade, uWhite, smoothstep(foot - 0.1, foot + 0.7, el + 0.5 * (bloom - 0.5)));
  // the sky's pigment dries in a thin line against the white, and a breath of shade lies along the billows inside
  col *= 1.0 - (1.0 - uLine) * smoothstep(2.6, 0.6, abs(d) / px) * 0.6 * bloom * smoothstep(foot + 0.1, foot + 0.6, el);
  white = mix(white, uShade, 0.45 * smoothstep(0.16, 0.30, edge) * smoothstep(-0.1, -0.5, d));
  col = mix(col, white * (1.0 + 0.02 * grain), in_);
  gl_FragColor = vec4(col, uShow * smoothstep(0.0, 1.0, el) * (1.0 - smoothstep(28.0, 40.0, el)));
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
    uBlue: { value: new THREE.Color(SKY_BLUE) },
    uPale: { value: new THREE.Color(SKY) },
    uWhite: { value: new THREE.Color(CLOUD_WHITE) },
    uFar: { value: new THREE.Color(SKY_HORIZON) },
    uLine: { value: new THREE.Color(CLOUD_LINE) },
  };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG, transparent: true, depthTest: true, depthWrite: false }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -11;
  mesh.name = 'clouds';
  mesh.userData.uniforms = uniforms;
  return mesh;
}
