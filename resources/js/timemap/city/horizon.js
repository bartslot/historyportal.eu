import * as THREE from 'three';
import { HILL_NEAR, HILL_FAR, SKY_HORIZON, INK, CLOUD_SHADE, CLOUD_WHITE, CLOUD_LINE, SKY, SKY_BLUE } from './palette.js';
import { skylineOf } from './skyline.js';

// The country behind the town, as in the look target: hills in layers of flat wash, each with a crisp dried edge and a thin
// pen line along its ridge. Look army round 2: they are the real ones (skyline.js: for every degree of the compass the angle
// the ground stands above the eye, in three ranges by distance), drawn taller than they stand, the low ones most, as a
// painter does (RISE below); where the ground has none, none is drawn. There the plain ends in a low broken line of what
// grew on it (styles.js hills.low). One quad drawn in clip space at the far end of the depth range, so the sky is behind it
// and every house and every near hill in front; everything is a function of the compass direction, so it stays put.
//
// Each frame set uniforms: uHorizon (ndc y of the horizon), uBearing (radians, clockwise from north),
// uTanHalf (tan of half the horizontal and vertical field of view), uShow (0..1).

const VERT = /* glsl */`
uniform float uHorizon;
uniform vec2 uTanHalf;
varying vec2 vNdc;
void main() {
  float axis = atan(uHorizon * uTanHalf.y);                              // the horizon's angle above the view axis
  float y = tan(axis + radians(mix(-1.2, 7.5, position.y))) / uTanHalf.y;
  vNdc = vec2(position.x, y);
  gl_Position = vec4(position.x, y, 0.99995, 1.0);
}`;

const FRAG = /* glsl */`
uniform float uHorizon;
uniform float uBearing;
uniform vec2 uTanHalf;
uniform sampler2D uRidge;   // a texel a degree: the far, middle and near range
uniform vec3 uNear;
uniform vec3 uFar;
uniform vec3 uFoot;
uniform vec3 uInk;
uniform float uShow;
uniform float uTrees;   // 0..1: how many trees stand on the nearer hills
uniform float uLow;     // the low line of a plain: 0 none, 1 palm groves, 2 hedges and copses, 3 a flat shore
varying vec2 vNdc;
float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec3 texel(float i) { return texelFetch(uRidge, ivec2(int(mod(i, 360.0)), 0), 0).rgb; }
// the three ranges at a direction (degrees): a smooth curve through the measured angles
vec3 ridge(float az) {
  float i = floor(az), f = az - i;
  vec3 a = texel(i - 1.0), b = texel(i), c = texel(i + 1.0), d = texel(i + 2.0);
  return max(vec3(0.0), b + 0.5 * f * (c - a + f * (2.0 * a - 5.0 * b + 4.0 * c - d + f * (3.0 * (b - c) + d - a))));
}
// as drawn: taller than they stand, the low ones most; under a twentieth of a degree is no hill
vec3 drawn(float az) { vec3 a = max(ridge(az) - 0.05, vec3(0.0)); return RISE * a / (1.0 + 1.3 * a); }
void main() {
  float az = degrees(uBearing + atan(vNdc.x * uTanHalf.x)) + 360.0;
  float el = degrees(atan(vNdc.y * uTanHalf.y) - atan(uHorizon * uTanHalf.y));      // degrees above the horizon
  float px = max(abs(dFdy(el)), 1e-5);                                                // degrees to a pixel
  vec3 h = drawn(az), slope = drawn(az + 0.6) - drawn(az - 0.6);
  // the hand along the ridge: small humps, more of them on a high range; nothing where there is no hill
  float rough = (vnoise(vec2(az * 1.7, 2.0)) - 0.5) * 0.6 + (vnoise(vec2(az * 5.3, 9.0)) - 0.5) * 0.28 + (vnoise(vec2(az * 14.0, 5.0)) - 0.5) * 0.10;
  h += rough * min(h * 0.30, vec3(0.22));
  float grain = vnoise(vec2(az, el) * 9.0) * 0.5 + vnoise(vec2(az, el) * 21.0) * 0.5 - 0.5;
  vec4 col = vec4(0.0);
  for (int k = 0; k < 3; k++) {                        // far, middle, near
    float top = k == 0 ? h.x : k == 1 ? h.y : h.z, s = k == 0 ? slope.x : k == 1 ? slope.y : slope.z, kf = float(k);
    if (top < 1.5 * px) continue;
    float in_ = (top - el) / px;                        // pixels under the ridge
    float cover = clamp(in_ + 0.5, 0.0, 1.0);
    if (cover <= 0.0) continue;
    vec3 base = mix(uFar, uNear, kf * 0.5);
    // two washes, each with its own edge: the first over the whole hill, a second on the slopes away from the light and in
    // the folds, laid wet to dry, so it ends in a line; between them the paper's white shows where the first ran thin
    float fold = vnoise(vec2(az * 0.42 + kf * 17.0, el * 1.5 + 3.0)) * 0.62 + vnoise(vec2(az * 1.5 - el * 0.7 + kf * 5.0, el * 3.2)) * 0.38;
    float lee = fold + 0.14 * clamp(s * 2.0, -1.0, 1.0);
    float aa = max(fwidth(lee), 1e-4);
    float second = smoothstep(-aa, aa, lee - 0.54), rim = (1.0 - smoothstep(0.0, 2.2 * aa, abs(lee - 0.54 - aa)));
    vec3 c = base * (1.0 + 0.07 * grain);
    c = mix(c, base * vec3(0.915, 0.945, 0.925), second);
    c *= 1.0 - 0.05 * rim * second;
    c = mix(c, vec3(1.0), 0.16 * smoothstep(-aa, aa, 0.30 - fold));
    // the pigment that dried along the ridge
    c *= 1.0 - 0.13 * (1.0 - smoothstep(1.0, 3.2, in_));
    // a few fold lines of the pen down the slopes, and trees
    float fy = az * 1.15 + kf * 31.0 + 0.55 * el * (s > 0.0 ? 1.0 : -1.0) + 0.5 * vnoise(vec2(az * 0.8, el * 1.5)), id = floor(fy), r1 = hash2(vec2(id, kf + 3.0));
    float at = (fract(fy) - 0.3 - 0.4 * r1) / max(fwidth(fy), 1e-5);
    float down = (top - el) / max(top, 0.01);
    float stroke = (1.0 - smoothstep(0.3, 1.1, abs(at))) * step(0.45, r1) * smoothstep(0.08, 0.14, down) * (1.0 - smoothstep(0.25 + 0.3 * r1, 0.32 + 0.3 * r1, down));
    float weight = k == 0 ? 0.35 : k == 1 ? 0.7 : 1.0;
    c = mix(c, uInk, 0.30 * stroke * weight * smoothstep(0.35, 0.9, top));
    if (uTrees > 0.0 && k > 0) {
      // woods as the pen sets them down: short scalloped rows of curls lying along the slope, their wash a shade deeper under them
      for (int r = 0; r < 3; r++) {
        float rf = float(r), row = top * (0.80 - 0.26 * rf) + 0.10 * (vnoise(vec2(az * 0.7 + rf * 9.0, kf)) - 0.5);
        float some = smoothstep(0.62 - 0.3 * uTrees, 0.68 - 0.3 * uTrees, vnoise(vec2(az * 0.55 + rf * 23.0, kf * 7.0 + 2.0)));
        float ux = az / 0.16 + rf * 0.4 + kf * 3.0, w = hash2(vec2(floor(ux), rf + 5.0));
        float dome = row + (0.045 + 0.05 * w) * sqrt(max(0.0, 1.0 - pow(2.0 * fract(ux) - 1.0, 2.0)));
        float y = (dome - el) / px, show = some * step(0.2, w) * smoothstep(0.3, 0.6, top);
        c = mix(c, base * vec3(0.80, 0.86, 0.78), show * clamp(y + 0.5, 0.0, 1.0) * (1.0 - smoothstep(0.02, 0.12, row - el)) * 0.8);
        c = mix(c, uInk, show * (1.0 - smoothstep(0.3, 1.0, abs(y))) * 0.42 * weight);
      }
    }
    // the foot of a range pales into the air over the plain
    c = mix(c, uFoot, (k == 0 ? 0.30 : 0.22) * (1.0 - smoothstep(0.0, 0.5, el / max(top, 0.01))));
    // the pen along the ridge: thin and dark, pressed and lifted, here and there broken off
    float press = vnoise(vec2(az * 2.1 + kf * 7.0, 1.0)) * 0.6 + vnoise(vec2(az * 7.0, kf)) * 0.4;
    float line = (1.0 - smoothstep(0.35, 0.95 + 0.5 * press, abs(in_ - 0.9))) * smoothstep(0.24, 0.34, press) * (0.45 + 0.75 * press);
    c = mix(c, uInk, line * (k == 0 ? 0.38 : k == 1 ? 0.58 : 0.72));
    col = vec4(mix(col.rgb, c, cover), max(col.a, cover));
  }
  // the plain: a low broken line of palms or copses, or a flat shore, where no hill of the near range stands
  if (uLow > 0.5) {
    float open = 1.0 - smoothstep(0.25, 0.6, max(h.y, h.z));
    float stand = vnoise(vec2(az * 0.42, 4.0)) * 0.65 + vnoise(vec2(az * 1.7, 8.0)) * 0.35;
    float some = smoothstep(0.40, 0.56, stand) * open;
    // the ground under them: a flat strip, its upper edge lifted a little where a grove stands
    float strip = (0.07 + 0.05 * stand) * open + (uLow > 2.5 ? 0.05 * some : 0.0);
    if (uLow < 1.5) {                                  // scrub and young palms under the tall ones: a low scalloped edge
      float ub = az / 0.13; strip += 0.075 * smoothstep(0.38, 0.5, stand) * open * (0.4 + hash2(vec2(floor(ub), 3.0))) * sqrt(max(0.0, 1.0 - pow(2.0 * fract(ub) - 1.0, 2.0)));
    }
    vec3 g = mix(uNear, uFoot, 0.35);
    float in_ = (strip - el) / px, cover = clamp(in_ + 0.5, 0.0, 1.0);
    vec3 c = mix(g, uInk, 0.30 * (1.0 - smoothstep(0.3, 1.1, abs(in_ - 0.7))) * smoothstep(0.36, 0.5, vnoise(vec2(az * 3.0, 6.0))));
    if (uLow < 2.5) {
      // two rows of crowns: scalloped, the nearer ones darker
      for (int k = 0; k < 2; k++) {
        float kf = float(k), step_ = uLow < 1.5 ? 0.46 : 0.30, u = az / step_ + kf * 0.37, id = floor(u), r1 = hash2(vec2(id, 11.0 + kf)), r2 = hash2(vec2(id, 23.0 + kf));
        if (r1 > 0.8 * some) continue;
        vec2 q = vec2((fract(u) - 0.5 - 0.42 * (r2 - 0.5)) * step_, el - strip);
        float d, d2 = 1e3;
        vec3 leaf = uNear * (k == 0 ? vec3(0.90, 0.95, 0.88) : vec3(0.76, 0.83, 0.68));
        if (uLow < 1.5) {                                // a date palm: a bare stem and a star of drooping fronds
          float H = 0.13 + 0.26 * hash2(vec2(id, 37.0 + kf)); q.x -= 0.10 * (r1 - 0.4) * q.y / H;
          vec2 v = q - vec2(0.0, H);
          float a = atan(v.x, v.y), l = length(v), droop = l * l * 2.2;
          v.y += droop; a = atan(v.x, v.y);
          float blade = abs(fract(a / 6.28319 * 9.0 + r2) - 0.5);          // nine fronds round the head
          d = max(l - 0.17 * (0.8 + 0.5 * r1), (0.10 + 0.9 * l - blade) * l * 0.7);
          d2 = max(abs(q.x) - 0.45 * px - 0.004, max(-q.y, q.y - H));
        } else {                                        // a copse: round heads on a common foot
          float H = 0.08 + 0.10 * r2;
          d = (length((q - vec2(0.0, H * 0.55)) / vec2(0.15, H)) - 1.0) * H + 0.012 * sin(az * 95.0) * step(0.0, q.y);
        }
        float body = clamp(0.5 - d / px, 0.0, 1.0), stem = clamp(0.5 - d2 / px, 0.0, 1.0);
        c = mix(c, mix(leaf, uInk, 0.45), stem); cover = max(cover, stem);
        c = mix(c, mix(leaf, uInk, 0.38 * (1.0 - smoothstep(0.2, 1.3, abs(d / px + 0.6)))), body); cover = max(cover, body);
      }
    }
    col = vec4(mix(col.rgb, c, cover), max(col.a, cover));
  }
  if (el < 0.0) col = vec4(mix(uFoot, col.rgb, col.a * smoothstep(-0.25, 0.0, el)), 1.0);                       // under the horizon line, whatever the map leaves open
  if (col.a < 0.004) discard;
  gl_FragColor = vec4(mix(uFoot, col.rgb, uShow), col.a);
  #include <colorspace_fragment>
}`;
/** How much taller than they stand the hills are drawn: RISE x a / (1 + 1.3 a), in degrees: 0.3 is drawn 1.1, 1 is 2.5, 3 is 3.7. */
const RISE = 5.9;
const LOW = { palms: 1, copses: 2, shore: 3 };

/** @returns {THREE.Mesh} userData.uniforms to set each frame; one draw call, two triangles */
export function createHorizonHills() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const ridges = new Map();   // a city's skyline as a texture, made once
  const ridgeOf = (city) => {
    if (!ridges.has(city)) {
      const t = new THREE.DataTexture(skylineOf(city), 360, 1, THREE.RGBAFormat, THREE.FloatType);
      t.needsUpdate = true;
      ridges.set(city, t);
    }
    return ridges.get(city);
  };
  const uniforms = {
    uHorizon: { value: 0 },
    uBearing: { value: 0 },
    uTanHalf: { value: new THREE.Vector2(0.59, 1 / 3) },
    uShow: { value: 1 },
    uRidge: { value: ridgeOf('rome') },
    uTrees: { value: 0 },
    uLow: { value: 0 },
    uNear: { value: new THREE.Color(HILL_NEAR) },
    uFar: { value: new THREE.Color(HILL_FAR) },
    uFoot: { value: new THREE.Color(SKY_HORIZON) },
    uInk: { value: new THREE.Color(INK) },
  };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, defines: { RISE: RISE.toFixed(2) }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.name = 'horizon-hills';
  mesh.userData.uniforms = uniforms;
  /** The hills round another town (styles.js hills: {near, far, foot, trees, low}); Rome's without. city: whose skyline. */
  mesh.userData.paint = (hills, city = 'rome') => {
    uniforms.uNear.value.set(hills?.near ?? HILL_NEAR);
    uniforms.uFar.value.set(hills?.far ?? HILL_FAR);
    uniforms.uRidge.value = ridgeOf(city);
    uniforms.uTrees.value = hills?.trees ?? 0.3;
    uniforms.uLow.value = LOW[hills?.low] ?? 0;
    uniforms.uFoot.value.set(hills?.foot ?? SKY_HORIZON);
  };
  return mesh;
}

// The sky over the hills, as the look target paints it: a granulated blue wash, deeper where it pooled, and banks of white
// cloud over the hills, left out of the wash: the paper itself, with a crisp dried edge. A bank is a row of round billows on
// an uneven foot, wide or narrow, high or low by a slow noise round the compass (look army round 2: they were one
// loaf-shaped heap in every 15 degrees), and small flat ones float between.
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
// the same, its lattice closing after per cells across (so the sky closes round the compass)
float around(vec2 p, float per) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = mod(i.x, per), b = mod(i.x + 1.0, per);
  return mix(mix(hash2(vec2(a, i.y)), hash2(vec2(b, i.y)), f.x), mix(hash2(vec2(a, i.y + 1.0)), hash2(vec2(b, i.y + 1.0)), f.x), f.y);
}
// how high the bank stands at a direction, degrees; 0 or less: open sky
float bank(float x) { return 4.6 * (around(vec2(x * 0.1, 1.5), 36.0) * 0.72 + around(vec2(x * 0.4, 7.5), 144.0) * 0.28 - 0.40); }
// how far outside the clouds a point of the sky lies, degrees (negative inside); foot: the height of the bank's foot here
float clouds(vec2 q, out float foot) {
  const float STEP = 1.5;                                      // degrees between two billows: 240 round the compass
  float d = 1e3, c0 = floor(q.x / STEP);
  foot = 1.7 + 1.5 * around(vec2(q.x * 0.05, 3.5), 18.0);
  if (q.y < 7.0) for (int i = -3; i <= 3; i++) {              // (no bank reaches higher)
    float c = c0 + float(i), id = mod(c, 240.0), r1 = hash2(vec2(id, 20.0)), r2 = hash2(vec2(id, 31.0));
    float x = (c + 0.2 + 0.6 * r2) * STEP, H = bank(x);
    if (H <= 0.25) continue;
    float r = 0.34 + min(H, 2.6) * (0.42 + 0.34 * r1), f = 1.7 + 1.5 * around(vec2(x * 0.05, 3.5), 18.0);
    d = min(d, length(q - vec2(x, f + max(0.1, H * (0.62 + 0.4 * r2) - r * 0.5))) - r);
    d = min(d, length((q - vec2(x, f + 0.05)) * vec2(0.36, 1.0)) - 0.52 - 0.22 * H);
  }
  // the foot: uneven, flat; and the small flat clouds between and above the banks
  d = max(d, foot - q.y - 0.16 + 0.22 * around(vec2(q.x * 0.6, 2.5), 216.0) + 0.10 * around(vec2(q.x * 2.0, 5.5), 720.0));
  float n = around(vec2(q.x * 0.15, floor(q.y / 1.6) + 40.0), 54.0), y0 = (floor(q.y / 1.6) + 0.5) * 1.6;
  float L = (n - 0.76) * 3.4 * smoothstep(3.6, 5.0, q.y);
  if (L > 0.0) { float e = abs(q.y - y0 - 0.12 * sin(q.x * 0.9 + n * 40.0)) - L * (0.35 + 0.65 * around(vec2(q.x * 1.0, y0), 360.0)); if (e < d) { d = e; foot = y0 - L; } }
  return d + 0.10;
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
  // the wash of the sky: paler to the horizon, run in blooms with a dried edge here and there, the paper's tooth in it
  float bloom = around(q * vec2(0.15, 0.30) + vec2(0.0, 2.0), 54.0) * 0.6 + around(q * vec2(0.5, 0.8) + vec2(0.0, 9.0), 180.0) * 0.4;
  float grain = around(q * 4.0, 1440.0) * 0.35 + around(q * 9.0, 3240.0) * 0.3 + around(q * 17.0, 6120.0) * 0.35 - 0.5;
  float tooth = vnoise(gl_FragCoord.xy * 0.42) * 0.55 + vnoise(gl_FragCoord.xy * 0.19 + 7.0) * 0.45 - 0.5;   // fixed to the sheet
  float deep = smoothstep(1.0, 11.0, el) * 0.50 + 1.2 * (bloom - 0.50) + 0.55 * grain + 0.9 * tooth * smoothstep(0.5, 4.0, el);
  vec3 col = mix(mix(uFar, uPale, smoothstep(0.0, 3.6, el)), uBlue, clamp(deep, 0.0, 1.0));
  // where a second wash was laid over the first: a crisp edge, as it dried
  float wet = bloom + 0.05 * grain, aw = max(fwidth(wet), 1e-4), over_ = smoothstep(-aw, aw, wet - 0.60);
  col = mix(col, uBlue, 0.22 * over_ * smoothstep(3.0, 7.0, el));
  float foot;
  float edge = 0.52 * (billow(q * 0.95) - 0.45) + 0.13 * (billow(q * 2.4 + 5.0) - 0.45);
  float d = clouds(q, foot) + edge * smoothstep(foot - 0.1, foot + 0.6, el);
  float in_ = clamp(0.5 - d / px, 0.0, 1.0);
  // inside: the paper; under the billows and along the foot a second, pale blue-grey wash with its own edge
  float under = 0.62 * (1.0 - smoothstep(0.0, 1.1, el - foot)) + 1.1 * (edge - 0.02) + 0.35 * (bloom - 0.5), au = max(fwidth(under), 1e-4);
  vec3 white = mix(uWhite, uShade, 0.62 * smoothstep(-au, au, under - 0.34) * smoothstep(-0.04, -0.12, d));
  // the sky's pigment dries in a thin line against the white
  float out_ = d / px;
  col *= 1.0 - (1.0 - uLine) * (1.0 - smoothstep(0.7, 2.4, out_)) * (0.35 + 0.65 * bloom) * (0.35 + 0.65 * smoothstep(foot, foot + 0.5, el));
  col *= 1.0 - 0.03 * (1.0 - smoothstep(2.0, 14.0, out_));
  col = mix(col, white * (1.0 + 0.035 * tooth), in_);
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
