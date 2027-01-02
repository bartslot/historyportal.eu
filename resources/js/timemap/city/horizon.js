import * as THREE from 'three';
import { HILL_NEAR, HILL_FAR, SKY_HORIZON, INK, CLOUD_SHADE, CLOUD_WHITE, CLOUD_LINE, SKY, SKY_BLUE } from './palette.js';
import { skylineOf } from './skyline.js';

// The country behind the town, as in the look target: hills in layers of flat wash, each with a crisp dried edge and a thin
// pen line along its ridge. Look army round 2: they are the real ones (skyline.js: for every degree of the compass the angle
// the ground stands above the eye, in three ranges by distance), drawn taller than they stand, the low ones most, as a
// painter does (drawn() below: 0.3 degrees becomes 0.9, 1 becomes 2, 3 becomes 3.7); where the ground has none, none is drawn. There the plain ends in a low broken line of what
// grew on it (styles.js hills.low). One quad drawn in clip space at the far end of the depth range, so the sky is behind it
// and every house and every near hill in front; everything is a function of the compass direction, so it stays put.
//
// Each frame set uniforms: uHorizon (ndc y of the horizon), uBearing (radians, clockwise from north),
// uTanHalf (tan of half the horizontal field of view, the real one, and of half the vertical one of a 36.87 degree lens: with the real
// one the hills shrank to nothing under a wide lens), uWide (how much wider the real lens is than that one), uShow (0..1).

const VERT = /* glsl */`
uniform float uHorizon;
uniform vec2 uTanHalf;
varying vec2 vNdc;
void main() {
  float axis = atan(uHorizon * uTanHalf.y);                              // the horizon's angle above the view axis
  float y = tan(axis + radians(mix(-4.0, 7.5, position.y))) / uTanHalf.y;
  vNdc = vec2(position.x, y);
  gl_Position = vec4(position.x, y, 0.99995, 1.0);
}`;

const FRAG = /* glsl */`
uniform float uHorizon;
uniform float uBearing;
uniform vec2 uTanHalf;
uniform float uWide;
uniform sampler2D uRidge;   // a texel a degree: the far, middle and near range
uniform vec3 uNear;
uniform vec3 uFar;
uniform vec3 uFoot;
uniform vec3 uSea;    // under the horizon, on from where the map leaves off
uniform vec3 uInk;
uniform float uPlain;
uniform float uShow;
uniform float uTrees;   // 0..1: how many trees stand on the nearer hills
uniform float uBare;    // 1: hills of bare salt and red earth (Hormuz): crags, gullies, and rock in bands of red, ochre and white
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
vec3 drawn(float az) { vec3 a = max(ridge(az) - 0.05, vec3(0.0)); return 0.75 * a + 1.5 * (1.0 - exp(-2.0 * a)); }
void main() {
  float az = degrees(uBearing + atan(vNdc.x * uTanHalf.x)) + 360.0;
  float el = degrees(atan(vNdc.y * uTanHalf.y) - atan(uHorizon * uTanHalf.y));      // degrees above the horizon
  float px = max(abs(dFdy(el)), 1e-5);                                                // degrees to a pixel
  vec3 h = drawn(az), slope = drawn(az + 0.6) - drawn(az - 0.6);
  az /= uWide;   // what is drawn on the hills keeps its width on the page under any lens; the hills themselves stand at their true bearings
  // the hand along the ridge: small humps, more of them on a high range; nothing where there is no hill
  float rough = (vnoise(vec2(az * 1.7, 2.0)) - 0.5) * 0.6 + (vnoise(vec2(az * 5.3, 9.0)) - 0.5) * 0.28 + (vnoise(vec2(az * 14.0, 5.0)) - 0.5) * 0.10;
  h += rough * min(h * 0.30, vec3(0.22));
  if (uBare > 0.5) {   // the measured heights are a degree apart; between them these hills are all crags
    float a = 1.0 - abs(2.0 * vnoise(vec2(az * 0.31, 21.0)) - 1.0), b = 1.0 - abs(2.0 * vnoise(vec2(az * 0.83 + 0.25 * a, 27.0)) - 1.0), c = 1.0 - abs(2.0 * vnoise(vec2(az * 2.3, 33.0)) - 1.0);
    h.yz *= 0.80 + 0.27 * smoothstep(0.1, 1.0, a) + 0.17 * b * b + 0.07 * c;
  }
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
    // (round 3: softer. A thin first wash that pales down the slope, over it broad shoulders a shade deeper, hardly any rim)
    float hang = (top - el) / max(top, 0.01);
    vec3 c = mix(base, vec3(1.0), 0.10 + 0.30 * smoothstep(0.05, 0.95, hang)) * (1.0 + 0.06 * grain);
    float shoulder = vnoise(vec2(az * 0.23 + kf * 9.0, 4.0)) * 0.7 + vnoise(vec2(az * 0.9 + kf * 3.0, 6.0)) * 0.3, lie = hang - 0.18 - 0.75 * shoulder, la = max(fwidth(lie), 1e-4);
    c = mix(c, mix(base, vec3(1.0), 0.02), 0.55 * smoothstep(-la, la, -lie));
    c = mix(c, c * vec3(0.925, 0.955, 0.93), second * (0.8 - 0.4 * hang));
    c *= 1.0 - 0.025 * rim * second;
    c = mix(c, vec3(1.0), 0.14 * smoothstep(-aa, aa, 0.30 - fold));
    // the pigment that dried along the ridge
    c *= 1.0 - 0.07 * (1.0 - smoothstep(1.0, 3.2, in_));
    if (uBare > 0.5 && k > 0) {
      // rock laid bare: washes of red and ochre with the white of the salt between them, dragged down the gullies, each with its dried edge
      float run = az * 0.62 + el * (vnoise(vec2(az * 0.5, 41.0)) - 0.5) * 1.6, m = vnoise(vec2(run, el * 0.8 + 5.0)) * 0.6 + vnoise(vec2(run * 2.9 + 3.0, el * 1.7)) * 0.4, ma = max(fwidth(m), 1e-4);
      vec3 rock = mix(vec3(0.80, 0.47, 0.32), vec3(0.62, 0.30, 0.22), 0.35 * smoothstep(-ma, ma, m - 0.30));
      rock = mix(rock, vec3(0.86, 0.63, 0.34), smoothstep(-ma, ma, m - 0.44));
      rock = mix(rock, vec3(0.94, 0.87, 0.77), smoothstep(-ma, ma, m - 0.60));
      c = mix(c, rock, (kf > 1.5 ? 0.62 : 0.4) * (1.0 - 0.45 * hang));
      c *= 1.0 - 0.10 * (1.0 - smoothstep(0.0, 2.0 * ma, min(abs(m - 0.44), abs(m - 0.60))));
      // the shaded side of each crag, and the gullies the pen pulls down from between them
      float g = vnoise(vec2(run * 2.1 + 9.0, el * 0.5)), ga = max(fwidth(g), 1e-4);
      c *= mix(vec3(1.0), vec3(0.86, 0.81, 0.84), smoothstep(-ga, ga, g - 0.56) * (1.0 - 0.7 * hang));
      c = mix(c, uInk, 0.32 * (1.0 - smoothstep(0.4, 2.2, abs(g - 0.56) / ga)) * step(0.42, vnoise(vec2(run * 1.3, el * 2.2 + 50.0))) * (1.0 - smoothstep(0.35, 0.85, hang)));
    }
    // a few fold lines of the pen down the slopes, and trees
    float fy = az * 1.15 + kf * 31.0 + 0.55 * el * (s > 0.0 ? 1.0 : -1.0) + 0.5 * vnoise(vec2(az * 0.8, el * 1.5)), id = floor(fy), r1 = hash2(vec2(id, kf + 3.0));
    float at = (fract(fy) - 0.3 - 0.4 * r1) / max(fwidth(fy), 1e-5);
    float down = (top - el) / max(top, 0.01);
    float stroke = (1.0 - smoothstep(0.3, 1.1, abs(at))) * step(0.6, r1) * smoothstep(0.08, 0.14, down) * (1.0 - smoothstep(0.25 + 0.3 * r1, 0.32 + 0.3 * r1, down));
    float weight = k == 0 ? 0.35 : k == 1 ? 0.7 : 1.0;
    c = mix(c, uInk, 0.09 * stroke * weight * smoothstep(0.35, 0.9, top));
    if (uTrees > 0.0 && k > 0) {
      // woods as the pen sets them down: short scalloped rows of curls lying along the slope, their wash a shade deeper under them
      for (int r = 0; r < 3; r++) {
        float rf = float(r), row = top * (0.80 - 0.26 * rf) + 0.10 * (vnoise(vec2(az * 0.7 + rf * 9.0, kf)) - 0.5);
        float some = smoothstep(0.62 - 0.3 * uTrees, 0.68 - 0.3 * uTrees, vnoise(vec2(az * 0.55 + rf * 23.0, kf * 7.0 + 2.0)));
        float ux = az / 0.16 + rf * 0.4 + kf * 3.0, w = hash2(vec2(floor(ux), rf + 5.0));
        float dome = row + (0.045 + 0.05 * w) * sqrt(max(0.0, 1.0 - pow(2.0 * fract(ux) - 1.0, 2.0)));
        float y = (dome - el) / px, show = some * step(0.2, w) * smoothstep(0.3, 0.6, top);
        c = mix(c, base * vec3(0.86, 0.91, 0.82), show * clamp(y + 0.5, 0.0, 1.0) * (1.0 - smoothstep(0.02, 0.12, row - el)) * 0.6);
        c = mix(c, uInk, show * (1.0 - smoothstep(0.3, 1.0, abs(y))) * 0.16 * weight);
      }
    }
    // the foot of a range pales into the air over the plain
    c = mix(c, uFoot, (k == 0 ? 0.30 : 0.22) * (1.0 - smoothstep(0.0, 0.5, el / max(top, 0.01))));
    // the pen along the ridge: thin and dark, pressed and lifted, here and there broken off
    float press = vnoise(vec2(az * 2.1 + kf * 7.0, 1.0)) * 0.6 + vnoise(vec2(az * 7.0, kf)) * 0.4;
    float line = (1.0 - smoothstep(0.35, 0.95 + 0.5 * press + 0.6 * uBare, abs(in_ - 0.9 - 0.4 * uBare))) * smoothstep(0.40, 0.50, press) * (0.45 + 0.75 * press);
    c = mix(c, uInk, line * (k == 0 ? 0.30 : k == 1 ? 0.46 : 0.58));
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
      float ub = az / 0.13; strip += 0.05 * smoothstep(0.38, 0.5, stand) * open * (0.4 + hash2(vec2(floor(ub), 3.0))) * sqrt(max(0.0, 1.0 - pow(2.0 * fract(ub) - 1.0, 2.0)));
    }
    vec3 g = mix(uNear, uFoot, 0.35);
    float in_ = (strip - el) / px, cover = clamp(in_ + 0.5, 0.0, 1.0);
    vec3 c = mix(g, uInk, 0.30 * (1.0 - smoothstep(0.3, 1.1, abs(in_ - 0.7))) * smoothstep(0.36, 0.5, vnoise(vec2(az * 3.0, 6.0))));
    if (uLow < 2.5) {
      // two rows of crowns: scalloped, the nearer ones darker
      for (int k = 0; k < 2; k++) {
        float kf = float(k), step_ = uLow < 1.5 ? 0.17 : 0.30, u = az / step_ + kf * 0.37, id = floor(u), r1 = hash2(vec2(id, 11.0 + kf)), r2 = hash2(vec2(id, 23.0 + kf));
        if (r1 > 0.8 * some) continue;
        vec2 q = vec2((fract(u) - 0.5 - 0.42 * (r2 - 0.5)) * step_, el - strip);
        float d, d2 = 1e3;
        vec3 leaf = uNear * (k == 0 ? vec3(0.90, 0.95, 0.88) : vec3(0.76, 0.83, 0.68));
        if (uLow < 1.5) {                                // a date palm: a bare stem and a star of drooping fronds
          float H = 0.10 + 0.20 * hash2(vec2(id, 37.0 + kf)); q /= 0.36; q.x -= 0.10 * (r1 - 0.4) * q.y / H;   // 0.36: a palm of 15 m some four km off; at full size they stood there as giants (bart, 2027-01-02)
          vec2 v = q - vec2(0.0, H);
          float a = atan(v.x, v.y), l = length(v), droop = l * l * 2.2;
          v.y += droop; a = atan(v.x, v.y);
          float blade = abs(fract(a / 6.28319 * 9.0 + r2) - 0.5);          // nine fronds round the head
          d = max(l - 0.14 * (0.8 + 0.5 * r1), (0.12 + 0.9 * l - blade) * l * 0.7);
          d2 = max(abs(q.x) - 0.9 * px - 0.004, max(-q.y, q.y - H)) * 0.36; d *= 0.36;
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
  vec3 rest = uFoot;     // what is there where the hills do not show
  if (el < 0.0) {
    // the far shore: a strip of paper, then the sea in a thin wash with a wavering edge (a flat cream band stood between Carthage's sea and its hills)
    float shore = -0.05 - 0.10 * vnoise(vec2(az * 0.9, 12.0)) - 0.05 * vnoise(vec2(az * 4.0, 15.0));
    vec3 under = mix(uFoot, uSea, uPlain > 0.5 ? 1.0 - smoothstep(-2.4, -0.2, el) : clamp((shore - el) / px + 0.5, 0.0, 1.0));   // a plain: the ground's own tone comes up through the air, with no edge
    if (uPlain < 0.5) rest = under;                  // an open sea reaches the horizon from any height (Venice from 200 m: a pale band; Mac, check 68)
    col = vec4(mix(under, col.rgb, col.a * smoothstep(-0.25, 0.0, el)), 1.0);
  }                      // under the horizon line, whatever the map leaves open
  if (col.a < 0.004) discard;
  gl_FragColor = vec4(mix(rest, col.rgb, uShow), col.a);
  #include <colorspace_fragment>
}`;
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
    uTanHalf: { value: new THREE.Vector2(0.59, 1 / 3) }, uWide: { value: 1 },
    uShow: { value: 1 },
    uRidge: { value: ridgeOf('rome') },
    uTrees: { value: 0 },
    uLow: { value: 0 },
    uBare: { value: 0 },
    uNear: { value: new THREE.Color(HILL_NEAR) },
    uFar: { value: new THREE.Color(HILL_FAR) },
    uFoot: { value: new THREE.Color(SKY_HORIZON) },
    uSea: { value: new THREE.Color(SKY_HORIZON) },
    uPlain: { value: 0 },
    uInk: { value: new THREE.Color(INK) },
  };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.name = 'horizon-hills';
  mesh.userData.uniforms = uniforms;
  /** The hills round another town (styles.js hills: {near, far, foot, trees, bare: crags of coloured rock, low, sea: a town whose view ends on open water, plain: on bare land}); Rome's without. city: whose skyline. */
  mesh.userData.paint = (hills, city = 'rome') => {
    uniforms.uNear.value.set(hills?.near ?? HILL_NEAR);
    uniforms.uFar.value.set(hills?.far ?? HILL_FAR);
    uniforms.uRidge.value = ridgeOf(city);
    uniforms.uTrees.value = hills?.trees ?? 0.3;
    uniforms.uLow.value = LOW[hills?.low] ?? 0;
    uniforms.uBare.value = hills?.bare ? 1 : 0;
    uniforms.uFoot.value.set(hills?.foot ?? SKY_HORIZON);
    uniforms.uPlain.value = hills?.plain ? 1 : 0;
    uniforms.uSea.value.set(hills?.sea ?? hills?.plain ?? hills?.foot ?? SKY_HORIZON);
  };
  return mesh;
}

// The sky over the hills, as the look target paints it: a granulated blue wash, deeper where it pooled, and a few heaps of
// white cloud left out of the wash: the paper itself, with a crisp dried edge on top and a thin blue-grey shade underneath.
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
uniform vec4 uClear;   // where the town keeps its sky open: compass degrees and how far to either side (0: nowhere), twice
bool openSky(float x, float w) {
  vec2 off = abs(mod(x - uClear.xz + 180.0, 360.0) - 180.0);
  return (uClear.y > 0.0 && off.x < uClear.y + w) || (uClear.w > 0.0 && off.y < uClear.w + w);
}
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
// The clouds (round 3: they were a row of like bumps on one line). A few heaps to the compass, one to a stretch of HEAP
// degrees at most, each its own width, height and place: wide billows leaning on each other, the biggest off its middle,
// small ones trailing out to its ends; and higher up, rarer, long thin ones. Gives how far outside the nearest billow a
// point of the sky lies, degrees (negative inside); lit: where on that billow it is, up and to the light over nought;
// foot: how high over the heap's own foot it lies.
const float HEAP = 24.0;
float clouds(vec2 q, out float lit, out float foot) {
  float d = 1e3, mass = 0.0; lit = 0.0; foot = 1.0;
  for (int k = 0; k < 2; k++) {
    float kf = float(k), wide = k == 0 ? HEAP : 40.0, many = 360.0 / wide, c0 = floor(q.x / wide);
    if (k == 1 && q.y < 7.0) continue;
    for (int i = -1; i <= 1; i++) {
      float c = c0 + float(i), id = mod(c, many) + kf * 50.0, r1 = hash2(vec2(id, 20.0)), r2 = hash2(vec2(id, 31.0)), r3 = hash2(vec2(id, 47.0)), r4 = hash2(vec2(id, 59.0));
      if (r1 > (k == 0 ? 0.80 : 0.55)) continue;
      float W = k == 0 ? 8.0 + 15.0 * r2 : 7.0 + 9.0 * r2, H = k == 0 ? 2.2 + 3.8 * r3 * (0.5 + 0.5 * r2) : 0.7 + 0.8 * r3;
      W = min(W, H * (k == 0 ? 4.4 : 9.0));      // no wider than its billows reach each other: no row of loose puffs
      float x0 = (c + 0.25 + 0.5 * r4) * wide, y0 = k == 0 ? 1.5 + 2.8 * hash2(vec2(id, 71.0)) : 9.0 + 7.0 * r3, crest = 0.3 + 0.4 * hash2(vec2(id, 83.0));
      if (openSky(x0, W * 0.5)) continue;   // behind a lighthouse or a dome the sky stays blue: white on white it was lost
      if (abs(q.x - x0) > W * 0.5 + H + 1.0 || q.y > y0 + H * 1.5 + 1.0 || q.y < y0 - 1.0) continue;
      for (int j = 0; j < 9; j++) {
        float jf = float(j), h = hash2(vec2(id, 100.0 + jf)), g = hash2(vec2(id, 130.0 + jf)), u = (jf + 0.5 + 0.7 * (h - 0.5)) / 9.0;
        float t = u < crest ? u / crest : (1.0 - u) / (1.0 - crest), body = pow(clamp(t, 0.0, 1.0), 0.8);
        float r = H * (0.22 + 0.36 * body * (0.65 + 0.7 * g)), y = y0 + r * 0.45 + H * 0.46 * body * (0.3 + 0.9 * h);
        vec2 v = (q - vec2(x0 + (u - 0.5) * W, y)) * vec2(k == 0 ? 0.82 : 0.42, 1.0);
        float e = length(v) - r;
        float w = exp(-6.0 * e / H) * exp(-1.5 * kf); mass += w; lit += w * (0.75 * v.y - 0.5 * v.x) / r;   // blended: no seam where two billows meet
        if (e < d) { d = e; foot = (q.y - y0) / H; }
      }
    }
  }
  lit /= max(mass, 1e-6);
  return mass > 0.0 ? d : 1e3;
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
  // look5/drawn: three washes one over the other, each a shape of its own with the edge it dried to; here and there that edge was
  // wetted again and lets go, and low down the first one leaves streaks of bare paper
  float shape = bloom + 0.10 * (around(q * vec2(1.3, 2.6) + 31.0, 468.0) - 0.5) + 0.045 * (around(q * vec2(4.0, 6.0) + 3.0, 1440.0) - 0.5);
  float keepE = smoothstep(0.40, 0.56, around(q * vec2(0.3, 0.5) + 40.0, 108.0));
  float aw = max(fwidth(shape), 1e-4), high = smoothstep(0.5, 9.0, el), deep = 0.16 * high;
  float rims = 0.0;
  for (int i = 0; i < 3; i++) {
    float at = (i == 0 ? 0.40 : i == 1 ? 0.515 : 0.62) + 0.10 * (1.0 - high), e = shape - at;
    float crisp = smoothstep(-aw, aw, e), wetE = smoothstep(-0.05, 0.07, e);
    deep += (i == 0 ? 0.26 : 0.21) * mix(wetE, crisp, 0.25 + 0.75 * keepE) * (1.0 - 0.35 * smoothstep(0.02, 0.12, e));
    rims += crisp * (1.0 - smoothstep(1.2 * aw, 3.4 * aw, e)) * keepE;
  }
  deep = deep * mix(0.45, 1.25, high) + (0.30 * grain + 0.55 * tooth) * smoothstep(0.5, 4.0, el) + 0.10 * rims * high;
  vec3 col = mix(mix(uFar, uPale, smoothstep(0.0, 3.6, el)), uBlue, clamp(deep, 0.0, 1.0));
  float foot, lit;
  float edge = 0.42 * (billow(q * 0.85) - 0.45) + 0.16 * (billow(q * 2.1 + 5.0) - 0.45) + 0.05 * (around(q * 7.0, 2520.0) - 0.5);
  float d = clouds(q, lit, foot);
  d += edge * smoothstep(-0.05, 0.25, foot);
  // the edge is crisp on top and lets go at the foot, where the cloud thins into the air
  // (look5: the foot too is an edge: long level bites of the sky into the white, not a fade)
  float under_ = foot - 0.09 + 0.26 * (around(q * vec2(0.45, 1.6) + 30.0, 162.0) - 0.5) + 0.10 * (around(q * vec2(1.9, 5.0) + 12.0, 684.0) - 0.5) + 0.15 * (bloom - 0.5);
  float uw = max(fwidth(under_), 1e-4);
  float in_ = clamp(0.5 - d / px, 0.0, 1.0) * smoothstep(-uw, uw, under_);
  // inside: the paper; thin blue-grey washes on the side away from the light and under the billows, flat, each with its own edge
  float away = -lit + 0.9 * (edge + 0.02) + 0.5 * (bloom - 0.5) + 0.35 * (1.0 - smoothstep(0.0, 0.5, foot)) + 0.16 * (around(q * vec2(3.0, 5.0) + 8.0, 1080.0) - 0.5), au = max(fwidth(away), 1e-4);
  float deepIn = smoothstep(0.0, -1.6 * px, d + 0.10 + 0.12 * (around(q * 1.7 + 50.0, 612.0) - 0.5));
  float s1 = smoothstep(-au, au, away - 0.06), s2 = smoothstep(-au, au, away - 0.40);
  vec3 white = mix(uWhite, uShade, (0.34 * s1 * (1.0 - 0.45 * smoothstep(0.06, 0.32, away)) + 0.12 * s1 * (1.0 - smoothstep(1.5 * au, 4.0 * au, away - 0.06))) * deepIn);
  white = mix(white, uShade * vec3(0.96, 0.975, 1.0), (0.42 * s2 + 0.15 * s2 * (1.0 - smoothstep(1.5 * au, 4.0 * au, away - 0.40))) * deepIn);
  // the sky's pigment dries in a thin line against the white
  float out_ = d / px;
  col *= 1.0 - (1.0 - uLine) * (1.0 - smoothstep(0.7, 2.4, out_)) * (0.25 + 0.75 * bloom) * smoothstep(0.02, 0.30, foot);
  col *= 1.0 - 0.03 * (1.0 - smoothstep(2.0, 14.0, out_)) * smoothstep(0.0, 0.3, foot);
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
    uTanHalf: { value: new THREE.Vector2(0.59, 1 / 3) }, uWide: { value: 1 },
    uShow: { value: 1 },
    uShade: { value: new THREE.Color(CLOUD_SHADE) },
    uBlue: { value: new THREE.Color(SKY_BLUE) },
    uPale: { value: new THREE.Color(SKY) },
    uWhite: { value: new THREE.Color(CLOUD_WHITE) },
    uFar: { value: new THREE.Color(SKY_HORIZON) },
    uLine: { value: new THREE.Color(CLOUD_LINE) },
    uClear: { value: new THREE.Vector4() },
  };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG, transparent: true, depthTest: true, depthWrite: false }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -11;
  mesh.name = 'clouds';
  mesh.userData.uniforms = uniforms;
  mesh.userData.paint = (hills) => uniforms.uClear.value.set(...[...(hills?.open ?? []), 0, 0, 0, 0].slice(0, 4));
  return mesh;
}

// Look6: the country between the last houses and the hills, seen from high over a town (Rome's Circus view, 240 m up): there the
// map's own haze lay as a flat cream and ochre band right across. Fields in thin washes with dried edges, rows of trees and hedges in
// broken pen, closer together and paler the further off. Over the map's ground, under every house; nothing of it is a real field.
const PLAIN_FRAG = /* glsl */`
uniform float uHorizon;
uniform float uBearing;
uniform vec2 uTanHalf;
uniform float uWide;
uniform float uShow;
uniform float uDeep;     // the row of fields at which the town begins (plainDepth)
uniform vec3 uNear;
uniform vec3 uFoot;
uniform vec3 uInk;
varying vec2 vNdc;
float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  float az = (degrees(uBearing + atan(vNdc.x * uTanHalf.x)) + 360.0) / uWide;
  float el = -degrees(atan(vNdc.y * uTanHalf.y) - atan(uHorizon * uTanHalf.y));   // degrees under the horizon
  if (el < -0.05 || el > 8.0) discard;
  // rows of fields: each about 1.4 times as near as the last, their borders bending
  float lie = log(max(el, 0.12) / 0.12) / 0.34 + 0.9 * (vnoise(vec2(az * 0.16, 3.0)) - 0.5) + 0.5 * (vnoise(vec2(az * 0.6, el * 0.8)) - 0.5);
  float row = floor(lie), fr = fract(lie), afr = max(fwidth(lie), 1e-4);
  float wide = 0.9 + 0.42 * row, u = az / wide + hash2(vec2(row, 7.0)) * 9.0 + 0.45 * (fr - 0.5) * (hash2(vec2(row, 2.0)) - 0.5), cell = floor(u), fu = fract(u), afu = max(fwidth(u), 1e-4);
  float r = hash2(vec2(cell, row)), r2 = hash2(vec2(cell + 31.0, row));
  vec3 c = r < 0.38 ? vec3(0.845, 0.870, 0.735) : r < 0.66 ? vec3(0.945, 0.895, 0.760) : r < 0.84 ? vec3(0.900, 0.900, 0.800) : vec3(0.800, 0.840, 0.700);
  c *= 1.0 + 0.05 * (vnoise(vec2(az * 3.0, el * 9.0)) - 0.5);
  float edge = min(min(fr, 1.0 - fr) / afr, min(fu, 1.0 - fu) / afu);
  c *= 1.0 - 0.05 * (1.0 - smoothstep(1.0, 3.5, edge));                          // where the wash dried
  float hedge = (1.0 - smoothstep(0.4, 1.3, min(fr / afr, fu / afu))) * smoothstep(0.42, 0.55, vnoise(vec2(az * 1.7 + row, row * 3.0)));
  // trees along some of the borders: a row of small domes on their line
  float un = u * (5.0 + floor(4.0 * r2)), dome = fr / afr - (1.2 + 2.6 * min(1.0, el / 3.0)) * sqrt(max(0.0, 1.0 - pow(2.0 * fract(un) - 1.0, 2.0))) * step(0.25, hash2(vec2(floor(un), row)));
  float wood = step(0.55, r2) * (1.0 - smoothstep(-0.5, 0.5, dome));
  c = mix(c, vec3(0.62, 0.69, 0.52), 0.8 * wood);
  c = mix(c, uInk, 0.30 * hedge * smoothstep(0.3, 2.0, el));
  float air = 1.0 - smoothstep(0.0, 3.4, el);                                    // the air over the plain, to the hills' foot
  c = mix(c, mix(uNear, uFoot, 0.55), 0.10 + 0.72 * air);
  gl_FragColor = vec4(c, uShow * smoothstep(-0.05, 0.02, el) * smoothstep(-0.03, 0.03, uDeep - 0.9 * r2 - lie));
  #include <colorspace_fragment>
}`;

/** How far down the picture the fields may come, in rows, for an eye `height` metres up: to TOWN_M from it and no nearer, or they lie over the town. */
const TOWN_M = 3600;
export const plainDepth = (height) => Math.log(Math.max(0.12, (Math.atan(height / TOWN_M) * 180) / Math.PI) / 0.12) / 0.34;

/** The country under the hills for a view from high up: uShow 0 leaves it out. One draw call, two triangles. */
export function createFarPlain() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const uniforms = {
    uHorizon: { value: 0 }, uBearing: { value: 0 }, uTanHalf: { value: new THREE.Vector2(0.59, 1 / 3) }, uWide: { value: 1 }, uShow: { value: 0 }, uDeep: { value: 10 },
    uNear: { value: new THREE.Color(HILL_NEAR) }, uFoot: { value: new THREE.Color(SKY_HORIZON) }, uInk: { value: new THREE.Color(INK) },
  };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: CLOUD_VERT, fragmentShader: PLAIN_FRAG, transparent: true, depthTest: false, depthWrite: false }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -9;
  mesh.name = 'far-plain';
  mesh.userData.uniforms = uniforms;
  return mesh;
}
