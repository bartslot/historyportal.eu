// Look army round 3, the PARTS: everything hung on a building or standing on it, drawn with pen and wash instead of filled
// with one colour. The parts say what they are (the `mat` of wash-material.js) and how they lie (`ruv`), and the drawing is
// done here, in the shader, so it costs no geometry:
//   timber 2    boards, beams, shutters, brackets. ruv: metres along the grain, metres across it. Uneven boards, the pen in
//               their joints, a few strokes of grain. A pale colour is dressed stone and gets none of it
//   lattice 15  an oriel's front or side (Cairo's mashrabiya). ruv: x in panels, y 0..1 up it. Board panels, turned lattice, rails
//   brick 16    chimneys. ruv: x metres round the shaft (+ 8 m for every other seed), y metres below its cap. Red: brick, with
//               some plaster left on it; pale: dressed stone. Soot and the cap's shadow at the top
//   cloth 17    awnings and mats. ruv: x metres across (+ 8 m per kind: 0-2 plain, 3-4 striped, 5 reed), y 0..1 down the cloth,
//               1..2 down the scalloped edge that hangs in front
//   rail 18     a railing on a quad: ruv.x metres along, y 0..1 up it. Posts, rails, balusters; the rest is not there
//   ashlar 19   the stone of a monument: the wall's own paper and wash (MAT.stone) and over it its courses in a light pen
//   tile 21     glazed tile (Isfahan): scrolls and rosettes, a band of writing, a shaft's lattice. ruv: tileUv
//   corbels 20  the row of small arches under a parapet that stands out. ruv: x in arches, y 0..1 up it
// Every line is sized by screen derivatives and fades before it would crowd.

/** Metres along the grain and across it for the four corners of a timber quad; the grain runs down its long side. */
export function grainUv(a, b, c) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), h = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]);
  const k = 4 * (Math.floor(Math.abs(a[0] * 3.1 + a[1] * 5.3 + a[2] * 1.7)) % 40), w = Math.min(l, h), o = w < 0.36 ? k + 0.105 - w / 2 : k;   // each its own boards; a beam is one of them
  return l >= h ? [[0, o], [l, o], [l, o + h], [0, o + h]] : [[0, o], [0, o + l], [h, o + l], [h, o]];
}

/** ruv of a cloth w metres wide, sewn by `seed` (plain or striped); part 0: the slope, 1: the scalloped edge in front. */
export const clothUv = (w, seed = 1, part = 0, kind = Math.floor(((seed ?? 1) * 0.618034) % 1 * 5)) => [[kind * 8, part], [kind * 8 + w, part], [kind * 8 + w, part + 1], [kind * 8, part + 1]];

/**
 * ruv of glazed tile on a face from x0 to x1 (metres along it) and y0 to y1. kind 0: a field of scrolls and rosettes, 1: a band of
 * writing (y 0..1 up it, x in heights of the band), 2: a minaret's lattice of glazed brick, 3: a dome's
 * great scrolls, 4: no glaze, a vault of plain brick in rings.
 */
export const tileUv = (kind, x0, x1, y0, y1) => [[kind * 96 + x0, y0], [kind * 96 + x1, y0], [kind * 96 + x1, y1], [kind * 96 + x0, y1]];

/** Vertex shader: declarations, and the block at the end of main(). */
export const PIECE_VERT_DECL = /* glsl */`
varying vec3 vPiece;   // an instanced box: the size of this face (along the grain, across it) and a number of its own; else 0
varying float vPart;   // 1: the stone of a monument
`;
export const PIECE_VERT_MAIN = /* glsl */`
  vPiece = vec3(0.0);
  vPart = 0.0;
  if (abs(mat - 19.0) < 0.5) { vMat = 3.0; vPart = 1.0; }
  #ifdef USE_INSTANCING
  if (abs(mat - 2.0) < 0.5) {
    vec3 L = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vec3 q = position * L, an = abs(normal);
    vec2 A = an.x > 0.5 ? q.yz : an.y > 0.5 ? q.xz : q.xy, H = an.x > 0.5 ? L.yz : an.y > 0.5 ? L.xz : L.xy;
    if (H.x < H.y) { A = A.yx; H = H.yx; }
    vRuv = A + 0.5 * H;
    vPiece = vec3(H, 0.05 + 0.9 * fract(dot(instanceMatrix[3].xyz, vec3(0.37, 0.73, 0.51))));
  }
  #endif
`;

/** Fragment shader: functions, after wash-look.js (penHatch, blotchField) and detail-marks.js (tornNoise). */
export const PIECE_LOOK_FN = /* glsl */`
varying vec3 vPiece;
varying float vPart;
const vec3 PK_PEN = vec3(0.040, 0.024, 0.015);
float pkLine(float d, float mpp) { return 1.0 - smoothstep(0.4, 1.15, abs(d) / mpp); }          // a hair of the pen, d metres off
float pkIn(float d, float mpp) { return smoothstep(-0.55, 0.55, d / mpp); }                      // a crisp edge, inside where d > 0
float pkSee(float size, float mpp) { return smoothstep(2.6, 5.5, size / mpp); }                  // only while a thing is some pixels
// a wash laid in two goes, each with a dried edge
vec3 pkWash(vec3 c, vec2 p, float mpp, float amt) {
  float f = 0.62 * vnoise(p * 0.9) + 0.38 * mix(0.5, vnoise(p * 3.1 + 5.0), smoothstep(0.2, 0.06, mpp));
  float fw = max(length(vec2(dFdx(f), dFdy(f))), 1e-5);
  float a = smoothstep(-0.6, 0.6, (f - 0.42) / fw), b = smoothstep(-0.6, 0.6, (f - 0.60) / fw);
  return c * mix(vec3(1.0), vec3(0.93, 0.89, 0.83), amt * a) * mix(vec3(1.0), vec3(0.90, 0.85, 0.78), amt * b);
}
// boards: q metres along the grain and across it; H the face's size (0: not known); seed 0..1; un: how far it turns from the light
vec3 pkWood(vec3 c, vec2 q, vec2 H, float seed, float un, float mppIn) {
  float fu = max(fwidth(q.x), 1e-5), fv = max(fwidth(q.y), 1e-5);
  bool one = H.y > 0.0 && H.y < 0.36;
  const float BW = 0.21;
  float kn = floor(q.y / BW + 0.5);
  float jp = (kn + 0.34 * (hash(vec2(kn, 3.0 + seed * 90.0)) - 0.5)) * BW + 0.012 * (vnoise(vec2(q.x * 1.3, kn * 5.0)) - 0.5);
  float dj = q.y - jp;
  float id = one ? seed * 91.0 : (dj < 0.0 ? kn - 1.0 : kn) + seed * 91.0;
  float bs = one ? 1.0 : pkSee(BW, fv);
  c *= mix(1.0, 0.80 + 0.40 * hash(vec2(id, 1.7)), bs);
  c *= mix(vec3(1.0), mix(vec3(1.05, 0.96, 0.84), vec3(0.96, 1.0, 1.08), hash(vec2(id, 8.1))), bs);
  c = pkWash(c, vec2(q.x * 0.9, q.y * 2.2) + id * 3.1, max(fu, fv), 0.8);
  // the grain: strokes 5 px or so apart that start and stop, closer where the wood turns from the light
  float gv = q.y + 0.016 * (vnoise(vec2(q.x * 1.1, id * 7.0)) - 0.5);
  float lvl = max(log2(fv * 4.6 / 0.028), 0.0), l0 = floor(lvl), sp = 0.028 * exp2(l0);
  float gi = floor(gv / sp + 0.5), gline = 1.0 - smoothstep(0.3, 1.0, abs(gv - gi * sp) / fv);
  float odd = mod(gi, 2.0) > 0.5 ? 1.0 - smoothstep(0.1, 0.6, lvl - l0) : 1.0;
  float run = step(mix(0.60, 0.42, un), vnoise(vec2(q.x * 1.25 + gi * 3.7, gi * 7.7 + id)));
  c = mix(c, c * vec3(0.42, 0.34, 0.28), 0.72 * gline * odd * run * (1.0 - smoothstep(2.2, 3.6, lvl)));
  // a knot here and there
  vec2 kc = vec2(floor(q.x / 1.7), id), kp = vec2((kc.x + 0.2 + 0.6 * hash(kc)) * 1.7 - q.x, (one ? 0.5 * H.y - q.y : dj - (dj < 0.0 ? -0.5 : 0.5) * BW));
  float kr = length(kp * vec2(0.55, 1.0)), ks = step(hash(kc + 4.4), 0.3) * pkSee(0.05, fv);
  c = mix(c, PK_PEN, 0.75 * ks * max(pkLine(kr - 0.034, fv), 1.0 - smoothstep(0.008, 0.016, kr)));
  // the joints of the boards, and round a loose beam its own edges
  if (!one) c = mix(c, PK_PEN, 0.8 * bs * (1.0 - smoothstep(0.35, 1.1 + 0.5 * hash(vec2(kn, 2.0)), abs(dj) / fv)));
  if (H.y > 0.0) {
    float e = min(min(q.y, H.y - q.y) / fv, min(q.x, H.x - q.x) / fu);
    c = mix(c, PK_PEN, 0.85 * (1.0 - smoothstep(0.7, 1.7, e)) * smoothstep(2.5, 5.0, H.y / fv));
  }
  return c;
}
vec3 pkLattice(vec3 c, vec2 q) {
  const float PW = 0.8, PH = 2.4;
  vec2 m = vec2(q.x * PW, clamp(q.y, 0.0, 1.0) * PH);
  float fx = max(fwidth(m.x), 1e-5), fy = max(fwidth(m.y), 1e-5), mpp = max(fx, fy);
  float pid = floor(q.x), px = fract(q.x) * PW;
  float lo = m.y < 0.70 ? 0.09 : m.y < 1.92 ? 0.76 : 1.98, hi = m.y < 0.70 ? 0.64 : m.y < 1.92 ? 1.86 : 2.30;
  float k = m.y < 0.70 ? 0.0 : m.y < 1.92 ? 1.0 : 2.0;
  float d = min((min(px, PW - px) - 0.055) / fx, min(m.y - lo, hi - m.y) / fy);                 // pixels into the panel
  c *= 0.90 + 0.2 * hash(vec2(pid, 3.0));
  c = pkWash(c, m * 1.6 + pid, mpp, 1.0);
  vec3 wood = mix(c, c * vec3(0.5, 0.42, 0.36), 0.6 * pkLine(fract((px < 0.1 ? px : m.y) / 0.03 + 0.5) * 0.03 - 0.015, px < 0.1 ? fx : fy) * step(0.5, vnoise(m * vec2(3.0, 5.0))) * pkSee(0.03, mpp));
  vec3 dark = c * vec3(0.16, 0.12, 0.10) + vec3(0.012, 0.007, 0.004);
  vec3 inner;
  if (k < 0.5) {                                                                                 // boards, a raised field in each
    float g = fract(px / 0.115) - 0.5;
    inner = c * vec3(0.86, 0.80, 0.74);
    inner = mix(inner, PK_PEN, 0.62 * pkLine(g * 0.115, fx) * pkSee(0.115, fx));
    inner = mix(inner, PK_PEN, 0.6 * pkLine(min(min(px, PW - px) - 0.11, min(m.y - lo, hi - m.y) - 0.07), mpp) * pkSee(0.08, mpp));
  } else {                                                                                       // turned lattice: bars with a bead at every crossing
    vec2 l = vec2(px - 0.055, m.y - lo);
    float n = k < 1.5 ? 6.0 : 8.0, cw = (PW - 0.11) / n, ch = (hi - lo) / (k < 1.5 ? 10.0 : 3.0);
    vec2 g = (fract(vec2(l.x / cw, l.y / ch)) - 0.5) * vec2(cw, ch);
    g = vec2(0.5 * cw - abs(g.x), 0.5 * ch - abs(g.y));                                          // metres to the nearest bar's middle
    float sd = min(min(g.x, g.y) - 0.013, length(g) - 0.036);
    float hole = pkIn(sd, mpp);
    float see = smoothstep(2.6, 4.6, cw / mpp);
    bool open_ = k < 1.5 && hash(vec2(pid, 6.6)) < 0.22 && m.y < 1.32;                           // a small shutter standing open
    vec3 lat = mix(wood * 1.06, dark, open_ ? 1.0 : hole);
    inner = mix(mix(wood, dark, 0.42), lat, see);
    inner = mix(inner, dark, 0.6 * (1.0 - smoothstep(0.0, 0.16, hi - m.y)) * step(hash(vec2(floor(l.x / cw), 4.0)), 0.9));   // dark under the rail
    if (open_) inner = mix(inner, PK_PEN, 0.0);
  }
  vec3 o = mix(wood, inner, smoothstep(-0.5, 0.5, d));
  o = mix(o, PK_PEN, 0.9 * (1.0 - smoothstep(0.5, 1.25, abs(d))) * pkSee(0.3, mpp));
  // the mouldings: a line on every rail
  for (int i = 0; i < 3; i++) { float y = i == 0 ? 0.045 : i == 1 ? 0.70 : 2.35; o = mix(o, PK_PEN, 0.7 * pkLine(m.y - y, fy) * pkSee(0.12, fy)); }
  return o;
}
vec3 pkBrick(vec3 c, vec2 q, float un) {
  float seed = floor(q.x / 8.0);
  vec2 fq = max(fwidth(q), vec2(1e-5)); float mpp = max(fq.x, fq.y);
  bool red = c.g < c.r * 0.62;
  if (!red) c = mix(c, vec3(1.0, 0.95, 0.855), 0.5);
  vec2 bs = red ? vec2(0.27, 0.105) : vec2(0.58, 0.31);
  float w = 0.012 * (vnoise(q * vec2(2.0, 6.0) + seed) - 0.5);
  float row = floor((q.y + w) / bs.y), bx = q.x / bs.x + 0.5 * mod(row, 2.0) + (red ? 0.0 : 0.5 * hash(vec2(row, seed)));
  vec2 id = vec2(floor(bx), row + seed * 3.0);
  float see = pkSee(bs.y, fq.y);
  float h = hash(id + 2.0);
  vec3 b = c * mix(vec3(1.0), red ? (0.80 + 0.36 * h) * mix(vec3(1.05, 0.96, 0.9), vec3(1.0, 1.08, 1.12), hash(id + 5.0)) : vec3(0.90 + 0.14 * h), see);
  b = pkWash(b, q * 1.3 + seed, mpp, red ? 0.6 : 0.8);
  float joint = max(pkLine((fract((q.y + w) / bs.y + 0.5) - 0.5) * bs.y, fq.y), pkLine((fract(bx + 0.5) - 0.5) * bs.x, fq.x));
  float gone = red ? 1.0 : 0.30 + 0.70 * step(0.52, vnoise(q * 1.9 + seed * 3.0));
  b = mix(b, red ? b * vec3(0.38, 0.27, 0.22) : PK_PEN, (red ? 0.85 : 0.52) * joint * gone * see);
  // plaster still on it, its edge torn
  if (red) {
    float t = 0.62 * tornNoise(q * vec2(1.1, 0.95) + seed * 7.3) + 0.38 * tornNoise(q * 3.4 + seed) + 0.10 * smoothstep(0.6, 2.4, q.y) - 0.60;
    float ft = max(length(vec2(dFdx(t), dFdy(t))), 1e-5), in_ = smoothstep(-0.6, 0.6, t / ft), on = step(q.y, 90.0) * step(hash(vec2(seed, 1.9)), 0.7);
    vec3 pl = pkWash(vec3(0.94, 0.84, 0.70), q + 9.0, mpp, 0.8);
    b = mix(b, pl, in_ * on);
    b = mix(b, PK_PEN, 0.8 * on * (1.0 - smoothstep(0.5, 1.2, abs(t) / ft)) * pkSee(0.3, mpp));
  }
  if (q.y < 4.0) {
    // soot from the mouth: a grey wash, its foot run down in tongues; and the cap's own shadow
    float s = 0.16 + 0.55 * vnoise(vec2(q.x * 2.6, seed)) * vnoise(vec2(q.x * 7.0, seed + 4.0)) + 0.12 * vnoise(vec2(q.x * 11.0, 2.0));
    b *= mix(vec3(1.0), vec3(0.66, 0.62, 0.60), 0.8 * pkIn(s - q.y, fq.y));
    b *= mix(vec3(1.0), vec3(0.62, 0.55, 0.52), pkIn(0.09 - q.y, fq.y));
  }
  return b;
}
vec3 pkCloth(vec3 c, vec2 q, float below) {
  float kind = floor(q.x / 8.0), x = q.x - kind * 8.0, y = q.y;
  float fx = max(fwidth(x), 1e-5), fy = max(fwidth(y), 1e-5);
  float drop = max(y - 1.0, 0.0);
  if (kind > 4.5) {                                                                              // reeds, tied in rows
    float r = x / 0.05, rs = pkSee(0.05, fx);
    c *= mix(1.0, 0.82 + 0.3 * hash(vec2(floor(r), 2.0)), rs);
    c = mix(c, c * vec3(0.4, 0.32, 0.24), 0.7 * rs * pkLine((fract(r) - 0.5) * 0.05, fx));
    float ty = fract(y * 5.0) - 0.5;
    c = mix(c, PK_PEN, 0.6 * (1.0 - smoothstep(0.4, 1.2, abs(ty) / max(fwidth(y * 5.0), 1e-5))) * pkSee(0.2, fy));
  } else {
    if (kind > 2.5) {
      float sw = kind > 3.5 ? 0.42 : 0.24, sx = x / sw + 0.05 * (vnoise(vec2(y * 3.0, floor(x / sw))) - 0.5), fs = max(fwidth(sx), 1e-5);
      float d = (0.25 - abs(fract(sx) - 0.5)) / fs;                                              // crisp stripes, half and half
      vec3 other = c.b > 0.5 ? vec3(0.80, 0.50, 0.33) : vec3(0.97, 0.89, 0.76);
      c = mix(c, other, mix(0.5, smoothstep(-0.5, 0.5, d), smoothstep(1.5, 3.0, 1.0 / fs)));
    }
    c = pkWash(c, vec2(x * 1.2, y * 1.6) + kind * 5.0 + c.r * 9.0, max(fx, fy), 0.7);
    if (y < 1.0) {
      // the belly of the cloth, and its folds: strokes that run in from the wall and from the front edge
      float belly = pkIn(y - 0.42 - 0.10 * sin(x * 2.1 + kind) - 0.08 * vnoise(vec2(x * 3.0, 1.0)), fy) * pkIn(0.93 - y, fy);
      c *= mix(vec3(1.0), vec3(0.88, 0.85, 0.83), 0.75 * belly);
      float f = x / 0.31 + 0.16 * sin(y * 4.0 + x), fi = floor(f + 0.5), ff = max(fwidth(f), 1e-5), h = hash(vec2(fi, kind + 3.0));
      float on = h < 0.45 ? step(y, 0.25 + h) : step(1.35 - 0.8 * h, y);
      c = mix(c, PK_PEN, 0.62 * on * (1.0 - smoothstep(0.3, 1.05, abs(f - fi) / ff)) * smoothstep(5.0, 9.0, 1.0 / ff));
      c *= mix(1.0, 0.86, on * pkIn(f - fi, ff) * pkIn(0.22 - (f - fi), ff) * smoothstep(5.0, 9.0, 1.0 / ff));
    } else {
      float s = x / 0.27, e = abs(fract(s) - 0.5) * 2.0, cut = 0.50 + 0.44 * sqrt(max(0.0, 1.0 - e * e));
      if (drop > cut) discard;
      c *= vec3(0.90, 0.87, 0.85);
      c *= mix(vec3(1.0), vec3(0.84, 0.80, 0.78), pkIn(0.2 - drop, fy));
      c = mix(c, PK_PEN, 0.8 * (1.0 - smoothstep(1.0, 2.0, (cut - drop) / fy)) * smoothstep(3.0, 6.0, 1.0 / fy));
      c = mix(c, PK_PEN, 0.6 * pkLine((fract(s + 0.5) - 0.5), fwidth(s)) * step(0.25, drop) * smoothstep(5.0, 9.0, 1.0 / fwidth(s)));
    }
    c = mix(c, PK_PEN, 0.8 * (1.0 - smoothstep(0.5, 1.3, abs(y - 1.0) / fy)));
  }
  return c * mix(vec3(1.0), vec3(0.62, 0.55, 0.50), below);
}
vec3 pkRail(vec3 c, vec2 q) {
  float fx = max(fwidth(q.x), 1e-5), fy = max(fwidth(q.y), 1e-5), my = q.y * 0.95, fm = fy * 0.95;
  float post = 0.95, bal = 0.19;
  float dp = max(0.045, 0.6 * fx) - abs(fract(q.x / post + 0.5) - 0.5) * post;
  float db = max(0.019, 0.5 * fx) - abs(fract(q.x / bal + 0.5) - 0.5) * bal;
  float dt = my - 0.86, dl = 0.045 - abs(my - 0.14);
  if (bal / fx < 2.6) db = -1.0;                                                                 // far: posts and rails only
  float px = max(max(dp, db) / fx, max(dt, dl) / fm);
  if (px < 0.0) discard;
  c = pkWash(c * (0.88 + 0.24 * hash(vec2(floor(q.x / bal + 0.5), 3.0))), q * vec2(2.0, 1.0), max(fx, fm), 0.7);
  float big = step(max(dp, dt), 0.0) > 0.5 ? smoothstep(3.0, 6.0, 0.05 / fx) : smoothstep(2.0, 5.0, 0.09 / max(fx, fm));
  return mix(c, PK_PEN, 0.85 * big * (1.0 - smoothstep(0.7, 1.5, px)));
}
vec3 pkCorbel(vec3 c, vec2 q) {
  vec2 fq = max(fwidth(q), vec2(1e-5));
  float x = abs(fract(q.x) - 0.5) * 2.0, r = 0.62;
  float top = 0.34 + 0.34 * sqrt(max(0.0, 1.0 - (x / r) * (x / r)));
  float d = min((r - x) / (2.0 * fq.x), (top - q.y) / fq.y), see = smoothstep(4.0, 8.0, 1.0 / fq.x);
  vec3 o = mix(c, c * vec3(0.44, 0.35, 0.29), smoothstep(-0.5, 0.5, d) * mix(0.6, 1.0, see));
  o = mix(o, PK_PEN, 0.85 * see * (1.0 - smoothstep(0.4, 1.2, abs(d))));
  for (int i = 0; i < 2; i++) o = mix(o, PK_PEN, 0.8 * (1.0 - smoothstep(0.4, 1.2, abs(q.y - (i == 0 ? 0.78 : 0.95)) / fq.y)) * smoothstep(3.0, 7.0, 0.2 / fq.y));
  return o;
}
// glazed tile, drawn as a pen and a small brush would: pale scrolls and rosettes left out of the blue, whole at any distance because
// the pattern doubles its size before it would crowd. p in cells; pl a pixel in cells; x: how much pale, y: how much pen, z: the flower
vec3 pkScroll(vec2 p, float pl) {
  float row = floor(p.y);
  vec2 g = vec2(p.x + 0.5 * mod(row, 2.0), p.y), id = floor(g), f = fract(g) - 0.5;
  float h = hash(id + 3.0), w = max(0.03, 0.42 * pl);
  float r = length(f), a = r > 1e-3 ? atan(f.y, f.x) : 0.0, pet = 0.13 + 0.035 * cos(6.0 * a + h * 6.0);
  float v1 = f.y - 0.36 * sin(6.2832 * g.x + 1.6), v2 = f.y + 0.36 * sin(6.2832 * g.x + 1.6);
  float vine = max(1.0 - smoothstep(w, w + pl, abs(v1) * 0.45), (1.0 - smoothstep(w, w + pl, abs(v2) * 0.45)) * 0.8) * step(0.17, r) * step(0.16, vnoise(p * 2.3 + 5.0));
  vec2 lf = abs(f) - vec2(0.36, 0.22);
  float leaf = 1.0 - smoothstep(0.065, 0.065 + pl, length(vec2(lf.x * 0.8 + lf.y * 0.5, lf.y * 1.5)));
  float flower = 1.0 - smoothstep(pet, pet + pl, r);
  float pen = (1.0 - smoothstep(0.6 * pl, 1.3 * pl, abs(r - pet))) + (1.0 - smoothstep(0.05, 0.05 + pl, r));
  return vec3(max(max(vine, leaf), flower), clamp(pen, 0.0, 1.0), flower);
}
// writing: tall uprights that lean and stop at their own heights over a running, looping line, with dots. x in heights of the band
float pkScript(vec2 q, vec2 fq, float k) {
  float sp = 0.17 * k, i = floor(q.x / sp), out_ = 0.0;
  for (int j = -1; j <= 1; j++) {
    float n = i + float(j), h = hash(vec2(n, 4.0)), h2 = hash(vec2(n, 9.0)), top = h < 0.22 ? 0.42 : 0.56 + 0.32 * h2;
    float x = (n + 0.5 + 0.3 * (h2 - 0.5)) * sp + 0.10 * k * (q.y - 0.4) * (h - 0.3);
    out_ = max(out_, (1.0 - smoothstep(0.022 * k, 0.022 * k + fq.x, abs(q.x - x))) * step(0.24, q.y) * step(q.y, top));
  }
  float bowl = 0.27 + 0.075 * sin(q.x / sp * 2.1) + 0.05 * sin(q.x / sp * 0.9 + 2.0);
  out_ = max(out_, (1.0 - smoothstep(0.035, 0.035 + fq.y, abs(q.y - bowl))) * step(0.2, vnoise(vec2(q.x / sp * 0.8, 3.0))));
  float up = 0.70 + 0.07 * sin(q.x / sp * 1.3 + 1.0);
  return max(out_, (1.0 - smoothstep(0.022, 0.022 + fq.y, abs(q.y - up))) * step(0.62, vnoise(vec2(q.x / sp * 0.6, 8.0))));
}
vec3 pkTile(vec3 c, vec2 r, float un) {
  float kind = floor((r.x + 4.0) / 96.0);
  vec2 q = vec2(r.x - kind * 96.0, r.y), fq = max(fwidth(q), vec2(1e-5));
  float mpp = max(fq.x, fq.y);
  bool blue = c.b > c.r;
  vec3 pale = blue ? vec3(0.93, 0.925, 0.86) : vec3(0.985, 0.955, 0.88), deep = blue ? c * vec3(0.30, 0.42, 0.62) : vec3(0.10, 0.22, 0.46);
  vec3 o = c;
  if (kind > 0.5 && kind < 1.5) {
    float k = exp2(clamp(ceil(log2(fq.x * 4.2 / 0.17)), 0.0, 3.0));
    float in_ = min(q.y, 1.0 - q.y);
    o = mix(c, pale, 0.94 * pkScript(q, fq, k) * step(0.13, in_));
    o = mix(o, pale, smoothstep(0.5 * fq.y, -0.5 * fq.y, abs(in_ - 0.075) - max(0.03, 0.4 * fq.y)));
    o = mix(o, PK_PEN, 0.8 * (1.0 - smoothstep(0.5, 1.3, in_ / fq.y)));
  } else if (kind > 1.5 && kind < 2.5) {
    float lv = max(ceil(log2(mpp * 4.5 / 0.62)), 0.0), s = 0.62 * exp2(lv), u = (q.x + q.y * 0.8) / s, v = (q.x - q.y * 0.8) / s, pl = mpp * 1.2 / s;
    float a = abs(fract(u) - 0.5), b = abs(fract(v) - 0.5), w = max(0.13, 0.5 * pl);
    float la = 1.0 - smoothstep(w, w + pl, a), lb = 1.0 - smoothstep(w, w + pl, b);
    o = mix(o, deep, 0.85 * la); o = mix(o, pale, 0.9 * lb);
    o = mix(o, deep, 0.9 * (1.0 - smoothstep(0.13, 0.13 + pl, length(vec2(fract(u), fract(v)) - 0.5 - 0.5 * step(0.5, vec2(fract(u), fract(v))) + 0.25))));
  } else if (kind > 3.5) {
    // brick laid in rings: the pen keeps to stretches of them, a few short uprights between, more where it turns from the sun
    float lv = max(ceil(log2(fq.y * 6.0 / 0.26)), 0.0), sp = 0.26 * exp2(lv), y = q.y + 0.05 * (vnoise(q * vec2(0.6, 0.3)) - 0.5), i = floor(y / sp + 0.5);
    float ring = pkLine(y - i * sp, fq.y), bx = q.x / (sp * 2.0) + 0.5 * mod(floor(y / sp), 2.0), up = pkLine((fract(bx) - 0.5) * sp * 2.0, fq.x);
    float zone = 0.6 * vnoise(q * 0.35 + 3.0) + 0.4 * vnoise(q * 1.1 + 9.0) + 0.22 * (un - 0.5);
    o = pkWash(o, q * 0.5, mpp, 1.0);
    o = mix(o, PK_PEN, 0.5 * step(0.52, zone) * max(ring * step(0.25, vnoise(vec2(q.x * 0.9, i * 3.1))), up * 0.8 * step(0.6, zone)));
  } else {
    float unit = kind > 2.5 ? 2.6 : 1.5, lv = max(log2(mpp * 11.0 / unit), 0.0), l0 = floor(lv), s = unit * exp2(l0), t = smoothstep(0.55, 0.95, lv - l0);
    vec3 a = pkScroll(q / s, mpp / s), b = pkScroll(q / (2.0 * s) + 0.37, mpp / (2.0 * s)), m = mix(a, b, t);
    // under the scrolls the field is not one blue: cartouches of a deeper one
    float cart = vnoise(q / (s * 2.6) + 4.0);
    o = mix(o, mix(o, deep, 0.55), smoothstep(-0.6, 0.6, (cart - 0.56) / max(fwidth(cart), 1e-5)));
    o = mix(o, blue ? pale : c * vec3(0.62, 0.52, 0.42), (kind > 2.5 ? 0.72 : 0.62) * m.x * mix(1.0, 0.62, smoothstep(0.5, 2.0, lv)));
    o = mix(o, blue ? vec3(0.86, 0.66, 0.30) : deep, 0.4 * m.z * step(0.5, hash(floor(q / s))));
    o = mix(o, blue ? deep * 0.6 : PK_PEN, 0.75 * m.y * mix(1.0, 0.4, smoothstep(0.5, 2.0, lv)));
  }
  // glazed wet over wet: two goes of the wash, and a patch of light where the glaze shines
  o = pkWash(o, q * 0.35 + kind * 7.0, mpp, 0.9);
  float shine = vnoise(q * 0.16 + 21.0 + kind);
  o = mix(o, pale, 0.30 * smoothstep(-0.7, 0.7, (shine - 0.64) / max(fwidth(shine), 1e-5)));
  if (kind > 1.5) {   // a dome, a shaft: the side away from the sun a second glaze with a crisp edge, and the pen down its outline
    float turn = un + 0.10 * (vnoise(q * 0.5 + 3.0) - 0.5);
    o *= mix(vec3(1.0), blue ? vec3(0.74, 0.79, 0.88) : vec3(0.86, 0.79, 0.70), smoothstep(-0.7, 0.7, (turn - 0.42) / max(fwidth(turn), 1e-5)));
    float face_ = abs(dot(normalize(vHint), normalize(uEye - vWorld))), ff = max(fwidth(face_), 1e-3);
    o = mix(o, PK_PEN, 0.88 * (1.0 - smoothstep(max(1.2 * ff, 0.05), max(2.2 * ff, 0.05 + ff), face_)));
  }
  return o;
}
// the courses of a big stone wall in a light pen: whole stones, in a few drifts, and the wall's own wash left alone between (Astra, check 59:
// evenly repeated detail). A joint is there when a stone on either side of it is, so none is cut off at the edge of a drift.
float pkOn(vec2 at, float seed) { return smoothstep(0.495, 0.545, 0.62 * vnoise(at * vec2(0.10, 0.15) + seed) + 0.38 * vnoise(at * 0.45 + seed + 7.0)); }
// one size of stone: how much pen, and how much darker this one is; p metres along and up the wall, y the same height with the hand's sag
vec2 pkCourses(vec2 p, float y, float sp, float seed, float fx, float fy) {
  float bl = sp * 2.1, i = floor(y / sp + 0.5), row = floor(y / sp), off = 0.5 * mod(row, 2.0) + 0.3 * hash(vec2(row, 3.0)), bx = p.x / bl + off, n = floor(bx + 0.5);
  float on = pkOn(vec2((n - off) * bl, (row + 0.5) * sp), seed);
  float onU = max(on, pkOn(vec2((n + (bx > n ? 1.0 : -1.0) - off) * bl, (row + 0.5) * sp), seed));
  float r2 = i > row ? row + 1.0 : row - 1.0, off2 = 0.5 * mod(r2, 2.0) + 0.3 * hash(vec2(r2, 3.0)), n2 = floor(p.x / bl + off2 + 0.5);
  float onB = max(on, pkOn(vec2((n2 - off2) * bl, (r2 + 0.5) * sp), seed));
  float bed = pkLine(y - i * sp, fy) * step(0.3, vnoise(vec2(p.x * 0.7 / sp, i * 3.3))), up = pkLine((fract(bx) - 0.5) * bl, fx);
  float t = hash(vec2(n, row) + 8.0);
  return vec2(max(bed * (0.05 + 0.41 * onB), up * 0.46 * onU), on * step(0.62, t) * 0.11 * (t - 0.3));
}
// (further off the stones are drawn twice as large, one size melting into the next: upright joints used to go all at once; Mac, check 60)
vec3 pkAshlar(vec3 c, vec2 p, float seed, float dist) {
  float fx = max(fwidth(p.x), 1e-5), fy = max(fwidth(p.y), 1e-5);
  float unit = vColor.g < vColor.r * 0.72 ? 0.24 : 0.48;   // a red wall is brick: smaller courses
  float lvl = max(log2(max(fy * 7.5, fx * 4.0) / unit), 0.0), l0 = floor(lvl), k = smoothstep(0.15, 0.95, lvl - l0), sp = unit * exp2(l0);
  float y = p.y + 0.03 * (vnoise(vec2(p.x * 0.35, p.y * 0.2)) - 0.5);
  vec2 a = k < 0.999 ? pkCourses(p, y, sp, seed, fx, fy) : vec2(0.0);
  if (k > 0.001) a = mix(a, pkCourses(p, y, sp * 2.0, seed, fx, fy), k);
  c *= 1.0 - a.y * vec3(0.8, 1.2, 1.9);
  return mix(c, PK_PEN, (1.0 - smoothstep(500.0, 1100.0, dist)) * a.x);
}
`;

/** Fragment shader: the block in main(), after the flat look and the wall. */
export const PIECE_LOOK_MAIN = /* glsl */`
  if (vPart > 0.5 && abs(fn.y) < 0.5) col = pkAshlar(col, vec2(alongW, vHeight), dot(vHint.xz, vec2(3.1, 7.7)), dist);
  bool pkW = abs(vMat - 2.0) < 0.5;
  if (pkW || (vMat > 14.5 && vMat < 21.5)) {
    vec3 c = vColor;
    float un = clamp(unlit, 0.0, 1.0) * (1.0 - 0.6 * airP);
    float mppP = max(max(length(dFdx(vWorld)), length(dFdy(vWorld))), 1e-5);
    if (pkW) {
      bool woody = dot(c, vec3(0.2126, 0.7152, 0.0722)) < 0.62 && c.b < c.g * 0.72;
      if (woody) c = pkWood(c + (vec3(1.0, 0.80, 0.55) - c) * 0.14, vRuv, vPiece.xy, vPiece.z, un, mppP);
      else c = pkWash(c, vec2(alongW, vWorld.y) * 1.7, mppP, 0.6);                               // dressed stone: a lintel, a sill
    } else if (vMat < 15.5) c = pkLattice(c + (vec3(1.0, 0.80, 0.55) - c) * 0.20, vRuv);
    else if (vMat < 16.5) c = pkBrick(c, vRuv, un);
    else if (vMat < 17.5) c = pkCloth(c, vRuv, step(dot(uEye - vWorld, vHint), 0.0));
    else if (vMat < 18.5) c = pkRail(c, vRuv);
    else if (vMat > 20.5) c = pkTile(c, vRuv, un);
    else if (vMat > 19.5) c = pkCorbel(mix(c, vec3(1.0, 0.955, 0.865), 0.7 * uWall.x), vRuv);
    // light: the wall's three values, a little stronger, and on the side away from the sun slanting strokes over them
    c *= mix(vec3(1.0), vMat > 15.5 && vMat < 16.5 && c.g > c.r * 0.7 ? vec3(0.90, 0.84, 0.75) : vec3(0.84, 0.77, 0.71), un);
    c *= mix(vec3(1.0), vec3(0.74, 0.69, 0.66), clamp(vShade, 0.0, 1.0) * (1.0 - 0.5 * un) * (1.0 - 0.6 * airP));
    if (abs(fn.y) < 0.6 && (vMat > 15.5 && vMat < 16.5)) {
      vec2 h = penHatch(vec2(alongW, vWorld.y), 0.8, 4.6);
      c = mix(c, PK_PEN, 0.34 * h.x * smoothstep(0.62, 0.7, unlit) * step(0.2, h.y) * (1.0 - smoothstep(170.0, 300.0, dist)));
    }
    col = c;
  }
`;
