import * as THREE from 'three';
import { STYLES } from './styles.js';

// Look army round 1, "detail": the small hand-made marks the History Lines references draw on a wall, which a SketchUp
// wall lacks. All painted by the wash (wash-material.js calls detailMarks() on every plaster wall), none of it geometry:
//   - cracks: a short kinked pen line of a few strokes, now and then with a branch, starting at a floor line (a sill, a
//     string course), as the references draw them from a window's corner;
//   - bare patches: the plaster fallen off in a ragged patch, the wall's stuff under it (brick, stone or mud brick, by town)
//     drawn in a few courses, a pen line round the broken edge and a shade under its top lip;
//   - rain streaks: darker runs of wash hanging under every floor line and under the wall's top;
//   - quoins: a few dressed stones up the corner of a wall, outlined (ruv on a wall: metres from its two ends);
//   - putlog holes / beam ends: a row of small dark sockets under a floor line, here and there.
// Every mark fades out by its size on screen and by distance (gone by ~170 m), so the far town stays a calm wash.
// Per town in DETAIL (by style), Rome in DETAIL.rome. Off: LOOK_DETAIL.on = 0 (or uniforms.uDetail.value.x = 0).

export const LOOK_DETAIL = { on: 1 };

// crack, patch, streak: 0..1 share of cells / strength; quoin, putlog: share of walls; kind: 0 brick, 1 stone, 2 mud brick;
// bare: the colour of the stuff under the plaster
const D = (crack, patch, streak, quoin, putlog, kind, bare) => ({ crack, patch, streak, quoin, putlog, kind, bare });
export const DETAIL = {
  rome: D(0.3, 0.22, 0.95, 0.22, 0.16, 0, '#d9946c'),
  venice: D(0.2, 0.34, 0.85, 0.08, 0, 0, '#d98a66'),
  constantinople: D(0.22, 0.18, 0.7, 0.3, 0.1, 0, '#dc9a78'),
  cordoba: D(0.16, 0.12, 0.5, 0.12, 0.05, 1, '#e6cfa8'),
  paris: D(0.12, 0.08, 0.65, 0.35, 0, 1, '#d6c4a2'),
  alexandria: D(0.16, 0.12, 0.45, 0.4, 0.1, 1, '#ecd6aa'),
  cairo: D(0.22, 0.16, 0.5, 0.35, 0.22, 1, '#e3be86'),
  carthage: D(0.22, 0.1, 0.45, 0.1, 0.15, 1, '#e6c08a'),
  baghdad: D(0.2, 0.16, 0.4, 0, 0.3, 0, '#deb284'),
  babylon: D(0.3, 0.22, 0.35, 0, 0.35, 2, '#dcb682'),
  isfahan: D(0.16, 0.14, 0.4, 0, 0.1, 0, '#d9a874'),
  florence: D(0.18, 0.12, 0.6, 0.55, 0.1, 1, '#d4ab78'),
  hormuz: D(0.16, 0.1, 0.45, 0.1, 0.3, 1, '#e8c39c'),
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
  };
}

/** GLSL, after hash() and vnoise() in the wash's fragment shader. */
export const DETAIL_GLSL = /* glsl */`
uniform vec4 uDetail;     // on, crack share, patch share, streak strength
uniform vec4 uDetail2;    // floor height (m), quoin share, kind (0 brick, 1 stone, 2 mud brick), putlog share
uniform vec3 uDetailCol;  // the stuff under the plaster
float dSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
// q: (metres along the wall, metres over its foot); wr: metres from the wall's two ends (0, 0: not known); dist: metres from
// the eye; sh: how far in shade; pl: 1 on plaster
vec3 detailMarks(vec3 col, vec2 q, vec2 wr, float dist, float sh, float pl) {
  if (uDetail.x < 0.5 || dist > 190.0) return col;
  float mpp = max(length(fwidth(q)) * 0.7071, 1e-5);   // metres to a pixel
  float F = uDetail2.x;
  vec3 pen = vec3(0.16, 0.10, 0.07);
  float near = 1.0 - smoothstep(95.0, 175.0, dist);
  float k = floor(q.y / F + 0.5);                      // the nearest floor line
  float yk = k * F;

  // ---- rain streaks: under every floor line (sills, string courses, the eave), runs of a darker wash -------------
  {
    float L = ceil(q.y / F - 0.02) * F;                // the line above
    float cw = 0.42;
    float cx = floor(q.x / cw);
    float h1 = hash(vec2(cx, L * 1.3 + 7.0));
    if (h1 < 0.45 * uDetail.w && L > 0.5) {
      float len = 0.7 + 1.9 * hash(vec2(cx, L + 3.3));
      float x0 = (cx + 0.25 + 0.5 * hash(vec2(cx, L + 9.1))) * cw;
      float wd = 0.09 + 0.2 * hash(vec2(cx, L + 5.7));
      float top = L - 0.05 - 0.3 * hash(vec2(cx, L + 1.7));
      float t = (top - q.y) / len;
      float wob = 0.04 * (vnoise(vec2(q.y * 2.3, cx)) - 0.5);
      float across = 1.0 - smoothstep(wd * 0.5, wd, abs(q.x - x0 - wob) * (1.0 + 0.6 * t));
      float run = across * smoothstep(-0.12, 0.1, t) * (1.0 - smoothstep(0.15, 1.0, t)) * step(t, 1.0);
      float see = near * smoothstep(0.7, 2.0, wd / mpp);
      col = mix(col, col * vec3(0.82, 0.76, 0.66), see * 0.7 * run * pl);
    }
  }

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

  // ---- bare patches: plaster fallen off, the brick or stone under it --------------------------------------------
  if (pl > 0.5 && uDetail.z > 0.0) {
    float cw = 4.2;
    float cx = floor(q.x / cw);
    vec2 id = vec2(cx, k);
    float hp = hash(id + 61.3);
    bool foot = k < 0.5;
    if (hp < uDetail.z * (foot ? 0.6 : 1.0)) {
      float rx = 0.45 + 0.65 * hash(id + 3.7), ry = 0.28 + 0.3 * hash(id + 5.9);
      vec2 c = vec2((cx + 0.5) * cw + (cw - 2.0 * rx - 0.6) * (hash(id + 8.3) - 0.5), foot ? 0.15 + ry * 0.6 : yk + 0.25 * (hash(id + 1.1) - 0.5));
      vec2 d2 = (q - c) / vec2(rx, ry);
      float ang = atan(d2.y, d2.x);
      float rag = 0.22 * (vnoise(vec2(ang * 1.6 + hp * 40.0, 1.0)) - 0.5) + 0.12 * (vnoise(q * 6.0 + hp * 9.0) - 0.5);
      float r = length(d2) + rag;
      float see = near * smoothstep(3.0, 8.0, rx / mpp);
      if (r < 1.12 && see > 0.0) {
        float inside = 1.0 - smoothstep(1.0 - 1.5 * mpp / ry, 1.0, r);
        // the stuff: courses of brick (or stone, or mud brick), each its own firing, the joints in a fine pen
        float ch = uDetail2.z < 0.5 ? 0.11 : uDetail2.z < 1.5 ? 0.3 : 0.15;
        float bl = uDetail2.z < 0.5 ? 0.3 : uDetail2.z < 1.5 ? 0.62 : 0.42;
        float row = floor(q.y / ch);
        float bx = q.x / bl + 0.5 * mod(row, 2.0) + (uDetail2.z > 0.5 ? 0.35 * hash(vec2(row, 4.0)) : 0.0);
        vec2 bid = vec2(floor(bx), row);
        vec3 stuff = uDetailCol * (0.9 + 0.2 * hash(bid + 2.0)) * mix(vec3(1.0), vec3(1.04, 0.96, 0.9), hash(bid + 7.0));
        stuff = mix(stuff, col, 0.18);
        float jY = abs(fract(q.y / ch + 0.5) - 0.5) * ch / mpp;
        float jX = abs(fract(bx + 0.5) - 0.5) * bl / mpp;
        float jSee = smoothstep(2.6, 5.0, ch / mpp);
        float joint = (1.0 - smoothstep(0.3, 1.0, min(jY, jX))) * jSee;
        stuff = mix(stuff, stuff * vec3(0.55, 0.45, 0.38), (uDetail2.z > 1.5 ? 0.45 : 0.7) * joint);
        stuff = mix(stuff, stuff * 0.86, (1.0 - jSee) * 0.4);   // too small for joints: a deeper tone of the same
        // a shade under the broken lip at the top of the hole, as the plaster stands proud of it
        float lip = smoothstep(0.55, 0.98, r) * smoothstep(0.1, 0.6, d2.y);
        stuff *= 1.0 - 0.22 * lip;
        col = mix(col, stuff, inside * see * 0.92);
        // the pen round the broken edge, here and there let go
        float edge = 1.0 - smoothstep(0.4 * mpp / ry, 1.3 * mpp / ry, abs(r - 1.0));
        float broken = step(0.25, vnoise(vec2(ang * 3.0 + hp * 17.0, 2.0)));
        col = mix(col, pen, see * 0.7 * edge * broken);
      }
    }
  }

  // ---- cracks: from a floor line, a few kinked strokes of the pen, sometimes with a branch ------------------------
  if (uDetail.y > 0.0) {
    float cw = 2.6;
    float cx = floor(q.x / cw);
    for (int side = 0; side < 2; side++) {
      float kk = side == 0 ? k : k + (q.y > yk ? 1.0 : -1.0);
      vec2 id = vec2(cx, kk) + 13.0;
      if (hash(id + 0.7) >= uDetail.y || kk < 0.5) continue;
      float down = hash(id + 4.4) < 0.7 ? -1.0 : 1.0;     // most run down from the line, some up
      vec2 p0 = vec2((cx + 0.15 + 0.7 * hash(id + 2.2)) * cw, kk * F - 0.1 * down);
      float ang = (hash(id + 9.9) - 0.5) * 1.1;
      float dmin = 1e3, along = 0.0, at = 0.0;
      vec2 pb = p0;
      for (int s = 0; s < 6; s++) {
        float fs = float(s);
        float a = ang + 1.5 * (hash(id + fs * 3.1 + 1.0) - 0.5);
        float l = 0.14 + 0.26 * hash(id + fs * 5.3 + 2.0);
        vec2 p1 = p0 + vec2(sin(a), down * cos(a)) * l;
        float dd = dSeg(q, p0, p1);
        if (dd < dmin) { dmin = dd; at = along; }
        along += l;
        if (s == 2) pb = p1;
        p0 = p1;
      }
      // a branch from the second kink
      if (hash(id + 6.6) < 0.55) {
        float a = ang + (hash(id + 7.7) < 0.5 ? 0.9 : -0.9);
        vec2 p1 = pb + vec2(sin(a), down * cos(a)) * (0.15 + 0.2 * hash(id + 8.8));
        vec2 p2 = p1 + vec2(sin(a * 1.3), down * cos(a * 1.3)) * 0.14;
        float dd = min(dSeg(q, pb, p1), dSeg(q, p1, p2));
        if (dd < dmin) { dmin = dd; at = along; }
      }
      float taper = 1.0 - 0.5 * clamp(at / max(along, 0.1), 0.0, 1.0);
      float line = 1.0 - smoothstep(0.45 * taper, 1.2 * taper, dmin / mpp);
      float see = near * smoothstep(2.5, 7.0, 0.3 / mpp);
      col = mix(col, pen, see * 0.85 * line);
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
