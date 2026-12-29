import * as THREE from 'three';
import { geometryData, geometryFrom } from './town-data.js';
import { MAT, createWashMaterial, createCityUniforms } from './wash-material.js';
import { createSolid, wallFrame, openingShape, dim, UP } from './solid.js';
import { buildMonument } from './monuments.js';
import { createInkMesh } from './ink-lines.js';
import { Switch, nowUniform } from './lod-fade.js';
import { mapLocal } from './no-overlap.js';

// The great buildings south-west of the Colosseum in Rome, about AD 210: the Circus Maximus as Trajan rebuilt it (built here, from
// plan.json `circus`) and the palaces of the Palatine, the Septizodium and the shops by the Circus (plan.json `palaces`: lists of
// parts, monuments.js). What each figure comes from and how sure it is: docs/city-plans.md; scripts/city/rome_circus.py holds them.
//
// None of it is built with the town: a chunk is built once the eye comes near it, a few milliseconds a frame, first in its far
// version and, closer still, in its near one, and drawn only then, so the town's own views pay nothing for it.
//
// The Circus's frame: a metres along its axis (from the starting gates to the curve), b metres to the right (the Aventine), 0, 0
// the middle of the curve's half circle. The arena is one plane, sloping along the axis as the valley does; heights count from it.

/** Shown within this many metres of a building, and SHOW_UP times further for each metre the eye stands over SHOW_FROM (from the air the whole city shows). */
export const SHOW_M = 420;
export const SHOW_UP = 9;
export const SHOW_FROM = 45;
/** The near version within this many metres (the straight line to the building's edge, height and all). */
export const NEAR_M = 110;
/** Past that, to this far, the palaces stand on the skyline as one plain mesh. */
const SKYLINE_M = 1500;
/** Built this far ahead of showing. */
const AHEAD_M = 120;
/** At most this many milliseconds of building in a frame. */
const SLICE_MS = 6;
/** What shows keeps showing this much past its distance, or it would come and go at the very edge. */
const KEEP = 1.07;

const SAND = '#e4c388', SEAT = '#f7efdf', RISER = '#dccdb2', MARBLE = '#fbf6ec', STONE = '#f3e5cb', PLASTER = '#f6e6ca', DARK = '#8a6f58';
const TILE = '#efac7e', GOLD = '#e3b34e', BRONZE = '#a98a52', WATER = '#a9cbd0', PEPERINO = '#d9cdb8';

// the seating's section: metres out from the arena's wall (for a stand DEPTH deep) and up. A step is a row of seats.
export const DEPTH = 32.5;
export const TIERS = [
  { d0: 1.6, d1: 11.0, y0: 2.3, y1: 8.0, rows: 12 },     // ima cavea
  { d0: 12.4, d1: 21.0, y0: 9.8, y1: 15.4, rows: 11 },   // media
  { d0: 22.4, d1: 27.9, y0: 17.2, y1: 21.6, rows: 8 },   // summa
];
const PORTICO = { d0: 28.2, y0: 22.4, col: 4.3 };        // the colonnade along the top, under a tiled roof
const STOREYS = [9.6, 18.4];                             // the facade's cornices (the third at the top)
const GAP = 9.5;                                         // half the opening in the curve the arch stands in
const BAY = 4.95;                                        // Lanciani's piers

const lerp = (a, b, t) => a + (b - a) * t;

/** Half the arena's width at a. */
export function arenaHalf(c, a) {
  const k = c.arena;
  if (a <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (a <= k[i][0]) return lerp(k[i - 1][1], k[i][1], (a - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
  return k[k.length - 1][1];
}

/** The frame of the Circus in the scene's metres: at(a, b) -> [x, z]. */
export function circusFrame(c, origin) {
  const o = mapLocal(origin).to(c.origin), t = (c.bearing * Math.PI) / 180, s = Math.sin(t), k = Math.cos(t);
  return { o, at: (a, b) => [o[0] + s * a + k * b, o[1] - k * a + s * b] };
}

/**
 * The stands as stations round the arena, from the gates' Palatine end round the curve to their Aventine end, in two runs with the
 * arch's opening between them: at(f) is the point at a fraction f of the stand's depth, [a, b].
 */
export function stations(c, step = 15) {
  const runs = [];
  for (const side of [-1, 1]) {
    const run = [], L = -c.a0, n = Math.round(L / step);
    for (let i = 0; i <= n; i++) { const a = c.a0 + (L * i) / n, w = arenaHalf(c, a); run.push({ a, at: (f) => [a, side * lerp(w, c.half, f)], len: L / n }); }
    const w = arenaHalf(c, 0), to = Math.acos((GAP + 2.5) / w), m = Math.max(4, Math.round((to * 60) / step));
    for (let i = 1; i <= m; i++) { const t = (to * i) / m; run.push({ a: Math.sin(t) * 60, at: (f) => { const r = lerp(w, c.half, f); return [r * Math.sin(t), side * r * Math.cos(t)]; } }); }
    run.push({ a: 60, at: (f) => { const r = lerp(w, c.half, f); return [Math.sqrt(r * r - GAP * GAP), side * GAP]; }, last: true });
    runs.push({ side, run });
  }
  return runs;
}

/** The arena's plane over the ground: its height at a, laid just clear of the highest ground in it. */
export function arenaPlane(c, frame, groundAt) {
  const pts = [];
  for (let a = c.a0 + 12; a <= 60; a += 12) { const w = arenaHalf(c, a) * (a > 0 ? Math.sqrt(Math.max(0, 1 - (a / 76) ** 2)) : 1) - 1; for (const f of [-1, -0.6, -0.2, 0.2, 0.6, 1]) pts.push([a, groundAt(...frame.at(a, f * w))]); }
  const n = pts.length, ma = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
  const k = pts.reduce((s, p) => s + (p[0] - ma) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - ma) ** 2, 0);
  const slope = Math.max(-0.008, Math.min(0.008, k));
  const lift = Math.max(...pts.map(([a, y]) => y - (my + slope * (a - ma))));
  return (a) => my + slope * (a - ma) + lift + 0.3;
}

/** The Circus, one record (as buildHouse gives) a piece of it. detail 0: the far version. */
export function* circusSteps(c, frame, groundAt, { detail = 1, lowAt = null } = {}) {
  const plane = arenaPlane(c, frame, groundAt), H = c.height;
  const V = (p, y) => { const q = frame.at(p[0], p[1]); return [q[0], y, q[1]]; };
  // a direction of the frame, in the scene
  const D = (da, db, y = 0) => { const p = frame.at(0, 0), q = frame.at(da, db); return [q[0] - p[0], y, q[1] - p[1]]; };
  const low = (p) => { const q = frame.at(p[0], p[1]), g = groundAt(...q), l = lowAt?.(...q); return Number.isFinite(l) ? Math.min(g, Math.max(l, g - 30)) : g; };

  // ---- the arena --------------------------------------------------------------------------------------------------
  {
    const S = createSolid(plane(c.a0));
    const cut = []; for (let a = c.a0 + 4; a < 0; a += 24) cut.push(a); cut.push(0);
    const w0 = arenaHalf(c, 0);
    const row = (a) => { const w = a > 0 ? Math.sqrt(Math.max(0, w0 * w0 - a * a)) : arenaHalf(c, a); return [V([a, -w], plane(a)), V([a, w], plane(a))]; };
    for (const f of [0.35, 0.62, 0.82, 0.94, 0.976]) cut.push(w0 * f);
    for (let i = 1; i < cut.length; i++) { const [p, q] = row(cut[i - 1]), [r, s] = row(cut[i]); S.quad(p, q, s, r, UP, SAND, 0, MAT.plaster); }
    // the way out through the arch, paved
    const g1 = Math.min(plane(76), low([c.half + 3, 0]) + 0.25);
    S.quad(V([42.4, -GAP], plane(42) + 0.02), V([42.4, GAP], plane(42) + 0.02), V([c.half + 1, GAP], g1), V([c.half + 1, -GAP], g1), UP, STONE, 0, MAT.ashlar);
    // the ruts of the chariots: long hair lines down both tracks and round the turns
    const s = c.spina, wob = (i, k) => Math.sin(i * 1.7 + k * 2.3) * 0.7;
    for (let k = 0; k < (detail ? 9 : 5); k++) {
      const off = 5 + k * (detail ? 3.1 : 5.5);
      const pts = [], a0 = s.a0 - 30 - ((k * 37) % 95);
      for (let a = a0; a <= s.a1; a += 26) pts.push([a, s.b - s.width / 2 - off - wob(a, k) * 0.8]);
      for (let i = 1; i < 9; i++) { const t = (Math.PI * i) / 9; pts.push([s.a1 + Math.sin(t) * (off + 3) * 0.9, s.b - Math.cos(t) * (s.width / 2 + off)]); }
      for (let a = s.a1; a >= s.a0 - 10 - ((k * 53) % 60); a -= 26) pts.push([a, s.b + s.width / 2 + off + wob(a, k + 3) * 0.8]);
      for (let i = 1; i < pts.length; i++) if ((i * 7 + k * 5) % 9 > 1) S.ink(V(pts[i - 1], plane(pts[i - 1][0]) + 0.05), V(pts[i], plane(pts[i][0]) + 0.05), 'hair');
    }
    yield S.finish({ type: 'monument' });
  }

  // ---- the stands -------------------------------------------------------------------------------------------------
  const F = (d) => d / DEPTH;
  for (const { side, run } of stations(c, detail ? 14.85 : 29.7)) {
    // (its heights count from under the lowest ground: the shader lays the courses of stone by them, and they stop at 0)
    const y00 = Math.min(plane(c.a0), plane(76)) - 6;
    let S = createSolid(y00);
    const flush = () => { const r = S.finish({ type: 'monument' }); S = createSolid(y00); return r; };
    const pt = (st, d, y) => V(st.at(F(d)), plane(st.a) + y);
    for (let i = 1; i < run.length; i++) {
      const A = run[i - 1], B = run[i];
      const mid = [0, 1].map((k) => (A.at(1)[k] + B.at(1)[k]) / 2 - (A.at(0)[k] + B.at(0)[k]) / 2), L = Math.hypot(...mid) || 1;
      const outw = D(mid[0] / L, mid[1] / L), inw = outw.map((v) => -v);
      const riser = (d, y0, y1, colour = RISER, mat = MAT.stone, shade = 0) => S.quad(pt(A, d, y0), pt(B, d, y0), pt(B, d, y1), pt(A, d, y1), inw, colour, shade, mat);
      const tread = (d0, d1, y, colour = SEAT) => S.quad(pt(A, d0, y), pt(B, d0, y), pt(B, d1, y), pt(A, d1, y), UP, colour, 0, MAT.stone);
      const line = (d, y, cls = 'hair') => S.ink(pt(A, d, y), pt(B, d, y), cls);
      // the wall round the arena, the walk behind it
      riser(0, -0.6, 2.3, MARBLE, MAT.ashlar);
      line(0, 2.3, 'side'); line(0, 0.05, 'fine');
      tread(0, TIERS[0].d0, 2.3, STONE);
      TIERS.forEach((T, k) => {
        if (detail) {
          const dd = (T.d1 - T.d0) / T.rows, dy = (T.y1 - T.y0) / T.rows;
          for (let r = 0; r < T.rows; r++) {
            riser(T.d0 + dd * r, T.y0 + dy * r, T.y0 + dy * (r + 1));
            tread(T.d0 + dd * r, T.d0 + dd * (r + 1), T.y0 + dy * (r + 1));
            line(T.d0 + dd * r, T.y0 + dy * (r + 1), r % 3 ? 'hair' : 'fine');
          }
        } else {
          // from afar a slope, its rows bundled into a few lines
          S.quad(pt(A, T.d0, T.y0), pt(B, T.d0, T.y0), pt(B, T.d1, T.y1), pt(A, T.d1, T.y1), [inw[0], 1.4, inw[2]], SEAT, 0, MAT.stone);
          const n = Math.round(T.rows / 2.6); for (let r = 1; r < n; r++) line(lerp(T.d0, T.d1, r / n), lerp(T.y0, T.y1, r / n) + 0.05, 'hair');
        }
        line(T.d0, T.y0, 'fine');
        // the walk over the tier and the wall behind it
        const next = TIERS[k + 1];
        if (next) {
          tread(T.d1, next.d0, T.y1, STONE); riser(next.d0, T.y1, next.y0, STONE, MAT.ashlar);
          line(T.d1, T.y1, 'fine'); line(next.d0, next.y0, 'side');
        }
        // a stair down every wedge, and the door it leads from in the wall behind (vomitorium)
        if (i % (detail ? 1 : 2) === 0 || detail) {
          const w = Math.min(0.5, 0.75 / Math.hypot(B.at(0)[0] - A.at(0)[0], B.at(0)[1] - A.at(0)[1]));
          const mixAt = (t, d, y) => { const p = A.at(F(d)), q = B.at(F(d)); return V([lerp(p[0], q[0], t), lerp(p[1], q[1], t)], plane(lerp(A.a, B.a, t)) + y); };
          const up = detail ? 0.5 : 0.08;
          if (!B.last) {
            S.quad(mixAt(0, T.d0, T.y0 + up), mixAt(w * 2, T.d0, T.y0 + up), mixAt(w * 2, T.d1, T.y1 + 0.06), mixAt(0, T.d1, T.y1 + 0.06), [inw[0], 1.4, inw[2]], STONE, 0, MAT.plaster);
            S.ink(mixAt(0, T.d0, T.y0 + up), mixAt(0, T.d1, T.y1 + 0.06), 'fine'); S.ink(mixAt(w * 2, T.d0, T.y0 + up), mixAt(w * 2, T.d1, T.y1 + 0.06), 'fine');
            if (next) { const y0 = T.y1 + 0.05, y1 = next.y0 - 0.15, d = next.d0 - 0.06, q = [mixAt(0.46, d, y0), mixAt(0.46 + w * 1.9, d, y0), mixAt(0.46 + w * 1.9, d, y1), mixAt(0.46, d, y1)]; S.quad(...q, inw, DARK, 1, MAT.opening); }
          }
        }
      });
      // the colonnade along the top: its wall, its columns, its roof of tiles
      const T3 = TIERS[2], Pt = PORTICO, eave = Pt.y0 + Pt.col, dTop = DEPTH + 0.25;
      riser(T3.d1, T3.y1, Pt.y0, STONE, MAT.ashlar); line(T3.d1, Pt.y0, 'side');
      tread(T3.d1, DEPTH - 0.6, Pt.y0, STONE); riser(DEPTH - 0.6, Pt.y0, H, dim(PLASTER, 0.86), MAT.plaster, 0.35);
      riser(Pt.d0, eave, eave + 0.7, MARBLE, MAT.ashlar); line(Pt.d0, eave, 'fine');
      { const e0 = pt(A, Pt.d0 - 0.5, eave + 0.65), e1 = pt(B, Pt.d0 - 0.5, eave + 0.65), u1 = pt(B, dTop, H + 0.9), u0 = pt(A, dTop, H + 0.9);
        const l = Math.hypot(e1[0] - e0[0], e1[2] - e0[2]), h = Math.hypot(dTop - Pt.d0 + 0.5, H + 0.25 - eave);
        S.quad(e0, e1, u1, u0, UP, TILE, 0, MAT.roof, [[0, 0], [l, 0], [l, h], [0, h]]);
        S.ink(e0, e1, 'eave'); S.ink(u0, u1, 'ridge'); }
      { const p = A.at(F(Pt.d0)), q = B.at(F(Pt.d0)), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / (detail ? 2.5 : 5)));
        for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, a = lerp(p[0], q[0], t), b = lerp(p[1], q[1], t), r = 0.24, y0 = plane(a) + Pt.y0, u = [(q[0] - p[0]) / l * r, (q[1] - p[1]) / l * r];
          const x0 = V([a - u[0], b - u[1]], y0), x1 = V([a + u[0], b + u[1]], y0), y1 = Pt.col, up = (v) => [v[0], v[1] + y1, v[2]];
          S.quad(x0, x1, up(x1), up(x0), inw, MARBLE, 0, MAT.stone); S.ink(x0, up(x0), 'fine'); if (detail) S.ink(x1, up(x1), 'hair'); } }
      // ---- outside: an arcade on the street, over it two storeys of wall with windows (brick, thin pilasters of peperino)
      const p0 = A.at(1), p1 = B.at(1), f0 = frame.at(...p0), f1 = frame.at(...p1), W = wallFrame(f0, f1, frame.at(...A.at(0.5)));
      const ga = low(p0), gb = low(p1), foot = Math.min(ga, gb) - 2, ya = plane(A.a), yb = plane(B.a);
      const lvl = (h) => (s) => lerp(ya, yb, s / W.len) + h, wall = (h0, h1, colour, o = 0, mat = MAT.ashlar) => S.quad(W.at(0, h0 === null ? foot : ya + h0, o), W.at(W.len, h0 === null ? foot : yb + h0, o), W.at(W.len, yb + h1, o), W.at(0, ya + h1, o), W.out, colour, 0, mat);
      wall(null, STOREYS[0], STONE); wall(STOREYS[0], STOREYS[1], PLASTER, 0, MAT.plaster); wall(STOREYS[1], H + 0.9, PLASTER, 0, MAT.plaster);
      for (const h of [...STOREYS, H]) {
        wall(h - 0.7, h, MARBLE, 0.35, MAT.stone);
        S.quad(W.at(0, ya + h, 0), W.at(W.len, yb + h, 0), W.at(W.len, yb + h, 0.35), W.at(0, ya + h, 0.35), UP, MARBLE, 0, MAT.stone);
        S.ink(W.at(0, ya + h, 0.36), W.at(W.len, yb + h, 0.36), h === H ? 'landmark' : 'side'); S.ink(W.at(0, ya + h - 0.7, 0.36), W.at(W.len, yb + h - 0.7, 0.36), 'fine');
      }
      const n = Math.max(1, Math.round(W.len / BAY)), bay = W.len / n;
      for (let k = 0; k < n; k++) {
        const s = bay * (k + 0.5), g = Math.max(lerp(groundAt(...f0), groundAt(...f1), s / W.len), lvl(-1.5)(s)), top = lvl(STOREYS[0] - 1.9)(s);
        // (all alike, as the piers of one builder: solid.js paintOpening gives every window of a house its own size)
        const h0 = Math.max(3, top - g + 0.1), hole = (w, h, o, seg) => openingShape('round', w, h, seg).map(([u, v]) => W.at(s + u, g - 0.1 + v, o));
        if (detail) { S.fan([W.at(s, g - 0.1, 0.05), ...hole(3.7, h0 + 0.3, 0.05, 6)], W.out, MARBLE, W.sh); S.loop(hole(3.7, h0 + 0.3, 0.06, 6), 'hair', false); S.loop(hole(3.1, h0, 0.09, 6), 'fine', false); }
        S.fan([W.at(s, g - 0.1, 0.08), ...hole(3.1, h0, 0.08, detail ? 6 : 3)], W.out, DARK, 1, MAT.opening);
        for (const h of [STOREYS[0] + 3.2, STOREYS[1] + 3.6]) {
          const y = lvl(h)(s), q = [W.at(s - 0.7, y, 0.06), W.at(s + 0.7, y, 0.06), W.at(s + 0.7, y + 2.6, 0.06), W.at(s - 0.7, y + 2.6, 0.06)];
          S.quad(...q, W.out, DARK, W.sh, detail ? MAT.window : MAT.opening, [[0, 0], [1, 0], [1, 1], [0, 1]]); if (detail) S.loop(q, 'fine');
        }
        const x = bay * k;
        if (detail) {   // the engaged column between two arches, the pilasters over it
          const cw = 0.42, c0 = [[-cw, 0], [-cw * 0.6, 0.38], [cw * 0.6, 0.38], [cw, 0]].map(([u, o]) => [x + u, o]);
          for (let j = 0; j < 3; j++) { const [a0, o0] = c0[j], [a1, o1] = c0[j + 1], y1 = lvl(STOREYS[0] - 0.7)(x); S.quad(W.at(a0, g - 1.2, o0), W.at(a1, g - 1.2, o1), W.at(a1, y1, o1), W.at(a0, y1, o0), W.out.map((v, m) => v + (m === 1 ? 0 : W.dir[m] * (j - 1) * 0.9)), MARBLE, j === 2 ? 0.25 : 0, MAT.stone); }
          for (const u of [-cw, cw]) S.ink(W.at(x + u, g - 0.2, 0.02), W.at(x + u, lvl(STOREYS[0] - 0.7)(x), 0.02), 'fine');
          for (const [h0, h1] of [[STOREYS[0], STOREYS[1] - 0.7], [STOREYS[1], H - 0.7]]) { S.quad(W.at(x - 0.3, lvl(h0)(x), 0.14), W.at(x + 0.3, lvl(h0)(x), 0.14), W.at(x + 0.3, lvl(h1)(x), 0.14), W.at(x - 0.3, lvl(h1)(x), 0.14), W.out, PEPERINO, 0, MAT.stone); for (const u of [-0.3, 0.3]) S.ink(W.at(x + u, lvl(h0)(x), 0.15), W.at(x + u, lvl(h1)(x), 0.15), 'fine'); }
        } else S.ink(W.at(x, g, 0.1), W.at(x, lvl(H - 0.7)(x), 0.1), k % 2 ? 'hair' : 'fine');
      }
      if (i % 6 === 0) yield flush();
    }
    // the ends: at the gates and at the arch, the section as a wall
    for (const st of [run[0], run[run.length - 1]]) {
      const prof = [[0, 2.3], [TIERS[0].d0, 2.3], [TIERS[0].d1, 8], [TIERS[1].d0, 9.8], [TIERS[1].d1, 15.4], [TIERS[2].d0, 17.2], [TIERS[2].d1, 21.6], [PORTICO.d0, PORTICO.y0], [DEPTH, H]];
      const hint = st === run[0] ? D(-1, 0) : D(0, -side), g = Math.min(low(st.at(0)), low(st.at(1))) - 2;
      for (let j = 1; j < prof.length; j++) { const [d0, y0] = prof[j - 1], [d1, y1] = prof[j]; S.quad(V(st.at(F(d0)), g), V(st.at(F(d1)), g), pt(st, d1, y1), pt(st, d0, y0), hint, STONE, 0, MAT.ashlar); S.ink(pt(st, d0, y0), pt(st, d1, y1), 'side'); }
      { const q = [pt(st, PORTICO.d0, PORTICO.y0), pt(st, DEPTH, PORTICO.y0), pt(st, DEPTH, H + 0.9), pt(st, PORTICO.d0, PORTICO.y0 + PORTICO.col + 0.7)]; S.quad(...q, hint, PLASTER, 0, MAT.plaster); S.loop(q, 'side'); }
      S.ink(V(st.at(1), g), pt(st, DEPTH, H), 'corner'); S.ink(pt(st, 0, 0), pt(st, 0, 2.3), 'corner');
    }
    yield flush();
  }

  // ---- what stands in it, as monuments of parts -------------------------------------------------------------------
  const mon = (a, b, parts, turn = 0, more = {}) => {
    const y = plane(a);
    return buildMonument({ bearing: c.bearing + turn, parts, skirt: 1, ...more }, y, { origin: frame.at(a, b), detail });
  };
  for (const [a, b, parts, turn, more] of furniture(c, detail)) { const r = mon(a, b, parts, turn, more); if (!detail) r.edges = r.edges.filter((e) => Math.hypot(e[3] - e[0], e[4] - e[1], e[5] - e[2]) > 1.1); yield r; }
  // the starting gates, on a slant: each as far from where the chariots enter the right-hand track
  {
    const Q = [c.spina.a0, arenaHalf(c, c.spina.a0) * 0.55], R = Math.hypot(Q[0] - c.arena[0][0], Q[1]), n = c.gates + 1, hw = c.arena[0][1];
    const ang = (b) => Math.asin(Math.max(-1, Math.min(1, (b - Q[1]) / R)));
    const t0 = ang(-hw), t1 = ang(hw), P = (r, t) => [Q[0] - r * Math.cos(t), Q[1] + r * Math.sin(t)];
    const parts = [], roofs = [];
    for (let i = 0; i < n; i++) {
      const u0 = lerp(t0, t1, i / n), u1 = lerp(t0, t1, (i + 1) / n), mid = i === n >> 1, h = mid ? 12.5 : 8.6;
      const back = (t) => { const p = P(R, t); return [c.a0 + 1, p[1]]; };
      const ring = [P(R, u0), P(R, u1), back(u1), back(u0)];
      roofs.push([P(R - 0.8, u0), P(R - 0.8, u1), back(u1), back(u0), h]);
      const op = mid ? [{ w: 3.9, h: 6.4, step: 9, y: 0, n: 1 }] : [{ w: 3.5, h: 4.6, step: 9, y: 0, n: 1, c: '#7a6650' }, { w: 0.9, h: 1.3, step: 1.6, y: 6.1, n: 3, edge: 0.7 }];
      parts.push({ t: 'poly', pts: ring, y0: 0, y1: h, c: mid ? MARBLE : STONE, faces: [0, 2], win: op, noCorner: true });
      // a herm between two gates
      const p = P(R - 0.5, u0); if (detail) parts.push({ t: 'box', a: p[0], b: p[1], la: 0.7, lb: 0.7, y0: 0, y1: 5.4, c: MARBLE, marks: false });
    }
    for (const s of [-1, 1]) parts.push({ t: 'box', a: c.a0 + 8, b: s * (hw + 8.5), la: 18, lb: 19, y0: 0, y1: 31, c: STONE, roof: 'hip', rise: 4.5, rc: TILE, win: [{ w: 4, h: 7, step: 8, y: 0, c: DARK }, { w: 1.8, h: 3, step: 4.6, y: [12, 18.5, 25], c: DARK }] });
    yield buildMonument({ bearing: c.bearing, parts, skirt: 3 }, plane(c.a0), { origin: frame.o, detail, podium: Math.max(0, plane(c.a0) - low([c.a0 - 2, 0])) });
    // their roofs: tiles, falling to the arena
    const S = createSolid(plane(c.a0)), y = plane(c.a0);
    for (const [p, q, r, s, h] of roofs) {
      const E = [V(p, y + h), V(q, y + h), V(r, y + h + 3.4), V(s, y + h + 3.4)], l = Math.hypot(E[1][0] - E[0][0], E[1][2] - E[0][2]), d = Math.hypot(E[3][0] - E[0][0], 3.4, E[3][2] - E[0][2]);
      S.quad(...E, UP, TILE, 0, MAT.roof, [[0, 0], [l, 0], [l, d], [0, d]]);
      S.quad(V(s, y + h - 1), V(r, y + h - 1), E[2], E[3], D(-1, 0), STONE, 0, MAT.ashlar);
      for (const [u, v, f] of [[p, s, 0], [q, r, 1]]) S.tri(V(u, y + h), V(v, y + h), V(v, y + h + 3.4), D(0, f ? 1 : -1), STONE, 0, MAT.stone);
      S.ink(E[0], E[1], 'eave'); S.ink(E[2], E[3], 'ridge');
    }
    yield S.finish({ type: 'monument' });
  }
}

/** The barrier and what stands on it, the arch in the curve, the emperor's box and the Sun's temple: [a, b, parts, turn, more]. */
function furniture(c, detail) {
  const out = [], s = c.spina, W = s.width, top = 1.5;
  const L = s.a1 - s.a0, n = 8, seg = L / n;
  // four horses abreast and the car behind them, looking down the arena (-a: up it, as the arch's looks)
  const team = (a, b, y, k, horses, c, turn = 180) => {
    const f = turn ? -1 : 1, M = (m, u, v, up, q = k, col = c) => ({ t: 'model', lite: true, m, a: a + f * u * k, b: b + v * k, y0: y + up * k, k: q, turn, c: col });
    return [M('car', -1.45, 0, 0, k * 0.85), M('driver', -1.5, 0, 0.5, k * 0.95), ...[0, 1, 2, 3].map((i) => M('horse', 0.35 + 0.12 * (i % 2), (i - 1.5) * 0.86, 0, k, Array.isArray(horses) ? horses[i % horses.length] : horses))];
  };
  // before the starting gates the teams of the four colours, white, red, blue and green, standing for the start (standing only: none runs)
  const COLOURS = ['#f6f1e4', '#c8553d', '#6f93bd', '#7fa066'], COATS = ['#a9724a', '#8a5a3c', '#c79a6b', '#75513c'];
  for (let i = 0; i < 4; i++) { const w = arenaHalf(c, c.a0 + 26); out.push([c.a0 + 27 + 1.6 * Math.sin(i * 2.4), (i - 1.5) * ((2 * w - 10) / 5), team(0, 0, 0.05, 1.15, COATS.slice(i % 3), COLOURS[i % 4], 0)]); }
  const box = (a, b, la, lb, y0, y1, col = MARBLE, o = {}) => ({ t: 'box', a, b, la, lb, y0, y1, c: col, marks: false, ...o });
  for (let i = 0; i < n; i++) {   // the barrier: a low wall with basins of water in it
    const parts = [box(0, 0, seg + 0.02, W, 0, top, MARBLE)];
    const basin = (a, la) => parts.push(box(a, 0, la, W - 2.2, top, top + 0.45, STONE), { t: 'flat', a, b: 0, la: la - 1.1, lb: W - 3.3, y: top + 0.5, c: WATER });
    for (const a of [-seg * 0.27, seg * 0.27]) if (Math.abs(s.a0 + seg * (i + 0.5) + a - c.obelisk.a) > 9) basin(a, seg * 0.36);
    out.push([s.a0 + seg * (i + 0.5), s.b, parts]);
  }
  // Augustus's obelisk on its base, gilt at the tip
  { const h = c.obelisk.height, y0 = top + 4.2, r = 1.75;
    out.push([c.obelisk.a, s.b, [box(0, 0, 6.4, 6.4, top, top + 0.9, STONE), box(0, 0, 3.7, 3.7, top + 0.9, y0, '#e9b9a0', { marks: true }),
      { t: 'cyl', a: 0, b: 0, r, r1: r * 0.66, n: 4, turn: 45, y0, y1: y0 + h - 1.9, c: '#eebfa3' }, { t: 'cone', a: 0, b: 0, r: r * 0.66, n: 4, y0: y0 + h - 1.9, h: 1.9, c: GOLD }], 45 - 45]); }
  // the turning posts: three gilt cones on a half-round base at either end
  for (const e of [-1, 1]) {
    const a = e < 0 ? s.a0 - 3.4 : s.a1 + 3.4, pts = [[-e * 3.4, -W / 2]];
    for (let i = 0; i <= 6; i++) { const t = -Math.PI / 2 + (Math.PI * i) / 6; pts.push([e * (Math.cos(t) * 3.6), (Math.sin(t) * W) / 2]); }
    pts.push([-e * 3.4, W / 2]);
    const parts = [{ t: 'poly', pts, y0: 0, y1: 2.4, c: MARBLE, marks: false }];
    for (const b of [-2.6, 0, 2.6]) parts.push({ t: 'cyl', a: 0, b, r: 1.05, n: 10, y0: 2.4, y1: 3.0, c: MARBLE }, { t: 'cone', a: 0, b, r: 0.95, n: 10, y0: 3.0, h: 5.2, c: GOLD });
    out.push([a, s.b, parts]);
  }
  // seven eggs and seven dolphins to count the laps, each on a beam over four columns
  const counter = (kind) => {
    const parts = [];
    for (const a of [-4.2, 4.2]) for (const b of [-1.1, 1.1]) parts.push({ t: 'cyl', a, b, r: 0.32, n: 8, y0: top, y1: top + 5.2, c: MARBLE });
    parts.push(box(0, 0, 10, 3.2, top + 5.2, top + 6, MARBLE));
    for (let i = 0; i < 7; i++) {
      const a = -3.9 + i * 1.3;
      if (kind === 'egg') parts.push({ t: 'cyl', a, b: 0, r: 0.3, r1: 0.42, n: 8, y0: top + 6, y1: top + 6.5, c: '#fffaf0' }, { t: 'dome', a, b: 0, r: 0.42, y0: top + 6.5, h: 0.75, n: 8, m: 3, c: '#fffaf0', ribs: 0.1 });
      else parts.push(box(a, 0, 0.45, 1.9, top + 6.2, top + 6.8, '#cfe0dc'), box(a, 1.1, 0.35, 0.5, top + 6.6, top + 7.6, '#cfe0dc'));
    }
    return parts;
  };
  out.push([-300, s.b, counter('egg')], [-76, s.b, counter('dolphin')]);
  // Cybele on her lion, on the Palatine side of the obelisk
  out.push([-226, s.b, [box(0, 0, 5.6, 2.6, top, top + 1.6, MARBLE), box(0, 0, 3.4, 0.9, top + 2.5, top + 3.6, BRONZE), box(1.9, 0, 1.0, 1.0, top + 3.1, top + 4.3, BRONZE), box(-1.2, 0, 0.35, 0.8, top + 1.6, top + 2.5, BRONZE), box(1.2, 0, 0.35, 0.8, top + 1.6, top + 2.5, BRONZE), box(-0.1, 0, 0.9, 0.9, top + 3.6, top + 5.4, BRONZE), { t: 'dome', a: -0.1, b: 0, r: 0.36, y0: top + 5.4, h: 0.6, n: 8, m: 3, c: BRONZE, ribs: 0.1 }]]);
  // small shrines and statues on columns
  const shrine = [box(0, 0, 5.2, 4.2, top, top + 0.8, MARBLE), box(-0.6, 0, 3.4, 3.4, top + 0.8, top + 4.6, MARBLE), { t: 'cols', a0: 2.1, b0: -1.5, a1: 2.1, b1: 1.5, y0: top + 0.8, y1: top + 4.6, n: 2, r: 0.24, c: MARBLE }, box(0, 0, 5.2, 4.2, top + 4.6, top + 5.1, MARBLE, { roof: 'gable', rise: 1.2, rc: TILE, gc: MARBLE, over: 0.2 })];
  out.push([-332, s.b, shrine], [-126, s.b, shrine, 180], [-44, s.b, shrine]);
  const pillar = [box(0, 0, 1.8, 1.8, top, top + 1.4, MARBLE), { t: 'cyl', a: 0, b: 0, r: 0.45, r1: 0.38, n: 10, y0: top + 1.4, y1: top + 9.4, c: MARBLE }, box(0, 0, 1.3, 1.3, top + 9.4, top + 9.9, MARBLE), { t: 'model', m: 'victory', a: 0, b: 0, y0: top + 9.9, k: 1.25, c: BRONZE }];
  out.push([-262, s.b, pillar], [-150, s.b, pillar], [-102, s.b, pillar], [-28, s.b, pillar]);

  // the arch of Titus in the curve: three ways through, four columns before each face, a bronze chariot on top
  { const A = c.arch, h = A.height, d = A.depth, a = c.half - d / 2 - 2, parts = [], ph = h * 0.7;
    for (const [b0, b1, w, hs] of [[-A.width / 2, -3.7, 2.9, 5.2], [-3.7, 3.7, 4.9, 8.0], [3.7, A.width / 2, 2.9, 5.2]]) parts.push({ t: 'arch', a0: 0, b0, a1: 0, b1, y1: ph, w, hs, d, c: MARBLE });
    parts.push(box(0, 0, d + 0.8, A.width + 0.8, ph, ph + 0.9, MARBLE), box(0, 0, d - 0.6, A.width - 0.4, ph + 0.9, h, MARBLE, { marks: true }), box(0, 0, d + 0.3, A.width + 0.3, h - 0.6, h, MARBLE));
    for (const e of [-1, 1]) { for (const b of [-A.width / 2 + 0.7, -3.6, 3.6, A.width / 2 - 0.7]) parts.push(box(e * (d / 2 + 0.7), b, 1.5, 1.5, 0, 3.2, MARBLE), { t: 'cyl', a: e * (d / 2 + 0.7), b, r: 0.62, r1: 0.54, n: 8, y0: 3.2, y1: ph - 0.9, c: MARBLE }, box(e * (d / 2 + 0.7), b, 1.6, 1.6, ph - 0.9, ph, MARBLE));
      if (detail) parts.push(box(e * (d / 2 - 0.26), 0, 0.12, 11, h - 4.2, h - 1.4, '#f1e4c8')); }
    parts.push(box(-2.4, 0, 8.4, 7.6, h, h + 0.5, MARBLE), ...team(-2.4, 0, h + 0.5, 1.75, BRONZE, BRONZE));
    out.push([a, 0, parts]); }
  // the emperor's box, in the form of a temple in the seats under the palace; across from it the Sun's temple with the judges' stand
  const box2 = (w, front) => {
    const back = front - 17, parts = [box((front + back) / 2, 0, front - back, w, 0, 7.4, MARBLE, { marks: true }), box((front + back) / 2 - 3, 0, 11, w - 3, 7.4, 16, MARBLE, { win: [{ w: 2.4, h: 5, step: 5, y: 7.6, c: DARK }] }),
      { t: 'cols', a0: front - 1.2, b0: -w / 2 + 1.2, a1: front - 1.2, b1: w / 2 - 1.2, y0: 7.4, y1: 16, n: 6, r: 0.46, c: MARBLE }, box((front + back) / 2, 0, front - back, w, 16, 17.2, MARBLE, { roof: 'gable', rise: w * 0.2, rc: TILE, gc: MARBLE, over: 0.5 })];
    return parts;
  };
  const wp = arenaHalf(c, c.pulvinar.a), ws = arenaHalf(c, c.sol.a);
  out.push([c.pulvinar.a, -wp - 14, box2(c.pulvinar.width, 11), 90], [c.sol.a, ws + 13, box2(c.sol.width, 10), -90]);
  return out;
}

/** A palace's ground: y at its `stand`, the podium down to its lowest, and `deep` on to the lowest the map may drape there. */
export function palaceFoot(p, groundAt, local, lowAt = null) {
  const ring = p.polygon.map(local), pts = [];
  ring.forEach((q, i) => { const r = ring[(i + 1) % ring.length], k = Math.max(1, Math.ceil(Math.hypot(r[0] - q[0], r[1] - q[1]) / 12)); for (let j = 0; j < k; j++) pts.push([lerp(q[0], r[0], j / k), lerp(q[1], r[1], j / k)]); });
  const y = groundAt(...local(p.stand)), lo = Math.min(y, ...pts.map((q) => groundAt(...q)));
  const drape = lowAt ? Math.min(lo, ...pts.map((q) => lowAt(...q)).filter(Number.isFinite)) : lo;
  return { ring, pts, y, podium: y - lo, deep: Math.min(40, Math.max(0, lo - drape)) };
}

/** A palace from afar: every other column of a long row (one in three of a very long one), stouter. */
const farParts = (parts) => parts.map((p) => (p.t === 'cols' && p.n > 6 ? { ...p, n: Math.ceil(p.n / (p.n > 24 ? 3 : 2)), r: (p.r ?? 0.45) * (p.n > 24 ? 1.5 : 1.25) } : p));
/** ... and its pen without the strokes too short to see there. */
const sketch = (r) => { r.edges = r.edges.filter((e) => Math.hypot(e[3] - e[0], e[4] - e[1], e[5] - e[2]) > (e[6] === 'fine' || e[6] === 'hair' ? 3.2 : 1.8)); return r; };

/** A palace on the skyline, beyond where its far version shows: its bigger blocks and their roofs, no openings, no columns, no pen. */
const skylineParts = (parts) => parts.filter((p) => p.t === 'dome' || (p.t === 'box' && p.y1 - p.y0 > 5 && p.la * p.lb > 60)).map((p) => (p.t === 'dome' ? { ...p, n: 10, m: 3 } : { ...p, win: null, marks: false, pilasters: null }));

/**
 * The Circus and the palaces as a group for the street scene, in its metres.
 * @param {{circus?: object, palaces?: Array<object>, origin: number[]}} data plan.json
 * @param {(x: number, z: number) => number} groundAt height at a point of the scene's metres, over its base
 * @param {(houses: Array) => THREE.BufferGeometry} pack street-scene.js packHouses
 * @param {(houses: Array) => Float32Array} inkOf the records' pen lines as buildInkGeometry takes them
 * @param {(k: number) => Promise<object>} [ask] has the sums of its k-th chunk done elsewhere (a worker, which answers with userData.make(k)):
 *   one big hall is a step of 11 to 25 ms here, in a frame of the flight
 * @param {() => boolean} [busy] whether this frame has another long job
 * @returns {THREE.Group|null} userData: {show(), pending(), buildAll(), triangles(), grounds()}
 */
export function buildGreat(data, groundAt, uniforms = createCityUniforms(), { pack, inkOf, ask = null, busy = () => false, lowAt = null, now = () => performance.now() } = {}) {
  if (!data.circus && !data.palaces?.length) return null;
  const local = mapLocal(data.origin).to, group = new THREE.Group(), time = uniforms.uNow ??= nowUniform();
  group.name = 'great';
  const jobs = [];
  if (data.circus) {
    const frame = circusFrame(data.circus, data.origin);
    jobs.push({ name: 'circus', ring: data.circus.outline.map(local), top: 28, steps: (detail) => circusSteps(data.circus, frame, groundAt, { detail, lowAt }) });
  }
  const palaces = (data.palaces ?? []).map((p) => ({ p, ...palaceFoot(p, groundAt, local, lowAt), origin: local(p.center) }));
  // the palaces, then the fora (rome_forum.py, part: 'fora'): each its own chunks, so the one is not built for the other
  palaces.sort((p, q) => (p.p.part ? 1 : 0) - (q.p.part ? 1 : 0));
  const parted = ['palaces', 'fora'].map((name) => ({ name, list: palaces.filter((q) => (q.p.part ?? 'palaces') === name) })).filter((g) => g.list.length);
  for (const { name, list } of parted) jobs.push({ name, rings: list.map((q) => q.ring), top: 28, skyline: true, steps: function* (detail) { for (const q of list) { const r = buildMonument({ ...q.p, parts: detail ? q.p.parts : farParts(q.p.parts), skirt: 1.5 }, q.y, { podium: q.podium, deep: q.deep, origin: q.origin, detail }); yield detail ? r : sketch(r); } } });
  // (the skyline: one plain mesh, so the hill is not bare from the Colosseum's side; its pen would have faded out there anyway)
  const far = { part: new THREE.Group(), built: false, triangles: 0, ends: {}, mesh: null };
  far.part.name = 'palaces-skyline';
  far.part.visible = false;
  /** A group that comes or goes softly: its own switch and share (lod-fade.js). */
  const soft = () => ({ s: new Switch(false), own: { ...uniforms, uShare: { value: 1 } } });
  const turn = (c, want) => { c.s.turn(want, time); const v = c.own.uShare.value = c.s.share(time.value); c.part.visible = v !== 0; };
  Object.assign(far, soft());
  group.add(far.part);
  const skyline = function* () {
    const list = [], tris = (l) => l.reduce((s, h) => s + h.triangles, 0);
    for (const q of palaces) { const parts = skylineParts(q.p.parts); if (parts.length) { list.push(buildMonument({ ...q.p, parts, skirt: 1.5 }, q.y, { podium: q.podium, deep: q.deep, origin: q.origin, detail: 0 })); far.ends[q.p.part ?? 'palaces'] = tris(list); } yield; }
    const g = pack(list), mesh = new THREE.Mesh(g, createWashMaterial(far.own));
    g.computeBoundingSphere();
    mesh.name = 'palaces-skyline-wash';
    far.part.add(mesh);
    Object.assign(far, { built: true, triangles: g.userData.triangles, mesh });
  };
  const chunks = [];
  for (const j of jobs) for (const detail of [0, 1]) {
    const part = new THREE.Group();
    part.name = `${j.name}-${detail ? 'near' : 'far'}`;
    part.visible = false;
    group.add(part);
    chunks.push({ job: j, detail, part, built: false, gen: null, list: [], triangles: 0, edges: 0, ...soft() });
  }
  // a chunk's sums, sliced: a record a step, then the wash's vertices, then the pen's lines
  const sums = function* (c) {
    const list = [];
    for (const rec of c.job.steps(c.detail)) { list.push(rec); yield; }
    const g = pack(list);
    g.computeBoundingSphere();
    yield;
    return { g, segs: inkOf(list) };
  };
  // ... and its build: the sums from the town's worker (ask), or here when it cannot
  const build = function* (c) {
    let made = null;
    if (ask) {
      let done = false;
      ask(chunks.indexOf(c)).then((d) => { made = d && { g: geometryFrom(d.g), segs: d.segs }; done = true; }, () => { ask = null; done = true; });
      while (!done && ask) yield 'wait';
    }
    const { g, segs } = made ?? (yield* sums(c)), mesh = new THREE.Mesh(g, createWashMaterial(c.own));
    mesh.name = `${c.part.name}-wash`;
    mesh.frustumCulled = true;
    yield;
    const lines = createInkMesh(segs, c.own);
    lines.name = `${c.part.name}-ink`;
    c.part.add(mesh, lines);
    Object.assign(c, { built: true, gen: null, triangles: g.userData.triangles, edges: segs.length / 7 });
  };
  const ringDist = (r, x, z) => {
    let inside = false, best = Infinity;
    for (let i = 0, k = r.length - 1; i < r.length; k = i++) {
      const [ax, az] = r[k], [bx, bz] = r[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
      if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
    }
    return inside ? 0 : best;
  };
  const dist = (j, x, z) => Math.min(...(j.rings ?? [j.ring]).map((r) => ringDist(r, x, z)));
  let pending = false;
  const show = (budget = SLICE_MS) => {
    const e = uniforms.uEye.value, high = Math.max(0, e.y - SHOW_FROM), reach = SHOW_M + SHOW_UP * high;
    let next = null;
    for (const j of jobs) {
      const d = dist(j, e.x, e.z), slant = Math.hypot(d, Math.max(0, e.y - j.top));
      const [away, near] = chunks.filter((c) => c.job === j), on = d < reach * (away.s.on || near.s.on ? KEEP : 1), close = slant < NEAR_M * (near.s.on ? KEEP : 1);
      if (!away.built && d < reach + AHEAD_M) next ??= away;
      if (away.built && !near.built && slant < NEAR_M + AHEAD_M) next ??= near;
      const full = on && close && near.built;
      turn(near, full);
      turn(away, on && away.built && !full);
    }
    if (parted.length) {
      // those not shown themselves, one stretch of the one mesh (the palaces lie first in it, then the fora)
      const on = jobs.filter((j) => j.skyline && dist(j, e.x, e.z) < SKYLINE_M), bare = on.filter((j) => !chunks.some((c) => c.job === j && c.s.on));
      if (!far.built && on.length) next ??= far;
      turn(far, far.built && bare.length > 0);
      if (bare.length && far.built) {
        const from = bare[0].name === 'fora' ? far.ends.palaces ?? 0 : 0, to = far.ends[bare[bare.length - 1].name] ?? 0;
        far.mesh.geometry.setDrawRange(from * 3, (to - from) * 3);
        far.triangles = to - from;
      }
    }
    pending = !!next;
    if (!next || (budget < Infinity && busy())) return;   // the near houses are filled in this frame: one long job at a time
    next.gen ??= next === far ? skyline() : build(next);
    const t0 = now();
    let r;
    do r = next.gen.next(); while (!r.done && r.value !== 'wait' && now() - t0 < budget);
  };
  const update = group.updateMatrixWorld.bind(group);
  group.updateMatrixWorld = (force) => { show(); update(force); };
  group.userData = {
    show, pending: () => pending,
    /** The sums of the k-th chunk as plain arrays, for another page's ask. */
    make: (k) => { const it = sums(chunks[k]); let r; do r = it.next(); while (!r.done); return { g: geometryData(r.value.g), segs: r.value.segs }; },
    /** Everything at once (tests, checks). */
    buildAll: () => { for (const c of chunks) if (!c.built) { ask = null; const g = build(c); c.gen = null; while (!g.next().done); } if (palaces.length && !far.built) { const g = skyline(); while (!g.next().done); } },
    chunks: () => chunks.map((c) => ({ name: c.part.name, built: c.built, shown: c.part.visible, triangles: c.triangles, edges: c.edges })),
    built: () => chunks.filter((c) => c.built).length,
    calls: () => chunks.reduce((s, c) => s + (c.part.visible ? 2 : 0), far.part.visible ? 1 : 0),
    triangles: () => chunks.reduce((s, c) => s + (c.part.visible ? c.triangles + c.edges * 2 : 0), far.part.visible ? far.triangles : 0),
    grounds: () => palaces.map((q) => ({ name: q.p.name, y: q.y, foot: q.y - 1.5 - q.podium, deep: q.deep, ring: q.ring, ground: q.pts.map((p) => groundAt(...p)) })),
  };
  return group;
}
