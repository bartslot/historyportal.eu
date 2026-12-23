import * as THREE from 'three';
import { STYLES } from './styles.js';

// The small hand-made marks the History Lines references draw on a wall. Painted by the wash (wash-look.js WALL_LOOK_MAIN
// calls detailMarks() on every plaster wall), none of it geometry:
//   - bare patches: the plaster fallen off in a ragged, angular patch, the wall's stuff under it (brick, stone or mud brick,
//     by town) drawn in a few courses, the pen round the broken edge. Rare: most walls have none;
//   - quoins: a few dressed stones up the corner of a wall, outlined (ruv on a wall: metres from its two ends);
//   - putlog holes / beam ends: a row of small dark sockets under a floor line, here and there.
// Every mark fades out by its size on screen and by distance (gone by ~170 m), so the far town stays a calm wash.
// The cracks and the rain's strokes hang from windows and corners, so they are pen lines laid with those (solid.js
// crackLines, dripLines), not painted here (round 1 did, and they floated in the middle of the wall).
// Per town in DETAIL (by style), Rome in DETAIL.rome. Off: LOOK_DETAIL.on = 0 (or uniforms.uDetail.value.x = 0).

export const LOOK_DETAIL = { on: 1 };

// crack: share of windows with a crack from a corner; patch: share of 7 m stretches of a floor with a bare patch; streak: share
// of sills with rain strokes under them; quoin, putlog: share of walls; kind: 0 brick, 1 stone, 2 mud brick; bare: the colour
// of the stuff under the plaster; wash: [how far the wall's colour goes to paper, how much blotching, string courses on this
// share of houses, what a blotch multiplies the wall by]
const D = (crack, patch, streak, quoin, putlog, kind, bare, wash) => ({ crack, patch, streak, quoin, putlog, kind, bare, wash });
const OCHRE = [0.95, 0.76, 0.46], ROSE = [0.93, 0.72, 0.62], CLAY = [0.93, 0.76, 0.54];
export const DETAIL = {
  rome: D(0.3, 0.05, 0.22, 0, 0.03, 0, '#d9946c', [0.78, 0.88, 0.7, OCHRE]),
  venice: D(0.25, 0.12, 0.2, 0.06, 0, 0, '#d98a66', [0.42, 0.7, 0.2, ROSE]),
  constantinople: D(0.25, 0.05, 0.2, 0.25, 0.05, 0, '#dc9a78', [0.55, 0.7, 0.3, OCHRE]),
  cordoba: D(0.2, 0.04, 0.15, 0.08, 0.03, 1, '#e6cfa8', [0.7, 0.45, 0.1, OCHRE]),
  paris: D(0.12, 0.03, 0.15, 0.3, 0, 1, '#d6c4a2', [0.5, 0.6, 0, OCHRE]),
  alexandria: D(0.2, 0.04, 0.12, 0.35, 0.05, 1, '#ecd6aa', [0.6, 0.55, 0.4, OCHRE]),
  cairo: D(0.25, 0.04, 0.12, 0.3, 0.08, 1, '#e3be86', [0.65, 0.5, 0, OCHRE]),
  carthage: D(0.25, 0.04, 0.12, 0.08, 0.08, 1, '#e6c08a', [0.6, 0.55, 0, OCHRE]),
  baghdad: D(0.2, 0.05, 0.1, 0, 0.12, 0, '#deb284', [0.35, 0.65, 0, CLAY]),
  babylon: D(0.3, 0.07, 0.1, 0, 0.12, 2, '#dcb682', [0.25, 0.75, 0, CLAY]),
  isfahan: D(0.18, 0.05, 0.1, 0, 0.05, 0, '#d9a874', [0.3, 0.6, 0, CLAY]),
  florence: D(0.22, 0.03, 0.18, 0.4, 0.05, 1, '#d4ab78', [0.72, 0.75, 0.35, OCHRE]),
  hormuz: D(0.2, 0.04, 0.12, 0.08, 0.1, 1, '#e8c39c', [0.55, 0.55, 0, OCHRE]),
};

const idOf = new Map(Object.entries(STYLES).map(([k, v]) => [v, k]));
/** The detail profile of a town's style (styles.js object or name); Rome's for none. */
export const detailOf = (style) => DETAIL[typeof style === 'string' ? style : idOf.get(style)] ?? (style ? DETAIL.rome : DETAIL.rome);

/** The town's uniforms for the marks (street-scene.js puts them with its others). floorH: metres per floor. */
export function detailUniforms(style, floorH = 3.2) {
  const d = detailOf(style);
  return {
    uDetail: { value: new THREE.Vector4(LOOK_DETAIL.on, d.crack, d.patch, d.streak) },
    uDetail2: { value: new THREE.Vector4(style?.floorH ?? floorH, d.quoin, d.kind, d.putlog) },
    uDetailCol: { value: new THREE.Color(d.bare) },
    uWall: { value: new THREE.Vector4(d.wash[0], d.wash[1], d.wash[2], style?.floorH ?? floorH) },
    uWallTint: { value: new THREE.Vector3(...d.wash[3]) },
  };
}

/** GLSL, after hash() and vnoise() in the wash's fragment shader. */
export const DETAIL_GLSL = /* glsl */`
uniform vec4 uDetail;     // on, crack share, patch share, streak strength
uniform vec4 uDetail2;    // floor height (m), quoin share, kind (0 brick, 1 stone, 2 mud brick), putlog share
uniform vec3 uDetailCol;  // the stuff under the plaster
// noise in straight lines between its points: its contours are all corners, as broken plaster is
float tornNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// q: (metres along the wall, metres over its foot); wr: metres from the wall's two ends (0, 0: not known); dist: metres from
// the eye; sh: how far in shade; pl: 1 on plaster
vec3 detailMarks(vec3 col, vec2 q, vec2 wr, float dist, float sh, float pl) {
  if (uDetail.x < 0.5 || dist > 190.0) return col;
  float mpp = max(length(fwidth(q)) * 0.7071, 1e-5);   // metres to a pixel
  float F = uDetail2.x;
  vec3 pen = vec3(0.06, 0.038, 0.025);
  float near = 1.0 - smoothstep(95.0, 175.0, dist);
  float k = floor(q.y / F + 0.5);                      // the nearest floor line
  float yk = k * F;

  // ---- quoins: a few dressed stones up the corner -------------------------------------------------------------------
  if (wr.x + wr.y > 1.0 && uDetail2.y > 0.0) {
    float dC = min(wr.x, wr.y);
    float end = wr.x < wr.y ? 0.0 : 1.0;
    float wid = floor((wr.x + wr.y) * 4.0);             // the wall, by its length
    float course = 0.36;
    float ci = floor(q.y / course);
    float wq = mod(ci, 2.0) < 0.5 ? 0.62 : 0.34;
    float onWall = step(hash(vec2(wid, end + 2.0)), uDetail2.y);
    float runs = smoothstep(0.42, 0.5, vnoise(vec2(ci * 0.35, wid + end * 7.0)));   // runs of a few stones, the rest under plaster
    if (onWall * runs > 0.0 && dC < wq + 0.05 && q.y > 0.2) {
      float inside = 1.0 - smoothstep(wq - mpp, wq, dC);
      float see = near * smoothstep(1.5, 4.0, course / mpp);
      col = mix(col, col * vec3(1.03, 1.01, 0.96) + vec3(0.015), see * inside * 0.8);
      float jy = abs(fract(q.y / course + 0.5) - 0.5) * course;          // to a bed joint
      float pj = 1.0 - smoothstep(0.35, 1.05, jy / mpp);
      float pv = 1.0 - smoothstep(0.35, 1.05, abs(dC - wq) / mpp);
      float pe = max(pj * step(dC, wq), pv * step(abs(q.y - (ci + 0.5) * course), course * 0.5));
      col = mix(col, pen, see * 0.45 * pe);
      col *= 1.0 - see * inside * 0.06 * (hash(vec2(ci, wid)) - 0.3);
    }
  }

  // ---- bare patches: plaster fallen off, the brick or stone under it. Rare, and each torn its own way: a turned box cut by
  // straight-lined noise, so its edge is all corners -----------------------------------------------------------------------
  if (pl > 0.5 && uDetail.z > 0.0) {
    float cw = 7.0;
    float cx = floor(q.x / cw);
    vec2 id = vec2(cx, k);
    float hp = hash(id + 61.3);
    bool foot = k < 0.5;
    if (hp < uDetail.z) {
      float rx = 0.5 + 0.9 * hash(id + 3.7), ry = 0.35 + 0.6 * hash(id + 5.9);
      vec2 c = vec2((cx + 0.5) * cw + (cw - 2.0 * rx - 1.0) * (hash(id + 8.3) - 0.5), foot ? 0.1 + ry * 0.5 : yk + 0.3 * (hash(id + 1.1) - 0.5));
      vec2 d2 = q - c;
      float tn = 1.6 * (hash(id + 14.2) - 0.5);
      d2 = vec2(d2.x + tn * d2.y, d2.y - 0.3 * tn * d2.x) / vec2(rx, ry);
      float r = max(abs(d2.x), abs(d2.y)) * 0.55 + length(d2) * 0.45;
      r += 0.95 * (tornNoise(q * 1.7 + hp * 90.0) - 0.5) + 0.42 * (tornNoise(q * 5.1 + hp * 50.0) - 0.5);
      float fr = max(fwidth(r), 1e-5);
      float see = near * smoothstep(3.0, 8.0, rx / mpp);
      if (r < 1.2 && see > 0.0) {
        float inside = 1.0 - smoothstep(-0.6, 0.6, (r - 1.0) / fr);
        // the stuff: courses of brick (or stone, or mud brick), each its own firing, the joints in a fine pen
        float ch = uDetail2.z < 0.5 ? 0.13 : uDetail2.z < 1.5 ? 0.3 : 0.15;
        float bl = uDetail2.z < 0.5 ? 0.34 : uDetail2.z < 1.5 ? 0.62 : 0.42;
        float row = floor(q.y / ch);
        float bx = q.x / bl + 0.5 * mod(row, 2.0) + (uDetail2.z > 0.5 ? 0.35 * hash(vec2(row, 4.0)) : 0.0);
        vec2 bid = vec2(floor(bx), row);
        vec3 stuff = uDetailCol * (0.88 + 0.26 * hash(bid + 2.0)) * mix(vec3(1.0), vec3(1.04, 0.94, 0.86), hash(bid + 7.0));
        float jY = abs(fract(q.y / ch + 0.5) - 0.5) * ch / mpp;
        float jX = abs(fract(bx + 0.5) - 0.5) * bl / mpp;
        float jSee = smoothstep(2.6, 5.0, ch / mpp);
        float joint = (1.0 - smoothstep(0.3, 1.0, min(jY, jX))) * jSee;
        stuff = mix(stuff, stuff * vec3(0.45, 0.35, 0.28), (uDetail2.z > 1.5 ? 0.5 : 0.75) * joint);
        // the plaster's broken edge stands proud: a crisp shade along the top of the hole
        stuff *= 1.0 - 0.3 * step(0.8, r) * step(0.1, d2.y);
        col = mix(col, stuff, inside * see);
        float edge = 1.0 - smoothstep(0.45, 1.2, abs(r - 1.0) / fr);
        col = mix(col, pen, see * 0.8 * edge);
      }
    }
  }

  // ---- putlog holes, beam ends: small dark sockets in a row under a floor line ------------------------------------
  if (uDetail2.w > 0.0 && k > 0.5) {
    float row = hash(vec2(floor(q.x / 9.0), k) + 21.0);
    if (row < uDetail2.w) {
      float sp = 1.35;
      float ix = floor(q.x / sp);
      vec2 c = vec2((ix + 0.5) * sp, yk - 0.32);
      vec2 dd = abs(q - c);
      float s0 = 0.09;
      float hole = (1.0 - smoothstep(s0 - mpp, s0, dd.x)) * (1.0 - smoothstep(s0 - mpp, s0, dd.y));
      float drip = (1.0 - smoothstep(0.02, 0.05, dd.x)) * step(q.y, c.y) * (1.0 - smoothstep(0.0, 0.45, c.y - q.y));
      float see = near * smoothstep(2.0, 4.0, s0 * 2.0 / mpp) * step(0.3, hash(vec2(ix, k + 3.0)));
      col = mix(col, col * vec3(0.84, 0.79, 0.72), see * 0.5 * drip * (1.0 - hole));
      col = mix(col, col * vec3(0.3, 0.22, 0.16), see * 0.85 * hole);
    }
  }
  return col;
}
// a roof tile slid out of line now and then (t: tiles across, courses up; fw: tiles to a pixel): the gap it left at its top in
// deep shade and a pen line along it, the tile itself a little paler where it lifts. Mid distance only (near, the relief draws)
vec3 roofSlips(vec3 col, vec2 t, vec2 fw) {
  if (uDetail.x < 0.5) return col;
  vec2 cell = floor(vec2(t.x + 0.5, t.y));
  float h = hash(cell + 91.7);
  if (h > 0.03 + 0.02 * vnoise(cell * 0.11)) return col;
  float see = smoothstep(4.0, 9.0, 1.0 / max(fw.x, fw.y));
  float fx = fract(t.x + 0.5) - 0.5, fy = fract(t.y);
  float sl = 0.18 + 0.22 * hash(cell + 3.3);
  float body = step(abs(fx), 0.44);
  float gap = step(1.0 - sl, fy) * body;
  col = mix(col, col * vec3(0.5, 0.38, 0.32), see * 0.75 * gap);
  col = mix(col, col * 1.07, see * (1.0 - gap) * body);
  float edge = 1.0 - smoothstep(0.4, 1.2, abs(fy - (1.0 - sl)) / fw.y);
  return mix(col, vec3(0.075, 0.042, 0.028), see * 0.7 * edge * body);
}
`;
