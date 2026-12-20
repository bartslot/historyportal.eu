import * as THREE from 'three';
import { PLASTER, PLASTER_RARE, ROOF, OPENING, WINDOW } from './palette.js';

// One generated house: walls from the lot polygon (none on party walls), a tile roof over the lot's
// bounding rectangle, shop mouths and windows painted as darker quads a hair in front of the street
// wall (no cuts), and the few ink edges that matter. Pure: same lot + seed, same house. No scene
// graph; returns plain typed arrays that street-scene.js merges.
//
// Frame: local metres, x east, y up, z south (see modelMatrix in map/maplibre-compat.js).

export const FLOOR_H = 3.2;
export const OVERHANG = 0.4;
export const PITCH = 0.45;       // roof rise per metre of half-width, as city-fabric.js
export const SKIRT = 1.5;        // walls reach this far below the ground point, so a slope never shows a gap
const OPENING_LIFT = 0.05;       // painted quads stand this far in front of the wall

/** A small seeded random in [0,1), so the same city is always built the same way (as city-fabric.js). */
export const seeded = (seed) => {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
};

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * @param {{polygon:number[][], floors:number, roof:'gable'|'hip'|'lean', shops?:boolean, seed?:number,
 *          front?:number[], shared?:number[]}} lot polygon and front in local metres [x, z]
 * @param {number} groundY y of the ground at the door, metres
 * @param {number[]|undefined} wallShade 0..1 per polygon edge: how far into painted shadow that wall lies
 * @param {() => number} [rand]
 * @returns {{positions:Float32Array, normals:Float32Array, colors:Float32Array, heights:Float32Array,
 *            shades:Float32Array, edges:Array<[number,number,number,number,number,number,string]>, triangles:number}}
 */
export function buildHouse(lot, groundY, wallShade, rand = seeded(lot.seed ?? 1)) {
  let poly = lot.polygon.map((p) => [p[0], p[1]]);
  if (poly.length > 1 && poly[0][0] === poly[poly.length - 1][0] && poly[0][1] === poly[poly.length - 1][1]) poly.pop();
  const n = poly.length;
  const shared = new Set(lot.shared ?? []);
  const floors = Math.max(1, lot.floors | 0 || 2);
  const y0 = groundY - SKIRT;
  const eaveY = groundY + floors * FLOOR_H;

  const plaster = new THREE.Color(rand() < 0.125 ? PLASTER_RARE[Math.floor(rand() * PLASTER_RARE.length)] : PLASTER[Math.floor(rand() * PLASTER.length)]);
  const roofBase = new THREE.Color(ROOF[Math.floor(rand() * ROOF.length)]);
  const roofAlt = roofBase.clone().multiplyScalar(0.94 + rand() * 0.1);
  const opening = new THREE.Color(OPENING);
  const window_ = new THREE.Color(WINDOW);

  const pos = [], nor = [], col = [], hgt = [], shd = [];
  const edges = [];
  let tris = 0;

  // One triangle, wound so its normal agrees with `hint`; flat normal stored per vertex.
  const tri = (a, b, c, hint, colour, shade = 0) => {
    let nrm = cross(sub(b, a), sub(c, a));
    if (dot(nrm, hint) < 0) { [b, c] = [c, b]; nrm = [-nrm[0], -nrm[1], -nrm[2]]; }
    const len = Math.hypot(...nrm);
    if (len < 1e-9) return;
    nrm = nrm.map((v) => v / len);
    for (const p of [a, b, c]) {
      pos.push(p[0], p[1], p[2]);
      nor.push(nrm[0], nrm[1], nrm[2]);
      col.push(colour.r, colour.g, colour.b);
      hgt.push(Math.max(0, p[1] - groundY));
      shd.push(shade);
    }
    tris++;
  };
  const quad = (a, b, c, d, hint, colour, shade) => { tri(a, b, c, hint, colour, shade); tri(a, c, d, hint, colour, shade); };

  // Centroid and the street edge: the exposed edge nearest the door.
  const cx = poly.reduce((s, p) => s + p[0], 0) / n;
  const cz = poly.reduce((s, p) => s + p[1], 0) / n;
  const front = lot.front ?? [cx, cz];
  const distToEdge = (i) => {
    const a = poly[i], b = poly[(i + 1) % n];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((front[0] - a[0]) * dx + (front[1] - a[1]) * dz) / l2));
    return Math.hypot(front[0] - (a[0] + t * dx), front[1] - (a[1] + t * dz));
  };
  let street = -1;
  for (let i = 0; i < n; i++) if (!shared.has(i) && (street < 0 || distToEdge(i) < distToEdge(street))) street = i;
  if (street < 0) street = 0;

  const outwardOf = (i) => {
    const a = poly[i], b = poly[(i + 1) % n];
    let nx = b[1] - a[1], nz = -(b[0] - a[0]);
    const l = Math.hypot(nx, nz) || 1;
    nx /= l; nz /= l;
    if ((cx - (a[0] + b[0]) / 2) * nx + (cz - (a[1] + b[1]) / 2) * nz > 0) { nx = -nx; nz = -nz; }
    return [nx, 0, nz];
  };

  // Walls, and the painted street wall.
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // Party walls are built too: a neighbour may be lower, or a yard. They carry no ink (below).
    if (len < 0.05) continue;
    const out = outwardOf(i);
    const sh = wallShade?.[i] ?? 0;
    quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], eaveY, b[1]], [a[0], eaveY, a[1]], out, plaster, sh);

    if (i === street && len > 2.2) {
      const dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len;
      const lift = [out[0] * OPENING_LIFT, 0, out[2] * OPENING_LIFT];
      const at = (s, y) => [a[0] + dx * s + lift[0], y, a[1] + dz * s + lift[2]];
      const paint = (s0, s1, yb, yt, colour) => quad(at(s0, yb), at(s1, yb), at(s1, yt), at(s0, yt), out, colour, sh);
      const bays = Math.max(1, Math.min(3, Math.floor((len - 1) / 3)));
      const bayW = len / bays;
      let windows = 0;
      for (let k = 0; k < bays; k++) {
        const mid = bayW * (k + 0.5);
        if (lot.shops) {
          const w = Math.min(2.4, bayW * 0.6) * (0.85 + rand() * 0.3);
          paint(mid - w / 2, mid + w / 2, groundY, groundY + 2.5, opening);
        } else if (k === Math.floor(bays / 2)) {
          paint(mid - 0.6, mid + 0.6, groundY, groundY + 2.2, opening);   // a door
        }
        for (let f = 1; f < floors && windows < 9; f++, windows++) {
          if (rand() < 0.15) continue;
          paint(mid - 0.45, mid + 0.45, groundY + f * FLOOR_H + 0.8, groundY + f * FLOOR_H + 2.2, window_);
        }
      }
    }
  }

  // Roof frame: the lot's tightest bounding rectangle (best of the polygon's own edge directions),
  // long axis u carries the ridge, v runs across it with the street on the negative side.
  let best = null;
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.05) continue;
    const eu = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const ev = [-eu[1], eu[0]];
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const p of poly) {
      const u = p[0] * eu[0] + p[1] * eu[1], v = p[0] * ev[0] + p[1] * ev[1];
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const area = (u1 - u0) * (v1 - v0);
    if (!best || area < best.area) best = { area, eu, ev, u0, u1, v0, v1 };
  }
  if (!best) return finish();
  let { eu, ev } = best;
  let hu = (best.u1 - best.u0) / 2, hv = (best.v1 - best.v0) / 2;
  let cu = (best.u0 + best.u1) / 2, cv = (best.v0 + best.v1) / 2;
  if (hv > hu) {   // make u the long axis
    [eu, ev] = [[ev[0], ev[1]], [-eu[0], -eu[1]]];
    [hu, hv] = [hv, hu];
    const u0 = best.v0, u1 = best.v1, v0 = -best.u1, v1 = -best.u0;
    cu = (u0 + u1) / 2; cv = (v0 + v1) / 2;
  }
  // street on the negative v side
  if (front[0] * ev[0] + front[1] * ev[1] > cv) { ev = [-ev[0], -ev[1]]; cv = -cv; }
  const pt = (u, v, y) => [(cu + u) * eu[0] + (cv + v) * ev[0], y, (cu + u) * eu[1] + (cv + v) * ev[1]];
  const centreU = [eu[0], 0, eu[1]], centreV = [ev[0], 0, ev[1]];

  // Is a rectangle side flush against a party wall? Then no overhang there.
  const sideShared = (axis, sign) => {
    const e = axis === 'u' ? eu : ev;
    const off = (axis === 'u' ? cu : cv) + sign * (axis === 'u' ? hu : hv);
    for (const i of shared) {
      const a = poly[i], b = poly[(i + 1) % n];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const along = Math.abs(((b[0] - a[0]) * (axis === 'u' ? ev[0] : eu[0]) + (b[1] - a[1]) * (axis === 'u' ? ev[1] : eu[1])) / l);
      const mid = ((a[0] + b[0]) / 2) * e[0] + ((a[1] + b[1]) / 2) * e[1];
      if (along > 0.8 && Math.abs(mid - off) < 1.2) return true;
    }
    return false;
  };
  const oUm = sideShared('u', -1) ? 0 : OVERHANG, oUp = sideShared('u', 1) ? 0 : OVERHANG;
  const oVm = sideShared('v', -1) ? 0 : OVERHANG, oVp = sideShared('v', 1) ? 0 : OVERHANG;
  const U0 = -hu - oUm, U1 = hu + oUp, V0 = -hv - oVm, V1 = hv + oVp;

  const roofType = lot.roof === 'hip' || lot.roof === 'lean' ? lot.roof : 'gable';
  const up = [0, 1, 0];
  const tileA = roofBase, tileB = roofAlt;
  const k = PITCH * 0.5;
  const ridgeY = eaveY + hv * PITCH;

  if (roofType === 'gable') {
    const yAt = (v) => eaveY + PITCH * (hv - Math.abs(v));
    const A = pt(U0, V0, yAt(V0)), B = pt(U1, V0, yAt(V0)), R1 = pt(U1, 0, ridgeY), R0 = pt(U0, 0, ridgeY);
    const C = pt(U1, V1, yAt(V1)), D = pt(U0, V1, yAt(V1));
    quad(A, B, R1, R0, up, tileA, 0);
    quad(R0, R1, C, D, up, tileB, 0);
    for (const s of [-1, 1]) {
      tri(pt(s * hu, -hv, eaveY), pt(s * hu, hv, eaveY), pt(s * hu, 0, ridgeY), [s * centreU[0], 0, s * centreU[2]], plaster, 0);
    }
    edges.push([...pt(U0, 0, ridgeY), ...pt(U1, 0, ridgeY), 'ridge']);
  } else if (roofType === 'hip') {
    const yAt = (u, v) => eaveY + PITCH * Math.min(hu - Math.abs(u), hv - Math.abs(v));
    const A = pt(U0, V0, yAt(U0, V0)), B = pt(U1, V0, yAt(U1, V0)), C = pt(U1, V1, yAt(U1, V1)), D = pt(U0, V1, yAt(U0, V1));
    const half = hu - hv;
    if (half < 0.3) {
      const apex = pt(0, 0, ridgeY);
      tri(A, B, apex, up, tileA, 0); tri(B, C, apex, up, tileB, 0);
      tri(C, D, apex, up, tileA, 0); tri(D, A, apex, up, tileB, 0);
    } else {
      const R0 = pt(-half, 0, ridgeY), R1 = pt(half, 0, ridgeY);
      quad(A, B, R1, R0, up, tileA, 0);
      quad(C, D, R0, R1, up, tileB, 0);
      tri(D, A, R0, up, tileA, 0);
      tri(B, C, R1, up, tileB, 0);
      edges.push([...R0, ...R1, 'ridge']);
    }
  } else {
    // lean-to: low at the street, high at the back
    const yAt = (v) => eaveY + k * (v + hv);
    const A = pt(U0, V0, yAt(V0)), B = pt(U1, V0, yAt(V0)), C = pt(U1, V1, yAt(V1)), D = pt(U0, V1, yAt(V1));
    quad(A, B, C, D, up, tileA, 0);
    const high = eaveY + k * 2 * hv;
    for (const s of [-1, 1]) {
      if (s < 0 ? oUm === 0 : oUp === 0) continue;
      tri(pt(s * hu, -hv, eaveY), pt(s * hu, hv, eaveY), pt(s * hu, hv, high), [s * centreU[0], 0, s * centreU[2]], plaster, 0);
    }
    if (oVp > 0) quad(pt(-hu, hv, eaveY), pt(hu, hv, eaveY), pt(hu, hv, high), pt(-hu, hv, high), centreV, plaster, 0);
    edges.push([...pt(-hu, hv, high), ...pt(hu, hv, high), 'ridge']);
  }

  // Ink: eave along the street wall (strong), other exposed tops (light), block corners (where two
  // exposed walls meet). Party walls get none.
  for (let i = 0; i < n; i++) {
    if (shared.has(i)) continue;
    const a = poly[i], b = poly[(i + 1) % n];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.05) continue;
    edges.push([a[0], eaveY, a[1], b[0], eaveY, b[1], i === street ? 'eave' : 'side']);
    if (!shared.has((i + n - 1) % n)) edges.push([a[0], groundY, a[1], a[0], eaveY, a[1], 'corner']);
  }
  return finish();

  function finish() {
    return {
      positions: new Float32Array(pos),
      normals: new Float32Array(nor),
      colors: new Float32Array(col),
      heights: new Float32Array(hgt),
      shades: new Float32Array(shd),
      edges,
      triangles: tris,
    };
  }
}
