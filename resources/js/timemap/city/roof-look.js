// Look army round 2, the ROOFS (look2/roofs): a roof is drawn flat, by a pen and a brush, not rendered. What the look
// target's roofs are made of (tmp-review/rome-plan/look/rome-street-a-colour.webp, docs/cities/reference/*-colour.webp):
//   near    every tile outlined with a crisp dark line that swells, thins and breaks; the rows waver and no tile lies quite in
//           line; each tile one flat tone (warm orange, some pale, some burnt) with a hard edge to the next, and a flat sliver
//           of shade under each lower end and down one side. No gradient, no gloss;
//   middle  an inker does not draw smaller tiles, he draws fewer: the module doubles as the roof recedes, and more of the
//           lines are left out, so some rows run together into wash;
//   far     a few pale broken strokes along the slope, never a grid;
//   flat    (Cairo, Babylon, terraces) pale paper with uneven washes that dried with an edge, a few cracks.
// The shared wash after it (granulation, pigment pools, paper lift) is soft and turned the terracotta pink, so a roof keeps
// its own colour: roofField draws it into roofCol, and ROOF_FINISH, after the shared steps, lights that and puts it back.
// All widths are in units of the pen on the screen (uPx: device pixels included), all patterns lie in roof metres.

const f3 = (v) => v.toFixed(3);

/**
 * GLSL functions; after hash and vnoise of the wash's fragment shader.
 * @param {{tileW: number, course: number, coverCourse: number}} k the roof module, metres (wash-material.js)
 */
export const roofFn = ({ tileW, course, coverCourse }) => /* glsl */`
uniform float uPx;
uniform float uPlainTile;
const float LOOK5_CALM = 0.7;   // look5/drawn: 0: every tile of a sunlit slope drawn
const vec2 RF_BARREL = vec2(${f3(tileW)}, ${f3(course)});
const vec2 RF_PLAIN = vec2(0.34, 0.26);
const vec3 RF_PEN = vec3(0.060, 0.030, 0.016);
const vec3 RF_PAPER = vec3(1.0, 0.86, 0.68);
// a line thinner than a pixel is drawn a pixel wide and lighter: drawn at its true width it broke up into dots that shimmered while
// the map moved (Mac, check 26)
float rfLine(float dpx, float hw) {
  float w = max(hw, 0.5);
  return sqrt(clamp(hw / w, 0.0, 1.0)) * (1.0 - smoothstep(w - 0.5, w + 0.5, dpx));
}

// one tile's own firing: a flat tone, and tiles of a kind lie together here and there (a repair, a bleached stretch)
// round 4: a stretch of a slope laid again, a dozen tiles or so in a block: newer and stronger in colour, or older and pale
vec3 rfPatch(vec3 c, vec2 id, float key, bool slate) {
  vec2 b = floor((id + vec2(3.0 * hash(vec2(floor(id.y / 5.0), key)), 0.0)) / vec2(7.0, 5.0));
  float h = hash(b + key * 3.1 + 7.0);
  if (h > 0.13) return c;
  vec2 e = id - b * vec2(7.0, 5.0);
  if (hash(id * 1.3 + 2.0) < 0.22 || e.y > 2.0 + 3.0 * hash(b + 1.0)) return c;     // its edge is ragged, tile by tile
  if (slate) return c * (h < 0.07 ? 1.22 : 0.80);
  return h < 0.055 ? c * vec3(1.05, 0.80, 0.66) : (h < 0.10 ? mix(c, RF_PAPER, 0.34) : c * vec3(0.80, 0.72, 0.68));
}
vec3 rfClay(vec3 c, vec2 id, bool slate) {
  float k = hash(id + 13.7) + 0.5 * (vnoise(id * vec2(0.21, 0.29) + 5.0) - 0.5);
  float j = hash(id + 44.9);
  c *= 0.97 + 0.08 * j;
  if (slate) return k < 0.18 ? c * vec3(1.18, 1.15, 1.10) : (k > 0.80 ? c * vec3(0.78, 0.80, 0.86) : c);
  if (k < 0.24) return mix(c, RF_PAPER, 0.30);
  if (k > 0.86) return c * vec3(0.92, 0.72, 0.58);
  if (k > 0.70) return c * vec3(0.97, 0.88, 0.81);
  return c;
}

// round 18 (Astra: "unpainted paper gaps"): here and there the wash was never laid: a patch of a few metres with a dried edge and
// the sheet's white in it; above 0 inside it. By where in the world it is.
// round 19: half the slopes were washed whole, with no patch at all (on every roof they read as weather, as melting snow)
float rfBare() {
  float n = vnoise(vWorld.xz * 0.36 + 5.3) * 0.74 + vnoise(vWorld.xz * 0.93 + 17.0) * 0.21 + vnoise(vWorld.xz * 3.9) * 0.05 - 0.685;
  return n - 0.3 * step(hash(vec2(floor(fract(dot(normalize(vHint), vec3(3.7, 1.3, 5.1)) * 2.0 + 0.031) * 23.0), 8.0)), 0.5);
}

// the tiles at one scale s (1 = true size, 2 = the inker's coarser tile farther off): colour in, drawn roof out
// m: metres along the eave and up the slope; dx, dy: its change per pixel; U: the pen's unit in pixels
// wx: 0..1 how far a barrel roof has gone over to tiles twice the size. Round 4: the big tile is two small ones each way, their edges
// on edges of the small ones, so going over is the pen leaving out every second row and column, a little more with each step back,
// and the tones of four tiles running into one; nothing jumps and a neighbour's roof is never clearly of another size
float rfSlip(vec2 id) {
  return 0.10 * (hash(id + 71.3) - 0.5) - 0.34 * step(0.967, hash(id + 17.9));
}

vec3 rfTiles(vec3 clay, vec2 m, vec2 dx, vec2 dy, float s, float key, float U, bool slate, float wx, float calm) {
  bool plain = uPlainTile > 0.5;
  vec2 size = (plain ? RF_PLAIN : RF_BARREL) * s;
  vec2 t = m / size, tx = dx / size, ty = dy / size;
  // the hand: a row sags and climbs over a few tiles, a column leans (held still at the eave, where the tile ends stand)
  float off = smoothstep(0.0, 3.0, t.y);
  t.y += (plain ? 0.62 : 0.34) * (vnoise(vec2(t.x * 0.13 + key, t.y * 0.21)) - 0.5) + 0.16 * (vnoise(vec2(t.x * 0.7, t.y * 0.45 + key)) - 0.5);
  t.x += off * 0.34 * (vnoise(vec2(t.y * 0.24 + key, t.x * 0.17)) - 0.5);
  float gx = max(length(vec2(tx.x, ty.x)), 1e-5), gy = max(length(vec2(tx.y, ty.y)), 1e-5);
  float wpx = 1.0 / (gx * U), hpx = 1.0 / (gy * U);            // a tile on the screen, in pen units
  vec2 id, q; float gA, lipIn;
  float head = 1.0;                                            // where the tile ends under the one above, in tiles
  vec2 id2 = vec2(0.0), q2 = vec2(0.0); float gA2 = 1.0, oddR = 0.0, oddJ = 0.0;
  if (plain) {
    // small flat tiles, staggered, each with a lower edge of its own height
    float row = floor(t.y);
    for (int i = 0; i < 2; i++) {
      float x = t.x + 0.5 * mod(row, 2.0) + 0.24 * (hash(vec2(row, key + 2.0)) - 0.5);
      id = vec2(floor(x), row);
      q = vec2(x - id.x - 0.5, t.y - row - 0.20 * (hash(id + 71.3) - 0.2) - 0.10 * (hash(id + 5.1) - 0.5) * (x - id.x - 0.5));
      if (q.y >= 0.0) break;
      row -= 1.0;
    }
    gA = gy; lipIn = 0.0;
  } else {
    float c = floor(t.x + 0.5);
    float x = t.x - c;
    float r2 = sqrt(max(0.012, 1.0 - 4.0 * x * x));
    float lip = 0.20 * (1.0 - r2);
    float y = t.y + 0.18 * (hash(vec2(c, 3.1 + key)) - 0.5) - lip;
    float r = floor(y);
    // each tile lies a little out of its row, and one in thirty has slid a good way down over the one below
    float slip = rfSlip(vec2(c, r)), slipUp = rfSlip(vec2(c, r + 1.0));
    if (y - r < slip) { r -= 1.0; slip = rfSlip(vec2(c, r)); }
    else if (y - r - 1.0 > slipUp) { r += 1.0; slip = slipUp; }
    id = vec2(c, r);
    q = vec2(x, y - r - slip);
    if (wx <= 0.0) head = 1.0 + rfSlip(vec2(c, r + 1.0)) - slip;
    float dl = clamp(0.8 * x / r2, -2.5, 2.5);
    gA = max(length(vec2(tx.y - dl * tx.x, ty.y - dl * ty.x)), 1e-5);
    // beside a joint the arc turns upright; on a squeezed slope that sliver is thinner than a pixel and its distance estimate
    // ran up the whole tile, a row of dots along the joint: it may reach no further than a tenth of the tile
    gA = min(gA, max(gy, 0.10));
    lipIn = lip;
    if (wx > 0.0) {
      // the big tile this pixel lies in: columns 2k and 2k + 1, rows 2n and 2n + 1
      float X = (t.x + 0.5) * 0.5, C = floor(X), x2 = X - C - 0.5;
      float R2 = sqrt(max(0.012, 1.0 - 4.0 * x2 * x2));
      float y2 = t.y * 0.5 + 0.10 * (hash(vec2(C, 8.1 + key)) - 0.5) - 0.20 * (1.0 - R2);
      // the small rows follow the big one's edge as they go over to it
      float yw = mix(y, 2.0 * y2, wx), rw = floor(yw);
      id = vec2(c, rw); q = vec2(x, yw - rw);
      id2 = vec2(C, floor(y2)); q2 = vec2(x2, y2 - id2.y);
      float d2 = clamp(0.8 * x2 / R2, -2.5, 2.5);
      gA2 = min(max(length(vec2(0.5 * (tx.y - d2 * tx.x), 0.5 * (ty.y - d2 * ty.x))), 1e-5), max(0.5 * gy, 0.10));
      gA = mix(gA, 2.0 * gA2, wx);
      oddR = abs(mod(q.y < 0.5 ? rw : rw + 1.0, 2.0));                      // the line nearest is one the big tiles leave out
      oddJ = abs(mod(x < 0.0 ? c : c + 1.0, 2.0));
      wpx *= 1.0 + wx; hpx *= 1.0 + wx;
    }
  }
  float big = plain ? smoothstep(5.0, 17.0, min(wpx, hpx * 1.3)) : smoothstep(4.0, 9.0, min(wpx, hpx * 1.3));        // how far a tile can still be told
  // look5/drawn: in the calm of a sunlit slope (rfRoof) the brush ran over many tiles at once and the pen set down only the odd
  // lower end; where the calm stops is decided tile by tile
  float rest = smoothstep(0.42, 0.58, calm + 0.42 * (hash(id + 81.0) - 0.5));
  vec3 one = rfClay(clay, id + key * 7.0, slate);
  if (wx > 0.0) one = mix(one, rfClay(clay, id2 + key * 7.0 + 31.0, slate), wx);
  vec3 col = rfPatch(mix(clay, one, mix(0.35, 1.0, big) * (plain ? 0.62 + 0.30 * rest : 1.0) * (1.0 - 0.45 * rest)), floor(id * s), key, slate);
  if (!slate) col = mix(col, mix(clay, RF_PAPER, 0.16), 0.55 * rest);

  // flat shade, two shapes with an edge: under the lower end of the tile above, and down the side away from the sun
  float up = head - q.y;
  float under = 1.0 - smoothstep(-0.5, 0.5, (up - (plain ? 0.12 : 0.15) * (0.75 + 0.5 * hash(id + 3.7))) / gA);
  if (wx > 0.0) under = mix(under, 1.0 - smoothstep(-0.5, 0.5, (1.0 - q2.y - 0.15 * (0.75 + 0.5 * hash(id2 + 3.7))) / gA2), wx);
  col = mix(col, col * (slate ? vec3(0.70, 0.72, 0.78) : vec3(0.80, 0.62, 0.52)), big * 0.8 * under * (1.0 - 0.6 * rest));
  if (!plain) {
    float side = smoothstep(-0.5, 0.5, (q.x - 0.24 - 0.12 * (vnoise(vec2(q.y * 2.0 + id.y * 3.0, id.x * 5.0)) - 0.5)) / gx);
    if (wx > 0.0) side = mix(side, smoothstep(-0.5, 0.5, (q2.x - 0.24 - 0.12 * (vnoise(vec2(q2.y * 2.0 + id2.y * 3.0, id2.x * 5.0)) - 0.5)) / (0.5 * gx)), wx);
    col = mix(col, col * vec3(0.88, 0.76, 0.68), big * 0.75 * side * (1.0 - 0.8 * rest));
  }

  // where a tile slid down, the pale crust of mortar it lay on shows above it
  if (q.y > 1.0 && head > 1.12) col = mix(col, mix(clay, RF_PAPER * vec3(0.90, 0.84, 0.76), 0.55) * mix(1.0, 0.82, under), big);

  // the pen: the lower ends (the rows) first, the joints between two columns lighter; each line has its own weight and
  // now and then lifts off, more often the smaller the tile
  float seeR = plain ? smoothstep(3.5, 10.0, hpx) : smoothstep(2.6, 5.5, hpx), seeJ = plain ? smoothstep(6.0, 16.0, wpx) : smoothstep(3.0, 7.0, wpx);   // (flat tiles come in slowly: small and all told apart they shimmer; Mac, check 62)
  float small = 1.0 - smoothstep(6.0, 15.0, min(wpx, hpx));
  float smallJ = 1.0 - smoothstep(6.0, 15.0, wpx);               // (the joints by their own width: on a squeezed slope they carry the tiles)
  float below = q.y < 0.5 ? id.y : id.y + 1.0;                  // the line at the tile's foot, or the one at its head
  // whether the pen rests is drawn by lot for the line, not for the tile: two neighbours share a line and each paints its own half,
  // and with one half missing it fell into dots (Mac, check 27)
  float restR = smoothstep(0.42, 0.58, calm + 0.42 * (hash(vec2(floor(t.x + 0.5), below) + 81.0) - 0.5));
  float rowN = vnoise(vec2(t.x * 0.75 + below * 17.0, below * 3.1 + key));
  float keepR = smoothstep(0.0, 0.10, rowN - mix(0.08, 0.34, small) - 0.52 * restR);
  float hwR = U * mix(0.62, 1.35, vnoise(vec2(t.x * 1.4 + below * 5.0, below * 2.3 + 9.0))) * mix(0.75, 1.15, smoothstep(8.0, 30.0, hpx)) * (1.0 - 0.45 * restR);
  float arc = rfLine(min(q.y, up) / gA, hwR) * keepR;
  float side2 = q.x < 0.0 ? id.x : id.x + 1.0;
  float restJ = smoothstep(0.42, 0.58, calm + 0.42 * (hash(vec2(side2, floor(t.y)) + 181.0) - 0.5));
  float colN = vnoise(vec2((t.y + side2 * 11.0) * 0.8, side2 * 2.7 + key));
  float keepJ = smoothstep(0.0, 0.12, colN - mix(0.06, 0.34, smallJ) - 0.66 * restJ);
  float hwJ = U * mix(0.55, 1.05, vnoise(vec2(t.y * 1.1 + side2 * 7.0, side2 * 4.1))) * mix(0.75, 1.1, smoothstep(8.0, 30.0, wpx));
  float joint = rfLine((0.5 - abs(q.x)) / gx, hwJ) * keepJ;
  arc *= 1.0 - wx * oddR; joint *= 1.0 - wx * oddJ;
  // small flat tiles all penned alike lay over Paris as a net, and shimmered when the map slid (50 %, Rome 17; Mac, check 61): the rows
  // carry them, the joints are a thinner line, and the smaller a tile is drawn, the paler the pen
  if (plain) { float faint = mix(0.60, 1.0, smoothstep(9.0, 30.0, min(wpx, hpx))); arc *= faint * mix(0.70, 1.0, step(0.38, hash(vec2(below, floor(t.x * 0.21 + below * 0.37) + key)))); joint *= 0.72 * faint; }
  col = mix(col, mix(col * vec3(0.42, 0.28, 0.22), RF_PEN, 0.94 - 0.30 * small), max(seeR * mix(0.96, 0.78, small) * (1.0 - 0.35 * restR) * arc, seeJ * mix(0.90, 0.62, smallJ) * joint));

  // close by, a crack across one tile in a dozen, and short strokes of the pen down the shaded side of some
  if (min(wpx, hpx) > 22.0 && wx < 0.5) {
    float h = hash(id + 51.3), see = smoothstep(22.0, 34.0, min(wpx, hpx));
    if (h < 0.08) {
      float cy = 0.3 + 0.4 * hash(id + 31.7) + (hash(id + 2.9) - 0.5) * q.x + 0.14 * (vnoise(vec2(q.x * 7.0, h * 91.0)) - 0.5);
      col = mix(col, RF_PEN, see * 0.7 * rfLine(abs(q.y - cy) / gy, U * 0.4) * step(h < 0.04 ? -0.5 : 0.0, q.x));
    } else if (!plain && rest < 0.5 && max(h - 0.010, hash(floor(id * vec2(0.5, 1.0)) + key + 13.7)) > 0.983) {
      // the tile is gone, or two side by side: the pale crust of mortar it lay on, crumbled to the clay below, and a thin
      // shade of the tile above (a dark bed read as a speck from any distance; Mac, check 24)
      float crumb = vnoise(vec2(q.x * 5.0 + id.x * 5.0, q.y * 4.0 + id.y * 7.0));
      vec3 bed = mix(clay * vec3(0.76, 0.63, 0.56), RF_PAPER * vec3(0.90, 0.84, 0.76), 0.55 + 0.35 * step(0.45, crumb));
      float hole = step(0.10 * crumb, q.y) * step(q.y, 1.04 - 0.16 * crumb);
      col = mix(col, bed * mix(1.0, 0.80, step(up, 0.10 + 0.12 * crumb)), see * hole * (1.0 - max(arc, joint)));
    } else if (!plain && h > 0.45 && rest < 0.5) {
      float n = 7.0, sy = q.y * n + q.x * 1.6, si = floor(sy);
      float st = rfLine((0.5 - abs(fract(sy) - 0.5)) / (gy * n), U * 0.32) * step(0.27 + 0.10 * hash(id + si), q.x) * step(si, 2.0 + 4.0 * h) * step(q.y, 0.82);
      col = mix(col, RF_PEN, see * 0.55 * st);
    }
  }
  return col;
}

// a wash laid over the whole slope: darker pools and thin places, each with the edge it dried to (metres in, tones out)
vec3 rfPools(vec3 col, vec2 m, float key, float U, vec3 deep, vec3 thin, float scale) {
  m += 1.6 * vec2(vnoise(m * 0.7 + key), vnoise(m.yx * 0.6 + key + 7.0)) / (scale * 4.0);   // (bent, or the noise's square grid shows)
  float n = vnoise(m * scale + key * 13.0) * 0.62 + vnoise(m * scale * 2.7 + key * 5.0) * 0.26 + vnoise(m * scale * 8.0) * 0.12;
  float g = max(length(vec2(dFdx(n), dFdy(n))), 1e-6);
  float see = 1.0 - smoothstep(0.05, 0.16, g * U);
  float a = smoothstep(-0.6, 0.6, (n - 0.60) / g), b = smoothstep(-0.6, 0.6, (0.36 - n) / g);
  col = mix(col, col * deep, see * a);
  col = mix(col, col * deep, see * 0.7 * a * (1.0 - smoothstep(0.8 * U, 2.0 * U, (n - 0.60) / g)));       // the rim, where the pigment gathered
  return mix(col, thin, see * 0.14 * b);
}

vec3 rfRoof(vec3 base, vec2 m, vec3 N, float key, float farStrokes) {
  float U = max(0.5 * uPx, 0.35);
  vec2 dx = dFdx(m), dy = dFdy(m);
  // metres to a pixel square to the eye: how far off the roof is, whatever its slope (without an eye: along its less squeezed way)
  float eyeM = distance(uEye, vWorld);
  float mpp = max(eyeM < 1e5 ? eyeM * length(dFdx(normalize(vWorld - uEye))) : min(length(dx), length(dy)), 1e-5);
  // the size of the drawn tile is chosen for the slope as a whole, from the middle of its eave: a slope is drawn with one tile all over
  vec3 Sv = normalize(vec3(0.0, 1.0, 0.0) - N * N.y), Eu = cross(Sv, N);
  if (dot(vec2(dot(Eu, dFdx(vWorld)), dot(Eu, dFdy(vWorld))), vec2(dx.x, dy.x)) < 0.0) Eu = -Eu;
  vec3 foot = vWorld - Eu * m.x - Sv * m.y;
  float slopeM = mpp * clamp(distance(uEye, foot) / max(eyeM, 0.1), 0.4, 2.5);
  // a slope seen nearly edge-on is drawn coarser still: at its true size its rows crowd into a scribble
  slopeM *= sqrt(clamp(0.3 / max(abs(dot(normalize(uEye - foot), N)), 0.05), 1.0, 4.0));
  bool plain = uPlainTile > 0.5;
  bool slate = base.b > base.r;
  base *= slate ? vec3(1.0) : (plain ? vec3(1.07, 1.09, 1.10) : vec3(1.13, 1.18, 1.20));             // the wash as bright as the target's: the pen and the burnt tiles take the rest
  float w0 = (plain ? RF_PLAIN.x : RF_BARREL.x) / (mpp * U);     // a true tile, in pen units
  vec3 clay = rfPools(base, m, key, U, slate ? vec3(0.84, 0.87, 0.92) : vec3(0.95, 0.82, 0.73), slate ? vec3(0.86, 0.89, 0.93) : RF_PAPER, 0.30);
  // moss: on some slopes, those away from the sun first, an olive glaze that crept up from the eave and dried with a rim (check 60)
  if (!slate) {
    float mossy = step(hash(vec2(key, 41.0)), 0.62 - 0.40 * smoothstep(0.10, 0.45, dot(N, normalize(uSunDir))));
    float ms = vnoise(m * vec2(0.55, 0.34) + key * 7.0) * 0.72 + vnoise(m * vec2(2.1, 1.5) + key) * 0.28 - 0.085 * min(m.y, 5.0) - 0.36, mg = max(length(vec2(dFdx(ms), dFdy(ms))), 1e-6);
    float mIn = smoothstep(-0.6, 0.6, ms / mg) * (1.0 - smoothstep(0.05, 0.16, mg * U)), mRim = mIn * (1.0 - smoothstep(0.8 * U, 2.0 * U, ms / mg));
    clay = mix(clay, mix(clay * vec3(0.76, 0.92, 0.80), dot(clay, vec3(0.3, 0.6, 0.1)) * vec3(0.92, 0.98, 0.74), 0.45), mossy * (0.80 * mIn + 0.30 * mRim));   // (greyed: a plain olive glaze over orange turned mustard; Mac, check 61)
  }
  float lv = clamp(log2((plain ? 16.0 : 13.0) * slopeM * U / (plain ? RF_PLAIN.x : RF_BARREL.x)) + (plain ? 0.0 : 0.45), 0.0, plain ? 2.0 : 1.0);
  // round 4: between two sizes the roof goes over gradually (rfTiles wx; small flat tiles: the two sizes one over the other)
  float l0 = plain ? floor(lv) : 0.0, wx = plain ? smoothstep(0.3, 0.7, lv - l0) : smoothstep(0.1, 0.95, lv);
  float px = w0 * exp2(l0 + wx);                                       // the drawn tile, in pen units
  if (slate && !plain) return clay;                                // lead (a dome or a spire south of the slate): a wash, no tiles
  float near = smoothstep(3.2, 7.0, px);
  vec3 col = clay;
  if (near > 0.0) {   // (all of this for the tiles alone: a roof far off needs none of it)
    // look5/drawn: where the slope lies in the sun, away from its eave, the drawing rests in large ragged patches; the shaded
    // slopes, the eaves and the ridges keep their tiles
    float litR = smoothstep(0.10, 0.45, dot(N, normalize(uSunDir)));
    float restN = vnoise(vec2(m.x * 0.17 + key * 3.0, m.y * 0.26 + key)) * 0.7 + vnoise(vec2(m.x * 0.5, m.y * 0.7 + key * 2.0)) * 0.3;
    // round 12 (Astra, twice): Paris's small flat tiles crowd more than Rome's, so there the pen rests longer, and in the shade too
    float calm = (plain ? mix(0.42, 0.60, litR) : LOOK5_CALM * (0.35 + 0.65 * litR)) * smoothstep(0.5, 1.8, m.y) * (plain ? smoothstep(0.42, 0.56, restN) : smoothstep(0.36, 0.60, restN));
    // round 26 (Astra: all is drawn equally clear): the pen lifts too where the brush did, in the bare patches and a little round them;
    // inside, one line in five or so stays, and every tile is still told by its own tone
    calm = max(calm, 0.51 * smoothstep(-0.05, 0.01, rfBare()));   // (0.51: some tiles in there keep their pen; with none a patch is a hole)
    vec3 a = rfTiles(clay, m, dx, dy, exp2(l0), key, U, slate, plain ? 0.0 : wx, calm);
    if (plain && wx > 0.0) a = mix(a, rfTiles(clay, m, dx, dy, exp2(l0 + 1.0), key, U, slate, 0.0, calm), wx);
    col = mix(col, a, near);
  }
  if (near < 1.0) {
    col = mix(col, RF_PAPER, (slate ? 0.10 : 0.20) * (1.0 - near));   // and the far roofs are a thinner wash
    clay = col;
    // far: a few strokes along the courses, some ten pen units apart, most of them left out
    float lsp = log2(11.0 * mpp * U / 0.5), k0 = floor(lsp);
    float gy = max(length(vec2(dx.y, dy.y)), 1e-6);
    for (int k = 0; k < 2; k++) {
      float sp = 0.5 * exp2(k0 + float(k)), w = k == 0 ? 1.0 - smoothstep(0.3, 0.7, lsp - k0) : smoothstep(0.3, 0.7, lsp - k0);
      if (w <= 0.0) continue;
      float y = m.y / sp + 0.35 * (vnoise(vec2(m.x / sp * 0.35 + key, m.y / sp * 0.3)) - 0.5), r = floor(y);
      float run = m.x / (sp * 3.5) + hash(vec2(r, key)) * 9.0, seg = floor(run);
      float on = step(hash(vec2(seg, r) + key), 0.42) * step(fract(run), 0.45 + 0.5 * hash(vec2(seg, r) + 4.4));
      float ln = rfLine(abs(y - r - 0.5) * sp / gy, 0.5 * U) * smoothstep(2.0, 4.5, sp / (gy * U));
      col = mix(col, clay * (slate ? vec3(0.62, 0.64, 0.70) : vec3(0.62, 0.46, 0.38)), (1.0 - near) * farStrokes * w * on * ln);
    }
  }
  return col;
}

// a run of cover tiles along a ridge, a hip or a verge: separate pieces, each its own tone, its joint penned
vec3 rfCover(vec3 base, vec2 m, float key) {
  float y = m.y;
  float U = max(0.5 * uPx, 0.35);
  // pieces as long as an inker cares to draw: longer far off, never closer than some ten pen units
  float px0 = ${f3(coverCourse)} * 1.3 / (max(fwidth(y), 1e-5) * U);
  float t = y / (${f3(coverCourse)} * 1.3 * exp2(clamp(ceil(log2(11.0 / px0)), 0.0, 3.0)));
  t += 0.16 * (hash(vec2(floor(t + 0.5), key)) - 0.5);
  float g = max(fwidth(t), 1e-5), px = 1.0 / (g * U);
  float id = floor(t), f = t - id;
  vec3 col = mix(base, rfClay(base, vec2(id, 7.0 + key), base.b > base.r), smoothstep(3.0, 7.0, px));
  col = mix(col, col * vec3(0.80, 0.64, 0.55), smoothstep(5.0, 9.0, px) * (1.0 - smoothstep(-0.5, 0.5, (f - 0.17) / g)));
  float keep = step(mix(0.6, 0.12, smoothstep(9.0, 22.0, px)), hash(vec2(floor(t + 0.5), key + 3.0)));
  // its two long edges, where it lies on the tiles
  col = mix(col, RF_PEN, 0.85 * rfLine(max(0.15 - abs(m.x), 0.0) / max(fwidth(m.x), 1e-5), U * mix(0.5, 0.9, vnoise(vec2(y * 1.3, key)))) * smoothstep(2.0, 4.0, 0.3 / (max(fwidth(m.x), 1e-5) * U)));
  return mix(col, RF_PEN, smoothstep(4.0, 9.0, px) * 0.85 * keep * rfLine(min(f, 1.0 - f) / g, U * mix(0.35, 0.7, hash(vec2(floor(t + 0.5), 5.0)))));
}

// a flat roof: limewash on mud or stone, laid unevenly, with a few cracks and the odd stain
vec3 rfFlat(vec3 base, vec2 m, float key) {
  float U = max(0.5 * uPx, 0.35);
  vec3 col = mix(base, vec3(1.0, 0.955, 0.875), 0.62);
  vec3 ochre = mix(vec3(1.0), base * vec3(1.02, 0.97, 0.88), 0.45);
  col = rfPools(col, m, key, U, ochre, vec3(1.0, 0.98, 0.94), 0.085);
  // a rain stain: a second, greyer glaze in a few places, its rim darker than its middle
  float n = vnoise(m * 0.30 + 71.0) * 0.8 + vnoise(m * 1.4 + 3.0) * 0.2, g = max(length(vec2(dFdx(n), dFdy(n))), 1e-6);
  float s = smoothstep(-0.6, 0.6, (n - 0.76) / g), rim = s * (1.0 - smoothstep(0.8 * U, 1.8 * U, (n - 0.76) / g));
  col *= 1.0 - (vec3(0.05, 0.075, 0.10) * s + vec3(0.12, 0.16, 0.20) * rim) * (1.0 - smoothstep(0.05, 0.14, g * U));
  // cracks: the pen follows a wandering line for a metre or three, then lifts
  float c = vnoise(m * 0.36 + 23.0) * 0.93 + vnoise(m * 2.2 + 9.0) * 0.07, gc = max(length(vec2(dFdx(c), dFdy(c))), 1e-6);
  float here = smoothstep(0.66, 0.68, vnoise(m * 0.27 + 47.0)) * (1.0 - smoothstep(0.03, 0.08, gc * U));
  return mix(col, vec3(0.16, 0.10, 0.06), 0.62 * here * rfLine(abs(c - 0.5) / gc, U * mix(0.3, 0.7, vnoise(m * 1.3))));
}
`;

/** In main(), in place of the old roof field and cover run: draws the roof into roofCol (roofOwn: this pixel is a roof). */
export const roofField = (MAT) => /* glsl */`
  bool roofOwn = false;
  vec3 roofCol = vec3(0.0);
  float roofShade = 1.0;                                   // how much of the light's shade a roof takes
  {
    vec3 rN = normalize(vHint);
    // the same all over one slope, another on the next (rounded: a roof's corners differ in the last digits)
    float rKey = floor(fract(dot(rN, vec3(3.7, 1.3, 5.1)) * 2.0 + 0.031) * 23.0) * 1.7;
    if (abs(vMat - ${MAT.roof.toFixed(1)}) < 0.5) { roofOwn = true; roofCol = rfRoof(vColor, vRuv, rN, rKey, 0.85); }
    else if (abs(vMat - ${MAT.cover.toFixed(1)}) < 0.5) { roofOwn = true; roofCol = rfCover(vColor * vec3(1.13, 1.18, 1.20), vRuv, rKey); }
    else if (abs(vMat - ${MAT.tileEnd.toFixed(1)}) < 0.5) {
      // the last tile of a column over the eave: its round, and its open end, a dark hollow (ruv.y > 0 on the end)
      roofOwn = true;
      roofCol = rfClay(vColor * vec3(1.13, 1.18, 1.20), floor(vWorld.xz * 2.1), false);
      if (vRuv.y > 0.01) roofCol = RF_PEN * 2.2;
    }
  #ifndef USE_INSTANCING
    else if (vMat > 8.5 && vMat < 10.5 && rN.y > 0.2 && vColor.g < vColor.r * 0.72) {
      // the far town's hipped roofs: no roof metres of their own, so the courses are contour lines
      roofOwn = true;
      vec2 e = normalize(vec2(-rN.z, rN.x) + 1e-5);
      roofCol = rfRoof(vColor, vec2(dot(vWorld.xz, e), vWorld.y / max(sqrt(1.0 - rN.y * rN.y), 0.2)), rN, rKey, 0.7);
    } else if (vMat > 8.5 && vMat < 10.5 && rN.y > 0.2 && vColor.b > vColor.r) { roofOwn = true; roofCol = vColor; }
    else if (vMat < 0.5 && rN.y > 0.9 && vHeight > 2.4 && vColor.b > 0.28) {
      roofOwn = true; roofShade = 0.8;
      roofCol = rfFlat(vColor, vWorld.xz + vWorld.y * 3.1, rKey);
    }
  #endif
  }
`;

/** In main(), after the shared flat look: the roof as drawn, under the painter's light (reads unlit, airP, vShade, PL_CAST). */
export const ROOF_FINISH = /* glsl */`
  if (roofOwn) {
    bool cool = roofCol.b > roofCol.r;
    col = roofCol * mix(vec3(1.0), cool ? vec3(0.88, 0.89, 0.92) : vec3(0.93, 0.86, 0.81), roofShade * unlit * (1.0 - 0.5 * airP));
    if (dist < 230.0) {
      float bareAt = rfBare();
      float bareW = max(fwidth(bareAt), 1e-4), bareSee = (1.0 - smoothstep(110.0, 230.0, dist)) * smoothstep(0.35, 0.75, dot(col, vec3(0.5, 0.35, 0.15)) * 1.4);
      col *= 1.0 - 0.10 * bareSee * smoothstep(-0.035, -0.004, bareAt) * (1.0 - smoothstep(-bareW, bareW, bareAt));
      col = mix(col, vec3(0.985, 0.915, 0.80), 0.46 * bareSee * smoothstep(-bareW, bareW, bareAt));
    }
    col *= mix(vec3(1.0), PL_CAST, clamp(vShade, 0.0, 1.0) * (1.0 - 0.6 * airP));
  }
`;
