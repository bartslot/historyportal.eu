import * as THREE from 'three';

// Look army round 1, the FILL (look/wash): a wall or a roof is not one flat colour edge to edge, as SketchUp fills a face,
// but a watercolour wash laid on it by hand. Five things set a wash apart from a fill, and the wash material
// (wash-material.js) draws them on every wall and roof of Rome and of the twelve towns:
//   gradient  the wash is uneven across a face: the pigment runs down and pools at one end of it, which goes deeper and a
//             little richer in its own hue (each face its own way, from a key that is constant over the face);
//   wetEdge   where the wash dried, its pigment gathered into a darker rim, a few pixels inside the face's edge, ragged;
//   gaps      the wash set a pixel or two off the pen: here it stops short of the ink line (a hair of paper), there it runs to it;
//   hue       the hue shifts from face to face (warmer, cooler, a touch pinker or yellower) and drifts within a face.
// The edges need to know where a face ends. A wall's triangles carry it in `ruv` (unused on plaster and stone until now):
// metres from the face's left edge and to its right edge, along the wall (wallRuv below; house-kit.js and solid.js). The
// bottom edge is the wall's foot (`height`), the top the eave band. A roof's eave is ruv.y = 0 already.
//
// Round 2: an upright wall is no longer washed this way at all (its soft gradients and white smears looked airbrushed). It is
// painted by WALL_LOOK below instead: paper, with a few crisp-edged blotches on it. The rest here is for roofs and terraces.
//
// One toggle for the merge: WASH_LOOK.on = 0 turns all of it off (the shader skips the whole block), and each of the four
// strengths tunes one part. All of it is in screen-size terms: an edge or a gap smaller than a few pixels fades to the
// face's plain tone, so nothing turns into a speckle far off.

export const WASH_LOOK = { on: 1, gradient: 1, wetEdge: 1, gaps: 1, hue: 1 };

/** The uniform the wash material reads: x gradient, y wet edge, z paper gaps and misregistration, w hue; 0 = off. */
export const washLookUniform = (look = WASH_LOOK) =>
  new THREE.Vector4(look.gradient * look.on, look.wetEdge * look.on, look.gaps * look.on, look.hue * look.on);

/**
 * The `ruv` of one upright wall triangle (plaster or stone): for each corner, metres from the face's left end along the
 * wall and metres to its right end, so their sum is the face's width and their minimum the distance to the nearer side.
 * Both triangles of a rectangle span its whole width, so they agree. Null for a face that is not upright.
 * @param {number[]} a @param {number[]} b @param {number[]} c corners (x, y, z)
 * @param {number[]} n the face's normal (any length)
 * @param {{len: number, out: number[], dir: number[], at: Function}|null} [wall] the wall it lies on (house-kit.js wallOf), if any
 */
export function wallRuv(a, b, c, n, wall = null) {
  const l = Math.hypot(n[0], n[1], n[2]);
  if (!WASH_LOOK.on || l < 1e-9 || Math.abs(n[1] / l) > 0.3) return null;
  if (wall && wall.len > 0.05 && (n[0] * wall.out[0] + n[2] * wall.out[2]) / l > 0.98) {
    // a face in the plane of a wall (house-kit.js wallOf): its ends are the wall's, so the pieces it is cut into round the
    // windows and doors are one wash, not a patchwork
    // (counted the way the shader's along-the-wall runs: x = -n.z, z = n.x)
    const o = wall.at(0, 0, 0), same = -n[2] * wall.dir[0] + n[0] * wall.dir[2] >= 0;
    return [a, b, c].map((p) => {
      const s = Math.min(wall.len, Math.max(0, (p[0] - o[0]) * wall.dir[0] + (p[2] - o[2]) * wall.dir[2]));
      return same ? [s, wall.len - s] : [wall.len - s, s];
    });
  }
  // along the wall: horizontal, at right angles to the normal
  let tx = -n[2], tz = n[0];
  const tl = Math.hypot(tx, tz);
  if (tl < 1e-9) return null;
  tx /= tl; tz /= tl;
  const s = [a, b, c].map((p) => p[0] * tx + p[2] * tz);
  const lo = Math.min(...s), hi = Math.max(...s);
  // a narrow face (a chimney, a pier, a facet of a round tower) gets none: a rim on each facet of a tower fluted it, so
  // the shader washes such faces by where they are in the world, across one face into the next
  if (hi - lo < 3 || hi - lo > 400) return null;
  return s.map((v) => [v - lo, hi - v]);
}

/** GLSL: functions (after hash and vnoise in the wash's fragment shader). */
export const WASH_LOOK_FN = /* glsl */`
uniform vec4 uWashLook;
// the same hue, deeper and a little richer: the colour of a wash where more pigment lies
vec3 washDeeper(vec3 c) {
  vec3 hue = c / max(max(c.r, c.g), max(c.b, 1e-4));
  return c * pow(hue, vec3(0.9)) * 0.93;
}
// a hue shift that keeps the colour's lightness: warm (ochre, less blue) against a paler cooler cream, rosier against more
// golden. Never towards green or blue-grey: a wall in either read as another stuff, or as dirt
vec3 washHue(vec3 c, float warm, float pink) {
  float l0 = dot(c, vec3(0.2126, 0.7152, 0.0722));
  vec3 s = c * (1.0 + max(warm, 0.0) * vec3(0.06, 0.01, -0.12) + min(warm, 0.0) * vec3(0.01, 0.0, -0.035)
                    + max(pink, 0.0) * vec3(0.045, -0.03, -0.005) + min(pink, 0.0) * vec3(-0.005, -0.015, 0.06));
  float l1 = dot(s, vec3(0.2126, 0.7152, 0.0722));
  return s * (l0 / max(l1, 1e-4));
}
`;

/** GLSL: the block in main(), before the flat look; reads col, fn, leaf, alongW, dist, sh of the wash shader. */
export const WASH_LOOK_MAIN = /* glsl */`
  // not on instanced pieces (the kit's small parts, the plain trees) nor on anything green (a tree or a hedge drawn as plaster)
  #ifdef USE_INSTANCING
  bool washOk = false;
  #else
  bool washOk = vColor.g <= vColor.r * 1.02;
  #endif
  if (dot(uWashLook, vec4(1.0)) > 0.0 && !leaf && !own && washOk) {
    bool isRoof = abs(vMat - 1.0) < 0.5;
    bool isWall = !wl && (vMat < 0.5 || abs(vMat - 3.0) < 0.5) && abs(fn.y) < 0.5;
    bool isFar = vMat > 8.5 && vMat < 10.5;
    bool isTop = !wl && (vMat < 0.5 || abs(vMat - 3.0) < 0.5) && fn.y > 0.5;   // a flat roof or a terrace
    if (isRoof || isWall || isFar || isTop) {
      vec3 N = normalize(vHint);
      vec2 nh = normalize(N.xz + 1e-5);
      float ang = atan(N.z, N.x + 1e-5);
      bool hasRuv = isWall && vRuv.x + vRuv.y > 0.05;
      float width = hasRuv ? vRuv.x + vRuv.y : 0.0;
      float leftEnd = alongW - vRuv.x;                     // the face's left end, metres along its wall: one value per face
      // a key that is the same all over one face and differs from the next (its plane, and where along the wall it starts)
      // (a flat roof: by its height and where it lies, so neighbouring terraces differ and one large one drifts)
      vec2 key = (isTop || (isWall && !hasRuv)) ? vec2(vWorld.y * (isTop ? 0.9 : 0.0), 0.0) + vWorld.xz * 0.05
               : isRoof ? vec2(dot(vWorld, N) * 0.83, ang * 1.7 + 3.1)
                        : vec2(dot(vWorld.xz, nh) * 0.71 + (hasRuv ? leftEnd * 0.53 : 0.0), ang * 1.9 + (hasRuv ? leftEnd * 0.21 : 0.0));
      float k1 = vnoise(key * 1.3 + 2.7), k2 = vnoise(key * 1.7 + 9.4), k3 = vnoise(key * 2.3 + 21.1), k4 = vnoise(key * 0.9 + 33.3);
      float mpp = max(max(length(dFdx(vWorld)), length(dFdy(vWorld))), 1e-4);   // metres to a pixel here
      float lit = 1.0 - clamp(sh, 0.0, 1.0);
      float farOff = 1.0 - smoothstep(700.0, 1600.0, dist);

      // ---- where the face is: across it (-0.5..0.5) and up it (-0.5..0.5) -------------------------------------
      vec2 fq;
      if (isRoof) fq = vec2(clamp(vRuv.x / 9.0, -0.6, 0.6), clamp(vRuv.y / 5.0, 0.0, 1.0) - 0.5);
      else if (hasRuv) fq = vec2(vRuv.x / width - 0.5, clamp(vHeight / 10.0, 0.0, 1.0) - 0.5);
      else if (isFar) fq = vec2(vRuv.x - 0.5, vRuv.y - 0.5);
      else if (isTop) fq = 0.5 * vec2(sin(vWorld.x * 0.11 + k2 * 6.0), sin(vWorld.z * 0.13 + k3 * 6.0));
      else fq = vec2(sin(vWorld.x * 0.13 + vWorld.z * 0.09 + k1 * 6.0) * 0.5, clamp(vHeight / 10.0, 0.0, 1.0) - 0.5);   // across facets, unbroken
      // the brush's wobble: the gradient is no ruled ramp
      fq += 0.12 * vec2(vnoise(vec2(alongW, vWorld.y) * 0.35 + key) - 0.5, vnoise(vec2(alongW, vWorld.y) * 0.3 + key.yx + 5.0) - 0.5);

      // ---- hue: from face to face, and drifting within one ---------------------------------------------------
      vec2 gdir = vec2(cos(k1 * 12.566), sin(k1 * 12.566));
      float g = dot(fq, gdir);                                  // -0.7..0.7 across the face, along its own direction
      float hueAmp = uWashLook.w * (isRoof ? 1.35 : 1.0) * mix(0.5, 1.0, farOff);
      col = washHue(col, hueAmp * (2.0 * (k2 - 0.5) + 0.8 * g), hueAmp * (1.8 * (k3 - 0.5) - 0.6 * g));

      // ---- gradient: the pigment pooled at one end ---------------------------------------------------------------
      float pool = smoothstep(-0.45, 0.65, g) * (0.55 + 0.45 * k4);
      if (isWall) pool = max(pool, 0.6 * (1.0 - smoothstep(0.0, 2.2, vHeight)) * k4);   // and where a wall's wash ran down to its foot
      col = mix(col, washDeeper(col), uWashLook.x * (isRoof ? 0.42 : 1.15) * pool * mix(0.6, 1.0, farOff));
      col *= 1.0 + uWashLook.x * 0.06 * (0.5 - pool) * (isRoof ? 0.8 : 1.0);          // and the other end thinner, lighter

      // ---- the wet edge, and the wash a hair off the pen ---------------------------------------------------------
      float dE = 1e3;                                          // metres to the face's nearest edge
      if (hasRuv) dE = min(min(vRuv.x, vRuv.y), vHeight + 0.15);
      if (isRoof) dE = max(vRuv.y, 0.0);
      float edgeAlong = isRoof ? vRuv.x : vWorld.y + alongW;
      float rag = vnoise(vec2(edgeAlong * 1.7, k2 * 40.0)) * 0.65 + vnoise(vec2(edgeAlong * 5.3, k3 * 40.0)) * 0.35;
      float dpx = dE / mpp + 2.2 * (rag - 0.5);                // pixels in from the edge, ragged
      // the wash's own edge: on some faces a pixel or two short of the pen (paper between), on others right at it
      float off = mix(-1.0, 2.4, smoothstep(0.35, 0.85, k3)) * uWashLook.z;
      float bandPx = clamp(0.26 / mpp, 2.5, 7.0);              // the rim: a quarter metre near, never under 2.5 px
      float faceOk = hasRuv ? smoothstep(0.9, 2.6, width) * smoothstep(10.0, 24.0, width / mpp) : (isRoof ? 1.0 : 0.0);
      float rimRun = 0.55 + 0.45 * smoothstep(0.25, 0.6, vnoise(vec2(edgeAlong * 0.45, k1 * 30.0)));   // it gathers in stretches
      float wet = smoothstep(off - 0.6, off + 0.6, dpx) * (1.0 - smoothstep(0.0, bandPx, dpx - off)) * rimRun;
      col = mix(col, washDeeper(washDeeper(col)), uWashLook.y * (isRoof ? 0.5 : 0.75) * wet * faceOk * farOff);
      float short_ = (1.0 - smoothstep(off - 0.6, off + 0.6, dpx)) * step(0.0, off) * faceOk * (isRoof ? 0.0 : 1.0);   // not on a roof: a pale line along the eave read as frost
      vec3 paper = vec3(1.0, 0.972, 0.925);
      col = mix(col, paper, uWashLook.z * 0.8 * short_ * farOff);

    }
  }
`;

// ---- round 2, the WALL ------------------------------------------------------------------------------------------------
// As the look target paints a wall: pale paper with a fine tooth, two or three blotches of a deeper wash with ragged, dried
// edges (more of them by the wall's ends, its foot and its eave), a double pen line with a pale band at the floors, and pen
// hatching for the shade. No blur anywhere: every edge is a pixel or two wide whatever the distance.
// Per town in detail-marks.js (DETAIL.wash): how much paper, how many blotches, their colour, the share of houses with bands.

/** look5/drawn: the first wash of a wall as a shape with edges (WALL_LOOK_MAIN); 0 turns it off. */
export const LOOK5 = { wash: 1 };

/** GLSL: functions, after hash and vnoise, before detailMarks. */
export const WALL_LOOK_FN = /* glsl */`
const float LOOK5_WASH = ${LOOK5.wash.toFixed(2)};
uniform vec4 uWall;       // paper (0..1 how far the wall's colour goes to paper), blotches (0..1), share of houses with string courses, metres per floor
uniform vec3 uWallTint;   // what a blotch multiplies the wall by
// A set of slanting pen strokes at p (metres along, up): x how much ink, y a number of the stroke's own (0..1). The strokes stay
// 5 to 8 px apart at any distance: every second one goes as they crowd, so the ones that stay never move.
vec2 penHatch(vec2 p, float slope, float gapPx) {
  float c = p.x + slope * p.y;
  float fc = max(length(vec2(dFdx(c), dFdy(c))), 1e-5);
  float lvl = max(log2(fc * gapPx / 0.05), 0.0), l0 = floor(lvl);
  float sp = 0.05 * exp2(l0);
  c += sp * 0.45 * (vnoise(vec2(p.y / sp * 0.11, p.x / sp * 0.07)) - 0.5);      // a hand's strokes, not a ruler's
  float i = floor(c / sp + 0.5);
  float line = 1.0 - smoothstep(0.35, 1.05, abs(c - i * sp) / fc);
  float odd = mod(i, 2.0) > 0.5 ? 1.0 - smoothstep(0.1, 0.5, lvl - l0) : 1.0;
  return vec2(line * odd, hash(vec2(floor(i * exp2(l0) + 0.5), 7.7)));
}
// a drawn dark (a window, a door, a shop's mouth): the pen lays slanting strokes over it, closer at its head
vec3 penGlass(vec3 c, vec2 p) {
  // each opening's own hand, told by its colour (monuments.js depth): how the strokes lean, how wide apart, how hard the pen was pressed
  vec3 q = floor(c * 255.0 + 0.5);
  float k = hash(q.rg + 3.0), j = hash(q.gb + 11.0);
  vec2 h = penHatch(p, 0.8 + 0.5 * (k - 0.5), 3.6 * (0.9 + 0.7 * j));
  return mix(c * vec3(1.0, 0.97, 0.94), vec3(0.045, 0.030, 0.022), (0.76 - 0.42 * j * k) * h.x);
}
// the blotches' field: big soft shapes, and three finer noises that tear their edges, each only while it is a few pixels
float blotchField(vec2 p, float mpp) {
  float f = 0.60 * vnoise(p * vec2(0.17, 0.24)) + 0.26 * vnoise(p * vec2(0.55, 0.7) + 7.0);
  // (each finer noise is asked for only where it shows)
  f += 0.0735;
  if (mpp < 0.35) f += 0.085 * smoothstep(0.35, 0.12, mpp) * (vnoise(p * 1.9 + 3.0) - 0.5);
  if (mpp < 0.12) f += 0.04 * smoothstep(0.12, 0.04, mpp) * (vnoise(p * 5.3 + 1.0) - 0.5);
  if (mpp < 0.045) f += 0.022 * smoothstep(0.045, 0.016, mpp) * (vnoise(p * 14.0) - 0.5);
  return f;
}
`;

/** GLSL: the wall itself, in main() after the flat look (which bleached everything laid before it). Sets col when wl. */
export const WALL_LOOK_MAIN = /* glsl */`
  if (wl) {
    bool flatTop = nUp > 0.5;                                                          // a terrace, a flat roof: the same paper and blotches, lying down
    vec2 p = flatTop ? vWorld.xz : vec2(alongW, vWorld.y);
    vec2 pk = p + (flatTop ? vec2(vWorld.y * 9.0, 0.0) : vec2(dot(vWorld.xz, normalize(vHint.xz + 1e-5)) * 3.7, 0.0));   // each wall its own piece of the pattern
    bool facet = !flatTop && !band && vRuv.x + vRuv.y < 0.05;                           // a side of a round tower: one wash runs on round it
    if (facet) pk = vec2(vWorld.x * 0.8 - vWorld.z * 0.6, vWorld.y);
    if (vMat > 2.5 && vMat < 3.5) pk *= 0.5;                                           // the great stone buildings: blotches to their size
    float mpp = max(max(length(dFdx(p)), length(dFdy(p))), 1e-5);
    float lumW = dot(vColor, vec3(0.2126, 0.7152, 0.0722));
    float pale = smoothstep(0.42, 0.62, lumW);                                         // brick, stone bands and the red walls keep their colour
    vec3 paperW = vec3(1.0, 0.955, 0.865);
    vec3 bare = mix(vColor, paperW, (flatTop ? max(uWall.x, 0.82) : uWall.x) * pale);   // a flat roof the palest: the sheet itself
    bool ends = !band && !flatTop && vRuv.x + vRuv.y > 0.05;
    float dEnd = ends ? min(vRuv.x, vRuv.y) : 9.0;
    float houseKey = hash(floor(vColor.rg * 255.0 + 0.5) + 3.0);
    vec3 penC = vec3(0.045, 0.028, 0.018);

    // look3/facades: every wall washed its own way, by a number of its own (its plane and its house's colour): some with no blotch
    // at all, some with one large stain, some damp at the foot alone, the rest between, small marks or wide ones
    vec2 nW = normalize(vHint.xz + 1e-5);
    float plane = flatTop ? vWorld.y * 1.7 : dot(vWorld.xz, nW);
    float hK = hash(floor(vColor.rb * 255.0 + 0.5) + 11.0);
    vec2 kv = vec2(plane * 0.31 + hK * 61.0, (flatTop ? 0.0 : atan(nW.y, nW.x) * 2.3) + hK * 29.0);
    if (facet) kv = vWorld.xz * 0.012 + hK * 61.0;
    float wA = smoothstep(0.2, 0.8, vnoise(kv)), wB = smoothstep(0.2, 0.8, vnoise(kv + 17.3)), wC = smoothstep(0.2, 0.8, vnoise(kv * 1.3 + 41.9));
    float none = (1.0 - smoothstep(0.14, 0.18, wA)) * (ends && vRuv.x + vRuv.y > 11.0 ? 0.0 : 1.0), stain = facet ? 0.0 : smoothstep(0.72, 0.76, wA);   // none, or one large stain
    float size = stain > 0.5 ? 0.42 : wB < 0.25 ? 0.7 : wB < 0.55 ? 1.1 : wB < 0.8 ? 1.7 : 2.4;
    // seen at a sharp angle a blotch is only a smear down the wall: there it thins out to paper
    float facing = flatTop ? 1.0 : abs(dot(normalize(uEye - vWorld).xz, nW));
    float seen = smoothstep(0.10, 0.34, facing);

    // the blotches
    float bias = 0.075 * (1.0 - smoothstep(0.0, 2.4, dEnd)) + (flatTop ? 0.0 : 0.05 * (1.0 - smoothstep(0.0, 1.6, vHeight)));
    if (band) bias += 0.09 * smoothstep(1.0, 0.3, vRuv.y);
    float thr = mix(0.74, 0.585, uWall.y);
    // look5/drawn: the first wash of a wall is a shape of its own, laid inside the pen: along some stretches of an edge it stops a
    // few pixels short and the white of the sheet stays, along the others it runs to the line; its pigment gathered in a thin
    // rim there, the middle of the wall dried paler, and in a place or two water ran back into it and pushed a torn ring
    // of pigment out. Each wall has its own strength and hue of it, from bare paper to a full wash
    float full1 = (1.0 - none) * (0.25 + 0.75 * wC) * (flatTop ? 0.45 : 1.0) * mix(0.35, 1.0, pale);
    vec3 tint1 = mix(uWallTint, uWallTint * vec3(1.02, 0.94, 1.0), smoothstep(0.35, 0.75, hK));
    float seeW = LOOK5_WASH * (1.0 - smoothstep(180.0, 420.0, dist));
    float in1 = 1.0, dpx = 60.0;
    if (ends && seeW > 0.0) {
      float sk = vRuv.x < vRuv.y ? 3.0 : 8.0, fx = max(length(vec2(dFdx(alongW), dFdy(alongW))), 1e-5);
      float rag = vnoise(vec2(p.y * 0.9, sk + hK * 20.0)) * 0.7 + vnoise(vec2(p.y * 4.1, sk * 2.0)) * 0.3;
      float gapPx = clamp(0.08 / mpp, 1.3, 4.5) * (0.25 + 1.5 * rag) * smoothstep(0.42, 0.5, vnoise(vec2(p.y * 0.23 + wB * 40.0, sk)));
      dpx = dEnd / fx - gapPx;
      in1 = mix(1.0, smoothstep(-0.6, 0.6, dpx), step(0.5, gapPx));
    }
    float wide = clamp(1.1 / mpp, 12.0, 70.0);
    float pool1 = 1.0 - smoothstep(0.0, wide, dpx);                                      // more pigment towards the ends
    float rim1 = (1.0 - smoothstep(0.7, 1.4 + clamp(0.03 / mpp, 0.6, 2.2), dpx)) * step(-0.6, dpx);
    float amt = full1 * (0.10 + 0.30 * pool1 + 0.42 * rim1);
    vec3 cW = bare;
    if (seeW > 0.0) {
      // the water that ran back: crisp torn rings, pale inside
      float bn = vnoise(pk * 0.21 + 61.0) * 0.72 + vnoise(pk * 1.1 + 13.0) * 0.16;
      if (mpp < 0.12) bn += 0.09 * (vnoise(pk * 4.3 + 7.0) - 0.5) + 0.035 * (vnoise(pk * 11.0) - 0.5);
      float fb = max(length(vec2(dFdx(bn), dFdy(bn))), 1e-5), bp = (bn - 0.605) / fb;
      float back = smoothstep(-0.6, 0.6, bp) * (1.0 - smoothstep(0.1, 0.3, fb)), backRim = back * (1.0 - smoothstep(0.9, 2.6, bp));
      amt = mix(amt, amt * 0.12, back * seen) + full1 * 0.42 * backRim * seen;
      // the pigment settles in the tooth of the sheet
      amt *= 1.0 + 0.9 * smoothstep(0.10, 0.03, mpp) * (vnoise(p * 17.0) - 0.5) + 0.5 * (vnoise(pk * 1.9 + 77.0) - 0.5);
      cW = mix(bare, bare * mix(vec3(1.0), tint1, amt), seeW);
      cW = mix(cW, mix(paperW, vec3(1.0, 0.975, 0.925), 0.25), 0.8 * seeW * (1.0 - in1) * pale);
    }
    float seeB = seen * in1 * (1.0 - smoothstep(400.0, 1000.0, dist));
    if (dist < 1000.0) {
      float f = blotchField(pk * (flatTop ? 1.0 : size) + wC * 3.0, mpp) + bias * (0.3 + 1.2 * wB) - 0.3 * none * (flatTop ? 0.0 : 1.0) + 0.05 * (wC - 0.35) + 0.025 * stain;
      float fwF = max(length(vec2(dFdx(f), dFdy(f))), 1e-5);
      if (seeB > 0.0 && f > thr - 0.055 - fwF) {
        float lost = smoothstep(0.52, 0.72, vnoise(pk * 0.37 + 31.0));                     // here and there the edge was wetted away
        for (int i = 0; i < 2; i++) {
          float d = f - thr - (i == 0 ? -0.055 : 0.03);
          float gp = d / fwF;                                                              // pixels in from the edge
          float in_ = smoothstep(-0.6, 0.6, gp);
          float rimP = in_ * (1.0 - smoothstep(0.8, 1.0 + clamp(0.05 / mpp, 1.2, 4.0), gp)) * (1.0 - 0.75 * lost);
          float body = in_ * mix(1.0, smoothstep(0.0, 0.09, d), lost) * (0.8 + 0.4 * vnoise(pk * 2.7 + 9.0));
          body *= 1.0 - 0.45 * LOOK5_WASH * smoothstep(0.015, 0.085, d);                    // look5: a blotch dries paler in its middle
          vec3 t = i == 0 ? mix(vec3(1.0), tint1, 0.36) : mix(vec3(1.0), uWallTint, 0.62);
          cW *= mix(vec3(1.0), t, seeB * body);
          cW *= mix(vec3(1.0), mix(vec3(1.0), uWallTint, 0.62) * 0.945, seeB * rimP * smoothstep(0.30, 0.45, vnoise(pk * 1.1 + 5.0)));
        }
      }
    }
    // the damp foot: a low wash with a torn top edge
    if (!flatTop && dist < 320.0) {
    float footT = (0.22 + 0.55 * vnoise(vec2(p.x * 0.7, 3.7)) + 0.18 * vnoise(vec2(p.x * 4.1, 9.1))) * (wC > 0.7 ? 2.6 : wC < 0.3 ? 0.35 : 1.0);   // look3: on some walls it has climbed, on some there is hardly any
    float footD = (footT - vHeight) / max(fwidth(footT - vHeight), 1e-5);
    float foot = smoothstep(-0.6, 0.6, footD) * (1.0 - smoothstep(150.0, 320.0, dist));
    cW *= mix(vec3(1.0), vec3(0.90, 0.83, 0.70), 0.55 * foot + 0.3 * foot * (1.0 - smoothstep(0.8, 3.0, footD)));
    }

    // light: the sunlit wall is paper; a wall turned away is one step down, still warm; a shadow cast on it a second
    float air = 1.0 - 0.6 * airP;
    vec3 lightW = mix(vec3(1.0), vec3(0.95, 0.915, 0.85), unlit * air);
    lightW *= mix(vec3(1.0), vec3(0.90, 0.865, 0.82), clamp(vShade, 0.0, 1.0) * (1.0 - 0.45 * unlit) * air);
    cW *= lightW;

    float mFar = 1.0 - smoothstep(170.0, 300.0, dist);
    // the string courses: a pale band between two pen lines at every floor, on some houses
    float F = uWall.w, kF = floor(vHeight / F + 0.35);
    if (ends && vMat < 0.5 && kF > 0.5 && houseKey < uWall.z) {
      float y0 = kF * F + 0.04 + 0.03 * (vnoise(vec2(p.x * 0.6, kF)) - 0.5);
      float fy = max(fwidth(vHeight), 1e-5);
      float yb = (vHeight - y0) / fy, yt = (y0 + 0.24 - vHeight) / fy;                 // pixels over its foot, under its head
      float inB = smoothstep(-0.5, 0.5, yb) * smoothstep(-0.5, 0.5, yt) * smoothstep(1.5, 3.0, 0.24 / fy);
      cW = mix(cW, mix(bare, paperW, 0.55) * lightW, 0.9 * inB * mFar);
      float shB = smoothstep(-0.10 / fy - 0.5, -0.10 / fy + 0.5, yb) * (1.0 - smoothstep(-0.5, 0.5, yb));
      cW *= mix(vec3(1.0), vec3(0.80, 0.72, 0.62), 0.8 * shB * mFar);
      float lift = smoothstep(0.24, 0.30, vnoise(vec2(p.x * 0.33, kF * 3.0 + houseKey * 40.0)));     // the pen lifts for a stretch
      float ln = max(1.0 - smoothstep(0.45, 1.15, abs(yb)), 0.75 * lift * (1.0 - smoothstep(0.35, 1.0, abs(yt))) * smoothstep(2.0, 4.0, 0.24 / fy));
      cW = mix(cW, penC, 0.82 * ln * mFar);
    }

    // look3/facades: the courses of the stone, or of the brick where the plaster shows it (detail-marks.js courseWork)
    if (!flatTop && !band && vPart < 0.5) cW = courseWork(cW, vec2(alongW, vWorld.y), vHeight, dEnd, vMat > 2.5 ? wB : fract(wB * 7.0 + hK), vMat > 2.5 ? 1.0 : 0.0, 1.0 - smoothstep(0.56, 0.64, lumW), dist, penC);

    // what the hand adds: a rare bare patch, dressed corner stones (detail-marks.js)
    if (ends && vMat < 0.5) cW = detailMarks(cW, vec2(alongW, vHeight), vRuv, dist, sh, smoothstep(0.32, 0.42, vColor.b));

    // hatching. Under an eave: a thin grey wash with a torn edge and slanting strokes of uneven length over it
    if (band) {
      float dn = vRuv.y;                                                               // metres under the eave
      float fd = max(fwidth(dn), 1e-5);
      float edge = 0.34 + 0.22 * vnoise(vec2(p.x * 0.8, 2.0)) + 0.1 * vnoise(vec2(p.x * 3.7, 5.0));
      float inS = smoothstep(-0.6, 0.6, (edge - dn) / fd);
      cW *= mix(vec3(1.0), vec3(0.77, 0.70, 0.655), inS * 0.9);
      vec2 h = penHatch(p, 0.8, 5.0);
      // look3: groups of strokes, long and short, with the pen lifted between them (it ran on along the whole eave like a comb)
      float grp = vnoise(vec2(p.x * 0.42 + hK * 40.0, 8.0)) * 0.7 + vnoise(vec2(p.x * 1.3 + hK * 9.0, 2.0)) * 0.3;
      float len = (edge + 0.02 + 0.42 * h.y * h.y) * smoothstep(0.26, 0.58, grp) * (0.55 + 0.9 * grp);
      float on = smoothstep(-0.5, 0.5, (len - dn) / fd);
      cW = mix(cW, penC, 0.62 * h.x * on * mFar * smoothstep(3.0, 7.0, 0.5 / fd));
      cW *= mix(vec3(1.0), vec3(0.9, 0.87, 0.83), (1.0 - mFar) * inS);
    } else if (ends && vShade > 0.45) {
      // and over a wall in a cast shadow, in patches
      vec2 h = penHatch(p, 0.8, 6.0);
      // look3: loose groups, some long, some a few short strokes, whole parts of the wall left alone
      vec2 pg = vec2(p.x + 0.8 * p.y, p.y);
      float pat = vnoise(vec2(pg.x * 0.55, pg.y * 0.12) + wB * 50.0) * 0.32 + vnoise(pk * 0.27 + 3.0) * 0.68 + 0.13 * (h.y - 0.5);
      pat = smoothstep(0.63, 0.655, pat) * step(0.12, h.y);
      float cut = p.y * (0.22 + 0.25 * h.y) + h.y * 23.0;
      pat *= step(fract(cut), 0.35 + 0.5 * hash(vec2(floor(cut), h.y * 91.0)));      // each stroke its own length, the pen lifted between
      cW = mix(cW, penC, 0.32 * h.x * pat * smoothstep(0.45, 0.7, vShade) * mFar);
    }

    // the paper's tooth: grains some two or three pixels wide, fixed to the wall, a bigger grain taking over further off
    float gl = log2(mpp * 2.1), g0 = floor(gl), gf = gl - g0;
    vec2 ga = p / exp2(g0), gb = ga * 0.5;
    float grain = mix(vnoise(ga) * 0.65 + vnoise(ga * 0.41 + 3.0) * 0.35, vnoise(gb) * 0.65 + vnoise(gb * 0.41 + 3.0) * 0.35, gf) - 0.5;
    cW *= 1.0 + 0.11 * grain;
    col = cW;
  } else if (glassy || abs(vMat - 2.0) < 0.5) {
    // look3/facades: the middle distance. From some 250 m on the windows, doors and timbers pale towards the wall they are in, as a
    // painter lets them go: at full strength the houses 400-800 m off were a busy dark band (Paris, Cairo)
    col = mix(col, vec3(0.86, 0.765, 0.62), 0.62 * smoothstep(230.0, 620.0, dist));
  }
`;
