import * as THREE from 'three';

// Look army round 1, "ink": the hand-drawn pen over the city's ruled edges (ink-lines.js).
// SketchUp draws every box edge with one even, ruler-straight line. A History Lines inker does not:
//   1. weight follows meaning: a firm silhouette (eaves, a roof's outer edges), a lighter crease (corners, ridges)
//      and a fine interior line (window frames, joints, courses), which is dropped first as the street recedes;
//   2. at a corner the pen runs a little past the meeting point or stops just short of it;
//   3. on a wall the sun lights, the line loses itself for a stretch (the eye fills it in), most on the fine lines;
//   4. the density falls off with distance: the far town is wash with only a few accents left.
// The classes are read from the edge's weight (palette.js INK_WEIGHTS): >= 1.25 silhouette, 0.85-1.25 crease, below interior.
// Everything is laid along the edge by the edge's own seed, so a stroke holds still as the eye moves.
// LOOK_INK is the switch for the merge: on 0 is the pen as it was; each lever can be tuned or turned off alone.

/** The hand-drawn pen's levers. on: 0 turns the whole effect off. */
export const LOOK_INK = {
  on: 1,
  weight: 1,     // the silhouette / crease / interior hierarchy (1 = as tuned, 0 = INK_WEIGHTS as they are)
  corners: 1,    // overshoot and stop-short at the ends of a stroke
  lost: 1,       // lost edges on the sunlit walls
  thin: 1,       // fewer lines with distance
};

// the preview's before/after: ?inkHand=0 draws the pen as it was (look-test tooling only; nothing in the app sets it)
if (typeof location !== 'undefined' && /[?&]inkHand=0\b/.test(location.search)) LOOK_INK.on = 0;
// ... and ?inkHand=weight,corners,lost,thin sets each lever (look-test tuning)
if (typeof location !== 'undefined') {
  const m = /[?&]inkHand=([\d.]+),([\d.]+),([\d.]+),([\d.]+)/.exec(location.search);
  if (m) Object.assign(LOOK_INK, { weight: +m[1], corners: +m[2], lost: +m[3], thin: +m[4] });
}

/** The uniform the ink material reads: x weight, y corners, z lost, w thin (all 0 when LOOK_INK.on is 0). */
export const inkHandValue = (L = LOOK_INK) => (L.on ? [L.weight, L.corners, L.lost, L.thin] : [0, 0, 0, 0]);

/** One uniform shared by every ink material, so the pen can be tuned (or turned off) live: x weight, y corners, z lost, w thin. */
export const INK_HAND_UNIFORM = { value: new THREE.Vector4(...inkHandValue()) };
if (typeof window !== 'undefined' && typeof location !== 'undefined' && /[?&]lookTest\b/.test(location.search)) window.__inkHand = INK_HAND_UNIFORM;

/** Vertex-shader chunk: declarations. Needs uSunDir and uEye (wash-material.js createCityUniforms). */
export const HAND_VERT_DECL = /* glsl */`
uniform vec4 uInkHand;
uniform vec3 uSunDir;
uniform vec3 uEye;
varying vec2 vHandSa;    // the stroke's true start on the screen, pixels from the middle of the drawing buffer
varying vec2 vHandDir;   // its direction on the screen
varying vec3 vHandEnds;  // where the pen comes down and lifts, pixels along from the start; z: the true length
varying vec3 vHandLost;  // where the pen lifts in the light: centre (0..1), half the gap (0..1), on or off
varying vec2 vHandJ;     // 1 where an end runs on into the next piece of the same line
float handHash(float x) { return fract(sin(x * 91.3458) * 47453.5453); }
`;

/**
 * Vertex-shader chunk, run once the screen ends (sa, sb, len, dir), the pen's width and the seed are known.
 * It returns through: width (scaled), handExtA / handExtB (pixels the stroke reaches past each end, its cap included;
 * under 0 it stops short), handKeep (0..1 alpha).
 */
export const HAND_VERT_MAIN = /* glsl */`
  float handKeep = 1.0;
  float handExtA = 0.0, handExtB = 0.0;
  vHandJ = vec2(0.0); vHandSa = sa; vHandDir = dir; vHandEnds = vec3(0.0, len, len); vHandLost = vec3(0.5, 0.0, 0.0);
  if (dot(uInkHand, vec4(1.0)) > 0.0) {
    float hs = vSeed * 113.0 + 7.0;
    float r1 = handHash(hs), r2 = handHash(hs + 1.7), r3 = handHash(hs + 3.1), r4 = handHash(hs + 5.3), r5 = handHash(hs + 8.9), r6 = handHash(hs + 12.7);
    float sil = step(1.25, wt);
    float crease = step(0.85, wt) * (1.0 - sil);
    float inner = 1.0 - sil - crease;
    float dm = uMPerW > 0.0 ? 0.5 * (a.w + b.w) * uMPerW : 0.0;   // metres to the stroke's middle (the same for its four corners)
    // 1. weight follows meaning: the outline firmer, the crease and the interior lighter
    // round 4: a real hierarchy, as the target's: in the front of the picture the outline of a house (its eaves, its corners) is
    // heavy, what is drawn on it clearly thinner; behind the middle of the view every line goes light
    float corner = crease * step(1.0, wt);
    width *= mix(1.0, sil * mix(0.82, 1.3, frontK) + (crease - corner) * mix(0.74, 0.95, frontK) + corner * mix(0.72, landmark ? 1.05 : 1.5, frontK) + inner * mix(0.72, 0.84, frontK), uInkHand.x);
    // 4. density falls with distance: the interior goes first (from 80 m), then most creases (from 220 m), then some of
    //    the outline (from 500 m); each stroke has its own threshold, and fades out over a short band rather than popping
    if (uMPerW > 0.0) {
      float dropI = smoothstep(80.0, 240.0, dm);
      float dropC = whole ? 0.6 * smoothstep(220.0, 700.0, dm) : 0.85 * smoothstep(200.0, 620.0, dm);
      float dropS = (wt >= 1.7 ? 0.35 : 0.7) * (whole ? 0.7 : 1.0) * smoothstep(whole ? 500.0 : 380.0, whole ? 1400.0 : 1200.0, dm);   // the eaves and the landmarks' outline stay longest
      // the big shapes keep their line: a stroke long on the screen (a tower, a dome's drum, a palace's roofline) is not dropped
      float drop = (inner * dropI + crease * dropC + sil * dropS) * (1.0 - smoothstep(22.0, 60.0, len));
      // where the rows of roofs lie so flat before the eye that they close up (some 10 m of depth in a few pixels), their lines ran
      // together into one black band that flickered: there half of them go, long or not, and the rest go finer (Mac check 46, Baghdad)
      float rowPx = abs((projectionMatrix * modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).y) / max(0.5 * (a.w + b.w), 1e-6) * 0.5 * uResolution.y * 10.0 * max(uEye.y - 0.5 * (s0.y + s1.y), 0.0) / max(dm, 1.0);
      float crowd = landmark ? 0.0 : min(uInkAir.z, 1.0) * smoothstep(150.0, 280.0, dm) * (1.0 - smoothstep(2.0, 6.5, rowPx));
      drop = max(drop, (sil > 0.5 ? 0.55 : 0.8) * crowd);
      width *= 1.0 - 0.35 * crowd;
      handKeep = mix(1.0, smoothstep(drop - 0.12, drop + 0.12, r1), uInkHand.w);
      // the accents that stay are a touch firmer, as the inker's few far strokes are
      width *= mix(1.0, 1.0 + 0.15 * crease * dropC, uInkHand.w);
    }
    // 2. at the ends: on about half of the strokes the pen runs past the corner (up to 4 px near, the outline most), on
    //    about 15 % it stops a hair short of it, the rest meet; nearer the eye, the bigger the gesture
    float nearG = uMPerW > 0.0 ? 1.0 - smoothstep(40.0, 400.0, dm) : 0.0;
    float g = uInkHand.y * mix(0.35, 1.0, nearG) * smoothstep(20.0, 70.0, len) * (1.0 - 0.7 * inner);   // short strokes (a window's frame) meet
    float overMax = mix(1.6, 4.2, sil) + 1.2 * crease + (landmark ? 0.0 : 3.5) * frontK * (sil + crease);
    // (measured from the pen's round cap, half its width past the corner, where a meeting stroke ends)
    handExtA = 0.5 * width + g * (r2 < 0.5 ? overMax * (0.4 + 0.6 * r3) : (r2 > 0.85 ? -mix(1.0, 2.0, r3) - 0.5 * width : 0.0));
    handExtB = 0.5 * width + g * (r4 < 0.5 ? overMax * (0.4 + 0.6 * r5) : (r4 > 0.85 ? -mix(1.0, 2.0, r5) - 0.5 * width : 0.0));
    handExtA = max(handExtA, -0.2 * len); handExtB = max(handExtB, -0.2 * len);
    // round 4: far off the pen no longer closes every shape: on two strokes in five it leaves off a third or half way before the end
    if (uMPerW > 0.0 && r6 < 0.4 && !whole) { float cut = -len * (0.2 + 0.35 * r3) * smoothstep(190.0, 420.0, dm); if (r2 < 0.5) handExtA = min(handExtA, cut); else handExtB = min(handExtB, cut); }
    // a piece that runs on into the next one meets it exactly: no cap, no taper
    bool jA = mod(joints, 2.0) > 0.5, jB = joints > 1.5;
    if (jA) handExtA = -0.5;
    if (jB) handExtB = -0.5;
    vHandEnds = vec3(-handExtA, len + handExtB, len);
    vHandJ = vec2(jA ? 1.0 : 0.0, jB ? 1.0 : 0.0);
    // 3. lost in the light: a level stroke on a wall that faces both the eye and the sun (the wall's normal is the edge's
    //    level perpendicular, turned to the eye), and on some of the uprights a stretch, as the pen lifts in the highlights
    vec3 ew = s1 - s0;
    float lenW = length(ew);
    float level = lenW > 1e-3 ? 1.0 - smoothstep(0.35, 0.7, abs(ew.y) / lenW) : 0.0;
    vec2 nx = lenW > 1e-3 ? normalize(vec2(-ew.z, ew.x) + 1e-6) : vec2(0.0, 1.0);
    vec3 mid = 0.5 * (s0 + s1);
    if (dot(nx, uEye.xz - mid.xz) < 0.0) nx = -nx;
    float lit = smoothstep(0.15, 0.65, dot(vec3(nx.x, 0.0, nx.y), normalize(uSunDir)));
    float upright = 1.0 - level;
    // how much of a stroke is lost, and how deep: the interior most, the outline least (it only thins)
    // round 2: seldom, and as a pen lifted for a moment, not a fade: with two strokes in three losing a stretch a wall's
    // edges read as a dotted line (Cairo)
    // round 16 (Astra, four towns: "too evenly finished"): twice as often and a longer lift, still one lift to a stroke
    float chance = level * lit * (inner * 0.2 + crease * 0.24 + sil * 0.12) + upright * (inner * 0.08 + crease * 0.12);
    float on = (joints > 0.5 ? 0.0 : 1.0) * step(r6 * 0.999, chance) * step(70.0, len) * uInkHand.z;
    vHandLost = vec3(0.3 + 0.4 * r5, on * mix(0.03, 0.10, r4), on);
  }
`;

/** Fragment-shader chunk: declarations. */
export const HAND_FRAG_DECL = /* glsl */`
uniform vec4 uInkHand;
uniform vec2 uResolution;
varying vec2 vHandSa;
varying vec2 vHandDir;
varying vec3 vHandEnds;
varying vec3 vHandLost;
varying vec2 vHandJ;
`;

/**
 * Fragment-shader chunk, run before the coverage: from the pixel's place along the stroke (from gl_FragCoord, so it is
 * true on the screen) it cuts the stroke at the pen's own ends, tapers to them, and lifts the pen over the lit stretch.
 * Sets handEndPx (pixels to the nearer end).
 */
export const HAND_FRAG_MAIN = /* glsl */`
  float handEndPx = 1e4;
  if (dot(uInkHand, vec4(1.0)) > 0.0) {
    float u = dot(gl_FragCoord.xy - 0.5 * uResolution - vHandSa, vHandDir);
    if (u < vHandEnds.x - 0.5 || u > vHandEnds.y + 0.5) discard;
    handEndPx = min(u - vHandEnds.x + 1e3 * vHandJ.x, vHandEnds.y - u + 1e3 * vHandJ.y);
    if (vHandLost.z > 0.0) {
      float tt = u / max(vHandEnds.z, 1.0);
      float gapPx = (abs(tt - vHandLost.x) - vHandLost.y) * max(vHandEnds.z, 1.0);   // pixels to the lifted stretch
      if (gapPx < 0.0) discard;
      handEndPx = min(handEndPx, gapPx + 2.0);   // the line thins to it, as it does to its ends
    }
  }
`;
