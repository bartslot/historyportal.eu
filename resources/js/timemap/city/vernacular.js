import { lotMetrics, seeded, PARTY_OVER } from './house-kit.js';
import { MAT } from './wash-material.js';
import { splitConvex, roofFaces, wallProfile } from './roof-plan.js';
import { slopeFrame, placeEaveUnits, placeImbrexRun, RIDGE_R, COVER_R } from './pieces/roofs.js';
import { placeBalcony } from './pieces/facades.js';
import { place } from './pieces/geometry.js';
import { COURSES, detailOf } from './detail-marks.js';
import { createSolid, crackLines, dripLines, paintOpening, emptyPieces, ink3, dim, UP } from './solid.js';
import { overK } from './hand.js';

// A house of any town but Rome, from the town's style profile (styles.js). The same lot in, the same record out as
// buildHouse (house-kit.js), so the street scene packs, culls, inks and dresses it alike. Every choice is drawn before
// anything is built, so the near and the far version of a house are the same house.

const LINE = '#6c5646';
const WHITE = { r: 1, g: 1, b: 1 };
const scaleTo = (p, c, k) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k];

export function buildVernacular(lot, groundY, wallShade, rand = seeded(lot.seed ?? 1), opts = {}, style) {
  const near = opts.detail ? 1 : 0, wantEaves = near && opts.eaves !== false && !style.roof.plain;
  const m = lotMetrics(lot), { poly, n, street, cx, cz, area, width, depth } = m;
  const shared = new Set(lot.shared ?? []);
  const F = style.floorH, floors = Math.max(1, lot.floors | 0 || 2);
  const pick = (list) => list[Math.floor(rand() * list.length) % list.length];
  const has = (k) => rand() < (style.extras?.[k] ?? 0);

  // ---- the choices, always in this order -------------------------------------------------------------------
  const tint = 0.95 + rand() * 0.08;
  const wall = dim(rand() < 0.125 && style.wallsRare ? pick(style.wallsRare) : pick(style.walls), tint);
  const baseOn = rand() < (style.base?.share ?? 0), bandsOn = rand() < (style.bands?.share ?? 0), frameOn = rand() < (style.frame?.share ?? 0);
  const shutOn = ((lot.seed ?? 1) * 0.618) % 1 < (style.window.shutters?.share ?? 0);
  const roof = style.roof;
  const tiled = roof.kind === 'tile' || rand() < (roof.tiled ?? 0);
  const roofCol = dim(pick(tiled && roof.tc ? roof.tc : roof.c), 0.94 + rand() * 0.1);
  const pitchDeg = (roof.pitch?.[0] ?? 16) + rand() * ((roof.pitch?.[1] ?? 22) - (roof.pitch?.[0] ?? 16));
  const hip = rand() < (roof.hip ?? 0.2) || lot.roof === 'hip';
  const parapet = (roof.parapet?.[0] ?? 0.6) + rand() * ((roof.parapet?.[1] ?? 1) - (roof.parapet?.[0] ?? 0.6));
  const upper = !tiled && rand() < (roof.steps ?? 0);
  const upperSide = rand(), upperSize = 0.32 + rand() * 0.22;
  const courtOn = style.court && rand() < style.court.share && area >= style.court.min && n === 4 && Math.min(width, depth) >= 8 && !lot.back && (lot.podium ?? 0) < 2.5;
  const courtTree = rand() < (style.court?.tree ?? 0), courtK = (style.court?.open?.[0] ?? 0.34) + rand() * ((style.court?.open?.[1] ?? 0.44) - (style.court?.open?.[0] ?? 0.34));
  const X = {};
  for (const k of ['windcatch', 'badgir', 'funnel', 'stack', 'mashrabiya', 'balcony', 'altana', 'dormer', 'dome', 'mat', 'tower', 'loggia', 'saw', 'beams', 'cistern', 'pots']) X[k] = has(k);
  const doorAt = 0.25 + rand() * 0.5, spot = [rand(), rand(), rand(), rand()], awn = [rand(), rand()], hv = (rand() - 0.5) * 0.7;
  const rw = seeded(((lot.seed ?? 1) ^ 0x3c1d7) >>> 0);     // windows left blank: their own stream
  const rp = seeded(((lot.seed ?? 1) ^ 0x5b2e9) >>> 0);     // the near house's extra pen strokes: theirs, so near and far keep the same windows

  const S = createSolid(groundY, { podium: lot.podium ?? 0, deep: Math.max(0, lot.deep ?? 0) });
  const pieces = emptyPieces(), openings = [], features = [];
  const top = groundY + floors * F + (floors > 1 ? hv : hv * 0.4);
  const base = baseOn ? dim(style.base.c, tint) : wall;
  let sign = 0;
  for (let i = 0; i < n; i++) sign += poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1];
  sign = Math.sign(sign) || 1;
  const wallOf = (a, b, i, sg = sign) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len;
    const nx = dz * sg, nz = -dx * sg;
    return { i, len, out: [nx, 0, nz], dir: [dx, 0, dz], sh: wallShade?.[i] ?? 0, at: (s, y, o = 0) => [a[0] + dx * s + nx * o, y, a[1] + dz * s + nz * o] };
  };
  const walls = poly.map((p, i) => wallOf(p, poly[(i + 1) % n], i));
  const sw = walls[street];
  const free = (i) => !shared.has(i);
  const clearAt = (i, y) => !lot.clear || lot.clear[i] === undefined || lot.clear[i] <= y;
  // a floor steps out over the street only where nothing stands within reach
  const jet = style.jetty && floors > 1 && clearAt(street, groundY + 2) && (lot.clear?.[street] === undefined) && sw.len > 3 ? style.jetty : 0;
  const jetty = jet * (floors - 1);
  // look army r1, shape (hand.js overK): each free eave overhangs by its own amount
  const over = (i, want) => (!free(i) ? Math.min(want, 0) : lot.clear?.[i] !== undefined ? Math.min(want, PARTY_OVER) : want * overK(lot.seed, i));

  // ---- walls -----------------------------------------------------------------------------------------------
  const wQuad = (w, s0, s1, ya, yb, o, c, mat = MAT.plaster) => S.quad(w.at(s0, ya, o), w.at(s1, ya, o), w.at(s1, yb, o), w.at(s0, yb, o), w.out, c, w.sh, mat);
  const isStreet = (i) => i === street;
  const topOf = new Map();     // per wall: the profile of its top (gables)
  let plan = null, planParts = null, tan = 0;
  const courtTiled = courtOn && tiled;
  if (tiled && !courtOn) {
    tan = Math.tan((pitchDeg * Math.PI) / 180);
    planParts = splitConvex(poly).map((part) => {
      const k = part.pts.length;
      const lotEdge = (e) => part.src[e];
      const eaveSide = (e) => {
        const q = lotEdge(e);
        if (q < 0) return false;
        if (n === 4 && k === 4) {
          const across = (q - street + 4) % 2 === 0;           // the street wall and the one behind it
          if (roof.gable === 'street') return !across;
          return across || (hip && free(q));
        }
        return free(q);
      };
      let edges = part.pts.map((_, e) => { const q = lotEdge(e), ev = eaveSide(e); return { eave: ev, over: q < 0 ? 0 : ev ? over(q, roof.over) : over(q, roof.gable === 'street' ? roof.over : 0.15) }; });
      if (!edges.some((e) => e.eave)) edges = edges.map((e, i2) => ({ ...e, eave: lotEdge(i2) >= 0 }));
      if (!edges.some((e) => e.eave)) edges = edges.map((e) => ({ ...e, eave: true }));
      return { part, edges, faces: roofFaces(part.pts, edges) };
    });
    // a steep roof over a deep lot would tower: never more than a storey and a half per 4 m of front
    const maxD = Math.max(...planParts.map((p) => p.faces.maxD), 0.1);
    const most = roof.max ?? ((roof.pitch?.[1] ?? 22) > 30 ? 6.5 : 3.4);   // a low southern roof stays low, also where one slope crosses a whole lot
    if (maxD * tan > most) tan = most / maxD;
    plan = planParts;
    for (const { part, faces } of planParts) part.src.forEach((q, e) => { if (q >= 0) topOf.set(q, [...(topOf.get(q) ?? []), { e, prof: wallProfile(part.pts, e, faces), part }]); });
  }

  // round 2: under a tiled eave the top of the wall is its own piece, in the wall's colour, that knows how far under the eave it
  // lies: the wash hatches the overhang's shadow on it (wash-look.js WALL_LOOK_MAIN), near and far
  // (a deep eave hides the first of it from above, so its shadow reaches further down)
  const deepBy = Math.max(0, (roof.over ?? 0) - 0.45), BAND = 1.0 + deepBy;
  const wallUp = (w, ya, yb, o, c, eave) => {
    const y = eave && yb - ya > BAND + 0.3 ? yb - BAND : yb;
    wQuad(w, 0, w.len, ya, y, o, c);
    if (y < yb) S.quad(w.at(0, y, o), w.at(w.len, y, o), w.at(w.len, yb, o), w.at(0, yb, o), w.out, c, w.sh, MAT.band, [[0, 1], [w.len, 1], [w.len, -deepBy], [0, -deepBy]]);
  };
  const marks = detailOf(style), rc = seeded(((lot.seed ?? 1) ^ 0x7e11d) >>> 0);   // near: cracks and rain, their own stream
  const scratch = (w, lines, o) => { for (const [p, q] of lines) if (Math.min(p[0], q[0]) > -0.01 && Math.max(p[0], q[0]) < w.len + 0.01 && Math.min(p[1], q[1]) > groundY) S.ink(w.at(p[0], p[1], o + 0.03), w.at(q[0], q[1], o + 0.03), 'hair'); };

  walls.forEach((w, i) => {
    const st = isStreet(i), jt = st ? jet : 0;
    const wallTop = tiled || courtTiled ? top : top + parapet;
    const eaved = free(i) && tiled && !topOf.get(i)?.some((g) => g.prof.length > 2);
    // the foot, the ground floor, the floors over it
    const y1 = Math.min(groundY + F, wallTop);
    if (baseOn || jt) {
      wQuad(w, 0, w.len, S.y0, y1, 0, free(i) ? base : wall, baseOn ? MAT.stone : MAT.plaster);
      if (!jt) wallUp(w, y1, wallTop, 0, wall, eaved);
      if (free(i) && baseOn) S.ink(w.at(0, y1), w.at(w.len, y1), 'fine');
    } else wallUp(w, S.y0, wallTop, 0, wall, eaved);
    if (jt) {
      for (let f = 1; f < floors; f++) {
        const o = jt * f, ya = groundY + f * F, yb = f === floors - 1 ? wallTop : ya + F;
        wallUp(w, ya, yb, o, wall, eaved && f === floors - 1);
        S.quad(w.at(0, ya, o - jt), w.at(w.len, ya, o - jt), w.at(w.len, ya, o), w.at(0, ya, o), [0, -1, 0], dim(wall, 0.62), 1);
        for (const [s, d] of [[0, -1], [w.len, 1]]) S.quad(w.at(s, ya, 0), w.at(s, ya, o), w.at(s, yb, o), w.at(s, yb, 0), w.dir.map((v) => v * d), wall, 0.15);
        S.ink(w.at(0, ya, o), w.at(w.len, ya, o), 'corner');
        S.ink(w.at(0, ya, o), w.at(0, yb, o), 'fine'); S.ink(w.at(w.len, ya, o), w.at(w.len, yb, o), 'fine');
      }
    }
    // a gable over it: one for each part of the roof that ends on this wall, over its own stretch of it
    for (const g of topOf.get(i) ?? []) {
      const along = (p) => (p[0] - w.at(0, 0)[0]) * w.dir[0] + (p[1] - w.at(0, 0)[2]) * w.dir[2];
      const s0 = along(g.part.pts[g.e]), s1 = along(g.part.pts[(g.e + 1) % g.part.pts.length]), o = jt * (floors - 1);
      const line = g.prof.map(({ t, d }) => [s0 + (s1 - s0) * t, top + d * tan]);
      if (line.length > 2) {
        S.fan(line.map(([s, y]) => w.at(s, y, o)), w.out, wall, w.sh);
        if (frameOn) gableTimber(w, o + 0.035, line, top);
      }
      const [p, q] = [line[0], line.at(-1)];
      if (Math.max(p[1], q[1]) > top + 0.05) S.quad(w.at(p[0], top, o), w.at(q[0], top, o), w.at(q[0], q[1], o), w.at(p[0], p[1], o), w.out, wall, w.sh);
    }
    if (free(i)) S.ink(w.at(0, groundY), w.at(0, wallTop), st || isStreet((i + n - 1) % n) ? 'corner' : 'fine');
    if (!tiled && !courtTiled) S.ink(w.at(0, wallTop, jt * (floors - 1)), w.at(w.len, wallTop, jt * (floors - 1)), st ? 'side' : 'corner');
    // look3/facades: a party wall over a lower neighbour (or one the plan left without its neighbour: lower 0) stood blank as a
    // sheet of card: over that neighbour's roof it has its windows too
    if (!free(i)) { if (lot.lower?.[i] < floors && w.len > 3) openWall(w, false, 0, wallTop, lot.lower[i]); return; }
    if (bandsOn && w.len > 1.5) for (let y = groundY + style.bands.step; y < wallTop - 0.4; y += style.bands.step) {
      const f = Math.floor((y - groundY) / F); wQuad(w, 0, w.len, y, y + style.bands.h, 0.02 + jt * Math.min(f, floors - 1), style.bands.c);
    }
    if (X.saw && w.len > 4) {
      // the saw-tooth front of a Mesopotamian street: shallow steps, drawn as upright shadow strips with a pen line
      const k = Math.round(w.len / 1.7);
      for (let j = 1; j < k; j++) { const s = (w.len * j) / k; wQuad(w, s, Math.min(w.len, s + 0.3), S.y0, wallTop - 0.05, 0.015, dim(wall, 0.84)); if (near || j % 2) S.ink(w.at(s, groundY, 0.03), w.at(s, wallTop, 0.03), 'fine'); }
    }
    if (X.beams && w.len > 3 && st && near) for (let s = 0.9; s < w.len - 0.4; s += 1.5) for (let f = 1; f <= floors; f++) place(pieces.box, w.at(s, groundY + f * F - 0.25, 0.1), w.dir.map((v) => v * 0.16), [0, 0.16, 0], w.out.map((v) => v * 0.24), ink3('#9a6f47'));

    // short clay drains from the terrace, out through the parapet
    if (X.spouts && near && !tiled && w.len > 3) for (let s = 1 + rp() * 2; s < w.len - 0.6; s += 4.5 + rp() * 3) { place(pieces.box, w.at(s, top + 0.12, 0.35), w.dir.map((v) => v * 0.2), [0, 0.2, 0], w.out.map((v) => v * 0.75), ink3('#c98f68')); S.ink(w.at(s, top + 0.22, 0), w.at(s, top + 0.2, 0.74), 'fine'); }
    openWall(w, st, jt, wallTop);
    // cracks from the wall's own ends and its top
    if (near && w.len > 3) for (const [s, y, d] of [[0, groundY + 1 + rc() * (wallTop - groundY - 2), -0.3], [w.len, groundY + 1 + rc() * (wallTop - groundY - 2), Math.PI + 0.3], [w.len * rc(), wallTop - 0.1, -Math.PI / 2]])
      if (rc() < marks.crack) scratch(w, crackLines(rc, s, y, d, 1.5), jt ? jt * Math.min(floors - 1, Math.max(0, Math.floor((y - groundY) / F))) : 0);
    if (near && style.marks && !COURSES.on) courses(w, jt, wallTop, style.marks);
    if (near && style.patch && !jt && w.len > 3 && rp() < style.patch.share * 0.5) for (let q = 0; q < Math.max(1, w.len / 14); q++) barePatch(w, wallTop, style.patch.c);
  });

  /**
   * The wall's stuff in a few pen strokes, as the reference drawings have it: short runs of brick courses, stone beds with
   * upright joints, or the odd crack in the plaster. Here and there, never all over: the paper stays the wall.
   */
  function courses(w, jt, wallTop, k) {
    const hgt = wallTop - groundY, count = Math.min(16, Math.round((w.len * hgt) / (k.per ?? 5)));
    const clearOf = (s, y, l) => openings.every((o) => { const u = (o.center[0] - w.at(0, 0)[0]) * w.dir[0] + (o.center[2] - w.at(0, 0)[2]) * w.dir[2]; return Math.abs(o.center[1] - y) > 1.7 || s > u + o.width / 2 + 0.2 || s + l < u - o.width / 2 - 0.2 || o.normal !== w.out; });
    for (let i = 0; i < count; i++) {
      const l = k.len * (0.6 + rp() * 0.9), s = 0.25 + rp() * Math.max(0, w.len - l - 0.5), y = groundY + 0.3 + Math.floor((rp() * (hgt - 0.6)) / k.h) * k.h;
      if (s + l > w.len - 0.1 || !clearOf(s, y, l)) continue;
      const o = 0.03 + (jt ? jt * Math.min(floors - 1, Math.floor((y - groundY) / F)) : 0);
      S.ink(w.at(s, y, o), w.at(s + l, y, o), 'hair');
      if (k.kind === 'plaster') continue;
      S.ink(w.at(s + l * 0.35, y + k.h, o), w.at(s + l * 1.05, y + k.h, o), 'hair');
      for (let u = s + l * 0.4; u < s + l; u += k.joint) S.ink(w.at(u, y, o), w.at(u, y + k.h, o), 'hair');
    }
  }

  /** Plaster come off: a ragged patch with the wall's stones drawn in it, clear of the openings. */
  function barePatch(w, wallTop, c) {
    const rx = 0.6 + rp() * 0.9, ry = 0.4 + rp() * 0.7, o = 0.028, n0 = 18, a0 = rp() * 6.3, a1 = rp() * 6.3, lean = (rp() - 0.5) * 1.2;
    if (w.len < 2 * rx + 0.4) return;
    const t0 = a0 * 2, from = w.at(0, 0), u0 = (p) => (p.center[0] - from[0]) * w.dir[0] + (p.center[2] - from[2]) * w.dir[2];
    let s, y, tries = 0;
    do {
      s = rx + 0.2 + rp() * (w.len - 2 * rx - 0.4); y = groundY + ry + 0.1 + rp() * Math.max(0, wallTop - groundY - 2 * ry - 0.6);
      if (++tries > 12) return;
    } while (openings.some((p) => p.normal === w.out && Math.abs(u0(p) - s) < rx * 0.8 + p.width / 2 && Math.abs(p.center[1] - y) < ry * 0.8 + 1.0));
    const rim = Array.from({ length: n0 }, (_, i) => { const t = (i / n0) * Math.PI * 2, k = 0.7 + 0.17 * Math.sin(2 * t + a0) + 0.1 * Math.sin(5 * t + a1) + 0.06 * (rp() - 0.5);   // look3/facades: a soft worn edge (it was cut in points, like a sticker)
      return w.at(s + (Math.cos(t) + lean * 0.4 * Math.sin(t)) * rx * k, y + Math.sin(t) * ry * k, o); });
    S.fan([w.at(s, y, o), ...rim, rim[0]], w.out, c, w.sh, MAT.plaster);
    for (let i = 0; i < n0; i++) if (Math.sin(t0 + i * 0.7) > 0.25) S.ink(rim[i], rim[(i + 1) % n0], 'hair');
    for (let v = -ry * 0.6, r = 0; v < ry * 0.7; v += 0.32, r++) {
      const half = rx * 0.55 * Math.sqrt(Math.max(0, 1 - (v / ry) ** 2)), at = (u, h) => w.at(s + u, y + h, o + 0.01);
      S.ink(at(-half, v), at(half, v), 'hair');
      for (let u = -half + 0.2 + (r % 2) * 0.22; u < half; u += 0.48) S.ink(at(u, v), at(u, Math.min(v + 0.32, ry * 0.7)), 'hair');
    }
  }

  // ---- openings -------------------------------------------------------------------------------------------
  function openWall(w, st, jt, wallTop, from = 0) {
    // look3/facades: a wall is not a grid. Each house has its own rhythm (one floor's windows taller, another's lower), each wall its
    // own spacing, a column now and then left out, a window gone, a small one, and in Venice one with its shutters closed. A stream
    // of its own, and the same number of draws near and far, so both are the same house
    const rv = seeded((((lot.seed ?? 1) ^ 0x6b3f1) + w.i * 7919) >>> 0), rf = seeded(((lot.seed ?? 1) ^ 0x2d9a7) >>> 0);
    const tall = 1 + Math.floor(rf() * 2.2), tallK = 1.05 + rf() * 0.13, lowK = 0.66 + rf() * 0.24, shift = (rf() - 0.5) * 0.35;
    const floorK = (f) => (floors < 3 ? 1 : f === tall ? tallK : f === floors - 1 ? lowK : 0.94);
    const W = style.window, D = style.door, H = style.shop, fr = near ? W.frame : null, L = style.loggia, leaves = W.shutters && shutOn;
    const win = (s, y, o, k = 1, shut = false, kh = k) => {
      const W = kh === k ? style.window : { ...style.window, h: (style.window.h * kh) / k };
      const shape = near || W.shape !== 'horseshoe' ? W.shape : 'round';
      const lw = { ...w, at: (a, b, c = 0) => w.at(a, b, c + o) };
      paintOpening(S, lw, s, y, { shape, width: W.w * k, height: W.h * k, colour: W.c, frame: fr, frameW: 0.13, inked: !!near, cls: 'fine' });
      if (near && W.w * k > 0.6) {   // set back in the wall: its head throws a shade on it; a sill stands out below, a hood above in some towns
        const a = s - (W.w * k) / 2, b = a + W.w * k;
        if (shape === 'rect') { wQuad(w, a, b, y + W.h * k * 0.84, y + W.h * k, o + 0.055, dim(ink3(W.c), 0.62)); wQuad(w, a, a + 0.1, y, y + W.h * k * 0.84, o + 0.055, dim(ink3(W.c), 0.72)); }
        if (shape === 'rect' || W.sill) ledge(a - 0.2, b + 0.2, y - 0.24, o, W.frame ?? dim(wall, 1.03));
        if (W.hood) ledge(a - 0.22, b + 0.22, y + W.h * k + 0.14, o, W.frame);
      }
      if (near) {
        const a = s - (W.w * k) / 2, b = a + W.w * k;
        if (rc() < marks.streak) scratch(w, dripLines(rc, a - 0.1, b + 0.1, y - 0.24), o);
        if (rc() < marks.crack && !frameOn) { const e = rc() < 0.5 ? -1 : 1, up = rc() < 0.45; scratch(w, crackLines(rc, e < 0 ? a - 0.1 : b + 0.1, up ? y + W.h * k + 0.1 : y - 0.1, up ? Math.PI / 2 - e * 0.5 : -Math.PI / 2 + e * 0.5, 1.2), o); }
      }
      const LV = shut ? 0.1 : 0.05;
      if (leaves) for (const e of [-1, 1]) {   // two board shutters, folded back on the wall (look3: or closed over the window)
        const a = shut ? s + e * 0.02 : s + e * (W.w / 2 + 0.13), b = a + e * W.w * (shut ? 0.56 : 0.5), q = [w.at(Math.min(a, b), y - 0.04, o + LV), w.at(Math.max(a, b), y - 0.04, o + LV), w.at(Math.max(a, b), y + W.h + 0.04, o + LV), w.at(Math.min(a, b), y + W.h + 0.04, o + LV)];
        S.quad(...q, w.out, W.shutters.c, w.sh, MAT.timber);
        if (near) { S.loop(q, 'fine'); for (const t of [0.27, 0.52, 0.76]) S.ink(w.at(a + (b - a) * t, y, o + LV + 0.01), w.at(a + (b - a) * t, y + W.h, o + LV + 0.01), 'hair');   // its boards
          for (const v of [0.18, 0.82]) S.ink(w.at(a + (b - a) * 0.06, y + W.h * v, o + LV + 0.01), w.at(a + (b - a) * 0.94, y + W.h * v, o + LV + 0.01), 'fine'); }
      }
      openings.push({ center: w.at(s, y + W.h / 2, o), normal: w.out, width: W.w * (leaves ? 2.3 : 1), kind: 'window' });
    };
    /** A stone ledge on the wall, 14 cm high and as far out, its shade under it. */
    const ledge = (a, b, y, o, c) => {
      const h = 0.14, d = o + 0.16, P = (s, v, z) => w.at(s, v, z);
      S.quad(P(a, y, d), P(b, y, d), P(b, y + h, d), P(a, y + h, d), w.out, c, w.sh, MAT.stone); S.quad(P(a, y + h, o), P(b, y + h, o), P(b, y + h, d), P(a, y + h, d), UP, c, 0, MAT.stone);
      wQuad(w, a + 0.04, b + 0.06, y - 0.1, y, o + 0.02, dim(wall, 0.8));
      S.ink(P(a, y, d), P(b, y, d), 'frame'); S.ink(P(a, y + h, d), P(b, y + h, d), 'fine'); S.ink(P(a, y, d), P(a, y + h, d), 'fine'); S.ink(P(b, y, d), P(b, y + h, d), 'fine');
    };
    /** The best room's window: a close row of tall lights between slim columns (style.loggia). */
    const lights = (s, y, o, k) => {
      const p = L.w + 0.2, lw = { ...w, at: (a, b, c = 0) => w.at(a, b, c + o) };
      for (let b = 0; b < k; b++) paintOpening(S, lw, s + (b - (k - 1) / 2) * p, y, { shape: L.shape, width: L.w, height: L.h, colour: L.c ?? W.c, frame: L.frame, frameW: 0.2, inked: !!near, cls: 'fine' });
      const a = s - (k * p) / 2 - 0.15, e = s + (k * p) / 2 + 0.15;
      wQuad(w, a, e, y - 0.22, y, o + 0.06, L.frame, MAT.stone); if (near) S.ink(w.at(a, y - 0.22, o + 0.07), w.at(e, y - 0.22, o + 0.07), 'fine');
      openings.push({ center: w.at(s, y + L.h / 2, o), normal: w.out, width: k * p, kind: 'window' });
    };
    const margin = 0.5;
    // the ground floor of the street wall: a door, or shop mouths with a door between
    if (st) {
      const shops = lot.shops && awn[0] < 2 && w.len > 3.4 && H;
      const bays = shops ? Math.max(1, Math.floor((w.len - 0.6) / (H.w + 0.7))) : 0;
      const doorS = Math.min(w.len - margin - D.w / 2, Math.max(margin + D.w / 2, w.len * doorAt));
      const doorBay = bays > 1 ? Math.floor(doorAt * bays) : -1;
      if (bays) for (let b = 0; b < bays; b++) {
        const s = 0.3 + ((w.len - 0.6) * (b + 0.5)) / bays;
        if (b === doorBay && bays > 2) { paintOpening(S, w, s, groundY, { shape: D.shape, width: D.w, height: Math.min(D.h, F - 0.35), colour: D.c, frame: near ? D.frame : null, door: true, cls: 'frame' }); continue; }
        const h = Math.min(H.h, F - 0.35);
        paintOpening(S, w, s, groundY + (H.sill ?? 0), { shape: H.shape, width: H.w, height: h, colour: H.c, frame: near ? D.frame : null, door: true, cls: 'frame' });
        openings.push({ center: w.at(s, groundY + h / 2), normal: w.out, width: H.w, kind: 'shop' });
        // an awning on two poles over some of the mouths
        if (H.awning && ((b * 7 + (lot.seed ?? 1)) % 10) < (H.awnings ?? 0.5) * 10 && clearAt(w.i, groundY + 2) && lot.clear?.[w.i] === undefined) {
          const ay = groundY + h + 0.2, dy = 0.65, o = 1.35, c = H.awning[(b + (lot.seed ?? 1)) % H.awning.length], hw = H.w / 2 + 0.1;
          const q = [w.at(s - hw, ay, 0.06), w.at(s + hw, ay, 0.06), w.at(s + hw, ay - dy, o), w.at(s - hw, ay - dy, o)];
          S.quad(...q, UP, c); S.quad(...q, [0, -1, 0], dim(c, 0.8), 0.3);
          S.loop(q, 'fine');
          if (near) for (const e of [-1, 1]) S.ink(w.at(s + e * hw, ay - dy, o), w.at(s + e * hw, groundY, o), 'fine');
          features.push('awning');
        }
      } else if (w.len > D.w + 0.6) {
        paintOpening(S, w, doorS, groundY, { shape: D.shape, width: D.w, height: Math.min(D.h, F - 0.3), colour: D.c, frame: D.frame, frameW: 0.22, door: true, cls: 'frame' });
        openings.push({ center: w.at(doorS, groundY + 1), normal: w.out, width: D.w, kind: 'door' });
        if (W.ground !== 'none') for (let s = 1.2; s < w.len - 1; s += W.bay) if (Math.abs(s - doorS) > D.w) W.ground === 'same' ? win(s, groundY + 1, 0) : paintOpening(S, w, s, groundY + 1.7, { shape: 'rect', width: 0.5, height: 0.7, colour: W.c, inked: !!near });
      }
    }
    // the floors over it
    const bays = Math.floor((w.len - 0.7) / W.bay);
    const logF = X.loggia && st && floors > (L ? 1 : 2) && w.len > (L ? 4.6 : 6) ? 1 : -1;       // the piano nobile's row of windows, close set
    const mash = X.mashrabiya && st && floors > 1 && lot.clear?.[w.i] === undefined && w.len > 4 ? 1 + Math.floor(spot[0] * (floors - 1)) : -1;
    // style.oriels: how many of them hang side by side; then they hang on every floor over the street
    const mashN = mash < 0 ? 0 : style.oriels ? Math.min(style.oriels, Math.max(1, Math.floor(w.len / 5))) : 1;
    const mashAt = Array.from({ length: mashN }, (_, i) => (mashN > 1 ? (w.len * (i + 0.5)) / mashN + (spot[1] - 0.5) * 1.2 : w.len * (0.3 + 0.4 * spot[1])));
    const oriel = (f) => mashN > 0 && f > 0 && (style.oriels ? (f + mash) % 2 === 1 || floors < 4 : f === mash);
    const balF = X.balcony && st && floors > 1 && lot.clear?.[w.i] === undefined && w.len > 5 ? Math.min(floors - 1, 1 + Math.floor(spot[2] * 2)) : -1;
    if (frameOn && floors > 1) timber(w, jt, wallTop, !near && !st);
    // the ground floor of a wall off the street: a small high window or two, and on a long one a back door
    if (!st && from === 0 && F > 2.6) {
      const door = rv() < 0.55 && w.len > 5.5, at = 0.2 + rv() * 0.6, k = Math.max(1, Math.floor(w.len / 4.5)), dw = D.w * 0.8;
      if (door) { paintOpening(S, w, Math.min(w.len - dw / 2 - 0.5, Math.max(dw / 2 + 0.5, w.len * at)), groundY, { shape: D.shape, width: dw, height: Math.min(D.h * 0.85, F - 0.6), colour: D.c, frame: near ? D.frame : null, door: true, inked: !!near, cls: 'fine' }); openings.push({ center: w.at(Math.min(w.len - dw / 2 - 0.5, Math.max(dw / 2 + 0.5, w.len * at)), groundY + 1), normal: w.out, width: dw, kind: 'back' }); }
      for (let b = 0; b < k; b++) {
        const s = (w.len * (b + 0.3 + 0.4 * rv())) / k, on = rv() < (W.ground === 'none' ? 0.35 : 0.7);
        if (on && s > 0.7 && s < w.len - 0.7 && !(door && Math.abs(s - w.len * at) < dw + 0.6)) paintOpening(S, w, s, groundY + F * 0.5, { shape: 'rect', width: 0.5, height: 0.62, colour: W.c, inked: !!near });
      }
    }
    const cols = Array.from({ length: Math.max(0, bays) }, () => [(rv() - 0.5) * 0.36 * W.bay + shift * 0.3, rv() < (bays > 2 ? 0.13 : 0)]);
    for (let f = Math.max(1, from); f < floors; f++) {
      const fk = floorK(f), o = jt * f, y = groundY + f * F + (W.high ? F - W.h - 0.7 : Math.max(0.6, (F - W.h * fk) * 0.52));
      if (y + W.h * fk > wallTop) break;
      if (f === logF && L) {   // the lights in the middle, a plain window at each end where there is room
        const k = w.len > 11 ? 4 : w.len > 8 ? 3 : 2, half = (k * (L.w + 0.2)) / 2 + 0.4;
        lights(w.len / 2, groundY + f * F + 0.55, o, k);
        for (const e of [-1, 1]) if (w.len / 2 - half > W.w * 2.4 + 0.6) win(w.len / 2 + e * (half + (w.len / 2 - half) / 2), y, o);
        continue;
      }
      if (f === logF) {
        const k = Math.min(6, Math.max(3, Math.floor((w.len - 1.5) / (W.w * 1.35)))), p = W.w * 1.3;
        for (let b = 0; b < k; b++) win(w.len / 2 + (b - (k - 1) / 2) * p, y - 0.2, o, 1.12);
        continue;
      }
      for (let b = 0; b < bays; b++) {
        const s0 = 0.35 + ((w.len - 0.7) * (b + 0.5)) / bays, r = rw(), v = rv(), ds = (rv() - 0.5) * 0.1;
        const s = Math.max(W.w * 0.7 + 0.25, Math.min(w.len - W.w * 0.7 - 0.25, s0 + cols[b][0] + ds));
        if (r < W.blank || cols[b][1] || (oriel(f) && mashAt.some((m) => Math.abs(s - m) < 2))) continue;
        if (v < 0.09 && !W.high) { paintOpening(S, { ...w, at: (p, q, c = 0) => w.at(p, q, c + o) }, s, y + W.h * 0.42, { shape: 'rect', width: W.w * 0.55, height: W.h * 0.36, colour: W.c, frame: near ? W.frame : null, frameW: 0.08, inked: !!near }); continue; }   // a small one, high up
        win(s, y, o, 1, leaves && v > 0.8, fk);
      }
      if (oriel(f)) for (const m of mashAt) { box3(w, m, y - 0.35, 2.4, 2.2, 0.75, '#b98658', '#8d6240', true, o); features.push('oriel'); }
      if (f === balF) {
        const bw = Math.min(w.len - 1.2, 4.2);
        if (near) for (const [a, b] of placeBalcony(pieces.box, { ...w, at: (a2, b2, c2 = 0) => w.at(a2, b2, c2 + o) }, w.len / 2 - bw / 2, w.len / 2 + bw / 2, groundY + f * F, 1.0, 0.95, ink3('#b98a5c'), ink3('#9a6f47'))) S.ink(a, b, 'fine');
        else box3(w, w.len / 2, groundY + f * F, bw, 1.0, 1.0, '#c39c70', '#9a6f47', false, o);
      }
    }
  }
  /** A timber box hung on a wall (a mashrabiya, a far balcony): its front may carry a lattice of pen lines. */
  function box3(w, s, y, bw, bh, d, c, dark, lattice, o = 0) {
    const a = s - bw / 2, b = s + bw / 2, W2 = (u, v, q) => w.at(u, v, q + o);
    S.quad(W2(a, y, d), W2(b, y, d), W2(b, y + bh, d), W2(a, y + bh, d), w.out, c, w.sh, MAT.timber);
    for (const [u, e] of [[a, -1], [b, 1]]) S.quad(W2(u, y, 0), W2(u, y, d), W2(u, y + bh, d), W2(u, y + bh, 0), w.dir.map((v) => v * e), dim(c, 0.86), w.sh, MAT.timber);
    S.quad(W2(a, y + bh, 0), W2(b, y + bh, 0), W2(b, y + bh, d), W2(a, y + bh, d), UP, dim(c, 1.1), 0, MAT.timber);
    S.quad(W2(a, y, 0), W2(b, y, 0), W2(b, y, d), W2(a, y, d), [0, -1, 0], dark, 1, MAT.timber);
    S.loop([W2(a, y, d), W2(b, y, d), W2(b, y + bh, d), W2(a, y + bh, d)], 'frame');
    if (lattice) {
      S.quad(W2(a + 0.2, y + bh * 0.35, d + 0.02), W2(b - 0.2, y + bh * 0.35, d + 0.02), W2(b - 0.2, y + bh - 0.2, d + 0.02), W2(a + 0.2, y + bh - 0.2, d + 0.02), w.out, dark, w.sh, MAT.timber);
      S.ink(W2(a, y + bh * 0.33, d + 0.03), W2(b, y + bh * 0.33, d + 0.03), 'fine');
      if (near) { for (let u = a + 0.3; u < b; u += 0.3) S.ink(W2(u, y + bh * 0.35, d + 0.03), W2(u, y + bh - 0.2, d + 0.03), 'fine'); for (let v = y + bh * 0.35 + 0.3; v < y + bh - 0.2; v += 0.3) S.ink(W2(a + 0.2, v, d + 0.03), W2(b - 0.2, v, d + 0.03), 'fine'); }
    }
  }
  /** Timber framing on the upper floors: posts, a rail under and over the windows, a brace at each end. */
  function timber(w, jt, wallTop, sparse) {   // sparse: a side wall far off, every other post and no braces (the frames were over half of Paris)
    const c = ink3(style.frame.c), T = 0.17, L = 0.035;
    if (w.len < 2) return;
    for (let f = 1; f < floors; f++) {
      const o = jt * f + L, ya = groundY + f * F, yb = Math.min(wallTop, ya + F), k = Math.max(2, Math.round(w.len / 1.8));
      const strip = (s0, s1, y0, y1) => wQuad(w, Math.max(0, s0), Math.min(w.len, s1), y0, y1, o, c, MAT.timber);
      strip(0, w.len, ya, ya + 0.22);
      if (f === floors - 1) strip(0, w.len, yb - 0.2, yb);
      for (let j = 0; j <= k; j += sparse && j + 1 < k ? 2 : 1) { const s = Math.min(w.len - T, (w.len * j) / k - (j ? T / 2 : 0)); strip(s, s + T, ya + 0.22, yb); }
      if (sparse) continue;
      const bay = w.len / k;
      for (const [s0, s1] of [[T, bay], [w.len - T, w.len - bay]]) {
        const e = Math.sign(s1 - s0) * 0.2;
        S.quad(w.at(s0, ya + 0.22, o), w.at(s0 + e, ya + 0.22, o), w.at(s1, yb - 0.2, o), w.at(s1 - e, yb - 0.2, o), w.out, c, w.sh, MAT.timber);
      }
    }
  }

  /** The framing of a gable: a tie beam, posts up to the slope, a collar beam half way, and the rafters along its edge. */
  function gableTimber(w, o, prof, y0) {
    const c = ink3(style.frame.c), T = 0.17, line = [...prof].sort((a, b) => a[0] - b[0]);
    const under = (s) => { for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]]; if (s <= b[0]) return b[0] - a[0] < 1e-6 ? b[1] : a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]); } return y0; };
    const quad = (s0, s1, l0, l1, h0, h1) => S.quad(w.at(s0, l0, o), w.at(s1, l1, o), w.at(s1, h1, o), w.at(s0, h0, o), w.out, c, w.sh, MAT.timber);
    const peak = Math.max(...line.map((p) => p[1])) - y0;
    const from = line[0][0], len = line.at(-1)[0] - from;
    if (len < 3 || peak < 1.2) return;
    quad(from, from + len, y0, y0, y0 + 0.2, y0 + 0.2);
    for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]]; if (b[0] - a[0] > 0.3) quad(a[0], b[0], Math.max(y0, a[1] - 0.3), Math.max(y0, b[1] - 0.3), a[1], b[1]); }
    const k = 2 * Math.max(1, Math.round(len / 3.6));
    for (let j = 1; j < k; j++) { const s = from + (len * j) / k; quad(s - T / 2, s + T / 2, y0 + 0.2, y0 + 0.2, under(s - T / 2), under(s + T / 2)); }
    for (const y of peak > 5 ? [y0 + peak * 0.33, y0 + peak * 0.66] : [y0 + peak * 0.48]) {
      let a = null, b = null;
      for (let j = 0; j <= 60; j++) { const s = from + (len * j) / 60; if (under(s) > y + 0.2) { a ??= s; b = s; } }
      if (a !== null && b - a > 0.6) quad(a, b, y, y, y + T, y + T);
    }
  }

  /** The joints of a coping, across the top of a parapet. */
  function coping(a, b, a2, b2, y) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.floor(L / roof.coping);
    for (let j = 1; j < k; j++) { const t = (j + (rw() - 0.5) * 0.3) / k; S.ink([a[0] + (b[0] - a[0]) * t, y + 0.02, a[1] + (b[1] - a[1]) * t], [a2[0] + (b2[0] - a2[0]) * t, y + 0.02, a2[1] + (b2[1] - a2[1]) * t], 'hair'); }
  }

  // ---- roofs ----------------------------------------------------------------------------------------------
  const tf = roofCol;
  if (plan) {
    const off = jetty;
    for (const { part, edges, faces } of planParts) {
      for (const face of faces.faces) {
        const pts = face.ring.map((p) => {
          let [x, z] = [p.x, p.z];
          return [x, top + p.d * tan + 0.02, z];
        });
        // the street side of a jettied house: its roof follows the top floor out
        if (off) for (const p of pts) { const s = (p[0] - sw.at(0, 0)[0]) * sw.out[0] + (p[2] - sw.at(0, 0)[2]) * sw.out[2]; if (s > -0.3) { p[0] += sw.out[0] * off; p[2] += sw.out[2] * off; } }
        if (pts.length < 3) continue;
        const labels = face.ring.map((p) => p.label);
        // its eave: the longest outline edge that lies level (a corner can stand twice in the ring: an edge without length, and the tiles lost their courses)
        const run = (k) => { const p = pts[k], q = pts[(k + 1) % pts.length]; return Math.hypot(q[0] - p[0], q[2] - p[2]); };
        const level = (k) => Math.abs(pts[k][1] - pts[(k + 1) % pts.length][1]) < 0.03 * run(k) + 0.01;
        const own = labels.map((l, k) => k).filter((k) => labels[k].startsWith('P')), flat = own.filter(level).filter((k) => run(k) > 0.2);
        const e0 = Math.max(0, (flat.length ? flat : own).reduce((best, k) => (best < 0 || run(k) > run(best) ? k : best), -1));
        const a = pts[e0], b = pts[(e0 + 1) % pts.length], inner = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);
        const fr = slopeFrame(a, b, inner);
        S.fan(pts, UP, tf, 0, MAT.roof, pts.map((p) => fr.uv(p)));
        pts.forEach((p, k) => {
          const q = pts[(k + 1) % pts.length], l = labels[k];
          const outline = l.startsWith('P');
          if (outline) {
            const lotE = part.src[Number(l.slice(1))];
            if (lotE < 0) return;
            const eave = k === e0;
            S.ink(p, q, eave && free(lotE) ? (lotE === street ? 'eave' : 'side') : 'side');
            if (eave && free(lotE)) {
              if (wantEaves) placeEaveUnits(pieces.eave, p, q, inner, dim(tf, 1.03));
              // the shaded underside of the overhang
              const w = walls[lotE], o = edges[Number(l.slice(1))].over;
              // the rafters' ends under a deep eave, right under its boards
              if (roof.brackets && near && o > 0.3) for (let u = 0.4, y = Math.min(p[1], q[1]) - 0.13, oj = lotE === street ? off : 0; u < w.len - 0.3; u += 0.9) { place(pieces.box, w.at(u, y, oj + o * 0.42), w.dir.map((v) => v * 0.13), [0, 0.16, 0], w.out.map((v) => v * o * 0.8), ink3(roof.brackets)); S.ink(w.at(u, y - 0.08, oj), w.at(u, y - 0.08, oj + o * 0.8), 'fine'); }
              if (o > 0.3) { const y = Math.min(p[1], q[1]) - 0.03, oj = lotE === street ? off : 0; S.quad(w.at(0, y, oj), w.at(w.len, y, oj), w.at(w.len, y, oj + o), w.at(0, y, oj + o), [0, -1, 0], dim('#b08a63', 0.9), 1, MAT.timber); if (near) for (let s = 0.4; s < w.len; s += 0.9) S.ink(w.at(s, y - 0.02, oj), w.at(s, y - 0.02, oj + o), 'fine'); }
            }
          } else if (near) {
            // near, a ridge or a hip is a run of cover tiles, each its own piece, with the pen down both its sides (roof-look.js)
            if (+l.slice(1) > face.edge) placeImbrexRun(pieces.imbrex, p, q, tf, Math.abs(p[1] - q[1]) < 0.05 ? RIDGE_R : COVER_R);
          } else S.ink(p, q, 'ridge');
        });
      }
    }
  } else if (courtOn) {
    const c = [cx, cz], inner = poly.map((p) => scaleTo(p, c, courtK));
    const hy = top, wy = tiled ? top - Math.min(1.6, (1 - courtK) * Math.min(width, depth) * 0.5 * 0.3) : top;
    const inW = inner.map((p, i) => wallOf(p, inner[(i + 1) % n], i, -sign));
    // the eaves' corner: where the two overhangs meet, one point for both slopes (each wall's own left a crack down the hip)
    const eave = (i) => {
      const u = walls[(i + n - 1) % n], w = walls[i], a = over(u.i, 0.25), b = over(i, 0.25), dot = u.out[0] * w.out[0] + u.out[2] * w.out[2], k = 1 - dot * dot;
      if (k < 0.05) return w.at(0, hy + 0.1, b);
      const p = (a - b * dot) / k, q = (b - a * dot) / k;
      return [poly[i][0] + u.out[0] * p + w.out[0] * q, hy + 0.1, poly[i][1] + u.out[2] * p + w.out[2] * q];
    };
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, A = [poly[i][0], hy, poly[i][1]], B = [poly[j][0], hy, poly[j][1]], C = [inner[j][0], wy, inner[j][1]], Dd = [inner[i][0], wy, inner[i][1]];
      if (tiled) {
        const o = over(i, 0.25), w = walls[i], A2 = eave(i), B2 = eave(j), fr = slopeFrame(Dd, C, A2);
        S.fan([Dd, C, B2, A2], UP, tf, 0, MAT.roof, [Dd, C, B2, A2].map((p) => fr.uv(p)));
        S.ink(A2, B2, i === street ? 'eave' : 'side'); S.ink(A2, Dd, 'ridge'); S.ink(C, Dd, 'side');
      } else {
        S.quad(A, B, C, Dd, UP, roofCol);
        // the outer parapet's lip and inner face
        const q = 1 - (roof.lip ?? 0.5) / Math.max(3, Math.min(width, depth) / 2), pt = top + parapet, a = scaleTo(poly[i], c, q), b = scaleTo(poly[j], c, q);
        S.quad([poly[i][0], pt, poly[i][1]], [poly[j][0], pt, poly[j][1]], [b[0], pt, b[1]], [a[0], pt, a[1]], UP, dim(wall, 1.03));
        S.quad([a[0], hy, a[1]], [b[0], hy, b[1]], [b[0], pt, b[1]], [a[0], pt, a[1]], [c[0] - (a[0] + b[0]) / 2, 0, c[1] - (a[1] + b[1]) / 2], dim(wall, 0.9), 0.3);
        if (near) { S.ink([a[0], pt, a[1]], [b[0], pt, b[1]], 'fine'); if (roof.coping) coping(poly[i], poly[j], a, b, pt); }
        S.ink([C[0], wy + 0.5, C[2]], [Dd[0], wy + 0.5, Dd[2]], 'frame'); }
      // the court's own walls, with a gallery of openings
      const w = inW[i], ct = tiled ? wy : wy + 0.5;
      S.quad(w.at(0, groundY - 0.3), w.at(w.len, groundY - 0.3), w.at(w.len, ct), w.at(0, ct), w.out, dim(wall, 0.98), 0.35);
      if (!tiled) S.quad(w.at(0, wy, 0), w.at(w.len, wy, 0), w.at(w.len, wy + 0.5, 0), w.at(0, wy + 0.5, 0), w.out.map((v) => -v), wall, 0.2);
      if (near && w.len > 2) for (let f = 0; f < floors; f++) { const k = Math.max(1, Math.floor(w.len / 2.1)); for (let b = 0; b < k; b++) paintOpening(S, w, (w.len * (b + 0.5)) / k, groundY + f * F + 0.15, { shape: style.door.shape, width: 1.2, height: Math.min(2.3, F - 0.8), colour: style.window.c, door: true, cls: 'fine' }); }
    }
    S.fan(inner.map((p) => [p[0], groundY + 0.06, p[1]]), UP, style.court.floor, 0.4);
    if (style.court.pool) S.fan(poly.map((p) => scaleTo(p, c, courtK * 0.35)).map((p) => [p[0], groundY + 0.09, p[1]]), UP, style.court.pool, 0.1);
    else if (courtTree) { const k = 0.7 + spot[3] * 0.5; place(pieces.smallTree, [cx, groundY, cz], [k, 0, 0], [0, k, 0], [0, 0, k], WHITE); }
    features.push('court');
  } else {
    // a flat roof behind its parapet
    const pt = top + parapet, o = jetty;
    const ring = poly.map((p, i) => { const onS = o && (i === street || i === (street + 1) % n); return onS ? [p[0] + sw.out[0] * o, p[1] + sw.out[2] * o] : p; });
    for (const part of splitConvex(ring)) S.fan(part.pts.map((p) => [p[0], top, p[1]]), UP, roofCol);
    if (n === 4) {
      // the parapet has a thickness: an inner face and a lip
      const c = [cx, cz], k = 1 - (roof.lip ?? 0.5) / Math.max(3, Math.min(width, depth) / 2), inn = ring.map((p) => scaleTo(p, c, k));
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        S.quad([ring[i][0], pt, ring[i][1]], [ring[j][0], pt, ring[j][1]], [inn[j][0], pt, inn[j][1]], [inn[i][0], pt, inn[i][1]], UP, dim(wall, 1.03));
        S.quad([inn[i][0], top, inn[i][1]], [inn[j][0], top, inn[j][1]], [inn[j][0], pt, inn[j][1]], [inn[i][0], pt, inn[i][1]], [c[0] - (inn[i][0] + inn[j][0]) / 2, 0, c[1] - (inn[i][1] + inn[j][1]) / 2], dim(wall, 0.9), 0.3);
        if (near) S.ink([inn[i][0], pt, inn[i][1]], [inn[j][0], pt, inn[j][1]], 'fine');
        if (near && roof.coping) coping(ring[i], ring[j], inn[i], inn[j], pt);
      }
    } else for (let i = 0; i < n; i++) { const w = walls[i]; S.quad(w.at(0, top), w.at(w.len, top), w.at(w.len, pt), w.at(0, pt), w.out.map((v) => -v), dim(wall, 0.9), 0.3); }
  }

  // ---- what stands on the roof ------------------------------------------------------------------------------
  const dir = [sw.dir[0], sw.dir[2]], inn = [-sw.out[0], -sw.out[2]];
  const at = (u, v) => { const p = sw.at(u * sw.len, 0); return [p[0] + inn[0] * v * depth, p[2] + inn[1] * v * depth]; };
  /** An upright box on the roof: u along the street 0..1, v back from it 0..1. */
  const hut = (u, v, w0, d0, ya, yb, c, o = {}) => {
    const p = at(u, v), a = w0 / 2, b = d0 / 2;
    const q = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([s, t]) => [p[0] + dir[0] * s + inn[0] * t, p[1] + dir[1] * s + inn[1] * t]);
    const lift = o.lift ?? 0;   // the back edge this much higher: a windcatcher's lid
    const h = [yb, yb, yb + lift, yb + lift];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, mx = (q[i][0] + q[j][0]) / 2 - p[0], mz = (q[i][1] + q[j][1]) / 2 - p[1];
      S.quad([q[i][0], ya, q[i][1]], [q[j][0], ya, q[j][1]], [q[j][0], h[j], q[j][1]], [q[i][0], h[i], q[i][1]], [mx, 0, mz], c, i === 1 || i === 2 ? 0.25 : 0, o.mat);
      S.ink([q[i][0], ya, q[i][1]], [q[i][0], h[i], q[i][1]], 'fine');
      S.ink([q[i][0], h[i], q[i][1]], [q[j][0], h[j], q[j][1]], 'corner');
    }
    if (o.mouth) {   // the scoop's open side, under the high edge of its hood
      const [a2, b2] = [q[2], q[3]], n = [inn[0] * 0.04, inn[1] * 0.04], M = (t, y) => [a2[0] + (b2[0] - a2[0]) * t + n[0], y, a2[1] + (b2[1] - a2[1]) * t + n[1]];
      S.quad(M(0.12, ya + 0.7), M(0.88, ya + 0.7), M(0.88, h[2] - 0.18), M(0.12, h[2] - 0.18), [inn[0], 0, inn[1]], '#6a4d38', 0.4);
      if (near) for (let t = 0.27; t < 0.8; t += 0.15) S.ink(M(t, ya + 0.7), M(t, h[2] - 0.18), 'hair');
    }
    if (!o.open) S.fan(q.map((r, i) => [r[0], h[i], r[1]]), UP, o.tc ?? dim(c, 1.04), 0, o.roof ? MAT.roof : MAT.plaster);
    return { p, q };
  };
  // the roof surface over a point: for what pierces a tiled roof, start well inside it
  const small = Math.min(width, depth) < 4.2;
  const roofBase = plan ? top - 0.3 : top;
  const ridgeUp = plan ? Math.max(...plan.map((p) => p.faces.maxD)) * tan : 0;
  if (upper && !courtOn && !small) {
    const w0 = Math.min(width - 1.4, Math.max(2.6, width * (0.45 + upperSize * 0.6))), d0 = Math.min(depth - 1.4, Math.max(2.6, depth * upperSize));
    const u = 0.5 + (upperSide - 0.5) * Math.max(0, 1 - w0 / width) * 0.9, h = F * 0.8;
    const r = hut(u, 0.93 - d0 / depth / 2, w0, d0, top, top + h + 0.4, wall, { tc: roofCol });
    const fw = wallOf(r.q[0], r.q[1], street, 1);
    if (fw.out[0] * sw.out[0] + fw.out[2] * sw.out[2] < 0) { fw.out = fw.out.map((v) => -v); const f0 = fw.at; fw.at = (s, y, o = 0) => f0(s, y, -o); }
    paintOpening(S, fw, w0 / 2, top + 0.05, { shape: style.door.shape, width: 0.9, height: 1.8, colour: style.window.c, door: true });
  }
  if (X.windcatch && !tiled && !small) { const u = 0.15 + spot[0] * 0.7; const z = style.catcher ?? 2.2; hut(u, courtOn ? 0.12 : 0.2 + spot[1] * 0.3, z, z, top, top + z * 0.45, '#c99b6a', { lift: z * 0.77, tc: '#b98d60', mouth: true }); features.push('windcatcher'); }
  if (X.badgir && !tiled && !small && !lot.back) {
    const u = 0.2 + spot[0] * 0.6, v = courtOn ? 0.86 : 0.6, h = 4.2 + spot[1] * 2, r = hut(u, v, 2.2, 2.2, top, top + h, wall);
    for (let i = 0; i < 4; i++) { const a = r.q[i], b = r.q[(i + 1) % 4], w = wallOf(a, b, street, 1); if ((r.p[0] - a[0]) * w.out[0] + (r.p[1] - a[1]) * w.out[2] > 0) { w.out = w.out.map((x) => -x); const f0 = w.at; w.at = (s, y, o = 0) => f0(s, y, -o); } for (let k = 0; k < (near ? 3 : 1); k++) { const ww = near ? 0.38 : 1.5; paintOpening(S, w, near ? 0.5 + k * 0.6 : 1.1, top + h - 2.1, { shape: 'rect', width: ww, height: 1.6, colour: style.window.c, door: true, inked: !!near }); } }
    features.push('badgir');
  }
  if (X.dome && !tiled && !small) {
    const k = courtOn ? 2 : Math.min(3, Math.max(1, Math.floor(width / 4))), r = courtOn ? Math.min(width, depth) * (1 - courtK) * 0.2 : Math.min(2.0, width / k / 2.6, depth / 4);
    if (r > 0.7) for (let i = 0; i < k; i++) {
      const p = at((i + 0.5) / k, courtOn ? (1 - courtK) * 0.25 : 0.5), N = near ? 10 : 6, M = 3, R = [];
      for (let a = 0; a <= M; a++) { const t = (a / M) * Math.PI * 0.5; R.push(Array.from({ length: N }, (_, q) => { const f = (q / N) * 2 * Math.PI; return [p[0] + Math.cos(f) * r * Math.cos(t), top + r * 0.75 * Math.sin(t), p[1] + Math.sin(f) * r * Math.cos(t)]; })); }
      for (let a = 0; a < M; a++) for (let q = 0; q < N; q++) { const q2 = (q + 1) % N; S.quad(R[a][q], R[a][q2], R[a + 1][q2], R[a + 1][q], [(R[a][q][0] + R[a][q2][0]) / 2 - p[0], 0.3 * (a + 0.3), (R[a][q][2] + R[a][q2][2]) / 2 - p[1]], dim(roofCol, 1.05)); }
      S.loop(R[0], 'fine'); for (let q = 0; q < N; q += 2) { S.ink(R[0][q], R[1][q], 'fine'); if (near) S.ink(R[1][q], R[2][q], 'fine'); }
    }
  }
  if (X.funnel && plan && !lot.back) {
    // the flared chimney pot of Venice: a shaft on the wall top and an upturned cone
    const u = 0.12 + spot[0] * 0.76, v = 0.12, y1 = top + ridgeUp * 0.35 + 1.3 + spot[1] * 0.9, p = at(u, v), brick = style.patch?.c ?? wall, cap = '#f7ecdc';
    hut(u, v, 0.8, 0.8, roofBase, y1, brick);
    const N = near ? 8 : 5, lo = [], hi = [];
    for (let q = 0; q < N; q++) { const f = (q / N) * 2 * Math.PI; lo.push([p[0] + Math.cos(f) * 0.5, y1, p[1] + Math.sin(f) * 0.5]); hi.push([p[0] + Math.cos(f) * 0.95, y1 + 1.15, p[1] + Math.sin(f) * 0.95]); }
    for (let q = 0; q < N; q++) { const q2 = (q + 1) % N; S.quad(lo[q], lo[q2], hi[q2], hi[q], [lo[q][0] + lo[q2][0] - 2 * p[0], -0.1, lo[q][2] + lo[q2][2] - 2 * p[1]], cap, q % 2 ? 0.2 : 0); if (near || q % 2 === 0) S.ink(lo[q], hi[q], 'fine'); }
    S.fan(hi, UP, LINE, 0.6); S.loop(hi, 'side'); S.loop(lo, 'fine');
    features.push('chimney');
  }
  if (X.stack && plan) {
    const v = 0.35 + spot[1] * 0.3;
    // by a side wall, but always over the house itself: on a skew lot 9% in from the corner of its box hung in the air
    const over = (s) => [[-0.6, -0.8], [0.6, -0.8], [0.6, 0.8], [-0.6, 0.8]].every(([a, b]) => {
      const c = at(s, v), x = c[0] + dir[0] * a + inn[0] * b, z = c[1] + dir[1] * a + inn[1] * b;
      let hit = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > z) !== (poly[j][1] > z) && x < ((poly[j][0] - poly[i][0]) * (z - poly[i][1])) / (poly[j][1] - poly[i][1]) + poly[i][0]) hit = !hit;
      return hit;
    });
    let side = spot[0] < 0.5 ? 0.09 : 0.91;
    for (let k = 0; k < 6 && !over(side); k++) side += (0.5 - side) * 0.3;
    const h = top + ridgeUp + 0.9 + spot[2] * 0.8;
    hut(side, v, 0.75, 1.2, roofBase, h, X.stackC ?? dim('#e0b794', 0.97));
    if (near) for (const d of [-0.28, 0.28]) hut(side, v + d / depth, 0.34, 0.34, h, h + 0.45, '#cf8460');
    features.push('chimney');
  }
  if (X.altana && plan && !lot.back && !small) {
    // a timber deck on posts over the ridge
    const y = top + ridgeUp + 0.9, w0 = Math.min(3.6, width - 1), d0 = 2.4, c = ink3('#b98a5c'), a = w0 / 2, b = d0 / 2, p = at(0.5, 0.5);
    const q = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([s, t]) => [p[0] + dir[0] * s + inn[0] * t, y, p[1] + dir[1] * s + inn[1] * t]);
    S.fan(q, UP, c, 0, MAT.timber); S.fan(q, [0, -1, 0], dim(c, 0.7), 0.5, MAT.timber); S.loop(q, 'side');
    const r = q.map((v) => [v[0], v[1] + 0.95, v[2]]); S.loop(r, 'fine');
    q.forEach((v, i) => S.ink([v[0], top, v[2]], r[i], 'fine'));
  }
  if (X.tower && !small && !lot.back && !courtOn) {
    const w0 = Math.min(5, width * 0.7), h = top + ridgeUp + F * (2 + spot[2] * 2.5), r = hut(0.5, 0.5, w0, Math.min(w0, depth * 0.7), roofBase, h, dim(style.towerC ?? (baseOn ? base : wall), 0.95 + spot[3] * 0.07), { tc: roofCol, mat: MAT.stone });
    for (let i = 0; i < 4; i++) { const a = r.q[i], b = r.q[(i + 1) % 4], w = wallOf(a, b, street, 1); if ((r.p[0] - a[0]) * w.out[0] + (r.p[1] - a[1]) * w.out[2] > 0) { w.out = w.out.map((x) => -x); const f0 = w.at; w.at = (s, y, o = 0) => f0(s, y, -o); } for (let y = h - 2.6; y > top + ridgeUp + 0.5; y -= F * 1.3) paintOpening(S, w, w.len / 2, y, { shape: style.window.shape, width: style.window.w * 0.8, height: style.window.h * 0.8, colour: style.window.c, inked: !!near, door: true }); }
    features.push('tower');
  }
  if (X.dormer && plan && roof.gable !== 'street' && !small) hut(0.5, 0.18, 1.4, 2, top, top + 1.9, wall, { tc: roofCol });
  if (X.mat && !features.includes('windcatcher') && !tiled && !small) {
    // a reed mat on four poles; on a house round a court it stands on the strip along the street
    const strip = (depth * (1 - courtK)) / 2, c = ink3('#dcc089'), y = top + 2.2, p = at(0.3 + spot[2] * 0.4, courtOn ? (1 - courtK) / 4 : 0.28);
    const a = Math.min(courtOn ? 2.4 : 1.7, width / 3), b = courtOn ? Math.min(1.4, strip / 2 - 0.7) : Math.min(1.4, depth / 4);
    if (b > 0.6) {
    const q = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([s, t]) => [p[0] + dir[0] * s + inn[0] * t, y, p[1] + dir[1] * s + inn[1] * t]);
    S.fan(q, UP, c); S.fan(q, [0, -1, 0], dim(c, 0.8), 0.4); S.loop(q, 'fine'); for (const v of q) S.ink(v, [v[0], top, v[2]], 'fine');
    if (near) for (let k = 1; k < 5; k++) { const t = k / 5, l = (i, j) => q[i].map((e, h) => e + (q[j][h] - e) * t + (h === 1 ? 0.02 : 0)); S.ink(l(0, 1), l(3, 2), 'hair'); }   // the reeds
    features.push('mat');
    }
  }
  if (X.cistern && !tiled && !courtOn && !small) hut(0.7, 0.6, 1.0, 1.0, top, top + 0.7, dim(wall, 0.96), { tc: '#8f7862' });
  if (X.pots && near && free(street) && sw.len > 4 && clearAt(street, groundY)) for (let m = 0; m < (style.jars ?? 1); m++) {
    const k = 0.9 - 0.12 * (m % 3), p = sw.at(sw.len - 0.7 - m * 0.62, groundY, m % 3 === 1 ? 0.8 : 0.45);
    place(pieces.amphora, p, [k, 0, 0], [0, k, 0], [0, 0, k], { r: 1.12, g: 1.5, b: 1.7 });   // pale clay (the piece's own colour is a dark red)
    for (const [r, h] of [[0.13, 0.62], [0.17, 0.42]]) for (let i = 0; i < 8; i++) { const c = (j) => [p[0] + Math.cos((j * Math.PI) / 4) * r * k, p[1] + h * k, p[2] + Math.sin((j * Math.PI) / 4) * r * k]; S.ink(c(i), c(i + 1), 'hair'); }
  }

  return S.finish({ type: lot.type ?? 'house', openings, features, windows: openings.filter((o) => o.kind === 'window').length, pieces, top: top + ridgeUp });
}
