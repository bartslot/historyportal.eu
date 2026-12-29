import { lotMetrics, seeded, PARTY_OVER } from './house-kit.js';
import { SUN } from './palette.js';
import { MAT } from './wash-material.js';
import { splitConvex, roofFaces, wallProfile } from './roof-plan.js';
import { pointIn, roofWalls, roofReach } from './no-overlap.js';
import { slopeFrame, placeEaveUnits, placeImbrexRun, RIDGE_R, COVER_R } from './pieces/roofs.js';
import { placeBalcony } from './pieces/facades.js';
import { place } from './pieces/geometry.js';
import { COURSES, detailOf } from './detail-marks.js';
import { createSolid, crackLines, dripLines, paintOpening, emptyPieces, ink3, dim, UP } from './solid.js';
import { overK, ownStream, agedRoof, sagPieces, sagShares } from './hand.js';
import { clothUv } from './piece-look.js';

// where the sun stands over the ground (x east, z south), and how long a shadow it throws for a metre of wall
const SUN_AT = [Math.sin((SUN.azimuth * Math.PI) / 180), -Math.cos((SUN.azimuth * Math.PI) / 180)], SHADOW_K = 1 / Math.tan((SUN.altitude * Math.PI) / 180);

// A house of any town but Rome, from the town's style profile (styles.js). The same lot in, the same record out as
// buildHouse (house-kit.js), so the street scene packs, culls, inks and dresses it alike. Every choice is drawn before
// anything is built, so the near and the far version of a house are the same house.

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
  const roofPick = dim(pick(tiled && roof.tc ? roof.tc : roof.c), 0.94 + rand() * 0.1);
  const roofCol = tiled ? agedRoof(roofPick, ownStream(lot.seed, 29)()) : roofPick;
  const pitchPlain = (roof.pitch?.[0] ?? 16) + rand() * ((roof.pitch?.[1] ?? 22) - (roof.pitch?.[0] ?? 16));
  const hip = rand() < (roof.hip ?? 0.2) || lot.roof === 'hip';
  const parapet = ((roof.parapet?.[0] ?? 0.6) + rand() * ((roof.parapet?.[1] ?? 1) - (roof.parapet?.[0] ?? 0.6))) * (0.62 + 0.75 * ownStream(lot.seed, 31)());   // round 4: low ones and high ones
  const upper = !tiled && rand() < (roof.steps ?? 0);
  const upperSide = rand(), upperSize = 0.32 + rand() * 0.22;
  const courtOn = style.court && rand() < style.court.share && area >= style.court.min && n === 4 && Math.min(width, depth) >= 8 && !lot.back && (lot.podium ?? 0) < 2.5;
  const courtTree = rand() < (style.court?.tree ?? 0), courtK = (style.court?.open?.[0] ?? 0.34) + rand() * ((style.court?.open?.[1] ?? 0.44) - (style.court?.open?.[0] ?? 0.34));
  const X = {};
  for (const k of ['windcatch', 'badgir', 'funnel', 'stack', 'mashrabiya', 'balcony', 'altana', 'dormer', 'dome', 'mat', 'tower', 'loggia', 'saw', 'beams', 'cistern', 'pots']) X[k] = has(k);
  if (lot.plain) X.tower = false;   // plan-src `plain`: a tower here would stand before the town's first view
  const doorAt = 0.25 + rand() * 0.5, spot = [rand(), rand(), rand(), rand()], awn = [rand(), rand()], hv = (rand() - 0.5) * 0.7;
  const rw = seeded(((lot.seed ?? 1) ^ 0x3c1d7) >>> 0);     // windows left blank: their own stream
  const rp = seeded(((lot.seed ?? 1) ^ 0x5b2e9) >>> 0);     // the near house's extra pen strokes: theirs, so near and far keep the same windows

  // round 4: neighbours differ (hand.js ownStream): the height of the walls, the pitch, the age of the tiles, the size and spacing of the
  // windows, the parapet, where the court lies in the house and what grows in it, a room built up over the roof
  const rh = ownStream(lot.seed, 23), h = Array.from({ length: 24 }, () => rh()), low = (roof.pitch?.[1] ?? 22) <= 30;
  const lift = h[0] ** 1.2 * (floors > 1 ? 0.8 : 0.4) * (style.roof.plain ? 1.3 : 1);
  const WIN = { ...style.window, w: style.window.w * (0.84 + 0.3 * h[1]), h: style.window.h * (0.86 + 0.24 * h[2]), bay: style.window.bay * (0.86 + 0.36 * h[3]) };
  const S = createSolid(groundY, { podium: lot.podium ?? 0, deep: Math.max(0, lot.deep ?? 0) });
  const pieces = emptyPieces(), openings = [], features = [];
  const pitchDeg = pitchPlain + (low ? 4.5 : 9) * (h[4] - 0.45), gable = !low && roof.gable === 'street' && h[5] < 0.34 && (lot.floors | 0) > 1 ? 'side' : roof.gable;   // a steep-roofed town: most gables to the street, one house in three its eaves
  const top = groundY + floors * F + (floors > 1 ? hv : hv * 0.4) + lift;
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
  let out = (lot.jut ?? Infinity) - (style.roof.verge ?? style.roof.over ?? 0);   // no-overlap.js jutRoom
  // and at a skew corner no further than the next house's own line (a hand's breadth over it does not show)
  if (style.jetty && lot.beside?.length) for (const { a, n: m } of roofWalls(sign > 0 ? poly : [...poly].reverse(), lot.beside, roofReach(style))) for (const s of [0, sw.len]) {
    const p = sw.at(s, 0), v = -(sw.out[0] * m[0] + sw.out[2] * m[1]);
    if (v > 0.02) out = Math.min(out, ((p[0] - a[0]) * m[0] + (p[2] - a[1]) * m[1] + 0.12) / v);
  }
  const room = Math.min(style.jetty ?? 0, out / Math.max(1, floors - 1));
  const jet = style.jetty && floors > 1 && clearAt(street, groundY + 2) && (lot.clear?.[street] === undefined) && sw.len > 3 && room > 0.1 ? room : 0;
  const jetty = jet * (floors - 1);
  // look army r1, shape (hand.js overK): each free eave overhangs by its own amount
  const over = (i, want) => (!free(i) ? Math.min(want, 0) : lot.clear?.[i] !== undefined ? Math.min(want, PARTY_OVER) : want * overK(lot.seed, i));

  const vergeOut = tiled && gable === 'street' && !shared.has(street) ? over(street, roof.verge ?? roof.over ?? 0) : 0;   // the gable's roof stands out over the street
  // round 6: right by the eye the timbers are beams of their own that stand proud of the plaster, with the pen round each, joists under
  // every floor that steps out and boards along the gable; an instanced box each, no geometry
  const heavy = near && opts.eaves !== false && style.frame?.beams;
  /** A beam from p to q ([along the wall, up]), h high across its run, d thick, its back on the wall o out. */
  const beam = (w, p, q, h, o, d = 0.11, c = ink3(style.frame.c)) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6, u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], k = 0.92 + 0.16 * rp();
    place(pieces.box, w.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, o + d / 2), [w.dir[0] * u[0] * L, u[1] * L, w.dir[2] * u[0] * L], [-w.dir[0] * u[1] * h, u[0] * h, -w.dir[2] * u[1] * h], w.out.map((v) => v * d), { r: c.r * k, g: c.g * k, b: c.b * k });
  };
  // ---- walls -----------------------------------------------------------------------------------------------
  const rh2 = (k) => h[(k * 7 + 3) % 24];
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
          if (gable === 'street') return !across;
          return across || (hip && free(q));
        }
        return free(q);
      };
      let edges = part.pts.map((_, e) => { const q = lotEdge(e), ev = eaveSide(e); return { eave: ev, over: q < 0 ? 0 : ev ? over(q, roof.over) : over(q, gable === 'street' ? (q === street ? roof.verge : null) ?? roof.over : low ? 0.15 : 0.22) }; });
      // at a sharp corner two eaves meet far out: the tip of a roof stuck out of the wall behind it, over the street. Not over TIP_M
      part.pts.forEach((p, e) => {
        const n = part.pts.length, a = part.pts[(e + n - 1) % n], b = part.pts[(e + 1) % n], u = [a[0] - p[0], a[1] - p[1]], w = [b[0] - p[0], b[1] - p[1]];
        const half = Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w) || 1)))) / 2;
        for (const g of [edges[(e + n - 1) % n], edges[e]]) if (g.over > TIP_M * Math.sin(half)) g.over = TIP_M * Math.sin(half);
      });
      if (!edges.some((e) => e.eave)) edges = edges.map((e, i2) => ({ ...e, eave: lotEdge(i2) >= 0 }));
      if (!edges.some((e) => e.eave)) edges = edges.map((e) => ({ ...e, eave: true }));
      // round 6: a steep roof with one eave only would be a lean-to as high as the house: the wall across from it gets one too
      if (!low && edges.filter((e) => e.eave).length === 1) {
        const nrm = (e) => { const p = part.pts[e], q = part.pts[(e + 1) % k], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l, l]; };
        const f = nrm(edges.findIndex((e) => e.eave));
        const far = edges.map((_, e) => { const u = nrm(e); return u[2] < 1.5 ? 1 : u[0] * f[0] + u[1] * f[1]; }), best = far.indexOf(Math.min(...far));
        if (far[best] < -0.3) edges = edges.map((e, j) => (j === best ? { ...e, eave: true } : e));
      }
      return { part, edges, faces: roofFaces(part.pts, edges, null, lot.beside?.length ? roofWalls(part.pts, lot.beside, roofReach(style)) : null) };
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
  const deepBy = Math.max(0, (roof.over ?? 0) - 0.45) + (roof.shade ?? 0), BAND = 1.0 + deepBy;
  const wallUp = (w, ya, yb, o, c, eave) => {
    const y = eave && yb - ya > BAND + 0.3 ? yb - BAND : yb, cap = near && y === yb && yb - ya > 1.5 && sagPieces(w.len) > 1;
    wQuad(w, 0, w.len, ya, cap ? yb - 0.9 : y, o, c);
    // round 4: near, the top of a long wall in pieces that dip and rise with its eave (or its parapet), a finger in front of the wall,
    // which runs on up behind them
    const k = near ? sagPieces(w.len) : 1, q = k > 1 ? o + 0.012 : o;
    if (k > 1) wQuad(w, 0, w.len, y < yb ? y : Math.max(ya, yb - 0.9), yb - 0.3, o, c);
    if (y < yb) for (let j = 0; j < k; j++) { const s0 = (w.len * j) / k, s1 = (w.len * (j + 1)) / k; S.quad(w.at(s0, y, q), w.at(s1, y, q), w.at(s1, yb, q), w.at(s0, yb, q), w.out, c, w.sh, MAT.band, [[s0, 1], [s1, 1], [s1, -deepBy], [s0, -deepBy]]); }
    else if (k > 1) for (let j = 0; j < k; j++) wQuad(w, (w.len * j) / k, (w.len * (j + 1)) / k, yb - 0.9, yb, q, c);
  };
  const marks = detailOf(style), rc = seeded(((lot.seed ?? 1) ^ 0x7e11d) >>> 0);   // near: cracks and rain, their own stream
  const scratch = (w, lines, o) => { for (const [p, q] of lines) if (Math.min(p[0], q[0]) > -0.01 && Math.max(p[0], q[0]) < w.len + 0.01 && Math.min(p[1], q[1]) > groundY) S.ink(w.at(p[0], p[1], o + 0.03), w.at(q[0], q[1], o + 0.03), 'hair'); };

  // round 6: near, where each wall's fittings and pen lines begin (house-kit.js mark): street-scene.js facingParts leaves out those of a
  // wall the eye stands behind, as it does in Rome
  const sides = near ? [] : null, poles = [];
  const mark = (w) => sides?.push(pieces.box.length, pieces.amphora?.length ?? 0, pieces.dolium?.length ?? 0, pieces.bowl?.length ?? 0, S.lines(), w ? w.out[0] : 0, w ? w.out[2] : 0, w ? w.at(0, 0)[0] : 0, w ? w.at(0, 0)[2] : 0);
  walls.forEach((w, i) => {
    mark(w);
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
        // round 6: the room under the roof has its window (docs/cities/reference/paris-sources.md, 7), beside the middle post
        const hi = Math.max(...line.map((p) => p[1])) - top, wide = Math.abs(line.at(-1)[0] - line[0][0]);
        if (st && frameOn && hi > 2.6 && wide > 3.4 && h[20] < 0.8) paintOpening(S, { ...w, at: (a, b, c = 0) => w.at(a, b, c + o + 0.03) }, (line[0][0] + line.at(-1)[0]) / 2 + (h[21] < 0.5 ? -1 : 1) * Math.min(0.62, wide * 0.13), top + 0.42, { shape: 'rect', width: 0.72, height: Math.min(1.05, hi * 0.27), colour: WIN.c, frame: near ? WIN.frame : null, frameW: 0.1, inked: !!near, cls: 'fine' });
      }
      const [p, q] = [line[0], line.at(-1)];
      if (line.length === 2 && frameOn && Math.max(p[1], q[1]) > top + 1.2) gableTimber(w, o + 0.035, line, top);
      if (Math.max(p[1], q[1]) > top + 0.05) S.quad(w.at(p[0], top, o), w.at(q[0], top, o), w.at(q[0], q[1], o), w.at(p[0], p[1], o), w.out, wall, w.sh);
    }
    if (free(i)) S.ink(w.at(0, groundY), w.at(0, wallTop), st || isStreet((i + n - 1) % n) ? 'corner' : 'fine');
    if (!tiled && !courtTiled) (near ? S.inkLong : S.ink)(w.at(0, wallTop, jt * (floors - 1)), w.at(w.len, wallTop, jt * (floors - 1)), st ? 'side' : 'corner');
    // look3/facades: a party wall over a lower neighbour (or one the plan left without its neighbour: lower 0) stood blank as a
    // sheet of card: over that neighbour's roof it has its windows too
    if (near && !tiled && !courtTiled && free(i) && w.len > 2) S.inkLong(w.at(0, top, jt * (floors - 1) + 0.02), w.at(w.len, top, jt * (floors - 1) + 0.02), 'fine');   // where the parapet stands on the roof
    if (!free(i)) { if (lot.lower?.[i] < floors && w.len > 3) openWall(w, false, 0, wallTop, lot.lower[i]); else if (frameOn && floors > 1 && (near || lot.partly?.includes(i))) timber(w, 0, wallTop, !near); return; }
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

  mark(null);
  for (const [f, h] of poles) pole(f, h, 0.075);   // out here they show from behind their wall too: its awning does (Venice)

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
    const W = WIN, D = style.door, H = style.shop, fr = near ? W.frame : null, L = style.loggia, leaves = W.shutters && shutOn;
    const win = (s, y, o, k = 1, shut = false, kh = k, light = false) => {   // light: only the opening, as a hand leaves out what it drew next door
      const W = kh === k ? WIN : { ...WIN, h: (WIN.h * kh) / k };
      const shape = near || W.shape !== 'horseshoe' ? W.shape : 'round';
      const lw = { ...w, at: (a, b, c = 0) => w.at(a, b, c + o) };
      paintOpening(S, lw, s, y, { shape, width: W.w * k, height: W.h * k, colour: W.c, frame: light ? null : fr, frameW: 0.13, inked: !!near, cls: light ? 'hair' : 'fine' });
      if (near && !light && W.w * k > 0.6) {   // set back in the wall: its head throws a shade on it; a sill stands out below, a hood above in some towns
        const a = s - (W.w * k) / 2, b = a + W.w * k;
        if (shape === 'rect') { wQuad(w, a, b, y + W.h * k * 0.84, y + W.h * k, o + 0.055, dim(ink3(W.c), 0.62)); wQuad(w, a, a + 0.1, y, y + W.h * k * 0.84, o + 0.055, dim(ink3(W.c), 0.72)); }
        if (shape === 'rect' || W.sill) ledge(a - 0.2, b + 0.2, y - 0.24, o, W.frame ?? dim(wall, 1.03));
        if (W.panes && shape === 'rect' && !shut) {   // round 32 (Astra: a house's windows repeat): some with a cross of stone or wood, some with a board leaf half shut, some open
          const lot_ = Math.abs(Math.sin(s * 12.9 + y * 78.2 + w.i * 37.7 + ((lot.seed ?? 1) % 997) * 0.13) * 43758.5) % 1, top = y + W.h * k * 0.84, z = o + 0.065, mid = (a + 0.1 + b) / 2, bar = y + (top - y) * 0.62;
          if (lot_ < W.panes.cross) {
            wQuad(w, mid - 0.045, mid + 0.045, y, top, z, W.panes.c, MAT.stone); wQuad(w, a + 0.1, b, bar - 0.04, bar + 0.04, z, W.panes.c, MAT.stone);
            for (const e of [-0.045, 0.045]) S.ink(w.at(mid + e, y, z + 0.005), w.at(mid + e, top, z + 0.005), 'hair');
            S.ink(w.at(a + 0.1, bar - 0.04, z + 0.005), w.at(b, bar - 0.04, z + 0.005), 'hair');
          } else if (lot_ < W.panes.cross + W.panes.leaf) {
            const left = lot_ * 97 % 1 < 0.5, p = left ? a : mid, q = left ? mid : b;
            wQuad(w, p, q, y, y + W.h * k, z, W.panes.board, MAT.timber);
            S.ink(w.at(left ? q : p, y, z + 0.005), w.at(left ? q : p, y + W.h * k, z + 0.005), 'fine'); S.ink(w.at((p + q) / 2, y, z + 0.005), w.at((p + q) / 2, y + W.h * k, z + 0.005), 'hair');
          }
        }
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
        const ow = H.w * (0.76 + 0.26 * rh2(b)), h = Math.min(H.h * (0.86 + 0.14 * rh2(b + 5)), F - 0.35);   // round 4: no two shop mouths alike
        paintOpening(S, w, s + (H.w - ow) * 0.5 * (rh2(b + 9) - 0.5), groundY + (H.sill ?? 0), { shape: H.shape, width: ow, height: h, colour: H.c, frame: near ? D.frame : null, door: true, cls: 'frame' });
        if (near) headShade(w, s + (H.w - ow) * 0.5 * (rh2(b + 9) - 0.5), ow, groundY + (H.sill ?? 0) + h, H.shape, h * 0.42, H.c);
        openings.push({ center: w.at(s, groundY + h / 2), normal: w.out, width: H.w, kind: 'shop' });
        // an awning on two poles over some of the mouths
        if (H.awning && ((b * 7 + (lot.seed ?? 1)) % 10) < (H.awnings ?? 0.5) * 10 && clearAt(w.i, groundY + 2) && lot.clear?.[w.i] === undefined) {
          const k = (lot.seed ?? 1) * 0.381966 + b * 0.77, r1 = k % 1, r2 = (k * 7.13) % 1, c = H.awning[(b + (lot.seed ?? 1)) % H.awning.length];
          if (near) wQuad(w, Math.max(0.02, s - H.w / 2 - 0.12), Math.min(w.len - 0.02, s + H.w / 2 + 0.3), groundY + h - 0.45 - r1 * 0.3, groundY + h + 0.1 + r1 * 0.22, 0.012, mixShade(wall));   // the cloth's shade on the wall beside the mouth
          awning(w, s, groundY + h + 0.12 + r1 * 0.22, H.w / 2 + 0.02 + r2 * 0.14, 1.1 + r2 * 0.3, 0.5 + r1 * 0.28, c, (lot.seed ?? 1) + b * 3);
          features.push('awning');
        }
      } else if (w.len > D.w + 0.6) {
        paintOpening(S, w, doorS, groundY, { shape: D.shape, width: D.w, height: Math.min(D.h, F - 0.3), colour: D.c, frame: D.frame, frameW: 0.22, door: true, cls: 'frame' });
        if (near) headShade(w, doorS, D.w, groundY + Math.min(D.h, F - 0.3), D.shape, 0.7, D.c);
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
      const door = rv() < 0.55 && w.len > 5.5 && !lot.bridge, at = 0.2 + rv() * 0.6, k = Math.max(1, Math.floor(w.len / 4.5)), dw = D.w * 0.8;
      if (door) { paintOpening(S, w, Math.min(w.len - dw / 2 - 0.5, Math.max(dw / 2 + 0.5, w.len * at)), groundY, { shape: D.shape, width: dw, height: Math.min(D.h * 0.85, F - 0.6), colour: D.c, frame: near ? D.frame : null, door: true, inked: !!near, cls: 'fine' }); openings.push({ center: w.at(Math.min(w.len - dw / 2 - 0.5, Math.max(dw / 2 + 0.5, w.len * at)), groundY + 1), normal: w.out, width: dw, kind: 'back' }); }
      for (let b = 0; b < k; b++) {
        const s = (w.len * (b + 0.3 + 0.4 * rv())) / k, on = rv() < (W.ground === 'none' ? 0.35 : 0.7);
        if (on && s > 0.7 && s < w.len - 0.7 && !(door && Math.abs(s - w.len * at) < dw + 0.6)) paintOpening(S, w, s, groundY + F * 0.5, { shape: 'rect', width: 0.5, height: 0.62, colour: W.c, inked: !!near });
      }
    }
    const cols = Array.from({ length: Math.max(0, bays) }, () => [(rv() - 0.5) * (leaves ? 0.12 : 0.36) * W.bay + shift * 0.3, rv() < (bays > 2 ? 0.13 : 0)]);
    let bare = 0;   // round 5: windows left out one after another; a long wall never leaves out two (a blank wall read as a box)
    const fill = w.len > 9 && (W.blank ?? 0) < 0.45;
    for (let f = Math.max(1, from); f < floors; f++) {
      const fk = floorK(f), o = jt * f, y = groundY + f * F + (W.high ? F - W.h - 0.7 : Math.max(0.6, (F - W.h * fk) * 0.52)) + (!tiled && !W.high && f === floors - 1 ? lift * 0.7 : 0);   // a flat roof lifted by a metre and its parapet left a bare band over the last windows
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
        const s0 = 0.35 + ((w.len - 0.7) * (b + 0.5)) / bays, r = rw(), v = rv(), d = rv() - 0.5;
        // round 28 (Astra: windows in even rows): each sits a little aside, up or down and is a little larger or smaller, one in ten
        // more is left out and one in three is only its opening. In a timber frame they keep to their rails and posts
        const own = (n) => (v * n) % 1, ds = d * (frameOn ? 0.1 : (leaves ? 0.05 : 0.2) * W.bay), dy = frameOn || W.high ? 0 : (own(37.3) - 0.5) * 0.34, dk = frameOn || leaves ? 1 : 0.9 + 0.2 * own(61.7);
        const s = Math.max(W.w * 0.7 + 0.25, Math.min(w.len - W.w * 0.7 - 0.25, s0 + cols[b][0] + ds));
        if (oriel(f) && mashAt.some((m) => Math.abs(s - m) < 2)) { bare = 0; continue; }
        if ((r < W.blank || own(91.9) < 0.1 || (cols[b][1] && !(fill && b % (bays - 1) === 0))) && !(fill && bare > 0)) { bare++; continue; }
        bare = 0;
        if (v < 0.09 && !W.high) { paintOpening(S, { ...w, at: (p, q, c = 0) => w.at(p, q, c + o) }, s, y + W.h * 0.42, { shape: 'rect', width: W.w * 0.55, height: W.h * 0.36, colour: W.c, frame: near ? W.frame : null, frameW: 0.08, inked: !!near }); continue; }   // a small one, high up
        win(s, y + dy, o, dk, leaves && v > 0.8, fk * dk, own(53.1) < 0.33);
      }
      if (oriel(f)) for (const m of mashAt) { turnedBay(w, m, y - 0.45, o, f * 5 + Math.round(m * 3)); features.push('oriel'); }
      if (f === balF) {
        const bw = Math.min(w.len - 1.2, 4.2);
        if (near) for (const [a, b] of placeBalcony(pieces.box, { ...w, at: (a2, b2, c2 = 0) => w.at(a2, b2, c2 + o) }, w.len / 2 - bw / 2, w.len / 2 + bw / 2, groundY + f * F, 1.0, 0.95, ink3('#b98a5c'), ink3('#9a6f47'))) S.ink(a, b, 'fine');
        else deck(w, w.len / 2, groundY + f * F, bw, 1.0, o);
      }
    }
  }
  /**
   * An oriel of turned wood (Cairo's mashrabiya): board panels under a lattice between rails, its sides alike (MAT.lattice draws
   * them), on slanting brackets, under a small boarded roof that stands out over it. No two quite the same size.
   */
  function turnedBay(w, m, y0, o, k) {
    const r = (j) => (((lot.seed ?? 1) * 0.618 + k * 0.377 + j * 0.271) % 1), bw = 1.9 + 0.75 * r(1), bh = 2.05 + 0.5 * r(2), d = 0.72, y = y0 - 0.15 * r(3);
    const c = ink3(['#c99263', '#bd8456', '#d3a070', '#b77d50'][Math.floor(r(4) * 4)]), dark = dim(c, 0.55), a = m - bw / 2, b = m + bw / 2, P = (s, v, q) => w.at(s, v, q + o);
    const N = Math.round(bw / 0.7), u = 1 + Math.floor(r(5) * 40), up = y + bh, lattice = (p, q, e, f, out, x0, n, sh) => S.quad(p, q, e, f, out, c, sh, MAT.lattice, [[x0, 0], [x0 + n, 0], [x0 + n, 1], [x0, 1]]);
    lattice(P(a, y, d), P(b, y, d), P(b, up, d), P(a, up, d), w.out, u, N, w.sh);
    for (const [s, e] of [[a, -1], [b, 1]]) lattice(P(s, y, 0), P(s, y, d), P(s, up, d), P(s, up, 0), w.dir.map((v) => v * e), u + 50, 1, w.sh);
    S.quad(P(a, y, 0), P(b, y, 0), P(b, y, d), P(a, y, d), [0, -1, 0], dark, 1, MAT.timber);
    // the roof: boards on a slope, standing out all round, a fascia along its front
    const g = 0.17, f = d + 0.22, hi = up + 0.42, lo = up + 0.06, L = [P(a - g, lo, f), P(b + g, lo, f), P(b + g, hi, 0), P(a - g, hi, 0)];
    S.quad(...L, UP, dim(c, 1.12), 0, MAT.timber, [[0, 0], [0, bw + 2 * g], [f, bw + 2 * g], [f, 0]]);
    S.quad(P(a - g, lo - 0.13, f), P(b + g, lo - 0.13, f), L[1], L[0], w.out, dim(c, 0.9), w.sh, MAT.timber);
    if (near) for (const [s, e] of [[a - g, -1], [b + g, 1]]) S.tri(P(s, lo - 0.13, f), P(s, hi, 0), P(s, lo - 0.13, 0), w.dir.map((v) => v * e), dim(c, 0.8), 0.3, MAT.timber, [[0.02, 0.05], [f, 0.15], [f, 0.05]]);
    // brackets
    for (const s of near ? [a + 0.12, (a + b) / 2, b - 0.12] : [a + 0.12, b - 0.12]) {
      const t = 0.075, p = [P(s - t, y - 0.78, 0.03), P(s + t, y - 0.78, 0.03), P(s + t, y, d * 0.9), P(s - t, y, d * 0.9)];
      S.quad(...p, [w.out[0], -0.6, w.out[2]], dim(c, 0.86), 0.25, MAT.timber);
      if (near) { for (const e of [-1, 1]) S.tri(P(s + e * t, y - 0.78, 0.03), P(s + e * t, y, d * 0.9), P(s + e * t, y, 0.03), w.dir.map((v) => v * e), dim(c, 0.62), 0.4, MAT.timber, [[0, 0.02], [1, 0.02], [1, 0.18]]); S.loop(p, 'fine'); }
    }
    S.loop([P(a, y, d), P(b, y, d), P(b, up, d), P(a, up, d)], near ? 'frame' : 'fine');
    S.loop(L, near ? 'frame' : 'fine'); if (near) { S.ink(P(a - g, lo - 0.13, f), P(b + g, lo - 0.13, f), 'fine'); for (const s of [a, b]) S.ink(P(s, y, 0), P(s, y, d), 'fine'); }
  }
  /** A balcony seen from far: a deck and a railing round it (MAT.rail draws its posts and leaves the rest open). */
  function deck(w, s, y, bw, d, o = 0) {
    const a = s - bw / 2, b = s + bw / 2, P = (u, v, q) => w.at(u, v, q + o), c = ink3('#b98a5c');
    S.quad(P(a, y, 0), P(b, y, 0), P(b, y, d), P(a, y, d), [0, -1, 0], dim(c, 0.6), 1, MAT.timber);
    S.quad(P(a, y, d), P(b, y, d), P(b, y + 0.16, d), P(a, y + 0.16, d), w.out, c, w.sh, MAT.timber);
    railing([P(a, y + 0.16, 0), P(a, y + 0.16, d), P(b, y + 0.16, d), P(b, y + 0.16, 0)], c, false);
    S.ink(P(a, y, d), P(b, y, d), 'fine');
  }
  /** A railing 0.95 m high along a line of points. */
  function railing(line, c, closed = true) {
    for (let i = 0; i < line.length - (closed ? 0 : 1); i++) {
      const p = line[i], q = line[(i + 1) % line.length], L = Math.hypot(q[0] - p[0], q[2] - p[2]), u = (v) => [v[0], v[1] + 0.95, v[2]], k = Math.max(1, Math.round(L / 0.95)) * 0.95;
      S.quad(p, q, u(q), u(p), [(q[2] - p[2]) / L, 0, -(q[0] - p[0]) / L], c, 0, MAT.rail, [[0, 0], [k, 0], [k, 1], [0, 1]]);
      S.ink(u(p), u(q), 'fine');
    }
  }
  /** Cloth over a shop's mouth: it hangs in a belly between the wall and its front pole, a scalloped edge before it, two uneven poles. */
  /** The dark under the head of a door or a shop's mouth: only where the head is straight, an arch's own shade is its narrowing. */
  function headShade(w, s, width, top_, shape, deep, c) { if (shape === 'rect') wQuad(w, s - width / 2 + 0.05, s + width / 2 - 0.05, top_ - deep, top_ - 0.05, 0.058, dim(ink3(c), 0.66), MAT.opening); }
  function mixShade(c) { return ink3(c).clone().multiply(ink3('#dcd2dc')); }
  function awning(w, s, ay, hw, o, dy, c, seed) {
    const nx = near ? 2 : 1, ny = near ? 3 : 1, sag = near ? 0.13 : 0, W = 2 * hw, uv = clothUv(W, seed), skew = ((seed * 0.29) % 1 - 0.5) * 0.12;
    const P = (i, j) => { const t = i / nx, v = j / ny; return w.at(s - hw + W * t, ay - dy * v + skew * (t - 0.5) * v - sag * Math.sin(Math.PI * Math.min(1, v * 0.96)) - (i > 0 && i < nx ? 0.07 * v : 0), 0.06 + (o - 0.06) * v); };
    const U = (i, j) => [uv[0][0] + (W * i) / nx, j / ny];
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) S.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), UP, c, 0, MAT.cloth, [U(i, j), U(i + 1, j), U(i + 1, j + 1), U(i, j + 1)]);
      const a = P(i, ny), b = P(i + 1, ny), down = (p) => [p[0] + w.out[0] * 0.02, p[1] - 0.25, p[2] + w.out[2] * 0.02];
      S.quad(a, b, down(b), down(a), w.out, c, w.sh, MAT.cloth, [U(i, ny), U(i + 1, ny), [U(i + 1, 0)[0], 2], [U(i, 0)[0], 2]]);
    }
    for (const e of [0, nx]) for (let j = 0; j < ny; j++) S.ink(P(e, j), P(e, j + 1), 'fine');
    for (const e of [0, 1]) {
      const h = P(e * nx, ny), f = w.at(s - hw + W * e + ((seed * (e + 2) * 0.37) % 1 - 0.5) * 0.16, groundY, o + ((seed * (e + 1) * 0.53) % 1 - 0.5) * 0.12);
      if (near) poles.push([f, h]); else S.ink(h, f, 'fine');
    }
  }
  /** A pole from its foot to its head, t thick. */
  function pole(f, h, t, c = '#9c7048') { place(pieces.box, [0, 1, 2].map((j) => (f[j] + h[j]) / 2), sw.dir.map((v) => v * t), [h[0] - f[0], h[1] - f[1], h[2] - f[2]], sw.out.map((v) => v * t), ink3(c)); }
  /** Timber framing on the upper floors: posts, a rail under and over the windows, a brace at each end. */
  function timber(w, jt, wallTop, sparse) {   // sparse: a side wall far off, every other post and no braces (the frames were over half of Paris)
    const c = ink3(style.frame.c), T = 0.17, L = 0.035;
    if (w.len < 2) return;
    for (let f = 1; f < floors; f++) {
      const o = jt * f + L, ya = groundY + f * F, yb = Math.min(wallTop, ya + F), k = Math.max(2, Math.round(w.len / 1.8));
      if (heavy && free(w.i)) {
        const B = 0.24, bay = w.len / k, y0 = ya + 0.13, y1 = yb - 0.1;
        beam(w, [0, y0], [w.len, y0], 0.28, o, 0.17);
        if (f === floors - 1) beam(w, [0, y1], [w.len, y1], 0.22, o, 0.13);
        for (let j = 0; j <= k; j++) { const s = Math.min(w.len - B / 2, Math.max(B / 2, j * bay)); beam(w, [s, ya + 0.27], [s, yb - (f === floors - 1 ? 0.2 : 0)], j % k ? B * 0.8 : B, o); }
        for (const [s0, s1] of [[B, bay - B / 2], [w.len - B, w.len - bay + B / 2]]) beam(w, [s0, ya + 0.34], [s1, yb - 0.3], 0.2, o, 0.08);
        // the joists' ends under a floor that steps out, and a bracket under each corner
        if (jt) for (let s = 0.3; s < w.len - 0.1; s += 0.62) place(pieces.box, w.at(s, ya - 0.1, o - jt * 0.4), w.dir.map((v) => v * 0.17), [0, 0.19, 0], w.out.map((v) => v * (jt + 0.24)), dim(c, 0.86));
        if (jt) for (const s of [0.16, w.len - 0.16]) { const r = [w.out[0] * 0.7, 0.7, w.out[2] * 0.7], n = [-w.out[0] * 0.7, 0.7, -w.out[2] * 0.7]; place(pieces.box, w.at(s, ya - 0.48, o - jt + 0.2), w.dir.map((v) => v * 0.17), n.map((v) => v * 0.18), r.map((v) => v * 0.8), dim(c, 0.92)); }
        continue;
      }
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
    if (heavy && free(w.i)) {
      const k = 2 * Math.max(1, Math.round(len / 3.6)), verge = isStreet(w.i) && gable === 'street' ? vergeOut : 0;
      beam(w, [from, y0 + 0.1], [from + len, y0 + 0.1], 0.26, o, 0.15);
      for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]]; if (b[0] - a[0] > 0.3) beam(w, [a[0], a[1] - 0.16], [b[0], b[1] - 0.16], 0.26, o + Math.max(0, verge - 0.09), 0.08); }
      for (let j = 1; j < k; j++) { const s = from + (len * j) / k; beam(w, [s, y0 + 0.22], [s, under(s) - 0.2], 0.2, o); }
      const y = y0 + peak * 0.5, half = (len * 0.5 * (peak - (y - y0))) / peak, mid = line.reduce((m, p) => (p[1] > m[1] ? p : m))[0];
      if (half > 0.5) beam(w, [mid - half + 0.1, y], [mid + half - 0.1, y], 0.2, o, 0.13);
      return;
    }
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

  /** The top of a parapet between its outer edge a-b and its inner a2-b2, near in the pieces its edges are laid in. */
  function lip(a, b, a2, b2, y) {
    const k = near ? sagPieces(Math.hypot(b[0] - a[0], b[1] - a[1])) : 1, at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * t];
    for (let j = 0; j < k; j++) S.quad(at(a, b, j / k), at(a, b, (j + 1) / k), at(a2, b2, (j + 1) / k), at(a2, b2, j / k), UP, dim(wall, 1.03));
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
        if (near) S.fanLong(pts, UP, tf, 0, MAT.roof, fr.uv); else S.fan(pts, UP, tf, 0, MAT.roof, pts.map((p) => fr.uv(p)));
        pts.forEach((p, k) => {
          const q = pts[(k + 1) % pts.length], l = labels[k];
          const outline = l.startsWith('P');
          if (outline) {
            const lotE = part.src[Number(l.slice(1))];
            if (lotE < 0) return;
            const eave = k === e0;
            (near ? S.inkLong : S.ink)(p, q, eave && free(lotE) ? (lotE === street ? 'eave' : 'side') : 'side');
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
            if (+l.slice(1) > face.edge) { const flat = Math.abs(p[1] - q[1]) < 0.05, k = flat ? sagPieces(Math.hypot(q[0] - p[0], q[2] - p[2])) : 1, at = (t) => p.map((v, i) => v + (q[i] - v) * t); for (let j = 0; j < k; j++) placeImbrexRun(pieces.imbrex, at(j / k), at((j + 1) / k), tf, flat ? RIDGE_R : COVER_R); }
          } else S.ink(p, q, 'ridge');
        });
      }
    }
  } else if (courtOn) {
    // round 4: the court lies off the middle, never towards the street (what stands on the roof there needs its width), and is longer one way than the other
    const wing = (1 - courtK) / 2, du = X.badgir || X.dome ? 0 : (h[6] - 0.5) * 0.7 * wing * width, dv = X.badgir || X.dome ? 0 : h[7] * 0.4 * wing * depth;
    const c = [cx, cz], kU = courtK * (0.88 + 0.24 * h[8]), kV = courtK * (1.12 - 0.24 * h[8]);
    const inner = poly.map((p) => { const x = p[0] - cx, z = p[1] - cz, u = x * sw.dir[0] + z * sw.dir[2], v = -(x * sw.out[0] + z * sw.out[2]), U = u * kU + du, V = v * kV + dv; return [cx + sw.dir[0] * U - sw.out[0] * V, cz + sw.dir[2] * U - sw.out[2] * V]; });
    const ic = inner.reduce((q, p) => [q[0] + p[0] / n, q[1] + p[1] / n], [0, 0]);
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
        lip(poly[i], poly[j], a, b, pt);
        S.quad([a[0], hy, a[1]], [b[0], hy, b[1]], [b[0], pt, b[1]], [a[0], pt, a[1]], [c[0] - (a[0] + b[0]) / 2, 0, c[1] - (a[1] + b[1]) / 2], dim(wall, 0.9), 0.3);
        if (near) { S.inkLong([a[0], pt, a[1]], [b[0], pt, b[1]], 'fine'); if (roof.coping) coping(poly[i], poly[j], a, b, pt); }
        S.ink([C[0], wy + 0.5, C[2]], [Dd[0], wy + 0.5, Dd[2]], 'frame'); }
      // the court's own walls, with a gallery of openings
      const w = inW[i], ct = tiled ? wy : wy + 0.5;
      S.quad(w.at(0, groundY - 0.3), w.at(w.len, groundY - 0.3), w.at(w.len, ct), w.at(0, ct), w.out, dim(wall, 0.98), 0.35);
      if (!tiled) S.quad(w.at(0, wy, 0), w.at(w.len, wy, 0), w.at(w.len, wy + 0.5, 0), w.at(0, wy + 0.5, 0), w.out.map((v) => -v), wall, 0.2);
      if (near && w.len > 2) for (let f = 0; f < floors; f++) { const k = Math.max(1, Math.floor(w.len / 2.1)); for (let b = 0; b < k; b++) paintOpening(S, w, (w.len * (b + 0.5)) / k, groundY + f * F + 0.15, { shape: style.door.shape, width: 1.2, height: Math.min(2.3, F - 0.8), colour: style.window.c, door: true, cls: 'fine' }); }
    }
    S.fan(inner.map((p) => [p[0], groundY + 0.06, p[1]]), UP, style.court.floor, 0.4);
    if (style.court.pool) S.fan(inner.map((p) => scaleTo(p, ic, 0.26 + 0.2 * h[9])).map((p) => [p[0], groundY + 0.09, p[1]]), UP, style.court.pool, 0.1);
    const inCourt = (a, b) => [ic[0] + (inner[0][0] - ic[0]) * a + (inner[1][0] - ic[0]) * b, ic[1] + (inner[0][1] - ic[1]) * a + (inner[1][1] - ic[1]) * b];
    if (courtTree && !(style.court.pool && h[10] < 0.5)) {
      const k = 0.55 + spot[3] * 0.75, off = style.court.pool ? 0.6 : 0.42, p = inCourt((h[11] - 0.5) * 2 * off, (h[12] < 0.5 ? -1 : 1) * off * (0.5 + 0.5 * h[13]));
      place(pieces.smallTree, [p[0], groundY, p[1]], [k, 0, 0], [0, k * (0.85 + 0.4 * h[14]), 0], [0, 0, k], WHITE);
    }
    // a bush or two in its corners, in some courts none
    for (let i = 0, m = h[15] < 0.4 ? 0 : h[15] < 0.75 ? 1 : 3; i < m && (style.court.tree ?? 0) > 0.2; i++) {
      const a = ((i * 2 + (h[16] < 0.5 ? 1 : 3)) * Math.PI) / 4, p = inCourt(Math.cos(a) * 0.62, Math.sin(a) * 0.62), w2 = 0.9 + 0.8 * h[17 + i];
      place(pieces[h[18 + i] < 0.5 ? 'bushA' : 'bushB'], [p[0], groundY - 0.05, p[1]], [w2, 0, 0], [0, w2 * 0.6, 0], [0, 0, w2], WHITE);
    }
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
        lip(ring[i], ring[j], inn[i], inn[j], pt);
        S.quad([inn[i][0], top, inn[i][1]], [inn[j][0], top, inn[j][1]], [inn[j][0], pt, inn[j][1]], [inn[i][0], pt, inn[i][1]], [c[0] - (inn[i][0] + inn[j][0]) / 2, 0, c[1] - (inn[i][1] + inn[j][1]) / 2], dim(wall, 0.9), 0.3);
        if (near) S.inkLong([inn[i][0], pt, inn[i][1]], [inn[j][0], pt, inn[j][1]], 'fine');
        if (near && roof.coping) coping(ring[i], ring[j], inn[i], inn[j], pt);
      }
      // round 8: the parapet's shadow on the terrace, in wash and, near, the pen's hatching (a bare roof was the emptiest thing in Cairo's view)
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, a = inn[i], b = inn[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 2) continue;
        let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L;
        if ((a[0] + b[0]) / 2 * nx + (a[1] + b[1]) / 2 * nz < c[0] * nx + c[1] * nz) { nx = -nx; nz = -nz; }   // outward
        const facing = nx * SUN_AT[0] + nz * SUN_AT[1], far = Math.min(2.2, parapet * SHADOW_K * facing);
        if (far < 0.25) continue;
        const P = (s, d) => [a[0] + ((b[0] - a[0]) * s) / L - nx * d, top + 0.05, a[1] + ((b[1] - a[1]) * s) / L - nz * d];
        S.quad(P(0, 0), P(L, 0), P(L, far), P(0, far), UP, dim(roofCol, 0.9), 0.55);
        if (near) for (let s = 0.4; s < L - 0.3; s += 0.42) S.ink(P(s, 0.05), P(Math.min(L, s + far * 0.5), far * (0.7 + 0.3 * h[Math.round(s * 7) % 24])), 'fine');
      }
    } else for (let i = 0; i < n; i++) { const w = walls[i]; S.quad(w.at(0, top), w.at(w.len, top), w.at(w.len, pt), w.at(0, pt), w.out.map((v) => -v), dim(wall, 0.9), 0.3); }
  }

  // ---- what stands on the roof ------------------------------------------------------------------------------
  const dir = [sw.dir[0], sw.dir[2]], inn = [-sw.out[0], -sw.out[2]];
  const at = (u, v) => { const p = sw.at(u * sw.len, 0); return [p[0] + inn[0] * v * depth, p[2] + inn[1] * v * depth]; };
  /** An upright box on the roof: u along the street 0..1, v back from it 0..1. */
  const busy = [];   // [x, z, how far round it]: where something stands on the roof
  const hut = (u, v, w0, d0, ya, yb, c, o = {}) => {
    const p = at(u, v), a = w0 / 2, b = d0 / 2;
    // a long low wall is kept clear of along its whole length
    for (let k = Math.ceil(d0 / 2.5), i = 0; i < k; i++) { const t = ((i + 0.5) / k - 0.5) * d0; busy.push([p[0] + inn[0] * t, p[1] + inn[1] * t, Math.hypot(a, d0 / k / 2)]); }
    const q = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([s, t]) => [p[0] + dir[0] * s + inn[0] * t, p[1] + dir[1] * s + inn[1] * t]);
    const h = [yb, yb, yb, yb];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, mx = (q[i][0] + q[j][0]) / 2 - p[0], mz = (q[i][1] + q[j][1]) / 2 - p[1];
      (near ? S.fanLong : S.fan)([[q[i][0], ya, q[i][1]], [q[j][0], ya, q[j][1]], [q[j][0], h[j], q[j][1]], [q[i][0], h[i], q[i][1]]], [mx, 0, mz], c, i === 1 || i === 2 ? 0.25 : 0, o.mat ?? MAT.plaster);
      S.ink([q[i][0], ya, q[i][1]], [q[i][0], h[i], q[i][1]], 'fine');
      (near ? S.inkLong : S.ink)([q[i][0], h[i], q[i][1]], [q[j][0], h[j], q[j][1]], 'corner');
    }
    if (!o.open) (near ? S.fanLong : S.fan)(q.map((r, i) => [r[0], h[i], r[1]]), UP, o.tc ?? dim(c, 1.04), 0, o.roof ? MAT.roof : MAT.plaster);
    return { p, q };
  };
  const square = (p, a, y, b = a) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([s, t]) => [p[0] + dir[0] * s + inn[0] * t, y, p[1] + dir[1] * s + inn[1] * t]);
  /** The four sides between two squares (square() above), drawn as brickwork: `v0` metres below the cap at the upper one. */
  const shell = (p, lo, hi, c, { v0 = 0, seed = 0, mat = MAT.brick, ink = true, cls = 'corner' } = {}) => {
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, L = Math.hypot(lo[j][0] - lo[i][0], lo[j][2] - lo[i][2]), x = 8 * ((seed * 5 + i) % 60), h = Math.hypot(hi[i][0] - lo[i][0], hi[i][1] - lo[i][1], hi[i][2] - lo[i][2]);
      S.quad(lo[i], lo[j], hi[j], hi[i], [(lo[i][0] + lo[j][0]) / 2 - p[0], 0, (lo[i][2] + lo[j][2]) / 2 - p[1]], c, 0, mat, mat === MAT.brick ? [[x, v0 + h], [x + L, v0 + h], [x + L, v0], [x, v0]] : undefined);
      if (ink) { S.ink(lo[i], hi[i], cls); S.ink(hi[i], hi[j], cls); }
    }
  };
  /**
   * A wind catcher (Cairo's malqaf): a hut open to the north wind, its lid of boards rising to the open side and standing out
   * over it. Boarded or plastered, each its own size. The open side is a real hollow, its back wall in the dark.
   */
  const windCatcher = (u, v, z) => {
    const r = (j) => ((lot.seed ?? 1) * 0.618 + j * 0.377) % 1, boards = r(1) < 0.72, p = at(u, v);
    const most = Math.min(width, depth) * 0.42, w0 = Math.min(most, z * (0.62 + 0.36 * r(2))), d0 = Math.min(most, z * (0.6 + 0.3 * r(3))), lo = top + 0.7 + 0.35 * r(4), hi = lo + d0 * (0.5 + 0.2 * r(5)); busy.push([...p, Math.hypot(w0, d0) / 2 + 0.4]);   // a wedge: low at the back, the lid rising steeply to the wind (cairo-sources.md 17)
    const f = [sw.out, sw.out.map((q) => -q), sw.dir, sw.dir.map((q) => -q)].reduce((a, b) => (b[2] < a[2] ? b : a)), e = [-f[2], 0, f[0]];   // f: the side that looks north
    const Q = (a, y, b) => [p[0] + e[0] * a + f[0] * b, y, p[1] + e[2] * a + f[2] * b], a = w0 / 2, b = d0 / 2, back = f.map((q) => -q);
    const c = boards ? ink3(['#b8804f', '#ab7246', '#c28d5d'][Math.floor(r(6) * 3)]) : dim(wall, 0.98), wood = ink3('#b07a4b'), mat = boards ? MAT.timber : MAT.plaster, tl = boards ? (h0, h1) => [[0, 0], [0, d0], [h1, d0], [h0, 0]] : () => undefined;
    for (const g of [-1, 1]) {
      S.quad(Q(g * a, top, -b), Q(g * a, top, b), Q(g * a, hi, b), Q(g * a, lo, -b), e.map((q) => q * g), c, g < 0 ? 0.1 : 0, mat, tl(lo - top, hi - top));
      S.ink(Q(g * a, top, b), Q(g * a, hi, b), 'corner'); S.ink(Q(g * a, top, -b), Q(g * a, lo, -b), 'corner');
    }
    S.quad(Q(-a, top, -b), Q(a, top, -b), Q(a, lo, -b), Q(-a, lo, -b), back, c, 0, mat, boards ? [[0, 0], [0, w0], [lo - top, w0], [lo - top, 0]] : undefined);
    // the mouth: its dark back wall half a metre in, a sill of boards, the two front posts
    const deepIn = b - Math.min(0.7, d0 * 0.4), my = lo + ((hi - lo) * (deepIn + b)) / d0, sill = top + 0.42;
    S.quad(Q(-a, top, deepIn), Q(a, top, deepIn), Q(a, my, deepIn), Q(-a, my, deepIn), f, '#6f4e37', 0.75, MAT.timber, [[0, 0], [0, w0], [my - top, w0], [my - top, 0]]);
    S.quad(Q(-a, top, b), Q(a, top, b), Q(a, sill, b), Q(-a, sill, b), f, dim(wood, 0.95), 0, MAT.timber);
    for (const g of [-1, 1]) S.quad(Q(g * a, sill, b), Q(g * (a - 0.17), sill, b), Q(g * (a - 0.17), hi, b), Q(g * a, hi, b), f, wood, 0, MAT.timber);
    S.ink(Q(-a, sill, b), Q(a, sill, b), 'fine');
    // the lid
    const g = 0.2, fr = 0.5, slope = (hi - lo) / d0, yf = hi + slope * fr + 0.05, yb2 = lo - slope * 0.15 + 0.05, R = [Q(-a - g, yf, b + fr), Q(a + g, yf, b + fr), Q(a + g, yb2, -b - 0.15), Q(-a - g, yb2, -b - 0.15)], len = d0 + fr + 0.15;
    S.quad(...R, UP, dim(wood, 1.12), 0, MAT.timber, [[0, 0], [0, w0 + 2 * g], [len, w0 + 2 * g], [len, 0]]);
    const T = (q) => [q[0], q[1] - 0.12, q[2]];
    for (let i = 0; i < 4; i++) { const q = R[i], h = R[(i + 1) % 4]; if (near || i !== 2) S.quad(T(q), T(h), h, q, [f, e, back, e.map((x) => -x)][i], dim(wood, 0.82), 0.2, MAT.timber); S.ink(q, h, 'corner'); }
    if (near) for (const h of [-1, 1]) {   // a strut on either side, under the lid
      const q = [Q(h * (a + 0.03), top + 0.75, b - 0.12), Q(h * (a + 0.03), top + 0.9, b - 0.12), Q(h * (a + 0.03), yf - 0.1, b + fr - 0.06), Q(h * (a + 0.03), yf - 0.24, b + fr - 0.06)];
      S.quad(...q, e.map((x) => x * h), dim(wood, 0.9), 0, MAT.timber); S.loop(q, 'fine'); S.ink(T(R[0]), T(R[1]), 'fine');
    }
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
  // round 8: what else stands on a terrace: a low wall that parts it, the hut over the stairs
  if (!tiled && !courtOn && !small && !upper && n === 4) {
    if (width > 7 && h[6] < 0.6) hut(0.36 + 0.28 * h[7], 0.5, 0.35, depth - 1.6, top, top + 0.6 + 0.5 * h[8], wall);
    if (depth > 7 && h[10] < 0.7) hut(h[11] < 0.5 ? 0.17 : 0.83, 0.8, 1.9, 2.5, top, top + 1.9 + 0.5 * h[12], wall, { tc: roofCol });
  }
  if (X.windcatch && !tiled && !small) { windCatcher(0.18 + spot[0] * 0.64, courtOn ? 0.13 : 0.24 + spot[1] * 0.3, style.catcher ?? 2.2); features.push('windcatcher'); }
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
    const seed = 1 + ((lot.seed ?? 1) % 50), kind = near || spot[2] < 0.6 ? spot[2] : 0.9, t = 0.34 + 0.12 * spot[3], stone = ink3(spot[2] < 0.3 ? '#f4e6d0' : cap);
    shell(p, square(p, t, roofBase), square(p, t * 0.96, y1), brick, { seed });
    if (kind < 0.78) {
      // the upturned pot: a neck, four sides leaning out laid in courses, a thick lip round a dark hollow
      const big = 0.72 + 0.3 * spot[1], h = y1 + 0.16, hy = h + 0.62 + 0.38 * spot[1], lip = hy + 0.2;
      if (near) { shell(p, square(p, t + 0.09, y1 - 0.1), square(p, t + 0.09, h), stone, { seed, mat: MAT.plaster, cls: 'fine' }); S.fan(square(p, t + 0.09, h), UP, stone); }
      shell(p, square(p, t, near ? h : y1), square(p, big, hy), stone, { seed: seed + 9, v0: 5, cls: near ? 'corner' : 'fine' });
      if (near) {
        shell(p, square(p, big + 0.07, hy), square(p, big + 0.07, lip), stone, { mat: MAT.plaster, cls: 'side' }); S.loop(square(p, big + 0.07, hy), 'fine');
        const o = square(p, big + 0.07, lip), n2 = square(p, big - 0.15, lip), deep = square(p, big - 0.3, lip - 0.35);
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(o[i], o[j], n2[j], n2[i], UP, dim(stone, 1.04), 0); S.quad(n2[i], n2[j], deep[j], deep[i], UP, '#8a7363', 0.7, MAT.opening); }
        S.fan(deep, UP, '#4e3d33', 0.8, MAT.opening); S.loop(n2, 'fine');
      } else S.fan(square(p, big, hy), UP, '#6a5648', 0.6);
    } else {
      // or a plain head: a slab on the shaft, a small clay pipe or two
      const h = y1 + 0.2; shell(p, square(p, t + 0.12, y1), square(p, t + 0.12, h), stone, { mat: MAT.plaster, cls: 'fine' }); S.fan(square(p, t + 0.12, h), UP, stone); S.loop(square(p, t + 0.12, y1), 'fine');
      const c2 = square(p, 0.17, h), d2 = square(p, 0.21, h + 0.45); shell(p, c2, d2, ink3('#d98a62'), { v0: 5, seed: 3, cls: 'fine' }); S.fan(d2, UP, '#57453a', 0.6);
    }
    features.push('chimney');
  }
  // round 4: a chimney or two, each its own thickness, height and place
  if (X.stack && plan) for (let nth = 0; nth < (h[19] < 0.3 && width > 6.5 ? 2 : 1); nth++) {
    const v = nth ? 0.72 : 0.24 + h[20] * 0.5, fat = nth ? 1 : 0.95 + 0.6 * h[21];
    // by a side wall, but always over the house itself: on a skew lot 9% in from the corner of its box hung in the air
    const over = (s) => [[-0.6, -0.8], [0.6, -0.8], [0.6, 0.8], [-0.6, 0.8]].every(([a, b]) => {
      const c = at(s, v), x = c[0] + dir[0] * a + inn[0] * b, z = c[1] + dir[1] * a + inn[1] * b;
      let hit = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > z) !== (poly[j][1] > z) && x < ((poly[j][0] - poly[i][0]) * (z - poly[i][1])) / (poly[j][1] - poly[i][1]) + poly[i][0]) hit = !hit;
      return hit;
    });
    let side = (spot[0] < 0.5) !== (nth === 1) ? 0.12 + 0.14 * h[22] : 0.88 - 0.14 * h[22];
    for (let k = 0; k < 6 && !over(side); k++) side += (0.5 - side) * 0.3;
    const tall = h[23]; {
    const h = top + ridgeUp + 0.35 + (nth ? 1 - tall : tall) * 1.15;
    const p = at(side, v), seed = 1 + ((lot.seed ?? 1) % 50), c = dim(style.extras.stackC ?? '#ecc9a4', 0.96 + spot[3] * 0.06), ta = (0.38 + spot[1] * 0.12) * fat, tb = (0.55 + spot[3] * 0.25) * fat;
    shell(p, square(p, ta, roofBase, tb), square(p, ta, h, tb), c, { seed, cls: 'frame' });
    if (near) {   // the head: a slab that stands out all round, the pots on it
      const k = h + 0.2, o = square(p, ta + 0.11, h, tb + 0.11), o2 = square(p, ta + 0.11, k, tb + 0.11);
      shell(p, o, o2, dim(c, 1.03), { mat: MAT.plaster, cls: 'frame' }); S.loop(o, 'fine'); S.fan(o2, UP, dim(c, 1.02));
      for (const d of spot[2] < 0.35 ? [0] : [-0.3, 0.3]) { const q = [p[0] + inn[0] * d, p[1] + inn[1] * d], lo = square(q, 0.17, k), hi = square(q, 0.14, k + 0.3 + spot[1] * 0.2); shell(q, lo, hi, ink3('#cf8460'), { seed: 7, v0: 5, cls: 'fine' }); S.fan(hi, UP, '#57453a', 0.6); }
    } else S.fan(square(p, ta, h, tb), UP, '#7c6757', 0.4);
    }
    features.push('chimney');
  }
  if (X.dormer && plan && !courtOn) dormers();
  if (plan && low && !X.tower && !X.altana && !small && !lot.back && h[9] < (style.roof.plain ? 0 : 0.2) && Math.min(width, depth) > 7.5) roofRoom();
  if (style.merlons && !tiled && near && h[9] < style.merlons) merlons();
  if (X.altana && plan && !lot.back && !small) {
    // a roof terrace: a deck of boards on beams, its posts standing in the roof, a railing round it
    const y = top + ridgeUp + 0.5, w0 = Math.min(4.2, width - 1.2), d0 = Math.min(2.8, depth * 0.5), c = ink3('#b98a5c'), a = w0 / 2, b = d0 / 2, p = at(0.5, 0.5);
    const under = square(p, a, y, b), q = square(p, a, y + 0.2, b);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(under[i], under[j], q[j], q[i], [(q[i][0] + q[j][0]) / 2 - p[0], 0, (q[i][2] + q[j][2]) / 2 - p[1]], dim(c, 0.9), 0, MAT.timber); S.ink(under[i], under[j], 'fine'); }
    S.quad(...q, UP, dim(c, 1.1), 0, MAT.timber, [[0, 0], [0, w0], [d0, w0], [d0, 0]]); S.fan(under, [0, -1, 0], dim(c, 0.55), 0.6, MAT.timber); S.loop(q, 'side');
    railing(q, c);
    for (const [s, t] of [[-1, -1], [0, -1], [1, -1], [1, 1], [0, 1], [-1, 1]]) {
      const x = [p[0] + dir[0] * s * (a - 0.1) + inn[0] * t * (b - 0.1), p[1] + dir[1] * s * (a - 0.1) + inn[1] * t * (b - 0.1)], foot = [x[0], top - 0.1, x[1]], head = [x[0], y + 0.02, x[1]];
      if (near) { pole(foot, head, 0.17, '#a67a50'); if (s) pole([x[0], y - 0.75, x[1]], [x[0] - dir[0] * s * 0.7, y, x[1] - dir[1] * s * 0.7], 0.1, '#a67a50'); }
      else S.ink(foot, head, 'side');
    }
  }
  if (X.tower && !small && !lot.back && !courtOn) {
    const w0 = Math.min(5, width * 0.7), h = top + ridgeUp + F * (2 + spot[2] * 2.5), tc = ink3(style.tower ?? '#f0dcb4'), r = hut(0.5, 0.5, w0, Math.min(w0, depth * 0.7), roofBase, h, tc, { mat: MAT.ashlar });
    for (let i = 0; i < 4; i++) { const a = r.q[i], b = r.q[(i + 1) % 4], w = wallOf(a, b, street, 1); if ((r.p[0] - a[0]) * w.out[0] + (r.p[1] - a[1]) * w.out[2] > 0) { w.out = w.out.map((x) => -x); const f0 = w.at; w.at = (s, y, o = 0) => f0(s, y, -o); } for (let y = h - 2.6; y > top + ridgeUp + 0.5; y -= F * 1.3) paintOpening(S, w, w.len / 2, y, { shape: style.window.shape, width: style.window.w * 0.8, height: style.window.h * 0.8, colour: style.window.c, inked: !!near, door: true }); }
    if (spot[1] < 0.7) for (let i = 0; i < 4; i++) {   // a row of square teeth on its edge
      const p2 = r.q[i], q2 = r.q[(i + 1) % 4], P = (t, y) => [p2[0] + (q2[0] - p2[0]) * t, y, p2[1] + (q2[1] - p2[1]) * t], n3 = [(p2[0] + q2[0]) / 2 - r.p[0], 0, (p2[1] + q2[1]) / 2 - r.p[1]], kk = near ? 4 : 3;
      for (let j = 0; j < kk; j++) { const t0 = (j + 0.0) / (kk - 0.42), t1 = t0 + 0.58 / (kk - 0.42), T = [P(t0, h), P(t0, h + 0.85), P(t1, h + 0.85), P(t1, h)]; S.quad(...T, n3, tc, 0, MAT.ashlar); S.loop(T, 'fine', false); }
    }
    features.push('tower');
  }
  
  if (X.mat && !features.includes('windcatcher') && !tiled && !small) {
    // a reed mat on four poles; on a house round a court it stands on the strip along the street
    const strip = (depth * (1 - courtK)) / 2, c = ink3('#dcc089'), y = top + 2.2, p = at(0.3 + spot[2] * 0.4, courtOn ? (1 - courtK) / 4 : 0.28);
    const a = Math.min(courtOn ? 2.4 : 1.7, width / 3), b = courtOn ? Math.min(1.4, strip / 2 - 0.7) : Math.min(1.4, depth / 4);
    if (b > 0.6) {
    const q = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([s, t]) => [p[0] + dir[0] * s + inn[0] * t, y, p[1] + dir[1] * s + inn[1] * t]);
    q[0][1] -= 0.18; q[2][1] += 0.1; S.quad(...q, UP, c, 0, MAT.cloth, clothUv(2 * a, 1, 0, 5)); S.loop(q, 'fine'); for (const v of q) { if (near) pole([v[0], top, v[2]], v, 0.07); else S.ink(v, [v[0], top, v[2]], 'fine'); }
    features.push('mat'); busy.push([...p, Math.hypot(a, b)]);
    }
  }
  if (X.cistern && !tiled && !courtOn && !small) hut(0.7, 0.6, 1.0, 1.0, top, top + 0.7, dim(wall, 0.96), { tc: '#8f7862' });
  if (near && !tiled && !courtTiled && !small && !X.dome && !X.altana && !X.tower) terrace();
  if (X.pots && near && free(street) && sw.len > 4 && clearAt(street, groundY)) for (let m = 0; m < (style.jars ?? 1); m++) {
    const k = 0.9 - 0.12 * (m % 3), p = sw.at(sw.len - 0.7 - m * 0.62, groundY, m % 3 === 1 ? 0.8 : 0.45);
    place(pieces.amphora, p, [k, 0, 0], [0, k, 0], [0, 0, k], { r: 1.12, g: 1.5, b: 1.7 });   // pale clay (the piece's own colour is a dark red)
    for (const [r, h] of [[0.13, 0.62], [0.17, 0.42]]) for (let i = 0; i < 8; i++) { const c = (j) => [p[0] + Math.cos((j * Math.PI) / 4) * r * k, p[1] + h * k, p[2] + Math.sin((j * Math.PI) / 4) * r * k]; S.ink(c(i), c(i + 1), 'hair'); }
  }

  /**
   * What people leave on a flat roof: a line of washing, a rug or two, mats with fruit laid out to dry, jars by the wall.
   * (Mac check 41: the big bare roofs in front of Babylon, Baghdad and Cairo looked most like a computer's.) Near only.
   */
  function terrace() {
    const r = ownStream(lot.seed, 53), wing = courtOn ? (1 - courtK) / 2 : 0, y = top + 0.18;   // a hand's roof dips and rises: lower than this it comes through a rug
    if (r() > (style.terrace ?? 0.88) && width * depth < 120) return;   // a big roof never stays bare
    /** A free place, `m` metres round it. */
    const spotFor = (m) => {
      for (let k = 0; k < 14; k++) {
        const u = 0.08 + 0.84 * r(), v = 0.08 + 0.84 * r(), p = at(u, v);
        if (courtOn && Math.abs(u - 0.5) * width < (0.5 - wing * 0.62) * width + m && Math.abs(v - 0.5) * depth < (0.5 - wing * 0.62) * depth + m) continue;
        if (!inside(p[0], p[1], m + 0.35) || busy.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < q[2] + m)) continue;
        busy.push([...p, m]);
        return p;
      }
      return null;
    };
    const pick = (list) => ink3(list[Math.floor(r() * list.length)]), CLOTHS = ['#f6efe0', '#f6efe0', '#efe0c2', '#c9836a', '#7f9fae', '#d8ae62', '#a9b48a'];
    const area_ = width * depth * (courtOn ? 0.6 : 1), turned = () => { const a = Math.atan2(dir[1], dir[0]) + (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.5; return [Math.cos(a), Math.sin(a)]; };
    if (r() < 0.75) {   // washing on a line between two poles, a little slack
      const half = 1.3 + r() * 0.9, p = spotFor(half), d = turned();
      if (p) {
        const h = 1.75 + r() * 0.3, E = [-1, 1].map((g) => [p[0] + d[0] * half * g, top + h, p[1] + d[1] * half * g]), dip = (t) => h - 0.22 * (1 - (2 * t - 1) ** 2), L = (t, dy = 0) => [p[0] + d[0] * half * (2 * t - 1), top + dip(t) - dy, p[1] + d[1] * half * (2 * t - 1)];
        for (const e of E) pole([e[0], top, e[2]], [e[0], e[1] + 0.12, e[2]], 0.08);
        for (let k = 0; k < 6; k++) S.ink(L(k / 6), L((k + 1) / 6), 'fine');
        for (let t = 0.05 + r() * 0.08; t < 0.86;) {
          const w = (0.55 + r() * 0.75) / (2 * half), t1 = Math.min(0.96, t + w), drop = 0.65 + r() * 0.65, a = L(t), b = L(t1), blow = (r() - 0.5) * 0.3, n3 = [-d[1], 0, d[0]];
          const lo = (q, j) => [q[0] + n3[0] * blow * j, q[1] - drop * (0.94 + 0.12 * r()), q[2] + n3[2] * blow * j], q = [lo(a, 1), lo(b, 0.6), b, a], c = pick(CLOTHS);
          S.quad(...q, [n3[0], 0.3, n3[2]], c, 0, MAT.cloth, clothUv(w * 2 * half, 1, 0, 3 + Math.floor(r() * 40))); S.loop(q, 'fine');
          t = t1 + 0.02 + r() * 0.07;
        }
        features.push('washing');
      }
    }
    for (let k = 0, most = area_ > 180 ? 5 : area_ > 90 ? 4 : 2; k < most; k++) {   // rugs, a mat with dates or figs on it
      if (r() < 0.15) continue;
      const a = 0.75 + r() * 0.45, b = a * (0.5 + 0.2 * r()), p = spotFor(a), d = turned();
      if (!p) continue;
      const Q = (s, t, up = 0) => [p[0] + d[0] * s - d[1] * t, y + up, p[1] + d[1] * s + d[0] * t], flat = (s0, t0, s1, t1, c, up) => S.quad(Q(s0, t0, up), Q(s1, t0, up), Q(s1, t1, up), Q(s0, t1, up), UP, c, 0, MAT.cloth, clothUv(Math.abs(s1 - s0), 1, 0, 2))   /* as plaster a light rug is bleached with the roof (wash-look.js) */;
      const dry = r() < 0.45, c = dry ? ink3('#dcc089') : pick(['#b9604f', '#7f9fae', '#c9836a', '#d8ae62']);
      flat(-a, -b, a, b, c, 0);
      if (dry) for (let i = 0; i < 3; i++) { const s = (i - 1) * a * 0.62, w = a * (0.2 + 0.06 * r()), t = b * (0.55 + 0.2 * r()); flat(s - w, -t, s + w, t, pick(['#a8593f', '#c98a3f', '#8a5a3c']), 0.03); S.loop([Q(s - w, -t, 0.03), Q(s + w, -t, 0.03), Q(s + w, t, 0.03), Q(s - w, t, 0.03)], 'hair'); }
      else { const e = pick(['#f1dfb8', '#efe0c2', '#5f7f8e']); for (const g of [-1, 1]) flat(g * a * 0.82 - a * 0.07, -b, g * a * 0.82 + a * 0.07, b, e, 0.02); flat(-a * 0.5, -b * 0.3, a * 0.5, b * 0.3, e, 0.02); }
      S.loop([Q(-a, -b), Q(a, -b), Q(a, b), Q(-a, b)], 'fine');
      features.push('rug');
    }
    if (r() < 0.6) {
      const p = spotFor(0.6);
      if (p) for (let k = 0, most = r() < 0.5 ? 2 : 3; k < most; k++) { const f = 0.5 + 0.22 * r(), a = k * 2.2 + r(); { const x = p[0] + Math.cos(a) * 0.4, z = p[1] + Math.sin(a) * 0.4, ring = (q, h) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * Math.PI / 4) * q, top + h, z + Math.sin(i * Math.PI / 4) * q]);
        place(pieces.amphora, [x, top, z], [f, 0, 0], [0, f, 0], [0, 0, f], { r: 1.12, g: 1.5, b: 1.7 });
        S.fan(ring(f * 0.5, 0.16).map((q) => [q[0] - SUN_AT[0] * f * 0.4, q[1], q[2] - SUN_AT[1] * f * 0.4]), UP, ink3('#b9a596'), 0, MAT.cloth);   // its shadow on the roof
        S.loop(ring(f * 0.27, f * 0.62), 'fine'); S.loop(ring(f * 0.14, f * 0.98), 'fine'); } }
    }
  }
  /** A room built up over the middle of a tiled roof, under a small hipped or ridged roof of its own. */
  function roofRoom() {
    const w0 = Math.min(5.4, Math.max(3, (width - 3) * (0.42 + 0.4 * h[10]))), d0 = Math.min(4.8, Math.max(3, (depth - 3) * (0.42 + 0.4 * h[11])));
    const u = 0.5 + (h[12] - 0.5) * Math.max(0, 1 - (w0 + 3) / width), v = 0.5 + (h[13] - 0.5) * Math.max(0, 1 - (d0 + 3) / depth), yT = top + ridgeUp + 0.75 + 0.7 * h[14];
    const p = at(u, v), q = square(p, w0 / 2, yT, d0 / 2);
    if (q.some((r) => !inside(r[0], r[2], 0.6))) return;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], w = wallOf([a[0], a[2]], [b[0], b[2]], -1, 1);
      if ((p[0] - a[0]) * w.out[0] + (p[1] - a[2]) * w.out[2] > 0) { w.out = w.out.map((x) => -x); const f0 = w.at; w.at = (s, y, o = 0) => f0(s, y, -o); }
      S.quad(w.at(0, top - 0.1), w.at(w.len, top - 0.1), w.at(w.len, yT), w.at(0, yT), w.out, wall, 0);
      S.ink(w.at(0, top + 0.3), w.at(0, yT), 'corner');
      for (const t of w.len > 4.2 ? [0.3, 0.7] : [0.5]) paintOpening(S, w, w.len * t, yT - 1.15, { shape: style.window.shape === 'horseshoe' && !near ? 'round' : style.window.shape, width: 0.62, height: 0.8, colour: style.window.c, inked: !!near });
    }
    const r2 = q.map((a) => [a[0], a[2]]), sg = (r2[1][0] - r2[0][0]) * (r2[2][1] - r2[1][1]) - (r2[1][1] - r2[0][1]) * (r2[2][0] - r2[1][0]), pts0 = sg < 0 ? r2.reverse() : r2;
    const long = Math.hypot(pts0[1][0] - pts0[0][0], pts0[1][1] - pts0[0][1]) >= Math.hypot(pts0[2][0] - pts0[1][0], pts0[2][1] - pts0[1][1]) ? 0 : 1, hipT = h[15] < 0.6, o = Math.min(0.5, roof.over ?? 0.4);
    const f4 = roofFaces(pts0, pts0.map((_, i) => ({ eave: hipT || i % 2 === long, over: hipT || i % 2 === long ? o : 0.12 }))), t2 = Math.min(tan, 0.45);
    for (const f of f4.faces) {
      const P3 = f.ring.map((k) => [k.x, yT + k.d * t2 + 0.02, k.z]), e = Math.max(0, f.ring.findIndex((k) => k.label === `P${f.edge}`)), fr = slopeFrame(P3[e], P3[(e + 1) % P3.length], P3.reduce((s, k) => s.map((x, i) => x + k[i] / P3.length), [0, 0, 0]));
      S.fan(P3, UP, dim(tf, 0.94 + 0.12 * h[16]), 0, MAT.roof, P3.map(fr.uv));
      P3.forEach((a, k) => { const b = P3[(k + 1) % P3.length], l = f.ring[k].label; if (l[0] === 'P') S.ink(a, b, 'side'); else if (!near) S.ink(a, b, 'ridge'); else if (+l.slice(1) > f.edge) placeImbrexRun(pieces.imbrex, a, b, tf, COVER_R); });
      if (wantEaves) placeEaveUnits(pieces.eave, P3[e], P3[(e + 1) % P3.length], P3.reduce((s, k) => s.map((x, i) => x + k[i] / P3.length), [0, 0, 0]), dim(tf, 1.03));
    }
    if (!hipT) pts0.forEach((a, i) => { if (i % 2 === long) return; const prof = wallProfile(pts0, i, f4), b = pts0[(i + 1) % 4], n3 = [(a[0] + b[0]) / 2 - p[0], 0, (a[1] + b[1]) / 2 - p[1]]; S.fan(prof.map(({ t, d }) => [a[0] + (b[0] - a[0]) * t, yT + d * t2, a[1] + (b[1] - a[1]) * t]), n3, wall); });
    features.push('room');
  }
  /** Is a point inside the lot, by m metres? */
  function inside(x, z, m) {
    return pointIn(poly, x, z) && poly.every(([ax, az], i) => {
      const [bx, bz] = poly[(i + 1) % n], l = Math.hypot(bx - ax, bz - az);
      return l < 1e-6 || Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / l > m || (t => t < 0 || t > 1)(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (l * l));
    });
  }
  /**
   * Dormers on a steep roof (Paris): a window under a small gable, its front standing on the slope over the eave, its ridge running
   * back into the roof. One or two, on the side of the roof where there is room, each its own size.
   */
  function dormers() {
    let left = h[10] < 0.35 ? 2 : 1;
    for (const { part, faces } of planParts) for (const f of faces.faces) {
      if (!left) return;
      const e = part.src[f.edge], w = e >= 0 ? walls[e] : null, maxD = Math.max(...f.ring.map((p) => p.d));
      if (!w || (gable === 'street' && e === street) || w.len < 4.4) continue;
      const half = 0.62 + 0.22 * h[11 + left], hw = 0.95 + 0.35 * h[13 + left], up = half * 1.15, d0 = Math.max(0.7, maxD * (0.16 + 0.2 * h[15])), back = (hw + up) / tan;
      if (d0 + back > maxD - 0.25) continue;
      const s = w.len * (left === 2 ? 0.3 : 0.45 + 0.25 * h[17]), oj = e === street ? jetty : 0, y0 = top + d0 * tan;
      const P = (a, y, d) => w.at(s + a, y, oj * (1 - d / maxD) - d), wood = ink3(style.frame?.c ?? '#8a664a'), slate = h[18] < 0.4 ? ink3('#8fa3bd') : tf, o = 0.16;
      if (Math.min(s, w.len - s) < half + 0.8) continue;
      left--;
      S.quad(P(-half, y0 - 0.5, d0), P(half, y0 - 0.5, d0), P(half, y0 + hw, d0), P(-half, y0 + hw, d0), w.out, wall, w.sh);
      S.tri(P(-half, y0 + hw, d0), P(half, y0 + hw, d0), P(0, y0 + hw + up, d0), w.out, wall, w.sh);
      paintOpening(S, { ...w, at: (a, y, q = 0) => P(a - s, y, d0 - q) }, s, y0 + 0.12, { shape: 'rect', width: half * 1.15, height: hw - 0.25, colour: style.window.c, frame: near ? style.window.frame : null, frameW: 0.1, inked: !!near });
      for (const g of [-1, 1]) {
        S.tri(P(g * half, y0 - 0.02, d0), P(g * half, y0 + hw, d0), P(g * half, y0 + hw, d0 + hw / tan), w.dir.map((v) => v * g), dim(wall, 0.92), 0.2);
        const k = (up + 0.02) / half, A = P(g * (half + o), y0 + hw - o * k, d0 - 0.22), B = P(0, y0 + hw + up, d0 - 0.22), C = P(0, y0 + hw + up, d0 + back), E = P(g * (half + o), y0 + hw - o * k, d0 + (hw - o * k) / tan), fr = slopeFrame(A, E, B);
        S.quad(A, B, C, E, [w.dir[0] * g, 0.6, w.dir[2] * g], slate, 0, MAT.roof, [A, B, C, E].map(fr.uv));
        S.ink(A, B, 'side'); S.ink(A, E, 'corner'); S.ink(P(g * half, y0, d0), P(g * half, y0 + hw - 0.1, d0), 'frame'); if (near) S.ink(C, E, 'fine');
        if (near && frameOn) S.quad(P(g * half, y0 - 0.3, d0 - 0.02), P(g * (half - 0.13), y0 - 0.3, d0 - 0.02), P(g * (half - 0.13), y0 + hw, d0 - 0.02), P(g * half, y0 + hw, d0 - 0.02), w.out, wood, w.sh, MAT.timber);
      }
      S.ink(P(0, y0 + hw + up, d0 - 0.22), P(0, y0 + hw + up, d0 + back), 'corner');
      features.push('dormer');
    }
  }
  /** Square teeth along the street wall's parapet, and along the wall beside it (the Cairo reference's rooftops). */
  function merlons() {
    const pt = top + parapet;
    for (const w of [sw, walls[(street + 1) % n]]) {
      if (!free(w.i) || w.len < 4) continue;
      const o = w === sw ? jetty : 0, k = Math.round(w.len / (0.95 + 0.25 * h[11])), p = w.len / k;
      for (let j = 0; j < k; j++) {
        if (h[(j * 5 + 1) % 24] < 0.06) continue;       // one lost here and there
        const s = p * (j + 0.5), a = s - p * 0.29, b = s + p * 0.29, y = pt + 0.42 + 0.12 * h[(j * 3) % 24], t = -0.3, A = (u, v, q) => w.at(u, v, q + o);
        S.quad(A(a, pt, 0), A(b, pt, 0), A(b, y, 0), A(a, y, 0), w.out, wall, w.sh); S.quad(A(a, pt, t), A(b, pt, t), A(b, y, t), A(a, y, t), w.out.map((v) => -v), wall, 0.25);
        S.quad(A(a, y, 0), A(b, y, 0), A(b, y, t), A(a, y, t), UP, dim(wall, 1.03));
        for (const [u, g] of [[a, -1], [b, 1]]) S.quad(A(u, pt, 0), A(u, pt, t), A(u, y, t), A(u, y, 0), w.dir.map((v) => v * g), dim(wall, 0.95), 0.1);
        S.loop([A(a, pt, 0), A(a, y, 0), A(b, y, 0), A(b, pt, 0)], 'frame', false); S.ink(A(a, y, t), A(b, y, t), 'fine'); S.ink(A(b, y, 0), A(b, y, t), 'fine');
      }
    }
  }

  if (sides && !tiled) keepTops(sides, S.edges, top);
  return S.finish({ sides, type: lot.type ?? 'house', openings, features, windows: openings.filter((o) => o.kind === 'window').length, pieces, top: top + ridgeUp });
}/** A parapet's top shows from behind too: its lines move out of their wall's part (sides) to the end of the walls, where all are kept. */
function keepTops(sides, edges, top) {
  const n = sides.length / 9, end = sides[(n - 1) * 9 + 4], tops = [], rest = [];
  for (let m = 0; m < n - 1; m++) {
    const from = sides[m * 9 + 4], to = sides[(m + 1) * 9 + 4];
    sides[m * 9 + 4] = sides[4] + rest.length;
    for (let k = from; k < to; k++) (Math.max(edges[k][1], edges[k][4]) > top - 0.05 ? tops : rest).push(edges[k]);
  }
  const first = sides[4];
  sides[(n - 1) * 9 + 4] = first + rest.length;
  [...rest, ...tops].forEach((e, k) => { edges[first + k] = e; });
  if (first + rest.length + tops.length !== end) throw new Error('keepTops: lines lost');
}

const TIP_M = 0.6;   // how far the tip of an eave may stand out from the corner of its walls, metres


