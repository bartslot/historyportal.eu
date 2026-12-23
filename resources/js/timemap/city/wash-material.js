import * as THREE from 'three';
import { WALL_LOOK_FN, WALL_LOOK_MAIN, WASH_LOOK_FN, WASH_LOOK_MAIN, washLookUniform } from './wash-look.js';
import { HAZE, PAINT_LIGHT, PAPER_WASH, PIGMENT_POOL, SHADE_WARM, sunDir } from './palette.js';
import { DETAIL_GLSL, detailUniforms } from './detail-marks.js';

// The watercolour wash for everything generated: houses, roofs, kit pieces, trees. One ShaderMaterial,
// opaque, depth write on, so no sorting and no alpha. Colours come in as vertex colours (linear, as three
// converts hex), times the instance colour on instanced pieces, and the shader adds, in linear space:
//   - flat normals from screen derivatives of the world position (sign-checked against the stored
//     normal, so it is outward whatever the projection does),
//   - three soft light steps from the sun; shade is WARM and only a little darker, as in the look target
//     (shaded plaster #f9e0bb against #fcf1df lit); the cool grey belongs to cast shadows on the ground,
//   - painted shadow from the per-vertex `shade` (0..1) attribute, the same warm shade,
//   - a little pooling of pigment at the foot of walls from the `height` attribute (metres above the ground),
//   - the neighbourhood drift of map-landmarks.js, from world x, y, z,
//   - the ROOF FIELD on vertices marked `mat` = 1: rounded tile courses drawn in roof-local metres (`ruv`:
//     x along the eave, y up the slope from the eave, in 1/64 m), every TILE_W across and TILE_COURSE up.
//     It fades out by its size on screen (a course under about 2.5 px is gone), so far roofs stay calm,
//   - haze by distance in METRES (uMPerW turns clip w into metres): full colour to uHaze.x, pale haze by uHaze.y,
//   - a screen-hash dither fade-in driven by uFade (0 = nothing, 1 = fully there).
// It ends with colorspace_fragment, so the canvas gets sRGB exactly as the landmarks' Lambert material does.

const v3 = (a) => `vec3(${a.map((x) => x.toFixed(3)).join(', ')})`;
const WASH = 0.045;
const POOL = 0.06;
/** Roof tile module in metres: the target's tile is about 0.45 m across (step 4 review); a touch more so it reads. */
export const TILE_W = 0.48;
export const TILE_COURSE = 0.42;
/** The roof field's course: a tile shows this much of its length (step 6: shorter, so a near roof reads as the target's fine rows). */
export const FIELD_COURSE = 0.52;
/** The relief of a near roof tile (metres): the round of the barrel, and the step where one tile lies over the next. */
export const TILE_ROUND = 0.15;
export const TILE_LIP = 0.045;
/** `ruv` is stored in 1/RUV_Q metres, so it packs into 16 bits. */
export const RUV_Q = 64;
/** Values of the `mat` attribute. */
export const MAT = { plaster: 0, roof: 1, timber: 2, stone: 3, foliage: 4, cover: 5, band: 6, window: 7, opening: 8, outline: 9, outlineTri: 10, garden: 11, tomb: 12, tombRound: 13 };   // band: the shadow under an eave (hatched near); window: a painted window (ruv 0..1 across it); opening: a painted door or arch
// tomb, tombRound (12-23, the Via Appia's monuments, tombs.js): stone washed and hatched as the town's walls are (ruv.x: metres
// round the monument's outline, so the strokes hold still), the shade side cross-hatched; a round one is shaded round and
// the pen runs down its silhouette

/** Metres from the eye: haze starts and is complete; ink starts to go and is gone (plan 5.3). */
export const HAZE_M = [650, 3600];   // step 6: the far town keeps its colour longer, as the target's does
export const INK_FADE_M = [500, 1300];

/**
 * Fade distances for a camera whose centre point is `centreM` metres from the eye. Close in they are the
 * fixed metres above; far out (a map view from kilometres up) they scale with the camera, so the whole
 * town is never inside the haze.
 */
export const fadeRanges = (centreM) => ({
  haze: [Math.max(HAZE_M[0], centreM * 1.3), Math.max(HAZE_M[1], centreM * 3.0)],
  ink: [Math.max(INK_FADE_M[0], centreM * 1.2), Math.max(INK_FADE_M[1], centreM * 2.6)],
});

/** Look army LIGHT: one switch for every town and landmark on the map (window.__paintLight in the look test, to compare). */
const PAINT_U = { value: PAINT_LIGHT.on };
if (typeof window !== 'undefined' && /[?&]lookTest=street\b/.test(window.location?.search ?? '')) window.__paintLight = PAINT_U;

/** Uniforms shared by wash and ink materials. Set uCenterW, uMPerW, uHaze, uInkFade, uPx, uResolution, uFade every frame. */
export const createCityUniforms = () => ({
  uCenterW: { value: 1e9 },                          // clip-space w of the map centre on the ground
  uMPerW: { value: 0 },                              // metres per unit of clip w; 0 = no haze, no ink fade
  uHaze: { value: new THREE.Vector2(...HAZE_M) },
  uInkFade: { value: new THREE.Vector2(...INK_FADE_M) },
  uPlainTile: { value: 0 },   // 1: small flat tiles in straight, staggered rows (Paris), not Rome's barrels
  uInkAir: { value: new THREE.Vector3(120, 800, 0) },   // Rome 0: its pen stays as it is; the towns of styles.js thin out
  uPx: { value: 1 },                                 // ink width scale in CSS-ish pixels
  uResolution: { value: new THREE.Vector2(1, 1) },   // drawing buffer size in pixels
  uFade: { value: 1 },                               // dither fade-in 0..1
  uSunDir: { value: sunDir() },
  uHazeCol: { value: new THREE.Color(HAZE) },
  uShadeMul: { value: shadeMultiplier() },
  uNearFlags: { value: null },                       // one texel per house: 255 = drawn by the near ring instead
  uGroundY: { value: null },                         // one texel per house (float): its ground in local metres, for uRise in the ink
  uRise: { value: 1 },
  uDeep: { value: 0 },                               // (step 15: 0 until the map says the terrain hides them) 1: the walls' deep feet reach down (terrain drawn in depth with the houses); 0: the plain skirt
  uFlat: { value: new THREE.Vector2(PAPER_WASH.lift, PAPER_WASH.sat) },   // the flat look: light let through the pigment, and how much colour it keeps
  uWashLook: { value: washLookUniform() },          // look/wash: the hand-laid wash (wash-look.js WASH_LOOK)
  uPaint: PAINT_U,                                   // look army LIGHT: 1 a painter's light (palette.js PAINT_LIGHT), 0 the old shading
  ...detailUniforms(null),                           // detail-marks.js: cracks, bare patches, streaks, quoins (Rome's; a town sets its own)
  uEye: { value: new THREE.Vector3(0, 1e6, 0) },     // the eye in the group's local metres (map-landmarks.js), for the foliage's outline                               // 0..1: how far the houses have risen out of the 2D plan (their ground stays put)
});

/** What full shade multiplies a colour by: SHADE_WARM, read as a filter (white paper in shade). */
export function shadeMultiplier(hex = SHADE_WARM) {
  const c = new THREE.Color(hex);   // linear
  return new THREE.Vector3(c.r, c.g, c.b);
}

const VERT = /* glsl */`
attribute float height;
attribute float shade;
attribute float mat;
attribute vec2 ruv;
#ifdef VARIANTS
attribute float vid;       // which crown variant a vertex belongs to
attribute float iVariant;  // which variant an instance wears
#endif
#ifdef HIDE_NEAR
attribute float hid;       // index of the house a vertex belongs to
uniform sampler2D uNearFlags;
#endif
varying vec3 vColor;
varying vec3 vWorld;
varying vec3 vHint;
varying float vHeight;
varying float vShade;
varying float vMat;
varying vec2 vRuv;
varying float vW;
uniform float uRise;
uniform float uDeep;
void main() {
  vec3 p = position;
  vec3 n = normal;
  vec2 uv2 = ruv / ${RUV_Q.toFixed(1)};
  vColor = color;
  #ifdef USE_INSTANCING
    p = (instanceMatrix * vec4(p, 1.0)).xyz;
    n = mat3(instanceMatrix) * n;
    uv2 *= vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[2].xyz));   // a stretched run keeps its joints in metres
  #endif
  #ifdef USE_INSTANCING_COLOR
    vColor *= instanceColor.rgb;
  #endif
  // rising out of the plan: each house (or tree) grows up from its own ground, which stays on the draped plan
  #ifdef USE_INSTANCING
    float g0 = instanceMatrix[3][1];
  #else
    float g0 = p.y - max(height, 0.0);
  #endif
  if (uRise < 0.9999) p.y = g0 + (p.y - g0) * uRise;   // risen, the sum is left alone: its rounding put coplanar quads at odds
  // a wall's deep foot (negative height: how far under its plain foot, house-kit.js): down to the lowest ground the map may
  // drape there, hidden by the terrain where it is finer; with the depth cleared under the town it stays at the plain foot
  if (height < 0.0) p.y -= height * (1.0 - uDeep);
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorld = wp.xyz;
  vHint = mat3(modelMatrix) * n;
  vHeight = max(height, 0.0);
  vShade = shade;
  vMat = mat;
  vRuv = uv2;
  gl_Position = projectionMatrix * viewMatrix * wp;
  #ifdef VARIANTS
    if (abs(vid - iVariant) > 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);   // not this instance's crown: off screen
  #endif
  #ifdef HIDE_NEAR
    if (texelFetch(uNearFlags, ivec2(int(hid + 0.5), 0), 0).r > 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  #endif
  vW = gl_Position.w;
}`;

const FRAG = /* glsl */`
uniform float uMPerW;
uniform vec2 uHaze;
uniform float uFade;
uniform vec3 uSunDir;
uniform vec3 uHazeCol;
uniform vec3 uShadeMul;
uniform vec3 uEye;
uniform vec2 uFlat;
// look army LIGHT (palette.js PAINT_LIGHT): a painter's light, mixed in by uPaint
uniform float uPaint;
const vec3 PL_SHADE = ${v3(PAINT_LIGHT.shade)};
const vec3 PL_CAST = ${v3(PAINT_LIGHT.cast)};
const vec3 PL_SUN = ${v3(PAINT_LIGHT.sun)};
const float PL_PAPER = ${PAINT_LIGHT.paper.toFixed(3)};
const vec2 PL_FOOT = vec2(${PAINT_LIGHT.foot.m.toFixed(3)}, ${PAINT_LIGHT.foot.depth.toFixed(3)});
const vec2 PL_AIR = vec2(${PAINT_LIGHT.air[0].toFixed(1)}, ${PAINT_LIGHT.air[1].toFixed(1)}) / ${HAZE_M[0].toFixed(1)};   // times uHaze.x
varying vec3 vColor;
varying vec3 vWorld;
varying vec3 vHint;
varying float vHeight;
varying float vShade;
varying float vMat;
varying vec2 vRuv;
varying float vW;

float drift(vec3 q) {
  return sin(q.x * 0.045 + sin(q.z * 0.03) * 2.1) * 0.5
       + sin(q.z * 0.052 + q.y * 0.04 + 1.7) * 0.35
       + sin((q.x + q.z) * 0.11 + 0.6) * 0.15;
}
// step 10: a hash without sin: fract(sin(x) * 43758) of a large x (world metres times a few per metre run into the
// thousands) has no float precision left and turns into noise from pixel to pixel; the near plaster's trowel and
// mottling then broke up into dotted streaks (Mac step 9: "stippling"). This one stays exact at any coordinate here.
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
${WASH_LOOK_FN}
${WALL_LOOK_FN}
${DETAIL_GLSL}
// ---- the relief of a near roof ----------------------------------------------------------------------------
// Barrel tiles as a height field over the slope (t: x in tiles along the eave, y in courses up the slope), so the eye's
// ray can be marched into it: the rounds hide the channels behind them and every lower end stands out as an arc.
const float POOL_M = ${PIGMENT_POOL.size.toFixed(2)};   // pigment pooling (palette.js)
const float POOL_LIFT = ${PIGMENT_POOL.lift.toFixed(3)};
const float POOL_TONE_WALL = ${PIGMENT_POOL.toneWall.toFixed(3)};
const float POOL_TONE_ROOF = ${PIGMENT_POOL.toneRoof.toFixed(3)};
const float POOL_DEEP = ${PIGMENT_POOL.deep.toFixed(3)};
uniform float uPlainTile;
const float ROUND = ${TILE_ROUND.toFixed(3)};
const float LIP = ${TILE_LIP.toFixed(3)};
// which tile lies at t (its column and course), and where in it: q.x -0.5..0.5 across, q.y 0 at its lower end
vec2 tileAt(vec2 t, out vec2 q) {
  float c = floor(t.x + 0.5);
  float r1 = hash(vec2(c, 3.1));
  float y = t.y + 0.16 * (r1 - 0.5);                       // no two columns laid quite alike
  float r = floor(y);
  q = vec2(t.x - c, y - r);
  return vec2(c, r);
}
float tileHeight(vec2 t) {
  vec2 q; vec2 id = tileAt(t, q);
  vec3 k = vec3(hash(id + 1.3), hash(id + 8.9), hash(id + 23.1));
  // a chipped lower end: a bite out of one corner, the tile below shows through
  float bite = k.x > 0.90 ? 0.2 * smoothstep(0.26, 0.05, abs(q.x - 0.7 * (k.y - 0.5))) * (0.75 + 0.25 * sin(q.x * 23.0 + k.y * 40.0)) : 0.0;
  if (q.y < bite) { q.y += 1.0; k = k.yzx; }
  float x = q.x + 0.05 * (k.y - 0.5) * (1.0 - q.y);        // a tile lies a little askew
  float hw = mix(0.485, 0.425, q.y);                       // and narrows to its upper end
  float b = 1.0 - (x * x) / (hw * hw);
  return (b > 0.0 ? ROUND * sqrt(b) : 0.0) + LIP * (1.0 - q.y) - 0.022 * k.z;
}
// a crack: a kinked line across the tile, how near to it in tile units (1 = far)
float tileCrack(vec2 id, vec2 q) {
  float k = hash(id + 51.3);
  if (k < 0.86) return 1.0;
  float a = (hash(id + 2.9) - 0.5) * 2.2;
  float y0 = 0.25 + 0.5 * hash(id + 31.7);
  float bend = 0.09 * (vnoise(vec2(q.x * 5.0 + 3.0, k * 91.0)) - 0.5) + 0.018 * (vnoise(vec2(q.x * 17.0 + 3.0, k * 37.0)) - 0.5);
  float d = abs((q.y - y0 - a * q.x - 2.0 * bend) / sqrt(1.0 + a * a));
  float from = k > 0.94 ? -0.6 : -0.05;                     // some run right across, some in from one side
  return q.x * (hash(id + 77.0) > 0.5 ? 1.0 : -1.0) > from ? d : 1.0;
}
// where the ray that meets the slope at t0 lands on the tiles, and what is painted there. dir: tiles travelled per metre
// of depth; L: the sun, both in the slope's own frame; fw: tiles to a pixel; base: the roof's own wash
vec3 tileRelief(vec2 t0, vec2 dir, vec3 L, vec2 perM, vec2 fw, vec3 base) {
  const float DEEP = ROUND + LIP;
  const int STEPS = 18;
  float dz = DEEP / float(STEPS), z = DEEP;
  vec2 p = t0;
  float was = 1.0, graze = 1.0;                                       // how close the ray passed over a round before it landed
  for (int i = 0; i < STEPS; i++) {
    float over = z - tileHeight(p);
    if (over <= 0.0) break;
    if (over > was) graze = min(graze, was);
    was = over;
    z -= dz; p += dir * dz;
  }
  float lo = 0.0, hi = dz;                                            // and halve the last step to the surface
  for (int i = 0; i < 4; i++) {
    float m = 0.5 * (lo + hi);
    if (tileHeight(p - dir * m) >= z + m) lo = m; else hi = m;
  }
  p -= dir * lo; z += lo;
  float h0 = tileHeight(p);
  float cliff = smoothstep(0.008, 0.02, h0 - z);                      // on the cut face of a lower end, not on its back
  vec2 q; vec2 id = tileAt(p, q);
  vec3 k = vec3(hash(id + 13.7), hash(id + 29.3), hash(id + 44.9));

  // light on the round, in soft steps as a wash is laid
  float x2 = clamp(q.x / 0.47, -0.96, 0.96);
  vec3 nT = normalize(vec3(ROUND * x2 / (0.47 * ${TILE_W.toFixed(2)} * sqrt(1.0 - x2 * x2)), LIP * perM.y, 1.0));
  float lit = dot(nT, normalize(L));
  vec2 sd = L.xy * perM / L.z;
  float shadow = 0.0;
  for (int i = 1; i <= 5; i++) {
    float up = 0.03 * float(i);
    shadow = max(shadow, smoothstep(0.0, 0.03, tileHeight(p + sd * up) - max(h0, z) - up));
  }
  float depth = 1.0 - clamp(z / DEEP, 0.0, 1.0);                      // 0 on a crown, 1 down in a channel

  // the clay: each tile its own firing, from pale peach to brick red, with a mottle of its own
  vec3 clay = base;
  clay *= 0.98 + 0.26 * k.x;
  clay *= mix(vec3(1.08, 0.97, 0.86), vec3(1.05, 1.06, 1.02), k.y);
  float lay = 0.5 * (vnoise(id * vec2(0.23, 0.31) + 5.0) - 0.5);                         // they gather in patches: a repair, a bleached stretch
  k.z = clamp(k.z + lay, 0.0, 1.0);
  clay = mix(clay, clay * vec3(0.92, 0.72, 0.63), smoothstep(0.80, 0.92, k.z));          // about one in six, fired red
  clay = mix(clay, clay * vec3(1.08, 1.17, 1.24), smoothstep(0.20, 0.08, k.z));          // one in seven, bleached
  vec2 gq0 = q * vec2(${TILE_W.toFixed(2)}, ${FIELD_COURSE.toFixed(2)}) + id * 3.7;
  float mott = vnoise(gq0 * 9.0) * 0.6 + vnoise(gq0 * 23.0) * 0.4 - 0.5;
  clay *= 1.0 + 0.22 * mott;
  clay *= 1.0 - 0.16 * smoothstep(0.55, 1.0, q.y);                    // dirt washed down against the tile above

  // 12-21 flat look (Astra: "each tile catches light like a little plastic cylinder"): about half the light and shade on the
  // rounds it had, so the pen's arcs and the clay's firing carry the tiles, not the light (Bart 12-21 still wants each tile to read)
  float dark = 0.2 * (1.0 - smoothstep(0.30, 0.92, lit)) + 0.24 * shadow;
  vec3 c3 = clay * mix(vec3(1.0), vec3(0.58, 0.42, 0.36), clamp(dark * 1.7, 0.0, 1.0));
  c3 *= 1.0 + 0.04 * smoothstep(0.86, 0.99, lit) * (1.0 - shadow);     // the light on the round
  c3 = mix(c3, clay * vec3(0.30, 0.19, 0.15), 0.6 * smoothstep(0.62, 0.95, depth));   // the channel
  vec3 pen3 = vec3(0.075, 0.042, 0.028);
  float mPx = ${TILE_W.toFixed(2)} * fw.x;                                   // metres to a pixel
  float edge = 1.0 - smoothstep(0.6 * mPx, 1.9 * mPx, graze);        // just past the back of a round: its outline
  float penSee = smoothstep(5.0, 12.0, min(1.0 / fw.x, 1.4 / fw.y));
  c3 = mix(c3, pen3, mix(0.82, 0.96, penSee) * max(cliff, 0.9 * edge));   // the arc of each lower end, in ink (12-21 flat look: the pen draws the tiles now the light does less, 0.55)
  float px = 1.0 / max(fw.x, fw.y);
  float cr = tileCrack(id, q);
  c3 = mix(c3, pen3, (0.45 + 0.3 * k.x) * smoothstep(16.0, 34.0, px) * (1.0 - smoothstep(0.25, 0.7 + 0.5 * k.y, cr * px)));
  return c3;
}
void main() {
  if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;

  vec3 fn = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(fn, vHint) < 0.0) fn = -fn;
  bool leaf = abs(vMat - 4.0) < 0.5;
  // foliage is shaded round, from its stored (smooth, ball-shaped) normals, not by facet: a drawn crown, not a gem
  if (leaf) fn = normalize(vHint);
  bool tomb = vMat > 11.5 && vMat < 13.5;
  bool roundT = abs(vMat - 13.0) < 0.5;
  if (roundT) fn = normalize(vHint);   // a drum: its stored normals run round it

  float d = dot(fn, normalize(uSunDir));
  float s1 = smoothstep(-0.3, 0.1, d);       // the sun stands at 50 degrees: a wall that looks north or west is lit
  float s2 = smoothstep(0.15, 0.42, d);
  float unlit = 1.0 - mix(mix(0.0, 0.55, s1), 1.0, s2);
  if (leaf) unlit = 1.0 - smoothstep(-0.35, 0.55, d);       // one soft fall of light over each lobe
  // LIGHT: a painter puts a face in one of three values, not a tone for every angle: lit (turned to the sun), a half step
  // where it turns away, and shade. Each step has a narrow soft edge (a drum or a dome still turns). Further off the steps
  // flatten (aerial perspective: the far town has less contrast than the near street).
  float airP = uMPerW > 0.0 ? smoothstep(PL_AIR.x * uHaze.x, PL_AIR.y * uHaze.x, vW * uMPerW) : 0.0;
  if (!leaf) {
    float soft = roundT ? 0.12 : 0.03;
    // four bands of the sun's angle, three values and a deeper one: two faces of a house that both turn from the sun are
    // still told apart, as a painter always parts two sides of a block
    float unlitP = 1.0 - 0.3 * smoothstep(-0.4 - soft, -0.4 + soft, d) - 0.3 * smoothstep(-0.05 - soft, -0.05 + soft, d) - 0.4 * smoothstep(0.22 - soft, 0.22 + soft, d);
    unlit = mix(unlit, unlitP * (1.0 - 0.6 * airP), uPaint);
  }

  vec3 col = vColor * (1.0 + ${WASH.toFixed(3)} * drift(vWorld));

  if (abs(vMat - 1.0) < 0.5) {
    // The roof field, drawn as the target's pen draws a near roof: every curved tile a little barrel, lit on its round
    // and darker into the joints, its lower end a scalloped arc, and a fine pen line along that arc and up every joint
    // (the course lines the target inks one by one). Tile to tile the clay varies. Everything fades with the size of
    // a course on screen, so a far roof is a calm wash.
    vec2 t = vRuv / vec2(${TILE_W.toFixed(2)}, ${FIELD_COURSE.toFixed(2)}) * mix(vec2(1.0), vec2(1.5, 1.35), uPlainTile);
    // the true size of a tile on screen (gradient length, not |dx|+|dy|, which halves it on a slope seen at an angle)
    vec2 fw = max(vec2(length(vec2(dFdx(t.x), dFdy(t.x))), length(vec2(dFdx(t.y), dFdy(t.y)))), vec2(1e-5));
    t.x += 0.5 * uPlainTile * mod(floor(t.y - 0.08), 2.0);
    float seeU = smoothstep(3.0, 8.0, 1.0 / fw.x);       // a tile's width, in pixels
    float seeV = smoothstep(3.0, 8.0, 1.0 / fw.y);       // a course, in pixels
    float inkSee = smoothstep(6.0, 12.0, min(1.0 / fw.x, 1.0 / fw.y));   // the pen only where a tile is a dozen pixels
    float fx = fract(t.x + 0.5) - 0.5;                    // 0 on the crown of a tile, +-0.5 between two
    float fy = fract(t.y);
    float lip = 0.08 + (1.0 - uPlainTile) * 0.2 * (1.0 - sqrt(max(0.0, 1.0 - 4.0 * fx * fx)));
    float dv = (fy - lip) / fw.y;                         // pixels above the lip line
    float dvUp = (fy + 1.0 - lip) / fw.y;                 // the same line of the course below, seen from the top of a cell
    float stroke = 1.0 - smoothstep(0.35, 1.15, min(abs(dv), abs(dvUp)));
    float under = smoothstep(-0.25, 0.0, fy - lip) * step(fy, lip);          // shadow under the lip
    float joint = 1.0 - smoothstep(0.35, 1.2, (0.5 - abs(fx)) / fw.x);      // between two columns
    float barrel = mix(sqrt(max(0.0, 1.0 - 4.0 * fx * fx)), 0.5, uPlainTile);                     // 1 on the crown, 0 in the joint
    float rise = smoothstep(0.0, 0.55, fy - lip) * (1.0 - smoothstep(0.55, 1.0, fy));   // the tile body between two lips
    vec2 cell = floor(vec2(t.x + 0.5, t.y - lip + 1.0));
    float tint = hash(cell) - 0.5;
    float tint2 = hash(cell + 17.3) - 0.5;
    float see = min(seeU, seeV);
    // Bart 12-21: more depth and more difference in the tiles: a rounder barrel, a deeper shadow under each lip, and
    // the clay varying tile to tile and in patches of a few metres (older, sun-bleached or newly laid tiles)
    float tilePatch = vnoise(vRuv * 0.35 + 7.0) - 0.5;
    col *= 1.0 + seeU * (0.12 * barrel - 0.06) + see * 0.24 * tint;   // 12-21 flat look: a flatter barrel (0.26)
    col *= 1.0 + 0.16 * tilePatch;
    col *= 1.0 + see * 0.02 * rise * barrel;                                      // a glint on the round
    // the fired clay: some tiles a deeper red, some paler and yellower
    col *= mix(vec3(1.0), vec3(1.0 + 0.12 * tint2, 1.0 - 0.15 * tint2, 1.0 - 0.21 * tint2), see);
    col *= mix(vec3(1.0), vec3(1.0 + 0.06 * tilePatch, 1.0 - 0.05 * tilePatch, 1.0 - 0.12 * tilePatch), 1.0);
    col *= 1.0 - see * 0.4 * under;
    // the pen: dark sepia, a hair under a pixel and a half
    vec3 pen = col * vec3(0.30, 0.20, 0.15);
    col = mix(col, col * vec3(0.55, 0.40, 0.33), see * (1.0 - inkSee) * 0.7 * max(stroke, joint * 0.9));
    col = mix(col, pen, inkSee * 0.78 * stroke);
    // 12-21 (Bart: tiles on every roof slope): where a tile is too small for its arc (under 6-12 px), the pen still draws
    // the courses as fine lines along the slope while a course is 1.7 px or more, and the joints while a tile is 3 px or
    // more, as the target draws a roof across the street: a grid of rows, never a flat peach panel. Each by its own size on
    // screen, with a hair-wide smoothstep, so it fades out before it could shimmer.
    float courseSee = smoothstep(1.7, 3.6, 1.0 / fw.y) * (1.0 - inkSee);
    float jointSee = smoothstep(3.0, 7.0, 1.0 / fw.x) * (1.0 - inkSee);
    col = mix(col, col * vec3(0.5, 0.36, 0.3), courseSee * 0.5 * stroke);
    col = mix(col, col * vec3(0.55, 0.4, 0.33), jointSee * 0.35 * joint);
    // a slope seen at a sharp angle squeezes its courses under a pixel long before its columns: the joints up the
    // slope and the barrels then still show, by their own width on screen, and the squeezed courses leave their tone
    float seeJ = smoothstep(5.0, 10.0, 1.0 / fw.x);
    col = mix(col, pen, max(inkSee, 0.45 * seeJ * (1.0 - seeV)) * 0.62 * joint);
    col *= 1.0 - 0.07 * seeU * (1.0 - seeV);
    // step 9: past where a tile can show, a few strokes down the slope every third column, as the pen hatches a far
    // roof (a far slope at the end of the street read as a flat smear of colour)
    float t3 = t.x / 3.0;
    float fw3 = fw.x / 3.0;
    float see3 = smoothstep(2.5, 5.0, 1.0 / fw3) * (1.0 - seeU);
    float j3 = 1.0 - smoothstep(0.3, 1.0, (0.5 - abs(fract(t3 + 0.5) - 0.5)) / fw3);
    col = mix(col, col * vec3(0.70, 0.58, 0.52), see3 * 0.45 * j3);
    col = roofSlips(col, t, fw);   // look army: a tile out of line here and there (detail-marks.js)

    // Bart 12-21: near, real relief. The eye's ray is marched through the height field above, a second short march towards
    // the sun gives each round its cast shadow, and the clay, the cracks and the pen are drawn where the ray lands.
    float relief = smoothstep(5.5, 7.5, 1.0 / fw.x) * smoothstep(3.0, 4.5, 1.0 / fw.y);
    if (relief * (1.0 - uPlainTile) > 0.0) {
      vec3 N = normalize(vHint);
      vec3 Sv = normalize(vec3(0.0, 1.0, 0.0) - N * N.y);                // up the slope
      vec3 Eu = cross(Sv, N);                                            // along the eave, turned the way ruv runs
      if (dot(vec2(dot(Eu, dFdx(vWorld)), dot(Eu, dFdy(vWorld))), vec2(dFdx(vRuv.x), dFdy(vRuv.x))) < 0.0) Eu = -Eu;
      vec2 perM = 1.0 / vec2(${TILE_W.toFixed(2)}, ${FIELD_COURSE.toFixed(2)});
      vec3 V = normalize(vWorld - uEye);
      vec2 dir = vec2(dot(V, Eu), dot(V, Sv)) * perM / max(-dot(V, N), 0.2);   // tiles travelled per metre of depth
      vec3 sun = normalize(uSunDir);
      vec3 L = vec3(dot(sun, Eu), dot(sun, Sv), max(dot(sun, N), 0.25));
      vec3 base = vColor * (1.0 + ${WASH.toFixed(3)} * drift(vWorld)) * (1.0 + 0.14 * tilePatch);
      // two rays to a pixel, a quarter of a pixel either side of its middle: the arcs come out smooth. A tile over some
      // 50 pixels wide (close by, or on a Retina screen) is smooth enough with one
      vec2 off = 0.25 * dFdx(t) + 0.25 * dFdy(t);
      bool two = 1.0 / fw.x < 50.0;
      vec3 c3 = tileRelief(two ? t - off : t, dir, L, perM, fw, base);
      if (two) c3 = 0.5 * (c3 + tileRelief(t + off, dir, L, perM, fw, base));
      col = mix(col, c3, relief);
    }
  } else if (abs(vMat - 5.0) < 0.5) {
    // A run of cover tiles (ridge, hip, verge): only the joint between one cover and the next.
    float t = vRuv.y / ${TILE_COURSE.toFixed(2)};
    float fw = max(fwidth(t), 1e-5);
    float see = smoothstep(2.5, 6.0, 1.0 / fw);
    float f = fract(t);
    float joint = 1.0 - smoothstep(0.5, 1.5, min(f, 1.0 - f) / fw);
    // step 11: softer: a thin line and a little shade just below each overlap, not a dark band across the cap (along a hip
    // the bands read as a row of dark ticks on the Mac)
    float lap = 1.0 - smoothstep(0.0, 0.22, f);
    col = mix(col, col * vec3(0.80, 0.70, 0.64), see * (0.3 * lap + 0.4 * joint));
    col = mix(col, vec3(0.075, 0.042, 0.028), 0.7 * joint * smoothstep(12.0, 20.0, 1.0 / fw));   // 12-21: near, each overlap in ink, as on the tiles
    float kc = hash(vec2(floor(t), 7.3)), kd = hash(vec2(floor(t), 19.1));   // 12-21: each cover its own firing too
    col *= mix(vec3(1.0), (0.88 + 0.22 * kc) * mix(vec3(1.05, 0.93, 0.86), vec3(1.0, 1.04, 1.08), kd), see);
  }

  if (abs(vMat - 7.0) < 0.5) {
    // A painted window (far houses): ruv is 0..1 across and up it. A stone frame round a dark opening that is
    // deepest under its head, a pen line round the frame and round the glass, and, once the window is a dozen pixels
    // tall, a mullion and a transom. Every line drawn with screen derivatives, so it holds at any size.
    vec2 q = vRuv;
    vec2 fwq = max(fwidth(q), vec2(1e-5));
    float wpx = 1.0 / fwq.y;                                 // the window's height on screen, in pixels
    vec2 e = min(q, 1.0 - q);                                // distance to the window's edge, 0..0.5
    vec2 fr = vec2(0.13, 0.09);                              // the frame's width, as a share of the window
    float inFrame = 1.0 - (1.0 - step(e.x, fr.x)) * (1.0 - step(e.y, fr.y));
    float see = smoothstep(4.0, 9.0, wpx);
    vec3 frameCol = vec3(0.80, 0.70, 0.54);
    vec3 glass = col * mix(0.62, 1.05, smoothstep(0.1, 0.85, 1.0 - q.y));   // dark under the head, lighter at the sill
    glass = penGlass(glass, vec2(dot(vWorld.xz, normalize(vec2(-vHint.z, vHint.x) + 1e-5)), vWorld.y));   // round 2: hatched, as the target's panes
    col = mix(col, mix(glass, frameCol, inFrame), see);
    // pen: round the outside, and round the glass
    vec2 dOut = e / fwq;                                     // pixels to the outer edge
    vec2 dIn = abs(e - fr) / fwq;                            // pixels to the frame's inner edge
    float penOut = 1.0 - smoothstep(0.4, 1.3, min(dOut.x, dOut.y));
    float inner = (1.0 - smoothstep(0.4, 1.1, min(mix(1e3, dIn.x, step(fr.y, e.y)), mix(1e3, dIn.y, step(fr.x, e.x)))));
    float bars = smoothstep(10.0, 18.0, wpx) * (1.0 - inFrame) * (1.0 - smoothstep(0.35, 1.0, min(abs(q.x - 0.5) / fwq.x, abs(q.y - 0.62) / fwq.y)));
    vec3 pen = vec3(0.16, 0.10, 0.07);
    col = mix(col, pen, smoothstep(2.5, 5.0, wpx) * 0.85 * penOut);
    col = mix(col, pen, see * 0.7 * max(inner, bars));
  }

  // round 2: a door, a shop's mouth, the back of a window's recess: a dark drawn in slanting strokes of the pen
  if (abs(vMat - 8.0) < 0.5 && abs(fn.y) < 0.5) col = penGlass(col, vec2(dot(vWorld.xz, normalize(vec2(-vHint.z, vHint.x) + 1e-5)), vWorld.y));

  if (abs(vMat - 11.0) < 0.5) {
    // a peristyle garden (house-kit.js): ruv in metres from the bed's middle. Gravel paths cross at a round basin; the
    // four beds between are a wash of mixed greens with darker clumps, edged with low clipped box; the pen along
    // every path edge and round the basin. Lines sized with screen derivatives.
    vec2 m = vRuv;
    float pathW = 0.55;
    float onPath = max(1.0 - step(pathW, abs(m.x)), 1.0 - step(pathW, abs(m.y)));
    float r = length(m);
    float basin = 1.0 - step(0.85, r), rim = step(0.85, r) * (1.0 - step(1.15, r));
    vec3 gravel = vec3(0.86, 0.79, 0.64);
    vec3 water = vec3(0.55, 0.66, 0.70);
    float clump = vnoise(m * 0.55) * 0.65 + vnoise(m * 1.9 + 4.0) * 0.35;
    vec3 bed = col * mix(0.9, 1.07, clump);
    bed = mix(bed, col * vec3(0.74, 0.84, 0.64), 0.7 * smoothstep(0.7, 0.82, vnoise(m * 1.4 + 9.0)));   // a few darker plants in the bed
    float edgeD = min(abs(abs(m.x) - pathW), abs(abs(m.y) - pathW));
    float hedge = (1.0 - onPath) * (1.0 - smoothstep(0.0, 0.3, min(abs(m.x) - pathW, abs(m.y) - pathW)));
    bed = mix(bed, col * vec3(0.58, 0.70, 0.47), 0.8 * hedge);
    vec3 g = mix(bed, gravel, max(onPath, rim));
    g = mix(g, water, basin);
    float fwm = max(length(fwidth(m)), 1e-4);
    float pen = (1.0 - smoothstep(0.4, 1.2, edgeD / fwm)) * (1.0 - step(1.15, r) * 0.0) * (1.0 - basin);
    pen = max(pen, 1.0 - smoothstep(0.4, 1.2, min(abs(r - 0.85), abs(r - 1.15)) / fwm));
    col = mix(g, vec3(0.25, 0.22, 0.14), 0.6 * pen * (1.0 - smoothstep(60.0, 160.0, uMPerW > 0.0 ? vW * uMPerW : 1e4)));
  }

  float farPen = 0.0;
  if (vMat > 8.5 && vMat < 10.5) {
    // the far town's blocks (far-roofs.js): the pen round each face, a hair wide, fading as a face gets small
    vec3 b = abs(vMat - 9.0) < 0.5 ? vec3(min(vRuv.x, 1.0 - vRuv.x), min(vRuv.y, 1.0 - vRuv.y), 1e3) : vec3(vRuv, 1.0 - vRuv.x - vRuv.y);
    vec3 fwb = max(fwidth(b), vec3(1e-5));
    vec3 dpx = b / fwb;
    float pe = 1.0 - smoothstep(0.55, 1.35, min(dpx.x, min(dpx.y, dpx.z)));   // 12-21: a firmer hair (0.3-1.0 px), as the town inside the plan
    float big = smoothstep(0.7, 3.5, 1.0 / max(fwb.x, fwb.y));   // 12-21 (Astra round 3, 6): the pen stays on the far blocks longer (2.5-7, then 1.5-5), so the town beyond the plan is drawn as the town inside it, fading out gradually
    farPen = 0.85 * pe * big;   // laid on after the haze (below): under it the far town's pen faded to nothing   // 12-21 flat look: lighter (0.75 of a darker pen): from the mid view the town beyond read as a wire net (Astra)
  }

  col *= 1.0 - ${POOL.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
  bool band = abs(vMat - 6.0) < 0.5;
  bool wall = (vMat < 0.5 || band || abs(vMat - 9.0) < 0.5 || tomb) && abs(fn.y) < 0.5;
  float dist = uMPerW > 0.0 ? vW * uMPerW : 1e4;
  float nUp = normalize(vHint).y;   // the stored normal: on a sliver of a triangle the derivatives' one is noise
  // round 2: a plaster or stone wall (and the band under its eave, and a flat roof) is painted whole by WALL_LOOK_MAIN, after the flat look;
  // the washes below are for what is left of the walls: tombs and the far blocks. Not instanced pieces, nor anything green
  #ifdef USE_INSTANCING
  bool wl = false;
  #else
  bool wl = dot(uWashLook, vec4(1.0)) > 0.0 && (vMat < 0.5 || band || abs(vMat - 3.0) < 0.5) && (abs(nUp) < 0.5 || (nUp > 0.5 && !band)) && vColor.g <= vColor.r * 1.02;
  #endif
  // step 10: the wall's direction from its stored normal, not the screen-derivative one: that one jitters by a few
  // thousandths from pixel to pixel, which times world coordinates of hundreds of metres moved the position along the
  // wall by up to a metre, and every pattern laid along it (trowel, damp, streaks, cracks, hatching) broke into specks
  vec2 tgW = normalize(vec2(-vHint.z, vHint.x) + 1e-5);
  float alongW = tomb ? vRuv.x : dot(vWorld.xz, tgW);
  if (wall && !wl) {
    // walls: a darker foot where the street's dirt splashes, and near, light mottling of old plaster
    col *= 1.0 - 0.13 * (1.0 - smoothstep(0.05, 0.75, vHeight));
    // step 8: the damp of the street rises up the foot of the wall as a weathered band, its top edge ragged and its
    // pigment pooled along that edge, and rain has left faint streaks down the plaster (world-anchored, fading by 220 m)
    float wx = 1.0 - smoothstep(120.0, 220.0, dist);
    float dampTop = 0.85 + 0.45 * vnoise(vec2(alongW * 0.55, 3.7)) + 0.2 * vnoise(vec2(alongW * 2.1, 9.1));
    float damp = 1.0 - smoothstep(dampTop - 0.18, dampTop + 0.05, vHeight);
    float dampEdge = smoothstep(dampTop - 0.22, dampTop - 0.04, vHeight) * damp;
    col = mix(col, col * vec3(0.87, 0.80, 0.68), wx * (0.55 * damp + 0.35 * dampEdge));
    float streak = smoothstep(0.66, 0.9, vnoise(vec2(alongW * 2.6, vWorld.y * 0.09 + 1.3))) * smoothstep(0.8, 2.5, vHeight);
    col *= 1.0 - wx * 0.075 * streak * (0.6 + 0.4 * vnoise(vec2(alongW * 7.0, vWorld.y * 0.6)));
    float near = 1.0 - smoothstep(60.0, 140.0, dist);
    vec3 q = vWorld * 0.9;
    float m = sin(q.x * 1.7 + sin(q.y * 2.3 + q.z * 1.1) * 1.6) * sin(q.z * 1.9 + q.y * 1.3 + sin(q.x * 0.7) * 2.0)
            + 0.5 * sin((q.x - q.z) * 4.1 + q.y * 3.3);
    col *= 1.0 + near * 0.035 * m;
    float mid = 1.0 - smoothstep(180.0, 420.0, dist);
    vec3 r = vWorld * 0.31;
    float bloom0 = sin(r.x * 1.3 + sin(r.y * 1.9 + r.z * 0.8) * 1.7 + 0.4) * sin(r.z * 1.1 + r.y * 1.7 + sin(r.x * 0.9) * 1.9 + 1.1);
    bloom0 += 0.25 * (1.0 - smoothstep(0.0, 5.0, vHeight)) + 0.22 * (vnoise(vec2(alongW, vWorld.y) * 0.9) - 0.5);
    // step 8: a wash with an edge: the ochre lies in patches (the rest of the wall stays paper-pale, as the target's), and
    // its pigment pools in a darker rim where the patch dried
    float bloom = smoothstep(0.12, 0.34, bloom0);
    float rim = bloom * (1.0 - smoothstep(0.34, 0.5, bloom0));
    col = mix(col, col * vec3(0.96, 0.88, 0.74), mid * 0.36 * bloom);   // step 10: a lighter wash (0.5: the walls read golden, Astra)
    col *= 1.0 - mid * 0.05 * rim;
    // and close in, a fine trowel texture of the plaster itself
    vec2 wq = vec2(alongW, vWorld.y);
    float trowel = vnoise(wq * vec2(2.2, 3.1) + 11.0) * 0.6 + vnoise(wq * 7.5) * 0.4;
    col *= 1.0 + (1.0 - smoothstep(40.0, 110.0, dist)) * 0.1 * (trowel - 0.5);
  }
  // warm shade: the unlit side and the painted shadows lean to ochre and lose some light; a wall turned from the
  // sun goes a warm ochre a step darker, as the shade sides of the target's houses do
  float sh = clamp(max(unlit, vShade * 0.9), 0.0, 1.0);
  // 12-21 flat look: a wall in shade is a light step under the lit one (Astra: 91-94 %), as the target leaves its walls paper
  vec3 colOld = col * mix(vec3(1.0), wall ? vec3(0.95, 0.9, 0.82) : uShadeMul, wall ? sh * 0.5 : sh);   // step 8: a lighter shade side (the target's walls stay paper-pale, Astra: excess yellow)
  // LIGHT: the light is warm and lets the paper through; the shade side is one light step down and cooler (it takes the sky);
  // a cast shadow (vShade, baked) is a third, cool lavender glaze laid over either, thinner in the distance
  vec3 colP = col;
  float litP = 1.0 - unlit;
  colP *= mix(vec3(1.0), PL_SUN, litP);
  colP += (1.0 - colP) * PL_PAPER * litP * (1.0 - airP) * smoothstep(0.25, 0.6, dot(colP, vec3(0.3, 0.5, 0.2)));
  colP *= mix(vec3(1.0), PL_SHADE, unlit * (wall || tomb ? 1.0 : 0.75));
  // a graded wash: on a wall in shade the brush starts dark at the top and the pigment thins as it runs down (a few metres)
  // and lower down the shade side takes the warm light thrown up off the sunlit street, as a painter warms it
  if (wall) colP *= 1.0 - 0.07 * unlit * smoothstep(1.0, 9.0, vHeight) * (1.0 - airP);
  if (wall) colP *= mix(vec3(1.0), vec3(1.035, 1.0, 0.92), unlit * (1.0 - smoothstep(2.0, 8.0, vHeight)) * (1.0 - airP));
  float castP = clamp(vShade, 0.0, 1.0) * (1.0 - 0.6 * airP);
  bool glassy = vMat > 6.5 && vMat < 8.5;   // round 2: a window or a shop's mouth stays warm: the lavender glaze turned the panes violet
  colP *= mix(vec3(1.0), glassy ? vec3(0.86, 0.82, 0.79) : PL_CAST, castP * (1.0 - 0.45 * unlit));
  if (band) colP *= vec3(0.95, 0.97, 1.08);   // the shadow under the eave a cool wash, not a darker copy of the wall
  col = mix(colOld, colP, uPaint);
  if (wall && uPaint > 0.0) {
    // where a wall meets the ground a soft dark wash, its top edge ragged as a brush leaves it
    float footTop = PL_FOOT.x * (0.7 + 0.6 * vnoise(vec2(alongW * 0.6, 1.3)));
    float foot = 1.0 - smoothstep(0.0, footTop, vHeight);
    float near = 1.0 - 0.7 * airP;
    col *= mix(vec3(1.0), PL_CAST, uPaint * near * min(1.0, PL_FOOT.y * foot * foot / (1.0 - PL_CAST.g)));
  }
  if (wall && !wl) {
    // pen hatching: fine diagonal strokes, world-anchored along the wall, only while a stroke is a few pixels from the
    // next (it fades out before it would turn to a grey mush). Under every eave a dense band of it (the shadow of the
    // overhang, as the target's pen lays it), and on walls in shade, in patches, as a hand hatches.
    vec2 tg = tgW;
    float along = alongW;
    // the strokes keep a pen's spacing on screen: two octaves of spacing in metres, blended by distance, so a
    // near wall and one 150 m off are hatched alike (a few pixels apart), and it all goes past 260 m
    float lvl = log2(max(dist, 8.0) / 16.0);
    float l0 = floor(lvl), lf = fract(lvl);
    float hatchAt[2];
    for (int k = 0; k < 2; k++) {
      float sp = 0.1 * exp2(l0 + float(k));   // 12-21: wider apart, a pen's strokes rather than a grain
      float hc = (along + vWorld.y) / sp;
      float hw = max(fwidth(hc), 1e-5);
      // step 7: whole strokes, no random breaks (they read as loose dots of dirt), and where the strokes crowd under
      // 3.5 px apart they give way to their own average tone instead of breaking up into a speckle
      float st = 1.0 - smoothstep(0.35, 1.1, (0.5 - abs(fract(hc) - 0.5)) / hw);
      float tone = clamp(0.5 * hw, 0.0, 0.14);
      hatchAt[k] = mix(tone, st, smoothstep(4.0, 6.0, 1.0 / hw)) * smoothstep(2.0, 4.0, 1.0 / hw);   // 12-21: no strokes under 4 px apart: they broke into dots
    }
    float strokes = mix(hatchAt[0], hatchAt[1], smoothstep(0.0, 1.0, lf)) * (1.0 - smoothstep(180.0, 260.0, dist));
    vec3 z = vWorld * 0.22;
    float zone = mix(0.6, 1.0, smoothstep(0.0, 0.5, sin(z.x * 1.7 + z.y * 0.9 + sin(z.z * 1.3) * 2.0) * sin(z.z * 1.5 - z.y * 0.7 + 0.8)));
    // only on plaster (a pale colour): tile covers and eave pieces stand upright too, and a pen pattern on terracotta
    // read as dirt (step 7)
    float plasterish = smoothstep(0.32, 0.42, vColor.b);   // plaster b >= 0.45 (linear), terracotta <= 0.26
    // 12-21: the open shaded wall is left to the wash (strokes over it read as grain or rain); the pen hatches only under eaves
    // step 10: on an open wall in shade only in a few patches (zone), lighter: once the wall's direction stopped jittering
    // (tgW) the strokes came out whole, and over a whole wall they read ruled
    float hatch = band ? 0.0 : strokes * 0.2 * smoothstep(0.86, 0.98, zone) * smoothstep(0.4, 0.8, sh) * plasterish;
    if (tomb) {
      // 12-23 (Astra, the Via Appia 6.5: "cross-hatching on the tombs"): the shade side of a tomb hatched in patches, as a
      // hand hatches, and where it is deepest a second set of strokes across the first; the strokes as the walls' (spacing
      // kept on screen, gone past 260 m), and broken off here and there
      // twice the walls' spacing (a stroke some 8-12 px from the next): at the walls' a tomb off along the road was a grey tone
      float tAt[2], cAt[2];
      for (int k = 0; k < 2; k++) {
        float sp = 0.22 * exp2(l0 + float(k));
        for (int j = 0; j < 2; j++) {
          float hc = (along + (j == 0 ? 1.0 : -1.0) * vWorld.y) / sp;
          float hw = max(fwidth(hc), 1e-5);
          float st = 1.0 - smoothstep(0.35, 1.1, (0.5 - abs(fract(hc) - 0.5)) / hw);
          st *= step(0.22, hash(vec2(floor(hc) + float(j) * 17.0, floor(vWorld.y / (sp * 6.0)) + 4.0)));   // the odd one broken off
          float v = mix(clamp(0.5 * hw, 0.0, 0.14), st, smoothstep(4.0, 6.0, 1.0 / hw)) * smoothstep(2.0, 4.0, 1.0 / hw);
          if (j == 0) tAt[k] = v; else cAt[k] = v;
        }
      }
      float far = 1.0 - smoothstep(220.0, 320.0, dist);
      float strokesT = mix(tAt[0], tAt[1], smoothstep(0.0, 1.0, lf)) * far;
      float crossH = mix(cAt[0], cAt[1], smoothstep(0.0, 1.0, lf)) * far;
      float patchT = smoothstep(0.25, 0.65, vnoise(vec2(along, vWorld.y) * 0.3 + 3.0));
      hatch = strokesT * 0.5 * smoothstep(0.3, 0.65, sh) * mix(0.5, 1.0, patchT) + crossH * 0.38 * smoothstep(0.5, 0.85, sh) * patchT;
      hatch += strokesT * 0.3 * (1.0 - smoothstep(0.15, 1.0, vHeight));   // and a little contact hatching at its foot
    }
    if (band) {
      // step 10: under the eave a soft wash that deepens towards the roof, and over it a few long strokes of the pen, all one
      // way and a good 9 px apart, each its own length (the dense band of strokes broke up into a row of dots, Mac step 9)
      col *= mix(vec3(1.0), vec3(0.88, 0.81, 0.71), 0.4 * plasterish);   // Astra round 5: the soft band 60 % lighter, the strokes carry it
      float bsp = 0.36 * exp2(floor(log2(max(dist, 8.0) / 16.0)));   // 12-21 (Astra round 7): denser (0.5)
      float bc = (along * 0.8 + vWorld.y) / bsp;
      float bw = max(fwidth(bc), 1e-5);
      float bpx = (0.5 - abs(fract(bc) - 0.5)) / bw;                  // pixels to the stroke's middle
      float bline = 1.0 - smoothstep(0.7, 1.6, bpx);                   // a stroke a good 2 px wide: whole, never a row of dots
      float sid = floor(bc + 0.5);
      float keep = step(0.18, hash(vec2(sid, 5.7)));                    // most strokes (one in two was too sparse once short)
      // 12-21 (Astra round 4, contact hatching): short strokes, each its own length (6-18 px near), set off along the band
      // like a hand's, rather than one ruled line the whole width of the wall
      float sAlong = (along - 0.8 * vWorld.y) / (bsp * 3.2) + hash(vec2(sid, 9.1)) * 7.0;
      keep *= step(fract(sAlong), 0.45 + 0.4 * hash(vec2(sid, floor(sAlong) + 3.3)));
      float bsee = smoothstep(6.0, 10.0, 1.0 / bw) * (1.0 - smoothstep(90.0, 160.0, dist));
      col = mix(col, col * vec3(0.62, 0.52, 0.42), 0.55 * bline * keep * bsee * plasterish);   // 12-21 (Astra round 3): the hatching under the eaves from further off (14-20 px a stroke) and darker (0.22)
    }
    col = mix(col, col * vec3(0.34, 0.25, 0.18), 0.85 * hatch);
    // near: the odd crack in old plaster. Step 10: a crack is a short pen stroke of three kinked segments (a metre or so),
    // one in a few cells of 3.5 m, drawn by its distance on screen, so it is a continuous line and never a loop of dots
    // (contour lines of noise broke up into dotted loops, Mac step 9)
    float crackSee = 1.0 - smoothstep(35.0, 70.0, dist);
    if (crackSee > 0.0 && !band && plasterish > 0.5) {
      vec2 wp2 = vec2(along, vWorld.y);
      vec2 cell = floor(wp2 / 3.5);
      float hc = hash(cell + 41.7);
      if (hc < 0.16) {
        vec2 p0 = (cell + vec2(0.3, 0.45) + 0.4 * vec2(hash(cell + 3.1), hash(cell + 8.2))) * 3.5;
        float dmin = 1e3;
        float ang = -1.35 + 0.9 * (hash(cell + 1.9) - 0.5);
        for (int k = 0; k < 3; k++) {
          float fk = float(k);
          float a = ang + 1.1 * (hash(cell + fk * 7.3 + 2.0) - 0.5);
          vec2 p1 = p0 + vec2(cos(a), sin(a)) * (0.25 + 0.2 * hash(cell + fk * 5.1 + 9.0));
          vec2 pa = wp2 - p0, ba = p1 - p0;
          float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
          dmin = min(dmin, length(pa - ba * h));
          p0 = p1;
        }
        float px = dmin / max(length(fwidth(wp2)) * 0.7071, 1e-5);
        float crack = 1.0 - smoothstep(0.35, 0.95, px);
        col = mix(col, col * vec3(0.6, 0.5, 0.4), crackSee * crack * 0.6 * (1.0 - smoothstep(0.25, 0.5, sh)));
      }
    }
    if (!band && !tomb) col = detailMarks(col, vec2(along, vHeight), vRuv, dist, sh, plasterish);   // look army: hand-made marks (detail-marks.js)
  }

  if (roundT) {
    // the pen down a drum's silhouette, where it turns from the eye (as the crowns' outline), a line of about two pixels
    float facingT = abs(dot(fn, normalize(uEye - vWorld)));
    float fwT = max(fwidth(facingT), 1e-3);
    float penT = 1.0 - smoothstep(2.0 * fwT, 3.6 * fwT, facingT);   // some three pixels
    col = mix(col, vec3(0.13, 0.10, 0.07), 0.9 * penT * (1.0 - smoothstep(400.0, 900.0, dist)));
  }

  if (leaf) {
    // step 11: near, the leaves in small clumps: a two-scale noise anchored in the world, lighter on a clump's crown and
    // deeper in the hollows between, fading out by 90 m (a far crown is a wash)
    float lsee = 1.0 - smoothstep(45.0, 90.0, dist);
    if (lsee > 0.0) {
      vec2 lq = vWorld.xz * 3.2 + vWorld.y * vec2(2.4, -1.9);
      float cl = vnoise(lq) * 0.6 + vnoise(lq * 2.3 + 3.1) * 0.4;
      col *= 1.0 + lsee * (0.2 * (cl - 0.5) - 0.14 * smoothstep(0.62, 0.85, 1.0 - cl));
    }
    // the pen goes round the crown where it turns away from the eye: an outline on the silhouette (and where one lobe
    // stands in front of another), never strokes across the leaves. Near only; far a crown is a wash.
    float facing = abs(dot(fn, normalize(uEye - vWorld)));
    float rimSee = 1.0 - smoothstep(120.0, 260.0, dist);
    // step 12: a leafy edge, as the target's pen draws a crown: where the crown turns away from the eye a world-anchored
    // noise of two scales decides where it ends (the fragments beyond are gone), so the silhouette is a run of small
    // tufts and notches instead of a smooth dome (Astra: trees 3.8, "polygonal vegetation"), and the pen follows that
    // ragged edge just inside it. Fades out with the outline, so a far crown keeps its plain shape.
    vec3 lw = vWorld * 1.25;
    float tuft = vnoise(lw.xz + lw.y * vec2(1.7, -1.3)) * 0.62 + vnoise(lw.xz * 2.7 + lw.y * vec2(-2.1, 1.9) + 5.3) * 0.38;
    float edge = (0.04 + 0.26 * smoothstep(0.3, 0.8, tuft)) * rimSee;
    if (facing < edge) discard;
    // the pen: a line about 1.5 px wide along that edge (by the facing's change per pixel), a softer shade inside it
    float fwf = max(fwidth(facing), 1e-3);
    float pen = 1.0 - smoothstep(edge + 1.0 * fwf, edge + 2.4 * fwf, facing);
    float rim = 1.0 - smoothstep(edge + 0.04, edge + 0.2, facing);
    col = mix(col, col * 0.82, 0.6 * rim * rimSee);
    col = mix(col, vec3(0.13, 0.11, 0.06), 0.85 * pen * rimSee);
  }

  // step 8: watercolour granulation: pigment settles in the pits of the paper as fine specks, more of it in a darker
  // wash; world-anchored on the face's own plane, and only while a granule is a couple of pixels (far it is a calm tone)
  if (!leaf && (!wall || tomb)) {   // step 10: not on walls: near, its specks read as stipple on the plaster (Mac step 9); a tomb's stone keeps them
    vec2 gq = abs(fn.y) > 0.5 ? vWorld.xz : vec2(alongW, vWorld.y);
    vec2 gc = gq * 22.0;
    float gsee = smoothstep(1.2, 2.6, 1.0 / max(length(fwidth(gc)), 1e-5));
    float gr = vnoise(gc) * 0.6 + vnoise(gc * 0.37 + 5.1) * 0.4;
    float darkness = 1.0 - dot(col, vec3(0.3, 0.5, 0.2));
    col *= 1.0 - gsee * smoothstep(0.52, 0.85, gr) * (0.035 + 0.11 * darkness);
  }

  // 12-21 (Astra round 3, look-shaders.js stains + dark pigment, ported per material): the wash is not even. In patches of a
  // few metres it ran thinner (paper shows through) or went on thicker (the same hue deeper and a little richer), anchored on
  // the face's own plane so it stays put as the camera moves; gone where a patch would be under a few pixels (far: calm tone)
  if (!leaf) {
    vec2 pq = (abs(fn.y) > 0.5 ? vWorld.xz : vec2(alongW, vWorld.y)) / POOL_M;
    float psee = smoothstep(3.0, 9.0, 1.0 / max(length(fwidth(pq)), 1e-5));
    float pn = vnoise(pq + 17.0) * 0.65 + vnoise(pq * 2.3 + 4.1) * 0.35 - 0.5;
    // Astra round 4, "make watercolour visibly uneven": two finer layers over the 5 m patches (1.5 m and 0.3 m, each only
    // while it is a few pixels), and the wash's tone itself varies with them, +-8 % on a wall, +-12 % on a roof
    vec2 pq2 = pq * (POOL_M / 1.5), pq3 = pq * (POOL_M / 0.3);
    float s2 = smoothstep(3.0, 9.0, 1.0 / max(length(fwidth(pq2)), 1e-5)), s3 = smoothstep(3.0, 9.0, 1.0 / max(length(fwidth(pq3)), 1e-5));
    float tone = 0.55 * pn + 0.3 * s2 * (vnoise(pq2 + 41.0) - 0.5) + 0.15 * s3 * (vnoise(pq3 + 7.7) - 0.5);
    col *= 1.0 + psee * (wall ? POOL_TONE_WALL : POOL_TONE_ROOF) * 2.4 * tone;
    col += (1.0 - col) * psee * POOL_LIFT * smoothstep(0.04, 0.3, pn);
    vec3 deeper = mix(vec3(dot(col, vec3(0.3, 0.5, 0.2))), col, 1.25) * 0.8;
    col = mix(col, clamp(deeper, 0.0, 1.0), psee * POOL_DEEP * smoothstep(0.04, 0.3, -pn) * 4.0);
  }

${WASH_LOOK_MAIN}
  // Bart 12-21, "the preferred flat look": a transparent wash on white paper. The colour loses a little of its strength and
  // the paper shows through the lights (not the pen and the deep shade: a dark stays a dark), so the town reads as the
  // target's pale cream and peach instead of a rendered beige and brick.
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(lum), col, uFlat.y);
  col += (1.0 - col) * uFlat.x * smoothstep(0.04, 0.35, lum) * (0.35 + 0.65 * smoothstep(0.35, 0.7, lum));   // the paler a wash, the more paper: the walls go to cream, the roofs keep their clay
${WALL_LOOK_MAIN}
  // LIGHT: the distance pales into the warm air long before the haze proper takes it
  col = mix(col, uHazeCol, uPaint * 0.32 * airP);
  float haze = uMPerW > 0.0 ? smoothstep(uHaze.x, uHaze.y, vW * uMPerW) : 0.0;
  haze *= vMat > 2.5 && vMat < 3.5 ? 0.45 : 1.0;   // the great stone buildings stand out of the haze: the Pharos over its bay, the Citadel over Cairo
  col = mix(col, uHazeCol, haze * 0.85);
  // 12-21 (Astra round 6): the far town's pen over the haze, only a little lighter in it, so the town beyond the plan stays
  // drawn and fades out gradually instead of turning into pale boxes at the plan's edge
  col = mix(col, col * vec3(0.5, 0.4, 0.33), farPen * (1.0 - 0.45 * haze));
  // and the paper itself: a fine tooth and a softer cloud, fixed to the sheet (the screen), as a painting's paper is
  vec2 sp = gl_FragCoord.xy;
  col *= 1.0 + 0.012 * (vnoise(sp * 0.4) - 0.5) + 0.025 * (vnoise(sp * 0.06 + 11.0) - 0.5);   // step 10: a finer tooth (0.03 read as stipple)

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

/**
 * @param {ReturnType<typeof createCityUniforms>} [uniforms] share these with the ink material
 * @param {{variants?: boolean, hideNear?: boolean}} [opts] variants: vertices carry `vid`, instances `iVariant`
 *   (trees.js). hideNear: vertices carry `hid`, and a house whose texel in uNearFlags is set is not drawn
 *   (the near ring draws it in detail instead).
 */
export function createWashMaterial(uniforms = createCityUniforms(), opts = {}) {
  uniforms.uWashLook ??= { value: washLookUniform() };
  const m = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    vertexColors: true,
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    depthTest: true,
  });
  m.defines = {};
  if (opts.variants) m.defines.VARIANTS = '';
  if (opts.hideNear) m.defines.HIDE_NEAR = '';
  return m;
}
