import * as THREE from 'three';

// Look army round 1, the FILL (look/wash): a wall or a roof is not one flat colour edge to edge, as SketchUp fills a face,
// but a watercolour wash laid on it by hand. Five things set a wash apart from a fill, and the wash material
// (wash-material.js) draws them on every wall and roof of Rome and of the twelve towns:
//   gradient  the wash is uneven across a face: the pigment runs down and pools at one end of it, which goes deeper and a
//             little richer in its own hue (each face its own way, from a key that is constant over the face);
//   wetEdge   where the wash dried, its pigment gathered into a darker rim, a few pixels inside the face's edge, ragged;
//   gaps      the brush left paper: a few dry-brush gaps of white inside a face, more of them near its edges, and the wash
//             set a pixel or two off the pen: here it stops short of the ink line (a hair of paper), there it runs to it;
//   hue       the hue shifts from face to face (warmer, cooler, a touch pinker or yellower) and drifts within a face.
// The edges need to know where a face ends. A wall's triangles carry it in `ruv` (unused on plaster and stone until now):
// metres from the face's left edge and to its right edge, along the wall (wallRuv below; house-kit.js and solid.js). The
// bottom edge is the wall's foot (`height`), the top the eave band. A roof's eave is ruv.y = 0 already.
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
  if (dot(uWashLook, vec4(1.0)) > 0.0 && !leaf && washOk) {
    bool isRoof = abs(vMat - 1.0) < 0.5;
    bool isWall = (vMat < 0.5 || abs(vMat - 3.0) < 0.5) && abs(fn.y) < 0.5;
    bool isFar = vMat > 8.5 && vMat < 10.5;
    bool isTop = (vMat < 0.5 || abs(vMat - 3.0) < 0.5) && fn.y > 0.5;   // a flat roof or a terrace
    if (isRoof || isWall || isFar || isTop) {
      vec3 N = normalize(vHint);
      vec2 nh = normalize(N.xz + 1e-5);
      float ang = atan(N.z, N.x);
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

      // ---- dry-brush gaps of paper inside the face -------------------------------------------------------------
      // stroke-shaped (long along the brush, which runs across a wall and along a roof's eave), few, mostly where
      // the face is lit and near its edges, where the brush ran dry; each at least a few pixels or not at all
      vec2 bq = vec2(alongW * 0.32, vWorld.y * 0.95) + key * 7.0;
      float gsee = smoothstep(2.5, 7.0, 1.0 / max(length(fwidth(bq)), 1e-5));
      float gn = vnoise(bq) * 0.7 + vnoise(bq * 2.6 + 3.3) * 0.3;
      float nearEdge = 1.0 - smoothstep(0.0, 1.2, dE);
      float thr = 0.76 - 0.1 * nearEdge - 0.05 * k4;
      // only on walls: on a roof the gaps read as snow or droppings on the tiles
      float gap = smoothstep(thr, thr + 0.09, gn) * gsee * (0.3 + 0.7 * lit) * (hasRuv ? 1.0 : 0.0);   // walls of some width only
      col = mix(col, paper, uWashLook.z * 0.5 * gap * farOff);
    }
  }
`;
