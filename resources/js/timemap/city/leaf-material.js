import * as THREE from 'three';
import { LEAF_RAMPS, LEAF_INK, SKY_HORIZON } from './palette.js';
import { createCityUniforms } from './wash-material.js';
import { LOD_FRAG_DECL, LOD_VERT_DECL, nowUniform } from './lod-fade.js';

// Drawn foliage: a hybrid of 3D volume and 2D drawing. A plant (foliage.js) is a smooth-union (metaball) crown that
// gives the volume and the light, dressed with small leaf clumps that always face the eye, each a scalloped blob.
// Every clump is there twice: once in ink, a pen's width bigger and pushed away from the eye, and once in wash in
// front of it. So the wash covers all the ink except round the outside of the whole crown: that is the etched, scalloped
// outline, and it follows the silhouette from any side without a second pass over the picture. Trunk and branches are
// ribbons drawn the same way. Pen marks (curls and hatching) lie on the crown as clumps of their own.
// No textures: the wash, its granulation, the pooled edges and the pen are all made here.

/** What a vertex belongs to (aCard.w). They are drawn in this order: ink first, then the wash that covers it, then the marks. */
export const LEAF = { ink: 0, body: 1, wash: 2, mark: 3, limbInk: 4, limb: 5, twig: 6 };
/** Which row of LEAF_RAMPS colours it (aTone.z). */
export const SPECIES = {
  pine: 0, cypress: 1, bush: 2, bark: 3,
  palm: 4, palmTrunk: 5, date: 6, plane: 7, lime: 8, oak: 9, poplar: 10, olive: 11, orange: 12, orangeFruit: 13, fig: 14, tamarisk: 15,
};
/**
 * How a row is drawn (the shader's style), by SPECIES: 0 round scalloped clumps (pine), 1 tufts drawn up to a point
 * (cypress), 2 broad deeply cut leaves (bush), 3 bark, 4 fruit (a round dot with its ring of pen), 5 a palm frond (a ribbon
 * cut into leaflets), 6 a palm's trunk (bark in criss-cross rings of old leaf bases). The first four rows are their own style.
 */
export const LEAF_STYLE = [0, 1, 2, 3, 5, 6, 4, 0, 0, 0, 0, 0, 0, 4, 0, 1];

const VERT = /* glsl */`
attribute vec4 aCard;   // corner x, corner y, radius (or half width), kind (LEAF)
attribute vec3 aTone;   // 0 deep shade .. 1 full light, seed, species
uniform float uStyle[ROWS];
uniform vec3 uEye;
uniform vec3 uSunDir;
uniform vec2 uResolution;
uniform float uPx;
uniform float uRise;
${LOD_VERT_DECL}
varying vec2 vQ;
varying vec3 vCard;     // radius in metres, kind, metres in a pixel
varying vec3 vTone;
varying float vPen;     // the pen's width here, pixels
varying float vW;
varying vec2 vFrom;      // metres from the plant's foot, across the view and up: the paper the crown is painted and hatched on
varying float vPlant;    // its own part of that paper
varying float vSty;      // how its row is drawn (LEAF_STYLE)
varying float vUnit;     // metres to a unit along a ribbon (foliage.js limb: 40 to the plant's height); of a ring its share of ink
void main() {
  float sty = uStyle[int(aTone.z + 0.5)];
  vSty = sty;
  mat4 M = modelMatrix;
  vShare = uShare;
  #ifdef USE_INSTANCING
    mat4 I = instanceMatrix;
    vShare = shareOf(I[3][3]);      // (its last number: how far it has come or gone, lod-fade.js)
    if (abs(vShare) < 0.003) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    I[3][3] = 1.0;
    M = modelMatrix * I;
  #endif
  float kind = aCard.w;
  float s = length(M[1].xyz);
  vUnit = s / 40.0;
  vec3 c = (M * vec4(position, 1.0)).xyz;
  if (uRise < 0.9999) c.y = M[3][1] + (c.y - M[3][1]) * uRise;
  vec3 n = normalize(mat3(M) * normal);
  vec3 toEye = uEye - c;
  float dist = length(toEye);
  vec3 V = toEye / dist;
  mat4 PV = projectionMatrix * viewMatrix;
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), V) + vec3(1e-5, 0.0, 0.0));
  vec3 up = cross(V, right);
  // metres in a pixel at the plant: from one metre to the right on screen
  vec4 a = PV * vec4(c, 1.0), b = PV * vec4(c + right, 1.0);
  float mpp = 1.0 / max(length((b.xy / b.w - a.xy / a.w) * 0.5 * uResolution), 1e-3);
  float r = aCard.z * s;
  // the pen: firm close by, finer on a small far tree
  // (round 31, bart: the biggest lines half as thick: a trunk's at most 0.8 of the pen, a crown's 1; both were 1.6)
  float pen = uPx * mix(0.45, kind > 3.5 ? 0.8 : 1.0, smoothstep(40.0, 420.0, s * (sty > 1.5 ? 4.0 : 1.0) / mpp / uPx));
  if (sty > 1.5 && kind < 3.5) pen *= 0.8;        // a finer line round the leaves of a bush
  // look5/drawn: and finer still round a leaf only a few pixels wide, or a small far bush closes up into a black blot
  bool small5 = kind < 0.5 && (sty > 1.5 || aTone.z > 14.5);   // (bushes and the tamarisk; the pines and cypresses keep their line)
  if (small5) pen *= mix(0.12, 1.0, smoothstep(1.2, 3.4, r / max(mpp * uPx, 1e-4)));
  // Only the clumps on the outline carry ink: one that looks at the eye would draw its own contour inside the crown. It
  // thins away as a clump turns to the eye, so nothing pops. A bush keeps some, as its leaves are drawn one by one.
  if (kind < 0.5) {
    float facing = dot(n, V);
    pen *= sty > 4.5 && sty < 5.5 ? 0.35 : sty > 1.5 ? 1.0 : 1.0 - smoothstep(0.30, 0.62, facing);
    if (pen < 0.05) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  }
  float push = 0.0;
  vec3 p = c;
  vec2 q = aCard.xy;
  if (kind > 3.5) {                                   // a limb: a ribbon along its axis, turned to the eye
    vec3 side = normalize(cross(n, V) + 1e-5);
    float grow = kind < 4.5 ? 1.0 + (pen + 1.0) * mpp / r : 1.0 + mpp / r;
    if (kind > 5.5) grow = 1.0 + 0.6 * pen * mpp / r;       // a twig is one thin stroke, also far off
    p += side * q.x * r * grow;
    q.x *= grow;
    if (kind < 4.5) push = (sty > 4.5 && sty < 5.5 ? 0.003 : 0.03) * s;   // every frond of a palm has its own outline over those behind it
    // a twig is drawn over the near side of the crown it runs into, as a pen would; not when the eye looks down on it
    if (kind > 5.5) push = -0.18 * s * (1.0 - smoothstep(0.02, 0.08, V.y));
  } else if (kind > 0.5 && kind < 1.5) {
    p = c;
  } else {
    float grow = kind < 0.5 ? 1.0 + (2.0 * pen + 1.0) * mpp / r : 1.0 + mpp / r;
    p += (right * q.x + up * q.y) * r * grow;
    q *= grow;
    if (sty > 0.5 && sty < 1.5) p += (up * q.y * 0.45 - right * q.x * 0.25) * r;    // the tufts of a cypress are drawn tall
    if (kind < 0.5) push = (sty > 3.5 && sty < 4.5 ? 0.004 : sty > 1.5 ? 0.10 : sty > 0.5 ? 0.03 : PUSH) * s;   // a fruit's ring lies just behind it
    else if (kind > 2.5) push = -0.02 * s;            // the marks lie on the clumps
  }
  p -= normalize(uEye - p) * push;              // away along the eye's own ray: it stays where it is on screen
  vQ = q;
  vFrom = vec2(dot(p - M[3].xyz, right), dot(p - M[3].xyz, up));     // by the eye's own up, or a crown seen from above gets stripes
  vPlant = fract(dot(M[3].xz, vec2(0.137, 0.271))) * 60.0;
  vCard = vec3(r, kind, mpp);
  float sun = kind > 3.5 ? 0.3 : dot(n, uSunDir);
  vTone = vec3(aTone.x + 0.16 * (sun - 0.3), aTone.y, aTone.z);
  vPen = pen;
  if (kind < 0.5) vUnit = small5 ? smoothstep(0.08, 0.42, pen / max(uPx, 1e-4)) : 1.0;      // (a clump's ring: how much of it is ink)
  gl_Position = PV * vec4(p, 1.0);
  vW = gl_Position.w;
}`;

const FRAG = /* glsl */`
uniform vec3 uRamp[ROWS * 4];
uniform vec3 uInk;
uniform vec3 uPaper;
uniform float uFade;
uniform float uMPerW;
uniform vec2 uHaze;
uniform vec3 uHazeCol;
varying vec2 vQ;
varying vec3 vCard;
varying vec3 vTone;
varying float vPen;
varying float vW;
varying vec2 vFrom;
varying float vPlant;
varying float vSty;
varying float vUnit;
${LOD_FRAG_DECL}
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
// the edge of a clump: a few rounded leaves between cusps, no two alike. Returns its radius (1 = the card's own) at q
float scallop(vec2 q, float seed, float species) {
  if (abs(species - 4.0) < 0.5) return 0.84 + 0.05 * sin(atan(q.y, q.x) * 3.0 + seed * 40.0);   // a fruit: nearly round
  if (abs(species - 1.0) < 0.5) {                        // a cypress: a tuft drawn up to a point, leaning a little
    float up = clamp((q.y + q.x * (seed - 0.5) * 0.9) / max(length(q), 1e-3), 0.0, 1.0);
    return 0.42 + 0.46 * pow(up, 7.0) + 0.05 * sin(atan(q.y, q.x) * 5.0 + seed * 40.0);
  }
  if (species > 1.5) {                                   // a bush: broad leaves, deeply cut
    float a = atan(q.y, q.x) + seed * 23.0;
    float m = 5.0 + floor(seed * 2.99), v = a / 6.28319 * m, j = mod(floor(v), m), g = fract(v);
    float z = hash(vec2(j, seed * 91.0));
    return 0.40 + (0.34 + 0.25 * z) * pow(max(sin(g * 3.14159), 0.0), 0.75);
  }
  float n = 7.0 + floor(seed * 3.99);
  float an = atan(q.y, q.x) / 6.28319;
  float u = (an + 0.05 * sin(6.28319 * (2.0 * an + seed * 9.0)) + seed * 7.3) * n;
  float k = mod(floor(u), n), f = fract(u);
  float size = hash(vec2(k, seed * 91.0));
  return 0.60 + 0.12 * size + 0.28 * pow(max(sin(pow(f, 0.7 + 0.7 * size) * 3.14159), 0.0), 0.7) * (0.4 + 0.6 * size);
}
// A ribbon's edge, as the pixels this point lies outside it (negative inside); px: its half width in pixels.
// Look army round 2: a palm frond is a row of slender leaflets on each side of its rib, slanted to its tip, long in its
// middle and short at both ends, each with a smooth edge; they are drawn as wide as the pen can part them (every other one
// leaves as the palm gets small), so far off there is no comb of loose pixels but a feathered edge.
float frondG(vec2 q, float mpp) {
  float wide = vUnit / (FROND_K * mpp);                                  // pixels to a leaflet at its closest
  float k = FROND_K / exp2(max(0.0, ceil(log2(3.6 / max(wide, 1e-3)))));
  return q.y * k - abs(q.x) * (0.35 + 0.65 * k);
}
float ribbonOut(vec2 q, float px, float mpp) {
  float plain = (abs(q.x) - 1.0) * px;
  if (abs(vSty - 6.0) < 0.5) {                                             // a palm's trunk: the stubs of old leaves stand out of it
    float g = q.y * 0.9 + 0.35 * sign(q.x) + 0.2 * sin(q.y * 2.3);
    return (abs(q.x) - 0.80 - 0.20 * fract(g) * smoothstep(2.0, 5.0, px)) * px;
  }
  if (abs(vSty - 5.0) > 0.5) return plain;
  float g = frondG(q, mpp), x = abs(q.x);
  float w = 0.92 * (1.0 - pow(x, 2.6)) + 0.10 * (hash(vec2(floor(g), step(0.0, q.x))) - 0.5);
  float f = abs(fract(g) - 0.5) * 2.0;                                     // 0 on a leaflet's own line, 1 between two
  float fg = max(length(vec2(dFdx(q.x), dFdy(q.x))) * 0.8 + length(vec2(dFdx(q.y), dFdy(q.y))) * 0.8 * FROND_K, 1e-4);
  float seen = smoothstep(1.6, 3.6, px);
  return max(mix((x - 0.8) * px, plain, seen), mix(-9.0, (f - w) / (2.0 * fg), seen * smoothstep(0.10, 0.3, x)));
}
vec3 ramp(float t, float species) {
  int o = int(species + 0.5) * 4;
  t = clamp(t, 0.0, 1.0) * 3.0;
  // each plant its own green: one a little warmer and yellower, the next cooler (round 19)
  vec3 own = vec3(1.0) + (fract(vPlant * 0.37) - 0.5) * vec3(0.20, 0.04, -0.12);
  return own * (t < 1.0 ? mix(uRamp[o], uRamp[o + 1], t) : t < 2.0 ? mix(uRamp[o + 1], uRamp[o + 2], t - 1.0) : mix(uRamp[o + 2], uRamp[o + 3], t - 2.0));
}
// Hatching in the shade: long loose strokes that rise out of the dark foot of the crown, each as far as its own hand
// took it. Laid across the plant as seen from where the eye stands (not by the way it looks), so turning the head moves
// nothing and walking round the tree shifts them slowly. 0..1
float hatching(float tone, float mpp, float pen, float species) {
  // the hand hatches in patches, each its own way and a little curved
  vec2 pq = vFrom * vec2(0.62, 0.8) + 0.9 * (vec2(vnoise(vFrom * 0.9 + vPlant), vnoise(vFrom * 0.9 + 31.0 + vPlant)) - 0.5);
  float patchId = hash(floor(pq) + vPlant);
  vec2 in_ = fract(pq) - 0.5;
  float lean = (patchId - 0.35) * (abs(species - 1.0) < 0.5 ? 0.5 : 1.5);   // up the flame of a cypress
  // some patches are left to the wash, in others the strokes climb well up into the light
  float zone = species < 0.5 ? (patchId < 0.45 ? -0.4 : 0.02 + 0.3 * (patchId - 0.45)) : patchId < 0.25 ? -0.14 : patchId > 0.72 ? 0.22 : 0.04;
  if (abs(species - 1.0) < 0.5) zone += 0.15;
  zone -= 0.30 * smoothstep(0.24, 0.5, max(abs(in_.x), abs(in_.y)));     // a patch frays at its edges
  float u = vFrom.x - vFrom.y * lean + (abs(species - 1.0) < 0.5 ? 0.25 : 0.9) * (patchId - 0.5) * in_.y * in_.y * 4.0 + 0.16 * (vnoise(vFrom * 2.3 + vPlant) - 0.5);
  float d = 0.0;
  for (int i = 0; i < 2; i++) {
    float gap = (i == 0 ? 0.17 : 0.29) * (species < 0.5 ? 0.68 : 1.0);     // a pine is scratched the densest
    float g = u / gap + (i == 0 ? 0.0 : vFrom.y * 1.5);                // the second set crosses the first
    float k = floor(g + 0.5), kr = hash(vec2(k, 5.0 + float(i) + 50.0 * patchId));
    float reach = (i == 0 ? 0.36 : 0.26) + 0.26 * kr * kr + zone;     // up to which tone this stroke climbs
    float px = abs(g - k - 0.3 * (kr - 0.5)) / max(fwidth(g), 1e-4);
    float on = 1.0 - smoothstep(reach - 0.03, reach, tone);
    float brk = smoothstep(0.30, 0.42, vnoise(vec2(k * 7.0 + vPlant, vFrom.y * 1.9)));
    d = max(d, on * brk * clamp(0.5 - (px - pen), 0.0, 1.0));
  }
  return d * (1.0 - smoothstep(0.05, 0.085, mpp));
}
// a pen stroke along an arc round m: its distance in card units; it runs from angle a0 over span
float arc(vec2 q, vec2 m, float r, float a0, float span) {
  vec2 d = q - m;
  float a = mod(atan(d.y, d.x) - a0, 6.28319);
  if (a < span) return abs(length(d) - r);
  vec2 e0 = m + r * vec2(cos(a0), sin(a0)), e1 = m + r * vec2(cos(a0 + span), sin(a0 + span));
  return min(length(q - e0), length(q - e1));
}
void main() {
  float drop = hash(floor(gl_FragCoord.xy));
  if (drop >= uFade || notMine(drop)) discard;
  float R = vCard.x, kind = vCard.y, mpp = vCard.z;
  float seed = vTone.y;
  vec2 wp = vFrom + vPlant;
  vec3 col = uInk;
  float a = 1.0;
  // the hand: the pen presses and lifts along the edge
  float hand = vnoise(wp * 1.9 + 7.0) * 0.6 + vnoise(wp * 5.3) * 0.4;
  if (kind < 0.5) {
    float w = vPen * (0.15 + 1.6 * hand) * smoothstep(0.17, 0.28, hand);
    float sd = (length(vQ) - scallop(vQ, seed, vSty)) * R / mpp - w;
    a = clamp(0.5 - sd, 0.0, 1.0) * step(-w - 1.3, sd);          // a ring, not a disc: no dark through the seams of the wash
    col = mix(ramp(0.3, vTone.z), uInk, vUnit);   // look5: a ring thinner than a pixel is leaf, not ink
  } else if (kind > 3.5 && kind < 4.5) {
    float w = vPen * (0.45 + 0.7 * hand) * mix(0.6, 1.0, smoothstep(1.0, 5.0, R / mpp));
    a = clamp(0.5 - (ribbonOut(vQ, R / mpp, mpp) - (abs(vSty - 5.0) < 0.5 ? max(0.6 * w, 0.5) * smoothstep(0.8, 3.0, R / mpp) : abs(vSty - 6.0) < 0.5 ? 0.6 * w : w)), 0.0, 1.0);
    if (abs(vSty - 5.0) < 0.5) { a *= smoothstep(1.2, 3.0, R / mpp); col = mix(col, ramp(0.1, vTone.z), 0.35); }
  } else if (kind > 5.5) {
    // a twig: pen at its edges, bark between them where it is wide enough, gone before its end
    float w = max(R / mpp, 0.3 * vPen) * smoothstep(0.0, 0.35, vTone.x), in_ = w - abs(vQ.x) * R / mpp;
    a = clamp(0.5 + in_, 0.0, 1.0);
    if (a < 0.45) discard;                                // hardly see-through: it writes depth, and what is behind may come later
    col = mix(uInk, ramp(0.5, 3.0), 0.22 + 0.78 * smoothstep(0.7, 1.6, in_ - 0.35 * vPen));
  } else if (kind > 2.5 && kind < 3.5) {
    // the leaf marks
    float px = R / mpp, d = 9.0;
    float t = fract(seed * 13.7);
    {
      // a comma, a curl of two leaves, or a small v: the leaf marks of a pen that hardly leaves the paper
      float a0 = t * 3.4 - 0.9;
      if (seed < 0.7) {
        d = arc(vQ, vec2(0.0), 0.5, a0, 1.3 + 1.5 * fract(seed * 5.1));
        if (seed > 0.4) d = min(d, arc(vQ, vec2(0.6 * cos(a0 - 0.5), 0.6 * sin(a0 - 0.5)), 0.24, a0 - 0.9, 2.2));
      } else {
        d = min(arc(vQ, vec2(-0.55, -0.5), 0.75, 0.2 + 0.5 * t, 0.9), arc(vQ, vec2(0.62, -0.3), 0.6, 2.2 + 0.4 * t, 0.8));
      }
    }
    float w = 0.5 * vPen * (0.3 + 0.45 * hand);
    a = clamp(0.5 - (d * px - w), 0.0, 1.0) * 0.85 * smoothstep(3.0, 6.5, px);
  } else {
    float tone = vTone.x;
    float blot = vnoise(wp * 0.6 + 3.0) * 0.45 + vnoise(wp * 1.6 + 11.0) * 0.33 + vnoise(wp * 4.1) * 0.22 - 0.5;       // where the wash ran and dried
    if (kind < 1.5) {
      col = ramp(tone + 0.5 * blot, vTone.z);
    } else if (kind < 2.5) {
      float sd = (length(vQ) - scallop(vQ, seed, vSty)) * R / mpp;
      if (sd > 0.0) discard;                              // a clean cut: a soft edge here would let the ink behind through as dots
      // each clump is its own small dab: lighter on its crown, the pigment pooled in its lower edge
      float pool = smoothstep(0.35, 0.85, length(vQ)) * smoothstep(0.3, -0.6, vQ.y);
      tone += 0.10 * vQ.y - 0.26 * pool * (1.2 - tone) + 0.16 * (hash(vec2(seed * 57.0, 3.0)) - 0.5) + 0.5 * blot;
      col = ramp(tone, vTone.z);
      if (abs(vSty - 4.0) < 0.5) {
        // a fruit: one dab, lit on its upper side, a speck of paper for its shine
        col = ramp(0.55 + 0.4 * vTone.x + 0.25 * vQ.y - 0.3 * smoothstep(0.4, 0.85, length(vQ)), vTone.z);
        col = mix(col, uPaper, 0.7 * (1.0 - smoothstep(0.12, 0.2, length(vQ - vec2(-0.25, 0.3)))));
        gl_FragColor = vec4(mix(col, uHazeCol, 0.8 * smoothstep(uHaze.x, uHaze.y, uMPerW > 0.0 ? vW * uMPerW : 0.0)), 1.0);
        #include <colorspace_fragment>
        return;
      }
      // where the brush ran thin the paper shines through
      col = mix(col, mix(ramp(1.0, vTone.z), uPaper, 0.35), (abs(vSty - 1.0) < 0.5 ? 0.1 : 0.25) * smoothstep(0.08, 0.20, blot) * smoothstep(0.4, 0.9, tone));
      col = mix(col, uInk, (abs(vSty - 1.0) < 0.5 ? 0.72 : 0.5) * hatching(tone - 0.25 * blot, mpp, 0.2 * vPen, vSty));
      if (abs(vSty - 1.0) > 0.5) {
        // many clumps carry a short scalloped arc of pen on their upper edge, more of them down in the shade
        float turn = (hash(vec2(seed * 31.0, 7.0)) - 0.5) * 1.9, some = hash(vec2(seed * 77.0, 1.0)), wide_ = hash(vec2(seed * 13.0, 9.0));
        float facing = dot(vQ, vec2(sin(turn), cos(turn))) / max(length(vQ), 1e-3);
        float w = (vSty > 1.5 ? 0.55 : 0.36) * vPen * (0.5 + hand) * smoothstep(0.25 + 0.55 * wide_, 0.75 + 0.25 * wide_, facing);
        float arc_ = clamp(0.5 + w - abs(sd + 0.5 + w), 0.0, 1.0) * step(0.12, w);
        col = mix(col, uInk, 0.9 * arc_ * step(some, 0.95 - 0.55 * vTone.x) * smoothstep(2.5, 6.0, R / mpp));
      }
    } else {
      a = clamp(0.5 - ribbonOut(vQ, R / mpp, mpp), 0.0, 1.0);
      float streak = vnoise(vec2(vQ.x * 2.5 + seed * 40.0, vQ.y * 1.4));
      col = ramp(tone - 0.34 * smoothstep(-0.1, 1.0, vQ.x) + 0.35 * (streak - 0.5), vTone.z);
      if (abs(vSty - 5.0) < 0.5) {
        // a frond: one side of the rib in the light, the other a second wash; the rib and, close by, the leaflets' lines in pen
        float side_ = smoothstep(-0.06, 0.06, vQ.x);
        col = ramp(tone + 0.20 - 0.26 * side_ + 0.22 * (streak - 0.5), vTone.z);
        float g = frondG(vQ, mpp), f = fract(g), many = vUnit / (FROND_K * mpp);
        float gw = max(fwidth(vQ.y) * FROND_K + fwidth(vQ.x), 1e-4);
        float leaf = clamp(0.4 + 0.3 * vPen - min(f, 1.0 - f) / gw, 0.0, 1.0) * smoothstep(2.0, 5.0, many) * smoothstep(0.08, 0.2, abs(vQ.x));
        float rib = clamp(0.35 + 0.35 * vPen - abs(vQ.x) * R / mpp, 0.0, 1.0) * smoothstep(1.2, 3.0, R / mpp);
        col = mix(col, uInk, max(0.45 * leaf, 0.7 * rib));
      } else if (abs(vSty - 6.0) < 0.5) {
        // a palm's trunk: the old leaf bases, two sets of rings that cross
        float g1 = vQ.y * 0.9 + vQ.x * 0.35, g2 = vQ.y * 0.9 - vQ.x * 0.35, fg = max(fwidth(g1), 1e-4);
        float ring = max(clamp(0.5 + 0.4 * vPen - min(fract(g1), 1.0 - fract(g1)) / fg, 0.0, 1.0), clamp(0.5 + 0.4 * vPen - min(fract(g2), 1.0 - fract(g2)) / fg, 0.0, 1.0));
        col = mix(col, uInk, 0.6 * ring * (1.0 - smoothstep(0.25, 0.5, fg)));
        col = mix(col, uInk, 0.10 * step(0.35, vQ.x) * (1.0 - smoothstep(0.25, 0.5, fg)));      // its shade side
      } else {
        // a few strokes of bark
        float bk = vnoise(vec2(vQ.x * 3.0 + seed * 17.0, vQ.y * 0.9 + 5.0));
        col = mix(col, uInk, 0.55 * smoothstep(0.70, 0.76, bk) * smoothstep(3.0, 7.0, R / mpp));
      }
    }
    // the paper's grain, where a pixel is fine enough to show it
    float g = vnoise(wp * 9.0) * 0.5 + vnoise(wp * 23.0) * 0.5 - 0.5;
    col *= 1.0 + 0.16 * g * (1.0 - smoothstep(0.03, 0.12, mpp));
  }
  if (a < (kind < 0.5 || (kind > 3.5 && kind < 4.5) ? 0.3 : 0.04)) discard;
  float dist = uMPerW > 0.0 ? vW * uMPerW : 0.0;
  col = mix(col, uHazeCol, 0.8 * smoothstep(uHaze.x, uHaze.y, dist));
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;

/**
 * @param {ReturnType<typeof createCityUniforms>} uniforms shared with the houses
 * @param {number} push how far the ink lies behind its own clump, as a share of the tree's height
 */
export function createLeafMaterial(uniforms = createCityUniforms(), push = 0.17) {
  const ramp = LEAF_RAMPS.flat().map((h) => new THREE.Color(h));
  uniforms.uNow ??= nowUniform();
  uniforms.uShare ??= { value: 1 };
  return new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uRamp: { value: ramp }, uStyle: { value: LEAF_STYLE.slice() }, uInk: { value: new THREE.Color(LEAF_INK) }, uPaper: { value: new THREE.Color(SKY_HORIZON) } },
    defines: { PUSH: push.toFixed(3), ROWS: LEAF_RAMPS.length, FROND_K: '1.7' },
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.DoubleSide,
    transparent: true,     // for the soft edge of the pen only: everything writes depth
    depthWrite: true,
    depthTest: true,
  });
}
